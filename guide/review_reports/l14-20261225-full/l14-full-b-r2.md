# 可讀性審查：l14.html（第二輪，只審清單上的定位）　2026-12-25　審了 4 章 40 個單位
BLOCK 7　NIT 1

BLOCK [#i5 ¶4]
  我讀到的：Perplexity 是拿一段真實文字，看 model 給實際出現的下一個 token 多高的機率，整段平均後換成一個數字；它只看平均，變準和變不準的 token 會抵消。KL divergence 逐個位置比量化前後整個機率分佈，差距都算正的、不會抵消，所以比較敏感。llama.cpp 的 llama-perplexity 兩個都量。
  靠：這個單位加前文（方向要回頭靠 #i2 ¶12「有多不準」才對得起來）
  R1 「model 給實際出現的下一個 token 多高的機率，整段平均之後換算成一個數字，越低越好」有兩種讀法：機率越高應該越好，緊接著卻是「越低越好」。「換算」沒有說是反過來的（機率越高、數字越低），照字面會讀成「平均機率越低越好」。

BLOCK [#i6 ¶4]（連同它下面的 code1）
  我讀到的：KV cache 存的是 activations，所以照 4.6 的做法：K、V 算出來後除以 scale、轉成 FP8 再寫進 cache，讀的時候乘回 scale。換到兩樣：同樣的記憶體放兩倍的 token；decode 每一步要讀的 KV cache 少一半。FP8 是 float 的 grid，品質風險低。在 vLLM 上開一個啟動參數就有。
  靠：只靠主張、例子對不上
  R16 主張是「除以 scale、轉成 FP8 再寫進 cache……在 vLLM 上是一個啟動參數」。code1 的註解卻寫「只開這個參數時 scale 是 1.0，等於沒有除，值直接轉成 FP8」。正文說的那個做法（除以 scale）在 code 裡對不上：這一個參數做的是沒有 scale 的版本。4.6 說 scale 的用途是把值縮進 448 以內，這裡沒有除，超過 448 的值會怎樣、為什麼還能用，文章沒說。

BLOCK [#i7 ¶2]（連同 [#i7 表1]）
  我讀到的：Model card 上的名字有兩套，看 model 是給哪一類 engine 跑：給 vLLM 這類的寫成 W4A16-g128 這種；給 llama.cpp 這類個人電腦工具的是 GGUF 格式，寫成 Q4_K_M 這種。
  靠：這個單位加前文，「GPU server」要自己判斷
  R15 第 6 章把 vLLM 叫「serving engine」，這一句前半說「哪一類 engine」，後半把 vLLM 叫「GPU server」。我得自己判斷「GPU server」和「serving engine」是同一種東西（GPU server 平常指機器，不是軟體）。
  R16 主張是 GPU 這一邊的名字「寫成 W4A16-g128 這種」。下面表1 列的名字結尾是 -FP8、FP8-dynamic、quantized.w4a16、-AWQ-INT4、-GPTQ-INT4，沒有一個是 W4A16-g128 的樣子，也沒有一個帶 g128。我分不出 W4A16-g128 是真的會出現在名字上的字串，還是說明頁裡的記號。

BLOCK [#i7 ¶14]
  我讀到的：要真的省記憶體，記憶體裡放的就得是低 bit 的版本，算的時候才臨時還原、或直接用低 bit 相乘，所以 serving engine 要支援這種格式。讀到新方法先問兩件事。
  靠：我自己的知識
  R2 「由 GPU 程式臨時還原」的「GPU 程式」指不出是誰：是 serving engine 的一部分、驅動、還是使用者自己寫的？前面沒有出現過這個詞。
  R9 「所以你的 serving engine 要支援這種格式」要先知道那個「GPU 程式」是 engine 裡的東西才推得出來，這一步是我自己補的。

BLOCK [#i8 表2 列8 ‹量化誰、哪一類›]
  我讀到的：LLM.int8() 量化 weights 和 activations，不需要 calibration。
  靠：這個單位加前文
  R15 同一欄的前幾列用「data-free」「calibration」「learning-based」當類別名，這一列寫「不需要 calibration」。我得自己判斷「不需要 calibration」是不是就是「data-free」（3.3 把 data-free 定義成只看 weights 自己；這個方法還要在執行時看 activations）。

BLOCK [#i8 表2 列10 ‹量化誰、哪一類›]
  我讀到的：QuaRot 量化 weights、activations、KV cache 三樣；rotation 這一步不需要 calibration。
  靠：這個單位加前文
  R4 欄名問「哪一類」，格子只說「rotation 本身不需要 calibration」，沒有說 QuaRot 整個方法算哪一類。
  R1 「本身」有兩種讀法：QuaRot 完全不需要 calibration；或 rotation 不需要、但後面量化的步驟需要。4.4 沒有提到 QuaRot 要不要資料，我分不出是哪一種。

BLOCK [#i8 表2 列11]（‹量化誰、哪一類›、‹一句話›）
  我讀到的：KIVI、KVQuant 量化 KV cache。K 的 outlier 固定在幾個 channel，所以 K 每個 channel 用一個 scale；V 每個 token 用一個 scale。KVQuant 另外加 non-uniform grid。KIVI 不需要 calibration。
  靠：我自己的知識
  R9 「V 改成每個 token 一個 scale，理由是這樣一個 token 的誤差只留在它自己身上」：文章沒說不這樣做時，一個 token 的誤差為什麼會跑到別的 token 上，也沒說為什麼 K 可以不管這件事、V 卻要。我是自己猜「V 沒有固定的 outlier channel」才接得起來。
  R4 欄名問「哪一類」，只寫了 KIVI 不需要 calibration，KVQuant 是哪一類沒有寫。
  R15 同列8：「不需要 calibration」和同欄的「data-free」是不是同一類，要自己判斷。

NIT [#i5 ¶6]
  我讀到的：圖右欄的 Same top p 是下一個 token 的第一名和原版相同的比例；91.9% 就是每 100 個位置有 8 個位置，量化後最想輸出的 token 換了。換了不等於錯，對不對要到 task success 那一層才量得到。
  靠：這個單位加前文
  R11 「91.9%」沒有說是哪一個型別的數字，我回到圖3 的內容對了一次，才知道是 Q4_K_M（4.9 bpw）那一列。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i8 表2 列11 ‹一句話›] 一格裡有 K 與 V 兩種分組方式、兩個理由，再加 KVQuant 的差別；V 那個理由（誤差只留在自己身上）我重述不出機制。
2. [#i6 ¶4] 正文講「除以 scale」，緊接的 code 註解說預設沒有除；要在正文、code 註解、4.6 三處之間來回，才拼得出「有兩種做法、這個參數是其中沒有 scale 的那一種」。
3. [#i5 ¶4] Perplexity 的定義先講「多高的機率」再講「越低越好」，方向在「換算」兩個字裡反過來；同一段還要接著吸收 KL divergence 的定義和它為什麼比較敏感。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i7 ¶18]「不會縮的部分有兩種：多張 GPU 之間的通訊（Multi-GPU Parallelism），和 softmax、normalization 這類不是矩陣乘法的運算。」：圖6 已經寫了「其他那 40 一直沒有變：GPU 之間的通訊，以及 softmax、normalization 這類不是矩陣乘法的運算」，拿掉後只少了括號裡那個堂名。
- [#i5 ¶6]「右欄的 Same top p 是比較直覺的讀法：下一個 token 的第一名和原版相同的比例。」：圖3 的右欄已經寫了同一句定義；拿掉後下一句「91.9% 表示……」還接得上。
