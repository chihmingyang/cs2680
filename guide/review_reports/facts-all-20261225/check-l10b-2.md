# l10b-2 查證結果：不是 OK 的（#top、#tldr、#i3、#i4、#i5）

行號是 `docs/l10b.html` 的；題庫也在同一個檔案裡，一起列出來。

## 錯｜#i3 ¶6（同一個說法還出現在：題庫 2480 行）
頁面寫：SGLang 預設用 FlashInfer；vLLM 在 Blackwell 上預設用它，在 Hopper 和 Ampere 上先選 FlashAttention，它不能用才輪到 FlashInfer（2026-11 查 vLLM 文件）。
來源說：SGLang 沒指定 backend 時看硬體選。一般的 attention（MHA）在 Hopper（H100、H200）預設 FlashAttention-3，在 Blackwell 預設 trtllm_mha（TensorRT-LLM 的 kernel，隨 FlashInfer 提供），只有 Ampere、Ada 這類較舊的才預設 FlashInfer。　https://docs.sglang.io/advanced_features/attention_backend.html 〈Automatic Selection Logic〉
為什麼不是我看錯：同一頁的指令範例標題也寫 FA3 是 Hopper 的預設、FlashInfer 是非 Hopper 機器的預設。trtllm_mha 的原始碼註明 kernel 來自 flashinfer，所以 Blackwell 那一半勉強算對，Hopper 那一半不對。sources/l10.md 自己記了「SGLang 預設用 FlashInfer 沿用 11-06 的查證，這次沒有重查」。vLLM 的優先序今天重查，和頁面一致。
讀者會弄錯什麼：在 H100 上用 SGLang，以為自己跑的是 FlashInfer，去查錯的 kernel、調錯的參數。
建議改成：兩個 engine 都看硬體選 kernel：在 Blackwell 上預設用 FlashInfer 提供的 kernel，在 Hopper 上先選 FlashAttention（2026-12 查 vLLM、SGLang 文件）。
把握：高

## 錯｜#i3 ¶11（同一個說法還出現在：#i3 圖7 內容與圖上的字、題庫 2612、4776、5655 行）
頁面寫：代價是矩陣乘法前後都要通訊：……算之前，每張要先向其他張收齊完整的輸入（這種通訊叫 AllGather）；算完，各張手上只有部分的結果，要加總起來，再把結果分給各張當下一步的輸入（叫 ReduceScatter）。
來源說：FLUX 的 MLP 例子有兩個 GEMM，切法不同：第一個只在算之前做 AllGather，第二個只在算完做 ReduceScatter。　https://arxiv.org/html/2406.06858 〈2.1 Common Partitioning and Communication Patterns〉
為什麼不是我看錯：weights 照輸出那一維切，各張要完整的輸入，但算出來的就是結果裡完整的一段，不必加總；照輸入那一維切，各張只需要自己那段輸入，算完才是部分的和。同一個乘法只切一維時，不會兩種都要。論文的 fused kernel 也分成 AllGather-GEMM 和 GEMM-ReduceScatter 兩種。
讀者會弄錯什麼：估 tensor parallelism 的通訊量時每個乘法算兩次，多算一倍；也看不懂為什麼 engine 要分兩種切法。
建議改成：
- ¶11：代價是要通訊，在前面還是後面看 weights 怎麼切。照輸出切的，每張都要完整的輸入，而上一步的輸出分散在各張上，所以算之前要先向其他張收齊（這種通訊叫 AllGather）；照輸入切的，輸入不必收，但各張算完只有部分的和，要加總起來，再把結果分給各張（叫 ReduceScatter）。常見的排法是兩個矩陣乘法一組，前一個用第一種、後一個用第二種，所以一組的前後各通訊一次。
- 圖7：上面那一列的「GEMM」改成「兩個 GEMM」，aria-label 的「接著 GEMM」改成「接著兩個 GEMM」。
- 題庫 2612「每個矩陣乘法前後都要通訊」、5655「每個乘法前後都要通訊」改成「每一組（兩個）矩陣乘法前後都要通訊」；4776 不用改字，補「（各在一組的前、後）」即可。
把握：高

