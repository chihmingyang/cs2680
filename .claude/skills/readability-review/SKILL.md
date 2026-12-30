---
name: readability-review
description: 改了 docs/lXX.html 的正文（新寫一堂、改成 v7、rewrite-with-example、fact-check-extension）之後、push 之前用；或 James 說「跑一次可讀性審查」「review 一下 L6」時用。把改過的章打包成讀者視角的純文字，開一個全新的 subagent 當審查者，照 guide/REVIEW_READABILITY.md 的 checklist 逐單位重述並標 BLOCK／NIT，作者修完 BLOCK 再審一輪，最多兩輪，然後才 push。
---

# 可讀性審查：另一個 agent 讀一遍，blocker 清零才 push

規則與 checklist 在 `guide/REVIEW_READABILITY.md`，流程在 `guide/WORKFLOW.md` I。這份 skill 是操作步驟。核心是三件事：審查者是**另一個 session**；它只拿到**讀者看得到的文字**；它要**重述**，不能說「看得懂」。

## 審查者用哪個 model（2026-12-30）

正文的審查者填 **`model: "fable"`**，第二輪和 tldr 那一包也一樣（2026-12-30 James：「最低限度就是 opus 5.6，planning or complicated task use Fable 5.2」）。它是正文唯一的一關，R1–R19 要逐條判斷，算複雜的那一類。不要留空：留空會繼承主 session 的 model。題目那幾關的表在 `build-quiz` 的〈各關的 subagent 用哪個 model〉。

- **James 在這個 session 指定了 model 或 effort，照他說的。** 例如「這次審查用 Opus 就好」。

## 1. 打包改過的章

```bash
# 在 repo 根目錄跑；下面的 <repo> 換成 git rev-parse --show-toplevel 印出的路徑
python3 -I tools/review_pack.py docs/lXX.html --since origin/main --units                       # 哪些組有改（tldr 也算）、各幾個單位
python3 -I tools/review_pack.py docs/lXX.html --since origin/main --prefix > notes/review/lXX-pack.md   # 審改過的章，前面的章當上下文
python3 -I tools/review_pack.py docs/lXX.html --chapter tldr > notes/review/lXX-tldr.md        # 改到 tldr 時：tldr 單獨一包、單獨一個審查者
```

- **永遠用 `--prefix`，不給整頁**（2026-11-07）。包裡從頁首到最後一個要審的章，前面不審的章標「上下文」，後面的章不印。原因：讀者讀到第 3 章時還沒看過第 6 章；審查者若看過，就會靠第 6 章讀懂第 3 章，然後放行。L1 tldr「聊天是 1 次、750 token、105 token」就是審查者先讀過第 1 章的長條圖才過的。
- **Tldr 單獨一個審查者**，只給 `--chapter tldr`：只讀 tldr 的讀者什麼都還沒讀。這包只有 5 個單位左右，很便宜。`--since` 抓到 tldr 有改時，把它從主包拿掉（`--chapter i3 i5 --prefix` 列出其他有改的章），另開這一包。
- 新寫一堂或改成 v7：tldr 一包；各章 `--chapter i1 … i10 --prefix`。
- 只改一章或一段：`--since origin/main --prefix` 會自動只審那一章；也可以 `--chapter i2 --prefix`。
- 單位數超過 300，分成前後兩段各一個審查者：第一個 `--chapter i1 … i5 --prefix`，第二個 `--chapter i6 … i10 --prefix`（i1–i5 自動成為上下文）。L6 pilot 的教訓是不能只給半頁：R3「名詞沒解釋」會大量誤報（第 1–5 章解釋過的 run、context、harness、store，第 6–10 章的審查者全標成 BLOCK），53 個 BLOCK 裡約 15 個是這種。前文要給，後文不給。
- 同一段之內，前面的單位還是看得到後面的單位（例如 i1 看得到 i5）。這一段靠審查者每個單位寫「靠：」來抓（R13），不完全可靠；要更嚴就把段切小。
- pack 會印 code block 的內容（`codeN 內容`），因為正文會指著它說「第二種」「這些欄位」；少了它，這類句子會被誤判成 R2。

**要審的章有圖，就連截圖一起給**（2026-12-30，R20）。審查包把圖印成一段文字，審查者讀的是兩段文字，體會不到眼睛要在圖和字之間上下跑；L9 第 1 章的六段圖就這樣過了：

```bash
python3 -I tools/fig_text.py todo lXX                                                          # 改過、還沒看的圖的編號
python3 -I tools/fig_shots.py docs/lXX.html notes/review/lXX-figs <上一行的編號>                 # 每張拍圖和前後的字
```

