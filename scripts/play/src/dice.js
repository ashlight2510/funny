import * as T from "three";
import { createStage, canvasTex, roundBox, free, FONT } from "./stage.js";
import { boot } from "./ui.js";
import { randInt, rnd, ease, COL, L } from "./util.js";

const COLORS = ["#ff4b33", "#ffb81c", "#fff6de", "#2aa9e0", "#ff8fa8", "#8fd14f"];
const PIP = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
const R = { 6: 0, 8: 1.15, 12: 1.1, 20: 1.15 };
function faces(geo) {
  const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, out = [];
  for (let i = 0; i < p.count; i += 3) { const [a, b, c] = [0, 1, 2].map((k) => new T.Vector3().fromBufferAttribute(p, i + k)); const n = b.clone().sub(a).cross(c.clone().sub(a)).normalize(), f = out.find((x) => x.n.dot(n) > .99); const mid = a.clone().add(b).add(c).divideScalar(3); if (f) f.pts.push(mid); else out.push({ n, pts: [mid], d: a.dot(n) }); }
  return out.map((f) => ({ n: f.n, d: f.d }));
}
function order(fs) { // 마주보는 면의 합이 면 수 + 1 이 되게 번호를 매긴다
  const N = fs.length; let k = 1; for (const f of fs) if (!f.v) { f.v = k; const o = fs.find((x) => x.n.dot(f.n) < -.99); if (o) o.v = N + 1 - k; k++; } return fs;
}
boot((st, ui) => {
  let dice = [], before = null;
  const cache = {};
  const spec = (s) => cache[s] ??= (() => { const geo = s === 6 ? roundBox(1.5, 1.5, 1.5, .24) : s === 8 ? new T.OctahedronGeometry(R[8]) : s === 12 ? new T.DodecahedronGeometry(R[12]) : new T.IcosahedronGeometry(R[20]); return { geo, fs: order(faces(s === 6 ? new T.BoxGeometry(1.5, 1.5, 1.5) : geo)) }; })();
  const slots = (n) => ({ 1: [[0, 0]], 2: [[-1.4, 0], [1.4, 0]], 3: [[-1.5, .9], [1.5, .9], [0, -1.4]], 4: [[-1.4, -1.3], [1.4, -1.3], [-1.4, 1.3], [1.4, 1.3]], 5: [[-2.1, -1.3], [2.1, -1.3], [0, 0], [-2.1, 1.5], [2.1, 1.5]], 6: [[-2.4, -1.2], [0, -1.2], [2.4, -1.2], [-2.4, 1.4], [0, 1.4], [2.4, 1.4]] })[n];
  function make(s, i) {
    const { geo, fs } = spec(s), g = new T.Group(), color = COLORS[i % 6], dark = ["#ff4b33", "#2aa9e0"].includes(color) ? "#fffdf6" : COL.ink;
    st.mesh(geo.clone(), st.mat(color, { roughness: .28, flatShading: s !== 6 }), [0, 0, 0], g);
    for (const f of fs) {
      const size = s === 6 ? 1.2 : s === 8 ? .75 : s === 12 ? .8 : .52;
      const tex = canvasTex(128, 128, (c, w) => { c.fillStyle = dark; if (s === 6) for (const [x, y] of PIP[f.v]) { c.beginPath(); c.arc(w / 2 + x * 34, w / 2 + y * 34, f.v === 1 ? 20 : 13, 0, 7); c.fill(); } else { c.font = `90px ${FONT}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(f.v, w / 2, w / 2 + 6); if (f.v === 6 || f.v === 9) c.fillRect(w / 2 - 22, w - 18, 44, 8); } });
      const m = new T.Mesh(new T.PlaneGeometry(size, size), new T.MeshBasicMaterial({ map: tex, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }));
      m.position.copy(f.n).multiplyScalar(f.d + .004); m.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), f.n); g.add(m);
    }
    st.scene.add(g); return { g, fs, s };
  }
  function rest(d, v, yaw) { const f = d.fs.find((x) => x.v === v); return { q: new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), yaw).multiply(new T.Quaternion().setFromUnitVectors(f.n, new T.Vector3(0, 1, 0))), y: f.d }; }
  function build() {
    before = null; ui.hint(""); dice.forEach((d) => free(d.g)); const s = +ui.opt("sides"), n = +ui.opt("count"); ui.clear(); st.eye.set(...(s === 6 ? [0, 11, 6.5] : [0, 12.7, 1.2])); st.setWide(n < 3 ? 6.2 : n < 5 ? 7 : 8.4);
    dice = slots(n).map(([x, z], i) => { const d = make(s, i), r = rest(d, s === 6 ? 6 : s, rnd(-.4, .4)); d.x = x; d.z = z; d.g.position.set(x, r.y, z); d.g.quaternion.copy(r.q); return d; });
  }
  ui.onOpt("sides", build); ui.onOpt("count", build); build(); ui.onOpt("call", (v) => ui.hint(v === "none" ? "" : before === null ? L("먼저 한 번 던져 기준 숫자를 만드세요.", "Roll once to set the number to beat.") : L(`방금 합계는 ${before}. 다음은 어떨까요?`, `Last total: ${before}. What comes next?`)));
  ui.onGo(async () => {
    ui.lock(true, L("굴러가는 중", "Rolling")); ui.clear(); ui.sound.whoosh();
    const vals = dice.map((d) => 1 + randInt(d.s));
    await Promise.all(dice.map(async (d, i) => {
      const r = rest(d, vals[i], rnd(-.7, .7)), axis = new T.Vector3(rnd(-1, 1), rnd(-.4, .4), rnd(-1, 1)).normalize(), turns = rnd(2.5, 4) * Math.PI * 2, sx = rnd(-7, -5), sz = 7 + rnd(0, 2), q = new T.Quaternion(); let last = 9;
      d.g.position.set(sx, 4, sz); await st.wait(i * .06);
      return st.tween(rnd(1.25, 1.6), (k, t) => {
        const seg = t < .45 ? [0, .45, 4.2] : t < .74 ? [.45, .74, 1.5] : t < .91 ? [.74, .91, .45] : [.91, 1, .08], u = (t - seg[0]) / (seg[1] - seg[0]), h = t < .45 ? 4.2 * (1 - u * u) : seg[2] * 4 * u * (1 - u);
        if (seg[0] !== last) { if (last !== 9) ui.sound.knock(.25 * (1.1 - t)); last = seg[0]; }
        const e = ease.out(t); d.g.position.set(sx + (d.x - sx) * e, r.y + h, sz + (d.z - sz) * e); d.g.quaternion.copy(q.setFromAxisAngle(axis, (1 - e) * turns)).multiply(r.q);
      }, ease.line);
    }));
    const sum = vals.reduce((a, b) => a + b, 0), all = vals.length > 1 && new Set(vals).size === 1, call = ui.opt("call"), on = call && call !== "none", called = on && before !== null ? ui.guess(sum === before ? null : (sum > before) === (call === "up")) : "", parts = vals.length > 1 ? vals.join(" + ") : "";
    ui.result(String(sum), [parts, called, !called && all ? L("전부 같은 숫자!", "All the same!") : "", !parts && !called ? L(`${dice[0].s}면체`, `${dice[0].s}-sided die`) : ""].filter(Boolean).join(" · "), { mood: all || (vals.length === 1 && vals[0] === dice[0].s) ? "win" : "ding" });
    if (all || (vals.length === 1 && vals[0] === dice[0].s)) st.burst([0, 1, 0]);
    before = sum; ui.hint(on ? L(`방금 합계는 ${sum}. 다음은 이보다 높을까요, 낮을까요?`, `You rolled ${sum}. Will the next one be higher or lower?`) : ""); ui.lock(false, L("다시 던지기", "Roll again"));
  });
}, { bg: "#0f7f68", cam: [0, 11, 6.5], look: [0, .3, 0], wide: 8.4 }, createStage);
