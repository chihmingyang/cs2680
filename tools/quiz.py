#!/usr/bin/env python3
"""題庫（knowledge section 小測與整合題）：檢查、出卷、對定位、彙整。設計見 guide/QUIZ.md。

題庫放在頁面裡：<script type="application/json" id="quiz">…</script>（在 </main> 之後）。
app.js 讀它，在每一節後面放小測、在範圍最後一章後面放整合題。審查包與 page_text 都會去掉 <script>，
所以作答的 agent 看不到答案。

  python3 -I tools/quiz.py init docs/l07.html               # 新題庫：從頁面的小節產生節的骨架，寫進頁面（已有題庫就不動）
  python3 -I tools/quiz.py spec docs/l07.html [i1 i2 …] > spec.md   # 給列觀念的 agent：讀者文字依節分組，不含 tldr 與題目
  python3 -I tools/quiz.py merge docs/l07.html part.json …  # 把 subagent 寫的 points／unit／integration 併進頁面的題庫
  python3 -I tools/quiz.py patch docs/l06.html part.json …  # 改既有的題，只動寫到的欄位（加圖、改字）；選項順序不變
  python3 -I tools/quiz.py check docs/l06.html              # 題庫和頁面對得上嗎（verify.sh 會跑）
  python3 -I tools/quiz.py units docs/l06.html              # 每個單位屬於哪一節（除錯用）
  python3 -I tools/quiz.py exam docs/l06.html [k14b …] > exam.md   # 作答包：讀者文字＋題目，不含答案；列題號就只出那幾題
        # exam、closed、grade 後面列的可以是題號（k14b）、節（k14：那一節的題）或章（i3：那一章的題、放在那一章後的整合題）
  python3 -I tools/quiz.py coverage docs/l06.html          # 每一節的觀念（points）各被哪幾題測到；沒測到的標出來
  python3 -I tools/quiz.py flipshow docs/l06.html [k4 …]                     # 翻轉題給人看的版本：兩個題幹對著看，標出哪個選項在哪一題是答案
  python3 -I tools/quiz.py flippack docs/l06.html [k4 …] > flippack.md   # 翻轉題的審題包：文章＋翻轉題（順序打散、不標哪兩題一組），審題者選第一名、第二名，指出分不出高下的題
  python3 -I tools/quiz.py flipcheck docs/l06.html r1.json r2.json r3.json   # 彙整審題者：全部選到正確選項、沒有人說第二名也會贏才算過
  python3 -I tools/quiz.py closed docs/l06.html > closed.md   # 閉卷：只有選擇題、不給文章；閉卷也答對的題沒在測文章
  python3 -I tools/quiz.py closedcheck docs/l06.html closed.json   # 列出閉卷答對而且有把握的題
  python3 -I tools/quiz.py readpack docs/l06.html [k3a …] > readpack.md   # 題目的可讀性審查包：只有題幹和選項，審查者重述每題在問什麼
  python3 -I tools/quiz.py expertpack docs/l06.html [k3a k4 i2 …] > expertpack.md   # 懂行審題的審題包：題幹、選項、正解、解說，沒有文章；審題者拿現實對答案、讀解說
  python3 -I tools/quiz.py expertcheck docs/l06.html r1.json [r2.json …]   # 彙整懂行審題：列出 BLOCK 與存疑的題、沒審到的題
  python3 -I tools/quiz.py motivepack docs/l06.html [k3a k4 i2 …] > motivepack.md   # 動機審題的審題包：題幹、選項、哪個是正解，沒有解說、沒有文章；審題者扮沒學過這個方法的讀者
  python3 -I tools/quiz.py motivecheck docs/l06.html r1.json [r2.json …]   # 彙整動機審題：列出 BLOCK 和有 NIT 的題、沒審到的題
  python3 -I tools/quiz.py guesspack docs/l06.html [k3a k4 i2 …] > guesspack.md   # 猜題審題的審題包：只有選圖題，題幹、圖的資料、哪個是正解；配 quiz_figs.py --pics 的截圖一起看
  python3 -I tools/quiz.py guesscheck docs/l06.html r1.json [r2.json …]   # 彙整猜題審題：列出 BLOCK 和有 NIT 的題、沒審到的題
  python3 -I tools/quiz.py grade docs/l06.html answers.json [k1b k14b …] > judge.md
        # 對定位（程式判斷），並產出評分包給評分的 agent；後面列題號就只評那幾題（改了 key 之後重評）
  python3 -I tools/quiz.py report docs/l06.html answers.json verdicts.json [更多 answers verdicts 對]
        # 彙整：每題過不過、每一節的結果；給兩組以上就比較各次是否一致

作答的 answers.json：{"k1a": {"choice": "C", "cite": ["#i1 ¶1"]}, "k1b": {"answer": "…", "cite": [...]}, …}
評分的 verdicts.json：{"k1b": {"points": [1, 0], "why": "…"}, …}（只有問答題；points 對應題目的 key，1 是答到且引用的文字支持）

一題「過」＝內容對＋定位對（程式判斷：unit 題至少有一個定位落在它那一節；整合題在它列的每一節各至少一個定位）。
內容對：選擇題（kind choice）由程式比對選項；問答題（apply 與整合題）由評分 agent 逐要點判斷。
作答包裡的選擇題，最後都多一個「文章沒寫，答不出來」：文章不夠時要選它，刪掉內容後題目才會轉紅。
"""
import json
import random
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from review_pack import Node, by_id, parse, tldr_of, units_of  # noqa: E402

SENT = re.compile(r"⟦(k\d+)⟧")
KINDS = {"recall": "回想", "apply": "應用", "choice": "選擇"}
NOT_IN_TEXT = "文章沒寫，答不出來"
NUM_ONLY = re.compile(r"^\s*(?:約|大約|不到|超過|將近)?\s*[\d.,]+\s*(?:%|％|倍|步|次|個|題|成|分|秒|分鐘|小時|美元|token)?\s*(?:左右|以上|以下)?\s*$")
LETTERS = "ABCDEFGH"
# 小測的題幹不指文章、章、圖表（QUIZ.md〈小測的題幹不指文章〉）。「規格表上」「地圖上」是題目自己的情境，不算。
UNIT_CITE = re.compile(r"本文|本章|本節|這一章|這一節|照文章|這篇文章|文章(?:說|寫|裡|中|提到|舉)|取捨表|現況表|〈查閱〉"
                       r"|第\s*\d+(?:\s*[、和與到–\-]\s*\d+)*\s*章|(?<!地)圖上|(?<!規格)表上")
# 選項、解說、答案要點指到圖，這一題自己卻沒有圖（2026-12-30）。課文頁上那張圖在附近，章考試和連續模式裡看不到。
FIG_CITE = re.compile(r"(?<!第)圖\s*\d+|(?<![地意藍構])圖(?:上|裡|中)(?!學)|[上下左右這那]圖|[這那]張圖")
# 錯選項的解說只說「文章沒提」：讀者選了它，學不到它為什麼輸（2026-12-25，QUIZ.md〈翻轉題〉）。
# 2026-12-29 加寬：「本章說的正好相反」「本文對加權平均的質疑在…」第一版沒抓到，是懂行審題的人抓到的（L7 k10a、k14a）。
WHY_TOLD = re.compile(r"(?:本文|本章|本節|這一章|這一節|這篇文章|文章|正文)"
                      r"(?:說|講的|寫的|指出|主張|認為|的(?:說法|判斷|結論|立場)|對[^，。；：]{1,20}的(?:質疑|看法|判斷|批評|說法))")
WHY_CITE = re.compile(r"(?:文章|本文|本章|本堂|這一章|這一堂|正文)[^。；]{0,12}(?:沒提|沒有提|沒說|沒有說|沒寫|沒有寫|沒拿|沒有這樣|沒給|沒有給|不是這個|的理由|沒有講|沒講|沒把|沒有把)"
                      # 拿「文章講的是別的」當理由，也是一樣：讀者還是不知道這個選項輸在哪裡
                      r"|(?:文章|本文|本章|本堂|這一章|這一堂|正文)[^。；，]{0,10}(?:沒有(?:這|介紹|列|要你|訂)|講的不是|說的不是|的做法不是|的分界不是|分的不是|給的原因|說的欄位)"
                      r"|不是(?:本文|文章|正文)(?:給|說|寫|列|要|的)")
_NUMTOK = re.compile(r"[\d.,]*\d\s*(?:%|％)?")


def num_skeleton(t):
    """選項去掉數字之後剩下的字。三個選項的骨架一樣、只有數字不同，就是在考記不記得那個數字。"""
    return re.sub(r"\s+", "", _NUMTOK.sub("#", t))


def shown(u):
    """Choices in the order the exam packets show them: shuffled with the question id as seed,
    like the page shuffles them, so the bank's order (where writers tend to put the key) leaks nothing.
    Same id → same order, so grading can map letters back."""
    cs = list(u["choices"])
    random.Random(u["id"]).shuffle(cs)
    return cs


FIG_NEED = {"lanes": ("rows", "to"), "bars": ("rows",), "strip": ("rows",), "line": ("x", "y", "series"), "dots": ("x", "rows"),
            "cols": ("v",), "grid": ("rows",), "table": ("head", "rows"), "log": ("rows",), "graph": ("nodes",)}


def fig_text(f):
    """圖的文字版：螢幕報讀器和只讀得到文字的 agent 用。表和紀錄直接印內容，其他印 alt；沒有 alt 的（選圖題的選項圖）印資料。"""
    if f["type"] == "table":
        return "表：" + "；".join("｜".join(str(c) for c in r) for r in [f["head"]] + f["rows"]) + (f'（{f["note"]}）' if f.get("note") else "")
    if f["type"] == "log":
        return "紀錄：" + " ⏎ ".join(f["rows"]) + (f'（{f["note"]}）' if f.get("note") else "")
    if f.get("alt"):
        return "圖：" + f["alt"]
    # 選圖題的選項圖沒有 alt（2026-12-29）：印圖的資料。原本印成空的〔圖：〕，只讀得到文字的審題者沒辦法判是哪一張圖。
    data = {k: v for k, v in f.items() if k not in ("type", "alt")}
    return f'圖（{f["type"]}）的資料：' + json.dumps(data, ensure_ascii=False, separators=(",", ":"))


