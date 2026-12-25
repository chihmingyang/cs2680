# l03b-1（#top、#tldr、#i1）查證結果：不是 OK 的

## 錯｜#i1 表1 列3 ‹誰觸發›（同一個說法還出現在：#i1 ¶3 後半、#i1 ¶17「效果和這一章第一張表的 command 一樣」）
頁面寫：你，打了才執行；Command 和 skill 一樣是一份 Markdown，差別只在誰觸發：只有你打了才執行。
來源說：custom command 已經併進 skill，沒有另外設定時，"Claude can invoke them without you typing the command"。要只有你能叫，得在那份 .md 的 front matter 加 disable-model-invocation: true。　https://code.claude.com/docs/en/skills.md 、https://code.claude.com/docs/en/plugins/components.md
為什麼不是我看錯：表裡舉的 caveman-init.md，front matter 只有 description 和 argument-hint，沒有那一行，所以 model 也能叫。頁面自己在 ¶17 講的 disable-model-invocation 才是「只有你能叫」的機制，和放在 commands/ 還是 skills/ 無關。
讀者會弄錯什麼：把 deploy、刪資料這類流程寫成 command，以為 model 不可能自己跑。
建議改成：（表格）你打 /name，或 model 自己決定；要只有你能叫，加 disable-model-invocation: true。（¶3）Command 是舊的寫法，現在和 skill 是同一種東西：一份 Markdown，你和 model 都能叫；要限定只有你能叫，在 front matter 加 disable-model-invocation: true。（¶17）把「效果和這一章第一張表的 command 一樣」刪掉
把握：高

## 錯｜#i1 ¶21（同一個說法還出現在：#i1 表3 列6 ‹Superpowers›、#i1 圖1 說明與內容只標一個人工關卡）
頁面寫：skill 自己點名下一個，要你選做法、核准設計時才停。
來源說：還有兩個地方會停。writing-plans 寫完計畫，請你看過並選執行方式，才開始實作；finishing-a-development-branch 列出 merge、開 PR、先留著，"Wait for their answer"。　https://github.com/obra/superpowers/blob/22f0b46/skills/writing-plans/SKILL.md 、https://github.com/obra/superpowers/blob/22f0b46/skills/finishing-a-development-branch/SKILL.md
為什麼不是我看錯：讀的是頁面寫的 v7.0.2（22f0b46），不是新版。就算一開始已經指定執行方式，writing-plans 仍寫明要等你看過計畫。
讀者會弄錯什麼：核准設計後就離開，以為回來會看到做好的 branch，結果停在計畫那一步。
建議改成：（¶21）只在幾個要你決定的地方停：選做法、核准設計、看過計畫並選執行方式、最後決定 merge 還是開 PR。（表3 列6）沒有人一步一步打指令的場景；選做法、核准設計、看計畫、收尾時仍會停下來等你。（圖1）「寫出計畫」和「收尾」也標成深紅
把握：高

## 錯｜#i1 code5 內容，檢查指令（同一個說法還出現在：#i1 ¶32「hook、MCP 設定、執行檔三處自己讀」）
頁面寫：$ cat hooks/hooks.json .mcp.json && ls bin/
來源說：兩個檔只要缺一個，cat 就回傳失敗，&& 後面的 ls bin/ 不會跑（本機試過，exit 1）。Hook 和 MCP server 也可以直接寫在 plugin.json 裡，這個指令看不到。文件另外列了 monitors、mods、LSP server 也會在你的機器上跑程式。　https://code.claude.com/docs/en/plugins/manifest-reference.md 、https://code.claude.com/docs/en/plugins/security.md
為什麼不是我看錯：拿這一章的案例試就會漏。Superpowers 沒有 .mcp.json；Caveman 的 4 個 hook 全寫在 .claude-plugin/plugin.json，頁面在 n-plugin ¶1 自己也這樣說。
讀者會弄錯什麼：照打之後只看到「沒有這個檔」，就以為 Caveman 沒有 hook，也沒發現 bin/ 根本沒列出來。
建議改成：（code5）$ cat .claude-plugin/plugin.json hooks/hooks.json .mcp.json 2>/dev/null; ls bin/　（¶32）hook 設定、MCP 設定（這兩種也可能直接寫在 plugin.json 裡）、執行檔三處自己讀；有 monitors/monitors.json、.lsp.json，或 hooks.json 裡有 modules（mod）也要看，它們一樣會跑程式
把握：高

