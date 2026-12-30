#!/usr/bin/env bash
# 一次跑完一堂的檢查，只印有問題的部分；全部通過只印一行 ALL OK。
#
# 用法：bash tools/verify.sh l03
#       bash tools/verify.sh l01-more   # 不是講次、只有題庫的頁：只跑題庫的檢查＋全站檢查（和 all 對它跑的一樣）
#       bash tools/verify.sh all    # 每一堂的頁面檢查＋全站檢查各一次（CI 用，.github/workflows/verify.yml）
#
# 為什麼：分開跑是六個 tool call，每個 call 都要重讀整個 context；合成一個，每輪檢查只花一步。
# 跑的是：check_article、check_diagrams、fig_text、check_glyphs、anim_static（有動畫圖的頁面）、quiz check、check_numbers、audit、add_lecture --check、dag --check、courses --check、skill_tree --check、punct --diff（只提示）、
# find_figure_spots（只提示：可能該畫成圖、或表和圖重複的地方）、outline lint 與 quiz-titles（只提示：標題單看懂不懂、題庫的節名有沒有跟上）、review_status（只提示：哪些章審過之後文字改了、或審的是舊版 checklist）、quiz_log（只提示：哪些題改過或新加之後還沒重審）。
# check_article 對一段 10 個數字以上的段落會失敗（R18，2026-12-24）；每一頁的舊帳在 guide/r18_backlog.tsv，清單用 tools/r18_backlog.py list。
# 不寫回任何檔案（check_article 不帶 --fix-time，punct 只用 --diff）。
# 通過但有 warn 的檢查，會印出 warn 讓你看一次。
set -u
cd "$(dirname "$0")/.."
L=${1:?用法：bash tools/verify.sh lXX（或 all）}
fail=0

run() {   # run 名稱 乾淨時最後一行要符合的-regex 指令...
  local name=$1 ok=$2; shift 2
  local out rc last w
  out=$("$@" 2>&1); rc=$?
  last=$(printf '%s\n' "$out" | tail -1)
  if [ $rc -eq 0 ] && printf '%s' "$last" | grep -Eq "$ok"; then
    w=$(printf '%s\n' "$out" | grep -c 'warn')
    if [ "$w" -gt 0 ]; then
      echo "ok   ${name}（$w 個 warn，看一次）"
      printf '%s\n' "$out" | grep 'warn'
    fi
  else
    fail=1
    echo "FAIL $name"
    printf '%s\n' "$out" | tail -40
  fi
}

