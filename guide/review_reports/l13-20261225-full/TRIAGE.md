# l13 整頁重審 triage（兩輪，2026-12-25；只審各章正文與查閱，不含導讀、〈回到開頭〉）

三包：a = 第 1–4 章（153 單位）、b = 第 5–7 章（115）、c = 第 8 章與查閱（151）。
第一輪 BLOCK 50（a 12、b 18、c 20）：fix 48、strict 2、needs-source 0（其中 #i7 ¶11 的「512 個 token 是哪 512 個」只修了另一半）。第二輪 BLOCK 12（a 2、b 5、c 5）：fix 10、needs-source 2（另有 #i4 ¶6 的 R9 一項沒補）。
補字的事實都回原始來源或站內別頁查過，查詢紀錄在 `guide/sources/l13.md` 最後一段。

## 第一輪 a（l13-full-a-r1.md）
- #i1 ¶1｜fix｜「這一段叫 decode」改成「一步一步產生 token 的這個過程叫 decode」。
- #i1 前情表 欄名「主場」｜fix｜改成「在哪一堂講」。
- #i1 前情表 MoE「每一層」｜fix｜補「Model 有幾十層」（第 5 章本來就這樣寫）。
- #i1 表1「記憶體頻寬」｜fix｜表前一句補「GPU 每秒能從記憶體讀出多少資料」（GPU Basics 的說法）。
- #i1 表1「兩者取大的」｜fix｜表前補「運算電路是一邊等資料讀進來、一邊算的」。
- #i1 ¶6｜fix｜「206 個位置」改成「一步裡大約 206 個 token 的位置」；「隨 GPU 與 model 而變」和前一段抵觸，改成「換一張 GPU、或 weights 的每個數字改用更少的 bytes 存」（GPU Basics〈Ridge 的趨勢〉）。
- #i1 表2 Drafter／Model｜fix｜寫成 target model，Drafter 接到導讀的 draft model。
- #i2 ¶5｜fix｜Verify 那一步補「在每個位置各算出它自己會選的下一個 token」。
- #i3 ¶9｜fix｜補 α 是很多個位置的平均；greedy 那句跟著改。
- #i3 ¶16｜fix｜「收在這一頁最後的〈查閱〉」。
- #i4 圖2 k｜fix（查了來源）｜圖說補 greedy 三組都是 k = 7，temperature 1 是 7、5、3（Leviathan Table 2）。
- #i4 圖3｜fix｜「上線後最容易出事」沒有推理，改成「導讀的例子出事的是這一項」；MoE、長 context 的原因標到第 7 章（圖裡的章號跟著改）。
- NIT #i4 ¶1｜fix｜補「第 2、3 章確定了」。NIT #i1 ¶7（小標與內容）｜不修：小標是節點名，段落第一句先交代困難再講 CPU。
- 難讀 2 #i3 ¶8｜fix｜拿圖上的 300 次接上、刪「少猜的 token 不只一個時，照各自少的量分」、補主詞。第二輪只剩一個 R11 的 NIT。
- 可刪｜#i4 ¶6 後半句刪；#i3 ¶7（圖的引言）留：刪了圖前面沒有一句話接；#i4 ¶2 是小標，留；#i2 滑桿的重複句是審查包把動畫每一步的文字都印出來，頁面上不重複。

