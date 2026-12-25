# 可讀性審查：l15.html（第二輪，只審清單上的定位）　2026-12-25　審了 3 章 25 個單位
BLOCK 1　NIT 1

BLOCK [#i2 ¶10]（講 LMetric 的那一段）
  我讀到的：P × B 這個做法叫 LMetric；作者在聊天與 coding agent 的流量上量 TTFT，比 vLLM 少 92%、比一個線上使用的 scheduler 少 39%。本文認為加權相加的 router 也能用，但流量組成變了就要拿各台的 hit rate 與 queue 時間回頭檢查 weight。
  靠：這個單位加前文（「分別」那兩個數字我是照順序對回兩個對照組的；只有兩項，對得上）
  R2 「比 vLLM」指不出對象。#i1 ¶1 說 vLLM 是 replica 裡面把 model 跑成服務的 engine，router 是站在 replica 前面的另一個零件。這裡拿一個 routing 做法和 engine 比，文章沒說 vLLM 這一組是用什麼方式把 request 分到各台的（least-loaded？隨機？），所以 92% 是贏過哪一種 routing，我說不出來。
  R15 「一個線上使用的 scheduler」：這一章從頭到尾把選 replica 的零件叫 router，scheduling 在 #i1 表2 是「這台 replica 上哪個 call 先跑」的另一個決定。這裡的 scheduler 是 router 還是 engine 裡排順序的東西，我得自己猜「應該是 router 吧」。code1 的註解只替那一個 Kubernetes 專案接過這兩個詞，沒有涵蓋這裡。

NIT [#i3 ¶9]（講 Parrot 與 Pythia 的那一段）
  我讀到的：Parrot 讓 harness 在 context 裡標變數，例子裡前一個 call 的輸出填進 {summary}、後一個 call 引用 {summary}，serving 層因此知道後者等前者，前者做完直接接著跑。Pythia 處理流程固定的 session，例子是 planner、coder、tester、reviewer 四個 call 接力，所以每個 request 後面還剩幾個 call 算得出來，剩最少的先跑。
  靠：這個單位加前文
  R7 「各有自己的 system prompt」這個細節沒有接到下一句：下一句說「流程固定，還剩幾個 call 就算得出來」，但 serving 層怎麼知道眼前這個 request 是四個角色裡的哪一個，沒有寫；我猜是靠 system prompt 認的，文章沒說。另外這一段沒說 Pythia 屬於上表的哪一列，我是拿「流程要固定到事先畫得出來」那一格自己對回「由 harness 宣告」的。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i2 ¶9]（為什麼是相乘）這一輪讀得通：它先說前面把「忙」寫成排隊秒數、這裡改寫成 B，再說一批 B 個、每個速度剩 B 分之一，所以時間正比 P × B。仍然是清單裡最費力的一段，因為一段裡要連續接受三件事（忙的寫法換了、速度剩 B 分之一、係數兩邊相同會消掉），而且 ¶2 才說過 prefill 不照 token 數等比例，這裡又說時間「大致」跟 P 成正比，要靠「大致」兩個字自己放過。
2. [#i2 ¶10] 兩個對照組都對不回這一章的零件（見上面的 BLOCK）；後半句從「LMetric 量到比較快」直接轉到「加權相加沒有錯」，要自己接上「所以不一定要換」。
3. [#i2 ¶2] 一段裡依序交代情境（40K、2K、兩台各自的狀態）、KV cache 為什麼不能跨台用、queue 是假設、prefill 是下限、prefill 不等比例的原因，才到表格；每一句都讀得懂，但表格的 0.25 與 4.17 秒要記著這裡的三個但書去讀。這一輪「不等比例」的原因寫在表格前面了，我用它對過 0.25 秒（比 4.17 × 2/42 ≈ 0.20 秒多），方向對得上。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i2 ¶2]「下表算兩台的 TTFT。」：下一句就在交代表裡 queue 與 prefill 的秒數怎麼來，表格的列名也寫了 TTFT，刪掉我還是知道表在算什麼。
- [#i2 ¶14]「它們就是這一章取捨的兩邊。」：章名已經是「cache affinity 與 load balance 的取捨」，¶5、¶7 也講過 cache 與 queue 是兩邊，刪掉沒有少知道一件事。
