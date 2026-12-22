import { T, createStage, box, cyl, ball, cone, fuse, vmat, pool, debris, call } from "./games-3d.js";
import { createGame, $, el, bestOf, days, clamp, rnd, pick, num, sound, noGL, hold, vibrate, rng, today } from "./games-common.js";
const W = 3.5, GAP = 2, PH = .34, best = bestOf("ff-downy-best"), dayBest = () => bestOf(`ff-downy-day-${today()}`), streak = days("downy");
const LAYERS = [
  { name: "지하 주차장", wall: "#c9d3d2", side: "#8f9c9f", top: "#ffb81c", plat: "#6d7b82" }, { name: "지하철", wall: "#bfe3ee", side: "#5c93ab", top: "#fff6de", plat: "#2f7fa3" },
  { name: "옛날 유적", wall: "#f3d9a4", side: "#b9824a", top: "#8fbf5a", plat: "#a8693a" }, { name: "공룡 화석", wall: "#eab98a", side: "#a05c3c", top: "#fff1cf", plat: "#8a4a34" },
  { name: "수정 동굴", wall: "#a9e3d9", side: "#2f8f86", top: "#f2fffb", plat: "#1f746d" }, { name: "마그마", wall: "#ffc08a", side: "#c2452b", top: "#ffd24a", plat: "#7e2f24" },
];
const lay = (f) => Math.min(5, Math.floor(f / 20));
let st; try { st = createStage($("#stage"), { bg: LAYERS[0].wall, cam: [0, 1.2, 17], look: [0, 0, 0], fov: 40, floor: null, wide: 7.9 }); } catch (e) { console.error(e); noGL(); throw e; }
const { scene } = st, V = vmat(); scene.fog = null; Object.assign(st.sun.shadow.camera, { left: -7, right: 7, top: 12, bottom: -9 }); st.sun.shadow.camera.updateProjectionMatrix();
// 단면: 층마다 색이 다른 뒷벽과 옆 흙
const slabs = Array.from({ length: 4 }, () => { const g = new T.Group(), H = 20 * GAP; g.back = new T.Mesh(new T.PlaneGeometry(60, H), new T.MeshStandardMaterial({ roughness: 1 })); g.back.position.set(0, -H / 2, -2.4); g.back.receiveShadow = true; g.sides = [-1, 1].map((s) => { const m = new T.Mesh(new T.BoxGeometry(12, H, 3.4), new T.MeshStandardMaterial({ roughness: .95 })); m.position.set(s * (W + 6.25), -H / 2, -.6); m.receiveShadow = m.castShadow = true; g.add(m); return m; }); g.add(g.back); g.deco = new T.Group(); g.add(g.deco); g.n = -1; scene.add(g); return g; });
const car = (c) => [[box(2.4, .7, .9, .2, 3), c, [0, .55, 0]], [box(1.3, .55, .8, .16, 3), "#cfeaf5", [-.1, 1.05, 0]], [cyl(.27, .27, .95, 14), "#0e2230", [-.7, .27, 0], [Math.PI / 2, 0, 0]], [cyl(.27, .27, .95, 14), "#0e2230", [.7, .27, 0], [Math.PI / 2, 0, 0]]];
const DECO = [
  fuse([...car("#ff4b33"), [box(.6, 5.4, .3, .05), "#fffdf6", [2.1, 1.2, -.3]], [box(.62, .7, .32, .03), "#ffb81c", [2.1, .4, -.3]], [box(.62, .35, .33, .03), "#0e2230", [2.1, .4, -.3]]]),
  fuse([[box(5.4, 1.7, .8, .24, 3), "#fffdf6", [0, .95, 0]], [box(5.42, .3, .82, .05), "#16b892", [0, .55, 0]], ...[-1.8, -.6, .6, 1.8].map((x) => [box(.8, .6, .84, .08), "#7fb9d1", [x, 1.2, 0]]), [box(6, .12, .5, .03), "#5c6b73", [0, -.02, 0]]]),
  fuse([[cyl(.35, .25, .9, 16), "#c8553d", [-1.3, .45, 0]], [cyl(.3, .4, .25, 16), "#c8553d", [-1.3, .95, 0]], [cyl(.38, .38, .1, 16), "#fff6de", [-1.3, .55, 0]], [box(.5, 1.2, .5, .1), "#d9c7a4", [.3, .6, 0]], [box(.5, 1.2, .5, .1), "#d9c7a4", [1.7, .6, 0]], [box(2.3, .45, .8, .14), "#cbb68e", [1, 1.4, 0]]]),
  fuse([[ball(.5), "#fff6de", [-1.7, .8, 0], [0, 0, 0], [1.25, .85, .5]], [box(.7, .22, .3, .08), "#fff6de", [-2.1, .38, 0], [0, 0, .2]], [ball(.13), "#8a4a34", [-1.8, .9, .22]], ...Array.from({ length: 9 }, (_, i) => [box(.2, .24, .24, .08), "#fff6de", [-1.1 + i * .33, .75 + Math.sin(i * .5) * .22, 0]]), ...Array.from({ length: 5 }, (_, i) => [cyl(.04, .03, .8 - Math.abs(i - 2) * .12, 6), "#fff6de", [-.6 + i * .32, .35, .1], [0, 0, -.2]]), [cyl(.07, .07, .9, 6), "#fff6de", [-.7, 0, .1], [0, 0, .3]], [cyl(.07, .07, .9, 6), "#fff6de", [.9, 0, .1], [0, 0, -.3]]]),
  fuse([[cone(.4, 1.9, 6), "#eafffb", [0, .9, 0]], [cone(.3, 1.3, 6), "#7fd6ca", [-.5, .6, .1], [0, 0, .35]], [cone(.28, 1.1, 6), "#c4f2ea", [.5, .5, .1], [0, 0, -.4]], [cone(.2, .8, 6), "#7fd6ca", [.95, .3, 0], [0, 0, -.6]]]),
  fuse([[box(.7, 3.6, .3, .15), "#ff6a2b", [0, .6, -.1]], [box(.34, 3.7, .34, .12), "#ffd24a", [.05, .6, -.05]], [ball(.7), "#ff6a2b", [0, -1.1, 0], [0, 0, 0], [1.6, .5, .5]], [ball(.45), "#ffd24a", [0, -1.05, .15], [0, 0, 0], [1.6, .4, .5]]]),
];
// 뒷그림은 벽 색에 가깝게 흐려서 발판과 헷갈리지 않게 한다
DECO.forEach((q, i) => { const c = new T.Color(LAYERS[i].wall).multiplyScalar(.86), a = q.attributes.color, k = new T.Color(); for (let j = 0; j < a.count; j++) { k.fromBufferAttribute(a, j).lerp(c, i === 5 ? .45 : .72); a.setXYZ(j, k.r, k.g, k.b); } });
const DM = V, dress = (g, n) => { g.n = n; const L = LAYERS[Math.min(5, n)], r = rng("deco" + n); g.position.y = -n * 20 * GAP; g.back.material.color.set(L.wall); g.sides.forEach((m) => m.material.color.set(L.side)); g.deco.clear();
  for (let i = 0; i < 9; i++) { const m = new T.Mesh(DECO[Math.min(5, n)], DM); m.position.set((r() - .5) * 5.4, -2.5 - i * 4.4 - r() * 1.4, -2.1); m.scale.set(.95, .95, .3); g.deco.add(m); }
  const c = new T.Color(L.side).multiplyScalar(.82), pg = new T.IcosahedronGeometry(.42, 0), pm = new T.MeshStandardMaterial({ color: c, roughness: 1, flatShading: true }); for (let i = 0; i < 26; i++) { const m = new T.Mesh(pg, pm); m.position.set((i % 2 ? 1 : -1) * (W + .7 + r() * 6), -r() * 20 * GAP, 1.1); m.rotation.set(r() * 6, r() * 6, 0); m.scale.set(.6 + r(), .5 + r() * .6, .4); g.deco.add(m); } };
