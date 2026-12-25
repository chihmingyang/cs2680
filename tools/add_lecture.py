#!/usr/bin/env python3
"""Wire the lesson pages into the site: sidenav, prev/next, position numbers, home page.

The reading order lives in tools/course.py (2026-12-23). File names are fixed codes; the reader sees
the position on the main path (1–16) or 選讀, never "L4b".

Usage:
  python3 -I tools/add_lecture.py docs/l16.html --sum "一句話摘要（首頁用）"   # new page: add it to course.py first
  python3 -I tools/add_lecture.py --sync-order # after editing course.py (or a title / read time): rewrite every
                                               # page's sidenav, top nav, pager, eyebrow and the home page list
  python3 -I tools/add_lecture.py --check      # do the same in memory, write nothing, report pages that would
                                               # change, and v7 pages whose own block no longer matches their chapters
  python3 -I tools/add_lecture.py --sync-own   # rewrite those own blocks (assemble_v7.v7_secs)

Everything else is read from the page: main[data-lecture], h1 in header.lecture-head, span.read-time.
The one-line summaries live in index.html itself (span.sum of each row) and are kept.
"""
import argparse
import html as H
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import course as C  # noqa: E402

SITE = Path(__file__).resolve().parent.parent / "docs"


def read(p):
    return p.read_text(encoding="utf-8")


def text(fragment):
    return H.unescape(re.sub(r"<[^>]+>", "", fragment)).strip()


def meta(path):
    s = read(path)
    m = re.search(r'<main[^>]*data-lecture="(l\d\d[a-z]?)"[^>]*>', s)
    if not m:
        return None
    head = s[s.index("<header class=\"lecture-head\">"):]
    return {
        "key": m.group(1),
        "no": C.number(m.group(1)),
        "title": text(re.search(r"<h1>(.*?)</h1>", head, re.S).group(1)),
        "read": re.search(r'<span class="read-time">約 (\d+) 分鐘</span>', s).group(1),
        "path": path,
    }


def lecture_pages():
    return sorted(p for p in SITE.glob("l[0-9][0-9]*.html") if re.fullmatch(r"l\d\d[a-z]?\.html", p.name))


def lectures():
    out = [meta(p) for p in lecture_pages()]
    out = [m for m in out if m]
    missing = {m["key"] for m in out} ^ set(C.ORDER)
    if missing:
        sys.exit(f"tools/course.py and docs/ disagree about: {sorted(missing)}")
    return sorted(out, key=lambda m: C.POS[m["key"]])


def sn_name(m):
    """Number and title cells of one sidenav row. 選讀 leaves the number cell empty, so the left edge holds
    numbers only, and says 選讀 in small type after the title; styles.css dims the row from the empty cell.
    <small>, not <span>: rebuild_sidenav matches the title up to the first </span>."""
    opt = "" if m["no"] else ' <small class="sn-opt">選讀</small>'
    return (f'<span class="sn-no">{m["no"] or ""}</span>'
            f'<span class="sn-t">{H.escape(m["title"], quote=False)}{opt}</span>')


def row(m, here_block=None):
    if here_block:
        return here_block
    return (f'<li class="sn-lec"><a class="sn-row" href="{m["key"]}.html">{sn_name(m)}<span class="sn-ck" data-read-key="{m["key"]}" '
            f'title="已讀" hidden>✓</span></a></li>')


def sec(href, n, label, short=None, extra=""):
    short = short or label
    return (f'<li><a class="sn-sec" href="#{href}" data-spy data-short="{short}"><span class="sn-n">{n}</span>'
            f'<span class="sn-t">{label}</span>{extra}</a>')


def subs(items):
    if not items:
        return ""
    return '<ol class="sn-subs">' + "".join(f'<li><a class="sn-sub" href="#{i}">{t}</a></li>' for i, t in items) + "</ol>"


def section_html(s, sid):
    i = s.find(f'id="{sid}"')
    j = s.find("</section>", i)
    return s[i:j]


