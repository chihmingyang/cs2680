# l02 修正紀錄（2026-12-25）

25 條改 24 條、不改 1 條；另外順路改 3 處。每條都重開原始來源看過。照〈改完自己讀一遍〉重讀後又砍了一輪：例外最多留一個，其餘寫在 `guide/sources/l02.md`。

| 定位 | 改／不改 | 改成什麼（或為什麼不改） | 覆核看了哪個網址 |
|---|---|---|---|
| #i4 ¶7（同：#i4 圖4、#i4 code2、#i5 圖1、#i5 ¶5） | 改 | 設了 strictAllowlist 才只放行列出的網域，沒設就看 permission mode。圖上只寫「設成只准連清單上的網域」，不放 key 名。code2 改成個人設定檔，加 failIfUnavailable、network 兩段 | https://code.claude.com/docs/en/sandbox-reference 、https://code.claude.com/docs/en/settings-reference |
| #i2 ¶11（同：#i4 ¶6、¶10、¶11） | 改 | 「換哪一種寫法都出不去」→「換寫法沒有用」；「真正不靠判斷」→「不看指令怎麼寫、直接限制行程」；「邊界守住」→「越界的動作先擋」。不是 security boundary 這件事只在 #i4 ¶11 講一次：惡意 repo 可能繞過，放進 container 或 VM | https://code.claude.com/docs/en/sandboxing |
| #i4 ¶12 | 改 | 刪「個人改不掉」；只設預設的 mode 鎖不住，要再設 disableAutoMode 這類 key | https://code.claude.com/docs/en/managed-settings |
| #i1 ¶4（同：#i1 圖2 說明） | 改 | 回覆裡可能有一個或好幾個 tool call，也可能只有文字；圖說補「這裡一圈只叫一個 tool」 | https://platform.claude.com/docs/en/agents-and-tools/tool-use/parallel-tool-use 、同目錄 handle-tool-calls |
| #i3 圖1（同：#i1 圖4、#i1 ¶6 標題、#i1 code2） | 改 | tools 移到 system 上面，欄位標籤、aria-label、code 的順序一起換；兩格本來同色，沒有編號 | https://platform.claude.com/docs/en/build-with-claude/prompt-caching |
| #i3 ¶10（同：#i3 ¶1、¶6、圖6、滑桿、code2） | 改 | 「快滿」→「長到一個門檻」；1M 的 model 門檻預設在 40 萬 token 附近。小標「滿了」→「太長」 | https://code.claude.com/docs/en/model-config |
| #i3 表1 列5（同：#i3 ¶12） | 改 | 只留最近修改的 5 個檔案的路徑，內容要再讀一次（v2.1.345 起） | https://code.claude.com/docs/en/context-window |
| #i4 表1 列2（同：#i1 code1、圖2、滑桿、#i3 圖1、圖2） | 改 | Bash 的 grep、find（Windows：Grep、Glob）；例子改成 Bash(grep …)。6 次 model call、5 次 tool 不變 | https://code.claude.com/docs/en/tools-reference |
| #i2 ¶9、表1 列2 | 改 | 刪「一定載入」；例外放段尾：用 sed -i 這類 shell 指令改檔不會觸發 | https://code.claude.com/docs/en/memory |
| #i1 ¶9 | 改 | 「接近翻倍」→ context 壓得很小時，只換 harness，解題數變成 1.7 倍（20,480 token，43 → 72 題） | https://arxiv.org/html/2608.26218 |
| #i4 ¶3、圖1 | 改 | 「規則永遠先於 mode」→ deny、ask 永遠先於 mode，allow 大多也是 | https://code.claude.com/docs/en/permission-modes |
| #i4 code1（同：#i5 圖2） | 改 | Read 和 cat 都讀不到，自己開檔的腳本擋不住；圖2 改成 deny 規則加 sandbox | https://code.claude.com/docs/en/permissions |
| #i1 註 d1 ¶1 | 改 | 「只要換」→「先換」，補推理內容要原樣送回去 | https://platform.claude.com/docs/en/build-with-claude/thinking/reference/tool-use、https://developers.openai.com/api/docs/guides/function-calling |
| #i3 ¶8、code1、圖5 | 改（中） | 只在圖5 說明補「寫入 cache 的加價沒有算」。算式、圖、表不動：CANON 4 允許當成假設，結論不受影響 | https://platform.claude.com/docs/en/build-with-claude/prompt-caching |
| #i1 圖4、code2（同一則） | 改（中） | 「和 prompt 在同一則」「第 0 則」→「messages 開頭，排在 prompt 前面」。有些 model 上是獨立一則，只寫在 sources | https://code.claude.com/docs/en/glossary |
| #i1 code2（全部在） | 改（中） | 「tool 定義全部在」「內建 tool」→「核心 tool」 | https://code.claude.com/docs/en/agent-sdk/tool-search |
| #i3 表1 列1 | 改（中） | 左欄改「一開始就載入的 tool 定義」；ToolSearch 載入的會不見，只寫在 sources | https://code.claude.com/docs/en/agent-sdk/tool-search |
| #i3 ¶11、圖6 滑桿 | 改（中） | 刪「不可逆」；原文只留在磁碟上的對話紀錄，不會自己回到 context | https://code.claude.com/docs/en/checkpointing 、https://code.claude.com/docs/en/how-claude-code-works |
| #i5 code1 | 改 | --bare 補「要先設 ANTHROPIC_API_KEY」 | https://code.claude.com/docs/en/headless |
| #i5 表1 列3 | 改（中低） | 「不會」→「不會直接影響」 | https://www.anthropic.com/engineering/claude-code-auto-mode |
| #i4 表2 列1 | 改 | 「要靠 git 救」→「只有 commit 過的能用 git 救回來」 | git 的行為；CANON 9 |
| #i1 註 d1 表1 列3 | 不改（中） | 新 model 的 messages 中途可以放 role: system，但讀者照 user / assistant 寫不會出錯，補上只多一個例外；寫在 sources | https://platform.claude.com/docs/en/build-with-claude/mid-conversation-system-messages |
| #i5 ¶2 | 改（中） | 「各自回報接近零」→「多數回報接近零」 | https://arxiv.org/abs/2510.09023 |
| #i3 圖8 說明 | 改（低，字數相近） | 「無從檢查」→「光看摘要看不出來」 | https://code.claude.com/docs/en/sub-agents.md |
| #i1 註 n-token ¶2 | 改（中） | 查不到來源，刪「年初常見的還是 256K」 | 無 |
| 順路：#i1 註 n-token ¶1 | 改 | 英文一個單字 1.3 到 1.8 個 token | CANON 13（官方頁沒找到對應的句子，沒有另外查證） |
| 順路：#i3 圖1 紅字 | 改 | 刪「大約 12 頁文件」，寫明 7,850 是 TOOLS 以外的合計 | https://code.claude.com/docs/en/context-window |
| 順路：題庫 k18c key | 改 | 「最後一章會補」→ Extending Claude Code〈Plugin〉（mod 已搬到那一堂） | 頁面自己 |

