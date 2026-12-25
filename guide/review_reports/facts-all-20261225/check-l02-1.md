# l02-1 查證結果：不是 OK 的（#top、#tldr、#i1–#i5）

2026-12-25 查。252 個單位；同一件事出現在幾處的併成一條，照重要性排。

## 錯｜#i4 ¶7（沒列的網域連不出去；同一個說法還出現在：#i4 圖4 內容與圖上最後一行、#i4 code2 內容、#i5 圖1 內容與圖上「第三道不靠判斷」、#i5 ¶5）
頁面寫：網路要經過一個 proxy，只有你列出的網域才放行。（圖4：沒有列在允許清單的網域連不出去，不管用哪個程式連。圖1、¶5：第三道 sandbox 不靠 model 判斷。）
來源說：沒列出的網域怎麼辦，預設由 permission mode 決定：Manual 和 acceptEdits 問你，auto 讓 Claude 在指令上註明要連的網域、交給 classifier 審，dontAsk 擋掉，bypassPermissions 直接連、不問。要一律拒絕，得設 sandbox.network.strictAllowlist: true，而且只認使用者、managed 設定或 --settings，寫在 repo 的檔案裡無效。　https://code.claude.com/docs/en/sandbox-reference.md〈New hosts and unsandboxed commands by permission mode〉、https://code.claude.com/docs/en/settings-reference.md〈sandbox.network.strictAllowlist〉
為什麼不是我看錯：流量確實都要過 proxy，這半句對。但同一頁說互動 session 從 auto 開始，auto 正好是「classifier 審」那一列，所以預設組合下第三道也靠 model 判斷。
讀者會弄錯什麼：照 code2 開了 sandbox、又用 auto 或 bypass，就以為 .env 傳不到陌生網域，把它當成 injection 的最後一道硬防線。
建議改成（#i4 ¶7）：網路要經過一個 proxy，沒列出的網域預設由 permission mode 決定（default 問你，auto 交給 classifier，bypassPermissions 直接連），設了 strictAllowlist 才一律拒絕。
建議改成（#i4 圖4 最後一行與 aria-label）：網路也一樣：設了 strictAllowlist，沒列在允許清單的網域就連不出去，不管用哪個程式連。
建議改成（#i5 圖1 圖上字）：前兩道靠判斷，會漏；第三道設成 strictAllowlist 才不靠判斷。
建議改成（#i5 ¶5 最後半句）：圖 1 的第三道 sandbox，要設了 strictAllowlist（第 4 章）才不靠 model 判斷。
建議改成（#i4 code2，檔名改成 ~/.claude/settings.json，加兩行）："failIfUnavailable": true, ← sandbox 起不來就不啟動；預設是照樣不隔離地跑　／　"network": { "allowedDomains": ["github.com"], "strictAllowlist": true } ← 沒列的網域一律拒絕；只認使用者自己的設定檔
把握：高

## 過頭｜#i2 ¶11（sandbox 是硬邊界；同一個說法還出現在：#i4 ¶6、#i4 ¶10）
頁面寫：真正不能發生的事，還要再往下一層，交給作業系統的 sandbox……換哪一種寫法都出不去。（#i4 ¶6：真正不靠判斷的是作業系統。#i4 ¶10：邊界由作業系統守。）
來源說：sandbox 頁最前面的警告是 "Bash sandboxing isn't a security boundary."，能影響 Claude 跑什麼指令的人（例如惡意 repo）繞得過，一條路是讓 Claude 在 sandbox 外重跑；auto mode 下這一步可以不問你。sandbox 起不來時（例如 Linux 沒裝 bubblewrap），預設也照樣不隔離地跑。要真的限制，用 container 或 VM。　https://code.claude.com/docs/en/sandboxing.md、https://code.claude.com/docs/en/sandbox-setup.md〈Require a working sandbox〉
為什麼不是我看錯：「不看指令怎麼寫」是對的，code2 也有 allowUnsandboxedCommands: false。但正文三處都沒把它寫成前提，而且講的是「真正不能發生的事」。l02b-1 也報了同一件事（l02b 的 #i2 ¶8）。
讀者會弄錯什麼：打了 /sandbox 就把不可逆的動作交給它，不關重試，也不用 container。
建議改成（#i2 ¶11）：……交給作業系統的 sandbox（第 4 章）：它不看指令怎麼寫，直接限制這個行程能寫哪些目錄、能連哪些網址，換寫法沒有用；但要關掉「在 sandbox 外重跑」才算數，來路不明的 repo 再放進 container 或 VM。
建議改成（#i4 ¶6 最後一句）：不看指令怎麼寫的是作業系統：
建議改成（#i4 ¶10 開頭）：越界的動作由作業系統先擋，指令就不必一個一個問：
把握：高

