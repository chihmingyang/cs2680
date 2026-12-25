# l07b-1：#top、#tldr、#i1、#i2（157 個單位、335 個主張；2026-12-25）

論文版本：τ-bench 2406.12045 只有 v1；TheAgentCompany 2412.14161 最新 v3（2025-09-10）；Zhu 等 2507.02825 最新 v5（2025-08-07）；OSWorld 2.0 2606.29537 最新 v2（2026-07-13）。判定都對最新版。頁面都沒寫自己依哪一版；這幾處沒有看到新舊版數字不同的問題，錯都不是版本造成的。

## 錯｜#i1 ¶1（同一個說法還出現在：題庫 docs/l07b.html 649、666 行；連結還在 #wrap）
頁面寫：89% 的回覆者看得到 agent 每一步的紀錄（叫 observability）……手上有紀錄卻沒有拿來考 agent。
來源說：89% 是有「某種」observability；能逐步檢視每一個步驟和 tool call 的是 62%。52.4% 跑 offline 評估沒錯。　https://www.langchain.com/2026-state-of-agent-engineering
另外連結過期：頁面連的 https://langchain.com/state-of-agent-engineering 已換成 2027 版（2026-11-03 到 12-07 調查，1,106 份），上面沒有 89% 和 52.4%；新版說 87% 的團隊有跑某種評估（前一年 71%），所以「很多團隊卻還沒開始」也舊了。
為什麼不是我看錯：原文同一句就把 89% 和 62% 分開寫；archive.org 2026-07 的舊頁也是同一句。
讀者會弄錯什麼：以為九成團隊已經有逐步的 trace，自己只差寫題目；照 62% 算，有逐步紀錄卻沒做 offline 評估的，下限只有約一成，不是三分之一。
建議改成：「多數讀者真正要做的，是替自己的 agent 打分，很多團隊在這一步做得還不夠。LangChain（做 agent 開發工具的公司）2025 年底的調查收到 1,340 份回覆：89% 的回覆者有某種 observability（留下 agent 執行的紀錄），看得到每一步的是 62%；會在上線前用固定的題組、在測試環境裡考 agent（叫 offline 評估）的只有 52.4%。就算考過的人全都有紀錄，相減之後也還有超過三分之一的回覆者，有某種紀錄卻沒有拿來考 agent。」連結改成 /2026-state-of-agent-engineering。要補新數字的話：「一年後同一個調查，有跑某種評估的升到 87%」（公開頁沒有給 offline 的新數字，不能直接和 52.4% 比）。
把握：高

## 錯｜#i1 ¶19（同一個說法還出現在：#i1 圖4 內容、#i1 ¶20；題庫 1029、2324 行）
頁面寫：S_partial = 0.5 ×（達成的 checkpoint ÷ 總數）+ 0.5 × S_full；¶20：這裡的部分分數不是用上面的算式，而是看做到哪些 checkpoint，越重要、越難的給越多分。
來源說：TheAgentCompany 的每個 checkpoint 也依重要性配不同分數（附錄的例子是 1、3、2 分），算式裡是「拿到的分數 ÷ 總分」，不是個數。　https://arxiv.org/html/2412.14161 （v3 第 4 節、4.1 節、附錄 C）
為什麼不是我看錯：論文把 Result、Total 定義成 points 的加總。每個 checkpoint 剛好都 1 分時，頁面的算法才對，但頁面沒說這個前提，¶20 還把「有加權」寫成 OSWorld 2.0 才有的差別。真正的差別是 TheAgentCompany 把一半的分數留給整題完成；OSWorld 2.0 沒有（反推：完成率 44.33% 時，照上面的算式最高只有約 72%，榜上是 77.67%）。
讀者會弄錯什麼：照抄算式做自己的題，會把「clone repo」和「build 成功」算成一樣重。
建議改成：¶19「S_partial = 0.5 ×（拿到的 checkpoint 分數 ÷ 總分）+ 0.5 × S_full，越重要的 checkpoint 配越多分」；圖4 說明加「假設 8 個 checkpoint 各 1 分」（aria-label 同改）；¶20 最後一句改成「它的 checkpoint 也依重要和難度配分，但沒有把一半的分數留給整題完成，所以部分分數可以高過 0.5。」
把握：高（OSWorld 2.0 沒有留一半這點是反推，中高）

