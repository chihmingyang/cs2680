#!/usr/bin/env python3
"""The scan path of a page: what a reader sees who only reads h3, <b> lead-ins and red marks (<strong>).

A red mark is the sentence James says aloud at that sub-heading when he teaches from the page (STYLE_ARTICLE 6c,
2026-12-28); it is also the one sentence of a section worth remembering when everything else is forgotten.
Reading only this path aloud, as a lecture script, is how to check that.

Red marks are placed AFTER the readability review (STYLE_ARTICLE 6c, skill mark-red): the review
rewrites sentences, so marks placed earlier end up on text that no longer exists. This script is the
gate and the working view for that step:

  1. gate    a group (tldr or chapter) whose review status is not ok is refused: review it first
             (tools/review_status.py). --force prints it anyway, for looking only.
  2. path    per group: the h3, then every <b> lead-in with the red marks that follow it.
             Say it top to bottom without the article: does it work as a lecture script?
  3. flags   - a <b> lead-in with no red mark before the next one (the question has no answer)
             - a red mark that leans on context (右邊、上圖、第 N 章、它、這兩個 …)
             - a red mark that is only a number (mark what the number means)
             - a red mark that repeats its <b> lead-in
             - a sub-heading with more than 2 marks, or more than 1 before the first sub-heading
             - more than RED_GAP units of running prose with no mark, figure or table (two topics under one heading?)
             Flags are hints for the person marking, not failures: a short section may need no mark.

Positions, and the per-section count (RedSections, red_limit), live in check_article.py. Moving <strong> does not change the reader-visible
text, so the review record (text hash) stays valid.

Usage:
  python3 -I tools/red_path.py l06b              # every group of the page
  python3 -I tools/red_path.py l06b i2 i3        # these groups
  python3 -I tools/red_path.py l06b --force      # skip the gate (read-only look)
  python3 -I tools/red_path.py --scan            # every lecture, one line each: how far from the rule (read-only)
Exit code 1 when a requested group is not reviewed (without --force).
"""
import argparse
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from check_article import RED_GAP, RedSections, red_limit  # noqa: E402
from review_pack import Node, chapters, parse, tldr_of  # noqa: E402
from review_status import checklist_version, groups_of, read_log  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
SKIP = {"details", "figure", "table", "pre", "svg", "script", "style", "nav", "aside", "figcaption"}
CONTEXT = re.compile(r"右邊|左邊|上圖|下圖|上表|下表|第 ?\d+ ?章|這兩|這三|這個|這種|這類|^它|^這")
NUM_ONLY = re.compile(r"^[\s\d.,%％倍分個元美題步行條$~–\-+×x約只剩到從是有了多少幾乎]+$")


def walk(n, out, in_li=False):
    """(kind, text) in reading order: h3, b (lead-in), red; red inside details is kind 'deep'."""
    for c in n.children:
        if not isinstance(c, Node):
            continue
        if c.tag == "details":
            for s in c.find_all(lambda x: x.tag == "strong"):
                out.append(("deep", s.text()))
            continue
        if c.tag in SKIP:
            continue
        if c.tag in ("h2", "h3"):
            out.append(("h3", c.text()))
        elif c.tag == "b":
            t = c.text().strip()
            # a lead-in that opens a paragraph is a section; one inside a list is a sub-item; a two-character
            # item name such as 「終點。」 counts when it ends a phrase (2026-12-28: the lecture script lost them)
            if len(t) >= 4 or (len(t) >= 2 and t[-1] in "。：？"):
                up, sub = c.parent, False
                while up is not None and up is not n:
                    sub = sub or up.tag == "li"
                    up = up.parent
                out.append(("sub" if sub or n.tag == "li" or in_li else "b", c.text()))
        elif c.tag == "strong":
            out.append(("red", c.text()))
        else:
            walk(c, out, in_li or c.tag == "li")


def status_of(page, html):
    cur, log, ver = groups_of(html), read_log(), checklist_version()
    st = {}
    for g, h in cur.items():
        r = log.get((page, g))
        st[g] = "沒審過" if r is None else "改過" if r[4] != h else "舊規則" if int(r[2]) != ver else "ok"
    return st


