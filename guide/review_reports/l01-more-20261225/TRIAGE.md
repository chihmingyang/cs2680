# l01-more 第一輪 triage（2026-12-25）

段落編號照審查報告（改之前）。改完之後：#i7 ¶11 拆成 ¶11、¶12；#i9 ¶8（電力）與 ¶14 刪掉，¶9–¶13 變成 ¶8–¶12。題庫的 `at` 已跟著改。

## BLOCK（28）
- #i7 圖1 內容｜fix｜權重與 KV cache 的解釋搬到 ¶1（圖之前），圖上寫明 16 GB 是 8B model 的 weights。
- #i7 ¶8｜fix｜小標後補一句過渡（輸入長 prefill 重、輸出長 decode 久），再說 cache 指 prefix cache、什麼叫命中，連回主頁第 4 章。
- #i7 表1 列3 最吃緊｜fix｜寫出 prefill 和 TTFT 的關係：輸入太長，TTFT 就卡在 prefill。
- #i7 表1 列4 長什麼樣｜fix｜「一條鏈」改成「做一件事要連續呼叫 model 很多次，每次都重送前面的全部」。
- #i7 表1 列4 最吃緊｜fix｜「prefill 暴增」改成「每次都要重做整段 prefill」；原因由 ¶8 先講。
- #i7 ¶9｜fix｜補機制：每一圈重送前面的整段，只在尾巴加新內容；「cache」寫明是上一圈的 KV cache。
- #i7 ¶10｜needs-source｜7.4 倍和哪個系統比，來源檔沒記；拿掉數字，改成「比放在一起時多好幾倍」。補來源後可以放回。
- #i7 ¶11｜fix｜見最難讀 1。
- #i8 ¶1｜fix｜寫明權重所有請求共用、KV cache 每個 session 一份；attention、key、value 各半句，連到主頁的註。
- #i8 圖2 內容｜fix｜兩條的單位都改成「一個請求」；#i7 ¶1 先說一個請求就是呼叫一次 model。
- #i8 ¶4｜fix｜補業界的名字 KV cache offloading。
- #i8 ¶5｜fix｜見最難讀 2；Mooncake 門檻那一句刪掉（只說「同一個量級」，幫不上結論），題庫的 k27.7 跟著刪。
- #i8 ¶7｜fix｜解釋 turn，並在圖之前說出兩種閒置：turn 裡等 tool、兩個 turn 之間等人。
- #i8 ¶8｜fix｜刪掉「影子」那一句。
- #i8 ¶9｜fix｜補 TTL；「下一步」改成「下一次呼叫 model」。
- #i8 圖5 說明｜fix｜補 TraceLab 是什麼、數字是作者推算的。
- #i8 ¶13｜fix｜拿掉 SGLang、FAST 2025 與年份；100 Gbps 換成 12.5 GB/s，和前面的 8 GB/s 直接對照。
- #i9 ¶2｜fix｜logit 與 temperature 的解釋從 ¶3 搬到這裡。
- #i9 圖1 說明｜fix｜見最難讀 3。
- #i9 註 t2 ¶3｜fix｜刪掉 autotuning 那一句，它和正文的「依 batch size 選 kernel」是同一個來源。
- #i9 ¶4｜fix｜補 harness 是什麼，並用 eval 這個名字。
- #i9 ¶5｜fix｜「這個想法」改成「同一題跑多次」；補換掉一個 tool call 之後，後面每一圈都接著不同的結果往下做。
- #i9 ¶6｜fix｜小標改成「每 MTBF ÷ GPU 數壞一張」。
- #i9 ¶7｜fix｜「實測也對得上」改成「在同一個量級」，補「近六成和 GPU 有關」（來源檔的 58.7%）。
- #i9 ¶9｜fix｜40 步與一天 10 萬個 run 列進假設，並說一步是什麼。
- #i9 ¶10｜fix｜假設與表2 都改稱 tool 出錯；33% 與 0.008% 寫在「四千倍」旁邊。
- #i9 ¶13｜fix｜補原因：失敗的訊息留在 context 裡，下一次呼叫 model 要送的更多、更貴。
- #i9 ¶14｜fix｜整段刪掉；checkpoint 的連結併進「每一步存 checkpoint」那一條。

## 最難讀的三處
1. #i7 ¶11｜agent 的判斷拆成自己一段，先說看什麼、為什麼；「每一步、重讀」改成「呼叫一次 model、上一圈送過的」。
2. #i8 ¶5｜改成先問「存到別處還是丟掉」；¶7 補一句，說這裡比的是搬出去還是留在 GPU 上。
3. #i9 圖1 說明｜圖說用圖上的標籤講：4,096 個數字加成 token A 的 logit，切法 1 先分組加、切法 2 一次加完（對過 git 歷史裡的 fp_order.py）。

## 可以刪的句子
- #i8 ¶8「這是第 3 章的人的時間……影子。」｜刪。
- #i8 ¶6「五種用法和通訊零件收在下面的註。」｜刪。
- #i9 ¶9「上面是整個叢集的視角。」｜刪。
- #i9 ¶14「每一步的錯誤率怎麼沿著鏈相乘……」｜刪。

