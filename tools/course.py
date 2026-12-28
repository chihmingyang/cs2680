#!/usr/bin/env python3
"""The one place that says in which order the lessons are read (2026-12-23, James:「照這個順序改」).

File names (l04b.html) are fixed codes: links and saved answers depend on them. What the reader sees is
the position on the main path (1–16) or 選讀. add_lecture.py (sidenav, prev/next, home page) and dag.py
read this file. To move a lesson: edit GROUPS, then run

  python3 -I tools/add_lecture.py --sync-order
  python3 -I tools/dag.py

Prose never uses numbers: it uses SHORT names, so a new order does not touch the articles.
"""

# (限制, 它逼出的做法, 主線, 選讀)
GROUPS = [
    # 第一組是起點（2026-12-24）：model 是什麼。後面每一組的限制都從這一堂的六個觀念推出來。
    ("Model 一次只算下一個 token", "所以後面每一組的限制都從這裡推", ["l00"], []),
    ("要做成任務，而且便宜", "所以先定目標：每個成功任務的成本", ["l01"], []),
    ("Model 只會輸出文字", "所以外面要有一圈程式替它動手", ["l02", "l04b", "l02b"], []),
    ("Model 沒有記憶", "所以每一步重送 context，要決定放什麼", ["l04"], ["l04c", "l06b"]),
    ("一個 agent 做不快、裝不下", "所以拆給多個 agent，也付出協調的代價", ["l03", "l05"], ["l03b"]),
    ("Model 會錯", "所以要驗證、能退回、能量測", ["l06", "l07", "l07b"], ["l08d", "l11"]),
    ("Model 分不出資料和指令", "所以保證放在 model 外面", ["l08c"], ["l08b"]),
    ("每一步重送都要付錢", "所以靠 cache，並算清楚淨省多少", ["l08", "l08e"], []),
    ("GPU 算得快、讀得慢", "所以先找瓶頸，再選最佳化", ["l09", "l10"], ["l10b", "l12b", "l13", "l14"]),
    ("KV cache 佔著 GPU 記憶體", "所以要排隊、共用、決定丟誰", ["l12", "l15"], ["l13b"]),
]

# 內文提到別堂時用的名字（標題太長的取短）
SHORT = {
    "l00": "Foundations",
    "l01": "Systems Overview", "l02": "How Claude Code Works", "l02b": "Extending Claude Code",
    "l03": "Multi-agent Workflows", "l03b": "Plugin Case Studies", "l04": "Context Management",
    "l04b": "Tool Design", "l04c": "RAG", "l05": "Multi-agent Architecture", "l06": "Agent Reliability",
    "l06b": "Agent Memory", "l07": "Agent Benchmarks", "l07b": "Building Evals", "l08": "Cost & Prefix Cache", "l08e": "Cost Levers & Latency",
    "l08b": "Harness Architecture", "l08c": "Agent Safety", "l08d": "Self-evolving Harnesses",
    "l09": "Inference Basics", "l10": "GPU Basics", "l10b": "Kernel Optimization", "l11": "Agent Pitfalls",
    "l12": "Batching & Scheduling", "l12b": "Multi-GPU Parallelism", "l13": "Speculative Decoding",
    "l13b": "KV-cache Architectures", "l14": "Quantization", "l15": "Serving for Agents",
}

MAIN = [k for g in GROUPS for k in g[2]]
ORDER = [k for g in GROUPS for k in g[2] + g[3]]   # reading order with 選讀 right after its group
OPTIONAL = {k for g in GROUPS for k in g[3]}
POS = {k: i for i, k in enumerate(ORDER)}
assert len(set(ORDER)) == len(ORDER) and set(ORDER) == set(SHORT)

# ---------- 課程：一門課是一份清單（2026-12-24，James：「把這四門課寫成清單（各要哪幾堂、哪些節點）」） ----------
# 檔案不搬：一門課只說它要哪幾組的堂、要過哪些 DAG 節點。tools/courses.py 讀這裡和 docs/dag.json，
# 算出每門課的堂與節點、檢查依賴，寫成 docs/courses.json（之後的學習平台讀那一份）。規則在 guide/DAG.md〈課程〉。

# 每一組屬於哪一門課，和 GROUPS 同順序。加一組就要在這裡加一格。
COURSE_OF_GROUP = ("foundations",) + ("agent",) * 7 + ("inference",) * 2
assert len(COURSE_OF_GROUP) == len(GROUPS)

# Foundations 的六個節點，主場是 l00〈LLM Foundations〉（2026-12-24 寫成獨立的一堂；之前散在
# Inference Basics 和 GPU Basics，那兩堂的章沒有動，是深入版）。
# 它們是 agent 那一半唯一用到的 inference 觀念（courses.py 會查：少列一個是 ERROR）。
FOUNDATION_NODES = ["next-token", "sampling", "prefill-decode", "kv-cache", "batching", "gpu-throughput"]

COURSES = [
    {"id": "foundations", "title": "Foundations", "status": "ready",
     "desc": "Model 是什麼：next-token 函數、sampling、prefill 與 decode、KV cache、GPU 的 throughput、batching。其他三門課的前置。",
     "audience": "所有人"},
    {"id": "agent", "title": "Agent Systems", "status": "ready", "requires": ["foundations"],
     "desc": "Model 外面的那一圈：harness、context、多個 agent、可靠性與 eval、safety、cost。",
     "audience": "用 agent 做事或做 agent 的人"},
    {"id": "inference", "title": "Inference Systems", "status": "ready", "requires": ["foundations"],
     "desc": "Model 裡面和底下：inference 的三個數字、GPU 與 roofline、batching 與排程、給 agent 用的 serving。",
     "audience": "自己做 serving 或選硬體的人"},
    # 這一門是提案，內容還沒寫。reuse 是現有的節點；todo 是要新寫的主題，等 James 定範圍。
    {"id": "safety", "title": "AI Safety", "status": "planned", "requires": [],
     "desc": "安全地用 AI：什麼資料不能給、讀進來的內容可能是攻擊、輸出要核實、哪些動作留給人。",
     "audience": "所有人",
     "reuse": ["prompt-injection", "lethal-trifecta"],
     "todo": ["什麼資料不能貼進 AI 工具", "輸出會錯：什麼時候要核實、怎麼核實",
              "不可逆的動作留給人確認（Agent Safety 7.4 有做 agent 的人的版本）",
              "隱私：AI 知道不該說，動手時還是會說",
              "揭露 AI 的使用", "不過度依賴：哪些事不交給 AI"]},
]


def group_no(key):
    return next(i for i, g in enumerate(GROUPS, 1) if key in g[2] + g[3])


def number(key):
    """Position on the main path as text, "" for 選讀."""
    return str(MAIN.index(key) + 1) if key in MAIN else ""


def neighbours(key):
    """(prev, next) for the pager. Main path: the main lessons around it. 選讀: the last main lesson
    of its group and the first one of the next group. None at the ends."""
    if key in MAIN:
        i = MAIN.index(key)
        return (MAIN[i - 1] if i else None), (MAIN[i + 1] if i + 1 < len(MAIN) else None)
    prev = GROUPS[group_no(key) - 1][2][-1]
    i = MAIN.index(prev)
    return prev, (MAIN[i + 1] if i + 1 < len(MAIN) else None)
