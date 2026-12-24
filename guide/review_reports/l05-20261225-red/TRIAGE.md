# l05 第一輪 triage（2026-12-25）

BLOCK 56：fix 52、fix＋needs-source 4、strict 0。NIT 9 都改了。

## 導讀（p2-tldr-r1.md 的 l05，BLOCK 4）

- BLOCK #tldr ¶2｜fix｜刪「好處和代價都從這裡來」；代價接「看不到對方讀過什麼」，好處另列兩個（省時間、各裝一半資料），補 context window 這個名字。
- BLOCK #tldr ¶3｜fix｜補「多數」的依據（多數工作一個 agent 做得完，拆開只多出交接的代價）、得分為什麼會變；前後端例子寫明介於兩類中間。
- BLOCK #tldr ¶5｜fix｜先寫明由一個 agent 派工、其他 agent 回報，三個時刻都補主詞；補為什麼只交摘要（全搬回來會塞滿 context window）。「風險都在交接」改「多半在交接」。
- BLOCK #tldr ¶6｜fix｜和 ¶5 分開：這兩個是手上的東西不能照用（舊了、夾了指令）；補 prompt injection 這個名字。

## 第 1–6 章（p2-l05a-r1.md，BLOCK 30）

- BLOCK #i1 ¶1｜fix｜harness、tool、context、system prompt、context window 各補半句。
- BLOCK #i1 ¶2｜fix｜「隔離能換到」改「拆成幾個 agent 能換到」；¶3「代價也從隔離來」改「代價來自交接」。
- BLOCK #i1 表1 列3 ‹例子›｜fix｜「主對話」改成「原本的 agent 只收到結論，查的過程不進它的 context」。
- BLOCK #i2 ¶1｜fix｜先講結論（能分開做的進步、靠上一步的退步）；說明中央協調是 4 種架構之一；5 種、6 個、3 家、260 種設定移到 `guide/sources/l05.md`。
- BLOCK #i2 ¶2｜fix｜寫明任務是研究、方向是高 90.2%、哪個 model 大哪個小；只留一個「4 倍」，15 倍移到來源檔。
- BLOCK #i2 圖1 內容｜fix＋needs-source｜「合成規劃」改「規劃怎麼用材料合成道具」；結論（圖裡的標題與 aria）縮到財務分析和 PlanCraft 這兩項。另外幾個 benchmark 的結果沒有記錄，待查。
- BLOCK #i2 ¶3｜fix＋needs-source｜「主要在任務、不在架構」改弱成「先看任務，再看架構」，證據是 PlanCraft 上 4 種架構都沒有進步。87% 移到來源檔（比較對象待查）；另外 3 種架構在財務分析的結果也待查。
- BLOCK #i2 圖2 內容｜fix｜第四問的「隔離後平行寫」改「各改各的副本，測試過了才 merge」，補理由並標第 3 章；圖和 aria 一起改。
- BLOCK #i2 ¶4｜fix｜「第一條設計原則」改「設計的第一步」；「換不到」改「幾乎換不到」並寫明剩下兩樣一個 agent 也做得到一部分；寫明 Agent Benchmarks 是另一堂。
- BLOCK #i3 ¶2｜fix｜刪「也解釋了上一章的數字」；寫明子任務不能各自進行有兩種原因：前後相依、寫。
- BLOCK #i3 圖2 說明｜fix｜改成「同一塊 code 都只有一個 agent 在寫」，Manager 是先切範圍；補紅色是負責寫的 agent。
- BLOCK #i3 ¶4｜fix｜「最值得學」補理由（四種裡只有它替寫出來的東西把關，效果看得到）；「不共用 context 效果最好」寫明是 Cognition 的觀察。
- BLOCK #i3 ¶5｜fix｜補驗證為什麼有用：對不上的欄位名一跑測試就露出來；測試抓不到的（風格）在派工時先講好。
- BLOCK #i4 ¶1｜fix｜把派工的 prompt、導讀的「任務說明」、「規格」接成同一個東西。
- BLOCK #i4 ¶4｜fix｜分界改成「欄位寫對就擋得住」和「光靠欄位擋不完」，並說為什麼。
- BLOCK #i4 ¶6｜fix｜規劃只算「決定怎麼拆」，做一次；替每一份寫規格的時間算進派工（¶8 一起改）。
- BLOCK #i4 code3 說明｜fix｜欄位改成 budget 和 done_when；¶13 四種上限各補半句，寫明總數主要靠深度壓住。
- BLOCK #i5 標題｜fix｜標題不動；¶2 補 claim-check pattern 這個名字和它的意思。
- BLOCK #i5 ¶1｜fix｜「節點」改 supervisor 並標第 4 章；先說這章談回報該帶什麼；例子寫明原報告看得出、摘要看不出。
- BLOCK #i5 ¶2｜fix＋needs-source｜拿掉「失敗率是單一 agent 的幾倍」和 17.2、4.4，只留「將近四倍」；補一步：只有結論查不出錯，所以要帶證據的位置。錯誤放大的原文定義待查，記在來源檔。
- BLOCK #i5 圖1 內容｜fix｜「證據指標」改「證據在哪裡（evidence）」，code 註解與題庫一起改。
- BLOCK #i5 ¶3｜fix｜artifact 歸給 LLM；寫明 harness 管一個 agent 自己的 loop，runtime 管 agent 和 agent 之間。
- BLOCK #i6 ¶2｜fix｜「傳遞層」改「送訊息的 runtime（第 5 章）」；補 at-most-once、at-least-once。
- BLOCK #i6 圖2 內容｜fix｜前一段先說紀錄要在 crash 重啟後還在（durable log），並說明 DELEGATE、REPORT 是誰送的。
- BLOCK #i6 ¶4｜fix｜¶2、¶3 都改叫 runtime，和這一段同一個詞。
- BLOCK #i6 ¶7｜fix｜寫明有了冪等重送是安全的，但問得到狀態就不必重送；查到做完、還在做、沒收過各怎麼辦。
- BLOCK #i6 ¶8｜fix｜「協調者」拿掉，只留 result store，說它存任務也收結果；補期限為什麼不用猜（只要比兩次心跳的間隔長）。
- BLOCK #i6 ¶10｜fix｜「邊界」那句改成「一個 worker 卡住，不會拖住整個系統」。
- BLOCK #i6 ¶12｜fix｜「都在 runtime」改成分別落在訊息的欄位、派工的安排和 runtime 的規則。
- BLOCK #i6 表1 列3 ‹對策›｜fix｜寫明版本號和來源現在的版本比，變了就重讀，標第 7 章。

