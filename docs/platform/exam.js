// 章考試：一章一份，獨立的頁面（exam.html?p=l06&c=i2）。全部答完才交卷；答對八成算過，
// 過了技能樹上這一章的觀念直接亮（progress.js 的 examState）。還沒讀就先考也可以。
// 題目在內容站那一堂的題庫裡（chapter_exam），這裡直接讀那一頁，不另存一份。
// 紀錄和小測同一個格式（cs2680.quiz.<堂>.<題號>.v），所以同步和資料表都不用改；存的是最近一次交卷的結果。
import { config } from './config.js';
import { PREFIX, scan } from './merge.js';
import { examState } from './progress.js';
import { noteAt } from './where.js';

document.querySelector('.ed-launch')?.remove();   // 不是課文，沒有可編輯的正文
const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => {
  const { data, aria, ...rest } = props;
  const n = Object.assign(document.createElement(tag), rest);
  for (const [k, v] of Object.entries(data ?? {})) n.dataset[k] = v;
  for (const [k, v] of Object.entries(aria ?? {})) n.setAttribute(k === 'role' ? k : `aria-${k}`, v);
  n.append(...kids.flat().filter((k) => k !== null && k !== undefined && k !== false));
  return n;
};
// 題庫是純文字：p^k、0.95^50 的次方排成上標（和課文頁的小測一樣）；pass^k 這種名字不動。
function put(n, text) {
  const re = /([0-9)）]|(?:^|[^A-Za-z])[A-Za-z])\^([A-Za-z0-9]+)/g;
  let from = 0, m;
  while ((m = re.exec(text))) {
    n.append(text.slice(from, m.index) + m[1], el('sup', { textContent: m[2] }));
    from = re.lastIndex;
  }
  n.append(text.slice(from));
  return n;
}
const shuffle = (list) => {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
// 題目的圖：app.js 的 ksqFig 畫，和課文頁的小測同一支
const fig = (f, mini) => (f && window.ksqFig?.(f, mini)) || null;
const plain = (t) => t.split('：')[0];

const params = new URLSearchParams(location.search);
const page = params.get('p') ?? '', ch = params.get('c') ?? '';
const body = $('ex-body');
const stop = (title, text) => {
  $('ex-h').textContent = title;
  body.replaceChildren(el('p', { className: 'ex-lede', textContent: text }), el('p', {}, el('a', { href: 'me.html', textContent: '回到我的學習' })));
};

let quiz, questions, sections, data, lesson, chapterNo, chapterName, exams;
const key = (id) => `${PREFIX}${page}.${id}.v`;
const lessonUrl = (hash) => `../${page}.html${hash ? `#${hash}` : ''}`;
const state = () => examState(page, { ch, questions: questions.map((q) => q.id) }, scan(localStorage));
// 過了會亮哪幾個觀念：它用到的章，考試都要過
const concepts = () => data.nodes.filter((n) => n.page === page && n.exams?.some((e) => e.ch === ch));
const nameOf = (n) => n.zh?.replaceAll('|', '') ?? n.name;   // | 是技能樹格子的斷行記號，見 tools/names.js

function head() {
  $('ex-k').replaceChildren(el('a', { href: lessonUrl(ch), textContent: lesson }), ` ／ 第 ${chapterNo} 章`);
  $('ex-h').textContent = `${plain(chapterName)}：章考試`;
  document.title = `${plain(chapterName)}：章考試 · Modern AI Systems`;
}

// 交卷、再考一次：整頁換掉了，直接從最上面開始，不從最後幾題一路捲上來。交卷後焦點在分數上，螢幕閱讀器先唸結果。
function toTop() {
  scrollTo({ top: 0, behavior: 'instant' });
  body.querySelector('.ex-result h2')?.focus({ preventScroll: true });
}

// 作答：全部答完才能交卷，交卷前不顯示對錯
function take() {
  const s = state(), picks = new Map();
  const send = el('button', { type: 'submit', className: 'ex-btn is-main', textContent: '交卷', disabled: true });
  const left = el('span', { className: 'ex-left' });
  const count = () => {
    const n = questions.length - picks.size;
    send.disabled = n > 0;
    left.textContent = n ? `還有 ${n} 題沒答` : '都答了，可以交卷';
  };
  const items = questions.map((q, i) => {
    const opts = shuffle(q.choices).map((c) => {
      const input = el('input', { type: 'radio', name: q.id, aria: c.fig ? { label: c.t } : {} });
      input.addEventListener('change', () => { picks.set(q.id, c); count(); });
      return el('label', { className: 'ex-opt' }, input, fig(c.fig, true) ?? put(el('span'), c.t));
    });
    return el('li', { className: 'ex-q', tabIndex: -1 }, el('fieldset', {}, el('legend', {}, el('span', { className: 'ex-no', textContent: `${i + 1}` }), put(el('span'), q.q)), fig(q.fig), q.choices.every((c) => c.fig) ? el('div', { className: 'ex-pics' }, ...opts) : opts));
  });
  const form = el('form', { className: 'ex-form' }, el('ol', { className: 'ex-list' }, ...items), el('p', { className: 'ex-act' }, send, left));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (picks.size < questions.length) return;
    for (const q of questions) localStorage.setItem(key(q.id), picks.get(q.id).ok ? 'ok' : 'miss');
    noteAt(localStorage, `${page}.${questions[0].id}`);      // 考完回到「我的學習」，下一步留在這一章附近
    window.dispatchEvent(new Event('answers:changed'));
    result(picks);
    toTop();
  });
  const lit = concepts().map((n) => `〈${nameOf(n)}〉`).join('、');
  body.replaceChildren(
    el('p', { className: 'ex-lede', textContent: `${s.total} 題選擇題，答對 ${s.need} 題算過。全部答完再交卷，交卷後才知道對錯。${lit ? `過了，技能樹上的${lit}會直接亮，這一章的小測可以不做。` : ''}還沒讀這一章也可以先考：會的就不用再讀。` }),
    el('p', { className: 'ex-keys', textContent: '↑↓ 移到選項，Enter 選它、到下一題。' }),
    form);
  count();
}

