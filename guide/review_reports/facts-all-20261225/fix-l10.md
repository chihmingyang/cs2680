# l10 修正紀錄（2026-12-25）

l10-1 六條、l10-2 二十條、delta3d-1 四條，加兩個失效連結與主線追加的一條，全部改（同一條被不同份報到的併成一列）。HBM latency 照主線只做小改。每條都重開原始來源，算例用 python 重算。

| 定位 | 改／不改 | 改成什麼（或為什麼不改） | 覆核看了哪個網址 |
|---|---|---|---|
| #i2 註 n-ridge 表1 列5、列6（l10-1） | 改 | FP32 的「未列」補上：MI355X 20、Rubin 6.8；¶1 的「未列」說明刪掉 | https://www.nvidia.com/en-us/data-center/vera-rubin-nvl72/ 、https://www.amd.com/en/products/accelerators/instinct/mi350/mi355x.html ；重算 |
| #i2 註 n-ridge ¶1、¶2（l10-1） | 改 | 19.2 TB/s 註明是 NVL72，8 張一台的平均一張約 16；出處從 Tom's Hardware 換成 NVIDIA 的產品頁 | 同上、https://www.servethehome.com/?p=106378 |
| #i2 ¶1（l10-1） | 改 | 「每一種最佳化都在移動這兩個數字」改成兩類，另一類是減少閒著的 SM 和 kernel 之間的空檔 | https://docs.nvidia.com/cuda/cuda-programming-guide/04-special-topics/cuda-graphs.html |
| #i2 ¶15（主線追加） | 改 | 「只能少搬 bytes」前面加「頻寬已經跑滿時」；題庫三處一起 | 和 docs/l10b.html 第 2 章對齊 |
| #i2 ¶18、#i3 ¶6（l10-1、l10-2、delta3d-1 同一條） | 改 | 加「前文不長時」；batch 加大「或」前文變長，大宗就換成 KV cache | python 重算（8B、batch 1：1K 0.8%、32K 21%、100K 45%） |
| #i1 ¶12（l10-1） | 改 | 加「一次只服務一個請求時」 | 重算 |
| #i1 ¶10（l10-1） | 改 | 例子拿掉排序，只留圖演算法 | https://arxiv.org/abs/2206.01784 |
| #i4 圖4 內容（l10-2，L2 頻寬） | 改 | 12 改成約 8 TB/s；長條照同一個對數刻度縮短；aria 與題庫一起 | https://arxiv.org/html/2402.13499 Table V；重算 |
| #i4 ¶13、¶17、註 n-datapath ¶1（l10-2，HBM latency） | 小改（照主線） | 寫明 250 ns 出自 Luo 等 2024 的 H800，¶17 尾補 2025 年量到約 330 ns、要在路上的 bytes 再多三成；算例與 45% 不動 | https://arxiv.org/html/2402.13499 、https://arxiv.org/html/2501.12084v2 |
| #i4 ¶14（l10-2） | 改 | L1 和 shared memory 的 latency 差不多，都約 30 cycles；刪掉「變成約 40」 | https://arxiv.org/html/2501.12084v2 Table 3 |
| #i3 ¶17 前半（l10-2） | 改 | 限定在 batch 一大、多數 expert 都被選到時，省下的才只剩 FLOP | 重算（batch 64 時 87% 的 expert 被選到） |
| #i3 ¶17 後半（l10-2） | 改 | expert parallelism 的好處寫成兩個：湊大總 batch、每張 GPU 要讀的 expert 變少 | https://github.com/deepseek-ai/open-infra-index/blob/main/202502OpenSourceWeek/day_6_one_more_thing_deepseekV3R1_inference_system_overview.md |
| #i3 ¶16 日期（l10-2） | 改 | 2025-02 改 2025-03 | 同上（第一個 commit 是 2025-03-01 UTC） |
| #i3 ¶16 Wang 等（delta3d-1） | 改 | 「一路往上、幾乎不動」改成 dense 很快到頂、MoE 停在 2 上下到 batch 256 才往上；「論文沒寫 batch」改成 expert 數不同 | https://arxiv.org/html/2512.01644v1 Figure 16(a) 的 SVG、https://huggingface.co/Qwen/Qwen3-30B-A3B/raw/main/config.json |
| #i4 ¶12（l10-2） | 改 | 不是 Horace He 量的，是他引的一篇論文對 BERT 的統計 | https://horace.io/brrr_intro.html |
| #i4 表1 列4、¶11（l10-2）；#i4 圖2（delta3d-1） | 改 | FP32 core 做的是「其他的加減乘除」；softmax 取指數的那一步另走專用電路；圖說加「只畫主要的四種單元」 | https://arxiv.org/html/2603.05451 、https://docs.nvidia.com/nsight-compute/ProfilingGuide/index.html |
| #i4 註 n-datapath 表1 列4、列5（l10-2） | 改在 ¶1 | 加「三代都假設 latency 是 250 ns」，表裡的數字不動 | 重算 |
| #i4 註 n-datapath ¶3（l10-2） | 改 | 合併成 4 個 32-byte 的請求，不是一個 128 B | https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/index.html |
| #i4 註 n-datapath ¶7（l10-2） | 改 | 8 是通用的上限，Hopper 可以另外開到 16 | https://docs.nvidia.com/cuda/hopper-tuning-guide/index.html |
| #i4 註 n-chips 表1 列3（l10-2） | 改 | 補第四種 engine GPSIMD；scale-up 改「最多 144 顆」 | https://awsdocs-neuron.readthedocs-hosted.com/en/latest/about-neuron/arch/neuron-hardware/neuron-core-v4.html 、…/trn3-arch.html |
| #i4 註 n-chips 表1 列4（l10-2） | 改 | 補 Groq 3：500 MB、約 140 顆；230 MB、300 顆標成第一代 | https://www.nvidia.com/en-us/data-center/lpx/ ；重算 |
| #i5 ¶12、表2 列5（l10-2） | 改 | MBU 實際最高約 80%，67% 還能再快約兩成（原本寫還差三成多） | https://docs.nvidia.com/datacenter/dcgm/latest/learn/modules/profiling.html ；重算 |
| #i5 ¶10（l10-2） | 改 | 「和 GPU 本身多快無關」限定在 prefill、訓練這類卡在算力的工作 | 重算（decode 的 MFU 上限，H100 0.34%、H200 0.49%） |
| #i5 ¶4（l10-2，3,040 tok/s） | 改 | MLPerf 原始 log 裡沒有這個數字，改寫成假設的例子，並說明是讀進的加產生的 | https://github.com/mlcommons/inference_results_v4.1 （v4.0、v5.0 也看了） |
| #i5 ¶3（l10-2） | 改 | 加「有工作在排、數字卻低」 | https://docs.nvidia.com/deploy/nvml-api/latest/api/structnvmlUtilization__t.html |
| #i5 ¶17（l10-2） | 改 | 兩種情況分開寫：等 CPU 時兩個 counter 都低；一半 SM 閒著時只有 Tensor activity 一定偏低 | https://docs.nvidia.com/datacenter/dcgm/latest/learn/modules/profiling.html |
| #i5 code3 註解（l10-2） | 改 | 補「讓 kernel 一個一個跑、鎖住時脈」 | https://docs.nvidia.com/nsight-compute/ProfilingGuide/index.html |
| L9 #i2 圖4、L10 #i3 圖1、圖4 的滑桿（delta3d-1） | 改 docs/calc3d.js | 中間值的句子不再停在上一站：矩陣那張跟著片數算；另外兩張改成「還沒碰到／過了 ridge」的句子，不寫數字，播放時才不會一直跳 | playwright，1280 與 390 兩種寬度、三張圖每一格都拉過（1,204 次），圖上的數字和下面的句子一致 |
| 頁尾兩個失效連結（l10-1、l10-2） | 改 | CUDA Programming Guide、NVML 的 nvmlUtilization_t 換成新網址 | https://docs.nvidia.com/cuda/cuda-programming-guide/index.html 、https://docs.nvidia.com/deploy/nvml-api/latest/api/structnvmlUtilization__t.html |
| 全頁的 Llama 3 8B／70B（主線） | 改 | 全頁改叫 Llama 3.1，數字不動；Llama 2 70B 不動 | — |

