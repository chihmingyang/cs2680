# L14 slides 逐頁筆記

- 來源：https://cs2680.com/slides/13_llm_serving_quantization.pdf（2026-11-30，Model Quantization for LLM Serving，Juncheng Yang）
- 頁數：75（PDF 檢視器的頁數，封面 = 1；投影片右下角印的頁碼和 PDF 順序在某幾段差 1）
- 整理：2026-12-20，WebFetch 分四段（1–22、23–41、42–61、62–75）逐頁整理，再用三次較窄的 prompt 補問頁碼索引、沒有文字的頁、幾頁數字；內容是 paraphrase，不是原文
- 用途：寫文章時取事實。v7 的文章不寫頁碼，這裡的頁碼只供對照。

註：
- p.23、34、42、43、47–49、55、56、65 沒有可擷取的文字（圖或動畫的 build），補問一次仍讀不到。p.55–56 推測是 QAT／low-precision training 的圖，p.47–49 推測是 outlier 的 build。
- 23–46 之間，四次 WebFetch 回的頁碼互相差 1（section divider「Model Quantization」有一次算 p.22、一次算 p.24）。下面的頁碼以分段抓的結果為準，這一段可能有 ±1 的誤差；總頁數 75 是索引那一次數到的。
- 數字抽壞、查原論文補的：p.31 NF4 的 bpw（QLoRA）、p.38 RTN 的 output error（自己算）、p.40 五個 perplexity 與標籤的對應（AWQ Table 1）、p.50 outlier 門檻（LLM.int8()）、p.52 SmoothQuant 的 s 公式（SmoothQuant 式 4）。查到的值記在 `guide/sources/l14.md`，這裡在該頁標〔補〕。
- p.72 的 FP4 1.6× 和頁面自己的公式（p = 0.6、k = 4 → 1.82×）對不上；slide 的長條另外畫了 scaling overhead 變大，但沒有給數字。

=== Page 1 ===
Cover. "Modern AI Systems: Agents and System Optimizations," Juncheng Yang. Lecture: Model Quantization for LLM Serving. Harvard MaDSys · course.agentic-system.org.

=== Page 2 ===
Logistics (poster sessions, feedback bonus). Course-internal; not used.

=== Page 3 ===
Grade question ("Will I get an A / pass?"). Course-internal; not used.

=== Page 4 ===
Plan for today: number formats; model quantization (post-training, quantization-aware and low-precision training); KV-cache quantization; real-world deployment with GGUF and llama.cpp.

=== Page 5 ===
Section divider: "Why quantize?"

=== Page 6 ===
Title: 4-bit weights fit a 70B model on one GPU. Weight memory for Llama-3-70B by bits per weight: FP32 32 bits = 280 GB; BF16/FP16 16 bits = 140 GB; FP8/INT8 8 bits = 70 GB; 6 bits = 52.5 GB; FP4/INT4 4 bits = 35.0 GB; INT3 = 26.3 GB; INT2 = 17.5 GB.
[Figure: bar chart of weight memory (GB) at each bit width; 4-bit fits on one GPU.]

=== Page 7 ===
Title: Fewer bits per weight speed up decoding. "Decode ceiling at batch 1, Llama-3-70B on 4.8 TB/s of HBM, tokens/s": BF16 ~34 tok/s, FP8 ~69 tok/s, INT4 ~137 tok/s. Decode is memory-bound: at small batch the GPU waits on HBM, not on math. No explicit formula on the slide (it is bandwidth ÷ weight bytes).
[Figure: bar chart of tokens/s ceiling by precision.]

=== Page 8 ===
Title: Lower precision unlocks more compute. Peak dense TFLOPS — H200: FP32 67, BF16 989, FP8 1,979, FP4 not supported. B200: FP32 75, BF16 2,250, FP8 4,500, FP4 9,000. No source footnote.
[Figure: grouped bar chart.]

=== Page 9 ===
Section divider: "Number Formats."

