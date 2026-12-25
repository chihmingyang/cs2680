# l04b-2 查證結果：不是 OK 的（#i3、#i4、#i5）

## 過期｜#i3 ¶20（同一個說法還出現在：#i3 ¶20 的小標、#i3 ¶21 末句、題庫 k20 與 k20.6，docs/l04b.html 約 2269、2318 行）
頁面寫：Claude Code 選 grep，Cursor 兩個都用……Cursor 是一個 AI 程式編輯器，會替使用者的 repo 建 semantic search 的索引
來源說：Cursor 2026 年把 semantic search 停掉了。現在的 Search 文件（2026-11-23 更新）只剩在本機跑的 Instant Grep，寫明不存程式碼的 embedding。員工 2026-07、08 在官方論壇解釋：model 用 grep 變得很強，原本那條 semantic search「no longer helping in a meaningful way」。網站橫幅也寫 Cursor 改名為 Grok Build。　https://cursor.com/docs/context/semantic-search 、https://forum.cursor.com/t/what-do-you-think-about-cursor-removing-the-codebase-indexing-settings/165899 、https://forum.cursor.com/t/codebase-indexing-not-working-in-v-3-12-onwards/167527
為什麼不是我看錯：三處官方說法一致（文件、兩個論壇串的員工回覆）。表 1 那一列標了 2025-11，12.5% 與 2.6% 對當時的文章沒錯，不用改數字；錯的是小標和 ¶20 用現在式說它兩個都用、會建索引。
讀者會弄錯什麼：以為業界現在是「一家 grep、一家兩個都用」，拿 Cursor 當理由去替自己的 repo 建向量索引；實際上提出這組數字的公司後來自己拿掉了。
建議改成：
- 小標：「Grep 對 semantic search 的證據：Claude Code 選 grep，Cursor 原本兩個都用、2026 年也改回 grep。」
- ¶20 那一句：「Cursor 是一個 AI 程式編輯器（2026 年改名 Grok Build），發表這組數字時會替使用者的 repo 建 semantic search 的索引，2026 年 7 月停掉，理由是 model 用 grep 已經夠好」
- ¶21 末句：「上面三筆又都是當事人自己量的，Cursor 後來還拿掉了 semantic search，所以要在自己的 repo 上量。」
把握：高（停用）；中（改名：官網橫幅與文件都這樣寫，公告頁 grok.com 回 403，沒讀到日期）

## 錯｜#i4 ¶10（同一個前提還出現在：#i4 表1 列3 ‹失敗時›、#i4 ¶9 小標「重複的區塊不會改錯段」）
頁面寫：Aider 和 Claude Code 預設都用 search/replace：找不到時 model 下一圈重讀再試，失敗只花一圈；整檔重寫的 drift 和上面套錯段的 diff 卻很安靜。表：「報錯：找到 0 次或 2 次以上，什麼都不改」
來源說：「2 次以上報錯」是 Claude Code 的 Edit 才有的檢查。Aider 給 model 的說明寫明「will *only* replace the first match occurrence」，程式也是從頭找到第一處就換掉、照樣算成功。指定的檔案裡找不到時，它還會去試對話裡的其他檔案。　https://raw.githubusercontent.com/Aider-AI/aider/main/aider/coders/editblock_prompts.py 、https://raw.githubusercontent.com/Aider-AI/aider/main/aider/coders/editblock_coder.py （perfect_replace、apply_edits）
為什麼不是我看錯：0 次的情況頁面說得對，Aider 也會報錯重試。但這一節比的就是「同樣的幾行出現兩次」，而 Aider 在這裡和 git apply 一樣改錯段、回成功：dev 在前、prod 在後時，它改的是 dev。
讀者會弄錯什麼：以為只要用 search/replace 格式就不會改錯段，自己寫 harness 時照 Aider 的做法，漏掉「剛好一次」的檢查。這正是導讀那個事故。
建議改成：
- 表1 列3 ‹失敗時›：「報錯：找到 0 次；2 次以上要 tool 自己檢查才會報錯（Claude Code 會，Aider 直接改第一處）」
- ¶10：「Claude Code 用 search/replace，找到 0 次或 2 次以上都報錯，model 下一圈重讀再試，失敗只花一圈；Aider 也用這個格式，但找到 2 次以上會直接改第一處，和上面套錯段的 diff、整檔重寫的 drift 一樣安靜，tool 照樣回成功，要等測試壞掉才會發現（silent failure）。」
- ¶9 小標：「不必數行數，要求只有一處就不會改錯段」
把握：高

