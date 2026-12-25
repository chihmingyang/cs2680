// 純函式：瀏覽器的紀錄、上次同步的樣子（base）、雲端，三邊怎麼合併。
// localStorage 的格式由內容站的 app.js 決定：cs2680.quiz.<page>.<題號>.v 或 .a
export const PREFIX = 'cs2680.quiz.';
const FIELD = { v: 'result', a: 'draft' };
const PART = { result: 'v', draft: 'a' };
const EMPTY = { result: null, draft: null };

export const pageOf = (id) => id.slice(0, id.indexOf('.'));
export const same = (a, b) =>
  (a?.result ?? null) === (b?.result ?? null) && (a?.draft ?? null) === (b?.draft ?? null);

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
  for (const field of ['result', 'draft']) {
    const key = `${PREFIX}${id}.${PART[field]}`;
    if (rec[field] === null) storage.removeItem(key);
    else storage.setItem(key, rec[field]);
  }
}

export function dirtyIds(base, local) {
  return [...new Set([...Object.keys(base), ...Object.keys(local)])].filter((id) => !same(base[id], local[id]));
}

// 兩邊都改過同一題：對錯以雲端為準；寫的字兩份都留，不丟掉任何一份。
function mergeField(field, b, l, s) {
  if (l === s || s === b) return l;
  if (l === b) return s;
  if (l === null || s === null) return l ?? s;
  if (field === 'result') return s;
  if (l.includes(s)) return l;
  if (s.includes(l)) return s;
  return `${s}\n\n—— 另一台電腦上寫的 ——\n${l}`;
}

export function merge(base, local, server) {
  const next = {};
  for (const id of new Set([...Object.keys(base), ...Object.keys(local), ...Object.keys(server)])) {
    const b = base[id] ?? EMPTY, l = local[id] ?? EMPTY, s = server[id] ?? EMPTY;
    next[id] = {
      result: mergeField('result', b.result, l.result, s.result),
      draft: mergeField('draft', b.draft, l.draft, s.draft),
    };
  }
  return next;
}
