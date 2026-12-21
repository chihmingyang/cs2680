# L13 slides 逐頁筆記

- 來源：https://cs2680.com/slides/12_llm_serving_spec_decoding.pdf（2026-11-11，LLM Serving: Speculative Decoding，Juncheng Yang）
- 頁數：83（PDF 檢視器的頁數，封面 = 1）
- 整理：2026-12-20，WebFetch 逐頁整理（一次抓到全部有文字的頁），再用較窄的 prompt 補問頁碼對照與幾張數據圖；內容是 paraphrase，不是原文
- 用途：寫文章時取事實。v7 的文章不寫頁碼，這裡的頁碼只供對照。

註：下面的頁碼用 slide 頁尾印的數字。頁尾跳過 14、25、44、65、66（沒有可擷取的文字，多半是前一頁的動畫 build 或純圖；補問一次仍讀不到圖的內容）。WebFetch 回報封面的頁尾對不齊（第一次照順序數是 77 張有文字的 slide），所以頁碼可能和 PDF 檢視器差一頁。p.83〈Optional topics〉只有標題與 S = E/(ck+1)。

=== Page 1–2 === Cover
"Modern AI Systems: Agents and System Optimizations," Juncheng Yang. Topic: LLM Serving: Speculative Decoding. Harvard MaDSys · course.agentic-system.org.

=== Page 3 === Logistics
上一堂 serving（11/04）：batching、paging、parallelism。今天 speculative decoding；接著 KV cache、quantization。Assignment 5（Mads-Stack）今天出，11/24 交。11/18 展示 Assignment 4 的 serving engine。11/25 停課。

=== Page 4 === Plan for today
foundations of speculative decoding、the drafter、verification、systems。

=== Page 5 === Foundations（section）
why decoding is slow；draft, verify, accept；rejection sampling and exactness；the arithmetic of speedup。

=== Page 6 === Decoding is memory-bound
Llama-3-8B FP16 = 16 GB weights。4.8 TB/s 讀一遍至少 3.3 ms／token。Decode 每載入 1 byte 約做 1 FLOP，H200 要約 206 才吃得滿。每一步重讀 16 GB 只吐一個 token（The, cat, sat, on）。問題：weights 流進來的時候 cores 閒著，這些 compute 能拿來做什麼？
[Figure: GPU HBM、memory bus、compute cores；四個 decode step 各重讀 16 GB、各出一個字。]

=== Page 7 === Draft cheaply, verify in parallel
Autoregressive：每個 pass 1 token。Speculative decoding：每一輪 1 到 k+1 個 token。(1) 小的 draft model 猜 k 個 token；(2) 大的 target model 一次檢查 k 個；(3) 收下對的，再多給一個。k=3 的例子：同樣時間 plain 出 4 個，speculative 出 8 個（4+1+3）。引用：Leviathan et al.〈Fast Inference from Transformers via Speculative Decoding〉、Chen et al.〈Accelerating LLM Decoding with Speculative Sampling〉。
[Figure: 時間軸，一個 target pass 一個 token 對比 draft-then-verify。]

=== Page 8 === Rejection sampling makes cheap guesses exact
例：target p(x)=3x²，[0,1]。抽 X、U 均勻；U ≤ X² 就留。留下來的密度 ∝ x²，正規化後 3x²，每 3 次留 1 次。一般式：挑抽得到的 proposal q 與 M 使 p ≤ M·q；抽 X~q，以 p(X)/(M·q(X)) 的機率留，否則重抽。留下來的服從 p，每 M 次留 1 次。
[Figure: 正方形與曲線 x²；x=0.2 留 4%，x=0.8 留 64%。]

=== Page 9 === Rejection sampling works on tokens
M=2 時 2q 蓋住 p。cat：2q=0.6，全留。dog：2q=1.2，留 1/4。rat：2q=0.2，留 1/2。Speculative decoding 拿掉那個 2：以 min(1, p/q) 留 draft token；被拒時不重試，改從 p 補抽，所以每一輪一定出一個 token。
[Figure: cat／dog／rat 的 2·q 與 p 長條。]

=== Page 10 === Each round drafts, verifies and accepts
(1) drafter q 一個一個提出 k 個 token x̃1…x̃k。(2) 一個 target pass 算出 k 個位置加一個位置的分佈。(3) 由左到右以 min(1, p/q) 接受；第一個被拒的位置從剩餘分佈重抽，停。(4) Bonus：k 個全過，再從 target 最後一個位置多拿一個 token，免費。

=== Page 11 === Accept with probability min(1, p/q)
target 至少和 drafter 一樣喜歡的 token，一定收。例：p = cat 0.6／dog 0.3／rat 0.1；q = 0.3／0.6／0.1。接受機率：cat 1、dog ½、rat 1。只有猜過頭的 token 會被拒，拒掉的量是 q 超過 p 的部分。

=== Page 12 === Rejected tokens are resampled from the leftover
剩餘分佈 max(0, p−q)：cat 0.3、dog 0、rat 0，合計 0.3，正規化後 cat 1.0。接受率 α = Σ min(p,q) = 0.3+0.3+0.1 = 0.7，被拒 1−α = 0.3，剛好等於剩餘的總量。重抽把 +0.3 全補給 cat。

