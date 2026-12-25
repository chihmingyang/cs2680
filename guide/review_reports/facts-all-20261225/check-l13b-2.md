# l13b-2 查證結果：不是 OK 的（#i5、#i6、#i7）

算例全部用 python 重算過：第 5 章的 22%、4／6.4／9.1／11.6 倍、2.75 倍、7,800 格、三百多分之一；第 6 章的程式碼重跑，四行輸出一字不差；〈查閱〉的每 token KV cache 五列（DeepSeek-V4-Pro 用 30 層 CSA＋31 層 HCA 算出 9.617 KiB，V4.1-Flash 用論文 4.2.1 的設定算出剛好 890 bytes）。架構參數對過 V3、V3.2、V4-Pro、V4-Flash、V4.1-Flash、gpt-oss-120b、Qwen3-Next 的官方 config.json；Llama 3 70B 的官方 repo 要登入，用鏡像對。14 篇論文都看過 arXiv 的版本，頁面用的就是最新版。

l13b-1 建議全頁的「Llama 3 70B」改成「Llama 3.1 70B」（3 只支援 8K 的 context）；下面建議的句子照那一條一起換名字。

審查包漏了一段：頁面在第 6 章與〈查閱〉之間的〈回到開頭〉（`#recap-h`）不在 `packs/l13b.md` 裡。我順手讀了，問題併在下面兩條。用程式比過，28 堂的〈回到開頭〉都沒有進 pack，所以別堂的這一段也還沒有人查。

## 過頭｜#i6 ¶3（同一個說法還出現在：#i5 ¶10、〈回到開頭〉第一點）
頁面寫：「每產生一個 token 只讀 2,048 個 token」的 sparse attention 落在「沒有用」那一欄。（#i5 ¶10：記憶體放不下的問題卻原封不動。〈回到開頭〉：「每產生一個 token 只讀 2,048 個 token」的 model……放得下的 agent 一個也沒有多。）
來源說：說這句話的 model 是 DeepSeek-V3.2，它同時用 MLA。照同頁的程式碼與〈查閱〉，它每個 token 是 83.9 KiB，Llama 3 70B 是 320 KiB，存的只有 1/3.8；100K token 是 8.6 GB 對 32.8 GB。　https://huggingface.co/deepseek-ai/DeepSeek-V3.2/raw/main/config.json 、https://arxiv.org/html/2512.02556 （2.1）
為什麼不是我看錯：表上那一欄寫的是「只有 sparse attention 的 model」，這個前提是對的；但導讀說的是三個 model，〈回到開頭〉也直接寫「的 model」，而那個 model 不是只有 sparse attention。
讀者會弄錯什麼：把 DeepSeek-V3.2 這一類（MLA 加 sparse attention，GLM-5 也是）從容量不夠的候選名單刪掉。
建議改成：
- #i6 ¶3：……「每產生一個 token 只讀 2,048 個 token」靠的是 sparse attention，這一項落在「沒有用」那一欄；說這句話的 DeepSeek-V3.2 存的也比 Llama 3 70B 少（每個 token 84 KiB 對 320 KiB），那是它同時用的 MLA 省的。
- #i5 ¶10：……記憶體放不下的問題，sparse attention 幫不上：每個 token 的 KV 還是全部放在 GPU 上（DeepSeek-V3.2 存的比較少，是第 2 章的 MLA 省的）。
- 〈回到開頭〉：……讀得少、算得也少，其餘的卻照樣存著，這個做法本身不會讓你們多放一個 agent（第 1、5 章）。
把握：高

