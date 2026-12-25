# l13b-1 查證結果：不是 OK 的（#top、#tldr、#i1–#i4）

算例全部用 python 重算過，除了下面列的都對。兩張立體圖把 docs/calc3d.js 拿到 node 跑：kvgrow 從 0 到 3 每 0.05 一格共 61 個位置，存幾欄、讀幾格、幾塊變色都和 python 算的一致；kvcut 九個位置的說明、標籤、顏色都對；兩張的預設幀和頁面裡的 SVG 完全相同。#i4 圖1 的四步也對。其他圖數過格子、量過長條與斜率，都照比例。論文都看過 arXiv 的版本紀錄，沒有比頁面用的更新的版本。

## 錯｜#i2 ¶7（同一個說法還出現在：#i2 表2 列2 ‹算›、‹放棄什麼›；#i7 表1 列3 ‹算›，不在這份的範圍）
頁面寫：運算量沒有少，還多了一點：讀進來的每一格都要經過「展開」那一次矩陣運算才能用。
來源說：DeepSeek-V2 附錄 C：展開用的矩陣可以先併進 query 和輸出那一邊的矩陣，decode 時不必替每個 token 算出 K、V。代價是每個 head 改成對 512 個數的 latent 打分數，不是對自己的 128 個數，這一段運算變成 4 倍（另一篇分析 MLA 的論文 IV-B 節也寫 4 倍）。重算：每讀一格，MHA 是 128 × (128 + 128) × 2 ＝ 65,536 FLOP；MLA 是 128 × (576 + 512) × 2 ＝ 278,528 FLOP，4.25 倍。Prefill 是整段一起展開，運算和 MHA 差不多。　https://arxiv.org/html/2405.04434 、https://arxiv.org/html/2507.15465
為什麼不是我看錯：「先壓縮、要用再展開」當概念講沒有問題（¶5 和圖1 不必改），但 ¶7 是在算帳。如果真的每一格都展開，每格要 3,360 萬 FLOP，是 MHA 的 513 倍；100K token 時 decode 一步光展開就要 0.1 秒（2 張 H200），讀 latent 只要 0.7 毫秒，「在 decode 時划算」反而不成立。Inference Basics〈MLA〉那一節已經寫「decode 時不必真的還原」，兩堂現在說法相反。
讀者會弄錯什麼：以為 engine 每一步都在解壓縮；估 decode 的算力時把 MLA 當成和 MHA 差不多，實際 attention 那一段是 4 倍，batch 開大時 MLA 的 attention 會先碰到算力，不是頻寬。
建議改成：
- ¶7：運算量沒有少，decode 時 attention 那一段還變成約 4 倍。Engine 不會真的把每一格展開：展開用的矩陣每個 token 都一樣，可以先和 query 那一邊的矩陣乘好，直接拿 latent 算分數（Inference Basics〈MLA〉）；但 latent 有 512 個數，一個 head 的 K 只有 128 個，每個 head 都要對整個 latent 算一次。這個交換在 decode 時划算：decode 卡在讀，算力閒著，拿多算換少讀很多。
- 表2 列2 ‹算›（與 #i7 表1 列3）：Decode 約 × 4，prefill 差不多
- 表2 列2 ‹放棄什麼›：Decode 時 attention 要多算；要改 model，不是 engine 的開關。
把握：高

## 過頭｜#i2 ¶8（同一個說法還出現在：#i2 表2 列2 ‹放棄什麼›「要從訓練做起」）
頁面寫：MLA 要從訓練就做進 model，現成的 model 不能改用
來源說：2025 年有兩篇論文把現成的 model 轉成 MLA，不必從頭訓練：MHA2MLA（ACL 2025）用原本預訓練資料的 0.3% 到 0.6% 微調，Llama2-7B 的 KV cache 少 92%，LongBench 掉 0.5%；TransMLA 轉 GQA 的 model，用 60 億個 token 微調後和原本接近。　https://arxiv.org/abs/2502.14837 、https://arxiv.org/abs/2502.07864
為什麼不是我看錯：頁面要對比的是「engine 加一個參數就有」，這個對比成立；不成立的是「不能」。同一頁〈查閱〉也寫 GQA 可以從現成的 checkpoint 轉。
讀者會弄錯什麼：手上有自己微調過的 GQA model 時，直接排除 MLA 這條路。
建議改成：MLA 要改 model 本身：從訓練就做進去，或把現成的 model 轉換之後再微調（2025 年有論文在 7B 級的 model 上做到）；這和 quantization 不同，把每個數從 2 bytes 改成 1 byte 存，只是 engine 的一個開關。
把握：高

