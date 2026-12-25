# l08e-2：#i3、#i4、#i5（121 個單位、229 個主張；2026-12-25）

算例都用 python 重算過：每個成功任務的成本四種情況、log-normal 的 p95 與誤殺比例（圖3、滑桿、表1）、圖1 的 60／40／30 秒、圖2 的減法、fast mode 的 2 倍。算術全對；問題在前提。

## 錯｜#i4 code1 內容（同一類還在：#i1 code1 第一個指令要寫檔，歸 l08e-1）
頁面寫：`$ claude -p "跑測試並修好失敗的那一個"`
來源說：`claude -p` 沒有設 permission mode 時從 Manual 開始，要核准的 tool call 沒有人能按同意，就直接拒絕；官方同一個例子（跑測試並修好）都帶 `--allowedTools "Bash,Read,Edit"` 或 `--permission-mode auto`。　https://code.claude.com/docs/en/headless.md 、https://code.claude.com/docs/en/permission-modes.md
為什麼不是我看錯：除非讀者自己的設定檔已經放行這些指令，否則照抄就會被拒絕。被拒絕的 call 不會送 `tool_result` event（monitoring-usage.md 寫明），所以這一段要示範的 duration_ms 也看不到測試那一筆。
讀者會弄錯什麼：照抄之後測試沒跑、檔案沒改，event 裡少了最重要的那一筆，會以為是 telemetry 沒設好。
建議改成：`$ claude -p "跑測試並修好失敗的那一個" --allowedTools "Bash,Read,Edit"`
把握：高

## 錯｜#i5 註 n-spec 表2 列3 ‹論文（查原文用）›
頁面寫：過去的紀錄（history-based）……從過去的 trace 找出常見的順序，猜下一個 tool；它的參數從上一步的結果拿｜PASTE、Speculate with Memory（2026）
來源說：Speculate with Memory 是用比較小、比較便宜的 model 猜，再替它加上三種從過去軌跡學來的 memory（動作順序的統計、相似片段、常犯的錯）。這一列的做法只符合 PASTE。　https://arxiv.org/abs/2607.12236
為什麼不是我看錯：論文摘要第一句就說猜的是小 model；課程筆記把它歸在 history-based，頁面沿用了。
讀者會弄錯什麼：以為這一篇不必付小 model 的錢，只要查 trace。
建議改成：‹做法› 句尾加「；也有人把過去的紀錄交給小 model 當 memory，猜得更準（Speculate with Memory）」，‹論文› 欄不動。
把握：高

## 過頭｜#i3 ¶1、#i3 ¶5（同一個說法還出現在：題庫 1537、3101、3104、3109、3113 行）
頁面寫：失敗的 run 常常最貴，因為它們走到上限才停（¶1）；會失敗的 run 走不到終點，會一直花到上限才停（¶5）
來源說：同一篇 benchmark 把失敗分成兩類：一類把 token 預算用完（token_cap），另一類是 agent 自己做完、以為成功，測試卻沒過（test_failed）。91%（184 次裡的 168 次）只是 gemini-3.5-flash 一個 model，作者說它是整份研究的反面教材。　https://arize.com/blog/cost-per-successful-task-ai-model-benchmark.md
為什麼不是我看錯：91% 這個數字本身對；錯在從一個極端的 model 推到「失敗的 run」全體。文章沒有給其他 model 的比例，也沒有說失敗的 run 平均比成功的貴。
讀者會弄錯什麼：以為設了上限就管住失敗的錢。自己跑完的那一種碰不到上限，要靠 verifier 才抓得到。
建議改成：¶1「失敗的 run 可能比成功的還貴，因為卡住的 run 會走到上限才停，……」；¶5「卡住的 run 走不到終點，會一直花到上限才停（另一種失敗是自己做完、結果卻不對，上限攔不到，要靠 verifier）。」
把握：高

