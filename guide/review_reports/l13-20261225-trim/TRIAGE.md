# l13 接縫審查的處理　2026-12-25

看得到 9622 → 9656 字，收合 1901 → 1865。BLOCK 11：fix 11、strict 0；其中 #i5 ¶10 有一小點 needs-source。NIT 2：fix 1、strict 1。

## c 的意思（#i5 ¶11）

第 4 章的 c 是「drafter 猜一個 token 的時間 ÷ target 一個 pass」，「成本從 c × k 變成 c」的 c 是「drafter 跑一個 pass」，不是同一個數（bfb7bec 原文就這樣）。改成「成本從 c × k 變成 drafter 的一個 pass，不隨 k 變」。同一章 ¶1「draft 花的時間，也就是第 4 章的 c」也改成 c × k（第 4 章寫的就是「c × k 是 drafter 猜 k 個 token 的時間」）。

## BLOCK

- [#i1 ¶5] fix：搬回原文「weights 有幾 GB，每個 token 就要做幾 GFLOP 的運算」；「兩邊」改成「等式兩邊」。
- [#i1 ¶8] fix：「drafter」改成導讀用過的「draft model」；drafter 這個詞留到 #i2 ¶1 才出現。
- [#i4 ¶5] fix：第 1 章「206 個 token 的位置」改成「206 個 token 的免費位置」，第 4、6、7 章和圖上的「免費位置」都對得到。
- [#i5 ¶8] fix：補「這兩篇論文的做法」。
- [#i5 ¶10] fix：搬回原文「用 EAGLE 類的 draft head」，和 EAGLE-3 是同一類方法；補「不開的」。needs-source：Meta 的 1.4 到 2.0 倍是每個 request 的速度還是整台的 throughput，頁面、bfb7bec、查證紀錄都沒寫，正文沒有補。
- [#i5 ¶11] fix：c 見上；刪「（Medusa 例外，見〈查閱〉）」（前面有「多半」，例外寫在〈查閱〉Medusa 那一列）；拆成兩段（成本／層數與訓練）。5 層對 1 層的比較留著：「好幾層會不會比一層貴」只有這一句回答。
- [#i5 註 n-vllm ¶1] fix：整句刪。
- [#i5 註 n-vllm ¶4] fix：只留 Dynamic Speculative Decoding 當「k 跟著負載變」的功能；Adaptive Verification 移到上一段，寫明就是第 3 個指令的 enable_adaptive_verification，搬回原文「每個 request 猜的一樣長，驗前面幾個各自決定」。
- [#i7 ¶10] fix：搬回原文 1B 配 8B 的 15% 與 25%、「c 就越靠近後者」，換掉沒有根據的「省得多、省得少」；拆成兩段。
- [#i7 圖4 說明] fix：補「每猜一個 token 都要讀一遍整份 weights，比小 model 貴」；刪 1.6 倍那半句（補了原因之後，不必再拿另一張圖解釋）。
- [#i8 表1 列5 ‹依據›] fix：「α 低的任務」改成「有的任務」，和 #i7 ¶12 一致。原本的說法和論文的解釋（verify 變貴的程度隨任務不同）也對不上。

## NIT

- [#i6 ¶4] strict（不修）：緊接的第二句就寫了是 k = 6 的 chain；改小標還要同步側欄。
- [#i7 ¶7] fix：搬回原文的「整批只有一個 k」，交代 engine 缺的是什麼。

## 最難讀的三處

1. [#i7 圖4 說明] fix：見上。
2. [#i5 ¶11] fix：見上。
3. [#i5 ¶10] fix：見上。

## 可以刪的句子

五句都刪了：#n-vllm ¶1、#n-vllm ¶3 第一句、#i7 ¶10「大 batch 配長 context…」、#i2 ¶2「一輪（round）有三個階段：」、#recap ¶5。

## 其他

- 審查包說 #n-drafters 的列欄位左移：HTML 用 rowspan 合併「類」那一欄，頁面是對的，是抽取的問題。
- 沒有改標題、沒有刪 id、沒有動 SVG。
- verify：check_article 過；check_diagrams 的 fig5 改之前就有。
[第二輪 #i7 ¶11] fix：寫明量的是四種 context 長度、開了之後的倍數。