## 過頭｜#i1 ¶1（同一個名字還出現在：#i1 註 n-pre 列2、列6、¶2、¶5、圖1 說明、圖2 說明、表1 與表4 的欄名、#i2 ¶2；別份的 #i5 ¶19、#i6 表2 與 code1、#i7 表2）
頁面寫：開放 model Llama 3 70B，跑在 2 張 H200……每個 request 的 context 是 100K 個 token
來源說：2024 年 4 月的 Llama 3 70B 只支援 8K 的 context；到 128K 的是 3.1（config 的 max_position_embeddings 是 131,072）。兩版的層數、head、vector 長度一樣。　https://huggingface.co/NousResearch/Meta-Llama-3.1-70B/raw/main/config.json （官方那份要登入，這是同一份的鏡像）、https://github.com/meta-llama/llama-models/blob/main/models/llama3/MODEL_CARD.md （l09-1 查過）
為什麼不是我看錯：所有數字都對，差的只是名字。Inference Basics 和 Batching & Scheduling 今天都已改成 Llama 3.1 70B，這一頁的 15 處還是舊的，讀者會以為是兩個 model。
讀者會弄錯什麼：照例子下載 Llama 3 70B，超過 8K 的對話放不進去。
建議改成：全頁「Llama 3 70B」換成「Llama 3.1 70B」。
把握：高

## 過頭｜#i4 ¶10
頁面寫：短 context 看不到差別，是因為這時 attention 的運算本來就只佔一小部分（第 1 章：prompt 是 10K 時不到一成）。
來源說：第 1 章的不到一成（重算 8.5%）是 Llama 70B：每個 token 要用到 706 億個參數。Kimi Linear 是 MoE，每個 token 只用到約 30 億個（論文摘要），分母小很多。用論文 6.3 節的式子重算對照組（27 層、32 個 head、長 128）：attention 在 4K 時佔 13%，10K 時 27%，16K 時 38%，1M 時 97%。　https://arxiv.org/html/2510.26692 、https://huggingface.co/moonshotai/Kimi-Linear-48B-A3B-Instruct/raw/main/config.json
為什麼不是我看錯：方向對（短的時候 attention 不是大宗），論文也說 4K 到 16K 差不多，但沒有給原因，這是本站的解釋；拿來撐它的數字是另一種 model 的。
讀者會弄錯什麼：把「10K 以下 attention 不到一成」當成通則，套到現在多數的 MoE model，低估中等長度的 prompt 能從 hybrid 省到的運算。
建議改成：短 context 看不到差別，是因為這時 attention 的運算還不是大宗：照第 1 章的算法，Kimi Linear 的對照組在 4K 時約佔一成多，1M 時超過九成（它是 MoE，每個 token 只用到約 30 億個參數，所以比第 1 章的例子更早被 attention 主導）。
把握：中（比例是用論文的式子算的，不是論文量的）

## 過頭｜#i2 ¶11
頁面寫：論文在 30 億參數的 model 上從頭訓練兩個版本來比：……準確度沒有變差。三層、四層共用一份的結果就比兩層差。
來源說：兩個版本都是 MQA（每層只有一份 K、V）再疊 CLA。3B 的實驗有兩組：第一組 perplexity 9.52 → 9.34 變好，第二組（只給 Wikitext 的 perplexity）12.94 → 12.99 略差。三層、四層的比較是在 10 億參數的 model 上做的。GQA 上疊 CLA 掉得比較多（1B：13.36 → 13.48，MQA 是 13.54 → 13.60），作者建議和 MQA 一起用。　https://arxiv.org/html/2405.12981
為什麼不是我看錯：上一段才把 CLA 套到 Llama 70B，它是 8 份 K、V 的 GQA，不是論文測的底子。
讀者會弄錯什麼：以為自己的 GQA model 加上 CLA 是白拿的一半；論文沒有在大的 GQA model 上證明這件事。
建議改成：論文拿每一層只有一份 K、V（MQA）的 model 當底子，在 30 億參數上從頭訓練來比：兩層共用、KV cache 只有一半的版本，預測下一個 token 的準確度一組變好、一組略差，差距都很小。三層、四層共用一份（10 億參數）就比兩層差。
把握：中

## 過頭｜#i4 ¶5
頁面寫：State 有幾個數，最多就乾淨地記幾筆。
來源說：決定筆數的是 key 的長度：互相垂直的 key 最多和它的長度一樣多。這個小例子的 value 只有一個數，state 的大小剛好等於 key 的長度；Kimi Linear 的 state 是 128 × 128 ＝ 16,384 個數，乾淨記得下的是 128 筆（論文 6.3 節的 state 大小，筆數是推論）。　https://arxiv.org/html/2510.26692
為什麼不是我看錯：下一段自己寫「key 的長度是 128……最多 128 個」，和這一句的規則差 128 倍；小標寫的也是「超過長度」。
讀者會弄錯什麼：從 config 算出 state 有幾個數，就當成記得下幾個 token，高估 128 倍。
建議改成：Key 有幾個數（這裡是 2 個），最多就乾淨地記幾筆。
把握：高

