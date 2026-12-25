## 過期｜#i5 ¶10（同一個說法還出現在：#i5 圖3 內容與圖上的字、#i5 圖3 說明、#i5 ¶7）
頁面寫：子目錄裡的 CLAUDE.md，和寫了 paths 的 rule，「要等它用 Read 讀到那些路徑的檔案才載入」；圖3「用 cat 讀檔、用 sed -i 或重導向改檔，三個安全網都會漏……子目錄的 CLAUDE.md 和 paths rule 不會載入」；圖3 說明「hook 和 CLAUDE.md 那兩列是公開 issue 裡使用者的回報」
來源說：現在 Read、Write、Edit 都會載入；用 cat、head、tail、sed -n、grep 看單一個檔（沒有 pipe、沒有重導向）也算讀，一樣載入。還會漏的是用 sed -i 這類 shell 指令改檔。CHANGELOG：2.1.288 補 Write／Edit，2.1.293 補 Bash 讀檔。　https://code.claude.com/docs/en/memory.md 、https://code.claude.com/docs/en/tools-reference.md 〈Edit tool behavior〉
為什麼不是我看錯：issue 的回報是 2.1.23x 到 2.1.268 的行為，當時對；#87971 裡 2026-10-13 有人在 2.1.296 重測，結果和現在的文件一致。hook 那一列現在官方也寫了：`Edit|Write` 的 hook 不會因為 Bash 改檔而跑（hooks-guide.md、hooks.md），不再只是使用者回報。
讀者會弄錯什麼：以為 agent 用 cat 讀檔就看不到子目錄的規則，把規則全搬到根目錄，或硬性禁止 Bash 讀檔；真正要防的只有「沒讀就直接用 shell 改」。
建議改成：
- ¶10「……和寫了 paths 的 rule（.claude/rules/ 裡的檔案），要等它讀或改到那些路徑的檔案才載入：用 Read、Edit、Write，或用 cat、head 看單一個檔，都算。沒讀過就直接用 sed -i 或重導向改檔，不會載入，它就看不到那些規則（memory，2026-12）」
- 圖3 第三列右格「看不到」改「cat 單一檔看得到；sed -i 改檔看不到」，左邊的「issue 回報」（hook、CLAUDE.md 兩列）改「官方文件」；圖的 aria-label 照改
- 圖3 說明「三列都依官方文件（checkpointing、hooks、memory，2026-12）」
- ¶7「其中三個只看專用的檔案 tool」改「其中三個主要看專用的檔案 tool，agent 改用 Bash 改檔就會漏」
把握：高

## 過期｜#i5 ¶3
頁面寫：「到 2026-11-06 為止，官方沒有回覆，文件也沒有提到。」
來源說：兩個 issue 到 2026-12-25 都還開著，留言裡看不到官方的人。但文件已經提到：hooks 和 settings-reference 都寫，auto 和 bypassPermissions 這兩種模式下，Claude Code 會指示 Claude 用 Bash 改檔，並在這時記錄 Bash 改了哪些檔。　https://code.claude.com/docs/en/hooks.md 〈PreToolUse 的 Bash〉、https://code.claude.com/docs/en/settings-reference.md 〈bashEditDiffEnabled〉
為什麼不是我看錯：文件的原句是 "only when Claude Code directs Claude to edit files through Bash"。它沒有解釋何時開、何時關，所以「由 flag 控制」仍只有使用者的說法。
讀者會弄錯什麼：以為這是沒有官方依據的傳聞，或以為只有 auto 會這樣；bypass 也一樣。
建議改成：「另一份回報說這段提醒由 feature flag 控制，所以不必發新版也能改。到 2026-12-25 為止，官方沒有在這兩個 issue 回覆；文件只順帶提到，auto 和 bypass 這兩種模式會指示 Claude 用 Bash 改檔（hooks，2026-12），沒有說什麼時候開或關。」後一句不動。
把握：高

