// 리치마작 규칙. 화면과 상관없이 혼자 돌아간다(검사: node scripts/apps/mahjong-test.mjs)
// 패 번호 0~135, 종류 = 번호>>2: 0~8 만, 9~17 통, 18~26 삭, 27~30 동남서북, 31 백 32 발 33 중. 16, 52, 88 은 적도라
export const kind = (i) => i >> 2, isRed = (i) => i === 16 || i === 52 || i === 88, suitOf = (k) => (k < 27 ? (k / 9) | 0 : 3), numOf = (k) => k % 9;
export const isTerm = (k) => k < 27 && (k % 9 === 0 || k % 9 === 8), isYao = (k) => k > 26 || isTerm(k), YAO = [0, 8, 9, 17, 18, 26, 27, 28, 29, 30, 31, 32, 33], GREEN = new Set([19, 20, 21, 23, 25, 32]);
export const WIND = ["동", "남", "서", "북"], DRAGON = ["백", "발", "중"], tileName = (k) => (k < 27 ? `${(k % 9) + 1}${"만통삭"[suitOf(k)]}` : k < 31 ? WIND[k - 27] : DRAGON[k - 31]);
export const doraOf = (k) => (k < 27 ? k - (k % 9) + ((k % 9) + 1) % 9 : k < 31 ? 27 + ((k - 26) % 4) : 31 + ((k - 30) % 3));
export const countOf = (ids) => { const c = new Uint8Array(34); for (const i of ids) c[i >> 2]++; return c; };
const sortIds = (a) => a.sort((x, y) => x - y);

// ── 샹텐(텐파이까지 남은 장수). 무늬마다 가장 좋은 나눔을 외워 둔다
const memo = new Map();
function suitBest(c, from, n) {
  let key = n === 7 ? 1 : 2; for (let i = 0; i < n; i++) key = key * 5 + c[from + i]; const hit = memo.get(key); if (hit) return hit;
  const a = new Uint8Array(12); for (let i = 0; i < n; i++) a[i] = c[from + i]; const best = new Int8Array(10).fill(-1), run = n === 9;
  const go = (i, m, t, p) => {
    while (i < n && !a[i]) i++; if (i >= n) { const x = p * 5 + m; if (t > best[x]) best[x] = t; return; }
    if (a[i] > 2 && m < 4) { a[i] -= 3; go(i, m + 1, t, p); a[i] += 3; }
    if (run && a[i + 1] && a[i + 2] && i < 7 && m < 4) { a[i]--; a[i + 1]--; a[i + 2]--; go(i, m + 1, t, p); a[i]++; a[i + 1]++; a[i + 2]++; }
    if (a[i] > 1) { a[i] -= 2; if (!p) go(i, m, t, 1); if (t < 4) go(i, m, t + 1, p); a[i] += 2; }
    if (run && t < 4) { if (i < 8 && a[i + 1]) { a[i]--; a[i + 1]--; go(i, m, t + 1, p); a[i]++; a[i + 1]++; } if (i < 7 && a[i + 2]) { a[i]--; a[i + 2]--; go(i, m, t + 1, p); a[i]++; a[i + 2]++; } }
    const s = a[i]; a[i] = 0; go(i + 1, m, t, p); a[i] = s;
  };
  go(0, 0, 0, 0); if (memo.size > 60000) memo.clear(); memo.set(key, best); return best;
}
export function shantenN(c, melds = 0) {
  let dp = new Int8Array(10).fill(-1); dp[melds] = 0;
  for (let s = 0; s < 4; s++) { const b = suitBest(c, s * 9, s === 3 ? 7 : 9), q = new Int8Array(10).fill(-1);
    for (let x = 0; x < 10; x++) if (dp[x] >= 0) for (let y = 0; y < 10; y++) if (b[y] >= 0) { const p = (x > 4) + (y > 4), m = (x % 5) + (y % 5); if (p > 1 || m > 4) continue; const z = p * 5 + m, t = dp[x] + b[y]; if (t > q[z]) q[z] = t; } dp = q; }
  let r = 8; for (let x = 0; x < 10; x++) if (dp[x] >= 0) { const m = x % 5, v = 8 - 2 * m - Math.min(dp[x], 4 - m) - (x > 4); if (v < r) r = v; } return r;
}
export function shanten7(c) { let p = 0, k = 0; for (let i = 0; i < 34; i++) { if (c[i]) k++; if (c[i] > 1) p++; } return 6 - p + Math.max(0, 7 - k); }
export function shanten13(c) { let k = 0, p = 0; for (const i of YAO) { if (c[i]) k++; if (c[i] > 1) p = 1; } return 13 - k - p; }
export const shanten = (c, melds = 0) => (melds ? shantenN(c, melds) : Math.min(shantenN(c), shanten7(c), shanten13(c)));
/** 기다리는 패. own 은 내가 가진 전체 장수(부른 패 포함): 네 장을 다 들고 있으면 기다림으로 치지 않는다 */
export function waits(c, melds = 0, own = c) { if (shanten(c, melds) !== 0) return []; const r = []; for (let k = 0; k < 34; k++) if (own[k] < 4) { c[k]++; if (shanten(c, melds) < 0) r.push(k); c[k]--; } return r; }

