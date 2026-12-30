#!/usr/bin/env python3
"""砍過內容之後的審查包：整堂都給審查者讀，只審接縫（標 ★ 的單位）。

一堂大幅刪減時，大部分的句子沒有動、之前已經審過；會壞的是接縫：改過的句子、和前面剛好少了
一段的句子。`review_pack.py --since` 會把整章都列成要審，審查者的力氣花在沒變的句子上。
這支照舊版逐單位對齊，只在這兩種單位前面標 ★。〈回到開頭〉照頁面的順序排（在最後一章正文之後、〈查閱〉之前）。

  python3 -I tools/review_seams.py docs/l12.html bfb7bec > notes/review/l12-seams.md
  python3 -I tools/review_seams.py docs/l12.html bfb7bec --count
  python3 -I tools/review_seams.py docs/l12.html 修之前的commit --near   # 第二輪：只印 ★ 和它前後各一個單位，給同一個審查者看修得對不對

審查者的 prompt 用 reviewer-prompt.md，再加一段「只審標 ★ 的」（WORKFLOW I〈砍過內容之後〉）。
"""
import difflib
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from review_pack import pack, parse, show, units_of  # noqa: E402


def recap_of(root):
    return next(root.find_all(lambda x: x.tag == "section" and "recap" in x.cls()), None)


def groups(root):
    out = [(t, loc, u) for t, loc, u, _ in pack(root)]
    r = recap_of(root)
    if r is not None:
        # 在 HTML 裡排在 recap 後面的章（〈查閱〉）留在 recap 後面
        seen, after = False, set()
        for n in root.find_all(lambda x: x is r or (x.tag == "div" and "idea" in x.cls())):
            if n is r:
                seen = True
            elif seen:
                after.add("#" + n.attrs.get("id", "?"))
        k = next((i for i, g in enumerate(out) if g[1] in after), len(out))
        out.insert(k, ("回到開頭", "#recap", units_of(r, "#recap")))
    return out


def key(t):
    """圖的單位連畫面上的字一起比：只改圖上的字、沒改 aria-label，也要標 ★。"""
    return f"{t}\n{getattr(t, 'seen', '')}"


def seams(path, ref):
    old = subprocess.run(["git", "show", f"{ref}:{path.as_posix()}"], capture_output=True, text=True)
    if old.returncode:
        sys.exit(old.stderr.strip())
    old_text = {loc: [key(t) for _, t in u] for _, loc, u in groups(parse(old.stdout))}
    everywhere = {t for u in old_text.values() for t in u}
    out = []
    for title, loc, units in groups(parse(path.read_text(encoding="utf-8"))):
        a, b = old_text.get(loc, []), [key(t) for _, t in units]
        star = set()
        for op, _, _, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
            if op in ("replace", "insert"):
                star |= {j for j in range(j1, j2) if b[j] not in everywhere}
            if op in ("replace", "delete", "insert") and j2 < len(b):
                star.add(j2)                     # 前面剛好少了一段（或插進別處搬來的字）
        if loc in ("#top", "#tldr"):
            star = set()
        out.append((title, loc, units, star))
    return out


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    path, ref = Path(sys.argv[1]), sys.argv[2]
    gs = seams(path, ref)
    n = sum(len(g[3]) for g in gs)
    if "--count" in sys.argv:
        print(path.name, f"★ {n} / {sum(len(g[2]) for g in gs)} 個單位")
        return
    print(f"# 審查包（接縫）：{path.name}　全部 {sum(len(g[2]) for g in gs)} 個單位，要審的是標 ★ 的 {n} 個")
    print("# 每一行是一個單位：[定位] 文字。表格格子帶欄名 ‹…› 與列名。從頭讀到尾；沒有 ★ 的當上下文。")
    near = "--near" in sys.argv
    for title, loc, units, star in gs:
        if near and not star:
            continue
        print(f"\n## {loc}　{title}")
        for i, (lc, tx) in enumerate(units):
            if near and not {i - 1, i, i + 1} & star:
                continue
            print(f"{'★ ' if i in star else ''}[{lc}] {show(tx)}")


if __name__ == "__main__":
    main()
