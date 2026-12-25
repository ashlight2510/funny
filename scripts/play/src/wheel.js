import * as T from "three";
import { createStage, canvasTex, fitText, FONT } from "./stage.js";
import { boot } from "./ui.js";
import { randInt, rnd, TOY, COL, clamp, L } from "./util.js";
boot((st, ui) => {
  let items = [], tex, rot = 0, pegs = []; const R = 3, tau = Math.PI * 2;
  const wood = st.mat("#0e2230"), stand = new T.Group(); st.scene.add(stand);
  for (const s of [-1, 1]) { const l = st.mesh(new T.BoxGeometry(.4, 5, .4), wood, [s * 1.2, 1.9, -.7], stand); l.rotation.z = s * .22; } st.mesh(new T.BoxGeometry(4.6, .35, 1.8), wood, [0, .17, -.5], stand);
  const W = new T.Group(); W.position.y = 4; st.scene.add(W);
  st.mesh(new T.CylinderGeometry(R + .2, R + .2, .4, 96).rotateX(Math.PI / 2), "#ffb81c", [0, 0, -.05], W);
  const disc = st.mesh(new T.CircleGeometry(R, 96), new T.MeshStandardMaterial({ roughness: .5 }), [0, 0, .16], W); const hub = st.mesh(new T.SphereGeometry(.42, 32, 20), st.mat(COL.paper), [0, 0, .2], W); hub.scale.z = .6;
  const flap = new T.Group(); flap.position.set(0, 4 + R + .62, .32); st.scene.add(flap); st.mesh(new T.ConeGeometry(.27, .95, 24).rotateX(Math.PI), "#ff4b33", [0, -.42, 0], flap); st.mesh(new T.SphereGeometry(.24, 24, 16), wood, [0, 0, 0], flap);
  function draw(names) {
    items = names.length ? names : [L("항목을 넣어 주세요", "Add some items")]; tex?.dispose(); const n = items.length;
    tex = canvasTex(1024, 1024, (g) => { g.translate(512, 512); items.forEach((s, i) => { const a = -Math.PI / 2 + i / n * tau, b = a + tau / n; let c = TOY[i % TOY.length]; if (n > 1 && i === n - 1 && c === TOY[0]) c = TOY[3]; g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 512, a, b); g.fill(); g.strokeStyle = COL.ink; g.lineWidth = 4; if (n > 1) g.stroke(); g.save(); g.rotate((a + b) / 2); g.fillStyle = COL.ink; g.textAlign = "right"; g.textBaseline = "middle"; s = fitText(g, s, 310, clamp(1500 / n, 26, 84)); g.fillText(s, 475, 4); g.restore(); }); });
    disc.material.map = tex; disc.material.needsUpdate = true; pegs.forEach((p) => W.remove(p)); pegs = n > 1 ? items.map((_, i) => { const a = Math.PI / 2 - i / n * tau; return st.mesh(new T.SphereGeometry(.09, 12, 8), st.mat(COL.paper), [Math.cos(a) * (R + .08), Math.sin(a) * (R + .08), .26], W); }) : [];
  }
  draw(ui.names()); ui.onNames((n) => { if (!ui.busy) { draw(n); ui.clear(); } });
  ui.onGo(async () => {
    const names = ui.names(); if (names.length < 2) { ui.result(L("항목이 2개 이상 필요해요", "Add at least 2 items"), L("아래 목록에 한 줄에 하나씩 적어 주세요", "One per line in the list below"), { log: false, mood: null }); return; }
    ui.lock(true, L("돌아가는 중", "Spinning")); ui.clear(); ui.hint("");
    if (ui.$("#survive")?.checked) { // 한 칸씩 빼며 마지막 하나가 남을 때까지
      const left = [...names]; while (left.length > 1) { const w = await spin(left, left.length > 6 ? 1.5 : 2.4), [gone] = left.splice(w, 1); ui.sound.pop(); ui.hint(L(`탈락: ${gone}. ${left.length}개 남았어요`, `Out: ${gone}. ${left.length} left`)); await st.wait(.45); }
      draw(left); ui.result(left[0], L(`${names.length}개 중 마지막까지 남았어요`, `Last one standing out of ${names.length}`), { log: "big" }); st.burst([0, 5, 1.5]); ui.lock(false, L("처음부터 다시", "Start over")); return;
    }
    const n = names.length, w = await spin(names, rnd(5.5, 7));
    ui.result(names[w], L(`${n}개 중에서 뽑혔어요`, `Picked from ${n}`), { log: "big" }); st.burst([0, 5, 1.5]); ui.lock(false, L("다시 돌리기", "Spin again"));
    if (ui.$("#removewon")?.checked && names.length > 2) { names.splice(w, 1); ui.setNames(names); await st.wait(1.4); if (!ui.busy) draw(names); }
  });
  async function spin(names, sec) {
    draw(names); const n = names.length, w = randInt(n), end = (w + rnd(.12, .88)) / n * tau, from = rot % tau, to = end + tau * ((sec > 4 ? 6 : 2) + randInt(3)) + (end < from ? tau : 0); let seg = -1, kick = 0;
    await st.tween(sec, (k) => { rot = from + (to - from) * k; W.rotation.z = rot; const s = Math.floor(rot / tau * n); if (s !== seg) { seg = s; kick = 1; ui.sound.tick(); } flap.rotation.z = -.45 * kick; kick *= .86; }, (t) => 1 - (1 - t) ** 4);
    flap.rotation.z = 0; return w;
  }
}, { bg: "#1b86b8", cam: [0, 4.3, 12.5], look: [0, 3.9, 0], wide: 7.4 }, createStage);
