# l02b 補 red_missing 一處（4.2）之後重審 #i4　2026-12-25

標記：fix＝照改；strict＝沿用今天整頁重審的判斷或審查太嚴、不改；剩＝兩輪後仍是 BLOCK、沒修。第二輪之後的修改沒有再審。沒有加減段落、表、圖。

## 補的句子
- 4.2（#i4 ¶4）：小標後面接「對 model 來說，MCP tool 只是 tool 清單多一項，提議時用的也是和內建 tool 同一種 tool_use 格式；MCP 這個協定只負責把呼叫送到 server，要不要呼叫仍由 model 決定。」對回同一節的圖（步驟 ① 與 ②）和原本的圖說。圖說縮成「一次 MCP 呼叫經過哪些地方？MCP tool 的名稱像 mcp__github__create_issue。」紅字標第一句。兩輪都通過；第一輪後加的引句「下圖是…」第二輪列為可刪，刪了。

## 第一輪：BLOCK 3、NIT 2
- #i4 ¶5（「下面第二段」指不出）　fix：改「寫法在下面的 .mcp.json 那一段」。
- #i4 ¶6（ToolSearch 沒解釋、「放進來」）　fix：補「（Claude Code 內建的一個 tool，用來載入還沒載入的 schema）」（How Claude Code Works 的 tools 清單）；「放進來」改「放進 context」。第二輪通過。
- #i4 註 n-mcp-detail 表1 列2（schema 兩個意思）　見第二輪。
- NIT 兩條　不改。

## 第二輪：BLOCK 3
- #i4 ¶5（API key 突然出現）　fix：改「server 要用的 API key 不能直接寫在裡面」。
- #i4 註 n-mcp-detail 表1 列2　fix：不用 schema 這個詞，改「一張資料表的欄位定義」。
- #i4 註 n-mcp-detail ¶11（第一輪最難讀第 2 處，第二輪 BLOCK）　fix：補「（連線一開始，兩邊先交換版本與各自支援的能力）」。「instance 為什麼都能處理」沒有再補。