## 過頭｜#i6 ¶13（同一個漏算還出現在：#i6 ¶3、〈回到開頭〉第二點）
頁面寫：替 agent 選 model 時，每個 token 的 KV cache 只是第一個要比的數字。（接著只講 prefix cache 的 hit rate 與 TTFT。）
來源說：第 1 章自己的式子是（容量 − weights）÷ 一個 request。第 6 章換了 model 之後，weights 一次都沒有提。這一頁的例子多半是大的 MoE：V4.1-Flash 的 weights 約 510 GB，V4-Pro 約 865 GB，2 張 H200 只有 282 GB，連 model 都放不進去。DeepSeek-V2 有 2,360 億個參數，就算用 FP8 也要約 236 GB，剩 46 GB，每個 100K 的 request 是 6.9 GB，只放得下 6 個，和原本的 4 個差不多；「少 93%」沒有變成十幾倍的 agent。　https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash/raw/main/model.safetensors.index.json 、https://recipes.vllm.ai/deepseek-ai/DeepSeek-V4-Pro 、https://huggingface.co/deepseek-ai/DeepSeek-V2/raw/main/model.safetensors.index.json
為什麼不是我看錯：「第一個」暗示後面還有別的，但列出來的兩個都不是 weights，#i6 ¶7 說這個數字沒包含什麼時也沒有列它。
讀者會弄錯什麼：拿每個 token 的 KV cache 直接換算能多服務幾個 agent，換了才發現 weights 把省下的記憶體吃掉，或根本裝不下。
建議改成：本文的判斷是：替 agent 選 model 時，每個 token 的 KV cache 只是第一個要比的數字。第二個是 weights：放得下幾個 request 是（容量 − weights）÷ 一個 request（第 1 章）。DeepSeek-V4.1-Flash 每個 token 不到 1 KiB，weights 卻約 510 GB，例子裡的 2 張 H200 連 model 都放不進去。換了架構之後，prefix cache 的 hit rate……（後面不動）
把握：高（數字）／中（要不要在這裡補）

## 錯｜#i5 ¶12
頁面寫：DeepSeek-V3.2 的 k 就是固定的：context 是 1M 時，每一步只讀其中的 0.2%。
來源說：DeepSeek-V3.2 沒有 1M 的 context。論文 4 節寫它最多支援 128K，config 的 max_position_embeddings 是 163,840。重算：128K（131,072）時是 1.6%，16K 時是 12.5%。　https://arxiv.org/html/2512.02556 、https://huggingface.co/deepseek-ai/DeepSeek-V3.2/raw/main/config.json
為什麼不是我看錯：句子沒有寫「假設」，讀起來是這個 model 會遇到的情況。除法本身沒錯。
讀者會弄錯什麼：以為 V3.2 可以開 1M，也把「固定 k 太少」的程度高估 8 倍。
建議改成：DeepSeek-V3.2 的 k 就是固定的：context 是 16K 時，每一步讀其中的 12.5%；到它的上限 128K 時，只剩 1.6%。
順帶一提：#i5 ¶18「context 有 1M 時，V4-Pro 的 KV cache 是 DeepSeek-V3.2 的 10%」是論文自己的估算，V3.2 那一邊也是推到 1M 算的。數字照論文，不用改；想講清楚可以在括號裡加「論文的估算」。
把握：高

## 過頭｜#i5 ¶13
頁面寫：兩篇論文都報告品質和完整的 attention 差不多，但評估的任務是作者自己挑的。
來源說：NSA 是這樣。DeepSeek-V3.2 的論文 2.2 節除了自己的測試，還引了第三方的結果：Artificial Analysis 的 AA-LCR（V3.2-Exp 比前一版高 4 分）、Fiction.liveBench、ChatbotArena，並且強調題目是之前沒看過的。　https://arxiv.org/html/2512.02556 （2.2）
為什麼不是我看錯：引哪幾個第三方測試仍然是作者選的，但「任務是作者自己挑的」讀起來是沒有獨立驗證，這對 V3.2 不成立。
讀者會弄錯什麼：以為訓練過的 sparse attention 完全沒有獨立的長 context 證據。
建議改成：NSA 和 DeepSeek-V3.2 是連 index 一起訓練的，兩篇論文都報告品質和完整的 attention 差不多；NSA 只有作者自己的評估，DeepSeek-V3.2 另外引了第三方的長 context 測試，也沒有退步。但這些測試不一定像你的工作。本文的判斷是：……（後面不動）
把握：高

