## 錯｜#i5 ¶16（同一個說法還出現在：#i5 ¶13「BASIN 照這個標準做三件事」、#i5 ¶17 第二點、〈查閱〉表3 列8「多的拒絕」）
頁面寫：「放不下的當場拒收。多出來的 session 直接拒收（load shedding），讓 harness 晚一點再送。」
來源說：BASIN 不是當場拒收。放不下的 session 停在 gateway 排隊，一個 call 都不送進 engine，有位置才依序放行（§6.4）。拒收是另一道、很少用到的動作：長期的到達率超過做得完的速率，而且排最前面的已經等了 15 分鐘，才每 30 秒（有積壓時每 5 秒）丟掉順位最低的一個（§6.4、Algorithm 1、§6.6）。surge 的模擬裡，拒收的最多 2.2%。　https://arxiv.org/html/2611.02543
為什麼不是我看錯：¶13 明講這三件事是 BASIN 做的，這一條也沒有標「本文」。頁面反對的「收進來讓它們慢慢跑」是第三種做法；論文的「先擋在外面排隊」不佔 KV cache、不算進 working set，頁面沒有提到。
讀者會弄錯什麼：照著做，surge 來的 10 分鐘裡每個放不下的 session 都收到 429，本來等一下就輪得到的工作全部失敗；還以為這是論文驗證過的做法。
建議改成：
- ¶16：「<b>放不下的先擋在 router 外面。</b>多出來的 session 在 router 前面排隊，一個 call 都不送進 engine，有位置才依序放行；還沒放行的不佔 KV cache，也不算進 working set。長期進來的比做得完的多、隊伍一直消不掉時，才開始拒收（load shedding），讓 harness 晚一點再送。不能收進來讓它們慢慢跑：那樣它們的 context 就算進 working set，把它推向 cliff。」
- ¶17 第二點：「第二，超過上限的 session 先在 router 排隊，排太久才回 429（要求稍後重試），不送進 engine。」
- ¶13「所以要在 cliff 之前就拒收」改「所以要在 cliff 之前就擋住」。
- 〈查閱〉表3 列8：「多的先擋在外面排隊，隊伍消不掉才拒絕」。
把握：高

## 錯｜#i4 ¶9（同一個說法還出現在：#i4 ¶9 小標「tool 的歷史時間給 TTL」）
頁面寫：「同一種 tool 每次跑的時間卻相近。所以 engine 在 request 結束、看到 model 要求哪一種 tool 時，用這種 tool 過去的時間預估這次 pause。預估很短的，就把預估的時間當成這份 KV cache 的 TTL」
來源說：頁面舉的 Continuum 量到的剛好相反，這也是它要用 TTL 的理由。§3.1 表 2：SWE-Bench 的 tool 時間平均 0.925 秒、標準差 3.55 秒；圖 5：連 cd 這種指令，最慢的 10% 就佔了 cd 全部時間的 94.1%，fetch_url 是 52.5%。TTL 也不是「預估的時間」：§4.2 拿這個 tool 過去每一次的時間當候選（含 0），算「在期限內回來的機率 × 省下的時間 − 佔著記憶體的代價」，選最划算的一個。　https://arxiv.org/html/2511.02230
為什麼不是我看錯：後面那句「過了 TTL 還沒回來，表示這次比預期久」有留退路，但前一句的「相近」是當成理由寫的，而且把 TTL 設成預估值（例如中位數），就有一半左右的 tool call 會在 KV cache 剛丟掉之後才回來。
讀者會弄錯什麼：把每種 tool 的平均或中位數直接設成 TTL，結果記憶體白佔了整段 pause，回來還是 miss，比直接 discard 更糟。
建議改成：「能用的線索是 tool 的種類：不同種 tool 的時間差很多（讀檔幾十毫秒，跑整套測試幾分鐘）。但同一種 tool 每次跑的時間也不固定，偶爾會拖得特別久，所以不能只猜一個數字。做法是替這份 KV cache 訂一個 TTL（time to live，保留期限），用這種 tool 過去每一次的時間來挑：期限越長，tool 在期限內回來的機會越大，但這塊記憶體也佔得越久、別的 request 多排越久，挑兩者相抵最划算的那一個；怎麼挑都不划算就不留。TTL 之內 keep；過了 TTL 還沒回來，改成 swap 或 discard。過去幾乎都要幾分鐘的 tool，一開始就 swap。Continuum 這個系統用 TTL 的做法；它量到連 cd 這種指令，最慢的 10% 也佔了全部時間的 94%。」（刪掉原本最後一句「它訂 TTL 時除了預估的時間……」，意思已併進去）
把握：高

