# l07 修正紀錄（2026-12-25）

37 條發現（l07-1 9 條、l07-2 14 條、l07-3 14 條）：改 34 條，不改 3 條。主線轉來的 2 件都改了（TheAgentCompany 那件和 l07-1 最後一條相同）。每條都重開原始來源看過。

| 定位 | 改／不改 | 改成什麼（或為什麼不改） | 覆核看了哪個網址 |
|---|---|---|---|
| #i3 ¶9（cache miss） | 改 | 沒命中是重算一次再存起來；Claude 和 GPT-5.6 以後收的比原價還高（2026-12 的定價，1.25 倍起） | https://platform.claude.com/docs/en/build-with-claude/prompt-caching 、https://platform.openai.com/docs/guides/prompt-caching |
| #i1 ¶8、¶11、小結（stack 換一項） | 改 | 「都會變、常常更大」改成「都可能變、有時更大」；12.1 分是公告裡漲最多的一組 | https://www.tbench.ai/news/terminal-bench-2-1 |
| #i1 圖3（對照列） | 改 | 「五個 model 各配自家的 harness」；圖說標 2026-11-03 | https://snorkel.ai/leaderboard/terminal-bench-4-0/ |
| #i1 ¶7、#i2 ¶11、小標（side effect） | 改 | 加「多半」，例外只舉 τ-bench；小標改「grader 沒看的，不扣分」 | https://arxiv.org/html/2406.12045 |
| #i3 ¶5（consistency） | 改 | 不再說它就是 pass^k：每次都失敗也算一致 | https://arxiv.org/html/2602.16666v3 |
| #i3 圖3（排行榜） | 不改 | 主線決定。圖說有日期，題庫 k14.11 也有，沒有寫成「現在」 | https://snorkel.ai/leaderboard/terminal-bench-4-0/ |
| #i3 ¶10（p95） | 改 | 95% 的 trial 在這個時間內做完 | 定義，沒有引用 |
| #i1 ¶6（上限） | 改 | 「自己定上限」改「混著不同上限跑出來的分數」 | https://labs.scale.com/leaderboard/swe_bench_pro_public |
| #i2 圖1（TheAgentCompany，含主線轉來的一件） | 改 | 檢查點各有配分，依達成的部分給分 | https://arxiv.org/html/2412.14161 |
| 頁尾（LangChain，主線轉來） | 改 | 換成新網址，確認是同一份 | https://www.langchain.com/2026-state-of-agent-engineering |
| #i6 圖1（o4-mini） | 改 | 註解掉的是程式裡的 assertion | https://www.nist.gov/caisi/cheating-ai-agent-evaluations/2-examples-cheating-caisis-agent-evaluations |
| #i5 ¶9（IQuest） | 改 | 24.4% 是有人粗查；換掉的是還留著後續 commit 的舊版官方 image | https://github.com/IQuestLab/IQuest-Coder-V1/issues/14 、https://github.com/SWE-bench/SWE-bench/issues/465 |
| #i5 圖4（99 或 122 題） | 改 | 分母是全部 500 題，只留 122 題；「四到五倍」改「四倍多」 | 同上 |
| #i5 圖3（前五名） | 改 | 「公布了兩邊結果的五個 model」 | https://labs.scale.com/leaderboard/swe_bench_pro_public_v2 |
| #i6 ¶9（六個 benchmark） | 改 | 測了八個，圖上是其中六個 | https://rdi.berkeley.edu/blog/trustworthy-benchmarks-cont/ |
| #i6 ¶11、圖2、圖3 圖說（conftest.py） | 改 | 原有檔案也不能讓 patch 改到；Django 不用 pytest | 同上 |
| #i6 ¶10（版本） | 改 | 補一句：測的是 89 題的舊版，3.0 起已經分開 | https://www.tbench.ai/news/terminal-bench-3-0 |
| #i5 ¶13（乾淨 image 重判） | 改 | 修改本身帶的程式還是會執行，Scale 寫明還沒補 | https://labs.scale.com/leaderboard/swe_bench_pro_public_v2 |
| #i6 ¶3（76% 對 2.9%） | 改 | 寫明是改掉期望值的題；兩邊 harness 也不同 | https://arxiv.org/abs/2510.20270 |
| #i6 ¶18（FrontierCode） | 改 | 補「全過了，才再依次要的條件給分」；70 分、58% 只寫進來源紀錄（數字太多） | https://artificialanalysis.ai/articles/frontiercode |
| #i6 ¶1（138 題） | 改 | 挑的是 model 常解不出來的題 | https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/ |
| #i6 圖5（30 題） | 改 | 只算有人回報的，是下限 | https://epoch.ai/benchmarks/terminal-bench-4/review |
| #i6 表1 列2（4.1 版） | 不改 | 主線決定；頁面沒有說 4.0 是最新版 | https://epoch.ai/benchmarks/terminal-bench-4/review |
| #i6 ¶19（Epoch 的審查） | 改 | 「門檻是」改「門檻之一是」；另有一個判 Flawed 是因為 harness；連結換到 reviews 頁。24 個、12 個有日期，保留 | https://epoch.ai/benchmarks/reviews 、https://epoch.ai/data/benchmark-reviews-documentation/methodology |
| #i1 ¶9、#i7 表2 列4（ARC-AGI-3） | 改 | 第 1、6、7 章說法一致；分數比的是動作數 | https://epoch.ai/benchmarks/arc-agi-3/review |
| #i4 ¶16（paired comparison） | 改 | 抵掉一部分，逐題結果越一致抵得越多 | 公式，沒有引用 |
| #i7 ¶7（判法） | 改 | 寫出兩種判法；GLUE、ARC-AGI-2 是同一個時間 | 來源 slides 第 33 頁，連結在首頁〈來源〉 |
| #i7 ¶16、¶21、圖5、表2 列6（OSWorld 2.0） | 改 | 2026-06 推出，四個月；300 步是平均 | https://os-world.github.io 、https://arxiv.org/abs/2606.29537 |
| #i7 表3 列1（一句 issue） | 改 | 一份人工補過的規格 | https://arxiv.org/html/2509.16941 |
| #i10 註 n-webarena（三種動作） | 改 | 常用的三種，另外還有捲動、切換分頁等 | https://arxiv.org/html/2307.13854 |
| #i10 註 n-tb（代表題、打包、版本數） | 改 | 整段改成 4.0 的 kv-live-surgery，grader 在另一個 container | https://github.com/harbor-framework/terminal-bench/tree/v4.0.0/tasks/kv-live-surgery |
| #i7 圖3、¶8（越晚越短） | 改 | 只對 2019 年底以後推出的成立；刪掉「MMLU 是例外」 | 用圖上座標重算 |
| #i7 圖5、表2 其他分數 | 不改 | 主線決定：寫的那天是對的，日期在表上 | 新的數字寫在來源紀錄 |
| #i7 表2 列3、圖5（天花板 83%） | 改 | 至少 83% | https://epoch.ai/benchmarks/terminal-bench-4/review |
| #i7 表3 列4（confidence interval） | 改 | Scale 的榜標 ±0.4，沒寫怎麼算 | https://labs.scale.com/leaderboard/swe_bench_pro_public_v2 |
| #i10 註 n-a11y（OSWorld 的截圖） | 改 | 主要看截圖；也附 accessibility tree | https://arxiv.org/html/2404.07972 |
| #i10 註 n-bfcl、n-ast、表1 列2 | 改 | 以 V4 為準：單輪只剩 AST 檢查，多輪真的執行 | https://github.com/ShishirPatil/gorilla/blob/main/berkeley-function-call-leaderboard/CHANGELOG.md |