## 過頭｜#i4 ¶11 的結論（題庫 k28a 也有，docs/l04b.html 約 5359–5381 行）
頁面寫：同樣的幾行出現兩次時它怎麼處理，文件沒有寫，要自己測……共同點才是帶得走的結論：用內容定位，對不上就報錯
來源說：apply_patch 的文件把 Agents SDK 列為參考實作，它和 Codex CLI 的實作都是由上往下找，第一處符合就套（SDK 只有在 @@ 後面的定位行不明確時才報錯）。OpenAI 的 GPT-4.1 prompting guide 也寫了該怎麼辦：3 行 context 不夠唯一時，在 @@ 後面寫 class 或函式名。　https://raw.githubusercontent.com/openai/codex/main/codex-rs/apply-patch/src/seek_sequence.rs 、https://raw.githubusercontent.com/openai/openai-agents-python/main/src/agents/apply_diff.py 、https://developers.openai.com/cookbook/examples/gpt4-1_prompting_guide
為什麼不是我看錯：apply_patch 文件本身確實沒有寫，這半句沒錯；但它指過去的參考實作查得到。「對不上就報錯」對 0 處成立，對 2 處以上，三個實作裡只有 Claude Code 報錯。我讀的是原始碼，沒有執行。
讀者會弄錯什麼：把「用內容定位」當成足夠的保護，直接用參考實作，重複的區塊會安靜地改到第一處。
建議改成：括號改成「（同樣的幾行出現兩次時，OpenAI 的參考實作和 Codex CLI 都套第一處、不報錯，要 model 在 @@ 後面寫函式名來指定）」；結論改成「共同點才是帶得走的結論：用內容定位，找不到就報錯；找到兩處以上要不要報錯，各家不同，自己寫時要加上這個檢查。」
把握：高

## 過期｜#i4 ¶11 的指南（題庫 k28.x 也有，docs/l04b.html 約 2695、5403 行）
頁面寫：它的指南強烈建議照用，理由是 model 就是照這個格式訓練的
來源說：連結的 Codex Prompting Guide 已經改寫，現在拿 apply_patch 和自訂 tool 做比較，沒有「強烈建議」，也沒有提訓練。撐得住這個意思的是 GPT-5.1 prompting guide：GPT-5.1 針對 apply_patch 這類 tool 做過 post-training，並要做 coding agent 的人換用內建的 apply_patch。　https://developers.openai.com/cookbook/examples/gpt-5/codex_prompting_guide 、https://developers.openai.com/cookbook/examples/gpt-5/gpt-5-1_prompting_guide
為什麼不是我看錯：全文搜過 trained、strongly、recommend、excel，都沒有相關的句子；來源紀錄的引文是 2026-12-10 讀的，當時沒錯。
讀者會弄錯什麼：結論（先查 model 照哪一種格式訓練）不變，但點進連結找不到依據。
建議改成：「OpenAI 的 GPT-5.1 指南建議改用內建的 apply_patch，因為 model 針對它訓練過」，連結換成 gpt-5-1_prompting_guide
把握：高

## 錯｜#i3 code3 內容（連帶：#i3 圖6 內容的「42 個呼叫點」）
頁面寫：{"method": "textDocument/references", "params": {"textDocument": {…}, "position": {"line": 18, "character": 16}}}
來源說：LSP 3.17 的 ReferenceParams 有一個必填欄位 context.includeDeclaration，決定結果含不含宣告；line 和 character 都從 0 數。　https://microsoft.github.io/language-server-protocol/specifications/lsp/3.17/specification/
為什麼不是我看錯：規格裡這個欄位沒有標 optional。省掉 jsonrpc、id 可以算簡化；這個欄位不行，它決定 42 處算不算宣告，而圖 8 正好把宣告算進去。
讀者會弄錯什麼：照抄會送出不合規格的請求；拿 grep -n 或編輯器的行號直接填 line，會差一行，查到別的 symbol 或空的結果。
建議改成：params 補上 "context": {"includeDeclaration": true}；註解改成「← 用位置指定 symbol，不用名字；行和字元都從 0 數，18 是編輯器的第 19 行」。圖6 的 aria-label「server 回一串位置，42 個呼叫點」改成「server 回 42 個位置」（圖上的字已經是這樣）。
把握：高

