# l03b 修正紀錄（2026-12-25）

33 條：30 條改、1 條改一半（l03b-1 #14）、2 條不改（l03b-1 #12、l03b-2 #13）。每條都重開原始來源看過。另外順路改 2 條，別頁轉來的改 2 組。例外大多只寫進 `guide/sources/l03.md`，沒有進正文。

| 發現 | 定位 | 改／不改 | 改成什麼，或為什麼不改 | 覆核看了哪個網址 |
|---|---|---|---|---|
| l03b-1 #1 | #i1 表1 列3、¶3、¶17 | 改 | Command 和 skill 一樣，由 model 或你觸發；刪掉「效果和 command 一樣」 | https://code.claude.com/docs/en/skills.md 、https://raw.githubusercontent.com/JuliusBrussee/caveman/c5fea1e0/commands/caveman-init.md |
| l03b-1 #2 | #i1 ¶21、表3 列6、圖1 | 改 | 停下來等你的地方補到四處：選做法、核准設計、看計畫、收尾；圖1 多兩格深紅 | https://raw.githubusercontent.com/obra/superpowers/22f0b46/skills/writing-plans/SKILL.md 、…/finishing-a-development-branch/SKILL.md |
| l03b-1 #3 | #i1 code5 | 改 | 檢查指令連 plugin.json 一起看，用「;」接 ls。Monitors、LSP、mod 只寫進 sources | https://code.claude.com/docs/en/plugins/security.md 、https://code.claude.com/docs/en/plugins/manifest-reference.md |
| l03b-1 #4 | #i1 code5 | 改 | 官方輸出補 Permissions 兩行；註解改成清單不說腳本做什麼、MCP server 跑什麼 | https://code.claude.com/docs/en/plugins/measure.md 、https://code.claude.com/docs/en/plugins/cli-reference.md |
| l03b-1 #5 | #i1 表1 列4、#i2 註 n-caveman code1 | 改 | Caveman 的 5 個 MCP tool 不在 plugin 裡，要另外裝 | https://raw.githubusercontent.com/JuliusBrussee/caveman/c5fea1e0/.claude-plugin/plugin.json 、…/packages/cli/src/index.ts |
| l03b-1 #6 | #i1 圖9 | 改 | 最後一格從「PR」改成「修完再收尾：PR，或直接關 ticket」；draft PR 的時機只寫進 sources | https://raw.githubusercontent.com/mattpocock/skills/1fffdf0/skills/engineering/implement-spec/SKILL.md |
| l03b-1 #7 | #i1 圖11、註 n-l03 表1 列8 | 改 | Sandbox 預設關、只管 shell 指令；圖上第二行「只管 shell」 | https://code.claude.com/docs/en/sandboxing.md |
| l03b-1 #8 | #i1 ¶32 | 改 | 掃 skill 時也看 allowed-tools；bin/ 走一般權限規則這件事沒寫 | https://code.claude.com/docs/en/skills.md |
| l03b-1 #9 | #i1 註 n-plugin ¶8 | 改 | 只剩 agent 一個 key | https://code.claude.com/docs/en/plugins/manifest-reference.md 、https://code.claude.com/docs/en/changelog.md |
| l03b-1 #10 | #i1 註 n-plugin ¶9 | 改 | additionalContext 超過 10,000 字元只剩開頭的預覽 | https://code.claude.com/docs/en/hooks.md |
| l03b-1 #11 | #i1 ¶8 | 改 | 補合計最多 25,000 token，太早用的可能整份不回來；圖6 和題庫沒有寫錯，不動 | https://code.claude.com/docs/en/skills.md |
| l03b-1 #12 | #i1 註 n-plugin code1 | 不改 | 「作者改這個數字，你才更新得到」是必要條件，仍成立；marketplace 還要往前移 commit 是例外，寫進 sources | https://raw.githubusercontent.com/anthropics/claude-plugins-official/main/.claude-plugin/marketplace.json |
| l03b-1 #13 | #i1 ¶33 | 改 | Always-on 沒算 hook 注入的文字和 MCP tool，用 /context 才看得到 | https://code.claude.com/docs/en/plugins/measure.md |
| l03b-1 #14 | #i1 圖1（¶4 不動） | 改一半 | 圖上「兩邊的 model 完全一樣」改成主對話的；¶4「沒有換 model」照主句讀沒有錯，不加例外 | https://raw.githubusercontent.com/obra/superpowers/22f0b46/skills/subagent-driven-development/SKILL.md |
| l03b-1 #15 | #i1 ¶10 | 改 | 改成依 v7.0.2，2026-12-25 官方 marketplace 裝到的也是這版；v7.1.0 的差別寫進 sources | https://raw.githubusercontent.com/obra/superpowers/main/RELEASE-NOTES.md |
| l03b-1 #16 | #i1 註 d1 表1 列13 | 改 | 「repo 裡的進度紀錄」改「一份進度紀錄」 | https://raw.githubusercontent.com/mattpocock/skills/1fffdf0/skills/productivity/handoff/SKILL.md |
| l03b-1 #17 | #i1 註 n-plugin ¶4 | 改 | Codex 先讀 .codex-plugin/，沒有才讀 .claude-plugin/ | https://raw.githubusercontent.com/mattpocock/skills/1fffdf0/.agents/adr/0002-ship-as-a-claude-code-plugin.md |
| l03b-1 #18 | #i1 ¶23 | 改 | Conflict 由 implementer 交件前先解一次，剩下的才給 merger | 同 #6 |
| l03b-2 #1 | #i2 圖3、圖4、¶5、¶6、¶7、表1 列1 | 改 | Cache write 單價 12.5，全部重算（見下）；長條照新比例重畫 | https://platform.claude.com/docs/en/about-claude/pricing |
| l03b-2 #2 | #i2 圖4、¶5、收合 x1 ¶7 | 改 | 圖4 標題與圖說寫明總花費是本文換算；¶5 段尾加 JetBrains 自己估的（每個任務便宜一成左右，整輪加總反而更貴） | https://blog.jetbrains.com/ai/2026/07/speak-to-ai-agents-like-cavemen-tosave-tokens/ |
| l03b-2 #3 | #i2 code1、¶10 | 改 | 標記換成 proxy 真正用的 <<ccr:…>>，接在結尾；舊的來源紀錄加了更正 | https://raw.githubusercontent.com/JuliusBrussee/caveman/c5fea1e0/proxy/internal/gateway/proxy.go |
| l03b-2 #4 | #i2 ¶17 | 改 | 「理由都」改「其中幾份的理由」 | https://github.com/mattpocock/skills/tree/main/.out-of-scope（11 份逐份看） |
| l03b-2 #5 | #i2 表3 列2、註 n-caveman code2 | 改 | Tool search 在 v2.1.304 起照常開，更早的版本才預設關閉 | https://code.claude.com/docs/en/changelog.md 、https://code.claude.com/docs/en/mcp.md |
| l03b-2 #6 | #i2 表3 列3 | 改 | 1M context 已經沒有差別；列留著，內容換成 MCP server 提供的 skill（接上 proxy 不能用） | https://code.claude.com/docs/en/model-config.md 、https://code.claude.com/docs/en/mcp.md |
| l03b-2 #7 | #i2 收合 x1 表2 列1 | 改 | 1.15 倍是最貴的那個 model；改成四個 model 三個變貴、一個變便宜 | https://arxiv.org/html/2606.24083（表 3） |
| l03b-2 #8 | #i2 收合 x1 表1 列1 ‹本文對照› | 改 | 補小 model 的證據：Qwen3.5-9B 五個都掉分，Gemma-4-E4B 都沒掉 | https://arxiv.org/html/2606.24083（表 11） |
| l03b-2 #9 | #i2 ¶17 | 改 | 沒有 hook、也沒有別的辦法在開場放進文字，才退回靠 description | https://raw.githubusercontent.com/obra/superpowers/main/docs/porting-to-a-new-harness.md |
| l03b-2 #10 | #i2 圖2 說明 | 改 | 「只有 proxy」改成「靠 proxy」，寫明那一列是 Claude Code 的 hook | https://github.com/google-gemini/gemini-cli/blob/main/docs/hooks/reference.md 、https://code.claude.com/docs/en/plugins/mods/events.md |
| l03b-2 #11 | #i2 code1 | 改 | 寫明假設 harness 沒有先截斷 | https://code.claude.com/docs/en/tools-reference.md |
| l03b-2 #12 | #i2 ¶12、表2 列2 | 改 | 拿掉「永遠」「每一圈」；重壓的例外只寫進 sources | https://raw.githubusercontent.com/JuliusBrussee/caveman/c5fea1e0/docs/technical/proxy-and-providers.md |
| l03b-2 #13 | #i2 ¶7 | 不改 | 壓過的內容之後 cache read 也會少是對的，但結論「要用自己的任務量」已經涵蓋；驗算（約 11%）寫進 sources。8% 改 10% 算在 #1 | https://raw.githubusercontent.com/JuliusBrussee/caveman/c5fea1e0/benchmarks/trim2-bench/results/claude-REPORT.md |
| l03b-2 #14 | #i2 ¶5 | 改 | 刪「多數 model 的單價比例」，寫明 cache read 照 input 的一成算；最低的說法改成「相對於 input」 | https://platform.claude.com/docs/en/about-claude/pricing |
| l03b-2 #15 | #i2 收合 x1 表1 列1 ‹根據› | 改 | 補：示範的例子也換成短的 | https://arxiv.org/abs/2401.05618（II-C、I-D） |
| 順路 | #i2 收合 x1 ¶4 | 改 | +0.06% 的連結改到三次合計那一份 | https://github.com/JuliusBrussee/caveman/issues/727 |
| 順路 | #i1 註 n-l03 表1 列6 | 改 | 「快滿時」改「太長時」（CANON 3） | CANON |
| 別頁轉來 | #i1 註 n-l03 表1 列2 | 改 | Session 改成「一段對話從頭到尾」，和 l02b 一致 | CANON 15 |
| 別頁轉來 | #i1 註 n-l03 表1 列12、註 d1 表1 列13、¶22 | 改 | 連到 l03 #i7-3 的三處改叫 Lock file；「一件一件講」改「講到那一步」 | notes/fact/fix/l03.md |

