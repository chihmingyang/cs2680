# Modern AI Systems 站台：維護說明

更新紀錄在 `guide/CHANGELOG.md`。

## 這個 repo 管什麼

- 站台「Modern AI Systems」：https://chihmingyang.github.io/modern-ai-systems/
- 課程：Harvard CS2680 Modern AI Systems: Agents and System Optimizations（Fall 2026，Juncheng Yang）。課程沒有錄影，讀書會讀 slides。
- 每一堂有兩段：核心觀念、原文出處。拿掉過的段：問題討論（2026-11-09）、動手試試（2026-11-17 James：「把動手試試拔掉，如果覺得動手試試題目不錯可以到整合題」，好的練習題搬成整合題，見 `guide/QUIZ.md`〈從動手試試搬來的題〉；拿掉前的內容在 git 歷史）。原文出處是 2026-11-13 起的名字（之前是延伸閱讀，摘要、導讀、等級都拿掉，只留標題與連結）。核心觀念依想法的重要性排，不照 slides 的順序，不寫頁碼（STYLE_ARTICLE 第 0 節），課程漏掉的主題查原始來源補上；正文不提 slides 怎麼寫、不標「本文補的」（2026-11-13，STYLE_ARTICLE 第 0 節，L1–L11 都已改，L11 在 2026-12-24）；核心觀念開頭的章節清單 `nav.map` 也拿掉（同日），直接進正文。名詞在正文裡解釋，或用收合註 `details.gloss`；題目放在每一節後面的小測（`guide/QUIZ.md`，目前只有 L6）。
- 每一堂的章數與閱讀時間（2026-11-03）：L1 10 章 30 分（2026-12-10 review 後 9 章加查閱 30 分）、L2 10 章 35 分（2026-12-10 review 後 40 分；同日 James：「可以」，拆成 L2〈How Claude Code Works〉5 章 20 分與 L2b〈Extending Claude Code〉6 章 25 分）、L3 10 章 45 分（2026-12-10 拆成 L3〈Multi-agent Workflows〉8 章 35 分與 L3b〈Plugin Case Studies〉2 章 15 分）、L4 10 章 40 分（2026-12-10 review 後 45 分；2026-12-17 拆成 L4〈Context Management〉5 章 25 分與 L4b〈Tool Design & Prompting〉5 章 25 分）、L5 9 章 25 分、L6 10 章 30 分（2026-11-10 拆成 L6 可靠性 5 章 20 分、L6b memory 6 章 20 分；同日 L6b 補 Anthropic 的 agent memory 研究文後 30 分；2026-11-12 L6b 照記憶的四層重排成 7 章，同日拿掉兩段 Pokémon 的例子後 45 分）、L7 10 章 35 分（2026-11-27 拆成 L7〈Reading Agent Benchmarks〉7 章加查閱 40 分與 L7b〈Building Agent Evals〉2 章 15 分）、L8 10 章 35 分（2026-11-13 第 2、3 章精簡，主線字數淨少 16% 與 26%，顯示值仍是 35 分；2026-11-16 harness 架構拆成 L8b〈Harness Architecture〉4 章 7 分（2026-11-20 標題改成節點、整堂重審後 10 分），L8 剩 9 章 35 分〈Cost & Latency〉；其餘各章的精簡還沒做）；L9 10 章 40 分、L10 10 章 55 分（2026-11-26 review 後 50 分；2026-11-27 拆成 L10〈GPU Basics & Roofline〉5 章 25 分與 L10b〈Kernel Optimization〉5 章 30 分）、L11 10 章 35 分（2026-11-06；2026-12-24 拿掉課程的作業與統計，9 章加查閱 25 分）。為什麼這樣排、補了什麼、刪了什麼，見 `guide/V7_DECISIONS.md`；外部事實的來源、數字與查詢日期見 `guide/sources/lXX.md`。
- 事實會過時的地方，要改就重抓：L1、L2、L3、L3b 的外部事實 2026-12-10 全部重查（L2、L3 的 Claude Code 細節依 2026-12 的官方文件）；L4、L4b 的外部事實 2026-12-10～11 重查（Claude Code、Claude API、OpenAI API 依 2026-12 的官方文件；Schmid 的文章 12-11 再開一次）；L6、L8 的 Claude Code 細節依 2026-11 的官方文件；L3b 的 repo 依 2026-12-10（Superpowers v7.0.2、mattpocock/skills 1.3.2、Caveman 5.1.0），L3 第 8 章的 `deepseek-ai/dsh-superagent-prototype` 依 2026-12-10（文件九份）；L7 的 benchmark 現況與 L8 的單價依 2026-11-03。L3b 的 `#x1`（Caveman 評論查證，2026-12-10 隨拆堂從 L3 搬過去）、L3 的 `#x2`（SWE-Shift 查證）是 James 要留的本文延伸。L9 的每 token KV 表依 2026-11-06 的 config.json，中文 token 數是本文用六個 tokenizer 實測（重現方法在 `guide/sources/l09.md`）；L10 的 GPU 規格與 AI 寫 kernel 的案例依 2026-11-06；L11 的 Claude Code 細節依 2026-11 的官方文件，第 5 章引的兩串 GitHub issue 到 2026-11-06 都沒有官方回覆，有變化就重抓。
- **L12–L15（2026-12-21，課程結束後補齊）**：L12〈Batching, Scheduling & KV Memory〉6 章加查閱 35 分、L12b〈Multi-GPU Parallelism〉6 章加查閱 25 分（和 L12 同一份 11/04 的 slides）、L13〈Speculative Decoding〉8 章加查閱 30 分、L14〈Quantization〉7 章加查閱 30 分、L15〈Serving Systems for Agents〉7 章加查閱 35 分（第 7 章是整門課的回顧）。兩輪可讀性審查與紅字做完；題庫 2026-12-28 建好；DAG 節點 2026-12-23 補上（`guide/DAG.md`）。有公開 slides 的講次到此寫完，其餘 9 次上課沒有公開 slides（首頁最後一段）。外部事實依 2026-12 查到的來源，vLLM、llama.cpp 的指令沒有實際跑過。取捨在 `guide/V7_DECISIONS.md`〈L12–L15〉。
- **L8c、L8d、L13b（2026-12-22，沒有 slides、從 readings 寫）**：10/14〈agent safety, self-evolving harness〉依主題拆成 L8c〈Agent Safety〉7 章加查閱 30 分（readings 第 1、2 組 10 篇）與 L8d〈Self-evolving Harnesses〉6 章加查閱 30 分（第 3、4 組 8 篇）；11/16 是 L13b〈KV-cache Architectures〉6 章加查閱 30 分（13 篇）。`slides/l08c-notes.md`（L8c、L8d 共用）、`slides/l13b-notes.md` 只有 readings 清單；事實取自各篇原文，讀到哪一層記在 `guide/sources/`。兩輪可讀性審查（BLOCK：L8c 53→19、L8d 52→17、L13b 34→13，第二輪的都修了，沒有再審）與紅字做完；L8c 的題庫 2026-12-25 建好，L8d、L13b 的 2026-12-28 建好；DAG 節點 2026-12-23 補上（`guide/DAG.md`）。取捨在 `guide/V7_DECISIONS.md`〈L8c、L8d、L13b〉。還沒有文章的上課剩 7 次（首頁最後一段），都沒有 slides 也沒有 readings。
- **導讀分成頁首和頁尾**（2026-12-25 全站 28 堂，James：「導讀的目標應該是以激發學習的興趣為最優先」）：頁首的導讀只留案例（寫到結果，不寫原因）和這堂的問題，有前置要求才留一行指路；三條判斷與其餘指路搬到最後一章和〈查閱〉之間的〈回到開頭〉。同一天起每堂的導讀放大案例裡出乎意料的那一句，旁邊放一張畫出案例結果的圖。開場題（先猜再看結果）試過，同一天拿掉，不要加回來。格式在 STYLE_ARTICLE 第 3 節第 6 點，取捨在 `V7_DECISIONS.md`〈導讀縮短，結論搬到頁尾〉。
- **側欄與編號：導讀、主線、查閱**（2026-11-16，James 看 L8 的側欄：「有需要核心觀念這四個字嗎？」）：側欄的講次底下直接列 `0 導讀` 與各章，分隔線下一行是 `查閱 · 原文出處`（2026-11-17 前還有動手試試）；「先看這裡」改名「導讀」，最後一章「目錄」改名「查閱」且不編號（側欄自己就叫目錄），kicker 不寫段號。正文與題庫指到查閱寫〈查閱〉。全站 13 頁一起改；規則在 STYLE_ARTICLE 第 0 節〈導讀、主線、查閱〉，側欄由 `assemble_v7.v7_secs` 產生，`add_lecture.py --sync-own` 重建、`--check` 會抓沒同步的頁。上面各堂的章數仍含查閱（例如 L8「9 章」＝八章加查閱）。
- **版面的三層**（2026-12-18，James：章、節要一目瞭然）：章名最大、節的小標帶編號「章.節」、章首有「本章 N 節」、頂列顯示現在在哪一章哪一節。換章的停頓（留白、粗線、選用的小圖）在同一節的〈章的開場〉（2026-12-28）。編號、「本章 N 節」、頂列那一行都是 `styles.css` 的 counter 與 `app.js` 產生的，HTML 不寫。規則在 STYLE_ARTICLE 第 4 節〈版面的三層〉。
- **一堂不綁一份 slides**（2026-11-10，James）：堂依觀念切，不依 slides 切。一份 slides 講了兩個互不依賴的觀念就拆成兩堂，編號沿用加字母：舊 L6 拆成 L6〈Agent 可靠性〉（`l06.html`）和 L6b〈Agent memory〉（`l06b.html`），兩堂都指同一份 `6_agent_design_3.pdf`、共用 `slides/l06-notes.md` 與 `guide/sources/l06.md`。第二例是 L8 拆成 L8〈Cost & Latency〉和 L8b〈Harness Architecture〉（`l08b.html`，2026-11-16），共用 `guide/sources/l08.md`。第三例是 L10 拆成 L10〈GPU Basics & Roofline〉和 L10b〈Kernel Optimization〉（`l10b.html`，2026-11-27），共用 `slides/l10-notes.md` 與 `guide/sources/l10.md`；這一例的理由是太長（James：「如果覺得一個 lesson 太長，我建議是拆分 lesson」），後半依賴前半。第四例是 L7 拆成 L7〈Reading Agent Benchmarks〉和 L7b〈Building Agent Evals〉（`l07b.html`，2026-11-27），共用 `guide/sources/l07.md`。規則在 STYLE_ARTICLE 第 0 節，做法在 WORKFLOW K。 第五例是 L3 拆成 L3〈Multi-agent Workflows〉和 L3b〈Plugin Case Studies〉（`l03b.html`，2026-12-10），共用 `slides/l03-notes.md` 與 `guide/sources/l03.md`；理由也是太長（45 分），切法照觀念不照章號：plugin 的兩章（Superpowers／mattpocock、Caveman）承接 L2，搬到 L3b；原第 10 章 dsh-superagent 只用到第 1、3、4、5 章，留在 L3 當收尾（變成第 8 章）。 第六例是 L2 拆成 L2〈How Claude Code Works〉和 L2b〈Extending Claude Code〉（`l02b.html`，2026-12-10），共用 `guide/sources/l02.md`；理由是太長（40 分，在門檻上）。 第七例是 L4 拆成 L4〈Context Management〉和 L4b〈Tool Design & Prompting〉（`l04b.html`，2026-12-17），共用 `slides/l04-notes.md` 與 `guide/sources/l04.md`；理由是太長（45 分），切在第 5、6 章之間，後半（tool 設計、執行、搜尋、編輯、prompt）用到前半的 context，前半不用後半。切在原第 5、6 章之間；原 2.3、2.4 是後半五章的總結，和原 10.5 合成 L2b 的第 6 章。L2 的 id 沒有重編，沒有撞號。
- **章的順序：有依賴就照依賴排**（2026-11-12，James 讀 L6b）：想法彼此獨立的堂照重要性排；資料流、層次這類後一個建在前一個上的，照依賴順序排，重要性改由「導讀」、`nav.map` 小字、紅字表達。L6b 因此從六章（要不要記、時間與來源、檢索、放在哪裡、安全、目錄）改成七章（Transcripts、Memory notes、Memory representations、Injected context、跨層的操作、安全、目錄）。補新材料前先判斷它是內容還是骨架（WORKFLOW C）。L9、L10 也照這條檢查過（2026-11-12）：L9 本來就是依賴順序，只改 lede；L10 把〈晶片裡面〉搬到〈量測〉前面（量測的 counter 要先認得晶片的單元）。
- Part I 的建議閱讀順序是 L2 → L2b → L4 → L4b → L3 → L3b → L5（2026-10-21 定 L2 → L4 → L3 → L5；2026-12-10 拆出 L3b、L2b，2026-12-17 拆出 L4b，各接在原堂後面）：L2、L3 會先用到 L4 才解釋的 context 代價、subagent。L4b 排在 L4 後面是接著讀比較省事，不是依賴：DAG 裡 L3、L3b、L5 的節點只用到 L4 前半的 context，沒有一個經過 L4b 的節點，所以首頁與 L4 頁尾都寫明趕時間可以先讀 L3、L3b 再回來。順序寫在首頁「怎麼讀」和 L2b、L4、L4b 頁尾的 `.pager-note`（L2 的下一堂就是 L2b，L2 頁尾不另外指路）。講次編號、檔名、issue label 不跟著改。
- 2026-11-09 James 決定拿掉「問題討論」段：之後每個觀念後面直接放題目（小測）。基礎題、進階題、自我檢查與 GitHub 討論串連結從 L1–L11 刪掉（內容留在 git 歷史，要找就看 2026-11-09 之前的 commit）；各堂的討論串 issue 已關閉，成員留言還在 GitHub 上。

