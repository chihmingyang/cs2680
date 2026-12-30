// 回報這題：讀者覺得某一題選擇題怪怪的，作答之後在題目下面按一下就送進來，原因選填；管理者在彙總頁看（README〈回報這題〉）。
// 課文頁由 account.js 載入（watch：自己找到頁面上答過的題），連續模式由 run.js、章考試由 exam.js 載入（attach：一題掛一個）。
// 登入沒開、或 store 還沒有回報的函式（舊的 dev server），就什麼都不加。沒作答前不出現；入口是一顆看得到的灰色小按鈕，不搶題目。
import { config } from './config.js';
import { PREFIX } from './merge.js';
import { put } from './qtext.js';

// 原因：存進資料庫的代號（reports.kind）和畫面上的字。彙總頁用同一份。
export const KINDS = [['opt', '有一個錯的選項，我覺得也對'], ['why', '解說沒有回答我的疑問'], ['ask', '看不懂題目在問什麼'], ['other', '其他']];
export const NOTE_MAX = 500;    // 補充最多幾個字，資料庫也擋（reports.note）
// 選項的字太長就截短：表單裡只是讓讀者認得是哪一個
export const clip = (text, max = 30) => { const s = [...String(text).replace(/\s+/g, ' ').trim()]; return s.length > max ? `${s.slice(0, max).join('')}…` : s.join(''); };

function el(tag, props = {}, ...kids) {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids.filter((k) => k != null));
  return n;
}
const inBrowser = typeof document !== 'undefined';
let ready = null;   // 能不能回報：能就是 store，不能是 null。樣式載好才算好，入口不會先以沒有樣式的樣子閃一下
function open() {
  ready ??= (async () => {
    if (!inBrowser || !(config.store || config.reports)) return null;   // config.reports 是 false：還沒上線，入口不出現（config.store 是本機的假資料）
    const store = config.store ?? (config.url && config.key ? (await import('./store.js')).makeStore(config) : null);
    if (!store?.report || !store.myReports) return null;
    await new Promise((ok) => {
      const css = el('link', { rel: 'stylesheet', href: new URL('./report.css?v=4', import.meta.url).href });
      css.onload = css.onerror = ok;
      document.head.append(css);
    });
    return store;
  })().catch((e) => { console.error('[report]', e); return null; });
  return ready;
}

// 這一堂我送過哪幾題：第一次打開表單才去拿，一堂只拿一次。null 是資料表還沒建；沒拿到的不留著，「再試一次」會重新去拿。
const mine = new Map();
function sentOn(store, page) {
  if (!mine.has(page)) mine.set(page, store.myReports(page).then((got) => { if (!got) mine.delete(page); return got; }, (e) => { mine.delete(page); throw e; }));
  return mine.get(page);
}

// 沒登入、匿名又送不進去（滿了、關掉了）時，先記在這個瀏覽器，登入後自動送出：{ 「堂.題號」: 要送的那一筆 }。不放在 PREFIX 底下，不會被當成作答紀錄同步。
const WAIT = 'cs2680.reports.wait';
const waiting = () => { try { return JSON.parse(localStorage.getItem(WAIT)) ?? {}; } catch { return {}; } };
function wait(row, drop = false) {
  const all = waiting(), k = `${row.page}.${row.id}`;
  if (drop) delete all[k]; else all[k] = row;
  try { localStorage.setItem(WAIT, JSON.stringify(all)); return true; } catch { return false; }
}
// 匿名送出去的，也記在這個瀏覽器：{ 「堂.題號」: 送的那一筆加上 ref }。ref 是改和收回用的代號，一題一個。
const ANON = 'cs2680.reports.anon';
const anons = () => { try { return JSON.parse(localStorage.getItem(ANON)) ?? {}; } catch { return {}; } };
function keep(k, row) {
  const all = anons();
  if (row) all[k] = row; else delete all[k];
  try { localStorage.setItem(ANON, JSON.stringify(all)); } catch { /* 存不了：這一筆還是送到了，只是之後改不到 */ }
}
async function dropAnon(store, k) {
  const was = anons()[k];
  if (was) { await store.unreportAnon(was.ref); keep(k, null); }
}
// 只按了一下、什麼都沒說的那一種。資料庫的 kind 不能空，存成 other、沒有補充
const bare = (row) => row.kind === 'other' && !row.note;
const signedIn = async (store) => !!(store.maybeSignedIn() && (await store.user())?.id);
let flushing = null;
function flush(store) {
  flushing ??= (async () => {
    const rows = Object.values(waiting());
    if (!rows.length || !(await signedIn(store))) return;
    for (const row of rows) {
      const had = await sentOn(store, row.page);
      if (!had) return;                                     // 資料表還沒建：留著，下次再送
      if (!(bare(row) && had[row.id])) {                    // 以前說過原因的，不要被只按一下的蓋掉
        if (!(await store.report(row))) return;
        had[row.id] = row;
      }
      if (JSON.stringify(waiting()[`${row.page}.${row.id}`]) === JSON.stringify(row)) wait(row, true);   // 送的途中又改過的留著
    }
  })().catch((e) => console.error('[report]', e));
  return flushing;
}

