# l09-2 查證結果：不是 OK 的（導讀、#i6–#i10）

算例全部用 python 重算過（第 7 章整張表與兩張圖、第 8 章的比值、第 9 章的機率、第 10 章的公式），除了下面列的都對；長條的像素也照比例。第 8 章的 token 數沒有重跑（這裡沒有 tokenizer 檔），只用 `guide/sources/l09.md` 記的 token 數重算比值，byte 用 python 對過。引用的論文都看過 arXiv 的版本：沒有比頁面用的更新、會改變數字的版本。

## 錯｜#i7 ¶3（同一個說法還出現在：#i6 ¶11、#i7 表1 列4 三格、#i7 圖2 內容、#i7 ¶4 的 39 KiB）
頁面寫：它的 sparse attention 另有 indexer 自己存的一份 key，查到的資料沒有寫多大，表上沒有算。（#i6 ¶11：這一段要花多少，本文查的資料沒有寫。）
來源說：頁面引用的同一份 config.json 有 `index_head_dim: 128`；DeepSeek 官方的 model.py 裡，indexer 每層替每個 token 存一份 128 個數的 key（FP8 另加一個 scale）。論文 2.3 也寫了代價：indexer 仍是 O(L²)，但「requires much less computation compared with MLA」。　https://huggingface.co/deepseek-ai/DeepSeek-V3.2/raw/main/config.json 、https://huggingface.co/deepseek-ai/DeepSeek-V3.2/raw/main/inference/model.py 、https://arxiv.org/html/2512.02556
為什麼不是我看錯：頁面有說表上沒算，所以 68.6 KiB 當成「只有 MLA 那一段」是對的；不對的是「沒有寫多大」。同一頁的 #i6 圖5 自己就寫「FP8、128 維的 key」，KV-cache Architectures 那一堂（l13b #i5 ¶6、#i7 表2 列3）也已經算進去，寫 83.9 KiB。兩堂對同一個 model 給了兩個數字。
讀者會弄錯什麼：DeepSeek-V3.2 每個 token 實際要的記憶體比頁面寫的多 22%（FP8 時多 20%），所以放得下的 request 會高估。
建議改成：
- #i7 ¶3：……再乘層數（DeepSeek-V3.2 是 61 層）和每個數的 byte 數；它的 sparse attention 另有 indexer 自己存的一份 key，每層 128 個數（config 的 index_head_dim），一起算進去。全部以 BF16 計：
- #i7 表1 列4：(512 + 64 + 128) × 61 × 2｜83.9 KiB｜11.3 GB
- #i7 圖2：83.9 KiB（長條寬 79.7 px）、每 100 GB 放 116 萬個 token。標題的 13 倍不變。
- #i7 ¶4：依 vLLM 2025-09 的說明每個 token 約 39 KiB，加上 indexer 的 key 約 8 KiB，合計約 47 KiB，比表上的一半多一點……
- #i6 ¶11 最後一句：見下一條，一起改。
把握：高

## 過頭｜#i6 圖5 內容（同一個說法還出現在：#i6 圖1 內容第五格、#i6 圖5 說明、題庫 k29.6、k34.1、k29a、k34a）
頁面寫：每一步讀的量封頂在 k 個，存的量照樣隨長度成長。
來源說：封頂的只有 attention 那一段。Indexer 每一步要拿 query 和前面每個 token 的 key 算一次分數，所以整步讀的量仍隨長度成長，只是斜率小很多。　https://arxiv.org/html/2512.02556 （2.3）、https://vllm.ai/blog/2025-09-29-deepseek-v3-2
為什麼不是我看錯：#i6 ¶11 有說 indexer 每步要替每個 token 打分數，但圖和圖說沒有這個前提。重算 128K 時每層：indexer 讀 17.3 MB，挑中的 2,048 個 token 只有 1.3 MB（FP8），掃 indexer 才是大宗；合計約是讀全部的五分之一，不是一條水平線。`guide/V7_DECISIONS.md` 第 398 行也記過這一處還沒對齊。
讀者會弄錯什麼：以為 context 再長，decode 每一步讀的量都不變，拿 2,048 個 token 去估 1M context 的速度。
建議改成：
- 圖5 底下的字與圖說：Attention 讀的量封頂在 k 個；indexer 仍要掃過每個 token 的一小段 key，存的量照樣隨長度成長。
- 圖1 第五格的 aria-label：……紅色的水平線是 attention 每一步讀的量（不含 indexer 掃過的 key），封頂在固定的個數……
- #i6 ¶11 最後一句：Indexer 自己每一步仍要替前面每個 token 打一次分數，還另存一份自己的 key（每層 128 個數，MLA 是 576 個），所以讀的總量還是隨長度成長，只是慢很多。
把握：高

