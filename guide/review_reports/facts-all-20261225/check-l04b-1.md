# l04b-1 查證結果：不是 OK 的（#top、#tldr、#i1、#i2）

題庫和正文在同一個檔（`docs/l04b.html`），同一句話常常也抄進題庫。下面的「題庫約 N 行」是 2026-12-25 查的行號，改正文時要一起改。

## 過頭｜#i1 ¶19（寫程式呼叫 tool 什麼時候不划算；同一個說法還出現在：題庫約 1673、3793、5946 行）
頁面寫：Tool 回來的資料本來就小時沒有東西可省，這一步純粹是多出來的成本
來源說：省的有兩筆，token 和來回的圈數。官方文件把「對很多筆各查一次」列為適合，例子是檢查 50 個 endpoint、查 20 筆紀錄；不適合的是「只有幾次呼叫、而且回來的資料小」。　https://platform.claude.com/docs/en/agents-and-tools/tool-use/programmatic-tool-calling.md 〈When to use programmatic calling〉；圈數那一筆 https://www.anthropic.com/engineering/advanced-tool-use 也有（20 次以上的呼叫寫成一段程式，少 19 次以上的 inference）
為什麼不是我看錯：頁面只算了 token 這一筆，漏了圈數。後半句「每一筆都要 model 看過才能決定下一步」是對的，文件也列為不適合。題庫 3793 行的情境是「讀完就決定下一步」，結論對，理由要改。
讀者會弄錯什麼：要查 50 筆小資料時，因為每筆都小就不寫程式，讓 model 一筆一筆叫，多花幾十圈。
建議改成：只叫一兩次 tool、回來的資料又小時，沒有東西可省，這一步純粹是多出來的成本（要叫幾十次時，每筆再小也省得到來回的圈數）；
把握：高

## 過頭｜#i2 表1 列2 ‹Claude Code 的做法›（/sandbox 關得住什麼；同一個說法還出現在：題庫約 1840 行）
頁面寫：開了之後 shell 指令的寫入限在工作目錄，網路要經過白名單，但……只有 ~/.ssh、~/.aws 這類憑證位置預設擋掉（v2.1.341 起）
來源說：官方文件最前面的警告是 "Bash sandboxing isn't a security boundary."，理由之一是 model 可以把指令拿到 sandbox 外重跑；auto mode 下不必問人就能核准。白名單以外的網站預設由 permission mode 決定，不是一律擋。預設擋掉的憑證是一份固定清單，npm、GitHub CLI、Docker、Kubernetes 的憑證和環境變數裡的 token 都還讀得到。　https://code.claude.com/docs/en/sandboxing.md 、https://code.claude.com/docs/en/sandbox-setup.md 、https://code.claude.com/docs/en/sandbox-reference.md 〈Credentials hidden by default〉
為什麼不是我看錯：寫入限制、預設關閉、v2.1.341 都對。錯在這一列放在「由作業系統擋，不靠 model 自己守規矩」旁邊當例子，而它的預設值正好留了一條由 model 發起的出口。l02b-1 也報了同一件事（#i2 ¶8）。
讀者會弄錯什麼：開了 /sandbox 就放 agent 去讀不可信的 repo，以為出不去；也以為 GITHUB_TOKEN、~/.npmrc 已經被擋掉。
建議改成：……開了之後 shell 指令的寫入限在工作目錄和暫存目錄，連白名單以外的網站、或拿到 sandbox 外重跑，要經過你或 permission mode 核准（設 allowUnsandboxedCommands: false 就不能重跑）。這台機器上大部分的檔案還是讀得到，只有 ~/.ssh、~/.aws 等一份固定清單預設擋掉（v2.1.341 起），npm、GitHub CLI、Docker 的憑證和環境變數不在內。官方文件說它不算安全邊界，跑不可信的內容要用 container 或 VM
（連結建議多一個 sandbox-reference：憑證清單已經不在現在連的那一頁。）
把握：高

## 過頭｜#i2 註 n-sandbox ¶1（VM 的啟動時間）
頁面寫：VM……隔離最徹底，啟動要幾秒到幾十秒
來源說：Firecracker 這類 microVM 開機不到 125 毫秒，也有自己的 kernel。　https://firecracker-microvm.github.io/
為什麼不是我看錯：幾秒到幾十秒說的是開一台完整作業系統的傳統 VM，這樣說沒錯。但這個註講的是 agent 的 sandbox，這裡常用的正是 microVM；〈Building Evals〉的連結也引了 Firecracker 的論文。
讀者會弄錯什麼：以為要啟動快就只能選 container，為了省幾秒放棄自己一份 kernel 的隔離。
建議改成：隔離最徹底；傳統的 VM 啟動要幾秒到幾十秒，專為這種用途做的 microVM（例如 Firecracker）不到一秒
把握：高

