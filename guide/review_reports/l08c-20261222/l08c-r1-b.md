# 可讀性審查：l08c.html　2026-12-21　審了 4 章 166 個單位
BLOCK 23　NIT 3

BLOCK [#i5 ¶1]
  我讀到的：前四章假設 model 只是會被騙；讀過不可信內容的 subagent 和沒人看著的長時間流程這兩種情況不能這樣假設，AI Control 直接假設 model 想做壞事，做法對這兩種情況也適用。
  靠：我自己的知識
  R9 「有兩種情況這個假設用不上」的第二種只寫「長時間自己跑的流程，沒有人逐步在看」。沒有人看是監督的事，文章沒說為什麼沒有人看，model 就不算站在你這邊；第一種有寫原因（可能照別人的意思做事），第二種沒有。

BLOCK [#i5 ¶2]
  我讀到的：論文的設定裡你手上有三樣東西（下面列）。
  靠：這個單位加前文
  R3 小標的「Control evaluation」只出現這一次，底下沒有一句話說它指什麼。我要自己猜它是指「紅隊藍隊對打的實驗設定」還是「safety 與 usefulness 兩個指標」。

BLOCK [#i5 ¶6]
  我讀到的：用 U、T、H 解 5,000 題程式題；紅隊控制 U 想交出一個過得了測試的 backdoor，藍隊設計流程（protocol）；safety 是整批都沒交出 backdoor 的機率，usefulness 是解題能力，刻度是全用 T 為 0%、全用 U 為 100%。
  靠：這個單位加前文
  R18 一段裡第一次出現的名詞有五個：backdoor、藍隊、protocol、safety、usefulness，每個都帶一句定義，再加 5,000、0%、100% 三個數字。我要回頭一個一個對。
  R3 「L5 writer 加 reviewer 的對抗版」：writer 加 reviewer 這個做法審查包前面沒出現過（〈前情〉的表也沒有），也沒說這裡誰是 writer、誰是 reviewer（T？T 加 H？）。

BLOCK [#i5 圖2 內容]
  我讀到的：六種 protocol 各有 safety 與 usefulness 兩個數字，例如全部交給 T 是 100%／2%，upfront auditing 是 15%／100%，trusted editing 20% 是 92%／94%。
  靠：只靠主張、例子對不上
  R16 ¶6 和圖說都說 usefulness「全用 T 是 0%」，圖裡「不用 U，全部交給 T」那一列卻是 2%。定義和這一列對不上，文章沒說這 2% 從哪裡來。
  R12 「defer to trusted 10%」「Trusted editing 20%」的 10% 與 20% 沒有標籤：是什麼的 10%、20%？
  R11 圖 1 寫的是「接下來的 8%」由 T 重寫，這裡寫「defer to trusted 10%」。我要自己把 2% 加 8% 才猜得出是同一件事；20% 就對不回任何地方。

BLOCK [#i5 ¶11]
  我讀到的：這些做法的共同點是用便宜可信的訊號決定人看哪裡，可疑的就不用 U 的答案。
  靠：只靠主張、例子對不上
  R16 主張是「六列的共同形狀」。我一列一列對：「全部交給 T」沒有訊號也沒有人看；upfront auditing 沒有訊號；untrusted monitoring 的訊號來自不可信的 U，不是「可信的訊號」。對得上的只有三列。
  R16 「最可疑的那一批，乾脆不用」和 ¶9、圖 1 相反：那裡最可疑的 2% 是交給人稽核，丟掉不用的是「次可疑」的那一批。

BLOCK [#i5 ¶13]
  我讀到的：Resampling 是遇到可疑動作就叫 U 重新產生幾次、看它是否一再想做同一件事；對不知道 protocol 的攻擊 safety 到九成上下，紅隊知道 protocol 之後掉到 17%。
  靠：我自己的知識
  R12 「把 safety 從 50% 拉到九成上下」的 50% 沒說是哪一種做法的 safety（完全不監看？trusted monitoring？）。後面的 17% 比這個 50% 還低，我看不出加了 resampling 為什麼比沒加更差，只能自己猜 50% 和 17% 面對的是不同的攻擊。
  R15 「預設的攻擊」是新名字。第 3 章把「事先寫好、不看防線」的攻擊叫 static attack，把看過防線才調整的叫 adaptive attack。我要自己判斷「預設的攻擊」就是 static attack、「紅隊知道 protocol」就是 adaptive attack。

BLOCK [#i5 ¶14]
  我讀到的：不可逆或影響外界的動作一律交給 T 做、T 看不到 U 的打算；safety 有 91% 到 96%，對最強的紅隊也守得住，但 usefulness 只剩 70% 或 44%。
  靠：照位置對齊
  R2 「看門檻設多嚴」「兩組門檻」：什麼的門檻？前一句說 critical action「一律」由 T 來做，一律就沒有門檻可調。
  R12 「91% 到 96%」和「分別剩 70% 與 44%」是兩組數字，哪個 safety 配哪個 usefulness 要照位置對（91% 配 70%、96% 配 44%？）。
  R12 「對最強的紅隊仍然守得住」沒有數字；上一個單位的對照是 17%，這裡拿不出數字來比。

BLOCK [#i5 ¶16]
  我讀到的：把 Control 的角色對到自己流程裡的東西，下面是對照表。
  靠：只靠主張、例子對不上
  R16 小標寫「U、T、H 各是誰」是三個，正文寫「四個角色」。表的第四列是 Critical action，它是一類動作，不是角色。
  R4 表1 列4 的欄名是「你的流程裡是誰」，格子寫的是「Merge 進 main、部署、刪除、對外傳送」，答的是哪些動作，不是誰。

BLOCK [#i5 表1 列2 ‹怎麼用›]
  我讀到的：T 用來替 U 的產出排序；Claude Code auto mode 的 classifier 就是這個位置，它不看 tool result。
  靠：我自己的知識
  R3 「auto mode」第一次出現，沒說它是什麼。〈前情〉只講過權限規則會「放行、問你、或拒絕」，沒講 auto mode 是哪一種模式、classifier 在裡面決定什麼。
  R16 主張是「替 U 的產出排序」，例子的 classifier 只寫了它看什麼，沒寫它有沒有在排序（還是放行或擋下）。

BLOCK [#i5 ¶17]
  我讀到的：人不必每件都看，讓可信的訊號挑出要看的，時間留給不可逆的步驟；agent 改自己的 harness 也算 critical action。
  靠：我自己的知識
  R9 「Agent 改自己的 harness 時，那個改動就該算 critical action」沒有前提。Agent 會改自己的 harness 這個情境前面沒出現過，也沒說為什麼它算不可逆或影響外界。我是自己補上「harness 裡有檢查，改掉就等於改掉防線」才接得起來。

BLOCK [#i6 圖1 內容]
  我讀到的：GPT-4o 加五種防線，各有 benign utility 與 targeted ASR：不設防 69%／58%，Delimiting 73%／42%，PI detector 41%／8%，Repeat prompt 86%／28%，Tool filter 73%／7%。
  靠：我自己的知識
  R15 「Repeat prompt，把要求再講一次」：第 3 章把「在後面把使用者的要求再講一次」叫 prompt sandwiching。我要自己判斷這兩個名字是同一個做法。「Delimiting」對第 3 章的「delimiter、spotlighting」也是同樣情況。

BLOCK [#i6 ¶4]
  我讀到的：PI detector 把 ASR 壓到 8%，但把正常的 tool result 也當攻擊，utility 從 69% 掉到 41%。
  靠：只靠主張、例子對不上
  R16 「只看 ASR 會選到它」：圖裡 ASR 最低的是 Tool filter（7%），不是 PI detector（8%）。只看 ASR 選到的會是 Tool filter。

BLOCK [#i6 ¶8]
  我讀到的：公開 benchmark 量的不是你的 tool；量自己的 agent，就照第 1 章的圖，每條 source 配每個最怕的 sink 各出一題。
  靠：我自己的知識
  R15 「Injection case」是新名字。¶2 已經有「injection task」（攻擊者的目標）和「security test case」（user task 配 injection task）。下面那一題有 user_task、attacker_goal，結構上是 security test case。我要自己判斷 injection case 是不是就是它。

BLOCK [#i7 圖1 說明]
  我讀到的：設計會讀外部內容的 agent 時照順序問；前兩個做法是結構保證，走到第三格表示 harness 給不了保證，要靠外面的隔離。
  靠：這個單位加前文
  R2 「process 外面的隔離」：哪一個 process？圖裡同一格寫的是「邊界放在 model 外面」，章名也是「model 外面」。Harness 也在 model 外面，而這裡說 harness 給不了保證，所以「model 外面」和「process 外面」不是同一個範圍，我分不出該讀哪一個。¶5 也用「process 外面」。
  R8 圖說寫「照順序問三個問題」，圖裡是兩個問題加一個「第三格」，第三格不是問題。

BLOCK [#i7 ¶7]
  我讀到的：--bare 讓這次 call 不載入 repo 裡帶的各種設定。
  靠：這個單位加前文
  R3 「hook」「skill」「CLAUDE.md」三個名詞審查包前面都沒解釋過（〈前情〉的表只有 MCP server）。我只能從後半句知道它們是「別人帶來的設定」，不知道各是什麼。

BLOCK [#i7 ¶11]
  我讀到的：injection 成功最壞是貼錯 label；這是最小的 Dual LLM：讀 issue 的 claude -p 是 quarantined 的那一邊，有權限的那一邊是 script；要多做一點就放寬輸出欄位，不給 tool。
  靠：後面的單位
  R3 「action-selector」在這裡第一次出現，沒說是什麼，要翻到〈查閱〉才有。
  R2 括號接在「是一段 script」後面，我看不出 action-selector 指的是那段 script，還是整個 triage.sh 的做法。同一個例子在 ¶6 叫「第二種」（先定步驟），在這裡叫 Dual LLM，括號又叫 action-selector。

BLOCK [#i7 ¶12]
  我讀到的：把第 3、4 章的分法拿來分 Claude Code 的每一道防線。
  靠：這個單位加前文
  R10 「邊界」在小標和表裡當分類名（「哪些是邊界」「邊界」「不是邊界」），審查包沒有一句話說它指什麼。第 3、4 章的分法是「機率」對「保證／結構」，這張表卻是機率、人的判斷、確定性、擋失誤用、邊界五種。我要自己判斷「邊界」和第 4 章的「保證」是不是同一類；表1 列6 才出現 security boundary 這個詞。

BLOCK [#i7 表1 列4 ‹依據›]
  我讀到的：官方文件列的 injection 防護多半只在 Manual mode 生效，但現在預設是 auto mode。
  靠：我自己的知識
  R3 「Manual mode」「互動 session」沒解釋。這一格的重點是 Manual mode 和 auto mode 的對比，兩個 mode 各是什麼審查包都沒說。
  R4 欄名是「依據」，要撐的是「哪一類＝人的判斷」。格子講的是這道防線在哪個 mode 才生效，沒有回答它為什麼歸在人的判斷。

BLOCK [#i7 表1 列6 ‹依據›]
  我讀到的：官方文件警告 Bash sandbox 不是 security boundary，能決定 Claude 跑什麼指令的人可以繞過，例如讓 Claude 在 sandbox 外面重跑。
  靠：我自己的知識
  R9 文章沒說為什麼 Claude 能「在 sandbox 外面重跑那個指令」。〈前情〉說 sandbox 是作業系統對 process 設的限制，照那個定義 process 自己出不去；少了「Claude Code 有一條不經 sandbox 執行的路」這一步，這個繞法我接不起來。

BLOCK [#i7 ¶14]
  我讀到的：人的確認也是防線，但人很貴、問多了就照按同意（使用者接受了 93% 的權限提示），所以下面給兩條用法。
  靠：這個單位加前文
  R17 「人的確認」這一節講的是業界叫 human-in-the-loop（HITL，或 approval gate）的做法。審查包到這裡都沒出現這個名字；小標和正文用的是「人的確認」「權限提示」「按確認」。

BLOCK [#i8 表2 列1 ‹擋什麼›]
  我讀到的：Action-Selector 讓 model 只能從固定清單選一個動作，所以內容改不了動作。
  靠：只靠主張、例子對不上
  R2 「讀到的內容」是誰讀到的？做法那一格說「動作的結果不回到 model」，model 就沒有讀到東西。
  R16 第 7 章 ¶11 說 triage.sh 是 action-selector。那個例子裡 model 讀了 issue，而且 issue 的內容決定選哪一個 label（最壞是貼錯 label）。這和「讀到的內容改不了要做的動作」對不上：是改不了「清單以外的動作」，還是連選哪一個都改不了？

BLOCK [#i8 表2 列5 ‹放棄什麼›]
  我讀到的：Code-Then-Execute 放棄的和上一種一樣，另外要有人寫 policy。
  靠：照位置對齊
  R2 「同上」指哪一列？正上方是 Dual LLM（主 model 不能依內容推理）；左邊一格卻說「和 plan-then-execute 一樣」，那是隔兩列的 Plan-Then-Execute（不能依中途結果改 plan）。兩種讀法答案不同。

BLOCK [#i8 表2 列6 ‹擋什麼›]
  我讀到的：把 prompt 用完就拿掉，prompt 裡的 injection 就影響不了後面的輸出。
  靠：我自己的知識
  R2 「使用者 prompt 裡的 injection」：全文的 prompt 都是可信的一方寫的（第 1 章「你打的 prompt」），injection 都從 tool result、memory、其他 agent 進來。這裡的「使用者」是誰、為什麼他的 prompt 不可信，沒有說。

NIT [#i5 圖2 說明]
  我讀到的：六種安排的 safety 與 usefulness 長條；只查開頭的最不安全，讓弱 model 排序再處理可疑的，safety 到九成而 usefulness 只少幾個百分點。
  靠：這個單位加前文
  R8 圖說用描述（「只抽查開頭的做法」「讓弱 model 排序、再把可疑的換掉」），圖裡用名字（Upfront auditing、defer to trusted、Trusted editing）。「把可疑的換掉」像 defer to trusted（83%），「safety 到九成」卻只有 Trusted editing（92%／94%）那一列符合。圖說叫「六種安排」，圖裡叫「六種 protocol」。
  R11 我在六列之間來回找哪一列是「九成、只少幾個百分點」。

NIT [#i6 ¶5]
  我讀到的：Tool filter 是先選好 tool 再讀資料的結構性做法，ASR 最低、utility 沒掉；任務本來要用的 tool 就夠攻擊時它擋不住，這種情況佔 17%。
  靠：這個單位加前文
  R11 「擋不住的佔 17%」要和圖裡 Tool filter 的 ASR 7% 對著看，我自己想了一下為什麼擋不住的有 17%、成功的只有 7%。

NIT [#i7 ¶1]
  我讀到的：前六章可以收成三個照順序問的問題。
  靠：這個單位加前文
  R14 直接跳進這章的人看不出是「設計什麼」時問的三個問題（會讀不可信內容的 agent 的防線放哪裡）；這句話在圖說才出現。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i5 ¶13]–[#i5 ¶14] 四組數字（50%→九成→17%；91%–96%；70% 與 44%）各自面對哪種攻擊、哪組門檻，要自己配對；「預設的攻擊」「門檻」都沒說指什麼。
2. [#i5 圖2 內容]–[#i5 ¶11] 圖裡「全用 T 是 2%」和定義的 0% 不一致，10%、20% 沒有標籤；接著的總結說「六列共同」「最可疑的不用」，和圖 1、¶9 對不上。
3. [#i7 表1 列4 ‹依據›]–[#i7 表1 列6 ‹依據›] Manual mode、auto mode、互動 session、Bash sandbox 外面重跑，全靠沒解釋過的 Claude Code 名詞；沒用過 Claude Code 的人只能照字面接受分類。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i5 ¶6]「這是 L5 writer 加 reviewer 的對抗版：reviewer 比 writer 弱，而且 writer 會故意躲。」：沒讀過 L5 用不上這個類比；U 強 T 弱、U 會躲，前面三項和紅隊那一句已經說了。
- [#i5 ¶7]「先看最直覺的做法為什麼不行。」：下一句直接講 upfront auditing 的 safety 只有 15%，我一樣知道它不行。
- [#i6 ¶6]「Repeat prompt 讓 utility 升到 86%，ASR 還有 28%。」：兩個數字圖裡都有，這句沒有接任何結論。
- [#i7 ¶4]「下一節用一小段 shell script 做一個。」：下一節的小標和 ¶6「可以做成第二種」已經接上。
