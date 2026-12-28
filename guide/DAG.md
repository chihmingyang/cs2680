# 觀念 DAG：規則

更新紀錄在 `guide/CHANGELOG.md`。

頁面：https://chihmingyang.github.io/modern-ai-systems/dag.html （2026-11-08 起；首頁「課程地圖」有連結，2026-11-09）。**頁面是英文的**（James 2026-11-08 要求；中文的主題名像「放大與人」他讀不出語意），所以 `dag.json` 的 `name`、`short`、`why`、主題名、難度名都用英文；出處章名照頁面的中文顯示，因為連過去的是中文頁。
資料：`docs/dag.json`。頁面由 `python3 -I tools/dag.py` 產生，改資料就重跑；`--check` 只檢查，`verify.sh` 會跑。

## 為什麼要有這張圖

James 2026-11-08 提出：課程現在用一小時的 slides 切成一堂一堂，沒有對到真正的概念理解；他要一張觀念的 DAG，每個觀念是某個觀念的延伸，分基礎、進階、專家三級，之後把整個課程改成 DAG 的形式進行。這張圖是第一步：先把現有 11 堂的核心觀念拆成節點、畫出「要先懂」的邊，算出講次和觀念對不上的地方，再談怎麼重新分堂。

## 節點：從「腦袋裡的單位」出發，不從章出發

James 2026-11-09：granularity 要以大腦的觀念為第一性原理，不要被現在的 slide 課程綁架。所以節點的單位是「讀者腦袋裡要有的東西」，章只是來源。

- 兩種節點（`kind`）：
  - `concept`：心智模型。一個系統行為，換產品還是對（loop、context、KV cache、Amdahl 上限）。concept 是 DAG 的骨架，**不能依賴 practice**，`--check` 會擋。
  - `practice`：套用心智模型的決定規則、技巧或案例（grep first、checkpoint 與上限、FlashAttention）。practice 可以依賴 concept 和別的 practice。頁面上 practice 是淡色虛線框，可以用「Show practices」關掉只看骨架。
- concept 的測試：不提產品名、不提講次、不提這門課，這句話還成立嗎？只有加上「Claude Code」「CLAUDE.md」才說得通的，節點是那個一般的想法，產品是它的例子。所以：
  - CLAUDE.md、auto memory → 一個 concept `persistent-text`（存一次、每個 session 都注入的文字）
  - skill、offloading → 一個 concept `context-admission`（用到才進來）
  - subagent、multi-agent 的「只能傳文字」 → 一個 concept `separate-contexts`
  - worktree、L11 的執行環境 → 一個 practice `isolation`
  - hook 是 practice `hooks`（掛在事件上的程式），Superpowers vs mattpocock 是它的例子
  - MCP 是 practice `mcp`（外部 tool server），plugin 是 practice
- 一個節點一句主張：能寫成一句話、有自己的前置、刪掉它後面某個節點讀不懂。課程裡的案例（Caveman、Superpowers、dsh-superagent）不是節點，是它說明的那個節點裡的例子（寫進 `name`／`why`，`src` 指到那一章，所以覆蓋檢查還是過）。
- 只有一個根：`next-token`——model 是一個沒有記憶的函數，token 序列進、下一個 token 的機率分布出。sampling、tokens、agent loop、prefill／decode 全部從它延伸；GPU 那條線另有一個根 `gpu-throughput`。
- 每一堂核心觀念的每一章都要被某個節點的 `src` 蓋到；目錄章列在 `excluded`。
- 欄位：`id`（英文 slug）、`name`（一句話主張）、`short`（方塊上的短名，要能單獨讀懂；方塊 124px 寬、12px 字、最多兩行，`--check` 用字寬估算，放不下是 ERROR）、`tier`（Basic／Intermediate／Expert）、`kind`、`theme`（泳道）、`src`、`deps`、`why`。
- `why` 寫「From X and Y: …」（根寫 Root.），只點名直接前置；要說出少了前置哪裡讀不懂。寫不出來就是邊畫錯了。

