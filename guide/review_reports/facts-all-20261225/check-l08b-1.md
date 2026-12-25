## 過期｜#i2 ¶3（同一個說法還出現在：#i2 圖2 內容與圖上的字、¶3 的小標；題庫 k2 的 TTFT 那幾題也用「要用時才配」當答案）
頁面寫：「拆開後的 time to first token（TTFT）：反而變快，因為 sandbox 要用時才配」；圖2「跑 code 才準備 container，用不到的 session 就不準備」
來源說：2026-04 的工程文章確實是要用時才配，60% 和 90% 也是那時量的。現在的文件改了：session 一建立就開始配 sandbox，第一次 tool 呼叫不必等；每個 session 一個自己的。　https://platform.claude.com/docs/en/managed-agents/sessions.md 、https://platform.claude.com/docs/en/managed-agents/environments.md 、https://anthropic.com/engineering/managed-agents
為什麼不是我看錯：兩邊今天都重開過。沒過期的是真正的原因：呼叫 model 不必等 container。過期的是「要用時才配」這個做法。
讀者會弄錯什麼：以為省 TTFT 只有「用到才配」一條路，付出第一次 tool 呼叫要等的代價；其實可以在背景先配，兩邊都不等。
建議改成：小標「反而變快，因為呼叫 model 不必等 sandbox」；¶3 最後一句「拆之後 harness 搬到外面，不必等，container 只當 sandbox 用（2026-04 的做法是要用時才配；現在的文件是 session 一建立就在背景開始配，第一次 tool 呼叫也不必等）」；圖2 說明「畫的是 2026-04 那篇文章的做法；寬度沒有照實際時間的比例」。¶4 的「要跑 code 時才配一個」改「sandbox 在背景先配，或要跑 code 時才配」
把握：高

## 錯｜#i2 ¶4
頁面寫：「能快多少，看 container 要準備多久、有多少 session 用不到 sandbox；上面的 60% 和 90% 是一家公司的經驗」
來源說：文章的原因是 model 可以馬上開始生成，不必等 container。會用到 sandbox 的 session，第一個 token 也是在用 sandbox 之前就出來，一樣變快。　https://anthropic.com/engineering/managed-agents
為什麼不是我看錯：這一段接著 60% 和 90%，講的是 TTFT；同一節的圖2 自己畫了「之後要跑 code」的 session，第 1 個 token 也早得多。「用不到」的比例影響的是省下多少 container。
讀者會弄錯什麼：自己的 agent 幾乎每次都跑 code 時，會以為搬出去對 TTFT 沒有幫助而不做。
建議改成：「第一個 token 能快多少，看 container 要準備多久；有多少 session 用不到 sandbox，影響的是能少開多少 container」，後面不動
把握：高

## 過頭｜#i2 標題（同一個說法還出現在：#i2 ¶1、#i2 圖1 內容與圖上的字「理由是失敗與安全」、#i3 表1 列3 ‹問題›）
頁面寫：「拆成獨立服務的理由：失敗與安全，不是 agent 的數量」；#i3 用隔離、持久、共用三題決定每一條邊界
來源說：文章列的第二個問題是另一種：harness 假設要處理的東西都在同一個 container 裡，客戶要連自己的內網（VPC）時，得把兩邊網路打通，或把 harness 搬到客戶那邊。文章還有一節講拆開之後，多開 agent 只是多開幾個不存狀態的 harness。　https://anthropic.com/engineering/managed-agents
為什麼不是我看錯：頁面列的三個問題都對，也確實一個 agent 就會碰到；問題在「理由就是這兩個」。少掉的這一個，#i3 的三題都問不到。
讀者會弄錯什麼：執行環境得放在客戶或別的網路裡時，三題可能都答「否」，就判定不必拆。
建議改成：¶1 句尾加「另外，客戶要 agent 連自己內網（VPC）的資源時也接不過去，因為 harness 假設資源都在同一個 container 裡」，「三個問題」照舊；#i3 表1 列3 的問題改「多個 agent 要共用同一份基礎設施，或執行環境得放在別的網路裡嗎？」
把握：中

