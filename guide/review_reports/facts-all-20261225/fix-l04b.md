# l04b 修正紀錄（2026-12-25）

27 條全改（多半改得比建議短），另外改了轉來的 1 條和順路發現的 2 條。

| 定位 | 改／不改 | 改成什麼 | 覆核看了哪裡 |
|---|---|---|---|
| #i1 ¶19（什麼時候不划算） | 改 | 「只叫一兩次 tool、回來的資料又小時，沒有東西可省」；前面補「一段程式叫幾十次 tool，也只算一圈」。題庫 k8.2、k8b、x3 同步 | programmatic-tool-calling.md、advanced-tool-use |
| #i2 表1 列2 | 改 | 白名單以外看權限設定；憑證那半句換成 ~/.npmrc 讀得到；補「不是安全邊界，不可信的 repo 用 container 或 VM」。比建議短：重跑、環境變數、完整清單只寫進來源。k9.15 同步 | sandboxing.md、sandbox-reference.md |
| #i2 註 n-sandbox ¶1 | 改 | 「一般的 VM」幾秒到幾十秒，microVM 不到一秒 | firecracker-microvm.github.io |
| #i2 表1 列4、註 n-exit ¶2 | 改 | 「stderr 尾端」改「輸出的尾端」；註改成兩條的最後幾行都要放。k9.3、k9c 同步 | pytest terminal.py |
| #i2 ¶6 | 改 | 加「在工作目錄裡」。k11.3、k11b 同步；¶4 小標「唯讀免檢查」是標籤，不動 | permissions.md |
| #i1 註 n-l04 表1 列2、¶2 | 改 | 「一個或好幾個 tool call」「每一個都執行」；¶2 刪「一個」。k1.1、k1a 同步 | parallel-tool-use.md、troubleshooting-tool-use.md |
| #i1 ¶18 | 改 | 補「補上說明有進步，還是追不上 SQL」，兩個理由對調 | vercel.com/blog/testing-if-bash-is-all-you-need |
| #i1 ¶8 | 改（中） | 刪「權限做進介面」「組不出越權的查詢」，改成要由 tool 檢查。k4.4、k4c、x2 同步 | 機制推論；頁面的介面只有 customer_id |
| #i1 ¶13 | 改（中） | key 填已經存在的編號，不是 model 自己編。k6.4、k6c 同步 | docs.stripe.com/api/idempotent_requests |
| #i1 ¶16 | 改（中） | 範圍縮成「專用的搜尋、讀檔 tool」，不再和第 2 章的 edit tool 矛盾 | 頁面自己的 #i2 ¶7、#i1 圖3 |
| #i1 ¶5 | 改 | 「圈數」改「花費預算或 context window」。k3.6、k3d、x7 同步 | arxiv.org/html/2405.15793 第 5.1 節 |
| #i1 ¶19（出現的時間） | 改 | 刪「2025 年底多了」；CodeAct 只寫進來源。k8.5 同步 | arxiv.org/abs/2402.01030 |
| #i3 ¶20、小標 | 改 | 小標「Cursor 後來也改用 grep」；¶20 寫 2026 年 7 月停掉與理由。改名 Grok Build 不寫。側欄、k20 節名、k20.6 同步；¶21 不動，結論沒變 | forum.cursor.com 165899、167527；cursor.com/docs/context/semantic-search |
| #i4 ¶10、¶9 小標 | 改 | ¶10 改成 Claude Code，補 Aider 直接改第一處；小標「限定一處就不會改錯段」。表1 列3 不動：那一列寫的就是「剛好找到一次才換」的做法。側欄、k26 節名、k26.10 同步 | Aider editblock_coder.py、editblock_prompts.py |
| #i4 ¶11（重複時） | 改 | 「文件沒有寫，要自己測」改成公開的實作套第一處；結論改「找不到就報錯」。k28.2、k28a 同步 | apply_diff.py、seek_sequence.rs、gpt4-1_prompting_guide |
| #i4 ¶11（指南） | 改 | 改引 GPT-5.1 指南。k28.3、k28b 同步 | gpt-5-1_prompting_guide、codex_prompting_guide |
| #i3 code3、圖6 內容 | 改 | 補 context.includeDeclaration、從 0 數；圖6 改「回 42 個位置」。clangd 實跑過 | LSP 3.17 specification |
| #i3 code1 | 改 | 那一行改成 await connect(host, { timeout });。grep 實跑過 | 本機實跑 |
| #i3 ¶18 | 改 | 只刪「不必重新掃檔案」，不補各家 server 的差別（寫進來源）。k18.3 同步 | clangd indexing、TypeScript 5.9.2、pyright 原始碼 |
| #i3 表1 列3 | 改 | 寫明一邊本機沒有程式碼、一邊在本機用 grep。k20.7、k20b 同步 | sourcegraph.com 那篇〈The setup〉 |
| #i3 圖9 內容 | 改（中） | aria-label「只付一次」改「不隨查詢次數增加」 | 頁面自己的 #i3 ¶5、¶18；clangd indexing |
| #i4 圖1 說明 | 改 | 紅色只寫 Claude Code 的預設。k21.3 同步 | aider.chat adv-model-settings、edit-formats |
| #i4 ¶9（corrupt patch） | 改 | 「直接回」改「多半回」；安靜失敗的例子寫進來源。k26.2、k26a、k26e 同步 | git 2.50.1 本機實跑 |
| #i4 ¶8 | 改 | 補「它們會另外保留原本的排版和註解」 | libcst.readthedocs.io、jscodeshift README |
| #i5 註 t5 ¶2 | 改 | 補「較新的 Claude 不能改 temperature，直接問 5 次就好」；例子的 T = 0.7 不動 | thinking/reference/configuration |
| #i5 表1 列1 | 改 | 「才有用」改「才用的退路」；worked examples、關不掉 thinking 只寫進來源。k30.3、x6 同步 | claude-prompting-best-practices |
| #i5 ¶1 | 改（中） | 「重跑一次」改「重跑一組測試案例」。k29.1、k29a 同步 | 頁面自己的 #i5 ¶8 |
| 轉來的：#i5 註 t5 ¶1、¶2 | 改 | 「永遠」「每次都」改「幾乎每次都走同一條路」。k29.6、k29d 同步 | CANON 第 14 條 |
| 順路：#i5 ¶1 | 改 | system prompt「放在最前面」改「放在對話前面」 | CANON 第 1 條 |
| 順路：#i1 ¶7 | 改 | 連結換成官方頁，刪「本文讀的是轉載」。k4.9 同步 | claude.com/blog/seeing-like-an-agent |

