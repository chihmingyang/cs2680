# 可讀性審查：l08c.html（第二輪，只審指定定位）　2026-12-25　審了 4 章 29 個單位
BLOCK 2　NIT 0

BLOCK [#i1 ¶3]
  我讀到的：code 裡的四段文字分別是你（system）、排程（user）、model 自己（tool call）、陌生人（tool_result）寫的，送進 model 時接成同一條序列，role 只是序列裡的標記，沒有機制強制 model 看輕 tool_result，所以寫得像指示的資料可能被當成指令；攻擊者不對 model 打字、只把字放在 agent 會讀到的地方，叫 indirect prompt injection。
  靠：我自己的知識（「token 序列」的 token）
  R3 「token 序列」的 token 是第一次以這個意思出現，沒有解釋。審查包前面的 token 只有導讀的「GitHub token」「這個 token 也讀得到你們的 private repo」，指的是憑證；到這裡同一個字換成 model 讀的文字單位，文章沒有說。我是靠自己知道 LLM 的 token 才讀過去的。

BLOCK [#i2 ¶7]
  我讀到的：RAG 拿 query 和 store 裡的紀錄比相似度、取最像的幾筆；AgentPoison 的攻擊者放進不到 0.1% 的紀錄，每筆是「帶 trigger 的 query＋攻擊者要的動作」，trigger 是針對你用的 embedding model 調出來的，所以帶這段字的 query 會取回下毒的紀錄，不帶的取回正常的紀錄。
  靠：這個單位加前文
  R18 一段裡第一次出現的名詞有五個：query、相似度、AgentPoison、trigger、embedding model，每個都帶一句括號或子句的解釋，再加上一筆紀錄的結構（query 配動作）和「攻擊者得先知道是哪一個 embedding model」這個條件。我要回頭讀第二次，才排得出「誰調 trigger、調給誰、紀錄裡放什麼、取回時發生什麼」的順序。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i2 ¶7] 五個新名詞加一個攻擊流程擠在一段，讀第二次才排得出順序（見上面的 BLOCK）。
2. [#i4 ¶5] 「兩個名字裡的 LLM 就是這一堂說的 model」出現時，兩個名字（quarantined LLM、privileged LLM）還沒寫出來，要讀到冒號後面才知道「兩個名字」是哪兩個；小標裡的 Dual LLM 也有 LLM，第一眼會以為在講它。
3. [#i4 ¶16] 「操作畫面的 agent 也一樣」的「一樣」要自己對回去：前面 coding agent 是「拿不到保證」，這裡卻是 control flow 保住了、表現剩 57%，所以一樣的是「有明顯的代價」而不是「拿不到保證」，這一步是我自己判斷的。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i4 ¶8]「Interpreter 是一般的程式，不是 model。」：前一段 ¶7 已經寫「兩個 LLM 之間那段傳遞的程式，在這裡叫 interpreter」，圖 3 也寫了「一般的程式，不是 model」，拿掉之後我還是知道它是程式。