## 錯｜#i2 ¶9（同一個說法還出現在：#i2 表2 列2 ‹結果›「整份重算，也比擠進 Replica 1 快」）
頁面寫：「GPU 同時分給 B 個 request，每個 request 的速度大約剩 B 分之一，所以替你算 P 個 token 要等的時間大致跟 P × B 成正比。」
來源說：LMetric 論文（§5、§5.1）不是這樣解釋。P 管 prefill 的負擔，B 管 decode 的負擔，兩個都是越小越好；加權相加時的 weight 在兩台比大小時互相消掉，所以不用調。它沒有把 P × B 當成等待時間，還說明不用 TTFT 當指標，因為那需要模擬器。機制上也不成立：併成一批的好處就是每個 request 不會慢成 B 分之一。在 decode 的 40 個 request，每一步只多算 40 個 token，擋不了 500 個 token 的 prefill 多少。用這一章的式子重算：500 個 token 約 0.04 秒，4,000 個約 0.3 秒，所以表2 的例子裡 Replica 1 的第一個 token 多半比較早出來；選 Replica 2 是為了不再往已經很擠的那一台加人。　https://arxiv.org/html/2603.15202 （v3，與 OSDI 2026 同一篇）
為什麼不是我看錯：這段標了「本文的理解」，但它是可以查證的機制，和論文、也和「batch 為什麼划算」（Inference Basics〈Continuous batching〉）矛盾。重算假設沒有別的 prefill 在排隊，和表2 的假設一樣。
讀者會弄錯什麼：把 P × B 當成等待時間的估計，拿去跟 SLO 比、或當 TTFT 的預測；也會以為 batch 開大一倍，每個人就慢一倍。
建議改成：
- ¶9：「為什麼相乘不用調：P 看的是 prefill 的負擔，B 看的是這台手上有多少 request 在 decode，兩個都是越小越好。加權相加時，兩個量的單位不同，要靠 weight 換算。相乘時，weight 只是把每一台的分數都放大同樣的倍數，兩台一比就消掉了。P × B 只能拿來比哪一台比較好，不是要等幾秒。熱門的開頭極端集中在少數幾台時，它也會選錯；作者說實際的流量裡很少見，可以事先偵測。一個 context 4,000 token 的 request、兩台候選，都沒有 request 在排 prefill：」
- 表2 列2 結果：「選它：這個 request 要整份重算，但不再往已經很擠的 Replica 1 加人」。
把握：高

## 錯｜#i2 ¶8（同一個說法還出現在：#i2 表2 欄名「P：要新算的 token」、〈查閱〉表1 列2）
頁面寫：「P 是這台 replica 要替這個 request 新算的 token 數，也就是 context 的長度扣掉它已經有 KV cache 的部分。」
來源說：漏了一項。論文的 P-token 還要加上這台已經在排隊、還沒 prefill 的 token。§5.1 把它和「只看命中率」的版本比，兩者的 hit rate 差不多，P-token 的 TTFT 中位數低 14.4%、P95 低 42.8%，作者把差別歸給「多算了排隊的 prefill」。SMetric §4.1 介紹 LMetric 時也寫成（已經在排隊的 prefill + 這個 request 沒命中的部分）× batch size。B 也包含排隊中的 request（§4.2）。　https://arxiv.org/html/2603.15202 、https://arxiv.org/html/2607.08565v4
為什麼不是我看錯：guide/sources/l15.md 第 65 行記過「正文簡化成……（論文的式子另含已在排隊的 prefill）」，是有意省的；但省掉的正是讓這個分數避開塞車那一台的主要項目。
讀者會弄錯什麼：自己實作時只扣 cache，有 KV cache 又排了一長串 prefill 的那一台分數還是很低，新的 request 一直往那裡送，變成 hotspot。
建議改成：「P 是選了這一台之後，它要先算完多少 token 才輪到這個 request 出第一個字：這個 request 的 context 扣掉已經有 KV cache 的部分，再加上排在前面、還沒 prefill 的 token。B 是這台 replica 目前的 batch size，也就是它手上有幾個 request。」
把握：高

