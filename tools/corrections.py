#!/usr/bin/env python3
"""James 在對話裡指出的毛病：一次一行的索引，和每一類的原因分析（2026-12-30）。

兩個檔：
  guide/corrections.tsv   一次糾正一行：日期、哪一類、在哪裡、他的原話、哪一步該抓到、當時怎麼修。用來數、用來找。
  guide/CORRECTIONS.md    一類一節，不限長度：長什麼樣、為什麼會一直發生、現在靠什麼擋、還缺什麼。用來想。

為什麼分兩層：原因是一類共有的，寫在每一行會重複，而且看不出是同一件事；次數要一行一筆才數得出來。

用法：
  python3 -I tools/corrections.py count                      # 哪一類最多、最近一次、現在靠什麼擋
  python3 -I tools/corrections.py show 讀者要自己對            # 一類的原因分析，加上每一次
  python3 -I tools/corrections.py find 圖說                   # 找字（位置、原話、修法都找）
  python3 -I tools/corrections.py open                       # 記了、還沒改的
  python3 -I tools/corrections.py add <類> <哪裡> <原話> <哪一步該抓到> [怎麼修]   # 記一筆，印出是第幾次；不寫怎麼修就是「還沒改」
  python3 -I tools/corrections.py done <哪裡或原話的一部分> <怎麼修>              # 還沒改的那一筆改好了
  python3 -I tools/corrections.py check                      # 格式；新的一筆有沒有回頭更新那一類的原因（verify.sh、pre-push 會跑）
  python3 -I tools/corrections.py hint <起> <迄>              # pre-push 用：這幾個 commit 引用了他的話、卻沒有記（只提示）

改稿（他在網頁上直接改字）記在 guide/edit_log.tsv，讀者回報的題目記在 guide/quiz_reports.tsv，不重複記在這裡。
"""
import re
import subprocess
import sys
from collections import Counter, defaultdict
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LOG = ROOT / "guide" / "corrections.tsv"
DOC = ROOT / "guide" / "CORRECTIONS.md"
COLS = ("date", "kind", "where", "quote", "missed", "fix")
TODO = "還沒改"
STEPS = ("寫作", "畫圖", "可讀性審查", "精簡", "標紅字", "標題檢查", "出題", "題目審查", "版面", "流程", "沒有這一關")
GUARDS = ("程式會擋", "程式只提示", "審查", "只有規則", "沒有")
PARTS = ("長什麼樣", "為什麼會一直發生", "現在靠什麼擋", "還缺什麼")
SINCE = "2026-12-30"      # 這一天以前的是事後補的，不要求每一筆都回頭更新原因


def rows():
    out = []
    for n, ln in enumerate(LOG.read_text(encoding="utf-8").splitlines(), 1):
        if ln.strip() and not ln.startswith("#"):
            out.append((n, ln.split("\t")))
    return out


def good():
    return [dict(zip(COLS, r)) for _, r in rows() if len(r) == len(COLS)]


def kinds():
    """{類: {"updated": 日期, "guard": 擋法, "text": 整節}}，順序照文件。"""
    out = {}
    for part in re.split(r"^## ", DOC.read_text(encoding="utf-8"), flags=re.M)[1:]:
        name, _, body = part.partition("\n")
        up = re.search(r"^更新：(\d{4}-\d\d-\d\d)", body, re.M)
        g = re.search(r"^\*\*現在靠什麼擋\*\*：([^。（\n]+)", body, re.M)
        if up:
            out[name.strip()] = {"updated": up.group(1), "guard": g.group(1).strip() if g else "", "text": body.strip()}
    return out


def line(r):
    return f"{r['date']}　{r['where']}：「{r['quote']}」\n　　　　　　　該抓到：{r['missed']}　→　{r['fix']}"


def cmd_count():
    ks, by = kinds(), defaultdict(list)
    for r in good():
        by[r["kind"]].append(r)
    print("次數　最近一次　　現在靠什麼擋　類")
    for k, rs in sorted(by.items(), key=lambda x: (-len(x[1]), x[0])):
        guard = ks.get(k, {}).get("guard", "?")
        print(f"{len(rs):>3}　　{max(r['date'] for r in rs)}　{guard.ljust(6, '　')}　{k}")
    miss = Counter(r["missed"] for r in good())
    print("\n哪一步該抓到：" + "、".join(f"{k} {n}" for k, n in miss.most_common()))
    left = [r for r in good() if r["fix"].startswith(TODO)]
    if left:
        print(f"還沒改的 {len(left)} 筆：python3 -I tools/corrections.py open")


def cmd_show(name):
    ks = kinds()
    hit = [k for k in ks if name in k]
    if len(hit) != 1:
        sys.exit("沒有這一類，或不只一類。有的是：" + "、".join(ks))
    print(f"## {hit[0]}\n\n{ks[hit[0]]['text']}\n")
    rs = [r for r in good() if r["kind"] == hit[0]]
    print(f"--- 每一次（{len(rs)}）")
    for r in rs:
        print(line(r))


def cmd_find(word):
    hit = [r for r in good() if any(word.lower() in v.lower() for v in r.values())]
    for r in hit:
        print(f"[{r['kind']}] {line(r)}")
    print(f"共 {len(hit)} 筆")


