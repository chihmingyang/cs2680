# 可讀性審查：l13.html（#i5、#i6、#i7）　2026-12-25　審了 3 章 115 個單位
BLOCK 18　NIT 4

BLOCK [#i5 ¶3]
  我讀到的：現成的小 model 不是為了和 target 一致而訓練的，所以 α 沒保證；可以用 target 的輸出再訓練一次 drafter（distillation），把它的機率表拉近 target。
  靠：這個單位加前文
  R5 「（DistillSpec）」只有一個名字：看不出它是論文、工具還是方法名，也沒說它量到 α 或 speedup 拉高多少。「補救」有沒有效，這裡沒有依據。

BLOCK [#i5 圖1 內容]
  我讀到的：小 model 只吃文字、和 target 沒有連線；draft head 接在 target 最後一層的 hidden state 上，和 LM head 並排，輸出 draft token，draft token 再繞回 draft head 猜下一個。
  靠：只靠主張、例子對不上
  R16 主張（¶4–¶6）是「draft head 讀 target 每一步本來就算好的 hidden state，所以不另外花錢、α 高」。圖裡第 1 個 draft 對得上；可是第 2 個以後的 draft，target 還沒算過那個位置，沒有 hidden state 可讀。圖只畫「draft token 繞回 draft head」，我指不出它這時讀的是什麼。
  R1 兩種讀法：第 2 個以後是「同一個 hidden state 加上剛猜的 token」，還是「draft head 自己產生下一個位置的向量」。兩種讀法下「α 高，因為讀得到 target 內部的狀態」成立的程度不同。

BLOCK [#i5 ¶10]
  我讀到的：另一種做法不加 draft head，訓練時讓 target 的前幾層也能直接出 token，推論時前幾層猜、其餘的層驗（LayerSkip），同樣不要第二個 model。
  靠：這個單位加前文
  R17 「前幾層直接輸出 token」業界叫 early exit，前幾層猜、後面的層驗叫 self-speculative decoding；審查包到這裡沒出現這兩個名字。

BLOCK [#i5 表1 列1 ‹誰量的›]
  我讀到的：這一列的數字來自一篇 2025 年叫 EAGLE-3 的論文。
  靠：我自己的知識
  R15 前面只有 ¶8 的「EAGLE」（事後加 draft head 的例子）。EAGLE-3 是不是它的後續版本、是不是同一種 draft head，要我自己判斷「應該是同一個東西吧」。同樣的情況後面還有：#i6 ¶6 的 EAGLE-2、#i7 ¶5 的 EAGLE-4，文章沒有一句話把這幾個名字接起來。

BLOCK [#i5 表1 列1 ‹條件›]
  我讀到的：6.5 倍是論文自己的 benchmark 裡，各 model 與任務中最高的那一個。
  靠：只靠主張、例子對不上
  R16 ¶11 的主張是「最好的條件 vs 大 batch 與 production」，#i7 ¶6 又說差距一大部分來自 batch。可是這一格沒寫 batch 是多少，我對不出這一列是「小 batch」的那一邊；只看得出它是「最高值」。

BLOCK [#i5 表1 列2 ‹條件›]
  我讀到的：同一篇論文在 SGLang 上、batch 64 時量的 throughput 是 1.38 倍。
  靠：照位置對齊
  R4 欄名是「條件」，格子裡是「1.38 倍」；條件（SGLang、batch 64、throughput）跑到「誰量的」那一格，這一列沒有 Speedup 格。我是把三格自己往右挪一格才讀懂的。
  R12 其他列是 speedup，這一列寫 throughput，1.38 倍是對什麼的倍數（不開時的 throughput？）沒寫。

BLOCK [#i5 表1 列4 ‹誰量的›]
  我讀到的：寫不出來完整的：一個叫 Baseten 的單位在 2026 年報告的數字。
  靠：我自己的知識
  R3 Baseten 第一次出現，沒說它是什麼（公司？做什麼的？）。同表的 Meta 帶了「Llama 4 Maverick 的 production serving」，這一列只有「替客戶的 model 訓練」可以猜。

BLOCK [#i5 ¶14]
  我讀到的：block 裡的格子同時填、互相看不到，越後面越不準；對策一是 drafter 加小 module 讓後面的格子看得到前面，對策二是 verify 只驗 block 前面比較可能對的一段。
  靠：這個單位加前文
  R9 前一句才說「同時填的格子互相看不到」是一個 pass 同時填的後果，下一句的 module 卻「讓後面的格子看得到前面填了什麼」。文章沒說同時填的情況下怎麼看得到（是不是變成不同時、成本還是不是 c）。
  R1 「（DSpark，2026）」掛在句尾，兩種讀法：兩個方向都是 DSpark，或只有後一個是。
  R9 「後一個方向和負載有關」沒寫出為什麼有關（少驗幾個位置 → 少佔 verify 的位置，這一步是我自己補的）。

BLOCK [#i5 圖2 內容]
  我讀到的：改 120 行的檔案只動第 41 行：第 1–40 行整段當 draft 一個 pass 收下，第 41 行 draft 被拒、target 自己逐 token 寫，第 42–120 行重新對上原檔後又整段一個 pass 收下。
  靠：只靠主張、例子對不上
  R16 旁邊的主張（¶15）是「拿最後幾個 token 去看過的文字裡找相同的片段，把後面接的字當 draft」，下面的設定是一輪 4 個或 8 個。圖裡是 40 行、79 行「整段」一個 pass 收下，幾百個 token 的 draft。前面第 1 章說一步的免費位置約 206 個、第 4 章說 k 過了最高點會變慢；文章沒說為什麼這裡一輪可以猜幾十行。
  R13 「整段原檔當 draft」這種給法要到 ¶21（呼叫端直接給原檔）才出現；讀到圖的時候，我只知道 ¶15 的「找最後幾個 token」。

BLOCK [#i5 ¶18]
  我讀到的：「看過的文字」分三種範圍，排在越後面的一次猜得越長。
  靠：後面的單位
  R16 主張是「越後面猜得越長」。三項裡 ¶19（prompt lookup）沒寫猜多長，¶20 寫「比對得越長 draft 越長」，¶21 是整個檔案。第一項對不上，也沒寫為什麼從 prompt 找會比從歷史輸出找猜得短；我是看了後面 code 的 4 和 8 才猜到的。

BLOCK [#i5 ¶21]
  我讀到的：第三種範圍是呼叫端直接把預期的輸出給進來：Cursor 拿原檔當 draft 重寫整個檔案，約快 13 倍；OpenAI 把它做成 API 參數 Predicted Outputs，沒用上的 prediction token 照 output 計費。
  靠：這個單位加前文
  R18 一段裡第一次出現的名詞有五個：Cursor、speculative edits、OpenAI 的 Predicted Outputs、prediction token、「照 output 計費」；再加 70B、13 倍兩個數字。我要自己排「誰、叫什麼、量到什麼、代價是什麼」才分得開兩家。

BLOCK [#i5 表2 列3 ‹α 靠什麼›]
  我讀到的：block drafter 的 α 和上一列一樣，靠「讀得到 target 的 hidden state、對著這個 target 訓練」，另外 block 裡越後面越不準。
  靠：照位置對齊
  R16 「同上」說 block drafter 也讀 target 的 hidden state、也要針對 target 訓練（同一列的「第二份 weights 與 KV cache」也是「同上」＝只多一層左右）。可是 ¶13–¶14 講 block drafter 時完全沒寫它讀什麼、有多大、要不要訓練，我對不回正文。
  R15 章名把「重用 target」和「block drafter」列成兩種來源，這一格卻說 block drafter 也重用 target；兩類的分界要我自己判斷。

BLOCK [#i5 表3 列1 ‹理由›]
  我讀到的：輸出大量重複時先試 retrieval，因為不用訓練、不佔 GPU、沒比對到不虧，還能和別的 drafter 一起用。
  靠：我自己的知識
  R9 「可以和其他 drafter 並用」是這裡第一次出現的事實，前面沒寫怎麼並用（比對到就用 retrieval、沒比對到換另一個 drafter？）。下面 code 的三種設定是一個 config 一個 method，看不出並用。

BLOCK [#i5 表3 列2 ‹先試哪一種›]
  我讀到的：target 是常見的開放 model 時，用社群現成的 draft head，例如 EAGLE-3 或 block drafter。
  靠：我自己的知識
  R15 這裡把 block drafter 叫成 draft head 的一種；¶5 的 draft head 是「接在 target 上、通常一層、一步猜一個」，block drafter 在章名和 ¶13 是另一類。這兩個詞是不是同一類東西，文章沒有一句話接起來。

BLOCK [#i7 ¶5]
  我讀到的：上圖是估算，但實測方向相同：EAGLE-4 的 README 在 SGLang 上量到同時 8 個 request 時 throughput 是不開的 1.91 倍，64 個時 1.35 倍，而且它已經會隨負載把 tree 縮小了還是掉。
  靠：我自己的知識
  R3 EAGLE-4 第一次出現，沒說它是什麼。「它已經會隨負載縮小 tree」要先知道它是用 token tree 的 draft head，這是我從 EAGLE、EAGLE-2、EAGLE-3 自己串起來的。
  R12 「64 個時剩 1.35 倍」的「64 個」和「1.35 倍」靠位置對回前半句，才知道是 request 數和 throughput 對不開的倍數。

BLOCK [#i7 ¶11]
  我讀到的：context 長了 drafter 的 KV cache 也變大、c 會漲；MagicDec 讓 drafter 只讀固定大小（512 個 token 的份量）的 KV cache，draft 成本就不隨 context 變，甚至直接拿 target 當 drafter。
  靠：我自己的知識
  R9 「甚至直接拿 target 當 drafter」：target 每猜一個 token 還是要讀一遍全部的 weights（第 1 章），文章沒說為什麼這樣還算便宜的 drafter（要長 context 下讀 KV cache 遠大於讀 weights 才成立，這一步沒寫）。
  R1 「只讀固定大小的一份 KV cache（512 個 token 的份量）」兩種讀法：只看最近 512 個 token，或某種壓縮過的摘要。只看一部分 context 時 α 會不會掉，也沒寫。

BLOCK [#i7 圖4 說明]
  我讀到的：寫不出來完整的：這是 MagicDec 在 8 張 A100 上的實測，drafter 是 target 自己，4K 時猜 2 個 token 比驗一次還久；後半句卡在「7.2 的 1.6 倍」。
  靠：照位置對齊
  R2 「7.2」指不出對象。我往回找，圖2 的 batch 64 那一列有「7.2 毫秒……剩 1.6 倍」，所以它可能是那個 7.2 毫秒，也可能是「7.2 節」這種節號（審查包裡的小標沒有編號）。
  R6 這半句是在解釋「為什麼這裡 batch 64 只有 1.03–1.28，前面的圖卻是 1.6」，可是沒寫出是在跟哪張圖比，我讀不出它是在替哪個數字打折。
  R3 A100 沒說是什麼（前面只解釋過 H200）；圖裡的 target 是哪個 model、k 是多少也沒寫。

BLOCK [#i7 ¶15]
  我讀到的：同一個 MoE model（Mixtral）、k = 3，開了之後寫 code 的 request 變快、做數學的變慢；收下的 token 抵不過變貴的 verify 就是變慢。
  靠：我自己的知識
  R1 「快 39%」「慢 54%」兩種讀法：速度多／少這麼多，還是花的時間少／多這麼多。「慢 54%」如果是速度，就是剩不到一半；如果是時間，就是 1.54 倍（和 ¶14 的「最壞 1.5 倍」接近，我是這樣猜的）。
  R9 「收益跟著任務變」沒寫出任務改變的是哪一項：是數學的 α 比寫 code 低，還是 verify 更貴。最後一句只給了通則。

NIT [#i5 ¶1]
  我讀到的：drafter 不只小 model 一種；這章把四類由貴到便宜排，每類各拿一樣東西換便宜的 draft，最後有總覽和選法。
  靠：這個單位加前文
  R14 直接跳進來的人看不到 drafter、draft、target 是在第 2 章定義的；「貴」指 draft 的時間（第 4 章的 c）也沒標。

NIT [#i6 ¶1]
  我讀到的：要拉高 E，除了換 drafter，還可以在 verify 這邊一輪驗不只一條 draft。
  靠：這個單位加前文
  R14 E 是第 4 章的符號，這裡沒標章；「還有一個辦法」預設讀者剛讀完第 5 章。

NIT [#i7 圖2 內容]
  我讀到的：同樣 k = 4，batch 16 時 80 個 token 還在 206 個免費位置內，每個 request 和總量都是不開的 2.1 倍；batch 64 超過 206 剩 1.6 倍；batch 256 是 1,280 個 token，只剩 0.6 倍。
  靠：這個單位加前文
  R11 「一輪的時間」5.3、7.2、23.2 毫秒怎麼來的，我回第 4 章拿 c × k + 1 = 1.6、回第 1 章的圖拿 320 個 token 是 5.2 毫秒，自己算出「verify 加 draft」才對上；1.6 倍和 0.6 倍也是自己拿 468÷300、145÷241 確認的。

NIT [#i7 圖5 內容]
  我讀到的：一層 8 個 expert、每個 token 用 2 個：decode 1 個 token 只讀 2 個 expert；verify 8 個 token 期望碰到 7.2 個 expert，要讀的 weights 是 3.6 倍；dense model 不管幾個 token 都讀同一份。
  靠：這個單位加前文
  R11 3.6 倍要自己拿 7.2 ÷ 2 算；「期望 7.2 個」怎麼來（每個 token 隨機挑 2 個的假設）沒寫，我是回頭用 8 個 token、8 選 2 自己估才對上。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i7 圖4 說明]「7.2 的 1.6 倍是估算，用的是便宜的小 model」：7.2 指不出是什麼，整句要替哪個數字打折也看不出來。
2. [#i5 圖1 內容] draft head 猜第 2 個以後的 token 時讀的是什麼，圖和正文都沒說；「不另外花錢、α 高」只對第 1 個 draft 站得住。
3. [#i5 表2 列3] 兩格「同上」才第一次透露 block drafter 也接在 target 的 hidden state 上，和章名的四分法、¶13–¶14 的描述對不起來；連帶表3 列2 把它叫成 draft head。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i5 ¶1]「四類講完，有一張總覽和選法。」：只安排閱讀；刪掉之後我還是知道有四類、由貴到便宜排，讀到 ¶22、¶23 的小標自然看到總覽和選法。
- [#i6 ¶5]「Tree 的每個 node 在 verify 的那個 pass 裡佔一個 token 的位置。」：和它前面的小標「node 數就是 verify 的 token 數」、圖1 說明「多一個 node，verify 就多算一個 token」是同一句；刪掉後下一句「6 個 node 的 tree 和 k = 6 的 chain 花一樣多的 verify」照樣接得上。
- [#i7 圖1 內容]「不含 drafter 的運算。」：圖說已經寫「只算 target 的運算，不含 drafter 自己的」，重複。
- [#i5 ¶12]「差距的原因在第 7 章。」：¶11 已經說差在量的條件（大 batch、production），#i7 ¶6 自己會指回這張表；刪掉我沒有少知道一件事，只少一個往後的指標。
