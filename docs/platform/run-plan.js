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

// stay：現在這一顆的代號。full：亮了還要繼續，做到每一節全對（滿級）。
export function nextUnit(nodes, answers, stay = null, full = false) {
  const node = nodes.find((n) => n.id === stay && n.sections.length);
  if (node) {
    const s = conceptState(node, answers);
    if (s.state !== 'ok' || (full && s.full < s.of)) return inside(node, answers);
  }
  return nextStep(nodes, answers);
}

// 這一節還要做的題：沒做過的，和上次沒對的。
export const queueOf = ({ node, section }, answers) => section.questions.filter((q) => resultOf(node, answers)(q) !== 'ok');

// 從頭讀，還是直接接著答題：做到一半的接著答；要補的先再讀一次。
export const readFirst = ({ node, section, kind }, answers) => kind === 'miss' || !section.questions.some(resultOf(node, answers));

// 這一節做完之後會到哪裡，用來先把下一堂載好。
export function guessNext(nodes, answers, unit, full = false) {
  const done = { ...answers };
  for (const q of unit.section.questions) done[`${unit.node.page}.${q}`] = { result: 'ok', draft: null };
  return nextUnit(nodes, done, unit.node.id, full);
}
