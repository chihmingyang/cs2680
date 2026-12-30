#!/usr/bin/env python3
"""圖表題的截圖與排版檢查（guide/QUIZ.md〈圖表題〉，2026-12-28）。

  python3 -I tools/quiz_figs.py docs/l12b.html [題號 …]          # 截圖：題幹、圖、選項，不含答案，也不印小節的標題（標題常常就是答案，2026-12-30）；給審題的 agent 看
  python3 -I tools/quiz_figs.py docs/l12b.html --key [題號 …]    # 同上，標出答案和解說，給自己看
  python3 -I tools/quiz_figs.py docs/l12b.html --brief [題號 …]  # 只標出答案、不印解說，一張六題，快速看一輪用
  python3 -I tools/quiz_figs.py docs/l12b.html --pics [題號 …]   # 只截選圖題，不含答案；猜題審題用，檔名 l12b-pics-01.png
  python3 -I tools/quiz_figs.py --check docs/l12b.html [更多頁 …]  # 只檢查排版，不截圖（verify.sh 會跑）

圖用頁面自己的 app.js（ksqFig）畫，寬度照手機上的課文頁（圖約 280px）。截圖放 shots/fig/，一張六題（--key 四題）；選項的順序和 quiz.py 的作答包一樣。
檢查：畫不出來、字超出圖、字疊在一起、小圖的字被切掉。有問題就印 FAIL、結束碼 1。
要用 playwright，先 source ~/.venvs/cs2680/bin/activate（verify.sh 沒有它就跳過）。
"""
import html
import json
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from quiz import LETTERS, load, picker, shown  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
JS = r"""() => {
  const bad = [];
  document.querySelectorAll('[data-fig]').forEach((slot) => {
    const f = JSON.parse(slot.dataset.fig), n = window.ksqFig(f, slot.hasAttribute('data-mini')), who = slot.dataset.who;
    if (!n) { bad.push(who + '：畫不出來（' + f.type + '）'); return; }
    slot.append(n);
    const box = slot.getBoundingClientRect(), svg = n.querySelector('svg');
    if (svg) {
      const v = svg.getBoundingClientRect(), ts = [...svg.querySelectorAll('text')].filter((t) => t.textContent.trim()).map((t) => [t.textContent, t.getBoundingClientRect()]);
      ts.forEach(([t, r]) => { if (r.left < v.left - 1.5 || r.right > v.right + 1.5 || r.top < v.top - 2 || r.bottom > v.bottom + 3) bad.push(who + '：「' + t + '」超出圖'); });
      for (let i = 0; i < ts.length; i++) for (let j = i + 1; j < ts.length; j++) {
        const [a, p] = ts[i], [b, q] = ts[j], ox = Math.min(p.right, q.right) - Math.max(p.left, q.left), oy = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
        if (ox > 1.5 && oy > 4) bad.push(who + '：「' + a + '」和「' + b + '」疊在一起');
      }
      if ([...svg.querySelectorAll('*')].some((e) => [...e.attributes].some((a) => /NaN|undefined|Infinity/.test(a.value)))) bad.push(who + '：座標算不出來');
    }
    if (n.scrollWidth > n.clientWidth + 1) bad.push(who + '：比卡片寬');
    n.querySelectorAll('.qf-strip > span').forEach((e) => { if (e.getBoundingClientRect().height > 76) bad.push(who + '：「' + e.textContent + '」那一段太窄，字疊成一長條'); });
  });
  return bad;
}"""


def card(u, key, sec, brief=False):
    e = html.escape
    slot = lambda f, who, mini=False: f'<div class="slot" data-who="{e(who)}" data-fig="{e(json.dumps(f, ensure_ascii=False))}"{" data-mini" if mini else ""}></div>'
    pics = all(c.get("fig") for c in u["choices"])
    opts = ""
    for i, c in enumerate(shown(u)):
        mark = " is-right" if key and c.get("ok") else ""
        body = slot(c["fig"], f'{u["id"]} {LETTERS[i]}', True) + (f'<span class="ksq-cap">{e(c["t"])}</span>' if key else "") if pics else f'<span>{e(c["t"])}</span>'
        opts += f'<li><div class="ksq-opt{mark}"><b>{LETTERS[i]}</b> {body}</div>{f"""<p class="ksq-why">{e(c["why"])}</p>""" if key and not brief and c.get("why") and not pics else ""}</li>'
    if key and pics and not brief:
        opts += "".join(f'<li class="ksq-wide"><p class="ksq-why">{LETTERS[i]}：{e(c["why"])}</p></li>' for i, c in enumerate(shown(u)) if c.get("why"))
    foot = f'<div class="ksq-key">{"<br>".join(e(k) for k in u["key"])}</div>' if key and not brief else ""
    return (f'<section class="card"><p class="id">{u["id"]}{" ・翻轉 " + u["flip"] if key and u.get("flip") else ""}{"　<span>" + e(sec) + "</span>" if key else ""}</p><p class="ksq-q">{e(u["q"])}</p>'
            + (slot(u["fig"], u["id"]) if u.get("fig") else "") + f'<ul class="ksq-opts{" is-pics" if pics else ""}">{opts}</ul>{foot}</section>')


