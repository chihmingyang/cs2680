# L12 slides 逐頁筆記

- 來源：https://cs2680.com/slides/11_llm_serving_basics_3.pdf（2026-11-04，Efficient LLM serving basics III: scheduling, paging and parallelism；講者 Juncheng Yang）
- 頁數：77（PDF 檢視器的頁數，封面 = 1）。這份筆記只寫第 1–53 頁（指標、batching、scheduling、memory management、prefix cache）；**第 54 頁起的 parallelism 由主線之後併入**（L12b 的素材）。
- 整理：2026-12-20，WebFetch 分兩段（1–27、28–53）逐頁整理，再用較窄的 prompt 補問頁碼對照與沒有文字的頁；內容是 paraphrase，不是原文
- 用途：寫文章時取事實。v7 的文章不寫頁碼，這裡的頁碼只供對照。

註：
- 頁碼用 slide 頁尾的編號（"Harvard MaDSys · course.agentic-system.org N"）。第一次分段抓（1–27）時，WebFetch 把沒有文字的頁跳過、後面的頁往前遞補，頁碼是錯的；這裡已照頁尾編號更正。
- 沒有可擷取文字的頁：5、10、17–21、38、39、42、50、52。補問一次，這幾頁在擷取到的文字裡都沒有獨立內容，推測是相鄰頁的動畫 build 或純圖（5 → 6、10 → 11、17–21 → 16 或 22、38–39 → 37 或 40、42 → 41、50 → 49 或 51、52 → 51）。
- 任務說明寫「第 53 頁起是 parallelism」；照頁尾編號，第 53 頁是 prefix caching 的 check-your-understanding，parallelism 的分隔頁是第 54 頁。這裡把第 53 頁一併寫入，主線併 L12b 的筆記時從第 54 頁接。

=== Page 1 ===
Cover. "Modern AI Systems: Agents and System Optimizations," Juncheng Yang. Lecture: "LLM Serving Basics III: scheduling, paging and parallelism." Harvard MaDSys · course.agentic-system.org.

=== Page 2 ===
（封面／標題頁，頁尾編號 2。）

=== Page 3 ===
Plan for today: (1) LLM serving performance evaluation, (2) scheduling and resource management, (3) parallelism.

=== Page 4 ===
Logistics. Assignment 4 下週二午夜截止：讀與調 engine flags、speculative decoding、agent–engine co-design。Write-up 與影片要講看到什麼、做了什麼、什麼變了與為什麼、取捨；用一個以上的 counter／metric 量。Project proposal 上週三截止。（課程內部事項，文章不用。）

=== Page 5 ===
(no extractable text；推測是 p.6 的 build)

=== Page 6 ===
"LLM serving is different from previous computing." Web request 約 5–50 ms 完成。LLM request 有 prefill 與 decode 兩個階段，decode 每個 token 一次 batched forward pass。值得花幾堂課的三個理由：算力需求巨大（GPU 與其他 accelerator）；每個 token 都付成本（每個 request 都重跑 model）；GPU 很貴，serving 效率決定成本與速度。無來源。

=== Page 7 ===
"How LLM serving differs: inside a single request." Web request 是一次短、stateless 的呼叫。LLM request：prefill 是 compute-bound，decode 是 memory-bound；有 soft、會成長的 state（KV cache）；tokens 是重建 state 的 checkpoint。
[Figure: router 後面四張 GPU（GPU 1–4），跑一個 request 的 forward pass；GPU 1 握有它的 KV cache，換到 GPU 2 就得重建。]

=== Page 8 ===
"How LLM serving differs: across many requests." Output 長度在 stop token 之前未知（prompt 長度已知）。Token 是 admission、scheduling、routing、autoscaling 的工作單位；rate limit、價格、SLO 都以 token 計。"10⁴–10⁶× cost spread"（slide 只標「cost spread」，沒說比的是哪兩個量；推測是 request 之間的成本差距）。瓶頸隨 batch size（小／大）、context 長度（短／長）、phase mix（prefill／decode）移動。Agents 與 reasoning 把每個差距拉更大。Multi-turn 的 prefix reuse ≈ 90%（slide 沒說量的是什麼），KV cache 變成 storage 問題。
[Figure: 三輪對話。Turn 1 全是新 token；Turn 2 = 重用的 prefix + 新 token；Turn 3 = 重用的 prefix + 新 token。]

=== Page 9 ===
Section divider: LLM inference metrics and evaluation.

=== Page 10 ===
(no extractable text；推測是 p.11 的 build)

=== Page 11 ===
"The two phases of LLM serving." 表（prefill ｜ decode）：
- Granularity：一次處理全部 S 個 prompt token ｜ 每步 1 個 token
- Dominant op：matrix–matrix GEMM ｜ GEMV／thin GEMM
- Bottleneck：compute（FLOPs）｜ memory bandwidth
- Latency driver：TTFT ｜ TPOT × output length
一個 request 混了一段 compute-bound 與一段 memory-bound。

=== Page 12 ===
"Serving metrics on one request's timeline."（queue → prefill → tokens t1–t6）
- TTFT：time to first token。
- TBT：相鄰兩個 token 的間隔，逐 token 量，所以它的 P99 抓得到 stall。
- TPOT：間隔的平均（圖中是 t2–t6 的 5 個間隔）。TPOT = (E2E − TTFT) ÷ (n − 1)，幾次長 stall 幾乎動不了它。
- E2E = TTFT + TPOT × (n − 1)，從抵達到最後一個 token。
- Throughput：每張 GPU 每秒的 token 數（所有 request 合計），大 batch 時最大。
- Goodput：只計達到 TTFT 與 TPOT SLO 的 request 的 throughput。
[Figure: 時間軸，queue、prefill、decode t1–t6，標 TTFT、TBT、E2E。] 無來源。

