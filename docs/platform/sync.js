// 同步：把 localStorage 和雲端對齊。網路斷了就留在瀏覽器，下次開任何一頁再補送。
import { dayOf } from './day.js';
import { PREFIX, scan, write, merge, same, dirtyIds, pageOf } from './merge.js?v=2';
import { AT, lastOf, noteAt, readAt } from './where.js';

const BASE = 'cs2680.sync.base';
const OWNER = 'cs2680.sync.owner';
const SLACK = 120000;   // 自己剛答的題，雲端記的時間會晚一點（等一秒才存，兩邊的時鐘也不會剛好一樣）：差兩分鐘以上才算別台裝置比較新

// currentPage 是目前這一堂；'*' 是進度頁和連續模式，要全部的紀錄：第一次拿全部，之後只對有動過的那幾堂（連續模式每答一題就存一次）。
export function createSync(storage, store, currentPage) {
  let all = currentPage === '*';
  const readBase = () => { try { return JSON.parse(storage.getItem(BASE)) || {}; } catch { return {}; } };
  const saveBase = (b) => storage.setItem(BASE, JSON.stringify(b));

  function clear() {
    const keys = [];
    for (let i = 0; i < storage.length; i++) keys.push(storage.key(i));
    keys.filter((k) => k && (k.startsWith(PREFIX) || k === BASE || k === OWNER || k === AT)).forEach((k) => storage.removeItem(k));
  }

  // 同一個瀏覽器換了人：前一個人的紀錄不能併進這個人的帳號。
  function claim(userId) {
    const owner = storage.getItem(OWNER);
    if (owner && owner !== userId) clear();
    storage.setItem(OWNER, userId);
  }

  const pending = () => dirtyIds(readBase(), scan(storage)).length;

  // 回傳這一頁的紀錄有沒有被雲端改到（有的話畫面要重新整理）。
  async function run() {
    const base = readBase(), local = scan(storage);
    const pages = new Set(dirtyIds(base, local).map(pageOf));
    if (currentPage && currentPage !== '*') pages.add(currentPage);
    const whole = all;
    if (!pages.size && !whole) return false;
    const only = (o) => Object.fromEntries(Object.entries(o).filter(([id]) => whole || pages.has(pageOf(id))));
    const server = await store.pull(whole ? null : [...pages]);
    if (whole) {      // 在別台裝置做得比較晚：「下一步」跟著換過去
      const last = lastOf(server), mine = readAt(storage);
      if (last && last.t > (mine?.t ?? 0) + SLACK) noteAt(storage, last.q, { t: last.t });
    }
    const next = merge(only(base), only(local), server);

    const push = Object.keys(next).filter((id) => !same(next[id], server[id]));
    if (push.length) await store.push(push.map((id) => ({ id, ...next[id] })));

    // 等網路的時候讀者可能又答了題：只蓋掉這段時間沒動過的，動過的留到下一輪。
    const now = scan(storage), newBase = readBase();
    let changed = false;
    for (const [id, rec] of Object.entries(next)) {
      const untouched = same(now[id], local[id]);
      // 讀者剛改過、又還沒看到雲端的版本：base 不動，下一輪才看得出兩邊都改過。
      if (!untouched && !same(rec, local[id])) continue;
      if (same(rec, { result: null, draft: null })) delete newBase[id];
      else newBase[id] = rec;
      if (untouched && !same(now[id], rec)) {
        write(storage, id, rec);
        // 別台裝置答錯的：哪一天錯的，看雲端那一列最後改的時間
        if (rec.result === 'miss' && server[id]?.result === 'miss' && server[id].at) storage.setItem(`${PREFIX}${id}.d`, dayOf(Date.parse(server[id].at)));
        if (currentPage === '*' || pageOf(id) === currentPage) changed = true;
      }
    }
    saveBase(newBase);
    all = false;
    return changed;
  }

  let running = null, again = false;
  function sync() {
    if (running) { again = true; return running; }
    running = (async () => {
      let changed = false;
      try {
        do { again = false; changed = (await run()) || changed; } while (again);
      } finally { running = null; }
      return changed;
    })();
    return running;
  }
  return { sync, claim, clear, pending };
}