## 邊

- `deps` 裡的 A 對這個節點 B 的意思是「讀 B 之前要先懂 A」。方向是前置 → 延伸。
- 只畫直接的前置。A → C 能從 A → B → C 推出來就不畫；`--check` 會把這種多餘的邊列成 warn，目前 0 條。
- 邊只看觀念，不看講次。前置在後面的講次是正常的，那正是要找的落差。

## 難度

| 難度 | 標準 |
|---|---|
| Basic | 一句話能說清楚；靠日常經驗或一個前置觀念就能懂；不懂它，後面多數觀念讀不下去 |
| Intermediate | 要同時拿著兩個以上的前置觀念才能懂；通常是在做一個設計決定，或算一次帳 |
| Expert | 要進到機制內部（算式、硬體單元、演算法），或要能判斷研究結論的效度；不自己做 serving、harness、評估的人可以跳過，不影響上游的判斷 |

- 難度是觀念本身的性質，不是圖上的深度。「分散式狀態」在第 2 層但是專家；「先用檔案」在第 7 層但是進階。
- 一條硬規則：前置的難度不能比這個觀念高（Basic ≤ Intermediate ≤ Expert）。違反就是邊畫錯或難度標錯，`--check` 會擋。

## 版面

- x 是依賴深度：從起點算最長路徑的長度。第 k 層的前置都在前 k 層，所以由左到右就是一個合法的閱讀順序（拓樸排序）。
- y 是主題泳道（`themes` 的順序，15 條，第一條「The model as a function」放根；2026-12-23 加 Agent safety、Self-improving harnesses、Speculative decoding、Quantization 四條）。同一格有好幾個觀念時上下排，依前置的位置排序。
- 顏色是難度：Basic `--dg-a`、Intermediate `--dg-c`、Expert `--dg-d`，方塊左緣的灰條也跟著難度變深。
- hover／點一個觀念：前置用藍實線往左亮，延伸用橘虛線往右亮，其他淡掉；下方面板顯示主張、`why`、出處、前置、延伸出去的觀念。清單裡的觀念名也都可以點。
- 圖例放在圖的上方、篩選列下面（圖高 3000px 以上，放在圖下面要捲完才看得到）：方框、線、點選後的顏色各一行；難度的顏色篩選列已經有，不重複。圖說照 STYLE_ARTICLE 第 6 節，一行。
- 篩選：難度勾選、講次下拉（看一堂的章散在圖的哪裡）、Show practices（關掉只剩 concept 骨架）。「Fit to width」預設開，把約 1400px 的圖縮進內容欄（視窗 1100px 以上才縮）；關掉就 1:1 橫向捲。
- 這一頁沒有側欄：圖要 1178px 寬，有側欄的內容欄只有 920px。topbar 的連結不要加 `rel`，手機版的 CSS 會把 `.lecnav a[rel]` 畫成圓形箭頭鈕。

## 頁面下半（從資料算出來）

- **一個觀念散在兩堂**：`src` 跨兩堂的節點。
- **前置觀念在後面的講次**：節點被教的那一堂（`src[0]`）之前，前置連帶過都沒出現過（前置的 `src` 裡最早的講次 > 節點的主要講次）。前置若在更早的講次提過一句就不算，所以這個數字比「主要講次比較」小很多（7 條對 17 條）。
- **每一堂的難度組成與深度範圍**：節點算在 `src[0]` 那一堂。
- **依賴順序的閱讀清單**：一層一組，層內依主題。是改成 DAG 形式時的順序草稿，不是分堂。

## 課程：一門課是一份清單（2026-12-24）

James 2026-12-24：之後要有一個可以放好幾門課的學習平台（登入、學習紀錄、pass 或沒 pass 的認證），Modern AI Systems 也想拆成兩三門，另外加一門所有人都讀的 AI Safety；「把這四門課寫成清單（各要哪幾堂、哪些節點）」。

