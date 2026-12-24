# l10 可讀性審查的處理（兩輪）　2026-12-25

標記：fix＝照改；strict＝審查太嚴、不改；needs-source＝要回原文才能定，括號寫查到什麼。

## 第一輪：BLOCK 2、NIT 1
- #i1 表2 列2 ‹換到什麼›　fix。改成「thread 夠多時，一個 warp 在等就換另一個，等待藏得住」；大 cache 省下的面積移到列1，兩列不再重疊。k6.2、k6.3 跟著改。
- #i2 ¶20 與圖4 第三列（難讀 1）　needs-source → fix（guide/sources/l10.md 沒有依據；l14 #i1-3 寫的相反：兩個輸入都要低 bit，只量化 weights 還是用 BF16 的速度做）。原本的第三列不成立，改成「兩個輸入 FP8、輸出 BF16」：ridge × 2，GEMM 的 bytes 從 6N² 變 4N²，intensity 只 × 1.5。¶20、標題、圖說、aria-label、k13.5、k13b 跟著改。
- #i4 ¶13（NIT）　fix。寫出從約 30 cycles 變成約 40。
- #i3 ¶17（難讀 2）　fix。重提 batch 分到各個 expert 之後只剩一小部分；和圖5 重複的那句縮成半句。k19.8 的 at 加圖5。
- #i5 ¶18（難讀 3）　fix。拆成兩段；檢查那一段先說有兩種原因，再各講一種。k32.5–k32.7 的 at 改成 ¶19。

## 另外指定
- #i3-3 batch 圖　fix。標題改成「變成 16 倍」，aria-label、k17.5、k17.7、k17c 的 key 一起改。
- 頻寬圖（l10v-bw）　在 l10b #i5-2，見 l10b-TRIAGE.md。

## 第二輪：BLOCK 1、NIT 0
- #i1 表2 列1 ‹換到什麼›（難讀 1）　fix。改成「不做大 cache、不猜分支、不重排指令，省下的面積給了上萬個 FP32 core」；「電力」前文沒講過，刪掉。k6.2、k6b 跟著改。
- #i2 ¶20（兩輪都上榜，難讀 2）　fix。先講完只改 weights 的情況：不會變成 memory-bound，ridge 不動、intensity 變大；再接圖上比的兩種。k13.5 跟著改。
- #i5 ¶19（兩輪都上榜，難讀 3）　fix。補上時間也接近加倍代表什麼（依 Horace He 原文：overhead 不隨大小變，運算和搬資料會）；開頭的「不用工具」改成「打開 profiler 之前」。k32.5 跟著改。
- 可刪 #i3 ¶17「parallelism 是後面的講次」　fix，刪掉。
- 自己重讀　k6.2–k6.6、k6.11 的 at 指到 #i1 的另一張表（表1），改成表2。
