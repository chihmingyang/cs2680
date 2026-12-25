# l08d-1 查證結果：不是 OK 的（#top、#tldr、#i1–#i7）

引用的 11 篇論文都查過 arXiv 最新版（2026-12-25）。只有 2607.13683 有比頁面新的版本（v2，2026-07-30），其餘 10 篇頁面用的就是最新版。

## 錯｜#i3 code1 內容（同一個說法還出現在：#i3 ¶7「計數要加一」由 Curator 寫、#i3 ¶10；#i3 ¶3「依據是任務的成敗」要一起看）
頁面寫：[s-014] helpful=9 harmful=0 ← 用了這一條之後，9 次成功、0 次失敗
來源說：計數記的是這一條被「標成」有幫助或有害幾次（"how often it was marked helpful or harmful"），不是任務成敗的次數。官方 repo 裡，由 Reflector（LLM）替用到的每一條標 helpful、harmful 或 neutral，程式照標記加一；Curator 只新增條目。　https://arxiv.org/html/2510.04618 §3.1、https://github.com/ace-agent/ace（ace/prompts/reflector.py、playbook_utils.py）
為什麼不是我看錯：code1 的內容是本文編的，但說明寫「欄位依 ACE 論文」，所以欄位的意思要照論文。論文與官方 code 都是 model 做的標記；沒有 label 時，任務成不成功根本沒有人告訴它。
讀者會弄錯什麼：把 helpful=9 當成成功率的統計，照它自動刪條目。它其實是 model 自己的判斷，正是第 2 章說不能單獨相信的那種 signal。
建議改成：
- code1：「← 被標過 9 次有幫助、0 次有害」
- ¶7：「Reflector 讀這次的 transcript，寫出學到什麼，並替用到的每一條標有幫助或有害，程式照標記把計數加一。Curator 把學到的寫成 delta：新增哪幾條。」
- ¶10 句尾加：「不過這個標記是 model 自己的判斷，不是任務成敗的統計。」
把握：高

## 錯｜#i4 ¶9（同一個說法還出現在：#i1 表1 列5 ‹代價›「花費比較高（第 4 章有一組數字）」）
頁面寫：代價是花費：同一份實驗裡，留 archive 的那一次 API 費用約 22,000 美元，只留最新版的對照約 10,000 美元。
來源說：兩個對照組「不管哪一個」都約 10,000 美元。其中 w/o self-improve 那一組一樣留 archive（附錄 Algorithm 2 每一版都加進 archive），只是 proposer 固定，也是約 10,000 美元。　https://arxiv.org/html/2505.22954 附錄 E.1、Algorithm 2
為什麼不是我看錯：兩個金額本身都對，錯的是歸因。留 archive 的有兩組，一組 22,000、一組 10,000，所以差額不能算在 archive 頭上。論文沒有解釋差額從哪裡來。
讀者會弄錯什麼：以為留 archive 要多花一倍的錢，因此放棄留舊版。
建議改成：
- ¶9：「代價是每一版都要存、要管，還要決定從哪一版改。花費不一定比較高：完整的 DGM 約 22,000 美元，但同樣留 archive、只把 proposer 固定住的那一組約 10,000 美元，和只留最新版的一樣。」
- #i1 表1 列5 ‹代價›：「每一版都要存、要管，還要決定從哪一版改。」
把握：高

## 過期｜#i7 ¶6（同一個名字還出現在：#i7 ¶3、頁尾引用來源的連結文字）
頁面寫：Gated Semantic Quality-Diversity（2026-07）。……held-out 上的進步有 9 到 15.5 個百分點，是 search set 上進步的 86% 到 147%，沒有出現 DarwinX 那種落差。
來源說：v2（2026-07-30）改名 HarnessBank，數字也更新了。七個 benchmark 有六個過門檻，held-out 多 9 到 15.4 個百分點，保留 search set 進步的 65% 到 148%。最低的是 LiveCode：+21.0 變 +13.7。沒過的是 SWE-bench：+13.9 變 +5.1，只有 26 題，作者標成初步結果。　https://arxiv.org/html/2607.13683v2 Table 1
為什麼不是我看錯：頁面的數字和 v1 一致，是論文自己更新了。頁面連到 huggingface.co/papers/2607.13683，那一頁還是舊標題，所以看不出來。
讀者會弄錯什麼：用舊名字找不到這篇；而且會以為過了門檻，進步就幾乎不打折，最新版裡最差的一個只剩 65%。
建議改成：
- ¶6：「HarnessBank（2026-07，第一版叫 Gated Semantic Quality-Diversity）。……論文報告的結果：七個 benchmark 有六個過了門檻，held-out 上的進步有 9 到 15.4 個百分點，是 search set 上進步的 65% 到 148%；沒過的是 SWE-bench，held-out 只有 26 題。」
- ¶3 的名字一起改；連結改成 https://arxiv.org/abs/2607.13683
把握：高

