# 第 1 章〈Harness 架構：元件跑在哪個 process〉事實查核報告

查核日：2026-12-30。查核者沒有看過作者的推理，只讀了輸入檔和公開來源。

## 怎麼讀這份報告

- 判定五種：**有來源**、**推論**、**說過頭**、**不成立**、**查不到**。
- 總數 60 條：有來源 34、推論 17、說過頭 6、查不到 3、不成立 0。
- **沒有逐字引文**：我受引用限制（一次回覆最多一句、15 個英文字以內的引文），所以「依據」寫的是網址代號＋段落位置＋忠實轉述，加上識別字、參數名、預設值、MUST／SHOULD 這類技術用詞。要逐字句子的話，照位置打開原頁就找得到。全篇只在第 35 條放了一句短引文。
- 行號是 2026-12-30 抓到的 `main` 分支。

## 沒做到的事

- 程式碼沒有實際執行，只對過原始碼和文件。
- Lewis 與 Fowler 文章的 Figure 1 是圖片，圖裡的字讀不到；只核對了內文。
- Claude Code 的 MCP 頁很長，後半段只用關鍵字搜尋過。
- 輸入檔裡的站內連結（互動導讀、〈Sandbox〉那一節）不是公開來源，沒有查。

## 來源代號

作者列的（全部抓得到）：

- [F] https://martinfowler.com/articles/microservices.html （2014-03-25）
- [M-V] https://modelcontextprotocol.io/specification/versioning
- [M-T] https://modelcontextprotocol.io/specification/2026-07-28/basic/transports
- [M-S] https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/stdio
- [M-H] https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http
- [CC-SB] https://code.claude.com/docs/en/sandboxing
- [CC-SE] https://code.claude.com/docs/en/sandbox-environments
- [CC-SR] https://code.claude.com/docs/en/sandbox-reference
- [CC-MCP] https://code.claude.com/docs/en/mcp
- [CC-HOW] https://code.claude.com/docs/en/how-claude-code-works
- [SM-DOC] https://huggingface.co/docs/smolagents/tutorials/secure_code_execution
- [SM-AG] https://raw.githubusercontent.com/huggingface/smolagents/main/src/smolagents/agents.py
- [SM-RE] https://raw.githubusercontent.com/huggingface/smolagents/main/src/smolagents/remote_executors.py
- [MA] https://www.anthropic.com/engineering/managed-agents （2026-04-08）
- [FORK] https://man7.org/linux/man-pages/man2/fork.2.html
- [PY] https://docs.python.org/3/library/subprocess.html

我為了查反例另外讀的：

- [CC-TR] https://code.claude.com/docs/en/tools-reference
- [SM-LOC] https://raw.githubusercontent.com/huggingface/smolagents/main/src/smolagents/local_python_executor.py
- [CRED] https://man7.org/linux/man-pages/man7/credentials.7.html
- [EXIT] https://man7.org/linux/man-pages/man2/_exit.2.html
- [SECCOMP] https://man7.org/linux/man-pages/man2/seccomp.2.html
- [LANDLOCK] https://man7.org/linux/man-pages/man7/landlock.7.html
- [MCP-PY] https://raw.githubusercontent.com/modelcontextprotocol/python-sdk/main/src/mcp/client/stdio.py

---

## 最該改的六條（說過頭）

先列在這裡，細節在下面的逐條裡（第 13、18、28、37、40、48 條）。六條其實是同兩個問題：

1. **「subprocess」被當成有三個固定性質**：只有開它的 harness 用得到、跟著 harness 結束、是 harness 的子 process。三個都是常見做法，不是作業系統的保證。同一章自己的例子就是反例：smolagents 的 Docker executor 是 harness 開的，但 container 不是 harness 的子 process，用本機的 HTTP／WebSocket 連，harness 掛了它還在。
2. **「獨立的服務」被當成一定在網路另一邊、另一台機器**。MCP 規格自己就寫了本機跑的 HTTP server。「誰開的」和「在不在同一台機器」是兩件事，三個位置把它們併成一條軸。

---

## 逐條

### #i1 ¶1

**1.［#i1 ¶1］四個元件：container 裡的 session、harness、sandbox，加上 tool（harness 替 model 執行的動作，例如讀檔、跑指令、查資料庫）**
判定：有來源。
依據：[MA] 開頭與〈Don't adopt a pet〉：最早的設計把 session、harness、sandbox 放在同一個 container。[CC-HOW]〈Tools〉：tool 讓 model 能動手，分類含檔案操作與執行指令；同段說 MCP 用來接外部服務。
建議：不用改。

**2.［#i1 ¶1］Harness 是主程式：反覆呼叫 model，把 model 要的動作交給 tool**
判定：有來源。
依據：[MA] 開頭對 harness 的定義：呼叫 Claude、把 tool call 轉給對應基礎設施的那個迴圈。[CC-HOW]〈The agentic loop〉末段：包在 model 外面、提供 tool 並管理 context 的那一層叫 agentic harness。「主程式」是作者自己的說法，來源沒有這個詞。
建議：不用改。

