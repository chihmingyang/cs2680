#!/usr/bin/env python3
"""Write the skeleton of a NEW v7 lecture page (2026-11-06; L9–L11 were the first).

Usage:
  python3 -I tools/new_lecture.py l09 --date 2026-10-19 --part "Part II" \
      --title "LLM 的結構與 serving 的帳" --en "Efficient LLM serving basics I: intro to LLMs" \
      --pdf 9_llm_serving_basics_1.pdf --pages 51
  # a lecture with two decks (L10): repeat --pdf / --pages; data-pdf is the first deck,
  # data-pages-total the sum, the meta row lists both
  python3 -I tools/new_lecture.py l10 ... --pdf 10_llm_serving_basics_2a.pdf --pages 41 --deck-date 10/21 \
      --pdf 10_llm_serving_basics_2b.pdf --pages 55 --deck-date 11/02
  # a lecture with no public slides, written from its readings page (2026-12-21: 10/14 and 11/16 were
  # student-led, readings only). The key may carry a letter (l08c): the page goes after the lesson
  # that sorts just before it. data-pdf is empty, data-pages-total 0, data-readings the number of readings.
  python3 -I tools/new_lecture.py l08c --date 2026-10-14 --part "Part I" --title "Agent Safety" \
      --en "Advanced agent design II: agent safety, self-evolving harness — agent safety" \
      --readings oct-14 --count 18 --note "學生主講，依 readings 寫"

What you get (docs/lXX.html; refuses to overwrite unless --force):
  head, topbar (← previous lecture, "LX / N"), this page's sidenav (built like add_lecture.py would),
  main[data-lecture][data-pdf][data-pages-total], lecture-head (eyebrow with「· 依想法重組」, h1, en-title, meta),
  placeholder tldr and #s-ideas, #wrap (原文出處, readmark; 動手試試 removed 2026-11-17),
  pager (← previous, 回總覽), fineprint, scripts. Copied from docs/l05.html, the v7 template.

Then write the fragments in notes/lXX/ (head.html, i1.html…, tldr.html, fineprint.html, and the whole
section wrap.html) and run tools/assemble_v7.py docs/lXX.html notes/lXX.
Wire it to the site last: add_lecture.py (WORKFLOW B5).
"""
import argparse
import html as H
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "docs"
sys.path.insert(0, str(Path(__file__).resolve().parent))
import add_lecture as al  # noqa: E402