def ask(u):
    """題幹，加上圖的文字版（QUIZ.md〈圖表題〉）。給 agent 的每一種包都用這個，不然它看不到圖。"""
    return u["q"] + (f'\n    〔{fig_text(u["fig"])}〕' if u.get("fig") else "")


CODE_LANGS = ("shell", "sh", "py", "js", "json", "yaml", "md", "diff", "text")      # code.js 認得的


def check_code(f):
    """log 圖的 code：[[從, 到, 語言, 1], …]，哪幾列畫成 snippet（2026-12-30）。列號從 0 起算，含頭尾，照順序、不重疊。"""
    if "code" not in f:
        return []
    if f["type"] != "log" or not f["code"]:
        return ["code 只能放在 log 圖，而且不能是空的"]
    errs, last = [], -1
    for c in f["code"]:
        if len(c) not in (3, 4) or not (last < c[0] <= c[1] < len(f["rows"])):
            errs.append(f"code 的 {c} 不對：要是 [從, 到, 語言] 或 [從, 到, 語言, 1]，照順序、不重疊、不超過列數")
            break
        if c[2] not in CODE_LANGS:
            errs.append(f"code 的語言（{c[2]}）不認得，只有 {'、'.join(CODE_LANGS)}")
        if len(c) == 4 and c[0] == c[1]:
            errs.append(f"code 的 {c} 只有檔名、沒有內容")
        last = c[1]
    return errs


def fig_strings(o):
    """圖的資料裡所有看得到的字。"""
    if isinstance(o, str):
        return [o]
    return [s for x in (o.values() if isinstance(o, dict) else o if isinstance(o, list) else []) for s in fig_strings(x)]


def check_fig(u):
    """圖表題（2026-12-28 James：「思考放入圖表選擇題」）：格式對不對、文字版有沒有寫、圖有沒有把答案寫出來。"""
    errs, cs = [], u.get("choices") or []
    pics = [c for c in cs if c.get("fig")]
    for f, who in [(u.get("fig"), "")] + [(c["fig"], f'選項「{c.get("t", "")[:12]}」') for c in pics]:
        if not f:
            continue
        need = FIG_NEED.get(f.get("type"))
        if need is None:
            errs.append(f'{u["id"]}{who}：圖的 type（{f.get("type")}）不認得，只有 {"、".join(FIG_NEED)}')
            continue
        lost = [k for k in need if f.get(k) in (None, [], "")]
        if lost:
            errs.append(f'{u["id"]}{who}：{f["type"]} 圖缺 {"、".join(lost)}')
        if not who and f["type"] not in ("table", "log") and len(f.get("alt", "")) < 20:
            errs.append(f'{u["id"]}：圖要寫 alt（把看得到的事實講一遍，不寫結論）')
        errs += [f'{u["id"]}{who}：{e}' for e in check_code(f)]
        kinds = 3 if f["type"] in ("lanes", "line", "cols") else 4
        if len(f.get("kinds") or f.get("series") or []) > kinds:
            errs.append(f'{u["id"]}{who}：一張圖最多分 {kinds} 種，再多就分不出來')
    if pics and len(pics) != len(cs):
        errs.append(f'{u["id"]}：選圖題的每個選項都要有圖')
    if pics and len({json.dumps(c["fig"], sort_keys=True) for c in pics}) != len(pics):
        errs.append(f'{u["id"]}：有兩個選項的圖一樣')
    if pics and "遮圖作答" in str(u.get("closed_ok")):
        errs.append(f'{u["id"]}：選圖題不做遮圖作答（沒有圖就沒有選項），closed_ok 不能寫它驗過；好不好猜看猜題審題')
    if pics and u.get("fig"):
        errs.append(f'{u["id"]}：圖放題幹或放選項，擇一')
    # 圖上的名字和選項的代號撞名：三個 request 叫 A、B、C，三個選項也叫 A、B、C，讀者會以為 Request A 是選項 A 的結果（2026-12-30，l13b k11b，兩個看圖的人都指出來）
    names = {m for f in [u.get("fig")] + [c["fig"] for c in pics] if f and f.get("type") != "log"
             for s in fig_strings({k: v for k, v in f.items() if k != "alt"}) for m in re.findall(r"(?<![A-Za-z0-9])[A-H](?![A-Za-z0-9])", s)}
    if len(cs) >= 3 and names == set(LETTERS[:len(cs)]):
        errs.append(f'{u["id"]}：圖上的名字剛好是 {"、".join(sorted(names))}，和選項的代號一樣，改成甲、乙、丙')
    return errs


def key_letter(u):
    return LETTERS[next(i for i, c in enumerate(shown(u)) if c.get("ok"))]


def load(path):
    src = Path(path).read_text(encoding="utf-8")
    m = re.search(r'<script type="application/json" id="quiz">(.*?)</script>', src, re.S)
    if not m:
        return src, None
    return src, json.loads(m.group(1))


def picker(q, only):
    """Select questions by question id (k14b), section id (k14) or chapter id (i3)."""
    if not only:
        return lambda x: True
    ch = {s_["id"]: s_["from"].split("-")[0] for s_ in q["sections"]}
    last = q["scope"][-1] if q.get("scope") else None

    def ok(x):
        if x["id"] in only:
            return True
        ks = x["ks"] if isinstance(x["ks"], list) else [x["ks"]]
        if any(k in only for k in ks):
            return True
        if isinstance(x["ks"], str):
            return ch.get(x["ks"]) in only
        return x.get("after", last) in only
    return ok


def chapter_of(root, el):
    n = el
    while n is not None and not (n.tag == "div" and "idea" in n.cls()):
        n = n.parent
    return n


def flip_groups(q):
    """{flip id: [(index in unit, question), …]} in page order."""
    out = {}
    for i, u in enumerate(q["unit"]):
        if u.get("flip"):
            out.setdefault(u["flip"], []).append((i, u))
    return out


def right_text(u):
    return next((c["t"] for c in u.get("choices") or [] if c.get("ok")), None)


def check_flips(q):
    """翻轉題（2026-12-25 James：「題目要更有鑑別度…好像這樣跟那樣都對，但怎麼樣才是真正這章的核心重點」）。
    一組兩題，選項一字不差，只換題幹的一個條件。多數組的答案會跟著換；少數組換的是看起來重要、其實不影響判斷的條件，
    答案不變（第二題加 "same": "理由"），不然讀者學到「第二題一定換答案」就少一個選項要想。
    重點節至少一組；真的寫不出來的節加 "no_flip": "理由"。"""
    errs, groups, same, has = [], flip_groups(q), 0, set()
    for fid, g in groups.items():
        if len(g) != 2:
            errs.append(f"翻轉題 {fid}：一組要剛好兩題（現在 {len(g)} 題）")
            continue
        (i, a), (j, b) = g
        has.add(a["ks"])
        name = f'{a["id"]}／{b["id"]}'
        if a["ks"] != b["ks"]:
            errs.append(f"翻轉題 {name}：兩題要在同一節")
        elif j != i + 1:
            errs.append(f"翻轉題 {name}：兩題要排在一起")
        if a.get("kind") != "choice" or b.get("kind") != "choice":
            errs.append(f"翻轉題 {name}：兩題都要是選擇題")
            continue
        if {c["t"] for c in a["choices"]} != {c["t"] for c in b["choices"]}:
            errs.append(f"翻轉題 {name}：兩題的選項要一字不差，只換題幹的條件")
        if a["q"] == b["q"] and a.get("fig") == b.get("fig"):
            errs.append(f"翻轉題 {name}：兩題的題幹一樣（圖也一樣）")
        if a["q"] != b["q"] and a.get("fig") != b.get("fig"):
            errs.append(f"翻轉題 {name}：字和圖都換了；只換一個條件，換圖就不換字")
        if right_text(a) == right_text(b):
            same += 1
            if not b.get("same"):
                errs.append(f'翻轉題 {name}：兩題的答案一樣；是故意的就在第二題加 "same": "換掉的條件為什麼不影響判斷"')
        elif b.get("same"):
            errs.append(f"翻轉題 {name}：答案換了，第二題的 same 要拿掉")
    n = len(groups)
    if n >= 4 and not 1 <= same <= n // 2:
        errs.append(f"翻轉題 {n} 組，答案不變的有 {same} 組：至少 1 組、最多一半，不然第二題的答案猜得到")
    for s_ in q["sections"]:
        if s_.get("core") and s_["id"] not in has and not s_.get("no_flip"):
            errs.append(f'{s_["id"]}（{s_["title"]}）是重點觀念：至少一組翻轉題（QUIZ.md〈翻轉題〉；真的寫不出來就在這一節加 "no_flip": "理由"）')
        if s_.get("no_flip") and s_["id"] in has:
            errs.append(f'{s_["id"]}：有翻轉題了，no_flip 要拿掉')
    return errs


