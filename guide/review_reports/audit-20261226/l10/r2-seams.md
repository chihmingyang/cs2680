# 可讀性審查：l10.html（接縫，第二輪）　2026-12-26　審了 5 章 10 個單位
BLOCK 4　NIT 2

BLOCK [#i1 ¶5]
  我讀到的：H200 有 132 個 SM、共 16,896 個 FP32 core；FP32 core 只是做運算的電路，不帶自己的控制邏輯，所以一顆晶片放得下上萬個；要拿來和 CPU 的 core 比的是 SM，因為 SM 會自己讀指令、自己決定下一條執行誰的；下面的表列出差距。
  靠：這個單位加前文；「控制邏輯」指什麼，是我自己的知識選了一種讀法
  R1 「控制邏輯」有兩種讀法。¶4 只把它列成兩種：out-of-order execution 和 branch prediction。照 ¶4 讀，「32 個 core 共用一份」是 GPU 有一份 out-of-order／branch prediction 給 32 個 core 共用；照這個單位後半句「一個 SM 自己讀指令、自己決定下一條執行誰的」讀，又像是指讀指令、排順序的那部分電路。這個單位沒說是哪一種，只說下一節最後會講。
  R2 「兩者的差距如下」：前一句的兩者是「CPU 的 core」和「SM」，接的表卻是整顆 64 核 CPU 對整顆 H200（整顆的頻寬、整顆的峰值算力）。「兩者」指哪一對，要看了後面的表才知道。

BLOCK [#i1 ¶9]
  我讀到的：LLM 在 GPU 上最常碰到的是工作量太小、晶片大半閒著，分兩層。第一層：一次只服務一個請求時，讀進來的每個 weight 只做一次乘法和一次加法，HBM 每秒送來的資料有上限，所以 warp 再多，運算單元也只忙一小段時間。第二層：同時的請求很少時，decode attention 那個 kernel 每個請求只切得出幾個 thread block，一個 block 交給一個 SM，總數遠少於 132 個 SM，其餘的 SM 沒有工作。
  靠：這個單位加前文
  R18 我得在腦中把兩層排成兩列才分得開，每層各有條件、機制、結果：第一層是「一次只服務一個請求」／每個 weight 只算一次、HBM 有上限／運算單元只忙一小段；第二層是「同時服務的請求很少」／decode attention 每個請求只切得出幾個 thread block／多出來的 SM 沒工作。同一段第一次出現的名詞有 weights、thread block、decode attention，另有兩個節名 CUDA kernel、Split-KV。開頭兩句講的是 thread 夠不夠（約 27 萬個），接著第一層卻說「和 thread 的數量無關」，我回頭重讀才確定開頭是在鋪第二層。
  R17 第一層「每個 byte 上的運算太少」就是業界說的 arithmetic intensity 低（memory-bound）。審查包到這裡沒出現過這兩個名字，這一段只說「下一章把它算成數字」，沒說那是同一件事的名字。

BLOCK [#i3 ¶12]
  我讀到的：前面的分析都假設每個 token 用同一組 weights，這種 model 叫 dense model；MoE 把每一層 attention 之後的那幾個大矩陣乘法（FFN）換成很多組，一組叫一個 expert，每個 token 只送到其中幾組、只算那幾組，所以要算的 FLOP 比全部 expert 都算一遍少得多。
  靠：這個單位加前文
  R18 三句話裡第一次出現的名詞有四個：dense model、MoE（mixture of experts）、FFN、expert。後三個擠在同一句，中間隔著兩個括號；句尾「要算的 FLOP 比每一組都算少得多」我讀了兩次，才斷成「比『每一組都算』少得多」。

BLOCK [#i5 ¶1]
  我讀到的：前幾章估的是 GPU 最快能多快，上一章補了 peak 只有矩陣乘法拿得到；實際用得好不好要量，最常見的錯是看 nvidia-smi 的 GPU-Util，因為 batch 1 的 decode 只用到 0.5% 的算力，它也顯示 100%；這一章講該看哪些數字、看到之後怎麼判斷下一步。
  靠：這個單位加前文；「GPU-Util 就是導讀那個使用率」是我自己判斷的
  R15 「GPU-Util」是新名字。導讀和導讀的圖叫它「nvidia-smi 顯示的使用率」，這個單位沒有一句把兩個名字接起來；我是看到「照樣顯示 100%」才判斷是同一個數字。
  R14（NIT 級）nvidia-smi 是導讀出現的名詞，這裡沒說它是監控工具，也沒標出處；0.5% 有標第 3 章，peak 有標上一章。

NIT [#i2 註 n-fp8out ¶1]
  我讀到的：矩陣乘法的兩個輸入都改成 FP8，才用得到 FP8 的 peak，ridge 因此加倍；輸出如果也變小，intensity 一樣加倍，跟得上 ridge；輸出留在 BF16，intensity 加得比 ridge 少，原本只比 ridge 高一點的 kernel 就掉到 ridge 左邊，變成 memory-bound。
  靠：這個單位加前文
  R11 「輸出還是 BF16，intensity 追不上」沒寫差多少、也沒寫為什麼輸出會影響 intensity。我回頭對了表2 列4 的「搬的 bytes：3N²·b」，確認輸出矩陣也算在搬的 bytes 裡，再對後面那張圖的「三分之二、1.5 倍」，才知道是 1.5 倍對 2 倍。

NIT [#i4 ¶3]
  我讀到的：晶片內部的構造（SM 的結構、Tensor Core 的指令、記憶體階層），和頻寬要什麼條件才拿得滿，是寫 kernel 的人才用得到的，放在 Kernel Optimization〈GPU 晶片的內部〉。
  靠：這個單位加前文
  R7 前一段在講 softmax、normalization 占的時間，這一段直接列出四個沒講的題目，中間沒有過渡。其中「頻寬要在什麼條件下才拿得滿」是這一章第一次提到頻寬會拿不滿。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i1 ¶9] 一段裡有七個動作：27 萬個 thread、LLM 為什麼適合 GPU、decode 的判斷、兩層各自的條件和機制、兩個指到別堂的節名。讀完我仍然說不出兩件事：batch 1 的 decode 乘 weights 的那些 kernel 到底缺不缺 thread（第二層只點名 decode attention），以及那個 kernel 為什麼每個請求只切得出幾個 thread block。
2. [#i2 註 n-fp8out ¶1] 一句裡要同時追三樣東西各變幾倍：peak、ridge、intensity，還要分輸入和輸出兩種情況；ridge 那邊寫了「加倍」，intensity 在輸出留 BF16 時只寫「追不上」。
3. [#i1 ¶5] 「32 個 core 共用一份控制邏輯」和「一個 SM 自己讀指令」放在相鄰兩句，一個 SM 裡有幾份這種共用的控制邏輯沒有說；132 個 SM 對 16,896 個 core，我自己除了才知道一個 SM 不是 32 個 core。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i1 ¶9]「GPU 沒有 CPU 的 out-of-order，要你自己給它夠多的 thread，約 27 萬個才填得滿 132 個 SM。」：¶6、¶7 已經說過 CPU 靠 out-of-order、GPU 靠換 warp，也說過要幾十萬個 thread 才填得滿，圖1 有 270,336 這個數字；刪掉後小標直接接「LLM 適合 GPU」，我沒有少知道一件事。
- [#i1 ¶8]「要執行的是同一串指令，」：前一句「共用同一條指令流」已經是這個意思；刪掉後「所以一條指令只讀進來一次」照樣接得上。
- [#i5 ¶1]「上一章補了一個條件：peak 只有矩陣乘法拿得到。」：剛讀完的第 4 章就是這一句，這一段後面也沒再用到它；刪掉後「前三章估算 GPU 最快能多快」直接接「實際跑起來，GPU 用得好不好要量」。

全部通過的單位不列。
