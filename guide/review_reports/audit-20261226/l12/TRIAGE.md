# l12 Batching & Scheduling：重要性審核後的可讀性審查（2026-12-26）

基準 commit `39328fe`。這一堂是收合為主（第 4 到 6 章 engine 內部的走法：SJF 的算例、copy-on-write、兩種 prefix 索引；`#i4-4` 的算式表），用接縫審查，同一位審查者兩輪（`r1-seams.md`、`r2-seams.md`）。審查包在 `notes/audit-impl/s1-serving/`（`l12-seams-r1.md`、`l12-seams-r2.md`）。第二輪不能 commit，所以用 `notes/audit-impl/s1-serving/work/seams_near.py` 拿第一輪當時的頁面快照（`work/l12-r1.html`）代替 `review_seams.py --near` 的 git ref，邏輯相同。

## 第一輪

41 個 ★，BLOCK 10、NIT 3。

| # | 定位 | 規則 | 判斷 | 一句理由 |
|---|---|---|---|---|
| 1 | `#i3 ¶5` | R3／R13／R18 | fix | 刪掉兩個 bullet 之後 attention 沒有解釋。把舊版 bullet 的半句搬回來：「attention（每個 token 要回頭參考自己這個 request 前面所有 token 的 KV cache）」。一段四個名詞加 padding 的算術是原本就這樣，沒有動。 |
| 2 | `#i4 圖4 說明` | R2 | fix | 「三個數字的算式」指不出是哪三個；改成「算式在圖下的〈查閱〉」。 |
| 3 | `#i4 ¶17` | R9／R13／R7 | strict | 「agent 的 prompt 大部分是上一個 request 算過的」是原本的句子，這次沒改字（被標 ★ 是因為前一段改了一個詞）。這一步在第 6 章 6.1 講，這裡有連到 Systems Overview；留給這一章下一次審查。 |
| 4 | `#i4 ¶19` | R9／R13 | fix | 把「先假設 GPU 一次只做一個 request」收進查閱註之後，「後面的短 request 都得等它做完」少了前提。那一句搬回正文原本的位置，查閱註改成直接從圖開始（圖裡自己寫了「GPU 一次只做一個 request」）。 |
| 5 | `#i4 註 n-sjf ¶2` | R17／R9 | strict | 沒說 MLFQ、aging 的名字，starvation 少一步：原本的段落原樣收進查閱註，沒有改字。名字要補得對回 FastServe 等來源，留給下一次審查。 |
| 6 | `#i5 ¶1` | R3／R14 | strict | 「paging」沒解釋是原本就這樣（被標 ★ 是因為章名改了）；下一節 5.2 就用 OS 的 page 接起來。 |
| 7 | `#i5 ¶7` | R9／R13 | fix | 「而且只共用填滿的 block」在正文懸著（原因在查閱註）。這半句刪掉，留在查閱註 `#n-cow`；第 6 章「vLLM 替每個填滿的 block 算一個 hash」自己站得住。 |
| 8 | `#i6 ¶6` | R3／R13 | fix | radix tree 的解釋收在查閱註裡。把「（把共同開頭合併成同一條路徑的樹）」和 SGLang 的連結搬到正文。 |
| 9 | `#i6 註 n-hash-radix 標題` | R16 | fix | 標題說「各自怎麼比對、怎麼丟」，註裡只有 radix tree 怎麼丟。改成「各自怎麼比對、radix tree 怎麼丟、兩者的對照表」。 |
| 10 | `#i6 註 n-hash-radix ¶2` | R16 | strict | 「以 token 為單位」在圖裡指不出來：小標和圖都是原本的，原樣收進查閱註；對照表的第一列寫了「相同的開頭停在哪裡都用得上」。 |

NIT：`#i5 表1 列4`「下一節」找不到 copy-on-write，改成「下一節的〈查閱〉」；`#i3 圖2 說明`「其餘的運算」和 `#i4 ¶15` 的比例要回圖上找，都是原本的字，沒有動。

可以刪的句子：`#n-kvmove-calc ¶1`「Prefill 的時間是粗估」（和圖說重複）刪了；`#n-hash-radix ¶1`、`¶2` 和正文重複的兩句刪了（小標直接接圖）；`#i4 ¶10`「而且每一步先排 decode，有剩的額度才給 prefill」（前面講過兩次）刪了。

最難讀的三處：

1. `#i6 ¶6`：radix tree 的解釋搬到正文（第 8 條）。
2. `#i3 ¶5`：attention 的半句搬回來（第 1 條）。
3. `#i5 註 n-cow ¶2`：補了少的那一步「填滿的 block 不會再被寫入，所以用不到 copy-on-write」（在查閱註裡，不算看得到的字）。

修完整頁看得到的字比第一輪多 30 個單位（0.36%）。

## 第二輪（同一位審查者，`r2-seams.md`）

24 個 ★，BLOCK 1、NIT 0。第一輪修的 6 條裡 5 條過，`#i3 ¶5` 的 R3、R13 過了、剩 R18；4 條 strict 沒有重審。

| # | 定位 | 規則 | 判斷 | 一句理由 |
|---|---|---|---|---|
| 1 | `#i3 ¶5` | R18 | fix | R3、R13 過了，剩一段的負荷（四個名詞加一組 padding 的算術，原本就這樣）。這一處兩輪都在最難讀的三處，照 BLOCK 修：在「其餘三分之二是白算。」後面分成兩段，前一段講 padding 浪費多少，後一段講 model 的兩類運算，沒有加字。 |

最難讀的三處（三處都和第一輪相同，所以都當 BLOCK 處理）：

1. `#i3 ¶5`：分成兩段（上表）。
2. `#i5 註 n-cow ¶2`：「只共用填滿的 block」在這裡第一次出現、圖上示範的卻是沒填滿的 block 被共用。改成「不同 request 之間共用 system prompt 是另一種情況：只共用填滿的 block（第 6 章，vLLM 只替填滿的 block 算 hash），填滿的 block 不會再被寫入，所以用不到 copy-on-write」。在查閱註裡，不算看得到的字。
3. `#i6 ¶6`：兩種資料結構、兩種粒度、一個判斷在同一段。在「本文的判斷是」前面分成兩段，沒有加字。

可以刪的句子：`#n-hash-radix ¶2`「Radix tree 是把共同開頭合併成同一條路徑的樹；」（正文的括號寫了）、`#n-hash-radix 圖1 說明`「沿用 vLLM 的做法；」（小標寫了 vLLM）：都刪了。

以上是第二輪之後才動的，沒有再審。

## 還剩的 BLOCK

4 條，都是 strict，都是原本的字、這次沒有改：`#i4 ¶17`（agent 的 prompt 為什麼大部分算過）、`#i4 註 n-sjf ¶2`（MLFQ 與 aging 的名字、starvation 少一步）、`#i5 ¶1`（paging 沒解釋）、`#i6 註 n-hash-radix ¶2`（「以 token 為單位」在圖上指不出來）。

## 字數

第 1 到 7 章加〈回到開頭〉看得到的字：基準 9,253 → 第一輪前 8,280 → 定稿 8,310 個單位（比基準少 10.2%；兩輪修改合計多 30 個單位，0.36%）。
