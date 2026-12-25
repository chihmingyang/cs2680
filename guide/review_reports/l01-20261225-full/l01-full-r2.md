# 可讀性審查：l01.html（第二輪，只審指定定位）　2026-12-25　審了 6 章 24 個單位
BLOCK 9　NIT 2

BLOCK [#i1 ¶2]
  我讀到的：agent 修 bug 時 model 生成的是 tool call，由外面的 harness 執行，結果接回 context 再整段送回；model 讀 context 算出的中間結果叫 KV cache，留在 GPU 記憶體，下一圈不必重算前文。
  靠：這個單位加前文
  R18 這一段第一次出現的名詞有四個：tool call、harness、context、KV cache（另有 loop）。每個都有定義，新加的 KV cache 那句本身讀得懂，但它是第四個，插在「context 每一圈變長」和「Model 看完結果再決定下一步」中間，我要先把前三個記住才接得上。

BLOCK [#i1 ¶5]
  我讀到的：Copilot 的 trace 裡 87% 的 inference 是 agent 自己發的，所以 serving 收到的大多來自鏈；下表另外用 TraceLab（華盛頓大學團隊自己用 Claude Code 與 Codex 的 4,265 個 session），寫到 TraceLab 或 Claude Code 的數字出自它，其餘出自 Copilot。
  靠：這個單位加前文
  R3 小標裡的「speculation」第一次出現，這個單位沒說它是什麼，要到表 1 列 5 才有（「先猜 tool 的結果，讓 model 照猜的往下算」）。資料來源那幾句本身沒有問題。

BLOCK [#i2 ¶10]
  我讀到的：batching 一次運算替每個請求各生成一個 token，所以整張 GPU 產出變多；但一次運算要讀的資料隨 batch 變多，每個請求等下一個 token 變久；40 圈、每圈 500 token 的 agent，生成時間從 3.4 分鐘變 6.9 分鐘。
  靠：我自己的知識
  R9 文章說「batch 越大要讀的越多」，一次運算就變慢；又說整張 GPU 每秒產出變多。這兩句要同時成立，一次運算的時間必須漲得比 batch 慢，但文章沒說為什麼（哪一部分的資料不隨 batch 變多）。我是自己補上「model 本身只讀一次、大家共用」才接起來的。
  R12 3.4 分鐘和 6.9 分鐘是對照，沒寫出差幾倍（約 2 倍）；「掉一半」寫在後面的圖裡，不在這一段。

BLOCK [#i2 圖3 說明]
  我讀到的：圖上的速度是估算的上限，算法是記憶體頻寬（假設 1.6 TB/s）除以每個 token 要讀的資料，條件是 8B model、context 4K。
  靠：我自己的知識
  R2 「每個 token 要讀的資料」沒說是哪些資料。圖說接著寫「8B model（80 億個參數）、context 4K」，但沒有一句說要讀的就是這些參數加上 KV cache，所以我看不出這兩個條件怎麼進到除式裡，也看不出同一個除式怎麼同時得出「每個請求」和「整張 GPU」兩組數字。和 [#i2 ¶10] 是同一個缺口。
  （[#i2 圖3 內容] 過：兩組長條各有標籤，掉一半、約 16 倍都算出來了。）

BLOCK [#i4 圖1 內容]
  我讀到的：系統分六層（Application/User、Agent/Harness、Model、Serving、Runtime/Kernels、Hardware），右欄寫每層動目標式的哪一項，一條紅線標 prefix cache，表示 harness 怎麼組 context 決定 serving 能不能命中。
  靠：這個單位加前文
  R15 圖例說灰色是「第 2 章說不能超過的上限（latency、故障、能耗）」，但第 2 章列的上限是 latency、cost、resources、reliability、security。「故障」應該是 reliability、「能耗」應該是 resources 吧，這要我自己判斷；security 則不見了。
  R16 主張是每一層動目標式的某一項。Application 那層寫的「成功的定義」，我在目標式（token 數、單價、成功率、人的時間）和五個顏色的圖例裡都對不到是哪一項。

BLOCK [#i4 ¶9]
  我讀到的：要找問題出在哪，得記下同一個任務每一段的起訖時間；微服務的做法是每個服務記一段 span，同一個請求的 span 串成 trace；這裡的 trace 是一個任務自己的紀錄，agent 的 trace 是巢狀的樹。
  靠：這個單位加前文
  R2 小標「看同一個任務在每一層花的時間與 token」的「層」有兩種讀法。這一章的章名和圖 1 裡，層是 stack 的六層（Application 到 Hardware）；緊接的圖 4 裡，「上一層包著下一層」「每一層都有起訖時間」的層是樹的層（session、turn、step）。我分不出小標說的是哪一種；如果是 stack 的層，圖 4 的樹裡看不到 Runtime、Hardware。
  （[#i4 圖4 說明] 過。）

BLOCK [#i4 圖4 內容]
  我讀到的：巢狀時間軸，Session 包 Turn，Turn 包 Agent step，step 裡是 Inference、Tool call、Tool result 或 Subagent；每一層有起訖時間和 token 數，所以答得出哪一步最慢、錢花在哪、subagent 值不值得。
  靠：這個單位加前文
  R15 「Agent step」是新名字。前面把 loop 跑一次叫「一圈」，把鏈上的每一次 inference 或 tool 叫「一步」（第 1 章圖 1「每一步都等上一步」）。這裡的 step 裡面裝著 Inference、Tool call、Tool result，看起來是「一圈」，不是前面的「一步」；底部又寫「哪一步最慢」，我不確定它指 step 還是裡面的 inference／tool。沒有一句話把 step 和「圈」接起來。

BLOCK [#i5 圖1 內容]
  我讀到的：傳統電腦五個零件對到 agent：CPU 對 LLM、RAM 對 context window、Peripherals 對 tools、OS 對 harness、Application 對 agent；兩個不同點是用自然語言寫、出錯是常態。
  靠：這個單位加前文
  R2 「Application 對 agent」的 agent 指什麼，我說不出來。這裡 agent 是五個零件之一，和 LLM、harness、tools 並列；導讀和本章註的定義裡，agent 是整個系統（用 model、用 tool、跑多步）。扣掉 LLM、harness、tools、context 之後，剩下的「agent」是哪一塊，圖裡只說「一個特定任務的 agent 就是一支應用程式」。第 4 章的 stack 又把 Agent 和 Harness 寫成同一層、Application 寫成它上面那層，和這裡對不上。
  R13 「所以 harness 要像 OS 一樣隔離」沒寫隔離什麼；隔離的對象（LLM 的動作）要到後面的 ¶2 才出現。
  （[#i5 ¶1] 過。）

BLOCK [#i5 註 n-agent-def ¶1]
  我讀到的：agent 是自主的軟體系統，用 model 推理目標、用 tool、跑多步，自己決定何時完成；同一個 loop 從 agent 做的事來看可拆成五步，只有 Act 由 harness 執行，其餘是 model 生成的文字。
  靠：這個單位加前文
  R2 「只有 Act 由 harness 執行，其餘都是 model 生成的文字」有兩種讀法。第 1 章說 tool call 本身是 model 生成的一段文字，harness 才去執行；下面 Act 寫的是「呼叫外部 tool」。照這句讀，Act 整步都不是 model 的事；照第 1 章讀，Act 的前半（提出 tool call）是 model 生成的。我不知道「呼叫」算誰做的。

NIT [#i4 ¶5]
  我讀到的：沒命中時每一步要算約 127K token 而不是 857，約 148 倍；Manus 團隊說命中率是 production agent 最重要的單一指標，理由是命中的 input 每百萬 token $0.30、沒命中 $3，差 10 倍。
  靠：這個單位加前文
  R11 開頭問「差距有多大」，這一段給了兩個答案：148 倍（要算的 token 量）和 10 倍（每個 token 的價格）。兩個數字各有標籤，但我要自己回頭對，才分得出一個是運算量、一個是單價，也才想到實際多付的錢是哪一個倍數。

NIT [#i5 註 n-agent-def ¶7]
  我讀到的：Google Cloud 的表把 agent、assistant、bot 分開，差別在誰決定：assistant 建議由你決定，agent 自己決定，bot 照規則。
  靠：這個單位加前文
  R7 和導讀接不上：導讀寫「agent 是會自己讀檔、跑指令、改 code 的 AI 助手」，這裡卻說 agent 和 assistant 是兩種東西。「助手」和 assistant 是不是同一個詞，我要自己判斷。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i2 ¶10] 「batch 越大要讀的越多」和「整張 GPU 產出變多」之間少一步，我靠自己的知識才接上；圖 3 說明的除式也因此對不回條件。
2. [#i5 圖1 內容] agent 在這張圖是五個零件之一，在定義和 stack 圖裡是整個系統或和 harness 同一層，同一個詞三種位置。
3. [#i4 圖1 內容] 六層、每層兩三項、五個顏色的圖例再加一條紅線，還要把「故障、能耗」對回第 2 章的英文上限。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i4 ¶5]「差距有多大？」：拿掉之後下一句直接給 126K、857 和 148 倍，我知道的一樣多。