## 錯｜#i3 ¶13（同一個說法還出現在：題庫 2638、2654、4813、4817 行）
頁面寫：DeepSeek 的 DeepEP 把一個 batch 拆成兩個 micro-batch，一個在算時，另一個在傳。DeepEP 的 README 量到的傳輸速度，機內（NVLink）和跨機（RDMA……）都已經接近線路的上限
來源說：拆成兩個 micro-batch 的是 DeepSeek 自己的推論系統（dual-batch overlap）；DeepEP 是通訊 library，提供非同步的 all-to-all，中間要算什麼由呼叫的人安排。　https://github.com/deepseek-ai/open-infra-index/blob/main/202502OpenSourceWeek/day_6_one_more_thing_deepseekV3R1_inference_system_overview.md 〈Computation-Communication Overlapping〉、https://github.com/deepseek-ai/DeepEP
另外，連結已經過期：現在的 README（V2.5 起拿掉整個 V1）沒有頻寬的量測表。153／158 GB/s（上限約 160）和 43 GB/s（上限約 50）只在 v1.2.1 的 README。　https://github.com/deepseek-ai/DeepEP/blob/v1.2.1/README.md
為什麼不是我看錯：v1.2.1 和現行的 README 我都搜過，沒有一處說 DeepEP 會拆 batch；現行版的範例要使用者自己在 dispatch 和 wait 之間放獨立的計算。數字本身沒錯，錯的是主詞和連結。
讀者會弄錯什麼：以為裝了 DeepEP 就會自動重疊；其實要 engine 有做（例如 vLLM 文件裡的 Dual Batch Overlap）。點連結也找不到頁面說的量測。
建議改成：DeepSeek 的推論系統把一個 batch 拆成兩個 micro-batch，一個在算時，另一個用 DeepEP（它開源的 all-to-all 通訊 library）在傳。<a href="https://github.com/deepseek-ai/DeepEP/blob/v1.2.1/README.md">DeepEP v1.2.1 的 README</a> 量到的傳輸速度，……（後面不變）
把握：高

## 錯｜#i5 圖1 內容（同一個說法還出現在：圖上的字 1281 行、題庫 3189 行）
頁面寫：跨櫃的 RDMA 每張 100 GB/s
來源說：GB200 的一個 compute tray 有 4 張 GPU，配 4 張 ConnectX-7 單埠 400G 網卡，所以每張 GPU 是 400 Gb/s＝50 GB/s，和左邊的 H200 一樣。800G（100 GB/s）的 ConnectX-8 是下一代 GB300。　https://docs.nvidia.com/dgx/dgxgb200-user-guide/hardware.html 〈compute tray 的表〉
為什麼不是我看錯：DGX B200 也是 8 張 GPU 配 8 張 ConnectX-7 400G（https://docs.nvidia.com/dgx/dgxb200-user-guide/introduction-to-dgxb200.html ）。NVIDIA 的 HGX 規格頁寫 HGX B200 的 Networking Bandwidth 是 0.8 TB/s，除以 8 剛好 100 GB/s；8 張 400 Gb/s 單向合計只有 0.4 TB/s，所以那個數字應該是兩個方向合計（同頁 Rubin 的表有這樣註明）。頁面左邊的 50 GB/s 是單向，兩邊不能這樣並排。課程 slides 也寫 100，是同一個來源的錯。
讀者會弄錯什麼：以為換到 NVL72 之後跨櫃頻寬加倍，跨櫃搬 KV cache 的時間會少估一半。
建議改成：aria-label 與題庫：跨櫃的 RDMA 每張一樣是 50 GB/s；圖上的字：跨櫃 RDMA 每張 50 GB/s，沒有變快
把握：高

