// 連續模式：讀一節 → 一屏一題 → 錯的在這一節最後再來一次 → 答對八成，星星當場亮 → 自動接下一節。
// 進度就是答題紀錄（cs2680.quiz.<堂>.<題號>.v），沒有另外存東西，所以關掉再開、換一支手機登入，都從同一節接下去。
// 做哪一節、哪幾題在 run-plan.js；課文從那一堂的頁面切出來，在 section.js。網址 run.html?n=觀念代號 從那一顆開始，沒寫就從下一步開始。
import { config } from './config.js';
import { PREFIX, scan } from './merge.js';
import { allStates, conceptState, link, look } from './progress.js';
import { el, nameOf } from './tree.js';
import { guessNext, nextUnit, queueOf, readFirst } from './run-plan.js';
import { carry, cut } from './section.js';
import { changed, put } from './qtext.js';

const LOGIN = !!(config.store || (config.url && config.key)), LIT = 'cs2680.tree.lit', STAR3D = './stars3d.js?v=6';
document.querySelector('.ed-launch')?.remove();   // 這一頁不是課文，沒有可編輯的正文
const $ = (id) => document.getElementById(id), calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const plain = (t) => t.split('：')[0], names = (list) => list.map(nameOf).join('、');
const top0 = () => scrollTo({ top: 0, behavior: 'instant' });

let course = null, live = [], states = new Map(), unit = null, book = null, queue = [], at = 0, full = false, fresh = [], touched = false, sky = null;
const answersNow = () => scan(localStorage), isLit = (n) => states.get(n.id)?.state === 'ok', tabOf = (n) => course.tabs.findIndex((t) => t.themes.includes(n.theme));
const plan = () => nextUnit(course.nodes, answersNow(), unit?.node.id ?? null, full);

/* ---- 每一堂的頁面：載一次，留著 ---- */
const books = new Map();
function lesson(page) {
  if (!books.has(page)) books.set(page, (async () => {
    const r = await fetch(new URL(`../${page}.html`, import.meta.url));
    if (!r.ok) throw new Error(`${page} ${r.status}`);
    const doc = new DOMParser().parseFromString(await r.text(), 'text/html'), quiz = JSON.parse(doc.getElementById('quiz').textContent);
    return { doc, quiz, byId: new Map(quiz.unit.map((q) => [q.id, q])) };
  })().catch((e) => { books.delete(page); throw e; }));
  return books.get(page);
}
// 課文裡的互動圖和程式碼上色，是內容站的程式在載入時做的；換了一節就再跑一次
function script(src) { return new Promise((ok) => { const s = el('script', { src: new URL(src, import.meta.url).href }); s.onload = s.onerror = () => { s.remove(); ok(); }; document.body.append(s); }); }
async function dress(root) {
  window.cs2680Heads?.apply();
  if (root.querySelector('pre > code')) script('../code.js');
  if (root.querySelector('figure[data-calc]')) { if (!window.cs2680Solid) await script('../calc3d.js'); await script('../calc.js'); }
}

/* ---- 頂列與下面的按鈕 ---- */
function paintTop() {
  const n = unit.node, s = conceptState(n, answersNow()), lit = s.state === 'ok', total = s.total || 1;
  $('run-prog').hidden = false;
  $('run-name').textContent = nameOf(n);
  $('run-left').textContent = !lit ? `再對 ${s.need - s.ok} 題就亮` : s.full === s.of ? '滿級' : `亮了，再對 ${s.total - s.ok} 題滿級`;
  $('run-fill').style.transform = `scaleX(${Math.min(1, s.ok / total)})`;
  $('run-goal').style.left = `${s.need / total * 100}%`;
  $('run-goal').parentNode.classList.toggle('is-lit', lit);
  document.title = `${nameOf(n)} · 連續模式`;
}
let onGo = null, onSide = null;
function bar(go, side = null) {
  const b = $('run-go'), s = $('run-side');
  $('run-bar').hidden = !go && !side;
  b.hidden = !go; s.hidden = !side; onGo = go?.run ?? null; onSide = side?.run ?? null;
  if (go) { b.replaceChildren(go.text, ...(go.sub ? [el('span', { textContent: go.sub })] : [])); b.classList.toggle('is-gold', !!go.gold); }
  if (side) s.textContent = side.text;
}
$('run-go').addEventListener('click', () => { touched = true; onGo?.(); });
$('run-side').addEventListener('click', () => { touched = true; onSide?.(); });
function face(name) {   // read、ask，或 null（只剩一行字）
  $('run-read').hidden = name !== 'read'; $('run-ask').hidden = name !== 'ask'; $('run-say').hidden = !!name;
}
function say(text, go = null) { face(null); $('run-say').textContent = text; bar(go); }