// 覺得這題不好（report.js，README〈回報這題〉）：交卷後每一題下面都有。沒過時不給答案，所以選項全部列、順序打散。
// ?v= 和 account.js、run.js、admin.js 引的要同一個數字。
let reports = null;
function report(li, q, mine, pass) {
  if (!(config.store || config.reports)) return;
  reports ??= import('./report.js?v=4').catch((e) => { console.error('[exam]', e); return null; });
  reports.then((m) => m?.attach(li, {
    page, id: q.id,
    options: shuffle(q.choices).map((c) => ({ i: q.choices.indexOf(c), t: c.t, ok: !!c.ok })),
    done: () => pass,
    picked: () => (mine ? q.choices.indexOf(mine) : null),
    said: () => (mine && !mine.ok ? q.choices.indexOf(mine) : null),
  }));
}

// 交卷後。picks 是這次選了什麼；重新打開這一頁時沒有，只知道每題對錯。
// 沒過不給答案（再考一次才有意義），只說錯在哪幾節；過了才給解說。
function result(picks) {
  const s = state(), answers = scan(localStorage);
  shown = performance.now();
  const right = (q) => answers[`${page}.${q.id}`]?.result === 'ok';
  const sec = (id) => sections.get(id);
  const again = el('button', { type: 'button', className: s.pass ? 'ex-btn' : 'ex-btn is-main', textContent: '再考一次' });
  again.addEventListener('click', () => { take(); toTop(); });
  const at = exams.indexOf(ch), next = exams[at + 1];
  const lit = concepts().map((n) => `〈${nameOf(n)}〉`).join('、');

  const top = el('section', { className: `ex-result ${s.pass ? 'is-pass' : 'is-fail'}` },
    el('h2', { tabIndex: -1, textContent: s.pass ? `過了：${s.total} 題對 ${s.ok} 題` : `還沒過：${s.total} 題對 ${s.ok} 題，要對 ${s.need} 題` }));
  if (s.pass) {
    top.append(
      el('p', { textContent: lit ? `技能樹上的${lit}亮了。下面是每一題的解說。` : '下面是每一題的解說。' }),
      el('p', { className: 'ex-act' },
        el('a', { className: 'ex-btn is-main', href: 'me.html', textContent: '看技能樹' }),
        next ? el('a', { className: 'ex-btn', href: `exam.html?p=${page}&c=${next}`, textContent: '考下一章' }) : null,
        el('a', { className: 'ex-btn', href: lessonUrl(ch), textContent: '回到課文' })));
  } else {
    const need = [...new Set(questions.filter((q) => !right(q)).flatMap((q) => q.ks))];
    top.append(
      el('p', { textContent: '答錯的題用到下面這幾節。讀過再考一次；選項的順序會換，這次先不給答案。' }),
      el('ul', { className: 'ex-need' }, ...need.map((id) => el('li', {}, el('a', { href: lessonUrl(sec(id)?.from), textContent: plain(sec(id)?.title ?? id) })))),
      el('p', { className: 'ex-act' }, again, el('a', { className: 'ex-btn', href: lessonUrl(ch), textContent: '回到課文' })));
  }

  const items = questions.map((q, i) => {
    const ok = right(q), mine = picks?.get(q.id);
    const li = el('li', { className: `ex-q ${ok ? 'is-ok' : 'is-miss'}` },
      el('p', { className: 'ex-mark', textContent: `第 ${i + 1} 題　${ok ? '答對' : '答錯'}` }), put(el('p', { className: 'ex-stem' }), q.q), fig(q.fig));
    if (s.pass) {
      const good = q.choices.find((c) => c.ok);
      if (mine && !mine.ok) li.append(put(el('p', { className: 'ex-pick is-wrong' }), `你選的：${mine.t}`), fig(mine.fig, true) ?? '', mine.why ? put(el('p', { className: 'ex-why' }), mine.why) : '');
      li.append(put(el('p', { className: 'ex-pick is-right' }), `答案：${good.t}`), fig(good.fig, true) ?? '', el('ul', { className: 'ex-key' }, ...q.key.map((t) => put(el('li'), t))));
    } else if (mine) li.append(put(el('p', { className: `ex-pick ${ok ? 'is-right' : 'is-wrong'}` }), `你選的：${mine.t}`));
    li.append(el('p', { className: 'ex-uses' }, '用到：', ...q.ks.flatMap((id, i) => [i ? '、' : '', el('a', { href: lessonUrl(sec(id)?.from), textContent: plain(sec(id)?.title ?? id) })])));
    report(li, q, mine, s.pass);
    return li;
  });
  body.replaceChildren(top, el('ol', { className: 'ex-list' }, ...items), s.pass ? el('p', { className: 'ex-act' }, again, el('span', { className: 'ex-left', textContent: '再考會蓋掉這次的結果。' })) : '');
}

