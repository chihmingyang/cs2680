# 可讀性審查：l10b.html　2026-12-25　審了 1 章 85 個單位
BLOCK 6　NIT 3

BLOCK [#i1 註 n-l10 表1 列8 ‹一句話›]
  我讀到的：一個 warp 的 32 個 thread 跑同一串指令，所以程式只要為一個 thread 寫；warp 裡的每個位置叫 lane；一個 SM 切成四個 partition，每個 partition 有一個決定下一條指令發給哪個 warp 的 scheduler，和一個 Tensor Core。
  靠：這個單位加前文
  R18 一格裡第一次出現的名詞有六個：SIMT、指令流、lane、partition、warp scheduler、cycle。我要自己排成「warp 裡面有 lane」「SM 裡面有 partition、partition 裡面有 scheduler 和 Tensor Core」兩層才讀得完；SIMT 這四個字母是什麼的縮寫也沒寫。

BLOCK [#i1 ¶3]
  我讀到的：launch 不等 kernel，所以 kernel 的錯要到後面某一個會等的呼叫才報出來，報錯的那一行不是出錯的那一行；計時也要等 kernel 真的做完才停，不然只量到發指令的時間。
  靠：這個單位加前文
  R15 「下一個同步的呼叫」「同步之後才停」：前面（圖1 說明、圖1 內容）叫「需要結果的呼叫」「才等 kernel 做完」，這裡換成「同步」，沒有一句把兩個接起來。我是自己判斷「同步的呼叫」應該就是「會等 kernel 做完的呼叫」。「計時要在同步之後才停」的「同步」又像是一個要自己去做的動作，是哪個呼叫、是不是就是 cudaMemcpy，沒寫。

BLOCK [#i1 ¶7]
  我讀到的：compiler 主要靠把運算合成一個 kernel 來加速，所以有兩種情況沒用：程式裡有看資料才知道走哪邊的 if，計算圖被切斷，跨段合不起來；或者慢的那個 op 是自己慢，和有沒有合起來無關。
  靠：這個單位加前文
  R2 「這時才需要往下一層」的「這時」指兩種情況都算，還是只指第二種？第一種（if 切斷計算圖）往下一層為什麼就解決，沒寫。
  R1 「慢在它自己裡面」有兩種讀法：這個 op 本來就要做這麼多運算（往下寫也沒用），或是它的 kernel 寫得不夠好（往下寫才有用）。沒有例子，我分不出是哪一種。

BLOCK [#i1 ¶8]
  我讀到的：CUDA 要你管每個 thread，還要自己把重複用的資料搬進 shared memory、讓 thread 互相等；tile language 改成描述一個 block 拿到哪一段資料、對它做什麼，其餘交給 compiler。例子 vector add 裡，一個 program 用 pid 算出自己負責的 1,024 個位置，一次讀進來、相加、寫回去，不像 CUDA 版一個 thread 只算一個 i。
  靠：這個單位加前文
  R3 「讀取的合併（coalescing，第 2 章）」：第一次出現，只有一個英文詞和章號。合併的是什麼、為什麼要合併，我說不出來。前一句列「CUDA 要你管」的事是每個 thread、搬進 shared memory、同步，沒有這一項；到了「交給 compiler」的清單才多出它。
  R16 主張是「為一整塊 tile 寫」「拿到第幾段資料（一個 tile）」，code3 裡沒有 tile 這個字，對應的是 `BLOCK` 個位置；正文同一段的「一個 block 的工作」「一個 CUDA block」指的卻是 thread block。`BLOCK`（一段資料有幾個元素）和 block（一批 thread）同名，我是自己判斷 code 裡的 `BLOCK` 是 tile 的大小、不是 thread block。
  R15 這一段的「同步」是同一個 block 的 thread 互相等；¶3 的「同步」是 CPU 等 kernel 做完。同一個詞兩件事，只靠「這種同步」的「這種」來分。

BLOCK [#i1 圖6 內容]
  我讀到的：五層由上往下，每往下一層就多一件要自己決定的事：graph compiler 零件，tile language 要寫 kernel 和切 tile，TileLang 再加資料怎麼搬進 shared memory，CUTLASS 再加 layout 和 warp 分工，CUDA C++ 四件全包；時間從幾小時、幾天到幾週。
  靠：這個單位加前文
  R15 「Tile language（Helion、Triton）」和下一列的「明確的 tile（TileLang）」：兩個名字幾乎一樣，卻是不同的兩列。TileLang 是誰做的、是不是也算一種 tile language，圖裡沒寫，我是看它排在另一列才判斷它是別的東西。
  R13 「layout 與 warp 分工」在圖裡沒有解釋，要讀到後面的 ¶11 才知道 layout 是資料怎麼排、warp 分工是誰搬誰算。只看這張圖，第四列和第三欄我只能照字面抄。

BLOCK [#i1 註 n-sass ¶2]
  我讀到的：執行檔裡帶著 PTX，新 GPU 上找不到對應的 SASS 時 driver 會把 PTX 即時編譯，所以舊執行檔還能跑；但新一代才有的指令（例如 Hopper 的 TMA）用不到，要重新編譯。
  靠：我自己的知識
  R9 文章沒說為什麼 JIT 過的 PTX 用不到新指令。JIT 本身就是在新 GPU 上編譯一次，照字面讀，它應該能用上新指令；「重新編譯」和 JIT 差在哪（從原始碼重編、PTX 是舊 compiler 產生的所以裡面沒有那些寫法），這一步沒寫，是我自己補的。

NIT [#i1 ¶6]
  我讀到的：最上層是 torch.compile 這類 graph compiler：你只寫數學，compiler 抓下計算圖，決定哪些運算合成一個 kernel、tile 多大，再產生 Triton 的 kernel。
  靠：這個單位加前文
  R7 ¶1 說「先看最底層的 CUDA……再往上看每一層」，我預期下一層是 CUDA 上面那一層；這裡直接跳到「最上層」，下一個單位才回到中間的 tile language，沒有一句說順序換了。

NIT [#i1 圖1 內容]
  我讀到的：三列時間軸：CPU 配置記憶體、把資料搬到 GPU、發出 vec_add 後立刻往下做別的事，直到要把結果搬回來才等；copy engine 只在兩次搬資料時忙；SM 在 launch 之後跑 kernel，跑完才開始搬回 host。
  靠：這個單位加前文
  R8 圖說寫「cudaMemcpy」，圖裡的標籤是「memcpy H 到 D」「memcpy D 到 H」，名字對不上；H、D 是 host、device 也要自己猜。

NIT [#i1 ¶11]
  我讀到的：CUTLASS 那一層多出來要自己決定的是 layout（資料在 shared memory 和 register 怎麼排）和 warp 分工（哪些 warp 搬、哪些算），兩件都跟著硬體世代走，所以每一代要重做；tile language 把它們交給 compiler，kernel 才能跨廠牌、跨世代。
  靠：這個單位加前文
  R11 「圖上第四列多出來的那一欄」要回圖6 數到第四列（CUTLASS）、再和第三列比哪一欄是新的，才知道在講哪一格；這一段自己沒寫出層名。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i1 ¶8] 一段裡同時有 thread block、program、tile、「一段」、code 裡的 `BLOCK` 五個指「一塊東西」的詞，其中 `BLOCK` 和 block 同名不同物；再加一個沒解釋的 coalescing。
2. [#i1 註 n-l10 表1 列8 ‹一句話›] 一格六個新名詞、兩層包含關係，後面圖3 的右欄（partition 的 scheduler、每個 cycle、lane）全靠這一格。
3. [#i1 註 n-l10 表1 列7 ‹一句話›] 「低於約 206」有標籤（每搬 1 byte 的運算次數），但 206 怎麼來的沒寫；審查包裡只有頻寬 4.8 TB，沒有 peak 的數字，我沒辦法自己驗算這條線。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i1 圖6 說明]「青色是要你自己決定的事。」：圖6 內容已經寫「青色格子表示這一件要你自己決定」，刪掉之後我還是知道青色的意思。
- [#i1 ¶5]「每個 thread 用自己的編號算出位置：i = blockIdx.x × blockDim.x + threadIdx.x。」的前半句：¶4 的開頭已經說「每個 thread 用自己的編號算出要處理哪個元素」，算式在 code1 第一行也有；只留三個變數各是什麼，我沒有少知道一件事。
- [#i1 ¶4]「在 CUDA 裡，你只寫一個 thread 要做的事，再告訴 GPU 要開幾個 thread：」的前半：和同一單位的「為一個 thread 寫」重複；只留「再告訴 GPU 要開幾個 thread」就夠。