/* ---- 一節 ---- */
async function start(u) {
  unit = u;
  if (!u) return finish();
  history.replaceState(null, '', `?n=${encodeURIComponent(u.node.id)}`);
  paintTop();
  const slow = setTimeout(() => say('載入這一節…'), 250);
  try { book = await lesson(u.node.page); } catch (e) {
    clearTimeout(slow);
    if (unit === u) { console.error('[run]', e); say('這一節載入失敗，可能是網路斷了。答過的題都還在。', { text: '再試一次', run: () => start(u) }); }
    return;
  }
  clearTimeout(slow);
  if (unit !== u) return;
  const answers = answersNow();
  queue = queueOf(u, answers).filter((id) => book.byId.has(id)).map((id) => ({ id, again: false }));
  at = 0;
  // 索引和課文對不上時（剛改版，瀏覽器還留著舊的索引），不要卡住
  if (!queue.length) return say('這一節的題目剛更新。重新整理就能繼續。', { text: '重新整理', run: () => location.reload() });
  paintRead(answers);
  if (readFirst(u, answers)) showRead(); else ask();
  const after = guessNext(course.nodes, answers, u, full);
  if (after) (window.requestIdleCallback ?? setTimeout)(() => lesson(after.node.page).catch(() => {}));
}
function paintRead(answers) {
  const { node, section, kind } = unit, part = cut(book.doc, book.quiz.sections, section.id), box = $('run-read');
  const missed = section.questions.filter((q) => answers[`${node.page}.${q}`]?.result === 'miss').length;
  const no = part?.h3?.querySelector('.idea-no')?.textContent, chapter = part?.h3 ? part.h3.textContent.replace(no ?? '', '').trim() : '';
  const where = el('p', { className: 'run-k' }, el('a', { href: `../${node.page}.html#${section.from}`, target: '_blank', rel: 'noopener', textContent: course.pages[node.page] }), no && !part.head ? `　第 ${no} 章　${plain(chapter)}` : '');   // 一章的第一節，章名就在下面
  const note = kind === 'miss' && missed ? el('p', { className: 'run-note', textContent: `上次這一節有 ${missed} 題沒對，再讀一次，只做那 ${queue.length} 題。` }) : null;
  if (!part) return box.replaceChildren(where, el('h2', { textContent: section.title }), el('p', { textContent: '這一節的課文要到原本的頁面讀，點上面的堂名。' }));
  const idea = el('div', { className: `idea${part.head ? '' : ' is-mid'}` }, part.h3 ? document.importNode(part.h3, true) : null, part.head && part.art ? document.importNode(part.art, true) : null, el('div', { className: 'prose' }, ...carry(book.doc, node.page, part)));
  box.replaceChildren(...[where, note, el('div', { className: 'ideas' }, idea)].filter(Boolean));
  dress(box);
}
function showRead(back = null) {
  face('read');
  bar(back ? { text: '回到題目', run: back } : { text: `做 ${queue.length} 題`, run: ask });
  top0(); $('run-read').focus({ preventScroll: true });
}