=== Page 13（14 是 build）=== Accepted plus resampled equals p
Pr(emit x) = min(p,q) + max(0, p−q) = p。cat 0.3+0.3=0.6；dog 0.3+0=0.3；rat 0.1+0=0.1。accepted 合計 α=0.7。輸出完全服從 p。
[Figure: cat／dog／rat 的堆疊長條，分成 accepted 與 resampled。]

=== Page 15 === Speculative decoding is exact
一個 token x 出來只有兩條路：被接受的猜測，或被拒之後重抽到 x。q(x) < p(x)：q 全收，重抽補 p−q。q(x) > p(x)：只收 p(x)，多的 q−p 被拒。問題：輸出精確，那多檢查 k 個 token 要花多少？

=== Page 16 === Verification cost is low
[Figure: 每個 pass 的時間 vs 每個 pass 的 token 數，Llama-3-8B FP16、一張 H200、理想 roofline T(n) = max(W/B, n·W/F)。W = 16 GB、B = 4.8 TB/s、F = 989 TFLOPS。x 軸 1、256、512、768、1024；y 軸 0–20 ms。] knee 在 n = F/B ≈ 206。knee 之前平的約 3.3 ms，之後升到 1,024 tokens 約 16.6 ms。batch × (k+1) ≤ 206 免費：batch 32 時 k ≤ 5、batch 64 時 k ≤ 2、batch 128 起沒有。

=== Page 17 === Acceptance rate sets the speedup
α（acceptance）、k（draft length）、c（draft cost ÷ target cost）。每個 target pass 的期望 token 數 E = 1 + α + … + α^k = (1−α^(k+1))/(1−α)。Speedup S = E/(ck+1)。例：α=0.8、k=4、c=0.05 → E≈3.4、S≈2.8×。
[Figure: E vs k（1–8），α = 0.9、0.8、0.6；端點 6.1、4.3、2.5。]

=== Page 18 === Drafting further has diminishing returns
k 變大，α^(k+1) → 0，E → 1/(1−α)。每個 draft step 花 c，S 先升後降，趨向 0。
[Figure 1: E vs k（1–30），α = 0.9、0.8、0.6。] [Figure 2: S vs k，c = 0.05；α=0.9 的峰值 4.7×。]

=== Page 19 === α measures how much p and q overlap
α = Σ min(p(x), q(x))。cat／dog／rat 重疊 0.3、0.3、0.1 → 0.7。Greedy（temperature 0）時每個 model 把機率全放在一個 token，α 就是 drafter 的 top token 和 target 相同的頻率。

=== Page 20 === Smaller drafters gave bigger speedups
英翻德、greedy，相對 T5-XXL（11B）的 speedup：T5-small（77M）3.4×、T5-base（250M）2.8×、T5-large（800M）1.7×。α 幾乎沒變：0.75、0.80、0.82。draft cost 從 77M 到 800M 約 10×，c·k 把好處吃掉。便宜而 α 尚可的 drafter 贏過準而慢的。

=== Page 21 === Higher temperature lowers the speedup
Greedy（T=0）：small 3.4×、base 2.8×、large 1.7×。Sampling（T=1）：2.6×、2.4×、1.4×。α：0.75→0.62、0.80→0.68、0.82→0.71。T=0 只要等於 target 的 argmax 就收；T=1 任何分佈不合都降低接受。最佳 k 從 7 降到 5。

=== Page 22 === Three levers raise the speedup
S = E/(ck+1)。(1) 拉高 E：更合的 drafter、token tree、放寬檢查。(2) 縮小 c·k：重用 target 的 hidden state、抄看過的文字、一個 pass draft 全部 k 個。(3) 讓分母的 1 維持 1：verify k+1 個 token 只在 compute 閒置時才是一個 decode step 的價錢；大 batch 與 MoE 會打破。

=== Page 23 === Draft models（section）

=== Page 24（25 是 build）=== Most drafters reuse the target model
分類表：Separate model（T5-small、Llama 3.2 1B）／Self-speculation，target 自己的 layer 或 hidden state（LayerSkip、SWIFT）／Prediction heads（Medusa）／Feature-level（EAGLE、EAGLE-2、EAGLE-3）／Native multi-token prediction（DeepSeek-V3 MTP）／Parallel and block（DFlash、DSpark）／Retrieval，看過的文字（n-gram lookup、SuffixDecoding）。

=== Page 26 === DistillSpec trains the drafter to agree
問題：現成小 model 是為品質訓練的，不是為了和 target 一致，α 低。α 量的是重疊的機率，所以向 target distill 過的 drafter α 較高。做法：在 drafter 自己抽出的 prefix 上向 target distill（on-policy），divergence 依任務與 decoding 策略挑。問題：target 能不能自己 draft，不用第二個 model？

