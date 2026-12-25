# l03-2 查證結果：不是 OK 的（#i5 到 #i8）

## 過期｜#i6 ¶12（同一個說法還出現在：#i1 表1 列2 ‹一次幾個›，見 l03-1.md 第 1 條；題庫 k2.6）
頁面寫：層數之外，同時跑的數量也有上限，預設 20 個
來源說：v2.1.349 起，記憶體超過 4 GB 的機器預設 64 個，4 GB 以下 32 個。　https://code.claude.com/docs/en/sub-agents.md 〈Concurrent subagent limit〉、https://code.claude.com/docs/en/env-vars.md
為什麼不是我看錯：env-vars 頁同一個變數 CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS 也寫 64／32，並註明舊版才低到 20。
讀者會弄錯什麼：以為預設就擋在 20 個，低估一次派工最多會燒掉多少 token。
建議改成：層數之外，同時跑的數量也有上限，預設 64 個（記憶體 4 GB 以下的機器 32 個）
把握：高

## 錯｜#i6 表2 列1 ‹情況 / 為什麼›（同一個說法還出現在：#i6 ¶1「return 之後就釋放」、#i6 圖1 的 aria 與圖上的字「做完，subagent 的 context 就丟掉」、#i7 ¶3「subagent 交出摘要就結束」）
頁面寫：subagent 做完就結束；每討論一輪，就要再派一個、再從零收集 context
來源說：做完的 subagent 可以請 Claude resume，它保留完整的對話歷史，包括之前的 tool 結果。每次「呼叫」才是新的一個。內建的 Explore、Plan 可能沒有 ID 可以 resume。　https://code.claude.com/docs/en/sub-agents.md 〈Resume subagents〉
為什麼不是我看錯：這一節不需要打開 agent teams。「要來回討論就留在主對話」這個結論官方也這樣寫，沒有錯；錯的是頁面給的理由。
讀者會弄錯什麼：要接著問同一個 subagent 時重派一個，把已經讀過的檔案再讀一次、再付一次錢。
建議改成：
- 表2 列1：每一輪都要主 agent 轉手，回來的又只有摘要（要接著問，叫主 agent resume 同一個 subagent，不要重派）
- ¶1：函式有自己的區域變數，呼叫者只拿到回傳值
- 圖1（aria 與圖上的字）：做完，中間讀的東西不會進主對話
- #i7 ¶3：原因是 subagent 只把摘要交回主 agent；
把握：高

## 錯｜#i5 ¶5（相關：#i5 ¶3「傳話……都靠你」、#i1 表1 列1「要你搬」）
頁面寫：現在有 cross-session messaging 可以讓 agent 代傳，但什麼時候該傳仍是你決定。
來源說：Claude 可以自己決定要傳，不必有人叫它；你也可以指定它傳。　https://code.claude.com/docs/en/cross-session-messaging.md
為什麼不是我看錯：文件的原句是「Claude can decide to send a message without being asked」，和頁面的後半句相反。
讀者會弄錯什麼：以為幾個 session 之間一定不會自己講話，看到別的 session 傳來的內容或多出來的 token 時找不到原因。
建議改成：發現多半要靠你搬過去；現在有 cross-session messaging，agent 覺得別的 session 用得到時會自己傳，但它不保證每次都傳，重要的還是你要確認。
把握：高

## 過頭｜#i5 ¶3（約 3 個 session）
頁面寫：手動平行的上限：約 3 個 session
來源說：官方的使用建議是 3 到 5 個；「3 個」出自課程筆記。　https://support.claude.com/en/articles/14554000-claude-code-power-user-tips （l03-1 查到的，這裡沒有重開）
為什麼不是我看錯：細節見 l03-1.md 第 2 條，要和 #i1 一起改。
讀者會弄錯什麼：以為開第 4、5 個就超過建議。
建議改成：約 3 到 5 個 session
把握：高（跟著 l03-1 那一條）

