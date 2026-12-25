## 錯｜#i5 ¶9（同一個說法還出現在：#i5 表2 列4 ‹怎麼拿回來›、‹是原本那一份嗎›、#i4 圖1 內容與圖上的字「Compaction：model 拿不回原文」；題庫也有，`docs/l04.html` 搜「拿不回」）
頁面寫：「留什麼由 model 決定，而摘要裡沒有指回原文的 handle：就算完整紀錄還在硬碟上（上圖的 trajectory），model 也不知道摘要漏了什麼、該去哪裡讀，所以對 model 來說，原文拿不回來。」
來源說：Claude Code 做完 compaction，會在摘要後面附一句，叫 model 需要細節時去讀完整紀錄，並給出檔案路徑。本機 v2.1.355 的 session 紀錄（2026-12-25，`isCompactSummary` 那一則）和 v2.1.74 的程式碼都有這一句。官方文件講 /rewind 的 Summarize 時也說原始訊息還在 transcript，「so Claude can still reference the details」。　https://code.claude.com/docs/en/checkpointing.md
為什麼不是我看錯：這一句的前一句點名「Claude Code 的 /compact 和自動 compaction」，所以講的就是 Claude Code。同一章圖5 的說明還建議「View 裡要留下指回紀錄的路徑」，Claude Code 正是這樣做。仍然成立的部分：model 不知道摘要漏了什麼；Claude API 的 compaction block 本身也沒有附路徑。官方文件沒有寫出那一句的確切字句，這點只有本機證據。
讀者會弄錯什麼：以為 compaction 之後細節一定沒了，不會叫 Claude 回去讀完整紀錄；自己寫 harness 時，也不知道附一個路徑就能補救。
建議改成：
- ¶9 小標：「Compaction：摘要換掉原文，model 不知道漏了什麼」
- ¶9：「留什麼由 model 決定，摘要本身不帶原文。Claude Code 會在摘要後面附上完整紀錄（上圖的 trajectory）的路徑，model 可以去讀；但它不知道摘要漏了什麼，就不會想到要去查。自己寫 harness 時，這個路徑要自己附。」
- 表2 列4：‹怎麼拿回來›「讀完整紀錄（harness 要附路徑）；但 model 不知道摘要漏了什麼」，‹是原本那一份嗎›「讀紀錄才是，摘要不是」
- #i4 圖1 圖上的字：「Compaction：model 不知道漏了什麼」，aria 的「原文拿不回來」改成「model 不知道漏了什麼」
把握：高（Claude Code）

## 過期｜#i5 圖6 內容（同一個說法還出現在：圖上的字「重讀：最多 5 個最近改過的檔案；超過 5,000 token 的只留路徑」）
頁面寫：「最多重讀 5 個最近改過的檔案」「加上重讀的檔案和 skill」
來源說：v2.1.345 起，compaction 之後 Claude 只拿到最多 5 個最近改過的檔案的路徑，要用再自己讀；檔案內容不再自動放回。Skill 本文照舊放回，每個前 5,000 token，合計 25,000。　https://code.claude.com/docs/en/context-window.md 、 https://code.claude.com/docs/en/skills.md
為什麼不是我看錯：文件那一列講的是「Files Claude read or edited」，寫明版本；頁面的圖說寫「依 Claude Code 的文件（2026-12）」，現在的文件不是這樣。
讀者會弄錯什麼：以為 compaction 之後，剛改的檔案內容還在 context 裡，看到 Claude 又去讀檔會以為出了問題。
建議改成：圖上「給路徑：最多 5 個最近改過的檔案，要用再讀」；格子「檔案、skill」改「檔案路徑、skill」；aria「加上重讀的檔案和 skill」改「加上檔案路徑和 skill」，「最多重讀 5 個最近改過的檔案」改「最近改過的檔案最多給 5 個路徑，要用再讀」。
把握：高

