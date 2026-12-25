# 可讀性審查：l02.html　2026-12-25　審了 5 章 248 個單位
BLOCK 17　NIT 8

BLOCK [#i1 註 n-token ¶2]
  我讀到的：Context window 是一次 request 最多能放的 token 數，2026 年主流是 1M；放得進去的 model 才看得到，而且每次呼叫都整份重讀。
  靠：這個單位加前文
  R2 「Systems Overview 把它比喻成 RAM」：主詞 Systems Overview 是誰（一篇文章、一堂課、一份文件）沒有寫；上一個單位的「Inference Basics〈Tokenizer〉實測」也一樣，我只能猜是同一個站台的別頁。
  R2 「年初常見的還是 256K」：哪一年的年初要自己判斷成 2026。

BLOCK [#i1 圖2 滑桿]
  我讀到的：一個 prompt「修好失敗的 auth 測試」背後，harness 呼叫 model 6 次：pytest、Read、Grep、Edit、再 pytest 各一次 tool call，第 6 次回純文字，loop 結束。
  靠：這個單位加前文
  R3 「Harness 把 system prompt、tool 定義和你的 prompt 組成一包 context」：system prompt 第一次出現，沒有說它是什麼。
  R15 後面圖 4 和 code2 叫「系統指令」「system 欄位」，沒有一句話把 system prompt 和系統指令接起來，我得自己判斷是同一個東西。

BLOCK [#i1 圖4 內容]
  我讀到的：一次 request 有 system、tools、messages 三個欄位；CLAUDE.md、MEMORY.md、skill 清單都塞在 messages 第 0 則，和我打的 prompt 同一則，之後每圈多一組 tool_use 和 tool_result。
  靠：這個單位加前文
  R2 「MCP tool 的定義預設不在這裡，context 只先放名稱」：前一段說送出去的只有三個欄位，名稱放在三個欄位的哪一個沒有寫（code2 的註解也說「這份示意沒有畫出來」），我指不出「context」在這句是哪裡。

BLOCK [#i1 註 d1 ¶2]
  我讀到的：各家 API 除了欄位名稱，差在兩處：tool 結果歸在 user 還是獨立的 role／item；arguments 是 JSON 字串還是物件。
  靠：只靠主張、例子對不上
  R16 主張是「各家差在兩處」，但對回上面的表我數得出不只兩處：Chat Completions 的系統指令放在 messages 裡而不是獨立欄位（列 1）；loop 結束有的看欄位值（stop_reason、finish_reason）、有的看「沒有 function_call」（列 6）。看不出這兩處為什麼不算。

BLOCK [#i2 ¶2]
  我讀到的：Model 的判斷沒有保證、程式條件成立就一定執行，所以違反一次就出事的規則寫成程式，只影響品質的寫成文字。
  靠：我自己的知識
  R9 「只是品質差一點，就寫成文字」：文章沒說為什麼這一類不也寫成程式。寫成程式的代價（要寫、要維護、有些規則寫不成比對條件）前面沒有出現，「所以」只推得出前半句。

BLOCK [#i2 表1 列5 ‹機制 / 什麼時候生效›]
  我讀到的：MCP tool 的名稱每一圈都在 context，完整定義要等用 ToolSearch 才載入。
  靠：我自己的知識
  R15 「schema」：前面正文和圖 4 都叫「tool 定義」，schema 只在 code2 的註解出現過，沒有一句話說 schema 就是 tool 定義。
  R3 「ToolSearch」：只在 code2 當一個 tool 的名字出現（description 是英文一句），正文沒有說它是什麼、誰去呼叫它。

BLOCK [#i2 表1 列5 ‹擋得住嗎›]
  我讀到的：寫不出來。卡在「擋」：MCP tool 是一種能力，不是一條規則，我說不出它要擋的是什麼。
  靠：只靠主張、例子對不上
  R4 欄名是「擋得住嗎」，格子回答的是「要不要呼叫由 model 決定」，那是「誰觸發」那一欄的答案，不是擋不擋得住。

BLOCK [#i3 ¶8]
  我讀到的：一段 T 個 token 的常駐文字跑 N 圈，第 1 圈付原價，之後每圈付 0.1 倍；例子是一份約 2,000 token 的 CLAUDE.md。
  靠：這個單位加前文
  R3 「這裡不計寫入 cache 的加價」：寫入 cache 要加價這件事前面沒有出現過（¶6、¶7 只講讀 cache 比較便宜），不知道加多少、不計它會不會改變結論。

BLOCK [#i3 ¶11]
  我讀到的：摘要留什麼由 model 決定，所以 compaction 會掉東西而且拿不回來；各種東西之後回不回來不一樣。
  靠：只靠主張、例子對不上
  R16 主張是「差別來自它放在哪裡」。表裡只有列 1 用位置解釋（不在 messages）；列 2 到列 7 照第 1 章的圖 4 全都在 messages 裡，命運卻不同，表上寫的原因是 harness 會不會從磁碟重讀、重建。我對不出「放在哪裡」指的是 request 的欄位、還是磁碟對上對話。
  R1 因此「放在哪裡」有兩種讀法。

BLOCK [#i3 表1 列3 ‹Compaction 之後›]
  我讀到的：Skill 的 description 在 compaction 之後會照目前有的 skill 重新產生再放回 context。
  靠：我自己的知識
  R12 「v2.1.304 起」：這個版本號沒有說是什麼的版本，是全文第一個版本號；我猜是 Claude Code。（第 4 章的 v2.1.283、v2.1.341 同樣。）

BLOCK [#i4 圖1 內容]
  我讀到的：一個 tool call 依序過 PreToolUse hook、deny、ask、allow 四關，都沒符合才輪到 permission mode 決定放行、問或拒絕。
  靠：後面的單位
  R13 「auto mode 只在這一關請另一個 model 判斷」：auto mode 在這裡第一次出現，是什麼、那個 model 審什麼，要到 ¶4、圖 3、¶5 才知道。¶4 的「互動 session 一開始就在 auto」也在圖 3 之前。

BLOCK [#i4 圖3 內容]
  我讀到的：六種 mode 排成一條線，plan、default、dontAsk、acceptEdits、auto、bypassPermissions，越右邊不問就跑的越多；正式資料選左邊，可丟棄的環境才選最右。
  靠：只靠主張、例子對不上
  R16 主張是「由左到右不問你就會跑的範圍越來越大」。dontAsk「只跑 allow 清單，其他拒絕」排在 default「只讀，其他問你」右邊，可是 ¶3 才說 default 也不會問 allow 清單裡的指令，兩者不問就跑的範圍我比不出誰大；差別是其他的「問」還是「拒絕」，那不是這條軸。
  R1 「bypassPermissions 全部，不檢查」和 ¶3 的「deny 規則照樣擋得住」讀起來相反：不檢查的是什麼沒有寫。

BLOCK [#i4 ¶5]
  我讀到的：每步都問不等於安全，因為人會照單全收；Anthropic 的文章說使用者接受了 93% 的權限提示。Auto mode 改由 classifier 審，但它對 52 個真實越權動作也漏掉 17%。
  靠：我自己的知識
  R9 「使用者接受了 93% 的權限提示：問得太多，人就不看了」：接受率高怎麼推出「不看」沒有寫。93% 也可能是那些提議本來就該接受。括號的保留語說了不是對照實驗，但中間少的那一步（例如接受的裡面有多少是不該接受的）不在文字裡。

BLOCK [#i4 ¶10]
  我讀到的：開了 sandbox，Anthropic 內部的權限提示少了 84%。
  靠：我自己的知識
  R9 「邊界由作業系統守，指令就不必一個一個問」：前面說 sandbox 限制行程碰得到什麼，沒有說開了之後 harness 會讓 sandbox 裡的指令不問就跑。少了這一步，推不出提示為什麼會變少：照 ¶2 的順序，問不問是規則和 mode 決定的。

BLOCK [#i4 註 n-modes 表1 列3 ‹不問你就會跑的›]
  我讀到的：plan 模式不問就跑的是讀檔和唯讀的探索指令，Edit、Write 要等我核准計畫；帳號能用 auto mode 時，classifier 核准的指令也會跑。
  靠：這個單位加前文
  R1 「探索用的唯讀指令」和括號裡的「shell 指令仍可能改到檔案」放在一起有兩種讀法：是唯讀指令其實不保證唯讀，還是 classifier 核准的指令會改檔。
  R16 圖 3 把 plan 排在最左（不問就跑的最少、正式資料用它），這一格卻說它會跑 classifier 核准的指令，比 default 的「只有讀」多；兩處對不上。

BLOCK [#i5 ¶3]
  我讀到的：Lethal trifecta 是私密資料、不可信內容、對外傳送這三樣。
  靠：後面的單位
  R13 這個單位只有名字加三個名詞；「三樣同時存在才危險」「所以拿掉一種」都只寫在圖 2 的內容裡，正文沒有一句話。少了圖，我不知道 lethal trifecta 是一種要避開的組合。
  R10 「Lethal trifecta」是別人取的分類名，這裡當小標用，沒有一句話說它指什麼。

BLOCK [#i5 圖2 說明]
  我讀到的：Lethal trifecta 是 Simon Willison 2025 年 6 月提的，Rule of Two 是 Meta 2025 年 10 月提的。
  靠：後面的單位
  R5 兩個出處各只有名字加年月，沒有說它主張什麼；Rule of Two 在這裡第一次出現，要讀到圖的內容（「一段 session 最多同時有兩種」）才知道是什麼。

NIT [#i1 ¶1]
  我讀到的：Claude Code 是在終端機跑的程式，在專案目錄輸入 claude 開一個 session，用自然語言交代工作，它自己讀檔、改檔、跑指令。
  靠：這個單位加前文
  R14 章名是「Agent loop 與 harness」，第一段講的是整堂要拆 Claude Code，沒有說這一章要回答什麼（一個 prompt 怎麼變成很多次呼叫、誰負責執行）；「loop」到 ¶3 才有。

NIT [#i1 圖4 說明]
  我讀到的：圖裡的 MCP tool 是把外部系統包成的 tool。
  靠：這個單位加前文
  R8 圖說只解釋圖裡的一個詞，沒有說這張圖在畫 request 的三個欄位、CLAUDE.md 沒有自己的欄位。

NIT [#i2 圖1 說明]
  我讀到的：圖用「不准 rm -rf」當例子，exit code 2 的約定在別頁。
  靠：這個單位加前文
  R8 圖在畫同一條規則寫成文字和寫成程式的兩條路，圖說沒有提；而且 ¶1 的例子是「不准 commit 到 main」，到圖換成 rm -rf。

NIT [#i2 ¶11]
  我讀到的：權限規則只比指令開頭的文字，bash -c 包一層就比對不到，所以真正不能發生的事交給 sandbox；改壞的 code 另外有 CI 在合併前擋。
  靠：這個單位加前文
  R7 最後一句從 sandbox 跳到 CI，前面整段在講「比對不到的寫法」，CI 擋的是另一件事（改錯的 code），中間沒有過渡。

NIT [#i3 code3 說明]
  我讀到的：自訂一個 subagent 只要在 .claude/agents/ 放一個 Markdown 檔。
  靠：這個單位加前文
  R7 前面的 ¶13 和圖 8 講內建的 Agent tool 和 Explore，沒有一句正文說 subagent 可以自訂，就直接接到這個檔案。

NIT [#i4 圖1 說明]
  我讀到的：PreToolUse hook 也能回答放行，但蓋不過 deny 或 ask 規則。
  靠：這個單位加前文
  R8 圖在畫檢查順序，圖說講的是圖裡沒有的一條分支（hook 回放行）。

NIT [#i4 圖4 說明]
  我讀到的：官方文件說 Bash(rm *) 這類規則不能當安全邊界。
  靠：這個單位加前文
  R8 圖是 deny 規則和 sandbox 對三種寫法的對照，圖說只講了規則那一半，沒有提 sandbox。

NIT [#i5 表1 列1 ‹它讀到什麼›]
  我讀到的：WebFetch 那一次 model call 讀到網頁原文和主 model 交代的問題，寫成一段回答。
  靠：這個單位加前文
  R8 「圖 1 的『先摘要網頁』」：圖 1 那一處寫的是「先由另一次 model call 摘要」，這裡叫「回答」，標籤對不上，要自己認出是同一步。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i4 註 n-modes 表1 列3 ‹不問你就會跑的›] 一格裡有三個條件（唯讀指令、Edit／Write 先擋、帳號能用 auto 時 classifier 核准的也跑），括號又說 shell 仍可能改檔，和圖 3 把 plan 放最左對不起來。
2. [#i2 ¶9] 一段裡同時介紹 rule、frontmatter、paths，又要分清楚 rule、規則、權限規則三個長得很像的詞，最後還有「確定的是載入，不是遵守」這個轉折。
3. [#i4 圖3 內容] 六個 mode 各一句行為、再對四種環境；要自己驗證「越右越多」，dontAsk 的位置驗不出來。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i2 ¶1]「這不是 bug。」：下一句就說 CLAUDE.md 是文字、model 自己決定，我已經知道這是設計如此。
- [#i3 ¶12]「（表的第 2 列：根目錄的 CLAUDE.md、沒有 paths 的 rule、auto memory）」：表就在正上方，「session 一開始就載入的檔案」已經指到那一列。
- [#i3 ¶9]「常駐的一行是租金，不是一次性成本。」：圖 5 剛用四根長條算過每圈都付一次，這句沒有多一件事；下一句（和任務搶 context window）才是新的。
- [#i4 表1 列4 ‹後果›]「前三類都不改東西，這是第一類會改的」：前三列的後果欄已經寫了沒有副作用。
- [#i4 註 n-modes ¶1]「v2.1.283 起，終端機和 VS Code 的互動 session 預設從 auto 開始」：¶4 已經說過互動 session 一開始就在 auto，這裡只多了「終端機和 VS Code」。