## 錯｜#i4 ¶12（managed settings 個人改不掉）
頁面寫：受監管的環境再往左移，而且用 managed settings 鎖住：那是公司管理員統一下發的設定，優先於每個人自己的設定，個人改不掉。
來源說：有些 managed key 只是預設值，permissions.defaultMode 就在表裡：開發者用 --permission-mode、--dangerously-skip-permissions 或 Shift+Tab 就改掉了。要鎖住得另外設擋某個 mode 的 key，例如 permissions.disableBypassPermissionsMode、permissions.disableAutoMode。　https://code.claude.com/docs/en/managed-settings.md〈What a developer can change〉
為什麼不是我看錯：managed 優先於個人設定檔是對的，寫在 managed 裡的 deny 規則也蓋不過。但這一句說的是「往左移、鎖住」，指的就是 mode，正好是改得掉的那一種。l02b 的 #i1 對照表也寫「個人改不掉」。
讀者會弄錯什麼：管理員只下發 defaultMode: "plan"，以為鎖住了，員工按 Shift+Tab 就回到 auto。
建議改成：而且用 managed settings 鎖住：那是公司管理員統一下發的設定，優先於每個人自己的設定。只設 defaultMode 不夠，使用者按 Shift+Tab 就能換；要連 disableAutoMode、disableBypassPermissionsMode 一起設成 "disable"。
把握：高

## 錯｜#i1 ¶4（model 的回覆只有兩種）
頁面寫：Model 的回覆只有兩種：一個 tool call，或一段給你看的純文字。收到 tool call，harness 就查權限、執行、把結果接上、再送一次；收到純文字，loop 就結束。
來源說：Claude 預設就可能在一次回覆裡叫好幾個 tool，每一個 tool_use 都要有對應的 tool_result，全部放在下一則 user 訊息；官方的回應範例裡，文字和 tool_use 也在同一則。　https://platform.claude.com/docs/en/agents-and-tools/tool-use/parallel-tool-use.md、https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls.md
為什麼不是我看錯：圖 2 的例子一圈一個是例子的選擇，沒問題；這一句是通則，用了「只有」。本站〈Cost Levers〉（l08e）自己就有一則回覆三個 tool call 的範例，兩頁矛盾。
讀者會弄錯什麼：照這句寫 harness，只處理第一個 tool call，或看到文字就結束 loop；前者少回 tool_result 會被 API 拒絕，後者把還沒做完的工作停掉。
建議改成：Model 的回覆看有沒有 tool call：有（可以一次好幾個，前面也可能帶一段說明文字），harness 就逐一查權限、執行、把結果接上、再送一次；只有給你看的文字，loop 就結束。
把握：高

## 錯｜#i3 圖1 內容（SYSTEM 在 TOOLS 上面；同一個順序還出現在：#i1 圖4 內容、#i1 ¶6 標題）
頁面寫：還沒打字時 context 裡有什麼，由上到下：SYSTEM 是 Claude Code 的指令；TOOLS 是內建 tool 的完整定義；……
來源說：Claude API 排出來的前綴是 tools、system、messages，這個順序有層級：前一層變了，後面全部失效。　https://platform.claude.com/docs/en/build-with-claude/prompt-caching.md〈Structuring your prompt〉
為什麼不是我看錯：request 的 JSON 裡三個欄位誰先寫都可以，所以 #i1 圖4 當「三個欄位」看不算錯。但 #i3 圖1 說的是 context 裡由上到下，同一章接著就用「開頭變了、後面重算」講 cache，順序就有意義。本站〈Cost & Prefix Cache〉（l08）寫的也是 tools → system → messages。
讀者會弄錯什麼：以為改 tool 定義時前面的 system prompt 還讀得到 cache；實際上 tool 定義在最前面，一改整條重算。
建議改成：#i3 圖1 的 TOOLS 和 SYSTEM 兩格對調，aria-label 改成「由上到下：TOOLS 是內建 tool 的定義；SYSTEM 是 Claude Code 的指令；……」。#i1 圖4 可以一起對調，或在圖說加「欄位的先後不影響；model 讀到的順序是 tools、system、messages」。
把握：中高

