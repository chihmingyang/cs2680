# 工作流程

更新紀錄在 `guide/CHANGELOG.md`。

主要在 James 的 Mac 上用本機 Claude Code 做（2026-12-23 起）；claude.ai 的雲端 session 是備用（A2）。

工作目錄就是 repo 根目錄，指令都在根目錄跑。`<repo>` 代表 `git rev-parse --show-toplevel` 印出的路徑：給 subagent 的 prompt、Read／Write 的路徑要先換成實際路徑。

| 路徑 | 內容 |
|---|---|
| `docs/` | 站台。GitHub Pages 從 `main` 的 `/docs` 發布到 https://chihmingyang.github.io/modern-ai-systems/ 。2026-12-28 前叫 `cs2680`，舊連結由 repo `chihmingyang/chihmingyang.github.io` 轉過來；不要再開叫 `cs2680` 的 repo |
| `tools/` | 檢查與組裝腳本，用法寫在每個檔案開頭 |
| `guide/` | 這份流程與撰寫規範 |
| `notes/`、`shots/` | 暫存（`.gitignore` 排除，不 commit） |

- 用 `gh` 的 REST API：開 issue、加 label、讀留言。不用 Discussions（2026-10-19；雲端 session 不能用 GraphQL）。
- 不要自己改 repo 設定（Pages、Discussions 開關）；要改先問 James。

---

## A. 開工（每個 session 都做）

### A1. 本機 Claude Code（主要）

James 在終端機打：

```bash
cd ~/Desktop/"Modern AI system"/cs2680
source ~/.venvs/cs2680/bin/activate && git pull --rebase && claude
```

`CLAUDE.md` 和 `.claude/skills/` 在 repo 裡打開就自動載入。push 用 Mac 上的 git 登入，不需要 `add_repo`，也不必請 James 貼授權。

第一次安裝（只做一次）：

```bash
gh auth login && gh auth setup-git
python3 -m venv ~/.venvs/cs2680
source ~/.venvs/cs2680/bin/activate
pip install playwright==1.63.0 fonttools brotli   # Mac 內建的 Python 3.9 裝不到 1.63，改裝 1.60.0（2026-12-24 實測檢查都跑得過）
playwright install chromium
git config core.hooksPath tools/hooks             # commit、push 前的 hook（D），一個 clone 裝一次，所有 worktree 共用
```

- 一定要用 venv：腳本都用 `python3 -I` 跑，讀不到 `pip install --user` 的套件。出現 `No module named playwright`，就是啟動 `claude` 前沒有 activate。
- 字型：`check_diagrams.py` 在瀏覽器裡量字寬，所以字型要和 CI（J）一樣：英文 Inter 4.1、中文 Noto Sans CJK TC 2.004（Ubuntu 26.04 的 `fonts-inter`、`fonts-noto-cjk`）。Mac 兩種都沒有，中英文都落到蘋方，貼邊的字會被誤判超出。做法是把下面六個檔放在 `~/.local/share/cs2680-fonts/`（換位置用環境變數 `CS2680_FONTS`）：檢查時 `check_diagrams.py` 只在自己開的瀏覽器裡載入它們，不裝進系統，字型檔也不進 repo。有了這六個檔，Mac 和 CI 對每一頁的判定一樣（2026-12-30 全部 29 堂對過），圖在 Mac 上報 overflow 就是真的要修。
  - 取得方式（一台機器做一次，共約 67 MB，只從官方 repo 下載；下載前要 James 同意，2026-12-30 他同意過這台 Mac）：
    ```bash
    D=~/.local/share/cs2680-fonts; mkdir -p "$D"
    curl -sSL -o /tmp/Inter-4.1.zip https://github.com/rsms/inter/releases/download/v4.1/Inter-4.1.zip
    unzip -q -o -j /tmp/Inter-4.1.zip extras/otf/Inter-Regular.otf extras/otf/Inter-Medium.otf extras/otf/Inter-SemiBold.otf extras/otf/Inter-Bold.otf -d "$D"
    for w in Regular Bold; do curl -sSL -o "$D/NotoSansCJKtc-$w.otf" "https://raw.githubusercontent.com/notofonts/noto-cjk/Sans2.004/Sans/OTF/TraditionalChinese/NotoSansCJKtc-$w.otf"; done
    ```
  - 沒有這六個檔（新的機器、資料夾被清掉）時檢查照舊用系統字型跑，報錯時第一行會提示字型不在。那時不要為了它改圖，先把字型補回來；補不了才以 CI 的結果為準。
  - 還沒對齊的：等寬字（`dg-tm`、`dg-mn`）在 Mac 用系統的等寬字型、CI 用 Ubuntu 的，目前沒有一張圖因此判定不同。CI 的 runner 換版本、字型跟著升版時，這裡的版本和 `check_diagrams.py` 的 `FONTS` 要一起換（版本看 CI log 的 `Image:` 和 packages.ubuntu.com）。
- `bash tools/verify.sh l01-more`：`l01-more` 不是講次、只有題庫，單獨指定它時和 `verify.sh all` 對它跑的一樣，只跑題庫的檢查和全站檢查，不跑 `check_article`（2026-12-30）。

接著做 A3。

### A2. claude.ai 雲端 session（備用，例如在手機上）

雲端 session 每次都從空的環境開始：

   - 呼叫 `add_repo`（owner `chihmingyang`、repo `cs2680`、access `push`）。
   - **要有 James 的一句授權，`add_repo` 才會過**（2026-11-20 查明）。session 開工時沒有 repo，auto mode 的 classifier 把 cs2680 當成外面的 repo；要拿 push 權限，必須是 James 的訊息直接講到這個動作。Project instructions「改完 push」、這個 repo 的 `CLAUDE.md` 都不算。沒有授權時，`add_repo` 會被擋，理由是 `[Unauthorized Access]`。這不是 GitHub 權限的問題，不要重試，也不要繞路。James 的開場白是這一句：
     ```
     這個 session 授權你：add_repo chihmingyang/modern-ai-systems（access push），改完直接 push 到 main。
     ```
     他的訊息裡有這句或同義的話，就直接呼叫 `add_repo`。沒有的話，**第一則回覆就用一行請他貼這句**，工作照做，push 前拿到授權即可。不要等改完才說「沒有 push 權限」。
   - 為什麼問題以前總在最後才出現：repo 是 public，沒有 `add_repo` 也 clone 得下來。session 會照常改完、commit，到 `git push` 才收到 proxy 的 403：`not in this session's authorized repository set`。
   - `git clone --depth 1 https://github.com/chihmingyang/modern-ai-systems /home/claude/cs2680`（timeout 給 10 分鐘）。
   - clone 完呼叫 `register_repo_root`（owner `chihmingyang`、repo `cs2680`、directory `/home/claude/cs2680`）。2026-11-06 起 claude.ai 的 session 也有這個工具（10-30 時還沒有），實測下一步就生效：`CLAUDE.md` 以 system-reminder 自動載入，`.claude/skills/` 的 skill 進到 skill 清單，用 Skill 工具載入，不必自己 Read。呼叫失敗才改成自己 Read `CLAUDE.md` 和 `.claude/skills/<name>/SKILL.md`。

### A3. 開工檢查（兩種都做）

1. 確認 `gh` 可以用：
   ```bash
   gh api user --jq .login        # 應該印出 chihmingyang
   ```
2. 建暫存目錄：
   ```bash
   mkdir -p notes shots
   ```
3. 看有沒有等處理的留言與改稿：
   ```bash
   python3 -I tools/comments.py list
   python3 -I tools/edit_digest.py list
   python3 -I tools/review_status.py status
   python3 -I tools/quiz_log.py status          # 題目：改過或新加、還沒重審的題（QUIZ.md〈審查紀錄〉，2026-12-29）
   ```
4. 要寫內容時，讀 `guide/STYLE_ARTICLE.md` 和 `guide/STYLE_BASIC.md`。

---

## B. 新增一堂（例：L9）

