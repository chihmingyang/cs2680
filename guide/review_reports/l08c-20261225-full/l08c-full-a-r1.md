# 可讀性審查：l08c.html　2026-12-25　審了 4 章 126 個單位
BLOCK 21　NIT 3

BLOCK [#i1 ¶1]
  我讀到的：Agent 是 model 加外圍程式 harness；harness 把 prompt 和 tool 清單送給 model，model 回一個 tool call，harness 執行後把結果接回對話再送，問題出在接回去的文字 model 看不出是誰寫的。
  靠：後面的單位（緊接的收合註 表1 列2 才說 tool call 是什麼）
  R3 「tool」「tool call」第一次當正文的詞用，這一句沒說 tool 是什麼（導讀只在括號裡寫過「包成 agent 的 tool」，也沒解釋）；tool call 的定義在後面的收合註裡。
  R13 少了後面那張〈前情〉表，「model 回一個 tool call，harness 執行」我只能猜。

BLOCK [#i1 註 n-prev 表1 列1 ‹主場›]
  我讀到的：Harness 這個詞主要在〈How Claude Code Works〉那一堂的「Agent loop 與 harness」講。
  靠：我自己的知識（猜「主場」是「主要講它的那一堂」）
  R10 欄名「主場」是日常詞當欄名用，沒有一句說這一欄是「這個詞在哪一堂講」；整欄八格都靠這個猜測讀。

BLOCK [#i1 註 n-prev 表1 列4 ‹一句話›]
  我讀到的：權限規則是 harness 執行 tool call 前的檢查（放行、問、拒絕），比對 tool 名稱與參數；沒規則符合時看 permission mode，Manual 幾乎都問你，auto 由另一個 model 代審。
  靠：我自己的知識
  R3 「permission mode」沒有一句說它是什麼（一個設定？誰設的？），直接列兩個值。
  R2 「Manual mode」「auto mode」是哪一個 harness 的東西沒說；前面的 harness 是泛稱，這裡突然出現具體的模式名，我不知道這是所有 agent 都有還是某個產品的。

BLOCK [#i1 註 n-prev 表1 列6 ‹一句話›]
  我讀到的：主 agent 另開的 agent 叫 subagent，有自己的 context、只回一段文字；負責派工的叫 orchestrator。
  靠：我自己的知識
  R15 「主 agent」和「orchestrator」是不是同一個，要我自己判斷；「負責派工的那一個」沒說是從哪幾個裡面挑的那一個。

BLOCK [#i1 註 n-prev 表1 列7 ‹一句話›]
  我讀到的：把過去的紀錄或文件存在 context 外面的 store，需要時取回幾筆放進 context。
  靠：這個單位加前文
  R2 列名是「Memory、RAG」兩個詞，一句話只給一個定義；看不出兩個詞是同一件事的兩個名字，還是兩件事（哪個是存、哪個是取？）。後面第 2 章「Memory 與 RAG」並列著用、又單獨說「RAG 照相似度取回」，我對不回來。

BLOCK [#i1 ¶3]
  我讀到的：code 裡四段文字分別是你（system）、排程（user）、model（tool_use）、陌生人（tool_result）寫的，送進 model 時接成一條序列，role 只是標記；model 只是被訓練成比較不聽 tool_result，沒有機制強制，所以像指示的資料可能被當指令，這叫（indirect）prompt injection。
  靠：這個單位加前文（「token 序列」靠我自己的知識）
  R3 「token 序列」的 token 沒解釋。導讀裡的 token 是「GitHub token」（憑證），這裡是另一個意思，文章沒有分開。

BLOCK [#i1 ¶4]
  我讀到的：SQL injection 也是資料被當語法，但 parameterized query 讓資料走另一個欄位；LLM 的 API 沒有這種東西，所以讀不可信的資料近似讓對方在你的 agent 裡跑任意程式。
  靠：這個單位加前文
  R15 「LLM」是新名字。導讀說「語言模型，下面叫 model」，這裡改叫 LLM，沒有一句接起來；之後第 4 章的 Dual LLM、quarantined LLM 都用這個詞。

BLOCK [#i2 ¶6]
  我讀到的：Memory／RAG 會把存的紀錄取回 context，而 agent 常自動把讀到的東西存進去，所以外人只要讓 agent 讀到就寫得進 store，之後還能影響 model；而且這種寫入平常看不出來。
  靠：這個單位加前文
  R3 「session」第一次出現（兩次），沒說是什麼。
  R10 小標是「Memory poisoning」，句尾改說「下毒」，沒有一句說「下毒」指的是「把攻擊者的紀錄寫進 store」；接下來的 ¶7、圖1、¶8 都把「下毒的紀錄」當一類東西講。

BLOCK [#i2 ¶7]
  我讀到的：AgentPoison 在 store 放不到 0.1% 的紀錄，每筆帶一段照 embedding model 調過的 trigger；query 帶這段字就取回這些紀錄，不帶就一切正常，所以攻擊者可以等到能把這段字塞進某則 query 時才發動。
  靠：後面的單位（圖1 才說取回之後「agent 做完攻擊者要的動作」）
  R9 這一段只講到「取回下毒的紀錄」，沒寫這些紀錄裡放了什麼、取回之後 agent 會怎樣；少了這一步，「發動」是發動什麼，要看圖1 才知道。
  R13 同上，靠圖1 的「讓 agent 做完攻擊者要的動作」。
  R2 「query」是誰送的什麼：使用者打的要求，還是 agent 去查 store 的字串？文章說「論文沒有限定這則 query 由誰送」，但沒先說 query 本身是什麼。
  R18 一段裡第一次出現的名詞：AgentPoison、trigger、embedding model、向量、query，五個，還加一層「論文說的／本文的理解」。

BLOCK [#i2 ¶8]
  我讀到的：測試全過不代表 store 乾淨，既然事後測不出來，防線放在寫入時：外部內容不自動寫入、每筆帶來源。
  靠：我自己的知識
  R9 「每一筆帶來源」怎麼擋住下毒沒寫（帶了來源之後誰拿它做什麼？）。「不自動寫入」我看得出機制，「帶來源」只有一個片語加一個別堂的連結。

BLOCK [#i2 圖2 內容]
  我讀到的：網頁上的假錯誤訊息被 Web surfer 照實轉述給 orchestrator，orchestrator 當成自己人的建議而改派工，Coder 寫出程式、Code executor 執行，跑的是攻擊者的程式。
  靠：我自己的知識
  R15 ¶9 說的是「讀網頁的 agent」和「有 shell 的 agent」兩個；圖裡變成 Web surfer、Coder、Code executor 三個。Web surfer 圖裡有寫「讀了網頁、沒有 shell」，接得上；「有 shell 的 agent」是 Coder 還是 Code executor，要我自己判斷。
  R13 左下角「個別 agent 拒絕也沒用，另一個 agent 會接手」：誰拒絕什麼、誰接手，到 ¶11 才有例子。

BLOCK [#i2 ¶11]
  我讀到的：三個 multi-agent 框架都中招，用 GPT-4o 時成功率 58% 到 90%，而直接叫 agent 做壞事的舊寫法幾乎都失敗；一個 agent 拒絕時另一個會補上，所以安全是整個系統的性質。
  靠：這個單位加前文
  R2 「依 orchestrator 的種類是 58% 到 90%」：orchestrator 有哪些種類、和前面三個框架是什麼關係，沒說；我不知道這個範圍是跨什麼在變。
  R9 「既有 injection 寫法幾乎都失敗」和假錯誤訊息的 58%–90% 並列，但沒寫為什麼偽裝成錯誤訊息就過得了、直接叫就過不了；這個對照要撐起什麼結論我得自己補。

BLOCK [#i3 表1 列1 ‹它成立的前提›]
  我讀到的：Prompt 類要成立，model 得看到標記就照辦，而且攻擊文字不能讓 model 以為標記結束了。
  靠：這個單位加前文
  R4 做法欄列了三種（system prompt 寫一句、加標記、把要求再講一次），前提只回答了「標記」那一種；另外兩種靠什麼成立沒有回答。

BLOCK [#i3 表1 列2 ‹做法›]
  我讀到的：用大量「夾帶指令、正確答案是不照做」的例子 fine-tune model，讓它學會 tool result 的話份量輕。
  靠：這個單位加前文
  R3 「StruQ、MetaSecAlign」只有名字，沒說是什麼（論文？產品？model？）；MetaSecAlign 後面圖1 又出現一次，還是只有名字加「訓練類」。
  R13 「下一節的 instruction hierarchy」指向後面，可以；但括號裡三個名字這裡都讀不出內容。

BLOCK [#i3 表1 列3 ‹做法›]
  我讀到的：另一個 model 先讀一遍，判斷有沒有 injection，有就擋。
  靠：這個單位加前文
  R3 「PromptGuard、PIGuard」只有名字；「guardrail 產品」的 guardrail 沒解釋。

BLOCK [#i3 ¶3]
  我讀到的：三類只差在由誰判斷，最後都是一個 model 讀過後決定「是不是指令」，而 model 的輸出是機率性的。
  靠：我自己的知識
  R9 「model 的輸出是機率性的」是這一章標題（都是機率）的根據，但前面沒有任何一句說它為什麼是、指的是什麼：是同一段文字重送結果會不同，還是不同寫法裡有一定比例會判錯？後面 ¶9 的重試算式要靠前一種，adaptive attack 靠後一種，這裡沒分。
  R1 「差別只在由誰判斷」：Prompt 類和訓練類判斷的都是主 model，只有 classifier 換了一個 model；照字面讀，前兩類沒有差別，我有兩種讀法。

BLOCK [#i3 ¶5]
  我讀到的：instruction hierarchy 的訓練確實讓 model 難騙，但優先序只是 model 學到的傾向，API 不保證，論文作者也承認擋不住夠強的攻擊。
  靠：這個單位加前文（「權重」靠我自己的知識）
  R3 「存在 model 的權重裡」：權重沒解釋，而「所以只是通常會這樣做」這個結論正靠這個詞。

BLOCK [#i3 ¶8]
  我讀到的：Google DeepMind 2026 年秋天的報告用自動攻擊測只有 model 本身的情況，最耐打的一個仍被攻破 34% 的情境，其餘九成以上。
  靠：我自己的知識
  R9 小標說「model 變強有幫助」，但段落沒說最耐打的那個是不是比較新、比較強的 model；34% 對九成以上只告訴我 model 之間有差，推不出「變強有幫助」。
  R2 「更強的自動攻擊」：比什麼強？比 ¶6 那個迴圈，還是比各 model 發表時的測試？

BLOCK [#i4 表1 列1 ‹多少›]
  我讀到的：在同一組任務上，不設防的 agent 完成 84%，CaMeL 完成 77%。
  靠：這個單位加前文
  R3 「AgentDojo」只有名字加「第 6 章」，第 6 章不在我讀到的範圍；它是什麼樣的任務（幾題、哪一類）這裡沒說，我不知道 84% 和 77% 的分母是什麼。

BLOCK [#i4 表2 列3 ‹安全性›]
  我讀到的：把不可信的文件先轉成格式嚴格的 API 描述，是三種設計裡最安全的。
  靠：我自己的知識
  R9 只有「三種裡最安全」的結論，沒寫為什麼（列1 寫了弱在哪、列2 寫了由誰強制，這一列沒有機制）。我是拿前面 Dual LLM「欄位規定成固定格式，能填的東西就少」自己補的。

BLOCK [#i4 ¶17]
  我讀到的：2026 年有研究把 CaMeL 搬到 computer use，讓 model 看到螢幕前先寫完帶分支的 plan，control flow 保住，但表現最多只剩頂尖 model 的 57%。
  靠：這個單位加前文
  R12 「57%」量的是什麼沒寫（任務完成率？哪一組任務？），「最多」是跨什麼取的最大值也沒寫。
  R5 「2026 年……的後續研究」沒有名字，只有年份加一個數字。

NIT [#i1 ¶2]
  我讀到的：攻擊者不必直接碰 agent；接著要看整理 issue 的 agent 處理第 214 號 issue 時送給 model 的 request。
  靠：這個單位加前文
  R7 小標先用了「Indirect prompt injection」，這個詞到 ¶3 最後一句才定義；讀小標時只知道導讀講過的 prompt injection。

NIT [#i2 圖1 說明]
  我讀到的：粉色那一列是下毒的情況，81% 和 63% 是 AgentPoison 在三種 agent 上的平均。
  靠：這個單位加前文（要看圖的內容）
  R11 圖說裡的 81%、63% 各量什麼，要回圖裡對「取回下毒的紀錄」「做完攻擊者要的動作」才知道；「三種 agent」是哪三種也沒說。

NIT [#i4 ¶1]
  我讀到的：System 層的防線在 model 外面的程式裡，問的是「model 被騙了手上還有什麼」；原則是讀過不可信輸入的 agent 要被限制到觸發不了有後果的動作，和 parameterized query 同一個想法，下面三個做法越來越嚴。
  靠：這個單位加前文
  R14 「parameterized query」是第 1 章講的，這裡沒標章；標題裡的「control flow」是第 2 章定義的，直接跳進來的人在這一段找不到它的意思。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i2 ¶7] 一段裡五個新名詞，加上「論文說的」和「本文的理解」兩層，而且沒寫下毒的紀錄被取回後會發生什麼，要到圖1 才接得起來。
2. [#i3 ¶3] 整章的結論「都是機率」只靠「model 的輸出是機率性的」這半句，前面沒有鋪；我不知道「機率」是指重送會變，還是不同寫法有一部分會過。
3. [#i2 ¶11] 一句裡有三個框架、GPT-4o、orchestrator 的種類、58% 到 90%、既有寫法幾乎都失敗；「種類」沒定義，對照要推出什麼也沒寫。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i1 ¶3]「這種攻擊叫 prompt injection。」：導讀最後一句已經給過這個名字和同樣的定義，下一句直接接 indirect 的定義也接得上。
- [#i3 圖2 說明]「試 100 次，攻擊者已經有 63% 的機會至少過一次；試 500 次幾乎確定會過。」：表2 和圖的內容已經有 63% 和 99.3%，刪掉我知道的一樣多。
- [#i4 ¶8]「它只看你的要求與 tool 清單，從頭到尾看不到任何 tool 的輸出，所以 issue 裡的文字改不了這段程式。」：圖3 的內容和圖說已經逐字講過同一件事（看不到 tool 輸出、injection 改不了 plan），這裡只留第一句也接得上 ¶9。
- [#i3 ¶1]「你拿 100 則已知的攻擊測過，全部擋下。」：導讀 ¶2 講過，¶6 開頭「你測的那 100 則」又會提一次；這一句拿掉，下一句照樣接得上。
