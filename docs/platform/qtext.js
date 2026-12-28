// 題庫是純文字，數學記號照打：√（…）或 √2、p^k、d_k、10⁶。這裡換成真的根號與上下標，規則和課文頁的小測一樣（內容站 app.js 的 put）；
// 那邊改了規則，這裡要跟著改。pass^k 是指標的名字，不換；order_id 這種程式名稱也不換。
const MARK = /√|([0-9)）]|(?:^|[^A-Za-z])[A-Za-z])\^([A-Za-z0-9]+)|(^|[^A-Za-z0-9_])([A-Za-z])_([A-Za-z]{1,2}|[0-9])(?![A-Za-z0-9_])|[\u2070\u00b9\u00b2\u00b3\u2074-\u2079\u207b\u207f\u1d40]+/g;
const UP = '\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079\u207b\u207f\u1d40', FLAT = '0123456789\u2212nT';

// 切成 [種類, 內容]：text、sup、sub、root。root 的內容可能是 [字, 下標]。
export function parts(text) {
  const out = [], put = (kind, v) => { if (v?.length) out.push([kind, v]); }, re = new RegExp(MARK);
  let from = 0, m;
  while ((m = re.exec(text))) {
    if (m[0] === '√') {
      const i = m.index, open = text[i + 1];
      let end, inner;
      if (open === '（' || open === '(') {
        let depth = 0;
        for (end = i + 1; end < text.length; end++) {
          if ('（('.includes(text[end])) depth++;
          else if ('）)'.includes(text[end]) && --depth === 0) break;
        }
        inner = text.slice(i + 2, end).replace(/（/g, '(').replace(/）/g, ')').replace(/ *\/ */g, ' / ');
        end++;
      } else {
        inner = /^[A-Za-z0-9._]+/.exec(text.slice(i + 1))?.[0] ?? '';
        end = i + 1 + inner.length;
      }
      if (!inner || end > text.length) continue;
      const s = /^([A-Za-z])_([A-Za-z]{1,2}|[0-9])$/.exec(inner);
      put('text', text.slice(from, i));
      put('root', s ? [s[1], s[2]] : inner);
      from = re.lastIndex = end;
    } else if (m[2]) {
      put('text', text.slice(from, m.index) + m[1]); put('sup', m[2]); from = re.lastIndex;
    } else if (m[5]) {
      put('text', text.slice(from, m.index) + m[3] + m[4]); put('sub', m[5]); from = re.lastIndex;
    } else if (/[^\u00b9\u00b2\u00b3]/.test(m[0])) {
      put('text', text.slice(from, m.index)); put('sup', [...m[0]].map((c) => FLAT[UP.indexOf(c)]).join('')); from = re.lastIndex;
    }
  }
  put('text', text.slice(from));
  return out;
}

const ml = (tag, ...kids) => { const n = document.createElementNS('http://www.w3.org/1998/Math/MathML', tag); n.append(...kids); return n; };
export function put(n, text) {
  for (const [kind, v] of parts(text)) {
    if (kind === 'text') n.append(v);
    else if (kind === 'root') n.append(ml('math', ml('msqrt', Array.isArray(v) ? ml('msub', ml('mi', v[0]), ml('mi', v[1])) : ml('mtext', v))));
    else n.append(Object.assign(document.createElement(kind), { textContent: v }));
  }
  return n;
}

// 翻轉題的第二題只換了一個條件：找出換掉的那幾個子句，回傳 [前面, 換掉的, 後面]。
export function changed(was, now) {
  const stop = /[，。；：？！、]/, max = Math.min(was.length, now.length);
  let a = 0, b = 0;
  while (a < max && was[a] === now[a]) a++;
  while (b < max - a && was.at(-1 - b) === now.at(-1 - b)) b++;
  let end = now.length - b;
  while (a > 0 && !stop.test(now[a - 1])) a--;
  while (end < now.length && !stop.test(now[end])) end++;
  return [now.slice(0, a), now.slice(a, end), now.slice(end)];
}