## 改到的單位

- #i1 code1 內容
- #i1 註 n-token ¶1
- #i1 註 n-token ¶2
- #i1 圖2 說明
- #i1 圖2 內容
- #i1 圖2 滑桿
- #i1 ¶4
- #i1 ¶6
- #i1 圖4 內容
- #i1 code2 內容
- #i1 ¶9
- #i1 註 d1 ¶1
- #i2 ¶9
- #i2 表1 列2 ‹擋得住嗎›
- #i2 ¶11
- #i3 ¶1
- #i3 圖1 內容
- #i3 圖2 內容
- #i3 ¶6
- #i3 圖5 說明
- #i3 ¶10
- #i3 圖6 內容
- #i3 圖6 滑桿
- #i3 ¶11
- #i3 表1 列1
- #i3 表1 列5 ‹Compaction 之後›
- #i3 ¶12
- #i3 code2 內容
- #i3 圖8 說明
- #i4 表1 列2 ‹Tool›
- #i4 圖1 內容
- #i4 code1 內容
- #i4 ¶3
- #i4 ¶6
- #i4 圖4 內容
- #i4 ¶7
- #i4 ¶10
- #i4 code2 內容
- #i4 ¶11
- #i4 表2 列1 ‹它實際碰得到什麼›
- #i4 ¶12
- #i5 圖1 內容
- #i5 ¶2
- #i5 圖2 內容
- #i5 表1 列3 ‹網頁裡夾帶的指令影響得到它嗎›
- #i5 ¶5
- #i5 code1 內容

## 改了題意的題

- k15b：原題問被摘要掉的原文「找不找得回來」，正解「做不到」。磁碟上的對話紀錄還有原文，所以改問「還在 context 裡嗎」，正解「不在」；選項開頭的「做得到／做不到」跟著改成「還在／不在」。沒有再跑閉卷。
- 正確選項換了字、題意沒變：k2c、k3a、k3c、k12a、k16b、k21e。k24c 題幹多「直接」兩字；x1 題幹「context 滿過一次」→「compaction 過一次」。

