# l07b 修正紀錄（2026-12-25）

11 條：改 10 條，不改 1 條。每條都重開原始來源看過。

| 定位 | 改／不改 | 改成什麼（或為什麼不改） | 覆核看了哪個網址 |
|---|---|---|---|
| #i1 ¶1（調查） | 改 | 89% 改成「留著 agent 執行的紀錄」；「很多團隊卻還沒開始」改成「沒有在上線前先做」；連結換成新網址（頁尾也換）。62% 和 2027 版的 87% 只寫進來源紀錄，不進正文：換掉錯的字，讀者就不會記錯 | https://www.langchain.com/2026-state-of-agent-engineering 、https://langchain.com/state-of-agent-engineering |
| #i1 ¶19、圖4、¶20（部分分數） | 改 | 算式改成拿到的分數 ÷ 總分，越重要的 checkpoint 配越多分；圖4 的橫軸和 aria 寫每個配 1 分；¶20 改成 OSWorld 2.0 也看 checkpoint 配分，差別是沒有把一半留給整題完成，標明是本文推得的 | https://arxiv.org/html/2412.14161 、https://snorkel.ai/leaderboard/os-world-2-0/ 、https://snorkel.ai/blog/osworld-2-0-why-computer-use-agents-fail-most-tasks/ |
| #i2 ¶15（Cursor） | 改 | 「細節沒有公開」換成 Cursor 公開的兩個 metric（程式碼留下幾成、用 model 讀使用者的回覆），加連結 | https://cursor.com/blog/continually-improving-agent-harness 、https://cursor.com/blog/cursorbench |
| #i2 ¶15、表2 列2（online eval） | 改 | 做法有兩種：直接判（規則用程式全部掃，judge 抽樣），或看 proxy metric；表2「判不了對錯」改「比離線更難判對錯」 | https://www.langchain.com/blog/common-questions-about-agent-evals |
| #i2 code1、¶10（計分） | 改 | WITH 0.90、W/OUT 0.50，註解寫一個 grader 0.5 分；¶10 補一次 run 的分數是通過的 grader 佔幾成，不是相乘 | https://code.claude.com/docs/en/plugin-evals.md |
| #i1 code1、¶21（MCP server、arm） | 改 | 檔案樹加 .mcp.json 一行（官方寫法是這個檔，不是建議的 plugin.json）；arm 的註解改成不加就不計分、對照組一定過；¶21 補 plugin 裡有查訂單、退款的 tool | https://code.claude.com/docs/en/plugin-evals.md 、https://code.claude.com/docs/en/plugins/components.md |
| #i1 ¶10（參考解） | 改 | 補「用頂尖的 model」；參考解只證明題目可解，會不會判錯別的正確答案要讀 transcript | https://anthropic.com/engineering/demystifying-evals-for-ai-agents |
| #i2 ¶4（regression） | 改 | 有題沒過先重跑幾次，還是常常不過才是退步 | 同上；機率用 python 重算 |
| #i2 圖4（關掉 search） | 改 | 「關掉題目用不到的 search」；需要 search 的題怎麼查，只寫進來源紀錄 | 推理，沒有引用 |
| #i1 註 t3 ¶2（judge 偏誤） | 改 | 自我宣稱移出已知偏誤，標本文的推論；「不少 judge」偏好較長；WebArena-Verified 的理由改成每次判的結果都一樣，和 Agent Benchmarks 一致 | https://arxiv.org/html/2604.23178 、https://aclanthology.org/2026.acl-srw.33/ 、https://raw.githubusercontent.com/ServiceNow/webarena-verified/main/README.md |
| #i1 ¶12（Cursor 改名） | 不改 | 主線決定，照 CANON 第 23 條 | https://forum.cursor.com/t/cursor-is-now-grok-build/179623 |

順手改：開頭與頁尾的查證日期、code1 說明的查詢月份（2026-12）。CANON 其他各條，這一頁沒有寫到或沒有寫錯。
對照組沒有退款的 tool，是照文件的規則推的，沒有實際跑過 `claude plugin eval`。

## 改到的單位

#i1 ¶1
#i1 ¶10
#i1 註 t3 ¶2
#i1 ¶19
#i1 圖4 內容
#i1 ¶20
#i1 ¶21
#i1 code1 說明
#i1 code1 內容
#i2 ¶4
#i2 code1 內容
#i2 ¶10
#i2 表2 列2 ‹抓不到›
#i2 ¶15
#i2 圖4 內容

## 改了題意的題

- k40b：題幹加「用頂尖的 model」，「怎麼排除」改「怎麼查」；正確選項改成先跑參考解、再讀執行紀錄
- k42g：正確選項與三段說明重寫，不再說是已知的偏誤
- k47e：答案加先重跑幾次
- k49d：題幹加每題只有一個 grader
- k51b：正確選項從 proxy metric 改成規則、抽樣的 judge、間接的訊號
- k51c：題幹換掉「細節沒有公開」
- 只跟著正文換字、題意沒變：k38b、k38c、k43a、k43b、k43d、k51g、k52a、k52d、x7
- points 的 t：k38.1、k38.3、k40.3、k42.7、k43.2、k44.3、k47.2、k48.2、k49.5、k51.2、k51.6、k51.7、k52.2

## 別頁也要改

- `docs/l07.html` 頁尾的 LangChain State of Agent Engineering 連結：舊網址現在是 2027 版，要換成 https://www.langchain.com/2026-state-of-agent-engineering
- `docs/l07.html` 八個 benchmark 那張圖的 aria-label 與題庫 points（TheAgentCompany「達成幾個給幾分」）：checkpoint 依重要性配分，改成「達成哪些，拿那些的分數」這類說法。

## 要主線決定

沒有


## 主線在審查之後改的

- #i1 ¶10：參考解的用途寫在前面（連它都不過就確定是壞了；過了只證明題目可解）；題庫三處同步。
