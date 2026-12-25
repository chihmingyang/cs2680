# 可讀性審查：l14.html（第二輪，只審清單上的定位）　2026-12-25　審了 4 章 19 個單位
BLOCK 6　NIT 1

BLOCK [#i1 表2 列1 ‹BF16›]
  我讀到的：H200 用 BF16 做矩陣乘法的 peak 是 989 TFLOPS；照前文（¶1、〈前情〉、¶5 的「規格表上 bit 數每減半」）我把它當成規格表上印的那個數字。
  靠：後面的單位
  R13 讀到這一格時，前文只說 peak 是「規格表上的算力上限」，所以我以為 989 就是規格表印的數字；要到後面的 ¶6「NVIDIA 的規格表上印的數字是這裡的 2 倍」才知道不是。這一格量的是什麼（矩陣沒有 0 的情況），在它前面沒有寫。和 ¶6 的 R1 是同一個根源。

BLOCK [#i1 ¶6]
  我讀到的：表上的數字是規格表印的一半，因為規格表假設矩陣有一半是 0；peak 加倍要矩陣乘法的兩個輸入（weights 和 model 算到一半的中間值 activations）都是低 bit，只量化 weights 的話，weights 要先還原成 BF16，矩陣乘法還是 BF16 的速度。
  靠：這個單位加前文
  R1 「peak」在 ¶1 和〈前情〉的定義是「規格表上的算力上限」，¶5 也寫「規格表上 bit 數每減半，peak 就是 2 倍」；這裡卻說規格表印的是「這裡的 2 倍」。那 989 算不算 peak、規格表上 H200 的 BF16 到底印多少，有兩種讀法。而且 989 的 2 倍剛好接近同一列 FP8 的 1,979，更容易混。
  R2 「這項收益有一個條件」的「這項收益」：緊接在前面的一句講的是規格表那個「2 倍」（一半是 0、跳過不算），再前面才是 bit 數減半的「2 倍」。兩個 2 倍相鄰，「這項」指哪一個要自己判斷。

BLOCK [#i2 ¶14]
  我讀到的：INT4 的一般值只分到約 1 個格點，所以 4 bit 非處理 outlier 不可；INT8 量化 weights 照 6 倍的算例還有約二十個格點，量化 activations（20 倍）只剩 6 個左右，不同的值開始變成同一個；換成 FP8 的 float grid，格點本來集中在小的值，weights 和 activations 都好很多。
  靠：這個單位加前文
  R2 「兩邊都輕鬆很多」的「兩邊」：前一個單位 ¶13 剛用「格點有正負兩邊，單邊的格點數」，「邊」指正負；這裡的「兩邊」我判斷是 weights 和 activations，但那是我自己選的，這一句沒有寫出是哪兩邊。

BLOCK [#i3 ¶14]
  我讀到的：calibration 要一小批資料和 GPU 時間（GPTQ 量化一個 175B 的 model 約 4 個 GPU 小時）；AWQ 不做逐個補償、資料也比較少；另外本文推論，資料和實際用途差越遠效果越可能打折；下載站上名字帶 AWQ、GPTQ 的 model 都是 calibration 這一類。
  靠：我自己的知識
  R12 「約 4 個 GPU 小時」和 AWQ 並列，AWQ 那一邊卻沒有數字，也沒有寫結果：只說「不做逐個補償」，沒說所以它花的 GPU 時間比較少、少多少。「也比較少」的「也」暗示前半句是「GPU 時間比較少」，但那是我補的。4 個 GPU 小時算貴還是便宜，也沒有對照，看不出它是要撐「代價不小」還是「代價不大」。

BLOCK [#i4 ¶10]
  我讀到的：rotation 不要求 outlier 固定在哪個 channel，適用範圍比 equivalent scaling 大；代價是 model 裡有幾處的 rotation 不能事先乘進 weights，要在執行時多做一次，所以選只用加減法的 Hadamard transform；QuaRot 用它把一個 70B 的 model 的 weights、activations、KV cache 全部量化到 4 bit，perplexity 從 3.32 升到 3.79，一層最多慢 7%。
  靠：這個單位加前文
  R12 「3.32 升到 3.79」沒有算出升了多少（約 14%），括號裡的對照卻用倍數寫（「升到原本的兩倍多」），我要自己算 3.79 ÷ 3.32 才比得起來；還要翻回 3.3 的圖（10.86 → 23.54）才知道「兩倍多」是哪兩個數字。對照的那一組是 3 bit、另一個 model、只量化 weights，這裡是 4 bit、三個對象全量化，條件不同，看不出這個對照要撐的是「rotation 有用」還是「4 bit 比 3 bit 好」。
  R3 「QuaRot」第一次出現，沒說它是論文、方法還是工具的名字（前面的 LLM.int8()、AWQ 都寫了「論文」）。

BLOCK [#i4 ¶12]
  我讀到的：FP8 的格點靠近 0 比較密，outlier 不會把小的值擠成同一格；它還是要一個 scale，只是為了把值縮進 E4M3 的上限 448；這個 scale 看最大值就能定（weights 看自己的，activations 執行時現算或事先用一小批資料估），所以不必做第 3 章那種調整 weights 的 calibration，除完直接 rounding；INT8 要 weights、activations 都量化，則要 calibration 加上這一章前面的處理。
  靠：我自己的知識
  R9 「所以這條路不必做第 3 章那種調整 weights 的 calibration」：前面寫的理由是「不怕 outlier」和「scale 容易定」。但第 3 章 ¶1 說 calibration 是「換一個角度」，解的是「哪些 weight 的誤差傳到輸出最傷」，不是 outlier。不怕 outlier 為什麼就不必管誤差傳到輸出，少一步（例如 8 bit 的 float 誤差已經小到不必補），文章沒說。
  R9 「這個 scale 容易定」也撐不起對比：第 2 章 INT 的 scale 同樣是「最大值 ÷ 7」，一樣是看最大值，看不出 FP8 的 scale 比 INT8 的容易在哪裡。

NIT [#i3 ¶1]
  我讀到的：這一章只講量化 weights（W4A16），因為 weights 固定、可以離線處理所以做法最多；三條路是 group scale、non-uniform grid（都讓 outlier 少浪費格點）和 calibration（用真實輸入找出哪些 weight 的誤差最傷），可以疊用，名字帶 AWQ 的 model 就疊了 group scale 和 calibration。
  靠：這個單位加前文
  R14 W4A16 標了「第 1 章」，但「outlier」「格點」「scale」是第 2 章的詞，沒有標在第幾章；直接跳進這章的人不知道「outlier 浪費格點」是什麼事。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i1 ¶6] 第一句剛推翻「表上的數字就是規格表的數字」，緊接著「這項收益」又回頭指 ¶5 的 2 倍；兩個 2 倍、一個新名詞 activations、一個往 4.1 的指向擠在同一段。
2. [#i4 ¶12] 同一段裡「事先用一小批資料估好」和「不必做 calibration」並存，要靠「第 3 章那種調整 weights 的」這個限定詞才分得開；「所以」前面的理由又對不上第 3 章講 calibration 的動機。
3. [#i4 ¶10] 最後一句有三個 perplexity 相關的量（3.32、3.79、「兩倍多」）加一個 7%，其中一個要翻回 3.3 的圖，而且兩邊的 bit 數和 model 都不同。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i3 ¶14]「Hugging Face（最大的 model 下載站）上名字帶 AWQ、GPTQ 的 model 都屬於 calibration 這一類。」：GPTQ、AWQ 本來就是〈Calibration〉這一節底下的兩個小標，¶1 也說過名字帶 AWQ 的 model 用了 calibration；拿掉之後我只少知道 Hugging Face 這個站名。
- [#i1 ¶4]「Decode 上限是 batch 1 的理想值」（前半句）：圖 1 的說明已經寫「右欄是 batch 1 的理想值」，圖的內容也寫了一次；拿掉之後，留下「推導在 GPU Basics〈Batch 1 的 decode〉」，下一句「Batch 變大之後」還是接得上。
