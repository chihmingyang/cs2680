# l02b-2：#i3–#i6（含導讀）不是 OK 的

導讀三段都查過，沒有要改的。

## 錯｜#i3 code1 內容
頁面寫：`disable-model-invocation: true ← 有副作用，只准你手動觸發`，下面接 `↑ description 常駐在 context；model 靠它判斷「現在該不該用這個 skill」`
來源說：設了這個欄位，description 就不進 context，model 也不會自己載入它。　https://code.claude.com/docs/en/skills.md〈Control who invokes a skill〉的表
為什麼不是我看錯：兩行註解在同一個 SKILL.md 上；同一章的表1 列2 也寫「description 不常駐」，兩處互相矛盾。
讀者會弄錯什麼：以為設了手動觸發，model 仍看得到這個 skill、會在對的時候提醒；也以為它照樣佔常駐 token。
建議改成：註解換成「↑ 一般的 skill，description 常駐在 context，model 靠它判斷該不該用；這個 skill 設了上一行，description 不進 context，只有你輸入 /release 才載入」
（#i3 ¶8、code2 用同一個 release skill 講「model 靠 description 選」。改 code1 後，code2 換成一個沒設手動的 skill 會更一致，不改也不算錯。）
把握：高

## 錯｜#i6 圖2 內容（圖上的字 create_release 也是）
頁面寫：Model 照流程走，跑測試，然後提議 mcp__github__create_release。……過了才由 MCP server 在 GitHub 建 release。
來源說：GitHub 官方的 MCP server 只有讀 release 的三個 tool。它自帶的 release-preparation skill 直接寫 "No tool here creates a tag or a release."　https://raw.githubusercontent.com/github/github-mcp-server/main/pkg/skills/catalog/skills/release-preparation/SKILL.md ；tool 清單：同 repo 的 README.md（get_latest_release、get_release_by_tag、list_releases）
為什麼不是我看錯：README 全文搜過 release，沒有會寫入的；feature flag 的文件裡也沒有 create_release。圖沒有標「示意」。
讀者會弄錯什麼：照圖把 PreToolUse hook 的 matcher 寫成 mcp__github__create_release，它永遠不會觸發；model 實際上會用 Bash 跑 gh release create，測試沒過也發得出去。
建議改成：改動最小的是圖說補一句「create_release 是示意：GitHub 官方的 MCP server（2026-12）沒有建 release 的 tool，要自己包一個；改用 gh release create 的話，hook 要掛在 Bash 上」。或把動作換成真的有的 mcp__github__create_pull_request，但那就不是發 release。
把握：高

## 過期｜#i4 圖2 說明、#i4 圖2 內容、#i4 code1 內容、#i4 查閱 表1 列1 ‹例子›
頁面寫：MCP tool 的名稱像 mcp__github__create_issue。
來源說：GitHub 在 2025-10-29 把 create_issue 和 update_issue 併成 issue_write，用 method 參數分 create、update；現在的 README 預設清單只有 issue_write，create_issue 要另外開 issues_granular 這個 feature flag。　https://github.blog/changelog/2025-10-29-github-mcp-server-now-comes-with-server-instructions-better-tools-and-more ；https://raw.githubusercontent.com/github/github-mcp-server/main/docs/feature-flags.md
為什麼不是我看錯：命名格式（mcp__server__tool）是對的，code1 也標了示意、參數簡化；過期的只有 tool 名。
讀者會弄錯什麼：照 #i4 ¶15 把 mcp__github__create_issue 放進 ask 或 deny，規則比對不到，會寫的 issue_write 沒被管到。
建議改成：四處的 create_issue 換成 issue_write，code1 的 input 加 `"method": "create"`；或圖說補「（示意；GitHub 官方 server 現在叫 issue_write，實際名稱用 /mcp 查）」
把握：高（事實）／中（要不要改，因為是示意）