page() {   # 一堂的頁面檢查：check_article、check_diagrams、punct（只提示）
  local L=$1 P=docs/$1.html PDF PAGES pd fs
  [ -f "$P" ] || { echo "找不到 $P"; fail=1; return; }
  # 頁數用頁面的 data-pages-total（兩份 deck 的 L10 是總和）。slides 筆記 2026-12-28 從 repo 拿掉，不再從那裡讀。
  # PDF 取頁面裡所有 slides/*.pdf 的共同前綴：一份 deck 就是檔名，L10 的 2a、2b 是 10_llm_serving_basics_2。
  PDF=$(grep -o 'slides/[^"#]*\.pdf' "$P" | sort -u | python3 -I -c 'import os,sys; print(os.path.commonprefix(sys.stdin.read().split()))')
  PAGES=$(grep -o 'data-pages-total="[0-9]*"' "$P" | head -1 | grep -o '[0-9]\+')
  if [ -n "$PDF" ] && [ -n "$PAGES" ]; then
    run check_article '^OK$' python3 -I tools/check_article.py "$P" --pages "$PAGES" --pdf "$PDF"
  else
    run check_article '^OK$' python3 -I tools/check_article.py "$P"
  fi
  run check_diagrams '^OK$'                 python3 -I tools/check_diagrams.py "$P"
  # 圖後面那一段用 ①②③ 指回圖（STYLE_ARTICLE 6〈圖文一起審〉，2026-12-30）；沒看過、看過之後又動過的圖只提示
  run fig_text '^OK$'                       python3 -I tools/fig_text.py check "$L"
  python3 -I tools/fig_text.py status "$L" --note 2>&1
  # 站台字型畫不好的字、用純文字拼的根號與上下標（2026-12-21）
  run check_glyphs '^OK$'                   python3 -I tools/check_glyphs.py "$P"
  # 動畫圖：HTML 裡的靜態 SVG 要和 calc.js 畫的最後一格一樣（STYLE_ARTICLE 6〈動畫圖〉）；沒有 node 就跳過
  if grep -q 'data-calc=' "$P" && command -v node >/dev/null; then run anim_static '^OK' node tools/anim_static.js "$P"; fi
  # 逐步圖：SVG 的 data-s、每一步的句子、滑桿的步數三邊對得上（STYLE_ARTICLE 6〈逐步圖〉）
  if grep -Eq 'data-calc="(steps|sweep)"' "$P"; then run steps '^OK$' python3 -I tools/steps.py check "$P"; fi
  # 有題庫（<script id="quiz">）的頁面：題庫的節和頁面的小節對得上（guide/QUIZ.md）
  if grep -q 'id="quiz"' "$P"; then run quiz '^ok ' python3 -I tools/quiz.py check "$P"; fi
  # 引用外部來源的數字對得上 guide/sources/lXX.md（來源檔標了 strict 的講次才算失敗，其他只提示；guide/QUIZ.md〈數字對照〉）
  nm=$(python3 -I tools/check_numbers.py "$P" --ci 2>&1)
  if printf '%s\n' "$nm" | grep -q '^FAIL'; then fail=1; echo "FAIL numbers"; printf '%s\n' "$nm" | head -30
  elif printf '%s\n' "$nm" | grep -q ' note '; then printf '%s\n' "$nm" | sed 's/^ok   /note numbers /'; fi
  # punct 只提示、不算失敗：頁面裡有故意保留的半形標點（算式、引用原文的標題）。
  pd=$(python3 -I tools/punct.py "$P" --diff 2>&1)
  if ! printf '%s\n' "$pd" | head -1 | grep -q ': 0 text nodes would change$'; then
    echo "note punct（只看自己這次改的；引用原文或算式的半形標點要保留）"
    printf '%s\n' "$pd" | head -20
  fi
  # find_figure_spots 只提示：結論是形狀才改成圖，圖要取代表或段落；判斷要留的，在那個元素加 data-no-figure。
  fs=$(python3 -I tools/find_figure_spots.py "$P" 2>&1)
  if [ "$fs" != "no candidates" ]; then
    echo "note figure-spots（看一次：結論是趨勢、轉折或最佳點才改成圖，圖要取代表或段落；決定留著的加 data-no-figure）"
    printf '%s\n' "$fs" | tail -n +2 | head -20
  fi
  # 圖說一行、最多兩行（STYLE_ARTICLE 第 6 節）：只提示，舊圖還沒掃
  cl=$(python3 -I tools/caption_len.py "$P" 2>&1)
  [ -n "$cl" ] && echo "note caption-len　$cl"
  # 標題是節點（STYLE_ARTICLE 第 2 節）：機械抓得到的標題問題，只提示；題庫的節名（小測區塊的標題）要和頁面的標題一樣
  ol=$(python3 -I tools/outline.py lint "$L" 2>&1)
  if [ "$(printf '%s\n' "$ol" | tail -1)" != "OK" ]; then
    echo "note outline（標題單看要懂；James 手改的標題不改回來）"
    printf '%s\n' "$ol" | head -30
  fi
  qt=$(python3 -I tools/outline.py quiz-titles "$L" 2>&1)
  if ! printf '%s\n' "$qt" | tail -1 | grep -q '^ok'; then
    echo "note quiz-titles（頁面的標題改過，題庫的節名還是舊的：python3 -I tools/outline.py quiz-titles $L --write）"
    printf '%s\n' "$qt" | head -12
  fi
  # review_status 只提示：可讀性審查之後文字改過、或審的是舊版 checklist 的章（guide/REVIEW_READABILITY.md〈哪些章審過〉）
  python3 -I tools/review_status.py status "$L" --note 2>&1
  # quiz_log 只提示：題目改過或新加之後，還沒照〈改過的題要重跑哪幾關〉重審的題（guide/QUIZ.md〈審查紀錄〉，2026-12-29）
  python3 -I tools/quiz_log.py status "$L" --note 2>&1
}

