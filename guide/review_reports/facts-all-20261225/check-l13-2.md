## 過期｜#i7 ¶5（只出現在這一段）
頁面寫：「EAGLE-4（第 5 章 EAGLE 系列的後續版本，draft 是 token tree）的 README 用 SGLang 量過：同時 8 個 request 時 throughput 是不開的 1.91 倍，同時 64 個 request 時 throughput 只剩不開的 1.35 倍，而它已經會隨負載縮小 tree。」
來源說：兩件事。(1) 1.91×、1.35× 是 0.1.0 版的數字，README 現在的表是 2.09×、1.39×（SGLang、4× B300）。(2) 那一組的啟動設定是一次最多跑 32 個 request，送 64 個時有一半在排隊，所以 1.35／1.39 量的是 batch 32。同一份 support matrix 另外量了上限放寬到 512 的情況（0.1.1、預設 tree）：同時 64 個是 1.03×、256 個是 0.74×、512 個是 0.61×。　https://raw.githubusercontent.com/eagle-hq/EAGLE-4/HEAD/README.md 、https://raw.githubusercontent.com/eagle-hq/EAGLE-4/HEAD/docs/support-matrix.md
為什麼不是我看錯：重算 3210.3 ÷ 1536.3 = 2.09、6475.9 ÷ 4654.1 = 1.39、7630.8 ÷ 7402.2 = 1.03、10467.7 ÷ 14104.8 = 0.74。啟動指令裡有 `--max-running-requests 32`，support matrix 也寫 64 個會排進 32 個位置。段落的方向（request 越多賺越少）是對的，錯的是讀者會把 64 當成 batch。
讀者會弄錯什麼：以為 batch 64 開了還有三成五的好處；實際上 64 個真的一起跑時幾乎沒有差，再多就變慢。後一組數字也更能支持這一章的圖（batch 256 是 0.6 倍）。
建議改成：「EAGLE-4（第 5 章 EAGLE 系列的後續版本，draft 是 token tree）的 README 用 SGLang 量過（2026-12 查）：同時 8 個 request 時 throughput 是不開的 2.09 倍，同時 64 個時只剩 1.39 倍，而且那組設定一次最多跑 32 個，其餘在排隊。把上限放寬、讓 64 個真的一起跑，它的量測表是 1.03 倍，256 個時是 0.74 倍，而它已經會隨負載縮小 tree。」量測表連到 support-matrix.md。
把握：高

## 過期｜#i7 ¶8（vLLM 那半句）
頁面寫：「vLLM 的 Adaptive Verification 讓每個 request 猜的一樣長，再各自決定驗前面幾個，省得到 verify，省不到 draft。」
來源說：預設是這樣。但同一頁文件（2026-12-22 版）多了一個 `draft_early_exit`：EAGLE、MTP 這類一次猜一個的 drafter，猜到不划算就提早停，每一步由整個 batch 一起決定；預設關。　https://docs.vllm.ai/en/latest/features/speculative_decoding/adaptive_verification/
為什麼不是我看錯：「每個 request 猜的一樣長」仍然對（整批一起停）；不對的是「省不到 draft」。
讀者會弄錯什麼：以為 vLLM 上 draft 的時間沒有辦法隨負載省，因此換 engine 或不開。
建議改成：「vLLM 的 Adaptive Verification 讓每個 request 各自決定驗前面幾個；猜多長仍然整批一樣（EAGLE、MTP 可以加開 `draft_early_exit`，讓整批提早停）。」
把握：高

