// 小動畫，一張圖一段。引擎和寫法見 anim.js；順序照頁面。數字全部和原本的靜態圖相同，另外加的例子在 aria 或 note 裡註明是示意。
window.ANIM ??= {};

// ---------- How Claude Code Works 第 4 章：tool call 的檢查順序 ----------
ANIM.checks = { total: 17, wide: [720, 384], narrow: [344, 470],
  aria: '圖上放了五個例子：rm -rf build/ 在 hook 被擋下；讀 .env 符合 deny；git push 符合 ask，先問你；npm test 符合 allow，直接執行；改 app.js 四關都不符合，由 permission mode 決定。',
  build(k, n) {
    const G = [['PreToolUse hook', 'exit 2', '不執行', 'dg-n-n'], ['deny 規則符合？', '是', '不執行', 'dg-n-n'], ['ask 規則符合？', '是', '問你', 'dg-n-b'], ['allow 規則符合？', '是', '執行', 'dg-n-a'], ['permission mode', '都不符合', '看 mode', 'dg-n-n']];
    const C = ['rm -rf build/', 'Read ./.env', 'git push origin main', 'npm test', 'Edit app.js'], cw = 160, lane = n ? 178 : 194, top = n ? 4 : 8, Y = i => (n ? 44 + i * 74 : 56 + i * 54) + (i === 4 && !n ? 8 : 0), gh = n ? 34 : 40, gw = n ? 344 : 360;
    k.t(n ? 4 : 14, top + 21, 'dg-cb', 'Model 提議的 tool call');
    const gate = G.map((g, i) => { const y = Y(i), last = i === 4; if (i) k.ar([[n ? 60 : 90, Y(i - 1) + gh], [n ? 60 : 90, y - 1]]); const r = k.r(0, y, gw, gh, last ? 'dg-n-focus' : 'dg-n-c'); k.t(14, y + gh / 2 + 5, last ? 'dg-l-on' : 'dg-ls', g[0]); return { r, now: k.el('rect', { x: 0, y, width: gw, height: gh, rx: 4, class: 'dg-now', opacity: 0 }) }; });
    const res = G.map((g, i) => { const y = Y(i); return k.g(() => { if (n) { const x = i === 4 ? 4 : 76; k.t(x, y + gh + 21, 'dg-c', g[1]); k.t(x + [38, 18, 18, 18, 58][i], y + gh + 21, 'dg-cb', '→ ' + g[2]); } else { k.ar([[gw, y + 20], [428, y + 20]], i === 4); k.m(393, y + 14, 'dg-c', g[1]); k.r(430, y, 100, 40, g[3]); k.m(480, y + 25, 'dg-ls', g[2]); } }); });
    if (n) { k.t(4, 432, 'dg-c', '前四關都是程式，不經過 model。'); k.t(4, 452, 'dg-k', 'deny、ask 永遠先於 mode；deny 最先比。'); }
    else { k.t(0, 346, 'dg-k', 'deny、ask 永遠先於 mode；三種規則裡 deny 最先比。'); k.t(0, 368, 'dg-c', '前四關都是程式，不經過 model；mode 決定放行、問你或拒絕。被擋時原因會回給 model，它下一圈可以換個做法。'); }
    const chip = C.map(s => k.g(() => { const r = k.r(0, 0, cw, 26, 'dg-box'); k.m(cw / 2, 17, 'dg-mn-ink', s); return r; }));
    // 每一關停一下：不符合 0.42 秒，符合 0.8 秒；後面的例子走過看過的關卡時快一點
    let s = .4; const plan = C.map((_, i) => { const st = [s]; let a = s + .7; for (let j = 0; j <= i; j++) { st.push(a); a += j === i ? .95 : i > 2 ? .38 : .5; } st.push(a); s = a + .75; return st; });
    return t => {
      const hot = [0, 0, 0, 0, 0];
      plan.forEach((st, i) => { const end = st[i + 2]; let x = lane, y = top; for (let j = 0; j <= i; j++) { const u = k.go(t, st[j + 1] - .28, .28); y = k.mix(y, Y(j) + (gh - 26) / 2, u); if (t > st[j + 1] - .1 && t < (j === i ? end + .3 : st[j + 2] - .2)) hot[j] = 1; }
        const u = k.go(t, end, .5); x = k.mix(x, n ? 182 : 548, u); y = k.mix(y, n ? Y(i) + gh + 4 : Y(i) + 7, u); k.mv(chip[i], x, y); k.op(chip[i], (t - st[0]) / .3); k.op(res[i], (t - end + .25) / .35); });
      gate.forEach((g, i) => k.op(g.now, hot[i]));
    };
  } };

