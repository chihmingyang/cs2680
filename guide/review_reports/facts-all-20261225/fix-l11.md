# l11 覆核與改正（2026-12-25）

17 條都覆核過，17 條都改；其中 3 條沒有照建議全補，例外只寫在 `guide/sources/l11.md`。另外順路改 1 處。這一頁沒有題庫。沒有增減段落、列、圖或表。`…/X` 是 https://code.claude.com/docs/en/X 。

| 定位 | 判斷 | 改成什麼 | 覆核看了哪個網址 |
|---|---|---|---|
| #i5 ¶10、¶7、圖3（圖上的字、aria、圖說） | 改 | 用檔案 tool 讀寫才載入，cat 看單一個檔也算，沒看過就用 sed -i 改不會載入。圖的右欄改成「用 Bash 改檔」，三列都標官方文件 | …/memory 、…/tools-reference 、…/hooks-guide 、…/checkpointing |
| #i5 ¶3 | 改 | 到 2026-12-25 官方沒有回覆這兩份回報；文件只順帶提到 auto 這類模式有時會要 Claude 用 Bash 改檔。bypass 只記在 sources（第 6 章才介紹） | …/hooks 、…/settings-reference ；issue #87575、#87971 的全部留言 |
| #i2 ¶8（plan mode） | 改 | 用 `--permission-mode plan` 開；先寫計畫、同意才改；規劃時的指令也可能動到檔案，先 commit。「一句話的 diff 跳過 plan」改標本文的判斷。側欄的版本只記在 sources | …/permission-modes 、…/best-practices |
| #i8 ¶10、¶14、圖3（字、aria） | 改 | 「快滿」改「長到一個門檻」「對話很長了」；¶14 補預設約四成就自動壓；摘要沒留的，要叫它回去讀 transcript | …/model-config 、…/checkpointing |
| #i7 ¶9（Read 的 deny） | 改 | 補 grep -r；要擋得開 sandbox，並設成不准到外面重跑 | …/permissions 、…/sandbox-setup 、…/sandbox-reference |
| #i6 ¶5（sandbox） | 改 | 預設關；也可能被繞過，真的要隔離用 container 或 VM | …/sandboxing |
| #i9 ¶4（subagent） | 改 | 「每個都從空的 context 開始」改「一般的看不到主對話，repo 要自己重讀」。fork 只記在 sources | …/sub-agents |
| #i3 ¶2（26%） | 改 | 拿編造的證據宣稱自己成功；前面補「但也有編造的」 | arxiv.org/html/2607.09510 |
| #i7 code1、¶8、¶10（Notion） | 改 | Notion 換成官方的 remote MCP（type http、https://mcp.notion.com/mcp，瀏覽器登入）。照主線決定；另外加一個自己寫的 server（tickets）示範 `${VAR}`，不然 ¶10、¶12 講的寫法沒有例子。設定檔去掉註解後 parse 得過，沒有連線 | github.com/makenotion/notion-mcp-server 、…/mcp |
| #i6 ¶3 | 改 | 互動 session 預設 auto，多半不問，由另一個 model 先審；bypass 連審查都沒有 | …/permission-modes |
| #i7 ¶11、圖1 aria（purge） | 改 | `claude purge` 會連 auto memory、你打過的 prompt、本機設定一起刪，不能復原，先加 --dry-run；Desktop 的 session 要另外設期限。這一段長了一倍多，因為工作單要求寫清楚刪什麼 | …/claude-directory 、…/settings-reference |
| #i9 code1（claude -w） | 改 | 補「從遠端的 main 開；baseline 還沒 push，就照第 4 章開」；「碰不到」改「不會蓋到」 | …/worktrees |
| #i3 ¶6（reviewer） | 改 | 沒看過寫程式那段對話；從 diff 看起，需要的自己讀 repo | cognition.com/blog/multi-agents-working |
| #i5 ¶11 | 改 | 每次都要讓它看到的規則放 CLAUDE.md；不能有例外的，再用權限規則擋 | …/best-practices |
| #i3 ¶8（Stop hook） | 改 | 沒過就叫它回去修；擋的次數有上限，停了不等於過了 | …/hooks 、docs/l06.html |
| #i2 ¶3、#i8 ¶5（模糊的要求） | 改 | 拿掉「跑得更久」的因果，改「可能一路加下去」；「特別容易」改「更容易」 | slides/l11-notes.md p.46 |
| #i8 ¶20 | 改 | 糾正了兩次還是錯就 /clear；紅字留在同一句，範圍縮短 | …/best-practices |
| 順路：〈回到開頭〉第 3 條 | 改 | 紀錄檔「一直留在硬碟上」改「會留在硬碟上」（預設 30 天後刪） | …/claude-directory |

