# L13 第一輪 TRIAGE（2026-12-20，作者判定）

統計：BLOCK 單位 51（導讀 4、第 1–4 章 11、第 5–8 章與查閱 36）。fix 50、strict 1、needs-source 0。另有 3 條 BLOCK 裡的單一 R 項判 strict（寫在該條）。「可以刪的句子」10 句全刪。

## 導讀（l13-tldr-r1.md）
- [#tldr ¶1] fix：拿掉 H200、vLLM、8B 三個名詞；小／大 model 第一次出現接到 draft model／target model；token 加半句；「猜一次、驗一次叫一輪」取代「每一步」；「少四成」寫明比不開時。
- [#tldr ¶4] fix：只用「一輪」；「收下」補一句定義並接到 acceptance rate。
- [#tldr ¶5] fix：不再出現 5（改成「各多帶 4 個猜的」）；補「256 個 request 不猜就已經超過 200 個」這一步；數字從九個減到六個，206 改寫成約 200。
- [#tldr ¶6] fix：只留前面沒掛過的第 5、6 章與〈查閱〉、前情註；拿掉 token tree、MoE、長 context、decode、KV cache、ridge point。
- 可以刪 [#tldr ¶3]：刪。

## 第 1–4 章（l13-a-r1.md）
- [#i1 註 n-pre ¶1] fix：8B 寫成「80 億個參數、每個 2 bytes、共 16 GB」，拿掉 FP16。
- [#i1 註 n-pre 表1 列3] fix：只用 context，括號說明一次。
- [#i1 註 n-pre 表1 列6] fix：engine 第一次出現時定義（vLLM、SGLang 這類服務程式）。
- [#i1 表1 列2] fix：正文統一叫 FLOPs，括號帶「浮點運算次數」與 G、T。
- [#i1 圖1 說明] fix：圖說與 aria 拿掉 roofline；「只算 weights」改寫成沒算 KV cache、算進去位置更多（第 7 章）。
- [#i1 圖1 內容] fix：aria 拿掉「每個 request 5 個」。
- [#i2 圖1 內容] fix：整張圖搬到 2.4 定義 bonus token 之後。
- [#i3 ¶8] fix：用同一個例子補「多猜的總量 = 少猜的總量（兩張表總和都是 1）」，不加一般式。
- [#i3 註 n-rs ¶3] fix：寫明證明的是哪一句，補兩篇論文名。
- [#i4 ¶9] fix：補半句 temperature 把機率表壓尖或攤平；拿掉 agent 的 tool call。
- [#i4 圖3 內容] fix：圖裡改成「重用 target 算好的中間結果」，hidden state 留到第 5 章。
- NIT：ridge point 的兩個單位只留「206 個 token」（註的列改寫）；圖1 說明改成「c 大於 0 的每條線」；「後面的章各對一個」改成「每個方法都在動其中一個」。R14 三條沒改（章首不重標章號）。
- 可以刪 5 句：全刪或併句。

## 第 5–8 章與查閱（l13-b-r1.md）
- [#i5 ¶1] fix：總覽搬到四類講完之後（新 5.5），改說「差在三件事」，和表的三欄對上。
- [#i5 圖1 說明] fix：隨總覽搬到 5.5，head、block 都已解釋；「後段」寫成「block 後段」。
- [#i5 表1 列1] fix：同上（distillation 在 5.1 已解釋）。
- [#i5 表1 列2] fix：同上。
- [#i5 表1 列3] fix：同上；block 在 5.3 第一次出現時定義。
- [#i5 ¶3] fix：tokenizer 加括號說明。
- [#i5 ¶6] fix：fine-tune 加說明。
- [#i5 ¶7] fix：改成三項清單，一項一個做法；「凍結」改成「weights 不動」；LayerSkip 改成「訓練時讓前幾層也能輸出 token」，和查閱一致。
- [#i5 表2 列2] fix（R3）：SGLang 加「和 vLLM 同類的 engine」。R4 判 strict：HTML 是 `rowspan="2"`，頁面上欄位對得上，是審查包攤平。
- [#i5 ¶11] fix：補「越後面的格子，不知道的前文越多」；「加順序的資訊」改成「加一個小 module，讓後面的格子看得到前面填了什麼」。
- [#i5 ¶12] fix：拿掉 RAG，三個例子改成不需要背景的說法。
- [#i5 ¶15] fix：寫成「速度最高是不開的 5.3 倍」；刪掉 2.8 倍那個比較。
- [#i5 ¶16] fix：Cursor 加「AI 程式編輯器」；1,000 tok/s 換成有對照的「約 13 倍」；計費補「猜錯的部分要付錢」。
- [#i5 ¶19] fix：5.2 定義 MTP；寫明三個 method 各屬哪一類。
- [#i6 圖1 內容] fix：標題改成「同一個位置不只一個候選」。
- [#i6 ¶6] fix：6.1 改成「is 排第一、sat 排第二」，6.3 的數字改成 0.4 × 0.8；補 EAGLE-2 量到 drafter 的機率和實際收下的比例很接近。
- [#i7 圖2 說明] fix：全堂統一 α = 0.8、k = 4、c = 0.15，圖重算（含 drafter 的時間），圖註與圖說寫明條件。
- [#i7 ¶10] fix：補「長 context 時一步大半在讀 KV cache，只讀 512 個 token 的 target 就便宜很多」；「跟上」改成「也有同樣的問題」。
- [#i7 表1] fix（R13）：條件與單位搬到表前，格子寫「倍」。R4 判 strict：HTML 第一欄有欄名，審查包少印；順手補成「Context 長度（token）」。
- [#i7 ¶14] fix：寫成「request 花的時間變成 1.5 倍」。
- [#i7 ¶15] fix：補 Mixtral、k = 3、和不開比、出處是同一篇論文。
- [#i8 ¶2] fix：goodput 的出處寫明 SmartSpec／TurboSpec；時間寫明是 draft 加 verify；全章用「一輪」。
- [#i8 ¶3] fix：T 在小標與正文定義，查閱的符號表加一列。
- [#i8 ¶4] fix：正文不再出現 roofline，改指「第 1 章那條先平後斜的線」。
- [#i8 ¶5] fix：三張圖同一組條件之後，這一段只說「導讀的例子就是圖上 k = 4 的兩點」，括號刪掉。
- [#i8 表1 列1] fix：改成「用 model 猜的 drafter（第 5 章的前三類）」。
- [#i8 表1 列3] fix：依據補「retrieval 只在比對到重複片段時才猜，沒比對到就是 k = 0」。
- [#i8 ¶11] fix：改成「前兩個各對到式子的一項，第三個是最後的結果」。
- [#i9 表1 列3] fix：先講白話再括號帶兩個術語。
- [#i9 表1 列4–8、10、12–14] strict：HTML 用 `rowspan`，頁面上欄位對得上，是審查包攤平。
- [#i9 表1 列5 Medusa] fix：寫明「一個 pass 出完，所以和 block drafter 一樣越後面越不準」。
- [#i9 表1 列6 EAGLE] fix：補 EAGLE 原本先預測 hidden state。
- [#i9 表1 列8 MTP] fix：MTP 寫全名；TPS 改成「每秒的 token 數」。
- [#i9 表3 列2] fix：刪掉 image token 的例子。
- [#i9 表3 列5] fix：格子改成「拒絕之後的複審」，做法欄寫清楚 judge 在哪一步。
- [#i9 表4 列4] fix：不用「prefix 存活機率」，沿用第 8 章的說法。
- NIT：7.3 加過渡半句；7.4 的段落補 8K 那一列；第 7 章開頭寫出式子並標第 4 章。其餘 R14 沒改。
- 可以刪 4 句：全刪。
- 6.2（tree attention mask）：縮成一句引言、一張圖、兩句收尾。

## 一次負荷（改前 → 改後）
- 導讀 ¶5：9 個數字 → 6 個。導讀 ¶1：新名詞 6 個 → 4 個（speculative decoding、draft model、target model、token）。
- 全堂的倍數：2.8、3.4、2.2、2.1、0.67、0.6 六個 → 2.1、1.6、0.6 三個，同一組條件。
- 5.2 ¶7：一段 7 個新名詞 → 三項清單，每項至多 2 個。
- check_article.py 的 R18：正文 0 條（只剩 fineprint 的來源清單）。

# 第二輪（2026-12-21）

統計：BLOCK 16（導讀 3、第 1–4 章 8、第 5–8 章與查閱 5）。fix 16、strict 0、needs-source 0；其中 2 個 R 項沒照修（見下）。可以刪的句子 5 句全刪。

- [#tldr ¶1] fix：「再一次驗完」改成「用一次運算把這 4 個一起驗完」。R18（名詞數）沒再減：第一輪已從 6 個減到 4 個，剩下的都是這一段要介紹的詞。
- [#tldr ¶5] fix：寫明 GPU 把所有 request 的 token 放在一起算；16 × 5 = 80、256 個 token 寫出來；補「猜的不一定收得下，算下來不如不猜」。
- [#tldr ¶6] fix：改成「沒提到的兩件事」；agent 換成「改 code 這類輸出常重複前文的工作」。
- [#i1 圖1 說明] fix：刪「只算了讀 weights 的時間」。
- [#i1 ¶6] fix：刪 KV cache 那半句，只留「context 很長時也會變（第 7 章）」。
- [#i1 ¶7] fix：小標「平行驗」改成「對答案」。
- [#i2 ¶2] fix：補「decode 的一步就是 target 的一個 pass」；「三步」改成「三個階段」；全頁的 draft step 改成「drafter 猜一個 token」。
- [#i2 ¶6] fix：transformer 加括號說明。
- [#i3 ¶6] fix：補 0.6 收下一半 = 0.3、已經等於 p。
- [#i3 ¶12] fix：「分數」改成「機率」。
- [#i4 圖3 內容] fix：圖裡寫成「一輪驗幾條 draft：token tree」。
- [#i5 ¶5] fix：新接的叫 draft head，寫明和 LM head 是兩個東西；補它接著自己上一步的輸出往下猜。
- [#i5 ¶9] fix：LayerSkip 移出清單，另寫一句「相近的做法、不加 draft head、前幾層猜其餘的層驗」。
- [#i7 ¶10] fix：整段重寫（drafter 只讀固定大小的一份 KV cache；target 當 drafter 時 draft 讀小份、verify 讀完整的）。R9 的「α 會不會掉」沒補：論文摘要與附錄表只給 speedup，手邊沒有 α 的數字，不猜。
- [#i9 表1 列5 Medusa] fix：正文 5.3 改成「多半一次猜一個 token（Medusa 例外）」。
- [#i9 表4 列3 Cascade] fix：寫明「用了之後，和不開比」。
- NIT 的 R14（章首標章號）沒改，同第一輪。
