# 可讀性審查：L15（l15.html 導讀）　2026-12-20　審了 1 章 9 個單位
BLOCK 12　NIT 1

BLOCK [#tldr ¶1]
  我讀到的：4 台機器各跑同一個 model，router 把 request 送到最閒的一台；客戶從聊天改成 agent（呼叫 model、跑 tool、把結果交回去、再呼叫，一圈叫一個 turn）之後，第一個字要等好幾秒，一次 10 分鐘的流量加倍讓服務一小時回不來。
  靠：這個單位加前文
  R18 這一段第一次出現的名詞有 8 個：model、replica、router（load balancer）、request、coding agent、tool、turn、surge。每個都有解釋，但我讀到 ¶2 要回頭查 replica、router、turn 各是什麼。
  R2 「跑完把結果接上去」沒有寫接在什麼上面。我猜是接在送給 model 的輸入後面；「對話紀錄整份重送」到 ¶2 才出現。

NIT [#tldr ¶1]
  我讀到的：同上。
  靠：這個單位加前文
  R14 開頭是「你們的平台有 4 台機器」。我沒有平台，讀到 ¶4 的「例子裡」才確定這是假設的例子；這一頁要回答什麼，到 ¶3 最後一句才寫。

BLOCK [#tldr ¶2]
  我讀到的：agent 每個 turn 都把整份對話紀錄（context）重送；上一個 turn 算出的中間結果（KV cache）留在原本那一台，router 卻送到別台，要整份重算；就算送回原本那一台，agent 跑測試的 8 秒裡 KV cache 也被別的 agent 擠掉了。
  靠：後面的單位
  R3 「約 40K token」：token 第一次出現，沒有解釋。我不知道一個 token 多大，也判斷不出 40K 算多還是少。
  R13 「它的 KV cache 在這段時間已經讓別的 agent 擠掉」：這裡沒寫 KV cache 放在哪裡、為什麼放不下。我是讀到 ¶3 的「GPU 記憶體滿了，就丟最久沒用的 KV cache」才知道為什麼 8 秒沒用就會被丟。

BLOCK [#tldr ¶3]
  我讀到的：replica 沒壞，只是預設都照聊天設計：送到最閒的（least-loaded）、先到先算（FCFS）、記憶體滿了丟最久沒用的 KV cache（LRU），而跑 tool 的環境聊天根本沒有；這堂要回答換成 agent 之後這四個決定怎麼改、各換到什麼。
  靠：只靠主張、例子對不上
  R16 主張是「這四個決定」。我數得到三個決定：least-loaded、FCFS、LRU。第四個是「跑 tool 的環境」，它是一樣東西，不是一個決定；這句只說聊天的設計裡沒有它，沒說對它要決定什麼。我得自己猜第四個決定是「這個環境怎麼開、怎麼留」。
  R18 這一段第一次出現的名詞有 4 個：least-loaded、FCFS、LRU、GPU 記憶體。

BLOCK [#tldr ¶4]
  我讀到的：第一個字的等待時間（TTFT）是排隊加重算；最閒的那台不排隊但要重算 40K token 約 4 秒，原本那台只算新增的部分，所以原本那台排隊短於 4 秒就該等它；但永遠送回原本那台也不行，它忙的時候沒有別台可去。
  靠：只靠主張、例子對不上
  R16 這裡寫「例子裡……原本那一台只算新增的部分」。可是 ¶2 最後一句說，例子裡就算送回原本那一台，它的 KV cache 也已經被擠掉。照 ¶2，原本那一台也要整份重算 4 秒，這筆帳就不成立。我得自己假設這一段講的是「KV cache 還在」的情況。

BLOCK [#tldr ¶5]
  我讀到的：replica 只看到一個一個 request，不知道誰屬於哪個 agent，所以只要兩個 turn 的短任務每個 turn 都得排在長任務的 request 後面；讓 request 帶著「這個 agent 已經用掉多少 GPU 時間」，用得少的先跑，短任務就不用等，代價是長任務每個 turn 晚一點。
  靠：這個單位加前文
  R17 「用掉多少 GPU 時間，用得少的先跑」是業界已經有名字的排程法：least attained service（LAS）。這一段給了 head-of-line blocking 的名字，卻沒給這個做法的名字。

BLOCK [#tldr ¶6]
  我讀到的：agent 去跑 tool 的幾秒裡，KV cache 留著是佔 GPU 記憶體、丟掉是回來重算 4 秒；記憶體放不下時每多收一個 agent 大家就互相擠掉 KV cache（thrashing），每個 turn 變慢、agent 留更久、又擠掉更多，surge 之後回不來就是這個循環；所以要管同時服務幾個 agent（admission control）。
  靠：我自己的知識
  R15 開頭的名字是「Prefix cache」，正文講的全是「KV cache」。沒有一句話把這兩個名字接起來，我得自己判斷 Prefix cache 就是 ¶3 那個「丟最久沒用的 KV cache」的決定。
  R9 「變慢的 agent 做不完，留在系統裡更久，佔著的 context 更多」少一步：文章沒說為什麼留更久就佔更多。我自己補的是「新的 agent 還在進來，所以同時在場的 agent 變多」；也可以讀成「每個 agent 自己的 context 變長」，兩種讀法都說得通。另外這裡佔著的是「context」，前面佔 GPU 記憶體的是「KV cache」，我不確定是不是同一樣東西。

BLOCK [#tldr ¶7]
  我讀到的：每個 agent 整個任務都佔著一個跑 tool 的隔離環境（sandbox），但只有跑 tool 時在用；一直開著記憶體大半閒置，要用才開每個 turn 多等一次開機（cold start）；一個 turn 裡 model 先輸出才跑 tool，所以趁 model 輸出時先開機，並把閒置的記憶體讓出來。
  靠：我自己的知識
  R9 「agent 改的檔案都在裡面，所以要留到任務結束」和下一句的「要用才開，每個 turn 都多等一次開機」接不起來：既然要留到任務結束，怎麼還能每個 turn 才開？文章沒說「檔案留著、機器可以先關」這一步。最後的「把閒置的記憶體讓出來」也沒說怎麼讓，而且「model 先輸出」只推得出「先開機」，推不出「讓出記憶體」。
  R2 「伺服器的記憶體」是哪一台的記憶體？前面的記憶體都是 replica 的「GPU 記憶體」。sandbox 跑在哪台機器上、和 KV cache 搶不搶同一塊記憶體，這裡指不出來。

最難讀的三處（即使都過也要列，依難度排）：
1. [#tldr ¶6] 開頭叫 Prefix cache、正文叫 KV cache，沒有接起來；「留更久 → 佔著的 context 更多 → 擠掉更多」這個循環少一步，有兩種讀法。
2. [#tldr ¶7] sandbox「要留到任務結束」，下一句卻有「要用才開」這個選項，我不知道 sandbox 到底能不能關。
3. [#tldr ¶4] 「例子裡原本那一台只算新增的部分」和 ¶2「送回原本那一台 KV cache 也已經被擠掉」互相打架，4 秒那筆帳不知道在哪個前提下成立。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- 沒有