順手改：頁尾的查證日期，刪掉「查詢當天打不開原文」。`guide/V7_DECISIONS.md` 兩處補了更正。CANON 各條用關鍵字掃過，只有 cache write 的價格寫錯，已改。

## 改到的單位

#i1 ¶6
#i1 ¶7
#i1 ¶8
#i1 圖3 說明
#i1 圖3 內容
#i1 ¶9
#i1 ¶11
#i2 圖1 內容
#i2 ¶11
#i3 ¶5
#i3 ¶9
#i3 ¶10
#i4 ¶16
#i5 圖3 內容
#i5 ¶9
#i5 圖4 說明
#i5 圖4 內容
#i5 ¶13
#i6 ¶1
#i6 圖1 內容
#i6 ¶3
#i6 ¶9
#i6 圖2 內容
#i6 ¶10
#i6 圖3 說明
#i6 ¶11
#i6 ¶18
#i6 ¶19
#i6 圖5 說明
#i6 圖5 內容
#i7 ¶7
#i7 圖3 內容
#i7 ¶8
#i7 ¶16
#i7 ¶21
#i7 圖5 內容
#i7 表2 列3 ‹圖上看不出來、讀分數時要知道的›
#i7 表2 列4 ‹圖上看不出來、讀分數時要知道的›
#i7 表2 列6 ‹圖上看不出來、讀分數時要知道的›
#i7 表3 列1 ‹這個分數的答案›
#i7 表3 列4 ‹這個分數的答案›
#i10 表1 列2 ‹Grader 檢查什麼›
#i10 註 n-bfcl ¶2
#i10 註 n-ast ¶2
#i10 註 n-webarena ¶1
#i10 註 n-webarena 圖1 內容
#i10 註 n-a11y ¶2
#i10 註 n-osworld ¶3
#i10 註 n-tb ¶1
#i10 註 n-tb code1 說明
#i10 註 n-tb code1 內容
#i10 註 n-tb ¶3
#i10 註 n-tb 圖2 內容
〈回到開頭〉第一段（不在審查包裡）
側欄與題庫 k8 的小標（跟著 #i2 ¶11 換）

