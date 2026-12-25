# 可讀性審查：l10b.html　2026-12-25　審了 2 章 145 個單位
BLOCK 17　NIT 3

BLOCK [#i1 註 n-l10 ¶1]
  我讀到的：下面這張表列出上一堂講過、這一堂直接用的詞，表裡的數字是「H200」的。
  靠：我自己的知識
  R3 「H200」第一次出現，沒說它是什麼；要到表1 列12 才知道是 NVIDIA Hopper 這一代的一顆 GPU。這裡我是自己猜它是 GPU 型號。

BLOCK [#i1 註 n-l10 表1 列4 ‹一句話›]
  我讀到的：Register、shared memory、L2 是晶片上的幾層記憶體，比 HBM「近」，越近越快越小；shared memory 在 SM 上，同一個 thread block 共用。
  靠：我自己的知識
  R2 「近」沒說離誰近（離做運算的單元？）。三個詞裡只有 shared memory 說了在哪、給誰用；register 和 L2 各在哪、誰比較近，這一格沒寫，我排不出三者的順序。

BLOCK [#i1 註 n-l10 表1 列13 ‹一句話›]
  我讀到的：Attention 讓每個 token 參考前面的 token；每個 token 算出 Q、K、V 三樣東西，分成幾組平行做，一組叫 head。
  靠：我自己的知識
  R3 「token」第一次出現，沒有解釋。
  R15 導讀 ¶1 講同一件事用的是「每一小段文字」，這裡換成「token」，沒有一句話把兩個接起來；我是自己判斷它們是同一個東西。

BLOCK [#i1 註 n-l10 表1 列14 ‹一句話›]
  我讀到的：KV cache 把每個請求目前每個 token 的 K、V 存在 HBM，之後直接讀不重算；GQA 讓幾個 query head 共用一組 K、V，例如只存 8 組。
  靠：這個單位加前文（8 組那半句讀不出意義）
  R12 「只存 8 組」沒有對照：原本是幾組（幾個 head）、省了幾倍，沒寫，看不出這個 8 撐起什麼。
  R2 「下一步直接讀」的「下一步」是什麼的下一步（產生下一個 token？）沒說；decode 要到列17 才出現。

BLOCK [#i1 ¶6]
  我讀到的：最上層是 torch.compile 這類 graph compiler：我只寫數學，它抓下整段計算圖，決定哪些運算「fuse」成一個 kernel、tile 切多大，再產生 Triton 的 kernel。
  靠：後面的單位
  R3 「fuse」第一次出現，只看得出是「合成一個 kernel」，沒說合起來有什麼好處。
  R13 為什麼合成一個 kernel 會變快（中間值不回 HBM），要到第 2 章 ¶3 才寫；少了那段，我不知道 compiler 做這個決定是在省什麼，下一段 ¶7 的「沒辦法 fuse 就沒變快」也跟著站不住。

BLOCK [#i1 ¶7]
  我讀到的：graph compiler 有兩種情況沒幫助：程式裡有要跑了才知道走哪邊的 if，計算圖被切成幾段；或最慢的那個 op 本身不能 fuse。這時才往下一層寫。
  靠：我自己的知識
  R9 「切成幾段各自處理」為什麼就不會變快，沒寫（我自己補：跨段不能 fuse）。
  R9 「op 本身沒辦法 fuse」→「沒有變快」中間少一步：文章沒說 compiler 讓東西變快靠的主要就是 fuse，也沒說什麼樣的 op 不能 fuse。

BLOCK [#i1 圖6 內容]
  我讀到的：五個抽象層由上往下，四欄是四件要自己決定的事，越下面青色格子越多：graph compiler 一格都沒有，CUDA C++ 四格全滿。
  靠：只靠主張、例子對不上
  R16 說「四欄是四件要決定的事」，但沒列出是哪四件。我照各列數：切 tile、資料怎麼分段搬進 shared memory、layout、warp 分工、每個 thread 做什麼，數出五件，對不回四欄。
  R3 XLA、Pallas、TileLang、CUTLASS 都是第一次出現，這裡沒有解釋（CUTLASS 到 ¶12、TileLang 到圖7 說明才有一句）。

BLOCK [#i1 ¶11]
  我讀到的：圖上第四列（CUTLASS）比第三列多了 layout 和 warp 分工兩件事要自己決定，這兩件跟著硬體世代走，所以每一代要重做；tile language 交給 compiler，所以可以跨廠牌、跨世代。
  靠：只靠主張、例子對不上
  R16 主張是「第四列比第三列多兩件事」。圖只有四欄，第五列四格全滿、第二列一格，照這樣第四列只比第三列多一格；「兩件」和圖上的格子數對不起來。

BLOCK [#i1 圖7 內容]
  我讀到的：選層的流程：先 profile，依序問四個問題（時間在 kernel 之間的空檔？有現成 kernel？只是沒 fuse？GEMM 或 attention 要逼近 peak？），都不是才寫 CUDA C++。
  靠：我自己的知識
  R3 「CUDA Graphs」是第一問的答案，但正文沒解釋過它是什麼，只在 code2 的註解裡出現過一次名字。
  R1 「只是沒有 fuse，或少一個 op？」的「少一個 op」有兩種讀法：框架裡缺這個運算要自己補一個，還是想少跑一個運算；我定不下來。

BLOCK [#i1 註 n-sass code1 說明]
  我讀到的：下面列出三條從原始碼編到 SASS 的路徑。
  靠：只靠主張、例子對不上
  R3 三條路徑裡 Triton 和 CUDA C++ 前面講過，第三條「cuTile」在審查包裡沒出現過，也沒有一句話說它是什麼、是誰的；三條裡我只對得上兩條。

BLOCK [#i2 表1 列1 ‹手法與它做的事›]
  我讀到的：少搬資料的三個手法：coalescing 把一個 warp 的讀取併成幾個大請求，免得每段只用到幾個 bytes；tiling 把一塊資料搬進 shared memory 重複用；fusion 讓中間值不寫回 HBM。
  靠：我自己的知識
  R2 「Coalescing 把……合併」沒說是誰合併、寫程式的人要做什麼才會被合併（我自己補：讓同一個 warp 的 thread 讀相鄰的位址）。只看得到「散開讀會白搬」，看不到手法本身做了什麼。

BLOCK [#i2 表1 列3 ‹例如一個快的 GEMM›]
  我讀到的：矩陣乘法裡被加總的那一維很長時，GEMM 用 split-K 把它切給更多 block。
  靠：我自己的知識
  R2 「K」在前情表列13 是 attention 的 key，這裡是「被加總的那一維」，同一個字母兩個意思，沒有提醒；「A」「B」也沒說是相乘的兩個矩陣，是我自己補的。

BLOCK [#i2 ¶4]
  我讀到的：fuse 前後運算量一樣，時間從 1.25 ms 降到 0.42 ms，原因是 elementwise 運算的時間全由搬資料決定；torch.compile 會自動做這種 fuse。
  靠：我自己的知識
  R9 「因為 elementwise 的運算只付搬資料的錢」少一步：沒寫為什麼 elementwise 是 memory-bound（每搬 1 byte 做的運算遠低於前情表的 206）。我是自己拿列7 的門檻去比才接上的。

BLOCK [#i2 code1 說明]
  我讀到的：這段 code 示範把算 Q、K、V 的三個矩陣乘法合成一個。
  靠：這個單位加前文（兩個詞要自己對）
  R15 ¶5 叫「horizontal fusion」「三個矩陣乘法」，這裡變成「橫向 fusion」「三個投影」。前一個是翻譯還猜得到；「投影」是新名字，沒有一句話接到「乘 W_q、W_k、W_v」。

BLOCK [#i2 ¶6]
  我讀到的：標準 attention 每個 head 算三步：S = QK^T、P = softmax(S)、O = PV；prefill 時 n 個 token 一起算，S 和 P 都是 n × n，而且每步一個 kernel，S、P 都要寫回 HBM 再讀出來。
  靠：這個單位加前文
  R18 一段裡第一次出現 S、P、O、n、softmax、「分數」「機率」，加上 prefill 與 decode 兩種形狀（n × n、1 × n）；我要自己排一張「符號、名字、形狀」的表才跟得上後面的圖。

BLOCK [#i2 圖3 說明]
  我讀到的：標準 attention 搬的 bytes 大多花在 S 和 P 這兩個 n × n 的中間值上，各寫一次、讀一次；「Context」加倍它們變四倍。
  靠：我自己的知識
  R15 「Context」是新名字。前一段用的是「n 個 token」，下一段用「長度」；三個詞指同一個量，沒有一句話接起來，我是自己判斷 Context 就是 n。

BLOCK [#i2 表2 列2 ‹結果›]
  我讀到的：FA2 大約是 FA1 的 2 倍，最高到 A100 FP16／BF16 peak 的 70%。
  靠：照位置對齊
  R12 「約 FA1 的 2 倍」沒有標籤：是速度、吞吐還是別的？要對回上一列「快 2–4 倍」才知道在比速度。

NIT [#i1 ¶10]
  我讀到的：選層的順序是從 graph compiler 開始，確定某個 op 是瓶頸才往下；五層越往下要自己決定的事越多、成本越高。這個順序是作者的判斷。
  靠：這個單位加前文
  R7 前面只介紹了 graph compiler、tile language（加 Helion）、CUDA 三層，這裡直接說「五層」；多出來的兩層要等圖才知道。

NIT [#i2 標題]
  我讀到的：第 2 章講單一 kernel 內部的最佳化，主角是 fusion 和 FlashAttention。
  靠：這個單位加前文
  R14 直接跳進來的人看得出主題，看不出這章要回答的問題（memory-bound 的 kernel 怎麼少搬資料）；那句到 ¶2 才出現，kernel、memory-bound 也沒標在哪裡講過。

NIT [#i2 圖4 說明]
  我讀到的：online softmax 不用看完整列也能邊讀邊累加；圖是照 Dao 等 2022 的演算法重畫的。
  靠：這個單位加前文
  R8 圖畫的是 FlashAttention 整個流程（Q_i 留在晶片、K_j V_j 一塊塊讀、S_ij 算完就丟、O_i 寫回一次），圖說只講其中 online softmax 那一步，沒有說圖的主旨「S、P 不寫回 HBM」。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i1 圖6 內容]＋[#i1 ¶11] 四欄是哪四件事沒列，「第四列比第三列多兩件」和格子數對不上；同時冒出 XLA、Pallas、TileLang、CUTLASS 四個沒解釋的名字。
2. [#i2 ¶7] 一段裡有 n × d、d = 128、8K、64 倍、134 MB、2 bytes、幾百 KB，再接 softmax 要看完整列的障礙；每個數字有標籤、推得出來，但要回頭對 ¶6 的符號才跟得上。
3. [#i2 ¶14] 一段裡接連講 FMA 近似 exp（含精度的保留語）、跳過 rescale 為什麼結果不變、roofline 的推廣、換 GPU 要確認 kernel，四件事沒有分段；跳過 rescale 和「省 exp」的關係要自己回 ¶10 找（換算要算一次 e 的次方）。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i2 圖4 滑桿]「最後把這一塊 Q 的輸出寫回 HBM，其他幾塊 Q 照做。S、P 每次只有一小塊……只寫 O。」（第二次出現的那一句）：同一句連續印了兩次，刪一次沒有少。
- [#i2 ¶3]「把好幾個運算合成一個 kernel，」：緊接在小標「把幾個運算合成一個 kernel」後面重說一次；留下「前一步的輸出直接留在 register 給下一步用，叫 vertical fusion」就夠。
- [#i2 圖6 內容]「Hopper 的數字是本文由每個 cycle 的吞吐換算的。」：圖說已經寫了 Hopper 是本文換算的。
- [#i1 ¶2]「兩邊也是非同步的：CPU 發出 kernel 之後不等它跑完：」：小標已說「launch 是非同步的」，後面的圖與 ¶3 也會講；刪掉後仍知道 launch 不等 kernel。
- [#i1 註 n-sass ¶1]「進階內容。」：註的標題已標「查閱」，這句沒有帶新的事。
