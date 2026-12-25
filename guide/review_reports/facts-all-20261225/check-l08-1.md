## 錯｜#i3 ¶14（同一個算法還出現在：#i3 圖3 滑桿、#i3 code1 內容、#i3 ¶12、#i3 ¶16；題庫裡用到 287.5K／80K／「停一次就夠」的題也要一起改）
頁面寫：「完全沒停過才是 5 分鐘划算；上圖的例子只要停過一次，1 小時 TTL 就便宜三倍以上。Agent 的 context 通常比新增的內容大得多，換別的數字方向也一樣。」
來源說：重算，用頁面自己的倍率。圖上一開始那 200K 也是寫進 cache 的，1 小時 TTL 要付 2×（400K），5 分鐘付 1.25×（250K）。¶12 說「只比不同的部分」，這一筆兩邊差 150K，卻沒算。補上之後是 5 分鐘 537.5K、1 小時 480K，只便宜約 11%，不是 3.6 倍。整個 session 一起看，划算的條件是「每次停頓時的 context 加起來 > 寫進 cache 總量的 0.65」（0.75 ÷ 1.15；cache read 0.05× 時是 0.625）。逐步模擬 40 步、每步 5K：停一次在第 10 步，5 分鐘 697.5K、1 小時 790K；停在第 20 步，755K 對 790K，都是 5 分鐘便宜；停在第 27 步以後才反過來；第 10、20 步各停一次，812.5K 對 790K，1 小時便宜。倍率見 https://platform.claude.com/docs/en/about-claude/pricing.md
為什麼不是我看錯：圖說有寫「從對話進行到一半開始，200K 已經在 cache 裡」，但要讓它撐過 26 分鐘，它當初就得用 2× 寫。中途才從 5 分鐘改成 1 小時也逃不掉：prompt-caching 文件〈Mixing different TTLs〉寫明，1 小時的斷點沒命中時，5 分鐘那份的 hit 不算，要用 2× 重寫。
讀者會弄錯什麼：以為停一次就該改 1 小時、能省三倍；短 session 或早早停過一次的 session 改了反而多付。結論「互動 session 用 1 小時、subagent 用 5 分鐘」仍成立（常停的 session 會過 0.65；Uber 也這樣設），錯的是門檻和幅度。
建議改成：code1 的 G 改成「整個 session 寫進 cache 的 token（上圖是一開始的 200K 加後來的 30K）」，算式不變；圖的兩根長條改成 537.5K 與 480K，結算改成「1 小時 TTL 便宜約一成」。¶14 改成「沒停過是 5 分鐘划算。停過也不一定要換：每次停頓時的 context 加起來，超過整個 session 寫進 cache 的量的三分之二左右，1 小時才划算。只在開頭停一次還不到；一路上常停的互動 session 通常會超過，所以<strong>有人會停下來想的互動 session 用 1 小時</strong>。」¶16「這個預設只在沒有停頓時划算」改成「這個預設在很少停頓時划算」。
把握：高

## 錯｜#i2 ¶13（同一個說法還出現在：#i2 ¶12「cache write 裝了兩種內容」、#i2 ¶14）
頁面寫：「逐段比對內容之前有沒有送過，把 cache write 拆開看：81% 是過期之後重算的舊內容，真正的新內容不到兩成」
來源說：19% 對，但 81% 不全是過期。論文（v2，2026-06-30）算法是「context 增加的量減掉上一步的 output」，不是逐段比對；剩下的 81% 還包含上一步的 output 在下一步重新送進去（§5.3：Claude 和 GPT-5.5 主要是這樣）。使用者停頓造成的 cache miss，論文估的上限是 append token 的 45.9%；全部救回來，總花費最多少 12.8%（Table 13）。另外論文自己有算花費：prefix 59.5%、append 29.2%、output 11.2%（Table 5），和頁面換算的 58／32／10 接近。　https://arxiv.org/html/2606.30560 §4.3、§5.3、§7.3、§7.5
為什麼不是我看錯：頁面引的部落格那段先講過期再講 81%，讀起來像同一件事；論文把兩者分開量了。81%、19% 兩個數字本身沒錯，圖3 只標「重算的舊內容」，也沒錯。
讀者會弄錯什麼：以為把 TTL 拉長就能把圖3 那 26% 幾乎全省下來，實際上限約 12.8%。
建議改成：¶13「華盛頓大學的 TraceLab（2026-06）分析自己實驗室的 coding agent session，把 cache write 拆開看：真正的新內容只有 19%，其餘 81% 是 model 已經看過、又重算一次的舊內容。最大的一塊是使用者停頓之後 cache 過期，論文估計最多佔 cache write 的 46%；另一塊是上一步的 output，下一步第一次送進去時還不在 cache 裡。」¶12「裝了兩種內容」改成「裝了三種內容：真正的新內容、上一步的 output、過期之後重算的舊內容」。¶14 第一句後補「論文估計這樣最多省總花費的 13%」。guide/sources/l08.md 那筆的「作者沒有算花費」只適用部落格，論文有算。
把握：高