def check_adaptive(q, path):
    """級別與追問（QUIZ.md〈級別與追問〉，2026-12-28，樣品 L6）。題庫標了 "adaptive": true 才檢查：
    每題選擇題有 level（1 回想、2 情境、3 翻轉題），每個錯的選項有 back：false（錯在這一節自己），
    或選它的人少了的前置——指定的一題（同一堂寫題號 "k1p"，別堂寫 "l02.k6a"）、同一堂的節（"k1"），
    或 dag.json 上的觀念（"agent-loop"）。同一堂的要排在這一題之前。"""
    if not q.get("adaptive"):
        return []
    errs = []
    order = {s_["id"]: i for i, s_ in enumerate(q["sections"])}
    mine = {u["id"]: u for u in q["unit"] if u.get("choices")}
    docs = Path(path).parent
    dag = docs / "dag.json"
    nodes = {n["id"] for n in json.loads(dag.read_text(encoding="utf-8"))["nodes"]} if dag.exists() else set()
    banks = {}

    def other(page):
        if page not in banks:
            f = docs / f"{page}.html"
            oq = load(f)[1] if f.exists() else None
            banks[page] = {u["id"] for u in oq["unit"] if u.get("choices")} if oq else None
        return banks[page]

    for u in q["unit"]:
        if u.get("kind") != "choice":
            continue
        lv = u.get("level")
        if lv not in (1, 2, 3):
            errs.append(f'{u["id"]}：缺 level（1 回想、2 情境、3 翻轉題；QUIZ.md〈級別與追問〉）')
        elif (lv == 3) != bool(u.get("flip")):
            errs.append(f'{u["id"]}：level 3 留給翻轉題，翻轉題都是 3')
        here = order.get(u["ks"], -1)
        for i, c in enumerate(u.get("choices") or []):
            who = f'{u["id"]} 第 {i + 1} 個選項'
            if c.get("ok"):
                if "back" in c:
                    errs.append(f'{u["id"]}：正確選項不標 back')
                continue
            bk = c.get("back", None)
            if bk is False:
                continue
            if not isinstance(bk, str):
                errs.append(f'{who}：缺 back。選它的人少了哪個前置？錯在這一節自己就寫 false')
            elif "." in bk:
                page, qid = bk.split(".", 1)
                ids = other(page)
                if page == Path(path).stem:
                    errs.append(f'{who}：back 的 {bk} 是同一堂的題，直接寫題號')
                elif ids is None:
                    errs.append(f'{who}：back 的 {bk}：找不到 {page} 的題庫')
                elif qid not in ids:
                    errs.append(f'{who}：back 的 {bk}：{page} 沒有這一題選擇題（被刪了或改了題號？）')
            elif bk in order or bk in mine:
                if order.get(bk, order.get(mine.get(bk, {}).get("ks"), 99)) >= here:
                    errs.append(f'{who}：back 的 {bk} 不在這一節之前，不是前置')
            elif bk not in nodes:
                errs.append(f'{who}：back 的 {bk} 不是這一堂的題或節，也不是 dag.json 上的觀念')
    return errs


