# 可讀性審查：l13.html　2026-12-25　審了 6 章 38 個單位
BLOCK 4　NIT 4

BLOCK [#i5 ¶16]
  我讀到的：沒比對到時，有的 engine 不 draft；有的用湊數的 token 補滿 k 個、全部送去驗，例子是這一章最後的第 3 個 vLLM 指令。
  靠：只靠主張、例子對不上
  R16 主張是「湊滿 k 個送去驗」，但第 3 個指令裡開著 enable_adaptive_verification，註解寫它「只驗值得驗的」，「不加就 8 個全驗」。照註解，這個指令正好不會把湊滿的 8 個全驗。讀者對完兩處，不知道照抄這個指令在滿載時會不會白驗，而表3 列1 與第 8 章的表都要他先確認這件事。

BLOCK [#i7 ¶8]
  我讀到的：每個 request 各用各的 k，算得出來，但各家 engine 支援的程度不同，要先查。
  靠：這個單位加前文，但要自己在腦中排一張 engine 對功能的表
  R18 一段裡有三個 engine，每個又分「依什麼換 k」「整批還是每個 request」「chain 還是 tree」「省 draft 還是省 verify」；TensorRT-LLM、Adaptive Verification、draft_early_exit 都是第一次出現。主句是「圖上這種排法 model 算得出來，但 engine 不一定支援」加最後一句「先查 engine 能不能讓每個 request 各用各的 k」。拿掉不影響主句的補充：「SGLang 還看最近平均收下幾個」、「只限 chain，開 tree 時不能用」、「EAGLE、MTP……draft_early_exit……」整句。
  R1 讀完答不出 vLLM 算不算支援圖上的排法：它猜的一樣長、驗的不一樣長，段落沒有說這算哪一邊。
  R2 「EAGLE、MTP 要連 draft 的時間也省」前面在講 engine，這裡忽然換成 drafter，沒說是在 vLLM 上用這兩種 drafter 的時候。
  另外，這段讀起來像各家的完整清單，vLLM 只有 Adaptive Verification；[#i8 ¶7] 卻說 vLLM 也能依 request 數換 k（Dynamic Speculative Decoding）。

BLOCK [#i7 ¶11]
  我讀到的：context 變長時 drafter 也變貴，MagicDec 讓 drafter 只讀固定大小的 KV cache，甚至拿 target 自己當 drafter。
  靠：我自己的知識補上的因果
  R9 「drafter 自己要讀的 KV cache 也變大，c 會跟著漲」少一步。c 是 drafter 的時間 ÷ target 一個 pass 的時間（第 4 章）；兩段之前的 ¶9 才說 context 變長會讓 target 的一步變成 4.7 倍。分子分母都在變大，文章沒說為什麼分子漲得比較快。

BLOCK [#i8 表1 列3 ‹依據›]（連同 ‹判斷›）
  我讀到的：滿載、過了 ridge point 時關掉用 model 猜的 drafter，retrieval draft 在兩個條件下可以留。
  靠：我自己的知識補上的因果
  R9／矛盾 [#i7 ¶3] 說 compute-bound 時 throughput 照 E ÷ (k + 1) 打折，只要 α 小於 1 就賠，「最好的 k 是 0」。這條和 draft 便不便宜無關，所以 retrieval 就算 c 約 0，比對到時最多打平。這一列的目標又是整台的 throughput。格子只寫了留著的前提，沒寫留著能得到什麼，讀者會覺得和第 7 章相反。

NIT [#i5 表2 列3 ‹第二份 weights 與 KV cache›]
  我讀到的：block drafter 不是完整的 model，但有 5 到 8 層，比 draft head 多。
  靠：這個單位加前文
  R11／矛盾 ¶6 用層數說明 c 為什麼小。照這把尺，圖3 畫的 k = 4 是 draft head 跑 1 層 × 4 次，block drafter 跑 5 到 8 層 × 1 次，後者不比較便宜；¶1「由貴到便宜排」和圖3 標題「越往下，draft 越便宜」說的卻相反。要 k 夠長才成立，文章沒說。

NIT [#i5 表3 列1 ‹理由›]
  我讀到的：retrieval 不用訓練、不必多載 model；滿載時要先確認 engine 在沒比對到時不會送驗。
  靠：這個單位加前文（¶16）
  R7 「先確認 engine 沒比對到就不驗」要回頭想到 ¶16 才斷得對句；欄名是「理由」，後半句是一個要做的動作。

NIT [#i4 圖2 說明]
  我讀到的：greedy 的三條都用 k = 7；temperature 1 的三條，k 依 drafter 由小到大是 7、5、3。
  靠：這個單位加圖
  R8 圖裡的「組」是一個 drafter 大小（三組，每組兩條），圖說的「Greedy 的三組」是三條橫條，同一個字指兩種東西。

NIT [#i9 表1 列1 ‹類›]
  我讀到的：最早提出這個做法的兩篇論文，drafter 是小 model。
  靠：這個單位加前文
  R7 ¶2 說這張表「依第 5 章的四類」，第一列的類卻是「較早的論文」，不是四類之一；同一列又寫 drafter 是小 model，讀者會以為它該歸 Separate model。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i7 ¶8] 三個 engine 各自的限制擠在一段，讀完答不出哪一家支援圖上的排法。
2. [#i8 表1 列3 ‹依據›] 要和第 7 章「最好的 k 是 0」對起來，對不起來。
3. [#i7 ¶11] c 是比值，分子分母都隨 context 變大，卻只講了分子。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i7 ¶6]「本文的判斷是，第 5 章那張表裡論文和 production 的差距，一部分來自 batch，另一部分來自拿來比的程式不同。」：第 5 章 ¶11 已經寫了同樣的兩個原因，而且寫成事實；這裡又說是「本文的判斷」，兩處的把握程度不一樣。

審查包的標籤（不計入 BLOCK／NIT）：
- [#i5 表1 列2] 的兩格標成 ‹誰量的›、‹條件›，內容卻是條件與 speedup；[#i9 表1] 列 4 以後也有同樣的位移。看起來是第一格跨列合併，mkreview.py 沒有把欄名往後推。這是從審查包推的，沒有開 HTML 確認；如果頁面上真的沒有合併，[#i5 表1 列2] 就是 R4 的 BLOCK。
