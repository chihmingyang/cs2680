# 可讀性審查：l09.html（接縫）　2026-12-26　審了 7 章 45 個單位
BLOCK 9　NIT 5

BLOCK [#i2 ¶13]
  我讀到的：每個矩陣的列數乘欄數就是它的參數數量，加起來 FFN 佔八成、attention 不到兩成；「Norm」的參數太少，下圖不畫。
  靠：這個單位加前文
  R15 「Norm」是新名字：前面只出現過「RMSNorm」（圖4、¶12 的算式、註 n-norm），沒有一句話說 Norm 就是 RMSNorm，要自己判斷。

BLOCK [#i3 ¶9]
  我讀到的：原本每個 head 各有自己的 q、k、v（MHA）；把算 q 的部分叫 query head、存 k 和 v 的部分叫 KV head，KV cache 的大小跟 KV head 的數量成正比；GQA 讓一組 query head 共用一份 k、v，MQA 讓全部 query head 共用一份。
  靠：這個單位加前文
  R18 一段裡第一次要記住的名詞有五個：MHA、query head、KV head、GQA（上一段的小標出現過，這裡才解釋）、MQA。讀完要自己排「三種做法各有幾個 query head、幾個 KV head」，才接得上下一張圖。

BLOCK [#i4 ¶8]
  我讀到的：token 預算是剩下的記憶體除以每個 token 的 KV cache；下面四個做法，前兩個把每個 token 的 KV 變小，後兩個讓能放 KV 的記憶體變多，所以能支援更長的 context。
  靠：只靠主張、例子對不上
  R15 前一句叫「剩下的記憶體」，下一句換成「放 KV 的記憶體」；前一組用「除數」對回算式，這一組卻換了一個詞，要自己判斷兩個是不是同一個東西。
  R16 主張是「後兩個讓放 KV 的記憶體變多」。第四個做法（¶12 把暫時用不到的 KV 搬到 CPU 的記憶體）沒有讓 GPU 剩下的記憶體變多，對不回「剩下的記憶體 ÷ 每個 token 的 KV」的任何一項；要把「放 KV 的記憶體」讀成 GPU 加 CPU 才對得上。

BLOCK [#i6 ¶1]
  我讀到的：KV cache 跟著 context 長度和人數成長，是第 4 章的帳裡最難擴充的，所以近年的架構多在改它；五類做法裡四類讓存的量變少，第五類 sparse attention 存的量不變、只讓每一步讀得少；下圖把它們和完整 attention 並排，linear attention 和 SSM 存的量固定，併成一格。
  靠：後面的單位
  R3 「SSM」只在章標題點過名，正文這裡第一次用，沒有全名、也沒有一句話說它是什麼，全名要到圖1 和表1 列4 才有；「linear attention」第 4 章只點過名，這裡也只知道它「存的量固定」。「四類」是哪四類這一段沒有列：sliding window 和 MLA 沒出現，要回標題或看下圖才數得出來。

BLOCK [#i6 表1 列3 ‹每個 request 存什麼›]
  我讀到的：MLA 每層替每個 token 只存一個短的 vector（叫 latent），不存每個 head 的 K、V。
  靠：後面的單位
  R3 「latent vector」第一次出現（做法那一格只有全名 multi-head latent attention），沒有一句話說 latent 是什麼；要等同一列下一格的「壓縮過的 latent」，才知道它是壓縮出來的東西。
  R15 圖1 說 MLA「存的是壓小的 K、V」，這一格說存「latent vector，不存每個 head 的 K、V」，兩個說法沒有一句話接起來，字面上還一個說存 K、V、一個說不存。

BLOCK [#i6 表1 列4 ‹例子›]
  我讀到的：用固定大小 state 的 model，例子是 Qwen3-Next（它的 linear attention 叫 Gated DeltaNet）和 Mamba。
  靠：照位置對齊
  R2 列名有兩類（linear attention、SSM），Qwen3-Next 標了是 linear attention，Mamba 沒標是哪一類、也沒說它是什麼，只能照位置猜它是 SSM 的例子；下面 ¶3 又拿 Mamba 和 Transformer 比輸贏。

BLOCK [#i6 表1 列5 ‹哪個規格滿了時有用›]
  我讀到的：頻寬或算力滿了時 sparse attention 有用；容量滿了時沒有用，因為 K、V 照存。
  靠：我自己的知識
  R9 同一列寫 indexer 要「替每個 token 打分數」、還「多一個 indexer 要算」，文章沒說為什麼這樣每一步讀的、算的還是比完整 attention 少；「頻寬、算力」這個結論少了一步。MLA 那一列也是多算，結論卻是「算力沒有用」，兩列放在一起讀，更看不出差別在哪。

BLOCK [#i7 圖2 內容]
  我讀到的：六個 model 每個 token 的 KV cache，從 Llama 3.1 70B 的 320 KiB 到 Qwen3-Next 的 24 KiB，差 13 倍；GQA 的三個最大，MLA 的 DeepSeek-V3.2 居中，只有部分層存完整 KV 的 gpt-oss-120b 和 Qwen3-Next 最小；右欄換算成每 100 GB 放得下幾個 token。
  靠：只靠主張、例子對不上
  R16 這裡的 DeepSeek-V3.2 畫成 MLA（存 latent、不存 K、V，再加 indexer 的 key）。第 6 章的表卻把 DeepSeek-V3.2 放在 sparse attention 那一列，那一列存的是「全部的 K、V」；MLA 那一列的例子是 DeepSeek-V3。到這裡沒有一句話說 DeepSeek-V3.2 兩種做法都用，要自己從「再加 indexer 的 key」拼出來。

BLOCK [#i8 ¶3]（沒有 ★；因為第 2 章的內容被刪而壞）
  我讀到的：詞彙表越大，同一段文字切出的 token 越少；代價是 embedding 和 LM head（2 × V × d）跟著變大。
  靠：這個單位加前文
  R2 「第 2 章的表」指不到東西：審查包裡第 2 章沒有任何表，只剩圖5 的長條和 ¶13 的「公式收在〈查閱〉」；2 × V × d 這條算式現在只在最後的〈查閱〉裡。

NIT [#i3 ¶8]
  我讀到的：Llama 3.1 70B 把 8,192 維切成 64 個 128 維的 head；內積的運算量跟長度成正比，切成短的加起來一樣多，所以切 head 不加運算量，只讓各個 head 學到看不同的地方。
  靠：這個單位加前文
  R7 小標是「GQA：共用 K、V，KV cache 變小」，這一段講的卻是切成 head 不增加運算量，GQA 和「共用」到下一段才出現；從上一段（KV cache 用記憶體換重算）過來，看不出為什麼先講這個。

NIT [#i4 ¶7]
  我讀到的：GPU 記憶體扣掉權重剩 140.9 GB，除以每個 token 320 KiB，放得下約 43 萬個 token；同時在跑的 request 數乘上每個 request 的 context 長度，不能超過這個數。
  靠：這個單位加前文
  R11 「還剩 140.9 GB」的總容量 282 GB 只寫在收合註 n-hw 裡，要回去找出來，再減 code2 的 141 GB；自己減出來是 141，不是 140.9。

NIT [#i4 ¶13]
  我讀到的：agent 的 context 已經有 100K token 命中 prefix cache，這一圈再加 3K 個新 token（上一圈工具的輸出加新指令），用這個例子算帳。
  靠：這個單位加前文
  R11 圖3 說明寫「80K 是 80,000，其他的 K 以 1,024 計」，code2 又只說「下圖的 80K 是 80,000」；這裡的 100K、3K 沒說照哪一種。照 1,024 把 103K 乘上 320 KiB 是 34.6 GB，和下一段的 33.8 GB 對不上，照 1,000 才對得上。

NIT [#i6 ¶3]
  我讀到的：state 大小固定的做法記不住全部細節：〈Repeat After Me〉（2024）要 model 逐字抄回 context 裡的一段文字，它測的 model 裡，最大的 Mamba 還輸給最小的 Transformer；所以實際的 model 會留幾層完整 attention 混著用。
  靠：這個單位加前文
  R7 前一個單位是表的最後一列（sparse attention），這裡直接說「固定大小的代價」，沒說指的是表裡 linear attention、SSM 那一列；要回表找到「固定大小的 state」才接得上。

NIT [#i7 ¶1]
  我讀到的：前面只拿 Llama 3.1 70B 算過，其他架構只說了方向；選 model 需要具體的數字，所以這一章把第 3 章的公式套到幾個常用的 open-weight model 上。
  靠：這個單位加前文
  R14 「其他架構只講了方向」沒有標是第 6 章；「第 3 章的公式」沒說是哪一條（每個 token 的 KV cache），直接跳進這章的人要靠章標題補。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i6 ¶1] 一句裡有五類、四類、第五類、併成一格的兩類，再加一個對照，中間還插了一個指到別堂的括號；正文只點名三類，剩下兩類要回標題數。
2. [#i6 表1 列5 ‹哪個規格滿了時有用›] 要回同一列的三格對照，還得自己補「indexer 讀的、算的比省下的少」，結論才接得上。
3. [#i7 圖2 內容] DeepSeek-V3.2 的顏色歸在 MLA，要回第 6 章的表對 MLA 和 sparse attention 兩列，才拼得出它兩種做法都用。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i6 ¶3]「所以實際的 model 混著用，留幾層完整 attention（下一節）。」：下一個單位的小標和第一句馬上說同一件事（一部分的層留完整 attention，其餘換成便宜的做法），刪掉沒有少知道什麼。
- [#i6 ¶2]「五類做法和完整 attention 放在一起比。」：¶1 已經說過和完整 attention 並排，表的第一列就是 Full（對照），刪掉還是知道表在比什麼。
- [#i4 ¶7]「反過來問更有用：」：只安排閱讀；刪掉後「扣掉權重還剩……」照樣接在公式後面。
- [#i6 圖1 說明]「第一格是完整 attention，當對照。」：¶1 剛說過下圖和完整 attention 並排，圖的第一格自己標了 Full attention、每格都有它的參考線。
