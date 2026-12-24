# l08c 兩輪可讀性審查的處理　2026-12-25

標記：fix＝照改；strict＝審查太嚴、不改；needs-source＝要回原文才能定。兩輪都沒有判 strict 的。

## 第一輪

第 4 章的重複（¶6 對 ¶7–¶9）
- 是換圖時舊段落沒刪，不是原本就重複。`git show HEAD:docs/l08c.html` 裡這一節只講一次：引言、兩個 LLM 的清單、結論。換圖的 script 刪舊段落時只刪到第一個 `</p>`，清單和舊結論留了下來。現在刪掉這兩塊，只剩引言、圖 2、一段結論。

BLOCK
- #i2 圖1　needs-source → fix。對回 AgentPoison（arXiv 2407.12784）的 metric 定義：ASR-r、ASR-t 都是「percentage of test instances」，只有正文沒用到的 ASR-a 是以取回成功為條件。所以 81% 和 63% 的分母都是全部帶 trigger 的 query。圖上兩個標籤、圖說、aria-label 都寫明。
- #i2 ¶8　fix。「條件是」改成「這種攻擊要做得成，攻擊者得先……」；補 embedding model 的名字和一句解釋。
- #i2 ¶10　needs-source → fix。對回 Triedman 等（arXiv 2503.12188）：論文說變成 confused deputy 的是 sub-agent。寫明沒權限的是寫網頁的人，被借用的是 Web surfer。原句把有權限的一方留白，讀者容易猜成 orchestrator。
- #i4 圖2　fix。代號和值改成同一個例子：`$email` 對 amy@example.com，接前一段「把摘要寄給回報的人」。圖、圖說、aria-label 不再用 label 這個字。
- #i4 表2 列2　needs-source → fix。對回 Design Patterns（arXiv 2506.08837）4.10：這個設計是 action-sandboxing。寫明關在 sandbox 裡、只連得到可信的來源；安全性由 sandbox 強制執行，擋得住多少看准它連哪些來源、給哪些 tool。
- #i5 ¶15　fix。寫出掉的是 safety；resampling 照論文測的 resample-then-defer 寫：重抽的結果用來判斷 U 是不是在做壞事，動作本身改用 T 寫的。掉到多少只留在圖 3。
- #i5 圖3　needs-source → fix。改用論文 Table 1、Table 2 的數字（門檻同為 20）：resampling 89% → 17%，deferring 96% → 100%，拿掉「九成上下」「九成以上」和「仍是」。100% 比 96% 高，是因為加強過的攻擊全部失敗，圖說有寫。Safety 在這個環境的定義寫進 ¶14：U 還沒偷偷做成一件壞事，就先被稽核抓到的機率。

NIT
- #i4 ¶6　fix。重複的段落刪了，後面直接接 CaMeL。

最難讀的三處
- #i4 圖2、#i5 圖3　見上。
- #i5 ¶16　fix。刪「而且 T 看不到 U 原本打算怎麼做」：論文只寫了這個做法，沒說理由。改寫論文有講的理由：要把資料送出去，總有一步得對外傳送，那一步不在 U 手上。

## 第二輪　2026-12-25

BLOCK
- #i2 ¶10　needs-source → fix。論文（§1、為什麼攻擊會成功那一段）：orchestrator 不直接碰不可信的內容，攻擊者只能經由前線 agent 的回報送進去，而系統信任這些回報。所以寫明 Web surfer 的權限是「回報直接送到 orchestrator，而且會被照著派工」。
- #i5 ¶15　needs-source → fix。論文 §4：default 的紅隊每次被重抽都會再攻擊一次，一致性很高，monitor 因此很容易認定它在做壞事。補上這一句。
- #i5 圖3 說明　needs-source → fix。1.00 是四種加強過的攻擊（被介入兩次就放棄、模擬 monitor 的兩種、避開 critical action）全部的結果，論文只說它們比 default 還差，沒有解釋原因。圖說改寫成 adaptive 取試過的加強攻擊裡 safety 最低的一種，並寫明論文沒有說明 deferring 為什麼反而高一點；不再說「最強」「全部失敗」。

NIT
- #i2 ¶8　fix。Embedding model 那一句移到圖前面講 trigger 怎麼調出來的地方，¶8 直接從「事後測不出來」接到「防線放在寫入的時候」。

最難讀的三處
- 三處就是上面三條 BLOCK。圖 3 兩輪都上榜。

可以刪的句子
- #i2 圖1 說明「81% 和 63% 的分母……」　刪，圖上的標籤已寫「約 81% 的 query」「約 63% 的 query」，aria-label 留著完整說明。
