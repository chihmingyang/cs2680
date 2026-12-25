# l14 修正紀錄（2026-12-25）

兩份共 19 條（l14-1 十一條、l14-2 八條），全部改。每條都重開原始來源，算例用 python 重算。這一頁沒有題庫。沒有增減 `<p>`、`<li>`、`<tr>`、圖、表。

| 定位 | 改／不改 | 改成什麼（或為什麼不改） | 覆核看了哪個網址 |
|---|---|---|---|
| #i1 ¶5（bit 數減半 peak 加倍寫成通則） | 改 | 照主線決定，第一次出現加「以 H200、B200 來說」，「數字」改「浮點數」；#i4 圖1 照用、不加註。B300 不加速 INT8 只在 #i4 ¶13 講一次 | https://www.nvidia.com/en-us/data-center/hgx.md 、h200.md、gb300-nvl72.md |
| #i4 ¶11、表2 列3（LLM.int8() 不會變快） | 改 | 「整體不會變快」；小 model 矩陣乘法變慢，更大的有變快，176B 整個跑起來還是稍慢 | https://arxiv.org/html/2208.07339 附錄 D |
| #i4 ¶12（INT8 要 calibration） | 改 | 「通常還要加上前面三種處理的其中一種」，刪掉 calibration | https://docs.vllm.ai/projects/llm-compressor/en/latest/guides/compression_schemes/ |
| #i2 ¶11（FP8 論文） | 改 | 兩個語言 model 都寫；「直接轉」改「訓練完才轉」（論文有除 scale，scale 到 4.6 才講，這裡不提） | https://arxiv.org/html/2209.05433 |
| #i4 ¶13（4 bit 要 B200） | 改 | 「4 bit」改 FP4、「舊的 GPU」改 H200；A100 有 INT4 只寫進來源紀錄 | NVIDIA Ampere、Hopper in-depth 兩篇 |
| #i4 ¶10（QuaRot） | 改 | 補「再加上 3.3 的 GPTQ」；7% 改「讓一次矩陣乘法慢不到一成」（論文的 7% 只講 FFN 層；70B 的兩種矩陣重算最多 8.7%） | https://arxiv.org/html/2404.00456v2 Table 1、3、14 |
| #i1 ¶3（每個 token 讀全部 weights） | 改 | 加 MoE 例外的括號與連結，字和〈Batching & Scheduling〉同一句一樣；〈回到開頭〉講的是 70B 的例子，不動 | https://openai.com/index/introducing-gpt-oss/ 、`docs/l09.html` #i5-3 |
| #i3 ¶9（幾十到一百多段） | 改 | 「通常從一兩百段開始」 | https://docs.vllm.ai/projects/llm-compressor/en/latest/steps/choosing-dataset/ |
| #i4 ¶5（其餘格點） | 改 | 加「正的那一邊」 | python 重算 |
| #i2 ¶1（每一個方法） | 改 | 「大多在對付這件事」；核心觀念開頭的導言、〈回到開頭〉第二條（AWQ、K 是對付這件事）一起改 | https://arxiv.org/html/2210.17323 、https://arxiv.org/html/2306.00978 |
| #i3 表1 列2、#i7 ¶16（16-bit 的 zero point） | 改 | 4-bit，4.125 + 0.031 ≈ 4.16；4.25 改 4.16。〈查閱〉MXFP4 的 4.25 是另一件事，不動 | https://arxiv.org/html/2210.17323 |
| #i6 ¶6、小標、側欄、dag.json（還在論文階段） | 改 | 小標「engine 有選項，品質要自己量」；vLLM、llama.cpp 已有 4 bit 的選項，附文件連結 | https://docs.vllm.ai/en/stable/configuration/engine_args/ 、turboquant 頁、llama.cpp server README |
| #i6 code1（auto） | 改 | 照 model 設定檔寫的型別，通常是 BF16；weights 換成 FP8 版也不會跟著變 | engine_args、vllm/utils/torch_utils.py |
| #i6 ¶4、¶5、小標、側欄、dag.json（好處只有容量、讀出時轉回來） | 改 | 文件有寫 throughput，小標改「大小減半，throughput 提高」；「讀的時候」改「用的時候」乘回 scale。H200 上 Q 也量化只寫進來源紀錄 | https://docs.vllm.ai/en/stable/features/quantization/quantized_kvcache/ 、https://docs.vllm.ai/en/latest/design/attention_backends/ |
| #i7 ¶5、圖2（6 bit 的倍數） | 改 | 內文「幾 bit 的倍數」，圖的標題「很短的倍數」，圖說寫明以 Q4_K 為例、位移量沒有畫 | llama.cpp ggml-common.h |
| #i7 圖4（流程圖的 GPU 前提） | 改 | 照主線決定寫在圖說：以 H200 為準，A100 這類選 FP8 只省記憶體；NVFP4 只寫進來源紀錄 | https://docs.vllm.ai/en/latest/features/quantization/llm_compressor/fp8/ |
| #i7 ¶17、¶18、圖6、表3 欄名（漏 attention 的矩陣乘法） | 改 | 三種不會縮的部分，加 attention 裡 K、V 參與的矩陣乘法；p 只算乘 weights 的矩陣乘法 | 同上（`targets="Linear"`） |
| #i7 ¶4、¶12（不用 Q4_0） | 改 | ¶4 限定「自己量化時」；¶12 補 Google 的 Gemma 有 Q4_0 的 QAT 版 | Google 的 Gemma 4、Gemma 3 QAT 兩篇 |
| #i5 圖4（最高 13.6%） | 改 | 「有的超過 10%」（13.6% 只是 chat 版的最大值，pretrained 有 28.5%） | https://arxiv.org/html/2407.09141 Table 5、13 |

順路改的：#i7 code1 的 `imatrix.dat` 改 `imatrix.gguf`（現在的預設輸出）；#i6 的 Llama 3 70B 改 Llama 3.1 70B（32K context，照工作單）；#i5 圖3 的 Llama 3 8B 是 llama.cpp 真的量的，不改。

13.6% 的來源紀錄：頁面沒有寫方法名，不受影響；紀錄的更正接在 `guide/sources/l14.md` 最後面。

圖（#i5 圖4、#i6 圖1、#i7 圖2、圖4、圖6）、三張改過的表、#i6 code1 都截圖看過，沒有疊字或超出框。

## 改到的單位

核心觀念開頭的導言（p.lede）
#i1 ¶3
#i1 ¶5
#i2 ¶1
#i2 ¶11
#i3 表1 列2
#i3 ¶9
#i4 ¶5
#i4 ¶10
#i4 ¶11
#i4 ¶12
#i4 ¶13
#i4 表2 列3 ‹多花什麼›
#i5 圖4 內容
#i6 ¶2（只換 model 名）
#i6 表1（欄名）
#i6 圖1（model 名）
#i6 ¶4
#i6 code1
#i6 ¶5
#i6 ¶6
#i7 ¶4
#i7 ¶5
#i7 圖2
#i7 code1（檔名）
#i7 圖4 說明
#i7 ¶12
#i7 ¶16
#i7 ¶17
#i7 圖6
#i7 表3（欄名）
#i7 ¶18
〈回到開頭〉第二條

`docs/dag.json` 的 `kv-quant` 節點名跟著改，已重跑 `tools/dag.py`（`docs/dag.html` 另有一處是 l12b 查閱的章名，跟著別人改過的頁面更新）。

## 改了題意的題

沒有（這一頁沒有題庫）。

## 別頁也要改

沒有。查過 `docs/l10.html`、`docs/l13b.html` 連到這一頁的句子，都還成立。

## 要主線決定

沒有。