=== Page 10 ===
Title: b bits give 2^b even steps. Table: INT64 indices and offsets; INT32 INT8-matmul accumulator; INT16 INT8×INT8 products; INT8 weights and activations; INT4 weights only. Example: two's-complement INT8 bit weights; range −128..127.

=== Page 11 ===
Title: Floats split bits into sign, exponent and mantissa. Sign 1 bit; exponent (E bits) sets range as a power of 2; mantissa (M bits) sets precision as fraction bits after an implied leading 1. value = (−1)^S × 2^(exponent − bias) × 1.M. Example FP8 E4M3, bias 7: bits 0 | 1001 | 010 = 1.25 × 2^2 = 5.0.

=== Page 12 ===
Title: Formats split bits between range and precision. Table (S/E/M, max magnitude, use): FP32 1/8/23, ~3.4e38, reference and accumulation; FP16 1/5/10, 65,504, fine precision but narrow range; BF16 1/8/7, ~3.4e38, default 16-bit; FP8 E4M3 1/4/3, ±448, weights and activations; FP8 E5M2 1/5/2, ±57,344, gradients (range); HiF8 1/tapered, ±32,768, Huawei Ascend, training and inference. Takeaway: deep learning needs range more than precision.

=== Page 13 ===
Title: HiF8: range and precision shift per value. A variable-width "dot" prefix code sets the exponent width, so exponent range and mantissa width change with the value. Examples: 1.5 × 2^0 = 1.5; 1.5 × 2^1 = 3; 1.5 × 2^8 = 384. Source: Ascend HiFloat8 format.
[Figure: table of HiF8 bit patterns and decoded values.]

=== Page 14 ===
Title: Decoding one HiF8 byte. Example: sign 0, dot "10", exponent "100", mantissa "10" → +1.5 × 2^−4 = 0.09375 (inferred). Leading 1s of mantissa and of each exponent range are hidden.

=== Page 15 ===
Title: Block scales confine outliers. FP4 (E2M1) has 15 representable values: 0, ±0.5, ±1, ±1.5, ±2, ±3, ±4, ±6. Example with 8 values (0.3, ?, 0.7, 0.4, 1.2, ?, 0.5, 2.0 — some values/signs not legible; the outlier is not legible): with one scale per tensor the outlier forces the scale up and 5 small values round to 0; with one scale per block the outlier only affects its own block and 1 value rounds to 0. Source: Microscaling Data Formats for Deep Learning.

=== Page 16 ===
Title: MX and NVFP4 share one scale per block. Table: MXFP8 8.25 bits, elements 1/4/3, ±448 × scale, OCP MX; MXFP4 4.25 bits, elements 1/2/1, ±6 × scale, OCP MX, 32-element blocks with E8M0 scale; NVFP4 4.5 bits, elements 1/2/1, ±6 × scale, Blackwell, 16-element blocks with E4M3 scale. 4 + 8/32 = 4.25; 4 + 8/16 = 4.5.

=== Page 17 ===
Title: Formats differ in how they space values. Integers: evenly spaced, cheap integer math, fixed range. Floating point: gap grows with magnitude; FP8 and HiF8 trade mantissa bits for exponent bits. Block scales: MXFP4 one scale per 32 values, NVFP4 per 16, DeepSeek-V3 uses 128-wide tiles.
[Figure: number-line diagrams of the three grids.]

=== Page 18 ===
Title: Notations. W4A16 = 4-bit weights, 16-bit activations. W4A8KV4 = 8-bit activations and 4-bit KV cache. g128 = one scale per group of 128 weights. bpw = bits per weight including scale overhead. Worked question: W4A16 g128 with an FP16 scale per group = 4 + 16/128 = 4.125 bpw.
[Figure: activations × weights = output; KV cache grows one row per token.]

=== Page 19 ===
Section divider: "Measuring Quantization Quality."