// ---------- Context Management 第 3 章：哪裡的改動會讓 cache 失效 ----------
ANIM.prefixbreak = { total: 13.5, wide: [720, 232], narrow: [344, 292],
  build(k, n) {
    const W = n ? [74, 54, 54, 54, 54, 36] : [115, 63, 81, 81, 81, 57], x0 = n ? 1 : 150, X = [x0]; W.forEach((w, i) => X.push(X[i] + w + 3)); const end = X[6] - 3, name = ['tools、system', 'memory', '舊訊息', '舊訊息', '舊訊息', '新'];
    const R = [['只在尾端加', 5, '只算新的'], ['改了中間一筆', 3, '改動之後全部重算'], ['改了開頭', 0, '整份重算']], H = 38, Y = i => n ? 22 + i * 70 : 16 + i * 52, T = [.4, 4.2, 8.4];
    const rows = R.map(([lab, hit, out], i) => { const y = Y(i); k.t(n ? 1 : 16, n ? y - 7 : y + 25, 'dg-ls', lab);
      const cells = W.map((w, j) => { let o; const box = k.g(() => { k.r(X[j], y, w, H, j === 5 ? 'dg-n-b' : 'dg-n-n', 2); const over = k.r(X[j], y, w, H, j < hit ? 'dg-n-a' : j === hit && i ? 'dg-n-focus' : 'dg-n-d', 2), cx = X[j] + w / 2; let tx, on;
        if (n && !j) { tx = k.g(() => { k.m(cx, y + 17, 'dg-ms', 'tools、'); k.m(cx, y + 31, 'dg-ms', 'system'); }); } else tx = k.m(cx, y + 24, 'dg-ms', name[j]);
        if (j === hit && i) on = k.m(cx, y + 24, 'dg-l-on', '改動'); o = { over, tx, on }; }); return { ...o, box }; });
      return { y, hit, i, cells, out: k.e(n ? end : 718, n ? y - 7 : y + 24, i ? 'dg-k' : 'dg-cb', n ? out : out === '改動之後全部重算' ? '後面重算' : out), scan: k.el('path', { d: `M0,${y - 5} V${y + H + 5}`, class: 'dg-link-key', 'stroke-width': 3 }) }; });
    const ly = n ? 228 : 182, L = n ? [[1, 'dg-n-a', 'cache read'], [104, 'dg-n-d', '重算並寫入 cache'], [250, 'dg-n-b', '新內容']] : [[150, 'dg-n-a', 'cache read'], [270, 'dg-n-d', '重算並寫入 cache'], [424, 'dg-n-b', '新內容']]; L.forEach(([x, c, s]) => { k.r(x, ly, 14, 12, c, 2); k.t(x + 20, ly + 11, 'dg-c', s); });
    if (n) { k.t(1, 264, 'dg-cb', 'Cache 從第一個 token 開始逐字比對，'); k.t(1, 283, 'dg-cb', '第一個不同的地方之後全部失效'); } else k.t(150, 218, 'dg-cb', 'Cache 從第一個 token 開始逐字比對，第一個不同的地方之後全部失效');
    return t => rows.forEach((r, i) => { const a = T[i], hit = r.hit, start = a + (i ? 1 : .6), v = n ? 190 : 270, stop = start + (X[hit] - x0) / v + .02, sx = Math.min(X[hit] - 1, x0 + (t - start) * v), on = t > start && t < stop + .9;
      k.op(r.scan, on ? 1 : t > stop ? 1 - (t - stop - .9) / .3 : 0); k.mv(r.scan, Math.max(x0, sx), 0);
      r.cells.forEach((c, j) => { const chg = j === hit && i > 0, u = j < hit ? k.go(t, start + (X[j + 1] - x0) / v - .25, .25) : chg ? k.go(t, a + .2, .3) : i ? k.go(t, stop + .5 + (j - hit) * .16, .3) : 0; k.op(c.over, u); if (c.on) { k.op(c.on, u); k.op(c.tx, 1 - u); } if (!i && j === 5) { k.op(c.box, (t - a) / .3); k.mv(c.box, 26 * (1 - k.go(t, a, .5)), 0); } });
      k.op(r.out, (t - stop - (i ? 1.1 : .3)) / .3); });
  } };

// ---------- Context Management 第 4 章：tool 輸出太大時放到外面 ----------
ANIM.offload = { total: 12.5, wide: [720, 236], narrow: [344, 344],
  build(k, n) {
    const B = n ? { bash: [0, 12, 158, 92], har: [196, 34, 148, 48], ctx: [184, 142, 160, 118], disk: [0, 142, 150, 118] } : { bash: [16, 14, 150, 92], har: [216, 36, 110, 48], ctx: [400, 14, 304, 92], disk: [186, 134, 170, 94] };
    const box = (b, c, s, ty) => { k.r(...b, c); k.m(b[0] + b[2] / 2, b[1] + (ty ?? 21), 'dg-ls', s); };
    const down = n ? [[230, 82], [230, 122], [75, 122], [75, 141]] : [[271, 84], [271, 133]], right = n ? [[290, 82], [290, 141]] : [[326, 60], [399, 60]], ask = n ? [[264, 260], [264, 290], [75, 290], [75, 262]] : [[552, 106], [552, 181], [358, 181]];
    k.ar(n ? [[158, 58], [195, 58]] : [[166, 60], [215, 60]]); k.ar(down); k.ar(right); const arrow = k.ar(ask, true);
    box(B.bash, 'dg-n-n', 'Bash 輸出'); box(B.har, 'dg-n-b', 'Harness', 29); box(B.ctx, 'dg-n-a', 'Context'); box(B.disk, 'dg-n-c', 'Disk：完整輸出'); k.m(B.bash[0] + B.bash[2] / 2, B.bash[1] + 82, 'dg-c', '120,000 字元');
    const lab = k.g(() => { if (n) { k.t(4, 312, 'dg-k', '下一圈：model 用 grep 或 read，'); k.t(4, 331, 'dg-k', '只拿需要的那一段'); } else { k.t(562, 160, 'dg-k', '下一圈：grep 或 read'); k.t(562, 178, 'dg-k', '只拿需要的那段'); } });
    // 一疊紙＝完整輸出；上面一小截＝前 2,000 字元；中間一截＝之後要用的那一段
    const pw = 104, ph = 40, paper = f => k.g(() => { k.r(0, 0, pw, ph, 'dg-box', 2); for (let i = 0; i < 6; i++) k.p(`M7,${6 + i * 5.6} H${[92, 78, 96, 70, 88, 60][i]}`, 'dg-soft-link'); f?.(); });
    const stay = paper(), fly = paper(); let hit; const kept = paper(() => { hit = k.r(3, 19, pw - 6, 8, 'dg-n-focus', 1); });
    const slip = (s, c) => k.g(() => { k.r(0, 0, n ? 144 : 138, n ? 34 : 34, 'dg-box', 2); if (n) k.m(72, 21, c, s); else k.m(69, 21, c, s); });
    const head = slip(n ? '路徑＋前 2,000 字元' : '路徑＋前 2,000 字元', 'dg-ms'), part = slip('需要的那一段', 'dg-ms'), ball = k.g(() => { k.r(-24, -11, 48, 22, 'dg-n-focus', 11); k.m(0, 5, 'dg-mn-on', 'grep'); });
    const inBox = (b, dy) => [b[0] + (b[2] - pw) / 2, b[1] + dy], P0 = inBox(B.bash, 27), PH = [B.har[0] + (B.har[2] - pw) / 2, B.har[1] + 4], PD = inBox(B.disk, n ? 44 : 38), sw = n ? 144 : 138, S1 = n ? [192, 172] : [408, 48], S2 = n ? [192, 216] : [558, 48];
    return t => {
      k.op(stay, 1); k.mv(stay, ...P0); const a = k.go(t, .7, 1), b = k.go(t, 2.3, 1.1), kp = k.go(t, 3.3, .1);
      const mid = n ? k.along([[PH[0], PH[1]], [178, 100], [PD[0], PD[1]]], b) : [k.mix(PH[0], PD[0], b), k.mix(PH[1], PD[1], b)]; k.mv(fly, b > 0 ? mid[0] : k.mix(P0[0], PH[0], a), b > 0 ? mid[1] : k.mix(P0[1], PH[1], a)); k.op(fly, t > .65 && t < 3.42 ? 1 : 0); k.mv(kept, ...PD); k.op(kept, kp);
      const c = k.go(t, 4, 1), hs = [B.har[0] + (B.har[2] - sw) / 2, B.har[1] + 7]; k.mv(head, k.mix(hs[0], S1[0], c), k.mix(hs[1], S1[1], c)); k.op(head, (t - 3.8) / .3);
      k.op([arrow, lab], (t - 5.9) / .4); const q = (t - 6.4) / 1.4, p = k.along(ask, k.ez(q)); k.mv(ball, ...p); k.op(ball, q > 0 && q < 1.15 ? 1 : 0); k.op(hit, k.go(t, 7.9, .3));
      const d = k.go(t, 8.6, 1.5), back = k.along([[PD[0], PD[1] + 6], ...(n ? [[75 - sw / 2, 286], [264 - sw / 2, 286]] : [[S2[0], 164]]), S2], d); k.mv(part, ...back); k.op(part, (t - 8.4) / .25);
    };
  } };