**3.［#i1 ¶1］Process 是作業系統裡一支正在跑的程式，各有自己的記憶體**
判定：有來源。
依據：[FORK] DESCRIPTION：子 process 和父 process 跑在各自的記憶體空間。
建議：不用改。

### #i1 ¶2

**4.［#i1 ¶2］位置決定三件事：隔離、持久、共用**
判定：推論（屬於本文的整理）。
依據：三件事在 [MA] 各有對應：credential 不讓跑生成程式碼的 sandbox 碰到；session 紀錄放在 harness 外面所以撐得過 crash；〈Many brains, many hands〉說手可以在腦之間傳。來源沒有把這三件事並列成「位置決定的三件事」。
漏洞：隔離不只看位置，第 7 段自己就說 subprocess 不縮小權限；位置是必要條件之一。
建議：不用改；要更準可寫「位置影響三件事」。

**5.［#i1 ¶2］同一個 process 裡的函式呼叫可以直接傳物件，也不必處理對方連不上**
判定：推論。
依據：[F]〈Componentization via Services〉：library 用記憶體內的函式呼叫。[SM-DOC]〈Sandbox approaches〉第 1 點：只把程式碼片段送進 sandbox 的做法仍然要在兩邊傳 state。[F]〈Design for failure〉：服務呼叫可能因對方不在而失敗。三句合起來推得出。
建議：不用改。

**6.［#i1 ¶2］事後才把元件搬到 process 外面，這些呼叫都要重寫**
判定：推論，措辭偏絕對。
依據：[F]〈Componentization via Services〉談缺點的那段只說：跨 process 邊界時，要在元件之間搬動職責比較難。來源說的是「比較難」，不是「都要重寫」。
漏洞：第 4 段自己就舉了反例，包在介面後面的話換位置只改一個參數。兩段要讀成「沒有先包介面才要重寫」才不衝突。
建議：改成「沒有先包在介面後面的呼叫都得改」。

### #i1 ¶3

**7.［#i1 ¶3］Lewis 與 Fowler 2014 年的文章把元件分成兩種：連結進同一支程式、用函式呼叫的 library，和跑在 process 外面、要送 request 才叫得到的 service**
判定：有來源，轉述準確。
依據：[F]〈Componentization via Services〉第二段：library 是連結進程式、用記憶體內函式呼叫的元件；service 是 process 外的元件，用 web service request 或 remote procedure call 溝通。日期 2014-03-25。
補充：同一節後面說 service 對應到 process 只是初步近似，一個 service 可以由好幾個 process 組成。
建議：不用改。

**8.［#i1 ¶3］MCP 是 harness 接外部 tool 用的協定**
判定：有來源。
依據：[CC-MCP] 開頭：Claude Code 透過 MCP 接外部的 tool 和資料來源，MCP 是 AI 與 tool 整合的開放標準。規格用的詞是 client／server，「harness」是作者的對應。
建議：不用改。

**9.［#i1 ¶3］MCP 規格寫了兩種接法：harness 把提供 tool 的程式開成 subprocess；或連到一個獨立跑著、可以同時接好幾個 harness 的 server**
判定：有來源，轉述準確，少一個限定詞。
依據：[M-T] 開頭列出兩種**標準** transport：stdio 與 Streamable HTTP。[M-S] 第一句：stdio 是 client 把 server 啟動成 subprocess。[M-H] 正文第一句：server 是獨立的 process，可以處理多個 client 連線。
差在哪：[M-T]〈Custom Transports〉另外允許自訂 transport（MAY），並提到 Unix domain socket 和 TCP。所以是「兩種標準接法」，不是只有兩種。
建議：加「標準」兩個字。

**10.［#i1 ¶3］兩個分法接起來是三個位置：in-process、subprocess、獨立的服務（本文的整理）**
判定：推論（本文的整理）。前提對，推得出，但有一個漏洞。
依據：第 7、9 條。
漏洞：MCP 的兩種 transport 同時差在兩件事上，誰啟動（client 啟動／獨立跑著）和怎麼連（標準串流／HTTP）。三個位置把「誰開的」「怎麼連」「在不在同一台機器」併成一條軸。[M-H]〈Security & Endpoint〉第 2 點就談到在本機跑的 HTTP server。落在中間的情況：本機獨立跑的服務、harness 開的 container（第 28 條）。
建議：補一句「分類看的是誰開、誰關；獨立的服務也可能在同一台機器上」。導讀那句「兩個 process、兩台機器，各隔一層」比較準，可以對齊。

**11.［#i1 ¶3］Claude Code 三個位置都用到**
判定：有來源。
依據：[CC-SE]〈Sandboxed Bash tool〉：Read、Edit、WebFetch 在 Claude Code 的 process 裡跑；MCP server、command hook 是另外的 process。[CC-MCP]〈Option 1〉：遠端 MCP server 用 HTTP 接。
建議：不用改。

### #i1 圖 1（說明與內容）