def check(path):
    src, q = load(path)
    if q is None:
        print(f"{path}: 沒有題庫，跳過")
        return 0
    root = parse(src)
    errs = []
    scope = q.get("scope") or []
    order = {}
    for i, cid in enumerate(scope):
        if by_id(root, cid) is None:
            errs.append(f"scope 的 #{cid} 在頁面上找不到")
    ids = [s["id"] for s in q["sections"]]
    if len(set(ids)) != len(ids):
        errs.append("sections 的 id 重複")
    # document order of every element with an id
    pos = {}
    for k, m in enumerate(re.finditer(r'\sid="([^"]+)"', src)):
        pos.setdefault(m.group(1), k)
    last = -1
    for s in q["sections"]:
        el = by_id(root, s["from"])
        if el is None:
            errs.append(f'{s["id"]}：起點 #{s["from"]} 在頁面上找不到（小節改名或刪了？）')
            continue
        ch = chapter_of(root, el)
        if ch is None or ch.attrs.get("id") not in scope:
            errs.append(f'{s["id"]}：起點 #{s["from"]} 不在 scope 的章裡')
        if pos[s["from"]] <= last:
            errs.append(f'{s["id"]}：起點 #{s["from"]} 的順序和頁面不一致')
        last = pos[s["from"]]
        order[s["id"]] = s
    first = q["sections"][0]["from"] if q["sections"] else None
    if scope and first != scope[0]:
        errs.append(f"第一節要從 scope 的第一章 #{scope[0]} 開始")
    starts = {s["from"] for s in q["sections"]}
    for cid in scope:
        if cid not in starts:
            errs.append(f"#{cid} 的開頭不屬於任何一節：sections 要有一節從 #{cid} 開始")
    qids = []
    used = set()
    legacy_cite = []
    # unit_kinds: ["choice"]（2026-11-17 James：每小節的題目只給選擇題）：unit 只能是選擇題，
    # 重點節改成至少 4 題選擇；應用與接點留給整合題。沒有這個欄位的題庫照舊（選擇＋應用）。
    choice_only = q.get("unit_kinds") == ["choice"]
    for u in q["unit"]:
        qids.append(u["id"])
        if choice_only and u.get("kind") != "choice":
            errs.append(f'{u["id"]}：這份題庫的 unit 只出選擇題（unit_kinds），{u.get("kind")} 題改成選擇題或搬到整合題')
        if u["ks"] not in order:
            errs.append(f'{u["id"]}：節 {u["ks"]} 不存在')
        used.add(u["ks"])
        if u.get("kind") not in KINDS:
            errs.append(f'{u["id"]}：kind 要是 {"／".join(KINDS)}')
        if not u.get("q") or not u.get("key"):
            errs.append(f'{u["id"]}：缺題目或答案要點')
        # 2026-11-25：小測的題幹不指文章（「本文說」「照本文的取捨表」「圖上」「第 N 章」）。指了文章，題目問的是
        # 「文章哪裡寫過」，不是判斷；有經驗的讀者不讀文章也要看得懂題目在問什麼。
        # 2026-12-17：預設就擋。原本要題庫自己加 "unit_no_cite": true 才擋，沒加的題庫（L5–L8）就一直沒被檢查，
        # 債也看不到。現在反過來：還沒掃過的舊題庫標 "unit_legacy": "理由"，降成 warn，每次 verify 都印題數。
        errs += check_fig(u)
        # 有圖的題，「圖上」「表上」指的是題目自己的圖
        ucite = UNIT_CITE.search(re.sub("圖上|表上", "", u.get("q", "")) if u.get("fig") else u.get("q", ""))
        if ucite:
            if q.get("unit_legacy"):
                legacy_cite.append(u["id"])
            else:
                errs.append(f'{u["id"]}：題幹指了文章（「{ucite.group(0)}」），改成直接問判斷（QUIZ.md〈小測的題幹不指文章〉）')
        if u.get("kind") == "choice":
            cs = u.get("choices") or []
            if not 3 <= len(cs) <= 4:
                errs.append(f'{u["id"]}：選擇題要 3 個選項；有 3 種真的誤解才用 4 個（QUIZ.md）')
            if sum(bool(c.get("ok")) for c in cs) != 1:
                errs.append(f'{u["id"]}：選擇題要剛好一個正確選項')
            for c in cs:
                if not c.get("t") or (not c.get("ok") and not c.get("why")):
                    errs.append(f'{u["id"]}：每個選項要有文字，錯的選項要寫 why（錯在哪）')
                    break
            for c in cs:
                m = None if c.get("ok") else WHY_CITE.search(c.get("why", ""))
                if m:
                    errs.append(f'{u["id"]}：錯選項的解說只說文章沒寫（「{m.group(0)}」）。改成寫它什麼時候會對、在這一題為什麼輸；寫不出來，就是題幹少給了條件（QUIZ.md〈翻轉題〉）')
                    break
    for u in q["unit"] + q.get("chapter_exam", []) + q.get("integration", []):
        cs = u.get("choices") or []
        if u.get("fig") or any(c.get("fig") for c in cs):
            continue
        texts = [c.get(k) or "" for c in cs for k in ("t", "why")] + [k for k in u.get("key") or [] if isinstance(k, str)]
        m = next(filter(None, map(FIG_CITE.search, texts)), None)
        if m:
            errs.append(f'{u.get("id", "?")}：選項或解說指到圖（「{m.group(0)}」），這一題自己沒有圖，章考試裡看不到。把圖上的那件事直接寫出來（QUIZ.md〈小測的題幹不指文章〉）')
    errs += check_flips(q)
    errs += check_adaptive(q, path)
    chap_of = {s["id"]: s["from"].split("-")[0] for s in q["sections"]}
    legacy = []
    for x in q.get("integration", []):
        qids.append(x["id"])
        at = x.get("after", scope[-1] if scope else None)
        if at not in scope:
            errs.append(f'{x["id"]}：after 的 #{at} 不在 scope 裡')
        elif any(k in chap_of and scope.index(chap_of[k]) > scope.index(at) for k in x["ks"]):
            errs.append(f'{x["id"]}：用到的節在 #{at} 之後，讀者做這題時還沒讀到')
        if len(x["ks"]) < 2:
            errs.append(f'{x["id"]}：整合題至少要用到兩節')
        for k in x["ks"]:
            if k not in order:
                errs.append(f'{x["id"]}：節 {k} 不存在')
        if not x.get("q") or not x.get("key"):
            errs.append(f'{x["id"]}：缺題目或答案要點')
        # 2026-11-17 James：整合題考觀念，題幹是情境加要下的判斷，不指章、不說「照文章」。
        # 指了章，題目變成「回想文章哪裡寫過」，也先告訴讀者要用哪幾節。
        # int_cites_legacy：改寫之前只 warn 的過渡欄位；L5、L6、L6b、L7 在 2026-11-19 改完，現在沒有題庫用它。
        mcite = re.search(r"第\s*\d+(\s*[、和與到–\-]\s*\d+)*\s*章|照文章|照本文|依本文|本文的", x.get("q", ""))
        if mcite:
            msg = f'{x["id"]}：整合題的題幹指了章或文章（「{mcite.group(0)}」），改成情境加判斷（QUIZ.md〈整合題考觀念〉）'
            if q.get("int_cites_legacy"):
                legacy.append(x["id"])
            else:
                errs.append(msg)
    # 章考試（chapter_exam，2026-12-26；QUIZ.md〈章考試〉）：一章一份，在獨立的頁面考，全部是選擇題。
    # 過了技能樹直接亮，所以要機器判得出對錯；題幹和小測一樣不指文章。
    exam_ch = {}
    for e in q.get("chapter_exam", []):
        qids.append(e.get("id", "?"))
        eid, ch = e.get("id", "?"), e.get("ch")
        exam_ch.setdefault(ch, []).append(e)
        if ch not in scope:
            errs.append(f"{eid}：章考試的 ch（{ch}）不在 scope")
        ks = e.get("ks") or []
        if not ks:
            errs.append(f"{eid}：章考試的題要寫用到哪幾節（ks）")
        for k in ks:
            if k not in order:
                errs.append(f"{eid}：節 {k} 不存在")
            elif order[k]["from"].split("-")[0] != ch:
                errs.append(f"{eid}：節 {k} 不在 #{ch} 這一章，章考試只用這一章的節")
        errs += check_fig(e)
        cs = e.get("choices") or []
        if not 3 <= len(cs) <= 4 or sum(1 for c in cs if c.get("ok")) != 1:
            errs.append(f"{eid}：章考試是選擇題，3 或 4 個選項、剛好一個 ok")
        if any(not c.get("ok") and not c.get("why") for c in cs):
            errs.append(f"{eid}：錯的選項都要寫 why")
        if not e.get("q") or not e.get("key"):
            errs.append(f"{eid}：缺題目或解說（key）")
        mcite = UNIT_CITE.search(re.sub("圖上|表上", "", e.get("q", "")) if e.get("fig") else e.get("q", "")) or re.search(r"第\s*\d+\s*章", e.get("q", ""))
        if mcite:
            errs.append(f"{eid}：章考試的題幹指了文章（「{mcite.group(0)}」），沒讀的人也要看得懂題目")
        sk = {num_skeleton(c.get("t", "")) for c in cs}
        if cs and not e.get("num_choices_ok") and (all(NUM_ONLY.match(c.get("t", "")) for c in cs) or (len(sk) == 1 and "#" in next(iter(sk)))):
            errs.append(f"{eid}：選項只有數字或只差數字")
    for ch, es in exam_ch.items():
        if ch not in scope:
            continue
        if len(es) < 5:
            errs.append(f"#{ch} 的章考試只有 {len(es)} 題：至少 5 題（八成的門檻，題太少等於要全對）")
        mine = [s_["id"] for s_ in q["sections"] if s_["from"].split("-")[0] == ch]
        miss_ks = [k for k in mine if not any(k in (e.get("ks") or []) for e in es)]
        if miss_ks:
            errs.append(f"#{ch} 的章考試沒用到這幾節：{' '.join(miss_ks)}")
        if sum(1 for e in es if len(e.get("ks") or []) > 1) < 2 and len(mine) > 1:
            print(f"warn #{ch} 的章考試混合題（用到兩節以上）不到 2 題")
    if len(set(qids)) != len(qids):
        errs.append("題目 id 重複")
    for s in q["sections"]:
        if s["id"] not in used:
            errs.append(f'{s["id"]}（{s["title"]}）沒有 unit 題')
        if s.get("core"):
            mine = [u for u in q["unit"] if u["ks"] == s["id"]]
            nc = sum(u.get("kind") == "choice" for u in mine)
            na = sum(u.get("kind") == "apply" for u in mine)
            if choice_only:
                if nc < 4:
                    errs.append(f'{s["id"]}（{s["title"]}）是重點觀念：至少 4 題選擇（現在 {nc}）')
            elif nc + na < 4 or na < 1 or nc < 2:
                errs.append(f'{s["id"]}（{s["title"]}）是重點觀念：至少 4 題，其中至少 2 題選擇、1 題應用（現在選擇 {nc}、應用 {na}）')
    # 正確選項最長、而且比錯的選項平均長 25% 以上：閉卷挑最長的就會對（QUIZ.md）。只警告，不擋。
    long = []
    for u in q["unit"]:
        if u.get("kind") != "choice" or not u.get("choices"):
            continue
        right = next((len(c["t"]) for c in u["choices"] if c.get("ok")), 0)
        wrong = [len(c["t"]) for c in u["choices"] if not c.get("ok")]
        if wrong and right > max(wrong) and right > 1.25 * sum(wrong) / len(wrong):
            long.append(u["id"])
    if long:
        print(f"warn 正確選項明顯最長 {len(long)} 題：{' '.join(long)}")
    # 2026-12-29：錯選項的解說拿「本文說」當理由。讀者選了它，要知道的是它錯在哪一半，不是文章怎麼寫（QUIZ.md〈懂行審題〉）。
    # 只警告：有幾題「本文說」後面接著講了理由，改不改由懂行審題那一關判斷。
    told = [u["id"] for u in q["unit"] + q.get("chapter_exam", [])
            if any(not c.get("ok") and WHY_TOLD.search(c.get("why", "")) for c in u.get("choices") or [])]
    if told:
        print(f"warn 錯選項的解說寫「本文說」 {len(told)} 題：{' '.join(told)}（直接講它錯在哪一半）")
    # 觀念涵蓋（coverage）：每一節的 points 是 spec，每題的 covers 標它測哪個觀念。
    # 有 points 的節，每個觀念都要有一題 unit 測到（選擇或應用），covers 只能指向自己這一節的觀念。
    # evidence（2026-11-11）：量測的精確值、benchmark 怎麼設計、出處與證據力。讀者不必記，所以不強制出題；
    # 它的數字由 check_numbers.py 對照來源檔和正文。
    pts = {pt["id"]: s_["id"] for s_ in q["sections"] for pt in s_.get("points", [])}
    evid = {pt["id"] for s_ in q["sections"] for pt in s_.get("points", []) if pt.get("type") == "evidence"}
    TYPES = {"claim", "mechanism", "condition", "limit", "misconception", "evidence"}
    for s_ in q["sections"]:
        for pt in s_.get("points", []):
            if pt.get("type") not in TYPES:
                errs.append(f'{pt["id"]}：type 要是 {"／".join(sorted(TYPES))}')
    covered = set()
    for u in q["unit"]:
        for c in u.get("covers", []):
            if c not in pts:
                errs.append(f'{u["id"]}：covers 的 {c} 不存在')
            elif pts[c] != u["ks"]:
                errs.append(f'{u["id"]}：covers 的 {c} 屬於 {pts[c]}，不是這題的節 {u["ks"]}')
            covered.add(c)
    missing = [pid for pid in pts if pid not in covered and pid not in evid]
    for pid in missing:
        errs.append(f'觀念 {pid} 沒有題目測到')
    # 一題只測 evidence，就是在考數字或出處（QUIZ.md〈讀者自測優先〉）
    for u in q["unit"]:
        cv = u.get("covers", [])
        if cv and all(c in evid for c in cv):
            errs.append(f'{u["id"]}：covers 只有 evidence 類的觀念；這類不出題，題目要測它支持的那個觀念')
    # 選項只有數字，或三個選項去掉數字後一字不差（「差 1 分／差 6 分／差 12 分」「連續 2 次…低於 50%／連續 8 次…低於 25%」）：
    # 答對只證明記得那個數字（QUIZ.md〈讀者自測優先〉）。改成問這個數字代表什麼、所以該怎麼做，數字放 key。
    # 每個錯的數字各對應一種算錯的方式才留，在題目加 "num_choices_ok": "理由"。
    # 2026-12-17：從 warn 改成擋，並加上「只差數字」這一種（原本的 regex 只認整個選項就是一個數字，L7 的 k3g、k12b、k19c 都沒被抓到）。
    numonly = []
    for u in q["unit"]:
        if u.get("kind") != "choice" or not u.get("choices") or u.get("num_choices_ok"):
            continue
        sk = {num_skeleton(c.get("t", "")) for c in u["choices"]}
        if all(NUM_ONLY.match(c.get("t", "")) for c in u["choices"]) or (len(sk) == 1 and "#" in next(iter(sk))):
            numonly.append(u["id"])
    if numonly:
        msg = f"選項只有數字或只差數字 {len(numonly)} 題：{' '.join(numonly)}（改成問這個數字代表什麼，數字放 key；錯的數字各對應一種算錯的方式才留，加 num_choices_ok）"
        if q.get("unit_legacy"):
            print("warn " + msg)
        else:
            errs.append(msg)
    if legacy_cite:
        print(f"warn 舊題庫（unit_legacy）：題幹指了文章 {len(legacy_cite)} 題，還沒照〈小測的題幹不指文章〉掃過；掃完拿掉 unit_legacy")
    elif q.get("unit_legacy") and not numonly:
        errs.append('unit_legacy 可以拿掉了：這份題庫已經沒有指文章或只差數字的題')
    # 2026-12-18 James：每一節後面的小測只顯示選擇題，應用題收到整堂最下面混合出題（app.js）。
    # 一節只有應用題，那一節後面就沒有小測：提醒補一題選擇題。
    noq = [s_["id"] for s_ in q["sections"] if s_["id"] in used and not any(u["ks"] == s_["id"] and u.get("kind") == "choice" for u in q["unit"])]
    if noq:
        print(f"warn 這幾節只有應用題，節後面沒有小測 {len(noq)} 節：{' '.join(noq)}（應用題在整堂最下面；要讀完一節就能自測，補一題選擇題）")
    if legacy:
        print(f"warn 整合題的題幹指了章或文章 {len(legacy)} 題：{' '.join(legacy)}（舊題庫，改寫成情境加判斷之後拿掉 int_cites_legacy；QUIZ.md〈整合題考觀念〉）")
    for e in errs:
        print("FAIL", e)
    if pts and not errs:
        print(f"ok   涵蓋：{len(pts) - len(evid)} 個觀念都有題目測到" + (f"；另有 {len(evid)} 條 evidence 不出題" if evid else ""))
    if not errs:
        print(f'ok   題庫：{len(q["sections"])} 節、{len(q["unit"])} 題 unit（翻轉題 {len(flip_groups(q))} 組）、{len(q.get("integration", []))} 題整合')
    return 1 if errs else 0


