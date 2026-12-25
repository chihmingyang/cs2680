# l10-2 查證結果：不是 OK 的（#top、#tldr、#i3、#i4、#i5）

NVLink：頁面寫 900 GB/s 是雙向合計、單向 450，PCIe Gen5 用單向 64 GB/s 來比，兩邊同一種算法，對（nvidia.com/en-us/data-center/h200/）。
題庫裡有同一個說法的，行號是查的當下 docs/l10.html 的行號；這個檔案同時有人在改，請用字串找。

## 錯｜#i4 圖4 內容（L2 的頻寬；圖上的字、aria-label、題庫 3456 都有）
頁面寫：依 Hopper 的量測（Luo 等，2024）：…… L2：50 MB，約 250 cycles，約 12 TB/s
來源說：Luo 等在 H800 上量到 L2 是每個 cycle 4,472 B，同一張表說是 HBM 的 4.23 倍（1,861.5 GB/s）。重算 4,472 × 1.755 GHz ＝ 7.8 TB/s；換成 H200 的 1.98 GHz 也只有 8.9。　https://arxiv.org/html/2402.13499 Table V、https://arxiv.org/html/2501.12084v2 Table 5
為什麼不是我看錯：12 只出現在課程筆記（約 6 KB/clk × 1.98 GHz），那篇論文沒有這個數字，新舊兩版都是 4,472。Chips and Cheese 在 H100 PCIe 上量到的更低，約 5.5 TB/s。
讀者會弄錯什麼：拿 12 當 L2 的上限，會高估 L2 命中時的速度約五成，也以為有量測撐著。
建議改成：「約 8 TB/s」（圖上的字、aria-label、題庫一起改；長條寬度照同一個對數刻度是 64.5，原本 69.4）
把握：高

## 過期｜#i4 ¶13、圖4 內容、code1 內容、圖6 內容（HBM 的 latency；#i1 ¶6、#i1 圖2、L10b 前情也寫約 500 cycles／250 ns）
頁面寫：依 Hopper 的量測（Luo 等，2024）…… HBM3e：約 500 cycles；4.8 TB/s × 250 ns = 1.2 MB 在路上，132 個 SM 平均每個約 9 KB…… 2.2 TB/s，peak 的 45%
來源說：約 500 是 2024 年會議版的 478.8 cycles。同一組作者 2025 年的擴充版改用能分辨 L2 兩半的量法，自己寫「overturning previous data and conclusions」；H800 的 HBM 是 656 cycles，L2 近的一半約 265、遠的一半約 502。　https://arxiv.org/html/2501.12084v2 4.1 節、Table 3
為什麼不是我看錯：算式本身都對，錯的是代進去的 latency。656 cycles ÷ 1.98 GHz ＝ 331 ns，比 250 多三成。查 l10-1 和 l10b-1 的人看到同一個數字，判「約」可以接受，留給這一份決定；我認為這一章要改，因為整節在用它算「要多少 bytes 在路上」。
讀者會弄錯什麼：以為每個 SM 放 9 KB 在路上就跑滿，照新的量測約要 12 KB；寫法直接的 kernel 也只有 peak 的三成多，不是 45%。
建議改成（二選一）：
- 小改：¶13 改「依 Hopper 的量測（Luo 等，2024）；同一組作者 2025 年換量法重量，HBM 是 656 cycles，約 330 ns，所以下面用 250 ns 算出來的『要在路上的 bytes』是下限：」；code1 第二行改「H200 跑滿需要（latency 用 250 ns 算）：」。
- 全改：HBM 約 650 cycles、約 330 ns；4.8 TB/s × 330 ns = 1.6 MB，每個 SM 約 12 KB；541 KB ÷ 330 ns ≈ 1.6 TB/s，peak 的 34%；L2 約 260–500 cycles。圖4、圖6、#i1、L10b、題庫一起改。
把握：高（數字）；中（要不要全改）

