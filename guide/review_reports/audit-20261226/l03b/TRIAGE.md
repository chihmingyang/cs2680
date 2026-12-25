# l03b〈Plugin Case Studies〉可讀性審查的判讀　2026-12-26（p3a-plugin）

審的是三包：整堂的接縫（`l03b-seams-r1.md`、`-r2.md`）、導讀加 `p.lede`（`l03b-tldr-r1.md`、`-r2.md`）、新的第 3 章全文（`l03b-i3-r1.md`、`-r2.md`）。
第二輪的接縫找回第一輪同一位審查者（SendMessage），審查包只印第一輪之後改過的單位；另外兩包各開一位新的審查者，只審第一輪標過的定位。

| | 第一輪 | 第二輪 |
|---|---|---|
| 接縫 | BLOCK 11　NIT 5 | BLOCK 4　NIT 1 |
| 導讀＋lede | BLOCK 3　NIT 2 | BLOCK 0　NIT 0 |
| 第 3 章 | BLOCK 6　NIT 2 | BLOCK 3　NIT 2（其中 `#i3 ¶2` 和接縫那一包是同一處） |

判讀：fix＝改了；strict＝這一批沒動的原文，或審查者照規則標、但讀者其實有地方查；needs-source＝要補一個站上沒有的事實，這一批不能加。

## 第一輪

### 導讀＋lede

| 定位 | 條目 | 判 | 理由 |
|---|---|---|---|
| `#tldr ¶2` | R3、R7「語言模型」 | strict | 導讀這一批只把「短 65%」改成「短一大半」，這一句是原文；「語言模型」是主線第 1 堂 LLM Foundations 的詞 |
| `#tldr ¶3` | R17 prompt | strict | 原文；導讀刻意不用術語，名字在第 1 章〈前情〉 |
| `#lede ¶1` | R3、R15、R2、R9、R18、R7 | fix | 整句重寫成導讀的詞：三章各對回導讀的哪一個 plugin，skill 加一句括號，拿掉 token 和「帳單的哪一段」。第二輪 0 BLOCK |

### 接縫

| 定位 | 條目 | 判 | 理由 |
|---|---|---|---|
| `#i1 標題` | R3、R13 hook、注入 | strict | 章名照 audit 提的；章名是節點，定義在〈前情〉列 8 和 ¶5 |
| `#i1 註 n-l03 標題` | R16 用不到的詞 | fix | Worktree、「計畫不在對話裡、lock file」、m ÷ r 三列和標題裡的詞刪掉（用到它們的 `#i1-5`、`#d1` 已刪） |
| 同上 | R7 三堂、四堂 | strict | 原文；NIT 等級 |
| `#i1 註 n-l03 表1 列9` | R3、R2 MCP | fix | 那一格改寫：先說 MCP 是協定，再說 server |
| `#i1 ¶2` | R15、R3、R2 | fix | 三個 plugin 各對回導讀；拿掉「專門省 token」「先把……對齊」 |
| `#i1 ¶3` | R16「每階段一份」 | fix | 小標改掉（第二輪又改一次，見下） |
| `#i1 圖7 說明` | R3 ask-matt | fix | 圖說補一句它是一個 skill |
| `#i1 圖7 內容` | R3、R15 | fix | 圖前那一句補 `/grill-with-docs` 是什麼（原本 `#d1` 那一列的字），圖說補 implementer |
| `#i2 圖2 說明` | R3「壓縮 tool」 | fix | 圖說寫出 `caveman_compress`；hook 管什麼放進章末查閱（圖說原本就滿兩行） |
| `#i2 註 n-caveman ¶1` | R18 五個指令 | fix | 拆成兩條路各一項 |
| 同上 | R2「caveman claude」 | strict → 第二輪改 fix | 原文；第一輪先留著 |
| `#i3 標題` | R10 信任邊界 | fix | 標題不動，¶1 加定義 |
| `#i3 ¶1` | R1、R14 | fix | 寫出權限規則、sandbox 各管什麼；標出詞在〈前情〉 |

### 第 3 章

