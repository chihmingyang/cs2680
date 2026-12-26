# 可讀性審查：l02b.html（接縫 r2，只審 ★）　2026-12-26　審了 2 章 6 個單位
BLOCK 0　NIT 1

NIT [#i5 圖2 說明]
  我讀到的：圖的內容依 2026-12 的官方文件、畫法是本文的。Plugin 還有三樣沒畫進圖：subagent（定義檔和 skill 一樣是給 model 讀的文字，它發的 tool call 一樣要過權限規則）、LSP server 與 mod（這兩樣和 hook 一樣在 sandbox 外面跑）。
  靠：這個單位加前文（subagent 的定義檔在〈前情〉與圖1，LSP server 在圖1，mod 在 ¶6）
  R8 圖裡 hook 與 MCP server 那兩條深紅線標的是「不經過權限規則和 sandbox」，圖說講 LSP server、mod 時只寫「在 sandbox 外面跑」。同一句的前半特別寫了 subagent「照樣過權限規則」，所以讀到後半我會停下來想 LSP server、mod 過不過權限規則；要靠「和 hook 一樣」回圖上對 hook 那條線，才補得出「兩道都不經過」。

通過（★ 單位，各一行重述）：

通過 [#i4 註 n-mcp-detail ¶10]
  我讀到的：MCP server 用下面的 claude mcp add 登記，--scope 決定誰用得到：local（預設）只有你、只在這個專案；user 只有你、但所有專案；project 寫進 repo 的 .mcp.json、全隊共用。另外，用 claude.ai 的帳號登入 Claude Code 時，你在 claude.ai 接過的服務（那邊叫 connector）會自動帶進來，不必再登記。
  靠：這個單位加前文（--scope project 與 .mcp.json 在本章 ¶5 講過；三種 scope 和下面 code 的註解對得上）

通過 [#i4 註 n-mcp-detail code2 說明]
  我讀到的：下面是在 terminal 加兩種 MCP server 的指令（code 裡是本機的 stdio server 和遠端的 HTTP server），指令依 2026-12 的官方文件。
  靠：這個單位加前文（「兩種」在 code 裡數得到兩個；「加」就是 ¶10 說的「用下面的指令登記」）

通過 [#i5 圖2 內容]
  我讀到的：兩條路的邊界圖。Model 發的 tool call 先過權限規則，其中的 shell 指令再過 sandbox（要自己打開），才到你的機器。Plugin 帶來的三樣：skill 的文字進 model 的 context，裡面藏的指令 model 可能照做；MCP server 的 tool 被呼叫那一下要過權限規則，但 server 這支程式自己做的事直接到你的機器，不經過權限規則和 sandbox；hook 的腳本事件一到就跑，也直接到你的機器。到你機器上的都用你的使用者權限執行。
  靠：這個單位加前文（¶7 說三樣各走哪一條路，圖裡三樣都指得出來走哪一條）

通過 [#i5 註 n-plugin ¶8]
  我讀到的：Install 寫進你的 settings.json 的只有上面那段 code 的兩個 key：啟用紀錄，和官方以外的 marketplace 的來源。例外是 plugin 自己可以附一項 agent 設定，啟用之後主 agent 會換成 plugin 指定的 subagent，照那個 subagent 的 Markdown 檔寫的指示、tool 限制和 model 跑。這項設定已經 deprecated 但仍有效，啟動時和 claude plugin list 都會警告，看到警告就知道主 agent 被換了；出處是 2026-12 的官方 changelog，現行文件沒寫它放在 plugin 的哪個檔。
  靠：這個單位加前文（「上面那段 code」對到 settings.json 那一段的 enabledPlugins 與 extraKnownMarketplaces；主 agent、subagent 的 Markdown 檔在〈前情〉）

通過 [#i5 註 n-plugin ¶9]
  我讀到的：這個查閱除了上一段（出自 changelog）以外的內容，出處是 2026-12 的官方文件 plugins/install 與 plugins/loading 兩頁。
  靠：這個單位加前文（「其餘」是對著上一段括號裡的 changelog 說的）

最難讀的三處（即使都過也要列，依難度排）：
1. [#i5 註 n-plugin ¶8] 「例外」是哪一句的例外，我讀了兩次。開頭說「安裝只寫兩樣進你的設定」，第一次我把例外讀成「還會多寫第三樣進 settings.json」；讀到句尾括號「沒有寫它放在 plugin 的哪個檔」，才改讀成「它放在 plugin 裡、不寫進你的設定，但啟用後會換掉你的主 agent」。另外「上面那段 code」和這一段中間隔了兩段，這個查閱裡有三段 code，要回頭找是 settings.json 那一段。
2. [#i5 圖2 說明] 一行裡交代三樣沒畫的東西，一樣比 skill、兩樣比 hook，其中 LSP server、mod 過不過權限規則要回圖上對（見上面的 NIT）。
3. [#i4 註 n-mcp-detail ¶10] 三種 scope 講完，直接接 claude.ai 的 connector，中間沒有過渡；「接過的服務」是不是就是 MCP server，要靠最後的「不必再登記」推回去。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i5 註 n-plugin ¶8]「安裝只寫兩樣進你的設定，例外是 plugin 的 agent 設定。」：它是這一項開頭的標籤，後面兩句（「Install 寫進你的 settings.json 的只有……」「例外是 plugin 可以附一項 agent 設定……」）把同一件事完整講了一次；拿掉後下一句照樣接得上，我知道的一樣多。
