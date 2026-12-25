# l07-1 查證結果：不是 OK 的（#top、#tldr、#i1、#i2、#i3）

## 錯｜#i3 ¶9（同一個說法還出現在：題庫 k13.3、k13a）
頁面寫：Provider（提供 model API 的公司，例如 Anthropic、OpenAI）會把 prompt 開頭和上一次相同的部分存起來，下次打折計價；沒命中就要付全價，這叫 cache miss。
來源說：開著 cache 時，沒命中的那一段要重新寫進 cache，照 cache write 收錢。Claude 是 base input 的 1.25 倍（5 分鐘）或 2 倍（1 小時）；OpenAI 從 GPT-5.6 起是 1.25 倍（30 分鐘）或 2.5 倍（12 小時）。　https://platform.claude.com/docs/en/build-with-claude/prompt-caching.md 、https://platform.openai.com/docs/guides/prompt-caching
為什麼不是我看錯：句子點名的兩家現在都這樣收。「付全價」只在沒開 cache、OpenAI 較舊的 model、或 cache write 不另外收費的 provider 成立。站內 Cost & Prefix Cache 第 3 章寫的正是「Cache miss 收的比原價還高」，兩頁互相矛盾。
讀者會弄錯什麼：估評估花費時把 cache miss 當成 1 倍算，每一筆少算兩成以上；也會以為開 cache 最差只是沒省到，不會多付。
建議改成：……下次打折計價；沒命中就要重新寫進去，Claude 和 GPT-5.6 之後的 model 收原價的 1.25 倍起，這叫 cache miss。
把握：高

## 過頭｜#i1 ¶8、#i1 ¶11（同一個說法還出現在：頁尾小結「換掉其中任何一項，分數都會變」（docs/l07.html 約 2432 行）、題庫 k3.2、k3k）
頁面寫：換掉其中任何一項，分數都會變，而且變化常常比兩個 model 之間的差距大
來源說：Terminal-Bench 2.1 的表有 14 組，修題前後的差從 −0.9 到 +12.1 分，頁面用的是漲最多的那一組。同一個 Opus 4.6 換成 Terminus 2 這個 harness，只多 0.9 分；GPT-5.4 配 Terminus 2 少 0.2 分。　https://www.tbench.ai/news/terminal-bench-2-1
為什麼不是我看錯：同一章的 ¶14 就寫 Scale 換三種 harness，分數最高的兩個 model「分數差不多」，和「任何一項都會變」直接矛盾。「兩個 model 之間的差距」在圖上只取榜上前五名，整張榜從 64.8% 排到個位數，差距大得多。
讀者會弄錯什麼：以為換 harness 或換題目版本一定差十幾分以上，看到兩個 model 差很多時也全部歸給設定；或花力氣換 harness，期待分數一定會動。
建議改成：¶8「換掉其中任何一項，分數都可能變，變化有時比榜上前幾名 model 之間的差距還大。下圖是變化大的四組：」；¶11「就多了 12.1 分（同一張表的 14 組裡漲最多，其他組從 −0.9 到 +9.4 分）」；頁尾小結與 k3k 改成「分數都可能變」。
把握：高

## 過頭｜#i1 圖3 內容（對照那一列；同一個說法還出現在：圖上「對照：換五個不同的 model，只差 7 分」「第 5 名 57.9%」、題庫 k3.13）
頁面寫：Terminal-Bench 4.0 榜上，第 1 名到第 5 名是五個不同的 model，分數從 64.8% 到 57.9%，只差 7 分
來源說：這五筆的 harness 也不同，Opus 5.5、Sonnet 5.5、Fable 5.1 用 Claude Code，GPT-6 Astra、GPT-6.1 Sol 用 Codex。榜後來也變了：Kimi K3.1 Pro（60.9%）排進第 3，第 5 名現在是 GPT-6.1 Sol 58.2%，Fable 5.1 是第 6。　https://snorkel.ai/leaderboard/terminal-bench-4-0/
為什麼不是我看錯：榜有 Agent 一欄，每一筆都寫明。上面四組強調「model 沒換」，對照組寫「換五個不同的 model」，讀者會當成只換 model。這張圖也沒寫查詢日期（第 3 章那張有寫）。
讀者會弄錯什麼：把 7 分當成「固定 harness、只換 model」的差距，正好犯這一章要他避開的錯；自己去榜上核對時，第 5 名也對不上。
建議改成：圖上標題「對照：五個不同的 model，各配自家的 harness，只差 7 分」（三個用 Claude Code、兩個用 Codex），小字「第 5 名和第 1 名，2026-11-03 查詢」；aria-label 跟著改。數字不必動，今天的差距是 6.6 分，還是約 7 分。
把握：高

