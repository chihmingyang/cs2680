#!/usr/bin/env python3
"""Write the skeleton of a NEW v7 lecture page (2026-11-06; L9–L11 were the first).

Usage:
  python3 -I tools/new_lecture.py l16 --title "Request Routing"

  The key is only the file name. It may carry a letter (l08c). Put it in GROUPS and SHORT of tools/course.py
  first: the sidenav, the prev/next links and the eyebrow come from there.

What you get (docs/lXX.html; refuses to overwrite unless --force):
  head, topbar, this page's sidenav (built like add_lecture.py would), main[data-lecture] with an empty data-pdf,
  lecture-head (eyebrow, h1, reading times), placeholder tldr and #s-ideas, #wrap (原文出處, readmark), pager,
  fineprint, scripts. Copied from docs/l05.html, the v7 template.

  No course shell (2026-12-24 James): no slides or readings link, no page count, no English course title, no
  copyright line. The fineprint opens with one link to the home page's 〈來源〉. The options that filled those
  (--en, --date, --pdf, --pages, --deck-date, --readings, --count, --note) are gone.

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
import course as C  # noqa: E402


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("key")
    ap.add_argument("--title", required=True)
    ap.add_argument("--force", action="store_true")
    a = ap.parse_args()
    key = a.key
    if not re.fullmatch(r"l\d\d[a-z]?", key):
        ap.error("key looks like l09 or l08c")
    if key not in C.SHORT:
        sys.exit(f"add {key} to GROUPS and SHORT in tools/course.py first (which limit does it answer? main or 選讀?)")
    out = SITE / f"{key}.html"
    if out.exists() and not a.force:
        sys.exit(f"{out} exists (use --force)")
    tpl = (SITE / "l05.html").read_text(encoding="utf-8")
    title = H.escape(a.title, quote=False)

    head = tpl[:tpl.index("</head>") + len("</head>")]
    head = re.sub(r"<title>.*?</title>", f"<title>{title} · Modern AI Systems</title>", head)
    topbar = tpl[tpl.index('<header class="topbar">'):tpl.index("</header>") + len("</header>")]
    aside = tpl[tpl.index('<aside class="sidenav"'):tpl.index("</aside>") + len("</aside>")]
    readmark = re.search(r'[ \t]*<label class="readmark">.*?</label>\n', tpl).group(0)
    # copied, not typed here: a fixed ?v= goes stale and the new page loads an old cached app.js (2026-12-24)
    scripts = "\n".join(re.findall(r'<script src="[^"]+"></script>', tpl))

    s = f"""{head}
<body>
{topbar}

<div class="shell">

{aside}
<div class="sn-scrim" hidden></div>
<main class="page gutter article" data-lecture="{key}" data-format="article" data-pdf="" data-pages-total="0">
  <header class="lecture-head">
    <p class="eyebrow"></p>
    <h1>{title}</h1>
    <ul class="meta">
      <li><span class="k">閱讀</span><span class="read-time">約 1 分鐘</span></li>
      <li><span class="k">註</span><span class="deep-time">約 1 分鐘</span>，收合</li>
      <li><span class="k">全部展開</span><span class="full-time">約 1 分鐘</span></li>
    </ul>
  </header>

  <section class="tldr tldr-case" aria-labelledby="tldr-h">
    <div class="tldr-row">
      <div class="tldr-text">
        <h2 class="label" id="tldr-h">導讀</h2>
        <p class="thesis">（待寫：案例）</p>
        <p class="thesis tldr-turn">（待寫：出乎意料的那一句）</p>
      </div>
      <figure class="diagram tldr-fig">
        <div class="scroll">
          <svg viewBox="0 0 304 200" role="img" aria-label="（待畫：案例的結果）"></svg>
        </div>
        <figcaption>（待寫）</figcaption>
      </figure>
    </div>
    <div class="tldr-ask">
      <p class="label">這堂回答的問題</p>
      <p class="thesis">（待寫）</p>
    </div>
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

      <nav class="pager" aria-label="上一堂與下一堂"></nav>
      <p class="fineprint">本站的骨架與版權說明集中寫在<a href="index.html#source-h">首頁〈來源〉</a>。標明「本文」的段落是本站的判斷。（待寫：這一堂的但書與外部來源）</p>
    </div>
  </div>
</main>
</div>
{scripts}
</body>
</html>
"""
    out.write_text(s, encoding="utf-8")
    # sidenav, top nav, eyebrow and pager come from course.py, the way add_lecture.py writes them
    lecs = al.lectures()
    s = al.synced(out, out.read_text(encoding="utf-8"), lecs, key)
    out.write_text(s, encoding="utf-8")
    print(f"wrote {out.relative_to(ROOT)} ({len(s):,} bytes). Next: fragments in notes/{key}/, then "
          f"python3 -I tools/assemble_v7.py docs/{key}.html notes/{key}")


if __name__ == "__main__":
    main()
