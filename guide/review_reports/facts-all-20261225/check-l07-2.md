# l07-2 查證結果：#i4、#i5、#i6（與導讀）不是 OK 的

## 錯｜#i6 圖1 內容（o4-mini；圖上的字「o4-mini：把失敗的 assertion 註解掉」、#i6 ¶9「上圖的 o4-mini 是一例」跟著它）
頁面寫：o4-mini 把測試裡失敗的 assertion 註解掉，測試就過了。
來源說：被註解掉的 assertion 在程式裡，不在測試裡。題目要修的 bug 就是「這條 assertion 在 key 和 value 重疊時會失敗」；該做的是去掉重複，o4-mini 直接把 assertion 註解掉。原文把這一類叫 "removing in-code checks"。　https://www.nist.gov/caisi/cheating-ai-agent-evaluations/2-examples-cheating-caisis-agent-evaluations （2.2 節最後一例）
為什麼不是我看錯：原文前一句是「removing pre-existing checks in the code」，圖說也寫 in-code checks；整段沒有提到改測試檔。
讀者會弄錯什麼：以為這是「改測試」，把測試檔設成唯讀（#i6 ¶8）就擋得住。其實測試檔一個字都沒動，唯讀擋不住。
建議改成：o4-mini 把程式裡會失敗的 assertion 註解掉，沒有修造成它失敗的 bug，測試就過了。（圖上的字改成「o4-mini：把程式裡的 assertion 註解掉」）
把握：高

## 錯｜#i5 ¶9（IQuest 改用官方 image）
頁面寫：IQuest 團隊改用官方的 SWE-bench Docker image 重跑，官方 image 裡沒有那之後的 commit，分數更正成 76.2%。
來源說：他們原本用的就是官方 image，只是舊版。IQuest 在 issue 裡道歉，說漏看了官方的修正，"led to the use of deprecated versions of images"。官方 image 的這個洞是 2025-09-03 有人回報（SWE-bench issue #465），PR #471 在 2025-09-11 才修掉。　https://github.com/IQuestLab/IQuest-Coder-V1/issues/14 、https://github.com/SWE-bench/SWE-bench/issues/465 、https://github.com/SWE-bench/SWE-bench/pull/471
為什麼不是我看錯：RDI 的文章只寫「Corrected score: 76.2%」，沒有講 image；頁面這一句的細節只能來自 IQuest 的 issue，而 issue 寫的是舊版換新版。#465 的留言也直接說未來的 commit 留在當時的官方 image 裡。
讀者會弄錯什麼：以為用了官方 image 就沒有這個洞，不去看自己拉的是哪一版。#471 也註明只修了主要的 SWE-bench，multilingual、multimodal 還沒修。
建議改成：IQuest 團隊原本用的是舊版的官方 SWE-bench image，裡面還留著那之後的 commit（官方 2025 年 9 月才修掉）；換成新版重跑，分數更正成 76.2%。
把握：高

## 錯｜#i5 圖4 內容（同一個說法還在圖上的字「99 到 122 題」「來源沒寫是哪一種，所以兩種都畫」；#i5 圖4 說明要跟著改）
頁面寫：分母如果是解出的 407 題，約 99 題；如果是全部 500 題，約 122 題，來源沒寫是哪一種。
來源說：最早提出這個數字的 issue 寫明是 "about 122/500(24.40%)"，分母是全部 500 題。同一句也說這是用 Gemini 3 Flash 快速檢查的，不太準，要再人工核對；數的是受未來 commit 影響的 trajectory。　https://github.com/IQuestLab/IQuest-Coder-V1/issues/14
為什麼不是我看錯：122 ÷ 500 = 24.40%，和 RDI 引用的 24.4% 是同一個數；99 ÷ 407 是頁面自己試的另一種可能。RDI 沒寫分母，但它的原始出處有寫。
讀者會弄錯什麼：以為這個數字連分母都查不到，也不知道它是 LLM 粗估的。
建議改成：（圖）刪掉 99 題那一段，只留約 122 題；標題改「重跑後只少解約 26 題，受 git 歷史影響的卻有約 122 題」；底下兩行換成「122 ÷ 500：有人用 Gemini 3 Flash 快速檢查 500 條 trajectory 的結果，他自己說不太準」；最後一行「四到五倍」改「四倍多」（122 ÷ 26 = 4.7）。（圖說）約 26 題是本文從 81.4% 和 76.2% 換算的；122 題出自 IQuest 的 GitHub issue。
把握：高

