## 錯｜#i4 ¶16（同一個算法還出現在：#i4 表2 列2、#i4 ¶14、#i4 圖6 說明與內容、#i4 ¶15 的「11.5 秒」）
頁面寫：「表裡的 KV cache 大小和 prefill 時間都和 token 數成正比，所以搬的時間佔 prefill 的幾成和 prompt 多長無關，只看 model、線路和算力（這是本文的推論）。」
來源說：表2 列2 漏算 attention 那一項。Inference Basics 第 4 章（l09 #i4 ¶3）用同一個 model 寫的式子是 2N × n + 2 × n² × d × L。代入 n = 65,536、d = 8,192、L = 80：第一項 9.18 × 10^15，第二項 5.63 × 10^15，合計 14.8 × 10^15，除以 800 TFLOP/s 是 18.5 秒，不是 11.5 秒，attention 佔 38%。所以 prefill 長得比 token 數快，搬 KV 佔的比例會隨 prompt 變長而下降：InfiniBand 在 8K 是 3.5%、64K 是 2.3%、128K 是 1.7%；25 Gb/s 是 56%、37%、27%。DistServe 附錄 A 的 prefill 模型也把 attention 另列一項。　docs/l09.html 第 4 章、https://arxiv.org/html/2401.09670
為什麼不是我看錯：表和 ¶14 都寫「粗估」，但 ¶16 不是粗估，是一條可以拿去用的規則，而且只在 prompt 短到 n² 項可以不計時才成立；這一節的例子是 6 萬多個 token，正好不成立。同一個站的兩堂對同一個 model 給出不同的算式。
讀者會弄錯什麼：長 prompt 的 prefill 時間低估約四成；也看不出「prompt 越長，拆開越划算」，而這正是 ¶18 的結論要靠的理由。
建議改成：
- 表2 列2 的名稱改「Prefill 的時間（每個 token 走過所有參數，加上 attention 的分數）」，式子改「(2 × 參數量 × token 數 + 2 × token 數² × d × 層數) ÷ 算力」，代入改「(9.2 + 5.6) × 10^15 ÷ (4 × 200 × 10^12) ≈ 18.5 s」。
- ¶14「第二列是粗估，算法在 Inference Basics〈每個 token 的 FLOPs〉」的連結改指到 Inference Basics 第 4 章〈FLOPs 決定 Prefill 的時間〉（d = 8,192、80 層）。
- 圖6：11.5 s 改 18.5 s，3.7%／15%／60% 改 2.3%／9%／37%，「也就是六成」改「將近四成」；第一條維持 412.9 寬的話，下面三條是 9.6、38.3、153.3。
- ¶15「11.5 秒」改「18.5 秒」。
- ¶16 整段改：「KV cache 的大小和 token 數成正比，prefill 的時間在 prompt 長時長得更快（attention 那一項隨 token 數的平方成長），所以 prompt 越長，搬的時間佔 prefill 的比例越小（這是本文的推論）。」
把握：高

## 過頭｜#i4 ¶15（同一個前提還出現在：#i4 ¶17「搬 KV 的那一停太長」）
頁面寫：「搬的這段時間，加在第一個和第二個 token 之間：使用者看到第一個字之後，要等 KV 搬完才有第二個字。」以及「線路只有 25 Gb/s 時要停將近 7 秒：……多半不划算。」
來源說：這是 DistServe、Splitwise 論文的畫法。現在的 engine 不是這樣送字：vLLM 官方範例的 proxy 對 prefill 端只要 1 個 token、不串流，丟掉那份回應，只把 decode 端的串流轉給使用者；vLLM 文件寫 Generate API 時「only the decode response reaches the client」；NVIDIA Dynamo 的文件也是搬完 KV 才從 decode 串流。所以這一停加在 TTFT 裡，不在第一、二個字之間。另外，搬不一定等 prefill 做完才開始：Splitwise 對長 prompt 一層算完就搬一層，看得到的傳輸時間只剩約 5–8 ms；SGLang 的 prefill_start 設定也讓搬和 prefill 重疊。頁面的例子裡 25 Gb/s 要搬 6.9 秒，比 prefill 短，邊算邊搬時大部分藏得掉。　https://docs.vllm.ai/en/latest/features/disagg_prefill.html 、https://docs.nvidia.com/dynamo/latest/kubernetes/disaggregated-serving/overview 、https://arxiv.org/html/2311.18677 、https://docs.sglang.io/docs/advanced_features/pd_disaggregation
為什麼不是我看錯：圖5「prefill pool 算完吐出第 1 個 token」本身對；錯在推到「使用者先看到它」。guide/sources/l12.md 也註明這一點沒有查各 engine 的實作。
讀者會弄錯什麼：上線後去 TBT 找這一停，找不到；真正變長的是 TTFT。也會只因為線路慢就排除 PD，沒想到先開邊算邊搬。
建議改成：「搬的這段時間由誰等到，看實作。vLLM 這類 engine 由 decode pool 把回答串流給使用者，所以搬 KV 的時間加在 TTFT；prefill pool 先送出第一個字的做法（DistServe 論文），則是停在第一個和第二個字之間。機器之間用 InfiniBand 這類快線路時約 0.4 秒，和 18.5 秒的 prefill 比，感覺不出來。線路只有 25 Gb/s、又等 prefill 全部做完才搬時，每個長 prompt 的 request 要多等將近 7 秒，多半不划算；有的系統算完一層就先搬一層（Splitwise），搬的時間大部分藏在 prefill 裡。」
把握：高（TTFT 那一半以 vLLM、Dynamo 為準；SGLang 的 router 沒有逐行查）