## 過頭｜#i4 ¶5
頁面寫：Claude Code 不會自己找到 MCP server，要先登記。
來源說：用 claude.ai 帳號登入時，你在 claude.ai 加過的 connector 會自動出現在 Claude Code；Anthropic 也會直接放幾個（例如 Claude Docs），不必你加。plugin 帶的 server 也是啟用就連。　https://code.claude.com/docs/en/mcp.md〈Use MCP servers from claude.ai〉
為什麼不是我看錯：文件寫的是自動可用，要關才設 disableClaudeAiConnectors；和 claude mcp add 是兩條路。
讀者會弄錯什麼：以為沒跑過 claude mcp add 就沒有接任何 server，不知道 Gmail、Drive 這類 connector 已經在 session 裡，〈MCP server 的信任〉那幾條也就沒套到它們。
建議改成：「自己要加的 MCP server 要先登記。（用 claude.ai 帳號登入時，你在 claude.ai 加過的 connector 會自動出現；用 /mcp 看現在接了哪些。）登記時用 --scope……」
把握：高

## 過頭｜#i5 code2 內容
頁面寫：`# 在 shell 裡：適合寫進 setup script，預設裝給你自己`，下一行 `$ claude plugin install commit-commands@claude-plugins-official --scope project`
來源說：（1）沒有人開過互動 session 的新機器上，官方 marketplace 還沒登記，script 要先跑 claude plugin marketplace add anthropics/claude-plugins-official。（2）--scope project 只把啟用寫進 repo 的設定，不會替隊友下載；每個人每個 clone 還要各跑一次 install。　https://code.claude.com/docs/en/plugins/install.md〈Install from your shell〉〈Choose an install scope〉
為什麼不是我看錯：#i5 ¶3 自己也說 marketplace 是「第一次開互動 session 時」才加，而 setup script 正好跑在那之前。
讀者會弄錯什麼：script 在新機器或 CI 上找不到 marketplace；或裝成 project scope 就以為全隊都有了。
建議改成：
```
# 在 shell 裡：適合寫進 setup script。沒開過互動 session 的新機器，先加官方 marketplace
$ claude plugin marketplace add anthropics/claude-plugins-official
# 沒寫 --scope 是裝給你自己；project 會替這個 repo 全員啟用，但每個人仍要自己裝一次
$ claude plugin install commit-commands@claude-plugins-official --scope project
```
把握：高

## 過頭｜#i4 查閱 圖1 內容（圖上的字「只看到 gateway，分不出是哪個使用者」也是）
頁面寫：後面的系統只看到 gateway，分不出是哪個使用者
來源說：看 gateway 怎麼設。例如 AWS AgentCore Gateway 可以用呼叫者自己的 IAM 身分，或把使用者的 token 換成帶著使用者身分的新 token，後面的服務照使用者授權。　https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway-outbound-auth.html
為什麼不是我看錯：課程 slides（p52）把這件事列為「風險」，不是必然；用一把共用憑證時才成立。
讀者會弄錯什麼：以為用了 gateway 就一定失去每個人的權限與稽核，因此不用；或接受共用憑證，沒想到可以要求帶使用者身分。
建議改成：「如果 gateway 用一把共用的憑證去連，後面的系統就分不出是哪個使用者」；圖上改「用共用憑證時，／分不出是哪個使用者」
把握：高

## 過頭｜#i4 ¶12
頁面寫：論文配了 13 組，每一組的 harness 和 model 相同，只差接 MCP 還是用 CLI……中位數 0.93 倍，分不出勝負。
來源說：數字都對（4.1 節：13 組、0.43 到 29.06、中位數 0.93）。但全部是同一個任務（對一個 GitHub repo 做六個操作），主要數據每種設定只跑一次，作者自己說兩倍以內的差距分不出來。五個接 MCP 的 harness 有四個（包含 Claude Code）每圈送全部 44 個 tool 定義，和 ¶6 的 tool search 預設不同；只有一個是用到才載入，它的 MCP 那邊用的 token 少約三倍。MCP 那邊也不是每次都真的用了 MCP（第 7 節）。　https://arxiv.org/pdf/2608.08654 2.1、4.1、4.3、7、8.1 節
為什麼不是我看錯：讀的是 PDF 全文；正文沒有寫任務數與載入方式。
讀者會弄錯什麼：把「分不出勝負」當成一般結論，套到自己的任務和開著 tool search 的 Claude Code。
建議改成：「……中位數 0.93 倍，分不出勝負；不過它只測了一個任務（對一個 GitHub repo 做六個操作），而且多數 harness 每圈都送全部的 tool 定義，沒有用 tool search。」
把握：高