const FLAG = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 14.5v-13M3.5 2.5h8.5l-2 3 2 3H3.5"/></svg>';
let serial = 0;
// host：題目的那一塊，入口加在它的最後。q：{ page, id, options: [{ i, t, ok, key }], done(), said(), picked(), after(), shown(node) }
// options 照畫面上的順序；i 是題庫 choices 裡的第幾個（存的就是它），key 是畫面上的代號（連續模式的 A、B、C，課文頁沒有）。
// done()：正解出來了沒；出來了就只列錯的選項，還沒出來全部都列，不然少的那一個就是答案。said()：現在正在說明的那個錯的選項。
// picked()：讀者選的是第幾個，不知道是 null；跟著回報一起送，只按一下的回報靠它看得出線索。
// 按一下就送出去了；原因和補充是送出之後才問的，不說也算數。
function entry(store, q) {
  const name = `rp-${++serial}`, root = el('div', { className: 'rp' });
  const k = `${q.page}.${q.id}`;
  let sent = waiting()[k] ?? anons()[k] ?? null;   // 這一題現在的那一筆（送到了，或記在這個瀏覽器等登入）

  const link = (text, fn) => { const b = el('button', { type: 'button', className: 'rp-link', textContent: text }); b.addEventListener('click', fn); return b; };
  const say = (text, ...more) => { const p = el('p', { className: 'rp-say' }, el('span', { textContent: text }), ...more); p.setAttribute('role', 'status'); return p; };
  const show = (...kids) => { root.replaceChildren(...kids); (q.shown ?? ((n) => n.scrollIntoView({ block: 'nearest', behavior: 'instant' })))(root); };
  const stuck = (again) => show(say('現在送不出去，晚一點再試。', link('再試一次', again)));
  const held = () => !!waiting()[k];
  // 帳號面板聽到外面的點擊會收起來（account.js），所以這一下不往上傳
  const login = () => link('登入', (ev) => { ev.stopPropagation(); window.dispatchEvent(new Event('account:open')); });
  const got = (...more) => (held() ? say('記下了，登入後會自動送出。', login(), ...more) : say('收到了，謝謝。', ...more));

  function closed(focus = false) {
    const b = sent ? link(bare(sent) ? '說說哪裡不好' : '修改', () => form(sent)) : el('button', { type: 'button', className: 'rp-btn' });
    if (!sent) { b.innerHTML = FLAG; b.append('覺得這題不好'); b.addEventListener('click', tap); }
    root.replaceChildren(sent ? got(b, back()) : b);
    if (focus) (q.after?.() ?? b).focus({ preventScroll: true });
  }
  // 存起來：登入了記在帳號底下；沒登入就匿名送，送不進去才記在這個瀏覽器等登入
  async function save(row) {
    row.pick = q.picked?.() ?? sent?.pick ?? null;
    if (!(await signedIn(store))) {
      const ref = anons()[k]?.ref ?? crypto.randomUUID();
      if (store.reportAnon && await store.reportAnon({ ...row, ref })) { keep(k, { ...row, ref }); wait(row, true); }
      else if (!wait(row)) throw new Error('這個瀏覽器不能存資料');
      sent = row;
      return;
    }
    const had = await sentOn(store, q.page);
    if (!had || !(await store.report(row))) throw new Error('資料表還沒建');
    wait(row, true);
    await dropAnon(store, k).catch((e) => console.error('[report]', e));   // 登入前匿名送過同一題：換成這一筆，不算兩次
    sent = had[q.id] = row;     // 「再來一次」的那一張卡是同一題，打開要看得到剛才送的
  }
  async function tap() {
    const b = root.querySelector('.rp-btn');
    if (b) b.disabled = true;
    try {
      const had = (await signedIn(store)) ? (await sentOn(store, q.page))?.[q.id] : null;
      if (had) sent = had;      // 以前回報過：打開那一筆，不蓋掉
      else await save({ page: q.page, id: q.id, kind: 'other', opt: null, note: '' });
      form(sent);
    } catch (err) { console.error('[report]', err); stuck(tap); }
  }
  // 按錯了收得回來。「收回」就出現在剛剛按的位置，連點兩下的第二下會按到它，所以剛出現的那一下不算
  const back = (born = performance.now()) => (store.unreport ? link('收回', async (e) => {
    if (performance.now() - born < 700) return;
    e.currentTarget.disabled = true;
    try {
      const row = { page: q.page, id: q.id };
      if (await signedIn(store)) { await store.unreport(row); const had = await sentOn(store, q.page); if (had) delete had[q.id]; }
      await dropAnon(store, k);
      wait(row, true);
      sent = null;
      closed(true);
    } catch (err) { console.error('[report]', err); stuck(() => closed()); }
  }) : null);

  function form(was) {
    const list = q.done() ? q.options.filter((o) => !o.ok) : q.options, said = q.said();
    let kind = bare(was) ? null : was.kind, opt = was.opt ?? (list.some((o) => o.i === said) ? said : null);
    const radio = (group, value, on, text, pick) => {
      const r = el('input', { type: 'radio', name: `${name}-${group}`, value, checked: on });
      r.addEventListener('change', pick);
      return el('label', {}, r, text);
    };
    const opts = el('div', { className: 'rp-opts', hidden: kind !== 'opt' }, el('p', { textContent: '哪一個？' }),
      ...list.map((o) => radio('opt', String(o.i), opt === o.i, put(el('span'), `${o.key ? `${o.key}　` : ''}${clip(o.t)}`), () => { opt = o.i; })));
    opts.setAttribute('role', 'group');
    opts.setAttribute('aria-label', '哪一個選項');
    const note = el('textarea', { className: 'rp-note', rows: 2, maxLength: NOTE_MAX, placeholder: '用自己的話說（選填）', value: was.note ?? '' });
    note.setAttribute('aria-label', '用自己的話說（選填）');
    const send = el('button', { type: 'submit', className: 'rp-send', textContent: '補上' });
    const ready = () => { send.disabled = !kind && !note.value.trim(); };
    note.addEventListener('input', ready);
    ready();
    const fail = el('p', { className: 'rp-say', hidden: true });
    fail.setAttribute('role', 'status');
    const kinds = el('fieldset', {}, el('legend', { textContent: '哪裡不好？不說也可以。' }));
    for (const [k, text] of KINDS) {
      kinds.append(radio('kind', k, kind === k, text, () => { kind = k; opts.hidden = k !== 'opt'; ready(); }));
      if (k === 'opt') kinds.append(opts);
    }
    const box = el('form', { className: 'rp-form' }, got(back()), kinds, note, el('p', { className: 'rp-with', textContent: `${anons()[k] ? '你沒登入，這一筆是匿名的。' : ''}會附上你這題選了哪個選項。` }), el('div', { className: 'rp-acts' }, send, link('關掉', () => closed(true))), fail);
    box.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (send.disabled) return;
      const k = kind ?? 'other';
      send.disabled = true; fail.hidden = true;
      try {
        await save({ page: q.page, id: q.id, kind: k, opt: k === 'opt' ? opt : null, note: note.value.trim().slice(0, NOTE_MAX) });
        closed(true);
      } catch (err) {
        console.error('[report]', err);
        send.disabled = false; fail.hidden = false; fail.textContent = '現在送不出去，晚一點再試。';   // 表單留著，寫的字不會不見
      }
    });
    show(box);
    (kinds.querySelector(':scope > label > input:checked') ?? kinds.querySelector('input')).focus({ preventScroll: true });   // 原因的那一排；「哪一個」收著的時候聚焦不到
  }
  closed();
  if (sent) flush(store).then(() => { if (!root.querySelector('.rp-form') && sent && !held()) closed(); });   // 登入回來：等送到了，把「記下了」換成「收到了」
  return root;
}

