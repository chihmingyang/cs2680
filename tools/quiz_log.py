#!/usr/bin/env python3
"""題目的審查紀錄：每一題過了哪幾關、過的是哪一版文字。規則見 guide/QUIZ.md〈審查紀錄〉。

為什麼（2026-12-29）：正文每一章過的是哪一版 checklist 有紀錄（review_log.tsv），題目沒有。題目改過之後有沒有重審，
只能翻 QUIZ.md〈各堂題庫〉裡的「改完沒有再驗」；後來才加的關卡（題目的可讀性、懂行審題）哪幾堂補做了也查不到。
這份紀錄一題一關一行，存在 guide/quiz_log.tsv，和頁面現在的題庫比：

  新題      沒有任何紀錄
  改過      有紀錄，但那一關要看的文字之後動了
  還沒做    懂行審題是 2026-12-29 才有的，紀錄開始之前的題都沒做過；文字沒動的不算「改過」，另外數。
            動機審題是 2026-12-30 才有的，算法一樣：審過之後文字沒動的舊題是「還沒做」，改過的題和新題要過

一題的文字分三段，各算一個 hash：題幹與錯的選項（含圖）、正解、解說（每個錯選項的 why 與 key）。
哪一段動了，決定要重跑哪幾關（QUIZ.md〈改過的題要重跑哪幾關〉）：

  動了什麼            要重跑
  正解（或新題）      開卷、閉卷、可讀性、懂行審題、動機審題
  題幹或錯的選項      可讀性、懂行審題、動機審題（翻轉題加翻轉審題，圖表題加看圖，選圖題再加猜題審題）
  只有解說            懂行審題

問答題（應用題、整合題）沒有選項：題幹或要點動了，重跑開卷、可讀性、動機審題。

不擋的意見（NIT）要有下落（2026-12-30，QUIZ.md〈不擋的意見要有下落〉）：審題者列的 NIT 不是改掉重審，就是記下不改的理由。
理由記在 guide/quiz_nits.tsv；mark 加 --reviews 時，審題結果裡有 NIT、又沒有記理由的題不給記。

用法：
  python3 -I tools/quiz_log.py status [l07 …]             # 一堂一行：改過待審幾題、懂行審題還沒做幾題；不寫堂名就是全站
  python3 -I tools/quiz_log.py status l07 --note          # 有待審的題才印一行（verify.sh 用）
  python3 -I tools/quiz_log.py todo l07 [k21 i5 k3a …]    # 逐題列出要重跑哪幾關；加 --backlog 連「懂行審題還沒做」的也列
  python3 -I tools/quiz_log.py mark l07 expert k21a k22   # 這幾題（題號、節或章）過了這一關：記今天和現在的文字
  python3 -I tools/quiz_log.py mark l07 open --pending    # 這一堂所有「這一關待跑」的題都過了
  python3 -I tools/quiz_log.py mark l07 motive k17c k9p --reviews notes/quiz/l07/motive-r1.json
        # --reviews：這一關的審題結果（可以好幾份，同一題以最後一份為準）。動機審題一定要給；可讀性、懂行審題給了才查 NIT
  python3 -I tools/quiz_log.py nit l07 k18b motive "不改的理由"   # 這一題這一關的 NIT 看過了、不改，記理由；題目的字之後動了就失效
  python3 -I tools/quiz_log.py nits l07 motive notes/quiz/l07/motive-r1.json   # 列出這幾份審題結果裡，NIT 還沒有下落的題
  python3 -I tools/quiz_log.py reset l07 k21a             # 題幹改到答案可能不同：刪掉這一題的紀錄，當成新題
  python3 -I tools/quiz_log.py init                       # 只跑一次：把現在每一題記成 base（紀錄開始時的版本）

關卡：open 開卷、closed 閉卷、read 題目的可讀性、flip 翻轉審題、fig 看圖與遮圖、expert 懂行審題、motive 動機審題、guess 猜題審題（只有選圖題，2026-12-30）。
base 不是關卡：它只記「2026-12-29 紀錄開始時這一題長這樣」，那之前過了哪幾關看 QUIZ.md〈各堂題庫〉。
只有 mark、nit、reset、init 會寫檔。
"""
import datetime
import hashlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LOG = ROOT / "guide" / "quiz_log.tsv"
HEADER = "# page\tid\tgate\tdate\thash（題幹與錯的選項.正解.解說）\tnote\n"
NITS = ROOT / "guide" / "quiz_nits.tsv"
NITS_HEADER = "# page\tid\tgate\tdate\thash（題幹與錯的選項.正解.解說）\t不改的理由\n"
NAMES = {"open": "開卷", "closed": "閉卷", "read": "可讀性", "flip": "翻轉審題", "fig": "看圖", "expert": "懂行審題", "motive": "動機審題", "guess": "猜題審題"}
# 每一關看哪幾段文字：s 題幹與錯的選項、o 正解、x 解說
DEPS = {"open": "o", "closed": "o", "read": "so", "flip": "so", "fig": "so", "expert": "sox", "motive": "so", "guess": "so"}
ORDER = ["open", "closed", "read", "flip", "fig", "expert", "motive", "guess"]
LATE = ("expert", "motive", "guess")       # 紀錄開始之後才加的關卡：文字沒動的舊題算「還沒做」，不算「改過」
NIT_GATES = ("read", "expert", "motive", "guess")   # 審題者會列 NIT 的關卡
NIT_MUST = ("motive", "guess")            # mark 一定要給 --reviews 的關卡；另外兩關的舊帳還沒清（QUIZ.md〈不擋的意見要有下落〉）