## 過頭｜#i2 表1 列4 ‹Harness 要做什麼›、#i2 註 n-exit ¶2（只收 stderr 的尾端；同一個說法還出現在：題庫約 1733、3883、3887 行）
頁面寫：Exit code、stderr 尾端、執行時間包成文字；Harness 把它們分開收，就能只把 stderr 的最後幾行放進 tool result
來源說：pytest 的報告整份寫到 stdout，失敗的測試和 traceback 都在那裡，stderr 通常是空的。　https://raw.githubusercontent.com/pytest-dev/pytest/main/src/_pytest/terminal.py （TerminalReporter 用 sys.stdout）
為什麼不是我看錯：很多指令的錯誤確實在 stderr，頁面說的是「能」這樣做。但同一章的例子（#i2 code1）就是 pytest，裡面那幾行失敗訊息全部來自 stdout，照表格的做法收不到。
讀者會弄錯什麼：自己寫 harness 時失敗只回 stderr 尾端，pytest 失敗時 model 只看到 exit 1，不知道哪個測試壞了。
建議改成：（表）Exit code、輸出的尾端（stderr 和 stdout 都要，pytest 的失敗訊息印在 stdout）、執行時間包成文字；（註）Harness 把它們分開收，就能優先留 stderr 的最後幾行；但有些程式把失敗訊息印在 stdout，例如 pytest，所以 stdout 的尾端也要留
把握：高

## 過頭｜#i2 ¶6（唯讀的 tool 自動放行；同一個說法還出現在：#i2 ¶4 的標題「唯讀免檢查」、題庫約 1877、4094 到 4107 行）
頁面寫：唯讀的 tool 可以自動放行，shell 指令要先檢查，因為它可能是 rm
來源說：Claude Code 的讀檔免核准只限工作目錄和你額外加進來的目錄，讀外面的檔案要核准。　https://code.claude.com/docs/en/permissions.md （工具類型那張表的 Read-only 一列）
為什麼不是我看錯：在工作目錄裡這句話對。少的是範圍：讀不會改壞檔案，但讀到的內容會進 context，再送出這台機器。
讀者會弄錯什麼：自己寫的 read tool 不設範圍就全部放行，model 被 prompt injection 騙去讀 ~/.ssh 或別的專案的 .env 時，沒有人會被問到。
建議改成：唯讀的 tool 在工作目錄裡可以自動放行（目錄外可能有憑證，還是要問），shell 指令要先檢查，因為它可能是 rm
把握：高

## 過頭｜#i1 註 n-l04 表1 列2 ‹一句話›、#i1 ¶2（一圈只叫一個 tool；同一個說法還出現在：題庫約 1189、2997、3002、3010 行）
頁面寫：Model 每一圈輸出的不是回答，就是一個 tool call；Model 每一圈能做的動作只有一種：選一個 tool、填好參數
來源說：Claude API 預設一次回覆可以叫好幾個 tool，而且每一個 tool call 都要在下一則訊息回一筆結果，少一筆就報錯。　https://platform.claude.com/docs/en/agents-and-tools/tool-use/parallel-tool-use.md 、https://platform.claude.com/docs/en/agents-and-tools/tool-use/troubleshooting-tool-use.md
為什麼不是我看錯：「動作只有叫 tool 這一種」是對的，要改的只有「一個」。
讀者會弄錯什麼：導讀設定讀者在自己寫 harness；照這句只執行第一個 tool call，下一個 request 就會失敗。也會以為讀 5 個檔一定要 5 圈，高估圈數。
建議改成：（表）Model 每一圈輸出的不是回答，就是 tool call（一圈可以同時叫好幾個）：要用哪個 tool、帶什麼參數；（¶2）Model 每一圈能做的動作只有一種：選 tool、填好參數
把握：高

## 過頭｜#i1 ¶18（bash 那一組輸在哪；題庫沒有逐字抄這一句）
頁面寫：Vercel 的文章給的理由是：bash 那一組的 agent 不知道自己在翻的 JSON 檔是什麼結構
來源說：同一段接著說，把結構說明和範例指令加進 system prompt 有幫助，"but not enough to close the gap"。　https://vercel.com/blog/testing-if-bash-is-all-you-need 〈Debugging the results〉
為什麼不是我看錯：文章確實列了這個理由，但它是除錯時找到的幾個問題之一，另外還有指令逾時和評分的答案有錯。
讀者會弄錯什麼：以為在 prompt 裡寫清楚 JSON 的結構，bash 就追得上 SQL，於是不做查詢用的 tool。
建議改成：Vercel 的文章給的理由是：bash 那一組的 agent 不知道自己在翻的 JSON 檔是什麼結構（補上說明有幫助，但追不平），而資料有清楚的 schema 時，SQL 是最直接的路。
把握：高

