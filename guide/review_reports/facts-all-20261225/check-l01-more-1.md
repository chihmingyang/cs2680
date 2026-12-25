# l01-more #top、#i7、#i8、#i9 查證結果：不是 OK 的

## 錯｜#i8 圖3 內容（同一個說法還出現在：圖上的字「NVLink 900 GB/s 15 ms」與那一條長條；題庫 docs/l01-more.html 1027 行）
頁面寫：NVLink 約 900 GB/s，約 15 毫秒，對應放在同一台機器的另一張 GPU。PCIe 5.0 x16 單向約 64 GB/s，約 0.2 秒
來源說：900 GB/s 是兩個方向加起來的總頻寬。H100 有 18 條 NVLink，每條每個方向 25 GB/s，單向是 450 GB/s。同一篇寫 PCIe Gen 5 總共 128 GB/s、每個方向 64 GB/s。　https://developer.nvidia.com/blog/nvidia-hopper-architecture-in-depth/
為什麼不是我看錯：搬 KV cache 只走一個方向，PCIe 那一條也用單向的 64，只有 NVLink 用了雙向合計，同一張圖兩把尺。來源紀錄寫著頁面原本有「合計」兩個字，後來刪掉了。站內〈Multi-GPU Parallelism〉的表寫的就是 NVLink 每個方向 450 GB/s。13.1 GB ÷ 450 GB/s ＝ 29 毫秒。
讀者會弄錯什麼：估 KV cache 在兩張 GPU 之間搬的時間時少算一半，也會以為 NVLink 比 PCIe 快 14 倍（實際 7 倍）。
建議改成：aria 改「NVLink 單向約 450 GB/s，約 29 毫秒」；圖上的字「450 GB/s」「29 ms」，長條寬 112.8 改 56.4；題庫 1027 行同樣改成「NVLink 單向約 450 GB/s，約 29 毫秒」
把握：高

## 過期｜#i8 圖2 內容（同一個說法還出現在：圖上的字「200K token／常見 model 的 context 上限」；題庫 docs/l01-more.html 964 行；別頁 docs/l01.html 705、720、1893、3725、3733 行）
頁面寫：200K token，常見 model 的 context 上限，26.2 GB。
來源說：Claude 現行的 model（Fable 5.2、Opus 5.6、Sonnet 5.6、Haiku 5.5）都是 1M token；OpenAI 現行列出的 model 是 1.05M。　https://platform.claude.com/docs/en/about-claude/models/overview.md 、https://platform.openai.com/docs/models
為什麼不是我看錯：200K 只剩較舊的 model。站內〈Context Management〉也寫 2026 年主流 model 的 window 已經到 1M。頁面引的 TraceLab 裡，Claude Code 的 prefix 的 P99 是 918K，已經超過這個「上限」。
讀者會弄錯什麼：拿 26.2 GB 當一個請求最多佔多少來規劃容量；照 1M 算，同一個 8B model 是 131 GB，差 5 倍，一張 GPU 放不下一個。
建議改成：aria 改「200K token，較舊的 model 的 context 上限，26.2 GB；2026 年主流 model 的上限是 1M，約 131 GB，畫不進這張圖」；圖上小字改「較舊 model 的上限；現在多是 1M（131 GB）」
把握：高

## 過頭｜#i7 註 t1 ¶5（decode 的 arithmetic intensity 約 n）
頁面寫：Decode，batch 有 n 個請求。讀一次參數替 n 個 token 算，約 n，n 越大越接近 295。
來源說：重算，用頁面自己的 W ＝ 16 GB、K ＝ 0.54 GB。每一步要讀的還有 n 份 KV cache，所以整步的 intensity 是 n × 16 ÷ (16 + n × 0.54)：n ＝ 8 是 6，n ＝ 32 是 15，n ＝ 295 是 27，再大也只到約 30（加上 attention 的運算約 34）。
為什麼不是我看錯：這個註把 arithmetic intensity 定義成「workload 每讀 1 byte 做幾次運算」，KV cache 也是要讀的 byte。下一段正文就說 KV cache 不能分攤。站內 GPU Basics 寫的是「weights 的 intensity 變成約 B」，有這個限定，這裡掉了。
讀者會弄錯什麼：以為 batch 開到近 300，decode 就會變成卡在算力。實際上 context 4K 時怎麼加都到不了，context 越長上限越低，該做的是縮小 KV cache，不是繼續加 batch。
建議改成：Decode，batch 有 n 個請求。讀一次參數替 n 個 token 算，只看參數約 n；但每個請求的 KV cache 也要讀，不能分攤，所以整步比 n 低，而且有上限：本章的例子（8B、context 4K）n 再大也只到約 30，離 295 還很遠。
把握：高

