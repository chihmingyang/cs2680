# l07-3 查證結果：#i7、#i10（與導讀）不是 OK 的

## 錯｜#i7 ¶7（同一個說法還出現在：題庫 k32.23，docs/l07.html 第 5278 行；guide/V7_DECISIONS.md 第 243–251 行也記成「判法沒寫明」）
頁面寫：終點是圖說那份 2026-09 的整理判定 saturated 的時間（它的判法沒有寫明），和上一張圖的「追上人類基準線」不是同一個時間點，通常晚一些
來源說：那張投影片自己寫了判法，在圖下的註："Saturated = frontier reached the human baseline or top models stopped separating."　https://cs2680.com/slides/7_agent_design_4.pdf 第 33 頁（slides/l07-notes.md 的 Page 33 也抄了這句）
為什麼不是我看錯：把 PDF 第 33 頁轉成圖看過，也量了長條：GLUE 約 1.2 年（14 個月）、ARC-AGI-2 約 0.9 年（11 個月），和追上基準線是同一個時間。比較晚的只有 MMLU（4.0 年對 39 個月）和 GPQA Diamond（2.0 年對 10 個月）。
讀者會弄錯什麼：以為終點是來路不明的判斷，也以為每一條都比追上基準線晚。四個有基準線可以對的，有兩個就是同一個時間。
建議改成：終點是圖說那份 2026-09 的整理判定 saturated 的時間，判法是追上人類基準線，或頂尖的 model 已經分不開。GLUE 和 ARC-AGI-2 的終點就是上一張圖追上基準線的時間；MMLU 晚一些，GPQA Diamond 差最多，追上基準線不到一年，橫條畫了約兩年。
把握：高

## 錯｜#i7 表2 列6、#i7 ¶21、#i7 圖5 內容與圖上的字「兩個月前 20.6」（docs/l07.html 第 2341、2344、2395、2411 行）
頁面寫：2026-09 推出後兩個月，整題做對才算的分數從 20.6% 漲到 44.33%……／最高分兩個月漲了一倍多
來源說：OSWorld 2.0 是 2026-06-26 推出的，論文 v1 是 06-28，裡面就有 20.6% 和 54.8%。44.33% 出自 2026-10-29 更新的榜。中間是四個月。　https://os-world.github.io 、https://arxiv.org/abs/2606.29537 、https://snorkel.ai/leaderboard/os-world-2-0/
為什麼不是我看錯：專案網站、GitHub（xlang-ai/OSWorld-V2）、arXiv 三處日期一致；這一頁自己的時間軸（圖3）也把 OSWorld 2.0 畫在 2026 年中。四個分數本身都對。
讀者會弄錯什麼：這一列是靠「漲得多快」判還沒 saturated 的，速度被說成兩倍。結論不變（四個月翻倍還是很快），但數字是錯的。
建議改成：（表）2026-06 推出，到 10 月底四個月，整題做對才算的分數從 20.6% 漲到 44.33%，有部分給分的算法從 54.8% 漲到 77.67%；（¶21）最高分四個月漲了一倍多；（圖）四個月前 20.6
把握：高

## 錯｜#i7 表3 列1 ‹這個分數的答案›（同一個說法還出現在：題庫 k37f 的題幹與解答（考點 k37.1），docs/l07.html 第 9744、9760 行）
頁面寫：改 repo；一句 issue 進來，中間沒有使用者
來源說：SWE-Bench Pro 每題給的是人工補過的規格：重寫過的問題描述、一份 requirements 清單（對著測試寫的），需要時再加 interface（類別與函式的名稱、簽名）。　https://arxiv.org/html/2509.16941 §3.2（v2，2025-11-14）、https://labs.scale.com/leaderboard/swe_bench_pro_public_v2
為什麼不是我看錯：論文把這一步當成它和 SWE-bench 的差別，摘要也寫每題都補了足夠的 context。V2 只刪題、修題，沒有拿掉這幾欄。
讀者會弄錯什麼：以為 99.4% 是「丟一句 issue 就修好」的成績。實際的輸入詳細得多，自己 repo 裡一句話的 issue 不能套這個分數。
建議改成：改 repo；一份人工補過的規格進來（問題描述、需求清單、介面），中間沒有使用者
把握：高