=== Page 27 === LayerSkip drafts with early layers
問題：speculation 通常要第二個 model：多一份 weights、第二份 KV cache、相同的 tokenizer，target 一換就要重訓。一般訓練的 model 中間層接 LM head 解不出字，early exit 的 draft 很差。做法：訓練時 layer dropout + early-exit loss；用 1…ℓ 層 draft，用 ℓ+1…L 層 verify，重用 draft 的 KV cache。

=== Page 28 === LayerSkip verifies only the skipped layers
[Figure: 1…ℓ 層 draft k 次，共用 LM head；ℓ+1…L 層 verify。] cost ≈ k·ℓ/L + (1−ℓ/L) 個 pass，對比 separate drafter 的 k·c+1。一個 model、一份 cache、沒有 drafter weights；訓練讓 early exit 可用（dropout 隨深度增加、共用 head 上的 exit loss）；SWIFT 不用訓練，跳過中間層，哪幾層用 Bayesian optimization 挑。

=== Page 29 === Medusa adds heads that guess ahead
問題：separate draft model 難取得、難 serve。最後一層的 hidden state 帶有後面幾個 token 的訊號，小 head 訓練便宜，backbone 可以凍結。做法：在最後的 hidden state 上加 K 個 head，head k 預測 token t+k+1；把各 head 的 top 猜測組成 tree，用 tree attention 一個 pass 驗完。

=== Page 30 === Medusa heads lose accuracy with depth
一個 target pass：所有 head 讀同一個 hidden state h。LM head 預測 "sat"（t+1）；head 1–3 預測 t+2 到 t+4 的 "on"／"down"／"the"／"a"／"mat"／"rug"。各 head 看不到彼此選了什麼，越後面越不準；tree 留下最常被接受的路徑，補回一部分；兩種訓練：凍結 backbone（Medusa-1）或一起 fine-tune（Medusa-2）。問題：後面的 head 如果看得到前面的猜測呢？

=== Page 31 === EAGLE drafts from the target's features
問題：token-level 的 drafter 收得少；小 model 預測下一個 token 不準，Medusa 的 head 互相看不到。倒數第二層的 feature 比 token 規律、較好外推；但 sampling 之後下一個 feature 是模糊的，除非 drafter 知道抽到了哪個 token。做法：預測下一個 feature 而不是下一個 token，並把抽到的 token 餵給 drafter。EAGLE（ICML 2024）、EAGLE-2（EMNLP 2024）、EAGLE-3（NeurIPS 2025）。

=== Page 32 === Each EAGLE version closed one gap
EAGLE-1（ICML 2024）：小 drafter 猜 token 不準 → draft feature，回餵抽到的 token。EAGLE-2（EMNLP 2024）：每個 context 用同一棵固定的 tree → 依 drafter 的 confidence 長 tree。EAGLE-3（NeurIPS 2025）：訓練沒看過自己的猜測 → 在自己的輸出上訓練，融合三層。EAGLE-4（preprint, 2026）：每種負載同一個 tree 大小 → 依量到的成本定每棵 tree 的大小。

=== Page 33 === EAGLE-1 drafter: one layer, fed its own guesses
context 把每個 hidden state 和從它抽出的 token 配對：h(How)、h(can)、h(I)、h(do)。Draft step 1：一層 decoder layer 預測下一個 hidden state，target 凍結的 LM head 把它轉成 token。Draft step 2：drafter 回餵自己預測的 hidden state。

=== Page 34 === EAGLE-2 grows a confidence-shaped tree
node value = 路徑上 drafter confidence 的乘積。例："I" 之後 am .70、will .20；going .42、not .14、be .16、go .02、to .38、home .02、there .08、fine .05。取 value 最高的 6 個去驗。confidence 近似 acceptance（drafter 是 calibrated 的）。每層展開 top-k，再 rerank 成 m 個 node（例 k=2、m=6；論文 k=10、m=48–60）。同一個 drafter 不重訓，比 EAGLE-1 快 20–40%。

=== Page 35 === EAGLE-3 fuses low, mid and high layers
drafter 讀 target 的低、中、高三層，concat 後過一層 FC，每個 token 得到融合向量 g，取代 EAGLE-1 的最後一層輸入。改動：預測 token 不預測 feature（拿掉 feature loss）；融合三層；train as you infer。

=== Page 36 === EAGLE-3 trains on its own drafted outputs
EAGLE-1 只在真的 hidden state 上訓練，後面的 draft step 沒練過接自己的猜測。EAGLE-3 只有 token loss；第三個位置起讀自己的輸出，和 inference 一致。

=== Page 37 === EAGLE-4 sizes each tree from measured cost
來源：EAGLE-4 Team, 2026,〈One Flexible Drafter for All Batch Sizes and Hardware〉。一個 drafter，tree 大小依負載：batch 1 用又寬又深的 tree，大 batch 用短 chain。較便宜的 LM head：low-rank hidden head 先選 shortlist，full head 只算 shortlist；draft cost 降 40% 以上、仍保有全部 vocabulary。做法：校準一次（依 batch、context、tree 大小量 verify latency）；gain÷cost 高於門檻就繼續長。
[Figure: plain decoding、speculation、GPU 閒置時間的時間軸。]

