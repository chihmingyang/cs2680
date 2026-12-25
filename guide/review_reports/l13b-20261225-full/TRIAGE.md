# l13b triage（整頁重審，只審各章正文，兩輪，2026-12-25）

三包：a＝第 1、2 章，b＝第 3–6 章，c＝〈查閱〉。第一輪 34 BLOCK（a 17、b 8、c 9），第二輪 6 BLOCK（a 3、b 1、c 2）。第二輪之後的修改沒有再審。

## 第一輪

### a（第 1、2 章）
- #i1 註 n-pre 列1 prompt｜fix｜改「送進來的整段 context（叫 prompt）」。
- #i1 註 n-pre 列2「層」｜fix｜補「Model 是很多層疊起來的」（第 1 章正文原有的句子）。
- #i1 註 n-pre 列3 query、key、value｜fix｜各補一個括號（正文 1.1 的說法）。
- #i1 註 n-pre 列5 head｜fix｜第一輪補「KV head 可以比 query head 少」，第二輪再改（見 R2）。
- #i1 註 n-pre 列7｜fix｜三個數字各帶標籤；TFLOP 補 10^12（Inference Basics 寫 1,978 TFLOP/s = 每秒 1.978 × 10^15 次）。
- #i1 ¶7｜fix｜補「每產生一個 token，每個參數都要用到一次」「一步只替每個 request 算一個 token」（GPU Basics 導讀與第 3 章的說法）。
- #i1 表3 列1 PFLOP、「走過 weights」｜fix｜PFLOP 的定義搬到表前；列名第二輪再改（見 R2）。
- #i1 表3 列3｜fix｜算法併進列名，格子改「越長越接近平方」（下一段的 10K 不到一成、1M 九成）。
- #i1 表5 列2 latent｜fix｜「比較短的 vector（叫 latent）」。
- #i1 表5 列6、列7（4 個 BLOCK）｜strict｜審查包把 rowspan 的格子印錯欄，頁面上欄位是對的。列6 的「不留」「state」順手改成「不替每個 token 留一格，全部寫進一塊固定大小的記憶（叫 state）」。
- #i1 ¶15「三格各填一次」｜fix｜改「分別問它讓存、讀、算三個量各變多少」。
- #i2 ¶13 YOCO 的下半｜fix｜寫出「第 3 章的 sliding window」。
- #i2 ¶16｜fix｜Decode 一半補一步（讀幾格就算幾次）；180 秒對 6 秒寫明是對照組、算出 30 倍以上。
- #i2 ¶17 V4.1-Flash 與 V4｜fix｜寫明是 DeepSeek 的 model，和 DeepSeek-V4 都在第 5 章。
- NIT #i2 ¶4｜fix｜「MLA 出自…」搬到下一段，6 倍多寫出下圖的兩個數。其餘 NIT（93.3% 對 1/57、總表前的過渡、YOCO ÷ 層數）不修：表與圖已有數字。
- 最難讀 1（表5 列6–7）｜同上 strict。最難讀 2（#i1 ¶11）｜第一輪刪掉重複的兩句，第二輪再修。最難讀 3（#i2 ¶16）｜同上 fix，第二輪過。
- 可刪 4 句｜全刪（「下圖中間是 CLA…」「上面兩個做法…」「CLA 示範了…」「這個量在 decode 不是瓶頸…」）；CLA 的結論句併進前一段。