=== Page 20 ===
Title: Local errors are cheap first checks. Weight error: how far rounding and clipping moved the weights; sanity check only; ignores which weights matter. Layer reconstruction error: output difference of quantized vs. original layer on the same activations; use it to find sensitive layers; GPTQ minimizes this. Ref: GPTQ.

=== Page 21 ===
Title: Detect with perplexity, decide with tasks. Perplexity: probability given to the actual next tokens; detects changes quickly; aggregate only. KL divergence: change in the full next-token distribution vs. the original; 0 = identical. Task success: passed/attempted on real tasks with the same harness and budget; use it to decide whether to deploy. Ref: llama.cpp perplexity README.

=== Page 22 ===
Section divider: "Model Quantization."

=== Page 23 ===
(no extractable text)

=== Page 24–25 ===
Title: Weights, activations and KV cache differ. Diagram of one transformer layer at one decode step: x → W_QKV → Attention → W_O → W_up/W_down → y, K and V written to the KV cache. Grey parts stay in BF16/FP32 (softmax, norms, accumulators). Weights: fixed after training, quantized once offline; why: shrink the model. Activations: new every token, quantized at runtime; why: low-bit GEMMs need both inputs in low bit. KV cache: grows with context, read every decode step; why: fit more tokens.

=== Page 26 ===
Title: Each target relieves a different bottleneck. Weight-only (W4A16-style): memory-bound decode; GPTQ, AWQ, QuIP#. Weights + activations (W8A8-style): compute-bound prefill; SmoothQuant, LLM.int8(), QServe. KV cache: long-context memory; KIVI, KVQuant. Training state (optimizer, gradients): training memory; QLoRA, DeepSeek-V3, Nemotron 3 Super.

=== Page 27 ===
Title: Three types of post-training quantization (PTQ); cost rises left to right. Data-free: round W to Q(W), minimize weight error; seconds to minutes; RTN, NF4, HQQ, HIGGS. Calibration-based: small input set X, minimize output error WX vs Q(W)X; minutes; GPTQ, AWQ. Learning-based: W and X, block-wise loss with gradient steps; hours; OmniQuant, SpinQuant.

=== Page 28 ===
Title: Data-free PTQ needs only the weights. Pick a grid and scales, minimize weight error. Four ways to pick the grid: RTN on a uniform grid (baseline); NF4 for bell-shaped weights; HQQ for robust fitting under outliers; HIGGS rotates first for heavy-tailed weights.

=== Page 29 ===
Title: Round-to-nearest breaks on outliers. Two uniform grids: symmetric (absmax), Δ = max|w| / (2^(b−1) − 1); asymmetric (min-max with zero point z), Δ = (max − min) / (2^b − 1). Example (b = 4): without an outlier max|w| = 0.4 and the grid is fine; add one weight at 2.4 to the same group and the grid stretches so small weights round to zero. Fixes: smaller groups, clipping, or a better grid. Legend: w weight, b bits, Δ step size, q stored integer, z zero point, Ŵ rebuilt weight. Illustrative; cites LLM.int8().
[Figure: number line; one outlier stretches the grid.]

=== Page 30 ===
Title: NF4 puts levels where weights cluster. Same 16 codes as other 4-bit formats, placed differently: uniform INT4 (equal spacing), FP4 (dense near 0), NF4 (equal probability mass under a normal distribution of weights ÷ absmax). Source: QLoRA.

=== Page 31 ===
Title: NF4 stores each weight as a 4-bit index. Example: 4 of the 64 weights in a block, absmax c = 0.60. Legible: w = 0.31 → 0.517 → nearest level 0.5626 → rebuilt 0.338; w = 0.60 → 1.000 → level 1.0000 → rebuilt 0.600. Indices 13, 6, 15, 1; packed two per byte (1101 0110, 1111 0001). Double quantization: the per-block scales are themselves quantized (bit figures not legible). 〔補，QLoRA：block 64、一個 FP32 scale = 32/64 = 0.5 bit／參數；double quantization 把 256 個 scale 再量化成 8-bit 加一個 FP32 常數 = 8/64 + 32/(64·256) = 0.127 bit／參數。〕

