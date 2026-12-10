# L1 標題：舊 → 新對照（2026-12-10 review）

規則：STYLE_ARTICLE 第 2 節〈標題是節點〉。`outline.py lint l01` 改前 7 個 warn，改後 OK。
章名改 9 個；小標改 21 個（7.1 沒動）；新切 5 個（第 1 章原本沒有小標，切成四節；第 2 章最後一段另立一節）。
id 全部沒動；新小標的 id 是 `i1-1`–`i1-4`、`i2-3`，都接在該章既有編號後面，頁面上的順序仍然遞增。

## 章名

| 章 | 舊 | 新 | 側欄顯示（冒號前） |
|---|---|---|---|
| 1 | 根本的差別：一次 inference 變成一條鏈 | Agent workload：一次 inference 變成 inference 與 tool call 的鏈 | Agent workload |
| 2 | 最重要的判斷：throughput 是錯的目標，要算每個成功任務的成本 | Agent 的目標：TTFT、TPOT、throughput 只量鏈上一段，要算每個成功任務的成本 | Agent 的目標 |
| 3 | 目標少算的一項：人的時間 | 人的時間：佔 session 的大半，目標式卻沒有這一項 | 人的時間 |
| 4 | Stack：每一層動目標的一項，問題會跨層 | Stack：每一層動目標式的不同項，問題跨層，要靠 trace 找 | Stack |
| 5 | Agent 這一層：一台會出錯的新電腦，harness 是它的 OS | Agent 與 harness：LLM 是會出錯的新電腦，harness 是 OS | Agent 與 harness |
| 6 | 五個假設：零件和傳統系統相同，workload 不同 | LLM workload 打破的五個假設：時間可預測、狀態小、輸出確定、機器少壞、系統不變 | LLM workload 打破的五個假設 |
| 7 | 時間：prefill 和 decode 瓶頸不同，長度事先不知道 | Prefill 與 decode：瓶頸不同，執行時間事先不知道 | Prefill 與 decode |
| 8 | 狀態：KV cache 放哪裡，變成首要決定 | KV cache：放哪裡、留多久，是 serving 的首要決定 | KV cache |
| 9 | 不確定與故障：測試和長任務都要換寫法 | Nondeterminism 與故障：測試和長任務的寫法要換 | Nondeterminism 與故障 |
| 查閱 | 查閱：九個問題、十個性質、課程範圍 | （沒動） | 查閱 |

## 小標

| id | 舊 | 新 | 哪一條 |
|---|---|---|---|
| i1-1 | （新切） | Inference：一個 request 做一次 prefill 與 decode | 一章塞了四個概念，多切 |
| i1-2 | （新切） | Agent loop：model 提出 tool call、harness 執行，每一步都在 critical path 上 | 同上 |
| i1-3 | （新切） | Production trace 的量測：agent 一個 session 15 次 LLM call，每次輸入 68K token | 同上 |
| i1-4 | （新切） | Agent workload 給 serving 的六個挑戰：依賴、latency 差異、閒置的 KV cache、context 變大、speculation、失敗重試 | 同上；5 有幾個就列出來 |
| i2-1 | 每個成功任務的成本 | 每個成功任務的成本 = 每次嘗試的 token 數 × 單價 ÷ 成功率 | 2 講它的哪一面（照 L8 1.3 的寫法） |
| i2-2 | 本文的判斷：tokens/sec 會把優化帶錯方向 | Tokens/sec 的三個盲點：大 batch 拖慢每一步、繞路也算產量、看不到 tool 時間與 input 的錢 | 7 前綴；5 列出三個 |
| i2-3 | （新切） | Throughput 的用途：壓低單價、做容量規劃，不當目標（Goodhart's law） | 2.2 底下原本接著講另一件事 |
| i3-1 | 把人算進去 | 把人的時間加進目標式：每次嘗試多一筆人看結果的成本 | 4 補主詞 |
| i3-2 | 本文的判斷：同一個 batching，有人等和沒人等，答案相反 | Batch size 與有沒有人等：有人等用小 batch，沒人等用大 batch | 7 前綴；3 結論要單看就懂 |
| i3-3 | 怎麼壓低人這一項 | 壓低人的時間：讓驗證變便宜；AI coding 的 0–5 級看的是誰驗證 | 4「這一項」 |
| i4-1 | 問題會跨層：prefix cache | 跨層的問題：prefix cache 命中由 harness 決定，scheduling 要以 session 為單位 | 2；這一節有兩個例子，都寫出來 |
| i4-2 | 看不到就不能優化：trace | Trace：一棵 span 的樹，看同一個任務在每一層花的時間與 token | 1 概念名在前 |
| i5-1 | 周邊都在補 LLM 的弱項 | LLM 的弱項與 harness 的補法：memory、context 管理、tool、權限與 sandbox | 1「周邊」不是業界的詞；5 |
| i6-1 | 變化快：別把假設寫死 | Model 架構（MHA、GQA、MLA）與 workload 的變化：serving 的假設不能寫死 | 4 省了主詞 |
| i7-1 | Batching：整張 GPU 變快，每個請求變慢 | （沒動） | 已經是概念名加單看就懂的結論 |
| i7-2 | 哪一段吃緊，看 workload | 四種 workload 的瓶頸：聊天看 TTFT、reasoning 看 TPOT、RAG 看 prefill、agent 看 cache 命中 | 5 |
| i7-3 | 瓶頸不同，就拆到不同的 GPU | Disaggregated serving：prefill 與 decode 拆到不同的 GPU，代價是搬 KV cache | 1 業界的詞 |
| i8-1 | KV cache 有多大 | KV cache 的大小：由層數、KV head 數、head 維度算出，長 context 時和權重同一個量級 | 2 |
| i8-2 | 搬資料才是瓶頸 | KV cache 搬回來的時間：看頻寬，比重算快就值得存 | 4 補主詞 |
| i8-3 | agent 的 KV cache 什麼時候閒著 | KV cache 何時搬、留多久：在 turn 邊界搬，保留時間換命中率 | 這一節還有保留時間的表，標題要蓋得住 |
| i8-4 | 記憶體塞滿時會掉下懸崖 | KV cache 塞滿（thrashing）：命中率與速度一起掉，concurrency 的上限看 KV cache 容量 | 1「掉下懸崖」是比喻 |
| i8-5 | KV cache 變成一層儲存 | KV cache 當成一層儲存：GPU 放不下就放 CPU memory 與 SSD | 2 |
| i9-1 | 同一個 prompt，輸出為什麼不同 | Nondeterminism 的來源：浮點數的加總順序隨 batch size 改變，temperature 0 也不保證相同 | 1 |
| i9-2 | 本文的判斷：測試要分兩層 | LLM 功能的測試：harness 的程式用 record/replay，model 的行為跑多次看通過率 | 7 前綴；5 兩層是哪兩層 |
| i9-3 | 故障是常態 | GPU 故障率：MTBF ÷ GPU 數，16K 張約 3 小時壞一張 | 2 只有主題 |
| i9-4 | 本文的判斷：單一個 run，先怕 tool，不是 GPU | 單一 agent run 的風險：tool 失敗比 GPU 故障常見，用 checkpoint、冪等、重試上限應對 | 7 前綴 |

