# 可讀性審查：l03b.html（#i1 後半，[#i1 ¶11] 到檔尾）　2026-12-25　審了 1 章 177 個單位
BLOCK 23　NIT 2

BLOCK [#i1 ¶13]
  我讀到的：agent 不知道專案裡的行話，所以講話很長；解法是一份 GLOSSARY.md，替每個概念定一個固定的名字，人、agent、程式碼都用它。
  靠：我自己的知識
  R9 「Agent 一進專案就要自己猜專案裡的行話，所以一個詞能講完的事，它用二十個詞講」：文章沒說為什麼「猜行話」會變成「用二十個詞講」。我自己補的是「它不知道那個詞，只好把概念整個描述一遍」；照字面，猜到了就會用猜的那個詞，不會變長。

BLOCK [#i1 ¶15]
  我讀到的：第四個失敗模式是 agent 把程式蓋成「一團泥」，解法是一個叫 improve-codebase-architecture 的 skill；「一團泥」是什麼、這個 skill 做什麼，寫不出來。
  靠：後面的單位
  R10 「一團泥」被當成一類失敗在講，沒有一句說它指什麼（沒有結構？module 互相纏在一起？），也沒說 agent 為什麼會蓋出它。前三個失敗模式各有一句機制，這個沒有。
  R17 這應該是業界說的 big ball of mud，審查包到這裡沒出現這個名字。
  R3 improve-codebase-architecture 第一次出現，只有名字；它做什麼要到註 d1 表1 列10 才知道（R13）。「每天在乎設計」也說不出是誰在乎、做什麼動作。

BLOCK [#i1 ¶17]
  我讀到的：開始一段流程由你決定，流程裡的做法由 model 挑；你叫的 skill 可以再叫 model 能叫的 skill（例子：grill-me 的本文叫 grilling），但不能叫另一個只有你能叫的 skill。
  靠：這個單位加前文
  R1 「不能叫另一個 user-invoked 的」有兩種讀法：機制上叫不到（那個 skill 的 description 不在 context，model 不知道它），或是作者自己訂的規矩。文章沒說是哪一種。

BLOCK [#i1 註 n-adr ¶3]
  我讀到的：tracer bullet 是先做一條穿過 schema、API、UI、測試每一層的細路徑，能動再加寬；某個叫 to-tickets 的 skill 要求每張 ticket 都這樣切。
  靠：後面的單位
  R3 to-tickets 第一次出現，沒說它是做什麼的 skill；要到註 d1 表1 列5 才知道它是「把 spec 拆成 ticket」（R13）。

BLOCK [#i1 註 d1 表1 列3 ‹對到 Multi-agent Workflows 與這堂›]
  我讀到的：setup-matt-pocock-skills 對到別堂的〈CLAUDE.md 與 plan mode〉；為什麼對得上，寫不出來。
  靠：我自己的知識
  R9 前情只說 CLAUDE.md 是寫專案規則、每個 session 讀進 context 的檔。這個 skill 設定的是 issue tracker、label、檔案位置；文章沒說這些設定是不是寫進 CLAUDE.md，我是自己猜「大概寫進去」。

BLOCK [#i1 註 d1 表1 列5 ‹對到 Multi-agent Workflows 與這堂›]
  我讀到的：to-tickets 對到別堂的〈Critical path〉。
  靠：我自己的知識
  R3 〈Critical path〉不在前情的表裡，審查包前面沒出現過；我只能用專案管理的 critical path 去猜它和 blocked by 的關係。

BLOCK [#i1 註 d1 表1 列8 ‹做什麼›]
  我讀到的：wayfinder 處理一個 session 做不完的計畫，在 issue tracker 開一種叫 decision ticket 的東西，一張一張解。
  靠：我自己的知識
  R3 「decision ticket」第一次出現，沒說它和前面的 ticket（一段要實作的工作）差在哪；我猜是「一張 ticket 是一個待決定的問題」。

BLOCK [#i1 註 d1 表1 列8 ‹對到 Multi-agent Workflows 與這堂›]
  我讀到的：wayfinder 對到別堂的〈計畫在誰手上〉。
  靠：這個單位加前文
  R3 〈計畫在誰手上〉不在前情的表裡，前面沒出現過，不知道那一節講什麼。

BLOCK [#i1 註 d1 表1 列9 ‹做什麼›]
  我讀到的：triage 把 issue 依序推過幾個狀態，並寫一份叫 agent brief 的東西。
  靠：只靠主張、例子對不上
  R16 主張是「五個狀態」，括號裡只數得出 needs-triage、ready-for-agent 兩個，其餘是「…」。
  R3 「agent brief」第一次出現，沒說是什麼（給 agent 的任務說明？）。

BLOCK [#i1 註 d1 表1 列9 ‹對到 Multi-agent Workflows 與這堂›]
  我讀到的：triage 對到〈Review 排隊的算式〉；為什麼對得上，寫不出來。
  靠：我自己的知識
  R9 前情說那個算式是「你能管的 agent 最多 m ÷ r 個」。triage 是整理 issue 的狀態，文章沒說它動到 m 還是 r。

BLOCK [#i1 註 d1 表1 列15 ‹對到 Multi-agent Workflows 與這堂›]
  我讀到的：to-questionnaire 對到〈Review 排隊的算式〉；為什麼對得上，寫不出來。
  靠：我自己的知識
  R9 把你答不了的決定寫成問卷交給別人，和 m ÷ r 的關係文章沒寫；我猜是「把要你看的東西分給別人」。

BLOCK [#i1 註 d1 表1 列17 ‹做什麼›]
  我讀到的：grilling 是問你問題的那個 skill，每一輪把某一批題一次問完，每題附一個建議的答案。
  靠：後面的單位
  R2 「現在就答得出的題」：誰答得出？為什麼會有現在答不出的題？這裡沒寫。要讀到 [#i1 ¶19] 的 design tree（決定底下掛著它引出的決定）才猜得到（R13）；而 ¶19 寫的是「現在就能問的題」，兩處的說法也不同。

BLOCK [#i1 註 d1 表1 列25 ‹做什麼›]
  我讀到的：pr 這個 skill 規定 PR 內文要有 before/after 的證據、merge 的危險程度，和一樣叫「最小的圖」的東西。
  靠：這個單位加前文
  R1 「最小的圖」寫不出來：是最小的 diff、一張小的示意圖，還是別的。

BLOCK [#i1 註 d1 表1 列25 ‹對到 Multi-agent Workflows 與這堂›]
  我讀到的：pr 對到〈周圍的系統〉的 Verify。
  靠：我自己的知識
  R9 前情的 Verify 是「每做一小步就跑一次便宜的檢查」。規定 PR 內文長什麼樣不是跑檢查，文章沒說為什麼算 Verify。

BLOCK [#i1 註 d1 表1 列26 ‹對到 Multi-agent Workflows 與這堂›]
  我讀到的：wizard 對到別堂的〈自主程度怎麼配〉。
  靠：這個單位加前文
  R3 〈自主程度怎麼配〉不在前情的表裡，前面沒出現過。

BLOCK [#i1 ¶19]
  我讀到的：grilling 把計畫畫成一棵樹，每個決定底下掛著它引出的決定；每一輪問一批題，每題附建議答案；事實由 agent 派 subagent 查，決定留給你。
  靠：我自己的知識
  R1 「一輪問完現在就能問的題」：哪些題算「現在就能問」沒寫。我自己補的是「上層的決定定了，底下的才問得出來」，文章只畫了樹，沒說樹和「一輪」的關係。

BLOCK [#i1 ¶20]
  我讀到的：選哪一套看你不打指令時流程會不會自己走；Superpowers 會，mattpocock 不會，就算自己加一個 hook 叫它先跑 grilling，也只有第一步會自動。
  靠：我自己的知識
  R9 「也只補得到第一步，後面每一步仍要你打」沒寫原因。我是自己回頭接 [#i1 ¶16]：後面的 /to-spec 等是 user-invoked，description 不在 context，model 不知道有它們，注入規則也叫不出來。這一步文章沒寫。

BLOCK [#i1 ¶22]
  我讀到的：/implement-spec 的代價有兩個：ticket 多了主對話的 context 會滿；平行改同一個 repo 仍會有 merge conflict，交給 merger subagent 解。
  靠：我自己的知識
  R9 「主對話持有派工狀態，ticket 多了 context 會滿」：前一段和圖 9 才說「計畫在 ticket 裡，不在對話裡」「主對話只派工」，這裡沒說「派工狀態」是哪些文字、為什麼會隨 ticket 數變長。我自己補的是「每個 subagent 交回的摘要都進主對話」。
  R2 「派工狀態」這個詞前面沒出現過，指不出它是什麼。

BLOCK [#i1 ¶24]
  我讀到的：tdd 要你先講好 seam、寫一個會失敗的測試、再寫實作。壞做法是先寫完全部測試：例子裡你想像結帳會呼叫 chargeCard()，測試只查它有沒有被呼叫，金額算錯測試也綠。所以要一個測試配一段實作。
  靠：只靠主張、例子對不上
  R9 「所以它要一個測試、一段實作，再下一個」少一步：一個配一個時，第一個測試一樣是在沒有實作時寫的；就算前面的實作已經在了，文章也沒說為什麼這樣測試就會去查「付了多少錢」而不是「chargeCard() 有沒有被呼叫」。
  R16 例子只展示壞做法（照想像寫出的測試）；好做法下同一個結帳測試會變成什麼樣，例子裡指不出來。

BLOCK [#i1 ¶30]
  我讀到的：你裝之前讀過的 plugin 之後會被自動更新換成新版，而且沒有人保證新版的內容。
  靠：我自己的知識
  R3 「Anthropic」在審查包裡第一次出現，沒說它是誰。前面一直寫「官方」，我要自己判斷 Anthropic 就是做 Claude Code、管官方 marketplace 的那家（R15：官方／Anthropic）。
  R2 「無法保證它不會變」的「它」：前半句的「它」是 Anthropic，這個「它」是 plugin 的內容，同一句裡換了對象。

BLOCK [#i1 ¶31]
  我讀到的：因為 plugin 的程式用你的權限跑，裝之前先用指令列出它帶了什麼，再自己打開 hook 設定、MCP 設定、bin/ 裡的執行檔來讀。
  靠：我自己的知識
  R9 「執行檔」前面沒出現過：圖 11 說 plugin 帶來的是 skill、MCP server、hook 三樣，沒有執行檔；文章沒說 plugin 還會帶 bin/、它什麼時候被執行。另外 [#i1 ¶29] 才說 skill 的文字是 prompt injection 的入口，「三處自己讀」卻沒有 skill，沒說為什麼不必讀。
  R9 「所以」接在 [#i1 ¶30]「讀過的版本會被換掉」後面，但裝之前讀一次解決不了之後被換掉；這一步沒交代。

BLOCK [#i1 code5 說明]
  我讀到的：這段 terminal 示範裝之前怎麼列出一個 plugin 帶的東西，輸出是官方文件的例子。
  靠：只靠主張、例子對不上
  R16 code 裡的註解寫「Will install 只說有 hook，不說它跑什麼」，但上面印出的輸出沒有「Will install」這幾個字（只有 Component inventory、Projected token cost），不知道它指哪一段畫面。

BLOCK [#i1 ¶32]
  我讀到的：同一個指令印出的 always-on token 數可以拿來判斷值不值得一直開著；Claude Code 的 /plugin 畫面會列出很久沒用的 plugin，用不到就關。
  靠：這個單位加前文
  R1 「至少 14 天、10 個 session 沒用」有兩種讀法：兩個條件都要成立，或任一個成立。

NIT [#i1 表3 列1 ‹›]
  我讀到的：一張表的第一列，比 Superpowers 和 mattpocock/skills 各用了哪些機制（15 個 skill 加 1 個 hook，對 27 個 skill、沒有 hook 和 MCP）。
  靠：這個單位加前文
  R7 前一個單位 [#i1 ¶19] 在講 grilling 怎麼問問題，下一個單位直接是兩套 plugin 的比較表，中間沒有一句說「下面把兩套並排比」。

NIT [#i1 註 n-adr 標題]
  我讀到的：一個收合註，解釋這套 skill 借用的四個名詞：ADR、ubiquitous language、tracer bullet、seam。
  靠：這個單位加前文
  R7 它接在 grill-me 的 code 後面，但到這裡正文只用過 ubiquitous language；ADR、tracer bullet、seam 都還沒出現，讀到這裡不知道為什麼現在要看這四個詞。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i1 ¶24] 結帳的例子只有壞做法，「所以一個測試配一段實作」推不出來：第一個測試一樣沒有實作可看，也沒說有了實作為什麼測試就會查金額。
2. [#i1 註 d1 表1 ‹對到 Multi-agent Workflows 與這堂›] 整欄只給別堂的節名。〈Critical path〉〈計畫在誰手上〉〈自主程度怎麼配〉前情沒有；列 3、9、15、25 的節名前情有，但為什麼對得上要自己猜。
3. [#i1 ¶22] 前面才說「計畫在 ticket 裡，不在對話裡」，這裡說主對話持有「派工狀態」、ticket 多了 context 會滿，兩句要自己調和。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i1 註 d1 表1 列16 ‹對到 Multi-agent Workflows 與這堂›]「（本站也用 STE）」：刪掉我還是知道 wait-what 沒有對應的位置；「本站」用什麼和這個 skill 無關。
- [#i1 ¶21]「整支 skill 只有 40 多行。」：刪掉我還是知道它用了 worktree、subagent、計畫不在對話裡三個做法；40 多行沒有撐起後面任何一句。
- [#i1 註 d1 表1 列23 ‹做什麼›]「（介面小、背後做很多事）」：同一張表列 10 已經定義過深 module，這裡重複。
- [#i1 圖8 說明]「本文的整理。」：前半「依 ask-matt 的主線重畫」已經說了是重畫的。
- [#i1 ¶28]「權限以外，還有兩個風險：」：下面兩段各自以一句主張開頭，拿掉後仍接得上圖 11；其中第一個（skill 文字進 context）圖 11 已經講過。