def h(obj):
    return hashlib.sha1(json.dumps(obj, ensure_ascii=False, sort_keys=True).encode("utf-8")).hexdigest()[:6]


def load(page):
    src = (ROOT / "docs" / f"{page}.html").read_text(encoding="utf-8")
    m = re.search(r'<script type="application/json" id="quiz">(.*?)</script>', src, re.S)
    return json.loads(m.group(1)) if m else None


def pages(names=()):
    out = []
    for p in sorted((ROOT / "docs").glob("*.html")):
        if names and p.stem not in names:
            continue
        if load(p.stem) is not None:
            out.append(p.stem)
    miss = set(names) - set(out)
    if miss:
        sys.exit(f"沒有題庫：{' '.join(sorted(miss))}")
    return out


def items(q):
    """[(題, 所在的章, 節的清單)]：小測、整合題、章考試。"""
    ch = {s["id"]: s["from"].split("-")[0] for s in q["sections"]}
    last = q["scope"][-1] if q.get("scope") else None
    out = []
    for u in q["unit"]:
        out.append((u, ch.get(u["ks"]), [u["ks"]]))
    for x in q.get("integration", []):
        out.append((x, x.get("after", last), list(x["ks"])))
    for e in q.get("chapter_exam", []):
        out.append((e, e.get("ch"), list(e.get("ks") or [])))
    return out


def look(f):
    """圖的內容，不含 code：那一欄只決定哪幾列畫成 snippet，字沒有動，不必重審（2026-12-30）。"""
    return {k: v for k, v in f.items() if k != "code"} if isinstance(f, dict) else f


def parts(u):
    """{'s': …, 'o': …, 'x': …}。問答題沒有選項：o 是答案要點，x 是空的。"""
    cs = u.get("choices")
    if not cs:
        return {"s": h([u.get("q"), look(u.get("fig"))]), "o": h(u.get("key")), "x": "-"}
    wrong = [[c.get("t"), look(c.get("fig"))] for c in cs if not c.get("ok")]
    right = [[c.get("t"), look(c.get("fig"))] for c in cs if c.get("ok")]
    return {"s": h([u.get("q"), look(u.get("fig")), wrong]), "o": h(right),
            "x": h([[c.get("why") for c in cs if not c.get("ok")], u.get("key")])}


def gates_of(u):
    """這一題要過哪幾關。"""
    if not u.get("choices"):
        return ["open", "read", "motive"]
    g = ["open", "read", "expert", "motive"]
    if u.get("flip"):
        g.append("flip")          # 翻轉題不看閉卷：條件都在題幹（QUIZ.md〈翻轉題〉）
    elif "ch" not in u:
        g.append("closed")        # 章考試沒有閉卷這一關
    if u.get("fig") or any(c.get("fig") for c in u["choices"]):
        g.append("fig")
    if all(c.get("fig") for c in u["choices"]):
        g.append("guess")         # 選圖題：遮圖作答做不到，另外查好不好猜；上線時 102 題都審過，沒有紀錄就是待審
    return [x for x in ORDER if x in g]


def read_log():
    rows = {}
    if LOG.exists():
        for line in LOG.read_text(encoding="utf-8").splitlines():
            if not line or line.startswith("#"):
                continue
            f = (line.split("\t") + [""] * 6)[:6]
            rows[(f[0], f[1], f[2])] = {"date": f[3], "hash": f[4], "note": f[5]}
    return rows