## 帳單的數字怎麼來的（python 重算）

單價以 base input = 10 計：cache read 0.1× = 1、cache write 1.25×（5 分鐘）= 12.5、output 5× = 50。原本 cache write 寫 10，漏了 1.25×。

| 數字 | 算式 | 結果 | 頁面寫 |
|---|---|---|---|
| 合計 | 100×1 + 1×12.5 + 0.2×50 | 122.5 | 122.5（原 120） |
| cache read 佔比 | 100 ÷ 122.5 | 81.63% | 82%（原 83%） |
| cache write 佔比 | 12.5 ÷ 122.5 | 10.20% | 10%（原 8%） |
| output 佔比 | 10 ÷ 122.5 | 8.16% | 8%、8.2%（原 8.3%） |
| input 佔比 | 112.5 ÷ 122.5 | 91.84% | 92%、91.8%（原 91.7%） |
| README 的 skill | output 佔比 × 65% | 5.31% | 5.3%（原 5.4%） |
| JetBrains 的 skill | output 佔比 × 8.5% | 0.69% | 0.7%（不變） |
| Proxy | input 佔比 × 33.2% | 30.49% | 30.5%（原 30.4%） |
| Fable 5.2 的 output 佔比 | 10 ÷ (25 + 12.5 + 10) | 21.05% | 21%（原 22%） |
| Fable 5.2，JetBrains 的 skill | 上一列 × 8.5% | 1.79% | 不到 2%（不變） |

