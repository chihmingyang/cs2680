# l14-2 查證結果：不是 OK 的（#i5、#i6、#i7、#i8）

題庫還沒做，所以沒有題目要跟著改。`docs/dag.json` 第 2146 行的節點名稱（`FP8 converts on write and back on read, and anything below 8 bits is still research`）和 #i6 的兩條同一個說法，要一起改，改完重跑 dag.py（`docs/dag.html` 裡也有）。

## 過期｜#i6 ¶6（dag.json 2146 行也有）
頁面寫：低於 8 bit 的 KV cache：還在論文階段。……這些目前主要在論文裡，主流 engine 現成的選項是 FP8。
來源說：vLLM 穩定版的 `--kv-cache-dtype` 已經列出十幾種低於 8 bit 的選項：`nvfp4`（Blackwell）、`turboquant_4bit_nc`、`turboquant_k8v4`、`int4_per_token_head`、`octave_k3v4`（ROCm）等；TurboQuant 那頁寫 4 bit 省 3.8 倍、perplexity 高 2.71%，3 bit 高約 20%。llama.cpp 的 `--cache-type-k`、`--cache-type-v` 也收 q4_0、q5_0、iq4_nl。　https://docs.vllm.ai/en/stable/configuration/engine_args/ 、https://docs.vllm.ai/en/stable/api/vllm/model_executor/layers/quantization/turboquant/ 、https://raw.githubusercontent.com/ggml-org/llama.cpp/HEAD/tools/server/README.md
為什麼不是我看錯：不是只有開發版才有，stable 文件就有；兩個 engine 都是這一章自己提到的。KIVI、KVQuant 本身是論文沒錯，錯的是「engine 沒有現成選項」這個推論。
讀者會弄錯什麼：FP8 還是放不下時，直接跳去換 model 或改架構，不知道同一個參數換個值就能再試 4 bit。
建議改成：
- 小標：「低於 8 bit 的 KV cache：engine 已經有選項，但硬體條件多、品質要自己量。」
- 後半：「vLLM 的 `--kv-cache-dtype` 和 llama.cpp 的 `--cache-type-k` 現在都有 4 bit 的值，但多半限定 GPU 或 model 的類型，掉的品質也比 FP8 多。本文的判斷是：KV cache 佔滿記憶體時先開 FP8；還是不夠，再試 4 bit 並用自己的任務驗收，或考慮減少 KV cache 本身的做法（……）」
- dag.json：`anything below 8 bits is still research` 改 `4-bit options exist but need the right hardware and your own evals`
把握：高

## 錯｜#i6 code1 內容
頁面寫：預設是 auto：和 model 的 weights 用同一種格式
來源說：文件寫 auto 用的是 model 的 data type，也就是設定檔裡的 dtype（通常是 BF16），不是 weights 量化後的格式；原始碼的 `get_kv_cache_torch_dtype` 在 auto 時直接回傳 model dtype。　https://docs.vllm.ai/en/stable/configuration/engine_args/ 、https://raw.githubusercontent.com/vllm-project/vllm/main/vllm/utils/torch_utils.py
為什麼不是我看錯：和同一章的圖也矛盾：圖的第一列就是 weights FP8、KV cache BF16。例外只有兩種：checkpoint 自己註明了 KV cache 的量化方式（NVIDIA ModelOpt 的），和少數預設就是 fp8 的 model（DeepSeek-V3.2）。
讀者會弄錯什麼：下載了 FP8 的 model，以為 KV cache 跟著變成 FP8，不加參數；實際還是 BF16，記憶體照樣爆。
建議改成：「預設是 auto：用 model 設定檔寫的資料型別，通常是 BF16；weights 量化成 FP8，KV cache 也不會跟著變」
把握：高