只換名字（Llama 3 → Llama 3.1）、其他沒動的單位：#i2 ¶8、圖2 說明、註 n-attn ¶3、¶4、¶17；#i3 註 n-model 表1 列1、列2、圖1 說明、¶9、圖2 說明、¶10、圖3 說明、圖3 內容；#i5 ¶11。

改到的圖都截圖看過（1280 與 390）：#i2 圖2、#i3 圖1 到圖4、#i4 圖2（換了字的那幾站）、#i4 圖4、L9 #i2 圖4，沒有疊字或超出框。`docs/calc3d.js` 沒有版本號的 script（頁面直接載入 `calc3d.js`），所以沒有東西要重跑。

ridge 的表列5、列6 補上數字之後，審查包把整列併成一個單位，題庫 k13.3、k13.8 的 `at` 跟著改成 `表1 列5`、`表1 列6`。

## 改到的單位

#i1 ¶10
#i1 ¶12
#i2 ¶1
#i2 ¶15
#i2 ¶18
#i2 註 n-ridge ¶1
#i2 註 n-ridge ¶2
#i2 註 n-ridge 表1 列5
#i2 註 n-ridge 表1 列6
#i3 ¶6
#i3 ¶16
#i3 ¶17
#i4 圖2 說明
#i4 圖2 內容
#i4 表1 列4 ‹單元›
#i4 ¶11
#i4 ¶12
#i4 ¶13
#i4 圖4 內容
#i4 ¶14
#i4 ¶17
#i4 註 n-datapath ¶1
#i4 註 n-datapath ¶3
#i4 註 n-datapath ¶7
#i4 註 n-chips 表1 列3 ‹和 NVIDIA GPU 最大的不同›
#i4 註 n-chips 表1 列3 ‹規格 / 括號裡是 B200›
#i4 註 n-chips 表1 列4 ‹和 NVIDIA GPU 最大的不同›
#i4 註 n-chips 表1 列4 ‹規格 / 括號裡是 B200›
#i5 ¶3
#i5 ¶4
#i5 ¶10
#i5 ¶12
#i5 表2 列5 ‹量什麼›
#i5 ¶17
#i5 code3 內容

