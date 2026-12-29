// 網頁直接播：畫面用 canvas 當場畫，時間跟著旁白的 <audio> 走。頁面上只要有 <div class="cv" data-video="名字" data-title="片名" hidden><button class="cv-open">…</button></div>，放在章名後面。
// HTML 裡是藏著的，這支程式才讓它出現：沒有 JS、連續模式、章考試都不會看到按了沒反應的按鈕。規則在 guide/STYLE_ARTICLE.md 第 6 節〈影片〉。
// 同一個資料夾要有 <名字>.js（畫面）和 <名字>.m4a（旁白）。快捲到入口時才載畫面程式，按了才載旁白和字型。
(() => {
  const ICON = { play: 'M4 2.5v11l9.5-5.5z', pause: 'M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z', full: 'M2 2h5v1.7H3.7V7H2zM9 2h5v5h-1.7V3.7H9zM2 9h1.7v3.3H7V14H2zM12.3 9H14v5H9v-1.7h3.3z', again: 'M8 2.2V0L4.2 3.2 8 6.4V4a4.2 4.2 0 1 1-4.2 4.2H2A6 6 0 1 0 8 2.2z', close: 'M3.2 2l4.8 4.8L12.8 2 14 3.2 9.2 8l4.8 4.8-1.2 1.2L8 9.2 3.2 14 2 12.8 6.8 8 2 3.2z' };
  const svg = k => `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${ICON[k]}"/></svg>`, at = new URL(document.currentScript.src), base = at.href.replace(/[^/]*$/, ''), ver = at.search; // 換影片時頁面上 player.js 的 ?v= 往上改，畫面和旁白跟著換
  const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`, RATES = [1, 1.25, 1.5, 2, 0.75], WIDE = 520; // 比 WIDE 窄就把字幕移到畫面下面
  const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
  let playing = null; const resets = []; // 一次只播一支

  document.querySelectorAll('.cv').forEach(root => {
    const name = root.dataset.video, open = root.querySelector('.cv-open'), audio = new Audio(); audio.preload = 'none'; audio.src = base + name + '.m4a' + ver; root.hidden = false;
    let v = null, loading = null, box = null, ui = {}, raf = 0, drag = false, wasOn = false, anchor = { t: 0, n: 0 }, scale = 1, rows = 1080, fonts = null;
    const load = () => loading ??= script(base + name + '.js' + ver).then(() => { v = window.CV[name](); }).catch(e => { loading = null; throw e; });
    const loadFonts = () => fonts ??= load().then(() => Promise.all([400, 500, 700].map(w => document.fonts.load(`${w} 40px "Noto Sans TC"`, v.chars)).concat(document.fonts.load('400 40px "IBM Plex Mono"')))).then(() => paint()).catch(() => {});

    function build() {
      box = document.createElement('div'); box.className = 'cv-box'; box.tabIndex = -1; box.setAttribute('role', 'group'); box.setAttribute('aria-label', '影片：' + root.dataset.title);
      box.innerHTML = `<div class="cv-stage"><button type="button" class="cv-big" aria-label="播放" hidden></button></div><div class="cv-text" hidden><p class="cv-cap"></p><p class="cv-note"></p></div>
        <div class="cv-bar"><button type="button" data-a="play" aria-label="播放">${svg('play')}</button><input type="range" min="0" step="0.1" value="0" aria-label="播放進度"><span class="cv-time"></span><button type="button" data-a="rate" aria-label="播放速度">1×</button><button type="button" data-a="full" aria-label="全螢幕">${svg('full')}</button><button type="button" data-a="close" aria-label="收起影片">${svg('close')}</button></div>`;
      for (const [k, q] of Object.entries({ stage: '.cv-stage', big: '.cv-big', text: '.cv-text', cap: '.cv-cap', note: '.cv-note', seek: 'input', time: '.cv-time', play: '[data-a=play]', rate: '[data-a=rate]', full: '[data-a=full]', close: '[data-a=close]' })) ui[k] = box.querySelector(q);
      const c = v.ctx.canvas; c.setAttribute('role', 'img'); c.setAttribute('aria-label', root.dataset.title + '，動畫，字幕和旁白相同'); ui.stage.prepend(c); ui.seek.max = v.total; root.append(box);
      ui.stage.onclick = ui.play.onclick = toggle; ui.big.onclick = e => { e.stopPropagation(); toggle(); };
      ui.seek.onpointerdown = () => { drag = true; wasOn = !audio.paused; audio.pause(); };
      ui.seek.oninput = () => seek(+ui.seek.value); ui.seek.onchange = () => { if (drag && wasOn) start(); drag = false; };
      ui.rate.onclick = () => { const r = RATES[(RATES.indexOf(audio.playbackRate) + 1) % RATES.length]; anchor = { t: now(), n: performance.now() }; audio.playbackRate = r; ui.rate.textContent = r + '×'; };
      ui.full.onclick = full; ui.close.onclick = () => { if (isFull()) full(); else shut(); };
      box.onkeydown = e => { const step = { ArrowLeft: -5, ArrowRight: 5 }[e.key]; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); toggle(); } else if (step) { e.preventDefault(); seek(now() + step); } else if (e.key === 'Escape' && box.classList.contains('is-cover')) full(); };
      new ResizeObserver(fit).observe(ui.stage); new ResizeObserver(fit).observe(root);
      new IntersectionObserver(es => document.documentElement.classList.toggle('cv-seen', es.at(-1).isIntersecting)).observe(box); // 播放器在畫面上時收起「回到頂端」，手機上它會蓋到收起鍵
    }
    // 旁白的 currentTime 有些瀏覽器跳著更新，中間用時鐘補；差超過 0.12 秒才拉回來
    function now() { if (audio.paused || audio.readyState < 3) return anchor.t = audio.currentTime; const n = performance.now(), g = anchor.t + (n - anchor.n) / 1000 * audio.playbackRate, a = audio.currentTime; if (Math.abs(g - a) > .12) { anchor = { t: a, n }; return a; } return g; }
    function fit() {
      if (!box || box.hidden) return; const fullOn = isFull(), narrow = !fullOn && root.clientWidth < WIDE; let w = ui.stage.clientWidth; rows = narrow ? 930 : 1080; v.web.dom = narrow; ui.text.hidden = !narrow;
      const c = v.ctx.canvas; if (fullOn) w = Math.min(w, ui.stage.clientHeight * 1920 / rows); c.style.width = fullOn ? w + 'px' : ''; if (w < 10) return;
      scale = Math.min(1920, Math.round(w * Math.min(devicePixelRatio || 1, 2))) / 1920; const W = Math.round(1920 * scale), H = Math.round(rows * scale); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } paint();
    }
    function paint(t = now()) {
      if (!box || box.hidden) return; t = Math.min(t, v.total - .05); v.ctx.setTransform(scale, 0, 0, scale, 0, 0); v.draw(t);
      if (v.web.dom) { if (ui.cap.textContent !== v.web.cap) ui.cap.textContent = v.web.cap; if (ui.note.textContent !== v.web.note) ui.note.textContent = v.web.note; }
      if (!drag) ui.seek.value = t; const s = `${mmss(t)} / ${mmss(v.total)}`; if (ui.time.textContent !== s) { ui.time.textContent = s; ui.seek.setAttribute('aria-valuetext', s); }
    }
    const loop = () => { paint(); raf = audio.paused ? 0 : requestAnimationFrame(loop); };
    function seek(t) { t = Math.max(0, Math.min(v.total - .05, t)); audio.currentTime = t; anchor = { t, n: performance.now() }; paint(t); }
    function start() { if (playing && playing !== audio) playing.pause(); playing = audio; if (audio.ended) audio.currentTime = 0; return audio.play().catch(() => sync()); }
    function toggle() { audio.paused ? start() : audio.pause(); }
    function sync() { if (!box) return; const on = !audio.paused; ui.play.innerHTML = svg(on ? 'pause' : audio.ended ? 'again' : 'play'); ui.play.setAttribute('aria-label', on ? '暫停' : audio.ended ? '重播' : '播放'); ui.big.hidden = on || drag || audio.ended; /* 播完停在最後一頁，不要蓋住字 */ if (on && !raf) { anchor = { t: audio.currentTime, n: performance.now() }; raf = requestAnimationFrame(loop); } else if (!on) paint(); }
    for (const e of ['play', 'pause', 'ended', 'seeked']) audio.addEventListener(e, sync);
    audio.addEventListener('error', () => { if (box) { ui.time.textContent = '旁白載不下來'; } });

    const isFull = () => box.classList.contains('is-full');
    function full() {
      const cover = on => { box.classList.toggle('is-full', on); box.classList.toggle('is-cover', on); document.documentElement.style.overflow = on ? 'hidden' : ''; turn(); fit(); };
      if (box.classList.contains('is-cover')) return cover(false); if (document.fullscreenElement === box) return document.exitFullscreen();
      if (!box.requestFullscreen) return cover(true); box.requestFullscreen().then(() => screen.orientation?.lock?.('landscape').catch(() => {})).catch(() => cover(true));
    }
    const turn = () => box.classList.toggle('is-turn', box.classList.contains('is-cover') && innerHeight > innerWidth);
    addEventListener('resize', () => { if (box) { turn(); fit(); } });
    document.addEventListener('fullscreenchange', () => { if (!box || box.classList.contains('is-cover')) return; box.classList.toggle('is-full', document.fullscreenElement === box); fit(); });
    function shut() { audio.pause(); box.hidden = true; open.hidden = false; open.focus(); }
    function show() { if (!box) build(); open.hidden = true; box.hidden = false; fit(); sync(); start(); box.focus({ preventScroll: true }); }

    resets.push(() => { if (box) { audio.pause(); if (document.fullscreenElement === box) document.exitFullscreen(); box.remove(); box = null; } open.hidden = false; });
    open.addEventListener('pointerenter', loadFonts); open.addEventListener('focus', loadFonts);
    open.onclick = () => { loadFonts(); if (v) show(); else load().then(show, () => { open.append('（載不下來，再按一次）'); }); };
    new IntersectionObserver((es, io) => { if (es.some(e => e.isIntersecting)) { io.disconnect(); load().catch(() => {}); } }, { rootMargin: '600px' }).observe(root);
  });
  // 開始編輯前拿掉播放器，頁面要和原始碼一樣（同 anim.js 結尾）
  const calc = window.cs2680Calc ??= { resetAll() {} }, before = calc.resetAll; calc.resetAll = () => { before(); resets.forEach(f => f()); };
})();
