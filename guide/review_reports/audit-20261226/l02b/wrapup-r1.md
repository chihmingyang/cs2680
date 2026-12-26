# 可讀性審查：l02b.html（接縫包，只審 ★）　2026-12-26　審了 2 章 6 個單位
BLOCK 1　NIT 3

BLOCK [#i5 註 n-plugin ¶8]
  我讀到的：安裝 plugin 只在你的 settings.json 寫兩樣東西（上面那段 code 的 enabledPlugins 啟用紀錄、extraKnownMarketplaces 非官方 marketplace 的來源），不動別的設定；但 plugin 自己可以附一份設定，其中現在會生效的只有 agent 這個 key，它讓啟用 plugin 之後的 session 改用某個 subagent 的 system prompt、tool 限制和 model；這個 key 已標成 deprecated 但還有效，啟動時和 claude plugin list 會警告。
  靠：前半（install 寫什麼）靠這個單位加前文，「上面那段 code」對得到 code3 的兩個 key；後半靠我自己的知識（system prompt 是什麼、subagent 的定義檔裡有哪些東西）。
  R3 「system prompt」在審查包裡第一次出現，沒有解釋（〈前情〉的表也沒有這個詞）。前文對 subagent 只說過「有自己的 context」「自訂一個 subagent 只要一個 Markdown 檔」，沒說過那個檔裡有 system prompt、tool 限制、model 三樣，所以「session 用的就是那個 subagent 的 system prompt、tool 限制和 model」到底換掉了什麼，我對不回前面讀過的東西。
  R15 「指定一個 subagent 當主對話」：〈前情〉給這個角色的名字是「主 agent」，而且 subagent 的定義是「主 agent 另外開的一個 agent」；這裡換成「主對話」，又說 subagent 去當它，我得自己判斷「主對話」指的是主 agent 那個位置。
  R2 「agent 這個 key」是哪一個檔案裡的 key，指不出來：只說「Plugin 也能自己附設定」，沒說附在哪。前面看過兩種有 key 的檔（plugin.json 這份 manifest、settings.json），〈Plugin 的目錄結構〉那張圖列的檔案裡也沒有「設定」這一項，兩種讀法都說得通。
  R7 第一句說「安裝不會替你改別的設定」，接著用「也能」帶出 plugin 附的設定會把整個 session 換成另一套 system prompt、tool、model。後半是前半的例外，卻用並列的口氣接，讀到一半分不出這一段是要我放心還是要我小心。

NIT [#i4 註 n-mcp-detail code2 說明]
  我讀到的：下面是在 terminal 下的指令，示範把兩種 MCP server 加進（登記到）Claude Code，code 裡標的是本機 server（stdio）和遠端 server（HTTP），寫法依 2026-12 的官方文件。
  靠：這個單位加它底下的 code（「兩種」是哪兩種，只有 code 的註解寫了）。
  R7 前一段 ¶10 剛說「--scope 決定誰用得到」、列了三個 scope，這裡接「兩種 MCP server」，換了一條軸（本機／遠端）卻沒有過渡；正文到這裡沒說過 server 分這兩種。Code 的第一條指令同時是「本機 server」又是「local scope」，兩個詞字面很近、意思不同（process 在哪裡跑／誰用得到），我停下來分了一次。

NIT [#i5 圖2 內容]
  我讀到的：Model 發出的 tool call 要先過權限規則、shell 指令再過 sandbox，才碰到你的機器；plugin 帶來的三樣裡，skill 只是進 model context 的文字，MCP server 的 tool 被呼叫那一下要過權限規則、但 server 這支程式自己做的事直接到機器，hook 腳本也直接到機器，到了機器都用你的使用者權限執行。
  靠：這個單位加前文（¶7 的「過不過權限規則和 sandbox」，〈前情〉的權限規則、sandbox、「用你的權限」）。
  R8 ¶7 和小標把這張圖要看的東西叫「信任邊界」（「過和不過之間的分界」），圖上的字只有「邊界圖」，沒有哪一條線或哪一塊標成信任邊界；我是自己把它對到「權限規則加 sandbox 這兩道關」。Skill 走哪一條路圖上也沒有直接寫，要把「文字進 model 的 context」和最上面「model 發出的 tool call 要先過權限規則」兩句接起來，才看得出它在「過」的那一邊。

NIT [#i5 註 n-plugin ¶9]
  我讀到的：上面的內容依 2026-12 的官方文件，括號裡是文件的兩頁（plugins/install、plugins/loading）。
  靠：這個單位加前文（它管到哪裡是我猜的）。
  R7 這句沒有主詞、獨立成一段，前一段 ¶8 的結尾才剛寫了另一個出處「（官方 changelog，2026-12）」。我分不出它管的是 ¶8、最後幾段（scope、覆蓋順序、檔案位置、install 寫什麼），還是整個查閱。

通過 [#i4 註 n-mcp-detail ¶10]
  我讀到的：登記 MCP server 用下面的指令，--scope 有三個值：local（預設）只有你、只在這個專案；user 只有你、所有專案；project 寫進 repo 的 .mcp.json、全隊共用。另外，用 claude.ai 的帳號登入 Claude Code 時，你在 claude.ai 接過的服務（那邊叫 connector）會自動帶進來，不用再登記。
  靠：這個單位加前文（「登記」「--scope project」「.mcp.json」在 #i4 ¶5 出現過；claude.ai、connector 在這一句裡當場解釋）。

通過 [#i5 圖2 說明]
  我讀到的：這張圖依 2026-12 的官方文件、畫法是本文的；plugin 帶來的東西有三樣沒畫：subagent 和 skill 一樣是給 model 讀的文字，它發的 tool call 一樣要過權限規則；LSP server 和 mod 則和 hook 一樣在 sandbox 外面跑。
  靠：這個單位加前文（subagent 是一個 Markdown 檔在〈前情〉，LSP server 在〈Plugin 的目錄結構〉的圖，mod 在 ¶6；「和 skill 一樣」「和 hook 一樣」對得回圖上的 skill 與 hook，三樣數得出來）。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i5 註 n-plugin ¶8] 一段裡裝了兩件事（install 寫進 settings.json 的東西、plugin 自己附的 agent key），後半靠 system prompt、subagent 定義檔的內容、「主對話」這些前面沒講過的東西才讀得下去。
2. [#i5 圖2 說明] 「subagent 和 skill 一樣是進 context 的文字」：前面把 subagent 定義成另一個 agent，這裡說它是文字，要自己換成「subagent 的定義檔」才通；而且緊鄰的圖裡有「plugin 帶來的三樣東西」，這裡又是另一組「沒畫的三樣」。
3. [#i5 圖2 內容] MCP server 這一樣東西走兩條路（它的 tool 被呼叫那一下過權限規則，server 自己做的事不過），要分清楚句子裡的「它的 tool」和「server 自己」。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i4 註 n-mcp-detail ¶10]「預設的 local 只給你自己、只在這個專案用；user 也只給你自己，但所有專案都用得到；project 寫進 repo 的 .mcp.json，全隊共用。」：緊接著的 code 註解把三個 scope 各用一行再講一次（誰用得到、存在哪裡），拿掉這半句我知道的一樣多。
- [#i5 註 n-plugin ¶8]「安裝不會替你改別的設定。」：下一句「Install 寫進你的 settings.json 的只有上面那段 code 的內容」說的是同一件事，而且更精確。

全部通過的單位照格式不必列；這次 ★ 只有 6 個，通過的 2 個也留了重述。
