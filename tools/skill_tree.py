#!/usr/bin/env python3
"""每一節都有題目、每一題都在學習地圖上、地圖的資料跟上題庫（2026-12-25；前兩項 2026-12-28 加）。

用法：
  python3 -I tools/skill_tree.py --check    # 只檢查，不寫檔；verify.sh、CI、push 前的 hook（tools/hooks/pre-push）會跑
  python3 -I tools/skill_tree.py --sync     # 資料舊了就重新產生 course-data.json，只動這一個檔；commit 時的 hook（tools/hooks/pre-commit）會跑

為什麼：〈我的學習〉的技能樹不讀頁面上的題庫，讀的是 docs/platform/course-data.json，上線當下算好的一份。
題庫改了、這份沒重算，頁面不會報錯，但刪掉的題還算在分母裡，那個觀念就永遠做不滿；新加的題做了也不算。

檢查什麼：照 docs/courses.json、docs/dag.json 和各頁的題庫重算一次，和 course-data.json 逐項比：
  - 課程、堂、堂名與順序
  - 每個觀念：屬於哪門課、哪一層、哪個主題，名字、前置、出處
  - 每個觀念的小測：哪幾節、節名、每一節有哪幾題（sections，算進點亮），別堂還有哪幾節也考它（more，只顯示）
再查兩件和資料新舊無關的事：
  - 有沒有節沒出題：課程的每一堂、每一章、每一個小節（p#iN-M）都要有小測；故意沒有的登記在 guide/quiz_waivers.tsv
  - 有沒有題目不在地圖上：每一節小測都要找得到一個觀念。先看 dag.json 的 quiz_src，再看觀念的 src（先對小節、再對整章）
圖示、分頁和觀念的排列順序不在這裡查：那些的來源在 learning-platform，不在這個 repo。

為什麼 more 不算進「答對八成就亮」：觀念只算第一個教它的那一堂，那一堂裡不管哪一章都算（guide/DAG.md〈每一題都在地圖上〉）。別堂的題也算的話，亮著的星會因為別堂補了題而熄掉，
只讀 Foundations 的人也要去做 Inference 的題。所以 more 只顯示在那顆星的說明裡。

資料舊了怎麼修：跑 --sync（產生資料的程式在另一個專案 learning-platform，要在 James 的 Mac 上跑）。頁面程式也要更新才用 npm run site。
算法和 learning-platform 的 tools/build-index.js 是同一套，改一邊要改另一邊。
"""
import json
import os
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
DATA = DOCS / "platform" / "course-data.json"
QUIZ = re.compile(r'<script type="application/json" id="quiz">(.*?)</script>', re.S)
WAIVERS = ROOT / "guide" / "quiz_waivers.tsv"
KINDS = ("合考", "待出題")
MAX_LINES = 10   # 三類各印這麼多；verify.sh 只印最後 40 行


def load(path):
    return json.loads(path.read_text(encoding="utf-8"))


def questions(q, sec):
    return [u["id"] for u in q["unit"] if u.get("choices") and u["ks"] == sec["id"]]