## 錯｜#i10 註 n-webarena ¶1、圖1 內容（圖上的字「click · type · stop」）
頁面寫：動作只有三種：click 某個節點、type 一段文字、stop 並回答
來源說：論文 Figure 4 列了十多種：noop、click、hover、type、press、scroll，切換、開、關分頁，上一頁、下一頁，goto 網址；prompt 裡再加 stop。　https://arxiv.org/html/2307.13854 （v4，2024-04-16）
為什麼不是我看錯：附錄 A.9 給 agent 的 prompt 也列了 scroll、goto、go_back、切分頁。「click、type、stop」是課程投影片第 15 頁的簡化。
讀者會弄錯什麼：以為 WebArena 的 agent 不能捲動、不能直接開網址、不能開分頁，讀 action space 時低估了它。
建議改成：常用的動作是 click 某個節點、type 一段文字、stop 並回答，另外還能捲動、切換分頁、直接開網址等；（圖）click · type · … · stop
把握：高

## 錯｜#i10 註 n-tb ¶1（同一個說法還在：#i10 註 n-tb code1 內容的 instruction.md 那一行）
頁面寫：代表題目：在線上的 KV service 部署新協定，過程中不能掉連線、延遲要維持
來源說：真的那一題叫 kv-live-surgery，要 agent 在有流量時把一個故意寫慢的 KV server 加快到原來的 5 倍以上，不能斷線、不能壞資料；做完把 VERSION 的回應換成 v2，當作開始測速的訊號。沒有換協定。　https://raw.githubusercontent.com/harbor-framework/terminal-bench/v4.0.0/tasks/kv-live-surgery/instruction.md
為什麼不是我看錯：3.0.0 和 4.1.0 的題目清單整份看過，名字和 KV service 有關的只有這一題；3.0.0、4.0.0、4.1.0 的說明都打開看過。「deploy a new protocol」是課程投影片第 20 頁的說法。2.0 的 89 題裡有 kv-store-grpc，那是從頭寫一個 server，不是動線上的服務。
讀者會弄錯什麼：記成一題部署題；它其實是效能題，而且 grader 要量加速幾倍。
建議改成：代表題目：把一個正在接流量的 KV service 加快到 5 倍以上，過程中不能掉連線、不能壞資料。code1 的那一行跟著改：給 agent 的任務說明：把線上的 KV service 加快到 5 倍以上，不能掉連線、不能壞資料
把握：中高（投影片可能指別的內部題目，但公開的題組裡沒有）

## 錯｜#i10 註 n-tb code1 內容（最後三行指令與目錄）
頁面寫：docker run tb-kv agent …… # agent 在 container 裡打 shell 指令，最長 8 小時；docker exec tb-kv bash tests/test.sh # 跑完對狀態驗收
來源說：從 3.0 起，測試不在 agent 的 container 裡跑：trial 結束後把產出（artifact）取出來，送進另一個 verifier container 判分，為的是擋掉作弊。8 小時是 4.0 才有的規則，所以這段把 2.x 的判分方式和 4.0 的時限拼在一起。這一題的 task.toml 也寫 environment_mode = "separate"。　https://www.tbench.ai/news/terminal-bench-3-0 、https://raw.githubusercontent.com/harbor-framework/terminal-bench/main/tasks/kv-live-surgery/task.toml
為什麼不是我看錯：3.0 公告直接寫「We separate the agent container and verifier container」；2.0 論文的 Figure 2 才是把測試複製進同一個 container。另外目錄少了 task.toml，Dockerfile 在 environment/ 底下；照抄指令也跑不動，docker run 沒有 --name，後面的 docker exec tb-kv 找不到 container。
讀者會弄錯什麼：以為現在的 Terminal-Bench 就在 agent 動過的 container 裡判分，和第 6 章「grader 要放在 agent 碰不到的地方」互相矛盾，還可能照著蓋自己的 grader。
建議改成：
├── instruction.md
├── task.toml             # 時限、CPU、記憶體、哪些檔案要交給 verifier
├── environment/Dockerfile
├── solution/solve.sh
└── tests/test.sh
（指令三行改成）1. 用 environment/ 建出 container，agent 在裡面打 shell 指令，最長 8 小時　2. 結束後把產出的檔案取出來　3. 在另一個乾淨的 verifier container 跑 tests/test.sh → PASS
把握：高（拼版本這件事）；中（要不要改目錄）