=== Page 38 === The LM head outweighs the drafter
Llama-3-8B：hidden 4,096、vocabulary 128,256。每個 draft step 讀的 weights：full LM head 約 525M；drafter layer 約 220M；low-rank head 約 34M。shortlist 的 full-head rows 約 1M。

=== Page 39 === EAGLE was widely used in production
EAGLE 在凍結的 target 的 feature 上訓練小 drafter，provider 可以替已經在 serve 的 model 加一個。Meta（Llama 3、Llama 4）：EAGLE 進 serving stack，online distillation、tree attention、batching 的修正，H100；大 batch 下 1.4–2.0×。Baseten：替客戶的 model 訓練 EAGLE-3 head；production 1.5–2.5×。引用：〈Efficient Speculative Decoding for Llama at Scale: Challenges and Solutions〉、〈How to train custom EAGLE-3 heads for speculative decoding〉。

=== Page 40 === DeepSeek-V3 trains its own drafter
問題：事後訓練的 drafter 要追 target 的分佈，model 每改版就要新的 drafter。多預測幾步讓訓練訊號更密、可能有助 planning；一起訓練的 module 和主 model 保持對齊。做法：一個串接的 MTP module（共用 embedding 與 output head、一個 Transformer block）在 pretraining 時預測 t+2；inference 時當 k=1 的 drafter。

=== Page 41 === One draft token caps MTP near 2×
[Figure: 主 model（61 層）出 t_{i+1}；MTP module 拿 h_i，normalize、和 t_{i+1} 的 embedding concat 再 project，過一個 Transformer block，output head 預測 t_{i+2}。] 看得到真的 t+1 embedding（Medusa 的 head 看不到）；k=1 時 E = 1+α ≈ 1.9（接受率 85–90%），實測 1.8× tokens/s；L = Lmain + λ·LMTP（λ = 0.3，之後 0.1）；MTP weights 14B，主 model 671B。

=== Page 42 === DFlash drafts a block in one pass
問題：EAGLE 這類 autoregressive drafter 出 k 個 token 要 k 個串行的 pass，draft latency 隨 k 長。Diffusion LM 平行填位置，單獨用品質差；當 drafter 時錯誤會被 verify 抓到，只剩速度重要。做法：輕量的 block-diffusion drafter，以 target 幾層融合的 hidden feature 為條件，一個 forward pass 預測 16 個 token 的 masked block。

=== Page 43（44 是 build）=== Long blocks pay off in DFlash
例（示意，k=4）：EAGLE 式要 d1…d3 逐個 draft 再 verify；DFlash 一個 block 出 d1…d4 再 verify。輸入是 token t 加幾個 mask，輸出 t, d1…d4。draft cost 是平的（16 個 token 的 block 一個 draft pass）；context 從 target 的融合 hidden state 來；訓練用 random anchor。

=== Page 45 === DSpark verifies only the likely prefix
問題：平行 drafter 越後面越不準，整個 block 都驗會浪費別的 request 要用的 target compute。多驗幾個划不划算，看每個 request 的接受率與當時的負載。做法：在 DFlash 的平行 backbone 上加一個輕量的 sequential head、一個預測 prefix 存活的 confidence head，scheduler 依負載定每個 request 的 verify 長度。

=== Page 46 === In production, block drafters beat MTP
DeepSeek DSpark in V4：與 DeepSeek-V4 Flash、Pro 一起部署；confidence head 在真實流量下定每個 request 的 verify 長度；每個使用者比 MTP-1 快 60–85%。DFlash：SGLang、vLLM、TensorRT-LLM 支援；vLLM 上 DFlash checkpoint 取代 EAGLE-3 只要改 config；Gemma 4 31B 上最高 5.8×。引用：DSpark 論文；NVIDIA〈Boost Inference Performance up to 15x on NVIDIA Blackwell Using DFlash Speculative Decoding〉。

=== Page 47 === Retrieval-based drafts does not need a model
問題：agent 的輸出又長又重複；model drafter 不利用重複，n-gram lookup 只找目前的 prompt。Agent 跨呼叫重複文字（code edit、SQL、tool call），之前的 prompt 與輸出的 cache 可以便宜地猜很長。做法：在 CPU 上維護過去輸出（global）與目前 request 的 suffix tree；比對最後 p 個 token，draft 一棵最多 α·p 個 token 的 tree，依各個接續出現的次數評分。論文：SuffixDecoding。

=== Page 48 === Long guesses are nearly free
CPU suffix tree 裡的過去輸出："fix the bug in parser"（×2）、"fix the bug in lexer"、"fix the test"。新 request 結尾 "fix the"，p = 2。計數：bug 3、test 1、in 3、parser 2、lexer 1。標出計數最高的路徑，最多 α·p = 3 個 token（α = 1.5）。CPU 查表，c ≈ 0；比對越長 draft 越長；沒比對到就照常 decode；多數好處來自 global history；agentic 任務最高 5.3×，在那裡比 EAGLE-2/3 快 2.8×；開放式聊天搭配 EAGLE-3。

