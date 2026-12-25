# 可讀性審查（接縫）：l09.html　2026-12-25　讀了全部 323 個單位，審了 66 個 ★（10 章加 #recap）
BLOCK 13　NIT 4

BLOCK [#i1 ¶5]
  我讀到的：prefill 順便把 prompt 每個 token 在每一層的 key、value 存起來，合稱 KV cache，會隨 context 變大，一直佔著 GPU 記憶體。
  靠：後面的單位（第 3 章 ¶6 才說「前面 token 的 K、V 不會變，存起來不重算」）
  R13 這裡只說「存起來」和佔多少，沒說存來做什麼。¶3 說每一步要「把加長的序列送回 model」，圖2 和 ¶4 卻說 decode 一步只輸入、只算 1 個 token；讓這兩句不衝突的理由就是 KV cache，第 1 章沒有寫。只讀到這裡，會以為 ¶3 和圖2 互相矛盾。

BLOCK [#i3 ¶8]
  我讀到的：把 8,192 維切成 64 個 128 維的 head，運算量不變，至於「model 學到什麼」怎麼變，寫不出來。
  靠：這個單位加前文，但最後半句落空
  R1 「只改變 model 學到什麼」沒說改變成什麼。¶2 說「head 的細節在本章後面」，到了這裡只知道切 head 不多花運算，還是不知道為什麼要切。

BLOCK [#i6 ¶1]
  我讀到的：改 KV cache 的做法有五類，四類少存，一類（sparse attention）少讀。
  靠：這個單位加前文；分類讀得懂，五個名字是空的
  R3 MLA、SSM 第一次在正文出現，只有縮寫，沒有全名也沒有一句話說是什麼（要到圖1 內容、¶4、¶6）。
  R18 sliding window、MLA、linear attention、SSM、sparse attention 五個名字並列，前面都沒解釋過（第 4 章 ¶4 提過其中三個，也只有名字），讀的時候只能先硬記哪四個在這邊、哪一個在那邊。

BLOCK [#i6 ¶5]
  我讀到的：linear attention 不存每個 token 的 K、V，只留一個固定大小的 state，新 token 加進去，state 不變大。
  靠：我自己的知識（「加進去」是把數字加總到同一組數上，不是多接一格）
  R9 「每個新 token 都加進去，所以……state 都一樣大」：前面 KV cache 也是每個 token 加一格，結果是變大。這裡為什麼加了不變大，少了那一步；state 裡面是什麼也沒說。

BLOCK [#i6 ¶6]
  我讀到的：SSM 也用固定大小的 state，代價是記不住全部細節，抄寫測驗裡最大的 Mamba 輸給最小的 Transformer。
  靠：這個單位加前文；「形狀」和「混著用」兩處對不到東西
  R1 「和 linear attention 差在 state 的形狀」：兩邊的 state 各是什麼形狀，前後都沒寫，讀完不知道差在哪。
  R2 「實際的 model 混著用」：混的是哪兩樣沒說（要到 ¶8 才知道是和完整 attention 的層混）。
  R9 冒號後面的〈Repeat After Me〉證明的是「記不住細節」，位置上卻接在「所以實際的 model 混著用」後面，讀起來像在證明混用。

BLOCK [#i6 ¶7]
  我讀到的：DSA 用 indexer 挑 2,048 個 token 給 attention 讀，KV 照存；indexer 自己仍要掃過前面每個 token，所以讀的總量還是會長，但長得慢。
  靠：我自己的知識（indexer 每個 token 只讀 128 個數，比完整的 K、V 少很多）
  R9 「只是慢很多」前面沒有寫為什麼慢很多。
  R12 「每層每個 token 128 個數」沒有對照：attention 原本每層每個 token 要讀幾個數沒寫，看不出 128 是大是小，也看不出它就是「慢很多」的理由。

BLOCK [#i6 ¶8]
  我讀到的：hybrid model 只留一部分層做完整 attention，其餘換成存得少的做法，圖2 是例子。
  靠：只靠主張、例子對不上
  R16 標題說「少數層留完整 attention」，圖2 的 gpt-oss-120b 是 1/2 的層，不是少數（Gemma 3 的 1/6、Qwen3-Next 的 1/4 對得上）。圖2 還畫了 Llama 3.1，每一層都是 full attention，不是 hybrid，正文和圖說都沒說它是對照。

BLOCK [#i7 ¶2]
  我讀到的：GQA 的 model，從 config.json 拿三個數代進第 3 章的公式，就得到每個 token 的 KV cache。
  靠：我自己的知識（config.json 是跟著 open-weight model 一起放出來的設定檔）
  R3 config.json 從頭到尾沒有解釋是什麼、在哪裡拿。第一次出現是第 6 章圖2 的說明，也只有名字；這一節的做法整個靠它，所以標在這裡。

BLOCK [#i7 註 n-model-kv ¶1]
  我讀到的：MLA 每層每個 token 存 512 個數的 latent、64 個「記位置的數」，DeepSeek-V3.2 再加 indexer 的 128 個，乘層數和 byte 數。
  靠：這個單位加前文；「記位置的數」靠我自己的知識
  R3 「記位置的數」：前面沒有提過 attention 需要知道 token 的位置。第 6 章 ¶4 和表1 都說 MLA 只存「一個 latent」，這裡多出 64 個數，沒說為什麼要另外存。

BLOCK [#i7 ¶5]
  我讀到的：圖3 只比記憶體，品質、軟體支援、固定的那筆記憶體都沒算，Qwen3-32B 要改設定才能到 128K。
  靠：只靠主張、例子對不上
  R16 「這張圖」是圖3，圖3 只有 Qwen3-32B（每層都是完整 attention）和 Qwen3-Next（linear attention 的 state），沒有哪個 model 有 local 層。「local 層……另佔的一筆固定記憶體，圖上都沒算」在圖上找不到對象（有 local 層的 gpt-oss 在圖2）。
  R15 「serving engine（把 model 跑成服務的軟體）」和第 1 章 ¶1 的「serving 系統（把 model 放在 GPU 上、替很多使用者回答 request 的程式）」定義幾乎一樣，名字不同，要自己判斷是不是同一個東西。

BLOCK [#i8 ¶9]
  我讀到的：同一批題目，中文的 token 數是英文的 0.92 到 1.15 倍，所以寫中文不會比較省。
  靠：只靠主張、例子對不上
  R16 主張是「不會比較省」，0.92 倍卻是省了 8%。數字跨在 1 的兩邊，支持的是「有的 tokenizer 省一點、有的貴一點」。
  R6 「只看方向」：範圍跨過 1，看不出要我看的是哪個方向。

BLOCK [#recap ¶4]
  我讀到的：人數和對話長度分同一塊 43 萬 token 的空間；多輪對話留著 KV cache，省運算、不省記憶體。
  靠：這個單位加前文，但名字要自己對
  R15 第 4 章講這件事時，場景是「agent 的一圈」，名字是 prefix cache。這裡換成「多輪對話裡，前面讀過的部分留著 KV cache」，兩個名字都沒出現，正文也沒說過多輪對話和 agent 的一圈是同一種情形，要自己判斷它就是 prefix cache。

BLOCK [#i10 ¶2]
  我讀到的：有一種訓練方式讓 model 多預測後面幾個 token，推論時能加速 decode，細節在別堂。
  靠：這個單位；為什麼能加速寫不出來
  R9 「推論時可以拿來加速 decode」沒說為什麼。第 1 章說 output 的 token 只能一個一個算，這句和它衝突，中間少一步。
  R7 這一章是〈查閱：符號、公式〉，前一個單位是公式表，這句不是符號也不是公式，前後都沒有接它的東西。

NIT [#i2 ¶5]
  我讀到的：n 個 token 各查到一個長 d 的 vector，疊起來就是 n × d 的矩陣 X。
  靠：這個單位加前文（¶2、圖1）
  R7 前一段在講 embedding table 佔多少參數，這一段直接從「整段 prompt 有 n 個 token，就疊成……」開始，沒說疊的是查到的那些 vector，要回到圖1 才接得上。

NIT [#i4 ¶16]
  我讀到的：對單一 agent，prefix cache 省運算不省記憶體，所以能同時跑幾個 agent 先卡在 KV cache。
  靠：這個單位加前文（¶15 的 33.8 GB）
  R11 「140.9 GB，放不下幾個這麼長的 context」：要回 ¶15 拿 33.8 GB 自己除，才知道是 4 個。

NIT [#i6 表1 列1 ‹做法›]
  我讀到的：第一列是對照組，完整 attention 加 GQA。
  靠：這個單位加前文
  R7 前一段在講 sparse attention 的 indexer，下一個單位就是五列的表，沒有一句話說這張表在整理什麼。

NIT [#i7 註 n-model-kv ¶2]
  我讀到的：Qwen3-Next 有一筆 36 MiB 的固定開銷，context 短於約 160 個 token 時，比 Qwen3-32B 省下的還不夠付這一筆。
  靠：這個單位加前文（表1 列3、列6）
  R11 160 要從表上拿 256 KiB 和 24 KiB 相減，再拿 36 MiB 去除，文字沒寫這一步。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i1 ¶5] KV cache 存來做什麼沒說，¶3「把加長的序列送回 model」和圖2「只算 1 個 token」讀起來互相矛盾。
2. [#i6 ¶6] SSM 和 linear attention 差在 state 的「形狀」，兩邊的形狀都沒寫；連同 ¶5 的「加進去」，讀完分不出這兩類。
3. [#i3 ¶8] 切 head「只改變 model 學到什麼」，沒說改變了什麼，不知道為什麼要切。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i1 ¶2]「只有 ③ 和 ④ 是 GPU 上的 model 在算。」：這一段第一句說了灰色四段不用 GPU，圖1 也標了青色、黃色兩段是 GPU 在算。
- [#i2 ¶7]「後面會用到的關鍵是：一個 token 乘過一個矩陣，運算次數是那個矩陣參數數量的 2 倍。」：¶6 的標題剛說過，¶17 用到時又說一次，下一句「把 6 個 token……」接得上。
- [#i3 圖4 說明]「Llama 3.1 70B 也是 GQA，64 個 query head 共用 8 個 KV head，KV cache 是 MHA 的 1/8。」：緊接的 ¶10 第一句是同一件事。
- [#i7 註 n-model-kv ¶1]「全部以 BF16 計。」：¶3 最後一句一模一樣。

全部通過的單位不列。