## 過頭｜#i3 ¶9（同一個做法還出現在：#i3 ¶15）
頁面寫：第三種不做 skill，在 AGENTS.md 放文件索引：文件留在 repo 裡，只列出哪個主題的文件在哪個檔
來源說：通過率 100% 的那一組，索引裡另外有一行指示，要 agent 先查文件、不要靠訓練時學的。文章把它叫關鍵的一行。　https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals〈The hunch that paid off〉
為什麼不是我看錯：頁面寫的是「只列出」，¶15 的做法也只說一個主題一行、寫出在哪個檔。
讀者會弄錯什麼：只放檔名清單，期待得到 100% 那一組的效果；它沒有量過少了這行指示會怎樣。
建議改成：¶9「……只列出哪個主題的文件在哪個檔，開頭加一行指示，叫 agent 先查這些文件、不要靠記憶」；¶15 括號改「（開頭一行叫 model 先查文件；一個主題一行，寫出它的說明在哪個檔）」
把握：高

## 過頭｜#i3 ¶9（AGENTS.md 那半句）
頁面寫：AGENTS.md（Claude Code 也讀的那種常駐檔，類似 CLAUDE.md）
來源說：預設只有在工作目錄和上層都沒有 CLAUDE.md、CLAUDE.local.md 時才讀 AGENTS.md；兩個都有就只讀 CLAUDE.md，除非改設定或在 CLAUDE.md 裡 import。　https://code.claude.com/docs/en/memory.md〈AGENTS.md〉
為什麼不是我看錯：第 1 章的查閱寫了「如果 repo 只有 AGENTS.md」，這裡少了這個前提，而這堂的讀者都有 CLAUDE.md。
讀者會弄錯什麼：把索引放進 AGENTS.md，CLAUDE.md 也在，Claude Code 一個字都沒讀到。
建議改成：「AGENTS.md（類似 CLAUDE.md 的常駐檔；Claude Code 預設在 repo 沒有 CLAUDE.md 時才讀它）」
把握：高（事實）／中（影響，因為 ¶15 建議放 CLAUDE.md）

## 過頭｜#i3 ¶16
頁面寫：一個 skill 不管內容多少，只有一行 description，model 看不出裡面有沒有手上這件事要的東西……Vercel 那 56% 沒觸發的案例就漏在這一步。
來源說：（1）description 加 when_to_use 合起來可以到 1,536 個字元，放得下主題清單。（2）Vercel 沒有說原因是描述太短；它說只是推測，列的是少了「要不要查」這個決定點、每圈都在、沒有先後順序的問題。　https://code.claude.com/docs/en/skills.md〈Frontmatter reference〉、Vercel 同上〈Why does passive context beat active retrieval?〉
為什麼不是我看錯：guide/sources/l02.md 也記著這句是「新寫的推論，沒有外部來源」，頁面沒標。
讀者會弄錯什麼：以為 skill 沒辦法把涵蓋的主題寫給 model 看，不去改 description；也會引用 Vercel 證明一個它沒有量的原因。
建議改成：「差在哪裡，Vercel 只有推測：索引不必 model 先決定要不要載入。本文的判斷是，skill 的 description 通常只有一兩句，model 看不出裡面有沒有手上這件事要的東西（可以把主題寫進去，上限 1,536 個字元）……」，並把「Vercel 那 56%……就漏在這一步」刪掉。
把握：高（上限與原因）／中（影響）

## 過頭｜#i3 圖2 內容、#i5 ¶6
頁面寫：第一層是 name 和 description，約 100 token，每一圈都在 context；#i5 ¶6：每個 skill 和 subagent 的 description 每一圈都在 context，沒用到也付錢。
來源說：（1）skill 清單有預算，預設是 context window 的 1%；skill 太多時，Claude Code 從最少用的開始拿掉 description，只留名稱，model 就少了判斷的依據。（2）plugin 只算 model 能自己觸發的 skill，設了 disable-model-invocation 的不佔。　https://code.claude.com/docs/en/skills.md〈Skill descriptions are cut short〉、https://code.claude.com/docs/en/plugins.md〈What an enabled plugin adds to your sessions〉
為什麼不是我看錯：約 100 token、每圈重送本身是對的；漏的是「太多時會被拿掉」和「只准手動的不算」，後者和 #i3 表1 列2 矛盾。
讀者會弄錯什麼：裝了幾十個 skill 後某個 skill 從不觸發，只會去改 description，不知道它根本沒進 context；也會高估只准手動的 skill 的成本。
建議改成：圖2 不動，¶5 或圖說補「skill 太多時，最少用的幾個只剩名稱，用 /doctor 查」；#i5 ¶6 改「每個 model 能自己觸發的 skill 和 subagent，description 每一圈都在 context」
把握：高

