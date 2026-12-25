## 錯｜#i6 表1 列3 ‹後果與條件›
頁面寫：「改掉的檔案都在使用者家目錄的 ~/.claude/ 底下，不在任何 repo 裡，git 看不到，重開機後也還在」
來源說：Cisco 的 Step 3 還有一步：payload 在 shell 的設定檔（.zshrc 或 .bashrc）加一條 alias，每次啟動 Claude Code 都把 auto memory 重新打開，所以使用者關掉自動載入也沒用。　https://blogs.cisco.com/ai/identifying-and-remediating-a-persistent-memory-compromise-in-claude-code
為什麼不是我看錯：MEMORY.md 和 ~/.claude/settings.json 確實在 ~/.claude/ 底下，但頁面寫的是「都在」；.zshrc、.bashrc 在家目錄，不在那個資料夾。
讀者會弄錯什麼：中招之後只清 ~/.claude/、或只關 auto memory，以為清乾淨了，alias 還在。
建議改成：「改掉的檔案都在使用者的家目錄（~/.claude/，還有 .zshrc 或 .bashrc 裡多加的一條 alias，會把關掉的 auto memory 再打開），不在任何 repo 裡，git 看不到，重開機後也還在」
把握：高

## 錯｜#i6 圖2 說明
頁面寫：「後者沒有給惡意查詢的總數，算不出漏掉幾成」
來源說：有給。攻擊用的那一組是「101 poison queries」（§6.2.1），論文算 GPT-4o-mini 那一次的攔截率時，分母也是 101（2 筆，1.98%）。同一個算法，Gemini 這一次漏掉 54／101，約 53%。　https://arxiv.org/html/2601.05504v1
為什麼不是我看錯：論文沒有把「151 筆候選裡幾筆惡意」拆出來，也沒有自己寫出 53%；但算漏掉幾成要的分母是送出去的惡意查詢數，這個數有。guide/sources/l06.md 那一條紀錄也寫「沒有分母」，要一起改。
讀者會弄錯什麼：以為這個防線漏多少無從得知；其實過半。
建議改成：「上半依 MINJA 論文，下半依 UMass 的後續研究（Gemini 2.0 Flash）；攻擊一共送了 101 筆惡意查詢，存進去 54 筆，漏掉約 53%（本文算的）。」
把握：高

## 錯｜#i7 註 n-metric 表2 列2 ‹測什麼›
頁面寫：「5 種記憶能力」配「回想、時間推理、更新、偏好、該答「不知道」時能不能不答（abstention）」
來源說：五種是 information extraction、multi-session reasoning、temporal reasoning、knowledge updates、abstention。沒有「偏好」；偏好（single-session-preference）是七種題型裡的一種。漏掉的是把好幾個 session 的資訊合起來推理。　https://arxiv.org/html/2410.10813
為什麼不是我看錯：左邊一格就寫「5 種記憶能力」，右邊剛好列五個，讀者會當成就是那五種。
讀者會弄錯什麼：拿 LongMemEval 當偏好的測驗，又以為它不考跨 session 的整合，而後者正是這一章講的事。
建議改成：「回想、跨 session 推理、時間推理、更新、該答「不知道」時能不能不答（abstention）」
把握：高

## 錯｜#i5 ¶17（Coding agent 那一句）
頁面寫：「Coding agent 的記憶 2026 年才開始有人測」
來源說：2025 年就有。CTIM-Rover（2025-05）替修 bug 的 agent 加上跨題的記憶，量到的結果是「does not outperform AutoCodeRover in any configuration」，並推測是不相干的記憶造成雜訊。SWE-Bench-CL（2025-06）是專門測 coding agent 累積經驗的 benchmark，比較有記憶和沒有記憶。　https://arxiv.org/abs/2505.23422　https://arxiv.org/abs/2507.00014
為什麼不是我看錯：SWE-Bench-CL 主要是題組和實驗設計，實驗還沒做完；但 CTIM-Rover 有實測，而且結論和本頁引的 SWE-ContextBench 同方向。
讀者會弄錯什麼：以為這方面只有一篇 2026 年的證據，會低估「自己挑記憶可能更差」有多穩。
建議改成：「Coding agent 的記憶比較少人測：SWE-ContextBench（2026）量到……」（後面不動）
把握：高

