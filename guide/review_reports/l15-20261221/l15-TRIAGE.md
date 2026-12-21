# L15 第一輪可讀性審查 TRIAGE（2026-12-20，作者：寫 L15 的 subagent）

報告：`l15-tldr-r1.md`（7 BLOCK）、`l15-a-r1.md`（38）、`l15-b-r1.md`（38），共 83。
判定：fix 80、strict 0、needs-source 3。修法順序照 skill 第 3 步：能刪 → 搬進圖表或〈查閱〉→ 合併名字 → 最後才補字。

全頁統一的名字（R15 的總修法，下面各條寫「名字」就是指這一項）：
- context（history、對話紀錄、prompt 都拿掉；導讀「對話紀錄（下面叫 context）」出現一次）
- call（agent 這邊）＝ request（engine 這邊），第 1 章開頭定義一次；LLM call 不再用
- replica（一份 model＋它的 engine 與 GPU）；engine 只指 replica 裡那支程式；圖的 Instance 改 Replica；「機器」只留導讀第一句
- router（導讀「load balancer（下面叫 router）」）；inference gateway、gateway 拿掉
- session（program、任務、workflow 都改 session；流程固定的寫「流程固定的 session」）；session ID（program ID 拿掉）。program 只留在技術名 program-aware scheduling 與 lesson 5 的英文標題
- harness（client、app 拿掉）；block（chunk、一塊拿掉）；surge（尖峰拿掉；sandbox 的「尖峰用量」改「最高用量」）；oversubscribe（超賣拿掉）；cache affinity（cache-aware routing 拿掉）；tier（記憶體的層級只叫 tier；「serving 的四層」改「四個決定」）
- turn 維持原定義；導讀的「一圈」只在定義 turn 的那一句出現，「一步」拿掉
- KV cache 一律寫全名，不再單寫 KV

## 導讀（l15-tldr-r1.md）

