#!/usr/bin/env python3
"""逐步圖（STYLE_ARTICLE 6〈逐步圖〉）：把一張手繪的 SVG 標成一步一步出現，不重畫。

  steps.py list  docs/l05.html 9             那張圖（頁面裡 figure.diagram 的序號，從 0）的最上層元素，一行一個，前面是序號
  steps.py apply docs/l05.html 9 spec.json   照 spec 標 data-s、加控制列（div.calc）、需要時在頁尾載入 calc.js
  steps.py check docs/l05.html               每張逐步圖：步數、句子、滑桿三邊對得上（verify.sh 會跑）

spec.json：
  {"id": "l5-lease",                         控制列裡 input 的 id 前綴，全頁不能重複
   "h": "按播放，看 lease 怎麼換手",            控制列第一行（要讀者看什麼）
   "steps": [[10, 11], [12, 13], …],         第 1 步、第 2 步…各出現哪些元素（list 印的序號；可寫 "10-13"）；沒列到的從頭就在
   "says": ["開場…", "第 1 步…", …],          每一步一句完整的話，比 steps 多一句（第 0 句是開場）
   "until": {"20": 4, "21-22": 4},           選填：只在中間幾步出現的元素（到第 4 步消失）。原始碼裡加 display="none"，完整的圖看不到它
   "hide": [11, 12],                         選填：還沒走到時完全不顯示，不留淡影（同一個位置先放著 until 的字時用）
   "caption": "…"}                           選填：換掉 figcaption（過程搬進 says 之後，圖說只留來源與假設）

時間軸圖（Gantt、時序：播放頭由左掃到右，長條跟著長出來）用 "sweep" 取代 "steps"：
  {"id": …, "h": …,
   "sweep": {"els": ["10-30"],               跟著播放頭露出來的元素
             "at": {"31": 8, "32-33": 12},   到某個時間才出現的元素（標籤、結論）
             "t0": 0, "t1": 12, "step": 0.05, "x0": 148, "x1": 796,   滑桿的範圍，和它對到 viewBox 的哪兩個 x
             "y0": 40, "y1": 300,            播放頭的上下端
             "label": "第幾步", "fmt": "第 {t} 步", "dp": 0},
   "says": [[0, "開場…"], [2, "…"], …, [12, "最後一句"]]}      每個事件：時間、一句話；第一個是 t0，最後一個是 t1

為什麼：時序圖、協定往返、一圈一圈的 loop，靜態圖要配「先…然後…」的文字才讀得懂。逐步圖讓讀者自己按下一步，
每一步只多一組元素和一句話。HTML 裡的 SVG 還是完整的圖（最後一步），沒有 JS、審查包、check_diagrams 讀的都是它。
再跑一次 apply 會先拿掉舊的標記，所以改 spec 重跑就好。
"""
import html as H
import json
import re
import sys
from pathlib import Path

FIG = re.compile(r'<figure class="diagram[^"]*"[^>]*>.*?</figure>', re.S)
TAG = re.compile(r'<(/?)([a-zA-Z][\w:-]*)((?:"[^"]*"|\'[^\']*\'|[^>"\'])*?)(/?)>', re.S)


def top_elements(body):
    """[(start, end, tag)] of the top-level elements of an SVG body, <defs> left out."""
    out, depth, start, tag0 = [], 0, None, None
    for m in TAG.finditer(body):
        close, tag, _, selfc = m.group(1), m.group(2), m.group(3), m.group(4)
        if close:
            depth -= 1
            if depth == 0:
                out.append((start, m.end(), tag0))
        else:
            if depth == 0:
                start, tag0 = m.start(), tag
            if selfc:
                if depth == 0:
                    out.append((start, m.end(), tag0))
            else:
                depth += 1
    return [e for e in out if e[2] != 'defs']


def svg_parts(fig):
    m = re.search(r'(<svg\b[^>]*>)(.*?)(</svg>)', fig, re.S)
    if not m:
        sys.exit('這張圖沒有 inline SVG')
    return m.start(2), m.end(2), m.group(2)


def text_of(s):
    return re.sub(r'\s+', ' ', H.unescape(re.sub(r'<[^>]+>', '', s))).strip()


def expand(group):
    out = []
    for g in group:
        if isinstance(g, int):
            out.append(g)
        else:
            a, _, b = str(g).partition('-')
            out.extend(range(int(a), int(b or a) + 1))
    return out


def strip_steps(fig):
    head, tail = fig_svg_only(fig)
    # display="none" 寫在 tag 的最後一個屬性：calc.js 拿掉再加回去時，屬性的順序才和原始碼一樣
    head = re.sub(r'(<[a-zA-Z][^>]*?\sdata-e="\d+"[^>]*?) display="none"(\s*/?>)', r'\1\2', head)
    head = re.sub(r'\s+data-e="\d+"', '', head)
    head = re.sub(r'\s+data-(?:s|sw|at)="[\d.]*"', '', head)
    head = head.replace(' data-ghost="0"', '')
    fig = head + tail
    fig = re.sub(r'\n?[ \t]*<div class="calc"[^>]*>.*?\n[ \t]*</div>(?=\s*<figcaption|\s*</figure>)', '', fig, flags=re.S)
    return re.sub(r'<figure class="diagram" data-calc="(?:steps|sweep)">', '<figure class="diagram">', fig)


