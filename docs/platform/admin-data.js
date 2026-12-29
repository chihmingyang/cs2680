// 純函式：彙總頁（admin.html）要傳什麼題庫給資料庫、怎麼把回來的數字排成表。

// 每一題在哪裡：Map（「堂.題號」→ { page, id, title, from, exam }）。同一節會掛在幾個觀念底下，只算一次。
export function places(nodes) {
  const out = new Map();
  const add = (page, id, more) => { const k = `${page}.${id}`; if (!out.has(k)) out.set(k, { page, id, ...more }); };
  const sections = (page, list) => { for (const s of list) for (const q of s.questions) add(page, q, { title: s.title, from: s.from, exam: false }); };
  for (const n of nodes) {
    sections(n.page, n.sections);
    for (const m of n.more ?? []) sections(m.page, m.sections);
    for (const e of n.exams ?? []) for (const q of e.questions) add(n.page, q, { title: '章考試', from: e.ch, exam: true });
  }
  return out;
}

// 傳給 admin_stats 的題庫。pages 的順序就是閱讀順序。
export function bankOf(where, pages) {
  const bank = { quiz: {}, exam: {}, order: Object.keys(pages) };
  for (const { page, id, exam } of where.values()) (bank[exam ? 'exam' : 'quiz'][page] ??= []).push(id);
  return bank;
}

// 各堂的表：照課程分組，課程以外的堂放在「選讀」。share 是做過的人平均做了幾成；沒有人做過是 null。
export function groups(data, bank, stats) {
  const row = (page) => {
    const s = stats.pages[page], total = bank.quiz[page]?.length ?? 0;
    return { page, title: data.pages[page], people: s?.people ?? 0, last: s?.last ?? 0, share: s && total ? s.answered / s.people / total : null };
  };
  const main = new Set(data.courses.flatMap((c) => c.lessons.map((l) => l.key)));
  return [
    ...data.courses.map((c) => ({ title: c.title, rows: c.lessons.map((l) => row(l.key)) })),
    { title: '選讀', rows: Object.keys(data.pages).filter((p) => !main.has(p)).map(row) },
  ].filter((g) => g.rows.length);
}

// 被回報的題：rows 是 admin_reports 回傳的每一筆 { page, id, kind, opt, note, day }，合成一題一列：
// { page, id, title, from, exam, n: 幾筆, last: 最近哪一天, kinds: { 原因: 幾筆 }, opts: { 第幾個選項: 幾筆 }, items: 每一筆，新的在前 }。
// 筆數多的在前，一樣多就看最近的。索引裡找不到位置的不列（資料庫已經照題庫濾過一次）。
export function reported(where, rows) {
  const out = new Map();
  for (const r of rows) {
    const key = `${r.page}.${r.id}`, at = where.get(key);
    if (!at) continue;
    if (!out.has(key)) out.set(key, { ...at, n: 0, last: '', kinds: {}, opts: {}, items: [] });
    const g = out.get(key);
    g.n++;
    if (r.day > g.last) g.last = r.day;
    g.kinds[r.kind] = (g.kinds[r.kind] ?? 0) + 1;
    if (r.opt != null) g.opts[r.opt] = (g.opts[r.opt] ?? 0) + 1;
    g.items.push(r);
  }
  for (const g of out.values()) g.items.sort((a, b) => b.day.localeCompare(a.day));
  return [...out.values()].sort((a, b) => b.n - a.n || b.last.localeCompare(a.last) || a.page.localeCompare(b.page) || a.id.localeCompare(b.id));
}

// 「複製清單」的純文字，貼給寫題目的 agent：第一行說明欄位，之後一行一筆。
// pages：堂名；kinds：原因的字；choice(page, id, i)：那一題第 i 個選項的字，拿不到回 null。補充裡的換行換成空白，一筆才不會斷成兩行。
export function reportText(list, { pages, kinds, choice }) {
  const flat = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
  const lines = list.flatMap((g) => g.items.map((r) => {
    const text = r.opt == null ? '' : flat(choice(g.page, g.id, Number(r.opt)));
    return [`${pages[g.page] ?? g.page}（${g.page}）`, g.id, kinds[r.kind] ?? r.kind,
      r.opt == null ? '–' : `choices[${r.opt}]${text ? `「${text}」` : ''}`, flat(r.note) || '–', r.day].join('｜');
  }));
  return [`被回報的題，共 ${lines.length} 筆。一行一筆：堂（檔名）｜題號｜原因｜被指的選項（題庫 choices 的順序，從 0 算）｜補充｜日期`, ...lines].join('\n');
}

// 最多人錯的題：先看比例，一樣就看做過的人多的。沒有人錯的不列。
export function worst(where, stats) {
  return stats.questions.filter((q) => q.miss > 0).map((q) => ({ ...q, ...where.get(`${q.page}.${q.id}`) }))
    .sort((a, b) => b.miss / b.people - a.miss / a.people || b.people - a.people);
}