## 錯｜#i3 code1 內容
頁面寫：$ grep -rn "timeout" src/ …… src/api/client.ts:88:    connect ETIMEDOUT
來源說：實測 grep -n timeout 和 grep -ni timeout 都不會印出這一行：ETIMEDOUT 裡是 TIMEDOUT，沒有 timeout 這串字母。
為什麼不是我看錯：輸出雖然標了示意，這一章教的正是「grep 逐行比對字面」，下一段還說搜 timeout 找不到意思相同、寫法不同的字。這一行就是反例。
讀者會弄錯什麼：以為搜 timeout 會順便抓到 ETIMEDOUT，實際查 log 或錯誤處理時漏掉。
建議改成：src/api/client.ts:88:    throw new Error("connect timeout");
把握：高

## 過頭｜#i3 ¶18（同一個說法還出現在：#i3 ¶17 的反向索引、圖6 內容與圖上的字）
頁面寫：Find references 和 rename 查的就是這份索引，不必重新掃檔案
來源說：看 server。clangd 真的把每個 symbol 的使用處存成索引。TypeScript（頁面例子的語言）、pyright（頁面點名的 server）、rust-analyzer 都沒有靠反向索引：每次查詢先用名字在各檔案裡做文字搜尋，再逐一解析確認。　https://clangd.llvm.org/design/indexing 、https://raw.githubusercontent.com/microsoft/TypeScript/v5.9.2/src/services/findAllReferences.ts 、https://raw.githubusercontent.com/microsoft/pyright/main/packages/pyright-internal/src/languageService/referencesProvider.ts 、https://raw.githubusercontent.com/rust-lang/rust-analyzer/master/crates/ide-db/src/search.rs
為什麼不是我看錯：三份原始碼的註解都直接寫了這個做法。TypeScript 讀的是 5.9.2，更新的版本沒讀到。
讀者會弄錯什麼：以為冷啟動之後每次 find references 都幾乎不花時間，把這個 tool 的 timeout 設得很短，大 repo 上常見的名字就會逾時。
建議改成：「Find references 和 rename 靠的就是這份索引；有些 server（例如 TypeScript 的、pyright）沒有存反向索引，每次查詢先用名字找出可能的檔案、再逐一確認，所以大 repo 上一次查詢也可能要等。」
把握：高

## 過頭｜#i3 表1 列3 ‹說法›（題庫的 Sourcegraph 那一筆也要看）
頁面寫：agent 接上它的搜尋服務之後，理解程式碼、重構、修 bug、事故排查、資安這五類任務的得分相對高約一成
來源說：五個數字都對（11.5、10.3、9.9、11.2、10.6%）。但接上服務的那一組，本機沒有程式碼（「Source code isn’t there」），只能用 13 個 Sourcegraph 的 tool 找；對照組有完整的本機程式碼和 grep。　https://sourcegraph.com/blog/codescalebench-testing-coding-agents-on-large-codebases-and-multi-repo-software-engineering-tasks 〈The setup〉
為什麼不是我看錯：¶20 自己說每一筆要連著怎麼量的一起看，而 ‹怎麼量的› 沒有寫這個條件。
讀者會弄錯什麼：讀成「grep 之外再加上索引搜尋，多一成」。這個實驗比的是取代，沒有量兩個一起用。
建議改成：‹說法› 開頭改成「agent 不給本機程式碼、只用它的搜尋服務，和有完整本機程式碼、用 grep 的 agent 比，……這五類任務的得分相對高約一成」
把握：高

