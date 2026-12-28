// 「我的學習」：左邊下一步，右邊主圖（view.js 決定用哪一版：球是 stars3d.js，畫不出來就用平面的 stars.js），下面是選中那一區的格子，和照課文順序排的清單。
// 進度的規則全部在 progress.js。
import { config } from './config.js';
import { scan } from './merge.js';
import { play } from './motion.js';
import { BANDS, STATE, link, look, allStates, nextStep } from './progress.js';
import { arrange, el, label, mark, nameOf } from './tree.js';
import { hereOf, readAt } from './where.js';
import { makeStars } from './view.js?v=3';      // 讀者是球（stars3d.js）；管理者可以換成球之前的星盤

const LOGIN = !!(config.store || (config.url && config.key)), TUTOR = !!config.tutor;
const LIT = 'cs2680.tree.lit';   // 上次打開這一頁時亮著的觀念，用來說「剛亮」
document.querySelector('.ed-launch')?.remove();   // 這一頁不是課文，拿掉編輯按鈕，快捷鍵就跟著失效
const $ = (id) => document.getElementById(id), calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const runUrl = (n) => `run.html?n=${encodeURIComponent(n.id)}`;   // 連續模式：從這一顆開始
const lessonUrl = (key, hash) => `../${key}.html${hash ? `#${hash}` : ''}`;
const plain = (t) => t.split('：')[0], names = (list) => list.map((n) => nameOf(n)).join('、');
const icon = (name) => el('img', { className: 'ti', src: new URL(`./icons/${name}.webp`, import.meta.url).href, alt: '', width: 128, height: 128, draggable: false });
// 名字只在標好的地方斷行，標在 tools/names.js
const broken = (n) => (n.zh ?? n.name).split('|').flatMap((t, i) => (i ? [el('wbr'), t] : [t]));

let course = null, states = new Map(), stars = null, live = [], user = null, next = null, tab = 0, chosen = false, open = null, from = null, drawn = [];
const opened = new Map();        // 重畫時保留讀者打開的那幾堂
let listOpen = false;            // 「照課文的順序看」平常收著
const lit = (n) => states.get(n.id).state === 'ok', tabOf = (n) => course.tabs.findIndex((t) => t.themes.includes(n.theme));
const share = (s) => (s.exam ? 100 : s.total ? Math.min(100, s.ok / s.total * 100) : 0);

function status(n) {
  const s = states.get(n.id), got = `答對 ${s.ok}／${s.total} 題`, more = `再對 ${s.need - s.ok} 題就亮`;
  return { max: '滿級，每一節都全對', ok: s.exam && s.ok < s.need ? '亮了，這一章的考試過了' : `亮了，${got}`, part: `${got}，${more}`, miss: `${got}，${more}`,
    ready: `可以學了，${s.total} 題小測，對 ${s.need} 題就亮`, none: '前置還沒全亮，想先讀也可以', bare: '還沒有小測，暫時亮不了' }[look(s)];
}