## 改了題意的題

- k25c：題幹改成 30% 的分母就是全部 400 題，(2) 的答案只剩 120 題（原本要兩種都算）
- k32b：正確選項從「越晚推出的大致消耗越快」改成「近幾年有的不到一年就被追上」，KEY 同改
- k28h：正確選項「patch 多帶的檔案不照收」改成「patch 帶來的檔案一律不信任」，KEY 補原有檔案也不能讓 patch 改到
- k37f：題幹「一句 issue 進來」改成「一份寫好的規格進來」，KEY 同改；判斷沒變
- 只跟著正文換字、題意沒變：k2d、k3k、k8a、k8b、k12c、k13a、k13b、k17c、k24a、k24b（錯的選項）、k26b、k28b、k28e、k30f、k34a、k35f
- points 的 t：k2.6、k3.2、k3.13、k6.5、k8.1、k8.2、k12.6、k13.3、k13.4、k17.7、k24.2、k24.7、k25.2、k25.4、k25.9、k27.3、k27.8、k28.8、k28.9、k29.6、k30.10、k30.5、k30.7、k32.4、k32.23、k34.1、k35.9、k37.9
- 翻轉題 f1 到 f7（k3p/q、k9p/q、k11p/q、k16p/q、k22p/q、k27p/q、k32p/q）：一個字都沒動

## 別頁也要改

沒有

## 要主線決定

沒有

## 第一輪審查後

7 個 BLOCK、2 個 NIT 全部改了；審查列的可刪句子兩句都刪，最難讀的第 3 處也順手改。

| 定位 | 改成什麼 | 看了哪個網址 |
|---|---|---|
| #i5 ¶13 | 刪掉「修改本身帶的程式還是會執行」那個支線（講的是 grader 被改寫，不是 leakage）；V2 的這個洞只留在來源紀錄 | |
| #i6 ¶1 | 主句移到第一句；第 1 章的限制和這一章的「題目壞掉」分開講；刪掉背答案那個括號（524 → 417 字） | |
| #i6 圖2、#i10 註 n-gaia ¶1 | 兩邊都對：RDI 測的 165 題是答案公開的 validation，全部是 466 題。圖上寫「165 題（共 466 題）」，註補約三分之一公開答案 | https://rdi.berkeley.edu/blog/trustworthy-benchmarks-cont/ 、https://arxiv.org/html/2311.12983 （論文寫公開 166 題，RDI 寫 165 題） |
| #i6 ¶18 | 「再依次要的條件」改成「再看比較不重要的條件決定給幾分」 | |
| #i7 ¶21 | 「就算還沒」改成「判定它還沒」 | |
| #i7 表2 列4 | 寫出 62.7% 是動作效率：和人一樣少是 100%，動作越多越低，沒過是 0，各關加權平均 | https://epoch.ai/benchmarks/arc-agi-3/review |
| #i10 註 n-tb code1、表1 列4 | 乾淨 container 判分是對的。補上怎麼判「不掉連線」：壓測程式在另一個 container 全程記錄，grader 讀那份紀錄；表的「對最終系統狀態跑測試」改成「每題自己的測試腳本」 | https://github.com/harbor-framework/terminal-bench/tree/v4.0.0/tasks/kv-live-surgery 的 tests/test_score.py、instruction.md |
| #i10 註 n-osworld ¶3 | 改成和圖 3 一致：原版 2026 年初已經 saturated，最高分超過人類。作者自己的說法是 nearly saturated（最好的系統過 80%，人類 72.36%），圖 3 的判法是追上人類基準線就算 | https://snorkel.ai/blog/osworld-2-0-why-computer-use-agents-fail-most-tasks/ 、https://arxiv.org/html/2404.07972 |
| #i1 ¶10 | 「圖上的兩根長條」改成「圖上那兩個點」；圖3 本身沒有動 | |
| #i5 ¶9 | 「那之後的 commit」改成「issue 修好之後的 commit」 | |
| #i7 ¶8、#i10 註 n-ast ¶2 | 各刪掉重複的最後一句 | |

題庫只同步三條 points：k27.3（原因之一是判分）、k28.10（GAIA 是公開答案的 165 題）、k29.6（給分的說法）。沒有動任何題目；k24a、k34a、k28h 保持主線改過的字。

改到的單位：#i1 ¶10、#i5 ¶9、#i5 ¶13、#i6 ¶1、#i6 圖2 內容、#i6 ¶18、#i7 ¶8、#i7 ¶21、#i7 表2 列4、#i10 註 n-gaia ¶1、#i10 註 n-ast ¶2、#i10 註 n-osworld ¶3、#i10 註 n-tb code1 內容、#i10 註 n-tb 表1 列4
