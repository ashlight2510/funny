// 컴퓨터 상대와 코치. 자기 손패와 모두에게 보이는 것만 쓴다(남의 손패, 남은 산은 읽지 않는다)
import { kind, isRed, isYao, isTerm, suitOf, numOf, doraOf, countOf, shanten, shantenN, shanten7, waits, WIND } from "./mahjong-core.js";
/** push 밀어붙이기, call 울기, value 큰 손 욕심, slip 가끔 하는 실수 */
export const STYLE = [
  { name: "하솜이", push: 1, call: .9, value: 1, slip: 0 }, { name: "번개 도깨비", push: 1.7, call: 1.6, value: .5, slip: .05 }, { name: "달빛 도사", push: .55, call: .6, value: 1, slip: .02 }, { name: "구미호", push: 1.05, call: .7, value: 1.9, slip: .03 },
  { name: "호랑 형님", push: 1.9, call: .5, value: 1.3, slip: .04 }, { name: "해녀 바다", push: 1.1, call: 1.3, value: .7, slip: .03 }, { name: "저승 대리", push: .4, call: .5, value: .8, slip: .01 }, { name: "달토끼 떡메", push: 1.2, call: 2, value: .6, slip: .08 },
  { name: "솔바람 할머니", push: .9, call: .8, value: 1.15, slip: 0 }, { name: "까치 배달부", push: 1.3, call: 1.9, value: .4, slip: .05 }, { name: "대장장이 쇠리", push: 1.5, call: .5, value: 1.5, slip: .02 }, { name: "용궁 공주 여울", push: 1, call: .4, value: 2.2, slip: .03 },
];
const COACH = STYLE[0];
/** p 가 볼 수 있는 것만 추린다 */
export function view(rd, p) {
  const seen = countOf([...rd.hands[p], ...rd.melds.flatMap((m) => m.flatMap((x) => x.ids)), ...rd.rivers.flatMap((r) => r.filter((x) => !x.called).map((x) => x.id)), ...rd.dora]);
  const dora = new Uint8Array(34); rd.dora.forEach((i) => dora[doraOf(kind(i))]++);
  return { p, hand: rd.hands[p], melds: rd.melds[p], n: rd.melds[p].length, open: rd.open(p), seen, dora, live: rd.live, seat: 27 + rd.seat(p), round: 27 + rd.wind, scores: rd.scores,
    foes: [1, 2, 3].map((i) => (p + i) % 4).map((q) => ({ q, riichi: !!rd.riichi[q], first: !!rd.ippatsu[q], melds: rd.melds[q], opens: rd.melds[q].filter((m) => m.t !== "ankan").length, safe: rd.passed[q], dealer: q === rd.dealer })) };
}
const yakuhai = (v, k) => k > 30 || k === v.seat || k === v.round;
/** 부른 손은 역이 있어야 난다. 가능한 길마다 못 쓰는 패를 빼고 샹텐을 센다 */
function plans(v, c, melds) {
  const r = [], mk = melds.map((m) => ({ k: m.k, run: m.t === "chi", ks: m.ids.map(kind) }));
  if (mk.some((m) => !m.run && yakuhai(v, m.k))) return [{ id: "역패", sh: shantenN(c, melds.length), ok: () => true }];
  for (let k = 27; k < 34; k++) if (c[k] > 1 && yakuhai(v, k) && (c[k] === 3 || v.seen[k] < 4)) { const s = shantenN(c, melds.length); r.push({ id: "역패", sh: c[k] === 3 ? s : Math.max(s, 1) + (v.seen[k] > 2 ? 1 : 0), ok: (x) => x !== k || c[k] > 3 }); break; }
  if (mk.every((m) => m.ks.every((k) => !isYao(k)))) { const d = Uint8Array.from(c); for (let k = 0; k < 34; k++) if (isYao(k)) d[k] = 0; r.push({ id: "탕야오", sh: shantenN(d, melds.length), ok: (x) => !isYao(x) }); }
  const suits = new Set(mk.flatMap((m) => m.ks).filter((k) => k < 27).map(suitOf)); if (suits.size < 2) for (const s of suits.size ? suits : [0, 1, 2]) { const d = Uint8Array.from(c); for (let k = 0; k < 27; k++) if (suitOf(k) !== s) d[k] = 0; r.push({ id: "혼일색", sh: shantenN(d, melds.length), ok: (x) => x > 26 || suitOf(x) === s }); }
  if (mk.length && mk.every((m) => !m.run)) { let t = mk.length, q = 0; for (let k = 0; k < 34; k++) { if (c[k] > 2) t++; else if (c[k] === 2) q++; } r.push({ id: "또이또이", sh: 8 - 2 * t - Math.min(q, 5 - t), ok: () => true }); }
  return r;
}
const need = (v, c, melds, open) => (open ? Math.min(9, ...plans(v, c, melds).map((x) => x.sh)) : shanten(c, melds.length));
/** 버린 뒤 손을 나아지게 하는 패의 종류와 남은 장수 */
function gain(v, c, melds, open, sh) { const ks = []; let n = 0; for (let k = 0; k < 34; k++) { const left = 4 - v.seen[k]; if (left <= 0 || c[k] > 3) continue; if (k > 26 ? !c[k] && sh < 5 : !c[k] && !(k % 9 && c[k - 1]) && !(k % 9 < 8 && c[k + 1]) && !(k % 9 > 1 && c[k - 2]) && !(k % 9 < 7 && c[k + 2]) && !isYao(k)) continue; c[k]++; if (need(v, c, melds, open) < sh) { ks.push(k); n += left; } c[k]--; } return { ks, n }; }
/** 이 패가 상대에게 맞을 위험(0~15) */
export function danger(v, f, k) {
  if (f.safe.has(k)) return 0; const left = 4 - v.seen[k]; if (k > 26) return left <= 0 ? .3 : left === 1 ? 1.5 : left === 2 ? 4 : 6;
  const n = numOf(k), S = (x) => f.safe.has(x), lo = n > 2 ? S(k - 3) : null, hi = n < 6 ? S(k + 3) : null; let d;
  if (n === 0 || n === 8) d = (n ? lo : hi) ? 2 : 6; else if (n === 1 || n === 7) d = (n > 4 ? lo : hi) ? 3 : 8; else if (n === 2 || n === 6) d = (n > 4 ? lo : hi) ? 4 : 10; else d = lo && hi ? 3 : lo || hi ? 7 : 13;
  const wall = (x) => v.seen[x] > 3; if ((n > 0 ? wall(k - 1) : true) && (n < 8 ? wall(k + 1) : true)) d *= .4; else if ((n > 1 && wall(k - 1)) || (n < 7 && wall(k + 1))) d *= .75; if (v.dora[k]) d *= 1.4; return d;
}
export const threat = (v, f) => (f.riichi ? (f.first ? 1.15 : 1) : f.opens > 2 ? .7 : f.opens > 1 && v.live < 40 ? .4 : v.live < 16 && f.opens ? .35 : 0) * (f.dealer ? 1.25 : 1);
const worth = (v, c, ids) => { let n = v.open ? 0 : 1; for (const i of ids) n += v.dora[kind(i)] + (isRed(i) ? 1 : 0); for (const m of v.melds) for (const i of m.ids) n += v.dora[kind(i)] + (isRed(i) ? 1 : 0); for (let k = 27; k < 34; k++) if (yakuhai(v, k) && (c[k] > 2 || v.melds.some((m) => m.k === k && m.t !== "chi"))) n++; return n; };
/** 버릴 패마다 점수를 매긴다. 좋은 것부터 */
export function rate(rd, p, ids = rd.hands[p], st = COACH) {
  const v = view(rd, p), c = countOf(v.hand), risk = v.foes.map((f) => [f, threat(v, f)]).filter((x) => x[1]), base = need(v, c, v.melds, v.open), rich = worth(v, c, v.hand), out = [], done = new Set();
  const pushy = st.push * (1 + rich * .12) * (base <= 0 ? 3.2 : base === 1 ? 1.05 : base === 2 ? .4 : .18) * (v.live < 14 && base > 0 ? .4 : 1);
  for (const id of [...ids].sort((a, b) => isRed(a) - isRed(b))) {
    const k = kind(id); if (done.has(k)) continue; done.add(k); c[k]--; const sh = need(v, c, v.melds, v.open), g = sh > base ? { ks: [], n: 0 } : gain(v, c, v.melds, v.open, sh); c[k]++;
    let e = -sh * 60 + g.n * (sh ? .9 : 2.2), d = 0; e -= v.dora[k] * 9 * st.value + (isRed(id) ? 9 * st.value : 0); if (k > 26) e += c[k] > 1 && yakuhai(v, k) ? -7 : c[k] === 1 ? (yakuhai(v, k) ? 1 + v.seen[k] : 4 + v.seen[k]) : 0; else if (c[k] === 1) { const n = numOf(k); e += [3, 1.4, .4, 0, -.6, 0, .4, 1.4, 3][n]; }
    if (!v.open && sh > 0 && !isYao(k)) e -= .8 * st.value;
    if (st.value > 1.5 && k < 27 && sh > 0) { const s = [0, 0, 0, 0]; for (let x = 0; x < 34; x++) s[suitOf(x)] += c[x]; const m = Math.max(s[0], s[1], s[2]); if (m + s[3] > 9 && s[suitOf(k)] !== m) e += 14; }
    for (const [f, t] of risk) d += danger(v, f, k) * t; out.push({ id, k, sh, ks: g.ks, n: g.n, e, d, s: e - (d * 9) / Math.max(.15, pushy) });
  }
  out.sort((a, b) => b.s - a.s); out.risk = risk.map((x) => x[0]); out.base = base; return out;
}
export function choose(rd, p, o, st = COACH, r = Math.random) {
  if (o.tsumo) return { t: "tsumo" }; const list = rate(rd, p, o.discards, st), v = view(rd, p), hot = list.risk.length > 0;
  if (o.nine) { const c = countOf(v.hand); if (Array.from(c).filter((n, k) => n && isYao(k)).length < 11) return { t: "nine" }; }
  for (const x of o.kans) { if (rd.riichi[p]) return x; const c = countOf(v.hand), before = need(v, c, v.melds, v.open); if (x.t === "ankan") { c[x.k] = 0; const after = need(v, c, [...v.melds, { t: "ankan", k: x.k, ids: [0, 1, 2, 3].map((i) => x.k * 4 + i) }], v.open); if (after <= list[0].sh && (!hot || after <= 0) && before < 4) return x; } else if (!hot && before <= 1) { c[x.k]--; if (need(v, c, v.melds, true) <= list[0].sh) return x; } }
  if (rd.riichi[p]) return { t: "discard", id: o.discards[0] };
  if (o.riichi.length) { const best = list.find((x) => x.sh === 0 && x.n > 0 && o.riichi.some((i) => kind(i) === x.k)); if (best && best.s > list[0].s - 25) { const id = o.riichi.find((i) => kind(i) === best.k && !isRed(i)) ?? o.riichi.find((i) => kind(i) === best.k); if (best.n > (st.push < .7 && hot ? 3 : 0) && v.live > (st.push < 1 ? 8 : 4)) return { t: "discard", id, riichi: true }; return { t: "discard", id }; } }
  let x = list[0]; if (st.slip && list[1] && !hot && r() < st.slip && list[1].sh === x.sh) x = list[1]; return { t: "discard", id: x.id, why: x };
}
/** 남이 버린 패를 어떻게 할까 */
export function react(rd, p, o, st = COACH) {
  if (o.ron) return { t: "ron" }; const v = view(rd, p), c = countOf(v.hand), L = rd.last.id, k = kind(L), now = need(v, c, v.melds, v.open), hot = v.foes.some((f) => threat(v, f) >= .9); let best = null;
  const val = worth(v, c, [...v.hand, L]);
  const tryIt = (t, ids) => {
    const m = { t, k: t === "chi" ? Math.min(k, ...ids.map(kind)) : k, ids: [...ids, L] }, d = Uint8Array.from(c); ids.forEach((i) => d[kind(i)]--); const melds = [...v.melds, m], ban = t === "chi" ? rd.swap(k, ...ids.map(kind).sort((a, b) => a - b)) : [k]; let sh = 9, n = 0;
    for (let x = 0; x < 34; x++) if (d[x] && !ban.includes(x)) { d[x]--; const s = need(v, d, melds, true); if (s < sh) { sh = s; n = 0; } if (s === sh) n = Math.max(n, s <= 1 ? gain(v, d, melds, true, s).n : 1); d[x]++; }
    const yk = t === "pon" && yakuhai(v, k), plain = v.open ? now : shantenN(c, v.n); let s = (now - sh) * 30 * st.call + (yk ? 16 : 0) + (val - (v.open ? 0 : 1)) * 5 + Math.min(n, 12) - (v.open ? 10 : yk ? 14 : 28); if (sh >= now) s -= 60; if (sh > 2 && !yk) s -= 20; if (!v.open && now <= 1 && !yk) s -= 16; if (hot && sh > 0) s -= 45 / st.push; if (st.value > 1.5 && !v.open && val < 3) s -= 12; if (sh > plain + 1) s -= 20; if (sh === 0 && n < 2) s -= 30;
    if (s > 0 && (!best || s > best.s)) best = { t, ids, s, sh };
  };
  o.pon.forEach((ids) => tryIt("pon", ids)); o.chi.forEach((ids) => tryIt("chi", ids)); if (o.kan && v.open && !hot && now <= 1) { const d = Uint8Array.from(c); d[k] = 0; if (need(v, d, [...v.melds, { t: "kan", k, ids: [0, 1, 2, 3].map((i) => k * 4 + i) }], true) <= now) return { t: "kan" }; } return best;
}
/** 지금 손이 노릴 만한 족보 이름 */
export function hopes(rd, p) { const v = view(rd, p), c = countOf(v.hand), r = plans(v, c, v.melds).filter((x) => x.sh <= need(v, c, v.melds, v.open) + 1).sort((a, b) => a.sh - b.sh).map((x) => x.id); if (!v.open) { if (shanten7(c) <= 2 && shanten7(c) <= shantenN(c)) r.unshift("치또이쯔"); r.unshift("리치"); } return [...new Set(r)].slice(0, 3); }
