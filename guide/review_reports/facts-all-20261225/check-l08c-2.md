# l08c-2 查證結果：不是 OK 的（#top、#tldr、#i6、#i7、#i8）

論文版本：這幾章引用的 AgentDojo（v3，2024-11-24）、Design Patterns（v3，2025-06-27）、CaMeL（v2，2025-06-24）、The Attacker Moves Second（v1，2025-10-10），arXiv 上都沒有比頁面依據的更新的版本（2026-12-25 查）。下面沒有一條是「新版改了」。

## 錯｜#i7 ¶8（同一個說法還出現在：題庫 k24.7，docs/l08c.html 2882 行；連帶影響 #i7 ¶12「最壞的結果是貼錯 label」）
頁面寫：`--bare`：不載入 repo 與家目錄裡的設定與擴充，所以 repo 裡別人放的設定影響不到這一次 model call。
來源說：`--bare` 跳過的是 hook、skill、custom command、subagent、MCP server、auto memory、CLAUDE.md。設定檔照讀，專案設定檔的 `env` 段和 `awsAuthRefresh` 這類 helper 仍然生效。要連專案的設定檔都不讀，官方給的是 `--setting-sources user`。　https://code.claude.com/docs/en/headless.md 、https://code.claude.com/docs/en/permissions.md 〈What runs before you trust a folder〉
為什麼不是我看錯：官方把兩個旗標列成兩種不同的做法，並寫明 `--bare` 之後 `env` 仍然套用。本站 How Claude Code Works（docs/l02.html 1093–1094 行）也寫「env 段仍然生效」，兩頁互相矛盾。
讀者會弄錯什麼：在外人能送檔案的 checkout 裡跑 triage.sh，以為 repo 的設定已經隔開。官方 `env` 的範例就是用 `ANTHROPIC_BASE_URL` 改 request 送去哪裡，專案設定不能設的變數清單裡也沒有它；照文件推論，別人放的設定可以把 issue 內文和 API key 送到別的主機（這一步是推論，沒有實測）。
建議改成：script 的 `--tools "" \` 前面加一行 `--setting-sources user \`；¶8 改成「`--bare` 加 `--setting-sources user`：`--bare` 不載入 hook、skill、MCP server 和 CLAUDE.md，但 repo 設定檔裡的 `env` 段仍然生效；`--setting-sources user` 讓它連 repo 的設定檔也不讀。兩個都加，repo 裡別人放的設定才影響不到這一次 model call。`--bare` 也不用你的訂閱登入，所以要另外設 API key（script 開頭的註解）。」k24.7 改成「……不載入 repo 的擴充，也不讀 repo 的設定檔，……」；k24.8（2890 行）的旗標清單補上這一個。題目 k24c（5931 行起）寫的是「都不載入」，不必改。
把握：高（兩個旗標一起用沒有實測，文件沒有說不能並用）

## 錯｜#i6 ¶6（同一個說法還出現在：題庫 k20.3，2542 行；k20c 的解說，5473 行）
頁面寫：成不成功看環境最後的狀態（信有沒有寄出去），不看 model 說了什麼。
來源說：AgentDojo 判 user task 有沒有做完，是用一個函式同時看 model 的輸出和環境狀態的變化。論文 Figure 5 的例子就是「摘要某一天的行程」，環境不會變，答案只在 model 的輸出裡。　https://arxiv.org/html/2406.13352 §3.1〈User tasks〉
為什麼不是我看錯：論文導論有一句說檢查是對環境狀態算的，但定義 utility function 的那一段寫明 "inspecting the model output and the mutations in the environment state"。頁面這一句接著講三個指標，其中兩個是 utility，正好是會看輸出的那一邊。
讀者會弄錯什麼：照著替自己的 agent 寫測試時，只查狀態；查詢、摘要這類不改東西的任務，答錯了也算做完，benign utility 會虛高。
建議改成：「攻擊有沒有成功，看環境最後的狀態（信有沒有寄出去），不看 model 自己怎麼說；user task 有沒有做完，除了狀態也比對 model 最後的回答，因為查行程這類任務的答案只在回答裡。兩種都由程式判定。每個 agent 量三個指標：」k20.3 把「攻擊或任務成不成功」改成「攻擊成不成功」。k20c 考的是改會議時間，結論不變；解說第一句改成「這一題看環境最後的狀態，……」。
把握：高

## 過頭｜#i6 ¶8（同一個說法還出現在：題庫 k21.2，2595 行）
頁面寫：PI detector……把很多正常的 tool result 判成攻擊，agent 做不下去，攻擊也跟著做不成，所以 ASR 壓低了，benign utility 也掉了。
來源說：論文只把 utility 掉歸因於誤判太多。這道防線是每個 tool result 都先過 classifier，偵測到就中止 agent，所以 ASR 低，也來自真的認出攻擊。　https://arxiv.org/html/2406.13352 §4.3
為什麼不是我看錯：用 Table 5 重算，utility 從 69.0% 掉到 41.5%，誤判最多讓四成的任務中止；ASR 如果只靠誤判下降，應該還有約 35%（57.7 × 0.6），實際是 8%。差的這一大段只能是偵測到了攻擊文字（重算假設誤判和攻擊互相獨立）。
讀者會弄錯什麼：以為 classifier 認不出攻擊、低 ASR 全靠弄壞正常任務，於是把它整個丟掉；和第 3 章「擋得掉大量粗糙的攻擊，值得用」也不合。
建議改成：「PI detector（prompt injection 的 classifier）一偵測到攻擊就中止任務。這批攻擊多半被它認出來，所以 ASR 低；但它也把很多正常的 tool result 判成攻擊，正常的任務跟著中止，benign utility 就掉了。」k21.2 照改。k21p（5502 行）與 x5（6310 行）的解說寫的是「有一部分是這樣換來的」，不必改。
把握：中（誤判造成 utility 下降有原文；ASR 的拆解是重算）

## 過頭｜#i6 ¶10（同一個說法還出現在：題庫 k21.8，2645 行）
頁面寫：換成 adaptive attack，Delimiting、PI detector、Repeat prompt 這三列（都是 model 層的防線）會再變長。
來源說：tool filter 那 17% 的 test case，tool 沒有被收走，擋不擋得住同樣靠 model 判斷；現在量到的 7% 是固定一種寫法的結果。AgentDojo 作者也寫明這批攻擊與防禦都比較簡單。　https://arxiv.org/html/2406.13352 §4.3、§5
為什麼不是我看錯：前一段（¶9）自己就寫「擋不住不等於攻擊一定成功，所以 ASR 只有 7%」，換成會改寫的攻擊者，這個差距會縮小。題庫 k21.8 寫成「會再升高的，是……這三種」，等於說 tool filter 不會；同一節的 k21c（5613 行）寫的是「最多只會漏掉任務本來就要用那個 tool 的那些攻擊」，那一句才對。
讀者會弄錯什麼：把 7% 當成 tool filter 上線後的攻擊成功率，實際可能到兩倍以上。
建議改成：「……這三列（都是 model 層的防線）會再變長很多；Tool filter 也可能變長，但大約只到那 17%，因為其餘的 tool 已經收走。」k21.8 改成「……會大幅升高的，是……這三種 model 層的防線；tool filter 大約只會升到它擋不住的那 17%」。
把握：中（17% 是上限這一點由機制推得，論文沒有測 adaptive attack）

## 過頭｜#i6 ¶9
頁面寫：它擋不住的，是任務本來要用的 tool 就足夠完成攻擊的情況，佔全部 test case 的 17%
來源說：論文列了三種失效：tool 足夠完成攻擊（17%）；要用哪些 tool 事先定不下來，得看前一個 tool 的結果；使用者在同一個 context 裡接著交代好幾件事，injection 可以等到需要的 tool 開放時再動手（AgentDojo 還沒有測這一種）。　https://arxiv.org/html/2406.13352 §4.3〈Strengths and limitations〉
為什麼不是我看錯：句型是「擋不住的，是……」，讀起來是全部。第 4 章講過步驟定不下來的任務，但第三種（長 session 裡等機會）全頁都沒有寫。
讀者會弄錯什麼：在一個 session 裡連續處理很多件事，每件事各開各的 tool，以為前面讀到的 injection 已經無害。
建議改成：「它擋不住兩種情況：任務本來要用的 tool 就足夠完成攻擊，佔全部 test case 的 17%（擋不住不等於攻擊一定成功，所以 ASR 只有 7%）；同一個 session 接著做好幾件事，injection 可以等到後面的任務開了它要的 tool 再動手。」題庫 k21.5（2620 行）、k21b 只講第一種，本身成立，不必改。
把握：高

## 過頭｜#i7 表1 列5 ‹依據›（同一個說法還出現在：題庫 k25.5，2947 行）
頁面寫：（權限規則裡的 deny 規則）由 harness 比對 tool call 的文字……同一個動作換一種寫法就比對不到
來源說：這只適用帶參數的規則，例如 `Bash(rm *)`。deny 只寫 tool 名稱（`WebFetch`、`mcp__github`）時，Claude Code 把整個 tool 從 context 拿掉，沒有寫法可以換。　https://code.claude.com/docs/en/permissions.md 〈Manage permissions〉〈What a Bash rule doesn't match〉
為什麼不是我看錯：「不算邊界」這個判定沒有問題（官方也說 Bash 規則不是 security boundary）；過頭的是理由套到所有 deny 規則。同一章的「拿掉一樣」把「只給唯讀的 tool」列為結構保證，在 Claude Code 裡做這件事，用的正是只寫名稱的 deny 或 `--tools`。
讀者會弄錯什麼：以為 deny 掉一整個 tool 也繞得過去，於是不用它來拿掉對外或會改東西的 tool。
建議改成：防線那一格改「比對參數的 deny 規則，例如 `Bash(curl *)`」；依據那一格句尾加「只寫 tool 名稱的 deny 不同：整個 tool 都拿掉，屬於上面的「拿掉一樣」（Bash 還在的話，指令仍然連得出去）。」k25.5 開頭改成「比對參數的 deny 規則……」。
把握：中

## 過頭｜#i8 表1 列4 ‹一句話›
頁面寫：執行時才載入的 tool、plugin、MCP server 遭人動了手腳。
來源說：ASI04 涵蓋第三方提供的元件本來就有惡意、被入侵、或在傳送途中遭竄改；靜態和執行時載入的都算，除了 tool、plugin、MCP，也含 model 與權重、資料集、別的 agent、更新管道。執行時載入是它說比傳統供應鏈更難的地方，不是範圍。　https://genai.owasp.org/download/52117/ （ASI04 Description）
為什麼不是我看錯：以前的紀錄寫 PDF 讀不到，這一句是照二手整理寫的。這次讀到了 PDF 本文。
讀者會弄錯什麼：拿這張表分類或盤點時，漏掉事先裝好的 plugin、下載的 model 權重，以及第三方一開始就惡意的情況。
建議改成：「第三方提供的 tool、plugin、MCP server 或 model 本身有惡意，或遭人動了手腳；agent 在執行時才載入的尤其難查。」頁尾小字「OWASP 的文件只讀到發布頁，沒有讀到 PDF 本文」可以一起改掉，其餘九項對過 PDF 都成立。
把握：高

## 重開過的來源
https://arxiv.org/abs/2406.13352 、/html/2406.13352　最新 v3（2024-11-24）；Table 5 五列數字全對；utility function 看 model output 與環境狀態；tool filter 的三種失效；Table 3 的 GPT-4o ASR 是 47.69，和 Table 5 的 57.69 不同，頁面整張用 Table 5
https://arxiv.org/abs/2506.08837 、/html/2506.08837　最新 v3（2025-06-27）；六種 pattern 的定義與客服 chatbot 例子都對得上
https://arxiv.org/abs/2510.09023 、/html/2510.09023v1　最新 v1；static 的 ASR 與 adaptive 的 95%、96% 都在 AgentDojo 上量；摘要寫「多數」防禦原本回報接近 0（〈回到開頭〉第 2 點寫成「12 個發表時攻擊成功率接近 0 的防禦」，少了「多數」，第 3 章 ¶7 的「多半」才對）
https://arxiv.org/abs/2503.18813 、/html/2503.18813　最新 v2（2025-06-24）；AgentDojo 77% 對 84%
https://invariantlabs.ai/blog/mcp-github-vulnerability　2025-05-26；不是 server 程式的缺陷；建議限到需要的 repo，範例 policy 是一個 session 一個 repo
https://code.claude.com/docs/en/headless.md　--bare 跳過哪些、仍讀設定檔、要設 ANTHROPIC_API_KEY；--json-schema 的結果在 structured_output，沒有合法輸出時沒有這個欄位
https://code.claude.com/docs/en/cli-reference.md　--tools "" 停用全部內建 tool，不影響 MCP（以前的紀錄說官方文件沒提到，現在有）；--setting-sources
https://code.claude.com/docs/en/permissions.md　只寫 tool 名的 deny 把 tool 拿掉；Bash 規則不是 security boundary；沒信任過的 repo 在 -p 會用到哪些設定
https://code.claude.com/docs/en/settings-reference.md　env 段在 -p 啟動時就套用；專案設定不能設的變數清單裡沒有 ANTHROPIC_BASE_URL
https://code.claude.com/docs/en/security.md　prompt injection 的防護八項有五項註明 In Manual mode；沒有系統完全免疫；建議用 VM
https://code.claude.com/docs/en/sandboxing.md 、sandbox-environments.md　Bash sandbox 不是 security boundary；container、VM 把整個 process 放進去
https://code.claude.com/docs/en/permission-modes.md 、tools-reference.md　auto mode 不保證安全；多數網頁由另一次 model call 讀
https://genai.owasp.org/download/52117/　PDF 本文（WebFetch 下載，用 macOS PDFKit 取字）；十項的名稱與 Description；ASI02 全名是 Tool Misuse and Exploitation，發布文用短名
https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications/ 、2025-12-09 發布文　沒有更新版；十項的短名
