# l09〈Inference Basics〉：接縫審查的處理　2026-12-25

看得到 10141 → 10173 字，收合 972 → 985。「原文」指 bfb7bec 的版本。BLOCK 13：fix 13。NIT 4：fix 3、strict 1。needs-source 0。

## BLOCK
- [#i1 ¶5] fix：搬回原文「之後每一步 decode 都要讀它，也在後面加一格」，接半句「前面的 token 就不用重算（第 3 章）」。原文的 i1-2 沒有寫「不用重算」，這半句用的是第 3 章〈KV cache 的原理〉的說法。
- [#i3 ¶8] fix：搬回原文「例如有的 head 專看前一個 token，有的看整段 context」。
- [#i6 ¶1] fix：四類的名字從這句刪掉，只留「四類讓存的量變少；第五類 sparse attention……」，並說圖後面一類一類講；linear attention 和 SSM 寫明是「存的量固定的兩類」。
- [#i6 ¶5] fix：寫明不替每個 token 留一格，新的內容加到同一組數字上。說法取自主場（KV-cache Architectures 第 1、4 章）。
- [#i6 ¶6] fix：刪「和 linear attention 差在 state 的形狀」。〈Repeat After Me〉直接接在「記不住全部細節」後面；「混著用」移到最後，寫明混的是完整 attention。紅字留前半句。
- [#i6 ¶7] fix：補「慢很多」的理由：indexer 讀的是自己另存的一份 key，比 K、V 短得多（主場〈Sparse attention 的成本〉有寫）。「每層每個 token 128 個數」刪掉，數字還在 #n-model-kv。
- [#i6 ¶8] fix：小標「少數層」改「一部分的層」；圖2 說明補「Llama 3.1 每一層都是完整 attention，當對照」。同一個問題一起改：¶3、圖1（圖上的字和 aria-label）的「大多數層／少數層」，表1 列2 的「少數 global 層」。
- [#i7 ¶2] fix：搬回原文「官方的設定檔」，補「和權重放在同一個 repo」（頁尾來源的連結就是）。第一次出現的 #i6 圖2 說明也寫成「設定檔 config.json」。
- [#i7 註 n-model-kv ¶1] fix：搬回原文：key 裡記 token 排在第幾個的一段，不壓縮，所以另外存。
- [#i7 ¶5] fix：「local 層與 state」改成「Qwen3-Next 的 state」；「serving engine（……）」統一成第 1 章的「serving 系統」。
- [#i8 ¶9] fix：搬回原文「量的四個 tokenizer 裡只有一個比英文少」，主張改成「多半不會比較省」。
- [#recap ¶4] fix：改成「多輪對話和 agent 一樣，前面的部分命中 prefix cache」。
- [#i10 ¶2] fix：整段刪。不是符號也不是公式，沒有別頁連進來；id `n-mtp` 移到 #i10 ¶1。MTP 在 Speculative Decoding 有講。

## NIT
- [#i2 ¶5] fix：寫明疊的是「查到的 n 個 vector」。
- [#i4 ¶16] fix：補「（一個 33.8 GB）」。
- [#i6 表1] fix：表前補一句「五類做法和完整 attention 放在一起比：」。
- [#i7 註 n-model-kv ¶2] strict：原文就這樣，在收合註裡；算 160 要的三個數（256、24 KiB、36 MiB）都在同一個註，寫出來要在句子裡放算式。

## 最難讀的三處
1. [#i1 ¶5] fix：見上。
2. [#i6 ¶6] fix：見上。
3. [#i3 ¶8] fix：見上。

## 可以刪的句子
四句都刪了：#i1 ¶2 最後一句、#i2 ¶7「後面會用到的關鍵是……」、#i3 圖4 說明的後半、#n-model-kv ¶1「全部以 BF16 計」。

## 題庫
沒有增刪題。
- 觀念改字：k29.5、k33.1（拿掉「差在 state 的形狀」，沒有題目考它）、k34.1、k34.4、k39.4、k45.5、k45.12。
- `at`：k9.3 拿掉 #i2 ¶7；k35.4、k35.7 因為表前多一段，往後移一號。
- 節名：k35 跟著小標改。
- 題目改字：k45d 的 `key` 改「多半不會比較省」；題庫裡的「serving engine」全部改成「serving 系統」（k39c、k39d、k52c、x5）。
- 動過的節：k9、k29、k30、k34、k35、k39、k45、k52，加整合題 x5。

## 主線要同步
- 小標改了：#i6-6〈Hybrid 架構：一部分的層留完整 attention，其餘層換成便宜的做法〉，側欄還是舊的。別頁沒有引用舊標題。
