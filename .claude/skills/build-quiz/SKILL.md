---
name: build-quiz
description: 替一堂建題庫（每一節的小測與整合題）時用：James 說「替 L7 出題」「每個觀念加 test」「把 L6 的題庫做法套到別堂」；或某一節的內容改了、要補題、改了題目要重審。先由沒看過題目的 agent 列出每一節教的觀念，再出題，開卷、閉卷、可讀性、懂行審題、動機審題（選圖題加猜題審題）都過才 push。
---

# 出題：先列觀念，再出題，開卷、閉卷都過才 push

規則以 `guide/QUIZ.md` 為準，這份 skill 是操作步驟，順序照 L6 實際做過的（2026-11-08～09，42 節、320 個觀念、258 題 unit、7 題整合）。核心是三件事：

1. **清單先於題目。** 每一節的 `points` 是 spec，由一個沒看過題目的 agent 列。先出題再補清單，清單會照著題目列，等於拿 test 當 spec（L6 舊題庫只測到 42% 的觀念，限制類只有 27%）。
2. **七關。** 開卷：只用文章答得出來，而且引用落在那一節。閉卷：不給文章，答得出來的題要查原因，是線索就改。可讀性（5b，2026-12-18）：只給題目，審查者要講得出每一題在問什麼。翻轉題（5c，2026-12-25）：兩個審題者選到同一個答案，而且替第二名辯護不成。懂行審題（5d，2026-12-29）：懂這個領域、沒讀文章的人，拿現實對正解和每個錯的選項，並讀解說有沒有答到那個選項。前四關的人不是手上有文章，就是看不到答案和解說；第五關補的是這個洞。動機審題（5e，2026-12-30）：沒學過這一堂的人只看題幹和選項，要講得出為什麼有人需要這個答案、最直覺的做法為什麼不行、選了正解之後看什麼。前五關的審題者都懂這個領域，題幹沒寫的動機他們自己補得上；第六關補的是這個洞。猜題審題（5g，2026-12-30，只有選圖題）：站在只記得一句大意的讀者那一邊，看四張圖還剩幾張；選圖題做不了遮圖，這一關補的是那個洞。四個審題的關卡（5b、5d、5e、5g）列的 NIT 都要有下落（5f）。
3. **作答、評分、分類都用全新的 subagent**（general-purpose，不是 fork）。它們沒看過出題的過程，才測得到「讀者只靠文章答不答得出」。

中間檔都放 `notes/quiz/lXX/`（`notes/` 不 commit）。一個 session 只做一堂。

## 各關的 subagent 用哪個 model（2026-12-30）

**James 的規則（2026-12-30）：「最低限度就是 opus 5.6，planning or complicated task use Fable 5.2」。** 唯一的例外是開卷作答，用 `sonnet`（同一天 James：「開卷改 Sonnet」）；其他關不用 `sonnet`，全部不用 `haiku`。開 Agent 時每一關都寫明 `model`，不要留空：留空會繼承主 session 的 model，主 session 開在 Fable 時，機械的關也跟著用最貴的（2026-12-23～29 有用量的 1,662 個 subagent 裡，1,535 個是這樣跑的，佔全部用量六成以上）。

**選 model 的標準（2026-12-30 James：「我可以接受 false positive，但我不想接受 false negative」）：可以多標（false positive），不能漏（false negative）。** 先問這一關的 agent 是哪一種角色：

- **扮讀者、自己作答**：弱的 model 答不出來，題目被多標出來看一次。這是多標，可以降。只有開卷作答是這一種。
- **當審查者、挑毛病或評分**：弱的 model 看不出問題就放行。這是漏，不降。閉卷作答也算這一種：猜不到線索，有線索的題就過了。

| 步驟 | `model` | `effort` | 為什麼 |
|---|---|---|---|
| 2 列觀念 | `fable` | 不填 | 清單是整份題庫的 spec，列錯了後面每一關都跟著錯 |
| 3a 出題、3a-2 圖表題 | `fable` | 不填 | 寫作 |
| 4 開卷作答 | `sonnet` | `medium` | 只准用文章答、標引用；弱的作答者答不出來只會多標。它順手寫的 `_issues` 可能比較少，題目本身的毛病靠 5b–5e 抓 |
| 4 評分 | `opus` | `medium` | 照要點逐條對答案和引用 |
| 5 閉卷作答 | `fable` | 不填 | 這一關找的是線索；弱的 model 猜不到，不代表題目沒有線索 |
| 5 分類 | `fable` | 不填 | 2026-12-30 對照：Fable 兩次都標 k16b、k17b 要改，`sonnet` 兩題都漏；`opus` 沒對照過 |
| 5b 題目的可讀性 | `opus` | `medium` | 只有題幹和選項，逐題重述 |
| 5c 翻轉題審題 | `fable` | 不填 | 要懂行的人替第二名辯護 |
| 5d 懂行審題 | `fable` | 不填 | 拿現實對答案，要最懂的 |
| 5e 動機審題 | `fable` | 不填 | 2026-12-30 才上線，還沒對照過 |
| 5g 猜題審題 | `fable` | 不填 | 要想得出「換成哪一張、對應哪一種想錯」；只用過這一種設定 |

