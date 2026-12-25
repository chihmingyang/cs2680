# l00 查證結果：不是 OK 的

## 錯｜#i2 ¶2（greedy「永遠得到同一個輸出」）
頁面寫：最直接的挑法是每次都拿機率最高的 token，叫 greedy。這樣挑，同一個輸入永遠得到同一個輸出，文字卻容易卡住
來源說：temperature 設 0（也就是 greedy）時，官方文件仍說 "the results will not be fully deterministic"。Thinking Machines 用 temperature 0 把同一個問題問 1,000 次，得到 80 種不同的回答，原因是一起算的 request 數一變，浮點數的誤差跟著變。　https://platform.claude.com/docs/en/about-claude/glossary.md 、https://thinkingmachines.ai/blog/defeating-nondeterminism-in-llm-inference/
為什麼不是我看錯：理論上（只看數學）greedy 確實是固定的，但頁面寫的是「永遠」，而且這一堂講的是真的在跑的服務。站內另外兩處寫的也相反：Inference Basics〈Temperature 0 的 nondeterminism〉、Systems Overview〈LLM 功能的測試〉那一章的表。
讀者會弄錯什麼：以為請工程師把 temperature 調到 0，同一個問題就保證每次同一個答案，於是測一次就放行。
建議改成：這樣挑沒有抽籤，理論上同一個輸入會得到同一個輸出（實際的服務不保證：計算有極小的誤差，兩個 token 的機率很接近時，會挑到不同的），文字卻容易卡住
把握：高

## 過期｜#i4 ¶6（prefix cache 的收費）
頁面寫：重用的那一段常見的收費是原價的一成
來源說：2026-12-25 的官方定價，新的主力 model 多半是原價的半成（0.05 倍）：Claude Opus 5.5／5.6、Sonnet 5.5／5.6，OpenAI 的 GPT-6.3 Astra、GPT-6.2 Sol、GPT-6.1 Terra 等，Gemini 4 系列也寫 95% 折扣。Claude Fable 5.2 是 0.025 倍。一成的還有 Claude Haiku 5.5、GPT-6 Luna 和較舊的 model。　https://platform.claude.com/docs/en/about-claude/pricing.md 、https://developers.openai.com/api/docs/guides/prompt-caching 、https://ai.google.dev/gemini-api/docs/pricing.md.txt
為什麼不是我看錯：一成沒有消失，OpenAI 的文件還說它的多數 model 是一成；但三家現在的主力 model 都已經低於一成，只寫一成會高估一倍。Cost & Prefix Cache 的單價註也已經列出 0.05×。
讀者會弄錯什麼：拿一成去估重送對話的費用，用新的主力 model 時會高估約一倍。
建議改成：重用的那一段常見的收費是原價的半成到一成
把握：高

## 過頭｜#tldr ¶1（同一個說法還出現在：#tldr ¶3、#i1 ¶10）
頁面寫：它記得這段對話前面說過的話，開一段新對話就全忘了。（¶3：開一段新對話，程式送的只有新的那一段，前面的它就看不到了；#i1 ¶10：產品的「記憶」功能，是服務把另外存下來的筆記放進新的 context）
來源說：Claude 的記憶在個人方案（含免費版）"on by default"，會把聊天中的內容存下來，新對話自動取用；付費方案還能搜尋舊對話。ChatGPT 的記憶來源也包含過去的對話，不只另外存的筆記。　https://support.claude.com/en/articles/11817273 、https://help.openai.com/en/articles/8590148-memory-faq
為什麼不是我看錯：model 本身 stateless 沒有錯，#i1 ¶10 也提到記憶功能。但導讀點名 ChatGPT、Claude，說的是「你看過的現象」，而現在預設的產品常常不是這樣；¶10 又把來源說成只有筆記。
讀者會弄錯什麼：以為開新對話就是從零開始，前一段講過的客戶資料或錯誤的前提不會再出現；其實要關掉記憶，或用無痕／臨時對話。
建議改成：¶1「它記得這段對話前面說過的話，開一段新對話，沒有開「記憶」功能的話就全忘了。」；#i1 ¶10「產品的「記憶」功能，是服務把另外存下來的筆記，或從舊對話找出來的內容，放進新的 context（Agent Memory）；有的助手預設就開著。」
把握：高