E = 'target="_blank" rel="noopener"'


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("key")
    ap.add_argument("--date", required=True)
    ap.add_argument("--part", required=True)
    ap.add_argument("--title", required=True)
    ap.add_argument("--en", required=True)
    ap.add_argument("--pdf", action="append")
    ap.add_argument("--pages", action="append", type=int)
    ap.add_argument("--readings", help="readings page slug (oct-14) for a lecture with no public slides")
    ap.add_argument("--count", type=int, help="number of readings on that page")
    ap.add_argument("--note", help="extra eyebrow text, e.g. 學生主講，依 readings 寫")
    ap.add_argument("--deck-date", action="append", help="label per deck when there are two, e.g. 10/21")
    ap.add_argument("--force", action="store_true")
    a = ap.parse_args()
    key = a.key
    if not re.fullmatch(r"l\d\d[a-z]?", key):
        ap.error("key looks like l09 or l08c")
    no, lab = int(key[1:3]), al.label(key)
    if a.readings:
        if a.pdf or a.pages or not a.count:
            ap.error("--readings goes with --count, without --pdf / --pages")
        a.pdf, a.pages = [""], [0]
    elif not a.pdf or not a.pages or len(a.pdf) != len(a.pages):
        ap.error("one --pages per --pdf (or --readings SLUG --count N)")
    out = SITE / f"{key}.html"
    if out.exists() and not a.force:
        sys.exit(f"{out} exists (use --force)")
    tpl = (SITE / "l05.html").read_text(encoding="utf-8")
    before = [q for q in al.lecture_pages() if q.stem < key]
    prev = al.meta(before[-1])
    title, en = H.escape(a.title, quote=False), H.escape(a.en, quote=False)
    total = sum(a.pages)

    head = tpl[:tpl.index("</head>") + len("</head>")]
    head = re.sub(r"<title>.*?</title>", f"<title>L{lab} {title} · CS2680</title>", head)
    topbar = tpl[tpl.index('<header class="topbar">'):tpl.index("</header>") + len("</header>")]
    topbar = re.sub(r'(<nav class="lecnav" aria-label="講次">).*?(</nav>)',
                    rf'\1\n      <a href="{prev["key"]}.html" rel="prev">← L{prev["no"]}</a>\n'
                    rf'      <span class="here">L{lab} / {len(al.lecture_pages()) + 1}</span>\n    \2', topbar, flags=re.S)
    aside = tpl[tpl.index('<aside class="sidenav"'):tpl.index("</aside>") + len("</aside>")]
    readmark = re.search(r'[ \t]*<label class="readmark">.*?</label>\n', tpl).group(0)

    if a.readings:
        slides = (f'<li><span class="k">Readings</span><a href="https://cs2680.com/readings/{a.readings}.html" {E}>'
                  f'cs2680.com/readings/{a.readings} ↗</a></li>')
        pages = ""
    elif len(a.pdf) == 1:
        slides = f'<li><span class="k">Slides</span><a href="https://cs2680.com/slides/{a.pdf[0]}" {E}>{a.pdf[0]} ↗</a></li>'
        pages = str(a.pages[0])
    else:
        # one li per deck: two links in one li overflow the 390px layout (L10, 2026-11-06).
        # --deck-date gives each deck's date for its label; without it the labels are Slides 1, Slides 2
        labels = a.deck_date or [str(i) for i in range(1, len(a.pdf) + 1)]
        slides = "\n      ".join(f'<li><span class="k">Slides {d}</span><a href="https://cs2680.com/slides/{p}" {E}>{p} ↗</a></li>'
                                 for d, p in zip(labels, a.pdf))
        pages = f"{total}（" + "、".join(f"{p.rsplit('_', 1)[-1].split('.')[0]} {n}" for p, n in zip(a.pdf, a.pages)) + "）"
    url = f"https://chihmingyang.github.io/cs2680/{key}.html"
    rd = f' data-readings="{a.count}"' if a.readings else ""
    pages_li = (f'<li><span class="k">篇數</span>{a.count}（沒有公開 slides）</li>' if a.readings
                else f'<li><span class="k">頁數</span>{pages}</li>')
    note = f" · {H.escape(a.note, quote=False)}" if a.note else ""
    src = "的 readings" if a.readings else "的 slides"
    s = f"""{head}
<body>
{topbar}

<div class="shell">

{aside}
<div class="sn-scrim" hidden></div>
<main class="page gutter article" data-lecture="{key}" data-format="article" data-pdf="{a.pdf[0]}" data-pages-total="{total}"{rd}>
  <header class="lecture-head">
    <p class="eyebrow">Lecture {key[1:]} · {a.date} · {a.part} · 依想法重組{note}</p>
    <h1>{title}</h1>
    <p class="en-title">{en}</p>
    <ul class="meta">
      {slides}
      {pages_li}
      <li><span class="k">閱讀</span><span class="read-time">約 1 分鐘</span></li>
      <li><span class="k">註</span><span class="deep-time">約 1 分鐘</span>，收合</li>
      <li><span class="k">全部展開</span><span class="full-time">約 1 分鐘</span></li>
    </ul>
  </header>

  <section class="tldr" aria-labelledby="tldr-h">
    <h2 class="label" id="tldr-h">導讀</h2>
    <p class="thesis">（待寫）</p>
    <ul class="core">
      <li><span><b>（待寫）</b></span></li>
    </ul>
  </section>

  <div class="layout">
    <div class="content">
      <section class="part" id="s-ideas">
        <header class="part-head">
          <p class="kicker">核心觀念</p>
          <h2>（待寫）</h2>
          <p class="lede">（待寫）</p>
        </header>
        <div class="ideas">
          <div class="idea" id="i1">
            <h3><span class="idea-no">1</span>（待寫）</h3>
            <div class="prose"><p>（待寫）</p></div>
          </div>
        </div>
      </section>

      <!-- ===================== 原文出處 ===================== -->
      <section class="wrap" id="wrap" aria-label="原文出處">
        <p class="kicker">原文出處</p>
        <h2>原文出處</h2>
        <p class="rg-intro">（待寫）</p>
        <ol class="rg rg-src">
        </ol>

{readmark}      </section>

      <nav class="pager" aria-label="上一堂與總覽">
        <a class="prev" href="{prev["key"]}.html"><span>← 上一堂 L{prev["no"]}</span>{H.escape(prev["title"], quote=False)}</a>
        <a class="next" href="index.html"><span>回總覽 →</span>CS2680 觀念導讀</a>
      </nav>
      <p class="fineprint">本文取材自 CS2680 L{lab} {src}與下列來源，但不照 slides 的順序；標明「本文」的段落是本文的判斷，不代表講者。原始 slides 與課程內容的版權屬於 Juncheng Yang 與 Harvard CS2680。（待寫：來源）</p>
    </div>
  </div>
</main>
</div>
<script src="app.js?v=20261220a"></script>
<script src="code.js"></script>
</body>
</html>
"""
    out.write_text(s, encoding="utf-8")
    # this page's own sidenav, the way add_lecture.py builds it
    lecs = al.lectures()
    s = al.rebuild_sidenav(out.name, out.read_text(encoding="utf-8"), lecs, key)
    out.write_text(s, encoding="utf-8")
    print(f"wrote {out.relative_to(ROOT)} ({len(s):,} bytes). Next: fragments in notes/{key}/, then "
          f"python3 -I tools/assemble_v7.py docs/{key}.html notes/{key}")


if __name__ == "__main__":
    main()