=== Page 13 ===
"GPU throughput vs user throughput." GPU throughput = server 每秒吐出的全部 token。User throughput = 1 ÷ TPOT，一個讀者感受到的速度。Batch 1 → 64：GPU throughput 約 20×，每個使用者約慢 3×。
[Figure: y 軸 TPS per GPU（0、2K、4K、6K），x 軸 interactivity = TPS per user（0、25、50、75、100）。標了 6K TPS/GPU 與 100 TPS/user 兩端；其他點沒有標數字。] 無來源。

=== Page 14 ===
"Pitfall 1: Short, transient runs." 例：一次送 500 個 request。前面的 request 付 kernel 編譯、lazy loading、GPU clock ramp-up、cold prefix cache 的代價；後面的 request 跑在越來越小的 batch 裡。整段平均把兩種混在一起。建議：報 steady-state。
[Figure（標 illustrative）: throughput（K tokens/s，0–6K）對時間（0–60 s，每 15 s 一格）；開頭 warmup、結尾 drain，中間 steady-state 是「Measure here」，約 5.0K。]

=== Page 15 ===
"Pitfall 2: Reporting misleading or opaque metrics." 例：兩個 100-token 的回應，都在 5 s 內 stream 完。一個平順，每個間隔 50 ms；一個中途停 4.5 s。兩者 mean TPOT 都是 50 ms，max TBT 是 50 ms 對 4,500 ms。建議：給完整分佈，同時報 TTFT、TPOT、throughput。

=== Page 16 ===
"Pitfall 3: Unrealistic workloads." Benchmark 和真實流量差在四處：
- Token content：benchmark 的內容（例「kq 7z ##vl 3x」這種隨機 token）下 draft token 很少被接受；真實例「Summarize this email.」
- Length distribution：一個 320K-token 的 prompt 就能卡住一個 batch。
- Request arrival：burst 把 P99 TTFT 推很高。
- Prefix cache hits：共用的 prompt 跳過 prefill。
建議：replay 真實 trace（真實長度與到達時間）。

=== Page 17–21 ===
(no extractable text；推測是 p.16 四格或 p.22 的動畫 build)

=== Page 22 ===
"Pitfall 4: Unfair comparison."
- Unequal resources：ours 8 GPUs 對 baseline 4 GPUs；兩倍 GPU 就能解釋 2× 的勝出。
- Untuned baseline：default baseline 1.0×、tuned baseline 1.6×、ours (tuned) 1.8×；對 tuned baseline 的真實增益 = 1.8 ÷ 1.6 ≈ 1.1×。
- Not isolating the algorithm：speedup 的 70% 來自 implementation，30% 來自 algorithm。
修法：每個 baseline 在同樣硬體上調好，再把每個技術逐一關掉量它的貢獻（ablation）。

=== Page 23 ===
Section divider: Batching, scheduling, paging and caching（子題：batching、request scheduling、memory management、prefix caching）。

=== Page 24 ===
"Continuous batching and iteration-level scheduling." 三張圖：
- Static batching：client 自己組 batch；server 把整個 batch 跑到完，batch 之間有 idle。
- Dynamic batching：client 來一個送一個；server 等一下、湊成一個 batch（有 wait 與 idle）。
- Continuous batching：client 來一個送一個；server 每一次 token generation iteration 重組 batch，新 request 立刻加入。
無來源。

=== Page 25 ===
"Ordinary batching breaks when requests differ in input length and KV history." 表（request｜phase｜這一步的 token 數｜KV 長度）：
- A｜Prefill｜128｜0
- B｜Decode｜1｜500
- C｜Decode｜1｜1,000
把每個輸入 pad 到 128 token：A 128 個有用，B、C 各 127 個是 padding。來源：Yu et al., OSDI 2022（Orca）。

=== Page 26 ===
"Attention can't share one GEMM." Linear layer 可以 batch：A、B、C 的 token 乘同一個 W，一次 GEMM 服務所有 request。Attention 逐 request 跑：每個 request 讀自己的 KV cache，長度不同（圖例的 query × KV 形狀：A × 300、B × 40、C × 120）。Orca 的觀察：不是每個 Transformer operation 都需要同一種 batching 策略。
[Figure: 左：tokens × 共用的 W → output；右：A、B、C 各自的 attention 方塊。]

=== Page 27 ===
"Selective batching": 每個 linear layer 都 batch，只有 attention 依 request 拆開。步驟：把所有 request 的輸入 token 攤平成一個 token-major 的矩陣 → QKV projection 一次 GEMM → attention 分 A、B、C 各跑各的（各用自己的 KV cache）→ 合併、output projection 一次 GEMM → MLP、LayerNorm、residual 對所有 token 一起做。理由：linear layer 對每個 token 一視同仁，只有 attention 需要各 request 的 KV cache。來源：Yu et al., OSDI 2022（Orca）。
[Figure: pipeline：batched → per-request → batched。]

=== Page 28 ===
Section divider: Request scheduling（FCFS/SJF、chunked prefill、disaggregation）。

=== Page 29 ===
"Request scheduling: first-come, first-served (FCFS)." vLLM 與 SGLang 預設 FCFS：KV cache 空間釋出時，照到達順序放等待中的 request 進來。簡單、不會 starvation，但排頭一個長 request 會拖住後面全部。
未決的問題：新 request 的 prefill 怎麼和進行中的 decode 混在一起？
- 立刻 prefill：batch 較大，但擋住所有 decode 中的 request。
- 等 decode 做完：TPOT 受影響小，但新 request 排很久。
[Figure: D（decode）與 Prefill 步驟的時間軸；一種是 decode 被 prefill 卡住，一種是新 request 在 decode 期間等待。]