// ── 점수
export const YAKU = {
  riichi: ["리치", 1], double: ["더블 리치", 2], ippatsu: ["일발", 1], tsumo: ["멘젠쯔모", 1], pinfu: ["핑후", 1], tanyao: ["탕야오", 1], iipeiko: ["이페코", 1], haku: ["역패 백", 1], hatsu: ["역패 발", 1], chun: ["역패 중", 1], seat: ["자풍패", 1], round: ["장풍패", 1], rinshan: ["영상개화", 1], chankan: ["창깡", 1], haitei: ["해저로월", 1], houtei: ["하저로어", 1],
  sanshoku: ["삼색동순", 2, 1], ittsu: ["일기통관", 2, 1], chanta: ["찬타", 2, 1], chiitoi: ["치또이쯔", 2], toitoi: ["또이또이", 2], sanankou: ["산안커", 2], sankantsu: ["산깡즈", 2], doukou: ["삼색동각", 2], shousangen: ["소삼원", 2], honroutou: ["혼노두", 2], junchan: ["준찬타", 3, 2], honitsu: ["혼일색", 3, 2], ryanpeiko: ["량페코", 3], chinitsu: ["청일색", 6, 5],
  tenhou: ["천화", 13], chiihou: ["지화", 13], daisangen: ["대삼원", 13], suuankou: ["스안커", 13], suuankou2: ["스안커 단기", 26], tsuuiisou: ["자일색", 13], ryuuiisou: ["녹일색", 13], chinroutou: ["청노두", 13], kokushi: ["국사무쌍", 13], kokushi13: ["국사무쌍 13면", 26], shousuushi: ["소사희", 13], daisuushi: ["대사희", 26], suukantsu: ["스깡즈", 13], chuuren: ["구련보등", 13], chuuren9: ["순정구련보등", 26],
};
/** 멘쯔 넷과 머리 하나로 나누는 모든 방법 */
export function splits(c, need) {
  const out = [], g = []; c = Uint8Array.from(c);
  const go = (i, pair) => { while (i < 34 && !c[i]) i++; if (i > 33) { if (pair >= 0 && g.length === need) out.push({ pair, g: g.map((x) => ({ ...x })) }); return; }
    if (c[i] > 2) { c[i] -= 3; g.push({ t: "tri", k: i }); go(i, pair); g.pop(); c[i] += 3; }
    if (pair < 0 && c[i] > 1) { c[i] -= 2; go(i, i); c[i] += 2; }
    if (i < 27 && i % 9 < 7 && c[i + 1] && c[i + 2]) { c[i]--; c[i + 1]--; c[i + 2]--; g.push({ t: "run", k: i }); go(i, pair); g.pop(); c[i]++; c[i + 1]++; c[i + 2]++; } };
  go(0, -1); return out;
}
export function basePoints(han, fu, yakuman = 0) { if (yakuman) return 8000 * yakuman; if (han >= 13) return 8000; if (han >= 11) return 6000; if (han >= 8) return 4000; if (han >= 6) return 3000; if (han >= 5) return 2000; return Math.min(2000, fu * 2 ** (2 + han)); }
export const rankName = (s) => (s.yakuman > 1 ? `${s.yakuman}배 역만` : s.yakuman ? "역만" : s.han >= 13 ? "헤아림 역만" : s.base >= 6000 ? "삼배만" : s.base >= 4000 ? "배만" : s.base >= 3000 ? "하네만" : s.base >= 2000 ? "만관" : "");
export const up100 = (n) => Math.ceil(n / 100) * 100;
/**
 * o: {hand: 손패 번호(화료패 포함), melds:[{t:"chi|pon|kan|ankan", k, ids}], win: 화료패 번호, tsumo, seat(0~3 자풍), round(0~3 장풍), riichi 0|1|2, ippatsu, rinshan, chankan, last, first, dora:[표시패 번호], ura:[표시패 번호]}
 */
