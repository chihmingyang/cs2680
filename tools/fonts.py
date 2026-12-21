#!/usr/bin/env python3
"""站台字型的兩份產物：MathML 用的字型子集、給 check_glyphs.py 用的字元表。平常不必跑。

用法（要換字型、或 check_glyphs 說「數學字型沒有這個字」時才跑）：
    pip install --break-system-packages fonttools brotli
    mkdir -p /tmp/fonts && cd /tmp/fonts && npm i @fontsource/ibm-plex-sans @fontsource/noto-sans-tc @fontsource/stix-two-math
    python3 tools/fonts.py /tmp/fonts/node_modules/@fontsource

寫出：
  docs/fonts/stix-two-math-subset.woff2   STIX Two Math（OFL-1.1，授權在旁邊的 STIX-OFL.txt）的子集，保留 MATH 表
  tools/font_coverage.json                Plex Sans、Noto Sans TC、數學字型各有哪些字（不列中日韓漢字）

為什麼自帶數學字型（2026-12-21）：MathML 的根號要靠字型的 MATH 表才會長高、接上橫線。Mac、Windows 內建有這種字型，
Android 和多數 Linux 沒有；沒有的時候瀏覽器拿一般的 √ 來補，根號又會和橫線脫節。
"""
import json, re, sys
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
SRC = Path(sys.argv[1])

keep = set(range(0x20, 0x7F)) | {0xB1, 0xB7, 0xD7, 0xF7, 0x210E, 0x2113}
keep |= set(range(0x391, 0x3CA)) | set(range(0x1D434, 0x1D468)) | set(range(0x1D6E2, 0x1D71C))  # 希臘字母、數學斜體
keep |= {ord(c) for c in "−∗√∑∏∫∂∇∞≈≠≡≤≥≪≫∈∉⊂∪∩→←⇒⇔↦∀∃⋅⋯…⌈⌉⌊⌋‖′ˆ˜¯‾∣"}
out = ROOT / "docs/fonts/stix-two-math-subset.woff2"
opt = subset.Options(flavor="woff2", layout_features=["*"], notdef_outline=True)
f = subset.load_font(str(SRC / "stix-two-math/files/stix-two-math-latin-400-normal.woff2"), opt)
s = subset.Subsetter(opt)
s.populate(unicodes=keep)
s.subset(f)
assert "MATH" in f

# 根號有好幾個高度，字型裡越高的越寬（794 → 1212）。瀏覽器按最寬的那個留位置（MathML Core 的規定），
# 小根號後面就空一截：「√2   × SE」。把高的橫向壓窄到接近一般大小，空隙就消失；LaTeX 的字型也是各高度差不多寬。
WIDTH = 850
rad = f.getBestCmap()[0x221A]
mv = f["MATH"].table.MathVariants
con = mv.VertGlyphConstruction[mv.VertGlyphCoverage.glyphs.index(rad)]
for g in {r.VariantGlyph for r in con.MathGlyphVariantRecord} | {p.glyph for p in con.GlyphAssembly.PartRecords}:
    w, _ = f["hmtx"][g]
    if w > WIDTH:
        gl = f["glyf"][g]
        gl.coordinates.scale((WIDTH / w, 1))
        gl.coordinates.toInt()
        gl.recalcBounds(f["glyf"])
        f["hmtx"][g] = (WIDTH, gl.xMin)
subset.save_font(f, str(out), opt)


def web_cover(pkg):
    """瀏覽器真的用得到的字：字型裡有，而且落在 CSS 的 unicode-range 裡。"""
    got = set()
    css = (SRC / pkg / "400.css").read_text()
    for b in css.split("@font-face")[1:]:
        cm = set(TTFont(SRC / pkg / re.search(r"\./(files/[^)]+\.woff2)", b).group(1)).getBestCmap())
        for r in re.search(r"unicode-range:([^;]+)", b).group(1).split(","):
            a, _, z = r.strip()[2:].partition("-")
            got |= {c for c in range(int(a, 16), int(z or a, 16) + 1) if c in cm}
    return got


HAN = lambda c: 0x3400 <= c <= 0x9FFF or 0xF900 <= c <= 0xFAFF or c >= 0x20000
data = {
    "plex": "".join(map(chr, sorted(c for c in web_cover("ibm-plex-sans") if c > 0x7E))),
    "noto": "".join(map(chr, sorted(c for c in web_cover("noto-sans-tc") if c > 0x7E and not HAN(c)))),
    "math": "".join(map(chr, sorted(TTFont(out).getBestCmap()))),
}
(ROOT / "tools/font_coverage.json").write_text(json.dumps(data, ensure_ascii=True, indent=0) + "\n", encoding="utf-8")
print(out.name, out.stat().st_size, "bytes;", {k: len(v) for k, v in data.items()})