- [#tldr ¶1] fix：補「agent 一圈一圈做事：呼叫 model → 跑 tool → 再呼叫，一圈叫一個 turn」；拆成兩段（平台與症狀／log）；刪「GPU 使用率不高」「同時在線只有幾十個」；「重讀」改「重算」。
- [#tldr ¶2] fix：預設列成四項（least-loaded、FCFS、LRU＋「跑 tool 的環境不在聊天的設計裡」），LRU 補受詞（KV cache），括號帶英文名。
- [#tldr ¶3] fix：寫明「最閒的那一台不用排隊，但要整份重算」；「只認 cache 會堆到同一台」改成「永遠送回原本那一台（sticky session），它正忙時沒有出口」。
- [#tldr ¶4] fix：「兩步」改「兩個 turn」；補代價（長任務每個 turn 晚一點）；帶 head-of-line blocking。least attained service 留在第 3 章，不進導讀（導讀的新名詞已經多）。
- [#tldr ¶5] fix：標題改 Prefix cache（和第 1 章的決定同名），明說「這個決定有兩半」的內容；補回頭的那一步（變慢 → 留更久 → 佔著的 context 更多 → 擠掉更多）；帶 thrashing、admission control。metastable failure 留在 5.4。
- [#tldr ¶6] fix：一句定義 sandbox（隔離的小機器，agent 改的檔案在裡面）；記憶體標明是伺服器的；補「一個 turn 裡 model 先輸出、之後才跑 tool」；帶 cold start。warm pool 留在 6.2。
- [#tldr ¶7] fix：刪「同一組想法在 agent 層和 serving 層各出現一次」；不再列 TTFT、prefill（TTFT 改在 ¶3 第一次講到時用括號帶出）。
- 可以刪的兩句：都刪了。

## 第 1–4 章（l15-a-r1.md）

- [#i1 ¶1] fix：第一段改成先定義 serving 層與它的三個零件（replica＝model＋engine＋GPU、router、sandbox）。
- [#i1 註 n-prev 表1 列3] fix：context 搬到正文的四個定義（call／request、turn、session、context）；KV cache 改寫「每 token 約 0.33 MB，40K 約 13 GB」。
- [#i1 表1 列1 ‹Agent 的實際›] fix：名字。
- [#i1 表1 列1 ‹哪個決定受影響›] fix：整欄刪掉（對應關係下一張表已有）。
- [#i1 表1 列2 ‹聊天的假設›] fix：列名改「同一個來源的下一個 request」，聊天「隔很久、可能就此離開」對 agent「幾秒後、一定會來」。
- [#i1 表1 列3 ‹Agent 的實際›] fix：名字（call／request 在上面定義）。
- [#i1 ¶3] fix：結論改成「engine 留不住 KV cache 的話，它替 agent 做的 prefill 八成以上是重做」，不再說「成本的主體」。
- [#i1 表2 列2] fix：program 改 session。
- [#i1 ¶6] fix：replica 已在 ¶1 定義；H200、Llama 3 70B 各補半句。
- [#i2 ¶1] fix：名字（router）。
- [#i2 圖1 說明] fix：刪「比例相近」那一句；下限的原因寫在正文（假設算力全部用上）。
- [#i2 圖2 內容] fix：Instance 改 Replica；左右都是六個 request（四個 prefix A、兩個其他）。
- [#i2 ¶5] fix：補一句 prefix A 可以是一個 session 自己的 context，也可以是很多 session 共用的開頭；刪「下面兩節是兩種放法」。
- [#i2 ¶6] fix：名字（「Kubernetes 上的一個 router 實作」）。
- [#i2 code1 說明] fix：caption 只留一個專案名；code 第一行註解說明這個專案把選 replica 叫 scheduling；scorer 減成兩個（cache、queue），weight 用文件列的 3.4 版預設值 3、2。
- [#i2 ¶7] fix：重寫「weight 是換算率」的推理：命中省的是 prefill 時間（跟 model、GPU、context 長度有關），多排一個 request 多等多久跟那些 request 的長度有關。
- [#i2 表2 列1] fix：P 的定義只留「context 長度扣掉已有 KV cache 的部分」，列名寫明「已有前 3,500 token」；空格補「分數較高，不選」。
- [#i2 ¶9] fix：補量到的結果（TTFT −92%／−39%）；「相乘也有失準的情況」那句刪掉（條件只在全文，本文沒讀到，記在 sources）。
- [#i2 ¶10] needs-source：two choices 降進〈查閱〉的 DualMap 一列（SLO 的定義搬到 2.4）。「hash 的是 context 的多長一段」摘要沒寫，要讀全文才能補；〈查閱〉只寫「context 的兩個 hash」。
- [#i2 表3 列2 ‹換到什麼›] fix：改成「只要它還在就命中」。
- [#i2 表3 列2 ‹代價›] fix：格子改成真正的代價（搬家要重算，或多架一層共用的 KV cache 儲存）。
- [#i2 表3 列3 ‹Router 怎麼決定›]、[#i2 表3 列3 ‹代價›] fix：Turn 這一列刪掉（它是另一個決定），節名改「request 或 session」。
- [#i2 ¶12] fix：寫明 router 自己記 session 去過哪一台；沒有 ID 時用 context 開頭和哪一台重疊最多來認；訊息數只用來判斷是不是第一個 turn。
- [#i2 ¶13] fix：PD 一節（2.6）整節降進〈查閱〉PPD 一列，正文只留一句指過去；圖刪掉。兩個前提不在正文出現。
- [#i3 ¶2] fix：名字（session）；補「agent 把一件事分給幾個 subagent 同時做（fan-out）」。
- [#i3 表1 列2] fix：刪「共用的開頭各算一次」；client 改 harness。
- [#i3 圖2 說明] fix：圖說與 aria 註明「把 engine 簡化成一次只跑一個 call」。
- [#i3 ¶7] fix：刪「平行的 call 要看最長路徑」那兩句（細節在〈查閱〉Agentix 一列）。
- [#i3 ¶8]、[#i3 表2 列2]、[#i3 code1 說明] fix：名字（harness、session、session ID）。
- [#i3 ¶9] fix：刪「哪幾個 call 共用同一段 system prompt」這個例子撐不住的主張。
- [#i4 ¶1] fix：weights 補半句；80K 改成和全章一致的 40K（放得下 10 個）。
- [#i4 ¶2] fix：補聊天為什麼賭得對（剛得到回答的可能追問，很久沒動的多半走了），以及 agent 和它排在同一個位置。
- [#i4 表1 列2] fix：表改成三個量各一列（佔著的記憶體、搬一趟的時間、重算的時間），比較交給照比例的圖；規則裡寫明 swap 的兩趟都在 pause 裡做完、agent 不用多等，另外付的是 CPU 記憶體。
- [#i4 ¶8] fix：規則改四條，8 秒的例子有結論（swap）；discard 的兩個條件分開寫（CPU 記憶體也放不下，或多半不會回來）。
- [#i4 ¶11] fix：改成「不同種 tool 差很多，同一種相近」；刪 DNS／DHCP、prompt caching TTL、配套的排隊規則（後者留在〈查閱〉Continuum 一列）。
- 可以刪的五句：都刪了。

## 第 5–7 章與〈查閱〉（l15-b-r1.md）

- [#i5 ¶2] needs-source（後半）：LRU 兩章的說法已接起來（第 4 章是 tool pause 那幾秒失準、TTL 補那一段；其餘時間 recency 仍準），並寫明 trace 是聊天與 agent 都有。「差不多」比的是哪個量，摘要沒寫，正文仍寫「表現差不多」。
- [#i5 表1 列1 ‹修法›] fix：「降級」改成「先放在最容易丟的位置，再用到一次才往後排」。
- [#i5 表1 列2] fix：原因直接寫進格子（算它要讀前面全部的 KV cache）。
- [#i5 表1 列3 ‹LRU 為什麼看不到›] fix：整列刪掉（小標也改成兩個盲點）。
- [#i5 表1 列3 ‹修法›] needs-source：「顆粒配合容量」的方向摘要沒寫；正文已刪，只在〈查閱〉留「一次丟多大」四個字。
- [#i5 ¶3] fix：改成「下一節是 LRU 在 agent 上另一個具體的問題：一次丟掉整個 session」，不再說是表的哪一列。
- [#i5 圖1 說明] fix：名字（block）。
- [#i5 ¶5] fix：「這個做法叫 RR-Evict（RR 是 round-robin）」；刪「釋出的記憶體一樣多，後果不同」。
- [#i5 圖2 內容]、[#i5 ¶7] fix：〈Eviction 的位置〉一節降進〈查閱〉Penelope 一列（圖刪掉，60% 不寫）；正文在 5.2 結尾留兩句。
- [#i5 ¶8] fix：L1 的數字做成兩列的表，加一欄合計（15 × 30.08 ≈ 451、20 × 16.96 ≈ 339 tok/s，本文相乘）；throughput 在用到時定義。
- [#i5 ¶10] fix：寫明 session 的三種狀態（在 window 裡、停下來、還沒開始）；「批次」改成「沒有人在等回應…一次交給系統幾百個 agent 任務」。
- [#i5 ¶11] fix：名字（surge）；第一次提這份量測就叫「BASIN 這篇論文」。
- [#i5 ¶12] fix：門檻講清楚：剛超過容量時 hit rate 0.95 → 0.80，約兩倍時掉到 0.3（論文叫 cache cliff）；圖的第一格與註記同步。
- [#i5 ¶14] fix：補「線上不能邊跑邊試，越過 cliff 回不來，所以用同類 session 過去的紀錄估，預算留餘裕」。
- [#i5 ¶16] fix：改成「收進來讓它們慢慢跑，它們的 context 就算進 working set」。
- [#i5 ¶17] fix：hit rate 的說法改成「開始往下走表示已超過容量，離 cliff 還有一段」；GPU 使用率一句補「忙著重算」；導讀的「GPU 使用率不高」已刪。
- [#i6 ¶6]、[#i6 ¶12] fix：「上一章」改「第 4 章」；補 oversubscribe 為什麼也是閒置記憶體的問題；tier 一個名字。
- [#i6 ¶7] fix：刪「各撞上一個性質」；小標帶 provisioning；on demand 補「檔案存在磁碟上，下次接回來」。
- [#i6 表1 ‹怎麼補› 三格] fix：三格改成做法的句子。
- [#i6 ¶8] fix：刪 SIG Apps、pod、兩個 CRD 名；只留 warm pool 的定義與 Agent Sandbox 一個名字。
- [#i6 ¶10] fix：刪「對應的 sandbox」與跨步驟預測（移到〈查閱〉）；數字改成延遲（P99 最多 2.9 分之一）加記憶體（−45.9%）。
- [#i6 ¶11] fix：倍數算好（快 40 倍以上）；刪 L8b 那一句；script 的出處縮成「大量 script」。
- [#i6 ¶13] fix：「控制它的狀態」改「進度紀錄」；名字（oversubscribe，定義在 6.2 的表）。
- [#i6 ¶19] fix：拆成〈Checkpoint 與 rollback〉〈Fork〉兩段，和圖的三格一致；刪 256 × 4 GB；DeltaBox 寫「少一到兩個量級」；BunshinRL 給改之後的數字（最高用量 −43%）；workspace 改「執行中的 sandbox」。
- [#i7 表1 列1] fix：只留 routing 一個決定，預設與改成各一句。
- [#i7 表2 四格]、[#i7 表2 列2] fix：每格改成一句白話，名詞放在連結文字裡；cache-aware routing 改 cache affinity。
- [#i7 ¶5] fix：刪「先無損再有損」那半句。
- [#i7 ¶7]、[#i7 ¶8]、[#i7 ¶9]、[#i7 ¶12] fix：六個 lesson 各改成能單獨讀懂的句子（GPU 監控的 100% 只代表有程式在跑；context 越長 model 越容易漏看；每輸出一個 token 要把 weights 讀一遍、quantization 帶名字；trade-off 改成這一堂實際換的三樣，不再說「能力」「目標式」）。
- [#i8 ¶2] fix：刪「平衡的資源」，欄名改「路由的單位與依據」。
- [#i8 表1 列1] fix：prefix tree 改成白話。
- [#i8 表2 列2] fix：tool 環境改 sandbox。
- [#i8 ¶5] fix：兩張表的「共同點」改成「依第 N 章的幾個問題排」。
- 可以刪的五句：都刪了（「Working set 是…」留正文那一句，刪圖說的）。

## 沒修的

- strict：0。
- needs-source 三條見上（DualMap hash 的範圍、LRU「差不多」的量、eviction 顆粒的方向），都要讀論文全文；正文沒有寫猜的內容。
- NIT 也處理的：[#i5 ¶15] 與 [#i4 ¶11] 的「舊的先做完 vs 用得少的先跑」（5.4 補一句兩者的條件；4.3 的那條規則刪掉）；[#i6 圖3] 正文三段改成和圖的三格一致；[#i1 圖1 說明] 寫明深紅的線是哪一條。
- NIT 沒處理：[#tldr ¶6] R7（案例裡沒有 sandbox 的症狀）：導讀第三段已明說「跑 tool 的環境不在聊天的設計裡」，不再替案例多加一個症狀。

## 修完的負荷

read-time 39.1 → 36.9 分（顯示 35）。圖 14 → 12（刪 PPD、head-eviction），核心觀念的節 28 → 24（2.4、2.6、3.4、5.3 降進〈查閱〉）。原文出處 76 → 26 篇。`check_article.py` 的 R18（一段太多數字）warn 0。

# 第二輪（2026-12-21）

報告：`l15-tldr-r2.md`（7 個單位有 BLOCK）、`l15-a-r2.md`（12）、`l15-b-r2.md`（22），共 41。
判定：fix 38、strict 2、needs-source 1。可以刪的 10 句全刪。第一輪之後的版本留在 `notes/l15/src-r1/`。

## 導讀
- [#tldr ¶1] strict（R18）＋fix（R2）：8 個名詞各有一句解釋，都是後面每一段要用的，沒有可刪的；「接上去」改「交回 model」。
- [#tldr ¶2] fix：token 補半句；寫明 KV cache 在 GPU 記憶體裡、GPU 記憶體有限。
- [#tldr ¶3] fix：第四項寫成決定（跑 tool 的環境怎麼開、開多久）。
- [#tldr ¶4] fix：4 秒的帳寫明前提「KV cache 還在的話」。
- [#tldr ¶5] fix：帶 least attained service。
- [#tldr ¶6] fix：標題改「KV cache 的保留（prefix cache）」；循環補「新的 agent 一直進來，同時在場的變多，要放的 KV cache 更多」。
- [#tldr ¶7] fix：檔案留到結束、機器可以先關；記憶體寫明是跑 sandbox 的 CPU 伺服器；「讓出記憶體」和「先開機」拆成兩句。

## 第 1–4 章
- [#i1 ¶4] fix：turn 的定義裡說明 tool call 不算在 call 裡。
- [#i1 註 n-prev 列6] fix：harness 是 agent 的程式本體，在 serving 層外面，把 tool 交給 sandbox 執行。
- [#i1 ¶7] fix：小標的「到達平穩」改「下一個 request 隔很久」，和表一致。
- [#i2 表2 列2]、2.3 fix：補一句 B 代替 TTFT 那筆帳裡的 queue（replica 越忙 batch 越大、每個 request 越慢）；格子改「也比擠進 Replica 1 快」。
- [#i2 ¶9] fix：刪 92%／39%，只留「聊天與 coding agent 的流量上都量到 TTFT 下降」。
- [#i3 表1 列2] fix：格子寫成「這一章最後一節〈…〉」。
- [#i3 表1 列4] fix：列名只留「下一個 tool 多半是什麼」，寫明是 serving 層猜、在另一個 sandbox 跑；小標同步。
- [#i3 ¶7] fix：「已得到的服務」改「已用掉的 GPU 時間」。
- [#i3 ¶9] fix：角色的定義（各是一個 call、各有自己的 system prompt）；帶 shortest remaining processing time；4.3 的角色名單改成同一組。
- [#i4 ¶9] fix：寫明搬回要趕在 agent 回來前，估晚了多等 0.2 秒。「借出去的記憶體回來時有沒有位置」沒有寫（strict 的另一半見下）。
- [#i4 ¶11] fix：1.2 秒對到第二條（keep）、8 秒是少數較長的 tool pause（swap）、172 秒 swap 後再 discard。
- [#i4 ¶13] fix：TTL 只有一個說法：它是 keep 與 swap／discard 的分界線，長度用這種 tool 過去的時間；刪「上一節的帳」「一般的規則」。
- NIT [#i4 ¶14] 也修了（接一句「不必估 pause 多長」）；其餘 NIT 沒動。

## 第 5–7 章與〈查閱〉
- [#i5 ¶2] fix：補「超過平常的間隔還沒回來的，多半已經結束」。
- [#i5 表1 列1 ‹修法›] fix（方向寫明）；R17 的名字 strict：論文摘要叫 quick demotion，沒有用 2Q／segmented LRU，不替它安名字。
- [#i5 表1 列2 ‹修法›] fix：寫明比的是兩份 KV cache，先丟 context 短的。
- [#i5 圖1 說明] fix：round-robin（輪流）。
- [#i5 ¶6] fix：throughput 的定義搬到小標後第一段。
- [#i5 ¶10] fix：刪「到達率」，「迴路從它開始」改「下圖是它怎麼把系統拖住的」。
- [#i5 ¶13] fix：預算講定在 cache 容量的一倍，離兩倍的 cliff 留一倍餘裕；最後的判斷指回同一個量。
- [#i5 ¶14] fix：改成「已收的 session 之間，先收的先跑完」，補原因（輪流各跑一點，誰都不結束）。
- [#i6 表1 三格 ‹怎麼補›]、[#i6 表1 列2 ‹代價›] fix：括號改成「見下面〈…〉一節」；tier、snapshot、critical path 換成白話；「管制成長步調」刪。
- [#i6 ¶10] fix：寫明哪裡會錯（model 最後沒有呼叫 tool）。
- [#i6 ¶13] fix：「進度紀錄」改 context；沒寫機制的那半句刪掉。
- [#i7 ¶3] fix：補 scheduler 猜的事。
- [#i7 表2 列1] fix：offloading 補「其餘存在外面、要用再取」。
- [#i8 ¶2] fix：「路由」改 routing。
- [#i8 表1 列3]（DualMap hash 的範圍）needs-source：同第一輪，要讀全文。
- [#i8 表1 列5]（PPD）fix：刪 2%／48%。
- [#i8 表2 列1、列2] fix：格子改成 engine 缺的資訊。
- [#i8 表3 列8] fix：刪「借閒置的 GPU 記憶體」。
