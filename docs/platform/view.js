// 「我的學習」的主圖用哪一版。讀者一律是星盤（disc3d.js，2026-12-29 從球改過來）；管理者多一列開關，可以換成球（stars3d.js）。
// 誰是管理者由資料庫回答（store.isAdmin → private.admins，README〈管理者〉）。這裡管的只是開關出不出現：兩版的程式都是公開的檔案，沒有要保密的東西。
// 介面和 stars3d.js 一樣，me.js 只換 import 那一行。連續模式點亮的那一刻也問這裡（mapNow），兩邊看到的才是同一種圖。
import { config } from './config.js';
import { el } from './tree.js';
import { makeStars as makeDisc } from './disc3d.js?v=1';

const VIEW = 'cs2680.me.view';      // 管理者上次選的那一版
const ROLE = 'cs2680.me.admin';     // 這個瀏覽器上次確認過是管理者的帳號。只用來開場就畫對版本，每次打開都會再問一次資料庫
// 第一個是所有人的預設，直接打包在頁面裡；其他的選了才下載
export const VIEWS = [
  { id: 'disc', name: '星盤' },
  { id: 'globe', name: '球體', load: () => import('./stars3d.js?v=10') },
];
// 開場畫哪一版：上次確認過是管理者、而且選過別版，才不是星盤
export const startView = (saved, wasAdmin) => (wasAdmin && VIEWS.some((v) => v.load && v.id === saved) ? saved : VIEWS[0].id);

const LOGIN = !!(config.store || (config.url && config.key));
const read = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const forget = () => { try { localStorage.removeItem(ROLE); localStorage.removeItem(VIEW); } catch { /* 存不了就算了 */ } };
let store = null;
const getStore = () => (store ??= config.store ? Promise.resolve(config.store) : import('./store.js').then((m) => m.makeStore(config)));
// account.js 確認登入之後會發 account 事件，可能比課程清單早到，所以一載入就聽著
let user = null, tell = null;
if (LOGIN) globalThis.addEventListener?.('account', (e) => { user = e.detail.user; tell?.(); });

// 拿那一版的程式。已經登出、或載不到，就用星盤
async function maker(id) {
  if (id === VIEWS[0].id) return makeDisc;
  try {
    const [mod, s] = await Promise.all([VIEWS.find((v) => v.id === id).load(), getStore()]);
    if (s.maybeSignedIn()) return mod.makeStars;
    forget();
  } catch (e) { console.error('[view]', e); }
  return makeDisc;
}
const viewNow = () => startView(read(VIEW), LOGIN && read(ROLE));
// 連續模式（run.js）：和「我的學習」現在用的同一版，只有圖，沒有管理者那一列
export const mapNow = () => maker(viewNow());

export function makeStars(root, course, handlers) {
  const now = viewNow(), hero = root.parentElement;
  const fresh = new Set();      // 換版的程式還沒載完時，等著用動畫點亮的星
  let stars = null, last = null, held = null, ready = null, bar = null, asked = null;

  if (now === VIEWS[0].id) stars = makeDisc(root, course, handlers);
  else ready = (async () => {
    stars = (await maker(now))(root, course, handlers);
    if (last) stars.update(last[0], last[1], last[2], fresh);
    if (held) stars.hold(held);
  })();

  // 換一版就重新載入這一頁：每一版都會接手整個第一屏（畫布、區名、拖曳），同一頁只放得下一個
  function choose(id) {
    if (id === now) return;
    try { localStorage.setItem(VIEW, id); } catch { return; }
    for (const b of bar.querySelectorAll('button')) { b.disabled = true; b.setAttribute('aria-pressed', b.dataset.id === id); }
    location.reload();
  }
  function showSwitch() {
    if (bar) return;
    bar = el('div', { className: 'st-view', aria: { role: 'group', label: '主圖用哪一版。這一列只有管理者看得到' } }, el('span', { textContent: '管理者' }),
      ...VIEWS.map((v) => { const b = el('button', { type: 'button', textContent: v.name, data: { id: v.id }, aria: { pressed: v.id === now } }); b.addEventListener('click', () => choose(v.id)); return b; }));
    (hero.querySelector('.st-side > header') ?? hero).append(bar);
  }
  // 登入確認之後才問資料庫；同一個帳號只問一次
  tell = async () => {
    if (!user || asked === user.id) return;
    const who = asked = user.id;
    let admin = false;
    try {
      const s = await getStore();
      if (!s.isAdmin) { asked = null; return; }   // 瀏覽器還留著舊的 store.js：這次先不問
      admin = (await s.isAdmin()) === true;
    } catch (e) {
      console.error('[view]', e);
      asked = null;                               // 連不上：下一次同步完再問
      if (read(ROLE) !== who) return;             // 上次確認過的先照舊，開關在才換得回來
      admin = true;
    }
    if (admin) { try { localStorage.setItem(ROLE, who); } catch { /* 存不了：下次開場先畫星盤 */ } showSwitch(); return; }
    forget();
    if (now !== VIEWS[0].id) location.reload();    // 已經不是管理者：回到星盤
  };
  tell();

  return {
    update(...a) { if (stars) return stars.update(...a); last = a; for (const id of a[3] ?? []) fresh.add(id); },
    light() { return stars ? stars.light() : ready.then(() => stars.light()); },
    hold(id) { held = id; stars?.hold(id); },
  };
}
