// 由 build.mjs 產生，不要手改
(window.CV ??= {}).longpaste = () => {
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

// 〈別人貼了長文件，你的字為什麼停一下〉的畫面。時間點用 at(句子id, 第幾段字幕)，換旁白不必改。
// 顏色：青＝每個人的下一個字（decode），琥珀＝讀文件（prefill），深紅＝停住、等太久。
// 數字（課文第 17 堂第 4 章）：一步的時間 ≈ (2 × 700 億 × 字數 ＋ 2 × 字數² × 8,192 × 80) ÷ (4 × 200 兆)。2,048 個字 → 365 毫秒，切成 512 個 → 約 90 毫秒，65,536 個字 → 18.5 秒。
const GR = '#8E9BA8', WHO = ['你', '甲', '乙', '丙'], TXT = ['報帳要附上發票正本，國外', '先把舊的設定檔備份起來再', '下週三的會議改到下午兩點', '這個函式少檢查一個空值的'].map(s => [...s]);
const ANS = [...'報帳要附上發票正本，國外的收據請先翻成中文，再交給會計。'];
const EST = '本文的估算，不是量測：Llama 3.1 70B、4 張 GPU，每張每秒 200 兆次運算';
const num = v => Math.round(v).toLocaleString('en-US');
const CARD = typeof WEB === 'undefined' ? ['答案和完整課文', 'Batching, Scheduling & KV Memory 第 4 章', 'chihmingyang.github.io/modern-ai-systems'] : ['答案往下讀', '4.3　Chunked prefill', 'token budget 調小、調大，各是誰在等'];
const D = {
  note(s) { tx(s, 104, 886, 26, { c: C.soft }); },
  av(x, y, r, s, c) { dot(x, y, r, c); tx(s, x, y + 1, Math.max(26, [...s].length > 1 ? r * .72 : r * .95), { c: '#fff', a: 'center', w: 600 }); },
  who(i, x, y, r = 34) { this.av(x, y, r, WHO[i], i ? GR : C.ink); },
  // 一份文件：sweep 是讀到哪裡（0–1）
  doc(x, y, w, h, sweep = 0, n = 14) { box(x + 14, y + 14, w, h, 10, C.rule); box(x, y, w, h, 10, C.sheet, C.idle, 4); const p = w * .12, g = (h - p * 2) / n; for (let i = 0; i < n; i++) { const L0 = (w - p * 2) * (i % 5 === 4 ? .55 : 1), yy = y + p + g * (i + .5), u = cl(sweep * n - i); box(x + p, yy - g * .2, L0, g * .4, 3, C.idle); if (u > 0) box(x + p, yy - g * .2, L0 * u, g * .4, 3, C.am); } },
  head(n, s, a) { al(a, () => { dot(136, 146, 34, C.ink); tx(n, 136, 148, 40, { c: '#fff', w: 600, a: 'center' }); tx(s, 190, 148, 54, { w: 600 }); }); },

  // 上：你的回答；下：同一條時間軸。前 14 個字、停 3 秒、後 14 個字
  hook(t) {
    const p = 42, x0 = 200, gw = 440, xa = x0 + 14 * p, xb = xa + gw, s0 = at('h1', 1), s1 = at('h2', 1) + .1, s2 = at('h3', 1), s3 = L.h3.end + .3;
    const n = t < s1 ? cl((t - s0) / (s1 - s0)) * 14 : t < s2 ? 14 : 14 + cl((t - s2) / (s3 - s2)) * 14, wait = cl((t - s1) / (s2 - s1 - .15)), stall = t > s1 && t < s2, lo = go(t, at('h4') + .1), ask = go(t, at('h5', 1) - .1);
    al(go(t, at('h1') + .1), () => { box(104, 150, 1712, 190, 24, C.sheet, C.rule, 3); this.av(178, 245, 40, 'AI', C.ink); });
    const k = Math.floor(n + .001); let w = 0; X.font = `500 54px ${F}`; const s = ANS.slice(0, k).join(''); if (k) w = tx(s, 250, 247, 54, { w: 500 });
    if (n < 28 && t > at('h1')) { const c = stall ? C.bad : C.ink; if (stall || (t * 2 % 1) < .6) box(256 + w, 216, 10, 60, 3, c); }
    al(go(t, s0 - .2), () => { ln([[x0, 496], [1816, 496]], C.rule, 4); tx('時間', 104, 496, 34, { c: C.soft }); });
    for (let i = 0; i < k; i++) box(i < 14 ? x0 + i * p + 4 : xb + (i - 14) * p + 4, 462, p - 12, 68, 6, C.ok);
    if (wait > 0) { box(xa + 2, 462, (gw - 8) * wait, 68, 6, C.badp); al(go(t, s1 + .3), () => tx((wait * 3).toFixed(1) + ' 秒', xa + gw / 2, 410, 60, { a: 'center', w: 600, c: C.bad })); }
    al(go(t, s0), () => tx('一格是一個字', x0, 570, 32, { c: C.soft }));
    al(lo, () => { this.av(150, 690, 46, '同事', C.am); const g = go(t, at('h4', 1) + .3, .9); ln([[x0 + 20, 690], [1816, 690]], C.rule, 4); if (g > 0) { box(xa + 2, 636, (gw - 8) * g, 108, 10, C.am); al(go(t, at('h4', 1) + 1), () => tx('貼上 60 頁的文件', xa + gw / 2, 691, 44, { a: 'center', c: '#fff', w: 600 })); }
      al(go(t, at('h4', 1) + .9), () => { ln([[xa, 538], [xa, 630]], C.bad, 4, [4, 12]); ln([[xb - 4, 538], [xb - 4, 630]], C.bad, 4, [4, 12]); }); });
    al(ask, () => { tx('為什麼停的是你？', 960, 826, 64, { a: 'center', w: 600, c: C.bad }); });
    if (ask < .5) al(go(t, s1), () => this.note('假設的情境，時間不照比例'));
  },
  title(t) { const a = L.t1.start; al(go(t, a + .1, .5), () => { tx('別人貼了長文件，', 960, 400, 116, { w: 600, a: 'center' }); tx('你的字為什麼停一下', 960, 550, 116, { w: 600, a: 'center' }); tx('你沒有多問什麼，也沒有斷線', 960, 710, 46, { c: C.soft, a: 'center' }); }); },

  // 四個人一人一列；一步算完，四列同時多一個字
  share(t) {
    const x0 = 270, p = 98, W = 84, Y = i => 200 + i * 116, a4 = at('a4'), T = [[at('a2', 1) - .1, at('a2', 2)], [at('a2', 2) + .75, at('a2', 2) + 1.2], [at('a2', 2) + 1.3, at('a2', 2) + 1.75], [at('a3') + .1, a4 - .45]]; for (let i = 0; i < 8; i++) T.push([a4 + .1 + i * .42, a4 + .1 + i * .42 + .34]);
    const cur = T.findIndex(([a, z]) => t >= a && t < z), link = go(t, at('a1', 1) - .1) * (1 - go(t, at('a2', 1) - .4)), slow = cur === 3;
    for (let i = 0; i < 4; i++) { al(go(t, at('a1') + (i ? .55 + i * .12 : .1)), () => this.who(i, 150, Y(i) + 42, 40)); al(link, () => ln([[206, Y(i) + 42], [1540, 380]], C.idle, 4)); }
    al(go(t, at('a1', 1) - .2), () => { const on = cur >= 0 ? 1 : 0; box(1560, 200, 256, 432, 24, on ? C.amp : C.sheet, on ? C.am : C.idle, 5); tx('同一個', 1688, 372, 40, { a: 'center', c: C.soft }); tx('model', 1688, 430, 56, { a: 'center', w: 600 }); });
    al(link, () => { const u = t - at('a2') - .1; if (u > 0) for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const v = u / 1.3 - j * .33; if (v > 0 && v < 1) dot(mix(1540, 206, ez(v)), mix(380, Y(i) + 42, ez(v)), 13, C.ok); } });
    T.forEach(([a, z], k) => { const x = x0 + k * p, u = cl((t - a) / (z - a)), d = t - z; if (u <= 0) return;
      box(x, 700, W, 60, 8, C.sheet, C.idle, 3); box(x, 700, W * u, 60, 8, C.ok);
      for (let i = 0; i < 4; i++) { if (d < 0) { X.setLineDash([6, 8]); box(x, Y(i), W, W, 10, null, slow ? C.bad : C.idle, 3); X.setLineDash([]); } else { const e = ez(d / .22); al(e, () => { box(x, Y(i) + 10 * (1 - e), W, W, 10, C.okp); tx(TXT[i][k], x + W / 2, Y(i) + W / 2 + 2, 48, { a: 'center', w: 500 }); }); } } });
    al(go(t, T[0][0]), () => { tx('一步', 150, 731, 42, { a: 'center', w: 600 }); });
    al(go(t, at('a3') + .3) * (1 - go(t, a4 - .5, .3)), () => { const x = x0 + 4 * p + 10; tx('這一步還沒算完', x, 731, 44, { w: 600, c: C.bad }); tx('四個人都還沒有字', x, Y(1) + 42 + 58, 44, { w: 600, c: C.bad }); });
    al(go(t, at('a4', 2) - .1), () => { tx('4 個字', 1688, 731, 76, { a: 'center', w: 600, c: C.ok }); });
    al(go(t, at('a2', 2)), () => this.note('model 實際上一次算一個 token，中文大約是一個字；這支影片先當成一個字'));
  },

  // 2,048 個點是真的 2,048 個：64 欄 × 32 列
  long(t) {
    const gx = 726, gy = 196, p = 16, ap = cl((t - at('b2', 1) + .1) / 1.5), big = 1 - go(t, at('b2', 1) - .4, .4), cutd = go(t, at('b2') + .3, .9), fr = go(t, at('b2', 2) - .1), cnt = mix(4, 2052, go(t, at('b3', 1) - .1, 1.3)), run = cl((t - at('b4') - .2) / (L.b5.end - at('b4') - .3)), done = go(t, L.b5.end - .05), nm = go(t, at('b6') - .1);
    al(big, () => { al(go(t, at('b1') + .1), () => { const e = go(t, at('b1') + .1, .8), x = 330 - 160 * (1 - e); this.av(180, 300, 56, '同事', C.am); const n = Math.round(mix(18, 6, cutd)); this.doc(x, 170, 470, mix(620, 230, cutd), cl((t - at('b1', 2) + .1) / 2.2) * (1 - cutd), n); });
      al(go(t, at('b1', 1) - .1) * (1 - cutd), () => { arrow(880, 480, 1130, 480, C.am, 7); box(1170, 330, 420, 300, 24, C.amp, C.am, 5); tx('model', 1380, 440, 64, { a: 'center', w: 600 }); tx(t > at('b1', 2) - .1 ? '從頭讀一遍' : '先不能回答', 1380, 530, 42, { a: 'center', c: C.am, w: 600 }); }); });
    if (ap > 0) { for (let r = 0; r < 32; r++) { const n = Math.floor(cl(ap * 32 - r) * 64), rd = run * 2048 - r * 64; for (const [a, z, c] of [[0, Math.min(n, Math.max(0, Math.floor(rd))), C.am], [Math.min(n, Math.max(0, Math.floor(rd))), n, run > 0 ? '#F0CF8B' : C.am]]) { if (z <= a) continue; X.beginPath(); for (let c2 = a; c2 < z; c2++) { const x = gx + c2 * p, y = gy + r * p; X.moveTo(x + 5, y); X.arc(x, y, 5, 0, 7); } X.fillStyle = c; X.fill(); } }
      al(1 - nm, () => tx('文件：2,048 個字', gx - 6, 146, 40, { c: C.am, w: 600 })); }
    al(fr, () => { X.setLineDash([2, 12]); box(644, 110, 1120, 606, 20, null, C.ink, 5); X.setLineDash([]); tx('同一步', 1744, 146, 40, { a: 'right', w: 600 }); });
    al(go(t, at('b2', 1) - .2), () => { for (let i = 0; i < 4; i++) dot(680, gy + i * 24, 8, C.ok); al(1 - nm, () => tx('四個人：4 個字', 624, gy + 36, 40, { a: 'right', c: C.ok, w: 600 })); });
    al(go(t, at('b3') - .1), () => { tx('這一步要算', 104, 348, 40, { c: C.soft }); tx(num(cnt), 104, 450, 150, { w: 600 }); tx('個字', 104, 562, 48, { w: 600 }); });
    al(go(t, at('b4') + .1), () => { tx('這一步的時間', 104, 762, 34, { c: C.soft }); box(104, 790, 1660, 62, 8, C.sheet, C.rule, 3); box(104, 790, Math.max(8, 1660 * run), 62, 8, C.am); al(go(t, at('b4', 1) + .3), () => tx('大約 365 毫秒', 1764, 756, 52, { a: 'right', w: 600, c: C.am })); });
    al(go(t, at('b5') - .1), () => { for (let i = 0; i < 4; i++) { this.who(i, 138 + i * 118, 662, 36); if (done < .5) ring(138 + i * 118, 662, 46, C.bad, 6); else { tick(138 + i * 118 + 34, 634, 15, C.ok, 8); } } });
    al(nm, () => { box(1024, 366, 400, 150, 18, C.sheet, C.am, 5); tx('prefill', 1224, 440, 90, { a: 'center', w: 600, c: C.am }); }); al(go(t, at('b6', 1) - .1), () => tx('decode', 624, gy + 36, 84, { a: 'right', w: 600, c: C.ok }));
    if (big > .5) return; al(go(t, at('b4', 1)), () => this.note(EST));
  },

  // 兩種排法。寬度是示意
  order(t) {
    const x0 = 330, p = 46, w = 40, PW = 368, xa = x0 + 4 * p, YA = 260, YB = 640, slide = cl((t - at('c1', 1)) / (L.c1.end + .2 - at('c1', 1))), n = Math.floor(slide * 10 + .001), px = xa + 10 * p * slide, g1 = go(t, at('c1') + .1, .9), g2 = go(t, at('c3') + .1, 2.2), nm = [go(t, at('c5') + 1), go(t, at('c5', 1) + 1)], v = go(t, at('c6') - .1), v2 = go(t, at('c6', 1) - .1);
    const d = (x, y) => box(x, y - 45, w, 90, 6, C.ok), row = (y, s) => { tx(s, 104, y + 1, 46, { w: 600 }); tx('你的字', x0 - 16, y - 84, 34, { a: 'right', w: 600 }); tx('同事的字', x0 - 16, y + 88, 34, { a: 'right', w: 600, c: C.am }); }, ch = (x, y, c) => dot(x, y, 12, c);
    // 上：馬上讀
    al(g1, () => { row(YA, '馬上讀'); for (let i = 0; i < 4; i++) { d(x0 + i * p, YA); ch(x0 + i * p + w, YA - 84, C.ok); } box(xa, YA - 45, w * .7, 90, 6, C.ok); box(xa + w * .7 + 3, YA - 45, PW - w * .7 - 9, 90, 6, C.am); tx('讀文件', xa + PW / 2 + 10, YA + 1, 40, { a: 'center', c: '#fff', w: 600 }); ch(xa + PW - 6, YA - 84, C.ok); ch(xa + PW - 6, YA + 88, C.am);
      for (let i = 0; i < 10; i++) { const x = xa + PW + i * p; d(x, YA); ch(x + w, YA - 84, C.ok); ch(x + w, YA + 88, C.am); }
      ln([[xa + 12, YA - 84], [xa + PW - 26, YA - 84]], C.bad, 7); ln([[xa + 2, YA + 88], [xa + PW - 26, YA + 88]], C.amp, 7); });
    // 下：晚一點讀
    al(go(t, at('c1') + .5), () => { row(YB, '晚一點讀'); for (let i = 0; i < 4 + n; i++) { d(x0 + i * p, YB); ch(x0 + i * p + w, YB - 84, C.ok); } box(px, YB - 45, PW - 6, 90, 6, slide < 1 ? '#F0CF8B' : C.am); tx(slide < 1 ? '先放著' : '讀文件', px + PW / 2, YB + 1, 40, { a: 'center', c: slide < 1 ? C.ink : '#fff', w: 600 });
      if (slide >= 1) { const e = xa + 10 * p + PW - 6; ln([[xa + 2, YB + 88], [mix(xa + 2, e - 20, g2), YB + 88]], C.bad, 7); al(go(t, at('c3') + 2.2), () => ch(e, YB + 88, C.am)); } });
    al(g1, () => { ln([[xa - 3, YA - 116], [xa - 3, YB + 112]], C.soft, 3, [4, 10]); tx('文件送進來', xa - 16, 128, 32, { c: C.soft, a: 'right' }); });
    al(go(t, at('c2') + .1) * (1 - go(t, at('c3') - .1)), () => { tick(1420, YB - 86, 20, C.ok, 9); tx('一直有字', 1462, YB - 84, 46, { c: C.ok, w: 600 }); });
    al(go(t, at('c3', 1) - .2) * (1 - go(t, at('c5') - .2)), () => { box(1450, YB - 120, 366, 230, 16, C.sheet, C.idle, 4); tx('同事的畫面', 1470, YB - 84, 28, { c: C.soft }); if (t * 1.6 % 1 < .6) box(1480, YB - 36, 9, 50, 3, C.ink); });
    al(nm[0], () => { tx('TBT', xa + PW / 2, YA - 122, 58, { a: 'center', w: 600, c: C.bad }); }); al(nm[1], () => tx('TTFT', xa + (10 * p + PW) / 2, YB + 144, 58, { a: 'center', w: 600, c: C.bad }));
    al(go(t, at('c4') - .1) * (1 - nm[1] * .001), () => { const f = .5 + .5 * Math.sin(t * 5), hot = t < at('c5') + 1; if (hot) { al(f, () => { ln([[xa + 12, YA - 84], [xa + PW - 26, YA - 84]], C.bad, 15); ln([[xa + 2, YB + 88], [xa + 10 * p + PW - 26, YB + 88]], C.bad, 15); }); } });
    const vd = (y, a, ok) => al(a, () => [['你', !ok], ['同事', ok]].forEach(([s, g], i) => { const yy = y - 40 + i * 84; tx(s, 1560, yy, 50, { w: 600, a: 'right' }); g ? tick(1610, yy, 22, C.ok, 9) : cross(1610, yy, 19, C.bad, 9); if (!g) tx(i ? 'TTFT' : 'TBT', 1660, yy, 46, { w: 600, c: C.bad }); })); vd(YA, v, true); vd(YB, v2, false);
    al(g1, () => this.note('示意：方塊的寬度是一步的時間，沒有照比例。青色是大家的下一個字，琥珀色是讀文件'));
  },

  // 照比例：1 毫秒 4 px
  chunk(t) {
    const x0 = 310, S = 4, W = 365 * S, E = x0 + W, YA = 270, YB = 610, cut = go(t, at('d2') + .5, .7), fall = go(t, at('d2') - .1, .7), lb = go(t, at('d2', 1)), pa = cl((t - at('d3') - .1) / 3.4), pb = cl((t - at('d4') - .1) / 2.6), eq = go(t, at('d5') + .2), n = 14;
    const bar = (y, x, w, lab, c) => { box(x, y - 48, n, 96, 5, C.ok); box(x + n + 3, y - 48, w - n - 3, 96, 6, C.am); if (lab) tx(lab, x + w / 2 + 8, y + 1, 44, { a: 'center', c: '#fff', w: 600 }); };
    const g = go(t, at('d1') + .1, .9); tx('不切', 104, YA + 1, 46, { w: 600 }); X.save(); X.beginPath(); X.rect(x0 - 4, 0, (W + 8) * g, 1000); X.clip(); bar(YA, x0, W, '2,048 個字'); X.restore();
    al(go(t, at('d1') + .5), () => tx('你的字', x0 - 18, YA - 92, 34, { a: 'right', w: 600 }));
    if (fall > 0) { const y = mix(YA, YB, fall), k = 10 * cut; al(fall, () => { tx('切成四塊', 104, YB + 1, 42, { w: 600 }); tx('你的字', x0 - 18, YB - 92, 34, { a: 'right', w: 600 }); }); for (let i = 0; i < 4; i++) { const x = x0 + i * W / 4, w = W / 4 - k; box(x + (n + 3) * (i ? cut : 1), y - 48, w - (n + 3) * (i ? cut : 1), 96, 6 * cut, C.am); if (i) al(cut, () => box(x, y - 48, n, 96, 5, C.ok)); else box(x, y - 48, n, 96, 5, C.ok); al(lb, () => tx('512', x + w / 2 + 8, y + 1, 46, { a: 'center', c: '#fff', w: 600 })); } }
    const head = (y, u, on) => { if (u > 0 && u < 1) ln([[x0 + W * u, y - 118], [x0 + W * u, y + 62]], C.ink, 7); };
    if (pa > 0) { ln([[x0, YA - 92], [x0 + (W - 22) * pa, YA - 92]], C.bad, 7); if (pa >= 1) dot(E, YA - 92, 15, C.ok); al(go(t, at('d3', 1) + .2), () => { box(x0 + W / 2 - 190, YA - 132, 380, 80, 10, C.bg); tx('365 毫秒', x0 + W / 2, YA - 91, 64, { a: 'center', w: 600, c: C.bad }); }); } head(YA, pa);
    if (pb > 0) { for (let i = 0; i < 4; i++) { const e = (i + 1) / 4; ln([[x0 + W * i / 4 + (i ? 22 : 0), YB - 92], [x0 + W * Math.min(pb, e) - (pb >= e ? 22 : 0), YB - 92]].map(([x, y]) => [Math.max(x, x0 + W * i / 4 + (i ? 22 : 0)), y]), pb > i / 4 ? C.ok : 'rgba(0,0,0,0)', 6); if (pb >= e) dot(x0 + W * e, YB - 92, 15, C.ok); } al(go(t, at('d4', 1) + .1), () => tx('約 90 毫秒', x0 + W / 8, YB - 138, 50, { a: 'center', w: 600, c: C.ok })); } head(YB, pb);
    al(eq, () => { ln([[E + 14, YA - 60], [E + 14, YB + 90]], C.ink, 5, [4, 12]); tx('文件都在這裡讀完', E, YB + 124, 46, { a: 'right', w: 600 }); });
    al(go(t, at('d1') + .8), () => { box(x0, 800, 30, 30, 5, C.ok); tx('四個人的下一個字', x0 + 44, 816, 32, { c: C.soft }); box(x0 + 350, 800, 30, 30, 5, C.am); tx('讀文件', x0 + 394, 816, 32, { c: C.soft }); });
    al(go(t, at('d1') + .6), () => this.note(EST));
  },

  // 一步是一個裝得下固定字數的格子
  budget(t) {
    const x0 = 260, x1 = 1640, Y = 330, H = 190, a = go(t, at('d6') + .1), nm = go(t, at('d6', 1) - .1), cell = 96, fx = x0 + 14 + 4 * cell, mv = go(t, at('d7', 1) + .1, 1.1), nx = cl(t - at('d7', 1) - 1.7), dw = (x1 - x0) / 4;
    al(a, () => { box(x0, Y, x1 - x0, H, 14, C.sheet, C.idle, 4); tx('一步', x0 - 24, Y + H / 2, 48, { a: 'right', w: 600 }); ln([[x1, Y - 40], [x1, Y + H + 40]], C.bad, 9); tx('上限', x1 + 26, Y + H / 2, 48, { w: 600, c: C.bad }); });
    al(nm, () => { arrow(x0 + 240, 216, x0 + 6, 216, C.soft, 5); arrow(x1 - 240, 216, x1 - 6, 216, C.soft, 5); tx('token budget', (x0 + x1) / 2, 216, 100, { a: 'center', w: 600 }); });
    for (let i = 0; i < 4; i++) { const e = go(t, at('d7') + i * .28, .4); al(e, () => { const x = x0 + 14 + i * cell; box(x, Y + 14 - 60 * (1 - e), cell - 8, H - 28, 8, C.ok); tx(WHO[i], x + cell / 2 - 4, Y + H / 2 - 60 * (1 - e), 48, { a: 'center', c: '#fff', w: 600 }); }); }
    al(go(t, at('d6', 1) + .8), () => { tx('文件', x0 - 24, 716, 48, { a: 'right', w: 600, c: C.am }); for (let i = 1; i < 4; i++) { const x = x0 + i * dw; box(x, 660, dw - 8, 110, 8, i === 1 && nx > 0 ? C.am : '#F0CF8B'); }
      const m1 = cl(mv * 2), m2 = cl(mv * 2 - 1), x = mix(x0, fx, m1), y = mix(660, Y + 14, m2), w = mix(dw - 8, x1 - fx - 14, m2), h = mix(110, H - 28, m2); // 先橫移再往上，才不會蓋到「丙」
      if (mv > 0) { X.setLineDash([6, 10]); box(x0, 660, dw - 8, 110, 8, null, C.idle, 3); X.setLineDash([]); } box(x, y, w, h, 8, mv > 0 ? C.am : '#F0CF8B'); al(cl(m2 * 3 - 2), () => tx('剩下的位置，排文件', x + w / 2, y + h / 2, 52, { a: 'center', c: '#fff', w: 600 })); });
    al(nx, () => { tx('下一步再排這一塊', x0 + dw * 1.5, 812, 38, { a: 'center', c: C.am, w: 600 }); });
    al(go(t, at('d7') + .3), () => this.note('示意：格子的寬度沒有照比例，四個人的字實際上只佔很小一段'));
  },

  // 切成 2^lv 步；每多一步，就多一小段「大家的字」，所以越切越長
  steps(lv) { const f = lv - Math.floor(lv), n = 2 ** Math.ceil(lv), o = []; let x = 0; for (let i = 0; i < n; i++) { const s = f && i % 2 ? f : 1; o.push({ x, s, w: 26 * s + 1040 / n }); x += 26 * s + 1040 / n; } return { o, len: x, one: f ? mix(26 + 1040 / 2 ** Math.floor(lv), 26 + 1040 / n, f) : 26 + 1040 / n }; },
  knob(lv, y, a, x0 = 340, x1 = 1500) { al(a, () => { ln([[x0, y], [x1, y]], C.idle, 12); tx('小', x0 - 40, y, 44, { a: 'center', w: 600 }); tx('大', x1 + 44, y, 44, { a: 'center', w: 600 }); const x = mix(x1 - 60, x0 + 60, (lv - 1) / 3); dot(x, y, 34, C.ink); dot(x, y, 12, '#fff'); }); },
  cost(t) {
    const x0 = 340, Y = 262, H = 84, lv = 2 + go(t, at('e2') + .2, 1) + go(t, at('e2', 1) - .2, 1.2) - go(t, at('e4') + .2, .9) + go(t, at('e4', 1) + .2, 1) - 3 * go(t, at('e4', 2) + .2, 1.4) + 2 * go(t, at('e5') + .3, 1.2), { o, len, one } = this.steps(lv), a = go(t, at('e1') - .3, .5), rd = go(t, at('e3') + .2), ga = go(t, at('e2') + .1), kn = go(t, at('e4') - .1), e5 = go(t, at('e5', 1) - .1), scan = cl((t - at('e3', 1)) / 1.8), bad = v => v < .5 ? cmix(C.ok, C.am, cl(v * 2)) : cmix(C.am, C.bad, cl(v * 2 - 1));
    al(a, () => { tx('你的字', x0 - 18, Y - 82, 36, { a: 'right', w: 600 }); tx('讀文件', x0 - 18, Y, 38, { a: 'right', w: 600, c: C.am }); o.forEach((s, i) => { const x = x0 + s.x, sp = Math.min(6, s.w * .08), end = x + s.w; box(x, Y - H / 2, Math.max(1, 23 * s.s), H, 4, C.ok); box(x + 26 * s.s, Y - H / 2, s.w - 26 * s.s - sp, H, 4, C.am); const last = o[i + 1]?.s ?? 1; al(last, () => dot(end - sp / 2, Y - 82, 11, C.ok)); al(rd * last, () => { const hot = scan * o.length > i, bw = Math.min(40, s.w * .66); box(x + s.w / 2 - bw / 2, Y + 66, bw, 54, 5, hot ? GR : C.rule); }); }); });
    al(rd, () => { tx('讀 model', x0 - 18, Y + 94, 38, { a: 'right', w: 600, c: C.soft }); if (Math.abs(lv - Math.round(lv)) < .02) tx(2 ** Math.round(lv) + ' 遍', x0 - 18, Y + 94 + 52, 40, { a: 'right', w: 600, c: C.soft }); });
    al(e5, () => { tx('平常的一步', x0 - 18, 474, 34, { a: 'right', c: C.soft }); box(x0, 452, 23, 44, 5, C.ok); });
    al(ga, () => { tx('你的下一個字', x0 - 18, 552, 34, { a: 'right', w: 600 }); box(x0, 526, one, 52, 6, bad((one - 200) / 200)); tx('同事第一個字', x0 - 18, 634, 34, { a: 'right', w: 600 }); box(x0, 608, len, 52, 6, bad((len - 1130) / 260)); });
    al(e5, () => { box(x0 + 26, 526, one - 26, 52, 6, C.am); tx('多出來的，是那一塊文件', x0 + one + 24, 553, 42, { w: 600, c: C.am }); });
    al(go(t, at('e2', 2) - .2) * (1 - go(t, at('e3') - .3)), () => { const e = x0 + this.steps(2).len, z = x0 + len; ln([[e, Y - 60], [e, Y + 140]], C.ink, 5, [4, 12]); tx('原本讀完', e - 14, Y + 112, 42, { a: 'right', w: 600 }); arrow(e + 10, Y + 112, z - 4, Y + 112, C.bad, 6); tx('晚了這麼多', (e + z) / 2, Y + 166, 42, { a: 'center', w: 600, c: C.bad }); });
    al(kn, () => { tx('token budget', 920, 726, 46, { a: 'center', w: 600 }); }); this.knob(lv, 796, kn);
    al(go(t, at('e2')), () => this.note('示意：長度是時間，沒有照比例。每一步開頭的青色，是大家的下一個字'));
  },

  split(t) {
    const sp = go(t, at('f1', 1), 1), xL = mix(960 - 330, 104, sp), xR = mix(960 - 330, 1156, sp), Y = 130, H = 330, m = go(t, at('f3') + .3), fly = cl((t - at('f3', 1) + .1) / 1.6), S = 78, bx = 320, b = [go(t, at('f4', 1) - .2, 1.5), go(t, at('f4', 2) + .5, .5), go(t, at('f5', 1) - .2, 1.1)], q = go(t, at('f4') - .1);
    const pool = (x, c, name, s, a) => { box(x, Y, 660, H, 22, C.sheet, cmix(C.idle, c, a), 5); al(a, () => { tx(name, x + 40, Y + 58, 50, { w: 600, c }); }); };
    X.save(); X.translate(0, 190 * (1 - go(t, at('f4') - .5, .8))); // 還沒有下面的長條時，放在中間
    al(go(t, at('f1') + .1), () => { pool(xL, C.am, '讀文件', 0, go(t, at('f2') - .1)); if (sp > 0) pool(xR, C.ok, '寫字', 0, go(t, at('f2', 1) - .1)); al(1 - go(t, at('f2') - .2), () => { tx(sp > .5 ? '一組 GPU' : '同一組 GPU', xL + 330, Y + H / 2, 56, { a: 'center', w: 600 }); if (sp > .5) tx('另一組 GPU', xR + 330, Y + H / 2, 56, { a: 'center', w: 600 }); }); });
    al(go(t, at('f2') + .1), () => { const u = (t - at('f2')) % 2.4 / 2.4; this.doc(xL + 60, Y + 104, 160, 200, Math.min(1, u * 1.3), 9); box(xL + 270, Y + 180, 330, 50, 8, C.amp); box(xL + 270, Y + 180, 330 * Math.min(1, u * 1.3), 50, 8, C.am); });
    al(go(t, at('f2', 1) + .1), () => { for (let i = 0; i < 4; i++) { const y = Y + 116 + i * 52; this.who(i, xR + 66, y, 24); const k = Math.floor((t - at('f2', 1)) * 2.5) % 14; for (let j = 0; j < k; j++) box(xR + 104 + j * 40, y - 17, 34, 34, 5, C.ok); } });
    al(m, () => { arrow(784, Y + 205, 1136, Y + 205, C.bad, 8); tx('搬過去', 960, Y + 262, 44, { a: 'center', w: 600, c: C.bad }); const u = ez(fly); if (fly < 1) { box(mix(784, 990, u), Y + 122, 150, 60, 8, C.am); tx('結果', mix(784, 990, u) + 75, Y + 153, 38, { a: 'center', c: '#fff', w: 600 }); } });
    X.restore();
    al(q, () => { tx('65,536 個字的文件', bx, 526, 40, { w: 600 }); const r = (y, l, w, c, s, a, sub) => al(cl(a * 4), () => { tx(l, bx - 20, y, 40, { a: 'right', w: 600 }); box(bx, y - 32, Math.max(6, w * a), 64, 7, c); al(cl(a * 3 - 2), () => tx(s, w > 1200 ? bx + w - 24 : bx + w + 20, y + 1, 50, { a: w > 1200 ? 'right' : 'left', w: 600, c: w > 1200 ? '#fff' : c })); });
      r(604, '讀文件', 18.5 * S, C.am, '18.5 秒', b[0]); r(694, '搬，快線路', .43 * S, C.ok, '0.4 秒', b[1]); r(784, '搬，慢線路', 6.87 * S, C.bad, '6.9 秒', b[2]); });
    al(go(t, at('f4', 1)), () => this.note('照比例。讀的時間是本文的估算（Llama 3.1 70B、4 張 GPU）；線路是 400 Gb/s 和 25 Gb/s，照規格算'));
  },
  when(t) {
    const c = (x, col, ttl, rows, ts, a) => al(a, () => { box(x, 190, 820, 520, 24, C.sheet, col, 6); tx(ttl, x + 60, 280, 60, { w: 600, c: col }); rows.forEach((s, i) => al(go(t, ts[i]), () => { tick(x + 84, 400 + i * 96, 20, col, 9); tx(s, x + 134, 402 + i * 96, 52, { w: 600 }); })); });
    c(104, C.am, '拆成兩組', ['機器多', '文件長', '很在意停頓'], [at('f6') + .3, at('f6') + 1.2, at('f6', 1) + .1], go(t, at('f6'))); c(996, C.ok, '切塊就夠', ['一兩台機器', '文件不長'], [at('f6', 2) + .1, at('f6', 2) + 1], go(t, at('f6', 2) - .1));
    al(go(t, at('f6') + .3), () => this.note('本文的判斷'));
  },

  tip1(t) {
    this.head(1, '自己架的：記錄字和字的間隔', go(t, at('g1', 1) - .1)); const x0 = 230, p = 15.6, B = 790, S = .172, n = cl((t - at('g1', 2)) / (L.g1.end - at('g1', 2) + .2)) * 99, av = go(t, at('g2', 1) - .1), mx = go(t, at('g2', 2) - .1), no = go(t, at('g2') + .1);
    al(go(t, at('g1', 1) + .2), () => { ln([[x0 - 10, B], [x0 + 99 * p, B]], C.idle, 4); tx('一根是兩個字的間隔', x0, B + 40, 32, { c: C.soft }); });
    for (let i = 0; i < 99; i++) { const e = cl(n - i); if (e <= 0) continue; const big = i === 49, h = (big ? 3000 : 20) * S * ez(e); X.fillStyle = big ? cmix(GR, C.bad, mx) : C.ok; X.fillRect(x0 + i * p - (big ? 3 : 0), B - Math.max(5, h), big ? 18 : 11, Math.max(5, h)); }
    al(av, () => { ln([[x0 - 10, B - 50 * S - 2], [x0 + 99 * p, B - 50 * S - 2]], C.am, 4, [10, 10]); tx('平均 50 毫秒', x0, B - 66, 56, { w: 600, c: C.am }); });
    al(mx, () => { tx('最慢 3 秒', x0 + 49 * p + 50, 330, 100, { w: 600, c: C.bad }); });
    al(go(t, at('g1', 2)), () => this.note('例子：一個 100 個字的回答，98 個間隔約 20 毫秒，1 個停了 3 秒'));
  },
  tip2(t) {
    this.head(2, '照症狀轉 token budget', go(t, at('g3') - .1)); const s = go(t, at('g3') + .9, .9), b = go(t, at('g3', 1) + .9, 1), lv = 2.5 + 1.3 * s - 2.6 * b;
    const card = (x, col, a, q, r, on) => al(a, () => { box(x, 250, 700, 210, 20, C.sheet, on ? col : C.rule, on ? 6 : 4); tx(q, x + 350, 318, 52, { a: 'center', w: 600, c: C.bad }); tx(r, x + 350, 400, 52, { a: 'center', w: 600 }); });
    card(200, C.ink, go(t, at('g3')), '字常常停住', '往小的轉', b < .3); card(1020, C.ink, go(t, at('g3', 1) - .1), '第一個字太慢', '往大的轉', b > .3); this.knob(lv, 580, go(t, at('g3') + .3), 380, 1540);
    al(go(t, at('g3') + .4), () => { box(380, 690, 1160, 120, 16, C.term); tx('vLLM', 420, 751, 36, { f: M, c: GR }); tx('--max-num-batched-tokens', 560, 751, 48, { f: M, c: C.tok }); });
    al(go(t, at('g3') + .4), () => this.note('參數名稱依 vLLM 文件（2026-12），它預設就會切塊；SGLang 是 --chunked-prefill-size，只管文件的每一塊'));
  },
  tip3(t) {
    this.head(3, t < at('g5', 1) ? '用別人的服務' : '用別人的服務：貼需要的部分就好', go(t, at('g4') - .1)); const sw = go(t, at('g5') - .1), sh = go(t, at('g5', 1) + .2, 1.2);
    al(1 - sw, () => { const y = 270, k = Math.min(14, Math.floor(cl((t - at('g4')) / (at('g4', 1) - at('g4') + .2)) * 14)), st = go(t, at('g4', 1) + .1), sm = go(t, at('g4', 2) + .3);
      this.who(0, 150, y + 60, 42); for (let i = 0; i < k; i++) { const x = 230 + i * 62; box(x, y + 26, 56, 68, 7, C.okp); tx(ANS[i], x + 28, y + 61, 38, { a: 'center', w: 500 }); } const xs = 230 + 14 * 62; al(st, () => { box(xs + 12, y + 26, 512, 68, 7, C.badp); tx('停一下', xs + 264, y + 61, 46, { a: 'center', w: 600, c: C.bad }); });
      al(sm, () => { this.av(150, y + 290, 46, '別人', C.am); box(xs + 12, y + 250, 512, 90, 9, C.am); tx('讀別人的文件', xs + 264, y + 296, 46, { a: 'center', c: '#fff', w: 600 }); X.setLineDash([2, 12]); box(xs - 1, y + 4, 538, 358, 18, null, C.ink, 5); X.setLineDash([]); tx('同一步', xs + 264, y + 412, 48, { a: 'center', w: 600 }); }); });
    al(sw, () => { const n = Math.round(mix(12, 3, sh)); for (let i = n - 1; i >= 0; i--) { const x = 190 + i * 20, y = 370 + i * 10; box(x, y, 200, 260, 8, C.sheet, C.idle, 4); if (!i) for (let j = 0; j < 7; j++) box(x + 24, y + 30 + j * 30, j % 4 === 3 ? 80 : 150, 12, 3, C.am); } this.av(150, 312, 46, '你', C.ink);
      const r = (y, l, w, c, a) => al(a, () => { tx(l, 720, y - 66, 44, { w: 600 }); box(720, y - 34, w, 76, 8, c); }); r(430, '你等第一個字', mix(1000, 250, sh), C.am, 1); r(660, '別人停住', mix(1000, 250, sh), C.bad, go(t, at('g5', 2) - .1)); });
    al(go(t, at('g4') + .2), () => this.note('示意，沒有照比例'));
  },
  end(t) {
    const p = 52, x0 = 150, Y = 430, gw = 620, xa = x0 + 9 * p, xb = xa + gw, cut = go(t, at('z2') + .3, .9), pop = i => go(t, at('z2', 1) + i * .22, .3), n = 5, H = 130;
    al(go(t, at('z1') - .2), () => { for (let i = 0; i < 9; i++) { box(x0 + i * p, Y, p - 10, H, 7, C.ok); box(xb + 14 + i * p, Y, p - 10, H, 7, C.ok); } for (let i = 0; i < n; i++) { const w = gw / n, g = 58 * cut; box(xa + i * w + (cut ? 0 : 0), Y, w - g - 4 * cut + (i < n - 1 ? 1 - cut : 0), H, 7 * cut, C.am); al(pop(i), () => box(xa + (i + 1) * w - 54, Y, p - 10, H, 7, C.ok)); }
      al(1 - cut, () => tx('別人的文件', xa + gw / 2, Y + H / 2 + 1, 54, { a: 'center', c: '#fff', w: 600 })); });
    al(go(t, at('z1')) * (1 - cut), () => { ln([[xa, Y - 40], [xb, Y - 40]], C.bad, 9); tx('你停住', xa + gw / 2, Y - 100, 76, { a: 'center', w: 600, c: C.bad }); }); al(go(t, at('z2', 1) + .5), () => tx('每一塊之間，都輪到你一次', 960, Y - 100, 64, { a: 'center', w: 600, c: C.ok }));
    al(go(t, at('z1')), () => this.note('示意'));
  },
  card(t) { const a = L.z3.start; al(go(t, a + .1), () => { tx('想一想', 960, 200, 40, { a: 'center', c: C.soft }); tx('把 token budget 從 512 調成 128，', 960, 300, 68, { a: 'center', w: 600 }); tx('誰會比較順，誰會等比較久？', 960, 396, 68, { a: 'center', w: 600 }); }); al(go(t, a + .9), () => { box(410, 530, 1100, 250, 20, C.sheet, C.rule, 3); tx(CARD[0], 960, 590, 34, { a: 'center', c: C.soft }); tx(CARD[1], 960, 662, 48, { a: 'center', w: 600 }); tx(CARD[2], 960, 734, 32, { a: 'center', f: typeof WEB === 'undefined' ? M : F, c: C.soft }); }); },
};
const NAMES = { hook: '', title: '', share: '1　大家共用同一步', long: '2　文件把這一步撐大了', order: '3　兩種排法，各賠一邊', chunk: '4　把文件切成小塊', budget: '4　把文件切成小塊', cost: '5　切多小，是一個旋鈕', split: '6　讀和寫分開', when: '6　讀和寫分開', tip1: '7　明天可以做的事', tip2: '7　明天可以做的事', tip3: '7　明天可以做的事', end: '', card: '' };