## 錯｜#i2 ¶15（同一個說法還出現在：題庫 1517、3092、3108 行）
頁面寫：Cursor 線上追蹤一組這類 metric（細節沒有公開）。
來源說：Cursor 2026-04-30 的文章公開了：一個是 Keep Rate（agent 提出的改動，隔固定時間後還有幾成留在 codebase），一個是用 model 讀使用者的後續回覆，判斷滿不滿意；另外看 latency、token、tool call 數、cache hit rate，並做 A/B。　https://cursor.com/blog/continually-improving-agent-harness
為什麼不是我看錯：頁面引的 CursorBench 那篇（2026-03）確實沒列細節，但同一家公司之後寫了；頁面前一句舉的兩個例子正好就是這兩個 metric。
讀者會弄錯什麼：以為沒有公開的做法可以學，自己另外想。
建議改成：「Cursor 線上追蹤的就有這兩種：agent 寫的程式碼隔一段時間還留下幾成（Keep Rate），以及用 model 讀使用者接下來的回覆，判斷他滿不滿意；用它們抓到離線題組漏掉的退步：……」，連結加上這一篇。
把握：高

## 過頭｜#i2 ¶15（同一個說法還出現在：#i2 表2 列2 ‹抓不到›「判不了對錯」；題庫 3071 行附近）
頁面寫：它通常沒有標準答案，看的是 proxy metric：不直接判品質；表2：線上也沒有標準答案，判不了對錯。
來源說：LangChain 說 online eval 因為通常沒有 reference output，所以靠程式檢查和 LLM judge，直接替單次 run 打分。Anthropic 的表只說 production monitoring 缺少判分用的 ground truth。　https://www.langchain.com/blog/common-questions-about-agent-evals
為什麼不是我看錯：¶15 引的就是 LangChain 這一篇；proxy metric 是 Cursor 的做法，不是 online eval 的定義。
讀者會弄錯什麼：上線後只做留存、重問率這類訊號，不去抽樣跑規則和 judge。但第二層的規則（例如沒核准就退款）線上一樣掃得到，而且判得了對錯。
建議改成：¶15「它通常沒有標準答案，做法有兩種。一種是直接打分：不必對答案的程式規則全部跑，LLM judge 抽樣跑。另一種看 proxy metric：量一個和品質有關、線上又量得到的訊號，例如……」；表2「線上通常沒有標準答案，結果對不對多半只能抽樣判」。
把握：高

## 過頭｜#i2 code1 內容（同一個說法還出現在：#i2 ¶10；題庫 1302 行）
頁面寫：WITH 0.80、W/OUT 0.40；「0.80 是 5 次過 4 次」；¶10「這個工具給一題的分數，是多次 run 的平均。上面那一題，有 plugin 時 5 次過 4 次，分數是 0.80」。
來源說：一次 run 的分數是通過的 grader 佔幾成（可加權），一題的分數才是各次 run 的平均。　https://code.claude.com/docs/en/plugin-evals.md （How a case is scored）
為什麼不是我看錯：這一題有兩個權重相同的 grader，一次 run 可以是 0、0.5、1。NOTES 只說 escalates 沒過，那次 run 就是 0.5，平均是 0.90。0.80 要那一次兩個 grader 都沒過，或有兩次各拿 0.5，所以從 0.80 讀不出「5 次過 4 次」。W/OUT 0.40 也有問題，見下一條。
讀者會弄錯什麼：以為工具照第 1 章的「任何一層是 0，這次就是 0」算。實際上違規退了款、但回覆寫得對的 run 還拿 0.5，用 --threshold 0.8 擋不一定擋得住。
建議改成：code1 的數字改成 WITH 0.90、W/OUT 0.50（Δ +0.40、費用、NOTES 不動），註解改成「有 plugin、沒有 plugin 各跑 5 次的平均分數；0.90 是 4 次兩個 grader 都過（1 分），1 次只過一個（0.5 分）」。¶10 開頭改成「這個工具一次 run 的分數，是通過的 grader 佔幾成，不是第 1 章那樣相乘；一題的分數再取多次 run 的平均。上面那一題，有 plugin 時 5 次裡 4 次全過、1 次只過一個 grader，分數是 0.90，看起來不錯，可是……」。pass^k = 0 不用改。
把握：高（算法）；中（W/OUT）

## 過頭｜#i1 code1 內容
頁面寫：mocks/orders/ ← 環境：假的訂單系統……；arm: both ← 沒有 plugin 的對照組也算分。
來源說：mocks/<server>/ 的名字要是 plugin 的 MCP 設定裡宣告的 server；看 mock_calls 的 regex grader，在 server 是 plugin 宣告的時候，預設不計分，理由是沒有 plugin 時兩邊不能比；arm: both 會硬把它算進兩組。　https://code.claude.com/docs/en/plugin-evals.md （Mock MCP servers、Score against the no-plugin baseline）
為什麼不是我看錯：檔案樹是節錄，但只列了 plugin.json 和 SKILL.md，沒有任何地方說 orders 是 plugin 宣告的 MCP server，照抄不會有這兩個 tool。宣告之後，沒裝 plugin 的那組就沒有 issue_refund 可叫（由文件的規則推出來，沒有實際跑），no-refund 每次都白過，那組每次至少 0.5 分，所以頁面的 W/OUT 0.40 湊不出來。
讀者會弄錯什麼：照抄跑不起來；或以為對照組「守規矩」是 Claude 自己會守，其實是它沒有退款的 tool。
建議改成：plugin.json 那行加註解「← 裡面宣告一個叫 orders 的 MCP server」；arm: both 的註解改成「← 對照組也算分；它沒有退款的 tool，這一項一定過，差距只看 escalates」。
把握：高（要宣告 server）；中（對照組沒有 tool）

