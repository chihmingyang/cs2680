// 兩個值都可以公開：publishable key 只是認得是哪個專案，能碰到什麼由 RLS 決定。
// sb_secret_ 開頭的 key 絕對不要放進這個檔案。
export const config = {
  url: 'https://kflbsqzryufldkqtaiiw.supabase.co',
  key: 'sb_publishable_gacUA0u2VFAw5aU2uPmPFQ_mxTZIMmI',
  live: true,         // 登入要不要放上公開網站：改成 false 再跑 npm run site，會把上面兩個值清空、拿掉登入
};