> 2026-12-28：`slides/` 從 repo 拿掉，站台不再跟著課程的 slides 寫（James：「我們已經不是在用 CS2680 了，已經全部都換掉了」「把所有的 slide 都拿掉」）。新的一堂照 B1 第 4 點從原文寫，readings 清單記在 `guide/sources/lXX.md` 開頭。B1 第 1–3 點和 B2 是課程還在上時的做法，留作紀錄；舊筆記用 `git show ee41891:slides/lXX-notes.md` 讀。

### B1. 確認素材

1. 用 WebFetch 打開 `https://cs2680.com`，找到這一講的 slides PDF 檔名和 readings 頁（格式像 `https://cs2680.com/readings/oct-19.html`）。雲端 session 的 shell 連不到 cs2680.com，只能用 WebFetch。
2. Slides 還沒公開，就停下來告訴 James。
3. 講次編號依站台順序往下排。只有公開 slides 的講次才編號（10/05 客座沒有 slides，就不佔編號）。編號有疑問就問 James。
4. **沒有 slides 但有 readings 頁的講次**（2026-12-22，10/14 與 11/16 的學生主講）：直接從論文寫。骨架一樣用 `new_lecture.py`；鍵用字母接在日期前一堂後面（10/14 → `l08c`、`l08d`；11/16 → `l13b`），不重編後面的堂。一次上課的 readings 是兩個互不依賴的主題就拆成兩堂。B2 改成把 readings 清單（只有標題與網址）記在 `guide/sources/lXX.md` 開頭（2026-12-28 前另存成 `slides/lXX-notes.md`）；B3 的簡報多一份 `.claude/skills/idea-first-lecture/readings-lecture-brief.md`（論文是證據不是章、每個數字回原文核對、來源檔記讀到哪一層）。可讀性審查的修改交回寫那一堂的 subagent（用 SendMessage 續用同一個 agent：它手上有來源），主線只開審查者、接線、發布。

### B2. 整理 slide 筆記

用 WebFetch 讀 PDF，prompt 用這段：

```
This is a lecture slide deck (PDF). Write page-by-page study notes so a student can follow the deck without opening it. For EVERY page in order, write "=== Page N ===" (N = PDF page number, cover = 1) then a concise but complete paraphrase of that slide: its title, every point it makes, and ALL specifics — numbers, percentages, dates, benchmark/system/paper/product names, commands, file names, table rows (as compact rows), chart axes and values, and the example used. For each figure write one line "[Figure: ...]" describing what it shows. Do not skip pages, including optional/appendix pages. If a page has no extractable text, write "=== Page N === (no extractable text)". End with "TOTAL PAGES: X".
```

- 回傳太短或漏頁，就用較窄的 prompt 補（只問某幾頁，或問某張圖的數字）。
- 存成 `slides/l09-notes.md`，跟頁面一起 commit。之後修改這堂的 session 從這裡取事實，不必重抓 PDF。

### B3. 寫頁面

1. 先建骨架（2026-11-06 起）：
   ```bash
   python3 -I tools/new_lecture.py l09 --title "標題"
   cp docs/l09.html notes/l09/base.html
   ```
   先把這一堂放進 `tools/course.py`（B5）。骨架從 `docs/l05.html`（v7 範本）複製 head、topbar、側欄、pager；沒有 Slides 連結、頁數、英文原題，頁尾不寫站台來源（2026-12-25）。
2. 依 `STYLE_ARTICLE.md` 寫片段放 `notes/l09/`：`head.html`、`i1.html`…、`tldr.html`、`fineprint.html`，以及整段的 `wrap.html`（2026-11-17 起沒有動手試試）。組回頁面：`python3 -I tools/assemble_v7.py docs/l09.html notes/l09 --base notes/l09/base.html`。
3. 頁面很長，分章寫。交給 subagent 時（好幾堂同時寫時一堂一個），每個 subagent 把 HTML 寫進檔案（片段放 `notes/lXX/`），只回報路徑和要主線確認的事，不要把 HTML 貼在回報裡：HTML 貼在回報裡，同一段就會生成兩次（subagent 一次、主線 Edit 一次），而生成是 session 裡最慢的部分。好幾堂同時寫時，簡報是 `.claude/skills/idea-first-lecture/new-lecture-brief.md`：共用同一個 checkout（新頁面不改既有檔案，所以不需要 worktree），每個 subagent 只寫自己的 `docs/lXX.html`、`notes/lXX/`、`guide/sources/lXX.md`；跨新講次的連結先只連頁面，主線整合時補錨點（2026-11-06 L9–L11 這樣做）。

### B4. 驗證這一頁

```bash
python3 -I tools/punct.py docs/l09.html --diff   # 看過再不帶 --diff 跑
python3 -I tools/punct.py docs/l09.html
python3 -I tools/add_anchors.py docs/l09.html
python3 -I tools/check_article.py docs/l09.html --fix-time
python3 -I tools/shot_article.py docs/l09.html
```

- `check_article.py` 要印出 `OK`。`LONG` 句子拆短；`被` 改成主動。`warn` 可以不改，但要看一次。`… items joined by ；, use ul/ol` 這種 warn 要改：拆成清單，或確認是推理／算式後在 `<p>` 加 `data-inline`（STYLE_ARTICLE 第 4 節「並列項目一項一行」）。
- v5.0 版面（有 `nav.map`）的頁面，閱讀地圖裡每章的分鐘數這樣算（和 `check_article.py` 同一條公式；`notes/` 是暫存）：
  ```bash
  python3 -I - <<'EOF'
  import re, sys; sys.path.insert(0, 'tools'); import check_article as ca
  s = open('docs/l04.html', encoding='utf-8').read()
  seg = s[s.index('id="s-ideas"'):s.index('id="wrap"')]
  ids = re.findall(r'<div class="idea" id="(i\d)">', seg)
  pos = [seg.index(f'<div class="idea" id="{i}">') for i in ids] + [len(seg)]
  for k, i in enumerate(ids):
      v = ca.Vis(); v.feed('<main>' + seg[pos[k]:pos[k + 1]] + '</main>')
      print(i, -(-v.b['read-time'] // 400), '分')   # 填進 span.map-m
  EOF
  ```
- 用 Read 看每一張截圖一次：文字重疊、超出框、箭頭沒接好、手機版跑版。發現問題修一次。**一則訊息平行呼叫 6 次 Read**（6 張一起看），不要一張一則：每一則訊息都要重讀整個 context，L3 的 63 張截圖一張一則是 63 次，6 張一則是 11 次。
- 頁面寫好之後，每一輪檢查用 `bash tools/verify.sh l09` 一次跑完（check_article、check_diagrams、audit、add_lecture --check、punct 提示、figure-spots 提示），全部通過只印 `ALL OK`。figure-spots 列出可能該畫成圖的數字表和段落，以及表和圖畫同一組數字的地方；逐條看一次，照 `STYLE_ARTICLE.md` 第 6 節〈數字表換成圖〉決定，決定留著的加 `data-no-figure`（2026-11-07）。上面的指令還是要先跑一次，因為 `add_anchors.py`、`punct.py`（寫回）、`--fix-time`、`shot_article.py` 會改檔或產生截圖，`verify.sh` 不做這些。

### B5. 接到全站

閱讀順序只有一個來源：`tools/course.py`（2026-12-23）。新的一堂先在 `GROUPS` 找它解的是哪一個限制、放主線還是選讀，再到 `SHORT` 給它一個內文用的短名（`new_lecture.py` 之前就要做）。然後：

```bash
python3 -I tools/add_lecture.py docs/l09.html --sum "一句話摘要，用分號分隔三個重點。"
python3 -I tools/dag.py
```

`add_lecture.py` 會改：每一頁的目錄、第幾堂、上一堂與下一堂、選讀的連結，和首頁的九組清單與時數。之後要換順序，改 `course.py`，跑 `python3 -I tools/add_lecture.py --sync-order` 和 `python3 -I tools/dag.py`；內文寫的是堂名，不必改，只要查「前面講過」「接著讀」這類字還對不對。