## 過頭｜#i5 ¶18
頁面寫：併格是有損的：論文自己的檢索測試裡，context 在 128K 以內時結果穩定，超過之後看得出下降。
來源說：兩件事論文都有，但沒有連在一起。5.3 節只說 MRCR 的表現過了 128K 看得出下降，沒有說是併格造成的，全文也沒有拿掉併格的對照；同一段還說它在 1M 時贏過 Gemini 3.1 Pro、輸給 Claude Opus 4.6。　https://arxiv.org/html/2606.19348
為什麼不是我看錯：冒號把後半句寫成前半句的證據。沒有併格的 model，檢索題也會隨 context 變長而退步。
讀者會弄錯什麼：把長 context 的退步全算在併格頭上，以為換成不併格的 model 就沒有這個問題。
建議改成：併格是有損的，一格裡分不出單獨的 token。論文自己的檢索測試裡，context 在 128K 以內時結果穩定，超過之後看得出下降；論文沒有拆開其中多少是併格造成的。
把握：高

## 過頭｜#i5 表1 列2 ‹算›（同一個數字還出現在：#i7 表1 列12 ‹算›）
頁面寫：V3.2 的 27%
來源說：27% 是「產生一個 token，整個 model 的運算量」，包含 MoE 那一部分。這兩張表的「算」，#i7 ¶1 定義成 attention 的運算量。照兩個 model 的設定粗算，1M 時只看 attention 是約 19%（index 的 FP4 運算折半計的話約 13%），整個 model 是約 26%，和論文的 27% 對得上。　https://arxiv.org/html/2606.19348 （摘要、第 1 節）
為什麼不是我看錯：#i5 ¶18 正文寫的「產生一個 token 的運算量」是對的，只有表格的欄位換了意思。
讀者會弄錯什麼：低估併格對 attention 的效果，也會把這一格和其他列（都是只算 attention）直接比。
建議改成：整個 model 是 V3.2 的 27%（兩張表都改；1M 時）
把握：高（定義不合）／中（19% 是我粗算的，不要寫進頁面）

## 錯｜#i7 表1 列3 ‹算›（主條在 l13b-1 的 #i2 ¶7，一起改）
頁面寫：（DeepSeek-V2 的 MLA）略增
來源說：我另外算了一次，和 l13b-1 的結果一樣：decode 時展開的矩陣先併進 query，每個 head 改對 576 個數打分數、對 512 個數加總，每讀一格是 278,528 FLOP，MHA 是 65,536，4.25 倍。Prefill 整段展開一次、大家共用，是 1.25 倍。　https://arxiv.org/html/2405.04434 （附錄 C）
為什麼不是我看錯：這一欄 #i7 ¶1 定義成 attention 的運算量，4 倍不能叫略增。#i6 表1 列3 的「GQA、MLA：運算量沒有少」仍然成立，不用改。
讀者會弄錯什麼：估 decode 的算力時把 MLA 當成和 MHA 差不多。
建議改成：Decode 約 × 4，prefill 差不多
把握：高

## 過頭｜#i6 ¶4
頁面寫：現成的 model 加一個啟動參數就有……這兩件事換了 model 之後照樣可以疊上去。
來源說：
- FP8：vLLM 的文件把「先用一小批資料估 scale」標成建議做法，只加參數時 scale 是 1.0。vLLM 2026-04 的驗證文章裡，多數 model 幾乎不掉，但用 MLA 的 Kimi-K2.5 沒估 scale 時，每一段長度都略降；gpt-oss 這類有小 window 的 model，建議跳過 sliding window 的層。V4.1-Flash 出廠就用 FP4 存，沒有 FP8 可以再疊。　https://docs.vllm.ai/en/v0.35.0/features/quantization/quantized_kvcache/ 、https://vllm.ai/blog/2026-04-22-fp8-kvcache
- Prefix cache：同一章的 #i6 ¶11 到 ¶13 才說換架構之後能接的位置變少、要重新量，和「照樣」互相矛盾。
為什麼不是我看錯：Quantization 那一堂（l14 #i6 ¶4）有寫 scale 要另外估，這一頁把這個前提省掉了。
讀者會弄錯什麼：加了參數就上線，沒有量品質；換 model 時以為 FP8 的兩倍和原本的 hit rate 都還在。
建議改成：……現成的 model 加一個啟動參數就能試，同樣的記憶體放得下兩倍的 token；上線前先拿自己的任務量品質，掉了就照文件先估 scale（Quantization〈FP8 KV cache〉）。……換了 model 之後這兩件事要重新確認：有的 model 出廠就用 FP8 或 FP4 存，不能再省一次；prefix cache 能接的位置也可能變少（這一章最後一節）。
把握：中高