### b（第 3–6 章）
- #i4 ¶7「混用，叫 hybrid」｜fix｜第一輪改「把兩種層排在一起」，第二輪再修。
- #i4 表2 列2「摘要的數字，是估算」｜needs-source → fix｜`guide/sources/l13b.md`：Kimi Linear 6.3 節叫它 theoretical decoding speedup，是放大 batch 之後的值。改成「論文自己說是理論上的估算，不是實際量到的」，表後補一句 6 倍為什麼比 2 倍多大。
- #i4 表3 列2｜fix｜「短 context 時速度沒有變快」。
- #i5 ¶4 pretraining｜fix｜「從一開始的訓練（pretraining）」。
- #i5 ¶12「誤差」｜needs-source → fix｜The Sparse Frontier Figure 4：relative error = (dense − sparse) ÷ dense 的任務表現。改「任務的表現和讀全部時差得一樣少」。
- #i5 ¶18｜fix｜刪掉還沒解釋的 prefix cache；27% 改「只剩四分之一多」，數字留在章末的表。
- #i5 ¶19｜fix｜算出「三百多分之一」（sources：368 倍）；〈查閱〉寫明在這一頁最後。
- #i6 表1 列3「YOCO 這一類」｜fix｜拿掉「這一類」，補 token 併格。
- 最難讀 1（#i6 圖3）｜sliding window 那一列的標籤改「那 3 格要另外留著，否則重算」；第二輪過，仍列最難讀第 2，不再動圖（今天稍早已重畫過一次），只在 aria 補第 12 個快照為什麼不能用。最難讀 2、3 即上面兩個 fix，第二輪過。
- 可刪 4 句｜全刪或併句（紅字「傳得到大意…」留著，拿掉「這像傳話」）。

### c（查閱）
- 表1 列1 ÷ head 數｜fix｜「÷ query head 數」。
- 表1 列2 5%、組數｜fix｜「原本訓練約 5% 的運算量」（sources：GQA 摘要）；「÷ 每組的 query head 數」。R4（轉換的事不屬於這一欄）不修：查閱表，這件事只在這裡出現。
- 表1 列5｜fix｜和第 2 章的表同一句。
- 表1 列8 約 ÷ 4｜fix｜改回第 4 章的「長 context 時下降」（÷ 4 是 12-22 已經從正文拿掉的推論）。
- 表1 列10 MoBA｜fix｜「沒有少：論文的評估在 decode 仍用完整的 attention」。
- 表1 列13｜strict｜審查包把 colspan 的格子印錯欄。
- 表2 列4 FP4｜fix｜「KV 用 FP8、index 的 key 用 FP4（每個數半個 byte）」（vLLM 2026-04-24 的說明）。
- ¶4 NSA｜needs-source → fix｜sources：d = 16、l′ = 64、n = 16、w = 512，Table 4 的 2,048。寫出三項怎麼加成 2,048。
- NIT ¶1｜fix｜補三欄各對到第 1 章的什麼。

## 第二輪

- #i1 註 n-pre 列5 head（兩輪）｜fix｜改成「每個 head 各有自己的 query；一層存幾份 key、value 就是幾個 KV head」。
- #i1 ¶11（兩輪都在最難讀）｜fix｜拿掉「讀的時間由 token 分攤」那一步，改成直接對照：decode 讀一遍算一個 token，prefill 讀一遍算全部。
- #i1 表3 列1 14.1 PFLOP 對不上｜fix｜列名改「每個 token 用到每個參數一次（一次乘法、一次加法）」（Inference Basics、GPU Basics 的 2N）。
- #i4 ¶7 hybrid 與混用（兩輪）｜fix｜補一句：完整的 attention 和第 3 章的 global 層一樣；hybrid 專指 state 層配 attention 層。
- #i7 表2 列4 9.62 GiB｜fix｜寫明 1M 以 1,048,576 計（vLLM 的說明）。
- #i7 ¶4 NSA（兩輪）｜fix｜「塊」改成「份」與「段」，寫明一份摘要當一個 token 計。
- 可刪 2 句｜刪（「單一個 request 只快第一列那麼多」「照正文的章序排」）。
- NIT 表2 列5（890 bytes 是 FP4）｜不修：〈精度與出處〉欄已標，第 5 章寫了三個因子一起縮。
- 最難讀：#i2 ¶15、#i4 ¶10、表1 列10 都過；列10 的「每一步讀幾塊」改成「讀幾塊…（論文的評估只用在 prefill）」。

## 沒有動的
- 導讀、〈回到開頭〉、ul.meta 的閱讀時間（不在這次範圍）。check_article 算出 read-time 30、deep-time 2、full-time 30，頁首寫 25、1、30。
