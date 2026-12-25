# l15-2：#i6、#i7、#i8

## 錯｜#i6 ¶11
頁面寫：「Readie 的作者量過一個裝了 pandas、PyTorch、NLTK 的環境：從自訂的 image 開要 17.4 秒，從快照開不到半秒，快 40 倍以上。」
來源說：這是兩個不同的測試。17.4 秒（圖 3a）是 image 完全不在本機、從遠端用 1 Gbit/s 拉下來，其中下載與解壓 15.0 秒，啟動加 import 三個套件 2.1 秒。不到半秒（圖 3b，0.29–0.42 秒）用的是另一個 image（Kaggle Python），已經在本機，而且一次只 import 一個套件；同一組測試裡，從磁碟 import 是 2.74–7.28 秒，有 bytecode 時 1.00–2.80 秒。論文沒有 40 倍這個數字，它自己和既有做法比的結果是啟動快 3–22 倍。　https://arxiv.org/html/2611.22171 §2.1
為什麼不是我看錯：40 倍是本站拿 17.4 ÷ 0.42 算的（guide/sources/l15.md 有記），算術對，但分子分母不是同一個環境；分子有 86% 是下載，快照不在本機時一樣要下載。
讀者會弄錯什麼：以為換成快照就快 40 倍。真正省掉的是 import；image 已經 cache 在本機的人，只會從幾秒降到不到半秒。
建議改成：「Readie 的作者量過兩件事。Image 不在本機時，開一個裝了 pandas、PyTorch、NLTK 的 sandbox 要 17.4 秒，其中 15 秒在下載和解壓。Image 已經在本機時，光是 import 其中一個套件也要 2.7 到 7.3 秒，從快照還原則不到半秒。」
把握：高

## 錯｜#i8 表3 列8 ‹做法›（同一個說法還出現在：#i5 ¶13「BASIN 照這個標準做三件事」、¶15、¶16「放不下的當場拒收」，由 l15-1 判）
頁面寫：「依預測的 context 最大值與記憶體預算收 session；先收的先跑完；多的拒絕」
來源說：放不下的 session 先停在 gateway 排隊，等有空位再收。只有長期的到達率超過做得完的速度、而且排最前面的已經等了 15 分鐘，才丟掉優先序最低的那一個，一次一個；模擬裡最多丟 2.2%。優先序也不是單純的先收先跑，是到達時間加上「預測的 context 最大值換算成的秒數」，固定不變，所以比較小的 session 可以排到比較大的前面。實機的 prototype 才是照到達時間排。　https://arxiv.org/html/2611.02543 §6.3、§6.4、§6.6
為什麼不是我看錯：摘要只寫 sheds excess demand，讀起來像當場拒收；§6.4 才寫先 park。前半句（用預測的最大值對預算）對。
讀者會弄錯什麼：照著做會在 surge 時把放不下的全部回 429；BASIN 是讓它們等，幾乎都做得完。
建議改成：「依預測的 context 最大值與記憶體預算收 session；放不下的先在 gateway 排隊，長期超載才拒收；優先序在 session 進來時定好，大致先到先跑，小的可以排到大的前面」
把握：高

## 過頭｜#i8 表3 列1 ‹做法›
頁面寫：「keep 是 KV cache 佔滿整段 pause，discard 是重算那段時間佔的記憶體，swap 是搬運那兩趟」
來源說：discard 與 swap 各漏一項，而且通常是大的那一項。重算（或同步搬運）的時候，同一批的別的 request 也跟著等，它們佔著的記憶體也算浪費。論文的式 1 是「重算時間 ×（這個 request 的 context ＋ 別的 request 的 context）」，式 3 是「2 × 搬一趟的時間 × 整個 batch 的 context」。keep 的式 2 和頁面一樣。　https://arxiv.org/html/2402.01869 §3.2
為什麼不是我看錯：guide/sources/l15.md 記了「加上拖慢別人的部分」，寫進表時省掉了。用這一堂的數字（context 40K、別的 session 合計 390K、pause 8 秒、重算 3.9 秒）重算，單位是 K token × 秒：keep 320；discard 照頁面的說法是 156，照論文是 1,677。選擇正好相反。
讀者會弄錯什麼：照頁面的算法，只要重算時間短於 pause 就會選 discard。
建議改成：「keep 是這份 KV cache 佔滿整段 pause；discard 是重算的那段時間、swap 是搬運的那兩趟，佔著的都要算整批 request 的記憶體，因為別的 request 也跟著等」
把握：高