## 過頭｜#i1 ¶8（專用 tool 擋得住越權；同一個說法還出現在：題庫約 1395、3363、3367、5932 行）
頁面寫：search_orders(customer_id) 把 table 結構和權限做進介面……也組不出越權的查詢
來源說：沒有外部來源，這是機制的反例：customer_id 由 model 填，填別人的 id，就是一次合法的呼叫、越權的查詢。權限要由 tool 的程式拿登入者的身分去檢查，介面本身不會做。反過來，run_sql 配一個唯讀、只看得到部分資料的資料庫帳號，也能限制權限。
為什麼不是我看錯：「權限做進介面」可以解讀成 tool 裡面已經檢查了，但頁面給的介面只有 customer_id 一個參數，沒有說檢查在哪裡。組不出任意 SQL 這一點是對的。
讀者會弄錯什麼：把 run_sql 換成 search_orders(customer_id) 就當作權限做完了，model 被騙去查別的客戶時照樣回資料。
建議改成：介面寫好了，model 不必先花幾圈查 table 長什麼樣，也寫不出任意的 SQL；但 customer_id 是 model 填的，能不能看這個客戶，要由 tool 用登入者的身分檢查。
把握：中（機制確定；頁面原意可能已經包含檢查）

## 過頭｜#i1 ¶13（idempotency key 由 model 填；同一個說法還出現在：題庫約 1490、3588 行）
頁面寫：Id 是 tool 的一個參數，由 model 填：同一筆退款填同一個值，所以……tool 收到的 id 都一樣
來源說：Stripe 的文件說 key 由 client 產生，並建議用隨機字串；同一次重試要帶同一個 key 才有用。　https://docs.stripe.com/api/idempotent_requests 。「model 會填同一個值」沒有來源，guide/sources/l04.md 記的是本文自己的設計建議。
為什麼不是我看錯：harness 自動重試時原樣重送，id 確實一樣。問題在 model 自己再呼叫一次的那一種：如果 id 是 model 編的，它可能編一個新的，或舊的那一則已經被清掉、看不到上次用什麼。同頁第 2 章的主張也是保證不能靠 model 守規矩。
讀者會弄錯什麼：參數說明只寫「填一個唯一的 id」，model 以為沒成功、換一個新 id 再叫一次，錢還是退兩次。
建議改成：Id 是 tool 的一個參數，由 model 填，但值要取自已經存在的編號（例如退款申請的單號），不能讓 model 自己編：這樣不論是 harness 自動重試，還是 model 以為沒成功而再呼叫一次，tool 收到的 id 都一樣。
把握：中

## 過頭｜#i1 ¶16（沒有 schema 時專用 tool 還多給什麼；和 #i2 ¶4、¶7 矛盾）
頁面寫：沒有 schema，專用 tool 能多給的只剩輸出格式，和第 2 章講的那幾項保護……這兩樣 harness 包在 shell 外面也做得到
來源說：同一頁 #i2 ¶7 說 edit tool 還多一項：找不到要換的文字會報錯，sed 沒比對到照樣回成功（本機實測 exit 0）。這一項包在 shell 外面做不到，因為 harness 看到的就是 exit 0。SWE-agent 拿掉編輯指令、只用 shell 改檔時是 10.3%，有編輯指令是 18.0%（同頁圖 3）。
為什麼不是我看錯：¶16 講的是搜尋和查資料，放在那裡成立；但它用「只剩」概括所有沒有 schema 的資料，repo 裡的程式碼也在內，改檔就包進去了。
讀者會弄錯什麼：照 ¶16 判斷 edit tool 沒有必要，只給 shell 加輸出上限，結果碰到導讀那種「改錯地方、回報成功」。
建議改成：沒有 schema，專用 tool 能多給的只剩輸出格式、第 2 章講的那幾項保護，和改檔對不上時會報錯（第 2 章末）；前兩樣 harness 包在 shell 外面也做得到
把握：中

## 錯｜#i1 ¶5（iterative search 耗光的是什麼；同一個說法還出現在：題庫約 1319、3162、3169、6008 行）
頁面寫：agent 會逐筆看完每一個結果，把能用的圈數耗光
來源說：耗光的是這一題的花費預算（每題上限 4 美元）或 context window，論文沒有說圈數用完。　https://arxiv.org/html/2405.15793 第 5.1 節、第 4 節
為什麼不是我看錯：逐筆看完當然會多花圈數，但論文的 SWE-agent 是依花費停，不是依圈數停。分數的部分（12.0 對 15.7）沒有錯。
讀者會弄錯什麼：以為把圈數上限調高就能救 iterative search；實際上先撞到的是錢和 context window。
建議改成：把這一題的花費預算或 context window 耗光
把握：高