## 過頭｜#i3 圖2 內容、#i3 ¶3（同一個說法還出現在：圖2 的圖名「失敗的 run 早點停，每個成功任務的成本降最多」；題庫 1607 行）
頁面寫：這裡假設上限把失敗的 run 從 $8 切到 $3，而且只切掉本來就會失敗的 run
來源說：重算。成功的 run 平均 $1、σ = 1 時，中位數是 $0.61、p95 是 $3.14，照本章的規則上限是 2 × p95 = $6.28。¶5 又說失敗的 run 會花到上限，所以 c_f ≈ $6.28，每個成功任務 1 + 6.28 × 0.25 = $2.57，只少 14%，不是 42%。滑桿範圍內 σ = 0.4 到 2，上限落在 $3.56 到 $7.7，少 2% 到 37%，都到不了 $3。硬把上限訂在 $3，σ = 1 時會切掉 5.5% 的成功任務，和「只切掉本來就會失敗的 run」不合。
為什麼不是我看錯：頁面有寫是假設，算術也對；但下一段就給了訂上限的規則和分布，兩邊用同一組 $1 代進去就對不上。
讀者會弄錯什麼：照 2 × p95 訂了上限，期待省四成，實際只有一成多；也會以為停損一定比提高成功率（−37%）有效，σ = 1 時剛好相反。
建議改成：最小的改法是 ¶3 的假設句後面接「（這是為了看方向選的數字；照下面 2 × p95 的規則，成功的 run 平均 $1、σ = 1 時上限約 $6.3，只少約 14%，還是比省 20% 多）」。要連圖一起改的話：c_f 改 $6.3，第三根變成 $2.57（−14%），圖名改成「失敗的 run 早點停、成功率提高，都比把成功的 run 變便宜有效」。
把握：高（算術）；要不要改圖由編輯決定

## 過頭｜#i4 ¶5（同一個說法還出現在：題庫 1949、3662、3671、3675 行）
頁面寫：把 duration_ms 依 tool_name 加總，就知道該先動哪一個 tool。
來源說：build、測試、git、grep 在 Claude Code 裡都是同一個 tool，`tool_name` 都是 Bash；TraceLab 也指出同樣是 Bash，從不到一秒的 git checkout 到好幾分鐘的 compile 都有，只看種類不夠。指令內容要另外開 `OTEL_LOG_TOOL_DETAILS=1`，event 才帶 `tool_parameters`（裡面有 `bash_command`）。　https://code.claude.com/docs/en/monitoring-usage.md 、https://syfi.cs.washington.edu/blog/2026-06-25-tracelab/
為什麼不是我看錯：macOS、Linux 上預設連 Grep、Glob 都沒有（CANON 7），搜尋也算在 Bash 裡。
讀者會弄錯什麼：加總出來是「Bash 佔九成」，分不出是測試、build 還是 grep 慢，正好是這一段要回答的問題。
建議改成：code1 加一行 `$ export OTEL_LOG_TOOL_DETAILS=1               # event 多帶指令內容，Bash 才分得出是測試還是 build`；¶5 改成「把 duration_ms 依 tool_name 加總，Bash 那一筆再依指令分（build、測試都算在 Bash），就知道該先動哪一個。」
把握：高

## 過頭｜#i4 圖4 內容（圖上的字「時間沒有變差」；同一個說法還出現在：題庫 2133、3888、3891、3900 行）
頁面寫：猜錯：……真正的 tool 再跑一次，時間沒有變差。
來源說：PASTE 的新版量過：76 個 coding session 共用 8 顆 CPU 時，不控管的 speculation 會和真正的 tool call 搶 CPU、記憶體頻寬和磁碟，任務完成時間慢 8.0%，真正 tool call 的 p99 變成 14 倍。只用閒置的資源跑，才不會拖慢。　https://arxiv.org/html/2603.18897 （v4，2026-12-14，2.3 與 6.9 節）
為什麼不是我看錯：單一任務、機器有空時圖是對的（Speculate with Memory 也只在閒置時間跑）；圖沒有寫這個前提，¶9 只說預算有限時怎麼排程沒有定論，沒說會變慢。
讀者會弄錯什麼：在共用的 CI 機器上放心多猜，結果每個任務都變慢。
建議改成：圖上的字「機器有空時，時間沒有變差」；aria-label 同改；題庫四處加「機器有空的話」。
把握：高

