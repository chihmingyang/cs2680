# l13-1：Speculative Decoding　#top、#tldr、#i1–#i5

第 1–4 章的算式、第 3 章的機率、圖上的倍數全部用 python 重算過，都對得上。問題集中在第 4 章的一張圖、第 5 章的產品現況與「實際收益」那張表。

## 錯｜#i4 圖2 內容（圖上的字與 aria-label 各一處）
頁面寫：T5-large 猜 1 個 token 的成本約是 T5-small 的 10 倍
來源說：同一篇論文的附錄 A.3、Table 4 用 profiler 量了每個 drafter 的 c：T5-small 0.02、T5-base 0.04、T5-large 0.11。重算 0.11 ÷ 0.02 = 5.5 倍。10 倍是參數量的比（800M ÷ 77M = 10.4），不是時間。　https://arxiv.org/html/2211.17192
為什麼不是我看錯：頁面自己把 c 定義成時間的比（#i4 表1 列3），論文的 Definition 3.7 也是；課程筆記那句「約 10×」沒有註明是參數量。
讀者會弄錯什麼：以為 c 跟參數量等比例漲，拿參數量去估 c，會把大一點的 drafter 估得太貴。
建議改成：圖上「約是 T5-small 的 5.5 倍」；aria-label 改「T5-large 猜 1 個 token 的時間約是 T5-small 的 5.5 倍（c 是 0.11 對 0.02）」；圖說「表 2」後面補「，c 取自表 4」
把握：高

## 錯｜#i4 ¶9
頁面寫：speculative decoding 最早的論文（Leviathan 等，2022）
來源說：Leviathan 等的 v1 是 2022-11-30。Xia 等的 SpecDec（arXiv 2203.16487）v1 是 2022-03-30，用獨立的 drafter 加 verify，同年 9 月的 v5 改用 Speculative Decoding 這個名字，頁面註明是第一次公開用它。更早還有 Stern 等 2018 的 Blockwise Parallel Decoding（先平行猜、再退回驗過的最長一段），就列在本頁的原文出處。　https://arxiv.org/abs/2203.16487 、https://arxiv.org/abs/1811.03115
為什麼不是我看錯：Leviathan 等是最早提出「sampling 時分佈不變」那條規則的論文之一，這樣說才對；#i3 註 n-rs ¶3 的說法沒有問題。
讀者會弄錯什麼：引用時把首創算錯人，也和本頁自己列的 2018 年那篇矛盾。
建議改成：「提出 exact 規則的論文（Leviathan 等，2022）量過」
把握：高

## 錯｜#i5 表2 列2 ‹第二份 weights 與 KV cache›、#i5 表2 列3 ‹第二份 weights 與 KV cache›
頁面寫：（重用 target 的 hidden state）不用，只多一層左右的 weights；（Block drafter）同上
來源說：
- Draft head 有自己的 KV cache。Meta 的論文 3.4 節有一段專講怎麼讓 draft model 的 KV cache 和 target 對齊；vLLM 文件也寫 MTP 要維護 drafter 的 KV。　https://arxiv.org/html/2508.08192 、https://docs.vllm.ai/en/latest/features/speculative_decoding/
- DFlash 不是一層：論文用 5 層，Qwen3 Coder 用 8 層；target 的 feature 存進 draft model 每一層的 KV cache，跨輪重用。vLLM 還有一個專門省 DFlash drafter 記憶體的選項。　https://arxiv.org/html/2602.06036
為什麼不是我看錯：「不用第二份完整的 model」是對的，錯在 KV cache 也寫成不用，以及 block drafter 的大小寫成和一層的 draft head 相同。論文說 KV injection 多出來的「參數」很少，講的是投影矩陣，不是 KV cache。
讀者會弄錯什麼：估 GPU 記憶體時漏掉 drafter 的 KV cache。對 36 層的 target，5 層的 drafter 約多一成四（5 ÷ 36，假設每層一樣大），batch 大、context 長時不小。
建議改成：列2「不用完整的一份，只多一層左右的 weights 和那一層的 KV cache」；列3「不用完整的一份，但比 draft head 大：DFlash 是 5 到 8 層，每層有自己的 KV cache」
把握：高

