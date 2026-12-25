# l12b 修正紀錄（2026-12-25）

兩份共 20 條（l12b-1 十一條、l12b-2 九條，其中 EP 通訊量、decode context parallel 兩份重複），加同一條失效連結：全部改，都比建議短。立體圖（delta3d-1）屬於這一頁的 4 個單位都是 OK，沒有要改的。每條重開原始來源，算例用 python 重算（`<scratchpad>/l12b/calc.py`）。

| 定位 | 改／不改 | 改成什麼（或為什麼不改） | 覆核看了哪裡 |
|---|---|---|---|
| #i4 ¶8、表1 列2；#i5 ¶2 小標與側欄、表1 列4、¶12；#i7 ¶3、表3 列3（EP 漏 ÷G；兩份都有） | 改 | 照主線先重算（見下）。k 維持 2（和 #i4 圖1、¶9 的例子一致），量改約 1 MB：TP 的四分之一、PP 的 60 倍；小標「TP 是 PP 的 240 倍、EP 的 4 倍」；¶8 補一句為什麼會分攤。沒採 l12b-1 的 k = 8（數字不用動，但會讓人記成 EP 和 TP 一樣貴） | 重算與模擬；DeepSeek-V3 config.json |
| #i3 ¶3、#i2 ¶5、#s-ideas lede、#i5 表1 欄名、#i7 標題、¶2、表2（send/recv） | 改 | 五種 collective；send/recv 只有兩張參與，不算 | docs.nvidia.com NCCL collectives、p2p |
| #i4 ¶14、#i5 ¶5、#i7 表1 列5 ‹代價›（decode 也有 context parallelism；兩份都有） | 改 | 「這種切法只用在 prefill」；decode 切的是存著的 K、V，換到放得下更多。不寫「decode 不會變快」：最新版文件說 context 長時會變快 | docs.vllm.ai v0.34.0 與 latest 的 context_parallel_deployment |
| #tldr ¶1 | 改 | 「所以不壓縮 weights 的話，這個 model 一定要…」 | 重算（FP8 70.6 GB） |
| #i4 ¶10 | 改 | 每個數字 1 byte、約 671 GB、將近 5 倍 | DeepSeek-V3 README |
| #i3 ¶5、¶6、#i7 表3 列5（bubble） | 改 | 式子限定在「從頭開始、做完就停」；serving 剩的 bubble 來自各批時間不一樣長 | arxiv 1811.06965v5、2403.02310v3 §3.3 |
| #i2 ¶9 | 改 | 加一個例外：K、V 的 head 比 GPU 少時會存到重複的一份（不舉 model 名） | vLLM context_parallel_deployment |
| 全頁 Llama 3 70B | 改 | 照主線改 Llama 3.1 70B，14 處，數字不動 | Meta MODEL_CARD；Llama 3.1 70B config（鏡像） |
| #i1 ¶5 | 改（中） | 段尾加一句：不加 GPU 的做法，連到 Speculative Decoding | 本站〈Speculative Decoding〉 |
| #i1 ¶11 | 改（中） | 主句改「每個 token 的時間下限不變」；replica 多了，少掉的只是互相拖慢的時間 | 重算（16.3 ms 對 11.8 ms） |
| #i2 註 n-colrow ¶1 | 改（中） | 補「它其實有兩個 up」，切法一樣、不多通訊；圖1 不動 | 本站〈LLM Inference Basics〉；重算 80% |
| #i6 ¶5（2 張比 4 張快） | 改 | 不再拿一成當理由；改成要自己量，並寫明那份量測的 4 張有一段走 PCIe，不能照搬 | arxiv 2512.01644v1 §3.2、Table 4 |
| #i5 ¶14 小標與側欄、圖3 標題與說明、¶19、#i6 ¶9、〈回到開頭〉第 3 點 | 改 | 小標「沒有照張數變快，有一份量測還變慢」；圖標題限定「這份量測裡」；¶19 寫看 GPU 之間的通訊夠不夠快，補一份方向相反的量測。「不要預設」的主張沒翻 | 同上；databricks.com（2023-10） |
| #i5 ¶15、¶16（六成的分母） | 改（中） | 寫明是假設整個 token 的時間也照這個比例；表5 不動，前提已在上一句 | arxiv 2512.01644v1 §6.1.2 |
| #i5 ¶6、#i6 ¶2、圖1、前情表 列8（一台對 NVLink 網域） | 改 | 照主線在第一次出現時講清楚（一櫃也算一台）；第二問改「放得進一台有 NVLink 的 server？」；標題、¶12、#i7 表1 列2 照用 | gb200-nvl72 產品頁；vLLM parallelism_scaling |
| #i5 ¶18 | 改（中） | 補切成 4 張時整個 request 比 2 張慢（4 張的 prefill 秒數論文沒給，不寫） | arxiv 2512.01644v1 Table 4、§6.1.2 |
| #i7 表1 列5 ‹GPU 之間的線› | 改（中） | 換成 Ring Attention 的 6K、150K，寫明是 A100 與較舊的 InfiniBand | ar5iv 2310.01889 Table 2 |
| #i6 code1 | 改（中） | 註解改「先把兩台組成一個 Ray cluster，再到其中一台下這一行」，移到指令上面（原位置會被截掉） | vLLM parallelism_scaling |
| 頁尾 Quantum-2 連結 | 改 | 換成 /networking/quantum2/（開過，200） | nvidia.com |