## 過頭｜#i6 ¶7（同一個前提也該補在 #i7 ¶8「SGLang 和 TensorRT-LLM 能依 batch 大小換 k」）
頁面寫：「m 該多大，看 verify 還有多少免費位置，也就是看 batch：batch 1 可以用幾十個 node 的 tree，batch 大了要縮成幾個 node 的短鏈。SGLang 把 tree 的深度、每個 node 展開幾個候選、m 開成三個參數」
來源說：這三個參數啟動時就定死。SGLang 會隨負載調的 Adaptive Speculative Decoding 只支援 `--speculative-eagle-topk 1`（也就是 chain），不符合就退回固定的設定。TensorRT-LLM 的 `draft_len_schedule`、`max_concurrency` 也只支援 chain，和 dynamic tree 一起開可能在啟動時就失敗。　https://docs.sglang.io/advanced_features/adaptive_speculative_decoding.html 、https://nvidia.github.io/TensorRT-LLM/features/speculative-decoding.html
為什麼不是我看錯：SGLang 原始碼 adaptive_spec_params.py 也檢查 topk 不等於 1 就不啟用。#i7 ¶8 寫「能依 batch 大小換 k」本身對，但沒有說只限 chain，而第 6 章剛教讀者開 tree。
讀者會弄錯什麼：照第 6 章的範例開 topk 4 的 tree，再照第 7 章加上 adaptive，以為 tree 會隨負載縮小；實際上它不會動，尖峰照樣賠。
建議改成：#i6 ¶7 最後一句改「SGLang 把 tree 的深度、每個 node 展開幾個候選、m 開成三個參數，啟動時就固定，不會跟著 batch 變：」。#i7 ¶8 改「依 2026-12 的文件，SGLang 和 TensorRT-LLM 能依 batch 大小換 k（SGLang 還看最近平均收下幾個），但只限 chain，開 tree 時不能用，而且一批只有一個 k，難猜的 request 要陪著多猜、多驗；」
把握：高

## 過期｜#i6 code1 內容（影響小；同一處的註解另有一個差一）
頁面寫：「python3 -m sglang.launch_server \ …」與「# --speculative-num-draft-tokens m：一輪送去 verify 的 node 數」
來源說：(1) 官方文件的同一個範例現在寫 `sglang serve \ --model …`，其他旗標不變。舊指令還能跑，但會印警告，說建議改用 `sglang serve`。(2) 這個參數數的是一輪送進 target 的 token 數，包含上一輪收下的那 1 個：文件寫 topk = 1 時它會調成 num_steps + 1；原始碼也是先把那個 token 和 draft 接在一起再建 tree。所以 16 是 15 個候選 node，不是 16 個。　https://docs.sglang.io/docs/advanced_features/speculative_decoding 、https://raw.githubusercontent.com/sgl-project/sglang/main/python/sglang/launch_server.py 、https://raw.githubusercontent.com/sgl-project/sglang/main/python/sglang/srt/speculative/eagle_utils.py
為什麼不是我看錯：這一章的 node 數不含上一輪收下的 token（圖1 的 6 個 node 對到 k = 6 的 chain），所以 m 直接寫成 node 數會差 1。
讀者會弄錯什麼：說明寫「節錄自 2026-12 查到的官方文件」，照著去對會對不上；要換成 k = 3 的 chain 時會填 3，應該填 4。
建議改成：第一行改「sglang serve \」；最後一行註解改「# --speculative-num-draft-tokens　m：一輪送去 verify 幾個 token，含上一輪收下的那 1 個」。
把握：高

## 過頭｜#i7 ¶11
頁面寫：「Context 到幾萬個 token 時，一步的時間大半花在讀 KV cache，不是讀 weights，所以論文甚至直接拿 target 當 drafter」
來源說：少了「batch 也大」。KV cache 是每個 request 一份，weights 只有一份。用這一章的 Llama 3 8B（每個 token 128 KiB、weights 16 GB）重算：batch 1、32K 個 token 時 KV cache 只佔讀取量的 21%，拿 target 當 drafter，猜一個 token 要花 verify 的 0.79 倍時間（c ≈ 0.79），一定賠；batch 16 時才是 81%、c ≈ 0.20。MagicDec 4.2 節也說 batch 和 context 不夠大時，讀 weights 的成本會拖累 draft，這時用小 model 當 drafter 比較好；它的實測從 batch 32 開始。　https://arxiv.org/html/2408.11049v5
為什麼不是我看錯：這一節的標題有「大 batch」，¶9 的例子是 batch 16，¶12 也說「大 batch 配長 context」；但 ¶11 自己只給了 context 一個條件，而它正是教讀者怎麼選 drafter 的那一段。
讀者會弄錯什麼：一個人用、context 三萬多個 token 的情況，照這句拿 target 當 drafter，結果比不開慢。
建議改成：「Batch 大、context 又到幾萬個 token 時，一步的時間大半花在讀 KV cache，不是讀 weights，所以論文甚至直接拿 target 當 drafter」
把握：高

