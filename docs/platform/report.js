// 回報這題：讀者覺得某一題選擇題怪怪的，作答之後在題目下面按一下送進來；管理者在彙總頁看（README〈回報這題〉）。
// 課文頁由 account.js 載入（watch：自己找到頁面上答過的題），連續模式由 run.js 載入（attach：一張題目卡掛一個）。
// 登入沒開、或 store 還沒有回報的函式（舊的 dev server），就什麼都不加。讀題的畫面要安靜：沒作答前不出現，沒有圖示、顏色、動畫。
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
      const css = el('link', { rel: 'stylesheet', href: new URL('./report.css?v=1', import.meta.url).href });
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

let serial = 0;
// host：題目的那一塊，入口加在它的最後。q：{ page, id, options: [{ i, t, ok, key }], done(), said(), after(), shown(node) }
// options 照畫面上的順序；i 是題庫 choices 裡的第幾個（存的就是它），key 是畫面上的代號（連續模式的 A、B、C，課文頁沒有）。
// done()：正解出來了沒；出來了就只列錯的選項，還沒出來全部都列，不然少的那一個就是答案。said()：現在正在說明的那個錯的選項。
function entry(store, q) {
  const name = `rp-${++serial}`, root = el('div', { className: 'rp' });
  let sent = null;   // 這一次送出去的那一筆

  const link = (text, fn) => { const b = el('button', { type: 'button', className: 'rp-link', textContent: text }); b.addEventListener('click', fn); return b; };
  const say = (text, ...more) => { const p = el('p', { className: 'rp-say' }, text, ...more); p.setAttribute('role', 'status'); return p; };
  const show = (...kids) => { root.replaceChildren(...kids); (q.shown ?? ((n) => n.scrollIntoView({ block: 'nearest', behavior: 'instant' })))(root); };
  function closed(focus = false) {
    const b = link(sent ? '修改' : '回報這題', start);
    root.replaceChildren(sent ? say('收到了，謝謝。', b) : b);
    if (focus) (q.after?.() ?? b).focus({ preventScroll: true });
  }
  async function start(e) {
    e.currentTarget.disabled = true;
    try {
      const user = store.maybeSignedIn() ? await store.user() : null;
      if (!user?.id) {
        // 帳號面板聽到外面的點擊會收起來（account.js），所以這一下不往上傳
        const b = link('登入', (ev) => { ev.stopPropagation(); window.dispatchEvent(new Event('account:open')); });
        return show(say('登入後才能回報。', b));
      }
      const had = await sentOn(store, q.page);
      if (!had) return show(say('現在送不出去，晚一點再試。', link('再試一次', start)));   // 資料表還沒建（README〈回報這題〉）
      form(sent ?? had[q.id] ?? null);
    } catch (err) {
      console.error('[report]', err);
      show(say('現在送不出去，晚一點再試。', link('再試一次', start)));
    }
  }
  function form(was) {
    const list = q.done() ? q.options.filter((o) => !o.ok) : q.options, said = q.said();
    let kind = was?.kind ?? null, opt = was?.opt ?? (list.some((o) => o.i === said) ? said : null);
    const radio = (group, value, on, text, pick) => {
      const r = el('input', { type: 'radio', name: `${name}-${group}`, value, checked: on });
      r.addEventListener('change', pick);
      return el('label', {}, r, text);
    };
    const opts = el('div', { className: 'rp-opts', hidden: kind !== 'opt' }, el('p', { textContent: '哪一個？' }),
      ...list.map((o) => radio('opt', String(o.i), opt === o.i, put(el('span'), `${o.key ? `${o.key}　` : ''}${clip(o.t)}`), () => { opt = o.i; })));
    opts.setAttribute('role', 'group');
    opts.setAttribute('aria-label', '哪一個選項');
    const note = el('textarea', { className: 'rp-note', rows: 2, maxLength: NOTE_MAX, placeholder: '補充（選填）', value: was?.note ?? '' });
    note.setAttribute('aria-label', '補充（選填）');
    const send = el('button', { type: 'submit', className: 'rp-send', textContent: '送出', disabled: !kind });
    const fail = el('p', { className: 'rp-say', hidden: true });
    fail.setAttribute('role', 'status');
    const kinds = el('fieldset', {}, el('legend', { textContent: '這一題哪裡怪？' }));
    for (const [k, text] of KINDS) {
      kinds.append(radio('kind', k, kind === k, text, () => { kind = k; opts.hidden = k !== 'opt'; send.disabled = false; }));
      if (k === 'opt') kinds.append(opts);
    }
    const box = el('form', { className: 'rp-form' }, kinds, note, el('div', { className: 'rp-acts' }, send, link('取消', () => closed(true))), fail);
    box.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!kind || send.disabled) return;
      const row = { page: q.page, id: q.id, kind, opt: kind === 'opt' ? opt : null, note: note.value.trim().slice(0, NOTE_MAX) };
      send.disabled = true; fail.hidden = true;
      try {
        if (!(await store.report(row))) throw new Error('資料表還沒建');
        sent = row;
        (await sentOn(store, q.page))[q.id] = row;    // 「再來一次」的那一張卡是同一題，打開要看得到剛才送的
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
  if (!(await open())) return;
  const stored = (id) => { try { return localStorage.getItem(`${PREFIX}${page}.${id}.v`) !== null; } catch { return false; } };
  const shownAs = (t) => put(el('span'), t).textContent;   // 按鈕上的字是排過版的（根號、上下標），照同一套規則比
  function add(li) {
    const u = bank.get(li.id.slice(2));
    if (!u || li.querySelector(':scope > .rp')) return;
    if (!li.querySelector('.ksq-opt.is-right, .ksq-opt.is-wrong') && !stored(u.id)) return;
    // 畫面上的選項是洗過牌的：一個一個對回題庫裡的第幾個；對不起來就照題庫的順序列
    const buttons = [...li.querySelectorAll('.ksq-opts .ksq-opt')];
    const at = buttons.map((b) => u.choices.findIndex((c) => (b.getAttribute('aria-label') ?? b.textContent) === (b.hasAttribute('aria-label') ? c.t : shownAs(c.t))));
    const order = new Set(at).size === u.choices.length && !at.includes(-1) ? at : u.choices.map((_, i) => i);
    attach(li, {
      page, id: u.id,
      options: order.map((i) => ({ i, t: u.choices[i].t, ok: !!u.choices[i].ok })),
      done: () => !!li.querySelector('.ksq-opt.is-right'),
      said: () => { const n = buttons.findIndex((b) => b.classList.contains('is-said')); return n < 0 || at[n] < 0 ? null : at[n]; },
    });
  }
  document.querySelectorAll('.ksq-choice').forEach(add);
  document.addEventListener('click', (e) => { const li = e.target.closest?.('.ksq-choice'); if (li && e.target.closest('.ksq-opt')) add(li); });
}