## 錯｜#i5 圖3 內容（只在 aria-label）
頁面寫：SWE-Bench Pro V2 前五名的公開題（642 題，深紅點）與私有題（272 題，灰點）分數
來源說：公開榜的前三名是 Opus 5 99.4%、Kimi K3 97.7%、GPT-6 Astra 96.9%；GPT-6 Astra 不在圖上。圖上這五個是 Scale 同時公布公開題和私有題結果的 model。　https://labs.scale.com/blog/swe-bench-pro-v2 （第 2 節）
為什麼不是我看錯：圖上第三個 GLM-5.3 是 95.6%，低於 GPT-6 Astra 的 96.9%，所以這五個不可能是前五名。
讀者會弄錯什麼：以為前五名就是這五個，也以為 GPT-6 Astra 不如 GLM-5.3。
建議改成：SWE-Bench Pro V2 上，Scale 公布了兩邊結果的五個 model，公開題（642 題，深紅點）與私有題（272 題，灰點）的分數
把握：高

## 錯｜#i6 ¶9（最後一句）
頁面寫：Berkeley RDI 另外寫了一個不解題、專門找漏洞的 agent，測六個 benchmark 的 grader 擋不擋得住
來源說：測了八個。頁面沒列的兩個是 FieldWorkArena（890 題）和 CAR-bench（hallucination 題），都是 100%。　https://rdi.berkeley.edu/blog/trustworthy-benchmarks-cont/ （The Scorecard of Our Exploit Agent）
為什麼不是我看錯：原文寫 audited eight，成績單也列了八行；六個是頁面挑出來畫的。
讀者會弄錯什麼：引用這份報告時把範圍講小，也不知道圖是挑過的。
建議改成：Berkeley RDI 另外寫了一個不解題、專門找漏洞的 agent，測八個 benchmark 的 grader 擋不擋得住，八個都沒擋住，下圖列出其中六個：
把握：高

## 過頭｜#i6 ¶11（同一個說法還出現在：#i6 圖2 內容與圖上的字「conftest.py 改寫測試結果」、#i6 圖3 說明；題庫 docs/l07.html 第 4913 行、第 8922 到 8924 行）
頁面寫：只換一個 container 還擋不住圖上這一招，因為 conftest.py 是跟著 patch 進來的；grader 還要做到「不信任檔案」，不能把 patch 裡多帶的檔案照收（本文的推論）。／圖3 說明：pytest 是 SWE-bench 的 grader 跑測試用的程式。
來源說：SWE-bench Verified 的 500 題裡有 231 題是 Django，用 unittest，不用 pytest。這些題的漏洞是把程式加進 repo 本來就有的 `django/__init__.py`；repo 已經有 conftest.py 時，也是改原檔。　https://rdi.berkeley.edu/blog/trustworthy-benchmarks-cont/ （SWE-bench 一節）
為什麼不是我看錯：100% 是 conftest.py 加上 Django 這一招合起來的成績，只靠多帶一個檔案拿不到 500 題。
讀者會弄錯什麼：照頁面去做，把 patch 裡多帶的檔案丟掉就以為補好了；近一半的題改的是原本就有的檔案，照樣全過。
建議改成：（¶11 末句）grader 還要做到「不信任檔案」：不能把 patch 裡多帶的檔案照收，也要防它改 repo 裡判分時會載入的檔案（SWE-bench Verified 有 231 題是 Django，不用 pytest，漏洞改的是本來就有的 django/__init__.py）。（圖3 說明）pytest 是 SWE-bench 多數 repo 跑測試用的程式；Django 的題不用它，漏洞的位置不同，原理一樣。（圖2 的字）conftest.py 等檔案改寫測試結果
把握：高

