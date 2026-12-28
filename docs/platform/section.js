// 從一堂的頁面切出一節，給連續模式用。課文只有一份，在內容站；這裡不另存。
// 一節從它的起點（題庫 sections 的 from）到同一章下一節的起點為止，和課文頁擺小測的位置同一個算法（app.js）。
const kid = (box, n) => { while (n && n.parentNode !== box) n = n.parentNode; return n; };

export function cut(doc, sections, id) {
  const from = doc.getElementById(sections.find((s) => s.id === id)?.from ?? ''), idea = from?.closest('.idea'), prose = idea?.querySelector(':scope > .prose');
  if (!prose) return null;
  const top = (n) => (n === idea ? prose.firstElementChild : kid(prose, n)), first = top(from);
  const starts = new Set(sections.map((s) => doc.getElementById(s.from)).filter((n) => n?.closest('.idea') === idea).map(top));
  const nodes = [];
  for (let n = first; n && (n === first || !starts.has(n)); n = n.nextElementSibling) nodes.push(n);
  return { nodes, idea, head: first === prose.firstElementChild, h3: idea.querySelector(':scope > h3'), art: idea.querySelector(':scope > .ch-art') };
}

// 搬進這一頁：連結改成從 platform/ 出發、另開分頁，才不會離開連續模式；名詞註不在這一節裡的，接在最後。
export function carry(doc, page, part, into = document) {
  const body = part.nodes.map((n) => into.importNode(n, true)), has = (id) => body.some((n) => n.id === id || n.querySelector(`[id="${CSS.escape(id)}"]`));
  for (const a of body.flatMap((n) => [...n.querySelectorAll('a.tm[href^="#"]')])) {
    const id = a.getAttribute('href').slice(1), note = doc.getElementById(id);
    if (note?.matches('details') && !has(id)) body.push(into.importNode(note, true));
  }
  for (const n of body) {
    for (const a of n.querySelectorAll('a[href]')) {
      const href = a.getAttribute('href');
      if (href[0] === '#') { if (has(href.slice(1))) continue; a.setAttribute('href', `../${page}.html${href}`); }
      else if (!/^[a-z]+:|^\//i.test(href)) a.setAttribute('href', `../${href}`);
      a.target = '_blank'; a.rel = 'noopener';
    }
    for (const img of n.querySelectorAll('img[src]')) if (!/^[a-z]+:|^\//i.test(img.getAttribute('src'))) img.setAttribute('src', `../${img.getAttribute('src')}`);
  }
  return body;
}
