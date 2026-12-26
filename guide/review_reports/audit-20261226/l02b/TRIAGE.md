# l02b〈Extending Claude Code〉可讀性審查的判讀　2026-12-26（p3a-plugin）

審的是兩包：第 4 到 6 章改過的接縫（`l02b-seams-r1.md`、`-r2.md`）、收進信任邊界之後的第 5 章全文（`l02b-i5-r1.md`、`-r2.md`）。
第二輪的接縫找回第一輪同一位審查者（SendMessage），審查包只印第一輪之後改過的單位；第 5 章開一位新的審查者，只審第一輪標過的定位。

| | 第一輪 | 第二輪 |
|---|---|---|
| 接縫 | BLOCK 9　NIT 4 | BLOCK 3　NIT 1 |
| 第 5 章 | BLOCK 14　NIT 1 | BLOCK 5　NIT 1 |

兩包重疊的單位很多：第一輪不重複算是 16 處，第二輪是 6 處。

判讀：fix＝改了；strict＝這一批沒動的原文；needs-source＝要補一個站上沒有的事實，這一批不能加。

## 第一輪

### 第 5 章原本的文字（這一批沒動）

| 定位 | 條目 | 判 | 理由 |
|---|---|---|---|
| `#i5 ¶1` | R2、R9「版本也對不上」 | strict | 原文，之前審過；這一批沒碰 |
| `#i5 ¶2` | R3、R13 manifest | strict | 原文的小標；定義在圖 1 和章末查閱 |
| `#i5 圖1 內容` | R2、R13 `my-plugin` | strict | 原圖 |
| `#i5 ¶4` | R2「同一套設定」 | strict | 原文 |
| `#i5 ¶6`（mod） | R2「一部分」、R3 Team／Enterprise、R18 | strict | audit 判留、原文沒動。兩輪都在最難讀的三處，留給 James（見最後） |

### 接上信任邊界的地方

| 定位 | 條目 | 判 | 理由 |
|---|---|---|---|
| `#i5 ¶5` | R2「不用的就關掉」 | fix | 「不用的 plugin 就關掉」 |
| `#i5 ¶7` | R10 信任邊界沒有定義；R7 沒接回〈Plugin 的代價〉 | fix | 開頭加一句接回前面；最後一句定義信任邊界（第二輪又改一次，見下） |
| `#i5 圖2 內容` | R16 圖只畫三樣，前面列了六樣 | fix | 正文那一句改成「Skill、MCP server、hook 這三樣」 |
| 同上 | subagent、LSP server、mod 走哪條路 | needs-source | 搬來的原文沒寫 |
| `#i5 ¶11` | R18、R3 `bin/`、R15「開頭的」 | fix | 一段拆成一段、兩項清單、一段；「開頭的」改成「frontmatter 的」；「Plugin 的 `bin/`」 |
| 同上 | R16 code 只有 `ls bin/` | strict | 見第二輪 |
| `#i5 ¶8` | R7（NIT） | strict | 搬來的原文 |

### 搬進來的查閱 `#n-plugin`

| 定位 | 條目 | 判 | 理由 |
|---|---|---|---|
| ¶1 | R2「最上面那個」、R3 command、R16 例子對不上 code、R18 | fix | 「不是裡面的」；拿掉 command 和 `commands/`（這一堂沒講）；刪掉 mattpocock、Caveman 那兩個例子（和下面的 code 對不上）；說明例子取自哪一堂 |
| ¶2 | R15 零件／元件、R7 | fix | 改成「有了 plugin，Superpowers 的 skill 和 hook 可以整包安裝、升版、移除：」 |
| 表1 列5 | R2「它的」、R13 | fix | 第一輪靠 ¶2 點名 Superpowers，第二輪說還不夠，改了那一格 |
| 表2 列2〈誰有〉 | R9、R13 為什麼還要各自裝 | fix | 「紀錄跟著 repo 來，檔案要各自裝一次」 |
| code3 說明 | R16 code 裡還有 Caveman 的 marketplace | fix | 說明寫出兩個 key 各是哪個例子 |
| ¶8 | R1「Plugin 不能替你改設定」、R2 API 位址、R3 Caveman 那一句 | fix | 小標改成「安裝不會替你改別的設定」；「例如 Claude Code 要連的 API 位址」；刪掉指到 Caveman 的那一句 |
| ¶8 | R3「agent 這一個 key」 | needs-source | 見第二輪 |
| ¶4 | R7（NIT） | strict | 搬來的原文 |