=== Page 30 ===
"Prefill-first schedulers protect TTFT; decode-first schedulers protect TPOT."
- Prefill-first（SGLang）：TTFT 好（新 prompt 立刻開始）；throughput 好（batch 每步補滿）；TPOT 差（每個新到的 request 都卡住所有 decode）。
- Decode-first（FasterTransformer）：TPOT 好（token 穩定流出）；TTFT 差（新 prompt 等 batch 排空）；throughput 差（request 結束後 batch 縮小）。
- 打破取捨的兩條路：chunked prefill（把小塊 prompt 混進 decode batch）、disaggregation（prefill 與 decode 放不同 GPU）。
框架出自 Agrawal et al., Sarathi-Serve, OSDI 2024。

=== Page 31 ===
"Chunked prefill aims to strike a balance." 方塊寬度 = step 時間；D = 4 個進行中 request 的 decode-only step。
- 不切：一步 = 2,048-token prefill + 4 個 decode，92 ms；進行中的 request 等 92 ms 才有下一個 token。
- 切成 512-token chunk：四步，每步 512 個 prompt token + 4 個 decode，約每 23 ms 一個 token。
- 每步的 token budget 給 iteration latency 一個上限。
- 前提：mixed-batch 的 kernel 要和純 prefill、純 decode 的 kernel 差不多有效率。
- SGLang：prefill-prioritized，用 `--prefill-decode-interval N` 保護 decode。vLLM：decode-prioritized，加 chunked prefill。
- 來源：Agrawal et al., Sarathi-Serve, OSDI 2024；SGLang 與 vLLM 的 scheduler 文件。
- 頁末提問：chunked prefill 的缺點是什麼？

=== Page 32 ===
"Chunked prefill needs more memory reads." 例：2,048-token prompt、chunk 512、四個 iteration。Iter 1 算 chunk 1；iter 2–4 各讀前面 chunk 已存的 KV、再算自己那一塊。Prefill 的總 FLOPs 不變，只是分散到四個較短的 step。代價：KV 重複讀取，第 k 個 chunk 要讀 (k − 1) × 512 個 token 的 KV。Chunk size 是 decode latency 與 prefill 效率的取捨。來源：Agrawal et al., Sarathi（2023）與 Sarathi-Serve（OSDI 2024）；vLLM 的 `enable_chunked_prefill`。
[Figure: 4 × 4 格：這一輪計算的 chunk、讀 cache 的 chunk、還沒算的 chunk。]

=== Page 33 ===
"PD disaggregation separates prefill and decode." 一個 request 的路徑：prompt 抵達 → prefill pool 跑完、吐出 token 1 → KV cache 搬到 decode pool → decode pool 載入 KV，用大 batch decode token 2…n。
- Prefill pool：compute-bound，為 TTFT 配置與平行化。
- KV transfer：prompt 的 KV 逐層經 NVLink 或 RDMA 送出。
- Decode pool：memory-bound，大 batch，為 TPOT 配置。
來源：DistServe（Zhong et al., OSDI 2024）；Splitwise（Patel et al., ISCA 2024）；Mooncake（Qin et al., FAST 2025）。

=== Page 34 ===
"Each pool gets its own parallelism and batch size, tuned to its own SLO." 表（prefill pool ｜ decode pool）：
- Target：TTFT SLO ｜ TPOT SLO
- Batch：一個或幾個 prompt ｜ 數百條 sequence
- Parallelism：多一點 TP（降 latency）｜ 多一點 replica
- Best GPU：FLOPS 高 ｜ HBM bandwidth 高
代價：每個 request 一次 KV transfer；要調 P:D 比例；至少兩個 instance。來源：DistServe、Splitwise。

=== Page 35 ===
"PD disaggregation requires moving the KV cache between nodes."
- KV 大小，Llama-3.1-70B（GQA）、FP16：2（K、V）× 80 layers × 8 KV heads × 128 dims × 2 bytes = 320 KB／token；× 65,536 token = 20 GB。
- 這段 prompt 的 prefill 約 11.5 s：2 × 70B × 65,536 ÷ (4 × 200 TFLOPS)。
- 搬 20 GB 的時間：
  - NVLink, H100（450 GB/s）：44 ms
  - NVLink, A100（300 GB/s）：67 ms
  - InfiniBand 400 Gb/s（50 GB/s）：400 ms
  - PCIe 4.0 x16（32 GB/s）：625 ms
  - Ethernet 100 Gb/s（12.5 GB/s）：1.6 s
- 即使 400 ms 也不到 prefill 時間的 4%。
- 逐層 streaming 藏掉大部分傳輸：第 i 層的 KV 在第 i+1 層計算時送出。

=== Page 36 ===
"From FCFS to SJF: short requests should not wait behind long ones." Head-of-line blocking 的圖：batch 已滿，R0（長回答，1,000 個 output token）與 R1–R4（各 20 token）照到達順序；R1–R4 要等 R0 的全部 token。
- FCFS：照到達順序；vLLM、SGLang 預設；一個長 job 拖住後面每個 request。
- SJF：最短的先做；平均等待時間最小，但要事先知道每個 job 的大小。
- LLM 的 job size 取決於 output 長度，decode 結束前不知道。

