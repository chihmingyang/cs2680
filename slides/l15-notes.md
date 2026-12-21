# L15 slides 逐頁筆記

- 來源：https://cs2680.com/slides/14_agent_serving.pdf（2026-12-02，Systems for Agents，講者 Juncheng Yang）
- 頁數：60（PDF 檢視器的頁數，封面 = 1）
- 整理：2026-12-20，WebFetch 逐頁整理一次，再用較窄的 prompt 分四段補問（routing＋scheduling、prefix cache、sandbox、回顧）；內容是 paraphrase，不是原文
- 用途：寫文章時取事實。v7 的文章不寫頁碼，這裡的頁碼只供對照。

註：p.3 的 agenda 第一項是 quantization (cont.)，但這份 deck 裡沒有 quantization 的頁（內容在 L14）。p.2 是 poster logistics，不寫。回顧一節有一頁沒有可擷取的文字（slides 頁尾的編號在 "Two parts" 之後跳了一號，兩次 WebFetch 都讀不到，可能是圖或課程地圖）；因此 p.57 之後這裡的頁碼和 PDF 檢視器可能差一頁。slides 的公式裡乘號被擷取成亂碼（ʮ），依上下文是 ×。

=== Page 1 ===
Cover. "Modern AI Systems: Agents and System Optimizations"，Juncheng Yang。Lecture: "Systems for Agents"。Harvard MaDSys · course.agentic-system.org。

=== Page 2 ===
Logistics：poster presentations（兩場；每人 review 6 張 poster）。不寫進文章。

=== Page 3 ===
Today：quantization (cont.)；systems and LLM serving for agents（routing and load balancing、scheduling and orchestration、prefix cache、sandbox）；semester review。

=== Page 4 ===
Agents break chat-serving assumptions。四列（chat 的假設 → agent 的實際）：
- Context：短、大多是新的 prompt → 每次重送一份越來越長的 history
- Arrivals：平穩 → 一陣突發，接著長的 tool pause
- Dependencies：每個 request 獨立 → 等前面 call 的輸出
- Work location：所有工作都在 model 裡 → tool 在 sandbox 裡保存狀態

=== Page 5 ===
Agent serving: four decisions on every turn。每個 agent turn 穿過四層，fairness 橫跨四層。流程：agent 發出 LLM call → 1 Routing（哪一台 engine？）→ 2 Scheduling（哪個 call 下一個跑？）→ 3 Prefix cache（哪些 KV cache 留在 GPU？）→ 4 Sandbox（tool 在哪裡跑？）→ tool result 回來，下一個 turn 從 1 開始。
[Figure: 一個 agent turn 穿過四層、再繞回 routing 的流程圖。]

=== Page 6 ===
Routing: a session's cache is on one replica。Request serving：每個 request 送到 load 最低的 replica（三台：busy、idle、half load）。Agent serving：一個 session 在 turn 5，context 40K tokens。Replica 1 idle、沒有 cache；Replica 2 有這份 context、但 busy；Replica 3 half load、沒有 cache。選擇：在 replica 2 等著重用，或去別台重算。

=== Page 7 ===
Scheduling: calls are steps of a program。Request serving：queue 依到達順序（A、B、C、D），照到達或大小排。Agent serving：長的 Program P 與短的 Program Q，各自 LLM 與 tool 交替。Q 的 LLM call 排在 P 後面；一步延遲，整個 program 延遲。

=== Page 8 ===
Prefix cache: context goes cold during tools。Request serving：LRU 的 GPU KV cache 放 prompt A（最新）、B、C（最舊）；A 用過不久又來，命中，LRU 有效。Agent serving：Agent A 跑一個 LLM call，接著一個 8 s 的 tool call。這段時間 cache 裡是 Agent C（最新）、Agent B、Agent A（最舊）。A 被 evict，回來時要重算。

=== Page 9 ===
Sandbox: every agent holds its own machine。Request serving：request 只需要 model，call 結束後不留東西。Agent serving：agent A 的 sandbox 整個任務期間保存 files、processes、memory。工作是一陣一陣的（model、tool、model、tool），model 在想的時候 sandbox 閒置。

=== Page 10 ===
Section：Routing and Load Balancing。Preble、LMetric、DualMap、SMetric、PPD。

=== Page 11 ===
Where a request runs sets its cost。一個 cluster 跑同一個 model 的很多 instance，router 替每個 request 選一台。TTFT 三部分：queue（隨 instance 的 load 成長）、prefill（只算這台 KV cache 裡沒有的 token）、skipped（已經 cache 的 token 跳過）。Cache hit 只在持有它的那台 instance 上省 prefill。共用的 system prompt、tool schema、文件、chat history 讓「放哪一台」變重要。
[Figure: Requests → Router → Instance 1／2／3（各有 KV cache）；TTFT 的長條：Queue｜Prefill (missed tokens)｜Skipped。]

=== Page 12 ===
Cache reuse and load balance conflict。Route by prefix（cache affinity）：prefix-A 的 request 都命中，但 instance 1 變成 hotspot，queue 變長。Route by load（load balance）：queue 平均，但每台都重算 prefix A、各存一份。

=== Page 13 ===
Routing to improve performance。五篇分兩組。Weigh cache against load：Preble（cached prefix 比其餘長才重用）、LMetric（new prefill tokens × batch size）、DualMap（每個 prompt hash 到兩台候選）。Route by turn：SMetric（新 session 攤開、後續 turn 留在一起）、PPD（後續 turn 在 decode node 上跑）。

