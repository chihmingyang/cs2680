# 全站正文對回原始來源（2026-12-25）

James：「先查證全站正文／正文逐句對回來源、有錯就改，題庫先不建」。

- `check-<頁>-<段>.md`：查證的人逐句開原始來源的紀錄，列出發現。
- `fix-<頁>.md`：另一個人重開來源覆核之後，每一條改成什麼、或為什麼不改。
- `read-<頁>…`：改過的單位換新的人做可讀性審查（最多兩輪），剩下的由主線修。
- `check-recap-a`、`check-recap-b`、`fix-recap-b`：〈回到開頭〉、lede、頁尾；這些段落不在前面的查證範圍，另外補查。
- 首頁由主線對過，沒有要改的。
- 有題庫的頁，跟著錯的觀念、題幹、選項、解說一起改；沒有題庫的頁沒有建。改過的題由沒看過答案的人作答；被指出題幹不夠清楚的再改過，那幾題改後沒有再請人作答。
- 舊的來源紀錄和這次不同時，以 `guide/sources/` 各檔的〈2026-12-25 全站正文查證〉那幾節為準。

## 沒有實際跑過、只對過文件或程式碼的

- Agent Reliability 的 Stop hook 只用模擬的輸入跑過；Agent Memory 的 `recall.sql`、Building Your Own 的 `claude plugin eval` 沒有跑。
- Harness Architecture 的 docker 指令、Cost Levers & Latency 與 Self-evolving Harnesses 的權限設定、10 Agent Pitfalls 的 Notion MCP（要登入）。
- 要 GPU 的：Kernel Optimization、Batching & Scheduling（統計 log 的格式照程式碼）、Multi-GPU Parallelism、Speculative Decoding、KV-cache Architectures 的啟動指令；Serving Systems 的 router 設定檔。

## 自動讀不到的連結

letta.com 三個、medium.com 兩個、doi.org 三個、uber.com 兩個：拒絕自動讀取，不是死連結。`docs.platform.qianwenai.com` 連瀏覽器都是 403，已換成 Qwen 文件站的頁面。