## 過頭｜#i3 表1 列1、列2（同一個說法還出現在：#i3 ¶14）
頁面寫：AppWorld 63.7／75.0／76.2；FiNER 70.7／67.3／76.7。「FiNER 沒有 label 時比不用 playbook 低 3 個百分點。」
來源說：兩列取自不同設定。AppWorld 那列是 offline（先在訓練題上寫好 playbook 再考），FiNER 那列是 online（邊考邊寫）。FiNER 的 offline 是沒有 label 71.1（+0.4）、有 label 78.3。同一個 online 設定下，另一組財報題 Formula 沒有 label 也多 11.0。論文只說沒有可靠回饋時「可能」變差。　https://arxiv.org/html/2510.04618 Table 1、Table 2
為什麼不是我看錯：六個數字都抄對，但表和正文都沒寫兩列的設定不同，讀者會以為唯一的差別是任務。
讀者會弄錯什麼：以為 FiNER 只要沒有 label 就一定變差。真正的結果是：同樣用 offline，它幾乎沒變；變差的只有 online。
建議改成：
- 列2 換成 offline：70.7／71.1／78.3
- ¶14 前兩句：「AppWorld 沒有 label 也多了 11 個百分點；FiNER 沒有 label 時幾乎沒有進步（多 0.4），改成邊做題邊更新 playbook，還比不用 playbook 低 3 個百分點。」
- 表上加一句：「兩列都是先在訓練題上寫好 playbook，再拿去考。」
- 小標「沒有可靠的回饋會越寫越壞」改成「沒有可靠的回饋可能越寫越壞」
把握：高

## 過頭｜#i4 圖2 內容（同一個說法還出現在：#i4 ¶8、#i1 表1 列4 ‹代價›）
頁面寫：single path，只留最新的一版，每一版從上一版改；一路走到底，最後 23.0%。
來源說：23.0% 那一組是不管分數高低，一律從最新一版改。論文另有一組 DGM Greedy，每次都從目前最高分的那版改，解 39.7%；完整的 archive 是 50.0%。　https://arxiv.org/html/2505.22954 附錄 A.3 Table 1
為什麼不是我看錯：圖裡對 single path 的描述是對的。但第 1 章把 hill climbing 放在同一列，導讀的團隊用的也是「分數變高才留」，讀者會把 23.0% 當成自己那種做法的結果。¶8 說 single path 只有「接受退步」和「丟掉方向」兩個選擇，也沒有給後者的數字。
讀者會弄錯什麼：把 archive 對 hill climbing 的好處看成 27 個百分點，實際上約 10 個。
建議改成：
- ¶8 句尾或圖說加一句：「上圖是不管分數、一律從最新版改；改成每次都從最高分的那一版改，是 39.7%。」
- #i1 表1 列4 ‹代價›：「不看分數就往下改時，改壞一步之後，後面每一版都建在它上面；只留變高的，又會丟掉先退後進的方向（第 4 章）。」
把握：高（數字）；中（讀者會不會這樣讀）

## 過頭｜#i5 ¶7
頁面寫：現在的 outer loop 能把 harness 改到接近人寫的那一版，還沒有超過
來源說：這只是 Evo-Bench 的總分（46.3 對 47.5）。同一篇的 General 類，演化出來的 59.4 高於人寫的 56.3（64 題，差 2 題），作者說超過了。頁面自己引用的另外兩篇，也都在摘要報告超過人寫的：AHE 77.0% 對 Codex 71.9%，Meta-Harness 在 TerminalBench-2 超過最好的人寫 baseline。　https://arxiv.org/html/2608.09096、https://arxiv.org/html/2604.25850、https://arxiv.org/html/2603.28052
為什麼不是我看錯：頁面有寫「這兩點都只是一份實驗的結果」，但句子的主詞是「現在的 outer loop」。後兩篇是在演化用的同一批題上比的，本章前面剛說過這種分數會虛高，所以它們不能證明「已經超過」，但也不能略過不提。
讀者會弄錯什麼：讀完去開 AHE 或 Meta-Harness 的摘要，會看到和這句相反的結論，不知道該信哪個。
建議改成：「在這份實驗的總分上，outer loop 把 harness 改到接近人寫的那一版，沒有超過，而且 proposer 要用強的 model（每個設定只跑一次）。AHE 和 Meta-Harness 都說自己超過了人寫的，但它們的 coding 分數是在演化用的同一批題上比的。」
把握：高（事實）；中（要不要補後半句）

