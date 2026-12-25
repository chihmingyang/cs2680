# l12b-2 查證結果：不是 OK 的（#i5、#i6、#i7）

## 錯｜#i5 表1 列4 ‹每個 token、每張 GPU 送出›（同一個說法還出現在：#i5 ¶2 小標、#i5 ¶12、#i7 表3 列3；根源在 #i4 ¶8、#i4 表1 列2，那一章歸 l12b-1）
頁面寫：Expert……約 3.9 MB；「TP、EP 是 PP 的 240 倍」；「EP 的通訊量和 TP 一樣多」；EP 的式子 2 × [(G − 1) ÷ G] × k × M。
來源說：重算，漏了一次 ÷ G。TP 時一個 token 由 4 張 GPU 一起算，每張都送 1.5 份 vector，所以 3.9 MB 真的是「每張」。EP 時一個 token 只在一張 GPU 上（#i4 ¶3 自己這樣定義）：dispatch 由那一張送出 2 × 3/4 = 1.5 份，combine 由放 expert 的那幾張合計送回 1.5 份，一層 3 份是 **4 張合計**，每張平均 0.75 份。所以每個 token、每張 GPU 是 2 × 0.75 × 2 × 16,384 × 80 ÷ 4 ≈ 0.98 MB，是 TP 的 1/4、PP 的 60 倍。
為什麼不是我看錯：頁面自己的下一列就對不起來。#i7 表3 列4 說一步 1,024 個 token 時每張平均收到 512 份，其中 3/4 從別張來，4 張合計收到 1,536 份；用列3 的式子代 1,024，一次 dispatch 每張就送出 1,536 份、4 張合計 6,144 份，送出是收到的 4 倍。只有把 M 解釋成「這張 GPU 自己手上的 token」，列3 才對，但那時 4 張合計處理的是 4 倍的 token，不能和 TP 同一欄比；而且 #i7 ¶5 寫明是 decode 一個 token。課程 slides 也寫約 3.9 MB（slides/l12-notes.md 第 446 行），錯是從那裡帶進來的。
讀者會弄錯什麼：估同一個 batch 的 EP 流量時高估 4 倍（G 越大差越多，8 張時高估 8 倍），以為 EP 和 TP 對線路的要求一樣，看不出為什麼 DeepSeek 能把 EP 跨 18 台。
建議改成：
- #i5 ¶2 小標：「四種切法的每 token 通訊量：TP 是 PP 的 240 倍，EP 約 60 倍」
- #i5 表1 列4：「約 1 MB（一個 token 只在一張 GPU 上，送出的量由 4 張分攤）」
- #i5 ¶12：「EP 平均每張送出的量約是 TP 的四分之一，還是 PP 的 60 倍，原則上也該留在 NVLink 裡。」
- #i7 表3 列3 式子：「2 × [(G − 1) ÷ G] × k × M ÷ G」；數字：「k = 2：2 × 0.75 × 2 × 16,384 ÷ 4 = 12,288 bytes；× 80 層 ≈ 1 MB」，列名改「平均每張 GPU 送出」
- #i4 ¶8、表1 要一起改（「它和 TP 剛好一樣多」不成立）
把握：高

## 過頭｜#i5 ¶5（同一個說法還出現在：#i7 表1 列5 ‹代價›「只幫 prefill，不幫 decode」；#i4 ¶14）
頁面寫：Context parallelism 不在表裡：它只在 prefill 用。
來源說：vLLM 已經有 decode context parallel（`--decode-context-parallel-size`）：TP 的張數多過 KV head 數時，KV cache 會重複放，它把一個 request 已經算好的 K、V 依 token 分給這些 GPU，容量變大；最新版文件還寫長 context 時 decode 每個 token 的時間會下降，短的可能變慢。頁面引用的 v0.34.0 文件就有這一節。　https://docs.vllm.ai/en/v0.34.0/serving/context_parallel_deployment/ 、https://docs.vllm.ai/en/latest/serving/context_parallel_deployment/
為什麼不是我看錯：頁面的定義是「切 prompt 的 token」，照 ring attention 的做法 decode 確實沒有序列可切；但 decode 時可以切的是已經存下來的 K、V，名字也叫 context parallelism。說「只」就不成立。
讀者會弄錯什麼：長 context 的 agent 卡在 KV cache 容量時，以為 context parallelism 幫不上忙。
建議改成：#i5 ¶5「Context parallelism 不在表裡：這一堂講的做法用在 prefill，傳的是 K、V，量跟著 prompt 的長度走。」；#i7 表1 列5「每層要把 K、V 沿 ring 傳 G − 1 輪；這種做法只幫 prefill（decode 時改切存好的 KV cache，是另一種，vLLM 叫 decode context parallel）」
把握：高

