#!/usr/bin/env python3
"""圖和旁邊的字：哪幾張看過、哪幾段可能在重講圖。規則：guide/STYLE_ARTICLE.md 第 6 節〈圖文一起審〉、可讀性審查 R20。

為什麼（2026-12-30）：James 貼出 L9 第 1 章的六段圖：「你不能这一张用那个一个图表，尽量把事情就都写得清清楚楚，还要在下面写一堆字吗？」
圖下面那一段把圖上的字重講一次，還要對 ①②③。全站的圖看過四次，每次問的是別的事，也查不到哪一張看過。
所以每一張圖記一行在 guide/figure_log.tsv：哪天看的、結論、當時的字的 hash。圖或前後的字動了，那一行就不算數。

用法：
  python3 -I tools/fig_text.py list l09            # 逐張：編號、位置、程式看到的疑點（只是粗篩，多數是正常的解釋）
  python3 -I tools/fig_text.py status [l09 …]      # 一堂一行：看過幾張、之後動過幾張、沒看過幾張
  python3 -I tools/fig_text.py status l09 --note   # 有要看的才印一行（verify.sh 用）
  python3 -I tools/fig_text.py todo l09            # 要看的圖的編號（給 fig_shots.py 拍）
  python3 -I tools/fig_text.py mark l09 改過 2 5 "圖下整段拿掉，batch 寫進圖"   # 編號可以好幾個；最後一個是說明
  python3 -I tools/fig_text.py mark l09 沒問題 rest                            # rest = 其餘還沒記的都是這個結論
  python3 -I tools/fig_text.py check l09           # 圖後面那一段用兩個以上的 ①②③ 指回圖：失敗（verify.sh 用）

結論三種：沒問題、改過、留著（有重講或要對照，但留下，一定要寫理由）。
編號是 <figure class="diagram"> 在頁面上的順序，和 fig_shots.py 的檔名一樣。
"""
import datetime, hashlib, re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from review_pack import Node, parse  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
LOG = ROOT / "guide/figure_log.tsv"
VERSION = "1"   # 看圖標準的版本：STYLE_ARTICLE〈圖文一起審〉的條目改了就加一
RESULTS = ("沒問題", "改過", "留著")
CIRCLED = "①②③④⑤⑥⑦⑧⑨⑩"
POINT = re.compile(r"圖上|圖中|圖裡|左邊|右邊|上面那|下面那|上排|下排|上半|下半|第[一二三四五六]列|第[一二三四五六]欄|[灰青黃藍粉紅]色|虛線|實線")
SKIP = ("quiz-in", "bq", "calc")


def svg_text(fig):
    out = []
    def raw(n):
        return "".join(c if isinstance(c, str) else raw(c) for c in n.children)
    for t in fig.find_all(lambda x: x.tag == "text"):
        out.append(re.sub(r"\s+", " ", raw(t)).strip())
    for i in fig.find_all(lambda x: x.tag == "img"):
        out.append(i.attrs.get("alt", ""))
    return [x for x in out if x]


def figures(page):
    """依頁面順序，每張圖一個 dict。"""
    root = parse((ROOT / f"docs/{page}.html").read_text(encoding="utf8"))
    out = []
    for fig in root.find_all(lambda x: x.tag == "figure" and "diagram" in x.cls()):
        sib = [c for c in fig.parent.children if isinstance(c, Node)]
        i = next(k for k, c in enumerate(sib) if c is fig)
        near = lambda k: sib[k].text() if 0 <= k < len(sib) and sib[k].tag in ("p", "ul", "ol", "div", "table", "details") and not set(sib[k].cls()) & set(SKIP) else ""
        cap = next(fig.find_all(lambda x: x.tag == "figcaption"), None)
        n, place, group = fig, "", ""
        for c in reversed(sib[:i + 1]):
            if c.attrs.get("id"): place = c.attrs["id"]; break
        while n is not None:
            if n.attrs.get("id") and re.fullmatch(r"i\d+|tldr|x\d+|s-[a-z]+", n.attrs["id"]): group = n.attrs["id"]; break
            n = n.parent
        d = dict(no=len(out) + 1, group=group, place=place or group or "導讀", svg=svg_text(fig), cap=cap.text() if cap else "", prev=near(i - 1), next=near(i + 1))
        d["calc"] = " ".join(x.text() for x in fig.find_all(lambda x: x.tag == "div" and "calc" in x.cls()))
        d["label"] = next((s.attrs.get("aria-label", "") for s in fig.find_all(lambda x: x.tag == "svg")), "")
        d["fp"] = hashlib.sha1("\n".join([*d["svg"], d["cap"], d["prev"], d["next"]]).encode()).hexdigest()[:12]
        out.append(d)
    return out


def grams(s):
    s = re.sub(r"[^\w]", "", s)
    return {s[i:i + 2] for i in range(len(s) - 1)}