/* ---- 左邊：進度與下一步 ---- */
function paintSide(answers) {
  const here = hereOf(course, readAt(localStorage));
  next = nextStep(course.nodes, answers, here);
  $('sum').replaceChildren('技能樹點亮 ', el('b', { textContent: live.filter(lit).length }), `／${live.length}，滿級 `, el('b', { textContent: live.filter((n) => look(states.get(n.id)) === 'max').length }));
  const box = $('next');
  if (!next) {
    box.replaceChildren(el('h2', { className: 'is-long', textContent: '基礎和進階，有小測的都亮了' }), el('p', { textContent: `想再深入，從星圖的專家那一層挑一個。${TUTOR ? '想確認自己真的懂，挑一節和 tutor 談。' : ''}` }));
    return;
  }
  const { node, section, kind } = next, s = states.get(node.id), title = nameOf(node);
  const after = live.filter((n) => n.deps.includes(node.id) && !lit(n) && n.deps.every((d) => d === node.id || lit(course.byId.get(d)) || states.get(d).state === 'bare'));
  // 換到別區了要說為什麼；前置還沒亮只提醒，補完會回到這一顆
  const areaName = (n) => course.tabs[tabOf(n)].name, moved = here && here.node.band < 2 && lit(here.node) && tabOf(here.node) !== tabOf(node);
  const before = s.state === 'none' ? node.deps.map((d) => course.byId.get(d)).filter((d) => d.sections.length && !lit(d)) : [];
  const act = el('p', { className: 'st-act' }, el('a', { className: 'st-go st-run', href: runUrl(node) }, kind === 'start' ? '開始' : '繼續', el('span', { textContent: title })),
    el('a', { className: 'st-more', href: lessonUrl(node.page, section.from), textContent: '在課文裡讀這一節' }));
  if (kind === 'miss' && TUTOR) act.append(el('a', { className: 'st-more', href: `${lessonUrl(node.page)}?tutor=${section.id}#quiz-${section.id}`, textContent: '和 tutor 談這一節' }));
  box.replaceChildren(...[
    el('p', { className: 'st-k', textContent: `下一步・${areaName(node)}・${BANDS[node.band]}` }),
    el('h2', { lang: label(node).lang, className: title.length > 11 ? 'is-long' : '' }, ...broken(node)),
    el('div', { className: 'st-bar', aria: { hidden: 'true' } }, el('i', { style: { width: `${share(s)}%` } }), el('b', { style: { left: `${s.need / s.total * 100}%` } })),
    before.length ? el('p', {}, '要先懂的還沒亮：', ...before.flatMap((d, i) => [i ? '、' : '', el('a', { className: 'st-more', href: `${runUrl(d)}&back=${encodeURIComponent(node.id)}`, textContent: nameOf(d) })]), '。想先讀這一顆也可以。') : el('p', { textContent: `${status(node)}。` }),
    moved ? el('p', { className: 'st-soft', textContent: `「${areaName(here.node)}」的基礎和進階都亮了，換到「${areaName(node)}」。` }) : null,
    el('p', { className: 'st-soft', textContent: `${kind === 'miss' ? '先補' : '這次讀'}〈${course.pages[node.page]}〉的「${plain(section.title)}」。${after.length ? `亮了就能學：${names(after.slice(0, 2))}${after.length > 2 ? ` 等 ${after.length} 個` : ''}。` : ''}` }),
    act].filter(Boolean));
  if (ahead !== runUrl(node)) { ahead = runUrl(node); (window.requestIdleCallback ?? setTimeout)(() => warm(ahead, node.page)); }
}
// 按「繼續」之前，先把那一頁和要讀的那一堂載進瀏覽器的快取；開了省流量的不載
let ahead = '';
function warm(url, page) {
  if (navigator.connection?.saveData) return;
  for (const u of [url, `../${page}.html`]) fetch(new URL(u, import.meta.url), { priority: 'low' }).catch(() => {});
}
// 按下去到換頁之間有一段空檔：按鈕先變，讀者知道按到了
document.addEventListener('click', (e) => {
  const a = e.target.closest?.('a.st-go');
  if (a && !e.defaultPrevented && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) a.classList.add('is-going');
});
addEventListener('pageshow', () => document.querySelectorAll('.is-going').forEach((a) => a.classList.remove('is-going')));   // 按返回鍵回來，按鈕要恢復原樣