## 過頭｜#i4 ¶7（同一個說法還出現在：#i4 ¶5「切塊有兩個代價」）
頁面寫：「KV cache 要重複讀取。……塊切得越小，重讀越多」
來源說：漏了更大的一項。每多切一塊就多跑一步，每一步都要把整份 weights 再讀一遍（這是頁面自己 #i1 ¶4 的前提）。用第 2 章圖3 的設定（8B、1.6 TB/s）加上每秒 200 兆次運算，2,048 個 token 切成 64 個一塊：重讀 weights 多 310 ms、重讀 KV 多 2.6 ms，而整段 prefill 不切只要 164 ms。Sarathi-Serve 4.3 節把代價列成「GPU 用不滿」和「重讀 KV」兩項，並說塊很小時 attention 仍然是 compute-bound；5.4.1 節量到 512 一塊最多慢約 25%，2,048 一塊幾乎沒差。　https://arxiv.org/html/2403.02310
為什麼不是我看錯：KV 會重讀、量也算對（3,072 個 token），DistServe 也提這一項。問題是只列它，讀者會以為切小的代價就是它。
讀者會弄錯什麼：照圖3 估「重讀 1.5 倍的 KV、很便宜」，把 token budget 調到幾十，結果整段 prefill 慢兩倍（64 一塊）到四倍（32 一塊）。
建議改成：「每一步都要重讀 weights 和前面的 KV cache。多切一塊就多跑一步，整份 weights 也多讀一遍；塊小到讀 weights 比算這一塊還久時，整段 prefill 會明顯變慢。後面的塊還要把前面幾塊算好的 KV 讀回來，塊切得越小，重讀越多（下圖數的是重讀了幾個 token，沒有換成時間）。Sarathi-Serve 論文量到，切成 512 個一塊最多慢約 25%，2,048 個一塊幾乎沒有差別。」
把握：中高

## 過頭｜#i4 ¶18
頁面寫：「這個架構出自 2024 年的論文 DistServe。」
來源說：同樣把 prefill 和 decode 放到不同機器的 Splitwise，2023-11-30 就上 arXiv，比 DistServe（2024-01-18）早；DistServe 自己把 Splitwise、TetriInfer 列為同期的工作。頁面的查閱表（#i7 表1 列5）也寫 Splitwise 2023、同一個問題。後半句對：回顧確實說 2024 年沒有廣泛採用、2025 年 vLLM 與 SGLang 都支援；但 vLLM 的文件今天仍把這個功能標成 experimental。　https://arxiv.org/abs/2311.18677 、https://arxiv.org/html/2401.09670 、https://docs.vllm.ai/en/stable/features/disagg_prefill/
為什麼不是我看錯：「出自」是說來源只有它；同頁的表和它不一致。
讀者會弄錯什麼：引用錯出處；以為 vLLM 的 PD 已經是穩定功能，直接排進正式環境。
建議改成：「這個架構在 2023 年底到 2024 年初由幾篇論文同時提出，例如 Splitwise 和 DistServe。DistServe 的作者群在 2025-11 寫的回顧說，2024 年幾乎沒有人採用，因為要大改既有的 engine；到 2025 年，vLLM、SGLang 和主要的部署工具都支援了（vLLM 的文件在 2026-12 仍標為 experimental）。」
把握：高

