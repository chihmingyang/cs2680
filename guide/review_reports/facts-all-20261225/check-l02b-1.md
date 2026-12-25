# l02b-1 查證結果：不是 OK 的（#top、#tldr、#i1、#i2）

2026-12-25 查。157 個單位；下面 15 條，同一件事出現在幾處的併成一條。

## 過頭｜#i2 ¶8（sandbox 防得住惡意與 prompt injection；同一個說法還出現在：#i1 註 n-l02 表1 列10 ‹一句話›。l02 的 #i2 ¶11、#i4 ¶6、¶7、圖4、#i5 ¶5 也有，不在我的範圍）
頁面寫：防惡意或防 prompt injection，要靠不看寫法的 sandbox……它不比對指令，直接限制指令寫得到哪些目錄、連得到哪些網域。（表1 列10：只能寫工作目錄，只能連你列出的網域。它不看指令怎麼寫，所以換寫法也出不去。）
來源說：官方文件現在在 sandbox 頁最前面放警告："Bash sandboxing isn't a security boundary."，並說能影響 Claude 跑什麼指令的人（例如惡意 repo）繞得過，其中一條路是叫 Claude 在 sandbox 外重跑；要真的限制，用 container 或 VM。沒列出的網域預設也不是連不出去：由 permission mode 決定，Manual 和 acceptEdits 問你，auto 交給 classifier，bypassPermissions 直接連；設 sandbox.network.strictAllowlist 才一律拒絕。跳出 sandbox 重跑預設也開著，auto mode 可以不問你就核准；設 allowUnsandboxedCommands: false 才關掉。　https://code.claude.com/docs/en/sandboxing.md 、https://code.claude.com/docs/en/sandbox-reference.md 、https://code.claude.com/docs/en/sandbox-setup.md
為什麼不是我看錯：「sandbox 不看指令寫法」這一點是對的，它也確實比字串比對難繞。但頁面把它當成防惡意的答案，官方說的正好是這個情境不能靠它。l02 的設定範例有 allowUnsandboxedCommands: false，這一堂沒有提，讀者看不到這個前提。
讀者會弄錯什麼：開了 /sandbox 就放心讓 agent 讀不可信的 repo 或網頁，不設嚴格模式，也不用 container。
建議改成（#i2 ¶8）：防惡意或防 prompt injection，不能靠比對指令：sandbox（How Claude Code Works〈Sandbox〉）不看寫法，直接限制指令寫得到哪些目錄、連得到哪些網域，比 hook 難繞得多；但官方文件說它不是安全邊界，惡意的 repo 仍可能讓 Claude 在 sandbox 外重跑指令，所以要設 allowUnsandboxedCommands: false 和 strictAllowlist: true，真的不可信的內容放進 container 或 VM 跑。
建議改成（表1 列10）：Sandbox 用作業系統限制 agent 跑的 shell 指令：預設只能寫工作目錄和暫存目錄；連沒列出的網域、或到 sandbox 外重跑，要經過你或 permission mode 核准。它不看指令怎麼寫，所以換寫法沒有用。
把握：高

## 過頭｜#i2 ¶8（刪錯了靠 git 救回來）
頁面寫：工作目錄裡的檔案它不擋，刪錯了靠 git 救回來。
來源說：git 只還原得了 commit 過（或 add 過）的內容。Agent 這個 session 剛改、還沒 commit 的部分，和 .gitignore 裡的檔案（.env、本機資料）都救不回來。Sandbox 裡的指令還寫得到 .git 資料夾的一部分。　git 的一般行為；https://code.claude.com/docs/en/sandbox-reference.md〈Git data written inside the sandbox〉
為什麼不是我看錯：前後文都沒有「先 commit」這個前提，而這一段講的正是 rm -rf 這類整個目錄刪掉的情況。
讀者會弄錯什麼：以為不 commit 也有退路，讓 agent 在有未 commit 改動的目錄裡放手刪。
建議改成：工作目錄裡的檔案它不擋，刪錯了只有 commit 過的部分能用 git 救回來，所以放手讓 agent 做之前先 commit。
把握：高