- NIT #i1 圖1 說明｜fix｜改成「多一套 harness、model、tool 和 context window」。
- NIT #i2 圖1 說明｜fix｜寫明虛線以下的第三列是另一份資料。
- NIT #i4 code1 說明｜fix｜改成「同一個任務，寫夠了的規格長這樣」。
- NIT #i4 圖2 說明｜fix｜表 1 列 6 改「20 秒左右」，和圖的 20、25 秒對得上。
- NIT #i6 ¶1｜fix｜開頭加一句：這一章談等不到回覆怎麼辦。
- NIT #i6 表1 列4｜fix｜改在第 3 章 ¶2：說法相反是多一件要裁決的事，標第 6 章。

- 最難讀 1 #i5 ¶2｜fix｜見上面 BLOCK。
- 最難讀 2 #i6 ¶8｜fix｜見上面 BLOCK。
- 最難讀 3 #i2 ¶2｜fix｜見上面 BLOCK。

- 可以刪 #i1 ¶4「所以拆開不是免費的組織方式。」｜刪。
- 可以刪 #i1 ¶4「後面每一章都在處理同一個問題……」｜刪（這一段整段拿掉）。
- 可以刪 #i5 ¶4「自然語言只留給真正需要判斷的內容。」｜刪。
- 可以刪 #i6 ¶5「上面的購買例子，根源是……」｜刪。

## 第 7–9 章（p2-l05b-r1.md，BLOCK 22）

