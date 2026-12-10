# L2 標題：舊 → 新（2026-12-10 phase A）

`id` 全部沒動。章名改 7 個（第 5、7、8 章照舊），小標改 53 個（3.1 連事實一起改），沒有新切小標。
`python3 -I tools/outline.py lint l02`：改之前 23 個 warn，改之後 0 個。

## 章名

| 章 | 舊 | 新 | 理由 |
|---|---|---|---|
| 1 | Loop：model 只提議，所有動作都經過 harness | Agent loop 與 harness | 章名是概念名；「model 提議、harness 執行」是 1.2 的那一面 |
| 2 | 最重要的判斷：要保證的事寫成程式，不要寫成文字 | 確定性與機率性：要保證的規則寫成程式，不寫成文字 | 「最重要的判斷」不是概念名；結論留著，因為沒讀內文也看得懂 |
| 3 | Context：進去的東西，每一圈都要再付一次 | Context：常駐的每一行，每一圈都重送 | 「進去的東西」「再付一次」是比喻，換成發生的事 |
| 4 | 權限：規則先於 mode，自主程度要配合風險 | 權限：規則、permission mode、sandbox | 原章名蓋不住 4.4、4.5 的 sandbox |
| 5 | Prompt injection：model 分不出指令和資料 | （不變） | |
| 6 | 記憶：每一行都要值回租金 | 記憶：CLAUDE.md 與 auto memory | 「租金」是第 3 章的比喻，單看不懂；列出這一章的兩個東西 |
| 7 | Hook：事件一到就執行的程式 | （不變） | |
| 8 | Skill：用到才載入的程序 | （不變） | |
| 9 | MCP：把外部系統包成 tool，接上就等於交出憑證 | MCP：把外部系統包成 tool | 後半句是 9.6 的結論，章名只留定義 |
| 10 | Plugin：把一套設定變成別人裝得起來的東西 | Plugin：把 skill、hook、MCP 設定打包成可安裝的單位 | 「一套設定」列出是哪幾種 |

## 小標