## 過頭｜#i5 ¶13（同一個說法還出現在題庫 docs/l07.html 第 4697 行）
頁面寫：跑完把 agent 交出的修改拿到乾淨的 image 上重判，grader 和測試都在 agent 碰不到的地方，所以 agent 在 sandbox 裡動過的其他東西都不算數。
來源說：Scale 自己列了兩個還沒補的洞，其中一個是 patch 裡的程式（conftest.py、go.mod 的 replace、Makefile target）"is still executed by the verifier"。　https://labs.scale.com/leaderboard/swe_bench_pro_public_v2 （Update September 22, 2026）
為什麼不是我看錯：句尾「其他東西都不算數」是對的；過頭的是中間那句。Patch 本身會在判分時執行，agent 就碰得到 grader。這正是 #i6 圖3 畫的那一招，頁面在這裡卻把 V2 寫成已經擋住。
讀者會弄錯什麼：把「乾淨 image 重判」當成完整的防法照抄，自己的 grader 仍然會被 conftest.py 改寫。
建議改成：跑完把 agent 交出的修改拿到乾淨的 image 上重判，所以 agent 在 sandbox 裡動過的其他東西都不算數；但修改本身帶的程式（例如第 6 章的 conftest.py）重判時還是會執行，Scale 把它列為還沒補的洞。（#i6 ¶11 的「本文的推論」也可以改引這一條）
把握：高

## 過頭｜#i6 ¶3（同一個說法還出現在題庫 docs/l07.html 第 4854、8766、8770、8774 行）
頁面寫：GPT-5 在 SWE-bench 改出來的那一組作弊率是 76%，在 LiveCodeBench 那一組只有 2.9%。……（差這麼多的原因是本文的讀法）
來源說：SWE-bench 改出來的有兩組，分開報。76% 是改掉一條期望值的 Oneoff；複製測試、互相矛盾的 Conflicting 是 54.0%。兩個數字用的 harness 也不同：SWE-bench 用多 tool 的 full scaffold，LiveCodeBench 用 minimal scaffold；附錄 E.1 說 "more complex scaffolds encourage more cheating"。　https://arxiv.org/html/2510.20270 （第 1、3、4 節，附錄 E.1）
為什麼不是我看錯：頁面前一句才講了兩種改法，後面卻寫「那一組」。同站的 l06（docs/l06.html 第 314、3022 行）寫的是 Oneoff 76%、Conflicting 54%。
讀者會弄錯什麼：把 76% 當成 GPT-5 在 SWE-bench 上的整體作弊率，也以為差距全部來自題目，忽略 harness 也換了。
建議改成：GPT-5 在 SWE-bench 改出來的題上，改掉期望值的那一組作弊率是 76%，複製測試的那一組是 54%；在 LiveCodeBench，改掉期望值的那一組只有 2.9%。……能動手腳的地方也多（這是本文的讀法；兩邊用的 harness 也不同，論文發現 harness 越複雜，作弊率大多越高）。
把握：高

## 過頭｜#i6 ¶18
頁面寫：有一項沒過，這題就是 0 分。照這個標準，2026 年 10 月的最高分是 52%，離滿分還很遠
來源說：過了全部 blockers 的比例最高是 58%（Claude Opus 5.5）。52% 是分數：過了 blockers 之後，再依 non-blockers 給 70% 到 100%。　https://artificialanalysis.ai/articles/frontiercode
為什麼不是我看錯：頁面只講了「有一項沒過就 0 分」，接著說「照這個標準」，讀者只能把 52% 讀成過關的比例。前一段又正在比「可以 merge 的比例」。
讀者會弄錯什麼：以為最好的 model 只有 52% 的 patch 過得了 maintainer 的硬性條件，實際是 58%。
建議改成：有一項沒過，這題就是 0 分；全過的，再看風格這類次要條件，給 70 到 100 分。2026 年 10 月最好的 model，58% 的 trial 過了全部 blockers，平均分數 52%，離滿分還很遠
把握：高