// ---------- Reading Benchmarks 第 3 章：pass@k 與 pass^k ----------
ANIM.passk = { total: 12.6, wide: [720, 316], narrow: [344, 316],
  build(k, n) {
    const K = [1, 2, 4, 8, 16], p = .8, at = K.map(x => 1 - (1 - p) ** x), all = K.map(x => p ** x), A = ['0.80', '0.96', '0.998', '1.00', '1.00'], B = ['', '0.64', '0.41', '0.17', '0.03'];
    const X = i => n ? 48 + i * 64 : 110 + i * 130, y0 = n ? 236 : 252, hh = n ? 160 : 190, Y = v => y0 - v * hh, l = n ? 34 : 90, r = n ? 330 : 650;
    if (n) { k.t(0, 16, 'dg-h', '同一個 agent（p = 0.8）'); } else k.t(10, 20, 'dg-h', '同一個 agent（p = 0.8）：pass@k 貼到 1，pass^k 一路往下掉');
    [0, .25, .5, .75, 1].forEach(v => { k.p(`M${l},${Y(v)} H${r}`, 'dg-soft-link dg-dash'); k.e(l - (n ? 5 : 10), Y(v) + 4, 'dg-mn', v); }); K.forEach((v, i) => k.m(X(i), y0 + 22, 'dg-mn', n ? v : 'k = ' + v)); if (n) k.t(0, y0 + 22, 'dg-mn', 'k =');
    const La = k.p('', 'dg-link'), Lb = k.p('', 'dg-link-key'), da = K.map((_, i) => k.el('circle', { cx: X(i), cy: Y(at[i]), r: 5, class: 'dg-fill-link' })), db = K.map((_, i) => k.el('circle', { cx: X(i), cy: Y(all[i]), r: 5, class: 'dg-n-focus' }));
    const ta = K.map((_, i) => k.m(X(i), Y(at[i]) - 12, 'dg-cb', A[i])), tb = K.map((_, i) => B[i] ? (i === 4 ? k.m(X(i) + (n ? 0 : 8), Y(all[i]) - 10, 'dg-k', B[i]) : k.t(X(i) + 8, Y(all[i]) + (n ? -8 : 20), 'dg-k', B[i])) : null);
    const na = n ? [k.t(190, 16, 'dg-cb', 'pass@k 總有一次會對')] : [k.m(690, 66, 'dg-cb', 'pass@k'), k.m(690, 84, 'dg-c', '總有一次'), k.m(690, 101, 'dg-c', '會對')], nb = n ? [k.t(190, 36, 'dg-k', 'pass^k 每次都對')] : [k.m(690, 250, 'dg-k', 'pass^k'), k.m(690, 268, 'dg-c', '每次都對')];
    const s1 = k.t(n ? 0 : 110, n ? 286 : 306, 'dg-cb', ''), s2 = k.t(n ? 0 : 390, n ? 306 : 306, 'dg-k', ''), T = [.4, 2.2, 4.5, 6.8, 9.1], D = 1.1;
    const say = ['跑 1 次：對的機會 0.80', '跑 2 次：至少一次對 0.96', '跑 4 次：至少一次對 0.998', '跑 8 次：至少一次對 1.00', '跑 16 次：至少一次對 1.00'], say2 = ['', '兩次都對 0.64', '4 次都對 0.41', '8 次都對 0.17', '16 次都對 0.03'];
    return t => {
      let i = 0; while (i < 4 && t >= T[i + 1]) i++; const u = i ? k.ez((t - T[i]) / D) : 0, path = v => { let d = `M${X(0)},${Y(v[0])}`; for (let j = 1; j <= i; j++) { const q = j === i ? u : 1; d += ` L${k.mix(X(j - 1), X(j), q).toFixed(1)},${k.mix(Y(v[j - 1]), Y(v[j]), q).toFixed(1)}`; } return d; };
      k.set(La, { d: path(at) }); k.set(Lb, { d: path(all) }); K.forEach((_, j) => { const a = j ? k.go(t, T[j] + D - .15, .3) : k.go(t, T[0], .3); k.op([da[j], db[j], ta[j]], a); if (tb[j]) k.op(tb[j], a); });
      const m = i && t < T[i] + D - .1 ? i - 1 : i; k.say(s1, say[m]); k.say(s2, say2[m]); k.op(s1, (t - T[0]) / .3); k.op(s2, 1); k.op([...na, ...nb], (t - T[1] - D) / .4);
    };
  } };

