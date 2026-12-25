# l10b 修正紀錄（2026-12-25）

兩份發現共 20 條，加一條失效連結，全改；另外順手修了兩處（CUDA Programming Guide 的連結、「演算法沒變」的措辭）。每條都重開原始來源看過，網址與原文記在 `guide/sources/l10.md` 最後一節。只動 `docs/l10b.html` 和 `guide/sources/l10.md`；段落、列表、表格、圖、紅字的數量都沒變。

| 定位 | 改／不改 | 改成什麼（或為什麼不改） | 覆核看了哪個網址 |
|---|---|---|---|
| #i2 ¶8、¶9、圖4 說明 | 改 | 圖不重畫；寫明圖照第二版（2023）的順序，2022 年那一版相反；「最多少 9 倍」標 2022 年的論文 | https://arxiv.org/html/2205.14135 、https://arxiv.org/html/2307.08691 |
| #i2 表2 列2 ‹修法› | 改 | 除以總和 ℓ 留到最後做一次（換算 e 的次方沒有少做） | https://arxiv.org/html/2307.08691 |
| #i2 ¶12（自己加的） | 改 | 「演算法沒變」改「切塊加 online softmax 的做法沒變」，因為 ¶8 現在說順序換過 | 同上 |
| #i2 ¶15 | 改 | 每換算一次，累加的 o 要整列乘一個倍率；不說佔用 exp 單元 | https://arxiv.org/html/2603.05451 |
| #i1 註 n-sass code1 | 改 | nvcc 包 fatbin、嵌進 host object，再 link | https://docs.nvidia.com/cuda/cuda-compiler-driver-nvcc/index.html |
| #i2 ¶2 | 改 | 加「頻寬已經跑滿時」，沒跑滿的指到第 3 章；紅字留在同一句 | 同頁第 3 章（推論，不靠外部來源） |
| #i1 ¶7、圖7 第三問 | 改 | 「幫不上忙」改「幫得少」；計算圖被切斷先改 PyTorch 的寫法。圖上原字加進去會頂到框，所以出口寫「先改 PyTorch 寫法，不行再寫 Triton」，Helion 只留在正文 | https://docs.pytorch.org/docs/2.8/torch.compiler_troubleshooting.html 、torch.compiler_faq.html |
| #i2 ¶14、表2 列3 | 改 | 前三版「不用 FP8 時」才只差浮點捨入；FP8 註明誤差比 FP16 大 | https://arxiv.org/html/2407.08608 |
| #i1 code2 | 改 | 註解補「輸入的形狀變了可能要再編」 | https://docs.pytorch.org/docs/2.8/generated/torch.compile.html |
| #i1 圖1 說明 | 改 | 拿掉「只有」，改「同步的呼叫」 | https://docs.nvidia.com/cuda/cuda-runtime-api/api-sync-behavior.html |
| #i1 ¶9 | 改 | 預設編譯成 Triton；2026-12 官方建議 B200 改用 CuTe（B300 同樣適用，只記在 sources） | https://github.com/pytorch/helion |
| #i3 ¶6 | 改 | vLLM、SGLang 都看 GPU 選，Blackwell 用 FlashInfer 提供的、Hopper 先選 FlashAttention | https://docs.sglang.io/advanced_features/attention_backend.html 、https://docs.vllm.ai/en/stable/design/attention_backends/ |
| #i3 ¶11、圖7 | 改 | 兩個矩陣乘法一組，前後各通訊一次；圖上字「GEMM」改「一組兩個 GEMM」，圖形不動 | https://arxiv.org/html/2406.06858 |
| #i3 ¶13 | 改 | 拆 micro-batch 的是 DeepSeek 的推論系統；傳輸速度連到 DeepEP v1.2.1 的 README | https://github.com/deepseek-ai/DeepEP/blob/v1.2.1/README.md 、open-infra-index 的 day_6 |
| #i5 圖1 | 改 | 跨櫃 RDMA 100 改 50 GB/s（100 是 GB300 的網卡） | https://docs.nvidia.com/dgx/dgxgb200-user-guide/hardware.html |
| #i3 ¶10、圖5 aria | 改 | 開了 CUDA Graphs 還是最多 50%；空檔變小但沒消失 | https://hazyresearch.stanford.edu/blog/2025-05-27-no-bubbles |
| #i3 ¶8 | 改 | 固定的多一項「直接傳給 kernel 的數值」；會變的值放 GPU 記憶體 | https://docs.nvidia.com/dl-cuda-graph/latest/cuda-graph-basics/constraints.html |
| #i4 ¶2、¶11 | 改 | 下限用「至少要做的」運算和搬運 | https://arxiv.org/html/2509.14279 |
| #i4 表1 列1 | 改 | 卻沒有同步，時間量不準。題庫 k52.2 的「只等其中一條」不改：它講的是列3 那一種漏洞 | https://metr.org/blog/2025-02-14-measuring-automated-kernel-engineering |
| #i5 ¶2、圖1 說明 | 改 | NVLink 的範圍是一台 server，NVL72 才擴大到整櫃 | https://docs.nvidia.com/dgx/dgxgb200-user-guide/hardware.html |
| #i5 圖4 說明 | 改 | 120、60 換成 DGX GB200、DGX B200 手冊；15 寫明是第三方整理。條的長度不動 | 上一個網址、https://docs.nvidia.com/dgx/dgxb200-user-guide/introduction-to-dgxb200.html 、https://intuitionlabs.ai/articles/nvidia-hgx-data-center-requirements |
| #wrap 的兩個連結 | 改 | dl-cuda-graph 加 /latest；CUDA Graphs 換到現在的章節頁 | 兩個都回 200 |

