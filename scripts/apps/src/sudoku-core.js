// 스도쿠 만들기, 답 개수 세기, 사람이 푸는 방법으로 힌트 찾기. g 는 길이 81, 빈칸 0
export const ROW = [], COL = [], BOX = [], UNITS = [], PEERS = [];
for (let i = 0; i < 9; i++) { ROW.push(Array.from({ length: 9 }, (_, j) => i * 9 + j)); COL.push(Array.from({ length: 9 }, (_, j) => j * 9 + i)); const s = Math.floor(i / 3) * 27 + (i % 3) * 3; BOX.push([0, 1, 2, 9, 10, 11, 18, 19, 20].map((k) => s + k)); }
UNITS.push(...ROW, ...COL, ...BOX); export const rc = (i) => [Math.floor(i / 9), i % 9, Math.floor(i / 27) * 3 + Math.floor(i % 9 / 3)];
for (let i = 0; i < 81; i++) { const [r, c, b] = rc(i); PEERS.push([...new Set([...ROW[r], ...COL[c], ...BOX[b]])].filter((k) => k !== i)); }
const bits = (m) => { let n = 0; while (m) { m &= m - 1; n++; } return n; }, low = (m) => 31 - Math.clz32(m & -m);
/** 답이 몇 개인지 limit 개까지만 센다. 첫 답은 out 에 담는다. r 을 주면 숫자 순서를 섞는다. */
export function solve(g, limit = 2, r, out) {
  const R = Array(9).fill(0), C = Array(9).fill(0), B = Array(9).fill(0), a = [...g], empty = []; for (let i = 0; i < 81; i++) { const [x, y, z] = rc(i); if (a[i]) { const m = 1 << a[i]; if ((R[x] | C[y] | B[z]) & m) return 0; R[x] |= m; C[y] |= m; B[z] |= m; } else empty.push(i); }
  let n = 0; const go = () => { let bi = -1, bm = 0, bc = 10, at = 0; for (let k = 0; k < empty.length; k++) { const i = empty[k]; if (a[i]) continue; const [x, y, z] = rc(i), m = 1022 & ~(R[x] | C[y] | B[z]), c = bits(m); if (c < bc) { bc = c; bi = i; bm = m; at = k; if (c < 2) break; } } if (bi < 0) { n++; if (n === 1 && out) out.push(...a); return n >= limit; } if (!bc) return false;
    const [x, y, z] = rc(bi); let ds = []; while (bm) { const d = low(bm); bm &= bm - 1; ds.push(d); } if (r) ds = ds.map((d) => [r(), d]).sort((p, q) => p[0] - q[0]).map((p) => p[1]); for (const d of ds) { const m = 1 << d; a[bi] = d; R[x] |= m; C[y] |= m; B[z] |= m; if (go()) return true; a[bi] = 0; R[x] &= ~m; C[y] &= ~m; B[z] &= ~m; } return false; };
  go(); return n;
}
export function cands(g) { return g.map((v, i) => { if (v) return 0; let m = 1022; for (const p of PEERS[i]) if (g[p]) m &= ~(1 << g[p]); return m; }); }
const uname = (u) => (u < 9 ? `${u + 1}번째 가로줄` : u < 18 ? `${u - 8}번째 세로줄` : `${["왼쪽 위", "가운데 위", "오른쪽 위", "왼쪽 가운데", "한가운데", "오른쪽 가운데", "왼쪽 아래", "가운데 아래", "오른쪽 아래"][u - 18]} 상자`);
/** 사람이 쓰는 방법으로 다음 한 칸을 찾는다. {i, v, tier, why, unit} */
export function step(g, M = cands(g), depth = 0) {
  for (let u = 18; u < 45; u++) { const U = UNITS[u % 27]; for (let d = 1; d < 10; d++) { let at = -1, n = 0; for (const i of U) if (M[i] >> d & 1) { n++; at = i; } if (n === 1) return { i: at, v: d, tier: depth ? 3 : u < 27 ? 1 : 2, unit: U, why: `${uname(u % 27)}에서 ${d}${[0, "이", "가", "이", "가", "가", "이", "이", "이", "가"][d]} 들어갈 수 있는 칸은 여기뿐이에요.` }; } }
  for (let i = 0; i < 81; i++) if (!g[i] && bits(M[i]) === 1) return { i, v: low(M[i]), tier: depth ? 3 : 2, unit: PEERS[i], why: `같은 가로줄, 세로줄, 상자에 나온 숫자를 빼면 이 칸에는 ${low(M[i])}만 남아요.` };
  if (depth > 12) return null; const N = [...M]; let ch = "";
  for (let b = 0; b < 9 && !ch; b++) for (let d = 1; d < 10 && !ch; d++) { const c = BOX[b].filter((i) => N[i] >> d & 1); if (c.length < 2) continue; for (const [f, L] of [[0, ROW], [1, COL]]) { const l = rc(c[0])[f]; if (c.every((i) => rc(i)[f] === l)) for (const i of L[l]) if (!BOX[b].includes(i) && N[i] >> d & 1) { N[i] &= ~(1 << d); ch = "line"; } } }
  if (!ch) for (let u = 0; u < 18 && !ch; u++) for (let d = 1; d < 10 && !ch; d++) { const c = UNITS[u].filter((i) => N[i] >> d & 1); if (c.length < 2) continue; const b = rc(c[0])[2]; if (c.every((i) => rc(i)[2] === b)) for (const i of BOX[b]) if (!UNITS[u].includes(i) && N[i] >> d & 1) { N[i] &= ~(1 << d); ch = "line"; } }
  if (!ch) for (const U of UNITS) { const E = U.filter((i) => N[i] && bits(N[i]) === 2); for (let a = 0; a < E.length && !ch; a++) for (let b = a + 1; b < E.length; b++) if (N[E[a]] === N[E[b]]) for (const i of U) if (i !== E[a] && i !== E[b] && N[i] & N[E[a]]) { N[i] &= ~N[E[a]]; ch = "pair"; } if (ch) break; for (let d = 1; d < 9 && !ch; d++) for (let e = d + 1; e < 10; e++) { const m = 1 << d | 1 << e, c = U.filter((i) => N[i] >> d & 1), k = U.filter((i) => N[i] >> e & 1); if (c.length === 2 && k.length === 2 && c[0] === k[0] && c[1] === k[1]) for (const i of c) if (N[i] & ~m) { N[i] &= m; ch = "pair"; } } if (ch) break; }
  if (!ch) return null; const s = step(g, N, depth + 1); if (s && depth === 0) s.why = (ch === "line" ? "한 줄에 몰려 있는 후보를 먼저 지워 보세요. 그러면 " : "두 칸이 같은 두 숫자를 나눠 갖는 짝을 찾아 보세요. 그러면 ") + s.why; return s;
}
/** 난이도: 1 상자만 봐도 풀림, 2 줄까지 봐야 풀림, 3 짝이나 줄 지우기 필요, 4 그보다 어려움 */
export function rate(g) { const a = [...g]; let t = 1, hard = 0; while (a.includes(0)) { const s = step(a); if (!s) return { tier: 4, hard }; if (s.tier === 3) hard++; t = Math.max(t, s.tier); a[s.i] = s.v; } return { tier: t, hard }; }
export const LV = { easy: { name: "쉬움", clues: [38, 42], tier: [1, 2] }, mid: { name: "보통", clues: [31, 34], tier: [2, 2] }, hard: { name: "어려움", clues: [25, 30], tier: [3, 3] }, pro: { name: "고수", clues: [22, 28], tier: [4, 4] } };
export function make(r, level = "easy") {
  const L = LV[level]; let best = null; for (let t = 0; t < 60; t++) { const sol = []; solve(Array(81).fill(0), 1, r, sol); const g = [...sol], ord = Array.from({ length: 41 }, (_, i) => i).map((i) => [r(), i]).sort((a, b) => a[0] - b[0]).map((x) => x[1]); let n = 81; const goal = L.clues[0] + Math.floor(r() * (L.clues[1] - L.clues[0] + 1));
    for (const i of ord) { if (n <= goal) break; const j = 80 - i, a = g[i], b = g[j]; g[i] = g[j] = 0; if (solve(g, 2) !== 1) { g[i] = a; g[j] = b; } else n -= i === j ? 1 : 2; }
    const q = rate(g), miss = (q.tier < L.tier[0] ? L.tier[0] - q.tier : q.tier > L.tier[1] ? q.tier - L.tier[1] : 0) * 10 + Math.max(0, n - L.clues[1]); if (!best || miss < best.miss) best = { g, sol, n, tier: q.tier, miss }; if (!miss) break; }
  return best;
}