// 천장 굴착기
const drill = new T.Group(); scene.add(drill); { const p = [[box(W * 2 + .1, 1.6, 2.2, .1), "#ffb81c", [0, 1.5, 0]]]; for (let i = 0; i < 8; i++) p.push([box(.5, 1.62, .06, .02), "#0e2230", [-3.1 + i * .89, 1.5, 1.1], [0, 0, -.5]]); drill.add(new T.Mesh(fuse(p), V)); }
const bits = Array.from({ length: 7 }, (_, i) => { const m = new T.Mesh(fuse([[cone(.46, .95, 12), "#8d9aa3", [0, 0, 0], [Math.PI, 0, 0]], [box(.7, .09, .7, .03), "#5c6b73", [0, .25, 0], [0, 0, .25]], [box(.42, .09, .42, .03), "#5c6b73", [0, -.05, 0], [0, 0, .25]]]), V); m.position.set(-3 + i, .28, .2); m.castShadow = true; drill.add(m); return m; });
// 발판
const pg = (parts) => fuse(parts), PM = { n: null, crumble: null, spring: null, belt: null, spike: null }; const mkP = (k) => { const w = 2, base = (c, t) => [[box(w, PH, 1.5, .12), c, [0, 0, 0]], [box(w + .04, .12, 1.54, .05), t, [0, PH / 2, 0]]]; return {
  crumble: () => pg([...[-.72, -.25, .25, .72].map((x, i) => [box(.44, PH * .8, 1.3, .07), i % 2 ? "#d9a566" : "#e9c088", [x, i % 2 ? .02 : -.03, 0], [0, 0, i % 2 ? .06 : -.05]])]),
  spring: () => pg([[cyl(.22, .3, .5, 12), "#fff6de", [0, -.16, 0]], [ball(1), "#ff4b33", [0, .05, 0], [0, 0, 0], [1, .24, .75]], ...[[-.5, .3], [.1, .5], [.55, .1]].map(([x, z]) => [ball(.16), "#fffdf6", [x, .22, z], [0, 0, 0], [1, .5, 1]])]),
  belt: () => pg([[box(w, .3, 1.3, .14, 3), "#3f5561", [0, 0, 0]], ...[-.6, -.2, .2, .6].map((x) => [box(.12, .05, 1.2, .02), "#ffb81c", [x, .17, 0]]), ...[-.8, 0, .8].map((x) => [cyl(.13, .13, 1.36, 10), "#fff6de", [x, -.02, 0], [Math.PI / 2, 0, 0]])]),
  spike: () => pg([...base("#5c6b73", "#8d9aa3"), ...Array.from({ length: 6 }, (_, i) => [cone(.14, .46, 6), "#fffdf6", [-.8 + i * .32, .4, (i % 2 - .5) * .5]])]) }[k](); };
