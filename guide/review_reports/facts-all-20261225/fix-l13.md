# l13 修正紀錄（2026-12-25）

兩份共 20 條（l13-1 十一條、l13-2 九條；Predicted Outputs 兩份各一條，一起改），全部改。每條都重開原始來源，倍數與算例用 python 重算過。這一頁沒有題庫。

| 定位 | 改／不改 | 改成什麼（或為什麼不改） | 覆核看了哪個網址 |
|---|---|---|---|
| #i4 圖2（圖、aria、圖說） | 改 | 「成本約 10 倍」→「時間約 5.5 倍」（c 是 0.11 對 0.02；10 倍是參數量的比）；圖說補「取自表 4」 | https://arxiv.org/html/2211.17192 |
| #i4 ¶9 | 改 | 「最早的論文」→「較早的一篇論文」；順手把 #i9 表1 列1 的「起點」「各自提出 draft、verify」也改掉 | https://arxiv.org/abs/2203.16487 、https://arxiv.org/abs/1811.03115 |
| #i5 表2 列2、列3 | 改 | 不用完整的一份，但 draft head 有那一層的 KV cache；block drafter 是 5 到 8 層，每層有自己的 KV cache。列3 最後一格的「同上」改成「和 draft head 一樣」 | https://arxiv.org/html/2508.08192 、https://arxiv.org/html/2602.06036 、https://docs.vllm.ai/en/latest/features/speculative_decoding/ |
| #i5 表1 列1 | 改 | 寫明 batch 1、和 Hugging Face Transformers 比；batch 1 是由引言那句對回 Table 1，記在來源 | https://arxiv.org/html/2503.01840 |
| #i5 ¶11、表1 列2（連 #i7 ¶6） | 改 | 差距有兩個原因：batch 大、論文比的程式沒有為 serving 最佳化。數字放表：同一個 8B、同一組題，4.4 倍（Transformers、batch 1）→ 2.4 倍（SGLang、batch 1）→ 1.38 倍（batch 64） | 同上；https://www.baseten.co/blog/how-to-train-custom-eagle-3-heads-for-speculative-decoding/ |
| #i5 表1 列3 | 改 | Maverick → Llama 系列（3.1 8B 到 4 Maverick） | https://arxiv.org/html/2508.08192 |
| #i5 表1 列4 | 改 | 拿掉「替客戶」；改成 production 上通常看到的 latency 改善，memory-bound、batch 不大 | Baseten 同上 |
| #i5 ¶15、圖3、表2 列4 | 改 | 拿掉「CPU」，只寫查表；vLLM 現在在 GPU 上比對，寫進來源不進正文 | https://docs.vllm.ai/en/latest/features/speculative_decoding/suffix/ （latest、stable 都看） |
| #i5 ¶16、表3 列1、code1、#i8 表1 列3 依據 | 改 | 有的 engine 沒比對到仍湊滿 k 個送去驗；vLLM 第 3 段加 enable_adaptive_verification；表的理由改成「先確認 engine 沒比對到就不驗」 | https://docs.vllm.ai/en/latest/features/speculative_decoding/suffix/ 、https://docs.vllm.ai/en/latest/features/speculative_decoding/adaptive_verification/ 、https://huggingface.co/docs/transformers/main/en/assisted_decoding |
| #i5 ¶20、#i9 表1 列14 | 改 | 只剩 gpt-4o、gpt-4.1 這幾個舊 model 支援，2027-01-14 停用 | https://developers.openai.com/api/docs/guides/predicted-outputs |
| #i5 ¶2 | 改 | tokenizer「要相同」→「通常要相同，否則要多一步轉換」；紅字縮到前半句（太長會被檢查擋） | https://huggingface.co/docs/transformers/main/en/assisted_decoding |
| #i7 ¶5 | 改 | 8 個 request 2.09 倍（README，0.1.1）；256 個一起跑 0.74 倍（support-matrix，同一版、同一種硬體）。沒用 64 個 1.39 倍，因為那組最多跑 32 個、其餘排隊。補：後來的高負載設定會整批改回一般 decode | https://raw.githubusercontent.com/eagle-hq/EAGLE-4/HEAD/README.md 、…/docs/support-matrix.md 、…/docs/quickstart-sglang.md |
| #i7 ¶8 | 改 | SGLang、TensorRT-LLM 換 k 只限 chain；vLLM 要省 draft 得另外開 draft_early_exit（EAGLE、MTP） | https://docs.sglang.io/advanced_features/adaptive_speculative_decoding.html 、sglang main 的 adaptive_spec_params.py 、https://nvidia.github.io/TensorRT-LLM/features/speculative-decoding.html 、https://docs.vllm.ai/en/latest/features/speculative_decoding/adaptive_verification/ |
| #i6 ¶7 | 改 | 三個參數啟動時就固定，不會跟著 batch 變 | 同上 |
| #i6 code1 | 改 | sglang serve；num-draft-tokens 是 m + 1（含上一輪收下的 1 個） | https://docs.sglang.io/docs/advanced_features/speculative_decoding 、sglang main 的 launch_server.py、eagle_utils.py |
| #i7 ¶11 | 改 | 補「batch 大」這個前提（重算：batch 1、32K 時 c ≈ 0.79；batch 16 時 0.20） | https://arxiv.org/html/2408.11049v5 |
| #i8 表1 列2 | 改 | 尖峰 batch 64 上下設 k = 2；到 256 連 k = 2 也慢（重算 0.74 倍，147 打平），尖峰要關 | 重算 |
| #i8 表1 列3 Workload | 改 | 補「batch 大到過了 ridge point」 | https://docs.vllm.ai/en/latest/features/speculative_decoding/ ；重算 |
| #i9 表3 列2 | 改 | 近義的字 → 產生圖片的 model 裡兩個圖塊幾乎一樣的 token | https://arxiv.org/abs/2410.03355 |

