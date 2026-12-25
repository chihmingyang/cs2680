# l12-2：#top、#tldr、#i5–#i7（142 個單位、283 個主張；2026-12-25）

版本：vLLM 最新 release 是 v0.35.0（2026-12-08），文件的 stable 就是它；頁面引的是 v0.14.1（2026-01）和 v0.8.5 的文件。不是 OK 的多半出在這裡：v0.34.0（2026-11-16）改了幾個預設。SGLang 最新是 v1.0.1（2026-12-22）。論文都對過 arXiv 的版本頁，頁面用的就是最新版：SGLang v2、FastServe v3、VTC v2、Splitwise v2、DistServe v3、Sarathi-Serve v3，其餘只有 v1。

算例用 python 重算，全部對得上（320 KiB、141 GB、43 萬、43 GB、3 個、5 MiB、1,150／3,150／2.7 倍、997、圖4 的 block 數）。圖的字是讀 SVG 核對的，沒有截圖。

## 錯｜#i7 表2 列3 ‹SGLang›
頁面寫：給 KV cache 的記憶體（第 5 章）｜vLLM：--gpu-memory-utilization｜SGLang：—（表前面說「—」是本文沒有查到對應的參數）
來源說：有，叫 `--mem-fraction-static`：weights 加 KV cache pool 一共佔 GPU 記憶體的幾成。調參的文件有一節專講把它調高，讓 KV cache pool 變大。　https://docs.sglang.io/docs/advanced_features/server_arguments　https://docs.sglang.io/docs/advanced_features/hyperparameter_tuning
為什麼不是我看錯：頁面引的就是同一頁 server arguments，它在〈Memory and scheduling〉的第一列。來源紀錄只讀了那一頁的前 100,000 字元，可能是這樣漏掉的。
讀者會弄錯什麼：用 SGLang 的人記憶體不夠或 KV 放不下時，以為沒有這個旋鈕可以調。
建議改成：`--mem-fraction-static`：weights 加 KV cache 佔 GPU 記憶體的比例
把握：高

## 過期｜#i5 表1 列1 ‹PagedAttention›（同一個數字還出現在：#i5 圖2 圖上的字、#i5 ¶5、#i6 圖2 圖上的字、#i6 表1 列1 ‹Block hash（vLLM）›、#i6 ¶18）
頁面寫：Block：固定放 16 個 token 的 KV cache，這個 model 是 5 MiB；圖上「vLLM 預設一塊 16 個」；「最多 15 個 token」兩處
來源說：v0.34.0（2026-11-16）起 `--block-size` 預設是 64，要舊的行為得自己加 `--block-size 16`；只有 AMD 的 ROCm paged attention 還是 16。　https://github.com/vllm-project/vllm/releases/tag/v0.34.0 （#63231）
為什麼不是我看錯：v0.33.0 的 `vllm/config/cache.py` 還是 16，v0.34.0、v0.35.0 是 64。16 是論文（7.2 節）和舊版的預設，但頁面寫的是「vLLM 預設」，沒有寫版本。
讀者會弄錯什麼：短的共同開頭在新版命中不了：50 個 token 的 system prompt 舊版命中 48 個，新版 0 個；1,000 個的從命中 992 個變成 960 個。每個 request 尾端最多空的也從 15 格變 63 格。
建議改成（64 × 320 KiB = 20 MiB，已重算）：
- 表1 列1：Block：固定放 64 個 token 的 KV cache（vLLM 0.34 起的預設，之前是 16 個），這個 model 是 20 MiB（這一章的圖為了畫得下，畫成一塊 4 個 token）
- #i5 ¶5：……也就是最多 63 個 token。
- #i5 圖2、#i6 圖2 的那行字：「vLLM 預設一塊 64 個」（其餘不動）
- #i6 表1 列1：一個 block 64 個 token，只比填滿的 block；……
- #i6 ¶18：……差的那不到一個 block（最多 63 個 token）通常不是重點……（判斷本身仍成立）
把握：高