const GEO = Object.fromEntries(["crumble", "spring", "belt", "spike"].map((k) => [k, mkP(k)])), NG = LAYERS.map((L) => fuse([[box(2, PH, 1.5, .12), L.plat, [0, 0, 0]], [box(2.04, .13, 1.54, .05), L.top, [0, PH / 2, 0]]]));
const plats = pool(scene, () => { const m = new T.Mesh(NG[0], V); m.castShadow = m.receiveShadow = true; return m; });
const spud = pool(scene, () => { const m = new T.Mesh(fuse([[ball(.26), "#b8436b", [0, 0, 0], [0, 0, .6], [1.35, .8, .8]], [ball(.1), "#ffe08a", [.3, .2, 0], [0, 0, .6], [.5, 1, 1]], [cone(.09, .2, 6), "#5fb56a", [-.34, -.2, 0], [0, 0, 2.2]]]), V); m.castShadow = true; return m; });
// 두더지
const mole = new T.Group(), mb = new T.Group(); mole.add(mb); scene.add(mole);
mb.add(new T.Mesh(fuse([[ball(.46, 22, 16), "#7a5140", [0, .42, 0], [0, 0, 0], [1, 1.05, .9]], [ball(.33), "#d9b08c", [0, .34, .2], [0, 0, 0], [.9, .95, .75]], [ball(.13), "#ff8fa8", [0, .52, .46]], [ball(.06), "#0e2230", [-.17, .64, .36]], [ball(.06), "#0e2230", [.17, .64, .36]], [box(.05, .1, .04, .01), "#fffdf6", [-.03, .38, .45]], [box(.05, .1, .04, .01), "#fffdf6", [.03, .38, .45]],
  [new T.SphereGeometry(.44, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), "#ffb81c", [0, .62, -.02]], [cyl(.5, .5, .06, 20), "#ffb81c", [0, .63, .02]], [cyl(.12, .12, .12, 14), "#fffdf6", [0, .84, .34], [1.3, 0, 0]], [cyl(.16, .16, .1, 14), "#0e2230", [0, .83, .3], [1.3, 0, 0]]]), V));
