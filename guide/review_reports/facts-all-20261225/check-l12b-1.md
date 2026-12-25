# l12b-1：#top、#tldr、#i1–#i4 不是 OK 的

- 文字包比頁面舊：commit 444ed51（12-25 14:03）把 #i1 圖2 換成立體圖，改了 #i1 ¶6、圖2 說明、圖2 內容，多了〈#i1 圖2 滑桿〉。這四個單位我照現行的 `docs/l12b.html` 查，都 OK；tsv 多一行滑桿。
- 算例全部用 python 重算；圖核對了 SVG 的座標、顏色 class、圖上的字與 aria-label。瀏覽器預覽沒有載入 CSS，所以沒有看到上色後的樣子。

## 錯｜#i4 ¶8、#i4 表1 列2（同一個數字還出現在：#i5 ¶2、¶3、¶12、#i5 表1 列4；#i7 表3 列3 的式子）
頁面寫：在下表的條件下，它和 TP 剛好一樣多（EP：每個 token 用 2 個 expert，每次每張 GPU 送出 2 份 × 3/4 = 1.5 份 vector，80 層合計 3.9 MB）
來源說：重算。照頁面自己的尺（每產生一個 token、每張 GPU 送出多少）：TP 是 4 張都為這個 token 各送 1.5 份；EP 的 token 只在其中一張上，一次 all-to-all 的 1.5 份是 4 張合計，平均每張 0.375 份。80 層是 2 × 0.375 × 16,384 × 80 = 983,040 bytes，約 0.98 MB，是 TP 的 1/4、PP 的 60 倍。寫程式模擬（80 層、64 個 expert、k = 2、256 個 token 平均住在 4 張）得到每張 0.98 MB；k = 8 時每張 3.93 MB。通式：EP ÷ TP = k ÷ 2G。
為什麼不是我看錯：要讓每張都送出 1.5 份，得每張手上各有一個 token，那一步就產生 4 個 token，TP 的量也要乘 4，還是差 4 倍。同一章 ¶9 的「1,024 個 token，每張收到 512 個」用的也是 4 張合計的 token 數，和 ¶8 的算法對不起來。
讀者會弄錯什麼：以為 EP 和 TP 一樣貴，所以一定要留在 NVLink 裡。GPU 越多 EP 每張送的越少：k = 8、32 張時只有 TP 的 1/8，這也是 DeepSeek 能把 expert 跨機放的原因之一。
建議改成（改動最小，3.9 MB 與 240 倍都不用動）：把假設換成每個 token 用 8 個 expert（DeepSeek-V3 的設定，config.json 的 num_experts_per_tok）。
- ¶8：「……要用幾個 expert 就送幾份。4 張 GPU 時，平均有 1/4 的 expert 就在 token 自己這張 GPU 上，不必送；而且每張 GPU 只送自己手上的 token，平均是全部的 1/4（TP 是每張都要為每個 token 送）。在下表的條件下，它和 TP 剛好一樣多；換一組條件就不會相同，GPU 越多，EP 每張送的越少：」
- 表1 列2：「……4 張 GPU，每個 token 用 8 個 expert」；「8 份 × 3/4 ÷ 4 張 = 1.5 份 vector」；3.9 MB 不變。
- #i5 ¶3 的「2 個 expert」改成「8 個 expert」。#i5 ¶12「EP 的通訊量和 TP 一樣多」加「4 張時」。
- #i7 表3 列3 的式子改成「2 × [(G − 1) ÷ G] × k × M ÷ G」，代入改成「k = 8：2 × 0.75 × 8 × 16,384 ÷ 4 = 49,152 bytes；× 80 層 ≈ 3.9 MB」。
- #i4 ¶9 與 #i7 表3 列4 的 k = 2 是另一個例子，不必改。
把握：高