**12.［圖1 說明］越過 process 邊界，元件當掉不會拖垮 harness**
判定：推論。
依據：[FORK]：記憶體空間分開。[M-S]〈Unexpected Termination〉：server process 意外結束時 client 應該重啟它，進行中的 request 就丟了。[PY]：子 process 被 signal 殺掉時回傳負的 return code。
漏洞：要 harness 有處理錯誤和逾時才成立；子 process 卡住不回應時，沒設逾時的 harness 會跟著卡住。
建議：不用改。

**13.［圖1 說明］要活得比 harness 久，得是獨立的服務**
判定：說過頭。
依據：[EXIT] DESCRIPTION：process 結束時，它的子 process 由 init 或最近的 subreaper 接手，不會被殺掉。[SM-RE] `DockerExecutor`：container 用 `detach=True` 啟動，只有呼叫 `cleanup()` 才會停掉並移除；類別裡是 `delete()`，沒有 `__del__`，所以不會自動清。[SM-DOC]〈Best practices for sandboxes〉特別提醒要清掉 Docker container，免得留下沒人管的 container。
差在哪：harness 開的東西可以活得比 harness 久，還常常是不小心的。
建議：改成「要**保證**活得比 harness 久、掛了有人接手，得是獨立的服務」。

**14.［圖1 內容］in-process 的元件，例如 Read、Edit**
判定：有來源。
依據：[CC-SE]〈Sandboxed Bash tool〉條列第一點；[CC-SB]〈Tools and programs that run outside the sandbox〉第一段：這些 tool 是 Claude Code 自己跑的。
建議：不用改。

**15.［圖1 內容］in-process 的元件和 harness 共用記憶體，它當掉，harness 一起當掉**
判定：推論。
依據：由 process 的定義推出（第 3 條）；列出的來源沒有直接說這句。[F] 沒有談 monolith 裡一個元件拖垮整個 process。
漏洞：「當掉」要指 process 層級的 crash（segfault、記憶體用完）。一般的 exception 攔得住：smolagents 的本機 executor 就是把錯誤攔下來回給 model（[SM-DOC] 範例裡的 `InterpreterError`）。
建議：不用改；要更準可寫「它把 process 弄掛，harness 也一起掛」。

**16.［圖1 內容］本機 MCP server 用 stdin 和 stdout 接，是 subprocess；Bash 也是 subprocess**
判定：有來源。
依據：[M-S] 開頭：兩端用 subprocess 的標準串流溝通，server 從 `stdin` 讀、往 `stdout` 寫。[CC-MCP]〈Option 3〉：stdio server 是你機器上的本機 process。[CC-TR]〈Bash tool behavior〉第一段：不同的指令不共用 shell process。[CC-SE] 比較表第一列：Bash 等指令與它們的子 process。
建議：不用改。

**17.［圖1 內容］Bash 也是「用 stdin 和 stdout 接」**
判定：查不到。
依據：讀過的 Claude Code 文件（[CC-SB]、[CC-SE]、[CC-SR]、[CC-TR]）沒有說 harness 和 Bash 指令之間用什麼接。
建議：stdin／stdout 那句只掛在 MCP server 上；Bash 寫「開一個 process 跑指令、收它的輸出」。

**18.［圖1 內容］subprocess 是 harness 開的，跟著它結束**
判定：說過頭。
依據：對 Claude Code 的 stdio MCP server 成立：[CC-MCP]〈How Claude Code stops a stdio server〉說 session 結束時會通知 server process、等一下、再強制停掉；MCP tasks 那段說 Claude Code 結束時 stdio server 的 process 就停。[M-S]〈Shutdown〉是 SHOULD：client 關掉 stdin、等、再強制結束；server 應該在 stdin 關掉時自己退出。
差在哪：這是 harness 自己做的收尾，不是作業系統的保證（[EXIT]，見第 13 條）；harness 被強制殺掉時不保證。Bash 這邊，[CC-TR]〈When a background command stops〉只說背景指令在回覆結束後會繼續跑到自己結束、被停掉或到時限，沒有說 harness 結束時一定跟著結束。同一章的 Docker executor 是反例（第 13 條）。
建議：改成「harness 結束時會把它一起收掉」，或註明這是 Claude Code 對 stdio MCP server 的行為。

**19.［圖1 內容］subprocess 當掉只回一個錯誤**
判定：推論。
依據：同第 12 條。
建議：不用改。

**20.［圖1 內容］獨立的服務，例如遠端 MCP server；harness 用網路上的 request（HTTP）連過去**
判定：有來源。
依據：[M-H]：每則訊息是對單一 MCP endpoint 的一次 HTTP POST。[CC-MCP]〈Option 1〉：接遠端 MCP server 建議用 HTTP。
建議：不用改。

**21.［圖1 內容］它不是 harness 開的，harness 掛了它還在，別的 harness 也連得上**
判定：有來源。
依據：[M-H] 正文第一句（獨立的 process、多個 client 連線）。「harness 掛了它還在」是從「獨立的 process」推的。
建議：不用改。

### #i1 ¶4 與程式碼