## 過頭｜#i7 ¶11（prefill 只能延後；同一個說法還出現在：#i7 圖4 內容、圖上的字「一個長 prefill，卡住所有正在 decode 的請求」；題庫 docs/l01-more.html 868、1768 行）
頁面寫：GPU 在算一個長 prompt 的 prefill，同一批正在 decode 的請求要等它算完才能生成下一個 token……反過來，為了讓 decode 順，prefill 只能延後，TTFT 又變長。
來源說：還有第三種做法 chunked prefill：把長 prefill 切塊，和 decode 併在同一步算。vLLM 文件寫 "chunked prefill is enabled by default whenever possible"，每一步先排 decode，剩下的額度才給 prefill。　https://docs.vllm.ai/en/latest/configuration/optimization.html
為什麼不是我看錯：站內〈Batching, Scheduling & KV Memory〉也寫 vLLM 預設開著 chunked prefill，而且建議一兩台機器時先用它、調 token budget 就好。來源紀錄寫著這一句原本有「切碎」，因為沒有解釋才刪掉，刪完「只能」就不成立了。切塊之後 TTFT 還是會變長，所以取捨仍在，只是輕得多。
讀者會弄錯什麼：以為不拆就一定會被長 prompt 卡住，跳過一個參數就能做的事，直接去做 disaggregated serving。
建議改成：反過來，為了讓 decode 順，prefill 只能延後，或切成小塊、每一步和 decode 一起算一塊（chunked prefill，vLLM 預設就這樣做），TTFT 還是變長。圖4 上排的字改「同一張 GPU、prefill 不切塊：一個長 prefill，卡住所有正在 decode 的請求」
把握：高

## 過頭｜#i7 ¶11（DistServe 多好幾倍）
頁面寫：作者的實驗裡，同樣的延遲目標下，能服務的請求比放在一起時多好幾倍。
來源說：7.4 倍是最好的一組（"up to 7.4×"）。各組結果：對 vLLM 是 2.0 到 5.7 倍；對有 chunked prefill 的 DeepSpeed-MII，聊天是 1.6 到 7.4 倍，寫程式 1.6 倍，摘要 1.8 倍。　https://arxiv.org/html/2401.09670 （§6.2）
為什麼不是我看錯：當時的 vLLM 沒有 chunked prefill，現在預設有。和現在的預設最像的對照組是 DeepSpeed-MII，寫程式與摘要都不到 2 倍，只有聊天的某些 model 到好幾倍。
讀者會弄錯什麼：以為拆開固定能多服務好幾倍，據此買 GPU；換成現在的 serving 引擎當對照，可能不到兩倍。
建議改成：作者的實驗裡，同樣的延遲目標下，能服務的請求是放在一起時的 1.6 到 7.4 倍，看 model、workload 和對照的系統。
把握：高

## 過頭｜#i7 圖4 說明（同一個說法還出現在：#i7 ¶11「傳給 decode 的機器」、圖上的字「RDMA：網卡直接讀寫對方機器的記憶體」）
頁面寫：拆開之後長 prefill 不再卡住 decode，代價是 KV cache 要從一台機器搬到另一台（深紅）。
來源說：拆的是 GPU，不一定跨機器。DistServe 的主要實驗就是把 prefill 與 decode 放在同一台、走 NVLink，因為他們的機器之間只有 25 Gbps；Dynamo 的教學範例也是一台 8 張 H100，prefill 與 decode 各用不同的 GPU。　https://arxiv.org/html/2401.09670 （§6.1、§6.3）、https://docs.nvidia.com/dynamo/latest/kubernetes/disaggregated-serving/overview
為什麼不是我看錯：段首小標寫的是「拆到不同的 GPU」，對；圖說和「decode 的機器」把它窄化成跨機器。¶12「跨機器傳 KV cache 要靠 RDMA」有前提，不算錯。
讀者會弄錯什麼：以為只有一台 8 張 GPU 的 server、沒有 RDMA 網路就不能拆。
建議改成：圖說改「拆開之後長 prefill 不再卡住 decode，代價是 KV cache 要從一張 GPU 搬到另一張（深紅）；圖上畫的是跨機器，走 RDMA」；¶11 改「prefill 算完再把 KV cache 傳給 decode 的 GPU」
把握：中