## 過期｜#i4 ¶14（題庫 3456 也有）
頁面寫：同一塊也能當 L1 cache 用……這時 latency 從約 30 cycles 變成約 40，多的是先查資料在不在的那一步。
來源說：40.7 是 2024 年會議版的數字。2025 年的擴充版重量，H800 的 L1 是 32、shared memory 是 29，作者說兩者是同一塊硬體，結果差不多。　https://arxiv.org/html/2501.12084v2 Table 3
為什麼不是我看錯：「先查資料在不在」是頁面自己補的原因，兩版論文都沒有這樣解釋，而它要解釋的差距已經不在了。
讀者會弄錯什麼：以為用 L1 cache 每次多等三成，所以該改成 shared memory；真正的差別是誰決定放什麼。
建議改成：「同一塊也能當 L1 cache 用，由硬體自動把讀過的資料留一份；latency 差不多，都是約 30 cycles，差別在放什麼由誰決定。」
把握：高

## 過頭｜#i3 ¶17（前半：MoE 省下什麼）
頁面寫：它省下的是 FLOP，decode 卡住的卻是 bytes
來源說：重算。Batch 1 時一個 token 只選 8 個 expert，要讀的 expert weights 也只有 8 ÷ 256 ＝ 3.1%，bytes 和 FLOP 一起省；DeepSeek-V3 是 671B 裡啟用 37B。Batch 64 時才有 87% 的 expert 被挑到，bytes 幾乎沒省。　https://arxiv.org/html/2412.19437 摘要
為什麼不是我看錯：¶14 有寫 batch 64 這個條件，¶17 的結論沒有寫，而這一堂的主要情境正是 batch 1。Intensity 仍然約 1，這一點不受影響。
讀者會弄錯什麼：以為自己一個人跑 model 時 MoE 沒有好處；其實那正是 MoE 比同樣大小的 dense model 快很多的時候，因為每一步要讀的 bytes 少。
建議改成：「Batch 1 時沒被選到的 expert 不用讀，FLOP 和 bytes 一起省；batch 一大，大多數 expert 都會被選到，省下的就只剩 FLOP，decode 卡住的卻是 bytes；」（後面接原本的「bytes 要靠一份 weights……」）
把握：高

## 過頭｜#i3 ¶17（後半：expert parallelism 的目的）
頁面寫：把 expert 分到很多張 GPU 上叫 expert parallelism，就是為了湊大總 batch。
來源說：DeepSeek 列了兩個目的：第一是加大 batch、提高 throughput；第二是每張 GPU 只處理少數幾個 expert，每一步要讀的記憶體變少，latency 也降低。　https://github.com/deepseek-ai/open-infra-index/blob/main/202502OpenSourceWeek/day_6_one_more_thing_deepseekV3R1_inference_system_overview.md
為什麼不是我看錯：第二個目的和這一章的主題（decode 卡在 bytes）直接相關，頁面沒有在別處提到。
讀者會弄錯什麼：以為請求少時拆 expert 完全沒用，或以為它只換 throughput、不影響 latency。
建議改成：「把 expert 分到很多張 GPU 上叫 expert parallelism：一是湊大總 batch，二是每張 GPU 每一步要讀的 expert 變少，latency 也跟著降。」
把握：高

## 錯｜#i3 ¶16（日期）
頁面寫：DeepSeek 2025-02 公開的推論系統說明
來源說：這份檔案的第一筆 commit 是 2025-03-01（UTC 04:03）；內文的統計區間到 2025-02-28 中午。　https://api.github.com/repos/deepseek-ai/open-infra-index/commits?path=202502OpenSourceWeek/day_6_one_more_thing_deepseekV3R1_inference_system_overview.md
為什麼不是我看錯：資料夾名稱是 202502，容易看成公開日期。
讀者會弄錯什麼：只影響引用的日期，不影響結論。
建議改成：「DeepSeek 2025-03-01 公開的推論系統說明」
把握：高