**22.［#i1 ¶4、code1 說明］smolagents 把「執行 code」包在介面後面，換位置只改一個參數；`executor_type` 決定 model 寫的 Python 在哪裡跑**
判定：有來源。
依據：[SM-DOC] 各家的 quick start 都說只要在建立 agent 時加上 `executor_type="..."`。[SM-AG] L1602–1621 `create_python_executor`：依 `executor_type` 回傳不同的 executor 類別。
補充（來源寫的限制）：遠端 executor 不支援 managed agents（[SM-AG] L1612 直接丟例外；[SM-DOC] Approach 1 的 Cons），還要傳 state、裝額外套件、備好帳號。
建議：不用改。

**23.［code1］`CodeAgent(model=model, tools=[])`：預設 `"local"`，在 harness 自己的 process 裡跑**
判定：有來源。
依據：[SM-AG] L1538：`executor_type` 的型別是 `Literal["local", "blaxel", "e2b", "modal", "docker"]`，預設 `"local"`。[SM-LOC]：`LocalPythonExecutor` 是逐步執行 AST 的直譯器，逾時用 thread 做，沒有另開 process。[SM-DOC]〈Local code execution??〉第一句：預設在你的環境裡跑 model 產生的程式碼。
補充：它不是一般的 Python 直譯器，是加了規則的版本（預設不准 import、操作數有上限）。
建議：不用改。

**24.［code1］`executor_type="docker"`：harness 在本機開一個 container，code 送進去跑**
判定：有來源。
依據：[SM-RE] `DockerExecutor.__init__`（L575 起）：`docker.from_env()`（L611）→ 建 image（`build_new_image` 預設 `True`）→ `containers.run(...)`（L655），把 container 的 8888 port 對到 `host`／`port`（預設 `127.0.0.1`、`8888`）→ 用 HTTP 建 kernel、用 WebSocket 送程式碼。
補充：「本機」是預設情況，`docker.from_env()` 照環境變數決定連哪個 Docker daemon。
建議：不用改。

**25.［code1］`executor_type="e2b"`：code 送到 E2B 的雲端 sandbox，只把輸出傳回來**
判定：有來源。
依據：[SM-DOC]〈Running your agent in E2B: quick start〉：model 在本機呼叫，產生的程式碼送到 sandbox 執行，只回傳輸出。[SM-RE] `E2BExecutor`（L338 起）：`self.sandbox.run_code(code)`（L387）。
補充：同一段也說每次 `agent.run()` 開始時會把 agent 的 state 送到 server，所以送過去的不只程式碼，還有變數和 tool 定義。「只把輸出傳回來」說的是回程，沒錯。
建議：不用改。

**26.［code1］三種寫法裡，harness 執行 code 的那一行都一樣：`self.python_executor(code_action)`**
判定：有來源。
依據：[SM-AG] L1729：`code_output = self.python_executor(code_action)`，整個檔案只有這一處呼叫。
建議：不用改。

**27.［code1］整段程式碼照寫能不能跑**
判定：有來源（對過原始碼和文件，沒有實跑）。參數名、預設值、import 都對，有三個條件文章沒寫：
- 第二行要先裝 `smolagents[docker]`、Docker 要在跑；建立 agent 的當下就會建 image、開 container（[SM-RE]）。
- 第三行要先裝 `smolagents[e2b]`、有 E2B 帳號；建立 agent 的當下就會開 sandbox（[SM-RE] L369–373）。
- 沒有收尾。[SM-DOC] 每個範例都用 `with CodeAgent(...) as agent:`，並說明這樣才會清掉 sandbox；照文章的寫法跑完會留一個 container。
建議：code 下面加一句「後兩行要另外安裝、建立時就會開 container／sandbox，實際用請包在 `with` 裡」，或改用 `with` 的寫法。

**28.［#i1 ¶4、¶6、圖3］三種寫法對三個位置，Docker 那一種算「harness 開的 subprocess（加上限制）」**
判定：說過頭（分類不嚴謹）。
依據：[SM-RE] `DockerExecutor`：container 是透過 Docker daemon 開的，不是 harness 的子 process；溝通走 `http://127.0.0.1:8888` 與 `ws://...`，帶 token，不是 stdin／stdout；`detach=True`，harness 結束不會帶走它。
差在哪：它符合「harness 開的」，但不符合圖 1 給 subprocess 的另外兩個描述（用 stdin／stdout 接、跟著 harness 結束）。連線方式反而像圖 1 的「獨立的服務」。[SM-DOC] 自己把 Docker 和 E2B 一起叫 remote execution。
建議：把第二個位置定義成「harness 自己開、自己關的 process 或 container」，並註明連線可能是本機的 socket；或在 code 註解說 container 是透過 Docker daemon 開的、要自己清。

### #i1 ¶5–¶7 與圖 3

**29.［#i1 ¶5、回到開頭］介面讓元件好換，但介面一樣不代表隔離一樣**
判定：推論。
依據：第 22、26 條（同一個介面、同一行呼叫）加第 32 條（本機那一種不可能完全安全）。
建議：不用改。