## 過頭｜#i2 圖1 滑桿（同一個說法還出現在：#i2 圖1 內容「和上一步完全相同，只有黃色是新的」）
頁面寫：「第一次出現的只有 32K：system prompt 和 tool 定義 12K，加五步各新進來的 4K。其餘 98K 都是重送，佔 75%」
來源說：上一步的 output 到下一步才第一次當成 input 送進去。Claude 文件的多輪表格寫，每次 request 寫進 cache 的是上一則回覆加新的 user 訊息，不是只有新訊息。算進去是第一次出現 36K、重送 94K（72%）。　https://platform.claude.com/docs/en/build-with-claude/prompt-caching.md〈How automatic caching works in multi-turn conversations〉；TraceLab §5.3 量到同一件事
為什麼不是我看錯：圖上「粉色下一步變成歷史」是對的，把 output 當成 model 已經看過也說得通；但接著 ¶8 說和上一步相同的部分照 cache read 收，兩句接起來，讀者會把 output 那 1K 也算成 cache read。自架的 vLLM 和 GPT-5.4 會留下 output 的 KV，那裡才是 cache read。
讀者會弄錯什麼：估自己的 cache write 時漏掉每一步的 output；圖上的例子少算兩成（每步 4K，實際 5K）。
建議改成：滑桿的文字改「第一次出現的 36K：system prompt 和 tool 定義 12K、五步各新進來的 4K，加前四步的 output（下一步第一次送進去，照 cache write 收）。其餘 94K 都是重送，佔 72%」；圖上那句改成「重送的部分：上一步已經送過或產生的，只有黃色是新的」。不重畫圖的話，至少在圖說補「上一步的 output 第一次送進去時照 cache write 收」。
把握：中

## 過期｜#i3 註 t2 表1 列6、列7 各格（同一個來源還有：#i3 註 t2 ¶5）
頁面寫：「GPT-5.6 Sol／促銷價至少到 11/21：$4、$0.40、$5、$20」「Gemini 4 Argon／12/1 起全部加倍：$2、$0.10、$10」
來源說：GPT-5.6 Sol 促銷已結束，現在 input $5、cache read $0.50、cache write $6.25、output $30；OpenAI 的 cache write 1.25× 買的是 30 分鐘，不是 5 分鐘，另有 12 小時的 2.5×。Gemini 4 Argon 12/1 起是 $4／$0.20／$20，12/15 已停用，request 自動轉給 Gemini Carbon（同價）；Gemini 4 全系列 2027-01-12 起 cache write 收 1.25×。Claude 五列都沒變，但少了新一代：Fable 5.2 是 $8／$0.20／$10／$16／$40，Opus 5.6、Sonnet 5.6 和 5.5 同價。　https://developers.openai.com/api/docs/models/gpt-5.6-sol 、 https://ai.google.dev/gemini-api/docs/changelog.md.txt 、 https://ai.google.dev/gemini-api/docs/caching.md.txt 、 https://platform.claude.com/docs/en/about-claude/pricing.md
為什麼不是我看錯：表上標了查詢日和到期日，但兩個到期日都過了，表格沒有更新；把 GPT 的 $5 放在「5 分鐘 write」欄，當時也不對。
讀者會弄錯什麼：照表算 GPT-5.6 Sol 會少估，output 少估三分之一；呼叫已停用的 model 名。
建議改成：標題日期改 2026-12-25。列1–3 換成 Fable 5.2、Opus 5.6、Sonnet 5.6（或並列）。列6 改「GPT-5.6 Sol」$5、$0.50（0.1×）、$6.25（1.25×，留 30 分鐘）、—、$30。列7 改「Gemini Carbon」$4、$0.20（0.05×）、—、—、$20。¶5 的 Gemini 那句改成「例如 Gemini 4 的 prefix cache 不必設定，遇到共同的開頭自動打折；cache write 目前不另外收錢，2027-01-12 起收 input 的 1.25×」。
把握：高