// ---------- LLM Inference Basics 第 1 章：一個 request 的六段 ----------
ANIM.life = { total: 15, wide: [720, 330], narrow: [344, 448],
  aria: '動畫裡 ③ 結束時出來的第一個字是「好」，接著 ④ 每跑一次多一段：，、適合、出門。',
  build(k, n) {
    const N = [['① Tokenize', '文字 → token ID', 'dg-n-n'], ['② Schedule', '排隊，決定和誰一起算', 'dg-n-n'], ['③ Prefill', '整段 prompt 算一次', 'dg-n-a'], ['④ Decode', '一步產生一個 token', 'dg-n-b'], ['⑤ Detokenize', 'token ID → 文字', 'dg-n-n'], ['⑥ Stream', '一個一個送給使用者', 'dg-n-n']];
    const w = n ? 176 : 208, h = n ? 46 : 56, P = n ? N.map((_, i) => [0, 4 + i * 62]) : [[14, 66], [256, 66], [498, 66], [498, 182], [256, 182], [14, 182]], mid = i => [P[i][0] + w / 2, P[i][1] + h / 2];
    const link = n ? i => [[88, P[i][1] + h], [88, P[i + 1][1] - 1]] : i => [[[222, 94], [255, 94]], [[464, 94], [497, 94]], [[602, 122], [602, 181]], [[498, 210], [465, 210]], [[256, 210], [223, 210]]][i];
    for (let i = 0; i < 5; i++) k.ar(link(i)); const loopP = n ? [[176, P[3][1] + 36], [200, P[3][1] + 36], [200, P[3][1] + 10], [178, P[3][1] + 10]] : [[660, 238], [660, 260], [544, 260], [544, 240]], loop = k.ar(loopP, true);
    const now = N.map(([a, b, c], i) => { const [x, y] = P[i]; k.r(x, y, w, h, c); const fill = i === 2 ? k.r(x, y, 0, h, 'dg-n-focus') : null; if (fill) k.set(fill, { style: 'fill: #2E8F94; fill-opacity: .42' }); k.m(x + w / 2, y + (n ? 20 : 25), n ? 'dg-ls' : 'dg-l', a); k.m(x + w / 2, y + (n ? 37 : 42), 'dg-c', b); return { fill, o: k.el('rect', { x, y, width: w, height: h, rx: 4, class: 'dg-now', 'stroke-width': 2 }) }; });
    if (!n) { k.t(14, 22, 'dg-h', 'GPU 只算兩段：③ 跑一次，④ 每個 token 跑一次'); [[420, 'dg-n-n'], [516, 'dg-n-a'], [531, 'dg-n-b']].forEach(([x, c]) => k.r(x, 11, 12, 12, c, 2)); k.t(438, 22, 'dg-c', '不用 GPU'); k.t(549, 22, 'dg-c', 'GPU 上的 model 在算'); }
    const ttft = k.g(() => { if (n) { k.t(206, 60, 'dg-cb', '第一個字等多久'); k.t(206, 79, 'dg-cb', '（TTFT）'); k.t(206, 98, 'dg-cb', '= ① + ② + ③'); } else k.t(14, 152, 'dg-cb', '第一個字等多久（TTFT）= ① + ② + ③'); });
    const seg = ['dg-n-n', 'dg-n-n', 'dg-n-a'].map((c, i) => { const r = n ? k.r(188, 4, 8, 0, c, 0) : k.r(14, 160, 0, 8, c, 0); k.set(r, { stroke: 'var(--dg-link)', 'stroke-width': .8 }); return r; });
    const first = k.g(() => { if (n) k.t(206, 178, 'dg-cb', '第 1 個 token 由 ③ 產生'); else { k.t(612, 148, 'dg-cb', '第 1 個 token'); k.t(612, 166, 'dg-c', '由 ③ 產生'); } }); if (n) { first.firstChild.remove(); const f = k.g(() => { k.t(206, 162, 'dg-cb', '第 1 個 token'); k.t(206, 180, 'dg-c', '由 ③ 產生'); }); first.append(f); }
    const again = k.g(() => { if (n) { k.t(206, 210, 'dg-k', '之後每多一個'); k.t(206, 228, 'dg-k', 'token，④ 就多'); k.t(206, 246, 'dg-k', '跑一次'); } else k.e(706, 282, 'dg-k', '之後每多一個 token，④ 就多跑一次'); }), gap = n ? k.g(() => { k.t(206, 284, 'dg-cb', '每個 token 的'); k.t(206, 302, 'dg-cb', '間隔 = 一次 ④'); }) : k.t(14, 282, 'dg-cb', '每個 token 的間隔 = 一次 ④');
    const uy = n ? 392 : 298; k.r(n ? 0 : 14, uy, n ? 344 : 692, n ? 50 : 30, 'dg-panel'); k.t(n ? 10 : 26, uy + 20, 'dg-c', '使用者看到'); const ox = n ? 10 : 108, oy = n ? uy + 40 : uy + 20; k.t(ox, oy, 'dg-c', '今天天氣很');
    const word = ['好', '，', '適合', '出門']; let wx = ox + 70; const out = word.map(s => { const g = k.t(wx, oy, 'dg-cb', s); wx += s.length * 13.5; return g; }), D = word.map(() => k.el('circle', { r: 7, class: 'dg-n-focus' })), msg = k.el('circle', { r: 7, class: 'dg-fill-link' });
    // ① 0.4–1.2，② 1.6–3.4（排隊最久），③ 3.8–5.4；第一個 token 5.4 出來；之後 ④ 每 1.3 秒一次
    const S = [[.4, 1.2], [1.6, 3.4], [3.8, 5.4]], born = [5.4, 8.1, 9.5, 10.9], tail = i => [mid(3), mid(4), mid(5)], inside = p => P.some(q => p[0] > q[0] + 3 && p[0] < q[0] + w - 3 && p[1] > q[1] + 3 && p[1] < q[1] + h - 3); // 在格子裡就亮格子的框，不畫點，免得蓋住字
    return t => {
      const hot = [0, 0, 0, 0, 0, 0]; S.forEach(([a, b], i) => { if (t > a && t < b) hot[i] = 1; const v = k.cl((t - a) / (b - a)); const len = n ? [46, 62, 62][i] : [90, 180, 160][i], from = n ? [4, 50, 112][i] : [14, 104, 284][i]; k.set(seg[i], n ? { y: from, height: len * v } : { x: from, width: len * v }); });
      k.set(now[2].fill, { width: w * k.cl((t - S[2][0]) / 1.6) }); k.op(now[2].fill, 1 - (t - 5.6) / .5);
      const pt = t < 1.2 ? mid(0) : t < 1.6 ? k.along([mid(0), mid(1)], k.go(t, 1.2, .4)) : t < 3.4 ? mid(1) : k.along([mid(1), mid(2)], k.go(t, 3.4, .4)); k.mv(msg, pt[0], pt[1]); k.op(msg, t > .3 && t < 3.9 && !inside(pt) ? 1 : 0);
      let lp = 0; word.forEach((_, i) => { const b = born[i]; let pos, live = t > b && t < b + (i ? 1.15 : 1.75); if (!i) pos = k.along([mid(2), mid(3), mid(4), mid(5)], (t - b) / 1.7); else { const v = (t - b + .9) / .9; if (v > 0 && v < 1) { lp = 1; hot[3] = 1; } pos = k.along(tail(i), (t - b) / 1.1); }
        k.mv(D[i], pos[0], pos[1]); k.op(D[i], live && !inside(pos) ? 1 : 0); k.op(out[i], k.go(t, b + (i ? 1.1 : 1.7), .2)); if (live && t > b + (i ? .3 : .8)) hot[t > b + (i ? .85 : 1.4) ? 5 : 4] = 1; });
      now.forEach((o, i) => k.op(o.o, hot[i])); k.op(loop, t > 13 ? 1 : t < 7.1 ? .25 : lp ? 1 : .45); k.op(ttft, (t - 5.4) / .3); k.op(first, (t - 5.4) / .3); k.op([again, gap], (t - 8.1) / .4);
    };
  } };

