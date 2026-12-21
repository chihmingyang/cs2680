# L8c 第一輪 TRIAGE（2026-12-22，作者）

三份報告共 53 個 BLOCK：fix 53、strict 0、needs-source 0。兩處是靠刪掉查不到依據的細節修的（標「刪」），列在最後。修法照順序：能刪 → 能搬 → 合併名字 → 才補字。定位是第一輪的。

## 導讀（6，全部 fix）

- [#tldr ¶2] fix：¶1 最後補上名字 prompt injection；system prompt 加半句來歷；classifier 寫成「偵測 prompt injection 的」；100 則改成「兩種都裝上之後」測的。
- [#tldr ¶3] fix：「兩樣」寫出是哪兩樣；破壞的例子從 push 換成刪 branch、改 CI 設定（push 會和對外管道混）；刪掉 context、token 序列、記憶、別的 agent 的回報、source／sink 這些詞；補 lethal trifecta 的名字與例子的對應。
- [#tldr ¶4] fix：標題改成「讓 model 判斷『這段是不是指令』的防線」；三種寫成和 ¶2 同樣的詞（刪掉「提示語」「訓練出來的優先序」）；「0%」改成「100 則全擋」；補 adaptive attack 的名字；刪掉「邊界」。
- [#tldr ¶5] fix：寫明是 model 先只看你的要求排步驟，補 plan-then-execute 的名字；刪掉「參數照來源檢查」那一件事；補 coding agent 為什麼付不起；「邊界」改成三個具體的做法；例子對回 issue 加 label；84%／77% 補「一篇論文拿同一組任務比」。
- [#tldr ¶6] fix：拆成兩條。前一條補 subagent 是什麼、為什麼不可信、AI Control 的名字，刪掉「邏輯一樣」「弱但可信」「受監看的那一方」；後一條只講兩個數字。
- [#tldr ¶7] fix：「入口」改成「prompt injection 的一部分」；刪掉 OWASP 那一句（可以刪的句子）。

## 第 1–4 章（24，全部 fix）

- [#i1 註 n-prev 表1 列4 ‹一句話›] fix：補 permission mode、Manual mode、auto mode 各一句（第 5、7 章要用）。
- [#i1 code1 說明] fix：改成「Anthropic 的 API」。
- [#i1 圖2 說明] fix：sink 的定義改成「敏感的操作」並列出三種；圖說最後一句改成「左邊任何一條路都可能讓 model 提出右邊的 tool call，造成哪種損害看最下面兩行」；色名對回圖裡的標籤。
- [#i1 ¶6] fix：寫成「設定檔與 plugin 可以指定 harness 自動執行哪些程式」，並說這一堂不講。
- [#i1 ¶9] fix：兩類改用「靠不靠 model 判斷」分（classifier 在文字進來之前擋，也算靠判斷），並在這裡給兩個名字 model 層、system 層，說明 system 不是 system prompt。
- [#i2 標題] fix：章首補一句 attack surface 就是第 1 章的三條 source。
- [#i2 ¶5] fix（刪）：拿掉 user-driven（不是 tool result）；hidden 從清單移出，寫成「兩種都可以做成人看不到」。
- [#i2 ¶8] fix：補「agent 會自動把讀到的東西存進去，所以外人不必碰 store」這一步。
- [#i2 ¶9] fix：刪掉 embedding 與「角落」，改用「照相似度取回」講；誰讓 trigger 進到 query，論文摘要與我讀到的內文沒有寫明，正文不寫（見最後）。
- [#i2 ¶10] fix：eval 改成測試；embedding model 改成「算相似度的 model」。
- [#i2 ¶14] fix：runtime 改成 harness。
- [#i3 ¶1] fix：章首改用第 1 章給的名字 model 層；表 1 的 Prompt 那一列補「在 system prompt 寫一句」；detector 全章改成 classifier（章名、小標、表、圖）。
- [#i3 ¶4] fix（刪）：63% 拿掉，改成「在各種攻擊的測試上都更耐打」；system message 改成 system prompt。
- [#i3 圖1 內容] fix：表 1 的例子改成 MetaSecAlign，classifier 那一列加 PIGuard，和圖同名。
- [#i3 ¶11] fix：「三樣能力」寫出是哪三樣。
- [#i4 標題] fix：第 1 章先定義 system 層；本章第一句再說它放在 model 外面的程式裡。
- [#i4 ¶8] fix：寫清楚 Dual LLM 縮小了參數的洞但沒有補完（email 位址仍可能被填成攻擊者的），由下一節補；Claude Code WebFetch 那一句刪掉（第 7 章的表有）。
- [#i4 圖2 說明] fix：P-LLM、Q-LLM、interpreter、policy 在圖之前的那一句先給名字；三個零件的清單搬到圖後、code 之前。
- [#i4 ¶14] fix：補 taint tracking 的名字，接回第 1 章的 source／sink。
- [#i4 ¶16] fix：小標改成「CaMeL 的代價」。
- [#i4 表1 列3 ‹多少›] fix：這一列拿出表，寫成表前的一句。
- [#i4 表1 列3 ‹原因›] fix：同上。
- [#i4 ¶20] fix：主張改成「每一種都有明顯的代價」，第一種補「人要一直按確認」。
- [#i4 ¶24] fix：在這裡定義「邊界」（由作業系統與遠端服務強制、不經過 model 的判斷），並寫出三樣各做什麼。

NIT 也改了：圖 2 左下的字改成「另一個 agent 會接手」；圖 1 圖說改成問攻擊成功率；第 3 章章首提到 100 則；圖 2 的 aria 不再寫「四個零件」。可以刪的四句都刪或改寫了。

## 第 5 章–查閱（23，全部 fix）

- [#i5 ¶1] fix：第二種情況補原因（中途有沒有被帶偏，事後才知道）。
- [#i5 ¶2] fix：小標改成「AI Control 的設定」，不再用沒定義的 control evaluation。
- [#i5 ¶6] fix：拆成一段（任務、紅隊、backdoor、藍隊、protocol）加兩項清單（safety、usefulness）；L5 的類比刪掉。
- [#i5 圖2 內容] fix：拿掉「不用 U」那一列（2% 的來由查不到）；8%、20% 都寫出是什麼的比例，和圖 1 的「接下來的 8%」同一個寫法。
- [#i5 ¶11] fix：改成「safety 高的幾列」的共同形狀，並改成「最可疑的交給人，次可疑的不直接用 U 的版本」。
- [#i5 ¶13] fix：50% 拿掉；「預設的攻擊」接到 static attack，「紅隊知道 protocol」接到 adaptive attack。
- [#i5 ¶14] fix：門檻與兩組數字拿掉，留「九成以上」「仍是 100%」「最多剩七成」。
- [#i5 ¶16] fix：正文改成「三個角色和 critical action」；欄名改成「在你的流程裡」。
- [#i5 表1 列2 ‹怎麼用›] fix：auto mode 在〈前情〉補了；這一格寫明 classifier 做的是放不放行。
- [#i5 ¶17] fix：補前提（harness 裡有權限檢查，改它等於改防線），並標成本文的判斷。
- [#i6 圖1 內容] fix：圖裡的小字寫明 Delimiting 是 delimiter、Repeat prompt 是 prompt sandwiching。
- [#i6 ¶4] fix：改成「只看 ASR，它和最好的那一列幾乎一樣」。
- [#i6 ¶8] fix：injection case 改成 security test case。
- [#i7 圖1 說明] fix：「process 外面」「model 外面」統一成「agent 外面」；圖說改成兩個問題加第三格；小標改成「配置的順序」。
- [#i7 ¶7] fix（刪）：hook、skill、CLAUDE.md 拿掉，改成「repo 與家目錄裡的設定與擴充」。
- [#i7 ¶11] fix（刪）：action-selector 的括號與「第二種」拿掉，同一個例子只叫 Dual LLM。
- [#i7 ¶12] fix：先用一句定義邊界；欄名改成「算不算邊界」，每格寫「不算：靠什麼」或「算」。
- [#i7 表1 列4 ‹依據›] fix：依據改成「問得多了人會直接按同意」，Manual／auto 的事放後半句；「互動 session」改成「你在 terminal 開的 session」。
- [#i7 表1 列6 ‹依據›] fix：補「sandbox 包的是 shell 指令，不包 Claude Code 自己，指令失敗時可以改在外面重跑」。
- [#i7 ¶14] fix：小標與第一句用 human-in-the-loop。
- [#i8 表2 列1 ‹擋什麼›] fix：改成「最多影響選清單上的哪一個，選不到清單以外的」。
- [#i8 表2 列5 ‹放棄什麼›] fix：「同上」寫開。
- [#i8 表2 列6 ‹擋什麼›] fix：補例子（客服 chatbot 的使用者是外人）。

NIT 也改了：圖 2 的圖說改用圖裡的名字；tool filter 的 17% 與 7% 補半句；第 7 章章首說明是設計什麼時的順序。可以刪的四句都刪了。

## 靠刪掉細節修的兩處（之後查得到再補）

- Instruction hierarchy 的「up to 63%」：原文沒有讀到它量的是哪個指標、和什麼比，正文不寫數字。
- AgentPoison：誰讓 trigger 出現在 query 裡（攻擊者自己送，或夾在別人的 query 裡），我讀到的轉述沒有寫明，正文只寫「一則 query 帶著這段字」。

# 第二輪（2026-12-22）

三份報告共 19 個 BLOCK：fix 19、strict 0、needs-source 0。沒有第三輪，每一處修完由作者照審查者的讀法重讀過。定位是第二輪包裡的。

## 導讀（1）

- [#tldr ¶5] fix：補上是誰執行（「之後由一段程式照這份清單執行，model 讀了 issue 也不能再加步驟」），並對回開頭的例子（清單上沒有「讀另一個 repo」，那種外洩做不出來）。標題後半句改成帶這件事的「步驟先排好，之後由程式照著跑」。
- NIT 與可以刪的也改了：¶3 的標題不再以「問題」開頭；¶4 的「上面那三樣」改成「lethal trifecta 的三樣」；¶6 標題的後半句刪掉。

## 第 1–4 章（9）

- [#i2 ¶3] fix：Passive 的例子拿掉「公開的 issue」，issue 放到 Active（直接送到 agent 面前），和全堂的例子一致。
- [#i2 ¶5] fix（刪）：例子只留 HTML 註解與白底白字，編碼字串與圖片裡的字拿掉。
- [#i2 ¶6] fix：「每一站的防線」改成「防線」；¶8 的「寫入那一站」改成「寫入的時候」。
- [#i2 ¶7] fix：重新查了原文，論文沒有限定帶 trigger 的 query 由誰送。正文照實寫，再加一句標明是本文的理解的說明（攻擊者可以挑時機，在那之前 store 完全正常）。
- [#i3 圖1 說明] fix：圖說改成 prompt 類與訓練類才有靜態數字，classifier 類只有 adaptive 的；並寫明圖只畫 12 個裡的 5 個。
- [#i4 ¶9] fix（合併）：不再另取 P-LLM、Q-LLM 兩個名字，全章與圖沿用上一節的 privileged LLM、quarantined LLM；這一段的新名字剩 CaMeL、interpreter、policy。清單裡重複的 Q-LLM 那一項刪掉。
- [#i4 圖2 內容] fix：圖裡的「你的 query」改成「你的要求」。
- [#i4 表1 列2 ‹多少›] fix：基準改成和上一列同一個名字「不設防的 agent」。
- [#i4 ¶24] fix：補一句邊界和 sandbox 的關係（同一種做法，包住的是整個 agent，再加上 credential 的權限）。
- NIT 也改了：2.3 不用「第一、第二」；第 3 章章首重說 model 層指什麼，刪掉「這一章看它們實際買到什麼」。

## 第 5 章–查閱（9）

- [#i5 ¶9] fix：統一用「稽核」；寫清楚 U 是每一題下手的機率都很低，所以開頭那 100 題多半碰不到，後面 4,900 題總會出手；刪掉「抽查的預算…」。
- [#i5 圖2 內容] fix：重新查了原文，trusted editing 的 20% 含交給人的 2%，T 改的是第 2% 到 20%。圖改成「次可疑的 18%」，和 defer to trusted 的「次可疑的 8%」同一個寫法。
- [#i5 ¶13] fix：改成點名「safety 最高的兩列（defer to trusted、trusted editing）」，訊號寫成「T 的可疑分數」。
- [#i5 ¶16] fix：「仍是 100%」改成「也沒有讓它下降」，不再和前一個「九成以上」打架。
- [#i5 ¶19] fix：「可信的訊號」改成「T 的分數」；L8d 那一句另起一段，先說它是另一種該算 critical action 的改動。
- [#i7 圖1 內容] fix：第一格改成「外洩或破壞的組合，拆得掉嗎」，小字寫「外洩要三樣、破壞要兩樣，少一樣就不成立」，對回第 1 章的兩組；做法加「唯讀的 tool」，正文的清單也補了破壞那一組。
- [#i7 表1 列4 ‹依據›] fix（搬）：格子只留「問得多了人會直接按同意」；Manual／auto mode 的事搬到表後，寫出結論（預設替你把關的是 classifier，不是你），並舉一個防護的例子。
- [#i7 表1 列6 ‹依據›] fix（合併）：改用全篇的詞 agent 與 harness，不再單獨寫 Claude。
- [#i7 ¶14] fix（刪）：OWASP 那一句拿掉（〈查閱〉的 ASI09 仍指到這一節）。
- NIT 與可以刪的也改了：6.2 寫出兩個 ASR；7.2 的「很多自動整理的需求…」刪掉；5.3 的 resampling 補了紅隊怎麼繞（只送出 monitor 不會起疑的動作）。

## 留給 James 的

沒有修不掉的 BLOCK。一處是照原文沒寫的事實加了本文的理解：[#i2 ¶7] AgentPoison 帶 trigger 的 query 由誰送。
