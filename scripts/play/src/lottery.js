import * as T from "three";
import { createStage, canvasTex, FONT } from "./stage.js";
import { boot } from "./ui.js";
import { shuffle, rnd, ease, randInt } from "./util.js";
const col = (n) => n <= 10 ? "#ffb81c" : n <= 20 ? "#2aa9e0" : n <= 30 ? "#ff4b33" : n <= 40 ? "#a9b2b5" : "#7cc342";
const draw6 = () => shuffle(Array.from({ length: 45 }, (_, i) => i + 1)).slice(0, 6);
/** 같은 번호로 매주 한 게임씩 20년. 4등 5만원과 5등 5천원은 정해진 금액이라 더하고, 1~3등은 횟수만 센다 */
function twenty(pick6) {
  const s = new Set(pick6), hit = [0, 0, 0, 0, 0, 0]; for (let w = 0; w < 1040; w++) { const d = shuffle(Array.from({ length: 45 }, (_, i) => i + 1)).slice(0, 7), m = d.slice(0, 6).filter((x) => s.has(x)).length, r = m === 6 ? 1 : m === 5 ? (s.has(d[6]) ? 2 : 3) : m === 4 ? 4 : m === 3 ? 5 : 0; if (r) hit[r]++; }
  const back = hit[4] * 5e4 + hit[5] * 5e3, big = [1, 2, 3].filter((r) => hit[r]).map((r) => `${r}등 ${hit[r]}번`); return `20년 동안 104만원어치를 샀어요. 5등 ${hit[5]}번, 4등 ${hit[4]}번으로 ${back.toLocaleString("ko-KR")}원을 돌려받았어요. ${big.length ? `그리고 ${big.join(", ")}! 아주 드문 일이에요.` : "3등 이상은 한 번도 없었어요."}`;
}
boot((st, ui) => {
  let mine = null; const sim = ui.$("#sim"), simout = ui.$("#simout"); sim.addEventListener("click", () => { if (mine && !ui.busy) simout.textContent = twenty(mine); });
  const C = new T.Vector3(0, 4.6, 0), R = 2.7, r = .36, balls = [], geo = new T.SphereGeometry(r, 24, 16); let blow = .35;
  for (let n = 1; n <= 45; n++) {
    const tex = canvasTex(256, 128, (g, w, h) => { g.fillStyle = col(n); g.fillRect(0, 0, w, h); g.textAlign = "center"; g.textBaseline = "middle"; for (const x of [64, 192]) { g.fillStyle = "#fffdf6"; g.beginPath(); g.ellipse(x, 64, 30, 33, 0, 0, 7); g.fill(); g.fillStyle = "#0e2230"; g.font = `42px ${FONT}`; g.fillText(n, x, 67); } });
    const m = st.mesh(geo, st.mat("#fff", { map: tex, roughness: .3 })), p = new T.Vector3(rnd(-1, 1), rnd(-1.6, .6), rnd(-1, 1)).multiplyScalar(1.2); m.position.copy(C).add(p); balls.push({ n, m, p, v: new T.Vector3(), in: true });
  }
  const glass = new T.Mesh(new T.SphereGeometry(R + .06, 48, 32), new T.MeshStandardMaterial({ color: "#dff4ff", transparent: true, opacity: .16, roughness: .05, metalness: .3, depthWrite: false })); glass.position.copy(C); st.scene.add(glass);
  st.mesh(new T.TorusGeometry(R + .08, .09, 12, 80), "#ffb81c", C.toArray()); const base = st.mesh(new T.CylinderGeometry(1.3, 2, 1.5, 48), "#ff4b33", [0, 1.15, 0]); st.mesh(new T.CylinderGeometry(2.05, 2.2, .4, 48), "#fff6de", [0, .2, 0]);
  st.mesh(new T.BoxGeometry(6, .3, 1.1), "#0e2230", [0, .15, 3]); for (let i = 0; i < 6; i++) { const t = st.mesh(new T.TorusGeometry(.38, .05, 8, 32).rotateX(Math.PI / 2), "#ffb81c", [-2.4 + i * .96, .32, 3]); }
  const d = new T.Vector3(), ax = new T.Vector3(), q = new T.Quaternion();
  st.onTick((dt) => {
    const L = balls.filter((b) => b.in), h = dt / 2;
    for (let s = 0; s < 2; s++) {
      for (const b of L) { b.v.y -= 9 * h; if (blow > .01) { const c = Math.hypot(b.p.x, b.p.z); if (b.p.y < 1.2) b.v.y += blow * 34 * Math.exp(-c) * h; b.v.x += rnd(-1, 1) * blow * 34 * h; b.v.z += rnd(-1, 1) * blow * 34 * h; } b.v.multiplyScalar(1 - .5 * h); b.p.addScaledVector(b.v, h); const l = b.p.length(); if (l > R - r) { d.copy(b.p).divideScalar(l); b.p.copy(d).multiplyScalar(R - r); const vn = b.v.dot(d); if (vn > 0) b.v.addScaledVector(d, -1.65 * vn); } }
      for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { d.copy(L[j].p).sub(L[i].p); const l2 = d.lengthSq(); if (l2 < 4 * r * r && l2 > 1e-6) { const l = Math.sqrt(l2), o = (2 * r - l) / 2; d.divideScalar(l); L[i].p.addScaledVector(d, -o); L[j].p.addScaledVector(d, o); const vn = L[j].v.dot(d) - L[i].v.dot(d); if (vn < 0) { L[i].v.addScaledVector(d, vn * .85); L[j].v.addScaledVector(d, -vn * .85); } } }
    }
    for (const b of L) { b.m.position.copy(C).add(b.p); const sp = b.v.length(); if (sp > .1) { ax.set(b.v.z, 0, -b.v.x); if (ax.lengthSq() > .001) b.m.quaternion.premultiply(q.setFromAxisAngle(ax.normalize(), sp * dt / r * .5)); } }
  });
  const front = new T.Quaternion().setFromEuler(new T.Euler(0, 0, 0)).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), 0)), tilt = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -.3);
  // 구 텍스처에서 u=.25 지점이 +z 를 향한다
  const face = tilt.clone().multiply(front);
  ui.onGo(async () => {
    ui.lock(true, "공을 섞는 중"); ui.clear(); ui.$("#games").replaceChildren(); sim.hidden = true; simout.textContent = ""; balls.forEach((b) => { if (!b.in) { b.in = true; b.p.set(rnd(-.5, .5), 1.5, rnd(-.5, .5)); b.v.set(0, 0, 0); } });
    const nums = draw6(); blow = 1; const hum = setInterval(() => ui.sound.motor(), 90);
    try {
      await st.wait(1.8);
      for (let i = 0; i < 6; i++) {
        const b = balls[nums[i] - 1]; b.in = false; const a = b.m.position.clone(), q0 = b.m.quaternion.clone(), end = new T.Vector3(-2.4 + i * .96, .66, 3), mid = new T.Vector3(end.x * .5, 7.6, 2.8); ui.sound.pop(); let knock = false;
        await st.tween(1, (k, t) => { const u = 1 - k; b.m.position.set(u * u * a.x + 2 * u * k * mid.x + k * k * end.x, u * u * a.y + 2 * u * k * mid.y + k * k * end.y, u * u * a.z + 2 * u * k * mid.z + k * k * end.z); b.m.quaternion.slerpQuaternions(q0, face, k); }, ease.inOut); ui.sound.knock(.3); ui.sound.ding(); ui.lock(true, `${i + 1}번째 공: ${b.n}`);
      }
    } finally { clearInterval(hum); blow = .35; }
    const s = [...nums].sort((a, b) => a - b); await st.wait(.4); ui.result(s.join("  "), "행운을 빌어요", { log: "big" }); st.burst([0, 4, 3]); const extra = +ui.opt("games") - 1;
    if (extra > 0) ui.$("#games").replaceChildren(...[s, ...Array.from({ length: extra }, () => draw6().sort((a, b) => a - b))].map((g, i) => { const li = document.createElement("li"); li.append(Object.assign(document.createElement("b"), { textContent: "ABCDE"[i] })); g.forEach((n) => { const e = Object.assign(document.createElement("i"), { textContent: n }); e.style.background = col(n); li.append(e); }); return li; }));
    mine = s; sim.hidden = false; ui.lock(false, "다시 추첨하기");
  });
}, { bg: "#17384a", cam: [0, 5.2, 14], look: [0, 3.6, 0], wide: 7.2 }, createStage);
