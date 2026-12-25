# l15 整頁重審 triage（2026-12-25，full；只審各章正文 i1–i8，不含導讀與〈回到開頭〉）

三包（i1–i3、i4–i6、i7–i8），每包每輪一個全新的審查者。Checklist v19。修法順序：刪 → 搬 → 合併 → 補字；補的事實都回原始來源查過，記在 `guide/sources/l15.md`〈2026-12-25 整頁重審〉。

## 第一輪：BLOCK 46（a 16、b 16、c 14）　fix 42、strict 0、needs-source 4

### a（第 1–3 章）
- [#i1 ¶3 Turn] fix：括號移到「一個 call 加它後面那一次 tool」後面，「這樣一圈叫 step」。
- [#i1 n-prev 列4] fix：¶1 的堂名改成短名 Batching & Scheduling，全頁一個名字。
- [#i1 n-prev 列6] fix：先一句說 agent loop 是什麼，再說 harness。
- [#i1 表2 列2] fix：寫出機制（短 session 每發一個 call 都重新排到隊尾）。
- [#i1 表2 列3] fix：「來多少收多少」在「哪裡不對」那一格補上對應的半句。
- [#i1 表2 列4] fix：改成「只有跑 tool 的時候在用」，不留沒有原因的「閒置」。
- [#i2 表1 列2、列3] fix：queue 是假設、prefill 照哪條式子、為什麼不等比例，搬到表前；2.0 秒寫進列名。
- [#i2 圖2] fix：左格第一個 A 改成「A 算一次」，左右兩格用同一種算法（aria 同步）。
- [#i2 ¶9 LMetric] fix：補量到什麼（92%／39%）；「收在〈查閱〉」那一句（DualMap）刪。〈查閱〉在 lede 講過，R3 那一半不算。
- [#i2 ¶12 SMetric] fix：補「2026 年的論文，作者和 LMetric 大半相同，是另一個系統」。機構沒查，不寫。
- [#i2 ¶13 PPD] fix：刪掉那一句（可以刪的句子也標了）。
- [#i3 ¶2 subagent] fix：不用 subagent 這個詞，改「同時發幾個 call」。
- [#i3 表1 列4 PASTE] fix：寫明 PASTE 是系統、猜中才用；「另一個 sandbox」刪。
- [#i3 ¶7 Agentix] fix：補每秒做完的 session 數是 vLLM 的 4–15 倍。
- [#i3 ¶9 Parrot／Pythia] fix（Pythia 補「2026 年的 arXiv 論文」、Parrot 補 OSDI 2024）＋needs-source：Parrot 的「up to an order-of-magnitude」OSDI 摘要頁沒寫指標與對照組，不引。
- NIT [#i3 圖2] fix：圖前一句說明上半、下半各是什麼。其餘 R14 的 NIT（章名）不動標題。
- 最難讀 1 [#i2 ¶8 P × B] fix：拆成兩段（定義；為什麼相乘），把「加」和「乘」接起來。最難讀 2、3 就是上面兩條 BLOCK。
- 可以刪：「兩個是同一件事。」刪；PPD 句刪；hash 句刪。滑桿那句重複是審查包把 `calc-says` 與 `output` 各印一次，頁面上只出現一次，不動。[#i3 ¶5]「C 自己的工作只有 9 秒…」留：滑桿的字要按播放才看得到，靜態的圖沒有這個數字。

### b（第 4–6 章）
- [#i4 表1 列1] fix：0.33 → 0.328 MB（327,680 byte），乘出來才是 13.1 GB。
- [#i4 圖3] fix：圖說與 aria 寫明 172 秒是 agent 做完一段、等使用者下一句指示。
- [#i4 ¶8 Discard] fix：寫明是「不替下一個 request 保留 KV cache 的 engine」，補 InferCept 是 ICML 2024 的論文（摘要原句記在 sources）。「Discard 不能當成預設」不刪：決策圖把 discard 列成選項，這一句說它不能當預設，後面的 37–40% 是它的依據。
- [#i4 ¶9 TTL]（最難讀 1）fix：改成「用 tool 的種類預估 pause；預估短的給 TTL，預估幾分鐘的一開始就 swap」，和決策圖同一個方向。
- [#i4 ¶10 KVFlow] fix（刪掉要角色循環才成立的那一句）＋needs-source：KVFlow 的 1.83×／2.19× 摘要只寫 speedup，沒寫指標，不引。
- [#i5 ¶1] fix：兩章的界線改成「一個 session 等 tool 的那幾秒」對「整台 replica 放不下」。
- [#i5 表1 列1] fix：補論文的名字 quick demotion（12-21 判 strict，這次又標，不再判 strict；仍不替它安 2Q／SLRU）。
- [#i5 圖2] fix：aria 與圖裡的「到達率」「load」統一成「流量」，¶ 裡接一次「流量（load）」。小標的 load 不動（不改標題）。
- [#i5 圖3]（最難讀 2）fix：補超過 1 倍還撐得住的一個原因（BASIN §6.1），並寫明兩倍是這份部署的位置。
- [#i5 ¶13 CONCUR] fix：「那一組」改成「KV cache 只放在 GPU 記憶體時」，並寫「對照上圖已經掉到 cliff 底下」。
- [#i5 ¶15] fix：小標改成「context 照會長到的最大值算」並補一句為什麼；前一段結尾補「BASIN 照這個標準做三件事」（主詞）。
- [#i5 ¶16]（最難讀 3）fix：寫明是 session 為單位的 FCFS，以及兩條規則各在什麼時候用。
- [#i6 表1 列2] fix：On demand 寫明「跑完就關」，代價補 process 不留。
- [#i6 ¶10 SpecBox] fix：延遲寫明是一個 session 從頭到尾的時間（論文 §5.1）。
- [#i6 ¶15 Ambar] fix：寫明是完成一個任務的時間（論文 Fig. 22）。
- [#i6 ¶17 YoloFS] fix：staging layer 各補哪一樣，一樣一句。
- NIT：[#i4 ¶1] 接上 tool pause；[#i5 ¶5] Penelope 那兩句改短（第二輪後刪）；[#i6 ¶8] warm pool 補代價。
- 可以刪：[#i5 ¶3]「所以方向是留著 recency 當底…」刪（紅字少一處，i5 5 → 4）；[#i5 ¶11]「看同一份量測裡的 hit rate：」刪；[#i6 圖2 說明]「兩個方向可以一起用；」刪；[#i4 ¶3] 首句刪。

### c（第 7 章與〈查閱〉）
- [#i7 ¶3]（最難讀 1）fix：拿掉「階段」，四個猜對回各章的寫法。
- [#i7 表2 列2] fix：寫明是向 model 供應商按 token 付費。
- [#i7 表2 列5] fix：「搬資料」改成「把 weights 從記憶體讀出來」。
- [#i7 ¶5] fix：補第三列的對照。
- [#i7 ¶8] fix：「重新計價」改寫；「越長越容易漏看」接上 Context Rot（Context Management 第 1 章）。
- [#i8 表1 列1 Preble] fix（eviction 成本寫明是什麼，Preble §3.2）＋needs-source：「命中比沒命中長就送過去」為什麼以一半為界，取自 slides，論文摘要沒寫。
- [#i8 表1 列3 DualMap] fix：hash 的是 context 開頭的一段（論文 §3.2）。解掉 12-21 的 needs-source。
- [#i8 表1 列5 PPD] fix：單位改成 Request、依據是第幾個 turn；表前那句改成前四個與 PPD 分開說。
- [#i8 表2 列1 Agentix] fix（名字接回第 3 章）＋needs-source：平行的 call 為什麼不相加，摘要沒寫。
- [#i8 表2 列2 ThunderAgent] fix：刪「回來前先把 sandbox 備好」（取自 slides，說不清楚）。
- [#i8 表2 列5 PASTE] fix：格子改成「下一個 tool call 多半是什麼」。
- [#i8 表3 列1 InferCept] fix：寫明浪費是 GPU 記憶體 × 時間（論文 Eq. 1–5）。
- [#i8 表3 列4] fix：第三樣寫成一句，方向照論文 §5.3。解掉 12-21 的 needs-source。
- [#i8 表4 列3 TenonAgent] fix：改寫成 tool call 前先估記憶體再放行。
- NIT：[#i7 ¶6] 補引言；[#i8 ¶1] 列出四個決定。
- 最難讀 2 [Penelope 一格] fix：重寫。最難讀 3 [#i7 表1 列2] fix：補「等 tool 的 session 也佔著記憶體」。
- 可以刪：「前半的問題，在後半往下一層又出現一次。」刪；「沒有一個每一項都贏」刪。

## 第二輪（最後一輪）：BLOCK 11（a 1、b 5、c 5）　fix 10、strict 0、needs-source 1

- a [#i2 ¶10 LMetric 的對照組] fix：不寫 vLLM 與 scheduler 兩個對不回零件的名字，改「兩個對照的 router（一個開源、一個線上在用）」。
- b [#i4 ¶9 TTL]（兩輪都在最難讀）fix：寫明 TTL 就是預估的時間；Continuum 只留「還看佔著記憶體讓別人多排多久」，「載回的成本」刪。
- b [#i4 ¶10 KVFlow 2.19 倍] needs-source：摘要沒寫指標，數字刪掉，回到只點名。
- b [#i5 圖2 cache 容量] fix：圖前那一段定義 cache 容量。
- b [#i5 ¶10 cliff]（兩輪都在最難讀）fix：拆成兩段；「15 → 20 個 session」那個比不起來的例子刪，只說位置依部署而定。
- b [#i6 ¶8 warm pool] fix：改成「拿記憶體換開機時間」。
- c [#i7 ¶3]（兩輪都在最難讀）fix：主張改成「harness 知道得比 serving 層早、也比較準」，列出它手上有的三樣；括號的訊號用同一組詞。
- c [#i7 ¶5] fix：不說「換了資源」，改「同一個問題在兩層各問一次」。
- c [#i8 ¶2] fix：「單位」改「單位與依據」。
- c [#i8 表1 列5 PPD 做法] fix：不說「省下重算」，改寫成不繞回 prefill 那一組，並補論文的 2%／48%。
- c [#i8 表4 列3 TenonAgent] fix：刪「kernel 裡的一道閘門」。
- NIT：[#i5 ¶1] admission 接上；[#i5 ¶4] Penelope 那一句兩輪都標，刪（Penelope 只在〈查閱〉）；[#i3 ¶9]、[#i4 圖3] 不動。
- 可以刪：「下表算兩台的 TTFT。」刪；「它們就是這一章取捨的兩邊。」刪；「解法仍然是 admission，差別在什麼時候動手。」刪。
- 兩輪都在「最難讀」的另外三處，當 BLOCK 修，修完沒有再審：
  - [#i2 P × B 那一段] 先講一批 B 個、速度剩 B 分之一，再一句接回前面的排隊秒數；「係數消掉」改成「只比大小，不必換算成秒」。
  - [#i5 先收的先跑完] 刪掉和第 3 章逐項對比的那兩句，只留「第 3 章是記憶體有餘裕時的排法，接近 cache 容量時照這一條」。
  - [#i8 Penelope 一格] 四步砍成三句，拿掉「後段為什麼還能用」的解釋。
- 第二輪「最難讀」的 [#i2 ¶2]、[#i8 Agentix 一格] 是第一次上榜，只做了刪句，沒有再改。

## 兩輪後還留著的
- needs-source：KVFlow 與 Parrot 的數字量的是什麼（摘要頁都沒寫，要讀全文）；Preble「命中比沒命中長」的規則出處（slides）；Agentix 平行 call 不相加的理由；LRU「表現差不多」比的指標（12-21 留下的）。
- 沒有重新核對：圖3 的 0.95、0.80 兩個點在橫軸的位置。BASIN §3.4 的文字只把「約 0.3」對到兩倍，前兩點的位置是先前讀圖的。
- 第二輪的修改沒有第三輪審查。