=== Page 49 === In production, retrieval-based SD is common
Cursor speculative edits：一次編輯之後檔案大部分不變，原檔就是 draft；一個 pass 驗一長段，只有改動的地方逐 token decode。Cursor 的 70B model 重寫整個檔案，不跑 draft model；13× faster，約 1,000 tokens/s。OpenAI Predicted Outputs：呼叫端送預期輸出，相符的文字回得較快；被拒的 token 照樣計費。好處和檔案留下來的比例成正比；整個重寫就退回一般 decode。引用：Cursor〈Editing Files at 1000 Tokens per Second〉、OpenAI〈Predicted Outputs〉。

=== Page 50 === Most drafters reuse the target model（重複 p.24 的分類表）

=== Page 51 === Verification（section）

=== Page 52 === SpecInfer verifies a tree in one pass
問題：一個小 model 的一條 draft 常常前面就錯，第一個被拒之後後面全丟。小 batch 時 verify pass 有閒置 compute，驗很多候選和驗一個差不多價錢。做法：把小 model 的猜測併成 token tree，用 tree mask 一個 pass 驗每個 node，用 multi-step speculative sampling 保持輸出精確。

=== Page 53 === Trees yield longer accepted runs
Chain（每個位置一個猜測）："The cat" → is ✗ …，+1 token。Tree（每個位置 top-2）："The cat" 分出 sat、is ✗、on、down ✗、on、the …，6 個 node 驗完 +4 token。一層只要有一個 child 過就過；batch 1 時 6 個 tree node 和 3 個 chain draft 同樣是 3.3 ms 的 pass；node 攤平、mask 成只看得到祖先。問題：每個分支歷史不同，一個 pass 怎麼全驗？

=== Page 54 === One pass checks every branch
node：1 sat、2 is、3 on、4 down、5 on、6 the。(1) 攤平，每個 node 的 position = n + depth；(2) mask：每個 node 只看 context 與祖先；(3) 一個 target pass 給每個 node 的 p；(4) 走最長的通過路徑，例 1→3→6；(5) compact：把那條路徑的 KV 複製到 n+1…n+3。attention mask 裡 sibling 互相看不到。

=== Page 55 === Ragged batches: one flat pass for all requests
vLLM 內部。Request A：k=4（t, d1–d4）。B：k=2。C：k=0（speculation 關）。攤平的 verify batch：9 個 token，offset 0、5、8、9。一個 target pass 讀一次 weights 處理 9 個 token，輸出依 offset 切開：A 5 個、B 3 個、C 1 個。各 request 各自接受或拒絕。每個 request 加 1+kᵢ 個 query token；varlen attention 用每一步重建的 offset 索引。

=== Page 56 === Speculation costs extra compute
[Figure: 每個留下的 token 的 target FLOPs，相對 plain decoding，k=4（不含 drafter）。α 0.5 → 2.6×、0.6 → 2.2×、0.7 → 1.8×、0.8 → 1.5×、0.9 → 1.2×。] 每個留下的 token 的成本 = (k+1)/E。α=0.8、k=4：5 個驗過的位置留 3.36、丟 1.64。Drafter 的 FLOPs 加 k·Nd/Nt；1B drafter、8B target、k=4 是 0.6（註：照式子是 0.5，0.6 可能含 bonus 位置或四捨五入，文章不用）。compute-bound 時 throughput ∝ E/(k+1) < 1（α < 1），那時最佳 k 是 0；k 要跟著負載。

=== Page 57 === Sequoia picks the best tree shape
問題：固定形狀的 tree 長大後收益持平；top-k sampling 在某些 temperature 失效；沒有一個 tree 大小適合所有 GPU。每個 child 位置的接受率可以對一組 model 量一次，所以給定 node 預算的最佳 tree 是最佳化問題。做法：dynamic program 建出期望接受 token 數最大的 tree；sampling without replacement 讓 verify 穩健；profiler 替每種 GPU 挑 tree 的大小與深度。

=== Page 58 === Size the tree to the GPU
E ≈ Σ_v（路徑上 drafter confidence 的乘積）。例："The cat" → sat .60、is .30、on .48、down .09、on .21、the .43。留 top 4：E ≈ .60+.48+.43+.30 = 1.81／pass。貪心可行（路徑值只會變小，top m 一定成 tree）；DP 多找到最多 33% 的 token；接受的 token 數大致隨 tree 大小對數成長，verify 成本過了 knee 線性成長。SGLang 的參數：num-steps = 深度、eagle-topk = 寬度、num-draft-tokens = m。

=== Page 59 === Lossy speculative decoding: relax the loop
pipeline：drafter → target 算分 → 留不留（exact test）→ 輸出，可另加 learned judge。五個可以多收的地方：(1) draft 什麼；(2) 什麼算相符；(3) 誰來驗；(4) 檢定；(5) 加 judge。Exact SD 用完整的 target 驗；每一種放寬都改變輸出分佈。

=== Page 60 === Draft whole reasoning steps
drafter 寫一整個 reasoning step；target 或 judge 打分；低分的才重生。SpecReason、Lookahead Reasoning、ConfSpec、SPEC-RL。

