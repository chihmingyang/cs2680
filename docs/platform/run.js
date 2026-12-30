// 連續模式：讀一節 → 一屏一題 → 答對八成，星星當場亮 → 自動接下一節。答錯的隔天再考，答對才算（day.js）；一顆剩下的都要等明天，就先往下一顆。
// 進度就是答題紀錄（cs2680.quiz.<堂>.<題號>.v），沒有另外存東西，所以關掉再開、換一支手機登入，都從同一節接下去。
// 做哪一節、哪幾題在 run-plan.js；課文從那一堂的頁面切出來，在 section.js；一張題目卡在 run-card.js，這裡管一疊卡怎麼翻。網址 run.html?n=觀念代號 從那一顆開始，沒寫就從下一步開始。
import { config } from './config.js';
import { PREFIX, scan } from './merge.js?v=2';
import { settle } from './day.js';
import { allStates, conceptState, link, look, waiting } from './progress.js?v=2';
import { el, nameOf } from './tree.js';
import { DEPTH, LEVELS, backTarget, byLevel, easiest, guessNext, nextUnit, queueOf, readFirst } from './run-plan.js?v=2';
import { carry, cut } from './section.js';
import { put } from './qtext.js';
import { feedback, letter, makeCard } from './run-card.js?v=2';
import { hereOf, noteAt, readAt } from './where.js';

const LOGIN = !!(config.store || (config.url && config.key)), LIT = 'cs2680.tree.lit', mapNow = async () => (await import('./view.js?v=5')).mapNow();   // 點亮時用哪一種圖：和「我的學習」同一種（view.js）
document.querySelector('.ed-launch')?.remove();   // 這一頁不是課文，沒有可編輯的正文
const $ = (id) => document.getElementById(id), calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const plain = (t) => t.split('：')[0], names = (list) => list.map(nameOf).join('、');
const top0 = () => scrollTo({ top: 0, behavior: 'instant' });

let course = null, live = [], states = new Map(), unit = null, book = null, queue = [], cards = [], view = 0, full = false, fresh = [], touched = false, sky = null, home = null;   // home：從提醒去補前置，補完要回到的那一顆
const answersNow = () => scan(localStorage), isLit = (n) => states.get(n.id)?.state === 'ok', tabOf = (n) => course.tabs.findIndex((t) => t.themes.includes(n.theme));
const hereAt = (node = unit?.node) => hereOf(course, node ? { n: node.id } : readAt(localStorage));   // 下一顆從這一顆附近找；剛打開就從上次停的地方
const plan = () => nextUnit(course.nodes, answersNow(), unit?.node.id ?? null, full, hereAt());
const areaOf = (n) => course.tabs[tabOf(n)].name;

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
let barOf = null;   // 進度條現在畫的是哪一顆
function paintTop() {
  const n = unit.node, s = conceptState(n, answersNow()), lit = s.state === 'ok', total = s.total || 1;
  $('run-prog').hidden = false;
  $('run-name').textContent = nameOf(n);
  $('run-left').textContent = lit ? (s.full === s.of ? '滿級' : s.open + s.due ? `亮了，再對 ${s.total - s.ok} 題滿級` : `亮了，剩 ${s.wait} 題明天再考`) : s.today ? `再對 ${s.need - s.ok} 題就亮` : s.open + s.due ? `再對 ${s.need - s.ok} 題，最快明天亮` : `${s.wait} 題明天再考`;
  // 換了一顆，進度條直接是新的那一顆的長度；只有答對時才看得到它往前長
  const fill = $('run-fill'), jump = barOf !== n.id;
  if (jump) fill.style.transition = 'none';
  fill.style.transform = `scaleX(${Math.min(1, s.ok / total)})`;
  fill.parentNode.style.setProperty('--wait', `${(s.ok + s.wait) / total * 100}%`);   // 淡的那一段是今天答錯、等明天的
  if (jump) { void fill.offsetWidth; fill.style.transition = ''; barOf = n.id; }
  $('run-goal').style.left = `${s.need / total * 100}%`;
  $('run-goal').parentNode.classList.toggle('is-lit', lit);
  document.title = `${nameOf(n)} · 連續模式`;
}
let onGo = null, onSide = null;
function bar(go, side = null, hint = '') {
  const b = $('run-go'), s = $('run-side');
  $('run-bar').hidden = !go && !side && $('run-shell').dataset.face !== 'ask';   // 做題時一直在：追問插進來的題沒有「看這一節」，收掉的話答錯的說明也跟著不見
  $('run-hint').textContent = hint;
  b.hidden = !go; s.hidden = !side; onGo = go?.run ?? null; onSide = side?.run ?? null;
  if (go) { b.replaceChildren(go.text, ...(go.sub ? [el('span', { textContent: go.sub })] : [])); b.classList.toggle('is-gold', !!go.gold); }
  if (side) s.textContent = side.text;
}
$('run-go').addEventListener('click', () => { touched = true; onGo?.(); });
$('run-side').addEventListener('click', () => { touched = true; onSide?.(); });
function face(name) {   // read、ask，或 null（只剩一行字）
  $('run-read').hidden = name !== 'read'; $('run-ask').hidden = name !== 'ask'; $('run-say').hidden = !!name;
  $('run-shell').dataset.face = name ?? 'say';
  if (name !== 'ask') tell(null);
}
function say(text, go = null) { face(null); $('run-say').textContent = text; bar(go); }