## 過頭｜#i1 ¶19（這個做法什麼時候出現；同一個說法還出現在：題庫約 1698 行「這個做法 2025 年底出現」）
頁面寫：2025 年底多了一種做法：讓 model 寫一段程式去呼叫 tool
來源說：2024 年 2 月的 CodeAct 論文就讓 agent 用 Python 程式呼叫 tool，在 17 個 model 上比過，成功率最多高 20%。　https://arxiv.org/abs/2402.01030
為什麼不是我看錯：2025 年底是 Anthropic 的兩篇文章（11 月 4 日、11 月 24 日），頁面引的數字都對；錯的只有把它說成那時候才有。
讀者會弄錯什麼：以為只有廠商自己的數字可以參考，不知道有更早的論文做過比較。
建議改成：另一種做法是讓 model 寫一段程式去呼叫 tool（2024 年的 CodeAct 論文就這樣做，2025 年底開始進到產品裡）。
把握：中（出現的時間確定；「進到產品裡」只查了 Anthropic）

## 重開過的來源
- https://code.claude.com/docs/en/tools-reference.md　Bash 的 timeout、輸出上限、exit 1 清單、Glob 與 Grep 預設不在、Edit 與 Read 的行為；頁面都相符。無人值守的 session（例如 claude -p）背景指令另有時限，到了會停
- https://code.claude.com/docs/en/sandboxing.md　預設關閉；不是 security boundary；寫入限工作目錄和暫存目錄
- https://code.claude.com/docs/en/sandbox-setup.md　在 sandbox 外重跑由 permission mode 核准；allowUnsandboxedCommands、strictAllowlist
- https://code.claude.com/docs/en/sandbox-reference.md　預設隱藏的憑證清單（v2.1.341 起）和不在清單裡的憑證
- https://code.claude.com/docs/en/sandbox-environments.md　Seatbelt、bubblewrap 的說法現在在這一頁
- https://code.claude.com/docs/en/cli-reference.md　--max-turns、--max-budget-usd 只在 print mode，max-turns 預設沒有上限
- https://code.claude.com/docs/en/permissions.md　讀檔免核准只限工作目錄與額外加的目錄
- https://code.claude.com/docs/en/claude-code-on-the-web.md　雲端 session 跑在 VM，網路有 allowlist
- https://platform.claude.com/docs/en/agents-and-tools/tool-use/programmatic-tool-calling.md　適合與不適合的情況；中間結果不進 context
- https://platform.claude.com/docs/en/agents-and-tools/tool-use/code-execution-tool.md　container 沒有網路
- https://platform.claude.com/docs/en/agents-and-tools/tool-use/parallel-tool-use.md　預設可以一次叫好幾個 tool
- https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls.md　錯誤訊息要寫出錯在哪、下一步試什麼；strict 才保證參數符合 schema
- https://platform.claude.com/docs/en/agents-and-tools/tool-use/troubleshooting-tool-use.md　少回一筆 tool_result 會報錯
- https://www.anthropic.com/engineering/advanced-tool-use　43,588 → 27,297（37%），複雜的研究任務
- https://www.anthropic.com/engineering/code-execution-with-mcp　10,000 列篩到 5 列；要 sandbox 和資源上限
- https://www.anthropic.com/engineering/writing-tools-for-agents　206 對 72 token
- https://arxiv.org/html/2405.15793　Table 1、Table 3 逐格相符；第 5.1 節 iterative search 的說法
- https://arxiv.org/abs/2402.01030　CodeAct，只讀摘要
- https://vercel.com/blog/testing-if-bash-is-all-you-need　數字相符；補 schema 追不平；文中的實驗連結名是 bash-claude-sonnet-4-5，所以 model 是 Sonnet 4.5（repo 的 README 寫 Sonnet 4，以實驗名為準）
- https://www.philschmid.de/superhuman-bash　on par or better、四項保護，都相符
- https://claude.com/blog/seeing-like-an-agent　官方頁現在讀得到，~20 tools 和門檻高兩句都在；#i1 ¶7 的連結可以換成它，拿掉「本文讀的是轉載」
- https://hq-raydata-co.pages.dev/vault/06-reference/2026-02-27-trq212-seeing-like-an-agent/　轉載，內容相符
- https://docs.stripe.com/api/idempotent_requests　Idempotency-Key header；key 由 client 產生，v1 至少留 24 小時
- https://www.rfc-editor.org/rfc/rfc1047.txt　SMTP 在逾時的時候會重複寄，寄的一方不知道對方收了沒
- https://firecracker-microvm.github.io/　microVM 開機不到 125 毫秒
- https://raw.githubusercontent.com/pytest-dev/pytest/main/src/_pytest/terminal.py　報告寫到 stdout
