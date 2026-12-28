// 3D 星盤：一顆玻璃做的天球浮在星雲裡，星在球面上，一個區是一瓣，由北到南是基礎、進階、專家。可以拖著從任何方向看。介面和 stars.js 一樣，瀏覽器畫不出來就退回那一版（平面的）。
// 星在球面的哪裡在 globe.js；怎麼畫在 stars3d-gl.js；讀螢幕的人和鍵盤走下面的格子與清單。
import { STATE, look } from './progress.js';
import { el, label } from './tree.js';
import { makeStars as makeFlat, place, ringsOf } from './stars.js';
import { bandsOf, dir, middle, path, placeOnGlobe, polar, wordAt } from './globe.js?v=1';
import { cross, makeEngine, move, mul, orbit, spin, unit } from './stars3d-gl.js?v=6';

const RAD = Math.PI / 180, TAU = Math.PI * 2, calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const FOV = 27 * RAD, LEVEL = 14 * RAD, LIFT = 1.04, INTRO = 2400, GLIDE = 3.6;      // LEVEL：正面從多高看；LIFT：星浮在球面外一點點
const DISC = 1.07, UNFOLD = 1.25, VIEW = 'cs2680.map.view';      // 攤平：圓盤比球大多少（要放得進外圈裡）、攤開花幾秒、記住上次選的看法
const TILT = [10 * RAD, 45 * RAD], SLACK = 10, STOP = 6 * RAD;      // 從平面斜過去：離正上方幾度開始捲、幾度收成球；上下先讓幾個像素，左右轉盤時手抖一下不會斜；往下拖最多鬆動幾度
const GOLD = [1, .6, .2], WARM = [1, .8, .5], BLUE = [.24, .5, 1], RED = [1, .27, .1];
// 還沒亮的星長什麼樣子：[顏色, 大小, 水晶自己的光, 光暈大小, 光暈濃淡]。做過的看得出來、做得越多越大越亮，沒做過的退到後面；星芒只給真的亮了的。got 是離點亮走了多少（0 到 1）
const UNLIT = {
  part: (got) => [[.95, .56, .2], .024 + .006 * got, .55 + .75 * got, .05 + .05 * got, .4 + .5 * got],
  miss: () => [RED, .025, .8, .055, .5], ready: () => [BLUE, .023, .38, .055, .18],
  none: () => [[.17, .22, .31], .019, .08, 0, 0], look: () => [[.34, .42, .54], .025, .22, .055, .5],      // look：前置還沒亮、但正在看的那一顆
};
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), mix = (a, b, t) => a + (b - a) * t, ease = (t) => 1 - (1 - clamp(t, 0, 1)) ** 4, soft = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
function rng(seed) { return () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296; }

function makeDots() {
  const r = rng(5), far = [], dust = [], big = innerWidth > 820;
  for (let i = 0; i < 3600; i++) { const y = r() * 2 - 1, a = r() * TAU, q = Math.sqrt(1 - y * y), m = .22 + r() ** 6 * 3.2, h = r(); far.push(q * Math.cos(a), y, q * Math.sin(a), 1.1 + r() ** 6 * 2.2, m * mix(.65, 1, h), m * mix(.78, .84, h), m * mix(1, .6, h), 0); }
  for (let i = 0; i < (big ? 1500 : 700); i++) {
    // 四成在球裡面，其餘散在外面，越靠近赤道越多
    const d = r() < .4 ? .2 + r() * .72 : 1.08 + r() ** 1.6 * 1.1, a = r() * TAU, warm = r() < .72, m = .05 + r() ** 4 * .5, y = (r() + r() - 1) * (d < 1 ? 1 : .8), q = Math.sqrt(1 - y * y) * d;
    dust.push(Math.cos(a) * q, y * d, Math.sin(a) * q, .5 + r() ** 3 * 1.3, ...(warm ? [1, .62, .26] : [.35, .55, 1]).map((c) => c * m), .012 + .03 / (.4 + d));
  }
  return { far: new Float32Array(far), dust: new Float32Array(dust) };
}

