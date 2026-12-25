# 可讀性審查：l02b.html　2026-12-25　審了 1 章 6 個單位
BLOCK 3　NIT 0

BLOCK [#i4 ¶5]
  我讀到的：Claude Code 要先用 claude mcp add 登記 MCP server；--scope 有三種：local（只有我、只在這個專案）、user（只有我、所有專案）、project（寫進 repo 的 .mcp.json，全隊共用）；.mcp.json 會進 git，所以不能把 API key 直接寫在裡面。
  靠：後面的單位（code2 的 --env AIRTABLE_API_KEY、code3 的 env 欄位）
  R15 「API key」在這裡第一次出現。前面圖2 講的是 server「帶著憑證」呼叫 GitHub API，我得自己判斷 API key 就是那個憑證；沒有一句把兩個詞接起來。
  R13 這一段只說登記時用 --scope 決定誰用得到，沒說登記的內容裡會帶著給 server 的 key。「所以裡面不能直接寫 API key」的前提（.mcp.json 裡本來會出現 key）要看到後面 code2、code3 才知道。

BLOCK [#i4 註 n-mcp-detail 表1 列2 ‹元件›]
  我讀到的：Resources 是 server 提供的、可以讀的資料，例子是一個 issue，或一份資料庫的 schema。
  靠：我自己的知識（資料庫的 schema 指表格結構）
  R3 「schema」在 [#i4 ¶6] 才剛定義成「一個 tool 的完整定義，寫著它做什麼、每個參數的格式」。這裡的「資料庫的 schema」是另一個意思，文章沒說；照前面的定義讀會讀成「資料庫的 tool 定義」。我是靠自己知道資料庫 schema 是什麼才讀對的。

BLOCK [#i4 註 n-mcp-detail ¶11]
  我讀到的：新規格下 client 和 server 之間不留連線狀態，也不做 initialize 握手，版本與能力改成每個請求自己帶，所以哪一台 server instance 都能處理，可以放在一般的 load balancer 後面。
  靠：我自己的知識（狀態留在某一台，後面的請求就得回同一台）
  R3 「initialize 握手」第一次出現，沒說它原本是做什麼的。我是從後半句「每個請求自己帶版本與能力」反推：握手大概是連線一開始交換版本與能力。
  R10 「能力」被當成一個術語用（和版本並列、由請求帶著），沒說是誰的能力、指什麼。
  R9 「所以任何一台 instance 都能處理」少一步：文章沒寫舊規格下握手的結果留在哪裡、為什麼之後的請求只能回同一台。「instance」指 server 的多台副本也是我自己補的。
  R2 「連線狀態」指的是什麼狀態沒說（握手交換到的東西？還是別的？）。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i4 註 n-mcp-detail ¶11] 一句裡有連線狀態、initialize 握手、版本與能力、instance、load balancer，前三個都沒解釋，「所以」前面的那一步要自己補。
2. [#i4 ¶5] 三種 scope 讀得出來，但最後一句突然講 API key，要到後面兩段 code 才知道登記時會帶 key。
3. [#i4 註 n-mcp-detail 表1 列2 ‹元件›] 「schema」和 ¶6 剛定義的 schema 同字不同義。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i4 ¶4]「下圖是一次呼叫依序經過的地方：」：圖2 的圖說第一句就是「一次 MCP 呼叫經過哪些地方？」，刪掉之後我還是知道下面那張圖在畫什麼。
