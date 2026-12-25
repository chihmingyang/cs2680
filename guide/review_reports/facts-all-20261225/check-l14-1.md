# l14-1 查證結果：不是 OK 的（#top、#tldr、#i1–#i4）

照影響大小排。圖的長條、刻度、點的位置都逐一對過，沒有錯；算例只有第 9 條算錯。

## 過頭｜#i1 ¶5（同一個說法還出現在：#i4 圖1 內容與圖上「兩邊都 8-bit：peak 是 BF16 的 2 倍」）
頁面寫：「Tensor Core 對 bit 數越少的數字算得越快。……規格表上 bit 數每減半，peak 就是 2 倍」
來源說：H200、B200 是這樣，更新的兩代不是。B300（8 張、都是 sparse）：BF16 36、FP8 72 PFLOPS，INT8 只有 3 POPS，是 BF16 的 1/12；FP4 dense 108 對 FP8 dense 36，是 3 倍。Rubin（單張、dense）：BF16 4、FP8 17.5 PFLOPS（4.4 倍），INT8 250 TOPS，是 BF16 的 1/16。　https://www.nvidia.com/en-us/data-center/hgx.md　GB300 同方向：INT8 24 POPS 對 BF16 360 PFLOPS　https://www.nvidia.com/en-us/data-center/gb300-nvl72.md
為什麼不是我看錯：表只列 H200、B200，但小標和前一句寫成通則；圖1 的「8-bit × 8-bit」沒有分 FP8 和 INT8，而 #i4 的 SmoothQuant、LLM.int8() 做的正是 INT8。
讀者會弄錯什麼：在 B300 或 Rubin 上選 W8A8-INT8，以為 prefill 會快一倍，其實矩陣乘法的上限掉到 BF16 的十分之一以下。
建議改成：#i1 ¶5「H200、B200 的規格表上 bit 數每減半，peak 就是 2 倍（再新的 B300、Rubin 只加速 FP8、FP4，INT8 的 peak 反而不到 BF16 的十分之一）：」；#i4 圖1 圖上的字與 aria 的「8-bit」在矩陣乘法那一格改成「FP8」，或圖說加「INT8 要看 GPU，見 1.3」。
把握：高

## 過頭｜#i4 ¶11（同一個說法還出現在：#i4 表2 列3 ‹多花什麼›「省記憶體，不會變快」）
頁面寫：「但矩陣乘法不會變快：……channel 數在 4,096 以下的 model，它比 16 bit 還慢。」
來源說：論文 Table 5，model 維度 4,096 以下是 0.14–0.86 倍（變慢），5,140 是 1.22 倍，12,288 是 1.81 倍，也就是大 model 的矩陣乘法有變快。整個 BLOOM-176B 跑起來才是慢：同樣 8 張 A100，每個 token 239 → 253 ms（batch 1），慢 5–6%。　https://arxiv.org/html/2208.07339 （v2，附錄 D）
為什麼不是我看錯：頁面引的那一半是對的，但前一句的通則和同一張表的另外兩欄相反。導讀的例子是 70B，Llama 這個大小的維度是 8,192，正好在會變快的那一邊。
讀者會弄錯什麼：以為拆兩條路徑一定抵銷 INT8 的好處；其實是 model 小的時候才這樣，大 model 沒變快的原因在別處（通訊等固定時間）。
建議改成：「品質保得住，記憶體也省了一半，但整體不會變快：它在執行時逐個輸入檢查哪些 channel 超過門檻，再把一次乘法拆成兩條路徑。論文自己量的結果是，channel 數在 4,096 以下的 model，矩陣乘法比 16 bit 還慢；更大的 model 矩陣乘法快 1.2 到 1.8 倍，但整個 176B 的 model 跑起來還是慢 5% 左右。」表格改「兩條路徑；省記憶體，整體不會變快」。
把握：高

