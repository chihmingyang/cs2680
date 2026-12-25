# 可讀性審查：l13.html（第二輪，只審指定定位）　2026-12-25　審了 3 章 46 個單位
BLOCK 5　NIT 2

BLOCK [#i5 ¶6]
  我讀到的：Draft head 只跑一層所以便宜，讀得到 target 的 hidden state 所以準；第 2 個以後的位置 target 還沒算過，沒有真的 hidden state，draft head 改成接著「自己上一步的輸出」和「剛猜的 token」往下猜；代價是 target 一換就要重訓。
  靠：這個單位加前文（「自己上一步的輸出」是什麼，是我猜的）
  R2 「自己上一步的輸出和剛猜的 token」：圖1 寫 draft head 的輸出就是 draft token，照圖讀，這兩樣是同一個東西，句子卻把它們並列成兩樣。我只能猜「上一步的輸出」是 draft head 自己算出來、用來頂替 hidden state 的向量，文章沒有寫。
  R3 「（EAGLE 的做法）」：EAGLE 在這裡第一次出現，只有一個名字；它是一種事後加的 draft head，要讀到 ¶8 才知道（R13）。

BLOCK [#i5 表1 列3 ‹誰量的›／‹條件›／‹Speedup›]
  我讀到的：Meta 2025 年在 production 用大 batch serve Llama 4 Maverick，開 speculative decoding 是不開的 1.4 到 2.0 倍。
  靠：這個單位加前文
  R2 這一列沒寫 Meta 用的是哪一種 drafter。其他三列都寫了 EAGLE-3，這張表又放在「重用 target 的 hidden state」這一類底下；Meta 這一列是不是 draft head，我指不出來，也就不知道它能不能和列1 的 6.5 倍放在一起比。

BLOCK [#i5 ¶12]
  我讀到的：前兩類一次猜一個 token，成本是 c × k；block drafter 像 diffusion language model 那樣先放 16 個空格、一個 pass 全部填上，成本變成 c；它也接在 target 上、讀 target 算好的東西、也要對著這個 target 訓練。
  靠：這個單位加前文
  R15 「讀 target 算好的中間結果」：前面 draft head 讀的東西叫 hidden state（¶4 有定義），「中間結果」在第 1 章的前情表是拿來講 KV cache 的。這裡的「中間結果」是 hidden state、KV cache，還是別的，我得自己判斷。表2 列3 ‹α 靠什麼› 寫「同上」，對回去是列2 的「讀得到 target 的 hidden state」，所以表說的是 hidden state，正文說的是中間結果，兩個詞沒有一句話接起來。
  R5 「（DFlash，2026）」掛在「成本從 c × k 變成 c，不隨 k 變」後面，只有名字和年份：看不出 DFlash 是一個 block drafter、一篇論文，還是量出這個成本的人。

BLOCK [#i5 表2 列3 ‹第二份 weights 與 KV cache›]
  我讀到的：Block drafter 不用載第二個完整的 model，但 drafter 自己有一份 weights。
  靠：這個單位加前文
  R4 欄名問的是 weights 與 KV cache 兩樣，格子只答了 weights。Block drafter 要不要替每個 request 多維護一份 KV cache，格子沒寫，¶12、¶13 也沒寫；列1 的「要」和列2 的「不用」都兩樣一起答了，這一格我答不出 KV cache 那一半。

BLOCK [#i7 ¶15]
  我讀到的：Cascade 的論文裡，Mixtral、k = 3，寫 code 的 request 比不開快 39%，做數學的比不開慢 54%（論文沒說是速度還是時間）；差別有一部分是做數學時 verify 變貴得比較多，收下的 token 抵不過就變慢。
  靠：這個單位加前文
  R9 「做數學時 verify 變貴的程度比寫 code 高」沒有寫為什麼：¶13 的機制是 k + 1 個 token 各挑各的 expert，可是任務怎麼改變挑到的 expert 數，這裡沒有那一步。也看不出這一句是論文量到的，還是本文的推論。
  R2 「差別有一部分在 verify」：另一部分在哪裡沒有說（是 α 嗎？），我指不出來。

NIT [#i5 圖1 內容]
  我讀到的：上面是小 model 只讀文字、自己輸出 draft token；下面是 target 算出 hidden state，一條線到 LM head 選 target 自己的 token，另一條到一層的 draft head 輸出 draft token，draft token 再繞回 draft head 往下猜。
  靠：這個單位加前文
  R8 圖上繞回 draft head 的只有 draft token 一樣；¶6 說往下猜靠的是「自己上一步的輸出和剛猜的 token」兩樣。圖和正文對不上數目。

NIT [#i7 圖4 說明]
  我讀到的：MagicDec 在 8 張 A100、Llama 3.1 8B、k = 2、target 自己當 drafter 的實測；4K 時 draft 太貴所以開了反而慢；前面那張圖 batch 64 的 1.6 倍是用便宜的小 model 估的，所以兩張圖不能直接比。
  靠：這個單位加前文
  R11 圖說拿前一張圖的「batch 64 是 1.6 倍」來對照，卻沒寫這張圖對應的是哪一個數字；我回到圖裡找 batch 64 那條線，才看到要比的是 4K 的 0.81 倍（也可能是 8K 的 1.03 倍，前一張圖沒寫 context 長度）。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i5 ¶6] 「自己上一步的輸出」和「剛猜的 token」並列，圖上卻只有 draft token 一樣繞回去；第 2 個以後的 draft 讀什麼，現在有寫了，但讀的那兩樣東西我分不出來。
2. [#i5 ¶12 與表2 列3] 正文說「讀 target 算好的中間結果」，表格用「同上」指回 hidden state，另一格只答 weights 沒答 KV cache；block drafter 到底讀什麼、多佔什麼，要在三個地方之間拼。
3. [#i5 圖2 內容] 第 1–40 行、第 42–120 行「整段當 draft，一個 pass 收下」：第 1 章說一步大約只有 206 個免費位置，幾十行的 draft 遠超過這個數，這個 pass 要多久、還划不划算，圖和 ¶21 都沒提（¶16 只說尖峰時要多花時間）。讀得懂，但會停下來想。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i5 ¶15]「整個重寫就退回一般的 decode。」：下一段 ¶16 第一句「沒有比對到就不 draft，照常 decode」說的是同一件事，刪掉之後我還是知道沒有重複時就是照常 decode。

全部通過的單位不列。
