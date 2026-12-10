# L4 標題：舊 → 新（2026-12-10 至 12-11）

`id` 全部沒動。章名改 5 個（第 6–10 章照舊），小標 45 個全部改寫，沒有新切小標。
`python3 -I tools/outline.py lint l04`：改之前 12 個 warn，改之後 0 個。取捨的理由在 `guide/V7_DECISIONS.md` 的 L4。
修可讀性審查的 BLOCK 時又動了 8 個：第 5 章章名、2.4、5.2、5.3、5.4、6.6、6.7、9.6（理由在同一個資料夾的 `TRIAGE.md`）。

## 章名

| 章 | 舊 | 新 |
|---|---|---|
| 1 | 根本的限制：model 沒有記憶，每一圈整份重送 | Context 重送：model 沒有記憶，每一圈整份重送 |
| 2 | 最重要的判斷：做不好先查 context 和 harness，再換 model | Agent = Model × Harness：做不好先查 harness，再換 model |
| 3 | Context 的結構：十格裡，開頭不動才省得下來 | Context 的結構與 prefix cache：會變的往後放，開頭不動 |
| 4 | 管理的順序：能不進來，就不要進來 | Context engineering：還沒進來的，用 admission 與 offloading 擋在外面 |
| 5 | 已經進來的：先用規則刪，最後才摘要 | Transformation 與 compaction：先用規則刪，最後才寫摘要 |
| 6 | Tool 設計：tool 的輸出就是 context | （照舊） |
| 7 | Execution：shell 最強，保護全在 harness | （照舊） |
| 8 | Search：先 grep，名字猜不到才換 | （照舊） |
| 9 | Edit：失敗看不看得見，和省 token 一樣重要 | （照舊） |
| 10 | Prompt：招式會過期，原則不會 | （照舊） |

## 小標