## 過頭｜#i6 ¶4（小標與第二句）、¶5（dag.json 2146 行也有）
頁面寫：FP8 KV cache：寫入時轉成 FP8，讀出時轉回來。……decode 讀的時候乘回 scale。……vLLM 的文件講的好處只有容量（同樣的記憶體放更多 token），沒有說 decode 會變快
來源說：文件另有一條 Note：用 Flash Attention 3 時，attention 本身也在 FP8 裡算，queries 也一起量化。H200（Hopper）的預設就是 Flash Attention 3，所以在頁面這個例子上，K、V 不會先轉回 BF16。文件的好處也不只容量，還寫了 throughput 提高（因為放得下更多 token）。　https://docs.vllm.ai/en/stable/features/quantization/quantized_kvcache/ 、https://docs.vllm.ai/en/latest/design/attention_backends/
為什麼不是我看錯：「轉回來」對其他 attention backend 是對的，所以判過頭，不判錯。「沒有說單一個 request 的 decode 會變快」這半句仍然成立。
讀者會弄錯什麼：以為只有存進去的 K、V 有誤差；其實在 H200 上 Q 也被量化，scale 沒估好時掉的品質會比想的多，這正是文件建議估 scale 的原因。
建議改成：
- 小標：「FP8 KV cache：寫入時轉成 FP8，記憶體減半。」；「decode 讀的時候乘回 scale」後面加「（在 H200 上 vLLM 預設連 attention 也直接用 FP8 算，Q 一起量化）」。
- ¶5：「vLLM 的文件講的好處是同樣的記憶體放更多 token，所以整台的 throughput 變高；沒有說單一個 request 的 decode 會變快，所以上面第二樣收益要自己量。」
把握：高（文件的內容）；中（要不要動小標）

## 錯｜#i7 ¶5、圖2 內容（圖上的字、圖的標題、aria-label 都有）
頁面寫：完整精度的那一個由 256 個 weight 共用，每個小組自己只存一個 6 bit 的倍數……（圖）每個小組只多存 6 bit
來源說：Q4_K、Q5_K 每個小組存兩個 6 bit：一個 scale、一個位移量（min），super-block 也各存兩個 16-bit 的數；Q6_K 的倍數是 8 bit，Q2_K 是 4 bit。只有 Q3_K 是「一個 6 bit」。　https://raw.githubusercontent.com/ggml-org/llama.cpp/HEAD/ggml/src/ggml-common.h （block_q4_K 等）、https://github.com/ggml-org/llama.cpp/pull/1684
為什麼不是我看錯：重算對得上：Q4_K 是 4 + 8 × 12 ÷ 256 + 32 ÷ 256 = 4.5 bpw，和原始碼註解一致；照頁面的說法只有 4 + 8 × 6 ÷ 256 + 16 ÷ 256 = 4.25。`guide/sources/l14.md` 自己也記了「scale 與 min 各 6 bit」。這一段舉的例子就是 Q4_K_M、Q5_K_M、Q6_K，三個都不合。
讀者會弄錯什麼：用 3.1 教的 bpw 算法去算 Q4_K，會得到 4.25，接不上表裡的 4.67（S 檔）和 4.89。
建議改成：
- ¶5：「完整精度的 scale 由 256 個 weight 共用，每個小組自己只存一個幾 bit 的倍數（Q4_K、Q5_K 是 6 bit，另外再存一個 6 bit 的位移量），所以組切得細，scale 也佔不了多少空間（下圖）。」
- 圖的標題：「完整精度的 scale 一整塊只存一個，每個小組只存很短的倍數」；圖說補「以 Q4_K 的 6 bit 為例，位移量沒有畫」。
把握：高

## 過頭｜#i7 圖4 內容（圖上「FP8（W8A8）幾乎不掉品質，matmul 也快」）
頁面寫：右邊的分支是 vLLM 這類 GPU server……放得下，先試 FP8……矩陣乘法也變快……放不下，選 W4A16……矩陣乘法不變快
來源說：vLLM 只在 Ada、Hopper、Blackwell 上跑 W8A8；Turing、Ampere（例如 A100）退成 weight-only 的 W8A16，矩陣乘法不會變快。反過來，Blackwell（B200）有 weights 與 activations 都 4 bit 的 NVFP4，矩陣乘法會變快，圖上沒有這條路。　https://docs.vllm.ai/en/latest/features/quantization/llm_compressor/fp8/ 、https://docs.vllm.ai/projects/llm-compressor/en/latest/guides/compression_schemes/
為什麼不是我看錯：4.6 有寫硬體條件，但導讀叫趕時間的人「先看第 7 章」，第 7 章的圖和文字都沒有這個前提；¶11 的例子是 H200，在那裡是對的。
讀者會弄錯什麼：機房是 A100 的人選了 FP8，等著 prefill 變快，實際只省了記憶體；機房是 B200 的人放不下 8-bit 就退到 W4A16，錯過 NVFP4。
建議改成：圖說改「這張圖是本文的整理，以 H200 這一代的 GPU 為準：A100 沒有 FP8 的 Tensor Core，FP8 只省記憶體；B200 放不下 8-bit 時還可以選 NVFP4（〈查閱〉），矩陣乘法也變快。Matmul 是矩陣乘法。」圖不必重畫。
把握：高（事實）；中（要不要加）

