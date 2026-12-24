# l01 第一輪 triage（2026-12-25，只審了 2 個單位）

- BLOCK #top 頁首｜未修，要協調者決定｜「要做成任務，而且便宜」不是這一頁的字：它是 `tools/course.py` 的 GROUPS 組名，由 `add_lecture.py` 寫進 eyebrow、每一頁的側欄和首頁。只改 l01 會和 course.py 對不上，下次 `--sync-order` 也會蓋回去。審查者說得對（沒有主詞、「做成」兩種讀法），不是 strict。建議的字：「Agent 要把任務做完，而且便宜」；改了要跑 `add_lecture.py --sync-order` 和 `dag.py`。
- BLOCK #i6 ¶7｜fix｜寫明是「這一堂另外的補充頁」，連結改用那一頁的標題〈Serving 細節〉，不再重複本節的節名。
- 最難讀 1 #i6 ¶7｜fix｜同上。
- 最難讀 2 #top 頁首｜未修｜同上，要改 course.py。
- 可以刪的句子｜沒有。

## 第二輪

- BLOCK：0 個。
- 第一輪留下的 #top 頁首｜strict｜組名來自 tools/course.py，使用者定的順序與名字（協調者決定，不在這次範圍）。上面第一輪寫的「未修」以這一行為準。
- 最難讀 1 #i6 ¶7｜fix｜寫出評估和前面測試的關係：第二種測試做成固定的一組題、定期跑分，就是 agent 的評估。
- 可以刪的句子｜沒有。
