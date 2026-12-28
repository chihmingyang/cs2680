// 彙總頁：只有管理者拿得到數字（資料庫的 admin_stats 檢查，不是這一頁檢查）。
import { config } from './config.js';
import { makeStore } from './store.js';
import { bankOf, groups, places, worst } from './admin-data.js';
import { put } from './qtext.js';

const LIST = 20;   // 最多人錯的題，一次列幾題
const box = document.getElementById('ad-body');
const store = config.store || (config.url && config.key ? makeStore(config) : null);

function el(tag, props = {}, ...kids) {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids);
  return n;
}
const button = (text, fn) => { const b = el('button', { type: 'button', className: 'ad-btn', textContent: text }); b.addEventListener('click', fn); return b; };
const say = (text, ...more) => box.replaceChildren(el('p', { className: 'ad-say', textContent: text }), ...more);
const percent = (x) => `${Math.round(x * 100)}%`;

function summary({ all, new7, started, active7 }) {
  const item = (n, label) => el('div', {}, el('dt', { textContent: label }), el('dd', { textContent: n }));
  return el('dl', { className: 'ad-sum' },
    item(all, `人註冊，近 7 天多 ${new7} 人`), item(started, '人做過題'), item(all - started, '人註冊後還沒做題'), item(active7, '人近 7 天有答題'));
}

function lessons(list, started) {
  const head = el('tr', {}, ...['堂', '做過的人', '平均做了', '停在這裡'].map((t, i) => el('th', { scope: 'col', textContent: t, className: i === 1 ? 'ad-people' : '' })));
  const table = el('table', { className: 'ad-table' }, el('thead', {}, head));
  for (const g of list) {
    const body = el('tbody', {}, el('tr', { className: 'ad-group' }, el('th', { scope: 'rowgroup', colSpan: 4, textContent: g.title })));
    for (const r of g.rows.filter((x) => x.people)) {
      const bar = el('span', { className: 'ad-bar' }, el('i'), String(r.people));
      bar.style.setProperty('--w', percent(r.people / started));
      body.append(el('tr', {}, el('th', { scope: 'row', textContent: r.title }), el('td', {}, bar),
        el('td', { textContent: r.share === null ? '–' : percent(r.share) }), el('td', { textContent: r.last })));
    }
    const none = g.rows.filter((x) => !x.people).map((x) => x.title);
    if (none.length) body.append(el('tr', { className: 'ad-none' }, el('td', { colSpan: 4, textContent: `還沒有人做：${none.join('、')}` })));
    table.append(body);
  }
  return el('section', {}, el('h2', { textContent: '各堂' }),
    el('p', { className: 'ad-note', textContent: '「平均做了」是做過這一堂的人，平均做完幾成的小測。「停在這裡」是最近一次答題在這一堂的人，包含還在做的。' }), table);
}

// 題目的文字只在內容站的頁面裡，用到哪一堂才去拿哪一堂。
const books = new Map();
function book(page) {
  if (!books.has(page)) books.set(page, (async () => {
    const r = await fetch(new URL(`../${page}.html`, import.meta.url));
    const quiz = JSON.parse(/<script type="application\/json" id="quiz">([\s\S]*?)<\/script>/.exec(await r.text())[1]);
    return new Map([...quiz.unit, ...(quiz.chapter_exam ?? [])].map((u) => [u.id, u.q]));
  })().catch((e) => { console.error('[admin]', page, e); return new Map(); }));
  return books.get(page);
}
function missed(list, pages, few) {
  const ol = el('ol', { className: 'ad-miss' }), sec = el('section', {}, el('h2', { textContent: '最多人錯的題' }));
  if (!list.length) {
    sec.append(el('p', { className: 'ad-note', textContent: `還沒有可以列的題：一題至少要有 ${few} 個人做過才列。` }));
    return sec;
  }
  // 連到那一節的開頭：直接連 #q-題號，打開後題幹會被頂列蓋住（2026-12-28 用 Chrome 試過）
  const item = (q) => {
    const text = el('p', { textContent: '…' });
    book(q.page).then((b) => { text.textContent = ''; put(text, b.get(q.id) ?? `題號 ${q.id}（題目載入失敗）`); });
    return el('li', {}, el('div', { className: 'ad-rate' }, el('b', { textContent: percent(q.miss / q.people) }), el('span', { textContent: `${q.people} 人裡 ${q.miss} 人錯` })),
      el('div', { className: 'ad-q' }, text, el('a', { href: q.exam ? `exam.html?p=${q.page}&c=${q.from}` : `../${q.page}.html#${q.from}`, textContent: `${pages[q.page]}〈${q.title}〉` })));
  };
  const more = button('', () => step());
  const step = () => {
    ol.append(...list.slice(ol.children.length, ol.children.length + LIST).map(item));
    const left = list.length - ol.children.length;
    more.hidden = !left;
    more.textContent = `再列 ${Math.min(left, LIST)} 題（還有 ${left} 題）`;
  };
  step();
  sec.append(el('p', { className: 'ad-note', textContent: `一題至少要有 ${few} 個人做過才列。對錯看的是每個人最近一次做這題時，第一下選的答案。` }), ol, more);
  return sec;
}

async function load() {
  say('載入中…');
  try {
    const user = await store.user();
    if (!user) return say('要用管理者的帳號登入才看得到。', button('用 Google 登入', () => store.signIn()));
    const data = await (await fetch(new URL('./course-data.json', import.meta.url))).json();
    const where = places(data.nodes), bank = bankOf(where, data.pages);
    let stats;
    try { stats = await store.stats(bank); } catch (e) {
      if (e.code === '42501') return say(`${user.email} 不是管理者，看不到這一頁的數字。`, el('p', {}, el('a', { href: 'me.html', textContent: '回到我的學習' })));
      if (e.code === 'PGRST202') return say('資料庫還沒有彙總的函式：要先在 Supabase 跑 20261228120000_admin_stats.sql。');
      throw e;
    }
    box.replaceChildren(summary(stats.people), lessons(groups(data, bank, stats), stats.people.started), missed(worst(where, stats), data.pages, stats.few));
  } catch (e) {
    console.error('[admin]', e);
    say('連不上資料庫，數字拿不到。', button('再試一次', load));
  }
}

if (store) {
  import('./account.js').catch((e) => console.error('[admin]', e));   // 頂列的帳號按鈕：換帳號、登出
  if (store.maybeSignedIn()) load();
  else say('要用管理者的帳號登入才看得到。', button('用 Google 登入', () => store.signIn()));
} else say('登入還沒開，這一頁沒有資料。');
