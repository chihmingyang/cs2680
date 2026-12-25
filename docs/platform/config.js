// 兩個值都可以公開：publishable key 只是認得是哪個專案，能碰到什麼由 RLS 決定。
// sb_secret_ 開頭的 key 絕對不要放進這個檔案。
export const config = {
  url: '',            // https://<project-ref>.supabase.co
  key: '',            // sb_publishable_...
};
