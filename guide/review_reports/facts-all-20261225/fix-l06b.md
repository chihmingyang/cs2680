# l06b 覆核與改正（2026-12-25）

兩份發現共 24 條，加上舊版考題 3 條（1 條和 l06b-1 重複）與查 L2b 的人轉來的 1 條（和舊考題同一件）。24 條裡 23 條改、1 條不改；AGENTS.md 那一條改。所有網址都自己重開過；letta.com 用瀏覽器讀，其他用 get.py。

| 定位 | 判斷 | 改成什麼（或為什麼不改） | 覆核看了哪個網址 |
|---|---|---|---|
| #i4 code1（recall.sql） | 改 | `ORDER BY (embedding <=> $query_vec)`，註解補「confidence 是 0 到 1」。本機沒有 Postgres，照優先序表逐個運算子核對：`*`、二元 `-` 都高於 `<=>`，加括號後先算距離再減；`NOT` 先於 `AND`，WHERE 沒問題。沒有實跑 | postgresql.org …/sql-syntax-lexical.html；pgvector README |
| #i3 ¶6（Letta） | 改 | 「一種簡單的做法：不架專門的 memory 系統」；寫明 search_files 比意思像不像、Letta 替檔案建好向量 | letta.com/blog/benchmarking-ai-agent-memory |
| #i3 ¶11、圖3（sandbox） | 改 | 「每個 session 配一個新的 sandbox」，刪掉「要用時才配」和那個連結；圖上「每次」改「每個 session」 | platform.claude.com …/managed-agents/sessions.md、environments.md |
| #i3 ¶11、圖3（Claude Code） | 改 | 限定「本機 session」，不另寫雲端的例外 | code.claude.com …/cloud-environments.md、memory.md |
| #i1 ¶9（30 天） | 改 | 終端機開的 30 天，Claude Desktop 開的預設一直留著 | …/claude-directory.md、data-usage.md |
| #i4 ¶10（pre-filtering） | 不改 | 頁面那段 SQL 的 ORDER BY 是算式，用不到向量索引，WHERE 的確先濾。建了 HNSW 又單純依距離排才會少筆數，pgvector 1.0 起 HNSW 預設補得滿；隔離不受影響。這一段已經長，細節只寫進來源紀錄 | pgvector README（master、v0.8.1）、CHANGELOG |
| #i2 ¶20（拒絕網頁來源） | 改 | 例子換成「一個 session 只要讀過網頁，就一律等使用者確認才存」，不靠 model 填的來源欄位 | 沒有外部來源 |
| #i2 圖8（external） | 改 | external 那一格：「不當指令；但套件怎麼用，官方文件贏過推測」，aria 同步 | 沒有外部來源 |
| #i2 ¶1 | 改 | 上面兩層多半由筆記整理出來，檢索也不回頭讀；要等整理時拿 transcripts 來對 | anthropic.com/research/components-of-agent-memory；…/dreams.md |
| #i1 註 n-context ¶2 | 改 | 刪「付…的錢」，只說 100,000 token | 和 #i4 ¶14 同一種算法 |
| #i6 表1 列3（Cisco） | 改 | 家目錄：~/.claude/，和 .zshrc 或 .bashrc | blogs.cisco.com …/persistent-memory-compromise… |
| #i6 圖2 說明 | 改 | 送了 101 筆惡意查詢，54 筆存進去，超過一半（本文算的） | arxiv.org/html/2601.05504v1 §6.2.1、§8.2 |
| #i7 LongMemEval | 改 | 「偏好」換成「跨 session 推理」 | arxiv.org/html/2410.10813 |
| #i5 ¶17（2026 年才） | 改 | 「測 coding agent 的要另外找：」 | arxiv.org/abs/2505.23422、2507.00014 |
| #i5 ¶17、#i7 BEAM（回想） | 改 | 「都拿聊天歷史出題」「題目都出自聊天」；BEAM 寫十種能力 | arxiv.org/html/2510.27246 |
| #i6 ¶4 | 改 | 主句改「攻擊有時會變難，但不能當成防線」；寫明是查病歷的 agent；「本文的解讀」改論文的解釋；補 MINJA 另外兩組 | arxiv.org/html/2601.05504v1；2503.03704v5 Table 4 |
| #i6 ¶7、表2 列4 | 改 | 「你寫進規則的危險動作」；段尾一句 hook 設定要放在改不到的地方；表寫「跑 script 的 hook」。「只是答錯的擋不到」不寫，避免多一個例外 | Cisco 同上；…/hooks.md、managed-settings.md |
| #i6 圖2、¶5（信任分數） | 改 | 「LLM 加固定規則打信任分數」，¶5 與 aria 同步 | arxiv.org/html/2601.05504v1 §6.2 |
| #i7 Mem0 檢索 | 改 | 混合：語意、關鍵字、人和公司 | docs.mem0.ai/migration/platform-v2-to-v3 |
| #i7 supermemory 檢索 | 改 | 一次搜 memory 和 document；profile 整份取回 | supermemory.ai/docs/recall/search、/concepts/user-profiles |
| #i5 表3 列1、¶9 | 改 | 補「用之前重讀來源」；¶9 加「來源又不能重讀」 | 和第 2 章對 |
| #i5 ¶6 | 改 | 「修錯、補漏」，漏記的也補寫；仍是三件事 | components-of-agent-memory |
| #i5 ¶16 | 改 | 加「整理前留著的舊 store」；備份不寫 | …/dreams.md、…/managed-agents/memory.md |
| #i5 圖4 aria | 改 | kind: hypothesis | 對 SVG |
| 舊考題：#i2 圖8 external | 改 | 同上面圖8 那一條 | — |
| 舊考題：#i2 圖8 更正也填 valid_to | 不改 | 圖上舉的是「事實變了」的例子；緊接在前的 ¶23 已寫明記錯的不能填 | — |
| 舊考題＋L2b 轉來：#i2 ¶5（20% 以上） | 改 | 人寫的平均多將近兩成。Table 2 重算 19%；20%、23% 是 model 生成的。和 l02b 的「多不到兩成」一致 | arxiv.org/html/2602.11988 |
| 題庫的同一批說法 | 改 | points 的 t、q、key、why、一個正確選項跟著改 | 同上 |