if [ "$L" = all ]; then
  # l06b: one deck split into several lessons by idea (2026-11-10)
  for f in $(ls docs/l[0-9][0-9]*.html | grep -E '/l[0-9]{2}[a-z]?\.html$'); do
    l=$(basename "$f" .html)
    out=$(page "$l"; echo "rc=$fail")
    case "$out" in *rc=1) fail=1;; esac
    out=${out%rc=*}
    [ -n "${out//[[:space:]]/}" ] && { echo "== $l"; printf '%s\n' "$out"; }
  done
  # 不是講次、但有題庫的頁（l01-more）：上面的檔名規則跳過它，題庫照樣要查（2026-12-28）
  for f in $(grep -l 'type="application/json" id="quiz"' docs/*.html | grep -Ev '/l[0-9]{2}[a-z]?\.html$'); do
    run "quiz $(basename "$f" .html)" '^ok ' python3 -I tools/quiz.py check "$f"
  done
  figs=$(grep -l 'type="application/json" id="quiz"' docs/*.html)
elif printf '%s' "$L" | grep -Eq '^l[0-9]{2}[a-z]?$'; then
  page "$L"
  figs=$(grep -l 'type="application/json" id="quiz"' "docs/$L.html")
else
  # 不是講次的頁（l01-more）：和 all 對它跑的一樣，只查題庫，不當一堂跑 check_article（2026-12-30）
  [ -f "docs/$L.html" ] || { echo "找不到 docs/$L.html"; exit 1; }
  figs=$(grep -l 'type="application/json" id="quiz"' "docs/$L.html")
  [ -n "$figs" ] || { echo "docs/$L.html 不是講次、也沒有題庫，verify.sh 沒有東西可查"; exit 1; }
  run "quiz $L" '^ok ' python3 -I tools/quiz.py check "docs/$L.html"
fi
# 圖號：畫面上的號碼和 fig_no.py 算的一樣、每個收合段打得開（STYLE_ARTICLE 6〈圖號〉，2026-12-30）；看的是 styles.css，所以只在 all 跑
[ "$L" = all ] && run fig_no '^OK' python3 -I tools/fig_no.py check
# 圖表題的圖：畫得出來、字沒有疊在一起或超出圖（guide/QUIZ.md〈圖表題〉）
[ -n "$figs" ] && run quiz_figs '^OK' python3 -I tools/quiz_figs.py --check $figs
run audit          '^NO PROBLEMS$'        python3 -I tools/audit.py
run add_lecture    'nothing \(in sync\)'  python3 -I tools/add_lecture.py --check
run dag            '^OK'                  python3 -I tools/dag.py --check
run courses        '^OK'                  python3 -I tools/courses.py --check
# 每一節都有題目、每一題都在學習地圖上、地圖的資料跟上題庫（2026-12-25，前兩項 2026-12-28）
run skill_tree     '^OK'                  python3 -I tools/skill_tree.py --check
# 糾正的紀錄：格式對、同一類又發生時原因有跟著更新（guide/CORRECTIONS.md，2026-12-30）
run corrections    '^OK'                  python3 -I tools/corrections.py check
# skill_tree 和 corrections 靠 hook 在 push 前強制跑；新的 clone 沒裝 hook 就等於沒有這道關（CI 上不 push，不用裝）
if [ -z "${CI:-}" ] && [ "$(git config core.hooksPath)" != tools/hooks ]; then
  fail=1; echo "FAIL hooks（push 前的檢查沒有裝，跑一次：git config core.hooksPath tools/hooks）"
fi
cl=$(python3 -I tools/caption_len.py docs/dag.html 2>&1); [ -n "$cl" ] && echo "note caption-len dag　$cl"

[ $fail -eq 0 ] && echo "ALL OK" || exit 1
