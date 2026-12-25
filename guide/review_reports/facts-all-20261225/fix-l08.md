# l08 修正紀錄（2026-12-25）

三份發現共 14 條（exam-l08 有效的兩條和 l08-2 重複），全改；其中圖1 那一條只改正文，不改圖。每條都重開原始來源看過，算式用 python 重算。

**改了兩個檔，要一起 commit**：圖3 的程式不在頁面裡，在 `docs/calc.js`（只動 ttl 那幾個函式與註解）。HTML 裡的靜態長條和 calc.js 的最後一格對過（`tools/anim_static.js` OK）；playwright 在 1200 與 390 寬，離開 1、4、5、6、12、26、34 分鐘、各四個時間點，畫面數字和 python 全部相同。

| 定位 | 改／不改 | 改成什麼（或為什麼不改） | 覆核看了哪個網址 |
|---|---|---|---|
| #i3 ¶14、圖3、code1、¶13、¶16（TTL 的帳） | 改 | G 改成整個 session 寫進 cache 的 token；圖3 兩根長條都加「一開始那 200K 寫進 cache」，537.5K 對 480K、便宜約 11%；停過不一定要換，看每次停頓時的 context 加總有沒有超過 G 的三分之二左右 | https://platform.claude.com/docs/en/about-claude/pricing.md 、https://platform.claude.com/docs/en/build-with-claude/prompt-caching.md |
| #i2 ¶13（¶12、¶14） | 改 | Cache write 裝三種內容；TraceLab 的算法改成「context 長了多少，扣掉上一步的 output」；81% 含 output；¶14 補停頓的重算全部避開最多少 13%。沒寫 46%：一段不要再多一個數字 | https://arxiv.org/abs/2606.30560 （v2 §4.3、§5.3、§7.3、§7.5） |
| #i2 圖1 滑桿 | 部分改 | 圖和 calc.js 的 resend 不動：圖上「重送」指 model 已經有過的內容，把 output 算進去說得通。讀者會漏算的那一筆寫在 ¶12（上一步的 output 到這一步才第一次送進去，照 cache write 收） | https://platform.claude.com/docs/en/build-with-claude/prompt-caching.md |
| #i3 註 t2 表1、¶3、¶5（單價） | 改 | 標題改 2026-12-25；Fable 5.2、Opus 5.6、Sonnet 5.6、GPT-5.6 Sol 新價、Gemini Carbon（Argon 已停用）；列數不變 | pricing.md；https://developers.openai.com/api/docs/models/gpt-5.6-sol ；https://ai.google.dev/gemini-api/docs/changelog.md.txt ；https://ai.google.dev/gemini-api/docs/caching.md.txt |
| #i3 ¶7（fast mode） | 改 | 「三件事」主句不動；¶9 換 model 那一條補一句，查閱表列4 改「換 model，或開關 fast mode」 | https://code.claude.com/docs/en/prompt-caching.md 、https://platform.claude.com/docs/en/build-with-claude/fast-mode.md |
| #i3 ¶26 | 改 | 「API 的單價」改成「多數 Claude model 的單價」；段尾補「也有的直接對長 prompt 加價」 | pricing.md、gpt-5.6-sol |
| #i3 註 n-breakers 表1 列5 | 改 | 刪掉找不到出處的 medium 改 low 範例；寫明哪些舊 model 連 tools、system 也要重算；Claude Code 的名單寫全。HIPAA 等例外不進正文，只寫「通常」 | https://platform.claude.com/docs/en/build-with-claude/thinking/reference/context-and-caching.md 、https://code.claude.com/docs/en/prompt-caching.md |
| #i2 ¶20 | 改 | 「拿不回來」改成不在 context 裡了，要用得回頭查完整的對話紀錄（harness 有存的話） | https://code.claude.com/docs/en/checkpointing.md |
| #i3 ¶19 | 改 | 24 小時還沒跑到的會過期，不收費，要自己重送；紅字範圍縮到前半句 | https://platform.claude.com/docs/en/build-with-claude/batch-processing.md |
| #i3 code2 | 改 | 輸出的名字加 `_total`，圖說補「省略 label」；¶18 拿掉「本文的理解」（原始碼對得上） | https://docs.vllm.ai/en/stable/design/metrics.html 、vLLM main 的 kv_cache_manager.py、loggers.py |
| #i5 註 n-papers 表1 列2 | 改 | 量的是時間；vLLM 快不了多少，商用 API 長的 prompt 反而常變慢 | https://arxiv.org/html/2604.02985 |
| #i4 ¶18 | 改 | 預設一半，window 不到 512K 的 model 等到 75% | https://hermes-agent.nousresearch.com/docs/developer-guide/context-compression-and-caching |
| #i4 表1 列2 | 改 | 代價是新對話看不到之前的內容（用 /resume 可以回到舊的） | https://code.claude.com/docs/en/commands.md |
| #i5 註 n-papers 表1 列1 | 改 | Agentic Plan Caching 2025 | https://arxiv.org/abs/2506.14852 |
| #i4 ¶20（主線加的） | 改 | 「step 數可能差一倍」改成花費，連到論文 | https://arxiv.org/abs/2604.22750 |
| 頁尾、#i3 ¶6（主線加的） | 改 | TraceLab 連到 arXiv、Don't Break the Cache 不帶版本；文件日期改「2026 年 11 到 12 月」 | https://arxiv.org/abs/2606.30560 、https://arxiv.org/abs/2601.06007 |

