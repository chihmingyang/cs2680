# L14 第一輪 TRIAGE（2026-12-20，作者：寫 L14 的 subagent）

BLOCK 50：fix 49、strict 1、needs-source 0。修法順序照 skill 第 3 步：刪 → 搬進圖表 → 合併名字 → 補字。

## 導讀（4）
- [#tldr ¶1] fix：拿掉 Hugging Face、model card，H200 寫成「一張記憶體 141 GB 的 GPU（H200）」，「原本每個用 16 bit 存」，版本名字只留三個；刪「整張卡塞滿」。
- [#tldr ¶3] fix：先一句講 request 分 prefill、decode 兩段，再三條平行的「卡在 X：量化 Y」；補「讀的少一半，最多快一倍」與「乘法的兩邊都低 bit 才變快」；context 改成「對話很長」。
- [#tldr ¶4] fix：只用「格點」一個詞，補「bit 數決定有幾個格點」；「整組」改成「一組數字共用一排格點」；名字只留 AWQ、K（都對得回 ¶1）；「很快」改成「再降到 3 bit、2 bit…明顯不同」。
- [#tldr ¶5] fix：perplexity 改成「說明頁上的分數…快篩」；補逐題比的理由；「一步的時間」改成「prefill 和 decode 的時間」，不會縮的部分舉一個例子。刪「速度也一樣：」。

## 第 1–3 章（23）
- [#i1 標題] fix：章名改成「少搬 bytes，矩陣乘法的 peak 變高」，不用 FLOPs。
- [#i1 ¶1] fix：改成「兩樣收益要量化不同的東西才拿得到，所以最後一節講三個對象」。
- [#i1 註 n-prev batch] fix：前情表加 Batch 一列；1.2 第一次用到時半句定義。
- [#i1 圖1 說明] fix：圖說改成「8-bit 的 weights 是 70 GB、4-bit 是 35 GB」；decode 為什麼由 weights 決定的那一段搬到圖前面。
- [#i1 ¶4] fix：刪「式子只有一條除法」。
- [#i1 表2 FP8] fix：表前半句「FP8、FP4 是 8 bit、4 bit 的浮點格式（第 2 章）」；「格式每降一級」改成「bit 數每減半」。
- [#i1 ¶7] fix：刪 INT8 那一句；sparsity 改成白話的括號（規格表印的是 2 倍、假設一半是 0）。
- [#i2 ¶1] fix：全頁「格子」改掉。格點 = 一個可用的值，grid = 一排格點合起來；¶1 定義，圖與圖說一起改。
- [#i2 ¶4] fix：改成「下圖的上半是一組 6 個 weight，最大 0.40；下半再多一個 2.4」。
- [#i2 ¶6] fix：exponent 改講「選哪個翻倍的區間」、mantissa「把區間切成等分」；刪「減 7」與位移。
- [#i2 圖2 內容] fix：圖上半改成「exponent 選 4 到 8 這個區間；mantissa 切 8 等分選第 2 格；4 + 2 × 0.5 = 5.0」，數線上標出 5.0；圖說的「40 個以上」改成「0.5 到 8 之間 32 個」。
- [#i2 ¶8] fix：不寫 BERT，寫「一個語言 model、滿分 100」，數字改成差距（掉 0.1、掉 11.3）。
- [#i2 ¶9] fix：「一篇叫 LLM.int8() 的論文量到」。
- [#i2 ¶10] fix：重算，改成一張三列的表（單邊格點數 ÷ outlier 的倍數：INT4 6 倍 → 1、INT8 6 倍 → 21、INT8 20 倍 → 6），結論從表讀。
- [#i3 ¶1] fix：刪 GGUF；「第一條和第三條」改成寫名字。3.2、3.3 提到 GGUF 的地方加括號指 7.2。
- [#i3 圖1 說明] fix：「把 weights 切成小組」。
- [#i3 ¶3] fix：只留 g128 一個例子；MXFP4、NVFP4 一句帶過、規格在〈查閱〉；刪 per-channel、Blackwell；bpw 表拿掉 MXFP4、NVFP4 兩列。
- [#i3 表1 位移量] fix：位移量的定義搬到表前面；第 2 章的「位移」已刪，不再撞名。
- [#i3 ¶5] fix：「4.1 到 4.9」改成「比 4 bit 多一點（7.2 有 4.9 的例子）」。
- [#i3 ¶7] fix：補對比的另一邊（等距的整數可以直接乘；NF4 的編號不能，要查表，所以矩陣乘法還是 BF16）；「不需要任何資料」改成「不必拿文字去跑 model」。
- [#i3 ¶8] fix：補「一層的輸入是上一層算出來的 activations」。
- [#i3 ¶11] fix：例子寫明兩個輸入永遠相等、輸出只看 w₁ + w₂，所以補得回來；真實 model 的關係要靠 calibration 量。Hessian 從正文刪掉，移到〈查閱〉GPTQ 那一列。
- [#i3 ¶13] fix：刪「數小時」與 gradient，改成「用訓練的方式調整，更花時間，收在〈查閱〉」。

## 第 4–7 章與〈查閱〉（23）
- [#i4 ¶4] fix：改成「activations 的 outlier 比 weights 的更大，grid 撐得更開」。
- [#i4 ¶6] fix：「weights 很平」改成「每一欄的最大值差不多，8 bit 還有餘裕」；40、0.1、s = 20 各自標出是誰。
- [#i4 圖2 說明] fix：X、W 全部改回 activations、weights（圖、圖說、收合註）；31 倍寫出 40 ÷ 1.3；不在圖說提 SmoothQuant。
- [#i4 ¶7] fix：不用「反方向」；改寫成兩者各解誰的問題，補「rounding 誤差沒變，乘到的輸入小 s 倍，輸出的誤差小 s 倍」。
- [#i4 圖3 說明] fix：算例換成（20, 1, 1, 1）：直接量化三個 1 變成 0；rotation 後 step 從 2.9 變 1.6、格點 7、6、6、6，換算回來三個 1 還在（0.8）。原本的（8, 1, 1, 1）在 INT4 下看不出好處。
- [#i4 ¶9] fix：「有些位置」改成「model 裡有幾處」；補讀 QuaRot 全文，perplexity 寫成 3.32 → 3.79，多做的變換最多慢 7%；刪重複的「Weights 事先做…」。
- [#i4 ¶10] fix：FP16 全頁改成「16 bit」（〈查閱〉表說明兩種 16-bit 格式）；「每個輸入重新判斷」改成「執行時逐個輸入檢查哪些 channel 超過門檻」；寬度改成「channel 數」。
- [#i4 ¶11] fix：vLLM 第一次出現時定義（開源 serving engine，把 model 跑成線上服務的軟體）。
- [#i5 圖3 說明] fix：圖前加一句「列名是 llama.cpp 的量化型別（7.2），這裡只看 bpw」；圖說改用 bpw 講；Q4_0 標 4.6 bpw（本文換算）；Wikitext-2 寫成「百科文字（Wikitext-2）」。
- [#i5 ¶6] strict：頁面上圖的右欄欄名就是 Same top p，圖內還有一行定義；審查包只印 aria-label 所以看不到。aria-label 與圖說仍補上這個詞。
- [#i5 ¶7] fix：「同一個 harness、同樣的預算」改成「同樣的測試流程和設定」。
- [#i5 ¶8] fix：刪 2026 那一句（也在可以刪的清單），「2%」與「3.1 個百分點」的單位衝突一起消失；頁尾來源同步拿掉。
- [#i6 表1 列1] fix：式子簡化成「每個 token 存幾個數字 × 每個數字的 bytes」（163,840 個，算法指回 L9），不出現 head。
- [#i6 圖1 說明] fix：KV cache 全部改用 GB（86、43 GB），和 weights 70 GB、H200 141 GB 同單位；圖說加總給讀者看（156 放不下、113 放得下）。
- [#i6 ¶4] fix：FP8 的 scale 三處統一（4.6 先講：值要先除以 scale 縮進 ±448，scale 可以現算或事先估，不必做第 3 章那種 calibration；6.2、7.1 指回 4.6）。
- [#i6 ¶6] fix：補讀 KIVI 全文，寫出 V 依 token 的理由（誤差關在自己那個 token）與 K 為什麼不能來一個量一個（一個 channel 的 scale 要看過很多 token）。
- [#i7 ¶6] fix：K-quants 改寫成「scale 分兩層」；刪「敏感」「tensor」，檔位寫成「越大，越多 weight 矩陣改用高一級的 bit 數」；圖一起改。
- [#i7 表1 列1] fix：「Dynamic 指 activations 的 scale 在執行時現算（4.6）」。
- [#i7 ¶12] fix：kernel 改成「直接讀這種格式的 GPU 程式」；補 simulated 與 W4A16 差在記憶體裡放的是哪一份。
- [#i8 表1 列1] fix：刪「累加中間結果」。
- [#i8 表1 列2] fix：FP16 那一格改成「另一種 16-bit 格式…本文說 16 bit 的原版時不分這兩種」。
- [#i8 表2 列7] fix：OmniQuant／SpinQuant、QAT 兩列補「量化誰」。
- [#i8 表3 列4] fix：刪 fine-tuning。

## NIT 與可以刪的句子
- NIT 6 條都順手改了：0.343 → 「≈ 0.34，差 0.01」；圖說的格點數；i4 ¶1、i6 ¶1 加「第 1 章」；7.2 的 imatrix 與 bpw 表拆成兩段；7.3 的 PTQ／QAT 另起一段。導讀 ¶3 的 NIT 隨 ¶3 重寫處理。
- 可以刪的句子 11 句全刪（導讀 2、第 1–3 章 4、第 4–7 章 5）。

## 還有往後指的地方（只是預告，沒有再改）
- 1.3 的 FP8、FP4 只有半句，樣子在第 2 章。
- 3.2、3.3 提到 GGUF、imatrix，定義在 7.2。
- 5.2 的圖列出 Q4_K_M 這類名字，讀法在 7.2。

# 第二輪（2026-12-21）

BLOCK 27：fix 27、strict 0、needs-source 0。可以刪的句子 7 句全刪（第 1 章那一句縮成括號，主線要求留 70.6B 的說明）。NIT 沒有另外處理。

## 導讀（2）
- [#tldr ¶3] fix：¶1 寫「quantization（量化）」；prefill 那一案寫出「weights 和 activations 都量化」，補「只要一邊還是 16 bit，乘法就照 16 bit 做」與「decode 一次只算一個 token，時間花在讀 weights」。
- [#tldr ¶4] fix：「一組數字（例如 weight 矩陣的一列）」；「4 bit 時…只剩兩三個格點」。

## 第 1–3 章（12）
- [n-prev KV cache] fix：改成「每個 token 留下來的兩組中間值（叫 K、V）」，context 就地定義。
- [n-prev memory-bound] fix：Batch 那一列移到前面。
- [#i1 ¶4] fix：刪「所以那邊寫 141 GB」，只留「（L9 用精確的 70.6B）」。
- [#i1 表2 B200] fix：「B200（H200 的下一代）」。
- [#i2 ¶2] fix：三步改成 ol；寫明 16 個編號只用 15 個；新名詞減到 INT4／INT8、step（scale）、RTN。
- [#i2 圖2 說明] fix：「448（E4M3 能表示的最大值）」。
- [#i2 ¶11] fix：表的那一列標「假設 weights 的 outlier 也是 6 倍（算例，不是量測）」，結論寫「照 6 倍的算例」。
- [#i3 ¶2] fix：補「最粗的做法是一整個 weight 矩陣共用一個」。
- [#i3 ¶3] fix：正文只留 g128；zero point 進表的那一列；硬體那一句叫 block scale（和小標同名），MXFP4、NVFP4 只在〈查閱〉。
- [#i3 圖2 說明] fix：「NF4（一種 4-bit 格式的名字）」「提出它的論文 QLoRA」。
- [#i3 ¶7] fix：刪 GGUF／llama.cpp 那一句。
- [#i3 ¶13] fix：刪 imatrix。

## 第 4–7 章與〈查閱〉（13）
- [#i4 ¶5] fix：「落在 1.3 和 40 這兩個值之間」。
- [#i4 ¶8] fix：補「放大後只要沒有超過那一組原本的最大值，step 就不變」。
- [#i4 註 n-sq] fix：「難度」改成 outlier 留多少、搬多少。
- [#i4 ¶10] fix：3.32 → 3.79 旁邊放 3.3 壞掉的例子當對照；「有幾處」加「例如 attention 內部」。
- [#i4 ¶13] fix：出處與 llm-compressor 的定義整句刪（頁尾有來源）；vLLM 的定義搬到 6.2 第一次用到的地方；硬體條件只留 H200、B200。
- [#i4 表2 SpinQuant] fix：刪。
- [#i5 ¶4] fix：llama.cpp 就地定義。
- [#i5 ¶7] fix：「讓 model 呼叫工具（tool calling）」。
- [#i6 ¶2] fix：只留 163,840 個；表裡寫「= 320 KiB ≈ 0.33 MB」；Llama 3 70B 接回導讀的 70B。
- [#i6 ¶6] fix：6.3 縮成兩句，K／V 的分法與理由搬到〈查閱〉KIVI、KVQuant 那一列；小標改成「還在論文階段」。
- [#i7 ¶6] fix：「高一級」改成「bit 數比較高的型別」（圖同步）。
- [#i8 表2 列8–11] fix：補類別（需不需要資料）。
- [#i8 表3 列5] fix：「完整的訓練資料與算力」。