## 過頭｜#i8 表1 列5 ‹做法›
頁面寫：「PPD 讓 decode 那一組直接替新增的 token 做 prefill，不再繞回 prefill 那一組、算完再搬一次。……同一台上正在 decode 的 request 慢得很少（論文量到約 2%；整份 prefill 放在這裡做則約 48%）」
來源說：論文的結論正好是「固定都留在 decode 端」也不行，沒有一種固定的分法能同時滿足所有 SLO。PPD 是第 2 個 turn 起，每個 request 用 TTFT 的好處減 TPOT 的壞處算分，分數大於 0 才留在 decode 端，否則照舊走 prefill 端。2% 對 48% 是一張 H100、8B 的 model、同時只有一個 prefill；同時 4 個 prefill 時是 21% 對 57%。　https://arxiv.org/html/2603.13358 §3、§4.1
為什麼不是我看錯：論文確實有「一律留在 decode 端」的設定，但那是拿來比較的靜態設定，不是 PPD。
讀者會弄錯什麼：做成固定規則，流量大時 decode 變慢兩成還以為只有 2%。
建議改成：「PPD 讓 decode 那一組可以直接替新增的 token 做 prefill，不必繞回 prefill 那一組、算完再搬一次；每個 request 依當時的負載和 SLO 決定要不要留下。只補新增的一小段，同一台上正在 decode 的 request 慢得比較少（論文量到約 2%，整份 prefill 放在這裡做約 48%；同時有 4 個 prefill 時是 21% 對 57%）」
把握：高

## 過頭｜#i6 ¶15
頁面寫：「在『搬回來的時間短於預期閒置時間』的幾個 tier 裡，選最慢的」
來源說：Ambar 比的是搬出去加搬回來的時間，再加一段安全餘裕，要短於預期剩下的閒置時間。論文量到 container 的記憶體到磁碟來回要 3.5–4.9 秒，和一次 LLM call 差不多。　https://arxiv.org/html/2611.35212 §4.1、§3.2
為什麼不是我看錯：課程筆記（slides/l15-notes.md 第 258 行）寫的就是只算 restore，頁面照抄；論文正文兩處都寫 reclaim and restore。這一堂第 4 章算 swap 也是算兩趟。
讀者會弄錯什麼：等 model 的 sandbox 被放到來不及回來的 tier，下一個 tool call 要等。
建議改成：「在『搬出去再搬回來的時間，加一點餘裕，仍短於預期閒置時間』的幾個 tier 裡，選最慢的」
把握：高

## 過頭｜#i6 ¶13（同一個前提還缺在：#i8 表4 列3 ‹做法›）
頁面寫：「記憶體有壓力時，釋放閒置 session 的 sandbox，工作目錄留著……代價是 process 沒了，agent 開著的開發伺服器或互動式 shell 要能重啟。TenonAgent 用這個做法；作者的測試裡，oversubscribe 到 8.6 倍時任務仍然全部成功。」
來源說：TenonAgent 不會放掉每一個閒置的 sandbox。上一個動作如果留下還要用的 process 或連線（論文舉的例子就是互動式 shell 與背景服務），這個 sandbox 標成 resident_only，記憶體再緊也不拆；它也不負責把 process 重啟。8.6 倍是 10 秒內集中送進來的一批任務，分子是全部任務的最高用量總和，放不下的動作會排隊；論文寫明這量的是撐不撐得過 burst，不是穩定流量的 throughput。　https://arxiv.org/html/2611.00051 §3.3、§3.4、§5.4 附近的圖 13
為什麼不是我看錯：頁面說「要能重啟」，讀者會理解成「拆掉，之後自己重啟」；論文是「不能拆就不拆」。
讀者會弄錯什麼：把開著開發伺服器的 sandbox 拆掉，agent 下一步就壞了；或照 8.6 倍去配一台長期滿載的伺服器。
建議改成：「代價是 process 沒了，所以只能放掉沒有 process 要留的 sandbox；agent 開著開發伺服器或互動式 shell 的，要留著。TenonAgent 用這個做法，再加上每個 tool call 開始前先看記憶體夠不夠，不夠就排隊；作者的測試裡，10 秒內湧進的任務最高用量合計到記憶體的 8.6 倍，仍然全部成功。」表4 列3 改「釋放閒置、又沒有 process 要留的 sandbox，需要時重建；……」
把握：高（機制）；中（8.6 倍的讀法）