## 過頭｜#i3 ¶2（同一個說法還出現在：#exec 43 自我檢查第 6 題）
頁面寫：「三題都答『否』，例如自己筆電上跑的小工具……函式呼叫就夠了」；互動頁「在本機執行、加上基本的 timeout 就夠了」
來源說：本站自己的判斷，和同一個互動頁第 4 層〈刪檔〉矛盾：那裡示範 monolithic 會「刪掉你的家目錄」。Agent Safety 第 1 章也寫，只看外洩會漏掉破壞。
為什麼不是我看錯：三題問的是 credential、狀態、共用，沒有一題問「model 寫的程式會不會弄壞這台機器」。model 自己寫錯就會刪錯檔，不需要讀到惡意網頁。
讀者會弄錯什麼：把「不必拆成服務」讀成「不必隔離」，在筆電上直接 exec model 寫的程式。
建議改成：「函式呼叫就夠了（怕 model 寫的程式刪錯檔，在本機開 container 或 sandbox 就好，不必拆成服務）」；互動頁選項改「在本機的 container 或 sandbox 裡執行、加上 timeout 就夠了」
把握：高

## 查不到｜#i1 ¶8（題庫也有同一句）
頁面寫：「modular 介於兩者之間，是最常見的起點」
來源說：課程只說單一 agent 用 monolithic、multi-agent 基礎設施用 microkernel，modular 那一格寫的是 agent framework。找過 slides/l08-notes.md p.40–45、guide/sources/l08.md、V7_DECISIONS.md、WebSearch 一次；最接近的 arXiv 2604.18071 統計了 coding harness 的設計，也沒有這個比例。
為什麼不是我看錯：前半句（看數量選）有出處，只有「最常見的起點」沒有。
讀者會弄錯什麼：把它當業界統計，拿來說服別人從 modular 開始。
建議改成：「modular 介於兩者之間，agent framework 多半是這一種」
把握：中

## 過期｜#i4 註 n-harness 表1 列7 ‹獨特的設計›（同一個說法還出現在：#i4 表1 列8 ‹對應›；Cost & Prefix Cache #i4 ¶18 也寫「用掉一半時就壓」）
頁面寫：「最早的 compaction：context 用到 50% 就 compaction，八個裡最早」
來源說：Claude Code 在 1M 的 model 上預設 400K 就壓，實際約 367K，是 37% 到 40%，比 50% 早。另外 Hermes 的 50% 只用在大的 window，小於 512K 的 model 會提高到 75%。　https://code.claude.com/docs/en/model-config.md 、https://raw.githubusercontent.com/NousResearch/hermes-agent/main/apps/docs/content/en/developer-guide/context-compression-and-caching.md
為什麼不是我看錯：`threshold: 0.50` 是預設值沒錯；同一張參數表寫了 512K 以下的下限，AWS 上 500K 的例子也是照 75% 算成 375K。
讀者會弄錯什麼：用 200K 的 model 跑 Hermes，以為 100K 會壓，實際約 150K；也會以為 Claude Code 壓得比 Hermes 晚。
建議改成：「較早的 compaction：1M 的 context 用到 50% 就 compaction（window 小於 512K 的 model 是 75%）」，刪掉「八個裡最早」；表1 列8 改「1M 的 context 用到 50% 就 compaction」
把握：高

## 錯｜#i4 註 n-harness 表1 列6 ‹獨特的設計›
頁面寫：「agent 監看 secret 的 sentinel」；同一格「27 種聊天頻道的訊息都可以進來」「fence 隔離不可信的文字」
來源說：sentinel 是佔位字串：程式、log、錯誤訊息裡只有佔位字串，request 送出去前才換回真的 secret，不認得的佔位字串直接擋掉。沒有誰在「監看」。頻道清單今天是 33 種。Fence 只是替外部文字加標記，讓 model 分得出來，文件寫明不能代替權限和 sandbox。　https://docs.openclaw.ai/gateway/secrets/runtime-model.md 、https://docs.openclaw.ai/channels.md 、https://docs.openclaw.ai/gateway/security/prompt-injection.md
為什麼不是我看錯：課程筆記 p.52 寫 agent monitors secret sentinels，頁面照翻；官方文件的標題就是 egress-time injection (sentinels)。
讀者會弄錯什麼：把它當成偵測外洩的警報；真正值得學的是「secret 不進 context」，和第 2 章的 vault、proxy 同一個想法。
建議改成：「Fence、taint、sentinel：fence 替不可信的文字加標記；讀過網路的 turn 標成 taint；secret 換成佔位字串（sentinel），送出 request 前才換回真值」；「27 種」改「三十多種」
把握：高

