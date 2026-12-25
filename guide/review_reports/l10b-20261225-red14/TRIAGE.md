# l10b 改 red_missing 1.4 之後的審查（2026-12-25，checklist v19）

範圍：第 1 章。

改的句子：1.4｜「矩陣乘法這類要重複用資料的 kernel 改用 tile language 寫，省下的才是自己管 shared memory 和同步的工」。紅字從「改用」起（整句 34 個單位，超過 30）。

## 第一輪：BLOCK 6、NIT 3
- #i1 ¶8（1.4，最難讀 1）｜部分 fix｜code 的註解寫明 `BLOCK` 是 tile 的大小、不是 thread block。coalescing 沒刪：題庫兩條靠「coalescing 交給 compiler」，括號已指到第 2 章。兩種「同步」：這一段自己有括號定義，strict。
- #i1 ¶3｜fix｜「同步的呼叫」補「（會等 kernel 做完的那種呼叫）」。
- #i1 ¶7｜strict｜今天整頁重審已補過這一段；「這時」指前面兩種情況。
- #i1 圖6 內容｜strict｜和 `l10b-20261225-full/TRIAGE.md` 同一條：layout、warp 分工在圖後第一句解釋。
- #i1 n-l10 表1 列8（最難讀 2）｜strict｜前情的一列，是 GPU Basics 的摘要，各詞在那一堂解釋。
- #i1 n-sass ¶2｜沒修，留著｜為什麼 JIT 用不到新指令，頁面沒有寫，不憑知識補。
- 最難讀 3（n-l10 表1 列7 的 206）｜沒修：前情摘要，算法在 GPU Basics。

## 第二輪：BLOCK 4（都沒修）
- #i1 ¶3｜strict｜「發指令的時間」審查者自己說最輕；題庫多處用同一句。
- #i1 ¶8｜strict，同上（coalescing）。
- #i1 圖6 內容｜strict，同上。
- #i1 n-sass ¶2｜留著，同上。
- 表1 列8、¶7、code3 通過。

紅字：範圍縮到 30 個單位以內，字沒動。題庫：沒有改（k 的 point 已經寫「tile language 真正省下 shared memory 和同步的…」）。`verify.sh l10b` 的 FAIL 只有 `check_diagrams`，和改之前一樣。
