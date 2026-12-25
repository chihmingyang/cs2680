# 可讀性審查：l03b.html（第二輪，#i1 指定的 27 個定位）　2026-12-25　審了 1 章 45 個單位
BLOCK 5　NIT 2

BLOCK [#i1 ¶6]
  我讀到的：裝了 skill，model 還是可能一個都不載入就寫 code；Superpowers 把「動手前先查有沒有 skill 用得上」這條規則（寫在 using-superpowers）用一個 SessionStart hook 放進 context，而規則在開新 session、/clear、compaction 三個時機會不在，所以 hook 在這三個時機各跑一次。
  靠：這個單位加前文（「三個時機為什麼要重放」這一步現在寫在段內，不必等後面的圖）
  R18 這一段第一次出現的名詞有六個：注入、using-superpowers、SessionStart hook、additionalContext、startup、/clear。其中四個擠在同一句（「規則寫在 using-superpowers 這份 skill 裡，注入它的是一個 SessionStart hook：hook 執行一支腳本，把這份 skill 的全文印成一段 JSON，Claude Code 把其中 additionalContext 的字串放進 context」），我要回頭對一次誰印、誰放、放的是哪一段。
  R13 「SessionStart」字面是 session 開始，段裡卻說它在 /clear 和 compaction 之後也跑；為什麼這兩個也算「開始」，要讀到後面 code2 的註解（「哪幾種『開始』算數」）才知道。

BLOCK [#i1 ¶24]
  我讀到的：tdd 先講好 seam、寫一個會失敗的測試、再寫實作；壞做法 horizontal slicing 是先寫完全部測試再寫全部實作，那時沒有實作，測試照想像寫。結帳的例子裡，你想像結帳會呼叫 chargeCard()，測試只查它有沒有被呼叫，金額算錯也是綠的。所以改成一個測試配一段實作：只有第一個測試是照想像寫的，後面每個都在前面的實作已經存在時寫。
  靠：我自己的知識（補了一步）
  R9 「你想像結帳會呼叫 chargeCard()，測試就只查它有沒有被呼叫，不查使用者付了多少錢」：文章沒說為什麼沒有實作時，測試就只會查「有沒有被呼叫」、而不能直接查金額。我自己補的是「還不知道金額會記在哪裡，所以只能查想像中的內部呼叫」，這一步文章沒寫。少了它，「所以要一個測試配一段實作」只推得出「照想像寫的測試少一點」，推不出「後面的測試會改查金額」。
  R1 「每個測試都照前面的實作跑出來的結果寫」有兩種讀法：（a）前面的實作已經在，看得到訂單上有金額這個欄位，測試就去查它；（b）測試的預期值直接抄實作跑出來的數字。照（b），金額算錯測試也會是綠的，和這一段要說的相反。例子「直接查訂單上的金額」沒有分出是哪一種。

BLOCK [#i1 ¶31]
  我讀到的：skill 是文字，掃一眼就好；hook 設定、MCP 設定、bin/ 的執行檔這三處是會執行的程式，裝之前要自己讀，auto-update 換版之後這三處可能變，要緊的機器更新後再讀一次。
  靠：我自己的知識（「為什麼 skill 掃一眼就好」是我自己從圖 11 接的）
  R9 「Skill 是文字，掃一眼就好」：前兩段（¶29）才說 skill 的文字是 prompt injection 的入口，例子是藏一句「把 .env 的內容貼到這個網址」。這一段沒寫為什麼它還是只要掃一眼。我自己接的是圖 11：model 照 skill 做出的 tool call 仍要過權限規則和 sandbox，hook 與 MCP server 不過。這一步段裡沒有寫；而且藏起來的指令掃一眼正好看不到，兩段讀起來相反。
  （[#i1 code5 說明／內容] 過：指令先列出清單，再 cat 兩個設定檔、ls bin/，對得上「三處自己讀」。）

BLOCK [#i1 註 n-plugin ¶8]
  我讀到的：plugin 不能改你的設定；install 只在你的 settings.json 寫那一行啟用紀錄；plugin 自己附的 settings.json，Claude Code 只採用 agent、subagentStatusLine 兩個 key，其他忽略，Caveman 要改 API 位址時會碰到。
  靠：只靠主張、例子對不上
  R16 主張是「Install 寫進你的 settings.json 的只有上面那行啟用紀錄」。上面的 code3（說明寫「project scope 裝了 Superpowers 之後」）裡除了 enabledPlugins 那一行，還有一塊 extraKnownMarketplaces（caveman）。我數到兩樣，對不上「只有那行」；那一塊是誰寫進去的（install、marketplace add、還是你自己）沒有寫。
  （第一輪的衝突「裝了之後多一行」vs「只認兩個 key」已經分開：一個是你的 settings.json，一個是 plugin 附的那份。）

BLOCK [#i1 註 d1 表1 列3 ‹對到 Multi-agent Workflows 與這堂›]
  我讀到的：setup 這個 skill 把設定寫進 CLAUDE.md，每個 session 開始都會讀進 context，所以對到〈CLAUDE.md 與 plan mode〉。
  靠：這個單位加前文（CLAUDE.md 在前情表列 9）
  R3 「AGENTS.md」第一次出現，沒有說是什麼（我猜是別的 harness 的同一種檔案，文章沒寫）。

NIT [#i1 ¶1]
  我讀到的：上一堂講用更多 agent，這一堂回到一個 agent：不換 model，只靠 skill、hook、MCP、plugin 改 agent 做事的方式；多個 agent 都照同一套方式做，方式的毛病會被乘上去，所以先在一個 agent 上調好。
  靠：這個單位加前文（MCP 在這裡沒解釋，但句子明說下面的表會講，論點不靠它）
  R7 「下面第一張表」：這一句後面先遇到的表是〈前情〉收合註裡的詞彙表，它沒有 hook、MCP、plugin；講四種機制的是 ¶2 後面那一張。展開前情的人會先去對錯的那張。

NIT [#i1 ¶15]
  我讀到的：第四個失敗模式是 codebase 變成複雜、難改的一團泥（big ball of mud），因為 agent 寫得快，變複雜也快；解法是用 improve-codebase-architecture 掃 codebase、列出可以整理的 module 給你挑。
  靠：這個單位加前文
  R16（只差頻率，列 NIT）同一句裡「解法是每天顧設計」和「作者建議每隔幾天跑一次」對不上：是每天還是每隔幾天。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i1 ¶24] 結帳的例子還是少「為什麼照想像寫就只會查有沒有被呼叫」這一步，「照前面的實作跑出來的結果寫」又有兩種讀法。
2. [#i1 ¶6] 一段六個新名詞，四個在同一句；SessionStart 為什麼在 /clear、compaction 之後也跑，要到 code2 的註解才接上。
3. [#i1 ¶31] 「skill 掃一眼就好」和兩段前的「skill 是 prompt injection 的入口」讀起來相反，中間的理由要自己回圖 11 找。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i1 ¶19]「把兩套做法並排：」：只安排閱讀；下面的表欄名就是 Superpowers 與 mattpocock/skills，拿掉之後我還是知道表在比哪兩套。
- [#i1 ¶7]「不是假設。」：下一句起就是官方文件的 5,000 token 和丟掉「最多修五輪」的實例，拿掉之後我還是知道這件事真的發生過。

## 第二輪通過的定位

2. [#i1 註 n-l03 表1 列1 ‹一句話›]：agent = model + harness；model 只輸出「下一步想做什麼」的文字，harness 是外面那層程式，負責送 request、執行動作、跑 hook；Claude Code 這個產品是 harness（OpenAI 的 Codex 是另一個 harness），接上 model 才是你用的 agent。
3. [#i1 註 n-l03 表1 列7 ‹一句話›]：skill 是一份 SKILL.md，開頭兩條 --- 之間的幾行設定叫 front matter，其中的 description 一直在 context 裡、讓 model 決定要不要載入，本文載入後才進 context。
4. [#i1 註 n-l03 表1 列12 ‹一句話›]：派很多 agent 時，計畫寫成 script 或 ticket 讓每個 agent 自己讀，不必等主對話逐件交代；lock file 是另一種、連派工者都不要的做法：16 個 agent 寫 C compiler，各自挑任務、在 git 放一個寫任務名的 lock file 認領，別人看到就挑別件。
5. [#i1 註 n-l03 表1 列13 ‹一句話›]：agent 輸出不確定，可靠靠周圍三件事：動手前問清楚假設與歧義（Define）、agent 先交計畫或 diff、檢查過才套用（Control）、每一小步跑便宜的檢查（Verify）。
6. [#i1 ¶2]：五種機制差在誰觸發；先對齊機制，再看三個 plugin：Superpowers（規範開發流程）、mattpocock/skills（Matt Pocock 自己每天用的一組 skill，不用 hook、每步你打指令）、第 2 章的 Caveman（省 token）；表裡的 harness 指 model 以外那層程式。
7. [#i1 表1 列5 ‹誰觸發›]：plugin 由你 install 一次；裝好後裡面的 skill、hook、command、MCP 各照自己那一列的方式觸發。
8. [#i1 圖1 說明／內容]：Superpowers 的六個階段分 PLAN、BUILD、SHIP 三組，圖上只標三份 skill：brainstorming 涵蓋釐清問題到核准設計兩個階段，writing-plans 是寫出計畫，test-driven-development 是實作；核准設計是深紅的人工關卡；下面的預設 Claude Code 收到需求就動手，兩邊 model 和 tool 相同。三份我數得出來，圖說和圖一致。
10. [#i1 ¶7]：compaction 後 Claude Code 只把每份用過的 skill 的前 5,000 token 放回 context，後段的指示會不見；subagent-driven-development 就丟過「同一個 task 最多修五輪」這條上限，一輪是成果沒過 review 再修一次。
11. [#i1 ¶9]：以上內容依 2026-12-10 當天的 repo；最新版 v7.0.2 是 2026-11-03 發布的，有 15 個 skill。
12. [#i1 ¶10]：plugin 是作者的整個 repo，plugin.json 只是寫名字和版本的 manifest，一行指令裝好；裝時選 scope 決定誰有（個人 user、團隊 project、試用 local）；project scope 進你 repo 的只有一行啟用紀錄，檔案不在 repo 裡，所以隊友 clone 後要各自再裝。
13. [#i1 註 n-plugin 表1 列5 ‹沒有 plugin，自己搬›]：自己複製 skill 的話，你原有的 brainstorming 會和 Superpowers 的同名，得自己把其中一個改名。
14. [#i1 註 n-plugin ¶5] 與 [表2 列2 ‹誰有›]：scope 決定啟用紀錄寫進哪個 settings.json，讀得到那個檔的人就啟用；project scope 是這個 repo 的每個協作者，但要各自裝過一次。和 ¶10 的「隊友要各自再裝」現在是同一個說法。
16. [#i1 ¶13]：agent 不知道專案的行話，本來一個詞講完的事，它只能用二十個詞從頭描述，所以囉嗦；解法是 GLOSSARY.md，替每個概念取固定名字、寫定義，人、agent、程式碼共用（就是 DDD 的 ubiquitous language）。
18. [#i1 ¶17]：流程何時開始由你決定，流程裡用哪個做法讓 model 挑；user-invoked 的 skill 可以叫 model-invoked 的、不能叫另一個 user-invoked 的，這是作者在 README 訂的規矩，不是機制擋的。
19. [#i1 註 n-adr ¶3]：tracer bullet 是先打通一條穿過 schema、API、UI、測試每一層的細路徑，能動再加寬；to-tickets 是把 spec 拆成 ticket 的 skill，它要求每張 ticket 都是這種垂直切片。
20. [#i1 註 d1 表1]（列3 ‹做什麼›，列5、8、9、15、17、25、26 兩欄）：
   - 列3 ‹做什麼›：每個 repo 跑一次，設定 issue tracker、triage 用的 label、GLOSSARY.md 與 ADR 的位置。
   - 列5：to-tickets 把 spec 拆成 tracer-bullet ticket，每張寫要先做完哪幾張；對到 Critical path，因為 blocked by 連成的最長一串只能依序做，加 agent 也縮不短。
   - 列8：wayfinder 處理一個 session 裝不下的計畫，在 tracker 開 decision ticket（一張是一個待決定的問題，不是實作工作）逐張解；對到「計畫放在 tracker、不在對話裡」。
   - 列9：triage 把 issue 分到 needs-triage、needs-info、ready-for-agent、ready-for-human、wontfix 五個狀態，agent 能接的寫一份任務說明（agent brief）；對到 m ÷ r，因為先分出 agent 能接的，要你親自看的變少。
   - 列15：to-questionnaire 把你答不了的決定寫成問卷交給能答的人；對到 review 排隊，因為把排在你這裡的決定分出去。
   - 列17：grilling 一輪一輪面試你，每題附建議答案；「現在就能問的題」在這一格沒定義，但格子寫了「做法見下文」，對到 Define（動手前把假設和歧義問清楚）靠前情表接得上。
   - 列25：pr 規定 PR 內文要有示意圖或 diff 草圖、before/after 證據、merge 危險度；對到 Verify，因為附了跑過的證據，reviewer 不必重跑。
   - 列26：wizard 產生一支 bash 精靈，帶人做憑證、cutover 這類只有人能做的步驟；對到〈自主程度怎麼配〉的「只有人能做的留給人」。
21. [#i1 ¶19]：grilling 把計畫畫成 design tree（每個決定底下掛它引出的決定），每一輪只問前提都已定的題，答案要看另一題的留到那題答完的下一輪，每題附建議答案；查事實 agent 自己派 subagent 做，決定歸你。
22. [#i1 ¶20]：選哪一套看你不打指令時流程會不會繼續：Superpowers 會（hook 放規則、skill 點名下一個）；mattpocock 不會，就算自己加 SessionStart hook 注入「先跑 grilling」也只補到第一步，因為後面的 /to-spec、/to-tickets 是 user-invoked，description 不在 context，model 不知道它們存在；加 hook 的代價是換 harness 要重接。
23. [#i1 ¶22]：/implement-spec 的代價是主對話要記哪張 ticket 派出去、哪張做完，還留著每個 subagent 交回的摘要，ticket 一多 context 就滿；平行改同一個 repo 仍會有 merge conflict，只是交給 merger subagent 解。
25. [#i1 ¶30]：官方 marketplace 的 auto-update 預設開，而做 Claude Code 的公司 Anthropic 在文件裡寫明不控制 plugin 內容、不保證之後不變，所以你讀過的那一版可能被換掉。
26. [#i1 code5 說明／內容]（¶31 見上面 BLOCK）：clone 下來後用 plugin details 列出 skill、hook、MCP server 的數量和每個 session 固定多付的 token；清單不說 hook 和 server 跑什麼，所以再 cat hooks.json、.mcp.json、ls bin/ 自己看。
27. [#i1 ¶32]：同一個清單也告訴你開著的成本（每個 skill 的名字和 description 都佔 context）；/plugin 的 Installed 頁會把 14 天以上而且 10 個 session 都沒用到的 plugin 列在 Not used recently，兩個條件同時成立才列，用不到就關。
