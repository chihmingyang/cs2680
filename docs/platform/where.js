// 讀者現在在哪：最後做的那一題，或剛打開的那一顆。「下一步」從這裡往下找（progress.js 的 nextStep）。
// 課文頁（account.js）、連續模式（run.js）、考試頁（exam.js）各自記；登入的人換一台裝置，用雲端最後一次作答（sync.js）。
export const AT = 'cs2680.at';

export function readAt(storage) {
  try { const a = JSON.parse(storage.getItem(AT)); return typeof a?.q === 'string' ? a : null; } catch { return null; }
}
// q：<堂>.<題號>。n：觀念的代號，知道就寫，因為同一題可能算在兩個觀念裡。t：什麼時候，和雲端比新舊用。
export function noteAt(storage, q, { n = null, t = Date.now() } = {}) {
  try { storage.setItem(AT, JSON.stringify({ q, ...(n ? { n } : {}), t })); } catch { /* 存不了：下一步就照全站的順序 */ }
}

// 雲端的紀錄裡最後做的是哪一題。登入前做的題是同一刻整批上傳的，時間都一樣：跨了好幾堂就說不準，不猜。
export function lastOf(server) {
  let t = -Infinity, ids = [];
  for (const [id, r] of Object.entries(server)) {
    const at = r.result && r.at ? Date.parse(r.at) : NaN;
    if (Number.isNaN(at) || at < t) continue;
    if (at > t) { t = at; ids = []; }
    ids.push(id);
  }
  return ids.length && new Set(ids.map((id) => id.slice(0, id.indexOf('.')))).size === 1 ? { q: ids[ids.length - 1], t } : null;
}

// 這一題（或這一顆）在地圖的哪裡：哪個觀念，附近是哪一棵樹、哪一區。
export function hereOf(course, at) {
  if (!at) return null;
  const dot = at.q?.indexOf('.') ?? -1, page = at.q?.slice(0, dot), id = at.q?.slice(dot + 1), has = (list) => list?.some((s) => s.questions.includes(id));
  const node = course.byId.get(at.n) ?? course.nodes.find((n) => n.page === page && has(n.sections)) ?? course.nodes.find((n) => n.page === page && has(n.exams))
    ?? course.nodes.find((n) => n.more?.some((m) => m.page === page && has(m.sections)));
  if (!node) return null;      // 題目刪掉了，或題庫換過
  return { node, near: [[node.theme], course.tabs.find((t) => t.themes.includes(node.theme))?.themes ?? []] };
}
