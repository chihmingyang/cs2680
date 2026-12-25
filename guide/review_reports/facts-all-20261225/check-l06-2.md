# l06-2 查證結果：不是 OK 的（#i4、#i5）

## 錯｜#i4 ¶5（epistemic 的來源；同一個說法還出現在題庫：docs/l06.html 約 2140、2156、4336、4340、4348、4803、4820 行）
頁面寫：前一類的來源常在 model 看到的東西：tool 回了錯的結果、context 少了資訊、環境和它以為的不同，這些要在 harness、tool、環境那幾層修
來源說：論文的定義剛好相反。Epistemic 是避開這個錯要的資訊，agent 手上就有，或動手前查一下就拿得到，只是它沒查、沒理會或讀錯。五個細項是沒驗證的假設 30.7%、忽略寫明的要求 14.9%、讀錯輸出 4.4%、無視反證 4.1%、沒查就動手 3.7%。外部環境擋住的另成第三類 Environment，只佔 9.4%，頁面沒提。　https://arxiv.org/html/2607.09510 〈Root-cause categories〉、Table IV（v1 的定義相同）
為什麼不是我看錯：頁面標了「中文說明與對應是本文的整理」，但這個對應和論文的分類定義矛盾，不只是換個說法。照同頁圖3 的第三題（照它看到的輸入，判斷合理嗎），這五個細項大多答否，來源是 model。57.9%、32.8% 兩個數字本身是對的，v1、v2 都一樣。論文的 v1 有一個 cd 靜默失敗的案例，那一個確實和 tool 有關，但它是單一案例，不能代表整類。
讀者會弄錯什麼：以為近六成的失敗要去修 tool、harness 和環境，跳過真正該做的事：逼 agent 動手前先確認前提、做完拿出證據。
建議改成：（第一句）換更強的 model 也不夠。……（「32.8% 是 competence（……）」之後接）更強的 model 主要補後一類（本文的推論）。前一類換 model 不一定補得到：避開這種錯要的資訊，agent 手上就有，或動手前查一下就有，它卻沒查、沒理會或讀錯；論文比的 21 組 model 與 harness，每一組的失敗都有 44% 到 80% 是這一類。所以要從外面逼它查：動手前先確認前提，做完要拿出證據（第 2 章）。真的被外部環境擋住的另成一類，只佔 9.4%（分類與數字照論文，中文說明與做法是本文的整理）。
（題庫 4803 行那一題的「來源在 tool」可以留，「屬於 epistemic」也對；要改的是「epistemic 的來源在 tool、harness、環境」這個通則。）
把握：高

## 錯｜#i5 註 n-fail 表5 列2 ‹修法›（版本不符）
頁面寫：Python 3.8，不是 3.12……用 lockfile 釘版本
來源說：lockfile 記的是要裝哪些套件、哪個版本，不會安裝或換掉 Python 直譯器。Poetry 文件寫明它不替你裝直譯器，設定 Python 版本只是宣告支援範圍；uv 釘直譯器用的是另一個檔 .python-version。　https://python-poetry.org/docs/basic-usage/ 〈Setting a Python Version〉、https://docs.astral.sh/uv/concepts/projects/layout/ 〈The lockfile〉、https://docs.astral.sh/uv/concepts/python-versions/ 〈Python version files〉
為什麼不是我看錯：課程筆記 Page 29 也這樣寫，但這一列的例子是直譯器版本不符，不是套件版本不符。lockfile 裡的 requires-python 最多是一個相容範圍，頂多讓安裝報錯。（conda 系的 lockfile 例外，因為 Python 在那裡也是套件。）
讀者會弄錯什麼：commit 了 lockfile 就以為解決了，環境裡跑的還是 3.8，同樣會 crash。
建議改成：釘住直譯器版本（.python-version 或 container image）；套件另用 lockfile 釘
把握：高