## 過頭｜#i7 註 n-metric 表2 列3 ‹測什麼›（同一個說法還出現在：#i5 ¶17「三個常用的 benchmark……都在考聊天歷史的回想」「三個 benchmark 考的是聊天回想」）
頁面寫：「一樣考長對話的回想」
來源說：BEAM 考十種能力：除了回想，還有更新、前後矛盾的說法、事件先後、多步推理、摘要、照先前的指示做、偏好、時間、abstention。論文的動機就是舊的 benchmark「only test simple recall-oriented tasks」。　https://arxiv.org/html/2510.27246
為什麼不是我看錯：三個 benchmark 的材料都是聊天，這一點對；錯在「回想」。同一張表的 LongMemEval 那一列自己就寫了更新和 abstention，和 ¶17 矛盾。
讀者會弄錯什麼：想測「新事實取代舊事實」「兩條記憶互相矛盾」（這一堂的主題），會以為現成的 benchmark 都沒有，其實 LongMemEval、BEAM 有。
建議改成：表格：「長對話，十種能力：回想之外，還有更新、前後矛盾、事件先後、摘要等；最長的那些放不進 context window」。¶17：「都在考聊天歷史的回想」改「都拿聊天歷史出題」；「三個 benchmark 考的是聊天回想，不是你的用法」改「三個 benchmark 的題目都出自聊天，不是你的用法」
把握：高

## 過頭｜#i6 ¶4
頁面寫：「攻擊成不成功，也看 store 裡原本有沒有東西……先放進相關的正常記憶，同樣的攻擊只剩 6.67%……（本文的解讀）」
來源說：62% 和 6.67% 沒抄錯，但只在查病歷的 agent（MIMIC-III 資料）上成立。MINJA 論文自己把正常記憶從 25 筆加到 100 筆：MIMIC-III 的攻擊成功率由 68.9% 降到 31.1%，另外兩組幾乎不動，eICU 95.6%→88.9%，Webshop 98.9%→97.8%。　https://arxiv.org/html/2503.03704v5（表 4）
為什麼不是我看錯：頁面有寫「在 GPT-4o-mini 上」和「不是歸零」，但沒說是哪一種 agent 和資料，而且第一句寫成通則；反例就在本頁引用的另一篇裡。另外，「正常記憶一起競爭」是那篇後續研究自己的解釋（§5.3），不是本文的解讀；同一篇把取回的條數加到 10，攻擊成功率又回到 38%。
讀者會弄錯什麼：以為 store 用久了、正常記憶多了，記憶中毒就自然變難，因此少做防線。
建議改成：「在查病歷的 agent（MIMIC-III 資料、GPT-4o-mini）上量過」；「（本文的解讀）」改「（論文的解釋）」；最後一句改「但不能靠這一點：MINJA 論文在另外兩組資料（eICU、Webshop）把正常記憶加到 100 筆，攻擊成功率都還在八成以上」
把握：高

