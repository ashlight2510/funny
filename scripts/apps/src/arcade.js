// 캡슐 뽑기방: 손잡이를 돌리면 캡슐이 떨어지고, 열면 쪽지가 나온다. 모은 쪽지는 기기에만 남는다.
import * as T from "three";
import { createStage, canvasTex, fitText, roundBox } from "../../play/src/stage.js";
import { sound } from "../../play/src/sound.js";
import { randInt, rnd, ease, clamp, TOY } from "../../play/src/util.js";
import { BOXES, OLD } from "../arcade-data.mjs";
import { $, $$, el, share, toast, store } from "/assets/kit/kit.js";

const q = new URLSearchParams(location.search), KEY = "ff-capsule", MINE = "ff-capsule-mine", found = store.get(KEY, {}) || {};
const mineList = () => $("#mine").value.split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 60);
const own = { id: "mine", icon: "🗒️", name: "내가 채운 상자", bg: "#cfe8d5", c: "#ffb81c", ask: "아래 칸에 적은 것 중에서 나와요", get items() { return mineList(); } }, ALL = [...BOXES, own];
const old = q.get("m"), byOld = old && Object.keys(OLD).find((k) => OLD[k].split(" ").includes(old));
let box = ALL.find((b) => b.id === (q.get("box") || byOld)) || BOXES[0], st, busy = false, ready = null, machine = {}, turn = 0;
$("#mine").value = store.get(MINE, "") || "청소기 돌리기\n설거지\n빨래 개기\n쉬기";