// 連續模式：一張題目卡掛一個。重複呼叫不會掛第二個。
export async function attach(host, q) {
  const store = await open();
  if (!store || host.querySelector(':scope > .rp')) return null;
  return host.appendChild(entry(store, q));
}

// 課文頁：題目是內容站的 app.js 畫的，這裡自己找。答過的選擇題（這次點過，或以前有紀錄）下面加入口；還沒答的，點了選項才加。
export async function watch() {
  const page = document.querySelector('main')?.dataset.lecture, src = document.getElementById('quiz');
  if (!page || !src || !document.querySelector('.ksq-choice')) return;
  // 彙總頁〈被回報的題〉連過來的是 #q-題號。內容站會打開那一塊小測、捲過去，但題幹剛好被頂列蓋住（.ksq-item 沒有 scroll-margin）：往下讓一點
  try {
    const hit = /^#q-/.test(location.hash) && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    const gap = hit && hit.getBoundingClientRect().top - (document.querySelector('.topbar')?.getBoundingClientRect().bottom ?? 0) - 40;
    if (hit && gap < 0 && gap > -200) scrollBy({ top: gap, behavior: 'instant' });
  } catch { /* 網址的 # 後面不是合法的字：不管它 */ }
  let bank;
  try { bank = new Map((JSON.parse(src.textContent).unit ?? []).filter((u) => u.choices).map((u) => [u.id, u])); } catch { return; }
  const store = await open();
  if (!store) return;
  flush(store);     // 登入回來，把沒登入時按的送出去
  const stored = (id) => { try { return localStorage.getItem(`${PREFIX}${page}.${id}.v`) !== null; } catch { return false; } };
  const shownAs = (t) => put(el('span'), t).textContent;   // 按鈕上的字是排過版的（根號、上下標），照同一套規則比
  const which = (b, u) => u.choices.findIndex((c) => (b.getAttribute('aria-label') ?? b.textContent) === (b.hasAttribute('aria-label') ? c.t : shownAs(c.t)));
  const first = new Map();   // 這次打開頁面，每一題第一下選的是第幾個
  function add(li) {
    const u = bank.get(li.id.slice(2));
    if (!u || li.querySelector(':scope > .rp')) return;
    if (!li.querySelector('.ksq-opt.is-right, .ksq-opt.is-wrong') && !stored(u.id)) return;
    // 畫面上的選項是洗過牌的：一個一個對回題庫裡的第幾個；對不起來就照題庫的順序列
    const buttons = [...li.querySelectorAll('.ksq-opts .ksq-opt')];
    const at = buttons.map((b) => which(b, u));
    const order = new Set(at).size === u.choices.length && !at.includes(-1) ? at : u.choices.map((_, i) => i);
    attach(li, {
      page, id: u.id,
      options: order.map((i) => ({ i, t: u.choices[i].t, ok: !!u.choices[i].ok })),
      done: () => !!li.querySelector('.ksq-opt.is-right'),
      said: () => { const n = buttons.findIndex((b) => b.classList.contains('is-said')); return n < 0 || at[n] < 0 ? null : at[n]; },
      picked: () => first.get(u.id) ?? null,
    });
  }
  document.querySelectorAll('.ksq-choice').forEach(add);
  document.addEventListener('click', (e) => {
    const li = e.target.closest?.('.ksq-choice'), b = li && e.target.closest('.ksq-opt');
    if (!b) return;
    const u = bank.get(li.id.slice(2)), n = u ? which(b, u) : -1;
    if (n >= 0 && !first.has(u.id)) first.set(u.id, n);
    add(li);
  });
}