## 過期｜#i1 code5 內容，plugin details 的輸出
頁面寫：# 清單只說有 1 個 hook、1 個 MCP server，不說它們跑什麼；這三處要自己讀
來源說：官方同一個 formatter 例子的輸出現在多一段 Permissions，列出 hook 執行的指令（Hook PostToolUse: ${CLAUDE_PLUGIN_ROOT}/scripts/format.sh）、skill 預先核准的 tool。要 v2.1.349 以上（2026-12-16）。　https://code.claude.com/docs/en/plugins/measure.md 、https://code.claude.com/docs/en/plugins/cli-reference.md
為什麼不是我看錯：頁面這段輸出就是從 measure.md 節錄的，現在的版本中間多了這一段。MCP server 跑什麼仍然沒有列，腳本的內容也沒有，所以「要自己讀」仍成立。
讀者會弄錯什麼：不知道指令已經會列出 hook 跑哪支腳本、哪些 tool 被預先核准，略過最快的一道檢查。
建議改成：在 MCP servers 那行後面加「Permissions　Hook PostToolUse: ${CLAUDE_PLUGIN_ROOT}/scripts/format.sh ← v2.1.349 起會列」，註解改成「# 清單只列 hook 跑哪支腳本，不列腳本內容，也不說 MCP server 跑什麼；這三處要自己讀」
把握：高

## 錯｜#i1 表1 列4 ‹三個案例›
頁面寫：MCP（.mcp.json）：Caveman（5 個 tool）
來源說：Caveman 的 plugin 沒有帶 MCP server：repo 根目錄沒有 .mcp.json，plugin.json 和 marketplace.json 也沒有 mcpServers。5 個 tool 在另一個套件 caveman-mcp，要自己把它寫進 .mcp.json。　https://github.com/JuliusBrussee/caveman/blob/c5fea1e0/mcp/README.md 、https://github.com/JuliusBrussee/caveman/blob/c5fea1e0/.claude-plugin/plugin.json
為什麼不是我看錯：5 個 tool 確實存在，數字沒錯，錯的是它在 plugin 裡。同一頁的 #i2 註 n-caveman ¶1 也說走 plugin 只有 skill 和 hook。
讀者會弄錯什麼：裝了 plugin 就以為有這 5 個 tool，或以為每個 session 多付了 5 份 tool 定義的 token。
建議改成：Caveman（5 個 tool；要另外裝 caveman-mcp，不在 plugin 裡）
把握：高

## 錯｜#i1 圖9 內容（圖上 code-review → PR 的最後一步）
頁面寫：全部做完，對 integration branch 跑一次 code-review，最後開 PR。
來源說：PR 不一定有。Tracker 靠 PR 關 ticket、或你要求時，才在第一次合併後先開 draft PR；code-review 之後派一個新的 implementer 修完問題，再把 draft 標成可以 review。沒有 draft PR 時，直接關 ticket、回報 integration branch。　https://github.com/mattpocock/skills/blob/1fffdf0/skills/engineering/implement-spec/SKILL.md
為什麼不是我看錯：第 3、7、8 步寫得很明確；官方 marketplace 釘的那一版（49dd158）這三步也一樣。
讀者會弄錯什麼：用本機檔案當 tracker 的人等不到 PR；用 GitHub 的人看到中途就冒出 PR，以為流程跑錯。
建議改成：全部做完，對 integration branch 跑一次 code-review，派一個 implementer 修完，再把 draft PR 標成可以 review（tracker 不靠 PR 關 ticket 時沒有 PR，直接回報這條 branch）
把握：高