做法是不搬檔案：檔名是固定代號，連結和作答紀錄都靠它。一門課只是一份清單，說它要哪幾組的堂、要過哪些節點，所以同一節可以被兩門課用到。

- 定義寫在 `tools/course.py`：`COURSES`（四門課的名字、狀態、前置課）、`COURSE_OF_GROUP`（十組各屬於哪一門）、`FOUNDATION_NODES`。
- `python3 -I tools/courses.py` 從定義和 `docs/dag.json` 算出 `docs/courses.json`，平台讀這一份；`--check` 只檢查，`verify.sh` 會跑。`courses.json` 不手改。改了 `dag.json` 或 `course.py` 的組，就重跑一次。

| 課 | 狀態 | 堂 | pass 的節點 | 前置 |
|---|---|---|---|---|
| Foundations | 可以用（2026-12-24 寫成 `l00`〈LLM Foundations〉，題庫 2026-12-25 建好） | 主線 1（第一組；深入版在 Inference Basics 第 1、9 章與 GPU Basics 第 1 章） | 6 | 無 |
| Agent Systems | 可以用 | 主線 13、選讀 5（第 2 到 8 組） | 67 | Foundations |
| Inference Systems | 可以用 | 主線 4、選讀 5（後兩組） | 17 | Foundations，另外六個 agent 的節點 |
| AI Safety | 提案，還沒寫 | 0 | 0（借用 `prompt-injection`、`lethal-trifecta`） | 七個 Basic 節點 |

為什麼切在這裡：244 條邊裡，agent 那一半往 inference 那一半的依賴只落在六個 Basic 節點（`next-token`、`sampling`、`prefill-decode`、`kv-cache`、`batching`、`gpu-throughput`）。把這六個拿出來當 Foundations，Agent Systems 就不需要 Inference Systems 的任何節點。反方向還有三條邊，都在 Serving for Agents：`kv-cache-storage` 要 `agent-loop`、`agent-traffic` 要 `prefix-cache`、`sandbox-supply` 要 `permissions`；連同它們的前置共六個節點，列在 Inference Systems 的 `needs`。平台考這三個節點之前先確認那六個，不必要求先 pass 整門 Agent Systems。

pass 的定義（James：output 是有沒有 pass，不是分數；沒 pass 代表有些觀念還沒到基本要求）：

- `nodes.pass`：主線的堂教到的 Basic 與 Intermediate 節點。這些都到門檻就 pass；沒 pass 時列出還沒到的節點，每個節點的 `src` 連回那一節。
- `nodes.beyond`：主線的堂裡的 Expert 節點，和只在選讀的堂出現的節點。不算進 pass。Inference Systems 的 beyond 有 39 個，比 pass 多，因為那一半的節點大多是 Expert。
- 「教到」看節點的每一個 `src`：`memory-poisoning` 的主場在選讀的 Agent Memory，但主線的 Agent Safety 2.2 也教，所以算 pass。
- 門檻是幾級（Socratic tutor 的 0–5 級）由平台定，不寫在清單裡。

`courses.py` 擋的錯：節點沒有分完或分到兩門；Foundations 不封閉；agent 的節點依賴了不在 Foundations 的 inference 節點；要 pass 的節點，前置卻在 beyond。

Foundations 在 2026-12-24 寫成獨立的一堂 `l00`：六個節點的 `src[0]` 改指 `l00#i1`–`#i6`，原本的 `src` 留在後面；根節點因此落在主線第 1 堂，〈2026-12-23〉記的「L1 總覽和根在 L9」那個循環少了一個原因。還沒定的：AI Safety 的範圍（`course.py` 裡的 `todo` 是提案：資料、核實、留給人確認的動作、揭露、不過度依賴）。

## 每一題都在地圖上：`quiz_src`（2026-12-28）

學習地圖上一顆星是一個節點。題目分兩種：