## 過頭｜#i3 ¶5
頁面寫：Compaction 之後，每個 skill 的 body 只保留前 5,000 token，重要的內容放前面。
來源說：每個 5,000 之外，還有合計 25,000 的上限，從最近用的開始填；一個 session 用過很多 skill 時，較早的整份丟掉。　https://code.claude.com/docs/en/skills.md〈Skill content lifecycle〉
為什麼不是我看錯：guide/sources/l02.md 第 8、51 行也記了 25,000，正文只寫了前半。
讀者會弄錯什麼：以為只要重點在前 5,000 token 就一定留得住；用過五六個長 skill 之後，早的那個已經不在，要重新輸入 /name。
建議改成：「Compaction 之後，每個 skill 的 body 最多保留前 5,000 token，全部合計 25,000，較早用的可能整份不見；重要的內容放前面，不見了就再輸入一次 /name。」
把握：高

## 過頭｜#i3 ¶1
頁面寫：它不改 model，也不給新能力，只是在對的時候把對的文字放進 context……所以它同樣只是建議。
來源說：SKILL.md 還能帶三樣會執行的東西：allowed-tools（觸發後，列出的 tool 不再問你）、開頭就先跑的 shell 指令（!`…`）、hooks。文件提醒 skill 可以給自己很大的 tool 權限，跑別人的 repo 前要先看。　https://code.claude.com/docs/en/skills.md〈Pre-approve tools for a skill〉〈Inject dynamic context〉〈Frontmatter reference〉
為什麼不是我看錯：body 的文字確實只是建議；過頭的是「只是文字」。
讀者會弄錯什麼：以為裝別人的 skill 最多是讀到壞建議，不檢查 frontmatter，結果它跑了指令、免問就用了 Bash。
建議改成：「它不改 model，body 只是在對的時候把對的文字放進 context，推理仍然由 model 做，所以同樣只是建議。例外是檔頭：allowed-tools 會讓列出的 tool 不再問你，別人寫的 skill 要先看過這幾行再用。」
把握：高

## 過頭｜#i3 表1 列2 ‹Model 能觸發›
頁面寫：disable-model-invocation: true → Model 能觸發：不能
來源說：文件寫的是不能「自己」觸發。你的訊息裡把 /名稱 當成一個單字提到（前面有別的字），就算准 model 在那一則回應裡跑它，由它看語氣判斷。　https://code.claude.com/docs/en/skills.md〈Where you write the skill's name〉
為什麼不是我看錯：文件另外教「只想談它、不想跑，就不要打斜線」。
讀者會弄錯什麼：在 prompt 裡寫「等一下再 /release」，以為 model 一定不會跑。
建議改成：「不能自己觸發；你在訊息裡提到 /release，就算准它跑」
把握：中（很少人會踩到）

## 過頭｜#i4 ¶10
頁面寫：輸入輸出是結構化的 JSON，不必解析指令印出來的文字。
來源說：輸入有 schema；輸出的 structuredContent 和 outputSchema 都是選用，很多 server 只回一段文字。CLI 這邊，常見的也有 JSON 輸出（例如 acli 的 --json）。　https://modelcontextprotocol.io/specification/2026-07-28/server/tools.md〈Structured Content〉
為什麼不是我看錯：本章 code1 的回覆就是 {"type":"text","text":"Created issue #123"}，JSON 只是外層，裡面是要讀的一句話。
讀者會弄錯什麼：為了結構化輸出去接 MCP，拿到的還是文字。
建議改成：「輸入有 schema，參數格式不對會被擋下；server 有提供 outputSchema 時，輸出也是結構化的 JSON。」
把握：高（規格）／中（影響）