/* ---- 下面：選中的那一區 ---- */
function cell(n, line, p) {
  const s = states.get(n.id), b = el('button', { type: 'button', className: `st-n${n.id === next?.node.id ? ' is-next' : ''}`, data: { id: n.id, s: look(s) }, aria: { expanded: 'false', label: `${nameOf(n)}，${status(n)}` }, style: { 'grid-row': line(p.row), 'grid-column': p.col + 1 } },
    el('span', { className: 'st-o', style: { '--p': `${share(s)}%` } }, icon(n.icon)), el('span', { className: 'st-name', lang: label(n).lang }, ...broken(n)));
  b.addEventListener('click', () => (open === n.id ? shut() : show(n.id, b)));
  b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') play(b.querySelector('.ti'), 'swing', { duration: 800, iterations: 2, direction: 'alternate' }); });
  return b;
}
function paintRealm() {
  const t = course.tabs[tab], mine = live.filter((n) => tabOf(n) === tab), root = $('realm');
  drawn = [];
  const trees = t.themes.map((id) => {
    const theme = course.themes.find((x) => x.id === id), list = live.filter((n) => n.theme === id), bare = course.nodes.filter((n) => n.theme === id && !n.sections.length);
    const { at, bands } = arrange(list), lines = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), grid = el('div', { className: 'st-grid' }, lines);
    const line = (r) => r + 2 + bands.findIndex((b) => r >= b.start && r < b.end);   // 每一層上面多一列放層名
    lines.setAttribute('aria-hidden', 'true');
    for (const b of bands) grid.append(el('div', { className: 'st-tier', style: { 'grid-row': line(b.start) - 1 } }, el('span', { textContent: BANDS[b.band] })));
    grid.append(...[...list].sort((a, b) => at.get(a.id).row - at.get(b.id).row || at.get(a.id).col - at.get(b.id).col).map((n) => cell(n, line, at.get(n.id))));
    if (list.length) drawn.push({ grid, lines, at });
    return el('section', { className: 'st-tree', aria: { label: theme.name } },
      el('header', {}, el('h3', { textContent: theme.name, lang: 'en' }), list.length ? el('span', { textContent: `${list.filter(lit).length}／${list.length}` }) : null), list.length ? grid : null,
      bare.length ? el('details', { className: 'st-bare' }, el('summary', { textContent: `${list.length ? '另外 ' : ''}${bare.length} 個觀念還沒有小測，可以先讀` }),
        el('ul', {}, ...bare.map((n) => el('li', {}, el('a', { href: lessonUrl(n.page, n.anchor), ...label(n) }))))) : null);
  });
  root.setAttribute('aria-labelledby', `st-tab-${tab}`);
  root.replaceChildren(el('h2', { textContent: t.name }), el('p', { className: 'st-note', textContent: `點亮 ${mine.filter(lit).length}／${mine.length}。小測答對八成就亮；沒有上鎖，想先讀哪個都可以。` }), el('div', { className: 'st-trees' }, ...trees),
    el('ul', { className: 'st-key' }, ...['ok', 'part', 'miss', 'ready', 'none'].map((s) => el('li', {}, el('i', { data: { s }, style: { '--p': '60%' } }), STATE[s])), el('li', { textContent: '外圈是答對的比例，雙圈是滿級' })));
  drawn.forEach(wire);
}
// 線走列與列、欄與欄之間的空隙，不穿過別格（和 tree.js 同一個走法）
function wire({ grid, lines, at }) {
  const box = grid.getBoundingClientRect(), pos = new Map();
  for (const b of grid.querySelectorAll('.st-n')) {
    const o = b.firstChild.getBoundingClientRect(), t = b.lastChild.getBoundingClientRect();
    pos.set(b.dataset.id, { x: o.left + o.width / 2 - box.left, top: o.top - box.top - 3, bottom: t.bottom - box.top + 4, w: b.getBoundingClientRect().width });
  }
  lines.replaceChildren(...[...at].filter(([, p]) => p.up).map(([id, p]) => {
    const a = pos.get(p.up), b = pos.get(id), up = at.get(p.up), mid = b.top - 9, on = lit(course.byId.get(p.up)) && lit(course.byId.get(id));
    let d = `M${a.x} ${a.bottom}V${mid}H${b.x}V${b.top}`;
    if (p.row - up.row > 1) {
      const floor = Math.max(...[...at].filter(([, q]) => q.row === up.row).map(([x]) => pos.get(x).bottom)), side = a.x + (b.x > a.x || (b.x === a.x && up.col === 0) ? 1 : -1) * a.w / 2;
      d = `M${a.x} ${a.bottom}V${floor + 5}H${side}V${mid}H${b.x}V${b.top}`;
    }
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', d); path.dataset.lit = on;
    return path;
  }).sort((a, b) => (a.dataset.lit === 'true') - (b.dataset.lit === 'true')));   // 亮的線畫在上面
}
function turn(i) { chosen = true; tab = i; shut(); stars.update(states, next?.node, tab); paintRealm(); }