## 過頭｜#i3 ¶6（和 l10-1 報的 #i2 ¶18 是同一件事）
頁面寫：Batch 1 時要讀的幾乎全是 weights
來源說：重算 Llama 3 8B、batch 1：前文 1K 時 KV cache 占 0.8%，32K 時 21%，100K 時 45%。
為什麼不是我看錯：後半句有說「context 變長之後」會換成 KV cache，但前半句的條件只寫 batch 1，兩個條件看起來要一起成立。
讀者會弄錯什麼：一個人用、前文 100K 的 agent，會以為 KV cache 可以不管。
建議改成：「Batch 1、前文不長時，要讀的幾乎全是 weights，但 batch 加大或 context 變長之後，」
把握：中

## 錯｜#i4 ¶12（題庫 3406、5487 也寫「Horace He 量過」）
頁面寫：Horace He 的〈Making Deep Learning Go Brrrr〉量過一個 model
來源說：那張 FLOP 表是他從一篇論文引來的，對象是 BERT；0.2%、250 倍、700 倍都對。　https://horace.io/brrr_intro.html
為什麼不是我看錯：原文在表前面寫明是 BERT、出自「this paper」。
讀者會弄錯什麼：以為是作者自己的實測，也不知道對象是 BERT 這個 2018 年的 encoder model，不是會逐字輸出的 LLM。
建議改成：「Horace He 的〈Making Deep Learning Go Brrrr〉引了一篇論文對 BERT（較早的語言模型）的統計：」
把握：高

## 過頭｜#i4 表1 列4 ‹單元›、#i4 ¶11（題庫 5499 也有）
頁面寫：softmax、normalization 這類運算跑在 FP32 core 上，屋頂只有 Tensor Core 的 1/15
來源說：softmax 的 exp 走 SM 上另一組專用單元，不是 FP32 core；FlashAttention-4 整篇在處理這個瓶頸。　https://arxiv.org/html/2603.05451 　本站〈Kernel Optimization〉第 2 章也寫「算 exp 的單元（SM 上專算 exp、log 的小電路，softmax 要用）」。
為什麼不是我看錯：1/15 對加減乘除成立（989 ÷ 67 ＝ 14.8）；exp 的上限更低，¶11 的「實際差得還更多」只歸因於頻寬，沒有提到這個單元。
讀者會弄錯什麼：兩堂對不起來；最佳化 attention 時去看 FP32 core 忙不忙，找不到真正卡住的 exp 單元。
建議改成：表格「normalization、softmax 的加減乘除在這裡跑」；¶11 在「1/15」後面加「（softmax 裡的 exp 走另一組更慢的專用電路）」
把握：高（事實）；中（要不要在這一章講）

## 過頭｜#i4 註 n-datapath 表1 列4、列5
頁面寫：要在路上的 bytes：1.2 MB／2.0 MB／4.8 MB；平均每個 SM 9／14／21 KB
來源說：重算對，但三代都是用 250 ns 乘出來的，表上沒有寫。各代的 latency 不一樣，Hopper 新的量測就是約 330 ns（見上面 HBM latency 那一條）；我沒有找到 B200、Rubin 的 HBM latency 實測。
為什麼不是我看錯：正文只說 H200 是 250 ns，沒有說拿它套到另外兩代。Rubin 的 19.2 TB/s 也只屬於 NVL72（l10-1 已報）。
讀者會弄錯什麼：把 14 KB、21 KB 當成 B200、Rubin 的規格拿去設計 tile。
建議改成：¶1 改「每一代要在路上的 bytes 都變多（三代都假設 latency 是 250 ns）：」
把握：高

## 錯｜#i4 註 n-datapath ¶3（題庫 3562、5772、5776 也有）
頁面寫：一個 warp 的 32 個 thread 讀連續的 32 個 4-byte 字，硬體合併成一個 128 B 的請求。
來源說：NVIDIA 的同一個例子寫的是「four coalesced 32-byte transactions」；compute capability 6.0 以上，請求數等於要用到幾段 32 bytes。　https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/index.html 10.2.1.1
為什麼不是我看錯：128 B 是 cache line 的大小，搬資料的單位是 32 B。〈Kernel Optimization〉寫「合併成少數幾個大請求」「一次至少送一小段（例如 32 bytes）」，和官方一致，和這裡不一致。
讀者會弄錯什麼：以為只用到其中一段也要付整個 128 B 的頻寬，高估不連續讀取的浪費（每個 thread 讀 4 bytes 時浪費是 8 倍，不是 32 倍）。
建議改成：「硬體合併成 4 個 32-byte 的請求，合計 128 B。」後面「32 個 thread 各發一個請求，每個請求從 HBM 搬 32 bytes 卻只用到其中 4 bytes」
把握：高