- BLOCK #i7 ¶2｜fix｜compare-and-swap 這個別名移到圖說，段落裡少一個名詞。
- BLOCK #i7 code1 說明｜fix｜前一段補：每個 commit 記著它接在哪個 commit 後面，那就是「我讀到的版本」。
- BLOCK #i7 圖3 說明｜fix｜前一段寫明 partition 下面叫分區。
- BLOCK #i7 ¶6｜fix｜平常的取捨（重讀或用副本）和分區時的選 C、選 A 分成兩句。
- BLOCK #i7 ¶7｜fix｜NTP、last-write-wins 各補半句；補「兩個 agent 在不同機器上時」；危險在哪直接寫出來。
- BLOCK #i7 ¶11｜fix｜重寫：從除錯要看出系統做了什麼講起，兩個 id 各說用途，拿掉 span、stream-json，寫明 Claude Code 帶的是 parent 那個 id。
- BLOCK #i7 ¶12｜fix｜「用 trace 的順序重播」改成照每個 agent 自己的先後存下來，重播時從紀錄裡拿。
- BLOCK #i8 ¶2｜fix｜補自我複製的那一步：被騙的 agent 把同一段 prompt 也寫進自己的輸出。
- BLOCK #i8 ¶3｜fix＋needs-source｜兩個「它」換成名詞；補標籤為什麼擋不住（標明是本文的推論）。加上別的防護為什麼就擋得住，沒有記錄，只寫結果，待查。
- BLOCK #i8 ¶7｜fix｜「自述當認證」改「自述當保證」；「認證」只留驗證身分（authentication）一個意思。
- BLOCK #i9 圖1 說明｜fix｜寫明顏色依工作由誰分派來分。
- BLOCK #i9 圖1 內容｜fix｜aria 補上圖裡原有的一句說明；DAG 在表 1 名稱下補半句。
- BLOCK #i9 表1 列6 ‹弱點›｜fix｜「適合」那格先說公告任務、各自出價；弱點寫明出價是 agent 自己報的，可能誇大能力。
- BLOCK #i9 表1 列6 ‹什麼時候想到它›｜fix｜改「難在決定每件任務該交給誰」。
- BLOCK #i9 表1 列7 ‹什麼時候想到它›｜fix｜補情況：agent 隨時進出，不能靠一個會掛掉的中心；依據是 `slides/l05-notes.md`。
- BLOCK #i9 表1 列8 ‹適合›｜fix｜改「開工前還不知道需要哪些 agent 的任務」。
- BLOCK #i9 註 n-arch 圖9 說明｜fix｜shared memory 改 blackboard，圖、aria、圖說一起改。
- BLOCK #i9 註 n-comm ¶2｜fix｜縮成一種搭配的例子；blackboard 兩處說的是同一個做法；三種 medium 的英文名移到 ¶1，拿掉 shared memory 的兩種用法。
- BLOCK #i9 註 n-comm 圖1 說明｜fix｜改成「同一份內容只放一種」，並說第 5 章的訊息只帶路徑，內容仍只有一份。
- BLOCK #i9 註 n-comm 圖1 內容｜fix｜寫明 queue 就是 orchestrator 的收件匣，圖和 aria 一起改。
- BLOCK #i9 註 n-comm 圖2 內容｜fix｜scratchpad 改 blackboard；topic 補「主題」，寫明只有訂閱的 agent 收到。
- BLOCK #i9 註 n-a2a 圖1 內容｜fix｜圖說和 aria 寫明 client 就是前一張圖的「我的 agent」。

- NIT #i7 ¶1｜fix｜寫出這章要回答的兩個問題；共享狀態說明是大家共用的資料。
- NIT #i7 ¶10｜fix｜拿掉和前一張圖的比較。
- NIT #i9 註 n-a2a 圖2 說明｜fix｜改「Client 追蹤 task 進度的三種方式」。

- 最難讀 1 #i9 註 n-comm ¶2｜fix｜見上面 BLOCK。
- 最難讀 2 #i7 ¶11｜fix｜見上面 BLOCK。
- 最難讀 3 #i7 ¶6｜fix｜見上面 BLOCK。

- 可以刪 #i7 ¶1「第 6 章談的是一則訊息送出去之後的事。」｜刪。
- 可以刪 #i7 圖4 說明「要排先後，就讓同一個地方發號碼。」｜刪。
- 可以刪 #i7 圖5 說明「示意：計數器的數字是舉例。」｜換成「左半有訊息往來，右半沒有」，圖說要留一句。
- 可以刪 #i8 ¶5「這是第 5 章……的延伸。」｜刪。
- 可以刪 #i9 表1 列7「產品中罕見」｜和「很少」併成一句「產品中很少見」。

導讀：
- 最難讀 1 #tldr ¶3、2 ¶5、3 ¶2｜fix｜見最上面的 BLOCK。
- 可以刪 #tldr ¶2「拆開的好處和代價都從這裡來。」、¶5「有三個地方會出事。」｜都刪。

## 題庫

- 刪兩條不出題的觀念：k1.13（原句已刪）、k11.16（17.2、4.4 倍已移出正文）。其他觀念、題幹、選項、解釋照新的正文改字，題數不變。
- 改了題幹的題：k1b、k1f、k2c、k2l、k7e、k11a、k11b、k12b、k12c、k12g、k12k、k12l、k12n、k12q、k17a、k19j。

## 第二輪

（2026-12-25，p2-l05-r2.md）BLOCK 19：fix 19、strict 0、needs-source 0。NIT 1 改了。兩輪都被標到的單位改用刪、拆、換例子重寫。

