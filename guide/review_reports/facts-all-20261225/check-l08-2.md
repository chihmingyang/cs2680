# l08-2 查證結果：不是 OK 的（#i4、#i5）

圖 4、圖 5 的算例（60K、125K、185K、4 步、17 步；265K、205K、250K、多 15K）都用 python 重算過，另外逐步模擬一次，全部對得上，長條比例也對。`exam-l08` 報的兩個「錯」已經修好。

## 過頭｜#i5 註 n-papers 表1 列2 ‹論文›
頁面寫：Prompt Compression in the Wild 2026 發現只有長的 prompt 才划算（本文的理解：壓縮本身也要花運算，prompt 短就省不回來）。
來源說：論文量的是時間，不是錢。Prompt 長只是條件之一，還要壓縮率高、回答短、serving 沒有最佳化過（例如直接用 Hugging Face Transformers）。用 vLLM 時好處很小（70B、16K token 的 prompt 最多快 1.4 倍）；商用 API 沒有穩定變快，長的 prompt 反而常常變慢。§4.2 的結論是其他情況下「the compression overhead outweighs any benefits」。　https://arxiv.org/html/2604.02985 （只有 v1，2026-04-03）
為什麼不是我看錯：前言確實說 5K token 以上好處最大，所以「短的不划算」成立；但「長的就划算」在 vLLM 和商用 API 上被同一篇的量測否定。「壓縮要花時間、短的省不回來」是論文自己量的，不只是本文的理解。
讀者會弄錯什麼：這張表在講省錢，讀者多半用商用 API。照這句話會在長 context 前面加一道壓縮，以為論文量過會划算，實際上可能更慢，論文也沒有量 API 的錢。
建議改成：Prompt Compression in the Wild 2026 量的是時間：壓縮本身也要花時間，prompt 短就省不回來；用 vLLM 或商用 API 時，長的 prompt 也大多沒有變快。
把握：高

## 過頭｜#i4 ¶18（同一個說法還出現在：題庫 k22.14）
頁面寫：Hermes Agent（Nous Research 做的 agent）在 context window（model 一次最多能讀的 token 數）用掉一半時就壓。
來源說：預設門檻是 0.50，但 window 不到 512K 的 model，門檻最低是 0.75；使用者也可以依 model 改。　https://hermes-agent.nousresearch.com/docs/developer-guide/context-compression-and-caching
為什麼不是我看錯：參數表和 per-model 那一節都寫了這個下限。同一頁有一個 200K 的算例仍算成 100K，文件自己不一致，所以我再開原始碼：`_effective_threshold_percent` 對不到 512,000 的 window 取 max(門檻, 0.75)。　https://raw.githubusercontent.com/NousResearch/hermes-agent/main/agent/context_compressor.py
讀者會弄錯什麼：用 200K window 的 model 時，以為 100K 就會壓，實際要到 150K。
建議改成：Hermes Agent（Nous Research 做的 agent）預設在 context window（model 一次最多能讀的 token 數）用掉一半時就壓，window 不到 512K 的 model 則等到 75%。
把握：高

## 過頭｜#i4 表1 列2 ‹為什麼›（同一個說法還出現在：題庫 k22.10、k22e，docs/l08.html 約 3074、5553、5560、5565、5571 行）
頁面寫：代價是之前的內容全部不見
來源說：`/clear` 開一個空的 context；舊對話還在，`/resume` 回得去。　CANON 15、https://code.claude.com/docs/en/commands.md
為什麼不是我看錯：新對話看不到之前的內容，這一半是對的；「全部不見」照字面是刪掉了。「不花錢」有根據（costs 頁寫 /clear costs nothing）。
讀者會弄錯什麼：怕弄丟對話而不敢用 /clear，繼續拖著舊 context 付錢；或清掉之後以為救不回來。
建議改成：代價是新對話看不到之前的內容（舊的還在，用 /resume 可以回去）
把握：高

## 過期｜#i5 註 n-papers 表1 列1 ‹論文›
頁面寫：Test-Time Plan Caching 2025
來源說：這是 v1 的名字（Cost-Efficient Serving of LLM Agents via Test-Time Plan Caching，2025-06-17）。2026-01-26 的 v2 改名 Agentic Plan Caching: Test-Time Memory for Fast and Cost-Efficient LLM Agents，標 NeurIPS 2025。　https://arxiv.org/abs/2506.14852
為什麼不是我看錯：同一個 arXiv 編號，v1、v2 兩頁都開過，標題不同；做法沒變，還是把計畫存成模板再重用。
讀者會弄錯什麼：這張表用來找論文，也沒有附連結；拿舊名去找，會對不上現在的標題。
建議改成：Agentic Plan Caching 2025
把握：中（年份和分類都對，只有名字）

