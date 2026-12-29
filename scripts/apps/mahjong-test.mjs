#!/usr/bin/env node
// 마작 규칙 검산. 실행: node scripts/apps/mahjong-test.mjs [대국 수]
import * as M from "./src/mahjong-core.js"; import * as A from "./src/mahjong-ai.js";
let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log("✗", m); } };
const rng = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** "123m 456p 0s 77z" → 번호. 0 은 적도라 */
const H = (s, used = new Set()) => s.trim().split(/\s+/).flatMap((g) => { const b = { m: 0, p: 9, s: 18, z: 27 }[g.at(-1)]; return [...g.slice(0, -1)].map((d) => { const k = b + (d === "0" ? 4 : +d - 1); let i = d === "0" ? k * 4 : k * 4 + (b < 27 && d === "5" ? 1 : 0); while (used.has(i)) i++; used.add(i); return i; }); });
/** 손패(마지막이 화료패), 부른 것 [["pon","555z"],...] */
const S = (hand, o = {}) => { const u = new Set(), h = H(hand, u), melds = (o.melds || []).map(([t, s]) => { const ids = H(s, u); return { t, k: Math.min(...ids.map(M.kind)), ids }; }); return M.score({ seat: 1, round: 0, ...o, hand: h, win: h.at(-1), melds, dora: o.dora ? H(o.dora) : [], ura: [] }); };
const T = (name, hand, o, han, fu, ids) => { const s = S(hand, o), got = s && `${s.yakuman ? "Y" + s.yakuman : s.han}/${s.fu} ${s.yaku.map((y) => y[2])}`; ok(s && (s.yakuman ? "Y" + s.yakuman === han : s.han === han && s.fu === fu) && ids.split(" ").every((i) => s.yaku.some((y) => y[2] === i)) && s.yaku.length === ids.split(" ").length, `${name}: 기대 ${han}/${fu} ${ids}, 결과 ${got}`); };
T("핑후 쯔모", "234m 567m 345p 678s 9s 9s".replace("9s 9s", "99s").replace("678s 99s", "99s 678s"), { tsumo: 1 }, 2, 20, "tsumo pinfu");
T("핑후 론", "234m 567m 345p 99s 678s", {}, 1, 30, "pinfu");
T("리치 일발 쯔모 핑후 탕야오", "234m 567m 345p 88s 678s", { riichi: 1, ippatsu: 1, tsumo: 1 }, 5, 20, "riichi ippatsu tsumo pinfu tanyao");
T("간짱은 핑후 아님", "234m 567m 345p 88s 68s 7s", {}, 1, 40, "tanyao");
T("변짱", "234m 567m 345p 88s 12s 3s", { riichi: 1 }, 1, 40, "riichi");
T("역패 머리는 핑후 아님", "234m 567m 345p 55z 678s", { riichi: 1 }, 1, 40, "riichi");
T("자풍 머리는 핑후 아님", "234m 567m 345p 22z 678s", { riichi: 1 }, 1, 40, "riichi");
T("객풍 머리는 핑후", "234m 567m 345p 44z 678s", { riichi: 1 }, 2, 30, "riichi pinfu");
T("치또이 론", "1133m 5577p 2299s 4z 4z", {}, 2, 25, "chiitoi");
T("치또이 탕야오 쯔모", "2233m 5577p 2288s 4s 4s", { tsumo: 1 }, 4, 25, "chiitoi tanyao tsumo");
T("이페코", "223344m 678p 99s 45s 6s", {}, 2, 30, "pinfu iipeiko");
T("량페코는 치또이보다 우선", "223344m 667788p 5s 5s", {}, 4, 40, "tanyao ryanpeiko");
T("부른 탕야오는 30부", "234m 567m 88s 678s", { melds: [["chi", "345p"]] }, 1, 30, "tanyao");
T("역패 백 부름", "234m 567m 88s 678s", { melds: [["pon", "555z"]] }, 1, 30, "haku");
T("동장 서가 장풍 안깡", "234m 567m 88s 678s", { melds: [["ankan", "1111z"]], seat: 2 }, 1, 70, "round");
T("더블동", "234m 567m 88s 678s", { melds: [["pon", "111z"]], seat: 0 }, 2, 30, "seat round");
T("삼색 부름", "234m 88s 67s 8s", { melds: [["chi", "234p"], ["chi", "234s"]] }, 2, 30, "tanyao sanshoku");
T("삼색 멘젠", "234m 234p 234s 99m 67s 8s", {}, 3, 30, "pinfu sanshoku");
T("일통", "123456789m 99s 67p 8p", {}, 3, 30, "pinfu ittsu");
T("찬타", "123m 789p 123s 111z 9s 9s", {}, 3, 40, "round chanta");
T("준찬타 부름", "123m 789p 9s 9s", { melds: [["chi", "123s"], ["pon", "111m"]] }, 2, 30, "junchan");
T("또이또이 산안커", "222m 555p 888s 44z", { melds: [["pon", "333s"]], tsumo: 0 }, 4, 40, "toitoi sanankou");
T("샤보 론은 산안커 아님", "222m 555p 44z 88s 8s", { melds: [["pon", "333s"]] }, 2, 40, "toitoi");
T("소삼원", "555z 666z 77z 234m 67p 8p", {}, 4, 50, "haku hatsu shousangen");
T("혼노두 또이", "111m 999p 11z", { melds: [["pon", "999s"], ["pon", "222z"]], seat: 3 }, 4, 50, "toitoi honroutou");
T("혼일색 멘젠", "123m 456m 789m 44z 67m 8m", {}, 6, 30, "pinfu ittsu honitsu");
T("청일색 부름", "123m 456m 99m 67m 8m", { melds: [["chi", "234m"]] }, 5, 30, "chinitsu");
T("삼색동각", "222m 222p 88s 67s 8s", { melds: [["pon", "222s"]] }, 3, 40, "tanyao doukou");
T("영상개화", "234m 567m 88s 678s", { melds: [["ankan", "2222p"]], tsumo: 1, rinshan: 1 }, 3, 40, "tsumo rinshan tanyao");
T("도라만으로는 못 남", "123m 567m 99s 678s", { melds: [["chi", "345p"]], last: 1, dora: "8s" }, 3, 30, "houtei dora");
ok(S("123m 567m 99s 678s", { melds: [["chi", "345p"]], dora: "8s" }) === null, "역 없으면 못 난다");
T("적도라", "340m 567m 345p 88s 678s", {}, 3, 30, "pinfu tanyao red");
T("국사", "19m 19p 19s 1234567z 1m", {}, "Y2", 0, "kokushi13"); T("국사 단기", "19m 19p 19s 123456z 1z 7z", {}, "Y1", 0, "kokushi");
T("대삼원", "555z 666z 777z 234m 8p 8p", {}, "Y1", 0, "daisangen"); T("스안커 단기", "222m 555p 888s 444z 1p 1p", {}, "Y2", 0, "suuankou2"); T("스안커 쯔모", "222m 555p 888s 11p 44z 4z", { tsumo: 1 }, "Y1", 0, "suuankou");
T("소사희", "111z 222z 333z 44z 67p 8p", {}, "Y1", 0, "shousuushi"); T("대사희 단기", "111z 222z 333z 444z 8p 8p", {}, "Y4", 0, "suuankou2 daisuushi"); T("자일색 치또이", "1122334455667z 7z", {}, "Y1", 0, "tsuuiisou"); T("녹일색", "22334466888s 66z 6z", {}, "Y1", 0, "ryuuiisou");
T("청노두", "111m 999m 111p 99p", { melds: [["pon", "999s"]] }, "Y1", 0, "chinroutou"); T("순정구련", "1112345678999m 5m", {}, "Y2", 0, "chuuren9"); T("구련", "1112345678 99m".replace(" ", "") + " 5m 9m", {}, "Y1", 0, "chuuren"); T("천화", "234m 567m 345p 99s 678s", { tsumo: 1, first: 1, seat: 0 }, "Y1", 0, "tenhou");
// 표로 알려진 점수(자/친, 론/쯔모)
for (const [h, f, ron, dron, a, b] of [[1, 30, 1000, 1500, 300, 500], [1, 40, 1300, 2000, 400, 700], [1, 50, 1600, 2400, 400, 800], [2, 25, 1600, 2400, 400, 800], [2, 30, 2000, 2900, 500, 1000], [2, 40, 2600, 3900, 700, 1300], [3, 30, 3900, 5800, 1000, 2000], [3, 40, 5200, 7700, 1300, 2600], [3, 60, 7700, 11600, 2000, 3900], [3, 70, 8000, 12000, 2000, 4000], [4, 25, 6400, 9600, 1600, 3200], [4, 30, 7700, 11600, 2000, 3900], [4, 40, 8000, 12000, 2000, 4000], [6, 30, 12000, 18000, 3000, 6000], [8, 30, 16000, 24000, 4000, 8000], [11, 30, 24000, 36000, 6000, 12000], [13, 30, 32000, 48000, 8000, 16000]]) {
  const s = M.basePoints(h, f); ok(M.payment(s, 1, 2, 0, 0)[1] === ron, `${h}판${f}부 론 ${ron}`); ok(M.payment(s, 0, 2, 0, 0)[0] === dron, `${h}판${f}부 친 론 ${dron}`); const d = M.payment(s, 1, 1, 0, 0); ok(-d[2] === a && -d[0] === b, `${h}판${f}부 쯔모 ${a}/${b}, 결과 ${d}`); ok(-M.payment(s, 0, 0, 0, 0)[1] === b, `${h}판${f}부 친 쯔모 ${b}올`); }
