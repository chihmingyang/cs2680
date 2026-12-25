# l10b-1 查證結果：不是 OK 的（#top、#tldr、#i1、#i2）

## 錯｜#i2 ¶8、#i2 圖4 說明（題庫 k42.7 也寫「依 Dao 等（2022）的演算法重畫」）
頁面寫：Dao 等人 2022 年的 FlashAttention 把 Q 切成幾塊，每塊 Q_i 留在晶片上，再一塊一塊讀進 K、V，邊算邊累加；圖說「依 Dao 等（2022）的演算法重畫」。
來源說：2022 年的 Algorithm 1 迴圈順序相反：外圈讀 K_j、V_j，內圈才換 Q_i，而且每算一塊就把 O_i、ℓ_i、m_i 寫回 HBM。頁面畫的「Q_i 留著、O_i 只寫回一次」是 FlashAttention-2（2023）的 Algorithm 1；FA2 3.2 節寫明對調了順序（"outer loop over row blocks and inner loop over column blocks"），並說這和原論文相反。　https://arxiv.org/html/2205.14135 （Figure 1、Algorithm 1）、https://arxiv.org/html/2307.08691 （3.1.1、3.2 節）
為什麼不是我看錯：兩篇的 Algorithm 1 逐行對過；2022 年那篇的 Figure 1 圖說也寫外圈走 K、V。圖和滑桿的步驟本身是對的（FA2 起的做法），錯的是出處。
讀者會弄錯什麼：拿 2022 年的論文或舊 code 對照會對不起來；也看不出 FA2 能沿 token 切成好幾個 block，正是因為對調之後每塊 Q_i 各自獨立。
建議改成：
- #i2 ¶8：Dao 等人 2022 年的 FlashAttention 把 Q、K、V 都切成塊，一次只算一小塊分數，邊算邊累加。下面畫的是第二版（2023）起的順序：Q 的一塊 Q_i 留在晶片上，再一塊一塊讀進 K、V（2022 年那一版反過來，先固定 K、V 的一塊，累計值每次都要寫回 HBM）：
- #i2 圖4 說明：……依 FlashAttention-2（Dao，2023）的演算法重畫。
把握：高

## 錯｜#i2 表2 列2 ‹修法›（FA2）
頁面寫：online softmax 的換算少做幾次
來源說：FA2 省掉的是「每一塊都除以總和 ℓ」：改成保留沒除過的 O，最後才除一次。乘上 e 的（舊 m − 新 m）次方那一步，每一塊照做（Algorithm 1 第 9、10 行）。　https://arxiv.org/html/2307.08691 （3.1.1 節）
為什麼不是我看錯：論文把除以 ℓ 也叫 rescale，所以翻成「換算」；但頁面在 ¶10 把「換算」定義成乘 e 的次方，¶15 又說少做這一步是 FA4 的貢獻。照頁面的定義，FA2 這一格就錯了，也和 FA4 重複。
讀者會弄錯什麼：以為 FA2 已經會跳過 rescale，分不出 FA2 和 FA4 各省了什麼；也不知道 ¶10 的寫法（最後 O = o ÷ ℓ）就是 FA2 的改進。
建議改成：一個 head 的工作再沿 token 的方向切成好幾個 block；除以總和 ℓ 留到最後做一次（〈Online softmax〉的寫法就是這一版）
把握：高

## 錯｜#i2 ¶15
頁面寫：每換算一次要算一次 e 的次方，同樣占用 exp 單元。
來源說：論文講的代價是另一項：把已經累加的 O 整列乘上那個倍率（"requires a vector multiplication"）。　https://arxiv.org/html/2603.05451 （3.1.4 節）
為什麼不是我看錯：算倍率確實要一次 exp，但每列只有一次。重算一塊 128 × 128 的 tile：softmax 要 16,384 次 exp，換算只多 128 次（0.8%），卻要多 128 × 128 = 16,384 次乘法，用的是 FMA 單元。
讀者會弄錯什麼：以為跳過換算是在替 exp 單元減負；實際上它幾乎不影響 exp，省的是一般運算單元的乘法。
建議改成：FA4 也少做 rescale，也就是上面 online softmax 那一步換算；每換算一次，已經累加的 o 要整列乘上同一個倍率（一列 128 個數字就是 128 次乘法），占用的是 FMA 單元。
把握：高

