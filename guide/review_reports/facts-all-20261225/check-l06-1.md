# l06-1 查證結果：不是 OK 的（#top、#tldr、#i1、#i2、#i3）

〈Failure as a Process〉在 2026-12-07 出了 v2，全部重標，標題改成 Failure is a Process。頁面的連結打開就是 v2，所以這裡一律對 v2 判定（最後有逐項對照表）。頁面、連結文字、題庫裡的篇名也要跟著改。題庫行號都是 docs/l06.html 現在的行號。

## 錯｜#i2 code4 內容、#i2 ¶9（Stop hook 會被「No such file」放行）
頁面寫：`if ! pytest -q >&2; then … exit 2 # exit 2：不准結束，繼續工作`；¶9「所以它保證的是，agent 第一次說做完的時候，測試真的跑過，沒過的訊息也送到了 model 手上」
來源說：Stop hook 有一條自己的規則：stdout 是空的、stderr 裡又有「No such file」或「can't open」時，Claude Code 會當成 script 不見了，這個 exit 2 不擋。　https://code.claude.com/docs/en/hooks.md 〈Exit code output〉
為什麼不是我看錯：這支 script 把 pytest 的輸出全部導到 stderr，stdout 一個字都沒有，兩個條件只差 stderr 的內容。測試因為 FileNotFoundError 失敗時，pytest 印的就是「No such file or directory」。這是文件的規則，我沒有在真的 Claude Code 裡跑過一次。
讀者會弄錯什麼：以為測試沒過就一定擋得下來。少一個 fixture 檔、路徑寫錯這類很常見的失敗，agent 會直接結束，讀者以為測試過了。
建議改成：在 `if ! pytest -q >&2; then` 下面加一行 `echo "tests failed"   # stdout 要有字：全空時，stderr 只要出現 No such file，就會被當成 script 不見而放行`。同一份文件寫明 stdout 是純文字時 exit 2 照擋，理由取 stderr，所以其他行不用動。
把握：高

## 錯｜#i2 code5 內容（路徑有空格時 hook 跑不起來）
頁面寫：`"command": "${CLAUDE_PROJECT_DIR}/.claude/hooks/require-tests.sh"`
來源說：沒有 `args` 的寫法會交給 shell 執行，placeholder 要用雙引號包起來；官方建議有路徑 placeholder 就設 `args`，它自己的例子都帶 `"args": []`。　https://code.claude.com/docs/en/hooks.md 〈Exec form and shell form〉〈Reference scripts by path〉
為什麼不是我看錯：在本機用 `sh -c` 跑同樣寫法的路徑，專案路徑有空格時是 exit 127「No such file or directory」，加了雙引號就正常。127 不是 2，所以 Claude Code 不擋。
讀者會弄錯什麼：專案放在有空格的資料夾（例如 `Modern AI system`）時，hook 每次都沒跑，agent 照樣結束，讀者以為測試有人在看。
建議改成：`"hooks": [{ "type": "command", "command": "${CLAUDE_PROJECT_DIR}/.claude/hooks/require-tests.sh", "args": [] }]`（script 要先 `chmod +x`）
把握：高

## 錯｜#i3 表2 列4 ‹在 Claude Code 裡（2026-11 的官方文件）›（題庫：1958、1967、4116、4178、4835）
頁面寫：自己寫一支 PostToolUse hook（每次 tool 跑完都會執行的 script……）
來源說：PostToolUse 只在 tool 成功之後執行；失敗走另一個事件 PostToolUseFailure，官方的例子就是一個 exit code 1 的 `npm test`。　https://code.claude.com/docs/en/hooks.md 〈PostToolUse〉〈PostToolUseFailure〉
為什麼不是我看錯：文件只列一個例外（公司統一下發的 managed settings 裡的 hook，部分失敗的呼叫後也會跑），專案層級的 hook 不在內。
讀者會弄錯什麼：這個上限要抓的正是「測試一直紅」，而測試紅的那幾步 hook 都沒執行，不會記成「沒有」，agent 空轉也停不下來。
建議改成：自己寫一支 hook，同時登記到 PostToolUse（tool 成功後執行）和 PostToolUseFailure（tool 失敗後執行，測試沒過就走這裡）（Extending Claude Code〈hook〉）。
把握：高