## 錯｜#i1 圖1 內容（同一個說法還出現在：#i1 圖1 說明、圖上的字、#i1 註 n-tree ¶1）
頁面寫：同一個 key 只取一個值，由上面的蓋掉下面的……只有 permissions.allow 這類清單會合併。（圖說：settings.json 只取優先順序最高的值。圖上：清單（permissions.allow）例外：會合併。）
來源說：hooks 這個 key 也是合併的："Hook entries merge across settings levels rather than replacing each other"。User、project、local、managed 各層的 hook 都會跑。　https://code.claude.com/docs/en/hooks.md〈Hook locations〉、https://code.claude.com/docs/en/settings-reference.md〈hooks〉
為什麼不是我看錯：hooks 的值是以事件為 key 的物件，不是 permissions.allow 那種清單，讀者不會把它算進「清單」；而圖下面的 code1 正好就放了 hooks 這一段。env 也不是整塊取代，是一個變數一個變數比優先順序。
讀者會弄錯什麼：以為在專案的 settings.json 寫了 hooks，就蓋掉自己 ~/.claude/settings.json 的 hooks（或反過來，以為 local 寫一份空的就關得掉團隊的 hook），結果兩份都跑。
建議改成：圖說「CLAUDE.md 每一層都讀；settings.json 大多數的 key 只取優先順序最高的值，清單和 hooks 會合併。」圖上「清單（permissions.allow）和 hooks 例外：會合併」。aria-label「只有 permissions.allow 這類清單和 hooks 會合併」。n-tree ¶1「settings.json 的同一個 key 兩邊都寫了，專案的設定蓋過使用者的設定（清單和 hooks 是合併；本章合併規則的圖）」。
把握：高

## 錯｜#i1 ¶12（Guardrails Beat Guidance 的數字與規則來源）
頁面寫：給 agent 一份規則檔比完全不給好，解題率多了約 14 個百分點；但規則都取自 GitHub 上別人寫好的規則檔，從裡面隨機挑的和專家挑的一樣好
來源說：兩處。一，「專家挑的」那一組不是從 GitHub 挑的，是作者自己手寫的 18 條（"hand-crafted best-practice rules"）；從 GitHub 隨機抽的是另一組。二，+13.8 個百分點只在特別挑過的 58 題上量：500 題先各跑三次，47% 一定解得出、27% 一定解不出，都排除，只留下時好時壞的。每一組和沒有規則檔比都不顯著（隨機 p=0.077、手寫 p=0.115），作者靠的是七組方向一致；另一個實驗裡，沒有規則檔的基準是 60.3%，不是 50.0%。　https://arxiv.org/html/2604.11088 第 5 節、6.1、Limitations、附錄 A 與 B
為什麼不是我看錯：讀的是 v2 全文，不是摘要。來源紀錄 12-10 那一筆也寫明只讀到摘要頁的工具摘要。前一段 ETH 的 +2.4 是在 CTXbench 全部 138 題上量的，兩個數字並排，讀者會直接比大小。
讀者會弄錯什麼：以為加一份規則檔，手上的任務就多解 14%，而且 ETH 和這篇差了六倍；其實在全部 500 題上會小很多。
建議改成：也有方向不同的結果：另一篇論文 Guardrails Beat Guidance（連結在頁尾的原文出處）在 Claude Code 上量到，給 agent 一份規則檔比完全不給好；多了約 14 個百分點，但這是在特別挑出來、時好時壞的 58 題上，單獨看每一組都不顯著。而且從 GitHub 隨機抽來的規則檔，和作者手寫的最佳做法一樣好，也就是好處和規則寫了什麼關係不大。
把握：高