## 第一輪 b（l13-full-b-r1.md）
- #i5 ¶3 DistillSpec｜fix｜寫明是論文的做法，數字指到〈查閱〉。
- #i5 圖1（draft head 第 2 個以後讀什麼；12-25 上一次審也上榜）｜fix｜正文補：target 還沒算過那些位置，draft head 拿剛猜的 draft token 繞回來往下猜（和圖上那條線同一句話）。第二輪再改一次說法，見下。
- #i5 ¶10 LayerSkip｜fix（查了來源）｜補 early exit、self-speculative decoding 兩個名字。
- #i5 表1 列1 EAGLE-3／EAGLE-2／EAGLE-4｜fix｜5.2「事後加」那一項補一句這幾個是 EAGLE 系列的後續版本；7.2 的 EAGLE-4 也接回來。
- #i5 表1 列1 條件｜fix（查了來源）｜補「HumanEval、temperature 0；論文沒有寫 batch 大小」。論文真的沒寫，所以不能把這一列寫成 batch 1。
- #i5 表1 列2｜R4 strict：審查包把 rowspan 的列印錯一欄，頁面是對齊的；R12 fix：「不開的 1.38 倍」。
- #i5 表1 列4 Baseten｜fix（查了來源）｜補「做 inference 與訓練平台的公司」。
- #i5 ¶14 DSpark｜fix｜改成 DSpark 從兩邊補，寫出順序 module 接在平行填的 block 後面、少驗幾格就少佔 verify 的位置。
- #i5 圖2｜fix｜圖搬到三種範圍的清單後面，前面加一句「第三種猜得最長……可以一次給一整段」。
- #i5 ¶18｜fix｜刪「越後面猜得越長」。
- #i5 ¶21｜fix｜刪 speculative edits、70B、prediction token 三個詞（名字留在〈查閱〉）。
- #i5 表2 列3｜fix｜5.3 補一句 block drafter 和 draft head 一樣接在 target 上。「第二份 weights」那一格見第二輪。
- #i5 表3 列1「並用」｜fix（刪）｜前面沒寫怎麼並用，來源檔也沒有。
- #i5 表3 列2｜fix｜「現成的 EAGLE-3 head 或 block drafter」。
- #i7 ¶5｜fix｜EAGLE-4 接回第 5 章；第二個數字自帶標籤。
- #i7 ¶11｜fix｜補「context 到幾萬個 token 時，一步的時間大半花在讀 KV cache」這一步。「512 個 token 的份量」是哪 512 個，來源檔只記了 StreamingLLM，沒有補。
- #i7 圖4 說明（上一次審也改過）｜fix｜「7.2 的 1.6 倍」原來是節號，改成〈Batch 與 k〉那張圖；補 target 與 k；壓回兩行。
- #i7 ¶15｜fix（查了來源）｜補論文的用詞（39% speedup、54% slowdown）與論文的解釋（verify 變貴的程度隨任務不同）。論文沒有寫 54% 是速度還是時間，頁面不替它選。
- NIT #i5 ¶1、#i6 ¶1｜fix｜補章號。NIT #i7 圖2、圖5（R11）｜不修：圖裡的數字是同一條算式的結果，再加標籤會超過一張圖的負荷。
- 可刪｜#i5 ¶1 後半句、#i6 ¶5 第一句刪；#i5 ¶12「差距的原因在第 7 章」併進表前那一句；#i7 圖1「不含 drafter 的運算」在圖裡，留（圖要自己看得懂）。

## 第一輪 c（l13-full-c-r1.md）
- #i8 ¶2 SLO｜fix｜括號改成「Batching & Scheduling 也有一個叫 goodput 的量，定義不同」，不再出現 SLO。
- #i8 圖1「線性模型」｜fix（刪）｜圖上本來就沒有這個詞，只在 aria-label；拿掉。
- #i8 ¶7｜fix｜補 Dynamic Speculative Decoding 做什麼（依同時的 request 數查表換 k，整批一個 k；來源檔已有）。
- #i8 ¶8｜fix｜重寫：歷史紀錄、Cascade、DSpark 各一句；刪「變得很快」。
- #i8 ¶9 與表1 列6｜fix（刪列）｜Temperature 那一列對不上小標的四個依據，判斷欄也沒答開或關；內容第 4 章有。表前那句引言一起刪。
- #i8 表1 列1｜fix｜「verify 多驗的 k 個位置不多花時間」。
- #i8 表1 列2｜fix｜k = 2 補依據（上圖 batch 64 時最好的 k）。
- #i8 表1 列3｜fix｜補「比對到卻常猜錯的 workload，滿載時一樣要關（第 5 章）」。
- #i8 ¶14｜fix｜第三項改成只量尖峰、和不開時比；「決定要不要開的是尖峰那一組」改成接回判斷表。
- #i9 表1 九列錯欄｜strict｜審查包把 rowspan 印錯，頁面是對齊的（工具的問題，見回報）。
- #i9 表1 DistillSpec、EAGLE-4、DFlash、DSpark｜fix｜各補標籤或換回正文的詞。
- #i9 表1 REST｜fix（查了來源）｜補 datastore 是事先用一份文字或 code 的語料建的。
- #i9 表2 EAGLE-2｜fix｜「信心」改回「給的機率」。
- #i9 表3 列1｜fix（查了來源）｜見第二輪。
- #i9 表4 Cascade utility｜fix（查了來源，原本寫得不準）｜「多收的 token ÷ verify 多花的成本」改成「一輪產出的 token 變成幾倍 ÷ 一輪的時間變成幾倍」。
- #i9 表4 DSpark、EAGLE-4 的「管哪一種情況」｜fix｜改成負載起伏（block drafter／token tree）。
- NIT #i8 ¶1｜fix｜α 補章號。NIT #i8 ¶10｜fix｜第二輪把那句過渡刪了。
- 可刪｜兩句都刪。

