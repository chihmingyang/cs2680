# l01 整頁重審（各章正文，不含導讀與〈回到開頭〉）的處理　2026-12-25

標記：fix＝照改；strict＝審查太嚴或沿用先前的決定、不改；needs-source＝要回原文才能定。
審查包一包（#i1–#i6、#i10，237 個單位）。沒有加減段落、表、圖，題庫的 `at` 沒有移位。

## 第一輪：BLOCK 15、NIT 6（fix 13、strict 2、needs-source 0）
- #i1 圖1 內容（KV cache 沒解釋）　fix。圖上本來就寫「Context 和它在 GPU 上的中間結果 KV cache」，是 aria-label 少了這半句，補回去。（先試過把定義加進 ¶2，第二輪說那一段新名詞變四個，撤回。）
- #i1 ¶5　R18 fix：先介紹 TraceLab 是什麼，再講表裡哪些數字出自它。R3（小標裡的 speculation）strict：小標是下表六列的目錄，定義在它那一列。
- #i1 表1 列2　fix。0.3 秒寫明是 TraceLab 量的，兩個轉折拆成兩句。
- #i2 ¶1　fix。五個名字從正文拿掉（圖上每一個都有定義），只留後面要用的 throughput。
- #i2 ¶2　fix。「錯的目標」改成「只看 throughput，看不出 agent 有沒有變好」；帶錯方向的理由在後面〈三個盲點〉。
- #i2 ¶10（難讀 2）　fix。補少的那一步：時間花在讀記憶體，weights 共用只讀一份、KV cache 每個請求各讀一份（GPU Basics〈Batching 的效果〉的說法）；3.4／6.9 分鐘寫明是照圖上每個請求的速度估的。
- #i2 圖3 說明（難讀 2）　fix。記憶體頻寬補一句是什麼；補假設的 1.6 TB/s（補充頁〈Serving 細節〉的算例）。
- #i4 圖1 內容（難讀 1）　fix。aria-label 補圖上本來就有的「把運算交給 GPU 執行」，圖例改成講分哪幾類、上限是哪三項。
- #i4 ¶4　fix。補原因：每個 token 的中間結果連同它前面的全部一起算。
- #i4 ¶5　fix。Manus 補「一個通用 agent 產品」（Context Management 的說法）。
- #i4 ¶8　R5 fix：Autellix 寫明是 2025 年的一篇論文。R17（LAS、head-of-line blocking 的名字）strict：同一天上一次審查才把這一段的名詞拿掉，連結文字就是〈Head-of-line blocking〉，不來回改。
- #i4 ¶9（難讀 3）　fix。正文不再用「層」指 stack；補一句分開第 1 章的 production trace 和這裡的 trace。
- #i5 ¶1　fix。寫明 LLM 自己只對到這台新電腦的 CPU，其他零件由對照看出來。章名沒動。
- #i5 註 n-agent-def ¶1　R15 fix：補一句把第 1 章的 loop 和五步接起來。R5（誰的定義）沒有來源可補，沒改。
- #i5 註 n-agent-def ¶7　strict。衝突來自導讀的「AI 助手」，導讀不在這次範圍；表裡 assistant 用英文。
- NIT：#i1 ¶6「每個老問題」改成「三件事」；#i3 ¶10 接順；#i6 ¶3 拿掉「一路」。#i1 圖2 說明、#i3 圖1（92.3＋4.8＋3.3＝100.4 是原文的數字）、#i6 表1 列1（題庫 k 的 key 引用這半句）不改。
- 可刪：#i6 註 n-attn ¶3 第一句刪掉（和 ¶3 重複，紅字跟著少一處）。#i2 ¶3 是小標、#i1 ¶3 是這一章的紅字結論、#i3 ¶3 與 #i4 ¶6 是圖和表之間換來源的引句，留著。

## 第二輪：BLOCK 9、NIT 2（fix 6、strict 3）
- #i1 ¶2　fix。撤回加進正文的 KV cache 定義，改放圖 1 的說明文字（見上）。
- #i1 ¶5（小標的 speculation，兩輪都標）　strict，留著回報：要修就得改小標，理由同第一輪。
- #i2 ¶10、#i2 圖3 說明（兩輪都上榜）　fix。weights 不隨 batch 變多、KV cache 多幾份寫進正文與圖說；補「約 2 倍」。修完沒有再審。
- #i4 圖1 內容（兩輪都上榜）　fix。aria-label 的圖例重寫：「成功的定義」歸成功率那一類；上限寫成「不在目標式裡」的三項，不再指回第 2 章那五個詞。圖本身沒動。修完沒有再審。
- #i4 ¶9（小標的「每一層」，兩輪都標）　fix。小標改成「看同一個任務每一段花的時間與 token」，側欄與題庫節名同步。
- #i4 圖4 內容　fix。aria-label 補「一個 step 就是第 1 章 loop 的一圈」。
- #i5 圖1 內容（難讀 2）　「隔離」補對象（fix）；agent 在圖裡是 Application、在 stack 是和 harness 同一層：strict，圖講的是「一個特定任務的 agent 是跑在 harness 上的應用程式」，和 stack 的 Agent / Harness 一層不衝突。
- #i5 註 n-agent-def ¶1　fix。改成「Act 是 model 提出 tool call、harness 去執行，其餘四步都是 model 自己在生成文字」。
- NIT #i4 ¶5　fix。「差距有多大？」刪掉，126K、857 留在圖上，正文只講 148 倍（R18 warn 少一條）。
- NIT #i5 註 n-agent-def ¶7　strict，同第一輪（導讀的用詞）。

兩輪後還剩：#i1 ¶5 小標裡的 speculation（strict）。