def scan():
    """One line per lecture, main prose only (tables, 查閱 and the tldr are not counted)."""
    print("堂        小節  紅字  沒有  太多  要拿掉  靠上下文  只有數字  重複小標  間隔太長  審查沒過的章")
    tot = [0] * 9
    for f in sorted((ROOT / "docs").glob("l[0-9]*.html")):
        html = f.read_text(encoding="utf-8")
        chs = RedSections(html).chapters
        if not any(x["reds"] for secs in chs.values() for x in secs):
            continue             # a stub that forwards, or an old draft
        row = [0] * 9
        for secs in chs.values():
            for k, x in enumerate(secs):
                n, lim = len(x["reds"]), red_limit(secs, k)
                row[0] += bool(k)
                row[1] += n
                row[2] += bool(k) and n == 0
                row[3] += n > lim
                row[4] += max(0, n - lim)
                row[5] += sum(bool(CONTEXT.search(r)) for r in x["reds"])
                row[6] += sum(bool(NUM_ONLY.match(r)) for r in x["reds"])
                row[7] += sum(len(r) >= 6 and r.rstrip("。") in x["title"] for r in x["reds"])
                row[8] += x["gap"] > RED_GAP
        st = {g: v for g, v in status_of(f.stem, html).items() if g in chs}
        bad = sum(v != "ok" for v in st.values())
        print(f"{f.stem:<9}" + "".join(f"{v:>{w}}" for v, w in zip(row, (5, 6, 6, 6, 7, 9, 9, 9, 9))) + f"{bad:>10}/{len(st)}")
        tot = [a + b for a, b in zip(tot, row)]
    print(f"{'合計':<7}" + "".join(f"{v:>{w}}" for v, w in zip(tot, (5, 6, 6, 6, 7, 9, 9, 9, 9))))
    return 0


def main():
    if "--scan" in sys.argv[1:]:
        return scan()
    ap = argparse.ArgumentParser()
    ap.add_argument("page")
    ap.add_argument("groups", nargs="*")
    ap.add_argument("--force", action="store_true")
    a = ap.parse_args()
    html = (ROOT / "docs" / f"{a.page}.html").read_text(encoding="utf-8")
    root = parse(html)
    sections = RedSections(html).chapters
    nodes = {}
    t = tldr_of(root)
    if t is not None:
        nodes["tldr"] = t
    for c in chapters(root):
        nodes[c.attrs.get("id", "?")] = c
    st = status_of(a.page, html)
    want = a.groups or list(nodes)
    blocked = [g for g in want if st.get(g) != "ok"]
    if blocked and not a.force:
        print(f"先做可讀性審查，再標紅字：{a.page} 的 " + "、".join(f"{g}（{st.get(g, '找不到')}）" for g in blocked))
        print(f"  python3 -I tools/review_pack.py docs/{a.page}.html --chapter {' '.join(blocked)} --prefix")
        print("  只想看現況：加 --force")
        want = [g for g in want if g not in blocked]
    for g in want:
        if g not in nodes:
            continue
        items = []
        walk(nodes[g], items)
        reds = [x for k, x in items if k == "red"]
        print(f"\n== {a.page} #{g}　審查 {st.get(g)}　紅字 {len(reds)}")
        flags, cur_b, cur_reds = [], None, 0

        def close():
            if cur_b is not None and cur_reds == 0:
                flags.append(f"小標後面沒有紅字：{cur_b[:30]}")
        for k, x in items:
            if k == "h3":
                print(f"  ## {x}")
            elif k == "b":
                close()
                cur_b, cur_reds = x, 0
                print(f"  ■ {x}")
            elif k == "sub":
                print(f"    · {x}")
            elif k == "red":
                cur_reds += 1
                print(f"      → {x}")
                if CONTEXT.search(x):
                    flags.append(f"靠上下文才懂（{CONTEXT.search(x).group()}）：{x[:30]}")
                if NUM_ONLY.match(x):
                    flags.append(f"只有數字，沒有意思：{x}")
                if cur_b and len(x) >= 6 and x.rstrip("。") in cur_b:
                    flags.append(f"重複小標：{x[:30]}")
            else:
                print(f"      （收合區塊）→ {x}")
        close()
        secs = sections.get(g, [])
        for k, x in enumerate(secs):
            n, lim = len(x["reds"]), red_limit(secs, k)
            if n > lim:
                flags.append(f"紅字太多（{n} 處，最多 {lim}）：{x['title'][:30] or '章開頭'}")
            if x["gap"] > RED_GAP:
                flags.append(f"紅字間隔太長（連續 {x['gap']} 字）：{x['title'][:30] or '章開頭'}")
        for f in flags:
            print(f"  ? {f}")
    return 1 if blocked and not a.force else 0


if __name__ == "__main__":
    sys.exit(main())
