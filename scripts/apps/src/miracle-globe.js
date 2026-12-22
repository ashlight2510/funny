// 지구본 장면. createGlobe(host, land, rows) → { go(lat, lon, name, fast), spin(on), seen(list) }
import * as T from "three"; import { createStage, label, calm, free } from "../../play/src/stage.js"; import { ease, COL } from "../../play/src/util.js";
const R = 2, vec = (lat, lon, r = R) => { const a = lat * Math.PI / 180, b = lon * Math.PI / 180; return new T.Vector3(r * Math.cos(a) * Math.cos(b), r * Math.sin(a), -r * Math.cos(a) * Math.sin(b)); };
export function createGlobe(host, land, rows) {
  const st = createStage(host, { bg: "#17384a", cam: [0, .5, 9], look: [0, .22, 0], fov: 36, floor: null, wide: 4.9 }), g = new T.Group(); st.scene.add(g);
  const c = document.createElement("canvas"); c.width = 2048; c.height = 1024; const x = c.getContext("2d"); x.fillStyle = "#2aa9e0"; x.fillRect(0, 0, 2048, 1024); x.strokeStyle = "rgba(255,246,222,.28)"; x.lineWidth = 2; for (let i = 0; i <= 12; i++) { x.beginPath(); x.moveTo(i / 12 * 2048, 0); x.lineTo(i / 12 * 2048, 1024); x.moveTo(0, i / 6 * 1024); x.lineTo(2048, i / 6 * 1024); x.stroke(); }
  x.fillStyle = "#fff6de"; x.strokeStyle = "#0e2230"; x.lineWidth = 3; x.lineJoin = "round"; const jump = (p, i) => i && Math.abs(p[i] - p[i - 2]) > 180, trace = (p, cut) => { x.beginPath(); for (let i = 0; i < p.length; i += 2) x[!i || (cut && (jump(p, i) || p[i + 1] < -86)) ? "moveTo" : "lineTo"]((p[i] + 180) / 360 * 2048, (90 - p[i + 1]) / 180 * 1024); };
  // 날짜 변경선을 넘는 작은 섬은 가로줄로 그려지므로 뺀다
  for (const p of land) { if (p.length < 80 && p.some((_, i) => !(i % 2) && jump(p, i))) continue; trace(p); x.closePath(); x.fill(); trace(p, true); x.stroke(); }
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8; const ball = new T.Mesh(new T.SphereGeometry(R, 64, 40), new T.MeshStandardMaterial({ map: tex, roughness: .7 })); g.add(ball);
  const stars = new Float32Array(420); for (let i = 0; i < 140; i++) { const v = new T.Vector3().randomDirection().multiplyScalar(24); v.z = -Math.abs(v.z) - 4; v.toArray(stars, i * 3); } const sg = new T.BufferGeometry(); sg.setAttribute("position", new T.BufferAttribute(stars, 3)); st.scene.add(new T.Points(sg, new T.PointsMaterial({ color: "#fff6de", size: 2.4, sizeAttenuation: false })));
  const dots = new T.InstancedMesh(new T.SphereGeometry(.045, 10, 8), new T.MeshBasicMaterial({ color: COL.mint }), rows.length); dots.count = 0; dots.frustumCulled = false; g.add(dots); const M = new T.Matrix4();
  // 요람이 매달린 핀
  const pin = new T.Group(); st.mesh(new T.ConeGeometry(.09, .5, 14), COL.coral, [0, .25, 0], pin).rotation.x = Math.PI; st.mesh(new T.SphereGeometry(.2, 20, 14), COL.coral, [0, .6, 0], pin); st.mesh(new T.SphereGeometry(.07, 12, 10), COL.paper, [.06, .68, .15], pin); pin.visible = false; pin.scale.setScalar(1.35); g.add(pin);
  let auto = true, tag = null, drag = null, vel = 0; const face = (lat, lon) => { const f = vec(lat, lon, 1).normalize(), to = new T.Vector3(0, .42, 1).normalize(), q1 = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), -Math.atan2(f.x, f.z)), t = Math.asin(f.y), q2 = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), t - Math.asin(to.y)); return q2.multiply(q1); }, Y = new T.Vector3(0, 1, 0);
  st.onTick((dt) => { if (drag) return; if (auto && !calm) g.rotateOnWorldAxis(Y, dt * .16); if (Math.abs(vel) > .01) { g.rotateOnWorldAxis(Y, vel * dt); vel *= Math.exp(-dt * 2.5); } });
  const cv = st.renderer.domElement; cv.style.touchAction = "pan-y"; cv.addEventListener("pointerdown", (e) => { drag = [e.clientX, e.timeStamp]; vel = 0; cv.setPointerCapture(e.pointerId); }); cv.addEventListener("pointermove", (e) => { if (!drag) return; const d = (e.clientX - drag[0]) * .008, t = Math.max(8, e.timeStamp - drag[1]); g.rotateOnWorldAxis(Y, d); vel = Math.max(-9, Math.min(9, d / t * 1000)); drag = [e.clientX, e.timeStamp]; }); for (const n of ["pointerup", "pointercancel"]) cv.addEventListener(n, () => { drag = null; });
  let run = 0;
  return {
    seen(list) { dots.count = list.length; list.forEach((r, i) => { const v = vec(r[4], r[5], R + .01); M.makeTranslation(v.x, v.y, v.z); dots.setMatrixAt(i, M); }); dots.instanceMatrix.needsUpdate = true; },
    fly(on) { auto = !on; if (on) { pin.visible = false; if (tag) { free(tag); tag = null; } vel = 14; } },
    async go(lat, lon, name) {
      const me = ++run; auto = false; vel = 0; pin.visible = false; if (tag) { free(tag); tag = null; } const a = g.quaternion.clone(), b = face(lat, lon), turns = calm ? 0 : Math.PI * 2, q = new T.Quaternion();
      await st.tween(calm ? .05 : 1.25, (k) => { q.slerpQuaternions(a, b, k); g.quaternion.copy(q); g.rotateOnWorldAxis(Y, (1 - k) * turns); }, ease.out); if (me !== run) return false;
      const v = vec(lat, lon), n = v.clone().normalize(); pin.quaternion.setFromUnitVectors(Y, n); pin.visible = true; await st.tween(calm ? .05 : .35, (k) => pin.position.copy(n).multiplyScalar(R + (1 - k) * 2.2), ease.in); if (me !== run) return false; st.shake(.06);
      tag = label(name, { h: .5 }); tag.position.set(0, 2.05, 1.6); st.scene.add(tag); const p = pin.getWorldPosition(new T.Vector3()); st.burst([p.x, p.y, p.z], 40); return true;
    },
  };
}