=== Page 61 === Accept near-duplicate tokens
target 偏好 "kitten" 時也收 "cat"，或相鄰的 image token。LANTERN、grouped SD、speech SSD、Spec-VLA。

=== Page 62 === Verify with a cheaper target
用便宜版的 target 驗（sparse KV cache 或較少的 expert）。verify 便宜，輸出偏離完整 model。Dustin、MoE-Spec。

=== Page 63 === Loosen the acceptance test
target 覺得夠可能就收，即使 exact test 會拒。Lenience、top-β、typical acceptance。

=== Page 64（65、66 是 build）=== Let a judge keep good rejections
小 classifier 讀 target 在被拒 token 的 hidden state，不合不傷答案時留下。Judge Decoding、AutoJudge、SelfJudge、FLy。

=== Page 67 === Lossy SD relaxations: five places to accept more（p.60–64 的總表）

=== Page 68 === Optimizing Speculative Decoding in Systems（section）

=== Page 69 === Speculation fits in one engine step
vLLM 內部：drafted、verified、accepted 的 token 語意一致。k=4 的例子：(1) Draft：drafter q 提案。(2) Verify：target p 算分。(3) Accept：sampler 留 sat、on、the，拒 mat。(4) Commit：scheduler commit "The cat sat on a"。

=== Page 70 === Step time: drafts cost nothing until the GPU is busy
來源：NVIDIA H200 datasheet（4.8 TB/s HBM3e；989 TFLOPS dense BF16）。Llama-3-8B FP16 的理想 roofline，只算 weights。[Figure: 每個 verify pass 的 step time，batch 1、16、64、256；y 軸 0–25 ms。] 約 206 tokens 之前是平的（每個 pass 等 16 GB 的 weight read，80 個 token 和 16 個一樣）；過了之後每個 token 加約 0.016 ms，320 tokens ≈ 5.2 ms，1,280 tokens 20.8 ms（原本 3.3 ms）。

=== Page 71 === Large batches erase the free compute
k=4 時一個 verify pass 的 token 數：batch 1 → 5、batch 16 → 80、batch 64 → 320（超過約 206 的上限）。每個使用者 vs 總量：batch 16，k=4 把每人 299 → 1,005 tok/s，step 仍 3.3 ms。batch 64：320 tokens／pass、5.2 ms，每人 647 tok/s、總量 41K。batch 256：k=4 把 step 拉到 20.8 ms，每人 162 tok/s、總量 41K，低於 k=0 的每人 241、總量 62K。假設：理想 H200 roofline、α = 0.8、只算 weights、drafter 免費。Batching 和 speculation 花的是同一批約 206 個免費位置：batching 換總 throughput，speculation 換每個使用者的速度。引用：〈Optimizing Speculative Decoding for Serving LLMs Using Goodput〉。

=== Page 72 === TurboSpec picks k every step
問題：continuous batching 下 speculation 可能拉高 latency；request rate 高或接受率低時，驗被拒的 draft 搶走別的 request 的 compute。最佳 k 取決於 batch 大小與接受率，兩者每一步都在變；接受長度與 batched step time 都可預測。做法：goodput = 產生的 token ÷ step time。用接受歷史預測每個 request 的接受長度，用線性模型預測 step time，挑讓 goodput 最大的 k。

=== Page 73 === TurboSpec runs a goodput loop every step
(1) Track α：接受率的移動平均。(2) Predict E：每個 k（含 0）的 E(k)。(3) Predict T：batched token 數的線性模型。(4) Pick k：goodput E/T 最高的 k，跑這一步。下一步用實際接受的更新 α。α=0.8 的例：batch ≤16 → k ≈ 5；batch 64 → k ≈ 2；batch 256 → k = 0。

=== Page 74 === The best k shrinks as batches grow
[Figure: goodput 相對 plain decoding vs k（0–8），1B drafter、Llama-3-8B、理想 H200 roofline、α = 0.8；y 軸 0–2.5×。] batch ≤16 峰值 2.08×；batch 64 峰值 1.86×；batch 256 在 k=0 是 1.00×，往下掉到 0.42×。最佳化 goodput 不是 acceptance（Σ Eᵢ(kᵢ) ÷ step time）；最佳 k 隨負載縮小；SmartSpec 在小 batch 看到 k > 4；每多一個 draft 多一個 drafter pass（這裡 1B model 0.52 ms），所以小 batch 也有峰值；尖峰負載時不提案；輕負載時 latency 最多低 3.2×。

=== Page 75 === Long context revives speculation
問題：一般認為 speculation 只在小 batch 划算。長 context 時 KV 的讀取佔主導，大 batch 仍是 memory-bound。做法：draft 用固定大小的 sparse KV cache，verify 用完整的 cache；drafter 用 sink token 加最近的 window（StreamingLLM 式的 sparse KV；WebFetch 第一次回傳寫成 "skips sink tokens"，照 StreamingLLM 的做法更正，論文 PDF 只確認到「StreamingLLM、KV 預算 512」）。MagicDec。

