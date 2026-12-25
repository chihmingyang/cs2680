# 可讀性審查：l10.html（#i3、#i4、#i5）　2026-12-25　審了 3 章 170 個單位
BLOCK 15　NIT 5

BLOCK [#i3 ¶3]
  我讀到的：decode 卡在搬 bytes，所以三個槓桿（batch、降低精度、少讀 KV cache）動的都是 bytes。
  靠：只靠主張、例子對不上
  R16 主張是「能動的都是 bytes」，但三個裡的第一個 batch（¶4）沒有少搬任何 byte，它是「一份 weights 讀一次給 B 個 token 用」，動的是 intensity。第 2 章 ¶15 分成「少搬 bytes」和「讓每個 byte 多用幾次」兩種，這裡併成一句「都是 bytes」，batch 這一項我對不回去。

BLOCK [#i3 ¶6]
  我讀到的：第三個槓桿是讓 KV cache 變小（例如 GQA），少讀一點。
  靠：後面的單位
  R13 讀到這裡，我手上只有第 2 章 ¶18 的數字：batch 1 時 weights 16 GB、KV cache 只有 0.13 GB，bytes「幾乎全是 weights」。照這個數字，少讀 KV cache 不該是槓桿。它為什麼算槓桿，要到 ¶7–¶11（batch 加大、context 變長之後 KV cache 占八成）才知道。
  R9 這一項沒寫「KV cache 什麼時候會大到值得減」。

BLOCK [#i3 圖1 說明]
  我讀到的：圖上 GQA 那條線是用 Llama 3 70B 的設定算的，8B 的值是 4。
  靠：照位置對齊
  R12「8B 是 4」的 4 沒有標籤。我是回頭對第 2 章前情註的「8B g = 4、70B g = 8」，再對圖裡「GQA 約 8」，才猜它是 8B 那條線的 intensity（也可能是 g）。

BLOCK [#i3 ¶8]
  我讀到的：batch 越大，一步 decode 的時間越來越由讀 KV cache 決定。
  靠：後面的單位
  R9「所以」前面的圖 1 畫的是 intensity（weights 的線上升、attention 的線不動），結論講的卻是「時間」。中間少一步：weights 的 bytes 不隨 batch 變、KV cache 的 bytes 隨 batch 等比例變多，所以總 bytes 裡 KV cache 的比例上升。這一步寫在後面的 ¶9 和圖 2。
  R13 沒有 ¶9、圖 2，從 intensity 的平線推不出「時間由 KV cache 決定」。

BLOCK [#i3 ¶15]
  我讀到的：要讓每個 expert 分到夠多 token，得把所有 GPU 上的請求加起來，湊成很大的總 batch。
  靠：後面的單位
  R13 為什麼忽然出現「所有 GPU」，這裡沒說。前面 ¶12–¶14 都在一張 GPU 上講。要到 ¶16「把 expert 分到 144 張 GPU 上，每個 token 送到放著它所選 expert 的 GPU」才知道 expert 是分散放在不同 GPU 上、token 會跨 GPU 送。
  R9 沒寫為什麼一張 GPU 自己把 batch 加大不行（理由「KV cache 要放得下、延遲不能太長」只寫在圖 5 裡）。

BLOCK [#i3 圖5 內容]
  我讀到的：GPU 少時送到同一個 expert 的 token 很少；144 張 GPU 都往同一個 expert 送，它收到的 token 才夠多；每個 expert 要約 206 個，總 batch 約 6,600。
  靠：後面的單位
  R2「token 從 GPU 送到一個 expert」：這個 expert 在哪裡？在某一張 GPU 上，還是每張都有一份？圖裡的 GPU「各有自己的 batch」，又說 token 被「送過來」，我分不出這些 GPU 是放請求的、放 expert 的，還是兩者都是。要靠 ¶16 才定得下來。

BLOCK [#i3 ¶17]
  我讀到的：MoE 省的是 FLOP，但 decode 卡在 bytes；bytes 要靠一份 weights 給很多 token 用，batch 被 expert 分掉後每個只剩一小份，所以要很大的總 batch；expert parallelism 就是為了湊大總 batch。
  靠：我自己的知識
  R9「它省下的是 FLOP」前面沒有寫過。¶12 只說每個 token 只送到其中幾組 expert，沒說這樣做的目的或效果是每個 token 少算 FLOP；¶14 只說 weights 沒變少。MoE 省 FLOP 是我自己補的。

BLOCK [#i4 圖1 說明]
  我讀到的：NVLink 直接從 GPU 晶片本體接出去，不走 HBM；資料來自 Hopper whitepaper 和 H200 datasheet。
  靠：我自己的知識
  R3「GPU die」的 die 第一次出現，沒解釋。它的解釋在本章最後的 n-chips 表（「運算晶片（die）」），在這之後很遠。

BLOCK [#i4 ¶8]
  我讀到的：A、B 的每個值在 Tensor Core 裡會被用好幾次。
  靠：我自己的知識
  R2「在單元裡」的單元指哪個？前面「運算單元」是 FP32 core 那類電路的總稱，這裡應該是 Tensor Core，要自己判斷。
  R9 這四項（¶6–¶9）是在回答 Tensor Core 為什麼快，但這一項只說了「重複用」，沒說重複用換到什麼（少讀幾次資料？少占 register？）。第 2 章的 reuse 講的是從 HBM 搬的 bytes，這裡是晶片內的 operand，我接不上。

BLOCK [#i4 ¶9]
  我讀到的：Tensor Core 支援較低精度的格式，operand 變小、每秒算得更多，累加時用較高精度。
  靠：這個單位加前文
  R3 FP16 第一次出現，沒解釋，也沒說它和 BF16 差在哪（前文只定義過 BF16、FP32、FP8、FP4）。下一張表又有「FP16 純量」一列，我不知道它和 BF16 是不是同一種東西。

BLOCK [#i4 ¶10]
  我讀到的：這個速度只有矩陣乘法拿得到；下表列 H200 各種運算單元的峰值。
  靠：後面的單位
  R3「dense peak」沒解釋。它的解釋在第 5 章 ¶4（「也就是不算 sparsity 的峰值」）。
  R10 dense 在第 3 章圖 4 剛被定義成「dense model（不是 MoE 的一般 model）」，這裡的 dense 是另一個意思（矩陣不稀疏），同一個詞兩個意思，沒有一句話分開。

BLOCK [#i4 表1 列3 ‹單元›]
  我讀到的：FP16 的非 Tensor Core 運算也跑在 FP32 core 上，一次算兩個 FP16，峰值 134 TFLOP/s。
  靠：後面的單位
  R3「純量」沒解釋。我猜它指「不走 Tensor Core、在 FP32 core 上算」，這是對照列 1、列 2 的「Tensor Core」自己推的。
  R13「也在 FP32 core 上」的「也」指向下一列（FP32 純量），那一列還沒讀到。

BLOCK [#i4 圖6 內容]
  我讀到的：寫法直接的 kernel 每個 SM 只有 4 KB 在路上，全晶片 541 KB，只拿到 2.2 TB/s；要 1.2 MB 在路上才拿得到 4.8 TB/s。
  靠：這個單位加前文
  R15「是 peak 的 45%」：peak 在本章 ¶1 被寫成「算力（peak）」，整頁的 peak 都是 989 TFLOP/s 那個算力峰值；這裡的 peak 是頻寬 4.8 TB/s。我是自己算 2.2 ÷ 4.8 才確定它指頻寬。

BLOCK [#i4 註 n-datapath 表1 列6 ‹H200 / Hopper›]
  我讀到的：Hopper 這一代新增的搬資料功能是 TMA 和 cluster（同一列 Blackwell 是 TMEM 和 2-SM MMA）。
  靠：後面的單位
  R13 cluster、TMEM 在這一格第一次出現，沒有任何說明；TMA 在正文 ¶17 只有「一條指令搬一整塊」，全名沒出現。三個詞的解釋都在表後面的 ¶6–¶8。同一列只有 2-SM MMA 寫了「見下面」。

BLOCK [#i5 ¶4]
  我讀到的：MFU 是 model 實際每秒做的 FLOP 除以 Tensor Core 的峰值；分子推論時每個 token 算 2N，訓練約 6N；例子是 H100 跑 Llama 2 70B、每張每秒 3,040 token。
  靠：這個單位加前文
  R18 這一段第一次出現的名詞有 MFU、forward、backward、dense peak、sparsity 五個，又並列 2N、4N、6N 和例子的 8 張、70B、3,040 兩組數字。我要自己排成「分子怎麼算／分母怎麼算／例子的數字」三格才讀得完。
  R2「8 張 H100」之後的算式都是「每張」，8 這個數字後面沒有再用到，我不知道它要我注意什麼；3,040 個 token 是 prefill 讀進的還是 decode 產生的也沒說（前一句才說兩種都算）。

NIT [#i3 ¶14]
  我讀到的：batch 64 時共挑 512 次 expert，256 個 expert 大多被挑到，weights 大半要讀，但每個 expert 平均只算 2 個 token。
  靠：這個單位加前文
  R11「大多數 expert 都至少被挑到一次」要我自己拿 64 × 8 = 512 去和 ¶13 的 256 比；「平均 2 個」要回 ¶13 套 B ÷ 32。

NIT [#i3 圖5 說明]
  我讀到的：這張圖是示意，黃色格子的數量不是實際 token 數。
  靠：這個單位加前文
  R8 圖說講「黃色的格」，圖的內容描述裡沒有黃色（只提到深紅的 expert），我對不上黃色格是 token 還是別的。

NIT [#i4 ¶6]
  我讀到的：Tensor Core 的乘法器、加法器直接排成一塊 tile 的形狀，資料流過就算完，中間值不必進出 register。
  靠：這個單位加前文
  R7 ¶6–¶9 是四個並列的項，前面沒有一句說這四項是什麼的清單。¶5 結尾是「一條指令處理一整塊：」加一張圖，接著直接是「專用的電路。」我讀到 ¶10「代價是……」才確定這四項是「Tensor Core 快的四個原因」。

NIT [#i5 code2 說明]
  我讀到的：這條指令用 DCGM 一次印出 nvidia-smi 那個數字和四個 counter。
  靠：這個單位加前文
  R8「表上的五欄」：上面那張表是五「列」（每列一個 counter），欄只有三個（Counter、量什麼、DCGM field）。我停了一下才對上它指的是指令輸出的五欄。

NIT [#i5 ¶20]
  我讀到的：先把 batch 加倍看時間；接近加倍表示時間花在隨 batch 變的工作上；只多一成則有兩種可能，CPU 送 kernel 的 overhead，或小 batch decode 在讀 weights，要用 timeline 分開。
  靠：這個單位加前文
  R7「不是 overhead-bound」比它的定義（「一種是 overhead-bound：時間花在 CPU 準備和送出 kernel」）早兩句出現，第一次讀到時我不知道它排除的是什麼。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i3 ¶15／圖5 內容] expert 放在哪、token 為什麼要跨 GPU 送，要讀到 ¶16 才知道；在那之前「總 batch」和「所有 GPU」是憑空出現的。
2. [#i5 ¶4] 一段裡定義 MFU、分子（推論 2N、訓練 6N）、分母（dense peak、sparsity），再塞一個例子的三個數字，要自己拆成三塊。
3. [#i4 註 n-chips 表1 列1 ‹程式怎麼寫›] 一格裡第一次出現 ROCm、CUDA、HIP、PyTorch、vLLM、SGLang、Triton 七個名字，每個都帶括號說明，括號套括號，讀完記不住哪個對哪個。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i3 ¶1]「它們的推導是 Inference Basics 的主場：」：緊接的前情註標題和內文都寫了「推導見 Inference Basics」，刪掉我還是知道去哪裡找。
- [#i4 ¶10]「代價是只有矩陣乘法拿得到這個速度。」：¶1、¶5 的小標已經說過「peak 只有矩陣乘法拿得到」，下一段 ¶11 開頭又說一次；刪掉後表格直接接在四項之後，沒有少知道一件事。
- [#i4 註 n-datapath ¶1]「進階內容，略讀即可。」：只安排閱讀，刪掉後「每一代要在路上的 bytes 都變多：」照樣接得上表。
- [#i5 ¶8]「（把每個 token 的那串數字縮放到同一個尺度的運算）」：和第 4 章 ¶5 的括號一字不差，那裡已經解釋過 normalization。
- [#i5 ¶18]「Counter 告訴你哪一類問題，兩個 profiler 告訴你在哪裡：」的前半：¶16 已經說 counter 排成三個問題、兩個 profiler 一個看 timeline 一個看單一 kernel，這一句的小標也重複了一次。
