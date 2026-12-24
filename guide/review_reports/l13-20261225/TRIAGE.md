# l13 triage（兩輪，2026-12-25）
## 第一輪
- B1 #i5 圖1 說明｜fix｜刪掉 Medusa 那半句。
- B2 #i7 ¶12｜fix（刪段）｜結論移到圖 4 標題「Context 到幾萬個 token，三種 batch 才都明顯賺」；agent 的 context 長度前面沒寫過，不再拿來推。
- N1 #i7 ¶11｜fix｜改成直接問「大 batch 配長 context，要多長才划算」。
- N2 #i7 圖4 內容｜fix｜1 倍的基準線改實線，虛線只剩 batch 32。
- 難讀 1、2｜fix｜同 B2、B1。
- 難讀 3 #i5 ¶16｜第一輪沒動，第二輪修（見 R2-B1）。
- 可刪 #i7 ¶12 第一句｜fix｜整段刪掉。
## 第二輪
- R2-B1 #i5 ¶16（兩輪都上榜）｜fix｜刪「它幾乎不會幫倒忙」；補上比對到卻猜錯時，draft 佔 verify 的位置、尖峰時多花時間；一段拆成三段。
- R2-N1 #i7 圖4 內容｜fix｜兩個數字都沒有錯。圖說補一句：drafter 是 target 自己，4K 時猜 2 個比驗一次還久；7.2 是估算，用便宜的小 model。依據：MagicDec 附錄 Table 3，S = 4000、B = 64 時 draft 16.48、verify 13.55。
- 難讀 3 #i5 圖1 說明（兩輪都上榜）｜fix｜「一步一步往下猜的 draft head」改成「示意：一步猜一個 token」，不再暗示有另一種。
- 可刪｜沒有。