## 過頭｜#i7 ¶18、圖6 內容（圖例「其他：不會縮」）
頁面寫：不會縮的部分有兩種：多張 GPU 之間的通訊……和 softmax、normalization 這類不是矩陣乘法的運算。
來源說：漏了一種，也是矩陣乘法的那一種：attention 裡 Q 乘 K、分數乘 V。官方的 FP8 做法只量化 Linear 層（weights 乘 activations），還排除最後的 lm_head；attention 要另外開 FP8 KV cache、又用 Flash Attention 3，才在 FP8 裡算。　https://docs.vllm.ai/en/latest/features/quantization/llm_compressor/fp8/ 、https://docs.vllm.ai/en/stable/features/quantization/quantized_kvcache/
為什麼不是我看錯：公式和 60% 的示意都沒錯，問題在「矩陣乘法佔幾成」該算哪些。1.3 說的「兩個輸入都要是低 bit」在 attention 這裡就不成立，因為 K、V 預設還是 BF16。
讀者會弄錯什麼：context 很長時 attention 佔 prefill 的大宗；把它算進 p，會高估換成 FP8 之後的加速。
建議改成：「不會縮的部分有三種：多張 GPU 之間的通訊（……）；softmax、normalization 這類不是矩陣乘法的運算；還有 attention 裡 Q 乘 K、分數乘 V 的那兩次矩陣乘法，它們的輸入不是 weights，W8A8 預設不量化，context 越長佔得越多。所以 p 只算乘 weights 的那些。」圖例「矩陣乘法（GEMM）」改「乘 weights 的矩陣乘法」。
把握：中（「context 長時佔大宗」是照 attention 隨長度平方成長推的，沒有找量測）

## 過頭｜#i7 ¶4（和 ¶12 的建議互相打架）
頁面寫：Q8_0 還常用；現在多半改用下一族，不用 Q4_0。
來源說：Google 官方的 Gemma 3、Gemma 4 QAT 版，給 llama.cpp 的 GGUF 就是 Q4_0；Gemma 3 那篇寫 QAT 讓量化到 Q4_0 多出來的 perplexity 少了 54%。　https://blog.google/innovation-and-ai/technology/developers-tools/quantization-aware-training-gemma-4/ 、https://developers.googleblog.com/gemma-3-quantized-aware-trained-state-of-the-art-ai-to-consumer-gpus/
為什麼不是我看錯：對自己量化（PTQ）的人，這句是對的（5.2 的圖也是 PTQ）；但 ¶12 叫讀者去找提供者的 QAT 版，找到的檔名正好是 Q4_0。
讀者會弄錯什麼：看到 `…-qat-q4_0.gguf` 以為是過時的格式而跳過，改抓品質可能比較差的 Q4_K_M。
建議改成：「Q8_0 還常用；自己量化時多半改用下一族，不用 Q4_0。例外是檔名帶 qat 的 Q4_0（例如 Google 的 Gemma），那是訓練時就照這個格式練的（7.3）。」
把握：中

## 過頭｜#i5 圖4 內容（圖上「最高 13.6%」）
頁面寫：對變錯和錯變對的題目合起來叫 flips，常佔全部題目的 5% 以上，最高 13.6%。
來源說：13.6% 是正文 chat 版 model 的最大值（Llama2-7b chat、SmoothQuant W8A8、MMLU）。同一篇附錄 Table 13 的 pretrained 版，同一個方法有 28.5% 和 19.0%，總分也掉了 8.0 與 4.0 個百分點。　https://arxiv.org/html/2407.09141 Table 5、Table 13（arXiv 只有 v1；會議版是 NeurIPS 2024）
為什麼不是我看錯：論文正文自己寫 up to 13.6%，所以不是抄錯，是範圍沒寫。「常佔 5% 以上」成立：不算 GPTQ W8A16，161 格裡 68 格；4-bit 的 105 格裡 59 格。
讀者會弄錯什麼：把 13.6% 當成最壞情況的上限；而且會以為是 4-bit 才這麼多，其實是 8-bit 的 INT8。
建議改成：圖上與 aria-label「最高 13.6%」改「chat 版的 model 上最高 13.6%」。
把握：中

