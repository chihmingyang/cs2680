# l15 修正紀錄（2026-12-25）

兩份共 23 條（l15-1 十二條、l15-2 十一條；連結失效與 BASIN 兩份都有），全部改。每條都重開論文全文或官方文件，算例用 python 重算。這一頁沒有題庫，沒有建。沒有增減 `<p>`、`<li>`、`<tr>`、`<td>`、圖、表、`<strong>`。

沒讀到、沒做到的：Red Hat 那一頁回 403，沒有讀到，改用 llm-d 自己的文件；router 設定檔只照文件與 repo 查過欄位名，**沒有實際部署**；〈LMetric〉讀的是 arXiv v3，不是 OSDI 的 PDF。

| 定位 | 改／不改 | 改成什麼（或為什麼不改） | 覆核看了哪個網址 |
|---|---|---|---|
| #i1 ¶7（重用的都是自己先前的 turn） | 改 | 先前的 request 算過；三分之二來自同一個 session，其餘是別的 session 的同一段開頭 | https://arxiv.org/html/2607.08565v4 |
| #i2 code1、出處、頁尾（EPP 搬家、weight 出處） | 改 | 照 llm-d router v1.1 的文件重寫，補 `apiVersion: llm-d.ai/v1`；weight 3／2 不變，出處換成 llm-d 給正式環境的建議值；兩處連結換掉 | https://llm-d.ai/docs/architecture/router/configuration 、https://llm-d.ai/docs/architecture/router/scheduling 、https://github.com/llm-d/llm-d-router |
| #i2 ¶8、表2 欄名、#i8 表1（P 漏算排隊的 token） | 改 | P 含排在前面、還沒 prefill 的 token；欄名改「要先算的 token」；¶9 的算例註明兩台都沒有別的 request 在等 prefill，數字不動 | https://arxiv.org/html/2603.15202 |
| #i2 ¶9、表2 列2（為什麼相乘） | 改 | 拿掉「跟等待秒數成正比」：P 看 prefill 的負擔、B 看 decode 的負擔，weight 在比大小時消掉 | 同上 |
| #i2 ¶10（92% 與 39% 沒寫對照組） | 改 | 只留 39%：對線上原本加權相加的 router，平均 TTFT | 同上 |
| #i2 ¶12、¶13、圖4、#i8 表1（SMetric 要記 session） | 改 | 有 session ID 照 ID 找，沒有就找 KV cache 重疊最多的；SMetric 走後面那一邊；圖4「直接查」改「照 ID 找」 | https://arxiv.org/html/2607.08565v4 |
| #i8 表1 列5（PPD 一律留在 decode 那一組） | 改 | 每個 request 依負載與偏好決定；補同時 4 個 prefill 的 21% 對 57% | https://arxiv.org/html/2603.13358 |
| #i3 ¶7（4 到 15 倍） | 改 | 對開了 prefix cache 的 vLLM、延遲相同時，同一種任務最多 2 倍 | https://www.usenix.org/system/files/nsdi26-luo.pdf |
| #i4 ¶9（同一種 tool 時間相近） | 改 | 同一種也會拖得特別久；TTL 從過去每次的時間裡挑，不拿平均當預估。小標不動 | https://arxiv.org/html/2511.02230 |
| #i5 表1 列1（quick demotion） | 改 | 一次性的 request 多到快灌滿 cache 時才開，平常開了 hit rate 可能下降 | https://arxiv.org/html/2609.28870 |
| #i5 表1 列2、#i8 表3 列4（看重算成本） | 改 | 很長的 context 夠多時才有差，六份 trace 只有一份 | 同上 |
| #i5 ¶4、#i8 表3 列5（RR-Evict） | 改 | 補「session 結束要通知 engine」；75.4% 換成對同樣收得到通知的 LRU 的 46.9% | https://arxiv.org/html/2609.32278 |
| #i5 表3 列2–4（CONCUR 的訊號） | 改 | 記憶體用得不多就加；用得多而且 hit rate 低才減半 | https://arxiv.org/html/2601.22705 |
| #i5 ¶13、¶16、¶17、圖3、#i8 表3 列8、〈回到開頭〉（BASIN 當場拒收） | 改 | 放不下的先在 router 前面排隊，隊伍一直消不掉才拒收；圖3「拒收」改「擋住」；紅字那句改「先不放新的 session 進來」 | https://arxiv.org/html/2611.02543 |
| #i8 表3 列1（InferCept 的 waste） | 改 | discard 與 swap 要算整批 request 的記憶體 | https://arxiv.org/html/2402.01869 ；python 重算 |
| #i6 ¶10（SpecBox） | 改 | 2.9 倍是整套合起來；45.9% 和論文自己的 80.6／49.4 GiB 對不上，拿掉 | https://arxiv.org/html/2607.23933 |
| #i6 ¶11（Readie 40 倍） | 改 | 兩邊都用已在本機的 image：import 2.7 到 7.3 秒對還原不到半秒 | https://arxiv.org/html/2611.22171 |
| #i6 ¶13、#i8 表4 列3（TenonAgent） | 改 | 還開著 process 的不能放；8.6 倍是 10 秒湧進一批任務時最高用量相加 | https://arxiv.org/html/2611.00051 |
| #i6 ¶15（Ambar 的條件） | 改 | 搬出去再搬回來的時間短於閒置時間 | https://arxiv.org/html/2611.35212 |
| #i6 ¶17（YoloFS 缺的兩樣） | 改 | 資訊與控制（事前擋住、事後撤銷）；讀走的密碼靠權限擋 | https://arxiv.org/html/2604.13536 |
| #i6 ¶18（DeltaBox） | 改 | 11 毫秒是記憶體裡那一份；撐過機器故障的那一份在背景寫出 | https://arxiv.org/html/2605.22781 |
| #i6 ¶19（BunshinRL 43%） | 改 | 對各存一份記憶體的做法，少 30% | https://arxiv.org/html/2611.10453 |
| #i7 ¶9（每個 token 讀整份 weights） | 改 | 補 MoE 例外，和 Batching & Scheduling 同一個說法 | `docs/l12.html` 第 1 章、`docs/l09.html` 第 5 章 |

