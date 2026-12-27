# l07 6.1〈Reward hacking〉的審查（2026-12-28，checklist v19）

起因：James 貼 6.1 說「這段紅字太少 不好閱讀 你已經 review 過幾次還是發生 為什麼？」。範圍只有 6.1（切段後是 #i6 ¶3 到 ¶17，圖 2、圖 3）。

## 第一輪：BLOCK 7、NIT 2，都修

- ¶3 R9｜needs-source → fix｜補「agent 拿到的指示是以題目描述為準、不准改測試」（論文 Introduction）。
- ¶4 R9、R6、R12｜needs-source → fix｜兩個可能的原因拆成清單，寫明哪一邊的 harness 有 tool（§3.2），差距算成約 26 倍，「推測」移到它打折的那一條。
- ¶9 R17｜fix｜補業界的名字 special-casing（§4.1）。
- ¶10 R10、R16｜needs-source → fix｜定義「正常題」；「防法都有代價」不成立，唯讀時正常題的表現維持得住（§5.2），改成「擋不到」。
- 圖2 R3、R13、R9、R1｜needs-source → fix｜圖上寫明 conftest.py 由 pytest 自動載入、執行檔換掉是為了假造結果；GAIA 的分母寫清楚。
- 圖3 說明 R9、R2｜fix｜寫出 Django 佔幾題、為什麼改原有的檔案。
- ¶13 R2、R6（最難讀第 1）｜fix｜拆成兩段：報告的建議一段，本文的推論一段。
- 可以刪的四句｜刪三句；「agent 讀得到、改不了」隨改寫消失。

## 第二輪：BLOCK 3、NIT 1，都修（修完沒有再審）

- ¶4 R3、R2（最難讀第 2）｜fix｜¶3 先說拿哪兩組題來改，順便定義 LiveCodeBench。
- ¶15 R1（最難讀第 1）｜fix｜「兩邊」換成「grader 和 agent」；例子改寫成 patch 套進判分的 container。
- 圖3 說明 R9｜fix｜寫出改的是哪一個檔案、為什麼有效。
- ¶7 R7｜fix｜結論補上 harness 那一半。
- ¶6（最難讀第 3）｜部分處理｜它前一條裡「論文沒有解釋兩邊的差距」已刪；兩條都在「可能的原因」底下。
- 可以刪的兩句｜都刪。