=== Page 76 === KV reads are private to each request
Weights：讀一次服務整個 batch。32 個 request、各 5 個 token → 約 160 FLOPs／byte，batching 把它推向 H200 要的 206。KV cache：各讀各的。8K context 的每 1 GB 只服務自己的 5 個 token，GQA 下約 4 FLOPs／byte，任何 batch 都遠低於 206。

=== Page 77 === Speedup grows with batch at long context
Llama-3-8B、batch 32、一張 H200，每個 decode step 讀的 bytes：1K context 是 weights 16 GB + KV 約 4.4 GB = 20.4 GB；8K context 是 16 GB + 34 GB = 50.4 GB。draft cost 不隨 context 變；drafter 可以是 target 自己（sparse KV）。attention 在 GQA 下約 4 FLOPs／KV byte，仍 memory-bound；context 超過約 4K 後收益變大，batch 32–256 最高 2.51×（Llama-3.1-8B）。MagicDec。

=== Page 78 === Cascade turns speculation off for MoE
問題：MoE model 每個被驗的 token 各自 route 到自己的 expert，驗 k 個 draft 要讀多很多 weights；always-on speculation 讓 request 最多慢 1.5×。收益隨 model 與任務變（Mixtral、k=3：code 快 39%，math 慢 54%），但在一個 request 的短時間內穩定。做法：utility = token gain ÷ verification cost。每個 request 短暫試幾個 k，用最好的跑較長的一段；utility < 1 就關。〈Utility-Driven Speculative Decoding for Mixture-of-Experts〉。

=== Page 79 === Short tests limit MoE slowdown
Mixtral 的一層、k=7：8 個 expert、每個 token 2 個。decode 1 個 token 碰 2 個 expert；verify 8 個 token 碰約 7 個。期望碰到的 expert：N(1 − (1 − k/N)^n) ≈ 7.2／8（3.6×），實測約 3×（相鄰 token 共用 expert）。Cascade：短測試（k=2 與 off），再跑較長的 set phase；utility < 1 關。關了仍花 2–3%（drafter 要維持自己的 KV）；expert 越細越吃虧（DeepSeek-V3 碰到 routed expert 的 7.2×，Mixtral 3.6×）；最壞 slowdown 5%（原本 1.5×），throughput 比 static k 多 7–14%。

=== Page 80 === Decide k at run time
SmartSpec（batch size）：E 來自接受歷史，T 來自線性 step-time 模型；尖峰時 k=0；latency 最多低 3.2×。Cascade（MoE）：短 phase 試 k；utility < 1 關，但 drafter 繼續跑（2–3%）；最壞慢 5%。DSpark（production）：confidence head 估 prefix 存活；scheduler 依 load profile 定 verify 長度；每個使用者快 60–85%。三者最大化同一個 goodput，差別只在怎麼估 E。

=== Page 81 === Every idea pulls one of three levers
S = E/(ck+1)。Raise E：DistillSpec、EAGLE-3（訓練 drafter 去一致）；SpecInfer、EAGLE-2、Sequoia（token tree）；Judge Decoding（收 near-miss）。Shrink c·k：重用 target（LayerSkip、Medusa、EAGLE、MTP）；一個 pass draft 全部 k 個（DFlash、DSpark）；抄看過的文字（n-gram lookup、SuffixDecoding）。Keep the 1 at 1：k 跟著負載（SmartSpec、EAGLE-4）；長 context 時 speculate（MagicDec）；MoE 時關掉（Cascade）；只驗可能的 prefix（DSpark）。

=== Page 82 === Next class
11/16 KV-cache optimization and model architectures（student-led）；11/18 student sharing III；Assignment 5 11/24 交。

=== Page 83 === Optional topics
Lossy speculative decoding；S = E/(ck+1)。

TOTAL PAGES: 83

## Readings（https://cs2680.com/readings/nov-11.html，2026-12-20 抓，45 篇，七組）

Guess ahead, verify in parallel
1. Fast Inference from Transformers via Speculative Decoding · 2022 · https://arxiv.org/abs/2211.17192
2. Accelerating Large Language Model Decoding with Speculative Sampling · 2023 · https://arxiv.org/abs/2302.01318
3. Blockwise Parallel Decoding for Deep Autoregressive Models · 2018 · https://arxiv.org/abs/1811.03115

Where the guesses come from
4. Improving Speculative Decoding via Knowledge Distillation (DistillSpec) · 2023 · https://arxiv.org/abs/2310.08461
5. Draft & Verify: Lossless LLM Acceleration via Self-Speculative Decoding · 2023 · https://arxiv.org/abs/2309.08168
6. Enabling Early Exit Inference and Self-Speculative Decoding (LayerSkip) · 2024 · https://arxiv.org/abs/2404.16710
7. On-the-Fly Self-Speculative Decoding for LLM Inference Acceleration (SWIFT) · 2024 · https://arxiv.org/abs/2410.06916
8. Simple LLM Inference Acceleration Framework with Multiple Decoding Heads (Medusa) · 2024 · https://arxiv.org/abs/2401.10774
9. Speculative Sampling Requires Rethinking Feature Uncertainty (EAGLE) · 2024 · https://arxiv.org/abs/2401.15077
10. Faster Inference of Language Models with Dynamic Draft Trees (EAGLE-2) · 2024 · https://arxiv.org/abs/2406.16858
11. Scaling up Inference Acceleration of LLMs via Training-Time Test (EAGLE-3) · 2025 · https://arxiv.org/abs/2503.01840
12. Efficient Speculative Decoding for Llama at Scale: Challenges and Solutions (EAGLE at Meta) · 2025 · https://arxiv.org/abs/2508.08192
13. DeepSeek-V3 Technical Report (MTP) · 2024 · https://arxiv.org/abs/2412.19437

