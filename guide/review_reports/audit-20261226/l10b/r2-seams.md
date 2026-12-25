# 可讀性審查：l10b.html（接縫，第二輪）　2026-12-26　審了 4 章 15 個單位
BLOCK 9　NIT 0（另有 2 條 NIT 等級的原因，併在 BLOCK 的單位裡）

BLOCK [#i2 ¶6]
  我讀到的：抽象層最上面是 torch.compile 這類 graph compiler：你只寫 model，compiler 抓下計算圖（有哪些運算、誰的輸出接誰的輸入），決定哪些運算 fuse 成一個 kernel（中間結果不必進出 HBM）和 tile 切多大，再產生 kernel。
  靠：這個單位加前文；PyTorch 是什麼靠我自己的知識
  R3 「PyTorch」在審查包裡第一次出現，沒有說它是什麼；「你寫 model」是寫在哪裡，要自己知道 PyTorch 才接得上。
  R7（NIT 等級）前一個單位圖3 剛講「軟體的四層」（grid、block、warp、thread），這裡開頭的「最上層」指的是另一疊（抽象層），沒有一個詞交代換了哪一疊；本章 ¶1 說「再往上看每一層」，這裡卻從最底層直接跳到最上層。

BLOCK [#i2 ¶8]
  我讀到的：CUDA 要自己管每個 thread，重複用的資料還要手動搬進 shared memory、讓同一個 block 的 thread 互相等到都搬完；tile language（最常用的是 Triton）改成只描述一個 block 拿到哪一個 tile、對它做什麼，搬進 shared memory 和互等由 compiler 做，矩陣乘法這類 kernel 省下的就是這兩樣工。
  靠：這個單位加前文；「讀取的合併」靠後面的單位（第 3 章表1）
  R3 「讀取的合併（coalescing，第 3 章）」第一次出現，只有五個字加一個指向後面的章號；誰的讀取、合併成什麼，我寫不出來。
  R16 前一句列 CUDA 要你做的事是三樣（管每個 thread、搬進 shared memory、同步），後一句交給 compiler 的也是三樣（coalescing、搬運、同步）；後兩樣對得上，coalescing 在前一句找不到對應的那一樣。
  R18 這一段第一次出現的名詞有四個：tile language、Triton、coalescing、Helion。

BLOCK [#i2 圖5 內容]
  我讀到的：已經用了 torch.compile 還慢時，先 profile，依序問四件事：時間在 kernel 之間的空檔就用 CUDA Graphs；慢的 op 有現成 kernel 就直接用；Triton 夠用就寫 Triton（沒 fuse 的先改 PyTorch 寫法）；GEMM 或 attention 要逼近 peak 才用 CUTLASS 從頭寫；剩下不規則的工作才寫 CUDA C++。
  靠：這個單位加前文；第三問的「夠用」和最後一個出口有兩種讀法
  R1 第三問一句裡有三件事：「慢在幾個 op 沒合成一個」「或 op 本身就慢」是在分情況，真正要答是或否的只有「用 Triton 寫夠用嗎」；可是「夠用」的標準沒寫，我是讀到第四問和最後一格，才倒推「不夠用」大概是指要逼近 peak 或工作不規則。
  R1 第四問答「否」之後接的是一個條件（「不規則的工作……才值得直接寫 CUDA C++」），不是一個去處。兩種讀法：答否就寫 CUDA C++；或只有不規則的工作才寫，那規則的、又不是 GEMM 或 attention 的 op 沒有出口。
  R9 「才值得直接寫 CUDA C++」：為什麼不規則的工作要一路寫到 thread 這一層，前面沒寫（第 1 章的查閱只說這類工作在 GPU 上難寫快）。
  R3 「sparse」第一次出現，沒解釋。同一格的「graph」：這一章前面的 graph 是 graph compiler 的計算圖，這張圖第一問還有 CUDA Graphs，這裡是第三個意思，要回想第 1 章查閱裡的「graph（節點和邊）」才分得出來。
  R15 「多數問題在前兩格就解決了」：這段描述前面都叫「第一問」「第二問」，圖說叫「出口」，「格」是哪兩個要自己判斷（前兩問？前兩個「是」的出口？）。

BLOCK [#i3 註 n-online-softmax ¶1]
  我讀到的：softmax 實作時先減掉整列最大值 m 再取指數以免溢位，所以看似要整列；online softmax 改成邊讀邊記 m、指數總和 ℓ、還沒除以 ℓ 的輸出 o，新的一塊最大值更大時，把舊的 ℓ、o 乘 e 的（舊 m − 新 m）次方換到新的 m，再加新的一塊，最後 o ÷ ℓ 時 m 約掉，結果和整列一次算相同。
  靠：這個單位加前文；o 和圖3 的 O_i 是不是同一個，靠我自己判斷
  R15 前面圖3 說迴圈裡更新的三個值是「running max m、running sum ℓ 和輸出 O_i」，迴圈結束「O_i 寫回 HBM」；這裡第三個累計值叫「o」，另外有一個「O = o ÷ ℓ」。圖3 迴圈裡的 O_i 是這裡的 o 還是 O，要自己判斷。

BLOCK [#i3 ¶9]
  我讀到的：FlashAttention 後來幾版都還是切塊加 online softmax，每一版處理當時最慢的部分；例子是第四版到了 B200，softmax 用的 exp 單元成了限制速度的那一個。
  靠：只靠主張、例子對不上；「跟著換」是從什麼換成 exp，靠後面的單位（¶10、圖4）
  R16 主張是「GPU 換一代，最慢的單元跟著換」，例子只給了換完之後的那一個（exp 單元）；換之前最慢的是哪個單元、B200 改了什麼讓它換掉，這個單位裡指不出來。
  R1 「每一版修的是當時最慢的地方」接「第四版……exp 單元變成上限」有兩種讀法：exp 是第四版修掉的地方，或是第四版在 B200 上碰到、還留著的限制。
  R15 同一件事在三句裡有四個說法：標題的「瓶頸」「最慢的單元」、第二句的「最慢的地方」、例子的「變成上限」；「上限」在第 1 章指 peak 和頻寬這種數值，這裡要自己判斷它就是「最慢的單元」。

BLOCK [#i4 ¶1]
  我讀到的：第 3 章管 kernel 裡面的時間；kernel 以外，時間還丟在三處：SM 之間（有 SM 沒工作）、launch 之間（下一個 kernel 還沒送到）、GPU 之間（等別張的資料），這一章依序講；下圖把這幾處和 kernel 之內並排，另有一格是人重寫 kernel 的成本，留到第 5 章。
  靠：這個單位加前文；「第四格」怎麼數，靠後面的單位（圖1 內容）
  R16 這一段列了三處（SM 之間、launch 之間、GPU 之間），說下圖把它們和 kernel 之內並排，照數是四格，下一句卻說「第四格是人的成本」，數到第五個。要看到後面的圖把 SM 之間和 launch 之間併成一格，才對得上。

BLOCK [#i4 ¶2]
  我讀到的：矩陣乘法切成很多輸出 tile、一個 tile 一個 block；GEMM 的 block 幾乎用滿一個 SM 的 shared memory 和 register，一個 SM 一次只放一個，所以 block 比 SM 多就要分輪跑；例子是 160 個 tile 對 132 個 SM。
  靠：這個單位加前文；標題的「最後一輪大半的 SM 閒著」靠我自己的知識（自己減），或後面的單位（圖2）
  R12 160 和 132 兩個數字有標籤，但差距沒算：第二輪只剩 28 個 block、104 個 SM 沒事做，是我自己減的（圖2 才寫）。標題說「大半的 SM 閒著」，這個單位裡只有這兩個數字撐它，也沒說「大半」是這個例子的情況，還是 block 比 SM 多時都如此。

BLOCK [#i4 ¶13]
  我讀到的：這一章的手法多半不必自己寫：vLLM 和 SGLang 內建 FlashInfer 與 CUDA Graphs，DeepEP、DeepGEMM 是開源的；讀者通常只要選一個有這些的 engine，再用 Nsight Systems 的 timeline 確認 kernel 之間沒有大空檔、通訊和計算有重疊，看到空檔就回第 2 章流程圖的第一問。
  靠：只靠主張、例子對不上
  R16 主張是「這一章的手法幾乎都已經在 serving engine 裡」，例子裡說得上「在 engine 裡」的只有兩樣（FlashInfer、CUDA Graphs）。DeepEP、DeepGEMM 寫的是「也是開源的」，不是在 engine 裡；DeepGEMM 第一次出現，對不回這一章的哪一個手法。Persistent kernel、Stream-K、PDL、FLUX 沒有交代；megakernel 在前面 ¶9 正是 vLLM、SGLang 沒有的那一個。「幾乎都」我數不出來。
  R1 最後一句「看到空檔，照……流程圖的第一問處理」：第一問的答案是「用 CUDA Graphs……第 4 章」，指回這一章；而前一句剛說 vLLM、SGLang 已經內建 CUDA Graphs。已經內建還看到空檔時要做什麼（確認有沒有開？自己寫？），寫不出來。

BLOCK [#i5 ¶7]
  我讀到的：第一關（speed of light）只拿新 kernel 報的時間比下限，所以有三種假加速它擋不住，時間是真的、輸出也對，但倍數到 serving 上拿不到：題目太小只量到 launch（參考實作 launch 好幾次、新 kernel 一次，省的是 launch 次數，而真的 model 裡這段空檔多半已被 CUDA Graphs 藏掉），靠第三關；baseline 太弱或精度不對等，靠第四關；參考實作被 agent 改慢，靠第五關讀 code。
  靠：這個單位加前文（表1、查閱的案例表）；「最便宜」的理由靠我自己的知識
  R9 「第一關最便宜」：為什麼最便宜沒寫。我是看圖2 只有兩個除法、表1 其他幾關都要實際跑或讀 code，自己比出來的。
  R11（NIT 等級）「第一關」「第三關」「第四關」只寫編號（只有第五關寫了「讀 code」），要回表1 的列1、列3、列4 對出各是哪一關。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i2 圖5 內容] 第三問把分情況和是非題寫在同一句，「夠用」沒有標準；最後一個出口是條件，不是去處。
2. [#i3 註 n-online-softmax ¶1] 一段裡要同時追 m（新舊兩個）、ℓ、o、O 四個符號和一次換算，o 和 O 只差大小寫，又和圖3 的 O_i 對不上。
3. [#i4 ¶13] 「幾乎都已經在 serving engine 裡」和後面列的東西對不上數；最後一句的指路繞回本章。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i4 ¶5]「每個 SM 交出的 m、ℓ、o 是 online softmax 的三個累計值：目前看過的最大值、指數的總和、還沒除以這個總和的輸出（第 3 章的查閱〈Online softmax〉）。」：三個值的定義和第 3 章查閱〈Online softmax〉裡寫的一樣，前一個單位圖3 也已經寫「各自算出部分的 m、ℓ、o，再由 merge 用第 3 章 online softmax 的同一個算法合成」；刪掉後下一句「這是 Flash-Decoding 的做法」還是接得上圖3。（前提是讀過那個查閱；跳過查閱的人，三個符號只有這一句有解釋。）
- [#i2 ¶6]「最後由它產生 kernel。」：小標已經寫「compiler 寫 kernel」，刪掉後我還是知道 kernel 是 compiler 產生的。

全部通過的單位不列。
