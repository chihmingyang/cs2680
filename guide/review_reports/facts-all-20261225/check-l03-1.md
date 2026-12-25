# l03-1 查證結果：不是 OK 的（#top、#tldr、#i1 到 #i4）

## 過期｜#i1 表1 列2 ‹一次幾個›（subagent 的同時上限；題庫 k2.6 也有，docs/l03.html 約 1889 行）
頁面寫：同時最多 20 個（預設）
來源說：v2.1.349 起預設改了：記憶體超過 4 GB 的機器 64 個，4 GB 以下 32 個。changelog 寫明是從 20 改成 64。　https://code.claude.com/docs/en/sub-agents.md 〈Concurrent subagent limit〉、https://code.claude.com/docs/en/changelog.md
為什麼不是我看錯：env-vars 頁同一個變數 CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS 也寫 64／32，並註明舊版才低到 20。來源紀錄的 20 是 2026-12-10 讀的，當時沒錯。
讀者會弄錯什麼：以為一個 session 最多同時跑 20 個 subagent，低估一次派工會燒掉的 token；或為了超過 20 個去改環境變數、改寫成 workflow。
建議改成：同時最多 64 個（預設；記憶體 4 GB 以下是 32 個），一輪通常只派幾個
（「一輪通常只派幾個」依 workflows.md 比較表的 Scale 一列。不加這半句，表上 subagent 的 64 會比 workflow 的 16 大，看起來和 ¶4 的說法相反。）
把握：高

## 錯｜#i1 ¶5、#i1 表1 列1 ‹一次幾個›（同一個說法還出現在：#i1 ¶4「你大約 3 個」、#i5 ¶3「約 3 個 session」、題庫 k2.6）
頁面寫：下表的數字依 2026 年 12 月的官方文件……約 3 個，再多你記不住計畫
來源說：Claude Code 文件的 agents、worktrees、agent-view、best-practices、common-workflows 五頁都沒有手動平行的建議數量。Anthropic 的使用建議頁有一個，是 3 到 5 個 session 平行，每個各用一個 worktree。　https://support.claude.com/en/articles/14554000-claude-code-power-user-tips
為什麼不是我看錯：「3 個 session 你還記得住計畫」是課程筆記 Page 30 的說法（slides/l03-notes.md），不是官方文件。表的其他幾列確實是官方的數字，只有這一列不是。
讀者會弄錯什麼：以為 Anthropic 建議手動平行最多 3 個，開第 4、5 個就算超過官方上限；引用時也會寫錯出處。
建議改成：表格那一格「約 3–5 個（官方的使用建議），再多你記不住計畫」；¶4「你大約 3 到 5 個」；#i5 ¶3「約 3 到 5 個 session」。第 3 章算式的 3 個是 m ÷ r 的假設例子，不用動。
把握：高

## 過頭｜#i1 ¶4（持有計畫的一方決定上限）
頁面寫：也決定這個做法撐得到幾個 agent，因為持有計畫的一方同時顧得了幾件事，就是上限：你大約 3 個，一支 script 可以到上千個
來源說：1,000 是一次執行總共能呼叫幾次 agent()，同時跑的預設只有 16 個，文件寫的理由是限制本機資源。官方的規模說法是一次執行幾十到幾百個 agent。　https://code.claude.com/docs/en/workflows.md 〈Behavior and limits〉與比較表
為什麼不是我看錯：同頁的表把 16 和 1,000 分開寫了，是這一句把「同時」和「總共」接在一起。同時的上限現在 subagent 是 64、workflow 是 16，順序和「誰持有計畫」剛好相反，所以計畫在誰手上解釋得了總共協調幾個，解釋不了同時跑幾個。
讀者會弄錯什麼：以為寫成 workflow 就有上千個 agent 同時跑，照這個估完成時間會少估很多倍。
建議改成：也決定這個做法總共協調得了幾個 agent：計畫在你手上，大約 3 到 5 個；寫在一支 script 裡，一次執行總共可以派到 1,000 個（同時跑的預設是 16 個，那是本機資源的限制）
把握：高