## 過期｜#i10 ¶2（同一個說法還出現在：題庫 k53.1）
頁面寫：另外三個方向改的是深度或生成的方式，還沒有成為主流
來源說：Multi-token prediction 已經是新的 open-weight model 常見的配備：DeepSeek-V3.2、DeepSeek-V4、GLM-4.6、GLM-5、Qwen3.5、Qwen3.6、MiniMax-M2 的 config 都有 MTP 層，vLLM 也有專門的 MTP 文件頁。　https://huggingface.co/Qwen/Qwen3.5-397B-A17B/raw/main/config.json 、https://huggingface.co/zai-org/GLM-5/raw/main/config.json 、https://docs.vllm.ai/en/latest/features/speculative_decoding/mtp/
為什麼不是我看錯：looped transformer 和 diffusion LM 說「還不是主流」成立，只有 MTP 不成立。Speculative Decoding 那一堂的表也有一列「Model 出廠就帶 MTP」。
讀者會弄錯什麼：以為 MTP 還在實驗，自架時不去開它，少拿一段現成的加速。
建議改成：另外三個方向改的是深度或生成的方式：前兩個還沒有成為主流，multi-token prediction 已經常見（DeepSeek、GLM、Qwen3.5 都帶）。下面各用一個註說明它改了什麼、對 serving 的影響：
把握：高

## 過頭｜#i10 註 n-diffusion ¶2（同一個說法還出現在：題庫 k53.3、k53b）
頁面寫：任何一個位置填了字，其他 token 的 K、V 都跟著變，所以 KV cache 用不上。
來源說：對整段一起填的做法（LLaDA）成立。後來的 block diffusion 一段一段生成，前面寫完的段照樣重用 KV cache：LLaDA2.0 寫明支援 KV-cache reuse，Fast-dLLM 替 LLaDA、Dream 加上近似的 KV cache，品質幾乎不掉。　https://arxiv.org/html/2512.15745 、https://arxiv.org/abs/2505.22618 、https://arxiv.org/abs/2503.09573
為什麼不是我看錯：Fast-dLLM 也說雙向 attention 做不到完全等價的 KV cache，所以頁面的理由是對的；問題是結論寫成整類 diffusion LM 都不能用。
讀者會弄錯什麼：評估 diffusion LM 時，以為長 context 每一步都得整段重算，直接排除它。
建議改成：……其他 token 的 K、V 都跟著變，所以像 LLaDA 這樣整段一起填時，KV cache 用不上（後來的 block diffusion 一段一段生成，寫完的段才能重用）。
把握：高

## 過期｜#i9 ¶6（同一個說法還出現在：題庫 k52 的標題、k52.7、k52a）
頁面寫：Claude Opus 5.5 不接受……2026-11 查 Claude Opus 5.5 的 migration guide：request 帶 temperature、top_p、top_k 會被拒絕（回 400）
來源說：不只 Opus 5.5。官方的表：Claude 4.7 起的 model，temperature 只收 1、top_p 只收 0.99、top_k 不收，其他值回 400；API 版本 `2026-10-21` 起，所有 model 都不收這三個參數。　https://platform.claude.com/docs/en/build-with-claude/thinking/reference/configuration#sampling-parameters
為什麼不是我看錯：對 Opus 5.5 的結論沒錯，但頁面的連結今天已經轉到 Opus 5.6 的 migration guide，點過去找不到 Opus 5.5。CANON 22 也是寫 4.7 之後。
讀者會弄錯什麼：以為換成 Sonnet 5.6 或 Opus 5.6 就能設 temperature，上線後 request 全部回 400。
建議改成：標題「託管 model 的 sampling 參數：Claude 4.7 起不接受，設定主要用在自架」；內文「2026-12 查 Claude 的官方文件：Claude 4.7 起的 model，request 帶非預設的 temperature、top_p 或任何 top_k 會被拒絕（回 400），要改用 prompt 引導行為。」連結換成上面那一頁。
把握：高