- **James 在這個 session 指定了 model 或 effort，照他說的，不用這張表。** 例如「這次全部用 Fable」「開卷這次不要降」。這張表是預設值，不是限制。
- **`fable` 的額度用完時改用 `opus`，不停下來等（2026-12-30 發生過一次）**：這是 James 定的下限。結果的紀錄裡寫明哪幾份是 `opus` 審的。
- 主 session 自己用哪個 model 由 James 在介面上選，這張表不管。
- 表外新開的 subagent 照同一條規則：要規劃、要寫作、要判斷對錯的用 `fable`，照規則逐條做的用 `opus`，拿不準就用 `fable`。不要自己把別的步驟降到 `sonnet`。
- 換了某一關的預設值，先拿一章跑新舊兩種設定，看弱的那個**漏了什麼**（強的跑兩次都標、它沒標的），再改這張表（做法和 2026-12-30 的對照見 `guide/QUIZ.md`〈各關的 model〉）。

## 0. 開工前

- **這堂的可讀性審查要先做完、push 了**（`readability-review`）。題庫是現在文字的 snapshot。先出題再改文字，`points` 和 `key` 都會過時。
  第一個指令就是查這件事，不過就停下來先審（2026-12-24）：

  ```bash
  python3 -I tools/review_status.py gate lXX            # 整堂；只做幾章就寫章：gate lXX i5 i6
  ```

  印 `GATE` 就是有章「改過」「舊規則」或「沒審過」：先照 `readability-review` 審那幾章、`mark`，再回來。**掃舊題庫、替某一節補題也要先過這一關**，不只新建題庫。只改了指到別堂的字、正文沒動的章，用 `mark --why` 記一句再過，不要跳過 gate。起因：L7 第 6 章的題庫 2026-12-24 整章掃過一次，那一章的審查停在 v16（2026-11-11），其中 6.2 一段 14 個數字；題庫留著一題考那一段的換算算式，同一天那一段重寫，題又刪掉。
- `mkdir -p notes/quiz/lXX`。
- 讀 `guide/QUIZ.md` 的〈讀者自測優先〉〈出題規則〉〈觀念涵蓋〉三節。讀者自測優先（2026-11-11）：題目問含義，不問精確值和出處，也不問會過期的快照（2026-12-18〈遷移之外再問保鮮期〉：把 model、產品換成兩年後的，正確選項還是同一個才出）；那一類在觀念清單標 `evidence`、不出題，數字由 `tools/check_numbers.py` 對照 `guide/sources/lXX.md`（`verify.sh` 會跑）。

- **新題庫的 unit 只出選擇題**（2026-11-17 James，`guide/QUIZ.md`〈每小節只出選擇題〉）：`init` 會直接寫 `"unit_kinds": ["choice"]`（2026-12-17 起，不必手動加）；給出題 agent 的 prompt 多一行「這一堂的 unit 只出選擇題，照 brief 的〈只出選擇題的題庫〉」。問答題只有整合題，所以開卷的評分包只有整合題。下面寫到 apply 的地方，照 QUIZ.md 那一節讀。

## 1. 切節：`init`

```bash
python3 -I tools/quiz.py init docs/lXX.html     # 每章的章首一節、每個小節（p#iN-M）一節，寫進頁面
python3 -I tools/quiz.py units docs/lXX.html    # 每個單位屬於哪一節，抽查切得對不對
```

`init` 只在頁面還沒有題庫時才動作。章首只有一句過場時，它會自動併進第一個小節。然後手動改頁面裡的 JSON：

- **標 `core`**：每章的主要主張標 `"core": true`，通常是章首那一節，或標題、tldr 寫到的那個主張。L6 是 10 章 9 個。重點節之後要出至少 4 題。
- **目錄、名詞註、「其他查閱」這種章**：留一節，刪掉其他節（刪掉的範圍就併進前一節），之後只出 1–2 題選擇題。L6 第 10 章就是這樣。
- **節太細**（一段、只講一件事）可以刪掉那一節的項目，讓它併進前一節。節的邊界只看 `from`，不在 HTML 加標記。
- 這時 `quiz.py check` 會報「沒有 unit 題」，是正常的。

## 2. 列觀念：全新的 subagent

```bash
python3 -I tools/quiz.py spec docs/lXX.html > notes/quiz/lXX/spec.md
wc -l notes/quiz/lXX/spec.md
```