=== Page 14 ===
Preble: reuse the cache only when it pays。跟著 cache 走會把 request 堆到一張 GPU；只看 load 會丟掉重用。規則：
- g* = cached match 最長的 GPU
- if hit(r,g*) > miss(r,g*): 送去 g*（exploit）
- else: argmin_g load + evict + prefill(r,g)（explore）
兩層：E2 placement 用全 cluster 的 prefix tree 比 cached 與 missed tokens；Rebalance 搬 load、複製熱門 prefix、混合 prefill-heavy 與 decode-heavy 的工作。每張 GPU 上：等待的 request 依 hit ratio 分組，各有 slot quota。

=== Page 15 ===
LMetric: multiply cache and load。一般 router 把 cache 與 load 兩個訊號加權相加，權重要重調。LMetric：score = P × B，route(r) = argmin_i P_i(r) × B_i。P = 扣掉 cache hit 之後要 prefill 的新 token（含已排隊的 prefill）；B = 目前的 batch size（decode 的 load）。權重會消掉：w·P1·B1 < w·P2·B2 ⇔ P1·B1 < P2·B2，所以不用調。
例子：4,000-token 的 prompt，兩台 instance。Instance 1：P = 500、B = 40，score 20,000（有 prefix 但很擠）。Instance 2：P = 4,000、B = 4，score 16,000（勝）。若 instance 1 的 B = 20，score 10,000，cache hit 勝。
出處："Simple is Better: Multiplication May Be All You Need for LLM Request Scheduling"。

=== Page 16 ===
DualMap: two hashes, two candidates。一個 prefix 一個 hash：保住 cache，但熱門 prefix 堆在一台；隨機：load 平均但丟掉 cache。DualMap：
- c1, c2 = h1(prefix), h2(prefix)
- i = cache hit 較多的候選
- if TTFT(i) > SLO: i = less_loaded(c1, c2)
護欄：SLO-aware pick；hotspot rebalance（把等待中的 request 從過載的 instance 搬走）；dual hash rings（增減一台 instance 只重排鄰居）。圖例：Prefix A、B；Inst. 2 cache hit、Inst. 5 busy、Inst. 7 cache hit。

=== Page 17 ===
SMetric: spread new sessions, keep turns together。Agent session 每個 turn 重送越來越長的 history；agent 的 prompt token 有 80% 以上可重用。
- if len(msgs) == 1（第一個 turn）：i = argmin_i P_i × B_i（同 LMetric）
- else：i = argmax_i local_hit(r, i)（上一個 turn 跑的那台）
黏住的那台會超過 SLO 時，session 搬家，history 從 global tier 取。沒有 session ID 時用 message 數判斷是第幾個 turn。Global tier：共用的 CPU 記憶體池，任何 instance 都能取回 history。

=== Page 18 ===
PPD: run follow-up turns on the decode node。PD disaggregation 把每個 turn 都送到 prefill node，重算 history 再送一次 KV。PPD 讓持有 history 的 decode node 自己跑一段短的 append-prefill。量測：append-prefill 讓同時在跑的 decode 慢約 2%；完整的 prefill 慢約 48%。Turn 1：prefill node → KV copy → decode（同 PD）。Turn 2+：path = argmin(PD, append-local)，權衡 TTFT 與 TPOT 的 SLO 優先序、load、節點配置。

=== Page 19 ===
Summary: routing and load balancing（paper｜routes by｜balances｜keeps locality by）：
- Preble｜prefix tree + load cost｜GPU compute｜hit > miss 時 exploit
- LMetric｜P × batch size｜prefill + decode｜新 prefill token 較少
- DualMap｜two prompt hashes｜two-choice load｜同 prefix 同一對
- SMetric｜turn number + hit｜new sessions｜後續 turn 黏住
- PPD｜per-turn decision｜P vs. D pools｜decode 上 append-prefill
Common thread：每個 router 都在「重算 prefill」與「排隊等待」之間取捨；差別在路由的單位（request、session、turn）與平衡的資源。

=== Page 20 ===
Section：Scheduling and orchestration。Agentix、ThunderAgent、Parrot、Pythia、PASTE。

=== Page 21 ===
Agent serving: engines see calls, not programs。Agent 是 program：互相依賴的 LLM call、tool pause、fan-out、join。Engine 收到的每個 call 都是匿名的獨立 request：沒有 program ID、沒有依賴、tool pause 之前沒有預告。Engine 照到達順序 batch、照 recency evict。引 Agentix（Luo et al., 2026）、ThunderAgent（Kang et al., 2026）。
[Figure: 左「What the agent runs」：plan、tool、LLM、LLM、LLM、join；右「What the engine sees」：七個匿名的 call。]

=== Page 22 ===
Program blindness: what engines lose。四樣缺的資訊，各造成一種浪費：
- Program priority：短 program 排在長 program 後面。Agentix、ThunderAgent、Pythia。
- State across tool pauses：暫停中的 KV 閒置在 GPU，或回來時重算。ThunderAgent、InferCept、Continuum。
- Call dependencies and shared prefixes：有依賴的 call 要等 client 一個來回。Parrot、Pythia。
- Tool time on the critical path：下一個 call 可預測時，model 仍等每個 tool。PASTE。
引 Parrot（OSDI 2024）、InferCept（ICML 2024）、PASTE（2026）。

=== Page 23 ===
Agentix: rank calls by program history。逐 call 排序：短 program C 排在長 program A、B 的下一個 call 後面（A call 6、B call 4、C call 1）。逐 program：C call 1、A call 6、B call 4。
- svc(p) = program p 到目前用掉的 GPU 時間
- ATLAS：svc(p) = p 各 thread 的最大值（平行的 program 看最忙的 thread）
- 從 argmin_p svc(p) 取 call 來跑；MLFQ bins
另外：長的 call 送到持有它 KV cache 的 engine（locality）。

