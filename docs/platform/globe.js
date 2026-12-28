// 球面的星盤：每顆星在球的哪裡、連線怎麼沿著球面走。只有計算，不碰畫面；畫面在 stars3d.js，平面版的排法在 stars.js。
// 單位：球的半徑是 1，y 朝上。一個區是一瓣，像橘子；由北到南是基礎、進階、專家。角度都是弧度：down 從北極往下量，along 繞著軸量。
const RAD = Math.PI / 180, TAU = Math.PI * 2, LAYERS = ['基礎', '進階', '專家'];
const NORTH = 16 * RAD, SOUTH = 149 * RAD, ALLEY = 8 * RAD;      // 最北、最南的星，兩層之間的空隙。兩極留白，一瓣到那裡已經窄得放不下
const GAP = .25, SEAM = .085, WORD = .15;                         // 兩顆星想隔多遠、離兩瓣的交界多遠、離層名多遠

export const dir = (down, along) => [Math.sin(down) * Math.sin(along), Math.cos(down), -Math.sin(down) * Math.cos(along)];
export const polar = ([x, y, z]) => ({ down: Math.acos(Math.max(-1, Math.min(1, y / Math.hypot(x, y, z)))), along: Math.atan2(x, -z) });
export const wrap = (a) => { a %= TAU; return a > Math.PI ? a - TAU : a <= -Math.PI ? a + TAU : a; };
// 第 i 區在哪個方向。負的：從外面看球，下一區才會在右手邊
export const middle = (i, tabs) => -i * TAU / tabs.length;

// 三層各佔多少：照最擠的那一瓣有幾顆星分面積
export function bandsOf(nodes, tabs) {
  const most = LAYERS.map((_, b) => Math.max(2, ...tabs.map((t) => nodes.filter((n) => n.band === b && t.themes.includes(n.theme)).length)));
  const fit = (c) => { let d = NORTH; return most.map((m, b) => { const from = b ? d + ALLEY : d; d = Math.acos(Math.max(-1, Math.cos(from) - c * m)); return { name: LAYERS[b], from, to: d }; }); };
  let lo = 0, hi = 1;
  for (let i = 0; i < 40; i++) { const c = (lo + hi) / 2; if (fit(c).at(-1).to > SOUTH) hi = c; else lo = c; }
  return fit(lo).map((x, b, all) => ({ ...x, mid: (x.from + x.to) / 2, edge: b < all.length - 1 ? (x.to + all[b + 1].from) / 2 : Math.PI }));
}
// 層名寫在選中那一瓣右邊的交界上。每一條交界都留位置，選哪一區都不會壓到星
export const wordAt = (band, tab, tabs) => dir(band.mid, middle(tab + .5, tabs));

// 先照前置的方向排，再在球面上互相推開；推的時候不出自己的層和瓣
export function placeOnGlobe(nodes, tabs) {
  const BANDS = bandsOf(nodes, tabs), half = Math.PI / tabs.length, out = new Map();
  tabs.forEach((t, tab) => {
    const mid = middle(tab, tabs), mine = [], words = BANDS.flatMap((b) => [wordAt(b, tab, tabs), wordAt(b, tab - 1, tabs)]);
    const keep = (p) => {
      const { down, along } = polar(p.at), { from, to } = BANDS[p.band], d = Math.min(to, Math.max(from, down)), most = half - Math.asin(Math.min(.99, SEAM / Math.sin(d))), off = wrap(along - mid);
      p.at = dir(d, mid + Math.min(most, Math.max(-most, off)));
    };
    const push = (p, v, k) => { p.at = p.at.map((x, i) => x + v[i] * k); };
    BANDS.forEach((band, b) => {
      const list = nodes.filter((n) => n.band === b && t.themes.includes(n.theme)), even = (q) => (q + .5) / list.length - .5;
      const lean = (n) => { const d = n.deps.map((x) => mine.find((p) => p.id === x)).filter(Boolean); return d.length ? d.reduce((s, p) => s + p.off, 0) / d.length : null; };
      list.map((n, q) => ({ id: n.id, want: lean(n) ?? even(q) })).sort((x, y) => x.want - y.want).forEach(({ id }, q) => {
        const p = { id, tab, band: b, off: even(q), at: dir(band.from + (band.to - band.from) * [.5, .1, .9][q % 3], mid - even(q) * half * 2) };
        keep(p); mine.push(p);
      });
    });
    for (let turn = 0; turn < 320; turn++) {
      const goal = turn < 200 ? GAP : GAP * .75;      // 太擠的瓣湊不到 GAP，最後改成先顧最近的那幾對
      for (let i = 0; i < mine.length; i++) for (let j = i + 1; j < mine.length; j++) {
        const v = mine[j].at.map((x, k) => x - mine[i].at[k]), d = Math.hypot(...v) || 1e-6;
        if (d < goal) { const k = (goal - d) / d * .3; push(mine[i], v, -k); push(mine[j], v, k); }
      }
      for (const p of mine) for (const w of words) { const v = p.at.map((x, k) => x - w[k]), d = Math.hypot(...v) || 1e-6; if (d < WORD) push(p, v, (WORD - d) / d); }
      mine.forEach(keep);
    }
    mine.forEach((p) => out.set(p.id, p));
  });
  return out;
}

// 從 a 到 b 沿著球面走最短的路，中間拱起來，不穿過球；越遠拱得越高。a 是球心時直直走出去
export function path(a, b) {
  const la = Math.hypot(...a), lb = Math.hypot(...b);
  if (la < .2) return (t) => b.map((v, i) => a[i] + (v - a[i]) * t);
  const p = a.map((v) => v / la), q = b.map((v) => v / lb), w = Math.acos(Math.max(-1, Math.min(1, p[0] * q[0] + p[1] * q[1] + p[2] * q[2]))), s = Math.sin(w), rise = .02 + .16 * (w / Math.PI) + .10 * w * w / 9.9;
  // 剛好在正對面時最短的路不只一條，就走北極那一條
  const side = s > 1e-3 ? q.map((v, i) => (v - p[i] * Math.cos(w)) / s) : (() => { const n = (Math.abs(p[1]) > .99 ? [1, 0, 0] : [0, 1, 0]).map((v, i, ax) => v - (ax[0] ? p[0] : p[1]) * p[i]), l = Math.hypot(...n) || 1; return n.map((v) => v / l); })();
  return (t) => { const c = Math.cos(w * t), z = Math.sin(w * t), r = la + (lb - la) * t + rise * 4 * t * (1 - t); return p.map((v, i) => (v * c + side[i] * z) * r); };
}