/* ---- 鍵盤（和連續模式的題目卡片同一套）：↑↓ 把焦點移到上一個、下一個選項，Enter 才是選它；選了就到下一題還沒答的，都答了到「交卷」 ---- */
// 瀏覽器原本的做法是方向鍵一移就改選，焦點在選項上按 Enter 會直接交卷；這兩樣都攔下來，移動不會改掉答案。
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const roof = () => Math.max(0, document.querySelector('.topbar')?.getBoundingClientRect().bottom ?? 0);
const seen = (n) => { const r = n.getBoundingClientRect(); return r.top < innerHeight - 24 && r.bottom > roof() + 24; };
// 捲到看得到。whole：整題從題目開始看，放到頂列下面；整題已經都在畫面裡就不動
function bring(n, whole = false) {
  const r = n.getBoundingClientRect(), top = roof() + 12, bottom = innerHeight - 12;
  const by = whole ? (r.top >= top && r.bottom <= bottom ? 0 : r.top - top) : r.top < top ? r.top - top : r.bottom > bottom ? r.bottom - bottom : 0;
  if (by) scrollBy({ top: by, behavior: calm() ? 'instant' : 'smooth' });
}
let shown = 0, landed = 0;      // 結果出來、焦點落到「交卷」的時間：Enter 連按兩下，第二下不會跟著按到剛出現的按鈕
document.addEventListener('keydown', (e) => {
  if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.isComposing || !(e.target instanceof Element) || e.target.closest('.acct-panel, textarea, select, input:not([type="radio"])')) return;
  if (e.key === 'Enter' && e.repeat) { e.preventDefault(); return; }      // 按住不放不算再按一次
  const form = body.querySelector('.ex-form'), at = e.target;
  if (!form) {      // 交卷之後：Enter 是主要的按鈕（過了是「看技能樹」，沒過是「再考一次」）
    if (e.key === 'Enter' && !at.closest('a, button, summary') && performance.now() - shown > 800) body.querySelector('.ex-result .ex-btn.is-main')?.click();
    return;
  }
  const radios = [...form.querySelectorAll('input[type="radio"]')], on = radios.indexOf(at), quest = at.closest('.ex-q'), send = form.querySelector('button[type="submit"]');
  if (e.key === 'Enter') {
    if (at === send && performance.now() - landed < 600) e.preventDefault();
    if (on < 0) return;
    e.preventDefault();
    if (!at.checked) at.click();
    const all = [...form.querySelectorAll('.ex-q')], open = (q) => !q.querySelector('input:checked'), next = all.slice(all.indexOf(quest) + 1).find(open) ?? all.find(open);
    if (!next) landed = performance.now();
    (next ?? send).focus({ preventScroll: true });
    bring(next ?? send, !!next);
    return;
  }
  const d = { ArrowDown: 1, ArrowUp: -1, ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (!d || (on < 0 && e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return;      // 左右鍵只管焦點在選項上的時候（瀏覽器原本會改選），其他地方不動
  const mine = quest ? radios.filter((r) => quest.contains(r)) : [];
  let to = null, whole = false;
  if (on >= 0) {
    to = radios[on + d] ?? (d > 0 && !send.disabled ? send : null);      // 最後一個選項再往下是「交卷」
    // 往下跨到下一題，它的選項還在畫面外（題目長、有圖）：先停在整題上、從題目看起，題目才不會被跳過
    if (to && to !== send && d > 0 && !quest.contains(to) && !seen(to.parentElement)) { to = to.closest('.ex-q'); whole = true; }
  } else if (at === send) to = d < 0 ? radios[radios.length - 1] : null;
  else if (mine.length) to = d > 0 ? mine[0] : radios[radios.indexOf(mine[0]) - 1] ?? null;      // 焦點在整題上：往下是這一題的第一個選項，往上是上一題的最後一個
  else { const now = radios.filter((r) => seen(r.parentElement)); to = (d > 0 ? now[0] : now[now.length - 1]) ?? null; }      // 還沒開始：畫面上看得到的第一個
  const box = to?.closest('.ex-opt') ?? to;
  if (to) { e.preventDefault(); to.focus({ preventScroll: true }); bring(box, whole); }      // 過去，再捲到看得到
  else if (on >= 0) { e.preventDefault(); scrollBy({ top: d * 80, behavior: e.repeat || calm() ? 'instant' : 'smooth' }); }      // 第一題再往上、還不能交卷時最後一題再往下：只捲。不攔的話瀏覽器會改掉這一題的答案
});

try {
  if (!/^[a-z0-9-]{1,40}$/.test(page) || !/^i[0-9]{1,2}$/.test(ch)) throw new Error('網址');
  const [html, json] = await Promise.all([
    fetch(new URL(`../${page}.html`, import.meta.url)).then((r) => { if (!r.ok) throw new Error('堂'); return r.text(); }),
    fetch(new URL('./course-data.json', import.meta.url)).then((r) => r.json()),
  ]);
  const doc = new DOMParser().parseFromString(html, 'text/html');
  quiz = JSON.parse(doc.getElementById('quiz')?.textContent ?? 'null');
  data = json;
  questions = (quiz?.chapter_exam ?? []).filter((q) => q.ch === ch);
  if (!questions.length) stop('這一章還沒有考試', '章考試目前只有一堂有，是樣品。');
  else {
    sections = new Map(quiz.sections.map((s) => [s.id, s]));
    exams = quiz.scope.filter((c) => quiz.chapter_exam.some((q) => q.ch === c));
    lesson = data.pages[page] ?? page;
    const h = doc.querySelector(`#${ch} > h3`);
    chapterNo = h?.querySelector('.idea-no')?.textContent ?? ch.slice(1);
    h?.querySelector('.idea-no')?.remove();
    chapterName = h?.textContent.trim() ?? `第 ${chapterNo} 章`;
    document.querySelector('main').dataset.lecture = page;   // 帳號按鈕只同步這一堂的紀錄
    head();
    if (state().taken) result(null); else take();
    if (config.store || (config.url && config.key)) import('./account.js').catch(() => {});
  }
} catch (e) {
  console.error('[exam]', e);
  stop('找不到這一份考試', '網址可能不完整。從課文每一章最後的「章考試」進來。');
}