/* ---- 一節 ---- */
async function start(u) {
  unit = u;
  if (!u) return finish();
  if (home === u.node) home = null;
  history.replaceState(null, '', `?n=${encodeURIComponent(u.node.id)}${home ? `&back=${encodeURIComponent(home.id)}` : ''}`);
  noteAt(localStorage, `${u.node.page}.${u.section.questions[0]}`, { n: u.node.id });
  paintTop();
  const slow = setTimeout(() => say('載入這一節…'), 250);
  try { book = await lesson(u.node.page); } catch (e) {
    clearTimeout(slow);
    if (unit === u) { console.error('[run]', e); say('這一節載入失敗，可能是網路斷了。答過的題都還在。', { text: '再試一次', run: () => start(u) }); }
    return;
  }
  clearTimeout(slow);
  if (unit !== u) return;
  const answers = answersNow(), ids = queueOf(u, answers).filter((id) => book.byId.has(id));
  // 標了 adaptive 的堂：一節裡由淺到深出題
  queue = (book.quiz.adaptive ? byLevel(ids, (id) => book.byId.get(id).level) : ids).map((id) => ({ id, due: answers[`${u.node.page}.${id}`]?.result === 'miss' }));
  cards = []; view = 0;
  // 索引和課文對不上時（剛改版，瀏覽器還留著舊的索引），不要卡住
  if (!queue.length) return say('這一節的題目剛更新。重新整理就能繼續。', { text: '重新整理', run: () => location.reload() });
  paintRead(answers);
  if (readFirst(u, answers)) showRead(); else show(0);
  const after = guessNext(course.nodes, answers, u, full, hereAt(home ?? u.node));
  if (after) (window.requestIdleCallback ?? setTimeout)(() => lesson(after.node.page).catch(() => {}));
}
function paintRead(answers) {
  const { node, section } = unit, part = cut(book.doc, book.quiz.sections, section.id), box = $('run-read');
  const no = part?.h3?.querySelector('.idea-no')?.textContent, chapter = part?.h3 ? part.h3.textContent.replace(no ?? '', '').trim() : '';
  const where = el('p', { className: 'run-k' }, el('a', { href: `../${node.page}.html#${section.from}`, target: '_blank', rel: 'noopener', textContent: course.pages[node.page] }), no && !part.head ? `　第 ${no} 章　${plain(chapter)}` : '');   // 一章的第一節，章名就在下面
  // 前置還沒亮：只提醒，不把人帶走
  const before = states.get(node.id)?.state === 'none' ? node.deps.map((d) => course.byId.get(d)).filter((d) => d.sections.length && !isLit(d) && states.get(d.id).state !== 'wait') : [];
  const need = before.length ? el('p', { className: 'run-k' }, '要先懂的還沒亮：', ...before.flatMap((d, i) => [i ? '、' : '', el('a', { href: `run.html?n=${encodeURIComponent(d.id)}&back=${encodeURIComponent(node.id)}`, style: { 'text-decoration': 'underline', 'text-underline-offset': '.2em' }, textContent: nameOf(d) })]), '。讀不懂再去補，補完會回到這一顆。') : null;
  const again = queue.filter((x) => x.due).length, note = again ? el('p', { className: 'run-note', textContent: `這一節有 ${again} 題之前答錯，今天再考。` }) : null;
  if (!part) return box.replaceChildren(where, el('h2', { textContent: section.title }), el('p', { textContent: '這一節的課文要到原本的頁面讀，點上面的堂名。' }));
  const idea = el('div', { className: `idea${part.head ? '' : ' is-mid'}` }, part.h3 ? document.importNode(part.h3, true) : null, part.head && part.art ? document.importNode(part.art, true) : null, el('div', { className: 'prose' }, ...carry(book.doc, node.page, part)));
  box.replaceChildren(...[where, need, note, el('div', { className: 'ideas' }, idea)].filter(Boolean));
  dress(box);
}
function showRead(back = null) {
  face('read');
  bar(back ? { text: '回到題目', run: back } : { text: `做 ${queue.length} 題`, run: () => show(0) });
  top0(); $('run-read').focus({ preventScroll: true });
}