然後跑全站檢查：

```bash
python3 -I tools/punct.py docs/index.html --diff
python3 -I tools/audit.py                          # 要印出 NO PROBLEMS
python3 -I tools/add_lecture.py --check            # 要印出 nothing (in sync)
```

題庫要等可讀性審查做完才建（`build-quiz`），所以新的一堂先上線時還沒有題目。在 `guide/quiz_waivers.tsv` 加一行 `l09　*　待出題　說明`（欄位用 tab 隔開），不然 push 會被 hook 擋；題庫建好後把那一行刪掉，沒刪也會被擋（2026-12-28）。

### B6. 發布

見 D。

---

## C. 修改既有頁面

1. 做 A。
2. 修改 `docs/` 裡的檔案。規則以 `guide/STYLE_*.md` 為準；要改規則，先問 James。
3. `punct.py` 只對新寫的片段跑，先 `--diff` 看它會改什麼。不要對整頁盲跑：頁面的數學式與英文片語要維持 ASCII（2026-10-19 這樣做過一次，改壞了 L4–L8 的算式，後來還原）。
4. 改了章名（`h3`）或粗體小標，跑 `python3 -I tools/add_lecture.py --sync-own` 重建側欄（2026-11-16 起側欄直接列章與小標，`verify.sh` 會抓沒同步的頁）。標題照 STYLE_ARTICLE 第 2 節〈標題是節點〉寫；有題庫的頁再跑 `python3 -I tools/outline.py quiz-titles lXX --write`（小測區塊的標題用題庫每一節的 `title`，要和頁面一樣），用〈舊標題〉指過來的地方 `grep` 出來改。一次改好幾個標題就做 I3。
5. 對改過的講次頁跑 `bash tools/verify.sh lXX`（B4 的檢查加 `audit.py`，一次跑完）。
6. 發布（D）。

**全站的修改，一堂開一個 worker**（2026-12-30）。同一件事要改好幾堂時（重要性審核、精簡、搬節），每一堂各開一個 subagent、各用一個 worktree，不要一個 subagent 負責兩三堂。原因：subagent 每一步都要重讀自己的 context，一個管三堂的 worker 做到後面 context 有 30 萬 token，每跑一個指令就付一次；2026-12-23～29 有 18 個超過 60 步的 worker，平均 150 步、context 22.6 萬，合計佔全部用量約一成。一堂一個，context 留在 10 萬上下。兩堂之間有要一起決定的事（一節從 A 堂搬到 B 堂），主 session 先定好寫進兩邊的工作單，不要因此把兩堂交給同一個 worker。James 指定了分法，照他說的。

各關的審查者用哪個 model，寫在各自的 skill（`build-quiz`〈各關的 subagent 用哪個 model〉、`readability-review`、`mark-red`）。

**補新材料之前，先判斷它是內容還是骨架**（2026-11-12）。James 轉來一篇文章、或查到新的來源要補進一堂時，先問：這份材料有沒有提供一個能串起整頁的模型（分層、流程、分類）？

- 沒有：它是內容，補成小節，章號、錨點、題庫都不動。
- 有：它是骨架。拿它和現在的章序比，照 `STYLE_ARTICLE.md` 第 0 節〈章的順序〉判斷哪一個讀起來順。新模型比較順就重排，不要只加小節。重排的成本（錨點、題庫對位、DAG、別頁連結）是一次性的，讀不順是每個讀者每次都付。

起因：2026-11-10 補 Anthropic〈The components of agent memory〉到 L6b 時，為了不動章號、錨點和題庫，把四層模型塞成第 2 章的第三節；兩天後 James 讀起來不順，整頁照四層重排。重排一堂的做法：`notes/lXX/` 放一支 build script，從 `git show HEAD:docs/lXX.html` 讀舊頁、依 `<p id="iN-M">` 切成小節、照新順序組回去；同一支 script 改 id／href、題庫的 `scope`／`from`／`after`／`at`、正文與題庫裡的「第 N 章」（逐條列出、照出現順序換，不要用規則猜）。之後改 `l06.html` 這類頁面的 `#moved` 表、別頁連進來的連結、`dag.json` 的 `src`，跑 `verify.sh`，整頁重審（搬動會改變「名詞第一次出現在哪」，不能只審新寫的句子）。

大改一堂的核心觀念（2026-10-29 L5、L6 的做法）：每章寫成一個片段 `notes/lXX/iN.html`（開一組的那章把 `p.idea-group` 放在最前面），`head.html` 放 `section#s-ideas` 的開頭到 `<div class="ideas">`（`nav.map` 的分鐘數寫 `__iN__`），要改 tldr 或架構的讀圖重點就再放 `tldr.html`、`arch.html`，然後：

```bash
python3 -I tools/assemble_ideas.py docs/l05.html notes/l05   # 換掉 #s-ideas、填分鐘數、重建本頁目錄
```

接著手動改首頁 chip 與別頁連進來的 `#iN`（`grep -o 'l05.html#[a-z0-9-]*' docs/*.html`），再跑 B4 的檢查。片段留在 `notes/`（不 commit），改完就可以刪。

每堂最後一段是「原文出處」（2026-11-13 起，只列標題與連結），規則在 `guide/STYLE_ARTICLE.md`〈3 原文出處〉；延伸閱讀的摘要已停用。

---

## D. 發布

```bash
git fetch origin main && git rebase origin/main   # 別的 session 可能先 push 過
git add -A
git status --short                                 # 確認 notes/、shots/ 沒有混進來
git commit -m "L9：新增 Efficient LLM serving basics I"
git push origin main
```

- commit 訊息用中文，一行說改了什麼。
- **兩個 hook 會自己跑**（`tools/hooks/`，2026-12-28 James：「學習地圖這種更新應該是要 hook 住，就是一定要程式確保有執行到」）：
  - `pre-commit`：這次動到題庫、`dag.json` 或 `courses.json`，就重新產生學習地圖的資料 `docs/platform/course-data.json`，加進同一個 commit。只動這一個檔，不會把 learning-platform 做到一半的頁面程式帶上線。
  - `pre-push`：push 到 `main` 前查要 push 的那個 commit（約 1 秒），少一樣就不讓 push：每一堂、每一章、每一個小節都有題目；每一題都對得到地圖上的觀念；地圖的資料是新的。訊息會寫是哪一節、怎麼修。故意不出題的登記在 `guide/quiz_waivers.tsv`。
    另外查糾正的紀錄（`tools/corrections.py check`）：格式不對，或同一類又發生、`CORRECTIONS.md` 那一節沒有跟著更新，也不讓 push。Commit 引用了 James 的話卻沒有新的一筆，只印提醒、不擋（2026-12-30）。
  - 不要用 `--no-verify` 跳過。網頁編輯和「問 Claude」不經過這台 Mac 的 git，hook 管不到，靠 push 後的 CI（J）亮紅燈。
- **改了正文就先過 I 的可讀性審查**（2026-11-06 起）：BLOCK 清零才 push。
- push 後 GitHub Pages 約 1–2 分鐘更新。用 WebFetch 打開 `https://chihmingyang.github.io/modern-ai-systems/l09.html` 抽查一次。
- 直接 push 到 `main`，不開 PR（只有 James 一個維護者）。
- push 後 CI（J）自動對全站跑 `verify.sh all` 和 `test_editor.py`，約 2 分鐘：`gh run list -R chihmingyang/modern-ai-systems -w verify.yml -L 1`。紅的就修，不要等 James 收到信。

---

## E. 收尾