- 超過約 350 行就分兩包，例如 `spec docs/lXX.html i1 i2 i3 i4 i5 > spec-1.md`、`… i6 i7 i8 i9 i10 > spec-2.md`，各開一個 agent。列觀念只問「這一節教了什麼」，所以不需要前文。
- 開一個 general-purpose 的 subagent。Prompt 是三段接起來：
  1. `.claude/skills/build-quiz/points-prompt.md` 全文。
  2. 一行（`<repo>` 換成 `git rev-parse --show-toplevel` 印出的路徑，下面同）：「清單包在 `<repo>/notes/quiz/lXX/spec.md`，用 Read 讀它。結果寫到 `<repo>/notes/quiz/lXX/points-1.json`。」
  3. 一行：「不要讀 repo 裡的其他檔案，不要上網查。」
  4. 一行條數的參考（2026-12-17，L4b）：「這一包 N 節（M 個重點節），合計大約 X–Y 條（含 evidence）。」估法：重點節 8–12 條、其他節 3–8 條，再加約兩成 evidence。`points-prompt.md`〈列得太細的五種來源〉會用到這一行；L4b 帶著它，第一版 200 條只收掉 22 條。
- 併進頁面：`python3 -I tools/quiz.py merge docs/lXX.html notes/quiz/lXX/points-*.json`
- 抽查：`python3 -I tools/quiz.py coverage docs/lXX.html | less`。看兩件事：
  - 五種 type 的比例。L6 是主張 104、機制 78、前提 31、限制 68、誤解 39。限制、前提、誤解加起來不到三分之一，多半是只列了 happy case：把那幾節退回去重列。
  - 重點節的條數。L6 的重點節多半有 8–12 條。
  - 每節平均條數。超過約 8 條，多半是把表格、清單的每一格拆成一條。
- 第一版常常又太細、邊界類又太少。L7 的第一版有 554 條（第 6–9 章平均每節 12.4 條），邊界類只占 24–30%。用 SendMessage 退回**同一個 agent** 修一次就好，它手上還有那包文字：同一張表講同一個結論的格子併成一條，再逐段掃一次保留語和「不是…而是…」。修完是 350 條，邊界類 57–60%。

## 3. 出題

### 3a. Unit 題：一次 2–3 章，一章範圍一個 subagent

出題的人可以看文章，它是作者，不是讀者。可以用 fork（帶著上面切節的脈絡），也可以用 general-purpose 加 `writer-brief.md`。一堂約 250 題，全部在主線寫會塞爆 context，所以要分批。

```bash
python3 -I tools/quiz.py spec docs/lXX.html i1 i2 i3 > notes/quiz/lXX/spec-i1-i3.md
python3 -I tools/quiz.py coverage docs/lXX.html > notes/quiz/lXX/points.md      # 現在每一條都是「沒有題目」
```

每個 subagent 的 prompt：

1. `.claude/skills/build-quiz/writer-brief.md` 全文；這幾章有重點節，再加 `flip-brief.md` 全文（每個重點節一組翻轉題，2026-12-25）。
2. 一行：「你負責 `notes/quiz/lXX/spec-i1-i3.md` 裡的節。觀念清單在 `notes/quiz/lXX/points.md`，只看你負責的節。結果寫到 `notes/quiz/lXX/unit-i1-i3.json`。」

幾個 subagent 可以同時跑：它們各寫各的檔，都不改 `docs/`。跑完之後：

```bash
python3 -I tools/quiz.py merge docs/lXX.html notes/quiz/lXX/unit-*.json
python3 -I tools/quiz.py check docs/lXX.html
```

出題的 agent 會在 `_notes` 寫出文章本身的問題（L7 有 8 條是真的：摘要和正文對不上、表格兩列的判準不一致、圖說的例子歸錯格、數字四捨五入對不上）。小的直接改正文，再看有沒有觀念或題目引用到被改的那一句，一起改；大的記下來給 James。

`check` 的 FAIL 要清到零：沒有題目的觀念要補題，`covers` 指錯節要改，重點節題數不夠要補。`warn 正確選項明顯最長` 列出的題要全部改掉，閉卷第一個抓到的就是這個。補題寫成一個小 JSON（`{"unit": [...]}`），用 `merge` 併進去。題號已經存在的題會被換掉。

### 3a-2. 圖表題：線索看得出來的，放到圖上（2026-12-28）

Unit 題併好之後，整堂的題看一遍，把「答案要從一張時間線、曲線、表或一段紀錄看出來」的題改成圖表題。約三分之一的題做得到；做不到的不硬做。規則在 `guide/QUIZ.md`〈圖表題〉。

- 每 2–3 堂開一個 general-purpose subagent，prompt 是 `.claude/skills/build-quiz/fig-brief.md` 全文，加它負責哪幾堂、結果寫到哪裡。它只寫 `patch` 用的 JSON，不動 `docs/`。
- 併進頁面用 `patch`，不用 `merge`（`merge` 會把沒寫到的欄位蓋掉）：`python3 -I tools/quiz.py patch docs/lXX.html notes/quiz/lXX/fig.json`。
- 自己看一次：`~/.venvs/cs2680/bin/python3 -I tools/quiz_figs.py docs/lXX.html --brief`，一張六題、標出答案。
- 審題多兩關，都用全新的 subagent：兩個人只看 `quiz_figs.py docs/lXX.html` 的截圖作答（不含答案）；一個人只拿到題幹和選項的字。前者選錯或沒把握、後者有把握而且答對，都要處理，做法在 QUIZ.md 同一節。
- 有圖的題照樣過開卷、閉卷、可讀性、翻轉題四關：作答包印的是 `alt`。

