#!/usr/bin/env python3
"""把每一張圖和它前後的字拍在同一張截圖裡，給「圖文一起審」用（.claude/skills/figure-text-review/SKILL.md）。

用法：python3 -I tools/fig_shots.py docs/l09.html OUT_DIR [圖的編號,圖的編號…] [--dark] [--phone]
每張圖拍：前一段（最後 120px 以外不截）、整個 figure（圖、圖說、滑桿）、後面兩個區塊。檔名 l09-07.png，編號照頁面順序、從 1 開始，
和 `tools/fig_text.py list` 印的一樣。同時寫 OUT_DIR/l09.txt：每張圖的編號、所在小節、圖上的字、圖說、前後的正文。

為什麼：審查包把圖印成一段文字（aria-label），審查者讀的是兩段文字，體會不到眼睛要在圖和字之間上下跑（2026-12-30）。
"""
import re, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

args = [a for a in sys.argv[1:] if not a.startswith("--")]
src, out = Path(args[0]).resolve(), Path(args[1]).resolve()
only = {int(x) for x in args[2].split(",")} if len(args) > 2 else None
dark, phone = "--dark" in sys.argv, "--phone" in sys.argv
out.mkdir(parents=True, exist_ok=True)

JS = r"""el => {
  for (let d = el.closest('details'); d; d = d.parentElement.closest('details')) d.open = true;
  const flat = n => (n?.innerText ?? '').replace(/\s+/g, ' ').trim();
  const text = n => { if (!n) return ''; const c = n.cloneNode(true); c.querySelectorAll('svg,script,.calc').forEach(x => x.remove()); return (c.textContent || '').replace(/\s+/g, ' ').trim(); };
  const near = (n, dir) => { let x = n[dir]; while (x && !x.getClientRects().length) x = x[dir]; return x; };
  const prev = near(el, 'previousElementSibling'), next = near(el, 'nextElementSibling'), next2 = next && near(next, 'nextElementSibling');
  const isFig = n => n && n.matches('figure');
  const box = n => n.getBoundingClientRect(), y = window.scrollY;
  const top = prev && !isFig(prev) ? box(prev).top : box(el).top;
  const stop = next && !isFig(next) ? (next2 && !isFig(next2) && box(next2).height < 420 ? next2 : next) : el;
  const r = box(el), idea = el.closest('.idea'), h = el.closest('.idea')?.querySelector('h3');
  let anchor = ''; for (let n = el; n && !anchor; n = n.previousElementSibling) anchor = n.id || '';
  return { top: Math.max(top + y, r.top + y - 420), bottom: Math.min(box(stop).bottom + y, r.bottom + y + 620), left: r.left, width: r.width,
    where: `${idea?.id ?? el.closest('section')?.id ?? ''} ${flat(h)}`, anchor, id: el.id,
    svg: [...el.querySelectorAll('svg text')].map(t => t.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean).join('｜'),
    cap: flat(el.querySelector('figcaption')), prev: text(prev), next: text(next), next2: text(next2) };
}"""

with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": 390 if phone else 1280, "height": 1000}, color_scheme="dark" if dark else "light")
    pg.route("**/fonts.googleapis.com/**", lambda r: r.abort())
    pg.goto(src.as_uri()); pg.wait_for_timeout(500)
    # loading="lazy" 的圖片還沒捲到就不載入，拍出來是空白
    pg.evaluate("""() => Promise.all([...document.images].map(i => { i.loading = 'eager'; return i.complete && i.naturalWidth ? 0 : i.decode().catch(() => 0); }))""")
    figs, lines = pg.query_selector_all("figure.diagram"), []
    for i, f in enumerate(figs, 1):
        if only and i not in only: continue
        d = f.evaluate(JS); pg.wait_for_timeout(60)
        if not f.bounding_box(): lines.append(f"## {i}　（看不到：在分頁或收合裡）{d['where']}\n"); continue
        d = f.evaluate(JS)
        name = f"{src.stem}-{i:02d}{'-dark' if dark else ''}{'-phone' if phone else ''}.png"
        clip = {"x": max(0, d["left"] - 24), "y": max(0, d["top"] - 12), "width": d["width"] + 48, "height": d["bottom"] - d["top"] + 24}
        pg.screenshot(path=str(out / name), clip=clip, full_page=True)
        lines.append(f"## {i}　{d['where']}　#{d['id'] or d['anchor']}\n截圖：{name}\n前一段：{d['prev']}\n圖上的字：{d['svg']}\n圖說：{d['cap']}\n後一段：{d['next']}\n再後一段：{d['next2']}\n")
    b.close()
if not only: (out / f"{src.stem}.txt").write_text("\n".join(lines), encoding="utf8")
print(f"{src.stem}：{len(figs)} 張圖，寫到 {out}")
