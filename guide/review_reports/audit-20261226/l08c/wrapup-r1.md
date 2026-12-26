# 可讀性審查：l08c.html（接縫包，只審 ★）　2026-12-26　審了 1 章 2 個單位
BLOCK 0　NIT 1

NIT [#i5 圖2 內容]
  我讀到的：圖比兩類 protocol 在兩種攻擊下的 safety，這裡的 safety 是 U 想偷做一件壞事時先被抓到、而不是先得手的機率（前提是送去稽核就一定抓得到）。紅隊控制 U 來攻擊，測兩次：static 是紅隊不知道 protocol 的細節，adaptive 是紅隊知道 protocol 內部怎麼運作。Resampling（monitor 判可疑才把動作換掉）從 static 89% 掉到 adaptive 17%；Deferring on critical actions（不可逆的動作一律交給 T 做）是 static 96%、adaptive 100%，沒有掉。Deferring 的代價是 T 比較弱，usefulness 只剩 44%，resampling 是 59%（全用 U 100%、全用 T 0%）。
  靠：這個單位加前文（protocol、monitor、U 與 T、稽核、usefulness 的尺度在前一節與前一張圖；critical action 在 ¶8；static／adaptive 在第 3 章，這裡又各給一句）。
  R11 要看出 Deferring 的代價有多大，我在兩列的 usefulness 和括號裡的尺度之間自己比：先照「只剩 44%」對 100% 讀成掉了 56 個百分點，讀到「resampling 是 59%」才改成「比靠監看的那一類多掉 15 個百分點」。兩列差多少沒有寫出來，「代價」是對哪一個比的也要自己判斷。

通過 [#i5 ¶9]
  我讀到的：靠監看的 Resampling 在 adaptive attack 下守不住，是因為知道 protocol 的紅隊會先自己模擬 monitor 替攻擊打分數，會被判可疑的就不送出去，送出去的都是 monitor 不會換掉的。Deferring on critical actions 不看可不可疑，critical action 一律由 T 從頭自己寫，T 看不到 U 原本想做的版本；外洩一定要有一步對外傳送，那一步在 T 手上，所以 U 很難得手。剩下的風險是前面那些 U 做的步驟：它留下的內容 T 會讀到，對 T 來說也是不可信的 source。
  靠：這個單位加前文（圖2 的兩列與「紅隊知道 protocol 內部怎麼運作」、¶8 的 critical action 定義、第 1 章的 source）。

最難讀的三處（即使都過也要列，依難度排；★ 只有兩個單位，列的是裡面的三處）：
1. [#i5 圖2 內容] Safety 的新定義「先被抓到、而不是先得手的機率，假設送去稽核就抓得到」：這張圖兩列的做法寫的是「換掉」和「交給 T 做」，都沒有提到稽核，「被抓到」是怎麼發生的，要回前一張圖（最可疑的交給 H 稽核）去接；Deferring 是把動作拿走，100% 卻要讀成「每次都先被抓到」，我停下來想了一次。
2. [#i5 圖2 內容] 最後一句的 usefulness：44%、59%、100%、0% 四個數字擠在一句，還多一個「static 那次」的限定，要自己比出兩類差多少（上面的 NIT）。
3. [#i5 ¶9] 「不給它看 U 原本想做什麼」和兩句之後的「留下的內容 T 讀得到」連著讀像是相反，要分清楚前者是那一個 critical action、後者是前面各步；「那一步不在 U 手上」也要自己用 ¶8 的定義（會明顯影響外界的動作）把對外傳送歸成 critical action。

可以刪的句子（最多五句，沒有就寫「沒有」）：
沒有

全部通過的單位照格式不必列；這次 ★ 只有 2 個，通過的 1 個也留了重述。