1. 這次定下的新規則，寫回 `guide/` 裡對應的文件，跟頁面一起 commit。更新紀錄寫進 `guide/CHANGELOG.md` 對應那一節的最上面，一則一行；不要再寫在各文件的第 3 行（2026-11-06 起）。
2. 腳本有改，也一起 commit。
3. 這次有他指出的毛病，就照 `log-correction` skill 記一行（`tools/corrections.py add`），並更新 `guide/CORRECTIONS.md` 那一類的原因（2026-12-30）。
4. 回覆 James：只列改了什麼、哪裡要他確認。不要寫長報告；他的閱讀時間有限。

---

## F. 讀成員的討論（2026-11-09 停用）

頁面的「問題討論」段和各堂的 GitHub 討論串已拿掉、關閉，`discuss.py` 已刪（舊版在 git 歷史）。留言還在關閉的 issue 裡（label `L01`…`L11`）。站台留言是 label `comment` 的 issue，見 G。

---

## G. 線上編輯與留言（維護者工具）

James 在站台上直接改字、留言。每一頁頂端都有一個鉛筆（`app.js` 加的，2026-11-16 起；之前要在網址加 `?edit`）：按下去才載入 `docs/edit.js`、`docs/edit.css`，直接進編輯模式，這個瀏覽器之後每一頁都帶著編輯工具，頂端換成兩個鈕：鉛筆（編輯）、對話框（留言）。收起來：面板的設定（齒輪）裡按「收起編輯工具」，或網址加 `?edit=off`。成員也看得到那個鉛筆，但存檔、留言要能寫入 repo 的 token，他們按了只會看到設定 token 的說明。

**編輯（`docs/edit.js`）**