=== Page 37 ===
"Shortest-job-first needs output lengths, so learn to rank them."（標 ADVANCED）
- 例：三個 request 同時到，GPU 每秒吐一個 token。FCFS 順序 R0（10 token）→ R1（2）→ R2：平均每個 token 6.7 s；SJF 順序 R2 → R1（2）→ R0（10）：平均 1.3 s。時間軸 0–13 s。（R2 的長度擷取不到；0–13 s 推得 R2 = 1 token。）
- 難處：output 長度未知，要預測。
- 做法：一個 OPT-125M 的 ranker 替每個等待中的 prompt 打分；queue 照預測的 rank 排；vLLM 每一步取排最前面的進 batch。
- Rank 而不是 regress：用 ranking loss 訓練，只在意相對順序。
- Starvation guard：等太久的 request 提升優先權。
- 來源：Fu et al., Efficient LLM Scheduling by Learning to Rank, NeurIPS 2024。

=== Page 38–39 ===
(no extractable text；推測是 p.37 或 p.40 的 build)

=== Page 40 ===
"FastServe: token-level preemption with a skip-join multi-level queue."（標 ADVANCED）
- Skip-join by prompt length：新 job 直接進入「quantum 蓋得住它的 prefill 時間」的最高優先 queue。
- Queues：Q1（quantum q，最高優先）、Q2（2q）、Q3（4q）、Q4（8q，最低）。
- 例：短 prompt（prefill ≤ q）→ Q1；長 prompt（prefill > 2q）→ Q3。
- Demotion：用完 quantum 的 job 降一級。
- Promotion：等太久的 job 升回去，防 starvation。
- 為什麼有效：長 job 往下沉、短 job 先做完，不必知道 job size 就近似 SRPT（shortest remaining processing time first）。
- 來源：Wu et al., FastServe, NSDI 2026（arXiv 2305.05920）。

=== Page 41 ===
"Check your understanding: request scheduling."
- Q1：每次長 prompt 進來 P99 TBT 就飆。哪些技術能修？A：chunked prefill 限制每步的 prompt token 數；PD disaggregation 讓 prefill 不進 decode 的 step。
- Q2：什麼時候 PD disaggregation 不值得部署？A：prompt 短或機群小時，KV transfer、P:D 調整、多出來的 instance 比 stall 更貴。
- Q3：SJF 需要 job size；agentic workload 有別的辦法嗎？A：用「沒命中 cache 的 prefill token 數」當 job size。

=== Page 42 ===
(no extractable text；推測是 p.41 的 build)

=== Page 43 ===
Section divider: Memory management（PagedAttention）。

=== Page 44 ===
"Unknown output length forces KV reservation that wastes memory three ways."
- 設定：Llama-3.1-70B 跑在兩張 H200，共 282 GB。Weights 141 GB（50%）、KV cache 約 130 GB（45%）、其餘是 activations。
- 320 KB／token；128K-token 上限時一個 request 40 GB；約 3 個這樣的 request 就塞滿 KV 預算。
- 三種浪費：(1) Reserved：替還沒生成的 token 留的 slot，用到之前閒置；(2) Internal fragmentation：回覆在上限前就遇到 EOS，實際結尾之後的 slot；(3) External：圖例有這一類，slide 沒有另外說明（Kwon et al. 的定義：配置器裡大小不一的空洞，湊不出一段連續空間）。
- Orca 式的連續配置器裡，只有 20–38% 的 KV 記憶體放著真的 token。
- 來源：Kwon et al., SOSP 2023, Fig. 2–3；Meta Llama 3.1 70B config（2024）；NVIDIA H200 datasheet。
[Figure: 記憶體長條：Request A（照 128K 上限保留）與 Request B，分 in-use、reserved、internal、external。]

=== Page 45 ===
"Contiguous caches cannot be shared, so n samples store the same prompt n times." 例：parallel sampling n = 3，三條連續的 slab，各有一份 prompt KV 加各自的 output。三個吃虧的情境：
- Parallel sampling：一個 prompt 要 n 個回覆，prompt 複製 n 次。
- Beam search：beam 共用 prompt 與一段每步都在變的 prefix；一次 fork 要複製整條 slab。
- Shared system prompt：每個使用者的 request 都重複同一段 instructions。

=== Page 46 ===
"PagedAttention manages the KV cache like OS paging."
- 左：Request A 的 logical block（block table，每列：physical block 編號、已填幾格）：block 0「The cat sat on」→ physical 4（填 4）；block 1「the mat and then」→ physical 1（填 4）；block 2「it slept」→ physical 3（填 2）。
- 右：GPU 記憶體裡的 physical KV block：0「Hi all」；1「the mat and then」；2 空；3「it slept」；4「The cat sat on」；5 空。
- 單位：一個 token 一個 slot（OS 類比：一個 byte）。
- Demand paging：最後一個 block 填滿才配新的。
- Shared pages、copy-on-write：共用的 prompt block 用 reference count。
- Swap to disk：block 可以 swap 到 CPU 記憶體。
- 多一層 indirection，就不需要連續的記憶體。
- 來源：Kwon et al., PagedAttention and vLLM, SOSP 2023, Fig. 6。實際一個 block 16 token，圖畫 4。

=== Page 47 ===
Section divider: Prefix cache。

=== Page 48 ===
"Prefix cache: reuse the KV of a prefix the server has already computed."
- 例：三個 chat request 共用一段 system prompt。Req 1 prefill system prompt 再 prefill Q1；Req 2、Req 3 的 system prompt 命中 cache，只 prefill Q2、Q3。
- Prefill 的工作量（1,000-token prompt、50-token 問題）：沒有 cache 3 × 1,050 = 3,150 token；有 prefix cache 1,050 + 50 + 50 = 1,150 token。
- 共用 prefix 的來源：system prompt（同一段 instructions）；multi-turn chat（每輪重送歷史）；agents（每一步重送 tools 與到目前為止的 trace）。
- 只能完全相符：一個 token 的 KV 取決於它前面每一個 token。

