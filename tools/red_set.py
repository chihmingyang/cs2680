#!/usr/bin/env python3
"""重標紅字：給一份清單「這個小標最後要留哪幾處」，拿掉那個小標原本的 <strong>，放上清單上的。一個字都不改。

用法：
  python3 -I tools/red_set.py docs/lXX.html --dump [i1 i2 …]        # 印每個小標的正文，現有的紅字用 ⟦⟧ 包起來
  python3 -I tools/red_set.py docs/lXX.html picks.json              # 試跑：列出加、拿掉、留著的
  python3 -I tools/red_set.py docs/lXX.html picks.json --write      # 全部 ok 才寫檔

picks.json：{"i1": ["章開頭要標的短語"], "i1-1": ["短語", "第二處"], "i1-2": [], "i3-7+1": ["…"], "#n-hook": ["…"]}
  鍵   iN      第一個小標之前的章開頭（整章沒有小標時就是整章）
       iN-M    p#iN-M 開頭的那一節
       iN-M+k  那一節裡第 k 個 p.h-minor 開頭的部分
       #id     查閱區塊 details.gloss#id（表的格子不算，另外用 red_add.py 標）
  值   讀者看到的文字，照 --dump 印的一字不差，不含 ⟦⟧；空的 list 是「這一節不標」
  沒列到的小標不動。導讀、表的格子、James 用網頁編輯器標的 var(--key) span 都不動。

為什麼有這支：2026-12-25 紅字的規則從依字數改成每個小標 1 處、最多 2 處（STYLE_ARTICLE 6c），多數小標要拿掉幾處、
換一處；red_add.py 只會加。清單只認文字，不認行號：別的 session 改了頁面，同一份清單再跑一次，只有文字真的變了的那幾條會 FAIL。
"""
import html as H
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from check_article import RED_LONG, RED_MAX, SUBHEAD, VOID, units  # noqa: E402

TOK = re.compile(r"<!--.*?-->|<[^>]+>|&#?\w+;|[^<&]|[<&]", re.S)
TAG = re.compile(r"<(/?)([a-zA-Z0-9]+)")
SKIP = {"pre", "figure", "table", "svg", "summary", "h2", "h3", "nav", "script", "style"}
BAD = {"strong", "b", "a", "code", "summary", "figcaption", "th"}
BLOCK = {"p", "li", "dd"}


def attr(tag, name):
    m = re.search(rf'\b{name}="([^"]*)"', tag)
    return m.group(1) if m else ""


def scan(src):
    """{key: {"title", "chars": [(char, raw start, raw end, block no., is title, is red)], "strongs": [(open, close)]}}"""
    end = src.find('<script type="application/json" id="quiz"')
    secs, stack, chap, cur, gloss, block, minor = {}, [], None, None, None, 0, 0
    pos = src.find('<div class="idea')
    for m in TOK.finditer(src, max(pos, 0), end if end > 0 else len(src)):
        t, a, b = m.group(), m.start(), m.end()
        g = TAG.match(t)
        if t.startswith("<!--"):
            continue
        if g:
            close, name = g.group(1), g.group(2).lower()
            if name in VOID or t.endswith("/>"):
                continue
            if close:
                while stack:
                    s = stack.pop()
                    if s["name"] == "strong" and s.get("key"):
                        secs[s["key"]]["strongs"].append((s["at"], (a, b)))
                    if s.get("chap"):
                        chap = cur = None
                    if s.get("gloss"):
                        gloss = None
                    if s["name"] == name:
                        break
                continue
            s = {"name": name, "at": (a, b)}
            cls = attr(t, "class").split()
            if name == "div" and "idea" in cls:
                chap = cur = attr(t, "id")
                s["chap"], minor = True, 0
                secs[cur] = {"title": "", "chars": [], "strongs": []}
            elif name == "details" and gloss is None and chap:
                gloss = "#" + (attr(t, "id") or f"{chap}-details-{a}") if "gloss" in cls else "-"
                s["gloss"] = True
                if gloss != "-":
                    secs[gloss] = {"title": "", "chars": [], "strongs": []}
            elif name == "p" and chap and gloss is None and not any(x["name"] in SKIP for x in stack):
                if SUBHEAD.match(attr(t, "id")):
                    cur, minor = attr(t, "id"), 0
                    secs[cur] = {"title": "", "chars": [], "strongs": []}
                elif "h-minor" in cls:
                    minor += 1
                    cur = cur.split("+")[0] + f"+{minor}"
                    secs[cur] = {"title": "", "chars": [], "strongs": []}
            if name in BLOCK:
                block += 1
            stack.append(s)
            key = gloss or cur
            if name == "strong" and key and key != "-" and not any(x["name"] in SKIP for x in stack):
                s["key"] = key
            continue
        key = gloss or cur
        if not key or key == "-" or any(x["name"] in SKIP for x in stack) or not any(x["name"] in BLOCK for x in stack):
            continue
        names = [x["name"] for x in stack]
        secs[key]["chars"].append((H.unescape(t), a, b, block, "b" in names, "strong" in names))
    for s in secs.values():
        head = []
        for c in s["chars"]:
            if not c[4]:
                break
            head.append(c[0])
        s["title"] = "".join(head)
    return secs


