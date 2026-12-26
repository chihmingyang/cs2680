#!/usr/bin/env python3
"""技能樹的資料有沒有跟上題庫（2026-12-25）。

用法：
  python3 -I tools/skill_tree.py --check    # 只檢查，不寫檔；verify.sh 會跑

為什麼：〈我的學習〉的技能樹不讀頁面上的題庫，讀的是 docs/platform/course-data.json，上線當下算好的一份。
題庫改了、這份沒重算，頁面不會報錯，但刪掉的題還算在分母裡，那個觀念就永遠做不滿；新加的題做了也不算。

檢查什麼：照 docs/courses.json、docs/dag.json 和各頁的題庫重算一次，和 course-data.json 逐項比：
  - 課程、堂、堂名與順序
  - 每個觀念：屬於哪門課、哪一層、哪個主題，名字、前置、出處
  - 每個觀念的小測：哪幾節、節名、每一節有哪幾題
圖示、分頁和觀念的排列順序不在這裡查：那些的來源在 learning-platform，不在這個 repo。

沒過怎麼修：這裡不能修，資料由另一個專案 learning-platform 產生，錯誤訊息最後一行是要跑的指令。
算法和 learning-platform 的 tools/build-index.js 是同一套，改一邊要改另一邊。
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
DATA = DOCS / "platform" / "course-data.json"
QUIZ = re.compile(r'<script type="application/json" id="quiz">(.*?)</script>', re.S)
MAX_LINES = 30   # verify.sh 只印最後 40 行，留位置給結尾的指令


def load(path):
    return json.loads(path.read_text(encoding="utf-8"))


def expected():
    """照現在的內容重算：回傳 (courses, pages, nodes)，形狀和 course-data.json 一樣，但沒有圖示與順序。"""
    courses = load(DOCS / "courses.json")["courses"]
    dag = {n["id"]: n for n in load(DOCS / "dag.json")["nodes"]}
    quizzes = {}

    def quiz(page):
        if page not in quizzes:
            m = QUIZ.search((DOCS / f"{page}.html").read_text(encoding="utf-8"))
            quizzes[page] = json.loads(m.group(1)) if m else None
        return quizzes[page]

    def sections(page, anchor):
        """出處是一整章（i1）就收那一章的每一節；是一節（i1-4）就收那一節，那一節沒有題庫才退回整章。"""
        q = quiz(page)
        if not q:
            return []
        chapter = [s for s in q["sections"] if s["from"].split("-")[0] == anchor.split("-")[0]]
        exact = [s for s in chapter if s["from"] == anchor]
        out = [{"id": s["id"], "from": s["from"], "title": s["title"],
                "questions": [u["id"] for u in q["unit"] if u.get("choices") and u["ks"] == s["id"]]}
               for s in (exact if "-" in anchor and exact else chapter)]
        return [s for s in out if s["questions"]]

    pages = [(l["key"], l["title"]) for c in courses for l in c["lessons"]["main"] + c["lessons"]["optional"]]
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
                # 章考試：這個觀念用到的每一章都有考試，才記 exams（和 build-index.js 同一套）
                chs = list(dict.fromkeys(x["from"].split("-")[0] for x in secs))
                exams = [{"ch": ch, "questions": [e["id"] for e in (quiz(page) or {}).get("chapter_exam", []) if e["ch"] == ch]}
                         for ch in chs]
                nodes[i] = {"course": c["id"], "band": 2 if kind == "beyond" else 0 if n["tier"] == "Basic" else 1,
                            "theme": n["theme"], "name": n["short"], "claim": n["name"], "deps": n["deps"],
                            "page": page, "anchor": anchor, "sections": secs,
                            "exams": exams if exams and all(e["questions"] for e in exams) else None}
    out = [{**{k: c[k] for k in ("id", "title", "status", "audience", "desc")},
            "lessons": [{"key": l["key"], "title": l["title"], "quiz": bool(quiz(l["key"]))}
                        for l in c["lessons"]["main"]]} for c in courses]
    return out, pages, nodes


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
    if want["exams"] != have.get("exams"):
        out.append("章考試的題和題庫的 chapter_exam 不一樣")
    out += [f"{LABEL[k]}不一樣" for k in LABEL if want[k] != have.get(k)]
    return [f"{want['page']} {i}（{want['name']}）：{'；'.join(out)}"] if out else []


def compare(data):
    courses, pages, nodes = expected()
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
    total = len({(n["page"], q) for n in nodes.values() for s in n["sections"] for q in s["questions"]})
    return errors, len(nodes), total


def fix_command():
    """learning-platform 和 cs2680 放在同一個資料夾；從 worktree 往上找也找得到。CI 上沒有它，只印寫法。"""
    for p in ROOT.parents:
        if (p / "learning-platform" / "tools" / "build-site.js").exists():
            return f'npm --prefix "{p / "learning-platform"}" run site -- "{ROOT}"'
    return 'npm --prefix <learning-platform 的路徑> run site -- <這個 repo 的路徑>'


def main():
    if sys.argv[1:] != ["--check"]:
        sys.exit("用法：python3 -I tools/skill_tree.py --check")
    errors, n, total = compare(load(DATA))
    if not errors:
        print(f"OK: {n} concepts, {total} questions")
        return
    for e in errors[:MAX_LINES]:
        print("ERROR:", e)
    if len(errors) > MAX_LINES:
        print(f"……還有 {len(errors) - MAX_LINES} 個")
    print(f"技能樹的資料是舊的（{len(errors)} 處）。在 James 的 Mac 上重新產生，再把 docs/platform/ 一起 commit"
          "（正常只有 course-data.json 會變）：")
    print(fix_command())
    sys.exit(1)


if __name__ == "__main__":
    main()
