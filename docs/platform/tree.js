// 技能樹：一頁三棵，一棵是一個主題，由上往下是基礎、進階、專家。
// 狀態從 progress.js 來，這裡只管位置和畫面。圖示在 icons/，由 tools/build-icons.js 產生。
import { BANDS, STATE, look } from './progress.js';
import { play, playing } from './motion.js';

const NS = 'http://www.w3.org/2000/svg', COLS = 3;
const ICONS = new URL('./icons/', import.meta.url).href;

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
function svg(tag, attrs = {}, ...kids) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  n.append(...kids);
  return n;
}
const icon = (name) => el('img', { className: 'ti', src: `${ICONS}${name}.webp`, alt: '', width: 128, height: 128, draggable: false });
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

export function makeTree(root, { nodes, themes, tabs, pages, byId }) {
  const themeOf = new Map(themes.map((t) => [t.id, t]));
  const tabOf = (n) => tabs.findIndex((t) => t.themes.includes(n.theme));
  let states = null, fresh = new Set(), todo = null, tab = 0, chosen = false, open = null, drawn = [], width = 0;
  const lit = (id) => states.get(id).state === 'ok';
  const count = (list) => list.filter((n) => lit(n.id)).length;

  const sum = el('p', { className: 'sk-sum' }), news = el('p', { className: 'sk-news', aria: { live: 'polite' } });
  const bar = el('div', { className: 'sk-tabs', aria: { role: 'tablist', label: '技能樹分頁' } });
  const board = el('div', { className: 'sk-trees', id: 'sk-board', aria: { role: 'tabpanel' } });
  const legend = el('ul', { className: 'sk-legend' }, ...['max', 'ok', 'part', 'miss', 'ready', 'none', 'bare'].map((s) => el('li', {},
    el('span', { className: 'sq', data: { s }, style: { '--p': '50%' }, aria: { hidden: 'true' } }), STATE[s])), el('li', { textContent: '格子上的 3/4：4 節裡有 3 節全對' }));
  root.append(el('h2', { id: 'tree-h', textContent: '技能樹' }), sum,
    el('p', { className: 'sk-note', textContent: '小測答對八成，觀念就亮；每一節都全對是滿級。沒有上鎖，藍框是前置都亮了、現在讀最順的。' }), news, bar, board, legend);

  const buttons = tabs.map((t, i) => {
    const b = el('button', { type: 'button', id: `sk-tab-${i}`, aria: { role: 'tab', controls: 'sk-board' } });
    b.addEventListener('click', () => { chosen = true; go(i); });
    return b;
  });
  bar.append(...buttons);
  bar.addEventListener('keydown', (e) => {
    const to = { ArrowLeft: tab - 1, ArrowRight: tab + 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    chosen = true;
    go((to + tabs.length) % tabs.length);
    buttons[tab].focus();
  });

  function cell(n, line, p) {
    const s = states.get(n.id), l = look(s);
    return el('button', { type: 'button', className: `sk-n${fresh.has(n.id) ? ' is-new' : ''}`, data: { id: n.id, s: l },
      aria: { expanded: 'false', label: `${nameOf(n)}，${STATE[l]}${s.of ? `，${s.of} 節裡有 ${s.full} 節全對` : ''}` },
      style: { 'grid-row': line(p.row), 'grid-column': p.col + 2 } },
    el('span', { className: 'sk-i', style: { '--p': share(s) } }, icon(n.icon), el('span', { className: 'sk-r', textContent: s.of ? `${s.full}/${s.of}` : '–' })),
    el('span', { className: 'sk-name', lang: label(n).lang }, ...(n.zh ?? n.name).split('|').flatMap((t, i) => (i ? [el('wbr'), t] : [t]))));
  }
  function tree(theme) {
    const list = nodes.filter((n) => n.theme === theme), { at, bands } = arrange(list), t = themeOf.get(theme);
    const line = (r) => r + 1 + bands.findIndex((b) => r >= b.start && r < b.end);   // 兩層之間多一列放分隔線
    const lines = svg('svg', { class: 'sk-lines', 'aria-hidden': 'true' }), grid = el('div', { className: 'sk-grid' }, lines);
    bands.forEach((b, i) => {
      if (i) grid.append(el('div', { className: 'sk-rule', style: { 'grid-row': line(b.start) - 1 } }));
      grid.append(el('div', { className: 'sk-tier', textContent: BANDS[b.band], style: { 'grid-row': `${line(b.start)} / ${line(b.end - 1) + 1}` } }));
    });
    // 照列、欄的順序放，Tab 鍵才會由上往下走
    grid.append(...[...list].sort((a, b) => at.get(a.id).row - at.get(b.id).row || at.get(a.id).col - at.get(b.id).col).map((n) => cell(n, line, at.get(n.id))));
    return { grid, lines, at, el: el('section', { className: 'sk-tree', aria: { label: t.name } },
      el('header', {}, icon(t.icon), el('h3', { textContent: t.name, lang: 'en' }), el('span', { className: 'sk-count' }, String(count(list)), el('small', { textContent: `／${list.length}` }))), grid) };
  }

  // 線從名字下面出來，走列與列、欄與欄之間的空隙，不穿過別格。
  function wire({ grid, lines, at }) {
    const box = grid.getBoundingClientRect(), spots = new Map();
    for (const b of grid.querySelectorAll('.sk-n')) {
      const i = b.querySelector('.sk-i').getBoundingClientRect(), t = b.querySelector('.sk-name').getBoundingClientRect();
      spots.set(b.dataset.id, { x: i.left + i.width / 2 - box.left, top: i.top - box.top, bottom: t.bottom - box.top + 3, w: b.getBoundingClientRect().width });
    }
    const floor = (row) => Math.max(...[...at].filter(([, p]) => p.row === row).map(([id]) => spots.get(id).bottom));
    lines.replaceChildren(...[...at].filter(([, p]) => p.up).map(([id, p]) => {
      const a = spots.get(p.up), b = spots.get(id), from = at.get(p.up), mid = b.top - 11;
      let d = `M${a.x} ${a.bottom}V${mid}H${b.x}V${b.top}`;
      if (p.row - from.row > 1) {
        const side = a.x + (b.x > a.x || (b.x === a.x && from.col === 0) ? 1 : -1) * a.w / 2;
        d = `M${a.x} ${a.bottom}V${floor(from.row) + 6}H${side}V${mid}H${b.x}V${b.top}`;
      }
      return svg('path', { d, 'data-lit': lit(p.up) && lit(id) });
    }).sort((a, b) => (a.dataset.lit === 'true') - (b.dataset.lit === 'true')));   // 亮的線畫在上面
  }

  function draw() {
    const focused = board.contains(document.activeElement) ? document.activeElement.dataset.id : null, was = open;
    shut();
    buttons.forEach((b, i) => {
      const list = nodes.filter((n) => tabOf(n) === i), up = list.filter((n) => fresh.has(n.id)).length;
      b.setAttribute('aria-selected', i === tab);
      b.tabIndex = i === tab ? 0 : -1;
      b.replaceChildren(tabs[i].name, el('small', { textContent: `${count(list)}／${list.length}` }), ...(up ? [el('b', { textContent: `+${up}`, title: `剛亮了 ${up} 個` })] : []));
    });
    board.setAttribute('aria-labelledby', `sk-tab-${tab}`);
    drawn = tabs[tab].themes.filter((t) => themeOf.has(t)).map(tree);
    board.querySelectorAll('.ti').forEach((i) => playing(i)?.cancel());
    board.replaceChildren(...drawn.map((t) => t.el));
    drawn.forEach(wire);
    eyes.disconnect();
    for (const b of board.querySelectorAll('.sk-n')) if (b.dataset.id === todo || fresh.has(b.dataset.id)) eyes.observe(b);
    if (was && tabOf(byId.get(was)) === tab) show(was, false);
    if (focused) at(focused)?.focus({ preventScroll: true });
  }
  function go(i) { tab = i; shut(); draw(); }
  const at = (id) => board.querySelector(`.sk-n[data-id="${id}"]`);

  // 圖示什麼時候動：剛亮的轉一圈，只轉一次；下一步的慢慢擺。捲到看得見才播，捲走就停。
  const spun = new Set(), face = (b) => b.querySelector('.ti');
  const eyes = new IntersectionObserver((list) => list.forEach(({ target: b, isIntersecting: seen }) => {
    const img = face(b), id = b.dataset.id, run = playing(img);
    if (run) return seen ? run.play() : run.pause();
    if (!seen) return;
    if (id === todo) play(img, 'swing', { duration: 2400, iterations: Infinity, direction: 'alternate' });
    else if (!spun.has(id)) play(img, 'turn', { duration: 1000, easing: 'ease-in-out' }).then((r) => r?.finished.then(() => spun.add(id), () => {}));
  }), { threshold: 0.6 });
  board.addEventListener('pointerover', (e) => {
    const b = e.target.closest('.sk-n');
    if (e.pointerType !== 'mouse' || !b || b.contains(e.relatedTarget)) return;
    play(face(b), 'swing', { duration: 800, iterations: 2, direction: 'alternate' });
  });
  // 說明卡上的大圖：打開時轉一圈，滑過或點它再轉一次
  function hero(n) {
    const box = el('span', { className: 'sk-hero' }, icon(n.icon)), turn = () => play(box.firstChild, 'turn', { duration: 3600, keep: true });
    box.addEventListener('pointerenter', turn);
    return { box, turn };
  }

  function shut() {
    board.querySelector('.sk-card')?.remove();
    if (open) at(open)?.setAttribute('aria-expanded', 'false');
    open = null;
  }
  function status(s) {
    return { max: '滿級，每一節都全對', ok: s.exam ? `亮了，這一章的考試過了${s.full ? `；小測 ${s.of} 節裡有 ${s.full} 節全對` : ''}` : `亮了，${s.of} 節裡有 ${s.full} 節全對`, part: `答對 ${s.ok} 題，到 ${s.need} 題就亮`,
      miss: `選錯 ${s.miss} 題，再答對 ${s.need - s.ok} 題就亮`, ready: '前置都亮了，可以學了', none: '前置還沒全亮，想先讀也可以', bare: '還沒有小測，暫時亮不了' }[look(s)];
  }
  function show(id, scroll = true) {
    const n = byId.get(id), s = states.get(id);
    if (tabOf(n) !== tab) { chosen = true; go(tabOf(n)); } else shut();
    const b = at(id);
    open = id;
    b.setAttribute('aria-expanded', 'true');
    const big = hero(n);
    const card = el('div', { className: 'sk-card', aria: { role: 'group', label: nameOf(n) } },
      el('div', { className: 'sk-top' }, big.box, el('div', {}, el('h4', label(n)), el('p', { textContent: `${BANDS[n.band]}・${status(s)}` }))),
      el('p', { className: 'sk-claim', textContent: n.claim, lang: 'en' }),
      n.above ? el('p', { textContent: `後面有 ${n.above} 個觀念要靠它。` }) : null,
      n.deps.length ? el('p', { textContent: '要先懂' }) : null,
      n.deps.length ? el('ul', {}, ...n.deps.map((d) => {
        const k = el('button', { type: 'button' }, mark(states.get(d)), el('span', label(byId.get(d))));
        k.addEventListener('click', () => { show(d); at(d).focus({ preventScroll: true }); });
        return el('li', {}, k);
      })) : null,
      el('a', { href: `../${n.page}.html#${n.anchor}`, textContent: `到〈${pages[n.page]}〉讀這一節` }),
      // 有章考試、還沒亮：已經會的人可以先考，過了就亮
      n.exams?.length && s.state !== 'ok' ? el('a', { href: `exam.html?p=${n.page}&c=${n.exams[0].ch}`, textContent: '已經會了？先考這一章' }) : null);
    b.after(card);          // 接在格子後面，Tab 鍵下一步就進得去
    big.turn();
    if (getComputedStyle(card).position === 'absolute') {
      // 卡片以那棵樹的格線定位，但不能超出整個版面
      const box = board.getBoundingClientRect(), own = card.offsetParent.getBoundingClientRect(), i = b.querySelector('.sk-i').getBoundingClientRect(), w = card.offsetWidth;
      const right = i.right - box.left + 18, x = right + w <= box.width ? right : i.left - box.left - w - 14;
      card.style.left = `${Math.max(0, x) + box.left - own.left}px`;
      card.style.top = `${Math.max(0, Math.min(i.top - box.top - 12, box.height - card.offsetHeight)) + box.top - own.top}px`;
    }
    if (scroll) b.scrollIntoView({ block: 'nearest' });
  }

  board.addEventListener('click', (e) => {
    const b = e.target.closest('.sk-n');
    if (b) b.dataset.id === open ? shut() : show(b.dataset.id);
  });
  document.addEventListener('click', (e) => {
    if (open && !e.composedPath().some((x) => x.classList?.contains('sk-card') || x.classList?.contains('sk-n'))) shut();
  });
  root.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !open) return;
    const b = at(open);
    shut();
    b.focus();
  });
  new ResizeObserver(([e]) => {
    const w = Math.round(e.contentRect.width);
    if (w === width) return;
    if (open && width) shut();   // 第一次量到寬度不算改變，不要關掉剛打開的說明卡
    width = w;
    drawn.forEach(wire);
  }).observe(board);
  document.fonts?.ready.then(() => drawn.forEach(wire));   // 字型換上來，名字的高度會變

  return {
    // newly：剛亮的觀念；next：下一步要讀的觀念。讀者自己切過分頁之後就不再替他切。
    update(now, newly = new Set(), next = null) {
      states = now;
      fresh = newly;
      todo = next?.id ?? null;
      const first = nodes.find((n) => fresh.has(n.id)) ?? next;
      if (!chosen && first) tab = tabOf(first);
      const of = (l) => nodes.filter((n) => look(states.get(n.id)) === l).length;
      sum.replaceChildren('點亮 ', el('b', { textContent: count(nodes) }), `／${nodes.length}，滿級 `, el('b', { textContent: of('max') }), '，現在可以學 ', el('b', { textContent: of('ready') }), ' 個');
      const names = nodes.filter((n) => fresh.has(n.id)).map((n) => `「${nameOf(n)}」`);
      news.textContent = !names.length ? '' : names.length > 3 ? `剛亮了 ${names.length} 個：${names.slice(0, 3).join('')}等。` : `剛亮：${names.join('')}。`;
      draw();
    },
  };
}
