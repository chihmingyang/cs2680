# l08e 整頁重審的處理　2026-12-25（各章正文 #i1–#i5，265 個單位；不含導讀與〈回到開頭〉）

標記：fix＝照改；strict＝審查太嚴、不改；needs-source＝要回原文才能定。

第一輪 BLOCK 32：fix 28、strict 2、needs-source 2。NIT 5：fix 3、不改 2。
第二輪 BLOCK 13：fix 10、strict 1、needs-source 2。NIT 2：不改。

## 第一輪

BLOCK
- #i1 註 n-l08 表1 列1　fix。拆成兩列：model／harness／tool call，和 Claude Code／Opus／Haiku／Fable；Fable 補「比 Opus 更貴」（Cost & Prefix Cache 的單價表）。
- #i1 註 n-l08 列 Context 重送　fix。補缺的一步：context 每一步都比上一步長，次數和每次的量一起長。
- #i1 註 n-l08 列 三種 token　fix。拆成兩列（token／input／output；三種 token 與 base input），寫明三種是 cache read、cache write、output，base input 是比價的基準。
- #i1 註 n-l08 列 Prefill　fix。補「cache 留下來的就是這段計算的結果」；「重新 prefill」寫成「不算 cache hit，要照 cache write 重新 prefill 一次」。
- #i1 註 n-l08 列 Uber、Anthropic 的文章　fix。effort 補半句。
- #i1 ¶2　fix。「槓桿」改成「省法」；題庫 k26.2、k26a 的題幹與解析跟著改。
- #i1 圖1　fix。第四題改成「流程固定，只有幾步要推理？」，圖說改成「LLM 只留給要推理的地方」；題庫 k26.6 跟著改。
- #i1 ¶3　fix。「回合」改成 turn；題庫兩處跟著改。
- #i1 表1 列2 ‹解法›、‹對應的工具›　fix。done check 補括號；/goal 補一句它做什麼（取自 Multi-agent Workflows 第 4 章）。
- #i1 ¶5　fix。補一句把「重送」和圖上的「重讀」接起來。
- #i1 圖5　fix。¶7 補缺的一步：晚讀要為它多走一步，早讀可以併進第一步那一批 tool call。
- #i2 ¶2　fix。「依步驟選 model」改成「把不同難度的工作交給不同的 model，差別在什麼時候選」；k31.2 跟著改。
- #i2 圖1 說明　fix。router、verifier 各補半句（依圖的內容）。
- #i2 ¶4　fix。補小標的結論（context 越大這一筆越貴，所以趁小換）；刪掉預先列的四個單價與「全部重算」那一句，單價留在表的格子裡並標上 cache read／cache write；補 $ / M 的意思。
- #i2 表1 列1 ‹花費›　fix。同上，五列的格子都標 cache read 或 cache write。
- #i2 ¶9　fix。段首先用兩句講 thinking token 與 effort（原本只在後面的收合註）；「文章沒有明說」改成「本文把分數當成成功率來算，文章沒有說兩者相等」。
- #i2 表2 列1　fix。FrontierCode Diamond 補「最難的 50 題」（回原文查到）。
- #i2 表2 列2、列4（兩條）　strict。審查包把 rowspan 的格子錯開一欄，頁面上的表是對齊的。
- #i2 表2 列3　needs-source。Anthropic 的文章沒有說 Humanity's Last Exam 考什麼，不憑印象補。Fable 5 與 5.1 是文章各自用的版本，照原文。
- #i2 ¶10　fix。回原文：「the last step up to max adds about half a point for 46% more cost」，改成「升到 max 的最後一級只多約半分（0.5 個百分點）、多花 46%」。
- #i2 ¶15　fix（第二輪再改，見下）。
- #i2 表3 列3 ‹陷阱›　fix。補出處與量到什麼：Let Me Speak Freely?（2024）。
- #i4 ¶2　fix 一半、needs-source 一半。寫明五項是一步裡的五段；排隊、環境準備 slides 只有名字，不補定義。
- #i4 表1 列3、列4、列7、列10　fix。持久的 shell 補為什麼快，拿掉「Pi 改出來的」；串流那格改成「不等整則回覆寫完；條件是 JSON 已經收完整」；Fast mode、Speculation 在手段欄各補半句。
- #i4 ¶7　fix。plan mode 改成量測條件，放句尾括號（第二輪再縮）。
- #i4 註 n-specdec ¶2　fix。寫明正文的 speculation 論文叫 speculative action。
- #i5 註 n-spec 論文欄　needs-source。沿用上一次的判斷：各篇量到什麼沒有來源，欄名已寫「查原文用」。

NIT
- #i2 ¶1　fix。章首補「第 1 章講少走幾步」。
- #i2 ¶3　fix。「除了各自的代價……還有同一個風險」。
- #i2 ¶16　fix。補一句接回表的第 2 層。
- #i2 ¶8、#i3 圖3 說明　不改。表就在上面、欄名是「這一步的 input 花費」；圖 3 的上限與誤殺畫在圖裡。