def unit_map(src, q):
    """[(locator, text, ks)] for the tldr (ks None) and every unit of the scope chapters."""
    root = parse(src)
    for s in q["sections"]:
        el = by_id(root, s["from"])
        if el is not None and not (el.tag == "div" and "idea" in el.cls()):
            el.children.insert(0, f"⟦{s['id']}⟧")
    starts = {s["from"]: s["id"] for s in q["sections"]}
    out = []
    t = tldr_of(root)
    if t is not None:
        out += [(lc, tx, None) for lc, tx in units_of(t, "#tldr")]
    cur = None
    for cid in q["scope"]:
        ch = by_id(root, cid)
        cur = starts.get(cid, cur)
        for lc, tx in units_of(ch, f"#{cid}"):
            m = SENT.search(tx)
            if m:
                cur = m.group(1)
                tx = SENT.sub("", tx).strip()
            out.append((lc, tx, cur))
    return out


def norm_cite(c):
    c = c.strip().strip("[]【】").strip()
    c = re.sub(r"\s*‹[^›]*›\s*$", lambda m: " " + m.group(0).strip(), c)
    c = re.sub(r"\s+", " ", c)
    if c and not c.startswith("#"):
        c = "#" + c
    return c


def resolve(cite, units):
    c = norm_cite(cite)
    hit = [u for u in units if u[0] == c]
    if not hit:
        hit = [u for u in units if u[0].startswith(c + " ")]
    return hit


def exam(path, only=()):
    src, q = load(path)
    units = unit_map(src, q)
    titles = {}
    root = parse(src)
    for cid in q["scope"]:
        h = next(by_id(root, cid).find_all(lambda x: x.tag == "h3"), None)
        titles[cid] = h.text() if h is not None else cid
    sel = picker(q, only)
    items = [x for x in q["unit"] + q.get("integration", []) if sel(x)]
    print(f"# 作答包：{Path(path).name}　{len(items)} 題")
    print("""
你是讀者，只讀過下面這份文字。依序回答最後的每一題。

規則：
1. 只用這份文字寫的東西作答。你自己知道、文字沒寫的不算；文字不夠回答，就寫「文章沒寫」，說缺了什麼，不要猜。
2. 每一題附「定位」：支持你答案每個要點的單位，寫法和每行開頭方括號裡的一樣，例如 #i2 ¶1、#i2 表1 列2、#i2 code1 內容、#i2 表2 列1 ‹換成›。要計算的題，附上算式的出處。
3. 選擇題選一個字母。文字裡找不到能支持某個選項的內容，就選「文章沒寫，答不出來」，即使你自己知道答案。
4. 問答題的答案寫成完整的句子，數字寫出來。
5. 覺得題目本身有問題（兩個選項都對、選項說得比文章多、題目要的文章沒寫、題目分不出懂不懂），照樣作答，另外寫在 "_issues"，一題一句。
6. 輸出一個 JSON 物件，不要其他文字：選擇題 {"k1a": {"choice": "C", "cite": ["#i1 ¶1"]}}，問答題 {"k1b": {"answer": "…", "cite": ["…"]}}，每一題一個 key；另加 "_issues": {"k23d": "…"}（沒有就給空物件）。
""")
    print("## 文字\n")
    group = None
    for lc, tx, ks in units:
        g = lc.split(" ")[0]
        if g != group:
            group = g
            name = "導讀" if g == "#tldr" else titles.get(g[1:], g)
            print(f"\n### {g}　{name}")
        print(f"[{lc}] {tx}")
    print("\n## 題目\n")
    for x in items:
        print(f"- {x['id']}：{'（選擇題）' if x.get('kind') == 'choice' else ''}{ask(x)}")
        if x.get("kind") == "choice":
            for i, c in enumerate(shown(x) + [{"t": NOT_IN_TEXT}]):
                print(f"    {LETTERS[i]}. {c['t']}")
    return 0


def coverage(path):
    src, q = load(path)
    by = {}
    for u in q["unit"]:
        for c in u.get("covers", []):
            by.setdefault(c, []).append(u["id"])
    TYPE = {"claim": "主張", "mechanism": "機制", "condition": "前提", "limit": "限制", "misconception": "誤解", "evidence": "證據"}
    tot = cov = ev = 0
    for s_ in q["sections"]:
        if not s_.get("points"):
            continue
        print(f"\n## {s_['id']} {s_['title']}")
        for pt in s_["points"]:
            qs = by.get(pt["id"], [])
            if pt.get("type") == "evidence":
                ev += 1
                print(f"- {pt['id']} [證據] {'、'.join(qs) if qs else '不出題'}｜{pt['t']}")
                continue
            tot += 1
            cov += bool(qs)
            print(f"- {pt['id']} [{TYPE.get(pt['type'], pt['type'])}] {'、'.join(qs) if qs else '**沒有題目**'}｜{pt['t']}")
    print(f"\n涵蓋 {cov}/{tot}" + (f"（另有 {ev} 條 evidence 不出題）" if ev else ""))
    return 0


def closed(path, only=()):
    """Closed-book exam: the choice questions only, no article. A question answered right
    with confidence here does not measure reading (passage independence)."""
    src, q = load(path)
    sel = picker(q, only)
    items = [u for u in q["unit"] if u.get("kind") == "choice" and sel(u)]
    print(f"# 閉卷作答包：{Path(path).name}　{len(items)} 題選擇題，沒有文章")
    print("""
你沒有讀過這些題目出自的文章。只用常識、推理和你本來就知道的東西，每一題都選一個最可能的答案（一定要選，不能不答）。
每一題另外標 sure：true 表示你不靠文章也有把握（例如選項之間的因果或定義就能推出答案），false 表示主要是猜的。
再用一句話寫你怎麼判斷的。
只輸出一個 JSON 物件，不要其他文字：{"k1a": {"choice": "C", "sure": true, "why": "…"}, …}，每一題一個 key。
""")
    for u in items:
        print(f"- {u['id']}：{ask(u)}")
        for i, c in enumerate(shown(u)):
            print(f"    {LETTERS[i]}. {c['t']}")
    return 0


def readpack(path, only=()):
    """可讀性審查包（2026-12-18）：題幹和選項，沒有文章、沒有答案。審查者逐題重述「這題在問什麼」，
    標出看不懂在問什麼的題。開卷只測答不答得出、閉卷只抓線索，兩關都測不到「讀者看不看得懂題目」。"""
    src, q = load(path)
    sel = picker(q, only)
    title = {s_["id"]: s_["title"] for s_ in q["sections"]}
    items = [u for u in q["unit"] if sel(u)] + [x for x in q.get("integration", []) if sel(x)]
    print(f"# 題目可讀性審查包：{Path(path).name}　{len(items)} 題，沒有文章、沒有答案")
    print("\n審查規則在主線給你的 prompt 裡。每題前面的〔〕是它所在那一節的標題，讀者做這題時剛讀完那一節。\n")
    for u in items:
        ks = u["ks"] if isinstance(u["ks"], str) else None
        head = f"〔{title.get(ks, '')}〕" if ks else "〔整合題〕"
        print(f"- {u['id']} {head}：{ask(u)}")
        for i, c in enumerate(shown(u) if u.get("choices") else []):
            print(f"    {LETTERS[i]}. {c['t']}")
    return 0


def choice_items(q, only=()):
    """小測的選擇題加章考試的題；only 可以是題號、節（k21）或章（i5）。"""
    only = set(only)
    ch = {s_["id"]: s_["from"].split("-")[0] for s_ in q["sections"]}
    out = []
    for u in q["unit"] + q.get("chapter_exam", []):
        if not u.get("choices"):
            continue
        ks = u["ks"] if isinstance(u["ks"], list) else [u["ks"]]
        if not only or u["id"] in only or set(ks) & only or u.get("ch") in only or {ch.get(k) for k in ks} & only:
            out.append(u)
    return out


def opt_text(c):
    return c.get("t", "") + (f'〔{fig_text(c["fig"])}〕' if c.get("fig") else "")


def expertpack(path, only=()):
    """懂行審題的審題包（2026-12-29，QUIZ.md〈懂行審題〉）：題幹、選項、哪個是正解、每個錯選項的解說、答對後的解說，
    沒有文章。開卷的作答者手上有文章、被要求不用自己知道的事；閉卷和可讀性不看答案；四個包都不印解說。
    所以「正解照現實對不對」「錯的選項是不是有一半是對的」「解說有沒有答到讀者選的那個選項」沒有人查。"""
    src, q = load(path)
    title = {s_["id"]: s_["title"] for s_ in q["sections"]}
    items = choice_items(q, only)
    print(f"# 懂行審題的審題包：{Path(path).name}　{len(items)} 題選擇題，沒有文章")
    print("\n審題規則在主線給你的 prompt 裡。每題前面的〔〕是它所在那一節的標題。選項的順序是讀者看到的順序之一，"
          "標「正解」的是題庫的答案；「解說」是讀者選了那個選項之後看到的字，「答對後」是選對之後看到的字。\n")
    for u in items:
        ks = u["ks"] if isinstance(u["ks"], str) else None
        head = f"〔{title.get(ks, '')}〕" if ks else "〔章考試〕"
        print(f"- {u['id']} {head}：{ask(u)}")
        for i, c in enumerate(shown(u)):
            print(f"    {LETTERS[i]}. {opt_text(c)}" + ("　←正解" if c.get("ok") else ""))
            if not c.get("ok"):
                print(f"       解說：{c.get('why', '（沒有寫）')}")
        print(f"    答對後：{' '.join(u.get('key') or []) or '（沒有寫）'}")
    return 0


def motive_items(q, only=()):
    """動機審題看每一題：小測（選擇、應用）、整合題、章考試。"""
    sel = picker(q, set(only))
    return [u for u in q["unit"] + q.get("integration", []) + q.get("chapter_exam", []) if sel(u)]


