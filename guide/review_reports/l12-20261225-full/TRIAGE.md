# L12 整頁重審 TRIAGE（2026-12-25，只審各章正文與查閱，不含導讀）

三包：a＝第 1–3 章（119 單位）、b＝第 4–5 章（90）、c＝第 6 章與查閱（104）。報告：`l12-full-{a,b,c}-r1.md`、`-r2.md`。
一條＝一個被標 BLOCK 的單位。

第一輪：27 個 BLOCK（a 4、b 12、c 11）。fix 21、strict 1、needs-source 5（五個都回原文查到了，已改）。
第二輪：10 個 BLOCK（a 1、b 2、c 7），全部 fix；修完沒有再審（不開第三輪）。

## 第一輪

### a（第 1–3 章）
- [#i1 註 n-pre 表1 列7] R2「比較便宜」對誰、「看右欄」｜fix｜列名改「Prefix cache」；格子改成「那一段的 KV cache 直接重用，不必再算。透過 API 用別家的 model 時，這一段的計價也比較低」。
- [#i2 表2 列1] R15 prefix cache 沒接到「重用 KV cache」、R9｜fix｜第 1 章第三個性質補「這叫 prefix cache（第 6 章）」；這一格刪掉三個細節（圖已有），改成「還沒準備好的系統（上圖的 warmup）…（drain）」。
- [#i3 圖1] R15 request-level batching｜fix｜aria 與滑桿文字改「以 request 為單位組 batch（static 或 dynamic batching）」。
- [#i3 ¶5] R9 第二個後果不是重組帶來的｜fix｜補「新的 request 一進來要先做 prefill，運算量大，這一步因此變久時，原本在出字的人都跟著等（第 4 章）」（第 1 章已有的機制）。
- NIT [#i2 ¶16] 三組對四個坑｜修｜刪掉括號裡的三組，只留「整理成一張檢查表」。其餘 3 條圖說的 R8 沒修（圖說一行、結論在圖裡是站台的規則）。
- 最難讀 1 [#i2 ¶11]｜修｜改成「一步的時間有兩部分：共用的、各一份的」，刪掉「多讀一份 KV 比讀 weights 短得多」那一步。
- 最難讀 2 [#i1 ¶4]｜修｜先說每一步都要讀整份 weights，再分 prefill（運算量大）與 decode（運算很少，時間都在讀）。
- 最難讀 3 [#i2 ¶19]｜修｜「平均那一條／P99 那一條」改「第二個查詢／第一個查詢」。
- 可刪：「LLM 的 request 不是這樣。」併進下一句；「（Cost & Prefix Cache〈Hit rate 怎麼量〉用過同一個網址）」刪；表2 列1 的三個細節刪。滑桿那一句是審查包把預設值印了兩次，頁面上只有一次，不動。

### b（第 4–5 章）
- [#i4 ¶3] R1／R13「做完」兩種讀法｜fix｜¶2、¶3、圖、表都改成「把回答出完」。
- [#i4 表1 列3 ‹Decode-first›] R9 為什麼沒人補｜fix｜「新的 request 要先做 prefill 才能補進來，而 prefill 被排在後面」（decode-first 的定義推出來的）。
- [#i4 圖2 說明] R1 示意的數字｜fix｜「不切，對上切成四塊。92 ms 與 23 ms 是課程舉例用的數字，不是量測」。
- [#i4 ¶8] R13 1.5 倍要看圖才懂、3.5 倍沒算式｜fix（刪）｜兩個倍數從正文刪掉，1.5 倍留在圖裡。
- [#i4 ¶10] R3〈查閱〉第一次出現｜strict｜`p.lede` 已經寫「收在最後的〈查閱〉」，審查包沒有印 lede。
- [#i4 圖5 內容] R3 平行方式｜fix｜圖與 aria 改成和正文同一份清單：GPU 的型號、數量與 batch 大小。
- [#i4 圖6 內容] R12／R3 NVLink｜fix（刪）｜拿掉 NVLink 那一條：兩個 pool 在不同機器，用不到。
- [#i4 ¶24] R9 FCFS 就夠少一步｜fix｜補「batch 有好幾個位置，一個長的 request 只佔住其中一個，擋不住所有人」（上一段已有）。
- [#i5 ¶2] R18／R12｜fix（搬）｜三個分類名只留在圖例；段落拆成兩段；40 GiB 改成「128K × 320 KiB，約 43 GB」。
- [#i5 表1 列1] R16 16 個對 4 個｜fix｜格子補「這一章的圖為了畫得下，畫成一塊 4 個 token」。
- [#i5 表1 列4] R3 copy-on-write｜fix｜「（寫入時才複製，下一節）」。
- [#i5 ¶6] R3／R5／R9 Jenga｜fix（刪）｜整段刪掉；Jenga 只留在〈查閱〉。
- NIT：圖7 圖說改「FCFS 對上 SJF：同樣三個 request，只換順序」；其餘圖說的 R8、[#i5 ¶1] R14 沒修。
- 最難讀 2 [#i4 ¶16]｜修｜刪「一層一層先送」那一句；比例無關那一句另起一段。
- 可刪：¶17 兩句、¶4 一句、圖7 圖說都刪或改；[#i5 ¶4] 那一句不刪，改成「〈Contiguous allocation〉那張圖的三種空位，換成 block 之後：」（三個名字現在只在圖裡，這句是指回去的路）。

### c（第 6 章與查閱）
- [#i6 ¶6] R2 全部紀錄｜fix｜「這件工作到目前為止的全部內容：上一個 request 送過的，再加新的一小段」（第 4 章已有的說法）。
- [#i6 ¶7] R16／R2 兩種情況｜fix｜改成「省不了一個 request 佔的記憶體和 decode 的時間…整台 engine 的記憶體只在一種情況省得到」。
- [#i7 表1 列2、列4、列8 ‹名字›] R3 OSDI、SOSP｜fix（刪）｜只留年份（列 2 與列 4 同一個詞，算兩條）。
- [#i7 表1 列7] R3／R13 skip-join｜fix｜「用 multi-level feedback queue 排順序（它的改法叫 skip-join，下一節）」。
- [#i7 表1 列9] R4 Jenga 的做法｜needs-source → 查到｜讀 arXiv 全文後改寫，見 sources。
- [#i7 表1 列12] R2 DLPM「一次」｜needs-source → 查到｜原本只從名字與摘要寫；讀全文後改成 deficit counter 的做法。
- [#i7 ¶4] R9／R2／R18｜needs-source → 查到｜拆成兩段；q、2q 刪掉；降級為什麼不好照 FastServe 原文寫。
- [#i7 ¶5] R9／R2 agent 的線索｜fix → 第二輪刪｜見第二輪。
- [#i7 表2 列4 ‹vLLM›] R4｜needs-source → 查到｜`--scheduling-policy`（fcfs、priority）。
- [#i7 表2 列5 ‹vLLM›] R4｜needs-source → 查到一半｜CLI 文件沒有丟誰的參數，寫「LRU（本文沒有查到可以換的參數）」。
- NIT：圖3 圖說改「換裝別的 token」；¶18「十幾個 token」改「不到一個 block（最多 15 個 token）」；Splitwise「同上」寫出來。
- 可刪：[#i6 ¶17]、[#i7 ¶2] 兩句都刪。

## 第二輪

- [#i2 ¶19] R16／R12（兩輪都上榜）｜fix｜「一次 3 秒」「幾萬個」兩個對不上的數字刪掉；P99 的定義不重寫（¶10 已有），只說「P99 只看最慢的 1%」。
- [#i5 ¶2] R17 context window｜fix｜寫出名字，括號說明。
- [#i5 ¶3] R13（¶2 兩輪都上榜）｜fix｜前兩種各補半句（之後才會用到的；回答提早結束、永遠用不到的），英文名仍只在圖例。
- [#i6 ¶17] R9／R16 先丟葉子的理由｜fix｜改成 exact prefix match 推得出的理由：父節點先丟，底下的節點全部用不上。
- [#i6 表1 列2] R9／R4（第一輪沒標）｜fix｜vLLM 那一格改成查得到的事實：排隊只有 fcfs 與 priority，不照重疊排。
- [#i6 ¶19] R15 兩種索引｜fix｜寫出 block hash 與 radix tree。
- [#i7 表1 列5] R4／R9 Splitwise｜fix（刪）｜「decode 不需要最新的 GPU」拿掉，只寫和 DistServe 同一個問題。
- [#i7 表1 列9] R9／R2 Jenga 的最小公倍數｜fix（刪）｜最小公倍數拿掉。「各種 KV 大小是哪幾種」沒有補例子（還剩的一處）。
- [#i7 ¶2] R16 兩種數出三種｜fix（刪）｜agent 那一段刪掉：它是本文的推論，SGLang `shortest-prefill-first` 的行為也沒有查過。
- [#i7 ¶5] R9／R2 暫停為什麼要丟、兩種暫停｜fix｜照原文寫「FastServe 把 prefill 當成一整步，在這一步中途暫停…」；後一句寫明是 decode 途中被暫停。
- 最難讀（b）：[#i5 圖1 內容] 只上榜一次，沒修；[#i4 ¶16] 兩輪都上榜，改成秒數（0.4 秒、11.5 秒、將近 7 秒），刪掉「拿它和 prefill 比，是因為…」。
- 最難讀（a）：[#i2 ¶11] 兩輪都上榜，再刪「64 倍、3 倍」，主詞統一成 request；[#i3 ¶5]「這一步」改「每一步」。
- NIT：[#i1 ¶6]「web session 幾 KB」和前面的 stateless 打架，刪；[#i4 圖3 說明]「塊切得越小，重讀越多」從圖說拿掉。[#i1 註 n-pre] 標題沒列 prefix cache，沒改。
- 可刪：[#i4 ¶4] 整段、「（圖在這三點後面）」、「是後面兩章的起點」、第一輪加的「這棵樹在三個時機各做一件事：」都刪。

## 憑知識補的字，逐條查證（統籌 2026-12-25 的規則）

- P99 的定義「99% 的間隔都不超過的那個值」｜拿掉（頁面 ¶10 已有定義）。
- OS 的 copy-on-write「好幾個程式共用同一頁，有人要寫才複製」｜拿掉，改用頁面下一節自己的括號「寫入時才複製」。
- Agent 重送「對話與每一次工具回傳的結果」｜拿掉，改用第 4 章已有的說法。
- 「batch 有幾十個位置」｜改回頁面原有的「好幾個位置」。
- 「人數 64 倍，一步約 3 倍久」｜拿掉（是圖上 97 ÷ 32 的換算，不是新事實，但第二輪說負荷重）。
- vLLM prefix cache「固定是 LRU，沒有參數可以換」｜改成「本文沒有查到可以換的參數」。
- Agent「要 prefill 的 token 少的先做（SGLang 的 shortest-prefill-first）」｜拿掉，整段後來刪了。
- 「每個 token 的運算都用到全部的參數」（第 1 章）｜留：頁面第 4 章已有「每個 token 走過每個參數各做一次乘法和一次加法」，前情表有「Weights 讀一遍，整批一起用」。
- 「context window」這個名字｜留：R17 要求的業界名稱，128K 與「prompt 加回答」是頁面原有的。
- Jenga、DLPM、FastServe、vLLM `--scheduling-policy`｜查到，出處記在 `guide/sources/l12.md`〈L12 整頁重審補的出處〉。

## 紅字

- 刪句子連帶少一處：第 4 章〈Prefill-first 與 decode-first〉現在沒有紅字（結論在小標、圖與表裡，正文只剩一句引言）。
- 第 6 章〈Block hash 與 radix tree 的差別〉：紅字從「差的那不到一個 block…不必為了它選 engine」（31 字，太長）搬到「能重用多少 KV 主要由 prompt 怎麼排決定」。
- 第 2 章〈vLLM 的 /metrics〉：句子改寫，紅字落在「停住的間隔佔不到全部的 1% 時，P99 也看不到」。
