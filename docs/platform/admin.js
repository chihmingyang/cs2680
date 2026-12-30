// 彙總頁：只有管理者拿得到數字（資料庫的 admin_stats 檢查，不是這一頁檢查）。
import { config } from './config.js';
import { makeStore } from './store.js';
import { bankOf, groups, places, pack, reported, worst } from './admin-data.js';
import { put } from './qtext.js';
import { KINDS } from './report.js?v=4';      // 原因的字和讀者看到的同一份。?v= 和 account.js、run.js、exam.js 引的要同一個數字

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
    return new Map([...quiz.unit, ...(quiz.chapter_exam ?? [])].map((u) => [u.id, u]));
  })().catch((e) => { console.error('[admin]', page, e); return new Map(); }));
  return books.get(page);
}

// 被回報的題（README〈回報這題〉）：讀者作答之後按「覺得這題不好」送來的。rows 是 null：資料庫還沒有這張表；undefined：這次沒拿到。
function flagged(rows, where, pages, stats, full) {
  const sec = el('section', {}, el('h2', { textContent: '被回報的題' }));
  const note = (text) => { sec.append(el('p', { className: 'ad-note', textContent: text })); return sec; };
  if (rows === null) return note('資料庫還沒有回報的資料表：要先在 Supabase 跑 20261229000000_reports.sql。');
  if (rows === undefined) return note('回報這次沒拿到，重新整理再試一次。');
  const list = reported(where, rows), total = list.reduce((n, g) => n + g.n, 0), kinds = { ...Object.fromEntries(KINDS), other: '其他／沒說原因' };
  // 給 Claude 的那一包也放在頁面上（#ad-pack）：Claude 開這一頁時直接讀它，不必複製
  const text = pack(rows, stats, full), area = el('textarea', { id: 'ad-pack', className: 'ad-copy', readOnly: true, hidden: true, rows: 6, value: text });
  area.setAttribute('aria-label', '給 Claude 的回報資料');
  sec.append(area);
  const hits = Object.entries(full ?? {}).sort().reverse();
  if (hits.length) note(`匿名回報撞到上限：${hits.slice(0, 5).map(([d, n]) => `${d} 擋掉 ${n} 次`).join('、')}。上限是 24 小時 50 筆，要不要調看 README〈回報這題〉。`);
  if (!list.length) return note('還沒有人回報。讀者作答之後，題目下面有一顆「覺得這題不好」。');
  const anon = rows.filter((r) => r.anon).length;
  note(`${list.length} 題，共 ${total} 筆${anon ? `，其中 ${anon} 筆是沒登入的人送的` : ''}。讀者作答之後按「覺得這題不好」送來的，一筆就列；看不到是誰送的。題目改好之後，舊的回報還會留在這裡，看日期分辨。`);
  const copy = button('複製給 Claude', async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch (e) {
      // 瀏覽器不給寫剪貼簿：退回「選起來再複製」的老方法；再不行就把字留在畫面上，自己選起來複製
      console.error('[admin]', e);
      area.hidden = false; area.select();
      try { ok = document.execCommand('copy'); } catch { ok = false; }
      area.hidden = ok;
    }
    copy.textContent = ok ? '複製好了' : '複製不了，下面的字自己選起來複製';
    setTimeout(() => { copy.textContent = '複製給 Claude'; }, 2500);
  });

  const count = (o, name) => Object.entries(o).map(([k, n]) => `${name(k)} ${n} 筆`).join('、');
  const item = (g) => {
    const text = el('p', { textContent: '…' }), which = el('p', { className: 'ad-fact', hidden: true });
    book(g.page).then((b) => {
      text.textContent = ''; put(text, b.get(g.id)?.q ?? `題號 ${g.id}（題目載入失敗）`);
      // 正解還沒出來時表單列的是全部的選項，所以被指的也可能是正解：標出來，不然看起來像在說錯的選項
      const list = (label, o) => (Object.keys(o).length ? [label, ...Object.entries(o).flatMap(([i, n], at) => { const c = b.get(g.id)?.choices?.[i]; return [at ? '、' : '', put(el('b'), `「${c?.t ?? `第 ${Number(i) + 1} 個`}」`), `${c?.ok ? '（這是正解）' : ''} ${n} 筆`]; }), '。'] : []);
      which.append(...list('被指的選項：', g.opts), ...list('他們選的：', g.picks));
      which.hidden = !which.childNodes.length;
    });
    const notes = g.items.filter((r) => r.note).map((r) => el('p', {}, r.note, el('span', { textContent: `${kinds[r.kind] ?? r.kind}・${r.day}` })));
    return el('li', {}, el('div', { className: 'ad-rate' }, el('b', { textContent: `${g.n} 筆` }), el('span', { textContent: `最近 ${g.last}` })),
      el('div', { className: 'ad-q' }, text,
        // 連到那一題（#q-題號）：題幹會不會被頂列蓋住，由 report.js 的 watch 在那一頁處理
        el('p', { className: 'ad-at' }, el('a', { href: g.exam ? `exam.html?p=${g.page}&c=${g.from}` : `../${g.page}.html#q-${g.id}`, textContent: `${pages[g.page]}〈${g.title}〉` }), el('span', { className: 'ad-id', textContent: `題號 ${g.id}` })),
        el('p', { className: 'ad-fact', textContent: `原因：${count(g.kinds, (k) => kinds[k] ?? k)}` }), which,
        ...(notes.length ? [el('div', { className: 'ad-notes' }, ...notes)] : [])));
  };
  sec.append(copy, el('ol', { className: 'ad-miss' }, ...list.map(item)));
  return sec;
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
    book(q.page).then((b) => { text.textContent = ''; put(text, b.get(q.id)?.q ?? `題號 ${q.id}（題目載入失敗）`); });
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
    // 回報另外拿：拿不到不影響上面的數字。舊的 store 沒有這個函式，當作資料表還沒建
    const flags = store.reports ? store.reports(bank).catch((e) => { if (e.code !== '42501') console.error('[admin]', e); return undefined; }) : null;
    const full = store.anonFull ? store.anonFull().catch((e) => { if (e.code !== '42501') console.error('[admin]', e); return null; }) : null;
    let stats;
    try { stats = await store.stats(bank); } catch (e) {
      if (e.code === '42501') return say(`${user.email} 不是管理者，看不到這一頁的數字。`, el('p', {}, el('a', { href: 'me.html', textContent: '回到我的學習' })));
      if (e.code === 'PGRST202') return say('資料庫還沒有彙總的函式：要先在 Supabase 跑 20261228120000_admin_stats.sql。');
      throw e;
    }
    box.replaceChildren(summary(stats.people), flagged(await flags, where, data.pages, stats, await full), lessons(groups(data, bank, stats), stats.people.started), missed(worst(where, stats), data.pages, stats.few));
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
