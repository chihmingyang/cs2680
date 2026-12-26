# 可讀性審查：l08b.html（接縫包）　2026-12-26　審了 1 章 8 個單位
BLOCK 4　NIT 2

BLOCK [#i1 ¶1]
  我讀到的：跑 agent 的整套系統（廣義的 harness）由 agent loop（狹義的 harness，反覆呼叫 model、執行它要的動作）、tool、memory、context 管理、跑程式碼的 sandbox 組成；這一章問這些元件之間的邊界放哪裡，邊界有函式呼叫、可抽換的介面、跨 process 或跨機器的協定三種；把元件搬到別的 process 或服務、改用協定溝通，叫「拆出去」。
  靠：這個單位加前文讀得出骨架；memory、context window 是什麼，是我自己的知識補的。
  R3 「memory」第一次出現，沒有解釋：它存的是什麼，和導讀的 session（對話的紀錄）是不是同一樣東西，我說不出來。導讀把系統拆成 session、harness、sandbox，這裡拆成 agent loop、tool、memory、context 管理、sandbox，session 落在哪一個元件沒有交代。
  R3 「context 管理」的解釋是「決定 context window 裡留什麼」，但 context window 到這裡沒出現過（頁尾〈查閱〉的表才說是 model 一次最多能讀的 token 數）。「tool」只在導讀 ¶7 列成「假設讀過」，這一頁沒有一句說它是什麼。
  R18 一段裡第一次出現的名詞超過四個：廣義／狹義的 harness、agent loop、memory、context 管理、context window、三種邊界、「拆出去」。我要自己排一張「五個元件 × 三種邊界」的表才記得住。

BLOCK [#i1 ¶2]
  我讀到的：邊界的種類決定哪個元件換得掉，也決定三件事：不可信的程式碼碰不碰得到 credential（隔離）、agent loop 掛了能不能續跑（持久）、多個 agent 能不能用同一份某樣東西（共用）；邊界寫死在程式結構裡，之後要改就得重寫元件之間的呼叫。
  靠：這個單位加前文；「同一份」指什麼，要靠後面 ¶7。
  R2 「共用（多個 agent 能不能用同一份）」的「同一份」後面沒有名詞。讀成「同一份程式碼」和「同一個正在跑的元件」是兩件事；後面 ¶7 才把這兩種分開（「同一份正在跑的 tool 或 sandbox」對「同一份程式碼，做成套件」），在這裡我分不出是哪一種。

BLOCK [#i1 ¶3]
  我讀到的：三種邊界各對一種架構：函式呼叫是 monolithic、介面是 modular、協定是 microkernel。Agent loop 在下圖的三欄裡名字不同：monolithic 叫 planner 加 executor（一個決定下一步、一個照著執行），modular 叫 controller，microkernel 的核心留下 agent loop 再加 state、scheduling、security 三樣管理工作，合起來叫 runtime。
  靠：這個單位加前文；最後一句要邊讀邊排一張「架構 → agent loop 的名字」的三列表。
  R18 最後一句一口氣帶出七個新名字（planner、executor、controller、runtime、state、scheduling、security），再加「核心」，分屬三種架構，要自己對成表才讀得完。
  R3 「state、scheduling、security 三樣管理工作」只有統稱，沒有說各管什麼：state 是誰的狀態、scheduling 排的是什麼、security 擋的是什麼，我寫不出來。「microkernel 的核心」也用在 ¶4 解釋「核心只做最少的事」之前。

NIT [#i1 圖1 說明]
  我讀到的：這張圖看三種邊界各在哪裡；要看的是深紅虛線，線外面的元件可以放到別的機器、可以自己掛掉。
  靠：這個單位加前文
  R8 圖說講的是「可以換機器、可以獨立掛掉」，圖裡對應的字是「獨立部署」「可獨立擴展」「故障模式變多」「同一個 failure domain」；同一件事四種說法，哪個對哪個要自己配。

BLOCK [#i1 圖1 內容]
  我讀到的：三欄用同一組元件比三種架構。Monolithic 全在一個 process，agent loop（planner 加 executor）用函式呼叫直接叫 memory、tool、context 管理，程式碼在本機跑。Modular 也在一個 process，agent loop 叫 controller，透過介面叫四個可換的 provider。Microkernel 的 core process 只留 runtime（agent loop，另外管 state、scheduling、security），深紅虛線是協定，另一邊是獨立部署的 memory、tool、execution 三個服務，execution 服務配置 sandbox、跑程式碼。三欄各一句結論：函式呼叫最簡單但難換難隔離，介面好換但一起掛，協定可獨立擴展但故障模式變多。
  靠：這個單位加前文；「failure domain」是照圖說的「可以獨立掛掉」反推的。
  R16 圖上的主張是「三欄用同一組元件對照：agent loop、memory、tool、context、執行程式碼」，五樣。Monolithic 和 modular 兩欄我各數得到五樣；microkernel 欄只有 runtime、memory 服務、tool 服務、execution 服務四樣，context 對不到：它留在核心裡、還是也拆成服務，圖上沒有。
  R3 「failure domain」第一次出現，沒有一句說它指什麼。「可獨立擴展」的「擴展」到後面 ¶7 才解釋（某個元件不夠用時，只加那個服務的機器）。

NIT [#i1 code1 說明]
  我讀到的：這段 code 示範 modular：memory、tool、context、sandbox 各寫成一個傳進去的 provider，要換實作只改那一行。
  靠：這個單位加前文和 code 的註解
  R7 圖1 之後直接接這段只講 modular 的 code，前後的正文都沒有提到它。
  R8 圖1 和 ¶3 把 modular 的 agent loop 叫 controller，code 裡它是 CodingAgent、註解寫「agent 的程式碼不動」；後面圖3 同一句話寫成「換 provider 不用改 controller」。說明沒有把 controller 和 code 裡的名字接起來。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i1 ¶3] 最後一句在一句話裡替三種架構各給 agent loop 一個名字，microkernel 那一段還夾了三個沒解釋的管理工作。
2. [#i1 ¶1] 五個元件裡 memory、context window 沒有解釋，harness 又分廣義、狹義；導讀的三樣（session、harness、sandbox）和這裡的五個元件怎麼對，要自己猜。
3. [#i1 圖1 內容] Microkernel 欄少了 context，下方三句結論裡的 failure domain、獨立擴展都還沒解釋過。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i1 ¶3]「三種架構的差別，是元件之間的呼叫跨過哪一種邊界。」：前一句已經把三種邊界各配上一種架構，刪掉之後我還是知道架構是照邊界分的。
- [#i1 圖3 內容]「每一條的第一格是 agent loop 在那個架構裡的名字。」：¶3 和圖1 已經各說過一次 planner 加 executor、controller、runtime 就是 agent loop，照順序讀到這裡沒有多知道一件事。

通過、沒有列出的 ★ 單位：[#i1 圖3 內容]、[#i1 ¶6]。[#i1 ¶6] 的〈Execution 服務：誰替 agent 真正動手〉在純文字的審查包裡看不出連到哪裡（本頁沒有這個標題的單位），頁面上要是連結才指得到。
