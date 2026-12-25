# L15 改 red_missing 7.1 的紅字句之後的審查（2026-12-25，只審第 7 章）

改的句子（7.1 後一段的紅字）：「harness 和 serving 都在自己手上的團隊，不必等標準，先讓 harness 把 session ID 傳給 serving 層（第 3 章的做法）。」紅字不再靠「第 3 章那個」；對回第 3 章「先做最便宜的那一步，讓每個 request 帶一個 session ID」。章號移到 `<strong>` 外面的括號。

第一輪：BLOCK 4（都不在改的句子上）。fix 3、strict 1。
- [#i7 ¶1] R2 前半、後半｜fix｜「整門課的前半」。
- [#i7 ¶7] R16｜fix｜補「現成的數字也會誤導」，兩個例子對得上。
- [#i7 ¶8] R1 重送對 prefix cache｜fix｜改成 prefix cache 讓重送的部分不必重算、單價比較低，但重送沒有消失（對回同章表的「重用做過的事」一列）。
- [#i7 表2 列4 agent 層] R3／R2｜第一輪只改「先猜結果往下做」，subagent 判 strict（格子連到那一堂）；第二輪又標，見下。
- 可以刪：¶6「把整門課收成六句話，」刪；¶2 那一句留（小標後唯一的正文，指回第 1 章）。

第二輪：BLOCK 1。fix 1；修完沒有再審。
- [#i7 表2 列4 agent 層]（兩輪都標、兩輪最難讀第 1）｜fix｜三個做法各寫主詞：subagent 是主 agent 另外開出來分工的 agent；model 在同一步一起發出幾個互相獨立的 tool call；agent 這一層先猜 model 的下一個動作、先跑起來，等 model 決定了再比對。後兩句照 Cost Levers & Latency〈tool call scheduling〉〈Speculation〉的寫法。
- NIT [#i7 ¶8]「它」｜修（「重送沒有消失」）。[#i7 ¶3]、[#i7 ¶6]｜不改。
- 最難讀 [#i7 ¶3]、[#i7 ¶7]（各只上榜一次）｜不修。

兩輪後還剩的 BLOCK：無。紅字：原本那一處，範圍改成新句（29 個單位）。