def cmd_add(args):
    if len(args) not in (4, 5):
        sys.exit(__doc__)
    vals = [re.sub(r"\s+", " ", a).strip() for a in args] + ([TODO] if len(args) == 4 else [])
    r = dict(zip(COLS, [str(date.today()), *vals]))
    ks = kinds()
    if r["kind"] not in ks:
        sys.exit(f"沒有「{r['kind']}」這一類。有的是：{'、'.join(ks)}\n真的是新的一類，先在 guide/CORRECTIONS.md 加一節。")
    if r["missed"] not in STEPS:
        sys.exit(f"「{r['missed']}」不在清單裡：{'、'.join(STEPS)}")
    before = [x for x in good() if x["kind"] == r["kind"]]
    text = LOG.read_text(encoding="utf-8")
    LOG.write_text(text + ("" if text.endswith("\n") else "\n") + "\t".join(r[c] for c in COLS) + "\n", encoding="utf-8")
    print(f"記下。「{r['kind']}」第 {len(before) + 1} 次。最近三次：")
    for x in before[-3:]:
        print(line(x))
    print(f"\n這一類現在靠：{ks[r['kind']]['guard']}。上面幾次之後加的擋法，這一次為什麼沒擋到？")
    print(f"寫進 guide/CORRECTIONS.md〈{r['kind']}〉，把那一節的「更新：」改成今天（沒改 check 會失敗）。")


def cmd_done(word, fix):
    lines = LOG.read_text(encoding="utf-8").splitlines()
    hit = [i for i, ln in enumerate(lines) if ln.split("\t")[-1].startswith(TODO) and word in ln]
    if len(hit) != 1:
        sys.exit(f"還沒改的裡面，「{word}」對到 {len(hit)} 筆，要剛好一筆（open 看清單）")
    cells = lines[hit[0]].split("\t")
    cells[-1] = re.sub(r"\s+", " ", fix).strip()
    lines[hit[0]] = "\t".join(cells)
    LOG.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print("改好：" + cells[2])


def cmd_check():
    bad, ks, seen = [], kinds(), {}
    if not ks:
        bad.append("CORRECTIONS.md 讀不到任何一節")
    for k, v in ks.items():
        for p in PARTS:
            if f"**{p}**：" not in v["text"]:
                bad.append(f"CORRECTIONS.md〈{k}〉少了「{p}」")
        if v["guard"] not in GUARDS:
            bad.append(f"CORRECTIONS.md〈{k}〉「現在靠什麼擋」的開頭要是其中一個：{'、'.join(GUARDS)}（現在是「{v['guard']}」）")
    last = {}
    for n, r in rows():
        at = f"corrections.tsv 第 {n} 行"
        if len(r) != len(COLS):
            bad.append(f"{at}：要 {len(COLS)} 欄，現在 {len(r)} 欄")
            continue
        d = dict(zip(COLS, r))
        if not re.fullmatch(r"\d{4}-\d\d-\d\d", d["date"]):
            bad.append(f"{at}：日期格式不對")
        if d["kind"] not in ks:
            bad.append(f"{at}：「{d['kind']}」在 CORRECTIONS.md 沒有一節")
        if d["missed"] not in STEPS:
            bad.append(f"{at}：「{d['missed']}」不是認得的步驟")
        if not all(x.strip() for x in r):
            bad.append(f"{at}：有空的欄")
        if len(d["quote"]) > 120:
            bad.append(f"{at}：原話 {len(d['quote'])} 字，留最關鍵的一句（120 字以內），分析寫在 CORRECTIONS.md")
        key = (d["date"], d["kind"], d["where"], d["quote"])
        if key in seen:
            bad.append(f"{at}：和第 {seen[key]} 行是同一筆（兩個 session 合併時留了兩份？）")
        seen[key] = n
        if d["date"] >= SINCE:
            last[d["kind"]] = max(d["date"], last.get(d["kind"], ""))
    for k, d in last.items():
        if k in ks and ks[k]["updated"] < d:
            bad.append(f"〈{k}〉{d} 又發生一次，CORRECTIONS.md 那一節停在 {ks[k]['updated']}：寫上次的擋法這次為什麼沒擋到，再改「更新：」")
    print("\n".join(bad) if bad else f"OK {len(seen)} 筆、{len(ks)} 類")
    sys.exit(1 if bad else 0)


def cmd_hint(a, b):
    def git(*x):
        return subprocess.run(["git", *x], capture_output=True, text=True).stdout
    if "guide/corrections.tsv" in git("diff", "--name-only", a, b).split():
        return
    said = []
    for c in git("log", "--no-merges", "--format=%x1e%h %s", f"{a}..{b}").split("\x1e")[1:]:
        m = re.search(r"James[^「」]{0,30}(「.+」)", c)
        if m:
            said.append(f"  {c.split()[0]}　{m.group(1)[:110]}")
    if said:
        print("提示（不擋）：這幾個 commit 引用了 James 的話，corrections.tsv 沒有新的一筆。")
        print("\n".join(said))
        print("他是在指出毛病，就照 log-correction skill 記；只是交代要做什麼，不用記。")


def main():
    a = sys.argv[1:]
    if a[:1] == ["count"]:
        cmd_count()
    elif a[:1] == ["show"] and len(a) == 2:
        cmd_show(a[1])
    elif a[:1] == ["find"] and len(a) == 2:
        cmd_find(a[1])
    elif a[:1] == ["open"]:
        left = [r for r in good() if r["fix"].startswith(TODO)]
        print("\n".join(f"[{r['kind']}] {line(r)}" for r in left) or "沒有還沒改的")
    elif a[:1] == ["add"]:
        cmd_add(a[1:])
    elif a[:1] == ["done"] and len(a) == 3:
        cmd_done(a[1], a[2])
    elif a[:1] == ["check"]:
        cmd_check()
    elif a[:1] == ["hint"] and len(a) == 3:
        cmd_hint(a[1], a[2])
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main()