- 快捷鍵（2026-11-16 James：「編輯模式要快捷鍵」；照 Confluence、Google Docs 的習慣，Windows 用 Ctrl 代替 ⌘；按鈕的 tooltip 也寫著）：

  | 鍵 | 做什麼 |
  |---|---|
  | `E` | 進編輯模式（不在輸入框裡時；第一次用也可以，`app.js` 會先載入編輯器） |
  | `Esc` | 退一步：先關面板（或「還有沒存」那一列），再收起正在改的那一段，再結束編輯模式（有沒存的修改會先問，見下面〈結束〉） |
  | `⌘S` | 儲存（出現 commit message 欄，Enter 送出、Esc 取消） |
  | `⌘B`／`⌘⇧B` | 粗體（黑）／紅字重點 |
  | `⌘I`、`⌘U`、`⌘E` | 斜體、底線、行內 code |
  | `⌘⇧H`、`⌘⇧K` | 螢光標記、黑（拿掉顏色） |
  | `⌘K`、`⌘\` | 連結、清除格式 |
  | `⌘⌥M` | 對選取的文字留言（不必先進編輯模式） |
  | `⌘Z`／`⌘⇧Z`（或 `Ctrl+Y`） | 復原上一步／重做：整頁一條歷史，沒點在任何一段裡也有效；工具列最左邊的 ↶ ↷ 同樣 |

  字母鍵用 `e.code` 判斷，中文輸入法開著也有效。改了 `edit.js`、`edit.css` 要把 `app.js` 裡載入它們的 `?v=` 一起改，不然瀏覽器會用快取的舊檔；改 `app.js` 照舊改全站 HTML 與 `dag.py`、`new_lecture.py` 範本的 `app.js?v=`。

- 點一段就能改。可改：`p`、`li`（不含子清單）、標題、表格儲存格、`figcaption`。不能改：`pre` 的 code、SVG 圖、`summary`、目錄。這些請 Claude 改。
- 工具列（在頂端列裡，跟著頂端列固定在畫面最上面；寬螢幕上對齊正文欄：左邊從正文左緣開始、寬度跟正文一樣，放不下時往右多伸一點，不折成兩行，滑鼠從段落移到按鈕的距離短（`alignBar()`，2026-11-16 James：「編輯模式的按鈕要在文檔上方」）；窄螢幕沒有側欄，照舊滿寬；觸控鍵盤打開時 iOS 會把畫面往下推，`pinBar()` 用 `visualViewport.offsetTop` 把頂端列移回看得到的位置）：`b` 粗體、`strong` 紅字、`em`、`u`、行內 `code`、`mark`、文字顏色（第一個是黑：只拿掉顏色，顏色 `span` 拆掉、紅字 `strong` 換成黑色粗體 `b`，選取範圍外的部分不動；其他是 `span style="color: var(--…)"`，用 theme token，深色模式才正常）、連結、清除格式。Enter 在 `p`、`li` 分段；清空一段再存就刪掉那一段。
- 滑鼠移到區塊上，右上角出現操作：刪除（段落、清單項目、整個清單、表格的一列、整張表、圖、code、收合區塊、標題）、＋段落、＋圖。刪除要到存檔才生效，存檔前可按「取消刪除」或 ⌘Z。區塊裡的錨點有別處連過來時會先問；刪掉後目錄不會自動更新，下次碰到那一頁要跑 `add_anchors.py`、`audit.py`。
- 貼圖：⌘V 或工具列「貼圖」，放在目前這一段後面，markup 是 `figure.pasted`（`styles.css`）。圖檔存檔時才上傳到 `docs/img/<頁>-<時間>-<n>.<副檔名>`，先於頁面 commit。
- **回上一步**（2026-11-17 James：「編輯模式沒有回上一步功能？」；之前 ⌘Z 只在正在改的那一段裡有效，刪除、＋段落、Enter 分段都退不回來）：整頁一條歷史。打字（停 0.8 秒或換一段就算新的一步）、工具列的格式、Enter 分段、刪除與取消刪除、＋段落、＋圖都是一步，⌘Z／↶ 照順序往回退，⌘⇧Z／↷ 重做。每一步記的是「怎麼退回去」（`runStep()`：html、undelete／delete、remove／reinsert、group），所以區塊的身分不變，存檔照舊找得到原始碼。歷史在打開編輯模式和每次存檔後清空。
- **結束**（2026-11-17 James：「結束要有能強制丟掉 draft」）：沒有沒存的修改就直接結束。有的話，工具列下面出現一列「還有 N 處沒存」：「存了再結束」（照常出 commit message 欄，存好自動結束）、「丟掉修改」（`discardAll()`：新加的段落和圖拿掉、刪除標記拿掉、改過的段落換回打開編輯模式或上次存檔時的 HTML，然後結束；不送任何東西）、「繼續編輯」（也可按 Esc）。舊版的「修改留在頁面上、結束編輯」拿掉了：再打開編輯模式時，那些改過的字會被當成原文，存檔時對不到原始碼。設定裡的「收起編輯工具」有沒存的修改時問一次就丟掉。
- 按「儲存」先出現 commit message 欄，已帶好摘要（「L3 改 2 段、刪 1 處」），可改；送出時自動加上前綴「網頁編輯：」，所以 `git log` 認得出來。
- 往上捲時右下角立刻出現浮動鉛筆（`.ed-fab`），不等捲過多少距離。頂端的鉛筆一直都在。
- 存檔不序列化整頁：用 GitHub Contents API 抓最新原始碼，用「tag＋原本的內容＋相同內容裡的第幾個」找到那一段，只換那幾個位元組，再 PUT 一個 commit。圖、表、code 這類區塊用文字找（`code.js` 會在執行時改寫 code，但字元不變）。那一段在 GitHub 上已被改過就標紅、不覆蓋。
- 側欄跟著改（2026-11-17 James：「右邊編輯文字後，左邊目錄不會跟著改」）：左邊目錄是寫死的 HTML，由章的 h3 和 `<p id><b>小標</b>` 產生。存檔時 `syncSidenav()` 用同一份原始碼重建這一頁自己的側欄區塊，放在同一個 commit；畫面上的側欄也就地換字（連結增減要重新整理才看得到）。它是 `assemble_v7.v7_secs` 的 JS 版，兩邊要一起改：`test_editor.py` 第 8 項逐頁比對兩者的輸出。小標尾端的「。」「：」「:」和空白不進側欄。
- 網頁編輯直接進 `main`，存檔時**不跑 `check_article.py`**；push 後 J 的 CI 會對全站跑一次，沒過 James 會收到信。所以每個 session 開工前先 `git pull`（D 的 rebase 已涵蓋）；James 手改的文字是他的決定，不要順手改回來。紅字數量超過規則只是 warn，下次碰到那一頁再看。

**改稿當 review comment（2026-11-16 起）**

James 直接改字，比在對話裡說「看不懂」更準：diff 精確指出哪幾個字有問題。所以他的改稿不只是一次修改，是給流程的 review comment。

- 認得出他的改稿：commit 訊息以「網頁編輯：」（編輯器自動加）或「改稿：」（他在本機或 GitHub 網頁上改時自己加）開頭。想說原因就寫在摘要後面（「網頁編輯：L3 改 2 段 — 這句太繞」）；不寫也可以，Claude 會猜，猜不出才問。
- 開工時跑 `python3 -I tools/edit_digest.py list`，有東西就先照 `.claude/skills/learn-from-edit/SKILL.md` 處理：逐處猜原因、對到規則、找出流程哪一步漏了（寫作 skill、審查者、修 BLOCK 的修法、紅字、還是根本沒有規則），修那一步，再掃全站同樣的情況。
- 處理過的記在 `guide/edit_log.tsv`（commit、日期、類別、學到什麼）。同一類出現第二次，就當新規則的候選問他。
- 他改的字不改回來；新規則照 C 先問他。

**留言（2026-11-16 起；取代「問 Claude」）**

像 Confluence 的 inline comment：讀到看不懂、想問、想改的地方，選一段文字，按「留言」。

- 留言存成 label `comment` 的公開 issue：title `[l03] 留言前 50 字`，body 有 `<!-- cs2680:comment file=… anchor=… -->`、頁面連結、`>` 引用的原文。
- 頁面上（開過 `?edit` 的瀏覽器）：被留言的原文標底色，右邊空白處一個圓鈕。黃色是等 Claude，藍色是 Claude 回答了、等他看；按圓鈕打開那一串。標記用 CSS Custom Highlight API 畫、圓鈕放在 `<main>` 外面，所以存檔永遠不會帶到它們。原文被改到找不到那幾個字時，圓鈕改放在錨點旁邊、虛線框。
- **不會馬上有人回答。** 下一個 session 開工跑 `python3 -I tools/comments.py list`，照 `.claude/skills/answer-comments/SKILL.md` 處理：看不懂的，答案寫回文件（照 rewrite-with-example、I 審查、D 發布），再回覆那一串、加 label `answered`。Session 的回覆以 James 的帳號送出，靠 `<!-- cs2680:claude -->` 標記認成 Claude。
- 一串的狀態：open 沒有 `answered` ＝等 Claude；open 有 `answered` ＝等 James 看；closed ＝他按了「解決」。他在面板回覆會拿掉 `answered`（已解決的會重新打開），下一次 `list` 就再出現。
- 只認 `chihmingyang` 開的串和他、Claude 的回覆；別人在這些公開 issue 底下的留言不進 prompt。

舊的「問 Claude」（`.github/workflows/ask.yml`、`tools/ask_prompt.py`，label `ask`，GitHub Action 馬上用 `claude -p` 回答）頁面上不再開這種 issue：唯一一次實測（2026-11-02，#106）Action 沒跑完，而且它改站台時跳過可讀性審查。Workflow 檔留著沒刪（這個環境改不了 `.github/workflows/`）。

**設定（各做一次）**

1. 瀏覽器：任一頁按頂端的鉛筆，再按對話框鈕，照面板的步驟建 fine-grained token（只選 cs2680；Contents、Issues 都是 write），貼進去。Token 只存在這個瀏覽器的 localStorage，有效期 1 年。
（留言不需要 GitHub Action，所以不必再設 `CLAUDE_CODE_OAUTH_TOKEN`。）

**改 `edit.js` 或 `assemble_v7.v7_secs` 之後**：`python3 -I tools/test_editor.py`（用假的 GitHub API 在瀏覽器跑；全站每一段都要找得到原始碼位置，存檔的 diff 只能動到改過的段落；整頁歷史退到底時頁面和原本一模一樣、丟掉修改也是；留言的標記、開串、回覆、解決）。測試要編輯的章是自動挑的（L3 第一個同時有清單、連結、圖、code、表的章），頁面重寫後不必改測試。

---

## H. 把一堂改成 v7：依想法重組（2026-11-03 起）

照 `.claude/skills/idea-first-lecture/SKILL.md` 做，範本是 `docs/l05.html`，規則在 `STYLE_ARTICLE.md` 第 0 節。一個 session 改一堂，或一堂一個 subagent。每章寫成片段放 `notes/lXX/`（不 commit），用 `tools/assemble_v7.py` 組回頁面，`tools/dg.py` 畫圖，`tools/page_text.py` 讀舊頁面的文字。

2026-11-03 L1–L4、L6–L8 是七個 subagent 同時改的：每堂一個 git worktree（`notes/wt/lXX`），簡報在 `.claude/skills/idea-first-lecture/subagent-brief.md`。連到別堂一律用舊錨點，每堂交一份 `anchor-map.json`。一堂做完就落地：拿它的頁面，把已落地各堂的 map 套到這一頁，再把這一堂的 map 套到其他頁（`tools/anchor_map.py apply`，一個檔案只套一次），跑全站檢查，push。每堂的取捨寫進 `guide/V7_DECISIONS.md`，外部來源寫進 `guide/sources/`。

---

## I. 可讀性審查：另一個 agent 讀一遍（2026-11-06 起）

改了 `docs/lXX.html` 的正文（新寫、v7、rewrite-with-example、fact-check-extension）之後、D 發布之前做。規則與 checklist 在 `REVIEW_READABILITY.md`，操作在 `.claude/skills/readability-review/SKILL.md`。

起因：L6 第 2 章一格「Anthropic（2026-03）：穩定偏正面。單一公司的經驗」James 看不懂，七個腳本都過。腳本檢查結構和版面，沒有一步是「一個沒寫過這頁的人讀一遍」。

做法照 code review：

1. `python3 -I tools/review_pack.py docs/lXX.html --since origin/main --prefix > notes/review/lXX-pack.md`：只審文字有變的章，讀者視角的純文字，表格格子帶欄名與列名；前面的章標「上下文」，後面的章不給（2026-11-07）。改到 tldr 時，tldr 另開一個審查者，只給 `--chapter tldr`。
2. 開一個**全新的** subagent 當審查者（general-purpose，不是 fork），只給它 `reviewer-prompt.md` 和這個 pack。它對每個單位寫「我讀到的」和「靠：」，照 R1–R14 標 BLOCK／NIT，最後列「最難讀的三處」。
3. 作者修 BLOCK（照 `rewrite-with-example`），跑 `check_article.py`（表格格子現在有 R5、R6 的 lint）。
4. 第二輪只審被標過的單位，加上第一輪「最難讀的三處」。最多兩輪；還有 BLOCK 就留給 James。同一個單位兩輪都列進最難讀的三處，就當 BLOCK 修（2026-12-24）。
5. `python3 -I tools/review_status.py mark lXX <審過的章>`：記下這些章用現在這版 checklist 審過（`guide/review_log.tsv`，要 commit）。
6. push。回覆 James 貼 BLOCK 清單和修法，不貼全文。

要審哪些章，除了這次改的，也看 `python3 -I tools/review_status.py status lXX`：「舊規則」是審過之後 checklist 加了條目的章，「改過」是審過之後文字動了的章。Checklist 一加條目，全站的章都會變成「舊規則」；不必一次重審，動到那一堂時順手把 `stale lXX` 列的章一起審（2026-11-11）。

James 說看不懂而審查沒抓到：先在 `guide/review_cases/` 加一個測試題，再改 checklist 或 prompt，改完跑 `tools/review_eval.py`（`REVIEW_READABILITY.md`〈審查者的測試題〉）。

`notes/review/` 不 commit。James 說「看不懂」而審查沒抓到，先改 checklist 或 `reviewer-prompt.md`，見 `REVIEW_READABILITY.md` 末段。

**砍過內容之後，只審接縫**（2026-12-25，全站精簡；每堂少兩成左右，沒動的句子之前都審過）。砍內容壞的不是句子，是句子之間：名詞的解釋跟著被刪的那段不見了、「上面那張表」指不到、「所以」少了前一步。28 堂第一輪每堂 2 到 19 個 BLOCK，幾乎都是這三種。

1. `python3 -I tools/review_seams.py docs/lXX.html <砍之前的 commit> > notes/review/lXX-seams.md`：整堂的文字都印，`★` 只標改過的單位和剛好少了前一段的單位。審查者從頭讀到尾，只審 `★`；沒有 `★` 的單位因為前面被刪而壞掉，也要標。
2. 作者修 BLOCK，依序問：這一句能不能也刪掉；砍之前的版本有沒有那半句，有就搬回來；是不是同一件事兩個名字。都不行才補字。整堂修完，字數最多多 2–3%（讀者還沒讀過後面幾堂的入門堂放寬到 5%）。
3. 第二輪找**同一個**審查者，給 `review_seams.py docs/lXX.html <修之前的 commit> --near`：只印修過的單位和前後各一個。
4. 有題庫的堂跑 `python3 -I tools/quiz_at.py docs/lXX.html`，「找不到」要是 0；印出 DRIFT 的逐條看：段落還在、內容卻換了，多半是前面加了段落、段號往後推。

幾個 agent 同時改不同堂時，scratchpad 是共用的，暫存檔放自己的子資料夾（同一天三個 agent 都寫 `old.html`，互相蓋掉）。

---

## I2. 標紅字：審查過了才做（2026-11-11 起）

紅字（`<strong>`）不在寫作或修 BLOCK 的時候標，獨立成 I 之後、D 之前的一步。操作在 `.claude/skills/mark-red/SKILL.md`，標準在 `STYLE_ARTICLE.md` 6c。

理由（James 2026-11-11）：審查會改字，先標的紅字會落在改掉的句子上；紅字標的是每個小標的學習重點，要小標都定了才挑得了；審查紀錄只算文字，審完再搬 `<strong>` 不會讓紀錄失效。

1. `python3 -I tools/red_path.py lXX [章]`：那幾章不是 ok（沒審過、改過、舊規則）就擋下來，先回 I。過了就印掃讀路徑：章名、`<b>` 小標、紅字，加上提示（小標後面沒有紅字、紅字太多、紅字間隔太長、靠上下文才懂、只有數字、重複小標）。全站還差多少：`red_path.py --scan`，一堂一行。
2. 逐個小標挑「講課時停在這裡會講出來的那一句」（2026-12-28 James），照 6c 的三個問題，每個小標 1 處、最多 2 處；挑完把掃讀路徑當講稿念一次。改了五個小標以上，再開一個 agent 做講課測試（mark-red〈講課測試〉）。
3. 只加、刪、移 `<strong>`，不改字。要改字才標得好的地方記下來，留給那一章下一次審查。
   - 查閱區塊、表的格子、導讀也要標（2026-11-20，6c〈位置〉）。掃讀路徑不印前兩種，要回頁面逐個看。
   - 重標正文與查閱區塊用 `tools/red_set.py`：一頁一份清單，寫每個小標最後留哪幾處；它拿掉舊的、放上新的，不動字。表的格子用 `tools/red_add.py`。
   - 只加不拿掉時用 `tools/red_add.py`：寫一份清單（在哪一段之後、標哪幾個字），先試跑、全部 ok 再 `--write`。它只插入 `<strong>`，寫檔前會比對字沒有動。一次補很多頁時一頁一份清單，可以一頁一個 subagent，subagent 只准透過這支工具改 `docs/`。
4. `review_status.py status lXX` 仍然全 ok、`verify.sh lXX` 沒有紅字的 warn，照 D push。

寫作的 skill（`idea-first-lecture`、`rewrite-with-example`、`fact-check-extension`）寫新段落時不放 `<strong>`；原本有的留著，審完再由這一步整章看一次。

## I3. 只看標題的測試（2026-11-20 起）

章名和小標是一張大綱，讀者只看它就要長得出 mind map（STYLE_ARTICLE 第 2 節〈標題是節點〉）。可讀性審查（I）是連內文一起讀的，標題有內文撐著，審查者不會卡住；所以標題另外測，測的時候不給內文。

什麼時候做：新寫一堂、重排一堂、一次改好幾個標題之後，push 之前。只改一兩個標題跑 lint 就好。

1. `python3 -I tools/outline.py lXX` 自己先只看大綱讀一次；`python3 -I tools/outline.py lint lXX` 清掉機械抓得到的（指代、只有數量、重名、前綴、只有主題）。
2. `python3 -I tools/outline.py pack lXX > notes/outline/lXX-pack.md`：大綱加上題庫每一節抽三題的題幹（沒有題庫的堂只能做第 1 步和第 3 步的後半）。
3. 開一個**全新的** subagent（general-purpose，不是 fork），只准它讀這個 pack。它做兩件事：每一題只憑標題指到一節；列出單看看不懂的標題。結果寫成 `notes/outline/lXX-answers.json`。
4. `python3 -I tools/outline.py score lXX notes/outline/lXX-answers.json`：節命中率、章命中率、沒有一題指得到的節、它說看不懂的標題。
5. 先改「看不懂」的和「沒有一題指得到」的標題，再測一次。最多兩輪。

怎麼讀結果：先看「看不懂的標題」，再看「沒有一題指得到的節」，命中率只當參考。L8 第一次做（2026-11-20，改之前和改之後各一個審查者、同樣 105 題）：看不懂的標題 11 個 → 6 個，沒有一題指得到的節 1 個 → 0 個，章命中 96% → 98%，節命中 92% → 89%。節命中率分不出好壞：題幹自己帶了很多線索，舊標題也能指對九成；指錯的多半是情境題本來就同時像兩節。所以不要追命中率，追清單。清單裡是題幹的問題（題目用的詞和那一節的概念名不一樣）就回頭看題目；是章的結構問題（一節放在蓋不住它的章裡，例如 L8 3.7 的單價放在〈Prefix cache〉）就記進 `V7_DECISIONS.md`，不要硬用標題解。要比改之前和改之後，`pack` 可以吃 `git show HEAD:docs/lXX.html` 存出來的舊檔。

James 手改過的標題照他的字：測出來有問題就回報，不改回來（G）。

`notes/outline/` 不 commit。

---

## J. CI：push 後自動檢查（2026-11-07 起）

James 問：每次改一章，能不能像 CI 的 regression test 一樣，確保每次修改都往好的方向。CI 證明不了「更好」，只證明測試寫到的地方沒有變壞，所以分三層，由便宜到貴：

| 層 | 對應 code CI | 檢查什麼 | 狀態 |
|---|---|---|---|
| 1 機械檢查 | build＋lint | `verify.sh all`：每一堂的 check_article、check_diagrams、check_numbers（引用來源的數字對照 `guide/sources/`，2026-11-11），全站的 audit、add_lecture --check、skill_tree --check（每一節有題目、每一題在學習地圖上、地圖資料跟上題庫，2026-12-25、12-28；push 前的 hook 也跑這一項，見 D） | 2026-11-07 上線：`.github/workflows/verify.yml` |
| 2 理解測試 | regression test suite | 題庫：一個沒看過寫作過程的 agent 只拿頁面作答，每個答案附定位，定位落在該節、引用的文字真的寫了答案才算過 | 2026-11-08：L6 整堂（第 1–4 章 pilot 時，刪掉 K4 的算式後考算式的題轉紅），手動跑（`guide/QUIZ.md`） |
| 3 前後對照 | 和 baseline 比的 benchmark | 改過的章，舊版和新版並排重述，哪一版讀得懂 | 等第 2 層與雜訊數字 |

第 1 層：

- 觸發：push 到 `main` 且動到 `docs/`、`tools/`；「問 Claude」跑完（它用 `GITHUB_TOKEN` push，GitHub 不會因此觸發 `on: push`，所以改掛 `workflow_run`，main 沒動就跳過）；手動 `gh workflow run verify.yml -R chihmingyang/modern-ai-systems`。
- 只亮燈、不擋。push 已經進 `main`，Pages 照常部署；沒過時 commit 旁打 ✗，GitHub 寄信給觸發的人。不擋的原因：網頁編輯存檔後若檢查沒過、頁面不更新，James 會以為沒存到。
- 兩個 job 平行跑：`verify.sh all`，和網頁編輯器的測試 `test_editor.py`（2026-12-25 加；之前只有手動跑，改正文或側欄弄壞編輯器、測試過時，都要等下次有人跑才知道）。`test_editor.py` 紅了先看是哪一種：編輯器真的壞了就修 `edit.js`；L3 改寫後測試選不到它要的段落，就修測試。
- 輸出在該次 run 的 summary。本機重現：`bash tools/verify.sh all`（約 30 秒）、`python3 -I tools/test_editor.py`（約 30 秒）。
- 雜訊實驗（第 2、3 層能不能擋的前提，2026-11-07）：L6 第 2–4 章沒改，三個新審查者各審一次，BLOCK 13／17／15；21 個單位被標過，11 個三次都標。結論：不比總數，比多數決的單位集合。細節在 `REVIEW_READABILITY.md`〈審查者的雜訊〉，比對用 `tools/review_noise.py`。

---

## K. 一份 slides 拆成幾堂（2026-11-10 起）

規則在 `STYLE_ARTICLE.md` 第 0 節〈一堂不綁一份 slides〉。第一例是 L6 → L6〈Agent 可靠性〉＋ L6b〈Agent memory〉，build script 在 `notes/l06split/`（不 commit；做法記在這裡）。第二例是 L8 → L8〈Cost & Latency〉＋ L8b〈Harness Architecture〉（2026-11-16，`notes/l08split/build.py`）：原頁的目錄章從第 10 章變第 9 章，所以舊的 `l08.html#i9` 停在 L8 的目錄（第 4 點的限制），別頁連到 `#i9` 的連結要手改；`#i9-N`、`#i10`、`#x3`、`#x4`、`#t5`、`#n-harness` 照 `#moved` 表轉到 L8b。