| 節 | 舊 | 新 |
|---|---|---|
| 1.1 | 所以 context 有三種成本 | Context 的三種成本：錢、延遲、注意力 |
| 1.2 | 注意力的成本，兩組實驗量過 | 注意力的成本：Context Rot 與 Lost in the Middle 兩組實驗 |
| 2.1 | 倍數要連著條件讀 | Harness 改良的 2 倍差距：window 放不下時才有 |
| 2.2 | 本文的判斷：window 大了還是要管，理由換了 | 大 context window：放得下還是要管，舊內容會誤導 model |
| 2.3 | 怎麼查 | Trajectory 診斷：tool、control loop、context 都查過才換 model |
| 2.4 | Control loop 也是 harness 的工作 | Control loop：harness 用規則偵測停滯 |
| 2.5 | 評估時要固定 harness | Model 評估：harness 不固定，分不出差異來自哪一邊 |
| 3.1 | 兩件事要記 | Request 與 messages：model 只看得到這一份，harness 送出前可以改 |
| 3.2 | 順序不是隨便排的：cache 只認開頭 | Prefix cache 的比對：只認開頭，改一處後面全部重算 |
| 3.3 | 正式產品把「開頭不動」當第一條規則 | 保住 prefix cache 的做法：會變的往後放，Manus、Codex、Claude Code 都這樣做 |
| 4.1 | Admission：在門口把關 | Admission：tool 結果進 context 之前先篩 |
| 4.2 | Offloading：放在外面，要用再讀 | Offloading：原文存在 context 外面，只留 handle |
| 5.1 | Transformation：用規則改 messages | Transformation：dedup、observation masking、sliding window |
| 5.2 | 不呼叫 LLM，不等於免費 | Transformation 的代價：prefix cache 重建，與清掉後面要用的事實 |
| 5.3 | 本文的判斷：紀錄和 model 看到的東西要分開 | Trajectory 與 view：完整紀錄留著，model 只看編出來的 view |
| 5.4 | Compaction：LLM 當最後手段 | Compaction：摘要換掉原文，model 拿不回原文 |
| 5.5 | 為什麼是這個順序 | 策略的順序：admission、offloading、transformation、compaction，依 model 失去多少排 |
| 5.6 | Context 會怎麼壞：五種失敗 | Context 的五種失敗：poisoning、distraction、confusion、clash、drift |
| 6.1 | Model 眼中的 tool 只有三段文字 | Tool 定義：name、description、input_schema 三段文字 |
| 6.2 | 設計 tool 時最先要問的：輸出進了 context，下一步會更好嗎？ | Agent-computer interface：介面給太少、給太多都會掉分 |
| 6.3 | 五條原則 | Tool 設計的五條原則：少且正交、專用、輸出省 token、錯誤要能教、預設冪等 |
| 6.4 | 錯誤要能教 | Tool 的錯誤訊息：要寫出錯在哪、下一步怎麼改 |
| 6.5 | 預設冪等 | 冪等與 idempotency key：重試不會做兩次 |
| 6.6 | 那只給 shell 行不行 | 專用 tool 對只給 bash：證據不一致，看資料有沒有固定的結構 |
| 6.7 | Tool 的輸出不一定要進 context | Programmatic tool calling：model 寫程式呼叫 tool，結果先篩過才進 context |
| 7.1 | 五項各做什麼 | Shell tool 的五項保護：失敗訊號、輸出量、時間、預算、隔離 |
| 7.2 | 既然 shell 都做得到，為什麼還要專用的 read、edit tool？ | 專用的 read、edit tool：比 shell 多了輸出上限、自動放行、看得見的錯誤 |
| 8.1 | 先認識兩個字：字面與 symbol | 字面（lexical）與 symbol：grep 比字串，LSP 比有名字的東西 |
| 8.2 | 找法 1：grep 與 glob，依字面找 | Grep 與 glob：依字面找，不用索引 |
| 8.3 | 找法 2：semantic search，依意思找 | Semantic search：依意思找，要建索引 |
| 8.4 | 找法 3：repo map，依結構找 | Repo map：依結構找，給 model 一份 repo 的大綱 |
| 8.5 | 找法 4：extrinsic signal，程式碼以外的證據 | Extrinsic signal：stack trace 這類程式碼以外的證據 |
| 8.6 | 找法 5：LSP，依 symbol 找 | LSP：依 symbol 找定義與 reference |
| 8.7 | 為什麼先用 grep | Grep 與索引的成本：grep 每查一次付一次，索引先付建置成本 |
| 8.8 | Claude Code 選 grep，Cursor 兩個都要 | Grep 對 semantic search 的證據：Claude Code 選 grep，Cursor 兩個都用 |
| 9.1 | 改法 1：整檔重寫 | 整檔重寫：輸出最多，長檔會偏離原文 |
| 9.2 | 改法 2：unified diff | Unified diff：patch 靠行號與 context 行定位 |
| 9.3 | 改法 3：search/replace | Search/replace：用 old_string 定位，換成 new_string |
| 9.4 | 改法 4：AST 編輯 | AST 編輯：改的是語法樹，不是文字 |
| 9.5 | Search/replace 和 unified diff 差在哪 | Search/replace 對 unified diff：同樣的幾行出現兩次時誰會改錯 |
| 9.6 | 為什麼失敗的方式這麼要緊 | Edit tool 的失敗方式：fail fast 對 silent failure |
| 9.7 | 另一派：沒有行號的 diff | OpenAI 的 apply_patch：沒有行號、用內容定位的 diff |
| 10.1 | 哪幾招已經過期 | 過期的 prompt 技巧：chain-of-thought、persona、小費與威脅 |
| 10.2 | 不會過期的四條原則 | 不會過期的 prompt 原則：從簡單開始、分段、具體精簡、拆任務 |
| 10.3 | 招式為什麼會過期 | Prompt 技巧為什麼過期：補的是 model 當時的弱點 |