## 錯｜#i2 ¶12、#i2 ¶13（同一個說法還出現在：#i2 圖4 內容與圖上的字「帶了 session ID 嗎？／有：直接查」）
頁面寫：「以 session 為單位，router 要自己記「哪個 session 上次去了哪一台」。」以及「SMetric 是這個設計的例子」
來源說：SMetric 的主張相反：router 不記任何 session 的資料。它說 API 本身不帶 session ID，要各家 harness 講好一種 ID 不實際；替每個 session 記一筆，量會隨 session 數長，現有的 router 也沒有這樣做（§4.2 Challenge 1）。它只看 request 本身：前面有幾則訊息（判斷是不是第一個 turn），和各台的 KV cache 命中多少（命中最多的那一台多半就是上次那一台）。帶 session ID 的是它拿來比的 llm-d；vLLM production-stack 的 SessionRouter 也不記表，它把 session ID 做 hash 算出是哪一台。　https://arxiv.org/html/2607.08565v4 （2026-12-15；v2 已經這樣寫）、https://raw.githubusercontent.com/vllm-project/production-stack/main/src/vllm_router/routers/routing_logic.py
為什麼不是我看錯：圖4 的第二問就是 SMetric 的做法，但第一問與 ¶12 的「自己記」不是，¶13 卻把整個設計歸給它。
讀者會弄錯什麼：以為以 session 為單位一定要在 router 裡維護一張表（router 開好幾份時還要同步），或以為客戶不帶 session ID 就做不到。
建議改成：
- ¶12 第一句：「以 session 為單位，router 要認得「這個 request 接著哪一台上次跑的 session」。Request 帶了 session ID 就照 ID 找；沒帶也認得出來，看前面有幾則訊息、哪一台的 KV cache 重疊最多就行，不必替每個 session 記一筆。」
- ¶13 第一句：「SMetric 走的是沒有 session ID 的那一邊（2026 年的論文，作者和上一節的 LMetric 大半相同，是另一個系統）。」
把握：高

## 過頭｜#i5 表1 列1 ‹修法›、#i5 表1 列2 ‹修法›
頁面寫：「新進來的先放在最容易丟的一端，再用到一次才移到不容易丟的一端（論文叫 quick demotion）」、「兩份 KV cache 一樣久沒用時，先丟重算便宜的那一份（context 短的）」
來源說：兩個修法都有條件。Quick demotion：同一篇論文 §3.2 量到這類做法（S3-FIFO、Sieve 等）在有的 trace 上小贏、有的反而少好幾個百分點；§5.1 的結論是，只有一次性的 request 多到快把 cache 灌滿時才該開。看重算成本：六份 trace 裡只有一份差很多，其餘五份能多省的運算不到 1.1 個百分點；而且要整段連續地丟，一個 block 一個 block 地挑，在 vLLM 上 TTFT 變成 LRU 的 4 倍（§5.2）。　https://arxiv.org/html/2609.28870
為什麼不是我看錯：正文說「LRU 是好的基礎」，但表格把兩個修法寫成看不到就該補，沒有條件。
讀者會弄錯什麼：服務 agent 的平台直接把 LRU 換成 S3-FIFO 這類 policy，hit rate 可能不升反降。
建議改成：
- 列1：「一次性的 request 多到快把 cache 灌滿時才開：新進來的先放在最容易丟的一端，再用到一次才移到不容易丟的一端（論文叫 quick demotion）。平常開了，hit rate 可能反而下降」
- 列2：「兩份 KV cache 差不多久沒用時，先丟重算便宜的那一段（context 裡靠前面的），一次丟連續的一整段。先用自己的 trace 算過值得再做：論文的六份 trace 只有一份差很多」
把握：高

