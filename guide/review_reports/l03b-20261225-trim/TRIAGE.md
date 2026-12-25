# l03b〈Plugin Case Studies〉：接縫審查的處理　2026-12-25

看得到 6341 → 6304 字（−0.6%），收合 6480 → 6486。「原文」指 bfb7bec 的版本。沒有刪整段，¶ 號和 id 都沒變。

## BLOCK
- [#i1 ¶8] fix：「太早用的可能整份不回來」改成「有的可能整份不回來」，不必再交代放回去的順序；補「這份 skill」；「一條上限」改成「一條規則」，和圖5 同一個詞，也不會和「合計也有上限」撞在一起。
- [#i1 註 n-plugin ¶9] fix：註沒有動。正文 #i1 ¶6 搬回被刪的 JSON 那一段的意思：全文「放在 JSON 的 `additionalContext` 裡印出來，Claude Code 把這個欄位的文字放進 context」，「照上面 Superpowers 的做法」指得到了。`${CLAUDE_PROJECT_DIR}` strict：原文就這樣，名字看得懂，而且註不改寫。
- [#i1 ¶23] fix：搬回原文「從第二個起，寫測試前已經有一段跑得動的實作，看得到實際回傳什麼」；刪掉「你只知道自己打算怎麼寫」，「你」只剩使用者。
- [#i1 code4 說明] fix：刪掉「裝之後用同一個指令也看得到」。
- [#i2 圖2 說明] fix：改成「Hook 那一列說的是 Claude Code 的 hook 改得到哪裡，Caveman 自己的 hook 不壓 tool 結果」。後半句依頁面上的零件清單（4 個 hook 都不處理 tool 結果）。
- [#i2 ¶6] fix：「要用自己的任務量」改成「要在自己的任務上實測」（`<strong>` 留著）。
- [#i2 ¶8] strict（不修，等主線）：主線說 #i2-6 這段維持原樣，所以沒有動。問題成立：README、作者、repo 沒說是誰的。要修的話，把「README 舉的例子」換回原文的「mattpocock/skills 的 README 舉的例子」就夠，題庫不用改。
- [#i2 ¶11] fix：補「Model 的輸出不確定，同一段內容每次壓出來可能不一樣」（第 1 章 #i1-6 講過 agent 的輸出不確定）；「解析不了或壓完沒變小，就原樣送出」移到 ¶10 講 engine 的地方。

## NIT
- [#i2 ¶1] strict：原文就這樣；四個詞第 1 章的表1 都解釋過，章名已經寫了這章的結論。
- [#i2 ¶10] fix：刪掉「Caveman 有三處在壓縮……」那兩句，和 ¶2 的「兩邊都壓」不再打架；記憶檔的解釋移到 ¶11 第一次用到的地方。
- [#i2 註 n-caveman code2 說明] fix：說明開頭加「接上 proxy 的設定」，對到查閱標題的「怎麼接上 proxy」。

## 最難讀的三處
- 1 [#i1 註 n-plugin ¶9] fix：見上。
- 2 [#i1 ¶8] fix：見上。
- 3 [#i2 ¶11] fix：見上。

## 可以刪的句子
四句都刪：#i2 圖2 說明、#i2 ¶10、#i1 ¶6、#recap ¶5。

## 題庫
55 題、4 題整合不變，題幹和選項沒有動。
- 改 t：k3.2、k3.9、k6.2、k9.6、k12.3。改 key：k3b。
- 改 `at`：k8.3（拿掉圖2 說明）、k12.4（¶11 → ¶10）。
- 動過的節：k3 k6 k8 k9 k12。沒有重跑開卷。

## 檢查
- quiz.py check 過；quiz_at NOHIT 0、FOLD 0、OTHER 3（k12.6 的查閱表，修之前就有）。
- verify：只有 add_lecture FAIL（側欄沒同步）。check_article 的 1 個 warn（#i1-7 四個分號）是原本就有的。
[#i2 ¶8] fix（主線）：寫明是 mattpocock/skills 的 README。