## 重開過的來源
https://code.claude.com/docs/en/prompt-caching.md　摘要的 request 在 cache 還熱時讀 cache，過期後當 uncached input；壓完下一步重建對話那一層
https://code.claude.com/docs/en/costs.md　/clear costs nothing；/usage 的建議裡有「Compact before you step away · run /compact」，可以撐表1 列4
https://code.claude.com/docs/en/settings-reference.md　idleCompaction 預設開：互動 session、1 小時 TTL、context 到 200K、閒置約一小時，會在 cache 過期前自動壓；表1 列4 仍成立，要補可以寫這個
https://code.claude.com/docs/en/commands.md　/clear 開新對話，/resume 回到舊的
https://platform.claude.com/docs/en/build-with-claude/prompt-caching.md　write 1.25×、read 0.1×；Opus 5.6／5.5、Sonnet 5.6／5.5 是 0.05×，Fable 5.2／5.1 是 0.025×
https://platform.claude.com/docs/en/about-claude/pricing.md　output 是 input 的 5 倍
https://platform.claude.com/docs/en/build-with-claude/thinking/pricing.md　thinking 照 output token 收錢
https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-search-tool.md　五個 server 的 tool 定義約 55K，tool search 少 85% 以上
https://www.anthropic.com/engineering/advanced-tool-use　2025-11-24；Tool Search 少 85%，Programmatic Tool Calling 由程式處理結果
https://www.anthropic.com/engineering/code-execution-with-mcp　2025-11-04；定義用到才載入，150K → 2K
https://claude.com/resources/articles/reducing-cost-and-improving-performance-with-claude-platform　train accuracy 98.9%；14 張 held-out 上最終設定 90.5%、原設定 78.6%，成本約 1/5
https://hermes-agent.nousresearch.com/docs/developer-guide/context-compression-and-caching　預設 0.50；window 不到 512K 時最低 0.75（原始碼相同）
https://docs.openclaw.ai/concepts/memory.md　compaction 前預設跑一個 silent turn，寫進當天的 memory/YYYY-MM-DD.md
https://arxiv.org/html/2604.22750v4　2026-12-10 的 v4：同題跑四次，最貴對最便宜的 token 中位 2.03×、花費平均 2.15×。#i4 ¶20 判 OK，但論文量的不是 step；把「step 數可能差一倍」改成「花費可能差一倍」就直接有出處
https://arxiv.org/html/2608.06503　TRACE，2026-10-14 的 v2：590 個 compaction 邊界成對重跑，壓完之後被擋的動作和重抓變多，撐得住「摘要會造成重工」；作者自稱 preliminary
https://arxiv.org/html/2604.02985　Prompt Compression in the Wild，只有 v1；見上
https://arxiv.org/html/2607.08010v2　Tool-making agents，2026-08-24 的 v2：output 14,998 → 6,225，少 58%
https://arxiv.org/abs/2608.21690　Scroll：append-only Event Log，model 寫的程式決定什麼進 context
https://arxiv.org/abs/2604.27296　AdaEdit：在 diff 和整份程式之間選 token 少的
https://arxiv.org/abs/2603.07915　Ares：每一步選 reasoning effort
https://arxiv.org/abs/2509.03581　When to Plan，2026-02-17 的 v3：需要時才 plan
https://arxiv.org/abs/2602.21227　BAAR：每一步在便宜和貴的 model 之間選
https://arxiv.org/abs/2604.23530　MTRouter：每一個 turn 選 model
https://arxiv.org/abs/2602.08234　SkillRL，2026-10-07 的 v2
https://arxiv.org/abs/2506.14852　Agentic Plan Caching；見上
https://export.arxiv.org/api/query　其餘 30 篇用 id_list 查名稱、年份、最新版的摘要（只對摘要，沒有讀全文）：2305.16291、2308.10144、2509.25140、2504.19413、2510.18866、2601.02553、2510.00615、2601.07190、2310.05736、2310.06839、2403.12968、2310.08560、2401.05618、2407.19825、2502.18600、2412.18547、2501.19393、2503.04697、2411.15100、2312.07104、2501.10868、2408.02442、2309.06180、2311.04934、2406.18665、2502.11133、2305.05176、2310.12963、2310.03046、2511.21689
