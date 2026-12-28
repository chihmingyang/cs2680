#!/usr/bin/env python3
"""題庫每條觀念的 `at`（在頁面的哪一段）還找得到嗎。改過正文之後跑；`quiz.py check` 不看這件事。

  python3 -I tools/quiz_at.py docs/l02.html

印四種：NOHIT（那個定位不存在了）、OTHER（定位落在別的節）、FOLD（觀念只寫在收合註裡，不該考，QUIZ.md）、
DRIFT（定位還在，但同一章有另一段和觀念的字重疊得多很多：前面加了一段或一條清單，段號往後推，`at` 沒跟著改。
2026-12-28：L7 第 1 章加了四條清單，14 個觀念的定位歪了兩天，NOHIT 抓不到）。
NOHIT 會讓 exit code 變 1；另外三種看一次就好。
"""
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import quiz  # noqa: E402


DRIFT = .25   # 別段的重疊比現在的定位多這麼多才印


def bigrams(t):
    t = re.sub(r"[\s，。、；：「」（）〈〉()]", "", t.lower())
    return {t[i:i + 2] for i in range(len(t) - 1)}


def drift(p, hits, um):
    """(better place, overlap now, overlap there) when another unit of the chapter fits the point far better."""
    want = bigrams(p["t"])
    if not want or not hits:
        return None
    score = lambda u: len(want & bigrams(u[1])) / len(want)
    now = max(score(u) for u in hits)
    ch = hits[0][0].split()[0]
    best = max((u for u in um if u[0].split()[0] == ch), key=score)
    return (best[0], now, score(best)) if score(best) - now > DRIFT else None


def main(path):
    src, q = quiz.load(path)
    if not q:
        print(f"ok {path}：沒有題庫")
        return 0
    um = quiz.unit_map(src, q)
    bad = other = fold = moved = 0
    for s in q["sections"]:
        for p in s.get("points", []):
            hits = []
            for a in p.get("at", []):
                hit = quiz.resolve(a, um)
                hits += hit or []
                if not hit:
                    print("NOHIT", p["id"], a)
                    bad += 1
                elif not any(u[2] == s["id"] for u in hit):
                    print("OTHER", p["id"], a, sorted({str(u[2]) for u in hit}))
                    other += 1
                if " 註 " in a and p["type"] != "evidence":
                    print("FOLD ", p["id"], a)
                    fold += 1
            d = drift(p, hits, um)
            if d:
                print(f"DRIFT {p['id']} {p.get('at')} → {d[0]}（{d[1]:.0%} → {d[2]:.0%}）{p['t'][:40]}")
                moved += 1
    print(f"{'FAIL' if bad else 'ok'} {path}：找不到 {bad}、在別節 {other}、只在收合註 {fold}、可能歪掉 {moved}")
    return 1 if bad else 0


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    sys.exit(main(sys.argv[1]))