/* ---- 一題 ---- */
const orders = new Map();   // 翻轉題兩題的選項同一個順序，讀者比的是條件，不是字
const shuffle = (list) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function stem(u) {
  const before = at > 0 && u.flip ? book.byId.get(queue[at - 1].id) : null, pair = before && before.flip === u.flip && before.id !== u.id ? before : null, p = el('p', { className: 'run-q' });
  if (queue[at].again) p.append(el('span', { className: 'ksq-kind', textContent: '再來一次' }));
  if (!pair) return { p: put(p, u.q), pair };
  const [a, b, c] = changed(pair.q, u.q);
  p.append(el('span', { className: 'ksq-kind', textContent: '換一個條件' })); put(p, a); p.append(put(el('mark', { className: 'ksq-new' }), b)); put(p, c);
  return { p, pair };
}
function ask() {
  const item = queue[at], u = book.byId.get(item.id), box = $('run-ask'), key = `${PREFIX}${unit.node.page}.${u.id}.v`, first = queue.filter((q) => !q.again).length;
  const { p, pair } = stem(u), old = pair && orders.get(u.flip);
  const opts = old ? [...u.choices].sort((a, b) => old.indexOf(a.t) - old.indexOf(b.t)) : shuffle(u.choices);
  if (u.flip) orders.set(u.flip, opts.map((c) => c.t));
  const say1 = el('p', { className: 'ksq-mark', aria: { role: 'status' } }), why = el('div', { className: 'ksq-key', hidden: true }, el('ul', {}, ...u.key.map((t) => put(el('li'), t))));
  let tried = false, done = false;
  const buttons = opts.map((c) => {
    const b = put(el('button', { type: 'button', className: 'ksq-opt' }), c.t), no = el('p', { className: 'ksq-why', hidden: true });
    b.addEventListener('click', () => {
      if (done) return;
      touched = true;
      if (!tried) { tried = true; record(key, c.ok, item); }
      if (!c.ok) {
        b.classList.add('is-wrong'); b.disabled = true; no.hidden = false; no.replaceChildren(); put(no, `${u.flip ? '不是最好的：' : '✗ 不對：'}${c.why ?? ''}`);
        say1.textContent = '再選一次'; say1.className = 'ksq-mark is-miss';
        return reveal(no);
      }
      done = true;
      b.classList.add('is-right'); b.setAttribute('aria-pressed', 'true');
      buttons.forEach((x) => { x.firstChild.disabled = true; });
      const clean = localStorage.getItem(key) === 'ok';
      say1.textContent = clean ? '✓ 答對了' : item.again ? '✓ 這次選對了，先記著還沒對' : '✓ 這次選對了，這一題等一下再來一次'; say1.className = 'ksq-mark is-ok';
      why.hidden = false;
      after(); reveal(why);
    });
    return el('li', {}, b, no);
  });
  const count = item.again ? '剛才沒對的題' : `第 ${at + 1}／${first} 題`;
  box.replaceChildren(el('p', { className: 'run-k', textContent: `${plain(unit.section.title)}　${count}` }), p, el('ul', { className: 'ksq-opts' }, ...buttons), say1, why);
  face('ask');
  bar(null, { text: '看這一節', run: peek });
  top0(); box.focus({ preventScroll: true });
}
// 答題中途回去看課文，再回來時題目還在原地
function peek() {
  const y = scrollY, go = onGo && { text: $('run-go').firstChild.textContent, sub: $('run-go').querySelector('span')?.textContent, gold: $('run-go').classList.contains('is-gold'), run: onGo };
  showRead(() => { face('ask'); bar(go, { text: '看這一節', run: peek }); scrollTo({ top: y, behavior: 'instant' }); });
}
function reveal(n) { n.scrollIntoView({ block: 'nearest', behavior: calm() ? 'instant' : 'smooth' }); }
// 記的是第一次選的結果，和課文頁的小測一樣；沒對的排到這一節最後再來一次
function record(key, ok, item) {
  try { localStorage.setItem(key, ok ? 'ok' : 'miss'); } catch { /* 存不了就只留在這一次 */ }
  if (!ok && !item.again) queue.push({ id: item.id, again: true });
  window.dispatchEvent(new Event('answers:changed'));
  const was = new Set(live.filter(isLit).map((n) => n.id));
  states = allStates(course.nodes, answersNow());
  fresh.push(...live.filter((n) => isLit(n) && !was.has(n.id)));
  if (full && look(states.get(unit.node.id)) === 'max' && !fresh.length) fresh.push(unit.node);
  paintTop();
}
function after() {
  const side = { text: '看這一節', run: peek };
  if (fresh.length) bar({ text: fresh[0] === unit.node && full ? '做到滿級了' : '點亮這顆星', gold: true, run: shine }, side);
  else if (at + 1 < queue.length) bar({ text: queue[at + 1].again ? '再做一次沒對的' : '下一題', run: () => { at++; ask(); } }, side);
  else {
    const u = plan(), same = u?.section.id === unit.section.id && u.node.id === unit.node.id;
    bar({ text: !u ? '完成' : same ? '再讀一次這一節' : '下一節', sub: u && !same ? plain(u.section.title) : '', run: () => start(u) }, side);
  }
  $('run-go').focus({ preventScroll: true });
}

