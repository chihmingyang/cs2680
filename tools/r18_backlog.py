#!/usr/bin/env python3
"""The backlog of paragraphs that carry too many numbers (R18), ranked.

check_article.py warns on a <p> with more than 5 numbers and FAILS on one with 10 or more, unless
the page still has old debt recorded in guide/r18_backlog.tsv (page, how many such paragraphs it is
allowed). The allowance can only go down: fix a paragraph, run `ratchet`, commit the file.

Why (2026-12-24): L7 6.2 carried 14 numbers for six weeks. The warn was printed on every run, one of
111 across the site, and nothing ranked them or stopped a push.

Usage:
  python3 -I tools/r18_backlog.py list            # every paragraph with 10+ numbers, worst first
  python3 -I tools/r18_backlog.py list --all      # … with more than 5 (the warn level)
  python3 -I tools/r18_backlog.py ratchet         # lower each page's allowance to what is left; never raises
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from check_article import NUM_HARD, NUM_LIMIT, R18_BACKLOG, number_load  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
HEADER = "# page\tallowed paragraphs with 10+ numbers (only goes down: tools/r18_backlog.py ratchet)\n"


def scan(floor):
    out = []
    for f in sorted((ROOT / "docs").glob("l*.html")):
        for line, n, txt in number_load(f.read_text(encoding="utf-8")):
            if n >= floor:
                out.append((n, f.stem, line, txt))
    return sorted(out, key=lambda x: (-x[0], x[1], x[2]))


def read():
    rows = {}
    if R18_BACKLOG.exists():
        for line in R18_BACKLOG.read_text(encoding="utf-8").splitlines():
            f = line.split("\t")
            if len(f) >= 2 and f[1].isdigit():
                rows[f[0]] = int(f[1])
    return rows


def main():
    cmd = sys.argv[1] if len(sys.argv) > 1 else "list"
    if cmd == "list":
        rows = scan(NUM_LIMIT + 1 if "--all" in sys.argv else NUM_HARD)
        for n, page, line, txt in rows:
            print(f"{n}\t{page}:{line}\t{txt[:44]}")
        pages = {}
        for _, page, _, _ in rows:
            pages[page] = pages.get(page, 0) + 1
        print(f"{len(rows)} 段：" + "、".join(f"{k} {v}" for k, v in sorted(pages.items())))
    elif cmd == "ratchet":
        now = {}
        for _, page, _, _ in scan(NUM_HARD):
            now[page] = now.get(page, 0) + 1
        old = read()
        new = {p: min(a, now.get(p, 0)) for p, a in old.items()}
        new = {p: a for p, a in new.items() if a > 0}
        R18_BACKLOG.write_text(HEADER + "".join(f"{p}\t{a}\n" for p, a in sorted(new.items())), encoding="utf-8")
        for p in sorted(old):
            if new.get(p, 0) != old[p]:
                print(f"{p}: {old[p]} → {new.get(p, 0)}")
        print(f"舊帳剩 {sum(new.values())} 段（{len(new)} 頁）")
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main()
