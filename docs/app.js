/* Modern AI Systems — small per-viewer conveniences.
   localStorage only remembers this viewer's choices; every access is wrapped
   so the page still works when storage is blocked. */
(function () {
  var root = document.documentElement;

  function get(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function set(key, value) {
    try {
      if (value === null) window.localStorage.removeItem(key);
      else window.localStorage.setItem(key, value);
    } catch (e) { /* storage unavailable: keep the in-page state only */ }
  }
  function onMq(mq, fn) {
    if (!mq) return;
    if (mq.addEventListener) mq.addEventListener('change', fn);
    else if (mq.addListener) mq.addListener(fn);
  }

  /* 標題分兩層（2026-12-20，James：「有辦法兼顧一目瞭然的排版嗎」）: 章名和小標寫成「概念名：講它的哪一面」
     （STYLE_ARTICLE 第 2 節〈標題是節點〉），整句排成同一種字會折行，找不到節點。側欄的節、章首的
     「本章 N 節」、正文的小標都在第一個全形冒號切開：概念名一行、深色；說明小一號、淡色。HTML 不寫這些
     span，所以改標題不必同步；沒有冒號的標題整個當概念名。冒號和句尾的句號留在 DOM 裡、由 CSS 藏起來，
     textContent 和原始碼一樣（edit.js 的比對、留言的定位照舊）。正文的小標在編輯模式要還原成原始碼的
     樣子：edit.js 開始編輯時呼叫 cs2680Heads.reset()，結束時呼叫 apply()。 */
  function hdSpan(cls, text) {
    var e = document.createElement('span');
    e.className = cls;
    if (text) e.textContent = text;
    return e;
  }
  function splitHead(el, opts) {
    if (!el || el.querySelector('.hd-k')) return false;
    var nodes = Array.prototype.slice.call(el.childNodes);
    var at = -1, pos = -1, i;
    for (i = 0; i < nodes.length && at < 0; i++) {
      if (nodes[i].nodeType !== 3) continue;
      pos = nodes[i].nodeValue.indexOf('：');
      if (pos >= 0) at = i;
    }
    /* 冒號後面沒有字（「…：」結尾）就不算有說明 */
    if (at >= 0 && at === nodes.length - 1 && !nodes[at].nodeValue.slice(pos + 1).replace(/[。\s]/g, '')) at = -1;
    if (at < 0 && !(opts && opts.always)) return false;
    var box = hdSpan('hd'), k = hdSpan('hd-k'), last = k;
    box.appendChild(k);
    if (at < 0) {
      for (i = 0; i < nodes.length; i++) k.appendChild(nodes[i]);
    } else {
      var d = hdSpan('hd-d'), v = nodes[at].nodeValue;
      for (i = 0; i < at; i++) k.appendChild(nodes[i]);
      k.appendChild(document.createTextNode(v.slice(0, pos)));
      d.appendChild(document.createTextNode(v.slice(pos + 1)));
      for (i = at + 1; i < nodes.length; i++) d.appendChild(nodes[i]);
      el.removeChild(nodes[at]);
      box.appendChild(hdSpan('hd-sep', '：'));
      box.appendChild(d);
      last = d;
    }
    /* 小標句尾的句號：分成兩行之後不顯示 */
    var tail = last.lastChild;
    if (opts && opts.stop && tail && tail.nodeType === 3 && /。\s*$/.test(tail.nodeValue)) {
      var cut = tail.nodeValue.lastIndexOf('。');
      var end = hdSpan('hd-end', tail.nodeValue.slice(cut));
      tail.nodeValue = tail.nodeValue.slice(0, cut);
      box.appendChild(end);
    }
    el.appendChild(box);
    return true;
  }
  var headKept = [];
  function bodyHeads() {
    return document.querySelectorAll('.ideas > .idea > .prose > p[id^="i"][id*="-"] > b:first-of-type');
  }
  function splitBodyHeads() {
    if (root.classList.contains('ed-on')) return;
    var bs = bodyHeads();
    for (var i = 0; i < bs.length; i++) {
      var b = bs[i];
      if (!b.closest('.idea').querySelector(':scope > h3 > .idea-no') || b.previousElementSibling && !b.previousElementSibling.classList.contains('anchor')) continue;
      var html = b.innerHTML;
      if (splitHead(b, { stop: true })) headKept.push({ el: b, html: html });
    }
    /* 章名也分兩層（2026-12-28，章的開場）。章號留在 h3 的第一個子元素：樣式與側欄都靠 h3 > .idea-no 認出一章 */
    var hs = document.querySelectorAll('.ideas > .idea > h3');
    for (var c = 0; c < hs.length; c++) {
      var no = hs[c].querySelector(':scope > .idea-no');
      if (!no) continue;
      var was = hs[c].innerHTML;
      hs[c].removeChild(no);
      if (splitHead(hs[c])) headKept.push({ el: hs[c], html: was });
      hs[c].insertBefore(no, hs[c].firstChild);
    }
  }
  function resetBodyHeads() {
    for (var i = 0; i < headKept.length; i++) {
      var r = headKept[i];
      if (r.el.querySelector(':scope > .hd')) r.el.innerHTML = r.html;
    }
    headKept = [];
  }
  function splitNavHeads() {
    var as = document.querySelectorAll('#sidenav .sn-ideas .sn-sub2');
    for (var i = 0; i < as.length; i++) splitHead(as[i].querySelector('.sn-qt') || as[i], { always: true });
  }
  splitNavHeads();
  splitBodyHeads();
  window.cs2680Heads = { reset: resetBodyHeads, apply: splitBodyHeads, nav: splitNavHeads };

  /* 搬走的錨點 (2026-11-10): when a lesson is split by idea (L6 → L6 + L6b), the old page keeps
     <script type="application/json" id="moved">{"to": "l06b.html", "ids": {"old": "new"}}</script>
     (or a list of such tables).
     A link to an id that is no longer on this page goes to where that content lives now. */
  (function () {
    var m = document.getElementById('moved');
    if (!m || !location.hash) return;
    var id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) { return; }
    if (document.getElementById(id)) return;
    var d;
    try { d = JSON.parse(m.textContent); } catch (e) { return; }
    /* 2026-12-24: a page split twice keeps one table per target page (L8 → L8b, then L8e). */
    (Array.isArray(d) ? d : [d]).some(function (t) {
      var to = t.ids && t.ids[id];
      if (to) location.replace(t.to + '#' + to);
      return !!to;
    });
  })();

  /* 題目裡的圖（2026-12-28 James：「思考放入圖表選擇題」「找出所有能加圖的題目做完」；格式與規則在 guide/QUIZ.md〈圖表題〉）。
     題庫只存資料（u.fig、c.fig），這裡畫：課文頁的小測、連續模式、章考試都用這一支（三頁都載入 app.js）。
     照手機的寬度畫（300 寬，選項裡的小圖 160），放大也不會糊。圖上只有事實：顏色分種類，不標重點，也不用滑過才看得到的數字。
     mini 是選項裡的小圖。畫不出來就回傳 null，題目照樣能做。 */
  window.ksqFig = (function () {
    var NS = 'http://www.w3.org/2000/svg';
    function s(tag, at, text) {
      var n = document.createElementNS(NS, tag);
      for (var k in at) n.setAttribute(k, at[k]);
      if (text !== undefined && text !== null) n.textContent = text;
      return n;
    }
    function h(tag, cls, text) {
      var n = document.createElement(tag);
      if (cls) n.className = cls;
      if (text !== undefined && text !== null) n.textContent = text;
      return n;
    }
    function add(box) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) box.appendChild(arguments[i]); return box; }
    function f1(v) { return Math.round(v * 100) / 100; }
    // 字寬的估計，照 IBM Plex Sans 抓寬一點：中文和 % 一格，英文數字約 0.6 格
    function tw(t, size) { var w = 0; String(t).replace(/[\s\S]/g, function (c) { w += c.charCodeAt(0) > 0x2e7f ? 1 : c === '%' ? 1 : /[A-Zmw]/.test(c) ? .72 : /[0-9]/.test(c) ? .64 : .57; }); return w * size; }
    function names(rows) { var w = 0; rows.forEach(function (r) { w = Math.max(w, tw(r.n || '', 12)); }); return w; }
    function svg(w, ht) { return s('svg', { viewBox: '0 0 ' + w + ' ' + Math.ceil(ht), 'aria-hidden': 'true', focusable: 'false' }); }
    function txt(x, y, t, cls, anchor) { var a = { x: f1(x), y: f1(y) }; if (cls) a['class'] = cls; if (anchor) a['text-anchor'] = anchor; return s('text', a, t); }
    function legend(items) {   // [[class, 名稱], …]
      if (!items.length) return null;
      var p = h('span', 'qf-legend');
      items.forEach(function (it) { add(p, add(h('span'), h('i', it[0]), document.createTextNode(it[1]))); });
      return p;
    }
    function kindLegend(kinds, pre) { return kinds && kinds.length ? legend(kinds.map(function (k, i) { return [pre + (i + 1), k]; })) : null; }

    var draw = {
      // 一列一個東西，橫軸是時間，有色的一段是在忙：rows [{n, on: [[起, 迄, 種類], …]}]
      lanes: function (f, mini) {
        var W = mini ? 160 : 300, fs = mini ? 14 : 12, nw = names(f.rows) * fs / 12, above = nw > (mini ? 50 : 104), L = above ? 2 : nw ? nw + (mini ? 6 : 10) : 1, R = 4, bh = mini ? 16 : 20, up = above ? fs + 3 : 0, step = bh + up + (mini ? 6 : above ? 7 : 10), top = f.marks ? 20 : 4;
        var from = f.from || 0, v = svg(W, top + f.rows.length * step + fs + 6), x = function (t) { return L + (t - from) / (f.to - from) * (W - L - R); };
        f.rows.forEach(function (r, i) {
          var y = top + i * step + up;
          add(v, r.n ? above ? txt(L, y - 4, r.n, 'qf-n') : txt(0, y + bh / 2 + fs * .36, r.n, 'qf-n') : null, s('path', { d: 'M' + f1(L) + ',' + (y + bh + .5) + 'H' + (W - R), 'class': 'qf-ax' }));
          r.on.forEach(function (o) { v.appendChild(s('rect', { x: f1(x(o[0])), y: y, width: f1(Math.max(1.2, x(o[1]) - x(o[0]) - .9)), height: bh, 'class': 'qf-k' + (o[2] || 1) })); });
        });
        (f.marks || []).forEach(function (m) {
          var mx = x(m[0]), half = tw(m[1], fs) / 2;
          // 虛線只畫在長條那一段，不壓到上面的名字
          add(v, s('path', { d: f.rows.map(function (r, i) { var y = top + i * step + up; return 'M' + f1(mx) + ',' + (y - 3) + 'V' + (y + bh + 3); }).join(''), 'class': 'qf-ref' }), txt(Math.max(L + half, Math.min(W - half, mx)), 11, m[1], '', 'middle'));
        });
        var y0 = top + f.rows.length * step + fs, tk = f.ticks || [[from, String(from)], [f.to, f.to + ' ' + (f.unit || '')]];
        tk.forEach(function (t) { if (!t.length) t = [t, String(t)]; v.appendChild(txt(x(t[0]), y0, t[1], '', t[0] === from ? 'start' : t[0] === f.to ? 'end' : 'middle')); });
        if (f.xlab) v.appendChild(txt((L + W - R) / 2, y0, f.xlab, '', 'middle'));
        for (var kids = v.querySelectorAll('text'), i = 0; i < kids.length; i++) kids[i].style.fontSize = fs + 'px';
        return [kindLegend(f.kinds, 'qf-k'), v];
      },
      // 疊起來的長條：rows [{n, v: [數字, …]}]，順序對到 kinds；limit [數字, 名稱] 畫一條虛線；nums: false 不寫數字
      bars: function (f) {
        var max = f.max || 0;
        f.rows.forEach(function (r) { max = Math.max(max, r.v.reduce(function (a, b) { return a + b; }, 0)); });
        if (f.limit) max = Math.max(max, f.limit[0] * 1.02);
        var box = h('span', 'qf-bars');
        f.rows.forEach(function (r) {
          var bar = h('span', 'qf-bar'), top = add(h('span', 'qf-top'), h('b', '', r.n));
          if (f.nums !== false) top.appendChild(h('span', '', (r.v.filter(function (a) { return a; }).join('＋') || '0') + ' ' + (f.unit || '')));
          r.v.forEach(function (a, i) { if (!a) return; var g = h('i', 'qf-k' + (i + 1)); g.style.width = f1(a / max * 100) + '%'; bar.appendChild(g); });
          if (f.limit) { var l = h('i', 'qf-limit'); l.style.left = f1(f.limit[0] / max * 100) + '%'; bar.appendChild(l); }
          add(box, add(h('span', 'qf-row'), top, bar));
        });
        var items = (f.kinds || []).map(function (k, i) { return ['qf-k' + (i + 1), k]; });
        if (f.limit) items.push(['qf-dash', f.limit[1]]);
        return [legend(items), box];
      },
      // 排成一列的幾段（context 的順序、prompt 的組成）：rows [{n, s: [[字, 寬, 種類], …]}]
      strip: function (f) {
        var box = h('span', 'qf-bars'), max = 0;
        f.rows.forEach(function (r) { max = Math.max(max, r.s.reduce(function (a, b) { return a + b[1]; }, 0)); });
        f.rows.forEach(function (r) {
          var bar = h('span', 'qf-strip'), sum = 0;
          r.s.forEach(function (g) { sum += g[1]; var i = h('span', 'qf-p' + (g[2] || 0), g[0]); i.style.flexGrow = g[1]; bar.appendChild(i); });
          bar.style.width = f1(sum / max * 100) + '%';
          add(box, add(h('span', 'qf-row'), r.n ? add(h('span', 'qf-top'), h('b', '', r.n)) : null, bar));
        });
        return [kindLegend(f.kinds, 'qf-p'), box];
      },
      // 曲線：series [{n, p: [[x, y], …]}]；x、y 是刻度，數字或 [數字, 名稱]；ref [y, 名稱] 畫水平虛線；ylab 是縱軸的單位；dots 加點；p 只有一點就畫成一個點
      line: function (f, mini) {
        var W = mini ? 160 : 300, fs = mini ? 14 : 12, H = mini ? 126 : 178, pair = function (t) { return t.length ? t : [t, String(t)]; }, xs = f.x.map(pair), ys = f.y.map(pair), L = 6;
        ys.forEach(function (t) { L = Math.max(L, tw(t[1], fs) + 7); });
        var T = f.ylab ? fs + 12 : 8, B = f.xlab ? fs * 2 + 13 : fs + 10, R = 8, x0 = xs[0][0], x1 = xs[xs.length - 1][0], y0 = ys[0][0], y1 = ys[ys.length - 1][0], v = svg(W, H);
        var x = function (a) { return L + (a - x0) / (x1 - x0) * (W - L - R); }, y = function (a) { return H - B - (a - y0) / (y1 - y0) * (H - B - T); };
        ys.forEach(function (t) { add(v, s('path', { d: 'M' + f1(L) + ',' + f1(y(t[0])) + 'H' + (W - R), 'class': 'qf-ax' }), txt(L - 5, y(t[0]) + fs * .36, t[1], '', 'end')); });
        xs.forEach(function (t, i) { v.appendChild(txt(x(t[0]), H - B + fs + 5, t[1], '', i === 0 ? 'start' : i === xs.length - 1 ? 'end' : 'middle')); });
        if (f.ylab) v.appendChild(txt(0, fs, f.ylab));
        if (f.xlab) v.appendChild(txt((L + W - R) / 2, H - 4, f.xlab, '', 'middle'));
        if (f.ref) add(v, s('path', { d: 'M' + f1(L) + ',' + f1(y(f.ref[0])) + 'H' + (W - R), 'class': 'qf-ref' }), null);
        f.series.forEach(function (se, i) {
          v.appendChild(s('path', { d: se.p.map(function (p, j) { return (j ? 'L' : 'M') + f1(x(p[0])) + ',' + f1(y(p[1])); }).join(''), 'class': 'qf-l' + (i + 1) }));
          if (f.dots || se.p.length === 1) se.p.forEach(function (p) { v.appendChild(s('circle', { cx: f1(x(p[0])), cy: f1(y(p[1])), r: 4, 'class': 'qf-k' + (i + 1) })); });
        });
        for (var kids = v.querySelectorAll('text'), i = 0; i < kids.length; i++) kids[i].style.fontSize = fs + 'px';
        var items = f.series.length > 1 ? f.series.map(function (se, i) { return [(se.p.length === 1 ? 'qf-dot qf-k' : 'qf-ln qf-ln') + (i + 1), se.n]; }) : [];
        if (f.ref && !mini) items.push(['qf-ln qf-lnr', f.ref[1]]);
        return [legend(items), v];
      },
      // 一點加範圍（誤差、P50 到 P99）：rows [{n, v, lo, hi}]；x 是刻度
      dots: function (f) {
        var W = 300, xs = f.x.map(function (t) { return t.length ? t : [t, String(t)]; }), nw = names(f.rows), L = nw + 14, R = 12, step = 28, v = svg(W, f.rows.length * step + 22 + (f.xlab ? 16 : 0)), x0 = xs[0][0], x1 = xs[xs.length - 1][0];
        var x = function (a) { return L + (a - x0) / (x1 - x0) * (W - L - R); }, y1 = f.rows.length * step + 2;
        xs.forEach(function (t) { add(v, s('path', { d: 'M' + f1(x(t[0])) + ',2V' + y1, 'class': 'qf-ax' }), txt(x(t[0]), y1 + 14, t[1], '', 'middle')); });
        if (f.xlab) v.appendChild(txt((L + W - R) / 2, y1 + 30, f.xlab, '', 'middle'));
        f.rows.forEach(function (r, i) {
          var y = i * step + step / 2 + 2;
          v.appendChild(txt(0, y + 4.5, r.n, 'qf-n'));
          if (r.lo !== undefined) v.appendChild(s('path', { d: 'M' + f1(x(r.lo)) + ',' + y + 'H' + f1(x(r.hi)) + 'M' + f1(x(r.lo)) + ',' + (y - 5) + 'v10M' + f1(x(r.hi)) + ',' + (y - 5) + 'v10', 'class': 'qf-l1' }));
          if (r.v !== undefined) v.appendChild(s('circle', { cx: f1(x(r.v)), cy: y, r: 5, 'class': 'qf-k1' }));
        });
        return [null, v];
      },
      // 直條（分布）：v [數字, …]，x 每一條下面的字（可以留空）；xlab、ylab
      cols: function (f, mini) {
        var W = mini ? 160 : 300, fs = mini ? 14 : 12, T = f.ylab || f.nums ? fs + 8 : 4, ph = mini ? 78 : 110, H = T + ph + fs + 8 + (f.xlab ? fs + 5 : 0), v = svg(W, H), n = f.v.length, max = f.max || Math.max.apply(null, f.v), w = (W - 4) / n;
        f.v.forEach(function (a, i) {
          var bh = a / max * ph;
          if (a) v.appendChild(s('rect', { x: f1(2 + i * w + Math.min(2, w * .1)), y: f1(T + ph - bh), width: f1(w - Math.min(4, w * .2)), height: f1(Math.max(bh, 1.5)), 'class': 'qf-k' + (f.k ? f.k[i] : 1) }));
          if (f.nums) v.appendChild(txt(2 + (i + .5) * w, T + ph - bh - 4, a, '', 'middle'));
          if (f.x && f.x[i]) v.appendChild(txt(i === 0 && tw(f.x[i], fs) > w ? 2 : i === n - 1 && tw(f.x[i], fs) > w ? W - 2 : 2 + (i + .5) * w, T + ph + fs + 3, f.x[i], '', i === 0 && tw(f.x[i], fs) > w ? 'start' : i === n - 1 && tw(f.x[i], fs) > w ? 'end' : 'middle'));
        });
        add(v, s('path', { d: 'M0,' + (T + ph + .5) + 'H' + W, 'class': 'qf-ax' }));
        if (f.ylab) v.appendChild(txt(0, fs, f.ylab));
        if (f.xlab) v.appendChild(txt(W / 2, H - 4, f.xlab, '', 'middle'));
        for (var kids = v.querySelectorAll('text'), i = 0; i < kids.length; i++) kids[i].style.fontSize = fs + 'px';
        return [kindLegend(f.kinds, 'qf-k'), v];
      },
      // 過與沒過的格子：rows [{n, c: '1101'}]，1 是過、0 是沒過、2 是第三種、空白不畫；labels [過的名稱, 沒過的名稱, 第三種]
      grid: function (f) {
        var W = 300, nw = names(f.rows), above = nw > 104, L = above ? 0 : nw ? nw + 10 : 0, n = 0, top = f.cols ? 18 : 2;
        f.rows.forEach(function (r) { n = Math.max(n, r.c.length); });
        var c = Math.min(26, (W - L) / n), gap = c > 12 ? 3 : 1, min = c - gap, step = Math.max(c, 14) + (above ? 20 : 4), v = svg(W, top + f.rows.length * step + (f.xlab ? 16 : 0));
        (f.cols || []).forEach(function (t, i) { if (t) v.appendChild(txt(L + (i + .5) * c, 11, t, '', 'middle')); });
        f.rows.forEach(function (r, i) {
          var y = top + i * step + (above ? 16 : 0);
          v.appendChild(txt(0, above ? y - 4 : y + Math.max(c, 14) / 2 + 3, r.n, 'qf-n'));
          r.c.split('').forEach(function (k, j) {
            if (k === ' ') return;
            var x = L + j * c, w = c - gap, hh = Math.max(c, 14) - gap;
            v.appendChild(s('rect', { x: f1(x + .5), y: f1(y + .5), width: f1(w - 1), height: f1(hh - 1), 'class': k === '1' ? 'qf-k1' : k === '2' ? 'qf-k2' : 'qf-no' }));
            if (k === '0' && w > 9) v.appendChild(s('path', { d: 'M' + f1(x + w * .3) + ',' + f1(y + hh * .3) + 'L' + f1(x + w * .7) + ',' + f1(y + hh * .7) + 'M' + f1(x + w * .7) + ',' + f1(y + hh * .3) + 'L' + f1(x + w * .3) + ',' + f1(y + hh * .7), 'class': 'qf-x' }));
          });
        });
        if (f.xlab) v.appendChild(txt(L, top + f.rows.length * step + 12, f.xlab));
        var cl = ['qf-k1', 'qf-no', 'qf-k2'];
        return [f.labels ? legend(f.labels.map(function (t, i) { return [cl[i] === 'qf-no' && min > 9 ? 'qf-no is-x' : cl[i], t]; })) : null, v];
      },
      // 表：head [字, …]，rows [[字, …], …]
      table: function (f) {
        var t = h('table', 'qf-table'), b = h('tbody'), r0 = h('tr');
        // 數字的欄靠右，好比大小；整欄是字的靠左
        var words = f.head.map(function (_, i) { return !f.rows.some(function (r) { return /^[^A-Za-z\u4e00-\u9fff]{0,3}\d/.test(r[i]); }) ? 'is-words' : ''; });
        f.head.forEach(function (c, i) { r0.appendChild(h('th', words[i], c)).setAttribute('scope', 'col'); });
        f.rows.forEach(function (r) { var tr = h('tr'); r.forEach(function (c, i) { tr.appendChild(h(i ? 'td' : 'th', words[i], c)); }); b.appendChild(tr); });
        return [null, add(t, add(h('thead'), r0), b)];
      },
      // agent 的紀錄、terminal 的畫面：rows [字, …]，一列一行。
      // code [[從, 到, 語言, 1], …]：這幾列是檔案、程式碼或 terminal，畫成課文的 snippet（深色、照語法上色）；最後的 1 是第一列當檔名
      log: function (f) {
        var out = [], at = 0;
        function plain(to) {
          var rs = f.rows.slice(at, to);
          if (f.code) { while (rs.length && !rs[0].trim()) rs.shift(); while (rs.length && !rs[rs.length - 1].trim()) rs.pop(); }
          if (!rs.length) return;
          var p = h('span', 'qf-log');
          rs.forEach(function (r) { p.appendChild(h('span', '', r)); });
          out.push(p);
        }
        (f.code || []).forEach(function (c) {
          plain(c[0]);
          var box = h('figure', 'file qf-file'), rs = f.rows.slice(c[0], c[1] + 1);
          if (c[3]) box.appendChild(h('figcaption', '', rs.shift().replace(/^(#|\/\/) /, '')));
          var code = h('code', 'lang-' + c[2], rs.join('\n'));
          box.appendChild(add(h('pre'), code));
          out.push(box);
          at = c[1] + 1;
        });
        plain(f.rows.length);
        return out;
      },
      // 方塊和箭頭：nodes [[id, 欄, 列, 字, 種類], …]，edges [[從, 到, 字, 'dash' 或 'both' 或 'none'], …]
      graph: function (f, mini) {
        var W = mini ? 160 : 300, fs = mini ? 14 : 12, C = 0, Rw = 0, at = {}, two = false;
        f.nodes.forEach(function (n) { C = Math.max(C, n[1] + 1); Rw = Math.max(Rw, n[2] + 1); if (String(n[3]).indexOf('\n') > 0) two = true; });
        var cw = W / C, bh = two ? fs * 2 + 14 : fs + 14, rh = bh + (mini ? 20 : 26), v = svg(W, Rw * rh - (rh - bh) + 4), boxes = [];
        f.nodes.forEach(function (n) {
          var ls = String(n[3]).split('\n'), w = 0;
          ls.forEach(function (l) { w = Math.max(w, tw(l, fs)); });
          var b = at[n[0]] = { x: (n[1] + .5) * cw, y: n[2] * rh + bh / 2 + 2, w: Math.min(cw - 6, w + 14), h: bh };
          boxes.push(s('rect', { x: f1(b.x - b.w / 2), y: f1(b.y - bh / 2), width: f1(b.w), height: bh, rx: 4, 'class': 'qf-node qf-p' + (n[4] || 0) }));
          ls.forEach(function (l, i) { boxes.push(txt(b.x, b.y + fs * .36 + (i - (ls.length - 1) / 2) * (fs + 3), l, 'qf-n', 'middle')); });
        });
        function edge(b, dx, dy) { var k = Math.min(dx ? (b.w / 2 + 2) / Math.abs(dx) : 1e9, dy ? (b.h / 2 + 2) / Math.abs(dy) : 1e9); return [b.x + dx * k, b.y + dy * k]; }
        function head(p, dx, dy) { var l = Math.sqrt(dx * dx + dy * dy), ux = dx / l, uy = dy / l; return s('path', { d: 'M' + f1(p[0]) + ',' + f1(p[1]) + 'L' + f1(p[0] - ux * 7 - uy * 3.6) + ',' + f1(p[1] - uy * 7 + ux * 3.6) + 'L' + f1(p[0] - ux * 7 + uy * 3.6) + ',' + f1(p[1] - uy * 7 - ux * 3.6) + 'Z', 'class': 'qf-head' }); }
        (f.edges || []).forEach(function (e) {
          var a = at[e[0]], b = at[e[1]], dx = b.x - a.x, dy = b.y - a.y, p = edge(a, dx, dy), q = edge(b, -dx, -dy);
          v.appendChild(s('path', { d: 'M' + f1(p[0]) + ',' + f1(p[1]) + 'L' + f1(q[0]) + ',' + f1(q[1]), 'class': 'qf-edge' + (e[3] === 'dash' ? ' is-dash' : '') }));
          if (e[3] !== 'none') v.appendChild(head(q, dx, dy));
          if (e[3] === 'both') v.appendChild(head(p, -dx, -dy));
          if (e[2]) v.appendChild(txt((p[0] + q[0]) / 2 + (Math.abs(dx) < 4 ? 5 : 0), (p[1] + q[1]) / 2 + (Math.abs(dy) < 4 ? -5 : 4), e[2], 'qf-et', Math.abs(dx) < 4 ? 'start' : 'middle'));
        });
        boxes.forEach(function (b) { v.appendChild(b); });
        for (var kids = v.querySelectorAll('text'), i = 0; i < kids.length; i++) kids[i].style.fontSize = fs + 'px';
        return [null, v];
      }
    };
    return function (f, mini) {
      if (!f || !draw[f.type]) return null;
      try {
        var real = f.type === 'table' || f.type === 'log', box = h(mini ? 'span' : f.type === 'table' ? 'div' : 'figure', 'qf is-' + f.type + (mini ? ' is-mini' : ''));
        draw[f.type](f, mini).forEach(function (n) { if (n) box.appendChild(n); });
        if (f.code) {
          box.classList.add(box.querySelector('.qf-log') ? 'has-code' : 'is-code');
          // code.js 還沒載入時（課文頁一開始就畫的）留著原字，它載入後會自己掃到
          if (window.codePaint) Array.prototype.forEach.call(box.querySelectorAll('pre > code'), window.codePaint);
        }
        if (f.note && !mini) box.appendChild(h('span', 'qf-note', f.note));
        if (!mini && !real) { box.setAttribute('role', 'img'); box.setAttribute('aria-label', f.alt || ''); }
        return box;
      } catch (e) { return null; }
    };
  })();

  /* 小測與整合題: the page's question bank (<script type="application/json" id="quiz">,
     guide/QUIZ.md) becomes a collapsed quiz after each knowledge section and the
     integration questions after the last chapter in scope. The reader's draft answers
     and self-checks stay in this browser. Runs before the rest, so the hash reveal
     below can open a quiz that a link points into. */
  (function () {
    var data = document.getElementById('quiz');
    var lecture = document.querySelector('main[data-lecture]');
    if (!data || !lecture) return;
    var q;
    try { q = JSON.parse(data.textContent); } catch (e) { return; }
    var page = lecture.getAttribute('data-lecture');
    /* moved_from (2026-11-10): questions that moved here from another page with the same ids
       (L6 → L6b) bring this viewer's earlier answers along, once. */
    if (q.moved_from) {
      try {
        var pre = 'cs2680.quiz.' + q.moved_from + '.', mine = {}, ls = window.localStorage, keys = [];
        (q.unit || []).concat(q.integration || []).forEach(function (u) { mine[u.id] = 1; });
        for (var li = 0; li < ls.length; li++) keys.push(ls.key(li));
        keys.forEach(function (key) {
          if (!key || key.indexOf(pre) !== 0) return;
          var rest = key.slice(pre.length), qid = rest.slice(0, rest.lastIndexOf('.'));
          var nk = 'cs2680.quiz.' + page + '.' + rest;
          if (mine[qid] && get(nk) === null) set(nk, get(key));
        });
      } catch (e) { /* storage unavailable */ }
    }
    var KIND = { recall: '回想', apply: '應用', choice: '選擇' };
    var secs = q.sections || [];
    var title = {}, startOf = {}, byKs = {};
    secs.forEach(function (s) { title[s.id] = s.title; startOf[s.id] = s.from; });
    /* 2026-12-18 James: 每一節後面的小測只放選擇題；問答的應用題收到整堂最下面，混在一起出。
       byKs 只裝選擇題（小測和目錄打勾都用它），applyQs 是搬到最下面的那些。 */
    var applyQs = [];
    (q.unit || []).forEach(function (u) {
      if (u.choices) (byKs[u.ks] = byKs[u.ks] || []).push(u);
      else applyQs.push(u);
    });
    var counters = [];

    function mk(tag, cls, text) {
      var n = document.createElement(tag);
      if (cls) n.className = cls;
      if (text) put(n, text);
      return n;
    }
    /* 題庫是純文字，數學記號照打：√（…）或 √2、p^k、0.95^k、d_k、10⁶。這裡換成真的根號與上下標
       （2026-12-21 James：「根號排版為什麼這麼奇怪」「有沒有其他類似錯誤」）：√ 這個字的橫線蓋不住式子，
       ⁵ 這類上標字 Plex 沒有，會和旁邊的字粗細不一。pass^k 是指標的名字，不換；
       order_id 這類程式名稱不是「一個字母 _ 一兩個字母」，也不會換。 */
    var MARK = /√|([0-9)）]|(?:^|[^A-Za-z])[A-Za-z])\^([A-Za-z0-9]+)|(^|[^A-Za-z0-9_])([A-Za-z])_([A-Za-z]{1,2}|[0-9])(?![A-Za-z0-9_])|[\u2070\u00b9\u00b2\u00b3\u2074-\u2079\u207b\u207f\u1d40]+/g;
    var UP = '\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079\u207b\u207f\u1d40', FLAT = '0123456789\u2212nT';
    function tx(n, t) { if (t) n.appendChild(document.createTextNode(t)); }
    function ml(tag, kids, t) {
      var m = document.createElementNS('http://www.w3.org/1998/Math/MathML', tag);
      if (t) m.textContent = t;
      (kids || []).forEach(function (c) { m.appendChild(c); });
      return m;
    }
    function put(n, text) {
      var from = 0, m;
      MARK.lastIndex = 0;
      while ((m = MARK.exec(text))) {
        if (m[0] === '√') {
          var i = m.index, open = text.charAt(i + 1), end, inner;
          if (open === '（' || open === '(') {
            var depth = 0;
            for (end = i + 1; end < text.length; end++) {
              if ('（('.indexOf(text.charAt(end)) >= 0) depth++;
              else if ('）)'.indexOf(text.charAt(end)) >= 0 && --depth === 0) break;
            }
            inner = text.slice(i + 2, end).replace(/（/g, '(').replace(/）/g, ')').replace(/ *\/ */g, ' / ');
            end++;
          } else {
            inner = (/^[A-Za-z0-9._]+/.exec(text.slice(i + 1)) || [''])[0];
            end = i + 1 + inner.length;
          }
          if (!inner || end > text.length) continue;
          var s = /^([A-Za-z])_([A-Za-z]{1,2}|[0-9])$/.exec(inner);
          tx(n, text.slice(from, i));
          n.appendChild(ml('math', [ml('msqrt', [s ? ml('msub', [ml('mi', null, s[1]), ml('mi', null, s[2])]) : ml('mtext', null, inner)])]));
          from = MARK.lastIndex = end;
        } else if (m[2]) {
          tx(n, text.slice(from, m.index) + m[1]);
          n.appendChild(el('sup', m[2]));
          from = MARK.lastIndex;
        } else if (m[5]) {
          tx(n, text.slice(from, m.index) + m[3] + m[4]);
          n.appendChild(el('sub', m[5]));
          from = MARK.lastIndex;
        } else if (/[^\u00b9\u00b2\u00b3]/.test(m[0])) {
          tx(n, text.slice(from, m.index));
          n.appendChild(el('sup', m[0].replace(/./g, function (c) { return FLAT.charAt(UP.indexOf(c)); })));
          from = MARK.lastIndex;
        }
      }
      tx(n, text.slice(from));
    }
    function el(tag, t) { var e = document.createElement(tag); e.textContent = t; return e; }
    function k(id, part) { return 'cs2680.quiz.' + page + '.' + id + '.' + part; }
    /* 答錯的題，隔天再答對才算（2026-12-29）。.d 是最後一次答錯的那一天；同一天補對，.v 還是 miss。
       和 platform/day.js 是同一套，改了要一起改；一天從凌晨四點開始。 */
    function dayNow() {
      var d = new Date(Date.now() - 4 * 3600000), two = function (n) { return (n < 10 ? '0' : '') + n; };
      return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate());
    }
    function waits(id) { var d = get(k(id, 'd')); return get(k(id, 'v')) === 'miss' && !!d && d >= dayNow(); }
    function settle(id, ok) {
      if (ok && waits(id)) return;
      set(k(id, 'v'), ok ? 'ok' : 'miss');
      set(k(id, 'd'), ok ? null : dayNow());
    }
    function chapterOf(n) { return n && n.closest ? n.closest('.idea') : null; }
    function refresh() { counters.forEach(function (f) { f(); }); }

    /* 選擇題: a click answers at once. A wrong pick shows why it is wrong and
       stays open for another try; the right pick locks the question and shows the
       explanation. What is stored is how the first pick of this visit went. */
    /* 翻轉題 (u.flip, 2026-12-25; guide/QUIZ.md): two questions with the same options and
       one condition changed. Every option helps, so a wrong pick reads 「不是最好的」. The
       second question appears once the first is answered right, with its options in the
       same order, so the reader compares the condition and not the wording. */
    var flips = {};
    /* The second stem repeats the first word for word except one condition: mark the
       clauses that changed, so nobody rereads the whole stem to find it. */
    function putChanged(n, was, now) {
      var stop = /[，。；：？！、]/, a = 0, b = 0, max = Math.min(was.length, now.length);
      while (a < max && was.charAt(a) === now.charAt(a)) a++;
      while (b < max - a && was.charAt(was.length - 1 - b) === now.charAt(now.length - 1 - b)) b++;
      var end = now.length - b;
      while (a > 0 && !stop.test(now.charAt(a - 1))) a--;
      while (end < now.length && !stop.test(now.charAt(end))) end++;
      put(n, now.slice(0, a));
      put(n.appendChild(mk('mark', 'ksq-new')), now.slice(a, end));
      put(n, now.slice(end));
    }
    function choice(u) {
      var li = mk('li', 'ksq-item ksq-choice');
      li.id = 'q-' + u.id;
      var first = u.flip && flips[u.flip];
      var qp = mk('p', 'ksq-q');
      qp.appendChild(mk('span', 'ksq-kind', !u.flip ? '選擇' : !first ? '取捨' : first.q === u.q ? '換一張圖' : '換一個條件'));
      if (first && first.q !== u.q) putChanged(qp, first.q, u.q);
      else put(qp, u.q);
      li.appendChild(qp);
      var pic = window.ksqFig(u.fig);
      if (pic) li.appendChild(pic);
      var opts = u.choices.slice();
      for (var i = opts.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = opts[i]; opts[i] = opts[j]; opts[j] = t;
      }
      var more = null;
      if (first) {
        opts.sort(function (a, b) { return first.order.indexOf(a.t) - first.order.indexOf(b.t); });
        if (!get(k(first.id, 'v')) && location.hash !== '#' + li.id) {
          li.hidden = true;
          first.next = function () { li.hidden = false; };
        }
      } else if (u.flip) {
        flips[u.flip] = first = { id: u.id, q: u.q, order: opts.map(function (c) { return c.t; }), next: null };
        more = mk('p', 'ksq-more', '答對之後，下面會出現同樣的選項、換一個條件的題目。');
        more.hidden = !!get(k(u.id, 'v'));
      }
      var pics = opts.every(function (c) { return c.fig; }), caps = [];   // 選圖題：選項是小圖，那一句說明答完才出現
      var ul = mk('ul', 'ksq-opts' + (pics ? ' is-pics' : ''));
      /* 錯在哪寫在選項下面固定的一塊，不插在選項之間（2026-12-28，連續模式同一個做法）：選項不會被往下推，
         第二下才不會按到別的。選錯的還能再點，看它錯在哪。 */
      var why = mk('p', 'ksq-why');
      why.hidden = true;
      why.setAttribute('role', 'status');
      var mark = mk('p', 'ksq-mark');
      var box = mk('div', 'ksq-key');
      box.hidden = true;
      var kl = mk('ul');
      u.key.forEach(function (t2) { kl.appendChild(mk('li', null, t2)); });
      box.appendChild(kl);
      var back = mk('a', 'ksq-back', '回到這一節');
      back.href = '#' + startOf[u.ks];
      var bp = mk('p', 'ksq-self');
      bp.appendChild(back);
      box.appendChild(bp);
      var tried = false, done = false;
      function paint() {
        var v = get(k(u.id, 'v'));
        if (done) return;
        mark.textContent = v === 'ok' ? '上次答對了' : v !== 'miss' ? '' : waits(u.id) ? '今天答錯過，明天再答對才算' : '上次答錯，今天答對就算';
        mark.className = 'ksq-mark' + (v ? ' is-' + v + ' is-past' : '');
      }
      opts.forEach(function (c) {
        var oli = mk('li');
        var b = mk('button', 'ksq-opt', pics ? '' : c.t);
        b.type = 'button';
        if (pics) {
          var cap = mk('span', 'ksq-cap', c.t);   // 選錯時不打開：那一句寫在下面，圖的高度不變
          cap.hidden = true;
          caps.push(cap);
          b.appendChild(window.ksqFig(c.fig, true) || document.createTextNode(c.t));
          b.appendChild(cap);
          b.setAttribute('aria-label', c.t);
        }
        function explain() {
          ul.querySelectorAll('.is-said').forEach(function (x) { x.classList.remove('is-said'); });
          b.classList.add('is-said');
          why.textContent = '';
          put(why, (u.flip ? '不是最好的：' : '✗ 不對：') + (pics ? '「' + c.t + '」這一張。' : '') + c.why);
          why.hidden = false;
        }
        b.addEventListener('click', function () {
          if (b.classList.contains('is-wrong')) return explain();
          if (done) return;
          if (!tried) {
            tried = true;
            /* adaptive banks (guide/QUIZ.md〈級別與追問〉) also keep which option the reader picked the
               very first time (its index in the bank); written once, never overwritten by a retry. */
            if (q.adaptive && !get(k(u.id, 'v')) && !get(k(u.id, 'p'))) set(k(u.id, 'p'), String(u.choices.indexOf(c)));
            settle(u.id, !!c.ok);
            refresh();
          }
          if (c.ok) {
            done = true;
            b.classList.add('is-right');
            b.setAttribute('aria-pressed', 'true');
            ul.querySelectorAll('.ksq-opt').forEach(function (x) { x.disabled = !x.classList.contains('is-wrong'); });
            caps.forEach(function (x) { x.hidden = false; });
            mark.textContent = get(k(u.id, 'v')) === 'ok' ? '✓ 答對了' : '✓ 選對了。今天答錯過，明天再答對才算';
            mark.className = 'ksq-mark is-ok';
            box.hidden = false;
            if (more) {
              more.hidden = true;
              if (first.next) first.next();
            }
          } else {
            b.classList.add('is-wrong');
            explain();
            mark.textContent = '再選一次';
            mark.className = 'ksq-mark is-miss';
          }
        });
        oli.appendChild(b);
        ul.appendChild(oli);
      });
      li.appendChild(ul);
      li.appendChild(why);
      li.appendChild(mark);
      li.appendChild(box);
      if (more) li.appendChild(more);
      paint();
      return li;
    }

    function item(u, uses, kind) {
      if (u.choices) return choice(u);
      var li = mk('li', 'ksq-item');
      li.id = 'q-' + u.id;
      var qp = mk('p', 'ksq-q');
      qp.appendChild(mk('span', 'ksq-kind', kind || (uses ? '整合' : (KIND[u.kind] || ''))));
      put(qp, u.q);
      li.appendChild(qp);
      var ta = mk('textarea', 'ksq-ans');
      ta.rows = 3;
      ta.placeholder = '先寫下你的答案，再看要點（沒登入時只存在這個瀏覽器）';
      ta.setAttribute('aria-label', '你的答案');
      ta.value = get(k(u.id, 'a')) || '';
      ta.addEventListener('input', function () { set(k(u.id, 'a'), ta.value || null); });
      li.appendChild(ta);
      var row = mk('div', 'ksq-row');
      var show = mk('button', 'ksq-show', '看答案要點');
      show.type = 'button';
      show.setAttribute('aria-expanded', 'false');
      var mark = mk('span', 'ksq-mark');
      row.appendChild(show);
      row.appendChild(mark);
      li.appendChild(row);
      var box = mk('div', 'ksq-key');
      box.hidden = true;
      var ul = mk('ul');
      u.key.forEach(function (t) { ul.appendChild(mk('li', null, t)); });
      box.appendChild(ul);
      if (uses) {
        /* 2026-11-17 James: 整合題考的是觀念，不先告訴讀者要用哪幾節。「用到」的連結
           收在答案要點裡，看了要點、發現有漏，才從這裡回去讀。 */
        var up = mk('p', 'ksq-uses', '用到：');
        uses.forEach(function (ks, i) {
          if (i) up.appendChild(document.createTextNode('、'));
          var a = mk('a', null, title[ks]);
          a.href = '#' + startOf[ks];
          up.appendChild(a);
        });
        box.appendChild(up);
      }
      var self = mk('div', 'ksq-self');
      self.appendChild(mk('span', null, '對照之後：'));
      var ok = mk('button', null, '都答到');
      var miss = mk('button', null, '有漏');
      ok.type = miss.type = 'button';
      ok.setAttribute('data-v', 'ok');
      miss.setAttribute('data-v', 'miss');
      self.appendChild(ok);
      self.appendChild(miss);
      if (!uses) {
        var back = mk('a', 'ksq-back', '回到這一節');
        back.href = '#' + startOf[u.ks];
        self.appendChild(back);
      }
      box.appendChild(self);
      li.appendChild(box);
      function paint() {
        var v = get(k(u.id, 'v'));
        ok.setAttribute('aria-pressed', v === 'ok' ? 'true' : 'false');
        miss.setAttribute('aria-pressed', v === 'miss' ? 'true' : 'false');
        mark.textContent = v === 'ok' ? '✓ 都答到' : v === 'miss' ? '有漏，回去讀這一節' : '';
        mark.className = 'ksq-mark' + (v ? ' is-' + v : '');
      }
      function choose(v) {
        set(k(u.id, 'v'), get(k(u.id, 'v')) === v ? null : v);
        paint();
        refresh();
      }
      show.addEventListener('click', function () {
        box.hidden = !box.hidden;
        show.textContent = box.hidden ? '看答案要點' : '收起要點';
        show.setAttribute('aria-expanded', box.hidden ? 'false' : 'true');
      });
      ok.addEventListener('click', function () { choose('ok'); });
      miss.addEventListener('click', function () { choose('miss'); });
      paint();
      return li;
    }

    function block(id, cls, label, name, items, note, core) {
      var d = mk('details', 'ks-quiz' + (cls ? ' ' + cls : ''));
      d.id = id;
      var s = mk('summary');
      s.appendChild(mk('span', 'ksq-k', label));
      s.appendChild(mk('span', 'ksq-t', name));
      if (core) s.appendChild(mk('span', 'ksq-core', '重點'));
      var n = mk('span', 'ksq-n');
      s.appendChild(n);
      d.appendChild(s);
      if (note) d.appendChild(mk('p', 'ksq-note', note));
      var ol = mk('ol', 'ksq-list');
      items.forEach(function (li) { ol.appendChild(li); });
      d.appendChild(ol);
      var ids = items.map(function (li) { return li.id.slice(2); });
      counters.push(function () {
        var done = 0, good = 0;
        ids.forEach(function (x) {
          var v = get(k(x, 'v'));
          if (v) done++;
          if (v === 'ok') good++;
        });
        n.textContent = done ? '做了 ' + done + '／' + ids.length + '・答對 ' + good : ids.length + ' 題';
      });
      return d;
    }

    secs.forEach(function (s, i) {
      var start = document.getElementById(s.from);
      var ch = chapterOf(start);
      var prose = ch && ch.querySelector('.prose');
      if (!prose || !byKs[s.id]) return;
      var nb = block('quiz-' + s.id, '', '小測', s.title, byKs[s.id].map(function (u) { return item(u); }), null, s.core);
      var next = secs[i + 1] && document.getElementById(secs[i + 1].from);
      if (next && chapterOf(next) === ch && next.parentNode === prose) prose.insertBefore(nb, next);
      else prose.appendChild(nb);
    });
    /* 整合題 go after the chapter named in `after` (default: the last chapter in
       scope), one block per place; the label spans the chapters the questions use */
    var scope = q.scope || [];
    var chap = {};
    secs.forEach(function (s) { chap[s.id] = parseInt(s.from.slice(1), 10); });
    var groups = {}, places = [];
    (q.integration || []).forEach(function (x) {
      var at = x.after || scope[scope.length - 1];
      if (!groups[at]) { groups[at] = []; places.push(at); }
      groups[at].push(x);
    });
    places.sort(function (a, b) { return scope.indexOf(a) - scope.indexOf(b); });
    places.forEach(function (at, gi) {
      var ch = document.getElementById(at);
      var prose = ch && ch.querySelector('.prose');
      if (!prose) return;
      var lo = 99, hi = 0;
      groups[at].forEach(function (x) {
        x.ks.forEach(function (ks) { lo = Math.min(lo, chap[ks]); hi = Math.max(hi, chap[ks]); });
      });
      prose.appendChild(block(gi ? 'quiz-int-' + at : 'quiz-int', 'ksq-int', '整合題', '讀完第 ' + hi + ' 章之後',
        groups[at].map(function (x) { return item(x, x.ks); }),
        '每一題是一個情境，要把幾節的觀念合起來判斷。先照自己的理解寫，再看答案要點；有漏的地方，要點下面的「用到」會連回該讀的那幾節。'));
    });
    /* 應用題：整堂的放在一起，放在整堂主線的最下面。
       順序打散，不照章節排：看到題目要自己判斷該用哪一節的觀念。同一堂每次的順序相同
       （用頁名當種子），做到一半回來位置不會變。哪一節收在答案要點的「用到」裡。 */
    if (applyQs.length) {
      /* 放在「最後一組整合題」和「最後一題應用題所屬的章」兩者較後面的那一章：讀到那裡，每一題要用的節都讀過了 */
      var endAt = places.length ? places[places.length - 1] : scope[0];
      applyQs.forEach(function (u) {
        var c = (startOf[u.ks] || '').split('-')[0];
        if (scope.indexOf(c) > scope.indexOf(endAt)) endAt = c;
      });
      var endCh = document.getElementById(endAt);
      var endProse = endCh && endCh.querySelector('.prose');
      if (endProse) {
        var seed = 0;
        for (var ci = 0; ci < page.length; ci++) seed = (seed * 31 + page.charCodeAt(ci)) >>> 0;
        var rnd = function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
        var mixed = applyQs.slice();
        for (var mi = mixed.length - 1; mi > 0; mi--) {
          var mj = Math.floor(rnd() * (mi + 1));
          var mt = mixed[mi]; mixed[mi] = mixed[mj]; mixed[mj] = mt;
        }
        endProse.appendChild(block('quiz-apply', 'ksq-int ksq-apply', '應用題', '整堂混合出題',
          mixed.map(function (u) { return item(u, [u.ks], '應用'); }),
          '每一題換了數字或情境，文章裡沒有現成的答案。題目不照章節排，先判斷要用哪一節的觀念，寫下答案，再看要點；有漏的地方，要點下面的「用到」會連回那一節。'));
      }
    }

    /* 章考試 (2026-12-26, guide/QUIZ.md〈章考試〉): 題庫有 chapter_exam 的章，章名下面放一行
       「先考這一章」，章的最後放入口。考試在獨立的頁面 platform/exam.html，這裡只連過去、
       顯示最近一次交卷的結果；八成的門檻和 platform/progress.js 的 GOAL 是同一個數字。 */
    var examBy = {};
    (q.chapter_exam || []).forEach(function (e) { (examBy[e.ch] = examBy[e.ch] || []).push(e.id); });
    Object.keys(examBy).forEach(function (cid) {
      var ch = document.getElementById(cid);
      var prose = ch && ch.querySelector('.prose');
      if (!prose) return;
      var ids = examBy[cid], need = Math.ceil(ids.length * 0.8 - 1e-9), done = 0, good = 0;
      ids.forEach(function (x) {
        var v = get(k(x, 'v'));
        if (v) done++;
        if (v === 'ok') good++;
      });
      var taken = done === ids.length, pass = taken && good >= need;
      var href = 'platform/exam.html?p=' + page + '&c=' + cid;
      if (!pass) {
        var pre = mk('p', 'ch-exam');
        var a1 = mk('a', null, '已經會了？先考這一章');
        a1.href = href;
        pre.appendChild(a1);
        pre.appendChild(mk('span', null, '過了，技能樹直接亮，這一章可以不讀。'));
        ch.insertBefore(pre, ch.querySelector(':scope > h3').nextSibling);
      }
      var box = mk('div', 'ks-quiz ksq-exam');
      var line = mk('p', 'ksq-exam-t');
      line.appendChild(mk('span', 'ksq-k', '章考試'));
      line.appendChild(mk('span', 'ksq-t', pass ? '過了：' + ids.length + ' 題對 ' + good + ' 題'
        : taken ? '上次 ' + ids.length + ' 題對 ' + good + ' 題，要對 ' + need + ' 題' : ids.length + ' 題選擇題，對 ' + need + ' 題算過'));
      box.appendChild(line);
      box.appendChild(mk('p', 'ksq-note', pass ? '技能樹上這一章的觀念已經亮了。' : '在另一頁考，全部答完才交卷。過了，技能樹上這一章的觀念直接亮。'));
      var go = mk('a', 'ksq-exam-go', pass ? '看解說' : taken ? '再考一次' : '開始考試');
      go.href = href;
      box.appendChild(go);
      prose.appendChild(box);
    });

    /* 目錄打勾 (2026-11-10): in the left contents, a sub-section whose quiz is all
       answered gets ✓, a started one shows answered／total; a chapter row sums its
       sections. "Answered" means a first pick or a self-check is stored, right or
       wrong, so the ticks show what has not been read yet. A contents row belongs to
       the last quiz section starting at or before its target, so a sub-section
       merged into the chapter head (L6 3-1) shares the head's mark. */
    var tocNav = document.getElementById('sidenav');
    if (tocNav) {
      var starts = secs.map(function (s) { return { s: s, el: document.getElementById(s.from) }; })
        .filter(function (x) { return x.el && byKs[x.s.id]; });
      var before = function (a, b) { return a === b || !!(a.compareDocumentPosition(b) & 4); };
      var owner = function (el) {
        var hit = null;
        starts.forEach(function (x) { if (before(x.el, el)) hit = x.s; });
        return hit;
      };
      var rows = [];
      tocNav.querySelectorAll('.sn-sub, .sn-sub2').forEach(function (a) {
        var t = document.getElementById((a.getAttribute('href') || '').slice(1));
        if (!t) return;
        var ids = [];
        if (a.classList.contains('sn-sub')) {
          var ch = chapterOf(t);
          starts.forEach(function (x) { if (chapterOf(x.el) === ch) ids.push(x.s.id); });
        } else {
          var o = owner(t);
          if (o) ids.push(o.id);
        }
        if (!ids.length) return;
        var qs = [];
        ids.forEach(function (id) { byKs[id].forEach(function (u) { qs.push(u.id); }); });
        /* the row's own text goes in one cell, the mark in a right-hand column */
        var body = mk('span', 'sn-qt');
        while (a.firstChild) body.appendChild(a.firstChild);
        a.appendChild(body);
        a.classList.add('has-qk');
        var mark = mk('span', 'sn-qk');
        mark.hidden = true;
        a.appendChild(mark);
        rows.push({ mark: mark, qs: qs });
      });
      if (rows.length) counters.push(function () {
        rows.forEach(function (r) {
          var n = 0;
          r.qs.forEach(function (x) { if (get(k(x, 'v'))) n++; });
          var all = n === r.qs.length;
          r.mark.hidden = !n;
          r.mark.textContent = all ? '✓' : n + '/' + r.qs.length + ' 題';
          r.mark.className = 'sn-qk' + (all ? ' is-done' : '');
          r.mark.title = all ? '這一段的小測都做了' : '小測做了 ' + n + ' 題，共 ' + r.qs.length + ' 題';
        });
      });
    }
    refresh();
  })();

  /* 淺色 / 深色: the viewer's own choice (data-mode on <html>) wins over the
     claude.ai theme (data-theme) and the system setting. Choosing the theme the
     page would show anyway clears the choice, so the page follows the system
     again. This runs first, so a stored choice applies before anything else. */
  var MODE_KEY = 'cs2680.mode';
  var savedMode = get(MODE_KEY);
  if (savedMode === 'light' || savedMode === 'dark') root.setAttribute('data-mode', savedMode);
  var darkMq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function baseTheme() {
    var host = root.getAttribute('data-theme');
    if (host === 'light' || host === 'dark') return host;
    return darkMq && darkMq.matches ? 'dark' : 'light';
  }
  function shownTheme() {
    var name = '';
    try { name = window.getComputedStyle(root).getPropertyValue('--theme-name').trim(); } catch (e) { /* keep light */ }
    return name === 'dark' ? 'dark' : 'light';
  }

  var topbar = document.querySelector('.topbar');
  var topbarInner = document.querySelector('.topbar-inner');
  var themeBtn = null;
  function syncThemeBtn() {
    if (!themeBtn) return;
    var label = shownTheme() === 'dark' ? '切換成淺色模式' : '切換成深色模式';
    themeBtn.setAttribute('aria-label', label);
    themeBtn.title = label;
  }
  function setMode(mode) {
    if (mode === baseTheme()) {
      root.removeAttribute('data-mode');
      set(MODE_KEY, null);
    } else {
      root.setAttribute('data-mode', mode);
      set(MODE_KEY, mode);
    }
    syncThemeBtn();
  }
  if (topbarInner) {
    themeBtn = document.createElement('button');
    themeBtn.type = 'button';
    themeBtn.className = 'theme-btn';
    themeBtn.innerHTML =
      '<svg class="i-moon" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M14 8.53A6 6 0 1 1 7.47 2a4.67 4.67 0 0 0 6.53 6.53z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>' +
      '<svg class="i-sun" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><circle cx="8" cy="8" r="3.1" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M8 .9v1.4M8 13.7v1.4M.9 8h1.4M13.7 8h1.4M3 3l1 1M12 12l1 1M3 13l1-1M12 4l1-1" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';
    topbarInner.appendChild(themeBtn);
    themeBtn.addEventListener('click', function () {
      setMode(shownTheme() === 'dark' ? 'light' : 'dark');
    });
    syncThemeBtn();
    onMq(darkMq, syncThemeBtn);
    if (window.MutationObserver) {
      new MutationObserver(syncThemeBtn).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    }
  }

  /* 只看重點: hide the .teach blocks, keep the one-line gist of every slide */
  var GIST_KEY = 'cs2680.gistOnly';
  var toggle = document.getElementById('gist-toggle');
  function applyGist(on) {
    root.classList.toggle('gist-only', on);
    if (toggle) toggle.setAttribute('aria-pressed', on ? 'true' : 'false');
  }
  applyGist(get(GIST_KEY) === '1');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var on = !root.classList.contains('gist-only');
      applyGist(on);
      set(GIST_KEY, on ? '1' : null);
    });
  }

  /* 閱讀進度: a 3px line under the top bar on every page */
  if (topbar && !topbar.querySelector('.readbar')) {
    var bar = document.createElement('div');
    bar.className = 'readbar';
    bar.setAttribute('aria-hidden', 'true');
    bar.appendChild(document.createElement('i'));
    topbar.appendChild(bar);
  }
  var readbar = document.querySelector('.readbar i');

  /* 左側目錄: sticky column on wide screens, drawer on narrow ones.
     Scroll-spy marks the section in view and the sections already passed. */
  var nav = document.getElementById('sidenav');
  var openBtn = document.querySelector('.sn-open');
  var scrim = document.querySelector('.sn-scrim');
  var closeBtn = nav ? nav.querySelector('.sn-close') : null;
  var whereEl = document.querySelector('.sn-where');
  var wideMq = window.matchMedia ? window.matchMedia('(min-width: 1100px)') : null;
  function isWide() { return wideMq ? wideMq.matches : true; }

  function setTopbarH() {
    if (topbar) root.style.setProperty('--topbar-h', topbar.offsetHeight + 'px');
  }

  function keepInView(el) {
    if (!el || !nav || !el.getClientRects().length) return; /* the hidden 核心觀念 link (2026-11-16) */
    var box = nav.getBoundingClientRect();
    var r = el.getBoundingClientRect();
    if (!box.height) return;
    var head = nav.querySelector('.sn-head');
    var top = box.top + (head ? head.offsetHeight : 0) + 24; /* clear the drawer's sticky head */
    var pad = 32;
    if (r.top < top) nav.scrollTop -= (top - r.top);
    else if (r.bottom > box.bottom - pad) nav.scrollTop += (r.bottom - box.bottom + pad);
  }

  /* 換堂之後，側欄裡這一堂要看得到（2026-12-28）。從側欄點過來的，那一列留在剛才點的位置；
     從別的地方來的，不在畫面裡才捲過去，放在上面四分之一，下面看得到這一堂的章。 */
  var NAV_KEY = 'cs2680.nav.at';
  function placeNav() {
    var row = nav && isWide() && nav.querySelector('.sn-lec.is-here > .sn-row');
    if (!row) return;
    var was = null;
    try { was = JSON.parse(sessionStorage.getItem(NAV_KEY)); sessionStorage.removeItem(NAV_KEY); } catch (e) { /* 沒有就照一般的放 */ }
    var box = nav.getBoundingClientRect(), r = row.getBoundingClientRect();
    if (was && was.to === location.pathname) nav.scrollTop += r.top - was.top;
    else if (r.top < box.top || r.bottom > box.bottom - 32) nav.scrollTop += r.top - box.top - box.height / 4;
  }
  placeNav();

  /* 灰底跟著目錄一起淡入淡出，由 CSS 管；寬螢幕沒有抽屜，整個收起來 */
  function setScrim() { if (scrim) scrim.hidden = isWide(); }
  setScrim();
  function setDrawer(open, refocus) {
    if (!nav) return;
    var wasOpen = root.classList.contains('sn-is-open');
    root.classList.toggle('sn-is-open', open);
    if (openBtn) openBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      keepInView(nav.querySelector('.sn-sub.is-active, .is-active > .sn-sec, [aria-current="page"]'));
      if (closeBtn) closeBtn.focus();
    } else {
      if (refocus && openBtn) openBtn.focus();
      /* the spy pauses while the drawer is open; resync once it closes */
      if (wasOpen && typeof requestSpy === 'function') { lastActive = -2; requestSpy(); }
    }
  }

  if (nav) {
    if (openBtn) openBtn.addEventListener('click', function () { setDrawer(!root.classList.contains('sn-is-open'), false); });
    if (scrim) scrim.addEventListener('click', function () { setDrawer(false, true); });
    if (closeBtn) closeBtn.addEventListener('click', function () { setDrawer(false, true); });
    nav.addEventListener('click', function (event) {
      var link = event.target.closest ? event.target.closest('a') : null;
      if (!link) return;
      if (!isWide()) setDrawer(false, false);
      else if (link.pathname !== location.pathname) {
        try { sessionStorage.setItem(NAV_KEY, JSON.stringify({ to: link.pathname, top: link.getBoundingClientRect().top })); } catch (e) { /* 存不了就照一般的放 */ }
      }
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && root.classList.contains('sn-is-open')) setDrawer(false, true);
    });
    var onWide = function () { if (isWide()) setDrawer(false, false); setScrim(); setTopbarH(); };
    onMq(wideMq, onWide);
  }

  /* 還剩多久: lecture pages show the share read and the minutes left, from
     the 「約 N 分鐘」 estimate. In the top bar on wide screens, in the drawer
     head on phones. */
  var holder = document.querySelector('[data-lecture]');
  var readTime = document.querySelector('.read-time');
  var totalMin = 0;
  if (readTime) {
    var minutes = readTime.textContent.match(/\d+/);
    if (minutes) totalMin = parseInt(minutes[0], 10);
  }
  var leftEls = [];
  if (totalMin) {
    if (topbarInner) {
      var barLeft = document.createElement('span');
      barLeft.className = 'readleft';
      barLeft.setAttribute('aria-hidden', 'true');
      topbarInner.insertBefore(barLeft, topbarInner.querySelector('.lecnav') || themeBtn);
      leftEls.push(barLeft);
    }
    var snTitle = nav ? nav.querySelector('.sn-title') : null;
    if (snTitle) {
      var navLeft = document.createElement('span');
      navLeft.className = 'sn-prog';
      snTitle.parentNode.insertBefore(navLeft, snTitle.nextSibling);
      leftEls.push(navLeft);
    }
  }
  var lastLeft = '';
  function showLeft(p) {
    if (!leftEls.length) return;
    var text;
    if (p < 0.01) text = '全文約 ' + totalMin + ' 分';
    else if (p > 0.98) text = '讀到結尾了';
    else text = Math.round(p * 100) + '% · 剩約 ' + Math.max(1, Math.ceil(totalMin * (1 - p))) + ' 分';
    if (text === lastLeft) return;
    lastLeft = text;
    for (var i = 0; i < leftEls.length; i++) leftEls[i].textContent = text;
  }

  /* 回到頂端: shows after about 1.5 screens, only while the reader scrolls up
     (or at the very end), so it does not cover text during reading */
  var totop = document.createElement('button');
  totop.type = 'button';
  totop.className = 'totop';
  totop.setAttribute('aria-label', '回到頂端');
  totop.title = '回到頂端';
  totop.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8 13.5V3M3.5 7.5 8 3l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  document.body.appendChild(totop);
  totop.addEventListener('click', function () { window.scrollTo(0, 0); });

  var spy = [];
  if (nav) {
    var secLinks = nav.querySelectorAll('[data-spy]');
    for (var s = 0; s < secLinks.length; s++) {
      var target = document.getElementById(secLinks[s].getAttribute('href').slice(1));
      if (!target) continue;
      var item = secLinks[s].parentNode;
      var subs = [];
      var subLinks = item.querySelectorAll('.sn-sub');
      for (var k = 0; k < subLinks.length; k++) {
        var subTarget = document.getElementById(subLinks[k].getAttribute('href').slice(1));
        if (!subTarget) continue;
        /* third level (L4 layout): the chapter's own sub-sections, shown only while the chapter is in view */
        var sub2 = [];
        var sub2Links = subLinks[k].parentNode.querySelectorAll('.sn-sub2');
        for (var k2 = 0; k2 < sub2Links.length; k2++) {
          var t2 = document.getElementById(sub2Links[k2].getAttribute('href').slice(1));
          if (t2) sub2.push({ link: sub2Links[k2], el: t2 });
        }
        subs.push({ link: subLinks[k], li: subLinks[k].parentNode, el: subTarget, subs: sub2 });
      }
      spy.push({ link: secLinks[s], li: item, el: target, subs: subs });
    }
  }

  /* 上次讀到哪裡: a lecture page remembers the heading in view, so a later
     visit can offer to jump back. Per viewer, per lecture. */
  var POS_KEY = holder ? 'cs2680.pos.' + holder.getAttribute('data-lecture') : null;
  var pending = null;
  if (POS_KEY && !location.hash) {
    try { pending = JSON.parse(get(POS_KEY) || 'null'); } catch (e) { pending = null; }
  }
  var place = null;
  var lastSave = 0;
  function savePlace() {
    if (!POS_KEY || !place) return;
    lastSave = Date.now();
    set(POS_KEY, place.done ? null : JSON.stringify(place));
  }
  function notePlace(p, active, sub, line) {
    if (!POS_KEY) return;
    var anchor = sub ? sub.el : (active >= 0 ? spy[active].el : null);
    if (p > 0.97) {
      place = { done: true };
    } else if (anchor && anchor.id && p > 0.02) {
      place = {
        id: anchor.id,
        off: Math.round(line - anchor.getBoundingClientRect().top),
        p: Math.round(p * 1000) / 1000,
        s: whereText(active, sub)
      };
    } else {
      return;
    }
    if (Date.now() - lastSave > 1500) savePlace();
  }
  window.addEventListener('pagehide', savePlace);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') savePlace();
  });

  /* where the reader is, in words: the chapter's name while inside a chapter
     (the sidenav lists chapters directly since 2026-11-16), else the section's */
  function whereText(active, sub) {
    var t = sub && sub.link.querySelector('.sn-t');
    return t ? t.textContent : (spy[active].link.getAttribute('data-short') || '');
  }
  /* 讀到哪一章哪一節（2026-12-18）: 章號、章名 › 節號、節名、本章第幾節。寬螢幕在頂列中間，
     窄螢幕在頂列下面一行；不在任何一章裡就清空（CSS 的 :empty 會收起來）。 */
  var crumbs = [];
  (function () {
    var inner = topbar && topbar.querySelector('.topbar-inner');
    var brand = inner && inner.querySelector('.brand');
    if (!inner || !brand || !document.querySelector('.ideas > .idea')) return;
    var a = document.createElement('div');
    a.className = 'tb-where';
    brand.parentNode.insertBefore(a, brand.nextSibling);
    var b = document.createElement('div');
    b.className = 'tb-where';
    topbar.insertBefore(b, inner.nextSibling);
    crumbs = [a, b];
    b.addEventListener('click', function () { var o = document.querySelector('.sn-open'); if (o) o.click(); });
  })();
  function span(cls, text) { var e = document.createElement('span'); e.className = cls; e.textContent = text; return e; }
  function showCrumb(sub, sub2) {
    if (!crumbs.length) return;
    var isCh = sub && sub.link.classList.contains('sn-sub') && sub.link.closest('.sn-ideas');
    var no = isCh && sub.link.querySelector('.sn-n');
    var t = isCh && sub.link.querySelector('.sn-t');
    for (var i = 0; i < crumbs.length; i++) {
      var c = crumbs[i];
      c.textContent = '';
      if (!t) continue;
      var ch = span('ch', '');
      if (no) ch.appendChild(span('n', no.textContent));
      var ct = document.createElement('b'); ct.className = 't'; ct.textContent = t.textContent; ch.appendChild(ct);
      c.appendChild(ch);
      if (sub2 && no) {
        var k = sub.subs.indexOf(sub2) + 1;
        c.appendChild(span('sep', '›'));
        var se = span('se', '');
        se.appendChild(span('n', no.textContent + '.' + k));
        /* 頂列只放概念名：整句太長，會被截掉 */
        var qt = sub2.link.querySelector('.hd-k') || sub2.link.querySelector('.sn-qt');
        se.appendChild(span('t', (qt || sub2.link).textContent));
        c.appendChild(se);
        c.appendChild(span('of', k + ' / ' + sub.subs.length));
      }
    }
    setTopbarH();
  }
  /* 章首的「本章 N 節」（2026-12-18）: 從這一章的節標題產生，放在章的開場裡、正文之前
     （2026-12-28；之前夾在開場段落和第一節之間，常常隔了幾張圖才出現）。
     只有一節的章不放。HTML 不寫，所以改標題不必同步。 */
  (function () {
    var chs = document.querySelectorAll('.ideas > .idea');
    for (var i = 0; i < chs.length; i++) {
      var no = chs[i].querySelector(':scope > h3 > .idea-no');
      var prose = chs[i].querySelector(':scope > .prose');
      if (!no || !prose) continue;
      var heads = prose.querySelectorAll(':scope > p[id^="i"][id*="-"]');
      var list = [];
      for (var j = 0; j < heads.length; j++) {
        var hb = heads[j].querySelector(':scope > b');
        if (hb) list.push({ p: heads[j], t: hb.textContent.replace(/[。：:\s]+$/, '') });
      }
      if (list.length < 2) continue;
      var box = document.createElement('nav');
      box.className = 'ch-map';
      box.setAttribute('aria-label', '本章的節');
      var h = document.createElement('p');
      h.className = 'ch-map-h';
      h.textContent = '本章 ' + list.length + ' 節';
      box.appendChild(h);
      var ol = document.createElement('ol');
      for (var m = 0; m < list.length; m++) {
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = '#' + list[m].p.id;
        a.appendChild(span('', no.textContent + '.' + (m + 1)));
        var cm = span('cm-t', list[m].t);
        splitHead(cm, { always: true });
        a.appendChild(cm);
        li.appendChild(a); ol.appendChild(li);
      }
      box.appendChild(ol);
      chs[i].insertBefore(box, prose);
    }
  })();
  function readingLine() {
    return (topbar ? topbar.getBoundingClientRect().bottom : 0) + Math.min(160, window.innerHeight * 0.25);
  }
  function isShown(el) { return el.getClientRects().length > 0; }

  var lastActive = -2;
  var lastSub = null;
  var lastSub2 = null;
  var ticking = false;
  var lastY = 0;
  var goingUp = false;
  function updateSpy() {
    ticking = false;
    /* the reader cannot scroll the page while the drawer is open; a scroll
       event then comes from layout changes, so keep the last good state */
    if (root.classList.contains('sn-is-open')) return;
    var doc = document.documentElement;
    var y = window.pageYOffset || doc.scrollTop || 0;
    var maxScroll = doc.scrollHeight - window.innerHeight;
    var p = maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 1;
    if (readbar) readbar.style.transform = 'scaleX(' + p + ')';
    showLeft(p);
    if (y < lastY - 2) goingUp = true;
    else if (y > lastY + 2) goingUp = false;
    lastY = y;
    totop.classList.toggle('is-shown', y > window.innerHeight * 1.5 && (goingUp || y >= maxScroll - 2));
    if (!spy.length) return;
    var line = readingLine();
    var active = -1;
    for (var i = 0; i < spy.length; i++) {
      if (spy[i].el.getBoundingClientRect().top <= line) active = i;
    }
    if (maxScroll > 0 && y >= maxScroll - 2) active = spy.length - 1;
    var sub = null;
    if (active >= 0) {
      var list = spy[active].subs;
      for (var j = 0; j < list.length; j++) {
        if (isShown(list[j].el) && list[j].el.getBoundingClientRect().top <= line) sub = list[j];
      }
    }
    var sub2 = null;
    if (sub && sub.subs) {
      for (var j2 = 0; j2 < sub.subs.length; j2++) {
        if (isShown(sub.subs[j2].el) && sub.subs[j2].el.getBoundingClientRect().top <= line) sub2 = sub.subs[j2];
      }
    }
    notePlace(p, active, sub, line);
    if (active === lastActive && sub === lastSub && sub2 === lastSub2) return;
    for (var n = 0; n < spy.length; n++) {
      spy[n].li.classList.toggle('is-active', n === active);
      spy[n].li.classList.toggle('is-past', n < active);
      if (n === active) spy[n].link.setAttribute('aria-current', 'location');
      else spy[n].link.removeAttribute('aria-current');
    }
    if (lastSub && lastSub !== sub) {
      lastSub.link.classList.remove('is-active');
      if (lastSub.li) lastSub.li.classList.remove('is-active');
    }
    if (sub) {
      sub.link.classList.add('is-active');
      if (sub.li) sub.li.classList.add('is-active');
    }
    if (lastSub2 && lastSub2 !== sub2) lastSub2.link.classList.remove('is-active');
    if (sub2) sub2.link.classList.add('is-active');
    lastActive = active;
    lastSub = sub;
    lastSub2 = sub2;
    if (whereEl) whereEl.textContent = active >= 0 ? (whereText(active, sub) || '目錄') : '目錄';
    showCrumb(sub, sub2);
    keepInView(sub2 ? sub2.link : (sub ? sub.link : (active >= 0 ? spy[active].link : null)));
  }
  function requestSpy() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(updateSpy);
  }
  setTopbarH();
  updateSpy();
  window.addEventListener('scroll', requestSpy, { passive: true });
  window.addEventListener('resize', function () { setTopbarH(); requestSpy(); });
  window.addEventListener('load', function () { setTopbarH(); lastActive = -2; updateSpy(); });

  /* offer the stored place once, after the browser's own scroll restore */
  function offerResume() {
    if (!pending || !pending.id || !(pending.p > 0.05)) return;
    if (!document.getElementById(pending.id)) return;
    if ((window.pageYOffset || 0) > window.innerHeight * 0.5) return;
    var box = document.createElement('div');
    box.className = 'resume';
    box.setAttribute('role', 'status');
    var text = document.createElement('span');
    text.className = 'resume-t';
    text.appendChild(document.createTextNode('上次讀到'));
    if (pending.s) {
      var where = document.createElement('b');
      where.textContent = pending.s;
      text.appendChild(where);
      text.appendChild(document.createTextNode('· '));
    } else {
      text.appendChild(document.createTextNode(' '));
    }
    text.appendChild(document.createTextNode(Math.round(pending.p * 100) + '%'));
    var go = document.createElement('button');
    go.type = 'button';
    go.className = 'resume-go';
    go.textContent = '繼續讀';
    var shut = document.createElement('button');
    shut.type = 'button';
    shut.className = 'resume-x';
    shut.setAttribute('aria-label', '關閉提示');
    shut.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
    box.appendChild(text);
    box.appendChild(go);
    box.appendChild(shut);
    document.body.appendChild(box);
    var timer = window.setTimeout(dismiss, 15000);
    function dismiss() {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', onScrollAway);
      if (box.parentNode) box.parentNode.removeChild(box);
    }
    function onScrollAway() {
      if ((window.pageYOffset || 0) > window.innerHeight) dismiss();
    }
    window.addEventListener('scroll', onScrollAway, { passive: true });
    shut.addEventListener('click', dismiss);
    go.addEventListener('click', function () {
      dismiss();
      var to = document.getElementById(pending.id);
      if (!to) return;
      var top = to.getBoundingClientRect().top + (window.pageYOffset || 0) - readingLine() + (pending.off || 0);
      window.scrollTo(0, Math.max(0, top));
    });
  }
  function offerSoon() { window.setTimeout(offerResume, 400); }
  if (pending) {
    if (document.readyState === 'complete') offerSoon();
    else window.addEventListener('load', offerSoon);
  }

  /* 寬圖與寬表: on narrow screens they scroll sideways inside their box.
     A one-line hint says so; it fades after the first swipe. */
  function onSwipe() {
    if (this.scrollLeft < 16) return;
    this.removeEventListener('scroll', onSwipe);
    var hint = this.nextElementSibling;
    if (hint && hint.classList.contains('swipe-hint')) hint.classList.add('is-done');
  }
  function markWide() {
    var boxes = document.querySelectorAll('.diagram .scroll, .table-wrap, .boardwrap');
    for (var i = 0; i < boxes.length; i++) {
      var box = boxes[i];
      if (!isShown(box)) continue; /* in a closed panel: decide when it opens */
      var next = box.nextElementSibling;
      var hint = next && next.classList.contains('swipe-hint') ? next : null;
      var wide = box.scrollWidth > box.clientWidth + 4;
      if (wide && !hint) {
        hint = document.createElement('p');
        hint.className = 'swipe-hint';
        hint.setAttribute('aria-hidden', 'true');
        hint.textContent = box.classList.contains('scroll') ? '← 左右滑動看完整的圖 →' : '← 左右滑動看完整的表 →';
        box.parentNode.insertBefore(hint, box.nextSibling);
        box.addEventListener('scroll', onSwipe, { passive: true });
      } else if (!wide && hint) {
        hint.parentNode.removeChild(hint);
        box.removeEventListener('scroll', onSwipe);
      }
    }
  }
  var wideTimer = 0;
  function markWideSoon() {
    window.clearTimeout(wideTimer);
    wideTimer = window.setTimeout(markWide, 200);
  }
  markWide();
  window.addEventListener('resize', markWideSoon);
  window.addEventListener('load', markWideSoon);
  document.addEventListener('toggle', markWideSoon, true); /* a <details> opened */
  if (window.MutationObserver) {
    new MutationObserver(markWideSoon).observe(document.querySelector('main') || document.body, { childList: true, subtree: true });
  }

  /* 基礎 / 進階 tabs: remembered per viewer */
  var QSET_KEY = 'cs2680.qset';
  var tabs = document.querySelectorAll('.qtab');
  function showSet(name) {
    for (var t = 0; t < tabs.length; t++) {
      var on = tabs[t].getAttribute('aria-controls') === 'qset-' + name;
      tabs[t].setAttribute('aria-selected', on ? 'true' : 'false');
      var panel = document.getElementById(tabs[t].getAttribute('aria-controls'));
      if (panel) panel.hidden = !on;
    }
    markWideSoon();
  }
  if (tabs.length) {
    var saved = get(QSET_KEY);
    if (saved === 'adv' || saved === 'basic') showSet(saved);
    for (var t = 0; t < tabs.length; t++) {
      tabs[t].addEventListener('click', function () {
        var name = this.getAttribute('aria-controls').replace('qset-', '');
        showSet(name);
        set(QSET_KEY, name);
      });
    }
    /* a link to a card in the hidden set (#q3, #b2) opens that set */
    function revealHash() {
      var id = location.hash.replace('#', '');
      var card = id && document.getElementById(id);
      var panel = card && card.closest ? card.closest('.qset') : null;
      if (panel) { showSet(panel.id.replace('qset-', '')); card.scrollIntoView(); }
    }
    window.addEventListener('hashchange', revealHash);
    revealHash();
  }

  /* 名詞註: a dotted term (a.tm) opens its note; a link into any closed <details>
     (#t8 from another page, #x3 from the index) opens it so the target is visible */
  function openDetailsFor(el) {
    var opened = false;
    for (var d = el; d && d !== document.body; d = d.parentNode) {
      if (d.tagName === 'DETAILS' && !d.open) { d.open = true; opened = true; }
    }
    return opened;
  }
  function revealTarget(id) {
    var el = id && document.getElementById(id);
    if (!el) return;
    if (openDetailsFor(el)) {
      /* the browser scrolled before the content existed; scroll again now that it does */
      el.scrollIntoView();
    }
    if (el.classList && el.classList.contains('gloss')) markNote(el);
  }
  function markNote(note) {
    note.classList.add('is-lit');
    setTimeout(function () { note.classList.remove('is-lit'); }, 2500);
  }
  /* 頁內跳轉（2026-12-28 James：「請你分析這個網站所有點擊的轉場動畫」「兩批一起改」）: 近的平滑捲過去，看得出
     往哪裡去；超過兩個螢幕就直接到，再讓標題亮一下。一堂有二十幾個螢幕，一路捲過去要 1.5 秒，中間什麼都看不清楚。
     捲動和網址都交給瀏覽器，返回鍵照舊；這裡只決定這一次要不要平滑。styles.css 不寫 scroll-behavior，
     所以從別頁連進某一節、按返回鍵、回到頂端都是直接到。 */
  function lightUp(el) {
    if (root.classList.contains('ed-on')) return; /* 編輯中不要在正文加 class */
    var head = /^(H[1-6]|A)$/.test(el.tagName) ? el : el.querySelector(':scope > h2, :scope > h3, :scope > summary, :scope > b');
    if (!head) head = el.classList.contains('anchor') ? el.closest('summary, h3, p, li') || el.parentNode : el;
    head.classList.remove('is-landed');
    void head.offsetWidth; /* 同一個地方再跳一次也要亮 */
    head.classList.add('is-landed');
    setTimeout(function () { head.classList.remove('is-landed'); }, 1600);
  }
  function screensTo(el) { return Math.abs(el.getBoundingClientRect().top) / window.innerHeight; }

  /* 名詞註: 跳過去之前記下從哪個名詞來，註的最後放「回到剛才讀的地方」。按它就是按返回鍵；
     回來時對準那個名詞，不只是同一個高度，因為打開上面的註會把正文往下推。 */
  var backBtn = null;
  function dropBack() { if (backBtn) { backBtn.parentNode.removeChild(backBtn); backBtn = null; } }
  function leaveFor(note, a) {
    var state = {}, k;
    for (k in history.state || {}) state[k] = history.state[k];
    state.term = [].indexOf.call(document.querySelectorAll('a.tm'), a);
    state.top = a.getBoundingClientRect().top;
    history.replaceState(state, '');
    if (location.hash === a.hash) history.pushState(null, '', a.hash); /* 再點同一個名詞，瀏覽器不會多記一筆 */
    dropBack();
    backBtn = document.createElement('p');
    backBtn.className = 'gloss-back';
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = '↩ 回到剛才讀的地方';
    b.addEventListener('click', function () { history.back(); });
    backBtn.appendChild(b);
    note.appendChild(backBtn);
  }
  window.addEventListener('popstate', function (event) {
    var was = event.state || {}, a = was.term >= 0 && document.querySelectorAll('a.tm')[was.term], rest = {}, k;
    if (!a) return;
    /* 用過就清掉：讀者回來之後再去別的地方、再按返回鍵，要回到那時候的位置，不是這個名詞 */
    for (k in was) if (k !== 'term' && k !== 'top') rest[k] = was[k];
    history.replaceState(rest, '');
    /* 瀏覽器自己的捲動先做完，再對準 */
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        dropBack();
        window.scrollBy({ top: a.getBoundingClientRect().top - was.top, behavior: 'instant' });
        a.focus({ preventScroll: true });
        lightUp(a);
      });
    });
  });

  document.addEventListener('click', function (event) {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.target.isContentEditable) return;
    var a = event.target.closest ? event.target.closest('a[href*="#"]') : null;
    if (!a || a.target || a.pathname !== location.pathname || a.search !== location.search) return;
    var id;
    try { id = decodeURIComponent(a.hash.slice(1)); } catch (e) { return; }
    var el = id && document.getElementById(id);
    if (!el) return;
    openDetailsFor(el);
    if (a.classList.contains('tm')) {
      markNote(el);
      var r = el.getBoundingClientRect(), roof = topbar ? topbar.getBoundingClientRect().bottom : 0;
      if (r.top >= roof && r.bottom <= window.innerHeight) { event.preventDefault(); return; } /* 整則註都看得到，畫面不用動 */
      leaveFor(el, a);
    }
    if (screensTo(el) > 2) { lightUp(el); return; }
    root.style.scrollBehavior = 'smooth';
    setTimeout(function () { root.style.scrollBehavior = ''; }, 100); /* 捲動已經開始，拿掉不會停 */
  });
  window.addEventListener('hashchange', function () { revealTarget(location.hash.slice(1)); });
  if (location.hash) {
    revealTarget(location.hash.slice(1));
    var landing = document.getElementById(location.hash.slice(1));
    if (landing) lightUp(landing);
  }

  /* 複製題目: one button per set; copies question, context and answer checklist only */
  var copyBtns = document.querySelectorAll('.copybtn');
  for (var b = 0; b < copyBtns.length; b++) {
    (function (copyBtn) {
      var label = copyBtn.textContent;
      copyBtn.addEventListener('click', function () {
        var setEl = copyBtn.closest ? copyBtn.closest('.qset') : null;
        var lines = [copyBtn.getAttribute('data-title') || document.title];
        var slides = copyBtn.getAttribute('data-slides');
        var isBasic = copyBtn.getAttribute('data-copy') === 'basic';
        if (slides) lines.push(isBasic ? '先讀題目，再看 slides：' + slides : '課前閱讀：slides ' + slides + '，以及這堂的導讀文章');
        if (!isBasic) lines.push('每個要點在網站上都有提示和作答範本。挑一點寫兩三句也可以。');
        lines.push('');
        var cards = (setEl || document).querySelectorAll('.qlist > li');
        for (var i = 0; i < cards.length; i++) {
          var q = cards[i].querySelector('.qtext');
          var c = cards[i].querySelector('.qctx');
          var ref = cards[i].querySelector('.qtag .ref');
          var items = cards[i].querySelectorAll('.qcover li');
          var head = (isBasic ? 'B' : 'Q') + (i + 1) + '. ' + (q ? q.textContent.trim() : '');
          if (isBasic && ref) head += '（看 ' + ref.textContent.trim() + '）';
          lines.push(head);
          if (c) lines.push(c.textContent.trim());
          if (items.length) {
            lines.push('回答時請涵蓋：');
            for (var j = 0; j < items.length; j++) {
              /* the 提示 line stays on the site; the pasted text keeps only the point itself */
              var point = items[j].cloneNode(true);
              var hs = point.querySelectorAll('.qh');
              for (var h = 0; h < hs.length; h++) hs[h].parentNode.removeChild(hs[h]);
              lines.push('- ' + point.textContent.replace(/\s+/g, ' ').trim());
            }
          }
          lines.push('');
        }
        var text = lines.join('\n').trim();
        var box = document.getElementById('copy-fallback');
        function showBox() {
          if (!box) return;
          box.value = text;
          box.hidden = false;
          box.focus();
          box.select();
          copyBtn.textContent = '請手動複製下方文字';
        }
        function copied() {
          copyBtn.textContent = '已複製 ' + cards.length + ' 題';
          setTimeout(function () { copyBtn.textContent = label; }, 2500);
        }
        try {
          navigator.clipboard.writeText(text).then(copied, showBox);
        } catch (e) {
          showBox();
        }
      });
    })(copyBtns[b]);
  }

  /* 已讀 marks: one checkbox per lecture page, pills on the index */
  var readBox = document.getElementById('read-box');
  if (holder && readBox) {
    var key = 'cs2680.read.' + holder.getAttribute('data-lecture');
    readBox.checked = get(key) === '1';
    readBox.addEventListener('change', function () {
      set(key, readBox.checked ? '1' : null);
      var marks = document.querySelectorAll('[data-read-key="' + holder.getAttribute('data-lecture') + '"]');
      for (var m = 0; m < marks.length; m++) marks[m].hidden = !readBox.checked;
    });
  }
  var pills = document.querySelectorAll('[data-read-key]');
  for (var i = 0; i < pills.length; i++) {
    if (get('cs2680.read.' + pills[i].getAttribute('data-read-key')) === '1') pills[i].hidden = false;
  }

  /* 編輯工具: every page has a pencil in the top bar. edit.js (the editor and 留言) loads
     only when it is pressed, and this browser then keeps the tools on every page
     (?edit turns them on too; ?edit=off, or 收起編輯工具 in the panel, turns them off). */
  var ED_KEY = 'cs2680.ed.on';
  var edParam = location.search.match(/[?&]edit(?:=(\w+))?/);
  if (edParam) set(ED_KEY, edParam[1] === 'off' ? null : '1');
  function loadEditor(start) {
    if (window.__cs2680edStart !== undefined) return;
    window.__cs2680edStart = start;
    var edCss = document.createElement('link');
    edCss.rel = 'stylesheet';
    edCss.href = 'edit.css?v=20261117a';
    document.head.appendChild(edCss);
    function addJs() {
      var edJs = document.createElement('script');
      edJs.src = 'edit.js?v=20261228b';
      document.body.appendChild(edJs);
    }
    /* wait for code.js: it runs right after this file and rewrites code blocks */
    if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', addJs);
    else addJs();
  }
  if (get(ED_KEY) === '1') {
    loadEditor('');
  } else if (topbarInner && themeBtn) {
    var edLaunch = document.createElement('button');
    edLaunch.type = 'button';
    edLaunch.className = 'theme-btn ed-launch';
    edLaunch.title = '編輯這一頁（E）';
    edLaunch.setAttribute('aria-label', '編輯這一頁');
    edLaunch.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M10.6 2.6l2.8 2.8L5.5 13.3l-3.5.7.7-3.5zM9.2 4l2.8 2.8" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    edLaunch.addEventListener('click', function () {
      set(ED_KEY, '1');
      edLaunch.disabled = true;
      loadEditor('edit');
    });
    topbarInner.insertBefore(edLaunch, themeBtn);
    /* E opens edit mode too (Confluence), outside a text field; edit.js takes the key over once loaded */
    document.addEventListener('keydown', function (e) {
      if (e.code !== 'KeyE' || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.isComposing) return;
      var t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (!edLaunch.isConnected || edLaunch.disabled) return;
      e.preventDefault();
      edLaunch.click();
    });
  }

  /* 帳號按鈕（2026-12-28 James：閱讀區沒有使用者欄位）：課文頁也能登入，答題當下就存到雲端。
     程式在 docs/platform/，由 learning-platform 產生；「我的學習」和考試頁自己會載入。載不到就照舊只存在瀏覽器。 */
  if (topbarInner && !/\/platform\//.test(location.pathname)) import('./platform/account.js').catch(function () {});
})();
