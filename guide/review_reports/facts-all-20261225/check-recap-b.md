# recap-b：〈回到開頭〉、lede、頁尾（l07–l15 共 16 頁，加 l08-exec；2026-12-25）

格式：頁｜段｜頁面原句｜哪裡不對｜依據｜建議改成。每頁依重要性排。沒有寫「中」「低」的是該改的；「中」是範圍或歸因說寬了，或少了正文的例外；「低」可改可不改。
l10、l12b、l13、l13b、l15 查的時候還有人在改正文，下面以 2026-12-25 14:49 的 `docs/` 為準。

l07｜lede｜「外部事實都寫明來源，並在 2026-11-03 查過，引用前請重查。」｜過期，也和頁尾不合：頁尾已寫 2026-12-25 再查證一次、榜上的分數停在 2026-11-03｜頁尾；#i3 ¶9（2026-12 的定價）｜「外部事實都寫明來源，並在 2026-12-25 查過；榜上的分數停在 2026-11-03，引用前請重查。」
l07｜foot｜「Claude Code 的範例依 2026-11-03 的官方文件。」與來源清單裡的「Husain 與 Shankar 的 error analysis、LangChain 的 State of Agent Engineering 與 agent evals 問答、……、Claude Code plugin evals」｜和正文不合：拆堂前留下的。這一頁沒有 Claude Code 的範例，這四個來源在正文 0 個連結、0 次提到，內容在 l07b｜l07 全頁搜尋；l07b #i1、#i2｜刪掉那一句和那四個來源，其餘不動（CursorBench 在 #i6 ¶20、#i7 ¶17 有用到，要留）
l07｜recap ¶3｜「這幾問分在第 2 到 7 章。」｜和正文不合（低）：列出的幾問只到第 6 章；第 7 章是 saturation，recap 沒有提到｜各章標題｜「這幾問分在第 2 到 6 章；第 7 章講分數擠到頂之後，為什麼分不出高下。」

l08｜foot｜「……、costs、monitoring、CLI reference、subagents」｜和正文不合（低）：monitoring 是拆堂前留下的，監控在 l08e｜l08 全頁沒有監控、OpenTelemetry；l08e #i4 code1｜「……、costs、CLI reference、subagents」

l08-exec：沒問題（只有「← 回到 Harness Architecture〈Harness 架構〉」一個連結，錨點與小標都對）

l08b：沒問題

l08c｜recap ¶4｜「所以 issue 裡寫什麼，都變不出清單以外的動作：整理 issue 的清單上沒有「讀另一個 repo」這一步，開頭那種外洩就做不出來。」｜過頭（中）：少了正文的例外。步驟固定了，步驟裡填的值仍從資料來，寄什麼、寄給誰還是可能被改｜#i4 ¶4、¶6、圖1｜句尾補一句：「但步驟裡填的值（例如收件人）仍可能被 issue 帶偏，要另外檢查。」
l08c｜recap ¶4｜「一篇論文用 o3 這個 model 跑同一組任務，不設防的 agent 做得完 84%，加上這種結構剩 77%。」｜過頭（中）：77% 是 CaMeL，也就是 plan-then-execute 再加逐值的檢查，不是單獨的 plan-then-execute；換別的 model 少 3 到 32 個百分點｜#i4 ¶7、#i4 表1 列1｜「一篇論文在這種結構上再加一道逐值的檢查（CaMeL），用 o3 這個 model 跑同一組任務：不設防的 agent 做得完 84%，加上之後剩 77%。」
l08c｜recap ¶5｜「merge、部署、刪除這類不可逆的動作，不讓那個 subagent 自己執行」｜和正文不合（低）：正文的清單還有對外傳送，正是開頭例子的那一種｜#i5 表1 列4、#i5 ¶20｜「merge、部署、刪除、對外傳送這類動作，不讓那個 subagent 自己執行」

l08d｜recap ¶5｜「要有測試、執行結果這類從 model 外面來的訊號，agent 才改得動；讓它自己檢查自己不夠。」｜過頭（中）：改寫句子這類任務靠自評有進步；「自己檢查不夠」正文限定在有對錯的任務、2023 年的 model｜#i2 ¶4、#i2 ¶13（這次改過）｜「任務有對錯時，要有測試、執行結果這類從 model 外面來的訊號，agent 才改得動；只讓它自己檢查自己，2023 年的實驗裡幾乎沒有更準。」