1. **先用 DAG 決定切在哪裡。** `docs/dag.json` 裡這堂各章的節點，分成兩組之後，組和組之間沒有 deps 邊，就是乾淨的切法。目錄章、原文出處的每一篇、fineprint 的每個來源、題庫的每一節，都依觀念歸到其中一組。
2. **新頁的 key 是原編號加字母**（`l06b`）。`add_lecture.py`、`audit.py`、`verify.sh`、`dag.py`、`assemble_v7.py` 都接受 `lNN` 加一個小寫字母；`add_lecture.py` 會把新頁插在原堂之後：前一堂的下一堂、後一堂的上一堂、首頁列表的位置都跟著改。原堂在首頁的那一列（標題、英文、一句話、分鐘數）和前一堂 pager 裡的標題要手改。
3. **原頁保留留下來那一半的章號與錨點**，搬走的章在新頁從 1 重編：`id`／`href` 的 `iN`、`iN-M`、`span.idea-no`、正文與 SVG 裡的「第 N 章」、題庫的 `from`／`after`／`scope`／`at` 一起換。兩半之間的引用改成 L6〈章名〉＋連結。gloss（`n-context` 這類）兩頁都要用到的，各留一份或改連到主場那一堂。
4. **舊連結**：原頁放 `<script type="application/json" id="moved">{"to": "l06b.html", "ids": {"i6": "i2", …}}</script>`（放在 `app.js` 前）。`app.js` 在網址的錨點不在這一頁時，照表轉到新頁。`add_anchors.py` 不會把表裡的 `xN` 再編給新的本文延伸。原頁新的章號若和搬走的舊章號相同（L6 的 `#i5` 現在是目錄章），舊連結會停在原頁，這一點沒有轉址。
5. **題庫**：搬走的節、題保留原 id，新頁的 JSON 加 `"moved_from": "l06"`，`app.js` 會把讀者在舊頁的作答紀錄複製一份過來。只有拆開的那一節（L6 舊第 10 章）要分 points 和題目；新開的節用沒用過的 id（L6 的 `k43`），不要重用搬走的 id，否則舊頁的 localStorage 會被當成新題的答案。跨兩半的整合題改寫成只用本頁的節，另一堂的觀念寫在題幹裡當前提（L6b 的 x7）。
6. **別頁的連結和文字**：`grep -n 'l06.html' docs/*.html`，逐條判斷屬於哪一半；首頁課程地圖的 chip、`dag.json` 的 `src`、`excluded`、`lectures` 一起改，`python3 -I tools/dag.py` 重寫 `dag.html`。
7. 兩頁跑 `bash tools/verify.sh l06`、`l06b`，全站 `all`；新寫的 tldr、lede、目錄章開頭、兩半之間的過場句跑可讀性審查（I），只審新寫的定位；`app.js` 有改就把全站的 `?v=` 版本號加一號。
8. **第三例：L10 → L10〈GPU Basics & Roofline〉＋ L10b〈Kernel Optimization〉**（2026-11-27，`notes/l10split/build.py`、`site.py`；第四例 L7 → L7＋L7b 照同一套，`notes/l07split/`）。這一例不是兩組互不依賴，是太長、而且依賴只有單向（STYLE_ARTICLE 第 0 節〈太長就拆堂〉）。多出來的步驟：
   - 後半頁第 1 章開頭加收合的〈前情〉註（`details.gloss`，放在章首那一段之後）。註裡的段落另外編號（`註 n-l10 ¶1`），不會動到題庫 `points` 的 `at`。
   - 後半頁提到前半的「第 N 章」逐句改成 L10〈節名〉加連結；前半頁指向後半的改成 L10b〈節名〉。SVG 的 `<text>`、`aria-label`、圖說、題庫的 `key`／`why`／`points` 裡也有「第 N 章」，build script 最後用 assert 掃一次。
   - 「下一堂」「後面的講次」要重看：拆完之後，前半頁的「下一堂」變成指後半頁（L10 3.2 原本說 batching 是下一堂的主題）。
   - 題庫：`sections` 的 `from`、`points` 的 `at`、整合題的 `after` 一起換章號；跨兩半的整合題（L10 的 x5）改成只用本頁的節，另一半的觀念寫進題幹。
   - 順序（整串寫在 `notes/l10split/rebuild.sh`，用 `set -eo pipefail`：build script 的 assert 失敗時，後面的步驟不能接著跑在舊的頁面上）：build script 寫兩頁 → `add_lecture.py docs/l10b.html --sum …`（全站側欄；build script 重跑後要再跑一次，否則 `verify.sh` 的 add_lecture 會報兩頁的側欄不同步）→ `add_lecture.py --sync-own` → 兩頁 `check_article.py --fix-time` → `site.py`（首頁的列與 chip、兩列的閱讀時間、別頁的連結、`dag.json`；`add_lecture.py` 不會更新已經存在的首頁列）→ `dag.py`。重跑 build script 會蓋掉前面幾步，要整串重跑。
   - 審查：前半頁審導讀與改過的句子；後半頁除了這些，整頁再掃一次 R3 與 R15，因為讀者現在從這一頁開始讀。L10b 第一輪掃出 17 條 R3／R15，多數是前半頁定義過的詞；統一加進〈前情〉表，不在正文逐處補。修完的句子要連題庫的 `points`、`key`、`why` 一起改（build script 用替換表，最後 assert 舊說法不在了）。2026-11-27 起審查者不能寫檔，報告要它用文字回報，主線整理成 `review_reports/<名稱>/TRIAGE.md`。
   - `review_log.tsv`：搬走的章把 key 改成新頁的章號，審查後重新 `mark`。
