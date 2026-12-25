# l08e-1 查證結果：不是 OK 的（#top、#tldr、#i1、#i2）

## 錯｜#i1 code1 內容（同樣的寫法還出現在：#i4 code1，不在這份工作單）
頁面寫：# 第一次：請 agent 把規則寫成程式，只花這一次的 token　$ claude -p "讀 ci-logs/ 的範例，寫 triage.py：依錯誤訊息分類，分不出來的印到 unknown.txt"
來源說：`claude -p` 沒有指定 permission mode 時從 Manual 開始，這個 mode 只有讀檔這類動作不用核准；需要核准的呼叫沒有人可以答應，直接被拒。要先放行，得加 `--allowedTools` 或 `--permission-mode`。　https://code.claude.com/docs/en/headless.md 〈Auto-approve tools〉、https://code.claude.com/docs/en/permission-modes.md
為什麼不是我看錯：互動 session 現在預設 auto，但文件另列一行寫 `claude -p` 是 `default`（v2.1.302 起明寫）。只有讀者自己的設定檔已經放行寫檔時，這一行才跑得成。
讀者會弄錯什麼：照抄這一行，triage.py 沒有寫出來，錢卻花了；下一行 `python triage.py` 找不到檔案。
建議改成：$ claude -p "讀 ci-logs/ 的範例，寫 triage.py：依錯誤訊息分類，分不出來的印到 unknown.txt" --permission-mode acceptEdits
（第三個指令只要 model 回答，不用改。#i4 code1 的「跑測試並修好失敗的那一個」要改檔也要跑指令，可以加 --permission-mode auto。）
把握：高

## 過頭｜#i2 ¶9（同一個說法還出現在：#i1 註 n-l08 表1 列14 ‹一句話›、#i2 註 n-effort ¶1）
頁面寫：effort 這個參數決定它想多少，從 low 到 max 分幾級。
來源說：effort 影響回應裡的全部 output token：文字、tool call 和參數、thinking。"Lower effort also means fewer and terser tool calls."　https://platform.claude.com/docs/en/build-with-claude/effort.md 〈How effort works〉
為什麼不是我看錯：頁面三處都只講 thinking。Anthropic 那篇文章也說 effort 太低時 tool call 變少、會跳過平常會做的檢查。
讀者會弄錯什麼：以為調低 effort 只是少想一點，沒料到 agent 會少查資料、少跑驗證。
建議改成：
- #i2 ¶9：effort 這個參數決定它花多少力氣：想多久、寫多長、呼叫幾次 tool，從 low 到 max 分幾級。
- #i1 註 列14：附 effort（model 花多少力氣的設定，第 2 章講）各級的分數與花費
- #i2 註 n-effort ¶1：「例如 Claude 的 output_config.effort」後面加「（它也會影響回覆長短和 tool call 的次數）」
把握：高

## 過頭｜#i2 表3 列4 ‹陷阱›
頁面寫：太低會答錯，多走的步數把省下的錢吃回去
來源說：官方講的方向相反：effort 低時 tool call 變少、比較容易提早停、跳過檢查，答案看起來做完了，其實只根據一部分資料。　https://platform.claude.com/docs/en/build-with-claude/effort.md 〈Effort with tool use〉、https://claude.com/blog/reducing-cost-and-improving-performance-with-claude-platform 〈Effort〉、https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2.md
為什麼不是我看錯：「多走的步數」可以解釋成答錯之後重做的步數，那樣說得通；但句子沒有講重做，會讀成 effort 低時當下就走比較多步。課程筆記 p.19 也沒有這一句。
讀者會弄錯什麼：拿步數變多當成 effort 太低的警訊，實際上步數是變少，錯誤藏在提早交回的結果裡。
建議改成：太低會提早停、少查少驗；答錯了要重做，重做的步數把省下的錢吃回去
把握：中

## 過頭｜#i2 ¶12
頁面寫：這個 turn 的回覆就用新的等級，之後的 turn 沿用，直到下一則這種訊息。
來源說：這則訊息之後每次送出 request 都要留在原位。在有 preserved thinking 的 model 上，移走、搬動或提早插入，它後面的 thinking block 就失效。　https://platform.claude.com/docs/en/build-with-claude/effort-per-message.md 〈Where to put the message〉
為什麼不是我看錯：API 不記得上一次的 request，「沿用」靠的是這則訊息還在歷史裡。頁面沒有講，讀起來像伺服器會記住。較新的 model 還可能回 400（CANON 20）。
讀者會弄錯什麼：自己的程式只存 user 和 assistant 訊息，下一個 turn 沒把 effort 訊息放回去：等級跳回最上層的值，cache 從那個位置斷掉，正是這一節要避免的事。
建議改成：這個 turn 的回覆就用新的等級；這則訊息之後每次都要留在原位一起送，後面的 turn 才會沿用，直到下一則這種訊息。
把握：高

## 過頭｜#i2 ¶13
頁面寫：這只是請求：Haiku 5.5 和 Fable 5.2 對「少想」那句不太照做，要少想就用前一種。
來源說：名單有三個：Fable 5.2、Sonnet 5.5、Haiku 5.5，靠 prompt 都不能穩定減少 thinking。另外 Sonnet 5.6 被要求直接回答時，多步計算可能算錯。　https://platform.claude.com/docs/en/build-with-claude/thinking-steering-and-cost.md 〈Steer thinking from the prompt〉與註 1
為什麼不是我看錯：兩句引文一字不差，只有名單少一個。
讀者會弄錯什麼：用 Sonnet 5.5 的人以為這句對它有效。
建議改成：這只是請求：Haiku 5.5、Sonnet 5.5 和 Fable 5.2 對「少想」那句不太照做，要少想就用前一種。
把握：高