**30.［圖3 說明］換成 subprocess，權限沒有跟著變小**
判定：有來源。
依據：[CC-SB] 第一段：預設情況下，Claude 跑的 shell 指令能改你能編輯的任何檔案、能連你連得到的任何網站或 server。OS 層的依據見第 33 條。
建議：不用改。

**31.［圖3 列1、#i1 ¶6］in-process：擋在這段 code 和你的檔案之間的只有 harness 自己寫的檢查**
判定：推論，「只有」要加前提。
依據：[SM-DOC]〈Our local Python executor〉：本機 executor 的保護就是直譯器自己的規則。[CC-SB]：Read、Edit 由 permission 規則決定能碰哪些檔案，sandbox 管不到。
漏洞：整個 harness 被關進 sandbox 或 container 時，裡面的 in-process 元件也一起被限制（[CC-SE] 比較表下方那段、〈Sandbox runtime〉）。所以「只有」在 harness 本身沒被關起來時才成立。
建議：加「除非整個 harness 被關進 sandbox」，或寫「在 harness 這個 process 裡面，擋它的只有…」。

**32.［#i1 ¶6］smolagents 的文件寫明：本機的 Python sandbox 不可能完全安全，要可靠的隔離就得用第二、三種寫法，把 code 送到 process 外面**
判定：有來源，轉述準確。
依據：[SM-DOC]〈Our local Python executor〉下方的 WARNING 框：第一句說沒有任何本機 Python sandbox 能完全安全；最後一句說要真正穩固的隔離，唯一的辦法是用 E2B、Docker 這類 remote execution。
補充：「把 code 送到 process 外面」是作者的說法，文件的詞是 remote execution。同頁前面也說沒有任何方案百分之百安全。
建議：不用改。

**33.［圖3 列2、#i1 ¶7］Subprocess 隔開的是記憶體，不是權限；預設用你的身分跑，也繼承 harness 的環境變數（讀得到你的檔案和環境變數）**
判定：有來源。
依據：[FORK]：記憶體空間分開。[PY] `Popen` 的 `env` 參數：沒給的話，預設是繼承目前 process 的環境；`user` 參數有給才會換身分。[CC-SR]〈Default access for sandboxed commands〉表：連 sandbox 裡的指令都拿得到 Claude Code 的環境變數，包含 export 過的 secret。
兩點補充：
- 作者列的 [FORK] 沒有直接說身分和環境變數會繼承，它只說子 process 是父 process 的複本、列了例外。直接說身分的是 [CRED]：fork 出來的子 process 繼承父 process 的 user 和 group ID，execve 時保留。建議把 [CRED] 加進來源。
- 「預設」指作業系統和 Python 的預設。harness 或 SDK 可以改：[MCP-PY] 的 `get_default_environment()` 預設只傳 `HOME`、`LOGNAME`、`PATH`、`SHELL`、`TERM`、`USER` 給 stdio server，其他要另外指定。Claude Code 開 MCP server 時傳不傳完整的環境，讀過的頁面沒有寫。
建議：不用改；要更穩可寫「作業系統的預設是…，有些 harness 會濾掉一部分」。

**34.［#i1 ¶7］Claude Code 的文件說，本機的 MCP server 是用你有的存取權在跑**
判定：有來源，轉述準確。
依據：[CC-SB]〈Tools and programs that run outside the sandbox〉第二段：command hook 和本機 MCP server 在 sandbox 外面跑，存取權和你一樣。[CC-SR]〈What runs outside the sandbox〉的清單也列了本機 MCP server。
建議：不用改。

**35.［#i1 ¶7、圖3 列3］要管住它，得由作業系統對這個 process 加限制，例如只准寫工作目錄、只准連列出的網域**
判定：有來源；例子比文件寫的簡化。
依據：[CC-SB] 第二段：sandbox 是作業系統加在一支執行中程式上的一組限制。[CC-SR] 開頭：作業系統限制指令能寫哪裡、能連哪些 host。
文件寫得比文章細的地方：
- 寫入：除了工作目錄，還有一個暫存資料夾和少數其他資料夾（[CC-SR] 預設表）。
- 網路：作業系統擋掉直接連線，指令改走本機的 proxy，由 proxy 比對網域（[CC-SR]〈Sandbox network proxy〉）。不在清單上的 host 不一定被擋，看 permission mode：可能問你、放行或擋掉。
- 讀取幾乎沒限制：預設讀得到大部分檔案，包含不少 credential 和環境變數裡的 secret（[CC-SB] 預設清單第三點、[CC-SR] 預設表）。
- 預設是關的，要自己開（[CC-SB] 第二段末）。
- [CC-SB] 的警告框（全篇唯一的引文）：「Bash sandboxing isn't a security boundary.」
建議：例子可以留，加一句「預設還是讀得到大部分檔案」。讀者最容易誤會的是「加了 sandbox 就讀不到 credential」。