### 3b. 整合題：主線自己寫

Unit 題都併好了才寫。

- 放兩組：一組放在中間某一章後面（`"after": "i4"`），一組放在最後一個有內容的章後面。一組 3–4 題。
- 每題至少用兩節，問的是節和節的接點：前一章說 A、後一章說 B，兩者怎麼並存；前面的機制換到後面的情境還成不成立。
- `after` 之後的節不能用，`check` 會擋。
- **題幹是情境加要下的判斷，不指章**（2026-11-17 James，`QUIZ.md`〈出題規則〉「整合題考觀念」）：不寫「第 N 章」「照文章」「依本文」。寫完自己讀一次：一個有經驗、沒讀過這一堂的人，看得懂題目在問什麼嗎？要點寫判斷和理由。`check` 會擋指了章的題幹。
- `ks` 只列要點真的用到的節。評分要求作答者在 `ks` 的每一節都有引用；L7 第一次 7 題整合題有 3 題沒過，要點都答到了，只是 `ks` 多列了一節。
- 寫成 `{"integration": [...]}`，再 `merge`、`check`。

## 4. 開卷：作答 → 評分 → 報告

```bash
python3 -I tools/quiz.py exam docs/lXX.html > notes/quiz/lXX/exam.md
```

- **題目多就依章分批**：超過約 120 題，就分成 `exam docs/lXX.html i1 i2 i3 i4 i5 > exam-a.md` 和 `… i6 … i10 > exam-b.md`。每包都帶整頁文字，只有題目分開。
- 每包一個全新的 general-purpose subagent，prompt 是：「讀 `<repo>/notes/quiz/lXX/exam-a.md`，照它開頭的規則作答，只輸出 JSON，寫到 `<repo>/notes/quiz/lXX/ans-a.json`。不要讀 repo 裡的其他檔案，不要上網查。」
- 合併答案，再評分：

```bash
python3 -I -c 'import json,sys; d={"_issues":{}}; [ (d["_issues"].update(x.pop("_issues",{})), d.update(x)) for x in (json.load(open(f,encoding="utf-8")) for f in sys.argv[2:]) ]; json.dump(d,open(sys.argv[1],"w",encoding="utf-8"),ensure_ascii=False,indent=1)' notes/quiz/lXX/ans.json notes/quiz/lXX/ans-*.json
python3 -I tools/quiz.py grade docs/lXX.html notes/quiz/lXX/ans.json > notes/quiz/lXX/judge.md
```

- 再開一個全新的 subagent 評分：「讀 `…/judge.md`，照它開頭的規則評分，只輸出 JSON，寫到 `…/verdicts.json`。不要讀其他檔案。」它沒看過作答者的推理，只看答案和引用。
- `python3 -I tools/quiz.py report docs/lXX.html notes/quiz/lXX/ans.json notes/quiz/lXX/verdicts.json`

**先看 `_issues`，再看分數。** L6 的教訓是作答的 agent 最會抓爛題：兩個選項都對、選項說得比文章多、題目要的東西文章沒寫。沒過的題，多半是題目的毛病：

| 沒過的原因 | 怎麼做 |
|---|---|
| 定位落在別節（文章在別處也寫了） | 題目改成問這一節才有的東西；或這個觀念其實屬於別節，把題和觀念一起搬過去 |
| 要點要求題目沒問的東西、或文章沒寫的東西 | 刪那個要點 |
| 選了「文章沒寫」，文章真的沒寫 | 題目說得比文章多：改題目。如果是文章自己缺一步，記下來給 James，不在這裡改正文 |
| 文章本身前後不一致（L6 第 5 章與第 8 章） | 記下來給 James 決定 |

改過的題只重跑那幾題：`exam docs/lXX.html k3b k7c > exam-r2.md`，作答與評分照上面。評分包也要列同樣的題號（`grade docs/lXX.html ans-r2.json k3b k7c`），不列的話，這一輪沒重跑的開放題會全部算成沒作答。目標是全過。

**哪些題要重跑開卷，問 `quiz_log.py`，不要每次改字都重跑（2026-12-29）。** 選擇題只有**正解換了字**或**新題**才重跑開卷；只改題幹的措辭、錯的選項、解說，不重跑，改由可讀性和懂行審題接手。問答題（整合題、應用題）的題幹或要點動了才重跑。理由：全站紀錄加總，選擇題第一次開卷 2,273 題過了 2,266 題，之後每一輪重跑都是全對，而每一包都要帶整篇文章（7–9 萬 token）。

```bash
python3 -I tools/quiz_log.py todo lXX        # 逐題列出要重跑哪幾關，下面附每一關的指令
```

