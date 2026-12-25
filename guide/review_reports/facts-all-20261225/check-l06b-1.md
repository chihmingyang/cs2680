## 錯｜#i4 code1 內容（recall.sql）
頁面寫：`ORDER BY embedding <=> $query_vec`，下一行接 `- 0.1 * confidence`
來源說：PostgreSQL 的運算子優先序裡，二元的 `-` 高於「其他運算子」，`<=>` 屬於後者。所以這句會被讀成 `embedding <=> ($query_vec - 0.1 * confidence)`，也就是拿向量減一個數字；pgvector 的 `-` 只有向量減向量，執行會報錯。pgvector 自己的例子都加括號：`1 - (embedding <=> '[3,1,2]')`。　https://www.postgresql.org/docs/current/sql-syntax-lexical.html 、https://raw.githubusercontent.com/pgvector/pgvector/master/README.md
為什麼不是我看錯：圖說寫「示意」，但示意的是資料表，不是運算順序；換行和註解不影響 SQL 怎麼解析。這裡沒有 Postgres 可以實跑，是照文件的優先序表判斷的。
讀者會弄錯什麼：照抄會報錯；也學不到「距離減掉加分」要先算距離。
建議改成：`ORDER BY (embedding <=> $query_vec)`，其餘不動。順帶：這裡的 confidence 要是數字，第 3 章的例子存的是 "medium"，可在註解寫「confidence 存成 0 到 1 的數字」
把握：高

## 過頭｜#i3 ¶6
頁面寫：「量過最簡單的做法：不架 memory 系統，只給 agent 檔案和 grep、search_files 等檔案工具。這樣的 agent 在 LoCoMo……的分數是 74.0%。這只說明最簡單的做法也跑得起來」
來源說：Letta 的檔案上傳後會自動切開、算 embedding；search_files 就是 semantic search，而且實驗規定 agent 一定要先呼叫它。原文："automatically parsed and embedded to enable semantic (vector) search"　https://www.letta.com/blog/benchmarking-ai-agent-memory
為什麼不是我看錯：頁面列了 search_files 這個名字，但沒說它是向量搜尋；同一章 ¶10 又說檔案「只能一份一份讀、逐字找」，讀者會以為 74.0% 是純檔案加 grep 拿到的。
讀者會弄錯什麼：以為本機 markdown 加 grep 就有這個分數，拿它當「先用檔案」的證據；其實底下有一個 vector index。
建議改成：「只給 agent 檔案，和 grep、search_files（Letta 替檔案建好向量，用意思搜尋）等檔案工具」；後句改「這只說明不架專門的 memory 系統也跑得起來」
把握：高

## 過期｜#i3 ¶11（圖3 內容的左格是同一段的另一半，見下一條）
頁面寫：「Managed Agents 的 session 跑在雲端，sandbox……要用時才配一個（Harness Architecture〈拆邊界的理由〉），每次配到的是新的一個，上一個裡面的檔案讀不到」
來源說：現在的文件寫，session 一建立就開始配 sandbox，第一次呼叫 tool 不必等；每個 session 有自己的一個，session 之間不共用檔案。　https://platform.claude.com/docs/en/managed-agents/sessions.md 、https://platform.claude.com/docs/en/managed-agents/environments.md
為什麼不是我看錯：「要用時才配」出自 2026-04 的工程文章，當時對；文件後來改了。「每次配到新的」照字面是每次使用，文件是每個 session 一個，圖3 畫的也是一個 session 一個。
讀者會弄錯什麼：以為同一個 session 裡下一次跑指令就換 sandbox、檔案不見了，把暫存檔也搬進 memory store。
建議改成：「sandbox（執行 model 寫的 code 的隔離 container）是每個 session 配一個新的，別的 session 的檔案讀不到」，刪掉「要用時才配」和那個連結。Harness Architecture〈拆邊界的理由〉也用「要用時才配」解釋 TTFT 變快，那是那篇文章當時的設計，查那一堂的人要另外看
把握：中（「要用時才配」過期：高；讀者會誤解成每次使用：中）