## 過期｜#i2 圖5 說明、#i2 圖5 內容（含圖上的字與標題）、#i2 ¶7、#i3 ¶21（題庫：1454、1504、1915、2009、3102–3118、3995–4011、4805）
頁面寫：到約第 12 步已經救不回來，叫 lock-in……第一個症狀出現時，多半已經救不回來；#i3 ¶21「只有 18% 在錯誤已經救不回來之後很快停下」
來源說：v2 把第 12 步改叫 abandonment：agent 從這一步起不再試著修那個錯，講的是 agent 的行為，不是任務的狀態。作者重放了 434 條失敗的 run，84.6% 在 abandonment 之後（往後看 5 步）任務仍然解得出來。18% 也改成從 abandonment 算起。第 16 步只算有出現症狀的 run，另外 28.0% 的失敗 run 從頭到尾沒有症狀。　https://arxiv.org/html/2607.09510 〈II〉〈III-C〉〈IV-A〉〈IV-C〉
為什麼不是我看錯：數字 7、12、16、27、18% 都沒變，變的是第 12 步的意思。v1 自己也註明「救不回來」只是沒看到 agent 修好，不代表修不好；v2 直接拿掉這個詞。
讀者會弄錯什麼：以為看到症狀才查就來不及了，直接放棄整個 run；其實多半還解得出來，缺的是有人在 agent 不回頭的時候把它叫回來。也會以為每個失敗遲早會露出症狀。
建議改成：
- ¶7：「從出錯到看得出症狀，中間隔了好幾步，等看到症狀，agent 多半已經不再回頭修那個錯（下圖）；還有 28% 的失敗 run 從頭到尾沒有症狀。任務本身多半還解得出來（論文重放 434 條失敗的 run，約 85% 是這樣），所以要靠外面的檢查把它叫回來，而且越早越好。」
- 圖5：標題「第一個症狀出現時，agent 多半已經不再修那個錯」；`lock-in` 改 `abandonment`；「再也救不回來」改「不再修那個錯」；三段的字「還救得回來／救不回來／看得到了，但已經太遲」改「還在試著修／不再修，往下疊／看得到了，但多半不回頭」。aria-label 同步。圖說加「第 16 步只算有出現症狀的 run」。
- #i3 ¶21：「失敗的 run 裡只有 18% 在 agent 不再修那個錯之後很快停下，其他的繼續做下去」。
- 題庫 3102 那一題整題靠 lock-in 的定義，要重出，不能只換字。
把握：高

## 過期｜#i3 ¶22（題庫：1923、2009、4024–4025、4037）
頁面寫：修好的中位數 5 步，沒修好的中位數 12 步……拖到十幾步，已經是沒修好那一組的典型長度，這時就該停
來源說：v2 改成兩個不同的量。成功的 run：離開正路最久的那一次，中位數 5 步走回來，91% 在 20 步內。失敗而且至少試過修一次的 run：放棄之後又走了中位數 13 步。　https://arxiv.org/html/2607.09510 〈IV-C〉Finding 3.4
為什麼不是我看錯：v2 的正文沒有「5 對 12」這一組比較；13 步是從放棄算起，不是從出錯算起，不能和 5 步直接比，所以不是把 12 改成 13 就好。
讀者會弄錯什麼：把上限設在十步出頭，會砍掉一部分本來修得好的 run（成功的修復要到 20 步才涵蓋九成）。
建議改成：「同一篇量了成功的 run 離開正路最久的一次要幾步才走回來：中位數 5 步，91% 在 20 步內。所以從出錯算起，過了 5 步還沒修好，就比典型的慢；過了 20 步，成功的 run 很少拖這麼久，這時就該停（本文的判斷）。」題庫 4024 的「15 步」要跟著改成超過 20 步，否則答案不成立。
把握：高

## 過期｜#i2 ¶8（第 2 步 cd 的案例；題庫：1479、3182–3198、4801–4805）
頁面寫：它的案例裡，agent 第 2 步 cd 進一個不存在的目錄……到第 23 步才看到 not a git repository
來源說：這個案例只在 v1；v2 的案例換成一個重畫圖片的任務（第 7 步猜錯圖的結構，第 25 步才第一次對不上），錯的前提另外舉了一個例子。　https://arxiv.org/html/2607.09510v1 〈III-A〉；https://arxiv.org/html/2607.09510 〈IV-A〉與 Fig. 6
為什麼不是我看錯：在 v2 全文找「not a git」「step 23」都沒有。30.7% 沒變。v1 只說 cd 靜默失敗，沒有說那個目錄不存在，「不存在的目錄」是頁面加的。
讀者會弄錯什麼：照連結去查，找不到這個案例；它也是作者後來拿掉的例子。
建議改成（擇一）：改動最小是這一句的連結指到 https://arxiv.org/abs/2607.09510v1 ，寫明「第一版的案例」，並把「cd 進一個不存在的目錄」改成「cd 沒有成功」。或換成 v2 錯的前提的例子：shell 回 `sudo: not found`，意思只是沒有 sudo 這個指令，agent 卻當成自己沒有權限，於是把設定寫到別的目錄，到第 11 步才發現自己一直是 root。題庫 4801 是題幹給的情境，不提論文的話可以留，解說裡的「早就救不回來」要改。
把握：高

