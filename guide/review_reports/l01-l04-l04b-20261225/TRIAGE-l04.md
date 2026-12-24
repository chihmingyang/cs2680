# l04 第一輪 triage（2026-12-25，只審了第 2 章）

- BLOCK #i2 ¶1｜fix｜「歷史」寫成「對話歷史（前面每一圈的 tool call 和 tool 結果）」。
- BLOCK #i2 圖1 內容｜fix｜寫明 50 題各跑 5 次、完成率是做完的 run 佔幾成；三個差距（7.0、8.0、20.6 個百分點）標在長條上。
- BLOCK #i2 ¶2｜fix｜寫明 model 也固定，Qwen3.6 是在本機跑的開源 model；「完整的對話紀錄」全章改成「全部歷史」。
- BLOCK #i2 註 n-swebench ¶2｜fix＋needs-source｜54 改成「解出其中的 54 題」（fix）；Verified 檢查什麼、依什麼留，`guide/sources/l04.md` 沒有記，拿掉「逐題檢查後留下」，只寫「請人檢查過題目」（needs-source）。
- BLOCK #i2 圖2 說明｜fix｜「只看方向」改成：同一個 window 的兩條可以直接比，不同 window 只看差距有沒有縮小。
- BLOCK #i2 圖2 內容｜fix｜每一條長條直接標「全部歷史」或「改良 harness」，拿掉圖例；補 1.1 倍；aria-label 逐條寫誰解出幾題。
- BLOCK #i2 圖3 內容｜fix｜刪掉「放回目標」（那是第 5 章 drift 的修法），改成「刪掉過期的，只留最新狀態」，和第 5 章 clash 那一列一致。
- BLOCK #i2 ¶9｜fix｜刪掉「會把它變成方法」；寫明兩種比法都用同一組題目。
- NIT #i2 ¶1｜fix｜harness 第一次出現補半句並標第 1 章。
- NIT #i2 註 n-swebench ¶3｜fix｜ablation 接回長條圖的 SWE-agent（18.0% 掉到 11.0%）。
- NIT #i2 圖2 內容｜fix｜標題加「同一組題目裡」，Pro 標「要先讀很多內容」，看得出兩組不能互比。
- NIT #i2 ¶9｜fix｜「反過來推」換成直接說前提：這一章的三個實驗只換 harness，結果就可能差很多。
- 最難讀 1 #i2 圖2 內容｜fix｜見上面圖2 的 BLOCK 和 NIT。
- 最難讀 2 #i2 圖3 內容｜fix｜見上面圖3 的 BLOCK。
- 最難讀 3 #i2 註 n-swebench ¶2｜fix｜見上面。
- 可以刪 #i2 圖3 說明「要查或改 tool 時…」｜刪。
- 可以刪 #i2 圖2 內容「Window 小時差距大…」｜刪。
- 可以刪 #i2 ¶9「Agent Benchmarks 會把它變成方法。」｜刪。

## 第二輪

- BLOCK #i2 ¶1｜fix｜先說每個實驗改了什麼，名字放括號；拿掉 agent-computer interface，連結改掛在「專為 model 寫的…指令」上。
- BLOCK #i2 圖1 內容｜fix｜拿掉「做完的 run 佔幾成」，改寫「引用過時的值、提早結束，都算沒完成」（來源 Table 5）；標題改成「成功的比例就變高」，兩組都適用。
- BLOCK #i2 ¶2｜fix｜Verified、Pro 與兩個題數留給圖2，Qwen3.6 移到 ¶5；這一段的新名字只剩 Lewis 和當場解釋的停滯。
- BLOCK #i2 圖2 說明｜fix｜拿掉「不同批次不能比題數」：來源只說不是同一批，沒說差在哪，這條但書留在 guide/sources/l04.md；題庫同一句一起刪。
- 最難讀 1 #i2 ¶2、2 #i2 圖2 說明、3 #i2 圖1 內容｜fix｜見上面三條。
- 可以刪 #i2 ¶2「圖在下面〈Harness 改良的效果〉。」｜刪。
- 可以刪 #i2 圖2 內容「全部歷史那一組，放不下 window 就停。」｜刪（圖和 aria-label 都刪）。
