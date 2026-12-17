# L7 第 1 章可讀性審查　2026-12-18

起因：這一章的 `#i1-2` 為了題庫的保鮮期判準補了三段（Scale 的 harness 比較：機制與範圍）。第一輪審整章，James 說其餘的 BLOCK 也清（「ok」）。兩輪，沒有開第三輪。

## 第一輪：13 BLOCK、3 NIT，全部 fix

| 單位 | 判 | 怎麼修 |
|---|---|---|
| ¶1 tool／tool call 沒解釋、新名詞太多 | fix | harness 那一句拆成兩句，拿掉 prompt、tool 的結果；tool call 加例子 |
| 圖1 說明 grader、session | fix | grader（判分的程式）；memory 那句不用 session |
| 圖1 內容 pass^k、任務對題 | fix | 圖說補 Task set、Metrics 各是什麼；SVG「全部任務」改「全部題目」 |
| 重置：沒寫分數會怎樣 | fix | 補半句 |
| 式子那一段：P、LLM、scaffold、retriever、stack | fix | 式子改用本章的名字，第二輪再併成一條 |
| 圖3 說明、內容 | fix | 寫明前五名是五個不同的 model；agent 寫成 Claude Code 加 Opus 4.6；指到圖下面的四條 |
| ARC-AGI-3 五個新名詞 | fix | 拆成短句，拿掉 compaction 這個詞；effort 留著（第 2 章的表要用） |
| Lewis 實驗十四個數字 | fix | 兩組對照搬進表；刪 500、29 題、17.2 分、16 bit |
| VM：四個數字、雜訊 | fix | 重寫成「第一層：資源設定／第二層：運氣」；信賴區間、二項公式留著（第 4 章指回這裡） |
| Scale 三段（這次新寫的） | fix | 成績統一成分數；花費寫明是解一題用掉的 token；Inkling 的寫法改成原文的範圍 |
| NIT ¶2 | fix | trajectory 的別名搬進圖說；「骨架只有幾行」刪 |
| NIT 〈所以比較時要固定其他項〉連兩段「所以」 | 不修 | 那是小標，可能是 James 手改的；前一段已經不用「所以」開頭 |

## 第二輪：10 BLOCK、2 NIT

審查者自己說其中 4 個（¶1、式子、Lewis、Scale 第一段）只有 R18，是照「一段四個以上新名詞」的字面標的。

| 單位 | 判 | 理由 |
|---|---|---|
| ¶1 R18（剛好四個，都有解釋） | strict | 四個都是這一章一路要用的詞，再拆會把「誰來量、受測的是誰、常見的錯」切散 |
| 圖1 說明「一次任務」 | fix | 改成「這次寫下，下次工作時再讀回」 |
| 圖1 內容：prompt 沒解釋；harness 和 prompt、tools、memory 並列 | **留給 James** | 要改的是圖本身（青色方塊裡的五項）。正文說 agent 是 model 加 harness，圖把 harness 和 prompt、tools、memory 並列，兩種說法並存 |
| 式子那一段 | fix | 併成一條十項的式子，用分號分兩邊；P、LLM 刪掉，只留 scaffold 這個別名（CORE-Bench 那一條和圖 3 要用） |
| ARC-AGI-3：「內容不公開」、步對輪 | fix | 刪「內容不公開」；輪統一成步。R18 的部分 strict：兩個 harness 的名字是題庫解說要用的 |
| Lewis 實驗：定義插在敘述中間 | fix | 先講對照組和改良的 harness 各是什麼，定義收進一個括號 |
| VM：「這種」「它」「另一層」 | fix | 兩層各自點名，雜訊的定義搬到最後 |
| Scale 第一段：主詞和動詞隔三層括號 | fix | 拆成四句 |
| Scale 第二段：例子對不上主張 | fix | 回原文查：mini-swe-agent 只給一個 bash tool，Pi 和 OpenCode 另給讀檔、搜尋、編輯的 tool。這是「換 harness 換了什麼」的對照，30 秒的例子改放在它後面 |
| Scale 第三段：Inkling 比誰低、是誰的例外 | fix | 不叫例外；寫明原文沒說和誰比（needs-source 的部分：原文就沒寫） |
| NIT ¶2：L2 對 L4 | fix | 刪「L4 講過」，¶1 已經指到 L2〈Agent loop〉 |
| NIT 圖3：每組差幾分要自己減 | 不修 | 圖上有前後兩個數字，圖說再列四個差會多四個數字 |

第二輪的 fix 修完沒有再審，所以 `review_log.tsv` 沒有記 i1。