## 錯｜#i5 收合 x2 ¶7（變動越晚到，預算越少）
頁面寫：晚期預算少（每個場景都有固定的步數上限，變動越晚到，剩下能重做的步數越少）
來源說：預算是分岔之後才開始算的，每個時間點都一樣：論文寫每條 1,000,000 token；repo 的 runner 在分岔後固定跑 branch_steps 步，變動前的步數另計。　https://arxiv.org/html/2610.32196v1 、https://github.com/JeixHuang/SWE-Shift 的 src/swe_shift/runner/paired.py 與 cases/public/*/case.json
為什麼不是我看錯：120 個 case.json 都把 prefix_steps 和 branch_steps 分開寫；runner 的迴圈只看 branch_steps。論文說隨時間點改變的是執行階段、累積的 context 和剩下的工作。
讀者會弄錯什麼：以為晚期掉分是步數不夠，多給步數就救得回來。論文另外量過加預算（4.6.2，五個系統、不分時間點）：從 100 萬加到 400 萬 token，每加倍只多 0.79–2.67 個百分點，再往上幾乎不動。
建議改成：下降可能混了兩個原因：計畫固著（agent 照著做到一半的舊計畫繼續做，不改計畫）和累積的東西多（變動越晚到，context 裡的舊內容越長、要重做的工作越多；分岔之後的預算每個時間點都一樣）
把握：高

## 錯｜#i7 ¶4（CooperBench 和誰比）
頁面寫：成功率平均比各自單獨做低 30%（相對值：單獨做成功 10 次，一起做約剩 7 次）
來源說：比較的對象是「一個 agent 把兩個 feature 都做完」，不是兩個 agent 各做各的。　https://arxiv.org/html/2601.13295 第 4 節（Solo baseline）
為什麼不是我看錯：摘要也寫 performing both tasks individually；第 4 節明說 Solo 是兩件都交給同一個 agent。30% 是相對值，這一點頁面對。
讀者會弄錯什麼：漏掉更有用的結論：同樣兩個 feature，交給一個 agent 做完，比拆給兩個 agent 更容易成功。
建議改成：成功率平均比一個 agent 自己做完兩個 feature 低 30%（相對值：一個 agent 做成功 10 次，兩個一起做約剩 7 次）
把握：高

## 錯｜#i7 ¶11（同一個說法還出現在：#i7 ¶10 的小標「Optimistic locking」）
頁面寫：這叫 optimistic locking（樂觀鎖）：先做，衝突時才處理……它的弱點是 stale lock
來源說：樂觀鎖不持有鎖，做完要寫回時才檢查有沒有衝突；先拿到鎖再做事的是悲觀鎖，鎖沒人釋放是悲觀鎖的問題。　https://martinfowler.com/eaaCatalog/optimisticOfflineLock.html 、https://martinfowler.com/eaaCatalog/pessimisticOfflineLock.html
為什麼不是我看錯：這個做法是先寫 lock file 認領、做完才刪，整段工作都持有鎖。只有「認領」那一次 push 是先做、撞到才處理。Carlini 的原文沒有用 optimistic 這個詞。
讀者會弄錯什麼：把兩種鎖的優缺點對調：以為選樂觀鎖要處理 stale lock，或以為 lock file 不會擋住別人。
建議改成：
- ¶11：搶鎖那一下是 optimistic：先 commit，push 時才知道有沒有撞到，不用中央的管理者。搶到之後，lock file 就是一般的鎖，所以有一般鎖的弱點 stale lock：
- ¶10 小標：Lock file：沒有 lead 時，agent 用 git push 搶任務
把握：高