## 過頭｜#i5 圖1 內容（同一個說法還出現在：圖上的字、#i5 ¶3、#i7 ¶4「Search set 升到滿分」）
頁面寫：Search set（演化時拿來挑版本的題）：50.5% 升到 100%，多了 49.5 個百分點。……兩邊的進步差了將近 7 倍。
來源說：0.505 升到 1.000 是訓練題的「子集」分數。訓練題共 94 題，演化時每次抽一部分、每題跑幾次取平均，只用來篩版本；held-out 是 41 題各跑一次。　https://arxiv.org/html/2608.07545 §5、附錄的設定表
為什麼不是我看錯：論文自己也拿這兩個數字說明 overfitting，方向沒有錯。但 ¶3 寫「一部分當 search set，另外 41 題」，讀者會以為滿分是整批 search set 都做對。
讀者會弄錯什麼：以為 outer loop 真的把 94 題全部做對，並把 7 倍當成同一種量法下的比較。
建議改成：圖與 ¶3 的「演化時拿來挑版本的題」改成「演化時拿來挑版本的題，每次從 94 題裡抽一部分」；#i7 ¶4 改成「挑版本用的題升到滿分時，held-out 只多 7.3 個百分點」
把握：中

## 過頭｜#i6 ¶18
頁面寫：Claude Code 自己的工具也停在「提出修改，人決定」這一步
來源說：/doctor prompt-audit 確實如此。但 auto memory 在本機 session 預設開著，Claude 自己決定記什麼、直接寫檔，之後每個 session 開頭載入 MEMORY.md 的前 200 行或 25KB，中間沒有人審這一步；可以事後看、改、關掉。　https://code.claude.com/docs/en/memory.md
為什麼不是我看錯：第 6 章的表把 memory 和 CLAUDE.md 一起放在第二層，要求人審過才留下。Auto memory 就是這一層，而且是自動寫入。
讀者會弄錯什麼：以為 Claude Code 不會自己留下跨任務的文字，所以不去看它寫了什麼。
建議改成：「Claude Code 的 /doctor prompt-audit 也停在「提出修改，人決定」這一步：它會找出……不會動任何檔案。Auto memory 不一樣：它預設開著，Claude 直接寫、下一個 session 就載入，要自己用 /memory 打開來看，或在那裡關掉（官方文件，2026-12 查詢）。」
把握：高