## 過頭｜#i6 ¶19
頁面寫：「每一份各開一個 sandbox，各佔幾 GB 記憶體，幾百份就放不下。BunshinRL 用圖右的 copy-on-write fork，作者量到記憶體的最高用量最多少 43%。」
來源說：43% 是在 WebArena 上和 AgentENV 比，AgentENV 是 microVM，本來就用 copy-on-write 共用記憶體。和「每一份各存一份」的 CRIU 比，OSWorld 上是少 30%；WebArena 上 CRIU 整批放不下、縮小批次後才跑得動，BunshinRL 跑整批仍少 36%。　https://arxiv.org/html/2611.10453 §5.1、§5.2
為什麼不是我看錯：前一句講的是各開一份，43% 的對照組不是它。數字本身和摘要一致。
讀者會弄錯什麼：以為從各開一份改成 copy-on-write 省 43%。
建議改成：「……作者量到，和每一份各存一份記憶體的做法比，最高用量少 30%。」
把握：高

## 過頭｜#i6 ¶18
頁面寫：「機器壞了要能從最近的狀態接著跑……兩件事都要常常存檔……DeltaBox 把存一次壓到約 11 毫秒，退回一次約 2 毫秒」
來源說：約 11 毫秒是凍結檔案層、加上在記憶體裡 fork 一份凍結的 process；寫成可以撐過當機的那一份在背景另外做，不算在內。約 2 毫秒也只在那份凍結的 process 還留在記憶體時成立，被清掉後要從 image 還原，約 9 毫秒。　https://arxiv.org/html/2605.22781 §4.2.1、表 3
為什麼不是我看錯：兩個數字和摘要一致；問題是這一段開頭講的是機器壞掉，記憶體裡的那一份那時已經沒了。
讀者會弄錯什麼：以為 11 毫秒之後就算存好了，機器壞掉也救得回來。
建議改成：「DeltaBox 先在記憶體裡留一份，存一次約 11 毫秒，退回一次約 2 毫秒，比整份複製少一到兩個量級；機器壞掉時要靠的那一份，在背景另外寫出去。」
把握：中高

## 過頭｜#i6 ¶10
頁面寫：「一看出 model 正要呼叫 tool，就先開 sandbox……等它輸出完，sandbox 也好了。SpecBox 用這個做法，作者量到……P99 最多是 on demand 的 2.9 分之一，記憶體的最高用量比全部 reserve 少 45.9%。」
來源說：三處。（1）不一定來得及：論文量到多數 sandbox 開機 2–4 秒，大的到約 20 秒，比剩下的輸出久，所以 SpecBox 另外預測下一步要用哪一種、更早開。（2）2.9 倍是整個系統的結果（QPS 20 時 88.7 秒對 257.2 秒），裡面還有重用 tool 的結果與不經網路傳資料；單獨量重用結果這一項，平均等待就少到 2.91 分之一。（3）45.9% 是摘要的數字，但同一段內文給的最高用量是 80.6 與 49.4 GiB，重算是少 38.7%，論文自己對不上。　https://arxiv.org/html/2607.23933 圖 2、§3.2、§5.2.2、§5.2.3、表 4
為什麼不是我看錯：〈查閱〉那一列有寫預測下一個 sandbox，但這一段把整個結果掛在「邊輸出邊開」上。45.9% 可能是某一個 QPS 的差，論文沒說。
讀者會弄錯什麼：只做 prewarm，就期待 P99 變成三分之一。
建議改成：「等它輸出完，sandbox 多半也好了；開機要十幾秒的大環境來不及，要更早猜。SpecBox 用這個做法，再加上預測下一步要開哪一種、重用 tool 的結果；作者量到整套合起來，一個 session 從頭到尾的時間（end-to-end latency），P99 最多是 on demand 的 2.9 分之一，記憶體的最高用量比全部 reserve 少約四成。」
把握：高（1、2）；中（3）