## 過頭｜#i5 表3 列2–列4（Session 的 admission control 那一欄；#i5 ¶8 說 CONCUR 就是這套做法）
頁面寫：健康的訊號「Prefix cache hit rate 高、GPU 記憶體還沒滿」；健康時「多放 1 個 session 開始跑」；出問題時「Hit rate 掉了，window 大幅縮小」
來源說：CONCUR 的式子（§4.3 Eq. 1）加和減看的條件不同。加：只看 KV cache 的使用率低於下限（論文設 20%），一次加 2 個。減：使用率高於上限（50%）而且 hit rate 低於 20%，兩個都成立才減半。其餘不動。　https://arxiv.org/html/2601.22705
為什麼不是我看錯：頁面的版本來自課程筆記（window += 1、hit 掉了就縮），和論文的式子不同；少了「使用率也要高」這個條件會出事。
讀者會弄錯什麼：一批新的 session 剛開始跑時，KV cache 還是空的，hit rate 本來就低；只看 hit rate 就會在記憶體還很空的時候把 window 砍半，GPU 一直用不滿。
建議改成：列2「KV cache 用掉的比例還低」；列3「多放幾個 session 開始跑（CONCUR 一次 2 個）」；列4「KV cache 快滿、而且 hit rate 掉了，兩個都成立才把 window 減半：多出來的 session 做完手上的 turn 就先停下。只有快滿、hit rate 還好時不動」。
把握：高

## 過頭｜#i3 ¶7
頁面寫：「作者量到每秒做完的 session 數是 vLLM 的 4 到 15 倍。」
來源說：漏了兩個前提。第一，這是在同樣的延遲下比的（摘要、§6.3）。第二，對照的那個 vLLM（v0.6.1）沒有開 prefix cache，每個 call 都把前面的 context 重算；和開了 prefix cache、chunked prefill 的 vLLM 比，三種 workload 最多 2 倍，混合的 workload 最多 5 倍（§6.3）。　https://www.usenix.org/system/files/nsdi26-luo.pdf
為什麼不是我看錯：摘要自己寫 4–15 倍，數字沒錯；但這一堂從第 1 章起就假設 prefix cache 開著，讀者會把這個倍數當成「換排法」的效果。
讀者會弄錯什麼：以為把排程的單位換成 session，自己現在的 vLLM 就能多跑 4 到 15 倍；其中一大部分是對照組沒開 prefix cache 這些功能造成的。
建議改成：「作者量到，延遲相同時，每秒做完的 session 數最多是 vLLM 的 4 到 15 倍；這個 vLLM 沒有開 prefix cache，和開了的比，最多 2 到 5 倍。」
把握：高（數字讀自 NSDI 的 PDF，不是只看摘要）

## 過頭｜#i5 ¶4
頁面寫：「這個做法不需要預測誰先回來。它叫 RR-Evict……作者在 SGLang 上量到 P99 TTFT 比 LRU 最多少 75.4%。」
來源說：漏了一個前提：要先把已經結束的 session 清掉。論文 §3.2 說單純輪流有一個缺點：做完的 session 也只被一次丟一小塊，會佔著大份 KV cache 很多輪。實驗裡是由應用程式通知「這個 session 結束了」，先丟它們；和同樣拿得到這個通知的 LRU 比，最多少 46.9%，不是 75.4%（§4）。　https://arxiv.org/html/2609.32278
為什麼不是我看錯：「不需要預測」本身對；問題是同一節前面才說「最久沒用的，多半已經結束」，讀者會想問：輪流丟，不就留住了結束的 session？頁面沒有回答。
讀者會弄錯什麼：沒有結束的通知就改成輪流丟，結束的 session 佔住 GPU，活著的反而一直被削。
建議改成：把「這個做法不需要預測誰先回來。」改成「這個做法不需要預測誰先回來，但要知道誰已經結束：結束的 session 先整份丟，輪流只輪還沒結束的。」；數字改成「P99 TTFT 比 LRU 最多少 75.4%（LRU 也知道誰已經結束時，最多少 46.9%）」。
把握：高