def dump(secs, want):
    for k, s in secs.items():
        ch = k if k.startswith("#") else k.split("-")[0]
        if want and ch not in want and k not in want:
            continue
        if not s["chars"]:
            continue
        out, red, blk = [], False, None
        for c, _, _, b, _, r in s["chars"]:
            if red and (not r or b != blk):
                out.append("⟧")
                red = False
            if blk is not None and b != blk:
                out.append("\n  ")
            if r and not red:
                out.append("⟦")
                red = True
            blk = b
            out.append(" " if c.isspace() else c)
        text = re.sub(r" {2,}", " ", "".join(out) + ("⟧" if red else ""))
        text = "\n".join("  " + x.strip() for x in text.split("\n") if x.strip())
        print(f"\n[{k}]　{units(text)} 字，現有紅字 {len(s['strongs'])}\n{text}")


def locate(sec, mark, src):
    """(raw start, raw end) of the visible text `mark` in a section, or a reason why not"""
    norm = [(re.sub(r"\s", " ", c[0]), c) for c in sec["chars"]]
    flat, idx = [], []
    for ch, c in norm:                      # collapse runs of white space the way a browser does
        if ch == " " and flat and flat[-1] == " ":
            continue
        flat.append(ch)
        idx.append(c)
    text = "".join(flat)
    if any(len(x) != 1 for x in flat):
        return "正文有一個字元對到多個字元的 entity"
    n = text.count(mark)
    if n != 1:
        return "找不到這段文字" if n == 0 else f"出現 {n} 次，加長到只出現一次"
    i = text.index(mark)
    first, last = idx[i], idx[i + len(mark) - 1]
    if first[3] != last[3]:
        return "跨了兩段"
    a, b = first[1], last[2]
    for _ in range(4):                      # take in a whole <a> or <code> when the mark ends inside one
        inner = [(m.group(1), m.group(2).lower()) for m in TAG.finditer(src, a, b) if m.group(2).lower() not in ("strong", "br", "img")]
        depth = low = 0
        for close, _n in inner:
            depth += -1 if close else 1
            low = min(low, depth)
        if low == 0 and depth == 0:
            break
        left = re.search(r"<(?!/)[^>]+>(?:</?strong>)*$", src[:a])
        right = re.match(r"(?:</?strong>)*</[^>]+>", src[b:])
        if low < 0 and left:
            a = left.start()
        elif depth > 0 and right:
            b += right.end()
        else:
            return "切到一個標籤的中間（把整個連結或 code 包進來）"
    names = {m.group(2).lower() for m in TAG.finditer(src, a, b)}
    if names & {"b", "p", "li", "summary", "td"}:
        return "裡面有 <b> 或跨了段落"
    return a, b