## 錯｜#i6 code1 說明（同一個問題還出現在：#i6 code1 內容、#i6 ¶6）
頁面寫：欄位值依各 model 官方的 config.json。（#i6 ¶6：有了這些欄位，每個 token 的 KV cache 可以自己算，不必等別人量。）
來源說：把真的 config.json 餵進這個函式，結果是：
- Llama 3 70B：`KeyError: 'head_dim'`。3 和 3.1 的 config 都沒有這個欄位，128 是 hidden_size 8,192 ÷ 64 個 head 算出來的（Mistral 7B、Qwen2.5 也沒有）。
- Qwen3.5-35B-A3B：config 同時有 layer_types 和 full_attention_interval，函式除了兩次 4，印出 4.0 KiB，實際是 20 KiB。
- DeepSeek-V4-Pro：印出 122 KiB，實際是 9.6 KiB；它的併格寫在 compress_ratios，函式不認得。
- Kimi Linear（第 4 章的主角）：印出 30.4 KiB，實際是 7.9 KiB；混用的比例寫在 linear_attn_config。
- Gemma 3 27B：印出 496 KiB，實際是 80 KiB；比例寫在 sliding_window_pattern。
　https://huggingface.co/NousResearch/Meta-Llama-3-70B/raw/main/config.json （官方 repo 要登入，用鏡像）、https://huggingface.co/Qwen/Qwen3.5-35B-A3B/raw/main/config.json 、https://huggingface.co/deepseek-ai/DeepSeek-V4-Pro/raw/main/config.json 、https://huggingface.co/moonshotai/Kimi-Linear-48B-A3B-Instruct/raw/main/config.json 、https://huggingface.co/unsloth/gemma-3-27b-it/raw/main/config.json
為什麼不是我看錯：四個例子重跑都對。錯在函式遇到不認得的欄位時不會停，照樣印一個看起來合理的數字，而這一節正是教讀者拿它去算別的 model。
讀者會弄錯什麼：拿去算 2026 年的新 model，得到差 4 到 13 倍的數字，方向還不一定。
建議改成（我跑過：四個例子的輸出不變，Qwen3.5 印 20.0，V4-Pro、Kimi Linear、Gemma 3 會停下來）：
- 函式開頭加兩行：
```
    unknown = {"compress_ratios", "linear_attn_config", "sliding_window_pattern"} & cfg.keys()
    if unknown: raise ValueError(f"這個函式沒算到：{unknown}")
```
- `if "full_attention_interval" in cfg:` 改成 `elif "full_attention_interval" in cfg:`
- `return` 前加 `head_dim = cfg.get("head_dim") or cfg["hidden_size"] // cfg["num_attention_heads"]`，最後一行的 `cfg["head_dim"]` 改成 `head_dim`
- 說明：欄位值依各 model 官方的 config.json（Llama 3 沒有 head_dim，128 是 8,192 ÷ 64 算的），2026-12 查詢
- #i6 ¶6：……下面這段 Python 把這一堂的幾條式子寫成一個函式。它只認得上面這張表的欄位；新的 model 常用別的欄位名，圖文 model 還會把這些欄位包在 text_config 裡，要先看懂再算：
把握：高

## 過頭｜#i6 表2 列3 ‹有這個欄位代表›
頁面寫：（sliding_window、layer_types）Sliding window 的 W，以及哪幾層是 local。
來源說：有這個欄位不代表有開。Qwen2.5-72B-Instruct 的 config 有 `sliding_window: 131072`，同時有 `use_sliding_window: false`，每一層都是完整的 attention；Qwen3-32B 也留著這兩個欄位，值是 null 和 false。　https://huggingface.co/Qwen/Qwen2.5-72B-Instruct/raw/main/config.json 、https://huggingface.co/Qwen/Qwen3-32B/raw/main/config.json
為什麼不是我看錯：欄名就是「有這個欄位代表」，而 Qwen2.5 是自架很常見的 model。
讀者會弄錯什麼：以為 Qwen2.5 的 KV cache 會封頂，少估容量。
建議改成：Sliding window 的 W，以及哪幾層是 local。同時有 use_sliding_window: false 的話是沒有開。
把握：高

