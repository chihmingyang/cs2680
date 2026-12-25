# 可讀性審查：l02b.html（接縫）　2026-12-26　審了 3 章 63 個單位
BLOCK 9　NIT 4

BLOCK [#i4 註 n-mcp-detail ¶10]
  我讀到的：在 claude.ai 接過的服務，Claude Code 會自動有，不必登記；其他 server 要跑下面的指令登記，--scope 分三種：local（預設，只有你、只在這個專案）、user（只有你、所有專案）、project（寫進 repo 的 .mcp.json，全隊共用）。
  靠：這個單位加前文；「claude.ai」那半句靠我自己的知識
  R3 「claude.ai」第一次出現，沒說它是什麼、和 Claude Code 是什麼關係（同一個帳號？）；「在那裡接過的服務」是做了什麼、為什麼會「自動帶進來」，只能猜。
  R7 上一個單位是一次呼叫的三段 JSON，這裡直接從「claude.ai 接過的服務」這個例外開始，沒有一句說現在換講登記。

BLOCK [#i5 圖2 內容]
  我讀到的：model 發出的 tool call 要過權限規則、shell 指令還要過 sandbox 才到機器；plugin 帶來的 skill 文字進 context，MCP server 的 tool 被呼叫那一下過權限規則、但 server 這支程式自己做的事直接到機器，hook 腳本也直接到機器，到了機器都用你的使用者權限執行。
  靠：這個單位加前文
  R16 上一句的主張是「Plugin 帶來的東西各走哪一條路」，圖只畫「三樣」（skill、MCP server、hook）。本章 ¶1 說 plugin 裡放 skill、subagent、hook 和 MCP 設定，圖1 還有 LSP server；subagent 和 LSP server 不在這張圖裡，其中 LSP server 也是一支程式，我對不出它們走哪一條。

BLOCK [#i5 ¶11]
  我讀到的：裝之前，skill 的文字掃一遍（防 injection，也看 allowed-tools 預先放行了哪些 tool）；hook 設定指到的腳本、MCP 設定要啟動的 server 不過權限規則，bin/ 的執行檔由 model 用 shell 呼叫、權限規則只看得到指令；所以先列出 plugin 帶了什麼，hook、MCP 設定、執行檔三處自己讀，auto-update 之後再看一次。
  靠：這個單位加前文
  R18 一段裡要分清四樣東西（skill 文字、hook、MCP、bin/ 執行檔）各自過不過權限規則、各要做什麼（掃、讀、列），最後收成「三處」。上一張圖的「三樣」是 skill、MCP server、hook，這裡的「三處」是 hook、MCP 設定、執行檔，兩組三個不一樣，我得自己重排一次。
  R3 「bin/」第一次出現：圖1 的檔案清單和圖2 的三樣東西都沒有執行檔，這裡才出現，卻算進要讀的三處。「開頭的 allowed-tools」只有括號裡一句，沒說「開頭」是不是第 3 章說的 frontmatter。

BLOCK [#i5 註 n-plugin ¶1]
  我讀到的：plugin 是整個 repo 資料夾，.claude-plugin/ 只放 manifest（plugin.json，寫名稱和版本）；skill、hook、command 放在根目錄的固定位置，Claude Code 自己找得到，不照位置放的才要寫進 plugin.json；mattpocock/skills 在裡面列了每個 skill 的路徑，Caveman 把 hook 設定直接寫在裡面。
  靠：這個單位加前文；例子對不上
  R2 「不是最上面那個 .claude-plugin/」：哪裡的最上面？圖1 的檔案清單沒有 .claude-plugin/，前面只在一行 cat 指令裡出現過，沒有一棵樹可以指。
  R3 「command」這種元件第一次出現，圖1 沒有 commands/，沒說它是什麼。「Plugin Case Studies」第一次出現，沒說是另一堂。
  R16 「下面的例子取自…三個 plugin：」冒號後面講的是 mattpocock/skills 和 Caveman（不照位置放的兩種），可是下面的 code 是 Superpowers 的 plugin.json，裡面沒有路徑也沒有 hook 設定。「不照這些位置放的才要寫進 plugin.json」這一句，我找不到對應的 code；Superpowers 在這一段也沒說它是哪一種的例子。
  R18 這一段第一次出現的名詞有五個：command、Plugin Case Studies、Superpowers、mattpocock/skills、Caveman。

BLOCK [#i5 註 n-plugin ¶2]
  我讀到的：plugin 把 skill、hook 這些東西包成一包，可以整包裝、升版、移除；下表對照有沒有 plugin 的做法。
  靠：這個單位加前文
  R15 「零件」：本章前面都叫「元件」（¶1「能力來自裡面的元件」、¶2 小標「各種元件」），這裡換成「零件」，我得自己判斷是同一個東西。
  R7 上一個單位是 manifest 的欄位，這裡回頭講 plugin 的用處，而本章 ¶1 已經講過一次。

BLOCK [#i5 註 n-plugin 表1 列5 ‹沒有 plugin，自己搬›]
  我讀到的：你自己有一個叫 brainstorming 的 skill，和要裝的那個 plugin 裡的同名，沒有 plugin 時得自己改其中一個的名字。
  靠：後面的單位（同一列下一格的 superpowers:brainstorming）
  R2 「和它的同名」的「它」指不出來：表前那一句沒說這張表在裝哪一個 plugin。列1 的「15 個 skill」、列2 的「SessionStart hook」也是同一個沒說出來的主角。
  R13 要讀到下一格的 superpowers:brainstorming，才知道整張表講的是 Superpowers。

BLOCK [#i5 註 n-plugin 表2 列2 ‹誰有›]
  我讀到的：project scope 的 plugin，這個 repo 的每個協作者都有，但每個人要先自己裝過一次。
  靠：後面的單位（¶7）
  R13 表前那句說「誰讀得到那個檔，這個 plugin 就對誰啟用」，這一格卻說還要「各自裝過一次」。紀錄都隨 repo 發給全隊了，為什麼還要裝，要到後面 ¶7「檔案只有一份…在 ~/.claude/plugins/cache/」才對得起來。

BLOCK [#i5 註 n-plugin code3 說明]
  我讀到的：用 project scope 裝了 Superpowers 之後，repo 的 .claude/settings.json 長這樣。
  靠：只靠主張、例子對不上
  R16 說明說的是「裝了 Superpowers 之後」，code 裡除了 superpowers 的啟用紀錄，還有 caveman 的 extraKnownMarketplaces。上面的指令裡 Caveman 是 --scope local 裝的，照表2 該寫進 settings.local.json；我對不出這一段是哪一次安裝寫進這個檔的。

BLOCK [#i5 註 n-plugin ¶8]
  我讀到的：install 只會在你的 settings.json 寫啟用紀錄和官方以外 marketplace 的來源；plugin 自帶的 settings.json，Claude Code 只認 agent 這個 key，其他都忽略；Caveman 想改 API 位址會卡在這裡。
  靠：這個單位加前文
  R3 「agent 這一個 key」沒說它設定什麼；「API 位址」沒說是哪個 API 的位址、plugin 為什麼會想改它；最後一句的〈壓 input〉我沒讀過，補不上。
  R1 「Plugin 不能替你改設定」有兩種讀法。本章 ¶7 才說 plugin 的 hook 用你的使用者權限執行任意程式，前情也說你能改的檔案它都能改；那它的腳本改不改得了 settings.json？這一段的「不能」看起來只指 install 和自帶的 settings.json 這兩條路，但第一句沒有這樣限定。

NIT [#i5 ¶7]
  我讀到的：plugin 帶的 hook 和 MCP server 用你的使用者身分、在 sandbox 外執行，官方文件也直說 plugin 能在你的機器上跑任意程式；plugin 帶來的東西，差在過不過權限規則和 sandbox。
  靠：這個單位加前文
  R7 前兩段（¶5）已經說過「它的 hook 和 MCP server 也用你的權限執行」和「裝之前看它帶來什麼」。這一節從頭再講一次，沒有一句接回 ¶5，讀起來像第一次講。

NIT [#i5 ¶8]
  我讀到的：除了用你的權限執行程式，另外還有兩個風險。
  靠：這個單位加前文
  R7 「還有兩個風險」的第一個（skill 的文字藏指令，model 可能照做）上一張圖已經畫過，不是「權限以外、另外」的新東西。

NIT [#i5 註 n-plugin ¶4]
  我讀到的：manifest 資料夾的名字決定哪個 harness 讀它：Claude Code 讀 .claude-plugin/，Codex 先讀 .codex-plugin/；Superpowers 要支援好幾個 harness，所以放了好幾個這種資料夾，hook 各接一次，skills/ 共用一份。
  靠：這個單位加前文
  R7 上一段在講 marketplace，這裡跳回 ¶1 的 .claude-plugin/ 資料夾，中間隔了一張表和安裝指令，沒有過渡。

NIT [#i6 圖1 內容]
  我讀到的：選機制的流程，由上往下問：必須每次成立用 hook 或權限規則，缺連外部系統的 tool 用 MCP，大多數任務都要知道寫進 CLAUDE.md，只有碰到某些檔案才需要用有 paths 的 rule，都不是就做成 skill；另外一題是要給別的 repo 用就打包成 plugin。
  靠：這個單位加前文
  R8 圖說說「一個需求有兩個部分時，每個部分各問一次」，圖裡說「第一個答『是』的就是主要的機制」。「主要的」相對的是什麼，圖裡沒有。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i5 註 n-plugin ¶1] 一段裡五個沒見過的名字，「最上面那個」指不到東西，冒號後面舉的兩個例子和下面的 code 不是同一個 plugin。
2. [#i5 ¶11] 四樣東西各自過不過權限規則、各要做什麼擠在一段；bin/ 第一次出現；「三處」和上一張圖的「三樣」不是同一組。
3. [#i5 註 n-plugin ¶8] agent 這個 key、API 位址、〈壓 input〉三樣都沒解釋，第一句「不能替你改設定」又和本章「執行任意程式」對不起來。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i5 註 n-plugin ¶2]「Plugin 的用處是把 skill、hook 這些零件包成一個單位，整包安裝、升版、移除：」：本章 ¶1 已經說 plugin 是打包層、一個可以安裝的單位；下表的欄名（沒有 plugin，自己搬／有 plugin）和列名（裝、升版、不想用了）自己就說了這件事。
- [#i5 註 n-plugin ¶3]「Marketplace 是一份 plugin 目錄，列出可以裝哪些 plugin、各從哪裡下載」：圖1 的圖說和正文 ¶3 各說過一次；拿掉後，下一句「@ 後面就是 marketplace 的名字」還接得上。
- [#i5 ¶8]「權限以外，還有兩個風險：」：下面兩項各自的第一句（「Skill 的文字會進 context。」「你讀過的版本會被換掉。」）已經說了是什麼事，拿掉後接得上。
- [#i5 註 n-plugin ¶8]「Plugin Case Studies〈壓 input〉的 Caveman 要改 API 位址時會碰到這個限制。」：沒讀過那一堂的人從這句得不到東西；拿掉後我還是知道 plugin 自帶的 settings.json 只有 agent 一個 key 有效。