## 過頭｜#i4 註 n-datapath ¶7
頁面寫：Cluster 是最多 8 個 thread block 綁成一組
來源說：8 是「maximum portable cluster size」；H100 可以另外開啟到 16。　https://docs.nvidia.com/cuda/hopper-tuning-guide/index.html 1.4.1.3
為什麼不是我看錯：multicast 一次讀 L2、送到各個 SM 的說法本身對。
讀者會弄錯什麼：影響小；在 H100 上不會想到可以試 16。
建議改成：「Cluster 是一組 thread block，通用的上限是 8 個（Hopper 可以另外開到 16），」
把握：高

## 錯｜#i4 註 n-chips 表1 列3 ‹和 NVIDIA GPU 最大的不同›（題庫 3604 也有）
頁面寫：8 個 NeuronCore，各有 Tensor（systolic）、Vector、Scalar 三種 engine
來源說：NeuronCore-v4 有 4 種主要 engine，還有 GPSIMD；自訂運算就是靠它。32 MiB SRAM、由軟體管理都對。　https://awsdocs-neuron.readthedocs-hosted.com/en/latest/about-neuron/arch/neuron-hardware/neuron-core-v4.html
為什麼不是我看錯：同一份文件的 Trainium3 總覽頁也點名 GPSIMD。
讀者會弄錯什麼：以為前三種做不到的運算在 Trainium 上就沒辦法寫。
建議改成：「各有 Tensor（systolic）、Vector、Scalar、GPSIMD（跑自訂運算）四種 engine」；規格欄「一組 144 顆」可加「最多」（Gen1 是 64 顆）
把握：高

## 過期｜#i4 註 n-chips 表1 列4 ‹和 NVIDIA GPU 最大的不同›、‹規格 / 括號裡是 B200›（題庫 3604 也有）
頁面寫：Groq LPU（230 MB）；每顆只有 230 MB，約要 300 顆晶片
來源說：230 MB 是第一代。2026 年 NVIDIA 推出的 Groq 3 LPU 每顆 500 MB，一櫃 256 顆、合計 128 GB SRAM，另配 12 TB DDR5。　https://www.nvidia.com/en-us/data-center/lpx/
為什麼不是我看錯：表的前言寫「規格依各家 2024–2026 的資料」，讀者會當成現在的產品。重算 70 ÷ 0.23 ＝ 304，70 ÷ 0.5 ＝ 140。
讀者會弄錯什麼：拿第一代的容量否決現在的產品，需要的晶片數高估一倍多。
建議改成：「Groq LPU（第一代 230 MB，2026 年的 Groq 3 是 500 MB）」；規格欄「第一代每顆只有 230 MB，約要 300 顆晶片（500 MB 的 Groq 3 約 140 顆）」
把握：高

## 過頭｜#i5 ¶12、#i5 表2 列5 ‹量什麼›（題庫 3840、5998 也有）
頁面寫：67% 表示離頻寬的上限還差三成多，這才是能改進的空間。
來源說：DCGM 文件在 DRAM activity 的定義裡寫，實際能到的最高約 0.8。　https://docs.nvidia.com/datacenter/dcgm/latest/learn/modules/profiling.html 　Luo 等在 H800 上實測到規格的 91%。
為什麼不是我看錯：MBU 的分母用規格的 4.8 TB/s 沒有錯，錯在把到 100% 的距離當成能改進的空間。重算：0.8 ÷ 0.667 ＝ 1.2 倍，0.91 ÷ 0.667 ＝ 1.36 倍，頁面的算法是 1.5 倍。
讀者會弄錯什麼：量到 DRAM activity 0.8 以為還有兩成可以拿，繼續調一個已經到頂的 kernel。
建議改成：¶12「MBU 量的是真正的瓶頸。實際到不了 100%：DCGM 文件說最高約 80%，所以 67% 表示大約還能再快兩成。」；表2 列5 後面加「。實際最高約 0.8」
把握：高

