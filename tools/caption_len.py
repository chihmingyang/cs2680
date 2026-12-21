#!/usr/bin/env python3
"""列出圖說太長的圖（只提示）。規則：guide/STYLE_ARTICLE.md 第 6 節〈圖說一行，最多兩行〉。
用法：python3 -I tools/caption_len.py docs/l07.html [--list]
桌機一行約 55 個全形字，超過 110 字算超過兩行。"""
import re, sys
LIMIT = 110
def main():
    path = sys.argv[1]; s = open(path, encoding="utf8").read()
    hits = []
    for m in re.finditer(r'<figure class="diagram[^"]*"[^>]*>.*?<figcaption>(.*?)</figcaption>', s, re.S):
        t = re.sub(r"<[^>]+>", "", m.group(1)).strip()
        if len(t) > LIMIT:
            hits.append((s[:m.start()].count("\n") + 1, len(t), t[:30]))
    if hits:
        print(f"圖說超過兩行的圖：{len(hits)} 張（圖說一行為準，說明畫進圖裡；--list 看是哪幾張）")
        if "--list" in sys.argv:
            for line, n, t in hits: print(f"  第 {line} 行　{n} 字　{t}…")
if __name__ == "__main__":
    main()
