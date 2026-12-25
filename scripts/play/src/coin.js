import * as T from "three";
import { createStage, canvasTex, free, FONT } from "./stage.js";
import { boot } from "./ui.js";
import { randInt, rnd, ease, L, EN } from "./util.js";
const face = (txt, head) => canvasTex(512, 512, (g, w) => {
  g.fillStyle = "#ffc53d"; g.fillRect(0, 0, w, w); g.strokeStyle = "#a86a00"; g.fillStyle = "#a86a00"; g.lineWidth = 9; g.beginPath(); g.arc(256, 256, 214, 0, 7); g.stroke();
  for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; g.beginPath(); g.arc(256 + Math.cos(a) * 234, 256 + Math.sin(a) * 234, 6, 0, 7); g.fill(); }
  g.textAlign = "center"; g.textBaseline = "middle"; g.font = `230px ${FONT}`; g.fillText(txt, 256, 262);
  if (head) for (const x of [90, 422]) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 10 : 25; g.lineTo(x + Math.cos(a) * r, 256 + Math.sin(a) * r); } g.fill(); }
  else for (let i = 0; i < 5; i++) g.fillRect(176, 398 + i * 9, 160, 3);
});
boot((st, ui) => {
  let coins = [], heads = 0, total = 0, streak = 0, prev = null; const A = face(L("앞", "H"), true), B = face(L("뒤", "T"), false);
  const POS = { 1: [[0, 0]], 2: [[-1.7, 0], [1.7, 0]], 3: [[-1.8, -1], [1.8, -1], [0, 1.6]], 5: [[-2.6, -1.4], [2.6, -1.4], [0, 0], [-2.6, 1.7], [2.6, 1.7]] };
  function build() {
    coins.forEach((c) => st.scene.remove(c.g)); ui.clear(); const n = +ui.opt("count"), r = n === 1 ? 1.9 : 1.35; st.setWide(n === 1 ? 5.6 : n < 4 ? 7.2 : 8.6);
    coins = POS[n].map(([x, z]) => {
      const g = new T.Group(), gold = { metalness: .55, roughness: .32 }; st.mesh(new T.CylinderGeometry(r, r, .24, 64, 1, true), st.mat("#e8a317", gold), [0, 0, 0], g); st.mesh(new T.TorusGeometry(r, .05, 10, 64).rotateX(Math.PI / 2), st.mat("#ffc53d", gold), [0, .1, 0], g); st.mesh(new T.TorusGeometry(r, .05, 10, 64).rotateX(Math.PI / 2), st.mat("#ffc53d", gold), [0, -.1, 0], g);
      const a = st.mesh(new T.CircleGeometry(r, 64), st.mat("#fff", { map: A, metalness: .25, roughness: .4 }), [0, .121, 0], g); a.rotation.x = -Math.PI / 2;
      const b = st.mesh(new T.CircleGeometry(r, 64), st.mat("#fff", { map: B, metalness: .25, roughness: .4 }), [0, -.121, 0], g); b.rotation.x = Math.PI / 2;
      g.position.set(x, .15, z); st.scene.add(g); return { g, x, z, up: 0 };
    });
  }
  ui.onOpt("count", build); build();
  ui.onGo(async () => {
    ui.lock(true, L("공중에서 도는 중", "In the air")); ui.clear(); ui.sound.glass(); ui.sound.whoosh();
    const res = coins.map(() => randInt(2));
    await Promise.all(coins.map(async (c, i) => {
      await st.wait(i * .09); const from = c.up * Math.PI, to = res[i] * Math.PI + Math.PI * 2 * (5 + randInt(3)), tilt = rnd(-.25, .25); let hit = false;
      await st.tween(1.5, (k, t) => { const u = Math.min(1, t / .82), v = t > .82 ? (t - .82) / .18 : 0; c.g.position.y = .15 + 4 * 4.6 * u * (1 - u) + (v ? Math.sin(v * Math.PI) * .35 : 0); c.g.rotation.x = from + (to - from) * u; c.g.rotation.z = tilt * Math.sin(Math.PI * u); if (v && !hit) { hit = true; ui.sound.ding(); ui.sound.knock(.2); } }, ease.line);
      c.up = res[i]; c.g.rotation.set(res[i] * Math.PI, 0, 0);
    }));
    const h = res.filter((x) => !x).length; for (const x of res) { streak = x === prev ? streak + 1 : 1; prev = x; }
    heads += h; total += res.length; const one = res.length === 1, side = (x) => x ? L("뒷면", "Tails") : L("앞면", "Heads"), name = side(res[0]), call = ui.opt("call"), t = res.length - h, called = call && call !== "none" ? ui.guess(h === t ? null : (h > t) === (call === "h")) : "";
    ui.result(one ? name : L(`앞면 ${h} · 뒷면 ${t}`, `${h} ${h === 1 ? "head" : "heads"} · ${t} ${t === 1 ? "tail" : "tails"}`), called || (streak >= 3 ? L(`${side(prev)} ${streak}번 연속! 확률은 ${+(100 / 2 ** (streak - 1)).toPrecision(2)}%`, `${side(prev)} ${streak} times in a row! That is a ${+(100 / 2 ** (streak - 1)).toPrecision(2)}% chance`) : L(`지금까지 앞면 ${heads}번, 뒷면 ${total - heads}번`, `So far: ${heads} heads, ${total - heads} tails`)), { log: "big", mood: "ding" });
    if (streak >= 4) st.burst(); ui.lock(false, L("다시 던지기", "Flip again"));
  });
  st.onTick((d, t) => { if (!ui.busy && coins.length === 1) coins[0].g.rotation.z = Math.sin(t * 1.4) * .03; });
}, { bg: "#d93f2a", cam: [0, 8.5, 6.5], look: [0, .9, 0], wide: 8.4 }, createStage);