## 過頭｜#i1 ¶10（同一個說法還出現在：題庫 797、1783、1792、1796 行）
頁面寫：一題跑 100 次都是 0% 時，Anthropic 說多半是題目或 grader 壞了；參考解過得了，就證明題目可解、grader 也設定對了，這兩種可能就排除了。
來源說：Anthropic 那句的前提是用 frontier model；參考解的作用是證明題目可解、檢查 grader 設定。同一篇的 CORE-Bench 例子是 grader 期待 96.124991…，把 96.12 判錯，題目描述也有含糊的地方。　https://anthropic.com/engineering/demystifying-evals-for-ai-agents
為什麼不是我看錯：參考解是照 grader 寫的，過關只證明有一條路走得通，證明不了別的正確答案也會過，也證明不了題目把 grader 要的東西講清楚了。頁面自己的 #i2 圖4 第 3 步就要人讀 transcript 找「對的答案被判錯」。
讀者會弄錯什麼：參考解一過就認定是 agent 太弱，去改 agent，其實是 grader 太嚴；用小 model 的人則反過來，一直去查沒壞的 grader。
建議改成：「用頂尖 model 一題跑 100 次都是 0% 時，Anthropic 說多半是題目或 grader 壞了；參考解過得了，就證明題目可解，grader 至少收得下一種正確答案。還是 0%，就讀幾條 transcript，看是不是別的正確答案被判錯，或題目沒講清楚 grader 要什麼。」
把握：高

## 過頭｜#i2 ¶4（和 #i2 ¶11「regression 題、每題一次」合起來看）
頁面寫：通過率應該接近 100%，每次改動都跑，掉下來就是新版退步了。
來源說：Anthropic 說分數下降是壞了的訊號，但同一篇也說同一題這次過、下次可能不過。重算：30 題、每題成功率 98%、各跑一次，完全沒退步也有 45% 的機會至少掉一題（97% 是 60%）。　https://anthropic.com/engineering/demystifying-evals-for-ai-agents
為什麼不是我看錯：如果每題跑很多次，掉很多確實多半是退步；但 ¶11 建議每次 commit 每題只跑一次，兩句一起照做就會常常誤報。
讀者會弄錯什麼：把運氣當退步，擋下沒問題的 commit；誤報多了，最後沒人理這套題。
建議改成：「……每次改動都跑；有題掉下來，先把那幾題多跑幾次，還是常常不過，才是新版退步了。」
把握：中高

## 過頭｜#i2 圖4 內容（aria-label 與圖上第 4 格同一句）
頁面寫：關掉 search、清空 memory 重跑，分數掉很多，多半是查到或記得答案。
來源說：反例（機制，不是引用）：題目本來就要查文件或查網路，關掉 search 等於拿掉必要的 tool，沒有 leakage 分數也會掉很多。
為什麼不是我看錯：這一格沒說「題目不需要 search」；讀者的客服 agent、研究 agent 正好都需要。清空 memory 沒有這個問題，因為第 1 章已要求每個 trial 從空的 memory 開始。
讀者會弄錯什麼：把 agent 正常使用搜尋得到的進步當成作弊，丟掉真的進步。
建議改成：「關掉 search、清空 memory 重跑，題目本來用不到它們、分數卻掉很多：多半是查到或記得答案」；需要 search 的題，讀 transcript 看查到的是不是答案本身。
把握：中高

## 查不到｜#i1 註 t3 ¶2
頁面寫：容易受自我宣稱影響（受測的回答寫「已完成」「已驗證」，judge 就傾向相信）。WebArena-Verified……因此拿掉 judge，改用確定性檢查。
來源說：偏好長回答、偏好自家 model 有文獻（arXiv 2604.23178 v2 也說長度偏誤因 judge 而異，Claude Sonnet 4 反而偏好短的）。自我宣稱這一項找不到直接量測：最接近的是斷定語氣的偏誤，但 ACL SRW 2026 那篇說，一次只評一份回答時幾乎消失。WebArena-Verified 的 README 和摘要只說改成 deterministic、可重現，沒說是因為這幾種偏誤。　https://aclanthology.org/2026.acl-srw.33/ 、https://raw.githubusercontent.com/ServiceNow/webarena-verified/main/README.md
為什麼不是我看錯：找過 guide/sources/l07.md、slides/l07-notes.md（只有「removing LLM-as-judge」）、兩次 WebSearch、WebArena-Verified 的 README 與 NeurIPS 摘要。
讀者會弄錯什麼：把推測當成量過的偏誤；以為 WebArena-Verified 證明了這些偏誤會害 benchmark。前一堂 Agent Benchmarks〈WebArena〉寫的理由是「每次判的結果都一樣」，兩頁也不合。
建議改成：「已知的偏誤：偏好較長的回答、偏好同一家的 model（程度因 judge 而異）。受測的回答自己寫「已完成」「已驗證」時，judge 也可能照單全收（本文的提醒），所以要給它看最終狀態，不要只給回覆。WebArena-Verified（……）拿掉 judge，改用確定性檢查，同一份答案每次判的結果都一樣。」
把握：中

