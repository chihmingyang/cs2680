# l12 修正紀錄（2026-12-25）

兩份共 17 條（l12-1 八條、l12-2 九條），全部改。每條都重開原始來源，算例用 python 重算；vLLM 以 v0.34.0 為準。這一頁沒有題庫。沒有增減 `<p>`、`<li>`、`<tr>`、圖、表。

| 定位 | 改／不改 | 改成什麼（或為什麼不改） | 覆核看了哪個網址 |
|---|---|---|---|
| #i4 表2 列2、¶14、圖6、¶15、¶16（prefill 漏算 n² 項） | 改 | 照 Inference Basics 第 4 章的式子補 attention：11.5 改 18.5 s；3.7%／15%／60% 改 2.3%／9%／37%；長條 15.5／61.8／247.4 改 9.6／38.3／153.3；¶16 改成 prompt 越長比例越小；¶14 的連結改指 l09 #i4-1 | `docs/l09.html` 第 4 章、https://arxiv.org/html/2401.09670 ；python 重算 |
| #i4 ¶15、¶17（搬 KV 加在第一、二個字之間） | 改 | 加在 TTFT：vLLM 這類 engine 等 KV 搬完才從 decode pool 串流；補 Splitwise 逐層先搬 | https://docs.vllm.ai/en/v0.34.0/features/disagg_prefill/ 、vLLM v0.34.0 的 toy_proxy_server.py、https://docs.nvidia.com/dynamo/latest/kubernetes/disaggregated-serving/overview 、https://arxiv.org/html/2311.18677 |
| #i4 ¶7（切塊只重讀 KV） | 改 | Weights 也要重讀，小到讀 weights 比算還久時 prefill 明顯變慢；25% 那組數字只寫進來源紀錄 | https://arxiv.org/html/2403.02310 ；python 試算 |
| #i4 ¶18（出自 DistServe） | 改 | 2023 年底到 2024 年初由幾篇論文各自提出；補 vLLM 仍標 experimental | https://arxiv.org/abs/2311.18677 、https://arxiv.org/html/2401.09670 、https://haoailab.com/blogs/distserve-retro/ |
| #i4 ¶5（由 Sarathi-Serve 提出） | 改 | 切塊出自 SARATHI（2023），Sarathi-Serve 加上 token budget | https://arxiv.org/abs/2308.16369 、https://arxiv.org/html/2403.02310 |
| #i4 ¶12（三台只能 1 對 2） | 改 | 單位從機器改成 GPU、放得下幾份 model；#i4 ¶10 與〈回到開頭〉的「一組機器」一起改 | https://arxiv.org/html/2401.09670 4.2 節 |
| #i1 ¶4（每一步讀整份 weights） | 改 | 補 MoE 例外的半句與連結；前情表那一列不改（連到的那一節講的是 Llama） | `docs/l09.html` 第 5 章 |
| #i2 ¶13（goodput 數 token） | 改 | 照主線決定用 DistServe 的定義（每張 GPU 每秒幾個 request），寫明和 throughput 單位不同；¶14 的 0 照樣成立，不動 | https://arxiv.org/html/2401.09670 、vLLM v0.34.0 的 benchmarks/serve.py |
| #i7 表2 列3 ‹SGLang› | 改 | 填 `--mem-fraction-static`；表裡不再有「—」，¶6 解釋它的那句刪掉 | https://docs.sglang.io/docs/advanced_features/server_arguments |
| #i5 表1 列1、圖2、¶5，#i6 圖2、表1 列1、¶18（block 16） | 改 | 兩張表寫 64（標 v0.34.0）、20 MiB；圖改「實際一塊放得更多」，¶5 刪掉數字，¶18 改「幾十個」 | https://github.com/vllm-project/vllm/releases/tag/v0.34.0 、v0.33.0／v0.34.0／v0.35.0 的 config/cache.py |
| #i5 ¶11、#i7 表2 列3 ‹vLLM›（調高 gpu-memory-utilization） | 改 | v0.34.0 起 NVIDIA、AMD 上通常不用設，設了反而可能變少；更早的版本才調高 | https://docs.vllm.ai/en/v0.34.0/configuration/optimization/ |
| #i5 ¶10、code1（舊的 WARNING） | 改 | 改成統計 log 的 `Preemptions` 欄；格式照程式碼，數字是舉例 | vLLM v0.34.0 的 metrics/loggers.py、core/sched/scheduler.py |
| #i6 表1 列2、#i7 表2 列4（不拿它排順序） | 改 | 加「預設」，參數表補 `--cache-aware-admission-window` | https://docs.vllm.ai/en/v0.34.0/cli/serve/ |
| #i5 ¶7（n 個回答共用 block） | 改 | 照主線補半句，放在圖後面的 ¶8（不插在主句和圖中間）：現在的 vLLM 拆成 n 個 request、只共用填滿的 block；¶7 與圖3 不動 | vLLM v0.34.0 的 parallel_sampling.py、kv_cache_utils.py |
| #i5 ¶11（指標名稱） | 改 | `vllm:num_preemptions_total` | vLLM v0.34.0 的 kv_cache_watermark.sh、https://docs.vllm.ai/en/v0.34.0/usage/metrics/ |
| #i5 ¶11（等於白算） | 改 | 已經被別人蓋掉的部分要重算；圖4 不動 | vLLM v0.34.0 的 stats.py、scheduler.py、block_pool.py |
| #i6 ¶19（一個 client 不必處理） | 改 | 只有 client 之間的公平不必處理；開頭少見的 request 一樣可能排不到，要看 TTFT 的 P99 | https://arxiv.org/html/2312.07104v2 |

順路改的：頁面上 vLLM v0.14.1、v0.8.5 的文件連結都換成 v0.34.0（內容重讀過，撐得住原本的句子）。

圖6、#i5 圖2、#i6 圖2 和改過的四張表、log 都截圖看過，沒有疊字或超出框。表2 列2 的式子原本一行放不下，改成分三行。

## 改到的單位

#i1 ¶4
#i2 ¶13
#i4 ¶5
#i4 ¶7
#i4 ¶9（只換連結）
#i4 ¶10
#i4 ¶12
#i4 表2 列2
#i4 ¶14
#i4 圖6 內容
#i4 ¶15
#i4 ¶16
#i4 ¶17
#i4 ¶18
#i5 圖2（圖上的字）
#i5 表1 列1 ‹PagedAttention›
#i5 ¶5
#i5 ¶8
#i5 ¶10
#i5 code1
#i5 ¶11
#i6 ¶11（只換連結）
#i6 圖2（圖上的字）
#i6 表1 列1 ‹Block hash（vLLM）›
#i6 表1 列2 ‹Block hash（vLLM）›
#i6 ¶18
#i6 ¶19
#i7 ¶6
#i7 表2 列3
#i7 表2 列4 ‹vLLM›
〈回到開頭〉Scheduling 那一條（機器改 GPU）

## 改了題意的題

沒有（這一頁沒有題庫）。

## 別頁也要改

- `docs/l01-more.html` #i7-3：「DistServe（OSDI 2024）提出把兩段拆到不同的 GPU」。Splitwise 早兩個月（2023-11-30），可改成「DistServe、Splitwise 這幾篇論文」；影響小。
- Goodput：L7、L7b、L9 都沒有用這個詞。L13 用的是另一個定義，頁上已經註明；L15 寫「達到延遲要求的完成量」，和這一頁一致。都不用改。

## 要主線決定

沒有。