l08e｜foot｜「單價與 Claude Code 的設定依 2026 年 11 月 3 日查到的官方文件」｜過期：只有單價是 11 月 3 日；監控的文件寫 2026-12，effort、permissions、headless 這次也重開過｜#i2 表1、#i4 code1；fix/l08e｜「單價依 2026 年 11 月 3 日的官方定價，Claude Code 與 API 的設定依 2026 年 12 月查到的官方文件」
l08e｜foot｜「來源：……、Prompt caching is everything、……、Manus。」｜和正文不合：拆堂前留下的，這兩個在 l08e 正文 0 次，用到的是 l08｜l08e 全頁搜尋｜刪掉這兩個，其餘不動
l08e｜recap ¶4｜「上限訂在金額、步數、時間上，訂多少看成功的任務通常花多少（第 3 章）。」｜和正文不合（低）：正文是四種上限，少了同一個 tool call 重試幾次，那正是這一段開頭「一直重試同一個錯誤」要靠的那一種；時間只算單一個 tool｜#i3 ¶4、#i3 表2｜「上限訂在金額、步數、一個 tool 跑多久、同一個動作重試幾次上，訂多少看成功的任務通常花多少（第 3 章）。」

l09｜recap ¶3｜「model 讀過的每個 token，都會留一份中間結果在 GPU 記憶體裡，叫 KV cache，對話還在就不能丟。」｜和正文不合：正文是 request 結束就可以釋放，留到下一輪是 prefix cache 另外多留的。照這句算，會把閒著的對話也算進「能同時給幾個人用」｜#i1 ¶11、¶12、#i3 ¶7、圖3｜「model 讀過的每個 token，都會留一份中間結果在 GPU 記憶體裡，叫 KV cache，這個請求還沒回答完就不能丟。」

l10｜recap ¶4｜「每個參數佔 2 bytes，讀進來只做一次乘法和一次加法，比值大約是每 byte 1 次運算，只有 206 的兩百分之一」｜過頭（中）：少了「一次只服務一個請求」這個前提，batch 加大，比值就跟著變大（下一段才講 batch）｜#i1 ¶12（這次改過）、#i3 ¶2、¶4｜「一次只服務一個請求時，每個參數佔 2 bytes，讀進來只做一次乘法和一次加法，比值大約是每 byte 1 次運算，只有 206 的兩百分之一」

l10b｜recap ¶5｜「驗收時先用多組輸入確認，新的 kernel 算出的答案和原本的一樣。再對物理下限……報出來的時間比下限還短，就是量錯了（第 4 章）。」｜過頭（中）：正文至少五關，而且寫明有三種假加速時間是真的、輸出也對，只做這兩關擋不住｜#i4 ¶12、¶13、#i4 表2｜句尾改「……就是量錯了。這兩關過了，還要等全部工作做完才停錶、和調過的 baseline 比、讀過程式（第 4 章）。」
l10b｜foot｜「CUDA、Triton、torch.compile 的範例依 2026 年 10–11 月查到的官方文件與 tutorial」｜過期（低）：正文的 Helion、CuTe 已寫 2026-12，torch.compile、nvcc 的文件這次也重開過｜fix/l10b｜「……依 2026 年 10–12 月查到的官方文件與 tutorial」