def here_block(m):
    """Expanded sidenav block for a lecture page, built from its own sections."""
    s = read(m["path"])
    hdr = (f'<li class="sn-lec is-here"><a class="sn-row" href="{m["key"]}.html" aria-current="page">'
           f'{sn_name(m)}'
           f'<span class="sn-ck" data-read-key="{m["key"]}" title="已讀" hidden>✓</span></a><ol class="sn-secs">')
    if 'id="s-arch"' not in s:
        # 2026-11-06: v7 pages (no 架構 section) get the same block assemble_v7.py builds, so a new
        # lecture needs no second assemble run after wiring
        sys.path.insert(0, str(Path(__file__).resolve().parent))
        import assemble_v7
        return hdr + assemble_v7.v7_secs(s) + "</ol></li>"
    ideas = section_html(s, "s-ideas")
    idea_items, starts, ends = [], [], []
    for iid, h3 in re.findall(r'<div class="idea" id="(i\d+)">\s*<h3>(.*?)</h3>', ideas, re.S):
        h3 = re.sub(r'<span class="idea-no">.*?</span>', "", h3, flags=re.S)  # 2026-10-27: L4 numbers its chapters
        idea_items.append((iid, re.sub(r"\s*<a class=\"ref\".*", "", h3, flags=re.S).strip()))
        for a, b in re.findall(r"p\.(\d+)(?:–(\d+))?", text(re.search(r'<a class="ref"[^>]*>(.*?)</a>', h3, re.S).group(1)) if 'class="ref"' in h3 else ""):
            starts.append(int(a)); ends.append(int(b or a))
    span = f'<span class="sn-p">p.{min(starts)}–{max(ends)}</span>' if starts else ""
    bg = section_html(s, "s-background")
    terms = [(tid, re.sub(r"<small>.*?</small>", "", dt, flags=re.S).strip())
             for tid, dt in re.findall(r'<div id="(t\d+)">\s*<dt>(.*?)</dt>', bg, re.S)]
    by = section_html(s, "s-beyond")
    beyond = [(xid, re.sub(r"\s*<a class=\"ref\".*", "", h3, flags=re.S).strip())
              for xid, h3 in re.findall(r'<div class="idea" id="(x\d+)">\s*<h3>(.*?)</h3>', by, re.S)]
    has_beyond = 'id="s-beyond"' in s  # 2026-10-26: L4 folded 延伸思考 into the chapters; later sections renumber
    has_bg = 'id="s-background"' in s  # 2026-10-27: L4 merged 觀念補充 into the chapters (details.note); later sections renumber
    k = 3 + (1 if has_bg else 0) + (1 if has_beyond else 0)
    parts = [
        sec("tldr-h", "", "先看這裡") + "</li>",
        sec("s-arch", "1", "架構") + "</li>",
        sec("s-ideas", "2", "核心觀念", extra=span) + subs(idea_items) + "</li>",
    ]
    if has_bg:
        parts.append(sec("s-background", "3", "觀念補充") + subs(terms) + "</li>")
    if has_beyond:
        parts.append(sec("s-beyond", str(k - 1), "延伸思考") + subs(beyond) + "</li>")
    parts += [
        sec("wrap", str(k), "原文出處") + "</li>",  # 2026-11-09: 問題討論 removed; 2026-11-17: 動手試試 removed
    ]
    return (f'<li class="sn-lec is-here"><a class="sn-row" href="{m["key"]}.html" aria-current="page">'
            f'{sn_name(m)}'
            f'<span class="sn-ck" data-read-key="{m["key"]}" title="已讀" hidden>✓</span></a>'
            f'<ol class="sn-secs">{"".join(parts)}</ol></li>')


