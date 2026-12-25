# l13b 修正紀錄（2026-12-25）

兩份共 19 條（l13b-1 七條、l13b-2 十二條），全部改；有幾條只採重點，沒進正文的數字在來源紀錄。每條都重開原始來源，算例用 python 重算（算式在 `guide/sources/l13b.md` 最後一節）。〈回到開頭〉一起改了。這一頁沒有題庫。

| 定位 | 改／不改 | 改成什麼（或為什麼不改） | 覆核看了哪個網址 |
|---|---|---|---|
| #i2 ¶7、表2 列2、#i7 表1 列3（MLA 的運算量；兩份都有） | 改 | 實作上不必真的展開，直接拿 latent 算分數；decode 時 attention 約 4 倍（重算 4.25）、prefill 略增（1.25）。和 Inference Basics〈MLA〉同一個說法並連過去 | https://arxiv.org/html/2405.04434 、https://arxiv.org/html/2507.15465 |
| #i2 ¶8、表2 列2（現成的 model 不能改用 MLA） | 改 | 「要改 model 本身：從訓練就做進去，或轉換之後再微調一段」，連到 TransMLA | https://arxiv.org/abs/2502.07864 、https://arxiv.org/abs/2502.14837 |
| 全頁 Llama 3 70B（15 處） | 改 | Llama 3.1 70B，數字不動 | https://huggingface.co/NousResearch/Meta-Llama-3.1-70B/raw/main/config.json 、…/Meta-Llama-3-70B/raw/main/config.json |
| #i4 ¶10（短 context 看不到差別） | 改 | 標成本文的推論，數字換成對照組自己的：4K 時 attention 只佔一成多（重算 13%） | https://arxiv.org/html/2510.26692 、https://huggingface.co/moonshotai/Kimi-Linear-48B-A3B-Instruct/raw/main/config.json |
| #i2 ¶11（CLA 沒有變差） | 改 | 寫明底子是 MQA；「沒有變差」改「沒有明顯變差」 | https://arxiv.org/html/2405.12981 |
| #i4 ¶5（state 有幾個數就記幾筆） | 改 | 看 key 有幾個數 | https://arxiv.org/html/2510.26692 |
| #i2 ¶16（V4.1-Flash 一層算、後面重用） | 改 | 限定在上半，下半另外存三份 | https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash/raw/main/config.json 、https://vllm.ai/blog/2026-10-07-deepseek-v41-flash |
| #i6 ¶3、#i5 ¶10、〈回到開頭〉第一點（只讀 2,048 個 token 的 model） | 改 | 主詞換成 sparse attention 這個做法；補一句那個 model 存的也比較少，是 MLA 省的 | https://huggingface.co/deepseek-ai/DeepSeek-V3.2/raw/main/config.json |
| #i6 ¶2、¶3、¶13、〈回到開頭〉第二點（漏算 weights） | 改 | 流程第一步先排除 weights 放不下的 model；例子寫明 DeepSeek-V2 至少要 4 張 H200、Kimi Linear 2 張放得下 | 三個 model 的 model.safetensors.index.json（網址在來源紀錄） |
| #i5 ¶12（1M、0.2%） | 改 | 上限 128K 時 1.6% | https://arxiv.org/html/2512.02556 |
| #i5 ¶13（任務是作者自己挑的） | 改 | V3.2 那篇還引了第三方測試，但不一定像你的工作 | 同上 |
| #i5 ¶18（退步算在併格頭上） | 改 | 兩件事分開寫，註明論文沒有拆開；「論文摘要的數字」改「估算」 | https://arxiv.org/html/2606.19348 |
| #i5 表1 列2、#i7 表1 列12（27%） | 改 | 「整個 model 是 V3.2 的 27%」 | 同上 |
| #i6 ¶4（FP8、prefix cache 照樣疊上去） | 改 | 「就有」改「就能試」，上線前量品質；換 model 後兩件事都要重新確認 | https://docs.vllm.ai/en/v0.35.0/features/quantization/quantized_kvcache/ 、https://vllm.ai/blog/2026-04-22-fp8-kvcache |
| #i6 code1、說明、¶6 | 改 | 補 head_dim、text_config、use_sliding_window 的處理，碰到沒算到的欄位就報錯；¶6 提醒先對欄位。頁面上的程式抽出來實跑，輸出一字不差；再餵 21 份真的 config，沒有一個印錯 | 各 model 的 config.json（清單在來源紀錄） |
| #i6 表2 列3（有欄位不代表有開） | 改 | 補 `use_sliding_window: false` 就是沒有開 | https://huggingface.co/Qwen/Qwen2.5-72B-Instruct/raw/main/config.json |
| #i6 ¶9、¶10（vLLM 只支援兩種類型） | 改 | 設計文件還這樣寫，程式已放寬；要查的是支援清單（加連結） | https://raw.githubusercontent.com/vllm-project/vllm/v0.35.0/vllm/v1/core/kv_cache_coordinator.py 、https://docs.vllm.ai/en/v0.35.0/models/supported_models/ |
| #i6 code2 與說明（啟動參數過期） | 改 | 改成 `vllm serve` 加 `--attention_config.indexer_kv_dtype mxfp4`，照抄官方 V4-Flash recipe。順路發現這個參數在 H200 會直接報錯（只支援 Blackwell），寫進註解。本文沒有 GPU，沒有實際跑 | https://recipes.vllm.ai/deepseek-ai/DeepSeek-V4-Flash 、https://raw.githubusercontent.com/vllm-project/vllm/v0.35.0/vllm/config/attention.py 、…/vllm/v1/attention/backends/mla/indexer.py |

