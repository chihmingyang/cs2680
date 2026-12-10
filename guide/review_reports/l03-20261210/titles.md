# L3 標題：舊 → 新（2026-12-10 review）

規則：STYLE_ARTICLE 第 2 節〈標題是節點〉。`id` 一律沒動；新切的小標接在該章現有編號後面，所以 `outline.py` 印出的節號在第 4、5、6、8 章不照頁面順序（4.5、4.6 在 4.1 前面）。側欄與頁面不顯示節號。

## 章名（h3）

| id | 舊 | 新 | 哪一條 |
|---|---|---|---|
| i1 | 放大的三個軸：每一種只買到一樣東西 | 放大的三個軸：平行、委派、時間 | 5 有幾個就列出來 |
| i2 | 上限：16 個 agent 不會快 16 倍 | Amdahl's law：加速的上限由不能平行的部分決定 | 1 概念名在前（側欄原本只顯示「上限」） |
| i3 | 人：能管幾個 agent，由你 review 的速度決定 | Review bottleneck：能管幾個 agent，由你 review 的速度決定 | 1（側欄原本只顯示「人」）；章首補一句用到 bottleneck |
| i4 | 終點：自主程度由能不能驗證決定 | Verification：自主程度由能不能驗證決定 | 1；「終點」只蓋得住 4.2 的 /goal |
| i5 | 手動平行：worktree 只隔離檔案 | 手動平行與 worktree：只隔離檔案，計畫和 merge 還在你身上 | 6 章名要蓋住 5.2 |
| i6 | Subagent：換到乾淨的主對話，代價是摘要有損 | （不變） | |
| i7 | Team 與 workflow：要討論才用 team，對話協調不了才用 script | Agent team、workflow、lock file：多個 agent 怎麼協調 | 6 章名要蓋住 7.3 |
| i8 | Superpowers 與 mattpocock/skills：流程寫進 skill，差別在誰保證它被走 | Superpowers 與 mattpocock/skills：流程寫進 skill，差別在誰保證流程被走 | 4 不用「它」 |
| i9 | Caveman：省 token 先看帳單，輸入方向只有 proxy 管得到 | Caveman：省 token 先看帳單，input 只有 proxy 管得到 | 一個觀念一個名字（input／output） |
| i10 | dsh-superagent：把人的注意力當第一個要省的資源 | （不變） | |

## 小標