## 過頭｜#i3 ¶6（同一個說法還出現在：#i3 ¶7）
頁面寫：等第一個字，看 input 多長。……／等整段出完，看 output 多長。……要快，請它答短一點，比把問題改短有用。
來源說：會先思考再回答的 model，在答案的第一個字之前先產生一段思考，也是一步一個 token；OpenAI 的文件說這段少則幾百、多則幾萬個 token，並為此另外講「第一個看得到的 token」要等多久。Claude 的文件也說思考在回答之前。　https://developers.openai.com/api/docs/guides/reasoning 、https://platform.claude.com/docs/en/build-with-claude/thinking.md
為什麼不是我看錯：TTFT 照定義（model 的第一個 token）沒有錯，沒開思考時這兩條也成立，ChatGPT 預設也是 Instant。但整堂沒有提到思考，而這兩條是給使用者照著做的建議；ChatGPT、Claude 都有思考的選項，也會自動用上。
讀者會弄錯什麼：開著思考、等了三十秒才看到第一個字，以為是自己貼的東西太長而去刪 input，或叫它答短一點；真正有用的是把思考調低。
建議改成：¶6 句尾加「助手開了思考模式時例外：model 會先寫一段思考，也是一步一個 token，寫完才出答案，這時等的主要是思考。」；¶7「要快，請它答短一點，或把思考調低，比把問題改短有用。」
把握：高

## 過頭｜#i1 ¶11（同一個說法還出現在：#i1 圖3 圖例「重送的舊內容：model 每一次都從頭讀」、#i3 ¶6「對話拖長了，每一則的第一個字也等得久」）
頁面寫：model 每一次都從頭讀，要算的 token 越來越多。
來源說：開頭和上一次相同的部分可以重用，不必重算；OpenAI 對支援的 model 預設就開，並特別建議多輪對話靠它省下重算和等待。　https://developers.openai.com/api/docs/guides/prompt-caching
為什麼不是我看錯：「整段重送」沒有錯，錯在「每一次都從頭讀」。同一頁的 #i4 ¶6 說開頭一字不差時「這一段就不必再算，只要 prefill 後面新增的部分」，兩處相反。第 4 章補正了逐 token 重算（#i4 ¶2），沒有回頭補正這一句。「越來越貴」仍成立：重用的部分還是要付一點錢，KV cache 也照樣佔記憶體。
讀者會弄錯什麼：以為長對話每一則的等待都跟著整段長度增加，為了快而一直開新對話、重貼一次背景；接著聊時重算的可能只有新的那一則，重貼反而要整份重算。
建議改成：#i1 ¶11「model 每一次都要處理整串，token 越來越多（服務可以重用上一次算過的部分，見第 4 章）。」；圖例「重送的舊內容：每一次都要再送一遍」；#i3 ¶6「所以對話拖長了，每一則的第一個字也等得久，除非服務重用上一次算過的部分（第 4 章的 prefix cache）」
把握：中

## 過頭｜#i1 ¶8（整段對話「每一次都整串送進去」）
頁面寫：它把到目前為止的整段對話（你的每一則、model 的每一則）接成一串，每一次都整串送進去。……它的長度上限叫 context window。
來源說：對話接近 context window 的上限時，Claude 的服務會先把前面的訊息濃縮成摘要，再繼續聊（要開 code execution）。　https://support.claude.com/en/articles/11647753-how-do-usage-and-length-limits-work
為什麼不是我看錯：一般長度的對話確實整串重送。但這一段接著就介紹長度上限，沒有說超過會怎樣，照字面讀是「再長也整串送」。ChatGPT 超過上限時怎麼處理，這次沒有找到官方說明，所以只寫「有的服務」。
讀者會弄錯什麼：在很長的對話裡，以為最前面交代的要求 model 還逐字看得到；其實可能只剩摘要，重要的要求要再講一次。
建議改成：在「它的長度上限叫 context window」後面接：「；對話長到接近上限時，有的服務會先把前面的內容換成摘要，之後送的就不是原文了」
把握：中

## 過頭｜#i1 ¶12（「你沒有放進 context 的……今天的新聞，它讀不到」）
頁面寫：你沒有放進 context 的公司文件、今天的新聞，它讀不到。
來源說：放東西進 context 的不只使用者。ChatGPT 會在問題需要時自動上網查，再根據查到的內容回答。　https://help.openai.com/en/articles/9237897-chatgpt-search
為什麼不是我看錯：「只知道訓練讀過的，和 context 裡有的」是對的，問題只在主詞「你」。服務或工具放進去的，model 一樣讀得到。
讀者會弄錯什麼：以為助手一定不知道今天的新聞、要自己貼；或以為自己沒貼的公司文件它一定讀不到，忘了已經連上的雲端硬碟或信箱。
建議改成：沒有放進 context 的公司文件、今天的新聞，它讀不到；助手能回答今天的新聞，是服務先上網查，把結果放進了 context。
把握：中