## 過期｜#i5 ¶15（同一個說法還出現在：#i5 ¶9「full summary 等快滿時把整段重寫一次」、#i5 圖6「快滿時」；題庫也有，搜「快滿」）
頁面寫：「自動 compaction 要等快滿才觸發，那時通常在任務中間」
來源說：現在原生 1M window 的 model（Fable、Sonnet 5 起、Haiku 5.5、Opus 4.7 起），預設的 auto-compact window 是 400K，約 367K 就做，是 window 的三分之一多。要用滿 1M 得自己跑 `/autocompact 1M`，那時約 967K 才做。　https://code.claude.com/docs/en/model-config.md （CANON 3）
為什麼不是我看錯：這一段寫明「指令依 Claude Code 2026-12 的文件」。200K 的 model 仍接近快滿才做，但 #i2 ¶6 自己說主流 model 已經是 1M。
讀者會弄錯什麼：看到 context 用了三成多就以為離自動 compaction 還很遠，沒有先挑斷點 /compact，結果在任務中間被摘要。
建議改成：¶15「自動 compaction 到了門檻就觸發（Claude Code 在 1M 的 model 上預設約 400K，不是等 1M 快滿；可用 /autocompact 調），那時通常在任務中間，摘要可能漏掉 model 正要用的細節，所以值得在到門檻之前自己動手，……」；¶9「full summary 到門檻時把整段重寫一次」；圖6「快滿時」改「到門檻時」。
把握：高

## 過頭｜#i5 ¶7（同一個前提也漏在：#i3 ¶8「Harness 可以在送出前改它」、#i5 ¶2–¶6 的 dedup、masking、sliding window 與 Lewis 那一套）
頁面寫：「Transformation 的代價：清舊結果讓 cache 重建（攢一批再清），也可能清掉後面要用的事實。」全章只列這兩個代價。
來源說：Claude 較新的 model 會檢查送回的 thinking block，它前面的 system、tools 或訊息有沒有改過。自己的程式清掉或縮短一筆已經送過的 tool 結果，後面的 thinking 就失效：Opus 5.6、Sonnet 5.6、Fable 5.2 預設回 400，Opus 5.5、Sonnet 5.5、Haiku 5.5、Fable 5.1 可能回 400。官方說要清舊結果就用 server 端的 context editing，它不會觸發這個檢查。　https://platform.claude.com/docs/en/build-with-claude/preserved-thinking/prefix-checks.md 、 https://platform.claude.com/docs/en/build-with-claude/preserved-thinking/change-tools-or-instructions.md
為什麼不是我看錯：文件〈Shorten or clear old results and images〉講的就是 masking 這個動作。用 Claude Code 的人不受影響，但這一章是站在寫 harness 的人的角度，¶8 還建議「寫 harness 時就照這個切」。把 thinking 全部拿掉、用沒有這個檢查的 model（例如 Opus 5）或別家的 model，也不會遇到。
讀者會弄錯什麼：照圖1 在自己的 harness 裡做 masking，接上 Opus 5.6、開著 thinking，第一次遮掉舊結果的那個 request 就被退回。
建議改成：在 ¶7 句尾加：「在 Claude 較新的 model 上還有一個限制：自己的程式改了已經送過的訊息，後面送回去的 thinking block 就失效，request 可能被退回（400）；用 server 端的 context editing 清就沒有這個問題。」小標跟著改成「……也可能清掉後面要用的事實，或讓 request 被退回」。
把握：高（文件明寫）；放不放進正文由主線決定，不放的話至少 #i3 ¶8 要指到限制

## 過頭｜#i5 ¶4
頁面寫：「N 不必調得很準：……N 從 5 加到 10，完成率只從 79.0% 升到 80.0%。」
來源說：同一張 Table 7，N＝3 是 74.0%，比 N＝5 低 5 個百分點；論文說 5 落在曲線的轉折點，再縮就會丟掉記帳需要的資訊。　https://arxiv.org/html/2606.10209
為什麼不是我看錯：頁面只引了往上調的那一半。
讀者會弄錯什麼：為了省 token 把 N 從 5 降到 3，以為差不多，實際完成率掉回接近保留全部歷史（71.0%）。
建議改成：「N 往上調差別不大，往下調會掉：做法相近的 Less Context（第 2 章的圖，只留最近 N 組 tool call）裡，N 從 5 加到 10，完成率只從 79.0% 升到 80.0%，降到 3 就剩 74.0%。」
把握：高