## 錯｜#i3 ¶3、#i2 ¶5（同一個說法還出現在：#i5 表1 欄名「用的 collective」、#i7 標題、¶2、表2 列1；#s-ideas 開頭的 lede）
頁面寫：這是六種 collective 裡最簡單的一種：一張 GPU 送、另一張收，叫 send/recv
來源說：NCCL 的 API 把 ncclSend、ncclRecv 放在 Point To Point Communication Functions，和 Collective Communication Functions（AllReduce、Broadcast、AllGather、ReduceScatter、AlltoAll 等）分開列；collective 要每一個 rank 都呼叫才算完成。　https://docs.nvidia.com/deeplearning/nccl/user-guide/docs/usage/collectives.html 、https://docs.nvidia.com/deeplearning/nccl/user-guide/docs/usage/p2p.html
為什麼不是我看錯：頁面自己在 #i2 ¶5 把 collective 定義成「由一組 GPU 一起完成的通訊」，send/recv 只有兩張參與。
讀者會弄錯什麼：查 NCCL 或 PyTorch 文件、看 profiler 時會在 collective 裡找不到 send/recv；也會以為 PP 的傳輸要全部 GPU 一起等。
建議改成：#i3 ¶3「這是點對點的傳輸，不是 collective：一張 GPU 送、另一張收，叫 send/recv，送的就是上一章的 M，16 KB。」#i2 ¶5「常見的有五種，TP 用的是這一種，其餘的和點對點的 send/recv 一起收在〈查閱〉。」#i7「六種 collective」改「五種 collective 與 send/recv」；#i5 欄名改「用的通訊」。
把握：高

## 過期｜#i4 ¶14（同一個說法還出現在：#i5 ¶5「它只在 prefill 用」、#i7 表1 列5「只幫 prefill，不幫 decode」）
頁面寫：它只幫得上 prefill。Decode 一步只有一個新 token，沒有序列可以切。
來源說：vLLM v0.34.0 的文件（頁尾日期 2026-09-16）把 context parallel 分成 prefill 和 decode 兩種。Decode context parallel（`-dcp`）沿 token 的方向切 KV cache，換到更多 KV cache 的空間。　https://docs.vllm.ai/en/v0.34.0/serving/context_parallel_deployment/ 　LoongServe §4.2 的 decode 在 KV cache 放不下時也會再擴到更多張。　https://arxiv.org/html/2404.09526v2
為什麼不是我看錯：「沒有序列可以切」講的是要算的新 token，這對；但 KV cache 也是照 token 排的，切得開。Meta 的量測（arXiv 2411.01783 v3 Table 7，Llama 3 405B、128K）裡，context parallelism 從 1 台加到 2 台、4 台，每個 token 從 46 ms 變成 60、71 ms，所以「decode 不會變快」這一半仍然成立。
讀者會弄錯什麼：長 context 的 decode 卡在 KV cache 放不下時，不會想到這個選項。
建議改成：「它加快的是 prefill。Decode 一步只有一個新 token，要算的東西沒有序列可以切；能切的是存著的 KV cache，換到的是放得下更多，不是每個 token 變快（vLLM 叫它 decode context parallel）。LoongServe 這類系統因此讓平行度跟著階段變：prefill 時用多張 GPU，進入 decode 先縮回少數幾張，KV cache 放不下時再擴（〈查閱〉）。」#i7 表1 列5 改「加快的只有 prefill；decode 只換到 KV cache 的空間」。#i5 ¶5「它只在 prefill 用」改「它主要在 prefill 用」。
把握：高

## 過頭｜#tldr ¶1
頁面寫：它的 weights（model 的參數）有 141 GB……所以這個 model 一定要跨幾張 GPU。
來源說：重算。141 GB 是 BF16（每個數字 2 bytes）；FP8 是 71 GB，一張 H200 放得下，還剩 70 GB、約 21 萬個 token 的 KV cache。同站 Inference Basics（l09 #i2 ¶17）也寫了 71 GB 與 35 GB。
為什麼不是我看錯：正文 #i1 ¶2 有寫 BF16，導讀沒有，還加了「一定」。
讀者會弄錯什麼：不會先問能不能量化成一張放得下，直接去買、去切多張。
建議改成：「它的 weights（model 的參數）用 BF16 存（每個數字 2 bytes）有 141 GB。……所以不壓縮的話，這個 model 一定要跨幾張 GPU。」
把握：高