=== Page 49 ===
"Block hashing: find cached KV blocks by a hash of the whole prefix."
- 例：prompt「You are a helpful assistant who answers in French」，切成 4-token 的 block（vLLM 用 16）。
- h0 = H(∅, B0)，「You are a helpful」：hit，block 7。
- h1 = H(h0, B1)，「assistant who」：hit，block 2。
- h2 = H(h1, B2)，「answers in French」：miss，計算。
- 每個 hash 把 parent 的 hash 折進去，所以 h2 蓋住全部 12 個 token，不只最後 4 個。
- Lookup：對新 prompt 的每個滿的 block 算 hash；第一個 miss 就停。
- Sharing：hit 把那個 block 的 reference count 加一，不複製。
- Eviction：沒人引用的 block 留在 cache，記憶體不夠時照 LRU 丟。
- Granularity：沒填滿的最後一個 block 不共用。
- 在 PagedAttention 上面加一張 hash table，共用的 block 就成了 cache。
- 來源：vLLM documentation, Automatic Prefix Caching design, 2024。

=== Page 50 ===
(no extractable text；推測是 p.49 或 p.51 的 build)

=== Page 51 ===
"SGLang RadixAttention: keep every request's KV in a radix tree and share its prefixes."
- 一棵 tree 放所有 cache 住的 request 的 KV。Root 分出 System prompt、Few-shot set；底下有 Chat A（turn 1、turn 2）、Chat B（turn 1），Query 1、2、3 是 leaf；有的 node 標 LRU evicted。
- Arrive：在 tree 裡比對最長的 prefix；只 prefill 剩下的。
- Finish：把新的 token 插成一條分支；KV 留在 GPU 上。
- Evict：丟掉沒有執行中 request 在用的、最久沒用的 leaf。
- 分支共用 parent 的 KV，所以共同的 prefix 只存一份。
- 來源：Zheng et al., SGLang, NeurIPS 2024, Sec. 3 與 Fig. 3。

=== Page 52 ===
(no extractable text；推測是 p.51 的 build)

=== Page 53 ===
"Check your understanding: prefix caching."
- Q1：兩個 prompt 只在 1,000 個 token 的第 3 個不同，能共用多少 KV？A：最多 2 個 token；用 16-token 的 block hashing 則是 0。因為每個 token 的 KV 取決於它前面所有 token。
- Q2：為什麼把 prefix cache 命中率拉到最高，會和公平的 scheduling 衝突？A：先服務 cache 最熱的 client，其他人可能 starve。
- Q3：cache 住的 prefix 停在 block 中間，哪種索引還能重用它，block hash 還是 radix tree？A：radix tree，它以 token 為粒度比對；block hashing 只重用滿的 block。

（第 54 頁起：Parallelism: one model, many GPUs。由主線併入 L12b 的筆記。）

## Readings（https://cs2680.com/readings/nov-04.html，2026-12-20 讀；頁面標題「Nov 4: Efficient LLM serving basics III: Batching, paging, and parallelism」）

官方清單共 17 篇，分八組。前六組 12 篇歸 L12，後兩組 5 篇（collectives、splitting the model）歸 L12b。頁面沒有列作者、沒有必讀／選讀的標示。

**Measuring serving performance**
1. On Evaluating Performance of LLM Inference Serving Systems. 2025. https://arxiv.org/abs/2507.09019

**Iteration-level batching**
2. Orca: A Distributed Serving System for Transformer-Based Generative Models. 2022. https://www.usenix.org/conference/osdi22/presentation/yu

**Separating prefill from decode**
3. Sarathi-Serve: Taming Throughput-Latency Tradeoff in LLM Inference with Sarathi-Serve. 2024. https://arxiv.org/abs/2403.02310
4. DistServe: Disaggregating Prefill and Decoding for Goodput-optimized Large Language Model Serving. 2024. https://arxiv.org/abs/2401.09670
5. Splitwise: Efficient generative LLM inference using phase splitting. 2023. https://arxiv.org/abs/2311.18677

**Choosing which request runs next**
6. Efficient LLM Scheduling by Learning to Rank. 2024. https://arxiv.org/abs/2408.15792
7. FastServe: Fast Distributed Inference Serving for Large Language Models. 2023. https://arxiv.org/abs/2305.05920

**Paging and memory management**
8. vLLM / PagedAttention: Efficient Memory Management for Large Language Model Serving with PagedAttention. 2023. https://arxiv.org/abs/2309.06180
9. Jenga: Effective Memory Management for Serving LLM with Heterogeneity. 2025. https://arxiv.org/abs/2503.18292

**Prefix caching**
10. SGLang / RadixAttention: SGLang: Efficient Execution of Structured Language Model Programs. 2023. https://arxiv.org/abs/2312.07104
11. VTC: Fairness in Serving Large Language Models. 2023. https://arxiv.org/abs/2401.00588
12. DLPM: Locality-aware Fair Scheduling in LLM Serving. 2025. https://arxiv.org/abs/2501.14312

**Collective communication**（L12b）
13. MPICH collectives: Optimization of Collective Communication Operations in MPICH. 2005. https://doi.org/10.1177/1094342005051521

