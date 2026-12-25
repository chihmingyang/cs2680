# 可讀性審查：l09.html（第二輪，指定定位）　2026-12-25　審了 3 章 27 個單位
BLOCK 4　NIT 1

BLOCK [#i4 ¶12]
  我讀到的：使用者還在讀回答的時候，把那個 request 的 KV 先從 GPU 搬到 CPU 的記憶體，下一輪再搬回來，代價是搬的時間；但「暫時沒在跑的 request」是哪一種 request，我有兩種讀法。
  靠：這個單位加前文
  R1 「暫時沒在跑的 request」有兩種讀法：（a）第 1 章 ¶10 被 scheduler 暫停（preempt）的 request；（b）已經做完的 request。例子（使用者在讀回答）指向（b），可是第 1 章 ¶12 說 request 結束時 KV cache 就釋放，做完的 request 照前文已經沒有 KV 可以搬。
  R15 要讀成（b），我得自己判斷「暫時沒在跑的 request 的 KV」就是第 1 章「prefix cache 多留一段時間的上一圈 KV cache」；這個單位沒有一句話把兩個名字接起來。「下一輪」和前文 agent 的「下一圈」是不是同一件事，也是我自己猜的。

BLOCK [#i6 ¶5]
  我讀到的：decode 時不用把 K、V 還原，因為還原只是多乘一個矩陣，可以事先併進 query 那一邊的矩陣，直接拿 latent 算分數；代價是 latent 比一個 head 的 k 長、每個 head 都要對它算一次；另外那 64 個數記 token 的位置，不壓縮、留在 cache。
  靠：這個單位加前文（前半）；後半「位置」那一句只能照抄
  R3 「attention 算分數時要用到位置」：第 3 章講的分數只有 q 和 k 的內積，整份審查包到這裡沒有說過 token 的位置怎麼進到分數裡。「位置」在這裡第一次當成 attention 要用的一樣東西出現，沒有解釋；為什麼這一段「不壓進 latent」也沒有寫，我只能重複原句。

BLOCK [#i6 ¶11]
  我讀到的：attention 每一步最多讀 2,048 個 token，但 K、V 全部要存，因為這一步沒挑中的下一步可能挑中；indexer 自己每一步還是要看過每個 token、也另存一份 key；結論是省運算和讀取、不省容量。
  靠：這個單位加前文；「省運算和讀取」那一半要靠我自己補
  R9 「所以 sparse attention 省的是每一步的運算和讀取」：前一句才說 indexer 每一步仍要看過前面每個 token，那每一步要碰的 token 數並沒有封頂。要推出「省」，少了一步「indexer 看一個 token 比 attention 讀一個 token 便宜很多、為什麼便宜」；文章沒說為什麼 indexer 比較便宜。
  R6 括號「它比 attention 便宜多少，本文查的資料沒有寫」先假定了「比較便宜」，但前面沒有寫過這件事；我看不出這句是在替結論打折，還是在說結論其實沒有數字撐。

BLOCK [#i6 ¶12]
  我讀到的：表上的取捨分兩種：sliding window、linear 與 SSM、sparse 放棄「每一步完整讀到每個 token」，MLA 只是多算一點；所以 sliding window 和 linear attention 的 model 會留幾層完整 attention，sparse 每一步重新挑所以不必留，MLA 每一層都讀得到全部也不必混。
  靠：這個單位加前文
  R16 主張把第一種列成四樣（sliding window、linear、SSM、sparse），後面逐一交代後果時只有 sliding window、linear attention、sparse、MLA；SSM 對不上任何一句。我看不出用 SSM 的 model 是不是也留完整 attention 的層（「所以」那句只寫「sliding window 或 linear attention」，下圖的說明也沒有 SSM 的 model）。

NIT [#i6 圖2 內容]
  我讀到的：兩列各 8 個 token；完整 attention 時最後一個 token 讀全部，sliding window（w = 3）只讀最近 3 個，前面 5 個不讀也不存。
  靠：這個單位加前文
  R8 「兩列各 8 個 token」和「最後一個 token 讀前面全部 8 個」對不上：一列只有 8 個，最後一個的「前面」只有 7 個。要 3 + 5 = 8 才數得通，得把「讀」讀成包含它自己；[#i6 ¶2] 的「讀前面全部 n 個」是不是也含自己，文字沒說。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i6 ¶5] 一段裡有三件事：矩陣併進 query 那一邊、latent 比 k 長所以多算、另外 64 個數記位置；「相鄰的矩陣（算分數時是 query 那一邊的）」要自己在腦中把連乘排出來才跟得上，位置那一句沒有前文可以接。
2. [#i6 ¶12] 一段裡處理五種做法、兩種分類、三種後果（要留、不必留、不必混合），要自己排一張「做法 × 屬於哪一種 × 要不要留完整 attention 層」的表，排完才發現 SSM 那一格是空的。
3. [#i4 ¶12] 要回頭對第 1 章 ¶10（preempt）、¶12（request 結束就釋放、prefix cache 多留）才能決定「暫時沒在跑的 request」指哪一種。
（另外兩處過了但要停一下：[#i5 圖2 說明]「贏過其他 open-weight model」要自己判斷 Llama 3.1 405B 算在「其他」裡；[#i6 ¶8]「Kimi Linear、Qwen3.5 也是同一種配方」看不出同的是「Gated DeltaNet 配完整 attention」還是連 3:1 也一樣。[#i5 ¶6]「剩下運算還省」沒有說 decode 時省下運算換到什麼。）

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i4 圖6 說明]「103K token 的 KV cache 在 decode 時都要在 GPU 上。」：[#i4 ¶15] 剛用幾乎同樣的字說過，圖說留「上面的運算差 23 倍，下面的記憶體一樣多」我就知道圖在比什麼。
- [#i5 圖2 說明]「長條照比例。」：圖的內容自己寫了「兩條照比例的橫條」，拿掉沒有少知道。
- [#i6 ¶11]「Attention 讀的量封頂在 2,048，存的量照樣全部存」的前半（「讀的量封頂在 2,048」）：[#i6 ¶10] 和 [#i6 圖5 說明] 都已經說過讀的量封頂，這裡只要留「存的量照樣全部存，因為……」那個原因。
