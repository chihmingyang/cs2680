// 純函式：連續模式（run.html）接下來做哪一節、哪幾題。亮不亮、先後順序的規則在 progress.js，這裡只多一條：
// 開始了一顆星，就留在那一顆，亮了才換。
import { conceptState, nextStep } from './progress.js';

const resultOf = (node, answers) => (q) => answers[`${node.page}.${q}`]?.result;

// 這一顆接著做哪一節：先做還沒做完的，都做過了就回到漏最多的那一節。
function inside(node, answers) {
  const s = conceptState(node, answers), result = resultOf(node, answers), bad = (x) => x.questions.filter((q) => result(q) === 'miss').length;
  const open = s.state === 'miss' ? null : node.sections.find((x) => x.questions.some((q) => !result(q)));
  return { node, ...s, kind: open ? 'read' : 'miss', section: open ?? node.sections.reduce((a, b) => (bad(b) > bad(a) ? b : a)) };
}

// stay：現在這一顆的代號。full：亮了還要繼續，做到每一節全對（滿級）。here：讀者在地圖的哪裡，換下一顆時先找附近的（progress.js 的 nextStep）。
export function nextUnit(nodes, answers, stay = null, full = false, here = null) {
  const node = nodes.find((n) => n.id === stay && n.sections.length);
  if (node) {
    const s = conceptState(node, answers);
    if (s.state !== 'ok' || (full && s.full < s.of)) return inside(node, answers);
  }
  return nextStep(nodes, answers, here);
}

// 這一節還要做的題：沒做過的，和上次沒對的。
export const queueOf = ({ node, section }, answers) => section.questions.filter((q) => resultOf(node, answers)(q) !== 'ok');

// 從頭讀，還是直接接著答題：做到一半的接著答；要補的先再讀一次。
export const readFirst = ({ node, section, kind }, answers) => kind === 'miss' || !section.questions.some(resultOf(node, answers));

// 這一節做完之後會到哪裡，用來先把下一堂載好。
export function guessNext(nodes, answers, unit, full = false, here = null) {
  const done = { ...answers };
  for (const q of unit.section.questions) done[`${unit.node.page}.${q}`] = { result: 'ok', draft: null };
  return nextUnit(nodes, done, unit.node.id, full, here);
}

/* ---- 追問：題庫標了 adaptive 的堂（樣品是 l06；規則在 cs2680 的 guide/QUIZ.md〈級別與追問〉）---- */
// 一節裡由淺到深：1 記得課文就答得出來，2 要用到新的情境，3 翻轉題。沒標的當成 1。同一級照原來的順序，翻轉題兩題才不會被拆開。
export const LEVELS = ['', '回想', '情境', '取捨'];
export const byLevel = (ids, levelOf) => ids.map((id, i) => [levelOf(id) ?? 1, i, id]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2]);

// 第一次選錯之後，先退到哪裡問一題。最多退 DEPTH 層：一題錯不該變成一長串。
export const DEPTH = 3;
// node：選錯的那一題屬於哪個觀念。back：那個錯的選項標的前置——
//   false：錯在這一節自己，不追問。
//   'k1p'、'l02.k6a'：指定的一題（同一堂的寫題號，別堂的寫「堂.題號」）。最準，樣品幾乎都用這一種。
//   'k1'：同一堂的某一節；'agent-loop'：地圖上的觀念。問那裡最淺的一題。
//   沒標（別堂的題庫還沒標）：不追問。試過照地圖的 deps 自動挑一題，問出來的題和剛才的錯接不上（2026-12-28）。
// seen：這一串已經問過的地方。回傳 { node, section, ids, key }，ids 是那裡還沒答對的題；沒有題可問就是 null。
// 只問還沒答對的：答對過，表示這個前置他會，錯在別的地方；再問一次、錯了還會讓亮著的星熄掉。
export function backTarget(nodes, answers, { node, back, seen = new Set() }) {
  if (typeof back !== 'string') return null;
  const at = (n, section, key, list) => {
    const ids = seen.has(key) ? [] : list.filter((q) => answers[`${n.page}.${q}`]?.result !== 'ok');
    return ids.length ? { node: n, section, ids, key } : null;
  };
  const dot = back.indexOf('.'), page = dot < 0 ? node.page : back.slice(0, dot), id = back.slice(dot + 1);
  for (const n of nodes) if (n.page === page) for (const s of n.sections) {
    if (dot < 0 && s.id === id) return at(n, s, `${page}#${id}`, s.questions);
    if (s.questions.includes(id)) return at(n, s, `${page}.${id}`, [id]);
  }
  const n = dot < 0 && nodes.find((x) => x.id === back);
  return n ? at(n, null, n.id, n.sections.flatMap((s) => s.questions)) : null;
}
// 那裡先問哪一題：最淺的；翻轉題要兩題一組才有意思，放最後。q(id) 是題目本身，別堂的題要等那一堂載入才有。
export function easiest(ids, q) {
  const list = ids.filter((id) => q(id)?.choices);
  return byLevel(list.filter((id) => !q(id).flip), (id) => q(id).level)[0] ?? list[0] ?? null;
}