## 東西放在哪裡

| 東西 | 位置 | 說明 |
|---|---|---|
| 站台檔案 | `docs/`（index、l01–l11、l06b、styles.css、app.js、code.js、calc.js、calc3d.js） | 唯一來源。push 到 `main` 後 GitHub Pages 自動更新。 |
| 撰寫規範 | `guide/STYLE_ARTICLE.md`、`guide/STYLE_DIGEST.md` | 寫新講次或改內容前先讀。DIGEST 是延伸閱讀摘要的規範，2026-11-13 停用。`STYLE_BASIC.md`（基礎題）2026-11-09 停用。 |
| 可讀性審查 | `guide/REVIEW_READABILITY.md` | 改正文後、push 前，另一個 agent 讀一遍的 checklist 與報告格式。James 說看不懂就先回來改這份。 |
| v7 的決定與來源 | `guide/V7_DECISIONS.md`、`guide/sources/lXX.md` | 每堂怎麼排、補、刪；外部事實的來源與查證紀錄。 |
| 題目的主場 | `guide/TOPIC_HOMES.md` | 同一個題目在好幾堂出現時，哪一堂講完整，其他堂一句話加連結。寫新的一段、或要砍一段之前先查（2026-12-25 全站精簡時整理）。 |
| 還沒寫出重點的小標 | `guide/red_missing.md` | 標紅字時發現正文缺一句重點的小標，一行一個，附建議的句子；改到那一章時補。 |
| 工作流程 | `guide/WORKFLOW.md` | 開工、新講次、修改、發布。 |
| 更新紀錄 | `guide/CHANGELOG.md` | `guide/` 各文件的更新紀錄，依文件分節，新的在最上面、一則一行。開工不必讀；要查某堂的來龍去脈就 `grep L3 guide/CHANGELOG.md`。設了 `merge=union`，不會衝突（2026-11-06 以前寫在各檔第 3 行）。 |
| Skill | `.claude/skills/` | `rewrite-with-example`：James 說看不懂、不順、要案例或圖。`idea-first-lecture`：把一堂改成 v7 依想法重組，或寫一堂新講次（`new-lecture-brief.md`；沒有 slides、只有 readings 的講次再加 `readings-lecture-brief.md`）。`fact-check-extension`：查證他轉來的評論，寫成本文延伸。`readability-review`：改正文後、push 前的可讀性審查。`build-quiz`：替一堂建題庫，先列觀念再出題，開卷閉卷都過才 push。`learn-from-edit`：James 親手改稿後，把 diff 當 review comment，回頭改流程（2026-11-16）。`answer-comments`：回答他在頁面上的留言，看不懂的答案寫回文件（2026-11-16）。開工時呼叫 `register_repo_root` 後會自動進 skill 清單（WORKFLOW A2；本機 Claude Code 會自動載入）。 |
| 腳本 | `tools/` | 用法寫在每個檔案開頭。 |
| 題庫 | 頁面裡的 `<script type="application/json" id="quiz">` | 每一節的小測與整合題；app.js 產生，規則在 `guide/QUIZ.md`。目前有 L6 與 L6b（2026-11-08 建在舊 L6，2026-11-09 補齊觀念涵蓋；2026-11-10 隨頁面拆開：L6 106 題 unit、3 題整合，L6b 152 題 unit、4 題整合，同日補五個小節後 172 題）、L5（2026-11-09，119 題 unit、7 題整合）和 L7（2026-11-10，265 題 unit、7 題整合；2026-11-13 刪三題後 262 題）、L8（2026-11-17，152 題 unit、8 題整合，同日加 `#i1-5` 一節後 157 題，從動手試試搬來 x9 後 9 題整合；第一個 unit 只出選擇題的題庫，James：「每小節的題目請只給選擇題」，規則在 QUIZ.md〈每小節只出選擇題〉）、L8b（2026-11-20，42 題 unit、4 題整合，只出選擇題）、L9（2026-11-26，128 題 unit、6 題整合，只出選擇題；2026-12-18 照讀者自測優先掃過後 127 題，L10 仍 76 題，L10b 72 題，三頁同日過題目的可讀性）、L10（2026-11-27，149 題 unit、7 題整合，只出選擇題；同日隨頁面拆開：L10 76 題 unit、3 題整合，L10b 73 題 unit、4 題整合）。L7 同日拆成 L7（182 題 unit、4 題整合；2026-12-17 照讀者自測優先掃過後 163 題；2026-12-18 第 1 章照保鮮期改後 166 題；2026-12-21 第 7 章 saturation 改定義後 171 題）與 L7b（80 題 unit、4 題整合）。L1（2026-12-10，110 題 unit、8 題整合）、L2（2026-12-10，143 題 unit、7 題整合；同日隨頁面拆開：L2 70 題 unit、3 題整合，L2b 73 題 unit、4 題整合）、L3（2026-12-10，118 題 unit、8 題整合）、L3b（2026-12-10，60 題 unit、4 題整合），都只出選擇題。L4（2026-12-17，98 題 unit、7 題整合，只出選擇題）。L4b（2026-12-17，104 題 unit、7 題整合，只出選擇題）。L8c（2026-12-25，121 題 unit、6 題整合，只出選擇題，含 9 組翻轉題）。2026-12-28 補上最後八堂（L8d、L11、L12、L12b、L13、L13b、L14、L15），28 堂每一節都有小測。同一天新增的 L4c〈Retrieval & RAG〉也建好了（110 題 unit、6 題整合，只出選擇題，含 8 組翻轉題）。各堂的數字在 `guide/QUIZ.md`〈各堂題庫〉。 |
| 觀念 DAG | `docs/dag.json`、`docs/dag.html` | 以心智模型為單位的觀念依賴圖（concept／practice、三級難度、要先懂的邊）；頁面由 `tools/dag.py` 從資料產生，規則在 `guide/DAG.md`（英文頁，首頁課程地圖有連結，2026-11-09）。 |
| 我的學習（技能樹） | `docs/platform/` | 讀者的學習進度：從小測的紀錄點亮觀念，畫成星盤（2026-12-28；有小測的觀念是星，2026-12-28 補完題庫之後 145 個都是），首頁課程清單下面有連結（2026-12-25）。整個資料夾由另一個專案 `learning-platform` 的 `npm run site` 產生，不要在這裡手改。改了 `dag.json`、`courses.json`、題庫的題號或節，其中的 `course-data.json` 要重新產生，不然有些觀念會永遠做不滿；commit 時的 hook 會自動做，漏了就 push 不出去（2026-12-28）。`course-data.json` 遇到 merge 衝突不要手動合，跑 `python3 -I tools/skill_tree.py --sync`。2026-12-26 起可以用 Google 登入，紀錄存到 Supabase；2026-12-28 起每一頁的頂列都有帳號按鈕（`app.js` 載入 `platform/account.js`），登入後在課文頁答的題當下就會上傳。`docs/platform/admin.html` 是只有管理者看得到數字的彙總頁（2026-12-28）：幾人註冊、各堂做到哪裡、哪一題最多人錯，不列個人對錯；數字由資料庫的 `admin_stats` 檢查身分後才給，題庫改了不必動它。隱私權說明是 `docs/platform/privacy.html`，Google 的登入設定指到它的網址，不要改名或刪掉。 |
| 互動導讀 | `docs/lXX-<主題>.html`（目前 `l08-exec.html`） | 單一觀念的獨立互動頁，由淺入深，從講次正文用一行連過去。只用 styles.css 的 token，JS 寫在頁內，不接 app.js。`audit.py` 認得 `lXX-<字母>.html` 的連結（2026-11-16，James 說 L8 第 9 章的 execution 服務最抽象）。 |
| 互動圖 | `docs/calc.js`、`figure.diagram[data-calc]` | 拖滑桿換假設、圖照算式重畫；HTML 裡是預設值的靜態圖。目前只有 L6 3.1（2026-11-09）。規則在 `STYLE_ARTICLE.md` 第 6 節〈互動圖〉。 有時間軸的叫動畫圖：播放、下一步、拖時間，靜態 SVG 是最後一格，由 `tools/anim_static.js` 從 `calc.js` 產生；L8 有五張（2026-11-19）：2.1 context 重送、3.1 prefix cache 比對、3.4 TTL 的帳、3.7 batch 與 KV cache、8.1 critical path；共用 `calc.js` 的 `makePlayer`，加新的一張只要寫 STYLE_ARTICLE 第 6 節列的四樣。 |
| 小動畫 | `docs/anims.js`、`docs/anim.js`、`docs/media.css`、`figure.diagram[data-anim]` | 靜態圖換成自動放一次的版本，十張：How Claude Code Works 第 4 章、Context Management 第 3、4 章、Reading Benchmarks 第 3 章、LLM Inference Basics 第 1、5、8、9 章、Batching 第 2、6 章（2026-12-29）。規則在 `STYLE_ARTICLE.md` 第 6 節〈小動畫〉。 |
| 影片 | `docs/video/`、`div.cv[data-video]` | 網頁直接播，不放 YouTube。目前五支：How Claude Code Works 第 2 章、Context Management 第 5 章、Reading Benchmarks 第 6 章、LLM Inference Basics 第 3 章、Batching 第 4 章（2026-12-29）；另外六支在 James 的 Mac 上 `影片樣品/`，還沒上線。規則在同一節〈影片〉。 |
| 立體圖 | `docs/calc3d.js`、`figure.diagram[data-calc]` | 第三個維度本身就是內容的圖，八張：L9 2.2、L10 3.3、3.5、4.2、4.3、L12b 1.3、L13b 1.1、1.5（2026-12-25）。播放與還原用 `calc.js` 的 `makePlayer`，頁面要先載入 `calc3d.js` 再載入 `calc.js`。規則在 `STYLE_ARTICLE.md` 第 6 節〈立體圖〉。 |
| CI | `.github/workflows/verify.yml` | push 後對全站跑 `verify.sh all` 和 `test_editor.py`，只亮燈不擋（WORKFLOW J，2026-11-07）。`ask.yml` 是舊的「問 Claude」，2026-11-16 起頁面改成留言（WORKFLOW G），不再觸發它。 |
| Slide 筆記（2026-12-28 拿掉） | 原本在 `slides/lXX-notes.md` | 從 PDF 整理的逐頁筆記，加上 L8c／L8d、L13b 的 readings 清單。James：「我們已經不是在用 CS2680 了，已經全部都換掉了」「把所有的 slide 都拿掉」。`guide/sources/` 裡寫「以 `slides/lXX-notes.md` 為準」的地方是當時的紀錄，要對舊筆記用 `git show ee41891:slides/lXX-notes.md`；readings 的每一篇本來就逐篇記在 `guide/sources/l08c.md`、`l08d.md`、`l13b.md`。 |