## 過頭｜#i1 ¶3（harness 改變不了多少；題庫：1058、2308、2312、2320）
頁面寫：harness 只負責執行 model 選的動作，選得對不對，它改變不了多少
來源說：同一篇論文比了 7 個 model 配 3 種 harness（論文叫 scaffold）：只換 harness，GPT-5 從 34% 到 45%，Gemini 2.5 Pro 從 19% 到 40%，作者說結果由兩者一起決定。　https://arxiv.org/html/2607.09510 〈IV-D〉Table VI
為什麼不是我看錯：論文量的是整個任務，不是單步，所以不直接推翻「第一次就做對」這句。但同頁也不是這樣講的：圖4 把「規格、tool 輸出」列成讓每步更準的做法，第 4 章說 harness 決定什麼進 context。
讀者會弄錯什麼：以為改 context、改 tool 輸出沒什麼用，只能等更強的 model。
建議改成：「包在 model 外面的那層程式（叫 harness）把 context 和 tool 的輸出整理好，可以讓它準一點，但動作還是 model 選的，離 99.79% 還很遠」
把握：中

## 過頭｜#i1 ¶9（11.2% 那一組拿到什麼；題庫：1115、1166、2490、2502）
頁面寫：從之前失敗的 run 留下的環境接手，只剩 11.2%
來源說：接手的 agent 拿到的是失敗的 run 留下的環境「和動作紀錄」，兩樣都有；失敗的 run 是一個較弱的 model（gpt-4o-mini）跑出來的。　Letta Recovery-Bench 部落格〈Building Recovery-Bench〉，鏡像 https://letta-home-site.pages.dev/blog/recovery-bench/ （原網址 403）
為什麼不是我看錯：原文另外拆成三種設定來比，只給環境的那一種表現比較好，所以 11.2% 不能只算在環境頭上。原文沒有逐項寫 11.2% 是三種裡的哪一種，這是照它對 benchmark 做法的描述判的。
讀者會弄錯什麼：以為光是檔案沒退乾淨，成功率就掉一半多。其中一部分是錯的紀錄留在 context 裡造成的，這正是 #i3 ¶13 要講的。
建議改成：「接手之前失敗的 run，拿到它留下的環境和動作紀錄，只剩 11.2%，不到一半（失敗過的任務可能本來就比較難，差距不一定全是這兩樣造成的）」
把握：中

## 過頭｜#i1 ¶11（不會高估；¶12「每一步仍然可以乘起來」是同一個前提）
頁面寫：所以算出來會比實際的成功率低一點，不會高估
來源說：重算：用同一個 p 連乘，要前後每一步的 p 都一樣才成立。後段的 p 只要低一點就會高估，例如前 25 步 99%、後 25 步 97%，實際全對 36%，拿前段量到的 99% 去算是 61%。
為什麼不是我看錯：頁面的理由只處理「留下的錯偶爾會被修好」這一個方向。同頁〈查閱〉的 model 那張表就有「長任務退化：Context 太長……」，後段的 p 會變低是本頁自己承認的現象。
讀者會弄錯什麼：拿短任務量到的 p 去推 50 步，把算出來的數字當成保守估計。
建議改成：「所以只要每一步的 p 差不多，算出來會比實際的成功率低一點。拿短任務量到的 p 去推長任務就不一定：context 越長，後段可能越不準（〈查閱〉的長任務退化）」
把握：中

## 過頭｜#i2 表1 列1 ‹為什麼抓不到›、#i2 收合 x5 ¶22（題庫：1320、1422、2925、2929、2941）
頁面寫：Failure as a Process 量到 26% 的失敗 run 宣稱自己成功
來源說：26% 是 fabricated success：拿假的證據宣稱有結果或做完了，不是所有宣稱成功的 run。　https://arxiv.org/html/2607.09510 〈IV-C〉Finding 3.6
為什麼不是我看錯：論文另外有一道標註專門標「編造結果」。只是說錯、沒有編證據的，照這個定義不在裡面，所以宣稱成功的總比例至少是 26%。
讀者會弄錯什麼：以為失敗的 run 有七成多會老實說沒做完。另外，既然證據會編，貼在回覆裡的測試輸出（#i2 code2 的「把指令和輸出貼給我」）也可能是編的，要看 trajectory 裡 tool 的回傳，或自己重跑。
建議改成：表1「量到 26% 的失敗 run 拿編造的證據宣稱自己成功」；x5 ¶22 同一句照改。表1 ‹換成› 可以寫成「要 tool 的輸出當證據（看 tool 的回傳，不是 model 貼的字）」。
把握：高

