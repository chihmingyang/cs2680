#!/usr/bin/env python3
"""字元與數學記號的檢查：讀者看得到的每一個字，站台的字型都畫得好（2026-12-21）。

用法：python3 -I tools/check_glyphs.py docs/l07.html [docs/l09.html …]    乾淨時最後一行是 OK

起因：James 看到 L7 的根號脫節。√ 不在 IBM Plex Sans 裡，瀏覽器拿 Noto Sans TC 的全形字來補，橫線蓋不住式子。
只擋 √ 一個字，擋不住同一類的 ⁵⁰、dk、p^k，所以這裡檢查的是整類：

  1. 字型沒有：正文、圖、題庫的字，不在 Plex Sans 也不在 Noto Sans TC，讀者看到什麼由他的裝置決定。
     單獨站著的圖示（ICONS）除外。
  2. 要和鄰居接起來的記號：√、組合用的橫線、Plex 沒有的上下標字。補來的字高低粗細對不上，一律用標記
     （正文 <msqrt>、<sup>、<sub>；圖 path.dg-root、tspan.dg-ss）。題庫是純文字，app.js 會換，所以不查這一條。
  3. 用純文字拼的記號：p^k、d_k，和掉了下標的 dk、Hkv。pass^k 是指標的名字，除外；<code>、<pre> 不查。
  4. 全形的 ＋ ＝ 夾在數字或英文旁邊：同一條式子的 × ÷ 是半形，要一致。
  5. <math> 裡的字不在自帶的數學字型子集裡：那個字會掉回裝置的字型（把字加進 tools/fonts.py 的 keep，重跑）。

字型有哪些字，讀 tools/font_coverage.json（tools/fonts.py 產生）。
"""
import html
import json
import re
import sys
import unicodedata
from pathlib import Path

COV = json.loads((Path(__file__).resolve().parent / "font_coverage.json").read_text(encoding="utf-8"))
PLEX, NOTO, MATH = (set(COV[k]) for k in ("plex", "noto", "math"))
ICONS = set("✗✕⋮❚")
JOIN = set("√∛∜‾")
SCRIPT = {c for c in map(chr, [*range(0x2070, 0x209D), *range(0x1D2C, 0x1D6B)]) if c not in PLEX}
LOST = re.compile(r"(?<![A-Za-z_])(?:dk|dv|dq|Hkv|dff|dmodel|WO|WQ|WK|WV)(?![A-Za-z_])")
CARET = re.compile(r"(?:(?<![A-Za-z])[A-Za-z]|[0-9)）])\^[A-Za-z0-9]+")
UNDER = re.compile(r"(?<![A-Za-z0-9_])[A-Za-z]_(?:[A-Za-z]{1,2}|[0-9])(?![A-Za-z0-9_])")
WIDE = re.compile(r"[A-Za-z0-9%)] ?[＋＝]|[＋＝] ?[A-Za-z0-9(]")
ITALIC = {}  # <mi> 只有一個字母時，瀏覽器換成數學斜體
for i in range(26):
    ITALIC[chr(65 + i)] = chr(0x1D434 + i)
    ITALIC[chr(97 + i)] = "\u210e" if i == 7 else chr(0x1D44E + i)

han = lambda c: "\u3400" <= c <= "\u9fff" or c >= "\U00020000"


def scan(path):
    src = Path(path).read_text(encoding="utf-8")
    bad = []
    say = lambda ln, why, t, a, b: bad.append(f"{path}:{ln}: {why}：…{t[max(0, a - 12):b + 12].strip()}…")

    def missing(ln, t):
        for m in re.finditer(r"[^\x00-\x7f]", t):
            c = m[0]
            if not (han(c) or c in PLEX or c in NOTO or c in ICONS or c in JOIN or c in SCRIPT or unicodedata.combining(c)):
                say(ln, f"站台的字型都沒有 {c}（U+{ord(c):04X}）", t, m.start(), m.end())

    q = re.search(r'<script type="application/json" id="quiz">(.*?)</script>', src, re.S)
    body = re.sub(r"<(script|style)\b.*?</\1>|<!--.*?-->", lambda m: "\n" * m[0].count("\n"), src, flags=re.S)
    stack, ln = [], 1
    for t in re.split(r"(<[^>]*>)", body):
        if t.startswith("<"):
            m = re.match(r"<(/?)(math|mi|mtext|pre|code|title)\b", t)
            if m and not m[1]:
                stack.append(m[2])
            elif m and stack and stack[-1] == m[2]:
                stack.pop()
        elif t.strip() and "title" not in stack:
            t2 = html.unescape(t)
            if "math" in stack and "mtext" not in stack:
                one = stack[-1] == "mi" and len(t2.strip()) == 1
                for c in t2.strip():
                    c2 = ITALIC.get(c, c) if one else c
                    if c2 not in MATH and not c.isspace():
                        say(ln, f"數學字型的子集沒有 {c}（加進 tools/fonts.py 的 keep）", t2, 0, len(t2))
            else:
                missing(ln, t2)
                for m in re.finditer(r"\S", t2):
                    if m[0] in JOIN or m[0] in SCRIPT or unicodedata.combining(m[0]):
                        say(ln, f"{m[0]} 用字元拼，會和旁邊對不齊；改用 <msqrt>、<sup>、<sub>（圖用 path.dg-root、tspan.dg-ss）", t2, m.start(), m.end())
                if not {"pre", "code"} & set(stack):
                    for rx, why in ((CARET, "次方改用 <sup>"), (UNDER, "下標改用 <sub>"), (LOST, "掉了下標，改用 <sub>"), (WIDE, "式子裡的 ＋ ＝ 改成半形")):
                        for m in rx.finditer(t2):
                            say(ln, why, t2, m.start(), m.end())
        ln += t.count("\n")
    if q:
        base = src[:q.start(1)].count("\n") + 1
        data = json.loads(q[1])
        seen = [s["title"] for s in data["sections"]]
        for u in data.get("unit", []) + data.get("integration", []):
            seen += [u["q"], *u.get("key", [])]
            for c in u.get("choices", []):
                seen += [c.get("t", ""), c.get("why", "")]
        for t in seen:
            at = lambda: base + q[1][: max(0, q[1].find(json.dumps(t, ensure_ascii=False)))].count("\n")
            missing(at(), t)
            for rx, why in ((LOST, "掉了下標，題庫寫成 d_k"), (WIDE, "式子裡的 ＋ ＝ 改成半形")):
                for m in rx.finditer(t):
                    say(at(), why, t, m.start(), m.end())
    return bad


if __name__ == "__main__":
    out = [x for p in sys.argv[1:] for x in scan(p)]
    print("\n".join(out + [f"{len(out)} 處"] if out else ["OK"]))
    sys.exit(1 if out else 0)