## 過頭｜#i8 表1 列2 ‹判斷›
頁面寫：「開，但 k 要能隨負載變；engine 沒有這類功能時保守設 k = 2 左右（上圖 batch 64 時最好的 k）」
來源說：和同一章的圖2、¶5、¶14 不合。用圖2 的算式重算，k = 2 在 batch 16 與 64 都是 1.88 倍，batch 128 是 1.13 倍，大約 147 以上就比不開慢，batch 256 是 0.74 倍（少 26%）。¶5 說「要嘛 k 跟著負載變，要嘛尖峰時關掉」，¶14 說「k 要能跟著負載降到 0，不然尖峰時關掉」；表裡卻給了第三條路，沒有說尖峰多大時它不成立。　重算（α = 0.8、c = 0.15、Llama 3 8B、H200）
為什麼不是我看錯：括號有寫「batch 64 時最好」，但這一列的情況是「負載時高時低」，導讀的例子就是 16 到 256。
讀者會弄錯什麼：導讀那個團隊會照表設 k = 2，以為是保守的安全值，白天尖峰仍然慢兩成六。
建議改成：「開，但 k 要能隨負載變；engine 沒有這類功能時看尖峰：尖峰的 batch 在 64 上下，設 k = 2 左右；到 256 這麼大，k = 2 也比不開慢，尖峰時要關掉」
把握：高

## 過頭｜#i8 表1 列3 ‹Workload›
頁面寫：「長時間滿載，目標是整台的 throughput」→「關掉用 model 猜的 drafter」
來源說：「滿載」不等於 compute-bound。Engine 常常是 GPU 記憶體先放滿，batch 停在幾十個，還沒過 ridge point。同一頁的資料就是反例：圖2 的 batch 64、k = 2，整台 throughput 是不開的 1.88 倍；第 5 章的表裡 EAGLE-3 在 batch 64 是 1.38 倍，Meta 的 production 大 batch 是 1.4 到 2.0 倍。vLLM 的方法表在高 QPS、看 throughput 的那一欄，也給 EAGLE 與 MTP「medium to high gain」。　https://docs.vllm.ai/en/latest/features/speculative_decoding/ 、本頁第 5 章表1、重算
為什麼不是我看錯：「依據」欄有寫 compute-bound 時，前提在，但寫在第三欄；讀者是拿第一欄找自己的情況。
讀者會弄錯什麼：batch 停在 64 的滿載 server 照表關掉，放棄四成上下的 throughput。
建議改成：Workload 欄改「長時間滿載、batch 大到過了 ridge point，目標是整台的 throughput」；其他兩欄不動。
把握：中

## 錯｜#i9 表3 列2 ‹做法›
頁面寫：「Draft token 和 target 的選擇夠接近就收，例如近義的字」，方法欄寫 LANTERN。
來源說：LANTERN 是給產生圖片的 autoregressive model 用的。它放寬的是圖像 token：在 latent space 裡相近的圖像 token 可以互換，所以把相近的那幾個機率加在一起判斷。論文沒有拿它處理文字的近義字。課程筆記（slides/l13-notes.md 184 行）原本就寫「或相鄰的 image token」，頁面漏了這一半。　https://arxiv.org/abs/2410.03355
為什麼不是我看錯：表前面寫了方法名沒有逐篇核對，但這一列把例子和方法名放在一起，讀起來就是 LANTERN 收近義的字。
讀者會弄錯什麼：想在文字的 LLM 上收近義字的人去找 LANTERN，找到的是圖片產生的方法，用不上。
建議改成：做法欄改「Draft token 和 target 的選擇夠接近就收，例如產生圖片的 model 裡，看起來幾乎一樣的兩個圖像 token」；方法欄不動。
把握：高

## 過期｜#i9 表1 列14 ‹年›（和 l13-1 報的 #i5 那一條是同一件事，一起改）
頁面寫：「Cursor 的 speculative edits、OpenAI 的 Predicted Outputs｜2024｜呼叫端提供預期的輸出當 draft」
來源說：OpenAI 的文件現在寫，還支援 `prediction` 參數的只剩 gpt-4o、gpt-4o-mini、gpt-4.1、gpt-4.1-mini，全部 2027-01-14 停用；範例只給既有的程式用，新的應用請改看 latency optimization。Cursor 那半句沒有問題。　https://developers.openai.com/api/docs/guides/predicted-outputs
為什麼不是我看錯：做法的描述對，年份也對；過期的是「現在可以用」這個印象。
讀者會弄錯什麼：把它當成現在可以選的 API 功能，寫進新的程式，三週後就不能用。
建議改成：「呼叫端提供預期的輸出當 draft（Predicted Outputs 只剩幾個舊 model 支援，2027-01-14 停用）」
把握：高