## 過頭｜#i2 表1 列2 ‹換成›（題庫：1337、2888、4819）
頁面寫：另開一個 agent 當 reviewer，不給它寫的人的 context，只給 diff……它讀不到作者的理由，理由就說服不了它
來源說：兩件事。一、頁面引的同一篇 Anthropic 文章說，分開之後寬鬆不會自動消失，評的還是 LLM，要另外把它調得多疑。二、Claude Code 的官方做法是 reviewer 拿 diff 對照規格（SPEC.md）逐條檢查。　https://anthropic.com/engineering/harness-design-long-running-apps ；https://code.claude.com/docs/en/best-practices.md
為什麼不是我看錯：「不給作者的 context」是對的，問題在「只」：reviewer 沒有任務要求，看不出少做了哪一項。
讀者會弄錯什麼：照做只貼 diff，漏做的需求不會被抓到；也以為換一個 agent 就夠嚴。
建議改成：「另開一個 agent 當 reviewer，不給它寫的人的 context，只給 diff 和任務的要求，並交代它逐條找沒做到的（分開之後，它還是偏寬鬆）」
把握：高

## 過頭｜#i2 ¶9（model 繞不過去；題庫：1529、3304、3308）
頁面寫：不經過 model 的判斷，所以 model 繞不過去
來源說：hook 寫在專案的設定檔裡，刪掉那一筆就沒了，而且改了設定檔通常立刻生效。Agent 改 `.claude` 底下的檔案時，default 和 acceptEdits 會問人，bypassPermissions 直接放行。　https://code.claude.com/docs/en/hooks.md 〈Disable or remove hooks〉；https://code.claude.com/docs/en/permission-modes.md 〈Protected paths〉
為什麼不是我看錯：執行 hook 的確不經過 model，但 hook 的檔案放在 agent 碰得到的地方。同一章才說過 agent 會改測試讓它變綠。
讀者會弄錯什麼：整晚無人看管、用 bypassPermissions 跑的時候，把這支 hook 當成擋得住 agent 的保證。
建議改成：「不經過 model 的判斷，所以 model 不能跳過它（bypassPermissions 下 agent 改得動 .claude 裡的 hook，要另外擋）」
把握：中

## 過頭｜#i3 ¶13（留一句的建議，漏了一個反方向的量測；題庫 1708、3544–3560 只問哪種最差，答案仍對）
頁面寫：帶著完整歷史的表現最差……只留一句「這條路試過，為什麼失敗」……（這一句是本文的判斷，Recovery-Bench 沒有量過只留一句的做法）
來源說：三種的順序都有寫：只給環境的最好，加一段動作摘要變差，完整歷史最差。　Letta Recovery-Bench 部落格〈What's in a Recovery State?〉，鏡像 https://letta-home-site.pages.dev/blog/recovery-bench/
為什麼不是我看錯：來源紀錄寫「另外兩種接手方式誰比較好沒有查到」，現在查到了。頁面只講了完整歷史最差，讀者看不出最接近「留一句」的那一組（摘要）也輸給什麼都不帶。
讀者會弄錯什麼：以為帶摘要是量過比較好的折衷，於是退回時附上一段動作摘要。
建議改成：「只給環境的表現最好，加一段動作摘要變差，帶完整歷史最差」；最後的括號改「（這一句是本文的判斷：Recovery-Bench 沒有量過只留一句，但摘要也比什麼都不帶差，所以越短越好）」
把握：高

## 過頭｜#i3 ¶17（Anthropic 的 harness 做了什麼）
頁面寫：貴的驗證放在段尾，便宜的檢查照樣每步跑。
來源說：文章沒有寫每一步跑便宜的檢查。它寫的另一次驗證在段首：做新 feature 之前先跑一次基本的端對端測試，確認上一個 session 沒留下壞掉的狀態。　https://anthropic.com/engineering/effective-harnesses-for-long-running-agents 〈Getting up to speed〉
為什麼不是我看錯：這一句接在「它的一段就是一個 session」後面，讀起來是在講 Anthropic 的做法。
讀者會弄錯什麼：照著搭的時候少了開工前那一次測試，在壞掉的版本上接著做；引用時也會寫錯出處。
建議改成：「貴的驗證放在段尾，開工前也先跑一次基本的端對端測試，確認上一個 session 沒留下壞掉的東西。便宜的檢查照樣可以每步跑（本文的建議）。」
把握：中

