// 小動畫的共用引擎：課文原本的靜態圖，換成 10 到 15 秒、不配音的版本，捲到就自己放一次。
// <figure class="diagram" data-anim="名字">。每個動畫寫在 anims.js：ANIM.名字 = { total, aria, wide: [寬, 高], narrow: [寬, 高], build(k, narrow) → frame(t) }。
// frame(t) 是純函數；最後一格要和原本的圖說同一件事。沒有 JS、設定了「減少動態效果」、在連續模式裡的人看到原本的靜態圖。
// note 是只有動畫才需要的一句圖說（哪一部分是示意），掛上動畫時才加。頁面在 calc.js 後面載入 anims.js、anim.js，樣式在 media.css；規則在 guide/STYLE_ARTICLE.md 第 6 節〈小動畫〉。
(() => {
  const NS = 'http://www.w3.org/2000/svg', cl = v => Math.max(0, Math.min(1, v)), ez = v => { v = cl(v); return v * v * (3 - 2 * v); };
  const mix = (a, b, k) => a + (b - a) * k, go = (t, from, d = .4) => ez((t - from) / d);
  const op = (n, a) => (Array.isArray(n) ? n : [n]).forEach(x => x.setAttribute('opacity', cl(a).toFixed(3)));
  const mv = (n, x, y) => n.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
  const set = (n, o) => { for (const k in o) n.setAttribute(k, typeof o[k] === 'number' ? +o[k].toFixed(2) : o[k]); };
  const say = (n, s) => { if (n.textContent !== s) n.textContent = s; };
  const cls = (n, c) => { if (n.getAttribute('class') !== c) n.setAttribute('class', c); };

  // 畫圖的小工具；g(() => …) 裡畫的東西收成一組，可以一起移動、淡入
  function kit(svg) {
    let root = svg; const el = (tag, at, s) => { const n = document.createElementNS(NS, tag); for (const k in at) if (at[k] != null) n.setAttribute(k, at[k]); if (s != null) n.textContent = s; root.append(n); return n; };
    const k = { el, cl, ez, mix, go, op, mv, set, say, cls,
      r: (x, y, w, h, c, rx = 4) => el('rect', { x, y, width: w, height: h, rx, class: c }),
      t: (x, y, c, s, a) => el('text', { x, y, class: c, 'text-anchor': a }, s), m: (x, y, c, s) => k.t(x, y, c, s, 'middle'), e: (x, y, c, s) => k.t(x, y, c, s, 'end'),
      p: (d, c) => el('path', { d, class: c }),
      g: f => { const g = el('g', {}), was = root; root = g; f(g); root = was; return g; },
      // 折線箭頭，頭自己畫，不用 marker（marker 的 id 會和頁面上別張圖撞到）
      ar: (pts, key) => k.g(() => { k.p('M' + pts.map(p => p.join(',')).join(' L'), key ? 'dg-link-key' : 'dg-link'); const [a, b] = pts.slice(-2), u = Math.atan2(b[1] - a[1], b[0] - a[0]), q = d => `${(b[0] - 8 * Math.cos(u + d)).toFixed(1)},${(b[1] - 8 * Math.sin(u + d)).toFixed(1)}`; k.p(`M${b} L${q(.5)} L${q(-.5)} z`, key ? 'dg-fill-key' : 'dg-fill-link'); }),
      // 沿著折線走：u 從 0 到 1
      along: (pts, u) => { const L = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), S = L.reduce((a, b) => a + b, 0); let d = cl(u) * S; for (let i = 0; i < L.length; i++) { if (d <= L[i] || i === L.length - 1) { const v = L[i] ? Math.min(1, d / L[i]) : 0; return [mix(pts[i][0], pts[i + 1][0], v), mix(pts[i][1], pts[i + 1][1], v)]; } d -= L[i]; } } };
    return k;
  }

  window.ANIM ??= {}; const live = [];
  function mount(fig) {
    const A = window.ANIM[fig.dataset.anim], svg = fig.querySelector('svg'); if (!A || fig.anim || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const was = { html: svg.innerHTML, box: svg.getAttribute('viewBox'), aria: svg.getAttribute('aria-label') }, wrap = svg.closest('.scroll'), cap = fig.querySelector('figcaption');
    svg.classList.add('an-svg'); if (A.aria) svg.setAttribute('aria-label', svg.getAttribute('aria-label') + A.aria);
    const bar = document.createElement('div'); bar.className = 'an-bar'; bar.innerHTML = '<button type="button" class="calc-btn"></button>'; wrap.append(bar); const btn = bar.firstChild;
    const note = A.note && cap ? document.createElement('span') : null; if (note) { note.textContent = A.note; cap.append(note); }
    if (wrap.nextElementSibling?.classList.contains('swipe-hint')) wrap.nextElementSibling.remove(); // app.js 照原本的寬圖加的；動畫有窄版，不用左右滑
    let frame = null, narrow = null, t = A.total, raf = 0, last = 0;
    function layout() { const w = svg.parentNode.clientWidth; if (!w || (w < 560) === narrow) return; narrow = w < 560; svg.replaceChildren(); const [W, H] = narrow ? A.narrow : A.wide; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); frame = A.build(kit(svg), narrow); frame(t); }
    const label = () => { btn.textContent = raf ? '暫停' : t >= A.total ? '↻ 重播' : '▶ 播放'; };
    function tick(n) { t = Math.min(A.total, t + Math.min(.1, (n - last) / 1000)); last = n; frame(t); raf = t < A.total ? requestAnimationFrame(tick) : 0; if (!raf) label(); }
    function play() { if (t >= A.total) t = 0; last = performance.now(); raf = requestAnimationFrame(tick); label(); }
    btn.onclick = () => { if (raf) { cancelAnimationFrame(raf); raf = 0; label(); } else play(); };
    layout(); label(); const ro = new ResizeObserver(layout); ro.observe(svg.parentNode);
    // 看得到四分之三，或已經佔掉大半個畫面（手機上比較高的圖），就放
    const seen = new IntersectionObserver((es, io) => { if (es.some(e => e.intersectionRatio >= .75 || e.intersectionRect.height > innerHeight * .7)) { io.disconnect(); if (frame) { t = 0; play(); } } }, { threshold: [.25, .4, .5, .6, .75, .9] }); seen.observe(svg);
    live.push(() => { cancelAnimationFrame(raf); raf = 0; ro.disconnect(); seen.disconnect(); bar.remove(); note?.remove(); svg.innerHTML = was.html; svg.setAttribute('viewBox', was.box); svg.setAttribute('aria-label', was.aria); svg.classList.remove('an-svg'); if (!svg.classList.length) svg.removeAttribute('class'); delete fig.anim; });
    fig.anim = { frame: v => { if (raf) cancelAnimationFrame(raf); raf = 0; t = v; frame(v); label(); }, total: A.total };
  }
  const all = () => document.querySelectorAll('[data-anim]').forEach(mount);
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', all) : all();
  // 開始編輯前，edit.js 呼叫 cs2680Calc.resetAll() 把圖還原成原始碼的樣子；小動畫和影片入口跟著同一個呼叫還原
  const calc = window.cs2680Calc ??= { resetAll() {} }, before = calc.resetAll; calc.resetAll = () => { before(); live.splice(0).forEach(f => f()); };
})();