const paw = fuse([[ball(.17), "#ffb3a0", [0, 0, 0], [0, 0, 0], [1.1, .8, 1]], [cone(.035, .14, 5), "#fff6de", [-.08, -.02, .16], [1.5, 0, 0]], [cone(.035, .14, 5), "#fff6de", [0, -.02, .18], [1.5, 0, 0]], [cone(.035, .14, 5), "#fff6de", [.08, -.02, .16], [1.5, 0, 0]]]), hands = [-1, 1].map((s) => { const m = new T.Mesh(paw, V); m.position.set(s * .47, .36, .14); mb.add(m); return m; }), feet = [-1, 1].map((s) => { const m = new T.Mesh(paw, V); m.position.set(s * .2, .06, .1); mb.add(m); return m; }); mb.traverse((m) => { if (m.isMesh) m.castShadow = true; }); mb.scale.setScalar(1.18);
const boom = debris(st, 160, new T.IcosahedronGeometry(.1, 0));
let S, key = { l: false, r: false };
const reset = (daily) => { for (const p of S?.ps || []) plats.put(p.m); for (const q of S?.sp || []) spud.put(q.m); key.l = key.r = false;
  S = { x: 0, y: .6, vx: 0, vy: 0, cam: -2.6, ps: [], sp: [], n: 0, floor: 0, hp: 3, inv: 0, eat: 0, lay: 0, t: 0, face: 0, on: null, dead: 0, sq: 1, lastSpike: 0, px: 0, r: daily ? rng(today() + "downy") : Math.random };
  add(0, "n", 1.3); while (S.ps.at(-1).y > -20) next(); slabs.forEach((g, i) => dress(g, i)); hud(); };