=== Page 32 ===
Title: HQQ makes quantization robust to outliers (Half-Quadratic Quantization). Asymmetric quantizer: round(W/Δ + z), dequantize Δ(W_q − z). ℓ2 reconstruction error is dominated by outliers; HQQ minimizes a sparsity-promoting ℓp norm (0 < p < 1), non-convex; half-quadratic splitting solves it without gradient descent. Δ fixed from group min/max, only z is fit. HQQ+ for 1–2 bits adds LoRA adapters. Advanced.

=== Page 33 ===
Title: HIGGS rotates weights before rounding. Offline per weight group: random signs + Hadamard matrix R to mix channels, then snap to an MSE-optimal codebook for N(0,1) in 1–4 dims. Inference: Y = Wx = (WR)(Rᵀx); store Q(WR), apply fast Hadamard to x on the fly. Cites the "Linearity Theorem" paper and QuIP#. Advanced; skim.

=== Page 34 ===
(no extractable text)

=== Page 35 ===
Title: Rotation smooths out outliers. One-hot spike x = M·e_k in n dims. Hadamard R has entries ±1/√n (½ for n = 4), preserves the norm; the spike becomes ±M/√n in every entry ("incoherence"). Output unchanged because RRᵀ = I. Source: QuaRot.

=== Page 36 ===
Title: From weight-space to output-space quantization. Data-free (RTN, NF4, HQQ): minimize ‖W − Ŵ‖²; every weight error counts equally; needs only W. Calibration-based (GPTQ, AWQ): minimize ‖WX − ŴX‖² on sample inputs X; error counts only where X is active; needs sample data and forward passes. Example: two weights each rounded by 0.1; w1 has input x1 = 10 → squared cost 1; w2 has x2 = 1 → 0.01. A large input makes the same rounding cost 100× more.

=== Page 37 ===
Title: Input scale sets each weight's cost. For one output row with N sample inputs: y = wᵀX; rounding changes the row by δw; squared output error = δwᵀ H δw with H = 2XXᵀ. Weight-space error is the special case H = I.

=== Page 38 ===
Title: GPTQ cancels rounding error as it goes. Quantize one weight at a time, left to right, push each weight's error onto the remaining weights. Example: x1 ≈ x2, grid {0, 0.5, 1}, w1 = 0.7, w2 = 0.2. RTN → 0.5, 0 (error garbled). GPTQ → 0.5, 0.5, error +0.1. 〔補，自己算：x1 = x2 = 1 時原輸出 0.9；RTN 0.5 → 誤差 −0.4；GPTQ 1.0 → 誤差 +0.1。〕

=== Page 39 ===
Title: The Hessian sets where error goes. H_jj = 2Σ x_nj²: how strongly input j drives the output; H_jq: how much inputs q and j move together. Round weight q, error e_q; adjust remaining weights through the inverse Hessian. Example: x1 ≈ x2 → correction δ2 = e1 = 0.2. Uncorrelated inputs → no correction → GPTQ reduces to RTN. Advanced.

=== Page 40 ===
Title: Salient weights follow large activations. Which 1% of channels to keep in FP16? OPT-6.7B, INT3 g128, WikiText-2 perplexity: FP16 10.9; INT3 RTN 23.5; +1% FP16 by activation 11.4; by weight 22.4; random 24.2 (pairing inferred from text order). 〔補，AWQ Table 1：OPT-6.7B FP16 10.86、RTN 23.54、1% by activation 11.39、by weight 22.37、random 24.23，對應正確。〕 Key points: a few weights matter (top 0.1–1%); find them by activation magnitude |x|; protect them by scaling the channel up before quantizing, no mixed precision.

=== Page 41 ===
Title: AWQ scales salient channels instead of keeping FP16. W·diag(s) and diag(s)⁻¹·X, s > 1 on salient channels. A salient weight's rounding error is still within half a step but meets x/s instead of x. Stays uniform INT4; 1/s folds into the previous op; no mixed-precision kernels.

