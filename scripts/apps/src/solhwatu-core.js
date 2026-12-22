// 화투 솔리테어 규칙과 풀이 찾기. 카드 번호 0~47: 달 = floor(id/4)+1, 앞의 두 장은 홍, 뒤의 두 장은 청
export const month = (c) => (c >> 2) + 1, red = (c) => (c & 3) < 2, COLS = 6;
export function deal(r) { const d = Array.from({ length: 48 }, (_, i) => i); for (let i = 47; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } const t = []; let p = 0; for (let c = 0; c < COLS; c++) { t.push({ down: d.slice(p, p + c), up: [d[p + c]] }); p += c + 1; } return { t, stock: d.slice(p), waste: [], f: [[], [], [], []] }; }
export const clone = (s) => ({ t: s.t.map((c) => ({ down: [...c.down], up: [...c.up] })), stock: [...s.stock], waste: [...s.waste], f: s.f.map((x) => [...x]) });
export const onCol = (c, top) => (top == null ? month(c) === 12 : month(top) === month(c) + 1 && red(top) !== red(c)), onFnd = (c, pile) => month(c) === pile.length + 1;
/** from: {p:"t",i,n:위에서부터 몇 번째 앞면부터} | {p:"w"} | {p:"f",i}   to: {p:"t"|"f",i} */
export function moving(s, from) { if (from.p === "t") return s.t[from.i].up.slice(from.n); if (from.p === "w") return s.waste.slice(-1); return s.f[from.i].slice(-1); }
export function can(s, from, to) { const m = moving(s, from); if (!m.length || from.p === to.p && from.i === to.i) return false; if (to.p === "f") return m.length === 1 && from.p !== "f" && onFnd(m[0], s.f[to.i]); const c = s.t[to.i]; return onCol(m[0], c.up.at(-1)); }
export function move(s, from, to) { if (!can(s, from, to)) return false; const m = moving(s, from); if (from.p === "t") { const c = s.t[from.i]; c.up.length = from.n; if (!c.up.length && c.down.length) c.up.push(c.down.pop()); } else if (from.p === "w") s.waste.pop(); else s.f[from.i].pop(); if (to.p === "f") s.f[to.i].push(...m); else s.t[to.i].up.push(...m); return true; }
export function draw(s) { if (s.stock.length) { s.waste.push(s.stock.pop()); return true; } if (!s.waste.length) return false; s.stock = s.waste.reverse(); s.waste = []; return true; }
export const won = (s) => s.f.every((p) => p.length === 12);
export function anyMove(s) { const src = []; s.t.forEach((c, i) => c.up.forEach((_, n) => src.push({ p: "t", i, n }))); const tl = [...s.stock, ...s.waste]; for (const f of src) { for (let i = 0; i < 4; i++) if (can(s, f, { p: "f", i })) return true; for (let i = 0; i < COLS; i++) if (can(s, f, { p: "t", i }) && !(f.n === 0 && !s.t[f.i].down.length && !s.t[i].up.length)) return true; } return tl.some((c) => s.f.some((p) => onFnd(c, p)) || s.t.some((q) => onCol(c, q.up.at(-1)))); }
/** 이길 수 있는 길을 찾는다. 한 장씩 뒤집고 몇 번이든 되돌릴 수 있으므로 더미의 카드는 언제든 쓸 수 있다고 본다.
 *  돌려주는 값: [{card, to}] 순서 또는 null(정한 만큼 찾아도 없음) */
export function solve(s0, limit = 9000) {
  let nodes = 0; const seen = new Set(), path = []; const st = { t: s0.t.map((c) => ({ down: [...c.down], up: [...c.up] })), tl: new Set([...s0.stock, ...s0.waste]), f: s0.f.map((p) => p.length) };
  const key = () => st.t.map((c) => c.down.length + ":" + c.up.join(".")).sort().join("|") + "#" + [...st.f].sort().join() + "#" + [...st.tl].sort((a, b) => a - b).join();
  const go = (depth) => {
    if (st.f.every((n) => n === 12) || st.t.every((c) => !c.down.length) && !st.tl.size) return true; if (++nodes > limit || depth > 260) return false; const k = key(); if (seen.has(k)) return false; seen.add(k); const mv = [], fmin = Math.min(...st.f);
    const fi = (c) => st.f.indexOf(month(c) - 1);
    st.t.forEach((c, i) => { const a = c.up.at(-1); if (a != null && fi(a) >= 0) mv.push([month(a) <= fmin + 2 ? 1000 : c.up.length === 1 && c.down.length ? 80 : 40, "tf", i, fi(a)]); });
    for (const c of st.tl) if (fi(c) >= 0) mv.push([month(c) <= fmin + 2 ? 990 : 30, "wf", c, fi(c)]);
    st.t.forEach((c, i) => { for (let n = 0; n < c.up.length; n++) { if (n > 0 && !(fi(c.up[n - 1]) >= 0)) continue; for (let j = 0; j < COLS; j++) if (j !== i && onCol(c.up[n], st.t[j].up.at(-1))) { if (n === 0 && !c.down.length && !st.t[j].up.length) continue; mv.push([n === 0 ? (c.down.length ? 100 + c.down.length : 45) : 20, "tt", i, n, j]); if (!st.t[j].up.length) break; } } });
    for (const c of st.tl) for (let j = 0; j < COLS; j++) if (onCol(c, st.t[j].up.at(-1))) { mv.push([50 + month(c) / 2 + (month(c) === 12 ? 8 : 0), "wt", c, j]); if (!st.t[j].up.length) break; }
    mv.sort((a, b) => b[0] - a[0]); if (mv[0]?.[0] >= 990) mv.length = 1;
    for (const [, k2, a, b, j] of mv) { let und, rec; if (k2 === "tf") { const c = st.t[a], x = c.up.pop(); let fl = false; if (!c.up.length && c.down.length) { c.up.push(c.down.pop()); fl = true; } st.f[b]++; rec = { card: x, to: "f" }; und = () => { st.f[b]--; if (fl) c.down.push(c.up.pop()); c.up.push(x); }; } else if (k2 === "wf") { st.tl.delete(a); st.f[b]++; rec = { card: a, to: "f" }; und = () => { st.f[b]--; st.tl.add(a); }; } else if (k2 === "wt") { st.tl.delete(a); st.t[b].up.push(a); rec = { card: a, to: b }; und = () => { st.t[b].up.pop(); st.tl.add(a); }; } else { const c = st.t[a], m = c.up.splice(b); let fl = false; if (!c.up.length && c.down.length) { c.up.push(c.down.pop()); fl = true; } st.t[j].up.push(...m); rec = { card: m[0], to: j }; und = () => { st.t[j].up.splice(st.t[j].up.length - m.length); if (fl) c.down.push(c.up.pop()); c.up.push(...m); }; }
      path.push(rec); if (go(depth + 1)) return true; path.pop(); und(); if (nodes > limit) return false; } return false; };
  return go(0) ? path : null;
}
/** 씨앗에서 시작해 풀리는 판이 나올 때까지 섞는다 */
export function winnable(mk) { for (let k = 0; k < 200; k++) { const s = deal(mk(k)), p = solve(s, 4000); if (p) return { s, path: p, k }; } return { s: deal(mk(0)), path: null, k: 0 }; }