## 過頭｜#i3 圖3 內容（同一個說法還出現在：#i3 ¶11、圖3 圖上的字「Claude Code：同一台電腦」）
頁面寫：「Claude Code 的每個 session 都在同一台開發者的電腦上跑，記憶寫成本機檔案，下一個 session 就讀得到」
來源說：Claude Code 也有雲端 session（網頁、`claude --cloud`、排程），每次配一台新的 VM，只帶 repo 的內容，使用者電腦上 `~/.claude/` 的檔案不會過去；auto memory 存在 `~/.claude/projects/`，文件只說「本機 session 預設開」。　https://code.claude.com/docs/en/cloud-environments.md 、https://code.claude.com/docs/en/memory.md
為什麼不是我看錯：圖說標了「兩個產品的對照是本文的判斷」，但「每個 session 都在同一台電腦上」是事實句。文件沒有一句直接講雲端 session 的 auto memory，是從存放位置推的。
讀者會弄錯什麼：開雲端 session 時，以為本機累積的筆記它讀得到。
建議改成：¶11 改「Claude Code 在你的電腦上跑時，每個 session 都在同一台電腦上（雲端 session 不算）」；圖不必動，圖上標題改「Claude Code：本機 session」更準
把握：中

## 過期｜#i1 ¶9
頁面寫：「期限可能很短：Claude Code 的 transcripts 存在本機，預設只留 30 天。」
來源說：30 天只管從終端機這類地方開的 session。從 Claude Desktop 或 Cowork 開（或最後在那裡接著做）的 session，v2.1.248 起不限期，要另外設 `desktopSessionCleanupPeriodDays` 才會刪。　https://code.claude.com/docs/en/claude-directory.md 、https://code.claude.com/docs/en/data-usage.md
為什麼不是我看錯：來源紀錄是 2026-11-13 查的，只記了 `cleanupPeriodDays`；今天兩頁都寫了這個例外。
讀者會弄錯什麼：用桌面版的人以為對話 30 天後自動刪掉，這一段講的正好是隱私和保存期限。
建議改成：「期限可能很短：Claude Code 的 transcripts 存在本機，從終端機開的 session 預設只留 30 天（從 Claude Desktop 開的不限期）」
把握：高

## 過頭｜#i4 ¶10
頁面寫：「scope 和 validity 要當過濾條件，排在 vector search 之前（叫 pre-filtering）……用 SQL 加 pgvector……寫，差別在 WHERE 和 ORDER BY」
來源說：寫在 WHERE 不等於先濾。用了 HNSW、IVFFlat 這類近似索引時，pgvector 是掃完索引才套 WHERE，符合條件的只有一成時，預設設定平均只剩 4 筆；要開 iterative scan 才會繼續補。1.0.0（2026-12-08）起 HNSW 才預設開。　https://raw.githubusercontent.com/pgvector/pgvector/v0.8.1/README.md 、https://raw.githubusercontent.com/pgvector/pgvector/master/CHANGELOG.md
為什麼不是我看錯：下面那段 SQL 的 ORDER BY 是算式，用不到向量索引，所以在那一句裡 WHERE 的確先濾；問題在讀者把它當成通則。隔離不受影響，別人的記憶還是出不來，少的是筆數。
讀者會弄錯什麼：資料變多、替 embedding 建了 HNSW 之後，以為 WHERE 保證 top-k 補得滿，結果正是本段警告的「濾完就不夠了」。
建議改成：句尾接「（建了 HNSW 這類近似索引，pgvector 會掃完索引才套 WHERE，1.0 以前要自己開 iterative scan 才補得滿）」
把握：中

