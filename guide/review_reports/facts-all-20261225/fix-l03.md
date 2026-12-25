# l03 修正紀錄（2026-12-25）

33 條發現，其中兩條兩份重複（subagent 上限、3 到 5 個），合起來是 31 件：改 30 件，不改 1 件（#i7 ¶7）。另外順路改 2 件。每件都重開原始來源看過，順路的第二件除外。

| 出處 | 定位 | 改／不改 | 改成什麼或為什麼不改 | 覆核看了哪個網址 |
|---|---|---|---|---|
| l03-1 | #i1 表1 列2、#i6 ¶12（subagent 同時上限） | 改 | 20 個改 64 個（預設）；表上補「一輪通常派幾個」。l03-2 第 1 條是同一件事 | https://code.claude.com/docs/en/sub-agents.md 、https://code.claude.com/docs/en/changelog.md |
| l03-1 | #i1 表1 列1、#i1 ¶4、#i5 ¶3（手動平行約 3 個） | 改 | 3 到 5 個，表上連官方的使用建議。#i5-2 小標、側欄、題庫標題一起改。l03-2 第 4 條是同一件事 | https://support.claude.com/en/articles/14554000-claude-code-power-user-tips |
| l03-1 | #i1 ¶4（持有計畫的一方決定上限） | 改 | 「撐得到幾個」改「總共協調得了幾個」，script 是「前後總共可以派到 1,000 個」，和「同時幾個」分開 | https://code.claude.com/docs/en/workflows.md |
| l03-1 | #i3 ¶2、code1、圖2（穩定條件） | 改 | 到達率要小於服務率；剛好一樣快也會慢慢變長。小標刪「能持平的」；圖 2 補「交件都準時」 | https://en.wikipedia.org/wiki/M/M/1_queue ；自己模擬一次 |
| l03-1 | #i3 圖3（Faros 三項產出） | 改 | 圖上的字與 aria 都改成每人完成的 Epic、Task、每人 merge 的 PR | https://faros.ai/blog/ai-acceleration-whiplash-takeaways |
| l03-1 | #i3 表1 列2、列3、¶11（METR） | 改 | 2025-07 註明 METR 已標明過時；2026-02 補「多半低估」 | https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/ 、https://metr.org/blog/2026-02-24-uplift-update/ |
| l03-1 | #i4 表1 列1（額度用完） | 改 | 「額度」改「API 帳號的餘額」；訂閱的 usage limit 只會暫停，只記在來源檔 | https://code.claude.com/docs/en/goal.md |
| l03-1 | #i4 表1 列3（不寫間隔的 /loop） | 改 | 補「或 30 天後到期」 | https://code.claude.com/docs/en/scheduled-tasks.md |
| l03-1 | #i4 ¶17（先切到 auto mode） | 改 | 「先切到」改「先確認開的是」；段尾補 claude -p 要自己加 --permission-mode auto。長了三成多，多的是那個參數 | https://code.claude.com/docs/en/permission-modes.md |
| l03-1 | #i2 ¶8（派工變成一件一件來） | 改 | 改成「下一批工作要等主對話講到那一步才派得出去」，比原句短 | https://code.claude.com/docs/en/sub-agents.md |
| l03-1 | #tldr ¶1（只快了大約 4 倍） | 改 | 補前提：其中只要有兩成只能一件一件做，就只快 4 倍 | 重算 Amdahl：1 ÷ (0.2 + 0.8 ÷ 16) |
| l03-2 | #i6 表2 列1、#i6 ¶1、圖1、#i7 ¶3（做完就結束、就丟掉） | 改 | subagent 可以 resume。刪「return 之後就釋放」「做完 context 就丟掉」；留在主對話的理由換成每一輪都要主 agent 轉手、回來的只有摘要 | https://code.claude.com/docs/en/sub-agents.md |
| l03-2 | #i5 ¶5（什麼時候該傳仍是你決定） | 改 | agent 也會自己決定傳，但不一定每次都想得到 | https://code.claude.com/docs/en/cross-session-messaging.md |
| l03-2 | #i5 收合 x2 ¶7（晚期預算少） | 改 | 分岔後的預算每個時間點都一樣，第二個原因換成累積的東西多 | https://arxiv.org/html/2610.32196v1 、https://raw.githubusercontent.com/JeixHuang/SWE-Shift/main/src/swe_shift/runner/paired.py |
| l03-2 | #i7 ¶4（CooperBench 和誰比） | 改 | 對照組是一個 agent 做完兩個 feature | https://arxiv.org/html/2601.13295 |
| l03-2 | #i7 ¶10、¶11（Optimistic locking） | 改 | 小標改「Lock file：…搶任務」；只有搶任務的那一步是 optimistic，搶到之後是一般的鎖 | https://martinfowler.com/eaaCatalog/optimisticOfflineLock.html 、https://martinfowler.com/eaaCatalog/pessimisticOfflineLock.html |
| l03-2 | #i7 圖1（Task list） | 改 | 圖上改「共用；較新的 model 預設沒有」，標題刪「自己認領工作」。打開的環境變數只記在來源檔 | https://code.claude.com/docs/en/agent-teams.md 、https://code.claude.com/docs/en/tools-reference.md |
| l03-2 | #i6 註 n-claude-code ¶2（plan mode） | 改 | 刪「只能」，補規劃時跑的 shell 指令仍可能改到檔案 | https://code.claude.com/docs/en/permission-modes.md |
| l03-2 | #i8 ¶13、圖3（保證包到哪裡） | 改 | host 查的是身分、權限、Ticket 有沒有效、tool 的參數；算不算在範圍內由 worker 判斷。圖 3 加一行「但管不到 worker 的 shell 指令」 | https://github.com/deepseek-ai/dsh-superagent-prototype/tree/main/docs （002、003、004） |
| l03-2 | #i8 表1 列4（CI 結果） | 改 | 「不能」改「預設不能」：main 的 CI、一般的 bot 都可以設成候選 | https://github.com/deepseek-ai/dsh-superagent-prototype/tree/main/docs （002） |
| l03-2 | #i8 表1 列2（不在名單上的人） | 改 | 補一句：那串留言已經有 Ticket 時，仍會送給負責的 worker | https://github.com/deepseek-ai/dsh-superagent-prototype/tree/main/docs （002） |
| l03-2 | #i8 圖1（aria） | 改 | 名單是 host 查的，主 Session 接過的是查過的留言 | https://github.com/deepseek-ai/dsh-superagent-prototype/tree/main/docs （002） |
| l03-2 | #i8 ¶10（14 個工具全是路由用的） | 改 | 14 個用在路由、回話和設定；不讀程式碼靠 prompt 規定，不是工具限制 | https://github.com/deepseek-ai/dsh-superagent-prototype/tree/main/docs （007） |
| l03-2 | #i8 ¶11（只有兩條路） | 改 | 限定成「系統送進來的外來資訊」 | https://github.com/deepseek-ai/dsh-superagent-prototype/tree/main/docs （002、003） |
| l03-2 | #i7 ¶9（同一支再跑一次） | 改 | 改成「請主 agent 用同一支 script 重跑」，才會沿用上次的結果 | https://code.claude.com/docs/en/workflows.md |
| l03-2 | #i7 ¶8、code2（/workflows 的 token 數） | 改 | ¶8 改「看花了多少 token」，不指定畫面；code2 註解改「各做了什麼」 | https://code.claude.com/docs/en/workflows.md 、https://code.claude.com/docs/en/costs.md |
| l03-2 | #i7 ¶7（預設少於 10 個 agent） | 不改 | 原句沒有錯，是漏講預設的規模建議。補進去那一段會多一個數字，也蓋住「一個 subagent 做好幾個檔案」這句，所以只記在來源檔 | https://code.claude.com/docs/en/workflows.md |
| l03-2 | #i5 收合 x2 code1（..main） | 改 | 先 git fetch origin，再和 origin/main 比、merge origin/main | https://code.claude.com/docs/en/worktrees.md |
| l03-2 | #i7 ¶13（merge conflict） | 改 | 很頻繁，但 agent 多半自己解得掉 | https://www.anthropic.com/engineering/building-c-compiler |
| l03-2 | #i6 ¶10、表1 列2（Plan） | 改 | 「做研究」改「設計（實作）計畫」 | https://code.claude.com/docs/en/sub-agents.md |
| l03-2 | #i6 code2（@-mention） | 改 | 「一定會派」改「指定派」 | https://code.claude.com/docs/en/sub-agents.md |
| 順路 | #i6 註 n-context ¶1（request 的順序） | 改 | tool 定義移到 system prompt 前面（CANON 第 1 條） | https://platform.claude.com/docs/en/build-with-claude/prompt-caching |
| 順路 | #i6 圖1、註 n-context ¶6（快滿、不可逆） | 改 | 「快滿時」改「太長時」（CANON 第 3 條）；「有損又不可逆」改「會丟細節」（CANON 第 21 條） | CANON 引的 Claude Code 文件，這次沒有另外重開 |