## 過期｜#i7 圖1 內容（Task list；圖上的字「共用；一題只有一人領得到」「自己認領工作」也是）
頁面寫：Task list 是共用的任務清單，teammate 認領任務，用 file lock 防止搶同一題。
來源說：共用清單只給有 Task tools 的 agent；沒有的改用傳訊息協調。Task tools 預設只有 Opus 4.7、Sonnet 4.6、Haiku 4.5 和更早的 model 才有（v2.1.268 起），其他要自己打開。　https://code.claude.com/docs/en/agent-teams.md 〈Assign and claim tasks〉、https://code.claude.com/docs/en/tools-reference.md 〈Task tool availability〉
為什麼不是我看錯：架構表仍列四個零件，但 Task list 那一列加了這個條件。file lock 那一句，現行頁面用 lock 搜尋已經找不到。
讀者會弄錯什麼：用新的 model 開 team，等 teammate 自己從清單領工作，結果沒有清單，工作要靠 lead 用訊息指派。
建議改成：Task list 是共用的任務清單，teammate 做完一件就自己領下一件；較新的 model 預設沒有這組 Task tool，成員只靠訊息協調，要清單就設 CLAUDE_CODE_ENABLE_TODO_TOOLS=1。圖上的字改「共用；要有 Task tool」
把握：高（條件）；中（file lock 是不是真的拿掉了，文件只是不再寫）

## 過頭｜#i6 註 n-claude-code ¶2（plan mode）
頁面寫：model 只能讀檔和搜尋，先提出一份計畫，你核准後才動手。
來源說：plan mode 裡 Claude 也會跑 shell 指令來探索。檔案工具的編輯通常會擋，但規劃時跑的 shell 指令可以改到檔案。　https://code.claude.com/docs/en/permission-modes.md 〈Analyze before you edit with plan mode〉
為什麼不是我看錯：文件直接寫「a shell command that runs during planning can change your files」。
讀者會弄錯什麼：把 plan mode 當成唯讀的保證，在不能動的 repo 或正式環境裡放心讓它跑。
建議改成：model 先讀檔、搜尋、跑指令探索，提出一份計畫，你核准後才改檔（擋的是編輯檔案的工具，shell 指令仍可能改到檔案）
把握：高

## 過頭｜#i8 ¶13、#i8 圖3 內容（「保證」包到哪裡）
頁面寫：每張 Ticket 獲准做的範圍和能用的工具，都由 host 的程式碼檢查；圖上：model 被說動了，這一層也改不了
來源說：請求在不在範圍內，由 Executor（worker 這個 model）判斷。Worker 以操作者的 OS 帳號跑指令，不必核准；目錄和 wrapper 只是預設值，不是安全邊界，用絕對路徑就能執行被擋的程式。　https://github.com/deepseek-ai/dsh-superagent-prototype 的 docs/002-authorization.md〈Resume and stop〉、003-execution.md、004-prompts.md
為什麼不是我看錯：002 開頭確實寫 host enforces allowed lists, rules and Mandates，但它檢查的是 Mandate 有沒有效、誰能建立或撤回，不是 worker 做的每件事有沒有超出範圍。身分、tool 參數、回話用途與長度那幾項是對的。
讀者會弄錯什麼：以為 issue 裡的 prompt injection 碰不到操作者的機器，就把它裝在有正式金鑰的電腦上。
建議改成：
- ¶13：發話的人在不在名單上、Ticket 是不是還有效、tool 的參數，都由 host 的程式碼檢查；一個要求算不算在 Ticket 的範圍內，仍由 worker 判斷，worker 跑的指令也是用操作者的帳號執行，沒有沙箱。
- 圖3 aria 的「權限、這張 Ticket 能用的工具和參數」後面補「不包含 worker 在本機跑的 shell 指令」
把握：中

## 過頭｜#i8 表1 列4 ‹能起頭工作嗎›（CI 結果）
頁面寫：其他 bot、CI 結果：不能
來源說：default branch 的 CI 結果可以設成候選，預設是忽略；開關在 auto 時，評估通過就會接。不在名單上的 bot 才是一律不能。　docs/002-authorization.md〈Admission〉
為什麼不是我看錯：admission table 的列包含 the default branch's CI，並說明 CI 沒有發話的人，所以只有最後一格可以選 inferred 或 ignore。同頁 ¶4 也用「看到 CI 紅了自己去修」當例子，和這一格矛盾。
讀者會弄錯什麼：以為它做不到「main 的 CI 紅了自己開工」，或打開之後不知道 CI 會起頭工作。
建議改成：其他 bot 不能；default branch 的 CI 預設不能，可以設成候選
把握：高