## 第二輪
- a #i1 表1 列4 式子｜fix｜格子裡補「weights 的大小消掉了，見下一段」。
- a #i4 ¶6｜R2 fix：「上表欄名那一組 α、k、c」；R9（8B 配 1B 為什麼是 0.15）｜needs-source：來源檔沒有這個對應的出處，頁面寫的是「大約」，不補推導。
- b #i5 ¶6（兩輪都上榜）｜fix｜改成和圖同一個說法：拿剛猜的 draft token 繞回來往下猜；拿掉「EAGLE 的做法」。修完沒有再審。
- b #i5 表1 列3 Meta｜fix｜補「用 EAGLE 類的 draft head」（來源檔：EAGLE-based）。
- b #i5 ¶12｜fix｜「中間結果」改成 hidden state；DFlash 寫成論文的做法。
- b #i5 表2 列3「第二份 weights 與 KV cache」｜needs-source：第一輪我改成「多的是 drafter 自己的 weights」，第二輪被標沒答 KV cache。DFlash 的 drafter 多大、有沒有自己的 KV cache，來源檔沒有；改回原本的「同上」，沒有新增說法。
- b #i7 ¶15｜fix｜寫明是論文的解釋與量測。
- c #i8 圖1「挑 k 是整批一個還是每個 request 一個」｜needs-source：來源檔對 SmartSpec 只記了估法，沒記粒度；不猜。
- c #i8 ¶8｜fix｜開頭改成「執行期的控制不只這一種」，DSpark 寫明「調的不是 k，是驗多長」。
- c #i8 ¶14｜fix｜第三項的小標改成「尖峰時的 throughput，和不開時比」，兩個量寫在後面。
- c #i9 表3 列1｜fix（查了來源）｜照 SpecReason 摘要：target 評估、不過關的由 target 改正；「judge」拿掉（Lookahead Reasoning 沒有核對，表頭那句聲明還在）。
- c #i9 表4 DSpark｜fix｜和第 8 章同一句話。
- 難讀：b #i5 圖2（改 120 行的圖，第一輪 BLOCK、第二輪最難讀）｜沒有再改：剩下的問題是「幾十行一個 pass 收下」超過第 1 章的 206 個位置，Cursor 的文章沒寫一輪給多長，補不了。c #i8 表1 列3｜第二輪判過，仍是最難讀第一名，沒有再改。
- NIT a #i1 ¶4「（上一段）」｜fix（刪）。其餘 NIT（R11 三處、圖3 MoE 不算負載、#i8 ¶1、表1 列2「上圖」隔五段）不修。
- 可刪｜b #i5 ¶15 後半句、c #i8 ¶10 第一句刪；c #i8 ¶2 括號留：兩堂有同名不同義的 goodput，拿掉會混。

## 紅字
- 8.5 第三項原本的紅字句改寫掉了，沒有補新的（和 8.3 的紅字是同一個結論）。其餘沒動。