def ancestors_bad(src, a):
    p = max(src.rfind(f"<{t}", 0, a) for t in BLOCK)
    st = []
    for m in TAG.finditer(src, p, a):
        n = m.group(2).lower()
        if n in VOID:
            continue
        if m.group(1):
            if n in st:
                del st[len(st) - 1 - st[::-1].index(n):]
        else:
            st.append(n)
    return [n for n in st if n in BAD and n != "strong"]


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if not args or ("--dump" not in sys.argv and len(args) != 2):
        sys.exit(__doc__)
    path = Path(args[0])
    src = path.read_text(encoding="utf-8")
    secs = scan(src)
    if "--dump" in sys.argv:
        return dump(secs, args[1:])
    picks = json.loads(Path(args[1]).read_text(encoding="utf-8"))
    edits, bad, kept, added, gone = [], 0, 0, 0, 0
    for key, marks in picks.items():
        if key not in secs:
            print(f"FAIL {key}: 頁面上沒有這個小標")
            bad += 1
            continue
        sec = secs[key]
        spans, whys = [], []
        for mark in marks:
            r = locate(sec, mark, src)
            if isinstance(r, str):
                whys.append(f"{r}：{mark[:40]}")
            elif units(mark) > RED_LONG:
                whys.append(f"太長（{units(mark)}，上限 {RED_LONG}）：{mark[:40]}")
            elif ancestors_bad(src, r[0]):
                whys.append(f"位置在 <{ancestors_bad(src, r[0])[0]}> 裡：{mark[:40]}")
            else:
                spans.append(r)
        if len(marks) > RED_MAX and "-" in key and not key.startswith("#"):
            whys.append(f"{len(marks)} 處，最多 {RED_MAX}")
        if whys:
            bad += len(whys)
            print("\n".join(f"FAIL {key}: {w}" for w in whys))
            continue
        plain = lambda a, b: H.unescape(re.sub(r"<[^>]+>", "", src[a:b]))  # noqa: E731
        old = [plain(o[1], c[0]) for o, c in sec["strongs"]]
        for (oa, ob), (ca, cb) in sec["strongs"]:
            edits += [(oa, ob, "", 0), (ca, cb, "", 0)]
        for a, b in spans:
            edits += [(a, a, "<strong>", 2), (b, b, "</strong>", 1)]
        kept += sum(m in old for m in marks)
        added += sum(m not in old for m in marks)
        gone += sum(o not in marks for o in old)
        for m in marks:
            print(f"{'留' if m in old else '加'}　{key}: {m}")
        for o in old:
            if o not in marks:
                print(f"拿　{key}: {o}")
    if bad:
        sys.exit(f"{bad} 條沒過，沒有寫檔")
    out = src
    # right to left; at one position: closing marks go before opening ones, removals of old tags last
    for a, b, new, _ in sorted(edits, key=lambda e: (e[0], e[1] - e[0], e[3]), reverse=True):
        out = out[:a] + new + out[b:]
    strip = lambda s: re.sub(r"</?strong>", "", s)  # noqa: E731
    assert strip(out) == strip(src), "內部錯誤：除了 <strong> 還動到別的"
    again = scan(out)
    for key, marks in picks.items():
        got = [H.unescape(re.sub(r"<[^>]+>", "", out[o[1]:c[0]])) for o, c in again[key]["strongs"]]
        flat = lambda s: re.sub(r"\s+", " ", s)  # noqa: E731
        assert sorted(map(flat, got)) == sorted(marks), f"內部錯誤：{key} 寫出來是 {got}"
    print(f"留 {kept}、加 {added}、拿掉 {gone}")
    if "--write" in sys.argv:
        path.write_text(out, encoding="utf-8")
        print(f"寫入 {path}")
    else:
        print("試跑通過；加 --write 寫檔")


if __name__ == "__main__":
    main()