## 過頭｜#i3 圖9 內容（圖上的字「先付一筆，之後每次很少」可以不動）
頁面寫：建置成本也變高，但只付一次
來源說：同一章 ¶5 與圖 3 說檔案一改，對應的向量就要重算；¶18 說 LSP 每次啟動都要付一次。clangd 會把索引存在硬碟，沒改的檔案重開不必重建。　https://clangd.llvm.org/design/indexing
為什麼不是我看錯：來源紀錄寫過圖說因為同樣的矛盾拿掉了「建置成本只付一次」，aria-label 漏改。
讀者會弄錯什麼：算攤平點時漏掉更新索引的成本；coding agent 每一圈都在改檔，這筆不小。
建議改成：「建置成本也變高，但不隨查詢次數增加（semantic search 另外要隨程式碼更新）」
把握：中

## 過頭｜#i4 圖1 說明（同一個說法還出現在：#i4 ¶10、題庫 k26.10 與約 2379 行）
頁面寫：紅色是 Aider 與 Claude Code 的預設
來源說：Aider 的預設看 model。設定表的預設值是 whole（整檔重寫），Claude、GPT-4o 這些常見 model 才設成 diff（就是 search/replace），GPT-4 Turbo 是 udiff。　https://aider.chat/docs/config/adv-model-settings.html 、https://aider.chat/docs/more/edit-formats.html
為什麼不是我看錯：文件自己寫 default values 是 edit_format: whole；原始碼 models.py 一樣。
讀者會弄錯什麼：用 Aider 接一個沒列進設定的 model（例如自己架的開源 model），以為是 search/replace，實際上每次都整檔重寫，又貴又會 drift。
建議改成：「紅色是 Claude Code 的預設，Aider 對多數常見的 model 也用它。」
把握：高

## 過頭｜#i4 ¶9
頁面寫：數錯了，git apply 直接回 corrupt patch
來源說：本機 git 2.50.1 實測：行數寫多了，回 corrupt patch；寫少了不一定。在檔尾加 2 行、header 只寫多 1 行（@@ -18,3 +18,4 @@）時，exit 0、訊息是 applied cleanly，第 2 行沒有加進去，也沒有任何提示。新舊兩個數字都少寫 1、只切掉最後一行 context 時，則是正常套上。
為什麼不是我看錯：git 讀滿 header 寫的行數就結束這個 hunk，剩下的行當成 patch 外面的文字跳過。一共試了 10 種寫錯法：6 種回 corrupt patch，1 種回 patch does not apply，1 種正常套上，2 種少加了行卻回成功。
讀者會弄錯什麼：以為行數錯一定看得見。它其實也有安靜的失敗，這正是這一章的重點。
建議改成：「數錯了，git apply 多半回 corrupt patch；少數時候更糟，例如在檔尾加兩行、header 只算一行，它會少加一行、照樣回成功」
把握：高

## 過頭｜#i4 ¶8（和 #i4 ¶7、圖1 內容「最穩……其他行不變」合起來看）
頁面寫：空格、換行、註解都不在樹上……再印回文字，所以印回來的程式碼一定能 parse。這類工具平常叫 codemod，例如 jscodeshift、libcst
來源說：照這個定義印回去，整個檔案的註解和排版都會不見（python 的 ast.parse 再 ast.unparse 實測：註解消失、括號與空格改變）。LibCST 用的不是 abstract syntax tree，它的文件說自己是 concrete syntax tree，「keeps all formatting details」；jscodeshift 靠 recast 盡量保留原樣。　https://libcst.readthedocs.io/en/latest/ 、https://raw.githubusercontent.com/facebook/jscodeshift/main/README.md
為什麼不是我看錯：¶7 對 AST 的定義沒錯，錯在圖 1 說它其他行不變，中間少了「怎麼保留原樣」這一步。
讀者會弄錯什麼：自己用 ast 這類標準函式庫寫 AST 編輯，改一個參數就洗掉整個檔案的註解，diff 變成整檔。
建議改成：「所以印回來的程式碼一定能 parse。註解和排版不在樹上，直接印回去會不見，所以這類工具（平常叫 codemod，例如 jscodeshift、libcst）會另外記住原文，只重印改到的地方。」
把握：高（事實）；中（要不要改，看這一段想講多細）