## 過頭｜#i5 ¶10（題庫 3740、5938 也有）
頁面寫：它量的是軟體把手上的 GPU 用到幾成，和這張 GPU 本身多快無關。所以兩套軟體跑在不同的 GPU 上時，MFU 比 tokens/s 公平
來源說：重算。同一套軟體跑 batch 1 的 decode，都把頻寬用滿：H100 的 MFU 是 3.35 ÷ 989 ＝ 0.34%，H200 是 4.8 ÷ 989 ＝ 0.49%。兩張的 peak 一樣，差的只是頻寬。　https://www.nvidia.com/en-us/data-center/h200/
為什麼不是我看錯：對 compute-bound 的工作（prefill、訓練）這句成立；小標寫了 prefill 和訓練，這一段沒有再說。
讀者會弄錯什麼：拿 decode 或整個 serving 的 MFU 比兩套軟體，把 GPU 頻寬的差別當成軟體的差別。
建議改成：「所以兩套軟體跑在不同的 GPU 上時，比 prefill 或訓練這類 compute-bound 的工作，MFU 比 tokens/s 公平：……。Memory-bound 的工作，MFU 還會隨 GPU 的頻寬變，要比 MBU。」
把握：高

## 查不到｜#i5 ¶4、#i5 表1 列2 ‹算法›（題庫 3764 也有）
頁面寫：H100 跑 Llama 2 70B，每張每秒處理 3,040 個 token（前一句說讀進的和產生的 token 都算）
來源說：頁面沒寫出處，來源紀錄也沒有；課程筆記只寫每張 3,040 tok/s，而且那裡是「per generated token」。數字和 MLPerf Inference v4.1 的 H100 幾乎一樣（B200 的 11,264 是 H100 的 3.7 倍，回推 3,044），而 MLPerf 回報的是產生的 token。　https://developer.nvidia.com/blog/nvidia-blackwell-platform-sets-new-llm-inference-records-in-mlperf-inference-v4-1 、https://mlcommons.org/2024/03/mlperf-llama2-70b/
為什麼不是我看錯：算術都對（426 TFLOP/s、22%、43%）。有問題的是 3,040 是哪一種 token；是不是取自 MLPerf 是我推的，沒有找到直接的證據。
讀者會弄錯什麼：照這個例子，拿 benchmark 的輸出 tok/s 直接算 MFU，漏掉 prefill 的 FLOP，MFU 會低估。
建議改成：「假設 H100 跑 Llama 2 70B，每張每秒處理 3,040 個 token（讀進的加產生的；benchmark 常常只報產生的，要自己把讀進的加上去）：」
把握：高（沒有出處）；中（MLPerf 的推測）

## 過頭｜#i5 ¶3
頁面寫：數字低表示 kernel 之間有空檔，也就是 CPU 送得不夠快
來源說：NVML 只說這段時間裡有沒有 kernel 在跑，不分原因。Serving 時最常見的低使用率是根本沒有請求進來。　https://docs.nvidia.com/deploy/nvml-api/latest/api/structnvmlUtilization__t.html
為什麼不是我看錯：Horace He 的前提是一個一直在跑的訓練或推論程式，不是等請求的 server。
讀者會弄錯什麼：離峰時看到 30%，去改 CPU 端的程式，其實只是流量少。
建議改成：「有工作在排的時候，數字低表示 kernel 之間有空檔，也就是 CPU 送得不夠快」
把握：中