## 過頭｜#i4 圖4 說明、#i5 註 n-spec code1 內容
頁面寫：猜中才省下等 tool 的時間（圖說）；猜中就省掉整段等待（code1）
來源說：猜中時 tool 可能還在跑，這時只等剩下的時間；省下的是 tool 和 model 生成重疊的那一段，不是整段。　https://arxiv.org/html/2603.18897 （4.2 節）
為什麼不是我看錯：圖4 的內容有寫「結果在 main model 開口前就好了」，所以那張圖自己成立；圖說和 code1 沒有這個前提。本章剛說過 85% 的 tool 時間在超過 1 分鐘的 call，一次生成平均才 13 秒。
讀者會弄錯什麼：想用 speculation 藏掉 5 分鐘的測試，其實早跑十幾秒只省十幾秒。
建議改成：圖說「……：猜中省下的是 tool 和 model 同時在跑的那一段，猜錯就白付。」；code1 註解改「← 猜中就省掉重疊的那段等待」。
把握：中高

## 沒有列成錯、給編輯參考
- 導讀歸 l08e-1；和這三章有關的句子（原因在第 2、4 章、省了時間卻多花錢）和 #i4 一致。
- #i4 表1 列7 fast mode：2.5 倍、2 倍單價、不改 TTFT、不共用 cache 都還對。Opus 5.6 的 fast mode 目前只在 Google Cloud，Claude API 上要用 Opus 5.5 或 Fable 5.2；頁面沒有寫 model，所以不算錯。
- PASTE 的論文 v4 改名為 Parallelizing Tool Execution and LLM Generation for Low-Latency Agent Serving；頁面只寫 PASTE，不用改。

## 重開過的來源
https://arize.com/blog/cost-per-successful-task-ai-model-benchmark.md　91% = 168/184；失敗分 token_cap 與 test_failed
https://www.uber.com/blog/efficient-software-factory/　（WebFetch，curl 會 406）不設 strict caps、statusline、Slack 50/80/100% of expected spend、16 種 anti-pattern
https://syfi.cs.washington.edu/blog/2026-06-25-tracelab/　13 s、18 s、61%/1%、4%/85%
https://arxiv.org/html/2606.30560　表7：generation 13.2 s（中位數 5.7 s）、tool 18.4 s（中位數 0.3 s）
https://platform.claude.com/docs/en/build-with-claude/fast-mode.md　2.5x OTPS、不改 TTFT、不同 speed 不共用 cache、支援的 model
https://platform.claude.com/docs/en/about-claude/pricing.md　fast mode：Opus 5.6／5.5 $8/$40、Fable 5.2 $16/$80、Opus 5 $10/$50，都是標準價 2 倍
https://code.claude.com/docs/en/costs.md　agent team 約 7x token，條件是隊友在 plan mode
https://code.claude.com/docs/en/monitoring-usage.md　tool_result、api_request 欄位沒變；指令內容要 OTEL_LOG_TOOL_DETAILS=1；被拒絕的 call 不送 tool_result
https://code.claude.com/docs/en/headless.md　-p 要核准的 call 預設拒絕；json 結果含 total_cost_usd
https://code.claude.com/docs/en/permission-modes.md　v2.1.302 起 -p 沒設 mode 從 Manual 開始
https://code.claude.com/docs/en/agent-sdk/agent-loop.md　turn 的定義、結果帶 num_turns、最後純文字那次也算
https://code.claude.com/docs/en/agent-sdk/cost-tracking.md　total_cost_usd 是本機估算，含 subagent
https://code.claude.com/docs/en/agent-sdk/typescript.md　結果型別：duration_ms、duration_api_ms、num_turns，沒有 tool 時間與 retry
https://arxiv.org/html/2601.06007v1　表2：TTFT −8.8% 到 +30.9%
https://raw.githubusercontent.com/can1357/oh-my-pi/main/README.md　bash session 跨呼叫保留
https://arxiv.org/html/2603.18897　PASTE v4：search→visit、pattern 從歷史 trace 挖、不控管時慢 8.0%
https://arxiv.org/html/2607.03333　SPORK：同一個 model 開頭 fork 的 probe，約 2,000 token 後才真的發出
https://arxiv.org/abs/2604.16469　B-PASTE：好幾條 branch 的 beam
https://arxiv.org/abs/2609.03236　Speculative Macro Commit：drafter 先跑一串動作
https://arxiv.org/abs/2607.12236　Speculate with Memory：小 model 加三種 memory
https://arxiv.org/html/2512.15834　Speculative Tool Calls：小得多的 speculative model
https://arxiv.org/html/2510.04371　Speculative Actions：用較快的 model 猜，lossless 的條件
https://arxiv.org/html/2511.20048　SPAgent：早期步驟省略驗證