## 錯｜#i2 code1 內容（同一行還出現在：#i1 code1 內容）
頁面寫："command": "${CLAUDE_PROJECT_DIR}/.claude/hooks/block-rm.sh"（沒有引號，也沒有 args）
來源說：沒有 args 就是 shell form，路徑有空格會被切開。官方要求 "In shell form, wrap each placeholder in double quotes"，或改用 exec form；官方同一個 block-rm.sh 範例多一行 "args": []。　https://code.claude.com/docs/en/hooks.md〈Reference scripts by path〉〈Exec form and shell form〉
為什麼不是我看錯：我用同樣的字串在 sh -c 裡重跑，專案路徑是「a b」時得到 exit 127（No such file or directory）；加了引號就正常回 2。127 是非 0 非 2，照 ¶6 的規則會放行。
讀者會弄錯什麼：專案放在有空格的路徑（macOS 很常見）時，照抄這一段，hook 每次都啟動失敗，rm -rf 照樣過，而讀者以為擋住了。
建議改成：兩處的 command 後面各加一行 "args": []（註解：← 不經過 shell，路徑有空格也不會斷）
把握：高

## 過頭｜#i2 code3 內容（和 #i2 ¶6 一起看）
頁面寫：cmd=$(jq -r '.tool_input.command')……exit 0；¶6：要改成腳本壞了就擋（fail-closed），得另外設定 onFailure
來源說：onFailure 只在 hook 啟動失敗、timeout、輸出不合格式、或 exit code 不是 0 也不是 2 時才算失敗。這支腳本的 jq 失敗時，cmd 是空字串，最後走到 exit 0，算成功。官方的範例因此在 jq 那一行就自己擋（"Exit 2 if jq can't read the input"）。　https://code.claude.com/docs/en/hooks.md〈Exit code 2〉〈Block the action when a hook fails〉
為什麼不是我看錯：實跑過：PATH 裡沒有 jq，餵 rm -rf build/，頁面這支回 0；JSON 壞掉也回 0。來源紀錄（12-10）說「照留，7.4 講的正是這個缺口」，但 ¶6 講的是非 2 的 exit code，這個缺口回的是 0，¶6 沒有講到。
讀者會弄錯什麼：照抄腳本、再加上 onFailure: "block"，以為已經 fail-closed；換到沒裝 jq 的機器或 CI，rm -rf 全部放行，連錯誤通知都沒有。
建議改成：第二行換成 cmd=$(jq -er '.tool_input.command // ""') || { echo "can't read hook input" >&2; exit 2; } # 讀不到輸入就擋（已實跑：沒有 jq、JSON 壞掉都回 2，npm test 回 0）
把握：高

## 過頭｜#i2 表2 列3 ‹回 exit 2 的意思›（Stop；和 #i2 ¶6 的 onFailure）
頁面寫：不讓 Claude 結束，繼續工作，適合「測試沒過就不准收工」
來源說：有上限。Stop hook 連續讓它繼續 8 次、中間 Claude 都沒有呼叫 tool，Claude Code 就不理下一次的擋，讓它結束；上限用 CLAUDE_CODE_STOP_HOOK_BLOCK_CAP 調，腳本要看 stop_hook_active 以免卡住。另外 onFailure 對 Stop hook 沒有作用，¶6 說「腳本壞了就擋，得另外設定 onFailure」在這裡不成立。　https://code.claude.com/docs/en/hooks.md〈Stop input〉〈Block the action when a hook fails〉、https://code.claude.com/docs/en/hooks-guide.md〈Stop hook hits the block cap〉
為什麼不是我看錯：導讀的問題就是「收工前測試要全過」怎樣才一次都不漏，這一格是那個問題的答案，所以例外要講。
讀者會弄錯什麼：把 Stop hook 當成硬保證，合併前不再用 CI 跑測試；或在 Stop hook 上設 onFailure，以為腳本壞了也會擋。
建議改成：不讓 Claude 結束，繼續工作，適合「測試沒過就不准收工」（連擋 8 次、中間沒有 tool call，Claude Code 會放它結束，所以合併前還是要有 CI）：……。¶6 句尾改成「得另外設定 onFailure（對 Stop 沒有作用）」。
把握：高