## 過頭｜#i5 ¶17
頁面寫：只有一半的 SM 有工作時，DRAM activity 和 Tensor activity 平均下來都會偏低
來源說：本頁 #i4 ¶3 說 HBM 是所有 SM 一起分的，用滿之後多開 SM 也不會更快。所以一半的 SM 也可能把 HBM 用滿，這時 DRAM activity 是高的。
為什麼不是我看錯：GPU 有一半時間在等 CPU 時，兩個都會減半，這半句對；只有「一半的 SM」那半句不一定。
讀者會弄錯什麼：SM activity 低、DRAM activity 高時，照決策樹去加 thread block，不會變快。
建議改成：「GPU 有一半時間在等 CPU 時，兩個數字平均下來都會偏低；只有一半的 SM 有工作時，Tensor activity 會偏低，DRAM activity 則不一定，」
把握：中

## 過頭｜#i5 code3 內容（最後一行註解；題庫 6196 也有）
頁面寫：每個 kernel 會重跑好幾次來收 counter，所以它量到的時間只能拿來互相比較
來源說：重跑對，但時間和平常不同的原因是 ncu 把 kernel 序列化、把 GPU 的 clock 鎖住（現在預設鎖在 boost，舊版是 base）。　https://docs.nvidia.com/nsight-compute/ProfilingGuide/index.html 2.6.1、2.6.2
為什麼不是我看錯：結論（只能互相比較）對，原因不對；只收一輪就夠的 metric 不會重跑，時間一樣不能當真。
讀者會弄錯什麼：以為少收幾個 section、不重跑，量到的時間就等於實際執行的時間。
建議改成：「# ncu 讓 kernel 一個一個跑、鎖住 clock，還會重跑好幾次來收 counter，所以它量到的時間只能拿來互相比較」
把握：中

## 連結失效｜NVML 的 utilization 定義（頁尾〈原文出處〉；#i5 ¶2 用的就是這份）
舊：https://docs.Nvidia.com/deploy/nvml-api/structnvmlUtilization__t.html （404）
新：https://docs.nvidia.com/deploy/nvml-api/latest/api/structnvmlUtilization__t.html （200）
內容還撐得住：gpu 欄位仍是過去一段取樣時間裡，有一個以上 kernel 在執行的時間百分比；取樣時間是 1/6 到 1 秒。

## 連結失效｜CUDA C++ Programming Guide（頁尾〈原文出處〉，這三章沒有直接引用）
舊：https://docs.nvidia.com/cuda/cuda-c-programming-guide/ （404）
新：https://docs.nvidia.com/cuda/cuda-programming-guide/index.html （200，v13.5），文件改名 CUDA Programming Guide，連結文字拿掉「C++」。