=== Page 24 ===
ThunderAgent: schedule programs instead of requests。現況：inference engine 與 tool orchestrator 各自逐 request 排程，暫停的 agent 的 cache 被 evict、回來再 refill。ThunderAgent 把每個 workflow 包成一個 program，擁有自己的 KV cache、tool 環境、placement。prog = {id, ctx_len, tools, node, phase}。KV 不夠時暫停整個 program（不是個別 call）；program 留在 cache 附近；resume 之前非同步重建 tool 環境。
[Figure: per request：LLM、tool、refill、LLM；per program：LLM、tool、LLM、saved。]

=== Page 25 ===
Parrot: semantic variables expose structure。App 用具名的片段組 prompt；Parrot 的 API 把它們當 semantic variable 送出，service 因此看得到依賴與共用文字。例：Call 1 寫 {summary}，Call 2 讀 {summary}，Call 3、4 共用 {system prompt}。共用 prefix 只 prefill 一次；{summary} 不必回 client 一趟。
- s = call1(doc)  # 輸出 {summary}
- call2(s) 在 s 準備好時於 service 內執行
- prefix key = hash(到變數為止的文字)
Service 得到：依賴（相依的 call 接著跑）、共用文字（在變數邊界 hash）、end-to-end 目標（由最終輸出推每個 call 的 latency／throughput 目標）。

=== Page 26 ===
Pythia: workflow position sets priority。Multi-agent workflow 走固定的 role graph。例：planner（剩 3 個 call，第 4 個跑）→ coder（剩 2，第 3）→ tester（剩 1，第 2）→ reviewer（最後一個 call，第 1 個跑）。priority：remaining(r) 最小的先。步驟：gateway 在 critical path 之外 profile workflow graph 與每個 role 的典型輸出長度；每個 request 標上 graph 位置與預期輸出；依剩餘工作排序，並提前暖 cache、scale model。

=== Page 27 ===
PASTE: run the next tool before it is called。Agent 的 loop：generate、等 tool、generate。PASTE 從重複出現的 pattern 預測下一個 tool call，在 model 還在寫的時候先跑；未確認的結果不會進到 agent。
- on tool call t_k：預測 t_k+1 與參數
- args_k+1 = f(先前 call 的輸出)
- 隔離執行；命中就重用，否則丟掉
步驟：mine patterns（哪個 tool 接哪個、參數從哪來）；speculate；co-schedule（調節回來的 session 的步調，GPU queue 不至於變長）。

=== Page 28 ===
Summary（system｜recovers｜key mechanism）：
- Agentix｜priority｜依 program 已得的 service 排 call
- ThunderAgent｜priority、KV state｜排整個 program
- Parrot｜dependencies｜API 裡的 semantic variable
- Pythia｜priority｜由 graph 得到剩餘工作
- PASTE｜tool time｜提前跑預測的 tool
Common thread：program 的知識移進 serving 層，從流量推斷，或由 app 宣告。

=== Page 29 ===
Section：Prefix cache。InferCept、Continuum、KVFlow、When Fancy Eviction Fails、RR-Evict、Penelope、CONCUR、BASIN。

=== Page 30 ===
Prefix cache: each turn reuses the agent's growing history。每個 call 重送整份 history；有 cached KV 就只需 prefill 新 token。History 總量超過 GPU 記憶體時，有些要 evict、之後重算。Call 1 = system + new；Call 2、3 = system + history + new。Engine 的決定：暫停的 agent 的 KV 留不留；用什麼指標排 eviction；evict 哪一段（開頭、結尾、一截）；同時跑幾個 agent。vLLM 與 SGLang 對 cached prefix 用 LRU，而且來者不拒（Liu et al., 2026；Lu et al., 2026）。

=== Page 31 ===
LRU fails agents in four ways。LRU 是好的基礎，但 GPU 記憶體滿了之後，它的缺口讓 agent 重算：
- Recency works, with blind spots：上次使用很能預測重用，但只命中一次的 prompt 賴著不走、深的 miss 比較貴。→ When Fancy Eviction Fails
- It wipes out whole agents：每個 turn 碰整份 history，所以 LRU evict 整個 agent。→ RR-Evict
- It cuts the costliest tokens：eviction 從 history 的尾端修剪，那裡的 token 重算最貴。→ Penelope
- It admits too many agents：超過記憶體上限後，每多一個 agent，throughput 反而下降。→ CONCUR、BASIN
引 Liu et al., 2026；Pan et al., 2026；Fan et al., 2026；Chen et al., 2026；Lu et al., 2026。

=== Page 32 ===
Eight prefix-cache papers from four angles。
- Tool pauses：InferCept（keep or swap KV）；Continuum（暫停的 KV 給 TTL）；KVFlow（依下次使用 evict）
- Which metric：When Fancy Eviction Fails（LRU 接近最好的 online policy，修補它）
- Which part：RR-Evict（每個閒置 agent 各修一點）；Penelope（evict history 的開頭、留昂貴的結尾）
- How many agents：CONCUR（依 cache 的回饋收 agent）；BASIN（admission 設預算，surge 困不住 engine）

=== Page 33 ===
InferCept: handle KV state during tool pauses。每次 pause，engine 選浪費最少 GPU 記憶體的做法：
- Preserve：KV 留在 GPU，閒置時佔著。成本 = KV_mem × tool_time。
- Discard：KV 釋放，回來時重算。成本 = re-prefill。
- Swap：KV 複製到 CPU。成本 = copy out + copy in。
短的 pause 留；長的 swap 或 discard。釋出的 GPU 記憶體服務更多 request。估計值來自 context 長度與預期的 tool 時間。這一頁沒有數字。