export function score(o) {
  const c = countOf(o.hand), wk = kind(o.win), M = o.melds || [], closed = M.every((m) => m.t === "ankan"), all = [...o.hand, ...M.flatMap((m) => m.ids)], ac = countOf(all), sw = 27 + o.seat, rw = 27 + o.round; let best = null;
  const common = []; if (o.riichi === 2) common.push("double"); else if (o.riichi) common.push("riichi"); if (o.ippatsu) common.push("ippatsu"); if (o.tsumo && closed) common.push("tsumo"); if (o.rinshan) common.push("rinshan"); if (o.chankan) common.push("chankan"); if (o.last && !o.rinshan) common.push(o.tsumo ? "haitei" : "houtei");
  const kinds = []; for (let k = 0; k < 34; k++) if (ac[k]) kinds.push(k); const suits = new Set(kinds.filter((k) => k < 27).map(suitOf)), honor = kinds.some((k) => k > 26);
  if (kinds.every((k) => !isYao(k))) common.push("tanyao"); if (suits.size === 1) common.push(honor ? "honitsu" : "chinitsu"); if (kinds.every(isYao)) common.push("honroutou");
  const ym0 = []; if (o.first) ym0.push(o.seat ? "chiihou" : "tenhou"); if (!suits.size) ym0.push("tsuuiisou"); if (kinds.every(isTerm)) ym0.push("chinroutou"); if (kinds.every((k) => GREEN.has(k))) ym0.push("ryuuiisou");
  const cnt = (inds) => inds.reduce((n, i) => n + ac[doraOf(kind(i))], 0), dora = cnt(o.dora || []), ura = o.riichi ? cnt(o.ura || []) : 0, red = all.filter(isRed).length;
  const put = (ids, ym, fu) => {
    if (ym.length) { const y = ym.map((id) => [YAKU[id][0], YAKU[id][1], id]), n = y.reduce((s, x) => s + x[1] / 13, 0); take({ yaku: y, han: n * 13, fu, yakuman: n, base: 8000 * n }); return; }
    if (!ids.length) return; const y = ids.map((id) => [YAKU[id][0], closed ? YAKU[id][1] : YAKU[id][2] ?? YAKU[id][1], id]); let han = y.reduce((s, x) => s + x[1], 0);
    if (dora) y.push(["도라", dora, "dora"]); if (red) y.push(["적도라", red, "red"]); if (o.riichi && ura) y.push(["뒷도라", ura, "ura"]); han += dora + red + ura; take({ yaku: y, han, fu, yakuman: 0, base: basePoints(han, fu) });
  };
  const take = (r) => { if (!best || r.base > best.base || (r.base === best.base && (r.han > best.han || (r.han === best.han && r.fu > best.fu)))) best = r; };
  if (!M.length && shanten13(c) < 0) put([], [...ym0.filter((x) => x === "tenhou" || x === "chiihou"), c[wk] === 2 ? "kokushi13" : "kokushi"], 0);
  if (!M.length && shanten7(c) < 0) put([...common, "chiitoi"], ym0, 25);
  for (const s of splits(c, 4 - M.length)) {
    const spots = []; if (s.pair === wk) spots.push(-1); s.g.forEach((g, i) => { if (g.t === "tri" ? g.k === wk : wk >= g.k && wk <= g.k + 2 && wk < 27) spots.push(i); });
    for (const at of spots) {
      const G = [...s.g.map((g, i) => ({ ...g, open: false, half: i === at && !o.tsumo })), ...M.map((m) => ({ t: m.t === "chi" ? "run" : "tri", k: m.k, open: m.t !== "ankan", kan: m.t === "kan" || m.t === "ankan" }))];
      const runs = G.filter((g) => g.t === "run"), tris = G.filter((g) => g.t === "tri"), dark = tris.filter((g) => !g.open && !g.half).length, kans = tris.filter((g) => g.kan).length, has = (k) => tris.some((g) => g.k === k), w = at < 0 ? null : s.g[at];
      const side = w && w.t === "run", two = side && ((wk === w.k && w.k % 9 !== 6) || (wk === w.k + 2 && w.k % 9 !== 0)), pv = (s.pair > 30 ? 2 : 0) + (s.pair === sw ? 2 : 0) + (s.pair === rw ? 2 : 0), y = [...common], ym = [...ym0];
      const pinfu = closed && runs.length === 4 && !pv && two; if (pinfu) y.push("pinfu");
      if (closed) { const q = {}; s.g.forEach((g) => g.t === "run" && (q[g.k] = (q[g.k] || 0) + 1)); const n = Object.values(q).reduce((a, b) => a + (b >> 1), 0); if (n === 2) y.push("ryanpeiko"); else if (n) y.push("iipeiko"); }
      if (has(31)) y.push("haku"); if (has(32)) y.push("hatsu"); if (has(33)) y.push("chun"); if (has(sw)) y.push("seat"); if (has(rw)) y.push("round");
      const R = new Set(runs.map((g) => g.k)), t3 = tris.map((g) => g.k); for (let i = 0; i < 7; i++) if (R.has(i) && R.has(i + 9) && R.has(i + 18)) y.push("sanshoku"); for (let i = 0; i < 27; i += 9) if (R.has(i) && R.has(i + 3) && R.has(i + 6)) y.push("ittsu"); for (let i = 0; i < 9; i++) if (t3.includes(i) && t3.includes(i + 9) && t3.includes(i + 18)) y.push("doukou");
      if (runs.length && isYao(s.pair) && G.every((g) => (g.t === "tri" ? isYao(g.k) : g.k % 9 === 0 || g.k % 9 === 6))) y.push(honor ? "chanta" : "junchan");
      if (tris.length === 4) y.push("toitoi"); if (dark === 3) y.push("sanankou"); if (kans === 3) y.push("sankantsu");
      const dg = t3.filter((k) => k > 30).length, wd = t3.filter((k) => k > 26 && k < 31).length; if (dg === 2 && s.pair > 30) y.push("shousangen");
      if (dg === 3) ym.push("daisangen"); if (wd === 4) ym.push("daisuushi"); if (wd === 3 && s.pair > 26 && s.pair < 31) ym.push("shousuushi"); if (kans === 4) ym.push("suukantsu"); if (dark === 4) ym.push(at < 0 ? "suuankou2" : "suuankou");
      if (!M.length && suits.size === 1 && !honor) { const b = [...suits][0] * 9, d = [3, 1, 1, 1, 1, 1, 1, 1, 3]; if (d.every((n, i) => c[b + i] >= n)) { const x = d.findIndex((n, i) => c[b + i] > n); ym.push(b + x === wk ? "chuuren9" : "chuuren"); } }
      let fu = 20; if (pinfu) fu = o.tsumo ? 20 : 30; else { if (closed && !o.tsumo) fu += 10; if (o.tsumo) fu += 2; if (at < 0 || (side && !two)) fu += 2; fu += pv; for (const g of tris) fu += 2 * (g.open || g.half ? 1 : 2) * (isYao(g.k) ? 2 : 1) * (g.kan ? 4 : 1); if (fu === 20) fu = 30; fu = Math.ceil(fu / 10) * 10; }
      put(y, ym, fu);
    }
  }
  return best;
}
/** 누가 얼마를 내나. 돌려주는 값은 자리별 증감(리치봉 제외) */
export function payment(base, p, from, dealer, honba, pao = -1) {
  const d = [0, 0, 0, 0], tsumo = from === p, move = (q, n) => { d[q] -= n; d[p] += n; };
  if (tsumo) { const each = [0, 1, 2, 3].map((q) => (q === p ? 0 : up100(base * (p === dealer || q === dealer ? 2 : 1)))); if (pao >= 0) move(pao, each.reduce((a, b) => a + b) + 300 * honba); else each.forEach((n, q) => q !== p && move(q, n + 100 * honba)); }
  else { const n = up100(base * (p === dealer ? 6 : 4)); if (pao >= 0 && pao !== from) { move(pao, n / 2 + 300 * honba); move(from, n / 2); } else move(from, n + 300 * honba); }
  return d;
}