## 過頭｜#i6 ¶3（batch 1 → 32 的 16 倍與一半）
頁面寫：Systems Overview 用一個 80 億個參數的 model 估過：batch size 從 1 加到 32，整張 GPU 每秒產出的 token 變成約 16 倍，每個 request 自己的速度掉到約一半
來源說：數字重算對得上（1,543 ÷ 97 ＝ 15.9；48 ÷ 97 ＝ 0.49），但前提是每個 request 的 context 只有 4K token。同一條算式換成這一頁第 4 章用的 4 萬 token，整張 GPU 只有 3.7 倍，每個 request 掉到約 12%。　重算；Systems Overview 第 2 章圖3 的圖說有寫「每個請求的 context 4K」
為什麼不是我看錯：前面一句說了 KV cache 要各讀各的，方向沒有錯；但結果差四倍的那個前提沒有帶過來，而這一頁的讀者剛看完每段對話 4 萬 token 的例子。
讀者會弄錯什麼：以為讓 32 個人共用，每個人固定只慢一半；對話長的時候會慢到約九分之一。
建議改成：Systems Overview 用一個 80 億個參數的 model、每個 request 的 context 4,000 個 token 左右估過：……掉到約一半；context 越長，換到的越少、掉得越多（Systems Overview〈Tokens/sec 的三個盲點〉）
把握：中（數字高；值不值得在這一堂寫，由編輯決定）

## 重開過的來源
https://platform.claude.com/docs/en/about-claude/pricing.md　output 全部是 input 的 5 倍；cache read 0.025×／0.05×／0.1×；Batch 5 折
https://developers.openai.com/api/docs/pricing　GPT-6 系列 output 是 input 的 5 倍；cached input 多為 0.05×，Luna 0.1×；Batch 5 折
https://developers.openai.com/api/docs/guides/prompt-caching　預設開啟；多數 model 0.1×，五個較新的 0.05×；多輪對話可重用前文
https://ai.google.dev/gemini-api/docs/pricing.md.txt　Gemini Carbon $4／$20、cache $0.20；Gemini 4 寫 95% read discount；Batch 省 50%
https://platform.claude.com/docs/en/about-claude/glossary.md　temperature 0 仍不完全固定；TTFT 的定義
https://thinkingmachines.ai/blog/defeating-nondeterminism-in-llm-inference/　temperature 0 跑 1,000 次有 80 種輸出
https://huggingface.co/Qwen/Qwen3-32B　不要用 greedy 的警告只寫在 thinking mode 那一項
https://arxiv.org/html/1904.09751　圖 4：重複的句子越重複機率越高，撐得住「卡住」的說法
https://arxiv.org/html/2407.21783　vocabulary 128K；英文 3.94 個字元一個 token
https://huggingface.co/unsloth/Meta-Llama-3.1-70B/raw/main/config.json　vocab_size 128256、80 層、8 個 KV head（鏡像，不是 Meta 的 repo）
https://www.nvidia.com/en-us/data-center/h200/　141 GB、4.8 TB/s
https://en.wikipedia.org/wiki/Hopper_(microarchitecture)　H100／H200 那一代 16,896 個 FP32 core（二手）
https://en.wikipedia.org/wiki/Epyc　現行 server CPU 最多 256 核；頁面的 64 核當例子可以（二手）
https://support.claude.com/en/articles/11817273　記憶預設開啟的方案；可搜尋舊對話
https://support.claude.com/en/articles/11647753-how-do-usage-and-length-limits-work　接近上限時自動摘要前面的訊息
https://help.openai.com/en/articles/8590148-memory-faq　記憶來源包含過去的對話、saved memories、連接的 app
https://help.openai.com/en/articles/9237897-chatgpt-search　ChatGPT 會自動上網查
https://help.openai.com/en/articles/11909943-gpt-5-in-chatgpt　預設 Instant，也可能自動提高 reasoning
https://developers.openai.com/api/docs/guides/reasoning　思考幾百到幾萬個 token，在看得到的回答之前
https://platform.claude.com/docs/en/build-with-claude/thinking.md　先思考再回答