**36.［#i1 ¶7］這樣限制住的執行環境就是 sandbox，container 和 VM 是更強的限制**
判定：有來源。
依據：[CC-SB] 第二段的定義。[CC-SE]〈Virtual machine〉：專用的 VM 隔得最開，有自己的 kernel。[CC-SB] 警告框與 [CC-SE]：要限制 Claude Code 本身碰得到什麼，就放進 container 或 VM。
兩點補充：
- 文件直接說「最強」的是 VM。container 比 Bash sandbox 強是從兩句合起來讀的：Bash sandbox 不算安全邊界；container 把整個 process 關進去。
- 括號裡的出處「How Claude Code Works〈Sandbox〉」如果指公開的 [CC-HOW]，那一頁沒有叫 Sandbox 的小節，sandbox 的內容在 [CC-SB]／[CC-SE]／[CC-SR]。如果指站內另一堂課，請忽略這點。
建議：確認括號指的是哪一頁。

**37.［#i1 ¶7］In-process 的元件沒有自己的 process，沒辦法單獨對它加這種限制**
判定：說過頭（方向對，「沒辦法」太絕對，又把 Claude Code 的情況寫成通則）。
依據：對 Claude Code 成立：[CC-SB] 說 Read、Edit、Write 是 Claude Code 自己跑的，所以 sandbox 管不到；[CC-SE] 說要連它們一起限制，就把整個 Claude Code process 包進 sandbox runtime 或 container。
反例：Linux 上有以 thread 為單位的限制。[SECCOMP]：filter 掛在 thread 上，要加 `SECCOMP_FILTER_FLAG_TSYNC` 才同步到其他 thread。[LANDLOCK]：規則套在呼叫它的 thread，不會自動套到其他 thread。
反例的限度：同一個 process 的 thread 共用記憶體，被限制的 thread 可以改別的 thread 的資料，所以這種做法擋不住惡意程式碼。實務上的結論和文章一樣。
建議：改成「作業系統的這類限制通常以 process 為單位，in-process 的元件沒有自己的 process，要限制它只能把整個 harness 一起關進去」。

**38.［圖3 列4］獨立的服務：隔著網路把 code 送到 sandbox 服務；那是另一台機器，沒有你的檔案，credential 不放進去就讀不到，但可能連不上**
判定：有來源（對 E2B 這個例子）。
依據：[SM-DOC]〈E2B quick start〉：程式碼送到 sandbox、只回輸出；同節後段說不會把 secret 傳到遠端 sandbox。〈Comparing security approaches〉Approach 1 的 Pros：不必把 API key 傳進 sandbox。[MA]〈Decouple the brain from the hands〉：token 不讓跑生成程式碼的 sandbox 碰到。[F]〈Design for failure〉：服務呼叫可能失敗。
補充：「另一台機器、沒有你的檔案」是遠端 sandbox 服務的性質，不是「獨立的服務」這個位置的性質（見第 10、48 條）。
建議：這一列標成「遠端的 sandbox 服務」。

### #i1 ¶8

**39.［#i1 ¶8］互動導讀〈Execution 服務：誰替 agent 真正動手〉：同一段 Python 在三個位置各跑一次，大約 15 分鐘**
判定：查不到（站內內容，不在公開來源裡，我沒有讀站內檔案）。
建議：由作者自己對一下導讀的實際內容和時間。

### #i1 ¶9

**40.［#i1 ¶9］共用只有獨立的服務給得了：subprocess 是某一個 harness 開的，別的 harness 用不到它**
判定：說過頭（「只有」「用不到」太絕對）。
依據：規格的對比支持常見情況：[M-T] 說 stdio 是 client 啟動的 subprocess 的標準串流；[M-H] 說 HTTP server 能處理多個 client 連線。
反例：決定別人連不連得到的是連線方式，不是誰開的。
- harness 開的 process 如果聽一個 socket，別的 process 就連得上。同章的 Docker executor 把 kernel 開在 `127.0.0.1:8888`（[SM-RE]），拿到 token 的本機 process 都連得上。
- [M-H]〈Security & Endpoint〉第 2 點談到在本機跑的 HTTP server；[M-T]〈Custom Transports〉提到 Unix domain socket。
- [MA]〈Many brains, many hands〉：手能在腦之間傳，理由是每隻手都在同一個通用介面後面、不綁在某個腦上，沒有說是因為誰啟動。
建議：改成「用 stdin／stdout 接的 subprocess 只有開它的 harness 連得到；要共用，它得聽一個別人連得上的位址，這時它其實就是一個服務了」。

**41.［#i1 ¶9］好幾個 agent 要用同一份正在跑的 tool 或 sandbox，它就得是獨立的服務；只是想用同一份程式碼，裝成套件、各跑一份就夠了**
判定：推論。
依據：[F] 的 library／service 區分；[M-H] 的多 client；[MA] 的 many hands。
漏洞：同第 40 條，「就得是」要看怎麼定義獨立的服務。
建議：跟第 40 條一起改。

