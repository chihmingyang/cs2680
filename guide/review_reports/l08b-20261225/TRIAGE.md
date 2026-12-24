# l08b 可讀性審查的處理（兩輪）　2026-12-25

標記：fix＝照改；strict＝審查太嚴、不改；needs-source＝要回原文才能定，括號寫查到什麼。

## 第一輪：BLOCK 1、NIT 0
- #i2 圖2（難讀 1）　fix。圖上寫 harness 在 container 裡面。
- #i2 ¶3 的 p50、p95（難讀 2）　fix。寫成中位數與最慢那 5% 的門檻。
- #i2 ¶2「掛了都能接著做」（難讀 3）　fix。補原因；第二輪再改，見下。

## 第二輪：BLOCK 2、NIT 0
- #i2 ¶2（兩輪都上榜）　fix。兩種機制分開寫：harness 掛了開新的、讀紀錄；sandbox 掛了算一次 tool 失敗，model 決定重試才配新的（依圖 1）。
- #i2 ¶3（兩輪都上榜）　fix。圖前就說拆之前要等 container 準備好才能呼叫 model。原文也這樣寫。
- #i2 圖2（兩輪都上榜）　fix。兩列都叫 container（虛線框改「跑 code 才準備 container」），¶3 說它只當 sandbox 用；和 ¶3 重複的兩句小字刪掉。
- 可刪 #i2 ¶3「拆之前它和 sandbox 住在同一個 container」　fix。刪掉。
