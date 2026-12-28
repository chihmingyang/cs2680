// 純函式：從答題紀錄算出每個觀念的狀態，以及下一步。
// 亮了不等於 pass；pass 的門檻還沒定，所以這裡只說小測的狀況。
export const BANDS = ['基礎', '進階', '專家・選讀'];
export const GOAL = 0.8;   // 一個觀念的小測答對八成就亮
export const STATE = {
  max: '滿級',
  ok: '亮了',
  part: '做到一半',
  miss: '要補',
  ready: '可以學了',
  none: '前置還沒亮',
  bare: '還沒有小測',
};

// 索引裡，堂只記觀念的代號；換成觀念本身。
export function link(data) {
  const byId = new Map(data.nodes.map((n) => [n.id, n]));
  const courses = data.courses.map((c) => ({ ...c, lessons: c.lessons.map((l) => ({ ...l, concepts: l.concepts.map((id) => byId.get(id)) })) }));
  return { ...data, courses, byId };
}

// 幾題裡要對幾題。小測和章考試用同一個門檻。
export const needOf = (total) => Math.ceil(total * GOAL - 1e-9);
// 一章的考試：exam 是 { ch, questions }，紀錄是最近一次交卷的結果。
export function examState(page, exam, answers) {
  const total = exam.questions.length, need = needOf(total);
  let ok = 0, done = 0;
  for (const q of exam.questions) {
    const r = answers[`${page}.${q}`]?.result;
    if (r) done++;
    if (r === 'ok') ok++;
  }
  return { ok, done, total, need, taken: done === total, pass: total > 0 && done === total && ok >= need };
}

// 只看這個觀念自己的題。選錯的題還在容許範圍內就不說「要補」。
// 另一條路：它所在的章，考試都過了，就直接亮（還沒讀就先考的人不必再做小測）。
export function conceptState(concept, answers) {
  const qs = concept.sections.flatMap((s) => s.questions);
  const total = qs.length, need = needOf(total);
  let ok = 0, miss = 0;
  for (const q of qs) {
    const r = answers[`${concept.page}.${q}`]?.result;
    if (r === 'ok') ok++;
    if (r === 'miss') miss++;
  }
  // 全對幾節：技能樹右下角的數字，每一節都全對是滿級
  const full = concept.sections.filter((s) => s.questions.every((q) => answers[`${concept.page}.${q}`]?.result === 'ok')).length;
  const exam = !!concept.exams?.length && concept.exams.every((e) => examState(concept.page, e, answers).pass);
  const state = exam || (total && ok >= need) ? 'ok' : !total ? 'bare' : miss > total - need ? 'miss' : ok + miss ? 'part' : 'none';
  return { state, ok, miss, done: ok + miss, total, need, full, of: concept.sections.length, exam };
}
export const look = (s) => (s.state === 'ok' && s.full === s.of ? 'max' : s.state);

// 全部觀念的狀態。還沒做的再分兩種：前置都亮了是 ready。
// 沒有小測的觀念亮不了，不能擋住後面的，所以改看它自己的前置。
export function allStates(nodes, answers) {
  const out = new Map(nodes.map((n) => [n.id, conceptState(n, answers)]));
  const open = new Map();
  for (const n of nodes) {   // nodes 已經排成前置在前
    const s = out.get(n.id), met = n.deps.every((d) => open.get(d));
    open.set(n.id, s.state === 'ok' || (s.state === 'bare' && met));
    if (s.state === 'none' && met) s.state = 'ready';
  }
  return out;
}

// 下一步。here 是讀者現在在哪（where.js 的 hereOf）：開始了、還沒亮的那一顆先做完；接著留在同一棵樹，再同一區，這一區都亮了才換區。
// 前置還沒亮的排在後面，但不會為了補前置把人帶到別區（2026-12-28 James：「我明明就是在念 evaluation，又跑到了 agent reliability」）。
// 同一個範圍裡：先基礎再進階；同一層先補漏（漏掉的常是後面的前置），再接著做到一半的，最後照閱讀順序往下。
// 沒有 here（全新的讀者）就是全站照這個順序。專家那一層不催。
export function nextStep(nodes, answers, here = null) {
  const states = allStates(nodes, answers), of = (n) => states.get(n.id).state;
  const left = nodes.filter((n) => n.band < 2 && n.sections.length && of(n) !== 'ok'), open = left.filter((n) => of(n) !== 'none');
  const inside = (list, themes) => (themes ? list.filter((n) => themes.includes(n.theme)) : []), [tree, area] = here?.near ?? [];
  const first = (list) => {
    for (const band of [0, 1]) for (const s of ['miss', 'part', 'ready', 'none']) { const n = list.find((x) => x.band === band && of(x) === s); if (n) return n; }
    return null;
  };
  const stay = here?.node && here.node.sections.length && of(here.node) !== 'ok' ? here.node : null;
  const node = stay ?? [inside(open, tree), inside(open, area), inside(left, tree), inside(left, area), open, left].map(first).find(Boolean);
  if (!node) return null;
  const result = (q) => answers[`${node.page}.${q}`]?.result, pick = { node, ...states.get(node.id) };
  if (pick.state === 'miss') {
    const bad = (s) => s.questions.filter((q) => result(q) === 'miss').length;
    return { kind: 'miss', ...pick, section: node.sections.reduce((a, b) => (bad(b) > bad(a) ? b : a)) };
  }
  return { kind: Object.keys(answers).length ? 'read' : 'start', ...pick, section: node.sections.find((s) => s.questions.some((q) => !result(q))) };
}