## 過期｜#i2 ¶8
頁面寫：「Claude Code 的 plan mode（按 Shift+Tab 切換，只讀不改）就是做後者的；官方文件的建議是，一句話講得完的 diff 就跳過 plan（best practices，2026-11）」
來源說：(1) best practices 已經整頁改寫，沒有這個建議了；common-workflows、how-claude-code-works、costs 也找不到。(2) plan mode 通常擋 Edit、Write，但規劃時跑的 shell 指令仍可能改到檔案。(3) 2.1.346 起，全螢幕、夠寬的終端機裡 /plan 會開側欄：Shift+Tab 不再切到 plan mode，規劃時 Claude 照目前的模式可以改檔。　https://code.claude.com/docs/en/best-practices.md 、https://code.claude.com/docs/en/permission-modes.md 〈Analyze before you edit with plan mode〉〈Plan in a sidebar〉
為什麼不是我看錯：整頁 grep 過 one sentence、skip the plan、plan mode，best practices 都是零筆；「只讀不改」以前就是簡化，現在文件明白寫了 shell 指令是例外。
讀者會弄錯什麼：以為進了 plan mode 檔案就一定不會動，沒 commit 就讓它規劃；或引用一條官方已經拿掉的建議。
建議改成：「Claude Code 的 plan mode（按 Shift+Tab 切換；畫面有 plan 側欄的版本，改用 claude --permission-mode plan 開）就是做後者的：它先讀、寫出計畫，你同意了才動手。它擋的是 Edit、Write，規劃時跑的 shell 指令還是可能改到檔案（permission modes，2026-12）。一句話講得完的 diff，不必先看計畫（本文的判斷）。」
把握：高

## 過期｜#i8 ¶10（同一個說法還出現在：#i8 圖3 內容與圖上的字「context 快滿、剛做完一步嗎？」）
頁面寫：「Context……快滿時，Claude Code 會請 model 把舊對話寫成一段摘要，換掉原文」；同段「只在對話裡說過的事，摘要沒留就沒了」
來源說：現在的 1M model 預設在 400K 附近就自動壓，用 /autocompact 調；壓縮後原文還留在 transcript 檔，Claude 可以回去讀（CANON 3、21）。　https://code.claude.com/docs/en/model-config.md 〈Default auto-compact thresholds〉、https://code.claude.com/docs/en/checkpointing.md 〈Guide a summary〉
為什麼不是我看錯：「快滿」對 200K 的 model 還成立，但主流 model 都是 1M，400K 只有四成。有損這一點沒錯，錯的是「沒了」。
讀者會弄錯什麼：照圖3 等到「快滿」才自己 /compact，永遠等不到，自動壓縮會先在任務中間發生；掉了的測試結果也以為救不回來，不會叫 agent 去翻紀錄。
建議改成：
- ¶10「Context（……）長到一個門檻時（Claude Code 在 1M 的 model 上預設約 400K，用 /autocompact 調），Claude Code 會請 model 把舊對話寫成一段摘要……」；段尾「只在對話裡說過的事，摘要沒留，model 就看不到了；原文還在 transcript 檔，要叫它回去讀」
- 圖3 第四問「context 快到壓縮的門檻、剛做完一步嗎？」（放不下就用「對話很長了、剛做完一步嗎？」），aria-label 照改
把握：高

## 過頭｜#i7 ¶9
頁面寫：Read(…) 的 deny「也管 Bash 裡 Claude Code 認得的讀檔指令（cat、head、tail、sed）……自己開檔的 Python 腳本就擋不住，要完全擋住得開 sandbox」
來源說：文件列的漏洞有兩個，頁面少了第一個：沒寫出檔名的搜尋，例如在專案目錄跑 grep -r。補法也不只是開 sandbox：還要關掉「在 sandbox 外重試」。　https://code.claude.com/docs/en/permissions.md 〈What Read and Edit rules cover〉、https://code.claude.com/docs/en/sandbox-setup.md 〈Turn off unsandboxed retries〉
為什麼不是我看錯：macOS、Linux 上 Claude 搜尋就是用 Bash 跑 grep（CANON 7），這是最常發生的一條路，不是冷門的繞法。Sandbox 會套用 Read 的 deny 規則，但預設可以要求出 sandbox 重跑，auto 會由 classifier 直接放行；官方也寫明它不是 security boundary。
讀者會弄錯什麼：設了 deny 就以為 .env 的值進不了 transcript；agent 在專案根目錄搜一次 API_KEY，整行就印出來了。
建議改成：最後一句改「沒寫出檔名的搜尋（在專案裡跑 grep -r）和自己開檔的 Python 腳本就擋不住。要連這些都擋，得開 sandbox，並打開 Strict sandbox mode，不讓指令改到 sandbox 外面重跑；真正的 key 還是不要放在 agent 碰得到的地方」
把握：高

