# 可讀性審查（第二輪）：l03b.html（接縫）　2026-12-26　審了 3 章 24 個單位
BLOCK 4　NIT 1
（不計入上面的數字）第一輪 [#i1 ¶2] 的 R3「token 沒解釋」：這一輪 ¶2 把這個詞拿掉了，所以 ¶2 過了。但審查包到現在還是沒有一句話說 token 是什麼，〈前情〉也沒有這一列；它第一次出現移到 #i2 的標題和 #i2 ¶1（都沒有 ★，不在這一輪的範圍）。

BLOCK [#i1 ¶3]
  我讀到的：Superpowers 不換 model、不加 tool，只用 skill 和 hook 改 agent 做事的順序；流程寫在 skill 裡，由 skill 的本文寫步驟和關卡、指名下一個 skill。
  靠：後面的單位（¶4「Skill 的本文寫必做的步驟和順序、要停下來等你核准的關卡、做完要叫的下一個 skill」）
  R2 小標「本文寫步驟、關卡，點名下一個」的「本文」指不定：是 skill 的本文（〈前情〉列 7 的用法），還是這篇文章？兩格之後 code1 的說明就寫「← 是本文加的註解」，那裡的本文是這篇文章；同一個 code 區塊裡又有「← 本文：載入後照做的程序」。我是讀到 ¶4 才確定小標指的是 skill 的本文。「點名下一個」也少了對象（上一版是「skill 點名下一個」）。
  （第一輪的 R16「每階段一份」過了。）

BLOCK [#i2 註 n-caveman ¶3]
  我讀到的：要連 proxy 一起裝，就跑一次 Caveman 的 CLI（npx @caveman-ai/cli@latest），它找出你裝的 agent、列出要改的設定，按 Enter 寫進去，之後照常打 claude 就經過 proxy；另外還有一個 caveman claude 可以啟動。寫進去的是下面那段 env，和單獨跑 caveman enable claude 寫的一樣。
  靠：我自己的知識（caveman claude 用在哪一步是猜的）
  R2 第一輪標過，這一句沒變：「也可以用 caveman claude 直接透過它啟動」有兩種讀法。一種是寫完設定之後，除了打 claude 也可以打 caveman claude；另一種是不寫設定，每次直接用 caveman claude 啟動。前半句才說寫完設定後「平常打 claude 就會經過 proxy」，照第一種讀法這個指令沒有用處，所以我猜是第二種，但文章沒說。「它」是 CLI 還是 proxy 也指不出來。
  （拆成兩段之後，第一輪的 R18 過了。）

BLOCK [#i2 註 n-caveman ¶5]
  我讀到的：Caveman 的指令、hook、MCP tool 清單在 README；它自己的 hook 負責注入規則、切換模式、記 token 統計；MCP tool 裡壓一段文字的是 caveman_compress，取回原文的是 caveman_retrieve。
  靠：這個單位加前文
  R3 「切換模式」的「模式」第一次出現，沒說 Caveman 有哪些模式；要到本文延伸的「ultracave 模式」才看得到一個。
  R15 這裡的 caveman_compress（壓一段文字的 MCP tool，圖 2 說明也用了這個名字）和兩格之後表 1 列 3 的 /caveman-compress（把 CLAUDE.md 這類記憶檔送給 model 改寫）名字只差底線和斜線；一個說是 agent 呼叫的 MCP tool，一個是你打的指令。是不是同一個東西，沒有一句話說，我讀到表 1 列 3 時得自己判斷。

BLOCK [#i3 ¶2]
  我讀到的：換 harness 的成本看用到哪些機制：skill 改 model 的行為、hook 保證某件事發生、MCP 給 model 新能力、proxy 改整個 request；其中 skill 是純文字不必重接，hook 的設定和 proxy 的接法每個 harness 不同、換了就要重接，這種綁住業界叫 lock-in。
  靠：只靠主張、例子對不上
  R16 主張是「用到的機制越多，要重接的越多」。第二句列了四種機制，第三句只交代三種（skill 不必、hook 要、proxy 要），MCP 換 harness 要不要重接沒說。圖 1 的 Caveman 有 MCP 這一層，我對不上它算不算「要重接的」。
  （第一輪的 R7 過了：小標和正文之間現在有第三句接起來。）

NIT [#i1 註 n-l03 標題]
  我讀到的：這個收合註列出這一堂會用到、別堂已經講過的詞。
  靠：這個單位加前文
  R7 第一輪標過，還在：導讀 ¶6（這一輪沒印，照第一輪的文字）說這堂假設讀過三堂，這裡列四堂，多了 Context Management。
  （第一輪的 R16 過了：標題列的詞後面都用得到。）

最難讀的三處（即使都過也要列，依難度排）：
1. [#i2 註 n-caveman ¶5] 一句裡兩個 MCP tool 的名字，其中一個和後面的 /caveman-compress 幾乎同名。
2. [#i2 註 n-caveman ¶3] caveman claude 是代替哪一步，要自己猜。
3. [#i3 ¶1] 過了，但是這一輪最密的一段：兩道關卡各管什麼、哪兩樣東西兩道都不經過，要一句一句對。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i1 註 n-l03 ¶1]「下面幾個詞是 How Claude Code Works、Extending Claude Code、Multi-agent Workflows、Context Management 講過的，這一堂直接用：」：標題已經寫了「這一堂用到的」這四堂的詞，拿掉後我知道的一樣多。
- [#i2 註 n-caveman ¶1]「安裝有兩條路：」：¶2、¶3 的開頭「只要 skill 和 hook，走 plugin」「要連 proxy 一起，用它的 CLI」自己就看得出是兩條路，查閱的標題也已經說這裡講怎麼安裝。
- [#i2 註 n-caveman ¶6]「三處壓縮各由誰做：」：查閱的標題裡已經有一字不差的這一句，表的欄名「誰壓」也說了同一件事。
