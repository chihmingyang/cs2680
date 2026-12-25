# l01-more 修正紀錄（2026-12-25）

8 條全改，沒有不改的。每條都重開原始來源，算式用 python 重算過。

| 定位 | 改／不改 | 改成什麼 | 覆核看了哪個網址 |
|---|---|---|---|
| #i8 圖3 內容（NVLink） | 改 | 單向約 450 GB/s、29 ms；長條寬 112.8 → 56.4；圖說補「NVLink 與 PCIe 取單向」；題庫 k27.6 同改 | https://developer.nvidia.com/blog/nvidia-hopper-architecture-in-depth/ （18 條 × 每方向 25 GB/s，900 是合計） |
| #i8 圖2 內容（200K） | 改 | 圖上「較舊 model 的上限；2026 年多是 1M」，aria 同改。建議的「131 GB」放進圖會撞到長條，正文 #i8 ¶4 改補「塞到一百萬 token 的，一個都放不下」；131 GB 寫在題庫 k25.6 | https://platform.claude.com/docs/en/about-claude/models/overview.md 、https://platform.openai.com/docs/models |
| #i7 註 t1 ¶5 | 改 | 只看參數是約 n；KV cache 也要讀，8B、context 4K 時 n 再大也只到約 30，到不了 295 | 重算：n×16÷(16+n×0.54)，極限 29.8 |
| #i7 ¶11（prefill 只能延後） | 改 | 加「或切成小塊、每一步和 decode 一起算一塊（chunked prefill，vLLM 預設，依 2026-12 的文件）」並連到文件；圖4 上排與 aria 加「prefill 不切塊」；題庫 k24.1、k24a 的 key 同改 | https://docs.vllm.ai/en/latest/configuration/optimization.html |
| #i7 ¶11（DistServe 多好幾倍） | 改 | 1.6 到 7.4 倍，看 model、用途和對照的系統；題庫 k24.5 同改 | https://arxiv.org/html/2401.09670 （§6.2） |
| #i7 圖4 說明 | 改（中） | 從一張 GPU 搬到另一張；圖上畫的是跨機器，走 RDMA。¶11「decode 的機器」改「decode 的 GPU」；題庫 k24.6 同改。k24b 沒動：題幹問的就是拆到不同機器，條件成立 | https://arxiv.org/html/2401.09670 （§6.1、§6.3）、https://docs.nvidia.com/dynamo/latest/kubernetes/disaggregated-serving/overview |
| #i9 註 t2 ¶2 | 改 | atomic add 的先後不固定；但 LLM 生成用的 kernel 通常避開，同一批輸入重跑結果一樣，通常不是 LLM 輸出不同的原因 | https://thinkingmachines.ai/blog/defeating-nondeterminism-in-llm-inference/ |
| #i9 ¶8（MTBF） | 改（中） | 「以 50,000 小時算（課程的數字，沒有找到公開的量測，見首頁〈來源〉）」。86,000 沒寫進正文：¶9 已經用 Llama 3 的每 5 小時一次對照。題庫 k34.4、k34a 的題幹改「以 50,000 小時算」 | https://arxiv.org/html/2407.21783 （§3.3.4） |

舊來源紀錄補了四處更正：H100 規格、15 ms、DistServe 的「多好幾倍」、拿掉「切碎」與「合計」那一筆。

## 改到的單位

- #i7 註 t1 ¶5
- #i7 ¶11
- #i7 圖4 內容
- #i7 圖4 說明
- #i8 圖2 內容
- #i8 ¶4
- #i8 圖3 內容
- #i8 圖3 說明
- #i9 註 t2 ¶2
- #i9 ¶8
- 題庫：k24.1、k24.5、k24.6、k25.6、k27.6、k34.4（points）、k24a（key）、k34a（q）

## 改了題意的題

沒有（k24a 只在 key 補一種做法，k34a 只把「約」改成「以……算」，答案都不變；兩題都不是翻轉題）。

## 別頁也要改

- NVLink 900 GB/s：grep 全站 `docs/l*.html`，只有 l10、l10b 寫到，每一處都對，不用改：
  - l10 1095（aria）：合計，並寫每個方向 450。對
  - l10 3123（題庫）：合計，並寫每個方向 450。對
  - l10 3131（題庫）：沒寫「合計」，但括號寫每個方向 450。對
  - l10b 1164（aria）：合計。對
  - l10b 1193（圖上的字）：「每張雙向 900 GB/s」，是合計。對
  - l10b 1329（正文）：合計，並寫要用單向 450 算。對
  - l10b 3189（題庫）：合計。對
  - l10b 3249（題庫）：合計，並寫每個方向 450。對
  - l10b 5395、5398、5399、5411、5417、5418（同一題）：題幹只寫「規格表上寫 900」，是故意的陷阱；5398 是錯的選項，解說寫明合計、單向 450。對
  - 另外 l12b 1091、1095 只寫每個方向 450。對
- l01 的 200K「常見上限」與「每 3 小時壞一張」：寫這份紀錄時 l01 那一關已經改掉（後者改成「約每 3 小時中斷一次」），不用再改。

## 要主線決定

- MTBF 要不要整組換掉。現在保留 50,000 小時、註明沒有公開量測；若改用 Llama 3 反推的約 86,000 小時，#i9 的標題、表1、表2、¶11、題庫 k34／k35、x7 都要一起改。l01 已經改寫成「約每 3 小時中斷一次」（Llama 3 的全部中斷），這一頁的標題與表1 還是「約 3 小時壞一張」。
- 頁首「閱讀 約 12 分鐘」沒動；check_article 現在算 14 分鐘（改之前是 13）。