=== Page 42–43 ===
(no extractable text)

=== Page 44 ===
Title: AWQ per-layer scale search (optional). Per layer, on a small calibration set: measure s_X = average |x| per input channel (example 8, 1, 0.5); try s = s_X^α over a grid of α (α = 0 → (1,1,1) = RTN; α = 0.5 → (2.8, 1, 0.7); α = 1 → (8, 1, 0.5)); quantize, run X, keep the lowest output error. 1-D search: no gradients, no Hessian, does not overfit the calibration set. Zero runtime cost.

=== Page 45 ===
Title: From weight-only to weight + activation. W4A16: weights stored INT4, dequantized to BF16, BF16 × BF16 matmul; saves memory and bandwidth, matmul still at BF16 speed; helps small-batch decode (memory-bound). W8A8: weights INT8, activations quantized to INT8 at runtime; INT8 × INT8 accumulates in INT32, rescale by s_w·s_x; INT8 tensor cores ~2× BF16 throughput; helps prefill and large batches (compute-bound).

=== Page 46 ===
Title: Naïve 8-bit quantization does not work. Activations X: tokens × hidden dims. Token t1: 0.8, ?, 40, 0.3, ?, 1.1 → INT8 codes 3, −4, 127, 1, −2, 3 with one per-tensor scale set by max|X| = 40. Outliers appear above 6.7B parameters, in every layer, up to 20× larger than typical values; about 6 hidden dims model-wide; in about 75% of tokens. Fix: keep those dims in 16-bit, quantize the rest to INT8 (LLM.int8()).

=== Page 47–49 ===
(no extractable text)

=== Page 50 ===
Title: LLM.int8() routes outlier channels to FP16. Outlier set O = input channels whose max |X| exceeds a threshold (number not legible 〔補，LLM.int8()：magnitude ≥ 6〕). FP16 path: W[:, O] × X[O, :]; INT8 path: the rest, over 99.9% of values; output = sum. Cost: O changes per input, split happens at inference time; saves memory, does not speed up the matmul.

=== Page 51 ===
Title: SmoothQuant moves difficulty into weights. X is hard to quantize (outlier channels), W is easy; move part of the scale from X into W. W·X = (W × s)·(X ÷ s). Free at runtime: ÷s folds into the preceding LayerNorm, ×s applied to W offline.

=== Page 52 ===
Title: Per-channel scales balance X and W. X̂ = X·diag(s)⁻¹, Ŵ = W·diag(s). s_j from activation and weight ranges with exponent α = 0.5 (formula garbled 〔補，SmoothQuant 式 4：s_j = max|X_j|^α ÷ max|W_j|^(1−α)〕). Example: activations 1.3, 1.2, 40, 1.0, 0.9, 1.1; weights all 0.1; s_3 = 20 → spike 40 becomes 2.0, "about 6× the rest, not 35×"; the weight on that channel becomes 2.00.

=== Page 53 ===
Title: Rotation spreads an outlier across channels. QuaRot and SpinQuant multiply W and X by a Hadamard (or other orthogonal) matrix R, then quantize. Example: token with one spike, max 8× the rest; after a normalized 4×4 Hadamard → (5.5, 3.5, 3.5, 3.5), max 1.6× the rest. Output unchanged: WX = (WR)(RᵀX). Cost: RᵀX at runtime; WR offline.

=== Page 54 ===
Title: Hadamard rotations cost only n log n. Fast Walsh–Hadamard transform: stages of paired adds/subtracts. n = 4096: ~16.8M multiply-adds for a general rotation vs. ~49k additions. Advanced.

=== Page 55–56 ===
(no extractable text; presumably QAT / low-precision training figures)

