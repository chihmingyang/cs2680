// 連續模式的一張題目卡：情境、問句、選項，和它做到哪裡。
// 說明的字不插在選項之間，交給 run.js 寫在下面固定的那一塊：選項不會被往下推，第二下才不會按到別的。
import { el } from './tree.js';
import { changed, put } from './qtext.js';

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const shuffle = (list) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const letter = (i) => String.fromCharCode(65 + i);

// 題目是「情境。情境。問句？」：回傳問句從第幾個字開始。沒有情境就是 0；整題沒有問號就是最後，全部當情境。
// 問句後面還有一句補充的（先求…，再求…），一起算問句。
export function askAt(text) {
  const q = text.lastIndexOf('？');
  if (q < 0) return text.length;
  let n = text.slice(0, q).lastIndexOf('。') + 1;
  while (n && '」』）'.includes(text[n])) n++;
  return n;
}

// 題目的圖：app.js 的 ksqFig 畫（課文頁的小測也是它）。圖放在情境和問句之間，問句才會緊接著選項。
const fig = (f, mini) => (f && window.ksqFig?.(f, mini)) || null;

// 前面是情境，最後一句是問句，分兩段排。翻轉題把換掉的那一句標出來，上面寫原本是什麼，不必回頭找。
function stem(u, item, pair) {
  const at = askAt(u.q), [a, b] = pair ? changed(pair.q, u.q) : [u.q, ''], was = pair ? changed(u.q, pair.q)[1] : '';
  const piece = (box, s, e) => {
    const x = Math.min(Math.max(a.length, s), e), y = Math.min(Math.max(a.length + b.length, s), e);
    put(box, u.q.slice(s, x));
    if (y > x) box.append(put(el('mark', { className: 'ksq-new' }), u.q.slice(x, y)));
    return put(box, u.q.slice(y, e));
  };
  const chips = [item.back && '前置觀念', item.due && '之前答錯', pair && (pair.q === u.q ? '換一張圖' : '換一個條件')].filter(Boolean).map((t) => el('span', { className: 'ksq-kind', textContent: t }));
  const top = chips.length ? el('p', { className: 'run-was' }, ...chips, was ? put(el('span', { textContent: '上一題是：' }), was) : null) : null;
  return el('div', { className: 'run-stem', data: { len: u.q.length > 110 ? 'l' : u.q.length > 55 ? 'm' : 's' } }, top, at ? piece(el('p', { className: 'run-scene' }), 0, at) : null, fig(u.fig), at < u.q.length ? piece(el('p', { className: 'run-q' }), at, u.q.length) : null);
}

// first：第一次選的結果。counts：這一題算不算數，run.js 的 record 照 day.js 的規則寫進來。seen：現在看的是哪個選項的說明。
// 答完之後選項還能點，看它錯在哪；一次就答對的人也看得到另外幾個為什麼不行。
// hold：第一次選錯、要先退去問前置的那一題（onFirst 裡設，run.js 的 holdFor）；這時先不說錯在哪。came：問完回來了，記著剛才問的是哪裡。
export function makeCard({ u, item, pair = null, order = null, onFirst, onPick }) {
  const opts = order ? [...u.choices].sort((a, b) => order.indexOf(a.t) - order.indexOf(b.t)) : shuffle(u.choices);
  const card = { u, item, opts, first: null, counts: false, done: false, seen: null, tried: new Set(), hold: null, came: null };
  const keys = opts.map((_, i) => el('span', { className: 'run-key' }, letter(i)));
  const buttons = opts.map((c, i) => el('button', { type: 'button', className: 'ksq-opt', onclick: () => card.pick(i) }, keys[i], fig(c.fig, true) ?? put(el('span'), c.t)));
  const pics = u.choices.every((c) => c.fig);
  if (pics) buttons.forEach((b, i) => b.setAttribute('aria-label', `${letter(i)}：${opts[i].t}`));   // 選圖題：這張圖在說什麼，選了才寫在下面那一塊
  const paint = () => buttons.forEach((b, i) => {
    const right = card.done && opts[i].ok, wrong = card.tried.has(i);
    b.className = `ksq-opt${right ? ' is-right' : wrong ? ' is-wrong' : card.done ? ' is-rest' : ''}${card.seen === i ? ' is-on' : ''}`;
    keys[i].replaceChildren(right ? '✓' : wrong ? '✕' : letter(i), ...(right || wrong ? [el('span', { className: 'run-hide', textContent: right ? '正確' : '不對' })] : []));
  });
  card.pick = (i) => {
    const c = opts[i], was = card.done;
    if (!c) return;
    card.seen = i;
    if (!was) {
      const first = !card.first;
      if (first) card.first = c.ok ? 'ok' : 'miss';
      if (c.ok) card.done = true; else card.tried.add(i);
      if (first) onFirst(card);
    }
    paint();
    if (!was && !calm()) {
      if (c.ok) keys[i].animate([{ transform: 'scale(.5)' }, { transform: 'scale(1.18)', offset: .6 }, { transform: 'none' }], { duration: 320, easing: 'ease-out' });
      else buttons[i].animate([0, -5, 4, -2, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 240 });
    }
    onPick(card, !was && card.done);
  };
  card.button = (i) => buttons[i];
  // 前置那一題問完（或載不到）：回到這一題再選一次。先不指著剛才選錯的那個，讓讀者自己重看題目。
  card.resume = (name) => { card.hold = null; card.came = name; if (name) card.seen = null; paint(); };
  card.el = el('div', { className: 'run-card' }, stem(u, item, pair), el('ul', { className: pics ? 'ksq-opts is-pics' : 'ksq-opts' }, ...buttons.map((b) => el('li', {}, b))));
  return card;
}

// 下面那一塊要寫什麼：現在看的那個選項，對在哪或錯在哪。
export function feedback({ u, item, opts, first, counts = true, done, seen, hold = null, came = null }) {
  if (!done && hold) return { tone: 'back', head: '先退一步', body: [`這個選項錯在哪，先不說。先答一題前面的〈${hold.name}〉，再回來選一次。`] };
  if (seen === null) return came ? { tone: 'back', head: '回到這一題', body: [`剛才答的是〈${came}〉。帶著它再看一次題目，重新選。`] } : null;
  const c = opts[seen], pic = c.fig ? [`${letter(seen)} 這張圖：${c.t}`] : [], why = [...pic, c.why ?? ''];
  if (!done) return { tone: 'miss', head: u.flip ? '不是最好的，再選一次' : '不對，再選一次', body: why };
  if (!c.ok) return { tone: 'why', head: u.flip ? '這個為什麼不是最好的' : '這個為什麼不對', body: why };
  const note = counts ? (item.due ? '隔天還答得出來，這一題算數' : '') : first === 'ok' ? '今天答錯過，明天再答對才算' : item.back ? '這一題記在它自己那一節，明天再考' : '這一題明天再考，答對才算';
  return { tone: 'ok', head: first === 'ok' ? '答對了' : '選對了', note, body: [...pic, ...u.key] };
}
