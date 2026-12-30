#!/usr/bin/env python3
"""頁面上的圖號（圖 3-2、圖 3-A2、圖 查-1）對回 HTML。號碼由 styles.css 的 counter 產生，HTML 裡沒有。

  python3 -I tools/fig_no.py l15          # 一行一張：圖號、行號、審查包的定位、圖說或 aria-label 的開頭
  python3 -I tools/fig_no.py l15 3-2      # 只印那一張
  python3 -I tools/fig_no.py check        # 用瀏覽器打開每一頁，畫面上的號碼要和這裡算的一樣（要 playwright）

規則（STYLE_ARTICLE 第 6 節〈圖號〉）：章-第幾張，程式碼框一起數；收合段用字母（這一章的第幾個收合段）；〈查閱〉寫「查」；導讀的圖不編號。
改了 styles.css 的 counter、或新的頁面結構裡放了圖，跑一次 check。
"""
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import review_pack as rp  # noqa: E402

DOCS = Path(__file__).resolve().parent.parent / "docs"


def figures(src):
    """[(號碼, 行號, 審查包的定位, 開頭的字)]，照頁面順序；.idea 以外（導讀）的圖不列。"""
    lines = [src.count("\n", 0, m.start()) + 1 for m in re.finditer(r"<figure\b", src)]
    root = rp.parse(src)
    every = list(root.find_all(lambda n: n.tag == "figure"))
    if len(every) != len(lines):
        sys.exit("figure 的數目對不上：註解或 script 裡有 <figure")
    line = {id(n): ln for n, ln in zip(every, lines)}
    out = []
    first = re.search(r'class="ideas"[^>]*counter-reset:\s*ch\s+(\d+)', src)
    ch = int(first.group(1)) if first else 0
    for idea in rp.chapters(root):
        if next(idea.find_all(lambda n: "idea-no" in n.cls()), None) is not None:
            ch += 1
            name = str(ch)
        else:
            name = "查"
        n, inner = 0, {}
        folds = {id(d): chr(65 + i) for i, d in enumerate(idea.find_all(
            lambda x: x.tag == "details" and ("gloss" in x.cls() or "ex" in x.cls())))}
        for f in idea.find_all(lambda x: x.tag == "figure"):
            d = f.parent
            while d is not idea and d.tag != "details":
                d = d.parent
            if d is idea:
                n += 1
                no, loc = f"{name}-{n}", f"#{idea.attrs.get('id')} 圖{n}"
            else:
                letter = folds[id(d)]
                k = inner[id(d)] = inner.get(id(d), 0) + 1
                no = f"{name}-{letter}{k if k > 1 else ''}"
                loc = f"#{idea.attrs.get('id')} {'註' if 'gloss' in d.cls() else '收合'} {d.attrs.get('id', '')} 圖{k}"
            cap = next(f.find_all(lambda x: x.tag == "figcaption"), None)
            svg = next(f.find_all(lambda x: x.tag == "svg"), None)
            text = (svg.attrs.get("aria-label") if svg is not None else None) or (cap.text() if cap else "")
            out.append((no, line[id(f)], loc, text[:60]))
    return out


def drawn(cdp):
    """畫面上的圖號，照 DOM 的順序。瀏覽器把 counter 產生的字拆成幾個 StaticText（「圖 」「3」「-」「2」），同一個 parent 的接起來；
    accessibility tree 列出來的順序不是頁面順序，所以用 DOM 的位置排。"""
    order = {}

    def walk(n):
        order[n["backendNodeId"]] = len(order)
        for c in n.get("pseudoElements", []) + n.get("children", []):
            walk(c)

    walk(cdp.send("DOM.getDocument", {"depth": -1})["root"])
    nodes = cdp.send("Accessibility.getFullAXTree")["nodes"]
    by = {x["nodeId"]: x for x in nodes}
    group = {}
    for x in nodes:
        if x.get("role", {}).get("value") == "StaticText" and not x.get("backendDOMNodeId"):
            # 有 backendDOMNodeId 的是 HTML 裡的字，不是樣式產生的
            group.setdefault(x["parentId"], []).append(x.get("name", {}).get("value", ""))
    out = [(order[by[k]["backendDOMNodeId"]], "".join(g)[2:].strip()) for k, g in group.items() if "".join(g).startswith("圖 ")]
    return [t for _, t in sorted(out)]


def check_pages(paths):
    from playwright.sync_api import sync_playwright
    msgs, total = [], 0
    with sync_playwright() as p:
        b = p.chromium.launch()
        for path in paths:
            want = [f[0] for f in figures(path.read_text())]
            if not want:
                continue
            pg = b.new_page()
            pg.route("**/*", lambda r: r.continue_() if r.request.url.startswith("file:") else r.abort())
            pg.goto(path.as_uri())
            pg.wait_for_timeout(500)
            cdp = pg.context.new_cdp_session(pg)
            for is_open in (False, True):
                # 收著和打開各看一次：收合的內容是另一個 counter 範圍，兩種狀態的號碼要一樣
                pg.evaluate("""o => document.querySelectorAll('.idea details').forEach(d => {
                    d.open = o || !!d.parentElement.closest('details') })""", is_open)
                got = drawn(cdp)
                if is_open:
                    # 樣式寫錯會讓收合段點開了卻不顯示（2026-12-30，只在手機寬度發生），所以兩種寬度都看
                    for w in (375, 1280):
                        pg.set_viewport_size({"width": w, "height": 900})
                        for o in (False, True):
                            pg.evaluate("o => document.querySelectorAll('.idea details').forEach(d => { d.open = o })", o)
                            pg.wait_for_timeout(100)
                        hid = pg.evaluate("""() => [...document.querySelectorAll('.idea details')]
                            .filter(d => d.children[1] && !d.children[1].checkVisibility()).map(d => d.id || d.className)""")
                        if hid:
                            msgs.append(f"{path.stem} 寬 {w}：收合段點開了卻不顯示：{hid[:5]}")
                exp = want if is_open else [w for w in want if not re.search(r"-[A-Z]", w)]
                if got != exp:
                    k = next((i for i, (g, w) in enumerate(zip(got, exp)) if g != w), min(len(got), len(exp)))
                    msgs.append(f"{path.stem} {'打開' if is_open else '收著'}：畫面 {len(got)} 張、應該 {len(exp)} 張，"
                                f"第 {k + 1} 張起不同：{got[k:k + 3]} / {exp[k:k + 3]}")
            total += len(want)
            pg.close()
        b.close()
    return msgs, total


def check():
    from concurrent.futures import ProcessPoolExecutor
    pages, n = sorted(DOCS.glob("l*.html")), 4
    with ProcessPoolExecutor(n) as ex:
        res = list(ex.map(check_pages, [pages[i::n] for i in range(n)]))
    msgs = sorted(m for r in res for m in r[0])
    print("\n".join(msgs + [f"{len(msgs)} 處不同" if msgs else f"OK {sum(r[1] for r in res)} 張"]))
    return 1 if msgs else 0


def main():
    a = sys.argv[1:]
    if not a:
        sys.exit(__doc__)
    if a[0] == "check":
        sys.exit(check())
    rows = figures((DOCS / f"{a[0]}.html").read_text())
    if len(a) > 1:
        want = a[1].replace("圖", "").strip().upper()
        rows = [r for r in rows if r[0] == want] or sys.exit(f"{a[0]} 沒有圖 {want}")
    for no, ln, loc, text in rows:
        print(f"圖 {no}\tdocs/{a[0]}.html:{ln}\t{loc}\t{text}")


if __name__ == "__main__":
    main()
