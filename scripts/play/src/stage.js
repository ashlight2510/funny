import * as T from "three";
import { ease, clamp, rnd, TOY } from "./util.js";
export const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

export function createStage(host, { bg = "#17384a", cam = [0, 6, 9], look = [0, 0, 0], fov = 38, floor = 0, wide = 7 } = {}) {
  const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.toneMapping = T.NoToneMapping;
  host.prepend(renderer.domElement); renderer.domElement.setAttribute("aria-hidden", "true");
  const scene = new T.Scene(); scene.background = new T.Color(bg); scene.fog = new T.Fog(bg, 40, 90);
  // 금속과 유리에 비칠 간단한 조명 상자
  const env = new T.Scene(); env.background = new T.Color("#9aa7ad");
  for (const [x, y, z, w, h, k] of [[0, 9, 0, 9, 9, 5], [-9, 3, 4, 5, 8, 3], [9, 2, 2, 3, 8, 2]]) {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(k, k, k * .94), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
  }
  const pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromScene(env, .04).texture; scene.environmentIntensity = .55; pm.dispose();
  scene.add(new T.HemisphereLight("#ffffff", bg, 1.1));
  const sun = new T.DirectionalLight("#fff3da", 2.3); sun.position.set(5, 12, 7); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 5; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 40 }); scene.add(sun, sun.target);
  if (floor !== null) { const f = new T.Mesh(new T.PlaneGeometry(200, 200), new T.ShadowMaterial({ opacity: .28 })); f.rotation.x = -Math.PI / 2; f.position.y = floor; f.receiveShadow = true; scene.add(f); }
  const camera = new T.PerspectiveCamera(fov, 1, .1, 200), eye = new T.Vector3(...cam), at = new T.Vector3(...look);
  let shake = 0, zoom = 1, raf = 0, t0 = 0, vis = true, time = 0; const ticks = new Set(), tweens = new Set();

  function size() {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    // 세로 화면에서는 뒤로 물러나 가로 폭 wide 가 항상 들어오게 한다
    const d = eye.distanceTo(at), need = wide / 2 / Math.tan(fov * Math.PI / 360) / camera.aspect;
    zoom = Math.max(1, need / d); camera.updateProjectionMatrix();
  }
  new ResizeObserver(size).observe(host); size();
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = clamp((now - t0) / 1000, 0, .1); t0 = now; time += dt;
    for (const w of [...tweens]) { w.t += dt; const k = clamp(w.t / w.d, 0, 1); w.fn(w.e(k), k); if (k >= 1) { tweens.delete(w); w.done(); } }
    for (const f of [...ticks]) f(dt, time);
    camera.position.copy(eye).sub(at).multiplyScalar(zoom).add(at);
    if (shake > .001) { camera.position.x += rnd(-shake, shake); camera.position.y += rnd(-shake, shake); shake *= Math.exp(-dt * 6); }
    camera.lookAt(at); renderer.render(scene, camera);
  }
  const run = () => { const on = vis && !document.hidden; if (on && !raf) { t0 = performance.now(); raf = requestAnimationFrame(frame); } else if (!on && raf) { cancelAnimationFrame(raf); raf = 0; } };
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; run(); }).observe(host); document.addEventListener("visibilitychange", run); run();

  const ray = new T.Raycaster();
  const st = {
    T, scene, camera, renderer, eye, at, sun, host, size, setWide(w) { wide = w; size(); },
    onTick: (f) => { ticks.add(f); return () => ticks.delete(f); },
    tween: (d, fn, e = ease.out) => new Promise((done) => tweens.add({ d: calm ? Math.min(d, .5) : d, fn, e, t: 0, done })),
    wait: (d) => st.tween(d, () => {}),
    shake: (n) => { if (!calm) shake = n; },
    view: (e2, a2, d = 1) => { const a = eye.clone(), b = at.clone(), c = new T.Vector3(...e2), f = new T.Vector3(...a2); return st.tween(d, (k) => { eye.lerpVectors(a, c, k); at.lerpVectors(b, f, k); size(); }, ease.inOut); },
    hit(ev, objs) { const r = renderer.domElement.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((ev.clientX - r.left) / r.width * 2 - 1, 1 - (ev.clientY - r.top) / r.height * 2), camera); return ray.intersectObjects(objs, true)[0]; },
    mat: (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .42, metalness: 0, ...o }),
    mesh(geo, m, pos = [0, 0, 0], parent = scene) { const o = new T.Mesh(geo, typeof m === "string" ? st.mat(m) : m); o.position.set(...pos); o.castShadow = o.receiveShadow = true; parent.add(o); return o; },
    burst(p = [0, 2, 0], n = 90, colors = TOY) {
      if (calm) return; const g = new T.PlaneGeometry(.16, .24), im = new T.InstancedMesh(g, new T.MeshBasicMaterial({ side: T.DoubleSide }), n), d = new T.Object3D(), P = [];
      for (let i = 0; i < n; i++) { P.push({ p: new T.Vector3(...p), v: new T.Vector3(rnd(-5, 5), rnd(4, 11), rnd(-4, 5)), r: rnd(0, 6), s: rnd(-9, 9) }); im.setColorAt(i, new T.Color(colors[i % colors.length])); }
      im.frustumCulled = false; scene.add(im); let life = 0;
      const off = st.onTick((dt) => { life += dt; P.forEach((q, i) => { q.v.y -= 11 * dt; q.v.multiplyScalar(Math.exp(-dt * 1.1)); q.p.addScaledVector(q.v, dt); q.r += q.s * dt; d.position.copy(q.p); d.rotation.set(q.r, q.r * .7, 0); d.scale.setScalar(clamp(3 - life, 0, 1)); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }); im.instanceMatrix.needsUpdate = true; if (life > 3) { off(); scene.remove(im); g.dispose(); im.material.dispose(); } });
    },
  };
  return st;
}
export function canvasTex(w, h, draw) {
  // 한글 웹폰트는 글자 묶음별로 나중에 도착한다. 쓴 글자를 기억했다가 도착하면 다시 그린다.
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"), fill = g.fillText.bind(g); let used = "";
  g.fillText = (s, ...a) => { used += s; fill(s, ...a); }; draw(g, w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  const fonts = ['40px "Jua"', '40px "Black Han Sans"'].filter((f) => used && !document.fonts.check(f, used));
  if (fonts.length) Promise.all(fonts.map((f) => document.fonts.load(f, used))).then(() => { c.width = w; draw(g, w, h); t.needsUpdate = true; }).catch(() => {});
  return t;
}
export const FONT = '"Jua","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
export function fitText(g, s, max, px, min = 12) { do g.font = `${px}px ${FONT}`; while (g.measureText(s).width > max && (px -= 2) > min); if (g.measureText(s).width > max) { while (s.length > 1 && g.measureText(s + "…").width > max) s = s.slice(0, -1); s += "…"; } return s; }
export function label(text, { bg = "#fff6de", fg = "#0e2230", h = .55 } = {}) {
  let W = 0; const tex = canvasTex(512, 128, (g, w, hh) => { const s = fitText(g, text, w - 60, 76); W = g.measureText(s).width + 60; g.fillStyle = bg; g.beginPath(); g.roundRect((w - W) / 2, 10, W, hh - 20, 26); g.fill(); g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, w / 2, hh / 2 + 5); });
  const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthTest: false })); sp.scale.set(h * 4, h, 1); sp.renderOrder = 5; return sp;
}
export function roundBox(w, h, d, r, s = 5) {
  const g = new T.BoxGeometry(w, h, d, s * 2, s * 2, s * 2), p = g.attributes.position, n = g.attributes.normal, v = new T.Vector3(), c = new T.Vector3();
  const L = [w / 2 - r, h / 2 - r, d / 2 - r];
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); c.set(clamp(v.x, -L[0], L[0]), clamp(v.y, -L[1], L[1]), clamp(v.z, -L[2], L[2])); v.sub(c); if (v.lengthSq() > 1e-9) v.normalize(); n.setXYZ(i, v.x, v.y, v.z); c.addScaledVector(v, r); p.setXYZ(i, c.x, c.y, c.z); }
  return g;
}
export const free = (o) => { o.parent?.remove(o); o.traverse((x) => { x.geometry?.dispose(); for (const m of [x.material].flat()) if (m) { m.map?.dispose(); m.dispose(); } }); };