Prompt 的第 2 行加：「圖的截圖在 `<repo>/notes/review/lXX-figs/`，每張都用 Read 看過，R20 照截圖判斷。」審完、改完，每張記一筆：`python3 -I tools/fig_text.py mark lXX 沒問題 rest`（或 `改過`、`留著` 加理由）。

## 2. 開審查者（全新的 subagent）

一堂的審查者約 9 萬 token、4–5 分鐘（L6 pilot：三個審查者各 177／164／219 個單位）；加了 R11–R14 與「靠：」之後，100 個單位就要 15 萬 token、10–14 分鐘（2026-11-07）。同一包審兩次，BLOCK 數會差 ±2，見 `REVIEW_READABILITY.md`〈審查者的雜訊〉。

用 Agent tool 開一個 **general-purpose**（不是 fork：fork 會帶著寫作的 context，就不是另一個人了）。Prompt 是三段接起來：

1. `.claude/skills/readability-review/reviewer-prompt.md` 全文。
2. 一行：「審查包在 `<repo>/notes/review/lXX-pack.md`，用 Read 讀它。報告寫到 `<repo>/notes/review/lXX-YYYYMMDD.md`。」
3. 一行：「不要讀 repo 裡的其他檔案，不要上網查。」

審查者只能 Read 和 Write 那兩個檔案（加上截圖）。它讀了 slides 或 `sources/`，審查就失效，因為讀者沒有那些。

Claude Code 裡的寫法（claude.ai 的 Agent tool 同理）：

```
Agent(subagent_type="general-purpose", run_in_background=false,
      prompt=<reviewer-prompt.md 全文> + "\n\n審查包在 <repo>/notes/review/l06-pack.md ……")
```

## 3. 讀報告，修 BLOCK

報告格式見 `REVIEW_READABILITY.md`。每個 BLOCK：

- 先看審查者「我讀到的」和你要表達的差在哪。差在哪就是 bug 在哪。
- **先處理報告最後的「可以刪的句子」**（2026-11-25）：預設刪；同一句被標過兩次以上、或它是規則規定的句型，照 `REVIEW_READABILITY.md`〈可以刪的句子、重複出現的 NIT〉處理。
- **修法有順序，補字排最後**（2026-11-16，L8 第 2 章：每條 BLOCK 都靠補字修，修完那一段變成七個新名詞加六個數字，James：「一堆數字，可讀性會好嗎？」）。每個 BLOCK 依序問：
  1. **能刪嗎？** 這句、這個數字、這個例子拿掉，論證還站得住嗎？站得住就刪。
  2. **能搬嗎？** 數字搬進圖或表；細節收進查閱；只是「可以照打」的操作直接刪（2026-11-17 起沒有動手試試）。
  3. **能合併嗎？** 同一件事兩個名字（R15），刪掉一個，不要補一句把它們接起來。名字用英文的業界或 API 用語（STYLE_ARTICLE 第 1 節〈一個觀念一個名字〉）。
  4. 前三種都不行，才補字。補的時候只補推理少的那一步（R9），不補背景。
- **刪掉一個名字，它的「第一次出現」會移位**（2026-11-16，L8 第 2 輪有兩個 BLOCK 這樣來）：刪了某句裡的名詞，用 grep 找它下一次出現的地方，看那裡有沒有定義。
- **修完比一次負荷**：改過的每一段，數修改前後的數字和第一次出現的名詞。修完反而變多，就是修錯了方向，回到上面換一種修法。`check_article.py` 會對超過 5 個數字的段落印 warn（R18）。
- 修法照 `rewrite-with-example`：接順句子、名詞第一次出現補來歷、表格格子寫成有主詞的完整句。格子放不下就把主張搬回正文，格子只留標籤。
- 保留語放句尾括號：「（Anthropic 一家的經驗，不是對照實驗）」。引用要帶結論：「Anthropic 2026-03 的 harness 實驗：agent 替自己的成果打分時穩定給高分」。
- 不修的 BLOCK，在報告那一條底下寫一句為什麼。

修完跑一次 `check_article.py`（表格的格子和段落的數字現在也有 lint，見下）。

## 4. 第二輪：只審被標過的單位

```bash
python3 -I tools/review_pack.py docs/lXX.html --chapter i2 i5 --prefix > notes/review/lXX-pack2.md   # tldr 被標過就另開 --chapter tldr
```