## 過頭｜#i4 ¶5
頁面寫：「這個做法由 Sarathi-Serve 這篇論文（2024）提出。」
來源說：chunked prefill 是同一組作者前一篇 SARATHI（arXiv 2308.16369，2023-08-31）提出的，標題就有 Chunked Prefills。Sarathi-Serve 加上的是 stall-free scheduling 和 token budget。vLLM 的文件講 chunked prefill 時引用的也是 2308.16369。　https://arxiv.org/abs/2308.16369 、https://docs.vllm.ai/en/stable/configuration/optimization/
為什麼不是我看錯：Sarathi-Serve 的摘要也寫 introduces chunked-prefills，所以頁面有根據；但前一篇早半年，內容就是這個。
讀者會弄錯什麼：年份和出處引錯；去翻 vLLM 文件時對不上論文。
建議改成：「切塊由 SARATHI（2023）提出，同一組作者的 Sarathi-Serve（2024）再加上每一步的 token budget 和先排 decode 的規則。」
把握：高（影響小）

## 過頭｜#i4 ¶12
頁面寫：「還有，機器只有幾台時，比例調不細：三台只能分成 1 對 2 或 2 對 1」
來源說：分的單位是「放得下一份 model 的那幾張 GPU」，不是一台機器。一台 8 張 GPU 的機器裡就能分成兩個 pool，DistServe 的做法就是把兩邊放在同一台、用 NVLink 搬 KV，vLLM 的 NixlConnector 文件的基本範例也是同一台機器的兩張 GPU。一份 model 要用掉整台機器時，頁面這句才成立。　https://arxiv.org/html/2401.09670 （4.2 節）、https://docs.vllm.ai/en/latest/features/nixl_connector_usage.html
為什麼不是我看錯：¶10 說「一組機器只做 prefill」，讀起來就是以機器為單位；沒有寫 model 佔滿一台這個前提。
讀者會弄錯什麼：手上三台 8 張 GPU 的機器、跑 8B 或 70B，以為只有兩種分法、KV 一定要過網路，於是太早排除 PD。
建議改成：「還有，GPU 只夠放幾份 model 時，比例調不細：只放得下三份，就只能分成 1 對 2 或 2 對 1」
把握：中

## 過頭｜#i1 ¶4（同一個說法還出現在：#i1 註 n-pre 表1 列4）
頁面寫：「不管這一步算幾個 token，model 都要把整份 weights（model 的參數）從記憶體讀一遍，因為每個 token 的運算都用到全部的參數。」
來源說：只對 dense model（例如這一堂的 Llama 3.1 70B）成立。MoE 的每個 token 只用挑中的幾個 expert；本站 Inference Basics 第 5 章（l09 #i5 ¶3、¶5）寫明，batch 只有 1 個 request 時每一層只讀挑中的 expert，batch 越大讀到的才越多。　docs/l09.html 第 5 章
為什麼不是我看錯：整頁沒有出現 MoE 或 dense，這句寫成所有 model 的通則。
讀者會弄錯什麼：拿 gpt-oss、DeepSeek 這類 MoE 套這句，用總參數估 decode 一步的時間，batch 小時高估好幾倍；也會以為 batch 變大時 weights 那一部分完全不增加。
建議改成：「不管這一步算幾個 token，model 都要把整份 weights（model 的參數）從記憶體讀一遍，因為每個 token 的運算都用到全部的參數（這裡指 Llama 這類 dense model；MoE 只讀挑中的 expert，見 Inference Basics〈MoE〉）。」表1 列4 不必改，或加「dense model」三字。
把握：中高