## 錯｜#i1 註 n-sass code1 內容（題庫的「三條編譯路徑」那一條也有）
頁面寫：host 端：GCC、Clang 或 MSVC 編出 host object，linker 把 SASS 和 PTX 包成 fatbin 放進執行檔
來源說：fatbin 在編譯階段就由 nvcc 做好，嵌進 host object；link 階段加的是 CUDA runtime library。　https://docs.nvidia.com/cuda/cuda-compiler-driver-nvcc/index.html （1.1.2 節）
為什麼不是我看錯：分開編譯時 nvcc 另有 device link，但那是連 device code，也不是由 host linker 打包 fatbin。課程筆記只寫「linker → executable with a fatbin」，沒說是 linker 包的。
讀者會弄錯什麼：想多支援一代 GPU，會去改 link 的參數；要改的是編譯時的 -gencode。影響小，但一句就能改對。
建議改成：host 端：nvcc 把 SASS 和 PTX 包成 fatbin，嵌進 GCC、Clang 或 MSVC 編出的 host object，再 link 成執行檔
把握：高

## 過頭｜#i2 ¶2（題庫 k39.6、k39a 也有；GPU Basics #i2 ¶15 有類似的一句）
頁面寫：memory-bound 的 kernel 只能靠少搬資料變快
來源說：這句只在頻寬已經跑滿時成立。同一頁第 3 章就有反例：split-KV 搬的 bytes 沒變少，讓 4 個 SM 一起讀，時間約 1/4（#i3 圖3）；megakernel 把 HBM 頻寬從約 50% 用到 78%，頁面還寫「decode 是 memory-bound，頻寬用得越滿就越快」（#i3 ¶10）。後者的原文：https://hazyresearch.stanford.edu/blog/2025-05-27-no-bubbles （來源紀錄 l10.md 有引文，這次沒重開）
為什麼不是我看錯：〈前情〉的表用 intensity 低於 206 定義 memory-bound，沒有要求頻寬跑滿。題庫 k39a 的題幹有寫 DRAM activity 接近 100%，所以題目本身成立，只有解說那句太絕對。
讀者會弄錯什麼：decode attention 是 memory-bound，就以為除了少搬以外沒有辦法，錯過先看頻寬用了幾成、再把工作分給更多 SM。
建議改成：memory-bound 的 kernel，頻寬跑滿之後只能靠少搬資料變快（還沒跑滿時，讓更多 SM 一起讀也會變快，第 3 章講）
把握：高

## 過頭｜#i1 ¶7、#i1 圖7 內容（第三問）
頁面寫：它在兩種情況下幫不上忙（程式照跑，但沒有變快）……這時才需要往下一層。流程圖：只是幾個 op 沒合成一個（fuse）？是：用 Triton 或 Helion，幾小時。
來源說：依資料決定的 if 造成的切斷叫 graph break，PyTorch 文件的解法是改 PyTorch 的寫法：用 `torch.cond` 取代 if，或把條件移到外面；用 `TORCH_LOGS="graph_breaks"` 看斷在哪裡。切開之後，每一段照樣編譯、照樣 fuse，只是少了跨段的機會。　https://docs.pytorch.org/docs/2.8/torch.compiler_troubleshooting.html 〈Data-dependent operations〉、https://docs.pytorch.org/docs/2.8/torch.compiler_faq.html 〈Graph Breaks〉
為什麼不是我看錯：頁面對第二種情況（op 慢在自己裡面）說往下一層，大致成立；但「這時」把兩種都包進去。頁面自己的 code2 也寫 max-autotune 會搜尋矩陣乘法的寫法，所以單一個 GEMM 也不是完全幫不上忙。
讀者會弄錯什麼：看到幾個 op 沒有 fuse，就花幾小時寫 Triton；其實可能是一個 if 切斷了圖，改幾行 PyTorch 就好。
建議改成：
- #i1 ¶7：「幫不上忙（程式照跑，但沒有變快）」改「幫得少（程式照跑，但沒有預期的快）」；最後一句改「第一種先改 PyTorch 的寫法（例如把 if 換成 torch.cond；設 TORCH_LOGS="graph_breaks" 會印出斷在哪裡），改不掉再往下一層；第二種才直接往下。」
- #i1 圖7 第三問的出口：「先修 graph break；修不掉用 Triton、Helion（幾小時）」（圖上的字與 aria-label 一起改）
把握：高

