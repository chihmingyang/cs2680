# l10-1 查證結果：不是 OK 的（#top、#tldr、#i1、#i2）

題庫行號都是 docs/l10.html 現在的行號。這幾章沒有提到 NVLink，單向／雙向不適用。

## 過期｜#i2 註 n-ridge 表1 列6 ‹FP32›、列5 ‹FP32›、#i2 註 n-ridge ¶1（題庫：2696）
頁面寫：「「未列」是沒有查到數字」；MI355X 與 Rubin 的 FP32 都是「未列」
來源說：兩家的官方產品頁現在都列了。Rubin 每顆 FP32 是 130 TFLOPS，同一張表也直接列 BF16 4、FP8 17.5、NVFP4 35 PFLOPS（註明 dense）。　https://www.nvidia.com/en-us/data-center/vera-rubin-nvl72/ 　MI355X 的 FP32 是 157.3 TFLOPs。　https://www.amd.com/en/products/accelerators/instinct/mi350/mi355x.html
為什麼不是我看錯：表上其他列的 FP32 用的都是一般 FP32 core 的 peak（19.5、67、75），不是 TF32；這兩個數字是同一種口徑。重算 130 ÷ 19.2 ＝ 6.8，157.3 ÷ 8 ＝ 19.7。
讀者會弄錯什麼：以為廠商沒公布。Rubin 的 FP32 ridge 其實是全表最低，softmax、normalization 這類跑在 FP32 core 上的運算在它上面比較不容易 memory-bound，這一格空著就看不到。
建議改成：Rubin 的 FP32 填「6.8」，MI355X 填「20」；¶1 刪掉「；「未列」是沒有查到數字」。¶2 的「（依 Tom's Hardware 的整理）」可換成「（依 NVIDIA 的產品頁）」並改連官方頁。題庫 2696 一起改。
把握：高

## 過頭｜#i2 註 n-ridge ¶1（Rubin 的 19.2 TB/s 只屬於 NVL72；同一個數字還在 #i2 表1 列4）
頁面寫：「Rubin 的頻寬用 2026-10 的出貨規格 19.2 TB/s」
來源說：19.2 是 Vera Rubin NVL72 裡的 Rubin。8 張一台的 HGX Rubin NVL8 出貨規格是合計 130 TB/s，平均一張約 16 TB/s。　https://www.nvidia.com/en-us/data-center/hgx/ 、https://www.servethehome.com/?p=106378
為什麼不是我看錯：NVIDIA 的 HGX 頁上，單顆 GPU 那一欄還留著舊的 22，但整台的 130 是新的，ServeTheHome 也把 130 列在 Shipping 那一欄。同一張表的 B200 有標「HGX」，Rubin 沒標是哪一種。
讀者會弄錯什麼：拿 19.2 去估 8 卡 server 的 decode 速度，會高估約 18%；BF16 的 ridge 也不是 208，是約 246。
建議改成：「Rubin 的頻寬用 NVL72 的出貨規格 19.2 TB/s（發表時的初步規格是 22；8 張一台的 HGX 版平均一張約 16）。」
把握：中（官方頁自己新舊並存）

## 過頭｜#i2 ¶1（題庫：2260、4408）
頁面寫：「之後每一種最佳化，都在移動這兩個數字的其中一個。」
來源說：和本站〈Kernel Optimization〉第 3 章不合。那一章講的 persistent kernel、Split-KV、CUDA Graphs，處理的是 SM 沒有工作、一個 kernel 跑完下一個還沒送到；要搬的 bytes 和要算的 FLOPs 都沒變。CUDA Graphs 是另一種把一串工作交給 GPU 的方式。　https://docs.nvidia.com/cuda/cuda-programming-guide/04-special-topics/cuda-graphs.html
為什麼不是我看錯：公式算的是一個 kernel 的下限，空檔和閒著的 SM 本來就不在裡面；第 5 章的 latency-bound、overhead-bound 也是這兩個數字看不到的情況。
讀者會弄錯什麼：量到 kernel 比 roofline 慢很多時，只會去減 bytes 或 FLOP，不會想到是工作切得太少或 CPU 送得太慢。
建議改成：「之後講的最佳化，一大類是在移動這兩個數字的其中一個；另一類是減少 SM 沒工作、kernel 之間的空檔，公式裡看不到。」
把握：高