## 過頭｜#i7 圖3 內容與圖上的字、#i7 ¶8（同一個說法還出現在：題庫 k32.4 與它的解答，docs/l07.html 第 2164、2259、2278、5259、9320、9329 行）
頁面寫：已經 saturated 的，越晚推出大致越短／大致也是越晚推出越短
來源說：重算：照圖上 14 條的長度（年）依推出順序是 1.6、1.2、1.7、5.1、4.0、3.5、2.9、0.7、2.5、2.0、2.3、1.8、1.8、0.9。推出順序和長度的 Spearman 相關是 −0.11，幾乎沒有關係；只看 2019 年底以後的 11 條才是 −0.8。　https://cs2680.com/slides/7_agent_design_4.pdf 第 33 頁
為什麼不是我看錯：最早的三條（SQuAD、GLUE、SuperGLUE）都不到兩年，比後面的 ARC-AGI-1、MMLU、MATH、HumanEval 都短，圖上一眼看得到。¶8 只有四個點，它自己也說 MMLU 是例外。
讀者會弄錯什麼：以為早年的 benchmark 都撐很久，這幾年才變快。其實 2016–2019 年的也是一兩年就用完。
建議改成：（圖）2019 年底以後推出的，越晚大致越短；更早的三個也都不到兩年。（¶8 第一句）前面六張折線圖量的是推出後多久追上人類基準線：2023 年以後推出、已經被追上的兩個，都不到一年……
把握：高

## 過期｜#i7 圖5 內容與圖上的字、表2 列4、列5、列7（題庫 k35.5、k35.6、k35.7、k35.10 與第 9691 行有同樣的分數；#i7 圖2 的 62.7 標了 2026-09，可以不動）
頁面寫：ARC-AGI-3 用 Standard harness 62.7；FrontierCode 1.1 Main 52，擋掉正解的題要佔 48% 才到頂；Remote Labor Index 15.8，要佔 84% 才到頂（都歸在「還沒 saturated，離天花板還遠」）
來源說：2026-12-25 查到的最高分：
- ARC-AGI-3 Standard 86.6（Claude Opus 5.6，12-21），Provider Adapter 100.0。　https://arcprize.org/leaderboard
- Remote Labor Index 52.92（Opus 5.6）→ 要佔 47% 才到頂。　https://labs.scale.com/leaderboard/rli
- FrontierCode 1.1 Main 64.0（Fable 5.2），AA 已標 Legacy → 要佔 36%。Cognition 2026-10-27 起改用 2.0（132 題），最高 57.6。　https://artificialanalysis.ai/evaluations/frontiercode 、https://cognition.com/frontiercode
- Terminal-Bench 4.0 沒變，但榜已由 4.1 接手，最高 71.2。　https://www.tbench.ai/leaderboard/terminal-bench/4.1
- 沒變的：SWE-Bench Pro V2 公開題 99.4、OSWorld 2.0 榜上 44.33。
為什麼不是我看錯：四個榜今天都打開過，日期在榜上。頁面寫了 2026-11、也寫「引用前請重查」，所以照字面不算錯。
讀者會弄錯什麼：ARC-AGI-3 Standard 已經不是「離天花板還遠」；Remote Labor Index 從 15.8 到 52.9，「還早得很」的印象也不對了。
建議改成：整張圖和表重查一次，標題改 2026-12：ARC-AGI-3 Standard 86.6、Provider Adapter 100；FrontierCode 1.1 Main 64.0（要佔 36%）或換成 2.0 的 57.6（要佔 42%）；Remote Labor Index 52.9（要佔 47%）；Terminal-Bench 換成 4.1 的 71.2。不重查的話，至少在圖說加一句：到 2026-12-25，ARC-AGI-3 Standard 已到 86.6、Remote Labor Index 已到 52.9
把握：高

## 過頭｜#i7 表2 列3、#i7 圖5 內容「天花板約 83」（同一個說法還出現在：題庫 k35.9，docs/l07.html 第 5486 行；¶2 和表1 列2 的通則也照這個算法）
頁面寫：它們會擋掉正確的解法，佔 17%（11 ÷ 66），所以天花板大約在 83%
來源說：那 11 題只會擋掉一部分正確的寫法，不是每個正確的答案都判錯。4.1 修了 verifier，把存下來的 11,550 次 trial 重新判分：由錯變對 89 次、由對變錯 45 次，合起來約 1.16%，每個 agent 的分數都還在原本的 95% 範圍裡。　https://www.tbench.ai/news/terminal-bench-4-1
為什麼不是我看錯：11 題如果都一定判錯，修好以後 frontier model 應該漲十幾分；實際幾乎沒動。
讀者會弄錯什麼：把 83 當成到得了的最高分。它其實是天花板最低可能在哪裡。
建議改成：……佔 17%（11 ÷ 66）。這種題不是每個正確的解法都擋，所以天花板最低也有 83%（本文換算）。圖上的字改成「審出 17%，天花板至少約 83」
把握：中