## 過頭｜#i2 ¶14（題庫 k44.5 與 FA4 那一題的 key 也有）
頁面寫：前三版和標準寫法只差浮點捨入
來源說：FA3 用 BF16、FP16 時成立（論文量到誤差和 FA2 相同）；它的 FP8 版另有量化誤差，論文用 block quantization 與 incoherent processing 去壓低它，比的對象也是別的 FP8 做法。　https://arxiv.org/html/2407.08608 （1 節、3.3 節、4.3 節）
為什麼不是我看錯：同一頁的表2 列3 把 FP8 列為 FA3 的修法，讀者會認為 FP8 也包含在「前三版」裡。
讀者會弄錯什麼：打開 FA3 的 FP8，以為輸出和原來一樣，不重新驗證 model 的品質。
建議改成：前三版用 BF16、FP16 時和標準寫法只差浮點捨入（FA3 的 FP8 版另有量化誤差），FA4 的這一部分是近似值，……
把握：高

## 過頭｜#i1 code2 內容（題庫〈torch.compile 在第一次呼叫時才編譯、之後重用〉也有）
頁面寫：# 第一次呼叫時才編譯，之後重用
來源說：之前編好的版本不適用於這次的輸入時（guard failure，常見的是形狀變了），會再編一次；預設重編超過 8 次就退回沒編譯的執行方式。　https://docs.pytorch.org/docs/2.8/generated/torch.compile.html
為什麼不是我看錯：預設會在第一次重編時改產生較動態的 kernel，所以不是每個新長度都重編；但第二種形狀出現時還是要等一次。
讀者會弄錯什麼：上線前只用一種長度暖機，第一個不同長度的請求又卡一次編譯。
建議改成：# 第一次呼叫時才編譯，之後重用；輸入的形狀變了可能要再編一次
把握：中

## 過頭｜#i1 圖1 說明（題庫〈CPU 只有在需要結果的呼叫〉那一條也有）
頁面寫：只有需要結果的呼叫（例如把資料搬回 host 的 cudaMemcpy）才等 kernel 做完
來源說：從一般（pageable）的 host 記憶體搬進 GPU 的 `cudaMemcpy`，也會先等 stream 裡前面的工作做完才開始搬。　https://docs.nvidia.com/cuda/cuda-runtime-api/api-sync-behavior.html
為什麼不是我看錯：圖上兩次 H→D 都在 launch 之前，所以圖沒錯；錯在圖說的「只有」。¶3 的說法（同步的呼叫）是對的。
讀者會弄錯什麼：迴圈裡一邊跑 kernel、一邊用 cudaMemcpy 送下一批，以為兩件事會重疊，其實 CPU 停在那一行；要重疊得用 cudaMemcpyAsync 加 pinned memory 與另一個 stream。
建議改成：同步的呼叫（例如 cudaMemcpy）才等 kernel 做完，錯誤也到這時才回報。
把握：中

## 過期｜#i1 ¶9
頁面寫：（Helion）寫法像 PyTorch 加上 tile，編譯成 Triton，再自動搜尋 tile 大小、迴圈順序這些設定
來源說：2025-10 的 blog 是這樣；現在 Triton 是預設後端，另有 TileIR、CuTe 等後端，官方建議 B200、B300 用 CuTe 後端（還在 beta），效能較好。　https://github.com/pytorch/helion 、https://helionlang.com/
為什麼不是我看錯：README 有一張後端對照表，Triton 標 default。Beta 的日期（2025-10-22）沒錯。
讀者會弄錯什麼：在 B200 上用預設的 Triton 後端，量到的速度偏低，就認為 Helion 不夠快。
建議改成：寫法像 PyTorch 加上 tile，預設編譯成 Triton（B200、B300 上官方建議改用還在 beta 的 CuTe 後端），再自動搜尋……
把握：高