## 過期｜#i5 ¶11（同一個參數還出現在：#i7 表2 列3 ‹vLLM›）
頁面寫：或把 --gpu-memory-utilization 調高，多給 KV cache 一點記憶體。
來源說：v0.34.0 起，NVIDIA（CUDA）和 AMD（ROCm）的 GPU 上預設已經是 1.0，KV cache 照暖機後實際剩下的記憶體開；官方建議多數情況把這個參數拿掉，自己設低於 1.0 的值反而會拿走 KV cache 的記憶體。其他情況預設 0.92，才有得調高。　https://docs.vllm.ai/en/stable/configuration/optimization/　https://github.com/vllm-project/vllm/releases/tag/v0.34.0 （#56492）
為什麼不是我看錯：頁面連的 v0.14.1 文件確實寫調高，那時預設 0.9；stable 文件的同一節改成「不要設，或調高」。
讀者會弄錯什麼：照舊習慣寫 `--gpu-memory-utilization 0.95`，以為多給了，其實比預設少，preemption 更多。
建議改成：「……把 --max-num-seqs 調小，少收一點人；或多給 KV cache 一點記憶體：vLLM 0.34 起在 NVIDIA GPU 上預設就用到滿，檢查啟動指令有沒有把 --gpu-memory-utilization 設低；更早的版本預設 0.9 左右，可以調高。」表2 列3：`--gpu-memory-utilization`（0.34 起預設 1.0，通常不必設）。連結換成 stable。
把握：高

## 過期｜#i5 ¶10（同一個說法還出現在：#i5 code1 說明、code1 內容）
頁面寫：依 2026-12 查到的 vLLM 文件，預設用 recompute，發生時 log 裡會有這一行：WARNING ... Sequence group 0 is preempted by PreemptionMode.RECOMPUTE mode ...
來源說：「預設 recompute」對。那行 WARNING 是舊引擎 V0 的 scheduler 印的；現在的引擎（V1）不印。在 vLLM 的 repo 裡搜這句話，只剩文件那一頁有，程式碼裡沒有。現在的線索在定期印的統計行：那段時間發生過 preemption 才多一欄 `Preemptions: N`。　https://github.com/vllm-project/vllm/blob/v0.35.0/vllm/v1/metrics/loggers.py　https://github.com/vllm-project/vllm/blob/v0.35.0/vllm/v1/core/sched/scheduler.py
為什麼不是我看錯：文件（stable 也是）還留著這個範例，所以頁面照抄沒有抄錯，是文件沒跟上。v0.9.2 同時有兩個 scheduler，只有 V0 那個有這句；v0.14.1、v0.35.0 的 V1 scheduler 都沒有。
讀者會弄錯什麼：在 log 裡 grep `preempted`，找不到就以為沒有發生 preemption。
建議改成：「預設用 recompute。發生過 preemption 時，vLLM 定期印的統計那一行會多出 `Preemptions`：」code1 說明：「vLLM 的統計 log（照 v0.35.0 程式裡的格式寫的，數字是舉例，前後省略）」code1 內容：`Engine 000: ... Running: 58 reqs, Waiting: 12 reqs, ... Preemptions: 3, GPU KV cache usage: 99.2%, ...`
把握：高（舊的那行不會出現）；中（新的那行是照格式字串拼的，沒有實際跑過）

## 過期｜#i6 表1 列2 ‹Block hash（vLLM）›（同一個說法還出現在：#i7 表2 列4 ‹vLLM›）
頁面寫：vLLM 的 scheduler 不拿它排順序：排隊的順序只有 fcfs 與 priority 兩種
來源說：policy 的確只有這兩種。但 v0.34.0 起，fcfs 之下可以開 `--cache-aware-admission-window N`：等待的前 N 個 request 裡，prefix 已經在 cache 裡的先進。預設 0，就是關著。　https://docs.vllm.ai/en/stable/cli/serve/ （SchedulerConfig）　https://github.com/vllm-project/vllm/releases/tag/v0.34.0 （#54625）
為什麼不是我看錯：v0.35.0 的 scheduler 有 `_reorder_waiting_by_cached_prefix()`，命中最長的排前面，正是頁面說 vLLM 不做的事。預設行為和頁面一樣，所以只差一個「預設」。
讀者會弄錯什麼：想要 cache-aware scheduling 的人以為非換到 SGLang 不可。
建議改成：「一張 hash 對到 block 的表。vLLM 的 scheduler 預設不拿它排順序（fcfs 或 priority）；要的話另外開 --cache-aware-admission-window（〈查閱〉的參數表）」。表2 列4：「--scheduling-policy：預設 fcfs，另有 priority（照 request 自己帶的優先權）；--cache-aware-admission-window：讓前 N 個裡已在 cache 裡的先進，預設關」
把握：高

