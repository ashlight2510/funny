// 결과는 모두 암호학적 난수로 먼저 정한다. 애니메이션은 결과를 보여주기만 한다.
export function randInt(n) {
  const a = new Uint32Array(1), lim = Math.floor(2 ** 32 / n) * n;
  do crypto.getRandomValues(a); while (a[0] >= lim);
  return a[0] % n;
}
/** 영어판(/en/)은 같은 파일을 쓰고 글자만 바꾼다 */
export const EN = document.documentElement.lang === "en", L = (ko, en) => EN ? en : ko;
export const pick = (a) => a[randInt(a.length)];
export function shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = randInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
export const rnd = (a, b) => a + Math.random() * (b - a);
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = {
  out: (t) => 1 - (1 - t) ** 3, inOut: (t) => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2, in: (t) => t ** 3, line: (t) => t,
  back: (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2,
};
export const COL = { ink: "#0e2230", paper: "#fff6de", coral: "#ff4b33", sun: "#ffb81c", mint: "#16b892", sky: "#2aa9e0" };
export const TOY = ["#ff4b33", "#ffb81c", "#16b892", "#2aa9e0", "#fff6de", "#ff8fa8", "#8fd14f", "#f27b21"];
// 한글 받침에 맞는 조사
export function josa(w, a, b) { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); }