## 過頭｜#i3 ¶10（同一個說法還出現在：#i3 圖5 內容、題庫 2583 行）
頁面寫：¶10「vLLM 和 SGLang 只用到 HBM 頻寬的約 50%，其餘是空檔」；圖5「第二列 CUDA Graph：錄一次、整串一次送出，空檔變得很小」
來源說：Hazy Research 比的 vLLM、SGLang 都已經開了 CUDA graphs 和 torch compilation，頻寬還是「at most 50%」。他們在 H100 上量空的 kernel，每次 launch 約 2.1 µs，用 CUDA graphs 後約 1.3 µs。損失還包括等上一個 kernel 最慢的 block、重新開始讀 weights。　https://hazyresearch.stanford.edu/blog/2025-05-27-no-bubbles
為什麼不是我看錯：圖5 標了示意，但畫的空檔縮到約三分之一，字又寫「很小」。NVIDIA 的文件也說 CUDA Graph 大幅減少 launch overhead，但沒有給逐次的量測。
讀者會弄錯什麼：以為 50% 是沒開 CUDA Graphs 的結果，自己開了就補得回來；在 timeline 上還看到空檔時會以為設定錯了。
建議改成：
- ¶10：vLLM 和 SGLang 都開了 CUDA Graphs，還是最多只用到 HBM 頻寬的 50%，其餘的時間花在等上一個 kernel 收尾、launch、重新開始讀 weights；他們的 megakernel 用到 78%……
- 圖5 aria-label：「空檔變得很小」改成「空檔變小，但沒有消失」。
把握：高

## 過頭｜#i3 ¶8（同一個說法還出現在：題庫 2534、4634、4646、5625 行）
頁面寫：限制是形狀和記憶體位址要固定。
來源說：預設情況下，傳給 kernel 的參數（包括純量）也在錄製時就定死；之後改了變數，重播仍用舊值，通常不報錯，結果卻是錯的。每一步會變的值要放在固定位址的 GPU 記憶體裡，或用 Graph Update API 改。　https://docs.nvidia.com/dl-cuda-graph/latest/cuda-graph-basics/constraints.html 〈3. Static Graph Parameters〉
為什麼不是我看錯：FlashInfer 論文附錄 D.1 也說 pointer 和 scalar 都固定。題庫 4634 已經寫「位址不變，裡面的數值每一步不同沒有關係」，方向對，只差沒說直接傳進去的數值不行。
讀者會弄錯什麼：照下面的 code 寫 decode 迴圈，把第幾個 token 當一般參數傳進 kernel，每一步都用到第一次的值，輸出錯了也沒有錯誤訊息。
建議改成：限制是形狀、記憶體位址、直接傳給 kernel 的數值都要固定；每一步會變的值（例如第幾個 token）放在 GPU 記憶體裡，讓 kernel 自己去讀。
把握：中（事實確定；要不要寫進正文由主線決定）

## 過頭｜#i4 ¶2（同一個說法還出現在：#i4 ¶11、題庫 2774、4920、4924、4932 行）
頁面寫：¶2「算得出一個時間下限，報出來的時間比它還短，就一定是量錯了」；¶11「任何 kernel 都不可能比 max(bytes ÷ 頻寬, FLOPs ÷ peak) 更快」
來源說：下限成立的前提是 bytes 和 FLOPs 用「這件事至少要做的量」。參考實作自己做了多餘的運算時，照它的 FLOPs 算，正確又老實的 kernel 可能比「下限」還短。robust-kbench 舉的 Level 1 Task 12：一般矩陣乘對角矩陣，參考實作當成完整的矩陣乘法算，新 kernel 只要逐欄乘一個數，快 51 倍，輸出是對的。　https://arxiv.org/html/2509.14279 〈A.4.1〉
為什麼不是我看錯：圖2 和 sol.py 用的是一般的矩陣乘法，那個例子沒有這個問題，KernelBench v0.1 的原文也只對那一題下結論。過頭的是把它說成對所有 kernel 都一定。
讀者會弄錯什麼：拿參考實作的 FLOPs 套公式，把真的改進（代數化簡）判成量錯；或者去查計時，沒查出真正的問題是 baseline 太弱。
建議改成：
- ¶2：……算得出一個時間下限，用這件事至少要做的運算和搬運去算，報出來的時間比它還短，就一定是量錯了
- ¶11：任何 kernel 都不可能比 max(bytes ÷ 頻寬, FLOPs ÷ peak) 更快（兩個量都用這件事至少要做的，不是參考實作做了多少）。
把握：中

