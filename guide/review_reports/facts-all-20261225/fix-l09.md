# l09 修正紀錄（2026-12-25）

兩份共 14 條（l09-1 五條、l09-2 九條），全部改；其中兩條只採一部分（thinking 那一半、MTP 的 model 名單沒有進正文）。每條都重開原始來源、算例用 python 重算。定位照併進新立體圖之後的頁面（第 2 章圖號已往後移一號）。

| 定位 | 改／不改 | 改成什麼（或為什麼不改） | 覆核看了哪個網址 |
|---|---|---|---|
| #i4 註 n-hw ¶3（sparsity） | 改 | 「大部分是 0」改成「有一半的數是 0、可以跳過不算」 | https://developer.nvidia.com/blog/accelerating-inference-with-sparsity-using-ampere-and-tensorrt/ 、https://www.nvidia.com/en-us/data-center/h200/ |
| #tldr ¶1 與全頁（Llama 3 的 context 上限；兩份都有） | 改 | 照主線決定全頁改叫 Llama 3.1（正文、表、圖上的字、aria、題庫），數字不動；論文名與 LLaDA 拿來比的 Llama 3 8B 保留；#i7 ¶1 的括號因此刪掉 | https://github.com/meta-llama/llama-models/blob/main/models/llama3/MODEL_CARD.md 、https://huggingface.co/unsloth/Meta-Llama-3.1-70B/raw/main/config.json 、https://huggingface.co/unsloth/Meta-Llama-3.1-8B/raw/main/config.json |
| #i1 ¶13（prefix cache 省不下記憶體） | 改 | 限定在同一個 agent；要好幾個 request 的開頭相同，記憶體才能共用，連到〈Block 的共用〉 | https://docs.vllm.ai/en/latest/design/prefix_caching.html |
| #i4 ¶16（各佔一份，只放得下 3 個） | 改 | 補「先當各佔一份，開頭相同、可以共用的部分不算」，數字不動 | 同上；重算 |
| #i1 ¶7（字出得慢，看 decode） | 改 | 加「再看是不是有別人的長 prompt 正在同一張 GPU 上做 prefill」；thinking 那一半只寫進來源紀錄（一段最多一個例外） | https://arxiv.org/html/2403.02310 、https://artificialanalysis.ai/methodology/performance-benchmarking |
| #i7 ¶3、表1 列4、圖2、¶4、#i6 ¶11（DeepSeek-V3.2 的 indexer） | 改 | 補 index_head_dim 128：83.9 KiB、11.3 GB、116 萬；長條 65.2 改 79.7 px；FP8 從 39 改 47 KiB。和 `docs/l13b.html` 的 83.9 KiB 一致 | https://huggingface.co/deepseek-ai/DeepSeek-V3.2/raw/main/config.json 、…/inference/model.py 、https://raw.githubusercontent.com/vllm-project/vllm/v0.11.1/vllm/model_executor/models/deepseek_v2.py 、https://vllm.ai/blog/2025-09-29-deepseek-v3-2 |
| #i6 圖5、圖1、¶11（讀的量封頂） | 改 | 封頂的是 attention 讀的量；indexer 仍要掃過每個 token 的 key，讀的總量還是隨長度成長，只是慢很多 | https://arxiv.org/html/2512.02556 |
| #i10 ¶2（還沒有成為主流） | 改 | 三個方向裡只有 multi-token prediction 已經常見 | https://huggingface.co/Qwen/Qwen3.5-397B-A17B/raw/main/config.json 、https://huggingface.co/zai-org/GLM-5/raw/main/config.json 、https://huggingface.co/MiniMaxAI/MiniMax-M2/raw/main/config.json 、https://docs.vllm.ai/en/latest/features/speculative_decoding/mtp/ |
| #i10 註 n-diffusion ¶2（KV cache 用不上） | 改 | 限定在 LLaDA 這樣整段一起填；一段一段生成的做法，寫完的段才能重用 | https://arxiv.org/html/2512.15745 、https://arxiv.org/abs/2505.22618 、https://arxiv.org/abs/2503.09573 |
| #i9 ¶6（Opus 5.5 不接受） | 改 | 標題與內文改成 Claude 4.7 起、非預設的值回 400，連結換成 sampling 參數那一頁；側欄、頁尾一起改 | https://platform.claude.com/docs/en/build-with-claude/thinking/reference/configuration#sampling-parameters |
| #i7 ¶6（Qwen3-32B 的 128K） | 改 | 加一句：原生只支援 32K，128K 要另外改設定 | https://huggingface.co/Qwen/Qwen3-32B/raw/main/README.md 、…/config.json |
| #i7 ¶4（優勢不明顯的理由） | 改 | 「要到一千多個 token」換成「Qwen3-Next 在一兩百個 token 以內，省下的都被這一筆抵掉」（約 159 個打平） | https://huggingface.co/Qwen/Qwen3-Next-80B-A3B-Instruct/raw/main/config.json ；重算 |
| #i8 ¶9（prefill 和 token 數成正比） | 改 | KV cache、decode、帳單成正比；prefill 在 prompt 很長時增加得更快 | 照第 4 章公式重算 |