## 錯｜#i5 表1 列1 ‹條件›
頁面寫：論文沒有寫 batch 大小
來源說：同一篇第 1 節列貢獻時，把「比 EAGLE-2 快 1.4 倍」寫明是 batch size 1，這個 1.4 倍就是 Table 1 那組比較的結論。附錄 A 寫基準（vanilla）與各方法都跑在 Hugging Face Transformers 上。　https://arxiv.org/html/2503.01840
為什麼不是我看錯：Table 1 的表頭確實沒寫 batch，所以以前查的人這樣記；batch 寫在引言。
讀者會弄錯什麼：不知道 6.5 倍是單一 request、而且基準是沒有為 serving 最佳化的程式，拿去和下一列的 SGLang 直接比。
建議改成：「論文的 benchmark，各 model 與任務裡的最高值（HumanEval 這組題、temperature 0、batch 1，和 Hugging Face Transformers 比）」
把握：中高（batch 1 是由引言那一句對回 Table 1）

## 過頭｜#i5 ¶11（同一個說法還出現在：#i7 ¶6「有一大部分來自 batch」，歸 l13-2）
頁面寫：大 batch 與 production 的報告低得多（原因在第 7 章）
來源說：EAGLE-3 論文自己的數字：Llama 3.1 8B、MT-bench，在 Transformers 上是 4.40 倍（Table 1）；換到 SGLang、同樣 batch 1，是 158.34 → 373.25 tok/s，只有 2.36 倍（Table 4）；batch 64 是 1.38 倍（Table 3）。從 4.40 掉到 2.36 時 batch 沒有變。Baseten 的文章也寫論文的 4–6 倍有一部分來自 serving framework 的差別。　https://arxiv.org/html/2503.01840 、https://www.baseten.co/blog/how-to-train-custom-eagle-3-heads-for-speculative-decoding/
為什麼不是我看錯：batch 確實是原因之一（2.36 → 1.38），但第 7 章只講 batch、context、MoE，沒有講基準不同。Table 4 沒寫 draft 的設定，所以 4.40 和 2.36 的差不能全算給 framework。
讀者會弄錯什麼：以為自己 batch 小就拿得到五、六倍；在 SGLang 這種 engine 上，batch 1 也只有兩倍多。
建議改成：「大 batch 與 production 的報告低得多。原因有兩個：batch 大（第 7 章）；論文的基準是沒有為 serving 最佳化的程式，同一個 8B model 換到 SGLang 上，batch 1 就只有約 2.4 倍」
把握：高

## 過頭｜#i5 表1 列3 ‹條件›
頁面寫：Llama 4 Maverick 的 production serving，用 EAGLE 類的 draft head，大 batch
來源說：摘要裡 Maverick 那一句是 batch 1、8 張 H100、每個 token 約 4 ms；「大 batch 1.4 到 2.0 倍」是下一句，說的是整個 Llama 系列的 EAGLE 類 speculative decoding（Figure 26 畫了 3.1 8B、3.1 70B、Scout、Maverick 四個）。　https://arxiv.org/html/2508.08192
為什麼不是我看錯：全文搜尋 1.4、2.0 只有摘要與引言兩處，都沒有限定 Maverick。
讀者會弄錯什麼：把 1.4–2.0 當成一個 400B 的 MoE 的數字。順帶給 l13-2：3.5 節寫 Llama 3.1 8B 在大 batch 時的 speedup 反而比小 batch 高，Maverick 才是隨 batch 下降，所以「batch 越大越不划算」也不是每個 model 都看得到。
建議改成：「Llama 系列（8B 到 Llama 4 Maverick）的 production serving，用 EAGLE 類的 draft head，大 batch」
把握：高

## 查不到｜#i5 表1 列4 ‹條件›
頁面寫：這是它替客戶的 model 訓練 EAGLE-3 head 的經驗
來源說：文章沒有提到替客戶訓練。它寫的是：在 production 上通常看到 1.5–2.5 倍的 latency 改善；例子的 target 是 Qwen3-4B；評估那一節限定在 memory-bound 的 workload；適用時機寫的是在意 latency、batch 不大的情況。　https://www.baseten.co/blog/how-to-train-custom-eagle-3-heads-for-speculative-decoding/
為什麼不是我看錯：全文搜尋 customer，只出現在網站選單。
讀者會弄錯什麼：這一列排在「大 batch 與 production 低得多」下面，會當成大 batch 的數字；它其實是 batch 不大時的數字。
建議改成：「Baseten 是做 inference 與訓練平台的公司；這是它在 production 上用 EAGLE-3 head 通常看到的 latency 改善，workload 是 memory-bound 的」
把握：高

