// 3D 星盤：黃銅星盤浮在星雲裡，盤面是往上展開的碗，碗底是基礎、外緣是專家。介面和 stars.js 一樣，瀏覽器畫不出來就退回那一版。
// 星在哪一區、哪一圈沿用 stars.js 的排法；怎麼畫在 stars3d-gl.js；讀螢幕的人和鍵盤走下面的格子與清單。
import { STATE, look } from './progress.js';
import { el, label } from './tree.js';
import { makeStars as makeFlat, place, ringsOf } from './stars.js';
import { cross, makeEngine, move, mul, spin, sub, unit } from './stars3d-gl.js';

const RAD = Math.PI / 180, TAU = Math.PI * 2, calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const BOWL = .3, height = (r) => BOWL * r * r, FOV = 27 * RAD, PITCH = 47 * RAD, INTRO = 2400;
const GOLD = [1, .6, .2], WARM = [1, .8, .5], BLUE = [.24, .5, 1], TINT = { max: GOLD, ok: GOLD, part: [.75, .5, .24], miss: [1, .27, .1], ready: BLUE, none: [.34, .42, .54] };
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), mix = (a, b, t) => a + (b - a) * t, ease = (t) => 1 - (1 - clamp(t, 0, 1)) ** 4, soft = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
function rng(seed) { return () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296; }

// 每顆星在碗面上的位置：平面的位置不變，離圓心越遠越高
function lift(at) { return new Map([...at].map(([id, p]) => [id, [p.x, height(Math.hypot(p.x, p.y)) + .045, p.y]])); }

function makeDots() {
  const r = rng(5), far = [], dust = [], big = innerWidth > 820;
  for (let i = 0; i < 3600; i++) { const y = r() * 2 - 1, a = r() * TAU, q = Math.sqrt(1 - y * y), m = .22 + r() ** 6 * 3.2, h = r(); far.push(q * Math.cos(a), y, q * Math.sin(a), 1.1 + r() ** 6 * 2.2, m * mix(.65, 1, h), m * mix(.78, .84, h), m * mix(1, .6, h), 0); }
  for (let i = 0; i < (big ? 1500 : 700); i++) {
    const d = .12 + r() ** .7 * 1.75, a = r() * TAU, warm = r() < .72, m = .05 + r() ** 4 * .5, y = height(Math.min(d, 1.15)) + (r() + r() - 1) * (.10 + .16 * d) + .05;
    dust.push(Math.cos(a) * d, y, Math.sin(a) * d, .5 + r() ** 3 * 1.3, ...(warm ? [1, .62, .26] : [.35, .55, 1]).map((c) => c * m), .012 + .03 / (.4 + d));
  }
  return { far: new Float32Array(far), dust: new Float32Array(dust) };
}