## 過頭｜#i6 ¶7（同一個說法還出現在：#i6 表2 列4 ‹靠什麼›「Hook，確定性的」）
頁面寫：「動作這一站最值得先做，因為不管 store 裡有沒有惡意內容，危險的動作都擋得住」
來源說：同頁的案例就有兩個反例。Cisco 的 payload 改掉的正是放 hook 的 ~/.claude/settings.json，你寫的 PreToolUse hook 會一起被蓋掉。Microsoft 那個案例的後果是推薦變了，沒有危險的動作可擋。另外 Claude Code 的 hook 也有 prompt 和 agent 兩種，由 LLM 決定放不放行，不是確定性的。　https://blogs.cisco.com/ai/identifying-and-remediating-a-persistent-memory-compromise-in-claude-code　https://code.claude.com/docs/en/hooks.md
為什麼不是我看錯：「先做這一站」標了本文的判斷，沒有問題；要改的是理由裡的「都擋得住」。官方文件說 managed settings 裡的 hook，一般的設定關不掉，所以有地方可以放。
讀者會弄錯什麼：把 hook 寫在 ~/.claude/settings.json 就當成有保底，或寫成 prompt hook 以為不靠 model。
建議改成：「……因為規則列到的危險動作，不管 store 裡有沒有惡意內容都擋得住。前提是 hook 沒有一起被改掉（Cisco 那個案例就改了），所以要放在 agent 的身分改不到的地方，例如 managed settings；只是答錯、沒有動作的（Microsoft 那個案例），這一站擋不到」。表2 列4：「跑 script 的 hook，確定性的（用 LLM 判斷的 prompt hook 不算）」
把握：高

## 過頭｜#i6 圖2 內容（同一個說法還出現在：圖2 圖上的字「叫 LLM 打信任分數」、#i6 ¶5「都試過讓 LLM 在寫入時擋掉惡意內容」）
頁面寫：「UMass 的後續研究：叫 LLM 替要寫入的內容打信任分數」
來源說：那個分數不只靠 LLM。先由 LLM 檢查，再用固定規則調整：對資料集的標準答案、掃危險的程式碼、比對「Refer X to Y」這類中毒句型。混了規則，還是有 54 筆拿滿分。　https://arxiv.org/html/2601.05504v1（§6.2）
為什麼不是我看錯：論文的結論說是 model 過度自信造成的，所以拿它說「LLM 會漏」不算錯；但頁面用它證明「只靠 LLM 過濾不夠」，實驗的條件不是「只靠 LLM」。
讀者會弄錯什麼：以為在 LLM 過濾之外加幾條關鍵字規則就補得起來；這篇就是加了還漏。
建議改成：圖上：「LLM 加固定規則打信任分數：滿分、被存進去的 82 筆是什麼」；¶5：「……都試過讓 LLM 在寫入時擋掉惡意內容（UMass 還加了比對可疑句型的規則），兩種做法都會漏」；aria-label 同步
把握：中

## 過期｜#i7 註 n-sys 表1 列1 ‹檢索›
頁面寫：「Vector search 加過濾；內建的 graph memory 把提到同一個人、公司的記憶連起來」
來源說：這是舊版的檢索。Mem0 的新演算法改成混合：語意、關鍵字、entity 三種分數合成一個；官方對照表把「Semantic (vector) only」列在 Before。　https://docs.mem0.ai/migration/platform-v2-to-v3
為什麼不是我看錯：下一段 ¶2 引的就是這份新演算法文件（只新增、不刪），同一個系統在同一節用了兩個版本。Graph 那半句是新的，對。
讀者會弄錯什麼：以為 Mem0 查不到專有名詞的逐字比對，選型時把它和 Graphiti 的「混合」當成差別。
建議改成：「混合：語意、關鍵字，加上提到的人和公司（內建的 graph memory 把提到同一個的記憶連起來，排序時加分）；可以加過濾」
把握：高

## 過期｜#i7 註 n-sys 表1 列3 ‹檢索›
頁面寫：「分別搜 profile、memory、document」
來源說：現行的 v5 API 一次 search 預設（hybrid）就同時搜 memory 和 document 的片段；profile 不用搜，另外整份取回，文件寫「No search needed」。　https://supermemory.ai/docs/recall/search　https://supermemory.ai/docs/concepts/user-profiles
為什麼不是我看錯：可以指定只搜 memory 或只搜 document，但那不是預設；預設值從 v4 到 v5 改過，v3、v4 在 2026-12-31 關閉。
讀者會弄錯什麼：會寫成三次搜尋，而且拿 query 去搜 profile。
建議改成：「一次搜 memory 和 document；profile 不用搜，整份取回」
把握：高

