// 和 Supabase 說話的只有這個檔案。
const PAGE_SIZE = 1000;   // Data API 一次最多回 1000 列

function loadLibrary() {
  if (window.supabase?.createClient) return Promise.resolve();
  return new Promise((ok, fail) => {
    const s = document.createElement('script');
    s.src = new URL('./vendor/supabase.js', import.meta.url).href;
    s.onload = () => ok();
    s.onerror = () => fail(new Error('登入程式載入失敗'));
    document.head.appendChild(s);
  });
}

let client = null;        // 整頁共用一個：帳號按鈕和彙總頁各自呼叫 makeStore，登入狀態才不會有兩份
export function makeStore({ url, key }) {
  const tokenKey = `sb-${new URL(url).hostname.split('.')[0]}-auth-token`;
  async function open() {
    if (client) return client;
    await loadLibrary();
    client ??= window.supabase.createClient(url, key, {
      auth: { flowType: 'pkce', detectSessionInUrl: true, storageKey: tokenKey },
    });
    return client;
  }
  const must = ({ data, error }) => { if (error) throw error; return data; };
  // pick 這一欄是後來加的（migration 20261228000000_pick.sql）。資料表還沒有它時，照舊只同步對錯和草稿，不讓整個同步壞掉。
  let hasPick = true;
  const noPick = (e) => e?.code === '42703' || e?.code === 'PGRST204' || /\bpick\b/.test(e?.message ?? '');
  // 回報這題的資料表也是後來加的（migration 20261229000000_reports.sql）。還沒有它時（PGRST205：schema cache 裡找不到這張表；42P01 是舊版的說法），
  // myReports 回 null、report 回 false，讀者只會看到「現在送不出去」，頁面不會壞。
  const noReports = (e) => e?.code === 'PGRST205' || e?.code === '42P01' || /find the table .*reports|relation .*reports.* does not exist/.test(e?.message ?? '');

  const digit = (n) => (n === null || n === undefined ? null : String(n));
  const reportRow = ({ page, id, kind, opt, pick, note }) => ({ page, question_id: id, kind, opt: kind === 'opt' ? digit(opt) : null, pick: digit(pick), note: note || null });

  return {
    // 沒登入過的讀者不必下載登入程式。
    maybeSignedIn() {
      const q = new URLSearchParams(location.search);
      return !!localStorage.getItem(tokenKey) || (q.has('code') && !!localStorage.getItem(`${tokenKey}-code-verifier`));
    },
    async user() {
      const { session } = must(await (await open()).auth.getSession());
      return session ? { id: session.user.id, email: session.user.email } : null;
    },
    async signIn() {
      must(await (await open()).auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: location.origin + location.pathname, queryParams: { prompt: 'select_account' } },
      }));
    },
    async signOut() { must(await (await open()).auth.signOut({ scope: 'local' })); },
    // 彙總頁用。不是管理者會丟出 code 42501；資料表還沒有這個函式是 PGRST202。
    async stats(bank) { return must(await (await open()).rpc('admin_stats', { bank })); },
    async invited() { return must(await (await open()).rpc('is_invited')); },
    // 這個帳號是不是管理者（private.admins）。資料庫還沒有這個函式（PGRST202，migration 20261228130000_is_admin.sql 還沒跑）就當作不是。
    async isAdmin() {
      const { data, error } = await (await open()).rpc('is_admin');
      if (error?.code === 'PGRST202') return false;
      return must({ data, error }) === true;
    },
    // 回報這題（report.js）。這一堂我送過的：{ 題號: { kind, opt, note } }，opt 是題庫 choices 裡的第幾個（數字）或 null。
    async myReports(page) {
      const { data, error } = await (await open()).from('reports').select('question_id,kind,opt,note').eq('page', page);
      if (noReports(error)) return null;
      return Object.fromEntries(must({ data, error }).map((r) => [r.question_id, { kind: r.kind, opt: r.opt === null ? null : Number(r.opt), note: r.note ?? '' }]));
    },
    // 一個人一題一列，重送就蓋掉。送進去了回 true。
    async report(r) {
      const row = reportRow(r);
      const { error } = await (await open()).from('reports').upsert(row, { onConflict: 'user_id,page,question_id' });
      if (noReports(error)) return false;
      must({ error });
      return true;
    },
    // 收回：刪掉自己的那一列（資料表的「刪自己的」規則，20261229000000_reports.sql）
    async unreport({ page, id }) {
      must(await (await open()).from('reports').delete().eq('page', page).eq('question_id', id));
    },
    // 匿名回報（migration 20261230000000_anon_reports.sql）。ref 是這一筆的亂數代號，改和收回都靠它。
    // 收下了回 true；滿了、關掉了（42501）、資料庫還沒有這個函式（PGRST202）回 false，頁面會改成等登入再送。
    async reportAnon({ ref, ...r }) {
      const { data, error } = await (await open()).rpc('report_anon', { ref, ...reportRow(r) });
      if (error?.code === '42501' || error?.code === 'PGRST202') return false;
      return must({ data, error }) === true;
    },
    async unreportAnon(ref) { must(await (await open()).rpc('unreport_anon', { ref })); },
    // 彙總頁的〈被回報的題〉：每一筆 { page, id, kind, opt, pick, note, anon, key, day }，沒有是誰送的。bank 和 stats 的是同一個。
    // 不是管理者會丟出 code 42501；資料庫還沒有這個函式（PGRST202）回 null。
    async reports(bank) {
      const { data, error } = await (await open()).rpc('admin_reports', { bank });
      if (error?.code === 'PGRST202') return null;
      return must({ data, error });
    },
    // 匿名回報撞到上限的紀錄：{ 日期: 被擋幾次 }，沒撞到過是 {}。不是管理者會丟出 42501
    async anonFull() { return must(await (await open()).rpc('admin_anon_full')); },
    // pages 是 null 就拿這個人的全部。
    async pull(pages) {
      const c = await open(), out = {};
      for (let from = 0; ; from += PAGE_SIZE) {
        const ask = () => {
          let q = c.from('answers').select(`page,question_id,result,draft,updated_at${hasPick ? ',pick' : ''}`);
          if (pages) q = q.in('page', pages);
          return q.order('page').order('question_id').range(from, from + PAGE_SIZE - 1);
        };
        let got = await ask();
        if (got.error && hasPick && noPick(got.error)) { hasPick = false; got = await ask(); }
        const rows = must(got);
        rows.forEach((r) => { out[`${r.page}.${r.question_id}`] = { result: r.result, draft: r.draft, pick: r.pick ?? null, at: r.updated_at }; });
        if (rows.length < PAGE_SIZE) return out;
      }
    },
    async push(list) {
      const c = await open();
      const rows = list.map(({ id, result, draft, pick }) => {
        const dot = id.indexOf('.');
        return { page: id.slice(0, dot), question_id: id.slice(dot + 1), result, draft, ...(hasPick ? { pick: pick ?? null } : {}) };
      });
      for (let i = 0; i < rows.length; i += 500)
        must(await c.from('answers').upsert(rows.slice(i, i + 500), { onConflict: 'user_id,page,question_id' }));
    },
  };
}