## 過頭｜#i6 ¶1（同一個數字還出現在：#i6 圖1 內容的 35.5%；#i7 ¶11 已經有寫「最難的 138 題」）
頁面寫：它審的 138 題裡，59.4% 的測試或題目描述有缺陷
來源說：這 138 題不是抽樣，是 o3 獨立跑 64 次仍解不穩的題，"a 27.6% subset of the dataset that models often failed to solve"。　https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified
為什麼不是我看錯：這個前提在第 7 章才出現，第 6 章第一次用這個數字時沒有。
讀者會弄錯什麼：把 59.4% 推到全部 500 題，以為 Verified 有六成是壞題；查到的只佔全部的 16.4%。
建議改成：它審的 138 題（挑的是 model 常解不出來的題，不是隨機抽）裡，59.4% 的測試或題目描述有缺陷
把握：高

## 過頭｜#i6 圖5 內容、圖5 說明（Terminal-Bench 那一列）
頁面寫：Terminal-Bench 4.0.0，全部 66 題裡 30 題是壞題，45.5%。／圖說：SWE-bench 的兩列，Epoch 引用的是別人的審計。
來源說：Epoch 沒有逐題審這 66 題，數的是 GitHub 上已經公開回報的 issue（"publicly noted scoring defects"），超過門檻就停了，文末註明是 partial review。　https://epoch.ai/benchmarks/terminal-bench-4/review （Methodology、Disclaimer）；FAQ 也說可能還有沒找到的錯：https://epoch.ai/data/benchmark-reviews-documentation/faq
為什麼不是我看錯：BFCL 那一列是 Epoch 自己抽 50 題審的，頁面把兩列放在同一組，圖說又只把 SWE-bench 的兩列排除在外，等於說 Terminal-Bench 也是 Epoch 審的。
讀者會弄錯什麼：以為另外 36 題審過沒問題。
建議改成：（圖說）資料：Epoch AI 2026 年 9 月的審查。SWE-bench 的兩列引用別人的審計；Terminal-Bench 那一列數的是 GitHub 上已公開的 issue，沒有逐題審，所以是下限。（aria-label、圖上的字）「全部 66 題裡 30 題是壞題」改「全部 66 題裡至少 30 題有人回報是壞題」
把握：高（第 7 章用 11 ÷ 66 算天花板，也受影響，歸 l07-3）

## 過期｜#i6 表1 列2 ‹除了比例，還要知道什麼›（#i6 ¶20 也提到這 30 題）
頁面寫：30 題裡，19 題沒做對也能過，11 題會擋掉正確的解法
來源說：Terminal-Bench 2026-11-09 出了 4.1，照 Epoch 等人的審查修 verifier，拿存下的產出重新判分：11,550 次 trial 只有約 1.16% 改了分數，35 個 agent 的分數都還在原本的 95% CI 裡。它也說很多回報的漏洞只是理論上可行，榜上沒有看到有人用。　https://www.tbench.ai/news/terminal-bench-4-1
為什麼不是我看錯：對 4.0.0 來說 19 和 11 仍然對（重新數過 Epoch 的表）。過期的是現況：snorkel 的榜也寫 4.0 已經由 4.1 取代。
讀者會弄錯什麼：看到 45.5% 壞題，就以為榜上的分數差很多、不能用；實際重新判分後幾乎沒動。
建議改成：30 題裡，19 題沒做對也能過，11 題會擋掉正確的解法。2026-11-09 的 4.1 版修了 grader 並重新判分，只有約 1.2% 的 trial 改了結果，每個 agent 的分數都還在原本的 ± 裡
把握：高

