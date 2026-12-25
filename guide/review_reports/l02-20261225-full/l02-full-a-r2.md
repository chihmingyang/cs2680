# 可讀性審查：l02.html（第二輪，只審清單上的定位）　2026-12-25　審了 5 章 27 個單位
BLOCK 1　NIT 0

BLOCK [#i4 ¶4] 和 [#i4 圖3 內容]
  我讀到的：六種 mode 由左到右排成一條線，越右邊不問就跑的動作越多；default 和 dontAsk 不問就跑的一樣多，只差在其餘動作一個問、一個拒絕；起始的 mode 現在是 auto，不是 default。
  靠：只靠主張、例子對不上
  R16 正文主張「default 和 dontAsk 不問就跑的一樣多」，圖裡兩格的字卻不一樣：default 寫「只讀，其他問你」，dontAsk 寫「只跑 allow 清單，其他拒絕」。default 也跑 allow 清單，我是從前面 ¶3 知道的；dontAsk 讀不讀檔，圖和正文都沒寫，要到章末查閱表的 dontAsk 那一列才看到「工作目錄內的讀、allow 清單」。只看這兩個單位，我對不出「一樣多」。
  R16 主張「越往右，不問你就會跑的動作越多」，最左邊兩格對不上：plan 寫「先不改檔，先交計畫」，沒寫它不問就跑的是什麼；我猜是讀檔，那就和 default 的「只讀」一樣多，看不出 plan 為什麼排在 default 左邊。括號只交代了 default 和 dontAsk 這一對。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i4 ¶4] 和 [#i4 圖3 內容] 要驗證「越右越多」和「default、dontAsk 一樣多」，得拿圖裡六格的短句一格一格比，其中 plan 和 dontAsk 兩格沒寫「不問就跑的是什麼」。
2. [#i4 註 n-modes 表1 列3 ‹不問你就會跑的›] 一格裡有四種情況（讀檔、Edit／Write、唯讀的 shell 指令、其他 shell 指令），最後再加一個「帳號能用 auto mode 時」的分支；「改由 classifier 審」換掉的是「其他的照 default 問你」那一半，要回頭讀一次才確定。
3. [#i1 註 d1 ¶2]「對 model 來說都是環境回來的觀察」：「環境」在前面的圖 4 是「環境資訊（工作目錄、OS）」，這裡指的是 model 以外的整個外界，同一個詞兩個意思，要停一下。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i1 圖2 滑桿]「第 6 次呼叫。Model 回的是純文字「修好了」，沒有 tool call，loop 結束。一個 prompt 背後是 6 次 model call、5 次 tool 執行。」（第二次出現的那一句）：和前一句一字不差，刪掉一句沒有少知道任何事。
- [#i2 ¶9]「所以確定的是載入，不是遵守。」：同一句前半已經寫了「所以一定載入；但載入之後它仍是文字」，表的列 2 也寫「一定載入，但照不照做由 model」，刪掉我還是知道載入有保證、遵守沒有。
- [#i1 註 d1 ¶2]「對 model 來說都是環境回來的觀察」：刪掉之後我還是知道兩家把 tool 結果放在不同的位置，後面的第二點照樣接得上。

通過的定位：
1. [#i1 ¶1] 這一章回答一個 prompt 送出去之後發生什麼、誰真的執行動作；Claude Code 是在終端機跑的程式，在專案目錄輸入 claude 開一個 session，用自然語言交代工作。
2. [#i1 註 n-token ¶2] Context window 是一次 request 放得下的 token 上限，2026 年主流是 1M、年初常見的還是 256K；它像 RAM，放得進去的 model 才看得到，而且每次呼叫都整份重讀。
3. [#i1 圖2 滑桿] 一個 prompt 背後，harness 把系統指令（Claude Code 內建、寫給 model 的行為說明）、tool 定義和 prompt 組成 context，呼叫 model 6 次、執行 tool 5 次，最後一次 model 回純文字，loop 結束。
4. [#i1 圖4 內容] 和 [#i1 code2 內容] 的註解：request 只有 system、tools、messages 三欄，CLAUDE.md 沒有自己的欄位、和 prompt 放在 messages 的同一則；MCP tool 的定義預設不在 tools 裡，context 只先放名稱，名稱放在哪一欄官方文件沒寫、示意也沒畫。
5. [#i1 註 d1 ¶2] 各家 API 除了欄位名稱，差在兩處：tool 結果 Claude 和 Gemini 放在 user 這一方、OpenAI 給獨立的 role 或 item；tool call 的參數 OpenAI 是要自己 parse 的 JSON 字串、Claude 已經是物件。
6. [#i2 ¶1] CLAUDE.md 是 messages 裡的一段文字，model 讀了自己決定照不照做，所以寫了「不准 commit 到 main」agent 還是可能 commit，寫給 model 的規則只算建議。
   [#i2 ¶2] Model 的判斷是機率性的、程式是確定性的，所以違反一次就出事的規則寫成程式；只影響品質的寫成文字，因為程式只擋得住寫得成比對條件的事，「函式命名要清楚」寫不成條件。
7. [#i2 ¶9] 表從生效時機、誰觸發、擋不擋得住三面比各種機制；rule 是 .claude/rules/ 底下一個主題一檔的 Markdown 規則，開頭有 paths 欄位的只在 agent 碰到符合的檔案時由 harness 載入，載入有保證，遵守沒有。
8. [#i2 表1 列5] MCP tool 的名稱每一圈都在 context，完整定義用到才載入，由 model 觸發；它擋不住任何事，因為它只提供 tool，要不要呼叫由 model 決定。
9. [#i2 ¶11] 權限規則比的是指令的文字，Bash(rm *) 擋得住 rm -rf build/，擋不住開頭是 bash 的 bash -c 'rm -rf build/'；真正不能發生的事交給 sandbox 直接限制行程能寫的目錄和能連的網址；程式碼改錯是另一件事，由 CI 在合併前重跑測試來擋。
10. [#i3 ¶8] 拿一份 150 行、約 2,000 token 的 CLAUDE.md 算常駐文字的成本：T 是 token 數、N 是圈數，第 1 圈付一般價格，之後每圈讀 cache 付 0.1 倍。
11. [#i3 ¶9] 常駐的一行像租金，session 跑幾圈就付幾次；它還佔掉 context window，留給檔案和 tool 結果的空間跟著變少。
12. [#i3 ¶11] 摘要留什麼由 model 決定，所以 compaction 有損、不可逆；各種東西之後還在不在，看 harness 會不會把它重新放回 context。
13. [#i3 表1 列3 ‹Compaction 之後›] Skill 的 description 在 compaction 之後依目前有的 skill 重建再放回去，這個行為從 Claude Code v2.1.304 開始。
14. [#i3 ¶12] 只在對話裡說過的事可能被摘要掉，session 一開始載入的檔案會回來，所以要整段都記得的規則至少寫進 CLAUDE.md、出事的再寫成程式；中途改 CLAUDE.md 要等下一次 compaction、/clear 或重開才進 context。
15. [#i4 表1 列4 ‹後果›] Edit、Write 這一類 tool 的後果是改掉你的檔案，但改錯可以退回（做法在後文）。
16. [#i4 圖1 內容] 一個 tool call 依序過 PreToolUse hook、deny、ask、allow 四關，這四關都是程式；都沒符合才由 permission mode 決定放行、問你或拒絕，其中 auto mode 是請另一個 model 判斷（下一節講）；規則永遠先於 mode，被擋的原因會回給 model。
18. [#i4 ¶5] 每一步都問不等於安全：Anthropic 的文章說使用者接受了 93% 的權限提示，文章自己的解讀是提示一多人就不細看（一家公司的數字與解讀，不是對照實驗）；auto mode 改由 classifier 審，但對 52 個真實的越權動作它也漏掉 17%。
19. [#i4 ¶10] 邊界交給作業系統守之後，sandbox 可以設成 auto-allow，裡面的 shell 指令大多不問就跑，所以 Anthropic 內部開了 sandbox 後權限提示少了 84%。
20. [#i4 註 n-modes 表1 列3 ‹不問你就會跑的›] plan 模式下讀檔直接跑，Edit、Write 改檔要等你核准計畫；shell 指令不受這個限制，唯讀的直接跑，其他的照 default 問你，帳號能用 auto mode 時改由 classifier 審、它核准的就跑。
21. [#i5 ¶3] 一個 agent 同時讀得到私密資料、會接觸不可信內容、又能把資料往外傳，一次 injection 就能偷走資料；Simon Willison 把這三種能力的組合叫 lethal trifecta，防法是拿掉其中一種。
    [#i5 圖2 說明] Lethal trifecta 這個名字出自 Simon Willison（2025-06），「一段 session 最多同時有兩種能力」的 Rule of Two 出自 Meta（2025-10），圖裡的例子是本文整理的。
