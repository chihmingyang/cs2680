# l02b triage（整頁重審，兩輪，2026-12-25）

正文（i1–i6，275 個單位）：第一輪 BLOCK 18／NIT 5：fix 16、strict 1、needs-source 1（第二輪查到原文，改了）。第二輪（只審 25 個定位）BLOCK 10：fix 9、strict 1。兩輪後沒有再審的 BLOCK：見最後一節。
導讀（tldr）：審查者開了（r1 BLOCK 1、r2 BLOCK 0／NIT 1），報告留在這個資料夾；統籌 session 中途更正範圍，導讀由另一個 session 改寫，所以**沒有照報告改頁面**，也沒有 mark tldr。

## 第一輪（l02b-full-a-r1.md）
- B #i1 ¶1｜fix｜首句不再用 context、compaction 當已知的詞：「一次對話（一個 session）結束就全部消失」；compaction 改成「舊的內容被換成摘要（compaction）」。
- B #i1 前情 列1｜fix｜一格七個名詞，拆成兩列：Model、harness、agent／Tool call、一圈、session。也是最難讀第 1 處。
- B #i1 前情 列2（Context）｜fix 一半、strict 一半｜「API」補成「Model 的 API」；token 不解釋（strict：一般軟體工程師都懂的詞）。
- B #i1 前情 權限規則｜fix｜「設定檔 settings.json」；拿掉 plan、default、auto 三個沒解釋的 mode 名，只說它決定不問你就能做的範圍。
- B #i1 表1 內容列、用來放列｜fix｜兩列回答同一題，刪「內容」那一列；「用來放」寫具體（團隊的標準，build 與 test 的指令／你的偏好、你給過的糾正、專案脈絡）。題庫 k27.2 與 k27 的要點跟著改，表1 的定位往前一列。
- B #i1 ¶4｜fix｜「都分成四層」對不上圖的五層：補「settings.json 另外多一項命令列」；「規則卻相反」第二輪後整個拿掉，只留「差在兩件事」。題庫三處「相反」改「不同」。
- B #i1 表2 +2.4%｜needs-source → fix（第二輪）｜原文沒寫單位，Table 5 算出來是百分點，改成「+2.4 個百分點」，`guide/sources/l02.md` 補一行。
- B #i1 ¶12｜fix｜「給 agent 規則」改「給 agent 一份規則檔」，和前面的 context file 是同一種東西。
- B #i1 ¶15｜fix｜「每個檔案用 type 欄位標記」改成「一條筆記存成一個檔，檔頭的 type 欄位標出它是哪一種」。
- B #i1 n-tree ¶1｜fix｜AGENTS.md 補「好幾家 coding agent 共用的規則檔」。
- B #i2 ¶2｜fix｜補 handler 是什麼；prompt 與 agent 的差別（問一次／開 subagent 查證）照官方 hooks 頁寫。第二輪改成表。
- B #i3 ¶5｜fix｜5,000 token 寫明是「每個 skill 的 body」（官方 context-window 頁）。
- B #i4 ¶5｜fix｜補少的一步：Claude Code 要先知道怎麼啟動它或連到哪個 URL。
- B #i4 ¶7｜fix｜gh 寫成「GitHub 的 CLI」；「本來就會用」補原因（常見的 CLI，model 從訓練資料學過）。
- B #i4 ¶11｜fix｜「（查閱的 gateway）」改「（MCP gateway，見章末的查閱）」。
- B #i4 ¶17｜fix｜寫出審查什麼：說明文字和 tool 定義會進 context；和 ¶18 併成一條（見可刪）。
- B #i6 圖1｜fix｜第四問「每次任務」改「大多數任務」，和第 1、3 章同一條線；plugin 那一問第二輪重畫。也是最難讀第 2 處。
- N #i1 圖6 說明｜不改｜審查包的圖內容描述沒印顏色，頁面上看得到藍、黃。
- N #i3 ¶3｜fix｜加「另外，」。
- N #i3 圖4｜不改｜56% 沒觸發是 Vercel 原文的寫法，正文兩處引用它。
- N #i4 ¶3｜fix｜「Client 和 server 之間的訊息格式」。
- N #i5 圖2 說明｜fix｜先說這張圖畫什麼，再說 marketplace。
- 難讀 3 #i2 ¶7｜fix｜一段換四次主題，在「擋不擋得到，要看是誰在下指令」分成兩段；題庫 k 的定位後四條改 ¶8。第二輪沒有再上榜。
- 可刪 #i1 ¶14「團隊一起用 agent 時，每個人遇到問題就加一條規則，沒有人刪舊的。」｜不刪｜它帶的是機制（為什麼只加不刪：沒有人負責刪），小標只有名字；題庫 k 與一題的題幹靠它。第一次被標。
- 可刪 #i6 ¶1「放錯的代價前面都看過：…」｜刪｜12-11 也被標過，第二次。
- 可刪 #i4 ¶18「接之前先問兩件事。」｜併進 ¶17｜不另立一條；題庫 k 的定位少一個。