## 過頭｜#i7 ¶1（同一個說法還出現在：#tldr ¶1、#i7 表1 列2 的 128K 那一格；第 4 章的 80K 算例也是）
頁面寫：（表上的 Llama 3.1 8B 和前面的 Llama 3 8B 形狀相同）
來源說：Hugging Face 上叫 Llama 3 70B 的那一個，context 只有 8K。80K、128K 要 3.1 之後的版本；Llama 3 的論文為了簡短，把 3.1 也叫 Llama 3。　https://huggingface.co/meta-llama/Meta-Llama-3-70B 、https://arxiv.org/html/2407.21783v3
為什麼不是我看錯：形狀一樣，所以每一個數字都對；頁面只替 8B 說明了版本，沒有說 70B 的 context 上限。
讀者會弄錯什麼：照導讀的例子下載 Llama 3 70B，算出來 5 個人各 80K，實際上每段對話超過 8K 就放不進去。
建議改成：（Llama 3 和 3.1 的形狀相同，算法一樣；但 2024-04 的 Llama 3 只支援 8K 的 context，80K、128K 的例子要用 3.1 之後的版本）
把握：中（數字都對，差的是一個前提）

## 過頭｜#i7 ¶5（同一個說法還出現在：#i7 圖3 內容、題庫 k39.6）
頁面寫：拿 Qwen3-32B 和 Qwen3-Next-80B-A3B 比，在 2 張 H200（282 GB）上放 128K 的 request
來源說：Qwen3-32B 原生只到 32K，要到 131,072 得另外開 YaRN；config 的 max_position_embeddings 是 40,960。Qwen3-Next 原生 262,144。　https://huggingface.co/Qwen/Qwen3-32B 、https://huggingface.co/Qwen/Qwen3-Next-80B-A3B-Instruct/raw/main/config.json
為什麼不是我看錯：記憶體的算法對，model card 也說 128K 驗證過；但 #i7 ¶6 列了圖上沒算的事，偏偏漏了這一件，而它正好是這個比較的前提。
讀者會弄錯什麼：直接架 Qwen3-32B 收 128K 的 request，會被長度上限擋下來。
建議改成：#i7 ¶6 的清單加一項：品質、Qwen3-32B 原生只支援 32K（到 128K 要另外開 YaRN）、serving engine 對新架構的支援、上一節的固定記憶體，圖上都沒算，要另外驗證。
把握：中

## 過頭｜#i7 ¶4
頁面寫：所以 context 很短時，它們的優勢不明顯：這一筆固定的比表上算的那一部分還大（Qwen3-Next 要到一千多個 token 才反過來）
來源說：重算：「一千多個」（36 MiB ÷ 24 KiB = 1,536）是 Qwen3-Next 拿固定的一筆和自己的另一筆比，不是和別的 model 比。和 Qwen3-32B 比，36 MiB ÷（256 − 24）KiB ≈ 159 個 token 就打平；1,000 個 token 時 Qwen3-Next 已經只有它的四分之一。和 Llama 3.1 8B 比也只要約 354 個 token。
為什麼不是我看錯：括號裡的數字本身對，但它接在「優勢不明顯」後面當理由，讀起來就是一千多個 token 以下沒有優勢。
讀者會弄錯什麼：流量多半是 1K 左右的短 request 時，以為 Qwen3-Next 省不到記憶體，實際上省四倍。
建議改成：所以 context 只有一兩百個 token 時，它們的優勢不明顯（Qwen3-Next 要約 160 個 token 才和 Qwen3-32B 打平）；context 一長，它就可以不計。
把握：中

## 過頭｜#i8 ¶9（同一個說法還出現在：題庫 k45.3、k45p、x6）
頁面寫：prefill 的運算、KV cache、decode 的步數、API 的帳單都和 token 數成正比。
來源說：和同一頁的 #i4 ¶3、圖3 矛盾：prefill 有一項隨 n² 成長，128K 時佔 55%。重算多 25% token 時的 prefill：8K 多 27%，32K 多 32%，128K 多 42%。
為什麼不是我看錯：prompt 短時「成正比」夠準；這一章的例子（128K 的 context window、Llama 3 對 DeepSeek-V3 差 25%）正好落在不準的那一段。
讀者會弄錯什麼：長 prompt 換 tokenizer 差的那一個 model 時，低估第一個字要多等的時間。
建議改成：Tokenizer 的效率乘在每一本帳上：KV cache、decode 的步數、API 的帳單都和 token 數成正比，prefill 的運算在 prompt 很長時還會長得更快（第 4 章）。
把握：高