## 別頁也要改

- l02b 第 138 行（前情的 Compaction）：「Context 快滿時」→「太長時」（l03b 第 139 行已經有人改好）。l04（#i5-4 與圖「快滿時」）、l05 第 172 行、l06b 題庫 4025 行、l11 第 739 行也寫快滿時；l04 和 l05 是泛稱，可以不動，l11 講的是 Claude Code，要改。
- l02b 題庫 2778 行的 closed_ok 引了 l02 k22b 的舊選項「個人改不掉」，那個選項早就不是這樣寫。只是註記，不影響讀者。
- `docs/dag.json`／`docs/dag.html` 還是舊小標「context 滿了換成摘要」，主線要重跑 `tools/dag.py`。

## 要主線決定

- 〈Subagent〉「全新的 context」不含 fork（帶著整段主對話開始）。l02b 的修正紀錄把它列給這一頁；25 條裡沒有，讀者照主句做也不會出錯，所以沒改。要不要補由主線決定。

## 第一輪審查後

6 個 BLOCK 全改，9 個 NIT 改 7 個。段落、列、圖的數量不變。

| 定位 | 怎麼修 |
|---|---|
| BLOCK #i1 圖4 | 圖說補半句：skill 是寫給 model 的操作說明，全文用到才載入（第 2 章）。圖本身沒動 |
| BLOCK #i1 註 d1 ¶1 | 「推理內容」→ 有些 model 在 tool call 前面附的一段推理（thinking）；補為什麼要原樣送回：改掉或漏掉其中一段，API 可能報錯。題庫 k5.3、k5b key 同步 |
| BLOCK #i2 ¶11 | 例子從刪 build/ 換成刪 ~/.ssh（和 #i4 圖4 同一個），寫明它不在准寫的目錄裡，兩種寫法都刪不掉。題庫 k10.2、k10a 題幹與 key 同步 |
| BLOCK #i4 code1 | 註解改兩行：Claude Code 認得 cat 這類讀檔指令，會比它要讀的路徑；腳本自己開檔看不出來，要開 sandbox 才擋得住。題庫 k18.7 同步 |
| BLOCK #i4 ¶11 | 繞法照官方文件講一句：誘導 Claude 把指令拿到 sandbox 外面重跑；要連 Claude Code 一起關住，用 container 或 VM |
| BLOCK #i5 圖2 | 「deny 規則加 sandbox」→「deny Read(./.env)，開 sandbox」；#i4 表2 列1 改成「其他檔案要寫進 Read 的 deny 規則才讀不到」，兩邊一致。題庫 k21.8、k24.3、k24a key、x2 key 同步，k24a 題幹沒動 |
| NIT #i1 code1（同：圖2、滑桿、code2） | 3 failed → 1 failed（-x 遇到第一個失敗就停） |
| NIT #i1 ¶4 | 「逐一…再送一次」→ 全部做完再把結果接上、送下一次 |
| NIT #i2 ¶9 | 刪掉 sed -i 的例外（留在 sources），題庫 k7.6 同步 |
| NIT #i3 圖1 | skill 放名稱和描述，MCP tool 只放名稱；題庫 k11.1、k11a key 同步 |
| NIT #i4 ¶3 | 寫明只有 Edit、Write 改的檔案退得回，shell 指令刪掉的不行；題庫 k18.6 同步。「allow 大多也是」不動，例外在章末查閱 |
| NIT #i4 code2 | 補主詞 Claude Code；「跳出 sandbox」→ 指令失敗時不准改到外面重跑 |
| NIT #i5 code1 | 說明寫「三種寫法選一種」 |
| NIT #i3 表1 列5、#i4 表1 列2 ‹做什麼› | 不改：第一個照官方原文就是「最近修改」，沒有說只讀過的怎麼辦；第二個不會讓人讀錯 |


## 主線在審查之後改的

- #i4 ¶3、圖3、n-modes 表1 列6：ask 規則在 bypassPermissions 裡照樣會問（permission-modes 文件〈Actions no mode auto-approves〉），dontAsk 裡直接拒絕；題庫三處同步。
- #i4 ¶11：官方文件說 sandbox 不是安全邊界，到外面重跑只是其中一招；上面那行設定擋得住這一招，不保證沒有別招。
- #i5 code1：三種寫法各擋哪條路寫進註解，別人的 repo 用第一種。
