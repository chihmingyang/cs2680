# 可讀性審查：L12b　2026-12-21　審了 4 章 148 個單位
BLOCK 7　NIT 2

BLOCK [#i1 ¶2]
  我讀到的：GPU 的記憶體要放一份 weights 加每個 request 的 KV cache；Llama 3 70B 的 weights 是 141 GB，一張 H200 也是 141 GB，所以 weights 就佔滿了。
  靠：這個單位加前文
  R15 導讀和 #i1 ¶1 叫它「70B 的 model」「70B 參數的開放 model」，這裡開始叫「Llama 3 70B」。文章沒有一句說「案例的 model 就是 Llama 3 70B」（前情的註只說「數字是 Llama 3 70B 的」）；我是看兩邊都是 141 GB，自己判斷是同一個。

BLOCK [#i2 圖1 說明]
  我讀到的：FFN 切給 4 張 GPU 後，每張用完整的輸入算自己 1/4 的中間值，只有最後要通訊：把各張手上的「部分和」加總，每張都拿到完整輸出。
  靠：後面的單位
  R13 「各張手上是一個部分和」：「部分和」是什麼的和，要到後面的 #i2 ¶4（「下面叫部分和」）才定義；圖在 ¶4 前面，讀到圖說時這個詞還沒有來歷。

BLOCK [#i4 ¶2]
  我讀到的：MoE 每層的 FFN 換成很多個 expert，router 替每個 token 挑幾個；所以把 expert 分到各張 GPU，token 去找 expert。
  靠：我自己的知識
  R9 「Weights 大部分是 expert，而每個 token 只用到幾個，所以最自然的切法是……」：從這兩個事實到「最自然」中間少一步（為什麼「每個 token 只用幾個」會讓分 expert 比切矩陣、切層划算）。我是自己補的：token 只會碰到少數幾張 GPU。文章沒寫。

BLOCK [#i4 ¶3]
  我讀到的：Router 挑好 expert 後，每張 GPU 把自己手上的 token 送到放那個 expert 的 GPU。
  靠：只靠主張、例子對不上
  R2 「每張 GPU 把手上的 token」：token 為什麼會「在」某一張 GPU 上？圖 1 也只說「一個在 GPU 0 上的 token」。Expert 以外的部分（attention、router）放在哪、token 怎麼分到各張，文章沒說，所以 ¶5「token 原本所在的 GPU」也指不出是由什麼決定的。

BLOCK [#i4 ¶7]（連同 [#i4 表1 列2 ‹80 層合計›]）
  我讀到的：EP 每個 MoE 層做 2 次 all-to-all，每次送「用幾個 expert 就幾份」的 vector，其中 1/4 不必送；用 2 個 expert 時是 1.5 份，和 TP 一樣，80 層合計 3.9 MB。
  靠：我自己的知識
  R2 表裡 EP 的「80 層合計 3.9 MB」是哪一個 model 的？80 層、16 KB 的 vector 是 Llama 3 70B 的數字，而文章沒說 Llama 3 70B 是 MoE；我自己假設「拿一個層數和 vector 一樣大的 MoE 來比」。
  R9 「算下來和 TP 剛好一樣多」：「剛好」只在「4 張 GPU、每個 token 用 2 個 expert」時成立，這兩個條件正文這一句沒寫（2 個 expert 只在表的列名，1/4 來自 4 張要回頭看圖 1 才對得出來）。

BLOCK [#i4 ¶9]
  我讀到的：付通訊量和負載不均兩個代價，換到：大的 MoE 放得下；而且每個 expert 收到所有 GPU 的 token，讀一次 weights 能替更多 token 算。
  靠：我自己的知識
  R9 「讀取的成本攤得開」是和哪一種做法比？我自己補成「和每張 GPU 各放全部 expert、只算自己的 token 比」。文章沒寫出對照的對象，也沒寫為什麼 token 多就攤得開（讀一次 weights 的時間不隨 token 數變，這一步在這裡沒重提）。

BLOCK [#i4 ¶10]
  我讀到的：Prefill 的運算量和 KV cache 隨 prompt 長度成長（128K token 時 70B 的 KV cache 是 43 GB），所以把 token 序列切給 4 張 GPU，每張 32K 個。
  靠：這個單位加前文
  R3 「各自算這一段的 Q、K、V」：K、V 前情的表解釋過，Q 是第一次出現，沒有說它是什麼。

NIT [#i2 ¶1]
  我讀到的：同一台 server 裡最常用 TP：每層的矩陣切成 G 份、每張拿一份；這章先用 FFN 講哪裡要通訊，再看 attention，最後數通訊次數。
  靠：這個單位加前文
  R14 用到 FFN、attention（後面還有 head、KV cache、hidden size），都只在第 1 章收合的〈前情〉裡定義，這裡沒標在第幾章。

NIT [#i2 ¶6]
  我讀到的：All-reduce 傳多少看要加總的資料 M 多大；一個 token 的 vector 約 16 KB，長度叫 hidden size。
  靠：這個單位加前文
  R7 「算法在下一節的表」：下一節是 attention 的切法，沒有表；表在再下一節〈TP 的通訊量〉。另外這一段沒有直接說「一個 token 時 M 就是這個 vector」，要到表才對上。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i4 ¶7 與表1] 「和 TP 剛好一樣多」要自己湊齊三個沒寫在句子裡的條件（4 張 GPU、2 個 expert、一個和 Llama 3 70B 同尺寸的 MoE）才算得出 3.9 MB。
2. [#i4 ¶3–¶5] Dispatch／combine 都以「token 在某張 GPU 上」為前提，但文章沒說 EP 裡 token 怎麼落在某一張、expert 以外的層誰算。
3. [#i2 ¶3] 「兩個矩陣都只放和這一組有關的那 1/G」：矩陣的哪一部分和一組中間值「有關」，正文只靠「互不相干」一句帶過，要展開後面的註（欄、列）才看得到；圖說又先用了還沒定義的「部分和」。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i1 ¶3]「把 weights 平分到 4 張，每張只放 35 GB，剩下的空間都能給 KV cache。」：圖 1 的說明剛寫過同一件事（每張 35 GB、剩 106 GB 放 KV cache），刪了沒有少。
- [#i3 ¶9]「這是 PP 和 TP 的根本差別。」：後面兩句「TP 是並聯…PP 是串聯…」自己就說出差別，刪了照樣接得上 ¶8。
- [#i3 圖1 說明]「每張 GPU 放連續的 20 層，stage 內的 20 層都在同一張 GPU 上算完，不通訊。」：¶1（每張 20 層）和 ¶2（stage 內不必通訊）都說過。