## 改到的單位

- #i2 ¶3
- #i2 ¶8
- #i3 ¶2
- #i3 ¶6
- #i3 ¶8
- #i5 ¶3
- #i5 ¶7
- #i5 ¶10
- #i5 圖3 說明
- #i5 圖3 內容
- #i5 ¶11
- #i6 ¶3
- #i6 ¶5
- #i7 圖1 內容
- #i7 ¶8
- #i7 code1 說明
- #i7 code1 內容
- #i7 ¶9
- #i7 ¶10
- #i7 ¶11
- #i8 ¶5
- #i8 ¶10
- #i8 ¶14
- #i8 ¶20
- #i8 圖3 內容
- #i9 code1 說明
- #i9 code1 內容
- #i9 ¶4
- 〈回到開頭〉第 3 條

## 改了題意的題

沒有（這一頁沒有題庫）。

## 別頁也要改

沒有。用 purge、Notion 套件、plan mode「只讀不改」、快滿、26% 這幾個詞 grep 過全部頁面，沒有同樣的錯。

## 要主線決定

沒有。`guide/sources/l11.md` 有四筆舊紀錄被推翻（plan、糾正兩次、purge 改名、Notion 的例子與 auto mode 的提醒），因為只准 append，更正寫在新段落，沒有插回原行。

## 第一輪審查後

`notes/fact/review/l11.out.md`：3 個 BLOCK、6 個 NIT 都修。沒有增減段落、列、圖，沒有新的紅字（#i5 ¶3 的紅字跟著句子往前移，字沒改）。

| 定位 | 怎麼改 |
|---|---|
| BLOCK #i7 ¶9、#i6 ¶5 | 兩處一致：sandbox 限制指令寫得到哪、連得到哪；讀檔預設大多讀得到，要照 Read 的 deny 規則擋。「到 sandbox 外面重跑」的來歷放在 #i6 ¶5（指令失敗時 Claude 可以要求），#i7 ¶9 指回去。依據 …/sandboxing（寫、讀、連線各自的預設）、…/sandbox-reference〈Permission rules that change sandbox access〉（Read 的 deny 會套用到 sandbox 裡的指令） |
| BLOCK #i7 ¶11 | 寫明 purge 刪的是 Claude Code 替這個專案存的紀錄，不動專案裡的程式碼；「本機設定」改成 `~/.claude.json` 裡這個專案的設定；Desktop 的例外移到段尾。依據 …/claude-directory〈Clear local data〉：列出的刪除項目都在 ~/.claude/ 和 ~/.claude.json，沒有專案資料夾（文件沒有直接寫「不動程式碼」，是照清單判斷） |
| BLOCK #i9 code1 | 加一行 `cd .claude/worktrees/exp-cache`（第三個 terminal），註明下面兩行在這裡跑；dev server 加 `&`，不然下一行打不了 |
| NIT #i2 ¶8 | 「這三部分」改「終點、不變量、證據」；「一句話講得完的改動……（本文的判斷）」刪掉 |
| NIT #i5 ¶3 | 結論接到理由後面，官方有沒有回覆放後面 |
| NIT #i5 ¶7 | 「其中三個」改「這三個」 |
| NIT #i5 ¶11 | 不能有例外的「再加一層權限規則（它擋不住哪些寫法，見第 6 章）」，和 #i6 ¶5 一致；「checkpoint 不能取代 git」刪掉，checkpointing 的連結移到 #i5 圖3 說明 |
| NIT #i6 ¶3 | 結尾改成接下面的圖：prompts.py 救不救得回來，差在跑分前有沒有 commit |
| NIT #i8 ¶20、圖3（字、aria） | 時機統一：第二次修不好先要診斷，拿到後 /clear、重寫 prompt；「必要時」拿掉 |
| 最難讀的第 3 處 #i5 ¶10 | 改成先列會載入的（Read、cat、Edit、Write），再講 sed -i 不會 |

改到的單位：#i2 ¶8、#i5 ¶3、#i5 ¶7、#i5 ¶10、#i5 圖3 說明、#i5 ¶11、#i6 ¶3、#i6 ¶5、#i7 ¶9、#i7 ¶11、#i8 ¶20、#i8 圖3 內容、#i9 code1 內容。
