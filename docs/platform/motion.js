// 會動的圖示：動畫圖的規格、怎麼播。什麼時候播由 tree.js 決定。
// 動畫圖是把轉動的每一格排成一張大圖，由 tools/build-icons.js 照這裡的規格產生。每個觀念都有，主題標題的圖示沒有。
// frames 幾格、cols 一列幾格、size 一格的像素、pad 一格比圖示大多少（轉到側面時會超出原本的框）
export const SHEETS = {
  swing: { frames: 24, cols: 6, size: 128, pad: 1 },       // 從靜態圖的角度擺到另一邊，倒著播就擺回來
  turn: { frames: 72, cols: 9, size: 240, pad: 1.15 },     // 一整圈
};
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const busy = new WeakMap();   // 圖示 → 正在播的動畫。一個圖示一次只播一種
export const playing = (img) => busy.get(img);

// 在圖示上播一段。先載完圖才開始，載不到就維持靜態。keep：播完停在最後一格，不換回靜態圖。
export async function play(img, kind, { keep = false, ...timing }) {
  if (busy.has(img) || (calm() && !keep)) return null;
  busy.set(img, null);
  const { frames, cols, pad } = SHEETS[kind], rows = frames / cols, sheet = new Image();
  sheet.src = img.src.replace(/([^/]+)\.webp$/, `motion/$1-${kind}.webp`);
  try { await sheet.decode(); } catch { return busy.delete(img), null; }
  if (!img.isConnected) return busy.delete(img), null;
  const film = Object.assign(document.createElement('span'), { className: 'ti-film' });
  film.style.cssText = `background-image: url("${sheet.src}"); background-size: ${cols * 100}% ${rows * 100}%; --pad: ${pad};`;
  img.parentNode.querySelector('.ti-film')?.remove();   // 上一段停在最後一格的
  img.after(film);
  img.classList.add('is-moving');
  if (calm()) return null;                      // keep 的圖比較大張，不動也用它的第一格
  const spot = (k) => ({ backgroundPosition: `${(k % cols) / (cols - 1) * 100}% ${Math.floor(k / cols) / (rows - 1) * 100}%` });
  const steps = Array.from({ length: frames }, (_, k) => ({ ...spot(k), offset: k / frames, easing: 'step-end' }));
  const run = film.animate([...steps, { ...spot(kind === 'turn' ? 0 : frames - 1), offset: 1 }], timing);
  busy.set(img, run);
  run.finished.catch(() => {}).then(() => {
    busy.delete(img);
    if (!keep) { film.remove(); img.classList.remove('is-moving'); }
  });
  return run;
}