## 過頭｜#i4 ¶10
頁面寫：DeepSeek-V3 的 weights 是 1,342 GB，是一張 H200 的 9 倍多
來源說：官方 README 寫「we only provide FP8 weights」；要 BF16 得自己轉。671B 個參數用 FP8 約 671 GB，是一張 H200 的 4.8 倍。　https://huggingface.co/deepseek-ai/DeepSeek-V3/raw/main/README.md 　DeepSeek 自己的線上服務，矩陣乘法與 dispatch 也用 FP8（頁面引用的 day 6 說明）。
為什麼不是我看錯：1,342 = 671B × 2，是換算成 BF16 的大小；l09 圖上有標 BF16，這裡沒標。
讀者會弄錯什麼：以為一台 8 張 H200（1,128 GB）放不下、一定要跨機；用官方的 weights 其實放得下。
建議改成：「（DeepSeek-V3 官方給的是 FP8 的 weights，每個數字 1 byte，也要約 671 GB，將近一張 H200 的 5 倍）」
把握：高

## 過頭｜#i3 ¶5（同一個式子還出現在：#i7 表3 列5；#i6 ¶8「代價是第 3 章的 bubble」）
頁面寫：閒置的比例可以直接算，G 是 stage 數，m 是 micro-batch 數
來源說：式子出自 GPipe 的訓練：一個 mini-batch 拆成 M 個 micro-batch，從空的 pipeline 開始、做完就清空。　https://arxiv.org/html/1811.06965v5 　Serving 沒有這種頭尾：Sarathi-Serve §3.3 說推論的 bubble 來自各 micro-batch 的時間不一樣長（prefill 和 decode 混在一起）。　https://arxiv.org/html/2403.02310v3
為什麼不是我看錯：下一段 #i3 ¶6 說分成 G 批輪流進、每個 stage 就都有事做，等於 4 批時閒置接近 0；這裡的表卻說 4 批是 43%。兩段都對，條件不同，頁面沒講。
讀者會弄錯什麼：估 PP 的 serving 容量時直接扣掉 43%；或以為把 micro-batch 切多就好，沒去處理長 prefill 造成的不均。
建議改成：¶5「從空的 pipeline 開始、m 批做完就停時（訓練的一步就是這樣），閒置的比例可以直接算，G 是 stage 數，m 是 micro-batch 數：」¶6 在「每個 stage 才都有事做」後面加「；這時剩下的 bubble 來自各批的時間不一樣長，例如其中一批夾著很長的 prefill」。
把握：高

## 過頭｜#i2 ¶9
頁面寫：KV cache 是照 head 存的，所以它也跟著 head 分到各張 GPU。TP 因此同時把 weights 和 KV cache 都分成 G 份
來源說：K、V 的 head 比 GPU 少時，多出來的 GPU 各存一份重複的。vLLM 文件的例子：DeepSeek-R1 只算 1 個 KV head，`-tp 8` 是 8 份重複；Qwen3-235B 有 4 個，`-tp 8` 是 2 份。　https://docs.vllm.ai/en/v0.34.0/serving/context_parallel_deployment/
為什麼不是我看錯：頁面的例子沒事（Llama 3 70B 有 8 個 KV head、4 張）；但句子寫成 TP 的通則。來源紀錄 l12.md 說這一點「找不到原始來源」，現在有了。
讀者會弄錯什麼：拿 DeepSeek 這類 model 用 TP8 時，把 KV cache 的空間算成 8 倍，實際能收的 request 少得多。
建議改成：「KV cache 是照 head 存的，所以它也跟著 head 分到各張 GPU。TP 因此同時把 weights 和 KV cache 都分成 G 份，這是它能解決「放不下」的原因。前提是 K、V 的 head 不比 GPU 少：Llama 3 70B 有 8 個，4 張分得開；DeepSeek-V3 這類只能算 1 個，每張會存一份一樣的。」
把握：高