### 第 4 章的查閱 `#n-mcp-detail`

| 定位 | 條目 | 判 | 理由 |
|---|---|---|---|
| ¶10 | R7 從例外開始 | fix | 先講登記和三種 scope，claude.ai 那一句放最後 |
| ¶10 | R3 claude.ai | needs-source | 見第二輪 |

第一輪最難讀的三處：

- 第 5 章：`#i5 ¶6`（mod，沒動）、`#n-plugin ¶1`（改了）、`#i5 ¶11`（拆了）。
- 接縫：`#n-plugin ¶1`（改了）、`#i5 ¶11`（拆了）、`#n-plugin ¶8`（改了一半，agent key 留著）。

## 第二輪

| 定位 | 條目 | 判 | 理由 |
|---|---|---|---|
| `#i5 ¶7` | R2、R8「這條線就是信任邊界」前面沒有線 | fix | 改成「過和不過之間的分界，就是信任邊界」 |
| `#i5 ¶14` | R16「三處自己讀」，code 的執行檔只有 `ls bin/` | strict | 兩輪都標。句子是搬來的紅字原文，code 是官方的例子；要對上就得改 code 或改結論，兩樣都不是接縫的事 |
| `#n-plugin ¶1`（兩包都標） | R18 最後一句四個沒見過的名字 | fix | 只留 Superpowers 和堂名；另外兩個 plugin 到下面的指令才出現 |
| `#n-plugin 表1 列5` | R2 brainstorming、「它的」 | fix | 「你自己有一個叫 brainstorming 的 skill，和 Superpowers 的同名」 |
| `#n-plugin ¶8`（兩包都標） | R3「agent 這一個 key」設定什麼 | **needs-source** | 兩輪都標。原文沒寫，站上也沒有別處講；要查官方文件再補一句 |
| `#n-mcp-detail ¶10` | R3 claude.ai 是什麼 | **needs-source** | 兩輪都標。原文（原本在看得到的正文），站上沒有一句介紹 claude.ai |

第二輪的 NIT：`#i5 圖2` 圖說只有出處（搬來的原文）。
第 5 章審查者說可以刪「前面說 plugin 的 hook 和 MCP server 用你的權限執行，」：這半句是第一輪接縫審查者要的過渡，留著。

第二輪最難讀的三處：

- 第 5 章：`#i5 ¶7`（改了）、`#i5 圖2 內容`（skill 算過還是不過要自己接三步；subagent、LSP 沒著落，needs-source）、`#n-plugin ¶8`。
- 接縫：`#i5 ¶6`（mod）、`#n-plugin ¶1`（改了）、`#n-plugin ¶8`。

兩輪都在最難讀的三處，當 BLOCK 處理：

- `#i5 ¶6`（mod 那一段）：原文，audit 判留；要改得查 mod 的官方文件（「一部分」是哪一部分）。留給 James。
- `#n-plugin ¶1`：第二輪之後改了。
- `#n-plugin ¶8`：agent key，needs-source。

## 還留著的

- **needs-source 三處**：`#n-plugin ¶8` 的 agent key、`#n-mcp-detail ¶10` 的 claude.ai、圖 2 沒畫的 subagent／LSP server／mod。
- **`#i5 ¶6` mod 那一段**：兩輪都是最難讀的一處，這一批沒動。
- **`#i5 ¶14` 和下面的 code**：「三處自己讀」，code 對執行檔只做 `ls bin/`。
- 第二輪之後改的三處沒有再審（規定最多兩輪）：`#i5 ¶7`、`#n-plugin ¶1`、`#n-plugin 表1 列5`。
- strict 的原文：`#i5 ¶1`、`¶2`、圖 1、`¶4`。