## 過期｜#i5 註 t5 ¶2（連帶：註 n-techniques code2 的「問 5 次（T = 0.7）」、題庫 k29.6）
頁面寫：Self-consistency 要的是不同的推理路徑得到相同答案，所以上面的例子用 T = 0.7
來源說：Claude 4.7 以後的 model，temperature 只收 1，其他值回 400；API 2026-10-21 版把 temperature、top_p、top_k 整個拿掉。OpenAI 的 reasoning 文件對 gpt-5.4 也叫人拿掉 temperature，留著可能回 400。　https://platform.claude.com/docs/en/build-with-claude/thinking/reference/configuration 〈Sampling parameters〉、https://developers.openai.com/api/docs/guides/reasoning
為什麼不是我看錯：「不能用 0」的道理沒有錯，過期的是「可以設成 0.7」。
讀者會弄錯什麼：照例子在現在的 Claude 上送 temperature: 0.7，request 直接失敗。
建議改成：在 ¶2 後面接「新的 reasoning model 多半不讓你設 temperature（Claude 4.7 以後只收預設的 1），直接用預設值問 5 次就好。」
把握：高

## 過頭｜#i5 表1 列1 ‹原因›
頁面寫：手寫步驟只在 thinking 關著時才有用
來源說：Anthropic 的指南把「請它先寫步驟」當成 thinking 關著時的退路，但 thinking 開著時，它建議給寫出題目、方法、答案的範例，model 會照著想。另外兩個限制：2026-12 的 Opus 5.6、Sonnet 5.6、Fable 5.2 關不掉 thinking（disabled 回 400）；有 safety classifier 的 model 可能拒絕「把推理寫出來」的要求。　https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices 〈Prompt for better reasoning〉、https://platform.claude.com/docs/en/build-with-claude/thinking/reference/configuration 〈Thinking types by model〉
為什麼不是我看錯：同一格前三句（OpenAI、Anthropic）都對得上原文，只有這句的「只」是頁面加的。
讀者會弄錯什麼：想關掉 thinking 改用手寫步驟省錢，在主力 Claude 上會回 400；或把寫了解法的範例一起刪掉。
建議改成：「請它先寫步驟，是 thinking 關著時的退路（Opus 5.6 這類新 model 關不掉）；thinking 開著時想影響它怎麼想，改給寫出解法的範例。」
把握：高

## 過頭｜#i5 ¶1
頁面寫：它改錯的代價最低：改一句話、重跑一次就知道
來源說：和同章兩處矛盾：表1 列6 說個別題目會亂跳、無法預測；¶8 說每一招都該有 eval 證明。Wharton 每題每種寫法跑 25 次，就是為了讓結果穩定。　https://gail.wharton.upenn.edu/research-and-insights/techreport-threaten-or-tip/
為什麼不是我看錯：這是本站自己的判斷，想說的是「改起來便宜」；但照字面讀，是叫人跑一次就下結論。
讀者會弄錯什麼：改完 prompt 試一次、看起來變好就換上去。
建議改成：「改一句話、重跑一次 eval 就知道」
把握：中

