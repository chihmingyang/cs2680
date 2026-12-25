# l02b 覆核與改正（2026-12-25）

35 條發現都覆核過：30 條改（2 條只改一部分），5 條不改（原句沒錯，例外只記在 `guide/sources/l02.md`）。第一輪補的例外太多，照 FIX.md〈改完自己讀一遍〉又砍過一次，下表是砍完的結果。另依 CANON.md 改 2 處。所有網址都自己重開過；`…/X` 是 https://code.claude.com/docs/en/X 。

| 定位 | 判斷 | 改成什麼 | 覆核看了哪個網址 |
|---|---|---|---|
| #i2 ¶8、#i1 前情列10（sandbox） | 改 | 不能靠比對寫法，要限制指令碰得到什麼；惡意的 repo 仍繞得過 sandbox，不可信的 repo 放 container 或 VM。前情列補「預設關」、沒列出的網域由 permission mode 決定。兩個設定 key（細節只記在 sources） | …/sandboxing 、…/sandbox-reference 、…/settings-reference |
| #i2 ¶8（git） | 改 | 整句拿掉（第一輪審查後） | git 的一般行為；CANON 9 |
| #i1 圖1、n-tree ¶1（hooks 合併） | 改 | 圖上、圖說、aria、查閱都寫清單和 hooks 會合併 | …/hooks 、…/settings |
| #i1 ¶12（Guardrails） | 改 | 最多約 14 個百分點、只量特別挑出來的 58 題、單看哪一種規則檔都不顯著；GitHub 隨機抽的和作者手寫的一樣好 | arxiv.org/html/2604.11088 |
| #i2 code1、#i1 code1（args） | 改 | 兩處都加 `"args": []`；從頁面抽出來實跑，路徑有空格回 2 | …/hooks |
| #i2 code3、¶6（jq） | 改 | `jq -er … || { …; exit 2; }`；實跑：沒有 jq、JSON 壞掉、空輸入都回 2，npm test 回 0 | …/hooks |
| #i2 表2 列3、¶6（Stop） | 改 | 連擋 8 次都沒有 tool call 就會放它結束；onFailure 對 Stop 沒有作用。〈回到開頭〉「結束不了」改「會被擋回去繼續做」 | …/hooks 、…/hooks-guide |
| #i1 表2 列2（ETH） | 不改 | 原句（+2.4、不顯著）沒錯；Claude Code 沒有進步只記在 sources | arxiv.org/html/2602.11988 |
| #i1 code4（/context） | 改 | `/context all` | …/memory 、…/commands |
| #i1 n-tree ¶1（AGENTS.md） | 改 | 補 CLAUDE.local.md；/config 的設定（細節只記在 sources） | …/memory |
| #i2 圖1 圖上的字 | 改 | PreToolUse 在每個 tool call 執行前觸發，可以擋下它 | …/hooks |
| #i2 表1、¶2（handler） | 改 | 欄名「結果確定嗎」；五種都會觸發，差在由誰判斷；mcp_tool 在啟動時略過（細節只記在 sources） | …/hooks |
| #i2 圖1 說明（34 個） | 改 | 拿掉精確數字 | …/hooks（重數 35） |
| #i1 ¶1、前情列2（session） | 改 | 新對話看不到以前的；一段對話從頭到尾是一個 session。--resume（細節只記在 sources） | …/sessions |
| #i1 前情列6（fork） | 改 | 看不到你和主 agent 的對話；fork（細節只記在 sources） | …/sub-agents ；CANON 11 |
| #i3 code1 | 改 | 註解寫明設了那一行 description 不進 context | …/skills |
| #i6 圖2（create_release） | 改 | aria 拿掉 mcp__github__ 前綴，圖說寫明是示意、官方 server 沒有這個 tool | github-mcp-server 的 README、release-preparation/SKILL.md |
| #i4 圖2、code1、查閱表1（create_issue） | 改 | 換成 issue_write，input 加 method | 同一個 repo 的 README、docs/feature-flags.md |
| #i4 ¶5 | 改 | 要先登記；你在 claude.ai 接過的服務會自動帶進來 | …/mcp |
| #i5 code2 | 改 | 加官方 marketplace 那一行；project 仍要每個人自己裝 | …/plugins/install |
| #i4 查閱 圖1（gateway） | 改 | 共用一把憑證時才分不出使用者 | docs.aws.amazon.com …/gateway-outbound-auth.html |
| #i4 ¶12 | 改 | 補「只測了一個任務」；沒有用 tool search（細節只記在 sources） | arxiv.org/pdf/2608.08654（全文） |
| #i3 ¶9、¶15（索引那行指示） | 改 | 補「叫 model 先查文件」 | vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals |
| #i3 ¶9（AGENTS.md） | 改 | 只寫「類似 CLAUDE.md 的常駐檔」，拿掉「Claude Code 也讀」；讀的條件在 n-tree | …/memory |
| #i3 ¶16 | 改（部分） | 刪掉 Vercel 那半句，標「本文的推論」，「通常只有一兩句」；1,536 字元的上限不寫，避免變長 | Vercel 同上、…/skills |
| #i3 圖2 說明、#i5 ¶6 | 改（部分） | ¶6 限定 model 能自己觸發的；圖說維持原樣，最少用的 skill 只剩名稱（細節只記在 sources） | …/skills 、…/plugins |
| #i3 ¶5 | 改 | 合計最多 25,000，較早用的 skill 可能整份不見 | …/skills ；CANON 17 |
| #i3 ¶1 | 不改 | allowed-tools 補進來會收回主句；只記在 sources | …/skills |
| #i3 表1 列2 | 不改 | 「不能」夠準；訊息裡提到 /名稱 的細節很少人會踩到 | …/skills |
| #i4 ¶10 | 改 | 輸入是結構化的 JSON；有些 server 的輸出也是 | modelcontextprotocol.io …/2026-07-28/server/tools |
| #i4 查閱 表1 列2 | 不改 | 原句是 MCP 規格的說法，沒錯；@ 引用只記在 sources | …/mcp |
| #i4 查閱 ¶7 | 改 | 「差別在」改「只是」；server 也能提供 skill（細節只記在 sources） | …/mcp |
| #i5 ¶1、¶5 | 改 | 只是打包；¶5「才需要 plugin」改「才要包成 plugin」。LSP、mod（細節只記在 sources） | …/tools-reference 、…/plugins/mods/overview |
| #i6 表1 列6 | 改 | 句尾補：換寫法仍可能繞過，寫入的憑證也不要給 agent | …/permissions |
| #i6 表1 列2 | 不改 | 選 MCP 沒錯；Jira 的 CLI 只記在 sources | developer.atlassian.com …/jira-workitem-view |
| #i1 前情列10（managed，CANON 6） | 改 | 「個人改不掉」改成「優先於個人的設定」 | …/managed-settings |
| 題庫的同一批說法 | 改 | points 的 t、key、why 跟著上面改；k30c 一個誘答「來挑」改「來寫」 | 同上 |