## 給主線：來源紀錄要更正（不是頁面的錯）
- `guide/sources/l14.md`〈品質的量測〉寫 13.6% 是「Llama2-7b、GPTQ W4A16」，論文 Table 5 是 Llama2-7b chat、SmoothQuant W8A8；GPTQ W4A16 那一格是 8.26%。頁面沒有寫方法名，不受影響。
- 同檔〈KV cache〉寫 vLLM 文件「沒有給 benchmark」，現在的文件加了 throughput 一句與 Flash Attention 3 的 Note；`kv_cache_dtype` 的選項也多了很多。
- `#i7 code1` 的 `imatrix.dat` 是舊格式的副檔名，`llama-imatrix` 現在預設輸出 `imatrix.gguf`；`llama-quantize` 兩種都讀，所以沒有報，要改的話換成 `imatrix.gguf` 比較不會找不到檔案。

## 重開過的來源
- https://raw.githubusercontent.com/ggml-org/llama.cpp/HEAD/tools/perplexity/README.md　圖3 的七個 KLD、四個 Same top p、logits 檔 11／37 GiB、兩步的指令都對
- https://raw.githubusercontent.com/ggml-org/llama.cpp/HEAD/tools/quantize/README.md　bpw 八個值、Q4_K_S 4.67、指令都對；README 另列 70B 的 Q4_K_M 是 43.1 GB，和表上 43 GB 合
- https://raw.githubusercontent.com/ggml-org/llama.cpp/HEAD/tools/imatrix/README.md　預設輸出 imatrix.gguf，.dat 是舊格式
- https://raw.githubusercontent.com/ggml-org/llama.cpp/HEAD/src/llama-quant.cpp　Q4_K_M：一部分 attn_v、ffn_down 用 Q6_K，其餘 Q4_K
- https://raw.githubusercontent.com/ggml-org/llama.cpp/HEAD/ggml/src/ggml-common.h　K-quants 的 struct：256 一塊；Q4_K、Q5_K 是 6 bit 的 scale 加 min，Q6_K 8 bit，Q2_K 4 bit
- https://github.com/ggml-org/llama.cpp/pull/1684　同上，bpw 4.5／5.5／6.5625
- https://raw.githubusercontent.com/ggml-org/llama.cpp/HEAD/tools/server/README.md　KV cache 可用 q8_0、q5_0、q4_0、iq4_nl、f8_e4m3
- https://raw.githubusercontent.com/ggml-org/ggml/master/docs/gguf.md　GGUF 的設計目標是單一檔案；大檔可以拆 shard
- https://docs.vllm.ai/en/stable/features/quantization/quantized_kvcache/ （latest 頁尾 2026-12-17）　scale 預設 1.0、建議估 scale；FA3 時 attention 也用 FP8
- https://docs.vllm.ai/en/stable/configuration/engine_args/　`--kv-cache-dtype` 的全部選項；auto 是 model data type
- https://docs.vllm.ai/en/stable/api/vllm/model_executor/layers/quantization/turboquant/　4 bit 省 3.8 倍、perplexity +2.71%
- https://docs.vllm.ai/en/latest/design/attention_backends/　Hopper 預設 Flash Attention 3
- https://docs.vllm.ai/en/latest/features/quantization/llm_compressor/fp8/　Ada 以後才有 W8A8；只量化 Linear 層；throughput 最多 1.6×
- https://docs.vllm.ai/projects/llm-compressor/en/latest/guides/compression_schemes/　FP8 不用 calibration；NVFP4 在 Blackwell 上加速
- https://arxiv.org/html/2407.09141　flips 各表重算；Spearman 0.981；只有 v1
- https://arxiv.org/html/2402.02750 （v2）、https://arxiv.org/html/2401.18079 （v6）　K 依 channel、V 依 token；KVQuant 的 non-uniform grid 要 calibration set
- https://dropbox.github.io/hqq_blog/　固定 scale、只最佳化 zero point；70B 不到 5 分鐘
- https://arxiv.org/abs/2411.17525　HIGGS：Hadamard rotation 加 MSE 最佳的格點，data-free
- https://arxiv.org/html/2308.13137 （v3）、https://arxiv.org/html/2405.16406 （v4）　OmniQuant 7–70B 要 1–16 小時；SpinQuant 70B 約 3.5 小時；兩者都能只量化 weights
- https://arxiv.org/html/2409.16626 （v2）　HiF8 的 exponent 欄位長度隨值改變
- https://arxiv.org/html/2310.10537　MX 論文的結果是在現有 GPU 上模擬出來的，可當「simulated quantization」的例子
- https://blog.google/innovation-and-ai/technology/developers-tools/quantization-aware-training-gemma-4/ 、https://developers.googleblog.com/gemma-3-quantized-aware-trained-state-of-the-art-ai-to-consumer-gpus/　官方 QAT 的 GGUF 是 Q4_0
