import * as T from "three";
import { createStage, label, canvasTex } from "./stage.js";
import { boot } from "./ui.js";
import { shuffle, rnd, clamp, L } from "./util.js";
const PAL = ["#ff4b33", "#ffb81c", "#16b892", "#2aa9e0", "#ff8fa8", "#8fd14f", "#f27b21", "#fff6de", "#9fd8ff", "#c8553d"];
boot((st, ui) => {
  // 코스는 (x, y) 평면의 2차원 물리로 돌리고 3차원으로 그린다. 아래로 갈수록 y 가 작다.
  const W = 5, END = -58, r = .3, walls = [], pegs = [], spins = []; let ms = [], racing = false, order = [], T0 = 0;
  const track = new T.Group(); st.scene.add(track);
  const board = st.mesh(new T.BoxGeometry(W * 2 + 1, 66, .4), "#fff6de", [0, -28, -.75], track); board.castShadow = false;
  const seg = (a, b, color = "#17384a", vis = true) => { walls.push({ a, b }); if (!vis) return; const l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = st.mesh(new T.BoxGeometry(l + .2, .22, 1), color, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0], track); m.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]); };
  const peg = (x, y, q = .2, c = "#ff4b33", k = .55) => { pegs.push({ x, y, q, k }); st.mesh(new T.CylinderGeometry(q, q, 1, 20).rotateX(Math.PI / 2), c, [x, y, 0], track); };
  const spin = (x, y, l, w) => { const g = new T.Group(); g.position.set(x, y, 0); for (const a of [0, Math.PI / 2]) { const m = st.mesh(new T.BoxGeometry(l * 2, .24, .9), "#16b892", [0, 0, 0], g); m.rotation.z = a; } st.mesh(new T.CylinderGeometry(.3, .3, 1.1, 20).rotateX(Math.PI / 2), "#ffb81c", [0, 0, 0], g); track.add(g); spins.push({ x, y, l, w, a: 0, g }); };
  seg([-W, 6], [-W, END - 3]); seg([W, 6], [W, END - 3]);
  for (let j = 0; j < 7; j++) for (let i = 0; i < (j % 2 ? 6 : 7); i++) peg(-4.2 + i * 1.4 + (j % 2 ? .7 : 0), -2 - j * 1.25);
  spin(-2.4, -13, 1.6, 1.7); spin(2.4, -13, 1.6, -1.7);
  seg([-W, -16], [-.2, -18]); seg([W, -19], [.4, -21.2]); seg([-W, -22.5], [-1, -24.6]); seg([W, -26], [1, -28]);
  for (const [x, y] of [[-3, -30], [0, -31.4], [3, -30], [-1.6, -33.4], [1.6, -33.4]]) peg(x, y, .7, "#ffb81c", 1.15);
  spin(0, -37, 2.3, 2.3); seg([-W, -36.5], [-3.4, -38.5]); seg([W, -36.5], [3.4, -38.5]);
  for (let j = 0; j < 5; j++) for (let i = 0; i < (j % 2 ? 7 : 8); i++) peg(-4.4 + i * 1.26 + (j % 2 ? .63 : 0), -41 - j * 1.2, .16, "#2aa9e0");
  seg([-W, -48], [-1, -51]); seg([W, -48], [1, -51]); spin(0, -53.4, .95, 3); seg([-1.6, -52], [-1.6, END]); seg([1.6, -52], [1.6, END]);
  const fin = st.mesh(new T.PlaneGeometry(W * 2, 1), new T.MeshBasicMaterial({ map: canvasTex(512, 64, (g) => { for (let i = 0; i < 32; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? "#0e2230" : "#fffdf6"; g.fillRect(i * 16, j * 16, 16, 16); } }) }), [0, END, -.5], track);
  const gate = st.mesh(new T.BoxGeometry(W * 2, .25, 1), "#ff4b33", [0, .1, 0], track);
  const geo = new T.SphereGeometry(r, 24, 16);
  function place() {
    ms.forEach((m) => { st.scene.remove(m.m, m.l); m.m.material.dispose(); m.l.material.map.dispose(); m.l.material.dispose(); }); const names = shuffle(ui.names()); order = [];
    ms = names.map((name, i) => { const c = PAL[i % PAL.length], per = Math.min(names.length, 12), x = (i % 12 - (Math.min(per, names.length - Math.floor(i / 12) * 12) - 1) / 2) * .78, y = .6 + Math.floor(i / 12) * .75; const m = st.mesh(geo, st.mat(c, { roughness: .15 }), [x, y, 0]), l = label(name, { h: names.length > 12 ? .48 : .6 }); st.scene.add(l); return { name, m, l, x: x + rnd(-.02, .02), y, vx: 0, vy: 0, still: 0 }; });
    paint(); gate.visible = true; st.eye.set(0, 0, 15); st.at.set(0, -2.6, 0);
  }
  const paint = () => ms.forEach((m, i) => { m.m.position.set(m.x, m.y, 0); m.l.position.set(m.x, m.y + .52 + (ms.length > 6 && !racing ? (i % 2) * .5 : 0), .6); });
  function bounce(m, nx, ny, depth, e, sx = 0, sy = 0) { m.x += nx * depth; m.y += ny * depth; const v = (m.vx - sx) * nx + (m.vy - sy) * ny; if (v < 0) { m.vx -= (1 + e) * v * nx; m.vy -= (1 + e) * v * ny; if (v < -4 && Math.random() < .12) ui.sound.glass(); } }
  function onSeg(m, ax, ay, bx, by, t, e, w, ox, oy) { const dx = bx - ax, dy = by - ay, k = clamp(((m.x - ax) * dx + (m.y - ay) * dy) / (dx * dx + dy * dy), 0, 1), px = ax + dx * k, py = ay + dy * k, nx = m.x - px, ny = m.y - py, d = Math.hypot(nx, ny); if (d < r + t && d > 1e-5) bounce(m, nx / d, ny / d, r + t - d, e, w ? -w * (py - oy) : 0, w ? w * (px - ox) : 0); }
  function step(h) {
    for (const s of spins) s.a += s.w * h;
    const L = ms.filter((m) => !m.done);
    for (const m of L) {
      m.vy -= 12 * h; const sp = Math.hypot(m.vx, m.vy); if (sp > 13) { m.vx *= 13 / sp; m.vy *= 13 / sp; } m.x += m.vx * h; m.y += m.vy * h;
      m.still = sp < .5 ? m.still + h : 0; if (m.still > .7) { m.vx += rnd(-4, 4); m.vy += rnd(1, 4); m.still = 0; }
      for (const w of walls) if (m.y < Math.max(w.a[1], w.b[1]) + 1 && m.y > Math.min(w.a[1], w.b[1]) - 1) onSeg(m, ...w.a, ...w.b, .11, .35);
      for (const p of pegs) { const dx = m.x - p.x, dy = m.y - p.y, d = Math.hypot(dx, dy); if (d < r + p.q && d > 1e-5) bounce(m, dx / d, dy / d, r + p.q - d, p.k); }
      for (const s of spins) if (Math.abs(m.y - s.y) < s.l + 1) for (const o of [0, Math.PI / 2]) { const c = Math.cos(s.a + o) * s.l, q = Math.sin(s.a + o) * s.l; onSeg(m, s.x - c, s.y - q, s.x + c, s.y + q, .12, .3, s.w, s.x, s.y); }
      m.x = clamp(m.x, -W + r, W - r);
    }
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d < 2 * r && d > 1e-5) { const nx = dx / d, ny = dy / d, o = (2 * r - d) / 2; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o; const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v < 0) { a.vx += v * nx * .9; a.vy += v * ny * .9; b.vx -= v * nx * .9; b.vy -= v * ny * .9; } } }
    for (const m of L) if (m.y < END) { m.done = true; order.push(m); m.l.visible = false; m.m.visible = false; ui.sound.ding(); rank(); }
  }
  const board2 = ui.$("#ranks"); const rank = () => { board2.hidden = !order.length; board2.replaceChildren(...order.map((m) => Object.assign(document.createElement("li"), { textContent: m.name }))); };
  st.onTick((dt) => { for (let i = 0; i < 6; i++) { if (racing) step(dt / 6); else for (const s of spins) s.a += s.w * dt / 6; } for (const s of spins) s.g.rotation.z = s.a; if (racing) { paint(); const lead = ms.filter((m) => !m.done).sort((a, b) => ui.opt("mode") === "last" ? b.y - a.y : a.y - b.y)[0]; if (lead) { const k = 1 - Math.exp(-dt * 4), y = clamp(lead.y, END + 3, 0); st.at.y += (y - 1 - st.at.y) * k; st.eye.y += (y + 1.6 - st.eye.y) * k; st.eye.z += (14 - st.eye.z) * k; st.sun.position.y = st.at.y + 12; st.sun.target.position.y = st.at.y; } } });
  /** 도착 순서를 지그재그로 나눠 빠른 구슬이 한 팀에 몰리지 않게 한다 */
  function teams(a, n = 2) { const u = ui.$("#teams"); if (!u) return; const g = Array.from({ length: n }, () => []); a.forEach((x, i) => { const r = Math.floor(i / n), k = i % n; g[r % 2 ? n - 1 - k : k].push(x); }); u.replaceChildren(...(a.length ? g : []).filter((t) => t.length).map((t, i) => { const li = document.createElement("li"); li.append(Object.assign(document.createElement("b"), { textContent: L(`${i + 1}팀`, `Team ${i + 1}`) }), t.join(", ")); return li; })); }
  place(); ui.onNames(() => { if (!racing) { place(); ui.clear(); rank(); } }); ui.onOpt("mode", () => { if (!racing) ui.clear(); });
  ui.onGo(async () => {
    if (ui.names().length < 2) { ui.result(L("이름이 2개 이상 필요해요", "Add at least 2 names"), L("아래 목록에 한 줄에 하나씩 적어 주세요", "One per line in the list below"), { log: false, mood: null }); return; }
    ui.lock(true, L("준비", "Ready")); ui.clear(); teams([]); place(); rank(); st.sun.position.y = 12; st.sun.target.position.y = 0; for (const c of [3, 2, 1]) { ui.go.textContent = c; ui.sound.tick(.6); await st.wait(.55); }
    gate.visible = false; ui.go.textContent = L("달리는 중", "Racing"); ui.sound.whoosh(); racing = true; T0 = 0; const last = ui.opt("mode") === "last", need = () => last ? order.length >= ms.length - 1 : order.length >= 1; let shown = false;
    await new Promise((ok) => { const off = st.onTick((dt) => { T0 += dt; if (T0 > 75) { ms.filter((m) => !m.done).sort((a, b) => a.y - b.y).forEach((m) => { m.done = true; order.push(m); }); rank(); } if (!shown && need()) { shown = true; const w = last ? ms.find((m) => !m.done) || order.at(-1) : order[0]; ui.result(w.name, last ? L("꼴찌 당첨!", "Last place!") : L("1등으로 들어왔어요", "First across the line"), { log: "big", mood: last ? "lose" : "win" }); st.burst([0, END + 4, 2]); } if (order.length >= ms.length - (last ? 1 : 0)) { off(); ok(); } }); });
    if (last) { const m = ms.find((x) => !x.done); if (m) { m.done = true; order.push(m); rank(); } } racing = false; const tn = +ui.opt("teams") || 0; if (tn) teams(order.map((m) => m.name), tn); ui.lock(false, L("다시 달리기", "Race again"));
  });
}, { bg: "#ffb81c", cam: [0, 0, 15], look: [0, -2.6, 0], floor: null, wide: 11 }, createStage);
