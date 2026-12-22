// 서버 시각 맞추기와 좌석 모의실험. 화면과 떨어뜨려 노드에서 검사한다.
/** Date 머리글은 1초 단위라서, 요청마다 "서버와 기기의 차이"가 들어갈 구간을 구해 겹쳐 간다 */
export function narrow(samples) { let lo = -Infinity, hi = Infinity; for (const { t0, t1, d } of samples) { const a = d - t1, b = d + 1000 - t0; if (a > hi || b < lo) continue; lo = Math.max(lo, a); hi = Math.min(hi, b); } return { off: (lo + hi) / 2, err: (hi - lo) / 2 }; }
export const ROWS = 10, COLS = 8, name = (i) => `${"ABCDEFGHIJ"[Math.floor(i / COLS)]}열 ${i % COLS + 1}번`;
/** 앞줄 가운데일수록 높은 값 0~100 */
export const value = (i) => { const r = Math.floor(i / COLS), c = Math.abs(i % COLS - 3.5); return Math.round(100 - r * 7.2 - c * 7.5); };
export const LEVEL = { calm: { n: "느긋한 공연", rate: 1.3, lag: 200, base: .18 }, hot: { n: "인기 공연", rate: 3.6, lag: 500, base: .38 }, war: { n: "전설의 예매", rate: 7, lag: 800, base: .55 } };
/** 좌석마다 남이 가져가는 시각(ms)을 정한다. late 는 늦게 들어온 만큼 이미 나간 좌석을 늘린다 */
export function crowd(r, level, late) { const L = LEVEL[level], N = ROWS * COLS, w = Array.from({ length: N }, (_, i) => [value(i) + (r() - .5) * 90, i]).sort((a, b) => b[0] - a[0]).map((x) => x[1]), gone = Math.min(N - 10, Math.round(N * L.base + late / 1000 * L.rate * 3)), at = Array(N).fill(Infinity); w.forEach((i, k) => { at[i] = k < gone ? -1e4 : (k - gone + r()) / L.rate * 1000; }); return at; }
export const adjacent = (a, b) => Math.floor(a / COLS) === Math.floor(b / COLS) && Math.abs(a - b) === 1 && Math.min(a, b) % COLS !== 3;
export const queue = (ms) => Math.max(1, Math.round(ms < 0 ? 1 : 1 + ms * 3.4 + ms * ms / 260));
export const score = (seats, total) => Math.max(1, Math.round((seats.reduce((a, i) => a + value(i), 0) / seats.length) * .7 + Math.max(0, 1 - Math.max(0, total - 4000) / 26000) * 30));
/** "J열 5·6번" */
export const pairName = ([a, b]) => b == null ? name(a) : `${name(a).slice(0, -1)}·${b % COLS + 1}번`;