function add(x, k, w) { const f = S.n++, m = plats.get(), y = -f * GAP; m.geometry = k === "n" ? NG[lay(f)] : GEO[k]; m.position.set(x, y, 0); m.scale.set(w, 1, 1); m.rotation.set(0, 0, 0); const p = { x, y, k, w, f, m, t: 0, dir: S.r() < .5 ? -1 : 1, base: x, mv: 0 }; S.ps.push(p); return p; }
/** 다음 발판은 항상 떨어지는 동안 닿을 수 있는 거리 안에 놓는다 */
function next() {
  const f = S.n, R = S.r, h = clamp(f / 110, 0, 1), w = 1.12 - h * .3 + R() * .2, lim = W - w - .05; let k = "n"; const r = R();
  if (f > 4) k = r < .5 - h * .16 ? "n" : r < .68 ? "crumble" : r < .8 - h * .05 ? "belt" : r < .88 - h * .1 ? "spring" : f - S.lastSpike > 2 ? "spike" : "n"; let x = S.px + (R() * 2 - 1) * 3.4; if (Math.abs(x - S.px) < 1.1) x = S.px + (R() < .5 ? -1 : 1) * (1.2 + R()); if (Math.abs(x) > lim) x = clamp(S.px - (x - S.px) * .8, -lim, lim);
  if (k === "spike") { S.lastSpike = f; const safe = clamp(x > 0 ? x - 3.6 : x + 3.6, -lim, lim), p = add(x, "spike", w * .82); const q = add(safe, "n", w * .82); q.f = p.f; q.y = p.y; q.m.position.y = p.y; S.n--; S.px = safe; }
  else { const p = add(x, k, k === "spring" ? .8 : w); if (k === "n" && f > 24 && R() < .16 + h * .2) p.mv = .7 + h * .7; S.px = x; }
  if (R() < .34) { const p = S.ps.at(-1), m = spud.get(); S.sp.push({ m, x: p.x + (R() - .5) * p.w, y: p.y + .62, p }); }
}
const hearts = $("#hp"), fl = $("#fl"), ln = $("#ln");
function hud() { fl.textContent = `지하 ${num(S.floor)}층`; ln.textContent = LAYERS[lay(S.floor)].name; hearts.textContent = "♥".repeat(S.hp) + "♡".repeat(Math.max(0, 3 - S.hp)); hearts.setAttribute("aria-label", `체력 ${S.hp}`); $("#sp").textContent = `고구마 ${S.eat % 8}/8`; }
const L = hold((d) => { key.l = d; }), R_ = hold((d) => { key.r = d; });
const g = createGame({ slug: "downy", unit: "층", keys: { ArrowLeft: L, KeyA: L, ArrowRight: R_, KeyD: R_, Space: () => {}, ArrowDown: () => {}, ArrowUp: () => {} }, song: { bpm: 116, lead: [67, 0, 70, 0, 72, 0, 70, 67, 0, 65, 67, 0, 0, 0, 60, 62, 63, 0, 67, 0, 65, 0, 63, 62, 0, 60, 62, 0, 58, 0, 55, 0], bass: [36, 0, 48, 0, 36, 0, 48, 0, 41, 0, 53, 0, 41, 0, 53, 0, 32, 0, 44, 0, 32, 0, 44, 0, 34, 0, 46, 0, 31, 0, 43, 0], drum: "x..ox.o.", wave: "square" },
  start(m) { reset(m === "daily"); st.view([0, 1.2, 17], [0, 0, 0], .4); }, pause() { key.l = key.r = false; }, home(ov) { reset(); const w = innerWidth > 819; st.view(w ? [1.6, .3, 9] : [0, .8, 10.5], w ? [1.8, -.2, 0] : [0, -1.4, 0], .01); ov.querySelector("#hb").textContent = [best.v && `최고 지하 ${num(best.v)}층`, dayBest().v && `오늘의 굴 ${num(dayBest().v)}층`].filter(Boolean).join(" · "); ov.querySelector("#days").append(streak.row()); } });