init({"total":260.33219954648524,"lines":[{"id":"h1","scene":"hook","start":0.6,"end":4.371428571428571,"parts":[{"cap":"你問 AI 一個問題，","at":0.6},{"cap":"它一個字一個字回答你。","at":2.4857142857142858}]},{"id":"h2","scene":"hook","start":4.871428571428571,"end":7.295918367346939,"parts":[{"cap":"寫到一半，","at":4.871428571428571},{"cap":"它突然停住了。","at":6.098639455782313}]},{"id":"h3","scene":"hook","start":8.395918367346939,"end":11.528798185941042,"parts":[{"cap":"過了大概 3 秒，","at":8.395918367346939},{"cap":"才又接著寫下去。","at":9.982312925170067}]},{"id":"h4","scene":"hook","start":12.128798185941044,"end":17.716099773242632,"parts":[{"cap":"停住的那一段時間，","at":12.128798185941044},{"cap":"另一位同事剛好貼了一份 60 頁的文件。","at":14.034467120181407}]},{"id":"h5","scene":"hook","start":18.31609977324263,"end":21.498866213151928,"parts":[{"cap":"文件是他貼的，","at":18.31609977324263},{"cap":"為什麼停的是你的字？","at":19.842630385487528}]},{"id":"t1","scene":"title","start":22.398866213151926,"end":24.798866213151925,"parts":[]},{"id":"a1","scene":"share","start":24.798866213151925,"end":29.24875283446712,"parts":[{"cap":"你和同事用的，","at":24.798866213151925},{"cap":"是同一組機器上的同一個 model。","at":26.385260770975055}]},{"id":"a2","scene":"share","start":29.648752834467118,"end":35.435600907029475,"parts":[{"cap":"它同時替好幾個人寫回答。","at":29.648752834467118},{"cap":"每算完一步，","at":32.31269841269841},{"cap":"每個人各拿到一個字。","at":33.71950113378685}]},{"id":"a3","scene":"share","start":36.035600907029476,"end":40.295918367346935,"parts":[{"cap":"所以這一步沒有算完，","at":36.035600907029476},{"cap":"誰都拿不到下一個字。","at":38.370294784580494}]},{"id":"a4","scene":"share","start":40.89591836734694,"end":45.61519274376417,"parts":[{"cap":"平常這一步很短。","at":40.89591836734694},{"cap":"四個人在寫，","at":42.69183673469387},{"cap":"一步就算四個字。","at":44.13854875283447}]},{"id":"b1","scene":"long","start":46.515192743764175,"end":53.39954648526077,"parts":[{"cap":"現在，同事的文件送進來了。","at":46.515192743764175},{"cap":"回答他之前，","at":49.518367346938774},{"cap":"model 要先把整份讀過一遍。","at":50.935147392290254}]},{"id":"b2","scene":"long","start":53.79954648526078,"end":60.21496598639456,"parts":[{"cap":"拿一份短一點的來算，","at":53.79954648526078},{"cap":"假設有 2,048 個字，","at":55.924716553287986},{"cap":"全部放進同一步。","at":58.6984126984127}]},{"id":"b3","scene":"long","start":60.71496598639456,"end":65.39433106575964,"parts":[{"cap":"這一步要算的，","at":60.71496598639456},{"cap":"從 4 個字變成 2,052 個字。","at":62.21156462585034}]},{"id":"b4","scene":"long","start":65.89433106575964,"end":70.63356009070296,"parts":[{"cap":"要算的多，這一步就久，","at":65.89433106575964},{"cap":"大約要 365 毫秒。","at":68.3687074829932}]},{"id":"b5","scene":"long","start":71.13356009070296,"end":74.88503401360545,"parts":[{"cap":"這段時間，","at":71.13356009070296},{"cap":"四個人都在等同一步做完。","at":72.35079365079366}]},{"id":"b6","scene":"long","start":75.48503401360546,"end":81.35170068027212,"parts":[{"cap":"把文件讀過一遍，叫 prefill。","at":75.48503401360546},{"cap":"一個字一個字往下寫，叫 decode。","at":78.50816326530614}]},{"id":"c1","scene":"order","start":82.25170068027212,"end":86.71156462585036,"parts":[{"cap":"那換一個排法。","at":82.25170068027212},{"cap":"文件先放著，","at":83.72834467120182},{"cap":"等大家寫完再讀。","at":85.1451247165533}]},{"id":"c2","scene":"order","start":87.11156462585035,"end":88.58820861678005,"parts":[{"cap":"你的字就不會停了。","at":87.11156462585035}]},{"id":"c3","scene":"order","start":88.98820861678006,"end":92.7496598639456,"parts":[{"cap":"可是同事按了送出，","at":88.98820861678006},{"cap":"畫面一直是空白的。","at":91.20317460317462}]},{"id":"c4","scene":"order","start":93.44965986394558,"end":95.84421768707483,"parts":[{"cap":"兩種等待，各有一個名字。","at":93.44965986394558}]},{"id":"c5","scene":"order","start":96.14421768707484,"end":102.87891156462587,"parts":[{"cap":"兩個字中間隔多久，叫 TBT。","at":96.14421768707484},{"cap":"第一個字要等多久，叫 TTFT。","at":99.51655328798188}]},{"id":"c6","scene":"order","start":103.47891156462586,"end":109.06621315192744,"parts":[{"cap":"馬上讀，賠掉 TBT。","at":103.47891156462586},{"cap":"晚一點讀，賠掉 TTFT。","at":106.07301587301589}]},{"id":"d1","scene":"chunk","start":109.96621315192745,"end":113.66780045351474,"parts":[{"cap":"會卡住別人，","at":109.96621315192745},{"cap":"是因為文件一口氣讀完。","at":111.39297052154195}]},{"id":"d2","scene":"chunk","start":114.06780045351475,"end":117.80929705215421,"parts":[{"cap":"那就切成四塊，","at":114.06780045351475},{"cap":"一步讀 512 個字。","at":115.86371882086169}]},{"id":"d3","scene":"chunk","start":118.4092970521542,"end":123.52766439909297,"parts":[{"cap":"沒有切的時候，","at":118.4092970521542},{"cap":"你要等 365 毫秒才有下一個字。","at":119.91587301587302}]},{"id":"d4","scene":"chunk","start":123.92766439909298,"end":127.30000000000001,"parts":[{"cap":"切開之後，","at":123.92766439909298},{"cap":"大約 90 毫秒就有一個。","at":125.20476190476191}]},{"id":"d5","scene":"chunk","start":127.80000000000001,"end":131.61133786848075,"parts":[{"cap":"文件讀完的時間，","at":127.80000000000001},{"cap":"理想的情況下是一樣的。","at":129.5360544217687}]},{"id":"d6","scene":"budget","start":132.41133786848073,"end":137.11065759637188,"parts":[{"cap":"每一步能算幾個字，","at":132.41133786848073},{"cap":"有一個上限，叫 token budget。","at":134.32698412698414}]},{"id":"d7","scene":"budget","start":137.51065759637189,"end":142.1501133786848,"parts":[{"cap":"先排大家的下一個字，","at":137.51065759637189},{"cap":"剩下的位置，才排文件。","at":139.69569160997733}]},{"id":"e1","scene":"cost","start":143.0501133786848,"end":144.99569160997734,"parts":[{"cap":"那是不是切越小越好？","at":143.0501133786848}]},{"id":"e2","scene":"cost","start":145.49569160997734,"end":152.92879818594105,"parts":[{"cap":"切得越小，步數就越多，","at":145.49569160997734},{"cap":"每一步又要先排別人的字，","at":148.03990929705216},{"cap":"同事的第一個字就越晚出來。","at":150.52426303854878}]},{"id":"e3","scene":"cost","start":153.42879818594105,"end":158.06825396825397,"parts":[{"cap":"而且每走一步，","at":153.42879818594105},{"cap":"都要把整個 model 從記憶體讀一遍。","at":155.00521541950113}]},{"id":"e4","scene":"cost","start":158.768253968254,"end":167.5482993197279,"parts":[{"cap":"所以這個上限像一個旋鈕。","at":158.768253968254},{"cap":"往小的轉，你的字比較順。","at":161.4122448979592},{"cap":"往大的轉，同事比較快看到第一個字。","at":164.0761904761905}]},{"id":"e5","scene":"cost","start":168.1482993197279,"end":174.92290249433108,"parts":[{"cap":"轉到哪裡，都不會完全不受影響。","at":168.1482993197279},{"cap":"多帶一塊文件，這一步就比平常久。","at":171.51065759637189}]},{"id":"f1","scene":"split","start":175.82290249433106,"end":180.11315192743763,"parts":[{"cap":"還有一條路，","at":175.82290249433106},{"cap":"是把讀和寫拆到兩組 GPU。","at":177.2297052154195}]},{"id":"f2","scene":"split","start":180.51315192743763,"end":185.08276643990928,"parts":[{"cap":"一組專門讀文件，","at":180.51315192743763},{"cap":"一組專門寫字，","at":182.21927437641722},{"cap":"就不會互相擠了。","at":183.75578231292516}]},{"id":"f3","scene":"split","start":185.58276643990928,"end":189.37414965986392,"parts":[{"cap":"代價是，讀完的結果，","at":185.58276643990928},{"cap":"要搬到另一組去。","at":187.85759637188207}]},{"id":"f4","scene":"split","start":189.87414965986392,"end":197.96575963718817,"parts":[{"cap":"一份六萬五千多個字的文件，","at":189.87414965986392},{"cap":"讀完大約 18.5 秒，","at":192.7176870748299},{"cap":"走快的線路，搬過去 0.4 秒。","at":194.92267573696142}]},{"id":"f5","scene":"split","start":198.46575963718817,"end":202.51655328798182,"parts":[{"cap":"線路慢的話，","at":198.46575963718817},{"cap":"要搬 6.9 秒，就不划算了。","at":199.8725623582766}]},{"id":"f6","scene":"when","start":203.11655328798182,"end":211.13832199546482,"parts":[{"cap":"所以機器多、文件長，","at":203.11655328798182},{"cap":"又很在意停頓，拆了才划算。","at":205.56099773242627},{"cap":"一兩台機器，切塊就夠了。","at":208.60408163265302}]},{"id":"g1","scene":"tip1","start":212.0383219954648,"end":217.55578231292512,"parts":[{"cap":"明天可以做什麼？","at":212.0383219954648},{"cap":"機器是你們自己的，","at":213.6945578231292},{"cap":"就去記錄字和字的間隔。","at":215.44058956916095}]},{"id":"g2","scene":"tip1","start":217.95578231292512,"end":225.09954648526073,"parts":[{"cap":"不要看平均。","at":217.95578231292512},{"cap":"像這個回答，平均是 50 毫秒，","at":219.35260770975052},{"cap":"最慢的那一次，停了 3 秒。","at":222.585260770975}]},{"id":"g3","scene":"tip2","start":225.69954648526073,"end":231.65600907029474,"parts":[{"cap":"常常停住，就把上限往小的轉。","at":225.69954648526073},{"cap":"第一個字太慢，就往大的轉。","at":229.1117913832199}]},{"id":"g4","scene":"tip3","start":232.55600907029475,"end":238.79183673469385,"parts":[{"cap":"用的是別人的服務，","at":232.55600907029475},{"cap":"字停一下，","at":234.35192743764168},{"cap":"可能是別人的文件和你排在同一步。","at":235.54920634920632}]},{"id":"g5","scene":"tip3","start":239.29183673469385,"end":245.89682539682536,"parts":[{"cap":"換成你自己貼文件，","at":239.29183673469385},{"cap":"貼得越少，第一個字越快出來，","at":241.32721088435372},{"cap":"別人也少等一點。","at":244.40022675736958}]},{"id":"z1","scene":"end","start":246.79682539682537,"end":250.2489795918367,"parts":[{"cap":"你的字停住，","at":246.79682539682537},{"cap":"是因為大家共用同一步。","at":248.10385487528342}]},{"id":"z2","scene":"end","start":250.5489795918367,"end":253.53219954648523,"parts":[{"cap":"把文件切開，","at":250.5489795918367},{"cap":"每個人才輪得到。","at":252.0455782312925}]},{"id":"z3","scene":"card","start":254.33219954648524,"end":260.33219954648524,"parts":[]}]});
return { ctx: X, draw, web: WEB, total: TL.total, chars: "constGR='#8E9BA,WHO[你甲乙丙]TX報帳要附上發票正本，國外先把舊的設定檔備份起來再下週三會議改到午兩點這個函式少檢查一空值.map(>);NS收據請翻成中文交給計。估算不是量測：Ll3170、4張PU每秒2兆次運uvMhrdeig-CDyf?答案和完整課&KV第章b/:往讀　k調小大各誰在等{x6}+*5w<%I`$Fj|時間格字同事貼頁件為什麼停？假情境照比例別人了長沒有多問也斷線Yz步還四都實際約；支影片當從頭遍能回毫馬晚放著送進直畫面!示意方塊寬度青色家琥珀q切裡限剩位置排子只佔很段平常出那原開寫組另搬過去結果快路慢（）規拆機器頓就夠台判自己架記錄隔根均最症狀轉住太參數名稱依它預管用服務需部分好之輪想較順久共撐種法賠邊旋鈕明天可以做\"題半突然概才又接剛他替幾拿所短現前全變叫換按白待掉卡因口氣候後理況樣越得而且走憶體像看哪受響帶條專門互相擠代價六萬五千話划們", lint: f => { LOG = []; f(); const r = LOG; LOG = null; return r; } };
};
