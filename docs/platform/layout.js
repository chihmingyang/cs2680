// 技能樹一棵樹裡每一格的位置（me.js 用）。純函式，不碰畫面。
// 規則：一棵分基礎、進階、專家三層，層與層不混；一列最多三格；
// 前置在上面的列，或是同一列左邊緊鄰的那一格（橫的一步，畫成向右的箭頭）。
// 橫的一步只在能讓這一層少一列以上時才用：前置鏈很長的樹直排會一格佔一列，橫著走三格收成一列。
// side: false 是只准直排的對照（前置一定在上面的列）。
const COLS = 3;

export function arrange(list, { side = true } = {}) {
  const byId = new Map(list.map((n) => [n.id, n])), order = new Map(list.map((n, i) => [n.id, i]));
  const at = new Map(), bands = [];
  let row = 0;
  for (const band of [0, 1, 2]) {
    const mine = list.filter((n) => n.band === band);
    if (!mine.length) continue;
    const here = new Set(mine.map((n) => n.id));
    const deps = new Map(mine.map((n) => [n.id, n.deps.filter((d) => here.has(d))]));       // 同一層裡的前置
    const kids = new Map(mine.map((n) => [n.id, []]));
    for (const n of mine) for (const d of deps.get(n.id)) kids.get(d).push(n);
    // 往下還有幾格要排（同一層裡最長的那條鏈）：越長越要先排
    const tall = new Map();
    const tallOf = (n) => tall.get(n.id) ?? (tall.set(n.id, 1 + Math.max(0, ...kids.get(n.id).map(tallOf))), tall.get(n.id));
    mine.forEach(tallOf);
    const first = (a, b) => !b || tall.get(a.id) > tall.get(b.id) || (tall.get(a.id) === tall.get(b.id) && order.get(a.id) < order.get(b.id));

    // 一列一列排。min：往下還有 min 格以上的才准橫著接在前置右邊；Infinity 就是只准直排。
    const pack = (min) => {
      const rowOf = new Map(), rows = [];
      while (rowOf.size < mine.length) {
        const r = rows.length, runs = [], inRow = new Set();
        while (inRow.size < COLS) {
          let pick = null, run = null;
          for (const n of mine) if (!rowOf.has(n.id) && !inRow.has(n.id) && deps.get(n.id).every((d) => rowOf.get(d) < r) && first(n, pick)) pick = n;
          for (const q of runs) {
            const tail = q[q.length - 1];
            for (const b of kids.get(tail.id)) {
              if (inRow.has(b.id) || tall.get(b.id) < min) continue;
              if (!deps.get(b.id).every((d) => rowOf.get(d) < r || q.some((x) => x.id === d))) continue;   // 其他前置要在上面的列，或同一串的左邊
              if (!pick || tall.get(b.id) > tall.get(pick.id)) { pick = b; run = q; }                        // 一樣長就先排直的
            }
          }
          if (!pick) break;
          if (run) run.push(pick); else runs.push([pick]);
          inRow.add(pick.id);
        }
        for (const id of inRow) rowOf.set(id, r);
        rows.push(runs);
      }
      return rows;
    };
    let rows = pack(Infinity);
    if (side) for (let min = Math.max(...tall.values()); min >= 1 && rows.length > Math.ceil(mine.length / COLS); min--) {
      const trial = pack(min);
      if (trial.length < rows.length) rows = trial;
    }

    // 每一列裡誰在哪一欄：一串橫的要連在一起；直的盡量在前置的正下方，沒有前置的放中間。
    for (const [r, runs] of rows.entries()) {
      // 畫哪一條線：最近的那個前置（列數最大的），其餘寫在說明欄
      const ups = runs.map((q) => {
        const got = q[0].deps.filter((d) => at.has(d));
        return got.length ? got.reduce((a, b) => (at.get(b).row > at.get(a).row ? b : a)) : null;
      });
      let best = null;
      const tryOut = (left, col, placed, cost) => {
        if (best && cost >= best.cost) return;
        if (!left.length) { best = { cost, placed }; return; }
        for (const i of left) {
          const len = runs[i].length, rest = left.filter((x) => x !== i), room = rest.reduce((a, x) => a + runs[x].length, 0);
          for (let c = col; c + len + room <= COLS; c++) {
            const want = ups[i] ? at.get(ups[i]).col : 1;
            tryOut(rest, c + len, [...placed, [i, c]], cost + Math.abs(c - want) + c * 1e-3 + placed.length * i * 1e-4);
          }
        }
      };
      tryOut(runs.map((_, i) => i), 0, [], 0);
      for (const [i, c] of best.placed) runs[i].forEach((n, k) => at.set(n.id, k ? { row: row + r, col: c + k, up: runs[i][k - 1].id, left: true } : { row: row + r, col: c, up: ups[i] }));
    }
    bands.push({ band, start: row, end: row + rows.length });
    row += rows.length;
  }
  return { at, bands, byId };
}
