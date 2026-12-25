# 可讀性審查：l10b.html　2026-12-25　審了 5 章 8 個單位
BLOCK 1　NIT 0

BLOCK [#i3 ¶6]
  我讀到的：FlashInfer 把工作平均切給固定數量的 block，grid 大小固定，所以放得進只收固定形狀的 CUDA Graph。FlashAttention 也能處理長短不一的請求和散開的頁，所以 vLLM、SGLang 看 GPU 決定：Blackwell 用 FlashInfer，Hopper 先選 FlashAttention。
  靠：我自己的知識（我補了「兩個都能用，所以比的是在那一代 GPU 上誰比較快」）
  R9 最後一句的「所以」少一步：前面只說兩個 kernel 都處理得了，推得出「兩個都可以選」，推不出「看 GPU 選」。文章沒說換一代 GPU 是什麼變了，才讓 Blackwell 和 Hopper 的選擇相反。
  附帶：[#i1 ¶12] 把兩者的分工寫成「attention 有 FlashAttention，請求長短不一的 attention 有 FlashInfer」，照請求長短分；這裡改成照 GPU 分。照 [#i1 ¶12] 選，Hopper 上請求長短不一時會選 FlashInfer，和這裡「先選 FlashAttention」不同。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i3 ¶6] 「所以都看 GPU 選」接不上前一句。
2. [#i4 ¶2] 一段裡連著三件事（漏洞、reward hacking、物理下限），用三個冒號串起來；主句是第一句，找得到，沒有報 R18。
3. [#i1 ¶9] CuTe 只說是「NVIDIA 的 kernel 語言」，和 CUDA、CUTLASS 的關係、在五層裡的哪一層都沒說；是附帶的一句，不影響 Helion 是什麼。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i5 圖4 說明]「GB200 NVL72 一櫃 120 kW，是一般機櫃的 8 倍（深紅）。」：圖裡已經寫了 120 kW、8 倍，也標了深紅。

全部通過的單位不列。