// 샹텐: 정의대로(한 장 바꿔서 줄어드나) 따져 본 값과 견준다
const r = rng(7), win = (c) => M.splits(c, 4).length > 0 || M.shanten7(c) < 0 || M.shanten13(c) < 0;
for (let t = 0; t < 400; t++) { const suits = [[0, 9], [0, 18], [18, 34]][t % 3], c = new Uint8Array(34); let k = 0; while (k < 13) { const x = suits[0] + Math.floor(r() * (suits[1] - suits[0])); if (c[x] < 4) { c[x]++; k++; } } let w = false, near = false; for (let i = 0; i < 34; i++) if (c[i] < 4) { c[i]++; if (win(c)) w = true; c[i]--; }
  const s = M.shanten(c); if (w) ok(s === 0, `텐파이인데 ${s}`); else { ok(s > 0, `텐파이 아닌데 ${s}: ${c}`); if (s <= 2) { for (let i = 0; i < 34 && !near; i++) if (c[i] < 4) { c[i]++; for (let j = 0; j < 34 && !near; j++) if (c[j] && j !== i) { c[j]--; for (let q = 0; q < 34 && !near; q++) if (c[q] < 4) { c[q]++; if (win(c)) near = true; c[q]--; } c[j]++; } c[i]--; } ok(near === (s === 1), `한 장 모자람 ${near}, 샹텐 ${s}: ${c}`); } } }