/* 화면 글자 */
const go = $("#go"), tabs = $("#tabs"), card = $("#card");
function paint() {
  $("#ask").textContent = box.ask; $$("#tabs button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.id === box.id)); $("#minebox").hidden = box !== own; $("#album").hidden = box === own;
  if (box !== own) { const got = found[box.id] || []; $("#cnt").textContent = `${got.length} / ${box.items.length}`; $("#al").textContent = `${box.name} 상자에서 모은 쪽지`; $("#grid").replaceChildren(...box.items.map((t, i) => { const has = got.includes(i); return el("li", {}, el("button", { type: "button", class: has ? "has" : "", disabled: !has, style: has ? { background: TOY[i % 4 === 0 ? 1 : i % 4 === 1 ? 4 : i % 4 === 2 ? 5 : 6] } : {}, "aria-label": has ? t : `${i + 1}번, 아직 못 뽑았어요`, onclick: () => show(i, "앨범에서 꺼냈어요") }, has ? t : String(i + 1))); })); }
}
function show(i, note) { const t = box.items[i]; card.hidden = false; card.replaceChildren(el("p", { class: "from" }, `${box.icon} ${box.name}`), el("p", { class: "msg" }, t), el("p", { class: "note" }, note)); card.classList.remove("in"); void card.offsetWidth; card.classList.add("in"); $("#send").hidden = false; card.dataset.i = i; }
const clear = () => { card.hidden = true; $("#send").hidden = true; };
tabs.append(...ALL.map((b) => el("button", { type: "button", "data-id": b.id, "aria-pressed": false, onclick: () => pickBox(b) }, `${b.icon} ${b.name}`)));
async function pickBox(b) { if (busy || b === box) return; box = b; clear(); history.replaceState(null, "", `?box=${b.id}`); paint(); go.textContent = "손잡이 돌리기"; if (st) { busy = true; see(); await swap(); busy = false; } }
$("#mine").addEventListener("input", () => store.set(MINE, $("#mine").value));
const mute = $("#mute"), pm = () => { mute.textContent = sound.on ? "소리 켜짐" : "소리 꺼짐"; mute.setAttribute("aria-pressed", sound.on); }; pm(); mute.onclick = () => { sound.toggle(); pm(); };
$("#send").onclick = () => { const i = +card.dataset.i, u = location.origin + location.pathname; box === own ? share(`캡슐에서 이게 나왔어요: ${card.querySelector(".msg").textContent}`, u) : share(`너한테 온 캡슐이야. 열어 봐! (${box.name})`, `${u}?box=${box.id}&c=${i}`); };

/* 아직 안 나온 쪽지가 두 배 잘 나온다. 이 규칙은 설명에도 적어 둔다. */
function draw() { const n = box.items.length; if (box === own) return randInt(n); const got = found[box.id] || [], bag = box.items.flatMap((_, i) => (got.includes(i) ? [i] : [i, i])); return bag[randInt(bag.length)]; }
const keep = (i) => { if (box === own) return false; const g = found[box.id] ||= []; if (g.includes(i)) return false; g.push(i); store.set(KEY, found); return true; };

/* 3D */
const R = .5, half = new T.SphereGeometry(R, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), low = new T.SphereGeometry(R, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), ring = new T.TorusGeometry(R, .035, 8, 36).rotateX(Math.PI / 2);
function capsule(color, parent) { const g = new T.Group(); g.low = st.mesh(low, st.mat(color, { roughness: .3, side: T.DoubleSide }), [0, 0, 0], g); g.top = st.mesh(half, st.mat("#fffdf6", { roughness: .15, side: T.DoubleSide }), [0, 0, 0], g); g.ring = st.mesh(ring, "#0e2230", [0, 0, 0], g); parent.add(g); return g; }
function build() {
  const G = new T.Group(); st.scene.add(G); const c = st.mat(box.c), ink = st.mat("#0e2230"), paper = st.mat("#fff6de");
  st.mesh(roundBox(5, 4.3, 3.6, .35), c, [0, 1.65, 0], G); st.mesh(roundBox(5.3, .4, 3.9, .18), ink, [0, -.45, 0], G); st.mesh(roundBox(5.2, .42, 3.8, .18), paper, [0, 3.9, 0], G);
  // 투명 통과 뚜껑
  const glass = new T.Mesh(roundBox(4.7, 3.7, 3.4, .5), new T.MeshStandardMaterial({ color: "#e8f8ff", transparent: true, opacity: .16, roughness: .05, metalness: .1, depthWrite: false })); glass.position.set(0, 5.9, 0); glass.renderOrder = 3; G.add(glass);
  st.mesh(roundBox(5, .5, 3.7, .2), c, [0, 7.95, 0], G); st.mesh(new T.SphereGeometry(.28, 24, 16), paper, [0, 8.4, 0], G);
  const shine = new T.Mesh(new T.PlaneGeometry(.22, 2.4), new T.MeshBasicMaterial({ color: "#fff", transparent: true, opacity: .5, depthWrite: false })); shine.position.set(-1.95, 6, 1.73); shine.rotation.z = -.05; shine.renderOrder = 4; G.add(shine);
  // 이름판
  const sign = new T.Mesh(new T.PlaneGeometry(2.55, 1.05), new T.MeshBasicMaterial({ map: canvasTex(640, 264, (g, w, h) => { g.fillStyle = "#fff6de"; g.fillRect(0, 0, w, h); g.fillStyle = "#0e2230"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = '84px sans-serif'; g.fillText(box.icon, w / 2, 78); const s = fitText(g, box.name, w - 50, 88); g.fillText(s, w / 2, 190); }) })); sign.position.set(-.98, 2.85, 1.815); G.add(sign);
  // 손잡이
  const K = new T.Group(); K.position.set(1.35, 2.55, 1.85); G.add(K); st.mesh(new T.CylinderGeometry(.82, .82, .14, 48).rotateX(Math.PI / 2), paper, [0, 0, 0], K); const knob = new T.Group(); K.add(knob); st.mesh(new T.CylinderGeometry(.6, .66, .26, 48).rotateX(Math.PI / 2), ink, [0, 0, .16], knob); st.mesh(roundBox(1.12, .3, .34, .13), st.mat("#ffb81c"), [0, 0, .42], knob);
  // 나오는 곳
  st.mesh(roundBox(2.3, 1.5, .3, .14), paper, [-.98, .72, 1.75], G); const hole = st.mesh(new T.PlaneGeometry(1.8, 1.08), new T.MeshBasicMaterial({ color: "#091720" }), [-.98, .75, 1.912], G); hole.castShadow = false; st.mesh(roundBox(2.3, .22, 1.2, .1), ink, [-.98, .02, 2.3], G);
  // 통 안의 캡슐. 바닥에 쌓이도록 몇 번만 밀어낸다
  const P = Array.from({ length: 26 }, (_, i) => new T.Vector3(rnd(-1.6, 1.6), 4.7 + Math.floor(i / 9) * .8, rnd(-1, 1))), hx = 2.2 - R, hz = 1.55 - R;
  for (let k = 0; k < 260; k++) settle(P, hx, hz, .02);
  const caps = P.map((p, i) => { const g = capsule(TOY[[0, 1, 2, 3, 5][i % 5]], G); g.position.copy(p); g.rotation.set(rnd(-2, 2), rnd(0, 6), rnd(-2, 2)); return { g, p, v: new T.Vector3() }; });
  return { G, knob, caps, hx, hz };
}
function settle(P, hx, hz, fall) { for (const p of P) { p.y -= fall; p.y = clamp(p.y, 4.14 + R, 7.55 - R); p.x = clamp(p.x, -hx, hx); p.z = clamp(p.z, -hz, hz); } const d = new T.Vector3(); for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { d.subVectors(P[j], P[i]); const l = d.length() || .01; if (l < 2 * R) { d.multiplyScalar((2 * R - l) / l / 2); P[i].sub(d); P[j].add(d); } } }
let stir = 0;
function tick(dt) {
  const m = machine; if (!m.caps) return; m.knob.rotation.z = -turn;
  if (stir > .01) { for (const c of m.caps) { if (Math.random() < dt * 14 * stir) c.v.set(rnd(-3, 3), rnd(2, 5.5), rnd(-2, 2)); c.v.y -= 14 * dt; c.p.addScaledVector(c.v, dt); c.g.rotation.x += c.v.z * dt; c.g.rotation.z -= c.v.x * dt; c.v.multiplyScalar(Math.exp(-dt * 1.5)); } const P = m.caps.map((c) => c.p); for (let k = 0; k < 4; k++) settle(P, m.hx, m.hz, 0); stir *= Math.exp(-dt * .9); } else if (stir > 0) { stir = 0; }
  if (m.rest > 0) { m.rest -= dt; settle(m.caps.map((c) => c.p), m.hx, m.hz, 2.4 * dt); }
  for (const c of m.caps) c.g.position.lerp(c.p, 1 - Math.exp(-dt * 22));
}
const wipe = (G) => { st.scene.remove(G); G.traverse((o) => { if (o.geometry && ![half, low, ring].includes(o.geometry)) o.geometry.dispose(); if (o.material) { o.material.map?.dispose(); o.material.dispose(); } }); };
async function swap() {
  const a = machine, from = new T.Color(st.scene.background), to = new T.Color(box.bg); if (ready) { wipe(ready); ready = null; } sound.whoosh();
  machine = build(); const b = machine.G; b.position.x = 13; turn = 0; $("#booth").style.setProperty("--on", box.dark ? "#fff6de" : "#0e2230"); $("#booth").style.setProperty("--stage", box.bg);
  await st.tween(.7, (k) => { a.G.position.x = -13 * k; b.position.x = 13 * (1 - k); st.scene.background.lerpColors(from, to, k); st.scene.fog.color.copy(st.scene.background); }, ease.inOut); wipe(a.G); sound.knock();
}
// 화면 밖에서는 3D가 멈추므로 기계가 보이게 올려 준다
const see = () => { const r = $("#stage").getBoundingClientRect(); if (r.top < -60 || r.bottom > innerHeight + 60) $("#booth").scrollIntoView({ block: "start", behavior: "instant" }); };
async function crank() {
  if (busy) return; if (!box.items.length) { toast("상자가 비었어요. 아래 칸에 먼저 적어 주세요."); $("#mine").focus(); return; } busy = true; see(); sound.unlock(); clear(); go.setAttribute("aria-disabled", "true"); go.textContent = "드르륵"; if (ready) { wipe(ready); ready = null; }
  const i = draw(); if (!st) { opened(i); return; }
  const t0 = turn % (Math.PI * 2); let last = 0; stir = 1; await st.tween(1.1, (k) => { turn = t0 + (Math.PI * 2 - t0) * k; const n = Math.floor(k * 12); if (n !== last) { last = n; sound.tick(.6 + n * .04); st.shake(.03); } }, ease.inOut); turn = 0; stir = .12; machine.rest = 1.2;
  await fall(TOY[[0, 1, 2, 3, 5][randInt(5)]]); await open(i);
}
async function fall(color) {
  const g = ready = capsule(color, st.scene), x = -.98; g.scale.setScalar(.92); sound.knock(.3); await st.tween(.5, (k) => { g.position.set(x, 1.1 - .5 * k, 1.6 + .85 * k); g.rotation.x = k * 5; }, ease.in); sound.knock(.4); await st.tween(.22, (k) => { g.position.y = .6 + Math.sin(k * Math.PI) * .25; });
}
async function open(i) {
  const g = ready, a = g.position.clone(), q0 = g.quaternion.clone(), q1 = new T.Quaternion().setFromEuler(new T.Euler(.25, 0, -.12)); await st.tween(.7, (k) => { g.position.set(a.x * (1 - k), a.y + (4.1 - a.y) * k, a.z + (6.2 - a.z) * k); g.quaternion.slerpQuaternions(q0, q1, k); g.scale.setScalar(.92 + k * 1.5); }, ease.inOut);
  for (let n = 0; n < 2; n++) { await st.tween(.13, (k) => { g.rotation.z = -.12 + Math.sin(k * Math.PI * 2) * .16; }); sound.tick(.7); }
  sound.pop(); st.burst([0, 4.4, 6], 80); st.tween(.6, (k) => { g.top.position.set(k * 1.1, k * 1.6, 0); g.top.rotation.z = -k * 2; g.low.position.y = -k * .9; g.ring.position.y = -k * .9; g.scale.setScalar(2.42 * (1 - k * k) + .001); }).then(() => { if (ready === g) { wipe(g); ready = null; } }); await st.wait(.2); opened(i);
}
function opened(i) { const fresh = keep(i), n = (found[box.id] || []).length, all = box !== own && n === box.items.length; show(i, box === own ? "내가 채운 상자에서 나왔어요" : all && fresh ? `${box.name} 상자를 다 모았어요!` : fresh ? `새 쪽지예요. ${n}번째로 모았어요` : "전에도 나온 쪽지예요. 오늘 꼭 하라는 뜻일지도요"); sound.win(); paint(); go.removeAttribute("aria-disabled"); go.textContent = "한 번 더 돌리기"; busy = false; }
async function gift(i) { busy = true; go.setAttribute("aria-disabled", "true"); go.textContent = "캡슐 도착"; if (st) { await st.wait(.5); await fall("#ff8fa8"); await open(i); } else opened(i); $("#card .note").textContent = "친구가 보낸 캡슐이에요"; }

paint(); go.onclick = crank; addEventListener("keydown", (e) => { if (e.code === "Space" && !e.repeat && !/INPUT|TEXTAREA|BUTTON|A|SUMMARY/.test(e.target.tagName)) { e.preventDefault(); crank(); } });
(async () => {
  try { await Promise.race([document.fonts.load('40px "Jua"', "간식"), new Promise((r) => setTimeout(r, 1500))]); } catch {}
  $("#booth").style.setProperty("--stage", box.bg); $("#booth").style.setProperty("--on", box.dark ? "#fff6de" : "#0e2230");
  try { st = createStage($("#stage"), { bg: box.bg, cam: [0, 5, 16.5], look: [0, 3.75, 0], floor: -.66, wide: 6.6 }); machine = build(); st.onTick(tick); } catch (e) { console.error(e); $("#nogl").hidden = false; }
  $("#stage").classList.add("ready"); window.__arc = { get st() { return st; }, get busy() { return busy; } };
  // 손잡이를 손가락으로 돌리기
  if (st) { const cv = st.renderer.domElement; let a0 = null; const ang = (e) => { const p = machine.knob.getWorldPosition(new T.Vector3()).project(st.camera), r = cv.getBoundingClientRect(); return Math.atan2(e.clientY - (r.top + (1 - p.y) / 2 * r.height), e.clientX - (r.left + (p.x + 1) / 2 * r.width)); };
    cv.addEventListener("pointerdown", (e) => { if (busy || !st.hit(e, [machine.knob.parent])) return; a0 = ang(e); cv.setPointerCapture(e.pointerId); sound.unlock(); });
    cv.addEventListener("pointermove", (e) => { if (a0 == null) { cv.style.cursor = !busy && st.hit(e, [machine.knob.parent]) ? "grab" : ""; return; } const a = ang(e); let d = a - a0; if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; a0 = a; const o = Math.floor(turn * 4); turn = clamp(turn + d, 0, Math.PI * 2); if (Math.floor(turn * 4) !== o) { sound.tick(.7); stir = Math.max(stir, .35); } if (turn > 2.6) { a0 = null; crank(); } });
    const up = () => { if (a0 != null) { a0 = null; if (turn < .15) crank(); } }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", () => { a0 = null; }); cv.style.touchAction = "pan-y"; }
  const c = q.get("c"); if (c !== null && /^\d+$/.test(c) && box !== own && box.items[+c]) gift(+c);
})();