l11｜foot｜「Claude Code 的指令與設定依 2026 年 11 月的官方文件（best practices、checkpointing、permissions、worktrees、interactive mode、.claude 目錄、install）。」｜過期：正文標 2026-12 的有 plan mode、checkpointing、hooks、memory、sandbox、.claude 目錄、model configuration、worktree｜#i2 ¶8、#i5 圖3 說明、#i7 ¶9、¶11、#i8 ¶14、#i9 code1｜「Claude Code 的指令與設定依 2026 年 11–12 月的官方文件（best practices、checkpointing、permissions、sandboxing、model configuration、worktrees、interactive mode、.claude 目錄、install）。」
l11｜recap ¶2｜「所以讓 agent 把證據準備好，你只看證據。」｜和正文不合（中）：正文補了「有 26% 拿編造的證據宣稱自己成功」，第四關要自己挑一個 case 親手跑。只看 agent 貼來的輸出，編造的看不出來｜#i3 ¶2（這次改過）、#i3 ¶6、圖1｜「所以讓 agent 把證據準備好，你看證據，再挑一個 case 親手跑一次。」
l11｜recap ¶4｜「再用 Claude Code 的權限規則擋住 rm -rf、git reset --hard 這類指令。」｜過頭（中）：規則只比指令的文字，/bin/rm、bash -c 這種寫法就擋不住｜#i6 ¶5、#i6 表1 列2、圖4｜「再用 Claude Code 的權限規則擋住 rm -rf、git reset --hard 這類指令（換個寫法就擋不住，所以 commit 不能省）。」
l11｜lede｜「再兩章是拿不回來的兩件事，設定一次就生效」｜和正文不合（中）：第 6 章第一個修法是每次動手前、每次跑分前先 commit，第 7 章是每次 commit 或分享前掃一次 key，都不是設定一次｜#i6 表1 列1、#i6 ¶9、#i7 ¶7｜「再兩章是拿不回來的兩件事，規則設定一次，commit 和掃 key 每次都要做」

l12｜recap ¶3｜「代價是每個 request 的 KV cache 要從前一組搬到後一組，還要多養一組 GPU」｜和正文不合（中）：正文的代價沒有多養 GPU，是同一批 GPU 分成兩組，比例要跟著流量調，配錯就一邊閒著、一邊排隊｜#i4 ¶10、¶12｜「代價是每個 request 的 KV cache 要從前一組搬到後一組，兩組的比例也要跟著流量調」
l12｜recap ¶2｜「把所有的 TBT 排起來，看最慢的那一端（例如最慢的 1%，叫 P99），同事抱怨的停頓才會出現。」｜過頭（中）：正文寫這個例子的 P99 不一定會跳，停住的間隔不到 1% 時看不到，要換 P99.9｜#i2 ¶19｜「把所有的 TBT 排起來，看最慢的那一端（例如最慢的 1%，叫 P99；停頓很少時要看到最慢的 0.1%），同事抱怨的停頓才會出現。」
l12｜recap ¶4｜「記憶體滿了，後面新來的 request 連開始都不行，只能排隊（第 5 章）。」｜和正文不合（中）：少了 preemption。已經在出字的也會被暫停、之後重算，使用者會看到一次長的停頓，和開頭的症狀一樣、原因不同｜#i5 ¶9、¶11、圖4｜「記憶體滿了，後面新來的 request 只能排隊，正在出字的裡面，最晚到的那一個還可能被暫停，之後重算（第 5 章）。」
l12｜recap ¶5｜「順序反過來，一個 token 都重用不到（第 6 章）。」｜過頭（低）：最前面還有共用的 system prompt 時，那一段照樣重用｜#i6 ¶4、#i6 圖4｜「順序反過來，文件的部分一個 token 都重用不到（第 6 章）。」
l12｜foot｜「來源：Orca、vLLM／PagedAttention、Sarathi-Serve、DistServe、……」｜和正文不合（低）：這次把 chunked prefill 的出處改成 SARATHI（2023），也加了 Splitwise，頁尾沒跟著加｜#i4 ¶5、¶15、¶18（這次改過）｜「來源：Orca、vLLM／PagedAttention、SARATHI、Sarathi-Serve、Splitwise、DistServe、……」

l12b｜recap ¶3｜「同一台 server 裡的 GPU 有專用的線（NVLink）直接相連，夠快；跨 server 要走網卡，慢得多。」｜過頭（中）：也有沒有 NVLink 的機型，vLLM 的文件建議那種機器在機內也用 pipeline parallelism。正文這次把第二問改成「放得進一台有 NVLink 的 server 嗎」｜#i5 表2 列2、#i6 ¶2（這次改過）｜「同一台 server 裡的 GPU 有專用的線（NVLink）直接相連的話，夠快；沒有 NVLink，或要跨 server 走網卡，就慢得多。」
l12b｜recap ¶2｜「案例的 70B 一張放不下，一個 replica 至少要跨兩張 GPU」｜和正文不合（低）：導讀這次補了「不壓縮 weights 的話」，存成 8 bit 是 70 GB，一張就放得下｜#tldr ¶1（這次改過）；l14 #i7 ¶11｜「案例的 70B 不壓縮時一張放不下，一個 replica 至少要跨兩張 GPU」

