# l08b 修正紀錄（2026-12-25）

16 條全改（多半改得比建議短），另外照主線改了互動頁的返回連結。互動頁是 `docs/l08-exec.html`，定位寫 `#exec N`（編號見 `notes/fact/out/l08b-1.tsv`）。

| 定位 | 改／不改 | 改成什麼 | 覆核看了哪裡 |
|---|---|---|---|
| #i2 ¶3 小標、圖2 說明、¶4 | 改 | 小標「反而變快，因為不必先等 container」（側欄、k8 節名同步）；圖說寫明畫的是 2026-04 的做法，圖上的字不動；¶4 寫兩種配法，Managed Agents 現在是一建立 session 就在背景配。k8.2、k8.3、k8b、x3 同步 | anthropic.com/engineering/managed-agents、managed-agents/sessions、environments |
| #i2 ¶4（能快多少） | 改 | 刪「有多少 session 用不到 sandbox」。影響的是開幾個 container 這件事不寫進正文 | 同上 |
| #i2 標題、¶1 | 改（中） | 照主線只補一句：客戶要接自己的內網時也很難接。標題、三個問題、圖、#i3 表1 不動 | 同上（文章的第二個問題） |
| #i3 ¶2、#exec 43 | 改 | 段尾補「怕 model 寫的程式刪錯檔，在本機開 container 跑就好，不必做成服務」；互動頁第 6 題的選項與解說、k10e 同步 | 頁面自己的互動頁第 4 層〈刪檔〉 |
| #i1 ¶8 | 改 | 照主線不排名：「適合常要換元件、但還不必共用的時候」。k4.4、k4d 同步 | 表2（換元件、共用）；找不到統計 |
| #i4 註 n-harness 表1 列7、#i4 表1 列8 | 改 | 「提早 compaction：context window 用到 50%…（window 不到 512K 時是 75%）」，刪「八個裡最早」。和〈Cost & Prefix Cache〉現在的寫法一致 | hermes-agent context-compression-and-caching.md、model-config |
| #i4 註 n-harness 表1 列6 | 改 | fence 是加標記；sentinel 是佔位字串，送出前才換回真值；27 種改「三十多種」 | docs.openclaw.ai 的 runtime-model、prompt-injection、channels |
| #i4 註 n-harness 表1 列5 | 改 | 補「2026-12 起不是預設，要自己選」；sloppy 的名字只寫進來源 | oh-my-pi docs/tools/edit.md、CHANGELOG 19.5.0 |
| #i4 註 n-harness 表1 列3 | 改 | 改成 V2 的比對順序，V1 的九種留半句 | opencode v2.6.7、v1.19.6 的 edit.ts |
| #exec 7、11、16 | 改 | 第 1 層改「用跑 agent 的那個使用者的權限跑」；第 3 層刪 subprocess 註解；無限迴圈補「開 subprocess 並設 timeout 就停得下來」 | docs.python.org subprocess；本機實跑 |
| #exec 12 | 改 | 補建 image 的指令，docker run 加 `-v /data:/data:ro`、換成裝好 pandas 的 image；說明補一句為什麼要 -v | docs.docker.com 的 run、build context、bind mounts、none；hub.docker.com/_/python |
| #exec 17 | 改 | 改成每圈 100 MB 的迴圈 | kernel.org overcommit-accounting；本機跑 6 圈看常駐記憶體 |
| #exec 36 | 改 | 「Pod 沒了（例如 node 掛掉），要不要補一個新的，由 control plane 決定」 | kubernetes.io pod-lifecycle |
| #exec 8 | 改（中） | 「tool 的風險」改「tool 能做哪些事」；段尾補寄信、付款這類執行前要再檢查一次參數 | 本站 Agent Safety 的圖（對外傳送、有副作用的動作） |
| #exec 22 | 改（中） | 補「這裡假設直接刪掉；E2B、Daytona 也可以只停下來，檔案留著」；#exec 25、41 不動，前提已經寫明 | e2b.dev persistence、daytona.io sandboxes |
| #exec 26、32 | 改（中） | 加「只要 process 還活著」；表格改「Process 還在，就知道成功或失敗」 | hermes-agent turn_tool_round.py |
| #exec 1（主線） | 改 | 「L8b 第 1 章」改「Harness Architecture〈Harness 架構〉」，頁尾的連結一樣。390px 寬放不下，手機只顯示〈Harness 架構〉（頁內 CSS 一行） | 截圖 |

實跑：subprocess 的 pid 與 timeout、記憶體迴圈（6 圈）跑過。**docker 指令沒有實跑**，這台 Mac 沒有 docker；逐個旗標對過官方文件，並用假的 docker 函式確認 shell 解析出來的參數和 Dockerfile。

截圖看過：圖2、第 2 章、第 4 章的兩張表、互動頁第 1、3、4、5、6、7 層（亮、暗、390px 各看一部分）。

不改、記下來：Pi「42 家」供應商現在數是四十多個，查的人沒有報，算法也不只一種，沒動。〈回到開頭〉的「函式呼叫就夠了」不動，隔離那一句只放第 3 章。

## 改到的單位

#i1 ¶8
#i2 ¶1
#i2 ¶3
#i2 圖2 說明
#i2 ¶4
#i3 ¶2
#i4 表1 列8 ‹對應›
#i4 註 n-harness 表1 列3 ‹獨特的設計›
#i4 註 n-harness 表1 列5 ‹獨特的設計›
#i4 註 n-harness 表1 列6 ‹獨特的設計›
#i4 註 n-harness 表1 列7 ‹獨特的設計›
互動頁 docs/l08-exec.html（review_pack 沒有編號，要直接讀頁面）：第 1 層最後一段、第 2 層第一段、第 3 層 Modular 第 3 步、第 4 層無限迴圈的 Monolithic 與吃光記憶體的程式碼、第 5 層第一段、第 6 層第一段、表格第 3 列、Kubernetes 那一段、第 7 層第 6 題

## 改了題意的題

- k8b：題幹不動，正確選項的理由從「sandbox 改成要用時才配」改成「省的是呼叫 model 前的等待」，解說與 key 跟著改。
- k10e：第三個選項「把 sandbox 拆出去」改「把 sandbox 做成獨立的服務」（本機開 container 不算），解說改寫。
- x3：key 第 2 條的理由改成不必等 container。
- k4d：選項不動，只改解說與 key。
- 互動頁第 7 層第 6 題：正確選項改成「在本機的 container 裡執行、加上 timeout」。

## 別頁也要改

沒有（〈Cost & Prefix Cache〉的 Hermes 門檻已經改好，兩頁一致）。

## 要主線決定

沒有。