/* ---- 說明欄：固定在畫面下緣 ---- */
const cellOf = (id) => $('realm').querySelector(`.st-n[data-id="${id}"]`);
function shut(back = false) {
  if (!open) return;
  cellOf(open)?.setAttribute('aria-expanded', 'false');
  open = null; $('item').hidden = true; stars.hold(null);
  if (back) from?.focus({ preventScroll: true });
}
// 同一個觀念在別堂也有小測：列出來、記得答對幾題，但不影響這顆亮不亮
function elsewhere(n) {
  if (!n.more) return null;
  const answers = scan(localStorage);
  return el('p', { className: 'st-soft' }, '別堂也考它，不影響點亮：', ...n.more.flatMap((m, i) => {
    const qs = m.sections.flatMap((s) => s.questions), ok = qs.filter((q) => answers[`${m.page}.${q}`]?.result === 'ok').length;
    return [i ? '、' : '', el('a', { className: 'st-more', href: lessonUrl(m.page, m.sections[0].from), textContent: course.pages[m.page] }), ` 答對 ${ok}／${qs.length} 題`];
  }));
}
function show(id, by = null) {
  const n = course.byId.get(id), s = states.get(id), box = $('item');
  box.classList.toggle('is-up', !open);   // 從畫面下緣滑上來；已經開著、只是換一顆，就不再滑一次
  shut();
  if (tabOf(n) !== tab) turn(tabOf(n));
  open = id; from = by?.isConnected ? by : cellOf(id);
  cellOf(id)?.setAttribute('aria-expanded', 'true');
  stars.hold(id);
  const big = el('div', { className: 'st-big' }, icon(n.icon)), close = el('button', { type: 'button', className: 'st-x', textContent: '×', aria: { label: '關掉說明' } });
  close.addEventListener('click', () => shut(true));
  const deps = n.deps.map((d) => { const b = el('button', { type: 'button' }, mark(states.get(d)), el('span', label(course.byId.get(d)))); b.addEventListener('click', () => (states.get(d).state === 'bare' ? location.assign(lessonUrl(course.byId.get(d).page, course.byId.get(d).anchor)) : show(d))); return el('li', {}, b); });
  box.setAttribute('aria-label', nameOf(n));
  box.replaceChildren(el('div', { className: 'st-in' }, big,
    el('div', {}, el('h3', label(n)), el('p', { className: 'st-st', textContent: `${BANDS[n.band]}・${status(n)}` }), el('p', { className: 'st-claim', textContent: n.claim, lang: 'en' }), n.above ? el('p', { className: 'st-soft', textContent: `後面有 ${n.above} 個觀念要靠它。` }) : null, elsewhere(n)),
    el('div', { className: 'st-do' }, el('a', { className: 'st-go', href: look(s) === 'max' ? lessonUrl(n.page, n.anchor) : runUrl(n), textContent: look(s) === 'max' ? '讀這一節' : s.state === 'ok' ? '做到滿級' : '從這顆開始' }),
      el('p', { className: 'st-soft' }, '在〈', el('a', { className: 'st-more', href: lessonUrl(n.page, n.anchor), textContent: course.pages[n.page] }), '〉'),
      n.exams?.length && s.state !== 'ok' ? el('a', { className: 'st-more', href: `exam.html?p=${n.page}&c=${n.exams[0].ch}`, textContent: '已經會了？先考這一章' }) : null,
      deps.length ? el('p', { className: 'st-soft', textContent: '要先懂' }) : null, deps.length ? el('ul', {}, ...deps) : null)), close);
  box.hidden = false;
  box.focus({ preventScroll: true });
  play(big.firstChild, 'turn', { duration: 3600, keep: true });
  if (by?.classList.contains('st-n')) {      // 不要讓說明欄蓋住剛點的格子
    const gap = by.getBoundingClientRect().bottom - (innerHeight - box.offsetHeight) + 24;
    if (gap > 0) scrollBy({ top: gap, behavior: calm() ? 'auto' : 'smooth' });
  }
}
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) shut(true); });
document.addEventListener('click', (e) => { if (open && !e.composedPath().some((x) => x.id === 'item' || x.classList?.contains('st-n') || x.classList?.contains('st-front'))) shut(); });