## 過頭｜#i2 ¶18（同一個說法還出現在：#i3 ¶6，不在我的範圍；題庫：2595、4739、4743、4746、4751）
頁面寫：「但 batch 1 時，一步要讀的 bytes 幾乎全是 weights」
來源說：重算。Llama 3 8B 每個 token 的 KV cache 是 128 KiB：前文 1K 時 0.13 GB（占 0.8%），8K 時 1.07 GB（6%），32K 時 4.2 GB（21%），100K 時 13.1 GB（45%），128K 時超過 weights。
為什麼不是我看錯：例子有寫 1K，但那一句的條件只寫了 batch 1。KV cache 的大小看 batch × 長度，不只看 batch。Intensity 的結論不受影響：100K 時整步約 2.4，離 206 還是很遠。
讀者會弄錯什麼：一個人用、前文 100K 的 agent，會以為 KV cache 可以不管；其實每一步的時間從 3.4 ms 變成 6.1 ms（約 1.8 倍），多出來的全是讀 KV cache。
建議改成：「但 batch 1、前文不長時，一步要讀的 bytes 幾乎全是 weights」
把握：高（算式）；中（要不要改，例子已經寫了 1K）

## 過頭｜#i1 ¶12（題庫：2209）
頁面寫：「第一層和 thread 的數量無關：讀進來的每個 weight 只做一次乘法和一次加法，每個 byte 上的運算太少」
來源說：只在一次服務一個請求時成立。一步同時算 B 個請求，每個 weight 讀一次用 B 次，本頁 #i3 ¶4 就這樣寫（intensity 變成約 B）。
為什麼不是我看錯：同一段的第二層有寫「同時服務的請求很少時」，第一層沒寫，讀起來像不管幾個請求都這樣。導讀的「一次只服務一個請求」離這裡太遠。
讀者會弄錯什麼：以為 decode 的第一層問題沒辦法靠加大 batch 改善，而加大 batch 正是第 3 章的第一個槓桿。
建議改成：「第一層和 thread 的數量無關：一次只服務一個請求時，讀進來的每個 weight 只做一次乘法和一次加法，每個 byte 上的運算太少」
把握：高

## 過頭｜#i1 ¶10（題庫：2112、4148、4156）
頁面寫：「控制流程很不規則的工作，例如排序或圖演算法，在 GPU 上比較難寫快」
來源說：排序在 GPU 上有現成而且很快的做法。CUB 內建 radix sort；Onesweep 在一張 A100 上每秒排 294 億個 32-bit key。　https://arxiv.org/abs/2206.01784 、https://nvidia.github.io/cccl/unstable/cub/api/structcub_1_1DeviceRadixSort.html
為什麼不是我看錯：靠比較與分支的排序（例如 quicksort）確實難寫快，但常用的 radix sort 每個 thread 做同樣的步驟，不屬於「控制流程很不規則」。課程筆記把 sort 列在「適合用 CUDA C++ 自己控制 thread」的工作，沒有說它在 GPU 上慢。
讀者會弄錯什麼：把排序搬回 CPU 做，多一趟資料來回，其實呼叫函式庫就好。
建議改成：「控制流程很不規則的工作，例如圖演算法，在 GPU 上比較難寫快」（只刪「排序或」）
把握：中

## 連結失效｜NVML 的 utilization 定義（不在這幾章，在頁尾〈原文出處〉，docs/l10.html 1842 行）
舊：https://docs.Nvidia.com/deploy/nvml-api/structnvmlUtilization__t.html （轉到 latest/ 之後 404）
新：https://docs.nvidia.com/deploy/nvml-api/latest/api/structnvmlUtilization__t.html （200，頁尾 2026-12-18 更新）
內容還撐得住：gpu 欄位仍是上一段取樣期間內，有一個以上 kernel 在跑的時間百分比；memory 欄位仍是記憶體在讀寫的時間百分比。導讀與第 5 章「nvidia-smi 的 100% 只代表有 kernel 在跑」成立。
把握：高