## 過期｜#i3 ¶10（context 快滿才 compaction；同一個說法還出現在：#i3 ¶6 括號、#i3 圖6 內容、#i3 圖6 滑桿第 N 次）
頁面寫：快滿時，Claude Code 用 model 把整段對話寫成摘要。（圖6：第 N 次接近 context window 上限的紅色虛線。滑桿：再接下去就放不進去。）
來源說：現在原生 1M 的 model（Fable、Sonnet 5 以後、Haiku 5.5、Opus 4.7 以後）預設在 400K 附近就 compaction，實際約 367K，理由是省錢，不是放不下；要用滿 1M 得執行 /autocompact 1M。v2.1.334 之前的版本才是 1M。　https://code.claude.com/docs/en/model-config.md〈Default auto-compact thresholds〉〈Compaction near 400K on a 1M model〉
為什麼不是我看錯：文件的說法是接近 auto-compact window 時觸發，而這個 window 可以比 context window 小很多。頁面的 #i1 註 n-token 又說主流是 1M，讀者會拿 1M 來對。
讀者會弄錯什麼：以為有 1M 可用，在 40 萬 token 左右就被摘要掉細節；也不知道可以調。
建議改成（#i3 ¶10）：長到一個門檻時（context window 是 1M 的 model，預設在 40 萬 token 附近，可用 /autocompact 調），Claude Code 用 model 把整段對話寫成摘要，換掉原文，這一步叫 compaction。
建議改成（#i3 ¶6 括號）：對話長到門檻時把舊對話換成摘要，本章後面講
建議改成（圖6）：紅色虛線的字改「compaction 的門檻」；滑桿第 N 次改「黃色快碰到 compaction 的門檻」。
把握：高

## 過期｜#i3 表1 列5 ‹Compaction 之後›（讀過或改過的檔案）
頁面寫：只重讀最近修改的 5 個；超過 5,000 token 的只留路徑
來源說：v2.1.345 起，Claude 只拿到最近修改的最多 5 個檔案的路徑，內容要自己再讀。　https://code.claude.com/docs/en/context-window.md〈What survives compaction〉
為什麼不是我看錯：這是舊版的行為，文件已經改寫，看到 Referenced file 標籤就表示只有路徑。sources/l04.md 記的也是舊版，l04 若有同一句要一起改。
讀者會弄錯什麼：以為剛改的檔案內容還在 context，compaction 後直接叫它接著改，沒要它先重讀。
建議改成：只留最近修改的最多 5 個檔案的路徑，內容要 model 再讀一次（Claude Code v2.1.345 起）
把握：高

## 過期｜#i4 表1 列2 ‹Tool›（Grep、Glob 是 Claude Code 的 tool；同一個說法還出現在：#i1 code1 內容、#i1 圖2 內容、#i1 圖2 滑桿、#i3 圖2 內容、#i3 圖1 圖上字）
頁面寫：Search / Grep、Glob（上文說小字是 Claude Code 實際的 tool 名稱）
來源說：macOS、Linux、WSL 上，預設的 tool 清單沒有 Grep 和 Glob，Claude 改用 Bash 跑 grep、find；這些搜尋到 hook 和權限規則那裡都是 Bash 呼叫。Windows，或拿掉 Bash 的 session、subagent 才有這兩個 tool。　https://code.claude.com/docs/en/tools-reference.md〈Glob tool behavior〉
為什麼不是我看錯：兩個 tool 還存在，但在讀者最可能用的平台上預設看不到。
讀者會弄錯什麼：替 Grep 寫權限規則或 hook 的 matcher，在 Mac 上永遠比不到；自己試跑時畫面也和 code1 對不上。
建議改成（表1 列2 小字）：Grep、Glob（Windows）；macOS、Linux 預設用 Bash 的 grep、find
建議改成（code1、圖2、#i3 圖2）：Grep(create_session) 改成 Bash(grep -rn create_session .)；Grep("auth…") 改成 Bash("grep -rn auth .")。次數不變，仍是 6 次 model call、5 次 tool。
把握：高