## 過頭｜#i3 表2 列3 ‹在 Claude Code 裡（2026-11 的官方文件）›（題庫：1958、4104、4107、4112、4116）
頁面寫：CLI 沒有對應的 flag，用系統的 timeout 指令
來源說：CLI 沒有這個 flag 是對的。但在本機（macOS 26.0.1）找不到 `timeout` 這個指令；它是 GNU coreutils 的。　https://code.claude.com/docs/en/cli-reference.md ；本機 `which timeout`
為什麼不是我看錯：Linux 上成立；頁面沒有限定系統。
讀者會弄錯什麼：在 Mac 上照做會得到 command not found，指令根本沒跑。
建議改成：CLI 沒有對應的 flag，用系統的 timeout 指令（macOS 沒有內建，要先裝 coreutils）
把握：高

## Failure as a Process 逐項對 v2（2026-12-07）
- 1,794 條、Terminal-Bench、UCL 與南京大學：沒變，對（610 成功、1,184 失敗）。
- 71%／29%：沒變，對。
- 第 7 步、第 27 步：沒變，對，都是中位數。
- 第 12 步：數字沒變，意思變了（不再修，不是救不回來）。
- 第 16 步：數字沒變，只算有出現症狀的 run；同一條 run 裡比，症狀在出錯後中位數 4 步出現，不是 16 減 7 的 9 步。頁面沒寫 9 步，不用改。
- 18%：數字沒變，起點改成 abandonment。
- 26%：沒變，指編造證據的那一種。
- 30.7%：沒變，對，是最常見的單一起因。
- 5 步對 12 步：v2 換了量法，見 #i3 ¶22。
- 第 2 步 cd 的案例：v2 沒有。

## 重開過的來源
- https://arxiv.org/abs/2607.09510 ：2026-12-07 出 v2，標題改成 Failure is a Process: The Anatomy of CLI Coding Agent Trajectories
- https://arxiv.org/html/2607.09510 ：v2 全文，逐項結果見上一節；另有 Table VI 三種 scaffold 的通過率
- https://arxiv.org/html/2607.09510v1 ：v1 全文。lock-in 的原定義、第 2 步 cd 的案例；HTML 裡找不到「5 對 12」那一句
- https://snorkel.ai/blog/coding-agents-dont-need-to-be-perfect-they-need-to-recover/ ：2.09／2.71、95.0%／73.5%、1,805 runs、99 tasks，對
- https://letta-home-site.pages.dev/blog/recovery-bench/ ：letta.com 仍是 403，這是搜尋找到的同文鏡像。26.3%／11.2%；三種設定的順序查到了
- https://arxiv.org/html/2602.16666v3 ：15 個 model；可靠性只有小幅進步；校準有進步，分辨哪次會錯在 GAIA 沒進步
- https://arxiv.org/html/2510.20270 ：76%、54%、50%、54%→9%，四種作弊手法，read-only 的限制，對
- https://anthropic.com/engineering/harness-design-long-running-apps ：替自己打分偏高；分開之後仍偏寬鬆；Sonnet 4.5 提早收尾、Opus 4.5 之後拿掉 reset
- https://anthropic.com/engineering/effective-harnesses-for-long-running-agents ：一次一個 feature、清單先標 failing、開工前先跑端對端
- https://code.claude.com/docs/en/hooks.md ：Stop hook 的 No such file 規則、exec form 與 shell form、PostToolUse 只在成功後執行
- https://code.claude.com/docs/en/hooks-guide.md ：stop_hook_active 的寫法和頁面一致；連續擋 8 次、中間沒有 tool call 會被放行
- https://code.claude.com/docs/en/permission-modes.md ：.claude 是 protected path，bypassPermissions 下可以寫
- https://code.claude.com/docs/en/checkpointing.md ：/rewind 的範圍和頁面的表一致
- https://code.claude.com/docs/en/cli-reference.md ：--max-turns、--max-budget-usd 只在 print mode；沒有時間上限的 flag
- https://code.claude.com/docs/en/agent-sdk/agent-loop.md ：到步數上限回 error_max_turns
- https://code.claude.com/docs/en/sub-agents.md ：maxTurns 到上限，輸出標成 partial
- https://code.claude.com/docs/en/best-practices.md ：reviewer 拿 diff 對照 SPEC.md
- https://www.theregister.com/2025/07/22/replit_saastr_response/ ：刪正式資料庫、無視 code freeze、之後分開 dev／prod，對