順路改的：#i7 ¶9 的 context 到 32K，照名字統一的決定把 Llama 3 8B 寫成 Llama 3.1 8B（數字不動；這一頁其他的 Llama 3 8B 沒有用到超過 8K 的 context，不改）。

第 5 章整章重讀過：draft head 與 block drafter 有自己的 KV cache，但只有一層或幾層，仍比完整的小 model 省，「由貴到便宜」、選法表的結論都還成立。圖3 第一列的代價指完整的第二份，不改。

#i4 圖2、#i5 圖3、#i5 兩張表、兩段 code 都截圖看過，沒有疊字或超出框。

## 改到的單位

#i4 ¶9
#i4 圖2 說明
#i4 圖2 內容
#i5 ¶2
#i5 ¶11
#i5 表1 列1 ‹條件›
#i5 表1 列1 ‹Speedup›
#i5 表1 列2 ‹誰量的›
#i5 表1 列2 ‹條件›
#i5 表1 列3 ‹條件›
#i5 表1 列4 ‹條件›
#i5 ¶15
#i5 ¶16
#i5 ¶20
#i5 圖3 內容
#i5 表2 列2 ‹第二份 weights 與 KV cache›
#i5 表2 列3 ‹第二份 weights 與 KV cache›
#i5 表2 列3 ‹α 靠什麼›
#i5 表2 列4 ‹Draft k 個要跑幾次›
#i5 表3 列1 ‹理由›
#i5 code1 內容
#i6 ¶7
#i6 code1 內容
#i7 ¶5
#i7 ¶6
#i7 ¶8
#i7 ¶9
#i7 ¶11
#i8 表1 列2 ‹判斷›
#i8 表1 列3 ‹Workload›
#i8 表1 列3 ‹判斷›
#i8 表1 列3 ‹依據›
#i9 表1 列1 ‹類›
#i9 表1 列1 ‹名字›
#i9 表1 列1 ‹年›
#i9 表1 列1 ‹一句話›
#i9 表1 列14 ‹年›
#i9 表3 列2 ‹做法›

## 改了題意的題

沒有（這一頁沒有題庫）

## 別頁也要改