## 過期｜#i5 ¶15、#i5 圖3 內容（第四列）、#i5 表2 列4 ‹Draft k 個要跑幾次›
頁面寫：比對在 CPU 上做，c 約等於 0；不跑 model，CPU 查表；0 次，在 CPU 上查表
來源說：vLLM 現在的 suffix decoding（就是 #i5 code1 的第 3 段）在 GPU 上比對，以前 request 的輸出也存在 GPU（預設 100 萬個 token）；n-gram 也多了一個 GPU 版 ngram_gpu。latest 與 stable 兩版文件都是這樣。　https://docs.vllm.ai/en/latest/features/speculative_decoding/suffix/ 、https://docs.vllm.ai/en/stable/features/speculative_decoding/suffix/
為什麼不是我看錯：論文與早期的實作在 CPU 上；「不跑 model、c 約 0」仍然成立，過期的只有「在 CPU 上」。
讀者會弄錯什麼：以為開了 retrieval 完全不碰 GPU。影響不大，但和下一條同一個來源，可以一起改。
建議改成：¶15「比對只是查表，不跑 model（有的 engine 在 CPU 上做，vLLM 的 suffix decoding 在 GPU 上做），c 約等於 0」；圖3「不跑 model：查表，約 0」；表2「0 次，只查表」
把握：高

## 過頭｜#i5 ¶16、#i5 表3 列1 ‹理由›、#i5 code1 內容（第 3 段）（同一個說法還出現在：#i8 表1 列3「沒比對到就是 k = 0」，歸 l13-2）
頁面寫：沒有比對到就不 draft，照常 decode；不用訓練、不佔 GPU，沒比對到也不虧；# 3. Suffix decoding：…（其餘參數用預設值）
來源說：vLLM 的 suffix decoding 每輪固定送 num_speculative_tokens 個 draft，沒對到的位置拿最後一個 token 補滿；預設每一格都要驗。文件提醒：不開 adaptive verification 時，concurrency 高會比不開 speculation 還慢。要另外設 enable_adaptive_verification: true（預設關，需要 full CUDA graphs）。　https://docs.vllm.ai/en/latest/features/speculative_decoding/suffix/ 、https://docs.vllm.ai/en/latest/features/speculative_decoding/adaptive_verification/
為什麼不是我看錯：Hugging Face Transformers 的 prompt lookup 是沒對到就照常 decode，SuffixDecoding 論文也會少猜，所以這句話對做法本身成立；但頁面緊接著給的 vLLM 指令不是這樣跑。vLLM 的總覽頁另有一句說 n-gram、suffix 不會增加尖峰的工作量，和 suffix 專頁矛盾，這裡以專頁（2026-11-07）為準。
讀者會弄錯什麼：照第 3 段指令開在滿載的機器上，以為沒對到就沒有成本；實際上每個 request 每輪都多驗 8 格，正好是第 7 章說會變慢的情況。
建議改成：¶16「沒有比對到時，多數做法就不 draft，照常 decode；vLLM 的 suffix decoding 例外，預設仍補滿 k 個送去驗」；表3 理由「不用訓練、不必多載 model；滿載時先確認 engine 沒比對到就不驗」；code1 第 3 段加 `"enable_adaptive_verification": true`，註解寫「只驗值得驗的位置；不加的話每輪 8 個全驗，滿載時會變慢」
把握：高

## 過期｜#i5 ¶20（同一個說法還出現在：#i9 表1 列14）
頁面寫：OpenAI 的 API 有一個同樣用途的參數，叫 Predicted Outputs
來源說：文件現在寫，還支援這個參數的只剩 gpt-4o、gpt-4o-mini、gpt-4.1、gpt-4.1-mini，四個都已 deprecated，2027-01-14 停用；範例只給既有的整合看，新的應用請改看 latency optimization。　https://developers.openai.com/api/docs/guides/predicted-outputs
為什麼不是我看錯：參數今天還能用，計費那句（被拒的照 output token 計）也仍在文件上；但離停用只剩三週。
讀者會弄錯什麼：現在去接這個參數，三週後就壞；新的 model 也不支援。
建議改成：「OpenAI 的 API 有過一個同樣用途的參數，叫 Predicted Outputs，猜錯的部分照 output token 計費；支援它的只剩 gpt-4o、gpt-4.1 這幾個舊 model，2027-01-14 停用」
把握：高

