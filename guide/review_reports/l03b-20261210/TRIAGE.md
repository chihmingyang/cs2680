# L3b 可讀性審查 2026-12-10（checklist v19）

整頁第一次審：導讀一包、第 1 章一包（270 單位）、第 2 章加 `#x1` 一包（94 單位），各一個全新的審查者。L3b 今天從 L3 拆出來，導讀、`p.lede`、〈前情〉`#n-l03` 是新寫的。

| 包 | 第一輪 BLOCK | fix | strict | needs-source |
|---|---|---|---|---|
| 導讀 | 17 條（6 個單位） | 17 | 0 | 0 |
| 第 1 章 | 30 | 30 | 0 | 0 |
| 第 2 章與 `#x1` | 22 | 22 | 0 | 0 |

全部判 fix。只有 [#i1 ¶2] 裡「token 沒解釋」那一小項符合 strict（一般工程師都懂的詞），同一個單位的另一項（agent、harness、Claude Code 三個詞的關係）要修，所以整個單位算 fix；導讀現在順手用半句交代了 token。

改稿的 script：`notes/l03b/edit1.py`（導讀、前情、第 1 章）、`edit2.py`（第 2 章、`#x1`）、`edit3.py`（導讀再收短）；改之前的頁面在 `notes/l03b/l03b.before-fix.html`。

## fix：照「刪 → 搬 → 合併 → 補字」

**導讀整段重寫。** 審查者讀到的和要講的差在三處，都是寫法的問題，不是少字：(1) 第二段一口氣定義 skill、hook、MCP server、tool、proxy 五個詞；(2) 同一樣東西有四種叫法（「送出的內容」「model 讀的內容」…）；(3) 三條判斷各有一步沒寫（帳單照什麼算、hook 放回規則為什麼算保證、skill 怎麼能由人叫）。改法：第二段只留「plugin 裝的是兩種東西：給 model 讀的說明、在你電腦上跑的程式」，skill 與 hook 留到第一條、proxy 留到第二條才出現，MCP server 與 tool 不進導讀；「model 讀的內容」只取一個名字 context；27、三個時機的細節、「只有 proxy 改得到」的論證、「兩個 plugin 都一樣」都刪掉，留給正文。字數和原本相同（約 1,350）。

**刪：**
- 「可以刪的句子」三包共 12 句，11 句刪掉或併掉：「聽起來很多。」「讀到這裡容易以為…」「值得記的是：」「兩個都是 repo 寫的逐題中位數…5% 和 38%」「本章的帳單算的就是這件事。」「上面節錄的是 v7.0.2。」「Command 在 L2 沒有獨立講，」、`#n-plugin` 的「Project scope 不會帶檔案」一項、同一個註裡重複的 marketplace.json 那一句、信任邊界那一項和小標重複的開頭、導讀的「需要時再查。」。沒刪的一句是導讀第三條的粗體「裝之前，先看它帶了哪些會執行的程式。」：它是那一條的判斷本身，所以留著，改掉的是段尾和它重複的那一句。
- [#i1 ¶8] Superpowers 的版本縮成一句，不再描述 brainstorming 怎麼改（James：版本對照要短；審查者也指出它和節錄對不上）。
- [#i1 ¶7] 拿掉「合計 25,000 token，舊的可能整個掉」。
- [#i2 收合 x1 ¶4] 七個數字剩三個，LemonCrow、300 次、0.06% 進來源紀錄。
- [#i2 ¶4] 14%–22% 的範圍改成「最高到約兩成」。
- [#i2 ¶14] 拿掉 Antigravity 與 bootstrap 兩個名字。
- [#i1 ¶17]「裡面最值得學的是」這個沒寫理由的評價。
- `#d1` 被標的六格都是縮短：design tree、slice、blocking edge、context pointer、context load、cognitive load、domain docs、背景 agent 這些詞拿掉，換成正文已經有的詞。

**搬：**
- [#i1 ¶15] 一段六個新名詞加兩個數字，改成一張兩列的表（類別、幾個、誰能叫、放什麼、例子），句子只留那條規則。
- Harness、tool、description、sandbox、prefix cache 的解釋搬進〈前情〉`#n-l03`（補五列：agent／model／harness、tool／一圈／session、prefix cache、skill 的 description 與本文、權限規則與 sandbox），正文第一次出現處只留連結。
- [#i2 圖3] 「token 數 × 單價 ＝ 花費 100 : 10 : 10」寫進圖下方那一行，圖說不必再自己乘。

**合併（兩個名字留一個）：**
- 入口／user-invoked skill → user-invoked skill（小標 1.4 改成「每一步由你打指令，保證交給人」，側欄同一行我手動改了；圖裡的標籤一起改）。
- blocking edge／blocking 關係／blocked by → blocked by。
- 每一步／每一圈 → 每一圈（〈前情〉定義：呼叫 model 一次算一圈）。
- 別人的 agent／別人寫的 harness → 別人寫的 harness。
- 零件／機制（三個 plugin 的圖）→ 機制。
- 紀律／做法 → 做法。
- `/caveman ultra`／`/ultracave`／ultracave 的 skill → `/ultracave`（查閱列出別名）。
- `#d1` 的 L3〈Review bottleneck〉→ L3〈Review 排隊的算式〉，和〈前情〉、正文同一個節名。
- Claude／model／agent 當主詞：`/goal` 那一列與信任邊界那一項改成 agent、model。

**補字（只補少的那一步）：**
- [#i1 ¶6] hook 怎麼把規則放進 context：加一小段腳本實際印出的 JSON（`additionalContext`），並寫出規則的內容（回應或動手前先查有沒有 skill 用得上）。
- [#i1 ¶7] 丟掉的「最多修五輪」不在 hook 注入的那一份裡，hook 救不回它；所以結論改成「寫進 context 的文字不保證一直在」。
- [#i2 ¶5] 花費少 42.9% 而 token 只少 16.3%：補「這些任務的 session 短，花費的大宗是新進來的 tool 輸出」。
- [#i2 圖2 說明] 圖裡那一步 hook 也做得到；proxy 多的是 tool 定義和舊的 tool 結果。
- [#i2 ¶4] 第二列為什麼比第一列少得多（agent 的 output 大多是 code 和 tool call）。
- [#i2 ¶7]「大半來自一句話」補上那一句自己省多少（38%）。
- [#i2 ¶10] 內容變了為什麼讀不到 cache。
- `#x1`：表 1 第 1 列補結論（強 model 不掉分，弱 model 的證據只有數學題）；「推理別壓」的三個條件寫清楚是哪一種組合；界線那一段標成本文的判斷，並說明 CAVEWOMAN 刪的是哪些字。

## strict

沒有。

## needs-source

沒有。要查的都在三個 repo 裡查到了，紀錄在 `notes/l03b/sources-add.md`（等主線併進 `guide/sources/l03.md`）。

## 審查者順帶抓到的事實問題（都查過 repo）

- **Hook 到底綁不綁 harness**（[#i1 ¶18] 對 `#n-plugin`）：查閱寫「綁 harness 的只有 manifest 這一層」，正文寫「hook 綁在 Claude Code 上」。Repo 裡 hook 的設定也是每個 harness 一份（`hooks.json`、`hooks-cursor.json`，腳本依 harness 印不同格式）。查閱那一句錯，已改；那一句原本是紅字，整句換掉。
- **事故和 hook 對不上**（[#i1 ¶7]）：release notes 寫的是 `subagent-driven-development` 的本文在 compaction 後被截掉，丟的不是 hook 注入的規則。原文把它當成「所以交給 hook」的證據，推不過去；已改寫。
- **版本說明和節錄對不上**（[#i1 ¶8]）：兩邊其實都對，v7.0.2 的 brainstorming 在節錄的四步前面另有「簡單的直接做」一段。版本那一段縮短後不再有這個衝突。
- **「這和上面的 8.5% 不衝突」**（[#i2 收合 x1 ¶6]）：理由講的是 output 佔花費的比例，對應的數字該是總花費的 0.7%，不是 8.5%。已改。
- **「Caveman 因此規定」**（[#i2 收合 x1 ¶7]）：README 第 119 行確實把 Adobe 那篇當理由，因果成立，改成明寫出處。
- **`/caveman ultra` 與「預設 full 模式」**（[#i2 註 n-caveman code1]）：v5.1.0 的模式是 caveman、ultracave、megacave，`/caveman ultra` 只是別名，full 這個名字沒有了。第一階段查核漏了這一處，已改。
- **「從四本書借的名詞」**（[#i1 註 n-adr 標題]）：註裡只寫出兩本書，標題改成「借用的四個名詞」。
- **「每個階段對應一個 skill」**（[#i1 圖1 說明]）：六個階段對五份 skill，圖說改成逐一列出。

## 修完的負荷

- 導讀：約 1,350 字，和原本相同。MCP server、tool、session 三個詞不再出現，多了 context 一個；原本第二段一次定義五個詞，現在每一段新出現的詞最多三個。數字從 65%、8%、65%、27 四處變成 65%、8% 兩個。
- 全頁文字多約 9%（56.8K → 62.0K 字元）：多的是〈前情〉五列、一段 hook 輸出的 JSON、一張兩列的表。主線閱讀時間仍是 15 分；註與延伸 13 → 14 分；全部展開 30 分不變。
- `check_article.py` 沒有新的 warn（剩的三個都是原本就有的：導讀與 `#n-l03` 還沒標紅字、頁尾 fineprint）。

## 第二輪（2026-12-10，只審第一輪標過的 58 個單位）

| 包 | 第二輪還有 | fix | strict | needs-source |
|---|---|---|---|---|
| 導讀 | 3（¶1、¶3、¶4，都是 R18，¶3 另有 R17） | 3 | 0 | 0 |
| 第 1 章 | 1（[#i1 ¶27]） | 1 | 0 | 0 |
| 第 2 章與 `#x1` | 2（[#i2 ¶7]、[#i2 收合 x1 ¶8]） | 2 | 0 | 0 |

6 個全部修了，沒有第三輪。改稿在 `notes/l03b/edit4.py`，改之前的頁面在 `notes/l03b/l03b.before-r2fix.html`。

- **導讀三段（R18：一段四到五個新名詞）：刪。** 每一段新出現的名字壓到三個以內。¶1 留 Claude Code、agent、plugin；model 移到 ¶2，token 移到 ¶4；「你要決定裝不裝。」照「可以刪的句子」刪掉。¶3 留 skill、Superpowers、hook；拿掉 context、三個時機（compaction 的 R17 跟著消失）、mattpocock/skills 這個名字（改成「另一種做法」，句尾指到第 1 章並排看）；「前一種／後一種」改成直接說「要靠 hook／自己打指令」。¶4 留 token、input、Caveman；拿掉 output、context、proxy 與「proxy 怎麼壓」那一句，結論停在「要省得多，得壓 input」。¶5 因此改一句：proxy 在這裡第一次出現，寫成「Caveman 壓 input 用的那支程式（第 2 章的 proxy）」。導讀從約 1,360 字變約 1,180 字。少講的是兩件事：hook 在哪三個時機重放、proxy 怎麼壓 input；兩件都在正文。
- **[#i1 ¶27]（R2、R1：MCP server 哪一部分沒人管）：補一句。** 寫明 plugin 自己跑的程式是「hook 的腳本，和 MCP server 這支程式本身」；model 呼叫 MCP tool 的那一下有權限規則管，server 自己做什麼沒有人管。上一輪加的括號「這兩層是什麼，見前情」拿掉。
- **[#i2 ¶7]（R12：3% 的分母）：補分母。** 「比不加時短 38%」「比『只加那一句』時再短 3%（十題的中位數）」。小標的 3% 不變。
- **[#i2 收合 x1 ¶8]（R15：LLM 與 model）：合併成 model。** 順手把 Caveman 的 skill 出現兩次併成一次，最後補半句 caveman-compression「越過了這條線」，刪掉「下面是同一個回答的三種寫法：」。

**NIT 與可以刪的句子：**
- 修了：圖 1 的圖說縮成三個例子（「review／驗證」「收尾」不再對 skill 名）；[#i1 ¶15] 開頭改成有主詞的過渡；[#i2 ¶1] 的 harness 加上連到〈前情〉的連結；帳單圖下方那一行加「合計 120」；[#i2 ¶4] 寫明是「總花費」；[#i2 註 n-caveman ¶3] 加「和上面那張表對照」；[#i2 ¶5] 最後一句拆成兩句。
- 刪了：「每一步是一份 skill。」「結構、指令和設定檔收在下面的查閱。」「所以並排看最清楚」、圖 2 圖說最後半句（和 2.3 重複）、「下面是同一個回答的三種寫法：」、導讀「你要決定裝不裝。」。
- 沒刪：[#i1 ¶2]「表裡的 harness 是 agent 裡 model 以外的那一層程式…」。審查者自己也寫了：跳過收合註的讀者，這是 harness 唯一的定義。
- 沒動：`#d1` 列9、列15 為什麼對到〈Review 排隊的算式〉（審查者列在最難讀第三，判 PASS）；格子只給位置，補理由要加字。

**主線問的那一格（1.1 的表，Command 的案例）：** repo 還在，對過了。Caveman v5.1.0 的 `commands/` 是 7 個給 Codex／Gemini 的 `.toml` 加 1 個 `.md`（`caveman-init.md`），所以在 Claude Code 上它只有 `/caveman-init` 一個 command，其他 `/caveman…` 都是 skill。那一格改成「Caveman（1 個：`/caveman-init`）」，查閱 `#n-caveman` 的清單標題加一句「在 Claude Code 上它們都是 skill」。對的時候另外看到：Caveman 的 plugin 根目錄沒有 `.mcp.json`，5 個 MCP tool 是真的，但它們怎麼註冊到 Claude Code 沒查到；同一張表 MCP 那一列沒有改。紀錄在 `notes/l03b/sources-add2.md`。

**修完自己重述（最後一輪，沒有人再審）：**
- [#tldr ¶1] 我用 Claude Code 這個 agent 寫程式，它常沒問清楚就動手、帳單越來越高；同事推薦兩個 plugin，一個讓它先問先計畫，一個讓回答短 65% 說能省錢。
- [#tldr ¶3] Skill 是寫給 model 讀的說明，用不用由 model 決定，所以可能被跳過；Superpowers 多一支一定會執行的 hook，在每段對話開頭放一條「先查 skill」的規則，保證的是規則在；不用 hook 的做法是每一步由我打指令叫出 skill。沒人盯就靠 hook，我在場就自己打。
- [#tldr ¶4] 帳單照 token 算；agent 每問一次都重送整段對話，所以錢大多在讀進去的 input，回答只佔約 8%；Caveman 把回答寫短只動到這 8%，要省得多得壓 input。
- [#i1 ¶27] 權限規則和 sandbox 只管 model 發出的 tool call；hook 的腳本和 MCP server 這支程式不在內。Model 呼叫 MCP tool 時有權限規則，server 自己做什麼沒人管。
- [#i2 ¶7] 這份 skill 要 model 寫短句；但只加一句 Answer concisely. 就比不加短 38%，再裝 skill 只比那一句的結果再短 3%（十題的中位數），所以先加一句。
- [#i2 收合 x1 ¶8] 界線是讀的一方猜不猜得回來：客套、重複、多數冠詞可刪；否定、only、數字、因果詞要留。Caveman 的 skill 刪前一類、明定保留否定詞，沒規定因果詞；另一個無關的工具連 because 也刪，越線了。
六段都只靠這一段和它前面的文字就說得出來。

**字數：** 全頁 61,862 → 61,581 字元（這一輪淨減約 280，其中導讀減約 180）；第一輪多的約 9% 大部分還在（〈前情〉五列、hook 輸出的 JSON、兩列的表）。閱讀時間不變：主線 15 分，註與延伸 14 分，全部展開 30 分。`check_article.py` 與 `verify.sh l03b` 都過，warn 仍是原本的三個。章名與小標這一輪沒有改。