## 過頭｜#i2 ¶8（數字在 #i2 表1 列5 ‹這一步的 input 花費›）
頁面寫：便宜的工作交給一個乾淨 context 的 subagent 最划算。
來源說：重算。主對話派工和收結果各要一次 request，每次重讀 200K＝$0.04，這兩次省不掉。主對話自己做 k 步是 (k + 1) × $0.04；交給 Haiku subagent 約 2 × $0.04 + $0.0025。k ＝ 1 是 $0.080 對 $0.083，沒有省；k ＝ 5 是 $0.240 對 $0.084。
為什麼不是我看錯：表寫明只算下一次 request，列 5 的 $0.0025 沒有算錯，和「每一步重選」比也確實便宜。但 $0.0025 和列 1 的 $0.04 並排，結論又寫「最划算」，看不出主對話那一步還要付。
讀者會弄錯什麼：把只有一步的查找也丟給 subagent，以為花費降到十六分之一，實際沒有省，還多等一輪。
建議改成：要走好幾步的便宜工作，交給一個乾淨 context 的 subagent 最划算（派工和收結果時，主對話仍要各重讀一次，只有一步的工作省不到）。
把握：中

## 過頭｜#i2 ¶10
頁面寫：而 medium 對大多數任務的成本和品質已經平衡。
來源說："For a large category of tasks, Medium reasoning hits a good balance between cost vs quality."　https://www.uber.com/blog/efficient-software-factory/
為什麼不是我看錯：「一大類任務」沒有說超過一半，也沒有給比例。
讀者會弄錯什麼：以為 Uber 量過 medium 適用於多數任務，規劃和除錯也一起用 medium，和 ¶9 的建議相反。
建議改成：而 medium 對很大一類任務的成本和品質已經平衡。
把握：中（原文用 WebFetch 讀了兩次，兩次引文相同；get.py 被該站回 406）

## 過期｜#i1 註 n-l08 表1 列8 ‹一句話›
頁面寫：Token 是 model 計費的單位，英文大約 4 個字母一個。
來源說：Claude 舊的 tokenizer 約 3.5 個英文字元一個 token；Opus 4.7 起的新 tokenizer，同一段文字多約三成 token，1M token 約 2.5M 個字元，也就是約 2.5 個一個。　https://platform.claude.com/docs/en/about-claude/glossary.md 、https://platform.claude.com/docs/en/about-claude/models/overview.md
為什麼不是我看錯：4 個字母是常見的舊估法，但這堂的算例用 Opus 5.5 和 Haiku 5.5，都在新 tokenizer 之後（CANON 13 也是這個換算）。
讀者會弄錯什麼：用字數估這堂講的 model 的帳單，token 數少估約四成。
建議改成：Token 是 model 計費的單位，英文大約 3 到 4 個字母一個（較新的 Claude model 約 2.5 個）。
把握：中（l00、l04 有同一句，要改就一起改）

## 重開過的來源
- https://platform.claude.com/docs/en/about-claude/pricing.md　Opus 5.6／5.5 $4、$5、$0.20、$20；Haiku 5.5 ≤100K $0.10、$0.125，>100K $0.50、$0.625；Fable 5.2 $8；長度含 cache read
- https://platform.claude.com/docs/en/build-with-claude/prompt-caching.md　5 分鐘從 request 開始算、讀了就續；1.25×／2×／0.1× 與例外；失效表
- https://platform.claude.com/docs/en/build-with-claude/thinking/reference/context-and-caching.md　改最上層 effort：Opus 5 與更早的 model，tools／system 也可能失效；較新的只有 messages
- https://platform.claude.com/docs/en/build-with-claude/effort.md　五級；管全部 output token 與 tool call；Opus 5.6／5.5、Sonnet 5.6、Haiku 5.5 預設 medium
- https://platform.claude.com/docs/en/build-with-claude/effort-per-message.md　beta header、放的位置、生效時點、要留在原位
- https://platform.claude.com/docs/en/build-with-claude/thinking-steering-and-cost.md　兩句引導文字；不太照做的三個 model
- https://platform.claude.com/docs/en/build-with-claude/structured-outputs.md　enum、additionalProperties；改 format 會讓 cache 失效
- https://platform.claude.com/docs/en/build-with-claude/handling-stop-reasons.md　end_turn、max_tokens
- https://platform.claude.com/docs/en/agents-and-tools/tool-use/parallel-tool-use.md　多個 tool_result 放同一則 user 訊息
- https://platform.claude.com/docs/en/about-claude/models/overview.md 、https://platform.claude.com/docs/en/about-claude/glossary.md　token 與字元的換算；Haiku 5.5 的 context 1M
- https://code.claude.com/docs/en/prompt-caching.md　換 model 整段重算；主對話 TTL：訂閱 1 小時、API key 5 分鐘
- https://code.claude.com/docs/en/headless.md 、https://code.claude.com/docs/en/permission-modes.md　`claude -p` 從 Manual 開始，要核准的呼叫被拒
- https://code.claude.com/docs/en/goal.md 、https://code.claude.com/docs/en/hooks.md 、https://code.claude.com/docs/en/sub-agents.md　/goal 每個 turn 後檢查；hook 時機；subagent 的 effort 欄位
- https://claude.com/blog/reducing-cost-and-improving-performance-with-claude-platform　兩個 benchmark 的八個數字、最後一級半分與 46%
- https://www.uber.com/blog/efficient-software-factory/　subagent 預設、主 model 做拆解與評估、medium 的理由（WebFetch）
- https://syfi.cs.washington.edu/blog/2026-06-25-tracelab/ 、https://arxiv.org/html/2606.30560　8.8 步；花費 59.5%／29.2%／11.2%
- https://arxiv.org/abs/2408.02442　推理題在格式限制下明顯下降，越嚴通常越差
