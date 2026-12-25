# l04b〈Tool Design & Prompting〉：接縫審查的處理　2026-12-25

看得到 8827 → 9058 字（+2.6%），收合 4432 → 4414。BLOCK 11：fix 11。NIT 4：fix 3、strict 1。needs-source 0（兩件沒有來源的事見最後一節）。「原文」指 bfb7bec 的版本。

## 「專用」的兩個意思（#i1 ¶8、¶17、¶18，#i2 ¶4）

原文就混在一起：¶8 拿 run_sql 當專用的反例，¶18 又把 SQL 算成專用 tool。精簡時還刪掉了 ¶18 唯一分辨兩者的一句（「用 SQL 時 model 還是要先知道 table 長什麼樣，search_orders 連這一步也省掉」）。現在在第一次出現的 ¶8 講成一個程度：定得越窄，model 要猜的越少；shell → run_sql → search_orders，一個比一個窄。原本那一句的意思已經在 ¶8，沒有搬回 ¶18。後面和 bash 比的「專用 tool」就包含 run_sql。

## BLOCK

- [#i1 ¶8] fix：run_sql 補參數（query）、寫明 SQL 由 model 寫；「專用」見上。
- [#i1 ¶14] fix：搬回原文「tool 等不到對方回覆時」，查的人寫明是 tool；補「沒做成才重做」，和「harness 不自動重試」不再相衝。
- [#i1 ¶17] fix：搬回原文的證據與推論（SWE-agent 專用 tool 較好；Schmid、Claude Code 往 shell 走；Schmid 的解釋），寫明後兩筆沒有數字。結論收窄成「本文的推論」「用現在的 model 時」。Schmid 的解釋從查閱註搬回來，註裡那句刪掉。
- [#i1 ¶18] fix：「SQL」改成 run_sql，和 ¶8 同一個名字。
- [#i1 註 n-bash-evidence 表1 列1] fix：寫成「只給 shell 解出 11.0%，專用 tool 解出 18.0%」。
- [#i2 表1 列4] fix：補「harness 不能標成失敗」（題庫 k9d 的答案本來就這樣寫）。
- [#i2 註 n-shell-values 表1 列5] fix：兩邊都寫「直接回」，路徑寫明是輸出存成的檔案（Context Management 的圖說同一件事）。
- [#i2 ¶4] fix：採讀法二，read、edit 是「不夠用」的例子：「有三個地方不夠用，harness 包在外面也只補得了一部分」，根據是下面三點原有的內容。¶17 補一句指過來。
- [#i3 ¶7] fix：從查閱註搬回「每個檔案只列 class 和方法的簽名」；「本體」改成「方法的本體」。
- [#i3 ¶20] fix：寫出三家的名字；補「好多少」，量的是什麼才有著落。
- [#i4 ¶11] fix：刪「才是帶得走的結論」，改用共同點開頭，接得上前一段；搬回原文「建議 coding agent 換用」當先查訓練格式的理由。

## NIT

- [#i1 註 n-l04 標題] fix：補「SWE-agent 與 ablation」。
- [#i1 ¶19] fix：「還有一種做法」前面補「Tool 的結果怎麼進 context」。
- [#i1 圖6 說明] fix：先說圖在比哪兩種，再說另一個代價。
- [#recap ¶4] strict（不修）：〈回到開頭〉不提第 3 章是清單點名刪的，例子裡也沒有用到搜尋。

## 最難讀的三處

1. #i1 ¶18（和 ¶8、¶17）：fix，見上。
2. #i2 ¶4：fix，見上。
3. #i4 ¶11：fix，見上。

## 可以刪的句子

- [#i5 註 n-techniques 表1 列1]「叫它一步步想……退路」：刪，#i5 ¶2 有同一句（題庫 k30.3 指的是 ¶2）。
- [#i5 ¶8]「一招有效，是因為……」：刪，「這招」改「招式」。
- [#i2 表1 列4]「但 grep……」：strict（不刪）。這是「失敗寫在最前面」的例外，刪了就只剩收合註有，題庫 k9d 考它。

## 題庫

題數不變（99 題、整合 7 題），quiz check 過，quiz_at 找不到 0、只在收合註 0。
- 改字的題：k4c（題幹、一個 why、key）、k28a（key）、k28b（一個 why、key）、x2（key 第 2 條）。選項都沒動。
- 改字的觀念：k4.4、k6.7、k7.5、k26.12、k26.13。k7.7、k7.9 的 at 加 #i1 ¶17。

## 主線要知道的

- 沒有固定結構的資料，用 2026 年的 model 比「只給 shell」和「專用 tool」，頁面和 guide/sources/l04b.md 都沒有數字。¶17 因此寫成推論。
- 「model 照沒訓練過的格式寫比較容易寫錯」沒有來源。正文沒有寫；題庫 k28b 原本有一個 why 這樣說，拿掉了。
- verify.sh 只有 add_lecture FAIL（側欄沒同步），其他過。
[第二輪 #i1 ¶17、#i3 ¶20] fix：Schmid 補身分與結果（查閱註表1 列3 已有），Sourcegraph 補「賣程式碼搜尋服務」。