## 錯｜#i3 ¶2、#i3 code1 內容（穩定條件；同一個說法還出現在：#i3 圖2 內容「3 個 agent 時一直是 0」）
頁面寫：queueing theory 的穩定條件：到達率不能超過服務率……能持平的上限 a = m ÷ r = 3 ÷ 1 = 3 個
來源說：穩定條件是到達率要嚴格小於服務率。剛好相等時沒有穩定狀態，隊伍長度沒有上限。　https://en.wikipedia.org/wiki/M/M/1_queue 〈Stationary analysis〉
為什麼不是我看錯：每個 agent 準時一小時交一個、你每 20 分鐘準時看完一個，相等確實持平，圖2 就是這樣畫的。但交件和看的時間實際上有快有慢，空下來的時間補不回來。用隨機到達與隨機服務模擬 λ = μ = 3：8 小時後平均積 5 個，40 小時後約 12 個；降到 2 個 agent，8 小時後平均不到 2 個。
讀者會弄錯什麼：照公式開滿 3 個，以為不會排隊，實際上隊伍會慢慢變長。
建議改成：¶2 括號改成「queueing theory 的穩定條件：到達率要小於服務率。剛好相等時，只要交件有快有慢，隊伍還是會慢慢變長，所以 m ÷ r 是上限，實際要開得比它少」；code1 的「能持平的上限」改成「上限（實際要比它少）」；圖2 說明的「數字是本文的假設」後面加「並假設交件完全準時」。
把握：高

## 過頭｜#i3 圖3 內容（圖上的字「Epic 完成數、Task 完成數、PR merge 數」）
頁面寫：Epic 完成數多 66%，Task 完成數多 33.7%，PR merge 數多 16.2%。……每人的 bug 數多 54%
來源說：前三項原文也都是每位工程師的數字（per developer）。　https://faros.ai/blog/ai-acceleration-whiplash-takeaways 第 2 點
為什麼不是我看錯：數字都對，問題在標籤：四項同一個單位，圖上只有 bug 標「每人」。
讀者會弄錯什麼：以為前三項是整個組織的總產出，拿總產出和每人的 bug 比；引用時會把每人的產出寫成公司的產出。
建議改成：三個標籤改成「每人完成的 Epic」「每人完成的 Task」「每人 merge 的 PR」，aria-label 一起改
把握：中（數字和比例都對，只是單位沒標）

## 過頭｜#i3 表1 列2 ‹結果›、列3 ‹結果›、#i3 ¶11（METR 的兩個結果）
頁面寫：可用 AI 時多花 19%……快 4%–18%，confidence interval 都跨過 0；METR 自己說這是 unreliable signal……它 2026 年的結論是量不準
來源說：METR 已在 2025-07 那一頁標註結果過時，不代表現在的影響。2026-02 那篇說選擇偏誤讓加速被低估，估計值比較像下限，並認為 2026 年初的開發者很可能比 2025 年初加速更多。　https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/ 、https://metr.org/blog/2026-02-24-uplift-update/
為什麼不是我看錯：每個數字都對，「量不準」也對，但 METR 有說偏在哪一邊，頁面沒寫。
讀者會弄錯什麼：以為目前最好的證據是「AI 讓資深工程師慢 19%，之後就不知道了」，據此決定不導入。
建議改成：列2 結果後面加「（METR 已標註過時）」；列3 結果後面加「，而且偏低：真正的加速可能更大」；¶11「它 2026 年的結論是量不準」改成「它 2026 年的結論是量不準，而且多半低估了加速」
把握：高

