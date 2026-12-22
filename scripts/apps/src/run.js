import { T, createStage, canvasTex, FONT, box, cyl, ball, cone, fuse, vmat, pool, debris, call } from "./games-3d.js";
import { createGame, $, el, bestOf, days, clamp, rnd, pick, num, sound, noGL, tap, vibrate, calm, rng, shuffle, today } from "./games-common.js";
const LANE = 1.75, ROAD = LANE * 3 + .7, FAR = -78, best = bestOf("ff-run-best"), streak = days("run"), dayBest = () => bestOf(`ff-run-day-${today()}`);
const ZONES = [
  { name: "골목길", sky: "#bfe6f2", road: "#8d949b", side: "#e9d9b0" }, { name: "시장", sky: "#ffe3a3", road: "#a58f78", side: "#f1c98c" },
  { name: "한강 다리", sky: "#9fd8f0", road: "#7f8d99", side: "#3fa5cf" }, { name: "벚꽃길", sky: "#ffd9e2", road: "#a3979c", side: "#b8d98c" }, { name: "회사 앞", sky: "#ffc489", road: "#808790", side: "#cfd3d6" },
];
const WHY = { cone: ["라바콘이 먼저 시비를 걸었습니다", "라바콘과 정면으로 인사했습니다"], bag: ["누가 버린 쓰레기봉투에 안겼습니다", "분리수거의 날인 줄 몰랐습니다"], pigeon: ["비둘기 회의를 방해했습니다", "비둘기가 비켜 주지 않았습니다"], bar: ["공사 표지판을 이마로 읽었습니다", "고개 숙이는 법을 잊었습니다"], bus: ["마을버스를 온몸으로 잡았습니다", "버스가 저를 못 본 것 같습니다"], van: ["택배차에 배송될 뻔했습니다", "주차된 택배차를 못 봤습니다"] };
let st;
try { st = createStage($("#stage"), { bg: ZONES[0].sky, cam: [0, 4.9, 7.6], look: [0, 1.2, -4.2], fov: 50, floor: null, wide: 6.6 }); } catch (e) { console.error(e); noGL(); throw e; }
const { scene } = st, V = vmat(); scene.fog = new T.Fog(ZONES[0].sky, 34, 76);
Object.assign(st.sun.shadow.camera, { left: -8, right: 8, top: 16, bottom: -6 }); st.sun.position.set(-5, 13, 6); st.sun.target.position.set(0, 0, -6); st.sun.shadow.camera.updateProjectionMatrix();
// 바닥
const road = st.mesh(new T.PlaneGeometry(ROAD, 120).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: ZONES[0].road, roughness: .95 }), [0, 0, -45]); road.castShadow = false;
const side = st.mesh(new T.PlaneGeometry(90, 120).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: ZONES[0].side, roughness: 1 }), [0, -.12, -45]); side.castShadow = false;
for (const s of [-1, 1]) st.mesh(new T.BoxGeometry(.5, .3, 120), "#fff6de", [s * (ROAD / 2 + .25), 0, -45]);
const dash = new T.InstancedMesh(new T.PlaneGeometry(.12, 1.5).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: "#fff6de" }), 60), O = new T.Object3D(); dash.frustumCulled = false; scene.add(dash);
// 공룡: 토스트를 물고 가방을 멨다
const dino = new T.Group(), body = new T.Group(); scene.add(dino); dino.add(body);
const G = "#16b892", GD = "#0f9576", B = "#ffe6a6";
const torso = new T.Mesh(fuse([[box(.92, 1.0, .8, .3, 4), G, [0, .95, 0]], [box(.62, .7, .2, .1, 3), B, [0, .9, -.36]],
  [cone(.3, 1.1, 14), G, [0, .72, .72], [1.95, 0, 0]], [cone(.14, .3, 8), "#ffb81c", [0, 1.42, .4], [.5, 0, 0]], [cone(.12, .26, 8), "#ffb81c", [0, .8, .72], [1, 0, 0]],
  [box(.6, .6, .26, .1), "#0e2230", [0, 1.02, .5]], [box(.44, .2, .1, .04), "#ffb81c", [0, .9, .64]]]), V);
