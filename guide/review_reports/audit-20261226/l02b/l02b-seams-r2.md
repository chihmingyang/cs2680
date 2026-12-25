# 可讀性審查（第二輪）：l02b.html（接縫）　2026-12-26　審了 2 章 21 個單位
BLOCK 3　NIT 1

BLOCK [#i4 註 n-mcp-detail ¶10]
  我讀到的：MCP server 用下面的指令登記，--scope 三種決定誰用得到（local 是預設，只有你、只在這個專案；user 只有你、所有專案；project 寫進 repo 的 .mcp.json，全隊共用）；在 claude.ai 接過的服務會自動出現，不用登記。
  靠：這個單位加前文；最後一句靠我自己的知識
  R3 「claude.ai」還是沒有解釋（第一輪標過）：它是什麼、和 Claude Code 是不是同一個帳號，審查包裡沒有。所以「接過的服務會自動帶進來」我只能照字面重述，說不出為什麼會帶進來。順序改過之後，第一輪的 R7 過了。

BLOCK [#i5 註 n-plugin ¶1]
  我讀到的：plugin 是整個 repo 資料夾，裡面的 .claude-plugin/ 只放 manifest（plugin.json，寫名稱和版本）；skill、hook 放在根目錄的固定位置，Claude Code 認得，所以 manifest 不必列檔案，不照位置放的才要寫進去；這個查閱的例子取自另一堂拆開的三個 plugin，下面是 Superpowers 的 manifest。
  靠：這個單位加前文
  R18 第一輪的 R2、R3、R16 都過了。剩下這一段第一次出現的專有名字還有四個（Plugin Case Studies、Superpowers、mattpocock/skills、Caveman），另外還有拿來比的 npm package.json。這一段真正用到的只有 Superpowers；另外兩個 plugin 的名字要到後面的安裝指令才用到。

BLOCK [#i5 註 n-plugin ¶8]
  我讀到的：安裝只會在你的 settings.json 寫啟用紀錄和官方以外 marketplace 的來源，不動別的設定；plugin 自帶的 settings.json，Claude Code 只採用 agent 這個 key，其他的（例如 Claude Code 要連的 API 位址）都忽略。
  靠：這個單位加前文
  R3 「agent 這一個 key」還是沒說它設定什麼（第一輪標過）。第一句說安裝不會改別的設定，可是 plugin 自帶的 settings.json 有一個 key 會生效；我說不出這個 key 讓 plugin 改到什麼。第一輪的 R1 和「API 位址」過了。

NIT [#i5 ¶7]
  我讀到的：前面說過 plugin 的 hook 和 MCP server 用你的使用者身分執行，官方文件也直說 plugin 能在你的機器上跑任意程式；skill、MCP server、hook 三樣走的路，差在有沒有經過權限規則和 sandbox，這個分界就叫信任邊界。
  靠：這個單位加前文
  R8 段落最後說「這條線就是信任邊界：」，接著就是圖。圖裡叫「線」的是兩條直接到機器的深紅線（路徑），沒有一條標成邊界的線；「這條線」在圖上對不到標籤。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i5 ¶6] 兩種環境（個人、公司管的）乘上兩道擋的機制（hook 擋下的、deny 規則拒絕的），加上「核准一部分」沒說是哪一部分；Team、Enterprise 帳號只能從上下文猜是公司方案。
2. [#i5 註 n-plugin ¶1] 一段裡四個沒見過的專有名字，只有一個在這一段用到。
3. [#i5 註 n-plugin ¶8] 「agent 這一個 key」是這一段唯一的例外，卻是唯一沒解釋的東西。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i5 ¶5]「裝之前看它帶來什麼，」（最後一句的前半）：¶14 再說一次「裝之前先列出它帶了什麼」，而且附了指令；拿掉這半句，後半「不用的 plugin 就關掉」還接得上前面的常駐成本。
