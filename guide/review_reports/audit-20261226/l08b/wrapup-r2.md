# 可讀性審查：l08b.html（接縫 r2）　2026-12-26　審了 1 章 10 個單位
BLOCK 3　NIT 1

BLOCK [#i1 ¶1]
  我讀到的：整個跑 agent 的系統叫廣義的 harness，有 agent loop、tool、memory、context 管理、sandbox 五個元件；這一章問元件之間的邊界用函式呼叫、介面、協定哪一種，並把「搬到另一個 process 或服務、改用協定溝通」叫「拆出去」。
  靠：這個單位加前文（導讀 ¶1 的 harness、session、sandbox）
  R18 一段裡第一次出現、當場定義的名詞超過四個：agent loop、tool、memory、context 管理各帶一個括號定義，再加上 harness 的廣義與狹義兩個意思、三種邊界、自訂的「拆出去」。五個元件擠在一句裡，括號裡又有冒號、分號和兩次指回導讀（「導讀那支程式」「導讀的 session…也算在這裡」）；讀到「邊界有三種」時，我要回頭數前面是哪五個，等於自己排一張「元件／是什麼」的表。每個詞都有定義，重述得出來，但一次吸收不了。

BLOCK [#i1 ¶2]
  我讀到的：邊界除了決定哪個元件換得掉，還決定隔離（不可信的程式碼碰不碰得到 credential）、持久（agent loop 掛了能不能續跑）、共用（多個 agent 能不能用同一份正在跑的 tool 或 sandbox）；邊界寫進程式結構之後要改，就得重寫元件之間的呼叫。
  靠：這個單位加前文；「不可信的程式碼」「正在跑的 tool」兩處靠我自己的判斷
  R15 「不可信的程式碼」是新名字。導讀講的一直是「model 寫的程式碼」（在 sandbox 裡跑的那一段），這裡換成「不可信的程式碼」；我是自己判斷「應該就是 model 寫的程式碼吧，因為導讀說 model 可能被網頁騙」。沒有一句把兩個名字接起來，也沒說它為什麼不可信。
  R13 「同一份正在跑的 tool」：¶1 把 tool 定義成「model 能叫的動作」，一個動作怎麼「正在跑」、為什麼要強調「正在跑的」，我是靠自己的知識（tool 背後可以是一支常駐的程式）加上後面 ¶7「如果只是想用同一份程式碼，做成套件、各自裝一份就夠了」才讀出來的；只讀到這裡，「共用」和「大家用同一套程式碼」分不開。

BLOCK [#i1 ¶3]
  我讀到的：三種邊界各對應一種架構名（函式呼叫是 monolithic、介面是 modular、協定是 microkernel）；圖裡每一欄最上面那格都是 agent loop，各架構叫法不同，microkernel 的叫 runtime，它裡面有 agent loop 和 context 管理，另外還管 state、scheduling、security。括號裡「放在這裡是本文的畫法」那半句寫不出來。
  靠：這個單位加前文；括號那半句讀不出來
  R2／R6 「放在這裡是本文的畫法」：「這裡」是指 runtime 那一格，還是指「context 管理被畫成一個獨立的元件」？這句是保留語，但我看不出它在替哪一句打折：別人的畫法是什麼、照別人的畫法 context 管理會在哪裡，都沒說。
  R1 兩處有兩種讀法。（a）¶1 把 context 管理列成和 agent loop 並列的五個元件之一，圖的 monolithic、modular 兩欄也是 agent loop 去「叫」它；這裡卻說它「本來就是 agent loop 的工作」。它到底是獨立的元件，還是 agent loop 的一部分？（b）前一句說最上面那格「都是 agent loop」、microkernel 的「叫 runtime」，下一句卻是 runtime「留著 agent loop 和 context 管理，另外管三件事」：runtime 是 agent loop 在這種架構裡的名字，還是一個裝著 agent loop 的更大的東西？
  R15 「state（每個 agent 做到哪一步）」和導讀、¶1 的 session（對話的紀錄；導讀說它沒了「做到一半的工作接不回去」，¶1 說它算在 memory）聽起來是同一類東西，一個歸 runtime 管、一個算在 memory。我得自己判斷它們是不是同一個，文章沒有接。
  R18 這一段第一次出現（或第一次對上意思）的名詞有七個：monolithic、modular、microkernel、runtime、state、scheduling、security，中間還夾一句教人怎麼看圖、一個帶保留語的括號。¶2 剛講完「三件事」（隔離、持久、共用），這裡又是另一組「三件事」。

NIT [#i1 圖1 內容]
  我讀到的：圖分三欄。Monolithic 在同一個 process 裡，agent loop（叫 planner 加 executor）用函式呼叫直接叫 memory、tool、context 管理，程式碼在本機跑；modular 也在同一個 process，agent loop 叫 controller，透過介面叫四個可抽換的 provider；microkernel 的 core process 只留 runtime（agent loop、context 管理、state、scheduling、security），memory、tool、execution 三個服務在深紅虛線（協定）另一邊各自部署。每欄底下一句代價：函式呼叫簡單但難換難隔離，介面好換但一掛全掛，協定能各自加機器但故障模式變多。
  靠：這個單位加前文（¶1 的元件與邊界、¶3 的三個架構名和 runtime）
  R8 圖的第一句說三欄「由上到下對齊：agent loop、memory、tool、context 管理、執行程式碼」五列，monolithic、modular 兩欄我數得出五樣；microkernel 那一欄數出來是 runtime 加三個服務，context 管理收進了 runtime，沒有自己的一列。「五列對齊」和 microkernel 欄對不上（這也是 ¶3「放在這裡是本文的畫法」想處理的地方，已記在 ¶3 的 BLOCK，這裡不重複算）。

通過 [#i1 圖1 說明]
  我讀到的：這張圖標出三種架構的邊界各在哪裡；要看的是深紅虛線，線外的服務獨立部署，所以能各自加機器，也會各自掛掉。
  靠：這個單位加前文（¶1「跨 process 或跨機器的協定」），和同一張圖的內容（虛線是協定、線另一邊是三個服務）

通過 [#i1 code1 說明]
  我讀到的：這段 code 是 modular 的寫法：CodingAgent 這個類別就是圖裡的 controller，memory、tool、context、sandbox 四個元件各以一個 provider 物件傳進它的建構子。
  靠：這個單位加前文（圖1 的 controller 與四個 provider）；對 code1 數得出四個 provider，最後一行註解「改這一行，controller 的程式碼不動」展示了「可抽換」

通過 [#i1 code1 內容]
  我讀到的：（不審句子，只拿來對主張）建一個 CodingAgent，傳進 RedisMemory、MCPTools、SlidingWindowContext、DockerSandbox 四個實作；要把 Docker 換成 Firecracker 只改一行。
  靠：code 本身加 code1 說明。註解裡的 MCP 在審查包到這裡沒解釋過（導讀 ¶7 只說假設讀過別堂），不影響對上主張，僅記錄。

通過 [#i1 ¶4]
  我讀到的：Microkernel 這個名字來自作業系統：核心只做最少的事，檔案系統、驅動程式是核心外的服務；對後端工程師來說就是 monolith 對 microservices，microkernel 的 harness 把 tool、memory、execution 拆成 microservices，只留一個小核心。
  靠：這個單位加前文（圖1 的 core process、三個服務）。「小核心」我當成圖1 的 core process／runtime，靠的是「core＝核心」的直譯和前一句「核心只做最少的事」。

通過 [#i1 圖3 內容]
  我讀到的：同一段 Python 在三種架構裡的路徑：monolithic 由 planner 加 executor 直接在本機跑，經過的層數最少，但這段 code 讀得到 agent 的 credential；modular 由 controller 呼叫 SandboxProvider.run(code)，provider 去跑，隔不隔離看接上哪個 provider；microkernel 由 runtime 經協定把請求送給 execution 服務，服務配 sandbox、跑完回傳，配置、隔離、生命週期都歸這個服務，多個 agent 可以共用同一池 sandbox。
  靠：這個單位加前文（圖1 的三個叫法、¶5「介面只是程式碼的邊界，不是安全邊界」、導讀 ¶3 的 credential）。「跳數」沒有解釋，我當成「中間經過幾次呼叫」讀，圖上三條路徑的長短看得出來。

通過 [#i1 ¶6]
  我讀到的：覺得 execution 服務太抽象的人，可以先玩一個約 15 分鐘的互動導讀〈Execution 服務：誰替 agent 真正動手〉：同一段 Python 在三種架構裡逐步跑，可以故意讓它當掉或刪檔，再看 sandbox 被回收。
  靠：這個單位加前文（圖3 的 execution 服務、sandbox 的生命週期）

最難讀的三處（即使都過也要列，依難度排）：
1. [#i1 ¶3] 一段裡七個新名詞，加上 runtime「是 agent loop 的叫法」又「留著 agent loop」、context 管理「本來就是 agent loop 的工作；放在這裡是本文的畫法」這個我重述不出來的括號。
2. [#i1 ¶1] 五個元件各帶括號定義擠在一句，括號裡再指回導讀兩次，接著三種邊界和「拆出去」；要回頭數才記得住是哪五個。
3. [#i1 圖1 內容] 三欄各五樣東西加三句代價，說是五列對齊，microkernel 那欄卻少一列（context 管理在 runtime 裡），要和 ¶3 的括號來回對才知道為什麼。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i1 圖1 說明]「邊界在哪裡？函式呼叫、介面、協定。」：¶3 的第一句剛列過三種邊界和對應的架構名，刪掉之後我還是知道這張圖在比哪三種；圖說帶資訊的是深紅虛線那一句。