def motivepack(path, only=()):
    """動機審題的審題包（2026-12-30，QUIZ.md〈動機審題〉）：題幹、選項、哪個是正解，沒有解說、沒有文章。
    可讀性的審題者懂這個領域，題幹沒寫的動機他會自己補上；懂行審題查的是答案對不對。兩關都放行了
    「讀者不知道為什麼要問這個、最直覺的做法為什麼不行、選了正解之後要看什麼」的題（L7 k17c）。
    不印解說：讀者作答時看不到它，「只有讀了解說才知道那個選項為什麼輸」正是要抓的事。"""
    src, q = load(path)
    title = {s_["id"]: s_["title"] for s_ in q["sections"]}
    items = motive_items(q, only)
    print(f"# 動機審題的審題包：{Path(path).name}　{len(items)} 題，沒有文章、沒有解說")
    print("\n審題規則在主線給你的 prompt 裡。每題前面的〔〕是它所在那一節的標題。選擇題標了哪個是正解。\n")
    for u in items:
        ks = u["ks"] if isinstance(u["ks"], str) else None
        head = f"〔{title.get(ks, '')}〕" if ks else ("〔章考試〕" if u.get("ch") else "〔整合題：合用前面幾節〕")
        print(f"- {u['id']} {head}（{'選擇題' if u.get('choices') else '問答題'}）：{ask(u)}")
        for i, c in enumerate(shown(u) if u.get("choices") else []):
            print(f"    {LETTERS[i]}. {opt_text(c)}" + ("　←正解" if c.get("ok") else ""))
    return 0


def is_pics(u):
    """選圖題：每個選項都是一張圖。"""
    return bool(u.get("choices")) and all(c.get("fig") for c in u["choices"])


def guesspack(path, only=()):
    """猜題審題的審題包（2026-12-30，QUIZ.md〈猜題審題〉）：選圖題的題幹、每張圖的資料、哪個是正解。
    遮圖作答不做選圖題（沒有圖就沒有選項），所以「只記得一句大意就選得到」的選圖題沒有人查（L9 k3a）。
    不印圖的名稱：讀者答完才看得到。"""
    src, q = load(path)
    title = {s_["id"]: s_["title"] for s_ in q["sections"]}
    items = [u for u in choice_items(q, only) if is_pics(u)]
    print(f"# 猜題審題的審題包：{Path(path).name}　{len(items)} 題選圖題")
    print("\n審題規則在主線給你的 prompt 裡。每題前面的〔〕是它所在那一節的標題。字母和截圖一樣。\n")
    for u in items:
        ks = u["ks"] if isinstance(u["ks"], str) else None
        print(f"- {u['id']} {f'〔{title.get(ks, str())}〕' if ks else '〔章考試〕'}：{ask(u)}")
        for i, c in enumerate(shown(u)):
            print(f"    {LETTERS[i]}. {fig_text(c['fig'])}" + ("　←正解" if c.get("ok") else ""))
    return 0


def motivecheck(path, reviews, gate="motive"):
    """彙整動機審題（gate="guess" 是猜題審題，格式一樣）。同一題在好幾份結果裡都有時全部列出；NIT 也列，因為每一條都要有下落（QUIZ.md〈不擋的意見要有下落〉）。"""
    src, q = load(path)
    have = {u["id"]: u for u in motive_items(q) if gate != "guess" or is_pics(u)}
    seen = {}
    for r in reviews:
        d = json.loads(Path(r).read_text(encoding="utf-8"))
        for qid, v in d.items():
            if qid in have and isinstance(v, dict):
                seen.setdefault(qid, []).append(v)
    block = nit = 0
    for qid in have:
        bs = [b for v in seen.get(qid, []) for b in v.get("block") or []]
        ns = [n for v in seen.get(qid, []) for n in v.get("nit") or []]
        if bs:
            block += 1
            print(f"BLOCK {qid}")
            for b in bs:
                print(f"     {b.get('type', '')}｜{b.get('what', '')}｜補：{b.get('fix', '')}" if isinstance(b, dict) else f"     {b}")
        if ns:
            nit += 1
            print(f"NIT   {qid}")
            for n in ns:
                print(f"     {n if isinstance(n, str) else json.dumps(n, ensure_ascii=False)}")
    print(f"\n{len(seen)} 題審過：{block} 題 BLOCK，{nit} 題有 NIT。BLOCK 清到零；NIT 每一題不是改掉重審、就是記下不改的理由"
          f"（python3 -I tools/quiz_log.py nit <堂> <題號> {gate} \"理由\"），才 mark："
          f"python3 -I tools/quiz_log.py mark <堂> {gate} <題號…> --reviews <這幾份結果>")
    miss = [i for i in have if i not in seen]
    if gate == "guess" and miss:
        print(f"沒審到：{' '.join(miss)}")
    return 0


def expertcheck(path, reviews):
    src, q = load(path)
    have = {u["id"]: u for u in choice_items(q)}
    seen, block, doubt = {}, 0, 0
    for r in reviews:
        d = json.loads(Path(r).read_text(encoding="utf-8"))
        for qid, v in d.items():
            if qid in have and isinstance(v, dict):
                seen.setdefault(qid, []).append(v)
    for qid in have:
        if qid not in seen:
            continue
        bs = [b for v in seen[qid] for b in v.get("block") or []]
        ds = [v["doubt"] for v in seen[qid] if v.get("doubt")]
        if bs:
            block += 1
            print(f"BLOCK {qid} 正解 {key_letter(have[qid])}")
            for b in bs:
                print(f"     {b}")
        if ds:
            doubt += 1
            print(f"存疑  {qid} 正解 {key_letter(have[qid])}")
            for d_ in ds:
                print(f"     {d_}")
    print(f"\n{len(seen)} 題審過：{block} 題 BLOCK，{doubt} 題存疑（拿文章和來源對一次）。"
          "BLOCK 清到零、存疑逐題對過，才 mark：python3 -I tools/quiz_log.py mark <堂> expert <題號…>")
    return 0


def flip_items(q, only=()):
    """翻轉題，用題號當種子打散：審題者看不出哪兩題一組，不會照「第二題會換答案」去猜。"""
    sel = picker(q, only)
    items = [u for g in flip_groups(q).values() for _, u in g if sel(u)]
    return sorted(items, key=lambda u: random.Random("flip" + u["id"]).random())


def flippack(path, only=()):
    """翻轉題的審題包（2026-12-25）。錯的選項也有幫助，所以要另外確認「專家會不會一致同意誰最好」：
    審題者選第一名和第二名，再說題幹的條件夠不夠讓第一名贏。"""
    src, q = load(path)
    items = flip_items(q, only)
    print(f"# 審題包：{Path(path).name}　{len(items)} 題")
    print("""
你是這個領域的專家，在審一份小測。每一題的幾個選項多半都有幫助或都說得通，要選的是這個情境裡最好的那一個。
先讀〈文字〉，那是讀者剛讀過的幾節；再審每一題。每一題做四件事：

1. best：最好的選項。以文章和題幹的條件判斷；文章沒寫、你自己知道的事可以用來挑毛病，不能用來選答案。
2. second：第二好的選項。
3. tie：題幹給的條件，夠不夠讓專家一致同意第一名勝過第二名？夠就寫 ""。不夠，用一句話寫出「在哪個合理、題幹沒有排除的假設下，第二名會贏」。
4. issue：其他毛病，沒有就寫 ""。只寫這幾種：題幹看不懂在問什麼；用到文章沒教的東西；某個選項在這個情境裡根本沒有幫助、一眼就能刪（寫出是哪一個、題幹的哪一句排除了它）；題幹直接講出了答案；數字算錯。

認真挑毛病，但只寫站得住的反駁。只輸出一個 JSON 物件：{"k4x": {"best": "B", "second": "A", "tie": "", "issue": ""}, …}，每一題一個 key。
""")
    want = {u["ks"] for u in items}
    print("## 文字（只印這些題所在的節）\n")
    for lc, tx, ks in unit_map(src, q):
        if ks in want:
            print(f"[{lc}] {tx}")
    print("\n## 題目\n")
    for u in items:
        print(f"- {u['id']}：{ask(u)}")
        for i, c in enumerate(shown(u)):
            print(f"    {LETTERS[i]}. {c['t']}")
    return 0


def flipshow(path, only=()):
    """人看的版本：一組一塊，兩個題幹對著看，①②標出哪個選項在哪一題是答案，錯的附 why。"""
    _, q = load(path)
    title = {s_["id"]: s_["title"] for s_ in q["sections"]}
    sel = picker(q, only)
    for s_ in q["sections"]:
        if s_.get("no_flip"):
            print(f"\n## {s_['id']} {s_['title']}　沒有翻轉題：{s_['no_flip']}")
    for g in flip_groups(q).values():
        us = [u for _, u in g]
        if not any(sel(u) for u in us):
            continue
        print(f"\n## {us[0]['ks']} {title[us[0]['ks']]}（{'／'.join(u['id'] for u in us)}）" + "".join(f"　答案不變：{u['same']}" for u in us if u.get("same")))
        for n, u in enumerate(us):
            print(f"{'①②③④'[n]} {ask(u)}")
        for c in us[0]["choices"]:
            twin = [next((x for x in u["choices"] if x["t"] == c["t"]), {}) for u in us]
            print(f"  [{''.join('①②③④'[n] if x.get('ok') else '　' for n, x in enumerate(twin))}] {c['t']}")
            for n, x in enumerate(twin):
                if x.get("why"):
                    print(f"        {'①②③④'[n]} ✗ {x['why']}")
        for n, u in enumerate(us):
            print(f"  key {'①②③④'[n]} {'／'.join(u['key'])}")
    return 0