CANON 7（Grep、Glob）、8（預設 mode）、16（auto memory）：這一頁沒有寫錯，沒有改。

## 改到的單位

- #i1 ¶1
- #i1 註 n-l02 表1 列2 ‹一句話›
- #i1 註 n-l02 表1 列6 ‹一句話›
- #i1 註 n-l02 表1 列10 ‹一句話›
- #i1 圖1 說明
- #i1 圖1 內容
- #i1 code1 內容
- #i1 ¶12
- #i1 code4 內容
- #i1 註 n-tree ¶1
- #i2 圖1 說明
- #i2 ¶2
- #i2 表1 列1 ‹結果確定嗎›
- #i2 表1 列2 ‹結果確定嗎›
- #i2 表1 列3 ‹結果確定嗎›
- #i2 表1 列4 ‹結果確定嗎›
- #i2 表1 列5 ‹結果確定嗎›
- #i2 code1 內容
- #i2 code3 內容
- #i2 表2 列3 ‹回 exit 2 的意思›
- #i2 ¶6
- #i2 ¶8
- #i3 code1 內容
- #i3 ¶5
- #i3 ¶9
- #i3 ¶15
- #i3 ¶16
- #i4 圖2 說明
- #i4 圖2 內容
- #i4 code1 內容
- #i4 ¶5
- #i4 ¶10
- #i4 ¶12
- #i4 註 n-mcp-detail 表1 列1 ‹例子›
- #i4 註 n-mcp-detail ¶7
- #i4 註 n-mcp-detail 圖1 內容
- #i5 ¶1
- #i5 code2 內容
- #i5 ¶5
- #i5 ¶6
- #i6 表1 列6 ‹為什麼不是別的›
- #i6 圖2 說明
- #i6 圖2 內容
- #i2 圖1 圖上的字
- 〈回到開頭〉第 2 條

