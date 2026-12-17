# 可讀性審查：l04.html（第二輪，L4 拆堂後的改動）　2026-12-11　審了 4 章 9 個單位
BLOCK 2　NIT 2

BLOCK [#i1 圖1 說明]
  我讀到的：圖在回答這堂和 L4b 各管 loop 的哪一塊：model 每圈只決定「給回答」或「發出 tool call（叫 harness 跑哪個 tool、帶什麼參數）」；四項編號的工作都是 harness 的，這堂講 ①④、L4b 講 ②③，第 2 章不對到任何一項；② 的 tool 定義（名字、用途、參數格式 schema）是圖上的 tools，每圈和「訊息」一起送進 model。
  靠：這個單位加前文；「訊息」那一格靠我自己的知識
  R10 「訊息」被當成一類東西在用（「把它和訊息一起送進 model」），圖說只說它是圖上的 messages，沒有一句說裡面裝什麼。我是拿導讀的「context 是全部文字」減掉 tool 定義，自己推成「到目前為止的對話和 tool 結果吧」；文章要到第 3 章才寫 messages 裡有什麼。
  R18 這一個單位裡第一次出現的名詞有四個：tool call、tool 定義、schema、訊息（另外還要對兩個圖上的標籤 tools、messages）；同時交代四件事（model 的決定、四項工作分給哪一堂、第 2 章不在圖上、tool 定義是什麼與怎麼送）。讀到「② 的 tool 定義是…」時，我要回頭到圖上找 ②，再回前半句對「② 在 L4b」。
  第一輪的兩點現在的狀況：tool call 有括號解釋了，過；「tool 定義」對得回圖上的 tools 了，過；「訊息」對得回 messages 這個標籤，但標籤本身沒有解釋。

BLOCK [#i5 ¶25]
  我讀到的：Context 裡的 tool 和 prompt 這堂沒細講，在 L4b〈Tool Design & Prompting〉；那一堂有五件事：tool 的定義與輸出怎麼省 context、跑 shell 指令的 tool 要由 harness 加哪些限制、程式碼怎麼找、檔案怎麼改、prompt 哪些寫法已經過期。
  靠：這個單位加前文
  R1 「tool 的定義與輸出怎麼省 context」有兩種讀法，我分不出是哪一種：第 3、4 章才剛講過 tool 定義只留 stub、tool search（77K 降到 8.7K）、tool 輸出的 shaping、截斷、超過 30,000 字元存檔留路徑。這一項是 L4b 把這些再講一次，還是從另一個角度講別的？句首說 tool「這一堂沒有展開」，和我剛讀完的第 4 章對不上。
  第一輪的三點現在的狀況：「跑 shell 指令的 tool 要由 harness 加上哪些限制」說得出是誰限制誰了（防什麼沒寫，當成去 L4b 的指路可以接受），過；句首改成「tool 和 prompt」，蓋得住清單最後一項，過；和前一段的接續，「Context 裡還有兩樣東西」讀得出是收尾，過。

NIT [#i1 ¶1]
  我讀到的：agent 是 model 加一個 loop，model 每圈只決定下一步，harness 跑 tool、把結果放回 context，直到 model 不再提議動作；這堂和另一堂 L4b 從寫 harness 的人的角度，問 loop 裡的四項工作怎麼做（哪四項看下面的圖）。
  靠：這個單位加前文
  R14 這個單位說的是整堂（加 L4b）要問什麼，不是這一章要回答什麼；這章的問題（每圈整份重送、要付哪些成本）到 ¶2、¶3 才出現。L4b 的括號寫的是它在課程 slides 裡的位置（「同一份 slides 的後半」），我沒有那份 slides，從這一句只知道它是另一堂，不知道它講什麼；直接跳進這章的人要到圖說才看到堂名。

NIT [#i1 圖1 內容]
  我讀到的：圖畫 agent loop：context（messages 和 tools）送進 model，model 有 tool call 就由 harness 執行、結果放回 context，沒有就結束；harness 的四項工作標了去處：1 組出 context 在第 1、3 章（prompt 的部分在 L4b），2 寫 tool 定義在 L4b，3 檢查 tool call 再執行在 L4b，4 整理結果、管理 context 在第 4、5 章。
  靠：這個單位加前文（圖說）
  R8 圖說寫「這堂講 ① 與 ④」，圖上的 ① 卻有一部分（prompt）在 L4b，兩邊說的不完全一樣。圖上寫 context 是「messages 和 tools」，① 又說組 context 包含 prompt，我對不出 prompt 落在 messages 還是 tools。
  第一輪的兩點現在的狀況：③ 寫明檢查的是 model 發出的 tool call，過；第 2 章不在圖上，圖說有交代，過。

過 [#lede ¶1]　我讀到的：五章的分工：第 1 章算 context 的三種成本（導讀說是錢、延遲、漏看）；第 2 章講做不好時為什麼先查 harness 再換 model；第 3 章看 context 裡分成哪幾塊、哪一段不能動（導讀說是開頭）；第 4、5 章是管 context 的做法，先擋還沒進來的、再處理已經進來的。靠：這個單位加前文（導讀）。

過 [#i2 表1 列1 ‹只改了什麼›]　我讀到的：SWE-agent 這個實驗只改了 model 能用的介面：從只給 shell，變成多了專為 model 寫的讀檔、搜尋、編輯指令；細節在 L4b 裡〈Tool 設計〉那一章的 agent-computer interface 一節。靠：這個單位加前文。附記：「agent-computer interface」我只當成一個節名（地址）讀，格子本身已經說了改的是什麼，所以沒卡住。

過 [#i2 圖2 說明]　我讀到的：這張圖是本文把第 2 章、第 5 章和 L4b 的判斷排成查失敗的順序；第一問的答案是「查 tool」，去 L4b 的〈Search〉和〈Tool 設計〉兩章；第四問的答案是「改 tool」，去 L4b 的〈Tool 設計〉。靠：這個單位加前文。圖裡兩格「在 L4b」現在各對得到圖說的一句。

過 [#i2 圖2 內容]　我讀到的：四個問題依序查：需要的事實沒進 window 就查 tool（沒找到，或輸出被截掉，在 L4b）；一直重複同一個動作或錯誤就查 control loop（偵測停滯、叫它換做法）；引用了過期或矛盾的內容就查 context（刪舊的、放回目標，第 5 章）；tool 的輸出和錯誤不夠 model 決定下一步就改 tool（在 L4b）；四問都沒問題才考慮換 model。靠：這個單位加前文（圖說、¶2 的 control loop）。

過 [#i5 表1 列3 ‹修法›]　我讀到的：Confusion（無關的 tool 或文件把答案帶偏）的修法有三個：無關的文件在進 context 前擋掉；tool 清單不刪，每個 tool 只留名字的 stub、用到才載入完整定義，因為帶偏 model 的是用不到的長說明和參數，只剩名字它們就不在 context 裡；Anthropic 的 tool search 這樣做，在 tool 很多的內部評估題上答對比例從 49% 升到 74%（多 25 個百分點，只是一家公司的測試）；功能重疊的 tool 還是會讓 model 猶豫，要在設計 tool 時避免，看 L4b〈Tool 設計〉。靠：這個單位加前文（第 3、4 章的 stub 與 tool search）。差距算出來了；L4b 的章名和前面兩處一致。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i1 圖1 說明] 一則圖說裡四個新名詞加四件事，「訊息」只對到圖上的標籤 messages，沒說裡面是什麼。
2. [#i5 ¶25] 清單第一項「tool 的定義與輸出怎麼省 context」和第 3、4 章剛講過的內容分不出差別，和句首「這一堂沒有展開」對不上。
3. [#i2 表1 列1 ‹只改了什麼›] 「L4b〈Tool 設計〉」和前面三次出現的「L4b〈Tool Design & Prompting〉」用同一種寫法，前者是章、後者是堂；我是靠後面「的…一節」才判斷〈Tool 設計〉是 L4b 裡的一章。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#lede ¶1]「第 1 章算 context 的三種成本。」：導讀 ¶5 已經寫「第 1 章先算 context 的三種成本：錢、延遲，和 model 漏看內容的機會」，拿掉之後我知道的一樣多。
- [#lede ¶1]「第 2 章說 agent 做不好時，為什麼先查 harness 再換 model。」：導讀 ¶3 已經寫「Agent 做不好，先查 harness……再考慮換 model」並標了第 2 章。
- [#i1 圖1 說明]「編號的四項工作都在 harness。」：圖本身的標題就是「Agent loop 與 harness 的四項工作」，¶1 也說是從寫 harness 的人的角度問這四項工作。
