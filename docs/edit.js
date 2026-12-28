/* Modern AI Systems — 維護者的線上編輯與留言。
   app.js loads this file only after the maintainer opened a page with ?edit once,
   so members never download it. Design notes: guide/WORKFLOW.md section G.

   Save: never serializes the page. It fetches the current source from GitHub,
   finds each edited block in that source by content (tag + original inner HTML +
   position among identical blocks), replaces only those bytes, and commits.
   A block that changed on GitHub meanwhile is reported, not overwritten.

   Comments: a comment is an issue with the label "comment", shown on the page like a
   Confluence inline comment. The next Claude session answers it (see the comments section). */
(function () {
  var REPO = 'chihmingyang/modern-ai-systems';
  var OWNER = 'chihmingyang';
  var API = 'https://api.github.com/repos/' + REPO;
  var BRANCH = 'main';
  var TOKEN_KEY = 'cs2680.ed.token';
  var TOKEN_URL = 'https://github.com/settings/personal-access-tokens/new?name=cs2680-web-editor' +
    '&description=' + encodeURIComponent('Modern AI Systems site in-page editor') +
    '&target_name=' + OWNER + '&expires_in=365&contents=write&issues=write';

  var fileName = location.pathname.split('/').pop() || 'index.html';
  if (!/\.html$/.test(fileName)) fileName = 'index.html';
  var filePath = 'docs/' + fileName;
  var pageTag = fileName.replace(/\.html$/, '');

  var root = document.documentElement;
  var main = document.querySelector('main');
  var topbar = document.querySelector('.topbar');
  var topbarInner = document.querySelector('.topbar-inner');
  if (!main || !topbarInner) return;

  function store(key, value) {
    try {
      if (value === undefined) return localStorage.getItem(key);
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch (e) { /* storage blocked: the page keeps working for this visit */ }
    return null;
  }
  function h(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  }
  function icon(path) {
    return '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="' + path + '" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  /* ---------- GitHub REST ---------- */
  function gh(path, opts) {
    opts = opts || {};
    var headers = { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
    var token = store(TOKEN_KEY);
    if (token) headers.Authorization = 'Bearer ' + token;
    if (opts.body) headers['Content-Type'] = 'application/json';
    var url = path.indexOf('http') === 0 ? path : API + path;
    /* a GET goes through the browser cache otherwise, and we always want the live answer */
    if (!opts.method || opts.method === 'GET') url += (url.indexOf('?') < 0 ? '?' : '&') + '_=' + Date.now();
    return fetch(url, { method: opts.method || 'GET', headers: headers, body: opts.body ? JSON.stringify(opts.body) : undefined })
      .then(function (r) {
        return r.text().then(function (t) {
          var data = null;
          try { data = t ? JSON.parse(t) : null; } catch (e) { data = null; }
          if (!r.ok) {
            var err = new Error((data && data.message) || ('HTTP ' + r.status));
            err.status = r.status;
            throw err;
          }
          return data;
        });
      });
  }
  function fromBase64(b64) {
    var bin = atob(b64.replace(/\s/g, ''));
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder('utf-8').decode(bytes);
  }
  function toBase64(text) {
    var bytes = new TextEncoder().encode(text);
    var bin = '';
    for (var i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  }

  /* ---------- which elements can be edited ---------- */
  var BLOCK_TAGS = { P: 1, LI: 1, H1: 1, H2: 1, H3: 1, H4: 1, H5: 1, TD: 1, TH: 1, FIGCAPTION: 1, BLOCKQUOTE: 1, DT: 1, DD: 1, DIV: 1 };
  var NOT_LEAF = 'p,ul,ol,li,div,table,pre,figure,details,section,h1,h2,h3,h4,h5,blockquote,svg,button,input,textarea,dl';
  var OFF_LIMITS = 'svg,pre,nav,button,summary,label,textarea,.qtabs,.swipe-hint,.pager,.readmark,.map-row,.ks-quiz,.ch-map,.ch-exam';
  function isBlock(el) {
    if (!BLOCK_TAGS[el.tagName] || el.closest(OFF_LIMITS)) return false;
    if (el.querySelector(NOT_LEAF)) return false;
    if (el.tagName === 'DIV') {
      /* a div is a block only when it holds its own text */
      var own = false;
      for (var n = el.firstChild; n; n = n.nextSibling) {
        if (n.nodeType === 3 && n.nodeValue.trim()) own = true;
      }
      if (!own) return false;
    }
    return !!el.textContent.trim() || !!el.closest('[data-ed-new]');
  }
  function blockFrom(node) {
    var el = node && node.nodeType === 1 ? node : node && node.parentElement;
    if (!el || el.closest('.ed-ui') || el.closest('.ed-deleted')) return null;
    while (el && el !== main) {
      if (BLOCK_TAGS[el.tagName]) return isBlock(el) ? el : null;
      el = el.parentElement;
    }
    return null;
  }

  /* ---------- reading the source ---------- */
  var VOID = { area: 1, base: 1, br: 1, col: 1, embed: 1, hr: 1, img: 1, input: 1, link: 1, meta: 1, source: 1, track: 1, wbr: 1 };
  /* element spans inside <main>, in document order */
  function scanSource(src) {
    var re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w:-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/g;
    var stack = [];
    var out = [];
    var m;
    while ((m = re.exec(src))) {
      if (!m[2]) continue;
      var tag = m[2].toLowerCase();
      if (m[1]) {
        var at = stack.length - 1;
        while (at >= 0 && stack[at].tag !== tag) at--;
        if (at < 0) continue;
        var open = stack[at];
        stack.length = at;
        open.closeStart = m.index;
        open.end = re.lastIndex;
        out.push(open);
      } else if (tag === 'script' || tag === 'style') {
        var close = src.toLowerCase().indexOf('</' + tag, re.lastIndex);
        if (close < 0) break;
        re.lastIndex = close;
      } else if (!VOID[tag] && !/\/\s*$/.test(m[3])) {
        stack.push({ tag: tag, start: m.index, openEnd: re.lastIndex, attrs: m[3] });
      }
    }
    var mains = out.filter(function (e) { return e.tag === 'main'; })[0];
    if (!mains) return [];
    return out.filter(function (e) {
      return e.start > mains.start && e.end < mains.end;
    }).sort(function (a, b) { return a.start - b.start; });
  }
  var tpl = document.createElement('template');
  function normalize(html) {
    tpl.innerHTML = html;
    return tpl.innerHTML;
  }
  function sourceIndex(src) {
    var index = {};
    scanSource(src).forEach(function (e) {
      if (!BLOCK_TAGS[e.tag.toUpperCase()]) return;
      var key = e.tag + '|' + normalize(src.slice(e.openEnd, e.closeStart));
      (index[key] = index[key] || []).push(e);
    });
    return index;
  }
  /* anything that can be deleted or have a block added after it (figures, tables, code,
     lists…). code.js rewrites code blocks at runtime, so these are found by their text:
     it keeps the characters. */
  var BOX_SEL = 'p,li,h2,h3,h4,h5,tr,figure,table,details,ul,ol,pre,blockquote,dt,dd,div.table-wrap';
  var BOX_TAGS = { p: 1, li: 1, h2: 1, h3: 1, h4: 1, h5: 1, tr: 1, figure: 1, table: 1, details: 1, ul: 1, ol: 1, pre: 1, blockquote: 1, dt: 1, dd: 1 };
  function squeeze(t) { return t.replace(/\s+/g, ''); }
  function boxIndex(src) {
    var index = {};
    scanSource(src).forEach(function (e) {
      if (!BOX_TAGS[e.tag] && !(e.tag === 'div' && /class="[^"]*\btable-wrap\b/.test(e.attrs))) return;
      tpl.innerHTML = src.slice(e.openEnd, e.closeStart);
      var key = e.tag + '|' + squeeze(tpl.content.textContent);
      (index[key] = index[key] || []).push(e);
    });
    return index;
  }

  /* ---------- edit state ---------- */
  var editing = false;
  var active = null;
  var recs = new WeakMap();      /* block element -> { key, nth, html, undo, redo } */
  var boxRecs = new WeakMap();   /* any box -> { key, nth }, from its text when editing began */
  var dirtyBlocks = [];
  var bar = null;
  var saveBtn = null;
  var statusEl = null;

  function indexBlocks() {
    /* calc.js redraws interactive figures; put them back to the source state first */
    if (window.cs2680Calc) window.cs2680Calc.resetAll();
    /* app.js splits a 小標 into 概念名 and 說明 for display; the source has neither span */
    if (window.cs2680Heads) window.cs2680Heads.reset();
    recs = new WeakMap();
    var seen = {};
    var all = main.querySelectorAll('p,li,h1,h2,h3,h4,h5,td,th,figcaption,blockquote,dt,dd,div');
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      /* app.js builds these; their cells are not in the source and would shift the count of equal cells */
      if (el.closest('.ks-quiz,.ch-map,.ch-exam')) continue;
      var html = el.innerHTML;
      var key = el.tagName.toLowerCase() + '|' + html;
      var nth = seen[key] || 0;
      seen[key] = nth + 1;
      recs.set(el, { key: key, nth: nth, html: html, undo: [], redo: [] });
    }
    dirtyBlocks = [];
    boxRecs = new WeakMap();
    var boxSeen = {};
    var boxes = main.querySelectorAll(BOX_SEL);
    for (var b = 0; b < boxes.length; b++) {
      var box = boxes[b];
      if (box.classList.contains('swipe-hint') || box.closest('.ed-ui') || box.closest('.ks-quiz') || box.closest('.ch-map') || box.closest('.ch-exam')) continue;
      var text = box.textContent;
      /* app.js adds the swipe hint at runtime; it is not in the source */
      var hints = box.querySelectorAll('.swipe-hint');
      for (var h2 = 0; h2 < hints.length; h2++) text = text.replace(hints[h2].textContent, '');
      var boxKey = box.tagName.toLowerCase() + '|' + squeeze(text);
      var boxNth = boxSeen[boxKey] || 0;
      boxSeen[boxKey] = boxNth + 1;
      boxRecs.set(box, { key: boxKey, nth: boxNth });
    }
  }

  /* what the block's HTML will be in the source: no editing residue */
  function cleanHtml(el) {
    var box = el.cloneNode(true);
    var had = (recs.get(el) || { html: '' }).html.indexOf(' ') >= 0;
    Array.prototype.slice.call(box.querySelectorAll('*')).forEach(function (n) {
      n.removeAttribute('contenteditable');
      n.removeAttribute('spellcheck');
      n.removeAttribute('data-ed-new');
      n.classList.remove('ed-active', 'ed-dirty', 'ed-target');
      if (!n.getAttribute('class')) n.removeAttribute('class');
      if (n.tagName === 'IMG' && n.getAttribute('data-ed-file')) {
        n.setAttribute('src', n.getAttribute('data-ed-file'));
        n.removeAttribute('data-ed-file');
        n.removeAttribute('data-ed-sent');
        return;
      }
      var tag = n.tagName;
      var style = n.getAttribute('style') || '';
      var keepStyle = tag === 'SPAN' && /^color:\s*var\(--[\w-]+\);?$/.test(style.trim());
      if (tag === 'FONT' || tag === 'DIV' || (tag === 'SPAN' && !keepStyle && !n.attributes.length) || (tag === 'SPAN' && style && !keepStyle)) {
        unwrap(n);
        return;
      }
      if (style && !keepStyle) n.removeAttribute('style');
    });
    /* B, 重 and 紅 pressed on the same words nest three tags that look like one: keep the <strong>
       (check_article.py rejects a red mark inside a <b>) */
    var RED = 'b,strong,span[style*="--key"]';
    Array.prototype.slice.call(box.querySelectorAll('strong')).forEach(function (n) {
      while (n.parentNode !== box && n.parentNode.matches(RED) && n.parentNode.textContent === n.textContent) unwrap(n.parentNode);
      Array.prototype.slice.call(n.querySelectorAll(RED)).forEach(unwrap);
    });
    /* elements left empty by a split or a delete */
    Array.prototype.slice.call(box.querySelectorAll('b,strong,em,u,mark,span,code,a,figcaption')).reverse().forEach(function (n) {
      if (!n.textContent && !n.querySelector('img,svg,br') && !n.id && !n.classList.contains('anchor')) n.parentNode.removeChild(n);
    });
    while (box.lastChild && box.lastChild.nodeName === 'BR') box.removeChild(box.lastChild);
    if (!had) {
      var walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) walker.currentNode.nodeValue = walker.currentNode.nodeValue.replace(/ /g, ' ');
    }
    /* span.idea-no keeps only the chapter number; any title text that got inside goes after it */
    Array.prototype.forEach.call(box.querySelectorAll('.idea-no'), function (n) {
      var m = /^\s*([\d.]+)\s*([\s\S]*)$/.exec(n.textContent);
      if (!m || !m[2]) return;
      n.textContent = m[1];
      n.parentNode.insertBefore(document.createTextNode(m[2]), n.nextSibling);
    });
    box.normalize();
    return box.innerHTML;
  }
  function unwrap(n) {
    var parent = n.parentNode;
    while (n.firstChild) parent.insertBefore(n.firstChild, n);
    parent.removeChild(n);
  }

  function markDirty(el) {
    var rec = recs.get(el);
    var dirty;
    if (el.classList.contains('ed-deleted')) {
      dirty = true;
    } else if (rec) {
      dirty = cleanHtml(el) !== rec.html;
      if (!dirty) {
        /* a split-off block keeps its origin dirty */
        var kids = main.querySelectorAll('[data-ed-new]');
        for (var i = 0; i < kids.length; i++) if (originOf(kids[i]) === el) dirty = true;
      }
    } else {
      dirty = true;
    }
    el.classList.toggle('ed-dirty', dirty);
    if (!el.getAttribute('class')) el.removeAttribute('class');
    refreshCount();
  }
  function changedRoots() {
    var roots = [];
    var marked = main.querySelectorAll('.ed-dirty');
    for (var i = 0; i < marked.length; i++) {
      var el = marked[i];
      /* a caption inside a new figure belongs to that figure */
      var fresh = el.parentElement && el.parentElement.closest('[data-ed-new]');
      if (fresh) el = fresh;
      /* inside something being deleted: the delete covers it */
      var gone = el.parentElement && el.parentElement.closest('.ed-deleted');
      if (gone) continue;
      var r = originOf(el) || el;
      if (roots.indexOf(r) < 0) roots.push(r);
    }
    return roots;
  }
  function refreshCount() {
    if (!saveBtn) return;
    var n = main.querySelectorAll('.ed-dirty').length;
    saveBtn.disabled = n === 0;
    saveBtn.textContent = n ? '儲存（' + n + ' 處）' : '儲存';
  }
  function say(text, kind) {
    if (!statusEl) return;
    statusEl.textContent = text || '';
    statusEl.className = 'ed-status' + (kind ? ' is-' + kind : '');
  }

  /* blocks made by pressing Enter hang off the source block they came from */
  var origins = new WeakMap();
  function originOf(el) { return origins.get(el) || null; }

  function activate(el) {
    if (active === el) return;
    deactivate();
    active = el;
    el.setAttribute('contenteditable', 'true');
    el.setAttribute('spellcheck', 'false');
    el.classList.add('ed-active');
    /* the chapter number is not text to edit: retyping a whole h3 title once put the title
       inside span.idea-no (L8 第 2 章, 2026-11-16), and the sidenav then read it as 查閱 */
    Array.prototype.forEach.call(el.querySelectorAll('.idea-no'), function (n) { n.setAttribute('contenteditable', 'false'); });
  }
  function deactivate() {
    if (!active) return;
    var el = active;
    active = null;
    el.removeAttribute('contenteditable');
    el.removeAttribute('spellcheck');
    el.classList.remove('ed-active');
    if (!el.getAttribute('class')) el.removeAttribute('class');
    markDirty(el);
  }

  /* ---------- undo: one history for the whole page (2026-11-17 James：「編輯模式沒有回上一步功能？」)
     Typing, formatting, Enter, delete, ＋段落 and ＋圖 all go on the same stack, so ⌘Z and the ↶ button
     step back through them in order, whichever block they were in. Each entry is the step that undoes
     an action; running it returns the step that redoes it:
       html     put a block's inner HTML back          → html (the HTML it had)
       undelete take a box out of 刪除               → delete
       delete   mark a box 刪除 again                → undelete
       remove   take a new block out of the page    → reinsert
       reinsert put it back where it was            → remove
       group    several of these, run last-first    → group of their inverses
     The history starts empty each time edit mode opens and after each save. */
  var snapTimer = 0;
  var hist = { undo: [], redo: [] };
  var typing = { el: null, at: 0 };
  var undoBtn = null;
  var redoBtn = null;
  function refreshHist() {
    if (undoBtn) undoBtn.disabled = !hist.undo.length;
    if (redoBtn) redoBtn.disabled = !hist.redo.length;
  }
  function clearHist() {
    hist = { undo: [], redo: [] };
    typing = { el: null, at: 0 };
    refreshHist();
  }
  function record(step) {
    var top = hist.undo[hist.undo.length - 1];
    if (step.kind === 'html' && top && top.kind === 'html' && top.el === step.el && top.html === step.html) return;
    hist.undo.push(step);
    if (hist.undo.length > 300) hist.undo.shift();
    hist.redo = [];
    refreshHist();
  }
  /* the block's HTML before a change; a toolbar action also ends the current run of typing */
  function snapshot(el) {
    record({ kind: 'html', el: el, html: el.innerHTML });
    typing = { el: null, at: 0 };
  }
  function placeOf(el) {
    return { parent: el.parentNode, prev: el.previousSibling, next: el.nextSibling };
  }
  function putBack(el, at) {
    if (at.prev && at.prev.parentNode === at.parent) at.parent.insertBefore(el, at.prev.nextSibling);
    else if (at.next && at.next.parentNode === at.parent) at.parent.insertBefore(el, at.next);
    else at.parent.insertBefore(el, at.parent.firstChild);
  }
  function runStep(step) {
    var el = step.el;
    switch (step.kind) {
      case 'html':
        if (!main.contains(el)) return null;
        var back = { kind: 'html', el: el, html: el.innerHTML };
        el.innerHTML = step.html;
        markDirty(el);
        return back;
      case 'undelete':
        if (!main.contains(el)) return null;
        unmarkDeleted(el);
        return { kind: 'delete', el: el };
      case 'delete':
        if (!main.contains(el)) return null;
        setDeleted(el);
        return { kind: 'undelete', el: el };
      case 'remove':
        if (!main.contains(el)) return null;
        if (el === active || el.contains(active)) { active = null; el.removeAttribute('contenteditable'); el.classList.remove('ed-active'); }
        var at = placeOf(el);
        el.parentNode.removeChild(el);
        return { kind: 'reinsert', el: el, parent: at.parent, prev: at.prev, next: at.next };
      case 'reinsert':
        if (!main.contains(step.parent)) return null;
        putBack(el, step);
        return { kind: 'remove', el: el };
      case 'group':
        var inv = step.items.slice().reverse().map(runStep).filter(Boolean);
        return inv.length ? { kind: 'group', items: inv } : null;
    }
    return null;
  }
  function blockOfStep(step) {
    if (!step) return null;
    if (step.kind === 'group') {
      for (var i = 0; i < step.items.length; i++) {
        var b = blockOfStep(step.items[i]);
        if (b) return b;
      }
      return null;
    }
    return step.el && main.contains(step.el) ? step.el : null;
  }
  /* ⌘Z / ⌘⇧Z and the ↶ ↷ buttons. A step whose block is gone (an empty new block dropped on save) is skipped. */
  function stepHistory(redo) {
    var from = redo ? hist.redo : hist.undo;
    var to = redo ? hist.undo : hist.redo;
    window.clearTimeout(snapTimer);
    if (active) markDirty(active);
    typing = { el: null, at: 0 };
    while (from.length) {
      var step = from.pop();
      var back = runStep(step);
      if (!back) continue;
      to.push(back);
      var el = blockOfStep(back);
      if (el && el === active) {
        var r = document.createRange();
        r.selectNodeContents(el);
        r.collapse(false);
        var sel = getSelection();
        sel.removeAllRanges();
        sel.addRange(r);
      } else if (el && el.getBoundingClientRect) {
        var box = el.getBoundingClientRect();
        var barBottom = topbar.getBoundingClientRect().bottom;
        if (box.bottom < barBottom || box.top > window.innerHeight) el.scrollIntoView({ block: 'center' });
      }
      moveHandle(null);
      refreshCount();
      scheduleMarks();
      say(redo ? '重做了一步' : '復原了一步');
      refreshHist();
      return;
    }
    say(redo ? '沒有可以重做的' : '沒有可以復原的');
    refreshHist();
  }

  /* ---------- formatting ---------- */
  function selectionInActive() {
    var sel = getSelection();
    if (!active || !sel.rangeCount || sel.isCollapsed) return null;
    var r = sel.getRangeAt(0);
    return active.contains(r.commonAncestorContainer) ? r : null;
  }
  function matches(el, tag, style) {
    return el.tagName === tag.toUpperCase() && (el.getAttribute('style') || '') === (style || '');
  }
  function format(tag, style) {
    var r = selectionInActive();
    if (!r) { say('先選取要改的文字', 'warn'); return; }
    var el = active;
    snapshot(el);
    /* inside the same format already: take it off */
    var up = r.commonAncestorContainer.nodeType === 1 ? r.commonAncestorContainer : r.commonAncestorContainer.parentElement;
    while (up && up !== el) {
      if (matches(up, tag, style)) {
        unwrap(up);
        el.normalize();
        markDirty(el);
        return;
      }
      up = up.parentElement;
    }
    var frag = r.extractContents();
    var inner = frag.querySelectorAll(tag + (tag === 'span' ? '[style]' : ''));
    Array.prototype.slice.call(inner).forEach(unwrap);
    var wrap = document.createElement(tag);
    if (style) wrap.setAttribute('style', style);
    wrap.appendChild(frag);
    r.insertNode(wrap);
    var sel = getSelection();
    var after = document.createRange();
    after.selectNodeContents(wrap);
    sel.removeAllRanges();
    sel.addRange(after);
    markDirty(el);
    say('');
  }
  function clearFormat() {
    var r = selectionInActive();
    if (!r) { say('先選取要清除格式的文字', 'warn'); return; }
    var el = active;
    snapshot(el);
    var plain = 'b,strong,em,i,u,mark,span[style]';
    /* the selection may sit inside a format: split it out first */
    var up = r.commonAncestorContainer.nodeType === 1 ? r.commonAncestorContainer : r.commonAncestorContainer.parentElement;
    while (up && up !== el) {
      var next = up.parentElement;
      if (up.matches(plain)) unwrap(up);
      up = next;
    }
    var sel = getSelection();
    r = sel.getRangeAt(0);
    var frag = r.extractContents();
    Array.prototype.slice.call(frag.querySelectorAll(plain)).forEach(unwrap);
    r.insertNode(frag);
    el.normalize();
    markDirty(el);
    say('');
  }
  /* 黑: take the colour off and leave the weight alone. A colour span is unwrapped; a red
     <strong> becomes a black bold <b> (the site's two bolds, styles.css). Only the selected
     part changes: a format around the selection is split at the selection's edges first. */
  var COLORED = 'strong,span[style*="color"]';
  function toInk(n) {
    if (n.tagName === 'STRONG') {
      var b = document.createElement('b');
      while (n.firstChild) b.appendChild(n.firstChild);
      n.parentNode.replaceChild(b, n);
    } else {
      unwrap(n);
    }
  }
  function splitAround(up, r) {
    var pre = document.createRange();
    pre.setStart(up, 0);
    pre.setEnd(r.startContainer, r.startOffset);
    var post = document.createRange();
    post.setStart(r.endContainer, r.endOffset);
    post.setEnd(up, up.childNodes.length);
    var a = pre.extractContents();
    var z = post.extractContents();
    if (a.textContent) { var c = up.cloneNode(false); c.appendChild(a); up.parentNode.insertBefore(c, up); }
    if (z.textContent) { var d = up.cloneNode(false); d.appendChild(z); up.parentNode.insertBefore(d, up.nextSibling); }
  }
  function inkText() {
    var r = selectionInActive();
    if (!r) { say('先選取要改成黑色的文字', 'warn'); return; }
    var el = active;
    snapshot(el);
    var ups = [];
    var up = r.commonAncestorContainer.nodeType === 1 ? r.commonAncestorContainer : r.commonAncestorContainer.parentElement;
    while (up && up !== el) {
      if (up.matches(COLORED)) ups.push(up);
      up = up.parentElement;
    }
    /* outermost first, so each split works on whole nodes */
    ups.reverse().forEach(function (u) {
      var cur = getSelection().getRangeAt(0);
      splitAround(u, cur);
      var keep = document.createRange();
      keep.selectNodeContents(u);
      var sel = getSelection();
      sel.removeAllRanges();
      sel.addRange(keep);
      toInk(u);
    });
    var rr = getSelection().getRangeAt(0);
    var frag = rr.extractContents();
    Array.prototype.slice.call(frag.querySelectorAll(COLORED)).reverse().forEach(toInk);
    var first = frag.firstChild;
    var last = frag.lastChild;
    rr.insertNode(frag);
    el.normalize();
    if (first && last && first.parentNode && last.parentNode) {
      var again = document.createRange();
      again.setStartBefore(first);
      again.setEndAfter(last);
      var sel2 = getSelection();
      sel2.removeAllRanges();
      sel2.addRange(again);
    }
    markDirty(el);
    say('');
  }
  function setLink() {
    var r = selectionInActive();
    if (!r) { say('先選取要加連結的文字', 'warn'); return; }
    var saved = r.cloneRange();
    var url = window.prompt('連結網址（留空就移除連結）', 'https://');
    var sel = getSelection();
    sel.removeAllRanges();
    sel.addRange(saved);
    var el = active;
    var up = saved.commonAncestorContainer.nodeType === 1 ? saved.commonAncestorContainer : saved.commonAncestorContainer.parentElement;
    var link = up.closest ? up.closest('a') : null;
    if (url === null) return;
    snapshot(el);
    if (link && el.contains(link)) unwrap(link);
    if (/^(https?:\/\/.+|#.+|l\d\d[\w-]*\.html.*)$/.test(url.trim())) {
      var frag = saved.extractContents();
      var a = document.createElement('a');
      a.href = url.trim();
      if (/^http/.test(url.trim())) { a.target = '_blank'; a.rel = 'noopener'; }
      a.appendChild(frag);
      saved.insertNode(a);
    }
    markDirty(el);
  }

  function splitBlock(el) {
    var sel = getSelection();
    if (!sel.rangeCount) return;
    var tail = sel.getRangeAt(0).cloneRange();
    tail.deleteContents();
    tail.setEndAfter(el.lastChild || el);
    var headBefore = el.innerHTML;
    var frag = tail.extractContents();
    var fresh = el.cloneNode(false);
    fresh.removeAttribute('id');
    fresh.removeAttribute('contenteditable');
    fresh.removeAttribute('spellcheck');
    fresh.classList.remove('ed-active', 'ed-dirty');
    if (!fresh.getAttribute('class')) fresh.removeAttribute('class');
    fresh.setAttribute('data-ed-new', '');
    fresh.appendChild(frag);
    if (!fresh.textContent) fresh.appendChild(document.createElement('br'));
    el.parentNode.insertBefore(fresh, el.nextSibling);
    record({ kind: 'group', items: [{ kind: 'html', el: el, html: headBefore }, { kind: 'remove', el: fresh }] });
    typing = { el: null, at: 0 };
    var from = originOf(el) || el;
    origins.set(fresh, from);
    el.classList.add('ed-dirty');
    fresh.classList.add('ed-dirty');
    activate(fresh);
    fresh.focus();
    var r = document.createRange();
    r.selectNodeContents(fresh);
    r.collapse(true);
    sel.removeAllRanges();
    sel.addRange(r);
    refreshCount();
  }

  /* ---------- save ---------- */
  function outerClean(el) {
    var box = el.cloneNode(false);
    box.removeAttribute('data-ed-new');
    box.removeAttribute('contenteditable');
    box.removeAttribute('spellcheck');
    box.classList.remove('ed-active', 'ed-dirty');
    if (!box.getAttribute('class')) box.removeAttribute('class');
    box.innerHTML = cleanHtml(el);
    return box.outerHTML;
  }
  function plainLen(el) { return el.textContent.replace(/\s/g, '').length; }
  function hasContent(el) { return plainLen(el) > 0 || !!el.querySelector('img'); }

  function buildPatches(src, roots) {
    var index = sourceIndex(src);
    var boxes = null;
    var patches = [];
    var failed = [];
    var kids = main.querySelectorAll('[data-ed-new]');
    function boxSpan(el) {
      if (!boxes) boxes = boxIndex(src);
      var r = boxRecs.get(el);
      var list = r && boxes[r.key];
      return list && list[r.nth];
    }
    roots.forEach(function (el) {
      var rec = recs.get(el);
      var deleted = el.classList.contains('ed-deleted');
      var editable = !deleted && rec && isBlock(el);
      var span = editable ? (index[rec.key] && index[rec.key][rec.nth]) : boxSpan(el);
      if (!span) { failed.push(el); return; }
      var followers = [];
      for (var i = 0; i < kids.length; i++) {
        if (originOf(kids[i]) === el && hasContent(kids[i])) followers.push(kids[i]);
      }
      var lineStart = src.lastIndexOf('\n', span.start) + 1;
      var lead = src.slice(lineStart, span.start);
      var indent = /^\s*$/.test(lead) ? lead : '';
      var extra = followers.map(function (k) { return '\n' + indent + outerClean(k); }).join('');
      if (deleted || (editable && !plainLen(el))) {
        if (extra) {
          patches.push({ start: span.start, end: span.end, text: extra.replace(/^\n\s*/, ''), cut: true });
        } else {
          /* the block goes away, with its line */
          var from = indent !== lead ? span.start : lineStart;
          var to = span.end;
          if (from === lineStart && src.charAt(to) === '\n') to += 1;
          patches.push({ start: from, end: to, text: '', cut: true });
        }
        return;
      }
      if (editable) patches.push({ start: span.openEnd, end: span.closeStart, text: cleanHtml(el) });
      if (extra) patches.push({ start: span.end, end: span.end, text: extra });
    });
    /* something edited inside a block that is also cut: the cut wins */
    var cuts = patches.filter(function (p) { return p.cut; });
    patches = patches.filter(function (p) {
      return p.cut || !cuts.some(function (c) { return p.start >= c.start && p.end <= c.end; });
    });
    return { patches: patches, failed: failed };
  }
  function applyPatches(src, patches) {
    patches.slice().sort(function (a, b) { return b.start - a.start || b.end - a.end; }).forEach(function (p) {
      src = src.slice(0, p.start) + p.text + src.slice(p.end);
    });
    return src;
  }

  /* 側欄跟著改 (2026-11-17 James：「右邊編輯文字後，左邊目錄不會跟著改」). The left contents
     are static HTML built from the chapters' h3 and the <p id><b>小標</b> lead-ins. A save that
     changes one of those now rebuilds this page's own sidenav block in the same commit.
     Port of tools/assemble_v7.py v7_secs(); tools/test_editor.py checks both give the same block
     on every page. Returns null where the Python would stop (non-v7 page, a title inside the
     chapter number), and the save then leaves the sidenav as it is. */
  function clean(html) { return html.replace(/<[^>]+>/g, '').trim(); }
  function subLabel(html) { return clean(html).replace(/[。：: ]+$/, ''); }
  function v7Secs(src) {
    var a = src.indexOf('id="s-ideas"');
    var b = src.indexOf('id="wrap"');
    if (a < 0 || b < a || src.indexOf('id="s-arch"') >= 0) return null;
    var parts = src.slice(a, b).split(/(?=<div class="idea" id="i\d+">)/).slice(1);
    var subs = [], refs = [], bad = false;
    parts.forEach(function (part) {
      var iid = /^<div class="idea" id="(i\d+)">/.exec(part)[1];
      var m = /<h3>(?:<span class="idea-no">([\s\S]*?)<\/span>)?([\s\S]*?)<\/h3>/.exec(part);
      if (!m) { bad = true; return; }
      var no = m[1], short = clean(m[2]).split('：')[0].trim();
      if (no !== undefined && !/^[\d.]+$/.test(no.trim())) { bad = true; return; }
      if (!no) { refs.push([iid, short]); return; }
      var top = part.replace(/<details\b[\s\S]*?<\/details>/g, '');
      var re = /<p id="([^"]+)"[^>]*>(?:<span class="anchor" id="[^"]+"><\/span>)*<b>([\s\S]*?)<\/b>/g;
      var items = '', s2;
      while ((s2 = re.exec(top))) items += '<li><a class="sn-sub2" href="#' + s2[1] + '">' + subLabel(s2[2]) + '</a></li>';
      subs.push('<li><a class="sn-sub" href="#' + iid + '"><span class="sn-n">' + no + '</span><span class="sn-t">' + short +
        '</span></a>' + (items ? '<ol class="sn-sub2s">' + items + '</ol>' : '') + '</li>');
    });
    if (bad) return null;
    function link(href, label, n) {
      var num = n !== undefined ? '<span class="sn-n">' + n + '</span>' : '';
      return '<a class="sn-sec" href="#' + href + '" data-spy data-short="' + label + '">' + num + '<span class="sn-t">' + label + '</span></a>';
    }
    refs.push(['wrap', '原文出處']);
    /* 2026-12-25: 結論在 section.recap，側欄在查閱那一行最前面連到它 */
    if (src.slice(a, b).indexOf('id="recap-h"') >= 0) refs.unshift(['recap-h', '回到開頭']);
    return '<li>' + link('tldr-h', '導讀', 0) + '</li>' +
      '<li class="sn-ideas">' + link('s-ideas', '核心觀念') + '<ol class="sn-subs">' + subs.join('') + '</ol></li>' +
      '<li class="sn-refs"><ol class="sn-refrow">' +
      refs.map(function (r) { return '<li>' + link(r[0], r[1]) + '</li>'; }).join('') + '</ol></li>';
  }
  function syncSidenav(src) {
    var m = /<li class="sn-lec is-here">[^\n]*?<ol class="sn-secs">/.exec(src);
    if (!m) return src;
    var end = src.indexOf('\n', m.index);
    if (end < 0) return src;
    var secs = v7Secs(src);
    if (secs === null) return src;
    return src.slice(0, m.index) + m[0] + secs + '</ol></li>' + src.slice(end);
  }
  /* the open page: change the labels in place (app.js has wired the links for scroll spy and
     quiz ticks, so they are not replaced); a link added or removed shows after a reload */
  function refreshSidenav(src) {
    var nav = document.getElementById('sidenav');
    if (!nav) return;
    var re = /<a class="sn-sub2?" href="#([^"]+)">(?:<span class="sn-n">[^<]*<\/span><span class="sn-t">)?([^<]*)/g, m;
    while ((m = re.exec(src))) {
      var a = nav.querySelector('.sn-lec.is-here a[href="#' + m[1] + '"]');
      if (!a) continue;
      var t = a.classList.contains('sn-sub') ? a.querySelector('.sn-t') : (a.querySelector('.sn-qt') || a);
      var label = h('span', null);
      label.innerHTML = m[2];
      if (t && t.textContent !== label.textContent) t.textContent = label.textContent;
    }
    if (window.cs2680Heads) window.cs2680Heads.nav();
  }

  /* a short summary of this save; the starting text of the commit message */
  function summarize(roots) {
    var edited = 0, cut = 0, added = 0, pics = 0;
    var kids = main.querySelectorAll('[data-ed-new]');
    roots.forEach(function (el) {
      if (el.classList.contains('ed-deleted')) cut++;
      else if (recs.get(el) && isBlock(el) && cleanHtml(el) !== recs.get(el).html) edited++;
    });
    for (var i = 0; i < kids.length; i++) {
      if (kids[i].parentElement.closest('[data-ed-new]')) continue;
      if (kids[i].querySelector('img')) pics++;
      else if (plainLen(kids[i])) added++;
    }
    var bits = [];
    if (edited) bits.push('改 ' + edited + ' 段');
    if (added) bits.push('加 ' + added + ' 段');
    if (pics) bits.push('貼 ' + pics + ' 張圖');
    if (cut) bits.push('刪 ' + cut + ' 處');
    var label = /^l\d/.test(pageTag) ? pageTag.replace(/^l0?(\d+)/, 'L$1') : pageTag;
    return label + ' ' + (bits.join('、') || '修改');
  }
  function dropEmptyNew() {
    Array.prototype.slice.call(main.querySelectorAll('[data-ed-new]')).forEach(function (el) {
      if (!el.parentElement.closest('[data-ed-new]') && !hasContent(el)) el.parentNode.removeChild(el);
    });
    refreshCount();
  }

  var commitRow = null;
  function askMessage() {
    if (saving) return;
    deactivate();
    dropEmptyNew();
    var roots = changedRoots();
    if (!roots.length) { say('沒有要存的修改'); return; }
    if (!store(TOKEN_KEY)) { showSettings('存檔要先設定 GitHub token。'); return; }
    if (commitRow) { commitRow.querySelector('input').focus(); return; }
    commitRow = h('div', 'ed-commit gutter');
    commitRow.appendChild(h('span', 'ed-commit-pre', '網頁編輯：'));
    var input = h('input', 'ed-commit-input');
    input.type = 'text';
    input.value = summarize(roots);
    input.setAttribute('aria-label', 'Commit message');
    commitRow.appendChild(input);
    var send = h('button', 'ed-save', '送出 commit');
    send.type = 'button';
    commitRow.appendChild(send);
    var cancel = h('button', 'ed-exit', '取消');
    cancel.type = 'button';
    commitRow.appendChild(cancel);
    bar.appendChild(commitRow);
    window.dispatchEvent(new Event('resize'));
    function shut() {
      if (commitRow && commitRow.parentNode) commitRow.parentNode.removeChild(commitRow);
      commitRow = null;
      window.dispatchEvent(new Event('resize'));
    }
    function go() {
      var text = input.value.trim() || summarize(roots);
      shut();
      save(false, '網頁編輯：' + text);
    }
    send.addEventListener('click', go);
    cancel.addEventListener('click', function () { exitAfterSave = false; shut(); });
    input.addEventListener('keydown', function (e) {
      if (e.isComposing || e.keyCode === 229) return;
      if (e.key === 'Enter') { e.preventDefault(); go(); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); exitAfterSave = false; shut(); }
    });
    input.focus();
    input.select();
  }

  /* pasted images go in as their own commit first, so the page never points at a missing file */
  function uploadImages(message) {
    var pending = Array.prototype.slice.call(main.querySelectorAll('[data-ed-new] img[data-ed-file]')).filter(function (img) {
      return !img.hasAttribute('data-ed-sent') && !img.closest('.ed-deleted');
    });
    return pending.reduce(function (chain, img) {
      return chain.then(function () {
        return gh('/contents/docs/' + img.getAttribute('data-ed-file'), {
          method: 'PUT',
          body: { message: message + '（圖檔）', content: img.src.split(',')[1], branch: BRANCH }
        }).then(function () { img.setAttribute('data-ed-sent', ''); });
      });
    }, Promise.resolve());
  }

  var saving = false;
  function save(retry, message) {
    if (saving && !retry) return;
    deactivate();
    var roots = changedRoots();
    if (!roots.length) { say('沒有要存的修改'); return; }
    saving = true;
    deployRun++;
    saveBtn.disabled = true;
    say('儲存中…');
    var failed = [];
    var snippet = '';
    var savedSrc = '';
    uploadImages(message).then(function () {
      return gh('/contents/' + filePath + '?ref=' + BRANCH);
    }).then(function (file) {
      var src = fromBase64(file.content);
      var built = buildPatches(src, roots);
      failed = built.failed;
      if (!built.patches.length) throw new Error('nothing');
      var written = built.patches.filter(function (p) { return p.text; })[0];
      snippet = written ? written.text : '';
      var next = syncSidenav(applyPatches(src, built.patches));
      if (next === src) throw new Error('same');
      savedSrc = next;
      return gh('/contents/' + filePath, {
        method: 'PUT',
        body: { message: message, content: toBase64(next), sha: file.sha, branch: BRANCH }
      });
    }).then(function (res) {
      saving = false;
      /* what was saved is now the baseline; keep failed blocks marked so they are not lost */
      var kept = failed.map(function (el) {
        return { el: el, rec: recs.get(el), box: boxRecs.get(el) };
      });
      Array.prototype.slice.call(main.querySelectorAll('.ed-deleted')).forEach(function (el) {
        if (failed.indexOf(el) < 0 && el.parentNode) el.parentNode.removeChild(el);
      });
      Array.prototype.slice.call(main.querySelectorAll('.ed-dirty')).forEach(function (el) {
        el.classList.remove('ed-dirty');
        if (!el.getAttribute('class')) el.removeAttribute('class');
      });
      Array.prototype.slice.call(main.querySelectorAll('[data-ed-new]')).forEach(function (el) { el.removeAttribute('data-ed-new'); });
      Array.prototype.slice.call(main.querySelectorAll('p,li,h1,h2,h3,h4,h5,td,th,figcaption,blockquote,dt,dd')).forEach(function (el) {
        if (!el.textContent.trim() && !el.querySelector('img,svg,input') && failed.indexOf(el) < 0) el.parentNode.removeChild(el);
      });
      origins = new WeakMap();
      indexBlocks();
      clearHist();
      kept.forEach(function (k) {
        if (k.rec) recs.set(k.el, k.rec);
        if (k.box) boxRecs.set(k.el, k.box);
        k.el.classList.add('ed-dirty', 'ed-conflict');
      });
      moveHandle(null);
      refreshCount();
      refreshSidenav(savedSrc);
      var sha = res && res.commit && res.commit.sha ? res.commit.sha.slice(0, 7) : '';
      var leave = exitAfterSave && !failed.length;
      exitAfterSave = false;
      if (leave) setEditing(false);
      if (failed.length) {
        say('存了，但有 ' + failed.length + ' 處在 GitHub 上已被改過，沒有存（紅框）。請重新整理後再改那幾處。', 'warn');
      } else if (snippet) {
        say('已存（' + sha + '），等站台更新…', 'ok');
        waitForDeploy(snippet, sha);
      } else {
        say('已存（' + sha + '），站台約 1–2 分鐘後更新', 'ok');
      }
    }).catch(function (err) {
      saving = false;
      exitAfterSave = false;
      refreshCount();
      if (err.message === 'nothing') {
        say('這幾處在 GitHub 上已被改過，存不進去。請重新整理頁面。', 'warn');
        roots.forEach(function (el) { el.classList.add('ed-conflict'); });
      } else if (err.message === 'same') {
        Array.prototype.slice.call(main.querySelectorAll('.ed-dirty')).forEach(function (el) { el.classList.remove('ed-dirty'); });
        refreshCount();
        say('內容和 GitHub 上一樣，沒有送 commit。');
      } else if (err.status === 409 && !retry) {
        save(true, message); /* someone pushed between the read and the write */
      } else if (err.status === 401 || err.status === 403 || err.status === 404) {
        say('');
        showSettings('GitHub 拒絕了（' + err.message + '）。token 可能過期，或權限不含 Contents: write。');
      } else {
        say('存檔失敗：' + err.message, 'warn');
      }
    });
  }
  /* GitHub Pages takes a minute or two; tell the reader when a reload is safe */
  var deployRun = 0;
  function waitForDeploy(snippet, sha) {
    var tries = 0;
    var run = ++deployRun;
    function check() {
      if (run !== deployRun) return; /* a newer save owns the status line */
      tries++;
      fetch(location.pathname + '?v=' + Date.now(), { cache: 'no-store' })
        .then(function (r) { return r.text(); })
        .then(function (t) {
          if (snippet && t.indexOf(snippet) >= 0) say('已存（' + sha + '），站台已更新', 'ok');
          else if (tries < 20) setTimeout(check, 15000);
          else say('已存（' + sha + '），站台還沒更新，晚點再重新整理', 'warn');
        })
        .catch(function () { if (tries < 20) setTimeout(check, 15000); });
    }
    setTimeout(check, 15000);
  }

  /* ---------- toolbar ---------- */
  var COLORS = [
    { name: '紅', v: 'var(--key)' },
    { name: '橙', v: 'var(--caution)' },
    { name: '綠', v: 'var(--example)' },
    { name: '藍', v: 'var(--signal)' },
    { name: '紫', v: 'var(--icode-ink)' }
  ];
  function tool(label, title, fn, cls) {
    var b = h('button', 'ed-tool' + (cls ? ' ' + cls : ''));
    b.type = 'button';
    b.innerHTML = label;
    b.title = title;
    b.setAttribute('aria-label', title);
    /* keep the text selection when a tool is pressed */
    b.addEventListener('mousedown', function (e) { e.preventDefault(); });
    b.addEventListener('click', fn);
    return b;
  }
  function buildBar() {
    bar = h('div', 'ed-bar ed-ui');
    var inner = h('div', 'ed-bar-inner gutter');
    undoBtn = tool('↶', '復原上一步（⌘Z）', function () { stepHistory(false); }, 'ed-hist');
    redoBtn = tool('↷', '重做（⌘⇧Z）', function () { stepHistory(true); }, 'ed-hist');
    inner.appendChild(undoBtn);
    inner.appendChild(redoBtn);
    inner.appendChild(h('span', 'ed-sep'));
    inner.appendChild(tool('<b>B</b>', '粗體（黑色小標，⌘B）', function () { format('b'); }));
    inner.appendChild(tool('<strong>重</strong>', '紅字重點（⌘⇧B）', function () { format('strong'); }));
    inner.appendChild(tool('<em>I</em>', '斜體（⌘I）', function () { format('em'); }));
    inner.appendChild(tool('<u>U</u>', '底線（⌘U）', function () { format('u'); }));
    inner.appendChild(tool('<code>&lt;/&gt;</code>', '行內 code（⌘E）', function () { format('code'); }));
    inner.appendChild(tool('<mark>亮</mark>', '螢光標記（⌘⇧H）', function () { format('mark'); }));
    inner.appendChild(h('span', 'ed-sep'));
    inner.appendChild(tool('<i class="is-ink"></i>', '文字顏色：黑（只拿掉顏色；紅字重點變成黑色粗體；深色模式顯示成白色；⌘⇧K）', inkText, 'ed-swatch'));
    COLORS.forEach(function (c) {
      var b = tool('<i style="background:' + c.v + '"></i>', '文字顏色：' + c.name, function () { format('span', 'color: ' + c.v); }, 'ed-swatch');
      inner.appendChild(b);
    });
    inner.appendChild(h('span', 'ed-sep'));
    inner.appendChild(tool('連結', '加或移除連結（⌘K）', setLink));
    inner.appendChild(tool('貼圖', '選一張圖，放在目前這一段後面（也可以直接 ⌘V 貼上）', function () { pickImage(); }));
    inner.appendChild(tool('清除', '清除選取文字的格式（⌘\\）', clearFormat));
    inner.appendChild(tool('留言', '對選取的文字留言（⌘⌥M）', function () { openAsk(); }));
    statusEl = h('span', 'ed-status');
    inner.appendChild(statusEl);
    saveBtn = h('button', 'ed-save', '儲存');
    saveBtn.type = 'button';
    saveBtn.title = '儲存（⌘S）';
    saveBtn.disabled = true;
    saveBtn.addEventListener('mousedown', function (e) { e.preventDefault(); });
    saveBtn.addEventListener('click', function () { askMessage(); });
    inner.appendChild(saveBtn);
    var done = h('button', 'ed-exit', '結束');
    done.type = 'button';
    done.title = '結束編輯（Esc）；有沒存的修改會問要存還是丟掉';
    done.addEventListener('click', function () { requestExit(); });
    inner.appendChild(done);
    bar.appendChild(inner);
    topbar.appendChild(bar);
    refreshHist();
  }

  /* ---------- leaving edit mode (2026-11-17 James：「結束要有能強制丟掉 draft」)
     With unsaved changes, 結束 asks in a row under the toolbar: 存了再結束, 丟掉修改 (puts the page
     back the way it was when edit mode opened or when it was last saved), or 繼續編輯. Leaving
     the changes on the page is no longer offered: the next time edit mode opened, they became the
     baseline and could not be found in the source. */
  var leaveRow = null;
  var exitAfterSave = false;
  function closeLeave() {
    if (leaveRow && leaveRow.parentNode) leaveRow.parentNode.removeChild(leaveRow);
    leaveRow = null;
    window.dispatchEvent(new Event('resize'));
  }
  function requestExit() {
    if (saving) { say('還在存檔，等一下再結束', 'warn'); return; }
    window.clearTimeout(snapTimer);
    deactivate();
    dropEmptyNew();
    var n = main.querySelectorAll('.ed-dirty').length;
    if (!n) { setEditing(false); return; }
    if (leaveRow) { leaveRow.querySelector('.ed-stay').focus(); return; }
    leaveRow = h('div', 'ed-commit ed-leave gutter');
    leaveRow.appendChild(h('span', 'ed-commit-pre', '還有 ' + n + ' 處沒存。'));
    var keep = h('button', 'ed-save', '存了再結束');
    keep.type = 'button';
    keep.addEventListener('click', function () { closeLeave(); exitAfterSave = true; askMessage(); if (!commitRow) exitAfterSave = false; });
    var toss = h('button', 'ed-exit ed-discard', '丟掉修改');
    toss.type = 'button';
    toss.title = '回到這次編輯開始（或上次存檔）時的樣子，然後結束編輯';
    toss.addEventListener('click', function () { closeLeave(); discardAll(); setEditing(false); say(''); });
    var stay = h('button', 'ed-exit ed-stay', '繼續編輯');
    stay.type = 'button';
    stay.addEventListener('click', closeLeave);
    leaveRow.appendChild(keep);
    leaveRow.appendChild(toss);
    leaveRow.appendChild(stay);
    leaveRow.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeLeave(); }
    });
    bar.appendChild(leaveRow);
    alignBar();
    window.dispatchEvent(new Event('resize'));
    stay.focus();
  }
  /* put back every block as it was indexed: new blocks out, 刪除 marks off, edited text back */
  function discardAll() {
    window.clearTimeout(snapTimer);
    deactivate();
    Array.prototype.slice.call(main.querySelectorAll('[data-ed-new]')).forEach(function (el) {
      if (el.parentNode && !el.parentElement.closest('[data-ed-new]')) el.parentNode.removeChild(el);
    });
    Array.prototype.slice.call(main.querySelectorAll('.ed-deleted, .ed-dirty, .ed-conflict, .ed-target')).forEach(function (el) {
      var rec = recs.get(el);
      if (rec && el.classList.contains('ed-dirty') && !el.classList.contains('ed-deleted') && el.innerHTML !== rec.html) el.innerHTML = rec.html;
      el.classList.remove('ed-deleted', 'ed-dirty', 'ed-conflict', 'ed-target');
      if (!el.getAttribute('class')) el.removeAttribute('class');
    });
    origins = new WeakMap();
    clearHist();
    moveHandle(null);
    refreshCount();
    scheduleMarks();
  }
  /* Keep the bar in sight when a touch keyboard is open. iOS and iPadOS pan the visual
     viewport inside the layout viewport, and a sticky bar sits at the layout viewport's top,
     which is then above the screen. Shift the top bar down by the pan while editing. */
  /* Put the tools right above the text: the toolbar rows take the article column's left edge
     and width, so the mouse moves a short way between a paragraph and B, 重 or 儲存.
     A narrow window has no side column, and the rows then fill the width as before. */
  var column = main.querySelector('.content') || main;
  function alignBar() {
    if (!bar || bar.hidden) return;
    var r = column.getBoundingClientRect();
    var wide = r.width > 0 && r.left > 40;
    bar.classList.toggle('is-aligned', wide);
    if (wide) {
      bar.style.setProperty('--ed-l', Math.round(r.left) + 'px');
      bar.style.setProperty('--ed-w', Math.round(r.width) + 'px');
    }
  }
  window.addEventListener('resize', alignBar);
  window.addEventListener('load', alignBar);
  if (window.ResizeObserver) new ResizeObserver(alignBar).observe(column);
  var vv = window.visualViewport;
  function pinBar() {
    if (!topbar) return;
    var off = vv && editing ? Math.max(0, Math.round(vv.offsetTop)) : 0;
    topbar.style.transform = off ? 'translateY(' + off + 'px)' : '';
  }
  if (vv) {
    vv.addEventListener('resize', pinBar);
    vv.addEventListener('scroll', pinBar);
  }
  function setEditing(on) {
    if (!on && main.querySelector('.ed-dirty')) { requestExit(); return; }
    if (!on) { closeLeave(); exitAfterSave = false; }
    editing = on;
    /* keep the text in view where it is: Chrome's scroll anchoring does this by itself, Safari may not */
    var refEl = null;
    var ps = main.querySelectorAll('p');
    for (var pi = 0; pi < ps.length && !refEl; pi++) {
      /* a closed 小測 or details still reports a position for text nobody can see */
      if (ps[pi].getBoundingClientRect().top > 120 && !ps[pi].closest('.ks-quiz,.ch-map,.ch-exam,details:not([open])')) refEl = ps[pi];
    }
    var refTop = refEl ? refEl.getBoundingClientRect().top : 0;
    root.classList.toggle('ed-on', on);
    if (on) {
      if (!bar) buildBar();
      bar.hidden = false;
      alignBar();
      indexBlocks();
      clearHist();
      refreshCount();
    } else {
      deactivate();
      moveHandle(null);
      if (bar) bar.hidden = true;
      if (window.cs2680Heads) window.cs2680Heads.apply();
    }
    editBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    pinBar();
    fab.classList.remove('is-shown');
    window.dispatchEvent(new Event('resize')); /* app.js re-measures the top bar */
    if (refEl) {
      window.requestAnimationFrame(function () {
        var drift = refEl.getBoundingClientRect().top - refTop;
        if (Math.abs(drift) > 1) window.scrollBy({ top: drift, behavior: 'instant' });
      });
    }
  }

  /* ---------- block handle: delete, add a paragraph, add an image ---------- */
  var NO_HANDLE = 'nav,.qtabs,.pager,.readmark,.map-row,.ed-ui,.swipe-hint';
  function boxLabel(n) {
    switch (n.tagName) {
      case 'P': return '這段';
      case 'LI': case 'DT': case 'DD': return '這項';
      case 'H2': case 'H3': case 'H4': case 'H5': return '這個標題';
      case 'TR': return '這一列';
      case 'FIGURE': return n.querySelector('pre') ? '這段 code' : '這張圖';
      case 'TABLE': return n.parentElement.classList.contains('table-wrap') ? '' : '整張表';
      case 'DIV': return n.classList.contains('table-wrap') ? '整張表' : '';
      case 'UL': case 'OL': return n.matches('.qlist,.rg') ? '' : '整個清單';
      case 'DETAILS': return '整個收合區塊';
      case 'PRE': return n.closest('figure') ? '' : '這段 code';
      case 'BLOCKQUOTE': return '這段引用';
      default: return '';
    }
  }
  function targetsFor(node) {
    var el = node && node.nodeType === 1 ? node : node && node.parentElement;
    if (!el || !main.contains(el) || el.closest(NO_HANDLE)) return [];
    var out = [];
    for (var n = el; n && n !== main && out.length < 2; n = n.parentElement) {
      if (boxLabel(n)) out.push(n);
    }
    return out;
  }
  function liftToFlow(el) {
    var up = el.closest('figure,.table-wrap,table,ul,ol,details') || el;
    return up;
  }
  var handle = h('div', 'ed-handle ed-ui');
  handle.hidden = true;
  document.body.appendChild(handle);
  var handleFor = null;
  var handleTimer = 0;
  function placeHandle() {
    if (!handleFor) return;
    var r = handleFor.getBoundingClientRect();
    var barBottom = topbar.getBoundingClientRect().bottom;
    var top = Math.max(barBottom + 4, r.top - handle.offsetHeight + 1);
    handle.style.top = top + 'px';
    handle.style.left = Math.max(8, Math.min(r.right - handle.offsetWidth, window.innerWidth - handle.offsetWidth - 8)) + 'px';
    handle.hidden = r.bottom < barBottom || r.top > window.innerHeight;
  }
  function handleButton(label, title, fn, target, cls) {
    var b = h('button', 'ed-hbtn' + (cls ? ' ' + cls : ''), label);
    b.type = 'button';
    b.title = title;
    b.addEventListener('mousedown', function (e) { e.preventDefault(); });
    b.addEventListener('click', fn);
    if (target) {
      b.addEventListener('mouseenter', function () { target.classList.add('ed-target'); });
      b.addEventListener('mouseleave', function () { target.classList.remove('ed-target'); });
    }
    return b;
  }
  function clearTargets() {
    Array.prototype.slice.call(main.querySelectorAll('.ed-target')).forEach(function (el) { el.classList.remove('ed-target'); });
  }
  function moveHandle(node) {
    var list = editing ? targetsFor(node) : [];
    clearTargets();
    handle.textContent = '';
    handleFor = list[0] || null;
    if (!handleFor) { handle.hidden = true; return; }
    var dead = handleFor.closest('.ed-deleted');
    if (dead) {
      handleFor = dead;
      handle.appendChild(handleButton('取消刪除', '這一塊不刪了（⌘Z 也可以）', function () { undelete(dead); }));
    } else {
      list.forEach(function (t) {
        handle.appendChild(handleButton('刪除' + boxLabel(t), '存檔時才真的刪；存檔前可以復原', function () { markDeleted(t); }, t, 'is-del'));
      });
      if (handleFor.tagName !== 'TR') {
        handle.appendChild(handleButton('＋段落', '在下面加一段文字', function () { addParagraph(handleFor); }));
        handle.appendChild(handleButton('＋圖', '在下面放一張圖', function () { pickImage(handleFor); }));
      }
    }
    handle.hidden = false;
    placeHandle();
  }
  function markDeleted(el) {
    if (el === active || el.contains(active)) deactivate();
    if (el.hasAttribute('data-ed-new')) {
      var at = placeOf(el);
      el.parentNode.removeChild(el);
      record({ kind: 'reinsert', el: el, parent: at.parent, prev: at.prev, next: at.next });
      moveHandle(null);
      refreshCount();
      return;
    }
    /* anchors inside it may be linked from the table of contents or the text */
    var ids = [];
    if (el.id) ids.push(el.id);
    Array.prototype.forEach.call(el.querySelectorAll('[id]'), function (n) { ids.push(n.id); });
    var refs = 0;
    ids.forEach(function (id) {
      var links = document.querySelectorAll('a[href="#' + (window.CSS && CSS.escape ? CSS.escape(id) : id) + '"]');
      Array.prototype.forEach.call(links, function (a) { if (!el.contains(a)) refs++; });
    });
    if (refs && !window.confirm('目錄或內文有 ' + refs + ' 個連結指到這裡，刪掉後那些連結會失效。還是要刪嗎？')) return;
    setDeleted(el);
    record({ kind: 'undelete', el: el });
    moveHandle(el);
  }
  function setDeleted(el) {
    if (el === active || el.contains(active)) deactivate();
    el.classList.add('ed-deleted', 'ed-dirty');
    refreshCount();
  }
  function undelete(el) {
    unmarkDeleted(el);
    record({ kind: 'delete', el: el });
    moveHandle(el);
  }
  function unmarkDeleted(el) {
    el.classList.remove('ed-deleted', 'ed-dirty');
    if (!el.getAttribute('class')) el.removeAttribute('class');
    markDirty(el);
    /* markDirty adds ed-dirty to a box with no text record; a box has nothing else to save */
    if (!recs.get(el) || !isBlock(el)) el.classList.remove('ed-dirty');
    if (!el.getAttribute('class')) el.removeAttribute('class');
    refreshCount();
  }
  function newAfter(target, fresh) {
    var next = target.nextElementSibling;
    /* the swipe hint belongs to the box before it */
    var at = next && next.classList.contains('swipe-hint') ? next : target;
    target.parentNode.insertBefore(fresh, at.nextSibling);
    fresh.setAttribute('data-ed-new', '');
    fresh.classList.add('ed-dirty');
    origins.set(fresh, originOf(target) || target);
    record({ kind: 'remove', el: fresh });
  }
  function addParagraph(target) {
    var fresh = document.createElement(target.tagName === 'LI' ? 'li' : 'p');
    fresh.appendChild(document.createElement('br'));
    newAfter(target, fresh);
    activate(fresh);
    fresh.focus();
    var r = document.createRange();
    r.selectNodeContents(fresh);
    r.collapse(true);
    var sel = getSelection();
    sel.removeAllRanges();
    sel.addRange(r);
    moveHandle(fresh);
    refreshCount();
  }

  /* images */
  var IMG_EXT = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/gif': 'gif', 'image/webp': 'webp' };
  var imgCount = 0;
  var filePick = h('input', 'ed-file ed-ui');
  filePick.type = 'file';
  filePick.accept = 'image/png,image/jpeg,image/gif,image/webp';
  filePick.hidden = true;
  document.body.appendChild(filePick);
  var pickFor = null;
  function imageTarget() {
    var base = handleFor || active;
    return base ? (base.tagName === 'LI' || base.tagName === 'TR' ? liftToFlow(base) : base) : null;
  }
  function pickImage(target) {
    pickFor = target ? (target.tagName === 'LI' ? liftToFlow(target) : target) : imageTarget();
    if (!pickFor) { say('先點要把圖放在哪一段的後面', 'warn'); return; }
    filePick.value = '';
    filePick.click();
  }
  filePick.addEventListener('change', function () {
    if (filePick.files[0] && pickFor) insertImage(filePick.files[0], pickFor);
  });
  function insertImage(file, target) {
    var ext = IMG_EXT[file.type];
    if (!ext) { say('只支援 PNG、JPEG、GIF、WebP', 'warn'); return; }
    if (file.size > 10 * 1024 * 1024) { say('圖超過 10 MB，請先縮小', 'warn'); return; }
    var reader = new FileReader();
    reader.onload = function () {
      var fig = document.createElement('figure');
      fig.className = 'pasted';
      var img = document.createElement('img');
      img.src = reader.result;
      img.alt = '';
      img.setAttribute('data-ed-file', 'img/' + pageTag + '-' + Date.now() + '-' + (++imgCount) + '.' + ext);
      fig.appendChild(img);
      fig.appendChild(document.createElement('figcaption'));
      newAfter(target, fig);
      moveHandle(fig);
      refreshCount();
      say('圖已放上，存檔時才會上傳。可以在下面點一下寫圖說。');
    };
    reader.readAsDataURL(file);
  }

  /* ---------- page events while editing ---------- */
  document.addEventListener('mousedown', function (e) {
    if (!editing || e.target.closest('.ed-ui')) return;
    var el = blockFrom(e.target);
    if (el) activate(el);
    else deactivate();
  }, true);
  document.addEventListener('mouseover', function (e) {
    if (!editing) return;
    if (e.target.closest && e.target.closest('.ed-handle')) { window.clearTimeout(handleTimer); return; }
    if (e.target.closest && e.target.closest('.ed-ui')) return;
    window.clearTimeout(handleTimer);
    var node = e.target;
    /* a short delay, so the mouse can travel to the handle across the block above */
    handleTimer = window.setTimeout(function () { moveHandle(node); }, 120);
  });
  document.addEventListener('pointerdown', function (e) {
    if (editing && e.pointerType !== 'mouse' && !e.target.closest('.ed-ui')) moveHandle(e.target);
  }, true);
  window.addEventListener('scroll', placeHandle, { passive: true });
  /* links and term notes stay put while editing */
  window.addEventListener('click', function (e) {
    if (!editing || !e.target.closest) return;
    if (e.target.closest('.ed-ui')) return;
    var link = e.target.closest('a');
    if (link && blockFrom(link)) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);
  document.addEventListener('input', function (e) {
    if (!editing || !active || !active.contains(e.target)) return;
    if (e.isComposing) return;
    var el = active;
    window.clearTimeout(snapTimer);
    snapTimer = window.setTimeout(function () { markDirty(el); }, 300);
    scheduleMarks();
  });
  document.addEventListener('beforeinput', function (e) {
    if (!editing || !active || !active.contains(e.target) || e.isComposing) return;
    /* group typing: a new undo step after a pause, or in another block */
    var now = Date.now();
    if (typing.el !== active || now - typing.at > 800) snapshot(active);
    typing = { el: active, at: now };
  });
  document.addEventListener('compositionend', function () {
    if (active) markDirty(active);
  });
  /* Shortcuts, as in Confluence and Google Docs. Letters go by e.code, so a Chinese input
     method or ⌥ (which turns M into µ) does not change them. The list is in WORKFLOW G. */
  function typingIn(t) {
    return t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
  }
  document.addEventListener('keydown', function (e) {
    if (e.defaultPrevented || e.isComposing || e.keyCode === 229) return;
    var mod = e.metaKey || e.ctrlKey;
    var code = e.code || '';
    /* E: edit this page (Confluence); outside a text field, no modifier */
    if (!editing && code === 'KeyE' && !mod && !e.altKey && !e.shiftKey && !typingIn(e.target)) {
      e.preventDefault(); setEditing(true); return;
    }
    /* ⌘⌥M: comment on the selected text (Google Docs), with or without edit mode */
    if (mod && e.altKey && code === 'KeyM') { e.preventDefault(); openAsk(); return; }
    if (e.key === 'Escape') {
      /* one step back per press: panel, then the block being edited, then edit mode */
      if (panel && !panel.hidden) { e.preventDefault(); closePanel(); return; }
      if (leaveRow) { e.preventDefault(); closeLeave(); return; }
      if (editing && !active && !typingIn(e.target)) { e.preventDefault(); setEditing(false); return; }
    }
  });
  document.addEventListener('keydown', function (e) {
    if (!editing || e.defaultPrevented) return;
    var mod = e.metaKey || e.ctrlKey;
    var k = (e.key || '').toLowerCase();
    var code = e.code || '';
    if (mod && k === 's') { e.preventDefault(); askMessage(); return; }
    if (e.isComposing || e.keyCode === 229) return;
    /* ⌘Z: the page's history, also with no block open; a commit message or reply box keeps its own */
    if (mod && !e.altKey && (code === 'KeyZ' || code === 'KeyY') && (!typingIn(e.target) || (active && active.contains(e.target)))) {
      e.preventDefault();
      stepHistory(code === 'KeyY' || e.shiftKey);
      return;
    }
    if (!active) return;
    if (mod && !e.altKey && code === 'KeyB') { e.preventDefault(); format(e.shiftKey ? 'strong' : 'b'); }
    else if (mod && !e.altKey && !e.shiftKey && code === 'KeyI') { e.preventDefault(); format('em'); }
    else if (mod && !e.altKey && !e.shiftKey && code === 'KeyU') { e.preventDefault(); format('u'); }
    else if (mod && !e.altKey && !e.shiftKey && code === 'KeyE') { e.preventDefault(); format('code'); }
    else if (mod && !e.altKey && e.shiftKey && code === 'KeyH') { e.preventDefault(); format('mark'); }
    else if (mod && !e.altKey && e.shiftKey && code === 'KeyK') { e.preventDefault(); inkText(); }
    else if (mod && !e.altKey && !e.shiftKey && code === 'KeyK') { e.preventDefault(); setLink(); }
    else if (mod && !e.altKey && code === 'Backslash') { e.preventDefault(); clearFormat(); }
    else if (k === 'escape') { e.preventDefault(); var was = active; deactivate(); was.blur(); }
    else if (k === 'enter') {
      e.preventDefault();
      if (e.shiftKey || !/^(P|LI)$/.test(active.tagName)) {
        document.execCommand('insertLineBreak');
      } else {
        splitBlock(active);
      }
    }
  });
  document.addEventListener('paste', function (e) {
    if (!editing || !e.clipboardData) return;
    if (e.target.closest && e.target.closest('.ed-ui')) return;
    var files = e.clipboardData.files;
    if (files && files.length && IMG_EXT[files[0].type]) {
      var at = imageTarget();
      e.preventDefault();
      if (at) insertImage(files[0], at);
      else say('先點要把圖放在哪一段的後面', 'warn');
      return;
    }
    if (!active || !active.contains(e.target)) return;
    e.preventDefault();
    var text = e.clipboardData.getData('text/plain');
    document.execCommand('insertText', false, text.replace(/\s*\n\s*/g, ' '));
  });
  var leaving = false;
  window.addEventListener('beforeunload', function (e) {
    if (!leaving && main.querySelector('.ed-dirty')) {
      e.preventDefault();
      e.returnValue = '';
    }
  });

  /* ---------- settings ---------- */
  var panel = null;
  var panelBody = null;
  function ensurePanel() {
    if (panel) return;
    panel = h('aside', 'ed-panel ed-ui');
    panel.hidden = true;
    var head = h('div', 'ed-panel-head');
    var title = h('button', 'ed-panel-title', '留言');
    title.type = 'button';
    title.title = '回到這一頁的留言列表';
    title.addEventListener('click', function () { showList(); });
    head.appendChild(title);
    var gear = h('button', 'ed-panel-x');
    gear.type = 'button';
    gear.innerHTML = icon('M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M3.4 12.6l1.4-1.4M11.2 4.8l1.4-1.4');
    gear.setAttribute('aria-label', '設定');
    gear.title = '設定';
    gear.addEventListener('click', function () { showSettings(''); });
    head.appendChild(gear);
    var shut = h('button', 'ed-panel-x');
    shut.type = 'button';
    shut.innerHTML = icon('M4 4l8 8M12 4l-8 8');
    shut.setAttribute('aria-label', '關閉');
    shut.addEventListener('click', function () { closePanel(); });
    head.appendChild(shut);
    panel.appendChild(head);
    panelBody = h('div', 'ed-panel-body');
    panel.appendChild(panelBody);
    document.body.appendChild(panel);
  }
  function openPanel() {
    ensurePanel();
    panel.hidden = false;
    root.classList.add('ed-panel-open');
  }
  function closePanel() {
    if (panel) panel.hidden = true;
    root.classList.remove('ed-panel-open');
    stopPoll();
  }
  function showSettings(reason) {
    openPanel();
    stopPoll();
    panelBody.textContent = '';
    if (reason) panelBody.appendChild(h('p', 'ed-note is-warn', reason));
    panelBody.appendChild(h('h3', 'ed-h', 'GitHub token'));
    panelBody.appendChild(h('p', 'ed-note', '存檔和留言都用這個 token 呼叫 GitHub，只有能寫入 modern-ai-systems repo 的帳號（站台維護者）做得到。Token 只存在這個瀏覽器。'));
    var ol = h('ol', 'ed-steps');
    var li1 = h('li');
    var a = h('a', '', '開 GitHub 的建立頁');
    a.href = TOKEN_URL;
    a.target = '_blank';
    a.rel = 'noopener';
    li1.appendChild(a);
    li1.appendChild(document.createTextNode('。名稱與權限已帶好（Contents、Issues 都是 write）。'));
    ol.appendChild(li1);
    ol.appendChild(h('li', '', 'Repository access 選 Only select repositories，再選 modern-ai-systems。'));
    ol.appendChild(h('li', '', '按 Generate token，把 token 貼到下面。'));
    panelBody.appendChild(ol);
    var input = h('input', 'ed-input');
    input.type = 'password';
    input.placeholder = 'github_pat_…';
    input.autocomplete = 'off';
    panelBody.appendChild(input);
    var row = h('div', 'ed-row');
    var ok = h('button', 'ed-save', '驗證並儲存');
    ok.type = 'button';
    row.appendChild(ok);
    if (store(TOKEN_KEY)) {
      var clear = h('button', 'ed-exit', '清除 token');
      clear.type = 'button';
      clear.addEventListener('click', function () {
        store(TOKEN_KEY, null);
        showSettings('已清除。');
      });
      row.appendChild(clear);
    }
    panelBody.appendChild(row);
    var msg = h('p', 'ed-note');
    panelBody.appendChild(msg);
    var off = h('button', 'ed-exit', '收起編輯工具');
    off.type = 'button';
    off.title = '這個瀏覽器不再顯示編輯和留言的按鈕，只留頂端的鉛筆';
    off.addEventListener('click', function () {
      if (main.querySelector('.ed-dirty') && !window.confirm('還有沒存的修改，收起會丟掉它們。要收起嗎？')) return;
      leaving = true;
      store('cs2680.ed.on', null);
      location.reload();
    });
    panelBody.appendChild(h('h3', 'ed-h', '這個瀏覽器'));
    panelBody.appendChild(off);
    ok.addEventListener('click', function () {
      var value = input.value.trim();
      if (!value) { msg.textContent = '先貼上 token。'; return; }
      store(TOKEN_KEY, value);
      msg.textContent = '驗證中…';
      gh('').then(function (repo) {
        if (!repo.permissions || !repo.permissions.push) throw new Error('這個 token 不能寫入 modern-ai-systems');
        msg.textContent = '可以用了。';
        showList();
      }).catch(function (err) {
        store(TOKEN_KEY, null);
        msg.textContent = '不能用：' + err.message;
      });
    });
    input.focus();
  }

  /* ---------- minimal Markdown for Claude's replies; everything is escaped first ---------- */
  function esc(t) {
    return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function inlineMd(t) {
    var parts = [];
    t = t.replace(/`([^`\n]+)`/g, function (_, c) { parts.push('<code>' + esc(c) + '</code>'); return '\u0000' + (parts.length - 1) + '\u0000'; });
    t = esc(t);
    t = t.replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    t = t.replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>');
    return t.replace(/\u0000(\d+)\u0000/g, function (_, i) { return parts[+i]; });
  }
  function renderMd(md) {
    var lines = md.replace(/\r/g, '').split('\n');
    var out = [];
    var list = null;
    var para = [];
    function flush() {
      if (para.length) out.push('<p>' + inlineMd(para.join(' ')) + '</p>');
      para = [];
      if (list) { out.push('</' + list + '>'); list = null; }
    }
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      var m;
      if (/^```/.test(line)) {
        flush();
        var code = [];
        for (i++; i < lines.length && !/^```/.test(lines[i]); i++) code.push(lines[i]);
        out.push('<pre><code>' + esc(code.join('\n')) + '</code></pre>');
      } else if (!line.trim()) {
        flush();
      } else if ((m = line.match(/^#{1,6}\s+(.*)/))) {
        flush();
        out.push('<h4>' + inlineMd(m[1]) + '</h4>');
      } else if ((m = line.match(/^>\s?(.*)/))) {
        flush();
        out.push('<blockquote>' + inlineMd(m[1]) + '</blockquote>');
      } else if ((m = line.match(/^\s*(?:[-*]|(\d+)\.)\s+(.*)/))) {
        if (para.length) flush();
        var want = m[1] ? 'ol' : 'ul';
        if (list !== want) { flush(); out.push('<' + want + '>'); list = want; }
        out.push('<li>' + inlineMd(m[2]) + '</li>');
      } else {
        if (list) flush();
        para.push(line.trim());
      }
    }
    flush();
    return out.join('');
  }

  /* ---------- comments (留言) ----------
     A comment is an issue with the label "comment", like a Confluence inline comment.
     Nothing answers it at once: the next Claude session runs tools/comments.py and the
     answer-comments skill, replies (marked <!-- cs2680:claude -->), adds the label "answered",
     and often rewrites the page. James resolves it here (closes the issue) or replies, which
     drops "answered" so the next session picks it up again.
     Marks on the page use the CSS Custom Highlight API and badges outside <main>, so they
     never touch the DOM that the editor saves. */
  var LABEL = 'comment';
  var pollTimer = 0;
  function stopPoll() { window.clearTimeout(pollTimer); }
  var threads = [];
  var marksLayer = null;

  function anchorFor(node) {
    var el = node && node.nodeType === 1 ? node : node && node.parentElement;
    if (!el) return '';
    var ids = main.querySelectorAll('[id]');
    var best = '';
    for (var i = 0; i < ids.length; i++) {
      var pos = ids[i].compareDocumentPosition(el);
      if (ids[i] === el || (pos & Node.DOCUMENT_POSITION_FOLLOWING) || (pos & Node.DOCUMENT_POSITION_CONTAINED_BY)) best = ids[i].id;
      else break;
    }
    return best;
  }
  function currentQuote() {
    var sel = getSelection();
    if (!sel.rangeCount || sel.isCollapsed) return null;
    var r = sel.getRangeAt(0);
    if (!main.contains(r.commonAncestorContainer)) return null;
    return { text: sel.toString().trim(), anchor: anchorFor(r.startContainer) };
  }
  function openAsk() {
    composer(currentQuote());
  }
  function needToken() {
    if (store(TOKEN_KEY)) return false;
    showSettings('留言要先設定 GitHub token。');
    return true;
  }
  function isClaude(c) {
    return c.user.login !== OWNER || (c.body || '').indexOf('cs2680:claude') >= 0;
  }
  function stateOf(issue) {
    if (issue.state === 'closed') return 'done';
    return (issue.labels || []).some(function (l) { return (l.name || l) === 'answered'; }) ? 'answered' : 'waiting';
  }
  var STATE_NAME = { waiting: '等 Claude 回答', answered: 'Claude 回答了，等你看', done: '已解決' };
  function quoteOf(issue) {
    var lines = (issue.body || '').split('\n').filter(function (l) { return /^>\s?/.test(l); });
    return lines.map(function (l) { return l.replace(/^>\s?/, ''); }).join('\n');
  }
  function anchorOf(issue) {
    var m = (issue.body || '').match(/anchor=([^\s>]*)/);
    return m ? m[1] : '';
  }

  /* find the quoted text on the page; whitespace does not count */
  function findRange(quote, anchor) {
    var q = squeeze(quote || '');
    if (!q) return null;
    var walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        return n.parentElement.closest('svg,script,style,.ed-ui') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      }
    });
    var flat = '';
    var map = [];
    for (var n = walker.nextNode(); n; n = walker.nextNode()) {
      var t = n.nodeValue;
      for (var i = 0; i < t.length; i++) {
        if (/\s/.test(t[i])) continue;
        flat += t[i];
        map.push([n, i]);
      }
    }
    var from = 0;
    var a = anchor && document.getElementById(anchor);
    if (a && main.contains(a)) {
      for (var k = 0; k < map.length; k++) {
        if (a.compareDocumentPosition(map[k][0]) & (Node.DOCUMENT_POSITION_FOLLOWING | Node.DOCUMENT_POSITION_CONTAINED_BY)) { from = k; break; }
      }
    }
    var tries = [q, q.slice(0, 40), q.slice(-40)];
    for (var j = 0; j < tries.length; j++) {
      var s = tries[j];
      if (!s) continue;
      var at = flat.indexOf(s, from);
      if (at < 0) at = flat.indexOf(s);
      if (at < 0) continue;
      var r = document.createRange();
      r.setStart(map[at][0], map[at][1]);
      var end = map[at + s.length - 1];
      r.setEnd(end[0], end[1] + 1);
      return r;
    }
    return null;
  }
  function drawMarks() {
    if (!marksLayer) {
      marksLayer = h('div', 'ed-cmt-layer ed-ui');
      document.body.appendChild(marksLayer);
    }
    marksLayer.textContent = '';
    var hl = window.CSS && CSS.highlights && window.Highlight;
    var wait = hl ? new Highlight() : null;
    var ans = hl ? new Highlight() : null;
    var used = [];
    /* the badge sits just right of the text column the quote is in */
    function rightOf(node) {
      var el = node.nodeType === 1 ? node : node.parentElement;
      var col = el.closest('.prose, figure, .table-wrap, .idea, section') || main;
      return col.getBoundingClientRect().right + window.pageXOffset;
    }
    threads.forEach(function (issue) {
      var st = stateOf(issue);
      if (st === 'done') return;
      var r = findRange(quoteOf(issue), anchorOf(issue));
      var top, right;
      if (r) {
        if (hl) (st === 'answered' ? ans : wait).add(r);
        top = r.getBoundingClientRect().top + window.pageYOffset;
        right = rightOf(r.startContainer);
      } else {
        var a = document.getElementById(anchorOf(issue));
        if (!a || !main.contains(a)) return;
        top = a.getBoundingClientRect().top + window.pageYOffset;
        right = rightOf(a);
      }
      while (used.some(function (u) { return Math.abs(u - top) < 26; })) top += 26;
      used.push(top);
      var b = h('button', 'ed-cmt-badge is-' + st + (r ? '' : ' is-lost'));
      b.type = 'button';
      b.innerHTML = icon('M2.5 3.5h11v7.5H7l-3 2.5V11H2.5z');
      b.title = STATE_NAME[st] + (r ? '' : '（原文改過了，找不到那幾個字）') + '：' + titleText(issue);
      b.setAttribute('aria-label', b.title);
      b.style.top = top + 'px';
      b.style.left = Math.min(right + 8, document.documentElement.clientWidth - 26) + 'px';
      b.addEventListener('click', function () { showThread(issue.number); });
      marksLayer.appendChild(b);
    });
    if (hl) {
      CSS.highlights.set('ed-cmt-wait', wait);
      CSS.highlights.set('ed-cmt-ans', ans);
    }
  }
  function titleText(issue) { return issue.title.slice(pageTag.length + 3); }
  function loadThreads() {
    if (!store(TOKEN_KEY)) return Promise.resolve([]);
    return gh('/issues?labels=' + LABEL + '&state=all&per_page=100&sort=updated').then(function (list) {
      threads = (list || []).filter(function (i) { return i.title.indexOf('[' + pageTag + '] ') === 0 && i.user.login === OWNER && !i.pull_request; });
      drawMarks();
      return threads;
    }).catch(function () { return []; });
  }
  var markTimer = 0;
  function scheduleMarks() {
    window.clearTimeout(markTimer);
    markTimer = window.setTimeout(function () { if (threads.length) drawMarks(); }, 200);
  }
  window.addEventListener('resize', scheduleMarks);

  function composer(quote) {
    openPanel();
    stopPoll();
    if (needToken()) return;
    panelBody.textContent = '';
    if (quote && quote.text) {
      var q = h('blockquote', 'ed-quote', quote.text.length > 600 ? quote.text.slice(0, 600) + '…' : quote.text);
      panelBody.appendChild(q);
    } else {
      panelBody.appendChild(h('p', 'ed-note', '沒有選取文字，這則留言對整頁。'));
    }
    var box = h('textarea', 'ed-input');
    box.rows = 5;
    box.placeholder = '哪裡看不懂、想問什麼、想怎麼改都可以。例如：這裡的 fork 是什麼？';
    panelBody.appendChild(box);
    var row = h('div', 'ed-row');
    var send = h('button', 'ed-save', '留言');
    send.type = 'button';
    row.appendChild(send);
    panelBody.appendChild(row);
    var msg = h('p', 'ed-note');
    panelBody.appendChild(msg);
    panelBody.appendChild(h('p', 'ed-note', '留言存成 repo 的公開 issue（label: comment）。下一次 session 說「回答留言」，Claude 會回答；看不懂的地方會順便改文件。'));
    send.addEventListener('click', function () {
      var text = box.value.trim();
      if (!text) { msg.textContent = '先寫留言。'; box.focus(); return; }
      send.disabled = true;
      msg.textContent = '送出中…';
      var anchor = quote && quote.anchor ? quote.anchor : '';
      var body = '<!-- cs2680:comment file=' + filePath + ' anchor=' + anchor + ' -->\n';
      body += '頁面：https://' + OWNER + '.github.io/modern-ai-systems/' + fileName + (anchor ? '#' + anchor : '') + '\n\n';
      if (quote && quote.text) body += quote.text.split('\n').map(function (l) { return '> ' + l; }).join('\n') + '\n\n';
      body += text;
      var title = '[' + pageTag + '] ' + text.replace(/\s+/g, ' ').slice(0, 50);
      gh('/issues', { method: 'POST', body: { title: title, body: body, labels: [LABEL] } }).then(function (issue) {
        threads.unshift(issue);
        drawMarks();
        getSelection().removeAllRanges();
        showThread(issue.number);
      }).catch(function (err) {
        send.disabled = false;
        msg.textContent = '送不出去：' + err.message;
      });
    });
    box.focus();
  }
  function showList() {
    openPanel();
    stopPoll();
    if (needToken()) return;
    panelBody.textContent = '';
    panelBody.appendChild(h('p', 'ed-note', '選取一段文字，按「留言」。'));
    var wait = h('p', 'ed-note', '讀取中…');
    panelBody.appendChild(wait);
    loadThreads().then(function (list) {
      wait.textContent = list.length ? '' : '這一頁還沒有留言。';
      ['waiting', 'answered', 'done'].forEach(function (st) {
        var some = list.filter(function (i) { return stateOf(i) === st; });
        if (st === 'done') some = some.slice(0, 10);
        if (!some.length) return;
        panelBody.appendChild(h('h3', 'ed-h', STATE_NAME[st] + '（' + some.length + '）'));
        var ul = h('ul', 'ed-threads');
        some.forEach(function (i) {
          var li = h('li');
          var b = h('button', 'ed-thread is-' + st, titleText(i));
          b.type = 'button';
          b.addEventListener('click', function () { showThread(i.number); });
          li.appendChild(b);
          ul.appendChild(li);
        });
        panelBody.appendChild(ul);
      });
    });
  }
  function showBubble(parent, who, md, isBot) {
    var box = h('div', 'ed-msg' + (isBot ? ' is-bot' : ''));
    box.appendChild(h('div', 'ed-msg-who', who));
    var body = h('div', 'ed-msg-body');
    body.innerHTML = renderMd(md);
    box.appendChild(body);
    parent.appendChild(box);
  }
  function stripMarker(body) {
    /* the session environment appends a "Generated by Claude Code" footer to what it posts */
    return (body || '').replace(/<!--[\s\S]*?-->\s*/g, '').replace(/^頁面：\S+\s*/, '')
      .replace(/\n-{3,}\s*\n_Generated by \[Claude Code\]\([^)]*\)_\s*$/, '').trim();
  }
  function showThread(number) {
    openPanel();
    stopPoll();
    panelBody.textContent = '';
    var log = h('div', 'ed-log');
    panelBody.appendChild(log);
    var state = h('p', 'ed-note');
    panelBody.appendChild(state);
    var box = h('textarea', 'ed-input');
    box.rows = 3;
    box.placeholder = '接著問，或說還是看不懂哪裡…';
    panelBody.appendChild(box);
    var row = h('div', 'ed-row');
    var reply = h('button', 'ed-save', '回覆');
    reply.type = 'button';
    var resolve = h('button', 'ed-exit', '解決');
    resolve.type = 'button';
    row.appendChild(reply);
    row.appendChild(resolve);
    panelBody.appendChild(row);
    var issue = null;
    function setIssue(i) {
      issue = i;
      threads = threads.filter(function (t) { return t.number !== i.number; });
      if ((i.labels || []).some(function (l) { return (l.name || l) === LABEL; })) threads.unshift(i);
      var st = stateOf(i);
      state.textContent = st === 'waiting' ? '等下一次 session 回答。開 session 說「回答留言」。' : st === 'done' ? '已解決。' : '';
      resolve.textContent = st === 'done' ? '重新打開' : '解決';
      drawMarks();
    }
    function load() {
      Promise.all([gh('/issues/' + number), gh('/issues/' + number + '/comments?per_page=100')]).then(function (res) {
        /* only the maintainer and Claude: this repo's issues are open to anyone */
        var comments = (res[1] || []).filter(function (c) { return c.user.login === OWNER || c.user.login === 'github-actions[bot]'; });
        log.textContent = '';
        showBubble(log, '你', stripMarker(res[0].body), false);
        comments.forEach(function (c) {
          var bot = isClaude(c);
          showBubble(log, bot ? 'Claude' : '你', stripMarker(c.body), bot);
        });
        setIssue(res[0]);
        panelBody.scrollTop = panelBody.scrollHeight;
      }).catch(function (err) {
        state.textContent = '讀不到：' + err.message;
      });
    }
    reply.addEventListener('click', function () {
      var text = box.value.trim();
      if (!text) { box.focus(); return; }
      reply.disabled = true;
      gh('/issues/' + number + '/comments', { method: 'POST', body: { body: text } }).then(function () {
        /* back to waiting: the next session answers it again */
        var undo = issue && stateOf(issue) === 'answered' ? gh('/issues/' + number + '/labels/answered', { method: 'DELETE' }).catch(function () {}) : null;
        var reopen = issue && issue.state === 'closed' ? gh('/issues/' + number, { method: 'PATCH', body: { state: 'open' } }) : null;
        return Promise.all([undo, reopen]);
      }).then(function () {
        box.value = '';
        reply.disabled = false;
        load();
      }).catch(function (err) {
        reply.disabled = false;
        state.textContent = '送不出去：' + err.message;
      });
    });
    resolve.addEventListener('click', function () {
      if (!issue) return;
      resolve.disabled = true;
      var open = issue.state === 'closed';
      gh('/issues/' + number, { method: 'PATCH', body: open ? { state: 'open' } : { state: 'closed', state_reason: 'completed' } }).then(function (i) {
        resolve.disabled = false;
        setIssue(i);
        if (!open) showList();
      }).catch(function (err) {
        resolve.disabled = false;
        state.textContent = '改不了狀態：' + err.message;
      });
    });
    load();
  }

  /* selecting text anywhere in the article offers a comment */
  var pop = h('button', 'ed-pop ed-ui', '留言');
  pop.type = 'button';
  pop.hidden = true;
  document.body.appendChild(pop);
  pop.addEventListener('mousedown', function (e) { e.preventDefault(); });
  pop.addEventListener('click', function () { pop.hidden = true; openAsk(); });
  document.addEventListener('selectionchange', function () {
    window.clearTimeout(pop._t);
    pop._t = window.setTimeout(function () {
      var sel = getSelection();
      if (!sel.rangeCount || sel.isCollapsed || !main.contains(sel.getRangeAt(0).commonAncestorContainer) || !sel.toString().trim()) {
        pop.hidden = true;
        return;
      }
      var r = sel.getRangeAt(0).getBoundingClientRect();
      pop.hidden = false;
      pop.style.top = Math.max(8, r.bottom + 6 + window.pageYOffset) + 'px';
      pop.style.left = Math.max(8, Math.min(r.left + window.pageXOffset, window.innerWidth - pop.offsetWidth - 8)) + 'px';
    }, 200);
  });

  /* ---------- the two buttons in the top bar ---------- */
  var themeBtn = topbarInner.querySelector('.theme-btn');
  var editBtn = h('button', 'theme-btn ed-ui ed-open');
  editBtn.type = 'button';
  editBtn.innerHTML = icon('M10.6 2.6l2.8 2.8L5.5 13.3l-3.5.7.7-3.5zM9.2 4l2.8 2.8');
  editBtn.title = '編輯這一頁（E；結束按 Esc）';
  editBtn.setAttribute('aria-label', '編輯這一頁');
  editBtn.setAttribute('aria-pressed', 'false');
  editBtn.addEventListener('click', function () { setEditing(!editing); });
  var askBtn = h('button', 'theme-btn ed-ui ed-open');
  askBtn.type = 'button';
  askBtn.innerHTML = icon('M2.5 3.5h11v7.5H7l-3 2.5V11H2.5z');
  askBtn.title = '留言（選字後 ⌘⌥M）';
  askBtn.setAttribute('aria-label', '留言');
  askBtn.addEventListener('click', function () {
    if (panel && !panel.hidden) closePanel();
    else if (currentQuote()) openAsk();
    else showList();
  });
  /* a floating pencil within thumb reach, the moment the reader scrolls up, anywhere on the page */
  var fab = h('button', 'ed-fab ed-ui');
  fab.type = 'button';
  fab.innerHTML = icon('M10.6 2.6l2.8 2.8L5.5 13.3l-3.5.7.7-3.5zM9.2 4l2.8 2.8');
  fab.title = '編輯這一頁（E）';
  fab.setAttribute('aria-label', '編輯這一頁');
  fab.addEventListener('click', function () { setEditing(true); });
  document.body.appendChild(fab);
  var fabY = window.pageYOffset;
  window.addEventListener('scroll', function () {
    var y = window.pageYOffset;
    if (y < fabY - 1) fab.classList.toggle('is-shown', !editing && y > 0);
    else if (y > fabY + 1) fab.classList.remove('is-shown');
    fabY = y;
  }, { passive: true });
  topbarInner.insertBefore(askBtn, themeBtn);
  topbarInner.insertBefore(editBtn, askBtn);

  /* test hook: the patch logic, for tools/test_editor.py */
  window.__cs2680ed = { cleanHtml: cleanHtml, syncSidenav: syncSidenav, threads: function () { return threads; }, scanSource: scanSource, sourceIndex: sourceIndex, boxIndex: boxIndex, boxSel: BOX_SEL, indexBlocks: indexBlocks, hist: function () { return hist; }, isBlock: isBlock, recs: function () { return recs; }, boxRecs: function () { return boxRecs; }, main: main };

  /* the launcher pencil from app.js gives way to the real buttons */
  Array.prototype.forEach.call(document.querySelectorAll('.ed-launch'), function (b) { b.remove(); });
  if (/[?&]edit=now\b/.test(location.search) || window.__cs2680edStart === 'edit') setEditing(true);
  /* comment marks: after layout settles (fonts, figures) */
  if (document.readyState === 'complete') loadThreads();
  else window.addEventListener('load', function () { loadThreads(); });
})();