## 主線接線後的補審（2026-12-26，`main-seams-i1-i6.md`）

從 How Claude Code Works 搬進來的兩塊（`#i6-1` 的對照表與前後各一句、`#i1-7` 檢查記憶的建議）先前沒審過，接線後另開審查者只審 `#i1`、`#i6` 的接縫：BLOCK 2、NIT 3。

| 定位 | 判 | 處理 |
|---|---|---|
| `#i1 ¶18`（¶15 的「本章最後一段」指到新段落） | fix | ¶15 改成「記多大（下一節）」 |
| `#i1 ¶18` R17（業界叫 memory poisoning） | fix | 補「（這叫 memory poisoning）」 |
| `#i1 ¶18` R3（Agent Memory〈安全〉沒說是另一堂） | strict | 全站提到別堂都寫堂名加〈概念名〉 |
| `#i6 ¶5`「不能只做成 skill：在 CLAUDE.md 放文件索引」兩種讀法 | strict | 原句，這一輪沒動；要改是內容決定（留 skill 再加索引，還是改用索引） |
| `#i6 ¶3`、`#i6 ¶4` 可以刪 | 留 | 題庫 k8.16 考的就是「分開看三件事」，k8.18 引 ¶4；¶4 是這張表的結論，接下一句 |
| NIT 三條（Rule 的出處寫〈Compaction〉、`n-tree` 標題的「這些檔案」、表列 6 的但書） | 留 | Rule 在 How Claude Code Works 現在確實只在〈Compaction〉那一節定義；另外兩條是原文 |

這兩處修改之後沒有再審。

## 收尾（2026-12-26）：plugin 的 agent 設定、claude.ai 的 connector、信任邊界圖沒畫的三樣

改的是 `#n-plugin ¶8`、`#n-mcp-detail ¶10`、第 5 章圖 2 的圖說。第一輪（`wrapup-r1.md`）：BLOCK 1、NIT 3。

| 定位 | 判 | 處理 |
|---|---|---|
| `#n-plugin ¶8` R3（system prompt 沒解釋）、R15（主對話）、R2（哪個檔的 key）、R7（例外用並列的口氣接） | fix | 改成「例外是…」；用〈前情〉的「主 agent」；「照它的 Markdown 檔寫的指示、tool 限制和 model 跑」；不寫是哪個檔，括號註明現行文件沒有寫 |
| 可以刪：「安裝不會替你改別的設定。」 | fix | 小標改成「安裝只寫兩樣進你的設定，例外是 plugin 的 agent 設定」 |
| `#n-mcp-detail code2 說明` NIT（「兩種」換了一條軸） | fix | 標題改成「登記 MCP server，本機與遠端各一例」 |
| `#n-plugin ¶9` NIT（管到哪裡） | fix | 改成「這個查閱的其餘內容，依…」 |
| 最難讀：「subagent 和 skill 一樣是進 context 的文字」 | fix | 改成「subagent 的定義檔…；subagent 發的 tool call…」 |
| `#i5 圖2` NIT（圖上沒有哪一塊標成信任邊界） | 留 | 原圖，這一輪沒動；小標與上一段已經定義信任邊界是「過和不過之間的分界」 |
| 可以刪：`¶10` 的三個 scope 列舉 | 留 | code 的註解不算正文；查閱註先用一句話講三個 scope，再給指令 |

第二輪（`wrapup-r2.md`，全新的審查者）：BLOCK 0、NIT 1。

| 定位 | 判 | 處理 |
|---|---|---|
| `#i5 圖2 說明` NIT R8（LSP server、mod 只寫在 sandbox 外面跑，過不過權限規則沒說） | fix | 改成「和 hook 一樣，權限規則和 sandbox 都不經過」 |
| 最難讀：`#n-plugin ¶8` 的「例外」會先讀成「多寫第三樣進 settings.json」 | fix | 小標改成「安裝只寫兩樣；plugin 自己還能帶一項 agent 設定」，正文寫明那一項放在 plugin 裡、不寫進你的 settings.json |

這兩處修改之後沒有再審。
