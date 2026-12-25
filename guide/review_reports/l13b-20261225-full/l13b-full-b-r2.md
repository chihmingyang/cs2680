# 可讀性審查：l13b.html（第二輪，只審指定定位）　2026-12-25　審了 4 章 16 個單位
BLOCK 1　NIT 0

BLOCK [#i4 ¶7]
  我讀到的：只靠固定 state 的 model 做不好一字不差的回頭查（Kimi Linear 的論文也說這是純 linear attention 最主要的瓶頸），所以實際的 model 把 state 層和「完整的 attention」層排在一起，叫 hybrid；Kimi Linear 和 Qwen3-Next 都是 3 層配 1 層。
  靠：我自己的知識（判斷「完整的 attention」就是第 3 章的 global 層、「hybrid」和第 3 章的「混用」是不同的東西）
  R15 「hybrid」對上第 3 章的「local 與 global 層混用」：第 3 章 ¶7 講混用時引的出處就叫〈Hybrid 架構〉，這裡又說「把兩種層排在一起，叫 hybrid」。這個單位沒有一句話說兩者是同一類還是不同類、差在哪裡；我得自己判斷「混用是小 window 的 attention 配全讀的 attention，hybrid 是 state 配全讀的 attention」。
  R15 「完整的 attention」對上第 3 章的「global 層」（照舊讀全部的 token）和第 1 章的「一般的 attention」：三個詞應該是同一種層，但這裡沒有一句話接起來，也沒說「完整」是指每個 token 一格、每一步讀全部。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i4 ¶7] 「hybrid」「完整的 attention」和第 3 章的「混用」「global 層」要自己對，見上面的 BLOCK。
2. [#i6 圖3 內容] 四列各有一套「留下什麼、從哪裡接」；第二列說「只有存過快照的位置能接，所以從第 8 個接」，為什麼第 12 個的快照不能用，要自己從「只有前 11 個相同」推，到第四列才有寫出來的理由（混進了舊 request 的第 12 個）。第三列「否則重算」沒說要重算多少。
3. [#i4 ¶10] 要回頭對表的第一列與第二列：6 倍是和第一列的 decode「2 倍多」比（不是 prefill 的 2.9 倍），因為第二列量的是每秒產生的 token 數；這個對應要自己看出來。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i4 ¶10]「單一個 request 只快第一列那麼多。」：前半句已經說 6 倍是把多跑的 request 算進去，表的第一列也已經寫了單一 request 的倍數，刪掉沒有少知道一件事。