## 過頭｜#i1 圖11 內容（同一個說法還出現在：#i1 註 n-l03 表1 列8 ‹一句話›）
頁面寫：上面是 model：它發出的 tool call 要先過權限規則，再過 sandbox，才到你的機器。
來源說：sandbox 預設是關的，要自己打開；它只管 shell 指令，Read、Edit、Write 只受權限規則管。打開之後，指令預設仍讀得到大部分檔案，包括許多憑證；文件也提醒它 "isn't a security boundary"。　https://code.claude.com/docs/en/sandboxing.md
為什麼不是我看錯：How Claude Code Works 那一堂有寫「預設是關的」，但這一頁的前情表和這張圖都沒帶到，讀起來是每個 tool call 都有兩道關卡。
讀者會弄錯什麼：以為 skill 裡藏了指令也會被 sandbox 擋住，沒打開 sandbox 就裝不熟的 plugin。
建議改成：（圖11）它發出的 tool call 要先過權限規則；shell 指令在你打開 sandbox 時（預設關），還要再過 sandbox，才到你的機器。（列8）Sandbox 是作業系統層的限制，預設關：打開後，agent 跑的 shell 指令只能寫指定的目錄、連指定的網路，讀檔預設大多不擋
把握：高

## 過頭｜#i1 ¶32（同一個漏洞還在：#i1 註 n-plugin ¶8「和權限無關」、#i1 圖11 的 skill 那一列）
頁面寫：Skill 的文字值得掃一遍，防的是上面說的 prompt injection；會執行的程式不經過權限規則，更要自己讀
來源說：skill 的 front matter 可以寫 allowed-tools，列在裡面的 tool 執行時不再問你："A skill can grant itself broad tool access"。Plugin 帶來的 skill 也適用。另外，bin/ 的執行檔是 model 用 Bash 呼叫的，屬於 tool call，會過權限規則；頁面把它和 hook、MCP server 一起歸在「不經過」。　https://code.claude.com/docs/en/skills.md 、https://code.claude.com/docs/en/plugins/security.md
為什麼不是我看錯：你自己寫的 deny 規則仍然有效，頁面說 tool call 要過權限規則並沒有錯；少的是「skill 能替自己把『先問你』改成放行」。
讀者會弄錯什麼：只掃內文有沒有奇怪的指令，沒看 allowed-tools，以為危險的指令執行前一定會跳出來問；也以為 bin/ 的執行檔沒辦法用權限規則擋。
建議改成：Skill 的文字值得掃一遍，防的是上面說的 prompt injection；也看 front matter 的 allowed-tools，列在裡面的 tool 用到時不會再問你。Hook 和 MCP server 自己跑的程式不經過權限規則，更要自己讀：hook 設定寫了要跑哪支腳本，MCP 設定寫了要啟動哪支 server；bin/ 放 plugin 帶來的執行檔，model 用 Bash 呼叫它，過的是一般的權限規則
把握：高

## 過期｜#i1 註 n-plugin ¶8
頁面寫：Plugin 能自己附一份 settings.json，但 Claude Code 只採用裡面的兩個 key（agent、subagentStatusLine，都和 API 位址、權限無關），其他的一律忽略。
來源說：2.1.323（2026-11-12）拿掉了 subagentStatusLine；plugin 的 agent 還有效，但標成 deprecated，啟動時會警告。　https://raw.githubusercontent.com/anthropics/claude-code/main/CHANGELOG.md
為什麼不是我看錯：現在的 plugin 文件已經整段不提 plugin 附的 settings.json。這一點不影響後面「Caveman 不能靠 plugin 改 API 位址」的結論。
讀者會弄錯什麼：在自己的 plugin 裡寫 subagentStatusLine，沒有效果也沒有錯誤訊息。
建議改成：Plugin 能自己附一份 settings.json，但 Claude Code 只採用裡面的 agent 這一個 key（2.1.323 起也標成 deprecated，啟動時會警告），其他的一律忽略。
把握：高