題幹改到答案可能不同，就不是改措辭：`python3 -I tools/quiz_log.py reset lXX k3b`，當成新題，每一關都跑。

開卷和閉卷互不依賴，第一次可以同時開跑；兩邊要改的題合在一起改，再一起重跑。

## 5. 閉卷：只抓線索

```bash
python3 -I tools/quiz.py closed docs/lXX.html > notes/quiz/lXX/closed.md
```

- 全新的 subagent：「讀 `…/closed.md`，照它開頭的規則作答，只輸出 JSON，寫到 `…/closed.json`。不要讀其他檔案，不要上網。」
- `python3 -I tools/quiz.py closedcheck docs/lXX.html notes/quiz/lXX/closed.json > notes/quiz/lXX/closedcheck.txt`
- 預期大部分選擇題閉卷也答得對。L6 新寫的 203 題答對 202 題、有把握 179 題。作答的 LLM 背景知識比讀者強，所以這一關**只抓線索，不要求答不出來**。
- 再開一個全新的 subagent 分類：prompt 是 `.claude/skills/build-quiz/classify-prompt.md` 全文，加一行「題目在 `…/closed.md`，要分類的題和閉卷理由在 `…/closedcheck.txt`。結果寫到 `…/classify.json`。」
- 照分類處理：

| 類別 | 怎麼做 |
|---|---|
| `compute`（題幹給齊數字） | 計算搬到 apply 題，選擇題改問文章量到什麼、主張什麼 |
| `option`（正確選項最長，或錯的選項不合理） | 選項改成等長、等具體、同句型；錯的選項換成說得通的誤解 |
| `leak`，洩漏的題在同一節 | 改題幹或選項；兩題其實考同一件事，就併成一題（`covers` 合併）或後一題改成 apply |
| `leak`，只在別節出現 | 標 `closed_ok` |
| `knowledge`、`reasoning` | 標 `"closed_ok": "常識或推理：一句理由"` |

- **`closedcheck` 另外列出「答錯而且有把握」的題（2026-12-29），逐題看。** 懂行的人不讀文章、有把握地選了別的，有兩種可能：文章教了反直覺的事（好題，確認解說有先承認直覺對的那一半），或正解照現實不成立、那個錯的選項有一半是對的（壞題，改）。對回文章和 `guide/sources/lXX.md` 才分得出來。
- 改過的題：改了正解或整題改寫才重跑閉卷和開卷（`quiz_log.py todo lXX` 會列）；只改了錯的選項或措辭，不重跑，由可讀性和懂行審題接手。線索類最多改兩輪。兩輪後還有線索的，和同一節另一題併掉，或刪掉，再看 `check` 有沒有觀念因此沒人測。

## 5b. 題目的可讀性：另一個 agent 重述每一題在問什麼（2026-12-18）

開卷的作答者手上有文章，會替題目補上沒寫清楚的地方；閉卷只抓線索。兩關都測不到「讀者看不看得懂題目在問什麼」。正文的可讀性審查會去掉 `<script>`，題目也不在裡面。所以題目另有一關：

```bash
python3 -I tools/quiz.py readpack docs/lXX.html > notes/quiz/lXX/readpack.md        # 全部；後面可列題號、節、章
```

- 超過約 100 題就依章分兩包，各開一個全新的 general-purpose subagent。Prompt：「先讀 `.claude/skills/build-quiz/question-review-prompt.md`，那是你的工作規則。審查包在 `…/readpack.md`。結果寫到 `…/qreview.json`。不要讀其他檔案，不要上網。」
- 審查者只有題幹和選項，沒有文章、沒有答案。它逐題重述「這題在問什麼」、每個選項各重述一次；講不出來就標 BLOCK。四種 BLOCK：模糊的標籤（「和你的 agent 有沒有關係」）、沒有指涉對象的代稱（「那一項」「這個案例」「那列」）、兩個選項分不開、題幹缺前提（「四個測試裡哪一個」卻沒列四個測試）。
- BLOCK 清零才 push。修法：把標籤換成它指的那幾件事；代稱換成名字；題幹要用到的清單、公式、案例寫進題幹。改過的題再審一輪，最多兩輪。NIT 裡「接近 BLOCK」的也看一次。
- 改了題幹或選項的題，之後只要動到文字，就把那幾題再丟一次 `readpack`（維護時也一樣）。
- L7 第一次審（169 題）：12 題 BLOCK，另改 10 題接近 BLOCK 的；第二輪 25 題剩 1 題 BLOCK。最多的一類是拿掉「照本文」之後留下的代稱。

## 5c. 翻轉題：審題者答案一致，第二名辯護不成（2026-12-25）

翻轉題的錯選項也有幫助，所以要另外確認專家會不會一致同意哪個最好（QUIZ.md〈翻轉題〉）。

```bash
python3 -I tools/quiz.py flippack docs/lXX.html > notes/quiz/lXX/flippack.md      # 後面可列題號、節、章
```

