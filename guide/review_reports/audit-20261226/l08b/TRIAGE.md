# l08b 接縫審查的處理（2026-12-26，重要性審核實作，基準 39328fe）

審查包：第一輪 `notes/review/l08b-seams.md`（`review_seams.py docs/l08b.html 39328fe`，★ 14／87）；第二輪 `notes/audit-impl/c-cost/review/l08b-r2.md`（修過的單位、第一輪標過但沒改字的單位、第一輪最難讀的三處，和前後各一個，★ 8）。
報告：`r1-seams.md`（BLOCK 7、NIT 2）、`r2-seams.md`（BLOCK 5、NIT 1）。兩輪是同一個審查者。

判法：fix＝改了；strict＝不改（理由寫在後面）；needs-source＝要回原始來源才能改。這一堂沒有 needs-source。

## 第一輪的 BLOCK

| 定位 | 規則 | 判 | 怎麼處理、為什麼 |
|---|---|---|---|
| `#i1 ¶3` | R2 三個叫法各屬哪一種架構沒寫；R16 runtime 對不回 agent loop | fix | 對照表刪掉之後，這件事只剩圖。砍之前的表有這一句（「核心的 process 只留 agent loop」），搬回正文：「Agent loop 在三種架構裡的叫法不同：下圖的 monolithic 是 planner 加 executor，modular 是 controller，microkernel 的核心只留 agent loop，叫 runtime。」第二輪 R2 過；R16 剩圖上「管 state、scheduling、security」那半句，移到下一列。 |
| `#i1 圖1 內容`（沒有 ★） | R3 context 沒解釋；R15 sandbox、sandbox provider、execution 服務 | strict | 圖沒有動。Context 是全站的先備詞；execution 服務在同一章的下一張圖解釋。第二輪還在，另加 R16（runtime 管的三件事和 agent loop 的定義對不上）。 |
| `#i1 圖3 內容` | R15 前兩條路徑寫 agent，第三條寫 runtime | strict | 這張圖只改了 monolithic 那一列的註（把正文的「code 讀得到 agent 的 credential」搬進圖）。圖上的「agent」是口語的整個 agent，要改就得重畫三列的標籤。第二輪還在。 |
| `#i1 ¶8` | R2「新代價」的「新」相對於什麼；和 ¶7 的「放棄簡單」是不是同一件事 | fix | 拿掉「新」，並接回 ¶7：「microkernel 放棄的『簡單』，指的是故障模式變多、端到端除錯更難」。題庫的用詞一起改。第二輪過。 |
| `#i2 ¶3` | R3 token 沒解釋 | strict | 這一段只改了半句（「第 1 章說 microkernel 放棄了低開銷」）。Token 是全站的先備詞（LLM Foundations）。第二輪還在。 |
| `#i4 ¶1` | R13 三句都是抽象句，例子在收合註裡 | fix | 審核要收掉的是兩個產品此刻的預設值，不是例子本身。正文留不帶產品名的例子（指令可能有害，有的先關進 sandbox、有的先交給人或分類器看過，各自的假設），產品名和細節留在收合註。第二輪 R13 過，新增 R3「分類器」，見下。 |
| `#i4 註 n-harness ¶2` | R18 一段四個新名詞；R16；R2 | strict | 沒改字（因為前面插進一段才被標）。收合的查閱註，三個詞是替下面那張表準備的。第二輪還在。 |

NIT：`#i1 圖3 說明` R8（「獨立的服務」和圖上的「execution 服務」）沒改。`#i4 ¶1` R14（這一章的 harness 是廣義的）沒改：第 1 章第一句分過廣義與狹義。

可以刪的句子：`#i1 ¶5`「下圖是同一段 Python 在三種架構裡的路徑。」是這一輪新寫的，刪了，併成「下圖的 modular 多了一層介面，但…」（第二輪之後改的，沒有再審）。其餘三句在沒動的圖說和收合註的第一句，沒刪。

## 第二輪還在的 BLOCK（5 個）

| 定位 | 規則 | 判 | 說明 |
|---|---|---|---|
| `#i1 圖1 內容` | R3 context、R15、R16 | strict | 見上。圖沒有動。 |
| `#i1 圖3 內容` | R15 agent | strict | 見上。 |
| `#i2 ¶3` | R3 token | strict | 見上。 |
| `#i4 ¶1` | R3「分類器」第一次出現沒說是什麼 | fix（第二輪之後改的，**這一版沒有再審**） | 改成「先交給人或自動判斷風險的分類器看過」。同時照「可以刪的句子」刪掉「同一個問題，各家 harness 的答案不同，因為它們的假設不同。」，併成「例如 model 要跑的指令可能有害，靠什麼擋，各家的答案不同：…」。 |
| `#i4 註 n-harness ¶2` | R18、R16、R2 | strict | 見上。 |

