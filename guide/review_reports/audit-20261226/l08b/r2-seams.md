# 可讀性審查：l08b（Harness Architecture）第二輪　2026-12-26　審了 3 章 8 個單位
BLOCK 5　NIT 1
（8 個 ★ 單位：3 個全過、5 個 BLOCK；[#i4 ¶1] 同時有 BLOCK 和 NIT。）

第一輪條目對照：
- [#i1 ¶3] R2 過了：每個叫法都自帶架構名。R16 名字的部分過了；剩下「管 state、scheduling、security」那半句還在，字在圖裡，這一輪列在 [#i1 圖1 內容]。
- [#i1 圖1 內容] R3（context）還在；R15（sandbox 與 execution 服務）還在。字沒動。
- [#i1 圖3 內容] R15（agent）還在。字沒動。
- [#i1 ¶8] R2（新代價）過了：「新」拿掉了，也接回 ¶7 的「放棄簡單」。
- [#i2 ¶3] R3（token）還在。字沒動。
- [#i4 ¶1] R13 過了：問題、兩種答案、兩個假設，這一段裡都指得出來。R14（NIT）還在。新增一條 R3（分類器）。
- [#i4 註 n-harness ¶2] R18、R16、R2 都還在。字沒動。
- [#i1 圖3 說明] 的 R8（NIT）這一輪不在 ★ 裡，字沒動，沒重審。

全過的三個 ★ 單位，我讀到的：
- [#i1 ¶3]：三種邊界各對一種架構；agent loop 在 monolithic 的圖上叫 planner 加 executor，在 modular 叫 controller，在 microkernel 是核心裡唯一留下的東西、叫 runtime。靠：這個單位加前文。
- [#i1 ¶8]：monolithic 的代價是元件綁在一起；modular 是 controller 要協調所有 provider、越寫越複雜；microkernel 在 ¶7 說放棄的「簡單」，就是故障模式變多、跨服務除錯更難。靠：這個單位加前文。
- [#i4 註 n-harness ¶1]：¶1 的兩種擋法，先關進 sandbox 的是 Codex CLI，不開 sandbox、交給分類器（auto mode）或先問人的是 Claude Code，各附假設的理由。靠：這個單位加前文。「上面兩種擋法」指得回 ¶1 的「兩種答案」。

BLOCK [#i1 圖1 內容]
  我讀到的：三種架構各一格：monolithic 全部在一個 process 裡用函式呼叫；modular 由 controller 透過介面呼叫可換的 provider；microkernel 的核心只剩 runtime，深紅虛線（協定）另一邊是獨立部署的 memory、tool、execution 服務。
  靠：後面的單位（context 的解釋在 [#i4 註 n-harness ¶2]；execution 服務做什麼在 [#i1 圖3 內容]）；runtime 那半句只靠主張、例子對不上
  R3 還在。「context」第一次出現（這裡和 code1 的 ContextProvider），到這裡沒有解釋。¶1 的元件清單沒有它，改過的 ¶3 也沒提它。
  R15 還在。¶1 的元件叫 sandbox，Modular 那格叫 sandbox provider，Microkernel 那格是「execution 服務」。是不是同一個位置的東西，要到圖3 的「服務配置 sandbox」才接得起來。
  R16 還在（第一輪掛在 ¶3）。¶3 現在說核心只留 agent loop、叫 runtime，和圖上「core process 只留 runtime」對得上了。但 agent loop 的定義是「反覆呼叫 model、執行它要的動作」，圖裡 runtime 寫的是「管 state、scheduling、security」；這三樣在這裡各指什麼、和那個定義怎麼對，沒有寫，我只能照字面翻成「管狀態、排程、安全」。

BLOCK [#i1 圖3 內容]
  我讀到的：同一段 Python，monolithic 是 agent 自己在本機跑，路最短，但這段 code 讀得到 agent 的 credential；modular 是 agent 呼叫 SandboxProvider.run(code) 交給 provider 跑，換 provider 不必改 agent；microkernel 是 runtime 用協定把請求送給 execution 服務，由它配 sandbox、跑完回傳，配置、隔離、生命週期都歸它。
  靠：這個單位加前文；「agent」是誰，靠我自己的知識判斷
  R15 還在。¶3 現在把三個叫法各配了架構（planner 加 executor、controller、runtime），這張圖前兩條路徑用的卻是「agent」，第三條才是 runtime。Modular 那條呼叫 provider 的「agent」是不是圖1 的 controller、Monolithic 那條的「agent」是不是 planner 加 executor，沒有一句話接起來。

BLOCK [#i2 ¶3]
  我讀到的：照第 1 章「microkernel 放棄低開銷」推，拆開應該變慢，Managed Agents 卻變快：等到第一個 token 的時間，中位數少約 60%、p95 少超過 90%。原因不是協定，而是拆之前 harness 在 container 裡、要等 container 準備好才能呼叫 model；拆之後 harness 在外面，不必等。
  靠：這個單位加前文；「token」靠我自己的知識
  R3 還在。「token」第一次出現，沒有解釋，整堂都沒有；導讀列的先備（tool、subagent、hook、MCP）裡也沒有它，第 3 章的「OAuth token」又是另一個意思。

BLOCK [#i4 ¶1]
  我讀到的：每個 harness 的結構裡都埋了一個假設。例子是「model 要跑的指令可能有害，靠什麼擋」：一種先把指令關進 sandbox，假設隔離比問人可靠；另一種不開 sandbox，有風險的動作先讓分類器或人看過，假設環境不一定能隔離。所以照抄設計前，要先確認那個假設在自己的環境成立；哪個產品是哪一種，在下面的收合註。
  靠：這個單位加前文；「分類器」靠我自己的知識
  R3 「分類器」第一次出現在這裡，沒說是什麼。「自動判斷風險的」那幾個字在下面收合註的 ¶1 才有；第一輪它第一次出現就在那裡，帶著解釋。

NIT [#i4 ¶1]
  我讀到的：同上。
  靠：這個單位加前文
  R14 還在。這一章的 harness 指 Claude Code 這類整套產品（第 1 章 ¶1 的「廣義」）；第 2 章和〈回到開頭〉用的是 session、harness、sandbox 裡的那一塊（狹義）。直接跳進這章的人，看不到這個差別標在哪一章。

BLOCK [#i4 註 n-harness ¶2]
  我讀到的：下面的表替八個 harness 各寫一句設計重心，右欄寫最值得看的一個設計，正文講過的就寫在哪一章。表裡要用三個詞：context 是每次呼叫 model 送去的全部內容；compaction 是 context 太長時把舊內容換成摘要；prefix cache 是廠商把你送過的開頭存起來、重送時打折，過了 TTL 就沒有折扣。
  靠：這個單位加前文
  R18 還在。一段裡連著定義四個第一次出現的名詞（Context、Compaction、Prefix cache、TTL），用到它們的地方在表的第 5、7、8 列；讀到那幾列要回頭查這一段。
  R16 還在。主張是「右欄是最值得看的一個設計」；列 1、2、4 的右欄是「…的機制」「第 1 章的隔離」「第 1 章的邊界」，我指不出哪一個是那「一個設計」。「三個詞」裡的 Context，表裡只以「context window」出現，那一格自己另有解釋。
  R2 還在。「（Context Management）」接在 compaction 的定義後面，我第一眼讀成 compaction 的另一個名字；讀到下一句的「（Cost & Prefix Cache〈Prefix cache〉）」，才判斷兩個都是別堂的堂名。（審查包只有純文字，頁面上如果是連結，可能看得出來。）

最難讀的三處（即使都過也要列，依難度排）：
1. [#i4 註 n-harness ¶2] 四個名詞連著定義，用到的地方隔了幾列表格，要來回查。
2. [#i1 圖1 內容] 一張圖裡有三處沒接上：context 沒解釋、execution 服務和 sandbox 沒接起來、runtime 的「管 state、scheduling、security」對不回 agent loop 的定義。
3. [#i1 圖3 內容] ¶3 剛把三個叫法配好架構，這張圖又換成 agent、agent、runtime。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i4 ¶1]「同一個問題，各家 harness 的答案不同，因為它們的假設不同。」：緊接的例子就演了一次（一個問題、兩種答案、兩個假設）；刪掉後「例如…」接得上第一句，後面的「這兩種答案」也還指得到。
- [#i4 註 n-harness ¶1]「有風險的動作就要有別的東西先看過」：同一句前半已經說有風險的動作交給分類器或先問人，¶1 也說過一次。
- [#i4 註 n-harness ¶2]「八個 harness 各用一句話說設計重心」（第一句的前半）：收合註的標題就是這一句；後半「右欄是…」才是新的。