## 連結失效｜CUDA C++ Programming Guide（不在這幾章，在頁尾〈原文出處〉，docs/l10.html 1837 行）
舊：https://docs.nvidia.com/cuda/cuda-c-programming-guide/ （404）
新：https://docs.nvidia.com/cuda/cuda-programming-guide/index.html （200，v13.5）。文件改名為 CUDA Programming Guide，連結文字也要拿掉「C++」。
內容還撐得住：warp、SIMT、divergence、切換 warp 沒有成本，都在 3.2 節 https://docs.nvidia.com/cuda/cuda-programming-guide/03-advanced/advanced-kernel-programming.html ；每個 SM 64 個 warp、2,048 個 thread 在 5.1 節。
順帶：docs/l10b.html 1431 行的 `…/cuda-c-programming-guide/index.html#cuda-graphs` 會轉到新的首頁，但跳不到 CUDA Graphs；現在的網址是 https://docs.nvidia.com/cuda/cuda-programming-guide/04-special-topics/cuda-graphs.html
把握：高

## 重開過的來源

https://www.nvidia.com/en-us/data-center/h200/ 　H200 SXM：141 GB、4.8 TB/s、FP32 67、BF16 1,979（with sparsity，dense 是一半）
https://www.nvidia.com/en-us/data-center/h100/ 　H100 SXM：3.35 TB/s、FP32 67、BF16 1,979、FP8 3,958（with sparsity）
https://www.nvidia.com/en-us/data-center/a100/ 　A100 80GB SXM：2,039 GB/s、FP32 19.5、BF16 312（dense）
https://www.nvidia.com/en-us/data-center/dgx-b200/ 　8 張合計 1,440 GB、64 TB/s；FP4 dense 72 PFLOPS
https://www.nvidia.com/en-us/data-center/hgx/ 　HGX B200：BF16 36 PFLOPS（sparse，dense 減半）、FP32 600 TFLOPS；HGX B300：FP4 dense 108 PFLOPS；HGX Rubin NVL8：FP32 1,040 TFLOPS、合計 130 TB/s
https://www.nvidia.com/en-us/data-center/vera-rubin-nvl72/ 　Rubin 每顆：288 GB HBM4、19.2 TB/s、BF16 4、FP8 17.5、NVFP4 35 PFLOPS（dense）、FP32 130 TFLOPS
https://www.servethehome.com/?p=106378 　Rubin 初步與出貨規格對照：NVL72 每顆 22 → 19.2 TB/s，NVL8 整台 176 → 130 TB/s
https://www.amd.com/en/products/accelerators/instinct/mi350/mi355x.html 　MI355X：FP32 157.3 TFLOPs、BF16 2.5、FP8 5、MXFP4 10.1 PFLOPs（dense）、8 TB/s
https://www.amd.com/en/products/processors/server/epyc/4th-generation-9004-and-8004-series/amd-epyc-9554.html 　64 核、128 thread、DDR5-4800 12 channel、460.8 GB/s
https://developer.nvidia.com/blog/nvidia-hopper-architecture-in-depth/ 　H100 SXM5：132 個 SM、16,896 個 FP32 core、528 個 Tensor Core、50 MB L2、每個 SM 256 KB
https://developer.nvidia.com/blog/inside-nvidia-blackwell-ultra-the-chip-powering-the-ai-factory-era 　Blackwell Ultra：dense NVFP4 15 PFLOPS、288 GB、8 TB/s
https://docs.nvidia.com/cuda/cuda-programming-guide/03-advanced/advanced-kernel-programming.html 　in-order、沒有 branch prediction；分支逐條跑；切換 warp 沒有成本
https://docs.nvidia.com/cuda/cuda-programming-guide/05-appendices/compute-capabilities.html 　9.0：每個 SM 64 個 warp、2,048 個 thread、64K 個 32-bit register、shared memory 最多 228 KB
https://docs.nvidia.com/cuda/cuda-programming-guide/01-introduction/introduction.html 　GPU 的電晶體多給運算，CPU 多給 cache 與流程控制
https://arxiv.org/html/2402.13499 　Luo 等 2024，H800：shared 29、L1 40.7、L2 263、global memory 478.8 cycles，頁面的「約 500」依這篇
https://arxiv.org/html/2501.12084 　同一組人的後續版，換量法後 H800 global memory 是 656 cycles；頁面寫「約」，沒報
https://arxiv.org/abs/2206.01784 　Onesweep：A100 上 29.4 GKey/s（256M 個隨機 32-bit key）
https://docs.nvidia.com/deploy/nvml-api/latest/api/structnvmlUtilization__t.html 　NVML 新網址，定義沒變
G80 的 345.6 GFLOP/s 沒有找到官方頁直接寫；128 × 1.35 GHz × 2 重算得到，86.4 GB/s 有多家評測，對得上頁面的「約」