## 最難讀的三處（第二輪）

1. `#i4 註 n-harness ¶2`：四個名詞連著定義，用到的地方隔了幾列表格。收合註，沒改。
2. `#i1 圖1 內容`：context、execution 服務、runtime 管的三件事，三處沒接上。圖沒有動；要處理就是重畫這張圖，留給 James 決定。
3. `#i1 圖3 內容`：¶3 把三個叫法配好架構，圖上卻是 agent、agent、runtime。同上。

第二輪可以刪的句子：`#i4 ¶1`「同一個問題，各家 harness 的答案不同…」刪了（併進例子那一句）。`#i4 註 n-harness ¶1`「有風險的動作就要有別的東西先看過」刪了。`#i4 註 n-harness ¶2` 第一句的前半沒動。

## 收尾（2026-12-26）：圖 1、圖 3 重畫

改的是 `#i1` 的 `¶1`、`¶3`、圖 1、圖 3、code 的標題。第一輪（`wrapup-r1.md`）：BLOCK 4、NIT 2。

| 定位 | 判 | 處理 |
|---|---|---|
| `#i1 ¶1` R3（memory、context 管理、tool 沒解釋；session 落在哪） | fix | 三樣各補一句；「導讀的 session 是對話的紀錄，也算在 memory」 |
| `#i1 ¶1` R18（新名詞太多） | strict | 廣義／狹義的 harness 是題庫 k1 考的觀念，留著；其餘是這一章要用的五個元件 |
| `#i1 ¶2` R2（「同一份」後面沒有名詞） | fix | 「同一份正在跑的 tool 或 sandbox」，題庫兩處同步 |
| `#i1 ¶3` R18、R3（一句七個新名字；state、scheduling、security 沒說各管什麼） | fix | 叫法留在圖裡，正文只講 runtime；三個詞各補一句白話（本文的讀法，見 `guide/sources/l08.md`） |
| `#i1 圖1` R16（microkernel 欄對不到 context） | fix | runtime 那一格補「context 管理」，正文標明是本文的畫法 |
| `#i1 圖1` R3（failure domain、獨立擴展沒解釋） | fix | 改成「一個掛了全部一起掛」「可以各自加機器」 |
| `#i1 圖1 說明` NIT | fix | 圖說改用圖裡的說法 |
| `#i1 code1 說明` NIT | fix | 標題寫明 CodingAgent 是 controller；註解與題庫的「agent 的程式碼不動」改成 controller |
| 可以刪兩句 | fix | 都刪了 |

第二輪（`wrapup-r2.md`，全新的審查者）：BLOCK 3、NIT 1。

| 定位 | 判 | 處理 |
|---|---|---|
| `#i1 ¶1` R18（當場定義的新名詞超過四個） | strict | 每個詞都有定義、審查者重述得出來；五個元件是這一章的對象，廣義／狹義的 harness 是題庫 k1 考的觀念 |
| `#i1 ¶2` R15（「不可信的程式碼」是新名字）、R13（「正在跑的」要靠後文） | fix | 改成導讀的「model 寫的程式碼」；「同一個 tool 或 sandbox」。題庫各兩處同步 |
| `#i1 ¶3` R2、R6（「放在這裡是本文的畫法」指不出來） | fix | 改成一句完整的話：「圖裡把 context 管理留在 runtime、沒有畫成獨立的服務，這一點是本文的畫法」 |
| `#i1 ¶3` R1（runtime 是 agent loop 的叫法，又「留著 agent loop」） | fix | 改成「那一格叫 runtime，裡面除了 agent loop，還有…」 |
| `#i1 ¶3` R15（state 和 session 是不是同一個東西） | strict | 出處只列 state 這個詞；本文只給一句白話，不把它對到 Managed Agents 的 session |
| `#i1 ¶3` R18（七個新名詞） | strict | 其中三個是小標的三種架構；runtime 與三件管理工作是這一段要交代的 |
| `#i1 圖1` NIT R8（microkernel 欄沒有 context 那一列） | fix | 替代文字改成「前兩欄是同樣的五列；microkernel 那一欄的 context 管理收在 runtime 裡」 |
| 可以刪：圖說「邊界在哪裡？函式呼叫、介面、協定。」 | fix | 刪了，圖說剩一行 |
| 沒標的三個詞（code 註解的 MCP、`¶4` 的小核心、圖 3 的跳數） | 留 | MCP 在導讀列為假設讀過；另外兩個審查者讀得出來，是原文 |

這些修改之後沒有再審（照規則最多兩輪）。
