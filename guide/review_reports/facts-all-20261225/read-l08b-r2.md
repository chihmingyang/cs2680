# 可讀性審查：l08b.html　2026-12-25　審了 1 章 2 個單位
BLOCK 1　NIT 0

BLOCK [#i4 註 n-harness 表1 列6 ‹獨特的設計›]
  我讀到的：OpenClaw 有三個設計。一，同一個 session 的訊息不管從哪個聊天頻道來都排進同一條佇列，一次跑一個 turn，queue mode 決定執行中插進來的新訊息怎麼處理；二，compaction 之前先跑一個使用者看不到的 turn，把重要的事寫成有日期的筆記；三，不可信的文字加標記、讀過網路的 turn 標成 taint、API key 平常用佔位字串代替。
  靠：我自己的知識（只有 taint 這一項）
  R9 「讀過網路的 turn 標成 taint」停在「標了」，沒說標了之後 harness 會做什麼（擋掉某些 tool？改成先問人？）。右欄說它解的是 prompt injection，可是從「標成 taint」到「擋住 prompt injection」中間那一步，文章沒有寫，我是用自己對 taint tracking 的知識補的。同一格的 sentinel 有寫出這一步（送出前才換回真值，所以 log 裡看不到），對照之下 taint 就讀不出它是一個什麼設計。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i4 註 n-harness 表1 列6 ‹獨特的設計›] taint 標了之後怎麼用沒有寫（見上）。
2. [#i4 註 n-harness 表1 列6 ‹獨特的設計›] 一格裡第一次出現的名字有六個（queue lane、queue mode、silent turn、fence、taint、sentinel）。除了 taint，其餘都當場解釋了，三個設計也各有名字開頭，主句找得到，所以沒有報 R18；但要慢慢讀。
3. [#i4 表1 列8 ‹對應›] 最後的括號要停一下才讀出 75% 也是「用到多少就壓」的門檻，而不是 window 的大小；讀得出來，不會讀錯。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- 沒有

全部通過的單位不列。