## 過頭｜#i7 表2 列4（#i7 圖2、圖5 也把這個分數和別的榜畫在同一把尺上）
頁面寫：算不算 saturated，依 harness 而定。Provider Adapter harness 開 high effort 反而比 max 高（99.9%），ARC Prize 沒有解釋為什麼
來源說：ARC-AGI-3 的分數不是「過了幾 % 的關」，是每一關用的動作數和人類比的效率（比值再平方）；100 是和表現較好的人一樣省。Epoch 2026-10-30 判它 Flawed，理由包括 Standard harness 壓低 model 的表現、改版沒有換版本號。　https://arcprize.org/arc-agi/3 、https://epoch.ai/benchmarks/arc-agi-3/review
為什麼不是我看錯：同一張表的 SWE-bench Verified、Terminal-Bench、Remote Labor Index 三列都寫了 Epoch 的判定，只有這一列漏了。
讀者會弄錯什麼：把 62.7% 讀成「過了六成的關」，也不知道這個 benchmark 有人審過、判了 Flawed。
建議改成：分數是動作效率：每一關用的動作和人類比，不是過關的比例。算不算 saturated，依 harness 而定；Epoch 2026-10-30 判 Flawed，理由之一就是 Standard harness 壓低了分數。Provider Adapter harness 開 high effort 反而比 max 高（99.9%），ARC Prize 沒有解釋為什麼
把握：中高

## 過頭｜#i7 表3 列4 ‹這個分數的答案›（題庫 docs/l07.html 第 5655 行同一段）
頁面寫：每題只跑一次，Scale 的 V2 文章沒報 confidence interval
來源說：文章沒有，但同一家的榜上這一筆寫 99.4 ±0.4，名次也照區間排；沒寫怎麼算的。　https://labs.scale.com/leaderboard/swe_bench_pro_public_v2
為什麼不是我看錯：±0.4 在榜上那一列。重算過：Wald 是 ±0.61，Wilson 是 98.4–99.8，都對不上 ±0.4，所以頁面自己算 Wilson 還是有用。
讀者會弄錯什麼：以為官方沒給任何誤差範圍。
建議改成：每題只跑一次；Scale 的榜標 ±0.4，沒寫怎麼算
把握：中

## 過頭｜#i10 註 n-a11y ¶2（最後一句與「好處是 token 少」）
頁面寫：好處是 token 少、不用看圖……OSWorld 改用截圖，就是為了這些樹上看不到的東西
來源說：OSWorld 用截圖，理由是要和人看到的一樣；它也提供 accessibility tree，四種輸入設定都測過。論文說這棵樹不是每個軟體都支援得好，而且只留葉節點也可能有幾萬個 token。　https://arxiv.org/html/2404.07972 §2.3、§4、§5.2（v2，2024-05-30）
為什麼不是我看錯：全文找過，沒有把「canvas 看不到」當成用截圖的理由。WebArena 說的「比較精簡」是和整份 DOM 比，不是和截圖比。
讀者會弄錯什麼：以為 OSWorld 只有截圖、accessibility tree 一定省 token；做桌面 agent 時會選錯。
建議改成：好處是比整份 HTML 省 token、不用看圖；……。OSWorld 以截圖為主，和人看到的一樣；它也提供 accessibility tree，但不是每個軟體都支援得好，整個桌面的樹也可能長到幾萬個 token
把握：中高

## 過期｜#i10 註 n-tb ¶3、圖2 內容
頁面寫：表裡的 Terminal-Bench 從 2.0 起改過三次版，題數也變了／Terminal-Bench 的四個版本
來源說：2026-11-03 發布 4.1.0（公告 11-09）：66 題不變，沒有增刪，只修 verifier，並把舊的 trial 重新判分。官網現在列的是 4.1。　https://www.tbench.ai/news/terminal-bench-4-1 、https://github.com/harbor-framework/terminal-bench/releases
為什麼不是我看錯：GitHub 的 release 和公告日期都看過；4.1.0 的題目清單和 4.0 一樣是 66 題。
讀者會弄錯什麼：拿 4.0 的分數和官網現在的分數直接比，不知道 grader 換過。
建議改成：表裡的 Terminal-Bench 從 2.0 起改過四次版：前三次題目有變，畫在下圖；2026-11 的 4.1 題目不變（66 題），只修判分：
把握：高