const head = new T.Group(); head.position.set(0, 1.52, -.12);
head.add(new T.Mesh(fuse([[box(.86, .72, .78, .28, 4), G, [0, .28, 0]], [box(.7, .4, .62, .18, 4), G, [0, .14, -.5]], [ball(.13), "#fffdf6", [-.36, .46, -.2]], [ball(.13), "#fffdf6", [.36, .46, -.2]], [ball(.07), "#0e2230", [-.4, .47, -.29]], [ball(.07), "#0e2230", [.4, .47, -.29]],
  [box(.5, .42, .08, .04), "#e6b35c", [.3, .1, -.8], [.2, 0, .25]], [box(.4, .33, .1, .03), "#fff1c9", [.3, .1, -.8], [.2, 0, .25]], [cone(.14, .32, 8), "#ffb81c", [0, .7, .1], [.2, 0, 0]], [cone(.13, .28, 8), "#ffb81c", [0, .55, .36], [.9, 0, 0]]]), V));
const legG = fuse([[box(.3, .5, .34, .12, 3), GD, [0, -.2, 0]], [box(.34, .18, .5, .08, 3), GD, [0, -.42, -.08]]]), legs = [-1, 1].map((s) => { const m = new T.Mesh(legG, V); m.position.set(s * .25, .5, 0); return m; });
const armG = fuse([[box(.16, .42, .18, .07, 3), GD, [0, -.14, 0]]]), arms = [-1, 1].map((s) => { const m = new T.Mesh(armG, V); m.position.set(s * .53, 1.2, -.05); return m; });
const tie = new T.Mesh(fuse([[box(.7, .14, .7, .06), "#ff4b33", [0, 0, .05]], [box(.18, .6, .06, .03), "#ff4b33", [.3, .06, .62], [1.1, 0, .1]]]), V); tie.position.set(0, 1.46, -.05);
body.add(torso, head, ...legs, ...arms, tie); body.traverse((m) => { if (m.isMesh) m.castShadow = true; });
const shield = new T.Mesh(new T.TorusGeometry(.95, .07, 10, 40), st.mat("#ffb81c")); shield.rotation.x = Math.PI / 2; dino.add(shield);
// 장애물. h: 뛰어넘을 높이, bar: 아래로 숙이기, len: 앞뒤 길이
const sign = canvasTex(256, 128, (g, w, h) => { g.fillStyle = "#ffb81c"; g.fillRect(0, 0, w, h); g.fillStyle = "#0e2230"; g.font = `76px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("공사 중", w / 2, h / 2 + 5); });
const mk = (geo, add) => () => { const m = new T.Mesh(geo, V); m.castShadow = m.receiveShadow = true; add?.(m); return m; };
const conesG = fuse([-.45, .45].flatMap((x) => [[box(.62, .1, .62, .04), "#0e2230", [x, .05, 0]], [cyl(.05, .25, .85, 14), "#ff4b33", [x, .5, 0]], [cyl(.115, .175, .2, 14), "#fffdf6", [x, .55, 0]]]));
const bagG = fuse([[ball(.44), "#2f6f8f", [-.35, .36, 0], [0, 0, 0], [1, .85, .9]], [ball(.4), "#fffdf6", [.38, .33, .05], [0, 0, 0], [1, .85, .9]], [cone(.16, .24, 8), "#2f6f8f", [-.35, .78, 0], [Math.PI, 0, 0]], [cone(.15, .22, 8), "#fffdf6", [.38, .7, .05], [Math.PI, 0, 0]], [box(.5, .34, .4, .03), "#d9a566", [0, .17, .45]]]);
const pigG = fuse([[-.5, 0], [.05, .35], [.5, -.1]].flatMap(([x, z]) => [[ball(.24), "#8fa0ab", [x, .34, z], [0, 0, 0], [.85, .85, 1.25]], [ball(.14), "#4f8f86", [x, .62, z + .24]], [cone(.05, .14, 6), "#ffb81c", [x, .6, z + .42], [1.57, 0, 0]], [cyl(.025, .025, .2, 5), "#ff4b33", [x - .06, .1, z]], [cyl(.025, .025, .2, 5), "#ff4b33", [x + .06, .1, z]]]));
const barG = fuse([[cyl(.07, .07, 2.3, 10), "#0e2230", [-.78, 1.15, 0]], [cyl(.07, .07, 2.3, 10), "#0e2230", [.78, 1.15, 0]], [box(1.66, .78, .16, .05), "#ffb81c", [0, 1.72, 0]], ...[-.6, -.2, .2, .6].map((x) => [box(.2, .2, .18, .02), "#ff4b33", [x, 1.24, 0]])]);
const wheel = (x, z, r = .32) => [cyl(r, r, .22, 16), "#0e2230", [x, r, z], [0, 0, Math.PI / 2]];
const busG = fuse([[box(1.5, 1.9, 5, .22, 3), "#16b892", [0, 1.35, 0]], [box(1.53, .62, 4.3, .06), "#cfeaf5", [0, 1.72, 0]], [box(1.3, .8, .1, .05), "#cfeaf5", [0, 1.62, 2.48]], [box(1.2, .3, .1, .04), "#fffdf6", [0, 2.12, 2.5]], [box(1.52, .16, 5.02, .04), "#fffdf6", [0, 1.05, 0]], [box(.28, .2, .1, .04), "#ff4b33", [-.52, .72, 2.5]], [box(.28, .2, .1, .04), "#ff4b33", [.52, .72, 2.5]], ...[-1.6, 1.6].flatMap((z) => [wheel(-.68, z), wheel(.68, z)])]);
const vanG = fuse([[box(1.46, 1.85, 2.4, .1, 2), "#fffdf6", [0, 1.35, .3]], [box(1.36, 1.2, 1, .2, 3), "#2aa9e0", [0, .98, -1.3]], [box(1.5, .3, 2.42, .03), "#ff4b33", [0, 1.15, .3]], [box(.06, 1.6, .06, .02), "#8d949b", [0, 1.36, 1.51]], ...[-1.2, .9].flatMap((z) => [wheel(-.64, z, .28), wheel(.64, z, .28)]), [box(.5, .45, .45, .03), "#d9a566", [-.35, .24, 1.6]]]);
const KIND = { cone: { p: pool(scene, mk(conesG)), h: .72, len: .5 }, bag: { p: pool(scene, mk(bagG)), h: .7, len: .7 }, pigeon: { p: pool(scene, mk(pigG)), h: .62, len: .7 },
  bar: { p: pool(scene, mk(barG, (m) => { const q = new T.Mesh(new T.PlaneGeometry(1.4, .64), new T.MeshBasicMaterial({ map: sign })); q.position.set(0, 1.72, .1); m.add(q); })), bar: 1.12, len: .3 }, bus: { p: pool(scene, mk(busG)), h: 9, len: 5.1 }, van: { p: pool(scene, mk(vanG)), h: 9, len: 3.2 } };
// 삼각김밥과 커피
const kimG = fuse([[cyl(.36, .36, .26, 3), "#fffdf6", [0, 0, 0], [Math.PI / 2, 0, 0]], [box(.3, .3, .29, .02), "#1d3b2f", [0, -.06, 0]]]), kim = pool(scene, () => { const m = new T.Mesh(kimG, V); m.castShadow = true; return m; });
const cupG = fuse([[cyl(.36, .26, .86, 18), "#fffdf6", [0, 0, 0]], [cyl(.38, .38, .12, 18), "#7a4a2b", [0, .48, 0]], [cyl(.35, .3, .38, 18), "#ff4b33", [0, 0, 0], [0, 0, 0], [1.03, 1, 1.03]]]), cup = pool(scene, () => new T.Mesh(cupG, V));
// 길가
const W = ["#fff6de", "#ffd58a", "#f7a08c", "#a9dcc9", "#bcdff0", "#ffc9d3"], AW = ["#ff4b33", "#16b892", "#2aa9e0", "#ffb81c"];
const house = (i) => { const h = 3.2 + (i * 1.7) % 3.6, w = 3.4, p = [[box(w, h, 5.4, .1), W[i % 6], [0, h / 2, 0]], [box(w + .2, .24, 5.6, .06), "#fffdf6", [0, h, 0]], [box(.2, 1.7, 1.1, .04), "#17384a", [w / 2, .85, -1.4]], [box(.2, 1.2, 2.2, .04), "#cfeaf5", [w / 2, 1.05, .7]]]; for (let k = 0; k < 6; k++) p.push([box(1, .18, .8, .05), k % 2 ? "#fffdf6" : AW[i % 4], [w / 2 + .42, 2.05, -2 + k * .8], [0, 0, -.3]]); for (let y = 3; y < h - .6; y += 1.25) for (const z of [-1.6, 0, 1.6]) p.push([box(.14, .72, .8, .04), "#7fb9d1", [w / 2, y, z]]); if (i % 3 === 0) p.push([cyl(.5, .5, .8, 14), "#2aa9e0", [-.6, h + .5, .5]]); return fuse(p); };
const tree = (c) => fuse([[cyl(.12, .17, 1.8, 8), "#7a5638", [0, .9, 0]], [ball(.95, 10, 8), c, [0, 2.5, 0]], [ball(.7, 10, 8), c, [.5, 2.1, .3]], [ball(.62, 10, 8), c, [-.5, 2.2, -.2]]]);
const rail = fuse([[box(.18, .18, 6.2, .04), "#fffdf6", [0, 1.05, 0]], [box(.12, .12, 6.2, .04), "#fffdf6", [0, .6, 0]], ...[-2.4, -.8, .8, 2.4].map((z) => [box(.18, 1.1, .18, .04), "#ff4b33", [0, .5, z]]), [cyl(.06, .08, 4.4, 8), "#0e2230", [.1, 2.2, 0]], [box(.9, .1, .24, .04), "#0e2230", [.45, 4.4, 0]], [box(.4, .08, .2, .03), "#ffb81c", [.75, 4.34, 0]]]);
const stall = (c) => fuse([[box(2, .9, 4, .06), "#c98f56", [0, .45, 0]], ...Array.from({ length: 15 }, (_, i) => [ball(.27, 8, 6), ["#ff4b33", "#ffb81c", "#8fd14f", "#f27b21"][Math.floor(i / 3) % 4], [-.5 + (i % 3) * .5, 1.02, -1.5 + Math.floor(i / 3) * .75]]), ...[-1.9, 1.9].map((z) => [cyl(.05, .05, 2.6, 6), "#0e2230", [.9, 1.3, z]]), ...Array.from({ length: 7 }, (_, k) => [box(2.6, .12, .64, .05), k % 2 ? "#fffdf6" : c, [.1, 2.65, -1.92 + k * .64], [0, 0, -.16]])]);
const office = fuse([[box(4, 11, 5.4, .1), "#7fb3c8", [0, 5.5, 0]], ...Array.from({ length: 8 }, (_, i) => [box(4.1, .16, 5.5, .03), "#fffdf6", [0, 1.4 + i * 1.3, 0]])]);
const HS = Array.from({ length: 6 }, (_, i) => house(i)), GREEN = tree("#5fb56a"), PINK = tree("#ff9fb6"), ST = AW.map(stall);
const props = Array.from({ length: 28 }, (_, i) => { const m = new T.Mesh(HS[0], V); m.receiveShadow = true; scene.add(m); return { m, s: i % 2 ? 1 : -1, z: -Math.floor(i / 2) * 6.2 + 8, k: i }; });
const dress = (p, z) => { const r = p.k % 3, f = [() => r === 2 ? [GREEN, 4.1] : [HS[(p.k * 5 + z) % 6], 5.4], () => r === 1 ? [HS[(p.k * 5) % 6], 5.4] : [ST[p.k % 4], 4.7], () => [rail, 3.4], () => [PINK, r === 2 ? 5.6 : 4], () => r === 2 ? [GREEN, 4.1] : [office, 6]][z](); p.m.geometry = f[0]; p.m.position.x = p.s * f[1]; p.m.rotation.y = p.s > 0 ? Math.PI : 0; };
const boom = debris(st, 220), petals = debris(st, 60, new T.PlaneGeometry(.16, .12));
// 상태. S.r 은 장애물 순서 전용 난수라서 "오늘의 출근길"은 누구에게나 같다.
let S, cam = 0; const reset = (daily) => { for (const o of S?.obs || []) KIND[o.k].p.put(o.m); for (const o of S?.items || []) o.p.put(o.m); S = { d: 0, v: 12, lane: 0, x: 0, y: 0, vy: 0, slide: 0, buf: 0, obs: [], items: [], next: 0, gen: 38, kim: 0, box: 0, coffee: 0, zone: -1, t: 0, dead: 0, inv: 0, n: 0, r: daily ? rng(today() + "run") : Math.random }; };
const tc = new T.Color();
function zone(z) { S.zone = z; const c = ZONES[z % 5]; if (S.d > 5) { call(c.name); sound.ding(); } S.to = c; }
const put = (k, lane, z) => { const o = { k, lane, z: z - KIND[k].len / 2, m: KIND[k].p.get(), fly: 0 }; o.m.position.set(lane * LANE, 0, o.z); o.m.rotation.set(0, 0, 0); S.obs.push(o); };
const food = (lane, z, y, p = kim) => { const m = p.get(); S.items.push({ m, p, x: lane * LANE, y, z }); };
/** 한 줄을 만든다. 어떤 조합이든 뛰거나 숙이거나 비킬 자리가 하나는 있다. at 은 그 줄이 놓이는 거리(m) */
function row(z, at) {
  const R = S.r, low = () => pick(["cone", "bag", "pigeon"], R), tall = () => pick(["bus", "van", "van"], R), L = shuffle([-1, 0, 1], R), hard = clamp(at / 1600, 0, 1), r = R(); let len = 1, free = L[0];
  const cups = S.n % 9 === 7;
  if (r < .34 - hard * .2) { const k = R() < .5 ? low() : pick(["bar", tall()], R); put(k, L[1], z); len = KIND[k].len; if (hard > .2) put(low(), L[2], z); }
  else if (r < .62) { put(tall(), L[1], z); put(tall(), L[2], z); len = 5; if (R() < hard) { put(R() < .5 ? low() : "bar", free, z - 2); if (!cups) { for (let i = 0; i < 3; i++) food(free, z - 5 - i * 1.4, .7); return 9; } } }
  else if (r < .74) { const k = low(); for (const l of L) put(k, l, z); for (let i = 0; i < 5; i++) food(free, z + 3 - i * 1.5, .7 + Math.sin(i / 4 * Math.PI) * 1.5); return 3; }
  else if (r < .85) { for (const l of L) put("bar", l, z); for (let i = 0; i < 4; i++) food(free, z + 2 - i * 1.3, .5); return 2; }
  else { put(low(), L[0], z); put("bar", L[1], z); put(tall(), L[2], z); len = 5; for (let i = 0; i < 4; i++) food(free, z + 2.2 - i * 1.5, .7 + Math.sin(i / 3 * Math.PI) * 1.4); if (cups) food(L[1], z - 5, .9, cup); return len; }
  if (cups) food(free, z - 1, .9, cup); else for (let i = 0; i < 5; i++) food(free, z + 1.5 - i * 1.4, .7);
  return len;
}
const jump = () => { if (!g.playing || S.dead) return; if (S.y <= .02) { S.vy = 9.6; S.slide = 0; sound.jump(); } else S.buf = .14; }, slide = () => { if (!g.playing || S.dead) return; S.slide = .62; if (S.y > .05) S.vy = -17; sound.whoosh(); }, move = (d) => { if (!g.playing || S.dead) return; const l = clamp(S.lane + d, -1, 1); if (l !== S.lane) { S.lane = l; sound.tick(.6); } };
const T_LEFT = tap(() => move(-1)), T_RIGHT = tap(() => move(1)), J = tap(jump), D = tap(slide);
const g = createGame({ slug: "run", unit: "m", keys: { ArrowLeft: T_LEFT, KeyA: T_LEFT, ArrowRight: T_RIGHT, KeyD: T_RIGHT, ArrowUp: J, KeyW: J, Space: J, ArrowDown: D, KeyS: D },
  song: { bpm: 138, lead: [72, 0, 76, 79, 0, 76, 74, 0, 72, 0, 69, 72, 0, 74, 76, 0, 77, 0, 76, 74, 0, 72, 74, 0, 67, 0, 71, 74, 0, 72, 0, 0], bass: [48, 0, 55, 0, 48, 0, 55, 0, 45, 0, 52, 0, 45, 0, 52, 0, 41, 0, 48, 0, 41, 0, 48, 0, 43, 0, 50, 0, 43, 0, 47, 0], drum: "x.o.x.oo" },
  start(m) { reset(m === "daily"); zone(0); hud(); cam = 0; st.view([0, 4.9, 7.6], [0, 1.2, -4.2], .8).then(() => { cam = 1; }); call("늦었다!"); }, home(ov) { cam = 0; const w = innerWidth > 819; st.view([2.6, 2.5, -7], [w ? -1.7 : 0, w ? 1 : -1.5, 0], .01); ov.querySelector("#hb").textContent = [best.v && `최고 ${num(best.v)}m`, dayBest().v && `오늘의 출근길 ${num(dayBest().v)}m`].filter(Boolean).join(" · "); ov.querySelector("#days").append(streak.row()); } });
const kEl = $("#k"), dEl = $("#d"), cEl = $("#c"), clock = () => { const s = 8 * 3600 + 50 * 60 + Math.floor(S.t * 5); return `${String(Math.floor(s / 3600)).padStart(2, "0")}:${String(Math.floor(s / 60) % 60).padStart(2, "0")}`; };
function hud() { dEl.textContent = num(Math.floor(S.d)) + "m"; kEl.textContent = S.box ? "도시락 있음" : `김밥 ${S.kim % 25}/25`; cEl.textContent = clock(); if (g.score(S.d)) { call("친구 기록 돌파!"); sound.win(); } }
function crash(o) {
  if (S.coffee > 0) { o.fly = 1; boom(o.m.position.x, 1, 0, ["#ffb81c", "#ff4b33", "#fffdf6"], 16, 6); sound.crack(); return; }
  if (S.box) { S.box = 0; S.inv = 1.2; o.fly = 1; sound.crack(); boom(S.x, 1, 0, ["#fffdf6", "#1d3b2f", "#ffb81c"], 20, 5); call("도시락이 막았다"); vibrate(60); return; }
  S.dead = .001; S.why = o.k; S.vy = 6; sound.hit(); vibrate([60, 40, 120]); st.shake(.35); boom(S.x, 1.2, -.3, ["#e6b35c", "#fff1c9", "#ff4b33"], 26, 6);
  const m = Math.floor(S.d), daily = g.mode === "daily", nb = best.put(m); if (daily) dayBest().put(m); const n = streak.mark(), why = pick(WHY[o.k]), late = m >= 2000 ? "정시 출근" : m >= 1200 ? "5분 지각" : m >= 600 ? "30분 지각" : "반차 처리";
  g.over([el("div", { class: "slip" }, el("h2", {}, "지각 사유서"), el("dl", {}, el("dt", {}, "사유"), el("dd", {}, why + "."), el("dt", {}, "달린 거리"), el("dd", { class: "n" }, num(m) + "m"), el("dt", {}, "주운 김밥"), el("dd", {}, S.kim + "개")), el("span", { class: "seal" }, late)), el("p", {}, nb ? "최고 기록이에요!" : daily ? `오늘 내 최고 ${num(dayBest().v)}m` : `최고까지 ${num(best.v - m)}m 모자라요`, n > 1 ? ` ${n}일째 출근 중` : "")],
    `[지각 사유서] ${why}. ${daily ? "오늘의 출근길 " : ""}${num(m)}m 달리고 ${late}. 이 기록 넘어 볼래요?`, { score: m, delay: 1000, again: "다시 뛰기" });
}
let sx = 0, sy = 0, used = false; const h = g.host;
h.addEventListener("pointerdown", (e) => { sx = e.clientX; sy = e.clientY; used = !g.playing; });
h.addEventListener("pointermove", (e) => { if (!g.playing || !(e.buttons || e.pointerType === "touch")) return; const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.hypot(dx, dy) < 26) return; if (Math.abs(dx) > Math.abs(dy)) move(Math.sign(dx)); else dy < 0 ? jump() : slide(); used = true; sx = e.clientX; sy = e.clientY; });
h.addEventListener("pointerup", (e) => { if (g.playing && !used && !e.target.closest("button")) jump(); });
reset(); S.to = ZONES[0]; props.forEach((p) => dress(p, 0)); let off = 0;
st.onTick((dt, time) => {
  const play = g.playing, idle = g.state === "idle"; if (g.state === "pause") return; dt = Math.min(dt, .05); const boost = S.coffee > 0 ? 1.45 : 1; let dv = idle ? dt * 7 : 0;
  if (play && !S.dead) {
    S.t += dt; S.v = Math.min(28, 13.5 + S.d / 140); const v = S.v * boost; dv = v * dt; S.d += dv; S.coffee = Math.max(0, S.coffee - dt); S.inv = Math.max(0, S.inv - dt); step(dt, v);
    const z = Math.floor(S.d / 420); if (z !== S.zone) zone(z); if (S.d > 2000 && !S.win) { S.win = 1; call("출근 성공!"); sound.win(); st.burst([0, 3, -3], 80); } hud();
  } else if (S.dead && !idle) { S.dead += dt; S.vy -= 22 * dt; S.y = Math.max(0, S.y + S.vy * dt); body.rotation.x = Math.min(1.5, S.dead * 5); body.position.y = .25 * Math.min(1, S.dead * 3); }
  if (idle) { off += dv; if (S.dead) reset(); S.y = 0; }
  const z0 = idle ? off : S.d;
  for (let i = 0; i < 60; i++) { O.position.set((i % 2 ? .5 : -.5) * LANE, .012, 6 - Math.floor(i / 2) * 3 + z0 % 3); O.updateMatrix(); dash.setMatrixAt(i, O.matrix); } dash.instanceMatrix.needsUpdate = true;
  for (const p of props) { p.z += dv; if (p.z > 14) { p.z -= 86.8; p.k += 5; dress(p, idle ? 0 : S.zone % 5); } p.m.position.z = p.z; }
  const k = 1 - Math.exp(-dt * 1.5), to = S.to || ZONES[0]; scene.background.lerp(tc.set(to.sky), k); scene.fog.color.copy(scene.background); road.material.color.lerp(tc.set(to.road), k); side.material.color.lerp(tc.set(to.side), k);
  if (S.zone % 5 === 3 && play && Math.random() < dt * 10) petals(rnd(-4, 4), 4, rnd(-14, -2), ["#ffb3c6", "#fff"], 1, 1, { g: 1.2, life: 2.4, vz: 6 });
  // 공룡 움직임
  const run = play && !S.dead || idle, w = time * (idle ? 11 : 9 + S.v * .32), air = S.y > .05, sl = play && S.slide > 0;
  if (run) { legs.forEach((l, i) => { l.rotation.x = air ? (i ? .9 : -.7) : Math.sin(w + i * Math.PI) * .95; l.position.y = .5 + (air ? 0 : Math.max(0, Math.cos(w + i * Math.PI)) * .16); }); arms.forEach((a, i) => { a.rotation.x = air ? -2.4 : .6 + Math.sin(w + (1 - i) * Math.PI) * .6; }); body.position.y = air || calm ? 0 : Math.abs(Math.sin(w)) * .09; const q = 1 - Math.exp(-dt * 18); body.rotation.x += ((sl ? -1.05 : -.12) - body.rotation.x) * q; body.scale.y += ((sl ? .7 : 1) - body.scale.y) * q; body.rotation.z += (clamp((S.lane * LANE - S.x) * -.22, -.3, .3) - body.rotation.z) * q; tie.rotation.x = .1 + Math.sin(w) * .1; head.rotation.x = sl ? .8 : Math.sin(w * 2) * .04; }
  S.x += (S.lane * LANE - S.x) * (1 - Math.exp(-dt * 15)); dino.position.set(S.x, S.y, 0); shield.visible = !!S.box || S.coffee > 0; shield.rotation.z += dt * 3; shield.position.y = .5 + Math.sin(time * 4) * .1; shield.material.color.set(S.coffee > 0 ? "#ff4b33" : "#ffb81c"); dino.visible = !(S.inv > 0 && Math.floor(time * 14) % 2);
  if (!cam) return; const q = 1 - Math.exp(-dt * 7); st.eye.x += (S.x * .45 - st.eye.x) * q; st.at.x = st.eye.x * .8; st.eye.z += ((S.coffee > 0 ? 8.8 : 7.6) - st.eye.z) * q * .5;
});
function step(dt, v) {
  S.slide = Math.max(0, S.slide - dt); S.buf = Math.max(0, S.buf - dt); if (S.y > 0 || S.vy > 0) { S.vy -= 26 * dt; S.y += S.vy * dt; if (S.y <= 0) { S.y = 0; S.vy = 0; if (S.buf > 0) jump(); else boom(S.x, .1, .2, ["#fff6de"], 5, 1.5, { life: .35 }); } }
  // 장애물 자리는 시간이 아니라 달린 거리로 정한다. 그래야 오늘의 코스가 커피와 상관없이 같다.
  while (S.d - FAR > S.gen) { S.n++; const at = S.gen, len = row(-(at - S.d), at), sp = Math.min(28, 13.5 + at / 140); S.gen = at + len + sp * clamp(1.12 - at / 9000, .84, 1.12) + 1.5; }
  for (const o of S.obs) { o.z += v * dt; o.m.position.z = o.z; if (o.fly) { o.fly += dt; o.m.position.y += 9 * dt; o.m.position.x += (o.lane || 1) * 14 * dt; o.m.rotation.z -= 9 * dt; continue; }
    const K = KIND[o.k]; if (o.k === "pigeon" && o.z > -4 && S.y > .3) o.m.position.y += 7 * dt;
    if (S.inv <= 0 && Math.abs(o.z) < K.len / 2 + .3 && Math.abs(o.lane * LANE - S.x) < 1.02 && (K.bar ? S.slide <= 0 || S.y > .5 : S.y < K.h)) { crash(o); if (S.dead) return; } }
  S.obs = S.obs.filter((o) => { if (o.z > 11) { KIND[o.k].p.put(o.m); return false; } return true; });
  S.items = S.items.filter((o) => { o.z += v * dt; if (S.coffee > 0 && o.z > -7) o.x += (S.x - o.x) * .2; o.m.position.set(o.x, o.y + Math.sin(S.t * 5 + o.z) * .06, o.z); o.m.rotation.y = S.t * 3;
    if (Math.abs(o.z) < .8 && Math.abs(o.x - S.x) < .95 && Math.abs(o.y - (S.y + .8)) < 1.15) { o.p.put(o.m); if (o.p === cup) { S.coffee = 4.5; call("커피 충전!"); sound.win(); } else { S.kim++; sound.ding(1 + (S.kim % 5) * .08); if (S.kim % 25 === 0 && !S.box) { S.box = 1; call("도시락 완성"); } } return false; }
    if (o.z > 9) { o.p.put(o.m); return false; } return true; });
}
g.ready(); window.__t = { get S() { return S; }, KIND, LANE, move, jump, slide, st };
