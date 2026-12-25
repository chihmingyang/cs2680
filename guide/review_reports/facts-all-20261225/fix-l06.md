# l06 覆核與改正（2026-12-25）

兩份發現 21 條都自己重開來源看過，全部成立，全部改。

| 定位 | 改／不改 | 改成什麼 | 覆核看了哪裡 |
|---|---|---|---|
| #i2 code4、¶9（Stop hook 遇到 No such file 會放行） | 改 | 照 CANON 第 18 條：pytest 的輸出改走 stdout，stderr 只留自己的一行；讀不到 JSON（沒裝 jq）就 exit 2 | code.claude.com hooks.md；模擬器實跑，見下 |
| #i2 code5（路徑有空格） | 改 | 加 `"args": []`，寫法和 l02b 一樣；圖說補 chmod +x | hooks.md |
| #i2 ¶7、圖5（標題、圖上的字、aria、圖說）、#i3 ¶21（題庫 k6.2、k6.8、k6a、k6b、k12.1、k12c、x2） | 改 | lock-in → abandonment：agent 不再修那個錯，不是救不回來；放棄時約 85% 還救得回來 | arxiv.org/html/2607.09510（v2）§II、§III-C、§IV |
| #i3 ¶22（題庫 k12.2、k12.6、k12d） | 改 | 「修好 5 步、沒修好 12 步」v2 拿掉了，換成成功的 run 走偏拖最久那一次：中位數 5 步、91% 在 20 步內；停的門檻從十幾步改成 20 步（本文的判斷） | 同上，Finding 3.4 |
| #i2 ¶8（cd 的案例；題庫 k6.5） | 改 | 連結改指第一版；「不存在的目錄」拿掉，改成「cd 沒有成功」 | arxiv.org/abs/2607.09510v1 §III-A |
| 篇名（正文、表、圖說、題庫、頁尾出處，全頁） | 改 | Failure as a Process → Failure is a Process | arxiv v2 |
| #i1 ¶3（題庫 k1.7、k1h） | 改 | 「harness 改變不了多少」→「可以讓它準一點，但動作還是 model 選的」 | v2 Table VI |
| #i1 ¶9（題庫 k2.5、k2.6、k2a、k2b） | 改 | 接手的 run 拿到環境和動作紀錄兩樣 | letta-home-site.pages.dev 鏡像 |
| #i1 ¶11 | 改 | 刪「不會高估」，補一個例外 | 重算：前段 99%、後段 97%，實際 36%，用 99% 算是 61% |
| #i2 表1 列1、x5 ¶22（題庫 k5.2、k5.14、k5c、x3） | 改 | 26% 是「拿編造的證據」宣稱成功 | v2 Finding 3.6 |
| #i2 表1 列2（題庫 k5.4、k5a、x3） | 改 | reviewer 從 diff 開始看、對照任務要求；仍偏寬鬆，要交代它從嚴 | anthropic.com harness-design；best-practices.md |
| #i2 ¶9（題庫 k7.2、k7c） | 改 | 「繞不過去」→「跳不過它」；bypassPermissions 的例外只寫在 sources | permission-modes.md |
| #i3 ¶13（題庫 k9.3、k9a） | 改 | 帶的歷史越多越差 | 同上鏡像 |
| #i3 ¶17（題庫 k11.1、k11c） | 改 | 補「下一段開工前先跑基本的測試」；每步跑便宜的檢查標成本文的建議 | anthropic.com effective-harnesses |
| #i3 表2 列3、列4（題庫 k12.7、k12.8、k12g、k12h、x4） | 改 | macOS 要先裝 coreutils；hook 同時登記 PostToolUse 和 PostToolUseFailure | 本機 `which timeout`；hooks.md |
| #i4 ¶5（題庫 k14.7–k14.10、k14c、k14f、k14g、x3） | 改 | epistemic 是資訊查得到卻沒查、沒理會或讀錯，不是 tool、harness、環境給錯；補第三類 9.4% | v2 §II-A、Table IV |
| #i4 註 n-harness ¶2、¶3、¶10（題庫 k14.1） | 改 | 「都不完整」→「很常見的一種是不完整」；要找的是出錯又沒修回來的步驟（標題、圖、code 的短說法沒動） | v2 §II |
| #i4 圖4（圖上的字、aria；題庫 k15.6、k15f） | 改 | sandbox 設定 → dev container | sandboxing.md、devcontainer.md |
| #i5 表4 列4、表5 列2 | 改 | 只有讀取類直接 retry；Python 版本用 .python-version 釘，lockfile 只釘套件 | AWS Builders' Library、RFC 9110；docs.astral.sh/uv |

Hook 實跑：script 從改好的頁面抽出來，用照 hooks.md 規則寫的模擬器跑，**不是在真的 Claude Code 裡**；這台 Mac 沒有 pytest，用 unittest 當替身。專案路徑有空格。擋得下：斷言失敗、失敗訊息含 No such file、沒有 jq、stdin 空白、沒有 pytest；放行：測試過、stop_hook_active 是 true。對照組重現了兩個原本的錯：舊 script 遇到 No such file 放行、少了 args 時 exit 127 放行。

單位比原來長三成以上、沒再砍的：code4、code5（多的是註解和 args）、圖5 圖說、表1 列1、表2 列3、表4 列4、表5 列2（原本都只有一句，各多 11 到 26 個字）。