## 過頭｜#i2 ¶20
頁面寫：「例如寫入記憶的那段程式，直接拒絕來源是網頁的內容，model 怎麼判斷都寫不進去」
來源說：沒有外部來源，這是舉反例。Model 讀了網頁，用自己的話寫成一條筆記再呼叫寫入；程式收到的是 model 寫的字，來源欄位如果由 model 填，它可以填 inferred 或 user_said。第 6 章的 Unit 42 案例走的就是這條路：網頁裡的指令經過 session 摘要進了 memory。
為什麼不是我看錯：第 6 章寫「摘要也算寫入路徑，一樣要過這一關」，但靠的是「規則」，也沒說程式怎麼知道一句話來自網頁。少了這個前提，「怎麼判斷都寫不進去」不成立。
讀者會弄錯什麼：只檢查 source 欄位是不是網頁，就以為 injection 寫不進 store。
建議改成：「例如寫入記憶的那段程式，直接拒絕來源是網頁的內容（來源由程式標，不由 model 填；這個 session 讀過網頁，model 改寫出來的也算），model 怎麼判斷都寫不進去」
把握：中

## 過頭｜#i2 圖8 內容（同一條規則還出現在：圖8 圖上的字「衝突時比來源，同一等級才比新舊」）
頁面寫：「inferred：model 從對話推測他偏好 SGLang，不蓋過前兩者。external：別人寫的網頁、第三方套件的 README 和文件，信任最低，不當指令」「衝突時比來源，來源同一等級才比新舊」
來源說：沒有外部來源，這是舉反例。兩條講的是第三方套件怎麼用（例如 vLLM 某個參數的名字），一條是 model 推測的，一條來自官方文件。照圖比來源，推測贏過官方文件。
為什麼不是我看錯：¶25 的例外只處理「repo 現在的樣子」和偏好，沒有處理套件本身的事實。external 排最低的理由是「不當指令」，那是能不能命令 agent，不是內容準不準。上次查舊版時報過，現在的字沒變；同時報的「更正也填 valid_to」，¶23 已經補上，不再報。
讀者會弄錯什麼：照這張圖寫衝突規則，model 猜錯的參數會蓋過官方文件，之後每個 session 都照錯的做。
建議改成：external 那一格補半句：「裡面的指令不照做；講套件本身怎麼用時，官方文件仍贏過 inferred」
把握：中

## 過頭｜#i2 ¶1（和 #i3 圖6 內容、#i5 圖3 說明矛盾）
頁面寫：「上面兩層的整理和檢索平常都從筆記出發，不會每次回頭讀 transcripts。」
來源說：Anthropic 的分層圖裡，dreaming 每次都從 transcripts 出發，箭頭直接指到上面每一層；dreams 的輸入也是一個 store 加 1 到 100 個 session 的紀錄。　https://www.anthropic.com/research/components-of-agent-memory 、https://platform.claude.com/docs/en/managed-agents/dreams.md
為什麼不是我看錯：檢索那一半是對的；錯在「整理」。同頁 #i5 圖3 的圖說自己寫「dreaming 從 Transcripts 往上寫其餘三層」。
讀者會弄錯什麼：把背景整理做成只讀筆記，這樣記錯的那條永遠對不出來，只會被整理得更整齊。
建議改成：「檢索平常只讀筆記和上面兩層；整理如果也只從筆記出發，筆記寫錯了、少了欄位，錯會一路帶到上面。要在整理時回頭拿 transcripts 來對（第 5 章），才修得了。」（取代「上面兩層的整理……才修得了」兩句半）
把握：中

## 過頭｜#i1 註 n-context ¶2
頁面寫：「一條 2,000 token 的記憶，送 50 圈就要付 100,000 token 的錢。」
來源說：token 數對，價錢少了前提。有 prompt caching 時，重複的開頭讀 cache 只收 0.1 倍、第一次寫入收 1.25 倍：2,000×1.25＋49×2,000×0.1，約當 12,300 token 的錢，差 8 倍。　https://platform.claude.com/docs/en/build-with-claude/prompt-caching.md
為什麼不是我看錯：#i4 ¶14 對同一種算法註明「沒有算 prompt caching」，這裡沒有。不是每個 harness 都用 caching，所以是少了前提，不是算錯。
讀者會弄錯什麼：把常駐記憶的租金高估好幾倍，為了省錢搬走該常駐的規則。
建議改成：「送 50 圈就要付 100,000 token 的錢（沒算 prompt caching 的折扣）」
把握：低