- 開兩個全新的 general-purpose subagent（2026-12-29 從三個減成兩個：全站 660 票只有 1 票選錯，有用的是替第二名辯護的那一句，不是票數；省下的量給 5d），prompt 都是：「讀 `…/flippack.md`，照它開頭的規則審題，只輸出 JSON，寫到 `…/flip-r1.json`（r2）。不要讀其他檔案，不要上網。」包裡的題打散過，沒有標哪兩題一組。
- `python3 -I tools/quiz.py flipcheck docs/lXX.html notes/quiz/lXX/flip-r*.json`
- `FAIL`（有人選了別的）一定要改：多半是題幹少了一個條件。`look` 逐條看：辯護站得住就把那個假設寫進題幹；站不住（要靠題幹已經排除的事，或和文章的機制相反）就不改。說某個選項一眼就能刪的，換掉那個選項。
- 改過的題再審一輪，最多兩輪。兩輪後還有人選別的，就換一個決定條件重寫。
- 翻轉題照樣過 5b；閉卷（第 5 步）不用看它們。

## 5d. 懂行審題：拿現實對答案，讀解說（2026-12-29）

前四關都把文章當標準答案：開卷的作答者被要求「你自己知道、文字沒寫的不算」；閉卷和可讀性看不到答案；四個包都不印解說。所以「正解照現實對不對」「錯的選項是不是有一半是對的」「解說有沒有答到讀者選的那個選項」沒有人查（起因與試跑的結果在 QUIZ.md〈懂行審題〉）。每一題選擇題都要過，章考試的題也是。

```bash
python3 -I tools/quiz.py expertpack docs/lXX.html > notes/quiz/lXX/expertpack.md     # 全部；後面可列題號、節、章
```

- 超過約 60 題就依章分包，各開一個全新的 general-purpose subagent。Prompt：「先讀 `.claude/skills/build-quiz/expert-review-prompt.md`，那是你的工作規則。審題包在 `…/expertpack.md`。結果寫到 `…/expert-r1.json`。不要讀其他檔案，不要上網。」
- 審題者沒有文章，有答案和解說。它逐個選項判斷「對／半對／錯」，再對照正解和解說標 BLOCK，另外列 `存疑`。
- `python3 -I tools/quiz.py expertcheck docs/lXX.html notes/quiz/lXX/expert-r*.json`
- **BLOCK 逐條看，不照單全收，也不一句「文章有寫」就駁回。** 審題者沒讀文章，所以每一條先對回正文和 `guide/sources/lXX.md`：

| 審題者說 | 對回文章之後 | 怎麼做 |
|---|---|---|
| 半對的錯選項 | 那一半真的成立 | 把錯的地方移到選項的主要判斷上（冒號前、前半句）；或讓正解也承認那一半，解說寫「它對在哪、這裡輸在哪」 |
| 正解不成立、存疑 | 文章有量測或來源支持正解 | 正解不動。解說先承認直覺對的那一半，再講證據；題幹補上讓正解成立的條件 |
| 正解不成立、存疑 | 文章也只是一句說法，沒有依據 | 文章自己的問題：改題目，並記下來給 James（必要時先照 `fact-check-extension` 查） |
| 正解否定了對的事 | — | 正解和 `key` 改成先講成立的那件事，再講這一題要分的那件事 |
| 解說答非所問、拿文章當理由 | — | 重寫那一條 `why`：這個選項哪一半對、哪一半錯、為什麼 |

- 改過的題再審一輪，最多兩輪。過了就記：`python3 -I tools/quiz_log.py mark lXX expert <題號、節或章…>`。
- 寫題時先自己擋（`writer-brief.md` 第 3 條）：錯的選項寫成「判斷：理由」時，錯要錯在判斷；正解和常識相反時，解說先承認常識對的那一半；`why` 不寫「本文說」（`check` 會 warn）。

## 5e. 動機審題：沒學過的人知不知道為什麼這樣問（2026-12-30）

可讀性的審題者懂這個領域，題幹沒寫的動機他會自己補上；懂行審題查的是答案對不對。兩關都放行過「讀者不知道為什麼要問這個、最直覺的做法為什麼不行、選了正解之後要看什麼」的題（起因與試跑的結果在 QUIZ.md〈動機審題〉）。每一題都要過：選擇題、應用題、整合題、章考試。

```bash
python3 -I tools/quiz.py motivepack docs/lXX.html > notes/quiz/lXX/motivepack.md     # 全部；後面可列題號、節、章
```

- 一包約 20 到 25 題，依章分包，各開一個全新的 general-purpose subagent。Prompt：「先讀 `.claude/skills/build-quiz/motive-review-prompt.md`，那是你的工作規則。審題包在 `…/motivepack.md`。結果寫到 `…/motive-r1.json`。不要讀其他檔案，不要上網。」
- 審題者扮沒學過這一堂的讀者，沒有文章、沒有解說，看得到哪個是正解。每題寫 why／first／term／after 四格，四種 BLOCK：`缺動機`、`直覺做法沒排除`、`關鍵詞沒交代`、`正解沒講完`，每一條附該補的那一句。
- `python3 -I tools/quiz.py motivecheck docs/lXX.html notes/quiz/lXX/motive-r*.json`
- **BLOCK 逐條對回題幹、解說和正文，不照單全收。** 審題者沒有文章：

