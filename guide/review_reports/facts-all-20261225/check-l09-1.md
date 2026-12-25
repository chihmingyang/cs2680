# l09-1：#top、#tldr、#i1–#i5（184 個單位、461 個主張；2026-12-25）

論文版本：Llama 3 2407.21783 最新 v3（2024-11-23）；Attention Is All You Need 1706.03762 最新 v7（2023-08-02）；Mixtral 2401.04088 只有 v1；DeepSeek-V3 2412.19437 最新 v2（2025-02-18）；TraceLab 2606.30560 最新 v2（2026-06-30）；GQA 2305.13245 最新 v3；RMSNorm 1910.07467、GLU Variants 2002.05202 只有 v1。頁面與來源紀錄用的都是最新版，沒有版本造成的錯。

算例全部用 python 重算，數字都對，圖上長條與折線的座標也照比例。沒有截圖（這台的 python 沒有 playwright），圖是讀 SVG 的字和座標核對的。

## 錯｜#i4 註 n-hw ¶3（同一個說法還出現在：題庫 docs/l09.html 3741、7172、7175、7180、7184 行）
頁面寫：datasheet 上每張印 1,979，那是矩陣大部分是 0 時才有的值（with sparsity），一般的運算是它的一半。
來源說：NVIDIA 的 sparsity 是 2:4 格式，每連續 4 個值裡有 2 個是 0，也就是剛好一半，不是大部分。　https://developer.nvidia.com/blog/accelerating-inference-with-sparsity-using-ampere-and-tensorrt/
為什麼不是我看錯：兩倍這個倍率就是「跳過一半」來的；同站 GPU Basics（l10 #i2 註 n-ridge ¶1）寫的也是「矩陣裡有一半是零」。那篇講的是 A100，H100、H200 的規格表沿用同一個 with sparsity 註腳。
讀者會弄錯什麼：以為 0 要多到「大部分」才拿得到兩倍；真正的條件是權重要先剪成每 4 個有 2 個是 0 的格式，一般下載來的 model 不是。
建議改成：「datasheet 上每張印 1,979，那是矩陣剪成每 4 個數有 2 個是 0、跳過不算時才有的值（with sparsity），一般的運算是它的一半。」題庫五處的「大部分是 0」改成「有一半是 0」；7175 行「一般的運算沒有那麼多 0」不用動。
順手可補（不補也不算錯）：989 是 SXM 版；插 PCIe 的 H200 NVL 印 1,671，一半約 835，同一段 prefill 會慢約 18%。　https://www.nvidia.com/en-us/data-center/h200/
把握：高

## 過頭｜#tldr ¶1（同一個前提還出現在：#i2 ¶1、#i2 表1 列2、#i4 ¶2；受影響的例子：#i4 圖3、表1、圖5、¶14、¶16、圖6，以及第 7 章的 128K 那一欄）
頁面寫：要在上面架 Llama 3 70B 給內部用……每個人的對話能多長？（後面用 32K、80K、103K、126K、128K 的 context 算）
來源說：Llama 3 70B（2024-04）的 context 上限是 8K，config 的 max_position_embeddings 是 8,192；128K 是 Llama 3.1 70B（2024-07）才有。　https://github.com/meta-llama/llama-models/blob/main/models/llama3/MODEL_CARD.md
為什麼不是我看錯：Llama 3 論文確實把 3.1 簡稱成 Llama 3，但它在開頭先聲明了，頁面沒有；而且 #i2 表1 下一列就寫「Llama 3.1 405B」，讀者會以為兩個名字是有區別的。兩版 70B 的層數、head、d、V 都一樣，所以頁面算出來的 GB 和秒數全部不用改。同站 l12 #i5 ¶1 寫的是「沿用 Inference Basics 的例子：Llama 3.1 70B」，兩頁名字也對不上。
讀者會弄錯什麼：照名字下載 Meta-Llama-3-70B，超過 8K 的對話就送不進去或品質崩掉；而且「每個人能多長」先撞到的是 model 的上限，不是記憶體。
建議改成：導讀「要在上面架 Llama 3.1 70B 給內部用（下面照論文簡稱 Llama 3 70B；2024 年 4 月的第一版形狀相同，但一次只收 8K 個 token）；它是 Meta 的語言模型（下面叫 model）。」#i2 表1 列2 改成「Llama 3.1 70B（本章的例子）」。其他地方不動。
把握：高（事實）；中（要改幾處由主線決定）