## 過頭｜#i4 圖4 內容（環境那一列；圖上的字「sandbox、lockfile」；題庫約 2219、4623 行同一句）
頁面寫：環境：固定並隔離，乾淨、釘好版本的 sandbox；Claude Code 裡是 sandbox 設定與 lockfile
來源說：Claude Code 的 sandbox 設定直接在你的機器上跑指令，只限制寫檔位置和連網，預設還是關的。要整個開發環境隔離、團隊每個人都一樣，官方指的是 dev container。　https://code.claude.com/docs/en/sandboxing.md 、https://code.claude.com/docs/en/sandbox-environments.md 〈Compare sandboxing approaches〉、https://code.claude.com/docs/en/devcontainer.md
為什麼不是我看錯：圖說標了那一欄是本文的整理，但「sandbox 設定」是 Claude Code 裡有明確意思的功能名。它做到「隔離」的一部分，做不到「乾淨、釘好版本」：昨天的 cached build 在專案資料夾裡照樣看得到，Python 還是本機那一版。
讀者會弄錯什麼：打開 sandbox 就以為環境乾淨、版本固定，圖1 那種「測到昨天的 build」照樣發生。
建議改成：圖上「dev container、lockfile」；aria-label「Claude Code 裡是 dev container 與 lockfile」；題庫兩處同改
把握：中高

## 過頭｜#i5 註 n-fail 表4 列4 ‹修法›（不穩定的呼叫）
頁面寫：（第一次就 timeout）先 retry with backoff，再下結論
來源說：timeout 不代表對方沒做。有副作用的呼叫，除非冪等，否則不能安全重試；HTTP 規格也要求 client 不要自動重送不冪等的請求。　https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/ 、https://www.rfc-editor.org/rfc/rfc9110.html 〈9.2.2〉
為什麼不是我看錯：前提在 #i2 ¶3 有寫，但〈查閱〉自己說「需要時再查」，讀者會直接跳到這一列。它也和 Multi-agent Architecture #i6 ¶7「先問狀態，不要盲目重送」不一致。
讀者會弄錯什麼：對下單、退款、建資源的呼叫也直接重試，做了兩次。
建議改成：讀取類的呼叫先 retry with backoff，再下結論；會改動資料的先查做了沒有，或確認冪等才重試（第 2 章）
把握：中

## 過頭｜#i4 ¶3、#i4 ¶10（「第一個出錯的步驟」；題庫約 2085 行的標題同一個說法）
頁面寫：第一個對不上的，就是要查的步驟……讀失敗的 trajectory，找第一個出錯的步驟，歸到五層裡的一層
來源說：決定失敗的錯是最早一個 agent 始終沒改正、而且最後的失敗追得回去的錯；論文特別說明它不一定是第一個出現的錯。　https://arxiv.org/html/2607.09510 〈Errors and failures〉與 Section III
為什麼不是我看錯：先看第一個錯是業界常用的省時做法（https://hamel.dev/blog/posts/evals-faq/ 建議剛開始時這樣做），所以判過頭、不判錯。但本頁第 1 章引的 Snorkel 數字是失敗的 run 也修好了 73.5% 的錯，第一個錯常常是後來修好的那一種。
讀者會弄錯什麼：把已經修好的早期小錯當成失敗原因，¶10 數各層次數時也跟著數錯，去補錯的那一層。
建議改成：¶3「第一個對不上、後來也沒修回來的，就是要查的步驟」；¶10「找第一個出錯又沒修回來的步驟」。圖3 和 code1 的例子不必改。
把握：中

## 過頭｜#i4 註 n-harness ¶2
頁面寫：這兩層出錯，agent 拿到的資訊都不完整。
來源說：同一頁〈查閱〉harness 的五種失敗裡，只有 context 截斷是少了資訊；過期的筆記是給錯，半套的 edit、沒有上限、等最慢的 subagent 都不是資訊的問題。圖1 自己也寫 harness 管 context、loop、排程。Tool 的誤導訊息（打錯字回 Permission denied）同樣是給錯，不是給少。　（同頁 #i5 表2、表4）
為什麼不是我看錯：後面幾句只解釋截斷和靜默失敗，當這兩種的說明沒問題；問題只在「都」。
讀者會弄錯什麼：看到輸出沒有少，就排除 harness 和 tool，漏掉沒有上限、過期記憶、錯誤訊息誤導這幾種。
建議改成：這兩層出錯，很常見的一種是 agent 拿到的資訊不完整。
把握：中