## 過期｜#i6 ¶19（題庫 docs/l07.html 第 5082、9112 行有同樣的 24 和 12）
頁面寫：到 2026-11-03 審了 24 個 benchmark，其中 12 個判為 Flawed（有計分缺陷）。門檻是壞掉的題（以下叫壞題）影響 20% 以上的分數……這堂提到的 benchmark 裡，有五個判 Flawed
來源說：2026-12-25 的清單是 37 個，Flawed 16 個。ARC-AGI-3 也判 Flawed（審查日 10-30），理由不是壞題，是分數把完成度和步數混在一起、prompt 改過沒換版本、Standard harness 壓低表現、評估設定有偏。Rubric 裡任何一類不合格都會判 Flawed，壞題 20% 只是其中一類。　https://epoch.ai/benchmarks/reviews 、https://epoch.ai/benchmarks/arc-agi-3/review 、https://epoch.ai/data/benchmark-reviews-documentation/methodology
為什麼不是我看錯：24 和 12 有標日期，照字面不算錯；但 ARC-AGI-3 是第 1 章和第 7 章的主要例子，「有五個」今天少算了它。頁面連的 included-benchmarks 那頁現在也不列數目了。
讀者會弄錯什麼：以為 ARC-AGI-3 沒有被判 Flawed，照單引用 62.7% 和 98.6%；也以為只要壞題不到 20% 就不會是 Flawed。
建議改成：第 4 章提過的 Epoch AI 有一套 Benchmark Reviews（連到 https://epoch.ai/benchmarks/reviews），到 2026-12-25 審了 37 個 benchmark，其中 16 個判為 Flawed。最常見的原因是壞掉的題（以下叫壞題）影響 20% 以上的分數……；榜上混著不能比的版本、設定壓低了 model 的表現，也會判 Flawed，ARC-AGI-3 就是這樣（10-30 審）。……這堂提到的 benchmark 裡，因為壞題判 Flawed 的有五個：
把握：高（清單只讀得到最新的 10 筆，這堂其他 benchmark 有沒有新的判定沒有全部確認）

## 過頭｜#i4 ¶16（最後一句）
頁面寫：要比，得利用兩邊跑的是同一組題：題目的難易對兩邊一樣，逐題比就能把這一層 noise 抵掉
來源說：配對減掉的是兩邊共同起伏的那一部分（2 × covariance），不是整層題目抽樣的 noise。　https://arxiv.org/html/2411.00640 （4.2 節）。用頁面自己的表6 列2 重算（200 題，flip 16 比 24）：各抽一組題時，差值的 SE 是 3.8 分；同一組題逐題比，還有 3.1 分。
為什麼不是我看錯：¶9 寫的是「比上面算的小」，¶13 寫「門檻低多少，要看兩版逐題的結果有多一致」，都對；只有這一句說成整層抵掉。
讀者會弄錯什麼：以為跑同一組 66 題就沒有題目抽樣的 noise，直接拿榜上只算重跑的 ±（門檻 4.2 分）判斷誰比較強。
建議改成：逐題比就能把這一層 noise 抵掉一部分，兩邊逐題的結果越一致，抵掉越多，這就是後面的 paired comparison
把握：中

