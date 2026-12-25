# 可讀性審查：l08b（Harness Architecture）接縫　2026-12-26　審了 3 章 14 個單位
BLOCK 7　NIT 2
（BLOCK 裡有 1 個是沒有 ★ 的單位，照例外標的。★ 單位 14 個裡，7 個全過、6 個 BLOCK、1 個只有 NIT；[#i4 ¶1] 同時有 BLOCK 和 NIT。）

BLOCK [#i1 ¶3]
  我讀到的：三種邊界各對一種架構（函式呼叫是 monolithic、介面是 modular、協定是 microkernel），架構的差別只在元件互相呼叫時跨過哪一種邊界；下圖裡 planner 加 executor、controller、runtime 三個標籤，指的都是 ¶1 的 agent loop。
  靠：照位置對齊（哪個叫法屬於哪種架構）；只靠主張、例子對不上（runtime）
  R2 「三種架構的叫法不同」沒寫哪個叫法是哪種架構的；我是把「planner 加 executor、controller、runtime」照順序對回前一句的 monolithic、modular、microkernel 才配起來。
  R16 主張是 runtime 也是 agent loop（¶1：反覆呼叫 model、執行它要的動作）；圖1 裡 runtime 那一格寫的是「管 state、scheduling、security」，我對不回「呼叫 model、執行動作」。

BLOCK [#i1 圖1 內容]（沒有 ★，照例外標；我看不出是不是這次改動造成的）
  我讀到的：三種架構各一格：monolithic 全部在一個 process 裡用函式呼叫；modular 由 controller 透過介面呼叫可換的 provider；microkernel 的核心只剩 runtime，深紅虛線（協定）另一邊是獨立部署的服務。
  靠：後面的單位（context 的解釋在 [#i4 註 n-harness ¶2]；execution 服務做什麼在 [#i1 圖3 內容]）
  R3 「context」第一次出現（這裡和 code1 的 ContextProvider），沒有解釋。¶1 列的元件是 agent loop、tool、memory、sandbox，沒有它；¶3 替圖上的標籤對名字時也沒提它。它的定義要到最後一章的收合註才有。
  R15 ¶1 的元件叫 sandbox，Modular 那格叫 sandbox provider，Microkernel 那格變成「execution 服務」。這兩個是不是同一個東西，要到圖3 的「服務配置 sandbox」才接得起來。

BLOCK [#i1 圖3 內容]
  我讀到的：同一段 Python，monolithic 是 agent 自己在本機跑，路最短，但這段 code 讀得到 agent 的 credential；modular 是 agent 呼叫 SandboxProvider.run(code) 交給 provider 跑，換 provider 不必改 agent；microkernel 是 runtime 用協定把請求送給 execution 服務，由它配 sandbox、跑完回傳，配置、隔離、生命週期都歸它。
  靠：這個單位加前文；「agent」是誰，靠我自己的知識判斷
  R15 前兩條路徑發動的是「agent」，第三條是「runtime」。圖1 和 ¶3 用的是 planner 加 executor、controller、runtime，並說它們都是 agent loop。這裡的「agent」是不是圖1 的 planner 加 executor 和 controller，沒有一句話接起來，我是自己猜「應該是同一個」。

NIT [#i1 圖3 說明]
  我讀到的：這張圖在問三種架構裡誰負責 sandbox，只有 microkernel 規定交給獨立的服務。
  靠：這個單位加前文
  R8 圖說叫「獨立的服務」，圖裡的標籤是「execution 服務」，兩個名字要自己對起來。

BLOCK [#i1 ¶8]
  我讀到的：三種架構各有一個主要代價：monolithic 是元件綁在一起；modular 是 controller 要協調所有 provider、越寫越複雜；microkernel 是故障模式變多、跨服務除錯更難（細節在第 3 章）。
  靠：這個單位加前文
  R2 「新代價」的「新」指不出相對於什麼。Monolithic 沒有更早的架構可比。Microkernel 的代價，前一段（¶7）剛說是「放棄簡單與低開銷」，這裡說是「故障模式變多、除錯更難」；我分不出這是同一件事換個說法，還是另外多出來的一項。

BLOCK [#i2 ¶3]
  我讀到的：照第 1 章「microkernel 放棄低開銷」推，拆開應該變慢，Managed Agents 卻變快：等到第一個 token 的時間，中位數少約 60%、p95 少超過 90%。原因不是協定，而是拆之前 harness 在 container 裡、要等 container 準備好才能呼叫 model；拆之後 harness 在外面，不必等。
  靠：這個單位加前文；「token」靠我自己的知識
  R3 「token」第一次出現，沒有解釋，整份包裡都沒有。後面 [#i4 表1 列8] 的「token 數」「512K token」也直接用；第 3 章的「OAuth token」又是另一個意思。導讀列的先備（tool、subagent、hook、MCP）裡也沒有它。

BLOCK [#i4 ¶1]
  我讀到的：每個 harness 的結構裡都埋了一個假設；同一個問題各家做法不同，是因為假設不同；所以照抄別人的設計前，要先確認那個假設在自己的環境成立。例子和整理在下面的收合註。
  靠：後面的單位
  R13 這一段三句都沒有實例。「假設」是哪一類的東西、「同一個問題」是什麼問題，要展開收合註、讀到 [#i4 註 n-harness ¶1] 的 Codex CLI 和 Claude Code 才有內容。只讀這一段，我的重述只是把原句換個說法。

NIT [#i4 ¶1]
  我讀到的：同上。
  靠：這個單位加前文
  R14 這一章的 harness 指 Claude Code 這類整套產品（第 1 章 ¶1 的「廣義」）；前面第 2 章和〈回到開頭〉用的是 session、harness、sandbox 裡的那一塊（狹義）。直接跳進這章的人，看不到這個差別標在哪一章。

BLOCK [#i4 註 n-harness ¶2]
  我讀到的：下面的表替八個 harness 各寫一句設計重心，右欄寫最值得看的一個設計，正文講過的就寫在哪一章。表裡要用三個詞：context 是每次呼叫 model 送去的全部內容；compaction 是 context 太長時把舊內容換成摘要；prefix cache 是廠商把你送過的開頭存起來、重送時打折，過了 TTL 就沒有折扣。
  靠：這個單位加前文
  R18 一段裡連著定義四個第一次出現的名詞（Context、Compaction、Prefix cache、TTL），用到它們的地方在表的第 5、7、8 列；我讀到那幾列時要回頭查這一段。
  R16 主張是「右欄是最值得看的一個設計」；列 1、2、4 的右欄是「…的機制」「第 1 章的隔離」「第 1 章的邊界」，我指不出哪一個是那「一個設計」。另外「三個詞」裡的 Context，表裡只以「context window」出現，那一格自己另有解釋。
  R2 「（Context Management）」接在 compaction 的定義後面，我第一眼讀成 compaction 的另一個名字；讀到下一句的「（Cost & Prefix Cache〈Prefix cache〉）」，才判斷兩個都是別堂的堂名。（審查包只有純文字，頁面上如果是連結，可能看得出來。）

最難讀的三處（即使都過也要列，依難度排）：
1. [#i4 ¶1] 三句都是抽象句，沒有一個實例；內容全在要點開的收合註裡。
2. [#i4 註 n-harness ¶2] 四個名詞連著定義，用到的地方隔了幾列表格，要來回查。
3. [#i1 圖3 內容]（連同 [#i1 ¶3] 和圖1）同一個角色先後叫 agent loop、planner 加 executor、controller、runtime、agent，要一路自己對。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i1 圖3 說明]「只有 microkernel 規定它交給獨立的服務。」：兩個單位前 ¶5 的小標是同一句，刪掉我還是知道。
- [#i1 ¶5]「下圖是同一段 Python 在三種架構裡的路徑。」：小標已經是「執行一段 Python 的路徑」，圖的第一句也是「同一段 Python 的三條路徑」；刪掉後下一句接得上。
- [#i1 圖1 說明]「函式呼叫、介面、協定。」：緊接在上面的 ¶3 第一句剛列過這三種，還多帶架構名。
- [#i4 註 n-harness ¶2]「八個 harness 各用一句話說設計重心」（第一句的前半）：收合註的標題就是這一句；後半「右欄是…」才是新的。
