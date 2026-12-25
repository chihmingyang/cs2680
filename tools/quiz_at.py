#!/usr/bin/env python3
"""題庫每條觀念的 `at`（在頁面的哪一段）還找得到嗎。改過正文之後跑；`quiz.py check` 不看這件事。

  python3 -I tools/quiz_at.py docs/l02.html

印三種：NOHIT（那個定位不存在了）、OTHER（定位落在別的節）、FOLD（觀念只寫在收合註裡，不該考，QUIZ.md）。
NOHIT 會讓 exit code 變 1；另外兩種看一次就好。
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import quiz  # noqa: E402


def main(path):
    src, q = quiz.load(path)
    um = quiz.unit_map(src, q)
    bad = other = fold = 0
    for s in q["sections"]:
        for p in s.get("points", []):
            for a in p.get("at", []):
                hit = quiz.resolve(a, um)
                if not hit:
                    print("NOHIT", p["id"], a)
                    bad += 1
                elif not any(u[2] == s["id"] for u in hit):
                    print("OTHER", p["id"], a, sorted({str(u[2]) for u in hit}))
                    other += 1
                if " 註 " in a and p["type"] != "evidence":
                    print("FOLD ", p["id"], a)
                    fold += 1
    print(f"{'FAIL' if bad else 'ok'} {path}：找不到 {bad}、在別節 {other}、只在收合註 {fold}")
    return 1 if bad else 0


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    sys.exit(main(sys.argv[1]))