const h = g.host, pt = new Map(), upd = () => { key.l = key.r = false; const r = h.getBoundingClientRect(), a = [...pt.values()].at(-1); if (a != null) (a < r.left + r.width / 2 ? (key.l = true) : (key.r = true)); };
h.addEventListener("pointerdown", (e) => { if (!g.playing || e.target.closest("button")) return; pt.set(e.pointerId, e.clientX); upd(); }); h.addEventListener("pointermove", (e) => { if (pt.has(e.pointerId)) { pt.set(e.pointerId, e.clientX); upd(); } }); for (const k of ["pointerup", "pointercancel"]) addEventListener(k, (e) => { if (pt.delete(e.pointerId)) upd(); });
function hurt(why) { if (S.inv > 0 || S.dead) return; S.hp--; S.inv = 1.1; sound.hit(); vibrate(70); st.shake(.25); boom(S.x, S.y + .4, .6, ["#ff4b33", "#ffb81c"], 12, 4); hud(); if (S.hp <= 0) end(why); }
function end(why) {
  if (S.dead) return; S.dead = .001; S.vy = 9; sound.boom(); vibrate([80, 40, 80]); const f = S.floor, daily = g.mode === "daily", nb = best.put(f); if (daily) dayBest().put(f); const n = streak.mark(), i = lay(f);
  g.over([el("div", { class: "cut", role: "img", "aria-label": `${LAYERS[i].name}에서 멈췄어요` }, ...LAYERS.map((q, j) => el("span", { style: { background: q.wall }, class: j === i ? "me" : j < i ? "done" : "" }, j <= i ? q.name : "?"))), el("div", {}, el("p", { class: "big" }, `지하 ${num(f)}층`), el("p", {}, why)), el("p", {}, nb ? "최고 기록이에요!" : `최고 지하 ${num(best.v)}층`, n > 1 ? ` · ${n}일째 땅파기` : "")], `두더지가 ${daily ? "오늘의 굴에서 " : ""}지하 ${num(f)}층 ${LAYERS[i].name}까지 내려갔어요. 더 깊이 갈 수 있어요?`, { score: f, delay: 900, again: "다시 내려가기" });
}
st.onTick((dt, time) => {
  if (g.state === "pause") return; dt = Math.min(dt, .04); const play = g.playing && !S.dead;
  if (play) { S.t += dt; S.cam -= Math.min(5, 1.6 + S.floor * .018 + Math.min(.5, S.t * .02)) * dt; if (S.y < S.cam - 3) S.cam += (S.y + 3 - S.cam) * (1 - Math.exp(-dt * 2.2)); for (let i = 0; i < 2; i++) step(dt / 2); while (S.ps.at(-1).y > S.cam - 14) next(); }
  else if (S.dead && g.state !== "idle") { S.vy -= 24 * dt; S.y += S.vy * dt; mb.rotation.z += dt * 9; }
  if (g.state === "idle") { S.cam = -.4; mb.rotation.z = 0; }
  scene.position.y = -S.cam; // 카메라 대신 세상을 올린다
  const top = 6.1; drill.position.y = S.cam + top + (g.state === "idle" ? 3 : 0); bits.forEach((b, i) => { b.rotation.y = time * (i % 2 ? 9 : -9); }); drill.position.x = play ? Math.sin(time * 40) * .02 : 0;
  for (const s of slabs) if (-s.n * 20 * GAP - 20 * GAP > S.cam + 14) dress(s, s.n + 4);
  mole.position.set(S.x, S.y, .15); mole.visible = !(S.inv > 0 && Math.floor(time * 16) % 2) || !!S.dead; S.sq += (1 - S.sq) * (1 - Math.exp(-dt * 12)); mb.scale.set(1.18 * (2 - S.sq), 1.18 * S.sq, 1.18);
  S.face += (clamp(S.vx * .16, -.8, .8) - S.face) * (1 - Math.exp(-dt * 12)); mb.rotation.y = S.face; if (!S.dead) mb.rotation.z = -S.face * .16; const walk = S.on && Math.abs(S.vx) > .8;
  hands.forEach((m, i) => { m.position.y = S.on ? .36 + (walk ? Math.sin(time * 18 + i * 3.1) * .08 : Math.sin(time * 3) * .02) : .62 + Math.sin(time * 26 + i * 2) * .1; }); feet.forEach((m, i) => { m.position.z = .1 + (walk ? Math.sin(time * 18 + i * 3.1) * .16 : 0); });
  for (const p of S.ps) { p.m.position.set(p.x + (p.k === "crumble" && p.t > 0 ? Math.sin(time * 60) * .04 : 0), p.y, 0); if (p.k === "spring") { p.t = Math.max(0, p.t - dt * 4); p.m.scale.y = 1 - p.t * .5 + Math.sin(p.t * 9) * .2; } } for (const q of S.sp) { q.m.position.set(q.x + (q.p.x - q.p.base), q.y + Math.sin(time * 4 + q.x) * .06, .3); q.m.rotation.y = time * 2; }
});
function step(dt) {
  const ax = (key.r ? 1 : 0) - (key.l ? 1 : 0), acc = S.on ? 60 : 44; S.vx += ax * acc * dt; if (!ax) S.vx *= Math.exp(-dt * (S.on ? 14 : 5)); S.vx = clamp(S.vx, -6.6, 6.6); S.inv = Math.max(0, S.inv - dt);
  S.x += S.vx * dt + (S.on?.k === "belt" ? S.on.dir * 2.3 * dt : 0); if (Math.abs(S.x) > W - .5) { S.x = Math.sign(S.x) * (W - .5); S.vx = 0; }
  for (const p of S.ps) if (p.mv) { const ox = p.x; p.x = clamp(p.base + Math.sin(S.t * p.mv + p.f) * 1.3, -W + p.w, W - p.w); if (S.on === p) S.x += p.x - ox; }
  const py = S.y; S.vy = Math.max(-13.5, S.vy - 27 * dt); S.y += S.vy * dt; S.on = null;
  for (const p of S.ps) { if (p.gone) { p.vy -= 25 * dt; p.y += p.vy * dt; continue; } const ty = p.y + PH / 2 + (p.k === "spike" ? .05 : .06); if (S.vy <= 0 && py >= ty - .06 && S.y <= ty && Math.abs(S.x - p.x) < p.w + .22) {
    S.y = ty; const hard = S.vy < -5; S.vy = 0; S.on = p; if (hard) { S.sq = .72; sound.knock(.14); boom(S.x, S.y, .5, [LAYERS[lay(p.f)].top], 5, 1.6, { life: .4 }); }
    if (p.f > S.floor) { S.floor = p.f; const i = lay(S.floor); if (i !== S.lay) { S.lay = i; call(LAYERS[i].name); sound.win(); } else if (S.floor % 50 === 0) call(`지하 ${S.floor}층`); if (g.score(S.floor)) { call("친구 기록 돌파!"); sound.win(); } hud(); }
    if (p.k === "spring") { S.vy = 9.6; S.on = null; p.t = 1; S.sq = 1.4; sound.pop(); } else if (p.k === "spike") hurt("가시에 찔렸어요"); else if (p.k === "crumble") { p.t += dt; if (p.t > .42) { p.gone = 1; p.vy = 0; S.on = null; sound.crack(); boom(p.x, p.y, .4, ["#d9a566", "#e9c088"], 10, 2.5); } }
  } }
  S.sp = S.sp.filter((q) => { if (Math.hypot(q.x + q.p.x - q.p.base - S.x, q.y - S.y - .45) < .75) { spud.put(q.m); S.eat++; sound.ding(1 + (S.eat % 8) * .06); boom(q.x, q.y, .5, ["#b8436b", "#ffe08a"], 6, 2.4, { life: .5 }); if (S.eat % 8 === 0) { if (S.hp < 3) { S.hp++; call("체력 회복"); } else { call("배불러!"); S.inv = 2; } sound.win(); } hud(); return false; } if (q.y > S.cam + 9) { spud.put(q.m); return false; } return true; });
  S.ps = S.ps.filter((p) => { if (p.y > S.cam + 9 || p.gone && p.y < S.cam - 16) { plats.put(p.m); return false; } return true; });
  if (S.y > S.cam + 6.1 - 1.15) { S.y = S.cam + 6.1 - 1.2; if (S.vy > 0) S.vy = 0; S.vy = -5; if (S.on) { S.on.gone = 1; S.on.vy = 0; S.on = null; } hurt("굴착기에 따라잡혔어요"); }
  if (S.y < S.cam - 7.6) end("발을 헛디뎌 떨어졌어요");
}
reset(); g.ready(); window.__t = { get S() { return S; }, key, st };
