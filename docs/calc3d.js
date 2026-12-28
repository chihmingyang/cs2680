/* Modern AI Systems — 立體圖（STYLE_ARTICLE 6〈立體圖〉）。
   只有第三個維度本身就是內容的圖才放這裡：體積是運算量、切掉哪一邊、往哪個方向下刀、走進下一層。
   用正投影畫方塊，輸出 SVG 字串，沒有外部套件。頁面在 calc.js 前面載入這一支；calc.js 把共用的零件
   （Draw、makePlayer）交給 cs2680Solid，播放、下一步、還原和其他動畫圖同一套。
   座標：x 向右、y 向上、z 往裡面。鏡頭固定在右前上方，所以看得到的永遠是正面、右側、上面。 */
window.cs2680Solid = function (K) {
  var FRAMES = K.FRAMES, CALCS = K.CALCS, Draw = K.Draw, makePlayer = K.makePlayer;
  var YAW = 30;

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function ease(f) { f = clamp(f, 0, 1); return f * f * (3 - 2 * f); }
  function mix(a, b, f) { return a + (b - a) * f; }
  function int(n) { return Math.round(n).toLocaleString('en-US'); }
  function n1(v) { return v.toFixed(1).replace(/\.0$/, ''); }
  /* 轉得越多，寬 w 的方塊右下角掉得越低：把整塊往上提一樣多，下面的字才不會壓到 */
  function lift(w, yaw) { return w * (Math.sin(yaw * Math.PI / 180) - 0.5) * 0.375; }

  /* 投影：世界座標的原點落在畫面的 (x0, y0)，yaw 是左右轉的角度，pitch 是往下看的角度 */
  function Cam(x0, y0, yaw, pitch, s) {
    var a = yaw * Math.PI / 180, p = (pitch || 22) * Math.PI / 180, k = s || 1;
    var c = Math.cos(a), n = Math.sin(a), u = Math.cos(p), v = Math.sin(p);
    return function (x, y, z) { return [x0 + k * (x * c + z * n), y0 - k * (y * u + (z * c - x * n) * v)]; };
  }
  function pts(P, list) { return list.map(function (q) { var r = P(q[0], q[1], q[2]); return n1(r[0]) + ',' + n1(r[1]); }); }
  function poly(d, P, list, cls) { d.raw('<polygon points="' + pts(P, list).join(' ') + '" class="' + cls + '"/>'); }
  function line(d, P, list, cls) { d.path('M' + pts(P, list).join(' L'), cls); }

  /* 一個方塊。b = [x, y, z, 寬, 高, 深]；faces 選要畫哪幾面（f 正面、r 右側、t 上面），被擋住的不畫，SVG 才不會太大 */
  function box(d, P, b, cls, faces) {
    var x = b[0], y = b[1], z = b[2], X = x + b[3], Y = y + b[4], Z = z + b[5], on = faces || 'frt';
    if (b[3] < 0.05 || b[4] < 0.05 || b[5] < 0.05) return;
    if (on.indexOf('t') >= 0) poly(d, P, [[x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z]], cls + ' f3 f3-t');
    if (on.indexOf('r') >= 0) poly(d, P, [[X, y, z], [X, y, Z], [X, Y, Z], [X, Y, z]], cls + ' f3 f3-r');
    if (on.indexOf('f') >= 0) poly(d, P, [[x, y, z], [X, y, z], [X, Y, z], [x, Y, z]], cls + ' f3');
  }
  /* 方塊原本的範圍：虛線框，只畫看得到的九條邊 */
  function ghost(d, P, b) {
    var x = b[0], y = b[1], z = b[2], X = x + b[3], Y = y + b[4], Z = z + b[5];
    var o = [[[x, y, z], [X, y, z], [X, Y, z], [x, Y, z], [x, y, z]], [[x, Y, z], [x, Y, Z], [X, Y, Z], [X, Y, z]], [[X, Y, Z], [X, y, Z], [X, y, z]]];
    d.path(o.map(function (l) { return 'M' + pts(P, l).join(' L'); }).join(' '), 'dg-ghost');
  }
  /* 三個面上的格線：x、y、z 三個方向各切幾格 */
  function grid(d, P, b, nx, ny, nz, faces) {
    var x = b[0], y = b[1], z = b[2], w = b[3], h = b[4], e = b[5], X = x + w, Y = y + h, Z = z + e, o = [], i, v, on = faces || 'frt';
    function L(p, q) { o.push('M' + pts(P, [p, q]).join(' L')); }
    var f = on.indexOf('f') >= 0, r = on.indexOf('r') >= 0, t = on.indexOf('t') >= 0;
    for (i = 1; i < nx; i++) { v = x + w * i / nx; if (f) L([v, y, z], [v, Y, z]); if (t) L([v, Y, z], [v, Y, Z]); }
    for (i = 1; i < ny; i++) { v = y + h * i / ny; if (f) L([x, v, z], [X, v, z]); if (r) L([X, v, z], [X, v, Z]); }
    for (i = 1; i < nz; i++) { v = z + e * i / nz; if (r) L([X, y, v], [X, Y, v]); if (t) L([x, Y, v], [X, Y, v]); }
    if (o.length) d.path(o.join(' '), 'f3-ln');
  }
  function at(ev, t) { var e = ev[0]; ev.forEach(function (v) { if (v <= t + 1e-9) e = v; }); return e; }
  function setYaw(api, v) { api.set('v', v + '°'); }

  /* ---------- 矩陣乘法是一塊積木 ----------
     Inference Basics 2.2：X（6 × 8,192）乘 W（8,192 × 128）。正面是 W、右側是 X、上面是結果，
     一片是一個 token 乘過整份 W。t = 進來幾個 token (0–6)。 */
  var MM = { W: 104, H: 150, D: 16, N: 6, C: 8, d: 8192, k: 128 };
  FRAMES.matmul = function (t, yaw) {
    var d = Draw('mm'), w = MM.W, h = MM.H, D = MM.D, n = Math.ceil(t - 1e-9), i;
    var A = Cam(58, 238 - lift(w, yaw), yaw), B = Cam(262, 238 - lift(w, yaw), yaw), cw = w / MM.C;
    d.text(14, 22, 'dg-h', '每個 token 都把整份 W 用一次：多一片和 W 一樣大的運算');
    box(d, A, [0, 0, 0, w, h, 5], 'dg-n-c');
    grid(d, A, [0, 0, 0, w, h, 5], MM.C, 1, 1, 'f');
    var al = A(0, h, 5), ab = A(w / 2, 0, 0);
    d.text(al[0] - 4, al[1] - 10, 'dg-cb', 'W：8,192 × 128');
    d.text(ab[0], 296, 'dg-c', 'weights，只有一份', 'middle');
    /* 還沒有 token 時，畫出第一片會落在哪裡 */
    if (t < 1) ghost(d, B, [0, 0, 0, w, h, D]);
    for (i = n - 1; i >= 0; i--) {
      var dz = D * clamp(t - i, 0, 1);
      if (i > 0) box(d, B, [0, 0, i * D, w, h, dz], 'dg-n-a', 'rt');
      else {
        box(d, B, [0, 0, 0, 2 * cw, h, dz], 'dg-n-a');
        box(d, B, [2 * cw, 0, 0, cw, h, dz], 'dg-n-focus');
        box(d, B, [3 * cw, 0, 0, w - 3 * cw, h, dz], 'dg-n-a');
      }
    }
    if (t >= 1) {
      grid(d, B, [3 * cw, 0, 0, w - 3 * cw, h, D], MM.C - 3, 1, 1, 'f');
      line(d, B, [[cw, 0, 0], [cw, h, 0]], 'f3-ln');
      var top = B(0, h, D * Math.max(1, t)), side = B(w, h * 0.42, D * Math.max(1, t));
      d.text(top[0], top[1] - 10, 'dg-cb', '上面 = 結果：' + (n || 1) + ' × 128');
      d.text(side[0] + 10, side[1], 'dg-cb', '右側 = X：' + (n || 1) + ' × 8,192');
      d.text(side[0] + 10, side[1] + 18, 'dg-c', '一個 token 一列');
    }
    var bb = B(w / 2, 0, 0);
    d.text(bb[0] + 8, 296, 'dg-c', '一片 = 一個 token', 'middle');
    d.rect(524, 62, 12, 12, 'dg-n-focus');
    d.text(542, 73, 'dg-cb', '一條 = 結果的一格');
    d.text(524, 93, 'dg-c', '8,192 次乘 + 8,192 次加');
    d.rect(524, 206, 12, 12, 'dg-n-a');
    d.text(542, 217, 'dg-cb', '一片 = 128 條');
    d.text(524, 237, 'dg-c', '2 × 8,192 × 128');
    d.text(524, 255, 'dg-c', '= W 參數數的 2 倍');
    d.text(14, 324, 'dg-k', (n || 0) + ' 片合計：2 × ' + (n || 0) + ' × 8,192 × 128 = ' + int(2 * (n || 0) * MM.d * MM.k) + ' 次運算（FLOP）');
    return d.html();
  };
  CALCS.matmul = function (fig, bx) {
    var EV = [0, 1, 2, 6];
    return makePlayer(fig, bx, {
      glide: true, speed: 1.2, hold: 2400,
      frame: function (t, s) { return FRAMES.matmul(t, s.v); },
      events: function () { return EV; },
      say: function (t) {
        var e = Math.ceil(t - 1e-9);   /* 和圖上的片數同一個算法 */
        if (e === 0) return '只有 W：8,192 × 128，共 1,048,576 個參數。還沒有 token 進來，一次運算都沒有做。';
        if (e === 1) return '第 1 個 token 進來：它的 8,192 個數在右側由上到下排開，和 W 的一欄（圖上的一條直條）對應相乘再加總，得到上面結果的一格。整份 W 的每個參數都做一次乘、一次加，運算次數是參數數的 2 倍，約 210 萬次。';
        if (e === 2) return '第 2 個 token 用的是同一份 W，後面再多一片。W 沒有變大，兩片合計約 419 萬次，是一片的 2 倍。';
        return e + ' 個 token 疊成 ' + e + ' 片，約 ' + int(2 * e * MM.d * MM.k / 1e4) + ' 萬次運算。W 還是只有一份：方塊的厚度就是這份 W 用了幾次。';
      },
      aria: function (t) { return '矩陣乘法的立體圖，已經有 ' + Math.ceil(t - 1e-9) + ' 個 token。'; },
      x: function (t) { return t < 1 ? 110 : 330; },
      show: function (t, s, api) {
        var n = Math.ceil(t - 1e-9);
        api.set('t', n + ' 個 token');
        setYaw(api, s.v);
      }
    });
  };

  /* ---------- 厚度是每個 byte 用幾次 ----------
     GPU Basics 3.3 與 3.5。正面是要從 HBM 讀的 bytes，厚度是讀進來的每個 byte 做幾次運算（intensity，FLOP/B）。
     左邊一塊大家共用；右邊是很多份各自的正面，每份只薄薄一片。厚度照比例：RIDGE = 206。 */
  var TH = { W: 96, H: 112, Z: 0.56, RIDGE: 206, SKIN: 5 };
  function thick(d, P, w, h, face, body, v, ridge) {
    var z = TH.Z * v, S = TH.SKIN;
    if (ridge && v < TH.RIDGE) ghost(d, P, [0, 0, 0, w, h, S + TH.Z * TH.RIDGE]);
    box(d, P, [0, 0, S, w, h, z], body, 'rt');
    box(d, P, [0, 0, 0, w, h, S], face);
    if (ridge && v >= TH.RIDGE) {
      var r = S + TH.Z * TH.RIDGE;
      line(d, P, [[0, h, r], [w, h, r], [w, 0, r]], 'dg-link dg-dash');
    }
  }
  /* cfg：左右兩邊的字，右邊一份的名字、厚度、一共幾份 */
  function thickPair(pre, t, yaw, cfg) {
    var d = Draw(pre), A = Cam(40, 236 - lift(TH.W, yaw), yaw), v = t, i, S = TH.SKIN;
    d.text(14, 22, 'dg-h', cfg.title);
    d.text(14, 52, 'dg-cb', cfg.left[0]);
    d.text(14, 70, 'dg-c', cfg.left[1]);
    thick(d, A, TH.W, TH.H, 'dg-n-c', 'dg-n-a', v, true);
    var rr = A(TH.W, TH.H * 0.5, S + TH.Z * Math.max(v, TH.RIDGE));
    d.text(rr[0] + 8, rr[1] - 6, 'dg-cb', '厚度 ' + Math.floor(v + 1e-9));
    d.text(rr[0] + 8, rr[1] + 12, 'dg-c', v >= TH.RIDGE + 1 ? '過了 206' : v >= TH.RIDGE ? '碰到 206' : '虛線：206');
    d.text(14, 286, 'dg-c', cfg.left[2]);
    d.text(380, 52, 'dg-cb', cfg.right[0]);
    d.text(380, 70, 'dg-c', cfg.right[1]);
    var many = cfg.count(t), shown = Math.min(6, Math.ceil(many - 1e-9)), th = cfg.each(t), w = 26, h = 86;
    for (i = shown - 1; i >= 0; i--) {
      var P = Cam(388 + i * 42, 224, yaw);
      if (i === shown - 1) ghost(d, P, [0, 0, 0, w, h, S + TH.Z * TH.RIDGE]);
      box(d, P, [0, 0, S, w, h, TH.Z * th], 'dg-n-focus', 'rt');
      box(d, P, [0, 0, 0, w, h, S], cfg.face);
      var q = P(w / 2, 0, 0);
      d.text(q[0], 252, 'dg-mn', cfg.name(i), 'middle');
    }
    if (many > shown) {
      d.text(706, 252, 'dg-cb', '… 共 ' + int(many) + ' 份', 'end');
    }
    d.text(380, 286, 'dg-k', cfg.thin(t));
    d.text(14, 318, 'dg-k', cfg.foot);
    return d.html();
  }
  FRAMES.batch3 = function (t, yaw) {
    return thickPair('b3', t, yaw, {
      title: 'Batch 加大：weights 那一塊變厚，KV cache 只是變多份',
      left: ['Weights：整個 batch 共用一份', '厚度 = 這一份用幾次 = batch', '正面 = 要讀的 weights'],
      right: ['KV cache：每個請求各讀自己的一份', '厚度 = 每份用幾次，別人用不到'],
      face: 'dg-n-d', name: function (i) { return 'R' + (i + 1); },
      count: function (b) { return Math.floor(b + 1e-9); }, each: function () { return 8; },
      thin: function () { return '每份的厚度停在約 8（GQA）；MHA 只有約 1'; },
      foot: '厚度就是 arithmetic intensity（FLOP/B）：碰到 ridge 206 之前，時間都花在讀'
    });
  };
  FRAMES.moe3 = function (t, yaw) {
    return thickPair('m3', t, yaw, {
      title: 'Token 一樣多：dense 的一份 weights 用很多次，MoE 的 256 份各用幾次',
      left: ['Dense：每個 token 走同一組 FFN weights', '厚度 = 這一份用幾次 = 幾個 token', '正面 = 一組 FFN weights'],
      right: ['MoE：router 替每個 token 挑 8 個 expert', '正面 = 一個 expert 自己的 weights，共 256 份'],
      face: 'dg-n-c', name: function (i) { return 'E' + i; },
      count: function () { return 256; }, each: function (b) { return b * 8 / 256; },
      thin: function (b) { return '每個 expert 平均分到 ' + int(b) + ' × 8 ÷ 256 = ' + n1(b * 8 / 256) + ' 個 token'; },
      foot: '每份 weights 讀一次只用約 ' + n1(t * 8 / 256) + ' 次，遠低於 ridge 206：又回到 memory-bound'
    });
  };
  /* says[k]：停在 k 的那一句；says.mid(v)：兩站之間的那一句，只看有沒有過 ridge，不寫數字，播放時才不會一直換 */
  function thickPlayer(name, EV, says, x, show) {
    return function (fig, bx) {
      return makePlayer(fig, bx, {
        glide: true, speed: 60, hold: 2600,
        frame: function (t, s) { return FRAMES[name](t, s.v); },
        events: function () { return EV; },
        say: function (t) { var v = Math.floor(t + 1e-9); return t - v < 1e-6 && says[v] || says.mid(v); },
        aria: function () { return '立體圖。'; },
        x: function (t) { return x(at(EV, t)); },
        show: function (t, s, api) { setYaw(api, s.v); show(t, api); }
      });
    };
  }
  CALCS.batch3 = thickPlayer('batch3', [1, 32, 206, 256], {
    1: 'Batch 1：一份 weights 讀進來，只給 1 個 token 用，薄得像一張紙，intensity 約 1。這就是只用到 0.5% 算力的那個情況。',
    32: 'Batch 32：weights 還是讀一份，厚度變成 32。右邊的 KV cache 從 1 份變成 32 份（圖上只畫 6 份），每一份還是一樣薄。',
    206: 'Batch 約 206：weights 那一塊的厚度碰到 ridge，讀這份 weights 和用它算一樣久。',
    256: 'Batch 256：weights 的 intensity 是 256，過了 ridge。KV cache 要讀 256 份，每份還是只有約 8：batch 分攤不了它。',
    mid: function (v) {
      return v < TH.RIDGE ? '碰到 ridge 206 之前：weights 還是讀一份，厚度就是 batch。KV cache 的份數跟著 batch 變多，每份還是一樣薄。' :
        '過了 ridge 206：讀這份 weights 比用它算還快。KV cache 的份數還在跟著 batch 變多，每份還是一樣薄。';
    }
  }, function (e) { return e === 32 ? 520 : 150; }, function (t, api) {
    api.set('t', 'batch ' + Math.floor(t + 1e-9));
  });
  CALCS.moe3 = thickPlayer('moe3', [32, 128, 256], {
    32: '32 個 token：dense 的厚度是 32。MoE 的每個 token 挑 8 個 expert，32 × 8 = 256 次分給 256 個 expert，每個平均 1 次。',
    128: '128 個 token：dense 的厚度是 128。MoE 的每個 expert 平均 4 次，256 份 weights 卻幾乎每一份都要讀進來。',
    256: '256 個 token：dense 的厚度是 256，過了 ridge 206。MoE 的 256 份 weights 都要讀，每份平均只給 8 個 token 用，厚度只有 8，時間又花在讀。',
    mid: function (v) {
      return 'Dense 的厚度等於 token 數，' + (v < TH.RIDGE ? '還沒碰到' : '已經碰到') + ' ridge 206。MoE 的每個 expert 平均只分到 token 數的 1/32，薄得多。';
    }
  }, function (e) { return e === 128 ? 520 : 150; }, function (t, api) {
    api.set('t', Math.floor(t + 1e-9) + ' 個 token');
  });

  /* ---------- KV cache 是一塊積木 ----------
     KV-cache Architectures 1.1：寬是 token、高是層、深是一格裡的 K 和 V。
     t = decode 走到第幾步 (0–3)；prompt 有 5 個 token，每一步前半在讀、後半多一片。 */
  var KG = { C: 38, L: 26, GAP: 34, E: 56, P: 5 };
  FRAMES.kvgrow = function (t, yaw) {
    var d = Draw('kg'), P = Cam(112, 206 - 0.8 * lift(KG.C * 8, yaw), yaw), C = KG.C, L = KG.L, E = KG.E, k = Math.floor(t + 1e-9), f = t - k;
    var n = KG.P + k, reading = f > 1e-6, rd = reading ? Math.min(1, f / 0.6) * n : 0, grow = reading ? clamp((f - 0.6) / 0.4, 0, 1) : 0;
    var cols = n + (grow > 0 ? 1 : 0), names = ['Layer 1', 'Layer 2', 'Layer 79', 'Layer 80'], ys = [0, L, 2 * L + KG.GAP, 3 * L + KG.GAP], H = 4 * L + KG.GAP;
    var X = (cols - 1) * C + (grow > 0 ? C * grow : C);
    function cls(i) {
      if (i >= n) return 'dg-n-focus';
      if (reading) return i < rd ? 'dg-n-b' : 'dg-n-a';
      return k > 0 && i === n - 1 ? 'dg-n-focus' : 'dg-n-a';
    }
    d.text(14, 22, 'dg-h', '寬是 token，高是層，深是一格佔的 bytes（K 和 V）');
    ys.forEach(function (y, r) {
      if (r === 2) [[0, 0], [X, 0], [X, E]].forEach(function (q) { line(d, P, [[q[0], 2 * L, q[1]], [q[0], y, q[1]]], 'dg-soft-link dg-dash'); });
      for (var i = 0; i < cols; i++) {
        var w = i >= n ? C * grow : C, last = i === cols - 1;
        box(d, P, [i * C, y, 0, w, L, E], cls(i), 'f' + (r === 1 || r === 3 ? 't' : '') + (last ? 'r' : ''));
      }
      var a = P(0, y + L / 2, 0);
      d.text(a[0] - 8, a[1] + 5, 'dg-c', names[r], 'end');
      if (r === 1 || r === 3) line(d, P, [[0, y + L, E / 2], [X, y + L, E / 2]], 'f3-ln');
      line(d, P, [[X, y, E / 2], [X, y + L, E / 2]], 'f3-ln');
    });
    var g = P(0, 2 * L + KG.GAP / 2, 0);
    d.text(g[0] - 8, g[1] + 5, 'dg-c', '中間 76 層', 'end');
    for (var i = 0; i < cols; i++) {
      var b = P((i + 0.5) * C, 0, 0), fresh = i === cols - 1 && (k > 0 || grow > 0) && (!reading || grow > 0);
      d.text(b[0] - 3, b[1] + 20, fresh ? 'dg-k' : 'dg-mn', 't' + (i + 1), 'middle');
    }
    /* 箭頭是這一步讀的範圍：剛多出來的那一片下一步才讀得到 */
    var rn = !reading && k > 0 ? n - 1 : n, h0 = P(0, H + 12, E / 2), h1 = P(rn * C, H + 12, E / 2);
    d.path('M' + n1(h0[0]) + ',' + n1(h0[1]) + ' L' + n1(h1[0]) + ',' + n1(h1[1]), 'dg-link-key');
    var dx = h1[0] - h0[0], dy = h1[1] - h0[1], m = Math.sqrt(dx * dx + dy * dy); dx /= m; dy /= m;
    d.raw('<polygon points="' + [[h1[0] + 8 * dx, h1[1] + 8 * dy], [h1[0] - 4 * dy, h1[1] + 4 * dx], [h1[0] + 4 * dy, h1[1] - 4 * dx]]
      .map(function (q) { return n1(q[0]) + ',' + n1(q[1]); }).join(' ') + '" class="dg-fill-key"/>');
    d.text(486, 78, 'dg-k', '讀');
    d.text(510, 78, 'dg-c', '每產生一個 token，每一層');
    d.text(510, 96, 'dg-c', '把自己那一列從頭讀到尾');
    d.text(486, 136, 'dg-cb', '存');
    d.text(510, 136, 'dg-c', '80 列 × ' + n + ' 欄，全部留著');
    d.text(510, 154, 'dg-c', '到 request 結束');
    d.text(486, 194, 'dg-cb', '長');
    d.text(510, 194, 'dg-c', '每多一個 token，每一層');
    d.text(510, 212, 'dg-c', '都多一格：多出一整片');
    d.text(14, 316, 'dg-c', '一片 = 一個 token 在 80 層留下的 K 和 V；一格的前半是 K，後半是 V');
    return d.html();
  };
  CALCS.kvgrow = function (fig, bx) {
    var EV = [0, 1, 2, 3];
    return makePlayer(fig, bx, {
      glide: true, speed: 0.55, hold: 2200,
      frame: function (t, s) { return FRAMES.kvgrow(t, s.v); },
      events: function () { return EV; },
      say: function (t) {
        var e = at(EV, t);
        if (e === 0) return 'Prompt 的 5 個 token 已經存好。每個 token 是一整片，從 Layer 1 到 Layer 80 各一格。';
        if (e === 1) return '第 1 步：每一層把自己那一列的 5 格讀完，再加上新 token 的 1 格。80 層各加一格，合起來是一整片。';
        if (e === 2) return '第 2 步：這次每一層要讀 6 格，讀完又多一片。';
        return '第 3 步：每一層讀 7 格，存到 8 格。Token 越多，要存的和每一步要讀的一起變多。';
      },
      aria: function (t) { return 'KV cache 的立體圖，已經有 ' + (KG.P + Math.floor(t + 1e-9)) + ' 個 token。'; },
      x: function () { return 210; },
      show: function (t, s, api) {
        var n = KG.P + Math.floor(t + 1e-9);
        api.set('t', at(EV, t) === 0 ? 'prompt 結束' : '第 ' + at(EV, t) + ' 步');
        setYaw(api, s.v);
      }
    });
  };

  /* KV-cache Architectures 1.5：每一類做法往哪個方向切。八個小方塊，虛線是原本的大小。t = 切到第幾個 (0–8)。 */
  var KC = { C: 11, L: 14, E: 40, N: 8, R: 4, X: [14, 192, 370, 548], Y: [62, 262] };
  var KCUTS = [
    ['GQA', '幾個 query head 共用一份', 'z', 0.25],
    ['MLA', '整格換成短的 latent', 'z', 0.14],
    ['FP8', '每個數 2 bytes 改 1 byte', 'z', 0.5],
    ['CLA、YOCO', '幾層共用同一列', 'y', 0],
    ['Sliding window', '只留最近的 token', 'x', 3],
    ['Linear attention', '寫進固定大小的 state', 's', 1.5],
    ['CSA、HCA', '幾個 token 併成一格', 'm', 0],
    ['Sparse attention', '全部照存，只讀挑中的', 'r', 0]
  ];
  function kvMini(d, P, kind, val, f) {
    var C = KC.C, L = KC.L, E = KC.E, W = C * KC.N, H = L * KC.R, i, x, e, red = 'dg-link-key';
    ghost(d, P, [0, 0, 0, W, H, E]);
    if (kind === 'z') {
      e = mix(E, E * val, f);
      box(d, P, [0, 0, 0, W, H, e], 'dg-n-a');
      grid(d, P, [0, 0, 0, W, H, e], KC.N, KC.R, 1);
      if (f > 0) line(d, P, [[0, H, e], [W, H, e], [W, 0, e]], red);
    } else if (kind === 'y') {
      for (i = 0; i < KC.R; i++) {
        var gone = i % 2 === 1, h = gone ? L * (1 - f) : L;
        box(d, P, [0, i * L, 0, W, h, E], 'dg-n-a');
        if (h > 0.05) grid(d, P, [0, i * L, 0, W, h, E], KC.N, 1, 1);
        if (!gone && f > 0) line(d, P, [[0, (i + 1) * L, 0], [W, (i + 1) * L, 0], [W, (i + 1) * L, E]], red);
      }
    } else if (kind === 'x' || kind === 's') {
      x = mix(0, W - C * val, f);
      var c = kind === 's' && f > 0 ? 'dg-n-b' : 'dg-n-a';
      box(d, P, [x, 0, 0, W - x, H, E], c);
      if (kind === 'x' || f === 0) for (i = 0; i < KC.N; i++) if (i * C > x) line(d, P, [[i * C, 0, 0], [i * C, H, 0], [i * C, H, E]], 'f3-ln');
      grid(d, P, [x, 0, 0, W - x, H, E], 1, KC.R, 1);
      if (f > 0) line(d, P, [[x, 0, 0], [x, H, 0], [x, H, E]], red);
    } else if (kind === 'm') {
      for (i = 0; i < 2; i++) {
        var w = mix(4 * C, C, f);
        x = i * 4 * C + (4 * C - w);
        box(d, P, [x, 0, 0, w, H, E], 'dg-n-a');
        grid(d, P, [x, 0, 0, w, H, E], f > 0 ? 1 : 4, KC.R, 1);
        if (f > 0) line(d, P, [[x, 0, 0], [x, H, 0], [x, H, E]], red);
      }
    } else {
      for (i = 0; i < KC.N; i++) box(d, P, [i * C, 0, 0, C, H, E], f > 0.5 && (i === 1 || i === 4 || i === 6) ? 'dg-n-focus' : 'dg-n-a', i === KC.N - 1 ? 'frt' : 'ft');
      grid(d, P, [0, 0, 0, W, H, E], 1, KC.R, 1);
    }
  }
  FRAMES.kvcut = function (t, yaw) {
    var d = Draw('kc');
    d.text(14, 22, 'dg-h', '同一塊 KV cache，每個做法從哪個方向切');
    [[0, 0, 3, '切深度：一格變小'], [3, 0, 1, '切高度：列變少'], [0, 1, 3, '切寬度：每一列的格數變少'], [3, 1, 1, '不切：讀的變少']].forEach(function (g) {
      var x = KC.X[g[0]], y = KC.Y[g[1]] - 10;
      d.text(x, y, 'dg-cb', g[3]);
      d.path('M' + x + ',' + (y + 8) + ' L' + (KC.X[g[0] + g[2] - 1] + 158) + ',' + (y + 8), 'dg-soft-link');
    });
    KCUTS.forEach(function (c, i) {
      var col = i % 4, row = i >> 2, x = KC.X[col], y = KC.Y[row], P = Cam(x + 8, y + 88, yaw);
      kvMini(d, P, c[2], c[3], ease(t - i));
      d.text(x, y + 134, 'dg-cb', c[0]);
      d.text(x, y + 152, 'dg-c', c[1]);
    });
    return d.html();
  };
  CALCS.kvcut = function (fig, bx) {
    var EV = [0, 1, 2, 3, 4, 5, 6, 7, 8], S = [
      '八塊都還沒切：寬是 token，高是層，深是一格佔的 bytes。',
      'GQA 切深度：幾個 query head 共用一份 K、V，KV head 變少，一格就變薄。',
      'MLA 也切深度：不存 K、V，改存一個短很多的 latent，要用時才展開。',
      'FP8 還是切深度：K、V 的數一個都沒少，每個數從 2 bytes 變成 1 byte，一格就變薄。',
      'CLA 和 YOCO 切高度：幾層共用同一列，這一列只存一份，共用的每一層都來讀它。',
      'Sliding window 切寬度：只留最近的 token，更早的整片丟掉。',
      'Linear attention 不替每個 token 留一格，全部寫進一塊固定大小的 state。Token 再多，它也不會變寬。',
      'CSA 和 HCA 是 DeepSeek-V4 的做法，也切寬度：相鄰幾個 token 併成一格再存，格數變少。',
      'Sparse attention 一刀都沒切，存的一樣多；每一步只讀挑中的幾片，深紅色。'
    ];
    return makePlayer(fig, bx, {
      glide: true, speed: 1, hold: 2000,
      frame: function (t, s) { return FRAMES.kvcut(t, s.v); },
      events: function () { return EV; },
      say: function (t) { return S[at(EV, t)]; },
      aria: function (t) { return '八種做法的立體圖，看到第 ' + at(EV, t) + ' 種。'; },
      x: function (t) { var i = Math.max(0, Math.ceil(t - 1e-9) - 1); return KC.X[i % 4] + 80; },
      show: function (t, s, api) { var e = at(EV, t); api.set('t', e ? '第 ' + e + ' 種，共 8 種' : '還沒切'); setYaw(api, s.v); }
    });
  };

  /* ---------- Parallelism 是往哪個方向下刀 ----------
     Multi-GPU Parallelism 1.3：同一塊工作，寬是每一層的矩陣、高是層、深是 request（或 token）。
     t = 切到第幾種 (0–5)。深紅的面是切開之後 GPU 之間要傳資料的地方。 */
  var SP = { W: 92, H: 80, E: 60, X: [14, 254, 494], Y: [34, 234], G: ['dg-n-a', 'dg-n-b', 'dg-n-c', 'dg-n-d'] };
  var SPLITS = [
    ['Data parallelism', '切深：每張一整份 model', '不用傳', 'dg-c'],
    ['Tensor parallelism', '切寬：每一層的矩陣', '每一層都要傳', 'dg-k'],
    ['Pipeline parallelism', '切高：每張連續幾層', '只在 3 個交界傳', 'dg-k'],
    ['Expert parallelism', '切寬：MoE 的 expert', 'token 送去 expert 再送回', 'dg-k'],
    ['Context parallelism', '切深：這塊的深是 token', '要讀別張的 K、V', 'dg-k']
  ];
  function splitMini(d, P, kind, f) {
    var W = SP.W, H = SP.H, E = SP.E, G = SP.G, i, g;
    if (f <= 0) { box(d, P, [0, 0, 0, W, H, E], 'dg-n-n'); return; }
    if (kind === 0 || kind === 4) {
      g = 22 * f;
      for (i = 3; i >= 0; i--) {
        box(d, P, [0, 0, i * (E / 4 + g), W, H, E / 4], G[i]);
        if (kind === 4 && i > 0) poly(d, P, [[0, 0, i * (E / 4 + g)], [W, 0, i * (E / 4 + g)], [W, H, i * (E / 4 + g)], [0, H, i * (E / 4 + g)]], 'dg-n-focus f3');
      }
    } else if (kind === 1 || kind === 3) {
      var n = kind === 1 ? 4 : 8, per = n / 4, w = W / n;
      g = 12 * f;
      for (i = 0; i < n; i++) {
        var q = Math.floor(i / per), x = i * w + q * g + (kind === 3 ? (i % 2) * 2 * f : 0), b = [x, 0, 0, w, H, E];
        box(d, P, b, G[q]);
        if (i % per === per - 1 && q < 3) poly(d, P, [[x + w, 0, 0], [x + w, 0, E], [x + w, H, E], [x + w, H, 0]], 'dg-n-focus f3');
        if (kind === 1) grid(d, P, b, 1, 8, 1, 'f');
      }
    } else {
      g = 10 * f;
      for (i = 0; i < 4; i++) {
        var y = i * (H / 4 + g);
        box(d, P, [0, y, 0, W, H / 4, E], G[i]);
        if (i < 3) poly(d, P, [[0, y + H / 4, 0], [W, y + H / 4, 0], [W, y + H / 4, E], [0, y + H / 4, E]], 'dg-n-focus f3');
        grid(d, P, [0, y, 0, W, H / 4, E], 1, 2, 1, 'f');
      }
    }
  }
  FRAMES.split5 = function (t, yaw) {
    var d = Draw('s5'), c = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]];
    d.text(14, 22, 'dg-h', '同一塊工作分給 4 張 GPU：五種切法，深紅的面要傳資料');
    function P(i) { return Cam(SP.X[c[i][0]] + (i ? 40 : 62), SP.Y[c[i][1]] + 124 - lift(128, yaw), yaw); }
    /* 第 0 格：還沒切的一塊，標三個方向 */
    var K0 = P(0);
    box(d, K0, [0, 0, 0, SP.W, SP.H, SP.E], 'dg-n-n');
    grid(d, K0, [0, 0, 0, SP.W, SP.H, SP.E], 1, 8, 1, 'fr');
    var h = K0(0, SP.H / 2, 0), z = K0(SP.W, 0, SP.E * 0.6), y0 = SP.Y[0];
    d.text(h[0] - 6, h[1] + 5, 'dg-cb', '高：層', 'end');
    d.text(K0(SP.W / 2, 0, 0)[0] - 4, K0(SP.W / 2, 0, 0)[1] + 18, 'dg-cb', '寬：矩陣', 'middle');
    d.text(z[0] + 4, z[1] + 12, 'dg-cb', '深：request');
    d.text(SP.X[0], y0 + 172, 'dg-c', '正面 = 整份 weights');
    SPLITS.forEach(function (s, i) {
      var x = SP.X[c[i + 1][0]], y = SP.Y[c[i + 1][1]];
      splitMini(d, P(i + 1), i, ease(t - i));
      d.text(x, y + 156, 'dg-cb', s[0]);
      d.text(x, y + 174, 'dg-c', s[1]);
      if (t >= i + 1 - 1e-9) d.text(x, y + 192, s[3], s[2]);
    });
    d.text(14, 452, 'dg-c', '顏色 = 哪一張 GPU');
    SP.G.forEach(function (g, i) { d.rect(140 + i * 76, 441, 12, 12, g); d.text(158 + i * 76, 452, 'dg-c', 'GPU ' + i); });
    d.rect(458, 441, 12, 12, 'dg-n-focus');
    d.text(476, 452, 'dg-k', '深紅的面 = GPU 之間要傳資料');
    return d.html();
  };
  CALCS.split5 = function (fig, bx) {
    var EV = [0, 1, 2, 3, 4, 5], S = [
      '一塊工作：高是層，寬是每一層的矩陣，深是一批 request，正面就是整份 weights。現在要分給 4 張 GPU。',
      'Data parallelism 切深：每一片是幾個 request，正面還是完整的，所以每張 GPU 要放一整份 model。Request 之間互不相干，不用傳資料。',
      'Tensor parallelism 切寬：每一層的矩陣直切成 4 份，每張 GPU 只算出這一層結果的一部分。合起來才能進下一層，所以每一層都要傳。',
      'Pipeline parallelism 切高：每張 GPU 負責連續的幾層。上一張算完才把結果交給下一張，所以只有 3 個交界要傳，同一段的層和層之間不用。',
      'Expert parallelism 也切寬，切的是 MoE 的 expert：圖上 8 個 expert，每張 GPU 放 2 個。Token 要送到它挑中的 expert 那一張，算完再送回來。',
      'Context parallelism 切深，但這一塊的深是同一個 prompt 的 token，不是 request。後面的 token 要讀前面 token 的 K、V，那些在別張 GPU 上，所以要傳。'
    ];
    return makePlayer(fig, bx, {
      glide: true, speed: 0.9, hold: 2800,
      frame: function (t, s) { return FRAMES.split5(t, s.v); },
      events: function () { return EV; },
      say: function (t) { return S[at(EV, t)]; },
      aria: function (t) { return '五種切法的立體圖，看到第 ' + at(EV, t) + ' 種。'; },
      x: function (t) { var i = Math.ceil(t - 1e-9); return SP.X[[0, 1, 2, 0, 1, 2][i]] + 100; },
      show: function (t, s, api) { var e = at(EV, t); api.set('t', e ? '第 ' + e + ' 種，共 5 種' : '還沒切'); setYaw(api, s.v); }
    });
  };

  /* ---------- 走進一張 GPU ----------
     GPU Basics 4.2：H200 → 一個 SM → 一個 partition。t = 走到哪一站 (0–2)，3 是三站並排的靜態圖。 */
  function camAt(cx, cy, yaw, pitch, s, q) {
    var P0 = Cam(0, 0, yaw, pitch, s), o = P0(q[0], q[1], q[2]);
    return Cam(cx - o[0], cy - o[1], yaw, pitch, s);
  }
  var GZ = {
    yaw: 32,
    st: [
      { mid: [150, 8, 90], focus: [207, 14, 24], pitch: 36, big: 1.3, slot: [118, 160, 0.66], c: [360, 184] },
      { mid: [121, 40, 24], focus: [217, 50, 24], pitch: 22, big: 1.5, slot: [338, 168, 0.66], c: [360, 184] },
      { mid: [36, 66, 28], focus: [36, 66, 28], pitch: 24, big: 1.25, slot: [506, 170, 1], c: [300, 184] }
    ]
  };
  var UNITS = [['dg-n-focus', 'Tensor Core', '矩陣乘法'], ['dg-n-a', '32 個 FP32 core', '其他的加減乘除'], ['dg-n-c', '64 KB registers', ''], ['dg-n-b', 'warp scheduler', '每 cycle 發 1 條指令']];
  function gzDraw(d, k, P) {
    var i, j, o = [];
    if (k === 0) {
      box(d, P, [0, 0, 0, 300, 6, 180], 'dg-n-n');
      function hbm(x) { for (var r = 2; r >= 0; r--) { var b = [x, 6, 8 + r * 58, 46, 26, 46]; box(d, P, b, 'dg-n-c'); grid(d, P, b, 1, 6, 1, 'fr'); } }
      hbm(10);
      box(d, P, [70, 6, 12, 160, 6, 156], 'dg-n-n');
      for (j = 10; j >= 0; j--) for (i = 0; i < 12; i++) {
        if (i === 11 && j === 0) continue;
        var x = 74 + i * 12.8, z = 16 + j * 13.6;
        o.push('M' + pts(P, [[x, 12, z], [x + 11, 12, z], [x + 11, 12, z + 11.6], [x, 12, z + 11.6]]).join(' L') + 'Z');
      }
      d.path(o.join(''), 'dg-n-a');
      box(d, P, [74 + 11 * 12.8, 12, 16, 11, 7, 11.6], 'dg-n-focus');
      hbm(244);
    } else if (k === 1) {
      box(d, P, [-8, 0, -6, 260, 14, 62], 'dg-n-d');
      for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) box(d, P, [i * 64, 14 + j * 17, 0, 50, 16, 48], UNITS[j][0]);
    } else {
      for (j = 0; j < 4; j++) {
        var b = [0, j * 40, 0, 72, 15, 56];
        box(d, P, b, UNITS[j][0]);
        if (j === 1) grid(d, P, b, 8, 1, 4, 'frt');
      }
    }
  }
  function gzLabels(d, P, big) {
    UNITS.forEach(function (u, j) {
      var a = P(72, j * 40 + 8, 56);
      d.text(a[0] + 10, a[1] + 2, j === 0 ? 'dg-k' : 'dg-cb', u[1]);
      if (u[2]) d.text(a[0] + 10, a[1] + 19, 'dg-c', u[2] + (big && j === 1 ? '（normalization 這類）' : ''));
    });
  }
  FRAMES.gpuzoom = function (t) {
    var d = Draw('gz'), k = Math.floor(t + 1e-9), f = ease(t - k), S = GZ.st, end = t >= 3 - 1e-9;
    function op(v, fn) { if (v < 0.02) return; if (v > 0.99) { fn(); return; } d.raw('<g opacity="' + v.toFixed(2) + '">'); fn(); d.raw('</g>'); }
    function big(i, m) { return camAt(S[i].c[0], S[i].c[1], GZ.yaw, S[i].pitch, S[i].big * (m || 1), S[i].mid); }
    function slot(i) { return camAt(S[i].slot[0], S[i].slot[1], GZ.yaw, S[i].pitch, S[i].slot[2], S[i].mid); }
    d.text(14, 22, 'dg-h', end || k >= 2 && f > 0 ? '從一張 GPU 走進一個 partition' : ['一張 H200：中間是 132 個 SM，兩側是 6 個 HBM stack', '走進一個 SM：4 個一樣的 partition', '走進一個 partition：主要的 4 種單元'][Math.round(t)]);
    if (!end && k < 2) {
      if (f > 0) {
        var p0 = big(k)(S[k].focus[0], S[k].focus[1], S[k].focus[2]);
        var P = camAt(mix(p0[0], 360, f), mix(p0[1], 184, f), GZ.yaw, S[k].pitch, S[k].big * (1 + 4 * f), S[k].focus);
        d.raw('<clipPath id="gz-clip"><rect x="0" y="34" width="720" height="322"/></clipPath><g clip-path="url(#gz-clip)">');
        op(1 - clamp((f - 0.45) / 0.35, 0, 1), function () { gzDraw(d, k, P); });
        op(clamp((f - 0.5) / 0.4, 0, 1), function () { gzDraw(d, k + 1, big(k + 1, mix(0.3, 1, f))); });
        d.raw('</g>');
      } else {
        gzDraw(d, k, big(k));
        d.text(360, 330, 'dg-k', k === 0 ? '深紅那一格是 1 個 SM，下一步走進去' : '最右邊那一疊是 1 個 partition，下一步走進去', 'middle');
      }
      return d.html();
    }
    if (!end && f === 0) { var B = big(2); gzDraw(d, 2, B); gzLabels(d, B, true); return d.html(); }
    /* 三站並排；從第 2 站退回來時，前兩站淡入、第三站移到自己的位置 */
    var e = end ? 1 : f, s2 = S[2], P2 = camAt(mix(s2.c[0], s2.slot[0], e), mix(s2.c[1], s2.slot[1], e), GZ.yaw, s2.pitch, mix(s2.big, s2.slot[2], e), s2.mid);
    var A = slot(0), M = slot(1);
    op(clamp((e - 0.4) / 0.6, 0, 1), function () {
      var a = A(S[0].focus[0], 19, 27.6), a2 = A(S[0].focus[0] + 11, 12, 16), m1 = M(-8, 82, 48), m2 = M(-8, 0, -6), q = M(242, 82, 48), q2 = M(242, 14, 0), r = P2(0, 135, 56), r2 = P2(0, 0, 0);
      d.path('M' + n1(a[0]) + ',' + n1(a[1]) + ' L' + n1(m1[0]) + ',' + n1(m1[1]) + ' M' + n1(a2[0]) + ',' + n1(a2[1]) + ' L' + n1(m2[0]) + ',' + n1(m2[1]) +
        ' M' + n1(q[0]) + ',' + n1(q[1]) + ' L' + n1(r[0]) + ',' + n1(r[1]) + ' M' + n1(q2[0]) + ',' + n1(q2[1]) + ' L' + n1(r2[0]) + ',' + n1(r2[1]), 'dg-soft-link dg-dash');
      gzDraw(d, 0, A);
      gzDraw(d, 1, M);
    });
    gzDraw(d, 2, P2);
    if (!end) return d.html();
    gzLabels(d, P2, false);
    d.text(14, 58, 'dg-cb', '一張 H200');
    d.text(14, 76, 'dg-c', '132 個 SM，深紅是其中 1 個');
    d.text(254, 58, 'dg-cb', '1 個 SM');
    d.text(254, 76, 'dg-c', '4 個一樣的 partition');
    d.text(478, 58, 'dg-cb', '1 個 partition');
    d.text(14, 268, 'dg-c', '兩側是 6 個 HBM stack');
    d.text(254, 268, 'dg-c', '底座是共用的 L1／shared');
    d.text(254, 286, 'dg-c', 'memory，256 KB');
    d.text(254, 308, 'dg-c', '最多 64 個 warp、2,048 個 thread 待命');
    d.text(478, 286, 'dg-c', '一個 SM 每 cycle 最多發 4 條');
    d.text(14, 344, 'dg-k', '132 個 SM × 4 個 partition × 32 個 FP32 core = 16,896 個 core');
    return d.html();
  };
  CALCS.gpuzoom = function (fig, bx) {
    var EV = [0, 1, 2, 3], S = [
      '一張 H200：中間的晶片上排著 132 個 SM，兩側是 6 個 HBM stack。深紅的那一格是其中 1 個 SM。',
      '走進這個 SM：4 個一樣的 partition，站在同一塊 256 KB 的 L1／shared memory 上。',
      '走進其中一個 partition：1 個 warp scheduler、64 KB registers、32 個 FP32 core、1 個 Tensor Core。',
      '三站放在一起看：132 個 SM，每個 4 個 partition，每個 partition 32 個 FP32 core，相乘就是 16,896 個 core。'
    ];
    return makePlayer(fig, bx, {
      glide: true, speed: 0.6, hold: 2600,
      frame: function (t) { return FRAMES.gpuzoom(t); },
      events: function () { return EV; },
      say: function (t) { return S[at(EV, t)]; },
      aria: function (t) { return '走進 GPU 的立體圖，第 ' + (at(EV, t) + 1) + ' 站。'; },
      x: function (t) { return t >= 3 ? 160 : 380; },
      show: function (t, s, api) { api.set('t', ['整張 GPU', '1 個 SM', '1 個 partition', '三站並排'][at(EV, t)]); }
    });
  };

  /* ---------- Tensor Core 的一條指令是一塊積木 ----------
     GPU Basics 4.3：D = A × B + C。擺法和 matmul 一樣：正面 B（16 × 8）、右側 A（16 × 16）、上面 D（16 × 8）；
     一小格是一次 multiply-add，共 16 × 16 × 8 = 2,048 格。左邊一條 warp 指令填 32 格（寬 8、高 4、深 1），
     右邊一條 mma 填滿整塊。t = 每邊發了幾條指令 (0–64)。 */
  var TC = { S: 10, NX: 8, NY: 16, NZ: 16, H: 4 };
  FRAMES.mma = function (t, yaw) {
    var d = Draw('tc'), S = TC.S, W = TC.NX * S, H = TC.NY * S, E = TC.NZ * S, bh = TC.H * S;
    var L = Cam(24, 282 - lift(W, yaw), yaw), R = Cam(262, 282 - lift(W, yaw), yaw), all = [0, 0, 0, W, H, E];
    var n = Math.floor(t + 1e-9), i, j, k;
    d.text(14, 22, 'dg-h', '同樣 2,048 次 multiply-add：mma 發 1 條，一般的 warp 指令要發 64 條');
    d.text(14, 52, 'dg-cb', '一般的 warp 指令');
    d.text(14, 70, 'dg-c', '1 條填 32 格，深紅是第 1 條');
    d.text(252, 52, 'dg-cb', 'mma，Tensor Core 的指令');
    d.text(252, 70, 'dg-c', '1 條填滿整塊 2,048 格');
    /* 左：已經發的指令，一條一塊；一片 4 條，填滿一片再往後 */
    if (t < 64) ghost(d, L, all);
    for (k = Math.min(63, Math.ceil(t - 1e-9) - 1); k >= 0; k--) {
      i = k >> 2; j = 3 - (k - i * 4);   /* 從上往下填，後面的先畫 */
      var part = clamp(t - k, 0, 1), top = j === 3, b = [0, j * bh, i * S, W * part, bh, S];
      box(d, L, b, k === 0 ? 'dg-n-focus' : 'dg-n-n', (i === 0 ? 'f' : '') + 'r' + (top ? 't' : ''));
      if (part === 1) grid(d, L, b, TC.NX, TC.H, 1, (i === 0 ? 'f' : '') + 'r' + (top ? 't' : ''));
    }
    /* 右：第一條就填滿 */
    var f = clamp(t, 0, 1);
    if (f < 1) ghost(d, R, all);
    if (f > 0) {
      var e = E * f;
      poly(d, R, [[0, H, 0], [W, H, 0], [W, H, e], [0, H, e]], 'dg-n-d f3 f3-t');
      poly(d, R, [[W, 0, 0], [W, 0, e], [W, H, e], [W, H, 0]], 'dg-n-a f3 f3-r');
      poly(d, R, [[0, 0, 0], [W, 0, 0], [W, H, 0], [0, H, 0]], 'dg-n-b f3');
      if (f === 1) {
        grid(d, R, all, TC.NX, TC.NY, TC.NZ);
        var a = R(W, H * 0.5, E);
        d.text(a[0] + 10, a[1] - 38, 'dg-cb', '上面 = D：16 × 8');
        d.text(a[0] + 10, a[1] - 20, 'dg-c', '直的一排加總，再加 C（16 × 8）');
        d.text(a[0] + 10, a[1] + 10, 'dg-cb', '右側 = A：16 × 16');
        d.text(a[0] + 10, a[1] + 28, 'dg-c', '每個值橫著用在 B 的 8 欄上');
        d.text(a[0] + 10, a[1] + 58, 'dg-cb', '正面 = B：16 × 8');
        d.text(a[0] + 10, a[1] + 88, 'dg-c', '一小格 = 1 次 multiply-add');
      }
    }
    d.text(14, 322, 'dg-k', '發了 ' + n + ' 條，填了 ' + int(n * 32) + ' 格');
    d.text(252, 322, 'dg-k', n < 1 ? '發了 0 條，填了 0 格' : '發了 1 條，填了 2,048 格');
    d.text(14, 350, 'dg-c', '16 × 16 × 8 = 2,048 格；2,048 ÷ 32 = 64 條');
    d.text(14, 374, 'dg-cb', '條數差 64 倍，速度沒有：一條 mma 要算比較久，每秒能做的運算只差約 15 倍');
    return d.html();
  };
  CALCS.mma = function (fig, bx) {
    var EV = [0, 1, 4, 64], S = {
      0: '兩邊要做的運算一樣：一小塊矩陣乘加，16 × 16 × 8 = 2,048 格，一格是一次 multiply-add。',
      1: '各發 1 條指令。左邊一般的 warp 指令是 32 個 thread 各做 1 次，填了 32 格；右邊一條 mma 就把整塊填滿。',
      4: '左邊發到第 4 條，4 × 32 = 128 格，才填完最前面的一片；直著加總，只得到 D 的一列。D 一共有 16 列。',
      64: '左邊發到第 64 條才填滿。運算一樣多，mma 省下的是另外 63 次取指令、解碼和排程。'
    };
    return makePlayer(fig, bx, {
      glide: true, speed: 11, hold: 2600,
      frame: function (t, s) { return FRAMES.mma(t, s.v); },
      events: function () { return EV; },
      say: function (t) { return S[at(EV, t)]; },
      aria: function (t) { return 'Tensor Core 的立體圖，每邊發了 ' + Math.floor(t + 1e-9) + ' 條指令。'; },
      x: function () { return 200; },
      show: function (t, s, api) { api.set('t', '第 ' + Math.floor(t + 1e-9) + ' 條'); setYaw(api, s.v); }
    });
  };
};