- **點亮用的**：第一個教這個觀念的那一堂（pass 的節點用主線第一堂，其餘用 `src[0]`），那一堂裡考這個觀念的題全部算，不管在哪一章（2026-12-28 James：「同一堂的算進去」）。答對八成就亮。
- **別堂也考它的**（`course-data.json` 的 `more`）：同一個觀念在別堂又講一次。列在那顆星的說明裡，記得答對幾題，不影響亮不亮（同一天 James：「別堂 259 題只顯示」）。算進去的話，別堂補了題，亮著的星會熄掉；只讀 Foundations 的人也得去做 Inference 的題。

一節小測屬於哪個節點，照這個順序找：`quiz_src` 寫的，再來是節點的 `src`；兩者都先對小節、再對整章。`quiz_src` 收 `src` 管不到的：查閱章（在 `excluded`，不是觀念，但有題目）和 L1 的補充頁 `l01-more`。都找不到就是錯誤，push 會被擋。

起因：補完題庫那天，145 個觀念都有題目，但沒有反過來查。663 節裡有 110 節的題目，地圖上看不到。

## 怎麼改

1. 改 `docs/dag.json`。講次的 key 可以帶一個字母（`l06b`，2026-11-10 一份 slides 拆成兩堂），`src`、`excluded`、`lectures` 都用它；頁面上顯示堂名，方塊裡是主線編號（選讀寫 opt），排序照 `tools/course.py` 的閱讀順序。新講次：每章一個節點（或拆、併），`src` 對到 `docs/lXX.html` 的章 id；目錄章加進 `excluded`。
2. `python3 -I tools/dag.py --check`，看 ERROR 和 warn。
3. `python3 -I tools/dag.py` 重寫 `docs/dag.html`，截圖看一次（圖、點一個節點、手機版）。
4. 章 id 改了（`add_anchors.py` 重編）會被覆蓋檢查抓到：每一章都要被某個節點蓋到或在 `excluded`。加進 `excluded` 的章有題目，就要在 `quiz_src` 寫它屬於哪個節點。

## 2026-11-09 第二版的判斷（James 說 granularity 他交給我）

- 93 個節點：58 concept、35 practice；152 條邊；9 層；21 個觀念散在兩堂以上；8 條前置在後面講次的邊。
- 從第一版（100 個節點、以章為單位）改掉的：根從 4 個收成「next-token 函數」加 GPU 兩個；probabilistic 併進 sampling；CLAUDE.md 與 memory 併成 persistent-text；skill 併進 context-admission；subagent 與 text-only-channel 併成 separate-contexts；worktree 與 L11 執行環境併成 isolation；Caveman、Superpowers、dsh-superagent 三個案例降成例子；metrics 直接接 cost-per-success（不再經過 two-layer-testing）。
- 難度分布：Basic 20、Intermediate 61、Expert 12。
- 最值得先動的邊（前置在後面講次、連帶過都沒有）：MCP → tool（L4）、verification-defines-autonomy（L3）→ verification-loop（L6）、fix-harness-first（L4）→ failure-layers（L6）、memory-backend（L6）→ eval-driven-decisions（L7）、disaggregation（L1）→ three-numbers（L9）、two-layer-testing（L1）→ code-vs-text（L2）。

## 2026-12-23 補上 L12–L15、L8c、L8d、L13b

James：「補進觀念圖」。原本這八堂的 61 章都列在 `excluded`；現在 143 個節點（91 concept、52 practice）、244 條邊、10 層、15 條泳道。難度：Basic 21、Intermediate 84、Expert 38。