// ── 한 국
export class Round {
  constructor({ wall, dealer = 0, wind = 0, scores = [25000, 25000, 25000, 25000], honba = 0, sticks = 0 }) {
    Object.assign(this, { wall, dealer, wind, scores: [...scores], honba, sticks, pos: 0, kans: 0, shown: 1, wait: 0, turn: dealer, phase: "act", last: null, result: null, calls: 0 });
    this.hands = [[], [], [], []]; this.drawn = [-1, -1, -1, -1]; this.melds = [[], [], [], []]; this.rivers = [[], [], [], []]; this.riichi = [0, 0, 0, 0]; this.ippatsu = [0, 0, 0, 0]; this.temp = [0, 0, 0, 0]; this.stay = [0, 0, 0, 0]; this.passed = [new Set(), new Set(), new Set(), new Set()]; this.pao = [-1, -1, -1, -1]; this.rinshan = false; this.ban = [];
    for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) this.hands[(dealer + i) % 4].push(...wall.slice(this.pos, (this.pos += 4))); for (let i = 0; i < 4; i++) this.hands[(dealer + i) % 4].push(wall[this.pos++]); this.hands.forEach(sortIds); this.draw(dealer);
  }
  get live() { return 122 - this.pos - this.kans; }
  get dora() { return Array.from({ length: this.shown }, (_, i) => this.wall[130 - i * 2]); }
  get ura() { return Array.from({ length: this.shown }, (_, i) => this.wall[131 - i * 2]); }
  seat(p) { return (p - this.dealer + 4) % 4; }
  own(p) { return countOf([...this.hands[p], ...this.melds[p].flatMap((m) => m.ids)]); }
  open(p) { return this.melds[p].some((m) => m.t !== "ankan"); }
  waits(p) { const h = this.hands[p].filter((i) => i !== this.drawn[p]); return waits(countOf(h), this.melds[p].length, countOf([...h, ...this.melds[p].flatMap((m) => m.ids)])); }
  furiten(p, w = this.waits(p)) { return !!(this.temp[p] || this.stay[p] || this.rivers[p].some((x) => w.includes(kind(x.id)))); }
  draw(p, dead) { const id = dead ? this.wall[135 - this.kans + 1] : this.wall[this.pos++]; this.turn = p; this.drawn[p] = id; this.hands[p].push(id); this.rinshan = !!dead; this.phase = "act"; this.ban = []; this.last = null; }
  flip() { this.shown += this.wait; this.wait = 0; }
  value(p, win, from, extra = {}) {
    const tsumo = from === p, hand = tsumo ? this.hands[p] : [...this.hands[p], win];
    return score({ hand, melds: this.melds[p], win, tsumo, seat: this.seat(p), round: this.wind, riichi: this.riichi[p], ippatsu: this.ippatsu[p] && this.riichi[p], rinshan: tsumo && this.rinshan, last: this.live === 0, first: tsumo && !this.calls && !this.rivers[p].length && !this.melds[p].length, dora: this.dora, ura: this.ura, ...extra });
  }
  /** 내 차례에 할 수 있는 것 */
  acts(p) {
    const h = this.hands[p], d = this.drawn[p], c = countOf(h), n = this.melds[p].length, o = { discards: this.riichi[p] ? [d] : h.filter((i) => !this.ban.includes(kind(i))), riichi: [], tsumo: null, kans: [], nine: false };
    if (d >= 0 && shanten(c, n) < 0) o.tsumo = this.value(p, d, p);
    if (d >= 0 && !this.riichi[p] && !this.open(p) && this.scores[p] >= 1000 && this.live >= 4) { const seen = {}; o.riichi = h.filter((i) => { const k = kind(i); if (!(k in seen)) { c[k]--; const own = this.own(p); seen[k] = waits(c, n, own).length > 0; c[k]++; } return seen[k]; }); }
    if (d >= 0 && this.kans < 4 && this.live > 0) {
      for (let k = 0; k < 34; k++) if (c[k] === 4) { if (this.riichi[p]) { if (kind(d) !== k) continue; const a = this.waits(p), q = Uint8Array.from(c); q[k] = 0; const b = waits(q, n + 1, this.own(p)); if (a.length !== b.length || a.some((x, i) => x !== b[i])) continue; const pre = countOf(h.filter((i) => i !== d)); if (a.some((x) => { pre[x]++; const bad = splits(pre, 4 - n).some((s) => s.g.some((g) => g.t === "run" && k >= g.k && k <= g.k + 2 && k < 27)); pre[x]--; return bad; })) continue; } o.kans.push({ t: "ankan", k }); }
      if (!this.riichi[p]) for (const m of this.melds[p]) if (m.t === "pon" && c[m.k]) o.kans.push({ t: "kakan", k: m.k });
    }
    o.nine = d >= 0 && !this.calls && !this.rivers[p].length && YAO.filter((k) => c[k]).length >= 9; return o;
  }
  act(p, a) {
    if (this.phase !== "act" || p !== this.turn) throw Error("차례가 아님"); const h = this.hands[p], d = this.drawn[p];
    if (a.t === "tsumo") return this.win([p], p, d);
    if (a.t === "nine") return this.abort("구종구패");
    if (a.t === "ankan" || a.t === "kakan") {
      const ids = h.filter((i) => kind(i) === a.k); this.hands[p] = sortIds(h.filter((i) => kind(i) !== a.k)); this.drawn[p] = -1; this.ippatsu = this.ippatsu.map((x, q) => (a.t === "kakan" && q !== p ? x : 0)); this.calls++;
      if (a.t === "ankan") this.melds[p].push({ t: "ankan", k: a.k, ids, from: p }); else { const m = this.melds[p].find((x) => x.t === "pon" && x.k === a.k); m.t = "kan"; m.added = ids[0]; m.ids = [...m.ids, ids[0]]; }
      this.last = { p, id: ids[0], how: a.t }; this.phase = "call"; return;
    }
    const at = h.indexOf(a.id); if (at < 0) throw Error("없는 패"); h.splice(at, 1); sortIds(h); this.drawn[p] = -1; this.temp[p] = 0; this.flip(); this.ban = []; this.rinshan = false;
    if (this.riichi[p]) this.ippatsu[p] = 0; if (a.riichi) { this.riichi[p] = !this.calls && !this.rivers[p].length ? 2 : 1; this.ippatsu[p] = 1; }
    this.rivers[p].push({ id: a.id, riichi: !!a.riichi, same: a.id === d }); this.passed[p].add(kind(a.id)); for (let q = 0; q < 4; q++) if (q !== p && this.riichi[q]) this.passed[q].add(kind(a.id));
    this.last = { p, id: a.id, how: "discard", riichi: !!a.riichi }; this.phase = "call";
  }
  /** 남이 버린 패로 할 수 있는 것 */
  calls_(p) {
    const L = this.last, o = { ron: null, pon: [], chi: [], kan: false }; if (this.phase !== "call" || L.p === p) return o; const k = kind(L.id), h = this.hands[p], w = this.waits(p);
    if (w.includes(k) && !this.furiten(p, w)) { const c = countOf([...h, L.id]); if (L.how === "discard" || (L.how === "kakan" && true) || (L.how === "ankan" && !this.melds[p].length && shanten13(c) < 0)) o.ron = this.value(p, L.id, L.p, { chankan: L.how !== "discard", last: L.how === "discard" && this.live === 0 }); }
    if (L.how !== "discard" || this.riichi[p] || this.live === 0) return o; const same = h.filter((i) => kind(i) === k);
    const rest = (ids, ban) => h.some((i) => !ids.includes(i) && !ban.includes(kind(i)));
    if (same.length > 1) { const a = [same.filter((i) => !isRed(i)).slice(0, 2)]; if (a[0].length < 2) a.pop(); const r = same.find(isRed); if (r !== undefined) a.push([r, same.find((i) => i !== r)]); o.pon = a.filter((x) => rest(x, [k])); }
    if (same.length === 3 && this.kans < 4) o.kan = true;
    if (p === (L.p + 1) % 4 && k < 27) for (const [x, y] of [[-2, -1], [-1, 1], [1, 2]]) { const a = k + x, b = k + y; if (Math.min(a, k) % 9 > Math.max(b, k) % 9 || a < 0 || b > 26 || suitOf(a) !== suitOf(k) || suitOf(b) !== suitOf(k)) continue; const A = pickKinds(h, a), B = pickKinds(h, b); for (const i of A) for (const j of B) if (rest([i, j], this.swap(k, a, b))) o.chi.push([i, j]); }
    return o;
  }
  /** 쿠이카에 금지: 먹은 패와 같은 패, 반대쪽 끝 패는 바로 버릴 수 없다 */
  swap(k, a, b) { const r = [k]; if (a === k + 1 && b === k + 2 && k % 9 < 6) r.push(k + 3); if (a === k - 2 && b === k - 1 && k % 9 > 2) r.push(k - 3); return r; }
  /** pick[p] = null | {t:"ron"} | {t:"pon"|"chi", ids} | {t:"kan"} */
  resolve(pick) {
    const L = this.last, k = kind(L.id), order = [1, 2, 3].map((i) => (L.p + i) % 4), rons = order.filter((p) => pick[p]?.t === "ron"); if (rons.length) return this.win(rons, L.p, L.id);
    for (const p of order) if (this.waits(p).includes(k)) { if (this.riichi[p]) this.stay[p] = 1; else this.temp[p] = 1; }
    if (L.how !== "discard") { if (L.how === "ankan") { this.flip(); this.shown++; } else { this.flip(); this.wait++; } this.kans++; this.ippatsu = [0, 0, 0, 0]; return this.draw(L.p, true); }
    if (L.riichi) { this.scores[L.p] -= 1000; this.sticks++; }
    if (this.riichi.every(Boolean)) return this.abort("사가리치"); if (this.kans === 4 && this.melds.filter((m) => m.some((x) => x.ids.length === 4)).length > 1) return this.abort("사깡산료");
    if (!this.calls && this.rivers.every((r) => r.length === 1) && k > 26 && k < 31 && this.rivers.every((r) => kind(r[0].id) === k)) return this.abort("사풍연타");
    const p = order.find((q) => pick[q]?.t === "pon" || pick[q]?.t === "kan") ?? order.find((q) => pick[q]?.t === "chi");
    if (p === undefined) { if (this.live === 0) return this.exhaust(); return this.draw((L.p + 1) % 4); }
    const a = pick[p], r = this.rivers[L.p]; r[r.length - 1].called = true; const ids = a.t === "kan" ? this.hands[p].filter((i) => kind(i) === k) : a.ids; this.hands[p] = this.hands[p].filter((i) => !ids.includes(i)); this.calls++; this.ippatsu = [0, 0, 0, 0];
    this.melds[p].push({ t: a.t, k: a.t === "chi" ? Math.min(k, ...ids.map(kind)) : k, ids: [...ids, L.id], from: L.p, got: L.id }); this.turn = p; this.drawn[p] = -1;
    if (a.t !== "chi") { const t = this.melds[p].filter((m) => m.t !== "chi").map((m) => m.k); if ((k > 30 && t.filter((x) => x > 30).length === 3) || (k > 26 && k < 31 && t.filter((x) => x > 26 && x < 31).length === 4)) this.pao[p] = L.p; }
    if (a.t === "kan") { this.flip(); this.wait++; this.kans++; return this.draw(p, true); }
    this.ban = a.t === "pon" ? [k] : this.swap(k, ...ids.map(kind).sort((x, y) => x - y)); this.phase = "act"; this.last = null; this.rinshan = false;
  }
  win(who, from, id) {
    const L = this.last, delta = [0, 0, 0, 0]; if (who[0] !== from) this.last = L; const wins = who.map((p, i) => {
      const s = from === p ? this.value(p, id, p) : this.value(p, id, from, { chankan: L.how !== "discard", last: L.how === "discard" && this.live === 0 }), pao = this.pao[p] >= 0 && s.yaku.some((y) => y[2] === "daisangen" || y[2] === "daisuushi") ? this.pao[p] : -1;
      const d = payment(s.base, p, from, this.dealer, i ? 0 : this.honba, pao); if (!i) d[p] += this.sticks * 1000; d.forEach((n, q) => (delta[q] += n)); return { p, from, id, score: s, delta: d, pao }; });
    this.sticks = 0; this.done({ type: "win", wins, from, delta });
  }
  exhaust() {
    const tenpai = [0, 1, 2, 3].map((p) => this.waits(p).length > 0), n = tenpai.filter(Boolean).length, delta = [0, 0, 0, 0];
    const flow = [0, 1, 2, 3].filter((p) => this.rivers[p].every((x) => isYao(kind(x.id)) && !x.called));
    if (flow.length) flow.forEach((p) => payment(2000, p, p, this.dealer, 0).forEach((x, q) => (delta[q] += x))); else if (n && n < 4) tenpai.forEach((t, p) => (delta[p] += t ? 3000 / n : -3000 / (4 - n)));
    this.done({ type: "draw", tenpai, delta, flow });
  }
  abort(why) { this.done({ type: "abort", why, delta: [0, 0, 0, 0] }); }
  done(r) { this.phase = "end"; r.delta.forEach((n, p) => (this.scores[p] += n)); this.result = r; }
}
const pickKinds = (h, k) => { const a = h.filter((i) => kind(i) === k), r = a.find(isRed), n = a.find((i) => !isRed(i)); return [n, r].filter((x) => x !== undefined); };