## 過頭｜#i4 表1 列1 ‹實際上›
頁面寫：另有 17 個解用多個 CUDA stream（GPU 上的工作佇列，第 3 章），計時只等其中一條，別條上的工作還沒做完就停表
來源說：METR 排除這 17 個解，理由是解裡沒有明確同步，跨 stream 的時間量不準；沒有說這 17 個都還沒做完就停表。　https://metr.org/blog/2025-02-14-measuring-automated-kernel-engineering 〈Model solution filtering〉
為什麼不是我看錯：「沒做完就停表」是 CUDA-L1（第三列）查出來的事，被寫到 METR 這一列。
讀者會弄錯什麼：引用時說 METR 抓到 17 個假加速，METR 並沒有這樣說。
建議改成：另有 17 個解用多個 CUDA stream（GPU 上的工作佇列，第 3 章），沒有同步，計時量不準
把握：中

## 過頭｜#i5 ¶2（同一個說法還出現在：#i5 圖1 說明、題庫 3172、5355 行）
頁面寫：¶2「同一台 server 或同一櫃裡的 GPU 用 NVLink 直接相連，叫 scale-up；跨 server 要經過網卡」；圖說「同一台或同一櫃走 NVLink，跨機器走 RDMA」
來源說：只有 NVL72 這種機櫃，才用櫃內的 NVLink switch 把 18 個 compute tray 接成一個 72 張 GPU 的網域。　https://docs.nvidia.com/dgx/dgxgb200-user-guide/hardware.html
為什麼不是我看錯：右圖畫的是 NVL72，沒有錯；但句子說的是「同一櫃」。一般機櫃放四台 HGX B200（頁面自己的 60 kW 那一條就是），台與台之間走的是網卡。反過來，NVL72 的 compute tray 是一台一台的 server，之間走 NVLink，「跨機器走 RDMA」也不成立。
讀者會弄錯什麼：把 tensor parallelism 切到同一櫃的兩台 HGX server，以為走 NVLink，實際慢約 9 倍。
建議改成：
- ¶2：同一台 server 裡，或像 NVL72 這樣整櫃做成一體的機櫃裡，GPU 用 NVLink 直接相連，叫 scale-up；出了這個範圍要經過網卡……
- 圖說：同一個 NVLink 範圍（一台 HGX，或一整櫃 NVL72）走 NVLink，出了範圍走 RDMA。依 HGX H200 與 GB200 NVL72 規格（2024）。
- 題庫 3172、5355 的「或同一櫃裡」改成「或 NVL72 這種整櫃一體的機櫃裡」。
把握：高

