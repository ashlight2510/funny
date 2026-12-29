// 3D 마작 테이블. 규칙 상태(Round)를 주면 패 136장의 자리를 정하고 스르륵 옮긴다
import { T, createStage, box, fuse, vmat, debris, canvasTex } from "./games-3d.js";
import { kind, isRed, WIND } from "./mahjong-core.js";
const W = 1, H = 1.36, D = .72, RS = 1.19, N = 136, FELT = "#177a66";
export const cell = (id) => (isRed(id) ? 34 + [16, 52, 88].indexOf(id) : kind(id));
export function createTable(host, atlasUrl) {
  const st = createStage(host, { bg: "#cfeee0", cam: [0, 19, 12.4], look: [0, 0, .35], fov: 33, floor: null, wide: 19.4 }), { scene } = st, VM = vmat({ roughness: .5 }); scene.fog = null;
  st.sun.position.set(-6, 16, 5); Object.assign(st.sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13 }); st.sun.shadow.camera.updateProjectionMatrix();
  st.sun.intensity = 1.75; scene.environmentIntensity = .3; scene.children.find((o) => o.isHemisphereLight).intensity = .85;
  // 가로뿐 아니라 세로로도 테이블이 다 들어오게 물러난다. 세로로 길면 더 위에서 내려다본다
  let far = 1; const fit = () => { const a = host.clientWidth / (host.clientHeight || 1), tall = a < 1.1; st.eye.set(0, tall ? 21 : 18.5, tall ? 9 : 13); st.setWide(Math.max(18.9, (tall ? 19 : 18.8) * a) * far); }; new ResizeObserver(fit).observe(host);
  st.mesh(box(20.6, 1, 20.6, .5, 4), new T.MeshStandardMaterial({ color: "#c4763c", roughness: .6 }), [0, -.62, 0]); st.mesh(box(19.2, 1, 19.2, .3, 4), new T.MeshStandardMaterial({ color: FELT, roughness: 1 }), [0, -.52, 0]);
  // 가운데 점수판
  st.mesh(box(4.6, .5, 4.6, .3, 4), new T.MeshStandardMaterial({ color: "#17384a", roughness: .5 }), [0, .1, 0]);
  const cv = document.createElement("canvas"); cv.width = cv.height = 640; const g = cv.getContext("2d"), tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8; const face = new T.Mesh(new T.PlaneGeometry(4.5, 4.5).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: tex, transparent: true })); face.position.y = .37; scene.add(face);
  // 패: 몸통 한 번, 그림 한 번만 그린다
  const bodyG = fuse([[box(W * .98, H * .985, D * .66, .1, 3), "#fffaf0", [0, 0, D * .17]], [box(W * .98, H * .985, D * .42, .1, 3), "#ff7a4d", [0, 0, -D * .29]]]), body = new T.InstancedMesh(bodyG, vmat({ roughness: .38 }), N); body.castShadow = body.receiveShadow = true; body.frustumCulled = false; scene.add(body);
  const map = new T.TextureLoader().load(atlasUrl); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8; const fg = new T.PlaneGeometry(W * .9, H * .9), off = new Float32Array(N * 2); for (let i = 0; i < N; i++) { const c = cell(i); off[i * 2] = (c % 8) / 8; off[i * 2 + 1] = 1 - (((c / 8) | 0) + 1) / 5; } fg.setAttribute("off", new T.InstancedBufferAttribute(off, 2));
  const fm = new T.MeshStandardMaterial({ map, transparent: true, roughness: .5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); fm.onBeforeCompile = (s) => { s.vertexShader = "attribute vec2 off;\n" + s.vertexShader.replace("#include <uv_vertex>", "#include <uv_vertex>\nvMapUv = vMapUv * vec2(.125, .2) + off;"); };
  const faces = new T.InstancedMesh(fg, fm, N); faces.frustumCulled = false; scene.add(faces);
  const glow = new T.Mesh(new T.PlaneGeometry(1.25, 1.6), new T.MeshBasicMaterial({ color: "#ffcf33", transparent: true, opacity: .9 })); glow.visible = false; scene.add(glow);
  const V3 = T.Vector3, Q = T.Quaternion, sv = new V3(), mtx = new T.Matrix4(), mv = new T.Matrix4().makeTranslation(0, 0, D / 2 + .004), P = Array.from({ length: N }, () => ({ p: new V3(0, -3, 0), q: new Q(), a: new V3(), b: new Q(), to: new V3(0, -3, 0), tq: new Q(), t: 1, d: .3, hop: 0, wait: 0, s: 1, sa: 1, st: 1 })); let live = true;
  const spin = [0, 1, 2, 3].map((r) => new Q().setFromAxisAngle(new V3(0, 1, 0), (r * Math.PI) / 2)), eul = (x, y, z) => new Q().setFromEuler(new T.Euler(x, y, z)), UP = eul(-Math.PI / 2, 0, 0), SIDE = eul(-Math.PI / 2, 0, Math.PI / 2), DOWN = eul(Math.PI / 2, 0, 0), STAND = eul(-.08, 0, 0);
  const speed = { k: 1 };
  /** 자리 r(0 나, 1 오른쪽, 2 맞은편, 3 왼쪽) 기준 좌표로 보낸다 */
  function send(id, r, x, y, z, q, { d = .32, hop = .8, wait = 0, s = 1 } = {}) { const o = P[id], to = new V3(x, y, z).applyQuaternion(spin[r]), tq = spin[r].clone().multiply(q); if (o.to.distanceToSquared(to) < 1e-6 && Math.abs(o.tq.dot(tq)) > .9999) return; o.to.copy(to); o.tq.copy(tq); o.a.copy(o.p); o.b.copy(o.q); o.sa = o.s; o.st = s; o.t = 0; o.d = d * speed.k; o.wait = wait * speed.k; o.hop = hop; live = true; }
  st.onTick((dt) => { if (!live) return; live = false; for (let i = 0; i < N; i++) { const o = P[i]; if (o.t < 1) { live = true; if (o.wait > 0) o.wait -= dt; else { o.t = Math.min(1, o.t + dt / o.d); const k = 1 - (1 - o.t) ** 3; o.p.lerpVectors(o.a, o.to, k); o.p.y += Math.sin(k * Math.PI) * o.hop; o.q.slerpQuaternions(o.b, o.tq, k); o.s = o.sa + (o.st - o.sa) * k; } } mtx.compose(o.p, o.q, sv.setScalar(o.s)); body.setMatrixAt(i, mtx); faces.setMatrixAt(i, mtx.multiply(mv)); } body.instanceMatrix.needsUpdate = faces.instanceMatrix.needsUpdate = true; });
  const sticks = [0, 1, 2, 3].map((r) => { const m = st.mesh(fuse([[box(2.6, .12, .2, .05), "#fffdf4", [0, 0, 0]], [box(.16, .13, .16, .05), "#ff2f3d", [0, .01, 0]]]), VM, [0, 0, 0]); m.position.copy(new V3(0, .12, 2.42).applyQuaternion(spin[r])); m.quaternion.copy(spin[r]); m.visible = false; return m; });
  const bits = debris(st, 220, new T.BoxGeometry(.2, .05, .28)); let mark = -1;
  st.onTick((dt, t) => { if (mark >= 0) { glow.visible = true; glow.position.copy(P[mark].p); glow.position.y = .03; glow.quaternion.copy(P[mark].tq); glow.scale.setScalar(P[mark].s); glow.material.opacity = .55 + Math.sin(t * 6) * .3; } else glow.visible = false; });
  function sync(rd, { open = [], names = [] } = {}) {
    const used = new Set(); mark = rd.last?.how === "discard" ? rd.last.id : -1;
    for (let p = 0; p < 4; p++) {
      const h = rd.hands[p], show = open.includes(p), dr = rd.drawn[p];
      const rest = h.filter((i) => i !== dr); rest.forEach((id, i) => { used.add(id); if (p === 0) send(id, 0, (i - 6) * .9, -1.5, 13, UP, { hop: 0 }); else if (show) send(id, p, -6.6 + i * 1.02, D / 2, 8.3, UP, { hop: .5, wait: i * .02 }); else send(id, p, -6.6 + i * 1.02, H / 2, 8.4, STAND, { hop: .3 }); });
      if (dr >= 0) { used.add(dr); const x = -6.6 + rest.length * 1.02 + .3; if (p === 0) send(dr, 0, 4, -1.5, 13, UP, { hop: 0 }); else send(dr, p, x, show ? D / 2 : H / 2, show ? 8.3 : 8.4, show ? UP : STAND, { hop: .3 }); }
      let x = 8.9; for (const m of rd.melds[p]) {
        const from = m.from === p ? -1 : (m.from - p + 4) % 4, three = m.ids.filter((i) => i !== m.added).slice(0, 3), extra = m.ids.filter((i) => !three.includes(i)); let ids = three;
        if (from > 0) { const got = m.got, o = three.filter((i) => i !== got); ids = three.includes(got) ? (from === 3 ? [got, ...o] : from === 2 ? [o[0], got, ...o.slice(1)] : [...o, got]) : three; if (!three.includes(got) && got !== undefined) ids = [got, ...three.slice(0, 2)], extra.splice(0, extra.length, ...m.ids.filter((i) => !ids.includes(i))); }
        const w = ids.map((i) => (i === m.got ? H : W) + .02), sum = w.reduce((a, b) => a + b); let q = x - sum; ids.forEach((id, i) => { used.add(id); const side = id === m.got; send(id, p, q + w[i] / 2, D / 2, side ? 8.48 : 8.3, side ? SIDE : m.t === "ankan" && i !== 1 ? DOWN : UP, { hop: 1.2 }); q += w[i]; }); extra.forEach((id) => { used.add(id); send(id, p, x - sum / 2, D * 1.5, 8.3, m.t === "ankan" ? DOWN : UP, { hop: 1.4 }); }); x -= sum + .22;
      }
      const all = rd.rivers[p], ri = all.findIndex((r) => r.riichi), rv = all.filter((r) => !r.called), turned = ri < 0 ? -1 : all.slice(ri).find((r) => !r.called)?.id ?? -1; let row = -1, cx = 0;
      rv.forEach((r, i) => { if (i % 6 === 0 && row < 2) { row++; cx = -2.5; } const side = r.id === turned, w = (side ? H + .02 : 1.02) * RS; used.add(r.id); send(r.id, p, cx + w / 2, (D / 2) * RS - .1, 2.57 + (H / 2 + row * 1.4 + (side ? .18 : 0)) * RS, side ? SIDE : UP, { d: .36, hop: 1.1, s: RS }); cx += w; });
      sticks[p].visible = !!rd.riichi[p] && !(rd.last?.riichi && rd.last.p === p);
    }
    for (let i = 0; i < N; i++) if (!used.has(i)) { const o = P[i]; if (o.to.y > -2) { o.p.set(0, -2.5, 0); o.a.copy(o.p); o.to.copy(o.p); o.q.identity(); o.t = 1; o.s = 1; live = true; } }
    board(rd, names);
  }
  function board(rd) {
    g.clearRect(0, 0, 640, 640); g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff6de"; g.font = '400 104px "Jua","Apple SD Gothic Neo",sans-serif'; g.fillText(`${WIND[rd.wind]} ${rd.no || 1}국`, 320, 282); g.font = '700 64px "Apple SD Gothic Neo","Noto Sans KR",sans-serif'; g.fillStyle = "#ffcf33"; g.fillText(`남은 패 ${Math.max(0, rd.live)}`, 320, 362);
    for (let p = 0; p < 4; p++) { g.save(); g.translate(320, 320); g.rotate((-p * Math.PI) / 2); const on = rd.phase === "act" && rd.turn === p; if (on) { g.fillStyle = "#ff6a4d"; g.beginPath(); g.roundRect(-190, 214, 380, 92, 20); g.fill(); } g.fillStyle = rd.seat(p) ? "#8fd8c4" : "#ffcf33"; if (on) g.fillStyle = "#17212e"; g.font = '900 70px "Apple SD Gothic Neo","Noto Sans KR",sans-serif'; g.fillText(WIND[rd.seat(p)], -132, 262); g.fillStyle = on ? "#17212e" : "#fff6de"; g.font = "800 80px Poppins,sans-serif"; g.fillText(rd.scores[p], 44, 264); g.restore(); }
    tex.needsUpdate = true;
  }
  /** 첫 화면: 족보 하나를 부채꼴로 펼쳐 둔다 */
  function poster(ids) { P.forEach((o) => { o.p.set(0, -2.5, 0); o.a.copy(o.p); o.to.copy(o.p); o.t = 1; }); live = true; mark = -1; sticks.forEach((s) => (s.visible = false)); ids.forEach((id, i) => { const a = (i / ids.length) * Math.PI * 2; send(id, 0, Math.sin(a) * 5.6, D / 2, -Math.cos(a) * 5.6 - .2, eul(-Math.PI / 2, 0, -a), { wait: i * .05, d: .6, hop: 2 }); }); g.clearRect(0, 0, 640, 640); g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff6de"; g.font = '400 130px "Jua","Apple SD Gothic Neo",sans-serif'; g.fillText("솔바람", 320, 245); g.fillStyle = "#ffcf33"; g.fillText("마작", 320, 395); tex.needsUpdate = true; }
  function burst(r, big) { const v = new V3(0, .8, 5).applyQuaternion(spin[r]); bits(v.x, v.y, v.z, ["#ff6a4d", "#ffcf33", "#fffdf4", "#8fd8c4"], big ? 90 : 36, big ? 8 : 5, { g: 12, life: 1.3 }); st.shake(big ? .35 : .16); }
  return { zoom(k) { far = k; fit(); }, st, sync, poster, burst, speed, board };
}
void canvasTex;