/* ---- 剛亮的那一刻 ---- */
let fresh = [];
function compare(synced) {      // 和上次打開時比，多亮了哪些。從雲端拿回來的不算剛亮。
  const now = course.nodes.filter(lit).map((n) => n.id);
  try {
    if (!synced) { const old = new Set(JSON.parse(localStorage.getItem(LIT) ?? '[]')); fresh.push(...now.filter((id) => !old.has(id) && !fresh.includes(id))); }
    localStorage.setItem(LIT, JSON.stringify(now));
  } catch { fresh = []; }
}
// 在別的分頁答題時，等讀者切回來再播
function cheer() {
  if (!fresh.length || document.hidden) return;
  const list = fresh.map((id) => course.byId.get(id)), ids = new Set(fresh), open2 = live.filter((n) => states.get(n.id).state === 'ready' && n.deps.some((d) => ids.has(d))), box = $('lit');
  fresh = [];
  stars.light();
  box.replaceChildren(el('div', {}, el('strong', { textContent: list.length > 1 ? `點亮 ${list.length} 個觀念` : '觀念點亮' }), el('p', { textContent: `${names(list.slice(0, 3))}${list.length > 3 ? ' 等' : ''}` }),
    open2.length ? el('p', { className: 'st-soft', textContent: `現在可以學：${names(open2.slice(0, 3))}${open2.length > 3 ? ` 等 ${open2.length} 個` : ''}` }) : null));
  box.classList.remove('is-on'); void box.offsetWidth; box.classList.add('is-on');
}
$('lit').addEventListener('animationend', (e) => { if (e.target === $('lit')) $('lit').classList.remove('is-on'); });
document.addEventListener('visibilitychange', cheer);

/* ---- 照課文的順序看：同一批觀念，換成一堂一堂排。平常收著 ---- */
// 主線的堂，加上選讀的堂；專家那一層的觀念放在教它的那一堂，加起來和上面的星一樣多
function lessonsOf(c) {
  const mine = live.filter((n) => n.course === c.id), main = new Set(course.courses.flatMap((x) => x.lessons.map((l) => l.key)));
  const more = Object.keys(course.pages).filter((p) => !main.has(p) && mine.some((n) => n.page === p));
  return { mine, main: c.lessons.map((l) => ({ ...l, concepts: [...l.concepts, ...mine.filter((n) => n.page === l.key && !l.concepts.includes(n))] })),
    more: more.map((key) => ({ key, title: course.pages[key], concepts: mine.filter((n) => n.page === key) })) };
}
function conceptList(list) {
  return el('ul', { className: 'me-con' }, ...list.map((n) => {
    const s = states.get(n.id), l = look(s);
    return el('li', {}, mark(s), el('a', { href: lessonUrl(n.page, n.anchor), ...label(n) }),
      el('span', { className: 'me-s', data: { s: l }, textContent: s.exam && s.ok < s.need ? `${STATE[l]}，章考試過了` : ['ok', 'part', 'miss'].includes(l) ? `${STATE[l]} ${s.ok}／${s.total}` : STATE[l] }));
  }));
}
function lessonRow(c, lesson, openKey) {
  const key = `${c.id}/${lesson.key}`, list = lesson.concepts.filter((n) => n.sections.length), miss = list.filter((n) => states.get(n.id).state === 'miss').length;
  if (!list.length) return el('li', { className: 'me-les' }, el('div', { className: 'me-row' }, el('a', { className: 'me-t', href: lessonUrl(lesson.key), textContent: lesson.title }), el('span', { className: 'me-n', textContent: '還沒有小測' })));
  const d = el('details', { open: opened.get(key) ?? key === openKey });
  d.addEventListener('toggle', () => opened.set(key, d.open));
  d.append(el('summary', { className: 'me-row' }, el('span', { className: 'me-t', textContent: lesson.title }),
    el('span', { className: 'me-n' }, miss ? el('span', { className: 'me-s', data: { s: 'miss' }, textContent: `${miss} 個要補` }) : null, el('b', { textContent: `${list.filter(lit).length}／${list.length}` }))), conceptList(list));
  return el('li', { className: 'me-les' }, d);
}
function paintCourses() {
  const openKey = next ? `${next.node.course}/${next.node.page}` : '', rows = (c, list) => el('ol', { className: 'me-list' }, ...list.map((l) => lessonRow(c, l, openKey)));
  const box = el('details', { className: 'st-list', open: listOpen }, el('summary', {}, el('h2', { textContent: '照課文的順序看' }), el('span', { className: 'st-note', textContent: '和上面是同一批觀念、同一份進度，只是換成一堂一堂排。跟著課文讀的時候用這個找。' }), el('span', { className: 'st-fold', aria: { hidden: 'true' } })),
    el('div', { className: 'st-trees' }, ...course.courses.map((c) => {
      const { mine, main, more } = lessonsOf(c), head = el('header', {}, el('h3', { id: `c-${c.id}`, textContent: c.title, lang: 'en' }), mine.length ? el('span', { textContent: `${mine.filter(lit).length}／${mine.length}` }) : null);
      return el('section', { className: 'st-tree', aria: { labelledby: `c-${c.id}` } }, head, el('p', { className: 'me-for', textContent: `給${c.audience}` }),
        c.status === 'planned' ? el('p', { className: 'me-for', textContent: `還沒寫。會講：${c.desc.split('：').slice(1).join('：') || c.desc}` }) : main.length === 1 && !more.length ? conceptList(main[0].concepts) : rows(c, main),   // 只有一堂就不多包一層
        more.length ? el('div', { className: 'st-tier' }, el('span', { textContent: '選讀的堂' })) : null, more.length ? rows(c, more) : null);
    })));
  box.addEventListener('toggle', () => { listOpen = box.open; });
  $('courses').replaceChildren(box);
}

