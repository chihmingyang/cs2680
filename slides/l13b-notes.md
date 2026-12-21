# L13b 的 readings 清單（11/16，沒有 slides）

- 來源：https://cs2680.com/readings/nov-16.html（2026-12-21 讀取）。11/16〈Efficient LLM serving: KV-cache optimization and model architectures〉是學生主講，課程網站只有 readings 頁，沒有公開 slides。
- 篇數：13 篇論文，分四組；另有一頁選讀的背景筆記（Transformers and LLM foundations，https://cs2680.com/notes/transformers.html）。頁面註明「Why read it」摘要是 AI 產生的，清單由講者選；頁面沒有列作者。
- 頁面開頭給的讀法（改寫）：這一講談 KV cache 怎麼長大、各種方法怎麼把它縮小。每一篇都用三個各自獨立的量來看：每個 token 存多少 byte、每生成一個 token 要讀多少 byte、每個 token 的 attention 運算量。一個方法改善其中一個，另外兩個可能不變，也可能變差。
- 用途：這份只有清單；L13b 的事實直接取自各篇原文，讀到哪裡、原文數字記在 `guide/sources/l13b.md`。

## Storing fewer keys and values

1. Fast Transformer Decoding: One Write-Head is All You Need（MQA）· paper · 2019 · https://arxiv.org/abs/1911.02150
2. Training Generalized Multi-Query Transformer Models from Multi-Head Checkpoints（GQA）· paper · 2023 · https://arxiv.org/abs/2305.13245
3. DeepSeek-V2: A Strong, Economical, and Efficient Mixture-of-Experts Language Model（MLA）· paper · 2024 · https://arxiv.org/abs/2405.04434
4. Reducing Transformer Key-Value Cache Size with Cross-Layer Attention（CLA）· paper · 2024 · https://arxiv.org/abs/2405.12981
5. You Only Cache Once: Decoder-Decoder Architectures for Language Models（YOCO）· paper · 2024 · https://arxiv.org/abs/2405.05254

## Sparsity fixed in advance

6. Mistral 7B（SWA）· paper · 2023 · https://arxiv.org/abs/2310.06825

## Removing the sequence-growing state

7. Linear-Time Sequence Modeling with Selective State Spaces（Mamba）· paper · 2023 · https://arxiv.org/abs/2312.00752
8. Kimi Linear: An Expressive, Efficient Attention Architecture · paper · 2025 · https://arxiv.org/abs/2510.26692

## Sparsity built into the model

9. Native Sparse Attention: Hardware-Aligned and Natively Trainable Sparse Attention（NSA）· paper · 2025 · https://arxiv.org/abs/2502.11089
10. Mixture of Block Attention for Long-Context LLMs（MoBA）· paper · 2025 · https://arxiv.org/abs/2502.13189
11. Pushing the Frontier of Open Large Language Models（DeepSeek-V3.2）· paper · 2025 · https://arxiv.org/abs/2512.02556
12. Towards Highly Efficient Million-Token Context Intelligence（DeepSeek-V4）· paper · 2026 · https://arxiv.org/abs/2606.19348
13. The Sparse Frontier: Sparse Attention Trade-offs in Transformer LLMs · paper · 2025 · https://arxiv.org/abs/2504.17768
