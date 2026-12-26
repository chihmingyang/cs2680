import { config } from './config.js';
import { scan } from './merge.js';
import { BANDS, STATE, link, look, allStates, nextStep } from './progress.js';
import { el, label, makeTree, mark } from './tree.js';

// 還沒設定好的功能不要出現在頁面上：按了沒反應比沒有更糟
const LOGIN = !!(config.store || (config.url && config.key)), TUTOR = !!config.tutor;
const LIT = 'cs2680.tree.lit';   // 上次打開這一頁時亮著的觀念，用來說「剛亮」
// 內容站的頂列有編輯按鈕，按 E 也會開。這一頁不是課文，拿掉按鈕，快捷鍵就跟著失效。
document.querySelector('.ed-launch')?.remove();
const $ = (id) => document.getElementById(id);
const lessonUrl = (key, hash) => `../${key}.html${hash ? `#${hash}` : ''}`;
const talkUrl = (key, ks) => `../${key}.html?tutor=${ks}#quiz-${ks}`;
const plain = (t) => t.split('：')[0];

const opened = new Map();   // 重畫時保留讀者打開的那幾堂
let user = null, course = null, states = new Map(), tree = null;

function paintNext(answers) {
  const n = nextStep(course.nodes, answers);
  const box = $('next');
  if (!n) {
    box.replaceChildren(el('h2', { id: 'next-h', textContent: '基礎和進階，有小測的都亮了' }),
      el('p', { textContent: '想再深入，從技能樹最下面的「專家・選讀」挑一個。' + (TUTOR ? '想確認自己真的懂，挑一節和 tutor 談。' : '') }));
    return null;
  }
  const name = plain(n.section.title), { node } = n, lesson = course.pages[node.page];
  const title = { miss: `回去補：${name}`, read: `接著讀：${name}`, start: `從這裡開始：${name}` }[n.kind];
  const rely = node.above ? `後面有 ${node.above} 個觀念要靠它。` : '';
  const why = {
    miss: `這個觀念選錯了 ${n.miss} 題，再答對 ${n.need - n.ok} 題就會亮。${rely}`,
    read: `${n.state === 'part' ? '這個觀念做到一半' : `這是${BANDS[node.band]}的下一個觀念`}，在〈${lesson}〉。${rely}`,
    start: '讀完一節，做那一節的小測，下面的技能樹就會開始亮。',
  }[n.kind];
  box.replaceChildren(
    el('p', { className: 'me-k', textContent: `${BANDS[node.band]} ／ ${lesson}` }),
    el('h2', { id: 'next-h', textContent: title }),
    el('p', { textContent: why }),
    el('p', { className: 'me-act' },
      el('a', { className: 'me-btn is-main', href: lessonUrl(node.page, n.section.from), textContent: '讀這一節' }),
      n.kind === 'miss' && TUTOR ? el('a', { className: 'me-btn', href: talkUrl(node.page, n.section.id), textContent: '和 tutor 談這一節' }) : null));
  return node;
}

function conceptList(list) {
  return el('ul', { className: 'me-con' }, ...list.map((n) => {
    const s = states.get(n.id), l = look(s);
    return el('li', {}, mark(s),
      el('a', { href: lessonUrl(n.page, n.anchor), ...label(n) }),
      el('span', { className: 'me-s', data: { s: l },
        textContent: l === 'none' ? '' : s.exam && s.ok < s.need ? `${STATE[l]}，章考試過了` : ['ok', 'part', 'miss'].includes(l) ? `${STATE[l]}，答對 ${s.ok}／${s.total} 題` : STATE[l] }));
  }));
}
function lessonRow(c, lesson, openKey) {
  const key = `${c.id}/${lesson.key}`;
  if (!lesson.quiz) {
    return el('li', { className: 'me-les is-bare' }, el('div', { className: 'me-row' },
      el('a', { className: 'me-t', href: lessonUrl(lesson.key), textContent: lesson.title }),
      el('span', { className: 'me-n', textContent: '這一堂還沒有小測' })));
  }
  const count = (s) => lesson.concepts.filter((n) => states.get(n.id).state === s).length;
  const d = el('details', { open: opened.get(key) ?? key === openKey });
  d.addEventListener('toggle', () => opened.set(key, d.open));
  d.append(
    el('summary', { className: 'me-row' },
      el('span', { className: 'me-t', textContent: lesson.title }),
      el('span', { className: 'me-strip', aria: { hidden: 'true' } }, ...lesson.concepts.map((n) => mark(states.get(n.id)))),
      el('span', { className: 'me-n', textContent: `亮了 ${count('ok')}／${lesson.concepts.length}${count('miss') ? `，${count('miss')} 個要補` : ''}` })),
    conceptList(lesson.concepts));
  return el('li', { className: 'me-les' }, d);
}

// 和上次打開時比，多亮了哪些。從雲端拿回來的不算剛亮。
let news = [];
function compare(synced) {
  const lit = course.nodes.filter((n) => states.get(n.id).state === 'ok').map((n) => n.id);
  try {
    if (!synced) { const old = new Set(JSON.parse(localStorage.getItem(LIT) ?? '[]')); news = lit.filter((id) => !old.has(id)); }
    localStorage.setItem(LIT, JSON.stringify(lit));
  } catch { news = []; }
}

function paint({ synced = false } = {}) {
  if (!course) return;
  const answers = scan(localStorage);
  states = allStates(course.nodes, answers);
  const n = paintNext(answers);
  compare(synced);
  tree.update(states, new Set(news), n);
  const openKey = n ? `${n.course}/${n.page}` : '';
  $('courses').replaceChildren(el('h2', { className: 'me-h', textContent: '照堂看' }), ...course.courses.map((c) => el('section', { className: 'me-course', aria: { labelledby: `c-${c.id}` } },
    el('div', { className: 'me-head' }, el('h3', { id: `c-${c.id}`, textContent: c.title }), el('span', { textContent: `給${c.audience}` })),
    c.status === 'planned' ? el('p', { className: 'me-soon', textContent: `還沒寫。會講：${c.desc.split('：').slice(1).join('：') || c.desc}` })
      : c.lessons.length === 1 ? conceptList(c.lessons[0].concepts)   // 只有一堂就不多包一層
      : el('ol', { className: 'me-list' }, ...c.lessons.map((l) => lessonRow(c, l, openKey))))));

  const w = $('where');
  w.hidden = !!user;
  if (!LOGIN) w.textContent = '紀錄只存在這個瀏覽器。換電腦或清掉瀏覽資料，就看不到了。';
  else if (!user) {
    const b = el('button', { type: 'button', textContent: '登入' });
    b.addEventListener('click', (e) => { e.stopPropagation(); window.dispatchEvent(new Event('account:open')); });
    w.replaceChildren('紀錄目前只存在這個瀏覽器。', b, '之後，換電腦也看得到。');
  }
}

if (LOGIN) import('./account.js');
window.addEventListener('account', (e) => { user = e.detail.user; paint({ synced: true }); });
window.addEventListener('storage', (e) => { if (e.key !== LIT) paint(); });
window.addEventListener('pageshow', (e) => { if (e.persisted) paint(); });
try {
  course = link(await (await fetch(new URL('./course-data.json', import.meta.url))).json());
  $('tree').hidden = false;
  tree = makeTree($('tree'), course);
  paint();
} catch (e) {
  console.error('[me]', e);
  course = null;
  $('tree').hidden = true;
  $('next').replaceChildren(el('h2', { id: 'next-h', textContent: '課程清單載入失敗' }), el('p', { textContent: '你的答題紀錄還在。重新整理再試一次。' }));
}
