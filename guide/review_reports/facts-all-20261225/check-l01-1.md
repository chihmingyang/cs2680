## 錯｜#i4 圖3 內容（同一個說法還出現在：圖3 圖上的字 docs/l01.html:619；題庫 :1749、:1758、:3453、:3457）
頁面寫：「跨 turn 是 55%，因為中間隔著人讀結果、想下一步的時間，中位數約 3 分鐘，別的請求可能已經把 cache 擠掉。」
來源說：命中率下降主要是閒置太久、被 serving 系統按時間清掉：閒置 2 分鐘以內命中率仍在 95% 上下，2 到 10 分鐘之間驟降，10 分鐘以上幾乎歸零。論文把這個形狀叫 "the signature of a time-based KV cache eviction policy"（§5.3、Takeaway 8）。　https://www.microsoft.com/en-us/research/wp-content/uploads/2026/08/ghcp_traces-6.pdf
為什麼不是我看錯：整節沒有把原因歸給別的請求搶記憶體。3 分鐘（172 秒）是 Table 8 的「KV cache 跨 turn 閒置」中位數；同一篇另外量的「user idle time」中位數是 1,512 秒（約 25 分鐘），所以不能直接說成人想事情的時間。90%、55%、8% 與換 model 的原因都對。
讀者會弄錯什麼：以為加大 cache 容量就能救跨 turn 的命中率；照來源，該調的是 cache 保留多久（TTL），或趁還沒過期前送下一則。
建議改成：「跨 turn 是 55%，因為中間隔著人讀結果、想下一步的時間，KV cache 閒置的中位數約 3 分鐘，而閒置超過 2 分鐘，cache 就開始過期被清掉。」圖上的字：「中間隔著人讀結果、想下一步（KV cache 閒置的中位數約 3 分鐘），閒置 2 到 10 分鐘 cache 就過期」
把握：高（原因）；中（3 分鐘的說法，論文 Takeaway 15 自己也說這段是 user idle 造成的）

## 錯｜#i4 ¶4（同一個說法還出現在：#i4 圖2 內容與圖上的字、#i4 ¶5 的 148 倍；題庫 docs/l01.html:1714、:1723、:3429）
頁面寫：「Harness 組每次請求時，最前面放 system prompt（角色、規則這些固定說明），後面接 tool 的定義和對話歷史」；圖2 的格子是「10:03:21 + system → tools → 對話歷史」，「第一段就不同，後面全部重算」。
來源說：Claude API 的 cache 前綴依 `tools`、`system`、`messages` 的順序組成，改了哪一層，那一層和後面的才失效。　https://platform.claude.com/docs/en/build-with-claude/prompt-caching.md
為什麼不是我看錯：圖上的 126K 和 857 是 Claude Code 的數字，走的是 Claude API。站內 Cost & Prefix Cache 第 3 章（#i3 ¶2、圖1）與 Context Management 第 3 章圖1 都已經是 tools 在前，前者的圖還畫出「時間戳放 system 開頭時 tools 仍命中」，和這張圖直接矛盾。反方：Manus 說多數 model 的 tool 定義在 system prompt「之前或之後」，所以 system 在前的 API 存在，但不是這張圖的數字來源。
讀者會弄錯什麼：以為增刪一個 tool 時 system prompt 還能命中（其實整份重算），也以為 system 裡的時間戳會讓 tool 定義一起失效。
建議改成：¶4「最前面放 tool 的定義和 system prompt（角色、規則這些固定說明），後面接對話歷史」。圖2 每一列前兩格對調成「tools｜10:03:21 + system」，上半第 N+1 步的 tools 改成命中的青色；圖上的字改「從頭比對到 system prompt 就對不上，後面全部重算：最多是重讀的 126K + 新增的 857 ≈ 127K token」；aria「第 N+1 步比對到 system prompt 就停，後面全部沒有命中，最多要重算約 127K token」。¶5「照上圖的數字，整段都沒有命中時，每一步要算的 token 多約 148 倍。」
把握：高

## 錯｜#i4 code2 內容
頁面寫：「├── claude_code.tool.execution # 真的在跑　└── subagent 的 llm_request、tool # Agent tool 底下再長一棵」（subagent 和 tool.execution 並排，都掛在 claude_code.tool 底下）
來源說：subagent 的 API 與 tool span 掛在那次 tool call 的 `claude_code.tool.execution` span 底下，官方的樹也多縮一層。　https://code.claude.com/docs/en/monitoring-usage.md
為什麼不是我看錯：圖說寫「依 2026-12 的官方文件」，今天重開的文件在文字和樹狀圖兩處都這樣寫。
讀者會弄錯什麼：照 parent 是 claude_code.tool 去查 subagent 的 span 會查不到；也不會發現 Agent tool 的 execution 時間已經包含整個 subagent，兩者相加就重複算了。
建議改成（最後兩行）：
`    └── claude_code.tool.execution       # 真的在跑`
`        └── subagent 的 llm_request、tool # Agent tool 才有，再長一棵`
把握：高

