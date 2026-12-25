## 錯｜#i2 圖3 內容：cache write 單價寫 10，應是 12.5（同一個說法還出現在：#i2 圖3 說明、圖4 內容、¶5、¶6、¶7、表1 列1 ‹花費少›，和圖3、圖4 上的字）
頁面寫：Cache write：這一圈新進來的內容，2K token，單價 10，花費 10。……乘上單價 1 : 10 : 50，花費是 100 : 10 : 10，合計 120。
來源說：5 分鐘的 cache write 是 input 原價的 1.25 倍，cache read 是 0.1 倍，output 是 5 倍，所以比例是 1 : 12.5 : 50。　https://platform.claude.com/docs/en/about-claude/pricing
為什麼不是我看錯：圖說指去的 Cost & Prefix Cache〈三種 token〉用的就是 12.5，那邊的佔花費是 82%、10%、8%。同頁 ¶5 說 Fable 5.2 的 cache read「和另外兩段的單價比起來，只有圖上的四分之一」，也只有 12.5 才成立（用 10，對 cache write 是五分之一）。¶7 的「十倍以上」同樣是照 12.5 說的。
讀者會弄錯什麼：照圖說去 Cost & Prefix Cache 對，會對不上；套自己的 token 數時，cache write 會少算兩成。
建議改成：圖3：cache write「× 12.5」「12.5」，合計「122.5」；佔比 cache read 82%、cache write 10%、output 8%；input「112.5 ÷ 122.5 = 92%」；註腳「花費 ÷ 122.5」；圖3 內容末句改「乘上單價 1 : 12.5 : 50，花費是 100 : 12.5 : 10，合計 122.5」。圖4：output 佔 8.2%，省 65% 時總花費少 5.3%，省 8.5% 時仍是 0.7%；input 佔 91.8%，總花費少 30.5%。¶6 與表1 列1 的 30.4% 改 30.5%。¶5 的「升到 22%」改「升到 21%」（25 : 12.5 : 10；「不到 2%」不變）。¶7 的「cache write 只佔 8%」改「只佔 10%」。長條的寬度也要照新比例重畫。
把握：高

## 錯｜#i2 圖4 內容：0.7% 是本文換算的，不是 JetBrains 的實測（同一個說法還出現在：圖4 上的標題「回答寫短，實測只少 0.7%」、#i2 ¶5 最後一句）
頁面寫：第二條，skill，JetBrains 2026-07 的實測：一樣動 output，佔 8.3%，只省 8.5%，總花費少 0.7%
來源說：JetBrains 量到的是 output token 少 8.5%。花費它也量了，結論和 0.7% 不同：平均每個任務約便宜 10%，這是強制開啟時的上限；但整輪加總，裝 skill 那組反而貴 11.6%（$40.60 對 $36.39），被單次執行的變動蓋過。　https://blog.jetbrains.com/ai/2026/07/speak-to-ai-agents-like-cavemen-tosave-tokens/
為什麼不是我看錯：0.7% 是 8.5% 乘上本文例子的 output 佔比，文章裡沒有這個數字。第三條 proxy 的花費在表1 標了「本文換算，沒有實測」，這一條沒標，圖上標題還寫「實測」。
讀者會弄錯什麼：以為有人量過、確定只省 0.7%；點進連結會看到「約 10%」，不知道該信哪一個。
建議改成：圖4 標題改「壓 input 總花費少三成；回答寫短，換算只少 0.7%」；第二條的結果改「總花費少 0.7%（本文換算）」。¶5 的「JetBrains 量到的比 README 少得多」那一句後面併入：「它自己也量了花費：每個任務平均約便宜 10%，但整輪加總反而貴 11.6%，單次執行的變動比省下的還大」。
把握：高（0.7% 不是實測）；中（¶5 要不要補那一句）