=== Page 57 ===
Title: Quantization spans a compute and data spectrum. Columns (less → more compute and data): data-free PTQ, calibrated PTQ, optimized PTQ, QAT and fine-tuning, low-precision pretraining. Rows (three merged cells each): primary goal — fast compression of a trained model / recover accuracy at 4-bit and below / faster, cheaper pretraining with less memory; what is quantized — weights, optionally activations, after training / rounded to 4-bit, then computed in BF16 / real low-bit GEMMs, gradients included; training speed — no training, short calibration pass / equal to or slower than BF16 / faster than BF16 on supported GPUs.

=== Page 58 ===
Section divider: "KV-cache Quantization."

=== Page 59 ===
Title: The KV cache dominates long-context memory. KV bytes = 2 (K and V) × layers × KV heads × head dim × tokens × bytes per value. Llama-3-70B: 2 × 80 × 8 × 128 × 2 bytes (BF16) = 320 KiB per token. 8 sequences at 32k context = 80 GiB, more than the 65 GiB of FP8 weights.
[Figure: KV cache per sequence at 128k tokens: BF16 ≈ 40 GiB, FP8 ≈ 20, INT4 ≈ 10, INT2 ≈ 5.]

=== Page 60 ===
Title: FP8 and rotation simplify KV quantization. FP8 (E4M3) halves BF16 with one scale: scale = amax / 448, per tensor or per head; divide, cast to FP8, multiply by the scale on read. Only 4 exponent bits, so values must be scaled down before the cast. Rotation: Q·Kᵀ = (QR)(KR)ᵀ; rotate before quantizing, spreads outliers across channels. Sources: FP8 Formats for Deep Learning; QuaRot.

=== Page 61 ===
Title: Keys and values quantize differently. Naive per-token quantization breaks below 8 bits. Keys: per channel (outlier channels persist across tokens). Values: per token (no fixed outlier channels; each new token gets its own scale). Source: KIVI.

=== Page 62 ===
Title: Streaming keys need a fix. Per-channel key ranges shift as tokens are appended. KIVI: keep the newest R tokens in an FP16 buffer; when it fills, quantize it per channel as one group (2-bit). KVQuant: quantize keys before RoPE, apply RoPE after dequantizing (RoPE mixes channel pairs and smears outliers).

=== Page 63 ===
Section divider: "Quantization in the Real World: GGUF and llama.cpp." GGUF is one of the most widely adopted quantized model formats.

=== Page 64 ===
Title: GGUF packs a model into one file. Weights, tokenizer, config in one binary. Layout: header (magic, version, counts) → metadata (typed key-value pairs) → tensor info (name, shape, quant type, offset) → tensor data (aligned quantized weights). Typed metadata: new fields without breaking old readers; aligned data can be mmap'd, near-instant startup; one file runs on llama.cpp, Ollama, LM Studio, CPU/GPU/both. Source: GGUF (ggml docs).

=== Page 65 ===
(no extractable text)

=== Page 66 ===
Title: GGUF has four quant families. Legacy (Q4_0, Q8_0): 32 weights share one FP16 scale. K-quants (Q4_K_M, Q6_K): 256-weight super-blocks, sub-block scales also quantized. I-quants (IQ2_XXS, IQ4_NL): non-uniform grids and codebooks, tuned with imatrix. Specialized (TQ1_0, MXFP4): ternary or FP4 grids for BitNet and MoE models. _S/_M/_L: how many sensitive tensors (attention output, FFN down, embeddings, output head) get more bits.

=== Page 67 ===
Title: K-quants quantize the scales too. 256-weight super-block keeps FP16 d and dmin (one pair per super-block); sub-blocks store low-bit scale s and min m (6-bit in Q4_K). w ≈ d·s·q − dmin·m (formula partly garbled). Symmetric types drop the min term. Source: llama.cpp k-quants PR.

=== Page 68 ===
Title: I-quants place levels where weights cluster. Below 4 bits evenly spaced levels waste precision. Non-linear 4-bit (IQ4_NL, IQ4_XS): 16-value table denser near zero; IQ4_NL uses Q4_0's layout (32 weights, FP16 scale), IQ4_XS adds super-blocks with 6-bit scales. Vector codebooks (IQ2_*, IQ3_*): weights quantized in groups (8; 4 for IQ3) against a fixed table of patterns; store the index; signs stored separately.