## 過期｜#i6 ¶9
頁面寫：文件自己寫這個功能還在早期：目前一個 model 只處理兩種類型，其中一種必須是完整的 attention。
來源說：文件今天還是這樣寫，但它開頭註明是照一個舊 commit 寫的。同一版（v0.35.0）的程式已經不是這樣：`HybridKVCacheCoordinator` 用迴圈逐一檢查每一種 attention，直到大家都接受同一個長度，只要求至少有一組能做 prefix cache，也處理了沒有完整 attention 的情況。DeepSeek-V4 在 v0.35.0 的支援清單上。另外，文件的這個限制講的是 prefix cache，關掉 prefix cache 時種類數本來就不限。　https://raw.githubusercontent.com/vllm-project/vllm/v0.35.0/vllm/v1/core/kv_cache_coordinator.py 、https://docs.vllm.ai/en/v0.35.0/design/hybrid_kv_cache_manager/ 、https://docs.vllm.ai/en/v0.35.0/models/supported_models/
為什麼不是我看錯：頁面忠實轉述了文件，錯在文件沒跟上程式。v0.35.0 是 PyPI 上今天的最新版，不是還沒發布的 main。
讀者會弄錯什麼：以為混三種層的 model 在 vLLM 上跑不了或開不了 prefix cache，直接排除。
建議改成：以 vLLM 為例（v0.35.0）：它把 model 的層依類型分組，各組用自己的規則配 block，全部共用同一個 block pool。它的設計文件還寫一個 model 只支援兩種類型，程式已經放寬；所以要看支援清單，不要只看設計文件。DeepSeek-V4 的層不只兩種，vLLM 在它發表時加了專用的支援，啟動時要多給幾個參數：
把握：高（讀的是程式碼，沒有實際跑）

## 過期｜#i6 code2 內容（與 #i6 code2 說明一起改）
頁面寫：--attention_config.use_fp4_indexer_cache=True ← sparse attention 的 index 用 4 bit 存
來源說：這個參數在 v0.28 標成 deprecated，v0.30 拿掉，今天的 v0.35.0 沒有了；換成 `indexer_kv_dtype`，值是 `mxfp4`。`--kv-cache-dtype fp8`、`--block-size 256` 還在用。專用的 image `deepseekv4-cu130` 還抓得到，但停在 2026-04-24；官方 recipe 現在直接用一般版本的 `vllm serve`（0.20.0 以上），預設的 model 是 8 月的正式版 DeepSeek-V4-Pro-0813。　https://raw.githubusercontent.com/vllm-project/vllm/v0.28.0/vllm/config/attention.py 、https://raw.githubusercontent.com/vllm-project/vllm/v0.35.0/vllm/config/attention.py 、https://recipes.vllm.ai/deepseek-ai/DeepSeek-V4-Pro
為什麼不是我看錯：說明有寫日期，照抄整段（舊 image 配舊參數）應該還能跑；但讀者多半已經裝了新版的 vLLM，只會抄參數。
讀者會弄錯什麼：在現在的 vLLM 上加這個參數，那個欄位已經不存在；或為了它去用八個月前的 image。
建議改成（參數照官方 recipe 給 GB200／GB300 的那一組）：
```
$ vllm serve deepseek-ai/DeepSeek-V4-Pro ... \
    --kv-cache-dtype fp8 \
      ← KV cache 用 FP8 存
    --block-size 256 \
      ← 一個 block 對應 256 個 token 的位置：
        4 個併一格的層放 64 格，128 個併一格的層放 2 格
    --attention-config '{"backend":"FLASHINFER_MLA_SPARSE_DSV4","use_prefill_query_quantization":true,"indexer_kv_dtype":"mxfp4"}'
      ← sparse attention 的 index 用 4 bit 存（要 GPU 的 kernel 支援；不寫就是 FP8）
```
說明改成：vLLM 跑 DeepSeek-V4 的啟動參數（節錄自 vLLM 的官方 recipe，2026-12 查，其餘參數省略；本文沒有實際跑過，註解是本文加的）
把握：高（參數拿掉）／中（新寫法沒有實際跑過）