## 過頭｜#i3 ¶7（同一件事也缺在：#i3 註 n-breakers 表1）
頁面寫：「要 cache hit，三件事都要成立：算的是同一個 model、開頭一字不差、上次留下的結果還沒過期。所以打斷它的動作也只有三類」
來源說：還有一類，fast mode 開或關。三件事都成立，cache 一樣不通用；Claude Code 文件寫，對話中途第一次開 fast mode，到那時為止的整段對話照 fast mode 的價格重寫一次 cache。　https://code.claude.com/docs/en/prompt-caching.md〈Turning on fast mode〉、https://platform.claude.com/docs/en/build-with-claude/fast-mode.md
為什麼不是我看錯：可以硬說 fast 算另一個 model，但官方說是同一個 model、不同的 inference 設定；頁面在單價註和 ¶29 都介紹了 fast mode，沒提這個代價，查閱表七種動作裡也沒有。
讀者會弄錯什麼：做到一半嫌慢就開 /fast，不知道整段 context 要用兩倍單價重寫。
建議改成：「算的是同一個 model（fast mode 和標準速度也各有一份 cache）、開頭一字不差、……」；查閱表換 model 那一列的動作欄改「換 model，或開關 fast mode」，為什麼斷改「每個 model、每種速度各一份 cache」，標題的「七種」不用改。
把握：高

## 過頭｜#i3 ¶26
頁面寫：「API 的單價不隨 context 長度變（Claude 整個 1M context 同價，見單價註）」
來源說：同一頁的單價註就有兩個反例：Haiku 5.5 的 prompt 超過 100K，單價變 5 倍；GPT-5.6 Sol 超過 272K，input 2×、output 1.5×。OpenAI 現在的定價表對新 model 也分 short、long 兩種價。　https://platform.claude.com/docs/en/about-claude/pricing.md〈Long context pricing〉、https://developers.openai.com/api/docs/pricing
為什麼不是我看錯：括號只講 Claude，但前半句寫的是「API」，而且 Haiku 5.5 也是 Claude。
讀者會弄錯什麼：以為塞長 context 只多付 token 數的錢，沒發現跨過門檻整個 request 都加價。
建議改成：「多數 Claude model 的單價不隨 context 長度變（整個 1M context 同價，見單價註），本文的解讀是：……長 context 的 decode 實際上更貴，provider 用平均價把它攤掉；也有的直接對長 prompt 加價（Haiku 5.5 超過 100K、GPT-5.6 Sol 超過 272K）。」
把握：高