def flipcheck(path, reviews):
    src, q = load(path)
    rs = [json.loads(Path(r).read_text(encoding="utf-8")) for r in reviews]
    bad = seen = 0
    for u in flip_items(q):
        got = [r[u["id"]] for r in rs if u["id"] in r]
        if not got:
            continue
        seen += 1
        k = key_letter(u)
        wrong = [g.get("best", "?") for g in got if g.get("best") != k]
        notes = [f"tie：{g['tie']}" for g in got if g.get("tie")] + [f"issue：{g['issue']}" for g in got if g.get("issue")]
        if wrong or notes:
            bad += 1
            print(f"{'FAIL' if wrong else 'look'} {u['id']} 正解 {k}" + (f"，有人選 {'、'.join(wrong)}" if wrong else ""))
            for n in notes:
                print(f"     {n}")
    print(f"\n{seen} 題有人審，{seen - bad} 題全部選對而且沒有意見，{bad} 題要看")
    return 0


def closedcheck(path, ans_path):
    src, q = load(path)
    ans = json.loads(Path(ans_path).read_text(encoding="utf-8"))
    items = [u for u in q["unit"] if u.get("kind") == "choice" and u["id"] in ans]
    right = sure = 0
    flagged = []
    off = []
    for u in items:
        a = ans.get(u["id"]) or {}
        ok = str(a.get("choice", "")).strip().upper()[:1] == key_letter(u)
        right += ok
        if not ok and a.get("sure") and not u.get("flip"):
            off.append((u["id"], str(a.get("choice", "?")), key_letter(u), a.get("why", "")))
        if ok and a.get("sure"):
            sure += 1
            flagged.append((u["id"], a.get("why", ""), u.get("closed_ok") or (u.get("flip") and "翻轉題：條件都在題幹，內行人推得出來；另有 flipcheck")))
    print(f"閉卷：{len(items)} 題選擇題，答對 {right}（純猜的期望值約 {sum(1 / len(u['choices']) for u in items):.0f}），答對而且有把握 {sure}")
    bad = [f for f in flagged if not f[2]]
    print(f"要改的（沒標 closed_ok）：{len(bad)}")
    for qid, why, _ in bad:
        print(f"- {qid}：{why}")
    # 2026-12-29：懂行的人不讀文章、有把握地選了別的。可能是文章教了反直覺的事（好題），也可能是正解照現實不成立、
    # 或那個錯的選項有一半是對的（壞題）。以前只列答對的，這一類沒有人看。
    if off:
        print(f"答錯而且有把握（懂行的人選了別的，逐題對回文章：是文章教了反直覺的事，還是正解有問題）：{len(off)}")
        for qid, got, key, why in off:
            print(f"- {qid}：選 {got}，正解 {key}。{why}")
    ok_ = [f for f in flagged if f[2]]
    if ok_:
        print(f"已接受（closed_ok）：{len(ok_)}")
        for qid, _, reason in ok_:
            print(f"- {qid}：{reason}")
    return 0


def locate(q, units, answers):
    """Program half of grading: does each answer cite its own section(s)?"""
    res = {}
    allq = [(u["id"], [u["ks"]], u) for u in q["unit"]] + [(x["id"], x["ks"], x) for x in q.get("integration", [])]
    for qid, need, item in allq:
        a = answers.get(qid) or {}
        cites = a.get("cite") or []
        got, missing, texts = set(), [], []
        for c in cites:
            hit = resolve(c, units)
            if not hit:
                missing.append(c)
            for lc, tx, ks in hit:
                if ks:
                    got.add(ks)
                texts.append((lc, tx, ks))
        lack = [k for k in need if k not in got]
        res[qid] = {"need": need, "got": sorted(got, key=lambda k: int(k[1:])), "lack": lack,
                    "bad_cites": missing, "ok": bool(cites) and not lack, "texts": texts,
                    "answer": a.get("answer", ""), "item": item}
    return res


def grade(path, answers_path, only=()):
    src, q = load(path)
    units = unit_map(src, q)
    answers = json.loads(Path(answers_path).read_text(encoding="utf-8"))
    loc = locate(q, units, answers)
    names = {s["id"]: s["title"] for s in q["sections"]}
    sel = picker(q, only)
    n = sum(1 for k, r in loc.items() if sel(r["item"]) and r["item"].get("kind") != "choice")
    print(f"# 評分包：{Path(path).name}　{n} 題")
    print("""
你是評分者。每一題有：題目、答案要點（key）、作答者的答案、作答者引用的文字。
對每個要點判斷：作答者的答案有沒有答到它（意思對就算，不必同字；數字要對，四捨五入可以），
而且作答者引用的文字裡有寫到支持它的內容（引用的文字裡有算式、作答者照算式算出來，也算支持）。兩個都成立記 1，否則記 0。
不要用你自己的知識補作答者沒寫的東西；引用的文字沒寫、答案卻寫了的要點，記 0，並在 why 裡說明。
只輸出一個 JSON 物件，不要其他文字：{"k1a": {"points": [1, 0], "why": "一句話：哪個要點沒答到或沒有出處"}, …}
""")
    for qid, r in loc.items():
        if not sel(r["item"]):
            continue
        it = r["item"]
        if it.get("kind") == "choice":
            continue  # 選擇題由程式判，不進評分包
        kind = "整合" if qid.startswith("x") else KINDS.get(it.get("kind"), "")
        print(f"\n## {qid}（{kind}；節：{'、'.join(names[k] for k in r['need'])}）")
        print(f"題目：{it['q']}")
        print("答案要點：")
        for i, k in enumerate(it["key"], 1):
            print(f"  {i}. {k}")
        print(f"作答：{r['answer'] or '（沒有作答）'}")
        print("引用的文字：")
        if not r["texts"]:
            print("  （沒有引用，或引用的定位不存在）")
        for lc, tx, ks in r["texts"]:
            print(f"  [{lc}] {tx}")
    Path(answers_path).with_suffix(".loc.json").write_text(json.dumps(
        {k: {kk: v[kk] for kk in ("need", "got", "lack", "bad_cites", "ok")} for k, v in loc.items()},
        ensure_ascii=False, indent=1), encoding="utf-8")
    return 0


def report(path, pairs):
    src, q = load(path)
    units = unit_map(src, q)
    names = {s["id"]: s["title"] for s in q["sections"]}
    items = [(u["id"], [u["ks"]], u) for u in q["unit"]] + [(x["id"], x["ks"], x) for x in q.get("integration", [])]
    asked = set()
    for a, _ in pairs:
        asked |= {k for k in json.loads(Path(a).read_text(encoding="utf-8")) if not k.startswith("_")}
    items = [x for x in items if x[0] in asked]  # 只出了部分題目（exam 指定題號）時，沒出的題不算
    runs = []
    for a, v in pairs:
        answers = json.loads(Path(a).read_text(encoding="utf-8"))
        verdicts = json.loads(Path(v).read_text(encoding="utf-8"))
        loc = locate(q, units, answers)
        r = {}
        for qid, need, it in items:
            if it.get("kind") == "choice":
                right = key_letter(it)
                got = str((answers.get(qid) or {}).get("choice", "")).strip().upper()[:1]
                none = LETTERS[len(it["choices"])]
                content = got == right
                why = "" if content else ("選了「文章沒寫」" if got == none else f"選 {got or '?'}，正確是 {right}")
                r[qid] = {"pass": content and loc[qid]["ok"], "content": content, "loc": loc[qid]["ok"],
                          "pts": f"選{got or '?'}", "lack": loc[qid]["lack"], "why": why}
                continue
            pts = (verdicts.get(qid) or {}).get("points") or []
            content = len(pts) == len(it["key"]) and all(pts)
            why = (verdicts.get(qid) or {}).get("why", "") if pts else "還沒評分（問答題要評分 agent 的 verdicts）"
            r[qid] = {"pass": content and loc[qid]["ok"], "content": content, "loc": loc[qid]["ok"],
                      "pts": "".join("✓" if p else "✗" for p in pts) or "?",
                      "lack": loc[qid]["lack"], "why": why}
        runs.append((Path(a).stem, r))
    hdr = " | ".join(n for n, _ in runs)
    print(f"| 題 | 節 | {hdr} |\n|---|---|" + "---|" * len(runs))
    for qid, need, it in items:
        cells = []
        for _, r in runs:
            x = r[qid]
            mark = "過" if x["pass"] else "**不過**"
            extra = x["pts"] + ("" if x["loc"] else f" 定位缺 {'、'.join(x['lack'])}")
            cells.append(f"{mark} {extra}")
        print(f"| {qid} | {'＋'.join(need)} | " + " | ".join(cells) + " |")
    print()
    for n, r in runs:
        u = [k for k in r if not k.startswith("x")]
        x = [k for k in r if k.startswith("x")]
        print(f"- {n}：unit {sum(r[k]['pass'] for k in u)}/{len(u)} 過，整合 {sum(r[k]['pass'] for k in x)}/{len(x)} 過")
    if len(runs) > 1:
        flaky = [qid for qid, _, _ in items if len({r[qid]["pass"] for _, r in runs}) > 1]
        print(f"- 各次結果不一致的題：{'、'.join(flaky) if flaky else '沒有'}")
    print("\n沒過的原因：")
    for n, r in runs:
        for qid, need, _ in items:
            if not r[qid]["pass"]:
                why = r[qid]["why"] or ("定位沒落在 " + "、".join(names[k] for k in r[qid]["lack"]))
                print(f"- {n} {qid}：{why}")
    return 0


BLOCK = re.compile(r'<script type="application/json" id="quiz">(.*?)</script>', re.S)


def save(path, src, q):
    # 圖的資料一張寫成一行，不然一條曲線就是上百行
    figs = []

    def pack(x):
        if isinstance(x, dict):
            return {k: (figs.append(v) or f"@@fig{len(figs) - 1}@@") if k == "fig" and isinstance(v, dict) else pack(v) for k, v in x.items()}
        return [pack(v) for v in x] if isinstance(x, list) else x

    body = re.sub(r'"@@fig(\d+)@@"', lambda m: json.dumps(figs[int(m.group(1))], ensure_ascii=False), json.dumps(pack(q), ensure_ascii=False, indent=1))
    Path(path).write_text(BLOCK.sub(lambda m: f'<script type="application/json" id="quiz">\n{body}\n</script>', src, count=1),
                          encoding="utf-8")