## 過頭｜#i4 ¶12（和 #i8 表2 列8「不必事先跑資料」矛盾）
頁面寫：「INT8 的 grid 要兩邊都量化，則要 calibration 加上面的處理。」
來源說：llm-compressor 的文件：W8A8-INT8 只有 weights 用 GPTQ／AWQ、或 activations 用 static scale 時才要 calibration；activations 可以執行時現算。https://docs.vllm.ai/projects/llm-compressor/en/latest/guides/compression_schemes/　QuaRot 的摘要也寫 8-bit 不用 calibration data、直接 rounding 就無損（Llama 2 70B 的 perplexity 3.32 → 3.33）。https://arxiv.org/abs/2404.00456
為什麼不是我看錯：「上面的處理」三種裡，只有 equivalent scaling 要 calibration；LLM.int8() 與 8-bit 的 QuaRot 都不用。
讀者會弄錯什麼：手上沒有 calibration data 就排除 INT8 的 W8A8；A100 這類 GPU 沒有 FP8，INT8 是它們唯一的 W8A8。
建議改成：「INT8 的 grid 要兩邊都量化，通常要加上面的其中一種處理；用 equivalent scaling 還要 calibration。」
把握：高

## 過頭｜#i2 ¶11
頁面寫：「拿一個語言 model 做問答測試（滿分 100），訓練完直接轉成 8 bit：轉成 E4M3 只掉 0.1 分，轉成 INT8 掉 11.3 分。」
來源說：論文 Table 5 同一個測試有兩個 model。BERT Base 88.19 → INT8 76.89、E4M3 88.09；BERT Large 90.87 → INT8 89.65（只掉 1.2）、E4M3 90.94。頁面用的是差最多的那一個。而且兩種格式都先除以 scale，activations 的 scale 還從三種 calibration 裡挑最好的，不是「直接轉」；論文另外試過不除 scale 直接轉 E4M3，品質掉很多。　https://arxiv.org/html/2209.05433 （4.2 節）
為什麼不是我看錯：11.3 與 0.1 都沒算錯，錯在只給一個極端值、又寫成直接轉；後者也和 #i4 ¶12「轉換前要先除以 scale」不合。
讀者會弄錯什麼：以為 INT8 的 W8A8 一般會掉十幾分，或以為 FP8 不用 scale。
建議改成：「提出 FP8 的論文拿兩個語言 model 做問答測試（滿分 100），訓練完除以 scale、轉成 8 bit：轉成 E4M3，兩個都和原本差不到 0.2 分；轉成 INT8，一個掉 1.2 分，一個掉 11.3 分。」
把握：高

## 過頭｜#i4 ¶13
頁面寫：「4 bit 的 weights + activations 要再下一代的 B200 才有硬體加速，在舊的 GPU 上只能當 weight-only 用。」
來源說：這只對 FP4 成立。A100 的 Tensor Core 支援 INT4，規格是 1,248 TOPS，BF16 是 312，也就是 4 倍。https://developer.nvidia.com/blog/nvidia-ampere-architecture-in-depth/　上面 4.4 引的 QuaRot 就在 RTX 3090（同一代）上用 INT4 × INT4 的 kernel，單層比 FP16 快 3.2 到 4.3 倍。https://arxiv.org/html/2404.00456v2 （附錄的 linear layer 量測）　H100／H200 這一代的清單才沒有 INT4。https://developer.nvidia.com/blog/nvidia-hopper-architecture-in-depth/
為什麼不是我看錯：這一段在講 FP8，但句子寫的是「4 bit」，讀者剛讀完 INT4 的 QuaRot。實務上 vLLM 在舊 GPU 上沒有 INT4 的 W4A4 路徑，所以結論對 vLLM 的使用者大致成立，只是理由不是硬體。
讀者會弄錯什麼：以為 QuaRot 量到的 7% 沒有硬體可跑，或排除 A100 上的 INT4。
建議改成：「FP4 的 weights + activations 要再下一代的 B200 才有硬體加速，在 H200 上只能當 weight-only 用。」
把握：高（事實）；中（影響有多大）

## 過頭｜#i4 ¶10
頁面寫：「QuaRot 這篇論文用這個做法把一個 70B 的 model 的 weights、activations、KV cache 全部量化到 4 bit：perplexity 從 3.32 升到 3.79，高了 14%；執行時多做的變換最多讓一層慢 7%。」
來源說：(1) 3.79 是 rotation 加 GPTQ（weights 有 calibration）的結果；rotation 之後直接 rounding 是 4.14，高 25%（重算 4.14 ÷ 3.32）。(2) 7% 是 FFN 的 down-projection 那一層；同一篇 Table 14 重算，attention 那幾種大小是 7–9%（70B 的 8192）、10–14%（7B 的 4096）、16–19%（13B 的 5120）。　https://arxiv.org/html/2404.00456v2 （Table 1、Table 3、Figure 7、Table 14；v1 的數字相同）
為什麼不是我看錯：論文正文自己寫 "at most 7% overhead"，但那一句講的是 Figure 7 的 FFN 層，表上的 attention 層超過。
讀者會弄錯什麼：以為只靠 rotation、不準備資料就有 3.79；估執行時間時用 7% 當每一層的上限。
建議改成：「QuaRot 這篇論文用這個做法、weights 再用 3.3 的 GPTQ，把一個 70B 的 model 的 weights、activations、KV cache 全部量化到 4 bit：perplexity 從 3.32 升到 3.79，高了 14%；執行時多做的變換讓 FFN 那一層最多慢約 7%。」
把握：高（GPTQ）；中（7%）