## 過期｜#i3 註 n-breakers 表1 列5 ‹為什麼斷›（連同 ‹怎麼避開› 的「文件列了 Opus 5.5 等四個」）
頁面寫：「官方的 API 範例把 effort 從 medium 改成 low，cache read 變成 0」「用較新的 model（文件列了 Opus 5.5 等四個）時不必避，官方文件說改 effort 會保留 cache」
來源說：那個範例在現在的文件裡找不到。現在的對照表寫：Opus 5、Sonnet 5、Fable 5 和更早的 model，改最上層 effort 可能連 tools、system 一起失效；其他較新的 model，tools 和 system 保留，只有 messages 可能失效。Claude Code 那邊，名單是 Fable 5.1、Opus 5.5、Sonnet 5.5 以後的版本和 Haiku 5.5；Bedrock、Google Cloud、Claude apps gateway 要 v2.1.347 以上，組織有 HIPAA 設定或關掉 experimental betas 時不保留。　https://platform.claude.com/docs/en/build-with-claude/thinking/reference/context-and-caching.md 、 https://code.claude.com/docs/en/prompt-caching.md〈Changing effort level〉
為什麼不是我看錯：找過 effort、effort-per-message、adaptive、extended-thinking、thinking、troubleshooting、cache-diagnostics、prompt-caching 八頁，都沒有這個 medium → low 的例子。前半句「有的 model 寫在更前面，就全部重算」仍成立。
讀者會弄錯什麼：用 Opus 5.6 的人以為自己不在名單上，或 HIPAA 組織的人以為改 effort 不影響 cache。
建議改成：為什麼斷：「……所以 messages 要重算；較舊的 model（Opus 5、Sonnet 5、Fable 5 和更早）把它寫在 tools 和 system 之前，就全部重算」（刪掉範例那句）。怎麼避開的最後一句：「在 Claude Code 裡用 Opus 5.5、Sonnet 5.5、Fable 5.1 以後的 model 或 Haiku 5.5 時不必避，改 effort 會保留 cache（組織有 HIPAA 設定時除外）」。
把握：中（範例可能搬到我沒找到的頁；名單和條件是高）

## 過頭｜#i2 ¶20
頁面寫：「最後這一招叫 compaction，它要多一次 model call，丟掉的內容也拿不回來」
來源說：Claude Code 壓縮之後，原本的訊息還在本機的 transcript 裡，Claude 可以回去查細節。　https://code.claude.com/docs/en/checkpointing.md〈Guide a summary〉
為什麼不是我看錯：在 context 裡確實沒了，自己寫的 harness 沒存 transcript 就真的拿不回來；所以是少了前提，不是全錯。〈Context Management〉同一句話已被標錯（notes/fact/out/l04-1.tsv #i5 ¶9），兩堂要一致。
讀者會弄錯什麼：以為 compaction 漏掉的東西救不回來，不去叫 agent 回查 transcript。
建議改成：「它要多一次 model call，丟掉的內容也不在 context 裡了，要用得回頭查完整紀錄（有存的話）」
把握：高

## 過頭｜#i3 ¶19
頁面寫：「多數在 1 小時內跑完，最長要等 24 小時」
來源說：24 小時是期限，不是保證。到時還沒跑到的 request 會變成 expired，沒有結果，也不收錢；需求高時會更多。　https://platform.claude.com/docs/en/build-with-claude/batch-processing.md
為什麼不是我看錯：「最長要等」對等待的人沒錯，但讀起來像 24 小時內一定做完。
讀者會弄錯什麼：離線流程沒處理 expired，少了一部分結果而不知道。
建議改成：「多數在 1 小時內跑完，24 小時還沒跑到的會過期，要自己重送（不收費）」
把握：中

## 過頭｜#i3 code2 內容
頁面寫：「vllm:prefix_cache_queries 1200000」「vllm:prefix_cache_hits 900000」（畫成 /metrics 印出來的樣子）
來源說：vLLM 用 prometheus_client 的 Counter 定義這兩個指標，這個套件在 /metrics 輸出時會自動加上 _total；vLLM 設計文件的輸出範例也是 vllm:generation_tokens_total{model_name="…"}。　https://prometheus.github.io/client_python/instrumenting/counter/ 、 https://raw.githubusercontent.com/vllm-project/vllm/main/vllm/v1/metrics/loggers.py 、 https://docs.vllm.ai/en/stable/design/metrics.html
為什麼不是我看錯：圖說標了「數字是示意，名稱依文件」，文件的指標表確實寫沒有 _total 的名字；但這裡畫的是 terminal 印出來的樣子。grep prefix_cache 還是抓得到，算法也對。
讀者會弄錯什麼：照這個名字在 Prometheus 寫查詢，查不到資料；grep 還會多抓到 external_prefix_cache_* 兩行。
建議改成：兩個名字的輸出行改成 vllm:prefix_cache_queries_total 與 vllm:prefix_cache_hits_total，圖說補「省略 label」。
把握：高