## 改了題意的題

- k11d：題幹加「頻寬已經跑滿」（答案不變）
- k28b：題幹加「比 prefill」，結論才成立（答案不變）
- k25d：正確選項「合併成一個請求」改「合併成 4 個請求」
- k32b：正確選項補「單獨跑、鎖住時脈」
- k29a：理由改成離實際上限（約 80%）還有兩成
- 只跟著正文換字、題意沒變：k5b、k7c、k11e、k12c、k14b、k17c、k18a、k18b、k19b、k19c、k22b、k23b
- points 的 t：k5.5、k6.9、k7.3、k11.8、k12.7、k13.8、k19.7、k19.9、k19.10、k22.3、k23.6、k23.9、k24.3、k24.5、k25.8、k25.10、k25.11、k25.14、k26.4、k28.5、k28.8、k29.7、k32.2（k10.7、k11.11、k12.9、k14.5、k17.7、k18.7 只換 model 名）
- 五組翻轉題沒有動，選項仍一字不差

## 別頁也要改

- `docs/l10b.html` 第 5 章圖 1、圖說與題庫：「Llama 3 70B、32K token」超過 Llama 3 的 8K 上限，要改成 Llama 3.1 70B（數字不變）
- `docs/l13.html`：例子也寫 Llama 3 8B，沒有超過 8K，只是和 L9、L10 的名字不一致，可改可不改

## 要主線決定

- HBM latency 的前提要更正：2025 年的 330 ns 不是在「較新的卡」上量的，是同一張 H800，只是改成隨機的讀取順序；作者說新的結果推翻了先前的數據。正文照事實寫「在同一張卡上換一種讀取順序」。250 ns 沒有引錯，也是同一種量測，所以維持小改。要大改的話，新的數字是 1.6 MB、每個 SM 12 KB、約 1.6 TB/s、34%，會動到 #i1 ¶6、#i4 code1、圖6、n-datapath 的表、題庫，以及 `docs/l10b.html` 前情的 250 ns

## 第一輪審查後（主線改）

- #i3 ¶16（BLOCK）：不說「升到頂」，改成同一個 batch 16 的對照（dense 8、MoE 2，MoE 到 batch 256 才 8），數字取自 Figure 16(a)。題庫的觀念同步。
- #i4 ¶17（BLOCK）：段尾的 330 ns 搬到 #i4 ¶13（講量測的那一段），寫明算例用前一份的約 250 ns；題庫兩條觀念同步。
- #i5 code3（NIT）：speed of light 補「各單元用到上限的幾成」（ncu Profiling Guide），「序列化的 stream」改「沒有同時跑的 stream」。
