// 純函式：瀏覽器的紀錄、上次同步的樣子（base）、雲端，三邊怎麼合併。
// localStorage 的格式由內容站的 app.js 決定：cs2680.quiz.<page>.<題號>.v、.a 或 .p
//   .v 第一次選的對錯；.a 寫的字；.p 第一次作答選了第幾個選項（題庫裡的順序，從 0 算），只有標了 adaptive 的題庫會記，寫了就不再改。
export const PREFIX = 'cs2680.quiz.';
const FIELD = { v: 'result', a: 'draft', p: 'pick' };
const PART = { result: 'v', draft: 'a', pick: 'p' };
const FIELDS = Object.keys(PART);
const EMPTY = { result: null, draft: null, pick: null };

export const pageOf = (id) => id.slice(0, id.indexOf('.'));
// 舊的紀錄沒有 pick 這一欄，當成 null
export const same = (a, b) => FIELDS.every((f) => (a?.[f] ?? null) === (b?.[f] ?? null));

export function scan(storage) {
  const out = {};
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (!key || !key.startsWith(PREFIX)) continue;
    const rest = key.slice(PREFIX.length);
    const dot = rest.lastIndexOf('.');
    const id = rest.slice(0, dot);
    const field = FIELD[rest.slice(dot + 1)];
    if (!field || id.indexOf('.') < 1) continue;
    (out[id] ??= { ...EMPTY })[field] = storage.getItem(key);
  }
  return out;
}

export function write(storage, id, rec) {
  for (const field of FIELDS) {
    const key = `${PREFIX}${id}.${PART[field]}`;
    if ((rec[field] ?? null) === null) storage.removeItem(key);
    else storage.setItem(key, rec[field]);
  }
}

export function dirtyIds(base, local) {
  return [...new Set([...Object.keys(base), ...Object.keys(local)])].filter((id) => !same(base[id], local[id]));
}

// 兩邊都改過同一題：對錯和選了哪個以雲端為準；寫的字兩份都留，不丟掉任何一份。
function mergeField(field, b, l, s) {
  if (l === s || s === b) return l;
  if (l === b) return s;
  if (l === null || s === null) return l ?? s;
  if (field !== 'draft') return s;
  if (l.includes(s)) return l;
  if (s.includes(l)) return s;
  return `${s}\n\n—— 另一台電腦上寫的 ——\n${l}`;
}

export function merge(base, local, server) {
  const next = {};
  for (const id of new Set([...Object.keys(base), ...Object.keys(local), ...Object.keys(server)])) {
    const b = base[id] ?? EMPTY, l = local[id] ?? EMPTY, s = server[id] ?? EMPTY;
    next[id] = Object.fromEntries(FIELDS.map((f) => [f, mergeField(f, b[f] ?? null, l[f] ?? null, s[f] ?? null)]));
  }
  return next;
}
