# l00 改正紀錄（2026-12-25）

| 定位 | 改／不改 | 改成什麼（或為什麼不改） | 覆核看了哪個網址 |
|---|---|---|---|
| #i2 ¶2（greedy 永遠同一個輸出） | 改 | 「這樣挑沒有抽籤，理論上同一個輸入會得到同一個輸出（實際的服務不保證：每次計算有極小的差別，偶爾會挑到不同的 token）」。題庫 k6.2、k6a（題幹、兩個 why、key）一起改 | platform.claude.com/docs/en/about-claude/glossary.md、thinkingmachines.ai/blog/defeating-nondeterminism-in-llm-inference/ |
| #i4 ¶6（prefix cache 收一成） | 改 | 「原價的 5% 到 10%（依 2026-12 的定價）」，連到 Claude pricing。題庫 k17.9 一起改 | platform.claude.com/docs/en/about-claude/pricing.md、developers.openai.com/api/docs/guides/prompt-caching、ai.google.dev/gemini-api/docs/pricing.md.txt |
| #tldr ¶1、#i1 ¶10（開新對話就全忘） | 改 | ¶1「沒開「記憶」功能時，開一段新對話就全忘了」；¶10「存下來的筆記，或舊對話的片段……有的助手預設就開著」。題庫 k5.5、k5.6、k5f、x1 key、x5 key 一起改 | support.claude.com/en/articles/11817273、help.openai.com/en/articles/8590148-memory-faq |
| #tldr ¶3（同上） | 不改 | 它解釋的是「第三件事」，¶1 已經把前提（沒開記憶功能）放進那件事；再寫一次只是變長 | 同上 |
| #i3 ¶6、¶7（等第一個字看 input） | 改 | ¶6 補「助手開了思考模式時，model 會先寫一段思考（也是一步一個 token），寫完才出現答案的第一個字」；¶7「請它答短一點，或把思考調低」。題庫 k13.5、k13.9、k13p、k13q、x2 一起改 | developers.openai.com/api/docs/guides/reasoning、platform.claude.com/docs/en/build-with-claude/thinking.md |
| #i1 ¶11、#i1 圖3 圖例、#i3 ¶6（每一次都從頭讀） | 改 | ¶11「每一次都要處理整串……（服務可以重用上次算過的部分，見第 4 章）」，「計算的成本」改「成本」；圖例「每一次都再送一遍」；#i3 ¶6 補「服務重用上次算過的部分時例外，見第 4 章」。題庫 k5.7、k13.6、k5p 的 why 一起改 | developers.openai.com/api/docs/guides/prompt-caching |
| #i1 ¶8（每一次都整串送進去） | 改 | 句尾補「對話長到接近上限時，有的服務會先把前面的內容換成摘要再送」。題庫 k5.2 講的是一般長度的對話，不改 | support.claude.com/en/articles/11647753 |
| #i1 ¶12（你沒有放進 context 的） | 改 | 刪「你」，補「助手答得出今天的新聞，是服務先上網查，把結果放進了 context」；紅字留在同一句。題庫 k5g 的題幹與 why 一起改 | help.openai.com/en/articles/9237897-chatgpt-search |
| #i6 ¶3（batch 32 的 16 倍） | 改 | 只補「context 不長時」，不給第二組數字。題庫 k24.8、k24p 的 key 一起改 | 重算：4K 時約 16 倍、剩一半；4 萬時 3.7 倍、剩 12%；docs/l01.html 圖說「每個請求的 context 4K」 |

k13p 的 why 裡「還是要把整份報告從頭讀一遍，20 秒照樣要等」不改：題幹寫明兩題都等 20 秒，表示那個服務沒有重用。

## 改到的單位

#tldr ¶1
#i1 ¶8
#i1 圖3 圖例
#i1 ¶10
#i1 ¶11
#i1 ¶12
#i2 ¶2
#i3 ¶6
#i3 ¶7
#i4 ¶6
#i6 ¶3

題庫：觀念 k5.5 k5.6 k5.7 k6.2 k13.5 k13.6 k13.9 k17.9 k24.8；題目 k5f k5g k5p k6a k13p k13q k24p x1 x2 x5

## 改了題意的題

都是補一個前提，正確答案沒有變：

- k6a：題幹補「不計計算上極小的誤差」（不補的話，「兩次可能不同」在實際的服務上是對的）。
- k5g：題幹補「它也沒有連到公司的系統」。
- k13p、k13q（翻轉題）：題幹都補「助手也沒開思考模式」；選項沒有動。
- x2：題幹補「沒開思考模式」。
- k5f：正確選項的字從「另外存下來的筆記」改成「先前存下來的內容」。
- x1、x5：只改評分要點（key）的字，題幹沒有動。

## 別頁也要改

- docs/l04.html 第 228 行（表格）與第 1119 行（題庫 point）：「常見的是原價的一成」→ 5% 到 10%。
- 把「命中只收一成」當題目假設的 l01、l02、l03、l04、l08 小測不是錯，可以不動；要動就要連答案重算。
- docs/l04b.html 第 2753 行（題庫）：「T = 0 永遠選機率最高的 token，每次都走同一條路」，和這次改的 greedy 是同一個說法，可以改成「幾乎都走同一條路」。

## 要主線決定

沒有
