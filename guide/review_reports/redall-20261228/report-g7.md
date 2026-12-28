# g7：l13b、l14（i6 除外）、l15 i2 i3 i4 i6 i7 i8

## l13b

- i1 大致通：只有 attention 運算量那一節，念出來不知道在講 prefill。
- i2 大致通：GQA、MLA、CLA 都接得下去；YOCO 只有結論，講不出為什麼。
- i3 大致通：第三節的「其餘的層」沒有前文。
- i4 大致通：第一節沒說「大小不變」的是 state 還是 KV cache。
- i5 通。
- i6 大致通：只有「有兩件事要先做」沒說是哪兩件。
- i7（查閱）不通：整章唯一的紅字是讀表的說明，只有半句。

[l13b i1-4] A｜時間改花在運算，卡的是算力｜prefill 卻替 prompt 的全部 token 一起算，運算多得多，所以時間改花在運算，卡的是算力｜往前包住主詞和原因
[l13b i2-4] A｜Prefill 省得最多｜Prefill 省得最多：prompt 的 token 只要跑完下半，那一列 global KV 就有了，上半只替要輸出的 token 跑｜往後包住原因
[l13b i3-3] A｜其餘的層照舊讀全部的 token，叫 global 層，負責遠處｜一部分的層用很小的 window，叫 local 層；其餘的層照舊讀全部的 token，叫 global 層，負責遠處｜小標講兩種層，紅字原本只有一種
[l13b i4-1] A（要改字）｜大小永遠不變，個別的那一筆卻讀不回來了｜state 的大小永遠不變，個別的那一筆卻讀不回來了｜小標有兩個東西，補上主詞；往前包到「State 像…」超過 45 字
[l13b i6-1] A（要改字）｜換 model 之前，有兩件不必換 model 的事要先做｜換 model 之前，先做兩件不必換 model 的事：試 FP8 的 KV cache、確認 prefix cache 有沒有命中｜講出是哪兩件；同一節的第一處紅字沒動
[l13b i7-2] A｜只算跟著 context 成長的部分｜只算跟著 context 成長的部分，表上最大的是 320 KiB，最小的不到 1 KiB｜補完整句，撐住小標的「差兩個數量級以上」

## l14

- i1 通。
- i2 通：2.4 沒有紅字，小標自己已經把重點講完。
- i3 通。
- i4 通：4.1 的兩處紅字只隔一個句號，兩句都講得出口，沒動。
- i5 大致通：KL divergence 那句缺主詞。
- i7 大致通：「兩種名字」指不到，simulated quantization 沒說是什麼。
- i8（查閱）通：沒有紅字，三個小標都講完了。

[l14 i5-2] A（要改字）｜每個 token 的差距都算正的，不會抵消，所以比 perplexity 敏感｜每個 token 的差距都算正的，不會抵消，所以 KL divergence 比 perplexity 敏感｜小標有兩個指標，補上主詞
[l14 i7-1] A（要改字）｜兩種名字上的數字都不是實際的平均 bit 數（bpw）｜W4A16 和 Q4_K_M 這兩種名字上的數字，都不是實際的平均 bit 數（bpw）｜小標列了四個記號，講出是哪兩種
[l14 i7-4] A｜記憶體和速度都和沒量化一樣｜很多量化的論文用的是 simulated quantization：把 weights 量化之後馬上還原成 16 bit，再照一般的 16 bit model 跑｜原句缺主詞；改標機制，結論由機制和小標的「沒有量速度」接得出來。「比較兩篇論文之前先對齊 bpw」留著

## l15

- i2 大致通：2.2 說要講代價，紅字卻只講解法；2.4 不知道是誰要「看得到」。
- i3 通。
- i4 大致通：4.1 和小標同一句話；4.3 小標講 TTL，紅字跳到別的事。
- i6 通。
- i7 通。
- i8（查閱）通。

[l15 i2-2] C｜router 要把兩件事放進同一個比較裡｜加一處：只顧 affinity，這種熱門的開頭會把一台 replica 變成 hotspot，queue 越排越長；原句留著｜小標講的是代價；只顧 load 的那一半 2.1 的紅字講過
[l15 i2-4] A｜看得到 context 的開頭或 session，不能只看 load；黏住的那台 replica 太忙時有出口｜前面加一處：以 session 為單位，router 要認得出上一個 turn 跑在哪一台；原句留著｜先給主詞 router，也回答小標的「單位」
[l15 i4-1] B｜LRU 常常先丟正在等 tool 的 session 的 KV cache｜LRU 只看多久沒用，不看會不會回來，所以離開的聊天使用者和正在等 tool 的 agent，在它眼裡沒有差別｜小標已經講了結果，改標原因
[l15 i4-3] C｜先確認 engine 分得出「等 tool 的 session」與「結束的 session」｜加一處：做法是替這份 KV cache 訂一個 TTL（time to live，保留期限）：TTL 之內 keep；過了 TTL 還沒回來，改成 swap 或 discard；原句留著｜先講小標說的 TTL，再講要先確認的事

## 檢查

- 三個 picks 檔試跑都沒有 FAIL。
- text-g7.json 四條的 old 在各自的檔案裡都只出現一次，新的紅字 20 到 28 字。
- 在記憶體裡把 picks 和改字一起套上，三堂都沒有超過 250 字的間隔，也沒有超過處數的小節。