/* ---- 一疊題目卡：做過的留著，可以翻回去看 ---- */
const orders = new Map();   // 翻轉題兩題的選項同一個順序，讀者比的是條件，不是字
let hinted = false;         // 點過一次別的選項，就不用再提醒可以點
// 追問插進來的題（item.back）可能是別堂的：它自己帶著那一堂的頁面和堂號。
const bookOf = (item) => item.book ?? book, pageOf = (item) => item.page ?? unit.node.page;
function deal(i) {
  const item = queue[i], u = bookOf(item).byId.get(item.id), last = !item.back && u.flip ? queue.slice(0, i).reverse().find((x) => !x.back) : null;
  const before = last ? book.byId.get(last.id) : null, pair = before && before.flip === u.flip && before.id !== u.id ? before : null;
  const card = makeCard({ u, item, pair, order: pair && orders.get(u.flip), onFirst: () => record(card), onPick: picked });
  if (u.flip && !item.back) orders.set(u.flip, card.opts.map((c) => c.t));
  return card;
}
/* ---- 追問：第一次選錯，先退到前置問一題，再回來（規則在 run-plan.js 的 backTarget）---- */
// 只從標了 adaptive 的堂出發。
function holdFor(card) {
  const { item } = card, depth = (item.back?.depth ?? 0) + 1;
  if (!book.quiz.adaptive || depth > DEPTH) return null;
  const seen = item.back?.seen ?? new Set([unit.node.id, `${unit.node.page}#${unit.section.id}`]);
  const t = backTarget(course.nodes, answersNow(), { node: item.back?.node ?? unit.node, back: card.opts[card.seen].back, seen });
  if (!t) return null;
  lesson(t.node.page).catch(() => {});   // 先載好，按下去不用等
  // 同一堂的說節名；別堂的節名離開那一堂看不懂，說觀念的名字
  return { ...t, depth, seen: new Set([...seen, t.key]), name: t.section && t.node.page === unit.node.page ? plain(t.section.title) : nameOf(t.node) };
}
// 前置那一題排在這一張的前面：答完往下一張，就回到這一題。
async function detour(card) {
  const h = card.hold;
  if (!h || h.busy) return;
  h.busy = true;
  const bk = await lesson(h.node.page).catch((e) => { console.error('[run]', e); return null; });
  const i = cards.indexOf(card), id = bk && easiest(h.ids, (x) => bk.byId.get(x));
  if (i < 0) return;                                         // 等的時候已經換到別節
  if (!id) { card.resume(null); if (view === i) { tell(card); paintBar(); } return; }   // 載不到，或那裡沒有題：照平常說錯在哪
  card.resume(h.name);
  queue.splice(i, 0, { id, page: h.node.page, book: bk, back: h });
  cards.splice(i, 0, deal(i));
  show(i, 1);
}
function show(i, dir = 0, y = 0) {
  if (i === cards.length) cards.push(deal(i));
  view = i;
  const card = cards[i], enter = $('run-shell').dataset.face !== 'ask';
  $('run-card').replaceChildren(card.el);
  face('ask'); paintDots(); tell(card); paintBar();
  scrollTo({ top: y, behavior: 'instant' }); $('run-ask').focus({ preventScroll: true });
  if (enter && !calm()) $('run-shell').animate([{ transform: 'translateY(40vh)', opacity: 0 }, { opacity: 1, offset: .4 }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2, .8, .2, 1)' });   // 讀完課文，卡片從下面滑上來
  if (dir && !calm()) card.el.animate([{ transform: `translateX(${dir * 36}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: 'cubic-bezier(.2, .7, .2, 1)' });
}
function paintDots() {
  const item = queue[view], level = book.quiz.adaptive && !item.back ? LEVELS[book.byId.get(item.id)?.level ?? 0] : '';
  $('run-prev').hidden = !view;
  $('run-k').textContent = item.back ? `前置：${item.back.name}` : `${plain(unit.section.title)}${level ? `・${level}` : ''}`;
  $('run-n').replaceChildren(el('span', { className: 'run-hide', textContent: '第 ' }), `${view + 1}／${queue.length}`, el('span', { className: 'run-hide', textContent: ' 題' }));
  $('run-dots').replaceChildren(...queue.map((x, i) => el('i', { className: `${cards[i]?.first ? `is-${cards[i].first}` : ''}${i === view ? ' is-now' : ''}${x.back ? ' is-back' : ''}` })));
}
// 對在哪、錯在哪都寫在下面這一塊，永遠在同一個位置
function tell(card) {
  const f = card && feedback(card), box = $('run-fb');
  $('run-bar').dataset.tone = f?.tone ?? '';
  if (!f) return box.replaceChildren();
  const tip = f.tone === 'ok' && !hinted && card.opts.some((c, i) => c.why && !card.tried.has(i)) ? '點其他選項，看它錯在哪' : '', note = f.note || tip;
  box.replaceChildren(el('p', { className: 'run-fb-h' }, el('b', { textContent: f.head }), note ? el('span', { textContent: note }) : null),
    f.body.length > 1 ? el('ul', {}, ...f.body.map((t) => put(el('li'), t))) : put(el('p'), f.body[0]));
  box.scrollTop = 0;
}
// 回報這題（report.js，README〈回報這題〉）：答過的題目卡，選項下面多一顆「覺得這題不好」。登入沒開就不載；載不到就沒有。
// ?v= 和 account.js、exam.js、admin.js 引的要同一個數字。
let reports = null;
function report(card) {
  if (!LOGIN || !(config.store || config.reports)) return;   // config.reports 是 false：還沒上線
  const { u, item, opts } = card, page = pageOf(item), at = (c) => u.choices.indexOf(c);
  reports ??= import('./report.js?v=4').catch((e) => { console.error('[run]', e); return null; });
  reports.then((m) => m?.attach(card.el, {
    page, id: u.id,
    options: opts.map((c, i) => ({ i: at(c), t: c.t, ok: !!c.ok, key: letter(i) })),
    done: () => card.done,
    said: () => (card.seen !== null && !opts[card.seen].ok ? at(opts[card.seen]) : null),
    picked: () => { const c = [...card.tried][0] ?? (card.done ? card.seen : null); return c === null ? null : at(opts[c]); },   // 第一下選的
    after: () => (onGo && cards[view] === card ? $('run-go') : null),   // 送出或取消之後焦點回到主要的按鈕，Enter 還是下一題
    // 表單展開：捲到整個在下面那一塊的上面
    shown: (node) => { const by = node.getBoundingClientRect().bottom + 12 - $('run-bar').getBoundingClientRect().top; if (by > 0) scrollBy({ top: by, behavior: 'instant' }); },
  }));
}
function picked(card, now) {
  touched = true;
  if (card.done && !card.opts[card.seen].ok) hinted = true;
  paintDots(); tell(card); paintBar(); clear(card); report(card);
  if (now || (card.hold && !card.done)) $('run-go').focus({ preventScroll: true });
}
// 長的題目，說明會蓋到選項。還要再選的，捲到剩下的都看得到（剛按的那一個不捲出畫面）；選對了就只管剛按的那一個，畫面盡量不動
function clear(card) {
  const list = card.el.querySelector('.ksq-opts').getBoundingClientRect(), hit = card.button(card.seen).getBoundingClientRect(), roof = document.querySelector('.topbar').getBoundingClientRect().bottom;
  const by = Math.min((card.done ? hit : list).bottom + 12 - $('run-bar').getBoundingClientRect().top, hit.top - roof - 12);
  if (by > 0) scrollBy({ top: by, behavior: calm() ? 'instant' : 'smooth' });
}
// 主要的按鈕：回頭看的時候是往前翻一張；最後一張做完，才是點亮、下一節
function paintBar() {
  const card = cards[view], side = card.item.back ? null : { text: '看這一節', run: peek }, next = cards[view + 1];   // 前置的題不在這一節的課文裡
  if (!card.done && card.hold) return bar({ text: '先答一題', sub: card.hold.name, run: () => detour(card) }, side);
  if (!card.done) return bar(null, side, card.first ? '' : `↑↓ 選，Enter 確認；或直接按 A–${letter(card.opts.length - 1)}`);
  if (next) return bar({ text: !next.done && next.came ? '回到剛才那一題' : '下一題', run: () => show(view + 1, 1) }, side);
  if (fresh.length) return bar({ text: fresh[0] === unit.node && full ? '做到滿級了' : '點亮這顆星', gold: true, run: shine }, side);
  if (view + 1 < queue.length) return bar({ text: '下一題', run: () => show(view + 1, 1) }, side);
  const u = plan(), same = u?.section.id === unit.section.id && u.node.id === unit.node.id;
  if (u?.node !== unit.node && states.get(unit.node.id).wait) return bar({ text: '這一顆先到這裡', run: () => rest(u) }, side);
  bar({ text: !u ? '完成' : same ? '再讀一次這一節' : '下一節', sub: u && !same ? plain(u.section.title) : '', run: () => start(u) }, side);
}
// 這一顆今天能做的都做了，剩下的是今天答錯的：說明天要考幾題、對幾題就亮，再往下一顆。u：下一顆從哪一節開始，沒有就是今天全部做完了
const leave = () => location.assign('me.html');
function rest(u) {
  const n = unit.node, s = states.get(n.id), lit = isLit(n);
  face(null);
  $('run-say').replaceChildren(el('b', { textContent: lit ? '亮了，滿級等明天' : '這一顆等明天' }),
    el('span', { textContent: `${nameOf(n)}，答對 ${s.ok}／${s.total} 題。今天答錯的 ${s.wait} 題明天再考，${lit ? '全對就滿級' : s.need - s.ok === s.wait ? '全對就亮' : `對 ${s.need - s.ok} 題就亮`}。` }),
    el('small', { textContent: '剛看完解說就答對，記得的是解說。隔一天還答得出來，才算學會。' }));
  bar(u ? { text: '下一顆', sub: nameOf(u.node), run: () => { full = false; start(u); } } : { text: '看我的星圖', run: leave }, u ? { text: '先停在這裡', run: leave } : null);
  top0(); $('run-go').focus({ preventScroll: true });
}
const back = () => { if (view > 0) show(view - 1, -1); };
$('run-prev').addEventListener('click', back);
// 答題中途回去看課文，再回來時題目還在原地
function peek() { const y = scrollY; showRead(() => show(view, 0, y)); }

// 手機：右滑回上一題，左滑等於按主要的按鈕
{
  const box = $('run-ask');
  let from = null, dx = 0;
  const end = (go) => {
    if (!from) return;
    const on = from.on, card = $('run-card').firstElementChild, x = dx;
    from = null; dx = 0;
    if (!on) return;
    card.style.transform = '';
    if (go && x > 64 && view > 0) return back();
    if (go && x < -64 && onGo) return $('run-go').click();
    if (!calm()) card.animate([{ transform: `translateX(${x * .3}px)` }, { transform: 'none' }], { duration: 180, easing: 'ease-out' });
  };
  box.addEventListener('pointerdown', (e) => { from = e.pointerType === 'touch' && e.isPrimary ? { x: e.clientX, y: e.clientY, on: false } : null; dx = 0; });
  box.addEventListener('pointermove', (e) => {
    if (!from || !e.isPrimary) return;
    dx = e.clientX - from.x;
    if (!from.on && Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(e.clientY - from.y) * 1.5) { from.on = true; box.setPointerCapture(e.pointerId); }
    if (from.on) $('run-card').firstElementChild.style.transform = `translateX(${(dx > 0 ? view > 0 : onGo) ? dx : dx * .3}px)`;   // 沒有下一張時拉得動一點點，放手就彈回去
  });
  box.addEventListener('pointerup', () => end(true));
  box.addEventListener('pointercancel', () => end(false));
}
// 看的是第一次選的結果，算不算數照 day.js，和課文頁的小測一樣：第一次就對當場算，答錯的隔天再答對才算。
// 答錯的今天不再問：剛看完解說，問了也分不出是懂了還是記得答案。
// 標了 adaptive 的題庫多記一樣：這一題第一次作答選了第幾個選項（.p），寫了就不再改。
function record(card) {
  const { u, item } = card, key = `${PREFIX}${pageOf(item)}.${u.id}`, ok = card.first === 'ok';
  try {
    if (bookOf(item).quiz.adaptive && localStorage.getItem(`${key}.v`) === null && localStorage.getItem(`${key}.p`) === null) localStorage.setItem(`${key}.p`, String(u.choices.indexOf(card.opts[card.seen])));
    const now = settle({ result: localStorage.getItem(`${key}.v`), day: localStorage.getItem(`${key}.d`) }, ok);
    card.counts = now.counts;
    localStorage.setItem(`${key}.v`, now.result);
    if (now.day) localStorage.setItem(`${key}.d`, now.day); else localStorage.removeItem(`${key}.d`);
    noteAt(localStorage, `${unit.node.page}.${item.back ? unit.section.questions[0] : u.id}`, { n: unit.node.id });   // 追問會問到別的觀念，讀者還是在這一顆
  } catch { /* 存不了就只留在這一次 */ }
  if (!ok) card.hold = holdFor(card);
  window.dispatchEvent(new Event('answers:changed'));
  const was = new Set(live.filter(isLit).map((n) => n.id));
  states = allStates(course.nodes, answersNow());
  fresh.push(...live.filter((n) => isLit(n) && !was.has(n.id)));
  if (full && look(states.get(unit.node.id)) === 'max' && !fresh.length) fresh.push(unit.node);
  if (fresh.length) mapNow().catch(() => {});   // 讀者看解說的時候先把星盤載好，按「點亮這顆星」才不會先黑一下
  paintTop();
}

/* ---- 點亮的那一刻 ---- */
let leaving = 0;
async function openSky() {
  const box = $('run-sky');
  clearTimeout(leaving); box.inert = false; box.classList.remove('is-off'); box.classList.add('night');
  box.hidden = false; document.body.classList.add('night');
  if (!sky) { const makeStars = await mapNow(); let tab = 0; sky = makeStars($('run-map'), course, { pick() {}, turn(i) { tab = i; sky.update(states, unit?.node, i); } }); }
}
// 星圖淡出，下面已經是下一節的課文。深色留在星圖自己身上，課文先換回讀者選的顏色，淡出時看到的就是它
function closeSky() {
  const box = $('run-sky');
  document.body.classList.remove('night'); box.inert = true; box.classList.add('is-off');
  leaving = setTimeout(() => { box.hidden = true; box.classList.remove('is-off', 'night'); }, calm() ? 0 : 260);
}
function remember(list) {   // 這裡慶祝過了，回到「我的學習」不要再播一次
  try { localStorage.setItem(LIT, JSON.stringify([...new Set([...JSON.parse(localStorage.getItem(LIT) ?? '[]'), ...list.map((n) => n.id)])])); } catch { /* 沒存到就是多播一次 */ }
}
async function shine() {
  // 追問時亮的可能是前置那一顆：這一顆還沒亮，就留在這一顆
  const list = fresh, me = unit.node, s = states.get(me.id), max = look(s) === 'max', up = nextUnit(course.nodes, answersNow(), isLit(me) ? null : me.id, false, hereAt(isLit(me) && home ? home : me)), ids = new Set(list.map((n) => n.id));
  const left = s.open + s.due, unread = me.sections.filter((x) => !x.questions.some((q) => localStorage.getItem(`${PREFIX}${me.page}.${q}.v`))).length, lit = live.filter(isLit).length;
  fresh = [];
  remember(list);
  $('run-sky-h').textContent = max && list.length === 1 ? '滿級' : list.length > 1 ? `點亮 ${list.length} 顆` : '點亮了';
  $('run-sky-n').textContent = names(list);
  $('run-sky-p').textContent = `技能樹點亮 ${lit}／${live.length}${up && !home && me.band < 2 && tabOf(up.node) !== tabOf(me) ? `。「${areaOf(me)}」的基礎和進階都亮了，下一顆換到「${areaOf(up.node)}」` : ''}${isLit(me) && s.wait ? `。今天答錯的 ${s.wait} 題明天再考，全對就滿級` : ''}`;
  const go = el('button', { type: 'button', className: 'run-go is-gold' }, up ? (up.node === home ? '回到剛才那一顆' : '下一顆') : '完成', up ? el('span', { textContent: nameOf(up.node) }) : null);
  go.addEventListener('click', () => { full = false; unit = null; closeSky(); start(up); });
  const more = !max && isLit(me) && left ? el('button', { type: 'button', className: 'run-more', textContent: unread ? `還有 ${unread} 節沒讀，接著讀完` : `把剩下 ${left} 題做完` }) : null;
  more?.addEventListener('click', () => { full = true; closeSky(); start(plan()); });
  if (up) lesson(up.node.page).catch(() => {});   // 先載好，按「下一顆」時課文已經在星圖下面
  const won = $('run-won'), told = () => won.classList.remove('is-wait');
  won.classList.add('is-wait');   // 星亮了才寫「點亮了」；按鈕一開始就在，不想等的可以直接走
  $('run-sky-act').replaceChildren(...[go, more, el('a', { className: 'run-more', href: 'me.html', textContent: '先停在這裡' })].filter(Boolean));
  try {
    await openSky();
    sky.hold(null);
    sky.update(states, up?.node, tabOf(list[0]), ids);
    const done = Promise.resolve(sky.light());
    done.then(() => { if (!$('run-sky').hidden && list.length === 1) sky.hold(list[0].id); });   // 亮了之後鏡頭推近，看得到它接到哪裡
    Promise.race([done, new Promise((ok) => setTimeout(ok, 4000))]).then(told);   // 分頁在背景時動畫會停，字不能跟著不出來
  } catch (e) { console.error('[run]', e); told(); }   // 星盤畫不出來，字和按鈕照樣能用
  go.focus({ preventScroll: true });
}
async function finish() {
  const later = waiting(course.nodes.filter((n) => n.band < 2), states);
  if (later.list.length) { $('run-prog').hidden = true; return say(`今天能做的都做完了。${later.list.length} 顆星、${later.questions} 題明天再考。`, { text: '看我的星圖', run: leave }); }
  $('run-prog').hidden = true; bar(null); say('');
  $('run-won').classList.remove('is-wait');
  $('run-sky-h').textContent = '主線都亮了';
  $('run-sky-n').textContent = '基礎和進階的每一顆都點亮了。';
  $('run-sky-p').textContent = '想再深入，從星圖的專家那一層挑一顆。';
  const go = el('a', { className: 'run-go is-gold', href: 'me.html', textContent: '看我的星圖' });
  $('run-sky-act').replaceChildren(go);
  try { await openSky(); sky.update(states, null, 0); } catch (e) { console.error('[run]', e); }
  go.focus({ preventScroll: true });
}

/* ---- 鍵盤：↑↓ 移到選項、Enter 確認，A B C 或數字直接選；Enter 也是主要的按鈕，左右鍵翻卡 ---- */
// ↑↓：還沒答對時把焦點移到上一個、下一個選項，按 Enter 就是選它。答對之後是換著看每個選項的說明，焦點留在主要的按鈕上，Enter 仍然是下一題。
// 回傳 false 是這一下不歸它管，照舊捲頁面：已經在第一個或最後一個選項；或題目長、選項還沒捲到（不然會跳過沒讀完的題目）。
function step(card, d) {
  const n = card.opts.length, on = card.opts.findIndex((_, i) => card.button(i) === document.activeElement), at = !card.done && on >= 0 ? on : card.seen;
  const to = at === null ? (d > 0 ? 0 : n - 1) : at + d;
  if (to < 0 || to >= n) return false;
  const b = card.button(to), roof = document.querySelector('.topbar').getBoundingClientRect().bottom, floor = () => $('run-bar').getBoundingClientRect().top;
  if (at === null && (b.getBoundingClientRect().top > floor() - 24 || b.getBoundingClientRect().bottom < roof + 24)) return false;
  if (card.done) { card.pick(to); if (onGo) $('run-go').focus({ preventScroll: true }); } else b.focus({ preventScroll: true });
  const r = b.getBoundingClientRect(), by = r.top - 12 < roof ? r.top - 12 - roof : !card.done && r.bottom + 12 > floor() ? r.bottom + 12 - floor() : 0;      // 答對之後，往下的那一邊 clear() 已經管了
  if (by) scrollBy({ top: by, behavior: calm() ? 'instant' : 'smooth' });
  return true;
}
document.addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.isComposing || e.target.closest?.('input, textarea, .acct-panel')) return;
  if (e.key === 'Enter' && e.repeat) { e.preventDefault(); return; }      // 按住不放不算再按一次：確認答案的那一下，不會接著跳到下一題
  if (!$('run-sky').hidden) return;
  const card = $('run-ask').hidden ? null : cards[view], n = /^(?:Key([A-F])|(?:Digit|Numpad)([1-6]))$/.exec(e.code);
  if (card && n && !e.shiftKey) card.pick(n[1] ? n[1].charCodeAt(0) - 65 : n[2] - 1);
  else if (card && (e.key === 'ArrowDown' || e.key === 'ArrowUp') && !e.shiftKey) { if (step(card, e.key === 'ArrowDown' ? 1 : -1)) e.preventDefault(); }
  else if (card && e.key === 'ArrowLeft') back();
  else if (card?.done && e.key === 'ArrowRight' && view + 1 < cards.length) show(view + 1, 1);   // 沒答完的只有最後幾張：追問的題和等它的那一題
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
  const ask = new URLSearchParams(location.search), want = ask.get('n'), node = course.byId.get(want), answers = answersNow();
  states = allStates(course.nodes, answers);
  unit = null;
  home = course.byId.get(ask.get('back')) ?? null;
  full = !!node && conceptState(node, answers).state === 'ok';   // 從星盤點了一顆已經亮的：把剩下的做完
  const u = nextUnit(course.nodes, answers, node ? want : null, full, hereAt(node));
  if (node && u?.node !== node && states.get(want).wait) { unit = { node }; paintTop(); return rest(u); }   // 點了一顆今天沒有題可做的
  start(u);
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