## 過頭｜#i1 表2 列2 ‹解題率的變化›（ETH 的 +2.4）
頁面寫：+2.4 個百分點 / 不顯著；但顯著勝過 model 生成的
來源說：+2.4 是四個 agent 的平均（表 5 重算 2.35，對）。但原文說開發者寫的檔案對 "all agents but Claude Code" 有幫助：Claude Code（Sonnet 4.5）從 73.2% 降到 70.3%，少 2.9 個百分點。　https://arxiv.org/html/2602.11988 第 4.2 節、表 5
為什麼不是我看錯：前一段點名「讓 Claude Code 等幾個 coding agent」，整堂又只講 Claude Code，讀者會把 +2.4 當成 Claude Code 的數字。Claude Code 自己的差距也在誤差範圍內，所以只能說沒有看到進步。
讀者會弄錯什麼：以為自己手寫 CLAUDE.md，在 Claude Code 上平均多解 2.4%。
建議改成：+2.4 個百分點（四個 agent 平均；只有 Claude Code 是下降，73.2% → 70.3%）/ 不顯著；但顯著勝過 model 生成的
把握：高

## 過期｜#i1 code4 內容（/context）
頁面寫：/context # 哪些 CLAUDE.md、rule、memory 載入了，各佔多少 token
來源說：fullscreen 模式下，單打 /context 會收起逐項清單，要加 all 才展開；memory 頁現在每一處都寫 /context all，看 Memory files 那一段。2026-05-06 之後才開始用 Claude Code 的人，多半預設就是 fullscreen。　https://code.claude.com/docs/en/commands.md 、https://code.claude.com/docs/en/memory.md 、https://code.claude.com/docs/en/fullscreen.md
為什麼不是我看錯：classic 模式下單打 /context 仍然看得到；但新使用者預設看不到，加 all 兩種模式都對。
讀者會弄錯什麼：打了指令看不到檔案清單，以為 CLAUDE.md 沒載入。
建議改成：/context all # 哪些 CLAUDE.md、rule、memory 載入了，各佔多少 token
把握：高

## 過頭｜#i1 註 n-tree ¶1（AGENTS.md）
頁面寫：如果 repo 只有 AGENTS.md……沒有 CLAUDE.md，Claude Code 也會讀它（v2.1.277 起）
來源說：CLAUDE.local.md 也算。工作目錄或上層有 CLAUDE.local.md，預設就不讀 AGENTS.md；要兩個都讀，用 /config 把 Project instructions 設成 claude-md-and-agents-md，或在 CLAUDE.md 裡 import。　https://code.claude.com/docs/en/memory.md〈When Claude Code reads AGENTS.md〉
為什麼不是我看錯：官方為這件事單獨放了一個 NOTE。而同一個查閱框的目錄樹正好叫讀者建 CLAUDE.local.md 放個人規則。
讀者會弄錯什麼：在只有 AGENTS.md 的 repo 照目錄樹加了 CLAUDE.local.md，團隊規則從此不載入，也沒有提示。
建議改成：……沒有 CLAUDE.md，也沒有 CLAUDE.local.md，Claude Code 也會讀它（v2.1.277 起）；加了 CLAUDE.local.md 就不讀了，要在 /config 的 Project instructions 選兩個都讀。
把握：高

## 過頭｜#i2 圖1 內容（圖上最下面那行字）
頁面寫：紅色的 PreToolUse 是唯一能在動作發生前擋下它的點。
來源說：PermissionRequest hook 也在 tool 執行前，可以用 JSON 回 deny；PreSkillShellCommand 也擋得住還沒跑的指令。PreToolUse 特別在每個 tool call 都會觸發，不管要不要問你。　https://code.claude.com/docs/en/hooks.md〈PermissionRequest〉〈Exit code 2 behavior per event〉
為什麼不是我看錯：就算只看圖上五個事件，同一章 ¶5 也說前三個（含 UserPromptSubmit、Stop）都擋得住還沒發生的動作，兩處對不上。
讀者會弄錯什麼：以為其他事件都只能事後提醒，不知道 prompt 和收工也擋得住。
建議改成：紅色的 PreToolUse 在每個 tool call 執行前觸發，可以擋下它。
把握：高