def fig_svg_only(fig):
    """(everything up to </svg>, the rest): data-s is only removed inside the SVG, the says keep theirs until dropped."""
    i = fig.index('</svg>')
    return fig[:i], fig[i:]


CALC = '''{ind}<div class="calc"{attrs} hidden>
{ind}  <div class="calc-h">{h}</div>
{ind}  <div class="calc-play">
{ind}    <button type="button" class="calc-btn calc-btn-main" data-act="play">▶ 播放</button>
{ind}    <button type="button" class="calc-btn" data-act="step">下一步 ›</button>
{ind}  </div>
{ind}  <div class="calc-row">
{ind}    <label for="{id}-t">{label}</label>
{ind}    <input type="range" id="{id}-t" min="{t0}" max="{n}" step="{step}" value="{n}" data-k="t">
{ind}    <output for="{id}-t" data-v="t">{read}</output>
{ind}  </div>
{ind}  <div class="calc-says" hidden>
{says}
{ind}  </div>
{ind}  <div class="calc-foot">
{ind}    <output class="calc-out" aria-live="polite">{last}</output>
{ind}    <button type="button" class="calc-reset" disabled>回到完整的圖</button>
{ind}  </div>
{ind}</div>
'''


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    cmd, P = sys.argv[1], Path(sys.argv[2])
    s = P.read_text(encoding='utf8')
    figs = list(FIG.finditer(s))
    if cmd == 'check':
        bad = 0
        for n, m in enumerate(figs):
            f = m.group(0)
            if 'data-calc="sweep"' in f:
                says = re.findall(r'<span data-s="([\d.]+)">(.*?)</span>', f, re.S)
                mn, mx = re.search(r'<input[^>]*min="([\d.]+)"[^>]*max="([\d.]+)"[^>]*data-k="t"', f).groups()
                out = re.search(r'<output class="calc-out"[^>]*>(.*?)</output>', f, re.S)
                errs = []
                if not says or float(says[0][0]) != float(mn) or float(says[-1][0]) != float(mx):
                    errs.append(f'calc-says 的第一句要在 {mn}、最後一句要在 {mx}')
                elif text_of(out.group(1)) != text_of(says[-1][1]):
                    errs.append('calc-out 的預設文字要和最後一句一樣')
                if 'data-sw=' not in f:
                    errs.append('SVG 裡沒有 data-sw 的元素')
                if 'src="calc.js"' not in s:
                    errs.append('頁尾沒有載入 calc.js')
                for e in errs:
                    bad += 1
                    print(f'FAIL {P.name} fig{n}：{e}')
                continue
            if 'data-calc="steps"' not in f:
                continue
            mx = re.search(r'data-k="t"', f) and re.search(r'<input[^>]*max="(\d+)"[^>]*data-k="t"', f)
            N = int(mx.group(1)) if mx else -1
            a, b, body = svg_parts(f)
            used = sorted({int(v) for v in re.findall(r'data-s="(\d+)"', body)})
            says = re.findall(r'<span data-s="(\d+)">(.*?)</span>', f, re.S)
            out = re.search(r'<output class="calc-out"[^>]*>(.*?)</output>', f, re.S)
            errs = []
            if used != list(range(1, N + 1)):
                errs.append(f'SVG 裡的 data-s 是 {used}，滑桿的 max 是 {N}')
            if [int(k) for k, _ in says] != list(range(0, N + 1)):
                errs.append(f'calc-says 要有第 0 到第 {N} 句')
            elif out and text_of(out.group(1)) != text_of(says[-1][1]):
                errs.append('calc-out 的預設文字要和最後一句一樣')
            if 'src="calc.js"' not in s:
                errs.append('頁尾沒有載入 calc.js')
            for e in errs:
                bad += 1
                print(f'FAIL {P.name} fig{n}：{e}')
        print('OK' if not bad else f'{bad} 個問題')
        sys.exit(1 if bad else 0)
    n = int(sys.argv[3])
    m = figs[n]
    fig = m.group(0)
    if cmd == 'list':
        a, b, body = svg_parts(strip_steps(fig))
        for k, (x, y, tag) in enumerate(top_elements(body)):
            el = body[x:y]
            cls = re.search(r'class="([^"]*)"', el)
            pos = re.search(r'\b(?:x|d|cx|points)="([^"]{0,28})', el)
            print(f'{k:>3} {tag:<7} {(cls.group(1) if cls else ""):<22} {(pos.group(1) if pos else ""):<28} {text_of(el)[:60]}')
        return
    if cmd != 'apply':
        sys.exit(__doc__)
    spec = json.loads(Path(sys.argv[4]).read_text(encoding='utf8'))
    sw = spec.get('sweep')
    new = strip_steps(fig)
    a, b, body = svg_parts(new)
    els = top_elements(body)
    where = {}

    def put(i, attr):
        if i in where:
            sys.exit(f'元素 {i} 標了兩次：{where[i]}、{attr}')
        if not 0 <= i < len(els):
            sys.exit(f'沒有元素 {i}（這張圖有 {len(els)} 個）')
        where[i] = attr
    if sw:
        says = [t for _, t in spec['says']]
        for i in expand(sw['els']):
            put(i, 'data-sw=""')
        for key, t in (sw.get('at') or {}).items():
            for i in expand([key]):
                put(i, f'data-at="{t}"')
    else:
        steps, says = [expand(g) for g in spec['steps']], spec['says']
        if len(says) != len(steps) + 1:
            sys.exit(f'says 要比 steps 多一句（開場）：steps {len(steps)}、says {len(says)}')
        for k, g in enumerate(steps, 1):
            for i in g:
                put(i, f'data-s="{k}"')
        for i in expand(spec.get('hide') or []):
            # 還沒走到時完全不顯示（預設留一層淡影）：同一個位置有只在中間幾步出現的字時用
            where[i] += ' data-ghost="0"'
        for key, e in (spec.get('until') or {}).items():
            for i in expand([key]):
                if i not in where:
                    sys.exit(f'until 的元素 {i} 要先列在某一步的 steps 裡')
                where[i] += f' data-e="{e}"'
    out, last = [], 0
    for i, (x, y, tag) in enumerate(els):
        out.append(body[last:x])
        el = body[x:y]
        if i in where:
            el = re.sub(r'^<' + re.escape(tag), f'<{tag} {where[i]}', el, count=1)
            if 'data-e=' in where[i]:
                el = re.sub(r'(\s*/?>)', r' display="none"\1', el, count=1)
        out.append(el)
        last = y
    out.append(body[last:])
    new = new[:a] + ''.join(out) + new[b:]
    kind = 'sweep' if sw else 'steps'
    new = new.replace('<figure class="diagram">', f'<figure class="diagram" data-calc="{kind}">', 1)
    if f'data-calc="{kind}"' not in new:
        sys.exit('figure 的開頭不是 <figure class="diagram">（已經是別種互動圖？）')
    cap = re.search(r'\n([ \t]*)<figcaption>.*?</figcaption>', new, re.S)
    ind = cap.group(1) if cap else '              '
    if sw:
        N, dp = sw['t1'], sw.get('dp', 0)
        lines = '\n'.join(f'{ind}    <span data-s="{t}">{x}</span>' for t, x in spec['says'])
        attrs = ''.join(f' data-{k}="{sw[k]}"' for k in ('x0', 'x1', 'y0', 'y1', 'fmt', 'dp', 'speed', 'hold') if k in sw)
        calc = CALC.format(ind=ind, h=spec['h'], id=spec['id'], n=N, says=lines, last=says[-1], attrs=attrs, t0=sw.get('t0', 0),
                           step=sw.get('step', 0.05), label=sw.get('label', '時間'), read=sw.get('fmt', '{t}').replace('{t}', f'{N:.{dp}f}'))
        calc = calc.replace('回到完整的圖', '回到最後')
    else:
        N = len(steps)
        lines = '\n'.join(f'{ind}    <span data-s="{k}">{t}</span>' for k, t in enumerate(says))
        hold = f' data-hold="{spec["hold"]}"' if spec.get('hold') else ''
        calc = CALC.format(ind=ind, h=spec['h'], id=spec['id'], n=N, says=lines, last=says[-1], attrs=hold, t0=0, step=1,
                           label='走到第幾步', read=f'第 {N} 步，共 {N} 步')
    if cap:
        capnew = f'<figcaption>{spec["caption"]}</figcaption>' if spec.get('caption') else new[cap.start() + 1 + len(ind):cap.end()]
        new = new[:cap.start()] + '\n' + calc + ind + capnew + new[cap.end():]
    else:
        new = new.replace('</figure>', calc + '</figure>')
    s = s[:m.start()] + new + s[m.end():]
    if 'src="calc.js"' not in s:
        if '<script src="code.js"></script>' not in s:
            sys.exit('頁尾找不到 code.js，手動加 <script src="calc.js"></script>')
        s = s.replace('<script src="code.js"></script>', '<script src="code.js"></script>\n<script src="calc.js"></script>', 1)
    P.write_text(s, encoding='utf8')
    print(f'{P.name} fig{n}：{kind}，{len(says) - 1} 步，{len(where)} 個元素標了，{len(els) - len(where)} 個從頭就在')


if __name__ == '__main__':
    main()