**EP 的算式**（口徑：一步很多個 token，平均每個 token、送最多的那張 GPU 送多少；M = 16,384 bytes，G = 4，80 層）
- TP：每張都替每個 token 送，2 × 2 × 3/4 × M × 80 = 3,932,160 bytes。
- PP：每個 stage 交界送 M = 16,384 bytes（最後一個 stage 不送）。
- EP：一個 token 只住在一張，dispatch 與 combine 整群各送 3/4 × k × M，token 平均分在 4 張：2 × 3/4 × k × M ÷ 4 × 80 = 983,040 bytes（k = 2）。
- EP ÷ TP = k ÷ 2G：k = 8、G = 4 才一樣多。模擬 4,000 個 token：k = 2 是 0.98 MB，k = 8 是 3.93 MB。
- 整群合計也算過，次序不變：TP 15.7 MB、EP 3.9 MB、PP 49 KB。原本的 3.9 MB 是 4 張合計，不是每張。

截圖看過：#i1 圖1、#i5 圖3、#i6 圖1（亮色），#i4 表1、#i7 三張表、code1；390px 寬沒有超出。vLLM 指令沒有實際跑過（頁面有寫）。

舊紀錄被推翻的，照指示只在 `guide/sources/l12.md` 最後面寫更正，沒有動舊行：第 120 行（KV head 找不到來源）、第 129 行與〈本文自己算的〉EP 那一條（3.9 MB）、第 96 行（Ring Attention 只讀摘要）、第 100 行（NDR 連結）。

## 改到的單位

#tldr ¶1
#i1 註 n-prev 表1 列8 ‹一句話›
#i1 ¶5
#i1 ¶11
#i2 註 n-colrow ¶1
#i2 ¶5
#i2 ¶9
#i3 ¶3
#i3 ¶5
#i3 ¶6
#i4 ¶8
#i4 表1 列2 ‹每個 token、 / 每次每張 GPU 送出›
#i4 表1 列2 ‹80 層合計›
#i4 ¶10
#i4 ¶14
#i5 ¶2
#i5 表1 列4 ‹每個 token、 / 每張 GPU 送出›
#i5 ¶5
#i5 ¶6
#i5 ¶12
#i5 ¶14
#i5 圖3 說明
#i5 圖3 內容
#i5 ¶15
#i5 ¶16
#i5 ¶18
#i5 ¶19
#i6 ¶2
#i6 圖1 內容
#i6 ¶5
#i6 ¶9
#i6 code1 內容
#i7 標題
#i7 表1 列5 ‹代價›
#i7 表1 列5 ‹GPU 之間的線›
#i7 ¶2
#i7 ¶3
#i7 表2 列1 ‹做什麼›
#i7 表3 列3 ‹要算什麼›
#i7 表3 列3 ‹式子›
#i7 表3 列3 ‹代一組數字›
#i7 表3 列5 ‹要算什麼›
#i7 表3 列5 ‹式子›
#i7 表3 列5 ‹代一組數字›
#s-ideas lede（文字包沒有編號）
〈回到開頭〉第 3 點（文字包沒有編號）
頁尾來源（換 1 個連結、加 2 個）