| 審題者說 | 對回去之後 | 怎麼做 |
|---|---|---|
| 直覺做法沒排除 | 那個做法在這個情境真的可行，甚至比正解好 | 題幹補一句讓它不成立的條件（手上沒有那份資料、預算不夠、當時沒留紀錄） |
| 直覺做法沒排除 | 它是錯的選項，為什麼輸只寫在 `why` 裡 | 把 `why` 用的那個前提搬進題幹 |
| 直覺做法沒排除 | 兩個選項的區別就是這一節教的重點，補了條件等於給答案 | 不改，記理由（`quiz_log.py nit`） |
| 關鍵詞沒交代 | 那個詞正文有定義，是業界的詞 | 不改，記理由；正文沒定義、或它在題目裡有兩種讀法，就換成它指的那件事 |
| 缺動機 | — | 題幹開頭補一句：誰要這個答案、拿來做什麼 |
| 正解沒講完 | — | 正解補上做了之後看什麼；注意不要變成最長的選項 |

- **題幹補了條件，回頭看答案是不是變得太好猜。** 補的那一句寫現象，不寫出正解用的詞。改了題幹的題照 `quiz_log.py todo` 重跑可讀性、懂行審題。
- 改過的題再審一輪，最多兩輪。

## 5f. 不擋的意見要有下落（2026-12-30）

5b、5d、5e 的審題者都會列 NIT。每一題的 NIT 只有兩種下落：改掉、重審那一題；或記下不改的理由（QUIZ.md〈不擋的意見要有下落〉）。

```bash
python3 -I tools/quiz_log.py nits lXX motive notes/quiz/lXX/motive-r*.json     # 這幾份結果裡，NIT 還沒有下落的題；read、expert 一樣
python3 -I tools/quiz_log.py nit lXX k13b motive "不改的理由"                  # 一題一關一行，記進 guide/quiz_nits.tsv
python3 -I tools/quiz_log.py mark lXX motive <題號…> --reviews notes/quiz/lXX/motive-r*.json
```

- 理由要寫得出為什麼不改。「不影響作答」不算，要寫它為什麼不影響；寫不出來就是該改。
- `mark` 加了 `--reviews` 之後，NIT 沒有下落的題、最後一輪還留著 BLOCK 或存疑的題、審題結果裡沒有的題都不給記。BLOCK 對回正文之後判斷不成立的，也用 `nit` 記下理由。動機審題一定要給；可讀性和懂行審題也要給，除非是在處理 2026-12-30 之前審完、還沒 mark 的那一批。
- 改掉的題文字動了，照 `quiz_log.py todo` 重審；`--reviews` 把新一輪的結果列在最後，同一題以最後一份為準。

## 5g. 猜題審題：選圖題只記得一句大意，選得到嗎（2026-12-30）

選圖題做不了遮圖作答，別的關卡又不看好不好猜（起因與結果在 QUIZ.md〈猜題審題〉）。只有選圖題要過。

```bash
python3 -I tools/quiz.py guesspack docs/lXX.html > notes/quiz/lXX/guesspack.md     # 後面可列題號、節、章
~/.venvs/cs2680/bin/python3 -I tools/quiz_figs.py docs/lXX.html --pics             # shots/fig/lXX-pics-01.png …，不含答案
```

- 一包 10 到 15 題，開一個全新的 general-purpose subagent。Prompt：「先讀 `.claude/skills/build-quiz/guess-review-prompt.md`，那是你的工作規則。先看截圖 `…/lXX-pics-*.png`，再讀審題包 `…/guesspack.md`。結果寫到 `…/guess-r1.json`。不要讀其他檔案，不要上網。」
- `python3 -I tools/quiz.py guesscheck docs/lXX.html notes/quiz/lXX/guess-r*.json`
- **BLOCK 逐條看。** 審題者沒有文章，提的圖要對回正文：照現實真的是錯的、那種想錯真的會有，才照著換。邊界（同一題換一個審題者可能不擋）由主線判斷；不改就用 `quiz_log.py nit lXX <題號> guess "理由"` 記下來。
- 只換錯的圖，正解和選項順序不動。換完照 `quiz_log.py todo` 重審，猜題審題也再跑一次。

## 6. 驗證、紀錄、push

```bash
bash tools/verify.sh lXX            # ALL OK
python3 -I tools/shot_article.py docs/lXX.html   # 看一章：每節後面有收合的小測、重點節有「重點」標籤、整合題在 after 那章後面
```

