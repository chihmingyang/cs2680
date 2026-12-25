# 可讀性審查：l12.html　2026-12-26　審了 4 章 41 個單位
BLOCK 10　NIT 3

BLOCK [#i3 ¶5]
  我讀到的：每一步重組之後，同一個 batch 會混著要 prefill 的 A（128 個 token）和在 decode 的 B、C（各 1 個）；要排成矩形就得把 B、C 補到 128，3 × 128 = 384 格裡只有 130 格有用。不補的辦法靠 model 每一層有兩類運算：linear layer（每個 token 乘同一個矩陣）和 attention。
  靠：這個單位加前文；attention 那一半靠後面的單位（圖 2 的內容）
  R3 「attention」第一次出現。Linear layer 有括號解釋，attention 沒有；前文（含第 1 章〈前情〉的表）也沒有這個詞。它做什麼、為什麼要「各算各的」，只有後面那張圖的格子裡寫（KV cache 長度不同）。
  R13 小標那句「attention 各算各的」的理由這一段沒寫，拿掉後面的圖就只剩主張。
  R18 一段裡第一次出現四個名詞（selective batching、padding、linear layer、attention），中間還夾一組要自己驗算的數字（128、1、384、130、三分之二）。

BLOCK [#i4 圖4 說明]
  我讀到的：圖裡 prefill 的 18.5 秒是粗估；圖裡的數字怎麼算，在圖下面的收合註。
  靠：後面的單位（註 n-kvmove-calc 的標題）
  R2 「三個數字」指不出是哪三個。圖裡剛好有三條搬 KV 的橫條（0.43、1.7、6.9 秒），我先讀成這三個；讀到下面註的標題才知道是 KV cache 的大小、prefill 的時間、搬 KV 的時間，而且註裡搬的時間只算了 InfiniBand 那一條。

BLOCK [#i4 ¶17]
  我讀到的：三種情況不該拆成兩個 pool：prompt 都短（沒有長 prefill 卡住別人）、機器之間的線路慢（搬 KV 等太久）、agent 的流量（prompt 雖然長，大部分命中 prefix cache，真的要 prefill 的只有新增的一小段，所以當成短 prompt）。
  靠：我自己的知識（agent 那一半）；其餘靠這個單位加前文
  R9 「它的 prompt 很長，但大部分是上一個 request 算過的」沒寫為什麼。括號只說 agent「每呼叫一次 model 送一個 request」，沒說每個 request 會把前面的內容整段重送；少了這一步，推不出「所以算在 prompt 短那一類」。
  R13 這一步在第 6 章 ¶3 才出現（「多輪對話和 agent 每個 request 都把前面的內容整段重送」）。
  R7 上一段 ¶16 的結論（prompt 越長，搬的時間佔 prefill 的比例越小）這一段沒有接住：第一種情況用的理由是「沒有長 prefill 會卡住別人」。¶16 的結論要到 ¶18「prompt 長……才值得拆」才用到。

BLOCK [#i4 ¶19]
  我讀到的：記憶體或 batch 滿了之後，等待的 request 誰先進是另一個決定；vLLM 和 SGLang 預設先到先做（FCFS），簡單、不會有人永遠排不到，但排最前面的如果很長，後面短的要等它（head-of-line blocking）；課本的解法是最短的先做（SJF），平均完成時間最短。
  靠：我自己的知識（一次只做一個的排隊模型）
  R9 「它很長的話，後面的短 request 都得等它做完」少一步。第 3 章的 batch 有好幾個位置，長的進去只佔一個，別的位置空出來短的也能進；為什麼是等「它」做完，文章沒寫，我是自己套「一次只做一個」才讀得通。
  R13 下一段 ¶20 才說「一個長的 request 只佔住其中一個，擋不住所有人」；這一句的「都得等它做完」要和 ¶20 合起來讀才對得上。

BLOCK [#i4 註 n-sjf ¶2]
  我讀到的：SJF 要事先知道每個 request 多長，LLM 的回答長度卻事先不知道；近似有兩類：用小 model 看 prompt 猜誰的回答長，或邊做邊看、做久了還沒完就降優先權；兩類都可能讓長的 request 永遠排不到，所以等太久的要把優先權提回來。
  靠：這個單位加前文；starvation 的成因靠我自己的知識
  R17 「做了一段時間還沒做完就降低優先權，長的 request 自己會沉下去」是作業系統課本的 multi-level feedback queue（MLFQ），「等太久的把優先權提回來」是 aging（priority boost）。這兩個名字到這裡都沒出現；multi-level feedback queue 要到最後〈查閱〉FastServe 那一列才有。
  R9 「兩類都要防 starvation（長的 request 永遠排不到）」沒寫為什麼會永遠排不到。上面的算例裡最長的 R0 只晚 3 秒就做完；要有新的短 request 一直進來才會排不到，這一步是我自己補的。

BLOCK [#i5 ¶1]
  我讀到的：batch 能開多大最後受記憶體限制，因為每個 request 各有一份 KV cache；例子是 Llama 3.1 70B 跑在 2 張 H200，扣掉 weights 剩約 141 GB，每個 token 320 KiB，放得下約 43 萬個 token；這一章講這 43 萬個 token 的預算怎麼分。
  靠：這個單位加前文；「paging」靠我自己的知識
  R3 「paging」第一次出現，沒有說是什麼。章名寫的是 PagedAttention，這裡寫 paging，兩個詞要到 ¶4（OS 的 page）才接起來；不知道 paging 的人從「再看 paging 怎麼解，最後是 paging 帶來的新問題」看不出這一章後兩段要講什麼。
  R14 KV cache、weights 沒標在第幾章（同一句的「前兩章的 batch」有標）。

BLOCK [#i5 ¶7]
  我讀到的：有了 block table，兩個 request 的 logical block 可以指到同一個 physical block，每個 physical block 用 reference count 記有幾個 request 在用；不同使用者的 request 帶同一段 system prompt 時就指到同一批 physical block，但只共用填滿的。
  靠：這個單位加前文；「只共用填滿的 block」只能照字面收下
  R9 「而且只共用填滿的 block」沒寫為什麼沒填滿的那一塊不能共用，也看不出這個限制要撐哪個結論。
  R13 原因和用途都在後面：收合註 n-cow（沒填滿的共用塊要 copy-on-write）、第 6 章 ¶6（vLLM 只替填滿的 block 算 hash，兩種做法差不到一個 block）。少了後面兩處，這半句是懸著的。

BLOCK [#i6 ¶6]
  我讀到的：engine 要很快判斷一段開頭算過沒有；vLLM 替每個填滿的 block 算 hash、用 hash table 對到 physical block，SGLang 把 token 序列和 KV 存進 radix tree；作者判斷能重用多少主要看 prompt 怎麼排，兩種做法只差不到一個 block（最多幾十個 token），不必為這個選 engine。
  靠：後面的單位（收合註 n-hash-radix ¶2）
  R3 「radix tree」第一次出現，沒有解釋；「把共同開頭合併成同一條路徑的樹」寫在下面收合的註裡。
  R13 「radix tree 比對到 1 個 token」為什麼做得到，正文沒寫，要展開註才有；不展開，「兩者差的那不到一個 block」的 radix tree 那一邊只能照字面收下。

BLOCK [#i6 註 n-hash-radix 標題]
  我讀到的：這個收合註講 block hash 和 radix tree 各自怎麼比對、各自怎麼丟，再加一張對照表。
  靠：只靠主張、例子對不上
  R16 標題說「各自怎麼比對、怎麼丟」，兩種做法乘兩件事應該有四樣。註裡找得到三樣：block hash 怎麼比對（¶1、圖 1）、radix tree 怎麼比對（¶2、圖 2）、radix tree 怎麼丟（¶3）。Block hash 怎麼丟不在註裡，在註外面的下一節〈Prefix cache eviction〉；對照表的兩列（比對的粒度、scheduler 看得到的結構）也沒有「怎麼丟」。

BLOCK [#i6 註 n-hash-radix ¶2]
  我讀到的：SGLang 的 RadixAttention 把每個 request 的 token 序列和 KV 存進 radix tree（把共同開頭併成同一條路徑的樹，HTTP router 比對網址路徑用的那種）；圖裡剛到的新問題從 root 經 system prompt A 走到六十頁的文件，只 prefill 新問題那一段。
  靠：只靠主張、例子對不上（「以 token 為單位」那一半）
  R16 小標主張兩件事。「比對最長的 prefix」在圖裡指得出來（深紅的路徑）。「以 token 為單位」指不出來：圖的節點是「一段 token」，例子裡的比對都剛好停在節點的邊界；相同的開頭停在一個節點中間時怎麼辦，圖和這一段都沒有。

NIT [#i3 圖2 說明]
  我讀到的：一層裡只有 attention 要一個 request 一個 request 分開算，其他運算整批一起算。
  靠：這個單位加前文
  R8 圖說寫「其餘的運算」，圖裡的標籤和正文都是 linear layer；「其餘」是不是只有 linear layer，要自己判斷。

NIT [#i4 ¶15]
  我讀到的：搬 KV 的時間會加在 TTFT，因為 vLLM 這類 engine 等 KV 到了 decode pool 才開始把回答送給使用者；用 InfiniBand 多等 0.4 秒，和 18.5 秒的 prefill 比感覺不出來；25 Gb/s 的線路要多等將近 7 秒，多半不划算，可以每算完一層先搬那一層的 KV 來縮短。
  靠：這個單位加前文（圖 4）
  R11 「感覺不出來」和「多半不划算」兩個判斷靠的比例（2.3%、37%）只在上面的圖。這一段裡要自己拿 0.4 對 18.5、將近 7 對 18.5；第二組連 18.5 都要回上一句找。

NIT [#i5 表1 列4 ‹OS 的 virtual memory›]（沒有 ★；接縫）
  我讀到的：OS 這邊對應的是共用的 page 和 copy-on-write，copy-on-write 在下一節講。
  靠：這個單位加前文
  R7 「下一節」的正文（¶7）沒有出現 copy-on-write；它只在那一節底下收合的〈查閱〉註裡。照「下一節」去找，正文裡找不到這個詞。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i6 ¶6] 一段裡同時要接住兩種資料結構（其中 radix tree 沒解釋）、兩種粒度和一個判斷；不展開下面的註，「比對到 1 個 token」和「差不到一個 block」只能照字面收下。
2. [#i3 ¶5] 四個新名詞加一組 padding 的算術擠在一段，其中 attention 沒有解釋，讀到圖才知道它為什麼要分開算。
3. [#i5 註 n-cow ¶2] 一句裡有三件事要自己接：「只共用填滿的 block」的原因（沒寫）、「所以用不到 copy-on-write」（填滿的沒有空位可寫，這一步沒寫出來）、「這一種」指哪一種；讀完還要自己推出「現在的 vLLM 不走上面那張圖的複製」。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i4 註 n-kvmove-calc ¶1]「Prefill 的時間是粗估」：緊接在上面的圖說已經寫了同一句；刪掉後我還是知道它是粗估，剩下的「算法在 Inference Basics〈FLOPs 決定 Prefill 的時間〉」照樣接得上。
- [#i6 註 n-hash-radix ¶1]「vLLM 的做法建在第 5 章的 block 上：替每個填滿的 block 算一個 hash，再用一張 hash table 記住哪個 hash 對到哪個 physical block」：註正上方的正文 ¶6 剛寫過幾乎同一句；刪掉後小標那句（用前一塊的 hash 加這一塊的 token 當 key）直接接圖，沒有少。
- [#i6 註 n-hash-radix ¶2]「SGLang 把每個 request 的 token 序列和它的 KV 存進一棵 radix tree」：正文 ¶6 有逐字相同的一句；刪掉後前一句（radix tree 是什麼）直接接圖，圖說也寫了每個節點放什麼。
- [#i4 ¶10]「而且每一步先排 decode，有剩的額度才給 prefill」：¶5（先放 decode、剩下的額度給 prefill）和 ¶7（額度先給 decode）已經寫過兩次；刪掉後我還是知道 vLLM 預設開著 chunked prefill，而 chunked prefill 就是這樣分額度。

全部通過的單位不列。