9. **第五例：L3 → L3〈Multi-agent Workflows〉＋ L3b〈Plugin Case Studies〉**（2026-12-10，`notes/l03split/build.py`、`site.py`、`rebuild.sh`）。和前幾例不同的兩點：
   - **搬走的不是最後幾章**：原第 8、9 章搬到 L3b，原第 10 章留在 L3、重編成第 8 章（`i10`→`i8`）。原頁新的 `#i8`、`#i8-N` 和搬走的舊 id 撞號，`#moved` 表轉不走；`site.py` 要把別頁、首頁 chip、`dag.json` 的 `src` 裡舊的 `l03.html#i8…` 改成 `l03b.html#i1…`、舊的 `#i10…` 改成 `#i8…`。站外的舊連結沒辦法救。`review_log.tsv` 裡搬走或重編的章（`l03 i9`、`l03 i10`）舊的那幾行要刪掉，不然 `status` 會一直列「改過」。
   - **別的 agent 同時在改別堂時，全站接線不能直接跑**：`add_lecture.py` 會重寫每一頁的側欄。做法是拆堂的 agent 只改兩頁，把全站那一步寫成冪等的 `site.py`、先在 `/tmp` 的整份副本上測到 `verify.sh all` 全過，主線等沒有人在改 `docs/` 的空檔再執行。新頁的小標 id 照頁面的閱讀順序重編（舊頁後來才切的小標 id 是往後編的），對照記在 `#moved` 表。