def expected():
    """照現在的內容重算：回傳 (courses, pages, nodes, html, quizzes, orphans)。前三個的形狀和 course-data.json 一樣，但沒有圖示與順序。"""
    courses = load(DOCS / "courses.json")["courses"]
    raw = load(DOCS / "dag.json")
    dag = {n["id"]: n for n in raw["nodes"]}
    html = {p.stem: p.read_text(encoding="utf-8") for p in sorted(DOCS.glob("*.html"), key=lambda p: p.stem)}
    quizzes = {k: json.loads(m.group(1)) if (m := QUIZ.search(t)) else None for k, t in html.items()}
    quiz = quizzes.get

    def sections(page, anchor):
        """出處是一整章（i1）就收那一章的每一節；是一節（i1-4）就收那一節，那一節沒有題庫才退回整章。"""
        q = quiz(page)
        if not q:
            return []
        chapter = [s for s in q["sections"] if s["from"].split("-")[0] == anchor.split("-")[0]]
        exact = [s for s in chapter if s["from"] == anchor]
        out = [{"id": s["id"], "from": s["from"], "title": s["title"],
                "questions": questions(q, s)}
               for s in (exact if "-" in anchor and exact else chapter)]
        return [s for s in out if s["questions"]]

    pages = [(l["key"], l["title"]) for c in courses for l in c["lessons"]["main"] + c["lessons"]["optional"]]
    # 不在課程清單、但有題庫的頁（L1 的補充頁）：名字用頁面的 <title>
    pages += [(k, re.search(r"<title>(.*?) · ", html[k]).group(1)) for k in quizzes if quizzes[k] and k not in dict(pages)]
    nodes = {}
    for c in courses:
        main = [l["key"] for l in c["lessons"]["main"]]
        for kind in ("pass", "beyond"):
            for i in c.get("nodes", {}).get(kind, []):
                n = dag[i]
                # 要 pass 的觀念用這門課第一個教它的主線堂，其餘的用它的主場
                src = next((s for s in n["src"] if s.split("#")[0] in main), None) if kind == "pass" else n["src"][0]
                if not src:
                    continue
                page, anchor = src.split("#")
                secs = sections(page, anchor)
                nodes[i] = {"course": c["id"], "band": 2 if kind == "beyond" else 0 if n["tier"] == "Basic" else 1,
                            "theme": n["theme"], "name": n["short"], "claim": n["name"], "deps": n["deps"],
                            "page": page, "anchor": anchor, "sections": secs}
    # 其餘的節：同一個觀念又講一次。在同一堂的別章算進點亮（sections），在別堂只顯示（more）。
    # 找它的主人：明寫的 quiz_src 先，再看觀念的 src；先對小節，再對整章
    home = {}
    for src, i in [(x["src"], x["node"]) for x in raw.get("quiz_src", [])] + [(s, i) for i in dag for s in dag[i]["src"]]:
        home.setdefault(src, i)
    mine = {(n["page"], s["id"]) for n in nodes.values() for s in n["sections"]}
    more, orphans = {}, []
    for page, q in quizzes.items():
        for s in q["sections"] if q else []:
            ids = questions(q, s)
            if not ids or (page, s["id"]) in mine:
                continue
            i = home.get(f'{page}#{s["from"]}') or home.get(f'{page}#{s["from"].split("-")[0]}')
            sec = {"id": s["id"], "from": s["from"], "title": s["title"], "questions": ids}
            if i not in nodes:
                orphans.append(f'{page} #{s["from"]}〈{s["title"]}〉的 {len(ids)} 題（{"、".join(ids)}）不在學習地圖上')
            elif nodes[i]["page"] == page:
                nodes[i]["sections"].append(sec)
            else:
                more.setdefault(i, {}).setdefault(page, []).append(sec)
    lookup = {e["src"] for e in raw.get("excluded", [])}
    for i, n in nodes.items():
        n["more"] = [{"page": k, "sections": v} for k, v in more[i].items()] if i in more else None
        q = quiz(n["page"]) or {"sections": []}
        order = [s["id"] for s in q["sections"]]
        n["sections"].sort(key=lambda s: order.index(s["id"]))
        # 章考試：這個觀念用到的每一章都有考試，才記 exams；查閱章不考試，不算（和 build-index.js 同一套）
        chs = [ch for ch in dict.fromkeys(x["from"].split("-")[0] for x in n["sections"]) if f'{n["page"]}#{ch}' not in lookup]
        exams = [{"ch": ch, "questions": [e["id"] for e in q.get("chapter_exam", []) if e["ch"] == ch]} for ch in chs]
        n["exams"] = exams if exams and all(e["questions"] for e in exams) else None

    out = [{**{k: c[k] for k in ("id", "title", "status", "audience", "desc")},
            "lessons": [{"key": l["key"], "title": l["title"], "quiz": bool(quiz(l["key"]))}
                        for l in c["lessons"]["main"]]} for c in courses]
    return out, pages, nodes, html, quizzes, orphans