## 改了題意的題

第一次交件時沒有；審查後 k39b 的正確選項換了，見最後〈第一輪審查後〉。

## 別頁也要改

交件前重新 grep 過（別的 agent 正在改這幾頁，行號會動）：

- l03b 前情（135 行）：「從開啟 Claude Code 到關掉是一個 session」，同這頁的改法。
- l04 第 919 行：只寫每個 skill 5,000 token，沒寫合計 25,000（l03b 已經有人補了）。
- l06b 第 321 行、題庫 1804、4080、4084 行：把「費用平均多 20% 以上」說成人寫的說明檔；論文裡那是 model 生成的，人寫的最多多 19%。

l02 的〈Subagent〉寫「全新的 context」沒提 fork，照新規則不必補；換寫法、git 還原那幾句已經有人改了。

## 要主線決定

- `guide/sources/l02.md` 的舊紀錄（13、49、69、79、102 行的事件數、專家挑的規則、jq 的缺口）被推翻，因為這次只准 append，更正寫在新段落，沒有插回原行。

## 第一輪審查後

`notes/fact/review/l02b.out.md`：2 個 BLOCK 都修，7 個 NIT 修 6 個。

| 定位 | 怎麼改 |
|---|---|
| BLOCK #i1 前情列2 | 「每次只提議一個動作」改成「每次回覆可以提議一個或好幾個動作，一個動作叫一個 tool call」，和 l02 對齊 |
| BLOCK #i2 ¶8 | 防刻意繞過直接寫「把 Claude Code 放進 container 或 VM 跑」；sandbox 只留一句：不夠，因為對方可以讓 Claude 到 sandbox 外重跑指令。commit 和網域兩句拿掉。依據 https://code.claude.com/docs/en/sandboxing 的警告框（2026-12-25 重開） |
| NIT #i1 前情列10 | 「沒列出的網域」改「設定裡沒列出的網域」 |
| NIT #i1 ¶12 | 先說「試了幾種規則檔，都比完全不給好」，後面的「哪一種」才指得到東西 |
| NIT #i2 表2 列3 | 補主詞：Claude 沒再呼叫 tool、連續被擋 8 次，就能結束 |
| NIT #i4 圖2 | 「結構化結果」改「傳回結果」（圖上的字、aria、步驟⑤ 的說明） |
| NIT #i4 ¶12 | 「同一組的兩邊用同一個 harness 和 model」 |
| NIT #i5 code2 | project 寫進這個 repo 的設定，但不會替隊友下載，每個人仍要自己裝。依據 https://code.claude.com/docs/en/plugins/install 〈Choose an install scope〉 |
| 不改 #i2 ¶6 | 「放行」緊接著的圖就寫了「照常走權限檢查」，不會讀錯 |

題庫同步：k30.8、k37.2、k39.4、k46.3、k48.4、k51.3，x5 的處理 (2)。k39b 的正確選項從「不看寫法的 sandbox」改成「container 或 VM 的隔離」，題幹和誘答沒動，沒有再跑閉卷（closed_ok 寫明了）。k28c、k48a 沒碰。