## 過頭｜#i1 ¶7、#i2 ¶11（同一個說法還出現在：題庫 k8.1、k8a）
頁面寫：¶7「看最終狀態量不到過程中的破壞（grader 只檢查它指定的那幾處，agent 中途刪了別的資料，它不會看）」；¶11「只看最終狀態的 grader 只查題目指定的那幾項……環境裡別的東西被動了，它不管」
來源說：τ-bench 也是看最終狀態，但它比的是整個資料庫和標準答案是不是完全相同，多寫一筆就是 0 分。　https://arxiv.org/html/2406.12045 〈Reward〉
為什麼不是我看錯：本頁 #i2 圖1 把 τ-bench 放在 final state 那一列，〈查閱〉的 τ-bench 註也寫「多做一次寫入，資料庫就和預期的不一樣，得 0」。SWE-bench、Terminal-Bench 這種跑測試的才是只查指定的幾處。
讀者會弄錯什麼：做客服 agent 的人（導讀就是這個情境）以為 τ-bench 抓不到多改的資料，或以為自己的 grader 只能逐項查，沒想到可以拿整個資料庫和預期的比。
建議改成：¶7「看最終狀態常常量不到過程中的破壞（grader 多半只檢查它指定的那幾處，……）」；¶11「這種 grader 多半只查題目指定的那幾項，例如測試有沒有過；……一樣給 1 分。例外是 τ-bench 這種拿整個資料庫和標準答案比的，多改一筆就 0 分，但寄出的信、花掉的錢不在資料庫裡，還是看不到。」
把握：高（最後半句是推論，中）

## 過頭｜#i3 ¶5（同一個說法還出現在：題庫 k12.6、k12c）
頁面寫：其中一類 metric 是 consistency，同一題每次結果一不一致，就是本章說的穩定性，pass^k 量的東西。
來源說：論文的 outcome consistency 是每題 (2p̂ − 1)² 的平均，每次都成功或每次都失敗都得滿分，刻意和成功率分開。這一類裡還有走的路徑和資源用量一不一致。　https://arxiv.org/html/2602.16666v3 表 2、第 3.1 節
為什麼不是我看錯：第 3.1 節明寫看的是重複做同一題時「一致地成功或失敗」。p̂ = 0 的題，outcome consistency 是 1，pass^k 是 0，剛好相反。論文提到 pass@k 與 pass^k 的差距，是說兩者相關，不是同一個量。
讀者會弄錯什麼：拿 consistency 高當成 pass^k 高，選到一個穩定失敗的 agent；或自己算 pass^k 去和論文的 consistency 比。
建議改成：其中一類 metric 是 consistency，同一題每次結果一不一致。它和 pass^k 都在看穩不穩定，差別是每次都失敗也算一致，pass^k 則要每次都成功。
把握：高

## 過期｜#i3 圖3 內容（Rank 1 的四個點）
頁面寫：Rank 1 的四個點連成一條階梯線：GPT-6 Luna 16.4% 0.1k 美元、GPT-5.6 Luna 17.3% 0.3k 美元、GPT-6.1 Sol 58.2% 0.6k 美元、Opus 5.5 64.8% 4.7k 美元。其他點都在線的右下方，受支配。
來源說：榜現在有 44 筆。照分數和花費重算，Rank 1 多了 Kimi K3.1 Pro（60.9%、1.1k 美元）和 DeepSeek V4.1 Flash 1017（40.0%、0.2k 美元），GPT-5.6 Luna 被後者支配而退出（Inkling Small 0.9%、0.0k 美元不計）。　https://snorkel.ai/leaderboard/terminal-bench-4-0/
為什麼不是我看錯：圖說寫了「2026-10-06 更新，2026-11-03 查詢」，以那天的 22 筆重算，四個點沒有錯。過期的是名單，不是方法；#i3 ¶15 比的兩筆數字今天也沒變，結論照樣成立。另外 2026-11-09 已經出了 Terminal-Bench 4.1（改 grader），官方說 4.0 的分數重判後都在原本的 95% 範圍內（https://www.tbench.ai/news/terminal-bench-4-1 ）。
讀者會弄錯什麼：照圖挑設定的人，會漏掉花 1.1k 美元就有 60.9% 的那一個，它比 Opus 5.5 便宜四倍多、只低 3.9 分。
建議改成：不重畫的話，圖說改成「Terminal-Bench 4.0 榜 2026-11-03 的資料，之後又有新的 model 進到 frontier；花費是跑完全部題目的總花費。」要重畫就照今天的榜換點。
把握：中（事實高；要不要為了有標日期的示範圖改，由改的人決定）

## 過頭｜#i3 ¶10（同一個說法還出現在：題庫 k13.4、k13b）
頁面寫：上線時看 p95（最慢的那 5% 要等多久）
來源說：p95 是 95% 的 run 在這個時間內做完，所以最慢的那 5% 都等得比它久，久多少 p95 看不出來。站內 Building Evals 的表寫「95% 的 run 在這個時間內做完」，是對的。
為什麼不是我看錯：這是 percentile 的定義。latency 常有長尾，最慢 5% 的實際等待可以是 p95 的好幾倍。
讀者會弄錯什麼：把 p95 = 30 秒讀成「最慢的使用者大約等 30 秒」，拿它當上限去訂 timeout 或對使用者的承諾。
建議改成：上線時看 p95（95% 的 trial 在這個時間內做完，最慢的 5% 比它更久）
把握：高