沒有照查證的人寫的地方：code2 用 V4-Flash 的寫法，不用他建議的 V4-Pro JSON（那一組是給 GB200／GB300 的，另外兩個欄位還要解釋）；V4.1-Flash 的 510 GB 沒有進正文（一段最多一個例子）。code1 的 `//` 改成 `int(a / b)`，因為頁面的上色會把 `//` 後面當成註解。

圖只有圖說換名字（#i1 圖1、圖2），圖上的字和長條沒有動；兩張圖、兩段程式、改到的四張表都截圖看過，沒有疊字或超出框（code1 右邊要橫向捲，原本就是，現在比原本窄）。頁尾來源那一段加「程式碼」三個字。

## 改到的單位

#i2 ¶7
#i2 ¶8
#i2 ¶11
#i2 ¶16
#i2 表2 列2 ‹算›
#i2 表2 列2 ‹放棄什麼›
#i4 ¶5
#i4 ¶10
#i5 ¶10
#i5 ¶12
#i5 ¶13
#i5 ¶18
#i5 表1 列2 ‹算›
#i6 ¶2
#i6 ¶3
#i6 ¶4
#i6 表2 列3 ‹有這個欄位代表›
#i6 ¶6
#i6 code1 說明
#i6 code1 內容
#i6 ¶9
#i6 code2 說明
#i6 code2 內容
#i6 ¶10
#i6 ¶13
〈回到開頭〉第一點、第二點（不在 packs 裡）
#i7 表1 列3 ‹算›
#i7 表1 列12 ‹算›

只換名字（Llama 3 → Llama 3.1）：#i1 ¶1、註 n-pre 表1 列2 與列6、¶2、¶5、圖1 說明、圖2 說明、表1 與表4 的欄名；#i2 ¶2；#i5 ¶19；#i6 表2 列1；#i7 表2 列1。

## 改了題意的題

沒有（這一頁沒有題庫）

## 別頁也要改

- `docs/l10b.html` 還有 3 處 Llama 3 70B。
- `docs/l09.html` 第 6 章寫 MLA「多算一些」「付的是多一點運算」：方向對，但 decode 時 attention 是約 4 倍，要和這一頁完全一致可以補「約 4 倍」。

## 要主線決定

- `guide/sources/l13b.md` 照工作要求只在最後面 append，四筆被推翻的舊紀錄是在新的一節裡逐條更正，沒有回去改那幾行。

## 第一輪審查後

審查全文：`notes/fact/review/l13b.out.md`（BLOCK 5、NIT 4，全部改了）。

| 審查 | 怎麼改 | 依據 |
|---|---|---|
| BLOCK #i6 ¶9 對 #i5 ¶14、¶17 | 兩邊都對，說的是不同大小：V4-Pro 兩種層，V4-Flash 三種（最前面兩層只有 sliding window）。¶14 寫明是 V4-Pro，¶9 寫明下面跑的是 V4-Flash 並列出三種；¶17 不用改。設計文件那一句刪掉（審查也說可以刪） | V4 論文 4.2.1 節、兩份 config |
| BLOCK #i6 ¶3 | 照 ¶2 的順序重寫：先比 weights（DeepSeek-V2、DeepSeek-V3.2 放不進兩張 H200，剩 Kimi Linear），再看症狀；括號拿掉，V3.2 存得少是因為 MLA 另成一句 | Hugging Face 檔案大小 |
| BLOCK #i2 ¶16 | 「三份」改「三列，每一列給 6 層共用」 | V4.1-Flash 論文 4.2.1 節 |
| BLOCK 「prefill 略增」、NIT #i2 ¶7 | 約 4 倍限定 decode，寫明 512 對 128；prefill 展開一次、只多算記位置的 64 個數。兩張表的格子不動。和 L9〈MLA〉一致 | vLLM 的 mla/common.py；python 重算 4.25、1.25 |
| BLOCK #i4 ¶10 | 寫明比第 1 章的 Llama 3.1 70B 高，以及為什麼（每個 token 只用到約 30 億個參數） | python 重算 |
| NIT #i6 ¶2 | 少一個「先」：放不進的不用比，剩下的看症狀 | |
| NIT #i6 ¶6、code1 | 寫明列出的 4 個欄位會報錯，別的新欄位認不出來；code 的註解同步 | 重跑，輸出和頁面一致 |
| NIT 27% | 兩張表都補「1M 時」 | V4 論文摘要 |

改到的單位：#i2 ¶7、#i2 ¶16、#i4 ¶10、#i5 ¶14、#i5 表1 列2 ‹算›、#i6 ¶2、#i6 ¶3、#i6 ¶6、#i6 code1 內容、#i6 ¶9、#i7 表1 列12 ‹算›。

#i2 ¶7 和 #i4 ¶10 比審查前長四成多，超過三成的上限：要補的理由都在審查裡，再砍就又缺一段。

## 第二輪審查後（主線改）

- #i2 ¶7（BLOCK）：補一句為什麼 decode 不必真的展開（展開用的矩陣先乘到 query 那一邊，結果一樣）；prefill 寫約 1.25 倍，兩張表的「略增」一起改成「約 × 1.25」。
- #i4 ¶10（BLOCK）：寫明論文沒有說原因；補 16K 時 attention 佔不到四成（python 算過 38%）；約 30 億個參數寫明是 MoE 每個 token 只算其中一部分。
- NIT：#i2 ¶16 寫明三列是同樣的 global KV；#i6 ¶3 刪最後一句；#i6 ¶6「開頭列的」改「程式開頭列的」。
