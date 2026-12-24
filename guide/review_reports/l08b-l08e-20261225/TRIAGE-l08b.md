# l08b 第一輪 triage（2026-12-25；導讀全審，正文只審了改過的單位）

BLOCK 10（導讀 4、正文 6）：fix 10、strict 0、needs-source 0。NIT 1：不改。

## BLOCK
- #tldr ¶1｜fix｜先用一句話說 agent 是什麼，補 container、credential 的半句；拿掉「工程師要登進 container」與 prompt injection 這個名詞（第 2 章有）；三個毛病前面寫出共同的原因（三樣綁在一起）；「只跑一個 agent 也會碰到」搬到 ¶4，那裡才是在回應「不先數 agent」。
- #tldr ¶3｜fix｜不再說 session 會互相呼叫，三種邊界改用同一個例子（harness 叫 sandbox 跑一段程式碼）；寫明函式呼叫為什麼快、介面為什麼能換又為什麼不保證隔離、協定是約好格式的訊息。
- #tldr ¶4｜fix｜「第一個回應更快」改成等到第一個字的時間比拆之前短，並寫原因（harness 搬出 container）；補 credential 改放哪裡、sandbox 掛了怎麼看得出來。
- #tldr ¶5｜fix｜「狀態」改成 session，拿掉 tool；補「答『是』就拆成獨立的服務、用協定」；筆電的例子寫出三題各為什麼是「否」。
- #i3 ¶3｜fix｜RPC 補「跨服務呼叫一次」；故障模式補一句：每個服務都可能自己掛掉或連不上，其他服務還在跑。
- #i4 ¶1｜fix｜例子沒有回答 credential，來源也沒有兩家對這一題的答案，所以把問題換成例子真的在答的那一題（model 要跑的指令可能有害，靠什麼擋）。題庫 k12.2、k12a 跟著改。
- #i4 ¶2｜fix｜context、compaction、prompt cache、TTL 各補一句意思，順便說過期之後要多付什麼錢（keep-alive 要靠它）。
- #i4 表1 列5 ‹對應›｜fix｜格子裡直接寫 keep-alive 是在 prompt cache 過期前送一個 request 續命。
- #i4 表1 列6 ‹對應›｜fix｜格子裡直接寫是同一個 shell 一直開著，不必每次重開。
- #i4 註 n-harness 表1 列4 ‹獨特的設計›｜fix｜寫明省的是「不必把整段 context 重新寫進 cache」；刪掉「10 種 wire API」；pi-ai 補「負責呼叫 model」。

## NIT
- #top 頁首｜不改｜組名是 `tools/course.py` 的分組，好幾堂共用，不在這一頁；這一頁要回答的問題寫在導讀 ¶2。

## 最難讀的三處
導讀那份：
1. #tldr ¶1｜改善｜見上；名詞從九個減到八個，並且各有半句解釋，問題一句一個。
2. #tldr ¶3｜改善｜三種邊界共用一個例子。
3. #tldr ¶5｜改善｜筆電例子逐題寫出原因。

正文那份：
1. #i4 ¶1｜改善｜問題和例子對上了。
2. #i4 註 n-harness 表1 列4｜改善｜keep-alive 省什麼寫出來，wire API 刪掉。
3. #i1 ¶4（題庫的編號是 #i1 ¶3）｜改善｜寫明 controller 和 provider 之間仍是介面，provider 和它背後的服務之間才是協定；題庫 k2.11、k2e 跟著改。

## 可以刪的句子
- #tldr ¶1「他們碰到三個問題。」｜刪。
- #tldr ¶2「例子裡的 session、harness、sandbox 就是三塊可以拆開的元件。」｜刪。
- #i3 ¶1「三個問題：secret 要隔離嗎……」｜不刪｜它是 `p#i3-1` 的小標，側欄和題庫 k10 的節名都用它，規則要求標題文字不動。
- #i4 ¶1「讀下面八個 harness 時，可以問每個設計背後假設了什麼。」｜刪；題庫 k12.1、k12a 裡同樣的話一起刪。
- #i4 註 n-harness ¶1「Claude Code 的機制在……」｜刪。

## 第二輪

BLOCK 3：fix 3、strict 0、needs-source 0。

- #tldr ¶1｜fix｜拆成兩段：第一段只說 agent 和三樣東西，第二段只說兩個後果（session 沒了、credential 被讀走）。刪掉「連累」那一句、「分不出誰壞」那條支線和 Managed Agents 這個名字（第 2 章都有）。
- #tldr ¶5（現在是 ¶6）｜fix｜三題改成一問一答，每題直接寫出搬哪一樣；筆電的例子依序對上三題。刪掉網頁、email 那條支線。
- #i4 ¶2｜fix｜整頁的 prompt cache 改叫 prefix cache，和連過去的節名一致；過期只寫「折扣就沒了」，不再比較價格。註 n-harness 的 Pi 那一格同樣改寫。

最難讀的三處：
1. #tldr ¶5（現在是 ¶6）｜改善｜見上；補一句什麼時候用介面（只是想能換掉某一塊）。
2. #tldr ¶1｜改善｜見上。
3. #tldr ¶4（現在是 ¶5）｜改善｜「轉送的服務」改成「要呼叫外部服務時，由外面的程式帶著 credential 去呼叫」；sandbox 掛了那條支線刪掉。

可以刪的句子：
- #tldr ¶1「三樣綁在一起，一樣出事就連累其他兩樣。」｜刪。
- #i4 ¶2「下面的表不必讀完，需要時再查。」｜刪。
- #i4 ¶1「兩種假設都可能成立。」｜刪；題庫 k12.2、k12a 同樣的話一起刪。

段落數：導讀多一段（5 個單位後移一號）；題庫沒有指到導讀的 at。
