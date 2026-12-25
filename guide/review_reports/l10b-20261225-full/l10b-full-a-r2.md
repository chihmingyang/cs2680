# 可讀性審查：l10b.html（第二輪，只審指定定位）　2026-12-25　審了 2 章 26 個單位
BLOCK 5　NIT 0

BLOCK [#i1 註 n-l10 表1 列14 ‹一句話›]
  我讀到的：KV cache 是每個請求已經算過的每個 token 的 K、V，放在 HBM，產生下一個 token 時讀出來不重算；GQA 讓幾個 head 的 query 共用同一組 K、V，所以要存要讀的 K、V 少幾倍。
  靠：我自己的知識（「query head」是我自己猜成「head 裡算 Q 的那一半」）
  R15 「query head」是新名字。上一列（列13）只說「這件事分成幾組平行做，一組叫一個 head」，一個 head 裡 Q、K、V 都有；這裡突然出現「query head」，我得自己判斷它和「head」是不是同一個東西、還是 head 另外分成 query 的和 K、V 的兩種。沒有一句話把兩個名字接起來。

BLOCK [#i1 圖6 內容]
  我讀到的：五層由上往下，要自己決定的事從零件加到四件：graph compiler 什麼都不用決定，tile language 要寫 kernel 與切 tile，TileLang 再加資料怎麼搬進 shared memory，CUTLASS 再加 layout 與 warp 分工，CUDA C++ 連每個 thread 做什麼都要寫；時間從幾小時、幾天到幾週。
  靠：後面的單位（第三欄的意思要到 ¶11 才知道）
  R3 欄名「layout 與 warp 分工」在圖裡第一次出現，圖裡沒有說 layout 是什麼的排法、warp 分什麼工；說明在後面的 [#i1 ¶11]。讀圖當下這一欄、以及第四列的列名，我只認得字。
  R13 「深紅色標出每一代 GPU 要重做」：為什麼這一層要每一代重做，圖裡沒寫，理由（這兩件照那一代的硬體排）也在 ¶11。

BLOCK [#i1 圖7 內容]
  我讀到的：選層的流程是先 profile，再依序問：時間是不是花在 kernel 之間的空檔（是就用 CUDA Graphs）、慢的 op 有沒有現成 kernel（有就直接用）、是不是只是幾個 op 沒 fuse（是就用 Triton 或 Helion）、GEMM 或 attention 是不是要逼近 peak（是就用 CUTLASS 從頭寫），都不是、而且是不規則的工作才寫 CUDA C++。
  靠：只靠主張、例子對不上
  R16 這一節的主張（[#i1 ¶10]）是「從 graph compiler 開始，某個 op 確定是瓶頸才往下寫」，流程圖裡卻沒有 graph compiler 這一格：四個問題、五個出口裡都指不出「先用 torch.compile」在哪一步。圖說只交代 TileLang 沒畫，沒交代 graph compiler。第三問「只是幾個 op 沒合成一個？」的答案是 Triton 或 Helion，可是 [#i1 ¶7] 才說 fuse 是 graph compiler 的主要工作；我得自己補成「已經用過 compiler、它 fuse 不起來，才手寫」，圖和前文都沒寫這一步。

BLOCK [#i1 註 n-sass ¶1]
  我讀到的：不論從哪一層寫，最後都變成 GPU 實際執行的機器碼 SASS；PTX 是中途的虛擬指令集，可以到載入時再編譯；cuTile 是 NVIDIA 自己的 tile language，不走 PTX。
  靠：後面的單位（「第三條」要看到下面的 code1 才知道是三條編譯路徑的第三條）
  R2 「第三條的 cuTile」：這一句之前沒說有幾條、是什麼的第三條。「三條編譯路徑」這幾個字在後面 code1 的說明才出現，讀到「第三條」時指不出對象。

BLOCK [#i2 ¶16]
  我讀到的：作者的判斷是，晶片裡每個單元各有自己的上限，某一個單元在新一代變快，瓶頸就換到沒變快的那個；所以每一代 GPU 都要重寫 attention kernel，換 GPU 時要先確認 serving engine 用的 attention kernel 支援新的一代。
  靠：我自己的知識（「屋頂」是我照 roofline 的英文字面猜成「這個單元每秒最多能做多少」）
  R10 「每個單元都有自己的屋頂」：「屋頂」被當成一類東西在講，前面沒有定義。審查包裡 roofline 只有一條公式（max(bytes ÷ 頻寬, FLOPs ÷ peak)），沒有一句說哪個東西叫屋頂。
  R2 「這是 roofline 的另一種用法」的「這」：前一段 [#i2 ¶15] 講的是少做 rescale 為什麼結果不變，「這」接不上它；要跳回 [#i2 ¶13] 和圖6（Tensor Core 加倍、exp 沒變）才知道指的是「瓶頸跟著硬體換一個」。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i1 圖7 內容] 流程圖裡找不到 ¶10 說的起點 graph compiler，第三問又和 ¶7「fuse 是 compiler 的工作」對不起來，要自己補一步。
2. [#i2 ¶16] 「這」要跳過 ¶15 回到 ¶13 和圖6 才有對象，「屋頂」沒有定義。
3. [#i2 ¶6] 一段裡第一次出現 S、P、O、softmax 四個名字，加上 prefill 與 decode 兩種形狀（n × n 與 1 × n）；每個都有當場解釋所以過，但要讀兩次才排得出三步各自的輸入輸出。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i1 註 n-l10 ¶1]「這一堂接在〈GPU Basics & Roofline〉後面。」：註的標題和下一句「下面幾個詞是 GPU Basics 講過的」已經說了同一件事，拿掉沒有少知道什麼。
- [#i2 ¶16]「（vLLM、SGLang 這類把 model 跑成線上服務的軟體）」：導讀 ¶1 已經用同樣的字解釋過 serving engine，這裡是重複。