## 重開過的來源
https://prometheus.github.io/client_python/instrumenting/counter/　Counter 輸出時自動加 _total
https://platform.claude.com/docs/en/about-claude/pricing.md　2026-12-25：Claude 五列價格沒變；新增 Fable 5.2 $8/$40、Opus 5.6、Sonnet 5.6；fast mode、batch 5 折、1M 同價都成立
https://platform.claude.com/docs/en/build-with-claude/prompt-caching.md　tools → system → messages；上一則回覆在下一步寫進 cache；TTL 從 request 開始算；換 TTL 時 5 分鐘那份的 hit 不算
https://platform.claude.com/docs/en/build-with-claude/thinking/reference/context-and-caching.md　最上層 effort 改了哪一段會失效，新舊 model 不同
https://platform.claude.com/docs/en/build-with-claude/effort-per-message.md　per-message effort 不動前綴，支援名單加了 5.2、5.6
https://platform.claude.com/docs/en/build-with-claude/batch-processing.md　多數 1 小時內；24 小時過期不收費；cache 命中率 30–98%
https://platform.claude.com/docs/en/build-with-claude/fast-mode.md　最多 2.5×、Opus 5.5 $8/$40、不能 batch、不同速度不共用 cache
https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-search-tool.md　defer_loading 的 tool 不進 context，至少一個 tool 不能延後
https://code.claude.com/docs/en/prompt-caching.md　TTL 預設表、promptCacheTtl、compaction 讀 cache、fast mode 開關會斷 cache，都還是現行版本
https://code.claude.com/docs/en/costs.md　$13／活躍日、$150–250／月，沒變
https://code.claude.com/docs/en/checkpointing.md　壓縮後原訊息留在 transcript
https://arize.com/blog/cost-per-successful-task-ai-model-benchmark.md　四個 model 的數字、8/40、25/40、65%／14% 都對
https://arxiv.org/html/2606.30560　TraceLab，v2（2026-06-30）是最新；19%／81%、45.9%、12.8%、花費比例 59.5／29.2／11.2
https://syfi.cs.washington.edu/blog/2026-06-25-tracelab/　52.56B／2.34B／186.9M、81% 對
https://arxiv.org/html/2601.06007　Don't Break the Cache，最新是 v2（2026-01-31），頁面連到 v1；Table 2 兩版相同（27.8–81.4%、−8.8 到 30.9%），連結建議改成不帶版本
https://claude.com/blog/lessons-from-building-claude-code-prompt-caching-is-everything　hit rate 設告警、太低當 SEV，成立
https://www.uber.com/blog/efficient-software-factory/　互動 session 改 1 小時、subagent 維持 5 分鐘，成立（用 WebFetch 讀）
https://manus.im/en/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus　JSON key 順序不穩會破 cache，成立
https://www.rfc-editor.org/rfc/rfc8259　object 是 unordered collection，成立
https://unpkg.com/@earendil-works/pi-ai@1.5.2/dist/cache-warming.js　Pi 的 keep-alive：預期省不到 $0.05 就不送
https://raw.githubusercontent.com/vllm-project/vllm/main/vllm/v1/core/kv_cache_manager.py　prefix_cache_queries 記的是 request.num_tokens，¶18「本文的理解」成立，可以拿掉那個但書
https://docs.vllm.ai/en/stable/usage/metrics.html　兩個 counter 名稱與單位（token）沒變
https://developers.openai.com/api/docs/models/gpt-5.6-sol　$5／$0.50／$6.25／$30；超過 272K 是 2×、1.5×；write 留 30 分鐘
https://ai.google.dev/gemini-api/docs/changelog.md.txt　Argon 12/1 漲價、12/15 停用轉 Carbon
https://ai.google.dev/gemini-api/docs/caching.md.txt　2027-01-12 起 Gemini 4 的 cache write 收 1.25×
