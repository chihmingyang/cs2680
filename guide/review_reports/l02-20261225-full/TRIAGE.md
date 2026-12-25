# l02 全頁重審的處理（兩輪）　2026-12-25　checklist v19

範圍：正文第 1–5 章（248 個單位，一包一個審查者）。導讀（tldr）第一輪審了（`l02-full-tldr-r1.md`，BLOCK 1、NIT 1），但統籌中途通知另一個 session 正在改寫全站導讀，所以導讀的報告只留檔、頁面沒有照它改，也沒有 mark。

報告：`l02-full-a-r1.md`、`l02-full-a-r2.md`（第二輪的定位清單 `l02-full-a-r2-targets.md`）。

## 第一輪：BLOCK 17、NIT 8（fix 14、strict 2、needs-source 1）

- #i1 註 n-token ¶2　strict（Systems Overview、Inference Basics 在頁面上是連到別堂的連結，審查包不印連結）；「年初」補成「同年年初」。
- #i1 圖2 滑桿　fix（合併）。「system prompt」改成全頁用的「系統指令」，括號帶一次定義。
- #i1 圖4 內容　needs-source → 查了仍沒有。mcp 文件只寫先列名稱，沒寫放在哪一欄；code2 註解寫明「官方文件沒寫放在哪一欄，這份示意沒有畫」；圖裡的 schema 改成「完整定義」。
- #i1 註 d1 ¶2　fix。「各家差在兩處」改成「換欄位名稱之外，最常踩到的差別有兩處」。
- #i2 ¶2　fix（補推理的一步）。為什麼品質類的規則不也寫成程式：程式只擋得住寫得成比對條件的事。
- #i2 表1 列5 ‹機制›　fix（合併）。「schema 用 ToolSearch 載入」改成「完整定義用到才載入」。
- #i2 表1 列5 ‹擋得住嗎›　fix。補「它只提供 tool」。
- #i3 ¶8　fix（刪）。「這裡不計寫入 cache 的加價」拿掉。
- #i3 ¶11　fix。「差別來自它放在哪裡」改成「差別在 harness 之後會不會把它重新放回 context」；題庫 k 點與一題解析跟著改。
- #i3 表1 列3　fix。版本號前面補 Claude Code。
- #i4 圖1 內容　fix。圖裡那一行改成「其中 auto mode（下一節）請另一個 model 判斷」。
- #i4 圖3 內容（難讀 3）　fix，見第二輪。
- #i4 ¶5　needs-source → fix。原文兩句都是文章自己說的，改成「文章的解讀是提示一多，人就不再細看」。
- #i4 ¶10　needs-source → fix。補 sandbox 的 auto-allow（sandbox 裡的 shell 指令大多不問就跑），84% 才推得出來。
- #i4 註 n-modes plan 那一列（難讀 1）　needs-source → fix，見第二輪。
- #i5 ¶3　fix。小標後面補一句正文：三種能力同時存在會怎樣、所以拿掉一種。
- #i5 圖2 說明　strict（Rule of Two 的內容寫在圖裡，讀者先看到圖；審查包把圖說印在圖前面）；仍在圖說括號補了一句它的內容。

NIT：#i1 ¶1 修（章首補這一章回答什麼）；#i2 ¶11 修（跳到 CI 之前補一句過渡；12-11 也標過）；#i5 表1 列1 不修（圖上的字就是「先摘要網頁」，審查包印的是 aria-label）；#i1 圖4 說明、#i2 圖1 說明、#i4 圖1 說明、#i4 圖4 說明、#i3 code3 說明不修（圖說一行，圖自己講結論）。

最難讀的三處：n-modes plan 列（修）、#i2 ¶9（修：拿掉 frontmatter 這個詞，最後一句改成「照不照做還是由 model 決定」）、#i4 圖3（修）。

可以刪的句子：「這不是 bug。」刪；#i3 ¶12 的括號刪；#i4 表1 列4「前三類都不改東西…」刪；「常駐的一行是租金」今天第二次被標，不能再判 strict，改成「所以常駐的一行像租金，session 跑幾圈就付幾次」（留「租金」這個詞，Extending Claude Code 與 Agent Memory 連回來用它）；#i4 註 n-modes ¶1 不刪（它多了 claude -p 的預設與「終端機和 VS Code」的範圍，查閱用）。

## 第二輪：BLOCK 1、NIT 0（21 條定位，20 條通過）

- #i4 ¶4 與圖3　fix，**修完沒有再審**。兩輪都標：圖裡 default、dontAsk、plan 三格對不出「越右越多」。圖的三格改成 plan「讀和探索／改檔先擋下」、default「讀 + allow／其他問你」、dontAsk「讀 + allow／其他拒絕」，bypassPermissions「全部／都不問你」；正文括號寫明最左邊三種不問就跑的差不多、差在其餘動作怎麼處理。題庫 k 點跟著改。
- #i4 註 n-modes plan 列（兩輪都在最難讀的三處）　當 BLOCK 修，**修完沒有再審**。一格拆成三行：讀檔、改檔、shell 指令，classifier 的分支寫在 shell 那一行。
- 難讀 3 #i1 註 d1 ¶2「對 model 來說都是環境回來的觀察」　刪（也在可以刪的句子裡）。
- 可以刪：#i2 ¶9「所以確定的是載入，不是遵守」改成不重複的說法；#i1 圖2 滑桿重複的一句是審查包把最後一步印了兩次，頁面沒有重複。

## 紅字

- 4.3：原本標的「使用者接受了 93% 的權限提示」只剩數字，改標「提示一多，人就不再細看自己同意了什麼」。
- 5.2：補了正文之後標「防法是拿掉其中一種」（原本這個小標沒有紅字）。
- 1.3、2.2 兩個小標仍沒有紅字，這次沒動（文字沒改）。

## 留給之後

- 4.2 的圖把 plan 排最左，但帳號能用 auto mode 時 plan 也會跑 classifier 核准的 shell 指令。圖是照「出錯多難挽回」選 mode 的整理，沒有重排；要不要重畫由 James 決定。
- 導讀的 BLOCK（〈Extending Claude Code〉沒說是另一堂、「這堂只講到」的範圍）留給改寫導讀的 session。