def write_log(rows):
    def key(k):
        page, qid, gate = k
        m = re.match(r"([a-z]+)(\d+)(.*)", qid)
        return (page, m.group(1) if m else qid, int(m.group(2)) if m else 0, m.group(3) if m else "", gate)
    out = [HEADER] + [f"{k[0]}\t{k[1]}\t{k[2]}\t{v['date']}\t{v['hash']}\t{v['note']}\n" for k, v in sorted(rows.items(), key=lambda kv: key(kv[0]))]
    LOG.write_text("".join(out), encoding="utf-8")


def split(hash_):
    s, o, x = (hash_.split(".") + ["", "", ""])[:3]
    return {"s": s, "o": o, "x": x}


def state(page, u, rows):
    """(待跑的關卡, 還沒做過的後加關卡, 是不是新題)。"""
    cur = parts(u)
    recs = {g: rows.get((page, u["id"], g)) for g in ORDER + ["base"]}
    if not any(recs.values()):
        return gates_of(u), [], True
    todo, backlog = [], []
    for g in gates_of(u):
        r = recs[g] or (recs["base"] if g not in LATE else None)
        if r is None:
            if g == "expert" and recs["base"] and split(recs["base"]["hash"]) == cur:
                backlog.append(g)                   # 紀錄開始之前的題，文字沒動：算舊帳，不算改過
            elif g == "motive" and "read" not in todo:
                backlog.append(g)                   # 可讀性審過之後題幹和選項沒動：舊帳。動過（read 待跑）就一起跑
            else:
                todo.append(g)
            continue
        was = split(r["hash"])
        deps = "so" if g == "open" and not u.get("choices") else DEPS[g]     # 問答題沒有選項：題幹動了也要重跑開卷（QUIZ.md〈改過的題要重跑哪幾關〉）
        if any(was[d] != cur[d] for d in deps):
            todo.append(g)
    return todo, backlog, False


def read_nits():
    rows = {}
    if NITS.exists():
        for line in NITS.read_text(encoding="utf-8").splitlines():
            if not line or line.startswith("#"):
                continue
            f = (line.split("\t") + [""] * 6)[:6]
            rows[(f[0], f[1], f[2])] = {"date": f[3], "hash": f[4], "why": f[5]}
    return rows


def write_nits(rows):
    out = [NITS_HEADER] + [f"{k[0]}\t{k[1]}\t{k[2]}\t{v['date']}\t{v['hash']}\t{v['why']}\n" for k, v in sorted(rows.items())]
    NITS.write_text("".join(out), encoding="utf-8")


def nit_open(page, gate, us, reviews):
    """這幾份審題結果裡有 NIT（或最後一輪還留著 BLOCK、存疑）、又沒有記下不改理由的題：[(題號, [NIT…])]。同一題以最後一份為準（改過重審的那一輪）。
    理由記的是當時的文字：這一關要看的那幾段之後動了，理由就失效，要重審或重記。"""
    last = {}
    for r in reviews:
        d = json.loads(Path(r).read_text(encoding="utf-8"))
        for qid, v in d.items():
            if isinstance(v, dict):
                last[qid] = v
    kept = read_nits()
    out = []
    for u in us:
        v = last.get(u["id"])
        if v is None:
            out.append((u["id"], None))             # 這幾份結果裡沒有這一題
            continue
        js = lambda n: n if isinstance(n, str) else json.dumps(n, ensure_ascii=False)
        ns = ["BLOCK " + js(n) for n in v.get("block") or []]           # 最後一輪還有 BLOCK：改掉重審，或記下不成立的理由
        if v.get("doubt"):
            ns.append("存疑 " + js(v["doubt"]))
        ns += [js(n) for n in v.get("nit") or []]
        if not ns:
            continue
        k = kept.get((page, u["id"], gate))
        cur = parts(u)
        if k and all(split(k["hash"])[d] == cur[d] for d in DEPS[gate]):
            continue
        out.append((u["id"], ns))
    return out


def pick(q, only):
    only = set(only)
    out = []
    for u, ch, ks in items(q):
        if not only or u["id"] in only or ch in only or set(ks) & only:
            out.append(u)
    return out