=== Page 34 ===
Continuum: pin KV with a time-to-live。Engine 在別人排隊時就 evict 剛結束的 call 的 KV，即使 agent 幾秒後回來。Continuum：
- on tool call：t = predict_duration(tool)
- reload_cost > wait_cost 時，把 KV pin 住一段 TTL
- 回來的 turn 排在新 program 前面（program-level FCFS）
KV 在 tool 期間留在 GPU；tool 超過 TTL 就釋放。Tool 的時間由過去的 call 預測；TTL 由 reload 成本對上「留著讓別人多排隊」的成本決定。
[Figure: Evict at end：LLM、tool、requeue、LLM；Continuum：LLM、tool、LLM、saved。]

=== Page 35 ===
KVFlow: evict by steps until next use。LRU 會在 workflow 快要再叫某個 agent 之前，剛好把它的 cached prompt evict 掉。例：循環的 workflow，Planner 現在跑、Searcher 下一個、Coder 2 步後、Reviewer 3 步後；循環裡最舊的 cache 最快被用到，LRU 在這裡是錯的。
- steps(a) = agent a 下次執行前還有幾步
- node.steps = 共用這個節點的 agent 的最小值
- 先 evict steps 最大的；預先載入下一個
步驟：Agent Step Graph；node-level eviction（共用 prefix 取最近的值、會變的 suffix 先丟）；overlapped prefetch（背景從 CPU 載回接下來的 agent 的 cache）。

=== Page 36 ===
When Fancy Eviction Fails: keep LRU, patch its blind spots。兩家公司的 production trace，超過 20 billion tokens，重播 14 種 eviction policy。為 web 與 storage cache 設計的 policy 在 prefix cache 上幾乎贏不了 LRU。三個修補：
- One-hit prompts（多數不再回來）→ 快速降級
- Uneven miss cost（越深越貴）→ 先 evict 便宜的 miss
- Skewed sessions（少數 session 佔多數 KV）→ 單位配合 cache 大小
Recency 為什麼有效：活躍的 session 以規律的間隔回來，上次使用能預測下次。Offline optimum 仍大幅勝過 LRU，還有空間。

=== Page 37 ===
RR-Evict: spread eviction across idle agents。LRU 在每個 call 把 agent 的整份 history 一起刷新，壓力下會把少數 agent 整個 evict。RR-Evict：候選依 agent 分組；round-robin 從每個閒置 agent 的尾端各修一個 1,024-token 的 chunk；app 回報已完成的 agent，它們的 cache 最先 evict。例：四個閒置 agent（A–D）要釋出四個 chunk；LRU 下 agent A 整份重算，RR-Evict 下每個 agent 都留著 prefix。

=== Page 38 ===
Penelope: evict a history's start, keep its end。後面的 token attend 到前面全部，重算最貴。Penelope 從 private history 的開頭 evict，留最近的結尾。例：一個 agent 的 history 要 evict 30%；圖比較「Tail first」（prompt｜kept｜evicted）與 Penelope（prompt｜evicted｜kept）。早的 token 只 attend 到短的 context，被 evict 的那段重建便宜。
- victim = LRU(histories)
- 回來時的 layout = [prefix | gap | suffix | new]
- recompute(gap)，suffix 的 KV 重用
步驟：用 LRU 挑 victim；保留共用 prefix，從最早的 private 位置釋放 block；只重算缺的那段。

=== Page 39 ===
CONCUR: admit agents by cache feedback。Batch 的 agent 執行：history 越積越多，直到 hit rate 崩潰而記憶體仍是滿的（middle-phase thrashing：記憶體滿、hit 崩、agent 越多 throughput 越低）。CONCUR 像 TCP congestion control 那樣收 agent：慢慢加、快速退。healthy = hit_rate > h and util < u；healthy 時 window += 1；hit 掉了就大幅縮 window，暫停的 agent 保留狀態。h、u 是符號，沒有數字。
[Figure: 一批 agent 從頭到尾：Admit all 的 warm-up → thrashing → drain；CONCUR：steady progress、saved。]

=== Page 40 ===
BASIN: budget admissions after a surge。Surge 之後，eviction 拖慢每個 call，session 賴著，load 降回來之後服務仍然是降級的。BASIN 依記憶體預算收 session，讓 cache 留在懸崖以下。圖：線上服務，10 分鐘的 surge；LRU + FCFS：normal → surge → still degraded；BASIN：normal → surge → shed → normal。active context 到 cache 的約兩倍時，hit rate 從 0.95 掉到約 0.3。步驟：budgeted admission、固定 priority（收進來的 session 保有順位、做完離開）；reserve the peak（預測的 peak context 放得下才收）；shed and extend（多的擋在外面，並用閒置的 decode 記憶體當 cache）。出處："When Cache Pressure Becomes a Trap: Metastability in Agent Serving"。

=== Page 41 ===
Eight prefix-cache papers, side by side（system｜decision｜key mechanism）：
- InferCept｜tool pauses｜keep、drop、swap 三選一，選浪費最少的
- Continuum｜tool pauses｜暫停的 KV pin 住預測的 tool 時間
- KVFlow｜tool pauses｜evict 下一步最遠的 agent
- Fancy Eviction｜which metric｜留 LRU；one-hit 降級；計入 miss 成本
- RR-Evict｜which part｜輪流從閒置 agent 取小的尾端 chunk
- Penelope｜which part｜evict 開頭、留昂貴的結尾
- CONCUR｜how many agents｜依 hit rate 增減收進來的 agent
- BASIN｜how many agents｜在 cache 預算內收；surge 後 shed
Common thread：把 cache 看成 agent 共用的，不是 request 共用的。追蹤每個 agent 會失去什麼、哪些 token 重建最貴、放得下幾個 agent。