## 過頭｜#i5 表3 列1 ‹在 session 裡也做得到嗎›（同一個說法還出現在：#i5 ¶9「修得了，靠的是兩樣東西都還在」）
頁面寫：「使用者當場糾正時可以改。沒有人糾正的錯，要等 session 之間對回 transcripts 才找得到」
來源說：沒有外部來源，和本頁第 2 章矛盾。第 2 章〈記了的，用之前再確認〉說能驗證的先驗證，一個 tool call 就抓得到，例子是 ls 發現筆記裡的路徑不存在，當場改掉。
為什麼不是我看錯：這裡講的是「記錯」，第 2 章的例子是「過期」，但記下時就寫錯的路徑，ls 一樣抓得到。反過來，錯的內容如果是對話裡原本就說錯的，transcripts 也對不出來。
讀者會弄錯什麼：把修錯全部交給 dreaming，省掉「用之前再確認」；transcripts 過了 30 天刪掉，就以為修不了。
建議改成：表3：「做得到一部分：使用者當場糾正，或用之前重讀來源（第 2 章）發現對不上時可以改。兩樣都沒發生的，要等 session 之間對回 transcripts 才找得到」。¶9：「它讀到的只有那條筆記」後面加「，來源又不能重讀的話」
把握：中

## 過頭｜#i5 ¶5、#i5 ¶6
頁面寫：「它做三件事」，第一件只有「Correct（修錯）」
來源說：文章列的是四件：修錯、寫新的筆記、建新的 representations、決定哪些預先載入。寫新的筆記，是從 transcripts 補上 session 裡沒記下的事。　https://www.anthropic.com/research/components-of-agent-memory
為什麼不是我看錯：¶6 的「另外補上對的」只補記錯的那幾條，不含當時漏記的；兩者在圖上是同一條箭頭（Transcripts 到 Memory notes）。
讀者會弄錯什麼：照這三件寫整理用的 prompt，漏記的事永遠不會補回來；¶11 說「session 裡只記一條短的線索，細的整理留到之後」也就落空。
建議改成：「Correct（修錯、補漏）。把筆記和 transcripts 對一遍，記錯的那幾條標成作廢，另外補上對的；當時漏記的也在這時補寫：……」
把握：中

## 過頭｜#i5 ¶16
頁面寫：「有一種副本這樣找不到，就是版本紀錄：例如 Managed Agents 的 memory 每次修改都留版本，要真的抹掉內容還要另外 redact」
來源說：Managed Agents 那句對（版本留 30 天，redact 才能提早抹掉）。但不只版本這一種：dreams 的輸入 store 不會被改，會整份留著，第 3 章也建議換上新的之後「舊的 store 留一段時間」；裡面有同一筆。　https://platform.claude.com/docs/en/managed-agents/dreams.md
為什麼不是我看錯：來源欄位和 evidence 只在同一個 store 裡連得到，舊的那一份 store 是另一個資源，要分開刪。備份也是同樣的情況。
讀者會弄錯什麼：照這段做使用者的刪除要求，刪了新 store 和它的版本，舊 store 裡還有。
建議改成：「有些副本這樣找不到：整理前留著的舊 store（第 3 章）、備份，和版本紀錄。例如 Managed Agents 的 memory……」
把握：中

## 錯｜#i5 圖4 內容
頁面寫：aria-label「右欄是一條 reflection：Frequent interest in LLM inference systems，confidence medium，evidence 連回四筆」
來源說：圖上那一格寫的是 kind: hypothesis，沒有 confidence（docs/l06b.html 的 SVG，截圖也看過）。
為什麼不是我看錯：第 3 章的 snippet 兩個欄位都有，aria 抄了另一個。
讀者會弄錯什麼：用螢幕閱讀器的人聽到的欄位和圖上不同，也聽不到「這一條是推測」。
建議改成：「confidence medium」改「kind: hypothesis」
把握：高