- `docs/l10.html` #i3-4 的例子（batch 16、context 1K 到 32K）寫 Llama 3 8B，超過 8K 上限；這一頁 #i7 ¶9 引用它時已寫成 Llama 3.1 8B，兩頁要一致。

## 要主線決定

- 不急：〈查閱〉¶4 與頁尾寫「lossy 的方法名沒有逐篇核對」。l13-2 這次已經逐篇開過摘要，可以拿掉這句；我只重開了 LANTERN，所以沒有動。

## 第一輪審查後

審查：`notes/fact/review/l13.out.md`，4 BLOCK、4 NIT，全部改了。這一輪改了 17 個單位和頁尾；沒有增減 `<p>`、列、圖，沒有新的 `<strong>`。

BLOCK
- #i5 ¶16、#i5 code1 內容：vLLM 現在的程式碼是「一定湊滿；開了 enable_adaptive_verification 才不驗湊數的」。指令是對的，錯在正文拿它當「湊滿去驗」的例子。正文改成 vLLM 會湊滿、要多開選項才不驗；註解寫明不驗的是湊數的和多半會猜錯的。
- #i7 ¶8：只留 SGLang（整批一個 k）和 vLLM（猜的一樣長、各自決定驗幾個，寫明「做到一半」）。拿掉 TensorRT-LLM、最近平均收下幾個、只限 chain、draft_early_exit。
- #i7 ¶11：補上 c 變大的那一步：1B 的 weights 是 8B 的 15%，每個 token 的 KV cache 是 25%，讀 KV cache 佔的時間越多，c 越靠近 25%（python 重算，數字在 sources）。
- #i8 表1 列3 ‹判斷›、‹依據›，#i7 ¶3：E ÷ (k + 1) 裡沒有 c，retrieval draft 在 compute-bound 時最多打平，說不出留著的好處，所以改成關掉。#i7 ¶3 補一句「draft 再便宜也一樣」。列4（Agent）是長 context、仍是 memory-bound，不衝突，沒有動。

NIT
- #i5 ¶12、#i5 圖3 說明：補 DFlash 論文量到的（5 層猜 16 個，比一層的 EAGLE-3 猜 8 個還快），圖說寫明圖只畫 4 個 token。「先放 16 個空格」改成「先放好空格」，少一個數字。
- #i5 表3 列1 ‹理由›：拿掉「滿載時先確認……」半句（¶16 已經寫了）。
- #i4 圖2 說明：「三組」改「三條」。
- #i9 表1 列1 ‹類›、‹一句話›：類改成 Separate model，「較早的兩篇論文」移到一句話。

主線另外交代的
- #i5 ¶11、#i7 ¶6、#i7 ¶5：兩個原因只在 #i5 ¶11 寫一次，標成「本文的判斷」（兩個原因各佔多少，來源沒有分開量）。#i7 ¶6 的 `<p>` 留著，內容換成從 ¶5 移過來的 EAGLE-4 高負載設定。
- #i5 表1 列2：HTML 是 `rowspan="2"`，欄名位移是審查包造成的，沒有改。
- #i9 ¶4、頁尾：8 個方法名都對得上，兩句「沒有逐篇核對」拿掉。連「出處見首頁〈來源〉」一起拿掉，因為首頁沒有列這幾篇。

檢查：verify.sh l13 和第一輪改完時完全一樣（check_diagrams 的 FAIL 是改之前就有的）。截圖看過：#i4 圖2（390）、#i5 圖3（1200 深色）、#i5 code1（1200）、#i5 表3（390）、#i8 表1（1200）、#i9 表1（1200）。

## 第二輪審查後（主線改）

- #i5 ¶16、code1（BLOCK）：vLLM 的 n-gram 和 suffix 都會湊滿；不驗湊數的選項只有 suffix 支援。查了 main 的 ngram/speculator.py 與 adaptive_verification.md 的 Support 一節。
- #i7 ¶8（BLOCK）：SGLang 依 batch 換 k 只限 chain（EAGLE 且 topk = 1），和 #i6 ¶7「tree 的三個參數啟動時固定」不衝突，正文寫明。