**Splitting the model across devices**（L12b）
14. Efficiently Scaling Transformer Inference. 2022. https://arxiv.org/abs/2211.05102
15. Megatron-LM: Training Multi-Billion Parameter Language Models Using Model Parallelism. 2019. https://arxiv.org/abs/1909.08053
16. GPipe: Efficient Training of Giant Neural Networks using Pipeline Parallelism. 2018. https://arxiv.org/abs/1811.06965
17. LoongServe: Efficiently Serving Long-Context Large Language Models with Elastic Sequence Parallelism. 2024. https://arxiv.org/abs/2404.09526

---

# 第 54 頁起：parallelism（L12b 的素材，2026-12-20 整理，併入 2026-12-21）

# L12 slides 逐頁筆記：parallelism 的部分（footer 53 到 77），L12b 用

- 來源：https://cs2680.com/slides/11_llm_serving_basics_3.pdf（2026-11-04，Efficient LLM serving basics III: Batching, paging, and parallelism；講者 Juncheng Yang）
- 頁數：整份 77（任務說明給的 PDF 頁數）；這一份只涵蓋 parallelism 的部分
- 整理：2026-12-20，WebFetch 三次（一次照 WORKFLOW B2 的 prompt 限定第 53 頁以後、一次只問 parallelism 一節的公式與表、一次補問缺號的頁與圖上的字）；內容是 paraphrase，不是原文
- 用途：寫 `docs/l12b.html` 時取事實。v7 的文章不寫頁碼，這裡的頁碼只供對照。主線之後把這一份併進 `slides/l12-notes.md`。

註：

- **頁碼是 slide 右下角的 footer 編號，不是驗證過的 PDF 頁碼。** WebFetch 拿到的文字沒有 PDF 的頁界，只有每頁印的 footer。這一段的 footer 是 53、54、55、56、57、59、61、62、63、64、66、68、70、71、73、74、75、76、77；**缺 58、60、65、67、69、72**。缺號的頁沒有可擷取的文字，補問一次仍讀不到，推測是後一頁的動畫 build 或純圖（58 → Data parallelism、60 → Tensor parallelism、65 → Pipeline parallelism、67 → Expert parallelism、69 → Context parallelism、72 → TP and EP need NVLink）。最後一頁的 footer 是 77，和 PDF 總頁數 77 一致，所以下面假設 footer 編號 = PDF 頁碼。
- 分節頁列的第五種叫「sequence parallelism (SP)」，內容頁的標題是「Context parallelism」，takeaways 又寫回「sequence parallelism」；三處指的是同一件事（把一個很長的 prompt 的 token 切給多張 GPU、ring attention）。Collectives 那兩頁的「TP plus sequence parallelism」（reduce-scatter 的用途）指的是 Korthikanti et al. 的 sequence parallelism，是另一件事。
- p.74 的題目把 H200 寫成 140 GB；p.55 寫 141 GB。NVIDIA 規格是 141 GB。
- p.55 的 29 ms 用 140 GB ÷ 4.8 TB/s；L9、L10 用 70.6B 參數 = 141.2 GB，算出來是 29.4 ms，四捨五入後一樣。

=== Page 53 ===（屬於 L12 的範圍，抄在這裡只為了接上）
Check your understanding: prefix caching。Q1：兩個 prompt 只在第 3 個 token 不同（共 1,000 個），最多共用 2 個 token；16-token 的 block hash 則是 0 個，因為每個 token 的 KV 依賴前面所有 token。Q2：追求 prefix-cache 命中會和公平排程衝突（最熱的 cache 先服務，別的 client 餓死）。Q3：prefix 結束在 block 中間時，radix tree（token 粒度）可以重用，block hash（只認整塊）不行。

=== Page 54 ===
分節頁「Parallelism: one model, many GPUs」。列五種：data (DP)、tensor (TP)、pipeline (PP)、expert (EP)、sequence (SP) parallelism。

=== Page 55 ===
Why one GPU is not enough。
- Weights 自己就可能超過一張 GPU；KV cache 還要搶同一塊 HBM。一張 GPU 的頻寬也限制 decode 的速度。
- 例子：70B、bf16 的 weights 是 140 GB；一張 GPU 有 141 GB。切到 4 張 GPU，每張約 35 GB 的 weights，還有空間放 KV。
- 估算：t_token ≥ 2N ÷ BW_HBM。70B bf16 在 H200：140 GB ÷ 4.8 TB/s ≈ 29 ms。
- [Figure: 四張 GPU，各放一塊 35 GB 的 weight shard。]

=== Page 56 ===
Collectives: send/recv, broadcast, all-gather。
- Send/recv：一張 GPU 送給一個 peer。用途：PP 的 stage hop、SP 的 ring。每張 GPU 的流量 M。
- Broadcast：一張 GPU 把 buffer 複製給所有 GPU。用途：把 batch 的輸入送給 TP 的每個 rank。流量 M。
- All-gather：每張 GPU 出一塊 shard，最後每張都拿到完整的。用途：TP 的輸出、SP 的 K/V。流量 0.75 M。
- M 是 buffer 的大小；數字是 4 張 GPU 時每張 GPU 的流量。
- [Figure: 四張 GPU 的前後對照格子，畫每個 collective 怎麼搬資料。]

=== Page 57 ===
Collectives: reduce-scatter, all-reduce, all-to-all。
- Reduce-scatter：跨 GPU 加總，每張只留一段。用途：TP 加 sequence parallelism。流量 0.75 M。
- All-reduce：跨 GPU 加總，每張都留完整的結果；等於 reduce-scatter 加 all-gather。用途：TP 的 row-parallel layer 之後。流量 1.5 M。
- All-to-all：GPU i 把第 j 段送給 GPU j。用途：EP 的 token dispatch 與 combine。流量 0.75 M。
- [Figure: 每個 collective 的前後格子，加總標成 Σ0–Σ3。]