## 過頭｜#i2 ¶9（有 paths 的 rule 一定載入；同一個說法還出現在：#i2 表1 列2 ‹擋得住嗎›）
頁面寫：有 paths 的 rule 由 harness 比對檔名後載入，所以一定載入。
來源說：觸發的是 Read、Write、Edit，或 cat、head 這種算成讀檔的 Bash 指令。Claude 用 sed -i 這類 shell 指令改到符合的檔案時，rule 不會載入。　https://code.claude.com/docs/en/memory.md〈Path-specific rules〉
為什麼不是我看錯：文件直接寫了這個例外，並建議這種規則改放 session 開始就載入的 rule。
讀者會弄錯什麼：把 migrations 的規則放進有 paths 的 rule，agent 用 sed 或腳本改 migration 時根本沒讀到。
建議改成（¶9）：有 paths 的 rule 由 harness 比對檔名後載入：用 Read、Edit、Write 碰到符合的檔案就會載入，用 sed -i 這類 shell 指令改檔則不會；載入之後它仍是文字，照不照做還是由 model 決定。
建議改成（表1 列2）：否：用 shell 指令改檔時不會載入；載入了照不照做也由 model
把握：高

## 過頭｜#i1 ¶9（只改 harness，解題數接近翻倍）
頁面寫：model 不變，只改 harness，SWE-bench 的解題數接近翻倍
來源說：這是把 context window 壓到約 20K token 時的結果，Verified 169 題從 43 題到 72 題，1.7 倍；Pro 在 49K 時 31 到 72。window 放到 262K 時，兩組幾乎一樣（102 對 101）。　https://arxiv.org/html/2608.26218〈Table 2、Figure 6〉；43,008 與 262,144 的題數在 guide/sources/l04.md
為什麼不是我看錯：數字本身有來源，但效果幾乎全來自「window 很小」這個條件，論文自己也說寬 window 時優勢大致消失。
讀者會弄錯什麼：以為換一個 harness 就能把手上 1M window 的 model 解題數拉高近一倍。
建議改成：Context Management 會看到一個實驗：model 不變，只改 harness，context window 壓到 20K token 時，SWE-bench 的解題數變成 1.7 倍；window 夠大時就幾乎沒有差別
把握：高

