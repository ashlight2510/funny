import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { roundBox } from "../../play/src/stage.js";
export { T, roundBox };
export { createStage, canvasTex, label, FONT } from "../../play/src/stage.js";
export const box = (w, h, d, r = .08, s = 2) => roundBox(w, h, d, Math.min(r, w / 2, h / 2, d / 2), s), cyl = (a, b, h, n = 16) => new T.CylinderGeometry(a, b, h, n), ball = (r, a = 18, b = 14) => new T.SphereGeometry(r, a, b), cone = (r, h, n = 16) => new T.ConeGeometry(r, h, n);
/** 여러 도형을 색까지 합쳐 한 번에 그린다. 조각: [도형, 색, [x,y,z], [rx,ry,rz], [sx,sy,sz]] */
export function fuse(parts) {
  const out = parts.map(([g, c, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]]) => {
    const q = (g.index ? g.toNonIndexed() : g.clone()); for (const k of Object.keys(q.attributes)) if (k !== "position" && k !== "normal") q.deleteAttribute(k);
    q.applyMatrix4(new T.Matrix4().compose(new T.Vector3(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)), new T.Vector3(...s)));
    const n = q.attributes.position.count, col = new Float32Array(n * 3), k = new T.Color(c); for (let i = 0; i < n; i++) col.set([k.r, k.g, k.b], i * 3); q.setAttribute("color", new T.BufferAttribute(col, 3)); return q;
  });
  const m = mergeGeometries(out); out.forEach((g) => g.dispose()); return m;
}
export const vmat = (o = {}) => new T.MeshStandardMaterial({ vertexColors: true, roughness: .55, ...o });
/** 다시 쓰는 물체 창고 */
export function pool(scene, make) { const free = []; return { get() { const m = free.pop() || make(); m.visible = true; if (!m.parent) scene.add(m); return m; }, put(m) { m.visible = false; free.push(m); } }; }
/** 짧게 튀는 조각들. 한 번의 그리기로 처리한다. */
export function debris(st, n = 160, geo = new T.BoxGeometry(.14, .14, .14)) {
  const im = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ roughness: .6, side: T.DoubleSide }), n), P = Array.from({ length: n }, () => ({ l: 0, p: new T.Vector3(), v: new T.Vector3(), r: 0, s: 1, g: 14 })), d = new T.Object3D(), c = new T.Color(); let at = 0, live = true;
  im.frustumCulled = false; for (let i = 0; i < n; i++) im.setColorAt(i, c.set("#fff")); st.scene.add(im);
  st.onTick((dt) => { if (!live) return; live = false; P.forEach((q, i) => { if (q.l > 0) { live = true; q.l -= dt; q.v.y -= q.g * dt; q.p.addScaledVector(q.v, dt); q.r += dt * 7; } d.position.copy(q.p); d.rotation.set(q.r, q.r * .6, 0); d.scale.setScalar(q.l > 0 ? q.s * Math.min(1, q.l * 3) : 0); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }); im.instanceMatrix.needsUpdate = true; });
  return (x, y, z, colors, k = 14, pow = 4, { g = 14, s = 1, life = .8, vz = 0 } = {}) => { live = true; for (let i = 0; i < k; i++) { const q = P[at]; q.l = life * (.6 + Math.random() * .6); q.p.set(x, y, z); q.v.set((Math.random() - .5) * 2 * pow, Math.random() * pow * 1.2, (Math.random() - .5) * 2 * pow + vz); q.s = s * (.5 + Math.random()); q.g = g; im.setColorAt(at, c.set(colors[i % colors.length])); at = (at + 1) % n; } im.instanceColor.needsUpdate = true; };
}
export function call(text) { const c = document.querySelector("#call"); c.textContent = text; c.classList.remove("go"); void c.offsetWidth; c.classList.add("go"); }