def rebuild_sidenav(page_name, s, lecs, new_key):
    a = s.find('<aside class="sidenav"')
    b = s.find("</aside>", a)
    if a < 0:
        return s
    nav = s[a:b]
    lines = nav.split("\n")
    # keep this page's own expanded block, unless it is the new page (built fresh)
    own = {}
    for ln in lines:
        m = re.match(r'<li class="sn-lec is-here"><a class="sn-row(?: plain)?" href="([\w.]+)"', ln)
        if m:
            own[m.group(1)] = ln
    head_end = next(i for i, ln in enumerate(lines) if ln.startswith('<p class="sn-label">'))
    tail_start = max(i for i, ln in enumerate(lines) if ln == "</nav>")
    by = {m["key"]: m for m in lecs}
    body = []
    for limit, _, main, opt in C.GROUPS:
        body.append(f'<p class="sn-label">{limit}</p>')
        body.append('<ol class="sn-list">')
        for m in [by[k] for k in main + opt]:
            fn = f'{m["key"]}.html'
            if fn == page_name:
                ln = here_block(m) if (m["key"] == new_key or fn not in own) else own[fn]
                # title and number of the page's own row follow the page, its section list is kept
                ln = re.sub(r'<span class="sn-no">.*?</span><span class="sn-t">.*?</span>',
                            lambda _: sn_name(m),
                            ln, count=1)
                body.append(ln)
            else:
                body.append(row(m))
        body.append("</ol>")
    out = "\n".join(lines[:head_end] + body + lines[tail_start:])
    return s[:a] + out + s[b:]


def sync_page(m, s, by):
    """Top nav, pager and eyebrow of one lesson page, from course.py."""
    key = m["key"]
    prev, nxt = C.neighbours(key)
    esc = lambda k: H.escape(by[k]["title"], quote=False)  # noqa: E731
    limit = C.GROUPS[C.group_no(key) - 1][0]
    nav = []
    if prev:
        nav.append(f'<a href="{prev}.html" rel="prev" title="上一堂：{H.escape(by[prev]["title"])}">← {by[prev]["no"]}</a>')
    nav.append(f'<span class="here">{m["no"]} / {len(C.MAIN)}</span>' if m["no"] else '<span class="here">選讀</span>')
    if nxt:
        nav.append(f'<a href="{nxt}.html" rel="next" title="下一堂：{H.escape(by[nxt]["title"])}">{by[nxt]["no"]} →</a>')
    s = re.sub(r'(<nav class="lecnav" aria-label="講次">).*?(</nav>)',
               lambda x: x.group(1) + "".join("\n      " + a for a in nav) + "\n    " + x.group(2), s, count=1, flags=re.S)
    back = "主線" if not m["no"] else "上一堂"
    fwd = "主線下一堂" if not m["no"] else "下一堂"
    p = [f'<a class="prev" href="{prev}.html"><span>← {back} {by[prev]["no"]}</span>{esc(prev)}</a>' if prev else
         '<a class="prev" href="index.html"><span>← 回首頁</span>所有講次</a>',
         f'<a class="next" href="{nxt}.html"><span>{fwd} {by[nxt]["no"]} →</span>{esc(nxt)}</a>' if nxt else
         '<a class="next" href="index.html"><span>回首頁 →</span>所有講次</a>']
    group = C.GROUPS[C.group_no(key) - 1]
    if key == group[2][-1] and group[3]:   # the last main lesson of a group offers the group's 選讀
        p.append('<p class="pager-note">選讀：' + "、".join(f'<a href="{k}.html">{esc(k)}</a>' for k in group[3]) + "</p>")
    s = re.sub(r'<nav class="pager" aria-label="[^"]*">.*?</nav>',
               lambda _: '<nav class="pager" aria-label="上一堂與下一堂">' + "".join("\n        " + a for a in p) + "\n      </nav>",
               s, count=1, flags=re.S)
    no = f'第 {m["no"]} 堂' if m["no"] else "選讀"
    s = re.sub(r'<p class="eyebrow">.*?</p>', lambda _: f'<p class="eyebrow">{no} · {limit}</p>', s, count=1, flags=re.S)
    return re.sub(r"<title>.*?</title>", lambda _: f'<title>{H.escape(m["title"], quote=False)} · Modern AI Systems</title>', s, count=1)


def hours(keys, by):
    return f'{round(sum(int(by[k]["read"]) for k in keys) / 30) / 2:g}'