## 過頭｜#i6 ¶5
頁面寫：Bash(…)「只比指令的文字，不是安全邊界……真正限制行程的是 sandbox，也就是作業系統層級的隔離」
來源說：官方在 sandboxing 開頭就寫 Bash sandbox 也不是 security boundary，預設關；能決定 Claude 跑什麼指令的人繞得過，要限制 Claude Code 本身得用 container 或 VM（CANON 5）。　https://code.claude.com/docs/en/sandboxing.md
為什麼不是我看錯：sandbox 確實由作業系統限制行程，這半句對；但接在「規則不是安全邊界」後面，讀起來就是「sandbox 才是」。Agent Safety 那堂也寫它不是。
讀者會弄錯什麼：開了 sandbox 就放心讓 agent 處理不信任的 repo。
建議改成：「要讓作業系統來限制指令能寫哪裡、連哪裡，用 sandbox（預設關，How Claude Code Works〈sandbox〉）；官方寫明它也不是安全邊界，真正要隔離，用上表的 container 或 VM。」
把握：高

## 過頭｜#i9 ¶4
頁面寫：「每個 subagent 都從空的 context 開始」
來源說：一般的 subagent 看不到主對話，但啟動時會載入 CLAUDE.md 和 git status（內建的 Explore、Plan 不載入）。另一種叫 fork，帶著整段主對話開始，還共用 prompt cache；fork mode 預設開，Claude 會自己用。　https://code.claude.com/docs/en/sub-agents.md 〈What loads at startup〉〈Fork the current conversation〉（CANON 11）
為什麼不是我看錯：30K × 6 = 180K 的算例沒錯，前提是六個都得自己讀；錯在「每個」和「空的」。Multi-agent Workflows 那堂已經介紹過 fork。
讀者會弄錯什麼：以為派 subagent 一定要付重讀的錢，需要主對話 context 的工作也不會想到用 fork；或在 prompt 裡重抄一次 CLAUDE.md。
建議改成：「一般的 subagent 看不到主對話，只帶著 CLAUDE.md、git status 和派工的 prompt 開始，repo 要自己重讀（fork 例外，它帶著整段主對話）：假設讀懂一個小 repo 要讀 30K token……」
把握：高

## 過頭｜#i3 ¶2
頁面寫：「Agent Reliability〈檢查要真的抓得到〉引用的研究裡，agent 沒做成的任務裡，有 26% 宣稱自己成功」
來源說：26% 指拿編造的證據宣稱有結果或做完了，不含只是說錯的；宣稱成功的總比例至少是 26%。　https://arxiv.org/html/2607.09510 Finding 3.6（引文在 guide/sources/l06.md、notes/fact/out/l06-1.md，沒有再開一次）
為什麼不是我看錯：Agent Reliability 的頁面已經照這個改成「拿編造的證據宣稱自己成功」，這裡還是舊的說法。
讀者會弄錯什麼：以為四次失敗裡有三次 agent 會老實說沒做成；也看不出「它貼的輸出可能是編的」這一點，而這正是本章要看證據的理由。
建議改成：「……引用的研究裡，agent 沒做成的任務裡，有 26% 拿編造的證據宣稱自己成功」。前一句「錯的說法多半不是說謊」可以留。
把握：高

## 過期｜#i7 code1 內容（同一個說法還出現在：#i7 ¶8「例如接上 Notion……它通常要一個 token」、#i7 ¶10 的 ${NOTION_TOKEN}）
頁面寫：.mcp.json 用 npx 跑 @notionhq/notion-mcp-server，token 從 ${NOTION_TOKEN} 讀
來源說：這個套件的 README 開頭寫已不再積極維護，將來可能下架，請改用 Notion 代管的 remote MCP；那個用 OAuth 登入，不需要 token，也不需要 JSON 裡的設定。　https://github.com/makenotion/notion-mcp-server
為什麼不是我看錯：${VAR} 的寫法本身沒過期（mcp.md〈Environment variable expansion〉），過期的是拿 Notion 當「一定要放 token」的例子。Extending Claude Code 那堂接 Notion 已經用 https://mcp.notion.com/mcp。
讀者會弄錯什麼：照抄就裝了沒人維護的 server，還多放一個本來不必存在的長期 token。
建議改成：例子換成自己寫的 server，其他不動：`"tickets": { "command": "node", "args": ["./mcp/tickets.js"], "env": { "TICKETS_TOKEN": "${TICKETS_TOKEN}" } }`，¶10 的變數名跟著換；¶8 後半改「例如接上公司的工單系統，agent 就能查工單。每個外部系統由一個 server 程式提供。能用 OAuth 登入的（例如 Notion 官方的 remote MCP）優先用，不必放 token；其他的通常要一個 token 才能存取你的資料。」
把握：高