## 過頭｜#i6 ¶17
頁面寫：「結論是使用者和 agent 都缺兩樣東西：一個指令會動到哪些檔案的資訊，以及事後撤銷的能力。……不同意就整層丟掉，補上第二樣。」
來源說：第二個缺口是控制，包含事前擋住和事後復原兩半。論文特別指出讀走的密碼撤不回來，所以 YoloFS 除了 staging 還有第三個機制：讀到沒允許過的路徑時先擋下來問使用者。　https://arxiv.org/html/2604.13536 §3.6、§4.1、§5.4
為什麼不是我看錯：這一段前面限定在「刪掉或覆寫資料」，但後面寫的是論文的結論，而且說兩樣都補上了。〈查閱〉那一列有提到存取權限可以邊跑邊調，正文沒有。
讀者會弄錯什麼：照 ¶20 先做 undo，以為檔案這一塊的風險都顧到了；agent 讀走 SSH key 時，staging 沒有用。
建議改成：「……以及控制的能力，包括事前擋住和事後撤銷。……不同意就整層丟掉，補上事後撤銷；讀走的密碼收不回來，那一半要靠存取權限事前擋。」
把握：中高

## 過頭｜#i7 ¶9
頁面寫：「Model 每輸出一個 token，都要把整份 weights 從 GPU 記憶體讀一遍，慢在搬資料」
來源說：只對 dense model 成立（這一堂的 Llama 3 70B 是）。MoE 的每個 token 只用挑中的幾個 expert，batch 小時只讀那幾份。同一個說法在 l12 已報（notes/fact/out/l12-1.md，#i1 ¶4）。　docs/l09.html 第 5 章
為什麼不是我看錯：這一章是整門課的回顧，寫成所有 model 的通則，沒有提 dense 或 MoE。
讀者會弄錯什麼：拿總參數估 MoE 的 decode 時間，batch 小時高估好幾倍。
建議改成：「Model 每輸出一個 token，都要把整份 weights 從 GPU 記憶體讀一遍（MoE 只讀挑中的 expert），慢在搬資料」
把握：中高

## 連結失效｜#wrap〈原文出處〉的「Gateway API Inference Extension 的 EndpointPickerConfig」（不在 #i6–#i8；撐的是 #i2 code1，由 l15-1 判）
舊網址：https://gateway-api-inference-extension.sigs.k8s.io/guides/epp-configuration/config-text/ 　404
現在的狀況：Endpoint Picker 的程式和設定已經從這個專案搬到 llm-d Router，原專案只留 InferencePool API，官網請 production 的使用者改用 llm-d-router。
- 現在的文件（建議換成這個）：https://github.com/llm-d/llm-d-router/blob/main/docs/architecture.md 。`kind: EndpointPickerConfig`、`plugins`、`schedulingProfiles`、`pluginRef`、`weight`、`prefix-cache-scorer` 都還在；scorer 依 weight 加權，分數最高的入選。`apiVersion` 改成 `llm-d.ai/v1`。`queue-scorer` 這一頁沒有出現，在同一個 repo 的 docs/operations.md。
- 舊頁的原文（要維持原出處時用）：https://github.com/kubernetes-sigs/gateway-api-inference-extension/blob/v1.3.0/site-src/guides/epp-configuration/config-text.md 。頁面 YAML 用到的欄位與兩個 scorer 都在，queue-scorer 寫明排隊越少分數越高。
連帶：#i2 code1 說明寫「Kubernetes 的 Gateway API Inference Extension」，現在應寫「llm-d Router（原本在 Kubernetes 的 Gateway API Inference Extension）」。頁面的 YAML 省略了 apiVersion，內容不必改。
把握：高