## 過期｜#i10 註 n-bfcl ¶2、註 n-ast ¶2（最後一句）
頁面寫：判分的方式有三種……執行檢查則真的叫一次，比對傳回的結果／BFCL 一部分題目用 AST 檢查，一部分用執行檢查
來源說：單輪的執行類題目（rest、exec_simple、exec_parallel、exec_multiple 等）2025-04-09 就停用了，在 V4（2025-07）之前。現在單輪只用 AST；多輪會在模擬的後端真的執行，再比狀態和執行結果。　https://github.com/ShishirPatil/gorilla/blob/main/berkeley-function-call-leaderboard/CHANGELOG.md （#943、#1019）
為什麼不是我看錯：Epoch 審 v4 時列的類別是 non-live AST、live AST、irrelevance、multi-turn、agentic，沒有執行類。論文和早期的 blog 還寫著三種。
讀者會弄錯什麼：以為現在榜上的單輪題，等價的寫法有執行檢查可以救；其實都只比標準答案列出的寫法。
建議改成：（n-bfcl ¶2）判分的方式有兩種。單輪的題目用 AST 檢查：……。早期另有一批單輪題是真的執行、比對傳回的結果，2025-04 停用了。第二種用在多輪的題目：……（n-ast ¶2 最後一句）BFCL 早期兩種都用；現在單輪只剩 AST 檢查，多輪才真的執行，比對後端的狀態和執行結果。
把握：高

## 別章也受影響（不在這份工作單內，只提醒）
- #i5 ¶13「agent 在 sandbox 裡動過的其他東西都不算數」：Scale V2 的榜說，寫進 patch 的 conftest.py、go.mod replace、Makefile，verifier 還是會執行到（l07-2.md 有列這一段）。
- #i6 ¶18 的 FrontierCode 52%：同上，1.1 現在最高 64.0，2.0 最高 57.6。52% 是平均分數，不是通過率。
- #i6 ¶19 的 24 個、12 個、「有五個判 Flawed」：l07-2.md 已列，這裡另外確認 ARC-AGI-3 是第六個。

## 重開過的來源
https://cs2680.com/slides/7_agent_design_4.pdf ：第 7、12、15、20、32、33 頁轉成圖看過；第 32 頁六格的數字和圖2 全對，第 33 頁有 saturated 的判法
https://arxiv.org/abs/2009.03300 ：v3；89.8 是專家估計
https://arxiv.org/abs/2406.04127 ：v3（2025-01-10）；6.49%
https://arxiv.org/abs/2501.14249 ：v12（2026-10-19）；沒有人類基準線，專家不同意率 15.4%，生化醫約 18%（舊版沒有這兩個數字）
https://arxiv.org/abs/2505.11831 ：v2；ARC-AGI-2 的人類數字是 62／66／75
https://arcprize.org/blog/announcing-arc-agi-2-and-arc-prize-2025 ：一般人平均 60%，頁面的 60 出自這裡
https://arcprize.org/leaderboard ：Standard 86.6、Provider Adapter 100.0
https://epoch.ai/benchmarks/arc-agi-3/review ：2026-10-30，Flawed
https://arxiv.org/abs/2606.29537 ：v1 2026-06-28、v2 07-13；20.6／54.8，平均 318 次 tool call（是平均，不是每題都 300 步以上）
https://snorkel.ai/leaderboard/os-world-2-0/ ：44.33／77.67，沒有變
https://arxiv.org/abs/2509.16941 ：v2（2025-11-14）；GPT-5 23.3%，每題有人工補的規格
https://labs.scale.com/leaderboard/swe_bench_pro_public_v2 ：99.4 ±0.4、Claude Code、xhigh、250 turns
https://labs.scale.com/leaderboard/rli ：52.92
https://cognition.com/frontiercode ：2.0，最高 57.6
https://artificialanalysis.ai/evaluations/frontiercode ：1.1 Main 64.0，標 Legacy
https://openai.com ：2024-08、2026-02-23、2026-07-08 三篇都打得開；500 題、138 題的 59.4%、約 30% 都對
https://www.tbench.ai/news/terminal-bench-2-1 、-3-0 、-4-0 、-4-1 ：題數、刪修、8 小時都對；4.1 重新判分只動約 1.16%
https://arxiv.org/abs/2601.11868 ：v1；2.0 是 89 題，測試複製進 agent 的 container
https://arxiv.org/abs/2311.12983 ：v1；466 題、三級的定義都對
https://arxiv.org/abs/2307.13854 ：v4；動作有十多種
https://arxiv.org/abs/2404.07972 ：v2；369 題，截圖與 accessibility tree 都提供
https://arxiv.org/abs/2310.06770 ：v3；套 patch、跑測試
https://arxiv.org/abs/2406.12045 ：v1；r = r_action × r_output，basic economy 不能改
https://arxiv.org/abs/2412.14161 ：v3（2025-09-10）；175 題，最好 30.3%
https://github.com/ShishirPatil/gorilla ：CHANGELOG；單輪執行類 2025-04-09 停用
https://epoch.ai/benchmarks/berkeley-function-calling-leaderboard/review ：50 題有 24 題有缺陷
