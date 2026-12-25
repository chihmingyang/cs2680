# 可讀性審查：l03b.html（接縫）　2026-12-25　審了 3 段（#i1、#i2、#recap）37 個 ★ 單位
BLOCK 8　NIT 3

（整份 416 個單位從頭讀到尾；沒有 ★ 的單位沒有發現因為前面被刪而壞掉的。）

BLOCK [#i1 ¶8]
  我讀到的：compaction 之後，用過的 skill 只有前段會放回 context，全部加起來也有上限，所以有的整份不見、有的少後段；例子是 Superpowers 的 subagent-driven-development 少了後段那條「同一個 task 最多修五輪」。
  靠：我自己的知識（補了「從最近用的開始放」），加上後面的圖 5（才確定 subagent-driven-development 是一份 skill）
  R9 「合計也有上限：太早用的可能整份不回來」少一步：文章沒說放回去的順序，為什麼被擠掉的是太早用的，不是最近用的或最長的，是我自己補的。
  R3 「subagent-driven-development」第一次出現，沒說它是一份 skill，也沒說它做什麼；後面的「task」「沒過 review」是誰派的、誰審的，因此也沒有著落。圖 5 才寫「用過的一份 skill，例子是……」。

BLOCK [#i1 註 n-plugin ¶9]
  我讀到的：你也可以在自己的 settings.json 掛 SessionStart hook，例如跑 bootstrap.sh，把 WORKFLOW.md 的內容印出來放進 context；太長會被截成預覽。
  靠：我自己的知識（猜 additionalContext 是 hook 輸出裡「要放進 context 的文字」那一欄）
  R2 「照上面 Superpowers 的做法，把……放在 JSON 的 additionalContext 裡印出來」指不到東西：上面（#i1 ¶6）只寫「執行一支腳本，把這份 skill 的全文印出來，Claude Code 把它放進 context」，沒有 JSON，也沒有這個欄位。照上面做，我會直接 cat 檔案。
  R3 「additionalContext」整份審查包只出現這一次，沒說是什麼欄位、誰讀它；下一句「這個欄位超過 10,000 字元」又接著用它。
  R3 「${CLAUDE_PROJECT_DIR}」第一次出現，沒說指到哪裡；前後解釋過的只有 ${CLAUDE_PLUGIN_ROOT}。

BLOCK [#i1 ¶23]
  我讀到的：tdd 要 agent 先和使用者講好測哪個邊界，然後一個測試配一段實作；一次把測試全寫完的 horizontal slicing 不好，因為寫測試時還不知道實作實際會回傳什麼。
  靠：後面的單位（圖 9 內容「從第二個測試起，寫的時候前面的實作已經在了」）
  R9 「那時還沒有實作……所以它要一個測試、一段實作，再下一個」少一步：第一句才說 tdd 也是先寫測試、最後才寫實作，所以「寫測試時還沒有實作」兩種做法都成立。差別在第二個測試起已經看得到前面的實作，這一步只在圖 9 裡。
  R2 「你」換了人：「先和你講好 seam」的你是使用者，「你只知道自己打算怎麼寫」的你是寫測試的人，也就是 agent。

BLOCK [#i1 code4 說明]
  我讀到的：這段指令在裝之前列出 plugin 帶了什麼；裝好之後也能用「同一個指令」列。
  靠：我自己的知識（猜裝好之後要拿掉 --plugin-dir）
  R1 「裝之後用同一個指令也看得到」有兩種讀法：整行照打，還是只有 plugin details formatter 那一段。Code 裡那一行帶著 --plugin-dir ./formatter，指的是 clone 下來的資料夾，裝好的 plugin 不在那裡；而且 code 裡不只一個指令，沒說是哪一個。

BLOCK [#i2 圖2 說明]
  我讀到的：圖裡 hook 那一列講的是 Claude Code 的 hook 能改到哪裡，用的是 updatedToolOutput 這個欄位；MCP 那一列是 Caveman 自己的 tool。
  靠：這個單位加前文，但第一句寫不出確定的意思
  R1 「Hook 那一列是 Claude Code 的 hook」看不出在和什麼區分：是「不是 Codex 等別的 harness 的 hook」，還是「不是 Caveman 那 4 個 hook，只是在講 hook 這種機制做得到什麼」。圖的主題是「Caveman 在哪裡壓 token」，MCP 那一列又明說是 Caveman 的，所以我讀完不知道 Caveman 到底有沒有用 hook 壓 tool 結果。

BLOCK [#i2 ¶6]
  我讀到的：30.5% 是從特別挑過的場景換算來的，不能當成自己會省的數字，要自己量。
  靠：這個單位加前文
  R1 「你能省幾成，要用自己的任務量」有兩種讀法：「用自己的任務去量」，或「看自己的任務量（工作量）有多大」。後一種是「任務量」三個字最先讀到的意思，結論就變成省多少取決於做多少事。

BLOCK [#i2 ¶8]
  我讀到的：GLOSSARY.md 把一件事定成一個名字，agent 回報時就少寫很多字；例子裡長的那句換成「materialization cascade 有問題」。這是作者的經驗，沒有量測。
  靠：我自己回頭找（GLOSSARY.md 是 #i1 ¶12 裡 mattpocock/skills 的東西，所以 README 應該是它的）
  R2 「README 舉的例子」「這是作者的經驗，repo 沒有量測」沒說是誰的。這一章到這裡的 README 都是 Caveman 的（¶3「Caveman 早期的 README」、圖 4「早期 README」、¶5「比 README 少得多」），前一段也在講 Caveman 自己的測試，照順序會讀成 Caveman 的 README、作者和 repo。

BLOCK [#i2 ¶11]
  我讀到的：每個 request 都要過 proxy，所以用 model 壓太貴，而且壓出來每次不同會讓 prefix cache 失效，因此用固定規則的程式；記憶檔只壓一次，可以用 model。
  靠：我自己的知識（補了「model 對同一段輸入每次寫出來不一樣」）
  R9 第二個原因少一步：主張是「input 不用 model 壓」，這裡只說「同一段內容若每次壓出來不一樣，cache 就讀不到，所以 engine 要壓出同一串 bytes」，沒說用 model 壓就會每次不一樣。「輸出不確定」前面只在第 1 章講 agent 時提過，這裡沒有接起來。
  R7 「Engine 解析不了或壓完沒變小的內容，就原樣送出」插在 cache 的理由和「記憶檔反過來用 model」中間，和前後兩句都不是同一件事；「反過來」要跳過它才接得到「不用 model」。

NIT [#i2 ¶1]
  我讀到的：這一章講 Caveman，一個省 token 的 plugin，用了 skill、hook、MCP，再加一支本機 proxy，把塞滿 context 的 tool 輸出壓短。
  靠：這個單位加前文
  R14 直接跳進這章的人看不出要回答什麼問題：「改的是 token 的進出」是主題，不是問題。Skill、hook、MCP、harness 四個詞直接用，沒標在第 1 章。

NIT [#i2 ¶10]
  我讀到的：Caveman 壓 output、input、記憶檔三處，其中 input 用 Go 寫的 engine 依內容類型壓，不呼叫 model。
  靠：這個單位加前文
  R7 ¶2 說「Caveman 兩邊都壓」，只有 skill 和 proxy；這裡變成三處，多出來的記憶檔前面沒提過，也沒說是什麼在壓它。〈前情〉說 CLAUDE.md 會讀進 context，所以它也是 input，這裡卻和 input 並列。

NIT [#i2 註 n-caveman code2 說明]
  我讀到的：這是安裝 CLI 時寫進 settings.json 的 env，把 request 導到本機 proxy。
  靠：這個單位加前文（這個收合註的 ¶1）
  R7 前一個單位在講 Claude Code 內建的截斷，下一個就是 settings.json 的 env，中間沒有過渡。說明它的是 ¶1 的「寫進去的是下面的 env」，中間隔了零件清單、兩張表和截斷那一段。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i1 註 n-plugin ¶9] 「照上面 Superpowers 的做法」指到的上面沒有 JSON，也沒有 additionalContext，照著做做不出來。
2. [#i1 ¶8] 一段裡有兩種上限（放回 context 的合計、最多修五輪），少了「為什麼是太早用的不回來」，例子的主角又沒說是一份 skill。
3. [#i2 ¶11] 一段裡有兩個原因、一條例外、一個對照和一條原則，第二個原因缺「model 每次寫得不一樣」那一步，要自己補才接得到主張。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i2 圖2 說明]「要改整個 request，靠 proxy。」：圖裡 proxy 那一列已經寫「整份都改得到」。
- [#i2 ¶10]「量最大的 input 不用 model（三處各由誰壓，收在下面的查閱）。」：這一段的第一句已經說不呼叫 model，下一段開頭又說一次；查閱的標題自己寫了「三處壓縮各由誰做」。
- [#i1 ¶6]「Description 只說每個 skill 什麼時候用，這條規則把「先查」變成每次都要做的事。」：前一句已經說動手之前先查、有就一定要載入。
- [#recap ¶5]「Skill 的清單、安裝指令、Caveman 的零件收在各章的收合註。」：讀到這裡的人已經經過那些收合註。

全部通過的單位不列。