沒有增減段落、列、圖或表。標題改了三個（#i3-1、#i5-2、#i7-3），正文、側欄、題庫一起改。

## 改到的單位

#tldr ¶1
#i1 ¶4
#i1 表1 列1 ‹一次幾個›
#i1 表1 列2 ‹一次幾個›
#i2 ¶8
#i3 ¶2
#i3 code1 內容
#i3 圖2 說明
#i3 圖2 內容
#i3 圖3 內容
#i3 表1 列2 ‹結果›
#i3 表1 列3 ‹結果›
#i3 ¶11
#i4 ¶17
#i4 表1 列1 ‹什麼時候停›
#i4 表1 列3 ‹什麼時候停›
#i5 ¶3
#i5 ¶5
#i5 收合 x2 ¶7
#i5 收合 x2 code1 內容
#i6 ¶1
#i6 圖1 內容
#i6 註 n-context ¶1
#i6 註 n-context ¶6
#i6 表1 列2 ‹派出去的是誰›
#i6 表1 列2 ‹一開始拿到什麼›
#i6 表1 列2 ‹你在對話裡講好的規則，它怎麼知道›
#i6 註 n-claude-code ¶2
#i6 表2 列1 ‹情況 / 為什麼›
#i6 表2 列1 ‹交給誰›
#i6 ¶10
#i6 code2 內容
#i6 ¶12
#i7 圖1 內容
#i7 ¶3
#i7 ¶4
#i7 code2 內容
#i7 ¶8
#i7 ¶9
#i7 ¶10
#i7 ¶11
#i7 ¶13
#i8 圖1 內容
#i8 ¶10
#i8 ¶11
#i8 ¶13
#i8 圖3 內容
#i8 表1 列2 ‹之後怎麼走›
#i8 表1 列4 ‹能起頭工作嗎›