def init(path):
    """Skeleton for a new bank: scope = every chapter (div.idea), one section per chapter head and
    one per subsection (p#iN-M, title from its bold lead-in). A chapter head with at most one unit
    (a transition sentence) merges into its first subsection (QUIZ.md). Written into the page."""
    src = Path(path).read_text(encoding="utf-8")
    if BLOCK.search(src):
        sys.exit(f"{path} 已經有題庫，init 不動它")
    root = parse(src)
    scope = [m.group(1) for m in re.finditer(r'<div class="idea" id="(i\d+)"', src)]
    secs = []
    for cid in scope:
        ch = by_id(root, cid)
        h = next(ch.find_all(lambda x: x.tag == "h3"), None)
        secs.append({"from": cid, "title": re.sub(r"^\s*\d+\s*", "", h.text()).strip() if h is not None else cid})
        for m in re.finditer(rf'<p id="({cid}-\d+)"', src):
            el = by_id(root, m.group(1))
            b = next((c for c in el.children if isinstance(c, Node) and c.tag in ("b", "strong")), None)
            secs.append({"from": m.group(1), "title": (b.text() if b is not None else m.group(1)).strip().rstrip("。：:")})
    for i, s_ in enumerate(secs, 1):
        s_["id"] = f"t{i}"
    q = {"version": 1, "scope": scope, "sections": secs, "unit": [], "integration": []}
    n = {}
    for lc, tx, ks in unit_map(src, q):
        if ks and " 標題" not in lc:
            n[ks] = n.get(ks, 0) + 1
    out = []
    for i, s_ in enumerate(secs):
        nxt = secs[i + 1] if i + 1 < len(secs) else None
        if "-" not in s_["from"] and n.get(s_["id"], 0) <= 1 and nxt and nxt["from"].startswith(s_["from"] + "-"):
            nxt["from"] = s_["from"]  # 章首只有一句過場：併進第一個小節
            continue
        out.append(s_)
    out = [{"id": f"k{i}", "from": s_["from"], "title": s_["title"], "core": False, "points": []}
           for i, s_ in enumerate(out, 1)]
    # unit_kinds：新題庫的 unit 只出選擇題（2026-11-17）。init 直接寫進去，不靠人記得加（2026-12-17）。
    q = {"version": 1, "note": f"題庫：{Path(path).stem.upper()}（規則見 guide/QUIZ.md）。", "unit_kinds": ["choice"], "scope": scope,
         "sections": out, "unit": [], "integration": []}
    body = json.dumps(q, ensure_ascii=False, indent=1)
    m = re.search(r'<script src="app\.js(\?v=[^"]*)?"></script>', src)
    if not m:
        sys.exit(f'{path} 找不到 <script src="app.js…"></script>')
    tag = m.group(0)
    src = src.replace(tag, f'<script type="application/json" id="quiz">\n{body}\n</script>\n{tag}', 1)
    Path(path).write_text(src, encoding="utf-8")
    print(f"寫進 {path}：{len(scope)} 章、{len(out)} 節（併掉 {len(secs) - len(out)} 個只有一句的章首）")
    for s_ in out:
        print(f"  {s_['id']:4} #{s_['from']:6} {s_['title']}")
    return 0


def spec(path, chapters=()):
    """Packet for the agent that lists concepts: the reader text grouped by section.
    No tldr (a summary teaches nothing new), no questions, no existing points."""
    src, q = load(path)
    names = {s_["id"]: s_ for s_ in q["sections"]}
    secs = [s_ for s_ in q["sections"] if not chapters or s_["from"].split("-")[0] in chapters]
    print(f"# 觀念清單包：{Path(path).name}　{len(secs)} 節")
    cur = None
    for lc, tx, ks in unit_map(src, q):
        if ks is None or (chapters and lc.split(" ")[0][1:] not in chapters):
            continue
        if ks != cur:
            cur = ks
            s_ = names[ks]
            print(f"\n## {ks}　{s_['title']}{'（重點）' if s_.get('core') else ''}")
        print(f"[{lc}] {tx}")
    return 0


def merge(path, parts):
    """Merge subagent output into the page's bank. Each part is a JSON object with any of:
    "points": {"k3": [ {id,type,t,at}, … ]} (replaces that section's points),
    "delete": ["k3a", …] (unit questions to drop, applied before "unit"),
    "section": {"k3": {"no_flip": "…"}} (fields to set on a section; null removes one),
    "unit": [ … ] and "integration": [ … ] (a question with an existing id replaces it, otherwise appended
    and the unit list re-sorted by section order)."""
    src, q = load(path)
    order = {s_["id"]: i for i, s_ in enumerate(q["sections"])}
    secs = {s_["id"]: s_ for s_ in q["sections"]}
    np_ = nu = ni = nd = 0
    for part in parts:
        d = json.loads(Path(part).read_text(encoding="utf-8"))
        for k, pts in d.get("points", {}).items():
            if k not in secs:
                sys.exit(f"{part}：節 {k} 不存在")
            secs[k]["points"] = pts
            np_ += len(pts)
        gone = set(d.get("delete", []))
        lost = gone - {u["id"] for u in q["unit"]}
        if lost:
            sys.exit(f"{part}：delete 的 {'、'.join(sorted(lost))} 不存在")
        q["unit"] = [u for u in q["unit"] if u["id"] not in gone]
        nd += len(gone)
        for k, f in d.get("section", {}).items():
            for name, v in f.items():
                if v is None:
                    secs[k].pop(name, None)
                else:
                    secs[k][name] = v
        for key, cnt in (("unit", "nu"), ("integration", "ni")):
            have = {x["id"]: i for i, x in enumerate(q.setdefault(key, []))}
            for x in d.get(key, []):
                if x["id"] in have:
                    q[key][have[x["id"]]] = x
                else:
                    q[key].append(x)
                if key == "unit":
                    nu += 1
                else:
                    ni += 1
    q["unit"].sort(key=lambda u: order.get(u.get("ks"), 1e9))
    save(path, src, q)
    print(f"併進 {path}：points {np_} 條、unit {nu} 題、刪 {nd} 題、整合 {ni} 題（現在共 {len(q['unit'])} 題 unit、{len(q.get('integration', []))} 題整合）")
    return 0


def patch(path, parts):
    """改既有的題，只動寫到的欄位（2026-12-28，加圖用）。每一份 {"id": {"q": …, "fig": {…}, "key": […], "covers": […],
    "choices": [{"i": 0, "t": …, "why": …, "fig": {…}}, {"t": …, "why": …}]}}：i 是題庫裡原本的順序，沒寫 i 的加在最後。
    選項的順序不變：讀者第一次選了第幾個，是照這個順序記的。欄位寫 null 就拿掉。別的欄位（flip、level、back…）留著。"""
    src, q = load(path)
    have = {u["id"]: u for u in q["unit"] + q.get("chapter_exam", []) + q.get("integration", [])}     # 整合題也能改（2026-12-30）
    n = 0
    for part in parts:
        d = json.loads(Path(part).read_text(encoding="utf-8"))
        for qid, new in d.items():
            if qid.startswith("_"):
                continue
            if qid not in have:
                sys.exit(f"{part}：{qid} 不存在")
            u = have[qid]
            for k, v in new.items():
                if k == "choices":
                    for c in v:
                        c = dict(c)
                        i = c.pop("i", None)
                        if i is None:
                            if all(x["t"] != c["t"] for x in u["choices"]):
                                u["choices"].append(c)
                        else:
                            u["choices"][i].update(c)
                elif v is None:
                    u.pop(k, None)
                else:
                    u[k] = v
            n += 1
    save(path, src, q)
    print(f"改了 {path} 的 {n} 題")
    return 0


def main(argv):
    if len(argv) < 3:
        sys.exit(__doc__)
    cmd, path = argv[1], argv[2]
    if cmd == "check":
        return check(path)
    if cmd == "init":
        return init(path)
    if cmd == "merge" and len(argv) >= 4:
        return merge(path, argv[3:])
    if cmd == "patch" and len(argv) >= 4:
        return patch(path, argv[3:])
    src, q = load(path)
    if q is None:
        sys.exit(f"{path} 沒有題庫")
    if cmd == "units":
        for lc, tx, ks in unit_map(src, q):
            print(f"{ks or '-':4} [{lc}] {tx[:50]}")
        return 0
    if cmd == "spec":
        return spec(path, set(argv[3:]))
    if cmd == "exam":
        return exam(path, set(argv[3:]))
    if cmd == "flippack":
        return flippack(argv[2], argv[3:])
    if cmd == "flipshow":
        return flipshow(argv[2], argv[3:])
    if cmd == "flipcheck" and len(argv) >= 4:
        return flipcheck(argv[2], argv[3:])
    if cmd == "readpack":
        return readpack(path, argv[3:])
    if cmd == "expertpack":
        return expertpack(path, argv[3:])
    if cmd == "expertcheck" and len(argv) >= 4:
        return expertcheck(path, argv[3:])
    if cmd == "motivepack":
        return motivepack(path, argv[3:])
    if cmd == "motivecheck" and len(argv) >= 4:
        return motivecheck(path, argv[3:])
    if cmd == "guesspack":
        return guesspack(path, argv[3:])
    if cmd == "guesscheck" and len(argv) >= 4:
        return motivecheck(path, argv[3:], "guess")
    if cmd == "closed":
        return closed(path, set(argv[3:]))
    if cmd == "coverage":
        return coverage(path)
    if cmd == "closedcheck" and len(argv) == 4:
        return closedcheck(path, argv[3])
    if cmd == "grade" and len(argv) >= 4:
        return grade(path, argv[3], set(argv[4:]))
    if cmd == "report" and len(argv) >= 5 and len(argv) % 2 == 1:
        return report(path, list(zip(argv[3::2], argv[4::2])))
    sys.exit(__doc__)


if __name__ == "__main__":
    sys.exit(main(sys.argv))