## 過期｜#i4 註 n-harness 表1 列5 ‹獨特的設計›
頁面寫：「Hashline 編輯：每個 edit 帶一個 4 位 hex 的內容雜湊和行號，model 不必重打舊文字」
來源說：hashline 還在，但 19.5.0（2026-12-11）起預設的 edit mode 是 sloppy：model 貼一段原文去找，再給新的文字，要重打舊文字，也不帶雜湊。　https://raw.githubusercontent.com/can1357/oh-my-pi/main/docs/tools/edit.md 、https://raw.githubusercontent.com/can1357/oh-my-pi/main/packages/coding-agent/CHANGELOG.md
為什麼不是我看錯：README 還在宣傳 hashline，但文件的選擇順序和 changelog 都寫預設是 sloppy。〈Compare-and-swap〉那一則講的是 hashline 這個 mode 本身，仍然對。
讀者會弄錯什麼：裝了 oh-my-pi 就以為有雜湊檢查；預設 mode 下沒有這一層。
建議改成：「Hashline 編輯（2026-12 起要自己選，預設改成比對原文的 sloppy）：每個 edit 帶……」，其餘不動
把握：高

## 過期｜#i4 註 n-harness 表1 列3 ‹獨特的設計›
頁面寫：「模糊比對的 edit 有大小上限：九種 replacer 從精確到 anchor 逐一嘗試，太大的模糊匹配拒絕」
來源說：這是 V1（v1.19.6 的 edit.ts 數得到九種）。現在的主線是 V2（2.0.0 在 2026-09，今天 v2.6.7），edit 只剩三層：精確、忽略引號破折號空格的變體、忽略行尾空白；沒有 anchor，也沒有大小上限。　https://raw.githubusercontent.com/anomalyco/opencode/v2.6.7/packages/core/src/tool/plugin/edit.ts 、https://raw.githubusercontent.com/anomalyco/opencode/v1.19.6/packages/opencode/src/tool/edit.ts 、https://opencode.ai/docs/migrate-v1/
為什麼不是我看錯：npm 上舊的 opencode-ai 還是 V1，所以兩個版本都看了；官方文件的安裝指令已經是 V2。同一格的 server 和 snapshot 在 V2 仍然對（snapshot 要在 git repo 裡）。
讀者會弄錯什麼：照抄「放寬比對加大小上限」，不知道他們後來把寬鬆的比對大半拿掉了，方向正好相反。
建議改成：「edit 的比對收得很緊：先精確，找不到才忽略標點變體和行尾空白，再找不到就拒絕（V1 有九種 replacer，還要用大小上限擋掉太大的匹配，V2 大半拿掉）」
把握：高

## 錯｜#exec 7（同一個說法還出現在：#exec 11 第 2 步；#exec 16〈無限迴圈〉的結果只在 exec() 時成立）
頁面寫：「harness 自己呼叫 subprocess.run() 或 exec()，在同一台機器、同一個 process 裡跑」
來源說：subprocess 會開一個新的 process，timeout 到了會把它殺掉、丟 TimeoutExpired。　https://docs.python.org/3/library/subprocess.html
為什麼不是我看錯：本機實跑過，子 process 的 pid 不同；`while True: pass` 設 timeout=2，兩秒後丟例外，外面的程式繼續。同頁 loop 第 3 步的範例自己就寫了 `timeout=30`，和第 4 層「整個 agent 卡住」對不上。讀得到檔案和環境變數這一點兩種都成立，不用改。
讀者會弄錯什麼：以為要拆成服務才擋得住無限迴圈，其實一個 subprocess 加 timeout 就擋得住。
建議改成：#exec 7「harness 自己呼叫 exec() 或 subprocess.run()，在同一台機器、用同一個使用者的權限跑（exec() 連 process 都是同一個）」；#exec 11 的註解「# 或 subprocess.run([...])」刪掉；〈無限迴圈〉Monolithic 句尾加「（開 subprocess 並設 timeout 就停得下來）」
把握：高

## 錯｜#exec 12
頁面寫：`docker run --rm --memory=1g --network=none python:3.12 python -c "$CODE"`，之後寫「三條路跑出來的結果一模一樣，都是那張統計表」
來源說：$CODE 是 `import pandas` 再讀 `/data/sales.csv`。官方 python image 沒有 pandas，指令也沒把 /data 掛進去，又斷了網路裝不了，會停在 ModuleNotFoundError。　https://hub.docker.com/_/python
為什麼不是我看錯：同頁第 5 層的新 sandbox「只有 Python 標準庫」，沒裝 pandas 就報同一個錯。這台機器沒有 docker，沒有實跑。
讀者會弄錯什麼：照抄跑不起來，也看不到「檔案要自己掛進去」這件事，它正是這一步說的「全看 provider 怎麼寫」。
建議改成：`docker run --rm --memory=1g --network=none -v /data:/data:ro my-pandas python -c "$CODE"   # my-pandas：裝好 pandas 的 image`
把握：高

