# 可讀性審查：l04.html（第二輪，只審清單上的定位）　2026-12-25　審了 5 章 20 個單位
BLOCK 9　NIT 1

BLOCK [#i1 ¶1]
  我讀到的：一個 agent 是 model 加一個 loop：model 每一圈決定下一步，harness 執行 tool、把結果放回 context，直到 model 不再要求動作；這堂和〈Tool Design & Prompting〉從寫 harness 的人的角度，問 loop 裡的四項工作怎麼做。
  靠：這個單位加前文；「下一步＝提議動作」是我自己接起來的
  R3 「How Claude Code Works 講過」：這個名字第一次出現，沒說它是什麼（另一堂？一篇官方文章？）。同一句裡另一堂寫成「另一堂〈Tool Design & Prompting〉」，這個卻沒有標，我沒讀過，「講過」對我不成立。
  R15 「model 每一圈只決定下一步」和句尾「直到 model 不再提議動作」：前面叫「決定下一步」，後面叫「提議動作」，我要自己判斷這兩個是同一件事（model 要求 harness 跑一個 tool）。句子也沒說「下一步」就是要 harness 執行哪個 tool，中間的「harness 執行 tool」是誰決定的要自己接。
  R14（NIT）這是第 1 章第一個單位，章名是「Context 重送」，但這一段講的是 agent loop 和整堂的四項工作，沒有說這一章要回答「為什麼每一圈整份重送、重送有什麼成本」。

BLOCK [#i1 ¶4]
  我讀到的：context 越長有三種成本（錢、延遲、注意力）；注意力指 model 能不能在長 context 裡找到該看的那段；下面的表最右欄問 prefix cache 幫不幫得上，prefix cache 是廠商把 model 讀 context 開頭算出的結果存起來，下次開頭相同就不重算、打折計價。
  靠：這個單位加前文
  R18 一段裡第一次出現、要當場記住的名詞有五個：注意力（當成一種成本的名字）、prefix cache、prompt cache、provider、命中。前半段在定義三種成本，後半段換成定義 cache 的四個詞，我要回頭讀第二次才分得清哪個詞是哪個的別名（prompt cache 是 prefix cache 的另一個名字、命中是「開頭相同不必重算」）。

BLOCK [#i2 ¶1]
  我讀到的：兩個實驗固定 model、只改 harness，結果差很多；SWE-agent 把「只給 shell」換成加上專用的讀檔、搜尋、編輯指令，量它在 SWE-bench 修好幾題；Less Context 在報帳任務（把飯店收據逐項填成報帳單）上比「保留全部 tool call 與結果」「只留最近幾組」「刪掉的另寫摘要」。
  靠：這個單位加前文
  R18 一段裡要同時記住兩個實驗各自的四樣東西：名字、改了什麼、任務是什麼、比哪幾種做法；第一次出現的名詞有 SWE-agent、SWE-bench、Less Context、「組」（一個 tool call 加它的結果）、摘要。我讀到最後一句「以及刪掉的那幾組要不要另外請 model 寫成一段摘要」時，要回頭確認這是第二個實驗的第三種做法，不是第一個實驗的。

BLOCK [#i2 圖1 內容]
  我讀到的：SWE-agent 用 GPT-4 Turbo，只給 shell 解出 11.0%，加專用指令 18.0%，多 7.0 個百分點；Less Context 用 GPT-5，保留全部歷史完成率 71.0%，只留最近 5 組 79.0%（多 8.0），再加摘要 91.6%（多 20.6）。
  靠：這個單位加前文；「SWE-bench Lite」是什麼靠後面的收合註
  R3 「SWE-bench Lite 300 題」：前一段只說題組叫 SWE-bench，Lite 在這裡第一次出現，沒說它和 SWE-bench 的關係；要到後面的註 n-swebench ¶2 才寫「SWE-bench Lite 是 300 題的子集」。

BLOCK [#i2 註 n-swebench ¶4]
  我讀到的：4-bit 量化是把 model 每個權重從 16 bit 壓成 4 bit 存，省記憶體才能在本機跑；Lewis 的 model 量化過，能力比沒壓的差一點，所以 Lewis 的數字不能直接套到雲端的大 model。
  靠：我自己的知識補上的因果
  R9 「代價是 model 的能力……差一點，所以 Lewis 的數字不能直接套到雲端的大 model 上」：少一步。文章沒說為什麼 model 弱一點，「改良 harness 是對照組的幾倍」這個數字就會不一樣（我自己補的是：model 越弱越靠 harness 幫忙）。而且量化比的是同一個 model 壓前壓後，「雲端的大 model」是另一個 model，這一步也沒接。
  R1 「model 的能力通常比原本的精度差一點」：拿「能力」和「精度」比，我讀成「比用原本精度存的同一個 model 差一點」，但也可以讀成「能力的精度變差」。

BLOCK [#i3 ¶11]
  我讀到的：Manus 是一個通用 agent 產品，它的團隊說 prefix cache 命中率是正式上線的 agent 最重要的單一指標；做法是 context 只往後加，tool 清單中途不增刪，要限制某一步能用的 tool，就在 model 寫 tool 名稱時把不許用的名稱的 token 遮掉，這叫 logit masking。
  靠：這個單位加前文
  R3 「自己跑的 inference 框架」：inference 這個詞在審查包裡沒有解釋過（前面只在別堂的堂名 Inference Basics 裡出現），我說不出「inference 框架」是什麼、和 provider 並列是什麼意思。
  R3 「logit masking」：名字裡的 logit 沒說是什麼；我只能把整個詞當成「遮掉 token」這個動作的標籤。

BLOCK [#i3 ¶12]
  我讀到的：Codex 每一圈重送整份對話，整個 run 送出的量隨圈數平方成長；OpenAI 的文章說 cache 命中時 model 每圈只算新加的那段，計算量變成隨圈數線性成長；使用者中途改權限或工作目錄，Codex 也是在尾端加訊息、不回頭改。
  靠：這個單位加前文；Codex 是誰的產品靠「OpenAI 的文章」自己推
  R3 「Codex（2026）」：Codex 第一次出現，沒說它是什麼。上一段的 Manus 有一句「是一個通用 agent 產品」，這裡沒有；我是從 ¶10 的「三個正式產品」和這句的「OpenAI 的文章」猜它是 OpenAI 的 agent 產品。

BLOCK [#i4 ¶6]
  我讀到的：offloading 的第一種：tool 定義一開始只放名字，用到哪個才載入 schema；tool 有幾百個時光看名字挑不準，所以再給 model 一個 tool search，用關鍵字搜各 tool 的名字與說明（說明放在 harness，不在 context），搜到的才載入。
  靠：這個單位加前文
  R1 「用到哪個 tool 才載入它的 schema」有兩種讀法：（一）model 直接用名字呼叫，harness 這時才把 schema 補進來；（二）model 一定要先經過 tool search 才載得到。句子沒說「用到」是誰判斷、靠哪個動作觸發；只有名字、沒有參數格式時 model 怎麼開口要，也沒寫。後半句的 tool search 只講了「tool 有幾百個時」的情況。
  R16 上一段的主張是「原文存在外面，window 裡只留 handle」。這個例子裡原文是 schema，但哪一樣是 handle 沒有指出來（我猜是 tool 的名字）。

BLOCK [#i5 ¶5]
  我讀到的：sliding window 只送第一則訊息（使用者交代的任務）和最近幾圈，中間整段不送；它是三種裡最粗的，因為中間幾圈連 model 的文字和 tool call 都不留，model 看不到自己做過什麼，所以通常搭配摘要。
  靠：只靠主張；圖對不回主張
  R16 主張是「只送第一則訊息（你交代的任務）和最近幾圈」，接著說「圖上留的是第 1 圈和最後 3 圈」。圖是「十二圈的 tool 結果」，圖上留下的第 1 圈是第 1 圈的 tool 結果；「第一則訊息」是使用者交代的任務，不是 tool 結果。我分不出留下的到底是使用者那則訊息，還是 model 第 1 圈的動作和結果（code1 寫的是「從第 10 圈接上第 1 則」，圖說寫的是「只留第 1 圈」）。

NIT [#i4 圖1 內容]
  我讀到的：四種策略各在哪裡動手：admission 在內容進 window 前把關；offloading 把內容放外面、window 只留 handle；transformation 用規則刪 window 裡舊的 tool 結果；compaction 呼叫 model 把舊歷史寫成摘要、原文拿不回來；前兩種在進 window 前（第 4 章），後兩種在進了之後（第 5 章）。
  靠：這個單位加前文
  R8 圖說寫「編號是動手的位置：1、2 在進 window 之前，3、4 在進了之後」，圖的內容裡沒有編號，只有「左邊」「右邊」；哪個策略是幾號，我要照出現順序自己對。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i2 ¶1] 一段裡裝了兩個實驗的名字、改動、任務和比法，讀到後半要回頭分哪一句屬於哪個實驗。
2. [#i4 ¶6] 「用到才載入」沒說誰觸發；讀完還是不知道 model 手上只有名字時怎麼要到 schema。
3. [#i5 ¶18] 「少了八成」「9 次變 18 次」「降到 3 次」三個數字跨兩種錯誤、三種做法，要自己排成「做法 × 錯誤」才看得出最後一句「規則刪和摘要修的是不同的錯」；「看不到還剩多少金額沒填」為什麼就會提早停，也要自己補一步（以為填完了）。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i5 ¶17]「四種照動手的位置排（第 4 章的圖）。」：下表四列的順序就是 admission、offloading、transformation、compaction，小標也照這個順序列了一次；拿掉之後下一句「前三種要拿回內容」照樣接得上，我沒有少知道一件事。