def cmd_status(args):
    note = "--note" in args
    names = [a for a in args if not a.startswith("--")]
    rows = read_log()
    tot = [0, 0, 0, 0]
    for page in pages(names):
        q = load(page)
        us = [u for u, _, _ in items(q)]
        pend = [(u["id"], t) for u in us for t, b, n in [state(page, u, rows)] if t]
        back = sum(1 for u in us if "expert" in state(page, u, rows)[1])
        back2 = sum(1 for u in us if "motive" in state(page, u, rows)[1])
        tot[0] += len(us); tot[1] += len(pend); tot[2] += back; tot[3] += back2
        if note:
            if pend:
                ids = " ".join(i for i, _ in pend[:12]) + (" …" if len(pend) > 12 else "")
                print(f"note quiz_log {page}　改過或新題、還沒重審 {len(pend)} 題：{ids}　→ python3 -I tools/quiz_log.py todo {page}")
            continue
        print(f"{page:9} {len(us):4} 題｜改過或新題待審 {len(pend):3}｜懂行審題還沒做 {back:4}｜動機審題還沒做 {back2:4}" + (f"　{' '.join(i for i, _ in pend[:8])}{' …' if len(pend) > 8 else ''}" if pend else ""))
    if not note and len(names) != 1:
        print(f"{'合計':7} {tot[0]:4} 題｜改過或新題待審 {tot[1]:3}｜懂行審題還沒做 {tot[2]:4}｜動機審題還沒做 {tot[3]:4}")
    return 0


def cmd_todo(args):
    backlog = "--backlog" in args
    args = [a for a in args if not a.startswith("--")]
    if not args:
        sys.exit(__doc__)
    page, only = args[0], args[1:]
    pages([page])
    rows = read_log()
    n = 0
    by_gate = {}
    for u in pick(load(page), only):
        todo, back, new = state(page, u, rows)
        old_only = not todo
        if back and backlog:
            todo = todo + back
        if not todo:
            continue
        n += 1
        print(f"{u['id']:6} {'新題' if new else '還沒做' if old_only else '改過'}：{'、'.join(NAMES[g] for g in todo)}")
        for g in todo:
            by_gate.setdefault(g, []).append(u["id"])
    if not n:
        print(f"{page}：沒有待審的題" + ("" if backlog else "（懂行審題、動機審題的舊帳用 --backlog 列）"))
        return 0
    print()
    cmds = {"open": "exam", "closed": "closed", "read": "readpack", "flip": "flippack", "expert": "expertpack", "motive": "motivepack", "guess": "guesspack"}
    for g in ORDER:
        if g in by_gate:
            ids = " ".join(by_gate[g])
            how = f"python3 -I tools/quiz.py {cmds[g]} docs/{page}.html {ids}" if g in cmds else f"python3 -I tools/quiz_figs.py docs/{page}.html（看 {ids}）"
            print(f"{NAMES[g]}（{len(by_gate[g])} 題）：{how}")
    print(f"\n過了就記：python3 -I tools/quiz_log.py mark {page} <關卡> <題號…> --reviews <審題結果.json…>（動機審題、猜題審題一定要給；NIT 沒有下落的題不給記）")
    return 0


def cmd_mark(args):
    why = ""
    if "--why" in args:
        i = args.index("--why")
        why = args[i + 1]
        args = args[:i] + args[i + 2:]
    reviews = None
    if "--reviews" in args:
        i = args.index("--reviews")
        reviews = [a for a in args[i + 1:] if not a.startswith("--")]
        args = args[:i] + [a for a in args[i + 1:] if a.startswith("--")]
        if not reviews:
            sys.exit("--reviews 後面要列審題結果的 json")
    pending = "--pending" in args
    args = [a for a in args if not a.startswith("--")]
    if len(args) < 2 or args[1] not in ORDER:
        sys.exit(f"用法：quiz_log.py mark <堂> <{'|'.join(ORDER)}> <題號、節或章…>（或 --pending）")
    page, gate, only = args[0], args[1], args[2:]
    if not only and not pending:
        sys.exit("要寫是哪幾題（題號、節或章），或加 --pending：這一堂所有這一關待跑的題")
    pages([page])
    rows = read_log()
    today = datetime.date.today().isoformat()
    n = 0
    us = [u for u in pick(load(page), only) if gate in gates_of(u) and not (pending and gate not in state(page, u, rows)[0])]
    if gate in NIT_MUST and reviews is None:
        sys.exit(f"{NAMES[gate]}要給 --reviews <審題結果.json…>：審過才能記，NIT 也要有下落（QUIZ.md〈不擋的意見要有下落〉）")
    if reviews is not None and gate in NIT_GATES:
        bad = nit_open(page, gate, us, reviews)
        miss = [i for i, ns in bad if ns is None]
        left = [(i, ns) for i, ns in bad if ns is not None]
        if miss:
            print(f"這幾份審題結果裡沒有：{' '.join(miss)}")
        for i, ns in left:
            print(f"沒有下落 {i}")
            for x in ns:
                print(f"     {x}")
        if miss or left:
            sys.exit(f"沒有記。改掉重審，或記下不改的理由：python3 -I tools/quiz_log.py nit {page} <題號> {gate} \"理由\"")
    elif gate in NIT_GATES:
        print(f"note 沒給 --reviews：{NAMES[gate]}的 NIT 有沒有下落沒有查")
    for u in us:
        p = parts(u)
        rows[(page, u["id"], gate)] = {"date": today, "hash": f"{p['s']}.{p['o']}.{p['x']}", "note": why}
        n += 1
    write_log(rows)
    print(f"記了 {page} 的 {n} 題：{NAMES[gate]}（{today}）")
    return 0