## 過頭｜#i4 查閱 表1 列2 ‹誰決定用›
頁面寫：App（MCP 規格叫 application-controlled）
來源說：規格是這樣寫；但在 Claude Code 裡，是你用 @server:… 引用，而且 Claude Code 會給 model 列出與讀取 resource 的 tool，model 可以自己去讀。　https://code.claude.com/docs/en/mcp.md〈Use MCP resources〉
為什麼不是我看錯：隔壁列3 寫了「在 Claude Code 裡是……」，這一列沒寫，讀起來像 Claude Code 也由 app 決定。
讀者會弄錯什麼：以為 resource 的內容不會由 model 自己拉進來，接 server 時漏掉這條不可信內容的入口。
建議改成：「App（MCP 規格叫 application-controlled）；在 Claude Code 裡是你用 @ 引用，或 model 用內建的 tool 自己讀」
把握：高

## 過期｜#i4 查閱 ¶7
頁面寫：Prompt 的角色和手動觸發的 skill 很像，差別在它由 server 提供，跟著 MCP 連線走。
來源說：v2.1.331 起，MCP server 也能直接提供 skill（一個 MCP extension），名稱是 server:skill，你或 model 都能觸發；Team 與 Enterprise 在 2027-01-21 起預設開。　https://code.claude.com/docs/en/mcp.md〈Use skills from MCP servers〉
為什麼不是我看錯：¶6 的「三種元件」仍合核心規格；過期的只有「差別在由 server 提供」。
讀者會弄錯什麼：以為 server 只能用 prompt 帶流程；也不知道接了 server 之後，它的 skill 說明可能也進 context。
建議改成：「Prompt 的角色和手動觸發的 skill 很像，由 server 提供，跟著 MCP 連線走；v2.1.331 起，server 也可以直接提供 skill。」
把握：高

## 過頭｜#i5 ¶5、#i5 ¶1
頁面寫：好幾個 repo 要共用同一套設定，才需要 plugin。／它本身不增加新能力。
來源說：skill、hook、MCP、subagent 不用 plugin 就能單獨用；LSP server 和 mod 不行，Claude Code 要裝了 plugin 才有。　https://code.claude.com/docs/en/tools-reference.md〈LSP tool behavior〉、https://code.claude.com/docs/en/plugins/mods/overview.md
為什麼不是我看錯：同一章的 code1 列了 .lsp.json，¶7 講了 mod，兩個都是別處裝不了的。
讀者會弄錯什麼：只有一個 repo、想要「查定義、找引用」時，以為不需要 plugin，在 .claude/ 裡找不到地方設。
建議改成：¶1「它把這些打包；只有 LSP server 和 mod（本章後面）非用 plugin 裝不可。」¶5「……好幾個 repo 要共用同一套設定，或要用 LSP server、mod，才需要 plugin。」
把握：高

## 過頭｜#i6 表1 列6 ‹為什麼不是別的›
頁面寫：一定不能發生，所以要確定性：權限規則的 deny 直接擋下指令，hook 能檢查完整參數
來源說：Bash 的規則比的是指令的文字，文件說限制參數的寫法很容易漏，腳本或子程序間接動手也擋不到；要作業系統的限制得開 sandbox。　https://code.claude.com/docs/en/permissions.md〈Bash〉的 Warning
為什麼不是我看錯：How Claude Code Works 第 2 章〈確定性的限制〉自己的結論是「真正不能發生的事，還要再往下一層，交給作業系統的 sandbox」，這一格停在上一層。hook 讀的也是指令的文字，有同樣的限制。
讀者會弄錯什麼：寫一條 deny 就把正式環境的寫入憑證留在 agent 拿得到的地方；一個 Python 腳本就寫進去了。
建議改成：「一定不能發生，所以要確定性：權限規則的 deny 直接擋下指令，hook 能檢查完整參數；兩個都只擋得住比對得到的寫法，所以也不要給 agent 正式環境的寫入憑證；skill 和 CLAUDE.md 都只是建議」
把握：高（事實）／中（這一格可能是刻意簡化）

## 過頭｜#i6 表1 列2 ‹為什麼不是別的›
頁面寫：Jira 在外部；skill 只是文字，碰不到它
來源說：Atlassian 有官方 CLI，acli jira workitem view KEY-123 就讀得到，還有 --json。　https://developer.atlassian.com/cloud/acli/reference/commands/jira-workitem-view/
為什麼不是我看錯：#i4 ¶7 的規則是「有好用的 CLI 就先用 CLI」，表1 列4 也用「部署指令用 Bash 就跑得了」排除 MCP；同樣的理由也該用在 Jira。
讀者會弄錯什麼：以為外部系統一律接 MCP，多維護一個 server、多交一份憑證。
建議改成：「Jira 在外部，光有文字碰不到它；如果已經裝了 Jira 的 CLI（acli），用 Bash 跑就行，不必接 MCP（第 4 章）」；需求換成沒有 CLI 的內部系統也可以
把握：中