## 重開過的來源
https://arxiv.org/html/2512.02556　DeepSeek-V3.2（只有 v1，2025-12-02）：2.1 indexer 的公式、k = 2,048；2.3 indexer 仍是 O(L²)，運算比 MLA 少很多
https://huggingface.co/deepseek-ai/DeepSeek-V3.2/raw/main/config.json　index_head_dim 128、index_n_heads 64、index_topk 2048、kv_lora_rank 512、qk_rope_head_dim 64、61 層
https://huggingface.co/deepseek-ai/DeepSeek-V3.2/raw/main/inference/model.py　Indexer 的 k_cache 每個 token 128 個數，FP8 加 scale
https://vllm.ai/blog/2025-09-29-deepseek-v3-2　656 byte 不含 indexer 的 K cache，那是另一個 buffer；query 對全部 n 個 token 算分數
https://huggingface.co/Qwen/Qwen3-32B/raw/main/config.json　欄位沒變；max_position_embeddings 40960
https://huggingface.co/Qwen/Qwen3-32B/raw/main/README.md　0.6／0.95／20、不要 greedy；原生 32,768，YaRN 到 131,072
https://huggingface.co/openai/gpt-oss-120b/raw/main/config.json　18 sliding、18 full，w = 128，8 KV head × 64
https://huggingface.co/Qwen/Qwen3-Next-80B-A3B-Instruct/raw/main/config.json　48 層、interval 4、2 KV head × 256、linear value head 32
https://huggingface.co/Qwen/Qwen3.5-397B-A17B/raw/main/config.json　三層 linear_attention 配一層 full_attention；mtp_num_hidden_layers 1
https://huggingface.co/zai-org/GLM-5/raw/main/config.json　num_nextn_predict_layers 1；也用 indexer 式的 sparse attention（GLM-4.6 同樣有 MTP）
https://huggingface.co/deepseek-ai/DeepSeek-V4-Pro/raw/main/config.json　num_nextn_predict_layers 1、index_topk 1024、index_head_dim 128
https://huggingface.co/moonshotai/Kimi-Linear-48B-A3B-Instruct/raw/main/config.json　20 層 KDA、7 層 full attention，約 3:1
https://huggingface.co/meta-llama/Meta-Llama-3-70B　context length 8k
https://arxiv.org/html/2407.21783v3　3.17 → 3.94 個字元；論文裡的 Llama 3 指 3.1
https://arxiv.org/html/2503.19786　Gemma 3（只有 v1）：5 local 配 1 global、1,024、128K；官方 config 今天仍要登入（401）
https://arxiv.org/html/2402.01032v2　Repeat After Me：4.2 抄自然語言時最小的 transformer 也贏最大的 GSSM
https://arxiv.org/abs/2412.06464　Gated DeltaNet（v3）：gating 管淡掉、delta rule 管換掉舊值
https://arxiv.org/html/2412.19437　DeepSeek-V3（v2）2.2：MTP module 推論時可丟掉，或拿來做 speculative decoding
https://arxiv.org/abs/2502.05171　v2：3.5B、等同 50B 的運算、sometimes dramatically；6.2 可以共用 KV cache
https://arxiv.org/abs/2502.09992　LLaDA 最新是 v3（2025-10），和 LLaMA3 8B 的比較沒改
https://arxiv.org/html/2512.15745　LLaDA2.0：block diffusion，支援 KV-cache reuse
https://arxiv.org/abs/2505.22618　Fast-dLLM（v3）：替 LLaDA、Dream 加近似的 KV cache
https://arxiv.org/html/2604.14210　只有 v1；ZH/EN 0.923–1.150、解題率差 4.5–9.9 個百分點。正式標題是 Chinese Language Is Not More Efficient…，頁尾來源清單少了 Language
https://arxiv.org/html/2403.02712　Breeze-7B（v2）：29,873 個新 token、約 2 倍壓縮率、約 2 倍速度
https://arxiv.org/html/2404.00862　Bailong（只有 v1）：INNOLUX；efficiency 的定義沒變，1.4 是本文換算的
https://api-docs.deepseek.com/quick_start/token_usage　1 個中文字約 0.6 token
https://qwen.readthedocs.io/en/latest/getting_started/concepts.html　1 個 token 約 1.5–1.8 個中文字、3–4 個英文字元；頁面連的 docs.platform.qianwenai.com 今天對自動讀取回 403，可以改連這一頁
https://platform.claude.com/docs/en/build-with-claude/token-counting.md　Claude 4.7 and later、約多 30%；count_tokens 是估計值
https://platform.claude.com/docs/en/build-with-claude/thinking/reference/configuration.md　sampling 參數依 API 版本與 model 的表
https://platform.claude.com/docs/en/models/opus-5-5/migration-guide　轉到 opus-5-6 的 guide
https://thinkingmachines.ai/blog/defeating-nondeterminism-in-llm-inference/　輸出會隨 batch size 變，原因是 kernel 沒有 batch invariance
https://docs.vllm.ai/en/latest/features/speculative_decoding/mtp/　MTP 是 model 自帶的 speculative decoding，不必另外找 drafter
