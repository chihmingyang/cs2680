// 由 build.mjs 產生，不要手改
(window.CV ??= {}).drop = () => {
// 兩支影片共用：顏色、時間、畫圖的小工具、字幕與進度條。各支影片的畫面在 <資料夾>/scene.js 的 D（一幕一個函數）與 NAMES（右上角的章節名）。
// draw(t) 是純函數：給秒數，畫那一格。時間點全部取自 timeline.json 的字幕段，換旁白不必改這裡。
const X = Object.assign(document.createElement('canvas'), { width: 1920, height: 1080 }).getContext('2d', { alpha: false });
const C = { bg:'#F3F5F7', sheet:'#FFFFFF', ink:'#16212D', soft:'#4C5967', rule:'#D5DCE4', idle:'#C4CDD6', ok:'#2E8F94', okp:'#CCEEEF', bad:'#A51C30', badp:'#E7B5BE', am:'#D98E04', amp:'#FEE9BE', term:'#1E2632', tfg:'#D6DEE6', terr:'#F48771', tok:'#8FD488' };
const F = '"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif', M = '"IBM Plex Mono","Noto Sans TC",Menlo,monospace', WEB = { dom: false, cap: '', note: '' };
let TL, L = {}, S = {}, LOG = null; // LOG 只在 lint 時用，記下每個字的位置
function init(tl) { TL = tl; tl.lines.forEach((l, i) => { L[l.id] = l; const next = tl.lines[i + 1]?.start ?? tl.total; l.next = next; const s = S[l.scene] ??= { a: l.start, z: next }; s.z = next; }); }
const at = (id, k = 0) => L[id].parts[k]?.at ?? L[id].start;
const cl = v => Math.max(0, Math.min(1, v)), ez = v => { v = cl(v); return v * v * (3 - 2 * v); };
const go = (t, from, d = .45) => ez((t - from) / d), mix = (a, b, k) => a + (b - a) * k;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const cmix = (a, b, k) => { const p = hex(a), q = hex(b); return `rgb(${p.map((v, i) => Math.round(mix(v, q[i], k)))})`; };
function al(a, f) { if (a <= .002) return; const o = X.globalAlpha; X.globalAlpha = o * a; f(); X.globalAlpha = o; }
function tx(s, x, y, size, o = {}) { if (WEB.dom && size === 26 && x === 104) { if (X.globalAlpha > .5) WEB.note = s; return 0; } X.font = `${o.w ?? 400} ${size}px ${o.f ?? F}`; X.textAlign = o.a ?? 'left'; X.textBaseline = 'middle'; X.fillStyle = o.c ?? C.ink; X.fillText(s, x, y); const w = X.measureText(s).width; if (LOG && X.globalAlpha > .6) { const m = X.getTransform(), l = x + m.e - (X.textAlign === 'center' ? w / 2 : X.textAlign === 'right' ? w : 0), v = y + m.f; LOG.push({ s: String(s), size, x0: l, x1: l + w, y0: v - size * .45, y1: v + size * .45 }); } return w; }
function dot(x, y, r, c) { X.beginPath(); X.arc(x, y, Math.max(0, r), 0, 7); X.fillStyle = c; X.fill(); }
function ring(x, y, r, c, w = 4) { X.beginPath(); X.arc(x, y, r, 0, 7); X.strokeStyle = c; X.lineWidth = w; X.stroke(); }
function ln(p, c, w = 3, dash = []) { X.beginPath(); p.forEach(([x, y], i) => i ? X.lineTo(x, y) : X.moveTo(x, y)); X.strokeStyle = c; X.lineWidth = w; X.lineJoin = X.lineCap = 'round'; X.setLineDash(dash); X.stroke(); X.setLineDash([]); }
function box(x, y, w, h, r, fill, stroke, lw = 2) { X.beginPath(); X.roundRect(x, y, w, h, r); if (fill) { X.fillStyle = fill; X.fill(); } if (stroke) { X.strokeStyle = stroke; X.lineWidth = lw; X.stroke(); } }
function tick(x, y, s, c, w = 7) { ln([[x - s, y], [x - s * .25, y + s * .75], [x + s, y - s * .75]], c, w); }
function cross(x, y, s, c, w = 7) { ln([[x - s, y - s], [x + s, y + s]], c, w); ln([[x + s, y - s], [x - s, y + s]], c, w); }
function arrow(x1, y1, x2, y2, c, w = 4) { const a = Math.atan2(y2 - y1, x2 - x1), h = 16; ln([[x1, y1], [x2, y2]], c, w); ln([[x2 - h * Math.cos(a - .5), y2 - h * Math.sin(a - .5)], [x2, y2], [x2 - h * Math.cos(a + .5), y2 - h * Math.sin(a + .5)]], c, w); }
function shuffled(n, seed) { const a = [...Array(n).keys()]; let s = seed; for (let i = n - 1; i > 0; i--) { s = (s * 1103515245 + 12345) & 0x7fffffff; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// 對話泡泡與 terminal 卡
function bubble(x, y, w, txt, a, dy = 0) { al(a, () => { box(x, y + dy, w, 130, 24, C.sheet, C.rule, 3); dot(x + 66, y + 65 + dy, 30, C.ink); tx('AI', x + 66, y + 66 + dy, 26, { c: '#fff', a: 'center', w: 600 }); tx(txt, x + 120, y + 66 + dy, 42, { w: 500 }); }); }
function term(x, y, w, h, rows, a) { al(a, () => { box(x, y, w, h, 16, C.term); [0, 1, 2].forEach(i => dot(x + 34 + i * 28, y + 32, 8, '#4A5666')); rows.forEach(([s, c], i) => tx(s, x + 34, y + 92 + i * 52, 32, { f: M, c: c ?? C.tfg })); }); }
function draw(t) {
  WEB.note = ''; X.globalAlpha = 1; X.fillStyle = C.bg; X.fillRect(0, 0, 1920, 1080);
  for (const [k, s] of Object.entries(S)) { if (t > s.a - .25 && t < s.z + .02) { const v = Math.min(cl((t - (s.a - .25)) / .3), k === 'card' ? 1 : cl((s.z - .25 - t + .25) / .25)); al(v, () => { X.save(); D[k](t); X.restore(); if (NAMES[k]) tx(NAMES[k], 1800, 60, 28, { a: 'right', c: C.soft }); }); } }
  // 字幕
  let cap = ''; for (const l of TL.lines) if (t >= l.start - .05 && t < Math.min(l.next - .05, l.end + .5)) for (const p of l.parts) if (t >= p.at - .05) cap = p.cap;
  WEB.cap = cap; if (cap && !WEB.dom) tx(cap, 960, 985, 50, { a: 'center', w: 500 });
  
}

// 〈對話太長，先丟哪一種〉的畫面。時間點用 at(句子id, 第幾段字幕)，換旁白不必改。
// 全片同一條長條：最前面是「你說的」，後面 12 步，每一步是灰的（說的話和動作）加黃的（拿回來的結果）。長度是示意，沒有照比例。
// 丟掉的結果縮成一小格 HOLE，代表換上去的那一行字。藍的是摘要。
const X0 = 104, YOU = 130, ACT = 26, HOLE = 18, RES = [84, 100, 118, 64, 108, 56, 136, 72, 118, 86, 126, 78], N5 = 12 - 5; // 第 3 步和第 9 步讀同一個檔案，所以一樣長
const GRAY = '#8E9BA8', BLUE = '#1C58A3', BLUEP = '#C9DCF2', LIMIT = 1400; // LIMIT：超過這條線就算太長
// 網頁版插在這一章的標題下面，答案指到本章的小節；mp4 指到課文
const CARD = typeof WEB === 'undefined' ? ['答案和完整課文', 'Context Management 第 5 章', 'chihmingyang.github.io/modern-ai-systems'] : ['答案往下讀', '5.6　Context 的五種失敗', '哪一種內容要刪，哪一種要留'];

// 畫一條對話。keep(i)：1 是原文，0 是換成一行字；c 可以改每一格的顏色。回傳每一步的位置與尾端
function strip(o) {
  const { x = X0, y, h = 150, s = 1, n = 12, res = RES, keep = () => 1, cy = C.ink, ca = () => GRAY, cr = () => C.am, hole = () => 1, you = 1, r = 8 } = o, P = []; let u = x;
  if (you > 0) { al(you, () => box(u, y, YOU * s, h, r, cy)); u += (YOU + 8) * s; }
  for (let i = 0; i < Math.min(res.length, Math.ceil(n)); i++) { const a = ez(n - i), k = keep(i), w = mix(HOLE, res[i], k) * s, ax = u, rx = u + (ACT + 3) * s, dy = 26 * s * (1 - a);
    al(a, () => { box(ax, y - dy, ACT * s, h, Math.min(r, 6), ca(i)); if (k < .5) al(hole(i), () => box(rx, y - dy, w, h, Math.min(r, 5), C.amp, cr(i) === C.am ? C.am : cr(i), Math.max(2, 4 * s))); else box(rx, y - dy, w, h, r, cr(i)); });
    P.push({ a: ax, r: rx, w, m: rx + w / 2, e: rx + w }); u += ((ACT + 3 + 6) * s + w) * a; }
  return { P, end: u - 6 * s };
}
const youTxt = (y, h, s = 1, c = '#fff', size = 36) => tx('你說的', X0 + YOU * s / 2, y + h / 2 + 1, size * s, { a: 'center', c, w: 600 });
const note = (s, a = 1) => { if (a > .5) tx(s, 104, 886, 26, { c: C.soft }); };
const ILL = '示意：長度沒有照比例';
function limit(a, y0, y1, s = '上限') { al(a, () => { ln([[LIMIT, y0], [LIMIT, y1]], C.bad, 5, [4, 14]); tx(s, LIMIT, y0 - 30, 36, { a: 'center', c: C.bad, w: 600 }); }); }
function brace(x1, x2, y, c, d = 1) { ln([[x1, y - 14 * d], [x1, y], [x2, y], [x2, y - 14 * d]], c, 5); }
function disk(x, y, w, h, c) { box(x, y, w, h, 14, C.sheet, c, 4); }
// 摘要：藍色的框加幾行字
const SUMROWS = ['要修的：登入失敗後的重試', '做完的：改了 retry.ts，加了 2 個測試', '下一步：處理逾時'];

const cmix2 = (a, b, k) => k > .99 ? b : k < .01 ? a : cmix(a, b, k);

const D = {
  hook(t) {
    const Y = 330, H = 150, run = cl((t - at('h1', 1) - 1.7) / (at('h2', 1) - at('h1', 1) - 2)) * 12, sq = go(t, at('h2', 1), 1.1), n2 = go(t, at('h2', 2) - .1, .5) + go(t, at('h3') + .1, .5) + go(t, at('h3', 1) - .1, .5), bad = go(t, at('h3', 1) + .1), look = go(t, at('h4') - .1), ask = go(t, at('h5', 1) - .3), SW = 330;
    al(1 - ask, () => {
      const up = 1 - go(t, at('h2') - .2, .5), full = X0 + 1704;
      al(go(t, at('h1') + .2) * up, () => { const mv = go(t, at('h1', 1) + .8, .7); X.save(); X.translate(mix(440, 0, mv), mix(270, 0, mv)); tx('你', X0 + 34, 160, 34, { a: 'center', c: C.soft }); box(X0 + 80, 112, 760, 100, 22, C.sheet, C.ink, 4); al(go(t, at('h1', 1) - .1), () => tx('API 的格式不要改', X0 + 118, 163, 50, { w: 600 })); X.restore(); });
      al(go(t, at('h1', 1) + 1.4), () => { if (up > 0) al(up, () => arrow(X0 + 130, 222, X0 + 80, Y - 14, C.ink, 5)); });
      const yk = go(t, at('h1', 1) + 1.3);
      if (sq < 1) al((1 - sq) * yk, () => { X.save(); const k = mix(1, SW / 1704, sq); X.translate(X0, 0); X.scale(k, 1); X.translate(-X0, 0); strip({ y: Y, h: H, n: run }); X.restore(); if (sq < .1) youTxt(Y, H); });
      al(go(t, at('h2') + .1) * (1 - sq), () => limit(1, 280, Y + H + 40));
      // 摘要換掉全部，後面再接新的三步
      al(sq, () => { box(X0, Y, mix(full - X0, SW, sq), H, 10, BLUEP, BLUE, 5); al(cl(sq * 3 - 2), () => tx('摘要', X0 + SW / 2, Y + H / 2 + 1, 56, { a: 'center', w: 600, c: BLUE })); });
      if (n2 > 0) { const q = strip({ x: X0 + SW + 14, y: Y, h: H, n: n2, res: [150, 120, 190], you: 0, cr: i => i === 2 ? cmix(C.am, C.bad, bad) : C.am, ca: i => i === 2 ? cmix(GRAY, C.bad, bad) : GRAY }).P; if (q[2]) al(bad, () => { tx('改了 API 的格式', q[2].e + 34, Y + H / 2 + 1, 56, { w: 600, c: C.bad }); }); }
      // 打開摘要
      al(look, () => { ln([[X0 + SW / 2, Y + H + 6], [X0 + SW / 2, 536]], BLUE, 5); box(X0, 536, 1100, 300, 18, C.sheet, BLUE, 5); SUMROWS.forEach((s, i) => al(go(t, at('h4') + .1 + i * .35), () => tx(s, X0 + 50, 592 + i * 60, 42, { w: 500 })));
        al(go(t, at('h4', 1) - .1), () => { box(X0 + 36, 748, 1028, 66, 10, null, C.bad, 4); cross(X0 + 78, 781, 13, C.bad, 6); tx('API 的格式不要改', X0 + 116, 782, 42, { w: 600, c: C.bad }); tx('沒有寫進去', 1260, 782, 56, { w: 600, c: C.bad }); }); });
    });
    // 三個選項
    al(ask, () => { tx('先丟哪一種？', 960, 260, 96, { a: 'center', w: 600 }); [['重複的', C.am], ['很早以前的', C.am], ['全部換成摘要', BLUE]].forEach(([s, c], i) => al(go(t, at('h5', 1) + .1 + i * .3), () => { const x = 130 + i * 570; box(x, 420, 520, 250, 24, C.sheet, c, 5); if (i === 0) { box(x + 130, 480, 110, 70, 8, C.am); box(x + 280, 480, 110, 70, 8, C.am); } if (i === 1) [0, 1, 2, 3, 4].forEach(j => box(x + 82 + j * 74, 480, 62, 70, 8, j < 3 ? C.idle : C.am)); if (i === 2) box(x + 150, 480, 220, 70, 8, BLUEP, BLUE, 4); tx(s, x + 260, 612, 50, { a: 'center', w: 600 }); })); });
    if (t < at('h5', 1) - .3 && t > at('h1', 1) + 1) note('假設的例子。' + ILL);
  },
  title(t) { const a = L.t1.start; al(go(t, a + .1, .5), () => { tx('對話太長，先丟哪一種', 960, 470, 130, { w: 600, a: 'center' }); tx('順序反了，會忘記不該忘的', 960, 640, 46, { c: C.soft, a: 'center' }); }); },
  // 對話裡裝了什麼
  look(t) {
    const y = 270, H = 150, n = cl((t - at('a1') - .1) / 1.3) * 12.01, f = [go(t, at('a1', 1) - .1) * (1 - go(t, at('a2') - .1)), go(t, at('a2')) * (1 - go(t, at('a3') - .1)), go(t, at('a3')) * (1 - go(t, at('a4') - .1))], dim = (c, k) => cmix(c, C.bg, .75 * Math.max(...f.map((v, i) => i === k ? 0 : v)));
    const q = strip({ y, h: H, n, cy: dim(C.ink, 0), ca: () => dim(GRAY, 1), cr: () => dim(C.am, 2) }).P; al(1 - Math.max(f[1], f[2]) * .8, () => youTxt(y, H));
    al(f[0], () => { ln([[X0 + YOU / 2, y + H + 12], [X0 + YOU / 2, 520]], C.ink, 5); tx('API 的格式不要改', X0, 556, 50, { w: 600 }); });
    al(f[1], () => { q.forEach(p => ln([[p.a + ACT / 2, y + H + 12], [p.a + ACT / 2, y + H + 34]], GRAY, 5)); tx('每一步說的話和動作', 960, y + H + 90, 50, { a: 'center', w: 600, c: C.soft }); al(go(t, at('a2', 1) + .4), () => term(560, 580, 800, 150, [['● 讀檔案 retry.ts']], 1)); });
    al(f[2], () => { const lab = (i, s, k, dx) => al(go(t, at('a3', k)), () => { const x = q[i].m; ln([[x, y + H + 10], [x, 508]], C.am, 5); const lx = x + dx; box(lx - 200, 508, 400, 190, 14, C.sheet, C.am, 4); tx(s, lx, 560, 44, { a: 'center', w: 600 }); [0, 1, 2].forEach(j => box(lx - 150, 602 + j * 26, [300, 240, 270][j], 12, 6, C.amp)); }); al(1 - go(t, at('a3', 1) - .1), () => tx('動作拿回來的結果', 960, 560, 50, { a: 'center', w: 600, c: C.am })); lab(2, '一整個檔案', 1, 0); lab(9, '一整份測試紀錄', 2, 0); });
    // 每一步整條再送一次
    const s = .72, up = go(t, at('a4', 1) - .2), ST = i => at('a4', 1) + i * .75, long = go(t, at('a5') - .1), miss = go(t, at('a5', 1) - .1);
    al(up, () => [0, 1, 2].forEach(i => { const a = go(t, ST(i), .55), yy = mix(y, 500 + i * 104, a); if (a <= 0) return; const e = strip({ y: yy, h: 76, s: mix(1, s, a), n: 10 + i, r: 6, ca: j => cmix(GRAY, C.bg, 0), cr: j => C.am }); al(cl(a * 3 - 2), () => { tx(`第 ${10 + i} 步`, e.end + 24, yy + 39, 38, { w: 600 }); arrow(1520, yy + 38, 1576, yy + 38, C.soft, 5); }); })); al(up, () => { box(1590, 500, 226, 284, 20, C.sheet, C.ink, 5); tx('model', 1703, 610, 50, { a: 'center', w: 600 }); tx('不記得上一步', 1703, 684, 32, { a: 'center', c: C.soft, w: 500 }); });
    al(long, () => { arrow(X0 + 138 * s, 838, 1400, 838, C.bad, 6); tx('越長越貴', 1430, 838, 50, { w: 600, c: C.bad }); }); al(miss, () => { const x = X0 + YOU / 2; ring(x, y + H / 2, 100, C.bad, 7); tx('漏看', x + 120, y - 54, 56, { w: 600, c: C.bad }); });
    if (t < at('a4', 1) - .2) al(go(t, at('a1') + 1), () => note(ILL));
  },
  // 第一種：重複的
  dup(t) {
    const y = 330, H = 150, k3 = 1 - go(t, at('b3', 1) + .5, .8), old = go(t, at('b2', 1)), r3 = go(t, at('b1') + .4), r9 = go(t, at('b1', 1) + .2), q = strip({ y, h: H, keep: i => i === 2 ? k3 : 1, cr: i => i === 2 ? cmix(C.am, '#B9A27A', old * k3) : C.am, ca: () => GRAY }), p = q.P, call = go(t, at('b4') - .1), hs = go(t, at('b5') - .1); youTxt(y, H);
    const tag = (i, s, a, c) => al(a, () => { box(p[i].r - 7, y - 7, p[i].w + 14, H + 14, 12, null, c, 6); tx(s, p[i].m, y - 40, 40, { a: 'center', w: 600, c }); });
    tag(2, '第 3 步', r3, k3 < .5 ? C.soft : old > .5 ? C.bad : C.ink); tag(8, '第 9 步', r9, go(t, at('b3', 1)) > .5 ? C.ok : C.ink);
    const f = (i, a, sub, c, sh = 0) => al(a, () => { const x = Math.max(X0 + 210, p[i].m); ln([[p[i].m, y + H + 14], [p[i].m, 540]], c, 5); box(x - 210 + sh, 540, 420, 130, 14, C.sheet, c, 4); tx('retry.ts', x + sh, 590, 46, { a: 'center', f: M }); tx(sub, x + sh, 640, 34, { a: 'center', c, w: 600 }); });
    al(1 - go(t, at('b3', 1) + .3), () => { f(2, r3, old > .5 ? '可能已經過時' : '讀了一次', old > .5 ? C.bad : C.soft); }); al(1 - call, () => f(8, r9, go(t, at('b3', 1)) > .5 ? '留下最新的' : '又讀了一次', go(t, at('b3', 1)) > .5 ? C.ok : C.soft));
    al(go(t, at('b2')) * (1 - go(t, at('b3', 1))), () => tx('同一個檔案，兩份', 1816, 160, 56, { a: 'right', w: 600 })); al(go(t, at('b3')) * go(t, at('b3', 1)), () => tx('重複的，留最新的', 1816, 160, 56, { a: 'right', w: 600, c: C.am }));
    al(call, () => { const yy = 540; ln([[p[2].m, y + H + 14], [p[2].m, yy]], C.am, 5); box(X0, yy, 1150, 110, 14, C.term); tx('[第 9 步重新讀過了：src/auth/retry.ts]', X0 + 40, yy + 56, 42, { f: M, c: C.tok }); });
    al(hs, () => { box(X0, 700, 260, 130, 18, C.sheet, C.ink, 5); tx('harness', X0 + 130, 766, 46, { a: 'center', w: 600 }); });
    al(go(t, at('b5', 2) - .1), () => { arrow(X0 + 276, 765, X0 + 350, 765, C.soft, 5); [['第 3 步', 0], ['第 9 步', 1]].forEach(([s, i]) => al(go(t, at('b5', 2) + i * .5), () => { const x = X0 + 370 + i * 560; box(x, 712, 470, 106, 12, C.sheet, C.rule, 4); tx(s, x + 28, 766, 34, { c: C.soft }); tx('retry.ts', x + 180, 766, 44, { f: M }); })); al(go(t, at('b5', 2) + .9), () => { tx('＝', X0 + 370 + 515, 766, 56, { a: 'center', w: 600, c: C.ok }); tx('不用問 model', X0 + 1450, 766, 40, { c: C.ok, w: 600 }); }); });
    note(ILL);
  },
  // 第二種：很早以前的結果
  old(t) {
    const y = 330, H = 150, T = i => at('c2', 1) + .1 + i * .28, k = i => i === 2 ? 0 : i < N5 ? 1 - go(t, T(i), .4) : 1, far = go(t, at('c1', 1)), near = go(t, at('c2') + .1), act = go(t, at('c3')), dimr = act * (1 - go(t, at('c4') - .2)), q = strip({ y, h: H, keep: k, ca: () => cmix(GRAY, C.ink, act * .75 * (1 - go(t, at('c4') - .1))), cr: i => cmix(C.am, C.bg, i < N5 ? 0 : .7 * dimr) }), p = q.P, okk = q.end < LIMIT; youTxt(y, H);
    al(1, () => limit(go(t, at('c1') - .1), 270, y + H + 40)); al(okk ? go(t, T(6) + .3) : 0, () => { tick(LIMIT + 70, y + H / 2, 24, C.ok, 10); tx('夠短了', LIMIT + 116, y + H / 2 + 2, 54, { w: 600, c: C.ok }); });
    al(far * (1 - act), () => { brace(p[0].a, p[6].e, y + H + 36, C.am); tx('很早以前的', Math.max(X0 + 260, (p[0].a + p[6].e) / 2), y + H + 84, 46, { a: 'center', w: 600, c: C.am }); }); al(near * (1 - act), () => { brace(p[7].a, p[11].e, y + H + 36, C.ok); tx('最近 5 步，留著', (p[7].a + p[11].e) / 2, y + H + 84, 46, { a: 'center', w: 600, c: C.ok }); });
    al(act * (1 - go(t, at('c4') - .2)), () => { p.forEach((v, i) => al(go(t, at('c3') + i * .1, .2), () => ln([[v.a + ACT / 2, y + H + 14], [v.a + ACT / 2, y + H + 40]], C.ink, 6))); tx('說的話和動作，一格都沒少', X0, y + H + 94, 50, { w: 600 }); });
    al(go(t, at('c3', 1) - .1) * (1 - go(t, at('c4') - .2)), () => term(X0, 640, 900, 210, [['● 讀檔案 config.ts'], ['  [結果拿掉了，需要就再呼叫一次]', C.tok]], 1));
    al(go(t, at('c4') - .1), () => { const m = p[4].m; ln([[m, y + H + 12], [m, 590]], C.am, 5); box(X0, 590, 900, 110, 14, C.term); tx('[結果拿掉了，需要就再呼叫一次]', X0 + 40, 646, 40, { f: M, c: C.tok }); });
    al(go(t, at('c4', 1) - .1), () => { arrow(1020, 646, 1180, 646, C.soft, 6); const g = go(t, at('c4', 1) + .5); disk(1200, 580, 440, 150, cmix(C.idle, C.am, g)); tx('config.ts', 1420, 634, 46, { a: 'center', f: M }); al(g, () => tx('又拿到了', 1420, 692, 36, { a: 'center', w: 600, c: C.am })); });
    note(ILL + '。一行字的寫法是本文的例子');
  },
  // 代價一：折扣
  cost(t) {
    const H = 110, y = 240, k = 1 - go(t, at('d2', 1) + .2, .7), hot = go(t, at('d2', 1)), red = cl((t - at('d2', 2)) / 1.3), two = go(t, at('d3') - .2, .5), base = strip({ y: -500, h: 10, keep: i => i === 4 ? k : 1 }).P;
    al(1 - two, () => { const cut = base[4].r, end = strip({ y: -500, h: 10, keep: i => i === 4 ? k : 1 }).end, X1 = mix(cut, end, red), ch = go(t, at('d1', 1) + .1, .9), scan = cl((t - at('d2') - .3) / 2.4), col = (x, c) => x >= cut - 1 && x < X1 && red > 0 ? C.bad : cmix(c, C.ok, ch);
      strip({ y: y + 90, h: 150, keep: i => i === 4 ? k : 1, cy: cmix(C.ink, C.ok, ch), ca: i => col(base[i].a, GRAY), cr: i => i === 4 ? (red > 0 ? C.bad : cmix2(C.am, C.ok, ch * (1 - hot))) : col(base[i].r, C.am) }); youTxt(y + 90, 150);
      al(scan > 0 && scan < 1 ? 1 : 0, () => { const x = mix(X0, end, scan); ln([[x, y + 74], [x, y + 256]], C.ink, 7); tx('和上次一樣', Math.min(x + 20, 1560), y + 44, 40, { w: 600 }); }); al(ch, () => { brace(X0, hot > 0 ? mix(end, cut - 14, hot) : end, y + 276, C.ok); tx('打折', (X0 + mix(end, cut - 14, hot)) / 2, y + 330, 60, { a: 'center', w: 600, c: C.ok }); });
      al(hot, () => { const x = base[4].m; arrow(x, y - 10, x, y + 74, C.am, 7); tx('改了這一格', x, y - 48, 50, { a: 'center', w: 600, c: C.am }); }); al(go(t, at('d2', 2) + .2), () => { brace(cut, end, y + 276, C.bad); tx('照原價重新算', (cut + end) / 2, y + 330, 60, { a: 'center', w: 600, c: C.bad }); }); note(ILL + '。折扣來自 prefix cache：只認開頭，一格不同，後面全部重算', ch); });
    // 左：每一步丟一點；右：累積了再一次丟
    al(two, () => { const s = .41, h = 66, rows = 5, xs = [X0, 1010];
      const draw1 = (x0, x, i, gone, from, a) => al(a, () => { let u = x + (YOU + 8) * s, cut = Infinity; const kp = j => j < gone ? 0 : 1, pos = strip({ x, y: -400, h: 9, s, keep: kp }).P; if (from != null) cut = pos[from].r - 1; strip({ x, y: 240 + i * 100, h, s, r: 4, keep: kp, cy: C.ok, ca: j => pos[j].a > cut ? C.bad : C.ok, cr: j => pos[j].r >= cut ? C.bad : C.ok, hole: () => 1 }); });
      tx('每一步丟一點', xs[0], 180, 48, { w: 600 }); const st = i => at('d3') + .3 + i * .4; for (let i = 0; i < rows; i++) draw1(0, xs[0], i, i + 1, i, go(t, st(i), .3)); al(go(t, st(4) + .2), () => tx('重新算 5 次', xs[0], 790, 64, { w: 600, c: C.bad }));
      const b = go(t, at('d3', 1) - .1), sr = i => at('d3', 1) + i * .38; al(b, () => { ln([[950, 150], [950, 830]], C.rule, 4); tx('累積到一個量，再一次丟完', xs[1], 180, 48, { w: 600 }); }); for (let i = 0; i < rows; i++) draw1(0, xs[1], i, i === 4 ? 5 : 0, i === 4 ? 0 : null, go(t, sr(i), .3)); al(go(t, at('d3', 2) - .1), () => tx('重新算 1 次', xs[1], 790, 64, { w: 600, c: C.ok }));
      note('示意：一列是一步，由上往下。青色打折，深紅照原價。沒有畫每一步新加的內容'); });
  },
  // 代價二：後面要用
  need(t) {
    const y = 330, H = 150, g = go(t, at('d4', 1) - .1, .6), want = go(t, at('d4', 1) + .9), save = go(t, at('d5') - .2, .5), pin = go(t, at('d5') + .2), file = go(t, at('d5', 1) - .1), k = i => i < N5 && i !== 4 ? 0 : i === 4 ? mix(1 - g, 1, save) : 1, q = strip({ y, h: H, keep: k, cr: i => i === 4 ? cmix(C.am, C.ok, pin) : C.am }), p = q.P; youTxt(y, H);
    const m = p[4].m, z = p[11];
    al(1 - save, () => { tx('資料庫的 port', m, y - 44, 42, { a: 'center', w: 600, c: g > .5 ? C.bad : C.ink }); if (g < .5) ln([[m, y - 18], [m, y - 4]], C.ink, 5); });
    al(want * (1 - save), () => { X.beginPath(); X.moveTo(z.m, y + H + 14); X.quadraticCurveTo((m + z.m) / 2, y + H + 230, m + 14, y + H + 26); X.strokeStyle = C.bad; X.lineWidth = 6; X.setLineDash([4, 14]); X.stroke(); X.setLineDash([]); arrow(m + 34, y + H + 44, m + 8, y + H + 18, C.bad, 6); tx('後面要用，已經丟了', (m + z.m) / 2, y + H + 190, 56, { a: 'center', w: 600, c: C.bad }); });
    al(pin, () => { box(m - 120, y - 96, 240, 74, 12, C.okp, C.ok, 4); tx('不要丟', m, y - 58, 44, { a: 'center', w: 600, c: C.ok }); ln([[m, y - 22], [m, y - 4]], C.ok, 5); });
    al(file, () => { arrow(m, y + H + 12, m, 590, C.ok, 6); disk(m - 260, 600, 520, 150, C.ok); tx('notes.md', m, 652, 40, { a: 'center', f: M, c: C.soft }); tx('資料庫的 port：5433', m, 708, 42, { a: 'center', w: 600 }); });
    note(ILL + '。port 和 notes.md 是假設的例子');
  },
  // 完整的紀錄另外留著
  log(t) {
    const n = 12, y2 = 190, H = 130, y1 = 620, now = go(t, at('g1', 1) - .1), then = go(t, at('g1', 2) - .1), full = go(t, at('g2') - .1, .7), add = cl((t - at('g2', 1) + .1) / 1.2), k = i => i < N5 ? 0 : 1;
    al(1 - full, () => { [['當時看到的', 'const RETRY_MS = 500;', C.ok, 104, then], ['現在的樣子', 'const RETRY_MS = 800;', C.bad, 1036, now]].forEach(([s, c, col, xx, a], i) => al(i ? Math.max(a, go(t, at('g1') + .1) * .35) : a, () => { box(xx, 330, 780, 230, 18, C.sheet, col, 5); tx(s, xx + 40, 390, 46, { w: 600, c: col }); tx('retry.ts', xx + 740, 392, 34, { a: 'right', f: M, c: C.soft }); tx(c, xx + 40, 486, 46, { f: M }); })); al(go(t, at('g1') + .1), () => { tx('再讀一次 retry.ts', 1426, 200, 50, { a: 'center', w: 600 }); arrow(1426, 240, 1426, 314, C.soft, 6); }); al(then, () => tx('≠', 960, 446, 90, { a: 'center', w: 600, c: C.bad })); });
    al(full, () => { X.save(); X.translate(0, 190 * (1 - go(t, at('g3') - .3, .7))); box(80, y2 - 30, 1760, H + 60, 18, C.sheet, C.ink, 5); tx('硬碟上：完整的紀錄', X0, y2 - 66, 46, { w: 600 }); const m = 10 + 2 * add; const q = strip({ y: y2, h: H, n: m }).P; youTxt(y2, H); al(go(t, at('g2', 1)), () => tx('只往後加，不刪', 1816, y2 - 66, 46, { a: 'right', w: 600, c: C.ok })); X.restore();
      const v = go(t, at('g3') + .1, .7); al(v, () => { const p = strip({ y: y1, h: H, keep: k }).P; youTxt(y1, H); tx('這一步給 model 看的', X0, y1 + H + 48, 46, { w: 600 }); });
      al(v, () => { const p = strip({ y: -400, h: 9, keep: k }).P; for (let i = 0; i < N5; i++) al(go(t, at('g3', 1) + i * .16, .3), () => ln([[p[i].m, y1 - 8], [q[i].m, y2 + H + 40]], C.am, 4, [4, 12])); al(go(t, at('g3', 1) + 1), () => tx('丟掉的，原文都還在上面', 1816, y1 + H + 48, 48, { a: 'right', w: 600, c: C.am })); }); });
    note(full > .5 ? ILL : '假設的例子：這個檔案中途改過');
  },
  // 還是太長，才輪到摘要
  sum(t) {
    const R = [...RES, 100, 84, 120, 90, 70, 110, 80, 124, 96, 130, 88, 112], y = 330, H = 150, n = 12 + 12 * cl((t - at('e1') + .2) / 2.2), ks = i => ez(i - (n - 5) + 1), sq = go(t, at('e2') + .2, 1.1), pick = go(t, at('e2', 1) - .1), ask = go(t, at('e3') - .2), s = .92;
    const e = strip({ y: -500, h: 9, s, n, res: R, keep: ks }).end; al(1 - ask, () => {
      al(1 - sq, () => { X.save(); const w = mix(1, 420 / (e - X0), sq); X.translate(X0, 0); X.scale(w, 1); X.translate(-X0, 0); strip({ y, h: H, s, n, res: R, keep: ks }); X.restore(); if (sq < .05) youTxt(y, H, s); }); al(1 - sq, () => limit(1, 270, y + H + 40)); al(go(t, at('e1', 1) - .2) * (1 - sq), () => tx('還是太長', Math.max(LIMIT + 200, e), y + H + 80, 60, { a: 'right', w: 600, c: C.bad }));
      al(sq, () => { box(X0, y, mix(e - X0, 420, sq), H, 10, BLUEP, BLUE, 5); al(cl(sq * 3 - 2), () => tx('摘要', X0 + 210, y + H / 2 + 1, 60, { a: 'center', w: 600, c: BLUE })); });
      al(pick, () => { box(780, y - 20, 340, 190, 20, C.sheet, C.ink, 5); tx('model', 950, y + 48, 56, { a: 'center', w: 600 }); tx('決定要留什麼', 950, y + 116, 38, { a: 'center', c: C.soft, w: 500 }); arrow(766, y + H / 2, 540, y + H / 2, C.soft, 6); }); al(pick, () => SUMROWS.forEach((r, i) => al(go(t, at('e2', 1) + .5 + i * .35), () => { tick(X0 + 22, 600 + i * 70, 14, BLUE, 6); tx(r, X0 + 60, 601 + i * 70, 44, { w: 500 }); }))); });
    // 上下兩種先擺出來
    al(ask, () => this.pair(t, go(t, at('e3') + .1), go(t, at('e3', 1))));
    note(ask > .5 ? ILL : ILL + '。Claude Code：window 是 1M 時，約 400K 就自動寫摘要（2026-12）');
  },
  pair(t, a, b, o = {}) {
    const y = 210, H = 130, Y = 560, out = {}; al(a, () => { tx('換成一行字', X0, y - 48, 48, { w: 600, c: C.am }); out.p = strip({ y, h: H, s: .92, keep: i => i < N5 ? 0 : 1, cr: o.cr ?? (() => C.am), ca: o.ca ?? (() => GRAY), cy: o.cy ?? C.ink }).P; al(o.yt ?? 1, () => youTxt(y, H, .92)); });
    al(b, () => { tx('換成一段摘要', X0, Y - 48, 48, { w: 600, c: BLUE }); box(X0, Y, 1100, 210, 14, BLUEP, BLUE, 5); SUMROWS.forEach((r, i) => tx(r, X0 + 44, Y + 46 + i * 60, 42, { w: 500 })); }); return out.p;
  },
  gap(t) {
    const up = go(t, at('e4')), dn = go(t, at('e5') - .1), dim = dn * (1 - go(t, at('e6') - .1)), p = this.pair(t, 1, 1, {}), y = 210, H = 130, Y = 560;
    p.slice(0, N5).forEach((v, i) => al(go(t, at('e4') + .3 + i * .16, .3) , () => ln([[v.m, y + H + 8], [v.m, y + H + 34]], C.am, 6))); al(go(t, at('e4', 1) - .1), () => { tx('這 7 格少了東西，看得到', X0 + 120, y + H + 72, 46, { w: 600, c: C.am }); });
    al(go(t, at('e5')) * (1 - go(t, at('e6') + .1)), () => { tick(1290, Y + 60, 20, BLUE, 8); tx('讀起來很完整', 1336, Y + 62, 48, { w: 600, c: BLUE }); }); al(go(t, at('e5', 1) - .1) * (1 - go(t, at('e6') + .1)), () => { tx('漏了什麼？', 1270, Y + 150, 56, { w: 600, c: C.bad }); });
    // 硬碟上的那一句
    al(go(t, at('e6') + .1), () => { disk(1290, Y - 90, 526, 180, C.ink); tx('硬碟上的紀錄', 1553, Y - 46, 38, { a: 'center', c: C.soft, w: 500 }); box(1330, Y - 14, 446, 78, 10, C.ink); tx('API 的格式不要改', 1553, Y + 26, 44, { a: 'center', c: '#fff', w: 600 }); });
    al(go(t, at('e6', 1) - .1), () => { ln([[1212, Y + 130], [1553, Y + 130], [1553, Y + 104]], C.bad, 6, [4, 14]); }); al(go(t, at('e6', 2) - .1), () => { cross(1390, Y + 130, 22, C.bad, 9); tx('model 不會去找', 1553, Y + 196, 52, { a: 'center', w: 600, c: C.bad }); });
    note(ILL);
  },
  // 實驗：三種做法
  both(t) {
    const R = [['對話全部留著', 71, 34, 9, at('f2', 1)], ['只留最近 5 組', 79, 6, 18, at('f3')], ['再加一段摘要', 91.6, 4, 3, at('f5')]], bx = 500, bw = 5.2, q = go(t, at('f1') + .1) * (1 - go(t, at('f2') - .1)), s8 = at('f3', 1), s2 = at('f4'), fin = go(t, at('f6') - .1);
    al(q, () => { strip({ y: 400, h: 150, keep: i => i < N5 ? 0 : 1 }); youTxt(400, 150); al(go(t, at('f1') + .7), () => { box(1430, 400, 340, 150, 10, null, BLUE, 5); tx('摘要？', 1600, 476, 60, { a: 'center', w: 600, c: BLUE }); }); });
    const on = go(t, at('f2') + .1); al(on, () => { al(go(t, at('f2', 1) - .3), () => tx('做完的比例', bx, 150, 38, { c: C.soft })); R.forEach(([s, v, a, b, w], i) => { const y = 200 + i * 210, k = go(t, w - .1), g = ez((t - w + .1) / 1.1), c = i === 2 ? C.ok : i ? C.am : GRAY; al(i ? .35 + .65 * k : 1, () => tx(s, X0, y + 60, 46, { w: 600 })); box(bx, y, 100 * bw, 120, 10, C.dim ?? '#EEF1F4'); al(k, () => { box(bx, y, Math.max(8, v * bw * g), 120, 10, c); const str = (i === 2 ? (v * g).toFixed(1) : Math.round(v * g)) + '%'; tx(str, bx + 100 * bw + 24, y + 62, 84, { a: 'left', w: 600, c: i === 2 ? C.ok : C.ink }); }); }); });
    // 兩種錯：長條照 run 數的比例，畫面不寫次數
    const col = (x, title, j, w0, unit) => al(go(t, w0 - .2), () => { tx(title, x, 150, 36, { c: C.soft }); R.forEach((r, i) => { const y = 200 + i * 210, st = i === 2 ? at('f5', 1) - .6 : w0 + i * .7, g = go(t, st, .6), v = r[j]; al(g, () => box(x, y + 28, Math.max(6, v * unit * g), 64, 8, C.bad)); }); });
    col(1330, '看著舊資料做錯', 2, s8, 6.6); col(1634, '沒填完就停', 3, s2, 6.6);
    al(go(t, s8 + 1.3), () => tx('少八成', 1386, 471, 46, { w: 600, c: C.ok })); al(go(t, s2 + 1.3) , () => tx('多一倍', 1634, 402, 46, { w: 600, c: C.bad }));
    al(fin, () => box(80, 384, 1222, 392, 18, null, C.ink, 5)); al(go(t, at('f6', 1) - .1), () => tx('先丟舊的', X0, 522, 40, { w: 600, c: C.am })); al(go(t, at('f6', 1) + .7), () => tx('最後才寫', X0, 732, 40, { w: 600, c: C.ok }));
    al(on, () => note('Less Context, Better Agents（2026）：GPT-5，50 題各跑 5 次。一組＝一個動作加結果，舊的整組丟掉；深紅長條照次數比例'));
  },
  head(n, s, a) { al(a, () => { dot(136, 146, 34, C.ink); tx(n, 136, 148, 40, { c: '#fff', w: 600, a: 'center' }); tx(s, 190, 148, 54, { w: 600 }); }); },
  tip1(t) {
    this.head(1, '不能忘的規則，寫進檔案', go(t, at('i1', 1) - .1)); const y = 330, H = 150, only = go(t, at('i1', 1) + .2), f = go(t, at('i2') - .1), sq = go(t, at('i2', 1) - .1, .9), back = go(t, at('i2', 1) + 1.3, .9), wF = 300;
    al(only * (1 - f), () => { box(X0, 300, 900, 130, 24, C.sheet, C.bad, 5); tx('API 的格式不要改', X0 + 50, 366, 56, { w: 600 }); tx('只在對話裡說', X0, 490, 46, { c: C.bad, w: 600 }); });
    al(f, () => { const fx = X0, fy = 610; disk(fx, fy, 860, 200, C.ok); tx('CLAUDE.md', fx + 40, fy + 54, 46, { f: M, c: C.ok }); tx('- API 的格式不要改', fx + 40, fy + 134, 48, { f: M });
      const x1 = X0 + wF + 14; box(X0, y, wF, H, 10, cmix(C.okp, C.okp, 0), C.ok, 5); tx('CLAUDE.md', X0 + wF / 2, y + H / 2 + 1, 42, { a: 'center', f: M, c: C.ok });
      al(1 - sq, () => { X.save(); const k = mix(1, 330 / 1180, sq); X.translate(x1, 0); X.scale(k, 1); X.translate(-x1, 0); strip({ x: x1, y, h: H, s: .82, you: 0 }); X.restore(); }); al(sq, () => { box(x1, y, mix(1180, 330, sq), H, 10, BLUEP, BLUE, 5); al(cl(sq * 3 - 2), () => tx('摘要', x1 + 165, y + H / 2 + 1, 56, { a: 'center', w: 600, c: BLUE })); });
      al(back, () => { arrow(X0 + wF / 2, fy - 8, X0 + wF / 2, y + H + 14, C.ok, 8); tx('重新讀一次，還在', X0 + wF / 2 + 40, 548, 48, { w: 600, c: C.ok }); }); });
    al(f, () => note('Claude Code 的做法（2026-12）。別的工具要查它會重新讀哪些檔案'));
  },
  tip2(t) {
    this.head(2, '不要等它自動寫摘要', go(t, at('i3') - .1)); const y = 400, x0 = 200, x1 = 1720, seg = [0, .36, .72, 1], auto = .55, r = cl((t - at('i3') - .3) / 2.2), hit = go(t, at('i3', 1)), own = go(t, at('i4') - .1), wr = go(t, at('i4', 1) - .1), P = v => mix(x0, x1, v), end = own > 0 ? mix(auto, .36, own) : Math.min(r, auto);
    ['改重試', '加測試', '處理逾時'].forEach((s, i) => { const a = P(seg[i]) + 6, b = P(seg[i + 1]) - 6; al(go(t, at('i3') + .1), () => { box(a, y, b - a, 110, 10, C.sheet, C.rule, 4); const w = Math.max(0, Math.min(b, P(end)) - a); if (w > 0) { X.save(); X.beginPath(); X.rect(a, y, w, 110); X.clip(); box(a, y, b - a, 110, 10, cmix(C.am, C.am, 0)); X.restore(); } tx(s, (a + b) / 2, y + 56, 46, { a: 'center', w: 600 }); }); });
    al(hit * (1 - own), () => { const x = P(auto); ln([[x, y - 70], [x, y + 150]], C.bad, 7); tx('自動寫摘要', x, y - 104, 48, { a: 'center', w: 600, c: C.bad }); tx('「加測試」才做到一半', x, y + 200, 46, { a: 'center', c: C.bad, w: 500 }); });
    al(own, () => { const x = P(.36); ln([[x, y - 70], [x, y + 150]], C.ok, 7); tx('做完一個段落', x, y - 104, 48, { a: 'center', w: 600, c: C.ok }); box(X0, 620, 1000, 130, 16, C.term); tx('/compact', X0 + 44, 686, 50, { f: M, c: C.tok }); al(wr, () => tx('保留：登入重試的修法', X0 + 330, 686, 46, { c: C.tfg })); });
    al(go(t, at('i4', 1) + 1), () => { tx('換成不相干的工作：', 1180, 660, 38, { c: C.soft }); tx('/clear 整個清空', 1180, 714, 42, { w: 600 }); });
    note('Claude Code 的指令（2026-12）。三個段落是假設的例子');
  },
  tip3(t) {
    this.head(3, '自己寫 agent，照這個順序丟', go(t, at('i5') + .2)); const st = [at('i5', 1), at('i5', 1) + 1.1, at('i5', 1) + 2.2], y = 280, W = 500;
    [['1', '重複的', C.am], ['2', '很早以前的', C.am], ['3', '最後才寫摘要', BLUE]].forEach(([n, s, c], i) => al(go(t, st[i] - .1), () => { const x = X0 + i * 606; box(x, y, W, 230, 22, C.sheet, c, 5); tx(s, x + W / 2, y + 170, 48, { a: 'center', w: 600 }); if (i === 0) { box(x + 120, y + 42, HOLE, 76, 5, C.amp, C.am, 4); box(x + 260, y + 42, 120, 76, 8, C.am); } if (i === 1) [0, 1, 2, 3, 4, 5].forEach(j => j < 3 ? box(x + 80 + j * 40, y + 42, HOLE, 76, 5, C.amp, C.am, 4) : box(x + 210 + (j - 3) * 76, y + 42, 64, 76, 8, C.am)); if (i === 2) box(x + 130, y + 42, 240, 76, 8, BLUEP, BLUE, 4); if (i < 2) al(go(t, st[i + 1] - .2), () => arrow(x + W + 18, y + 115, x + W + 88, y + 115, C.soft, 6)); }));
    al(go(t, at('i6') - .1), () => { box(80, 620, 1760, 200, 18, C.sheet, C.ink, 5); tx('硬碟上：完整的紀錄', X0 + 6, 662, 40, { w: 600 }); strip({ y: 700, h: 96, n: cl((t - at('i6')) / 1.4) * 12 }); youTxt(700, 96); });
    al(go(t, at('i5', 1)), () => note('刪的時候累積到一個量再一次刪；要用到的結果先標成不要丟'));
  },
  end(t) {
    const p = this.pair(t, go(t, at('z1') - .1), go(t, at('z2') - .2), {}), y = 210, H = 130, Y = 560; p?.slice(0, N5).forEach((v, i) => al(go(t, at('z1', 1) + i * .14, .3), () => ln([[v.m, y + H + 8], [v.m, y + H + 34]], C.am, 6))); al(go(t, at('z1', 1) + .4), () => tx('少了什麼，看得到', X0 + 120, y + H + 72, 46, { w: 600, c: C.am }));
    al(go(t, at('z2', 1) - .1), () => { tx('漏了什麼？', 1270, Y + 70, 60, { w: 600, c: C.bad }); tx('摘要裡沒有寫', 1270, Y + 146, 44, { c: C.bad, w: 500 }); }); note(ILL);
  },
  card(t) { const a = L.z3.start; al(go(t, a + .1), () => { tx('想一想', 960, 200, 40, { a: 'center', c: C.soft }); tx('Agent 試錯了一次，', 960, 300, 68, { a: 'center', w: 600 }); tx('這筆失敗的紀錄要刪掉嗎？', 960, 396, 68, { a: 'center', w: 600 }); }); al(go(t, a + .9), () => { box(410, 530, 1100, 250, 20, C.sheet, C.rule, 3); tx(CARD[0], 960, 590, 34, { a: 'center', c: C.soft }); tx(CARD[1], 960, 662, 54, { a: 'center', w: 600 }); tx(CARD[2], 960, 734, 32, { a: 'center', f: typeof WEB === 'undefined' ? M : F, c: C.soft }); }); },
};
const NAMES = { hook: '', title: '', look: '1　對話裡裝了什麼', dup: '2　先丟重複的', old: '3　再丟很早以前的', cost: '4　丟掉的代價', need: '4　丟掉的代價', log: '5　完整的紀錄另外留著', sum: '6　最後才寫摘要', gap: '6　最後才寫摘要', both: '7　兩種都要', tip1: '8　明天可以做的三件事', tip2: '8　明天可以做的三件事', tip3: '8　明天可以做的三件事', end: '', card: '' };

init({"total":279.75555555555553,"lines":[{"id":"h1","scene":"hook","start":0.6,"end":4.9301587301587295,"parts":[{"cap":"你一開始就跟 agent 說：","at":0.6},{"cap":"「API 的格式不要改。」","at":3.014512471655329}]},{"id":"h2","scene":"hook","start":5.4301587301587295,"end":12.244671201814057,"parts":[{"cap":"做到一半，對話太長了。","at":5.4301587301587295},{"cap":"它把前面的內容換成一段摘要，","at":7.9544217687074825},{"cap":"繼續往下做。","at":11.037414965986393}]},{"id":"h3","scene":"hook","start":12.744671201814057,"end":15.81768707482993,"parts":[{"cap":"過了兩步，","at":12.744671201814057},{"cap":"它改了 API 的格式。","at":13.842176870748297}]},{"id":"h4","scene":"hook","start":16.51768707482993,"end":21.1172335600907,"parts":[{"cap":"你回頭看那段摘要，","at":16.51768707482993},{"cap":"你說的那一句，沒有寫進去。","at":18.533106575963718}]},{"id":"h5","scene":"hook","start":21.8172335600907,"end":26.396825396825392,"parts":[{"cap":"對話太長，總要丟掉一些東西。","at":21.8172335600907},{"cap":"該先丟哪一種？","at":25.089795918367344}]},{"id":"t1","scene":"title","start":27.296825396825394,"end":29.696825396825393,"parts":[]},{"id":"a1","scene":"look","start":29.696825396825393,"end":34.096825396825395,"parts":[{"cap":"先看對話裡裝了什麼。","at":29.696825396825393},{"cap":"最前面，是你說的話。","at":31.92176870748299}]},{"id":"a2","scene":"look","start":34.44682539682539,"end":37.89897959183673,"parts":[{"cap":"灰色的，","at":34.44682539682539},{"cap":"是它每一步說的話和動作。","at":35.41462585034013}]},{"id":"a3","scene":"look","start":38.24897959183673,"end":45.18321995464852,"parts":[{"cap":"黃色的，是動作拿回來的結果，","at":38.24897959183673},{"cap":"像是一整個檔案，","at":41.391836734693875},{"cap":"或是一整份測試紀錄。","at":43.227664399092966}]},{"id":"a4","scene":"look","start":45.68321995464852,"end":50.51224489795918,"parts":[{"cap":"Model 沒有記憶，","at":45.68321995464852},{"cap":"所以每一步，整條都要再送一次。","at":47.319501133786844}]},{"id":"a5","scene":"look","start":50.91224489795918,"end":53.81564625850339,"parts":[{"cap":"越長就越貴，","at":50.91224489795918},{"cap":"它也越容易漏看。","at":52.32902494331065}]},{"id":"b1","scene":"dup","start":54.7156462585034,"end":60.731972789115645,"parts":[{"cap":"你看第 3 步，它讀了一個檔案。","at":54.7156462585034},{"cap":"到了第 9 步，同一個檔案又讀一次。","at":57.639002267573694}]},{"id":"b2","scene":"dup","start":61.08197278911564,"end":66.03072562358275,"parts":[{"cap":"現在對話裡有兩份，","at":61.08197278911564},{"cap":"第 3 步的那份，可能已經過時。","at":63.21712018140589}]},{"id":"b3","scene":"dup","start":66.53072562358275,"end":72.88628117913831,"parts":[{"cap":"所以第一種要丟的，是重複的。","at":66.53072562358275},{"cap":"留下最新的，舊的那份換成一行字。","at":69.60374149659863}]},{"id":"b4","scene":"dup","start":73.38628117913831,"end":76.33956916099771,"parts":[{"cap":"這行字寫著：","at":73.38628117913831},{"cap":"第 9 步重新讀過了。","at":74.76315192743763}]},{"id":"b5","scene":"dup","start":76.83956916099771,"end":85.27040816326529,"parts":[{"cap":"做這件事的，是包在 model 外面的程式，","at":76.83956916099771},{"cap":"叫 harness。","at":80.6908163265306},{"cap":"它比對檔名就好，不用請 model 幫忙。","at":81.88809523809522}]},{"id":"c1","scene":"old","start":86.17040816326528,"end":90.32097505668932,"parts":[{"cap":"還是太長，就丟第二種：","at":86.17040816326528},{"cap":"很早以前的結果。","at":88.8443310657596}]},{"id":"c2","scene":"old","start":90.67097505668931,"end":95.15079365079362,"parts":[{"cap":"最近 5 步的結果留著，","at":90.67097505668931},{"cap":"更早的，也都換成一行字。","at":92.74625850340134}]},{"id":"c3","scene":"old","start":95.75079365079363,"end":100.44013605442174,"parts":[{"cap":"灰色的動作都沒有丟，","at":95.75079365079363},{"cap":"所以它還知道自己做過什麼。","at":97.9956916099773}]},{"id":"c4","scene":"old","start":100.94013605442174,"end":105.0707482993197,"parts":[{"cap":"真的需要結果，","at":100.94013605442174},{"cap":"就照這行字，再去拿一次。","at":102.46666666666664}]},{"id":"d1","scene":"cost","start":105.9707482993197,"end":110.67006802721085,"parts":[{"cap":"不過，丟東西也有代價。","at":105.9707482993197},{"cap":"第一個，是折扣會不見。","at":108.50498866213148}]},{"id":"d2","scene":"cost","start":111.02006802721085,"end":118.96201814058954,"parts":[{"cap":"送過的內容，開頭沒變的部分可以打折。","at":111.02006802721085},{"cap":"中間改了一格，","at":114.84138321995462},{"cap":"後面全部要照原價重新算。","at":116.37789115646255}]},{"id":"d3","scene":"cost","start":119.46201814058954,"end":126.81530612244894,"parts":[{"cap":"所以不要每一步都丟一點，","at":119.46201814058954},{"cap":"累積到一個量，再一次丟完，","at":122.04614512471652},{"cap":"就只要重新算一次。","at":124.92959183673466}]},{"id":"d4","scene":"need","start":127.61530612244894,"end":132.2148526077097,"parts":[{"cap":"第二個代價，","at":127.61530612244894},{"cap":"是丟掉的結果，後面可能會用到。","at":129.0021541950113}]},{"id":"d5","scene":"need","start":132.6148526077097,"end":137.22437641723351,"parts":[{"cap":"重要的那幾格，先標成不要丟，","at":132.6148526077097},{"cap":"或是抄進檔案。","at":135.90736961451242}]},{"id":"g1","scene":"log","start":138.02437641723353,"end":144.39988662131515,"parts":[{"cap":"還有，再去拿一次，","at":138.02437641723353},{"cap":"拿到的是現在的樣子，","at":140.25929705215415},{"cap":"不是它當時看到的那一份。","at":142.22482993197275}]},{"id":"g2","scene":"log","start":144.89988662131515,"end":150.54705215419497,"parts":[{"cap":"所以完整的紀錄，要另外存在硬碟上，","at":144.89988662131515},{"cap":"只往後加，不刪。","at":148.7710884353741}]},{"id":"g3","scene":"log","start":150.94705215419498,"end":154.98786848072558,"parts":[{"cap":"前面丟掉的，","at":150.94705215419498},{"cap":"都只是這一步給 model 看的內容。","at":152.37380952380948}]},{"id":"e1","scene":"sum","start":155.8878684807256,"end":160.99625850340132,"parts":[{"cap":"重複的丟了，舊的也丟了，","at":155.8878684807256},{"cap":"還是太長，才輪到寫摘要。","at":158.38219954648523}]},{"id":"e2","scene":"sum","start":161.39625850340133,"end":166.40487528344667,"parts":[{"cap":"整段對話，換成一段話。","at":161.39625850340133},{"cap":"要留什麼，由 model 決定。","at":164.12006802721086}]},{"id":"e3","scene":"sum","start":167.00487528344667,"end":170.75634920634917,"parts":[{"cap":"為什麼它排在最後？","at":167.00487528344667},{"cap":"把兩種放在一起看。","at":168.92052154195008}]},{"id":"e4","scene":"gap","start":171.25634920634917,"end":177.33253968253965,"parts":[{"cap":"上面這種，丟掉的地方都有一行字，","at":171.25634920634917},{"cap":"model 會知道這裡少了東西。","at":174.8880952380952}]},{"id":"e5","scene":"gap","start":177.83253968253965,"end":182.65158730158726,"parts":[{"cap":"下面的摘要，讀起來很完整。","at":177.83253968253965},{"cap":"漏了什麼，它不會寫。","at":180.77585034013603}]},{"id":"e6","scene":"gap","start":183.15158730158726,"end":189.66678004535143,"parts":[{"cap":"你說的那一句，還在硬碟上。","at":183.15158730158726},{"cap":"可是 model 不知道少了一句，","at":186.03503401360538},{"cap":"就不會去找。","at":188.60918367346935}]},{"id":"f1","scene":"both","start":190.56678004535144,"end":193.6597505668934,"parts":[{"cap":"那麼，可以只丟舊的，不寫摘要嗎？","at":190.56678004535144}]},{"id":"f2","scene":"both","start":194.0597505668934,"end":200.7345804988662,"parts":[{"cap":"有人請同一個 model 填報帳單。","at":194.0597505668934},{"cap":"對話全部留著，做完的有 71%。","at":197.0329931972789}]},{"id":"f3","scene":"both","start":201.1345804988662,"end":207.74954648526077,"parts":[{"cap":"只留最近 5 組，升到 79%。","at":201.1345804988662},{"cap":"看著舊資料做錯的，少了八成。","at":204.80623582766438}]},{"id":"f4","scene":"both","start":208.14954648526077,"end":214.64478458049888,"parts":[{"cap":"可是還沒填完就停下來的，多了一倍，","at":208.14954648526077},{"cap":"因為它看不到還剩多少沒填。","at":211.92097505668934}]},{"id":"f5","scene":"both","start":215.14478458049888,"end":220.65226757369615,"parts":[{"cap":"再加一段摘要，把進度補回來，","at":215.14478458049888},{"cap":"就升到 91.6%。","at":218.27766439909297}]},{"id":"f6","scene":"both","start":221.05226757369616,"end":224.61417233560093,"parts":[{"cap":"所以兩種都要，","at":221.05226757369616},{"cap":"只是摘要放在最後。","at":222.73843537414967}]},{"id":"i1","scene":"tip1","start":225.5141723356009,"end":231.53049886621315,"parts":[{"cap":"明天可以做三件事。","at":225.5141723356009},{"cap":"第一，不能忘的規則，不要只在對話裡說。","at":227.59943310657596}]},{"id":"i2","scene":"tip1","start":231.93049886621316,"end":239.10419501133788,"parts":[{"cap":"寫進 CLAUDE.md 這種檔案，","at":231.93049886621316},{"cap":"寫完摘要之後，檔案會從硬碟重新讀一次。","at":234.8438775510204}]},{"id":"i3","scene":"tip2","start":239.90419501133786,"end":245.72097505668933,"parts":[{"cap":"第二，不要等它自動寫摘要，","at":239.90419501133786},{"cap":"那時候通常事情才做到一半。","at":242.9373015873016}]},{"id":"i4","scene":"tip2","start":246.12097505668933,"end":251.92777777777778,"parts":[{"cap":"做完一個段落，就自己先下 /compact，","at":246.12097505668933},{"cap":"後面寫上要它留什麼。","at":249.87244897959184}]},{"id":"i5","scene":"tip3","start":252.72777777777776,"end":259.7019274376417,"parts":[{"cap":"第三，如果你自己寫 agent，","at":252.72777777777776},{"cap":"先丟重複的，再丟舊的，最後才寫摘要。","at":255.63117913832198}]},{"id":"i6","scene":"tip3","start":260.10192743764173,"end":262.77585034013606,"parts":[{"cap":"完整的紀錄，一定要另外留著。","at":260.10192743764173}]},{"id":"z1","scene":"end","start":263.67585034013604,"end":268.36519274376417,"parts":[{"cap":"先丟重複的和舊的，","at":263.67585034013604},{"cap":"丟掉的地方，都留著一行字。","at":265.72120181405893}]},{"id":"z2","scene":"end","start":268.71519274376413,"end":272.9555555555555,"parts":[{"cap":"摘要留到最後，","at":268.71519274376413},{"cap":"因為它漏了什麼，不會告訴你。","at":270.35147392290247}]},{"id":"z3","scene":"card","start":273.75555555555553,"end":279.75555555555553,"parts":[]}]});
return { ctx: X, draw, web: WEB, total: TL.total, chars: "constX0=14,YOU3ACT26HLE8RS[57]N-;G'#9BPDFIMypefWudi?答案和完整課文xagm第章h.b/r:往下讀　的五種失敗哪一內容要刪，留(){k>l}*+<zw你說示意：長度沒有照比例上限修登入後重試做改了加個測步處理逾時qv格式不摘寫進去先丟？複很早以前全部換成j&假設子。對話太順序反會忘記該每動作●檔拿回來結果份紀錄`$得越貴漏看可能已經過次最新又同兩＝用問夠短近著都少掉需就再呼叫到行字法是本樣打折這原價算扣自只認開頭面!點累積量列由青色深紅畫資料庫當_現在≠硬碟給還中途決定什麼約K（）段東西起找組%舊錯填停八多倍才題各跑；條數規則裡別工具查它些等「」半落保相干清空指令三己候標想筆嗎裝代另外明天件事\"始跟把繼續那句總灰黃像或憶所送也易包程名好請幫忙二更知道真見變分間幾抄存輪為排放地方人報帳單升因剩補之從通常情如告訴", lint: f => { LOG = []; f(); const r = LOG; LOG = null; return r; } };
};