| 定位 | 條目 | 判 | 理由 |
|---|---|---|---|
| `#i3 標題` | R10 | fix | 同上 |
| `#i3 ¶1` | R1、R9、R15、R17 | fix | 同上；「綁在一個 harness 上多緊」改回章名的「換 harness 的成本」；lock-in 寫在 ¶2 |
| `#i3 ¶2` | R9、R13 | fix | 「為什麼要重接」那一句從圖說搬進正文 |
| `#i3 圖1 說明` | R16「能保證的事」 | fix | 改成「做得到的事」（MCP、proxy 不是拿來保證的），圖裡的字和題庫 k15.2、k15b 一起改 |
| 同上 | R9 MCP 要不要重接 | needs-source | 見第二輪 |
| `#i3 圖1 內容` | R16 | fix | 同上 |
| `#i3 ¶3` | R2 誰接 hook | fix | 「代價是它要替每個 harness 各接一次 hook」 |
| 同上 | R9「skill 是跨 harness 的純文字」 | strict | 原文的主張；為什麼別的 harness 讀得懂 SKILL.md 要另外查 |

第一輪最難讀的三處：

- 導讀：`#lede ¶1`（改了）、`#tldr ¶2`（strict）、`#tldr ¶5`（原文，沒標 BLOCK）。
- 接縫：`#i2 註 n-caveman ¶1`（拆了）、`#i1 圖7 內容`（補了兩個名字）、`#i1 ¶2`（改了）。
- 第 3 章：`#i3 圖1 說明`（改了）、`#i3 ¶3`（改了）、`#i3 ¶1`（改了）。

## 第二輪

| 定位 | 條目 | 判 | 理由 |
|---|---|---|---|
| `#i1 ¶3` | R2 小標的「本文」 | fix | 小標改成〈流程寫進 skill：步驟、關卡、下一個 skill〉 |
| `#i2 註 n-caveman ¶3` | R2「也可以用 caveman claude 直接透過它啟動」 | fix | 兩輪都標。兩種讀法站上沒有別處可以對，這個指令在 README，刪掉這半句 |
| `#i2 註 n-caveman ¶5` | R3「模式」、R15 `caveman_compress` 和 `/caveman-compress` | fix | 拿掉「切換模式」；加一句說兩個是兩樣東西（都是原本零件清單的字） |
| `#i3 ¶2`（兩包都標） | R16 MCP 換 harness 要不要重接 | **needs-source** | 原文只寫 hook 和 proxy 要重接，站上沒有一句講 MCP。可以補的句子：「MCP 是開放協定，server 照用，只要在新的 harness 再登記一次」，要先查證 |
| `#i3 ¶3` | R9 例子講作者，結論講你 | fix | 補「你換到這種 harness，Superpowers 就只能退回靠 description」 |
| 同上 | R16「綁在一個」和「支援很多」 | strict | 原文；同一句的「代價是它要替每個 harness 各接一次 hook」就是兩邊怎麼對上 |

第二輪的 NIT：`#i1 註 n-l03 標題` 三堂、四堂（原文，沒動）；`#i3 ¶1` R14（補上 harness、tool call）；`#i3 ¶2` R7（沒動）。
接縫審查者另外記了一條不計數的：token 到第 2 章還是沒有一句解釋。這是 LLM Foundations 的詞，〈前情〉原本就沒列，沒動。

第二輪最難讀的三處：

- 導讀：`#lede ¶1`「看流程有沒有照著走由誰保證」要讀兩次 → 改成「看兩套各靠誰保證流程照著走」。
- 接縫：`#i2 註 n-caveman ¶5`（改了）、`#i2 註 n-caveman ¶3`（刪了那半句）、`#i3 ¶1`。
- 第 3 章：`#i3 ¶3`、`#i3 ¶2`、`#i3 ¶1`。

兩輪都在最難讀的三處，當 BLOCK 處理：

- `#i3 ¶1`：一句裡有兩道關卡各管什麼、兩樣東西都不經過、兩種「權限」。拆成三句，「用你的使用者權限」改成「用你這個使用者的身分」。
- `#i3 ¶3`：上表的 R9 已補。

## 還留著的

- **`#i3 ¶2` MCP 換 harness 要不要重接**（needs-source，兩輪、三位審查者都標）。
- 第二輪之後改的五處沒有再審（規定最多兩輪）：`#i1 ¶3` 小標、`#i2 註 n-caveman ¶3` 和 ¶5、`#i3 ¶1`、`#i3 ¶3`、`#lede ¶1`。
- strict 的原文：`#tldr ¶2`、`#tldr ¶3`、`#i1 標題`、「skill 是跨 harness 的純文字」、token 沒有解釋。