=== Page 58 ===（no extractable text；推測是 p.59 的 build）

=== Page 59 ===
Data parallelism。
- 每張 GPU 放整個 model；request 分給各 replica；每個 replica 有自己的 scheduler 與 KV cache。
- G 個 replica 的 throughput ≈ G × Θ₁。每張 GPU 的記憶體仍是 2N + KV。通訊是 0，replica 之間不交談。
- 「2× throughput, same max model size」。
- Matrix view：每張 GPU 都是同一個 W，batch 依列切開（X₀ × W = Y₀ 在 GPU 0，…，X₃ × W = Y₃ 在 GPU 3）；圖說「Same W on every GPU; the batch splits by rows」。
- [Figure: router 把進來的 request 分給 replica 0 與 replica 1，各有完整的 model 與自己的 KV。]

=== Page 60 ===（no extractable text；推測是 p.61 的 build）

=== Page 61 ===
Tensor parallelism。
- 每一層的矩陣切給各 GPU；每張 GPU 算每一層的一部分；每個 block 之後一次 all-reduce。需要 NVLink 等級的頻寬，所以留在一個 node 裡。
- 每張 GPU 的 weights = 2N ÷ G（70B、G = 4 → 每張 35 GB）。每張 GPU 的通訊：每層 2 × 1.5 × 2bh bytes。「more GPUs means more communication」。
- [Figure: 「one transformer layer, four GPUs」，shard 0–3，「all-reduce after every block」，對全部 L 層重複。]

=== Page 62 ===
Column-parallel linear。
- W 依欄（column）切，每張 GPU 擁有完整的幾個輸出欄。每張 GPU 有完整的 X，算 Yᵢ = X · Wᵢ。形狀：X 是 b × h，Wᵢ 是 h × f/G，Yᵢ 是 b × f/G。
- 這一層裡面不用通訊；下一步需要完整的 Y 時才要 all-gather。
- 出處：Shoeybi et al., Megatron-LM, arXiv 1909.08053 (2019)。
- [Figure: X 乘四塊欄 shard W₀–W₃，得到 Y₀–Y₃。]

=== Page 63 ===
Row-parallel linear。
- W 依列（row）切；每張 GPU 算出一個部分和 Zᵢ = Xᵢ · Wᵢ，all-reduce 成 Z = Σ Zᵢ。
- 一次 all-reduce，對象是 b × h 的輸出（bf16 是 2bh bytes）。每張 GPU 送出 2(G−1)/G × 2bh，G = 4 時是 3bh。
- 出處：Megatron-LM (2019)。
- [Figure: W 的四塊橫切片，配 X 的四塊欄切片，產生部分和。]

=== Page 64 ===
Megatron TP block。
- MLP：up 與 gate projection 是 column-parallel → activation（local，不通訊）→ down projection 是 row-parallel → all-reduce。
- Attention：Q、K、V projection 是 column-parallel（每張 1/G 的 head）→ 每個 head 在本地做 attention → output projection 是 row-parallel → all-reduce。
- GPU 每個 block 只通訊一次，在最後。
- 出處：Megatron-LM (2019)。

=== Page 65 ===（no extractable text；推測是 p.66 的 build）

=== Page 66 ===
Pipeline parallelism。
- 把層切成連續的 stage，每張 GPU 擁有一段連續的層；micro-batch 讓各 stage 都有事做。容忍較慢的線，所以可以跨 node。
- 例子：80 層切 4 個 stage（L1–20、L21–40、L41–60、L61–80）。
- Bubble = (G−1) ÷ (m+G−1)，G 是 stage 數，m 是 micro-batch 數。G = 4：m = 4 → 43%，m = 16 → 16%。
- 通訊：每個 stage hop 一次 send，2bh bytes。
- [Figure: 4 個 micro-batch 走過 4 個 stage，時間 1–7；28 格裡 12 格閒置，3/7 ≈ 43%。]

=== Page 67 ===（no extractable text；推測是 p.68 的 build）

=== Page 68 ===
Expert parallelism。
- MoE 的一層有很多 expert，每個 token 只用幾個。Expert 分散在各 GPU；一次 all-to-all 把 token 送到它的 expert；「Uneven routing leaves some GPUs idle」。
- 例子：8 個 expert 分給 4 張 GPU（E0–E1 在 GPU 0，…，E6–E7 在 GPU 3）。
- 每張 GPU 的負載 ≈ k × b ÷ G。例：top-2、1,024 個 token、4 張 GPU → 每張 512。每張 GPU 的通訊：每層 2 × 0.75 × 2kbh bytes。
- 三步：1) dispatch：把 token t 送到它的 k 個 expert；2) 各 expert 在本地算；3) combine：把結果送回去加總。例：token t 被送到 E3 與 E7（k = 2）。

=== Page 69 ===（no extractable text；推測是 p.70 的 build）

=== Page 70 ===
Context parallelism。
- 「Long prompts overflow one GPU」；「Each GPU holds a block of tokens」；「Ring attention passes K/V blocks」；「Helps prefill, not decode」。
- 例子：128K token 的 prompt 分給 4 張 GPU，每張 32K（0–32K、32–64K、64–96K、96–128K）。
- 圖上的字：K/V block 傳給下一張 GPU；每個 query 仍然看得到每個 key；傳輸和 attention 的計算重疊。
- 每張 GPU 的 token = s ÷ G。通訊：每層 G − 1 次 K/V block 傳遞。
- 這一頁沒有列論文。
- [Figure: 四張 GPU 排成 ring，傳 K/V block。]