## 錯｜#exec 17〈吃光記憶體〉
頁面寫：`x = "a" * 10**12   # 想配置 1 TB`，Monolithic 的結果是「Agent 被 OOM kill」
來源說：Linux 預設的 overcommit 會直接拒絕明顯過大的配置，配置失敗，程式拿到錯誤而不是被殺。在 Python 就是 MemoryError，一般的例外，接得住。　https://www.kernel.org/doc/html/latest/mm/overcommit-accounting.html
為什麼不是我看錯：OOM killer 的說明本身對，錯的是這段程式觸發不了它；要一點一點配置、真的寫進去才會。機器的記憶體加 swap 超過 1 TB 時例外。手邊沒有 Linux，是照核心文件判斷的。
讀者會弄錯什麼：照著試只看到 MemoryError，會以為 monolithic 沒有這個風險，或 `--memory` 有沒有加都一樣。
建議改成：`x = []\nwhile True:\n    x.append("a" * 10**8)   # 每圈 100 MB，直到用光`，三欄的文字不動
把握：高

## 錯｜#exec 36
頁面寫：「容器 OOM 了，kubelet 回報，control plane 決定要不要重開」
來源說：同一個 Pod 裡的 container 要不要重開，是 node 上的 kubelet 照 Pod 的 restartPolicy 自己決定、自己重開；control plane 管的是換一個 Pod（例如 node 掛了）。　https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/
為什麼不是我看錯：文件有一節專講 kubelet 處理 container 重啟，連間隔 10 秒、20 秒、40 秒都是 kubelet 算的。
讀者會弄錯什麼：讀者多半是後端工程師，這是拿來類比「core 決定重試」的關鍵一句；照它去查重啟問題會看錯元件。
建議改成：「node 掛了，control plane 決定要不要在別的 node 補一個 Pod」，後面的對應不動
把握：高

## 過頭｜#exec 8
頁面寫：「行為和副作用在寫 tool 的時候就定了……所以 tool 的風險在寫 tool 時就能審，execution 的風險只能靠執行環境去擋」
來源說：本站判斷，和本站 Agent Safety 矛盾：那一堂把寄信這類對外傳送、有副作用的 tool 列成危險動作，因為參數是 model 填的，被 injection 帶走時會把資料寄給別人。
為什麼不是我看錯：前一句寫了「model 只填參數」，但結論沒有把參數的風險算進去。六個分類題的答案都對，不用改。
讀者會弄錯什麼：以為 tool 寫好、審過一次就安全，寄信、付款這類 tool 執行前不再檢查參數。
建議改成：「所以 tool 能做哪些事，寫 tool 時就能審（參數還是 model 填的，寄信、付款這類要在執行前再看一次）；execution 能做什麼事先審不了，主要靠執行環境去擋」
把握：中

## 過頭｜#exec 22（同一個說法還出現在：#exec 25、#exec 41 自我檢查第 4 題）
頁面寫：「閒置太久服務就會回收」「套件和檔案都不見了」
來源說：頁面後面點名的 E2B、Daytona 都不一定是這樣。E2B 到期可以設成自動暫停，檔案和記憶體都留著，之後接著跑；Daytona 的 container 預設閒置 15 分鐘停止，檔案還在。　https://e2b.dev/docs/sandbox/persistence 、https://www.daytona.io/docs/en/sandboxes/
為什麼不是我看錯：「只放在 sandbox 裡的，都當作隨時會消失」是保守的好建議，不用改；但前面寫成服務一定會刪。
讀者會弄錯什麼：用這幾家時自己寫一套重裝、重跑，不知道可以直接恢復。
建議改成：#exec 22 句尾「閒置太久服務就會回收（這裡假設直接刪掉；E2B、Daytona 可以改成暫停或停止，檔案留著）」，其他兩處不動
把握：中

## 過頭｜#exec 26（同一個說法還出現在：#exec 32 表「一定知道成功或失敗」）
頁面寫：「在同一個 process 裡，函式要嘛回傳、要嘛丟 exception，你一定知道結果」
來源說：同頁第 4 層自己示範了兩個例外：無限迴圈不回傳也不丟例外，OOM 時整個 process 一起死。Harness Architecture 查閱表的 Hermes 就是為了這種情況，先把 tool call 寫進資料庫才執行。　https://raw.githubusercontent.com/NousResearch/hermes-agent/main/agent/turn_tool_round.py
為什麼不是我看錯：和跨網路比，差別確實存在；錯在「一定」。process 死在一半，重開後一樣不知道那筆訂單寫了沒。
讀者會弄錯什麼：以為本機執行不必管「做到一半」，不先記 log，也不做冪等。
建議改成：「只要 process 還活著，函式要嘛回傳、要嘛丟 exception，你知道結果」；表格改「process 還在，就知道成功或失敗」
把握：中