| id | 舊 | 新 |
|---|---|---|
| i1-1 | 一個 prompt，很多圈 | Agent loop：一個 prompt 跑很多次 model call |
| i1-2 | Model 提議，harness 執行 | Model 與 harness 的分工：model 提議，harness 執行 |
| i1-3 | 打開一次 request：只有三個欄位 | API request 的三個欄位：system、tools、messages |
| i1-4 | Stateless：「對話」只是 harness 手上的一個 list | Stateless API：「對話」是 harness 每一圈重送的 messages |
| i1-5 | 本文的判斷：產品差異在 harness，不只在 model | Harness 對產品行為的影響：同一個 model，行為也會差很多 |
| i2-1 | 機率性與確定性：誰觸發，決定擋不擋得住 | 確定性與機率性：規則由 harness 執行，還是由 model 決定 |
| i2-2 | 這幾個名字各是什麼 | Skill、MCP、hook、plugin、權限規則：各接在 loop 的哪裡 |
| i2-3 | 選哪一種 | 擴充機制怎麼選：skill、MCP、hook、plugin 各答一個問題 |
| i2-4 | 用七個需求練一次 | 機制選擇的練習：每個需求為什麼不是另外幾種 |
| i2-5 | 本文的判斷：確定性不等於完整 | 確定性的限制：規則只擋得住比對得到的寫法 |
| i3-1 | 還沒打字，就有 10k 以上的 token | Startup context：還沒打字就有幾千 token |
| i3-2 | Repo 不會整包送 | Agentic search：repo 不整包送，用 tool 去找 |
| i3-3 | 每圈都重送，靠 prefix cache 才負擔得起 | Prefix cache：每圈重送為什麼負擔得起 |
| i3-4 | 租金怎麼算 | 常駐文字的成本：每一圈都付的租金 |
| i3-5 | Context 只會變大，滿了就 compaction | Compaction：context 滿了換成摘要，哪些東西會回來 |
| i3-6 | 把雜訊留在外面：subagent | Subagent：把大量讀取留在另一個 context |
| i4-1 | 一個動作怎麼走 | Tool call 的檢查順序：hook、deny／ask／allow 規則、permission mode |
| i4-2 | 本文的判斷：模式是一條光譜，自主程度要配合風險 | Permission mode：從 plan 到 bypassPermissions 的自主程度光譜 |
| i4-3 | 每步都問，也不代表安全 | Approval fatigue：每步都問，也不代表安全 |
| i4-4 | 規則只比文字，sandbox 才限制行程 | Sandbox：規則只比指令文字，作業系統才限制行程 |
| i4-5 | 本文的判斷：把三層疊起來用 | 三層疊起來用：sandbox、permission mode、ask／deny 規則 |
| i5-1 | 不要指望 model 或過濾器分得出來 | Prompt injection 的防禦：過濾擋不住會換寫法的攻擊 |
| i5-2 | 設計時看三種能力 | Lethal trifecta：私密資料、不可信內容、對外傳送 |
| i5-3 | Repo 裡的設定檔也是程式 | Repo 裡的設定檔：clone 下來的 hook 與 MCP 設定也是程式 |
| i5-4 | 本文的判斷：記憶也是攻擊面 | Persistent prompt injection：auto memory 也是攻擊面 |
| i6-1 | 兩套記憶，差別在誰看得到 | CLAUDE.md 與 auto memory：誰寫、誰看得到 |
| i6-2 | CLAUDE.md 和 settings.json 長得像，規則相反 | CLAUDE.md 與 settings.json：誰讀、多層怎麼合併 |
| i6-3 | 只放不寫就會出錯的事 | CLAUDE.md 該放什麼：只放不寫就會出錯的事 |
| i6-4 | Context file 真的有幫助嗎 | Context file 的實驗：解題率沒有明顯提高，成本多兩成 |
| i6-5 | 本文的判斷：CLAUDE.md 會累積技術債，要有人負責 | CLAUDE.md 的技術債：規則只加不刪，要有負責人 |
| i6-6 | Auto memory：Claude 自己的筆記 | Auto memory 記什麼：user、feedback、project、reference |
| i6-7 | 什麼時候寫、寫成什麼樣 | Auto memory 什麼時候寫：一次糾正變成一條筆記，索引有上限 |
| i7-1 | Hook 有五種處理方式 | Hook 的五種 handler：command、http、mcp_tool、prompt、agent |
| i7-2 | 一個完整的例子：擋下 rm -rf | PreToolUse hook 的例子：擋下 rm -rf |
| i7-3 | 同一個 exit code，在不同事件的意思不一樣 | Exit code 2：在不同事件的意思不一樣 |
| i7-4 | 腳本出錯時，該擋的事會放行 | Hook 腳本出錯：非 2 的 exit code 會放行 |
| i7-5 | 本文的判斷：hook 一定會跑，不代表一定比對得到 | Hook 的限制：一定會跑，不代表一定比對得到 |
| i8-1 | Skill 是一個目錄：一句 description 決定 model 選不選它，body 放流程 | Skill 的結構：一個目錄，SKILL.md 有 description 與 body |
| i8-2 | description 常駐，body 用到才載入 | Progressive disclosure：description 常駐，body 用到才載入 |
| i8-3 | 兩種觸發，決定副作用怎麼管 | Skill 的觸發：model 自己載入，或你輸入 /name |
| i8-4 | description 是 model 選 skill 的唯一依據 | Skill 的 description：model 選 skill 的唯一依據 |
| i8-5 | Skill 會漏，而且漏得不少 | Skill 的觸發率：model 常常沒有載入 |
| i8-6 | 本文的判斷：怎麼在 CLAUDE.md、rule、skill 之間選 | CLAUDE.md、rule、skill 怎麼選：看用到幾次，再看漏掉的代價 |
| i9-1 | 解 N×M 的整合問題 | MCP 解的問題：N×M 套整合變成 N＋M |
| i9-2 | 對 model 來說，它和 Read 沒有差別 | MCP tool call 的路徑：對 model 來說和內建 tool 一樣 |
| i9-3 | 怎麼接上 | MCP server 怎麼接上：claude mcp add，scope 分 local、project、user |
| i9-4 | 接上之後，tool 不會整批進 context | MCP tool search：schema 用到才載入 |
| i9-5 | 那為什麼不直接用 Bash 跑 gh issue create？ | MCP 與 CLI：有好用的 CLI 就先用 CLI |
| i9-6 | 接上一個 server，等於把你的憑證交給它 | MCP server 的信任：接上就把憑證交出去 |
| i10-1 | 長什麼樣 | Plugin 的目錄結構：manifest 加上各種元件 |
| i10-2 | 怎麼裝 | Plugin 的安裝：marketplace 與 /plugin install |
| i10-3 | 什麼時候才需要 | Plugin 的使用時機：第二個 repo 要用同一套設定 |
| i10-4 | 裝了就有代價 | Plugin 的代價：常駐的 description，和用你的權限執行的程式 |
| i10-5 | 四種疊起來：發一個 release | Skill、MCP、hook、plugin 一起用：發一個 release |

