# 可讀性審查：l14.html（接縫，第二輪）　2026-12-25　審了 28 個 ★
BLOCK 2（還在 1、修出來的新的 1）　NIT 0

第一輪的 13 個 BLOCK：12 個原本標的問題解掉了（其中 #i4 ¶8、#i7 ¶5 各留一個小尾巴，見最下面），#recap ¶3 還剩一部分。

BLOCK [#recap ¶3]（還在，範圍縮小）
  我讀到的：8 bit 的 weights 不太用處理 outlier；activations 用 INT8、或「降到 4 bit」時要處理，AWQ 是 4 bit 時的一種做法；3 bit、2 bit 就明顯變差。
  靠：我自己的知識（回想第 2、3 章，才判斷 4 bit 說的是 weights）
  R1 「activations 用 INT8，或降到 4 bit，就要處理」有兩種讀法：activations 降到 4 bit，或 weights 降到 4 bit。照句子讀是前一種，因為「降到 4 bit」前面唯一的主詞是 activations；第 2 章的結論（4 bit 一定要處理 outlier）是照 weights 算的。
  R2 照前一種讀法，緊接著的括號就變成「AWQ 是處理 4-bit activations 的做法」，和第 3 章、7.1 的表（AWQ 只量化 weights，activations 沒有動）相反。上一輪標的「AWQ 對不上 activations」因此還在。這個句型上一輪就有，我當時只標了「這些做法」，沒有標主詞。

BLOCK [#i8 註 n-methods 表1 列11 ‹一句話›]（新的，修改時刪掉理由造成的）
  我讀到的：K 的 outlier 固定在幾個 channel，所以每個 channel 一個 scale；V 沒有固定的 outlier，所以每個 token 一個 scale；KVQuant 再加不等距的格點。
  靠：我自己的知識
  R9 K 那一句推得出來：3.1 說過，自己一組的 outlier 只拖累自己那一組。V 那一句的「所以」少了一步：「沒有固定在某個 channel」只說明按 channel 分沒有好處，沒說明為什麼按 token 分就有好處。上一版的理由（重要的 token 不該被別的 token 影響）刪掉之後，這裡沒有別的理由補上。
  R1 「V 沒有這種固定的 outlier」也有兩種讀法：V 有 outlier 但位置不固定，或 V 沒有 outlier。6.2 說「照 K、V 各自的 outlier 分組」，像是前一種，但這裡沒有說。

最難讀的三處（即使都過也要列，依難度排）：
1. [#recap ¶3] 「降到 4 bit」的主詞是 activations 還是 weights，要回想第 2、3 章才知道。
2. [#i8 註 n-methods 表1 列11 ‹一句話›] V 為什麼每個 token 一個 scale，「所以」前面沒有理由。
3. [#i2 ¶14] 過了：相除那一步補上了，每個結果後面都接著結論，所以沒有標 R18。但一句話裡有三種情況（INT4 的 weights、INT8 的 weights、INT8 的 activations）和兩個倍數（6 倍、20 倍），已經到上限，再加一個數字就會是 R18。

可以刪的句子（最多五句，沒有就寫「沒有」）：
沒有

沒有全解、但作者的理由成立，不計入 BLOCK（TRIAGE 標 needs-source）：
- [#i4 ¶8] 等價的理由補上了。Rotation 為什麼有幾處不能事先乘進 weights、是哪幾處，還是沒寫；原文也沒有，不該自己編。少了它，這一段的主張和代價仍然讀得懂。
- [#i7 ¶5] K 這一族是什麼補上了。前一段「多半改用下一族，不用 Q4_0」還是沒有機制；結果在 5.2 的圖上看得到（Q4_0 的 KL divergence 是 Q4_K_M 的兩倍多）。

作者判「不修」的兩處：
- [#i4 表1] 的 NIT：理由成立，四種處理現在各有一段，表的四列都對得回去。
- [#i3 ¶3]：TRIAGE 寫不修，但審查包裡已經改成「在最後的〈查閱〉」，這個 BLOCK 算解掉。TRIAGE 那一行和頁面現在不一致。

全部通過的單位不列。