def cmd_nit(args):
    if len(args) != 4 or args[2] not in NIT_GATES or not args[3].strip():
        sys.exit(f"用法：quiz_log.py nit <堂> <題號> <{'|'.join(NIT_GATES)}> \"不改的理由\"（一題一關一行；理由要寫得出為什麼不改）")
    page, qid, gate, why = args[0], args[1], args[2], args[3].replace("\t", " ").replace("\n", " ").strip()
    pages([page])
    u = next((u for u, _, _ in items(load(page)) if u["id"] == qid), None)
    if u is None:
        sys.exit(f"{page} 沒有 {qid}")
    p = parts(u)
    rows = read_nits()
    rows[(page, qid, gate)] = {"date": datetime.date.today().isoformat(), "hash": f"{p['s']}.{p['o']}.{p['x']}", "why": why}
    write_nits(rows)
    print(f"記了 {page} {qid} {NAMES[gate]}的 NIT：不改，{why}")
    return 0


def cmd_nits(args):
    if len(args) < 3 or args[1] not in NIT_GATES:
        sys.exit(f"用法：quiz_log.py nits <堂> <{'|'.join(NIT_GATES)}> <審題結果.json…>")
    page, gate, reviews = args[0], args[1], args[2:]
    pages([page])
    us = [u for u, _, _ in items(load(page)) if gate in gates_of(u)]
    left = [(i, ns) for i, ns in nit_open(page, gate, us, reviews) if ns]
    for i, ns in left:
        print(f"沒有下落 {i}")
        for x in ns:
            print(f"     {x}")
    print(f"{page} {NAMES[gate]}：{len(left)} 題的 NIT 還沒有下落" + ("" if left else "（這幾份結果裡）"))
    return 1 if left else 0


def cmd_reset(args):
    if len(args) < 2:
        sys.exit("用法：quiz_log.py reset <堂> <題號…>")
    page, ids = args[0], set(args[1:])
    rows = read_log()
    drop = [k for k in rows if k[0] == page and k[1] in ids]
    for k in drop:
        del rows[k]
    write_log(rows)
    print(f"刪了 {len(drop)} 行：{' '.join(sorted(ids))} 現在是新題，每一關都要跑")
    return 0


def cmd_init(args):
    if LOG.exists() and "--force" not in args:
        sys.exit(f"{LOG.relative_to(ROOT)} 已經有了。init 只跑一次；新題不記 base，它們本來就該每一關都跑。")
    rows = {}
    today = datetime.date.today().isoformat()
    for page in pages():
        for u, _, _ in items(load(page)):
            p = parts(u)
            rows[(page, u["id"], "base")] = {"date": today, "hash": f"{p['s']}.{p['o']}.{p['x']}", "note": ""}
    write_log(rows)
    print(f"記了 {len(rows)} 題的 base")
    return 0


def main(argv):
    if len(argv) < 2:
        sys.exit(__doc__)
    cmd = {"status": cmd_status, "todo": cmd_todo, "mark": cmd_mark, "nit": cmd_nit, "nits": cmd_nits, "reset": cmd_reset, "init": cmd_init}.get(argv[1])
    if cmd is None:
        sys.exit(__doc__)
    return cmd(argv[2:])


if __name__ == "__main__":
    sys.exit(main(sys.argv))