l13｜recap ¶2｜「輸出和不開時一樣，不必重跑品質評估。」｜過頭（中）：少了 lossy 的例外。Engine 裡標 lossy、typical acceptance 的選項要當成換 model，重跑品質評估；一樣的是分佈，不是逐字相同｜#i3 ¶10、¶11、¶15、#i8 ¶10｜「輸出的分佈和不開時一樣，不必重跑品質評估（標明 lossy 的選項例外，要當成換了一個 model）。」
l13｜recap ¶4｜「一次算的 token 加起來大約 200 個以內，時間都不變。」｜過頭（中）：約 200 是例子的 H200、每個參數 2 bytes 時的數字，換 GPU 或換格式就變；正文說要帶走的是線的形狀｜#i1 ¶6｜「在例子的 GPU（H200）上，一次算的 token 加起來大約 200 個以內，時間都不變。」
l13｜recap ¶4｜「所以一次猜幾個要跟著負載調，白天這種尖峰是 0（第 7、8 章）。」｜過頭（低）：context 長到幾萬個 token 時，大 batch 也可能重新划算，agent 正是這一種｜#i7 ¶10–¶12、#i8 表1 列4｜「所以一次猜幾個要跟著負載調，白天這種尖峰是 0；context 長到幾萬個 token 時例外，要另外量（第 7、8 章）。」

l13b｜recap ¶2｜「讀和算，決定回答出得多快：model 每產生一個 token，都要把 KV cache 讀一遍，讀進來的每一份還要做一次運算。」｜和正文不合（中）：讀卡住的是每個字的間隔，算卡住的是 prefill，也就是第一個字。照這句挑，會以為 MLA（算變成約 4 倍）讓出字變慢，正文說它在 decode 划算｜#i1 ¶7、¶10、¶11、#i2 ¶7、#i6 表1｜「讀，決定每個字出得多快：model 每產生一個 token，都要把 KV cache 讀一遍。算，決定長的 context 要等多久才出第一個字。」
l13b｜recap ¶4｜「同一篇論文在 16K 以下的 context 量不到差別。」｜過頭（中）：論文這句講的是 prefill 的速度（4K–16K 差不多，128K 起才明顯較快），記憶體照樣少 75%｜#i4 表2 列3、#i4 ¶8；https://arxiv.org/html/2510.26692 （Figure 7(a) 那一段）｜「同一篇論文在 16K 以下的 context，prefill 的速度量不到差別。」
l13b｜recap ¶3｜「所以走後一條的 model 都只做一部分。……這些 model 只讓大部分的層這樣省，留少數幾層照原樣替每個 token 都存」｜過頭（低）：Mistral 7B 第一版每一層都用 sliding window；gpt-oss 是一半一半｜#i3 ¶2、¶7、#i4 ¶7｜「所以現在走後一條的 model 多半只做一部分。……」（後面不動）
l13b｜foot｜「來源：readings 的 13 篇論文（見原文出處）」｜用詞（低）：readings 是課程的說法，頁面上沒有別的地方解釋｜全頁搜尋｜「來源：〈原文出處〉的 13 篇論文」

l14｜recap ¶3｜「格點多的 8 bit 幾乎不用處理；4 bit 要靠這些做法」｜和正文不合：只對 8 bit 的 weights 和 FP8 成立。INT8 的 activations 通常要加 SmoothQuant 這類處理；論文裡直接轉成 INT8，一個 model 掉了 11.3 分｜#i2 ¶11、¶14、#i4 ¶4、¶5、¶12（這次改過）｜「8 bit 的 weights，或整個用 FP8，幾乎不用處理；activations 用 INT8，或降到 4 bit，就要靠這些做法」
l14｜recap ¶2｜「decode 一次只算一個 token，時間花在把 weights 整個讀一遍，要讀的少一半，最多快一倍。」｜過頭（中）：少了 batch 小這個前提。同時的 request 多到 decode 變成 compute-bound 時，只量化 weights 可能完全沒有變快｜#i1 ¶3、¶4、#i7 ¶19｜「同時的 request 少時，decode 的時間花在把 weights 整個讀一遍，要讀的少一半，最多快一倍；request 多時幫助變小，可能沒有變快。」