## 過期｜#i5 圖1 內容（同一個說法還出現在：圖1 圖上的字 docs/l01.html:720；題庫 :1893、:3725、:3729、:3733）
頁面寫：「RAM 對 context window：當下看得到的全部，常見上限 200K token，滿了要換出去。」
來源說：Claude 現行的四個主要 model（Fable 5.2、Opus 5.6、Sonnet 5.6、Haiku 5.5）context window 都是 1M token。　https://platform.claude.com/docs/en/about-claude/models/overview.md
為什麼不是我看錯：站內 How Claude Code Works 第 1 章的註和 Context Management 都寫「2026 年主流 model 是 1M token」，同一門課兩個數字。只查了 Claude 的官方頁，別家沒有逐一重開。
讀者會弄錯什麼：照 200K 估什麼時候要換出去，比實際早五倍。
建議改成：「當下看得到的全部；2026 年主流 model 的上限是 1M token，滿了要換出去」
把握：高。範圍外順帶看到：補充頁〈Serving 細節〉第 8 章也寫「200K token（常見 model 的 context 上限）」。

## 過頭｜#i2 ¶12（同一個說法還出現在：#i3 圖1 內容的標題；題庫 docs/l01.html:1296、:2851）
頁面寫：「這兩項還很大：TraceLab 的 session 裡，tool 執行花的時間比 LLM 生成還多（第 3 章有圖）。」圖1 標題是「一個 session 的時間花在哪裡」。
來源說：TraceLab 的 21.2% 對 14.5% 是全部時間加總的比例，由少數很長的 session 撐起來；單一 session 的中位數是 LLM 2.0 分鐘、tool 14.9 秒，方向相反（Table 7）。　https://arxiv.org/html/2606.30560
本頁用的另一份 trace 結論也相反：Copilot 的 session 裡 LLM 佔 85.4% 的時間、tool 佔 4.7%，論文說 agent session 是 "fundamentally LLM-bound workloads"（§5、Takeaway 6）。　https://www.microsoft.com/en-us/research/wp-content/uploads/2026/08/ghcp_traces-6.pdf
為什麼不是我看錯：頁面的數字沒有抄錯，錯在沒說是加總，而且只引對論點有利的那一份。「人佔大半」不受影響：Copilot 多 turn 的 session，使用者閒置的中位數是 80.1%。
讀者會弄錯什麼：以為一般的 session 先優化 tool 比較划算；兩份資料都說典型的 session 是 LLM 那段比較長，tool 的時間集中在少數跑很久的指令。
建議改成：¶12「Tool 的時間可以很大：把 TraceLab 所有 session 的時間加總，tool 執行比 LLM 生成還多，主要來自少數跑很久的指令（第 3 章有圖）；一般的 session 仍是 LLM 花的時間較多。」圖1 標題改「所有 session 的時間加總，花在哪裡」。
把握：高

## 過頭｜#i3 表1 列2 ‹要注意›（同一個說法還出現在：題庫 docs/l01.html:1432）
頁面寫：「METR 自己說新的數字不可靠，量不出是變快還是變慢」
來源說：METR 說不可靠的是幅度；方向上他們認為開發者現在很可能比 2025 年初的估計更受惠，原始結果也有一些變快的跡象（兩組估計都是變快，信賴區間跨過 0），而且選樣偏差多半讓變快的幅度被低估。　https://metr.org/blog/2026-02-24-uplift-update/
為什麼不是我看錯：「不可靠」與選樣偏差那兩句是對的；「量不出是變快還是變慢」掛在「METR 自己說」後面，但 METR 沒有這樣說。
讀者會弄錯什麼：以為 METR 對 2026 年的 AI 工具不表態，繼續拿 2025 年的「慢 19%」當現況。
建議改成：「METR 自己說新的數字不可靠；他們認為很可能已經比 2025 年初快，只是量不出快多少」
把握：高

