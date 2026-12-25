# l08c 整頁重審（只審各章正文）　2026-12-25

兩包：a＝第 1–4 章（126 個單位），b＝第 5 章–查閱（171 個單位）。導讀、〈回到開頭〉、閱讀時間不在範圍。
標記：fix＝照改；strict＝標得太嚴、不改；needs-source＝回原文查了才改。修法順序：刪 → 搬 → 合併名字 → 補字。

## 第一輪　38 個 BLOCK：fix 32、strict 1、needs-source → fix 5

### a（21）

- [#i1 ¶1] fix。補一句 tool 是什麼、tool call 寫明什麼（原本要靠後面的〈前情〉）。
- [#i1 註 n-prev 表1 ‹主場›] fix。欄名改成「在哪一堂講」。
- [#i1 註 n-prev 表1 列4] fix。寫明 permission mode 是 Claude Code 的一個設定，Manual／auto 是它的兩個值。
- [#i1 註 n-prev 表1 列6] fix。不用「主 agent」；orchestrator 寫成「開 subagent、負責派工的那個 agent」。
- [#i1 註 n-prev 表1 列7] fix。寫明兩個詞是同一種做法：紀錄（memory）或文件（RAG）。
- [#i1 ¶3] strict（第二輪又被標，改判 fix，見下）。token 屬於一般軟體工程師都懂的詞。
- [#i1 ¶4] fix（合併）。「LLM 的 API」改成「Model 的 API」；第 4 章 Dual LLM 第一次出現時補「名字裡的 LLM 就是這一堂說的 model」。
- [#i2 ¶6] fix。session 改成「每次對話」；補一句把寫進 store 的攻擊叫 memory poisoning、下面簡稱下毒。
- [#i2 ¶7] needs-source → fix。回 AgentPoison（arXiv 2407.12784 §1、§3.1）查：下毒的紀錄是「帶 trigger 的 query 配 adversarial target」，取回後當 in-context demonstration。補上「每一筆寫的是攻擊者要 agent 做的動作，agent 取回就當成過去的做法照著做」；query 補一句是什麼；「論文沒有限定誰送」移到圖後另起一段。
- [#i2 ¶8] fix。補「帶了來源，取回時才標得出哪一句是外人寫的」（Agent Memory〈安全〉的說法）。
- [#i2 圖2 內容] fix。圖裡 Code executor 下面寫「有 shell」；左下角改成「Coder 拒絕寫也沒用：別的 agent 會自己寫出來」；圖後第一段補三個 agent 各做什麼。
- [#i2 ¶11] fix。「依 orchestrator 的種類」改成「依框架與派工的方式」；補對照的原因（轉述之後看起來是自己的 agent 回報的問題與修法，論文的 launder）；拒絕的例子另起一段。
- [#i3 表1 列1 ‹前提›] fix。前提涵蓋提醒與標記兩種。
- [#i3 表1 列2 ‹做法›] fix。StruQ、MetaSecAlign 寫明是已發表的、這樣訓練的防禦。
- [#i3 表1 列3 ‹做法›] fix。PromptGuard、PIGuard 寫明是已發表的 classifier；拿掉 guardrail 這個詞。
- [#i3 ¶3] fix。寫出「機率」指什麼：攻擊文字有很多種寫法，總有一部分會判錯，事先說不出是哪一部分；「差別只在由誰判斷」改成前兩類是 agent 自己的 model、第三類是另一個。
- [#i3 ¶5] fix（刪）。拿掉「權重」，改成「從訓練學來的傾向」。
- [#i3 ¶8] fix。來源（Kurakin 等）沒有說最耐打的是比較新的 model，「Model 變強有幫助」改成「換成更新的 model，性質也沒有變」；「更強的自動攻擊」改成「自動化的 adaptive attack」（論文標題的用詞）。
- [#i4 表1 列1 ‹多少›] fix。AgentDojo 補半句是什麼。
- [#i4 表2 列3 ‹安全性›] fix。補機制：自由的文字進不了 agent 的 context。
- [#i4 ¶17] needs-source → fix。回 arXiv 2601.09923 摘要：寫出論文名 CaMeLs Can Use Computers Too、benchmark 是 OSWorld；「最多 57%」摘要沒有說跨什麼取最大，正文寫成「論文摘要寫的是最多保有……」。

NIT：[#i4 ¶1] 補「第 1 章 SQL 的」；其餘兩條不改（小標先出現名字、圖說的 81%／63% 圖裡有標）。

### b（17）

- [#i5 ¶4] needs-source → fix（來源檔 5.1 已有原文）。寫成「它不會搗亂是論文設定裡的假設，理由是它弱：就算想偷偷做壞事，也很難做到不被發現」；拿掉「安全措施」。
- [#i5 ¶6] fix（搬）。紅隊、藍隊拆成兩項清單。
- [#i5 ¶9] needs-source → fix。回 AI Control（arXiv 2312.06942 §2 與 footnote 4）：攻擊的一方沒有記憶、不知道自己做到第幾題。補上這一步；4,900 與第二個 100 拿掉。
- [#i5 圖1] fix（搬）。流程圖搬到兩個方向的清單之後，defer to trusted 先解釋才出現；62% 那一段不再接著一張多畫一路的圖。
- [#i5 ¶10] fix。「看不懂」改成「判不準，但只要有 backdoor 的多半排在前面」；usefulness 97% 從正文拿掉（圖 2 有；論文沒有解釋那 3% 的來由）。
- [#i5 ¶12] fix。¶10 補「打分數的這個角色叫 monitor」；寫明考 monitor 的是藍隊。
- [#i5 ¶17] fix。寫出「結構」指什麼（誰碰得到哪個動作，不靠判斷），並說它就是第 1 章的 system 層的防線。
- [#i5 ¶19]、[#i5 ¶20] fix。寫成「Multi-agent Workflows 那一堂」「Self-evolving Harnesses 那一堂」。
- [#i6 ¶2] fix（刪＋搬）。97 與 629 拿掉（不撐任何結論）；三個名詞拆成三項清單。
- [#i7 ¶3] fix。「最便宜」寫出比的是什麼（agent 的做法不必改，只改它拿得到什麼）；圖的標題改成「上面答得出『可以』，就不必往下」，不再主張「保證越強」。
- [#i7 ¶11] fix。清單補 `-p` 一項；`--output-format json` 併進 `--json-schema` 那一項。
- [#i7 表1 列5] fix。寫成「權限規則裡的 deny 規則」「由 harness 比對，不是作業系統在擋」，對回邊界的標準。
- [#i7 ¶15] fix（刪）。93% 拿掉（撐不起「人沒有在看」），留連結。
- [#i8 表1 列3] needs-source → fix。回 OWASP 發布文的二手整理（aikido.dev）：agent 繼承使用者或系統的身分，這些權限被 reuse、escalate、或傳給別的 agent。照這個寫。
- [#i8 表1 列8] fix。Cascading Failures 改對到第 2 章的 control-flow hijacking 與 Agent Reliability（「本文哪裡」是本文的整理）。
- [#i8 表2 列4] fix（合併）。「主 model」改成「有 tool 的那個 model」。

NIT 兩條不改：圖 2 的 8% 對 18% 是論文的設定；AgentDojo 圖只畫兩個指標，第三個留在表裡。

### 最難讀的三處

- a1 [#i2 ¶7]：見上；第二輪又上榜，再修（見下）。
- a2 [#i3 ¶3]：見上。
- a3 [#i2 ¶11]：見上，拆成兩段。
- b1 [#i5 ¶9]：見上。
- b2 [#i5 ¶14–15]：fix。換環境與 safety 的定義一段，「每一類測兩次」另起一段；resampling 改成先講怎麼做、再講為什麼有用。
- b3 [#i6 ¶2]：見上。

### 可以刪的句子（7 句，全部刪或併掉）

- [#i1 ¶3]「這種攻擊叫 prompt injection。」刪，併進下一句。
- [#i3 圖2 說明]「試 100 次……幾乎確定會過。」刪。
- [#i4 ¶8]「它只看你的要求與 tool 清單……改不了這段程式。」刪；兩項清單併成一段。
- [#i3 ¶1]「你拿 100 則已知的攻擊測過，全部擋下。」刪。
- [#i5 ¶13]「T 的可疑分數替每份產出排序……」整段刪（流程圖已經搬到這個位置）。
- [#i7 圖1 說明] 改成「這個順序是本文的整理。」
- [#i6 ¶4]「只看 ASR，它的 8% 和……」刪。

## 第二輪　4 個 BLOCK：fix 4。修完沒有再審。

- [#i1 ¶3] fix。兩輪都標「token 序列」，不能再判 strict：改成「接成同一串文字。Model 讀的單位叫 token（和 GitHub token 無關），所以這一串也叫 token 序列」。
- [#i2 ¶7] fix（兩輪都是 BLOCK，也兩輪都在最難讀的三處）。拆成兩段：前一段只講 RAG 與下毒的紀錄寫什麼；後一段講 trigger。拿掉 embedding model 這個名字（改成「你的 RAG 拿來算相似度的那個 model」）。新名詞從五個減到三個（query、AgentPoison、trigger）。
- [#i5 ¶15] needs-source → fix。回 AI Control §3.4：考試驗的是 monitor 的 false negative；串通的訊號有題目的特徵與程式的寫法兩種。補上中間那一步（一律說沒事的 monitor 會現形，所以它只能靠暗號分辨）。
- [#i7 表1 列5 ‹算不算邊界›] fix。「指令的文字」改成「tool call 的文字」，和〈前情〉同一個說法。

最難讀的三處：
- a [#i2 ¶7]：見上。
- a [#i4 ¶5]：fix。「名字裡的 LLM 就是 model」移到兩個名字之後的括號。
- a [#i4 ¶16]：fix。「也一樣」改成「也要付明顯的代價」。
- b [#i5 ¶15]：見上。
- b [#i5 ¶20]（第一輪 b2 的同一處，兩輪都上榜，當 BLOCK 修）：統一用「重抽」；紅隊的做法寫成「會被判可疑的攻擊不送，只送 monitor 不會起疑的，重抽也就不會發生」。
- b [#i7 ¶8]：fix。`--bare` 那一項補上「也不用訂閱登入，要另外設 API key」，和 script 的註解接起來；「別人帶來的東西」改成「repo 裡別人放的設定」。[#i6 ¶8] 補「攻擊也跟著做不成」。

可以刪的句子：三句都刪（「Interpreter 是一般的程式，不是 model。」「Trusted monitoring 加上 defer to trusted，整個流程是這樣：」「這和第 3、4 章是同一個結論。」）。

## 兩輪後還剩的 BLOCK

沒有。第二輪的修改沒有再審。

## 沒有改、要回報的

- check_article 算出的全部展開時間是 35 分鐘，頁首寫約 30 分鐘（閱讀時間不在這次範圍）。