=== Page 42 ===
Section：Sandbox and tool execution。SpecBox、Readie、TenonAgent、Ambar、YoloFS、Crab、DeltaBox、BunshinRL。

=== Page 43 ===
Agent sandbox: a stateful machine that mostly waits。每個 agent 有一個隔離的環境（container 或 microVM），tool 在裡面跑：shell、files、tests、browser。它活整個任務，tool call 之間保留狀態。三個性質：Stateful（files、packages、services 留著）；Mostly idle（tool 一陣一陣地跑，多數時間在 model 與 user 身上）；Bursty（build 會讓記憶體尖起來；RL training 一次要幾千個）。引 DSec（DeepSeek, 2026）、Sandman（Yan et al., 2026）。
[Figure: agent loop 的時間軸：LLM（model generates）、tool（runs in the sandbox）、user（waiting for the user）；sandbox 的記憶體整個任務期間都佔著，閒置時也是。]

=== Page 44 ===
Sandbox provisioning: reserve, start late, or oversubscribe。三種簡單的 policy 與代價：
- Reserve for the peak：每個 sandbox 都以 peak 大小暖著。代價：多數時間記憶體閒置，一台 server 放不了幾個 agent。
- Start on demand：tool call 來了才建。代價：cold start 落在每一步的 critical path。
- Oversubscribe：塞進比 peak 記憶體允許的更多 agent。代價：尖峰同時發生時 OOM kill、任務重試。
Fleet 規模：一次幾千個 create 壓垮 cluster；取消的 job 漏掉沒回收的 sandbox。真實檔案：agent 以使用者的檔案權限跑指令，可能刪除或覆寫資料。引 SpecBox（Zhang et al., 2026）、TenonAgent（Zhang et al., 2026）、YoloFS（SOSP 2026）。

=== Page 45 ===
Eight papers solving four problems：
- Hide start-up（cold start）：SpecBox（依 model 的 streaming 輸出預熱）；Readie（clone 學到的 startup snapshot）
- Free idle memory（閒置或 OOM）：TenonAgent（釋放閒置 sandbox、調節成長）；Ambar（閒置記憶體分層或壓縮）
- Undo side effects（狀態遺失）：YoloFS（每個檔案改動都 stage 與 snapshot）；Crab（只 checkpoint 有改狀態的 turn）
- Fork and roll back（分岔太慢）：DeltaBox（毫秒級 checkpoint 與 rollback）；BunshinRL（每個 rollout fork 一份活的 workspace）

=== Page 46 ===
SpecBox: start the sandbox while the model is still writing。On-demand 省記憶體，但每個 tool call 前多一段 cold start。SpecBox 預測下一個 sandbox 並提早 boot。一步之內：讀 streaming token，tool intent 一出現就 boot，不等生成結束、call 被 parse。跨步：從過去的 trace 挖出 sandbox dependency graph 預測下一個（next = DepGraph(prev)；warm ≤ budget）。
[Figure: On demand：LLM、boot、tool；SpecBox：boot 與生成重疊，saved。]

=== Page 47 ===
Readie: clone a learned snapshot instead of booting fresh。全新的 code sandbox 要 pull image、裝套件才能跑。Readie 留一小組預熱好的 snapshot，clone 一個。一次測試：custom image 要 17.4 s 才 ready，snapshot 是 0.29–0.42 s。Offline：從 15K 個 script 選出少數幾個小 snapshot，合起來蓋住多數程式。每次 call：clone 蓋得住這個 script 的最小 snapshot，再裝缺的套件（clone(s); install pkgs(x) − pkgs(s)）。取捨：一個大而全的 image clone 慢；客製的 snapshot 會缺套件。
[Figure: Fresh：pull + install、start、run；Readie：clone、run、saved；not to scale。]

=== Page 48 ===
TenonAgent: the agent outlives its sandbox。把 logical agent（controller 狀態 + durable workspace）與 physical sandbox（processes、caches、connections，ephemeral）分開；閒置的 sandbox 可以釋放再重建，workspace 留著，agent 原地繼續。記憶體有壓力時釋放閒置的 sandbox。兩個時間尺度：action 之間，orchestrator 預測每個 phase 的記憶體、決定收不收新的 phase、哪些閒置 sandbox 保持 warm；tool 執行中，sched_ext 的 kernel gate 對記憶體超出核准量的 sandbox 調節 CPU。
[Figure: agent identity 與 workspace 持續；sandbox：tool、warm、released、rebuilt。]

=== Page 49 ===
Ambar: park idle memory where it can return in time。每個 sandbox 都留著，但把閒置者的記憶體搬到較慢的 tier、壓縮，或兩者。依 agent 狀態：跑 tool → local DRAM（needed now）；等 LLM（幾秒內回來）→ compressed memory 或 CXL；等 user（長的空檔）→ SSD。
- tier = restore(tier) < t_idle 之中最慢的
- 在 t_next − restore(tier) 開始 restore
步驟：由 agent 狀態與預期的 LLM 等待預測閒置時間；offline profile 每個 tier 的 reclaim 與 restore 時間；下一個 tool call 前提早 restore。

=== Page 50 ===
YoloFS: stage writes so agents can undo them。Coding agent 以使用者的檔案權限跑指令。290 份公開的事故報告裡，使用者與 agent 缺的是：指令對檔案影響的資訊，以及撤銷的控制。YoloFS：
- write(f) → staging layer，不是磁碟
- 每個指令後 snapshot；diff(snap_k, snap_k+1)
- 使用者同意後 commit()；travel(k) 回到先前的狀態
三個 primitive：staging；snapshots and travel；progressive permission（敏感的存取問使用者，使用者可以在執行中調整規則）。出處："Don't Let AI Agents YOLO Your Files"（SOSP 2026）。