## 過頭｜#i1 ¶3（同一個前提還用在：#i1 圖1、表1 列2、列3；頁尾〈回到開頭〉第一條「把 weights 整個讀一遍」）
頁面寫：「Decode 每產生一個 token，要把全部的 weights 從 HBM 讀一遍。」
來源說：dense 的 model 才是。MoE 每個 token 只讀挑中的 expert：gpt-oss-120b 總共 117B，每個 token 只用 5.1B，差 23 倍。https://openai.com/index/introducing-gpt-oss/　站內 Inference Basics〈MoE〉的〈MoE 的 Decode〉已經這樣寫。
為什麼不是我看錯：導讀的 70B 例子是 dense，式子對它沒錯；但這一頁從頭到尾沒有提到 MoE，表1 又寫成通用的式子。llm-compressor 文件現在列的主要 model 多半是 MoE。
讀者會弄錯什麼：拿 MoE 的總大小去除頻寬，batch 1 的 decode 上限會低估幾倍到二十幾倍，因此把它量化得比需要的更狠。
建議改成：「Decode 每產生一個 token，要把全部的 weights 從 HBM 讀一遍（MoE 的 model 只讀這個 token 挑中的 expert，見 Inference Basics〈MoE〉）。」
把握：高（事實）；中（要不要加這半句）

## 過頭｜#i3 ¶9
頁面寫：「拿一小批真實的文字（幾十到一百多段）」
來源說：論文是 AWQ 16 段、GPTQ 128 段。llm-compressor 現在的文件寫一般用 128–512 段，建議從 128–256 段開始，品質不夠再加。　https://arxiv.org/html/2306.00978 （5.3 節）、https://docs.vllm.ai/projects/llm-compressor/en/latest/steps/choosing-dataset/
為什麼不是我看錯：下限 16 和上限 512 都不在「幾十到一百多」裡。
讀者會弄錯什麼：自己跑 GPTQ 時只準備幾十段，比官方建議的起點還少。
建議改成：「拿一小批真實的文字（通常一百多到五百段）」
把握：中

## 錯｜#i4 ¶5
頁面寫：「其餘的格點幾乎全部落在 1.3 和 40 這兩個值之間，那裡沒有值。」
來源說：重算。INT8 對稱有 255 格，用掉 3、4、127 之後剩 252 格；落在 1.3 和 40 之間的是 5 到 126，共 122 格（48%），另外 127 格在負的那一邊，也沒有值。
為什麼不是我看錯：2.4 的表寫明「單邊的格點數 127」，所以本頁用的是正負對稱的 grid；只看正的那一邊，這句就對。
讀者會弄錯什麼：看不到有一半的格點浪費在負的那邊，也就想不到 3.1 的 zero point 在這種只有正值的例子能救回一倍的格點。
建議改成：「正的那一邊，其餘的格點幾乎全部落在 1.3 和 40 這兩個值之間，那裡沒有值。」
把握：高（算式）；中（要不要改）

## 過頭｜#i2 ¶1
頁面寫：「為什麼一個特別大的值會毀掉整組的精度。第 3、4 章的每一個方法都在對付這件事。」
來源說：GPTQ 做的是調整還沒量化的 weights、補回誤差。https://arxiv.org/html/2210.17323　AWQ 是讓輸入大的 channel 誤差變小。https://arxiv.org/html/2306.00978　兩個都不是在處理 grid 被 outlier 撐大。
為什麼不是我看錯：本頁自己也這樣分：#i3 ¶1「calibration 換一個角度」，#i4 ¶8 說 AWQ「解的是另一個問題」。
讀者會弄錯什麼：拿 GPTQ 或 AWQ 去救 activations 的 outlier。
建議改成：「第 3、4 章的方法大多在對付這件事。」
把握：高

