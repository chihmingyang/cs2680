#!/usr/bin/env python3
"""課程清單：一門課要哪幾堂、要過哪些 DAG 節點（2026-12-24）。

用法：
  python3 -I tools/courses.py            # 檢查通過就重寫 docs/courses.json，印各課的摘要
  python3 -I tools/courses.py --check    # 只檢查，不寫檔；verify.sh 會跑

來源只有兩個：tools/course.py 的 COURSES、COURSE_OF_GROUP、FOUNDATION_NODES，和 docs/dag.json。
docs/courses.json 是算出來的，不要手改。規則在 guide/DAG.md〈課程〉。

每門課的節點分兩種：
  pass    pass 這門課要過的節點：主線的堂教到的 Basic 與 Intermediate 節點
  beyond  不算進 pass 的：主線的堂裡的 Expert 節點，和只在選讀的堂出現的節點
「教到」看節點的每一個 src，不只第一個：memory-poisoning 的主場在選讀的 Agent Memory，
但主線的 Agent Safety 2.2 也教了，所以算 pass。

檢查什麼：
  - foundations、agent、inference 把 143 個節點分完，每個節點只屬於一門（依 src[0] 的堂）
  - FOUNDATION_NODES 自己依賴封閉，而且蓋住 agent 那一半用到的每一個 inference 節點
  - pass 節點的前置不能是同一門課的 beyond 節點（要過的節點，它的前置也要過）
  - 一門課用到別門課的節點，那門課要在 requires 裡，否則列在 needs（給平台：考這幾個節點前先確認那幾個）
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import course as C  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
DAG = ROOT / "docs" / "dag.json"
OUT = ROOT / "docs" / "courses.json"


def build():
    """回傳 (manifest dict, errors, summary lines)。"""
    nodes = json.loads(DAG.read_text(encoding="utf-8"))["nodes"]
    N = {n["id"]: n for n in nodes}
    rank = {n["id"]: i for i, n in enumerate(nodes)}
    errors = []

    def lecs(i):
        return [s.split("#")[0] for s in N[i]["src"]]

    def order(ids):   # 閱讀順序（主場的堂），同一堂照 dag.json 的順序
        return sorted(ids, key=lambda i: (C.POS[lecs(i)[0]], rank[i]))

    def closure(ids):
        out, stack = set(), list(ids)
        while stack:
            for p in N[stack.pop()]["deps"]:
                if p not in out:
                    out.add(p)
                    stack.append(p)
        return out

    # ---- 每門課的堂 ----
    main = {c["id"]: [] for c in C.COURSES}
    opt = {c["id"]: [] for c in C.COURSES}
    for cid, g in zip(C.COURSE_OF_GROUP, C.GROUPS):
        if cid not in main:
            errors.append(f"COURSE_OF_GROUP 的 {cid} 不在 COURSES")
            continue
        main[cid] += g[2]
        opt[cid] += g[3]
    course_of_lec = {k: cid for cid in main for k in main[cid] + opt[cid]}

    # ---- 節點屬於哪一門（foundations 先拿走，其餘依主場的堂）----
    F = list(C.FOUNDATION_NODES)
    for i in F:
        if i not in N:
            errors.append(f"FOUNDATION_NODES 的 {i} 不在 dag.json")
    F = [i for i in F if i in N]
    owner = {}
    for i in N:
        owner[i] = "foundations" if i in F else course_of_lec.get(lecs(i)[0])
        if owner[i] is None:
            errors.append(f"{i} 的主場 {lecs(i)[0]} 不屬於任何一門課")

    miss = closure(F) - set(F)
    if miss:
        errors.append(f"Foundations 不封閉：還要 {sorted(miss)}")
    used = {p for i in N if owner[i] == "agent" for p in N[i]["deps"] if owner[p] == "inference"}
    if used:
        errors.append(f"agent 的節點依賴 inference 的 {sorted(used)}：放進 FOUNDATION_NODES，或改邊")

    # ---- pass 與 beyond ----
    PASS, BEYOND = {"foundations": set(F)}, {"foundations": set()}
    for cid in main:
        if cid == "foundations" or not main[cid]:
            continue
        own = {i for i in N if owner[i] == cid}
        PASS[cid] = {i for i in own if N[i]["tier"] != "Expert" and any(l in main[cid] for l in lecs(i))}
        BEYOND[cid] = own - PASS[cid]
        for i in order(PASS[cid]):
            for p in N[i]["deps"]:
                if p in BEYOND[cid]:
                    errors.append(f"{cid}: {i} 要 pass，但它的前置 {p} 不在 pass（Expert，或只在選讀的堂）")

    by_id = {c["id"]: c for c in C.COURSES}

    def needs_of(cid, start):
        """start 這些節點用到、但不在這門課也不在 requires 的課裡的節點：直接的邊加上往前的封閉。"""
        have = set(start)
        for r in by_id[cid].get("requires", []):
            have |= PASS.get(r, set())
        direct = {}
        for i in start:
            for p in N[i]["deps"]:
                if p not in have and owner[p] != cid:
                    direct.setdefault(p, []).append(i)
        allof = (set(direct) | closure(direct)) - have
        return [{"node": p, "course": owner[p], **({"for": order(direct[p])} if p in direct else {})}
                for p in order(allof)]

    # ---- 組成輸出 ----
    out, lines = [], []
    for c in C.COURSES:
        cid = c["id"]
        e = {k: c[k] for k in ("id", "title", "status", "desc", "audience")}
        e["requires"] = c.get("requires", [])
        e["lessons"] = {"main": [{"key": k, "title": C.SHORT[k]} for k in main[cid]],
                        "optional": [{"key": k, "title": C.SHORT[k]} for k in opt[cid]]}
        if cid == "foundations":
            e["sections"] = [s for i in F for s in N[i]["src"]]
        if cid in PASS:
            e["nodes"] = {"pass": order(PASS[cid]), "beyond": order(BEYOND[cid])}
            e["needs"] = needs_of(cid, PASS[cid])
            n_pass, n_beyond = len(PASS[cid]), len(BEYOND[cid])
        else:   # 還沒寫的課：只有借用的現有節點
            reuse = [i for i in c.get("reuse", []) if i in N]
            for i in c.get("reuse", []):
                if i not in N:
                    errors.append(f"{cid}: reuse 的 {i} 不在 dag.json")
            e["reuse"] = [{"node": i, "course": owner[i], "src": N[i]["src"]} for i in reuse]
            e["needs"] = needs_of(cid, reuse)
            n_pass, n_beyond = 0, 0
        if c.get("todo"):
            e["todo"] = c["todo"]
        out.append(e)
        ext = "、".join(f"{x['node']}({x['course']})" for x in e["needs"]) or "無"
        lines.append(f"{c['title']:<18} {c['status']:<8} 主線 {len(main[cid]):>2} 堂、選讀 {len(opt[cid]):>2} 堂｜"
                     f"pass {n_pass:>2}、beyond {n_beyond:>2}"
                     + (f"、借用 {len(e['reuse'])}" if "reuse" in e else "") + f"｜課外前置：{ext}")

    owned = [i for i in N if owner[i]]
    counted = sum(len(PASS[c]) + len(BEYOND[c]) for c in PASS)
    if counted != len(owned):
        errors.append(f"節點沒有分完：{counted} / {len(owned)}")

    manifest = {
        "version": 1,
        "note": "Generated by tools/courses.py from tools/course.py and docs/dag.json. Do not edit by hand.",
        "pass_rule": "A course is passed when every node in nodes.pass meets the threshold. "
                     "nodes.pass = Basic and Intermediate nodes taught in the course's main lessons; "
                     "nodes.beyond = Expert nodes and nodes taught only in optional lessons.",
        "courses": out,
    }
    return manifest, errors, lines, len(N)


def main():
    check = "--check" in sys.argv
    manifest, errors, lines, n = build()
    for e in errors:
        print("ERROR:", e)
    if errors:
        sys.exit(1)
    text = json.dumps(manifest, ensure_ascii=False, indent=1) + "\n"
    if check:
        if not OUT.exists() or OUT.read_text(encoding="utf-8") != text:
            print("ERROR: docs/courses.json 沒有跟上 course.py 或 dag.json；跑 python3 -I tools/courses.py")
            sys.exit(1)
    else:
        OUT.write_text(text, encoding="utf-8")
        print("\n".join(lines))
    print(f"OK: {len(manifest['courses'])} courses, {n} nodes")


if __name__ == "__main__":
    main()