## 重開過的來源
https://arxiv.org/html/2205.14135　Algorithm 0（S、P 寫回 HBM）、Algorithm 1（外圈 K、V）；Figure 2：HBM 40.3 對 4.4 GB
https://arxiv.org/html/2307.08691　FA2：對調迴圈、最後才除以 ℓ；約 2×、50–73%；一個 head 一個 block 是第一版
https://arxiv.org/html/2407.08608　FA3：FP16 740 TFLOP/s、75%；FP16 誤差和 FA2 相同，FP8 有量化誤差
https://arxiv.org/html/2603.05451　FA4：2.2 節的每 cycle 吞吐、Table 1 的 1,024／768／1,024、3.1.4 節的 rescale、Figure 4 的 1.1–1.3×
https://docs.pytorch.org/docs/2.8/generated/torch.compile.html　三個 mode 的說明、guard failure 重編、上限 8 次
https://docs.pytorch.org/docs/2.8/torch.compiler_troubleshooting.html　graph break 的成因與 torch.cond 的改法
https://docs.pytorch.org/docs/2.8/torch.compiler_faq.html　加速來源以 fusion 為首；看不到加速主要因為 graph break 太多
https://pytorch.org/blog/helion/ 、https://github.com/pytorch/helion 、https://helionlang.com/　2025-10 beta；現在的後端對照表
https://docs.nvidia.com/cuda/cuda-runtime-api/api-sync-behavior.html　哪些 memcpy 會同步；launch 非同步（2026-12-03 更新）
https://docs.nvidia.com/cuda/cuda-programming-guide/02-basics/asynchronous-execution.html　2.5.4.2：錯誤到 stream 同步才傳回（舊的 cuda-c-programming-guide 網址現在是目錄頁）
https://docs.nvidia.com/cuda/cuda-programming-guide/05-appendices/compute-capabilities.html　每 block 最多 1,024 thread、warp 32
https://docs.nvidia.com/cuda/cuda-programming-guide/01-introduction/cuda-platform.html　cubin、fatbin、PTX 的 JIT 與快取
https://docs.nvidia.com/cuda/cuda-compiler-driver-nvcc/index.html　fatbin 在編譯時嵌進 host object
https://docs.nvidia.com/cuda/tile-ir/latest/sections/optimization_guide.html　`tileiras … input.tilebc -o output.cubin`：補上來源紀錄裡「tileiras 沒查到出處」那一筆
https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/index.html　32-byte transaction；block 取 warp 倍數、128–256 起試
https://docs.nvidia.com/cuda/hopper-tuning-guide/index.html　shared memory 最多 228 KB、TMA、warp specialized
https://www.nvidia.com/en-us/data-center/h200/　4.8 TB/s；PCIe Gen5 雙向 128 GB/s；BF16 1,979 是 sparsity 的數字，dense 是 989
https://github.com/NVIDIA/cuda-samples/blob/03309a2d4275a9186b748e033ee5f90a11492a2f/Samples/0_Introduction/vectorAdd/vectorAdd.cu　和頁面的 code 一致
https://triton-lang.org/main/getting-started/tutorials/01-vector-add.html　和頁面的 code 一致
https://github.com/NVIDIA/cutlass 、https://github.com/Dao-AILab/flash-attention　CUTLASS 4.9 的定位；FA3 給 Hopper，FA4 給 Hopper 與 Blackwell
https://arxiv.org/html/2501.12084　H800 實測 HBM 延遲 656 clocks（1.98 GHz 約 330 ns）。〈前情〉與 GPU Basics 寫約 250 ns，量級對，判 OK；要不要調由查 GPU Basics 的人決定
https://docs.nvidia.com/dl-cuda-graph/latest/cuda-graph-basics/cuda-graph.html　404 那一份現在的網址（中間多了 latest）。連結只在 #wrap，不在這份工作單；stream capture 範例還在，但 cudaGraphInstantiate 是舊的五個參數寫法