=== Page 69 ===
Title: An importance matrix (imatrix) weights the error. Calibration pass used with K- and I-quants: run calibration text through the unquantized model, each input column gets an importance weight from activation magnitudes, quantizer minimizes importance-weighted error. Zero runtime cost (dropped after quantizing). Matters most below 4 bits (Q2_K, Q3_K, IQ1–IQ3); little gain at Q6_K.

=== Page 70 ===
Title: Trend and state-of-the-art. Bits per weight: BF16 (16) → 8-bit → 4-bit. 8-bit costs almost no accuracy; FP8 is near-lossless and the default for the KV cache. Hardware supports block-scaled FP natively (MXFP, NVFP4: one scale per 16 or 32 values). Training moved FP16 → FP8 → FP4 with a few sensitive layers kept in BF16.

=== Page 71 ===
Title: Caveats: simulated kernels and hidden bits mislead. Simulated quantization: quantize, dequantize, FP16 matmul — measures accuracy only; memory and speed unchanged. Real kernel: stores low-bit weights, low-bit kernel — measures latency and memory; many accuracy papers never measure these. Bit accounting: one FP16 scale per 128-weight group = 0.125 bpw; a zero point doubles it to 0.25; codebooks and outlier storage add more; papers count inconsistently, worst at 2–3 bits. Example: 4 + 0.125 + 0.125 = 4.25 bits.

=== Page 72 ===
Title: Caveats: halving bits does not halve step time. S = 1 / (1 − p + p/k); only the GEMM share p gets k× faster. "Illustrative step time, 60% in GEMMs": BF16 1.0×; FP8 1.4× (ideal 2×); FP4 1.6× (ideal 4×). Costs that do not shrink: communication between GPUs (often BF16), non-GEMM ops (softmax, norms, activations; memory-bound, BF16), scaling overhead (computing scales, quantizing inputs, finer groups add kernels). No per-segment numbers.

