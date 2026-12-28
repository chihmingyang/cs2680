// 星盤：一顆星是一個有小測的觀念。由內到外是基礎、進階、專家，一個扇形是一個分頁，線是觀念真正的前置關係。
// 狀態從 progress.js 來；這裡管位置、畫面和滑過、點星星。畫面用 canvas，讀螢幕的人和鍵盤走下面的格子與清單。
import { STATE, look } from './progress.js';
import { el, label } from './tree.js';

const LAYERS = ['基礎', '進階', '專家'], FIRST = .16, LAST = .955, ALLEY = .085;   // 星盤半徑是 1：最裡面、最外面的星，兩圈之間的空隙
const GAP = .15, PAD = .06, WORD = .1;      // 兩顆星想隔多遠、離扇形邊線多遠、離層名多遠；單位是星盤的半徑
const RAD = Math.PI / 180, calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function rng(seed) { return () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296; }

// 三圈各多寬：照最擠的那個扇形有幾顆星來分，題庫補齊、星變多也排得下
export function ringsOf(nodes, tabs) {
  const most = LAYERS.map((_, b) => Math.max(2, ...tabs.map((t) => nodes.filter((n) => n.band === b && t.themes.includes(n.theme)).length)));
  const fit = (c) => { let r = FIRST; return most.map((m, b) => { const from = b ? r + ALLEY : r; r = Math.max(from + .06, Math.sqrt(from * from + c * m)); return { name: LAYERS[b], from, to: r }; }); };
  let lo = 0, hi = 1;
  for (let i = 0; i < 40; i++) { const c = (lo + hi) / 2; if (fit(c).at(-1).to > LAST) hi = c; else lo = c; }
  return fit(lo).map((x, b, all) => ({ ...x, edge: b < all.length - 1 ? (x.to + all[b + 1].from) / 2 : 1 }));
}

// 三個層名寫在正下方那條交界線上（單位圓的座標）
export const wordsAt = (rings, tabs) => { const a = (Math.floor(tabs.length / 2) + .5) * 360 / tabs.length * RAD; return rings.map((x) => { const r = (x.from + x.to) / 2; return [Math.sin(a) * r, -Math.cos(a) * r]; }); };

