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

export function makeStore({ url, key }) {
  const tokenKey = `sb-${new URL(url).hostname.split('.')[0]}-auth-token`;
  let client = null;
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
    async invited() { return must(await (await open()).rpc('is_invited')); },
    // pages 是 null 就拿這個人的全部。
    async pull(pages) {
      const c = await open(), out = {};
      for (let from = 0; ; from += PAGE_SIZE) {
        const ask = () => {
          let q = c.from('answers').select(`page,question_id,result,draft${hasPick ? ',pick' : ''}`);
          if (pages) q = q.in('page', pages);
          return q.order('page').order('question_id').range(from, from + PAGE_SIZE - 1);
        };
        let got = await ask();
        if (got.error && hasPick && noPick(got.error)) { hasPick = false; got = await ask(); }
        const rows = must(got);
        rows.forEach((r) => { out[`${r.page}.${r.question_id}`] = { result: r.result, draft: r.draft, pick: r.pick ?? null }; });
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