## 過頭｜#i8 表1 列2 ‹之後怎麼走›（不在名單上的人）
頁面寫：預設不理。
來源說：在已經有 Ticket 的討論串上，任何人的留言都會送給那張 Ticket 的 worker，也能把已經結束的 Ticket 叫醒，不必再評估；要不要做由 worker 判斷。　docs/002-authorization.md〈Subscriptions〉〈Resume and stop〉
為什麼不是我看錯：這張表問的是「起頭新工作」，那一欄「不能」是對的；但「之後怎麼走」寫預設不理，既有的串上不是這樣。
讀者會弄錯什麼：在公開的 repo 上，以為名單外的人說什麼 agent 都看不到，沒有防到留言裡的 prompt injection。
建議改成：預設不理；但在已經有 Ticket 的串上，任何人的留言都會送給 worker，由它判斷要不要做。團隊可以指定例外的地方……（後面不變）
把握：中

## 錯｜#i8 圖1 內容（aria-label；圖上的字沒有這句）
頁面寫：主 Session，判斷發話的人在不在名單上、開 Ticket，只路由、不讀 code
來源說：查名單的是 host 的 gate，是程式碼，不是主 Session 這個 model。主 Session 拿到的已經是通過的候選。　docs/002-authorization.md〈Two paths for a Trigger〉、prompts/orchestrator.md
為什麼不是我看錯：同頁 ¶13、¶14 和圖3 都寫由 host 檢查，只有這句 aria 不同。
讀者會弄錯什麼：用讀屏的人會以為授權靠 model 判斷，剛好和這一章要講的相反。
建議改成：主 Session，接過 host 已經查過名單的留言，開 Ticket，只路由、不讀 code
把握：高

## 過頭｜#i8 ¶10（14 個工具全是路由用的）
頁面寫：主 Session 的 14 個工具全是路由用的，prompt 明文禁止它讀程式碼、看 log、寫實作計畫。
來源說：14 個是 dsh-superagent 自己加的 application tool，裡面還有改設定和 prompt 的三個；主 Session 另外有 bash、read 等工具。文件明說不讀程式碼是 prompt 規則，不是工具限制。　docs/007-architecture.md〈Main Session tools〉
為什麼不是我看錯：同一段後面說 sleep 和超過 30 秒的 shell 會被擋，也表示它有 shell。
讀者會弄錯什麼：以為 router 的邊界是靠「不給工具」守住的，照抄時以為已經有保證。
建議改成：主 Session 自己的 14 個工具用在路由、回話和設定；它其實也有 bash 和讀檔的工具，不讀程式碼、不看 log、不寫實作計畫只靠 prompt 規定。
把握：中

## 過頭｜#i8 ¶11（只有兩條路進得來）
頁面寫：Worker 彼此不講話，外來的資訊只有兩條路進得來。
來源說：這兩條是系統「送進來」的路。Worker 還有搜尋、web、gh 等工具，可以自己去讀外面的內容。　docs/007-architecture.md〈Executor tools〉、docs/003-execution.md
為什麼不是我看錯：訂閱和短訊兩條路本身沒寫錯，也確實不帶權限；問題只在「只有」。
讀者會弄錯什麼：檢查 prompt injection 的來源時，只看這兩條，漏掉 worker 自己抓的網頁和 issue。
建議改成：Worker 彼此不講話，系統自動送進來的資訊只有兩條路（worker 自己用工具去讀的不算）。
把握：中

## 過頭｜#i7 ¶9（同一支 workflow 再跑一次）
頁面寫：有 subagent 失敗時，你把同一支 workflow 再跑一次：上次做完的 subagent 平常不重做，直接回存下的結果。
來源說：要接回的是那一次 run：在 /workflows 打開它按 p，或請 Claude 用同一支 script relaunch。　https://code.claude.com/docs/en/workflows.md 〈Resume a run〉
為什麼不是我看錯：兩種例外和下面的圖都和文件一致，只有「怎麼重跑」少了條件。直接再打一次 /audit-routes 會不會用舊結果，文件沒有寫；存下的結果綁在那一次 run。
讀者會弄錯什麼：重新打一次指令，500 個 subagent 全部重做、重付。
建議改成：有 subagent 失敗時，在 /workflows 打開那一次執行按 p，或請主 agent 用同一支 script 接著跑：
把握：中