## 過頭｜#i4 表1 列1 ‹什麼時候停›（額度用完）
頁面寫：某一輪失敗在要你處理的錯誤（例如額度用完）
來源說：會清掉 goal 的是 API 的 credit balance 用完。訂閱方案的 usage limit 屬於另一類：goal 只是暫停，條件還在。　https://code.claude.com/docs/en/goal.md 〈When a turn fails〉
為什麼不是我看錯：「額度用完」兩種都能指，而訂閱的人平常說的額度就是 usage limit，剛好是不會清掉的那一種。
讀者會弄錯什麼：撞到 usage limit 後以為 goal 沒了，重設一次；或以為它已經停了，結果額度重置後 agent 又繼續跑（session 設成等額度重置時會自動接著做）。
建議改成：某一輪失敗在要你處理的錯誤（例如 API 的餘額用完；訂閱的 usage limit 只是暫停，goal 還在）
把握：高

## 過頭｜#i4 表1 列3 ‹什麼時候停›（不寫間隔的 /loop）
頁面寫：你按 Esc，或 agent 判斷做完
來源說：不寫間隔的 loop 一樣在開始後 30 天到期。　https://code.claude.com/docs/en/scheduled-tasks.md 〈Let Claude choose the interval〉
為什麼不是我看錯：上一列（固定間隔）寫了 30 天到期，這一列沒寫，對照起來像是這一種不會到期。
讀者會弄錯什麼：要長期盯著的事改用不寫間隔的 /loop，以為不會到期，30 天後它自己停了。
建議改成：你按 Esc、agent 判斷做完，或 30 天後到期
把握：高

## 過期｜#i4 ¶17（先切到 auto mode）
頁面寫：沒人看著時，agent 會停在第一個要你按同意的動作，條件再好也跑不完。所以要無人看管地跑，先切到 auto mode
來源說：v2.1.283 起，終端機和 VS Code 的互動 session 預設就從 auto 開始；claude -p 預設才是 default（Manual）。　https://code.claude.com/docs/en/permission-modes.md 〈Which mode a session starts in〉
為什麼不是我看錯：goal 文件仍寫「在 auto mode 跑 /goal」，「/goal 不改權限模式」也沒變；變的是預設。How Claude Code Works 的查閱（#i4 註 n-modes ¶1）已經寫了新的預設，兩堂對不起來。
讀者會弄錯什麼：以為新開的 session 預設會停下來問，打了 /goal 就離開，其實它已經在自動執行動作；用 claude -p 跑的人則不知道要自己加參數。
建議改成：條件寫好了，還要看權限：/goal 不改權限模式。終端機和 VS Code 的互動 session 現在預設就是 auto mode，由另一個 model 代替你審查動作，危險的擋下，其餘不用問就做（How Claude Code Works〈Permission mode〉）；claude -p 預設不是，要加 --permission-mode auto。在會問你的模式裡，沒人看著時 agent 會停在第一個要你按同意的動作，條件再好也跑不完。
把握：高

## 過頭｜#i2 ¶8（在對話裡規劃，派工就變成一件一件來）
頁面寫：在對話裡規劃時，每派一件工作都要等主對話講到那一步，派工跟著變成一件一件來
來源說：在對話裡也能一次派好幾個 subagent 同時跑，官方例子是一句 prompt 同時查三個模組。　https://code.claude.com/docs/en/sub-agents.md 〈Run parallel research〉
為什麼不是我看錯：前一句有「邊聊邊規劃」的前提，但這一句寫成在對話裡規劃一定如此，也和 #i1 圖2「同時派好幾個時也買到 throughput」不合。真正一件一件來的是一輪與一輪之間：下一批要等這一輪講完。
讀者會弄錯什麼：以為要平行派工就得先寫 script 或 ticket，三件獨立的小事也去寫 workflow。
建議改成：在對話裡邊聊邊規劃時，主對話一輪只派得出已經講清楚的那幾件，下一批要等它講到那一步
把握：中