## 過頭｜#i6 ¶5（切成 2 張比 4 張快約一成，拿來選 DP2 × TP2）
頁面寫：每次 all-reduce 只要 2 張 GPU 同步，第 5 章的量測裡，切成 2 張時 decode 每個 token 比切成 4 張快約一成（那份量測一次只跑一個 request）。
來源說：那台機器的 4 張 A100 是兩張一對用 NVLink、兩對之間走 PCIe，所以 2 張那組全在 NVLink 裡，4 張那組要跨 PCIe；差的一成分不出是「同步的張數」還是「線」。　https://arxiv.org/html/2512.01644v1 （實驗設定、Table 4）。Databricks 2023-10 用 TensorRT-LLM 在 A100 上量 MPT-7B，方向相反：2 張增到 4 張，每個輸出 token 的時間在 batch 1 少約 12%、batch 16 少 33%；Llama2-70B 4 張增到 8 張也有改善。　https://www.databricks.com/blog/llm-inference-performance-engineering-best-practices
為什麼不是我看錯：#i5 ¶17 提到「最慢的線是 PCIe」，但沒說只有 4 張那組會碰到它。導讀的 4 張 H200 有 NVLink，條件不同；70B 的讀取下限也是 TP2 14.7 ms、TP4 7.3 ms。
讀者會弄錯什麼：以為 70B 切成 2 張會比 4 張回得更快，為了單一使用者的速度選 DP2 × TP2，結果可能更慢。
建議改成：「Context 短時選 DP2 × TP2：KV cache 的空間本來就夠，多放一份 weights 不礙事，兩個 replica 也互不影響，一個出問題另一個還在。每個 token 哪一種快，現有的量測方向不一（第 5 章那份是 2 張快約一成，但它的 4 張有一段走 PCIe），和 throughput 一樣要用自己的 workload 量。」
把握：高

## 過頭｜#i5 ¶14 小標、#i5 圖3 標題（同一個說法還出現在：#i5 ¶19「依據只有這一份量測」、#i6 ¶9「TP 在同一台裡都沒有讓 decode 變快」）
頁面寫：TP 對 decode 的實測：一張 GPU 放得下的 model，切了反而變慢。
來源說：Wang 等的數字對，但那是一組硬體、一個 engine、batch 1。有相反的量測：上一條的 Databricks（2 → 4 張，decode 快 12% 到 33%）；頁尾已列的 Pope 等 2022 用 64 顆 TPU v4 把 540B 的 PaLM 做到低 batch 每個 token 29 ms，光讀一遍 540 GB 的 weights，單顆要好幾百 ms，沒有切矩陣到不了。　https://ar5iv.labs.arxiv.org/html/2211.05102
為什麼不是我看錯：¶19 有寫依據只有一份、要自己量，這一點是對的；但小標、圖的標題和 #i6 ¶9 都寫成通則。
讀者會弄錯什麼：以為 TP 換不到 decode 的速度，要壓低每個 token 的時間時直接排除 TP。
建議改成：
- 小標：「TP 對 decode 的實測：沒有照張數變快，有一組量測還變慢」；圖標題：「這組量測裡，一張放得下的 model 切給更多張 GPU，decode 反而變慢」；圖說補「4 張那組有一段走 PCIe」
- ¶19 括號：「（各份量測方向不一：Databricks 2023 年在 A100 上量，2 張增到 4 張，decode 每個 token 的時間少約 12% 到 33%，沒有減半）」
- #i6 ¶9：「第 5 章的量測裡，TP 在同一台裡都沒有照張數讓 decode 變快，跨了機通訊更慢，所以不能預設它會更快。」
把握：高（數字）／中（措辭要改到多少）