## 過期｜#i6 ¶3
頁面寫：「Claude Code 動手前問不問你，由權限模式決定；其中 bypass 這一種幾乎都不問，指令執行之前沒有人會看到」
來源說：互動 session 現在預設 auto（2.1.283 起），它也多半不問你，改由另一個 model 先審；bypass 是連這個審查都沒有。　https://code.claude.com/docs/en/permission-modes.md 〈Available modes〉〈Which mode a session starts in〉（CANON 8）
為什麼不是我看錯：同一章的圖4 自己寫「auto 可能直接放行」；這一段卻只點名 bypass，讀起來像其他模式都會問。
讀者會弄錯什麼：以為沒開 bypass 就會先被問，不加 ask、deny 規則；照預設值跑，/bin/rm 這種指令可能沒問過你就執行。
建議改成：「Claude Code 動手前問不問你，由權限模式決定：互動 session 預設的 auto 多半不問你，改由另一個 model 先審；bypass 幾乎都不問，也沒有那一層審查。兩種都一樣，指令執行之前你多半看不到。」
把握：高

## 過頭｜#i7 ¶11（同一個說法還出現在：#i7 圖1 內容「預設留 30 天」）
頁面寫：「用 claude project purge 刪掉一個專案的紀錄，或把保存期限 cleanupPeriodDays（預設 30 天）調短」
來源說：(1) 指令 2.1.288 起改名 claude purge，舊名還能用、會印提醒。(2) 它除了 transcript，也刪這個專案的 auto memory；可以先加 --dry-run 看清單。(3) cleanupPeriodDays 不管從 Claude Desktop 開（或最後在那裡繼續）的 session，那些 transcript 不論多久都留著，要另外設 desktopSessionCleanupPeriodDays。　https://code.claude.com/docs/en/claude-directory.md 〈Clear local data〉〈Cleaned up automatically〉
為什麼不是我看錯：CLI 開的 session 照頁面寫的做沒有問題；Desktop 的例外是 2.1.248 起的行為，文件單獨列了一條。
讀者會弄錯什麼：用 Desktop 的人調短期限，以為外洩的 key 過期就清掉了，其實一直在；跑 purge 的人連 Claude 記下的筆記也一起沒了。
建議改成：「用 claude purge 刪掉一個專案的紀錄（auto memory 也會一起刪，先加 --dry-run 看會刪什麼），或把保存期限 cleanupPeriodDays（預設 30 天）調短；從 Claude Desktop 開的 session 不照這個期限清，要另外設 desktopSessionCleanupPeriodDays。」圖1「預設留 30 天」只在 aria-label，改「從 CLI 開的預設留 30 天」。
把握：高

## 過頭｜#i9 code1 內容
頁面寫：`claude -w exp-cache`「建 .claude/worktrees/exp-cache，branch 是 worktree-exp-cache」；第二個「碰不到上一個的檔案」
來源說：路徑和 branch 名對。少了的前提：新的 worktree 預設從遠端的預設 branch（通常是 origin 的 main）開，不是你目前的 HEAD；要從本機的 HEAD 開，得設 worktree.baseRef 為 "head"。隔離擋的是檔案編輯和 git，shell 的 cp 或重導向還是寫得到外面。　https://code.claude.com/docs/en/worktrees.md 〈Choose the base branch〉〈How Claude Code enforces isolation〉
為什麼不是我看錯：例子的名字是 exp-cache、exp-routing，就是第 4 章「都從同一個 baseline 開出來」的實驗；第 4 章用 git worktree add … v8 指定了 baseline，這裡沒有。
讀者會弄錯什麼：baseline v8 還沒 push 時，用 claude -w 開的實驗裡沒有 v8 的改動，比出來的分數差就不是那一個改動造成的。
建議改成：第一行註解「建 .claude/worktrees/exp-cache，branch 是 worktree-exp-cache；從遠端的 main 開，沒 push 的 commit 不在裡面（要指定 baseline，用第 4 章的 git worktree add）」；第二行「另一個 terminal：另一個 worktree，改檔不會互相蓋掉」
把握：中

## 過頭｜#i3 ¶6
頁面寫：「只看 diff 的 agent 不知道作者的理由，就不會被那個理由說服」
來源說：reviewer 不共用作者的 context，從 diff 開始，需要的 context 自己去讀 repo；不是只看 diff（CANON 10）。　https://cognition.com/blog/multi-agents-working
為什麼不是我看錯：前一句「沒有共用 context 的 agent 看 diff」是對的，Multi-agent Architecture 也寫「從 diff 開始自己讀 code」；只有這一句把條件換成了「只看 diff」。
讀者會弄錯什麼：只把 diff 貼給 reviewer、不給它讀 repo，跨檔案的錯就抓不到。
建議改成：「沒看過那段對話的 agent 不知道作者的理由，就不會被那個理由說服；它從 diff 開始看，需要的再自己去讀 repo。」
把握：高