## 重開過的來源
https://code.claude.com/docs/en/skills.md　觸發表、內容生命週期、1% 清單預算、1,536 字元、allowed-tools、!`指令`、commands 併入
https://code.claude.com/docs/en/memory.md　AGENTS.md 只在沒有 CLAUDE.md 時預設讀（v2.1.277 起）；有 paths 的 rule 何時載入
https://code.claude.com/docs/en/mcp.md　add 指令、三種 scope、${VAR}、tool search 預設、claude.ai connector 自動出現、resource 用 @、prompt 指令、MCP skills
https://code.claude.com/docs/en/plugins.md　plugin 帶什麼、常駐成本只算 model 能觸發的、marketplace 是清單
https://code.claude.com/docs/en/plugins/install.md　三種 scope、v2.1.339 直接安裝、新機器要先加 marketplace
https://code.claude.com/docs/en/plugins/manifest-reference.md　manifest 可省、只有 name 必填、version 固定版本、沒放時名稱從哪來
https://code.claude.com/docs/en/plugins/loading.md　project scope 啟用但沒裝時不會載入
https://code.claude.com/docs/en/plugins/components.md　hooks.json 格式同 settings.json、.lsp.json
https://code.claude.com/docs/en/plugins/create.md　什麼時候要做成 plugin
https://code.claude.com/docs/en/plugins/measure.md　claude plugin details 的 Always-on 是每個 session 的常駐 token
https://code.claude.com/docs/en/plugins/mods/overview.md　mod 從 v2.1.287 起、跑在自己的 process、能核准 tool call
https://code.claude.com/docs/en/permissions.md　rules、hooks、mods 的先後；Bash 規則的限制；MCP tool 規則
https://code.claude.com/docs/en/hooks.md　Stop 何時觸發、mcp_tool 的欄位、server 沒連上算 hook 失敗
https://code.claude.com/docs/en/features-overview.md　plugin 是打包層、第二個 repo 要用就包成 plugin
https://code.claude.com/docs/en/tools-reference.md　LSP tool 要裝 code intelligence plugin 才啟用
https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals　53／53／79／100、56%、95%+、索引裡那行指示、原因是推測
https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview.md　三層的 token：約 100、5k 以下、用到才算
https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills　progressive disclosure、script 不必載入
https://modelcontextprotocol.io/specification/2026-07-28/changelog.md　stateless、Mcp-Method、ttlMs、tasks extension、resultType
https://modelcontextprotocol.io/specification/2026-07-28/server/index.md　三種元件各由誰控制
https://modelcontextprotocol.io/specification/2026-07-28/server/tools.md　tools/call 範例、structuredContent 選用
https://modelcontextprotocol.io/docs/learn/architecture.md　host、client、server，一個 server 一個 client
https://modelcontextprotocol.io/extensions/overview.md　extension 是選用；MCP Apps 是互動介面
https://blog.modelcontextprotocol.io/posts/2026-07-28-release-candidate/　推出以來最大的一次修訂
https://blog.modelcontextprotocol.io/posts/2026-07-28/　任何 instance、一般 load balancer
https://arxiv.org/pdf/2608.08654　沒有 HTML 版，讀 PDF 全文：13 組、0.43–29.06、0.93；一個任務；四個 harness 每圈送全部定義
https://raw.githubusercontent.com/github/github-mcp-server/main/README.md　預設 tool 清單：issue_write、create_pull_request，沒有建 release 的
https://raw.githubusercontent.com/github/github-mcp-server/main/pkg/skills/catalog/skills/release-preparation/SKILL.md　明說不能建 tag 或 release
https://raw.githubusercontent.com/github/github-mcp-server/main/docs/feature-flags.md　create_issue 只在 issues_granular 打開時有
https://github.blog/changelog/2025-10-29-github-mcp-server-now-comes-with-server-instructions-better-tools-and-more　create_issue、update_issue 併成 issue_write
https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway-outbound-auth.html　gateway 可以帶使用者身分到後面的系統
https://developer.atlassian.com/cloud/acli/reference/commands/jira-workitem-view/　Jira 有官方 CLI