## 過頭｜#i5 ¶15、表5 列2、¶16（通訊「超過 32 ms」「22 ms 是上界」）
頁面寫：4 張那一組的 decode 有六成以上花在通訊。用圖上的時間換算：通訊超過 32 ms，通訊以外不到 22 ms。……表裡的 22 ms 是上界。
來源說：論文的「六成以上」是 GPU kernel 執行時間的組成（6.1.2 節與 Fig. 13 都寫明分解的是 kernel time）；53.9 ms 是 Table 4 的整段時間 ÷ 輸出 token 數，還包含 kernel 之間的空檔與 CPU 排程。分母不同，相乘得到的不是下限，22 ms 也就不是上界。　https://arxiv.org/html/2512.01644v1
為什麼不是我看錯：guide/sources/l12.md 自己記了「兩者不是同一張表」，頁面沒有把這個前提帶出來。空檔不是小數：單張 45.1 ms，照 A100 的 2.04 TB/s 讀 65 GB 只要約 32 ms。
讀者會弄錯什麼：把 32 ms 當成量到的通訊時間，除以次數去估每次 all-reduce 的固定延遲，會偏大。
建議改成：¶15「論文把 GPU 上 kernel 的執行時間拆開，4 張那一組的 decode 有六成以上是通訊。假設整個 token 的時間也照這個比例，用圖上的時間換算：」；表5 列2「約 32 ms 以上」「約 22 ms 以下」；¶16「表裡的 22 ms 是上界」改「22 ms 是照這個假設算的上界」
把握：中

## 過頭｜#i5 ¶12（同一個說法還出現在：#i5 標題、#i6 ¶2、#i6 圖1 內容與圖上的字「放得進一台 server（NVLink 網域）？」、#i7 表1 列2）
頁面寫：TP 放在同一台 server 的 NVLink 裡，要跨機器就用 PP。／放得進一台 server，也就是一個 NVLink 網域嗎？
來源說：一台 server 不等於一個 NVLink 網域，兩個方向都有例外。整櫃機型 GB200 NVL72 一個 NVLink 網域是 72 張，跨很多台；沒有 NVLink 的機型（vLLM 文件舉 L40S）在一台裡就建議用 PP、不用 TP。　https://www.nvidia.com/en-us/data-center/gb200-nvl72/ 、https://docs.vllm.ai/en/v0.34.0/serving/parallelism_scaling/
為什麼不是我看錯：對導讀的 H200 這句沒錯；但 #i6 是給一般人用的選擇流程，而且本站 Kernel Optimization〈Scale-up 與 scale-out〉已經寫 NVL72 把 scale-up 從 8 張擴大到 72 張，兩頁不合。
讀者會弄錯什麼：在 NVL72 上照圖把 model 切成 PP，白白付 bubble；在 L40S 上照圖選 TP，每層的 all-reduce 都走 PCIe。
建議改成：#i5 ¶12「所以常見的規則是：TP 放在同一個 NVLink 網域裡，要跨出去就用 PP。H200 的網域是一台 server；NVL72 是整櫃 72 張；沒有 NVLink 的機型，機內也用 PP。」；圖1 第二問「放得進一個 NVLink 網域（H200 是一台 server）？」；#i7 表1 列2「同一個 NVLink 網域（H200 是同一台 server）」
把握：高

## 過頭｜#i5 ¶18
頁面寫：Prefill 則相反。同一份量測裡，prompt 長時切成 2 張把 prefill 的時間縮到一半左右。
來源說：2 張的 1.24 → 0.66 秒對；但同一節寫 4 張那組在長 prompt 也變成通訊佔 59–64%，Table 4 的長 prompt 是 2 張 89 ms、4 張 114 ms（每個輸出 token 分攤），4 張反而比 2 張慢。　https://arxiv.org/html/2512.01644v1
為什麼不是我看錯：decode 用了 4 張的數字，prefill 只挑 2 張的講；「攤得掉」在這份量測的 4 張那組不成立（那組跨 PCIe）。
讀者會弄錯什麼：以為張數越多 prefill 就等比例越快。
建議改成：在「縮到一半左右」後面併一句「（切成 4 張時有一段走 PCIe，通訊佔了約六成，反而比 2 張慢）」
把握：中（論文文字沒有單獨給 4 張 prefill 的秒數，由 Table 4 換算約 0.96 秒）

## 過頭｜#i7 表1 列5 ‹GPU 之間的線›
頁面寫：沒有查到明確的要求。
來源說：頁面自己引的 Ring Attention 論文有一張表：傳輸要比計算短才藏得住，所以線越慢，每張 GPU 分到的那一段就要越長。A100 走 NVLink 每張至少約 6 千個 token，走 InfiniBand（12.5 GB/s）約 15 萬個。　https://ar5iv.labs.arxiv.org/html/2310.01889 （Table 2）
為什麼不是我看錯：來源紀錄寫只讀過摘要，沒讀到這張表。
讀者會弄錯什麼：以為跨機、走機內都一樣，把 128K 的 prompt 拿去跨機切 4 段，傳輸藏不住。
建議改成：「機內的 NVLink 較合適。Ring Attention 論文算 A100：要讓傳輸藏在計算後面，每張至少要分到約 6K 個 token，走 InfiniBand 則要約 150K」
把握：中（表是照 A100 與舊的 InfiniBand 算的，H200 的數字會不同）