## 過頭｜#i1 註 n-prev ¶1（受影響：#i2 ¶11 的 32K prompt、#i4 ¶11 與圖2 的 128K；#i5 的 32K prefill）
頁面寫：數字是 Llama 3 70B（Meta 的開放 model，70.6B 個參數）與 NVIDIA H200 的
來源說：Meta 的 model card 寫 Llama 3 70B 的 context length 是 8k；128K 是 Llama 3.1 才有。　https://raw.githubusercontent.com/meta-llama/llama-models/main/models/llama3/MODEL_CARD.md
為什麼不是我看錯：兩版的形狀一樣，頁面的 GB、秒數都不用改；但第 3.1 版才吃得下頁面用的 32K、128K。l09 已經因為同一個原因改成 Llama 3.1 70B，這一頁還沒跟上。
讀者會弄錯什麼：照名字下載第一版，超過 8K 的 prompt 就不能用。
建議改成：「數字是 Llama 3.1 70B（Meta 的開放 model，70.6B 個參數；下面簡稱 Llama 3 70B，2024 年 4 月的第一版形狀相同，但一次只收 8K 個 token）與 NVIDIA H200 的：」其他地方不動。
把握：高（事實）；中（要改幾處由主線和 l09 一起決定）

## 過頭｜#i1 ¶5
頁面寫：29 ms 一個 token，等於一個 request 每秒最多約 34 個 token，算力再強也一樣
來源說：Speculative decoding 先猜幾個 token、再讀一次 weights 一起驗證，一次能收下好幾個；vLLM 文件說它就是用來在 memory-bound 時縮短 token 的間隔。　https://docs.vllm.ai/en/v0.34.0/features/speculative_decoding/
為什麼不是我看錯：29 ms 是讀一次 weights 的下限，這對；「一次只出一個 token」是另一個前提，頁面沒說。
讀者會弄錯什麼：需要比 34 快時，以為只能加 GPU 或換卡，漏掉不必加硬體的做法。
建議改成：「29 ms 一個 token，等於一個 request 每秒最多約 34 個 token，算力再強也一樣（前提是讀一遍 weights 只產生一個 token；speculative decoding 就是在改這個前提）」；原本的「推導在 GPU Basics」照留。
把握：中（l10 有同樣的推導，要一致）

## 過頭｜#i1 ¶11
頁面寫：每個 token 不會變快。一個 request 從頭到尾只在一個 replica 上跑，速度和只有一個 replica 時一樣。
來源說：同站 l12 #i2 ¶11 寫 batch 越大、每個 request 等下一個 token 越久。Request 分到兩個 replica，每個 batch 就小一半。重算 TP4 的 70B：64 個 8K 的 request 一步至少 16.3 ms，分成兩份各 32 個是 11.8 ms。
為什麼不是我看錯：每個 token 的下限（batch 1）確實不變；頁面寫的是「速度一樣」，負載重時不成立。
讀者會弄錯什麼：尖峰時字出得慢，以為加 replica 沒有用。
建議改成：「每個 token 的下限不變。一個 request 從頭到尾只在一個 replica 上跑，沒有別人一起擠時，速度和只有一個 replica 時一樣；request 很多時，分散之後每個 batch 變小，字才會出得快一點。」
把握：中

## 過頭｜#i2 註 n-colrow ¶1（圖1「每張 GPU 只放兩個矩陣的 1/4」是同一個簡化）
頁面寫：FFN 的第一個矩陣叫 up，第二個叫 down。Llama 3 70B 的輸入是 8,192 個數字的 vector，中間值有 28,672 個。
來源說：同站 l09 #i2 ¶12：Llama 3 的 FFN 有三個矩陣（SwiGLU），兩個把 vector 撐大、逐項相乘，第三個壓回來。重算：只有兩個時是全部參數的 53%，三個才是前情表寫的八成。
為什麼不是我看錯：正文 ¶2 寫「主要是兩個」，當簡化可以；但這個註直接拿 Llama 3 70B 的數字代進去。切法與「只要一次 all-reduce」的結論不受影響。
讀者會弄錯什麼：照兩個矩陣算每張 GPU 的 weights，FFN 會少算三分之一。
建議改成：「FFN 的第一個矩陣叫 up，第二個叫 down。Llama 3 70B 的輸入是 8,192 個數字的 vector，中間值有 28,672 個（它其實有兩個 up，結果逐項相乘；兩個切法相同，相乘也在自己的 GPU 上，不多通訊）。」
把握：中

