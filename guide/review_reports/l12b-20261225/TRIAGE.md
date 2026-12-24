# l12b 第一輪 triage（2026-12-25）
- B1 #i2 ¶7｜修｜寫出兩趟各送什麼、每趟送 3 段，3/4 由此來。首句「要送出的比 M 多」照建議刪。
- B2 #i5 ¶8｜修｜79 µs 改和一張 GPU 讀 weights 的 29 ms 比。5.0 ms 不再說「很快」。「問題在第二項」這裡還沒有依據，刪掉，留給 ¶10 到 ¶13。252 MB 拿掉（是 3.9 MB × 64）。
- B3 #i5 ¶12｜修｜寫出 53.9 ms、六成、32 ms、剩下不到 22 ms、對 45.1 ms；硬體的線移到用到它的同一段（¶13）。
- N1 #i6 ¶10｜修｜改成直接寫 TP4 和 TP4 × PP2。
- 可刪 #i3 ¶8｜刪「一層一層走完」，換成半句過渡。
- 主 session 2 #i5 ¶12｜原文錯，已改｜A100 的 PCIe Gen4 x16 每方向 31.5 GB/s，比 InfiniBand 的 50 GB/s 慢。重算 3.93 MB ÷ 31.5 GB/s ≈ 0.12 ms，是 32 ms 的 0.4%，結論不變。來源記在 guide/sources/l12.md（l12b 沒有自己的來源檔）。
- 主 session 3｜390px 四張都看過，沒有要改的。

# 第二輪 triage（2026-12-25，最後一輪；分類依 REVIEW_READABILITY）
第一輪各條都是 fix，沒有 strict、沒有 needs-source。

- B1 #i5 ¶8（兩輪都在最難讀）｜fix｜「request 數 × 線路」做成表，單位統一成 ms，加一欄同一步讀 weights 的下限 7.3 ms（29 ÷ 4）當基準。正文只留結論：1 個 request 可以忽略，64 個走 InfiniBand 是讀 weights 的七成。
- B2 #i5 ¶12（第一輪最難讀第 1）｜fix｜拆成表：合計、通訊、通訊以外（主要是讀 weights）。「運算」這個說法拿掉。
- B3 #i5 ¶14（最難讀第 1）｜fix（刪段）｜論文只說 communication and synchronization overhead，沒有把變慢歸因於 PCIe，所以不寫 PCIe 是或不是原因。2 張也沒有變快，圖上看得到。
- N1 #i5 ¶12｜fix｜寫出省下 23 ms 以上、通訊多花 32 ms 以上。
- 難讀 3 #i5 ¶13｜fix｜先說 32 ms 幾乎不是在傳資料，PCIe 只當「最慢的線」算上限；拿掉「第一項／第二項」與 GPU 的接法，標明是本文推論。
- 可刪 #i6 ¶10 首句｜刪。
- strict：無。needs-source：無。