## 過期｜#i5 ¶7（圖3、滑桿畫的是同一個機制，當成論文的做法看不用改）
頁面寫：最直接的用途是同一個 prompt 要好幾個不同的回答（例如 API 的 n 參數）。每個回答各有一張 block table，prompt 的部分指到同一批 physical block。其中一個回答要寫進共用的 block 時，先複製一份再寫
來源說：論文 4.4 節就是這樣，頁面沒有讀錯。現在的 vLLM 把 n 個回答拆成 n 個獨立的 request，靠第 6 章的 prefix cache 共用填滿的 block；最後沒填滿的那一塊各算各的，不複製。Copy-on-write 的程式還在，但只用在 Mamba 這類混合架構的部分命中。　https://github.com/vllm-project/vllm/blob/v0.35.0/vllm/v1/engine/parallel_sampling.py　https://github.com/vllm-project/vllm/blob/v0.35.0/vllm/v1/core/kv_cache_utils.py
為什麼不是我看錯：`async_llm.py` 在 n>1 時逐一送出 child request；`resolve_kv_cache_block_sizes` 規定一般 model 只能命中整塊。官方的 Paged Attention 頁也標明是歷史文件。
讀者會弄錯什麼：關掉 prefix caching 還以為 n 個回答共用 prompt 的 KV；其實會 prefill n 次、存 n 份。
建議改成：在「這叫 copy-on-write（寫入時才複製）」後面加半句：「（這是論文的做法；現在的 vLLM 把 n 個回答當成 n 個 request，靠第 6 章的 prefix cache 共用填滿的 block，最後沒填滿的一塊各算各的）」
把握：高（程式碼這樣寫）；中（要不要改由主線決定：機制本身沒教錯）

## 過頭｜#i5 ¶11
頁面寫：觀察的指標是 vllm:num_preemptions（累計的暫停次數）。
來源說：文件的表列的是這個名字，但 Prometheus 的 Python client 會替 counter 加上 `_total`，所以 `/metrics` 上和查詢時要用 `vllm:num_preemptions_total`。vLLM 自己的 benchmark script 抓的就是後者。　https://github.com/vllm-project/vllm/blob/v0.35.0/benchmarks/kv_cache_watermark.sh
為什麼不是我看錯：`loggers.py` 用的是 `prometheus_client` 的 `Counter`，建立時的名字沒有 `_total`，輸出時才加。同一堂第 2 章教讀者直接寫 PromQL，照頁面的名字查會是空的。
讀者會弄錯什麼：拿 `vllm:num_preemptions` 設警報，永遠查無資料、永遠不響，以為沒有 preemption。
建議改成：觀察的指標是 `vllm:num_preemptions_total`（累計的暫停次數；文件的表上沒有寫 `_total`）。
把握：高

## 過頭｜#i5 ¶11（#i5 圖4「直接丟掉」是同一件事，圖可以不改）
頁面寫：暫停的 request 之前算好的 KV 等於白算
來源說：vLLM 暫停一個 request 時，它的 block 回到 free 清單，hash 還在；回來時先查一次 prefix cache，還沒被別人拿走的 block 直接接回去。統計裡還有一欄專門數「被暫停過的 request 命中幾個 token」。　https://github.com/vllm-project/vllm/blob/v0.35.0/vllm/v1/metrics/stats.py
為什麼不是我看錯：這就是頁面自己在 #i6 圖3 講的機制（沒有人用、還留著，查到就拿回來），prefix caching 又是預設開的。記憶體很擠時 block 很快被拿走，所以「大半白算」常常成立，「等於白算」不是通則。
讀者會弄錯什麼：把每次 preemption 都當成一次完整的 prefill 來估代價，會高估。
建議改成：「暫停的 request 之前算好的 KV，被別人拿走的部分要重算，它的使用者也會看到一次長的 stall。」
把握：中（事實確定；實際接得回多少看當時多擠）