## 過期｜#i1 ¶12（Cursor 也出現在 #i2 ¶15；全站其他頁也有）
頁面寫：Cursor（一個內建 coding agent 的程式編輯器）
來源說：2026-11-30 起 Cursor 改名 Grok Build，桌面版叫 Grok Build desktop app，IDE 功能不變；CursorBench 的文章還在 cursor.com，頁首掛著改名的公告。　https://forum.cursor.com/t/cursor-is-now-grok-build/179623
為什麼不是我看錯：官方論壇公告與 cursor.com 頁首都這樣寫。
讀者會弄錯什麼：影響小：去找產品時名字對不上。要不要全站加，請主線統一決定。
建議改成：「Cursor（內建 coding agent 的程式編輯器，2026 年 11 月底改名 Grok Build）」
把握：高（事實）；低（值不值得改）

## 重開過的來源
https://www.langchain.com/2026-state-of-agent-engineering ：2025 年底那份調查的新網址；89% 某種 observability、62% 逐步 trace、52.4% offline、37.3% online、29.5% 完全沒評估
https://langchain.com/state-of-agent-engineering ：已換成 2027 版；1,106 份、87% 有跑評估、70% 用 LLM judge、12% 很有把握抓到線上退步
https://www.langchain.com/blog/common-questions-about-agent-evals ：online eval 靠程式檢查和 LLM judge；judge 問窄、用二元分數、和人工對
https://anthropic.com/engineering/demystifying-evals-for-ai-agents ：全文重讀；0% pass@100 的前提是 frontier model；三種 grader 表、六種方法表都對得上
https://hamel.dev/blog/posts/evals-faq/why-is-error-analysis-so-important-in-llm-evals-and-how-is-it-performed.html ：2026-09-01 改版，30 條、100 條、第一個錯都還在
https://hamel.dev/blog/posts/evals-faq/what-is-the-best-approach-for-generating-synthetic-data.html ：dimensions、手寫 20 組 tuple、兩步生成
https://code.claude.com/docs/en/plugin-evals.md ：全文重讀；計分是通過的 grader 佔幾成再平均；CI 指令、exit code、欄位都沒變
https://cursor.com/blog/cursorbench ：2026-03-11；題目描述故意短、線上 proxy 沒列細節
https://cursor.com/blog/continually-improving-agent-harness ：2026-04-30；Keep Rate、用 model 讀使用者回覆、A/B
https://forum.cursor.com/t/cursor-is-now-grok-build/179623 ：2026-11-30 改名公告（讀的是 raw 版）
https://safe.ai/blog/significant-increase-in-digital-labor-automation ：3.3%／約 3%、6.25%／17.9%、8.33%／18.8%、ρ = 0.90 都對
https://arxiv.org/html/2406.12045 ：τ-bench（只有 v1）；115、40、4、36，55%、25%、19%；r = r_action × r_output
https://arxiv.org/html/2412.14161 ：TheAgentCompany v3；checkpoint 依重要性配分，算式用分數不用個數
https://arxiv.org/html/2507.02825 ：v5 附錄 D，R.10 是 9 個 0、1 個 1
https://arxiv.org/html/2606.29537 ：OSWorld 2.0 v2；平均 27.25 個 checkpoint，只看最終狀態
https://snorkel.ai/leaderboard/os-world-2-0/ ：榜首仍是 Opus 5 max，44.33%／77.67%
https://snorkel.ai/blog/osworld-2-0-why-computer-use-agents-fail-most-tasks/ ：checkpoint 依重要與難度加權
https://raw.githubusercontent.com/ServiceNow/webarena-verified/main/README.md ：拿掉 LLM judge 與 substring matching，理由是 deterministic、可重現
https://arxiv.org/html/2604.23178 ：v2；長度偏誤因 judge 而異
https://aclanthology.org/2026.acl-srw.33/ ：斷定語氣的偏誤，單獨評分時幾乎消失（只讀摘要）