Drafting a whole block in one pass
14. Block Diffusion for Flash Speculative Decoding (DFlash) · 2026 · https://arxiv.org/abs/2602.06036
15. Decoupling Causal Modeling from Autoregressive Drafting (Domino) · 2026 · https://arxiv.org/abs/2605.29707
16. Confidence-Scheduled Speculative Decoding with Semi-Autoregressive Generation (DSpark) · 2026 · https://arxiv.org/abs/2607.05147
17. Keep Drafting Parallel (DFlash 2) · 2026 · blog · https://inco.ai/blog/dflash2/
18. Draft in Parallel, Condition Through Depth (DSpine) · 2026 · https://arxiv.org/abs/2609.36173
19. Parallel Speculative Decoding Without a Drafter-Side KV Cache (H-Spec) · 2026 · https://arxiv.org/abs/2609.24197
20. Unlocking Lossless Speedups in LLMs via Discrete Diffusion (Uno) · 2026 · https://arxiv.org/abs/2609.04010

Drafting from text already seen
21. Retrieval-Based Speculative Decoding (REST) · 2023 · https://arxiv.org/abs/2311.08252
22. Break the Sequential Dependency of LLM Inference Using Lookahead Decoding · 2024 · https://arxiv.org/abs/2402.02057
23. Prompt Lookup Decoding · 2023 · code · https://github.com/apoorvumang/prompt-lookup-decoding
24. Extreme Speculative Decoding for Emerging AI Applications (SuffixDecoding) · 2024 · https://arxiv.org/abs/2411.04975
25. Editing Files at 1000 Tokens per Second (speculative edits) · 2024 · blog · https://cursor.com/blog/instant-apply

Verification trees and acceptance rules
26. Accelerating Generative LLM Serving with Tree-based Speculative Inference and Verification (SpecInfer) · 2023 · https://arxiv.org/abs/2305.09781
27. Scalable, Robust, and Hardware-aware Speculative Decoding (Sequoia) · 2024 · https://arxiv.org/abs/2402.12374
28. Massively Parallel Speculative Decoding for Interactive LLM Inference on Consumer Devices (SpecExec) · 2024 · https://arxiv.org/abs/2406.02532
29. Block Verification Accelerates Speculative Decoding · 2024 · https://arxiv.org/abs/2403.10444
30. Faster Speculative Sampling Requires Going Beyond Model Alignment (Judge Decoding) · 2025 · https://arxiv.org/abs/2501.19309
31. Revisiting Lossy Verification in Speculative Decoding · 2026 · https://arxiv.org/abs/2607.26627
32. A Practical Investigation of Training-free Relaxed Speculative Decoding · 2026 · https://arxiv.org/abs/2607.08690

Inside a serving system
33. Inside vLLM: Anatomy of a High-Throughput LLM Inference System · 2025 · blog · https://vllm.ai/blog/2025-09-05-anatomy-of-vllm
34. Closed-loop Speculation Control System for Optimizing LLM Serving Goodput (SmartSpec / TurboSpec) · 2024 · https://arxiv.org/abs/2406.14066
35. Breaking the Latency-Throughput Tradeoff for Long Context Generation (MagicDec) · 2024 · https://arxiv.org/abs/2408.11049
36. Adaptive Verification Depth Pruning for Batched Speculative Decoding (D-cut) · 2026 · https://arxiv.org/abs/2607.14647
37. Utility-Driven Speculative Decoding for Mixture-of-Experts (Cascade) · 2025 · https://arxiv.org/abs/2506.20675
38. Breaking the Serial Barrier in LLM Inference (Mirror speculative decoding) · 2025 · https://arxiv.org/abs/2510.13161
39. Online Speculative Decoding · 2023 · https://arxiv.org/abs/2310.07177
40. Accelerating Multi-SLO LLM Serving with SLO-Customized Speculative Decoding (AdaServe) · 2025 · https://arxiv.org/abs/2501.12162
41. Speculative Decoding for Batch Inference of LLM Agents (AgentSpec) · 2026 · https://arxiv.org/abs/2608.24004

Training drafters
42. A Flexible and Efficient Open-Source Training Framework for Speculative Decoding (SpecForge) · 2026 · https://arxiv.org/abs/2603.18567
43. Speculators · 2025 · code · https://github.com/vllm-project/speculators
44. TorchSpec · 2026 · code · https://github.com/torchspec-project/TorchSpec
45. Dynamic Position-Aware Cross-Entropy for Parallel Speculative Drafting (D-PACE) · 2026 · https://arxiv.org/abs/2605.18810
