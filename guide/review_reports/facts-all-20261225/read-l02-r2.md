# 可讀性審查：l02.html　2026-12-25　審了 5 章 15 個單位
BLOCK 3　NIT 0

BLOCK [#i4 ¶3]
  我讀到的：deny 和 ask 規則不管在哪個 mode 都先算數，allow 多半也是；例如 default 本來會問，allow 清單裡的就不問，bypassPermissions 本來什麼都不問，deny 仍然擋。另外，Edit／Write 改的檔案有快照可以退回，shell 刪的和遠端的動作不行。
  靠：這個單位加前文；但和後面兩處對不起來
  R1 矛盾：這裡（和 [#i4 圖1 內容]）說「ask 規則永遠先於 mode」，照這句，我把 git push 寫進 ask，在哪個 mode 都會停下來問我。可是 [#i4 圖3 內容] 寫 bypassPermissions「全部，都不問你（deny 規則仍然擋）」，只留 deny 一個例外；[#i4 圖3 內容] 寫 dontAsk「讀和 allow 清單，其他拒絕」、[#i4 註 n-modes 表1 列5] 寫「原本要問的一律拒絕」。所以 ask 規則在這兩個 mode 裡是照問、不問、還是拒絕，有兩種讀法。這個單位舉 bypassPermissions 當例子時也只講 deny，沒講 ask。

BLOCK [#i4 ¶11]
  我讀到的：sandbox 有三個漏洞：惡意 repo 能騙 Claude 把指令拿到外面重跑、Windows 原生沒有、只包 shell；第一個要靠 container 或 VM 解決。
  靠：我自己的知識補上的因果
  R9 前一個單位 [#i4 code2 內容] 最後一行才剛說 "allowUnsandboxedCommands": false 就是「不准改到外面重跑」。這裡接著說惡意 repo 可以誘導 Claude 拿到外面重跑，解法卻是 container 或 VM，沒說設了那一行之後這個洞還在不在。兩種讀法：（a）沒設那一行才會發生；（b）設了也擋不住，所以要 container。讀者因此不知道那一行有沒有用。

BLOCK [#i5 code1 內容]
  我讀到的：在別人的 repo 跑 claude -p 有三種寫法：不讀專案設定；--bare 跳過 hook、skill、subagent、.mcp.json 但 env 段照樣生效；只關 hook。
  靠：這個單位加前文，但結論要自己推
  R16 說明寫「三種寫法選一種」，讀起來是三種等效、任選。對回前面要防的兩件事（[#i5 ¶8] hook 直接執行、[#i5 ¶9] env 段改 ANTHROPIC_BASE_URL 把 API key 送走），只有第一種兩件都擋。--bare 的註解說「env 段仍然生效」，也就是 ¶9 那條路還開著，而且同一行還要我先設好 ANTHROPIC_API_KEY；第三種只關 hook，env 和 .mcp.json 都沒提。註解沒有說這個後果，照「選一種」去選第二或第三種的讀者會以為自己安全了。

最難讀的三處（即使都過也要列，依難度排）：
1. [#i5 code1 內容] 三種寫法各擋掉哪一種攻擊，要自己拿註解對回 ¶8、¶9 和圖 3 的 claude -p 那一列。
2. [#i4 code1 內容] deny 那行說腳本自己開檔「要開 sandbox 才擋得住」，但到這裡為止讀者只知道 sandbox 限制「能寫哪些目錄、能連哪些網址」（[#i2 ¶11]），沒說它也管讀；要到表 2 列 1 才知道 sandbox 會照 Read(…) 的 deny 規則擋讀。有寫「這一章後面」，所以沒標 BLOCK。
3. [#i4 code2 內容] allowWrite 的例子放了 /tmp/build，註解是「工作目錄之外還准寫哪裡」；[#i4 ¶7] 剛說暫存目錄預設就准寫，讀者會停下來想 /tmp 算不算暫存目錄。

R18（補充太多、主句找不到）：15 個單位都問過，沒有。[#i2 ¶11] 最接近，但主句「程式一定會執行，但只擋得住比對得到的寫法」在第一句，找得到。

可以刪的句子（最多五句，沒有就寫「沒有」）：
- [#i2 ¶11]「Sandbox 擋的是動作；程式碼改錯了是另一件事，那由 CI 擋：合併前在另一台機器重跑測試，擋的是改錯的程式進到 main，本機已經做完的動作它擋不了。」：這段在講比對不到的寫法要往下一層擋，拿掉 CI 之後論點還是完整的，第 4 章也沒有用到它。
- [#i2 ¶9]「有 paths 的 rule 由 harness 比對檔名後載入，不必等 model 想到；但載入之後它仍是文字，照不照做還是由 model 決定。」：緊接著的表 1 列 2 兩格說的就是這件事。

全部通過的單位不列。