=== Page 73 ===
Title: Summary: key ideas in quantization. Reduce rounding error (GPTQ, AutoRound); better grid (NF4, QuIP#); low-rank fix (LoRC, LQER); retrain (QAT, PV-Tuning); tame outliers by keeping them in higher precision (LLM.int8(), SpQR); equivalent scaling (SmoothQuant, AWQ); rotation (QuaRot, SpinQuant); prevent outliers in training (Smooth-SwiGLU).

=== Page 74 ===
Summary: agenda recap.

=== Page 75 ===
Next class: Systems for agents.

TOTAL PAGES: 75

## Readings（https://cs2680.com/readings/nov-30.html，2026-12-20 讀；49 篇，頁面沒有標必讀／選讀）

Number formats
1. Mixed Precision Training, 2017 — https://arxiv.org/abs/1710.03740
2. FP8 Formats for Deep Learning, 2022 — https://arxiv.org/abs/2209.05433
3. Ascend HiFloat8 Format for Deep Learning (HiF8), 2024 — https://arxiv.org/abs/2409.16626
4. Microscaling Data Formats for Deep Learning (MX), 2023 — https://arxiv.org/abs/2310.10537
5. INT vs FP: A Comprehensive Study of Fine-Grained Low-bit Quantization Formats, 2025 — https://arxiv.org/abs/2510.25602
6. Microscaling FP4: Bridging the Gap Between Promise and Performance, 2025 — https://arxiv.org/abs/2509.23202

Outliers, and why naive INT8 fails
7. LLM.int8(), 2022 — https://arxiv.org/abs/2208.07339
8. SmoothQuant, 2022 — https://arxiv.org/abs/2211.10438
9. ZeroQuant, 2022 — https://arxiv.org/abs/2206.01861
10. SpQR, 2023 — https://arxiv.org/abs/2306.03078

Post-training weight quantization
11. GPTQ, 2022 — https://arxiv.org/abs/2210.17323
12. AWQ, 2023 — https://arxiv.org/abs/2306.00978
13. OmniQuant, 2023 — https://arxiv.org/abs/2308.13137
14. SqueezeLLM, 2023 — https://arxiv.org/abs/2306.07629
15. HQQ (Half-Quadratic Quantization), 2023, blog — https://dropbox.github.io/hqq_blog/
16. AutoRound, 2023 — https://arxiv.org/abs/2309.05516
17. LoRC (ZeroQuant-V2), 2023 — https://arxiv.org/abs/2303.08302
18. LQER, 2024 — https://arxiv.org/abs/2402.02446

Quantizing the KV cache
19. KIVI, 2024 — https://arxiv.org/abs/2402.02750
20. KVQuant, 2024 — https://arxiv.org/abs/2401.18079
21. ZipCache, 2024 — https://arxiv.org/abs/2405.14256

Serving a quantized model at speed
22. QServe, 2024 — https://arxiv.org/abs/2405.04532
23. Atom, 2023 — https://arxiv.org/abs/2310.19102
24. SageAttention3, 2025 — https://arxiv.org/abs/2505.11594
25. Tilus, 2025 — https://arxiv.org/abs/2504.12984
26. GGUF (ggml), 2023, docs — https://github.com/ggml-org/ggml/blob/master/docs/gguf.md

Quantized fine-tuning
27. QLoRA, 2023 — https://arxiv.org/abs/2305.14314
28. PV-Tuning, 2024 — https://arxiv.org/abs/2405.14852

Low-precision training
29. DeepSeek-V3 Technical Report (FP8 training), 2024 — https://arxiv.org/abs/2412.19437
30. Scaling FP8 training to trillion-token LLMs (Smooth-SwiGLU), 2024 — https://arxiv.org/abs/2409.12517
31. Nemotron 3 Super, 2026 — https://arxiv.org/abs/2604.12374

The extreme end: 4-bit, 2-bit, ternary
32. The Era of 1-bit LLMs (BitNet b1.58), 2024 — https://arxiv.org/abs/2402.17764
33. BitNet b1.58 2B4T Technical Report, 2025 — https://arxiv.org/abs/2504.12285
34. ParetoQ, 2025 — https://arxiv.org/abs/2502.02631
35. Quartet: Native FP4 Training Can Be Optimal for LLMs, 2025 — https://arxiv.org/abs/2505.14669
36. Pretraining LLMs with NVFP4, 2025 — https://arxiv.org/abs/2509.25149
37. Stable FP4 Training via Transposition-Invariant Block Quantization, 2026 — https://arxiv.org/abs/2607.24953

What a bit costs beyond perplexity
38. Reliability Scaling Laws for Quantized LLMs, 2026 — https://arxiv.org/abs/2607.10855
39. Silent Failures in Quantized LLM Reasoning, 2026 — https://arxiv.org/abs/2607.09999

Rotations to help quantization
40. QuIP#, 2024 — https://arxiv.org/abs/2402.04396
41. QuaRot, 2024 — https://arxiv.org/abs/2404.00456
42. SpinQuant, 2024 — https://arxiv.org/abs/2405.16406
43. Block Rotation is All You Need for MXFP4 Quantization, 2025 — https://arxiv.org/abs/2511.04214
44. HIGGS (Pushing the Limits of LLM Quantization via the Linearity Theorem), 2024 — https://arxiv.org/abs/2411.17525

Pruning, sparsity, and cheaper architectures
45. SparseGPT, 2023 — https://arxiv.org/abs/2301.00774
46. Wanda, 2023 — https://arxiv.org/abs/2306.11695
47. LLM-Pruner, 2023 — https://arxiv.org/abs/2305.11627
48. ProxSparse, 2025 — https://arxiv.org/abs/2502.00258
49. Benchmarking Real Inference Acceleration of LLM Pruning (Beyond FLOPs), 2026 — https://arxiv.org/abs/2606.09080