## 重開過的來源
- https://arxiv.org/html/2607.23933 　SpecBox v2：QPS 20 時 88.7 對 257.2 秒；最高記憶體 80.6 對 49.4 GiB（內文寫 45.9%，重算 38.7%）；開機 2–4 秒、大的約 20 秒
- https://arxiv.org/html/2611.22171 　Readie v1：圖 3a 17.4 秒（下載 15.0）與圖 3b 0.29–0.42 秒是不同的 image 與測試
- https://arxiv.org/html/2611.00051 　TenonAgent v1：restart-safe 才拆，否則 resident_only；8.6 倍是 10 秒的 burst
- https://arxiv.org/html/2611.35212 　Ambar v1：比的是 reclaim 加 restore 加餘裕；5.9 倍對不回收的 baseline；P99 +6.3% 是 SWE-agent
- https://arxiv.org/html/2604.13536 　YoloFS v5：兩個缺口是資訊與控制（事前擋、事後復原）；三個機制
- https://arxiv.org/html/2604.28138 　Crab v1：超過 75% 的 turn 是 stateless，例子是讀檔；圖 13 最低的一組約 70%
- https://arxiv.org/html/2605.22781 　DeltaBox v3：10.83 ms 不含背景的 CRIU dump；template 被清掉後還原 9.29 ms
- https://arxiv.org/html/2611.10453 　BunshinRL v2：43% 對 AgentENV（WebArena），對 CRIU 30%（OSWorld）、36%（WebArena，CRIU 批次較小）
- https://arxiv.org/html/2407.00023 　Preble v2：E2 規則（命中比剩下的長就 exploit）在 §3.2，補上來源紀錄寫「摘要沒有寫」的那一點
- https://arxiv.org/html/2602.06502 　DualMap v1：先選重用多的，TTFT 會超過 SLO 時改選 load 低的
- https://arxiv.org/html/2607.08565v4 　SMetric 現在是 v4（2026-12-15），做法沒變；摘要多了 disaggregation 下 peak prefill TPS +9%
- https://arxiv.org/html/2603.13358 　PPD v2：每個 request 算分；單一 prefill 48% 對 2%，同時 4 個是 57% 對 21%
- https://arxiv.org/html/2602.13692 　ThunderAgent v3：Pause、Restore 在 §4，優先暫停正在跑 tool 的；補上「做法取自 slides」那一點
- https://arxiv.org/html/2604.25899v2 　Pythia 現在是 v2（2026-05-14），這次讀到原文：§4.2.2 依預期剩下的距離排，加上避免下游閒置
- https://arxiv.org/html/2603.18897v4 　PASTE 現在是 v4（2026-12-14）：摘要數字改成 task 時間少 19%–46%、tool 等待少到 2.08 分之一（正文沒用數字）
- https://arxiv.org/html/2402.01869 　InferCept v2：式 1–3，discard 與 swap 都含別的 request 的記憶體
- https://arxiv.org/html/2511.02230 　Continuum v7：§4.3，TTL 內的 request 優先，其次才是 session 到達的先後
- https://arxiv.org/html/2609.28870 　When Fancy Eviction Fails v3：HBM 小時用 block，大的 pool 可以用 session
- https://arxiv.org/html/2609.32278 　RR-Evict v2：輪流丟 tail chunk
- https://arxiv.org/abs/2611.00391 　Penelope 現在是 v2（2026-12-15），全文只有 v1 的 HTML；做法沒變，GPU 加 CPU 兩層時 TTFT 最多 −76%、JCT −60%
- https://arxiv.org/html/2601.22705 　CONCUR v1：AIMD，依 cache 的壓力訊號調同時在跑的 agent 數
- https://arxiv.org/html/2611.02543 　BASIN v1：§6.3 優先序含大小，§6.4 先 park、長期超載才 shed，最多 2.2%（模擬）
- https://arxiv.org/html/2502.13965 　Agentix 的舊版（當時叫 Autellix）：累計服務時間、critical path；NSDI 的 PDF 這次沒有重讀
- https://www.usenix.org/conference/osdi26/presentation/zhang-dingyan 　LMetric 摘要相符
- https://www.usenix.org/conference/osdi24/presentation/lin-chaofan 　Parrot 摘要相符
- https://papers.neurips.cc/paper_files/paper/2025/hash/b7971d31a7d5eb0f1eed2f8f6f368195-Abstract-Conference.html 　KVFlow 摘要相符
- https://agent-sandbox.sigs.k8s.io/docs/getting_started/overview/ 　SandboxWarmPool、SandboxClaim 都還在
- https://github.com/llm-d/llm-d-router/blob/main/docs/architecture.md 　EndpointPickerConfig 現在的文件，apiVersion 是 llm-d.ai/v1
