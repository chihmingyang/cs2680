# l02 可讀性審查的處理（兩輪）　2026-12-25

標記：fix＝照改；strict＝審查太嚴、不改；needs-source＝要回原文才能定，括號寫查到什麼。

## 第一輪：BLOCK 7、NIT 1
- #i4 表2 列1　needs-source → fix。checkpointing 文件：快照只追蹤檔案編輯 tool 改過的檔案，只有 Bash 動過的不追蹤；改成靠 git 救。k21.8 跟著改。
- #i5 ¶4　fix。括號寫明是來源；介紹主 model 是跑 loop 的那個。
- #i5 表1 列1　fix。主 model 在 ¶4 先介紹。
- #i5 表1 列2（難讀 3）　fix。列1 補「讀完寫成一段回答（圖 1 的先摘要網頁）」，列2 改成「WebFetch 交回來的那段回答」。
- #i5 表1 列3（難讀 1）　fix。只回答欄名問的網頁，拿掉「檔案」。k24.6、k24c 跟著改。
- #i5 ¶5　fix。補第 4 章的 17%；和圖2 重複的紅字句刪掉，k24.2 的 at 只留圖2。
- #i5 ¶10（難讀 2）　fix。直接寫哪一個在按下同意之後、哪一個在對話框之前。
- NIT #i5 圖3 圖說　fix。補深紅的意思。
- 範圍外 #i5 圖2 做法格　needs-source → fix。sandbox-reference 文件：sandbox 只管 shell，WebFetch 走權限規則；那一格拆成兩行。k24.3、k24a 跟著改。
- 可刪 #i3 ¶9「常駐的一行是租金」　strict。l02b、l06b 也用「租金」這個說法，l02b 連回這一節。

## 第二輪：BLOCK 2、NIT 0
- #i5 圖2（難讀 2）　needs-source → fix。「能往外傳」那格寫「WebFetch：資料塞進網址送出去」。依據是 Willison 的文章（能發 HTTP request 的 tool 就能傳出資料）加官方文件（網址可以由 Claude 給）；Claude Code 文件沒有逐字這樣寫，記在 guide/sources/l02.md。
- #i5 ¶5（難讀 1）　fix。點名 WebFetch 的那一次 model call 和 classifier 兩道，寫明 sandbox 不算在內。
- #i5 ¶4（難讀 3）　needs-source → fix。官方文件只寫「多數網頁」，那一節沒有列例外；改成寫明下表講的就是這種情況。