## 改了題意的題

- k18b：正確選項改成「多半要你搬過去；A 也可能自己傳，但不保證」，why、答案跟著改
- k22a：正確選項從「每討論一輪就要再派一個」換成「每一輪都要主 agent 轉手，回來的又只有摘要」，另外兩個選項的 why 重寫
- k30a：題幹從「把 secret 貼出來」換成不在名單上的人留言「幫我開一張工單」。Worker 的 shell 會不會洩漏 secret，host 擋不住，原題的答案不成立
- k25d、k25g：一個選項換說法（task list 不再提 file lock；成功率改成和一個 agent 做完兩個比），題幹沒變
- k25q（翻轉題）：第二個選項的 why 換理由，選項的字沒動，和它的另一題仍然一字不差
- 只跟著正文換字、題意沒變：k2a、k5c、k9b、k14d、k20a、k20c、k27a、k27b、k27d、k29c、k30c

## 別頁也要改

- `docs/l03b.html`：連到 `l03.html#i7-3` 的地方還寫「Optimistic locking」（三處，現在在第 145、453、539 行；那一頁有人在改，行號會動），這一頁的小標已改成「Lock file：沒有 lead 時，agent 用 git push 搶任務」。第 145 行的「派工就不必等主對話一件一件講」也可以順手改成「不必等主對話講到那一步」。

