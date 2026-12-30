// 內容站每一頁載入這個檔：頂列多一個帳號按鈕，登入後答題紀錄跟著帳號走。
// 沒登入時什麼都不變，紀錄照舊只存在瀏覽器。
import { config } from './config.js';
import { makeStore } from './store.js';
import { createSync } from './sync.js';
import { noteAt } from './where.js';

const bar = document.querySelector('.topbar-inner');
const HASH = 'cs2680.sync.hash';
const TALK = 'cs2680.account.tutor';   // 登入前正在談哪一節
if (bar && (config.store || (config.url && config.key))) start();

function el(tag, props = {}, ...kids) {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids);
  return n;
}

function start() {
  const store = config.store || makeStore(config);
  const main = document.querySelector('main');
  const page = main?.dataset.lecture ?? (main?.hasAttribute('data-me') ? '*' : null);
  const sync = createSync(localStorage, store, page);
  let user = null, status = '', timer = 0, touched = false, needReload = false;

  document.head.append(el('link', { rel: 'stylesheet', href: new URL('./account.css', import.meta.url).href }));
  const btn = el('button', { type: 'button', className: 'theme-btn acct-btn' });
  btn.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><circle cx="8" cy="5.2" r="2.7" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M2.8 14c.5-3 2.5-4.4 5.2-4.4s4.7 1.4 5.2 4.4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';
  const panel = el('div', { className: 'acct-panel', hidden: true, id: 'acct-panel' });
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', '帳號');
  btn.setAttribute('aria-controls', 'acct-panel');
  bar.append(btn, panel);

  const action = (text, fn, cls = '') => {
    const b = el('button', { type: 'button', className: `acct-do ${cls}`, textContent: text });
    b.addEventListener('click', async () => {
      b.disabled = true;
      try { await fn(); } catch (e) { fail(e); }
      b.disabled = false;
    });
    return b;
  };
  function paint() {
    const label = user ? `帳號：${user.email}` : '登入';
    btn.title = label;
    btn.setAttribute('aria-label', label);
    btn.setAttribute('aria-expanded', String(!panel.hidden));
    btn.classList.toggle('is-in', !!user);
    const say = el('p', { className: 'acct-status', textContent: status });
    say.setAttribute('role', 'status');
    if (!user) {
      panel.replaceChildren(
        el('p', { textContent: '登入後，答題紀錄會跟著帳號走，換電腦也在。會存：Google 的 email、名字和大頭照網址，每題的對錯，你寫的答案。' }),
        action('用 Google 登入', signIn, 'is-main'), say,
        el('a', { className: 'acct-more', href: new URL('./privacy.html', import.meta.url).href, textContent: '隱私權說明' }));
      return;
    }
    panel.replaceChildren(el('p', { className: 'acct-who', textContent: user.email }), say);
    if (needReload) panel.append(action('重新整理，看最新紀錄', () => location.reload(), 'is-main'));
    if (page !== '*') panel.append(el('a', { className: 'acct-do', href: new URL('./me.html', import.meta.url).href, textContent: '我的學習' }));
    panel.append(action('登出', signOut));
  }
  function set(text) { status = text; paint(); }
  // 進度頁、連續模式與 tutor 聽這個事件，不必自己問登入狀態。synced：雲端的紀錄已經拿到這個瀏覽器了。
  function tell(synced = false) {
    window.dispatchEvent(new CustomEvent('account', { detail: { user, synced } }));
  }
  function fail(e) { console.error('[account]', e); set('連不上，紀錄先留在這個瀏覽器，之後會自動補存。'); }

  async function signIn() {
    sessionStorage.setItem(HASH, location.hash);
    sessionStorage.setItem(TALK, new URLSearchParams(location.search).get('tutor') ?? '');
    await store.signIn();
  }
  async function signOut() {
    try { await sync.sync(); } catch (e) { console.error('[account]', e); }
    const left = sync.pending();
    if (left && !confirm(`還有 ${left} 題沒存到雲端，現在登出會清掉。還是要登出嗎？`)) return paint();
    await store.signOut();
    sync.clear();          // 共用電腦上，不把紀錄留給下一個人
    location.reload();
  }
  async function save() {
    if (!user) return;
    try {
      const changed = await sync.sync();
      // 畫面上的答案框是舊的：還沒動過就直接重新整理，動過就讓讀者自己決定。
      if (page === '*') tell(true);
      else if (changed && !touched) return location.reload();
      else if (changed) needReload = true;
      set(sync.pending() ? '儲存中…' : '紀錄已存到雲端。');
    } catch (e) { fail(e); }
  }
  function later() {
    touched = true;
    if (!user) return;
    clearTimeout(timer);
    timer = setTimeout(() => { if (sync.pending()) save(); }, 1000);
  }

  btn.addEventListener('click', () => { panel.hidden = !panel.hidden; paint(); });
  document.addEventListener('click', (e) => {
    if (!panel.hidden && !e.composedPath().includes(panel) && !e.composedPath().includes(btn)) { panel.hidden = true; paint(); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) { panel.hidden = true; paint(); btn.focus(); }
  });
  // 題庫寫 localStorage 不會發事件，所以點過、打過字之後比對一次有沒有變。
  const inQuiz = (e) => e.target.closest?.('.ks-quiz');
  document.addEventListener('click', (e) => {
    if (!inQuiz(e)) return;
    later();
    const q = e.target.closest('.ksq-opt')?.closest('.ksq-item')?.id;      // q-<題號>：「下一步」從最後做的那一題往下找
    if (q && page && page !== '*') noteAt(localStorage, `${page}.${q.slice(2)}`);
  });
  document.addEventListener('input', (e) => { if (inQuiz(e)) later(); });
  window.addEventListener('answers:changed', later);   // 章考試交卷、連續模式答題：不在 .ks-quiz 裡
  document.addEventListener('visibilitychange', () => { if (document.hidden && user && sync.pending()) save(); });
  window.addEventListener('online', () => { if (user && sync.pending()) save(); });

  window.addEventListener('account:open', () => { panel.hidden = false; paint(); panel.querySelector('button, a')?.focus(); });

  // 回報這題（report.js）：課文頁答過的選擇題下面多一顆「覺得這題不好」。載不到就沒有，其他照舊。?v= 和 run.js、exam.js、admin.js 引的要同一個數字。
  if (page && page !== '*' && (config.store || config.reports) && document.querySelector('.ksq-choice')) import('./report.js?v=4').then((m) => m.watch()).catch((e) => console.error('[account]', e));

  paint();
  if (store.maybeSignedIn()) (async () => {
    try {
      user = await store.user();
      const hash = sessionStorage.getItem(HASH);
      if (user && hash !== null) {
        sessionStorage.removeItem(HASH);
        if (hash) location.hash = hash;
        const talk = sessionStorage.getItem(TALK);
        sessionStorage.removeItem(TALK);
        if (talk) window.dispatchEvent(new CustomEvent('tutor:open', { detail: talk }));
      }
      if (!user) return paint();
      if (!(await store.invited())) {
        const who = user.email;
        await store.signOut();
        user = null;
        panel.hidden = false;
        return set(`${who} 不在試用名單內。紀錄仍只存在這個瀏覽器。`);
      }
      sync.claim(user.id);
      paint();
      tell();
      await save();
    } catch (e) { fail(e); }
  })();
}