def waivers():
    """guide/quiz_waivers.tsv：{(page, id): (kind, 說明)}。"""
    rows = [l.split("\t") for l in WAIVERS.read_text(encoding="utf-8").splitlines() if l.strip() and not l.startswith("#")]
    return {(r[0], r[1]): (r[2], r[3]) for r in rows}


def untested(lessons, html, quizzes, nodes):
    """沒有小測的堂、章、小節、觀念。登記過的不算；登記了卻已經有小測的，也要拿掉。回傳 (errors, 待出題的提醒)。"""
    waived, used, errors = waivers(), set(), []
    excluded = {e["src"] for e in load(DOCS / "dag.json").get("excluded", [])}   # 查閱章：整章一節就夠
    errors += [f"quiz_waivers.tsv 的 {p} {i}：第三欄要是 {'／'.join(KINDS)}" for (p, i), (k, _) in waived.items() if k not in KINDS]

    def gap(page, i, what):
        for key in ((page, i), (page, i.split("-")[0]), (page, "*")):
            if key in waived:
                used.add(key)
                return
        errors.append(f"{page} {'' if i == '*' else '#' + i}{what}")

    for page, t in html.items():
        q = quizzes[page]
        if not q:
            if page in lessons:
                gap(page, "*", "整堂沒有題庫")
            continue
        starts = {s["from"] for s in q["sections"] if questions(q, s)}
        for s in q["sections"]:
            if s["from"] not in starts:
                gap(page, s["from"], f'〈{s["title"]}〉沒有選擇題')
        for ch in re.findall(r'<div class="idea" id="(i\d+)"', t):
            if f"{page}#{ch}" in excluded:
                continue
            if ch not in q["scope"]:
                gap(page, ch, " 這一章不在題庫的 scope，沒有題目")
                continue
            subs = re.findall(rf'<p id="({ch}-\d+)"[^>]*>(.*?)</p>', t, re.S)
            for k, (i, title) in enumerate(subs):
                # 章首只有一句過場時，第一個小節本來就和章首同一節（QUIZ.md）
                if i not in starts and not (k == 0 and ch in starts):
                    gap(page, i, f"〈{re.sub('<[^>]+>', '', title).strip()[:24]}…〉沒有自己的小測")
    for i, n in nodes.items():
        if not n["sections"]:
            gap(n["page"], n["anchor"], f"：觀念 {i} 在地圖上，但一題都沒有")
    errors += [f"quiz_waivers.tsv 的 {p} {i} 已經用不到了，刪掉那一行" for p, i in waived if (p, i) not in used]
    return errors, [f"{p} {i}（{note}）" for (p, i), (k, note) in waived.items() if k == "待出題"]


LABEL = {"course": "課程", "band": "層", "theme": "主題", "name": "名字", "claim": "說明", "deps": "前置",
         "page": "出處的堂", "anchor": "出處的節"}


def diff_node(i, want, have):
    """一個觀念哪裡不一樣。題目的差別最要緊，排在前面。"""
    out = []
    w = [q for s in want["sections"] for q in s["questions"]]
    h = [q for s in have["sections"] for q in s["questions"]]
    gone, new = [q for q in h if q not in w], [q for q in w if q not in h]
    if gone:
        out.append(f"題庫已經沒有 {'、'.join(gone)}，技能樹還在算")
    if new:
        out.append(f"題庫有 {'、'.join(new)}，技能樹沒有")
    if not gone and not new and want["sections"] != have["sections"]:
        out.append("小測的節名、分節或題目順序不一樣")
    if want["more"] != have.get("more"):
        out.append("別堂也考這個觀念的題（more）不一樣")
    if want["exams"] != have.get("exams"):
        out.append("章考試的題和題庫的 chapter_exam 不一樣")
    out += [f"{LABEL[k]}不一樣" for k in LABEL if want[k] != have.get(k)]
    return [f"{want['page']} {i}（{want['name']}）：{'；'.join(out)}"] if out else []