## 過頭｜#i4 ¶5（同一個說法還出現在：題庫 docs/l01.html:1733）
頁面寫：「他們給的理由是價差：他們用的 model，命中的 input 每百萬 token $0.30，沒命中 $3」
來源說：理由是命中率同時影響 latency 和成本，自架的 model 也一樣；$0.30 對 $3 是舉 Claude Sonnet 為例。　https://www.manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus
為什麼不是我看錯：原文先寫 "It directly affects both latency and cost"，價差是後面的例子。148 倍（127,037 ÷ 857）與 10 倍重算都對。
讀者會弄錯什麼：導讀設定的讀者是自己架 serving 的團隊，不按 token 付費；只看到價差會以為命中率和自己無關，漏掉第一個 token 會變慢。
建議改成：「他們給的理由是它直接影響 latency 和成本：以 Claude Sonnet 為例，命中的 input 每百萬 token $0.30，沒命中 $3，同樣的 token 差 10 倍。」
把握：高

## 過頭｜#i5 ¶3（同一個說法還出現在：#i5 表1 的五列）
頁面寫：「Andrej Karpathy 2025 年的演講說，LLM 是奇怪的電腦，同時超人又無能。它記得大量事實、擅長語言和寫程式，卻有五個弱項。」
來源說：演講講的是 LLM 有超人的能力、也有一堆認知缺陷，列的是 hallucination、對自己知道什麼掌握不足、能力參差（jagged intelligence）、不會累積記憶、容易受騙（prompt injection）。逐字稿裡沒有「奇怪的電腦」「無能」，也沒有「不能可靠地理解 context」這一項。　https://cdn.billmill.org/static/yt-transcribe/karpathy/httpswwwyoutubecomwatchvLCEmiRjPEtQ.html （第三方的自動逐字稿，影片本身讀不到）
為什麼不是我看錯：那句話和五項清單逐字對得上課程筆記第 37 頁，那一頁只把演講列為參考連結。五項裡四項和演講相符，一項不是。
讀者會弄錯什麼：引用時把別人整理的話和第五項算到 Karpathy 頭上。
建議改成：「LLM 同時超人又無能，這個看法來自 Andrej Karpathy 2025 年的演講。它記得大量事實、擅長語言和寫程式，卻有弱項，本文整理成五個。」
把握：中（逐字稿是自動產生的）

## 過頭｜#i6 表1 列4 ‹LLM 的現實›（同一個說法還出現在：題庫 docs/l01.html:2076、:4085）
頁面寫：「16K 張 GPU 的叢集平均每 3 小時壞一張」
來源說：Meta 用最多 16K 張 H100 訓練 Llama 3，54 天有 419 次非預期中斷，其中 58.7% 是 GPU 的問題。重算：全部中斷平均 3.1 小時一次，GPU 造成的 5.3 小時一次。　https://arxiv.org/html/2407.21783
為什麼不是我看錯：3 小時 = 50,000 小時 MTBF ÷ 16K，這個 MTBF 只在課程筆記第 34 頁出現，找不到原始來源；同一頁並列的 9% 年故障率換算是約 5.9 小時一張。補充頁〈Serving 細節〉第 9 章自己寫實測「GPU 約每 5 小時出一次問題」，Kernel Optimization 寫的是「約每 3 小時中斷一次」。
讀者會弄錯什麼：拿 3 小時估備品，會多估將近一倍。「故障當常態」的結論不受影響。
建議改成：「16K 張 GPU 的叢集平均約每 3 小時中斷一次」
把握：中

## 過頭｜#i6 ¶3（同一個說法還出現在：#i6 表1 列5 ‹LLM 的現實›、小標；題庫 docs/l01.html:2092、:2111、:2117、:4069、:4085）
頁面寫：「Model 架構一年換好幾輪，每一輪改的幾乎都是 attention」
來源說：頁面自己列的幾種，論文日期是 linear attention 2020-06、GQA 2023-05、MLA 2024-05、NSA 2025-02，近幾年約一年一種。介紹 MLA 的 DeepSeek-V2 同一篇還把 MoE 列為另一個主要改動，那不是 attention。　https://arxiv.org/abs/2305.13245 、https://arxiv.org/html/2405.04434 、https://arxiv.org/abs/2502.11089 、https://arxiv.org/abs/2006.16236
為什麼不是我看錯：課程筆記第 33 頁只說 rapidly evolving 並列出名字，沒有「一年好幾輪」，也沒有「幾乎都是 attention」；`sources/l01.md` 沒有這一句的出處。反方：若把每個新 model 的小改動都算一輪可以成立，但頁面沒有這樣定義。
讀者會弄錯什麼：低估一套 serving 最佳化能用多久；也以為架構改動只影響 KV cache，漏掉 MoE 改的是 weights 怎麼讀、怎麼切到多張 GPU。
建議改成：「Model 架構隔一兩年就換一種主流做法，其中最直接影響 serving 記憶體的是 attention，也就是……」；小標與表1 列5 的「一年換好幾輪」改成「一直在換」。
把握：中