// 상황을 직접 만들어 보는 규칙들
const set = (hands, o = {}) => { const rd = new M.Round({ wall: M.shuffleWall(rng(3)), ...o }), u = new Set(); rd.hands = hands.map((h) => (h ? H(h, u).sort((a, b) => a - b) : [])); let f = 0; const rest = Array.from({ length: 136 }, (_, i) => i).filter((i) => !u.has(i)); rd.hands.forEach((h, p) => { if (!hands[p]) while (h.length < 13) h.push(rest[f += 7]); }); rd.drawn = [-1, -1, -1, -1]; rd.phase = "act"; rd.turn = o.turn ?? 0; rd.calls = 1; rd.wall = [...rd.wall]; for (const [i, k] of [[130, 27], [131, 27]]) rd.wall[i] = k * 4 + 3; return rd; };
const toss = (rd, p, k, x = {}) => rd.act(p, { t: "discard", id: rd.hands[p].find((i) => M.kind(i) === k), ...x });
{ const ten = "234m 567m 345p 99s 67s", rd = set(["8s 1122334455667z", ten, "234p 567p 345m 99p 67s", null]); toss(rd, 0, 25); const a = rd.calls_(1), b = rd.calls_(2); ok(a.ron && b.ron, "더블론 가능"); rd.resolve([null, { t: "ron" }, { t: "ron" }, null]); ok(rd.result.wins.length === 2 && rd.result.delta[0] < 0 && rd.result.delta.reduce((x, y) => x + y) === 0, "더블론 정산 " + rd.result.delta); }
{ const rd = set(["8s 1122334455667z", "234m 567m 345p 99s 67s", null, null]); rd.rivers[1].push({ id: 22 * 4 }); toss(rd, 0, 25); ok(!rd.calls_(1).ron, "버린 패 후리텐(5삭을 버렸으면 8삭 론 불가)"); }
{ const rd = set(["88s 112233445566z", "234m 567m 345p 99s 67s", null, null]); toss(rd, 0, 25); ok(rd.calls_(1).ron, "처음엔 론"); rd.resolve([null, null, null, null]); ok(rd.temp[1] === 1 && rd.furiten(1), "넘기면 이번 바퀴 후리텐"); rd.riichi[1] = 0; toss(rd, 1, M.kind(rd.drawn[1])); ok(!rd.temp[1], "내가 버리면 풀림"); }
{ const rd = set([null, "234m 567m 345p 99s 67s", null, null]); rd.hands[0] = H("8s 123456789p 11z"); rd.melds[0] = []; rd.riichi[1] = 1; toss(rd, 0, 25); rd.resolve([null, null, null, null]); ok(rd.stay[1] === 1, "리치 후 넘기면 끝까지 후리텐"); }
{ const rd = set(["8s 1122334455z", "234m 567m 345p 99s 67s", null, null]); rd.melds[0] = [{ t: "pon", k: 25, ids: [101, 102, 103], from: 3 }]; rd.hands[0] = [100, ...H("11223344z 5z")]; rd.act(0, { t: "kakan", k: 25 }); const o = rd.calls_(1); ok(o.ron && o.ron.yaku.some((y) => y[2] === "chankan"), "창깡"); ok(!o.pon.length && !o.chi.length, "가깡에는 론만"); }
{ const rd = set(["4m 1122334455667z", "23m 56m 1m 7m 11p 11s 99s 9p", null, null]); toss(rd, 0, 3); const o = rd.calls_(1).chi; ok(o.length === 3, "4만 치 세 가지, 결과 " + o.length); rd.resolve([null, { t: "chi", ids: o.find((x) => x.some((i) => M.kind(i) === 1)) }, null, null]); ok(!rd.acts(1).discards.some((i) => [0, 3].includes(M.kind(i))), "쿠이카에: 1만·4만은 바로 못 버림"); ok(rd.acts(1).tsumo === null && !rd.acts(1).riichi.length, "부르면 리치 불가"); }
{ const rd = set(["4m 1122334455667z", null, "23m 56m 1m 7m 11p 11s 99s 9p", null]); toss(rd, 0, 3); ok(!rd.calls_(2).chi.length, "치는 바로 앞 사람 것만"); }
{ const h = "1112m 234p 567p 789p", rd = set(["9s 1122334455667z", h, null, null]); rd.riichi[1] = 1; rd.turn = 1; rd.drawn[1] = 3; rd.hands[1] = [...rd.hands[1], 3]; ok(!rd.acts(1).kans.length, "리치 후 기다림이 달라지는 안깡은 불가"); }
{ const h = "111z 234m 567p 99s 78s", rd = set(["9p 2233445566777z", h, null, null]); rd.riichi[1] = 1; rd.turn = 1; rd.hands[1] = [...rd.hands[1].filter((i) => i < 108), 108, 109, 110, 111]; rd.drawn[1] = 111; ok(rd.acts(1).kans.length === 1, "리치 후 동 안깡은 가능"); const live = rd.live; rd.act(1, { t: "ankan", k: 27 }); rd.resolve([null, null, null, null]); ok(rd.live === live - 1 && rd.shown === 2 && rd.rinshan && rd.drawn[1] === rd.wall[135], "안깡: 영상패, 도라 한 장 더, 남은 패 한 장 줄음"); }
{ const rd = set(["7z 1122334455z 66m", "77z 234m 1p 1p", null, null]); rd.melds[1] = [{ t: "pon", k: 31, ids: H("555z"), from: 2 }, { t: "pon", k: 32, ids: H("666z"), from: 3 }]; toss(rd, 0, 33); rd.resolve([null, { t: "pon", ids: rd.calls_(1).pon[0] }, null, null]); ok(rd.pao[1] === 0, "대삼원 책임"); const d = M.payment(8000, 1, 1, 0, 0, 0); ok(d[0] === -32000 && d[2] === 0, "책임지불 쯔모는 혼자 낸다"); const e = M.payment(8000, 1, 2, 0, 0, 0); ok(e[0] === -16000 && e[2] === -16000, "책임지불 론은 반씩"); }
{ const rd = set([null, "1111m 234m 567p 99s 9s", null, null]); ok(!M.waits(M.countOf(H("1111m 234p 567p 789p")), 0).length, "내가 네 장 든 패만 기다리면 텐파이 아님"); void rd; }
{ const rd = set(["1m 1122334455667z", null, null, null]); rd.riichi = [0, 1, 1, 1]; toss(rd, 0, 0, { riichi: true }); rd.resolve([null, null, null, null]); ok(rd.result?.why === "사가리치" && rd.sticks === 1, "사가리치"); }
{ const m = M.newMatch(1), rd = set(["234m 567m 345p 99s 678s", null, null, null]); rd.drawn[0] = rd.hands[0].at(-1); rd.act(0, { t: "tsumo" }); const a = M.advance(m, rd); ok(a.hand === 0 && a.honba === 1, "친이 나면 연장"); const l = { ...m, hand: 3, scores: [25000, 25000, 25000, 25000] }, x = M.roundOf(l, M.shuffleWall(rng(5))); x.phase = "end"; x.result = { type: "draw", tenpai: [false, false, false, false], delta: [0, 0, 0, 0] }; ok(!M.advance(l, x).over, "모두 3만 아래면 남장으로 이어짐"); x.scores = [31000, 23000, 23000, 23000]; ok(M.advance(l, x).over, "3만 넘으면 끝"); }
{ const m = M.newMatch(0), rd = M.roundOf(m, M.shuffleWall(rng(7))); rd.phase = "end"; rd.result = { type: "abort", why: "구종구패", delta: [0, 0, 0, 0] }; ok(!M.advance(m, rd).over, "한 국만에서도 다시 나누면 이어서 둔다"); rd.result = { type: "draw", tenpai: [true, false, false, false], delta: [0, 0, 0, 0] }; ok(M.advance(m, rd).over, "한 국만은 유국이면 끝"); }
// 컴퓨터끼리 끝까지 두며 장부가 맞는지 본다
const games = +process.argv[2] || 60, st = { rounds: 0, win: 0, tsumo: 0, draw: 0, abort: 0, riichi: 0, call: 0, deal: 0, sum: 0, over: 0 }, yk = {}, place = A.STYLE.map(() => [0, 0, 0, 0]), t0 = performance.now(); let slow = 0, steps = 0;
for (let gi = 0; gi < games; gi++) { let m = M.newMatch(1 + (gi % 2), gi % 4), guard = 0;
  while (!m.over) { if (++guard > 60) { ok(false, "끝나지 않는 판"); break; } const rd = M.roundOf(m, M.shuffleWall(r)); let s = 0;
    while (rd.phase !== "end") { if (++s > 400) { ok(false, "끝나지 않는 국"); break; } steps++;
      const seen = [...rd.hands.flat(), ...rd.melds.flat().flatMap((x) => x.ids), ...rd.rivers.flat().filter((x) => !x.called).map((x) => x.id)]; if (new Set(seen).size !== seen.length) ok(false, "같은 패가 두 번"); for (let p = 0; p < 4; p++) { const w = rd.hands[p].length + rd.melds[p].length * 3; if (w !== 13 && !(p === rd.turn && rd.phase === "act" && w === 14)) ok(false, `손패 수 ${w}`); }
      const a = performance.now(); if (rd.phase === "act") { const p = rd.turn, o = rd.acts(p), x = A.choose(rd, p, o, A.STYLE[(p * 5 + gi) % A.STYLE.length]); if (x.t === "discard") ok(o.discards.includes(x.id) && (!x.riichi || o.riichi.includes(x.id)), "둘 수 없는 패"); rd.act(p, x); } else rd.resolve([0, 1, 2, 3].map((p) => { if (p === rd.last.p) return null; const o = rd.calls_(p); return o.ron || o.pon.length || o.chi.length || o.kan ? A.react(rd, p, o, A.STYLE[(p * 5 + gi) % A.STYLE.length]) : null; })); slow = Math.max(slow, performance.now() - a); }
    if (rd.phase !== "end") break; const e = rd.result; st.rounds++; st[e.type]++; st.riichi += rd.riichi.filter(Boolean).length; st.call += [0, 1, 2, 3].filter((p) => rd.open(p)).length; if (e.type === "win") { if (e.from === e.wins[0].p) st.tsumo++; for (const w of e.wins) { st.sum += M.payment(w.score.base, w.p, w.from, rd.dealer, 0)[w.p]; w.score.yaku.forEach((y) => (yk[y[0]] = (yk[y[0]] || 0) + 1)); } }
    const tot = rd.scores.reduce((a, b) => a + b) + rd.sticks * 1000; ok(tot === 100000, `점수 합 ${tot}`); m = M.advance(m, rd); }
  ok(m.scores.reduce((a, b) => a + b) === 100000, "끝난 뒤 점수 합"); M.rankOrder(m).forEach((p, i) => place[(p * 5 + gi) % A.STYLE.length][i]++); }
console.log(`검사 ${n}개, 틀림 ${bad}개`); console.log(`대국 ${games}, 국 ${st.rounds}, ${((performance.now() - t0) / 1000).toFixed(1)}초, 한 수 최대 ${slow.toFixed(0)}ms, 평균 ${((performance.now() - t0) / steps).toFixed(1)}ms`); const pc = (x) => ((x / st.rounds) * 100).toFixed(1) + "%"; console.log(`화료 ${pc(st.win)} (쯔모 ${((st.tsumo / st.win) * 100).toFixed(0)}%), 유국 ${pc(st.draw)}, 도중유국 ${pc(st.abort)}, 한 사람당 리치 ${pc(st.riichi / 4)} 울기 ${pc(st.call / 4)}, 평균 ${Math.round(st.sum / st.win)}점`); console.log("등수", place.map((x, i) => `${A.STYLE[i].name} ${x}`).join(" / ")); if (process.argv[3]) console.log(Object.entries(yk).sort((a, b) => b[1] - a[1]).map((x) => x.join(" ")).join(", ")); process.exit(bad ? 1 : 0);
