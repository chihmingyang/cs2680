# 哪個題目在哪一堂講完整

同一個題目在好幾堂出現時，只有一堂講完整，叫主場；其他堂一句話加連結（`STYLE_ARTICLE.md` 第 0 節〈精簡〉第 7 類）。2026-12-25 全站精簡時整理，之後新增或搬動就改這張表。

- 寫新的一段之前先查這張表。主場在別堂，就只寫這一章接得下去的那一句，再連過去。
- 要砍一段之前也先查。這裡是主場，就不能砍到只剩連結，別堂都靠它。
- 兩堂互相連來連去、誰都沒講完，是這張表少一列，補上。

位置寫 `堂#id`，不寫節號：節併掉之後節號會往前移，id 不會。

| 題目 | 主場 |
|---|---|
| 每一步重送 context、context 的品質代價 | `l04#i1`〈Context 重送〉；錢的那一面在 `l08#i2`〈Context 重送〉 |
| Prefix cache 的機制與打斷的條件 | `l08#i3`〈Prefix cache〉（l00 只留定義） |
| Prefix cache 省不下記憶體 | `l09#i4-4`〈Agent workload 的帳〉 |
| Compaction | 什麼會回來 `l02#i3-5`；漏了什麼、什麼時候做 `l04#i5-4`；幾步回本 `l08#i4-2` |
| Harness 改良的效果（Lewis） | `l04#i2-1`（留圖、結果、範圍半句） |
| 每個成功任務的成本 | `l01#i2-1` 引入，`l08#i1-3`〈成功率〉完整 |
| 產能數字（METR、Faros、OpenAI） | `l03#i3-3`〈產能數字怎麼讀〉：METR 2025 一句（含 METR 自己標成過時）、Faros 一句；`l01#i3` 只留一句加連結 |
| CLAUDE.md／AGENTS.md 的實驗（ETH） | `l02b#i1-4`：留結論兩三句；l06b 不再提 |
| Reward hacking、ImpossibleBench | `l07#i6-1`；`l06#i2-1` 一句 |
| Held-out、題目分三堆 | `l07b#i2-1`〈題目分三堆〉；`l07#i7-4`、`l08d#i5-1` 連過去 |
| 一次只改一件事的迴圈 | `l11#i4-1`〈Iteration loop〉（圖留在這裡）；`l08#i4` 一句 |
| Lethal trifecta、adaptive attack | `l08c#i1-3`、`l08c#i3-3`；l02、l02b、l05、l11 一句 |
| Claude Code 哪些防線算邊界 | `l08c#i7-3`（表收合）；sandbox 怎麼運作在 `l02#i4-4`，approval fatigue 在 `l02#i4-3` |
| 定義檔 `.claude/agents` 的寫法 | `l02#i3-6`〈Subagent〉；何時用 subagent 在 `l03#i6` |
| Plugin 的結構、scope、安裝指令 | 結構 `l02b#i5-1`；以 Superpowers 為例的 hook、信任邊界在 `l03b#i1-3`、`l03b#i1-7` |
| Caveman 的帳（總花費少多少 = 佔比 × 省幾成） | `l03b#i2-1`〈Token 帳單〉；l08、l08e 一句 |
| 記憶被下毒 | `l06b#i6`；`l02#i5-4` 一句 |
| 重試與冪等 | `l04b#i1-5` |
| Trace、span | `l01#i4-2`（定義留、環境變數收合） |
| Tool 的時間佔比（TraceLab） | `l08e#i4-2`〈Tool 時間〉 |
| Continuous batching 的動畫 | `l12#i3`〈Batching〉；`l09#i1-3` 只留定義與「能不能再收一個 request 看記憶體」 |
| Router、sticky session、LAS（Autellix 和 Agentix 是同一篇，正文統一叫 Agentix） | `l15#i2`、`l15#i3`；`l01#i4-1` 一句 |
| Sampling 參數 | `l09#i9`；l00 只留概念 |
| 改 KV cache 的架構 | l13b；`l09#i6` 留章首的圖、對照表、hybrid 的圖，五類各縮成一兩句加連結 |
| 每個 model 每 token 的 KV cache | `l09#i7-1`；`l13b#i7-2` 收合（不要併過去） |
| MoE 切到多張 GPU | `l12b#i4`；MoE 是什麼在 `l09#i5` |
| GPU 之間的線路與頻寬 | `l12b#i5-2`、`l12b#i5-3`；硬體故障率在 `l10b#i5-3` |
