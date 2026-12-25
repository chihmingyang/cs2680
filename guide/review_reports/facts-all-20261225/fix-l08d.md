# l08d 修正紀錄（2026-12-25）

10 條全改。每條都重開原始來源看過。

| 定位 | 改／不改 | 改成什麼（或為什麼不改） | 覆核看了哪個網址 |
|---|---|---|---|
| #i3 code1、¶7、¶10（計數） | 改 | code1「model 標過 9 次有幫助、0 次有害」；¶7 改成 Reflector 標 helpful 或 harmful、計數照標記加一，Curator 只寫新增哪幾條；¶10 補「是 Reflector 自己的判斷，不是成功率」。¶3「依據是任務的成敗」講的是和 memory notes 的差別，沒動 | https://arxiv.org/html/2510.04618 、https://github.com/ace-agent/ace （reflector.py、curator.py、playbook_utils.py） |
| #i4 ¶9、#i1 表1 列5（archive 的花費） | 改 | 代價改成每一版都要存、還要決定從哪一版改；花費不一定比較高，同樣留 archive、proposer 固定的那一組也約 10,000 美元。22,000 美元只留在 #i5 表1 | https://arxiv.org/html/2505.22954 附錄 E.1、Algorithm 2 |
| #i7 ¶3、¶6、頁尾（論文改名） | 改 | 換名 HarnessBank，括號留第一版的題名；數字照 v2：七個有六個過門檻、9 到 15.4 個百分點、65% 到 148%；連結照主線決定不變 | https://arxiv.org/abs/2607.13683 、https://arxiv.org/html/2607.13683v2 、https://huggingface.co/papers/2607.13683 |
| #i3 ¶13、表1 列2、¶14（FiNER） | 改 | 兩列都用 offline，列2 換成 70.7／71.1／78.3；¶13 寫明先用訓練題寫好再考；¶14 寫幾乎沒有進步，換成邊考邊更新才低 3 個百分點；小標改「可能越寫越壞」（側欄一起改） | https://arxiv.org/html/2510.04618 Table 1、2 |
| #i4 圖2 說明、#i1 表1 列4（single path） | 改 | 圖說補「上格一律從最新版改；改成每次從最高分的那版改，是 39.7%」；表的代價補 hill climbing 會丟掉先退步、後來才變好的方向 | https://arxiv.org/html/2505.22954 §4.3、附錄 A.3 |
| #i5 ¶7（接近人寫的） | 改 | 限定在這份實驗的總分；補 AHE、Meta-Harness 都說超過了，但那是在演化用的同一批題上量的 | https://arxiv.org/html/2608.09096 、https://arxiv.org/html/2604.25850 、https://arxiv.org/html/2603.28052 |
| #i5 ¶3、圖1、#i7 ¶4（DarwinX） | 改 | 94 題當 search set，每次抽一部分來挑版本；圖上的字與 aria 一起改；#i7 改成「挑版本用的題升到滿分時」 | https://arxiv.org/html/2608.07545 §3.1、§5 |
| #i6 ¶18（自動寫入） | 改 | 只講 `/doctor prompt-audit` 停在這一步；補 auto memory 預設開著、寫之前沒有人審，用 `/memory` 看或關 | https://code.claude.com/docs/en/memory.md |
| #i6 ¶15（deny） | 改 | 查到的預設保護：`.claude` 是 protected path，default、acceptEdits 會問，auto 交給 classifier，bypassPermissions 放行；deny 在每一種 mode 都擋。晚上沒人看著跑時預設不夠，所以多列 `Edit(/.claude/settings*.json)` | https://code.claude.com/docs/en/permission-modes.md 、permissions.md、settings.md |
| #i2 ¶13、#i1 表1 列1（自我檢討） | 改 | 照主線決定，只講沒有外面來的 signal 時 2023 年的 model 沒有更準；表的「常常看不出」改成條件句「看不出自己的錯，就沒有東西可改」 | https://arxiv.org/html/2303.17651 Table 1 、https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices.md |

順手改：#i1 表1 列4「eval 跑的次數少」沒有依據（兩種 search 每一版都要評），改成「不必管舊的版本」。
來源檔四筆舊紀錄加了更正註：AHE 的 v5、v1 日期，2607.13683 的日期與改名，v1 的數字，DarwinX 的 94 題。
沒有做的：deny 的寫法照官方文件，沒有實際跑 Claude Code 測。

## 改到的單位

#i1 表1 列1 ‹代價›
#i1 表1 列4 ‹換到什麼›
#i1 表1 列4 ‹代價›
#i1 表1 列5 ‹代價›
#i2 ¶13
#i3 code1 內容
#i3 ¶7
#i3 ¶10
#i3 ¶13
#i3 表1 列2
#i3 ¶14
#i4 圖2 說明
#i4 ¶9
#i5 ¶3
#i5 圖1 內容
#i5 ¶7
#i6 ¶15
#i6 ¶18
#i7 ¶3
#i7 ¶4
#i7 ¶6

## 改了題意的題

沒有（這一頁沒有題庫）

## 別頁也要改

沒有

## 要主線決定

HarnessBank 的連結照決定留在 huggingface.co/papers/2607.13683，但那一頁還是 v1 的題名與數字（9 到 15.5、86% 到 147%），讀者點過去對不上頁面的 v2 數字。建議兩處（#i7 ¶6、頁尾）換成 https://arxiv.org/abs/2607.13683 。

## 第一輪審查後

4 個 BLOCK 都修，另加 #i4 圖2 說明。HarnessBank 的連結主線已換成 arXiv（兩處），上面「要主線決定」那一條結案。

| 定位 | 改成什麼 |
|---|---|
| #i3 ¶7 | delta 寫明是兩樣：新增哪幾條、哪幾條的計數加一，和圖3 一致；「這樣換到三件事」改成「LLM 只寫 delta、合併交給程式，換到三件事」 |
| #i4 ¶9 | 寫清楚是哪一次：圖上 50.0% 的那一次約 22,000 美元（和 #i5 表1 一致），另一組同樣留 archive、proposer 固定的約 10,000 美元，和只留最新版的一樣 |
| #i4 圖2 說明 | 39.7% 補「也就是 hill climbing」 |
| #i5 ¶7 | 「超過了人寫的」限定「在 coding 任務上」 |
| #i7 ¶6 | 門檻只剩「一個修改」一種；七個 benchmark 都寫（多 5.1 到 15.4 個百分點）；65%–148% 換成「search set 上的進步最多是 held-out 的 2.7 倍，DarwinX 是將近 7 倍」；刪掉第一版的題名。SWE-bench 的 5.1 沒過檢定（26 題），只寫進來源紀錄 |
