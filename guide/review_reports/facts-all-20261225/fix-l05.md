# l05 修正紀錄（2026-12-25）

19 條全改，沒有不改的。每條都重開原始來源看過。

| 定位 | 改／不改 | 改成什麼 | 覆核看了哪個網址 |
|---|---|---|---|
| #i6 ¶7（GetTask） | 改 | GetTask 用 ID 查狀態，但 ID 是對方收到第一則訊息後才發；第一次的回覆就遺失時，改用 ListTasks 找，或先確認對方會用 messageId 認出重複再重送。比建議多了 ListTasks：建議寫「只能」重送，規格其實還有這條路 | https://a2a-protocol.org/latest/specification/ （3.1.4、3.3.1、3.4.2） |
| #i4 code3 說明、內容 | 改 | 深度、寬度、預算都有開關（maxTurns、--max-budget-usd）；只有「怎樣算做完」要寫在 done_when。code 加一行 --max-budget-usd | https://code.claude.com/docs/en/cli-reference 、https://code.claude.com/docs/en/sub-agents.md |
| #i5 ¶2 | 改 | 錯誤放大改成「從執行紀錄估算、沒協調好而多做的工」；補一句不是答錯率，失敗率只差約 1.1 到 1.3 倍 | https://arxiv.org/html/2512.08296v3 |
| #i3 圖2 內容 | 改 | Smart friend 改成強 model 問另一個強 model；圖上方塊改「強 model A／B」，底下改「主角換成小 model 還不行」。#i3 ¶3 只說「列出幾種行得通的形狀」，圖改對後不用動 | https://cognition.com/blog/multi-agents-working |
| #i8 ¶3 | 改 | 寫明是最好的兩種搭配 0% 和 3%，第三好的 16% | https://arxiv.org/html/2410.07283 （第 6 節） |
| #i9 ¶2、圖2 說明與內容 | 改 | 判準改成對面是明確的動作，還是會自己推理、不公開內部的 agent；跑很久、要補資料分不出來，MCP 有選用的 Tasks extension。圖上加「預設」 | https://modelcontextprotocol.io/extensions/tasks/overview |
| #i1 ¶3 | 改 | 英文一個單字約 1.3 到 1.8 個 token，繁體中文一個字不到 1 個 | https://platform.claude.com/docs/en/about-claude/models/overview ；中文沿用 l02、l04 |
| #i1 表1 列1 | 改 | 例子改成四個方向各自一路查下去；第三欄補「可以同時發好幾個 tool call，但決定下一步的只有一個 loop」。#i2 ¶4 指回這張表，不用動 | https://platform.claude.com/docs/en/agents-and-tools/tool-use/parallel-tool-use |
| #i6 ¶8 | 改 | 期限設成心跳間隔的好幾倍（Kafka 建議至少三倍）；tool 卡死時心跳照送，要靠時間上限停 | https://kafka.apache.org/39/generated/consumer_config.html |
| #i3 ¶4、圖2 內容 | 改 | Reviewer 從 diff 開始自己讀 code；有效是因為 context 短、會質疑作者視為當然的地方 | https://cognition.com/blog/multi-agents-working |
| #i6 ¶7（沒收過才重送） | 改（中） | 沒收過也可能是還在路上；對方沒做冪等時，買東西還是不能自動重送 | https://a2a-protocol.org/latest/specification/ （3.3.1）；其餘是推理 |
| #i2 ¶3 | 改（中） | 失的一邊加「花在分工和交接的 token 不能再拿來做事」，標成論文的解釋；「掉細節」留著，標本文的推論 | https://arxiv.org/html/2512.08296v3 |
| #i2 圖2 內容 | 改（中） | 第一問加「時間也來得及」 | 頁面自己的 #i1（省時間是拆的理由之一） |
| #i4 ¶1 | 改 | 「只看得到」「就不存在」改成「這次要做什麼只能從 prompt 知道」「只能自己猜」；補 Claude Code 會替多數 subagent 載入 CLAUDE.md | https://code.claude.com/docs/en/sub-agents.md |
| #i1 表1 列4 | 改 | 刪「也能指定 model」，改成 agent 自己叫用 skill 時 model 不會跟著換 | https://code.claude.com/docs/en/skills |
| #i7 ¶4 | 改（中） | 「天生」改成 push 時擋住（不用 --force）；前提是各有自己的 worktree 或 clone | https://git-scm.com/docs/git-push |
| #i7 code2 | 改（中） | 指令不動，code 尾端加註：預設只送 tool call 和結果，其他加 --forward-subagent-text | https://code.claude.com/docs/en/headless.md 、https://code.claude.com/docs/en/cli-reference |
| #i9 註 n-arch 圖1 內容 | 改 | aria-label 最後一句換成圖上真正寫的字 | 頁面自己的 SVG |
| #i9 註 n-a2a 圖1 說明 | 改（中） | 圖說寫明只畫最常見的路徑：一收到就能 Rejected，等補資料時也能取消。圖沒有動 | https://a2a-protocol.org/latest/specification/ |