圖3 長條（全寬 704，從 x=8 起）：cache read 574.7、cache write 71.8、output 57.5。
圖4 長條（全寬 560，從 x=8 起）：input 514.3、output 45.7；深紅依序 29.7、3.9、170.7。
k9p／k9q 自成一例（其餘 input 10、output 50），題幹自己給了單價，沒有跟著改。

## 改到的單位

#i1 註 n-l03 表1 列2 ‹一句話›
#i1 註 n-l03 表1 列6 ‹一句話›
#i1 註 n-l03 表1 列8 ‹一句話›
#i1 註 n-l03 表1 列12 ‹一句話›
#i1 註 n-l03 表1 列12 ‹在哪裡›
#i1 表1 列3 ‹誰觸發›
#i1 表1 列4 ‹三個案例›
#i1 ¶3
#i1 圖1 說明
#i1 圖1 內容
#i1 ¶8
#i1 ¶10
#i1 註 n-plugin ¶4
#i1 註 n-plugin ¶8
#i1 註 n-plugin ¶9
#i1 ¶17
#i1 註 d1 表1 列13 ‹對到 Multi-agent Workflows 與這堂›
#i1 表3 列6 ‹Superpowers›
#i1 ¶21
#i1 ¶22
#i1 圖9 內容
#i1 ¶23
#i1 圖11 內容
#i1 ¶32
#i1 code5 內容
#i1 ¶33
#i2 code1 內容
#i2 圖2 說明
#i2 圖3 內容
#i2 圖4 說明
#i2 圖4 內容
#i2 ¶5
#i2 ¶6
#i2 表1 列1 ‹花費少›
#i2 ¶7
#i2 ¶10
#i2 表2 列2 ‹怎麼壓›
#i2 ¶12
#i2 表3 列2 ‹接上 proxy 之後›
#i2 表3 列3 ‹功能›
#i2 表3 列3 ‹接上 proxy 之後›
#i2 表3 列3 ‹設定檔補得回來嗎›
#i2 註 n-caveman code1 內容
#i2 註 n-caveman code2 內容
#i2 ¶17
#i2 收合 x1 表1 列1 ‹根據›
#i2 收合 x1 表1 列1 ‹本文對照 / （2026-10）›
#i2 收合 x1 表2 列1 ‹結果›
#i2 收合 x1 ¶7