## 重開過的來源
https://www.anthropic.com/research/components-of-agent-memory　全文加每張圖的 alt：四層、CL-Bench 12 個分數、−0.234／−0.150／−0.020、13→48／54→61／53%、2M→128M dreaming tokens、24 項（9 項要判斷或計算）、10 份 115KB 對 203KB、41／57→57／57、6 頁 9 連結，頁面都對
https://www.letta.com/blog/benchmarking-ai-agent-memory　get.py 是 403，用瀏覽器讀到：檔案自動 embed、search_files 是 semantic search、規定先呼叫；74.0%、Mem0 graph 版 68.5%
https://docs.mem0.ai/migration/platform-v2-to-v3　LoCoMo 91.6（原 71.4）
https://redis.io/blog/how-to-decide-if-your-ai-agent-needs-a-memory-service/　2026-12-11；檢核表五項，頁面用的是前兩項
https://www.langchain.com/blog/your-harness-your-memory　2026-04-11；說 memory 不是獨立服務，但限定「現階段」，以後可能改變
https://code.claude.com/docs/en/memory.md　四種 type、200 行或 25KB、modified 是寫入時間、接近上限提醒合併、檔案留到有人改；「本機 session 預設開」
https://code.claude.com/docs/en/claude-directory.md　transcripts 預設 30 天；Desktop 與 Cowork 的不限期（v2.1.248 起）
https://code.claude.com/docs/en/data-usage.md　同上的例外
https://code.claude.com/docs/en/cloud-environments.md　雲端 session 每次新 VM，`~/.claude/` 不帶過去
https://code.claude.com/docs/en/sub-agents.md　subagent 的 memory 欄位有自己的目錄（user／project／local）
https://platform.claude.com/docs/en/managed-agents/memory.md　掛在 /mnt/memory/、同一套檔案工具、每次改動留 version、access 可設 read_only；仍是 beta
https://platform.claude.com/docs/en/managed-agents/sessions.md　建 session 就開始配 sandbox
https://platform.claude.com/docs/en/managed-agents/environments.md　每個 session 一個自己的 sandbox，不共用檔案
https://platform.claude.com/docs/en/managed-agents/dreams.md　仍是 research preview；1 到 100 個 session、輸入不動、輸出可用可丟
https://sdtimes.com/ai/new-in-claude-managed-agents-dreaming-outcomes-and-multiagent-orchestration/　2026-05-06；可自動更新，也可先審
https://arxiv.org/html/2602.08316　Table 4、5：26.26／34.34／22.22%、$0.79／0.85／0.91、match 36.36%
https://arxiv.org/html/2602.11988　v3：摘要把兩種檔合起來說 20% 以上；人寫的 +2.4%（p=0.21）、成本 Table 2 重算平均 +19%。結論不變，所以 #i2 ¶5 這次判 OK（上次查舊版報過，把握低）
https://arxiv.org/html/2606.05661v1　CL-Bench 論文 A.4：答對才有分，1 減「探索查詢數÷15」，0 到 1；所以分數不是答對率。論文 40 題，Anthropic 的圖是 30 題
https://martinfowler.com/articles/bitemporal-history.html　actual／record history；更正掉的薪水 never true
https://www.postgresql.org/docs/current/sql-syntax-lexical.html　二元 - 高於其他運算子
https://raw.githubusercontent.com/pgvector/pgvector/master/README.md　只有向量減向量；ORDER BY 是算式就用不到索引
https://raw.githubusercontent.com/pgvector/pgvector/v0.8.1/README.md　近似索引是掃完才濾
https://raw.githubusercontent.com/pgvector/pgvector/master/CHANGELOG.md　1.0.0（2026-12-08）HNSW 預設開 iterative scan
https://platform.claude.com/docs/en/build-with-claude/prompt-caching.md　cache read 0.1 倍、5 分鐘寫入 1.25 倍