// 每顆星的位置（半徑 1 的圓，圓心是 0,0）。先照前置的方向排，再互相推開；推的時候不出自己的圈和扇形。
export function place(nodes, tabs) {
  const RINGS = ringsOf(nodes, tabs), words = wordsAt(RINGS, tabs), out = new Map(), wide = 360 / tabs.length;
  tabs.forEach((t, tab) => {
    const mid = tab * wide, mine = [];
    const keep = (p) => {
      const { from, to } = RINGS[p.band], r = Math.min(to, Math.max(from, Math.hypot(p.x, p.y)));
      const most = wide / 2 - Math.asin(Math.min(1, PAD / r)) / RAD, off = ((Math.atan2(p.x, -p.y) / RAD - mid + 540) % 360) - 180, a = (mid + Math.min(most, Math.max(-most, off))) * RAD;
      p.x = Math.sin(a) * r; p.y = -Math.cos(a) * r;
    };
    RINGS.forEach((ring, band) => {
      const list = nodes.filter((n) => n.band === band && t.themes.includes(n.theme)), even = (q) => (q + .5) / list.length - .5;
      const lean = (n) => { const d = n.deps.map((x) => mine.find((p) => p.id === x)).filter(Boolean); return d.length ? d.reduce((s, p) => s + p.off, 0) / d.length : null; };
      list.map((n, q) => ({ id: n.id, want: lean(n) ?? even(q) })).sort((a, b) => a.want - b.want).forEach(({ id }, q) => {
        const off = even(q), a = (mid + off * wide) * RAD, r = ring.from + (ring.to - ring.from) * [.5, .1, .9][q % 3], p = { id, tab, band, off, x: Math.sin(a) * r, y: -Math.cos(a) * r };
        keep(p);
        mine.push(p);
      });
    });
    for (let turn = 0; turn < 320; turn++) {
      const goal = turn < 200 ? GAP : GAP * .7;      // 太擠的扇形湊不到 GAP，最後改成先顧最近的那幾對
      for (let i = 0; i < mine.length; i++) for (let j = i + 1; j < mine.length; j++) {
        const a = mine[i], b = mine[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6;
        if (d >= goal) continue;
        const k = (goal - d) / d * .3;
        a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k;
      }
      for (const p of mine) for (const [x, y] of words) {
        const d = Math.hypot(p.x - x, p.y - y) || 1e-6;
        if (d < WORD) { p.x += (p.x - x) / d * (WORD - d); p.y += (p.y - y) / d * (WORD - d); }
      }
      mine.forEach(keep);
    }
    mine.forEach((p) => out.set(p.id, p));
  });
  return out;
}

// 深色像夜空，淺色像印在紙上的星圖。金色和 tree.css 同一組。
const INK = {
  dark: { golds: ['rgba(190,132,48,.9)', 'rgba(226,170,78,.9)', 'rgba(240,194,108,.9)', 'rgba(206,150,62,.9)', 'rgba(255,228,168,.95)'], core: '#ffedc0', off: 'rgba(158,164,172,.5)', dust: 'rgba(158,164,172,.24)', wire: 'rgba(150,160,172,.2)', lit: 'rgba(232,176,84,.5)',
    frame: 'rgba(160,166,172,.3)', spoke: 'rgba(160,166,172,.17)', wedge: '220,185,110', wash: .12, halo: '226,170,82', bloom: ['rgba(255,214,130,.34)', 'rgba(236,178,84,.1)', 'rgba(230,170,70,0)'], mix: 'lighter', up: 'rgba(255,226,158,.95)', down: 'rgba(132,179,238,.9)', ring: '255,229,163', text: '#9AA7B5' },
  light: { golds: ['rgba(138,101,18,.9)', 'rgba(173,124,28,.9)', 'rgba(192,140,40,.9)', 'rgba(154,111,22,.9)', 'rgba(201,152,52,.95)'], core: '#8a6512', off: 'rgba(76,89,103,.6)', dust: 'rgba(76,89,103,.24)', wire: 'rgba(76,89,103,.2)', lit: 'rgba(158,112,22,.55)',
    frame: 'rgba(76,89,103,.34)', spoke: 'rgba(76,89,103,.17)', wedge: '201,165,88', wash: .24, halo: '222,186,104', bloom: ['rgba(222,170,60,.42)', 'rgba(222,176,80,.14)', 'rgba(222,176,80,0)'], mix: 'source-over', up: 'rgba(138,101,18,.95)', down: 'rgba(28,88,163,.85)', ring: '138,101,18', text: '#4C5967' },
};

export function makeStars(root, course, { pick, turn }) {
  const tabs = course.tabs, nodes = course.nodes.filter((n) => n.sections.length), at = place(nodes, tabs), RINGS = ringsOf(nodes, tabs), wide = 360 / tabs.length;
  const below = new Map(nodes.map((n) => [n.id, nodes.filter((x) => x.deps.includes(n.id)).map((x) => x.id)]));
  const back = el('canvas', { aria: { hidden: 'true' } }), front = el('canvas', { className: 'st-front', aria: { hidden: 'true' } }), bar = el('div', { className: 'st-tabs', aria: { role: 'tablist', label: '星盤的五個區' } }), tag = el('div', { className: 'st-tag', hidden: true, aria: { hidden: 'true' } });
  root.append(back, front, bar, tag);
  const rand = rng(9), dust = new Map(nodes.map((n) => [n.id, Array.from({ length: 20 }, () => { const a = rand() * 6.283, d = 3 + 12 * rand() * rand(); return [Math.cos(a) * d, Math.sin(a) * d, .35 + rand() * .6]; })]));
  let W = 0, H = 0, R = 0, k = 1, states = null, todo = null, tab = 0, over = null, held = null, hold = new Set(), grow = [], done = null, sparks = [], ink = INK.dark, bloom = null, seen = true, running = false;

  const buttons = tabs.map((t, i) => {
    const b = el('button', { type: 'button', id: `st-tab-${i}`, aria: { role: 'tab', controls: 'realm' } });
    b.addEventListener('click', () => turn(i));
    return b;
  });
  bar.append(...buttons);
  bar.addEventListener('keydown', (e) => {
    const to = { ArrowLeft: tab - 1, ArrowRight: tab + 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    turn((to + tabs.length) % tabs.length);
    buttons[tab].focus();
  });

  const lit = (id) => states.get(id).state === 'ok', xy = (id) => { const p = at.get(id); return [W / 2 + p.x * R, H / 2 + p.y * R]; };
  const polar = (deg, r) => [W / 2 + Math.sin(deg * RAD) * r * R, H / 2 - Math.cos(deg * RAD) * r * R];
  // 光從哪裡來：同一區的前置優先；只有跨區的前置，線平常不畫，滑過才看得到，不然整張圖會糊成一團
  const home = (id) => { const p = at.get(id), up = course.byId.get(id).deps.filter((d) => at.has(d)); return { near: up.filter((d) => at.get(d).tab === p.tab), all: up }; };
  const layers = () => wordsAt(RINGS, tabs).map(([x, y]) => [W / 2 + x * R, H / 2 + y * R]);
  const line = (g, a, b, color, w) => { g.strokeStyle = color; g.lineWidth = w; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); };
  const dot = (g, [x, y], r, color) => { g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); };
  const glow = (g, [x, y], size) => { g.globalCompositeOperation = ink.mix; g.drawImage(bloom, x - size / 2, y - size / 2, size, size); g.globalCompositeOperation = 'source-over'; };

  function star(g, id, on, part = 1) {
    const [x, y] = xy(id), bits = dust.get(id);
    if (on) { glow(g, [x, y], 74 * k * part); glow(g, [x, y], 34 * k * part); }
    bits.slice(0, Math.ceil(bits.length * part)).forEach(([dx, dy, r], i) => dot(g, [x + dx * k, y + dy * k], r * (on ? 1.15 : .9), on ? ink.golds[i % 5] : ink.dust));
    dot(g, [x, y], (on ? 3.4 : 2.5) * Math.max(.75, k), on ? ink.core : ink.off);
  }
  function paint() {
    if (!states || !W) return;
    ink = INK[getComputedStyle(root).getPropertyValue('--sky').trim()] ?? INK.dark;
    bloom = Object.assign(document.createElement('canvas'), { width: 96, height: 96 });
    const b = bloom.getContext('2d'), bg = b.createRadialGradient(48, 48, 0, 48, 48, 48);
    [0, .35, 1].forEach((s, i) => bg.addColorStop(s, ink.bloom[i]));
    b.fillStyle = bg; b.fillRect(0, 0, 96, 96);

    const g = back.getContext('2d'), on = nodes.filter((n) => lit(n.id) && !hold.has(n.id)), c = [W / 2, H / 2];
    g.clearRect(0, 0, W, H);
    const halo = g.createRadialGradient(...c, 0, ...c, R * 1.2), much = .03 + .13 * on.length / nodes.length;
    halo.addColorStop(0, `rgba(${ink.halo},${much})`); halo.addColorStop(1, `rgba(${ink.halo},0)`);
    g.fillStyle = halo; g.fillRect(0, 0, W, H);
    const wedge = g.createRadialGradient(...c, R * .1, ...c, R), a = (tab * wide - wide / 2 - 90) * RAD;
    wedge.addColorStop(0, `rgba(${ink.wedge},.02)`); wedge.addColorStop(1, `rgba(${ink.wedge},${ink.wash})`);
    g.fillStyle = wedge; g.beginPath(); g.moveTo(...c); g.arc(...c, R, a, a + wide * RAD); g.fill();
    g.lineWidth = 1; g.strokeStyle = ink.frame;
    for (const r of [...RINGS.map((x) => x.edge), 1.045]) { g.beginPath(); g.arc(...c, r * R, 0, 6.283); g.stroke(); }
    for (let d = 0; d < 360; d += 3) line(g, polar(d, 1), polar(d, d % 15 ? 1.02 : 1.045), ink.frame, 1);
    tabs.forEach((_, i) => line(g, polar((i + .5) * wide, .09), polar((i + .5) * wide, 1), ink.spoke, 1));

    for (const pass of [false, true]) {
      for (const n of nodes) for (const d of home(n.id).near) { const y = lit(n.id) && lit(d) && !hold.has(n.id) && !hold.has(d); if (y === pass) line(g, xy(d), xy(n.id), y ? ink.lit : ink.wire, y ? 1.2 : 1); }
      for (const n of nodes) if (on.includes(n) === pass) star(g, n.id, pass);
    }
    // 層名寫在兩區的交界上，由內到外；描一圈底色，線才不會穿過字
    const paper = getComputedStyle(document.body).backgroundColor, spots = layers();
    g.font = `500 ${W < 480 ? 12 : 14}px ${getComputedStyle(root).fontFamily}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    RINGS.forEach((r, i) => { const p = spots[i]; g.lineWidth = 7; g.strokeStyle = paper; g.strokeText(r.name, ...p); g.fillStyle = ink.text; g.fillText(r.name, ...p); });
    sparks = calm() || !on.length ? [] : Array.from({ length: Math.min(9, on.length) }, (_, i) => ({ id: on[i * 7 % on.length].id, p: i * 37 % 100 / 100, v: .00005 + i % 5 * .00001 }));
    wake();
  }

  function frame(now) {
    running = false;
    if (!seen || !states || !W) return;
    const g = front.getContext('2d');
    g.clearRect(0, 0, W, H);
    for (const s of sparks) {      // 幾點火星從亮著的星往上飄
      const t = (s.p + now * s.v) % 1, [x, y] = xy(s.id), p = [x + Math.sin(t * 5 + s.p * 9) * 12, y - t * H * .2];
      g.globalAlpha = Math.sin(t * Math.PI) * .8; glow(g, p, 12); dot(g, p, 1, ink.golds[4]);
    }
    g.globalAlpha = 1;
    const focus = held ?? over;
    if (focus) {                   // 金線：要先懂的。藍線：學會之後接得下去的
      const me = xy(focus);
      for (const d of home(focus).all) line(g, xy(d), me, ink.up, 1.7);
      for (const d of below.get(focus)) line(g, me, xy(d), ink.down, 1.5);
      g.strokeStyle = ink.up; g.lineWidth = 1.5; g.beginPath(); g.arc(...me, 11 * Math.max(.8, k), 0, 6.283); g.stroke();
    }
    if (todo && !grow.length) {    // 下一步：一圈圈往外的光
      const t = calm() ? .35 : now / 2200 % 1, p = xy(todo);
      g.strokeStyle = `rgba(${ink.ring},${.9 * (1 - t)})`; g.lineWidth = 1.6; g.beginPath(); g.arc(...p, (6 + 17 * t) * Math.max(.8, k), 0, 6.283); g.stroke();
      dot(g, p, 3.8 * Math.max(.8, k), ink.core);
    }
    for (const s of grow) {        // 剛亮的：光從前置走過來，到了才亮
      const t = Math.min(1, Math.max(0, (now - s.t) / 900)), late = Math.min(1, Math.max(0, (now - s.t - 800) / 700));
      if (!t) continue;
      const near = home(s.id), src = near.near[0] ?? near.all[0], a = src ? xy(src) : [W / 2, H / 2], b = xy(s.id), h = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      line(g, a, h, ink.up, 2); glow(g, h, 70 * k);
      if (late) { star(g, s.id, true, late); g.globalAlpha = Math.sin(late * Math.PI) * .9; glow(g, b, 190 * k); g.globalAlpha = 1; }
    }
    if (grow.length && now > grow.at(-1).t + 1500) { grow = []; hold = new Set(); paint(); g.clearRect(0, 0, W, H); name(); done?.(); done = null; }
    if (sparks.length || grow.length || (todo && !calm())) wake();
  }
  function wake() { if (!running && seen) { running = true; requestAnimationFrame(frame); } }

  function name() {
    const id = over ?? (W < 480 ? null : todo);      // 手機的圖小，「下一步」三個字會蓋住別的星，只留光圈
    if (!id || held || grow.length) { tag.hidden = true; return; }
    const [x, y] = xy(id), half = over ? 118 : 36;
    let low = y > H / 2;           // 放在靠外的那一側，不蓋住裡面的星；會壓到層名就換到另一側
    if (!over && layers().some(([lx, ly]) => Math.abs(lx - x) < 56 && Math.abs(ly - y - (low ? 32 : -32)) < 28)) low = !low;
    tag.replaceChildren(...(over ? [el('strong', label(course.byId.get(id))), el('span', { textContent: STATE[look(states.get(id))] })] : [el('span', { textContent: '下一步' })]));
    Object.assign(tag.style, { left: `${Math.min(W - half, Math.max(half, x))}px`, top: `${y + (low ? 16 : -16)}px`, translate: low ? '-50% 0' : '-50% -100%' });
    tag.hidden = false;
  }
  function nearest(e) {
    const b = front.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
    let id = null, gap = 24;
    for (const n of nodes) { const p = xy(n.id), d = Math.hypot(p[0] - x, p[1] - y); if (d < gap) { gap = d; id = n.id; } }
    return id;
  }
  front.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const id = nearest(e);
    if (id === over) return;
    over = id; front.style.cursor = id ? 'pointer' : ''; name(); wake();
  });
  front.addEventListener('pointerleave', () => { over = null; name(); wake(); });
  front.addEventListener('click', (e) => { const id = nearest(e); if (e.pointerType !== 'mouse') over = null; pick(id); });

  function size() {
    const box = root.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    if (!box.width || (box.width === W && box.height === H)) return;
    W = box.width; H = box.height; R = Math.min(W / 2 - 8, (H - 124) / 2) / 1.045; k = Math.min(1.15, R / 250);
    for (const c of [back, front]) { c.width = W * dpr; c.height = H * dpr; c.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0); }
    // 區名：第一區在正上方，其他四區在圓外的四個角
    buttons.forEach((b, i) => {
      const mid = i * wide, right = mid < 180, top = Math.cos(mid * RAD) > 0, x = Math.min(W / 2 - 60, R * 1.12), inner = Math.max(0, x - 54), rim = R * 1.045 + 4;
      const y = Math.max((top ? .86 : .99) * R, Math.sqrt(Math.max(0, rim * rim - inner * inner)) + 22);   // 窄的時候再往上下讓，字才不會壓到圓
      Object.assign(b.style, i ? { left: `${W / 2 + (right ? x : -x)}px`, top: `${H / 2 + (top ? -y : y)}px` } : { left: '50%', top: `${H / 2 - R * 1.045 - 28}px` });
    });
    paint(); name();
  }
  new ResizeObserver(size).observe(root);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }).observe(root);
  new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode', 'data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', paint);
  document.fonts?.ready.then(paint);

  return {
    // fresh：剛亮、等一下要用動畫點亮的；沒呼叫 light() 之前先畫成還沒亮
    update(now, next, i, fresh = new Set()) {
      states = now; todo = next?.id ?? null; tab = i; hold = calm() ? new Set() : new Set([...fresh].filter((id) => at.has(id))); grow = [];
      buttons.forEach((b, j) => {
        const list = nodes.filter((n) => at.get(n.id).tab === j);
        b.setAttribute('aria-selected', j === i);
        b.tabIndex = j === i ? 0 : -1;
        b.replaceChildren(tabs[j].name, el('small', { textContent: `${list.filter((n) => lit(n.id)).length}／${list.length}` }));
      });
      size(); paint(); name();
    },
    // 一顆接一顆點亮；全部加起來不超過兩秒多，亮再多也不用等
    light() {
      const ids = [...hold], step = Math.min(260, 1500 / (ids.length || 1)), t = performance.now();
      if (!ids.length) return Promise.resolve();
      grow = ids.map((id, i) => ({ id, t: t + i * step })); name(); wake();
      return new Promise((r) => { done = r; });
    },
    hold(id) { held = id && at.has(id) ? id : null; name(); wake(); },
  };
}