## 要主線決定

沒有

## 第一輪審查後

10 個 BLOCK 都改了，沒有不改的。審查者說矛盾的六處都核對過（五處看原始來源，n-context 那一處看 l04）。

| 定位 | 怎麼修 | 看了哪個來源 |
|---|---|---|
| #i1 ¶4、表1 列1、2、4 | 分開同時數和累計數：你同時 3 到 5 個就滿；script 同時只跑 16 個，但做完一個補一個，總共 1,000 個。表上每一格都標「同時」或「前後總共」 | workflows.md、sub-agents.md |
| #i3 ¶2 | 補上少的那一步：沒東西看的時候你閒著，這段時間存不起來，補不回後面的塞車 | 推理（M/M/1 的結論不變） |
| #i3 表1 列3 | 18% 和 4% 各標是誰：參加過上一次的人、新找來的人；兩組的區間都跨過 0 | METR 2026-02 |
| #i3 ¶11 | 範圍限定成「表裡這幾份」，不再和 ¶12 的 Anthropic 實驗矛盾；低估的理由照原文：很多人不把最想用 AI 做的任務拿來參加 | METR 2026-02 |
| #i6 註 n-context ¶6 | 「排在最後」改「前三種不夠時才用」，和 l04 第 5 章「先用規則刪，最後才寫摘要」一致 | 頁面自己的 l04 |
| #i6 ¶12 | 寫明 64 只擋同一時間，不擋總花費 | sub-agents.md |
| #i7 圖1，連同 #i1 圖3、表1 列3 | 統一成：計畫在 lead 手上，task list 是選用的，較新的 model 預設不開，沒開時由 lead 派工、靠訊息協調。aria 補了為什麼跟著 model 走。#i1 圖3 改了四處字（C 的小標、方塊、底下那句、圖例） | workflows.md、agent-teams.md、tools-reference.md |
| #i7 ¶9 | 第一種例外補上什麼時候會發生：前一個重做後結果變了，用到它的 prompt 也跟著變。刪「只寫規則、沒寫原因」，文件現在有寫 | workflows.md |
| #i8 表1 列2 | 刪聊天群和已有 Ticket 的那半句，例子換成「新開的 issue」，和圖1、¶1 的只有 GitHub 一致 | dsh-superagent 002 |
| #i8 表1 列4 | 第三欄補「團隊把它們設成候選之後，和上一列一樣」，和 ¶4「CI 紅了自己去修，先只記錄」接得上 | dsh-superagent 002 |

審查者列的兩句「可以刪」（#i7 code2、#i8 ¶10）沒有動：不是 BLOCK，也沒有錯。

題庫同步：觀念 k2.1、k2.2、k2.4、k2.6、k9.3、k9.8、k24.4、k25.1、k26.8、k30.4；題目 k2a、k2b、k9b、k20c 只改答案（k9b 另改一個選項的 why）。題幹、選項、題意都沒有變。

這一輪改到的單位（前面清單沒有的標 ＋）：#i1 ¶4、＋#i1 圖3 內容、#i1 表1 列1、列2 ‹一次幾個›、＋#i1 表1 列3 ‹中間結果在哪›、＋#i1 表1 列4 ‹一次幾個›、#i3 ¶2、#i3 表1 列3 ‹結果›、#i3 ¶11、#i6 註 n-context ¶6、#i6 ¶12、＋#i7 圖1 說明、#i7 圖1 內容、#i7 ¶9、#i8 表1 列2 ‹之後怎麼走›、＋#i8 表1 列4 ‹之後怎麼走›


## 主線在審查之後改的

- #i3 ¶11：「感覺變快不算數」補上依據（2025 年那次實際多花時間，做完仍以為變快）。
