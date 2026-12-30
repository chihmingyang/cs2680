# Modern AI Systems 站台

動手前先讀 `guide/README.md` 和 `guide/WORKFLOW.md`。

- 這個 repo（`main`）是唯一來源。站台在 `docs/`，push 後 GitHub Pages 自動更新：https://chihmingyang.github.io/modern-ai-systems/
- 頁面沒有「問題討論」段，也不開 GitHub 討論串（2026-11-09 James 決定拿掉，舊串已關閉，`discuss.py`、`check_discuss.py` 已刪）。題目改放在每一節後面的小測，規則在 `guide/QUIZ.md`。
- 主要在 James 的 Mac 上用本機 Claude Code 做（2026-12-23 起），開工照 `guide/WORKFLOW.md` A1：改完、檢查過就直接 push 到 `main`。GitHub 用 `gh api` 的 REST endpoint；不要自己改 repo 設定。
- 舊的 claude.ai artifact 已停用，不要再發布到它。
- L1–L11（L2、L3、L4、L6、L7、L8、L10 各另拆出 L2b、L3b、L4b、L6b、L7b、L8b、L10b；L8 在 2026-12-24 再拆出 L8e〈Cost Levers & Latency〉）都是 v7 依想法重組的版面，兩段：核心觀念、原文出處（2026-11-13 James：延伸閱讀沒人看，縮成只有標題與連結；摘要、導讀、等級都刪了）。動手試試 2026-11-17 拿掉（2026-11-17 James：「把動手試試拔掉，如果覺得動手試試題目不錯可以到整合題」）：好的練習題寫成題庫的整合題（`guide/QUIZ.md`〈從動手試試搬來的題〉），正文要用的指令寫在正文；`check_article.py` 看到 `#s-try` 會報錯，各堂的取捨在 `guide/V7_DECISIONS.md`。新講次或重做一堂 → 照 `.claude/skills/idea-first-lecture/SKILL.md`，一個 session 一堂，或一堂一個 subagent。
- **順序與名字（2026-12-23 James：「照這個順序改」）**：閱讀順序只寫在 `tools/course.py`（十組，主線 18 堂、選讀 11 堂，沒有 Part）。L9、L10b 這種代號只是檔名（`l09.html`），`guide/` 和工具裡照用；**頁面、圖、題庫都不出現**，提到別堂寫堂名加〈概念名〉（短名在 `course.py` 的 `SHORT`）。L10 的 L1／L2 cache 是硬體名，不是堂號。
- **課程清單（2026-12-24 James：「把這四門課寫成清單」）**：之後要做可以放好幾門課的學習平台（登入、學習紀錄、Socratic tutor、pass 或沒 pass 的認證；平台另開 repo，這個 repo 只管內容）。一門課是一份清單，不搬檔案：定義在 `tools/course.py` 的 `COURSES`，`python3 -I tools/courses.py` 算出 `docs/courses.json`。四門：Foundations、Agent Systems、Inference Systems、AI Safety（提案，還沒寫）。Foundations 是 `l00`〈LLM Foundations〉一堂（2026-12-24 James：「把六個節點寫成一堂給所有人讀的短課，不動現有兩堂的章」）：讀者是公司裡所有人、不必會寫程式，排在主線第 1 堂；六個節點的 `src[0]` 指到它，Inference Basics 與 GPU Basics 的章是深入版。兩輪可讀性審查與紅字做完，題庫 2026-12-25 建好（精簡後 70 題選擇、6 題整合）；數字都取自別堂，對照記在 `guide/sources/l00.md`。改了 `dag.json` 或 `course.py` 的組要重跑；規則在 `guide/DAG.md`〈課程〉。
- **課程外殼已拿掉（2026-12-23 James，2026-12-24 全站改完）**：讀者以第一性原理理解 modern AI systems，不必知道 CS2680；站名是 Modern AI Systems（James 選的，不用 Platform：內容沒有講建平台）。頁首沒有 Slides 連結與英文原題，首頁〈來源〉段與各頁頁尾指過去的那一句 2026-12-25 拿掉（James：「已經越差越多了」）；只有課程這個出處的數字，在用到的地方直接連到 CS2680 slides。2026-12-28 James 說「我們已經不是在用 CS2680 了，已經全部都換掉了」：README 的來源聲明、`slides/` 資料夾（舊筆記在 git 歷史，`git show ee41891:slides/lXX-notes.md`）、觀念 DAG 頁尾的聲明都拿掉；就地連到 CS2680 slides 的幾處換成別的來源或本文自己算的，查不到的刪掉（L1 深入頁、L7 第 7 章、L12；L7 的 saturation 時間軸查不到，刪了）。之後頁面上不再出現 CS2680。規則與取捨在 `guide/V7_DECISIONS.md`〈拿掉課程外殼〉。
- L12、L12b、L13、L14、L15（2026-12-21 補齊，課程已結束）也是 v7：兩輪可讀性審查與紅字做完，題庫 2026-12-28 建好；DAG 節點 2026-12-23 補上。有公開 slides 的講次都寫了；其餘上課沒有公開 slides。重建用 `notes/lXX/` 的 script 已不在 repo，之後直接改頁面。
- L8c〈Agent Safety〉、L8d〈Self-evolving Harnesses〉、L13b〈KV-cache Architectures〉（2026-12-22）是 10/14、11/16 兩次學生主講：課程網站只有 readings 頁，沒有 slides，頁面直接從論文寫。編號用字母接在日期前一堂後面，和「同一份 slides 拆堂」無關。兩輪可讀性審查與紅字做完，L8c 的題庫 2026-12-25 建好（精簡後 111 題選擇、6 題整合；2026-12-26 重要性審核後 108 題），L8d、L13b 的 2026-12-28 建好；DAG 節點 2026-12-23 補上。這類講次照 `.claude/skills/idea-first-lecture/readings-lecture-brief.md`，骨架和別堂一樣用 `new_lecture.py`。L13b 是「改 KV cache 的架構」的主場，L9 第 6 章 2026-12-25 精簡時縮過。
- 一堂不綁一份 slides（2026-11-10 James）：依觀念切堂，一份 slides 可以拆成幾堂（L6 可靠性／L6b memory；L8〈Cost & Prefix Cache〉／L8e〈Cost Levers & Latency〉／L8b harness 架構；L7 讀分數／L7b 建評估；L10 GPU 與 roofline／L10b kernel 最佳化；L3 多個 agent 的放大／L3b plugin 案例；L2 harness 怎麼運作／L2b 擴充機制；L4〈Context Management〉／L4b〈Tool Design & Prompting〉），幾份也可以併成一堂。一堂太長（閱讀約 40 分以上）先考慮拆堂，再考慮砍內容（2026-11-27 James：「如果覺得一個 lesson 太長，我建議是拆分 lesson」）；依賴只有單向也可以拆。規則在 STYLE_ARTICLE 第 0 節，做法在 WORKFLOW K。
- **每一節都要有題目、每一題都要在學習地圖上（2026-12-28 James：「一定要程式確保有執行到」）**：`tools/hooks/` 的 pre-commit 自動更新地圖的資料，pre-push 少一樣就擋下。新的 clone 先跑 `git config core.hooksPath tools/hooks`；不要用 `--no-verify`。被擋時照訊息修，規則在 `guide/WORKFLOW.md` D。
- 替一堂建題庫（每一節的小測與整合題），或改了某一節要補題 → 照 `.claude/skills/build-quiz/SKILL.md`，一個 session 一堂，先做完那一堂的可讀性審查。
- **圖表題（2026-12-28 James：「找出所有能加圖的題目做完」）**：答案要從時間線、曲線、表或一段紀錄看出來的題，線索放在圖上，不寫在題幹。全站 691 題，圖的資料在題庫的 `fig`，由 `app.js` 的 `ksqFig` 畫；改題用 `quiz.py patch`，不改題號與選項順序。改了 `ksqFig` 要連課文頁、連續模式、章考試一起看。規則在 `guide/QUIZ.md`〈圖表題〉。
- **題目的審查（2026-12-29 James：「這個題目其實出的不夠好，這個為什麼可以過我們的題目審查？」「四點都改」）**：選擇題要過五關，第五關是懂行審題：懂這個領域、沒讀文章的人拿現實對正解和每個錯的選項，並讀解說有沒有答到那個選項（`quiz.py expertpack`，`build-quiz` 的 5d）。改了題目先跑 `python3 -I tools/quiz_log.py todo lXX`，它列出要重跑哪幾關：選擇題只有正解換了字或新題才重跑開卷，不要每次改字都帶著整篇文章重跑；過了才 `quiz_log.py mark`。翻轉題的審題者是兩個。全站舊題的懂行審題還沒做，數字看 `quiz_log.py status`。規則在 `guide/QUIZ.md`〈懂行審題〉〈改過的題要重跑哪幾關〉〈審查紀錄〉。
- **動機審題與 NIT 的下落（2026-12-30 James 做 L7 k17c：「為什麼我要換一組同類的題目？」「我等於沒辦法相信你的產出」「新的一關和『不擋的意見要有下落』寫進規則」）**：第六關，沒學過這一堂的人只看題幹和選項，查讀者知不知道為什麼這樣問、最直覺的做法有沒有被題幹排除、關鍵詞有沒有交代、正解講完沒有（`quiz.py motivepack`，`build-quiz` 的 5e）。審題者列的 NIT 每一條都要有下落：改掉重審，或用 `quiz_log.py nit` 記下不改的理由；`quiz_log.py mark … --reviews <審題結果>` 看到沒有下落的 NIT 不給記。只有 L7 這次改的 14 題做過動機審題，其他的數字看 `quiz_log.py status`；可讀性與懂行審題留下的舊 NIT 沒有回頭清。規則在 `guide/QUIZ.md`〈動機審題〉〈不擋的意見要有下落〉。
- **選圖題好不好猜（2026-12-30 James 做 L9 k3a：「你写你的题目都偏容易猜耶」「改規則、加一關、掃完 102 題，太好猜的改掉並上線」）**：四個選項都是圖的題，至少一張錯圖和正解同方向、只差一步想錯或算錯。多一關猜題審題（`quiz.py guesspack`，`build-quiz` 的 5g）：只記得一句大意的人看圖還剩幾張。選圖題不做遮圖，`closed_ok` 寫「遮圖作答」`check` 會擋。規則在 `guide/QUIZ.md`〈猜題審題〉。
- **subagent 的 model 與分工（2026-12-30 James：「最低限度就是 opus 5.6，planning or complicated task use Fable 5.2」）**：開 subagent 一律寫明 `model`。標準是可以多標（false positive），不能漏（false negative）（同一天 James）：題目的開卷作答用 `sonnet`（扮讀者，答不出來只會多標），其他都不用 `sonnet`，也不用 `haiku`。要規劃、寫作、判斷對錯的用 `fable`；照規則逐條做的（題目的評分、可讀性，紅字的講課測試）用 `opus`；拿不準用 `fable`。表在 `build-quiz`〈各關的 subagent 用哪個 model〉；James 當場指定了 model 就照他說的。全站的修改一堂開一個 worker，不要一個管兩三堂（`guide/WORKFLOW.md` C）。
- James 問有沒有人回報題目、要看回報的報告 → 照 `.claude/skills/quiz-reports/SKILL.md`（題庫的 error analysis，規則在 `guide/QUIZ.md`〈回報的循環〉）。
- 紅字（`<strong>`）是 James 講課時直接講出來的那幾句（2026-12-28 James：「我在講課的時候 能直接帶到的重點」）：整句、念得出口，一章的小標加紅字連著念是一份講稿。獨立成一步，可讀性審查過了才標（2026-11-11 James）→ 照 `.claude/skills/mark-red/SKILL.md`；寫作時不放紅字。
- James 貼一段說看不懂、要補案例或圖 → 照 `.claude/skills/rewrite-with-example/SKILL.md`；他轉來一篇評論或文章要查證 → 照 `.claude/skills/fact-check-extension/SKILL.md`。
- James 也會在站台上直接改字（commit 訊息「網頁編輯：…」）或在頁面上留言（label `comment` 的 issue，像 Confluence 的 inline comment），見 `guide/WORKFLOW.md` G。這些 issue 不是討論串，也不是錯誤回報。開工跑 `python3 -I tools/comments.py list`，有等回答的就照 `.claude/skills/answer-comments/SKILL.md` 處理：留言說看不懂，答案寫回文件，不只回在 issue 裡（2026-11-16 James）。
- 他的改稿（「網頁編輯：」或「改稿：」開頭的 commit）是給流程的 review comment（2026-11-16 James）：開工跑 `python3 -I tools/edit_digest.py list`，有就先照 `.claude/skills/learn-from-edit/SKILL.md` 處理——找出流程哪一步該抓到卻沒抓到，修那一步，不只修那一處。
- **他在對話裡指出毛病（2026-12-30 James：「应该就要有下一个问题是为什么会发生？我们怎么避免？」）**：照 `.claude/skills/log-correction/SKILL.md`。修那一處，回覆直接講為什麼會發生、同一類第幾次、怎麼避免，不等他追問；一次一行記進 `guide/corrections.tsv`，原因寫在 `guide/CORRECTIONS.md` 那一類。要改一類東西之前先看 `python3 -I tools/corrections.py show <類>`。
- 每一章通過的是哪一版可讀性 checklist，記在 `guide/review_log.tsv`（一章一行：版本、日期、當時文字的 hash）。開工先跑 `python3 -I tools/review_status.py status`：一堂一行，列出幾章是「舊規則」（審過之後 checklist 加了條目）、「改過」（審過之後文字動了）、「沒審過」。Checklist 加一條時，只拿新的那一條去掃「舊規則」的章，不必整份重審（2026-11-13 James）。
- 正文不提 slides 怎麼寫、不標「本文補的」（2026-11-13 James：他已經重寫一半以上）。規則在 STYLE_ARTICLE 第 0 節〈不提 slides 怎麼寫〉；L1–L11 都已改（L11 的作業統計 2026-12-24 拿掉）。
- 核心觀念開頭不放章節清單 `nav.map`（2026-11-13 James：「直接進入正文」）；章的清單在側欄，排法寫在 `p.lede`。
- 精簡（2026-11-13 James 要內容稍微精簡）：砍支線，不壓句子。規則在 STYLE_ARTICLE 第 0 節〈精簡〉。全站 28 堂 2026-12-25 做完一輪（James：「全部批次都做完再找我」），看得到的字少約四分之一，取捨在 `guide/V7_DECISIONS.md`〈全站精簡〉。同一個題目只在一堂講完整，寫新的一段之前先查 `guide/TOPIC_HOMES.md`。
- **讀者與重要性審核（2026-12-26 James：「全部依序做, 讀者 用 agent, 做 agnet 大概 60 40 比例」）**：讀者約六成是用 agent 的人、四成是做 agent 的人。只有後者用得到的段落收合、不刪，`p.lede` 告訴前者哪幾節可以先跳過；兩群人都要的內容留在主線的可見處。Agent Pitfalls 維持選讀，獨有的幾段（Secrets、pipe 蓋掉 exit code、iteration loop）已搬進主線。27 堂 2026-12-26 照審核改完；取捨、逐堂字數、還沒決定的事在 `guide/V7_DECISIONS.md`〈重要性審核〉。
- 章名與小標是 mind map 的節點（2026-11-20 James：「我想要光看標題就能腦中有 mind map 出來」）：概念名在前、用業界的詞，後面接講它的哪一面；不用「它」「這兩條」，有幾個就列出是哪幾個，不用「本文的判斷：」當前綴。規則在 STYLE_ARTICLE 第 2 節〈標題是節點〉，檢查是 `tools/outline.py lint` 與 WORKFLOW I3〈只看標題的測試〉。L1、L2、L2b、L3、L3b、L4、L4b、L7、L8、L8b、L9、L10、L10b 已改，其他堂還沒。排版時 `app.js` 在第一個全形冒號把標題切成兩層（概念名一行、說明淡字，2026-12-20），HTML 不寫；概念名寬 13 個全形字以內、說明 15 以內，`outline.py lint lXX --width` 檢查（STYLE_ARTICLE 第 2 節〈標題分兩層排〉）。
- 改內容直接改 HTML、跑檢查、push，在頁面上給他看；不先給純文字版等 OK（他幾乎不看）。
- 回覆 James：重組、取捨這類決定，先講決策的邏輯（為什麼這樣排、補、刪），再列改了什麼、哪裡要他確認（2026-11-03：他要的是邏輯，不只是做了什麼）。小修改只列改了什麼。他的閱讀時間有限，不重貼全文。

## 寫給 James 看的文字

這些是他自己說過的偏好，站台內容與回覆都適用：

- 先把句子接順，名詞第一次出現時補它的來歷。他看不懂通常是語句不順或某個詞缺 context，不是句子太長；不要為了短句切斷語氣（2026-10）。
- 一段文字塞一堆數字他吸收不了；數字不是重點時直接做成圖（2026-11-16）。
- 圖要自己看得懂：說明畫進圖裡，圖說一行、最多兩行（2026-12-22）。
- 技術名詞直接用英文（cache read、prefix cache、decode、heartbeat），圖裡也是；解釋性的短句用中文（2026-11-16）。
- 業界已經有名字的事用業界的詞（RAG、semantic search），不另取名字；這類常識可以當起點，實作細節要解釋（2026-11-13）。
- 講一個做法時，從第一性原理講為什麼這樣做、trade-off 是什麼，不要只敘述「X 怎麼做」（2026-11-11）。
- 可讀性審查標出的問題由 Claude 判斷要修哪些，不列清單請他挑（2026-11-11）。
- 講工具或流程時附實際指令、檔案內容，不要只講概念。