## 「本文的判斷：」前綴拿掉之後，標示寫在哪一句

| id | 內文的那一句 |
|---|---|
| i1-5 | 「本文的判斷是，比較兩個 agent 時要把 model 和 harness 分開看」 |
| i2-5 | 「本文的判斷是：真正不能發生的事，還要再往下一層」 |
| i4-2 | 圖說原本就寫「本文的整理」 |
| i4-5 | 「本文的判斷是日常開發這樣配」 |
| i5-4 | 「本文的判斷是記憶要能檢查、能刪除」 |
| i6-5 | 「所以本文的判斷是 CLAUDE.md 要有負責人」 |
| i7-5 | 「所以本文的判斷是 hook 適合擋『agent 通常會怎麼做』的路」 |
| i8-6 | 「本文的判斷是看十次任務裡用到幾次，再看漏掉的代價」 |

## 本頁跟著改的地方

- 8.5 最後一句「上面『兩種觸發』那張表」→「8.3 那張表」。
- 6.2、9.5、2.2 的第一句原本接著舊標題講（「長得像，是因為…」「也可以：…」「…認得它們…」），改成不靠標題也讀得通。
- 2.4 的表「Hook 有一種處理方式叫 mcp_tool」→「handler」，和 7.1 的新標題同一個名字。

## 別頁用〈舊標題〉指到 L2 的（給主線改）

| 檔案:行 | 現在寫的 | 建議 |
|---|---|---|
| l03.html:750 | L2〈模式是一條光譜〉（`#x4`） | L2〈Permission mode〉 |
| l03.html:1261 | L2〈四種擴充機制〉（`#i2-2`） | L2〈Skill、MCP、hook、plugin〉 |
| l03.html:1377 | L2〈機率性與確定性〉（`#t2`） | L2〈確定性與機率性〉 |
| l07.html:101 | L2〈Loop〉（`#i1`） | L2〈Agent loop〉 |
| l11.html:351 | L2〈Loop〉（`#i1`） | L2〈Agent loop〉 |
| l06b.html:1098 | L2〈打開一次 request〉（`#i1-3`） | L2〈API request 的三個欄位〉 |

還對得上、不用改的：l01:1179〈權限〉、l06:302／l06:573／l11:495〈Hook〉、l06:506／l11:582〈權限〉、l11:582〈sandbox〉、l06b:103／l11:496／l11:879〈記憶〉、l06b:311／550〈Auto memory〉、l06b:810〈CLAUDE.md〉、l06b:1049／l03:1640〈Prompt injection〉、l07b:261〈Skill〉〈Plugin〉、l11:655〈MCP〉。
`docs/dag.html` 的 title 屬性還是舊章名，主線跑 `dag.py` 會重寫；側欄等 `add_lecture.py --sync-own`。