## 過頭｜#i1 註 n-plugin ¶9
頁面寫：例如要保證規則一定在 context 裡：……把 .claude/WORKFLOW.md 的內容放在 additionalContext 裡印出來。
來源說：一個 additionalContext 最多 10,000 字元。超過時，Claude Code 把全文存成檔案，context 裡只剩路徑和一小段預覽。　https://code.claude.com/docs/en/hooks.md
為什麼不是我看錯：Superpowers 注入的 using-superpowers 約 3,200 字元，在上限內，所以它的做法成立；讀者自己的 WORKFLOW.md 不一定。
讀者會弄錯什麼：把一份長的流程文件整份注入，以為保證在 context 裡，其實 model 只看到開頭。
建議改成：把 .claude/WORKFLOW.md 的內容放在 additionalContext 裡印出來。內容要在 10,000 字元以內，超過的話 context 裡只剩檔案路徑和一小段預覽。
把握：高

## 過頭｜#i1 ¶8
頁面寫：Compaction 之後，Claude Code 只把每份用過的 skill 的前 5,000 token 放回 context（官方文件），寫在後段的指示就不見了。
來源說：每份 5,000 token 之外還有總量上限，合計 25,000 token，從最近用的開始放；用過的 skill 多時，較早的整份不會回來。　https://code.claude.com/docs/en/skills.md
為什麼不是我看錯：同一段文件緊接著寫的就是總量上限。Superpowers 一個流程會載入好幾份 skill，剛好是會碰到的情形。
讀者會弄錯什麼：把重要規則移到前 5,000 token 就以為保住了，其實整份都可能掉。
建議改成：Claude Code 只把每份用過的 skill 的前 5,000 token 放回 context，合計最多 25,000 token，從最近用的開始放（官方文件）；寫在後段的指示，或較早用的整份 skill，就不見了。
把握：高

## 過頭｜#i1 註 n-plugin code1 內容，version 的註解
頁面寫：// 作者改這個數字，你才更新得到新版
來源說：改版號是必要條件，不是全部。官方 marketplace 用 commit SHA 釘住每個 plugin，釘的位置往前移，你才拿得到。2026-12-25 查：superpowers 釘在 v7.0.2（v7.1.0 已在 12-11 發布），mattpocock-skills 釘在 2026-10-09 的 1.3.1（這一章寫的是 1.3.2）。　https://github.com/anthropics/claude-plugins-official/blob/main/.claude-plugin/marketplace.json 、https://github.com/mattpocock/skills/blob/1fffdf0/.agents/adr/0002-ship-as-a-claude-code-plugin.md
為什麼不是我看錯：mattpocock 的 ADR 自己寫了，release 要等 pin 移動才到使用者手上。從作者自己的 marketplace 裝（Caveman）沒有這一層。
讀者會弄錯什麼：看到 GitHub 出了新版，跑 plugin update 沒有變化，以為壞了；或以為自己裝到的就是這一章描述的 1.3.2。
建議改成：// 作者改這個數字，你才更新得到新版；從官方 marketplace 裝的，還要等它把釘住的 commit 往前移
把握：高

## 過頭｜#i1 ¶33
頁面寫：同一個指令也回答「值不值得一直開著」：每個 skill 的名字和 description 都在 context 裡，用不到也付。
來源說：Always-on 只估 skill、agent 這類文字；MCP server 標明 "not counted"，hook 一律當作不花 context。　https://code.claude.com/docs/en/plugins/measure.md
為什麼不是我看錯：這一章的主角剛好踩到：Superpowers 的 SessionStart hook 每次開場、/clear、compaction 都注入 using-superpowers 全文（約 3,200 字元），這筆不在 Always-on 裡。
讀者會弄錯什麼：拿 Always-on 比較兩個 plugin，低估了 Superpowers 和帶 MCP server 的 plugin。
建議改成：句尾加「這個數字不含 hook 注入的文字（Superpowers 每個 session 約 3,200 字元）和 MCP 的 tool 定義，這兩筆開 session 後用 /context 看。」
把握：中高

