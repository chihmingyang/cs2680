# 正文還沒寫出重點的小標

標紅字時發現的（2026-12-25，規則在 `STYLE_ARTICLE.md` 6c）：這些小標沒有標紅字，因為正文沒有一句話說出讀者該記得的事，或那句話單獨看不懂。右邊是建議補的句子，是草稿，不是查證過的事實；標「要查證」的先查來源。改到那一章時補進正文，審過再標，然後把那一行刪掉。

- L3 3.2：導入 AI 時，要一起看 review 時間和沒 review 就 merge 的比例，不能只看產出多了多少。
- L3 5.4：同一個 repo 要同時開好幾個 session 時，每個 session 各用一個 worktree，才不會看到彼此改到一半的檔案。
- L10 4.1：132 個 SM 共用同一份 HBM 頻寬，所以會怎樣。
- L10 5.5：哪個 counter 高或低，下一步往哪查（目前只在圖裡）。
- L10b 5.5：引用 AI 的用水量時，先說清楚是消耗量還是取用量。
- L12 3.3：prefill 和 decode 混在同一個 batch 時，用 padding 補齊，大部分的運算是白算的。
- L12 4.1：長 prefill 併進這一步，正在出字的人會停；不併，新 request 的 TTFT 變長。
- L12 5.1：照上限預留時，能同時服務幾個 request 由上限決定，和它們實際多長無關。
- L12b 5.1：TP、EP 每一層都要通訊，PP 只在 stage 交界送一次，所以只有 PP 適合走慢的線。
- L13 4.3：k 不是越長越好：過了最高點，多猜的成本比多收的 token 大。
- L13 7.3：k 可以各自不同之後該怎麼用（要查證）。
- L13b 5.1：sparse attention 要從訓練就做進 model，直接套在現成 model 上，品質沒有保證（要查證）。
- L2 1.3：CLAUDE.md 不管放在 system 還是 messages，都只是 model 讀到的文字（現在主詞是「它」）。
- L2 2.2：CLAUDE.md、rule、skill 都只是給 model 的文字，擋不住；要擋得住，只有權限規則和 hook。
- L2 5.2：三種能力同時存在，一次 injection 就能偷走資料，所以一段 session 最多留兩種（目前只在圖裡）。
- L2b 2.3：哪些事件回 exit 2 擋得住，哪些擋不住。
- L2b 4.1：服務只要提供一次 server，每個支援 MCP 的 app 都能用。
- L2b 4.3：全隊要共用的 server 用 --scope project，會寫進 repo 的 .mcp.json。
- L15 3.1：engine 看不出哪些 request 屬於同一個 session，所以排程和 KV cache 都會判斷錯。
- L15 4.1：engine 把去跑 tool 的 session 當成已經結束，所以會先丟掉馬上要用的 KV cache。
- L8c 3.4：model 層的防線只能當過濾，不能當成讓 agent 同時讀不可信內容、讀私有資料、又能對外傳送的理由（現在沒有主詞，而且太長）。
- L8c 4.2：用了 Dual LLM，欄位的值（例如收件人）還是要檢查（現在寫成「參數的洞」）。
- L8c 5.1：trusted model 可信，是因為它弱到策劃不了攻擊（現在主詞是「它」）。
- L8d 1.3：signal 要選 agent 改不到、也沒看過的題（目前只能從例子反推）。
- L9 2.1：embedding table 只佔整個 model 的一小部分（現在主詞是「它」）。
- L9 2.3：只有 attention 看得到其他 token，FFN 對每個 token 各自算（現在主詞是「這」，也分在兩個清單項目）。
- L9 4.1：要縮短 prefill，只能少算 token 或加算力（要查證）。
- L9 6.4：SSM 的 state 也是固定大小，和 linear attention 一樣記不住全部細節（要查證）。
- L14 1.2：batch 變大之後，weights 減半對 decode 速度的幫助變小（現在條件和結論隔太遠）。
- L14 5.1：weight error、layer error 漂亮，只代表那個方法達成了自己的目標（現在主詞是「它們」）。
- L4 2.2：window 還沒滿，也要清掉過時的舊內容（現在標得到的只有「要當成假設」）。
- L4b 1.5：對方系統不收 key 的 tool（例如 SMTP 寄信），要標成不可重試（現在寫「這類 tool」）。
- L4b 1.6：沒有固定結構的資料（例如程式碼），shell 就夠用（現在那句夾著第 2 章的保護）。
- L4b 3.5：手上有 stack trace 或失敗的測試時，先從它查起（現在寫「有這種訊號時它最準」）。
- L7 4.5：差距要大過 noise，而且除了要比的那一項，其他設定都一樣，才能說新版比較好（正文只有「6 分」那個例子的結論）。
- L7 5.4：評估用的 repo 要拿掉題目之後的 commit，每次 trial 之間也要把環境恢復原狀（正文只講到原因，沒講做法）。