- BLOCK #tldr ¶3｜fix｜拿掉「高約八成」和前後端「介於中間」那半句，只留支撐「多數任務不該拆」的那一半數字；高分那一半留在第 2 章的圖。值得拆的條件接回 ¶2 的兩個好處（做太久、裝不下）。
- BLOCK #i1 ¶1｜fix｜先描述一圈一圈重複的 loop，再給 harness、tool、context 三個名字；system prompt 和 context window 從這一段拿掉。
- BLOCK #i2 ¶3｜fix｜重寫成一得一失（本文的推論）：得的是各自的 context 比較乾淨，失的是交接掉細節；兩種任務各偏哪一邊。架構那段縮成一句。
- BLOCK #i3 ¶5｜fix｜時間點統一成「把兩份合在一起跑測試」；worktree 改說「不會互相蓋掉檔案」，不用「衝突」；圖 2 流程圖那一格同步。
- BLOCK #i5 標題｜fix｜改成「回報：訊息只帶主張和出處，分析放檔案」；正文的「證據在哪裡」統一叫「證據的出處」，「原文」改「完整分析」。
- BLOCK #i5 ¶2｜fix｜拆成兩段。第一段只講錯誤放大：先一句定義（事實錯誤的比例，是單一 agent 的幾倍），放回 17.2 與 4.4，寫明不代表得分比較高、對得分的影響不顯著。第二段才講回報帶哪三樣。「不該拿掉」那句刪掉。¶1 的例子改成 worker 的回報，和第二段接得上。
- BLOCK #i5 ¶3｜fix｜message.json 搬到這段前面，先看到欄位再讀說明；欄位名改用「前三個、後三個」，large language model 的說明拿掉。
- BLOCK #i5 ¶4｜fix｜「收件人」和「路由」拿掉（message.json 沒有這個欄位），只寫對得到的兩樣：重送哪一件看 task_id，能不能收工看 status。
- BLOCK #i6 ¶7｜fix｜「問得到就不必重送」換成一個理由：重送只有對方做了冪等才安全，A 從外面看不出來。A2A 的來歷搬到〈查閱〉的兩個協定。
- BLOCK #i6 ¶8｜fix｜heartbeat 由 worker 的 harness 定時送，不等 model 或 tool，所以測試跑十分鐘也不會停；¶9 的「卡住」補例子（整台機器暫停）。
- BLOCK #i7 ¶6｜fix｜不再借第 3 章的讀寫分界，改用後果分：照舊資料去寫會蓋掉別人的改動，照舊資料去讀頂多白查一趟。
- BLOCK #i7 ¶11｜fix｜拿掉 trace id，只留接成樹需要的兩個：自己的 id、開啟它的那次工作的 id。
- BLOCK #i7 ¶12｜fix｜要記的和重播拿的統一成 model 的輸出、tool 的結果，envelope 拿掉。
- BLOCK #i8 ¶3｜fix｜「少約 5%」移到來源檔，只寫單獨用幾乎沒有效果；和攻擊對不上的「不得改動使用者的指令」例子刪掉。
- BLOCK #i8 ¶5｜fix｜runtime 改 harness（執行 tool 的是它）；¶6 和題庫同步。第 7 章分區那張圖的 runtime 也拿掉，改「沒有規定要重讀」。
- BLOCK #i9 圖1 說明｜fix｜中心化、去中心化、混合三個名字拿掉，只寫顏色代表工作由誰分派。
- BLOCK #i9 表1 列3 ‹適合›｜fix｜寫明條件：每一站只要上一站的成品、不必知道過程；要知道過程的留在一個 agent。
- BLOCK #i9 註 n-arch 圖9 內容｜fix｜「Dynamic task DAG」改「Task DAG」；左側註記從圖和 aria 刪掉，圖說寫明三個名字各對到圖的哪一塊。
- BLOCK #i9 註 n-comm 圖2 內容｜fix｜channel 的問題加一個「內容直接送到，還是要用時才去拿」，artifact passing 答的就是這一題；aria 補上圖裡原有的「訊息只帶路徑，要用才讀」。

- NIT #i1 ¶2｜fix｜開頭接「那為什麼還要拆」，寫明導讀的兩個好處是四樣裡的哪兩樣。

- 最難讀 #i3 ¶5、#i5 ¶3、#i8 ¶3、#tldr ¶3｜fix｜見上面 BLOCK。
- 最難讀 #tldr ¶5｜fix｜三個時機的主詞統一成「主 agent」。
- 最難讀 #tldr ¶2｜fix｜「好處有兩個」改「拆開也有兩個好處」，主詞補上。

- 可以刪 #tldr ¶6「常見架構的名字收在〈查閱〉……」｜刪。
- 可以刪 #i7 圖4 說明「兩台機器的時間戳不能拿來排先後。」｜刪。
- 可以刪 #i2 ¶4「所以設計的第一步……」｜刪；k2l 改問「一開始該假設需要還是不需要」，依據是章名和流程圖第一問。
- 可以刪 #i6 ¶11「第四點讓系統在等的時候不必停下來。」｜刪。
- 可以刪 #i9 註 n-arch 圖9「左側註記……」｜刪，圖上的字也刪。

題庫：第 5 章多一段，`#i5 ¶3–¶5` 的 at 往後移一號。刪 k19.19（5% 已移出正文）。重寫 k2l、k11a、k11b、k11c、k17a、k18b、k19e 的題幹、選項或解釋，題數不變。
要跟著做：第 5 章標題改了，`docs/dag.html` 裡有這個標題，要跑 `python3 -I tools/dag.py` 重建（這次沒有動它）。
