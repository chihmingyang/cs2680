# 可讀性審查：l13b.html（第二輪，只審指定定位）　2026-12-25　審了 2 章 26 個單位
BLOCK 3　NIT 0

BLOCK [#i1 註 n-pre 表1 列5 ‹一句話›]
  我讀到的：每一層的 attention 拆成好幾份平行做，一份叫一個 head；算 query 的是 query head，存 key、value 的是 KV head，KV head 可以比較少，幾個 query head 共用一個。
  靠：這個單位加前文
  R1 還是有兩種讀法。「每一份叫一個 head」之後接「算 query 的叫 query head；存 key、value 的叫 KV head」，可以讀成「這些份分成兩種，有的是 query head、有的是 KV head」（Llama 3 70B 就是 64 + 8 份），也可以讀成「每一份都有自己的 query，只是它的 key、value 和別份共用」（一共 64 份、K、V 只有 8 份）。「由幾個 query head 共用一個」偏向第二種，但前一句「分成好幾份」的「份」到底是幾份，這一格定不下來。兩種讀法算出來的 KV head 數一樣，所以後面的式子不受影響；卡住的只是 head 這個詞指什麼。

BLOCK [#i1 ¶11]
  我讀到的：attention 的運算量到 prefill 才成為瓶頸；prefill 把整段 prompt 一次算完，weights 只讀一遍就替全部 token 算，讀的時間被分攤掉，所以時間花在運算、卡的是算力。
  靠：這個單位加前文；KV cache 那一半是我自己的知識補的
  R9 「所以時間改花在運算」前面少一步。¶7 說 decode 一步的時間是兩項：讀 weights、讀每個 request 的 KV cache，表2 裡兩項各佔一半（14.7 ms 與 13.7 ms）。這一段只交代 weights 那一項被全部 token 分攤，沒說 prefill 時讀 K、V 的那一項怎麼了（不用讀？也被分攤？）。只靠這一段的字，我推得出「讀 weights 不再是瓶頸」，推不出「讀不再是瓶頸」。

BLOCK [#i1 表3 列1 ‹100K token 的 prompt›]
  我讀到的：100K token 的 prompt，「每個 token 和每個參數各算一次」這一項共 14.1 PFLOP。
  靠：只靠主張、例子對不上
  R16 列名說「每個 token 和 weights 的每個參數各算一次」，數字對不回去。照前情表列6，weights 是 141 GB、每個參數 2 bytes，也就是約 705 億個參數；乘 100,000 個 token 是 7.05 × 10^15 次，等於 7.05 PFLOP，格子裡卻是 14.1 PFLOP，剛好兩倍。文章沒說「算一次」是幾次浮點運算，這個 2 從哪裡來我指不出來。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i1 ¶11] 一句裡連著三步（weights 讀一遍、讀的時間分攤、所以卡算力），而且要自己回頭對 ¶7 的兩項，才發現 KV cache 那一項沒交代。
2. [#i2 ¶15] 過了，但 prefill 那一句要同時記住三件事：prompt 的 token 只跑下半、上半只替要輸出的 token 跑、下半每個 token 只讀一小段；「上半為什麼可以不替 prompt 的 token 跑」要回頭接 ¶12 的「上半的每一層都不存自己的」才接得上。
3. [#i1 註 n-pre 表1 列5 ‹一句話›] head、query head、KV head 三個詞在兩句裡出現，「一份」是哪一種 head 定不下來。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- 沒有