## 過頭｜#tldr ¶1（實際只快了大約 4 倍）
頁面寫：你想：開 16 個 agent 同時做，應該快 16 倍。實際只快了大約 4 倍。
來源說：重算 1 ÷ (0.2 + 0.8 ÷ 16) = 4，只在兩成的工作不能平行時成立，而兩成是第 2 章自己假設的例子。s = 10% 時同樣 16 個是 6.4 倍。　重算
為什麼不是我看錯：整段是假設的情境，「原因在第 2 章」也指對了地方；但「實際」讀起來像量測結果，兩成這個前提沒有出現。
讀者會弄錯什麼：把「16 個 agent 約 4 倍」當成通用的數字拿去估時程。
建議改成：如果其中兩成只能一件一件做，就只快 4 倍。
把握：中

## 重開過的來源
（以下都是 2026-12-25 讀的）
https://code.claude.com/docs/en/sub-agents.md 　同時上限 64／32（v2.1.349 起）；巢狀預設仍是三層；可同時派好幾個
https://code.claude.com/docs/en/changelog.md 　「from 20 to 64, or 32 with 4 GB of memory or less」
https://code.claude.com/docs/en/env-vars.md 　CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS、CLAUDE_CODE_WORKFLOW_MAX_CONCURRENT_AGENTS（1 到 256，預設 16）
https://code.claude.com/docs/en/workflows.md 　誰持有計畫的比較表、同時 16 個、每次 1,000 個 agent()，沒變
https://code.claude.com/docs/en/agent-teams.md 　3-5 個 teammate、token 線性成長、每個 agent 一個 inbox JSON，沒變
https://code.claude.com/docs/en/agents.md 　選哪一種做法的判準；沒有手動平行的建議數量
https://code.claude.com/docs/en/goal.md 　三種判斷、Stop hook、哪些錯誤會清掉 goal、哪些只是暫停
https://code.claude.com/docs/en/scheduled-tasks.md 　固定間隔與自選間隔都是 30 天到期；忙的時候等這一輪結束
https://code.claude.com/docs/en/permission-modes.md 　互動 session 預設 auto（v2.1.283 起），claude -p 預設 default
https://support.claude.com/en/articles/14554000-claude-code-power-user-tips 　建議 3–5 個 session 平行，各用一個 worktree
https://www.anthropic.com/engineering/building-c-compiler 　16 agents、同一個 bug 互相覆蓋、GCC oracle、verifier 要接近完美，都對
https://anthropic.com/engineering/harness-design-long-running-apps 　2026-03-24；agent 給自己的成果打高分，所以把做事的和打分的分開
https://faros.ai/blog/ai-acceleration-whiplash-takeaways 　七個數字都對；Epic、Task、PR merge 都是 per developer
https://www.faros.ai/blog/ai-speed-trap-takeaways 　76.3%；資料是最近 12 個月，沒寫和哪一段比
https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/ 　16 人、246 個 issue、19%／24%／20%；頁首標註結果過時
https://metr.org/blog/2026-02-24-uplift-update/ 　57 人、800+ 任務、−18% 與 −4%；偏誤的方向是低估
https://www.anthropic.com/research/AI-assistance-coding-skills 　RCT、52 人、50% 對 67%、三個限制都對
https://arxiv.org/html/2606.26959 　2.1% → 25.6%（2025-12 對 2026-05，Individual users，gpt-5-mini 估時間）
https://thinkingmachines.ai/blog/defeating-nondeterminism-in-llm-inference/ 　batch 大小改變加法順序，同一段輸入結果不同
https://en.wikipedia.org/wiki/M/M/1_queue 　穩定條件是 λ < μ
https://en.wikipedia.org/wiki/Amdahl%27s_law 、https://en.wikipedia.org/wiki/Gustafson%27s_law 　1967、1988，都對
讀不到：https://karpathy.medium.com/software-2-0-a64152b37c35 （403），三代的分法改用 WebSearch 的二手整理與課程筆記對