再開一個全新的審查者，prompt 多一句：「只審這些定位：[#i2 表2 列2 ‹為什麼抓不到›]（第一輪讀到：……）、[#i5 ¶4]（第一輪讀到：……）……其他單位略過。作者加了段落時定位會移動，依『第一輪讀到』的內容找到對應的單位。」報告寫到 `lXX-YYYYMMDD-r2.md`。兩輪後還有 BLOCK，留給 James，不開第三輪。

**「最難讀的三處」不是附註，每一處都要處理**（2026-12-24，L7 6.2：11-11 兩輪審查都把 METR 那一段列進最難讀的三處，第二輪寫「要停下來自己驗算一次才跟得上，雖然每個數字都有標籤」；它不是 BLOCK，TRIAGE 記成不修，六週後 James 貼出來說很難讀）：

- 第一輪的三處一律進第二輪的定位清單，不是 BLOCK 也進。
- 每一處在 `TRIAGE.md` 都要有一行：修了什麼，或為什麼不修。
- **同一個單位兩輪都上榜，就當 BLOCK 修**，照第 3 步的順序（先刪、再搬進圖或表、最後才補字）。「每個數字都有標籤」「審查者說跟得上」不能當不修的理由：審查者過關的標準是複述得出來，榜上問的是讀起來費不費力，這是兩件事。
- 修完不開第三輪；改過的那一段比一次負荷（第 3 步〈修完比一次負荷〉），回覆 James 時說這一處修完沒有再審。

## 5. push 與回報

- `notes/review/` 是暫存。審完把各輪報告和 `TRIAGE.md`（每個 BLOCK 判 fix／strict／needs-source 和一句理由，見 `REVIEW_READABILITY.md`〈誰判斷要不要修〉）複製到 `guide/review_reports/lXX-YYYYMMDD/`，和頁面一起 commit。
- 照 WORKFLOW D push。
- 回覆 James：只給數字（幾個 BLOCK、fix／strict／needs-source 各幾個）、要他知道的決定，和 `guide/review_reports/` 那個資料夾的連結。哪些要修由作者判斷，不列清單請他挑（2026-11-11）。

修完第二輪、沒有 BLOCK 之後，記下這些章用哪一版 checklist 審過，和頁面一起 commit：

```bash
python3 -I tools/review_status.py mark lXX i2 i5      # 不寫章就是整頁
python3 -I tools/review_status.py status lXX          # 還有哪些章是「舊規則」「改過」「沒審過」
```

審查記完之後，下一步是標紅字：照 `.claude/skills/mark-red/SKILL.md`（`tools/red_path.py lXX <審過的章>`）。修 BLOCK 的時候不要順手加紅字。

## 6. 校準：James 說審查沒抓到

**先存成測試題，再改規則。** 在 `guide/review_cases/<id>.md` 記這個事件（格式在 `tools/review_eval.py` 開頭：頁面、修改前的 commit、章、原文裡幾個字）。改完 checklist 或 prompt 之後：

```bash
python3 -I tools/review_eval.py pack                  # 每個事件一份審查包，寫到 notes/review/cases/
# 每個事件開一個全新的審查者（同第 2 步），報告寫到 notes/review/cases/<id>-report.md；不說哪個單位是事件
python3 -I tools/review_eval.py score                 # recall：James 抱怨過的地方，審查者先擋下幾成
```

新事件要抓得到，舊事件不能掉；結果記一行到 `guide/review_cases/RESULTS.md`。新事件的原文先不要貼進 `reviewer-prompt.md` 當例子（貼了就不能當測試題，要標 `in_prompt: yes`）；先改條文的說法。

James 看頁面還是說看不懂，或抽查發現審查者標錯：

1. 問 checklist 哪一條該抓到。有條目 → 在 `reviewer-prompt.md` 的那一條加一個例子。沒條目 → `REVIEW_READABILITY.md` 加 R9…，`reviewer-prompt.md` 同步。
2. 兩份文件開頭的更新行各加一句。
3. 不要為了這一次去改頁面以外的規則（版面、紅字、章數），那是別的 skill 的事。

## 和 lint 的分工

`check_article.py` 現在也看表格的格子（2026-11-06）：

- 格子裡有外部連結或年月、冒號後不到 12 個字 → warn「引用只有出處」（R5 的機械版）。
- 格子裡「單一公司」「不是對照實驗」等保留語不在括號裡 → warn（R6 的機械版）。
- 一段正文超過 5 個數字 → warn「一段太多數字」（R18 的機械版，2026-11-16）。章號、L8、日期、model 版本號、code 不算；一步一步的算式可以加 `data-inline` 跳過。
- 一段正文 10 個數字以上 → **不是 warn，擋 push**（2026-12-24）。舊帳記在 `guide/r18_backlog.tsv`（每一頁還允許幾段），只能減不能加：修掉一段就跑 `python3 -I tools/r18_backlog.py ratchet`，把那一頁的數字降下來一起 commit。`python3 -I tools/r18_backlog.py list` 印全站還沒清的段落，數字最多的排最前面；動到某一堂時，從這份清單挑那一堂的段落一起修。

Lint 抓得到的不用等審查者；審查者抓需要判斷的（R1、R2、R4、R7）。