## 過頭｜#i6 表1 列2 ‹LLM 的現實›（同一個說法還出現在：題庫 docs/l01.html:2059、:4057）
頁面寫：「每個 token 幾十到幾百 KB，100K token 的請求就要約 13 GB」
來源說：重算 100,000 × 131,072 byte = 13.1 GB，是 8B model（32 層、8 個 KV head、FP16）的大小。同樣算法，70B（80 層）是 32.8 GB。　（計算）
為什麼不是我看錯：第 2 章的圖有寫 8B，這一格沒有，前半句又說每個 token 從幾十到幾百 KB 都有，13 GB 只對其中一個點。
讀者會弄錯什麼：拿 13 GB 估自己較大的 model，記憶體少估一半以上。
建議改成：「8B model 上，100K token 的請求就要約 13 GB」
把握：中

## 過頭｜#i2 ¶1（同一個說法還出現在：題庫 docs/l01.html:1146）
頁面寫：「Serving 系統的儀表板上通常是五個數字。」（五個之中有 Tool-call latency）
來源說：vLLM 的 production metrics 有 TTFT、inter-token latency、token 數這些，沒有 tool-call latency；tool 在 serving 外面跑，serving 量不到。　https://docs.vllm.ai/en/latest/usage/metrics.html
為什麼不是我看錯：第 1 章最後一段自己說傳統 serving 的數字「量的都是 inference 這一段：tool 跑多久不在裡面」。課程筆記第 41 頁只說這幾個指標「有用但不足」，沒有說它們在 serving 的儀表板上。
讀者會弄錯什麼：到 serving 的儀表板找 tool 時間會找不到；要從 harness 的 trace 看（第 4 章）。
建議改成：「Agent 系統的儀表板上常見五個數字。」
把握：低（只查了 vLLM 一家）

## 重開過的來源
https://www.microsoft.com/en-us/research/wp-content/uploads/2026/08/ghcp_traces-6.pdf　全文抽字讀過；Table 2–5、8、§5.1–5.4、§9.1，Takeaway 2、3、6、8、9、13、15
https://arxiv.org/html/2606.30560　v2 2026-06-30；Table 1、3、5、7、8、§4.3、§4.4、§6.2 的數字都對
https://code.claude.com/docs/en/monitoring-usage.md　2026-12-25：變數、欄位沒變；subagent 的 span 掛在 tool.execution 底下
https://platform.claude.com/docs/en/build-with-claude/batch-processing.md　2026-12-25：50%、多數 1 小時內、24 小時沒跑完就過期
https://platform.claude.com/docs/en/build-with-claude/prompt-caching.md　前綴順序 tools → system → messages
https://platform.claude.com/docs/en/about-claude/models/overview.md　2026-12-25：現行 model 的 context window 都是 1M
https://code.claude.com/docs/en/prompt-caching.md　Claude Code 每次重送全部；system prompt 那一層包含 tool 定義
https://cloud.google.com/discover/what-are-ai-agents　2026-12-21 更新；agent／assistant／bot 的表沒變
https://www.faros.ai/research/ai-acceleration-whiplash　22K 位開發者、4K teams、兩年、review 時間中位數 5X
https://www.faros.ai/blog/ai-acceleration-whiplash-takeaways　task throughput +33.7%、median time in review +441.5%；「最少兩季對最多兩季」只在 PDF，這次沒重開，沿用 sources/l01.md
https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/　16 位、246 個 issue、24%／20%／19%；頁首標過時
https://metr.org/blog/2026-02-24-uplift-update/　幅度不可靠；很可能比 2025 年初更快
https://www.manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus　理由是 latency 與 cost；$0.30／$3 以 Claude Sonnet 為例
https://arxiv.org/html/2502.13965　PLAS 依 program 已完成的 call 累計執行時間排；vLLM 預設 FCFS
https://cdn.billmill.org/static/yt-transcribe/karpathy/httpswwwyoutubecomwatchvLCEmiRjPEtQ.html　Karpathy 演講的第三方自動逐字稿
https://arxiv.org/html/2407.21783　54 天、466 次中斷、419 次非預期、GPU 58.7%
https://thinkingmachines.ai/blog/defeating-nondeterminism-in-llm-inference/　負載決定 batch size，batch size 改變數值
https://docs.vllm.ai/en/latest/usage/metrics.html　指標清單沒有 tool-call latency
https://arxiv.org/abs/2305.13245 、https://arxiv.org/html/2405.04434 、https://arxiv.org/abs/2502.11089 、https://arxiv.org/abs/2006.16236　GQA、MLA、NSA、linear attention 的日期與機制
