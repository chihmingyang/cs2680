# 可讀性審查：l04b.html　2026-12-25　審了 3 章 153 個單位
BLOCK 13　NIT 4

BLOCK [#i3 圖1 內容]
  我讀到的：依手上的線索選找法：名字猜得到用 grep／glob，只知道意思用 semantic search，想看全貌用 repo map，有 stack trace 用 extrinsic signal，要跟著 reference 改用 LSP；每種各附一個代價。
  靠：後面的單位
  R2 「semantic search，要建索引並一直同步」「repo map，要同步」：同步是誰跟誰同步，這裡沒寫。Semantic search 的要到 ¶6 才知道是索引跟程式碼；repo map 的「要同步」到本章結束都沒有任何一段解釋（¶7、圖4、¶8 都沒提同步）。
  R13 「索引」在這裡第一次當代價出現，是什麼、為什麼要建，要讀到 ¶5／圖3 才知道。

BLOCK [#i3 ¶3]
  我讀到的：grep 搜文字、glob 比對檔名；例子「修 login 的 timeout」用 grep 找到 37 行、glob 列出 auth 底下兩個檔、read 讀 retry.ts，共三個 tool call。
  靠：只靠主張、例子對不上
  R16 例子裡 grep 已經列出 src/auth/retry.ts 和 session.ts，接著的 glob 回的還是這兩個檔，我指不出 glob 這一步多找到了什麼、為什麼需要它。
  R16 任務是「login 的 timeout」，grep 的結果裡 session.ts:40 才有 `elapsed > timeout`，例子卻去讀 retry.ts、改 RETRY_MS；為什麼是這個檔，文章沒寫。

BLOCK [#i3 ¶4]
  我讀到的：grep、glob 不建索引所以結果永遠是現況；代價是只比字面（timeout 找不到 deadline），以及每搜一次花一圈和一段 context。
  靠：我自己的知識
  R9 「不用建索引，所以永遠反映 repo 的現況」：文章到這裡還沒說索引是另外存的一份、會落後於檔案；「所以」前面少了這一步，我是用自己對索引的認識補的（¶6 才寫）。

BLOCK [#i3 ¶5]
  我讀到的：semantic search 用 embedding model 把文字變成向量，意思近的向量距離近，所以 rate-limit 會找到叫 throttle 的程式碼。
  靠：後面的單位
  R3 「這一整套就是 RAG 的檢索那一步」：RAG 第一次出現，這一句沒說它是什麼；要展開後面的註 n-rag ¶1 才知道。少了那個註，這句對我沒有資訊。

BLOCK [#i3 圖3 內容]
  我讀到的：上排把 repo 的檔案切段、每段算成向量存起來；下排把問題也算成向量，找最近的幾個，回傳對應的段落，例如 throttle.ts；檔案改了向量要重算。
  靠：我自己的知識
  R3 「chunk」第一次出現，沒有說是什麼（多大、怎麼切），之後整章也沒有解釋；¶5 用的是「一段文字」，我得自己判斷 chunk 就是那一段（R15）。
  R3 「vector database」在這裡第一次出現，解釋在後面的註 n-rag ¶2。

BLOCK [#i3 ¶15]
  我讀到的：這些編輯器功能要懂語言，以前 N 個編輯器 × M 種語言各寫一套；LSP 把「懂語言」拆到 language server，一種語言一個，變成 N + M；兩邊用 JSON-RPC 溝通。
  靠：這個單位加前文
  R18 一段裡第一次出現的名詞有五個：language server、pyright、rust-analyzer、MCP、JSON-RPC，我要回頭分哪個是協定、哪個是程式、哪個是例子。
  R3 「Extending Claude Code 的 MCP 也是同一個思路」：MCP 在這一句沒有解釋，要讀後面的註 n-mcp 才知道它是什麼。

BLOCK [#i3 圖9 內容]
  我讀到的：grep 的累積成本從零起每查一次加一筆；semantic search 和 LSP 先付一筆建置成本、之後每次加得少；兩線交叉，查得少 grep 划算、查得多索引划算；repo 變大通常更偏向索引。
  靠：我自己的知識
  R9 「之後每次查詢回來的內容少得多，所以緩慢上升」：前面沒有任何一段寫過 semantic search 或 LSP 一次查詢回來的東西比 grep 少。前文寫的是 grep「只回符合的行」、semantic search 回整個 chunk，照字面讀反而是後者比較多；這條線為什麼比較平，少了一步。

BLOCK [#i4 ¶11]
  我讀到的：OpenAI 的 apply_patch 是不靠行號、用內容定位的 diff，套不上會報錯；OpenAI 建議照用因為 model 是照它訓練的；結論是用內容定位、對不上就報錯，並先查自己的 model 照哪種格式訓練。
  靠：我自己的知識
  R2 「所以現在是兩派」：哪兩派沒有寫出來。我猜是 search/replace（Aider、Claude Code）和 apply_patch（OpenAI），但這是我自己配的。
  R1 「用文字和 context 行定位」：「文字」指什麼、和 context 行差在哪，我說不出來。
  R9 第 4 章的重點例子是同樣的區塊出現兩次；apply_patch 遇到兩處一樣的內容會怎樣沒有寫，「對不上就報錯」撐不到那個情況。

BLOCK [#i5 圖1 內容]
  我讀到的：三層階梯：第一層 zero-shot、few-shot、role 只改指令；第二層 chain-of-thought、tree-of-thought、self-consistency 要 model 寫推理；第三層 prompt chaining 拆成多次呼叫；meta prompting 在旁邊；每種標了過期與否。
  靠：這個單位加前文
  R15 ¶1 寫的是「容易過時」，圖和下表的狀態叫「過期」「大半過期」，章名也是「過期」；我得自己判斷過時和過期是同一件事。
  R10 「變成 harness 的一部分」被當成一種狀態，和「過期」「沒過期」並列，這裡沒有一句話說它指什麼（要到表1 列5）。

BLOCK [#i5 註 n-techniques code1 說明]
  我讀到的：第一層三種寫法的範例：zero-shot 只給分類指令，few-shot 給幾組輸入與標籤，role 給一個資深 SRE 的身分和讀者。
  靠：只靠主張、例子對不上
  R16 主張是 zero-shot「只有指令」、role 才是「給身分」，但 zero-shot 的例子第一句就是「You are a support triage assistant」，也給了身分；我分不出這兩種寫法在例子裡差在哪。
  R16 few-shot 標的是「指令加例子」，例子裡只有四行輸入→標籤，指不出指令在哪。

BLOCK [#i5 表1 列2 ‹原因›]
  我讀到的：多走幾條路這件事 model 在 thinking 裡自己會做；只有答錯很貴時才值得用程式多問幾次、投票、設門檻、不過就交給人。
  靠：照位置對齊
  R12 「成本是 N 倍」：N 量的是什麼沒寫，我是回頭對查閱註 code2 的「× 5」才知道是問的次數。

BLOCK [#i5 表1 列5 ‹原因›]
  我讀到的：prompt chaining 等於由程式決定路徑的 workflow，meta prompting 等於 prompt optimizer，後者要有 eval。
  靠：我自己的知識
  R4 欄名是「原因」，狀態是「變成 harness 的一部分」，格子只說它們「就是」另外兩個名字，沒寫為什麼這樣就算 harness 的一部分。
  R3 「workflow」「prompt optimizer」「DSPy」都是第一次出現，沒有解釋；DSPy 只有名字。

BLOCK [#i5 ¶8]
  我讀到的：一招有效是因為補了 model 當時的弱點，新 model 補上弱點後這招就失效，所以 prompt 建議跟著 model 走、每招都要用 eval 驗證；OpenAI 的指南是一次拿掉一組再重跑 eval。
  靠：這個單位加前文
  R1 ¶2 說過期有兩種原因（訓練時學會了；實際量了沒有用），這裡只剩第一種；persona、給小費是「量了沒用」，不是弱點被補上。這一節的標題和這句我有兩種讀法：是全部的原因，還是只講第一種。
  R9 「所以 prompt 的建議和 model 綁在一起，換 model 就要重調」：¶3 才說四條原則和 model 的世代無關，這裡的「prompt 的建議」包不包括那四條沒有寫。

NIT [#i3 ¶1]
  我讀到的：repo 太大放不進 context，agent 要先用 tool 找到該看的段落；這章講幾種找法，依線索選。
  靠：這個單位加前文
  R14 用到 context、tool 兩個前面的關鍵名詞，沒有標在第 1 章。

NIT [#i5 ¶1]
  我讀到的：prompt 是人寫給 model 的文字（system prompt 加使用者的話），改錯代價最低但容易過時；八種技巧，七種分三層由上往下試，meta prompting 另計。
  靠：這個單位加前文
  R14 用到 context、harness、tool，沒有標在第幾章。

NIT [#i3 圖8 內容]
  我讀到的：七個位置裡，四個（宣告、import、別名 pay、呼叫）連到扣款的 charge，兩個連到充電的 charge，README 的不是 symbol；grep 會誤中後三個又漏掉 pay。
  靠：這個單位加前文
  R8 圖6 寫「42 個呼叫點」，code3 寫「42 個位置，連 import 的 pay() 也算」，這裡寫「42 處」而且畫的四處含宣告和 import；同一個 42 在三處的名字不同，我對不上 42 算的是呼叫還是所有出現處。

NIT [#i4 ¶10]
  我讀到的：diff 是給會 review 的人用的所以容許偏移；agent 沒人盯，tool 要盡早報錯；search/replace 失敗只花一圈，整檔重寫的失敗要等測試壞才發現，所以失敗看不看得見和省 token 一樣重要。
  靠：這個單位加前文
  R7 上一個單位（圖6、code5）剛展示的安靜失敗是 diff 套錯段還回成功，這一段舉 silent failure 的例子卻換成整檔重寫，沒有接回剛才那個例子。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i3 圖9 內容] 一個單位裡有兩條線、交叉點、repo 變大後兩條線各怎麼動四件事，而「索引那條線比較平」的理由前文沒寫，還和「grep 只回符合的行」讀起來相反。
2. [#i5 圖1 內容] 八種技巧各帶一句做法和一個狀態，再加三層的名字和層間的訊號；狀態的詞（過期／變成 harness 的一部分）要到下表才有定義。
3. [#i4 ¶11] 「兩派」「文字和 context 行」都要自己配對，而這一段是整章「帶得走的結論」。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i5 ¶4]「先寫簡單的，需要時才加。」：小標「從簡單開始」和 ¶1 的「從上往下試，夠用就停」已經說了同一件事，刪掉沒有少知道什麼。
- [#i3 ¶20]「這是還在爭的題目。」：下一句就說三個來源各有立場、要連著量法一起看，刪掉還是知道沒有定論。
- [#i4 ¶9]「這兩種很容易看成同一件事：」：後半句「資訊幾乎一樣，search/replace 可以看成拿掉 hunk header 和前綴符號的 hunk」已經帶了全部資訊。
- [#i3 ¶6]「代價是索引要跟著程式碼一起同步，」：圖3 的圖說和圖裡最後一句已經寫過；只留後半「索引沒跟上就會回傳舊程式碼」就夠。