## 過頭｜#i4 ¶3（規則永遠先於 mode；同一個說法還出現在：#i4 圖1 內容與圖上字）
頁面寫：所以規則永遠先於 mode
來源說：deny 和 ask 成立。allow 有例外：寫入 .git、.claude 這類 protected path，安全檢查先於 allow 規則，寫了 Edit(.claude/**) 也不會預先核准；critical path 的 rm 任何 allow 都放不行；進 auto 時，範圍大的 allow 會被丟掉。　https://code.claude.com/docs/en/permission-modes.md〈Protected paths〉〈Critical paths〉
為什麼不是我看錯：同一頁的 #i4 註 n-modes ¶2 就寫著 Bash(*) 這類 allow 在 auto 裡暫時失效，和「永遠」矛盾。
讀者會弄錯什麼：在 CI 裡放一條 allow 想讓 agent 改 .claude/，照樣被擋，找不到原因。
建議改成（¶3）：所以 deny 和 ask 規則永遠先於 mode，allow 大多也是（例外：寫入 .git、.claude 這類受保護的路徑，和 auto 裡範圍太大的 allow，見章末查閱）：
建議改成（圖1）：deny、ask 永遠先於 mode；三種規則裡 deny 最先比。
把握：中高

## 過頭｜#i4 code1 內容（Read deny 連讀都不准；同一個說法還出現在：#i5 圖2 內容「用 deny 規則擋掉讀取」與圖上字）
頁面寫："deny": ["Read(./.env)", "Read(./secrets/**)"] ← 這兩個路徑連讀都不准
來源說：Read deny 管內建的讀檔 tool，和 cat、head 這類認得出來的指令。沒有點名檔案的 grep -r，和自己開檔的 Python、Node 腳本仍讀得到。開了 sandbox，這些 deny 路徑才會一起套到 shell 指令上。　https://code.claude.com/docs/en/permissions.md〈Read and Edit〉、https://code.claude.com/docs/en/sandbox-reference.md〈Permission rules that change sandbox access〉
為什麼不是我看錯：文件用警告框寫這件事。#i5 圖2 把它列成「拿掉讀私密資料這種能力」的做法，標準比平常高。
讀者會弄錯什麼：只寫 deny、沒開 sandbox，就以為已經拿掉 trifecta 的第一種能力。
建議改成（code1）：← Read 和 cat 都讀不到；Python 腳本自己開檔要靠 sandbox 才擋得住
建議改成（#i5 圖2）：deny 規則加 sandbox、最小權限的憑證（aria-label：用 deny 規則加 sandbox 擋掉讀取）
把握：中高

## 過頭｜#i1 註 d1 ¶1（只要換欄位名稱）
頁面寫：自己寫 harness 時，只要換這幾個欄位名稱。
來源說：還有欄位以外的規則。OpenAI 的 reasoning model 要把 reasoning item 和 tool 結果一起送回；Claude 開 thinking 時，thinking block 要原封不動送回，漏掉一部分會 400。OpenAI 的 Responses API 還能用 previous_response_id 讓 server 接上前一次，不必整包重送。　https://developers.openai.com/api/docs/guides/function-calling、https://platform.claude.com/docs/en/build-with-claude/thinking/reference/tool-use.md、https://developers.openai.com/api/docs/guides/conversation-state
為什麼不是我看錯：表裡的欄位逐格對過都對，¶2 也補了兩個差別；問題只在「只要」。
讀者會弄錯什麼：照表換完欄位，第二圈就報錯，或 model 丟掉前一圈的推理。
建議改成：自己寫 harness 時，先換這幾個欄位名稱；用會先推理的 model 時，它回傳的 reasoning（Claude 叫 thinking block）也要原樣接回 messages。
把握：中高

## 過頭｜#i3 ¶8（第 1 圈算一般價格；同一個算法還出現在：#i3 code1 內容、#i3 圖5 內容與圖上字）
頁面寫：第 1 圈算一般價格，之後每圈讀 cache，算 0.1 倍：T + T × (N − 1) × 0.1
來源說：第一次要把這段寫進 cache，寫入單價是一般 input 的 1.25 倍（保留 5 分鐘）或 2 倍（1 小時）。Claude Code 用訂閱方案的額度時，主對話預設是 1 小時。　https://platform.claude.com/docs/en/about-claude/pricing.md、https://code.claude.com/docs/en/prompt-caching.md〈Which TTL each request gets〉
為什麼不是我看錯：頁面先定義了簡化，算式自身也對；但漏的是同一段文字的另一筆費用，短 session 差很多。重算 T＝2,000：10 圈是 4,300 或 5,800（頁面 3,800）；50 圈 12,300 或 13,800（11,800）；100 圈 22,300 或 23,800（21,800）。本站 l04 已寫寫入是 1.25 倍起。
讀者會弄錯什麼：拿這條算式估短 session，成本低估一到五成；結論「圈數越多付越多」不受影響。
建議改成（¶8）：第 1 圈要寫進 cache，算 1.25 倍（保留 5 分鐘的價格），之後每圈讀 cache，算 0.1 倍：
建議改成（code1）：= T × 1.25 + T × (N − 1) × 0.1（圖5 的四個數字改成 2,500、4,300、12,300、22,300；50 圈仍約八分之一）
把握：中

## 過頭｜#i1 圖4 內容（CLAUDE.md 和你打的 prompt 在同一則；同一個說法還出現在：#i1 code2 內容）
頁面寫：messages 第 0 則裡面依序是環境資訊、CLAUDE.md、MEMORY.md 前 200 行、skill 清單，最後才是你打的 prompt。CLAUDE.md……和你打的 prompt 在同一則。
來源說：CLAUDE.md、skill 清單以 system reminder 送出：包在 user 訊息的 <system-reminder> 裡，或在某些 model 上是一則獨立、role 是 system 的訊息。　https://code.claude.com/docs/en/glossary.md〈System reminder〉、https://code.claude.com/docs/en/agent-sdk/modifying-system-prompts.md
為什麼不是我看錯：「在 messages 裡、不在 system 欄位」（#i1 ¶7）是對的。「同一則」和這個先後，在 memory、context-window、prompt-caching、glossary、modifying-system-prompts 五頁都找不到依據。
讀者會弄錯什麼：自己看 log 時找不到圖上的樣子，或以為 CLAUDE.md 的權重和 user 訊息完全一樣。
建議改成（圖上字與 aria-label）：CLAUDE.md 沒有自己的欄位，放在 messages 開頭、你打的 prompt 前面（有些 model 是獨立的一則）
把握：中

## 過頭｜#i1 code2 內容（tool 定義 session 開始就全部在；同一個說法還出現在：#i1 圖4、#i3 圖1「內建 tool 的完整定義」）
頁面寫："tools": [ ← tool 定義，session 開始就全部在
來源說：開始就載入的是 Bash、Read、Edit 這些核心 tool；另外有一批內建 tool 也是用到才載入。　https://code.claude.com/docs/en/agent-sdk/tool-search.md〈Configure tool search〉
為什麼不是我看錯：文件把「built-in tools that load on demand」和 MCP tool 並列，算在 tool search 會延後的那一邊。文件沒列是哪幾個。
讀者會弄錯什麼：用 /context 對帳時，以為每個內建 tool 都佔著 token。
建議改成：← 核心 tool 的定義，session 開始就在（少數內建 tool 和 MCP tool 一樣，用到才載入）
把握：中

## 過頭｜#i3 表1 列1 ‹Compaction 之後›（tool 定義不受影響）
頁面寫：系統指令、tool 定義：不在 messages 裡，不受影響
來源說：用 ToolSearch 載入的定義留在對話裡，那段訊息被 compaction 之後就沒了，下次要用得重新搜尋。　https://code.claude.com/docs/en/agent-sdk/tool-search.md〈How tool search works〉
為什麼不是我看錯：放在 tools 欄位的內建定義確實不受影響；但頁面自己說 MCP tool 預設不在 tools 欄位，這一列沒有分開。
讀者會弄錯什麼：compaction 後 agent 多搜尋一次 MCP tool，以為是壞了。
建議改成：東西那一格「系統指令、一開始就載入的 tool 定義」，後面加「（ToolSearch 載入的 MCP tool 定義會一起被摘要，要用時重新載入）」
把握：中

## 過頭｜#i3 ¶11（compaction 不可逆；同一個說法還出現在：#i3 圖6 滑桿「原文拿不回來」）
頁面寫：摘要由 model 決定留什麼，所以 compaction 是有損、不可逆的。
來源說：摘要不改磁碟上的東西，原始訊息還在 session transcript，Claude 仍然查得到細節。　https://code.claude.com/docs/en/checkpointing.md〈Guide a summary〉
為什麼不是我看錯：對 context 來說確實有損，原文不會自己回來。文件這句寫在 /rewind 的摘要功能那一節，自動 compaction 的 transcript 同樣存在 ~/.claude/projects（how-claude-code-works.md）。
讀者會弄錯什麼：compaction 之後缺了一個細節就重做一遍，不知道可以叫它去翻這段 session 的紀錄。
建議改成：摘要由 model 決定留什麼，所以 compaction 是有損的，原文不會自己回到 context（完整紀錄還在磁碟的 session transcript，要用得叫它去查）。滑桿：第 N+1 次只帶固定內容和摘要，原文不在 context 裡了。
把握：中

## 過頭｜#i5 code1 內容（--bare）
頁面寫：$ claude -p "summarize this repo" --bare # 跳過專案的 hook、skill、subagent、.mcp.json；env 段仍然生效
來源說：bare mode 不用 claude.ai 或 Console 的登入，要先設 ANTHROPIC_API_KEY 或 apiKeyHelper。　https://code.claude.com/docs/en/headless.md
為什麼不是我看錯：註解列的效果都對，少的是跑得起來的前提。
讀者會弄錯什麼：用訂閱登入的人照抄這一行會驗證失敗，改回不加 --bare 的寫法，repo 的 hook 就跑了。
建議改成：# 跳過專案的 hook、skill、subagent、.mcp.json；env 段仍然生效；不用訂閱登入，要先設 ANTHROPIC_API_KEY
把握：中高

## 過頭｜#i5 表1 列3 ‹網頁裡夾帶的指令影響得到它嗎›（classifier 不會被影響）
頁面寫：不會。網頁的文字是 tool 的結果，它讀不到。
來源說：classifier 確實不看 tool 結果；但同一篇文章也說，夾帶的指令先劫持主 agent 之後，仍有機會連 classifier 一起騙過，因為主 agent 寫的 tool call 它讀得到。　https://www.anthropic.com/engineering/claude-code-auto-mode
為什麼不是我看錯：「直接讀不到」成立，「不會影響」少了間接這條路；上一列對主 model 就寫了間接的路。
讀者會弄錯什麼：把 classifier 當成和 injection 完全隔開的一關。
建議改成：不會直接影響：網頁的文字是 tool 的結果，它讀不到。但主 model 被騙之後寫出來的 tool call，它讀得到。
把握：中低

## 過頭｜#i4 表2 列1 ‹它實際碰得到什麼›（刪掉靠 git 救）
頁面寫：工作目錄裡的檔案，指令照樣刪得掉，刪掉之後要靠 git 救。
來源說：git 只還原得了 commit（或 add）過的內容；還沒 commit 的改動和 .gitignore 裡的 .env 救不回來。　git 的一般行為
為什麼不是我看錯：同一格接著說 Claude Code 的快照不管 shell 指令刪的檔案，所以 git 是唯一退路，前提就該寫。l02b-1 也報了同一件事。
讀者會弄錯什麼：有沒 commit 的改動就放手讓 agent 跑。
建議改成：指令照樣刪得掉，刪掉之後只有 commit 過的能用 git 救回來。
把握：中高

## 過期｜#i1 註 d1 表1 列3 ‹Claude / Messages API›（role 只有 user / assistant）
頁面寫：messages，role 是 user / assistant
來源說：新的 Claude model（Opus 4.8 以後、Fable 5、Sonnet 5.5、Haiku 5.5 等）也收 role 是 system 的訊息，可以插在對話中途，不必改最前面的 system 欄位。　https://platform.claude.com/docs/en/build-with-claude/mid-conversation-system-messages.md
為什麼不是我看錯：user／assistant 仍是主要的兩種，舊 model 也只收這兩種。
讀者會弄錯什麼：要在中途加規則時去改 system 欄位，整條 cache 重算。
建議改成：messages，role 是 user / assistant（新 model 中途可插 system）
把握：中

## 過頭｜#i5 ¶2（這些防禦原本都接近零）
頁面寫：這些防禦發表時各自回報的攻擊成功率接近零，重測後多數超過 90%。
來源說：摘要寫的是「多數」防禦原本回報接近零，不是 12 個都是。　https://arxiv.org/abs/2510.09023
為什麼不是我看錯：後半句的「多數」頁面有寫，前半句漏了。
讀者會弄錯什麼：引用時把 12 個都說成原本接近零。
建議改成：這些防禦發表時多數回報攻擊成功率接近零，重測後多數超過 90%。
把握：中

## 過頭｜#i3 圖8 說明（主 agent 無從檢查）
頁面寫：代價是細節留在外面：摘要寫錯了，主 agent 無從檢查。
來源說：主 agent 可以用 SendMessage 續問同一個 subagent，它保留完整的紀錄（內建的 Explore、Plan 可能不行）；也可以自己重讀檔案。　https://code.claude.com/docs/en/sub-agents.md〈Resume subagents〉
為什麼不是我看錯：只看摘要確實看不出錯，「無從」太絕對。
讀者會弄錯什麼：不要求 subagent 附檔名行號，也不叫主 agent 回去核對。
建議改成：代價是細節留在外面：摘要寫錯了，主 agent 光看摘要看不出來，要回去讀檔才查得到。
把握：低

## 查不到｜#i1 註 n-token ¶2（年初常見 256K）
頁面寫：2026 年主流 model 是 1M token，同年年初常見的還是 256K。
來源說：1M 有依據。256K 只在課程筆記（slides/l02-notes.md 第 13 頁）有一句。查過的官方頁對不上：Claude 在 2026-03-13 以前標準是 200K，1M 是 beta；GPT-5.2 是 400K。　https://platform.claude.com/docs/en/release-notes/overview.md、https://developers.openai.com/api/docs/models/gpt-5.2
為什麼不是我看錯：有些開源 model 可能是 256K，我沒有逐一查；但本頁講的 Claude 不是。
讀者會弄錯什麼：影響小，會記錯 Claude 舊 model 的上限。
建議改成：2026 年主流 model 是 1M token；Claude 到同年 3 月以前，標準還是 200K。
把握：中

## 重開過的來源
- https://code.claude.com/docs/en/how-claude-code-works.md　loop、harness 的定義；接近 auto-compact window 時 compaction；transcript 存成 JSONL
- https://code.claude.com/docs/en/context-window.md　示範 session 七項合計 7,850；compaction 後什麼會回來；v2.1.345 起檔案只留路徑
- https://code.claude.com/docs/en/model-config.md　原生 1M 的 model 預設 400K 附近 compaction，實際約 367K；/autocompact
- https://code.claude.com/docs/en/prompt-caching.md　前綴比對、會讓 cache 失效的動作、訂閱方案主對話預設 1 小時 TTL
- https://code.claude.com/docs/en/memory.md　CLAUDE.md 不是強制設定；path rule 的觸發條件與 sed -i 例外；MEMORY.md 200 行或 25KB
- https://code.claude.com/docs/en/skills.md　skill 全文 compaction 後每個 5,000、合計 25,000 token
- https://code.claude.com/docs/en/mcp.md　tool search 預設開，只先載名稱
- https://code.claude.com/docs/en/agent-sdk/tool-search.md　核心內建 tool 先載，部分內建 tool 延後；compaction 後要重新搜尋
- https://code.claude.com/docs/en/agent-sdk/modifying-system-prompts.md　CLAUDE.md、環境資訊在對話裡，不在 system prompt；某些 model 用 system role
- https://code.claude.com/docs/en/glossary.md　system reminder 的定義與兩種送法
- https://code.claude.com/docs/en/tools-reference.md　Grep、Glob 在 macOS／Linux／WSL 預設不在；web-fetch subagent（v2.1.287 起）
- https://code.claude.com/docs/en/hooks.md　exit 2 擋下；其他失敗與逾時放行；onFailure: "block"
- https://code.claude.com/docs/en/permissions.md　deny→ask→allow；Bash 規則與 Read deny 的限制；claude -p 沒有信任對話框
- https://code.claude.com/docs/en/permission-modes.md　六種 mode、v2.1.283 起預設 auto、protected path 與 critical path、auto 丟掉寬的 allow
- https://code.claude.com/docs/en/managed-settings.md　defaultMode 等 key 開發者改得掉，和對應的鎖
- https://code.claude.com/docs/en/settings-reference.md　strictAllowlist、allowUnsandboxedCommands、failIfUnavailable 的範圍與預設
- https://code.claude.com/docs/en/sandboxing.md　不是 security boundary；預設關；v2.1.341 起擋 ~/.ssh、~/.aws
- https://code.claude.com/docs/en/sandbox-setup.md　strict sandbox mode；sandbox 起不來時預設照跑
- https://code.claude.com/docs/en/sandbox-reference.md　各 mode 對沒列出的網域怎麼處理；Read deny 會併進 sandbox；哪些東西在外面跑
- https://code.claude.com/docs/en/checkpointing.md　只追蹤編輯 tool 的改動；摘要後原始訊息仍在 transcript
- https://code.claude.com/docs/en/sub-agents.md　subagent 啟動時有什麼、Explore 的 tool、用 SendMessage 續問
- https://code.claude.com/docs/en/headless.md　--bare 不用訂閱登入，要 ANTHROPIC_API_KEY
- https://code.claude.com/docs/en/cli-reference.md　--setting-sources、--settings、--bare
- https://platform.claude.com/docs/en/build-with-claude/prompt-caching.md　前綴順序 tools、system、messages；寫入 1.25／2 倍
- https://platform.claude.com/docs/en/about-claude/pricing.md　cache read 0.025–0.1 倍；各 model 價格
- https://platform.claude.com/docs/en/agents-and-tools/tool-use/parallel-tool-use.md　一次回覆可有好幾個 tool_use，結果放同一則 user 訊息
- https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls.md　tool_use、tool_result 的欄位；文字與 tool_use 同在一則
- https://platform.claude.com/docs/en/build-with-claude/handling-stop-reasons.md　end_turn 是自然結束
- https://platform.claude.com/docs/en/build-with-claude/mid-conversation-system-messages.md　messages 可插 role system 與支援的 model
- https://platform.claude.com/docs/en/build-with-claude/thinking/reference/tool-use.md　thinking block 要原樣送回，漏一部分會 400
- https://platform.claude.com/docs/en/release-notes/overview.md　2026-03-13 Opus 4.6、Sonnet 4.6 的 1M 離開 beta；之前標準 200K
- https://developers.openai.com/api/docs/guides/function-calling　兩種 API 的欄位；reasoning item 要送回
- https://developers.openai.com/api/docs/guides/conversation-state　previous_response_id 可讓 server 接上前一次
- https://developers.openai.com/api/docs/guides/text　instructions 參數
- https://developers.openai.com/api/reference/resources/chat/subresources/completions/methods/create　developer 取代 system；finish_reason stop
- https://developers.openai.com/api/docs/models/gpt-5.2　context window 400,000
- https://ai.google.dev/api/caching.md.txt　functionCall、functionResponse 的欄位；role 只有 user、model
- https://ai.google.dev/api/generate-content.md.txt　systemInstruction
- https://ai.google.dev/gemini-api/docs/function-calling.md.txt　現在整頁以 Interactions API 為主
- https://arxiv.org/html/2608.26218　43→72 是 20,480 token window；262,144 時優勢大致消失
- https://arxiv.org/abs/2510.09023　12 個防禦、多數超過 90%、多數原本接近零
- https://www.anthropic.com/engineering/claude-code-auto-mode　93%、17%、classifier 不看 tool 結果、劫持主 agent 後的風險
- Anthropic 的 sandboxing 文章（2025-10-20）、Check Point（2026-02-25）、Willison（2025-06-16）、Meta（2025-10-31）　重讀相關段落，數字、日期、CVE、三種能力都對；網址在 guide/sources/l02.md