export function makeStars(root, course, { pick, turn, views = false }) {
  const tabs = course.tabs, nodes = course.nodes.filter((n) => n.sections.length), at = placeOnGlobe(nodes, tabs), pos = new Map([...at].map(([id, p]) => [id, p.at.map((v) => v * LIFT)])), LAYERS = bandsOf(nodes, tabs), wide = TAU / tabs.length;
  // 平面的看法：和 stars.js 同一套排法，五個扇形、由內到外是基礎、進階、專家。左右反過來，才接得上從北極往下看的球
  const RIMS = ringsOf(nodes, tabs), level = new Map([...place(nodes, tabs)].map(([id, p]) => [id, [-p.x * DISC, .012, p.y * DISC]])), SPAN = .955 * DISC / LAYERS.at(-1).to;
  const canvas = el('canvas', { className: 'st-front', aria: { hidden: 'true' } });
  // 兩個黃銅環貼著球面，是三層的交界；DIAL 是刻著主題和進度的外圈，套在球外面、一直對著鏡頭，所以不會擋到星；再外面兩個大環像渾天儀；中間兩個小環繞著光核
  const DIAL = 2, RINGS = [
    ...LAYERS.slice(0, 2).map((x) => ({ R: Math.sin(x.edge) * 1.006, w: .009, h: .006, kind: 1, y: Math.cos(x.edge) * 1.006 })), { R: 1.165, w: .072, h: .016, kind: 2 },
    { R: 1.50, w: .016, h: .011, kind: 1, tilt: [50, 16], v: .03 }, { R: 1.68, w: .007, h: .007, kind: 0, tilt: [98, -12], v: -.02 },
    { R: .17, w: .006, h: .004, kind: 0, tilt: [64, 0], v: .5, core: true }, { R: .205, w: .006, h: .004, kind: 0, tilt: [-22, 74], v: -.37, core: true },
  ];
  // 刻在外圈的字：每一區的主題，平均分在那一區的弧上
  const strip = (w) => {
    const h = Math.round(w * RINGS[DIAL].w * 1.08 / TAU / RINGS[DIAL].R), c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d'), arc1 = w / tabs.length;
    g.fillStyle = '#fff'; g.font = `500 ${h * .74}px "EB Garamond", Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; if ('letterSpacing' in g) g.letterSpacing = `${h * .12}px`;
    tabs.forEach((t, k) => t.themes.forEach((id, i, { length }) => {
      const room = arc1 / length, x = arc1 * k + room * (i + .5);
      g.fillText(course.themes.find((y) => y.id === id).name.toUpperCase(), x, h * .54, room - h * .9);
      if (i) { g.save(); g.translate(x - room / 2, h / 2); g.rotate(Math.PI / 4); g.fillRect(-h * .09, -h * .09, h * .18, h * .18); g.restore(); }
    }));
    return c;
  };
  let gpu = null;
  try { gpu = makeEngine(canvas, { rings: RINGS, dots: makeDots(), strip }); } catch (e) { console.error('[stars3d]', e); }
  if (!gpu) return makeFlat(root, course, { pick, turn });

  const hero = root.parentElement, words0 = hero.querySelector('.st-next') ?? root, bar = el('div', { className: 'st-tabs', aria: { role: 'tablist', label: '星圖的五個區' } }), HINTS = matchMedia('(pointer: coarse)').matches ? ['左右滑轉一圈，兩指上下拖看兩極', '左右滑轉盤，兩指往上拖捲成球'] : ['拖曳可以從任何方向看', '左右拖轉盤，往上拖捲成球'], hint = el('p', { className: 'st-hint', textContent: HINTS[0] }), back = el('button', { type: 'button', className: 'st-back', textContent: views ? '轉回平面' : '轉回正面', hidden: true }), tag = el('div', { className: 'st-tag', hidden: true, aria: { hidden: 'true' } });
  const words = LAYERS.map((x) => el('span', { className: 'st-layer', textContent: x.name, aria: { hidden: 'true' } }));
  hero.classList.add('is-3d');
  root.append(canvas, ...words, bar, hint, back, tag);
  const below = new Map(nodes.map((n) => [n.id, nodes.filter((x) => x.deps.includes(n.id)).map((x) => x.id)])), order = new Map(nodes.map((n, i) => [n.id, i]));
  const ups = (id) => course.byId.get(id).deps.filter((d) => at.has(d)), near = (id) => ups(id).filter((d) => at.get(d).tab === at.get(id).tab), lit = (id) => states.get(id).state === 'ok';

  let swap = null;      // 顯示卡中途罷工，換成平面的那一版
  let active = performance.now(), W = 0, H = 0, scale = 1, box = null, states = null, todo = null, tab = 0, over = null, held = null, hold = new Set(), grow = [], done = null, stale = true, seen = true, asked = false, born = 0, last = 0, busy = 0;
  let yaw = null, pitch = null, lean = null, loose = false, keep = false, gyro = null, side = 1, flip = 1, drag = null, dragged = false, gaze = [0, 0], cam = null, sight = null, VP = null, model = null, screen = new Map(), glow = tabs.map(() => 0), full = tabs.map(() => 0), want = tabs.map(() => 0), slow = [], locked = false, calmer = 1;
  const home = (i) => Math.PI - middle(i, tabs);      // 轉到這個角度，第 i 區正對著鏡頭
  let flatOn = !!views, spread = 0, F = 0, G = 0, mid = [0, 0];      // F：攤開了多少（0 是球，1 是平面）；G：靠到平面版的位置多少
  // 平常是平面，斜過去才捲成球；只有自己按過「球」的，下次打開才是球
  try { flatOn = views && localStorage.getItem(VIEW) !== 'globe'; } catch { /* 不能存就每次從平面開始 */ }
  const off = (p) => Math.abs(p - near0(Math.PI / 2, p));      // 鏡頭離正上方幾度
  if (flatOn) spread = F = G = 1;
  let aim = 0, facing = null;      // facing：正在看的那顆星轉到正面的角度；自己拖過就不再管它
  const near0 = (a, to) => a + Math.round((to - a) / TAU) * TAU;      // 同一個方向，走近的那一邊轉過去
  // lean 是 null 就是在正面的高度，拖過之後記著拖到哪裡
  // 轉回第 i 區的正面；翻過頂的先減掉整圈，走近的那一邊回來
  function front(i) {
    aim = near0(home(i), yaw ?? 0); lean = null; loose = false;
    if (pitch !== null) { const k = Math.round((pitch - LEVEL) / TAU) * TAU; pitch -= k; gyro[1] -= k; }
    wake();
  }

  /* ---- 五個區的按鈕 ---- */
  const buttons = tabs.map((t, i) => {
    const b = el('button', { type: 'button', id: `st-tab-${i}`, aria: { role: 'tab', controls: 'realm' } });
    b.addEventListener('click', () => { front(i); turn(i); });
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

  /* ---- 攤平：球從南極打開，貼到過球心的平面上。和 stars3d-gl.js 的 UNROLL 同一條式子，那邊改了這裡要跟著改 ---- */
  function unroll(q) {
    const l = Math.max(1e-4, Math.hypot(...q)), down = Math.acos(clamp(q[1] / l, -1, 1)), h = Math.max(1e-5, Math.hypot(q[0], q[2])), k = 1 - F, c = mix(SPAN, 1, k * k), a = down * k, lift = (l - 1) * mix(1, .3, F);
    const rad = c * (k > .001 ? Math.sin(a) / k : down) + Math.sin(a) * lift;
    return [q[0] / h * rad, k - c * (k > .001 ? (1 - Math.cos(a)) / k : 0) + Math.cos(a) * lift, q[2] / h * rad];
  }
  // q 是球上的位置，f 是平面版的位置
  const lay = (q, f) => (F ? unroll(q).map((v, i) => mix(v, i === 1 ? (Math.max(1e-4, Math.hypot(...q)) - 1) * .3 : f[i], G)) : q);
  const spot0 = (id) => lay(pos.get(id), level.get(id));
  // 星所在的那一面朝哪裡：球面是往外，攤平之後是朝上
  const normal = (p) => (F ? unit(unit(p).map((v, i) => mix(v, +(i === 1), F))) : unit(p));

  /* ---- 連線：從前置沿著球面拱到後面的觀念；攤平之後是盤面上的直線。ia 是 null 就從球心出發 ---- */
  function arc(out, ia, ib, color, width, reach = 1.01, flow = 0) {
    const a = ia ? pos.get(ia) : [0, 0, 0], b = pos.get(ib), fa = ia ? level.get(ia) : [0, 0, 0], fb = level.get(ib), on = (t) => [mix(fa[0], fb[0], t), 0, mix(fa[2], fb[2], t)];
    const p = path(a, b), N = Math.hypot(...b.map((x, i) => x - a[i])) > .9 ? 36 : 16, v = (t, s) => { const q = p(t), n = p(t + .01), f = on(t), g = on(t + .01); out.push(...q, ...n, s, t, width, flow, ...color, reach, f[0], f[2], g[0], g[2]); };
    for (let i = 0; i < N; i++) { const s = i / N, e = (i + 1) / N; v(s, -1); v(s, 1); v(e, -1); v(e, -1); v(s, 1); v(e, 1); }
    return (t) => lay(p(t), on(t));
  }
  const tone = (c, k) => c.map((v) => v * k);
  const thinned = () => 1 - .45 * nodes.filter((n) => lit(n.id)).length / nodes.length;      // 滿盤都亮時收一點，才看得到水晶
  function wires() {
    const out = [], dim = held ? .3 : 1;
    for (const n of nodes) for (const d of near(n.id)) {
      const on = lit(n.id) && lit(d) && !hold.has(n.id) && !hold.has(d), mine = at.get(n.id).tab === tab;
      if (on) arc(out, d, n.id, tone(GOLD, .85 * dim * thinned()), 3.4, 1.01, .2 + order.get(n.id) * .37 % 1);
      else arc(out, d, n.id, tone([.42, .52, .68], (mine ? .13 : .06) * dim), 2.2);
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
    // 球、外圈和外面一圈區名都要放得下。rise：手機上看一顆星時往上移多少，「我的學習」的說明欄會蓋住下半個畫面
    const R = Math.max(60, Math.min(w * (small ? .335 : .31), (cell.height - 124) / 2.5));
    box = { x: left + w / 2, y: cell.top - c.top + cell.height * (small ? .455 : .49), R, small, rise: cell.top - c.top > 40 ? .21 : .08, dist: H / 2 / Math.tan(FOV / 2) / R };
    const cap = Math.min(1, Math.sqrt(3.2e6 / (W * H * dpr * dpr))) * dpr * scale;
    gpu.resize(Math.max(2, Math.round(W * cap)), Math.max(2, Math.round(H * cap)));
    wake();
  }
  function aimAt(dt, now) {
    const k = calm() ? 1 : 1 - Math.exp(-dt * 4.2), t = calm() ? 1 : ease((now - born) / INTRO);
    pitch ??= flatOn ? Math.PI / 2 : LEVEL; gyro ??= [yaw, pitch];
    // 點亮時一路轉過去，正在看的星也轉到正面
    const now1 = grow.findLast((g) => now > g.t - 650) ?? grow[0], [ty, tp] = flatOn ? [aim, near0(Math.PI / 2, pitch)] : now1 ? turned(now1.id) : facing ?? [aim, lean ?? LEVEL], g = calm() ? 1 : 1 - Math.exp(-dt * GLIDE);      // 攤平：從正上方看，全部都在眼前，不必再把哪一顆轉到正面
    if (!drag?.live) yaw += (ty - yaw) * g;      // 正拖著就由手決定
    if (!drag?.live) pitch += (tp - pitch) * g;      // 平面上放手之後才回到正上方；拖著的時候斜多少由手決定
    gyro = [yaw, pitch].map((v, i) => gyro[i] + (v - gyro[i]) * (calm() ? 1 : 1 - Math.exp(-dt * 2.4)));
    const m = spin('y', -yaw), s = held ? spot0(held) : null;
    // 攤平之後電腦上再推近一點，星和星隔得開；看一顆星時不推近，整張圖退到說明欄上面，還是全部看得到
    const near1 = .72 * (1 - F);
    const wanted = { nod: -gaze[1] * .06, swing: gaze[0] * .08, dist: box.dist * (held ? mix(box.small ? .8 : .6, box.small ? 1 : 1.14, F) : box.small ? 1 : 1 - .08 * F), y: held ? (box.small ? box.y / H - box.rise : mix(.42, .39, F)) : box.y / H, to: s ? [(m[0] * s[0] + m[8] * s[2]) * near1, s[1] * near1, (m[2] * s[0] + m[10] * s[2]) * near1] : [0, 0, 0] };
    if (!cam) cam = { ...wanted, to: [...wanted.to] };
    for (const key of ['nod', 'swing', 'dist', 'y']) cam[key] += (wanted[key] - cam[key]) * k;
    cam.to = cam.to.map((v, i) => v + (wanted.to[i] - v) * k);
    // 開場：從北極上方遠處落下來
    const elev = mix(78 * RAD, pitch + cam.nod, t), dist = cam.dist * mix(1.55, 1, t), swing = cam.swing + (1 - t) * .5, f = 1 / Math.tan(FOV / 2), sx = box.x / W * 2 - 1, sy = 1 - cam.y * 2, n = .1, z = 60;
    const proj = new Float32Array([f * H / W, 0, 0, 0, 0, f, 0, 0, -sx, -sy, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0]);
    const c = orbit(elev, swing, dist, cam.to), high = Math.sin(elev);
    VP = mul(proj, c.view); model = m;
    // 外圈像陀螺儀一直對著鏡頭，正對著人的那一區在最下面；從底下看時方向相反，翻一面。兩邊各留 30 度，在平視附近來回拖才不會一直翻
    if (lean === null && !facing && !drag?.live) side = 1; else if (high * side < -.5) side = Math.sign(high);
    flip += (side - flip) * (calm() ? 1 : 1 - Math.exp(-dt * 6));
    return sight = { ...c, high, lens: [Math.tan(FOV / 2), W / H, sx, sy], t };
  }
  // 把一顆星轉到正面要的角度。高低只轉八成，兩極的星才不會變成正上方看；多抬高一點，星才不會疊在光核前面
  function turned(id) { const { down, along } = polar(pos.get(id)); return [near0(Math.PI - along, yaw), near0((Math.PI / 2 - down) * .8 + 13 * RAD, pitch)]; }
  // 1 是正對著鏡頭，0 是球的邊緣，負的在背面
  const fore = (p) => { const e = sight.eye; return ((p[0] * e[0] + p[1] * e[1] + p[2] * e[2]) / Math.hypot(...p) - 1) / (Math.hypot(...e) - 1); };
  const fore2 = (p) => mix(fore(p), 1, F);      // 攤平之後沒有背面
  const world = ([x, y, z]) => [model[0] * x + model[8] * z, y, model[2] * x + model[10] * z];
  const project = ([x, y, z], m = VP) => { const w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [((m[0] * x + m[4] * y + m[8] * z + m[12]) / w * .5 + .5) * W, (.5 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / w * .5) * H, w]; };

  /* ---- 每一格畫面 ---- */
  function frame(now) {
    asked = false;
    if (!seen || !states || !box || swap) return;
    const rest = now - active > 12000 && !grow.length;      // 放著沒動就減成一半的格數，省電
    if (rest && now - last < 30) return wake();
    const raw = now - last, dt = Math.min(.05, raw / 1000 || .016), still = calm();
    last = now;
    if (!born) born = now;
    if (yaw === null) yaw = aim - (still ? 0 : 1.6);
    if (!rest) adapt(raw);
    const goal = +flatOn;
    // 從平面拖起來的那一下：捲多少跟著鏡頭斜多少走，手推回來就攤回去。其他時候照時間走到 goal
    if (drag?.live && drag.flat) { const to = 1 - clamp((off(pitch) - TILT[0]) / (TILT[1] - TILT[0]), 0, 1); spread = still || Math.abs(to - spread) < .002 ? to : spread + (to - spread) * (1 - Math.exp(-dt * 22)); }
    else if (spread !== goal) spread = still ? goal : clamp(spread + Math.sign(goal - spread) * dt / UNFOLD, 0, 1);
    F = soft(spread); G = soft((F - .3) / .7);
    const c = aimAt(dt, now), t = still ? 12 : now / 1000, k = still ? 1 : 1 - Math.exp(-dt * 5);
    glow = glow.map((v, i) => v + ((i === tab ? 1 : 0) - v) * k);
    full = full.map((v, i) => v + (want[i] - v) * (still ? 1 : 1 - Math.exp(-dt * 1.6)));
    if (stale) wires();
    calmer += ((held ? .3 : 1) - calmer) * k;      // 正在看一顆星時，光核收下來

    const quads = [], gems = [], hot = [], face = (p, s, color, a, type, r = c.right, u = c.up, seed = 0) => quads.push(...p, ...tone(r, s), ...tone(u, s), ...color, a, type, seed);
    const part = nodes.filter((n) => lit(n.id) && !hold.has(n.id)).length / nodes.length, thin = 1 - .55 * part, focus = held ?? over, kin = focus ? new Set([focus, ...ups(focus), ...below.get(focus)]) : null;
    screen = new Map();
    nodes.forEach((n, i) => {
      const p = world(spot0(n.id)), s = project(p), f = fore2(p), clear = soft((f + .10) / .32), kind = look(states.get(n.id)), on = lit(n.id) && !hold.has(n.id), g = grow.find((x) => x.id === n.id), late = g ? soft((now - g.t - 800) / 700) : 0;
      s.push(f); screen.set(n.id, s);
      const pop = still ? 1 : ease((now - born - 500 - polar(pos.get(n.id)).down * 380) / 900), dim = (kin && !kin.has(n.id) ? (held ? .35 : .7) : 1) * mix(on ? .42 : .22, 1, clear), shine = on ? 1 : late, beat = still ? 1 : .88 + .12 * Math.sin(t * 1.7 + i * 2.4);
      const me = n.id === focus || n.id === todo, s0 = states.get(n.id), was = hold.has(n.id) ? 'none' : kind, [tint, size0, light0, halo0, haze0] = shine ? [GOLD, .032] : UNLIT[was === 'none' && me ? 'look' : was](clamp(s0.ok / s0.need, 0, 1));
      // 攤平是為了一眼分出亮和沒亮：做到一半的收暗，遠看才不會和亮了的混在一起
      const half = was === 'part' && !shine ? F : 0, light = light0 * (1 - .5 * half), halo = halo0 * (1 - .3 * half), haze = haze0 * (1 - .6 * half);
      const big = size0 * (n.id === held ? 1.7 : me ? 1.35 : 1) * (box.small ? 1.35 : 1) * pop;
      gems.push(p[0], p[1] + (still ? 0 : Math.sin(t * .8 + i) * .004), p[2], big, ...tint, (shine ? (.9 + 1.1 * thin) * shine : light) * dim * beat, i * 1.7, shine ? 1 : .4, 0, 0);
      if (shine) { face(p, .125 * pop * beat, GOLD, .62 * dim * shine * thin, 0); face(p, (kind === 'max' ? .17 : .135) * pop * beat, WARM, .75 * dim * shine * thin * clear, 1); }
      else if (halo) face(p, halo * pop, tint, haze * dim, 0);
      if (g && late) { face(p, .5 * (.3 + late), GOLD, Math.sin(late * Math.PI) * .6, 0); face(p, .62 * late, WARM, Math.sin(late * Math.PI) * 1.2, 1); flat(face, p, .05 + late * .32, GOLD, (1 - late) * .9); }
      if (on && !still) for (let q = 0, n1 = normal(p).map((x, j) => x * .177 + c.up[j] * .09 * F); q < 2; q++) { const v = (t * (.05 + i % 5 * .008) + q * .5 + i * .137) % 1; face([p[0] + n1[0] * v + Math.sin(v * 7 + i) * .022, p[1] + n1[1] * v + Math.cos(v * 5 + i) * .014, p[2] + n1[2] * v + Math.cos(v * 6 + i * 2) * .022], .0075, WARM, Math.sin(v * Math.PI) * 1.1 * dim, 0); }
    });
    if (todo && !grow.length) {    // 下一步：一道光柱從球面升起，球面上一圈圈往外的光
      const p = world(spot0(todo)), v = still ? .4 : t / 2.6 % 1, a = (held && held !== todo ? .3 : 1) * mix(.12, 1, soft((fore2(p) + .1) / .32)), n = normal(p), up = unit(n.map((x, i) => x * .5 + c.up[i])), u = still ? 1 : ease((now - born - 1500) / 900);
      quads.push(...p.map((x, i) => x + up[i] * .28 * u), ...tone(c.right, .075), ...tone(up, .28 * u), ...WARM, 1.15 * a, 2, 1);
      flat(face, p, .03 + .10 * v, WARM, (1 - v) * 1.5 * a * u); flat(face, p, .03 + .10 * ((v + .5) % 1), WARM, (1 - (v + .5) % 1) * 1.5 * a * u);
      face(p, .13, WARM, .8 * a * u, 1);
    }
    if (focus) {                   // 金線：要先懂的。藍線：學會之後接得下去的
      for (const d of ups(focus)) arc(hot, d, focus, tone(WARM, 1.1), 3.8, 1.01, .5);
      for (const d of below.get(focus)) arc(hot, focus, d, tone(BLUE, 1.25), 3.4, 1.01, .5);
      flat(face, world(spot0(focus)), .055, WARM, 1.2);
    }
    for (const g of grow) {        // 剛亮的：光從前置走過來，到了才亮
      const v = clamp((now - g.t) / 900, 0, 1); if (!v) continue;
      const src = near(g.id)[0] ?? ups(g.id)[0], p = arc(hot, src ?? null, g.id, tone(WARM, 1.6 * (1 - soft((now - g.t - 1100) / 500))), 5, v);
      if (v < 1) face(world(p(v)), .16, WARM, 1.6, 1);
    }
    gpu.links('hot', new Float32Array(hot));
    const beat = still ? 0 : Math.sin(t * .9) * .05, heat = (.10 + part * .65 + beat * part + (grow.length ? .25 : 0)) * calmer, small = 1 - .45 * F, core = [0, 0, 0, .085 * (.55 + .45 * calmer) * small];      // 亮得越多，球心越亮。攤平時收小，才不會蓋住中心那一圈基礎的星
    face([0, 0, 0], (.42 + .42 * part) * small, GOLD, (.16 + .34 * heat) * calmer * small, 0);

    // 環：開場時從散開的角度轉到定位
    const open = 1 - c.t, around = spin('y', -gyro[0]), rings = RINGS.map((r, i) => {
      if (r.tilt) return mul(mul(mul(spin('y', r.core ? 0 : gyro[0] - yaw), spin('z', (r.tilt[1] + open * 90 + (still || r.core ? 0 : Math.sin(t * .13 + i) * 5)) * RAD)), mul(spin('x', (r.tilt[0] + open * 120 + (still || r.core ? 0 : Math.cos(t * .11 + i) * 6)) * RAD + (r.core ? 0 : LEVEL - gyro[1])), spin('y', (still ? 0 : t * r.v) + i))), move(0, 0, 0, r.core ? small : 1));
      if (i === DIAL) return mul(spin('x', flip * Math.PI / 2 - gyro[1] - open * 2.2), around);
      // 兩層的交界：攤平時跟著球面一起打開，變成盤面上的兩個圈
      const e = lay(dir(LAYERS[i].edge, 0).map((v) => v * 1.006), [0, 0, -RIMS[i].edge * DISC]), m = mul(mul(spin('z', open * (1.4 + i)), model), move(0, 0, 0, Math.hypot(e[0], e[2]) / r.R)); m[13] = e[1]; return m;
    }), stand = tabs.map((_, i) => -Math.cos(gyro[0] - home(i)) * Math.sign(flip));
    gpu.draw({ VP, eye: c.eye, right: c.right, up: c.up, front: c.back.map((v) => -v), lens: c.lens, model, t, px: canvas.height / H, mid: [box.x / W, 1 - box.y / H], rings, core, heat, gems: new Float32Array(gems), quads: new Float32Array(quads), pick: glow, prog: full, stand, edge: LAYERS.map((x) => x.edge), flat: F, settle: G, span: SPAN, glass: 1 - soft(F / .55), plate: { fade: soft((F - .45) / .55), R: 1.085, edge: RIMS.map((x) => x.edge * DISC) }, tip: tipped(F), show: still ? 3.3 : 3.3 * ease((now - born - 250) / 1900) });
    write(now);

    if (grow.length && now > grow.at(-1).t + 1700) { grow = []; hold = new Set(); stale = true; tally(); done?.(); done = null; }
    if (!still || stale) wake();
  }
  const flat = (face, p, s, color, a) => { const n = normal(p), x = unit(cross(n, Math.abs(n[1]) > .9 ? [0, 0, 1] : [0, 1, 0])), sink = mix(.028, .006, F); face(p.map((v, i) => v - n[i] * sink), s, color, a * mix(.15, 1, soft((fore2(p) + .1) / .32)), 3, x, cross(n, x)); };      // 貼著球面（攤平時是盤面）的光圈
  const tipped = (f) => { const m = spin('x', -f * Math.PI / 2); return new Float32Array([m[0], m[1], m[2], m[4], m[5], m[6], m[8], m[9], m[10]]); };      // 水晶倒向畫面上方多少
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
    if (!canvas.offsetParent) return;      // 連續模式把星盤收起來的那一格
    const c = canvas.getBoundingClientRect(), h = canvas.offsetParent.getBoundingClientRect(), ox = c.left - h.left, oy = c.top - h.top, turning = Math.min(1, Math.abs((facing?.[0] ?? aim) - yaw) * 5), cell = root.getBoundingClientRect().left - c.left, free = box.small ? 0 : words0.getBoundingClientRect().top - c.top - 60;
    // 區名繞在外圈的外面，位置跟著外圈：正對著人的那一區在最下面
    switcher.hidden = !!held && !box.small;      // 看一顆星時圖往上讓，區名會排到右上角，切換鈕先收起來
    const shy = views && !switcher.hidden ? switcher.getBoundingClientRect() : null;
    const [mx, my, far] = project([0, 0, 0]), px = H / 2 / Math.tan(FOV / 2) / far, out = px * 1.25;
    mid = [mx, my];
    buttons.forEach((b, i) => {
      const q = yaw - home(i), sx = -Math.sin(q), sy = Math.cos(q) * flip, hw = b.offsetWidth / 2 + 4, hh = b.offsetHeight / 2 - 4;
      const y0 = my + sy * (out + hh), lo = box.small ? 0 : cell - (y0 < free ? 120 : 24), x = clamp(mx + sx * (out + hw), lo + hw, W - hw), inner = Math.max(0, Math.abs(x - mx) - hw);
      // 窄螢幕兩側沒有空位，靠邊之後往上或往下讓到外圈外面
      const room = Math.sqrt(Math.max(0, out * out - inner * inner)) + hh, y = my + (Math.abs(sy) * (out + hh) < room ? clamp(sy / .28, -1, 1) * room : y0 - my), top = clamp(y, box.small ? 22 : 74, H - 26);
      const hit = shy && x + hw > shy.left - c.left && x - hw < shy.right - c.left && top - hh - 8 < shy.bottom - c.top;      // 右上角是「球｜平面」，區名讓到它下面
      spot(b, x + ox, (hit ? shy.bottom - c.top + hh + 10 : top) + oy);
      b.style.opacity = held && (box.small || Math.hypot(x - mx - sx * (out + hw), top - y) > 6) ? 0 : '';      // 鏡頭推近時，已經在畫面外的區不留名字；手機上會壓到上面的字，全部收起來
    });
    // 攤平時層名寫在第三、四區的交界上，平面版的排法在那裡留了位置
    const seam = middle(Math.floor(tabs.length / 2) + .5, tabs), lines = LAYERS.map((x, i) => { const r = (RIMS[i].from + RIMS[i].to) / 2 * DISC, p = world(lay(wordAt(x, tab, tabs).map((v) => v * 1.03), [Math.sin(seam) * r, 0, -Math.cos(seam) * r])); return [...project(p), fore2(p)]; });
    words.forEach((w, i) => { spot(w, lines[i][0] + ox, lines[i][1] + oy); w.style.opacity = held || drag?.live ? 0 : (1 - turning * (1 - F)) * soft((lines[i][3] - .05) / .2) * (2 * F - 1) ** 2; });      // 轉到邊緣和背面就不寫；正在攤開或收回去時也不寫
    const id = over ?? (box.small ? null : todo), quiet = !id || held || grow.length || (!over && (turning > .3 || screen.get(id)[3] < .15 || (!calm() && last - born < INTRO))) || drag?.live;
    back.hidden = !loose || flatOn; hint.hidden = !!held; if (loose) hint.remove(); else if (hint.textContent !== HINTS[+flatOn]) hint.textContent = HINTS[+flatOn];      // 拖過一次就知道怎麼轉了，不再提示；平面上提示的是怎麼捲成球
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
    const b = canvas.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; let id = null, gap = Infinity;
    for (const [k, p] of screen) { const d = Math.hypot(p[0] - x, p[1] - y), front = p[3] > -.02, v = d + (front ? 0 : 30); if (d < (front ? 26 : 14) && v < gap) { gap = v; id = k; } }      // 透過玻璃也點得到背面的星，但正面的優先
    return id;
  }
  // flat：從平面拖起來的。half：手按在盤心的上面還是下面，左右拖時按著的那一半跟著手走
  function seize(e) { drag = { ...drag, live: true, x: e.clientX, y: e.clientY, px: e.clientX, yaw, pitch, at: e.timeStamp, v: [0, 0], flat: flatOn, half: e.clientY - canvas.getBoundingClientRect().top < mid[1] ? 1 : -1 }; dragged = true; if (!flatOn) loose = true; facing = null; over = null; canvas.setPointerCapture?.(drag.id); canvas.style.cursor = 'grabbing'; }
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button || !sight) return;
    if (drag && e.pointerId !== drag.id) { if (e.pointerType === 'touch' && !drag.live) drag.two = true; return; }      // 第二根手指：上下也由星盤接手，不捲頁面
    dragged = false; drag = { x: e.clientX, y: e.clientY, id: e.pointerId, live: false };
  });
  // 一根手指上下滑留給捲頁面；左右滑開始轉之後，上下也跟著轉
  canvas.addEventListener('touchmove', (e) => { if (e.cancelable && (drag?.live || e.touches.length > 1)) e.preventDefault(); }, { passive: false });
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && !drag && !calm() && W) gaze = [clamp(e.clientX / innerWidth * 2 - 1, -1, 1), clamp(e.clientY / innerHeight * 2 - 1, -1, 1)];
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.live) { const dx = Math.abs(e.clientX - drag.x), dy = Math.abs(e.clientY - drag.y); if ((e.pointerType !== 'touch' || drag.two ? Math.hypot(dx, dy) : dx) < 6) return; seize(e); }
    // 手指按著的那一點跟著手走；翻過頂之後左右是反的
    const k = 1.05 / box.R, way = Math.cos(drag.pitch) < 0 ? 1 : -1, y0 = yaw, p0 = pitch, dt = Math.max(1, e.timeStamp - drag.at) / 1000;
    // 從平面拖起：左右是轉盤，上下把鏡頭從正上方斜下來，斜多少就捲多少（在 frame 裡算）。捲成球之後左右照球的規則，中間慢慢換過去
    // 只有往上拖會立起來。往下是翻過頂，捲出來的球上下顛倒，所以只鬆動幾度就頂住，放手彈回去
    if (drag.flat) { const lift = e.clientY - drag.y, to = drag.pitch + Math.sign(lift) * Math.max(0, Math.abs(lift) - SLACK) * k, top = near0(Math.PI / 2, drag.pitch); pitch = to > top ? top + STOP * (1 - Math.exp((top - to) / STOP)) : to; yaw += mix(drag.half, Math.cos(pitch) < 0 ? 1 : -1, 1 - F) * (e.clientX - drag.px) * k; drag.px = e.clientX; }
    else { yaw = drag.yaw + way * (e.clientX - drag.x) * k; pitch = drag.pitch + (e.clientY - drag.y) * k; }
    drag.v = [yaw - y0, pitch - p0].map((d, i) => mix(drag.v[i], d / dt, Math.min(1, dt * 18))); drag.at = e.timeStamp;
    wake();
  });
  const drop = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const was = drag; drag = null; canvas.style.cursor = '';
    if (!was.live) return;
    // 放手後順著慢慢停，停在哪裡就留在哪裡
    const slip = calm() || e.timeStamp - was.at > 80 ? [0, 0] : was.v.map((v) => clamp(v / GLIDE, -.8, .8));
    // 從平面拖起來的：捲過一半就收成球，停在放手的地方；沒過一半彈回平面
    if (was.flat && flatOn && near0(Math.PI / 2, pitch) - pitch - slip[1] > (TILT[0] + TILT[1]) / 2) { view(false, true); loose = true; }      // 只算往上立起來的那一邊；往下甩再快也不翻過頂
    aim = yaw + slip[0]; if (!flatOn) lean = pitch + slip[1];
    // 轉到正面的那一區就是選中的；正在看一顆星、或從兩極看，就不換
    const low = flatOn ? 1 : Math.cos(lean), i = ((Math.round((aim - home(0) + (low < 0 ? Math.PI : 0)) / wide) % tabs.length) + tabs.length) % tabs.length;
    if (i !== tab && !held && Math.abs(low) > .4) { keep = true; turn(i); keep = false; }
    wake();
  };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || drag?.live) return;
    const id = nearest(e);
    if (id !== over) { over = id; canvas.style.cursor = id ? 'pointer' : ''; wake(); }
  });
  canvas.addEventListener('pointerleave', () => { over = null; wake(); });
  canvas.addEventListener('click', (e) => { if (dragged) { dragged = false; return; } const id = nearest(e); if (e.pointerType !== 'mouse') over = null; keep = loose || flatOn; pick(id); keep = false; });      // 自己轉過角度的，點星不把角度轉回去
  // 「我的學習」平常是平面，轉過的球一按就攤回去；要把哪一區轉到正面，按那一區的名字。連續模式沒有平面，還是轉回正面
  back.addEventListener('click', () => (views ? view(true) : front(tab)));

  /* ---- 球｜平面：攤平之後全部的星一次看得到 ---- */
  const kinds = ['球', '平面'].map((name, i) => { const b = el('button', { type: 'button', textContent: name, aria: { pressed: !!i === flatOn } }); b.addEventListener('click', () => view(!!i)); return b; });
  // byHand：不是按鈕，是從平面斜過去捲成球的。角度留在手放開的地方，也不記成下次的看法（下次打開還是平面）
  function view(v, byHand = false) {
    if (v === flatOn) return;
    flatOn = v; kinds.forEach((b, i) => b.setAttribute('aria-pressed', !!i === v)); hero.classList.toggle('is-flat', v);
    if (!byHand) {
      if (!v && !loose) front(tab);      // 在平面上轉過盤，回到球時選中的那一瓣還是正對著人
      try { localStorage.setItem(VIEW, v ? 'flat' : 'globe'); } catch { /* 存不了就不記 */ }
    }
    wake();
  }
  const switcher = el('div', { className: 'st-mode', aria: { role: 'group', label: '星圖的看法' } }, ...kinds);
  if (views) { hero.append(switcher); hero.classList.toggle('is-flat', flatOn); }      // 放在第一屏的右上角，手機上和「我的學習」同一列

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
      const moved = !states || i !== tab || fresh.size;
      states = now; todo = next?.id ?? null; tab = i; hold = calm() ? new Set() : new Set([...fresh].filter((id) => at.has(id))); grow = []; stale = true;
      if (moved && !keep) front(i);
      buttons.forEach((b, j) => {
        const list = nodes.filter((n) => at.get(n.id).tab === j);
        b.setAttribute('aria-selected', j === i);
        b.tabIndex = j === i ? 0 : -1;
        b.replaceChildren(tabs[j].name, el('small', { textContent: `${list.filter((n) => lit(n.id)).length}／${list.length}` }));
      });
      tally(); if (!box) size(); wake();
    },
    // 一顆接一顆點亮；同一區的不超過兩秒多，亮再多也不用等
    light() {
      if (swap) return swap.light();
      // 照著轉的方向一路點過去；分散在好幾區的話多轉一會兒
      const along = (id) => ((home(tab) - (Math.PI - polar(pos.get(id)).along)) % TAU + TAU + wide / 2) % TAU, ids = [...hold].sort((a, b) => along(b) - along(a)), areas = new Set(ids.map((id) => at.get(id).tab)).size, step = Math.min(areas > 1 ? 520 : 260, (1050 + 450 * areas) / (ids.length || 1)), t = Math.max(performance.now(), born ? 0 : performance.now() + 700);
      if (!ids.length) return Promise.resolve();
      grow = ids.map((id, i) => ({ id, t: t + i * step })); wake();
      return new Promise((r) => { done = r; });
    },
    hold(id) { if (swap) return swap.hold(id); held = id && at.has(id) ? id : null; facing = held && yaw !== null ? turned(held) : null; stale = true; wake(); },
  };
}