「本文的判斷」四處都搬進內文下判斷的那一句（2.2「本文的判斷是 tokens/sec 會把優化帶錯方向」、3.2「所以本文的判斷是：serving 的設定要先問…」、9.2「本文的判斷是把會變和不會變的分開測」、9.4「本文的判斷是，換成單一個 agent run 看…」）。

## 取捨

- **有既有小標的章，章首不另切小標。** 第 2–9 章章首的段落（第 2 章的元件指標、第 3 章 TraceLab 的三段時間、第 5 章的電腦對照、第 6 章的五個假設表、第 7 章的 prefill 與 decode、第 8 章的兩塊狀態）都在第一個既有小標之前。新小標的 id 只能接在既有編號後面，放在章首會讓大綱出現 2.3 排在 2.1 前面；全站其他頁的小標 id 都照頁面順序遞增。所以這些段落的概念名寫進章名（第 2 章章名帶 TTFT、TPOT、throughput；第 7 章章名就是 Prefill 與 decode）。
- **4.1 與 8.3 各有兩件事，用標題蓋住，不另切。** 4.1 後半是 scheduling（Autellix），8.3 後半是保留時間的表，都夾在兩個既有小標中間，另切一樣會讓編號倒過來。
- **查閱的兩個小標（九個問題、課程範圍）沒動**：查閱不是觀念節點，lint 也不看。
- **收合註的標題沒動**（`#t1` Prefill 與 decode、`#t2` 浮點數沒有結合律、`#n-attn`、`#t5`、`#n-agent-def`、`#n-ten`、`#n-scope`）：大綱不含它們，別頁用〈Prefill 與 decode〉〈浮點數沒有結合律〉連進來。

## 別頁用〈舊標題〉指到 L1 的（給主線改）

| 位置 | 現在寫 | 連到 | 建議改成 |
|---|---|---|---|
| l10.html:104 | L1〈時間〉 | `#i7` | L1〈Prefill 與 decode〉 |
| l09.html:968 | L1〈KV cache 放哪裡〉 | `#i8` | L1〈KV cache〉 |
| l09.html:997、題庫 l09.html:3801 | L1〈KV cache 有多大〉 | `#t3` | L1〈KV cache 的大小〉 |
| l09.html:997 | L1〈記憶體塞滿時會掉下懸崖〉 | `#i8-4` | L1〈KV cache 塞滿（thrashing）〉 |
| l10b.html:975 | L1〈瓶頸不同，就拆到不同的 GPU〉 | `#i7-3` | L1〈Disaggregated serving〉 |
| l10b.html:1012 | L1〈故障是常態〉 | `#t4` | L1〈GPU 故障率〉 |

不用改的：l10.html:648 L1〈Prefill 與 decode〉（`#t1`，註的標題沒動）、l10.html:700 L1〈Batching〉、l11.html:193 L1〈人的時間〉、l09.html:1942 與題庫 8963 的 L1〈浮點數沒有結合律〉（`#t2`）。l07.html:490、599 與 l08.html:201 沒有用標題。
`dag.html` 裡 L1 各章的 title 是 `dag.py` 從頁面產生的，主線重跑就會更新。