=== Page 51 ===
Crab: checkpoint only the turns that matter。復原一個 agent 需要它的 OS 狀態，但很多 sandbox 共用一台 host 時每個 turn 都 checkpoint 很貴。超過 75% 的 agent turn 沒有留下值得復原的狀態。
- effects = 這個 turn 的 eBPF trace（fs、procs）
- effects == none：跳過 checkpoint
- 否則在 turn 結束、LLM 等待期間 checkpoint
Inspector 用 eBPF 分類每個 turn 對 OS 的影響；coordinator 把 checkpoint 對齊 turn 邊界、藏在 LLM 等待時間裡、在同一台 host 的 sandbox 之間排程。

=== Page 52 ===
DeltaBox: checkpoint only what changed。Tree search 與 RL 在一個任務裡把 sandbox rollback 很多次；複製完整狀態要幾百 ms 到幾秒。DeltaBox 只複製兩個 checkpoint 之間的變化：node_k = (layers[0..k], template_k)；rollback(j)：丟掉 j 以上的 layer，fork template j。兩個 OS 機制：DeltaFS（檔案分層；checkpoint 凍結可寫層、再加一層新的）；DeltaCR（process 狀態增量 dump；rollback 是 fork 一個凍結的 template process，不是完整 restore）。

=== Page 53 ===
BunshinRL: fork one live workspace into many。Agentic RL 每個任務取樣很多 rollout，各自一個 sandbox。每個 4 GB，256 個 rollout 要 1 TB。BunshinRL 用 copy-on-write fork 一個活的 workspace，沒變的部分共用（w = workspace(task)；forks = fork(w, n)）；page 共用到各 rollout 的 tool 分歧為止。用途：memory sharing；reuse（重複的 tool-call prefix 還原 snapshot）；speculation（預測的 call 先跑，miss 就 rollback）。

=== Page 54 ===
Eight sandbox systems, side by side（system｜solves｜key mechanism）：
- SpecBox｜cold-start latency｜依 streaming 的 intent 提早啟動
- Readie｜cold-start latency｜從學到的 startup snapshot 還原
- TenonAgent｜OOM kills｜釋放閒置 sandbox、需要時還原
- Ambar｜idle memory｜依閒置時間分層或壓縮
- YoloFS｜unsafe file effects｜stage、snapshot、權限閘
- Crab｜lost sandbox state｜（表上寫每個 turn checkpoint 整個 sandbox；該頁本身說的是只 checkpoint 有改狀態的 turn）
- DeltaBox｜slow state rollback｜只 checkpoint 與 rollback 變動的狀態
- BunshinRL｜memory per rollout｜每個 rollout CoW fork workspace
Common thread：把 sandbox 和 agent 分開管理。提早或從 snapshot 啟動；閒置時縮小或釋放；讓狀態便宜地 checkpoint、rollback、fork。

=== Page 55 ===
Each agent trait reshapes one layer。p.4 的四個特性各推動一層的重新設計。Open problem：一個跨層共用的 per-agent 訊號。
- Long, repeated context → routing 與 prefix cache（送到有 KV 的地方、聰明地 evict）：Preble、SMetric、Penelope
- Bursty arrivals → prefix cache（pause 期間保持 KV 溫熱）：Continuum、KVFlow、CONCUR
- Dependent calls → scheduling（排 program，不是排 call）：Agentix、Parrot、PASTE
- Work outside the GPU → sandbox（prewarm、park、fork）：SpecBox、TenonAgent、DeltaBox

=== Page 56 ===
Section：Semester in review。Using agents、designing agents（Part I）；serving LLMs、serving agents（Part II）。

=== Page 57 ===
Two parts, from agents to serving systems（layer｜covered｜assignment）：
- Using agents（Part I）：Claude Code、agent teams
- Designing agents（Part I）：context、tools、memory、evaluation
- Serving LLMs（Part II）：batching、KV cache、speculation、quantization
- Serving agents（Part II）：routing、scheduling、caching、sandboxes
（作業名稱不寫進文章。）

=== Page 58 ===
(no extractable text；兩次 WebFetch 都讀不到，位置在 "Two parts" 與 "The same ideas" 之間，可能是圖。)

=== Page 59 ===
The same ideas at both layers。Part I 的問題在 Part II 往下一層再出現一次（idea｜in agents, Part I｜in serving, Part II）：
- Memory is limited｜context budget、compaction、memory files｜KV cache capacity、paging、eviction
- Reuse past work｜prompt caching、agent memory｜prefix caching、cache-aware routing
- Choose what runs next｜multi-agent orchestration｜batching、program-aware scheduling
- Hide the waiting｜parallel subagents、async tools｜speculative decoding、tool overlap
- Measure first｜traces、agent evaluation｜profiles、latency and throughput

=== Page 60 ===
Six lessons to take with you：
1. Measure first：profile before you optimize.
2. Context is scarce：every token costs.
3. Decode is slow：save memory traffic.
4. Manage the KV cache：reuse it, evict wisely.
5. Agents are programs：schedule the whole program.
6. Know the trade-off：capability, latency, or cost.

TOTAL PAGES: 60

## Readings（https://cs2680.com/readings/dec-02.html，2026-12-20 讀取；頁面註明「Why read it」摘要是 AI 產生的，清單由講者選）