def sync_index(s, by, new_sum=None):
    """The home page list between the course-list markers; the summaries already on the page are kept."""
    sums = dict(re.findall(r'<a class="row" href="(l\d\d[a-z]?)\.html">.*?<span class="sum">(.*?)</span>', s))
    sums.update(new_sum or {})
    out = []
    for n, (limit, so, main, opt) in enumerate(C.GROUPS, 1):
        out.append(f'    <h3 class="grp" id="g{n}">{limit}<small>{so}</small></h3>\n    <ol class="leclist">')
        for k in main + opt:
            m = by[k]
            cls = "" if m["no"] else ' class="opt"'
            out.append(f'      <li{cls}><a class="row" href="{k}.html"><span class="no">{m["no"] or "選讀"}</span>'
                       f'<span class="t">{H.escape(m["title"], quote=False)}</span><span class="sum">{sums[k]}</span>'
                       f'<span class="side"><span>約 {m["read"]} 分</span><span class="pill" data-read-key="{k}" hidden>已讀</span></span></a></li>')
        out.append("    </ol>")
    s = re.sub(r"(<!-- course-list -->\n).*?(    <!-- /course-list -->)", lambda x: x.group(1) + "\n".join(out) + "\n" + x.group(2), s, flags=re.S)
    s = re.sub(r'<b data-main>.*?</b>', f'<b data-main>主線 {len(C.MAIN)} 堂，約 {hours(C.MAIN, by)} 小時</b>', s)
    return re.sub(r'<b data-opt>.*?</b>', f'<b data-opt>選讀 {len(C.OPTIONAL)} 堂，約 {hours(C.OPTIONAL, by)} 小時</b>', s)


def synced(p, s, lecs, new_key=None, new_sum=None):
    by = {m["key"]: m for m in lecs}
    s = rebuild_sidenav(p.name, s, lecs, new_key)
    if p.name == "index.html":
        return sync_index(s, by, new_sum)
    return sync_page(by[p.stem], s, by) if p.stem in by else s


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("page", nargs="?")
    ap.add_argument("--sum")
    ap.add_argument("--check", action="store_true")
    ap.add_argument("--sync-own", action="store_true", help="rebuild each v7 page's own sidenav block from its chapters")
    ap.add_argument("--sync-order", action="store_true", help="write the order of course.py into every page")
    a = ap.parse_args()
    lecs = lectures()
    if a.check or a.sync_own:
        import assemble_v7
        changed, stale = [], []
        for p in sorted(SITE.glob("*.html")):
            s = read(p)
            if synced(p, s, lecs) != s:
                changed.append(p.name)
            # 2026-11-16: a v7 page's own block must match its chapters and 小標 (edits to a 小標
            # used to leave the sidenav behind). Fix: python3 -I tools/add_lecture.py --sync-own
            if 'class="sn-lec is-here"' in s and 'id="s-ideas"' in s and 'id="s-arch"' not in s:
                new, old = assemble_v7.sidenav_line(s)
                if new != old:
                    stale.append(p.name)
                    if a.sync_own:
                        p.write_text(s.replace(old, new), encoding="utf-8")
        print("sidenav would change in: " + (", ".join(changed) if changed else "nothing (in sync)"))
        if changed:
            print("fix: python3 -I tools/add_lecture.py --sync-order")
        if stale:
            print(("own sidenav block rebuilt in: " if a.sync_own else
                   "own sidenav block out of date in (run --sync-own): ") + ", ".join(stale))
        sys.exit(1 if changed or (stale and not a.sync_own) else 0)
    new_key = new_sum = None
    if not a.sync_order:
        if not a.page or not a.sum or Path(a.page).resolve().parent != SITE:
            ap.error("give docs/lXX.html and --sum, or --sync-order")
        new_key = Path(a.page).stem
        new_sum = {new_key: H.escape(a.sum, quote=False)}
    touched = []
    for p in sorted(SITE.glob("*.html")):
        s0 = read(p)
        s = synced(p, s0, lecs, new_key, new_sum)
        if s != s0:
            p.write_text(s, encoding="utf-8")
            touched.append(p.name)
    print("changed: " + (", ".join(touched) if touched else "nothing"))


if __name__ == "__main__":
    main()
