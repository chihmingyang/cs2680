# 可讀性審查：l03b.html #i2（第二輪）　2026-12-25　審了 1 章 30 個單位（15 個定位）
BLOCK 3　NIT 3

BLOCK [#i2 ¶5]
  我讀到的：回答寫短動到的只有 output，佔帳單小，所以省錢先壓 input；帳單圖的 cache read 單價是照多數 model 的定價畫的，換成 cache read 更便宜的 Fable 5.2，output 佔比升到 22%，但照 JetBrains 的 8.5% 算，總花費仍只少不到 2%。
  靠：我自己的判斷（把「不經過 cache 時 input 的價錢」對到圖上 cache write 的單價 10）
  R15 「不經過 cache 時 input 價錢」是一個新名字。帳單那張圖只有三個單價：cache read 1、cache write 10、output 50，沒有一列叫「不經過 cache 的 input」。我是看到「十分之一」才猜它就是 cache write 的 10；可是 cache write 照前情的定義是「第一次寫進 cache」，字面上並不是「不經過 cache」。這兩個是不是同一個價錢，要我自己判斷。
  R11 「output 佔花費從 8% 升到 22%」要回帳單圖拿 100、10、10 自己算：cache read 100 變 25，加上 cache write 10、output 10，合計 45，10 ÷ 45 才是 22%。這一句只寫了 cache read 縮成四分之一、output 沒變；cache write 變不變、新的合計是多少都沒寫。

BLOCK [#i2 表2 列2 ‹怎麼壓›]（連同它引用的 [#i2 code1 內容]、[#i2 圖2 內容]）
  我讀到的：input 由 Go 程式壓，先分內容類型交給 16 種 compressor 之一；v5.0 起再加一個決策樹做的行選擇器 trim-2，tool 結果進來時依你的問題挑要留的行，只挑不改寫，挑的結果記下來，之後每一圈送同一份。
  靠：只靠主張，例子對不上
  R16 這一格和 ¶11 的主張是「規則式的程式依類型留下某些行」「只挑不改寫」。本章唯一的壓縮例子（章首 code1）壓完的那一行是「3 tests fail: ETIMEDOUT at client.ts:88」，原文裡沒有這一行：原文是「connect ETIMEDOUT 10.0.3.8:443」「at client.ts:88」「3 failed, 214 passed」三行。它是把三行併起來改寫成一句，我指不出是哪一種 compressor 或 trim-2 做得出這個結果。主張是「挑行」，例子是「改寫」。
  （¶12 本身通過，見最後一段。）

BLOCK [#i2 收合 x1 表1 列1 ‹本文對照›]
  我讀到的：JetBrains 用 Claude Code 加 Sonnet 5 跑 86 個任務，強制開 Caveman 和不開時「分數」統計上分不出差別；Sonnet 5 是強 model，所以這只證明強 model 寫短不掉分，弱 model 的證據只有左欄那篇論文。
  靠：這個單位加前文，但「分數」是我猜的
  R12 「分數和不開時分不出差別（p = 0.82）」的「分數」還是沒有標籤：是任務通過的比例、測試通過數、還是人或 model 打的品質分，這裡和前文都沒寫。這一列要回答的是「品質會不會掉」，品質用什麼量是這一格的結論所靠的東西。

NIT [#i2 ¶1]
  我讀到的：前一章改 agent 做事的順序，這一章改 token 的進出；Caveman 是省 token 的 plugin，除了 skill、hook、MCP 還多一支站在 harness 和 model provider 中間的本機 proxy；它要解決的是長 log 進了 context 之後每一圈都重付一次，例子是 npm test 的 786 行輸出經過 proxy 後 model 只讀到一行標記加一行結果。
  靠：這個單位加前文
  R14 直接跳進這章的人看得出這章在講省 token；但 skill、hook、MCP 三個詞沒有標「第 1 章」，只有一句「前一章改的是……」。
  R7 冒號前一句講的是問題（長 log 每一圈重付），冒號後的 code 展示的是 proxy 壓過之後的樣子；proxy 會把 tool 輸出壓短這件事，正文到這裡還沒說，要靠 code 的說明那一行補。

NIT [#i2 圖2 內容]（與 [#i2 圖2 說明]）
  我讀到的：上半是流程，agent 把含 786 行 tool 輸出的 request 送到本機 proxy，proxy 壓短後送給 provider，回答因為 skill 在 request 裡而比較短；下半比誰改得到 request 的哪一段：proxy 整份都改得到，hook 只能用 updatedToolOutput 這個輸出欄位換掉剛進來的那一筆 tool 結果，MCP 是 Caveman 的壓縮 tool，要 model 呼叫才跑，那時原文已經在 context 裡了。
  靠：這個單位加前文
  R8 圖裡寫「壓成 1 行」，章首的 code 寫「model 只讀到這兩行」（一行標記、一行結果），同一個例子行數對不上。
  R8 圖說寫「要 model 呼叫才壓」，圖裡寫「要 agent 呼叫才跑」，同一格兩個主詞。

NIT [#i2 收合 x1 ¶3]（與 [#i2 收合 x1 圖1 內容]）
  我讀到的：十題的 output token 總數，不加要求是 6,983，只加一句 Answer concisely. 少 37.9%，再加 caveman 的 skill 少 41.0%，改用 ultracave 少 61.4%；所以省下的大半來自那一句。圖上的 41% 和早期 README 的 65% 是不同版本、不同算法（逐題平均對十題總數），不能直接比；到 agent 任務只少 8.5%，因為 agent 的輸出大多是 Caveman 原樣保留的 code、diff、tool call。
  靠：這個單位加前文
  R11 「再加 caveman 的 skill 只多省一點」沒有寫出多省多少，要自己拿圖上的 37.9% 和 41.0% 相減（或 4,334 對 4,119）。正文 ¶9 寫的「再短 3%」是十題的中位數，和這張圖用總數算出來的差距不是同一個算法，兩處我來回對了一次。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i2 ¶5] 後半一段裡有十分之一、四十分之一、四分之一、8%、22%、2% 六個比例，其中 22% 要回圖上自己重算合計，「不經過 cache 時 input 價錢」又要自己對到圖上的某一列。
2. [#i2 表2 列2 ‹怎麼壓›] 與 [#i2 ¶12] 一格裡有 16 種 compressor、trim-2、決策樹、「依你的問題挑」「記下來送同一份」五件事；¶12 的因果鏈（harness 重送原文 → 每圈重壓 → 壓得不一樣 cache 就失效 → 要壓成同一串 bytes）現在接得上，但要和這一格的「挑的結果記下來」合起來才完整，而且章首的例子看起來不是「挑行」。
3. [#i2 ¶7] 現在推得出來了（token 的比例以全部 input 為分母、大半是便宜的 cache read；被壓掉的是貴十倍的 cache write；那批任務花費四分之三是 cache write），但一段裡仍要同時記住「token 少的比例」「花費少的比例」兩個分母和兩份帳單（這批任務的四分之三對上面帳單的 8%）。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i2 圖2 說明]「MCP 那一列指 Caveman 的壓縮 tool，要 model 呼叫才壓。」：圖裡 MCP 那一格已經寫「要 agent 呼叫才跑，那時原文已經進了 context」，刪掉後只少「是 Caveman 的壓縮 tool」這半句。
- [#i2 ¶7]「你能省幾成，要用自己的任務量。」：¶6 開頭已經說 30.4%「不能直接當成你會省的數字」「任務不同，省的比例就差很多」，刪掉後我知道的一樣多。

## 第二輪通過的定位

1. [#i2 ¶1]／[#i2 code1 說明、內容]：通過（另有 NIT，見上）。Caveman 多一支夾在 harness 和 provider 中間的本機 proxy，要解決長 log 進 context 後每一圈重付；例子裡 npm test 的 786 行變成 model 讀到的兩行，第一行是 proxy 留的標記，寫著取回原文用的 handle。
2. [#i2 圖2 說明]／[#i2 圖2 內容]：通過（另有 NIT，見上）。只有 proxy 看得到、改得到整份 request；hook 只能用 updatedToolOutput 這個欄位換掉剛進來的那一筆；MCP 那一格說的是 Caveman 的壓縮 tool 要 model 呼叫才跑，那時原文已經進 context，擋不住它。
3. [#i2 ¶5]：沒過，BLOCK（見上）。
4. [#i2 ¶7]：通過。第二次測試 token 只少 16.3%、花費卻少 42.9%，因為 token 的比例是對全部 input 算的，裡面大半是便宜的 cache read，而 proxy 壓掉的 tool 輸出是第一次進 context、單價十倍以上的 cache write；那批任務花費有四分之三是 cache write，所以錢少得多。上面那份帳單 cache write 只佔 8%，同樣的壓法省不到四成。
5. [#i2 ¶10]：通過。把 Claude Code 的 API 位址指到本機，request 都先經過 proxy；proxy 主要壓 tool 結果，原文存本機，壓過的那筆開頭留一行標記和 handle（對得上章首例子的第一行），model 要原文時拿 handle 呼叫 MCP tool caveman_retrieve；自己寫 harness 就在 harness 裡做，也就是 admission。
6. [#i2 表2 列2 ‹怎麼壓›]：沒過，BLOCK（例子對不上，見上）。[#i2 ¶12]：通過。Input 不用 model 壓，因為每個 request 都過 proxy：用 model 就每圈多一次 model call；而且 harness 每圈重送的是沒壓過的原文，舊 tool 結果每圈都要重壓，壓出來若不一樣，request 開頭就變、prefix cache 失效，所以同一段要永遠壓成同一串 bytes。和 trim-2 不再衝突：表格寫了它挑的結果會記下來、之後送同一份。記憶檔只壓一次、可以先檢查，才用 model。
7. [#i2 註 n-caveman 表1 列2、列5、列6 ‹留下什麼›]：通過。程式碼留 import、簽名、型別，函式本體只留和你的問題有關的；搜尋結果留和你的問題有關的幾筆和診斷訊息；HTML／文字留標題和相關段落。列 6 的「相關」這一格自己沒寫對什麼相關，我是靠列 2、列 5 的「和你的問題有關」讀成同一個標準；「程式怎麼判斷有關」靠正文表 2 的 trim-2。
8. [#i2 ¶15]：通過。例子出自 mattpocock/skills 的 README，兩種寫法都是 agent 回報同一個問題：沒有 glossary 時要用一長句描述，定名為 materialization cascade 後一個詞就夠。Proxy 壓 tool 結果、每圈都省；glossary 省的是 model 自己寫的字。作者說命名一致也讓 agent 好找檔案，但這些是經驗、沒有量測；GLOSSARY.md 自己也要進 context，淨省多少沒有數字。
9. [#i2 圖5 說明]：通過。三個 plugin 由左到右用到的機制越多、能保證的事越多，代價是越綁在一個 harness 上，因為 hook 的設定和 proxy 的接法每個 harness 不同，換一個就要重接。
10. [#i2 收合 x1 表1 列1 ‹本文對照›]：沒過，BLOCK（「分數」仍無標籤，見上）。
11. [#i2 收合 x1 表1 列2 ‹根據›]／‹本文對照›：通過。同一篇論文裡 GPT-3.5 的數學題正確率下降 27.69%，論文沒說是百分點還是相對比例，GPT-4 沒有顯著下降。當年 model 的推理寫在回答裡，壓回答就壓到推理；現在可以開 thinking，也就是回答前另寫一段推理（也算 output token），推理在那一段做，而 Caveman 的 skill 不壓那一段。
12. [#i2 收合 x1 表1 列4 ‹本文對照›]：通過。Guzik 自己另有一組只加一句 Be concise 的對照，6 行版和完整 skill 都只比那一組再少 9–21%；Caveman 自己的測試結論一樣，省下的大半來自那一句，數字在下面的圖。
13. [#i2 收合 x1 圖1 說明]／[#i2 收合 x1 圖1 內容]／[#i2 收合 x1 ¶3]：通過（另有 NIT，見上）。數字登在 v5.1.0 的 README，但測的是 v3.1.0 的 skill 規則、之後沒重跑；四條橫條是十題 output token 的總數。41% 和 65% 差在版本不同、算法不同（逐題平均對總數），不能直接比。
14. [#i2 收合 x1 ¶4]：通過。LemonCrow 是另一個省 token 的 plugin，它測 20 題純文字的工程問答，加 Caveman 的 skill 後 output 少四成多，總花費卻多 0.06%；它的解釋是 skill 不壓 input，skill 本文自己還多佔一筆 input；Caveman 的 repo 也轉載了這個結果。
15. [#i2 收合 x1 ¶6]／[#i2 收合 x1 表2] 各格／[#i2 收合 x1 ¶7]：通過。評論結尾的想法是把給 model 讀的東西（skill、輸入）寫成只剩關鍵名詞和動詞，理由是 model 猜得回文法；這個做法本文沒找到量測，但 Adobe Research 的 CAVEWOMAN 測了相近的兩個方向。表的第一列：用程式把題目刪成電報體，input 少了、model 卻答得更長，總花費變 1.15 倍，壓越狠正確率掉越多。第二列：只要求 model 把回答寫短，總花費多半降到原本的四到七成。¶7：這和本章「agent 上壓 output 只省 0.7%」不衝突，因為論文是一問一答、沒有每圈重送的對話歷史，output 佔花費高得多。（第二列的結果只寫花費、沒寫正確率，和第一列不對稱，但不影響讀懂。）