## 過頭｜#i3 表1 列2（三格；同一個數字還在 #i7「3.1 算過：……是 4.25 bit」）
頁面寫：「每組再多存一個 16-bit 的位移量（zero point……）」「再加 16 ÷ 128」「4.125 + 0.125 = 4.25」
來源說：zero point 是一個格點的編號，用整數存，和 weight 同樣的 bit 數或 8 bit，不是 16 bit。GPTQ 論文寫 g128 大約多 0.15 bit，對得上 16-bit 的 scale 加 3-bit 的 zero point（重算 19 ÷ 128 = 0.148）。https://arxiv.org/html/2210.17323　compressed-tensors 的 zp_dtype 沒指定時，跟著量化後的型別（INT4 就是 int8）。https://raw.githubusercontent.com/vllm-project/compressed-tensors/main/src/compressed_tensors/quantization/quant_args.py
為什麼不是我看錯：0.125 + 0.125 來自課程筆記；算式沒錯，是「16-bit」這個前提不合實際的格式。
讀者會弄錯什麼：以為 zero point 和 scale 一樣貴；70B 的 weights 會多估 0.5–0.8 GB。影響小。
建議改成：「每組再多存一個 4-bit 的位移量（zero point，……）」「再加 4 ÷ 128」「4.125 + 0.03 ≈ 4.16」；#i7 的 4.25 一起改成 4.16。
把握：中

## 重開過的來源
- https://www.nvidia.com/en-us/data-center/h200.md ：H200 SXM BF16 1,979、FP8／INT8 3,958（with sparsity），141 GB、4.8 TB/s；沒有 FP4
- https://www.nvidia.com/en-us/data-center/hgx.md ：B200（8 張）FP4 dense 72、FP8 72 sparse、BF16 36 sparse PFLOPS；B300 INT8 3 POPS、FP4 dense 108；Rubin 單張 BF16 4、FP8 17.5、INT8 0.25
- https://www.nvidia.com/en-us/data-center/gb300-nvl72.md ：INT8 24 POPS、BF16 360 PFLOPS（sparse）
- https://developer.nvidia.com/blog/nvidia-ampere-architecture-in-depth/ ：A100 INT4 Tensor Core 1,248 TOPS、BF16 312
- https://developer.nvidia.com/blog/nvidia-hopper-architecture-in-depth/ ：H100 的 Tensor Core 支援 FP8、FP16、BF16、TF32、FP64、INT8，沒有 INT4
- https://arxiv.org/html/2208.07339 ：v2（2022-11）最新；outlier 的數字都對；Table 5、Table 6 的速度見上
- https://arxiv.org/html/2404.00456v2 ：v2（2024-10）最新；3.32／3.79（GPTQ）／4.14（RTN）；Table 14 的 Hadamard 代價
- https://arxiv.org/html/2209.05433 ：v2（2022-09）最新；Table 5 兩個 BERT；兩種格式都除以 scale
- https://arxiv.org/html/2306.00978 ：最新是 v6（2026-04-25），Table 1 的 10.86／23.54／22.37／11.39 沒變；Figure 8：calibration 換成別的領域，AWQ 的 perplexity 多 0.5–0.6、GPTQ 多 2.3–4.9（#i3 ¶14 的「本文的推論」其實有這個量測可引）
- https://arxiv.org/html/2210.17323 ：v2（2023-03）；約 4 GPU 小時、128 段、g128 約多 0.15 bit
- https://arxiv.org/html/2211.10438 ：v7（2024-03）；式 3、式 4、固定 channel、執行時沒有額外的 scaling
- https://arxiv.org/html/2305.14314 ：v1（只有一版）；附錄 E 的 16 個值；用時還原成 BF16
- https://arxiv.org/html/2509.25149 ：v2（2026-03）Table 1：FP4 對 BF16，GB200 4 倍、GB300 6 倍
- https://docs.vllm.ai/projects/llm-compressor/en/latest/guides/compression_schemes/ ：各 scheme 要不要 calibration、支援哪些 GPU
- https://docs.vllm.ai/projects/llm-compressor/en/latest/steps/choosing-scheme/ ：FP8 要 compute capability 8.9 以上，NVFP4 要 Blackwell
- https://docs.vllm.ai/projects/llm-compressor/en/latest/steps/choosing-dataset/ ：128–512 段，從 128–256 起
- https://openai.com/index/introducing-gpt-oss/ ：117B 總參數、每個 token 5.1B