- 新節點 50 個，一章一個，只有 L13 第 1、2 章併成 `draft-verify`（閒置算力是 speculative decoding 的前提，不是另一個觀念）。各堂最後的查閱章和 L15 第 7 章（整門課的回顧）留在 `excluded`。
- 併進現有節點的：`prompt-injection` 加 `l08c#i1-1`，`memory-poisoning` 加 `l08c#i2-2`，`disaggregation` 加 `l12#i4-4`。
- `kv-architectures` 改寫：主場搬到 L13b 第 2 章（GQA、MLA、CLA、YOCO，縮每個 token 的 bytes），前置從 `three-numbers` 改成新的 `kv-three-costs`；sliding window、fixed-size state、sparse attention 各有自己的節點。L9 第 6 章仍掛在 `kv-architectures` 的 `src`，它是這四類的短版。
- L15 第 1 章沒有併進 L1 的 `assumptions`：兩邊列的假設不一樣（L1 是 classic systems 的五個，L15 是 chat serving 的四個），所以另立 `agent-traffic`。
- 泳道：L12、L15 放 Serving；L12b 放 GPU and kernels；L13b 放 Inside the model；L13、L14、L8c、L8d 各一條新泳道。
- 前置的依據：章裡連到別堂的連結，加上各章開頭寫的「上一章」「第 N 章」。沒有另外請人審過，節點的 `name` 是照各章小標寫的。
- 以堂為單位仍然排不出拓樸順序：把節點算在 `src[0]` 那一堂、收縮成堂的圖，L1–L10 還是一個循環（主因是 L1 總覽和根在 L9）。這件事還沒處理。

## 2026-12-26 重要性審核之後

27 堂照審核搬動內容之後，節點跟著改；現在 145 個節點、245 條邊。

- **照讀者拆的兩個節點。** `eviction-admission` 拆成 `admission-control`（Intermediate：少收幾個 session throughput 反而高、metastability，`l15#i5-3`、`#i5-4`）與 `kv-eviction`（Expert：LRU 與從尾端各丟一點，`l15#i5-1`）；`gpu-util`（Intermediate：nvidia-smi 的 100% 只代表有 kernel 在跑，`l10#i5-1`）從 `gpu-measurement` 拆出來。理由相同：前一半是用 agent、看監控的人也要懂的，後一半是調 engine 的人才用得到的，綁在一個 Expert 節點裡就不算進 pass。
- **主線不依賴選讀。** GPU 晶片內部搬到選讀的 Kernel Optimization 之後，`chip-internals` 的 `src` 改成 `l10b#i1`；`roofline` 加上 `l10#i4`（peak 只有矩陣乘法拿得到），`gpu-measurement` 的前置從 `chip-internals` 換成 `gpu-util`。
- **跟著內容搬的 `src`。** `secrets-transcript` → `l02#i4-6`、`l02#i4-7`（主線，原本只在選讀的 `l11#i7`）；`partial-failure` 的第二個出處 → `l12b#i7-1`；`datacenter` 縮成故障與電力（`l12b#i7`），scale-up／scale-out 與線路頻寬歸 `comm-vs-links`，所以 `comm-vs-links` 不再依賴 `datacenter`；`plugins` 加 `l03b#i3`；`gpu-programming`、`fusion-flash`、`inter-kernel`、`ai-kernels` 的章號各加一；`review-bottleneck` 拿掉 `l11#i1`（併進導讀）。
- **只改 `name`／`why` 的**：`per-token-kv`（拿掉「13×」）、`tool-design` 與 `execution-tools`（「只給 shell 夠不夠」搬到 Execution 那一章）、`prefix-index`、`paged-kv`、`kv-cache-storage`、`noise`、`eval-driven-decisions`（paired comparison 與 iteration loop 的主場在 Building Evals）。
- `excluded`：`l12b#i7` → `l12b#i8`（查閱章往後一章）；`l15#i7`、`l15#i8` 的理由改寫。
- 技能樹一個節點只收 `src[0]` 那一節的題（learning-platform 的 `tools/build-index.js`）：`secrets-transcript` 收到 `l02#i4-6` 的 2 題，`#i4-7` 的 5 題算在整章的 `permissions`。
- 新節點的圖示沿用平台已有的（`barrier-block`、`door-exit`、`gauge`），在 learning-platform 的 `tools/look.js`。
