# l03b 兩輪可讀性審查的處理　2026-12-25

標記：fix＝照改；strict＝審查太嚴、不改；needs-source＝要回原文才能定。兩輪都沒有判 strict 的；查了原文才定的寫 fix（needs-source，已查到）。

## 第一輪

BLOCK
1. #i1 ¶7　fix。掉的是「其他載入過的 skill 寫在後段的指示」，和有 hook 補回來的 using-superpowers 分開講。
2. #i1 ¶20　fix。主張縮成「你不打指令時，流程還會不會往下走」；寫明加 hook 注入 grilling 只補得到第一步。Superpowers 也有要人核准的關卡，所以拿掉「agent 自己跑比較可靠」，表3「適合」那一格同改。題庫 k4.9、k4.10、k4g、k4h 同改。
3. #i1 ¶24　fix。先定義 horizontal slicing（先寫完全部測試，再寫完全部實作）；圖10 移到 tdd 這一項正下方。
4. #i1 圖11　fix。圖上改成「進 context；藏在裡面的指令，model 可能照做」，prompt injection 這個詞留到下一段解釋。
5. #i2 ¶6　fix（needs-source，已查到）。不說「打折」，改成「30.4% 不能直接當成你會省的數字」：場景是挑過的，花費是本文換算的。42.9% 比較大的原因改用 README 自己的說法（少掉的多半是 cache write，單價約是 cache read 的十倍）；拿掉「session 短」這個自己推的理由。結論只留方向。題庫 k9.6、k9.7、k9d、k9e 同改。
6. #i2 表2 列3　fix。功能欄寫功能；出處移到「退回 200k」後面。
7. #i2 收合 x1 ¶3　fix（needs-source，已查到）。測試是 LemonCrow（另一個省 token 的 plugin）2026-07 做的，20 題工程問答、不用改 code，比 Claude Code 加不加 Caveman 的 skill。拆成獨立一段（¶4），原本「規則每一圈重送」的解釋換成 LemonCrow 自己寫的原因。後面的段號各加 1，題庫 at 已對。

NIT
1. #i1 圖10 說明　fix。寫明是 tdd。
2. #i1 ¶27　fix。改成「差在過不過權限規則和 sandbox」。
3. #i1 ¶28　fix。整項刪掉，圖11 的標題已經說了；題庫 k7.2 改指圖11 與 ¶27。
4. #i2 收合 x1 圖1　fix。下一段補一句「要明顯更短，得用 ultracave」。
5. #i2 收合 x1 ¶4（現在是 ¶5）　fix。寫明是林承慶那篇文章。

最難讀的三處：#i2 ¶6（BLOCK 5）、#i1 ¶24（BLOCK 3）已處理；#i2 ¶5 補上「總花費變少，output 的花費沒變，所以佔比變大」這一步。

可以刪的句子：#i1 ¶20 那句改寫，#i1 ¶28 整項刪掉，#i2 ¶13 改成只說原始碼和 secret。

## 第二輪　2026-12-25

BLOCK
- #i1 ¶7　fix（needs-source，已查到）。點名是 `subagent-driven-development`（Superpowers v7.0.1 的 release notes），圖上也標；題庫 k3.8 同步。
- #i2 ¶5　fix（needs-source，已查到）。比的不是兩個日期的定價，是不同 model：帳單假設 cache read 是 input 原價的十分之一，依 2026-12-25 的定價頁多數 model 如此，最低的 Fable 5.2 是四十分之一，output 從 8% 升到 22%。題庫 k9.5、k9.10 同步。
- #i2 ¶6　fix（needs-source，已查到）。兩輪都上榜。兩次測試做成表，正文只留主張。「單價是十倍」的解釋刪掉，換成對不起來的原因：那批任務的花費有四分之三是 cache write，本章帳單只有 8%。四分之三是本文算的：Caveman 報告的 cache write 497,432 token，乘 Sonnet 5.5 的單價 $2.50/M，佔總花費 $1.6615 的 75%。題庫 k9.6、k9.7、k9.11 同步，k9e 重寫。新表是 #i2 表1，後面的表號、段號各加 1，at 已對。
- #i2 收合 x1 ¶4　fix（needs-source，已查到）。寫明 skill 的本文自己也要進 context，所以 input 反而多一筆；題庫 k15.8 同步。

NIT
- #i1 ¶28　fix。清單前加「權限以外，還有兩個風險：」，後面的段號各加 1，at 已對。
- #i2 收合 x1 ¶5　fix。寫明是「output 只少 8.5%」。

最難讀的三處
- #i2 ¶6、#i2 ¶5　見上。
- #i1 ¶24　fix。兩輪都上榜。刪掉「程式的形狀」那句，換成結帳的小例子（本文擬的）：測試只查 `chargeCard()` 有沒有被呼叫，金額算錯仍是綠的。題庫 k6.2、k6a 同步。

可以刪的句子：兩句都刪；HONEST-NUMBERS.md 只留連結，當 input 變多的出處。