## 過頭｜#i5 ¶11
頁面寫：「一定要守的規則，寫在專案根目錄的 CLAUDE.md，它每次開工都會載入」
來源說：CLAUDE.md 是指引，Claude 可以判斷某條不適用；不能有例外的規則要用 hook、deny 規則或 managed settings。　https://code.claude.com/docs/en/best-practices.md 〈Enforce the rules that can't have exceptions〉
為什麼不是我看錯：這一段要講的是「怎樣保證載入」，那一半對；但「一定要守」配上 CLAUDE.md，把載入說成了遵守。Extending Claude Code〈確定性與機率性〉也說違反一次就出事的規則要寫成程式。
讀者會弄錯什麼：把「不准動 migrations/」這種規則只寫進 CLAUDE.md，就以為擋得住。
建議改成：「每次都要讓它看到的規則，寫在專案根目錄的 CLAUDE.md，它每次開工都會載入；看到不等於一定照做，不能有例外的，用 deny 規則或 hook 擋。」
把握：中

## 過頭｜#i3 ¶8
頁面寫：「Stop hook 在 agent 想結束時跑測試，沒過就不准停」
來源說：Stop hook 連續擋八次、中間沒有 tool call，Claude Code 就不理會下一次阻擋，讓它結束；上限用 CLAUDE_CODE_STOP_HOOK_BLOCK_CAP 調。　https://code.claude.com/docs/en/hooks.md 〈Stop input〉
為什麼不是我看錯：agent 每動一次手計數就歸零，所以平常確實擋得住；Extending Claude Code 的表也寫了這個上限。
讀者會弄錯什麼：長跑時把「它停了」當成「測試過了」，不再看證據，剛好是這一章要防的事。
建議改成：「……跑測試，沒過就叫它回去繼續做（連擋 8 次都沒有動手，還是會放它結束，所以停了不等於過了）。」
把握：中

## 過頭｜#i2 ¶3（同一個說法還出現在：#i8 ¶5「要求寫得模糊時，特別容易這樣（第 2 章）」）
頁面寫：「模糊的要求還讓 agent 跑得更久，因為它不知道做到哪裡可以停」
來源說：唯一的依據是課程統計「30 分鐘以上的 run 裡，來自模糊要求的占 13%／50%／69%」（slides/l11-notes.md p.46）。這是相關，沒有「模糊的要求裡有多少跑很久」可以比，也沒有講原因。
為什麼不是我看錯：同一頁 #i3 ¶2 引官方文件說的是反方向：沒有檢查，agent 會在「看起來完成」時就停；有明確條件的 /goal 反而會讓它跑更久（goal.md）。
讀者會弄錯什麼：拿跑多久判斷要求寫得清不清楚；看到它很快停下，就以為要求夠清楚。
建議改成：「模糊的要求有時還讓 agent 跑很久：它自己加範圍，回來時已經改了一大片；」後面「第 8 章講……」不動。#i8 ¶5 改「要求寫得模糊時，更容易這樣（第 2 章）」。
把握：中

## 過期｜#i8 ¶20
頁面寫：「官方文件說得更直接：同一個問題糾正超過兩次，context 裡就塞滿失敗的嘗試，用 /clear 清空對話……」
來源說：現在的文件是改了兩次還是錯，就 /clear，把學到的寫進新的 prompt，不要做第三次。　https://code.claude.com/docs/en/best-practices.md 〈Steer the session〉
為什麼不是我看錯：「超過兩次」是舊版的寫法（sources/l11.md 有舊引文）；同一章的圖3 寫的也是「修了兩次還不對」。
讀者會弄錯什麼：照字面會多試第三次，和圖3 對不上。
建議改成：「同一個問題糾正了兩次還是錯，context 裡就有兩次失敗的嘗試，用 /clear 清空對話，把學到的寫進新的 prompt 重來，幾乎都勝過再糾正第三次。」
把握：高

