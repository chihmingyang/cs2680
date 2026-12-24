# l04 triage（兩輪，2026-12-25）
第一輪 BLOCK 7／NIT 3：fix 10。第二輪 BLOCK 5：fix 4、needs-source 1。strict 0。

## 第一輪
- B1 #i2 ¶2｜fix｜寫出兩組題、對照組與改良版各做什麼、停滯是什麼。「多解約 2 倍」改成「解出的題數是對照組的約 2 倍」，小標、題庫節名與題幹一起改。
- B2 #i2 ¶4｜fix｜論文沒有說挑題會放大差距，暗示刪掉。挑題移到 ¶5 當限制；「不能代表整個 SWE-bench Pro」是從挑題規則推的。
- B3 #i5 ¶6｜fix｜先點名兩套規則。
- B4 #i5 ¶14｜fix｜拆成花費（¶14）與時機（¶15）；三種做法是「把舊的對話移出 context」的做法，只有第一種是 compaction。
- B5 #i5 表1 列3｜fix｜見第二輪難讀 3。
- B6 #i5 ¶15（現在的 ¶16）｜fix｜見第二輪 B3。
- B7 #i5 ¶17｜fix｜「由上往下變貴」不成立，整段刪。Cost & Prefix Cache 的連結移到 ¶7。
- N1 #i1 圖3｜fix｜第 10 份標「最低」。
- N2 #i2 圖1｜fix｜SWE-agent 改的是 harness 提供的 tool 介面。
- N3 #i5 圖3｜fix｜拿掉「half-life」。
- 難讀 3 #i5 表2 ‹當下要付什麼›｜fix｜拿回來的那一圈統一寫在引言，四列可以比。
- 可刪 #i2 ¶4 首句、表2 列4「有損又不可逆」｜刪。
- 主 session 排版 表2｜fix｜欄名與格內文字縮短，最後一欄最多三行。

## 第二輪
- B1 #i2 ¶5｜fix｜「prompt token」改「input token」；寫明是 window 20,480 token 那一組（數字在 guide/sources/l04.md）。題庫 k5.3、k5b 一起改。
- B2 #i5 圖3｜fix｜兩列都用 input；aria-label 與題庫一起改。
- B3 #i5 ¶16（兩輪都上榜）｜needs-source｜原文只說 compaction 不是全新的開始、行為可能還在，沒有解釋機制。照這樣寫，並寫明文章沒有解釋；「同一個 agent／新的 agent」的對比刪掉。
- B4 #i5 ¶17（兩輪都上榜）｜fix｜不再說「越前面越…」，改成照在哪一步動手列，差別交給表2。小標改成〈Context 策略的比較：admission 擋、offloading 搬、transformation 刪、compaction 摘要〉。題庫 k14.2、k22.1、k22.2、k22.3、k22.6、k22a、k22b、k22e 一起改。
  連帶：第 4 章圖1 有同一個說法（「越往右，原文越難找回」「照 1 到 4 的順序用」），一起改；#i4 ¶1、¶2 跟著改。
- B5 #i5 表2 列1｜fix｜改成「不適用：擋掉的部分 model 還沒看過」。
- 難讀 3 #i5 表1 列3（兩輪都上榜）｜fix｜格內寫出原因：model 以為 context 快用完就提早收尾。
- 可刪 #i5 ¶15「時機也要挑。」｜刪。
- 主 session l4v-lewis｜fix｜補圖內標題〈改良 harness 在 window 小的時候才有差，放得下就一樣〉。核對：43→72、76→87、31→72；放得下時 102 對 101、101 對 99。