## 過頭｜#i2 ¶16
頁面寫：DeepSeek-V4.1-Flash 也是由一層算出 global KV、後面的層重用
來源說：只有上半這樣：第 20 層算一份，第 21 到 39 層重用。下半 20 層裡，前 2 層只有 sliding window，其餘 18 層每 6 層一組，每組第一層各算一份。整個 model 有 4 層存 global KV（config 的 kv_source_layer_ids 是 2、8、14、20）。　https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash/raw/main/config.json 、https://arxiv.org/html/2609.19969 、https://vllm.ai/blog/2026-10-07-deepseek-v41-flash
為什麼不是我看錯：vLLM 那篇說的「layer 20」講的是 decoder（上半）；頁面少了「上半」兩個字，前一段又剛說 YOCO 整個 model 只存一列。
讀者會弄錯什麼：估它的 KV cache 時只算 1 層，實際是 4 層。
建議改成：DeepSeek-V4.1-Flash 的上半也是由一層算出 global KV、後面的層重用（下半另外存 3 份；它和 DeepSeek-V4 都在第 5 章）。
把握：中

## 重開過的來源
https://arxiv.org/html/2405.04434　DeepSeek-V2（最新 v5，2024-06-19）：2.1 MLA、3.1.2 超參數、附錄 C 併矩陣、Table 8（MHA／GQA／MQA）、Table 9（大 model 四項都升；小 model C-Eval 51.6 → 50.9，其餘三項升）
https://huggingface.co/deepseek-ai/DeepSeek-V2/raw/main/config.json　60 層、128 head、hidden 5120、kv_lora_rank 512、qk_rope_head_dim 64
https://arxiv.org/html/2507.15465　Rethinking LLM Inference Bottlenecks（最新 v3，2026-01-29）：併矩陣後 score 的運算是 4 倍；不併時解壓縮佔 decode attention 的 59%
https://arxiv.org/abs/2502.14837　MHA2MLA（v2，2025-10-03，ACL 2025）：現成的 model 微調成 MLA
https://arxiv.org/abs/2502.07864　TransMLA（v5，2025-06-12）：GQA 轉 MLA，60 億 token 微調
https://arxiv.org/html/2405.12981　CLA（只有 v1）：2.3 對 decode 的 attention 時間沒有直接影響；Table 1（1B）、Table 5 與 7（3B）
https://arxiv.org/html/2405.05254　YOCO（最新 v2，2024-05-09）：512K prefill 180 秒對不到 6 秒，量的是 gated retention 版，對照組用 GQA；sliding window 版 W ＝ 1,024
https://arxiv.org/html/2310.06825　Mistral 7B（只有 v1）：W 4,096、理論上約 131K、rolling buffer
https://huggingface.co/mistralai/Mistral-7B-v0.1/raw/main/config.json　32 層、8 KV head、sliding_window 4096
https://huggingface.co/mistralai/Mistral-7B-Instruct-v0.2　v0.2 沒有 sliding window；沒有寫拿掉的理由
https://arxiv.org/html/2503.19786　Gemma 3：5 層 local 配 1 層 global、1,024
https://huggingface.co/openai/gpt-oss-120b/raw/main/config.json　sliding 與 full 一層一層交替
https://arxiv.org/html/2312.00752　Mamba（最新 v2，2024-05-31）：decode 每步時間固定，不存前面的元素
https://arxiv.org/html/2510.26692　Kimi Linear（最新 v2，2025-11-01）：5.6 節 batch size 1、prefill 2.9 倍、4k–16k 差不多；6.3 節 decode 2.3 倍、6.3 倍是 theoretical；FLOPs 的式子
https://huggingface.co/moonshotai/Kimi-Linear-48B-A3B-Instruct/raw/main/config.json　27 層：20 層 KDA、7 層 MLA；KDA 32 個 head、長 128
https://huggingface.co/Qwen/Qwen3-Next-80B-A3B-Instruct/raw/main/config.json　48 層、full_attention_interval 4
https://arxiv.org/html/2609.19969　DeepSeek-V4.1-Flash（只有 v1）：上半 1 份、下半 3 份 global KV
https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash/raw/main/config.json　kv_source_layer_ids 2、8、14、20
https://arxiv.org/html/2606.19348　DeepSeek-V4（只有 v1）：CSA、HCA 都是把每 m 個 token 壓成一格
https://arxiv.org/html/2512.02556　DeepSeek-V3.2（只有 v1）：每個 query 選 2,048 個 token
https://arxiv.org/html/2305.13245　GQA（最新 v3）：現成的 checkpoint 用 5% 的預訓練運算量轉換
https://huggingface.co/NousResearch/Meta-Llama-3.1-70B/raw/main/config.json　80 層、64 head、8 KV head、hidden 8192、context 131,072
https://www.nvidia.com/en-us/data-center/h200/　141 GB、4.8 TB/s、BF16 1,979 TFLOPS（含 sparsity，dense 是一半）
https://docs.vllm.ai/en/latest/features/quantization/quantized_kvcache/　FP8 KV cache 不校正也能開（kv_cache_dtype fp8），官方建議校正
https://docs.vllm.ai/en/latest/configuration/engine_args/　gpu-memory-utilization 沒設時：extensible KV cache 開著是 1.0（照量到的剩餘配），否則 0.92