## 重開過的來源
- https://code.claude.com/docs/en/best-practices.md　整頁改寫過：「看起來完成」、要 evidence、第二個 session 當 reviewer 還在；「一句話跳過 plan」拿掉；兩次改不好就 /clear；CLAUDE.md 是 guideline
- https://code.claude.com/docs/en/checkpointing.md　只被 Bash 改過的檔案不追蹤；先被 Edit 過的會一起退；五個選項；摘要後原文還在 transcript
- https://code.claude.com/docs/en/memory.md 、https://code.claude.com/docs/en/tools-reference.md　子目錄 CLAUDE.md、paths rule：Read／Write／Edit 與單檔 cat、head 等會載入，sed -i 不會；@path 匯入；/memory
- https://raw.githubusercontent.com/anthropics/claude-code/main/CHANGELOG.md　2.1.288（Write／Edit 載入 rule；claude purge 改名）、2.1.293（Bash 讀檔載入）、2.1.334（400K）、2.1.319（可關 feature flag）
- https://github.com/anthropics/claude-code/issues/87575 、https://github.com/anthropics/claude-code/issues/87971　2026-12-25 都還開著，看不到官方回覆；#87971 有 2.1.296、2.1.346 的重測；bypass 也有同樣的提醒
- https://code.claude.com/docs/en/hooks.md 、https://code.claude.com/docs/en/hooks-guide.md 、https://code.claude.com/docs/en/settings-reference.md　Edit|Write 不管 Bash；auto／bypass 會指示用 Bash 改檔；Stop hook 連擋 8 次放行；disableBypassPermissionsMode 任何 scope 有效
- https://code.claude.com/docs/en/permissions.md　deny→ask→allow；/bin/rm、bash -c、git -C 比對不到；Read deny 管 cat 等，不管 grep -r 與自己開檔的腳本
- https://code.claude.com/docs/en/permission-modes.md　互動 session 預設 auto；ask 規則在 auto 也會問；plan mode 的 shell 例外與側欄
- https://code.claude.com/docs/en/sandboxing.md 、https://code.claude.com/docs/en/sandbox-setup.md 、https://code.claude.com/docs/en/sandbox-reference.md　預設關、不是 security boundary；strict mode；會套用 Read 的 deny 規則
- https://code.claude.com/docs/en/claude-directory.md　英文版讀得到了：明文、未加密、30 天、Desktop 例外、history.jsonl 不自動清、claude purge 刪什麼
- https://code.claude.com/docs/en/model-config.md 、https://code.claude.com/docs/en/context-window.md　1M model 預設約 400K 壓縮；壓縮後什麼會重新載入
- https://code.claude.com/docs/en/sub-agents.md 、https://code.claude.com/docs/en/env-vars.md　啟動時載入什麼、fork 預設開；深度 3、同時 64；DISABLE_AUTOUPDATER；CLAUDE_CODE_DISABLE_FEATURE_FLAGS 可停抓 flag（第 5 章做對照實驗時可用）
- https://code.claude.com/docs/en/headless.md　claude -p 現在會載入 CLAUDE.md，所以第 5 章的比法成立；文件說將來 -p 會預設 --bare（不載入），到時要重查；-p 預設從 Manual 開始
- https://code.claude.com/docs/en/worktrees.md　-w 的路徑與 branch 名；預設從遠端的預設 branch 開；隔離擋什麼、不擋什麼
- https://code.claude.com/docs/en/interactive-mode.md 、https://code.claude.com/docs/en/goal.md 、https://code.claude.com/docs/en/install.md 、https://code.claude.com/docs/en/cli-reference.md 、https://code.claude.com/docs/en/statusline.md　Esc 與排隊訊息、/goal、背景更新、--max-budget-usd 只在 -p、status line 有花費，都和頁面一致
- https://code.claude.com/docs/en/mcp.md 、https://github.com/makenotion/notion-mcp-server　${VAR} 展開；Notion 的本機 server 不再維護，改推 OAuth 的 remote MCP
- https://www.sonarsource.com/company/press-releases/sonar-data-reveals-critical-verification-gap-in-ai-coding/　2026-01-08；1,100+；96%、48%、42%、65%
- https://dev.to/gitguardian/the-state-of-secrets-sprawl-2026-ai-service-leaks-surge-81-and-29m-secrets-hit-public-github-2bgj　MCP 設定檔 24,008 個 secret；教學常叫人直接寫 key
- https://docs.pytest.org/en/stable/reference/exit-codes.html 、https://playwright.dev/docs/api/class-locatorassertions　exit code 1、5；toBeHidden 照實際可見與否判斷
- https://simonwillison.net/guides/agentic-engineering-patterns/　Linear walkthroughs 一章還在