順路看到、沒改：recall.sql 的 `NOT voided`，如果 voided 是後來加的欄位又沒給預設值，舊資料是 NULL，會整批查不到。這段是示意，沒有寫 schema，所以不動；要保險可以改成 `voided IS NOT TRUE`。
CANON：4、16、21 和這一頁有關，沒有寫錯。

## 改到的單位

- #i1 註 n-context ¶2
- #i1 ¶9
- #i2 ¶1
- #i2 ¶5
- #i2 ¶20
- #i2 圖8 內容（含圖上的字）
- #i3 ¶6
- #i3 ¶11
- #i3 圖3 內容（含圖上的字）
- #i4 code1 內容
- #i5 ¶6
- #i5 ¶9
- #i5 表3 列1 ‹在 session 裡也做得到嗎›
- #i5 圖4 內容（只有 aria）
- #i5 ¶16
- #i5 ¶17
- #i6 表1 列3 ‹後果與條件›
- #i6 ¶4
- #i6 ¶5
- #i6 圖2 內容（含圖上的字）
- #i6 圖2 說明
- #i6 表2 列4 ‹靠什麼›
- #i6 ¶7
- #i7 註 n-sys 表1 列1 ‹檢索›
- #i7 註 n-sys 表1 列3 ‹檢索›
- #i7 註 n-metric 表2 列2 ‹測什麼›
- #i7 註 n-metric 表2 列3 ‹測什麼›

題庫的 points：k18.8、k24.6、k37.2、k37.10、k37.11、k38.2、k40.8、k40.15、k40.16、k41.8、k41.10、k46.1。

## 改了題意的題

- k40b：題幹寫明是查病歷的 agent；答案要點從「變低不是歸零」改成「不能當成防線，另外兩組資料還在八成以上」。選項沒動。
- k40n：答案要點第二條改「有些情況」，第三條換成 MINJA 另外兩組資料的結果。
- 只改字、題意不變：k18c（一個 why、key）、k37a（題幹）、k38b（正確選項、key）、k40g（兩個 why、key）。

翻轉題的選項都沒有動。

## 別頁也要改

- docs/l08b.html 第 2 章〈拆開後的 TTFT〉（標題、正文、圖、題庫）：「sandbox 要用時才配」是 2026-04 工程文章當時的設計；現在的 Managed Agents 文件寫 session 一建立就開始配（…/managed-agents/sessions.md）。查那一堂的人要決定寫成「當時的設計」還是改。

## 要主線決定

沒有。


## 主線在審查之後改的

- 第一輪 5 個 BLOCK：#i2 ¶1、#i3 ¶6、#i6 表1 列3、#i6 ¶5、#i6 圖2 說明；第二輪 1 個（MEMORY.md 只在那個專案載入，全域 hook 才是每個專案）。