照抄的東西實跑的結果：grep、glob、sed、git apply（code5 與數錯行數的五種寫法）、LSP request（clangd）都跑過；apply_patch 只讀參考實作的原始碼、pytest 只讀原始碼，沒有實跑。完整網址在 `guide/sources/l04b.md`。

## 改到的單位

#i1 註 n-l04 表1 列2 ‹一句話›
#i1 ¶2
#i1 ¶5
#i1 ¶7
#i1 ¶8
#i1 ¶13
#i1 ¶16
#i1 ¶18
#i1 ¶19
#i2 表1 列2 ‹Claude Code 的做法（2026-12 文件）›
#i2 表1 列4 ‹Harness 要做什麼›
#i2 註 n-exit ¶2
#i2 註 n-sandbox ¶1
#i2 ¶6
#i3 code1 內容
#i3 圖6 內容
#i3 code3 內容
#i3 ¶18
#i3 圖9 內容
#i3 ¶20
#i3 表1 列3 ‹說法›
#i4 圖1 說明
#i4 ¶8
#i4 ¶9
#i4 ¶10
#i4 ¶11
#i5 ¶1
#i5 註 t5 ¶1
#i5 註 t5 ¶2
#i5 表1 列1 ‹原因›

（#i3 ¶20、#i4 ¶9 的小標改了，側欄與 k20、k26 的節名一起改。）

## 改了題意的題

- x3：題幹（2）的「每次只回兩三行」加上「只叫一兩次」，答案不變
- x2：（2）「少了哪一種出錯的可能」的答案從「越權的查詢」改成「猜錯資料結構、算出錯誤答案」
- k11b：題幹加「工作目錄裡的」，選項沒動
- k4c、k3d、k28a、k29d、k1a：正確選項換了字，選哪一個不變
- 翻轉題都沒有動

## 別頁也要改

沒有

## 要主線決定

沒有

## 第一輪審查後

3 個 BLOCK、1 個 NIT 都改了，只動被點名的單位和題庫裡同一個說法。

| 單位 | 改成什麼 | 依據 |
|---|---|---|
| #i1 ¶16 | 「能多給的只剩」兩樣改成「多給的是三樣」，加上唯讀可以自動放行；「也做得到」改「大多也做得到」。題庫沒有抄這一句 | 對齊 #i2 ¶4–¶6；Claude Code 的唯讀 shell 指令也能免核准（permissions.md〈Read-only commands〉） |
| #i5 表1 列1 ‹原因› | 「手寫的步驟」改「人在 prompt 裡列好步驟」；退路那一句改成「叫它一步步想」。上一輪把這兩件事混在一起，指南說的退路是後者 | claude-prompting-best-practices〈Prompt for better reasoning〉 |
| #i5 註 t5 ¶2 | 「不能改 temperature」改「只收 T = 1」，不是 0，所以直接問 5 次有用 | thinking/reference/configuration〈Sampling parameters〉 |
| #i2 註 n-sandbox ¶1 | 「碰不到環境以外的」改「限制它碰得到哪些」 | 對齊 #i2 表1 列2 |

題庫同步：k30.2、k30.3、k30.13 的觀念，k30p、k30q、x6 的 key。k30p、k30q 是翻轉題，只改 key，題幹與選項一字未動，答案不變。