## 過頭｜#i5 ¶2
頁面寫：兩個 model 的 tokenizer（把文字切成 token 的程式）要相同，否則 token 對不上
來源說：Hugging Face Transformers 的 universal assisted decoding 支援兩個 model 用不同的 tokenizer：把候選的 token 轉回文字、重新切一次再對齊。　https://huggingface.co/docs/transformers/main/en/assisted_decoding
為什麼不是我看錯：同一頁也寫一般做法最好用同一個 tokenizer；vLLM 的 draft_model 頁沒有提到支援不同的 tokenizer。所以當成一般情況沒錯，寫成必要條件就過頭。
讀者會弄錯什麼：target 沒有同家族的小 model 時，以為這條路不能走。
建議改成：「兩個 model 的 tokenizer（把文字切成 token 的程式）通常要相同，否則 token 要重新轉換才對得上」
把握：中

## 重開過的來源
- https://arxiv.org/html/2211.17192 　v2（2023-05-18）最新；Table 2 的 α、γ、speedup 全對；Table 4 的 c 是 0.02／0.04／0.11；A.1 是分佈不變的證明；4.2 寫分佈越尖 α 越高
- https://arxiv.org/html/2302.01318 　只有 v1；accept 規則、Theorem 1、被拒就 resample
- https://arxiv.org/abs/2203.16487 　Xia 等 SpecDec，v1 2022-03-30，v5（2022-09）改名 Speculative Decoding
- https://arxiv.org/abs/1811.03115 　Stern 等 2018，Blockwise Parallel Decoding
- https://arxiv.org/html/2503.01840 　EAGLE-3，v3 最新；6.47x 是 Vicuna 13B；SGLang batch 1 是 2.36 倍、batch 2 是 1.81、batch 64 是 1.38；基準是 Hugging Face Transformers
- https://arxiv.org/html/2401.15077 　EAGLE，v3；feature 是 LM head 前的那一層
- https://arxiv.org/html/2508.08192 　Meta，只有 v1；1.4–2.0 是 Llama 系列的大 batch；8B 在大 batch 的 speedup 比小 batch 高
- https://www.baseten.co/blog/how-to-train-custom-eagle-3-heads-for-speculative-decoding/ 　production 通常 1.5–2.5x latency；target 例子 Qwen3-4B；沒有提到客戶的 model
- https://arxiv.org/html/2602.06036 　DFlash，v2（2026-05-28，ICML 2026）；5 層（Qwen3 Coder 8 層）、block 16（LLaMA 3.1 是 10）；每層有 KV cache
- https://arxiv.org/html/2607.05147 　DSpark，只有 v1；平行的 backbone 加序列 head、依負載定驗證長度
- https://arxiv.org/abs/2411.04975 　SuffixDecoding，v3；最高 5.3x，可能被收下時猜長、不然猜短
- https://docs.vllm.ai/en/latest/features/speculative_decoding/ 　頁尾 2026-12-12；三段設定的 key 都對；lossless 那節沒變；另有 dspark、ngram_gpu
- https://docs.vllm.ai/en/latest/features/speculative_decoding/suffix/ 　2026-11-07；在 GPU 上跑、固定補滿 k 個、預設全驗
- https://docs.vllm.ai/en/latest/features/speculative_decoding/adaptive_verification/ 　2026-12-22；預設關；另有 draft_early_exit，EAGLE、MTP 可以整批提早停止 draft（#i7 ¶8 的「省不到 draft」要一起看，歸 l13-2）
- https://docs.vllm.ai/en/latest/features/speculative_decoding/draft_model/ 、…/n_gram/ 、…/mtp/ 　範例與頁面一致；MTP 不必另給 draft model
- https://cursor.com/blog/instant-apply 、https://fireworks.ai/customers/cursor-fast-apply-speculative-decoding.md 　13x 是對一般的 Llama-3-70b inference；用決定性的演算法猜 draft
- https://developers.openai.com/api/docs/guides/predicted-outputs 　只剩四個舊 model 支援，2027-01-14 停用；被拒的 token 照計費
- https://huggingface.co/docs/transformers/main/en/assisted_decoding 　prompt lookup 沒對到就照常 decode；universal assisted decoding 支援不同 tokenizer