## NIT（6，都改了）
- #i7 ¶5｜補「每個 token 128 KiB」。
- #i7 ¶6｜寫明 1.6 TB/s 是假設的 GPU，換成 H100 比例不變。
- #i7 圖3 說明｜寫明深紅也是 KV cache，標的是 batch 32 已經比 weights 大。
- #i8 ¶3｜補每個 session 13.1 GB。
- #i8 ¶6｜接回上圖的 NVLink 和網路。
- #i9 ¶8｜整段電力刪掉：不屬於這章的兩條假設，主場在 Kernel Optimization〈電力〉；題庫的 k34.9 跟著刪。800 W 與 6,000 W 記在 `guide/sources/l01.md`。

## 第二輪（2026-12-25，18 BLOCK、3 NIT）

段落編號照第二輪報告（改之前）。改完之後：#i7 ¶1 拆成 ¶1、¶2，後面各加 1；#i8 ¶1 拆成 ¶1、¶2，¶6 刪掉，¶13 拆成 ¶13、¶14；#i9 ¶2 拆成 ¶2、¶3，¶4 拆成 ¶5、¶6，後面各加 2。題庫的 `at` 已跟著改，逐條對過。

### BLOCK（18）
- #i7 ¶1｜fix｜拆成兩段：先講一個請求的兩個階段（帶 token），再講記憶體裡的兩樣東西。
- #i7 圖1 內容｜fix｜context 在圖之前說清楚：輸入加上已經生成的輸出。
- #i7 ¶8｜fix｜小標不再列 reasoning、RAG、agent；cache 的說明移到表後面，用法各在表的「長什麼樣」說。
- #i7 表1 列4｜fix｜改成例子（model 要求跑測試，結果接在後面，再送回 model），用詞統一成「輸入」。
- #i7 ¶9｜fix｜重寫：只有尾巴的 tool 結果是新的，前面不必重算，這叫 cache 命中。刪掉「反直覺」那一句。
- #i7 ¶11｜fix｜重寫，見最難讀 3。
- #i7 ¶12｜fix｜說明 Claude Code 是 coding agent、數字來自哪一份紀錄，補「約 150 倍」，命中與沒命中兩種結論分開講。
- #i8 ¶1｜fix｜拆成兩段：session 與請求的關係一段，attention、key、value 一段。
- #i8 圖2 內容｜fix｜Copilot 標成 coding agent；「context window 上限」改成「常見 model 的 context 上限」。
- #i8 ¶8｜fix｜inference 改成「請求」，圖4 的圖例與框裡的字一起改。
- #i8 圖5 說明｜fix｜拿掉 Codex，接回第 7 章已經介紹過的 TraceLab。
- #i8 ¶13｜fix｜重寫，見最難讀 1。
- #i9 ¶2｜fix｜重寫，見最難讀 2。
- #i9 註 t2 ¶3｜fix｜刪掉 subnormal；fused multiply-add 補上什麼時候會換（編譯出來的 kernel 決定）。
- #i9 ¶4｜fix｜拆成兩段，用 bug 描述轉 JSON 的例子講 harness、record/replay、eval；小標拿掉 record/replay。
- #i9 ¶5｜fix｜先講為什麼 agent 更需要跑多次，再講 pass^k；連結改成 Agent Benchmarks〈pass@k 與 pass^k〉。
- #i9 ¶8｜fix｜「步」統一成「圈」（題庫的 k35、x7 一起改）；小標拿掉「冪等」。
- #i9 ¶9｜fix｜先說一個 run 就是第 8 章的一個 turn，9% 才能和 0.008% 直接比。

### 最難讀的三處
1. #i8 ¶13｜拆成兩段。先用 turn 結束後的搬法說這一層是什麼，再只留 Mooncake 一個例子，寫明 KV cache 放在別台機器、經網路搬，所以網路慢就變差。刪掉 LMCache、vLLM、15 倍、12.5 GB/s 與 8 GB/s。
2. #i9 ¶2｜拆成兩段：temperature 與 logit 一段；加總順序、kernel、batch size、伺服器負載一段。補上缺的兩步（logit 是幾千個數字加起來的；batch size 看伺服器忙不忙）。
3. #i7 ¶11｜拿掉「需要的資源不同時」與「model 小」，改成先講換到什麼、付出什麼，再推出不拆的條件。

### 可以刪的句子
- #i9 ¶8「本文的判斷是，tool 和 API 的失敗……」｜刪。
- #i9 ¶3「所以 temperature 0 只固定了選法……」｜刪。
- #i7 ¶10「Prefill 和 decode 放在同一張 GPU 上會互相干擾。」｜刪。
- #i7 ¶9「Agent 這一列有點反直覺……」｜刪。

### NIT（3，都改了）
- #i8 ¶5｜寫出約 1 秒對 1.6 秒，刪掉換算成頻寬的那一句。
- #i8 ¶6｜整段刪掉，註 t5 的標題自己說得清楚。
- #i9 ¶7｜換算成 GPU 約每 5 小時出一次問題，和表上的 3 小時比同一件事。

### DistServe 的 7.4 倍
維持「多好幾倍」。`guide/sources/l12.md` 第 12 行有 per-GPU goodput 的定義和 7.4 倍，但沒有寫和哪個系統比。