## 重開過的來源
https://anthropic.com/engineering/managed-agents　三個元件、五個呼叫名稱、60%／90%、proxy 與 vault 都對；第二個問題是 VPC；沒談維運成本
https://platform.claude.com/docs/en/managed-agents/sessions.md　建 session 就開始配 sandbox，第一次 tool 呼叫不必等
https://platform.claude.com/docs/en/managed-agents/environments.md　每個 session 一個自己的 sandbox，不共用檔案
https://platform.claude.com/docs/en/managed-agents/vaults.md　新增環境變數型 credential：sandbox 裡只有佔位字串，送出時才換，頁面「環境變數裡沒有 credential」仍成立
https://arxiv.org/abs/2606.30560　TraceLab 最新是 v2（2026-06-30）；平均生成 13.2 s、中位數 5.7 s，頁面的約 13 秒是平均
https://code.claude.com/docs/en/permission-modes.md　v2.1.283 起互動 session 預設 auto
https://code.claude.com/docs/en/model-config.md　1M 的 model 預設 400K 壓，實際約 367K
https://developers.openai.com/codex/concepts/sandboxing　預設 workspace-write、無網路；目的之一是減少 approval fatigue；審核者可以換成 auto-review
https://raw.githubusercontent.com/openai/codex/main/codex-rs/apply-patch/src/seek_sequence.rs　四輪比對；grammar 在 codex-rs/core/assets/tools/apply_patch.lark
https://raw.githubusercontent.com/deepseek-ai/deepseek-harness/HEAD/docs/architecture.md　loop、log、tool 都是 plugin，YAML 分層
https://raw.githubusercontent.com/deepseek-ai/deepseek-harness/HEAD/docs/subsystems/session.md　append-only log，messages 由 log 推出來
https://raw.githubusercontent.com/deepseek-ai/deepseek-harness/HEAD/.agents/notes/archived/architecture/2026-06-26-file-context-as-event-gate.md　寫入時比版本，過期就拒絕
https://raw.githubusercontent.com/anomalyco/opencode/v2.6.7/packages/core/src/tool/plugin/edit.ts　V2 的 edit 三層比對
https://opencode.ai/docs/snapshots/　每一步前後各存一次，/undo 還原檔案，要在 git repo 裡
https://raw.githubusercontent.com/earendil-works/pi/main/packages/coding-agent/docs/settings.md　預設四個 tool；cache warming 預計省 $0.05 以上才送
https://api.github.com/repos/earendil-works/pi/contents/packages/ai/src/providers　供應商 44 個（頁面 42，沒有報）
https://raw.githubusercontent.com/can1357/oh-my-pi/main/docs/tools/edit.md　預設 sloppy；hashline 的 tag 是 4 位 hex，過期回 stale_tag
https://docs.openclaw.ai/concepts/queue.md　每個 session 一次一個 turn；steer、followup、collect、interrupt
https://docs.openclaw.ai/channels.md　清單 33 種
https://docs.openclaw.ai/gateway/secrets/runtime-model.md　sentinel 是送出前才換回的佔位字串
https://docs.openclaw.ai/concepts/memory.md　compaction 前的 silent turn 預設開，寫進有日期的筆記
https://docs.openclaw.ai/start/why-openclaw/provenance.md　讀過網路的 turn，之後的訊息在 memory 裡算不可信
https://raw.githubusercontent.com/NousResearch/hermes-agent/main/apps/docs/content/en/developer-guide/context-compression-and-caching.md　threshold 0.50，512K 以下提高到 0.75
https://raw.githubusercontent.com/NousResearch/hermes-agent/main/agent/background_review.py　背景分身改 memory 和 skill，不碰主對話
https://raw.githubusercontent.com/NousResearch/hermes-agent/main/agent/turn_tool_round.py　先存 tool call 再執行，存失敗就不執行
https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/　container 重啟由 kubelet 做
https://docs.python.org/3/library/subprocess.html　開新的 process，timeout 會殺掉它
https://www.kernel.org/doc/html/latest/mm/overcommit-accounting.html　預設拒絕明顯過大的配置
https://e2b.dev/docs/sandbox/persistence　暫停保留檔案和記憶體
https://www.daytona.io/docs/en/sandboxes/　預設閒置 15 分鐘停止，檔案保留