| id | 舊 | 新 | 哪一條 |
|---|---|---|---|
| i1-1 | （新切） | 三個軸各買到什麼：throughput、專注、範圍 | 第 1 章原本沒有小標 |
| i1-2 | （新切） | 手動平行、subagent、agent team、workflow、/goal：差在計畫在誰手上 | 5 |
| i1-3 | （新切） | 選哪一種做法：先問一個 agent 夠不夠 | |
| i2-1 | 算一次 | Amdahl's law 的算式：加速 = 1 ÷ (s + p ÷ n) | 只有主題、和 3.1 重名 |
| i2-2 | 三個推論 | Amdahl's law 的三個推論：上限 1 ÷ s、報酬遞減、先縮短 s | 5 |
| i2-3 | 真實情況更差：協調也要時間 | 協調成本：agent 越多越大，總時間有最低點 | 1 概念名在前 |
| i2-4 | 任務切不開，加 agent 也沒用 | 獨立的進度訊號：只有一個失敗的測試時，加 agent 沒用 | 1 |
| i3-1 | 算一次 | Review 排隊的算式：能持平的上限是 m ÷ r | 重名、只有主題 |
| i3-2 | 隊伍真的在變長 | Review 排隊的實測：review 時間的成長比產出快 | 4 不靠上下文 |
| i3-3 | 讀產能數字要小心 | 產能數字怎麼讀：樣本是誰、量什麼、和什麼比 | 2、5 |
| i3-4 | 本文的判斷：review 也要能力 | Review 的能力：全部交給 AI，可能磨掉看出問題的能力 | 7 前綴改寫進內文（「本文的判斷：」接在小標後第一句） |
| i4-5 | （新切） | Programming 3.0：不確定性集中在 agent 產生程式的階段 | 章首原本沒有小標 |
| i4-6 | （新切） | 兩個原則：讓周圍的系統可靠、自主程度配合風險 | 整堂最重要的原則原本沒有節點 |
| i4-1 | 周圍的系統怎麼做 | 周圍的系統：Define、Control、Verify 三組做法 | 5 |
| i4-2 | /goal：給一個可以驗證的終點 | /goal：條件由另一個 model 判，要寫成輸出能證明的形式 | 2 |
| i4-3 | /loop：用時間觸發，不是測試 | /loop：用時間觸發，不檢查做完了沒 | 3 |
| i4-4 | 自主程度怎麼配 | 自主程度怎麼配：看出錯時誰發現、多久發現、能不能回退 | 2 |
| i5-4 | （新切） | Git worktree：一個 .git 掛好幾個工作目錄 | 章首的定義原本沒有小標 |
| i5-1 | 它只隔離檔案 | Worktree 的隔離範圍：只有檔案，port、資料庫、.env 不在內 | 4 |
| i5-2 | 撐到哪裡 | 手動平行的上限：約 3 個 session，計畫、傳話、merge 都靠你 | 只有主題 |
| i5-3 | 主幹也在動 | 做事時 main 也在動：合併期換新 context，merge 後查 main 新加的還在 | 2；「主幹」改成 main |
| i6-5 | （新切） | Subagent 的五個用處：乾淨的主對話、限制 tool、重用、平行、省錢 | |
| i6-1 | 代價：兩個方向都會掉東西 | Subagent 的代價：交回的摘要有損，派出去時不帶對話歷史 | 4、5 |
| i6-2 | 什麼時候該派 | 什麼時候派 subagent：只要結果的派出去，要討論、要共用 context 的留下 | 4 |
| i6-3 | 自己定義一個 | Subagent 定義檔：.claude/agents/ 裡的一份 Markdown | 4 |
| i6-4 | Subagent 可以再派 subagent | Nested subagent：每多一層，多丟一次細節 | 1、2 |
| i7-1 | Agent team：要討論才值得 | Agent team：要互相討論才值得，token 隨人數線性成長 | 2 |
| i7-2 | Dynamic workflow：對話協調不了，就交給 script | （不變） | |
| i7-3 | 16 個 agent：沒有 lead 也行，條件是測試和 git | Optimistic locking：沒有 lead 時，agent 用 git push 搶 lock file | 1 |
| i8-7 | （新切） | Skill、hook、command、MCP、plugin：差在誰觸發 | 章首的機制表原本沒有小標 |
| i8-1 | Superpowers：流程寫進 skill | Superpowers：每個開發階段一份 skill，skill 點名下一個 | 2（和章名重複） |
| i8-2 | 只有 skill 還不夠，所以加 hook | SessionStart hook：startup、/clear、compaction 之後都重新注入規則 | 1 |
| i8-3 | mattpocock/skills：同一件事，把保證交給人 | mattpocock/skills：入口由你打，保證交給人 | 4 |
| i8-4 | implement-spec：把放大的做法組合起來 | implement-spec：ticket 圖加 worktree、subagent、merger 的組合 | 5 |
| i8-5 | 可靠性的零件 | mattpocock 的三個可靠性 skill：tdd、diagnosing-bugs、retro | 4、5 |
| i8-6 | 裝 plugin 就是跑別人的程式 | Plugin 的信任邊界：hook 與 MCP server 用你的權限、在 sandbox 外面跑 | 1 |
| i9-1 | 先看帳單，再決定壓哪邊 | Token 帳單：output 約佔 8%，壓 input 才省得多 | 1、3 |
| i9-2 | 輸出方向容易做：一份 skill | 壓 output：一份 skill，比「Answer concisely.」只再少 3% | 1 |
| i9-3 | 輸入方向難做：要改寫每一個 request | 壓 input：本機 proxy 改寫每一個 request | 1 |
| i9-4 | Proxy 用的是程式規則，不是 model | Proxy 的壓縮：用確定的程式，不呼叫 model | 2 |
| i9-5 | 代價 | Proxy 的代價：關掉幾個 Claude Code 功能，而且讀得到你送出的所有東西 | 只有主題 |
| i9-6 | 另一條路：共用語言 | GLOSSARY.md：用共用語言（ubiquitous language）省 token | 1 |
| i9-7 | 三個 plugin 放在一起看 | 三個 plugin 的比較：mattpocock、Superpowers、Caveman 用到的機制 | 5 |
| i10-1 | 五條規則，每一條都在省注意力 | dsh-superagent 的五條規則：點名才動、必要才說、一次一問、停在影響、誠實回報 | 5 |
| i10-2 | 分工：主 Session 只路由，worker 只做事 | （不變） | |
| i10-3 | 授權：誰能叫它做事，是 host 的程式碼在管 | 授權：誰能叫 agent 做事，由 host 的程式碼檢查 | 4 |
| i10-4 | 人的工作 | 操作者的工作：設邊界、看面板、為 agent 說的話負責 | 只有主題 |
| i10-5 | 它還沒回答的 | dsh-superagent 還沒回答的：沒有量測、自己的注意力成本、只支援一個 repo | 4、5 |

沒改的：`#x1`〈回答寫短真的好嗎〉、`#x2`〈主幹在動的時候…〉（James 要留的本文延伸，9.2 用〈回答寫短真的好嗎〉指過去）；三個查閱與三個名詞註的標題。

`outline.py lint l03`：0 個 warn。

## 別頁用〈舊標題〉指到 L3 的（主線改）

| 檔案:行 | 錨點 | 現在的字 | 建議 |
|---|---|---|---|
| docs/l06.html:565 | `#i4` | L3〈終點〉 | L3〈Verification〉 |
| docs/l11.html:239 | `#i4-2` | L3〈終點〉 | L3〈/goal〉 |
| docs/l11.html:343 | `#i4-2` | L3〈終點〉 | L3〈/goal〉 |
| docs/l11.html:157 | `#i7` | L3〈Team 與 workflow〉 | L3〈Dynamic workflow〉並改連 `#i7-2`（那一句講的是 workflow），或〈Agent team、workflow、lock file〉 |
| docs/l11.html:821 | `#i5-1` | L3〈worktree 只隔離檔案〉 | L3〈Worktree 的隔離範圍〉 |
| docs/l08.html:1552 | `#i2` | L3〈Amdahl's law〉 | 不用改（新章名就是它） |
| docs/l04.html:1770 | （頁尾） | L3 用多個 agent 放大產能 | 舊的講次名，現在是 Multi-agent Workflows；看要不要跟著改 |