## 過頭｜#i1 ¶13（同一個說法還出現在：題庫 2874、4035、6154、6162、7458、9513 行）
頁面寫：所以 prefix cache 省下的是算力和 TTFT，省不下記憶體。
來源說：vLLM 的 prefix cache 讓開頭相同的 request 指到同一批 block，每個 block 記著幾個 request 在用；第二個 request 命中的那幾塊不再另外配置。文件的例子裡 request 0 結束後，前兩塊因為 request 1 還在用而沒有釋放。　https://docs.vllm.ai/en/latest/design/prefix_caching.html
為什麼不是我看錯：對「同一個 agent 的上一圈和下一圈」，頁面是對的（那條 context 本來就要整條在 GPU 上），所以 #i1 ¶12、圖4、#i4 ¶13–15、圖6 都判 OK。錯在把它寫成 prefix cache 的通則：好幾個 request 同時在跑、開頭又相同時，KV 只存一份。同站 l12 #i5 ¶7–8 就這樣寫（「同一段 prompt 的 KV cache 只存一份」，不同使用者共用 system prompt 也是），兩頁互相矛盾。
讀者會弄錯什麼：很多人共用一段長的 system prompt 或同一份文件時，照「每人一份」估容量會少估能收的人數，也不會想到把共同的開頭排在前面能省記憶體。
建議改成：「所以對同一個 agent，prefix cache 省下的是算力和 TTFT，省不下記憶體；好幾個 request 同時在跑、開頭又相同時，那一段才能共用一份（Batching, Scheduling & KV Memory〈Block 的共用〉，l12.html#i5-3）。」題庫各條前面加「同一個 agent」或「只有一個 request 時」；6154、7458 問的是「能多收幾個」，要在題幹寫明各 request 的開頭不同。
把握：高

## 過頭｜#i4 ¶16（同一個說法還出現在：題庫 4046、7513、7517、7525 行）
頁面寫：一個 agent 光是這一段就佔 41.3 GB 的 KV cache，同時在跑的 agent 各佔一份，扣掉權重剩下的 140.9 GB 只放得下 3 個。
來源說：同上一條。這 126K 的開頭裡包含 system prompt 和 tool 定義，同一種 agent 的這一段彼此相同，可以共用；各佔一份的是後面的對話歷史。　https://docs.vllm.ai/en/latest/design/prefix_caching.html
為什麼不是我看錯：126,180 是 TraceLab v2 Table 8 的中位數，對；41.3 GB、3.4 個重算也對。漏的是共用的那一塊。結論「3 個」在共用部分小於約 24.6K token 時不變（重算：共用 10K 是 3.6 個、20K 是 3.9 個、30K 是 4.2 個），所以只要補前提，不必改數字。
讀者會弄錯什麼：agent 的 system prompt 和 tool 定義很長、或好幾個 agent 讀同一批檔案開頭時，用這個除法會低估同時能跑幾個。
建議改成：「換成這個 model，一個 agent 光是這一段就佔 41.3 GB 的 KV cache。開頭相同的 system prompt 和 tool 定義可以共用一份，對話歷史各佔一份；先不算共用的，扣掉權重剩下的 140.9 GB 只放得下 3 個。」
把握：高（機制）；中（影響的大小看共用多長）

## 過頭｜#i1 ¶7（同一個前提還出現在：#i1 圖1「每個 token 的間隔 = 一次 ④」；題庫 2509 行）
頁面寫：第一個字等太久，看排隊和 prefill；字出得慢，看 decode。
來源說：prefill 和 decode 排在同一張 GPU 時，別人的 prefill 會讓正在出字的 request 停下來或變慢；Sarathi-Serve 在 vLLM 上量到停好幾秒，叫 generation stall。　https://arxiv.org/html/2403.02310 （DistServe https://arxiv.org/html/2401.09670 也說 colocation 會把 TPOT 明顯拉長）
另一半：model 會先 thinking 時，第一個答案字之前要先把整段推理 decode 完；Artificial Analysis 因此把 time to first answer token 和 TTFT 分開量。　https://artificialanalysis.ai/methodology/performance-benchmarking
為什麼不是我看錯：#i1 ¶9 自己說新的 request 加入時「先做它自己的 prefill」，照本頁的數字，插進一段 8K 的 prefill（0.63 秒）等於 43 步 decode（每步 14.7 毫秒）。vLLM 現在預設開 chunked prefill，停頓變短，但那幾步還是比較久。同站 l12 #i3 ¶5、#i4 ¶2 也寫「原本在出字的人都跟著等」。本堂的 Llama 3 70B 不 thinking，所以後一半只影響拿這句話去套別的 model 的人。
讀者會弄錯什麼：字忽快忽慢時去調 decode（換頻寬大的 GPU、縮 batch），真正該做的是切小或拆開 prefill；用 thinking model 時去縮 prompt，等待卻在推理那一段。
建議改成：「第一個字等太久，看排隊和 prefill（會先 thinking 的 model，還要加上 decode 那段推理的時間）；字出得慢，看 decode，也看是不是有別人的長 prompt 正在同一張 GPU 上 prefill（Batching, Scheduling & KV Memory 第 4 章）。」圖1 不必改；題庫 2509 行「等於」改成「主要是」。
把握：高（prefill 會擋 decode）；中（thinking 那一半）

