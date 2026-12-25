# l08d 整頁重審 triage（2026-12-25，第 1–6 章與〈查閱〉，不含導讀）

標記：fix＝照改；strict＝審查太嚴、不改；needs-source＝回原文查，後面寫查到什麼。一個審查包（254 個單位），兩輪各一個全新的審查者。

第一輪 20 個 BLOCK：fix 14、strict 1、needs-source 5（都查到，照原文補或改）。第二輪 6 個 BLOCK：fix 6（其中 2 個是兩輪都上榜）。第二輪之後沒有再審。

## 第一輪

- B1 #i1 前情表 列1｜fix｜system prompt、tool、memory 在格子裡各補半句（寫給 model 的固定指示、model 可以要求執行的程式、跨任務留下的筆記），說法取自站內別堂。
- B2 #i1 前情表 CLAUDE.md｜fix｜「每個 session」改「每個任務開始時」，這一頁的單位一直是任務。
- B3 #i1 ¶8 四層｜fix｜「差別在修改會留多久」對不上圖（二、三層都是留下來），改成「越往下，改壞時影響的範圍越大」。第二輪再修，見下。
- B4 #i2 表1 MBPP｜fix（半 strict）｜表頭本來就寫「Python 程式題」，審查包沒印出來；引表的那一句補上兩個 benchmark 的名字與「Python 程式題」，順便分開上一張圖的 Rust 題（NIT R11）。
- B5 #i2 ¶13｜strict｜「沒看過寫的人的理由，那些理由就說服不了它」已經寫了機制，證據在連過去的 Multi-agent Architecture〈Writer 加 reviewer〉；2026-12-22 那一輪補的就是這半句，不再加。
- B6 #i3 code1 說明｜fix｜ACE 還沒介紹，改「欄位依下面會講的 ACE 論文」。
- B7 #i3 ¶4 LLM／model｜fix｜LLM 第一次出現補「large language model，就是導讀說的 model」。小標和圖裡的 LLM 不動。
- B8 #i3 圖2 說明｜fix｜寫明 Dynamic Cheatsheet 是一個每次整份重寫的系統、題目是 AppWorld。
- B9 #i3 圖2 內容｜fix｜token 進前情表（新的一列，主場 LLM Foundations〈Token〉）；accuracy 是哪一組題寫在圖說。
- B10 #i3 ¶11｜fix（刪）｜embedding 與「等 context 快放不下才做」刪掉。第二輪再修，見下。
- B11 #i4 ¶2｜needs-source → fix｜AHE 是什麼：回原文補「一個 agent 當 proposer、Terminal-Bench 2 的 89 題、10 輪」。「照驗收的方式檢查」原文只有一句 evaluator-isomorphic closure check，附錄沒讀到，改寫成「再檢查一次自己的成果（論文說這個檢查仿照判分的方式，沒有寫細節）」。
- B12 #i4 ¶3（最難讀 2）｜needs-source → fix｜「演化」在第 4 章 ¶2 定義；「可能是運氣」和「看得出方向」互相打架，改成結論在前、保留語放最後一句（只能當方向看，不能排名次）。基準分數放在 ¶2（69.7% → 77.0%）。審查者建議刪的「四種裡唯一沒有變高的…」留著：它是小標「進步不在 prompt 的字」的結論句。
- B13 #i5 ¶2｜fix｜補「這就是 overfitting」。
- B14 #i5 圖1 說明｜needs-source → fix｜DarwinX 與 TerminalWorld 沒介紹：引圖的句子改成「DarwinX 演化的也是 harness，model 固定不動；題目是要在 terminal 裡完成的任務，另外 41 題演化時完全不看」。Training 的題數沒核對，不寫。
- B15 #i5 ¶4｜fix｜「上一章的兩個系統」寫出名字；AHE 在原本那批題上的進步補上。第二輪再修，見下。
- B16 #i5 ¶6｜fix｜「省的是工程師的時間」前面沒有量過，改成圖撐得住的說法（改到接近人寫的那一版，還沒有超過），加上「每個設定只跑一次」的保留語。
- B17 #i5 表1 DGM｜needs-source → fix｜「分段跑 10 到 200 題」改成「先跑 10 題，過關的再加跑，最多到 200 題」（DGM §4.2）。
- B18 #i6 表1 列4｜fix｜三格併成一格。第二輪再修，見下。
- B19 #i6 ¶14｜fix｜hook 的 script 為什麼不動：它是 harness 的 code，不在這一步的範圍。「要保證」改成「權限規則由 harness 執行，不經過 model」，後面本來就接著寫 shell 擋不住。
- B20 #i7 ¶6｜needs-source → fix｜「封存的題」改 held-out；回原文補結果。第二輪再修，見下。
- NIT #i5 ¶9｜fix｜「是同一件事」改「是同一類行為」。
- NIT #i5 ¶12、可刪｜刪「留 archive 的 DGM 花得最多…」（表上看得到，而且 Meta-Harness 也留全部的 candidate）。
- 可刪｜「圖上的三個詞：」、兩個設問句（第 4 章 ¶2、¶4）刪；「本文的讀法是兩樣各做一件事。」縮成「本文的讀法：」。
- 最難讀 1 #i5 ¶8（DGM 的 detector）｜fix｜拆成兩段：先講毛病與為什麼要 detector，再講記號與判定。第二輪再補一句分數怎麼算。
- 最難讀 3 #i6 表2 與 ¶10｜fix（刪）｜正文只用 recall，precision 那一欄刪掉；「亂猜的話」獨立成一欄。

## 第二輪（修完沒有再審）

- B1 #i1 圖2（兩輪都上榜）｜fix｜圖的標題與 aria-label 拿掉「留得越久」；正文補二、三層差在哪：文字只改變 model 讀到什麼，code 直接改變每個任務怎麼跑。
- B2 #i3 ¶11｜fix｜誰刪：由程式算相似度，不請 LLM 重寫（ACE 原文是用 embedding 去重；embedding 這個詞不進正文）。
- B3 #i5 ¶2（最難讀 1）｜fix｜拆成兩段（search set 與 overfitting；held-out 與 DarwinX）；training set 補半句。
- B4 #i5 ¶4｜fix｜算出 0.4 個百分點；69.7% → 77.0% 搬到第 4 章，這裡只寫「多了約 7 個百分點」並連回去；Meta-Harness 的「搜尋」改「演化」；「同一個 benchmark」改「同一批題」。
- B5 #i6 表1 列4（兩輪都上榜）｜fix｜第四層從表裡拿掉，表後一句：「不在表裡：要給人用的系統不做，留給研究」。
- B6 #i7 ¶6（兩輪都上榜，最難讀 2）｜fix｜補「演化的也是 harness」、範圍是跨 benchmark、結論句（沒有出現 DarwinX 那種落差）；「算數的進步」改掉。
- NIT #i6 ¶10｜fix｜「只比亂猜好一點」改成算出來的倍數（五倍、兩倍）；刪「其他八題事先看不出來」。
- 最難讀 3 #i5 ¶9｜fix｜補「一共 3 題，每題最高 2 分」（DGM 附錄 H）。
- 可刪 #i4 ¶3｜不刪，理由同第一輪 B12。

## 照原文補或改的事實

見 `guide/sources/l08d.md` 最後一節（2026-12-25）。沒有發現頁面原本寫錯的數字。

## 沒做

- 閱讀時間：check_article 算出 read 25、deep 2、full 30；頁首是 25、1、25。照這次的範圍不改，回報。