## 過頭｜#i9 註 t2 ¶2（Runtime）
頁面寫：Runtime。GPU 上的執行緒分成很多組平行算，哪一組先算完、先把部分和加回去，每次可能不同；多個執行緒加到同一個記憶體位置時，誰先加也不固定。
來源說：這正是頁面引的那篇文章要反駁的說法。只有用 atomic add 的 kernel 才會這樣；LLM 的 forward pass 裡 "there is usually not a single atomic add present"，同樣的輸入重跑，結果每個 bit 都一樣。　https://thinkingmachines.ai/blog/defeating-nondeterminism-in-llm-inference/
為什麼不是我看錯：對一般 GPU 程式，這一段是對的。但這個註的標題是「同一個 prompt 為什麼有不同輸出」，前一段又說這三類是正文之外的來源，讀者會把它當成 LLM 輸出不同的原因之一；同一篇文章說它和 LLM inference 的 nondeterminism 無關。
讀者會弄錯什麼：以為平行運算本來就會亂，重現不了，不去查 batch size 和 kernel；或去開和這件事無關的 deterministic 設定。
建議改成：Runtime。多個執行緒用 atomic add 加到同一個記憶體位置時，誰先加不固定，每次重跑都可能不同。但 LLM 生成時用的 kernel 通常避開這種寫法，同一批輸入重跑結果相同，所以它不是正文那個現象的原因。
把握：高

## 查不到｜#i9 ¶8（GPU 的 MTBF；同一個數字還用在：#i9 表1 列1、表2 列1；題庫 docs/l01-more.html 1389、2467、2470、2724 行；別頁 l01 第 6 章「平均每 3 小時壞一張」）
頁面寫：GPU 的 MTBF（mean time between failures，單一元件平均多久故障一次）約 50,000 小時
來源說：只有課程筆記（slides/l01-notes.md p.34）有這個數字，而且同一行寫 AFR 9%，換算是約 97,000 小時，兩個對不上。用 Llama 3 論文反推：和 GPU 有關的故障是 16,384 × 1,296 小時 ÷ (419 × 58.7%) ≈ 86,000 小時；要把 419 次中斷（含網路、主機、軟體）全算在 GPU 頭上，才是約 50,700 小時。　https://arxiv.org/html/2407.21783 （§3.3.4）
為什麼不是我看錯：找過 guide/sources、課程筆記、WebSearch（GPU MTBF 50,000 hours、AFR 9%、16,384）、Delta 叢集的 GPU 可靠性論文 arXiv 2503.11901，都沒有單張 GPU 50,000 小時的來源。頁面下一段自己算出 Llama 3 是 5 小時一次，不是 3 小時，已經看得到這個落差。
讀者會弄錯什麼：把 50,000 當成量過的 GPU 規格，算備用 GPU 和 checkpoint 間隔時高估約 1.7 倍。量級與「故障是常態」的結論不受影響。
建議改成：GPU 的 MTBF（mean time between failures，單一元件平均多久故障一次）以課程用的 50,000 小時估（Llama 3 的紀錄反推約 86,000 小時，同一個量級），單張看很可靠。
把握：中

## 重開過的來源
2026-12-25：
https://developer.nvidia.com/blog/nvidia-hopper-architecture-in-depth/　NVLink 4 共 900 GB/s，18 條、每條每方向 25 GB/s；PCIe Gen 5 每方向 64 GB/s
https://www.servethehome.com/?p=68131　表格只寫 NVLink 900 GB/s、PCIe Gen5 128 GB/s，兩個都是合計
https://platform.claude.com/docs/en/about-claude/models/overview.md　現行四個 model 的 context window 都是 1M
https://platform.openai.com/docs/models　現行 model 的 context window 是 1.05M
https://docs.vllm.ai/en/latest/configuration/optimization.html　chunked prefill 預設開，先排 decode
https://docs.nvidia.com/dynamo/latest/kubernetes/disaggregated-serving/overview　現在是 v1.8.0；不拆較好的四種情況、沒有 RDMA 退回 TCP 都還在；範例是單機 8×H100
https://arxiv.org/html/2401.09670　DistServe §6.1–6.3：25 Gbps 的叢集、同機 NVLink；1.6–7.4 倍
https://www.usenix.org/conference/osdi24/presentation/zhong-yinmin　摘要 7.4 倍請求或 12.6 倍嚴的 SLO
https://arxiv.org/html/2606.30560　TraceLab Table 8 與 §7.4，頁面數字都對
https://arxiv.org/html/2605.26297　Table II 與 §III-A，頁面數字都對
https://www.microsoft.com/en-us/research/wp-content/uploads/2026/08/ghcp_traces-6.pdf　§9.1、Table 8、Takeaway 15、68K、9%，頁面數字都對
https://www.usenix.org/system/files/fast25-qin.pdf　Mooncake：115%／107%；§5.4.2 低於 100 Gbps 明顯變差（模擬不同頻寬）
https://thinkingmachines.ai/blog/defeating-nondeterminism-in-llm-inference/　26／55／42 秒、1,000 次相同；LLM forward pass 沒有 atomic add
https://arxiv.org/html/2407.21783　§3.3.4：54 天、466 次中斷、419 次非預期、GPU 58.7%、>90%
https://arxiv.org/html/2503.11901v4　Delta 叢集的 GPU 錯誤統計，沒有 50,000 小時這個數字