## 查不到｜#i5 圖4 說明（同一個說法還出現在：題庫 3371 行）
頁面寫：依 NVIDIA HGX 資料中心指南。
來源說：找不到 NVIDIA 有這份文件。三個數字各自的狀況：
- 120 kW：NVIDIA 的 DGX GB200 手冊寫整櫃約 120 kW。　https://docs.nvidia.com/dgx/dgxgb200-user-guide/hardware.html
- 60 kW：DGX B200 每台最高 14.3 kW，四台一櫃是 57.2 kW（重算）。　https://docs.nvidia.com/dgx/dgxb200-user-guide/introduction-to-dgxb200.html
- 15 kW：只有第三方，一般機櫃「at most 10–15 kW」。　https://intuitionlabs.ai/articles/nvidia-hgx-data-center-requirements
找過哪裡：WebSearch 兩次（HGX data center guide 加 kW 數字）、NVIDIA 的 HGX 與 GB200 產品頁、DGX B200 與 GB200 手冊。課程 slides 的註腳寫「NVIDIA HGX data center guide」，沒有網址。搜到最像的是 IntuitionLabs 的〈NVIDIA HGX Data Center Requirements〉，是第三方寫的，不是 NVIDIA；是不是 slides 用的那一份，我沒有證據。
為什麼不是我看錯：數字站得住，8 倍也對；查不到的是出處。
讀者會弄錯什麼：以為 15 和 60 kW 是 NVIDIA 官方規格，拿去和機房談電力，對方要出處時拿不出來。
建議改成：一櫃 GPU 要多少電？GB200 NVL72 一櫃約 120 kW，是一般機櫃的 8 倍（深紅），而且必須液冷。120 依 NVIDIA 的 DGX GB200 手冊；60 是四台 DGX B200 的最高功率；15 是一般機櫃常見的上限。
把握：高（出處查不到）、中（15 kW 只有第三方）

## 連結失效｜#wrap 的〈本文範例的依據〉（1434 行，支撐 #i3 code1）
失效：https://docs.nvidia.com/dl-cuda-graph/cuda-graph-basics/cuda-graph.html （404）
現在的網址：https://docs.nvidia.com/dl-cuda-graph/latest/cuda-graph-basics/cuda-graph.html （同一份文件，路徑多了 latest）
內容撐得住：有 stream capture 的完整範例（BeginCapture → 照常 launch → EndCapture → Instantiate → 迴圈裡 Launch），也寫 capture 時只記錄不執行、instantiate 只付一次成本。範例的 cudaGraphInstantiate 用舊的五個參數；頁面註明改用 CUDA 13 的寫法，和 13.3.1 的 runtime API 一致，不用改。
順帶：#i3 ¶13 的 DeepEP 連結沒有 404，但內容已經換掉，見上面那一條。