function paint({ synced = false } = {}) {
  if (!course) return;
  const answers = scan(localStorage), was = open;
  states = allStates(course.nodes, answers);
  compare(synced);
  shut();
  paintSide(answers);
  if (!chosen) { const first = course.byId.get(fresh[0]) ?? next?.node; if (first) tab = tabOf(first); }   // 讀者自己選過區之後就不再替他換
  stars.update(states, next?.node, tab, new Set(fresh));
  paintRealm();
  paintCourses();
  if (was) show(was);
  const w = $('where');
  w.hidden = !!user;
  if (!LOGIN) w.textContent = '紀錄只存在這個瀏覽器。換電腦或清掉瀏覽資料，就看不到了。';
  else if (!user) {
    const b = el('button', { type: 'button', textContent: '登入' });
    b.addEventListener('click', (e) => { e.stopPropagation(); window.dispatchEvent(new Event('account:open')); });
    w.replaceChildren('紀錄目前只存在這個瀏覽器。', b, '之後，換電腦也看得到。');
  }
  cheer();
}

if (LOGIN) import('./account.js');
window.addEventListener('account', (e) => { user = e.detail.user; paint({ synced: true }); });
window.addEventListener('storage', (e) => { if (e.key !== LIT) paint(); });
window.addEventListener('pageshow', (e) => { if (e.persisted) paint(); });
try {
  course = link(await (await fetch(new URL('./course-data.json', import.meta.url))).json());
  live = course.nodes.filter((n) => n.sections.length);
  $('map').hidden = $('realm').hidden = false;
  stars = makeStars($('map'), course, { pick: (id) => (id && id !== open ? show(id) : shut()), turn, views: true });
  let width = 0;
  new ResizeObserver(([e]) => { const w = Math.round(e.contentRect.width); if (w !== width) { width = w; drawn.forEach(wire); } }).observe($('realm'));
  document.fonts?.ready.then(() => drawn.forEach(wire));   // 字型換上來，名字的高度會變
  paint();
} catch (e) {
  console.error('[me]', e);
  course = null;
  $('map').hidden = $('realm').hidden = true;
  $('next').replaceChildren(el('h2', { textContent: '課程清單載入失敗' }), el('p', { textContent: '你的答題紀錄還在。重新整理再試一次。' }));
}