## 過頭｜#i1 ¶4（同一個說法還出現在：#i1 圖1 內容右下「兩邊的 model 和 tool 完全一樣，只有指示不同」）
頁面寫：Superpowers 沒有換 model，也沒有加 tool，只用 skill 和 hook 改變 agent 做事的順序
來源說：subagent-driven-development 有 Model Selection 一節，要主 agent 替每個 subagent 挑 model：機械的實作用便宜的，最後的整體 review 用最強的，"not the session default"。　https://github.com/obra/superpowers/blob/22f0b46/skills/subagent-driven-development/SKILL.md
為什麼不是我看錯：主對話的 model 確實沒換，plugin 也沒有自帶 model，頁面要講的「差別來自指示」仍成立；過頭的是「完全一樣」。
讀者會弄錯什麼：比較裝與不裝的花費、品質時，以為 model 是控制好的變數。
建議改成：（¶4）Superpowers 沒有換掉主對話的 model，也沒有加 tool，（圖1）tool 一樣，主對話的 model 也一樣，只有指示不同
把握：中

## 過期｜#i1 ¶10
頁面寫：上面寫的依 2026-12-10 的 repo：最新版是 2026-11-03 發布的 v7.0.2，有 15 個 skill。
來源說：隔天出了 v7.1.0（release notes 日期 2026-12-11）。仍是 15 個 skill、同一個 hook，但 brainstorming 多了捷徑：整個改動一則訊息講得完，你同意後就直接做，不寫設計文件和計畫。　https://github.com/obra/superpowers/blob/main/RELEASE-NOTES.md
為什麼不是我看錯：頁面標了日期，當時是對的。官方 marketplace 今天仍裝到 v7.0.2，所以這一章的流程對多數讀者還適用，不必重寫。
讀者會弄錯什麼：從 repo 裝到新版的人，看到小改動跳過設計文件，以為關卡失效。
建議改成：上面寫的依 v7.0.2（2026-11-03 發布，15 個 skill；2026-12-25 從官方 marketplace 裝到的仍是這一版）。之後的 v7.1.0（2026-12-11）讓一則訊息講得完的小改動，在你同意後直接做，不寫設計文件和計畫。
把握：中高

## 過頭｜#i1 註 d1 表1 列13 ‹對到 Multi-agent Workflows 與這堂›
頁面寫：Multi-agent Workflows〈Optimistic locking〉：接手的 agent 讀 repo 裡的進度紀錄，不讀對話
來源說：/handoff 把交接文件存到作業系統的暫存目錄，"not the current workspace"。　https://github.com/mattpocock/skills/blob/1fffdf0/skills/productivity/handoff/SKILL.md
為什麼不是我看錯：「不讀對話、讀文件」這個對照成立；但句子說的是 repo 裡的紀錄，handoff 刻意不放 repo。
讀者會弄錯什麼：在 repo 裡找不到交接文件，或以為它會跟著 commit 留下來、換機器也在。
建議改成：Multi-agent Workflows〈Optimistic locking〉：接手的 agent 讀寫下來的進度，不讀對話；差別是這份存在系統的暫存目錄，不在 repo 裡
把握：中

## 過頭｜#i1 註 n-plugin ¶4
頁面寫：Claude Code 讀 .claude-plugin/，Codex 讀 .codex-plugin/。
來源說：Codex 找不到 .codex-plugin/ 時，會改讀 .claude-plugin/；mattpocock/skills 只有 .claude-plugin/，在 Codex 0.161.0 上裝得起來。　https://github.com/mattpocock/skills/blob/1fffdf0/.agents/adr/0002-ship-as-a-claude-code-plugin.md
為什麼不是我看錯：Superpowers 的確兩個資料夾都放，頁面拿它當例子沒有錯；過頭的是把資料夾名說成一對一。這一點只看了 mattpocock 的紀錄，沒有實際裝 Codex 試。
讀者會弄錯什麼：以為只有 .claude-plugin/ 的 plugin 在 Codex 上不能裝，多維護一份 manifest。
建議改成：Claude Code 讀 .claude-plugin/，Codex 先讀 .codex-plugin/，沒有才讀 .claude-plugin/。
把握：中

