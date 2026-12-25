# l08e 修正紀錄（2026-12-25）

15 條全部改（l08e-1 八條、l08e-2 七條）。每條都重開來源或用 python 重算。

| 定位 | 改／不改 | 改成什麼 | 覆核看了哪個網址 |
|---|---|---|---|
| #i1 code1（權限） | 改 | 加 `--permission-mode acceptEdits`，註解說明 -p 沒有人按同意 | https://code.claude.com/docs/en/headless.md 、https://code.claude.com/docs/en/permission-modes.md |
| #i4 code1（權限） | 改 | 加 `--allowedTools "Edit" "Bash(npm test *)"`，註解寫 npm test 換成自己的測試指令。沒有照發現寫整個 Bash：主線要範圍最小 | 同上、https://code.claude.com/docs/en/permissions.md |
| #i2 ¶9、#i1 註列14、#i2 註 n-effort ¶1（effort 管什麼） | 改 | 想多久、呼叫幾次 tool、回覆寫多長 | https://platform.claude.com/docs/en/build-with-claude/effort.md |
| #i2 表3 列4 | 改 | 太低會少查、少檢查就交出答案，重做把省下的錢吃回去 | 同上、https://claude.com/blog/reducing-cost-and-improving-performance-with-claude-platform |
| #i2 ¶12 | 改 | 沿用靠這則訊息還在對話裡，之後每次 request 都留在原位 | https://platform.claude.com/docs/en/build-with-claude/effort-per-message.md |
| #i2 ¶13 | 改 | 補 Sonnet 5.5，共三個 model | https://platform.claude.com/docs/en/build-with-claude/thinking-steering-and-cost.md |
| #i2 ¶8 | 改 | 限「要走好幾步的便宜工作」，括號補派工和收結果各重讀一次；表沒有重算 | python 重算 |
| #i2 ¶10 | 改 | 大多數任務 → 一大類任務 | https://www.uber.com/blog/efficient-software-factory/ （WebFetch） |
| #i1 註列8 | 改 | 英文一個單字約 1.3 到 1.8 個，和 L4 一致 | https://platform.claude.com/docs/en/about-claude/models/overview.md |
| #i5 註 n-spec 表2 列3 | 改 | 做法補「或把紀錄交給小 model 猜（Speculate with Memory）」 | https://arxiv.org/abs/2607.12236 |
| #i3 ¶1、¶5、〈回到開頭〉第三條 | 改 | 可能比成功的還貴、卡住的 run 才會走到上限；¶5 補自己做完卻不對的要靠 verifier | https://arize.com/blog/cost-per-successful-task-ai-model-benchmark.md |
| #i3 圖2、¶3 | 改 | 第三根 1＋1.57＝2.57（−14%），長條、圖名、aria-label、¶3 重寫；深紅改標 −37% 那一列 | python 重算 |
| #i4 ¶5、code1 | 改 | 加 OTEL_LOG_TOOL_DETAILS=1；Bash 那一筆再依指令分開 | https://code.claude.com/docs/en/monitoring-usage.md 、https://syfi.cs.washington.edu/blog/2026-06-25-tracelab/ |
| #i4 圖4 | 改 | 圖上的字與 aria-label 加「機器有空時」 | https://arxiv.org/html/2603.18897 |
| #i4 圖4 圖說、#i5 註 n-spec code1 | 改 | 猜中省下的是 tool 和 model 重疊的那一段 | 同上 |

和主線的決定差一點：c_f 寫 $6.28，不是 $6.3。6.3 × 0.25 是 1.575，和圖上的 $1.57 對不起來；6.28 正好是 2 × 3.14。
兩個 claude -p 指令是照文件寫的，沒有實際跑過。監控文件的查詢月份改成 2026-12；頁尾單價的查詢日期沒有動，這次沒有重查單價。

## 改到的單位

#i1 註 n-l08 表1 列8 ‹一句話›
#i1 註 n-l08 表1 列14 ‹一句話›
#i1 code1 內容
#i2 ¶8
#i2 ¶9
#i2 ¶10
#i2 ¶12
#i2 ¶13
#i2 註 n-effort ¶1
#i2 表3 列4 ‹陷阱›
#i3 ¶1
#i3 圖2 內容
#i3 ¶3
#i3 ¶5
#i4 code1 說明
#i4 code1 內容
#i4 ¶5
#i4 圖4 說明
#i4 圖4 內容
#i5 註 n-spec 表2 列3 ‹做法›
#i5 註 n-spec code1 內容
〈回到開頭〉第三條（審查包裡沒有編號）

## 改了題意的題

- k33p、k33q（翻轉題 f2）：題幹的「派工和換回來的花費很小」改成派工和收結果併進主對話本來就要走的步驟，不然和 ¶8 新補的條件矛盾。選項、答案、比例都沒變，兩題選項仍一字不差
- k34a：題幹改成不用 tool 的問答 agent；有 tool 時 effort 還會改變 tool call 的次數，多出來的不只 thinking
- k36a：題幹「常常比較貴」改「有些貴得多」；正確選項改成卡住的 run
- k43c：正確選項從依 tool 加總改成依 tool 和指令加總
- k45b：題幹加「機器還有空」
- x7：答案第三點改成提高成功率、讓失敗早點停都比再省兩成有效
- 只跟著正文換字、題意沒變：k34c、k35e
- points 的 t：k33.7、k34.3、k34.9、k35.8、k36.1、k36.7、k36.8、k36.9、k36.10、k43.5、k43.6、k45.3、k49.1

k36p、k36q（翻轉題 f3，失敗平均 $15）重算過，答案和百分比都對，沒有動。

## 別頁也要改

- `docs/l04b.html` 第 135 行「英文大約 4 個字母是 1 個 token」：和 L4、這一頁的「一個單字約 1.3 到 1.8 個」不一致。
- `docs/l08.html` 第 763 行、`docs/l07.html` 第 419 行把 effort 解釋成「model 想多久」：可以改成「花多少力氣」，把握低，不改也不會做錯。
- 42% 只有這一頁用到，別頁沒有引用。

## 要主線決定

沒有
