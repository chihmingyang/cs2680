// 技能樹的格子怎麼排（一棵是一個主題，由上往下是基礎、進階、專家），和畫面共用的小工具。
// 畫格子和連線在 me.js，星盤在 stars3d.js 和 stars.js。
import { look } from './progress.js?v=2';

const COLS = 3;

export function el(tag, props = {}, ...kids) {
  const { data, aria, style, ...rest } = props;
  const n = Object.assign(document.createElement(tag), rest);
  for (const [k, v] of Object.entries(data ?? {})) n.dataset[k] = v;
  for (const [k, v] of Object.entries(aria ?? {})) n.setAttribute(k === 'role' ? k : `aria-${k}`, v);
  for (const [k, v] of Object.entries(style ?? {})) n.style.setProperty(k, v);
  n.append(...kids.filter((k) => k != null));
  return n;
}
// 觀念的名字：有中文名就用中文，沒有就用英文短名（中文名在 tools/names.js）。
export const nameOf = (n) => n.zh?.replaceAll('|', '') ?? n.name;
export const label = (n) => ({ textContent: nameOf(n), lang: n.zh ? 'zh-Hant' : 'en' });
const share = (s) => (s.exam ? '100%' : `${Math.round(Math.min(1, s.ok / (s.need || 1)) * 100)}%`);
// 清單和圖例用的小方塊，和樹上的格子同一套樣子。
export const mark = (s) => el('span', { className: 'sq', data: { s: look(s) }, style: { '--p': share(s) }, aria: { hidden: 'true' } });

// 一棵樹裡每一格的位置：前置一定在上面的列，盡量在正下方；一列最多三格。
export function arrange(list) {
  const at = new Map(), bands = [];
  let row = 0;
  for (const band of [0, 1, 2]) {
    const mine = list.filter((n) => n.band === band);
    if (!mine.length) continue;
    const start = row, used = new Map();
    for (const n of mine) {
      const ups = n.deps.filter((d) => at.has(d));
      const up = ups.length ? ups.reduce((a, b) => (at.get(b).row > at.get(a).row ? b : a)) : null;   // 只畫最近的那一條，其餘寫在說明卡
      let r = Math.max(start, ...ups.map((d) => at.get(d).row + 1));
      while ((used.get(r)?.size ?? 0) >= COLS) r++;
      const cols = used.get(r) ?? new Set(), want = up ? at.get(up).col : 1;
      const col = [0, 1, 2].filter((c) => !cols.has(c)).sort((a, b) => Math.abs(a - want) - Math.abs(b - want) || a - b)[0];
      used.set(r, cols.add(col));
      at.set(n.id, { row: r, col, up });
      row = Math.max(row, r + 1);
    }
    bands.push({ band, start, end: row });
  }
  return { at, bands };
}
