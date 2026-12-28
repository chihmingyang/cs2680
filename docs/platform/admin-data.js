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

// 最多人錯的題：先看比例，一樣就看做過的人多的。沒有人錯的不列。
export function worst(where, stats) {
  return stats.questions.filter((q) => q.miss > 0).map((q) => ({ ...q, ...where.get(`${q.page}.${q.id}`) }))
    .sort((a, b) => b.miss / b.people - a.miss / a.people || b.people - a.people);
}