## 重開過的來源
- https://code.claude.com/docs/en/tools-reference.md ：Edit 三項檢查（read-before-edit、match、uniqueness），新 model 可以不先讀；Glob、Grep 在 macOS、Linux、WSL 預設沒有；LSP tool 要裝 plugin，cloud session 不啟動
- https://code.claude.com/docs/en/plugins/code-intelligence.md ：language server 的 binary 要自己裝，plugin 只負責接上
- https://aider.chat/docs/repomap.html 、https://aider.chat/docs/config/options.html ：--map-tokens 預設 1k；沒有檔案在對話裡時會放大，倍數預設 2
- https://raw.githubusercontent.com/Aider-AI/aider/main/aider/repomap.py ：用 networkx 的 pagerank，依對話裡的檔案與提到的名字加權
- https://aider.chat/docs/more/edit-formats.html 、https://aider.chat/docs/config/adv-model-settings.html ：格式依 model 決定，預設值 whole
- https://raw.githubusercontent.com/Aider-AI/aider/main/aider/coders/editblock_coder.py 、同目錄 editblock_prompts.py ：換第一處；找不到會試其他檔案，再不行就報錯
- https://cursor.com/blog/semsearch ：12.5%、+2.6%（1,000 個檔案以上）沒變，沒說單位
- https://cursor.com/docs/context/semantic-search ：2026-11-23 更新，只剩 Instant Grep，不存 embedding
- https://forum.cursor.com/t/what-do-you-think-about-cursor-removing-the-codebase-indexing-settings/165899 、https://forum.cursor.com/t/codebase-indexing-not-working-in-v-3-12-onwards/167527 ：員工說明停用 semantic index 的理由（2026-07、08）
- https://officechai.com/ai/claude-researcher-explains-how-agentic-search-performed-better-than-rag-for-code-generation/ ：和頁面一致
- https://sourcegraph.com/blog/codescalebench-testing-coding-agents-on-large-codebases-and-multi-repo-software-engineering-tasks ：五類的數字一致；MCP 那一組沒有本機程式碼
- https://microsoft.github.io/language-server-protocol/specifications/lsp/3.17/specification/ ：位置從 0 數；references 的 context 必填
- https://microsoft.github.io/language-server-protocol/overviews/lsp/overview/ 、https://code.visualstudio.com/blogs/2016/06/27/common-language-protocol ：JSON-RPC、獨立 process、2016-06-27
- https://code.visualstudio.com/docs/editor/editingevolved ：F12、Shift+F12、F2
- https://clangd.llvm.org/design/indexing ：存 refs；索引存在硬碟，重開不必重建
- TypeScript 5.9.2 的 findAllReferences.ts、importTracker.ts，pyright 的 referencesProvider.ts，rust-analyzer 的 search.rs（網址見上）：查詢時先文字搜尋再確認；import as 會跟著找別名
- https://developers.openai.com/api/docs/guides/tools-apply-patch ：@@ 沒有行號、failed 加 output；參考實作指到 Agents SDK
- https://developers.openai.com/cookbook/examples/gpt-5/codex_prompting_guide ：已改寫，沒有原本引的兩句
- https://developers.openai.com/cookbook/examples/gpt-5/gpt-5-1_prompting_guide ：GPT-5.1 針對 apply_patch、shell 做過 post-training
- https://developers.openai.com/cookbook/examples/gpt4-1_prompting_guide ：context 不夠唯一時用 @@ 加 class 或函式名
- https://raw.githubusercontent.com/openai/codex/main/codex-rs/apply-patch/src/seek_sequence.rs 、file_update.rs，https://raw.githubusercontent.com/openai/openai-agents-python/main/src/agents/apply_diff.py ：第一處符合就套
- https://git-scm.com/docs/git-apply ：預設整份不套；--recount 可以不信 header 的行數
- https://libcst.readthedocs.io/en/latest/ 、https://raw.githubusercontent.com/facebook/jscodeshift/main/README.md ：保留註解與排版的做法
- https://developers.openai.com/api/docs/guides/reasoning-best-practices ：think step by step 沒有必要、有時有害；先試 zero shot（沒變）
- https://developers.openai.com/api/docs/guides/prompt-guidance-gpt-5p6 ：一次拿掉一組再重跑 eval，這句還在
- https://developers.openai.com/api/docs/guides/reasoning ：reasoning_effort；gpt-5.4 要拿掉 temperature、top_p
- https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices.md ：3–5 個範例、role、CoT 的退路、CRITICAL 那段點名 Opus 4.5 與 4.6
- https://platform.claude.com/docs/en/build-with-claude/thinking/reference/configuration.md ：各 model 能不能關 thinking、收不收 temperature
- https://platform.claude.com/docs/en/build-with-claude/effort.md ：effort 支援的 model
- https://gail.wharton.upenn.edu/research-and-insights/playing-pretend-expert-personas/ 、https://gail.wharton.upenn.edu/research-and-insights/techreport-threaten-or-tip/ ：和頁面一致
- 本機實測（2026-12-25）：git 2.50.1 重跑 code5，結果相同；Edit tool 的兩種錯誤訊息相同，後面多一行 String: …
- 沒有重開：HNSW 論文、PageRank 論文、MCP 規格、Karpathy 的原貼文（只搜到二手轉述）、DSPy 只看了首頁