## 過頭｜#i6 ¶15
頁面寫：.claude/settings.json：proposer 不能改 eval 的目錄與 hook 的 script（deny 只列 /evals/** 與 /.claude/hooks/**）
來源說：兩條規則的寫法對。但這些規則和 hook 的登記都寫在 .claude/settings.json，deny 沒有列它。.claude 是 protected path，寫入時 default 與 acceptEdits 會問人，auto 交給 classifier 決定，bypassPermissions 直接放行。設定檔改了，執行中的 session 會重新載入。　https://code.claude.com/docs/en/permission-modes.md、https://code.claude.com/docs/en/settings.md
為什麼不是我看錯：default 模式下會跳出來問人，所以不是完全沒有保護。但這一節的目的就是不靠 model 自律，晚上沒人在旁邊時若用 auto 或 bypassPermissions 跑，就沒有人會被問到。
讀者會弄錯什麼：照貼之後以為量測鎖住了，其實在 auto（classifier 放行時）或 bypassPermissions 下，proposer 改 settings.json 就能拿掉 deny 或 hook。
建議改成：deny 多加一條 "Edit(/.claude/settings*.json)"　← 這些規則和 hook 的登記本身
把握：中（事實高；default 模式下影響小）

## 過頭｜#i2 ¶13
頁面寫：數學題、程式對不對這類任務，多一圈自我檢討不會更準（上面的數學題）。
來源說：Anthropic 現在的 prompting 文件建議請 Claude 交出答案前對照檢查條件再驗一次，說這樣抓得到錯，尤其是 coding 和 math；Opus 5 則建議拿掉這種指示，因為它不必提醒就會驗。　https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices.md
為什麼不是我看錯：頁面的依據是 Self-Refine 的三個 2023 年的 model，那份數字沒錯。但這一句寫成現在的一般規則。官方這句沒有附數據，而且講的是同一次回答裡的檢查，不是另開一圈，所以只能說「不會更準」太滿，不能說相反。
讀者會弄錯什麼：把 prompt 裡「交出前對照條件檢查」這種便宜的指示也刪掉。
建議改成：「多一圈自我檢討不能當成把關：上面 2023 年的那三個 model 幾乎沒有更準；新的 model 比較會抓自己的錯，但過不過仍然是它自己說的。」
把握：中

## 重開過的來源
- https://arxiv.org/html/2303.17651 ：v2 是最新版。七種任務、最多 4 輪；數學 +0.0／+0.2／+0.2；94% 回饋說都對；oracle +4.8／+1.4／+0.7
- https://arxiv.org/html/2303.11366 ：v4 是最新版。Table 3 0.60／0.52／0.60／0.68；FP 1.4%、16.3%；80.1→91.0、80.1→77.1
- https://arxiv.org/html/2510.04618 ：v3 是最新版。圖 2 的數字對；Table 1 的 75.0／76.2 是 offline，Table 2 的 67.3／76.7 是 online；計數是「被標記」的次數
- https://github.com/ace-agent/ace ：Reflector 標 helpful／harmful／neutral，程式加計數；Curator 只新增
- https://arxiv.org/html/2603.28052 ：v1 是最新版。34.6／34.9／50.0；82 個檔案；約 60 個 harness、20 輪；TB2 演化與報分數同 89 題
- https://arxiv.org/html/2604.25850 ：v5 是最新版，日期是 2026-11-22（來源紀錄寫 11-24，要改）。69.7→77.0、Codex 71.9、SWE-bench Verified 75.2→75.6
- https://arxiv.org/html/2505.22954 ：v3 是最新版。50.0／39.0／23.0，Greedy 39.7；22,000 美元，兩個對照都約 10,000
- https://arxiv.org/html/2408.08435 ：v2 是最新版。只評 single-step QA；ARC 那組有執行程式的 tool function，#i7 表寫「沒有 tool」是略簡化，沒有另列一條
- https://arxiv.org/html/2511.13646 ：v3 是最新版。70.6→75.4、0.56→0.68 美元；GPT-5 Nano 44.0→14.0
- https://raw.githubusercontent.com/OpenAutoCoder/live-swe-agent/main/config/livesweagent.yaml ：prompt 有「至少先寫一支 edit tool」與每步後的提醒，對
- https://arxiv.org/html/2608.07545 ：v1 是最新版。94 題訓練、41 題 held-out；0.505→1.000 是抽出來的子集；held-out 68.3%，Claude Code 65.9%
- https://arxiv.org/html/2608.09096 ：v2 是最新版。160／448；29.7／35.9／46.3／47.5；每個實驗只跑一次；General 類 59.4 對 56.3
- https://arxiv.org/html/2607.13683v2 ：v2（2026-07-30）改名 HarnessBank；+9.2 到 +15.4，保留 65%–148%；SWE-bench 沒過門檻
- https://huggingface.co/papers/2607.13683 ：還是 v1 的標題，連結要換成 arXiv
- https://code.claude.com/docs/en/memory.md ：auto memory 本機預設開；開頭載入前 200 行或 25KB；/memory 可看、可關
- https://code.claude.com/docs/en/permission-modes.md ：protected path 在各模式的處理；auto 交給 classifier，bypassPermissions 放行
- https://code.claude.com/docs/en/settings.md ：改設定檔，執行中的 session 會重新載入，包含 permissions 與 hooks
- https://code.claude.com/docs/en/permissions.md ：Edit(/evals/**) 的開頭 / 是專案根目錄；script 寫檔比對不到，建議加 sandbox，對
- https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices.md ：建議 self-check，Opus 5 例外