// ---------- LLM Inference Basics 第 5 章：MoE ----------
ANIM.moe = { note: '動畫裡第 2、3 個 token 挑哪兩個是示意。', total: 14, wide: [720, 334], narrow: [344, 452],
  aria: '動畫送進三個 token：第一個挑 E2、E5，第二個挑 E0、E7，第三個挑 E1、E6；左邊的 dense block 每個 token 都走過整個 FFN。第二、三個挑哪兩個是示意。',
  build(k, n) {
    const pick = [[2, 5], [0, 7], [1, 6]], T = [.4, 4.6, 8.4], dy = n ? 128 : 0, ox = n ? 0 : 254, ex = i => n ? 8 + i * 42 : 274 + i * 54, ew = n ? 34 : 44, cx = n ? 172 : 480, ec = i => ex(i) + ew / 2;
    let dIn, dAtt, dFfn, dOut, ffn, dAttN; // 左邊（手機上在上面，橫著走）
    if (n) { k.r(0, 0, 344, 116, 'dg-panel', 6); k.t(10, 22, 'dg-h', 'Dense block：一個大 FFN'); k.ar([[26, 68], [48, 68]]); k.ar([[136, 68], [158, 68]]); k.ar([[286, 68], [308, 68]]); k.r(50, 46, 86, 44, 'dg-n-a'); k.m(93, 73, 'dg-ls', 'Attention'); k.r(160, 38, 126, 60, 'dg-n-b'); ffn = k.r(160, 38, 126, 60, 'dg-n-focus'); k.m(223, 64, 'dg-ls', 'FFN'); k.m(223, 83, 'dg-c', '每個 token 跑全部'); k.m(14, 104, 'dg-c', '輸入'); k.m(326, 104, 'dg-c', '輸出'); dIn = [14, 68]; dAtt = [93, 48]; dFfn = [177, 55]; // 停在字的旁邊
      dOut = [326, 68]; }
    else { k.r(14, 10, 220, 314, 'dg-panel', 6); k.t(28, 34, 'dg-h', 'Dense block：一個大 FFN'); k.ar([[124, 294], [124, 261]]); k.ar([[124, 216], [124, 185]]); k.ar([[124, 100], [124, 77]]); k.r(34, 216, 180, 44, 'dg-n-a'); k.m(124, 243, 'dg-l', 'Attention'); k.r(34, 100, 180, 84, 'dg-n-b'); ffn = k.r(34, 100, 180, 84, 'dg-n-focus'); k.m(124, 139, 'dg-l', 'FFN'); k.m(124, 156, 'dg-c', '每個 token 跑全部'); k.t(142, 74, 'dg-c', '輸出'); k.t(142, 308, 'dg-c', '輸入'); dIn = [124, 304]; dAtt = [124, 238]; dFfn = [124, 142]; dOut = [124, 66]; }
    k.set(ffn, { 'fill-opacity': .3 });
    const Y = v => v + dy + (n ? 20 : 0); k.r(ox, 10 + dy, n ? 344 : 452, n ? 312 : 314, 'dg-panel', 6); k.t(ox + (n ? 10 : 14), 34 + dy, 'dg-h', n ? 'MoE block：FFN 換成 8 個小 expert' : 'MoE block：只把 FFN 換成 8 個小 expert');
    k.ar([[cx, Y(290)], [cx, Y(277)]]); k.t(cx + 18, Y(301), 'dg-c', '輸入'); k.r(cx - 90, Y(238), 180, 38, 'dg-n-a'); k.m(cx, Y(262), n ? 'dg-ls' : 'dg-l', 'Attention'); k.ar([[cx, Y(238)], [cx, Y(219)]]); k.r(cx - 90, Y(184), 180, 34, 'dg-n-c'); k.m(cx, Y(206), 'dg-ls', 'Router：挑 2 個'); k.p(`M${cx},${Y(184)} V${Y(170)} M${ec(0)},${Y(170)} H${ec(7)}`, 'dg-link');
    const E = [...Array(8).keys()].map(i => { k.ar([[ec(i), Y(170)], [ec(i), Y(157)]]); k.r(ex(i), Y(122), ew, 34, 'dg-n-n'); const used = k.r(ex(i), Y(122), ew, 34, 'dg-n-d'), on = k.r(ex(i), Y(122), ew, 34, 'dg-n-focus'), tx = k.m(ec(i), Y(144), 'dg-ls', 'E' + i), tw = k.m(ec(i), Y(144), 'dg-l-on', 'E' + i); return { used, on, tx, tw }; });
    k.r(cx - 90, Y(64), 180, 32, 'dg-n-c'); k.m(cx, Y(85), 'dg-ls', '依分數加權相加');
    const inX = [cx - 40, cx + 40], wire = pick.map(p => k.g(() => p.forEach((e, j) => { k.ar([[ec(e), Y(170)], [ec(e), Y(157)]], true); k.ar([[ec(e), Y(122)], [ec(e), Y(108)], [inX[j], Y(108)], [inX[j], Y(97)]], true); })));
    const only = pick.map((p, i) => n ? k.t(cx + 98, Y(206), 'dg-k', '只算 E' + p.join('、E')) : k.g(() => { k.t(582, 85, 'dg-k', `第 ${i + 1} 個 token`); k.t(582, 102, 'dg-k', '只算 E' + p.join('、E')); })); if (n) only.forEach(o => k.set(o, { x: cx + 97, y: Y(85) }));
    const note = n ? k.g(() => { k.t(10, 56 + dy, 'dg-c', '下一個 token 可能挑另外 2 個，'); k.t(10, 74 + dy, 'dg-c', '所以 8 個都要常駐在記憶體'); }) : k.t(268, 56, 'dg-c', '下一個 token 可能挑另外 2 個，所以 8 個都要常駐在記憶體');
    const L = pick.map((_, i) => k.g(() => { k.el('circle', { r: 11, class: 'dg-n-focus' }); k.m(0, 4.5, 'dg-mn-on', i + 1); })), M = pick.map((_, i) => k.g(() => { k.el('circle', { r: 11, class: 'dg-n-focus' }); k.m(0, 4.5, 'dg-mn-on', i + 1); })), H = [0, 1].map(() => k.el('circle', { r: 6, class: 'dg-n-focus' }));
    return t => {
      let f = 0; const on = Array(8).fill(0), used = Array(8).fill(0), hp = [null, null];
      pick.forEach((p, i) => { const a = T[i], sp = i ? .85 : 1, q = (s, d) => k.ez((t - a - s * sp) / (d * sp)), dead = i < 2 ? a + 3.7 * sp : 99;
        // 兩邊一起走：輸入 → attention（0.7）→ router／FFN（1.3）→ expert（2.0–2.8）→ 相加（3.2）
        const u = [q(.2, .5), q(1, .5), q(2.8, .5)]; let pos = dIn; if (u[0] > 0) pos = [k.mix(dIn[0], dAtt[0], u[0]), k.mix(dIn[1], dAtt[1], u[0])]; if (u[1] > 0) pos = [k.mix(dAtt[0], dFfn[0], u[1]), k.mix(dAtt[1], dFfn[1], u[1])]; if (u[2] > 0) pos = [k.mix(dFfn[0], dOut[0], u[2]), k.mix(dFfn[1], dOut[1], u[2])];
        const show = k.cl((t - a) / .25) * (1 - k.cl((t - dead) / .25)), atBox = Math.min(1, Math.max(0, u[0])) * (1 - u[2]); k.mv(L[i], pos[0] - (n ? 0 : 68 * atBox), pos[1]); k.op(L[i], show); f = Math.max(f, q(1.5, .2) * (1 - q(2.7, .3)));
        const m0 = [cx, Y(n ? 288 : 301)], m1 = [cx - 70, Y(257)], m2 = [cx - 70, Y(201)]; let mp = m0; if (u[0] > 0) mp = [k.mix(m0[0], m1[0], u[0]), k.mix(m0[1], m1[1], u[0])]; if (u[1] > 0) mp = [k.mix(m1[0], m2[0], u[1]), k.mix(m1[1], m2[1], u[1])]; const split = q(1.7, .5), join = q(2.8, .5);
        const done = t > a + 3.3 * sp; k.mv(M[i], done ? cx - 70 : mp[0], done ? Y(80) : mp[1]); k.op(M[i], done ? show : show * (1 - k.cl(split * 4)));
        p.forEach((e, j) => { if (split > 0 && join < 1 && t < dead) hp[j] = join > 0 ? k.along([[ec(e), Y(122)], [ec(e), Y(108)], [inX[j], Y(108)], [inX[j], Y(97)]], join) : k.along([[cx, Y(184)], [cx, Y(170)], [ec(e), Y(170)], [ec(e), Y(150)]], split); const o = q(2, .2) * (1 - k.cl((t - dead) / .25)); on[e] = Math.max(on[e], o); used[e] = Math.max(used[e], q(2, .2)); });
        k.op(wire[i], q(1.9, .3) * (1 - k.cl((t - dead) / .25))); k.op(only[i], q(2, .3) * (1 - k.cl((t - dead) / .25))); });
      k.op(ffn, f); H.forEach((h, j) => { k.op(h, hp[j] ? 1 : 0); if (hp[j]) k.mv(h, ...hp[j]); }); E.forEach((e, i) => { k.op(e.used, used[i]); k.op([e.on, e.tw], on[i]); k.op(e.tx, 1 - on[i]); }); k.op(note, (t - T[1] - 2) / .5);
    };
  } };