## 查不到｜#i7 ¶8、#i7 code2 內容（/workflows 裡的 token 數）
頁面寫：看 /workflows 裡的 token 數再決定要不要擴大；每個階段幾個 agent、各花多少 token
來源說：現行文件的進度畫面列的是每個階段的 agent 數，點進去看得到 prompt、tool call 和結果，沒有提 token。Token 只出現在超過 25 個 agent 或預估超過 150 萬 token 的警告。「先拿小範圍試跑」文件有寫。　https://code.claude.com/docs/en/workflows.md 〈Watch the run〉〈Cost〉
為什麼不是我看錯：workflows.md、commands.md、agents.md 都找過。也可能畫面上還有、只是文件不再寫，所以報「查不到」，不報「錯」。
讀者會弄錯什麼：打開 /workflows 找不到數字，就不知道怎麼估花費。
建議改成：¶8「它建議先拿一個小範圍試跑，用 /usage 看花了多少再決定要不要擴大」；code2「跑起來之後看進度：每個階段幾個 agent、各做了什麼」
把握：中

## 過頭｜#i7 ¶7（同一個前提還關係到：#i7 ¶5、#i7 圖3 內容的「替每個檔案開一個 subagent」）
頁面寫：開 500 個就讀 500 次
來源說：workflow 有規模建議，預設是目標少於 10 個 agent（Pro 是少於 5 個）。那是給 Claude 的建議、不是上限，prompt 講明別的規模就會蓋過。　https://code.claude.com/docs/en/workflows.md 〈Set a size guideline〉
為什麼不是我看錯：官方的範例仍是一個檔案一個 subagent，頁面的計算沒有錯；少的是「預設不會自己開到 500 個」。
讀者會弄錯什麼：以為直接說「搬 500 個檔案」就會一個檔案一個，結果 Claude 把很多檔案塞給幾個 agent。
建議改成：在「可以讓一個 subagent 一次做好幾個檔案」後面加「（預設就偏向這樣：目標少於 10 個 agent，要一個檔案一個得在 prompt 講明，或在 /config 改）」
把握：中

## 過頭｜#i5 收合 x2 code1 內容（worktree-feat-auth..main）
頁面寫：先用 git log --oneline worktree-feat-auth..main 看 main 多了哪些 commit
來源說：claude -w 預設從 remote 的 default branch 開 worktree，不是從本機的 main。　https://code.claude.com/docs/en/worktrees.md 〈Choose the base branch〉
為什麼不是我看錯：本機的 main 要有人 pull 才會動。同事 push 之後沒有 fetch，這條指令會列不出他們的 commit，後面的 git diff 也一樣。
讀者會弄錯什麼：看到「main 沒有新 commit」就放心合併，漏掉這個例子要防的那種情況。
建議改成：先 git fetch origin，再用 git log --oneline worktree-feat-auth..origin/main……；git diff --stat origin/main...worktree-feat-auth……；把 origin/main merge 進來
把握：中

## 過頭｜#i7 ¶13（merge conflict）
頁面寫：Merge conflict。很頻繁。
來源說：conflict 確實頻繁，但報告接著說 Claude 自己解得掉。　https://www.anthropic.com/engineering/building-c-compiler
為什麼不是我看錯：頁面把它列在「和協調有關的限制」，只留了前半句。
讀者會弄錯什麼：以為 conflict 是這個做法行不通的原因；報告裡真正讓平行失效的是下一條，同一個 kernel 錯誤。
建議改成：Merge conflict。很頻繁，但 agent 多半自己解得掉。
把握：中

