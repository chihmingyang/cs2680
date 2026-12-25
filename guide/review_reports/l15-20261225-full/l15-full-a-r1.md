# 可讀性審查：l15.html　2026-12-25　審了 3 章 155 個單位
BLOCK 16　NIT 4

BLOCK [#i1 ¶3]
  我讀到的：一個 turn 是一個 call 加上它後面那一次 tool；跑一次 tool 叫 tool call，不算在 call 裡；別堂把「某個東西」叫 step。
  靠：這個單位加前文
  R2 括號裡「Cost & Prefix Cache 把這個叫 step」的「這個」緊接在 tool call 那一句後面，指的是 turn 還是 tool call，兩種讀法都通。

BLOCK [#i1 註 n-prev 表1 列4 ‹主場›]
  我讀到的：Prefix cache 在兩個別的堂講過，一個叫 Cost & Prefix Cache，一個叫 Batching & Scheduling。
  靠：我自己的知識
  R15 #i1 ¶1 寫的是〈Batching, Scheduling & KV Memory〉，這裡（以及列5、#i2 ¶2、#i3 ¶1）寫 Batching & Scheduling；我得自己判斷這兩個名字是同一堂，文章沒有一句把它們接起來。

BLOCK [#i1 註 n-prev 表1 列6 ‹一句話›]
  我讀到的：Agent 的程式本體叫 harness，它跑某個 loop、發 call、把 tool 交給 sandbox；它是 serving 層的客戶。
  靠：我自己的知識
  R3 列名有「Agent loop」，格子裡卻只寫「它跑這個 loop」，沒有一句說 agent loop 是什麼；「這個 loop」前面指不到東西，我是自己把它對回導讀的「一圈一圈做事」。

BLOCK [#i1 表2 列2 ‹換成 agent 哪裡不對›]
  我讀到的：Call 只是 session 的一步；短 session 的每個 call 都會排在長 session 後面。
  靠：後面的單位
  R13 為什麼先到先算會讓「短 session 的每個 call」都排到長 session 後面，這裡沒有機制，要讀到 #i3 ¶4–¶5（每回來一次重新排到隊尾）才知道；「短 session」「長 session」指 call 的個數也是到那裡才看得出來。

BLOCK [#i1 表2 列3 ‹聊天時代的預設›]
  我讀到的：GPU 記憶體滿了就丟最久沒用的 KV cache；另外 request 來多少收多少。
  靠：這個單位加前文
  R1 「request 來多少收多少」和 prefix cache 這個決定（哪些 KV cache 留在 GPU）是什麼關係，寫不出來；同一列的「哪裡不對」也沒有回應這半句。

BLOCK [#i1 表2 列4 ‹換成 agent 哪裡不對›]
  我讀到的：每個 session 從頭到尾佔一個 sandbox，大部分時間沒在用。
  靠：我自己的知識
  R9 「多數時間閒置」沒寫為什麼（是因為大部分時間在等 model 嗎？），我是自己補的。
  R4 欄名問的是聊天時代的預設換成 agent 哪裡不對，但這一列的預設是「沒有這個決定」；格子講的是另一個沒寫出來的做法（一個 session 配一個 sandbox）的代價。

BLOCK [#i2 表1 列2 ‹40K 已算過、新增 2K›]
  我讀到的：Replica 2 排隊 2.0 秒，加上只算新的 2K token 的 prefill 0.25 秒，TTFT 是 2.25 秒。
  靠：後面的單位
  R13 2.0 秒是假設的、0.25 秒照別堂的式子算，都要到圖1 說明和 #i2 ¶3 才知道；讀到這一格時兩個數字都沒有來源。
  R9 2K token 是 0.25 秒、42K token 是 4.17 秒：token 差 21 倍，時間只差約 16.7 倍，文章沒說為什麼不成比例，我對不出這兩個數字是同一條式子算的。

BLOCK [#i2 表1 列3 ‹40K 已算過、新增 2K›]
  我讀到的：Replica 1 不用排隊，但整段 42K token 要 prefill，TTFT 是 4.17 秒。
  靠：後面的單位
  R13 4.17 秒怎麼來的，這一格和前文都沒寫；#i2 ¶3 才說是照 Inference Basics 的式子、假設算力全部用上。

BLOCK [#i2 圖2 內容]
  我讀到的：左邊照 prefix 分，四個 prefix A 的 request 全擠在 Replica 1、都命中；右邊照 load 分，每台兩個，但 prefix A 散在三台，各重算一次。
  靠：只靠主張、例子對不上
  R16 右格的算法是「同一台的第一個 A 要重算，第二個才命中」（Replica 3 那句）；照同一個算法，左格 Replica 1 的第一個 A 也要算一次，圖卻寫「每個都命中 KV cache」。左右兩格的命中數我對不起來。

BLOCK [#i2 ¶9]
  我讀到的：相乘的做法叫 LMetric，作者量到 TTFT 下降；加權相加也可以，但 weight 要自己顧，流量變了就拿 hit rate 和 queue 時間檢查；還有一種用 hash 的做法放在別處。
  靠：這個單位加前文
  R5 「上海交通大學與阿里巴巴，OSDI 2026」後面只有「量到 TTFT 下降」：和哪一種 router 比、降多少，都沒寫。
  R3 「收在〈查閱〉」：〈查閱〉第一次出現，沒說它是這一頁的哪一段、還是別頁。

BLOCK [#i2 ¶12]
  我讀到的：SMetric 是「以 session 為單位、超過 SLO 才搬家」的例子；它有一層整個叢集都讀得到的 KV cache，搬家不必重算。
  靠：這個單位加前文
  R3 SMetric 第一次出現，沒說它是論文、系統還是誰做的，也沒說它和前面的 LMetric 有沒有關係（名字只差一個字母，我分不出是不是筆誤）。

BLOCK [#i2 ¶13]
  我讀到的：服務 agent 的 router 要做到三件事：看得到 context 開頭或 session、黏住的那台太忙時能搬走、兩個指標都要量；prefill 與 decode 分開部署還有另一個問題。
  靠：這個單位加前文
  R3 「〈查閱〉的 PPD」：PPD 沒有解釋；「還多一個問題」是什麼問題也沒說，這一句我重述不出內容。

BLOCK [#i3 ¶2]
  我讀到的：一個 session 的 call 有先後也有平行（分給幾個 subagent 同時做再合起來），中間夾 tool；到了 engine 只剩一個個沒有關聯的 request。
  靠：我自己的知識
  R3 subagent 第一次出現，沒說是什麼（另一個 agent？另一個 session？它的 call 算不算在同一個 session 裡？）。

BLOCK [#i3 表1 列4 ‹在哪裡處理›]
  我讀到的：Serving 層先猜下一個 tool，model 還在輸出時就在另一個 sandbox 裡先跑；細節在別處。
  靠：我自己的知識
  R3 「〈查閱〉的 PASTE」：PASTE 只有名字，沒說是什麼。
  R9 為什麼要在「另一個」sandbox 跑，沒寫（猜錯了怎麼辦也沒寫），我是自己補成「猜錯不能弄髒原本的環境」。

BLOCK [#i3 ¶7]
  我讀到的：用得少的 session 先跑有兩個代價：長 session 一直讓路、可能餓死，要加保底規則；engine 要知道 request 屬於哪個 session。Agentix 是這種設計。
  靠：這個單位加前文
  R5 「Agentix（UC Berkeley 與 Google DeepMind，NSDI 2026）是這個設計的例子」只有出處加一個片語，沒說它量到什麼、結論是什麼。

BLOCK [#i3 ¶9]
  我讀到的：Parrot 讓 harness 用 {summary} 這種變數標出哪個 call 的輸出餵給哪個 call，serving 層就能接著跑；Pythia 針對四個角色接力的固定流程，算得出還剩幾個 call，剩最少的先跑。
  靠：這個單位加前文
  R3 Pythia 第一次出現，沒說是誰做的、是論文還是系統（同一段的 Parrot 有寫機構）。
  R5 Parrot 寫了機構，只講做法，沒有說量到什麼。

NIT [#i1 標題]
  我讀到的：這一章講 agent 流量的四個性質：context 重複、有 tool pause、call 互相依賴、GPU 之外有狀態。
  靠：後面的單位
  R14 標題裡的 tool pause 和 call，直接跳進這一章的人要到表1 列2 和 ¶2 才看到解釋。

NIT [#i2 標題]
  我讀到的：這一章講 routing 在 cache affinity 和 load balance 之間的取捨。
  靠：後面的單位
  R14 cache affinity 到 ¶4 才解釋；跳進來的人看標題不知道它指什麼。

NIT [#i3 ¶1]
  我讀到的：這一章問 engine 不知道 call 屬於哪個 session 時浪費什麼、要送什麼資訊進來；以 session 為單位排程叫 program-aware scheduling。
  靠：這個單位加前文
  R14 用到 session、call、engine 三個第 1 章定義的詞，沒有標在第 1 章。

NIT [#i3 圖2 內容]
  我讀到的：照到達順序，短 session C 在第 24 秒才做完；改成用掉 GPU 時間最少的 session 先跑，C 在第 12 秒做完，A、B 的 call 各晚 4 到 8 秒。
  靠：這個單位加前文
  R7 前一個單位 #i3 ¶4 只說「Engine 照到達順序排：」，圖卻同時畫了第二種排法，這個排法正文到 ¶6 才介紹；讀圖時下半是突然出現的。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i2 ¶8] 一段裡先定義 P、再定義 B、再說 B 代替 queue、再說 P × B 與等待時間成正比、再說換算係數消掉；而前面 TTFT 那筆帳是 queue「加」prefill，這裡變成「乘」，要自己想通兩者怎麼接。
2. [#i2 表1 列2 ‹40K 已算過、新增 2K›] 2.0、0.25、4.17 三個數字的來源都在後面，而且 0.25 和 4.17 不照 token 數成比例，沒辦法自己驗算。
3. [#i2 圖2 內容] 六個 request 分到三台、左右兩格各一種分法，還要數哪幾個命中；左格「每個都命中」和右格「第二個才命中」的算法不一致，數到一半卡住。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i2 ¶13]「Prefill 與 decode 拆給兩組 replica 的部署還多一個問題，收在〈查閱〉的 PPD。」：沒說是什麼問題，PPD 也沒解釋，刪掉之後三件事的結論一樣完整。
- [#i3 圖2 滑桿]「24 s：上面 C 做完。C 自己的工作只有 9 秒（兩個 call 各 4 秒、中間的 tool 1 秒），照到達順序花了 24 秒；用得最少的先跑，12 秒就做完。」：同一句在這個單位裡連續出現兩次，刪一次沒有少。
- [#i3 ¶5]「C 自己的工作只有 9 秒（兩個 call 各 4 秒，中間 tool 1 秒），卻花了 24 秒」：滑桿最後一步已經寫過同樣的數字與算法；留下「因為它每回來一次就重新排到隊尾」就接得上。
- [#i2 ¶9]「不算分數、改用 hash 替每個 request 選出兩台候選再挑一台的做法，收在〈查閱〉。」：只指向別處，這一章後面沒有再用到，刪掉後 ¶10 照樣接得上。
- [#i1 ¶2]「兩個是同一件事。」：前一句已經說 agent 這邊叫 call、engine 收到的是 request，刪掉沒有少知道。
