# 可讀性審查：l03b.html（接縫）　2026-12-26　審了 4 章 64 個單位
BLOCK 11　NIT 5
（BLOCK 裡 1 個、NIT 裡 1 個是沒有 ★ 的單位，照「前面的內容被刪掉而讀不懂」的例外標，定位後面有註明）

BLOCK [#i1 標題]
  我讀到的：這一章講怎麼保證 agent 真的照流程走：一種是 hook 把規則放進去，一種是人自己打指令。
  靠：後面的單位
  R3 「hook」在審查包到這裡沒出現過：導讀只說 plugin 裡有「在你電腦上執行的程式」，沒有叫它 hook，要到〈前情〉列 8 才有一句話。「注入」要到 ¶5「放進 context（下面叫注入）」才定義，標題沒說注入到哪裡。
  R13 少了〈前情〉列 8 和 ¶5，「hook 注入規則」這半句我只能照字面猜。

BLOCK [#i1 註 n-l03 標題]
  我讀到的：這個收合註列出這一堂會用到、別堂已經講過的詞。
  靠：這個單位加前文；對不上的地方是讀到審查包最後才確定的
  R16 主張是「這一堂用到的詞」（下一句也說「這一堂直接用」）。標題點名的 worktree、m ÷ r，還有表裡的「計畫不在對話裡、lock file」，在審查包後面一次都沒出現（列 14、15、18）；列 16 的 Define、Control、Verify 三個詞也沒再用，¶20 只用到「周圍的系統」。我讀完〈前情〉一直在等這幾個詞。
  R7 導讀 ¶6 說這堂假設讀過三堂（How Claude Code Works、Extending Claude Code、Multi-agent Workflows），這裡列的是四堂，多了 Context Management；看不出第四堂算不算要先讀。

BLOCK [#i1 註 n-l03 表1 列9 ‹一句話›]
  我讀到的：MCP server 是另外執行的一支程式，替 agent 多加幾個 tool；model 呼叫那些 tool 的時候才有東西被執行。
  靠：這個單位加前文
  R3 這一列的詞是「MCP、MCP server」，一句話只解釋了 MCP server，「MCP」本身是什麼沒說。後面「skill、hook、MCP 都用上」「沒有 hook、MCP」「想給 model 新能力用 MCP」都單獨用 MCP，我得自己把它當成「MCP server 這種機制」。
  R2 「才執行」的主詞指不出來：前半句說 server 是「另外跑的一支程式」（已經在跑），後半句說「呼叫它提供的 tool 時才執行」，是 server 這時才跑，還是它提供的那個 tool 這時才跑？

BLOCK [#i1 ¶2]
  我讀到的：skill 和 hook 差在誰觸發（skill 等 model 決定或等你打指令，hook 一定跑）；接下來看三個 plugin：本章的 Superpowers 和 mattpocock/skills、第 2 章的 Caveman，三個的差別都從誰觸發來。
  靠：後面的單位（#recap ¶4、¶5）
  R15 導讀說同事推薦「兩個 plugin」（一個先問清楚、先寫計畫，一個讓回答短一大半），這裡變成「三個真實的 plugin」，換成 Superpowers（規範開發流程）、mattpocock/skills、Caveman（專門省 token）三個名字，沒有一句話說哪兩個是同事推薦的。mattpocock/skills 的 grilling（¶10）也是「先問清楚」，所以我分不出「先問清楚、先寫計畫」那個是 Superpowers 還是它；要到 #recap 才寫「第一個 plugin（Superpowers）」「第二個 plugin（Caveman）」。
  R3 「token」第一次當術語用（專門省 token）。審查包從頭到尾沒有一句話說 token 是什麼，〈前情〉也沒有這一列；導讀只說「回答短一大半…省錢」。
  R2 「先把 Extending Claude Code 的機制對齊」：對齊什麼、跟什麼對齊，指不出來。

BLOCK [#i1 ¶3]
  我讀到的：Superpowers 不換 model、不加 tool，只用 skill 和 hook 改 agent 做事的順序；做法是流程的每個階段各有一份 skill，skill 裡指名下一份。
  靠：只靠主張、例子對不上
  R16 小標說「每階段一份」。圖 1 有六個階段，圖說寫「釐清問題到核准設計同屬 brainstorming 這一份」，也就是兩個階段共用一份；圖上只標三份，「review 與驗證」「收尾或整合 branch」這兩個階段是哪一份沒有標。我數不出「每階段一份」。

BLOCK [#i1 圖7 說明]
  我讀到的：寫不出完整的一句，卡在「ask-matt」；只知道這張圖是照某個東西的主線重新畫的。
  靠：這個單位加前文（前文沒有幫上忙）
  R3 「ask-matt」在審查包裡只出現這一次，不知道是一個 skill、一份文件還是一個網站。

BLOCK [#i1 圖7 內容]
  我讀到的：mattpocock/skills 的主線是你依序打五個指令（/grill-with-docs、/to-spec、/to-tickets、/implement-spec、/retro），彼此不自動接，要你看過結果再打下一個；每一步底下載入 model-invoked skill 或留下東西（一個當 spec 的 issue、N 張寫了 blocked by 的 ticket、lint 規則），這些存在 issue tracker，/clear 之後還在。
  靠：我自己的知識（有三個名字是猜的）
  R3 「domain-modeling」「implementer」第一次出現，沒有解釋：domain-modeling 是不是 ¶11 那份 GLOSSARY.md 的 skill、implementer 是一個 subagent 還是一個 skill，文章沒說，我是猜的。
  R15 前面當例子的是 /grill-me（表 1、code3），主線第一步卻是 /grill-with-docs。兩個是不是同一個 skill、差在哪，沒有一句話接起來；我是從「grill-me 的全文只載入 grilling，這裡多一個 domain-modeling」自己判斷它們不同。

BLOCK [#i2 圖2 說明]（沒有 ★，照例外標）
  我讀到的：圖裡 hook 那一列講的是 Claude Code 的 hook 一般改得到哪裡，不是 Caveman 自己的 hook；MCP 那一列講的是 Caveman 的一個壓縮用的 tool。
  靠：這個單位加前文（字面寫得出來，兩個名字對不到東西）
  R3 「Caveman 的壓縮 tool」在審查包裡找不到是哪一個：唯一有名字的 Caveman MCP tool 是後面 ¶8 的 caveman_retrieve，它是取回原文，不是壓縮。「Caveman 自己的 hook 不壓 tool 結果」，那它做什麼，整份審查包都沒說；查閱 ¶2 只寫「指令、hook、MCP tool 的清單在 repo 的 README」。看起來像原本有一份清單，搬走之後這裡指不到。

BLOCK [#i2 註 n-caveman ¶1]
  我讀到的：Caveman 有兩種裝法：只要 skill 和 hook，用兩個 claude plugin 指令；要連 proxy，跑它的 CLI，它把 API 位址這些 env 寫進設定，之後打 claude 就經過 proxy。因為 plugin 不能替你改設定，proxy 的位址只能靠 CLI 寫。
  靠：這個單位加前文；三個 CLI 指令的關係是我自己排的
  R18 一段裡第一次出現五個指令（claude plugin marketplace add、claude plugin install、npx @caveman-ai/cli@latest、caveman claude、caveman enable claude），再加一個「下面的 env」。我要自己排：哪兩個是 plugin 那條路、哪三個是 CLI 那條路、三個 CLI 指令是先後還是互相替代。
  R2 「也可以用 caveman claude 直接透過它啟動」：「它」是 CLI 還是 proxy？這是代替「跑一次 npx 寫設定」，還是代替「之後平常打 claude」？「之後單獨跑 caveman enable claude」是什麼情況下會單獨跑，也沒說。

BLOCK [#i3 標題]
  我讀到的：第 3 章講裝 plugin 之前要看的兩件事，一件叫信任邊界，一件是換 harness 的成本。
  靠：照位置對齊（標題的前半對 ¶1 的「第一件」）
  R10 「信任邊界」被當成一類東西的名字，卻沒有一句話說它指什麼（誰信任誰、邊界畫在哪）。它前面只在 #i2 ¶11 的節名〈Plugin 的信任邊界〉裡出現過。¶1 寫的是「它帶來的程式在你的機器上能做什麼」，沒有說這就是信任邊界；我是照「第一件、第二件」的順序對回標題的。

BLOCK [#i3 ¶1]
  我讀到的：裝 plugin 之前看兩件事：一是它帶來的 hook 和 MCP server 用你的使用者權限跑，沒有權限規則和 sandbox 擋，所以要自己先讀過；二是它把你綁在一個 harness 上多緊。
  靠：這個單位加前文
  R1 「MCP server…不經過權限規則」有兩種讀法，其中一種和〈前情〉對不起來。列 9 說 MCP 的 tool 是「model 呼叫」時才執行，列 11 說權限規則管的就是「model 發出的 tool call」；照這兩列，MCP 的 tool call 應該經過權限規則。這裡是說 model 呼叫 MCP tool 不會被權限規則攔，還是說 server 這支程式自己做什麼不受管？Hook 沒有這個問題（它由 harness 直接執行，不是 model 的 tool call）。
  R14 權限規則、sandbox、hook、MCP server 都是第 1 章〈前情〉的詞，這裡沒有標在哪裡；直接跳進這章的人不知道去哪裡查。

NIT [#i1 ¶1]
  我讀到的：別堂講多個 agent，這一堂回到一個 agent，講不動 model、只靠 skill、hook、MCP、plugin 改變 agent 做事的方式；多個 agent 會把同一套做法的毛病乘上去，所以先在一個 agent 上調好。
  靠：這個單位加前文
  R14 這一段講的是「這一堂」做什麼，不是這一章要回答什麼：標題的「流程」「保證」在這一段都沒出現，直接跳進第 1 章的人看不出這章問的是「誰保證流程被走」。

NIT [#i1 註 n-adr 標題]（沒有 ★，照例外標）
  我讀到的：這個收合註解釋這套 skill 借用的四個名詞：ADR、ubiquitous language、tracer bullet、seam。
  靠：這個單位加前文
  R7 四個名詞裡，ubiquitous language（¶11）和 seam（¶21）正文有用到；ADR 和 tracer bullet 在審查包其他地方一次都沒出現，前後的單位（code3、¶16）也接不上。看起來像原本用到它們的段落搬走了。

NIT [#i2 ¶1]
  我讀到的：上一章改 agent 做事的順序，這一章改 token 的進出。Caveman 是專門省 token 的 plugin，skill、hook、MCP 都用，還多一個站在 harness 和 model provider 中間的本機 proxy；它要解決 log、diff、tool 輸出塞滿 context 的問題，做法是 proxy 在 request 送出前把這種輸出壓短（下面的例子是 786 行 npm test 輸出變成一行摘要）。
  靠：這個單位加前文
  R14 skill、hook、MCP、harness、context 都是第 1 章〈前情〉的詞，這裡沒有標在第 1 章；直接跳進這章的人不知道去哪裡查。

NIT [#i3 ¶2]
  我讀到的：換 harness 的成本看用到幾種機制，用得越多要重接的越多；四種機制各有用途：改 model 的行為用 skill，保證某件事一定發生用 hook，給 model 新能力用 MCP，改整個 request 用 proxy。
  靠：這個單位加前文（#i1 ¶19「hook 的設定和輸出格式每個 harness 不一樣，換 harness 時要重接」）
  R7 小標講的是換 harness 的成本，正文那一句講的是四種機制各用來做什麼，兩句之間沒有接起來；「為什麼用得越多越要重接」要到下面的圖說才寫（hook 的設定、proxy 的接法每個 harness 不同）。

NIT [#recap ¶2]
  我讀到的：在 coding agent 裡，把回答寫短省不了多少錢。
  靠：這個單位加前文（第 2 章的帳單）
  R7 ¶1 先講「先問清楚、先寫計畫」的 plugin，再講「回答短」的 plugin，這一句卻先回答第二個，第一個的回答到 ¶4 才出現。同一個結論和同一個 8% 在 ¶5 又講一次（「動到的最多也就是那 8%」）。導讀 ¶5 問的是「怎麼排出一套做事的流程、裝之前要看什麼」，這一句答的是省錢，和那個問題也對不上。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i2 註 n-caveman ¶1] 一段五個指令，其中三個 CLI 指令是先後還是互相替代，要自己排。
2. [#i1 圖7 內容] 一張圖裡十幾個第一次出現的名字，domain-modeling、implementer、/grill-with-docs 沒有別處可以對。
3. [#i1 ¶2] 要同時把導讀的兩個 plugin 對到三個新名字、接住沒解釋的 token，再記住「誰觸發」這條軸。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i1 註 n-l03 ¶1]「下面幾個詞是 How Claude Code Works、Extending Claude Code、Multi-agent Workflows、Context Management 講過的，這一堂直接用：」：標題已經寫了「這一堂用到的」這四堂的詞，拿掉後我知道的一樣多。
- [#i1 ¶2]「先把 Extending Claude Code 的機制對齊，」：拿掉後「再看三個真實的 plugin 怎麼用」照樣接得上；「誰觸發」那一句本來就在後面。
- [#i1 ¶9]「mattpocock/skills 是 Matt Pocock（TypeScript 教學者）每天在用的一組 skill」：¶2 已經寫過「Matt Pocock 自己每天在用的一組 skill」，這裡新的只有「TypeScript 教學者」。
- [#i1 ¶18]「兩套做法並排：」：只安排閱讀；小標已經說了在比 hook 保證與人保證，下面的表頭就是兩套做法的名字。
- [#i2 註 n-caveman ¶3]「三處壓縮各由誰做：」：查閱的標題裡已經有一字不差的這一句，表的欄名「誰壓」也說了同一件事。