def page(cards, cols=2):
    docs = ROOT / "docs"
    return (f'<!doctype html><html data-mode="light"><meta charset="utf-8"><link rel="stylesheet" href="{(docs / "styles.css").as_uri()}">'
            '<style>body{margin:0;padding:16px;display:grid;grid-template-columns:repeat(' + str(cols) + ',318px);gap:16px;align-items:start;width:' + str(cols * 334 + 16) + 'px;background:#F3F5F7}'
            '.card{padding:12px;background:#fff;border:1px solid #D5DCE4;border-radius:10px;min-width:0}.id{margin:0 0 .4rem;font:600 13px/1.4 monospace;color:#A51C30}.id span{color:#4C5967;font-weight:400}'
            '.ksq-q{font-size:15px;line-height:1.7}.ksq-opt b{margin-right:.4rem}.ksq-why{font-size:12.5px}.ksq-key{font-size:13px}.ed-launch{display:none!important}</style>'
            f'<body>{"".join(cards)}<script src="{(docs / "code.js").as_uri()}"></script><script src="{(docs / "app.js").as_uri()}"></script></body></html>')


def figured(q):
    return [u for u in q["unit"] + q.get("chapter_exam", []) if u.get("fig") or any(c.get("fig") for c in u.get("choices") or [])]


def check(paths):
    """一次開好幾頁的圖表題，只檢查排版。"""
    cards = []
    for p in paths:
        _, q = load(p)
        cards += [card({**u, "id": f"{p.stem} {u['id']}"}, False, "") for u in figured(q or {"unit": []})]
    if not cards:
        print("OK（沒有圖表題）")
        return 0
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={"width": 684, "height": 900})
        tmp = ROOT / "shots" / "fig" / f"_check-{os.getpid()}.html"      # 加 pid：平行跑 verify.sh 時才不會互相搶（2026-12-30）
        tmp.parent.mkdir(parents=True, exist_ok=True)
        tmp.write_text(page(cards), encoding="utf-8")
        pg.goto(tmp.as_uri())
        bad = pg.evaluate(JS)
        # 再用寬一點的字型量一次：Mac 的預設字型比讀者看到的 IBM Plex Sans 窄，只量一次會漏掉被切掉的字（2026-12-28，CI 才抓到）
        pg.evaluate("() => { document.documentElement.style.setProperty('--font-body', 'Verdana, Inter, \"Noto Sans TC\", \"PingFang TC\", sans-serif'); document.querySelectorAll('[data-fig]').forEach((s) => s.replaceChildren()); }")
        bad += [x + "（寬字型）" for x in pg.evaluate(JS) if x not in bad]
        b.close()
    tmp.unlink()
    for x in bad:
        print("FAIL", x)
    print(f"{len(bad)} 個問題" if bad else f"OK（{len(cards)} 題有圖）")
    return 1 if bad else 0


def main(argv):
    flags = {a for a in argv[1:] if a.startswith("--")}
    args = [a for a in argv[1:] if not a.startswith("--")]
    if not args:
        sys.exit(__doc__)
    if "--check" in flags:
        return check([Path(a) for a in args])
    path = Path(args[0])
    _, q = load(path)
    sel = picker(q, args[1:])
    sec = {s["id"]: s["title"] for s in q["sections"]}
    us = [u for u in figured(q) if (not args[1:] or u["id"] in args[1:] or sel(u))]
    pics = "--pics" in flags
    if pics:
        us = [u for u in us if u.get("choices") and all(c.get("fig") for c in u["choices"])]
    if not us:
        print("OK（沒有圖表題）")
        return 0
    from playwright.sync_api import sync_playwright
    out = ROOT / "shots" / "fig"
    out.mkdir(parents=True, exist_ok=True)
    brief = "--brief" in flags
    key = brief or "--key" in flags
    per, cols = (4, 2) if key and not brief else (6, 3)
    bad, shots, tmp = [], [], out / f"_{path.stem}.html"
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={"width": cols * 334 + 16, "height": 600}, device_scale_factor=1.5)
        for k in range(0, len(us), per):
            tmp.write_text(page([card(u, key, sec.get(u["ks"] if isinstance(u["ks"], str) else u["ks"][0], ""), brief) for u in us[k:k + per]], cols), encoding="utf-8")
            pg.goto(tmp.as_uri())
            bad += pg.evaluate(JS)
            f = out / f'{path.stem}{"-brief" if brief else "-key" if key else "-pics" if pics else ""}-{k // per + 1:02d}.png'
            pg.screenshot(path=str(f), full_page=True)
            shots.append(f)
        b.close()
    tmp.unlink()
    for f in shots:
        print(f)
    for x in bad:
        print("FAIL", x)
    if not bad:
        print(f"OK（{len(us)} 題有圖）")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