## 別章也受影響（不在這份工作單內，給 l06-1 與修稿的人）
Failure as a Process 在 2026-12-07 出了 v2，改名 Failure is a Process: The Anatomy of CLI Coding Agent Trajectories，全部 trajectory 重新標註。頁面連的 arxiv.org/pdf/2607.09510 現在打開就是 v2。只核對了下面幾處，沒有逐句查 #i1 到 #i3：
- 沒變：71%、26%、18%、57.9%、32.8%、30.7%、第 7／約 12／約 16 步、中位數 27 步。
- 第 12 步的意思改了：v1 叫 lock-in（觀察上救不回來），v2 叫 abandonment（agent 不再嘗試改正），並說明任務那時可能還救得回來。影響 #i2 ¶7、圖5、#i3 ¶21 的「救不回來」。
- 約第 16 步的第一個症狀，v2 只算有症狀的 run；28.0% 的失敗 run 從頭到尾沒有症狀。影響 #i2 圖5。
- #i2 ¶8 的 cd 案例只在 v1；v2 換成 sudo: not found 被讀成沒有權限的案例。
- #i3 ¶22 的「沒修好的中位數 12 步」，v2 是 13 步，量法也改成從 abandonment 之後算起，和修好的 5 步不是同一把尺。

## 重開過的來源
https://arxiv.org/html/2607.09510 （v2，2026-12-07）三類根因的定義、Table IV、Table VII（21 組 epistemic 佔 44% 到 80%）、decisive error 的定義
https://arxiv.org/html/2607.09510v1 epistemic 的定義與 57.9%／32.8%／9.4% 和 v2 相同；cd 案例在這一版
https://arxiv.org/abs/2607.09510 v1 2026-07-10，v2 2026-12-07，改了標題
https://snorkel.ai/blog/coding-agents-dont-need-to-be-perfect-they-need-to-recover/ 失敗的 run 修好 73.5% 的錯，通過的 95.0%
https://hamel.dev/blog/posts/evals-faq/ error analysis 的步驟：讀 trace、分類、數次數；剛開始先記第一個失敗
https://code.claude.com/docs/en/cli-reference.md --max-turns 只在 print mode 有效，預設沒有上限
https://code.claude.com/docs/en/memory.md CLAUDE.md 每個 session 讀；專案根目錄那一份 compaction 後會重讀，子目錄的要用到才載入
https://code.claude.com/docs/en/context-window.md compaction 後 system prompt 仍在、專案根目錄 CLAUDE.md 重新載入
https://code.claude.com/docs/en/how-claude-code-works.md 對話早期的指示在 compaction 時可能丟掉，長期規則放 CLAUDE.md
https://code.claude.com/docs/en/sandboxing.md 只限制 shell 指令的寫檔與連網，預設關閉
https://code.claude.com/docs/en/sandbox-environments.md 各種隔離方式的比較；dev container 隔離整個開發環境
https://code.claude.com/docs/en/devcontainer.md 團隊共用同一個隔離環境
https://code.claude.com/docs/en/mcp.md MCP tool 回 isError: true 時，Claude 收到的是錯誤訊息
https://modelcontextprotocol.io/specification/2025-06-18/server/tools tool 執行錯誤用 isError 標示
https://python-poetry.org/docs/basic-usage/ Poetry 不安裝 Python 直譯器
https://docs.astral.sh/uv/concepts/projects/layout/ uv.lock 記的是套件
https://docs.astral.sh/uv/concepts/python-versions/ .python-version 釘直譯器版本
https://packaging.python.org/en/latest/specifications/pylock-toml/ requires-python 是相容的最低版本，選填
https://requests.readthedocs.io/en/latest/api/ 沒有 fetch 函式
https://docs.pytest.org/en/stable/reference/exit-codes.html 一個測試都沒收到時回 exit 5
https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/ 有副作用的 API 要冪等才能安全重試
https://www.rfc-editor.org/rfc/rfc9110.html 不冪等的請求，client 不應自動重送（9.2.2）
https://www.rfc-editor.org/rfc/rfc6585.html 429 是 Too Many Requests