## 重開過的來源
https://raw.githubusercontent.com/eagle-hq/EAGLE-4/HEAD/README.md　表已更新：SGLang 1／8／64 是 3.42×、2.09×、1.39×（0.1.1 的量測）
https://raw.githubusercontent.com/eagle-hq/EAGLE-4/HEAD/docs/support-matrix.md　1.91×／1.35× 是 0.1.0；64 那組 running cap 32；cap 512 時 64／256／512 是 1.03×／0.74×／0.61×；0.1.2 的 quick-start 指令是 0.80×／0.37×／0.32×
https://raw.githubusercontent.com/eagle-hq/EAGLE-4/HEAD/docs/architecture.md　每一輪依量到的成本定 tree 的深度與 verify 寬度；寬度含 root
https://docs.sglang.io/docs/advanced_features/speculative_decoding　範例改用 sglang serve；三個參數都不設或都設；topk = 1 時 draft tokens 調成 num_steps + 1
https://docs.sglang.io/advanced_features/adaptive_speculative_decoding.html　只支援 EAGLE／EAGLE3 且 topk = 1；依 batch 區間與平均收下的長度換 k
https://raw.githubusercontent.com/sgl-project/sglang/main/python/sglang/launch_server.py　舊指令仍支援，會印警告建議 sglang serve
https://nvidia.github.io/TensorRT-LLM/features/speculative-decoding.html　draft_len_schedule、max_concurrency 只支援 chain，依 batch 大小換長度
https://docs.vllm.ai/en/latest/features/speculative_decoding/　方法表：高 QPS 時 EAGLE／MTP 是 medium to high；Dynamic SD 給起伏的 QPS
https://docs.vllm.ai/en/latest/features/speculative_decoding/adaptive_verification/　2026-12-22 版；多了 draft_early_exit；KV cache 每步只讀一次，和 draft 數無關
https://docs.vllm.ai/en/latest/features/speculative_decoding/dynamic_speculative_decoding/　依同時的 request 數查表，整批一個 K，可以設 0
https://arxiv.org/html/2406.14066v1 、https://arxiv.org/html/2406.14066　v1（SmartSpec）3.2×；v3（TurboSpec，2025-07-27）3.16×，8 QPS 時自動關；goodput 含 bonus token
https://arxiv.org/html/2408.11049v5　Table 3(c) 十二個數字全對；budget 512、γ = 2、8×A100；4.2 節寫小 batch 時小 model 當 drafter 較好
https://arxiv.org/html/2506.20675　只有 v1；2–3x、1.5x、39%／54%、5%、7–14% 都對；single-batch
https://arxiv.org/abs/2505.19645　MoESD v4（2026-02-16）：中等 batch 時 MoE 開 speculation 比 dense 更賺，支持 #i7 ¶16 的推論；想引可以引，不改也對
https://arxiv.org/html/2607.05147　只有 v1；60–85% 是 V4-Flash，V4-Pro 是 57–78%
https://arxiv.org/html/2406.16858　v2；信心 >0.95 的 token 收下約 0.98；value 連乘後取前 m 個
https://arxiv.org/abs/2410.03355　LANTERN：visual autoregressive model，latent space 相近的 token 可互換
https://arxiv.org/abs/2506.19830　Lookahead Reasoning：以推理步驟為單位，語意對就收，不對由 target 重寫（原本沒核對過，現在對過摘要）
https://arxiv.org/abs/2602.16052　MoE-Spec：驗證時每層限制 expert 數
https://arxiv.org/html/2501.19309 、https://arxiv.org/abs/2504.20039　Judge Decoding：標準規則與 judge 任一個收就收；AutoJudge：小 classifier 判斷不一致的 token 能不能收
https://arxiv.org/html/2401.10774 、https://arxiv.org/html/2211.17192　typical acceptance；附錄 A.5 lenience
https://arxiv.org/html/2412.19437 、https://arxiv.org/html/2602.06036　MTP 85–90%、1.8 倍；DFlash v2（2026-05-28）over 6x
https://arxiv.org/abs/2310.08461 、2404.16710 、2410.06916 、2401.15077 、2503.01840 、2311.08252 、2411.04975 、2305.09781 、2402.12374 、2504.07891　摘要與最新版本都對過，〈查閱〉的說法沒有要改的
https://developers.openai.com/api/docs/guides/predicted-outputs　支援的 model 只剩四個舊的，2027-01-14 停用
https://cursor.com/blog/instant-apply　2024-05-14；speculative edits、約 13 倍