def compare(data, courses, pages, nodes):
    have = {n["id"]: n for n in data["nodes"]}
    errors = []
    for i in nodes:
        errors += diff_node(i, nodes[i], have[i]) if i in have else [f"{i}（{nodes[i]['name']}）：技能樹沒有這個觀念"]
    errors += [f"{i}（{have[i]['name']}）：dag.json 或 courses.json 已經沒有這個觀念，技能樹還有" for i in have if i not in nodes]
    lessons = [{**c, "lessons": [{k: v for k, v in l.items() if k != "concepts"} for l in c["lessons"]]}
               for c in data["courses"]]
    if lessons != courses:
        errors.append("課程、主線的堂、堂名或順序和 courses.json 不一樣")
    if list(data["pages"].items()) != pages:
        errors.append("全部的堂、堂名或順序和 courses.json 不一樣")
    return errors


def platform():
    """learning-platform 和 cs2680 放在同一個資料夾；從 worktree 往上找也找得到。CI 上沒有它。"""
    return next((p / "learning-platform" for p in ROOT.parents if (p / "learning-platform/tools/build-index.js").exists()), None)


def sync():
    """重新產生 course-data.json。只動這一個檔：頁面程式可能有別的 session 做到一半，不能跟著上線（那是 npm run site 的事）。"""
    lp = platform()
    if not lp:
        sys.exit("找不到 learning-platform，資料要在 James 的 Mac 上重新產生")
    env = {**os.environ, "DOCS": str(DOCS), "SITE": "1", "OUT": str(DATA)}
    r = subprocess.run(["node", str(lp / "tools/build-index.js")], env=env, capture_output=True, text=True)
    if r.returncode:
        sys.exit(r.stderr or r.stdout)


def show(title, errors, fix):
    if not errors:
        return
    for e in errors[:MAX_LINES]:
        print("ERROR:", e)
    if len(errors) > MAX_LINES:
        print(f"……還有 {len(errors) - MAX_LINES} 個")
    print(f"{title}（{len(errors)} 處）。{fix}")


def main():
    if sys.argv[1:] not in (["--check"], ["--sync"]):
        sys.exit("用法：python3 -I tools/skill_tree.py --check（或 --sync）")
    courses, pages, nodes, html, quizzes, orphans = expected()
    stale = compare(load(DATA), courses, pages, nodes)
    if sys.argv[1] == "--sync":
        if stale:
            sync()
            left = compare(load(DATA), courses, pages, nodes)
            print(f"學習地圖的資料更新了（{len(stale)} 處）" if not left else "重新產生之後還是對不上：" + left[0])
            sys.exit(1 if left else 0)
        return
    listed = {l["key"] for c in load(DOCS / "courses.json")["courses"] for l in c["lessons"]["main"] + c["lessons"]["optional"]}
    gaps, todo = untested(listed, html, quizzes, nodes)
    for x in todo:
        print("warn 還沒出題：", x)
    show("有地方沒有題目", gaps, "補題照 .claude/skills/build-quiz/SKILL.md；題目在鄰節、或之後才補，就在 guide/quiz_waivers.tsv 登記一行")
    show("有題目不在學習地圖上", orphans, "在 docs/dag.json 的 quiz_src 加一行，寫這一節（或整章）屬於哪個觀念")
    show("學習地圖的資料是舊的", stale, "跑 python3 -I tools/skill_tree.py --sync，再 commit docs/platform/course-data.json")
    if gaps or orphans or stale:
        sys.exit(1)
    count = lambda secs: sum(len(s["questions"]) for s in secs)
    lit = len({(n["page"], q) for n in nodes.values() for s in n["sections"] for q in s["questions"]})
    rest = sum(count(m["sections"]) for n in nodes.values() for m in n["more"] or [])
    print(f"OK: {len(nodes)} concepts, {lit + rest} questions ({lit} light a star, {rest} from other lessons)")


if __name__ == "__main__":
    main()