## 過頭｜#i1 表1 列3 ‹為什麼跟著 context 長›（連帶：#i1 ¶7「這兩組實驗都是問答任務」）
頁面寫：「window 越滿，model 越難從裡面找回資訊，放在中間的最容易漏（下面兩組實驗）」
來源說：Context Rot 把答案放在 11 個不同位置，在找答案那個任務上沒有看到明顯差別；它量到的是越長越不可靠。「中間最容易漏」只來自 Lost in the Middle（2023 年的 model）。Context Rot 另外還有照抄重複字的任務，不全是問答。　https://www.trychroma.com/research/context-rot 、 https://arxiv.org/abs/2307.03172v3
為什麼不是我看錯：¶6 分開介紹兩組實驗時寫得對，是表格把兩個結論都算到「兩組實驗」頭上。
讀者會弄錯什麼：以為較新的 18 個 model 也量到 U 形，把「不要放中間」當成已經重複驗證過的規則。
建議改成：表1「window 越滿，model 越難從裡面找回資訊（Context Rot）；較早的 model 還量到放在中間的最容易漏（Lost in the Middle），Context Rot 換 11 個位置沒看到明顯差別」；¶7「這兩組實驗都是單次問答或照抄的任務，不是 agent，……」
把握：高

## 過頭｜#i2 註 n-swebench ¶3
頁面寫：「把一個部分拿掉或換掉，其他全部不動，看分數掉多少。前面那張長條圖的 SWE-agent 就是一例：拿掉專用指令、只給 shell，從 18.0% 掉到 11.0%。」
來源說：Shell-only 是另一套 baseline，沿用 InterCode 的 bash 環境，prompt、示範和歷史的處理也和 SWE-agent 不同。論文自己的 ablation 在 Table 3：拿掉編輯指令 18.0%→10.3%，拿掉搜尋 18.0%→15.7%，保留全部歷史 18.0%→15.0%。　https://arxiv.org/html/2405.15793
為什麼不是我看錯：`guide/sources/l04.md` 第 272 行也記過，Shell-only 不放進 ablation 圖，因為它不是只換一個零件。
讀者會弄錯什麼：學到錯的 ablation 例子，把兩套系統的比較當成單一零件的貢獻。
建議改成：「SWE-agent 論文就有一例：拿掉編輯指令，其他不動，從 18.0% 掉到 10.3%。前面那張長條圖的「只給 shell」是另一套 agent，不算 ablation。」
把握：高

## 過頭｜#i2 註 n-swebench ¶1
頁面寫：「判分是跑該專案的測試，原本失敗、修完要通過的測試都過了才算解出。」
來源說：原本就會過的測試也要全部維持通過，才算解出；每題這類測試的中位數是 51 個。　https://arxiv.org/html/2310.06770 、 https://openai.com/index/introducing-swe-bench-verified/
為什麼不是我看錯：論文附錄寫明 FAIL_TO_PASS 與 PASS_TO_PASS 兩份清單都要過。
讀者會弄錯什麼：以為修好 issue 但弄壞別處也算解出；照這個定義自己建評估，會漏掉回歸測試。
建議改成：「判分是跑該專案的測試：原本失敗的要修到通過，原本會過的也不能壞，才算解出。」
把握：高

## 過頭｜#i5 表3 列3 ‹修法›
頁面寫：「在 tool 很多的內部評估題上，答對的比例從 49% 升到 74%，多 25 個百分點（一家公司的測試）」
來源說：49%→74% 是 Opus 4。同一句接著寫較新的 Opus 4.5 是 79.5%→88.1%，只多 8.6 個百分點。　https://www.anthropic.com/engineering/advanced-tool-use
為什麼不是我看錯：兩組數字在同一句，頁面只取差距大的那一組，也沒寫 model。
讀者會弄錯什麼：用現在的 model，預期做了 tool search 會多 25 個百分點。
建議改成：「答對的比例，Opus 4 從 49% 升到 74%，較新的 Opus 4.5 從 79.5% 升到 88.1%（一家公司的測試）」
把握：高