def hints(d):
    out, seen = [], set("".join(d["svg"]))
    back = [c for c in CIRCLED if c in d["next"] and c in seen]
    if len(back) > 1: out.append("後一段用 " + "".join(back) + " 指回圖")
    pts = POINT.findall(d["next"])
    if len(pts) > 1: out.append("後一段指著圖上的位置：" + "、".join(dict.fromkeys(pts)))
    fig = grams("".join(d["svg"]))
    same = [s for s in re.split(r"(?<=[。；])", d["next"]) if len(grams(s)) > 7 and len(grams(s) & fig) / len(grams(s)) >= .45]
    if same: out.append(f"和圖上的字很像的句子 {len(same)} 句")
    # aria-label 寫了、看得到的人卻看不到的英文名和數字：審查者讀 aria-label，會以為圖上有（2026-12-30，L9 的「GPT-4o」）
    seen_text = re.sub(r"\s", "", "".join([*d["svg"], d["cap"], d["prev"], d["calc"]])).lower()
    ghost = [w for w in dict.fromkeys(re.findall(r"[A-Za-z][\w.+-]{2,}|\d[\d,.]*\d", d["label"])) if (re.search(r"[A-Z]", w) or w[0].isdigit() and len(w.strip(".,")) > 2) and w.strip(".,").lower().removeprefix("0") not in seen_text]
    if ghost: out.append("aria-label 有、畫面上沒有：" + "、".join(ghost[:6]))
    return out


def log():
    rows = {}
    if LOG.exists():
        for l in LOG.read_text(encoding="utf8").splitlines():
            if l and l[0] != "#":
                r = l.split("\t"); rows[(r[0], r[1])] = r
    return rows


def state(page):
    rows, mine = log(), []
    olds = [r for (p, _), r in rows.items() if p == page]
    for d in figures(page):
        r = rows.get((page, d["fp"]))
        if r and r[4] == VERSION: s = "看過"
        elif r: s = "舊標準"
        else: s = "動過" if any(o[2] == d["place"] for o in olds) else "沒看過"
        mine.append((d, s, r))
    return mine


def pages(args):
    return args or sorted(p.stem for p in (ROOT / "docs").glob("l*.html") if 'class="diagram' in p.read_text(encoding="utf8"))


def main():
    a = sys.argv[1:]
    if not a: sys.exit(__doc__)
    cmd, note, rest = a[0], "--note" in a, [x.removeprefix("docs/").removesuffix(".html") for x in a[1:] if x != "--note"]
    if cmd == "list":
        for d, s, r in state(rest[0]):
            print(f"{d['no']:>3}　{s}　#{d['place']}　{r[5] if r else ''}" + "".join(f"\n　　　{h}" for h in hints(d)))
    elif cmd == "status":
        tot = [0, 0]
        for p in pages(rest):
            st = [s for _, s, _ in state(p)]
            left = {k: st.count(k) for k in ("動過", "舊標準", "沒看過") if k in st}
            tot[0] += st.count("看過"); tot[1] += len(st)
            if note:
                if left: print("圖文一起審：" + "、".join(f"{k} {v} 張" for k, v in left.items()) + f"（tools/fig_text.py list {p}）")
            else: print(f"{p}　看過 {st.count('看過')}／{len(st)}" + "".join(f"　{k} {v}" for k, v in left.items()))
        if not note and len(pages(rest)) > 1: print(f"全站　看過 {tot[0]}／{tot[1]}")
    elif cmd == "todo":
        print(",".join(str(d["no"]) for d, s, _ in state(rest[0]) if s != "看過"))
    elif cmd == "mark":
        page, res, nums = rest[0], rest[1], [x for x in rest[2:] if x.isdigit()]
        why = " ".join(x for x in rest[2:] if not x.isdigit() and x != "rest").replace("\t", " ")
        if res not in RESULTS: sys.exit("結論只有：" + "、".join(RESULTS))
        if res == "留著" and not why: sys.exit("「留著」要寫理由")
        st = state(page)
        pick = [d for d, s, _ in st if (s != "看過" if "rest" in rest else str(d["no"]) in nums)]
        if not pick: sys.exit("沒有符合的圖")
        if "rest" not in rest and len(pick) != len(set(nums)): sys.exit(f"這一頁只有 {len(st)} 張圖")
        rows, now = log(), {d["fp"] for d, _, _ in st}
        rows = {k: r for k, r in rows.items() if k[0] != page or k[1] in now}   # 字已經換掉的舊列拿掉
        for d in pick: rows[(page, d["fp"])] = [page, d["fp"], d["place"], datetime.date.today().isoformat(), VERSION, res, why]
        order = {(page, d["fp"]): d["no"] for d, _, _ in st}
        body = sorted(rows.values(), key=lambda r: (r[0], order.get((r[0], r[1]), 0)))
        LOG.write_text("# 頁\t字的 hash\t位置\t日期\t標準版本\t結論\t說明（tools/fig_text.py 寫，不手改）\n" + "\n".join("\t".join(r) for r in body) + "\n", encoding="utf8")
        print(f"{page}：記 {len(pick)} 張「{res}」")
    elif cmd == "check":
        bad = [(d, h) for d in figures(rest[0]) for h in hints(d) if "指回圖" in h]
        for d, h in bad: print(f"第 {d['no']} 張圖（#{d['place']}）{h}：讀者要上下對。把那些字寫進圖，圖下只留圖放不下的（STYLE_ARTICLE 第 6 節〈圖文一起審〉）")
        print("FAIL" if bad else "OK"); sys.exit(bool(bad))
    else: sys.exit(__doc__)


if __name__ == "__main__":
    main()
