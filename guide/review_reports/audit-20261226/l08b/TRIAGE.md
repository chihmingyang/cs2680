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
