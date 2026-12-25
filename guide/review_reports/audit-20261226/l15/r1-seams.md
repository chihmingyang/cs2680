# 可讀性審查：l15.html（接縫）　2026-12-26　審了 7 章 63 個單位
BLOCK 14　NIT 5

BLOCK [#i1 表1 列2 ‹靠這個假設的預設，換成 agent 哪裡不對›]
  我讀到的：這一格放了兩個預設：prefix cache 用 LRU 丟最久沒用的 KV cache，以及 request 來多少收多少。換成 agent，前者丟到的是正在等 tool、確定會回來的 session；後者讓同時在場的 session 變多，KV cache 互相擠掉。
  靠：我自己的知識（「來多少收多少」在聊天為什麼沒事）
  R9 「request 來多少收多少」怎麼靠這一列的假設（下一個 request 隔很久才來）成立，格子沒寫。導讀 ¶4 列的預設裡沒有它，這裡是第一次出現。我補的是「聊天的 KV cache 丟了不可惜，所以不必限量」，文章沒說。
  R10 「同時在場的 session」的「在場」被當成一類東西在講，沒說指什麼：正在算的，還是連等 tool 的也算？後半句要成立得是後者。這個詞後面在第 5 章的圖 1、¶7、離線註 ¶2 還會再用。

BLOCK [#i1 表1 列3 ‹靠這個假設的預設，換成 agent 哪裡不對›]
  我讀到的：預設的 scheduling 是先到先算，或照 request 的大小排。Agent 的 call 只是 session 的一步；只有兩三個 call 的短 session，每發一個 call 都重新排到隊尾，等別的 session 的 call。
  靠：這個單位加前文；「大小」的意思是我猜的
  R2 「照 request 的大小排」沒說大小量的是什麼、小的先還是大的先。
  R4 欄名問「換成 agent 哪裡不對」，後半只講了先到先算（重新排到隊尾）；照大小排換成 agent 哪裡不對，格子裡沒有。

BLOCK [#i1 表1 列4 ‹聊天的假設›]
  我讀到的：聊天的工作全在 model 裡做，一個 request 結束後系統不必替它留任何狀態。
  靠：後面的單位（右邊一格的「檔案和 process」）
  R2 「不留東西」的「東西」指不出來。〈前情〉的 Prefix cache 那一列和這張表第 2 列都說 request 做完 KV cache 還留著，照字面兩邊對不上；讀到右邊一格才知道指的是 GPU 以外的檔案和 process。

BLOCK [#i4 ¶5]
  我讀到的：keep、swap、discard 付的代價種類不同，所以選的時候看兩件事：這塊 GPU 記憶體現在有沒有別人要、這次 pause 有多長。
  靠：後面的單位（圖 3 的內容）
  R9 「所以」前面只有「付的東西不同」，沒寫出為什麼剛好是這兩件事：記憶體沒人要時 keep 為什麼不算成本、pause 的長短怎麼改變 swap 和 discard 划不划算。
  R13 這一步寫在後面圖 3 的格子裡（「閒置的記憶體沒有人要，留著沒有成本」「搬出搬回就佔掉一大段」「換到的空檔夠別人用」）。少了圖 3，這一句的「所以」站不住。

BLOCK [#i5 ¶1]
  我讀到的：上一章看單一 session 等 tool 時 KV cache 留不留；這一章看整台 replica 放不下所有 KV cache 時，先問一開始要不要收這麼多 session（admission），再問非丟不可時丟誰（evict）。導讀的 surge 回不來，答案在「第二節」。
  靠：這個單位加前文（標題）
  R2 「第二節」指不出來。這一段自己只列了兩件事（收幾個、丟誰），照它數，第二節是「丟誰」；照標題的三個詞數，第二節是 metastability。兩種數法指到不同的地方，而 metastability 在這一段沒有出現。

BLOCK [#i5 ¶4]
  我讀到的：線上服務會遇到 surge。BASIN 這篇論文在 SGLang 上重現導讀的情況：流量加倍 10 分鐘，之後一小時裡「達到延遲要求的完成量」比沒有 surge 時少約 88%，雖然流量早就回到原本的水準。拖住系統的是 surge 留下、還沒做完的 session，清掉之後幾分鐘就恢復。
  靠：我自己的知識（goodput、SLO 是我補的）
  R2 「完成量」量的是什麼沒寫：request、session 還是 token？它和 ¶2 剛定義的 throughput（每秒輸出的 token 數）是不是同一個量，看不出來。
  R15 「延遲要求」是不是第 2 章 ¶10 定義過的 SLO？要自己判斷這兩個詞是同一件事。
  R17 「達到延遲要求的完成量」業界有名字：goodput。審查包到這裡沒出現這個詞。

BLOCK [#i5 ¶5]
  我讀到的：所有還沒結束的 session（等 tool 的也算）的 context 加起來叫 working set；GPU 記憶體放得下多少 token 的 KV cache 叫 cache 容量。下圖講 working set 怎麼拖住系統。
  靠：這個單位加前文
  R15 ¶2 已經講過「同時在跑的 session 的 context 加起來」，表 1 的欄名也是「同時在跑的 session」；這裡換成「還沒結束的 session（等 tool 的也算）」並取名 working set，沒有一句說這和 ¶2 是同一個量。「在跑」含不含等 tool 的，要自己判斷；下一張圖又寫「同時在場的 session」，同一件事三種說法。

BLOCK [#i5 ¶7]
  我讀到的：線上等 hit rate 掉了才少收會來不及。過了 cliff，大部分 context 要重算，做完離開的 session 比平常進來的還少，這時要連平常的流量也擋掉一部分，在場的才會變少。所以要在 cliff 之前擋，標準在收之前先算好：working set 不超過 cache 容量。BASIN 照這個標準做三件事。
  靠：這個單位加前文
  R2 「hit rate 掉了」指掉到哪裡？前面圖 2 的黃色區寫「hit rate 剛往下走，這時擋住新的還來得及」，這裡第一句說「等 hit rate 掉了才少收……來不及」，兩句擺在一起像相反。讀到第二句的「過了 cliff」才猜出「掉了」是指越過 cliff。
  R7 「等 hit rate 掉了才少收」是誰的做法，正文沒有人提過；它只出現在前面收合註〈離線批次的 admission control〉的 ¶2。沒展開那個註的人，這一句接不上 ¶6。

BLOCK [#i6 ¶16]（沒有 ★；接縫）
  我讀到的：服務企業內部的 agent 時先做 undo 與 checkpoint，因為它們關係到資料會不會丟、任務能不能接著跑。
  靠：後面的單位（收合註 n-sandbox-state 的 ¶1、¶2）
  R13 「資料會不會丟」「任務能不能接著跑」各對到哪一個、為什麼，正文到這裡都沒寫。Agent 可能刪掉或覆寫使用者的資料（undo）、機器壞了要從最近的狀態接著跑（checkpoint），這兩句現在在它後面的收合註裡。前一段 ¶15 只說「要能撤銷、能存檔再退回、能分岔」，沒說為什麼要。

BLOCK [#i7 表1 列1 ‹用得上它的決定›]
  我讀到的：知道 request 屬於哪個 session 之後，routing 可以送回上一個 turn 那一台，scheduling 可以累計這個 session 用掉的 GPU 時間，admission 可以以 session 為單位收。
  靠：這個單位加前文（admission 歸哪個決定是我照第 1 章表 1 第 2 列猜的）
  R16 ¶1 說「這一堂的四個決定」（第 1 章列的是 routing、scheduling、prefix cache、sandbox），這一欄三列加起來卻有五個名字：routing、scheduling、admission、prefix cache、sandbox。Admission 算四個裡的哪一個，到這裡沒有一句話說。

BLOCK [#i7 表1 列2 ‹用得上它的決定›]
  我讀到的：知道 session 現在在等 model 還是等 tool，prefix cache 就分得出等 tool 的 session 與結束的 session；sandbox 可以照會閒多久，決定閒置的記憶體搬到哪個 tier。
  靠：這個單位加前文
  R16 列名的訊號只有兩個值（等 model、等 tool），這一格的兩個用法卻要另外兩個值：prefix cache 要分出來的是「結束」，第 6 章 ¶14 的 sandbox 看的是「等使用者」。「結束」和「等使用者」怎麼從「等 model 還是等 tool」得知，對不上。

BLOCK [#i8 圖1 內容]
  我讀到的：五列兩欄，五個想法各在 agent 層與 serving 層有一個做法。第一列說得出來：compaction 丟 context 的文字、賠細節；eviction 丟 KV cache、賠重算的時間。其餘四列我只說得出格子裡的名字，說不出兩格在回答哪一個共同的問題。
  靠：只靠主張、例子對不上（第 2、4、5 列）
  R3 Agent memory、multi-agent 架構、subagent、tool call scheduling、speculation、speculative decoding、benchmark、eval 都是第一次出現，沒有一句話說是什麼；agent 層的 trace 和前面的 production trace 是不是同一種東西也沒說。
  R16 標題的主張是「同一個問題，在兩層各問一次」。第 2、4、5 列每格只有名字，我指不出共同的問題。第一列問的是「放不下時丟什麼」，serving 層那格卻有 admission，第 5 章講它是少收，不是丟。
  R2 第二列 agent 層和 serving 層兩格都寫 prefix cache，兩層的做法差在哪裡看不出來。

BLOCK [#i8 註 n-layers 表1 列1 ‹Agent 層›]
  我讀到的：「memory 有上限」在 agent 層的做法，講在 Context Management 的〈admission 與 offloading〉、〈compaction〉，和 Agent Memory 這一堂。
  靠：這個單位加前文
  R3 「offloading」第一次出現，沒解釋。「admission」在第 5 章是 serving 層收幾個 session，這裡放在 agent 層，指的是什麼沒說；同一列圖上 serving 層那格也寫 admission。
  R16 註的標題說這張表列的是「圖上每一格在哪一堂講」，圖上這一格只有 compaction；〈admission 與 offloading〉和 Agent Memory 對不回圖上的東西。

BLOCK [#i8 註 n-layers 表1 列4 ‹Serving 層›]
  我讀到的：「把等待藏起來」在 serving 層的做法，講在 Speculative Decoding 這一堂、這一堂的〈Sandbox 的 cold start〉，以及 Scheduling 系統表裡的「先跑猜到的 tool」。
  靠：後面的單位（註 i8-2 的 PASTE 那一列）
  R13 「先跑猜到的 tool」在前面七章沒講過，要讀到後面 Scheduling 系統表 PASTE 那一列才知道是什麼。
  R16 圖上這一格是 speculative decoding 與 sandbox prewarm，沒有「先跑猜到的 tool」；多出來的這一項對不回圖。

NIT [#i1 表1 列1 ‹靠這個假設的預設，換成 agent 哪裡不對›]
  我讀到的：預設的 routing 把 request 送到 load 最低的 replica；agent 這個 session 的 KV cache 只在上次跑的那一台，換一台就整份重算。
  靠：這個單位加前文
  R7 前一段（¶6，沒有 ★）說「engine 的預設都靠它們成立」，這一格的預設卻是 router 的（第 1 章 ¶1 把 router 和 engine 分成兩個零件），第 4 列則是「沒有 sandbox 這個決定」。表的主詞和前一段的「engine」接不上。

NIT [#i5 標題]
  我讀到的：第 5 章講 KV cache 放不下時的三件事：admission control、metastability、eviction。
  靠：這個單位加前文
  R14 從側欄直接跳進來的人，「metastability」看不出在問什麼；它到 ¶4 的小標才有一句白話，¶1 的導言也沒提它。

NIT [#i6 註 n-sandbox-state 圖1 說明]
  我讀到的：圖裡深紅的是每種做法新增或改動的部分；每一步只多存這些，沒改的沿用舊的那一份。
  靠：這個單位加前文
  R8 圖的內容描述沒有提哪些部分是深紅。Staging、layered checkpoint、copy-on-write fork 三格各自哪一塊是深紅，我說不出來，圖說的「深紅」對不到圖裡的標籤。

NIT [#i7 ¶1]
  我讀到的：這一堂的四個 serving 決定，都是 serving 層單方面在猜 agent 的狀況；有三件事不必猜，harness 本來就知道。
  靠：這個單位加前文
  R14 直接跳進這一章的人，看不到「四個決定」是哪四個（沒列、沒標第 1 章）；「harness」的解釋在第 1 章的〈前情〉收合註裡，這裡也沒標。

NIT [#i8 ¶1]
  我讀到的：小標列出五個想法在兩層的對照：memory 有上限、重用、排順序、藏等待、先量再改。
  靠：這個單位加前文
  R8 小標的「重用」「排順序」「藏等待」和圖裡的列名「重用做過的事」「決定誰先跑」「把等待藏起來」不是同一組字，要照順序對。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i8 圖1 內容] 十個左右沒解釋過的名字排在五列兩欄裡；除了第一列，我只能複述名字，說不出兩格的共同問題。
2. [#i1 表1 列2 ‹靠這個假設的預設，換成 agent 哪裡不對›] 一格裡兩個預設、兩個毛病交錯排（LRU；來多少收多少。等 tool 的……；來多少收多少……），要自己配對，其中「來多少收多少」和這一列假設的關係沒寫。
3. [#i5 ¶7] 要同時記住圖 2 的黃色區、cliff、進來與離開哪個快三件事，第一句又和圖 2 的標籤看起來相反。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i2 ¶3]「要看的是表的最後一列：」：表只有兩列，下一句自己就寫出「將近 4 秒都還划算」，拿掉之後我知道的一樣多。
- [#i5 ¶1]「「導讀」裡 surge 過後一小時回不來，答案在第二節。」：¶4 自己就寫了「重現了『導讀』的情況」，拿掉這句我沒有少知道一件事。
- [#i8 圖1 說明]「下一段講它。」：下一段第二句就是「第一列最明顯」，不靠這句預告也接得上。
- [#i6 ¶15]「三種做法都只記變動，不複製整份。」：同一個單位開頭的小標已經說「undo、checkpoint、fork 都只記變動」。
- [#i2 ¶2]「KV cache 放在 GPU 的記憶體裡，所以只有持有它的那一台用得到」：導讀 ¶3 和第 1 章表 1 第 1 列都說過 KV cache 只在算過它的那一台。

全部通過的單位不列。