// ---------- LLM Inference Basics 第 8 章：BPE ----------
ANIM.bpe = { note: '動畫裡合併的先後是示意。', total: 14, wide: [720, 236], narrow: [344, 288],
  aria: '動畫把相鄰的格子一對一對合起來；合併的先後是示意，最後切成的 token 和 ID 是實際跑出來的。',
  build(k, n) {
    const S = [...'Serving·is·hard'], w = n ? 21 : 33, p = n ? 23 : 37, x0 = n ? 0 : 150, X = i => x0 + i * p, y1 = n ? 24 : 8, y3 = n ? 122 : 76, y4 = n ? 212 : 150, h = n ? 28 : 30;
    k.t(n ? 0 : 14, n ? 14 : 26, 'dg-cb', '① 先變成 byte'); S.forEach((c, i) => { k.r(X(i), y1, w, 26, 'dg-n-n', 2); k.m(X(i) + w / 2, y1 + 18, 'dg-mn-ink', c); });
    if (n) { k.t(0, 72, 'dg-c', '② 從 256 種 byte 開始，把最常相鄰出現的'); k.t(0, 90, 'dg-c', '一對合併成新 token，重複幾十萬次'); } else k.t(150, 58, 'dg-c', '② 從 256 種 byte 開始，把最常相鄰出現的一對合併成新 token，重複幾十萬次');
    // merges：[從第幾格, 到第幾格, 什麼時候]；final：最後的 token 與 ID
    const lane = (y, title, t0, step, merges, final) => { const cells = S.map((c, i) => k.r(X(i), y, w, h, 'dg-n-n', 2)); const M = merges.map(([a, b], j) => ({ a, b, at: t0 + 1.1 + j * step, r: k.r(X(a), y, X(b) - X(a) + w, h, 'dg-n-a', 2), o: k.el('rect', { x: X(a), y, width: X(b) - X(a) + w, height: h, rx: 2, class: 'dg-link-key' }) })); const single = final.filter(([a, b]) => a === b).map(([a]) => k.r(X(a), y, w, h, 'dg-n-a', 2));
      const L = S.map((c, i) => { const f = final.find(([a, b]) => i >= a && i <= b), last = Math.max(0, ...M.filter(m => m.a === f[0] && m.b === f[1]).map(m => m.at)), mid = (X(f[0]) + X(f[1]) + w) / 2; return { n: k.m(0, 0, 'dg-mn-ink', c), from: X(i) + w / 2, to: mid + (i - (f[0] + f[1]) / 2) * 7.2, last }; });
      const end = M.at(-1).at + .7, ids = final.map(([a, b, id]) => k.m((X(a) + X(b) + w) / 2, y + h + 18, 'dg-mn', id)), T = k.t(n ? 0 : 14, n ? y - 8 : y + 20, 'dg-cb', title);
      return t => { const u = k.go(t, t0 + .1, .6); k.op(cells, u); single.forEach(s => k.op(s, k.go(t, end - .3, .3))); M.forEach(m => { k.op(m.r, k.go(t, m.at + .15, .25)); k.op(m.o, k.cl((t - m.at) / .15) * (1 - k.cl((t - m.at - .5) / .25))); }); L.forEach(l => { const v = l.last ? k.go(t, l.last + .3, .4) : 0; k.mv(l.n, k.mix(l.from, l.to, v), y + h / 2 + 4); k.op(l.n, u); }); k.op(ids, (t - end) / .3); k.op(T, (t - t0) / .3); }; };
    const a = lane(y3, '③ Llama 3.1', .5, .62, [[4, 5], [1, 2], [8, 9], [4, 6], [12, 13], [3, 6], [7, 9], [11, 13], [1, 6], [11, 14], [10, 14]], [[0, 0, '50'], [1, 6, '20073'], [7, 9, '374'], [10, 14, '2653']]);
    const b = lane(y4, 'o200k_base', 8.6, .26, [[4, 5], [1, 2], [8, 9], [4, 6], [12, 13], [3, 6], [7, 9], [11, 14], [0, 2], [10, 14], [0, 6]], [[0, 6, '110058'], [7, 9, '382'], [10, 14, '3479']]);
    return t => { a(t); b(t); };
  } };

