// 쓱싹 일꾼의 줄 세우기. 판마다 풀 수 있는지 끝까지 풀어 보고, 눈에 보이는 대로만 부르는 사람이 이기는 비율로 난이도를 맞춘다.
// node scripts/apps/src/erase-deal.cjs  → erase-pics.json 의 d(그림 모음용), h(오늘의 그림용)를 채운다
const fs = require("fs"), path = require("path"), { Worker, isMainThread, parentPort, workerData } = require("worker_threads"), N = 24;
const AT = []; for (let s = 0; s < 4; s++) for (let i = 0; i < N; i++) AT.push(Array.from({ length: N }, (_, d) => { const [x, y] = s === 0 ? [i, N - 1 - d] : s === 1 ? [N - 1 - d, N - 1 - i] : s === 2 ? [N - 1 - i, d] : [d, i]; return y * N + x; }));
const rng = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** 한 바퀴. cap 칸까지만 지우고 지운 수를 돌려준다 */
function lap(g, col, cap) { let n = 0; for (const line of AT) for (const at of line) { if (g[at] === ".") continue; if (g[at] !== col) break; g[at] = "."; if (++n === cap) return n; } return n; }
function deal(s, size, r) { const cnt = {}, ws = []; for (const c of s) cnt[c] = (cnt[c] || 0) + 1; for (const c in cnt) { const k = Math.max(1, Math.round(cnt[c] / size)); let left = cnt[c]; for (let i = k; i > 1; i--) { const n = Math.max(5, Math.min(left - 5 * (i - 1), Math.round(left / i * (.7 + r() * .6) / 5) * 5)); ws.push([c, n]); left -= n; } ws.push([c, left]); } for (let i = ws.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [ws[i], ws[j]] = [ws[j], ws[i]]; } const L = [[], [], []]; ws.forEach((w, i) => L[i % 3].push(w)); return L; }
/** 한 판. noise 0 이면 언제나 가장 알뜰한 일꾼, 클수록 아무나. */
function play(s, L, seats, r, noise) {
  const g = [...s], pos = [0, 0, 0], bench = [], seq = [];
  for (let t = 0; t < 120; t++) {
    const opt = []; for (let l = 0; l < 3; l++) if (L[l][pos[l]]) opt.push([l, ...L[l][pos[l]]]); bench.forEach(([c, n], i) => opt.push([3 + i, c, n])); if (!opt.length) return seq;
    let best, bv = -1; for (const o of opt) { const n = lap([...g], o[1], o[2]); if (!n) continue; const v = (n === o[2] ? 1 : n / o[2] * .6) + (o[0] > 2 ? .15 : 0) + r() * noise; if (v > bv) { bv = v; best = o; } }
    if (!best) { const f = opt.filter((o) => o[0] < 3); if (!f.length) return null; best = f[Math.floor(r() * f.length)]; }
    const [w, c, cap] = best, n = lap(g, c, cap); seq.push(w); if (w < 3) pos[w]++; else bench.splice(w - 3, 1); if (n < cap) { if (bench.length >= seats) return null; bench.push([c, cap - n]); }
  } return null;
}
const rate = (s, L, seats, r, noise, k) => { let w = 0; for (let i = 0; i < k; i++) if (play(s, L, seats, r, noise)) w++; return w / k; };
/** 두 사람씩 자리를 바꿔 가며 원하는 난이도(lo~hi)로 다가간다 */
function find(s, seed, size, seats, lo, hi) {
  const r = rng(seed), mid = (lo + hi) / 2, gap = (p) => (p >= lo && p <= hi ? 0 : Math.abs(p - mid)); let best;
  for (let round = 0; round < 8 && !(best?.d === 0); round++) {
    let L = deal(s, size, r), p = rate(s, L, seats, r, .5, 100); if (!p) continue;
    for (let t = 0; t < 500; t++) {
      if (!gap(p)) { p = rate(s, L, seats, r, .5, 800); if (!gap(p)) break; }
      const M = L.map((x) => [...x]), a = Math.floor(r() * 3), b = Math.floor(r() * 3), i = Math.floor(r() * M[a].length), j = Math.floor(r() * M[b].length); if (M[a][i][0] === M[b][j][0]) continue; [M[a][i], M[b][j]] = [M[b][j], M[a][i]];
      const q = rate(s, M, seats, r, .5, 100); if (q && gap(q) <= gap(p)) { L = M; p = q; }
    }
    if (!best || gap(p) < best.d) best = { L, p, d: gap(p) };
  }
  if (!best) return null; let seq; for (let i = 0; i < 4000; i++) { const q = play(s, best.L, seats, r, .1 + (i % 6) * .15); if (q && (!seq || q.length < seq.length)) seq = q; }
  return seq && { l: best.L.map((x) => x.map(([c, n]) => c + n).join(" ")), seats, par: seq.length, seq: seq.join(""), p: +best.p.toFixed(3) };
}
module.exports = { lap, play, rng, N };
// 노을 돛단배(1)는 색 층이 단순해 쉼터 4자리로는 늘 이긴다. 그래서 일꾼을 잘게 나누고 3자리로 한다
if (!isMainThread) { const { s, i } = workerData, e = i / 15; parentPort.postMessage({ i, d: find(s, 100 + i, i === 1 ? 30 : 38 - e * 8, i === 0 || i === 2 ? 4 : 3, .55 - e * .47, .67 - e * .53), h: find(s, 900 + i, 30, 3, .05, .11) }); }
else if (require.main === module) (async () => {
  const file = path.join(__dirname, "erase-pics.json"), J = JSON.parse(fs.readFileSync(file, "utf8")), todo = J.pics.map((p, i) => ({ s: p.s, i }));
  await Promise.all(Array.from({ length: 5 }, async () => { for (let j; (j = todo.shift());) await new Promise((ok, no) => new Worker(__filename, { workerData: j }).on("message", ({ i, d, h }) => { if (!d || !h) return no(Error("판을 못 만듦 " + J.pics[i].name)); Object.assign(J.pics[i], { d, h }); delete J.pics[i].par; ok(); }).on("error", no)); }));
  for (const p of J.pics) console.log(p.name, "| 모음", p.d.l.join(" ").split(" ").length + "명", "쉼터", p.d.seats, "목표", p.d.par, "승률", p.d.p, "| 오늘", p.h.l.join(" ").split(" ").length + "명", "목표", p.h.par, "승률", p.h.p);
  fs.writeFileSync(file, JSON.stringify(J, null, 1) + "\n");
})();