## 過頭｜#i2 表1 ‹一定執行嗎› 列3、列4、列5（同一個說法還出現在：#i2 ¶2）
頁面寫：一定執行嗎：不一定：model 判斷（prompt、agent）；是，它是程式（mcp_tool）。¶2：前三種是程式，條件成立就一定執行；後兩種交給 model 判斷，又回到機率性。
來源說：五種 handler 都是事件一到就由 Claude Code 觸發，prompt 和 agent 也一樣；不確定的是 model 判斷出來的結果，不是跑不跑。反過來，mcp_tool 不是一定執行：剛啟動時的 SessionStart 和所有 Setup 事件，MCP server 還沒接上，hook 直接略過；server 沒連上也算失敗，預設放行。　https://code.claude.com/docs/en/hooks.md〈Hook handler fields〉〈Events that fire before MCP servers are available〉
為什麼不是我看錯：¶1 自己說「事件一到，harness 就執行它，不問 model」，和這一欄的「不一定」互相矛盾。
讀者會弄錯什麼：以為 prompt hook 可能整個沒觸發，和寫在 CLAUDE.md 一樣會漏，所以不用它；或把開場檢查做成 SessionStart 的 mcp_tool hook，結果從來沒跑。
建議改成：欄名「結果確定嗎」；前三列「是，由程式判斷」（mcp_tool 加「；server 要先連上，session 剛啟動時會略過」），後兩列「不一定：每次都會觸發，但由 model 判斷」。¶2：五種都是事件一到就觸發。前三種由程式判斷，同樣的情況得到同樣的結果；後兩種交給 model 判斷，又回到機率性。
把握：中

## 過期｜#i2 圖1 說明（題庫也有一句：docs/l02b.html 第 1613 行）
頁面寫：官方文件列了三十多個事件（2026-12 查是 34 個）
來源說：hooks 頁的事件表今天（2026-12-25）逐列數是 35 個。　https://code.claude.com/docs/en/hooks.md〈Hook lifecycle〉
為什麼不是我看錯：用程式抓表格第一欄、去重後計數；exit code 2 的表也是同一批事件。這個數字 11 月是 33，每次改版都會變。
讀者會弄錯什麼：影響小，只是精確數字過期。
建議改成：官方文件列了三十多個事件（拿掉 34 這個數字，免得每個月過期一次）；題庫那一句一起改
把握：高

## 過頭｜#i1 ¶1（session 結束就全部消失；同一個說法還出現在：#i1 註 n-l02 表1 列2 ‹一句話›）
頁面寫：一次對話（一個 session）結束，裡面講過的事就全部消失。（表1 列2：從打開 Claude Code 到關掉是一個 session。）
來源說：新的 session 看不到以前的對話，這點對。但對話存在你的電腦上，claude --continue 或 --resume 會用同一個 session ID 接著原本的對話；關掉程式不等於 session 沒了。反過來，不關程式、打 /clear 也會開新的對話。　https://code.claude.com/docs/en/how-claude-code-works.md〈Resume or fork sessions〉、https://code.claude.com/docs/en/sessions.md
為什麼不是我看錯：主詞雖然是「model 不記事」，但「全部消失」是在說那段對話。
讀者會弄錯什麼：不敢關掉做到一半的 session，或關掉之後重講一遍，不知道可以接回來。
建議改成（¶1）：Model 自己不記事：開一個新的對話（一個 session），上一次講過的事它一件都看不到（除非用 claude --resume 接回同一段對話）。
建議改成（表1 列2）：呼叫一次算一圈；一段對話從開始到結束是一個 session，關掉 Claude Code 之後可以用 claude --resume 接回來
把握：中