// ---------- LLM Inference Basics 第 9 章：temperature ----------
ANIM.temp = { total: 10.5, wide: [720, 236], narrow: [344, 470],
  build(k, n) {
    const W = ['好', '熱', '冷', '差', '悶', '乾'], P = [.45, .25, .15, .08, .04, .03], soft = T => { const e = P.map(p => p ** (1 / T)), s = e.reduce((a, b) => a + b); return e.map(v => v / s); }, sc = n ? 120 : 171.4;
    const pan = [[.5, '集中到最高分', 1.2, 3], [1, 'model 原本的機率', 0, 0], [1.5, '變平，冷門的也有機會', 5.6, 3]].map(([T, s, at, d], i) => { const x = n ? 0 : 14 + i * 236, y = n ? i * 157 : 10, H = n ? 150 : 216, base = y + (n ? 124 : 176), p = n ? 34 : 36, bx = x + (n ? 136 : 12), one = soft(1);
      k.r(x, y, n ? 344 : 224, H, 'dg-panel', 6); const head = k.t(x + 12, y + 22, 'dg-cb', ''), sub = n && i === 2 ? k.g(() => { k.t(x + 12, y + 42, 'dg-c', '變平，冷門的'); k.t(x + 12, y + 60, 'dg-c', '也有機會'); }) : k.t(x + 12, y + 40, 'dg-c', s);
      const bar = W.map((c, j) => { const X = bx + j * p, r = k.r(X, 0, 28, 0, 'dg-n-a', 1), f = j ? null : k.r(X, 0, 28, 0, 'dg-n-focus', 1), g = i === 1 ? null : k.el('rect', { x: X, y: base - one[j] * sc, width: 28, height: one[j] * sc, class: 'dg-ghost' }); k.m(X + 14, base + 18, 'dg-ls', c); return { r, f, g, v: k.m(X + 14, 0, 'dg-mn', '') }; }); return { T, at, d, head, sub, bar, base, i }; });
    return t => pan.forEach(q => { const u = q.d ? k.ez((t - q.at) / q.d) : 1, T = q.d ? k.mix(1, q.T, u) : 1, v = soft(T); k.say(q.head, 'T = ' + (u >= 1 || !q.d ? q.T : T.toFixed(1))); if (q.d) k.op(q.sub, (t - q.at - q.d + .2) / .4);
      q.bar.forEach((b, j) => { const h = Math.max(1.5, v[j] * sc); k.set(b.r, { y: q.base - h, height: h }); if (b.f) { k.set(b.f, { y: q.base - h, height: h }); k.op(b.f, q.i ? 0 : k.cl(u * 6)); } if (b.g) k.op(b.g, k.cl(u * 4) * .8); k.set(b.v, { y: q.base - Math.max(h, q.d ? k.cl(u * 4) * P[j] * sc : 0) - 4 }); k.say(b.v, v[j] < .01 ? '<.01' : v[j].toFixed(2).slice(1)); }); });
  } };

// ---------- Batching 第 2 章：平均一樣，一個中途停 3 秒（照實際速度放） ----------
ANIM.stall = { total: 11, wide: [720, 196], narrow: [344, 214],
  aria: '動畫照實際速度放 5 秒。',
  build(k, n) {
    const x0 = n ? 6 : 110, s = n ? 66 : 116, h = 26, Y = n ? [24, 108] : [24, 96], S0 = .5, T = [[...Array(100).keys()].map(i => i * .05), [...Array(100).keys()].map(i => i < 50 ? i * .02 : 3.975 + (i - 50) * .02)], cw = [n ? 2.4 : 4.6, n ? 1 : 1.7];
    k.t(n ? 6 : 20, n ? 16 : 42, 'dg-l', '平順'); k.t(n ? 6 : 20, n ? 100 : 114, 'dg-l', '有 stall'); const C = T.map((a, r) => { k.r(x0, Y[r], 4.95 * s, h, 'dg-n-n', 2).setAttribute('opacity', .45); return a.map(v => k.r(x0 + v * s, Y[r], cw[r], h, 'dg-n-a', 0)); });
    C.flat().forEach(r => k.set(r, { style: 'fill: var(--signal); fill-opacity: .55' }));
    const y = Y[1] + 13, pause = k.p('', 'dg-link-key'), stop = k.m(x0 + 2.475 * s, Y[1] - 7, 'dg-k', ''), ax = n ? 172 : 160; k.p(`M${x0},${ax} H${x0 + 5 * s}` + [0, 1, 2, 3, 4, 5].map(i => ` M${x0 + i * s},${ax - 4} v8`).join(''), 'dg-soft-link'); [0, 1, 2, 3, 4, 5].forEach(i => k.t(x0 + i * s, ax + 22, 'dg-mn', i + ' s', n && i === 0 ? 'start' : n && i === 5 ? 'end' : 'middle'));
    const head = k.el('path', { d: `M0,20 V${Y[0] + h + 4} M0,${Y[1] - 2} V${ax}`, class: 'dg-now' }), m1 = k.t(x0, Y[0] + 44, 'dg-c', 'TPOT 50 ms'), m2 = k.t(x0, Y[1] + 44, 'dg-c', 'TPOT 50 ms'), b1 = k.t(x0 + 78, Y[0] + 44, 'dg-c', '· 最大的 TBT 50 ms'), b2 = k.t(x0 + 78, Y[1] + 44, 'dg-k', '· 最大的 TBT 3,000 ms');
    return t => { const v = Math.min(5, t - S0); C.forEach((a, r) => a.forEach((q, i) => k.op(q, v >= T[r][i] && v >= 0 ? 1 : 0))); k.mv(head, x0 + Math.max(0, v) * s, 0); k.op(head, 1 - (t - S0 - 5) / .3);
      const a = 1, b = Math.min(3.975, v); if (v > a + .15) k.set(pause, { d: `M${x0 + a * s + 3},${y} H${x0 + b * s - 3}` }); k.op([pause, stop], v > a + .15 ? 1 : 0); k.say(stop, v < 3.975 ? `已經停了 ${Math.max(0, v - a).toFixed(1)} 秒` : '3 秒沒有新 token');
      k.op([m1, m2], (t - 6.2) / .4); k.op(b1, (t - 7.6) / .4); k.op(b2, (t - 8.6) / .4); };
  } };

