#!/usr/bin/env python3
"""列出圖說超過兩行的圖（只提示）。規則：guide/STYLE_ARTICLE.md 第 6 節〈圖說一行，最多兩行〉。
用法：python3 -I tools/caption_len.py docs/l07.html [--list]
桌機的圖說一行寬 50 個全形字；半形字（英文、數字、空格）算 0.56 個。寬度超過 98 就當成超過兩行（行尾放不下的詞會提早換行，所以不是 100）：
2026-12-24 對 1280px 瀏覽器實際排出來的行數校準過，三行以上的都抓得到，剛好卡在兩行邊緣的也會列出來。"""
import html, re, sys
LINE = 50
LIMIT = 98
def width(t): return sum(1 if ord(c) > 0x2E80 else .56 for c in t)
def main():
    path = sys.argv[1]; s = open(path, encoding="utf8").read()
    hits = []
    for m in re.finditer(r'<figure class="diagram[^"]*"[^>]*>.*?<figcaption>(.*?)</figcaption>', s, re.S):
        t = html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", m.group(1)))).strip()
        if width(t) > LIMIT:
            hits.append((s[:m.start()].count("\n") + 1, width(t) / LINE, t[:30]))
    if hits:
        print(f"圖說超過兩行的圖：{len(hits)} 張（圖說一行為準，說明畫進圖裡；--list 看是哪幾張）")
        if "--list" in sys.argv:
            for line, n, t in hits: print(f"  第 {line} 行　約 {n:.1f} 行　{t}…")
if __name__ == "__main__":
    main()