## 改到的單位
- #i1 ¶3
- #i1 ¶5
- #i1 ¶9
- #i1 ¶11
- #i2 表1 列1 ‹為什麼抓不到›
- #i2 表1 列1 ‹換成›
- #i2 表1 列2 ‹換成›
- #i2 ¶7
- #i2 圖5 說明
- #i2 圖5 內容
- #i2 ¶8
- #i2 ¶9
- #i2 code4 說明
- #i2 code4 內容
- #i2 code5 說明
- #i2 code5 內容
- #i2 收合 x5 ¶22
- #i3 ¶13
- #i3 ¶17
- #i3 ¶21
- #i3 ¶22
- #i3 表2 列3 ‹在 Claude Code 裡（2026-11 的官方文件）›
- #i3 表2 列4 ‹在 Claude Code 裡（2026-11 的官方文件）›
- #i4 註 n-harness ¶2
- #i4 ¶3
- #i4 ¶5
- #i4 圖4 內容
- #i4 ¶10
- #i5 註 n-fail 表4 列4 ‹修法›
- #i5 註 n-fail 表5 列2 ‹修法›

## 改了題意的題
- k6a：重出。原本問三個時點的順序，靠 lock-in 的定義；改問第一個症狀出現時 agent 還修不修、任務還有沒有救。
- k12d：重出。15 步改成 25 步，照新的量測（成功的 run 91% 在 20 步內走回來）；答案仍是停。
- k14c：三個選項換成照 v2 定義的失敗，答案仍是能力那一類。
- k14f：選項照 v2 的定義改寫，答案仍是認知那一類。
- k14g：題幹給三類的名字，改問哪一類、為什麼不是 environment、怎麼防；原本問「來源在哪一層」，和 v2 的定義相反。
- k12c：起點從「救不回來之後」改成「不再回頭修之後」，答案沒變。
- k1h、k2b、k5a、k5c、k7c、k12h：題幹或選項的字跟著正文改，答案沒變。
- 翻轉題（有 flip 的）全部沒動。

## 別頁也要改
- 讀者看得到的頁：沒有（其他 docs/*.html、docs/*.json 都沒有引用這篇論文、lock-in 或 Recovery-Bench）。
- 內部檔還寫舊篇名或舊的 k6a：`guide/QUIZ.md`（拿 k6a 的三個時點當例子）、`guide/V7_DECISIONS.md`、`guide/CHANGELOG.md`、`.claude/skills/readability-review/reviewer-prompt.md`、`tools/check_numbers.py` 的註解。QUIZ.md 的例子現在對不到題目，其餘不影響。

## 要主線決定
- 表2 的欄名還寫「2026-11 的官方文件」，列3、列4 這次是對 2026-12 的文件核的。欄名是題庫的定位字串，所以沒動；要改得連題庫的 `at` 一起換。
- Stop hook 要不要在真的 Claude Code 裡跑一次：需要一個裝了 pytest 的專案，這次只用模擬器。

## 第一輪審查後（2026-12-25）

4 個 BLOCK、2 個 NIT 全部修。沒有動主線改過的三處（表2 欄名、k2a、k6a 的題幹）；段落、列、圖的數量沒變。

| 單位 | 改成什麼 |
|---|---|
| #i1 ¶11 | 拿掉括號裡的例外，結論前加「單看這一點」；例外留在 sources |
| #i2 表1 列1 ‹換成›、code2（題庫 k5.13、k5d 的 why、k5j 的 key） | 兩處對齊：貼上來的輸出是證據，但可能是編的，還要自己或讓 CI 再跑一次；prompt 加「我會自己再跑一次」 |
| #i2 ¶7、圖5（標題、圖上的字、aria；題庫 k6.2、k6.8、k6a 的選項、why、key） | 「還在修／不再修」→「還可能回頭改／不再回頭」，「看不到」→「還沒有症狀」；論文 §III-B 圖 3 的例子就是沒有症狀時一直改到第 7 步 |
| #i2 code4（內容、說明） | 審查者說得對，是真的錯：沒有 jq 時每次都擋，測試過了也擋。改用 grep 讀 stop_hook_active，不再需要 jq；No such file 的註解寫明是 Claude Code 當成 script 不見了 |
| #i3 表2 列4 | 括號補一句：8 數的是連續沒進展的步數，和從出錯算起的 20 步不同 |
| #i4 圖4（圖上的字、aria；題庫 k15 的 harness 那一點、k15b 的 key） | flag 後面加 timeout |

模擬連續要結束（路徑有空格，script 從頁面抽出來；不是真的 Claude Code）：

| script | 沒有 jq，測試過 | 沒有 jq，測試一直沒過 | 有 jq，測試一直沒過 |
|---|---|---|---|
| 上一版（jq） | 中間沒有 tool call：第 9 次才因 8 次上限結束；每次中間都有 tool call：40 次還沒停 | 同左 | 第 2 次放行 |
| 這一版（grep） | 第 1 次放行 | 第 2 次放行 | 第 2 次放行 |

上面第一節表格裡 code4 那一列「讀不到 JSON 就 exit 2」以這裡為準。

要主線決定：CANON 第 18 條的 jq 寫法適合 PreToolUse（每次呼叫各擋各的），用在 Stop 會停不下來，建議補一句。


## 主線在審查之後改的

- #i1 ¶11：拿掉「偶爾」「一點」（和第 3 章「成功的 run 走偏後會走回來」矛盾）；k6a、k2b 題幹改清楚。
