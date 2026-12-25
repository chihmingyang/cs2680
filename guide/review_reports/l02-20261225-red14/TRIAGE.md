# l02 改 red_missing 一處（3.1）之後重審 #i3　2026-12-25

標記：fix＝照改；strict＝沿用今天整頁重審的判斷或審查太嚴、不改；剩＝兩輪後仍是 BLOCK、沒修。第二輪之後的修改沒有再審。沒有加減段落、表、圖。

## 改的句子
- 3.1（#i3 ¶3）：紅字「這幾千 token 每一次 model call 都要重讀」改「Startup context 的這幾千 token，每一次 model call 都要重讀」（用小標的名字，題庫 k 本來就這樣寫）。兩輪都沒有被標。

## 第一輪：BLOCK 5、NIT 2
- #i3 圖1 內容（7,850 含不含 TOOLS）　fix：aria-label 改「TOOLS 以外的四層合計 7,850 token」（和 ¶3 一致；圖上的字沒動）。
- #i3 ¶6（stateless 和 provider 暫存）　strict：也是最難讀第 1 處；「開頭一字不差，結果也一樣」已在句子裡，機制在 Cost & Prefix Cache。第二輪沒有再標。
- #i3 圖6 說明（「固定內容」是新名字）　fix：改「每一次都要帶的固定內容（常駐的文字）」，和滑桿第 1 步同一句。
- #i3 表1 列2、列5　見第二輪。
- NIT 圖2、圖3、可刪三句　不改（圖說的問句是全站圖說的寫法）。

## 第二輪：BLOCK 2、NIT 1
- #i3 表1 列2（auto memory 是索引還是筆記）、列5（「最近修改的 5 個」對不上列名）　剩，兩輪都標。官方 What survives compaction 表只寫到這裡（sources/l02.md），不憑推測補。
- NIT #i3 ¶3　不改。