## 重開過的來源
- https://www.nvidia.com/en-us/data-center/h200/ ：H200 SXM BF16 1,979 TFLOPS、NVL 1,671，都註明 with sparsity；141 GB、4.8 TB/s
- https://developer.nvidia.com/blog/accelerating-inference-with-sparsity-using-ampere-and-tensorrt/ ：2:4 格式，每 4 個值有 2 個是 0，sparsity 50%
- https://github.com/meta-llama/llama-models/blob/main/models/llama3/MODEL_CARD.md ：Llama 3 8B、70B 的 context length 都是 8k
- https://huggingface.co/NousResearch/Meta-Llama-3-70B/raw/main/config.json （鏡像，官方要授權）：80 層、64／8 heads、8192、28672、128256、上限 8192
- https://huggingface.co/unsloth/Meta-Llama-3.1-70B/raw/main/config.json （鏡像）：形狀相同，上限 131072
- https://huggingface.co/NousResearch/Meta-Llama-3-8B/raw/main/config.json （鏡像）：hidden 4096、vocab 128256
- https://arxiv.org/html/2407.21783v3 ：聲明文中的 Llama 3 都指 3.1；Table 3 的 8B／70B／405B 形狀
- https://huggingface.co/openai/gpt-oss-120b/raw/main/config.json ：vocab 201088、hidden 2880、128 experts 選 4
- https://huggingface.co/deepseek-ai/DeepSeek-V3/raw/main/config.json ：vocab 129280、hidden 7168、256 選 8、1 個 shared、前 3 層 dense
- https://huggingface.co/moonshotai/Kimi-K2-Instruct/raw/main/config.json ：vocab 163840（頁面約 160,000）、hidden 7168
- https://raw.githubusercontent.com/MoonshotAI/Kimi-K2/main/README.md ：總參數 1T、active 32B
- https://huggingface.co/mistralai/Mixtral-8x7B-v0.1/raw/main/config.json ：照 config 重算 46.70B、active 12.88B
- https://mistral.ai/news/mixtral-of-experts ：46.7B total、12.9B per token
- https://arxiv.org/html/2401.04088 ：每個 token、每一層選 2 個 expert，加權相加；贏過或打平 Llama 2 70B
- https://arxiv.org/html/2412.19437 ：671B／37B；Table 6 對 Llama 3.1 405B 多數項較高，MMLU 差 0.1；Table 3 base 有幾項是 405B 較高
- https://arxiv.org/html/2606.30560 ：v2 是最新；Table 8 Claude prefix P50 126,180
- https://arxiv.org/html/1706.03762 ：3.2.1 除以 √d_k 的理由；3.2.2 multi-head 的運算量和單一 head 相近
- https://arxiv.org/html/2309.06180 ：shared prefix 的 block 對到同一批 physical block，最後一塊 copy-on-write
- https://docs.vllm.ai/en/latest/design/prefix_caching.html ：ref_cnt 是正在用這個 block 的 request 數，跨 request 共用
- https://docs.vllm.ai/en/latest/configuration/optimization.html ：chunked prefill 預設開，先排 decode
- https://raw.githubusercontent.com/vllm-project/vllm/v0.8.5/vllm/entrypoints/utils.py ：client 斷線時取消 request
- https://arxiv.org/html/2403.02310 ：prefill 插入時 decode 停頓（generation stall）
- https://arxiv.org/html/2401.09670 ：prefill 與 decode 互相干擾，TPOT 變長
- https://artificialanalysis.ai/methodology/performance-benchmarking ：time to first answer token 含推理時間，和 TTFT 分開
- https://arxiv.org/abs/2305.13245 、https://arxiv.org/abs/2205.14135 、https://arxiv.org/abs/2002.05202 、https://arxiv.org/abs/1906.04341 ：GQA、FlashAttention 的 tiling、GLU、head 各看不同位置，都和頁面一致