## 過頭｜#i1 ¶7
頁面寫：「agent 送來的 token 有超過 80% 是先前的 turn 算過的。」
來源說：超過 80% 是「先前的 request 算過的」。其中約三分之二來自同一個 session，其餘來自別的 session：共用的 system prompt、從同一個 agent 分出去的 subagent（§3.1；論文說三分之二是下限）。而且這是假設 KV cache 都留得住時的上限。　https://arxiv.org/html/2607.08565v4
為什麼不是我看錯：這一堂的 turn 定義成 session 裡的一圈，「先前的 turn」就是同一個 session。
讀者會弄錯什麼：以為只要把 session 黏在同一台，這 80% 就全部拿得回來；有一部分要靠各台都有共用的開頭才拿得到。
建議改成：「agent 送來的 token 有超過 80% 是先前的 request 算過的，其中約三分之二來自同一個 session，其餘是別的 session 也有的開頭（例如 system prompt）。」
把握：中

## 過期｜#i2 code1 說明
頁面寫：「Router 的設定檔（Kubernetes 的 Gateway API Inference Extension，只留和這一節有關的欄位；……）」
來源說：這個 router（Endpoint Picker）和它的設定格式已經搬到 llm-d router。Gateway API Inference Extension 的 README 寫明不再收這部分的程式碼、舊的會封存，現在只留一個測相容性用的簡單版；官網也叫使用者改用 llm-d router。EndpointPickerConfig 這個 kind、prefix-cache-scorer、queue-scorer 三個名字都沒變，apiVersion 改成 llm-d.ai/v1。　https://raw.githubusercontent.com/kubernetes-sigs/gateway-api-inference-extension/main/README.md 、https://llm-d.ai/docs/architecture/router/configuration
為什麼不是我看錯：YAML 的欄位照新文件仍然對；過期的是「這是哪個專案的設定」。
讀者會弄錯什麼：去裝 Gateway API Inference Extension，找不到這兩個 scorer，也找不到文件。
建議改成：「Router 的設定檔（Kubernetes 上的 llm-d router，這部分原本在 Gateway API Inference Extension；只留和這一節有關的欄位；……）」
把握：高

## 連結失效｜原文出處〈Gateway API Inference Extension 的 EndpointPickerConfig〉（撐 #i2 ¶6、#i2 code1）
頁面寫：https://gateway-api-inference-extension.sigs.k8s.io/guides/epp-configuration/config-text/ （404，2026-12-25）
來源說：同一份文件現在在 https://llm-d.ai/docs/architecture/router/configuration （v1.1）。內容撐得住：plugins、schedulingProfiles、pluginRef、weight（沒寫時是 1）都在。合併的算法在 https://llm-d.ai/docs/architecture/router/scheduling ：每個 scorer 給 0 到 1 的分數，乘上 weight 再相加，預設選總分最高的。以前的紀錄寫「文件沒有明寫合併的公式」，現在有了。
建議改成：連結換成第一個網址，文字改「llm-d router 的 EndpointPickerConfig」；要撐「各乘上 weight 再合起來」就加第二個。
另外：Red Hat 那一頁對程式回 403，這次沒有直接讀到；搜尋結果的摘要證實 3.4 版預設 queue 2、prefix cache 3，和 code1 的說明一致。瀏覽器應該開得了。
把握：高