已停用（2026-10-19）：

- claude.ai artifact「CS2680 觀念導讀」（4rvCbHCpWxAgvro8s1sa6u）：換成搬家說明頁。原因是個人方案的 artifact 只有擁有者能寫入共用資料庫，其他成員無法留言。
- 私人 artifact「CS2680 工具箱」：腳本已搬到 `tools/`。
- Project 的 `guide/` 文件：已搬到這裡。Project 裡還留一份 `guide/README.md`，2026-11-06 起只有三行指標（指回這個 repo），每個 Project 對話開頭都會自動讀它，所以不放現況、不要同步這份 README 過去。

## 腳本（tools/）

| 檔案 | 做什麼 |
|---|---|
| `punct.py` | 中文標點正規化（全形標點、中英文間空格）。`--diff` 先看會改什麼；數學式與英文片語的 ASCII 括號、冒號會保留。只對新片段跑，不要對頁面盲跑。 |
| `check_article.py` | 全頁結構（`#s-ideas`、`#s-try`、`#wrap`；`#s-background`、`#s-beyond` 可有可無）、slide 頁碼連結、STE 句長、閱讀時間（`--fix-time` 寫回三個時間；`deep-time` 含 `details.deep` 與 `details.gloss`）、紅字重點 `<strong>` 的位置與數量（每個小標最多 2 處，2026-12-25）、用「；」串 4 項以上的段落（該改成清單；例外加 `data-inline`）。 |
| `add_anchors.py` | 核心觀念、觀念補充、本文延伸加上 `i1`、`t1`、`x1` 錨點，並列出標題（v5.0 頁面沒有觀念補充，`tN` 錨點手動保留在正文）。舊連結還指著的 `<span class="anchor" id="xN">` 保留原號，新的本文延伸跳過這些號碼（L6 的 x1–x4 是這種，所以 L6 第一個本文延伸是 `#x5`，2026-11-09）。頁面的 `#moved` 表（一堂拆成兩堂時搬走的 id）裡的 `xN` 也跳過（2026-11-10）。 |
| `add_lecture.py` | 新講次接到全站：目錄、講次數、上一堂連結、首頁列表。`--sync-own` 依正文重建每一頁自己展開的那一塊（章名、小標改了就跑；`--check` 會報沒同步的頁，2026-11-16）。段號依頁面有沒有 `#s-background`／`#s-beyond` 決定；每頁自己的展開目錄不重建（L4 的三層目錄是手寫的）。Key 可以帶一個字母（`l06b`，2026-11-10）：新頁插在原堂之後，前後兩堂的 lecnav、pager 和首頁列表的位置跟著改。 |
| `audit.py` | 全站連結、SVG 無障礙屬性、marker id 重複、390px 與 1280px 版面、JS 錯誤。 |
| `dg.py` | 畫圖的 helper（v6／v7 的配色與元件、重用舊圖），給 `notes/` 裡的 build script 用。 |
| `check_diagrams.py` | 圖的幾何檢查：文字超出方塊或 viewBox、文字互相重疊、連接線穿過文字。 |
| `check_glyphs.py` | 讀者看得到的字，站台的字型都畫得好：字型沒有的字、用字元拼的 √ 與上下標、`p^k`、掉了下標的 `dk`、式子裡的全形 ＋ ＝、不在數學字型子集裡的字。正文、圖、題庫都查，`verify.sh` 會跑（2026-12-21）。 |
| `fonts.py` | 產生自帶的數學字型子集 `docs/fonts/stix-two-math-subset.woff2`（STIX Two Math，OFL）和 `font_coverage.json`（各字型有哪些字）。只有換字型、或式子要用子集沒有的字時才跑（2026-12-21）。 |
| `assemble_v7.py` | 把 `notes/lXX/` 的章片段組回 v7 頁面：換掉 tldr 與 `#s-ideas`、拿掉 `#s-arch`、改段號、eyebrow、meta、CSS 版本，重建本頁側欄。新講次還可以給 `try.html`、`wrap.html`，整段換掉（2026-11-06）。 |
| `new_lecture.py` | 新講次的 v7 骨架（2026-11-06）：head、topbar、本頁側欄、閱讀時間、原文出處的外框、pager、頁尾第一句。只要堂的鍵和 `--title`；鍵可以帶字母（`l08c`），先放進 `course.py`。不產生課程外殼（Slides 連結、頁數、英文原題、版權句），`--en`、`--date`、`--pdf`、`--pages`、`--readings` 這些參數 2026-12-24 拿掉。 |
| `page_text.py` | 把頁面印成純文字，圖印成 aria-label，連結印出目標；也能印全部 id。讀大頁面用。 |
| `anchor_map.py` | 錨點對照表：`list` 哪些 id 有別頁連進來，`check` 對照表是否完整，`apply` 改別頁的連結（一個檔案只套一次）。 |
| `shot_article.py` | 截圖：架構圖（亮／暗）、第一題基礎題、第一題進階題、手機版。看的時候一則訊息平行 Read 6 張。 |
| `caption_len.py` | 列出圖說超過兩行的圖：`python3 -I tools/caption_len.py docs/l03.html --list`；一次一頁，只提示，`verify.sh` 會跑。規則在 STYLE_ARTICLE 第 6 節〈圖說一行，最多兩行〉。 |
| `verify.sh` | 一次跑完一堂的檢查：`bash tools/verify.sh l03`；`all` 是每一堂的頁面檢查加全站檢查各一次，CI 用（WORKFLOW J）。check_article、check_diagrams、quiz（有題庫的頁面）、check_numbers（來源檔標了 strict 的講次才算失敗，其他只提示）、audit、add_lecture --check、dag --check，全過只印 `ALL OK`；punct 只提示。不寫回檔案。 |
| `assemble_ideas.py` | （v5 頁面用，v7 改用 `assemble_v7.py`）把 `notes/lXX/` 的章片段（`head.html`、`i1.html`…、選用的 `tldr.html`、`arch.html`）組回頁面的核心觀念：換掉 `#s-ideas`、填閱讀地圖的分鐘數、重建本頁的三層目錄。大改一堂的核心觀念時用（L5、L6 的擴寫）。 |
| `review_pack.py` | 把一頁（或 `--since <ref>` 之後文字有變的章，tldr 也算）印成讀者視角的純文字審查包：一行一個單位、帶定位，表格格子帶欄名與列名，數字列併成一行。給可讀性審查的 subagent 讀。`--prefix` 把要審的章前面的章當上下文印出、後面的章不印（2026-11-07 起一律這樣給，tldr 用 `--chapter tldr` 單獨一包）。互動圖的滑桿與預設的結論印成一個單位 `圖N 滑桿`（2026-11-09）。 |
| `review_eval.py` | 量審查者準不準：`guide/review_cases/` 一個檔是 James 說看不懂的一段（修改前的 commit）。`pack` 把每個事件做成審查包，各開一個全新的審查者，`score` 印 recall：事件的單位被標成 BLOCK 才算抓到，被 `reviewer-prompt.md` 引用當例子的分開計。改 prompt 或 checklist 之後跑（2026-11-11）。 |
| `review_status.py` | 哪些章審過、用第幾版 checklist 審的：`status lXX` 對照 `guide/review_log.tsv` 與現在的頁面，列出「改過」「舊規則」「沒審過」的章；`gate lXX [章]` 給出題前用，有章不是 ok 就 exit 1（2026-12-24）；`stale lXX` 印出這些章的 id，接給 `review_pack.py --chapter`；`mark lXX <章>` 在第二輪沒有 BLOCK 之後記一筆（2026-11-11）。 |
| `review_noise.py` | 比對同一包的幾份審查報告：每份的 BLOCK／NIT 數、哪些單位每次都被標、兩兩重疊、「最難讀的三處」重疊。量審查者的雜訊用（2026-11-07）。 |
| `quiz_at.py` | 題庫的觀念還對得到正文嗎：砍過或搬過正文之後，逐條找它引用的位置，列出找不到、跑到別節、只剩在收合註裡的、段號被推歪的（DRIFT）。`python3 -I tools/quiz_at.py docs/lXX.html`，「找不到」要是 0。 |
| `review_seams.py` | 砍過內容之後的審查包：整堂的文字都印，`★` 只標被刪掉的東西前後、和改過的單位，審查者只審這些。`docs/lXX.html <砍之前的 commit>`；第二輪加 `--near` 只印修過的附近，`--count` 只數（WORKFLOW I〈砍過內容之後，只審接縫〉）。 |
| `quiz.py` | 題庫：`init` 從頁面的小節產生節的骨架；`spec` 印給列觀念的 agent 讀的文字；`merge` 把 subagent 寫的 points／題目併進頁面，也能刪題（`"delete"`）；`check` 題庫和頁面的小節對不對得上、`evidence` 以外的每個觀念（`points`）都有題目測到、題幹指文章、選項只差數字、錯選項的解說只說「文章沒提」、重點節沒有翻轉題就擋（2026-12-17 起預設就擋；舊題庫 2026-12-18 全部掃完，沒有題庫標 `unit_legacy`；verify.sh 會跑）；`coverage` 列出每個觀念被哪幾題測到；`exam` 出作答包；`closed`／`closedcheck` 閉卷測試；`readpack` 題目的可讀性審查包（只有題幹和選項，2026-12-18）；`flipshow` 看翻轉題、`flippack` 出審題包、`flipcheck` 彙整審題者的選擇（2026-12-25）；`grade` 對定位、出評分包；`report` 彙整與比較各次結果；`exam`、`closed`、`grade` 可用題號、節號或章號挑題。流程見 `build-quiz` skill，規則見 `guide/QUIZ.md`（2026-11-08）。 |
| `check_numbers.py` | 頁面引用外部來源的數字對不對得上 `guide/sources/lXX.md`：寫出來源的那一句起到段尾，每個數字都要在來源檔那一筆裡；題庫裡 `evidence` 類觀念的數字要在來源檔、也要還在那一章的正文。本文自己的數字加 `data-num-own`。來源檔有 `check_numbers: strict` 的講次（L6、L6b）對不上就讓 `verify.sh` 失敗，其他只提示。規則見 `guide/QUIZ.md`〈數字對照〉（2026-11-11）。 |
| `red_path.py` | 標紅字用（WORKFLOW I2）：`red_path.py lXX [章]` 先確認那幾章的可讀性審查是 ok，不是就擋下來；過了印掃讀路徑（章名、`<b>` 小標、紅字）和提示。`--scan` 一堂一行印全站離 6c 的規則還多遠（2026-12-25）。只讀不寫（2026-11-11）。 |
| `r18_backlog.py` | 數字太多的段落的舊帳（R18）：`list` 印全站一段 10 個數字以上的段落，最多的排最前面；`ratchet` 把 `guide/r18_backlog.tsv` 裡每一頁允許的段數降到現在剩下的，只降不升。`check_article.py` 讀這個檔：超過允許的段數就失敗（2026-12-24）。 |
| `find_figure_spots.py` | 列出核心觀念裡可能該畫成圖的地方：結論是趨勢、轉折或最佳點的數字表和段落（文字有「越來越」「最划算」「再往下」這類詞），以及表和圖畫同一組數字的地方。只提示，`verify.sh` 會跑；決定留著的元素加 `data-no-figure`。規則見 `STYLE_ARTICLE.md` 第 6 節。 |
| `anim_static.js` | 動畫圖的靜態 SVG（node）：不帶參數檢查頁面裡的靜態 SVG 和 `calc.js` 的 `FRAMES` 畫的最後一格一樣，`--write` 寫回。`verify.sh` 會跑檢查模式。每張動畫圖的預設參數寫在檔案開頭的 `DEFAULTS`（2026-11-19）。 |
| `steps.py` | 逐步圖與時間軸圖：不重畫手畫的 SVG，只標每個元素在第幾步出現。`list docs/lXX.html N` 列出第 N 張圖的元素編號，`apply docs/lXX.html N spec.json` 把 `data-s`、控制列、每一步的句子寫回頁面（可重跑），`check docs/lXX.html` 檢查步數、句子、滑桿對得上（`verify.sh` 會跑）。播放的程式在 `calc.js` 的 `CALCS.steps`、`CALCS.sweep`。規則在 `STYLE_ARTICLE.md` 第 6 節〈逐步圖與時間軸圖〉。 |
| `red_set.py` | 重標紅字而不改字：`--dump` 印每個小標的正文與現有紅字；給一份「這個小標最後留哪幾處」的清單，拿掉舊的、放上新的。只認文字不認行號，頁面被別的 session 改過，同一份清單可以再跑。先試跑，`--write` 才寫；寫檔前比對除了 `<strong>` 沒有動到字（2026-12-25）。 |
| `red_add.py` | 加紅字而不改字：給一份清單（在哪一段之後、標哪幾個字），只插入 `<strong>`；表的格子裡整格的 `<b>` 換成 `<strong>`。先試跑，全部 ok 才能 `--write`；寫檔前比對除了標籤以外沒有動到字。不寫進 `<b>`、`<a>`、`<code>`、表頭、`summary`、`figcaption`、題庫，一處不超過 30 個單位（2026-11-20）。 |
| `outline.py` | 大綱（章名與小標，不含內文）：不帶指令印出一堂的大綱；`lint` 抓機械看得出來的標題問題（指代、只有數量、重名、「本文的判斷：」前綴、只有主題），只 warn，`verify.sh` 會跑；`lint --width` 另外列出側欄一行放不下的概念名與說明（2026-12-20，`verify.sh` 不跑）；`pack`／`score` 是只看標題的測試（WORKFLOW I3）；`quiz-titles --write` 把題庫每一節的 `title` 對回頁面的標題。規則在 `STYLE_ARTICLE.md` 第 2 節〈標題是節點〉（2026-11-20）。 |
| `dag.py` | 觀念 DAG：`--check` 檢查 `docs/dag.json`（無環、難度沿邊不降、src 錨點存在、每章都被蓋到或在 excluded），不帶參數就重寫 `docs/dag.html`。規則見 `guide/DAG.md`（2026-11-08）。 |
| `skill_tree.py` | 每一節都有題目、每一題都在學習地圖上、地圖的資料跟上題庫（前兩項 2026-12-28）：`--check` 照 `courses.json`、`dag.json` 和各頁題庫重算一次，和 `docs/platform/course-data.json` 逐項比，列出哪個觀念少了或多了哪幾題。`verify.sh`、CI、push 前的 hook 會跑。`--sync` 重新產生那一個檔（只在 James 的 Mac 上，要用到 `learning-platform`），commit 時的 hook 會跑。 |
| `hooks/` | git hook：`pre-commit` 更新學習地圖的資料，`pre-push` 擋下沒有題目的節、不在地圖上的題目。安裝：`git config core.hooksPath tools/hooks`（`WORKFLOW.md` D，2026-12-28）。 |

以上腳本在 2026-10-19 對 L1–L8 全部通過。

## 規則變了怎麼辦

在任何 session 定下新規則（題數、格式、語氣、版面），就在同一個 session 寫回 `guide/` 裡對應的文件，跟頁面一起 commit。檢查規則變了，就改對應的腳本。這樣下一個 session 不必重新摸索。