## 過頭｜#i1 ¶23
頁面寫：幾個 implementer 平行改同一個 repo，merge conflict 還是會發生，只是交給 merger subagent 解。
來源說：每個 implementer 回報做完之前，要先把 integration branch 的最新版合進自己的 branch，之後才由 merger 合併。　https://github.com/mattpocock/skills/blob/1fffdf0/skills/engineering/implement-spec/SKILL.md
為什麼不是我看錯：第 4 步最後一點寫明；merger 仍會碰到同時做完的那幾張，所以不是全錯。
讀者會弄錯什麼：照抄這個流程時省掉 implementer 先合併的那一步，把衝突都留給不熟那張 ticket 的 merger。
建議改成：merge conflict 還是會發生：implementer 回報前先把 integration branch 合進自己的 branch，解掉大部分，剩下的交給 merger subagent。
把握：中低

## 重開過的來源
https://code.claude.com/docs/en/skills.md　command 併入 skill；compaction 後每份 5,000、合計 25,000 token；allowed-tools 可預先核准 tool
https://code.claude.com/docs/en/hooks.md　SessionStart 的 matcher；同步 hook 跑完才送出 prompt；additionalContext 上限 10,000 字元
https://code.claude.com/docs/en/context-window.md　compaction 後哪些東西會重新載入，compact 的 SessionStart hook 會重跑
https://code.claude.com/docs/en/memory.md　專案根目錄的 CLAUDE.md 在 compaction 後從磁碟重讀
https://code.claude.com/docs/en/sandboxing.md　預設關、只管 shell 指令、預設讀得到大部分檔案
https://code.claude.com/docs/en/goal.md　由小 model 看對話判斷，不跑指令、不讀檔
https://code.claude.com/docs/en/settings-reference.md　enabledPlugins、extraKnownMarketplaces 的格式與範圍
https://code.claude.com/docs/en/plugins/install.md　三種 scope 寫進哪個檔、優先順序、官方 marketplace 預設 auto-update
https://code.claude.com/docs/en/plugins/loading.md　安裝後的路徑、CLAUDE_PLUGIN_ROOT、版號規則
https://code.claude.com/docs/en/plugins/components.md　command 與 skill 用同一套 front matter；monitors 在 sandbox 外
https://code.claude.com/docs/en/plugins/manifest-reference.md　name 是唯一必填；hook 與 MCP 可以直接寫在 plugin.json
https://code.claude.com/docs/en/plugins/measure.md　formatter 例子的輸出多了 Permissions；MCP 不計入；Not used recently 是 14 天且 10 個 session
https://code.claude.com/docs/en/plugins/cli-reference.md　install、update、disable、marketplace add 的指令；Permissions 要 v2.1.349
https://code.claude.com/docs/en/plugins/security.md　plugin 用你的權限執行任意程式；hook、MCP server、monitors、LSP 在 sandbox 外；bin/ 的執行檔走 Bash，受權限規則管
https://raw.githubusercontent.com/anthropics/claude-code/main/CHANGELOG.md　2.1.323 拿掉 subagentStatusLine，plugin 的 agent 標成 deprecated
https://github.com/anthropics/claude-plugins-official/blob/main/.claude-plugin/marketplace.json　2026-12-25：superpowers 釘 22f0b46、mattpocock-skills 釘 49dd158，沒有 caveman
https://github.com/obra/superpowers/tree/22f0b46　v7.0.2：15 個 skill、1 個 hook，plugin.json 與頁面相同；計畫後與收尾也停下來等人
https://github.com/obra/superpowers/blob/main/RELEASE-NOTES.md　v7.1.0（2026-12-11）：小改動的捷徑；v7.0.1：修正「最多五輪」在 compaction 後不見
https://github.com/mattpocock/skills/tree/1fffdf0　1.3.2，27 個 skill（16 個 user-invoked、11 個 model-invoked），附錄表逐份對過
https://github.com/JuliusBrussee/caveman/tree/c5fea1e0　plugin.json 有 4 個 hook、沒有 MCP；MCP 的 5 個 tool 在另一個套件
https://developers.openai.com/codex/plugins/build　Codex 的 manifest 是 .codex-plugin/plugin.json