## 錯｜#i2 code1 內容：proxy 的標記不是這個格式，也不在開頭（同一個說法還出現在：#i2 ¶10「壓過的那一筆開頭留一行標記和 handle」）
頁面寫：前面多一行 proxy 留的標記，寫著取回原文用的 handle　[caveman: shortened; exact original via caveman_retrieve handle=cmw_3f9a…]
來源說：Claude Code 經過的本機 proxy，把標記 <<ccr:ccr_…>> 接在壓過內容的結尾；handle 以 ccr_ 開頭。頁面這個格式（cmw_）屬於另一條路：自己寫 harness 時用的 SDK middleware。　https://github.com/JuliusBrussee/caveman/blob/main/docs/technical/context-recovery.md 、https://github.com/JuliusBrussee/caveman/blob/main/proxy/internal/gateway/proxy.go （appendCCRMarker）、https://github.com/JuliusBrussee/caveman/blob/main/docs/technical/middleware-protocol.md
為什麼不是我看錯：proxy 的 pipeline.go 每次改寫都呼叫 appendCCRMarker；cmw_ 只在 middleware 的程式與文件裡出現。
讀者會弄錯什麼：裝了之後在自己的 request 裡找 [caveman: shortened 找不到，以為 proxy 沒在壓。
建議改成：code1：「# 之後：786 行變成一行摘要；後面接 proxy 留的標記，裡面是取回原文用的 handle」，下兩行「3 tests fail: ETIMEDOUT at client.ts:88」「<<ccr:ccr_3f9a…>>」。¶10：「壓過的那一筆結尾留一個標記，裡面是取回原文用的 handle（本章開頭的例子）」。
把握：高

## 錯｜#i2 ¶17：.out-of-scope/ 的理由不是都指向 harness 中立
頁面寫：mattpocock 的 .out-of-scope/ 目錄記錄作者拒絕過的功能，理由都指向同一個原則：skill 是跨 harness 的純文字，harness 專屬的事不做。
來源說：目錄現在有 11 份（2026-12-10 是 10 份），談 harness 中立的只有 3 份：native-question-tool、harness-name-collisions、subagent-recursion。其餘的理由是維護成本、刻意不設提問上限、和既有功能重複、交給使用者的流程、載入時機。　https://github.com/mattpocock/skills/tree/main/.out-of-scope
為什麼不是我看錯：每一份都讀過，也回去看了 2026-12-10 那個 commit（de544d8），當時就不是「都」。
讀者會弄錯什麼：以為這個 repo 拒絕功能只看綁不綁 harness，拿它當「什麼該拒絕」的範例時漏掉另外幾種理由。
建議改成：mattpocock 的 .out-of-scope/ 目錄記錄作者拒絕過的功能，其中幾份的理由是同一個原則：skill 是跨 harness 的純文字，harness 專屬的事不做。
把握：高

## 過期｜#i2 表3 列2：接上 proxy 之後 tool search 現在預設是開的（同一個說法還出現在：n-caveman code2 內容的註解「換了位址，tool search 預設會關；這行再打開」）
頁面寫：MCP tool search……接上 proxy 之後：預設關閉；設定檔補得回來嗎：可以
來源說：Claude Code v2.1.304（2026-10-19）起，自訂 ANTHROPIC_BASE_URL 後面的 tool search 預設開；gateway 回 400 或 422 時，自動不帶它重送。　https://github.com/anthropics/claude-code/blob/main/CHANGELOG.md 、https://code.claude.com/docs/en/mcp.md
為什麼不是我看錯：Caveman 的原始碼還在寫 ENABLE_TOOL_SEARCH，是為了舊版 Claude Code，留著無害。
讀者會弄錯什麼：把「少掉 tool search」算進裝 proxy 的代價，或以為自己的 gateway 一定要補這個設定。
建議改成：列2 ‹接上 proxy 之後›「v2.1.304 起照常開；更早的版本預設關閉」，‹補得回來›「可以」。code2 的註解改「// 舊版 Claude Code 換了位址會關掉 tool search；這行讓它開著」。
把握：高

## 過期｜#i2 表3 列3：1M 的 context window 不會退回 200k，而且官方文件有寫
頁面寫：退回 200k（出處是 Caveman 原始碼的註解，不是官方文件）
來源說：官方文件說，Claude Code 認得的 model，在 gateway 或 proxy 後面的 context window 和直連時一樣；預設就是 1M 的（Opus 4.7 以後、Sonnet 5 以後、Haiku 5.5、Fable）不必加設定。只有 Opus 4.6、Sonnet 4.6 這種靠 [1m] 才有 1M 的，沒加才是 200K。Changelog 記這個改動在 v2.1.285。　https://code.claude.com/docs/en/model-config.md
為什麼不是我看錯：文件那一節標題就是在講 LLM gateway 後面的 context window，明寫適用於 ANTHROPIC_BASE_URL 指到其他 proxy 的情況。
讀者會弄錯什麼：為了保住 1M 而不裝 proxy，或去補一個不需要的設定。
建議改成：整列刪掉；要留三列，換成 MCP skills（MCP server 提供的 skill）：接上 proxy 之後「不能用」（https://code.claude.com/docs/en/mcp.md 列在自訂 ANTHROPIC_BASE_URL 不支援的項目；設定檔補不補得回來沒查到，要寫就寫「文件沒說」）。¶13 的「幾個」因為有 Remote Control 和 MCP skills，仍然成立。
把握：高

## 過頭｜#i2 收合 x1 表2 列1 ‹結果›：1.15 倍是最貴的那個 model，不是普遍的結果
頁面寫：Input 少了，model 卻答得更長，總花費變成原本的 1.15 倍（五個資料集平均）
來源說：論文表 3（電報體那一級，五個資料集平均）一個 model 一列：GPT-5.4 多 15.4%，Sonnet 4.6 多 5.1%，Haiku 4.5 多 3.1%，GPT-4o 反而少 2.6%。　https://arxiv.org/html/2606.24083
為什麼不是我看錯：論文摘要確實寫約 1.15 倍，頁面照抄摘要；但結論那一節寫的是「最多約 15%」，和表 3 一致。
讀者會弄錯什麼：以為 Claude 上把 prompt 寫成電報體會貴 15%，其實是 3–5%。方向（多半變貴、正確率掉）不變。
建議改成：Input 少了，model 卻答得更長，總花費多半變貴（五個資料集平均：GPT-5.4 多 15%，Claude 兩個 model 多 3–5%，GPT-4o 少 3%）；壓得越狠，正確率掉得越多
把握：高

## 過頭｜#i2 收合 x1 表1 列1 ‹本文對照›：弱 model 的證據不只左邊那一篇
頁面寫：弱 model 的證據只有左邊那一篇：整體沒掉，掉的是數學題。
來源說：同一段延伸後面引的 CAVEWOMAN 就測了四個小型 open-weight model 寫短回答的正確率（表 11，最輕的一級）：Qwen3.5-9B 五個資料集全掉（2.8 到 24.2 個百分點），DeepSeek-R1 蒸餾版五個掉四個（10.8 到 22.5 個百分點），Qwen2.5-VL-7B 主要掉在數學題（10.1 個百分點），Gemma-4-E4B 沒掉、還上升。　https://arxiv.org/html/2606.24083
為什麼不是我看錯：這是 Condition B（只要求回答寫短、題目不動），正是這一列在講的事。同一張表裡 GPT-5.4 與兩個 Claude 在這一級變動都在約 1 個百分點內或上升。
讀者會弄錯什麼：以為小 model 寫短只傷數學題，在自家的小 model 上全面開啟。
建議改成：弱 model 的證據有兩篇：左邊那一篇整體沒掉，掉的是數學題；CAVEWOMAN（見下）測四個小 model，有兩個在大部分題型都掉，一個沒掉，所以要自己量。
把握：高（這兩個 model 的 output 上限也隨等級縮小，掉多少有一部分來自截斷；方向不受影響）

## 過頭｜#i2 ¶17：沒有 SessionStart 的 harness，不是只能靠 description
頁面寫：代價是每個 harness 都要各接一次 hook；沒有 SessionStart 這類 hook 的 harness，只能退回靠 description，hook 的保證也就沒了。
來源說：Superpowers 的移植文件列了三種能在 session 開頭放進規則的接法：shell hook（Claude Code、Cursor、Copilot CLI）、跑在 harness 裡的 plugin 程式（OpenCode、pi）、extension 自帶、每個 session 都載入的 context 檔（Gemini CLI 的 GEMINI.md）。三種都沒有的才靠 description。　https://github.com/obra/superpowers/blob/main/docs/porting-to-a-new-harness.md
為什麼不是我看錯：Gemini CLI 那條路完全不用 hook，規則仍然每個 session 都在。
讀者會弄錯什麼：換 harness 時看到沒有 SessionStart 就放棄保證，沒去找 plugin 程式或常駐 context 檔。
建議改成：代價是每個 harness 都要各接一次（hook、plugin 程式，或 extension 自帶的 context 檔）；三種都沒有的 harness，才退回靠 description，保證也就沒了。
把握：高

## 過頭｜#i2 圖2 說明：「只有 proxy 改得到整個 request」少了前提（同一個說法還出現在：#i2 標題「input 只有 proxy 管得到」、圖2 內容 Hook 那一列）
頁面寫：在別人寫的 harness 裡，看得到、改得到整個 request 的只有 proxy。
來源說：對 Claude Code 寫在 settings.json 的 command hook 成立。但 Gemini CLI 的 BeforeModel hook 收得到、也能覆寫整個 llm_request；Claude Code 自己的 mod（plugin 裡用 JS 寫的 hook）改得到 tool 定義和 system prompt 的段落。　https://geminicli.com/docs/hooks/reference/ 、https://code.claude.com/docs/en/plugins/mods/events.md
為什麼不是我看錯：「別人寫的 harness」包括 Gemini CLI。mod 是新機制，同頁說的 hook 是 command hook，所以圖2 的 Hook 列只差一個前提。
讀者會弄錯什麼：在 Gemini CLI 上想改 request 也去架 proxy，其實一個 hook 就夠。
建議改成：圖說第一句改「Claude Code 的 command hook 只改得到剛進來的那一筆；要改整個 request、又不挑 harness，用 proxy。」章名可不動。
把握：中

## 過頭｜#i2 code1 內容：npm test 失敗時，786 行不會全部進 context（同一個說法還出現在：#i2 圖2 內容「① agent 送出 786 行的 request」）
頁面寫：# 之前：786 行全部進 context　$ npm test　FAIL……　3 failed, 214 passed
來源說：指令失敗（exit code 不是 0）時，Claude Code 只放頭尾共約 1 萬字元進 context，而且沒有檔案路徑可以回頭讀。　https://code.claude.com/docs/en/tools-reference.md
為什麼不是我看錯：同頁 n-caveman ¶3 自己也這樣寫。786 行只要平均每行超過 13 個字元就超過 1 萬字元，proxy 拿到的已經是截過的。有測試失敗的 npm test，exit code 就不是 0。
讀者會弄錯什麼：高估 proxy 在這個例子省的 token；也看不出真正的風險是錯誤被截在中間。
建議改成：code1 第一行改「# 之前：786 行全部進 context（假設 harness 不先截斷；Claude Code 對失敗的指令只留頭尾約 1 萬字元）」
把握：中

## 過頭｜#i2 ¶12：「同一段永遠壓成同一串 bytes」有一個刻意的例外（同一個說法還出現在：#i2 表2 列2 ‹怎麼壓›「之後每一圈送同一份」）
頁面寫：所以 engine 要讓同一段永遠壓成同一串 bytes。
來源說：v5.0 會把舊的 tool 結果再壓一次、換成更短的節錄，也就是主動改寫已經送過的內容。條件是 cache 已經過期，或算起來之後省的 cache read 超過重寫代價的 1.6 倍；改寫後的版本再固定下來。　https://github.com/JuliusBrussee/caveman/blob/main/docs/technical/proxy-and-providers.md （Aged epoch compaction）
為什麼不是我看錯：圖2 說的「v5.0 起連之前幾圈的舊 tool 結果也壓」就是這個功能，它必然會動到前綴，和 ¶12 的「永遠」衝突。
讀者會弄錯什麼：以為壓縮和 prefix cache 只能二選一、舊內容絕不能動，錯過「cache 過期時改寫不用錢」這個時機。
建議改成：所以 engine 平常要讓同一段每次都壓成同一串 bytes；例外是舊的 tool 結果，等 cache 已經過期，或算起來划算，才重寫一次。
把握：中

## 過頭｜#i2 ¶7：上面的帳單能不能省四成，看 cache read 裡有多少 tool 輸出
頁面寫：上面的帳單裡，cache write 只佔 8%，同樣的壓法省不到這麼多。
來源說：（重算）那批任務的 session 很短，cache read 多半是壓不動的 system prompt 與 tool 定義，所以 cache read 只少 6.1%、cache write 少 57.2%；照這兩個省幅套進上面的帳單，總花費約少 11%，頁面這句在這個前提下成立。長 session 不同：200K 的 context 若一半是 tool 輸出、同樣壓掉 85.7%，cache read 那一段也跟著少四成多，總花費約少 40%；佔七成則約 55%。　https://github.com/JuliusBrussee/caveman/blob/main/benchmarks/trim2-bench/results/claude-REPORT.md
為什麼不是我看錯：¶1 自己說一份長 log「之後每一圈都要再付一次」，所以壓掉它之後每一圈的 cache read 都少；¶7 只算了第一次進 context 的 cache write。
讀者會弄錯什麼：以為長 session 裝 proxy 不划算，結論剛好相反。
建議改成：上面的帳單裡，cache write 只佔 10%，能省多少就看 cache read 那一段裡有多少是 tool 輸出：壓過的內容，之後每一圈的 cache read 也跟著少。
把握：中

## 過頭｜#i2 ¶5：cache read「訂得最便宜」的說法要講清楚是相對於 input
頁面寫：依 Anthropic 2026-12-25 的定價頁，cache read 訂得最便宜的是 Fable 5.2
來源說：每百萬 token 的絕對價，最低的是 Haiku 5.5（$0.01），Fable 5.2 是 $0.20。Fable 5.2 最低的是相對於 input 的比例（0.025 倍），而且和 Fable 5.1 等幾個 model 並列。　https://platform.claude.com/docs/en/about-claude/pricing
為什麼不是我看錯：後半句講的是比例，所以計算沒錯，錯在前半句「訂得最便宜」。
讀者會弄錯什麼：為了 cache read 便宜去選 Fable 5.2，實際上它一個 token 的 cache read 是 Haiku 5.5 的 20 倍。
建議改成：依 Anthropic 2026-12-25 的定價頁，cache read 相對於 input 訂得最低的是 Fable 5.x（例如 Fable 5.2），和另外兩段的單價比起來，只有圖上的四分之一。
把握：中

## 過頭｜#i2 收合 x1 表1 列1 ‹根據›：短 49% 不只來自一句 Be concise.
頁面寫：在要求逐步推理的提示後面多加一句 Be concise.，GPT-3.5 與 GPT-4 的回答都短約 49%
來源說：論文的簡短版提示除了加那一句，附的一題示範也換成比較短的推理過程。　https://arxiv.org/abs/2401.05618
為什麼不是我看錯：論文 II-C 節說明兩種提示的差別時，兩項都列了。
讀者會弄錯什麼：以為光加一句就能短一半。同頁 Caveman 的測試，加一句是短 38%。
建議改成：在要求逐步推理的提示後面多加一句 Be concise.，附的示範也換成短的推理，GPT-3.5 與 GPT-4 的回答都短約 49%
把握：中

## 重開過的來源
https://platform.claude.com/docs/en/about-claude/pricing　5 分鐘 write 1.25×、read 多數 0.1×（Fable 5.x 0.025×、Opus 與 Sonnet 5.5／5.6 0.05×）、output 5×
https://code.claude.com/docs/en/mcp.md　tool search 在 gateway 後面預設開；MCP skills 在自訂 ANTHROPIC_BASE_URL 後面不支援
https://code.claude.com/docs/en/model-config.md　LLM gateway 後面的 context window 和直連相同
https://code.claude.com/docs/en/llm-gateway-connect.md　base URL 指到非 Anthropic 主機，Remote Control 停用
https://code.claude.com/docs/en/remote-control.md　同上
https://code.claude.com/docs/en/env-vars.md　Read 的預設上限 25,000 token，可用環境變數改；allow_large 可超過
https://code.claude.com/docs/en/tools-reference.md　Bash 成功 3 萬字元／預覽 2,000；失敗約 1 萬字元、只留頭尾
https://code.claude.com/docs/en/hooks.md　updatedToolOutput 可換掉內建 tool 的輸出
https://code.claude.com/docs/en/plugins/mods/events.md　mod 改得到 tool 定義與 prompt 的段落
https://code.claude.com/docs/en/plugins/mods/reference.md　http.fetch 事件看得到 model request
https://github.com/anthropics/claude-code/blob/main/CHANGELOG.md　v2.1.285 改用 1M、v2.1.304 tool search 預設開
https://github.com/JuliusBrussee/caveman/blob/main/README.md　安裝、42.9%／16.3%、38%／3% 相符（2026-04 版另對過 65%、22–87%）
https://github.com/JuliusBrussee/caveman/blob/main/docs/WRAP-BENCHMARK.md　885,793→591,673，少 33.2%
https://github.com/JuliusBrussee/caveman/blob/main/benchmarks/trim2-bench/results/claude-REPORT.md　32 題、token −16.3%、花費 −42.9%、cache write 佔花費 74.8%
https://github.com/JuliusBrussee/caveman/blob/main/evals/README.md　6,983／4,334／4,119／2,693，v3.1.0 規則
https://github.com/JuliusBrussee/caveman/blob/main/docs/HONEST-NUMBERS.md　轉載 LemonCrow 的 +0.06%、−44.1%；skill 不壓 thinking token
https://github.com/JuliusBrussee/caveman/issues/727　LemonCrow 維護者貼的三次測試合計（每組 300 次）：花費 +0.06%、output −44.1%、每次多 1,532 token；x1 ¶4 的數字出自這裡
https://github.com/lemoncrow-lab/lemoncrow/blob/main/BENCHMARKS.md　x1 ¶4「測過」連到這頁，但它只有最後一次（7/17）：花費 +3.3%、output −41.4%。頁面數字沒錯，連結改到 issue 727 才對得上
https://github.com/JuliusBrussee/caveman/blob/main/docs/technical/proxy-and-providers.md　epoch compaction 的觸發條件；trim-2 依問題挑行
https://github.com/JuliusBrussee/caveman/blob/main/docs/technical/engine.md　16 種 compressor、3.57 MB、壓完沒變小就回原文
https://github.com/JuliusBrussee/caveman/blob/main/docs/technical/trim-2.md　兩段式決策樹，只挑行不改寫
https://github.com/JuliusBrussee/caveman/blob/main/docs/technical/context-recovery.md　handle 以 ccr_ 開頭
https://github.com/JuliusBrussee/caveman/blob/main/docs/technical/middleware-protocol.md　[caveman: shortened …] 是 SDK middleware 的格式
https://github.com/JuliusBrussee/caveman/blob/main/proxy/internal/gateway/proxy.go　appendCCRMarker 接在結尾
https://github.com/JuliusBrussee/caveman/blob/main/packages/cli/src/index.ts　寫入的三個 env、127.0.0.1:8787
https://github.com/JuliusBrussee/caveman/tree/main/engine/compressors　log／diff／json／searchresult／text 各留什麼，和 n-caveman 表1 相符
https://github.com/JuliusBrussee/caveman/blob/main/skills/caveman/SKILL.md　保留、刪除與「沒比較短就用一般寫法」的規則
https://github.com/JuliusBrussee/caveman/blob/main/.claude-plugin/plugin.json　5.1.0、4 個 hook
https://github.com/mattpocock/skills/tree/main/.out-of-scope　11 份，3 份談 harness 中立
https://github.com/obra/superpowers/blob/main/docs/porting-to-a-new-harness.md　三種接法加 description 備援
https://geminicli.com/docs/hooks/reference/　BeforeModel 可覆寫 llm_request
https://blog.jetbrains.com/ai/2026/07/speak-to-ai-agents-like-cavemen-tosave-tokens/　這次抓得到全文：output −8.5%、p=0.82、花費約 −10% 是上限、加總反而 +11.6%
https://arxiv.org/html/2606.24083　CAVEWOMAN：表 3 各 model 花費、表 11 寫短回答的正確率、L1 刪哪六類詞
https://arxiv.org/abs/2401.05618　1,000 題、短約 49%、GPT-3.5 數學 −27.69%
https://github.com/kuba-guzik/caveman-micro　85／552 token、9–21%
https://github.com/wilpel/caveman-compression　把 because、therefore 當成可刪
https://vocus.cc/article/6a10254ffd897800017eaac1　2026-06-04，提醒與結尾的想法相符