## 過期｜#i6 ¶10、#i6 表1 列2 ‹派出去的是誰›（Plan）
頁面寫：Plan 在 plan mode 裡做研究；搜 codebase、做研究
來源說：Plan 現在的說明是設計實作計畫的 agent，不只收集資料。　https://code.claude.com/docs/en/sub-agents.md 內建 subagent 一節
為什麼不是我看錯：以前的文件寫的是替 plan mode 做研究，頁面當時沒錯。
讀者會弄錯什麼：想要一份計畫時不知道可以派 Plan，只把它當搜尋用。
建議改成：Plan 在 plan mode 裡讀 code、設計實作計畫；表格「搜 codebase、設計計畫」
把握：低

## 過期｜#i6 code2 內容（@-mention）
頁面寫：@-mention：一定會派這個 subagent
來源說：現行文件寫 @ 是叫 Claude 派這個 subagent 做一件事，沒有再寫保證。　https://code.claude.com/docs/en/sub-agents.md
為什麼不是我看錯：可能只是改寫法，行為沒變；所以把握低。
讀者會弄錯什麼：把 @ 當成保證，沒有檢查它到底有沒有派。
建議改成：@-mention：指定派這個 subagent；一樣只影響這一次
把握：低

## 重開過的來源
https://code.claude.com/docs/en/sub-agents.md 　同時上限 64／32、resume 保留完整歷史、Plan 的說明改了、巢狀預設 3 層
https://code.claude.com/docs/en/env-vars.md 　CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS 的預設 64／32，舊版 20
https://code.claude.com/docs/en/worktrees.md 　-w 從 remote 的 default branch 開；.worktreeinclude 只對 Claude Code 開的有效
https://code.claude.com/docs/en/agent-view.md 　仍是 research preview；分組名稱一致
https://code.claude.com/docs/en/cross-session-messaging.md 　Claude 可以自己決定傳
https://code.claude.com/docs/en/agent-teams.md 　四個零件、3–5 人、同檔互蓋；共用清單要有 Task tools
https://code.claude.com/docs/en/tools-reference.md 　Task tools 預設只給 Opus 4.7、Sonnet 4.6、Haiku 4.5 和更早的 model
https://code.claude.com/docs/en/workflows.md 　同時 16、總共 1,000、resume 的做法、規模建議預設少於 10 個、audit-routes 範例
https://code.claude.com/docs/en/agents.md 　四種做法的比較表；teammate 之間不隔離 worktree
https://code.claude.com/docs/en/permission-modes.md 　plan mode 會跑 shell 指令，可能改到檔案
https://code.claude.com/docs/en/memory.md 　CLAUDE.md 的位置與載入時機
https://code.claude.com/docs/en/costs.md 　/usage 顯示目前 session 的 token
https://arxiv.org/html/2610.32196v1 　SWE-Shift 的設計、Table 5、4.6.1、4.6.2、預算
https://github.com/JeixHuang/SWE-Shift 　results.json 的 PSR、T10–T90；case.json 的可見度與步數；runner 的迴圈
https://yage.ai/share/git-worktree-agent-merge-flush-en-20261029.html 　評論的兩個建議，和頁面轉述一致
https://arxiv.org/html/2601.13295 　CooperBench：Solo 是一個 agent 做兩個 feature；平均低 30%
https://www.anthropic.com/engineering/building-c-compiler 　16 個 agent、約 100,000 行、略低於 20,000 美元、鎖檔流程、限制
https://martinfowler.com/eaaCatalog/optimisticOfflineLock.html 　樂觀鎖在 commit 時才檢查衝突
https://martinfowler.com/eaaCatalog/pessimisticOfflineLock.html 　悲觀鎖先拿鎖再做
https://en.wikipedia.org/wiki/Optimistic_concurrency_control 　樂觀的做法不持有鎖
https://github.com/deepseek-ai/dsh-superagent-prototype 　README、docs/000 到 008（九份共 28,320 詞）、prompts/、src/policy.ts 與 src/limits.ts（maxWorkers 預設 3、上限 16）
