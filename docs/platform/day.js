// 純函式：答錯的題哪一天才算數。
// 第一次就答對，當場算。答錯的，要隔天（或更晚）再答對才算：剛看完解說就答對，記得的是解說，不是觀念。
// 紀錄多一個 key：cs2680.quiz.<堂>.<題號>.d，最後一次答錯是哪一天。對錯（.v）的意思變成「算不算數」：同一天補對，還是 miss。
// 內容站的 app.js〈小測〉有同一套（dayNow、settle），那邊是舊式的 script，不能 import；改了要一起改。
const HOUR = 3600000, NIGHT = 4;   // 一天從凌晨四點開始：半夜十二點半還在做題的人，不會因為過了十二點就算隔天

export function dayOf(t = Date.now()) {
  const d = new Date(t - NIGHT * HOUR);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
// 今天答錯的，今天不再問。沒有日期的是這個規則之前答錯的，當作早就過了一天。
export const waits = (rec, today = dayOf()) => rec?.result === 'miss' && !!rec.day && rec.day >= today;

// 這一次的第一下選對或選錯之後，這一題要記成什麼。counts：這次有沒有讓它算數。
export function settle(prev, ok, today = dayOf()) {
  if (!ok) return { result: 'miss', day: today, counts: false };
  if (waits(prev, today)) return { result: 'miss', day: prev.day, counts: false };
  return { result: 'ok', day: null, counts: true };
}