頁尾的文件日期改成「2026 年 10–12 月」。

## 改到的單位

#i1 表1 列1 ‹例子›
#i1 表1 列1 ‹一個 agent 做得到嗎›
#i1 表1 列4 ‹一個 agent 做得到嗎›
#i1 ¶3
#i2 ¶3
#i2 圖2 內容
#i3 圖2 內容
#i3 ¶4
#i4 ¶1
#i4 code3 說明
#i4 code3 內容
#i5 ¶2
#i6 ¶7
#i6 ¶8
#i7 ¶4
#i7 code2 說明
#i7 code2 內容
#i8 ¶3
#i9 ¶2
#i9 圖2 說明
#i9 圖2 內容
#i9 註 n-arch 圖1 內容
#i9 註 n-a2a 圖1 說明

## 改了題意的題

- k1b：(1) 改成三個方向各自往下查；(4) 不再說 skill 能指定 model
- k1e：題幹改成 1,000 個英文單字，答案 1.3k 到 1.8k，後面用 1.5k 算（270k 不變）
- k3g：(a)、(c) 的題幹
- k4a：正確選項的理由從「理由說服不了它」換成「context 短，也會質疑作者視為當然的地方」；第三個選項的 why 重寫
- k10b：題幹、三個選項、why、答案都重寫（深度、寬度、預算有開關，做完沒有）
- k11b：錯誤放大的定義
- k12e：加第 (3) 小題（A2A 第一次沒收到回覆怎麼辦），k12.17 改由它測
- k12s／k12t（翻轉題）：情境不再是 A2A，改成對方讓你用自己編的 task_id 查狀態；共用選項的「GetTask」改「task_id」，兩題仍一字不差
- k19f：0% 和 3% 是最好的兩種搭配
- k21a：判準改了，第三個選項換成「看要跑多久」
- k21c：最後一小題加「兩邊都沒有開 Tasks extension」
- 只跟著正文換字、題意沒變：k2i、k2l、k7h、k7p、k12k、k14c、k17b、x7

## 別頁也要改

- `docs/l06.html` #i2 表1 列2（和題庫 k5.3 一帶）：說 reviewer「只給 diff」「讀不到作者的理由，理由就說服不了它」，還指回這一頁。原文是從 diff 開始、自己讀 code，有效的原因主要是 context 短、會質疑視為當然的地方。
- `docs/l11.html` 講開新 session 檢查的那一段：「只看 diff 的 agent 不知道作者的理由，就不會被那個理由說服」，同一個問題，也指回這一頁。
- `docs/dag.json` 節點 `delegation-prompt`：寫 worker 的整個世界就是那段 prompt，和 #i4 ¶1 改後不一致（CLAUDE.md 也會載入）。
- `docs/l02.html`（Token 那一句）：「英文一個單字約 1.3 個 token」只對舊的 tokenizer；Opus 4.7 起的約 1.8（同一份 models overview 換算）。這一頁現在寫 1.3 到 1.8，兩頁不一致。`docs/l00.html`、`docs/l04.html` 的「英文大約 4 個字母是 1 個 token」可以一起看。

## 要主線決定

沒有