Load balancing
- Preble: Efficient Distributed Prompt Scheduling for LLM Serving, 2024, https://arxiv.org/abs/2407.00023
- Llumnix: Dynamic Scheduling for Large Language Model Serving, 2024, https://arxiv.org/abs/2406.03243
- DualMap: Enabling Both Cache Affinity and Load Balancing for Distributed LLM Serving, 2026, https://arxiv.org/abs/2602.06502
- LMetric: Simple Is Better: Multiplication May Be All You Need for LLM Request Scheduling, 2026, https://www.usenix.org/conference/osdi26/presentation/zhang-dingyan
- SMetric: Rethink LLM Scheduling for Serving Agents with Balanced Session-centric Scheduling, 2026, https://arxiv.org/abs/2607.08565
- PPD: Not All Prefills Are Equal: PPD Disaggregation for Multi-turn LLM Serving, 2026, https://arxiv.org/abs/2603.13358

Model routing
- RouteLLM: Learning to Route LLMs with Preference Data, 2024, https://arxiv.org/abs/2406.18665
- Hybrid LLM: Cost-Efficient and Quality-Aware Query Routing, 2024, https://arxiv.org/abs/2404.14618
- AutoMix: Automatically Mixing Language Models, 2023, https://arxiv.org/abs/2310.12963
- RouterBench: A Benchmark for Multi-LLM Routing System, 2024, https://arxiv.org/abs/2403.12031

Workloads, traces, and evaluation
- Agentic AI Workload Characteristics, 2026, https://arxiv.org/abs/2605.26297
- From LLM Inference to Agentic Workloads: Characterization and Implications for Serving Systems, 2026, https://arxiv.org/abs/2608.15127
- TraceLab: Characterizing Coding Agent Workloads for LLM Serving, 2026, https://arxiv.org/abs/2606.30560
- CacheWise: Understanding Workloads and Optimizing KVCache Management for Efficiently Serving LLM Coding Agents, 2026, https://arxiv.org/abs/2606.16824
- FreeInference Agentic Dataset: From Requests to Sessions: A Large-Scale Characterization of Human-Driven Agentic Workloads, 2026, https://trace.agentic-system.org/
- Architectural Implications of Agentic AI Workflows, 2026, https://arxiv.org/abs/2608.04458
- XPerf: Benchmarking LLM Serving Systems for Agentic AI Workloads with XPerf, 2026, https://arxiv.org/abs/2608.20370
- When Does Disaggregation Pay? Simulating Prefill–Decode–Attention–FFN Specialization for Agentic LLM Inference, 2026, https://arxiv.org/abs/2608.03741

Exposing workflows to the serving layer
- The Shift from Models to Compound AI Systems, 2024, https://bair.berkeley.edu/blog/2024/02/18/compound-ai-systems/
- Parrot: Efficient Serving of LLM-based Applications with Semantic Variable, 2024, https://www.usenix.org/conference/osdi24/presentation/lin-chaofan
- Pythia: Exploiting Workflow Predictability for Efficient Agent-Native LLM Serving, 2026, https://arxiv.org/abs/2604.25899
- A Workflow-Aware Serving Layer for Agentic Applications, 2026, https://arxiv.org/abs/2607.02942
- Software-Defined Agentic Serving, 2026, https://arxiv.org/abs/2601.03197
- Pie: A Programmable Serving System for Emerging LLM Applications, 2025, https://arxiv.org/abs/2510.24051
- Nalar: An agent serving framework, 2026, https://arxiv.org/abs/2601.05109
- Murakkab: Resource-Efficient Agentic Workflow Orchestration in Cloud Platforms, 2026, https://www.usenix.org/conference/osdi26/presentation/chaudhry

Scheduling programs rather than requests
- Agentix: An Efficient Serving Engine for LLM Agents as General Programs, 2026, https://www.usenix.org/conference/nsdi26/presentation/luo
- SAGA: Workflow-Atomic Scheduling for AI Agent Inference on GPU Clusters, 2026, https://arxiv.org/abs/2605.00528
- Observation, Not Prediction: Conversation-Level Disaggregated Scheduling for Agentic Serving, 2026, https://arxiv.org/abs/2606.01839
- Kairos: Low-latency Multi-Agent Serving with Shared LLMs and Excessive Loads in the Public Cloud, 2025, https://arxiv.org/abs/2508.06948
- Maestro: Workload-Aware Cross-Cluster Scheduling for LLM-Based Multi-Agent Systems, 2026, https://arxiv.org/abs/2606.12950
- ThunderAgent: A Simple, Fast and Program-Aware Agentic Inference System, 2026, https://arxiv.org/abs/2602.13692
- PASTE: Parallelizing Tool Execution and LLM Generation for Low-Latency Agent Serving, 2026, https://arxiv.org/abs/2603.18897

Optimizing across the workflow
- Batch Query Processing and Optimization for Agentic Workflows, 2025, https://arxiv.org/abs/2509.02121
- Ayo (formerly Teola): Towards End-to-End Optimization of LLM-based Applications with Ayo, 2025, https://doi.org/10.1145/3676641.3716278
- Helium: Efficient LLM Serving for Agentic Workflows: A Data Systems Perspective, 2026, https://arxiv.org/abs/2603.16104
- HexAGenT: Efficient Agentic LLM Serving via Workflow- and Heterogeneity-Aware Scheduling, 2026, https://arxiv.org/abs/2605.16637

Inference scaling and agentic RL
- The Rollout Infrastructure Tax in Coding-Agent Reinforcement Learning, 2026, https://arxiv.org/abs/2607.01415
- TideRL: Boosting Agentic RL Goodput with Readiness-Aware Scheduling, 2026, https://arxiv.org/abs/2608.10402
- Libra: Efficient Resource Management for Agentic RL Post-Training, 2026, https://arxiv.org/abs/2606.03077
- MISA-T: Scheduling Mixed RL Rollouts Beyond Prefix Locality, 2026, https://arxiv.org/abs/2608.11152

