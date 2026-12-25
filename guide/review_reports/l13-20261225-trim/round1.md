# 可讀性審查：l13.html（接縫）　2026-12-25　審了 65 個 ★（全包 378 個單位都讀過；第 4 章沒有 ★）
BLOCK 11（其中 2 個在沒有 ★ 的單位）　NIT 2

BLOCK [#i1 ¶5]
  我讀到的：ridge point 的式子只剩「算力 ÷ 記憶體頻寬」，weights 的大小不見了；一步的時間對 token 數畫出來先平後斜。
  靠：我自己的知識
  R9 「因為兩邊消掉了」少一步。表上只有讀 weights 那一列的式子有「weights 的大小」，運算那一列寫的是「每個 token 的 FLOPs」，看不到 weights，所以看不出有什麼可以消。要先知道每個 token 的 FLOPs 和 weights 的大小成正比（這裡剛好是 16 GFLOP 對 16 GB）才消得掉，這一頁沒寫，只說推導在別堂。
  R2 「兩邊」指哪兩邊沒說，要自己猜是「兩個時間相等」那條等式的兩邊。

BLOCK [#i1 ¶8]
  我讀到的：CPU 的 speculative execution 是先猜、對答案、猜錯丟掉；speculative decoding 照做，便宜的 drafter 猜，target model 對答案。
  靠：後面的單位
  R15 「drafter」第一次出現，沒有解釋。導讀裡做這件事的叫「draft model」，我得自己判斷兩個是同一個東西；把兩個名字接起來的那一句在 #i2 ¶1，在它後面。

BLOCK [#i4 ¶5]（沒有 ★）
  我讀到的：分母的 1 假設 verify k + 1 個 token 和 decode 1 個一樣久，條件是一步的 token 數還沒超過 206。
  靠：我自己判斷兩個詞是同一件事
  R15 「第 1 章的免費位置」在第 1 章找不到。第 1 章叫它「預算」「206 個 token 的位置」，沒有用過「免費位置」。#i7 ¶4「第 1 章那同一批免費位置」是同一個問題，#i6 ¶6 也接著用這個詞。

BLOCK [#i5 ¶8]
  我讀到的：第一種加法是 target 不動、只訓練 draft head，已經上線的 model 也能補。
  靠：我自己的知識
  R3 「（Medusa、EAGLE）」第一次出現，沒說是論文、方法還是 model。同一章的 DistillSpec、DFlash 都寫了「這篇論文的做法」，這兩個沒有；後面 ¶10 的「EAGLE 的後續版本」、¶11 的「Medusa 例外」都建立在它們上面。

BLOCK [#i5 ¶10]
  我讀到的：論文的最大倍數是在最好的條件下量的；EAGLE-3 在 batch 1 最高 6.5 倍，Meta 在大 batch 的 production 是 1.4 到 2.0 倍。
  靠：照位置對齊
  R5 Meta（2025）只有公司、年份和倍數，沒說它用的是哪一種 drafter。看不出它和 EAGLE-3 是同一種方法在兩種條件下，還是兩種方法，所以差距該不該全算在「條件」上，讀不出來。
  R12 「1.4 到 2.0 倍」沒寫是什麼的幾倍，要對回前一句的「是不開的」；兩個倍數也都沒說量的是每個 request 的速度還是整台的 throughput，第 7 章才說這兩個要分開看。

BLOCK [#i5 ¶11]
  我讀到的：block drafter 跑一個 pass 就填出一整段 draft，所以 draft 的成本不隨 k 增加；它接在 target 上，也要對著 target 訓練。
  靠：這個單位加前文，但 c 的意思要自己改
  R1 「成本從 c × k 變成 c」的 c 有兩種讀法。第 4 章定義 c 是「猜一個 token 的時間 ÷ target 一個 pass」，照這個定義，block drafter 填 16 個 token 只花猜 1 個的時間；可是這裡的意思應該是「drafter 跑一個 pass 的時間」，而且它有好幾層，這個 c 和前面 draft head 的 c 不是同一個數。
  R18 一段裡第一次講到 block drafter、block、diffusion language model、DFlash 四個名詞，又放進一組「5 層猜 16 個」對「1 層猜 8 個」的比較，還插了 Medusa 的例外，要自己在腦中排開。

BLOCK [#i5 註 n-vllm ¶1]
  我讀到的：在 engine 裡，前面講的那幾種 drafter 加一行設定就能開，vLLM 是例子。
  靠：後面的單位
  R2 「這些」是註的第一句，沒有對象。標題列了三樣（drafter 的指令、湊數的 token、k 跟著負載變的功能），正文前面是選 drafter 的表；要看到下面的 code 才知道指的是 drafter。

BLOCK [#i5 註 n-vllm ¶4]
  我讀到的：vLLM 有兩項功能，一項照 request 數換 k，一項照估計的 acceptance 決定每個 request 驗多長。
  靠：只靠主張、例子對不上
  R16 主張是「要讓 k 跟著負載變，列了兩項」。Dynamic Speculative Decoding 看 request 數，對得上；Adaptive Verification 看的是「估計的 acceptance」，不是負載，改的是「驗多長」，也不是 k。第二項對不回主張。#i8 ¶5 又把讀者指回這裡找「能讓 k 跟著負載變的功能」。
  R15 「Adaptive Verification」和上面第 3 個指令的 enable_adaptive_verification、¶3 的「多開一個選項，不驗湊數的」，要自己判斷是不是同一個功能；兩處說它做的事不一樣（不驗湊數的／照 acceptance 決定驗多長）。

BLOCK [#i7 ¶10]
  我讀到的：context 長了，小 model 當 drafter 的成本比 c 也會上升；MagicDec 用 target 自己當 drafter、只讀一小份 KV cache，量了三種 batch、四種長度。
  靠：我自己的知識
  R9 「因為小 model 省 weights 省得多，省 KV cache 省得少」沒有說為什麼，也沒有數字。前面只說過 KV cache 隨 context 變大，沒說過它和 model 大小的關係，所以 c 為什麼會漲，這裡推不出來。

BLOCK [#i7 圖4 說明]
  我讀到的：這張圖是 MagicDec 的實測；它的 drafter 就是 target，所以 context 4K 時開了比不開慢；前面那張圖的 1.6 倍是另一種 drafter 估的，兩個不衝突。
  靠：我自己的知識；照位置對齊
  R9 「Drafter 是 target 自己，所以 4K 時開了反而慢」少一步：drafter 和 target 一樣大，每猜一個 token 都要把整份 weights 讀一遍，c 就接近 1。前一段只說它「成本不隨 context 變」，沒說這個成本很高。
  R12 「1.6 倍」沒有標籤：沒說是 batch 64、k = 4，也沒說要和這張圖的哪一個數字比。
  R11 我回頭對了三處才懂它在解釋什麼：〈Batch 與 k〉圖的 batch 64 那兩列、這張圖 batch 64 的線、4K 那一點的 0.81。

BLOCK [#i8 表1 列5 ‹依據›]（沒有 ★）
  我讀到的：MoE 開 speculation 時 verify 要多讀 expert，猜得不準的任務會賠。
  靠：我自己的知識
  R9 「α 低的任務會變慢（第 7 章）」在第 7 章的 MoE 那一節找不到。那裡（#i7 ¶12）只說寫 code 的變快、做數學的變慢，沒有提到 α；「做數學的 α 比較低」這一步要自己補。

NIT [#i6 ¶4]
  我讀到的：node 數等於 verify 的 token 數；6 個 node 的 tree 和 6 個 token 的 chain 花一樣多，差在押一條長的還是分給幾條短的。
  靠：這個單位加前文
  R8 小標說「預算和 chain 相同」，正上方那張圖的圖說卻是「這個 tree 比 chain 多 3 個」。這裡的 chain 是 k = 6，不是圖上那條 3 個 node 的，要讀到第二句才分得開。

NIT [#i7 ¶7]
  我讀到的：每個 request 各用各的 k，model 算得出來，但 engine 不一定支援，用之前要先查。
  靠：這個單位加前文
  R7 前一段剛說 engine「本來就」把所有 request 的 token 接成一列、「各自的 k 可以不同」，這一段接著說 engine 不一定支援。兩句之間沒交代 engine 缺的是什麼，讀起來像前後相反。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i7 圖4 說明] 一行圖說要解釋兩張圖為什麼不衝突，卻少了「drafter 和 target 一樣貴」那一步，1.6 倍也要自己回頭找是哪一列。
2. [#i5 ¶11] 成本、做法的來歷、層數、和 EAGLE-3 的比較、訓練條件都在一段，而且 c 的意思中途換了。
3. [#i5 ¶10] 兩個倍數並列，看不出是不是同一種方法，也就不知道差距來自條件還是方法。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i5 註 n-vllm ¶1]「在 engine 裡，這些通常是一個設定。以 vLLM 為例：」：#i5 ¶2 已經說加一行設定就能開，下面 code 的說明也寫了是 vLLM 的三種設定，所以沒有少。
- [#i5 註 n-vllm ¶3]「沒有比對到時，n-gram 和 suffix 都用重複的 token 湊滿 k 個。」：上面第 2、3 個指令的註解各說過一次，#i5 ¶15 也說了 vLLM 是湊滿的那一種。
- [#i7 ¶10]「大 batch 配長 context，要多長才划算？」：只安排閱讀，下一句的 MagicDec 就是在量這件事。
- [#i2 ¶2]「一輪（round）有三個階段：」：同一段開頭的小標已經說了三個階段是哪三個，「一輪」導讀也定義過。
- [#recap ¶5]「方法的名字與出處收在〈查閱〉。」：前一節就是〈查閱〉，它的第一段已經說過。

（審查包的格式：#i9 註 n-drafters 的列 4–8、10、12–14 欄位往左移了一格，例如 ‹類› 是 SWIFT、‹名字› 是 2024。看起來是「類」那一欄跨列合併、抽取時沒補上，所以沒有標 R4。我沒有開 HTML 確認頁面上是不是對的。）
