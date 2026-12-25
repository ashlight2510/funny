import * as T from "three";
import { createStage, canvasTex, free } from "./stage.js";
import { boot } from "./ui.js";
import { pick, rnd, ease, clamp, TOY, josa } from "./util.js";
const MENU = {
  한식: ["김치찌개", "된장찌개", "제육볶음", "비빔밥", "순대국", "삼겹살", "갈비탕", "냉면", "부대찌개", "닭갈비", "칼국수", "감자탕", "보쌈", "육개장"], 중식: ["짜장면", "짬뽕", "탕수육", "마라탕", "볶음밥", "마파두부", "양꼬치", "꿔바로우", "딤섬"],
  일식: ["초밥", "돈가스", "라멘", "우동", "규동", "카레", "연어덮밥", "오코노미야키", "소바"], 양식: ["피자", "파스타", "햄버거", "스테이크", "리소토", "샌드위치", "타코", "샐러드", "브런치"], 야식: ["떡볶이", "치킨", "족발", "김밥", "라면", "닭발", "곱창", "튀김", "순대", "만두"],
};
boot((st, ui) => {
  const X = 2.3, Z = 1.6, TOP = 5.6, r = .46; let caps = [], cx = 0, cz = .4, tx = 0, tz = .4, y = TOP, open = 1; const held = {};
  // 기계
  st.mesh(new T.BoxGeometry(6.4, 1.5, 4.8), "#ff4b33", [0, .1, 0]); st.mesh(new T.BoxGeometry(6, .1, 4.4), "#fff6de", [0, .9, 0]);
  for (const x of [-3.05, 3.05]) for (const z of [-2.25, 2.25]) st.mesh(new T.BoxGeometry(.24, 6, .24), "#ffb81c", [x, 3.8, z]);
  st.mesh(new T.BoxGeometry(6.4, .9, 4.8), "#ff4b33", [0, 7.15, 0]); const sign = new T.Mesh(new T.PlaneGeometry(5.4, .78), new T.MeshBasicMaterial({ map: canvasTex(1024, 148, (g, w, h) => { g.fillStyle = "#ff4b33"; g.fillRect(0, 0, w, h); g.font = '100px "Black Han Sans","Jua",sans-serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff6de"; g.fillText("오늘 뭐 먹지?", w / 2, h / 2 + 8); }) })); sign.position.set(0, 7.15, 2.42); st.scene.add(sign);
  st.mesh(new T.PlaneGeometry(6, 5.8), "#0f7f68", [0, 3.8, -2.3]).castShadow = false; for (const s of [-1, 1]) { const g = new T.Mesh(new T.PlaneGeometry(4.4, 5.6), new T.MeshStandardMaterial({ color: "#dff4ff", transparent: true, opacity: .13, side: T.DoubleSide, depthWrite: false })); g.rotation.y = Math.PI / 2; g.position.set(s * 3, 3.8, 0); st.scene.add(g); }
  const chute = [-2.35, 1.65]; const box = st.mesh(new T.BoxGeometry(1.25, .75, 1.25), "#0e2230", [chute[0], 1.1, chute[1]]); const lip = st.mesh(new T.BoxGeometry(1.05, .05, 1.05), "#091720", [chute[0], 1.48, chute[1]]);
  // 집게
  const rail = st.mesh(new T.BoxGeometry(5.8, .14, .2), "#c9d3d6", [0, 6.55, 0]), G = new T.Group(); st.scene.add(G); const cable = st.mesh(new T.CylinderGeometry(.05, .05, 1, 8), "#0e2230", [0, 0, 0]); const steel = st.mat("#dfe7ea", { metalness: .7, roughness: .25 });
  st.mesh(new T.CylinderGeometry(.32, .42, .42, 28), "#ffb81c", [0, .2, 0], G); const prongs = [0, 1, 2].map((i) => { const h = new T.Group(); h.rotation.y = i * Math.PI * 2 / 3 + Math.PI / 6; const p = new T.Group(); p.position.set(.26, .05, 0); h.add(p); const a = st.mesh(new T.BoxGeometry(.12, .75, .2), steel, [.12, -.32, 0], p); a.rotation.z = .35; const b = st.mesh(new T.BoxGeometry(.11, .55, .18), steel, [.1, -.82, 0], p); b.rotation.z = -.65; G.add(h); return p; });
  const half = new T.SphereGeometry(r, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), low = new T.SphereGeometry(r, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
  function fill() {
    caps.forEach((c) => st.scene.remove(c.g)); caps = []; const P = [];
    for (let i = 0; i < 26; i++) P.push(new T.Vector3(rnd(-2.3, 2.3), 1.5 + Math.floor(i / 12) * .9, rnd(-1.6, 1.6)));
    for (let k = 0; k < 500; k++) { for (const p of P) { p.y -= .012; p.y = Math.max(p.y, .95 + r); p.x = clamp(p.x, -2.95 + r, 2.95 - r); p.z = clamp(p.z, -2.15 + r, 2.15 - r); const dx = p.x - chute[0], dz = p.z - chute[1], m = .63 + r; if (Math.abs(dx) < m && Math.abs(dz) < m) { if (m - dx < m + dz) p.x = chute[0] + m; else p.z = chute[1] - m; } } for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const d = P[j].clone().sub(P[i]), l = d.length() || .01; if (l < 2 * r) { d.multiplyScalar((2 * r - l) / l / 2); P[i].sub(d); P[j].add(d); } } }
    caps = P.map((p, i) => { const g = new T.Group(); st.mesh(low, TOY[i % 4], [0, 0, 0], g); const top = st.mesh(half, st.mat(i % 3 ? "#fffdf6" : "#ffe3a3", { roughness: .2 }), [0, 0, 0], g); st.mesh(new T.TorusGeometry(r, .03, 8, 32).rotateX(Math.PI / 2), "#0e2230", [0, 0, 0], g); g.position.copy(p); g.rotation.set(rnd(-1, 1), rnd(0, 6), rnd(-1, 1)); st.scene.add(g); return { g, top }; });
  }
  fill(); const ALL = Object.values(MENU).flat(); let recent = []; ui.book("뽑아 본 메뉴", ALL);
  const target = () => { const n = caps.map((c) => ({ c, d: Math.hypot(c.g.position.x - cx, c.g.position.z - cz) })).sort((a, b) => a.d - a.c.g.position.y * .25 - b.d + b.c.g.position.y * .25)[0]; return n && n.d < .95 ? n.c : null; };
  st.onTick((dt) => {
    if (!ui.busy) { const s = 3.2 * dt; tx = clamp(tx + ((held.right || 0) - (held.left || 0)) * s, -X, X); tz = clamp(tz + ((held.down || 0) - (held.up || 0)) * s, -Z, Z); if (Object.values(held).some(Boolean) && Math.random() < .3) ui.sound.motor(); }
    // 지금 내리면 잡힐 캡슐을 살짝 키워 보여준다
    const aim = ui.busy ? null : target(); if (!ui.busy) for (const c of caps) { const s = c.g.scale.x; c.g.scale.setScalar(s + ((c === aim ? 1.18 : 1) - s) * .25); }
    const k = 1 - Math.exp(-dt * 9), ox = cx; cx += (tx - cx) * k; cz += (tz - cz) * k; G.position.set(cx, y, cz); G.rotation.z += ((ox - cx) * 3 - G.rotation.z) * .1; cable.position.set(cx, (y + 6.5) / 2 + .15, cz); cable.scale.y = 6.4 - y; rail.position.z = cz; prongs.forEach((p) => { p.rotation.z = open * .42 - .12; });
  });
  const keys = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down" };
  ui.$$("[data-dir]").forEach((b) => { const d = b.dataset.dir, off = () => { held[d] = 0; }; b.addEventListener("pointerdown", (e) => { e.preventDefault(); b.setPointerCapture(e.pointerId); held[d] = 1; ui.sound.unlock(); }); for (const e of ["pointerup", "pointercancel", "blur"]) b.addEventListener(e, off); b.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") held[d] = 1; }); b.addEventListener("keyup", off); b.addEventListener("contextmenu", (e) => e.preventDefault()); });
  addEventListener("keydown", (e) => { const d = keys[e.key]; if (d && !/INPUT|TEXTAREA/.test(e.target.tagName)) { held[d] = 1; e.preventDefault(); } }); addEventListener("keyup", (e) => { if (keys[e.key]) held[keys[e.key]] = 0; });
  ui.onGo(async () => {
    ui.lock(true, "내려갑니다"); ui.clear(); tx = cx; tz = cz;
    const near = target(), hit = !!near; const down = hit ? near.g.position.y + .5 : 1.5; if (hit) { tx = near.g.position.x; tz = near.g.position.z; }
    await st.tween(1.15, (k) => { y = TOP + (down - TOP) * k; }, ease.inOut); ui.sound.knock(); await st.tween(.35, (k) => { open = 1 - k; }); await st.wait(.15);
    if (hit) { G.updateMatrixWorld(); G.attach(near.g); near.g.position.set(0, -.52, 0); }
    await st.tween(1.15, (k) => { y = down + (TOP - down) * k; }, ease.inOut);
    if (!hit) { open = 1; ui.result("앗, 빈손!", "캡슐 바로 위에서 내려 보세요", { log: false, mood: "lose" }); ui.lock(false, "집게 내리기"); return; }
    ui.lock(true, "잡았다!"); tx = chute[0]; tz = chute[1]; await st.wait(1); await st.tween(.2, (k) => { open = k; }); st.scene.attach(near.g); const y0 = near.g.position.y; await st.tween(.5, (k) => { near.g.position.y = y0 + (1.3 - y0) * k; }, ease.in); ui.sound.knock(.35); caps = caps.filter((c) => c !== near);
    const cat = ui.opt("cat"), list = cat === "전체" ? Object.values(MENU).flat() : MENU[cat], fresh = list.filter((x) => !recent.includes(x)), food = pick(fresh.length ? fresh : list); recent = [food, ...recent].slice(0, 4); const s = near.g.position.clone(), q0 = near.g.quaternion.clone(), q1 = new T.Quaternion(); await st.tween(.7, (k) => { near.g.position.set(s.x * (1 - k), s.y + (4 - s.y) * k, s.z + (5 - s.z) * k); near.g.quaternion.slerpQuaternions(q0, q1, k); near.g.scale.setScalar(1 + k * 1.1); }, ease.inOut); ui.sound.pop(); st.burst([0, 4.2, 5], 70);
    ui.result(food, pick([`오늘은 ${josa(food, "이", "가")} 답이에요`, "캡슐이 정해 준 메뉴예요", "지금 바로 먹으러 가요"]), { log: "big" }); ui.collect([ALL.indexOf(food)]); await st.tween(.5, (k) => { near.top.position.y = k * 1.3; near.top.rotation.z = k * 1.5; near.g.scale.setScalar(2.1 * (1 - k * k) + .001); }); st.scene.remove(near.g); tx = 0; tz = .4; if (caps.length < 9) fill(); ui.lock(false, "한 번 더 뽑기");
  });
}, { bg: "#ffd98a", cam: [0, 6.3, 14.5], look: [0, 3.75, 0], floor: -.65, wide: 7.9 }, createStage);