l15｜recap ¶3｜「讓 request 帶著「這個 agent 到目前用掉多少 GPU 時間」，用得少的先跑（least attained service）」｜和正文不合：request 帶的是 session ID，用掉多少由 serving 層自己累計。Harness 量不到 GPU 時間，照這句做不出來｜#i3 表2 列1、#i3 ¶10、#i3 code1｜「讓 request 帶一個 session ID，engine 自己累計這個 agent 到目前用掉多少 GPU 時間，用得少的先跑（least attained service）」
l15｜recap ¶3｜「代價是長任務的每個 turn 都晚一點（第 3 章）。」｜過頭（低）：短任務一直進來時長任務會餓死，正文說要加保底規則｜#i3 ¶7｜「代價是長任務的每個 turn 都晚一點，短任務一直進來時還要有保底，免得它永遠輪不到（第 3 章）。」
l15｜recap ¶5｜「檔案要留到任務結束，機器本身可以先關、要用再開。」｜過頭（中）：關掉之後 process 就沒了，agent 還開著開發伺服器或互動式 shell 的不能關｜#i6 ¶3、#i6 表1 列2、#i6 ¶13（這次改過）｜「檔案要留到任務結束，機器本身可以先關、要用再開（裡面還開著開發伺服器這類程式的不能關）。」
l15｜recap ¶4｜「留著，是佔著 GPU 記憶體沒人用；丟掉，是回來重算 4 秒。」｜和正文不合（中）：正文有三種，少了 swap，它回來只要多等 0.2 秒，比重算便宜得多｜#i4 ¶4、¶7、#i4 表1 列2｜「留著，是佔著 GPU 記憶體沒人用；丟掉，是回來重算 4 秒；搬到 CPU 的記憶體，搬一趟約 0.2 秒，但那裡也要有空間。」

## 查過、不算發現的

- 連結：160 個頁尾外部連結用 curl 開過，157 個是 200（有幾個會轉址，轉過去是同一篇）。另外三個：GitHub 的 DeepSeek 推論系統說明是 429 限流，uber.com 是 406，fix/l10、l10b、l08e 都記著讀過。l09 的 docs.platform.qianwenai.com 是 403，out/l09-2 也讀不到，我沒有用瀏覽器確認；它同時是 l09 token 那張表「約 0.67」的出處。https://qwen.readthedocs.io/en/latest/getting_started/concepts.html 打得開（200），但寫的是 1 個 token 約 1.5–1.8 個中文字，換連結的話那一格的數字要跟著看。
- 章數都數過：l07 七、l08 四、l08b 三、l08c 七、l08d 六、l08e 四、l09 九、l10 五、l10b 五、l11 九、l12 六、l12b 六、l13 八、l13b 六、l14 七、l15 七，和 lede 一致。〈查閱〉的數目也對：l08d 八個系統、l11 十個陷阱、l12b 五種切法與五種 collective、l13b 十三篇、l15 26 個系統（5 + 5 + 8 + 8）。
- l12b、l13b、l14 頁尾有幾個來源在正文沒有連結（Hopper In-Depth、Quantum-2、vLLM 的兩篇 blog、H200 產品頁、llama.cpp README）：頁面用到它們的數字，不是拆堂前的殘留，留著。
- l08e recap「少想一點（調低 effort）」：正文現在寫 effort 也管呼叫幾次 tool、回覆多長（#i2 ¶9），沒有說錯，只是窄一點。
- l10b recap ¶2 沒提「先找現成的 kernel」（#i1 ¶12、#i3 ¶14），那是開頭例子最直接的答案；不算錯，改那一段時可以順手補。
- l13b lede「最後一類全部照存」：第 5 章的 DeepSeek-V4 存的也變少，它是 sparse attention 再加併格，不改。
- 順路看到的正文：l08e #i2 ¶4「代入 2026-11-03 的單價（Cost & Prefix Cache〈單價註〉）」，那張表現在是 2026-12-25 查的，已經沒有 Opus 5.5 那一列，連過去對不上。