Indexing shared prefixes
- SGLang: Efficient Execution of Structured Language Model Programs, 2023, https://arxiv.org/abs/2312.07104
- CachedAttention: Cost-Efficient Large Language Model Serving for Multi-turn Conversations with CachedAttention, 2024, https://arxiv.org/abs/2403.19708

Prefix cache for hybrid attention
- Marconi: Prefix Caching for the Era of Hybrid LLMs, 2024, https://arxiv.org/abs/2411.19379
- LPC: Learned Prefix Caching for Efficient LLM Inference, 2025, https://openreview.net/forum?id=Vj48eXaQDM

Memory pool
- Mooncake: A KVCache-centric Disaggregated Architecture for LLM Serving, 2024, https://arxiv.org/abs/2407.00079
- MemServe: Context Caching for Disaggregated LLM Serving with Elastic Memory Pool, 2024, https://arxiv.org/abs/2406.17565
- LMCache: An Efficient KV Cache Layer for Enterprise-Scale LLM Inference, 2025, https://arxiv.org/abs/2510.09665
- TokenLake: A Unified Segment-level Prefix Cache Pool for Fine-grained Elastic Long-Context LLM Serving, 2025, https://arxiv.org/abs/2508.17219

Approximate reuse of non-prefix spans
- Prompt Cache: Modular Attention Reuse for Low-Latency Inference, 2023, https://arxiv.org/abs/2311.04934
- CacheGen: KV Cache Compression and Streaming for Fast Large Language Model Serving, 2023, https://arxiv.org/abs/2310.07240
- CacheBlend: Fast Large Language Model Serving for RAG with Cached Knowledge Fusion, 2024, https://arxiv.org/abs/2405.16444
- DroidSpeak: KV Cache Sharing for Cross-LLM Communication and Multi-LLM Serving, 2024, https://arxiv.org/abs/2411.02820
- HYPIC: Accelerating Hybrid-Attention LLM Serving with Position-Independent Caching, 2026, https://arxiv.org/abs/2607.01299

KV cache across tool pauses
- InferCept: Efficient Intercept Support for Augmented Large Language Model Inference, 2024, https://arxiv.org/abs/2402.01869
- Continuum: Efficient and Robust Multi-Turn LLM Agent Scheduling with KV Cache Time-to-Live, 2025, https://arxiv.org/abs/2511.02230
- KVFlow: Efficient Prefix Caching for Accelerating LLM-Based Multi-Agent Workflows, 2025, https://papers.neurips.cc/paper_files/paper/2025/hash/b7971d31a7d5eb0f1eed2f8f6f368195-Abstract-Conference.html

Eviction policies
- S3-FIFO: FIFO Queues are All You Need for Cache Eviction, 2023, https://doi.org/10.1145/3600006.3613147
- SIEVE: is Simpler than LRU: an Efficient Turn-Key Eviction Algorithm for Web Caches, 2024, https://www.usenix.org/conference/nsdi24/presentation/zhang-yazhuo
- LRB: Learning Relaxed Belady for Content Distribution Network Caching, 2020, https://www.usenix.org/conference/nsdi20/presentation/song
- TinyLFU: A Highly Efficient Cache Admission Policy, 2015, https://arxiv.org/abs/1512.00727
- When Fancy Eviction Fails: Rethinking Cache Replacement For LLM Prefix Reuse, 2026, https://arxiv.org/abs/2609.28870
- RR-Evict: Fine-Grained Prefix Cache Eviction beyond LRU for Agentic LLM Serving, 2026, https://arxiv.org/abs/2609.32278
- Penelope: Rethinking KV Cache Eviction for Agentic LLM Serving, 2026, https://arxiv.org/abs/2611.00391

Admission control
- CONCUR: High-Throughput Agentic Batch Inference of LLM via Congestion-Based Concurrency Control, 2026, https://arxiv.org/abs/2601.22705
- BASIN: When Cache Pressure Becomes a Trap: Metastability in Agent Serving, 2026, https://arxiv.org/abs/2611.02543

Cache engines and simulators
- libCacheSim: a high-performance cache simulator and library, https://libcachesim.com
- CacheLib: The CacheLib Caching Engine: Design and Experiences at Scale, 2020, https://www.usenix.org/conference/osdi20/presentation/berg

Sandbox start-up and idle memory
- SpecBox: Speculative Sandbox Scheduling for Efficient LLM Agent Serving, 2026, https://arxiv.org/abs/2607.23933
- Readie: Low-Latency Code Sandboxes for AI Agents, 2026, https://arxiv.org/abs/2611.22171
- TenonAgent: Virtualizing Execution Residency for Memory-Oversubscribed LLM Agents, 2026, https://arxiv.org/abs/2611.00051
- Ambar: Memory Management for Agentic AI Sandboxes at Scale, 2026, https://arxiv.org/abs/2611.35212

Sandbox state: undo, checkpoint, and fork
- YoloFS: Don't Let AI Agents YOLO Your Files: Information and Control in Agent-Native Filesystems, 2026, https://arxiv.org/abs/2604.13536
- Crab: A Semantics-Aware Checkpoint/Restore Runtime for Agent Sandboxes, 2026, https://arxiv.org/abs/2604.28138
- DeltaBox: Millisecond-Scale Sandbox Checkpoint and Rollback for Stateful AI Agents, 2026, https://arxiv.org/abs/2605.22781
- BunshinRL: Whole-Workspace Forking for Agentic Reinforcement Learning Rollouts, 2026, https://arxiv.org/abs/2611.10453