## 過頭｜#i1 ¶6
頁面寫：有些榜讓交分數的團隊自己定上限（第 6 章），所以上限不同的兩個分數不能直接比。
來源說：第 6 章唯一的例子是 SWE-Bench Pro（V1）的榜，兩種上限（花費有上限加 50 個 turn、花費不限加 250 個 turn）寫在 Scale 榜頁的圖例裡，是榜上標明的兩種跑法，沒有說是交分數的團隊定的。　https://labs.scale.com/leaderboard/swe_bench_pro_public 、https://epoch.ai/benchmarks/swe-bench-pro/review
為什麼不是我看錯：在全頁找「上限」「團隊自己」「交分數」，第 6 章沒有別的例子。讓團隊自己跑、自己交結果的榜確實有（SWE-bench 的 experiments repo），但第 6 章沒講到它。
讀者會弄錯什麼：以為只有自由投稿的榜才要查上限，看到榜方自己跑的榜就直接比，正好漏掉第 6 章那個例子。
建議改成：有些榜混著不同上限跑出來的分數（第 6 章），上限不同的兩個分數不能直接比。
把握：中

## 過頭｜#i2 圖1 內容（只在 aria-label）
頁面寫：checkpoint（也是查環境狀態：任務中途設的檢查點，達成幾個給幾分）
來源說：TheAgentCompany 每個 checkpoint 的配分不同，而且部分分數是 0.5 × 得分比例 + 0.5 × 是否全過，沒全過最多拿不到一半。　https://arxiv.org/html/2412.14161 第 4.1 節
為什麼不是我看錯：本頁〈查閱〉的 TheAgentCompany 註說公式在 Building Evals〈長任務給部分分數〉，和這裡的「幾個給幾分」不同。
讀者會弄錯什麼：聽圖的讀者看到部分分數 40%，會以為平均做完四成的檢查點。論文裡最好的 model 是 39.3%，其中 30.3% 的題全過，沒全過的題只貢獻約 9 分。
建議改成：任務中途設的檢查點，依達成的部分給部分分數
把握：中（影響小）

## 重開過的來源
- https://arcprize.org/blog/astra ：max 62.7%（Standard）、98.6%（Provider Adapter）；high 99.9%；兩種 harness 的定義
- https://www.tbench.ai/news/terminal-bench-2-1 ：修 28/89 題；14 組前後對照，−0.9 到 +12.1；Opus 4.6 配 Terminus 2 是 62.9→63.8
- https://www.tbench.ai/news/terminal-bench-4-1 ：2026-11-09 發布，改 grader；4.0 的分數重判後都在原本的 95% CI 內
- https://snorkel.ai/leaderboard/terminal-bench-4-0/ ：44 筆，有 Agent、Cost 欄；第 3 名 Kimi K3.1 Pro 60.9%，第 5 名 GPT-6.1 Sol 58.2%
- https://anthropic.com/engineering/demystifying-evals-for-ai-agents ：CORE-Bench 42%→95%；pass@k 與 pass^k 的用途；每次 trial 從乾淨環境開始
- https://www.anthropic.com/engineering/infrastructure-noise ：最多最少差 6 分、居中略低於 2 分、CI 1–2 分、3 分門檻
- https://labs.scale.com/blog/swe-bench-pro-v2 ：第 4 節三種 harness × 三個開放權重 model；30 秒上限；依帳單選
- https://labs.scale.com/leaderboard/swe_bench_pro_public ：圖例寫兩種上限（50 turn、250 turn）
- https://epoch.ai/benchmarks/swe-bench-pro/review ：榜混著兩種上限
- https://arxiv.org/html/2608.26218 ：169 題 43→72（20,480 token）、102→101（262,144 token）；差距含對照組先停掉的部分
- https://arxiv.org/html/2406.12045 ：reward 比整個資料庫；pass^k 的定義與 unbiased estimate；gpt-4o retail 61.2%、pass^8 <25%
- https://arxiv.org/html/2602.16666v3 ：15 model、24 個月、K=5、12 metric；C_out = (2p̂−1)²
- https://arxiv.org/html/2407.01502 ：Table A1，Warming 93.2%／$2.45，LATS 88.0%／$134.50；Warming 的 temperature 0→0.5
- https://arxiv.org/html/2307.13854 ：WebArena 資訊題比文字答案，其他題用程式查狀態
- https://arxiv.org/html/2412.14161 ：checkpoint 有配分；部分分數的公式
- https://arxiv.org/html/2311.12983 ：GAIA 466 題
- https://github.com/SWE-bench/SWE-bench ：Verified 是工程師確認可解的 500 題
- https://platform.claude.com/docs/en/build-with-claude/prompt-caching.md ：cache write 1.25×、2×；cache read 0.1×（部分 model 更低）
- https://platform.openai.com/docs/guides/prompt-caching ：GPT-5.6 起 cache write 1.25×（30 分鐘）、2.5×（12 小時）；較舊的 model 不收
