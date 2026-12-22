// 떡시루 규칙. 화면과 떨어뜨려 두어 노드에서 검사할 수 있다. y 는 아래가 0.
export const W = 8, H = 14, KINDS = ["백설기", "쑥떡", "팥떡", "인절미", "꿀떡", "호박떡"];
const P = (s) => s.split("/").flatMap((r, y, a) => [...r].map((c, x) => c === "#" && [x, a.length - 1 - y])).filter(Boolean);
export const SHAPES = { bar2: P("##"), bar3: P("###"), nook: P("#./##"), block: P("##/##"), hill: P(".#./###"), hook: P("#../###"), hookr: P("..#/###"), pea: P("##/##/#."), cup: P("#.#/###"), corner: P("#../#../###") };
export const BAG = ["bar2", "bar3", "bar3", "nook", "nook", "block", "block", "hill", "hook", "hookr", "pea", "cup", "corner"];
export const rotate = (cells, dir = 1) => { const n = Math.max(...cells.map((c) => Math.max(...c))); return norm(cells.map(([x, y]) => dir > 0 ? [y, n - x] : [n - y, x])); };
const norm = (c) => { const x = Math.min(...c.map((q) => q[0])), y = Math.min(...c.map((q) => q[1])); return c.map((q) => [q[0] - x, q[1] - y]); };
export class Game {
  constructor(r, limit = 0) { this.r = r; this.limit = limit; this.g = Array.from({ length: H + 4 }, () => Array(W).fill(null)); this.bag = []; this.next = []; this.used = 0; this.rows = 0; this.money = 0; this.combo = 0; this.hammer = 0; this.meter = 0; this.held = null; this.swapped = false; this.over = null; this.sold = Array(6).fill(0); this.orders = 0; this.whole = 0; this.order(); while (this.next.length < 3) this.next.push(this.draw()); this.spawn(); }
  draw() { if (!this.bag.length) { this.bag = [...BAG]; for (let i = this.bag.length - 1; i > 0; i--) { const j = Math.floor(this.r() * (i + 1)); [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]]; } } return { s: this.bag.pop(), k: Math.floor(this.r() * 6) }; }
  order() { this.want = { k: Math.floor(this.r() * 6), n: 6 + Math.min(10, this.orders * 2), got: 0 }; }
  spawn(p) { if (!p) { if (this.limit && this.used >= this.limit) { this.cur = null; this.over = "done"; return; } p = this.next.shift(); this.next.push(this.draw()); this.used++; } let c = SHAPES[p.s]; const w = Math.max(...c.map((q) => q[0])) + 1, h = Math.max(...c.map((q) => q[1])) + 1; this.cur = { ...p, c, x: (W - w) >> 1, y: H - h }; if (!this.fits(c, this.cur.x, this.cur.y)) { this.cur.y++; if (!this.fits(c, this.cur.x, this.cur.y)) this.over = "full"; } }
  fits(c, x, y) { return c.every(([a, b]) => a + x >= 0 && a + x < W && b + y >= 0 && b + y < H + 4 && !this.g[b + y][a + x]); }
  move(dx, dy) { const c = this.cur; if (!c || this.over || !this.fits(c.c, c.x + dx, c.y + dy)) return false; c.x += dx; c.y += dy; return true; }
  turn(dir = 1) { const c = this.cur; if (!c || this.over) return false; const n = rotate(c.c, dir); const cw = (q) => Math.max(...q.map((a) => a[0])), ox = Math.trunc((cw(c.c) - cw(n)) / 2); for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [0, 1], [-2, 0], [2, 0], [0, 2]]) if (this.fits(n, c.x + ox + dx, c.y + dy)) { c.c = n; c.x += ox + dx; c.y += dy; return true; } return false; }
  shadow() { const c = this.cur; if (!c) return 0; let y = c.y; while (this.fits(c.c, c.x, y - 1)) y--; return y; }
  hold() { if (this.swapped || !this.cur || this.over) return false; const p = { s: this.cur.s, k: this.cur.k }, h = this.held; this.held = p; this.spawn(h); this.swapped = true; return true; }
  lock() { const c = this.cur; for (const [a, b] of c.c) this.g[b + c.y][a + c.x] = { k: c.k, dy: 0, sq: 1 }; this.cur = null; this.swapped = false; const r = this.clear(); if (!r.rows.length) this.combo = 0; if (this.g.slice(H).some((l) => l.some(Boolean))) this.over = "full"; if (!this.over) this.spawn(); return r; }
  /** 가득 찬 줄을 팔고 위 떡을 내린다 */
  clear() { const rows = []; let gain = 0, whole = 0, filled = null; for (let y = 0; y < H; y++) if (this.g[y].every(Boolean)) { const n = Array(6).fill(0); this.g[y].forEach((c) => n[c.k]++); const m = Math.max(...n); whole += m === W; gain += 800 + m * m * 50 + (m === W ? 5000 : 0); n.forEach((q, k) => { this.sold[k] += q; if (k === this.want.k) this.want.got += q; }); rows.push({ y, cells: this.g[y] }); }
    if (!rows.length) return { rows, gain }; this.combo++; gain = Math.round(gain * [1, 1.5, 2, 3, 4][Math.min(4, rows.length - 1)] * (1 + (this.combo - 1) * .25) / 100) * 100; this.rows += rows.length; this.whole += whole; this.meter += rows.length; while (this.meter >= 5) { this.meter -= 5; this.hammer = Math.min(3, this.hammer + 1); }
    if (this.want.got >= this.want.n) { this.orders++; filled = this.want; gain += 1500 + this.want.n * 150; this.order(); } this.money += gain;
    const keep = this.g.filter((_, y) => !rows.some((r) => r.y === y)), base = this.g.map((l, y) => [l, y]).filter(([, y]) => !rows.some((r) => r.y === y)); base.forEach(([l, y], i) => l.forEach((c) => { if (c && y !== i) c.dy += y - i; })); while (keep.length < H + 4) keep.push(Array(W).fill(null)); this.g = keep; return { rows, gain, filled, whole }; }
  /** 떡메: 모든 칸을 아래로 내려 빈틈을 없앤다 */
  smash() { if (!this.hammer || this.over) return null; this.hammer--; for (let x = 0; x < W; x++) { let t = 0; for (let y = 0; y < H + 4; y++) { const c = this.g[y][x]; if (c) { this.g[y][x] = null; this.g[t][x] = c; c.dy += y - t; c.sq = .6; t++; } } } const all = { rows: [], gain: 0 }; const r = this.clear(); all.rows = r.rows; all.gain = r.gain; all.filled = r.filled; all.whole = r.whole; return all; }
  get level() { return 1 + Math.floor(this.rows / 8); } get speed() { return Math.max(.09, .85 * .86 ** (this.level - 1)); }
}