只換名字（Llama 3 → 3.1）或只改欄名、其他沒動的：#i1 ¶1；#i1 註 n-prev ¶1；#i1 註 n-prev 表1 列2 ‹一句話›；#i1 註 n-prev 表1 列4 ‹一句話›；#i1 ¶2；#i1 表1 列1 ‹Llama 3.1 70B、一張 H200›；#i2 ¶6；#i2 表1 列1 ‹Llama 3.1 70B、4 張 GPU、 / 一步只有一個 token›；#i2 表1 列2 ‹Llama 3.1 70B、4 張 GPU、 / 一步只有一個 token›；#i2 表1 列3 ‹Llama 3.1 70B、4 張 GPU、 / 一步只有一個 token›；#i2 表1 列4 ‹Llama 3.1 70B、4 張 GPU、 / 一步只有一個 token›；#i4 表1 列1 ‹切法›；#i4 表1 列1 ‹每層幾次›；#i4 表1 列1 ‹每個 token、 / 每次每張 GPU 送出›；#i4 表1 列1 ‹80 層合計›；#i7 ¶5；#i5 表1、#i7 表2 的欄名。

## 改了題意的題

沒有（這一頁沒有題庫）。

## 別頁也要改

- `docs/dag.json` 的 `comm-vs-links`：name 寫 TP 和 EP 都送約 240 倍，改成 TP 約 240 倍、EP 約 60 倍（一個 token 用 2 個 expert 時）；why 最後一句「splitting a model that already fits on one GPU makes it slower」改成 one measurement found it slower。`l12b#i7` 的 why 寫 six collectives，改 five。#i7 的章名改了，要重跑 dag.py（dag.html 的 title 還是舊章名）。
- `docs/l15.html`、`docs/l14.html`、`docs/l10b.html`、`docs/l00.html` 還有「Llama 3 70B」（各自的工作單已寫）。

## 要主線決定

- 沒有非決定不可的。可以考慮：#i6 ¶9 加 Meta 的跨機量測（405B，一台 8 張加到兩台 16 張只快 15%，四台反而慢），比現在的理由直接；這次只寫進來源紀錄。

## 第一輪審查後

6 個 BLOCK、2 個 NIT 都改了。段落、列、圖、`<strong>` 的數量沒變。

| 單位 | 怎麼改 |
|---|---|
| #i2 ¶9 | 例外改成「讓好幾個 head 共用一組 K、V 的 model：組數比 GPU 還少時不夠分」，不再用沒解釋的「K、V 的 head」 |
| #i4 ¶9 | 只有 EP 才有的是負載不均，寫在這裡：把矩陣平均切開的 TP 沒有這個問題 |
| #i4 ¶10 | 拿掉「第二件是 EP 才有的」。改成推得出來的理由：一個 token 只用幾個 expert，一張 GPU 上的 token 分到每個 expert 只剩幾個，所以要把各張的 token 集中 |
| #i5 ¶18 | 寫明 4 張的 prefill 比 1 張快、比 2 張慢，六成是 prefill 時間裡的通訊。來源是 Fig. 12(b) 的長條（1,243、664、767 ms）與 Fig. 13(b) |
| #i6 ¶5 | 指明兩份量測方向相反：Wang 等張數少的快，Databricks 張數多的快 |
| #i7 ¶3 | M 只留一個定義：一步裡所有 token 的 vector 合起來的大小。特例與極限都刪掉 |
| #i7 ¶5 | 不再重複定義 M，只寫代入的條件 |
| #i7 表2 列1 ‹通訊量› | 「PP 送 M；ring 送的是一段 K、V」（ring 傳的不是 vector，不能寫 M） |
| #i7 表2 列6 ‹通訊量› | 0.75 M 改成 0.375 M（2 個 expert、4 張分攤），和 #i4 表1、表3 列3 同一個口徑 |
| #i2 ¶5（NIT） | 「TP 用的是這一種」改成「TP 每一層用的是這一種」，和表2 的 broadcast 不衝突 |
| #i6 code1 內容（NIT） | 註解補「Ray（跨機器跑程式的框架）」 |
| #i5 ¶6 | 照審查的建議刪掉括號裡兩種例外機型 |
| #i5 表2 列1 ‹連接什麼› | 接住從 ¶6 移來的「有的機型是一整櫃」 |
| #i7 表1 列5 ‹GPU 之間的線› | 補上為什麼有 6K、150K 這個門檻（最難讀的三處之一） |

用同一個 M（16,384 bytes）重算：表2 是 1、0.75、0.75、1.5、0.375 M；表3 的 TP 2 × 1.5 M = 49,152 bytes（80 層 3.93 MB），EP 2 × 0.375 M = 12,288 bytes（80 層 0.98 MB），PP 16,384 bytes。表3 的數字都不用改。

檢查：`verify.sh l12b` ALL OK，check_article 5 個 warn（和改之前同一批）。表1、表2（#i5、#i7）與 code1 截圖看過。Meta 的跨機量測照主線的決定不進正文。