## 重開過的來源
https://www.nvidia.com/en-us/data-center/h200/ 　141 GB、4.8 TB/s、BF16 1,979 與 TF32 989（含 sparsity）、FP32 67、NVLink 900、PCIe Gen5 128（雙向）
https://developer.nvidia.com/blog/nvidia-hopper-architecture-in-depth/ 　H100：132 SM、每 SM 128 FP32 與 4 Tensor Core、L2 50 MB、FP16 非 Tensor 是 FP32 的 2 倍。H200 的 L2 沒有官方數字，第三方網站有 50 也有 60，多數寫 50
https://arxiv.org/html/2402.13499 　Luo 等 2024，H800：shared 29、L1 40.7、L2 263、HBM 478.8 cycles；L2 4,472 B/clk
https://arxiv.org/html/2501.12084v2 　同組 2025 擴充版：L1 32、L2 264.5–502、HBM 656 cycles；L2 頻寬不變
https://chipsandcheese.com/p/nvidias-h100-funny-l2-and-tons-of-bandwidth 　H100 PCIe 的 L2 讀取約 5.5 TB/s
https://docs.nvidia.com/cuda/hopper-tuning-guide/index.html 　64 warp、TMA 不占 register、cluster 可攜上限 8、可開到 16
https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/index.html 　coalescing 以 32-byte transaction 計
https://docs.nvidia.com/cuda/parallel-thread-execution/index.html 　mma m16n8k16、cp.async、TMEM 512 欄 × 128 列 × 32 bit
https://nvidia.github.io/tilus/stable/tutorials/matmul-blackwell/v6.html 　2-SM MMA：A 依列、B 依欄各載入一半
https://www.nvidia.com/en-us/data-center/dgx-b200/ 　8 張合計 1,440 GB、64 TB/s、FP8 72 PFLOPS（含 sparsity）
https://www.nvidia.com/en-us/data-center/vera-rubin-nvl72/ 　Rubin 每顆 288 GB HBM4、19.2 TB/s
https://developer.nvidia.com/blog/inside-the-nvidia-rubin-platform-six-new-chips-one-ai-supercomputer/ 　Rubin 224 個 SM
https://www.tomshardware.com/pc-components/gpus/nvidia-details-rubin-architectural-optimizations-for-inference-improvements-target-better-performance-and-efficiency-from-the-gpu-to-the-rack 　Rubin 的 descriptor 放在 TMA 指令裡
https://github.com/deepseek-ai/open-infra-index/blob/main/202502OpenSourceWeek/day_6_one_more_thing_deepseekV3R1_inference_system_overview.md 　EP144、EP 的兩個目的；第一筆 commit 2025-03-01
https://arxiv.org/html/2512.01644 　7.1 節：dense 的 FFN intensity 升到 15.74，MoE 停在約 8；圖 16 沒有看圖，只讀內文
https://arxiv.org/html/2412.19437 　DeepSeek-V3：671B、每個 token 啟用 37B
https://horace.io/brrr_intro.html 　0.2%、250 倍、700 倍來自一篇論文的 BERT 表；batch 加倍的檢查與註 3
https://arxiv.org/html/2603.05451 　exp 單元與 Tensor Core 分開，Blackwell 沒有加倍
https://docs.nvidia.com/datacenter/dcgm/latest/learn/modules/profiling.html 　1002–1007 的定義；DRAM 實際最高約 0.8（2026-11-12 更新）
https://docs.nvidia.com/datacenter/dcgm/latest/reference/field-identifiers.html 　203 deprecated，1613 是同一個量的比例值
https://docs.nvidia.com/nsight-compute/ProfilingGuide/index.html 　replay、序列化、clock control
https://docs.nvidia.com/nsight-compute/NsightComputeCli 　-k 是完全相符，要部分相符用 regex:；clock-control 預設 boost
https://developer.nvidia.com/blog/nvidia-blackwell-platform-sets-new-llm-inference-records-in-mlperf-inference-v4-1 　B200 11,264 tok/s，是 H100 的 3.7 倍
https://mlcommons.org/2024/03/mlperf-llama2-70b/ 　用 tokens/s 計，檢查的是產生的 token 數
https://www.amd.com/en/products/accelerators/instinct/mi350/mi355x.html 　FP8 5 PF、288 GB、8 TB/s、LLC 256 MB
https://docs.cloud.google.com/tpu/docs/tpu7x 　Ironwood：FP8 4,614 TFLOPs、192 GiB、7,380 GBps、9,216 顆
https://awsdocs-neuron.readthedocs-hosted.com/en/latest/about-neuron/arch/neuron-hardware/trainium3.html 　MXFP8 2,517 TFLOPS、144 GiB、4.9 TB/s
https://awsdocs-neuron.readthedocs-hosted.com/en/latest/about-neuron/arch/neuron-hardware/neuron-core-v4.html 　4 種 engine、32 MiB SRAM
https://awsdocs-neuron.readthedocs-hosted.com/en/latest/about-neuron/arch/neuron-hardware/trn3-arch.html 　UltraServer Gen1 64 顆、Gen2 144 顆
https://www.nvidia.com/en-us/data-center/lpx/ 　Groq 3 LPU 每顆 500 MB SRAM
https://blogs.microsoft.com/blog/2026/01/26/maia-200-the-ai-accelerator-built-for-inference/ 　216 GB HBM3e、272 MB SRAM
https://www.cerebras.ai/press-release/cerebras-announces-third-generation-wafer-scale-engine 　WSE-3 44 GB SRAM