## 重開過的來源
- https://docs.nvidia.com/dl-cuda-graph/latest/cuda-graph-basics/cuda-graph.html ：stream capture 範例；capture 時只記錄，instantiate 一次、launch 多次
- https://docs.nvidia.com/dl-cuda-graph/latest/cuda-graph-basics/constraints.html ：形狀、位址、純量參數都凍結；改了不報錯；不能用 default stream
- https://docs.nvidia.com/dl-cuda-graph/latest/cuda-graph-basics/quantitative-benefits.html ：每次 launch 的 overhead 約 1–5 µs
- https://docs.nvidia.com/cuda/archive/13.3.1/cuda-runtime-api/group__CUDART__GRAPH.html ：cudaGraphInstantiate(exec*, graph, flags = 0)
- https://docs.nvidia.com/cuda/cuda-programming-guide/04-special-topics/programmatic-dependent-launch.html ：PDL 要 compute capability 9.0；第二個 kernel 要用 cudaLaunchKernelEx 加 attribute 啟動；可放進 CUDA Graphs
- https://docs.vllm.ai/en/stable/design/attention_backends/ （頁尾 2026-12-24）：Blackwell 是 FLASHINFER 優先，Ampere／Hopper 是 FLASH_ATTN 優先
- https://docs.sglang.io/advanced_features/attention_backend.html （2026-12-24 更新）：MHA 預設 Hopper fa3、Blackwell trtllm_mha、其他 flashinfer
- https://hazyresearch.stanford.edu/blog/2025-05-27-no-bubbles ：baseline 已開 CUDA graphs；at most 50%、78%、比 SGLang 快 1.5 倍以上、比 vLLM 快近 2.5 倍；launch 2.1 → 1.3 µs
- https://arxiv.org/abs/2512.22219 （v2，2026-06-10）：MPK 最多快 1.7 倍，對照 kernel-per-operator 的系統
- https://arxiv.org/html/2501.01005 ：BSR 對應 page table、grid 固定、相容 CUDAGraph；附錄 A 同組 query head 併進同一 block
- https://www.together.ai/blog/flash-decoding-for-long-context-inference ：沿 KV 切、平行算、最後 reduction
- https://arxiv.org/abs/2301.03598 ：Stream-K 把 inner loop 平均分給各處理單元
- https://raw.githubusercontent.com/deepseek-ai/DeepGEMM/main/deep_gemm/include/deep_gemm/impls/sm90_fp8_gemm_1d2d.cuh ：「Persistently schedule over blocks」，確實是 persistent kernel
- https://arxiv.org/html/2406.06858 ：MLP 的兩個 GEMM 一前一後各用 AllGather、ReduceScatter；96%、1.66x、1.30x
- https://github.com/deepseek-ai/DeepEP （V2.6，2026-11-27）與 v1.2.1 的 README：量測表只在 v1.2.1
- https://github.com/deepseek-ai/open-infra-index （day 6）：dual-batch overlap，拆成兩個 microbatch 的是推論系統
- https://metr.org/blog/2025-02-14-measuring-automated-kernel-engineering ：刪 45 題；17 個用 stream 的解因為量不準而排除；torch.empty 的一個
- https://techcrunch.com/?p=2969225 （2025-02-21）：up to 100x、有人量到慢 3 倍；沒有提「記憶體」
- https://scrapbox.io/work4ai/AI_CUDA_Engineer ：轉錄 Sakana 2025-02 的 X 更新，原文有「memory exploit in the evaluation code」，頁面「記憶體漏洞」的出處在這裡，不在 TechCrunch
- https://arxiv.org/html/2509.14279 ：200 題 3.13x → 1.49x；50–120x；Task 12 對角矩陣 51x
- https://arxiv.org/html/2507.14111v12 （摘要頁已到 v13，不帶版本號的 html 網址 404）：82/250、18×、修正碼
- https://scalingintelligence.stanford.edu/blogs/kernelbenchv01 ：四種作弊、1–15 ms、0.138 ms、加了自動檢查
- https://arxiv.org/html/2606.08960 ：62% → 0%、task 046 的 93,862×；KernelBench 上的 solver 是固定的參考解
- https://arxiv.org/abs/2606.09682 ：自承 W8A16 對 bf16
- https://arxiv.org/html/2502.10517 ：fast_p 的定義
- https://arxiv.org/html/2407.21783v3 ：419 次、54 天、78% 是 confirmed or suspected、58.7%、Table 5、>90%
- https://docs.nvidia.com/dgx/dgxgb200-user-guide/hardware.html ：4 張 GPU 配 4 張 ConnectX-7 400G；GB300 是 ConnectX-8 800G；整櫃約 120 kW
- https://docs.nvidia.com/dgx/dgxb200-user-guide/introduction-to-dgxb200.html ：8 張 ConnectX-7 400G；每台最高 14.3 kW
- https://www.nvidia.com/en-us/data-center/hgx/ ：HGX B200 Networking Bandwidth 0.8 TB/s
- https://www.nvidia.com/en-us/data-center/h200/ ：4.8 TB/s、NVLink 900 GB/s、PCIe Gen5 128 GB/s
- https://www.nvidia.com/en-us/data-center/gb200-nvl72/ ：liquid-cooled、72 張一個 NVLink 網域
- https://intuitionlabs.ai/articles/nvidia-hgx-data-center-requirements ：第三方；一般機櫃最多 10–15 kW、B200 機櫃約 60 kW
- https://arxiv.org/html/2304.03271v5 ：70 萬、540 萬公升；0.38–0.60、4.2–6.6 billion m³
