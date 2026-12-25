# 可讀性審查：l02b.html　2026-12-25　審了 1 章 55 個單位
BLOCK 3　NIT 2

BLOCK [#i4 ¶5]
  我讀到的：MCP server 要先用 claude mcp add 登記，--scope 決定誰用得到（local 只有我和這個專案、user 是我的所有專案、project 寫進會進 git 的 .mcp.json 給全隊）；.mcp.json 不能直接寫 API key，寫法在「下面第二段」。
  靠：這個單位加前文
  R2 「下面第二段是寫法」指不出是哪一段，有三種讀法：第二個程式碼區塊（.mcp.json）、第一個程式碼區塊裡的第二段（「# 遠端 server」那段，它剛好也用 --scope project）、或往下數第二個段落。我是讀完兩個區塊才回頭判斷應該是 .mcp.json 那一塊。

BLOCK [#i4 ¶6]
  我讀到的：預設只有 tool 名稱和 server 的說明進 context，一個 tool 的完整定義（schema）要等 model 呼叫 ToolSearch 才載入，因為一個 server 幾十個 tool 的定義每圈重送太貴，和 skill 的 description／body 是同一招。
  靠：這個單位加前文
  R3 「ToolSearch」第一次出現，只寫「model 呼叫 ToolSearch」。文章沒說它是什麼（內建 tool？harness 的功能？）、model 拿什麼去找、找到之後 schema 怎麼進 context。小標寫「MCP tool search」，正文寫「ToolSearch」，兩個是不是同一個東西也要我自己判斷。
  R2 「放進來」沒寫放進哪裡，我是照前面幾章補成 context。

BLOCK [#i4 註 n-mcp-detail 表1 列2 ‹元件›]
  我讀到的：Resources 是 server 提供、可以讀的資料，例子是一個 issue 或「一份 schema」。
  靠：這個單位加前文
  R1 「一份 schema」有兩種讀法。同一章 ¶6 剛把 schema 定義成「一個 tool 的完整定義」，照那個定義，這裡變成「resource 是 tool 的定義」，和這張表把 Tools、Resources 分成兩種元件對不起來。另一種讀法是資料庫的 schema，但那是我自己的知識補的，文章沒說這裡換了意思。

NIT [#i4 ¶1]
  我讀到的：Skill 只是 context 裡的文字，碰不到 GitHub issue 或公司資料庫這類外部服務；MCP 是開放的標準協定，讓 agent 用同一種方式接上這些服務。
  靠：這個單位加前文
  R14 看得出這章要回答「agent 怎麼接外部服務」，但開頭用到的 Skill 沒標在第 3 章，直接跳進來的人不知道去哪裡找。

NIT [#i4 註 n-mcp-detail 圖1 說明]
  我讀到的：Gateway 把認證、政策、稽核集中在一層，代價是多一道信任邊界和一個單點故障。
  靠：這個單位加前文
  R8 圖說講的代價是兩個，圖裡「下方列出兩個代價」也是這兩個；但圖的內容另外寫了「後面的系統分不出是哪個使用者」「稽核 log 可能留下 secret」，這兩件看起來也是代價，圖說和圖下方的清單都沒算進去，我不確定它們算不算。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i4 ¶6] ToolSearch 沒說是什麼，「schema 用到才載入」的機制要自己拼：誰找、怎麼找、找到之後發生什麼。
2. [#i4 註 n-mcp-detail ¶11] 「initialize 握手」「版本與能力」都是第一次出現；要從「每個請求自己帶版本與能力」反推握手原本在交換什麼，才接得上「所以任何一台 instance 都能處理」。
3. [#i4 ¶5] 三個 scope 加上「下面第二段」的指向，要讀完後面兩個程式碼區塊才對得起來。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i4 圖2 滑桿]「⑥ Harness 把它當成 tool_result 接回 context，由 model 決定下一步。」（連續出現兩次的第二次）：第一次已經說了同一句，刪掉沒有少。
- [#i4 圖2 滑桿]「按播放或下一步。」：開頭已經寫「按播放，看一次 MCP tool call 依序經過哪裡」，而且播放鍵和下一步鍵就在旁邊。