- 每一關過了的題記進審查紀錄（新題庫整堂記）：`python3 -I tools/quiz_log.py mark lXX open --pending`，`closed`、`read`、`flip`、`fig`、`expert`、`motive`、`guess`（選圖題）各一次（`read`、`expert`、`motive`、`guess` 加 `--reviews`，見 5f）；`python3 -I tools/quiz_log.py status lXX` 要是「待審 0」。沒跑的關卡不要 mark。
- `guide/QUIZ.md`〈各堂題庫〉表加一列，`guide/README.md` 題庫那一列更新現有的講次。
- `guide/CHANGELOG.md` 的 QUIZ.md 一節，最上面加一行。
- `guide/quiz_waivers.tsv` 有這一堂的「待出題」就刪掉那一行；沒刪，push 會被擋（2026-12-28）。
- 照 `WORKFLOW.md` D push。commit 訊息例：「L7 題庫：54 節、410 個觀念、296 題 unit、7 題整合；開卷全過、閉卷線索類改兩輪」。

## 7. 回報 James

他讀回報，不讀題目。給一張表和三件事：

- 表：節數；觀念數，分五種 type；unit 題數（選擇／應用）；整合題數；開卷第一次過幾題、改完後過幾題；閉卷答對而且有把握的題數、改了幾題、標 `closed_ok` 幾題。
- 作答者指出的**文章本身**的問題，一條一行，他決定要不要改正文。
- 切節和 `core` 的判斷：哪幾節是重點、為什麼；哪幾章併成一節。
- 哪裡要他確認。

## 掃一份舊題庫（`unit_legacy`）

`quiz.py check` 印「舊題庫（unit_legacy）」的題庫，還沒照〈讀者自測優先〉〈小測的題幹不指文章〉掃過。L7 是 2026-12-17 掃的，L5、L6、L6b、L7b、L8 是 2026-12-18（一堂一個 subagent），現在沒有題庫標 `unit_legacy`；以後規則再加一條、要回頭掃舊題庫時照這裡做：

1. 整份題目和觀念清單讀一次，每題分四類：只改題幹；整題改寫成問含義或新情境；刪（出處、圖表位置、編排、精確值、名字對照）；不動。考快照的題（2026-12-18，答案只對某一批 model 或某個版本成立）算整題改寫：改成條件題、機制題或症狀題；正文沒寫機制或範圍就先回來源查、補正文、跑可讀性審查，再改題。
2. 刪題對應的觀念改標 `evidence`；量測類的觀念改寫成「發現 → 所以」，數字另列一條 `evidence`。
3. 拿掉 `unit_legacy`，`check` 清到零。
4. 照 `python3 -I tools/quiz_log.py todo lXX` 列的重跑：正解換了字或整題改寫的跑開卷、閉卷；題幹或選項動過的跑題目的可讀性（5b）和懂行審題（5d）。拿掉「照本文」之後最容易留下沒有指涉對象的代稱；題幹從「文章怎麼說」變成問事實時，正解要照現實也成立（2026-12-29：L7 的 k21a 就是拿掉「本文說」之後沒人重看答案）。

## 只改了某一節（維護）

0. 不知道動到哪幾題時，先跑 `python3 -I tools/quiz_at.py docs/lXX.html`：每一條觀念引用的位置找不到、跑到別節、只剩在收合註裡的，都會列出來。
1. 先改那一節的 `points`：多教了一件事就加一條，刪掉的就拿掉。
2. `quiz.py check` 會指出哪一條沒有題目，補題，`merge`。
3. 只重跑受影響的題，哪幾關照 `python3 -I tools/quiz_log.py todo lXX`（規則在第 4 步〈哪些題要重跑開卷〉）：新題和正解換了字的跑開卷、閉卷；題幹、選項、解說動過的跑可讀性（5b）、懂行審題（5d）。正文那一節改了、題目的字沒動時 `todo` 不會列：那一節的題自己再跑一次開卷（`exam docs/lXX.html k7`，加上用到它的整合題）。
4. 過了就 `quiz_log.py mark`。`verify.sh` 每次都會印還沒重審的題（`note quiz_log`）。

## 中斷時

Subagent 撞到用量上限會中斷，但常常已經把結果檔寫出來了（L7 兩個列觀念的 agent 都是寫完檔才在回報時中斷）。先檢查結果檔完不完整，再決定要不要用 SendMessage 叫同一個 agent 接著做，不要直接重開一個。

## 成本（L6 的數字）

- 開卷作答一次約 10–11 萬 token、3–5 分鐘；評分約 10 萬 token。只出幾題時，作答包還是帶整頁文字，約 7–9 萬 token。
- 整堂第一次：列觀念 1–2 個 agent、出題 3–4 個、開卷作答 2 個加評分 1 個、閉卷作答與分類各 1 個，之後每輪只跑改過的題。
- 懂行審題的包沒有文章：14 題約 1.8 萬字元，一個 agent 審一章。開卷重跑一包 7–9 萬 token，所以省掉選擇題改字後的開卷重跑，換成每題一次懂行審題，總量是省的。
