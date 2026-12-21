# 補充簡報：沒有 slides、只有 readings 的講次

2026-12-21 起用（L8c、L8d、L13b：10/14 與 11/16 是學生主講，課程網站只有 readings 頁）。先讀同目錄的 `new-lecture-brief.md`，再讀這一份；兩份衝突時以這一份為準。`new-lecture-brief.md` 寫於 2026-11-06，之後規則改了很多，下面第 2 節列出哪些段落作廢。

## 1. 沒有 slides 代表什麼

- **沒有骨架可以抄。** 骨架要你自己定：這個主題的讀者要做哪幾個決定，每個決定靠哪個機制判斷。論文是證據與例子，不是章。**不要寫成一篇論文一節的導讀**；一篇論文可以只佔一句，也可以完全不進正文（只列在原文出處）。
- **事實直接取自原文。** `slides/lXX-notes.md` 只有 readings 清單（標題與網址）。每一篇用 WebFetch 讀：arXiv 先 `/abs/`，要數字、機制、實驗條件時再讀 `/html/`（沒有就 `/pdf/`）。問 WebFetch 的 prompt 要具體（「這篇的 threat model 是什麼、攻擊者能寫到哪裡、主要實驗的設定與數字、作者自己列的限制」），不要只要摘要。WebFetch 回的是小 model 的轉述：要寫進正文的數字，再用一個只問那個數字的 prompt 核對一次。
- **來源檔更重要。** `guide/sources/lXX.md` 每一篇記：作者、日期（含版本）、網址、讀到哪一層（只讀摘要／讀了 html 的哪幾節）、用到的原文數字、哪些句子是本文的推論。只讀到摘要的論文，正文不寫摘要沒有的細節。
- 清單上的論文不必每一篇都用。和這堂的決定無關、或讀不到全文的，不進正文，寫進回報。
- 清單是 2026 年秋天排的。用 WebSearch 查一次 2026 年下半年有沒有改變結論的東西（新的攻擊、產品預設值改了、論文被推翻或有後續版本），有就補，並記進來源檔。
- 頁面骨架已經建好（`tools/new_lecture.py --readings`）：`main` 的 `data-pdf` 是空的、`data-readings` 是篇數，meta 列的是 readings 頁。`p.fineprint` 的開頭是「本文取材自 CS2680 LX 的 readings 與下列來源」，照這個句型補完。
- 正文不寫「readings 列了…」「課程指定…」，理由和〈不提 slides 怎麼寫〉一樣。

## 2. `new-lecture-brief.md` 作廢的段落（以 `guide/STYLE_ARTICLE.md` 第 0、2 節為準）

- 不寫 `nav.map`。`head.html` 是 `header.part-head`（kicker「核心觀念」，不寫段號；h2；`p.lede`），接著就是 `<div class="ideas">`。各章怎麼排、哪幾章先讀寫在 `p.lede`。
- 不標「本文補的」。自己的推論仍然標「本文的判斷」「本文的推論」，寫在下判斷的那一句裡。
- **不放 `<strong>`**，導讀也不放。紅字由主線在可讀性審查之後標。`check_article.py` 對紅字數量的 warn 不用理。
- `section.tldr` 是「導讀」：用一個具體的案例帶出這一堂的問題與幾個判斷（STYLE_ARTICLE 第 2 節第 6 點，範例看 `docs/l12.html`、`docs/l15.html` 的導讀）。不寫「先看一個例子」這種開場句；前面的堂講過的觀念不重講。
- 沒有基礎題、進階題、動手試試、`STYLE_BASIC.md`、`#qset-*`：都不寫、不讀。題庫之後另做；值得出成整合題的練習列在回報。
- 最後一章是不編號的〈查閱〉（`h3` 寫「查閱：內容」，沒有 `span.idea-no`）。
- 章名與小標是 mind map 的節點（STYLE_ARTICLE 第 2 節〈標題是節點〉〈標題分兩層排〉）：概念名在前、用業界的詞，全形冒號後面接講它的哪一面。寫完跑 `python3 -I tools/outline.py lXX`、`outline.py lint lXX`、`outline.py lint lXX --width`。每個粗體小標的 `<p>` 要有 id（`i1-1` 這種）。
- 檢查的指令（沒有 PDF，所以不給 `--pages`、`--pdf`）：
  ```bash
  cd /home/claude/cs2680 && python3 -I tools/assemble_v7.py docs/lXX.html notes/lXX --base notes/lXX/base.html
  cd /home/claude/cs2680 && python3 -I tools/add_anchors.py docs/lXX.html
  cd /home/claude/cs2680 && python3 -I tools/check_article.py docs/lXX.html --fix-time     # 要 OK
  cd /home/claude/cs2680 && python3 -I tools/check_diagrams.py docs/lXX.html               # 要 OK
  cd /home/claude/cs2680 && python3 -I tools/check_glyphs.py docs/lXX.html                 # 要 OK
  cd /home/claude/cs2680 && python3 -I tools/find_figure_spots.py docs/lXX.html            # 逐條看一次
  cd /home/claude/cs2680 && python3 -I tools/shot_article.py docs/lXX.html                 # 截圖，一則訊息平行 Read 6 張
  ```
  `add_anchors.py`、`--fix-time` 會改 `docs/lXX.html`，重新 assemble 之後要再跑。
- marker 前綴：鍵帶字母的堂用 `l8cv-`、`l8dv-`、`l13bv-` 加圖名。
- 範本除了 `docs/l05.html`，多看一堂最近寫的（`docs/l12.html` 或 `docs/l15.html`）：導讀、lede、小標、圖和表的密度、〈查閱〉、原文出處、fineprint 的現行寫法都在那裡。

## 3. James 最近的回饋（寫的時候逐條對）

- **讀者是軟體工程師，不是 ML 研究員也不是資安研究員**（2026-12-20，他讀 L9 第 6 章：「難度跳很多…我自己是無法吸收」）。需要數學或專門背景才講得清楚的東西，只留直覺、一個小數字例子、一張圖；推導、證明、訓練細節不寫。寧可少講兩個方法，把留下來的每一個講到他能複述。
- **最大的痛點是比較弱的成員看不懂、沒有案例**（2026-11-11）。每一章先給一個具體的情境或例子（一封信、一段 tool 輸出、一份 config、一組數字），再講機制。
- **從第一性原理講，不敘述「誰怎麼做」**（STYLE_ARTICLE 第 0 節）：問題的性質 → 推出做法 → 代價與什麼時候選另一邊 → 最後才拿論文或產品當例子。「X 論文提出 Y，做法是 A、B、C」這種句子他只能背。
- **業界的詞優先**（RAG、prompt injection、sandbox、GQA…），不另取名字包裝；技術名詞直接用英文。
- **一段塞一堆數字他吸收不了**：數字不是重點就畫成圖，句子只留結論和要帶走的那一個數字。
- **看不懂通常是語句不順或某個詞缺 context，不是句子太長**：句子接順，名詞第一次出現就補來歷；不要為了短句切斷語氣。
- **精簡是砍支線**（STYLE_ARTICLE 第 0 節〈精簡〉九類），交稿前每一段做刪除測試。
- 長度目標 25–35 分鐘。超過 40 分鐘不要硬砍，在回報裡提出從哪裡拆成兩堂。

## 4. 回報

照 `new-lecture-brief.md` 的格式，另外加一段「讀到哪裡」：每一篇 reading 一行，寫用了／沒用、讀到摘要還是全文、沒用的理由。