## 過頭｜#i6 ¶19
頁面寫：只有一個 client 的服務不必處理；好幾個 client 共用一台 engine 時才要。
來源說：SGLang 論文說 greedy 的 cache-aware 排法會讓 request 餓死，講的是 request，沒有限定要有好幾個 client。　https://arxiv.org/html/2312.07104v2 （第 3 節末）
為什麼不是我看錯：頁面把 client 定義成「一個使用者或一個應用」。只有一個應用時，照重疊長度排，開頭少見的那幾個 request 一樣一直排在後面。不必處理的只有「client 之間的公平」。SGLang 自己在 queue 超過 128 個時也多半退回 fcfs（hyperparameter tuning，〈LPM under long waiting queues〉）。
讀者會弄錯什麼：單一應用開了 `lpm` 就不看長尾，少見的 prompt 的 TTFT 一直往上卻不知道原因。
建議改成：「只有一個 client 時不必處理 client 之間的公平，但開頭少見的 request 一樣可能一直排不到，要看 TTFT 的 P99。」
把握：高（論文沒有這個限定）；中（影響大小看流量）

## 重開過的來源
- https://github.com/vllm-project/vllm/releases/tag/v0.34.0 ：block size 16 改 64、gpu_memory_utilization 預設 1.0、cache-aware admission（預設關）
- https://docs.vllm.ai/en/stable/configuration/optimization/ ：preemption 的四個對策、預設 RECOMPUTE；仍印著舊的 WARNING 範例
- https://docs.vllm.ai/en/stable/cli/serve/ ：--scheduling-policy、--cache-aware-admission-window、--max-num-seqs、--block-size；沒有換 eviction policy 的參數
- https://docs.vllm.ai/en/latest/design/prefix_caching/ ：只 cache 滿的 block、LRU、反序釋放；V1 的 block table 只能往後加
- https://docs.vllm.ai/en/stable/usage/metrics/ ：表上寫 vllm:num_preemptions
- https://docs.vllm.ai/en/stable/design/paged_attention/ ：開頭標明是歷史文件
- https://github.com/vllm-project/vllm/blob/v0.35.0/vllm/config/cache.py ：DEFAULT_BLOCK_SIZE = 64；enable_prefix_caching 預設 True（另對過 v0.14.1 到 v0.34.0 之間八個版本）
- https://github.com/vllm-project/vllm/blob/v0.35.0/vllm/v1/core/sched/scheduler.py ：fcfs 下暫停 running 的最後一個；照 cache 重排的函式
- https://docs.sglang.io/docs/advanced_features/server_arguments ：--mem-fraction-static、--page-size 預設 1、--schedule-policy 預設 fcfs、--radix-eviction-policy 預設 lru
- https://docs.sglang.io/docs/advanced_features/hyperparameter_tuning ：調高 --mem-fraction-static；lpm 在 queue 超過 128 時的行為
- https://arxiv.org/html/2309.06180 ：20.4–38.2%、20–26%、2–4 倍、最晚到的先暫停、block size 16 是 7.2 節選的
- https://arxiv.org/html/2312.07104v2 ：page 等於 1 個 token、先丟 LRU 的葉子、greedy 排法會 starvation
- https://arxiv.org/html/2305.05920v3 ：下一層的 quantum 是上一層的兩倍；進時間夠做完第一步的最高層
- https://arxiv.org/html/2408.15792 ：每個 iteration 打分、排序、組 batch
- https://arxiv.org/html/2501.14312 、https://arxiv.org/html/2401.00588 、https://arxiv.org/html/2503.18292 ：DLPM、VTC、Jenga 那三列的做法都對
- https://arxiv.org/abs/2507.09019 、https://arxiv.org/abs/2311.18677 、https://arxiv.org/abs/2403.02310 、https://arxiv.org/abs/2401.09670 ：摘要撐得住〈查閱〉各列；Orca 那列依 sources/l12.md 的引文，沒有重開