=== Page 71 ===
比較表，標題「TP and EP move 240× more bytes per token than PP」。欄：Strategy／Collective／How often／Bytes per token per GPU。
- Data：none／never／0。
- Tensor (G = 4)：all-reduce／2 per layer／3.9 MB。
- Pipeline (G = 4)：send/recv／1 per stage hop／16 KB。
- Expert (G = 4, top-2)：all-to-all／2 per MoE layer／≈ 3.9 MB。
- 表裡沒有 sequence／context parallelism 那一列。
- 假設：70B 形狀的 model，h = 8,192、80 層、bf16、decode 一個 token。

=== Page 72 ===（no extractable text；推測是 p.73 的 build）

=== Page 73 ===
TP and EP need NVLink。
- 「Link bandwidth per GPU, GB/s per direction」：InfiniBand NDR 50、PCIe Gen5 x16 64、NVLink 4 450。規格行：「H100 SXM: NVLink 4 (900 GB/s bidirectional), PCIe Gen5 x16, InfiniBand NDR 400 Gb/s」。
- 「Cost of one transfer: t = bytes ÷ BW + hops × latency」。
- 「Tensor traffic, 3.9 MB/token/GPU」：NVLink ≈ 9 µs；InfiniBand ≈ 78 µs，「plus overhead」。
- Rule of thumb：TP inside a node, PP across nodes。
- [Figure: 三條線路頻寬的長條圖。]

=== Page 74 ===
Check your understanding: parallelism。
- Q1：70B bf16 的 model，一個 node 有 4 張 H200（各 140 GB）。答：TP = 4 走 NVLink，或 DP2 + TP2，看 context 的大小。
- Q2：加第二個 node。答：跨 node 用 PP，因為它每個 token 只要一次 2h bytes 的 hop，TP 每一層都要 all-reduce（流量約 240×）。
- Q3：為什麼 DP attention + EP 在長 context 贏 TP、短 context 輸。答：長 context 時，KV head 比 rank 少，TP 會複製 KV；DP 支援更大的 batch。短 context 時，all-to-all 的 overhead 佔主導。

=== Page 75 ===
Parallelism: what to take away。
- Data parallelism 擴 throughput：G 個 replica 服務 G 倍的 request，但每個都要放得下整個 model。
- Tensor parallelism 降每個 token 的 latency：每張 GPU 讀 1/G 的 weights，代價是每一層一次 all-reduce。留在 NVLink 的 node 裡。
- Pipeline 與 sequence parallelism 加容量：pipeline 可以跨 node、流量輕，但有 bubble；sequence parallelism 切很長的 prompt。
- Expert parallelism 服務 MoE model：代價是 all-to-all 的流量與 expert 負載不均。

=== Page 76 ===
Next class: speculative decoding。「Today in brief」：measurement（TTFT 與 TBT 的 percentile、goodput）；batching（continuous、selective）；scheduling（request scheduling、chunked prefill、disaggregation）；memory management（paged、shared KV cache）；parallelism（DP、TP、PP、EP、SP）。

=== Page 77 ===
Optional reading: papers behind each section。
- Evaluation：Agrawal et al., On Evaluating Performance of LLM Inference Systems, arXiv 2025。
- Batching and scheduling：Yu et al., Orca (OSDI 2022)；Agrawal et al., Sarathi-Serve (OSDI 2024)；Sheng et al., Fairness in Serving LLMs (OSDI 2024)。
- PD disaggregation：Zhong et al., DistServe (OSDI 2024)。
- KV-cache memory：Kwon et al., PagedAttention and vLLM (SOSP 2023)；Zheng et al., SGLang (NeurIPS 2024)。
- Parallelism：Shoeybi et al., Megatron-LM (arXiv 2019)；Korthikanti et al., Reducing Activation Recomputation (MLSys 2023)；Thakur, Rabenseifner and Gropp, Collective Operations in MPICH (IJHPCA 2005)。

TOTAL PAGES: 77（任務說明給的頁數；WebFetch 的文字無法自己確認）

## Readings（https://cs2680.com/readings/nov-04.html ，2026-12-20 用 WebFetch 讀，回傳的是 2026-11-10 的存檔）

頁面共 17 篇，分 8 組，沒有標必讀或選讀；「Why read it」的摘要是 AI 產生的。和 parallelism 有關的是最後兩組，共 5 篇：

Collective communication
- Optimization of Collective Communication Operations in MPICH，2005，https://doi.org/10.1177/1094342005051521

Splitting the model across devices
- Efficiently Scaling Transformer Inference，2022，https://arxiv.org/abs/2211.05102
- Megatron-LM: Training Multi-Billion Parameter Language Models Using Model Parallelism，2019，https://arxiv.org/abs/1909.08053
- GPipe: Efficient Training of Giant Neural Networks using Pipeline Parallelism，2018，https://arxiv.org/abs/1811.06965
- LoongServe: Efficiently Serving Long-Context Large Language Models with Elastic Sequence Parallelism，2024，https://arxiv.org/abs/2404.09526

其餘 12 篇屬於 L12（Measuring serving performance 1 篇、Iteration-level batching 1 篇、Separating prefill from decode 3 篇、Choosing which request runs next 2 篇、Paging and memory management 2 篇、Prefix caching 3 篇）。

slides 最後一頁的 parallelism 那一行另外列了 Korthikanti et al.（Reducing Activation Recomputation in Large Transformer Models，arXiv 2205.05198），readings 頁沒有。