## 第二輪（l02b-full-a-r2.md）
- B #i1 前情 列1｜strict｜「Claude Code 就是 harness」和導讀「Claude Code 這類程式叫 agent」：這一格自己有一句把兩個名字接起來（「兩個合起來是導讀說的 agent」）；導讀不在這次的範圍。
- B #i1 表1 用來放｜fix｜拿掉「流程」（導讀說某類任務的流程該做成 skill）。
- B #i1 表2 +2.4%（兩輪都標）｜fix｜見上。
- B #i1 ¶12｜fix｜寫出規則從哪裡挑：取自 GitHub 上別人寫好的規則檔（來源檔 12-10 的紀錄）。
- B #i1 n-tree ¶1｜fix｜「同一項設定」改成「settings.json 的同一個 key」，指回本章合併規則的圖；skills/、agents/ 同名時誰贏，頁面沒有來源，不寫。
- B #i2 ¶2（兩輪都標）｜fix｜五種 handler 搬進表（Handler／事件到了做什麼／一定執行嗎），段落只留結論；agent 那一列註明只是 handler 的名字。第 2 章原本的表1 變表2，題庫定位跟著改。
- B #i3 ¶5（兩輪都標，第二輪最難讀第 2 處）｜fix｜刪「載入也有一個容易忽略的細節：」；「不會重讀」改「不會從檔案再讀一次」；「在 body 裡寫成常設的規則」；「附屬檔案」改 references/。一段仍有四件事，沒有再拆。
- B #i4 ¶17｜fix｜「安裝」改「接」，和本章其他地方同一個詞。
- B #i5 圖2 說明｜fix｜「目錄」一詞兩義：改成「資料夾」與「一份清單」。
- B #i6 圖1（兩輪都標，兩輪都是最難讀）｜fix｜重畫：plugin 移出「第一個答是就停」的那一串，放在虛線下面當選好之後另外問的一題；aria-label、題庫 k53.1 跟著改。「hook 或權限規則怎麼選」不在圖裡補，下表第 6 列有。
- 難讀 3 #i1 ¶4｜fix｜拿掉「規則卻不同」（「規則」在這章另有兩個意思）。
- 可刪 #i3 ¶5 首句｜刪。
- 可刪 #i6 ¶1「都從它本身出發：…」｜刪。
- 可刪 #i1 ¶15「CLAUDE.md 由人維護，auto memory 由 Claude 自己寫，」｜刪（表1 已經說過）。

## 兩輪後沒有再審的地方
第二輪的 9 個 fix 都沒有第三輪審查。改動最大的兩處：#i2 ¶2 的新表、#i6 圖1 的重畫（圖看過截圖，沒有溢出）。#i3 ¶5 一段仍有四件事。
