# L9 #i2-1 embedding 改寫（2026-12-01）

範圍：James 問 embedding table 形狀是否寫死、為何不用符號（2026-11-30），改成 V × d 定義、Llama 3 70B 當數量級例子、加主流 model 表。

第 1 輪 BLOCK 4，全部 fix：
- ¶2 為什麼不拿 ID 直接算、d 用了「層」「寬度」、一段四個新名詞 → fix：補「ID 只是編號」，形狀拆成獨立一段，d 定義成「每個 vector 有幾個數字」。
- ¶3 open-weight、10 億的來歷、2 GB 的來歷、小 model 比較 → fix：改「公開權重」、寫明 V × d 與 2 byte，刪小 model 比較。
- 表1 列4 MoE 先出現、117B 與名字不符 → fix：表前預告，總參數寫「約 120B」。
- ¶4「d 不跟著總參數變大」與 Llama 3 三列矛盾、V 範圍不符、expert 未定義 → fix：改寫成一般 model 會變大、MoE 不必；範圍改約 13 萬到 20 萬；定義 expert。

第 2 輪 BLOCK 3，全部 fix（沒有開第 3 輪）：
- 10 億、2 GB 撐什麼結論 → fix：補「只佔整個 model 的一小部分」。
- MoE「大得多」比誰、「複製成很多份」、「vector 的寬度」別名 → fix：指名 DeepSeek-V3、Kimi K2 對 405B；改「拆成很多組、各有參數」；統一用 d。
- ¶6「每一層」未定義 → fix：改「後面的運算」。