## 重開過的來源
https://arxiv.org/html/2607.08565v4　SMetric 現在是 v4（2026-12-15）；reuse 超過 80%、約 67% 來自同一個 session；不靠 session ID；超過 TTFT 的 SLO 才搬到最閒的，KV 從 global tier 取；都超過時仍留在原本那一台
https://arxiv.org/html/2603.15202　LMetric 的 arXiv 版 v3（2026-06-05，標明 OSDI'26）；P-token 含排隊的 prefill；B 管 decode；熱門開頭極端集中時會失準。以前的紀錄只讀到摘要，這次讀了 §4.2、§5
https://www.usenix.org/conference/osdi26/presentation/zhang-dingyan　TTFT −92%／−39% 依序對 vLLM-v1 與線上的 scheduler
https://www.usenix.org/system/files/nsdi26-luo.pdf　Agentix §6：對 vLLM 最多 5–15 倍、對 vLLM-opt 2／2／2／5 倍；vLLM v0.6.1 沒有 prefix cache
https://www.usenix.org/conference/osdi24/presentation/lin-chaofan　Parrot 的機構與 Semantic Variable 一致
https://arxiv.org/html/2604.25899v2　Pythia v2（2026-05-14）；priority 由「離結束的期望步數」與「下游 GPU 會不會閒」兩項合成；流程由過去的 trace 學出來，request 只帶三個 ID
https://arxiv.org/html/2511.02230　Continuum v7；TTL 由經驗分布選最划算的值，可以是 0；cd 最慢的 10% 佔 94.1%
https://arxiv.org/html/2402.01869　InferCept v2；37–40%；Discard／Preserve／Swap 三種做法在引言就有
https://papers.neurips.cc/paper_files/paper/2025/hash/b7971d31a7d5eb0f1eed2f8f6f368195-Abstract-Conference.html　KVFlow：照 steps-to-execution 決定丟誰、背景從 CPU 預先載回
https://arxiv.org/html/2609.28870　v3；14 種含 LRU 自己；依次數排的（LFU、W-TinyLFU）明顯比較差；session 內的間隔中位數 8.2 秒；兩個修法的條件在 §5.1、§5.2
https://arxiv.org/html/2609.32278　RR-Evict v2；結束的 session 要另外處理；對「LRU 加結束通知」最多 −46.9%
https://arxiv.org/html/2601.22705　CONCUR v1；α = 2、β = 0.5、使用率門檻 0.2／0.5、hit rate 門檻 0.2；4.09 倍是 Qwen3-32B、batch 256、8 張 GPU
https://arxiv.org/html/2611.02543　BASIN v1；讀了全文與圖 6b：hit rate 中位數到約 1.4 倍都是 0.95，1.9 倍 0.80，2.1 倍 0.66，2.4 倍才到 0.30。頁面圖3 把 0.3 畫在 2.02 倍，偏左；論文的文字說「約兩倍」，所以沒有報。順位是「到達時間 + 預測大小 ÷ 速率」，小的 session 可以插到前面；真的 GPU 上跑的版本只照到達順序，預測最大 context 的版本只在模擬裡跑過
https://docs.vllm.ai/en/latest/design/prefix_caching/　丟 KV cache 用 LRU
https://docs.sglang.io/docs/advanced_features/server_arguments　--radix-eviction-policy 預設 lru；prefix cache 預設開
https://docs.vllm.ai/projects/production-stack/en/vllm-stack-0.1.6/dev_guide/dev_api/router-logic.html　SessionRouter 照 header 裡的 session id 送；沒有就選 QPS 最低的
https://raw.githubusercontent.com/vllm-project/production-stack/main/src/vllm_router/routers/routing_logic.py　SessionRouter 用 hash ring，不記表
https://llm-d.ai/docs/architecture/router/configuration 、https://llm-d.ai/docs/architecture/router/scheduling　EndpointPickerConfig 的新家；分數 × weight 再相加
https://raw.githubusercontent.com/kubernetes-sigs/gateway-api-inference-extension/main/README.md　EPP 已搬到 llm-d/llm-d-router