/* ---- 點亮的那一刻 ---- */
async function openSky() {
  $('run-sky').hidden = false; document.body.classList.add('night');
  if (!sky) { const { makeStars } = await import(STAR3D); let tab = 0; sky = makeStars($('run-map'), course, { pick() {}, turn(i) { tab = i; sky.update(states, unit?.node, i); } }); }
}
function closeSky() { $('run-sky').hidden = true; document.body.classList.remove('night'); }
function remember(list) {   // 這裡慶祝過了，回到「我的學習」不要再播一次
  try { localStorage.setItem(LIT, JSON.stringify([...new Set([...JSON.parse(localStorage.getItem(LIT) ?? '[]'), ...list.map((n) => n.id)])])); } catch { /* 沒存到就是多播一次 */ }
}
async function shine() {
  const list = fresh, me = unit.node, s = states.get(me.id), max = look(s) === 'max', up = nextUnit(course.nodes, answersNow(), null), ids = new Set(list.map((n) => n.id));
  const rest = s.total - s.ok, unread = me.sections.filter((x) => !x.questions.some((q) => localStorage.getItem(`${PREFIX}${me.page}.${q}.v`))).length, lit = live.filter(isLit).length;
  fresh = [];
  remember(list);
  $('run-sky-h').textContent = max && list.length === 1 ? '滿級' : list.length > 1 ? `點亮 ${list.length} 顆` : '點亮了';
  $('run-sky-n').textContent = names(list);
  $('run-sky-p').textContent = `技能樹點亮 ${lit}／${live.length}`;
  const go = el('button', { type: 'button', className: 'run-go is-gold' }, up ? '下一顆' : '完成', up ? el('span', { textContent: nameOf(up.node) }) : null);
  go.addEventListener('click', () => { full = false; unit = null; closeSky(); start(up); });
  const more = !max && isLit(me) ? el('button', { type: 'button', className: 'run-more', textContent: unread ? `還有 ${unread} 節沒讀，讀完做到滿級` : `把剩下 ${rest} 題做完，做到滿級` }) : null;
  more?.addEventListener('click', () => { full = true; closeSky(); start(plan()); });
  $('run-sky-act').replaceChildren(...[go, more, el('a', { className: 'run-more', href: 'me.html', textContent: '先停在這裡' })].filter(Boolean));
  try {
    await openSky();
    sky.hold(null);
    sky.update(states, up?.node, tabOf(list[0]), ids);
    Promise.resolve(sky.light()).then(() => { if (!$('run-sky').hidden && list.length === 1) sky.hold(list[0].id); });   // 亮了之後鏡頭推近，看得到它接到哪裡
  } catch (e) { console.error('[run]', e); }   // 星盤畫不出來，字和按鈕照樣能用
  go.focus({ preventScroll: true });
}
async function finish() {
  $('run-prog').hidden = true; bar(null); say('');
  $('run-sky-h').textContent = '主線都亮了';
  $('run-sky-n').textContent = '基礎和進階的每一顆都點亮了。';
  $('run-sky-p').textContent = '想再深入，從星圖的專家那一層挑一顆。';
  const go = el('a', { className: 'run-go is-gold', href: 'me.html', textContent: '看我的星圖' });
  $('run-sky-act').replaceChildren(go);
  try { await openSky(); sky.update(states, null, 0); } catch (e) { console.error('[run]', e); }
  go.focus({ preventScroll: true });
}

/* ---- 鍵盤：數字選答案，Enter 是主要的按鈕 ---- */
document.addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.isComposing || e.target.closest?.('input, textarea, .acct-panel')) return;
  if (!$('run-sky').hidden) return;
  if (/^[1-9]$/.test(e.key) && !$('run-ask').hidden) $('run-ask').querySelectorAll('.ksq-opt')[e.key - 1]?.click();
  else if (e.key === 'Enter' && onGo && !e.target.closest?.('a, button, summary')) { e.preventDefault(); $('run-go').click(); }
});

/* ---- 開場：登入過的先拿雲端的進度，才知道從哪裡接 ---- */
async function cloud() {
  if (!LOGIN) return;
  const store = config.store ?? (await import('./store.js')).makeStore(config), mine = store.maybeSignedIn();
  const got = new Promise((ok) => addEventListener('account', (e) => { if (e.detail.synced) ok(true); }));
  import('./account.js').catch((e) => console.error('[run]', e));
  if (!mine) return;
  $('run-say').textContent = '正在拿你的進度…';
  const first = await Promise.race([got, new Promise((ok) => setTimeout(ok, 6000, false))]);
  if (!first) got.then(() => { if (!touched) begin(); });   // 網路慢：先從這個瀏覽器的紀錄開始，雲端的到了、讀者還沒動，就換過去
}
function begin() {
  const want = new URLSearchParams(location.search).get('n'), node = course.byId.get(want), answers = answersNow();
  states = allStates(course.nodes, answers);
  unit = null;
  full = !!node && conceptState(node, answers).state === 'ok';   // 從星盤點了一顆已經亮的：把剩下的做完
  start(nextUnit(course.nodes, answers, node ? want : null, full));
}
try {
  course = link(await (await fetch(new URL('./course-data.json', import.meta.url))).json());
  live = course.nodes.filter((n) => n.sections.length);
  await cloud().catch((e) => console.error('[run]', e));
  begin();
} catch (e) {
  console.error('[run]', e);
  say('課程清單載入失敗。答過的題都還在。', { text: '重新整理', run: () => location.reload() });
}