## 改到的單位

#i2 ¶12
#i2 ¶13
#i2 ¶14
#i2 ¶20
#i3 ¶6（只改連結）
#i3 ¶9
#i3 註 n-breakers ¶1
#i3 註 n-breakers 表1 列4
#i3 註 n-breakers 表1 列5
#i3 圖3 說明
#i3 圖3 內容
#i3 圖3 滑桿
#i3 code1 說明
#i3 code1 內容
#i3 ¶13
#i3 ¶14
#i3 ¶16
#i3 ¶18
#i3 code2 說明
#i3 code2 內容
#i3 ¶19
#i3 註 t2 標題
#i3 註 t2 表1 列1、列2、列3、列6、列7
#i3 註 t2 ¶3
#i3 註 t2 ¶5
#i3 ¶26
#i4 表1 列2 ‹為什麼›
#i4 ¶17
#i4 ¶18
#i4 ¶20
#i5 註 n-papers 表1 列1
#i5 註 n-papers 表1 列2

## 改了題意的題

- k16b：整題重出（開頭停一次、context 只有 20K，答案從 1 小時變成 5 分鐘；275K 對 402K）。舊的 `closed_ok` 已拿掉，閉卷要重驗
- k16c：甲改成從頭到尾常停的互動 session；第三個選項的 why 重寫
- k9b：正確選項與 key（要看每一步 context 長多少，再扣掉上一步的 output）
- k11c：正確選項從「拿不回來」改成「摘要難免漏掉一些細節」
- k22e：正確選項、第一個選項的 why（/clear 看不到之前的內容，不是不見）
- k23b：題幹「總步數」改「總花費」，正確選項跟著改
- k19a：題幹「API」改「很多 model」
- x1：要點 1、3（三種內容、三分之二的門檻）
- 只改 why 或 key，題意沒變：k9c、k10b、k18a、k18d、k22f

翻轉題四組沒有動，選項仍一字不差。

## 別頁也要改

- `docs/l08e.html` 頁尾（約 873 行）：TraceLab 還連部落格、Don't Break the Cache 還連 v1，建議改成 https://arxiv.org/abs/2606.30560 與 https://arxiv.org/abs/2601.06007
- `docs/l08e.html` 換 model 的算例用 Opus 5.5 與 2026-11-03 的單價：Opus 5.6 同價，數字都還對，只有名字和這一堂的單價表不一樣
- `docs/l01.html` #〈Batch〉那句（約 419 行）「最久可能要等 24 小時」：同一件事，24 小時還沒跑到會過期、要重送；影響小
- 「1 小時 TTL 便宜三倍」「停一次就夠」：別頁和 `docs/dag.json` 都沒有引用

## 要主線決定

- 翻轉題 k22p／k22q：k22q 的正解是「先用程式清掉舊的 tool 結果」，照 CANON 20，自己的程式這樣做，在較新的 Claude model 會被退（400）。花費的算法沒錯，正文也沒有叫人這樣做，所以這次沒動。要改的話，建議兩題的這個選項一起改成「先用 API 的 context editing 清掉舊的 tool 結果，再走兩步」（一字不差）

## 第一輪審查後

2 個 BLOCK、2 個 NIT 都修了；沒被點名的單位沒有動，主線改的 #i4 表1 列5、k22p／k22q 沒有碰。上面〈要主線決定〉的 k22 已由主線定案（選項改成先用 API 清掉）。

| 定位 | 改成什麼 | 覆核網址 |
|---|---|---|
| #i2 ¶14（BLOCK） | 補上 26% 到 13% 中間缺的一步：重算的舊內容裡，停頓造成的最多佔五成多（論文的 45.9% append ÷ 81%，本站換算），其餘像上一步的 output，cache 留再久也要照 cache write 收。前面「從 cache write 降成 cache read 的價錢」縮短 | https://arxiv.org/html/2606.30560 §5.3、§7.3、§7.5 |
| #i3 ¶9（BLOCK） | Fast mode 雖是同一個 model，cache 卻另外存一份，開或關也等於換 model；所以仍歸在「換了 model」這一類，¶7 的三個條件不用改。文件只說各存一份，沒有說原因，頁面也不替它編原因 | https://code.claude.com/docs/en/prompt-caching.md |
| #i3 註 n-breakers 表1 列5 ‹怎麼避開›（NIT） | 寫明 Claude Code 在較新的 model 上就是用前一句的做法換 effort，所以通常會保留 cache | https://code.claude.com/docs/en/llm-gateway-protocol.md （Effort set per turn） |
| #i5 註 n-papers 表1 列2 ‹論文›（NIT） | 「在商用 API 上，prompt 很長時常常還變慢」，不會再讀成「時長」 | https://arxiv.org/html/2604.02985 |

題庫同步：k9.5、k15.5（只改觀念的敘述，沒有題目改題意）。