10. **第六例：L2 → L2〈How Claude Code Works〉＋ L2b〈Extending Claude Code〉**（2026-12-10，`notes/l02split/build.py`、`site.py`、`rebuild.sh`）。有題庫，而且新頁的最後一章是從兩個章拼起來的（原 2.3、2.4 加原 10.5）。多出來的三點：
   - `points` 的 `at` 不能只換章號：拼起來的章和少了小節的章，段落與圖表的編號都變了。build.py 用 `quiz.unit_map` 取舊頁與新頁每一節的單位清單，用 difflib 對齊後逐條換，最後 assert 每一條都解析得到、而且落在自己那一節。
   - 題庫每個 scope 的章都要有一節從章首開始，所以拼出來的新章，第一節的 `from` 寫章 id（k8 的 `from: i6`），`#moved` 表仍把舊小標對到新小標。原頁不重編 id 時沒有撞號，`#moved` 表可以列全部搬走的 id；站內連結仍直接改成指向新頁，不靠轉址。
   - build script 每次從拆之前的備份重建兩頁；拆完之後的審查修改是直接改頁面的，所以拆完就不能再重跑 build script（L2 題庫的舊 script `notes/quiz/l02/scripts/` 也一樣）。
11. **第七例：L4 → L4〈Context Management〉＋ L4b〈Tool Design & Prompting〉**（2026-12-17，`notes/l04split/build.py`、`editC.py`、`editD.py`、`red-l04*.json`、`site.py`、`rebuild.sh`、`packs.py`、`packs2.py`）。沒有題庫，切在第 5、6 章之間，錨點不撞號。這一例做了三件和前面不一樣的事：
   - **審查後的修改不直接改頁面，整串維持可重跑。** 第 10 點最後一條的做法（拆完直接改頁面）在底會變的時候接不回來。這一例把每一輪寫成接在 `build.py` 後面的一支：新寫的句子（導讀、lede、〈前情〉註、過場）直接改在 `build.py`；拆之前就有的舊文被審查標到的，寫成 `editC.py`（第一輪）、`editD.py`（第二輪），每一筆是（舊, 新）、舊字串要剛好出現一次；紅字是一份清單，用 `tools/red_add.py` 套。`build.py` 有一個檢查：搬過去的正文除了章號與跨頁引用一個字都沒動，所以舊文的修改一定要放在它後面，不能混進去。
   - **拆到一半，底被別的 session 換掉**（這一例做到第二輪審查之前，`origin/main` 多了 L2 拆堂的 commit，全站側欄、首頁、`dag.json`、`review_log.tsv` 都動了，L4 裡 12 處「L2」變成「L2b」）。接法：(1) 先把工作樹整份備份（`git stash -u` 加一份複本），rebase 自己還沒 push 的 commit；(2) 不要 `stash pop`，全站側欄一定衝突；把 `build.py` 的 `BASE` 改成新的 commit，重跑 `rebuild.sh`；(3) 替換表裡用到舊字的幾筆會被 assert 擋下來（這一例只有兩筆：`L4 / 16`、pager-note 的「L2」），逐條改；(4) `site.py` 裡別頁的字串照新的底改（閱讀順序、原本在 L2 現在在 L2b 的三處）；(5) 重跑之後拿新舊兩頁的讀者文字 diff，把已知的差別（L2b）正規化掉，剩下要是 0 行。
   - **不在重跑鏈裡的檔會跟著 stash 不見。** `guide/sources/l04.md` 新增的一節是直接改的，stash 之後回到舊的樣子，重跑也不會補回來，要從備份接回去。直接改的 guide 檔，rebase 前先列出來（`git status --short guide/`）。
   - 其他：`review_pack.py` 不印 `header.part-head`，lede 是新寫的，`packs.py` 把它補成一組 `#lede` 放在導讀和第 1 章之間；第二輪的定位用「新文字裡的一小段」重新找，不手抄 ¶ 編號。別頁只因為「L4」改成「L4b」而變成「改過」的章，用 `review_status.py mark --date <原日期> --checklist <原版本> --why …` 接回原本的紀錄，不要用今天的日期蓋掉。閱讀順序由 DAG 判斷：L3、L3b、L5 的節點沒有一個經過後半的節點，所以 L4b 接在 L4 後面只是方便，頁面上寫明可以晚讀。
12. **第八例：L8 → L8〈Cost & Prefix Cache〉＋ L8e〈Cost Levers & Latency〉**（2026-12-24，`notes/l08split/build.py`、`site.py`、`rebuild.sh`）。有題庫，切在第 4、5 章之間。和前面不同的幾點：
   - **同一頁第二次拆**（L8 在 11-16 拆過 L8b）。`#moved` 改成一個 list，一張表對一個目的頁；`app.js` 與 `add_anchors.py` 兩種寫法都接受。字母用下一個沒用過的（`l08e`；b、c、d 已經有了），閱讀順序寫在 `course.py`，和字母無關。
   - **原頁改了堂名**（latency 搬走了）。`course.py` 的 `SHORT`、h1、`dag.json` 的 `lectures` 之外，別頁正文和題庫裡寫死的堂名也要換：`site.py` 看堂名後面那個連結指到哪一頁來決定換成哪個名字，沒有連結的（題庫的 JSON、`l08-exec.html`）逐條列出手改。跑完 `grep -c 'Cost & Latency\|Cost &amp; Latency' docs/*` 要是 0。
   - **查閱章依觀念分到兩頁**，原頁的查閱從 `i9` 重編成 `i5`，和搬走的舊 `#i5` 撞號（第 9 點的限制）；站內連結由 `site.py` 直接改。題庫的查閱那一節（k46）也跟著分：留下的 point 留在 k46，搬走的 point 與題目放進新頁的新節（k49），題目 id 不變。
   - **`rebuild.sh` 先把別頁還原到 BASE 再重跑**，所以 `site.py` 寫壞了可以整串重來（這一例第一次的堂名判斷用錯位移，就是這樣救的）。審查後的修改都寫回 `build.py`。別頁只因為堂名與連結變成「改過」的章，用一段 script 比對 BASE 與現在的狀態，把原本 ok 的接回原紀錄（第 11 點最後一條的做法，20 章）。
   - 審查：兩頁的導讀各一包（lede 補在包尾），各兩輪；新頁整頁掃一輪 R3／R15。新頁第一輪 22 個 BLOCK 幾乎都是前半或更前面的堂定義過的詞，統一補進〈前情〉註；指到前半例子的三句在原地改。
