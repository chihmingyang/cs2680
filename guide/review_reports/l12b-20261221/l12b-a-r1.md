# 可讀性審查：L12b　2026-12-20　審了 4 章 134 個單位
BLOCK 16　NIT 6

BLOCK [#i1 註 n-prev 表1 列3 ‹一句話›]
  我讀到的：前面每個 token 在每一層算出的 K、V 兩組 vector 存在 GPU 記憶體，下一步直接讀；每個 request 一份，Llama 3 70B 每個 token 佔 320 KiB。
  靠：後面的單位
  R13 「每一層」要到列 6（Layer、FFN、head）才說 model 是一種 block 疊很多層；讀列 3 時我不知道「層」是什麼，K、V 為什麼是「每一層」各算一次。
  R3 「K、V」只說是兩組 vector，沒說各是什麼、誰用它。

BLOCK [#i1 ¶9]
  我讀到的：每張 GPU 放一份完整的 model（一個 replica），前面有 router 把 request 分過去，replica 之間不傳資料，所以 G 個 replica 的 throughput 約 G 倍。
  靠：這個單位加前文
  R15 「router」和前面的「load balancer」（導讀 ¶3、表2 列1）：兩個詞都放在 replica 前面分 request，我得自己判斷是同一個東西，沒有一句話接起來。

BLOCK [#i1 ¶12]
  我讀到的：同一段對話的下一輪如果被分到別的 replica，上一輪留下的 KV cache 用不到，要重算。
  靠：我自己的知識
  R9 文章沒說為什麼下一輪用得到上一輪的 KV cache。前情只說 KV cache「每個 request 各有一份」；下一輪是另一個 request，它為什麼能接著用前一個 request 的暫存，沒有寫。

BLOCK [#i1 ¶13]
  我讀到的：每個 replica 都要自己放一份 weights，多一個 replica 就少一份 weights 大小的空間給 KV cache。
  靠：這個單位加前文
  R16 ¶9 說「它有三個限制」，後面列了四項（¶10 放不下、¶11 不會變快、¶12 KV cache 留在各自的 replica、¶13 weights 放 G 份）。我數不出哪三個；看不出 ¶13 算第四個限制，還是另一段補充。

BLOCK [#i2 ¶2]
  我讀到的：FFN 對一個 8,192 長的 vector 做兩次矩陣乘法：up 矩陣的每一欄算出一個中間值（共 28,672 個），各自過 activation，down 矩陣的每一列再把一個中間值的貢獻加進輸出。
  靠：這個單位加前文
  R18 一段裡第一次出現的名詞有七個：中間值、hidden size、up、activation、down、column-parallel、row-parallel（後兩個在開頭那句，下一段才解釋）。我要自己排一張「哪個矩陣、幾欄幾列、哪一邊對輸入、哪一邊對中間值」的表才跟得上。
  R2 「每一欄算出一個中間值」沒說一欄怎麼算出一個值（欄和輸入做了什麼）；up 的列數是多少也沒寫，我只能從 down「列數和中間值一樣多」反推。

BLOCK [#i2 ¶5]
  我讀到的：如果 up 改成依列切，每張 GPU 只算得出中間值的部分和，要先跨 GPU 加總才能過 activation，多一次通訊；因為 activation 不是線性的，不能各做再加。
  靠：我自己的知識
  R9 文章沒說為什麼「依列切」會讓每張 GPU 算出的是「中間值的部分和」。前文沒寫一個中間值是一欄和輸入逐項相乘再加起來，所以「切掉幾列＝每個中間值只加了一部分」這一步是我自己補的。

BLOCK [#i2 ¶7]
  我讀到的：All-reduce 的成本看兩個數字：要加總的資料 M（一個 token 約 16 KB）和 GPU 張數；4 張時每張總共送出約 1.5 份 M。
  靠：我自己的知識
  R9 「先加總、再把結果分回去」推不出 1.5 份。這兩步各送多少、為什麼不是 1 份或 3 份，沒有寫。後面表1 列2 的式子 2 × (G − 1) ÷ G × M 也只給式子，沒說 2 和 (G − 1) ÷ G 各是什麼；3.9 MB 整個靠這個式子。

BLOCK [#i2 ¶8]
  我讀到的：Attention 分成 64 個 head、互不相干，最後才由 output projection 合起來，結構和 FFN 的中間值一樣，所以每張 GPU 拿 1/4 的 head，最後做一次 all-reduce。
  靠：這個單位加前文
  R3 「query、key、value（Q、K、V）」第一次寫出全名，沒說這三樣各做什麼；「output projection」只說是最後一個矩陣。
  R2 「三個矩陣只放這些 head 的欄」：矩陣的欄怎麼對到 head（一個 head 佔哪幾欄）前面沒寫，我是套 FFN「一欄一個中間值」猜的。

BLOCK [#i2 ¶11]
  我讀到的：All-reduce 的次數只看層數，每次的量看一步裡有幾個 token（batch 64 個 request 是 64 倍，prefill 32K token 是三萬多倍）；張數越多，通訊佔的比例越高。
  靠：這個單位加前文
  R10 「一步」被當成一個單位在用（「一步裡有幾個 token」），前面沒有定義它是什麼。
  R1 表1 列3 的列名是「每個 token 的 all-reduce 次數」，這裡又說「不管一步裡有幾個 token，都是 160 次」。160 次是每個 token 還是每一步，兩句對不起來。
  R16 說「帶走兩件事」，列了第一、第二，接著又有「張數也有影響」，我數到三件。

BLOCK [#i3 ¶6]
  我讀到的：Micro-batch 越多 bubble 越小，GPipe 說 m 到 stage 數的 4 倍以上可以忽略；只有一批時四分之三的 GPU 時間是空的。
  靠：這個單位加前文
  R5 「GPipe 的經驗是……可以忽略」只有出處加一句結論，沒說它量到什麼、忽略指的是對什麼的影響。
  R9 對回表1 列2：4 個 stage、m = 16 正好是 4 倍，bubble 還有 16%。為什麼 16% 算可以忽略，沒有寫。

BLOCK [#i4 ¶2]
  我讀到的：MoE 每一層的 FFN 換成很多個 expert，router 替每個 token 挑幾個；weights 大多是 expert，所以把 expert 分到各張 GPU，讓 token 去找它的 expert。
  靠：這個單位加前文
  R2 這裡的「router」替 token 挑 expert；第 1 章 ¶9、¶12 的「router」把 request 分給 replica。同一個詞指兩個東西，沒有一句話分開。
  R13 開頭那句的「all-to-all」要到 ¶6 才解釋。

BLOCK [#i4 ¶7]
  我讀到的：EP 每個 MoE 層做 2 次 all-to-all，每個 token 送 k 份 vector；4 張 GPU、80 層、k = 2 時每張 GPU 每個 token 送出約 3.9 MB，和 TP 差不多。
  靠：照位置對齊
  R12 3.9 MB 算不回來。照這一句給的因子：80 層 × 2 次 × 2 份 × 16 KB，我算出約 5.2 MB。少了哪個因子沒寫（式子在〈查閱〉，不在這裡），而且結果和 TP 的 3.9 MB 一字不差，看不出是巧合還是同一個式子。
  R15 「流量」和第 2、3 章的「通訊量」：我得自己判斷是同一把尺。「流量」在導讀 ¶1 指的是 request 變多。

BLOCK [#i4 ¶8]
  我讀到的：平均每張 GPU 收到 512 個 token，但熱門 expert 所在的那張收到比較多，整層要等它；DeepSeek 的系統有一個 load balancer，目標是壓低收到最多的那張的量。
  靠：這個單位加前文
  R2 「它的 load balancer」不是第 1 章放在 replica 前面的 load balancer。它調的是什麼（request、token、還是 expert 放哪一張）沒有寫，我指不出它怎麼把量壓低。
  R3 「DeepSeek」第一次出現，沒說是誰；下一段看到「DeepSeek-V3 的 weights」才猜它有一個 MoE model。

BLOCK [#i4 ¶9]
  我讀到的：EP 換到兩件事：大的 MoE（DeepSeek-V3 是 1,342 GB）放得下；每個 expert 收到所有 GPU 的 token，batch 夠大。Attention 則每張 GPU 各做各的。
  靠：我自己的知識
  R9 文章沒說為什麼「batch 夠大，GPU 的算力才用得上」。只有指到 L10 的連結；batch 小時算力為什麼用不上，這一步沒寫。
  R3 「SGLang」第一次出現，沒說是什麼。

BLOCK [#i4 ¶12]
  我讀到的：K、V 沿著 ring 傳 G − 1 輪之後，每張 GPU 的 token 都讀過別張的 K、V；傳輸和計算同時做。
  靠：只靠主張、例子對不上
  R16 ¶11 的主張是「每個 token 要讀前面所有 token 的 K、V」。圖2 裡 GPU 3（第 96K–128K 個 token）把 K、V 傳回 GPU 0（第 0–32K 個），這一句也說「每張 GPU 的 token 都讀過別張的」。GPU 0 的 token 在最前面，照主張不需要後面的 K、V；圖和主張我對不上。

BLOCK [#i4 ¶13]
  我讀到的：Context parallelism 只幫得上 prefill，因為 decode 一步只有一個新 token；所以系統在 prefill 用多張、decode 縮回少數幾張。
  靠：這個單位加前文
  R5 「LoongServe 把這個做法叫 elastic sequence parallelism」只有出處加一個名字。LoongServe 是什麼、它量到什麼，沒有寫。

NIT [#i1 ¶3]
  我讀到的：Weights 把一張 H200 佔滿，一個 request 都服務不了；平分到 4 張，合計剩 423 GB 給 KV cache。
  靠：這個單位加前文
  R11 圖1 寫每張剩 106 GB，我乘 4 得 424，這裡是 423；要回頭對圖才發現差 1。

NIT [#i2 ¶1]
  我讀到的：TP 把每一層的矩陣切成 G 份、每張 GPU 一份；這章用 FFN 講怎麼切，再看 attention，最後數通訊次數。
  靠：這個單位加前文
  R14 「G」沒說是 GPU 張數（定義在第 1 章 ¶7 的括號裡）；FFN、attention 沒標在第 1 章〈前情〉。

NIT [#i3 ¶1]
  我讀到的：PP 把 80 層切成 G 段連續的 stage，一張 GPU 一個 stage；這章看通訊量、閒置、每個 token 的時間。
  靠：這個單位加前文
  R14 「第二種切法」是相對第 2 章的 TP 說的；照第 1 章的清單它排第三。直接跳進來看不出「第一種」是哪個，「不動矩陣」也接不到東西。

NIT [#i3 ¶3]
  我讀到的：PP 的通訊是一送一收的 send/recv，每次 16 KB，量比 TP 少 240 倍，次數從每層 2 次變成每個交界 1 次。
  靠：這個單位加前文
  R11 240 倍要回第 2 章表1 列4 找 3.9 MB，再除以 16 KB；次數的對照（160 次對 3 次）也要自己算。

NIT [#i4 ¶1]
  我讀到的：TP、PP 任何 model 都能用；這章講兩種特定情況的切法：MoE 切 expert、長 prompt 切 token。
  靠：這個單位加前文
  R14 「TP」「PP」只有縮寫，沒標第 2、3 章。

NIT [#i4 ¶12]
  我讀到的：同上（ring 傳 G − 1 輪）。
  靠：這個單位加前文
  R7 第 1 章 ¶8 說四種切法都用「每個 token 每張 GPU 送多少 bytes、幾次」這把尺比。TP、PP、EP 都給了數字；context parallelism 到章末都沒給，我接不回那把尺。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i2 ¶2] 一段裡七個新名詞，還要自己排出 up、down 兩個矩陣的欄列各對到輸入還是中間值。
2. [#i4 ¶7] 3.9 MB 照這一句給的因子算出來是 5.2 MB，對不回去，又和 TP 的數字完全相同。
3. [#i2 ¶7] 「每張送出約 1.5 份 M」沒有推導，後面的 3.9 MB 和 240 倍都靠它。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i2 ¶4]「每張 GPU 手上都有完整的輸入，自己那一組中間值從 up 算到 down 都不需要別張的資料，所以這兩個矩陣接起來，中間不必通訊。」：¶3 和圖1 說明已經講了 up 到 down 不必問別張；拿掉後下一句「算完之後……」照樣接得上。
- [#i2 ¶11]「這張表要帶走兩件事。」：只安排閱讀；拿掉後「第一」「第二」照樣讀得懂。
- [#i3 ¶4]「生產線的問題是工作站會空等。」：下一句直接寫出哪個 stage 在什麼時候空等，沒有少知道一件事。
- [#i3 ¶8]「所以 PP 不會讓每個 token 變快。」：這一段開頭的「沒有變短」和前一句「加起來仍是 29 ms」已經說完。
- [#i4 ¶12]「每一輪的傳輸和 attention 的計算同時進行，傳輸的時間藏在計算後面。」：圖2 說明已經寫「傳輸和計算重疊」。