## 過頭｜#i6 code1 內容（跨兩台的指令）
頁面寫：--distributed-executor-backend ray　# 多台時由 Ray 在每一台啟動 worker
來源說：旗標都對，v0.34.0 與最新版一致；但前提是 Ray 已經裝好（選用的套件），而且兩台已經先組成一個 Ray cluster，之後才在其中一台下這一行。　https://docs.vllm.ai/en/v0.34.0/serving/parallelism_scaling/
為什麼不是我看錯：註解讀起來像 Ray 會自己找到第二台。
讀者會弄錯什麼：只在一台下這一行，Ray 只看到 4 張 GPU，湊不到需要的 8 張，起不來。
建議改成：註解改「# 兩台先組成一個 Ray cluster，再在其中一台下這一行；Ray 會在每一台啟動 worker」
把握：中

## 連結失效｜頁尾〈原文出處〉（#wrap）NVIDIA Quantum-2 InfiniBand（撐 #i5 表2 列3 的 400 Gb/s）
頁面寫：https://www.nvidia.com/en-us/networking/ndr/ （2026-12-25 回 404）
來源說：同一個產品頁現在在 https://www.nvidia.com/en-us/networking/quantum2/ （回 200）。內容還撐得住：Quantum-2 平台最高 400Gb/s，ConnectX-7 網卡每個 port 400Gb/s；÷ 8 是 50 GB/s。
建議改成：href 換成 https://www.nvidia.com/en-us/networking/quantum2/ ，連結文字不變。
把握：高

## 重開過的來源
- https://arxiv.org/abs/2512.01644 ：到 2026-12-25 仍只有 v1（v2、v3 是 404）；全文讀 https://arxiv.org/html/2512.01644v1 ，實驗設定、Table 4、6.1.1、6.1.2、Fig. 13
- https://docs.vllm.ai/en/v0.34.0/serving/parallelism_scaling/ ：選擇順序、旗標、log、Ray 前提、L40S 用 PP；latest 版改寫過，順序與旗標不變
- https://docs.vllm.ai/en/v0.34.0/serving/context_parallel_deployment/ （與 latest）：prefill、decode 兩種 context parallel
- https://docs.vllm.ai/en/v0.34.0/serving/data_parallel_deployment/ ：可各起一個、外部 load balancer；也有 `--data-parallel-size`
- https://docs.vllm.ai/en/v0.34.0/serving/expert_parallel_deployment/ ：EP 時 attention 用 DP，每張各有一份
- https://www.databricks.com/blog/llm-inference-performance-engineering-best-practices ：2023-10-12，TP 2 → 4 張 decode 快 12%／33%，TTFT 也變短
- https://ar5iv.labs.arxiv.org/html/2211.05102 ：PaLM 540B、64 顆 TPU v4、int8，低 batch 每個 token 29 ms
- https://developer.nvidia.com/blog/nvidia-hopper-architecture-in-depth/ ：NVLink 18 條合計 900 GB/s、PCIe Gen5 單向 64 GB/s
- https://www.nvidia.com/en-us/networking/quantum2/ ：400Gb/s，取代失效的 /networking/ndr/
- https://www.nvidia.com/en-us/data-center/gb200-nvl72/ ：一個 NVLink 網域 72 張 GPU
- https://arxiv.org/html/1811.06965 ：bubble 的式子、只在 partition 邊界傳
- https://ar5iv.labs.arxiv.org/html/1909.08053 ：forward 只要兩次 all-reduce
- https://ar5iv.labs.arxiv.org/html/2205.05198 ：forward 用 all-gather 與 reduce-scatter 取代 all-reduce（來源紀錄原本只讀過摘要）
- https://ar5iv.labs.arxiv.org/html/2310.01889 ：Table 2 每張 GPU 最短的序列長度（來源紀錄原本只讀過摘要）
- https://arxiv.org/html/2404.09526v2 ：最新版 v2，prefill 可用全部 GPU，decode 前縮小（§1、§4.1）
- https://lmsys.org/blog/2025-05-05-large-scale-ep/ ：DP attention 加 EP
- https://raw.githubusercontent.com/deepseek-ai/open-infra-index/main/202502OpenSourceWeek/day_6_one_more_thing_deepseekV3R1_inference_system_overview.md ：decode EP144、18 個 node