## 改了題意的題

- k1b：題幹改問觸發的方式，正確選項從「只有你打了它才執行」換成「沒有不一樣，model 或你都能叫」；原本的正確選項變成錯的
- k13a：正確選項改成「幾個功能會被關掉，例如遠端接手 session」，不再說一部分靠設定補回
- k15c：題幹補「也沒有別的辦法在開場放進文字」
- k9e：題幹和答案的 8% 改 10%；x2：題幹的 83／8／8 改 82／10／8，答案 8.3%、5.4% 改 8.2%、5.3%（`num_own` 一起改）
- 只跟著正文換字、題意沒變：k2a、k4a、k5c、k7f、k8c、k9d、k12b、x3、x4
- 觀念 k1.2、k1.4、k3.9、k3.10、k4.2、k4.9、k5.1、k5.3、k7.6–k7.8、k8.3、k8.5、k9.7、k9.9、k9.10、k12.3、k13.1、k13.4、k15.3、k15.7、k15.8 也同步

## 別頁也要改

- `docs/dag.json` 節點 `cost-breakdown` 的 why：「can only be rewritten before the request leaves, which only a proxy can do」，Gemini CLI 的 BeforeModel hook 也做得到，建議改成「which takes a proxy in Claude Code」

## 要主線決定

- 第 2 章的章名「input 只有 proxy 管得到」嚴格說只對 Claude Code 這類 harness 成立（同上一條的理由）。章名連著側欄、題庫和 DAG，這次沒有動。
- JetBrains 自己估每個任務便宜約 10%，和本文換算的 0.7% 差很多，原文沒有給 input 的 token 數，對不起來。頁面兩個都寫了，並標明哪個是換算；「回答寫短對帳單幾乎沒影響」這句標紅的結論沒有動，要不要放軟請決定。


## 主線在審查之後改的

- 第一輪 8 個 BLOCK 與 #i1 ¶3、¶33、#i2 表3 列2 的 NIT：關卡三格和「問問題、選做法」分開；handoff 對到「每次重開先讀進度紀錄」；code5 補讀 format.sh；圖3 註明 2K 算 1；#i2 ¶5 砍掉換 model 的驗算；`_CLAUDE_CODE_ASSUME_FIRST_PARTY_BASE_URL` 照 Caveman 原始碼的註解寫明作用（換位址後 1M context 縮回 200K）；x1 表寫明掉分的是 GPT-3.5、CAVEWOMAN 是論文。
- 第二輪 2 個 BLOCK：#i2 ¶5 寫明套的是 JetBrains 的 8.5%；#i1 ¶32 `bin/` 的執行檔由 model 用 shell 呼叫（plugins-reference），權限規則看得到指令、看不到程式內容。
