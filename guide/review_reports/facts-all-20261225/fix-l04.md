# l04 修正紀錄（2026-12-25）

l04-1 的 13 條全改；exam-l04 的 3 條裡，圖1 順序之前已改，另外兩條和 l04-1 重複。每條都重開原始來源看過，例外是 #i5 ¶9 的「摘要後面附路徑」：官方文件只寫到原始訊息還在 transcript，附路徑那一句依 CANON 第 21 條。

| 定位 | 改／不改 | 改成什麼 | 覆核看了哪個網址 |
|---|---|---|---|
| #i5 ¶9、表2 列4、¶17、#i4 圖1、圖5 說明 | 改 | 小標「摘要換掉原文，漏了什麼看不出來」；完整紀錄還在、Claude Code 附路徑，但 model 不知道少了什麼。表2 改「讀完整紀錄；但 model 不知道摘要漏了什麼」；¶17「前三種」改「四種」；圖5 說明刪「少了什麼」 | https://code.claude.com/docs/en/checkpointing.md 、CANON 21 |
| #i5 圖6 | 改 | 重讀 5 個檔案改成只給路徑、要用再讀；格子「檔案、skill」改「路徑、skill」 | https://code.claude.com/docs/en/context-window.md 、skills.md |
| #i5 ¶15、¶9、圖6 | 改 | ¶15 到門檻就觸發（1M 的 window 預設約 400K，附連結）；¶9 直接刪「等快滿時」；圖6「快滿時」改「Compaction 之前」（圖畫得幾乎全滿，寫「到門檻時」會和 400K 對不上） | https://code.claude.com/docs/en/model-config.md |
| #i5 ¶7、#i3 ¶8 | 改（主線決定） | ¶7 段尾一句：清掉送過的結果可能收到 400，用 server 端的 context editing 就不會。小標縮成「重建 cache、丟掉事實、request 被退」。同段刪兩處換空間，全段比原來長三成。#i3 ¶8 加半句指過去 | https://platform.claude.com/docs/en/build-with-claude/preserved-thinking/prefix-checks.md 、change-tools-or-instructions.md |
| #i5 ¶4 | 改 | N 從 3 到 5 升 5 個百分點，到 10 只再多 1 個 | https://arxiv.org/html/2606.10209 （Table 7） |
| #i1 表1 列3、¶7 | 改 | 刪「放在中間的最容易漏」；「問答任務」改「單次作答」。Context Rot 的 11 個位置只寫進來源檔 | https://www.trychroma.com/research/context-rot |
| #i2 註 n-swebench ¶3 | 改 | 例子換成拿掉搜尋指令 18.0% → 15.7%。沒用建議的編輯指令（10.3%）：比只給 shell 的 11.0% 還低，要多解釋一句 | https://arxiv.org/html/2405.15793 （Table 3） |
| #i2 註 n-swebench ¶1 | 改 | 原本會過的測試也不能壞 | https://arxiv.org/html/2310.06770 （A.4） |
| #i5 表3 列3 | 改 | 只留較新的 Claude Opus 4.5：79.5% → 88.1%；Opus 4 那組寫進來源檔；`data-num-own="25"` 拿掉 | https://www.anthropic.com/engineering/advanced-tool-use |
| #i1 註 n-loop ¶3 | 改（中） | 只行動：拆不出子目標，也搞不清楚做到哪裡 | https://arxiv.org/html/2210.03629 |
| #i1 ¶5 | 改（中） | 「大約變 9 倍」改「最多變 9 倍（每圈都一樣的開頭，只和圈數成正比）」 | python 重算：5→15 圈 5.35 倍、10→30 圈 6.25 倍 |
| #i3 code1 | 改（中） | 「開頭被改，或中途換 model」；effort、fast mode 這頁沒講過，只寫進來源檔 | https://code.claude.com/docs/en/costs.md 、prompt-caching.md |
| #i3 ¶3、圖1 第 4 格 | 改（中） | auto memory 只讀索引，各條筆記要用才讀 | https://code.claude.com/docs/en/memory.md |
| #i1 表1 列1（別頁轉來） | 改 | 原價的一成改成 5% 到 10%（2026-12） | https://platform.claude.com/docs/en/build-with-claude/prompt-caching.md |
| 題庫 k13a、x1（別頁轉來），順路 k13b、k23f | 改 | 只改 system prompt 時，重算的是 system prompt 和後面的對話 | 同上 |
| #i1 註 n-loop ¶2（順路，CANON 13） | 改 | 英文一個單字約 1.3 到 1.8 個 token | https://platform.claude.com/docs/en/about-claude/models/overview.md |

## 改到的單位

#i1 註 n-loop ¶2
#i1 註 n-loop ¶3
#i1 表1 列1 ‹Prefix cache 救得了嗎›
#i1 表1 列3 ‹為什麼跟著 context 長›
#i1 ¶5
#i1 ¶7
#i2 註 n-swebench ¶1
#i2 註 n-swebench ¶3
#i3 ¶3
#i3 圖1 內容
#i3 ¶8
#i3 code1 內容
#i4 圖1 內容
#i5 ¶4
#i5 ¶7
#i5 圖5 說明
#i5 ¶9
#i5 圖6 內容
#i5 ¶15
#i5 ¶17
#i5 表2 列4 ‹怎麼拿回來›
#i5 表2 列4 ‹是原本那一份嗎›
#i5 表3 列3 ‹修法›

## 改了題意的題

- k17d：整題重寫（從 5 筆加到 10 筆，完成率怎麼變）
- k21a：題幹、正確選項、第二個選項重寫（兩邊都有路徑，為什麼 compaction 之後還是容易漏用細節）
- k2e：題幹加「不算每圈都一樣的開頭」
- k3e：正確選項「問答任務」改「單次作答」
- k21p／k21q（翻轉題）：共用選項「等 window 快滿了」改「等到了門檻」，兩題仍一字不差
- k21i、x5：題幹拿掉「快滿」
- k22a：第二個選項的理由改成四種都多跑一圈就拿得回來
- 只跟著換字、題意沒變：k2p、k2q（折扣寫明是假設）、k13a、k13b、k15g、k20c、k23f、x1、x6
- 新增一條不出題的觀念 k19.3（evidence，400 那個限制）

## 別頁也要改

- `docs/l08.html` 題庫三處（k 觀念「Compaction 不可逆」約 2214 行，題目約 4407–4419 行）：說摘要漏掉的內容「拿不回來」。照 CANON 第 21 條，完整紀錄還在、Claude Code 有附路徑，是 model 不知道漏了什麼。
- `docs/l02b.html` 約 138 行、`docs/l05.html` 約 172 行（和題庫約 1882、3658 行）：說 compaction 在 window「快滿時」做。照 CANON 第 3 條，Claude Code 在 1M 的 window 上約 400K 就做；只是名詞解釋的話可以把「快滿時」刪掉。

## 要主線決定

沒有