## 過頭｜#i1 註 n-loop ¶3
頁面寫：「只行動，動作背後沒有計畫，model 會重複同樣的動作。」
來源說：論文說只行動的那一組，拆不出子目標，也會搞不清楚環境現在的狀態。「重複先前的 thought 和 action」是論文點名 ReAct 自己特有的常見錯誤。　https://arxiv.org/html/2210.03629
為什麼不是我看錯：只行動的例子（圖 1 的 2a）是一直做出不合現況的動作，看起來也像重複，但論文把跳不出迴圈歸在 ReAct 的推理錯誤。
讀者會弄錯什麼：以為加了推理就不會重複動作；#i2 ¶8 講的停滯正好發生在有推理的 agent 上。
建議改成：「只行動，沒有推理，model 拆不出子目標，也記不住做到哪裡。」
把握：中

## 過頭｜#i1 ¶5
頁面寫：「所以圈數變 3 倍，總量大約變 9 倍。」
來源說：重算。用同頁圖2 的假設（開頭 10K、第 2 圈讀 8K、之後每圈 3K）：5 圈合計 100K，15 圈 535K，是 5.35 倍；10→30 圈 6.25 倍；30→90 圈 7.6 倍。
為什麼不是我看錯：「第 n 圈要送的就是 n 份」漏了每圈都重送的固定開頭，那一筆只隨圈數線性成長。圈數夠多才接近 9 倍，平方成長的方向沒錯。
讀者會弄錯什麼：拿 9 倍去估一般長度的 run，5→15 圈會高估約七成，10→30 圈約四成。
建議改成：「所以圈數變 3 倍，總量最多變 9 倍（固定的開頭只隨圈數線性增加，圈數越多越接近 9 倍）。」
把握：中（可以算合理的簡化）

## 過頭｜#i3 code1 內容
頁面寫：「2 misses (last 6m 10s ago, 310.2k tokens re-cached) ← 有人動到開頭」
來源說：misses 的常見原因是文件裡「會讓 cache 失效的動作」那份清單，包括換 model、改 effort、開 fast mode，不只是開頭被改。　https://code.claude.com/docs/en/costs.md 、 https://code.claude.com/docs/en/prompt-caching.md
為什麼不是我看錯：同一章表1 列4 自己也寫中途切換 model 會讓 cache 失效。
讀者會弄錯什麼：看到 misses 只去找誰改了 system prompt 或 tool，漏掉自己中途換過 model 或 effort。
建議改成：「← 開頭被改，或中途換了 model、effort」
把握：中

## 過頭｜#i3 ¶3
頁面寫：「auto memory 是 Claude Code 自己替這個專案記下的筆記檔。兩者每個 session 開頭都從硬碟讀進第 4 格。」
來源說：auto memory 開頭只載入索引 `MEMORY.md` 的前 200 行或 25KB，各條筆記的檔案要用才讀。　https://code.claude.com/docs/en/memory.md （CANON 16）
為什麼不是我看錯：CLAUDE.md 是整份載入，這一句把兩者寫成一樣。#i4 ¶9 說 window 裡只放一份小索引，那句是對的。
讀者會弄錯什麼：Claude 沒照某條筆記做時，不會想到那條筆記根本還沒被讀進來。
建議改成：「兩者每個 session 開頭都從硬碟讀進第 4 格（auto memory 只讀索引 MEMORY.md，各條筆記要用才讀）。」
把握：中