最難讀的三處
- #i2 ¶9 與表 2　修了：見上。
- #i2 ¶4　修了：見上。
- #i2 ¶15　修了：見上與第二輪。

可以刪的句子
- #i3 ¶8「上限是最後一道防線，前面還要能發現沒有進展。」　刪（圖 4 的圖說還有這句話，題庫 k39.1 的定位仍成立）。
- #i3 ¶9「上面講的是每個任務的上限。」　刪。
- #i1 圖3 說明「每次 model call 都重讀整個 context。」　刪。
- #i4 ¶9　改：重複的是「開放問題」和「還沒有定論」，併成「還有一個問題沒有定論」。
- #i4 ¶6　不刪小標；後面那一句縮短。第二輪又標了一次，仍留：題庫 k44.1 就考「看兩欄分出白賺和買的」，這一句帶了這個分法。

## 第二輪（只審第一輪標過的定位，61 個單位）

BLOCK
- #i1 註 n-l08 列 Claude Code　fix。補「一個 agent 就是 harness 加上 model」。
- #i1 ¶2　fix。補「程式每次跑的結果都一樣」。
- #i2 ¶3　fix。Uber 那句改成「拆解與評估這類規劃的工作留給主 model」；「槓桿」改成「一項做法」，題庫四處跟著改。
- #i2 ¶4　fix。prompt 補括號（這一次 request 送進去的全部 input）。
- #i2 表1 列5　fix。「cache 不受影響」改成「Opus 那份 cache 還能用（subagent 要在 5 分鐘內交回，不然一樣會過期）」，依 Anthropic 的文章。
- #i2 表2 列2、列4　strict。同第一輪，審查者自己也註明可能是審查包的問題。
- #i2 ¶15　fix（兩輪都上榜，照 BLOCK 修：搬）。Schema 那一段搬到表後面，獨立成一段（新的 ¶16），補「這個 JSON 本身就是它要做的動作，前後沒有地方寫別的字」。stop_reason 那段變 ¶17。
- #i3 ¶8　fix。補一句指到下圖的停止規則；「這裡只談數字怎麼訂」刪掉，連結留在括號。
- #i4 ¶2　fix 一半、needs-source 一半。「推理」改成「model 生成」（和〈Tool 時間〉一致），題庫 k41.4、k41d 跟著改；排隊、環境準備同第一輪。
- #i4 表1 列3　fix。補「下一步的結果可能因此不同」。
- #i4 ¶7　fix 一半、needs-source 一半。15 倍那一句刪掉（基準是聊天），題庫 k44.11 跟著刪；plan mode 的條件往哪邊打折，costs 文件沒有說，只留量測條件。
- #i4 ¶9　fix。「投機的呼叫」改成「speculation 的這些呼叫」，題庫四處跟著改。
- #i5 註 n-spec 論文欄　needs-source。同第一輪。

NIT
- #i1 圖1　不改。圖說講「這一步」，圖裡第一、四題講一串步驟：兩題的做法都是把那幾步交給程式，結論列「只在需要推理的步驟用 LLM」已經寫在圖裡。
- #i2 ¶10　不改。數字在緊鄰的表的「每個成功」欄；搬進段落會變成一段八個數字。

最難讀的三處
- #i2 ¶15　兩輪都上榜，已拆段（見上）。修完沒有再審。
- #i2 ¶4　兩輪都上榜。第一輪刪掉四個單價，這一輪只再補 prompt 的括號；修改後這一段的數字從 6 個降到 3 個（5 分鐘、日期、100K）。修完沒有再審。
- #i4 ¶7　刪掉 15 倍那一句，剩一個數字。

可以刪的句子
- #i4 ¶6　不刪，理由見第一輪。
- #i3 ¶8「可靠性的整體做法在……這裡只談數字怎麼訂。」　後半句刪，連結收進括號。
- #i2 ¶15「（Plugin Case Studies 也用這個帳討論過回答寫短值不值得）」　不刪：它是指到那一堂延伸〈回答寫短值不值得〉的連結，正文要留一個入口。

## 題庫的定位

沒有加減圖和表。段落只多一段（#i2 新的 ¶16），第 2 章 ¶15 之後的定位逐條對過：k35.9、k35.10 從 ¶16 改成 ¶17；k35.3 加上 ¶16，k35.4、k35.5 從 ¶15 改成 ¶16；k35.1、k35.2 留在 ¶15。前情表多的兩列在收合註裡，沒有題目指到它。其他各章的定位用改前改後的審查包比對，沒有移動。改寫後的題目沒有重跑開卷、閉卷。

## 兩輪後還剩的

- #i2 表2 列3：Humanity's Last Exam 考什麼（needs-source）。
- #i4 ¶2：排隊、環境準備各指什麼（needs-source，slides 只有名字）。
- #i4 ¶7：plan mode 這個條件往哪邊打折（needs-source）。
- #i5 註 n-spec：各篇論文量到什麼（needs-source，沿用）。

## 第二輪之後的一處小改（沒有再審）

- #i2 圖1 說明：第一輪補的 router、verifier 兩個半句讓圖說超過兩行，搬到 ¶2 最後一句，圖說回到原來的長度。