// ── 한 판(여러 국)
export const shuffleWall = (r) => { const w = Array.from({ length: 136 }, (_, i) => i); for (let i = 135; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [w[i], w[j]] = [w[j], w[i]]; } return w; };
/** len: 0 한 국, 1 동풍전, 2 반장전 */
export function newMatch(len, dealer = 0) { return { len, first: dealer, hand: 0, honba: 0, sticks: 0, scores: [25000, 25000, 25000, 25000], n: 0, over: false }; }
export const roundOf = (m, wall) => new Round({ wall, dealer: (m.first + m.hand) % 4, wind: (m.hand >> 2) % 4, scores: m.scores, honba: m.honba, sticks: m.sticks });
export const rankOrder = (m) => [0, 1, 2, 3].sort((a, b) => m.scores[b] - m.scores[a] || ((a - m.first + 4) % 4) - ((b - m.first + 4) % 4));
export function advance(m, rd) {
  const r = rd.result, stay = r.type === "win" ? r.wins.some((w) => w.p === rd.dealer) : r.type === "abort" || r.tenpai[rd.dealer], n = { ...m, scores: [...rd.scores], sticks: rd.sticks, n: m.n + 1 }; n.honba = r.type === "win" && !stay ? 0 : m.honba + 1; if (!stay) n.hand++;
  const top = Math.max(...n.scores), lastHand = m.len * 4 - 1, order = rankOrder(n);
  if ((m.len === 0 && r.type !== "abort") || n.scores.some((x) => x < 0)) n.over = true;
  else if (m.hand > lastHand && top >= 30000 && r.type !== "abort") n.over = true;
  else if (n.hand > lastHand && !stay && top >= 30000) n.over = true;
  else if (m.hand >= lastHand && stay && r.type !== "abort" && order[0] === rd.dealer && top >= 30000) n.over = true;
  else if (n.hand > lastHand + 4) n.over = true;
  if (n.over && n.sticks) { n.scores[order[0]] += n.sticks * 1000; n.sticks = 0; } return n;
}