**42.［#i1 ¶9］Claude Code 把 session 寫成本機的檔案，harness 當掉可以重開一個接著做**
判定：有來源。
依據：[CC-HOW]〈Work with sessions〉：對話邊做邊存在本機，每則訊息、tool 使用與結果寫進 `~/.claude/projects/` 底下的 JSONL 檔。〈Resume or fork sessions〉：`claude --continue`／`--resume` 用同一個 session ID 接著寫。
補充：文件講的是 resume，沒有直接講 crash 之後；「當掉可以重開」是從「邊做邊寫」加「可以 resume」推的。
建議：不用改。

**43.［#i1 ¶9］機器或 container 沒了，檔案也跟著沒了，導讀的例子就是這樣**
判定：有來源。
依據：[MA]〈Don't adopt a pet〉：container 一失敗，session 就丟了。
建議：不用改。

**44.［#i1 ¶9］要撐過這種失敗，紀錄得放到另一台機器上的服務**
判定：推論。
依據：[MA]〈Recovering from harness failure〉：session 紀錄在 harness 外面，所以 harness 裡沒有東西需要撐過 crash。文章只說在 harness 和 container 外面、事件從他們的 server 取，沒有寫「另一台機器」。
漏洞：只要撐過 container 消失，掛一個不跟 container 一起消失的磁碟也行；要撐過整台機器消失才需要另一台機器。
建議：不用改，或寫「放到 container 外面、機器壞了也還在的地方」。

### #i1 ¶10

**45.［#i1 ¶10］process 外的呼叫比 in-process 貴，所以介面要設計得比較粗，一次呼叫多做一點**
判定：有來源，轉述準確。
依據：[F]〈Componentization via Services〉談缺點那段：遠端呼叫比 in-process 的貴，所以遠端 API 要比較粗粒度。
建議：不用改。

**46.［#i1 ¶10、¶9 標題］每往外一層都更貴：函式呼叫 → 兩個 process 之間的訊息 → 網路上的 request**
判定：推論。
依據：[F] 只分 in-process 和 remote 兩層，沒有比較本機 process 之間和跨網路。第三層的排序是通識。
漏洞：「都」有例外。每次呼叫都新開一個 process 的做法，可能比打一個已經在跑的服務慢；本機的 HTTP 和 pipe 差距很小。
建議：「都更貴」改成「通常更貴」。

**47.［#i1 ¶10］對方也可能不在：subprocess 會當掉，服務會連不上，每一次呼叫都要處理失敗**
判定：有來源。
依據：[F]〈Design for failure〉：任何服務呼叫都可能因對方不在而失敗，client 要處理。[M-S]〈Unexpected Termination〉。
建議：不用改。

**48.［#i1 ¶10］獨立的服務開在網路上，還得自己驗證連進來的是誰**
判定：說過頭。
依據：[M-H]〈Security & Endpoint〉第 2 點：在本機跑的 server 應該只綁 localhost。也就是規格預期有不對外的 HTTP server。[M-T]〈Custom Transports〉：可以走 Unix domain socket。
差在哪：獨立的服務不一定開在網路上。「還得」也比來源強：規格對認證用的是 SHOULD（第 49 條）。
建議：改成「獨立的服務只要別人連得到，就該驗證連進來的是誰」。

**49.［#i1 ¶10］MCP 的規格要求 HTTP 的 server 檢查 request 的來源，並且應該做認證**
判定：有來源；「要求」對 MUST、「應該」對 SHOULD，對得準。「來源」兩個字容易讀錯。
依據：[M-H]〈Security & Endpoint〉第 1 點：server 必須（MUST）驗證所有連線的 `Origin` 標頭，用途是防 DNS rebinding；標頭存在但無效時必須回 403。第 3 點：server 應該（SHOULD）對所有連線做適當的認證。
差在哪：
- 「來源」是 HTTP 的 `Origin` 標頭，瀏覽器帶的、表示是哪個網站發出的 request。不是對方的身分，也不是來源 IP。
- 規格在那一節末尾寫的威脅是：惡意網站透過使用者的瀏覽器去打**本機的** MCP server。所以這條 MUST 主要是保護本機跑的 server，和上一句「開在網路上」對不上。真正對應「驗證是誰」的是第 3 點，強度只有 SHOULD。
建議：改成「檢查 request 的 `Origin` 標頭（防惡意網頁借瀏覽器打進來），並且應該做認證」。

### #i1 ¶11

**50.［#i1 ¶11］Lewis 與 Fowler 的文章給了一個拆成服務的理由，scale：全在同一個 process 裡，負載上來只能整份一起加機器；拆成服務才能只加吃緊的那一個**
判定：有來源。
依據：[F] 開頭講 monolith 的那段：可以在 load balancer 後面跑很多份來水平擴展；擴展時得擴整個應用，不能只擴需要資源的部分。Figure 1 後面那段：service 可以獨立部署、獨立擴展。
補充：文章說「一個理由」，沒錯。但 [F] 在〈Componentization via Services〉明寫的「主要理由」是可以獨立部署；scale 是開頭列的幾個不滿之一，另外兩個是改一小處要整個重新部署、模組邊界守不住。Figure 1 圖內的字我讀不到。
建議：不用改；怕讀者以為 scale 是該文的主要論點，可加「其中一個」。