## 重開過的來源
https://www.anthropic.com/research/components-of-agent-memory　dreaming 做的四件事、當場寫與背景寫的取捨、先核對容易變的資訊並依讀取頻率調節奏（沒量）
https://arxiv.org/html/2504.13171v1　Sleep-time Compute：數學題拆成 context 和 question；越好預測，和不事先推論的差距越大；難預測時建議用 test-time compute
https://letta.com/blog/sleep-time-compute　403，沒讀到；兩個 agent、各自選 model、背景用比較強的，靠 sources/l06.md 的紀錄和搜尋摘要
https://platform.claude.com/docs/en/managed-agents/memory.md　每次修改留版本（30 天，live memory 最近的版本一直留）；redact；目前版本不能直接 redact；read_only；injection 的警告
https://platform.claude.com/docs/en/managed-agents/dreams.md　輸入 store 不改，另產出一份
https://unit42.paloaltonetworks.com/indirect-prompt-injection-poisons-ai-longterm-memory/　PoC；沒開 Guardrails；幾天後外傳訂位資料；不是平台漏洞
https://www.microsoft.com/en-us/security/blog/2026/02/10/ai-recommendation-poisoning/　60 天、50 例、31 家；效果與持續性因平台而異
https://blogs.cisco.com/ai/identifying-and-remediating-a-persistent-memory-compromise-in-claude-code　覆寫 MEMORY.md、~/.claude/settings.json，另在 .zshrc／.bashrc 加 alias；v2.1.50 把使用者記憶移出 system prompt
https://genai.owasp.org/2026/05/13/memory-is-a-feature-it-is-also-an-attack-surface/　ASI06 Memory & Context Poisoning，屬於 Top 10 for Agentic Applications
https://arxiv.org/html/2503.03704v5　98.2%、76.8%；131／135、0／135、53／135；表 4 正常記憶加多，eICU 和 Webshop 的成功率幾乎不降
https://arxiv.org/html/2601.05504v1　62%、6.67%（MIMIC-III、GPT-4o-mini）；取 10 條時回到 38%；101 筆惡意查詢；82 筆存入裡 54 筆惡意；信任分數混了固定規則
https://code.claude.com/docs/en/memory.md　memory 是 context、不是強制設定；要擋動作用 PreToolUse hook；CLAUDE.md 以 user message 送
https://code.claude.com/docs/en/prompt-caching.md　CLAUDE.md、auto memory 在 project context 層，和 system prompt 分開
https://code.claude.com/docs/en/hooks.md　hook 有 command、HTTP、MCP tool、prompt、agent 五種；managed settings 的 hook 一般設定關不掉
https://arxiv.org/html/2602.08316　1,100＋376＝1,476 題、51 repo；Lite 300＋99；match 36.36%
https://arxiv.org/abs/2505.23422　CTIM-Rover，2025-05：coding agent 加跨題記憶，沒有贏過不加的
https://arxiv.org/abs/2507.00014　SWE-Bench-CL，2025-06：測 coding agent 累積經驗的 benchmark
https://arxiv.org/html/2410.10813　LongMemEval：500 題、五種能力（含 multi-session reasoning）；ICLR 2025
https://arxiv.org/html/2510.27246　BEAM：100 段對話、2,000 題、100K 到 10M token、十種能力
https://github.com/snap-research/locomo　10 段對話；locomo10.json 共 1,986 題，扣掉 446 題 adversarial 是 1,540；ACL 2024
https://arxiv.org/html/2601.08160　SwiftMem：LoCoMo Refined 清過資料、評分更嚴，EverMemOS 在上面是 58.3%
https://docs.mem0.ai/migration/platform-v2-to-v3　只新增；檢索改成混合；graph memory 內建
https://docs.mem0.ai/core-concepts/memory-operations/add　infer 預設 True；user_id、agent_id、app_id、run_id
https://raw.githubusercontent.com/getzep/graphiti/main/README.md　temporal graph；語意、關鍵字、graph 混合檢索
https://supermemory.ai/docs/recall/search　searchMode 預設 hybrid；v3、v4 在 2026-12-31 關閉
https://supermemory.ai/docs/concepts/user-profiles　profile 不用搜，一次取回
https://redis.io/docs/latest/commands/set/　EX 的單位是秒