## 重開過的來源
https://code.claude.com/docs/en/context-window.md　compaction 後重載的清單；v2.1.345 起檔案只給路徑
https://code.claude.com/docs/en/model-config.md　1M 的 model 預設 auto＝400K，約 367K 就做；`/autocompact 1M` 約 967K
https://code.claude.com/docs/en/checkpointing.md　Summarize 之後原始訊息仍在 transcript，Claude 可參照
https://code.claude.com/docs/en/prompt-caching.md　三層與失效動作；compaction 那次 request 共用前綴；每個 model 各有 cache
https://code.claude.com/docs/en/costs.md　/usage 範例逐字相符；misses 與 expected rebuilds 的定義；hook 範例
https://code.claude.com/docs/en/memory.md　MEMORY.md 前 200 行或 25KB；有 paths 的 rule 用到才載入
https://code.claude.com/docs/en/skills.md　compaction 後 skill 每個 5,000 token、合計 25,000
https://code.claude.com/docs/en/tools-reference.md　Bash 結果約 30,000 字元以上存檔，給路徑加最多 2,000 字元預覽
https://code.claude.com/docs/en/how-claude-code-works.md　session 存成 JSONL；/context；/compact 可接 focus
https://platform.claude.com/docs/en/build-with-claude/prompt-caching.md　順序 tools→system→messages；read 與 write 倍率
https://platform.claude.com/docs/en/build-with-claude/context-editing.md　trigger 100,000、keep 3；server 端清；SDK compaction 已 deprecated
https://platform.claude.com/docs/en/build-with-claude/compaction-threshold.md　180,000／3,500 的範例；摘要用同一個 model
https://platform.claude.com/docs/en/build-with-claude/preserved-thinking/prefix-checks.md　哪些 model 檢查、哪些回 400
https://platform.claude.com/docs/en/build-with-claude/preserved-thinking/change-tools-or-instructions.md　自己清舊結果會讓 thinking 失效，改用 context editing
https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-use-with-prompt-caching.md　改 tool 定義全部失效；defer_loading 保住前綴
https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices　長文件放前、問題放後，最多 30%
https://developers.openai.com/api/docs/guides/prompt-caching　GPT-5.6 起 read 0.1×，數個 GPT-6.x 0.05×
https://arxiv.org/html/2608.26218　Lewis：Table 7 逐格相符；50%、最新 4 筆、越舊上限減半；沒有逐項 ablation
https://arxiv.org/html/2606.10209　Less Context：71.0／79.0／91.6；Table 5 的錯誤分類；Table 7 的 N＝3、5、10
https://arxiv.org/html/2606.29718　Xia：遠在 window 用完前就放棄；作者說能否推到軟體開發不明
https://arxiv.org/abs/2307.03172v3　75.8／57.2／53.8／55.4／63.2；closed-book 56.1%
https://www.trychroma.com/research/context-rot　18 個 model；11 個位置沒有明顯差異；一段干擾就變差
https://arxiv.org/html/2405.15793　SWE-agent：18.00%（54／300）、Shell-only 11.00%、Table 3 的 ablation
https://arxiv.org/html/2310.06770　SWE-bench：2,294 題、12 個 repo；兩類測試都要過
https://openai.com/index/introducing-swe-bench-verified/　500 題；FAIL_TO_PASS 與 PASS_TO_PASS 都要過
https://arxiv.org/abs/2509.16941　SWE-bench Pro：1,865 題、41 個 repo
https://arxiv.org/html/2210.03629　ReAct：只行動的失敗型態；重複動作是 ReAct 特有的錯
https://www.anthropic.com/engineering/advanced-tool-use　134K；77K→8.7K；Opus 4 49→74，Opus 4.5 79.5→88.1
https://www.anthropic.com/engineering/harness-design-long-running-apps　context anxiety；新 model 上拿掉 reset
https://claude.com/blog/lessons-from-building-claude-code-prompt-caching-is-everything　靜態在前、stub、compaction 共用前綴、buffer、SEV
https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus　hit rate、append-only、masking、留下錯誤、todo.md
https://openai.com/index/unrolling-the-codex-agent-loop　平方成長；命中時線性；改設定用附加訊息
https://developers.googleblog.com/en/architecting-efficient-context-aware-multi-agent-framework-for-production/　context 是 compiled view
https://www.dbreunig.com/2025/06/22/how-contexts-fail-and-how-to-fix-them.html　四種失敗，沒有 drift
https://simonwillison.net/tags/context-engineering　轉引 Karpathy 2025-06 的貼文（二手；原貼文沒開到）
