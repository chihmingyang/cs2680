# 可讀性審查：l15.html（第二輪，只審清單上的定位）　2026-12-25　審了 2 章 22 個單位
BLOCK 5　NIT 0

BLOCK [#i7 ¶3]
  我讀到的：四個決定各自在猜一件 harness 本來就知道的事（router 猜 session、scheduler 猜 session 長短、prefix cache 猜 tool 跑多久、sandbox 猜 model 要不要跑 tool）；harness 沒有標準的訊號可以把這些事傳給 serving 層，自己兩邊都管的團隊先帶 session ID。
  靠：只靠主張、例子對不上
  R16 主張是四個都在猜「harness 早就知道的事」。四個例子裡只有 router 那一個對得上（harness 知道 request 屬於哪個 session）。Scheduler 猜「session 是長是短」：第 3 章 ¶6 寫 agent 要跑幾個 turn 事先不知道，harness 怎麼會早就知道。Prefix cache 猜「tool 要跑多久」：第 4 章 ¶9 寫 tool 開始跑時還不知道它會跑多久，只能用歷史時間估。Sandbox 猜「model 要不要跑 tool」：這是 model 輸出完才定的事，第 6 章 ¶10 是 serving 層邊讀輸出邊判斷，harness 不會更早知道。後三個我指不出 harness 知道的是什麼。
  R15 「這個 agent 是誰、現在在等 model 還是等 tool、接下來要做什麼」和括號裡的「session ID、現在在等什麼、預期的 pause」要自己對：「這個 agent 是誰」應該就是 session ID 吧；「接下來要做什麼」和「預期的 pause」是不是同一樣，判斷不出來。

BLOCK [#i7 ¶5]
  我讀到的：表裡同一列的兩格是同一個問題、只是資源不同；第一列是 compaction（丟 context 的文字、賠 model 記得的細節）對 eviction（丟 KV cache、賠重算時間），第三列是排哪個 agent 先做對排哪個 request 先上 GPU；所以一層的問法換一層還能用。
  靠：只靠主張、例子對不上
  R16 主張是「同一個問題換了資源」。第一列兩種資源指得出來（context 的容量、GPU 記憶體）。第三列 serving 層的資源是 GPU，agent 層寫的是「哪個 agent 先做、誰等誰」，被搶的資源是什麼沒寫；我只對得上「同一個問題」，對不上「換了資源」。

BLOCK [#i8 ¶2]
  我讀到的：Routing 這張表五個系統，前四個都在重算 prefill 和排隊之間取捨，彼此差在 routing 的單位；PPD 處理的是 prefill、decode 分開部署時多出來的另一題。
  靠：只靠主張、例子對不上
  R16 主張是前四個「差別在 routing 的單位（第二欄）」。表的第二欄裡 Preble、LMetric、DualMap 三個的單位都是 Request，只有 SMetric 是 Session；前三個的差別在冒號後面的依據（記下的 context 開頭加 load、P × B、兩個 hash），不是單位。

BLOCK [#i8 表1 列5 ‹做法›（PPD）]
  我讀到的：有一種部署把 prefill 和 decode 分給兩組 replica，prefill 組算完把 KV cache 複製給 decode 組；第 2 個 turn 起 KV cache 已經在 decode 組，PPD 就讓 decode 組自己替新增的 token 做 prefill，不必重算、也不必再搬一次。
  靠：我自己的知識補上的因果
  R9 「省下重算與再搬一次」：文章沒說為什麼不這樣做就要重算。前一句寫的是「複製」到 decode 那一組，照字面 prefill 那一組還留著一份；它為什麼沒有上一個 turn 的 KV cache（沒留，還是少了 decode 輸出的那一段），沒有寫，「重算」重算的是哪一段我只能自己猜。
  （‹Routing 的單位與依據› 那一格「Request：它是 session 的第幾個 turn」過：單位和上面幾列一樣是 Request，依據是第幾個 turn。）

BLOCK [#i8 表4 列3 ‹做法›（TenonAgent）]
  我讀到的：閒置 session 的 sandbox 先釋放、要用時重建；每個 tool call 開始前先估伺服器記憶體夠不夠才放行；執行中還有 kernel 裡的某個機制在管，管什麼寫不出來。
  靠：這個單位加前文（前兩句）；最後一句寫不出來
  R2 「執行中由 kernel 裡的一道閘門把關」：把關的對象和動作都沒寫。擋的是哪個 sandbox 的記憶體用量、超過了是暫停、拒絕配置還是殺掉 process，看不出來；「閘門」是日常詞，這裡當成一個機制在用，沒有一句說它做什麼。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i8 表3 列6 ‹做法›（Penelope）] 過，但一格裡四步：context 分成共用開頭、自己的前段、自己的後段；丟前段；補算便宜是因為越前面越便宜（要想起第 5 章表的第二列）；後段還能用是因為前面內容沒變。另外「它排在 context 的前面」和最後的「補中間缺的一段」指同一段，一個說前面、一個說中間，要自己排一次位置才對得起來。
2. [#i7 ¶3] 四個「猜」要各自回想第 2、3、4、6 章對應的段落，再逐一問「harness 知道這件事嗎」，其中三個答不出來（見上面的 BLOCK）。
3. [#i8 表2 列1 ‹做法›（Agentix）] 過，但第 3 章 ¶6 說的是「所有 call 用掉的 GPU 時間加起來」，這裡說平行的幾個 call 不相加、照最長的那條路徑算；兩句要自己調和，為什麼不相加沒有寫。「分成幾層 queue」怎麼分層也只有這五個字。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i7 ¶3]「這個 agent 是誰、現在在等 model 還是等 tool、接下來要做什麼，最清楚的是 harness。」：第一句已經說這些是 harness 早就知道的事，下一句的括號又列了一次要傳的三樣（session ID、現在在等什麼、預期的 pause）；拿掉之後我知道的一樣多，還少了一組要自己對齊的名字。