## 過頭｜#i2 ¶13
頁面寫：「Goodput 把 SLO 和 throughput 合成一個數字：它也是整張 GPU 每秒產生的 token 數，但只算達到 SLO 的那些 request。」
來源說：LLM serving 裡最常被引用的定義數的是 request：DistServe 定義為每張 GPU 在 SLO 達成率（例如 90%）之下能承受的最大 request rate；vLLM 的壓測工具 vllm bench serve --goodput 印出來的是「Request goodput (req/s)」，也引用 DistServe。　https://arxiv.org/html/2401.09670 、https://docs.vllm.ai/en/latest/cli/bench/serve.html 、https://raw.githubusercontent.com/vllm-project/vllm/main/vllm/benchmarks/serve.py
為什麼不是我看錯：用 token 數算也有人這樣用，¶14 的例子換成 request 數結論一樣（還是 0）；問題只在寫成唯一的定義。
讀者會弄錯什麼：跑 vLLM 的工具，或看 DistServe 的數字時，把 req/s 當成 token/s 去和 throughput 比。
建議改成：「Goodput 把 SLO 和 throughput 合成一個數字：只算達到 SLO 的那些 request。這裡用每秒的 token 數來算；DistServe 論文和 vLLM 的壓測工具用的是每秒幾個 request，比較之前先看單位。」
把握：中

## 重開過的來源
https://docs.vllm.ai/en/stable/usage/metrics.html　七個指標名稱都在（stable 與 latest 同）；前五個是 Histogram，兩個 num_ 是 Gauge
https://docs.vllm.ai/en/stable/configuration/optimization/　2026-12-25：V1 預設開 chunked prefill、先排 decode、預設 RECOMPUTE；引用 2308.16369。頁面連的 v0.14.1 可以換成這個
https://docs.vllm.ai/en/latest/configuration/engine_args.html　--scheduling-policy 預設 fcfs；--max-num-batched-tokens、--max-num-seqs 都在
https://docs.vllm.ai/en/latest/features/disagg_prefill.html　仍標 experimental；Generate API 只有 decode 的回應到使用者；寫明不提升 throughput
https://docs.vllm.ai/en/latest/features/nixl_connector_usage.html　基本範例是同一台機器的兩張 GPU
https://raw.githubusercontent.com/vllm-project/vllm/main/tests/v1/kv_connector/nixl_integration/toy_proxy_server.py　prefill 端 max_tokens=1、stream=False；只串流 decode 端
https://raw.githubusercontent.com/vllm-project/vllm/main/examples/disaggregated/mooncake_connector/mooncake_connector_proxy.py　prefill 端同樣 max_tokens=1、stream=False
https://docs.vllm.ai/en/latest/cli/bench/serve.html　--goodput 的 SLO 用 ttft、tpot、e2el，定義引用 DistServe
https://raw.githubusercontent.com/vllm-project/vllm/main/vllm/benchmarks/serve.py　印出 Request goodput (req/s)
https://docs.sglang.io/docs/advanced_features/server_arguments　--schedule-policy 預設 fcfs；--chunked-prefill-size 是一塊的上限
https://docs.sglang.io/docs/advanced_features/pd_disaggregation　prefill_start 讓 KV 傳輸和 prefill 重疊；prefill_complete 不重疊
https://raw.githubusercontent.com/sgl-project/sglang/main/python/sglang/srt/disaggregation/decode.py　傳輸成功後才在 decode 端記下第一個 token
https://docs.nvidia.com/dynamo/latest/kubernetes/disaggregated-serving/overview　先 prefill、搬 KV，再從 decode 串流
https://arxiv.org/html/2403.02310　v3 是最新版；4.3 節切塊的代價、5.4.1 節 512 最多約 25%、2,048 幾乎沒有
https://arxiv.org/abs/2308.16369　SARATHI，2023-08-31，chunked prefill 的原始論文
https://arxiv.org/html/2401.09670　v3 是最新版（OSDI 2024）；goodput 的定義、prefill 產生第 1 個 token、同一台內用 NVLink、同期工作列 Splitwise
https://arxiv.org/html/2311.18677　v2；2023-11-30 首版；逐層搬 KV，看得到的時間約 8 ms（A100）、5 ms（H100）
https://haoailab.com/blogs/distserve-retro/　2024 年沒有廣泛採用、2025 年各家都支援，和頁面一致
https://arxiv.org/html/2507.09019　只有 v1；三組 anti-pattern、附 checklist
https://www.usenix.org/conference/osdi22/presentation/yu　iteration-level scheduling 與 selective batching
https://arxiv.org/html/2408.15792　只有 v1；小 model（OPT-125M）排相對長短
https://arxiv.org/html/2305.05920　v3；skip-join MLFQ
https://www.baseten.co/blog/continuous-vs-dynamic-batching-for-ai-inference/　dynamic batching：湊滿或等到時間就跑
