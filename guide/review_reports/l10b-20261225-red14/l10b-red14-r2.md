# 可讀性審查：l10b.html（第二輪，只審指定定位）　2026-12-25　審了 1 章 7 個單位
BLOCK 4　NIT 0

定位對應：第一輪的「一個 warp 的 32 個 thread 跑同一串指令」「SM 切成四個 partition」現在都在 [#i1 註 n-l10 表1 列8 ‹一句話›]（列名：SIMT、lane、partition）；現在的列7 是 Memory-bound、compute-bound，內容對不上第一輪讀到的，沒有審。

BLOCK [#i1 ¶3]
  我讀到的：launch 不等 kernel，所以 kernel 的錯誤要到下一個會等 kernel 做完的呼叫才報，報的位置不是出錯的那一行；計時也要等到這種呼叫之後才停，不然只量到 CPU 送出 launch 的時間。
  靠：這個單位加前文
  R15 「發指令的時間」：同一個動作在 ¶2 叫「發 launch」，圖1 叫「發出 kernel」，這裡叫「發指令」；而表1 列8 的「發哪個 warp 的指令」是 warp scheduler 發給 warp 的指令，是另一件事。我得自己判斷這裡的「發指令」是 CPU 發 launch，不是 scheduler 發指令。

BLOCK [#i1 ¶8]
  我讀到的：CUDA 要你管每個 thread，重複用的資料還要自己搬進 shared memory、讓同一個 block 的 thread 互相等；tile language 改成描述一個 program（對到一個 CUDA block）拿到哪一段資料、對它做什麼，其餘交給 compiler。例子裡 code1 是一個 thread 算出一個 i、加一個元素，code3 是一個 program 用 pid 算出 offs 這 1,024 個位置、一次 load、相加、store 一整段。
  靠：這個單位加前文
  R3 「讀取的合併（coalescing，第 2 章）」第一次出現，沒說合併的是什麼、為什麼要合併。前半句列 CUDA 要自己管的事只有每個 thread、shared memory、同步三樣，沒有這一樣，所以我也對不回它在 CUDA 那邊是什麼工。

BLOCK [#i1 圖6 內容]
  我讀到的：五個抽象層由上往下，四件要決定的事；graph compiler 一件都不必決定，每往下一層多一件（寫 kernel 與切 tile、資料怎麼搬進 shared memory、layout 與 warp 分工、每個 thread 做什麼），寫一個 op 的時間從幾小時、幾天到幾週，第四層每一代 GPU 要重做。
  靠：後面的單位
  R3／R13 「layout 與 warp 分工」是第三欄的欄名，也是第四列的列名，圖裡沒說 layout 指什麼、warp 分什麼工；要讀到後面的 ¶11 才知道。只看圖，我說不出第四列多出來要決定的是什麼，也看不出為什麼這一列「每一代 GPU 要重做」。

BLOCK [#i1 註 n-sass ¶2]
  我讀到的：執行檔裡包了 SASS 和 PTX，新 GPU 上找不到符合的 SASS 時，driver 把 PTX 即時編譯，所以舊執行檔還能跑；但新一代才有的指令（例如 Hopper 的 TMA）這樣跑用不到。
  靠：我自己的知識
  R9 文章沒說為什麼 PTX 在新 GPU 上 JIT 過之後還是用不到新指令。code1 寫的是「把 PTX 即時編譯」成這顆 GPU 的 SASS，照這句讀，JIT 出來的就該是新 GPU 的指令；「但」後面的限制少了一步。
  R2 「重新編譯」有兩種讀法：¶1 說 PTX「可以在載入時再編譯」，JIT 本身也是再編譯一次；這裡的「重新編譯」應該是指從原始碼重編，但句子沒說從哪裡編、由誰編。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i1 註 n-sass ¶2] 前半句說 JIT 讓舊執行檔能跑，後半句說新指令要「重新編譯」，兩種編譯分不開，也沒說 JIT 為什麼用不到新指令。
2. [#i1 圖6 內容] 「layout 與 warp 分工」佔一欄又是一列的名字，圖裡沒有解釋，要等 ¶11。
3. [#i1 ¶8] 一段裡「同步」換了意思（¶3 是 CPU 等 kernel，這裡是 block 裡的 thread 互相等，靠「這種同步」分開），又多一個沒解釋的「讀取的合併（coalescing）」。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- 沒有