**51.［#i1 ¶11］照這個理由推，agent 不多、流量不大時就不必拆**
判定：推論（作者自己標明是推的）。
依據：[F] 沒有這句。它在〈Are Microservices the Future?〉提到「先從 monolith 開始」的主張，是當成別人的說法轉述，沒有講流量小就不必拆。
漏洞：只有把 scale 當成唯一理由時才推得出。[F] 自己還列了別的理由。文章緊接著說第 2 章是反例，所以這句是鋪墊。
建議：不用改。

**52.［#i1 ¶11］第 2 章的案例是反例：它拆開的理由和 agent 的數量無關**
判定：推論。
依據：[MA]〈Don't adopt a pet〉列的問題：container 掛了 session 就丟、沒回應的 container 要人工救、卡住的 session 難查、要進 container 除錯但裡面有使用者資料、接不到客戶 VPC 裡的資源。沒有一項是負載或數量。
漏洞：原文沒有說「和數量無關」。文章標題就有 Scaling，〈Many brains, many hands〉把能開很多 harness 寫成拆開後的結果。「把 container 當寵物養」這個問題本身也是 container 多了才痛。
建議：改成「它列的理由是可靠、除錯、安全，不是負載」。

### 同一頁其他地方

**53.［導讀］邊界：同一個 process 裡中間什麼都沒隔；分到兩個 process、兩台機器就各隔一層；隔了哪一層，決定什麼掛了還能續跑、model 寫的程式碼碰得到什麼**
判定：推論。
依據：[FORK]（記憶體分開）、[MA]（container 掛了 session 丟；credential 放在 sandbox 碰不到的地方）。
漏洞：分成兩個 process 只隔開記憶體和 crash，碰得到的檔案沒變，第 7 段自己說了。這句讀成「隔了哪一層有影響」沒問題。
建議：不用改。

**54.［第 2 章］第 1 章說元件搬到 process 外面每次呼叫都更貴，照這樣推，拆開之後應該變慢**
判定：推論（是鋪墊，和第 1 章第 10 段一致）。
依據：[MA]〈Many brains, many hands〉：拆開後 p50 TTFT 降了約 60%、p95 降超過 90%，原因是 container 改成 tool call 需要時才開，不用每個 session 先等它建好。原文沒有比較單次呼叫的成本。
提醒：變快的是「到第一個 token 的時間」，不是每次跨邊界的呼叫變快。兩件事別寫混。
建議：不用改。

**55.［回到開頭］同一個 process 裡用函式呼叫，最簡單，也最快，但一塊當掉就一起當掉**
判定：推論。
依據：[F]（in-process 的呼叫比較便宜）；[MA]〈Don't adopt a pet〉說單一 container 的好處是改檔案就是直接的 syscall、不用設計服務邊界；第 15 條。
建議：不用改。

**56.［回到開頭］Subprocess 當掉不會拖垮 harness，但它預設讀得到你的檔案和 credential，要另外加限制**
判定：有來源。
依據：第 12、30、33 條；[CC-SR] 預設表（讀得到 credential 檔、環境變數裡的 secret）。
補充：Claude Code 的 Bash sandbox 開了之後，預設仍然讀得到大部分檔案和環境變數，只藏起一批常見的 credential 位置（[CC-SR]〈Credentials hidden by default〉）。所以「加了限制」不等於「讀不到 credential」。
建議：不用改，或把「加限制」寫成「把 credential 擋掉」。

**57.［回到開頭］獨立的服務活得比 harness 久，好幾個 agent 可以共用**
判定：有來源。
依據：[M-H] 正文第一句；[MA]〈Many brains, many hands〉。
建議：不用改。

**58.［回到開頭］代價是服務之間多了呼叫和故障**
判定：有來源。
依據：[F]〈Componentization via Services〉的缺點段與〈Design for failure〉：為服務失敗做設計，比 monolith 多出複雜度。
建議：不用改。

**59.［回到開頭］一個 request 出錯要到好幾個服務找 log**
判定：查不到。
依據：列出的來源沒有這句。[F] 最接近的是提到 microservice 團隊會替每個服務各架一套監控和 logging，沒有說查錯要跨服務找 log。[MA] 的說法方向相反：它說合在一個 container 時最難查，harness 的 bug、事件串流掉封包、container 離線看起來都一樣；拆開之後 container 壞掉會變成一個明確的 tool call 錯誤。
建議：補來源，或改成來源撐得住的說法（「每個服務都要有自己的監控和 log」）。這一句也和第 2 章的案例互相打架，值得留意。

### 版本

**60.［來源清單］MCP 規格現行版本是 2026-07-28**
判定：有來源。
依據：[M-V]〈Revisions〉：current 的版本是 2026-07-28。三個 transport 頁面的網址和內容都是這一版。
補充：[M-H] 開頭的 NOTE 說這一版拿掉了 GET stream endpoint 和協定層的 session。文章沒提到這兩樣，不受影響。
建議：不用改。