## 改到的單位

#i1 圖1 說明
#i1 code2 內容
#i1 ¶7
#i1 ¶9
#i1 圖7 內容
#i1 註 n-sass code1 內容
#i2 ¶2
#i2 ¶8
#i2 ¶9
#i2 圖4 說明
#i2 ¶12
#i2 表2 列2
#i2 表2 列3
#i2 ¶14
#i2 ¶15
#i3 ¶6
#i3 圖5 內容（只有 aria-label）
#i3 ¶8
#i3 ¶10
#i3 ¶11
#i3 圖7 內容
#i3 圖7 說明
#i3 ¶13
#i4 ¶2
#i4 表1 列1
#i4 ¶11
#i5 ¶2
#i5 圖1 內容
#i5 圖1 說明
#i5 圖4 說明
#wrap（兩個連結）

題庫的 points：k33.3、k36.3、k36.4、k36.5、k37.6、k38.7、k38.13、k39.6、k42.7、k44.1、k44.2、k44.5、k47.8、k48.5、k48.11、k49.2、k49.5、k49.7、k51.8、k54.1、k56.3、k56.5、k60.5

題目只改 why 或 key：k33a、k36a、k36b、k37c、k38c、k39a、k44b、k44c、k48b（連一個錯的選項）、k48d、k49b、k51c、k56a、x5、x6、x7

## 改了題意的題

- k49a：題幹「每個矩陣乘法前後各有一段通訊」改成「矩陣乘法兩個一組，每一組前後各有一段通訊」，一個錯的選項跟著改；答案不變。
- 翻轉題 f1–f5 沒有動到選項，成對的選項仍一字不差。

## 別頁也要改

- GPU Basics（`docs/l10.html`）#i2 ¶15（紅字那一句的後半）、題庫 2612、4700、4708 行：「memory-bound 的 kernel 只能少搬 bytes，或讓每個 byte 多用幾次」少了「頻寬已經跑滿時」。

## 要主線決定

沒有。

## 第一輪審查後（2026-12-25）

3 個 BLOCK、5 個 NIT 全修；段落、列、圖格、紅字的數量沒變。FA2、FA4 兩條重開論文確認過方向。

| 定位 | 改成什麼 | 看了哪個網址 |
|---|---|---|
| BLOCK #i1 圖7 | 第三問改「沒 fuse 或 op 本身慢，Triton 夠用？」，出口改「沒 fuse 先改 PyTorch，不行再寫 Triton（幾小時）」。加「Triton 夠用？」是因為只寫「op 本身就慢」的話，GEMM 也會停在這一問，走不到 CUTLASS。aria-label、k38.7、k38c 的 why 同步；¶7、¶10、圖說本來就對得上，沒動 | 站內一致，不靠外部來源 |
| BLOCK #i2 ¶12 | FA2「提高平行度，並減少矩陣乘法以外的運算」；k44.1 同步 | https://arxiv.org/html/2307.08691 |
| BLOCK #i2 ¶14 | 誤差比 FP32 的捨入大、比 BF16 的捨入小，論文認為夠準；沒有評估 model 的品質，換上之前最好自己驗一次（本文的判斷）。「前三版不用 FP8 時…」整句拿掉（FP8 誤差較大留在表2 列3）。k44.5、k44.6、k44b 的 key 同步 | https://arxiv.org/html/2603.05451 3.1.3 節、Table 2 |
| NIT #i1 ¶9 | CuTe 那句縮短，寫明是 Helion 的說明建議的；「還在 beta」拿掉，只留在 sources | https://github.com/pytorch/helion |
| NIT #i3 ¶6 | 補過渡：FlashAttention 也處理得了長短不一的請求和散開的頁，所以兩個 engine 都看 GPU 選 | https://github.com/Dao-AILab/flash-attention |
| NIT #i3 ¶13 | 「幾個 expert（DeepSeek-V3 是 8 個）」；k49.7 同步 | https://arxiv.org/html/2412.19437 |
| NIT #i4 ¶2 | 量錯補成「不是計時錯，就是該算的沒算完」；題庫的「量錯」照舊 | 同章表1 |
| NIT #i5 圖4 說明 | 寫明 DGX 是 NVIDIA 裝同樣 GPU 的整機，60 是一櫃四台 | 前面查過的兩份手冊 |
| 可刪 #i2 圖4 說明第二句、#i3 ¶8 reduce-overhead 半句 | 刪；k42.7、k48.11 同步 | — |

主線改過的 k36b、k37c、k38c：題幹與選項沒動，圖7 改完之後三題的答案都還成立。

這一輪改到的單位：#i1 ¶9、#i1 圖7 內容、#i2 圖4 說明、#i2 ¶12、#i2 ¶14、#i3 ¶6、#i3 ¶8、#i3 ¶13、#i4 ¶2、#i5 圖4 說明