## 連結失效｜NVIDIA Quantum-2 InfiniBand（不在這幾章，在頁尾〈來源〉，docs/l12b.html 1485 行）
舊網址：https://www.nvidia.com/en-us/networking/ndr/ （2026-12-25 重試仍是 404）
現在的網址：https://www.nvidia.com/en-us/networking/quantum2/ （200；Quantum-2 InfiniBand Platform 產品頁）
撐不撐得住：撐得住 #i5 表2 列3 的 50 GB/s。頁面寫每個 port 400Gb/s，ConnectX-7 網卡單或雙 port、每 port 400Gb/s；400 ÷ 8 = 50 GB/s。
NDR 這個名字：產品頁沒寫；https://www.nvidia.com/en-us/networking/infiniband-switching/ 寫「Quantum-2 NDR 400Gb/s」。同一頁說 Blackwell 等級的新叢集改用 Quantum-X800（XDR，800 Gb/s），所以 50 GB/s 是 H200 這一代的數字。
把握：高

## 給 l12b-2 的線索（不是我的章，沒有判定）
- #i5 ¶19、#i6 ¶9 寫 TP 跨機不能預設會更快、依據只有一份量測。Meta 的 arXiv 2411.01783 v3 Table 7（Llama 3 405B、128K、H100、batch 1）是第二份：TP8 每個 token 46.26 ms，跨兩台的 TP16 是 39.52 ms（變快 15%），TP32 是 47.3 ms（又變慢）。「不能預設」仍對，但「不會更快」不是通則。

## 重開過的來源
https://arxiv.org/abs/1909.08053 　Megatron-LM，最新 v4（2020-03-13），沒有新版；§3：每層 forward 兩次 all-reduce、先欄後列省一次同步
https://arxiv.org/abs/1811.06965 　GPipe，最新 v5（2019-07-25）；bubble (K−1)/(M+K−1) 是訓練時攤在 M 個 micro-batch 上
https://arxiv.org/abs/2310.01889 　Ring Attention，最新 v4（2023-11-27）；key-value block 沿 ring 送下一台，傳輸與計算重疊
https://arxiv.org/abs/2404.09526 　LoongServe，最新 v2（2024-10-29）；prefill 後縮、decode 時 KV 不夠再擴
https://arxiv.org/abs/2512.01644 、https://arxiv.org/abs/2205.05198 　都只有 v1，沒有新版（只看版本，沒有重讀）
https://arxiv.org/html/2411.01783v3 　Context Parallelism for Scalable Million-Token Inference；prefill 近線性變快，decode 變慢
https://arxiv.org/html/2403.02310v3 　Sarathi-Serve §3.3：推論的 bubble 來自 micro-batch 時間不均
https://www.nvidia.com/en-us/data-center/h200/ 　141GB、4.8TB/s、NVLink 900GB/s、PCIe Gen5 128GB/s
https://huggingface.co/deepseek-ai/DeepSeek-V3/raw/main/README.md 　671B＋MTP 14B，只放 FP8 weights
https://huggingface.co/deepseek-ai/DeepSeek-V3/raw/main/config.json 　每 token 8 個 expert、256 個 routed expert、前 3 層 dense
https://github.com/deepseek-ai/open-infra-index/blob/main/202502OpenSourceWeek/day_6_one_more_thing_deepseekV3R1_inference_system_overview.md 　Expert-Parallel Load Balancer 壓低收到量的最大值；dispatch 用 FP8
https://docs.vllm.ai/en/v0.34.0/serving/parallelism_scaling/ 　一張、一台、多台的選擇順序沒變
https://docs.vllm.ai/en/v0.34.0/serving/context_parallel_deployment/ 　prefill 與 decode 兩種 context parallel；KV head 不夠時重複
https://docs.vllm.ai/en/v0.34.0/serving/expert_parallel_deployment/ 　TP = 1 時 attention 每張一份，TP > 1 時也切
https://docs.vllm.ai/en/v0.34.0/features/speculative_decoding/ 　用來縮短 token 間隔，適合 memory-bound
https://docs.nvidia.com/deeplearning/nccl/user-guide/docs/usage/collectives.html 、…/usage/p2p.html 　NCCL 2.32.3，send/recv 屬 point-to-point
https://raw.githubusercontent.com/meta-llama/llama-models/main/models/llama3/MODEL_CARD.md 　Llama 3 70B 的 context 是 8k
https://www.nvidia.com/en-us/networking/quantum2/ 、https://www.nvidia.com/en-us/networking/infiniband-switching/ 　Quantum-2 每 port 400Gb/s，就是 NDR
