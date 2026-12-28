# 哪個題目在哪一堂講完整

同一個題目在好幾堂出現時，只有一堂講完整，叫主場；其他堂一句話加連結（`STYLE_ARTICLE.md` 第 0 節〈精簡〉第 7 類）。2026-12-25 全站精簡時整理，2026-12-26 重要性審核搬動後更新；之後新增或搬動就改這張表。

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
| 每個成功任務的成本 | `l01#i2-1` 引入，`l08#i1-3`〈成功率〉完整；榜上的「每題成本」怎麼換算在 `l07#i3-3` |
| Composite index（幾個 benchmark 合成的總分） | `l07#i3-5`；拿 Cyber Index 把五個問題跑一次在 `l07#x5` |
| Refusal／safety block 算成失敗、榜首叫不到 | `l07#i3-6`（`l07b#i1` 講的是自己的題組要放「該拒絕的題」，是另一件事） |
| 產能數字（METR、Faros、OpenAI） | `l03#i3-3`〈產能數字怎麼讀〉：METR 2025 一句（含 METR 自己標成過時）、Faros 一句；`l01#i3` 只留一句加連結 |
| CLAUDE.md／AGENTS.md 的實驗（ETH） | `l02b#i1-4`：留結論兩三句；l06b 不再提 |
| Reward hacking、ImpossibleBench | `l07#i6-1`；`l06#i2-1` 一句 |
| Held-out、題目分三堆 | `l07b#i2-1`〈題目分三堆〉；`l07#i7-4`、`l08d#i5-1` 連過去 |
| 一次只改一件事的迴圈（iteration loop） | `l07b#i2-2`〈怎麼比〉（六步的圖在這裡）；`l11#i4-1`、`l08#i4-4` 各一句 |
| LLM judge 的偏誤（答案順序、長度、同一家）與怎麼寫 judge | `l07b#i1-8`；校準怎麼過期的實例在同一節的收合註 `#t3` |
| 改 prompt 還是改 weights（prompt optimizer、SFT、RL、distillation、什麼時候才 fine-tune） | `l08d#i8`；l00、l04b 不提 |
| 檢索與 RAG（切段、BM25 加向量、rerank、怎麼量檢索） | `l04c`；找程式碼（grep first）在 `l04b#i3`，記憶的檢索在 `l06b#i4` |
| 隱私：AI 動手時把不該說的寫出去 | AI Safety（還沒上線），草稿只在 James 的本機，沒有放進 repo（2026-12-28 James：「隱私草稿不上」）；外洩的攻擊面在 `l08c#i1-3` |
| Paired comparison、flip、sign test | `l07b#i2-7`；`l07#i4-1`、`l08d#i7-2` 各一句 |
| 評估環境的資源下限與上限（requests、limits） | `l07b#i1-3`；資源改變分數的實驗在 `l07#i4-3` |
| 報分數的範本 | `l07b#i2-4`；要附哪五項的表在 `l07#i4-5` |
| Lethal trifecta | `l02#i5-2`（圖，和每一樣怎麼拿掉）；`l08c#i1-3` 一段（外洩要三樣、破壞只要兩樣）並連回去；l02b、l05、l11 一句 |
| Adaptive attack | `l08c#i3-3` |
| Claude Code 哪些防線算邊界 | `l08c#i7-3`（表收合）；sandbox 怎麼運作在 `l02#i4-4`，approval fatigue 在 `l02#i4-3` |
| 定義檔 `.claude/agents` 的寫法 | `l02#i3-6`〈Subagent〉；何時用 subagent 在 `l03#i6` |
| Plugin 的結構、信任邊界、安裝指令 | 結構 `l02b#i5-1`；信任邊界 `l02b#i5-5`；manifest、scope、安裝指令 `l02b#n-plugin`（收合）。以 Superpowers 為例的 hook 在 `l03b#i1-3`；換 harness 的成本在 `l03b#i3-1` |
| 擴充機制的對照表（什麼時候生效、誰觸發、擋不擋得住） | `l02b#i6-1`；`l02#i2-2` 只留結論一句 |
| Caveman 的帳（總花費少多少 = 佔比 × 省幾成） | `l03b#i2-1`〈Token 帳單〉；佔比怎麼算在 `l08#i2`，l08、l08e 正文不提 Caveman |
| 記憶被下毒 | `l06b#i6`；`l02#i5-4` 一句；定期用 `/memory` 檢查的建議在 `l02b#i1-7` |
| Secrets 與 transcript | `l02#i4-6`（為什麼留著）、`l02#i4-7`（修法、設定檔、指令）；`l11#i7` 只留四項清單 |
| 「做完」寫成檢查得了的條件 | `l03#i4`〈Verification〉；三部分的寫法在 `l11#i2`；檢查要真的抓得到在 `l06#i2-1` |
| Pipe 蓋掉 exit code 的實際輸出 | `l06#i2-1`；`l11#i3-1` 一句 |
| 拆幾份最快（協調成本的 U 形曲線） | `l05#i4-1`〈拆多細〉（估算式與每多拆一份的帳）；`l03#i2-3` 留 Amdahl 之後的那張圖並連過去 |
| 重試與冪等 | `l04b#i1-5` |
| Trace、span | `l01#i4-2`（定義留、環境變數收合） |
| Tool 的時間佔比（TraceLab） | `l08e#i4-2`〈Tool 時間〉 |
| Continuous batching 的動畫 | `l12#i3`〈Batching〉；`l09#i1-3` 只留定義與「能不能再收一個 request 看記憶體」 |
| Router、sticky session、LAS（Autellix 和 Agentix 是同一篇，正文統一叫 Agentix） | `l15#i2`、`l15#i3`；`l01#i4-1` 一句 |
| Sampling 參數 | `l09#i9`；l00 只留概念 |
| 改 KV cache 的架構 | l13b；`l09#i6` 留章首的圖、對照表、hybrid 的圖，五類的連結在對照表第一欄；對照表多一欄「瓶頸在哪個規格時有用」，怎麼選的判斷仍在 `l13b#i6-1` |
| Batching 攤得掉 weights、攤不掉 KV cache | 機制 `l09#i4-2`；價格那一面（input 與 output 的單價差）`l08#i3-7`；roofline 上的三個槓桿 `l10#i3-2` |
| 每個 model 每 token 的 KV cache | `l09#i7-1`；`l13b#i7-2` 收合（不要併過去） |
| MoE 切到多張 GPU | `l12b#i4`；MoE 是什麼在 `l09#i5` |
| GPU 之間的線路與頻寬 | `l12b#i5-5`（scale-up 與 scale-out）、`l12b#i5-2`、`l12b#i5-3`；硬體故障率在 `l12b#i7-1`，每櫃的電力與散熱在 `l12b#i7-2` |
| GPU 晶片的內部（SM、SIMT、Tensor Core 的指令、記憶體階層、Little's law） | `l10b#i1`；`l10#i4` 只留「peak 只有矩陣乘法拿得到」和 989 對 67 的表 |
