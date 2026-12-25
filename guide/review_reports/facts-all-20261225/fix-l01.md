# l01 覆核與改正（2026-12-25）

| 定位 | 改／不改 | 改成什麼 | 覆核看了哪裡 |
|---|---|---|---|
| #i4 圖3（圖上的字、aria、題庫 k15.9、k15.11、k15f） | 改 | 不再說「別的請求擠掉」；cache 閒置的中位數約 3 分鐘，超過 2 分鐘就開始過期 | Copilot trace PDF §5.3、Takeaway 8、Table 8（抽字讀） |
| #i4 ¶4、圖2、¶5（題庫 k15.5、k15.6、k15d、x3） | 改 | 順序改成 tools → system prompt → 對話歷史；第 N+1 步的 tools 命中；「最多」127K；「整段都沒有命中時」148 倍 | platform.claude.com prompt-caching.md；和 l04、l08 第 3 章的圖一致 |
| #i4 code2 | 改 | subagent 的 span 移到 tool.execution 底下 | code.claude.com monitoring-usage.md |
| #i5 圖1（圖上的字、aria、題庫 k17.4、k17b） | 改 | 200K → 約 1M（CANON 第 2 條）；圖上寫不下年份，年份在 aria 與題庫 | platform.claude.com models/overview.md |
| #i2 ¶12、#i3 圖1（標題、aria、題庫 k8.6、k8c、k10.3、k10.4、k10b） | 改 | 寫明是所有 session 加總，主要來自少數跑很久的指令；一般的 session 是 LLM 較多 | arxiv 2606.30560 Table 7；Copilot PDF Takeaway 6 |
| #i3 表1 列2（題庫 k10.11、k10e） | 改 | 新的數字不可靠；METR 認為加速很可能比 2025 年初大，只是量不出大多少 | metr.org 2026-02-24 |
| #i4 ¶5 Manus（題庫 k15.7、k15.8） | 改 | 理由是 latency 和成本；$0.30／$3 以當時的 Claude Sonnet 為例 | manus.im 原文 |
| #i5 ¶3（題庫 k18 的 LLM 能力那一點與小測解答） | 改 | 演講只留「有超人的能力，也有一堆認知缺陷」；五個弱項寫成本文整理 | 第三方自動逐字稿（影片讀不到） |
| #i6 表1 列4（題庫 k19.12、k19f） | 改 | 「每 3 小時壞一張」→「約每 3 小時中斷一次」 | arxiv 2407.21783 §3.3.4，重算 3.1 與 5.3 小時 |
| #i6 ¶3、小標、側欄、表1 列5（題庫 k19.14、k19f、k20 標題、k20.1、k20a） | 改 | 「一年換好幾輪」→「一直在換」；「幾乎都是 attention」→「最直接影響 serving 記憶體的是 attention」。沒有採用查證者建議的「隔一兩年」，那也沒有來源 | 四篇論文的 arXiv 日期 |
| #i6 表1 列2（題庫 k19.7、k19 小測解答） | 改 | 13 GB 前面加「8B model 上」 | 重算 13.1 GB／32.8 GB |
| #i2 ¶1（題庫 k6.1） | 改 | 「Serving 系統的儀表板」→「Agent 系統的儀表板上常見」（把握低，但一樣長、和第 1 章末段不再矛盾） | docs.vllm.ai metrics |
| #i1 圖2（圖上的字、aria） | 改（查證者沒報，照 CANON 第 13 條） | 中文一個字 1–2 個 token → 繁中約 0.7–0.9 個 | l09〈Tokenizer〉的實測 |

CANON 其他條：第 4 條（命中收一成）只出現在題幹的假設與 2025 年 Manus 的例子，不用改；第 14 條（temperature 0）頁面已經是「實際上可能不同」；第 3、7、12 條這一頁沒寫到。`#i4 ¶3` 的 200K 是算例，留著。

## 改到的單位
- #i1 圖2 內容
- #i2 ¶1
- #i2 ¶12
- #i3 圖1 內容
- #i3 表1 列2 ‹要注意›
- #i4 ¶4
- #i4 圖2 內容
- #i4 ¶5
- #i4 圖3 內容
- #i4 code2 內容
- #i5 圖1 內容
- #i5 ¶3
- #i6 表1 列2 ‹LLM 的現實›
- #i6 表1 列4 ‹LLM 的現實›
- #i6 表1 列5 ‹LLM 的現實›
- #i6 ¶3（含小標、側欄）

## 改了題意的題
- k10b：題幹從「一個 session 的時間怎麼分」改成「很多個 session 加總怎麼分」，選項與答案沒變。
- k15d：順序改了，錯的選項「Tool 定義和對話歷史的中間」改成「System prompt 和對話歷史的中間」；第一個選項「最先讀到」改成「都先讀到」。
- k19f：題幹「一年換好幾輪」改成「一直在換」，選項沒變。
- 其餘只改 why、key 與 points。翻轉題（f1–f7）的題幹與選項都沒動。

## 別頁也要改
- `docs/l04.html` 題 k13a 的 key（約 3749 行）：「改 system prompt 或在裡面放時間戳，整份 cache 都失效」；依 tools → system → messages，tools 那一段還命中。約 5317 行整合題的「開頭一變整份都要重算」同一件事。

## 要主線決定
沒有