順路改的：Llama 3 70B 改 Llama 3.1 70B（#i1 ¶10、#i3 code1、頁尾），#i5 ¶8 的 4.09 倍與 #i6 ¶15 的 5.9 倍補上和誰比。

圖4、#i5 圖3 深淺兩色都截圖看過；設定檔、#i5 表1、表3、#i8 表1 也截圖看過，沒有疊字或超出框。

## 改到的單位

#i1 ¶7
#i1 ¶10
#i2 code1 說明
#i2 code1 內容
#i2 ¶8
#i2 ¶9
#i2 表2 欄名
#i2 表2 列2
#i2 ¶10
#i2 ¶12
#i2 圖4（圖上的字、aria-label）
#i2 ¶13
#i3 ¶7
#i3 code1 內容
#i4 ¶9
#i5 表1 列1
#i5 表1 列2
#i5 ¶4
#i5 表3 列2
#i5 表3 列3
#i5 表3 列4
#i5 ¶8
#i5 圖3（圖上的字、aria-label）
#i5 ¶13
#i5 ¶16
#i5 ¶17
#i6 ¶10
#i6 ¶11
#i6 ¶13
#i6 ¶15
#i6 ¶17
#i6 ¶18
#i6 ¶19
#i7 ¶9
〈回到開頭〉KV cache 那一條
#i8 表1 列2 ‹LMetric›
#i8 表1 列4 ‹SMetric›
#i8 表1 列5 ‹PPD›
#i8 表3 列1 ‹InferCept›
#i8 表3 列4 ‹When Fancy Eviction Fails›
#i8 表3 列5 ‹RR-Evict›
#i8 表3 列8 ‹BASIN›
#i8 表4 列3 ‹TenonAgent›
〈原文出處〉範例的依據（連結）
頁尾（Llama 3.1、連結）

## 改了題意的題

沒有（這一頁沒有題庫）。

## 別頁也要改

- `docs/l10b.html` 約 1327 行的圖說：「10.7 GB 是 Llama 3 70B 讀 32K token 的 KV cache」，context 超過 8K，照這次的統一改 Llama 3.1 70B，數字不動。
- `docs/dag.json` 的 `eviction-admission`（`why` 最後一句 “the excess is refused at the door”）：BASIN 是先排隊、長期超載才拒收，可改成 “the excess waits outside the engine”；`docs/dag.html` 要重跑。我沒有動。

## 要主線決定

- #i5 ¶15「已經收進來的 session 之間，先收的先跑完」沒有動：BASIN 的完整設計是到達時間加上預測大小的項，實機 prototype 才是到達順序。〈查閱〉那一列已寫「大致先到先跑，小的可以排到大的前面」；正文要不要也補這半句，由主線決定（我傾向不補，¶15 的理由是「先讓人走得掉」，照做不會錯）。

## 第一輪審查後

`notes/fact/review/l15.out.md` 的 3 個 BLOCK、5 個 NIT 全部改。沒有增減 `<p>`、`<li>`、`<tr>`、`<td>`、圖、`<strong>`。

| 單位 | 改成什麼 |
|---|---|
| #i5 ¶17（BLOCK） | 分母寫明是每個 session 會長到的最大 context；算例 43 萬 token、最長 80K，就是 5 個（python 重算 5.4，取 5） |
| #i6 ¶10（BLOCK） | 來源是最好的一組（QPS 20），改寫成「流量最高、差距也最大的那組測試裡，P99 從 257 秒降到 89 秒」，拿掉「2.9 分之一」 |
| #i8 表3 列8 ‹BASIN›（BLOCK） | 論文 §6.3：排隊的和收進來的用同一個固定順位，先到的在前，預測的 context 小的往前調一些 |
| #i5 ¶15 | 和上一列一致：小標改「大致先到的先跑完」，「不受後來的插隊」改成「後來的沒辦法一直插隊」 |
| #i5 ¶16 | 「依序放行」改「照同一個順位放行」 |
| #i8 表1 列5 ‹PPD›（NIT） | 四個百分比拿掉，留「影響比較小」 |
| #i7 ¶9（NIT） | 補 MoE 是什麼：大部分參數分成很多組，每個 token 只用其中幾組 |
| #i5 表1 列1（NIT） | 來源沒寫 hit rate 為什麼下降，那句刪掉；換成來源有寫的理由：一次性的 request 多半很短，平常佔不了多少 |
| #i5 表1 列2（NIT） | 補「論文比了六份 trace，只有一份明顯少算」 |
| #i2 圖4（NIT） | 圖上放不下，寫在圖說「數訊息時不算 system prompt」，aria-label 同改 |

上面〈要主線決定〉的 #i5 ¶15 已經在這一輪處理，不用再決定。

圖4、#i5 表1、¶15–¶17、#i8 表1、表3 截圖看過。

## 第二輪審查後（主線改，都是 NIT）

- #i2 圖4 說明：補「帶了 ID 的第一個 turn 也算新的 session」（和 #i2 表3 列2 一致）；「數訊息時不算 system prompt」標「本文的理解」。
- #i8 表1 列5：依據補「再看當時的負載」。#i5 表1 列2：「少算」改「重算明顯變少」。