順路改的：#i10 code1 的 MLA 那一行加「有 indexer 再加 index_head_dim」；頁尾一篇論文標題漏了 Language；#i8 ¶11 與頁尾的查詢月份改 2026-12（重開過 token counting）；題庫 k52c 的〈建立評估〉堂名從 Agent Benchmarks 改成 Building Evals（和正文一致）。CANON 其他各條，這一頁沒有寫到或沒有寫錯。

只換名字（Llama 3 → Llama 3.1）、其他沒動的單位：#tldr ¶1；#i1 ¶2；#i2 ¶1、¶4、¶5、¶8、¶12、圖1、圖5、表1 列1、列2；#i3 ¶2、¶8、¶10、圖4、code1、表1 的表頭；#i4 ¶2、圖1、圖3；#i6 圖3、圖6、表1 列1；#i7 表1 列2、列7；#i8 ¶3、¶12、圖1、圖2、圖3、code1；〈回到開頭〉第一段；#i10 ¶1、表1 的表頭。

改到的圖都截圖看過（#i3 的 Q、K、V 圖、#i4 圖1、#i6 圖1、圖3、圖5、圖6、#i7 圖2、#i8 圖1、圖2、圖3），沒有疊字或超出框。

## 改到的單位

#i1 ¶7
#i1 ¶13
#i4 註 n-hw ¶3
#i4 ¶16
#i6 圖1 內容
#i6 圖5 說明
#i6 圖5 內容
#i6 ¶11
#i7 ¶1
#i7 ¶3
#i7 表1 列4 ‹代入公式›
#i7 表1 列4 ‹每個 token›
#i7 表1 列4 ‹一個 128K / 的 request / 131,072 個 token›
#i7 圖2 內容
#i7 ¶4
#i7 ¶6
#i8 ¶9
#i8 ¶11
#i9 ¶6
#i10 code1 內容
#i10 ¶2
#i10 註 n-diffusion ¶2

## 改了題意的題

- k6a、k24a：題幹加「每個 agent 命中的都是自己上一圈的內容」
- k38b：題幹 68 KiB 改 84 KiB，答案 39 改 47 KiB（仍不到六成）
- k53b：題幹拿掉「三個還沒成為主流的方向」；答案限定在整段一起填
- k20c：正確選項「大部分是 0」改「有一半是 0」
- k52a：錯誤選項 0 的說明改成「改成 0 一樣會被拒絕」，答案換成 Claude 4.7 起
- 只跟著正文換字、題意沒變：k24c、k29a、k34a、k36b、k45p、k52c、x6
- points 的 t：k6.8、k20.7、k24.3、k24.4、k24.8、k29.6、k34.1、k34.4、k36.5、k36.12、k38.4、k39.6、k45.3、k52.7、k53.1、k53.3
- 九組翻轉題（f1–f9）的選項沒有動，兩題之間一字不差（腳本比過）

## 別頁也要改

- Llama 3 70B 改叫 Llama 3.1 70B，才和這一頁、`docs/l12.html` 一致，而且例子的 context 超過 8K：`docs/l00.html`（4 萬 token）、`docs/l08.html`、`docs/l10b.html`（32K）、`docs/l13b.html`（100K）、`docs/l14.html`（32K）。`docs/l10.html`、`docs/l12b.html`、`docs/l13.html`、`docs/l15.html` 也寫 Llama 3，例子的長度沒有逐一看。
- `docs/l13b.html` 的 DeepSeek-V3.2 是 83.9 KiB，已經一致，不用改。
- `guide/V7_DECISIONS.md`〈L9 第 6 章可以縮〉那一條記的兩處沒對齊（讀的量封頂、68.6 KiB），這次都對齊了，可以劃掉。

## 要主線決定

沒有