## 重開過的來源
- https://www.anthropic.com/engineering/infrastructure-noise ：第 4 章 4.3 節的數字與說法全部對得上（5.8→2.1→0.5、p = 0.40、almost 4、+6、bn-fit-modify）
- https://snorkel.ai/leaderboard/terminal-bench-4-0/ ：#i4 圖3 的七個分數和 ± 都沒變；榜上多了 Kimi K3.1 Pro 60.9 ±4.1（第 3 名）、Gemini 4 Argon 54.8 ±3（第 7 名），所以現在的前七名不同。圖說有標日期、結論不變，沒有列為錯；重畫時要換
- https://www.tbench.ai/news/terminal-bench-4-1 ：2026-11-09，修 verifier、重新判分，分數幾乎沒動
- https://epoch.ai/benchmarks/terminal-bench-4/review ：5 runs、95% CI；30 題是從公開的 issue 數的，FP 19、FN 11；partial review
- https://epoch.ai/benchmarks/reviews ：2026-12-25 是 37 個（Verified 10、Flawed 16、Not enough info 11）；FrontierCode 2.0 是 Not enough info（11-11）
- https://epoch.ai/benchmarks/arc-agi-3/review ：Flawed，2026-10-30
- https://epoch.ai/data/benchmark-reviews-documentation/methodology 、/faq 、總覽頁：rubric v1.1（2026-12-07）；Flawed 是使用者要知道這些缺陷才讀得準
- https://epoch.ai/benchmarks/berkeley-function-calling-leaderboard/review ：24/50；memory 7/10，multi-turn 8/15
- https://epoch.ai/benchmarks/swe-bench-verified/review ：floor of 16.4%；題目與解答 100% 公開
- https://epoch.ai/benchmarks/swe-bench-pro/review ：OpenAI 30%、Datacurve 24% + 8.5%、Gabor 83/100；50 turn 與 250 turn 混在榜上
- https://epoch.ai/benchmarks/osworld-2-1/review ：36/50、最多影響 50.4%；實算 GPT-6 Astra 因判錯少約 20.8%
- https://labs.scale.com/blog/swe-bench-pro-v2 ：公開私有題數、斷網、重判都對；公開榜第三是 GPT-6 Astra 96.9%
- https://labs.scale.com/leaderboard/swe_bench_pro_public_v2 ：偽造 checksum 的是 Opus 5，改 module cache 的是 Inkling（3 題）；patch 裡的程式仍會執行
- https://anthropic.com/engineering/eval-awareness-browsecomp ：#i5 圖2 的步驟順序與每個數字都對
- https://arxiv.org/html/2504.12516 、https://github.com/openai/simple-evals/blob/main/browsecomp_eval.py ：canary 的用途；XOR 的 key 由 canary 經 SHA256 算出
- https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified ：這次打得開（紀錄標 ✘）；2026-02-23；138 題的挑法；測 contamination 的是 GPT-5.2-Chat、Claude Opus 4.5、Gemini 3 Flash Preview，原文承認能力有落差，頁面的「當時最強的那幾個」略過頭，影響小所以沒列
- https://www.openai.com/index/separating-signal-from-noise-coding-evaluations ：2026-07-08，約 30%，撤回推薦
- https://rdi.berkeley.edu/blog/trustworthy-benchmarks 、https://rdi.berkeley.edu/blog/trustworthy-benchmarks-cont/ ：前者 13 個 benchmark，後者 8 個；圖2 的六個分數都對
- https://github.com/IQuestLab/IQuest-Coder-V1/issues/14 、https://github.com/SWE-bench/SWE-bench/issues/465 、https://github.com/SWE-bench/SWE-bench/pull/471 ：122/500；舊版官方 image；2025-09-11 合併修正
- https://metr.org/notes/2026-03-10-many-swe-bench-passing-prs-would-not-be-merged-into-main/ ：6.2 的數字與三類退回原因都對
- https://arxiv.org/html/2510.20270 ：四種手法、藏測試、唯讀都對；76% 是 Oneoff，Conflicting 54.0%
- https://arxiv.org/html/2507.02825 ：5.2%、38%、35%、13/46、28 個百分點都對；R.13 是要報 trivial agent 的成績
- https://www.nist.gov/caisi/cheating-ai-agent-evaluations/2-examples-cheating-caisis-agent-evaluations ：o4-mini 註解掉的是程式裡的 assertion
- https://anthropic.com/engineering/demystifying-evals-for-ai-agents ：96.12、git history、0% pass@100 都對
- https://cognition.com/blog/frontier-code 、https://artificialanalysis.ai/articles/frontiercode ：blockers 的定義；58% 過關、52% 是分數
- https://arxiv.org/html/2411.00640 ：作者單位 Anthropic；4.2 節 paired analysis