## 過頭｜#i1 註 n-l02 表1 列6 ‹一句話›（subagent 的 context）
頁面寫：Subagent 有自己全新的 context，做完只回傳一段摘要。
來源說：fork 是例外："A fork is a subagent that inherits the entire conversation so far"。Fork mode 預設開著，Claude 會自己決定開 fork。回傳的部分沒問題：fork 也只交回最後的結果。　https://code.claude.com/docs/en/sub-agents.md〈Fork the current conversation〉
為什麼不是我看錯：自訂的 subagent（一個 Markdown 檔）確實是全新的 context；但這一句講的是所有 subagent。l02 的〈Subagent〉也沒有提 fork。
讀者會弄錯什麼：以為每個 subagent 都不受主對話影響，拿 fork 的結果當成獨立的第二意見；也低估它帶著整段對話跑的成本。
建議改成：Subagent 有自己全新的 context（例外是 fork，它帶著目前的整段對話開始），做完只回傳一段摘要。
把握：中

## 重開過的來源
- https://code.claude.com/docs/en/memory.md　全文讀完：兩套記憶的對照表、四層、合併、paths、AGENTS.md（CLAUDE.local.md 也算）、四種 type、200 行／25KB、/context all、/doctor prompt-audit v2.1.283
- https://code.claude.com/docs/en/hooks.md　讀事件表（35 個）、handler 欄位、exec／shell form、exit code 表、onFailure、Stop 的 8 次上限、PermissionRequest、PreToolUse decision
- https://code.claude.com/docs/en/hooks-guide.md　Stop hook hits the block cap；prompt hook 用在要判斷的情況
- https://code.claude.com/docs/en/settings.md 、https://code.claude.com/docs/en/settings-reference.md　優先順序五層；清單合併；hooks 合併；env 逐個變數比
- https://code.claude.com/docs/en/sandboxing.md　全文讀完：不是 security boundary；沒列出的網域與跳出 sandbox 由 permission mode 決定
- https://code.claude.com/docs/en/sandbox-reference.md 、https://code.claude.com/docs/en/sandbox-setup.md 、https://code.claude.com/docs/en/sandbox-environments.md　各 permission mode 的行為表；strictAllowlist；allowUnsandboxedCommands；container
- https://code.claude.com/docs/en/permissions.md　deny→ask→allow；Bash 規則比文字；hook 的 allow 蓋不過 deny 和 ask
- https://code.claude.com/docs/en/commands.md 、https://code.claude.com/docs/en/fullscreen.md　/context [all]、/memory、/init、/doctor；新使用者預設 fullscreen
- https://code.claude.com/docs/en/how-claude-code-works.md 、https://code.claude.com/docs/en/sessions.md　session 存在本機，可以 resume
- https://code.claude.com/docs/en/sub-agents.md　fresh context；fork 繼承整段對話，fork mode 預設開；~/.claude/agents/
- https://code.claude.com/docs/en/context-window.md　What survives compaction：根目錄 CLAUDE.md 從磁碟重讀
- https://code.claude.com/docs/en/features-overview.md　hook 的 context 成本是零，除非有輸出
- https://code.claude.com/docs/en/skills.md　skill 的個人與專案路徑；/doctor 檢查哪些東西
- https://arxiv.org/html/2602.11988　v3（2026-09-29）：4.2、4.3、表 2、3、5；Claude Code 是唯一沒進步的 agent；成本增幅重算平均 19%
- https://arxiv.org/html/2604.11088　v2（2026-05-28）：第 5、6 節、Limitations、附錄 A、B；58 題、curated 是手寫、每組單獨都不顯著
- https://platform.claude.com/docs/en/build-with-claude/working-with-messages.md　Messages API 是 stateless，每次送整段歷史
- https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/　三種能力，和頁面一致