// ---------- Batching 第 6 章：開頭相同，system prompt 只算一次 ----------
ANIM.reuse = { note: '動畫把 system prompt 切成 12 塊是示意。', total: 13, wide: [720, 218], narrow: [344, 292],
  aria: '動畫裡第 2、3 個 request 從第一塊開始和留著的結果比對，一樣就直接用，比到自己的問題不一樣才開始算。',
  build(k, n) {
    const N = 12, bx = n ? 0 : 100, bw = n ? 300 : 438, qw = n ? 37 : 34, w = bw / N, H = 32, Y = i => n ? 44 + i * 62 : 44 + i * 44, qx = bx + bw + 2, X = i => bx + i * w;
    if (n) k.t(0, 16, 'dg-h', '開頭相同，system prompt 只算一次'); else k.t(20, 20, 'dg-h', '開頭相同的三個 request：system prompt 只算一次');
    const rows = [0, 1, 2].map(i => { const y = Y(i); k.t(n ? 0 : 20, n ? y - 7 : y + 21, 'dg-cb', 'Request ' + (i + 1)); const base = k.r(bx, y, bw, H, 'dg-n-n'), fill = k.r(bx, y, 0, H, i ? 'dg-n-c' : 'dg-n-b'); k.p([...Array(N - 1).keys()].map(j => `M${X(j + 1).toFixed(1)},${y} v${H}`).join(' '), 'dg-gapline').setAttribute('style', 'stroke: var(--sheet); stroke-width: 1.5; fill: none'); const qn = k.r(qx, y, qw, H, 'dg-n-n'), q = k.r(qx, y, qw, H, 'dg-n-b'), qt = k.m(qx + qw / 2, y + 21, 'dg-ls', 'Q' + (i + 1)), t0 = k.m(bx + bw / 2, y + 21, 'dg-ls', 'system prompt'), t1 = k.m(bx + bw / 2, y + 21, 'dg-ls', i ? 'system prompt：cache hit，直接用' : n ? 'system prompt：prefill 2,400 個 token' : 'system prompt：prefill 2,400 個 token，算完留著'); return { y, base, fill, qn, q, qt, t0, t1, all: [base, qn, qt], out: k.t(n ? 344 : 584, n ? y - 7 : y + 21, i ? 'dg-k' : 'dg-cb', '', n ? 'end' : null) }; });
    const cmp = [1, 2].map(i => k.g(() => { k.r(-3, Y(0) - 3, w + 6, H + 6, 'dg-link-key'); k.r(-3, Y(i) - 3, w + 6, H + 6, 'dg-link-key'); })), diff = [1, 2].map(i => k.el('rect', { x: qx - 3, y: Y(i) - 3, width: qw + 6, height: H + 6, rx: 5, class: 'dg-link-key' }));
    const fin = n ? k.g(() => { k.t(0, 258, 'dg-cb', '合計 prefill 2,700 個 token；'); k.t(0, 278, 'dg-cb', '沒有 prefix cache 是 7,500 個，約 2.8 倍'); }) : k.t(20, 212, 'dg-cb', '合計 prefill 2,700 個 token；沒有 prefix cache 是 3 × 2,400 + 300 = 7,500 個，約 2.8 倍');
    if (n) k.t(0, 230, 'dg-c', '黃：這次要算的 · 藍：算過、留著的 KV'); else k.t(20, 194, 'dg-c', '黃：這個 request 要算的（Q 是它自己的問題） · 藍：engine 已經算過、留著的 KV');
    const T = [.4, 4.2, 8], sp = [0, .2, .13];
    return t => { rows.forEach((r, i) => { const a = T[i]; k.op([r.base, r.qn, r.qt], (t - a) / .3);
        if (!i) { const u = k.cl((t - a - .4) / 2.4); k.set(r.fill, { width: bw * u }); const q = k.cl((t - a - 2.8) / .2); k.op(r.q, q); k.op(r.t0, k.cl((t - a) / .3) * (1 - k.go(t, a + 3, .2))); k.op(r.t1, k.go(t, a + 3.1, .2)); k.say(r.out, (n ? 'prefill ' : '共 prefill ') + Math.round(2400 * u + 60 * q).toLocaleString('en-US')); k.op(r.out, (t - a - .4) / .2); return; }
        const s = a + .5, m = (t - s) / sp[i], hit = Math.max(0, Math.min(N, Math.floor(m))), stop = s + N * sp[i]; k.set(r.fill, { width: w * hit }); k.op(cmp[i - 1], m > 0 && m < N ? 1 : 0); k.mv(cmp[i - 1], X(Math.max(0, Math.min(N - 1, Math.floor(m)))), 0); k.op(diff[i - 1], t > stop && t < stop + .7 ? 1 : 0);
        k.op(r.t0, k.cl((t - a) / .3) * (1 - k.go(t, stop, .2))); k.op(r.t1, k.go(t, stop + .1, .2)); k.op(r.q, k.go(t, stop + .6, .25)); k.say(r.out, '只 prefill ' + [0, 150, 90][i]); k.op(r.out, (t - stop - .7) / .3); });
      k.op(fin, (t - 11.2) / .4); };
  } };