export function makeStars(root, course, { pick, turn }) {
  const tabs = course.tabs, nodes = course.nodes.filter((n) => n.sections.length), at = place(nodes, tabs), pos = lift(at), LAYERS = ringsOf(nodes, tabs), wide = TAU / tabs.length;
  const canvas = el('canvas', { className: 'st-front', aria: { hidden: 'true' } });
  // 三個黃銅環是三層的邊界，最外面那個有刻度；再外面兩個大環正對著鏡頭慢慢晃，像渾天儀，不會擋到星；中間兩個小環繞著光核
  const RINGS = [
    { R: LAYERS[0].edge, w: .011, h: .008, kind: 1, y: height(LAYERS[0].edge) }, { R: LAYERS[1].edge, w: .011, h: .008, kind: 1, y: height(LAYERS[1].edge) }, { R: 1.062, w: .062, h: .015, kind: 2, y: height(1.02) },
    { R: 1.44, w: .020, h: .012, kind: 1, tilt: [52, 9], v: .03 }, { R: 1.62, w: .008, h: .008, kind: 0, tilt: [30, -13], v: -.02 },
    { R: .098, w: .005, h: .004, kind: 0, tilt: [64, 0], v: .5, core: true }, { R: .118, w: .005, h: .004, kind: 0, tilt: [-22, 74], v: -.37, core: true },
  ];
  // 刻在外圈的字：每一區的主題，平均分在那一區的弧上
  const strip = (w) => {
    const h = Math.round(w / 100), c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d'), arc1 = w / tabs.length;
    g.fillStyle = '#fff'; g.font = `500 ${h * .74}px "EB Garamond", Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; if ('letterSpacing' in g) g.letterSpacing = `${h * .12}px`;
    tabs.forEach((t, k) => t.themes.forEach((id, i, { length }) => {
      const room = arc1 / length, x = arc1 * k + room * (i + .5);
      g.fillText(course.themes.find((y) => y.id === id).name.toUpperCase(), x, h * .54, room - h * .9);
      if (i) { g.save(); g.translate(x - room / 2, h / 2); g.rotate(Math.PI / 4); g.fillRect(-h * .09, -h * .09, h * .18, h * .18); g.restore(); }
    }));
    return c;
  };
  let gpu = null;
  try { gpu = makeEngine(canvas, { rings: RINGS, height, dots: makeDots(), strip }); } catch (e) { console.error('[stars3d]', e); }
  if (!gpu) return makeFlat(root, course, { pick, turn });

  const hero = root.parentElement, words0 = hero.querySelector('.st-next') ?? root, bar = el('div', { className: 'st-tabs', aria: { role: 'tablist', label: '星盤的五個區' } }), tag = el('div', { className: 'st-tag', hidden: true, aria: { hidden: 'true' } });
  const words = LAYERS.map((x) => el('span', { className: 'st-layer', textContent: x.name, aria: { hidden: 'true' } }));
  hero.classList.add('is-3d');
  root.append(canvas, ...words, bar, tag);
  const below = new Map(nodes.map((n) => [n.id, nodes.filter((x) => x.deps.includes(n.id)).map((x) => x.id)])), order = new Map(nodes.map((n, i) => [n.id, i]));
  const ups = (id) => course.byId.get(id).deps.filter((d) => at.has(d)), near = (id) => ups(id).filter((d) => at.get(d).tab === at.get(id).tab), lit = (id) => states.get(id).state === 'ok';

  let swap = null;      // 顯示卡中途罷工，換成平面的那一版
  let active = performance.now(), W = 0, H = 0, scale = 1, box = null, states = null, todo = null, tab = 0, over = null, held = null, hold = new Set(), grow = [], done = null, stale = true, seen = true, asked = false, born = 0, last = 0, busy = 0;
  let yaw = null, spinV = 0, drag = null, dragged = false, gaze = [0, 0], cam = null, VP = null, model = null, screen = new Map(), glow = tabs.map(() => 0), full = tabs.map(() => 0), want = tabs.map(() => 0), slow = [], locked = false;
  const home = (i) => -i * wide;      // 轉到這個角度，第 i 區就在正後方：碗的那一面正對著鏡頭，看得最清楚
  let aim = 0;

  /* ---- 五個區的按鈕 ---- */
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

  /* ---- 連線：從前置往上拱到後面的觀念 ---- */
  function arc(out, a, b, color, width, reach = 1.01, flow = 0) {
    const d = Math.hypot(b[0] - a[0], b[2] - a[2]), m = [(a[0] + b[0]) / 2, Math.max((a[1] + b[1]) / 2, height(Math.hypot((a[0] + b[0]) / 2, (a[2] + b[2]) / 2))) + .03 + d * .22, (a[2] + b[2]) / 2], N = 18;
    const p = (t) => [0, 1, 2].map((i) => (1 - t) ** 2 * a[i] + 2 * t * (1 - t) * m[i] + t * t * b[i]), v = (t, s) => { const q = p(t), n = p(t + .01); out.push(...q, ...n, s, t, width, flow, ...color, reach); };
    for (let i = 0; i < N; i++) { const s = i / N, e = (i + 1) / N; v(s, -1); v(s, 1); v(e, -1); v(e, -1); v(s, 1); v(e, 1); }
    return p;
  }
  const tone = (c, k) => c.map((v) => v * k);
  const thinned = () => 1 - .45 * nodes.filter((n) => lit(n.id)).length / nodes.length;      // 滿盤都亮時收一點，才看得到水晶
  function wires() {
    const out = [], dim = held ? .3 : 1;
    for (const n of nodes) for (const d of near(n.id)) {
      const on = lit(n.id) && lit(d) && !hold.has(n.id) && !hold.has(d), mine = at.get(n.id).tab === tab;
      if (on) arc(out, pos.get(d), pos.get(n.id), tone(GOLD, .85 * dim * thinned()), 3.4, 1.01, .2 + order.get(n.id) * .37 % 1);
      else arc(out, pos.get(d), pos.get(n.id), tone([.42, .52, .68], (mine ? .17 : .07) * dim), 2.2);
    }
    gpu.links('link', new Float32Array(out));
    stale = false;
  }

  /* ---- 鏡頭 ---- */
  function size() {
    const h = hero.getBoundingClientRect(), r = root.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    if (!h.width || swap) return;
    // 右邊那一格是星盤的位置；畫布鋪滿整個第一屏，星雲才會延伸到字的後面
    const cell = r.height ? r : h, small = innerWidth <= 820;
    W = canvas.clientWidth || h.width; H = canvas.clientHeight || h.height;
    const c = canvas.getBoundingClientRect(), left = small ? 0 : cell.left - c.left, w = small ? W : cell.width;
    const R = small ? Math.min(W * .425, (H - 270) / 1.9) : Math.min(w * .42, H * .452);
    box = { x: left + w / 2, y: H * (small ? .545 : .565), R, small, dist: H / 2 / Math.tan(FOV / 2) / R };
    const cap = Math.min(1, Math.sqrt(3.2e6 / (W * H * dpr * dpr))) * dpr * scale;
    gpu.resize(Math.max(2, Math.round(W * cap)), Math.max(2, Math.round(H * cap)));
    wake();
  }
  function aimAt(dt, now) {
    const k = calm() ? 1 : 1 - Math.exp(-dt * 4.2), t = calm() ? 1 : ease((now - born) / INTRO);
    if (drag) { /* 手指或滑鼠正拖著，角度由拖曳決定 */ } else { yaw += (aim - yaw) * (calm() ? 1 : 1 - Math.exp(-dt * 3.6)); }
    const s = held ? pos.get(held) : null, m = spin('y', -yaw), wanted = { pitch: PITCH + (box.small ? 13 * RAD : 0) + (held ? -5 * RAD : 0) - gaze[1] * .07 + (drag?.pitch ?? 0), swing: gaze[0] * .09, dist: box.dist * (held ? .62 : 1), y: held ? .40 : box.y / H, to: s ? [m[0] * s[0] + m[8] * s[2], s[1], m[2] * s[0] + m[10] * s[2]] : [0, .06, 0] };
    if (!cam) cam = { ...wanted, to: [...wanted.to] };
    for (const key of ['pitch', 'swing', 'dist', 'y']) cam[key] += (wanted[key] - cam[key]) * k;
    cam.to = cam.to.map((v, i) => v + (wanted.to[i] - v) * k);
    // 開場：從正上方遠處落下來
    const pitch = mix(84 * RAD, cam.pitch, t), dist = cam.dist * mix(1.55, 1, t), swing = cam.swing + (1 - t) * .5;
    const eye = [cam.to[0] + dist * Math.sin(swing) * Math.cos(pitch), cam.to[1] + dist * Math.sin(pitch), cam.to[2] + dist * Math.cos(swing) * Math.cos(pitch)];
    const back = unit(sub(eye, cam.to)), right = unit(cross([0, 1, 0], back)), up = cross(back, right), f = 1 / Math.tan(FOV / 2), sx = box.x / W * 2 - 1, sy = 1 - cam.y * 2, n = .1, z = 60;
    const view = new Float32Array([right[0], up[0], back[0], 0, right[1], up[1], back[1], 0, right[2], up[2], back[2], 0, -(right[0] * eye[0] + right[1] * eye[1] + right[2] * eye[2]), -(up[0] * eye[0] + up[1] * eye[1] + up[2] * eye[2]), -(back[0] * eye[0] + back[1] * eye[1] + back[2] * eye[2]), 1]);
    const proj = new Float32Array([f * H / W, 0, 0, 0, 0, f, 0, 0, -sx, -sy, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0]);
    VP = mul(proj, view); model = m;
    return { eye, right, up, back, lens: [Math.tan(FOV / 2), W / H, sx, sy], t };
  }
  const world = ([x, y, z]) => [model[0] * x + model[8] * z, y, model[2] * x + model[10] * z];
  const project = ([x, y, z]) => { const w = VP[3] * x + VP[7] * y + VP[11] * z + VP[15]; return [((VP[0] * x + VP[4] * y + VP[8] * z + VP[12]) / w * .5 + .5) * W, (.5 - (VP[1] * x + VP[5] * y + VP[9] * z + VP[13]) / w * .5) * H, w]; };

  /* ---- 每一格畫面 ---- */
  function frame(now) {
    asked = false;
    if (!seen || !states || !box || swap) return;
    const rest = now - active > 12000 && !grow.length;      // 放著沒動就減成一半的格數，省電
    if (rest && now - last < 30) return wake();
    const raw = now - last, dt = Math.min(.05, raw / 1000 || .016), still = calm();
    last = now;
    if (!born) born = now;
    if (yaw === null) yaw = aim - (still ? 0 : 1.1);
    if (!rest) adapt(raw);
    const c = aimAt(dt, now), t = still ? 12 : now / 1000, k = still ? 1 : 1 - Math.exp(-dt * 5);
    glow = glow.map((v, i) => v + ((i === tab ? 1 : 0) - v) * k);
    full = full.map((v, i) => v + (want[i] - v) * (still ? 1 : 1 - Math.exp(-dt * 1.6)));
    if (stale) wires();

    const quads = [], gems = [], hot = [], face = (p, s, color, a, type, r = c.right, u = c.up, seed = 0) => quads.push(...p, ...tone(r, s), ...tone(u, s), ...color, a, type, seed);
    const part = nodes.filter((n) => lit(n.id) && !hold.has(n.id)).length / nodes.length, thin = 1 - .55 * part, focus = held ?? over, kin = focus ? new Set([focus, ...ups(focus), ...below.get(focus)]) : null;
    screen = new Map();
    nodes.forEach((n, i) => {
      const p = world(pos.get(n.id)), s = project(p), kind = look(states.get(n.id)), on = lit(n.id) && !hold.has(n.id), g = grow.find((x) => x.id === n.id), late = g ? soft((now - g.t - 800) / 700) : 0;
      screen.set(n.id, s);
      const pop = still ? 1 : ease((now - born - 500 - Math.hypot(p[0], p[2]) * 900) / 900), dim = kin && !kin.has(n.id) ? (held ? .35 : .7) : 1, shine = on ? 1 : late, color = shine ? GOLD : hold.has(n.id) ? TINT.none : TINT[kind], beat = still ? 1 : .88 + .12 * Math.sin(t * 1.7 + i * 2.4);
      const me = n.id === focus || n.id === todo, big = (shine ? .032 : .025) * (me ? 1.35 : 1) * (box.small ? 1.35 : 1) * pop;
      gems.push(p[0], p[1] + (still ? 0 : Math.sin(t * .8 + i) * .004), p[2], big, ...color, (shine ? (.9 + 1.1 * thin) * shine : kind === 'none' ? .22 : .8) * dim * beat, i * 1.7, shine ? 1 : .4, 0, 0);
      if (shine) { face(p, .125 * pop * beat, GOLD, .62 * dim * shine * thin, 0); face(p, (kind === 'max' ? .17 : .135) * pop * beat, WARM, .75 * dim * shine * thin, 1); }
      else if (kind !== 'none' || me) face(p, .055 * pop, color, .5 * dim, 0);
      if (g && late) { face(p, .5 * (.3 + late), GOLD, Math.sin(late * Math.PI) * .6, 0); face(p, .62 * late, WARM, Math.sin(late * Math.PI) * 1.2, 1); flat(face, p, .05 + late * .32, GOLD, (1 - late) * .9); }
      if (on && !still) for (let q = 0; q < 2; q++) { const v = (t * (.05 + i % 5 * .008) + q * .5 + i * .137) % 1; face([p[0] + Math.sin(v * 7 + i) * .022, p[1] + v * .24, p[2] + Math.cos(v * 6 + i * 2) * .022], .0075, WARM, Math.sin(v * Math.PI) * 1.1 * dim, 0); }
    });
    if (todo && !grow.length) {    // 下一步：一道光柱，地上一圈圈往外的光
      const p = world(pos.get(todo)), v = still ? .4 : t / 2.6 % 1, a = held && held !== todo ? .3 : 1, u = still ? 1 : ease((now - born - 1500) / 900);
      quads.push(p[0], p[1] + .34 * u, p[2], ...tone(c.right, .085), 0, .34 * u, 0, ...WARM, 1.25 * a, 2, 1);
      flat(face, p, .03 + .10 * v, WARM, (1 - v) * 1.5 * a * u); flat(face, p, .03 + .10 * ((v + .5) % 1), WARM, (1 - (v + .5) % 1) * 1.5 * a * u);
      face(p, .13, WARM, .8 * a * u, 1);
    }
    if (focus) {                   // 金線：要先懂的。藍線：學會之後接得下去的
      for (const d of ups(focus)) arc(hot, pos.get(d), pos.get(focus), tone(WARM, 1.1), 3.8, 1.01, .5);
      for (const d of below.get(focus)) arc(hot, pos.get(focus), pos.get(d), tone(BLUE, 1.25), 3.4, 1.01, .5);
      flat(face, world(pos.get(focus)), .055, WARM, 1.2);
    }
    for (const g of grow) {        // 剛亮的：光從前置走過來，到了才亮
      const v = clamp((now - g.t) / 900, 0, 1); if (!v) continue;
      const src = near(g.id)[0] ?? ups(g.id)[0], from = src ? pos.get(src) : [0, .1, 0], p = arc(hot, from, pos.get(g.id), tone(WARM, 1.6 * (1 - soft((now - g.t - 1100) / 500))), 5, v);
      if (v < 1) face(world(p(v)), .16, WARM, 1.6, 1);
    }
    gpu.links('hot', new Float32Array(hot));
    const beat = still ? 0 : Math.sin(t * .9) * .05, heat = .10 + part * .65 + beat * part + (grow.length ? .25 : 0), core = [0, .10, 0, .05];
    face([0, .10, 0], .26 + .30 * part, GOLD, .18 + .42 * heat, 0);
    if (part) quads.push(0, .10 + .55, 0, ...tone(c.right, .16), 0, .55, 0, ...GOLD, .10 + .16 * part, 2, 4);

    // 環：開場時從散開的角度轉到定位
    const open = 1 - c.t, rings = RINGS.map((r, i) => {
      if (r.tilt) return mul(move(0, r.core ? .10 : .12, 0), mul(spin('z', (r.tilt[1] + open * 90 + (still || r.core ? 0 : Math.sin(t * .13 + i) * 5)) * RAD), mul(spin('x', (r.tilt[0] + open * 120 + (still || r.core ? 0 : Math.cos(t * .11 + i) * 6)) * RAD), spin('y', (still ? 0 : t * r.v) + i))));
      return mul(move(0, r.y, 0), mul(mul(spin('x', open * (i % 2 ? -2.2 : 2.6)), spin('z', open * (1.4 + i))), model));
    });
    gpu.draw({ VP, eye: c.eye, right: c.right, up: c.up, front: c.back.map((v) => -v), lens: c.lens, model, t, px: canvas.height / H, mid: [box.x / W, 1 - box.y / H], rings, core, heat, gems: new Float32Array(gems), quads: new Float32Array(quads), pick: glow, prog: full, edge: LAYERS.map((x) => x.edge), show: still ? 1.1 : 1.1 * ease((now - born - 250) / 1900) });
    write(now);

    if (grow.length && now > grow.at(-1).t + 1700) { grow = []; hold = new Set(); stale = true; tally(); done?.(); done = null; }
    if (!still || stale) wake();
  }
  const flat = (face, p, s, color, a) => { const n = unit([-2 * BOWL * p[0], 1, -2 * BOWL * p[2]]), x = unit(cross(n, [0, 0, 1])); face([p[0], p[1] - .03, p[2]], s, color, a, 3, x, cross(n, x)); };
  function wake() { if (!asked && seen) { asked = true; requestAnimationFrame(frame); } }
  // 跑不順就降解析度。降了沒有比較順就不再降（例如手機的省電模式本來就只有 30 格）
  function adapt(raw) {
    if (locked || raw > 250 || last - born < INTRO) return;
    slow.push(raw);
    if (slow.length < 50) return;
    const avg = slow.reduce((a, b) => a + b, 0) / slow.length; slow = [];
    if (busy && avg > busy * .88) { locked = true; return; }
    if (avg < 23 || scale <= .55) return;
    busy = avg; scale *= .78; size();
  }

  /* ---- 疊在畫面上的字：跟著 3D 的位置走 ---- */
  const spot = (n, x, y) => { n.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; };
  function write() {
    const c = canvas.getBoundingClientRect(), h = canvas.offsetParent.getBoundingClientRect(), ox = c.left - h.left, oy = c.top - h.top, turning = Math.min(1, Math.abs(aim - yaw) * 5), cell = root.getBoundingClientRect().left - c.left, free = box.small ? 0 : words0.getBoundingClientRect().top - c.top - 60;
    buttons.forEach((b, i) => {
      // 轉到側面的區名往角落靠，才不會壓在環上；窄螢幕兩側沒有空位，靠得更多
      let q = ((i * wide + yaw) % TAU + TAU) % TAU; if (q > Math.PI) q -= TAU;
      const u = Math.abs(q) / wide, bent = Math.sign(q) * (u < 1 ? u * (box.small ? 44 : 66) : u < 2 ? mix(box.small ? 44 : 66, box.small ? 139 : 144, u - 1) : mix(box.small ? 139 : 144, 180, (u - 2) * 2)) * RAD, r = box.small ? 1.36 : 1.27 + .05 * Math.sin(clamp(u, 0, 2) * Math.PI / 2);
      const p = project([Math.sin(bent) * r, height(1) + .02, -Math.cos(bent) * r]), half = b.offsetWidth / 2 + 4, lo = box.small ? 0 : cell - (p[1] < free ? 120 : 24), x = clamp(p[0], lo + half, W - half), y = clamp(p[1], box.small ? 124 : 74, H - (box.small ? 62 : 40));
      spot(b, x + ox, y + oy);
      b.style.opacity = held && Math.hypot(x - p[0], y - p[1]) > 24 ? 0 : '';      // 鏡頭推近時，已經在畫面外的區不留名字
    });
    const a = (tab + .5) * wide;
    words.forEach((w, i) => { const r = (LAYERS[i].from + LAYERS[i].to) / 2, p = project(world([Math.sin(a) * r, height(r) + .02, -Math.cos(a) * r])); spot(w, p[0] + ox, p[1] + oy); w.style.opacity = held || drag ? 0 : 1 - turning; });
    const id = over ?? (box.small ? null : todo), quiet = !id || held || grow.length || (!over && (turning > .3 || (!calm() && last - born < INTRO))) || drag;
    tag.hidden = !!quiet;
    if (quiet) return;
    const key = `${id}${over ? 1 : 0}`;
    if (tag.dataset.key !== key) { tag.dataset.key = key; tag.replaceChildren(...(over ? [el('strong', label(course.byId.get(id))), el('span', { textContent: STATE[look(states.get(id))] })] : [el('span', { textContent: '下一步' })])); }
    const [x, y] = screen.get(id), half = tag.offsetWidth / 2 + 4;
    if (over) spot(tag, clamp(x, half, W - half) + ox, y + 20 + oy);
    else spot(tag, x - half - 22 + ox, y - tag.offsetHeight / 2 + oy);      // 放旁邊，不蓋住中央的光核和光柱
  }

  /* ---- 滑過、點、拖曳 ---- */
  function nearest(e) {
    const b = canvas.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; let id = null, gap = 26;
    for (const [k, p] of screen) { const d = Math.hypot(p[0] - x, p[1] - y); if (d < gap) { gap = d; id = k; } }
    return id;
  }
  canvas.addEventListener('pointerdown', (e) => { if (e.button) return; dragged = false; drag = { x: e.clientX, y: e.clientY, yaw, id: e.pointerId, live: false, pitch: 0 }; });
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && !calm() && W) gaze = [clamp(e.clientX / innerWidth * 2 - 1, -1, 1), clamp(e.clientY / innerHeight * 2 - 1, -1, 1)];
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.live && Math.abs(dx) < 7) return;
    if (!drag.live) { drag.live = dragged = true; over = null; canvas.setPointerCapture?.(drag.id); canvas.style.cursor = 'grabbing'; }
    // 選中的那一區在後面，往右拖，後面的星也往右
    yaw = drag.yaw - dx / box.R * .8;
    drag.pitch = e.pointerType === 'mouse' ? clamp(dy * .003, -.28, .45) : 0;
    wake();
  });
  const drop = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const was = drag; drag = null; canvas.style.cursor = '';
    if (!was.live) return;
    const i = ((Math.round(-yaw / wide) % tabs.length) + tabs.length) % tabs.length;
    aim = face0(i);
    if (i !== tab) turn(i);
    wake();
  };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || drag?.live) return;
    const id = nearest(e);
    if (id !== over) { over = id; canvas.style.cursor = id ? 'pointer' : ''; wake(); }
  });
  canvas.addEventListener('pointerleave', () => { over = null; wake(); });
  canvas.addEventListener('click', (e) => { if (dragged) { dragged = false; return; } const id = nearest(e); if (e.pointerType !== 'mouse') over = null; pick(id); });
  const face0 = (i) => home(i) + Math.round(((yaw ?? 0) - home(i)) / TAU) * TAU;      // 走近的那一邊轉過去

  document.fonts?.load('500 47px "EB Garamond"').then(() => { gpu.letter(); wake(); }, () => {});
  for (const e of ['pointermove', 'pointerdown', 'keydown', 'scroll', 'focus']) addEventListener(e, () => { active = performance.now(); }, { passive: true });
  new ResizeObserver(size).observe(hero);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; last = performance.now(); wake(); }).observe(canvas);
  canvas.addEventListener('webglcontextlost', () => { seen = false; hero.classList.remove('is-3d'); root.replaceChildren(); swap = makeFlat(root, course, { pick, turn }); if (states) swap.update(states, todo && course.byId.get(todo), tab); done?.(); });

  function tally() { want = tabs.map((_, i) => { const l = nodes.filter((n) => at.get(n.id).tab === i); return l.filter((n) => lit(n.id) && !hold.has(n.id)).length / l.length; }); }
  return {
    // fresh：剛亮、等一下要用動畫點亮的；沒呼叫 light() 之前先畫成還沒亮
    update(now, next, i, fresh = new Set()) {
      if (swap) return swap.update(now, next, i, fresh);
      states = now; todo = next?.id ?? null; tab = i; hold = calm() ? new Set() : new Set([...fresh].filter((id) => at.has(id))); grow = []; stale = true;
      aim = face0(i);
      buttons.forEach((b, j) => {
        const list = nodes.filter((n) => at.get(n.id).tab === j);
        b.setAttribute('aria-selected', j === i);
        b.tabIndex = j === i ? 0 : -1;
        b.replaceChildren(tabs[j].name, el('small', { textContent: `${list.filter((n) => lit(n.id)).length}／${list.length}` }));
      });
      tally(); if (!box) size(); wake();
    },
    // 一顆接一顆點亮；全部加起來不超過兩秒多，亮再多也不用等
    light() {
      if (swap) return swap.light();
      const ids = [...hold], step = Math.min(260, 1500 / (ids.length || 1)), t = Math.max(performance.now(), born ? 0 : performance.now() + 700);
      if (!ids.length) return Promise.resolve();
      grow = ids.map((id, i) => ({ id, t: t + i * step })); wake();
      return new Promise((r) => { done = r; });
    },
    hold(id) { if (swap) return swap.hold(id); held = id && at.has(id) ? id : null; stale = true; wake(); },
  };
}
