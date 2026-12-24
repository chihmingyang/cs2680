# l10b 可讀性審查的處理（兩輪）　2026-12-25

標記：fix＝照改；strict＝審查太嚴、不改；needs-source＝要回原文才能定，括號寫查到什麼。

## 第一輪：BLOCK 3、NIT 1
- #i1 ¶10（難讀 1）　fix。圖前只留選層的順序；layout、warp 分工移到圖後的新段落 ¶11，CUTLASS、CuTe、ThunderKittens 移到「先找現成的 kernel」那一段。後面的 ¶ 加 1，k37.5、k38 的 at 與文字跟著改。
- #i3 圖2 說明　fix。寫出 132 × 2 = 264 個位置，只用到 160 個。
- #i4 ¶13（難讀 2）　fix。先說第一關只看新 kernel 報出的時間，再說哪兩種擋不住、各由哪一關擋。「比較小、比較像真的」和 93,862 倍的案例矛盾，刪掉。k55.13、k55e 跟著改。
- #i3 ¶5（NIT）　fix。「第一」後面先講 block-sparse 矩陣，背景放後面。
- #i3 ¶6（難讀 3）　fix。開頭改成「FlashInfer 加上的第二件事是排程」，不必翻回 ¶5。
- 可刪 #i1 ¶11、#i1 ¶9　fix，兩句都刪。

## 另外指定
- #i5-2 頻寬圖（l10v-bw）　fix。補標題「離 GPU 越遠，搬同一份 KV cache 越慢」，圖往下移 26，aria-label 補標題。

## 第二輪：BLOCK 2、NIT 0
- #i1 ¶12（難讀 2）　fix。CuTe、ThunderKittens、Hazy Research 從這一章的正文、圖6、圖7 和 #i4 的迴圈圖拿掉；留下的 cuBLAS、FlashAttention、FlashInfer、CUTLASS 都寫做什麼。k38.3、k38.10 跟著改。
- #i1 ¶11（難讀 3）　fix。寫明原因：layout 和 warp 分工照著那一代的硬體排，例子是 Blackwell 多了放矩陣乘法結果的記憶體（本頁 FA4 那一列和 #i4 第一段都有）；tile language 把這兩件交給 compiler。k38.5 跟著改。
- #i4 ¶13（兩輪都上榜，難讀 1）　fix。改成三種，和五關的表對齊：題目太小是第三關、baseline 太弱或精度不對等是第四關、參考實作被變慢是第五關；都寫成「倍數搬不到 serving 上」。「五關不能互相代替」和最後一句論證不了，刪掉。k55.13、k55e 跟著改。
- 可刪 #i1 ¶9「以 tile 為單位的寫法不只 Triton 一種」　fix，刪掉。