## 重開過的來源
https://huggingface.co/deepseek-ai/DeepSeek-V3.2/raw/main/config.json　61 層、512／64／128、top-k 2048、max_position_embeddings 163,840
https://huggingface.co/deepseek-ai/DeepSeek-V4-Pro/raw/main/config.json　61 層、compress_ratios（30 層 4、31 層 128，最前面兩層都是 128，最後一個 0 是 MTP）、top-k 1024、sliding_window 128
https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash/raw/main/config.json　43 層，最前面兩層只有 sliding window；top-k 512
https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash/raw/main/config.json　40 層；第 2、8、14、20 層各算一份 global KV；前半 2 個併一格，後半不併
https://huggingface.co/deepseek-ai/DeepSeek-V3/raw/main/config.json　61 層、512／64
https://huggingface.co/openai/gpt-oss-120b/raw/main/config.json　36 層一層一層交替、8 個 KV head、head_dim 64、window 128
https://huggingface.co/Qwen/Qwen3-Next-80B-A3B-Instruct/raw/main/config.json　48 層、2 個 KV head、head_dim 256、interval 4
https://arxiv.org/html/2512.02556　只有 v1；最多 128K；2.2 引第三方評估；2.3 indexer 仍是 O(L²)
https://arxiv.org/html/2606.19348　只有 v1；10%、27%（整個 model、FP8 等效 FLOPs、估算）；3.5.1 說違反 PagedAttention 的前提；KV 的 RoPE 那 64 個數仍用 BF16
https://arxiv.org/html/2609.19969　只有 v1；890 bytes＝（512 個數的 FP4 加 scale 288 bytes＋index 68 bytes）× 2.5；最近 128 個 token 的 KV 用 FP8、另計
https://arxiv.org/html/2504.17768v3　v3（2026-06-22）是最新版；9 個 model、6 種做法、9 種任務；128K 只測了其中兩種做法
https://arxiv.org/html/2502.11089　v2；Table 4 逐格對過；d 16、16 段含 1 個開頭與 2 個最近的
https://arxiv.org/html/2502.13189　只有 v1；1M prefill 快 6.5 倍、評估只在 prefill 用
https://arxiv.org/html/2510.26692 、https://arxiv.org/html/2405.05254 、https://arxiv.org/html/2405.12981 、https://arxiv.org/html/2312.00752 、https://arxiv.org/abs/2305.13245 、https://arxiv.org/abs/1911.02150　〈查閱〉各列對過，沒有新版本
https://vllm.ai/blog/2026-04-24-deepseek-v4　9.62 GiB、83.9 GiB、256／64／2；五種 cache 併成三種 page size
https://vllm.ai/blog/2026-10-07-deepseek-v41-flash　第 20 層算、21–39 層重用；SWA KV 是 40 層各 128 個、FP8
https://vllm.ai/blog/2026-04-22-fp8-kvcache　FP8 KV cache 的品質驗證與例外
https://docs.vllm.ai/en/v0.35.0/design/hybrid_kv_cache_manager/　還寫只支援兩種類型；window 命中要最後 W−1 個；Mamba 的 state 存在 block 邊界
https://raw.githubusercontent.com/vllm-project/vllm/v0.35.0/vllm/v1/core/kv_cache_coordinator.py　程式已支援多種類型
https://raw.githubusercontent.com/vllm-project/vllm/v0.35.0/vllm/config/attention.py　indexer_kv_dtype 取代 use_fp4_indexer_cache（v0.28 deprecated、v0.30 拿掉）
https://recipes.vllm.ai/deepseek-ai/DeepSeek-V4-Pro　現在的啟動指令；0813 正式版；weights 約 865 GB
https://pytorch.org/blog/hybrid-models-as-first-class-citizens-in-vllm/　Nemotron Nano 2、Granite 4.0 是 hybrid
