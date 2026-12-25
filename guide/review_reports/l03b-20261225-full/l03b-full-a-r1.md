# 可讀性審查：l03b.html（#i1 前半，標題到 註 n-plugin 結束）　2026-12-25　審了 1 章 129 個單位
BLOCK 16　NIT 4

BLOCK [#i1 標題]
  我讀到的：這章比 Superpowers 和另一個叫 mattpocock/skills 的東西，兩者都把流程寫進 skill，差別是誰保證流程真的被走。
  靠：我自己的知識（猜 mattpocock/skills 就是導讀說的「另一種做法」）
  R3 「mattpocock/skills」第一次出現，導讀只寫「另一種做法不用 hook：每一步由你打指令」，沒給過這個名字，也沒說它是什麼。
  R15 導讀的「另一種做法」和這裡的「mattpocock/skills」要我自己判斷是同一個東西，文章沒有一句把兩個接起來。

BLOCK [#i1 ¶1]
  我讀到的：前一堂講多個 agent，這一堂回到單一 agent，只靠 skill、hook、MCP、plugin 不換 model 就能改它做事的方式；多個 agent 會把這個方式和毛病一起放大，所以要先調好。
  靠：我自己的知識
  R3 「MCP」第一次出現，沒有解釋（導讀只講過 skill、hook、plugin）；要到後面表 1 列 4 才說它是什麼。
  R9 「用更多 agent 時，放大的也是這個行為……所以值得調好」：沒寫為什麼更多 agent 會放大（是每個 agent 都照同一套方式做、所以毛病乘上 agent 數？），「所以」前面少這一步。
  R2 「它做事的方式」的「它」前一個名詞是 model，可是前面說「不動 model」；指 agent 還是 model 要自己判斷。

BLOCK [#i1 註 n-l03 表1 列1 ‹一句話›]
  我讀到的：agent = model + harness；model 只輸出「下一步想做什麼」的文字，harness 是包在外面、送 request、執行動作、跑 hook 的程式，Claude Code 和 Codex 都是 harness。
  靠：這個單位加前文，但和前文對不上
  R15 導讀 ¶1 寫「Claude Code……是一個 coding agent」，這裡寫 Claude Code 是 harness，而 agent 是 model 加 harness。Claude Code 到底是 agent 還是 harness，要我自己判斷「產品本身是 harness、接上 model 才叫 agent 吧」，文章沒有一句接起來。
  R3 「Codex」第一次出現，沒說是什麼（只能從並列猜是另一個同類產品）。

BLOCK [#i1 註 n-l03 表1 列7 ‹一句話›]
  我讀到的：一個 skill 是一份 SKILL.md，開頭有一行 description 一直在 context 裡，model 靠它決定要不要載入；本文載入後才進 context。
  靠：我自己的知識
  R3 「front matter」第一次出現，沒解釋是什麼格式、長什麼樣；我是靠自己用過靜態網站產生器才知道。要到後面 code1 的註解才看得到。

BLOCK [#i1 註 n-l03 表1 列12 ‹一句話›]
  我讀到的：要同時派很多 agent 時，把計畫寫成 script 或 ticket，不靠主對話一件件交代；例子是 16 個 agent 寫 C compiler，沒有派工的 agent，各自在 git 放 lock file 認領任務。
  靠：只靠主張、例子對不上
  R16 主張是「計畫寫成 script 或 ticket」，例子裡卻是「沒有派工的 agent、每個 agent 放 lock file」：我指不出例子裡哪個是 script、哪個是 ticket，計畫寫在哪裡也沒說。
  R9 「放一個 lock file 來認領任務」沒說為什麼放一個檔就算認領、兩個 agent 同時放會怎樣；我是靠自己對 git 衝突的知識補的。
  R10 「計畫不在對話裡」被當成一個詞條，句子裡沒有一句說它指什麼（計畫放在對話以外的哪裡、為什麼要這樣）。

BLOCK [#i1 註 n-l03 表1 列13 ‹一句話›]
  我讀到的：agent 輸出不確定，所以靠周圍三種做法：動手前問清楚（Define）、提案和執行分開（Control）、每小步跑便宜的檢查（Verify）。
  靠：我自己的知識
  R1 「提案和執行分開」有兩種讀法：model 提議、harness 執行（列 1 的說法），或 agent 先提計畫、人核准後才執行。誰提案、誰執行、中間隔著什麼，沒寫。

BLOCK [#i1 ¶2]
  我讀到的：五種機制差在誰觸發；先對齊機制，再看三個 plugin：這章的 Superpowers 和 mattpocock/skills，第 2 章的 Caveman；harness 是 agent 裡 model 以外的程式。
  靠：我自己的知識
  R15 導讀說「同事推薦兩個 plugin」，這裡變成「三個真實的 plugin」。多出來的 mattpocock/skills 是不是導讀 ¶3 的「另一種做法」，要自己判斷。
  R2 「一組作者每天在用的 skill」的「作者」指誰：這組 skill 的作者（mattpocock 這個人？）還是這篇文章的作者，指不出來。
  R3 「command」第一次出現在小標裡，這個單位沒解釋，要看下面的表。

BLOCK [#i1 表1 列5 ‹誰觸發›]
  我讀到的：plugin 是整個 repo，由你在 install 的時候觸發。
  靠：這個單位加前文，有兩種讀法
  R4 欄名是「誰觸發」，其他列答的是「誰讓它執行」；plugin 這格的「install 時」是讓什麼執行？可以讀成「install 時 plugin 裡的程式就會跑」，也可以讀成「install 只是裝上去、之後各零件照上面四列各自觸發」。導讀 ¶5 在講裝之前要看它帶的程式，這兩種讀法差很多。

BLOCK [#i1 圖1 內容]
  我讀到的：上面一條是 Superpowers 的六個階段（釐清問題、核准設計、寫出計畫、測試驅動實作、review 與驗證、收尾或整合 branch），核准設計要等人說好；下面一條是預設 Claude Code 的三步，收到需求就寫；兩邊 model 和 tool 一樣。
  靠：只靠主張、例子對不上
  R16 ¶4 小標和圖說的主張是「每個開發階段一份 skill」，圖裡 brainstorming 卻蓋「釐清問題到核准設計」兩個階段：六個階段、標了三份 skill、蓋四個階段，「每個階段一份」我數不出來。
  R15 「只有指示不同」的「指示」前面用來指 system prompt（註表 1 列 3「最前面固定的指示」），這裡應該是指 skill 和 hook 放進去的規則；兩個是不是同一個東西要自己判斷。

BLOCK [#i1 ¶6]
  我讀到的：裝了 skill，model 只看到每個 skill 的一行 description，可能完全不載入；Superpowers 用 SessionStart hook 跑一支腳本，把 using-superpowers 這份 skill 的全文包成 JSON，Claude Code 把 additionalContext 的字串放進 context，內容是「動手前先查有沒有 skill 用得上」。
  靠：後面的單位
  R3 「/clear」「startup」第一次出現，沒解釋；要到圖 5 才知道 /clear 是清空對話、startup 是開新 session。
  R13 小標說「startup、/clear、compaction 之後都重新注入」，可是為什麼這三個時機之後規則會不在，這個單位沒寫，是圖 5 的內容才說（/clear 把規則清掉、compaction 把原文換成摘要）。
  R18 一段裡第一次出現的名詞有 SessionStart hook、startup、/clear、using-superpowers、additionalContext、注入，六個。
  R15 「注入」是新詞，指的應該是導讀說的「放一條規則」、這段後面說的「放進 context」；文章沒接。

BLOCK [#i1 ¶7]
  我讀到的：compaction 之後，Claude Code 只把每份用過的 skill 的前 5,000 token 放回 context，後段的指示會消失；只有 using-superpowers 有 hook 補回全文。Superpowers 的 subagent-driven-development 這份 skill 就掉過一條「最多修五輪」。
  靠：我自己的知識
  R2 「最多修五輪」：修什麼、一輪是什麼（review 後改一次？測試失敗重試一次？）沒說；圖 6 的「同一個 task 修了 18 輪」也沒說。我只能猜是某種修正迴圈的上限。

BLOCK [#i1 ¶9]
  我讀到的：到 2026-12-10 為止最新版是 v7.0.2，repo 有 15 個 skill，前面講的機制沒變，v7.0.0 之後主要改 brainstorming 怎麼問問題。
  靠：照位置對齊
  R12 括號裡的「2026-11-03」沒有標籤，要自己猜是 v7.0.2 的發布日；和前面的 2026-12-10（查的日期？）並列，兩個日期各量什麼都沒寫。
  R2 「上面的機制沒變」：和哪一版比沒變？前面 code 都標 v7.0.2，圖 6 引 v7.0.1，沒有更早的版本可以對。

BLOCK [#i1 ¶10]
  我讀到的：plugin 就是作者的整個 repo；裝的時候選 scope（user／project／local）決定誰有；project scope 只 commit 一行啟用紀錄，檔案不在專案裡，所以隊友要各自再裝。
  靠：後面的單位
  R10 「身分證」是比喻，沒說 plugin.json 裡寫什麼、「只是」是相對於什麼；要到註 n-plugin ¶1 才知道是寫名字和版本的 manifest。
  R16 小標是「怎麼裝」，這個單位裡沒有任何一行裝的指令或步驟，只有 scope 怎麼選；主張的「怎麼裝」我對不到內容。

BLOCK [#i1 註 n-plugin 表1 列5 ‹沒有 plugin，自己搬›]
  我讀到的：自己搬的話，你自己的 brainstorming skill 會和它的同名。
  靠：這個單位加前文
  R4 欄名是「自己搬」（做法），上面四列都是你要做的動作，這格只寫「同名」這個狀態，沒說同名之後會怎樣（哪一份生效？蓋掉？）或你得怎麼處理。

BLOCK [#i1 註 n-plugin 表2 列2 ‹誰有›]
  我讀到的：project scope 之下，這個 repo 的每個協作者都有這個 plugin。
  靠：這個單位加前文，和前文對不上
  R1 「每個協作者都有」和 ¶10「隊友 clone 之後要各自再裝一次」、code2 註解「隊友 clone 後要各自再跑一次」讀起來相反。「有」是指拿到那行啟用紀錄，還是指 plugin 能用，兩種讀法；註 ¶5「誰讀得到那個檔，誰就有這個 plugin」把人推向後一種。

BLOCK [#i1 註 n-plugin ¶8]
  我讀到的：plugin 可以附一份 settings.json，但 Claude Code 只認裡面 agent、subagentStatusLine 兩個 key，其他忽略；Caveman 想改 API 位址時會卡在這裡。
  靠：我自己的知識
  R1 「Plugin 改不了你的 settings.json」和 code3（裝了之後你的 .claude/settings.json 多了 enabledPlugins）讀起來衝突；我得自己判斷這句是說「plugin 附的設定大多不被採用」，不是「你的檔不會被動到」。
  R3 「agent」「subagentStatusLine」兩個 key 第一次出現，沒說各管什麼；而且「agent」和全文一直在用的 agent 同字。

NIT [#i1 註 n-l03 標題]
  我讀到的：這個收合註列出這一堂會用到、別堂講過的詞。
  靠：這個單位加前文
  R7 標題列了十個詞，底下的表有十五列（Admission、CLAUDE.md、權限規則、skill 的 description、lock file 不在標題裡）；「周圍的系統」「m ÷ r」光看標題不知道是哪一類東西。

NIT [#i1 註 n-l03 表1 列4 ‹在哪裡›]
  我讀到的：prefix cache 在 How Claude Code Works 和 Cost & Prefix Cache 兩堂講過。
  靠：這個單位加前文
  R7 註 ¶1 說這些詞來自四堂（How Claude Code Works、Extending Claude Code、Multi-agent Workflows、Context Management），這格冒出第五堂「Cost & Prefix Cache」；〈三種 token〉是哪三種，一句話那格只講了 cache read、cache write 兩個名字。

NIT [#i1 註 n-plugin ¶5]
  我讀到的：scope 決定啟用紀錄寫進哪個 settings.json，讀得到那個檔的人就有這個 plugin。
  靠：這個單位加前文
  R7 「裝的時候要選 scope」接到下面表 2 列 1 的「（預設）」：有預設就不是一定要選，兩處接不太上。

NIT [#i1 註 n-plugin ¶9]
  我讀到的：你自己的 hook 寫在 settings.json，格式和 plugin 的 hooks.json 一樣，會和 plugin 的 hook 合併、平行跑；例子是自己掛一支 SessionStart 腳本，把 .claude/WORKFLOW.md 放進 additionalContext。
  靠：這個單位加前文
  R7 前面 ¶5–¶8 都在講 plugin 的 scope 和檔案位置，這裡換成「你自己寫 hook」沒有過渡；「兩邊的 hook」要回頭想才知道是你的和 plugin 的。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i1 ¶6] 一段裡六個新名詞，而且「為什麼三個時機之後都要重新注入」這個小標的重點要等圖 5 才讀得到。
2. [#i1 註 n-l03 表1 列12 ‹一句話›] 主張（計畫寫成 script 或 ticket）和例子（lock file 認領）對不起來，lock file 怎麼認領也沒寫。
3. [#i1 註 n-plugin 表2 列2 ‹誰有›] 「每個協作者都有」和「隊友要各自再裝一次」並存，「有」到底指什麼要自己拼。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i1 註 n-l03 ¶1]「這一堂接在〈Multi-agent Workflows〉後面，用的機制承接 Extending Claude Code。」：正文 ¶1 剛說過同一件事，刪掉後下一句「下面幾個詞是……講過的」照樣接得上。
- [#i1 ¶4]「它是一個規範開發流程的 plugin」：¶2 已寫「Superpowers（規範開發流程）」，刪掉後還是知道它不換 model、不加 tool、只用 skill 和 hook。
- [#i1 註 n-plugin ¶1]「Plugin 是整個 repo 資料夾」這半句：¶10 剛寫「plugin 是作者的整個 repo」，留下「不是最上面那個 .claude-plugin/」的對比就夠。
- [#i1 註 n-plugin ¶5]「裝的時候要選 scope。」：¶10 已有「裝的時候選 scope，它決定誰有這個 plugin」，刪掉後第二句把主詞換成 scope 就接得上，沒有少知道一件事。
- [#i1 ¶2]「表裡的 harness 是 agent 裡 model 以外的那一層程式，Claude Code、Codex 都是。」：對展開過〈前情〉的讀者是註表 1 列 1 的重複；沒展開的讀者才需要它。
