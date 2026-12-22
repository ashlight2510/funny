// 평수 계산기 + 3D 채워 보기. node scripts/apps/space.mjs (three, esbuild는 scripts/play/node_modules 것을 쓴다)
import path from "node:path"; import { createRequire } from "node:module";
import { page, write, ver, ROOT, AD, nextList, faqList } from "../kit/shell.mjs";
const PLAY = path.join(ROOT, "scripts/play"), esbuild = createRequire(path.join(PLAY, "package.json"))("esbuild");
const room = String.raw`
import { createStage, roundBox } from "./src/stage.js";
const PY = 400 / 121, S = Math.sqrt(PY);
// 물건: [가로, 세로(m), 만들기]
export function start(host) {
  const st = createStage(host, { bg: "#bfe3f2", cam: [0, 12, 11], look: [0, 0, 0], fov: 32, wide: 9 }), T = st.T;
  const world = new T.Group(); st.scene.add(world);
  const M = (c) => st.mat(c), mats = { wood: M("#e8c48f"), white: M("#fffdf6"), navy: M("#17384a"), coral: M("#ff4b33"), sun: M("#ffb81c"), mint: M("#16b892"), sky: M("#2aa9e0"), skin: M("#f0bd93"), glass: M("#8fd0ea"), dark: M("#20303a") };
  const box = (g, w, h, d, m, x, y, z, r = .04) => { const o = new T.Mesh(r ? roundBox(w, h, d, Math.min(r, w / 2.1, h / 2.1, d / 2.1), 2) : new T.BoxGeometry(w, h, d), mats[m]); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const G = () => new T.Group();
  const make = {
    bed() { const g = G(); box(g, 1.5, .28, 2, "wood", 0, .16, 0); box(g, 1.44, .2, 1.94, "white", 0, .4, 0, .08); box(g, 1.46, .1, 1.25, "sky", 0, .5, .35, .05); box(g, .6, .12, .36, "white", -.36, .54, -.7, .06); box(g, .6, .12, .36, "white", .36, .54, -.7, .06); box(g, 1.5, .8, .08, "wood", 0, .45, -.98); return g; },
    person(i = 0) { const g = G(), c = ["coral", "mint", "navy", "sun"][i % 4]; for (const x of [-.09, .09]) box(g, .13, .8, .15, "dark", x, .4, 0, .05); box(g, .42, .62, .24, c, 0, 1.1, 0, .09); for (const x of [-.27, .27]) box(g, .1, .58, .13, c, x, 1.1, 0, .05); const h = new T.Mesh(new T.SphereGeometry(.15, 14, 10), mats.skin); h.position.y = 1.58; h.castShadow = true; g.add(h); const k = new T.Mesh(new T.SphereGeometry(.16, 14, 8, 0, 7, 0, 1.5), mats.dark); k.position.set(0, 1.61, -.02); g.add(k); return g; },
    car(i = 0) { const g = G(), c = ["coral", "sun", "sky", "white"][i % 4]; box(g, 1.8, .55, 4.5, c, 0, .58, 0, .2); box(g, 1.55, .55, 2.3, "glass", 0, 1.08, .15, .2); box(g, 1.5, .08, 1.9, c, 0, 1.36, .15, .03); for (const x of [-.8, .8]) for (const z of [-1.4, 1.4]) { const w = new T.Mesh(new T.CylinderGeometry(.33, .33, .24, 18), mats.dark); w.rotation.z = Math.PI / 2; w.position.set(x, .33, z); g.add(w); } for (const x of [-.55, .55]) box(g, .3, .14, .06, "white", x, .62, -2.24, .02); return g; },
    pong() { const g = G(); box(g, 1.525, .06, 2.74, "sky", 0, .76, 0, .01); box(g, .02, .01, 2.74, "white", 0, .796, 0, 0); box(g, 1.7, .15, .03, "white", 0, .86, 0, 0); for (const x of [-.6, .6]) for (const z of [-1.1, 1.1]) box(g, .07, .74, .07, "dark", x, .37, z, .01); return g; },
    sofa() { const g = G(); box(g, 1.9, .4, .85, "coral", 0, .28, 0, .1); box(g, 1.9, .5, .22, "coral", 0, .62, -.32, .1); for (const x of [-.85, .85]) box(g, .2, .32, .85, "coral", x, .54, 0, .08); return g; },
    fridge() { const g = G(); box(g, .9, 1.8, .8, "white", 0, .9, 0, .05); box(g, .02, 1.5, .02, "navy", -.05, .95, .41, 0); box(g, .02, 1.5, .02, "navy", .05, .95, .41, 0); return g; },
    desk() { const g = G(); box(g, 1.2, .05, .6, "wood", 0, .73, 0, .01); for (const x of [-.55, .55]) box(g, .05, .72, .55, "wood", x, .36, 0, .01); box(g, .6, .36, .04, "dark", 0, 1.02, -.15, .01); box(g, .45, .06, .45, "mint", 0, .45, .55, .03); box(g, .45, .5, .06, "mint", 0, .7, .78, .03); return g; },
    table() { const g = G(); box(g, 1.4, .06, .8, "wood", 0, .73, 0, .02); for (const x of [-.6, .6]) for (const z of [-.3, .3]) box(g, .06, .7, .06, "wood", x, .35, z, .01); for (const x of [-.38, .38]) for (const z of [-.65, .65]) { box(g, .42, .06, .42, "sun", x, .45, z, .02); box(g, .42, .45, .05, "sun", x, .68, z + Math.sign(z) * .2, .02); } return g; },
    closet() { const g = G(); box(g, 1.6, 2, .6, "white", 0, 1, 0, .03); for (const x of [-.26, .27]) box(g, .02, 1.9, .02, "navy", x, 1, .31, 0); return g; },
    kitchen() { const g = G(); box(g, 2, .85, .6, "mint", 0, .43, 0, .02); box(g, 2.04, .05, .64, "white", 0, .88, 0, .01); box(g, .5, .04, .4, "dark", .5, .92, 0, .01); return g; },
  };
  const SZ = { bed: [1.5, 2, .5], person: [.6, .5, .1], car: [1.8, 4.5, .5], pong: [1.525, 2.74, 1.4] };
  let W = 0, D = 0, shown = null, count = 0;
  // 살림: 벽에 붙여 놓는 순서. [이름, 가로, 세로, 필요한 최소 평]
  const HOME = [["bed", 1.5, 2, 1.6], ["closet", 1.6, .6, 3.5], ["desk", 1.2, 1.1, 4.5], ["fridge", .9, .8, 3], ["kitchen", 2, .6, 5], ["table", 1.4, 1.9, 7.5], ["sofa", 1.9, .85, 9], ["bed", 1.5, 2, 13], ["desk", 1.2, 1.1, 16], ["closet", 1.6, .6, 18], ["bed", 1.5, 2, 22], ["table", 1.4, 1.9, 28], ["sofa", 1.9, .85, 30], ["bed", 1.5, 2, 36], ["desk", 1.2, 1.1, 38], ["pong", 1.525, 2.74, 45]];
  function home(py) { const put = [], hit = (a, b) => Math.abs(a.x - b.x) < (a.w + b.w) / 2 + .12 && Math.abs(a.z - b.z) < (a.d + b.d) / 2 + .12;
    for (const [n, w, d, min] of HOME) { if (py < min) continue; const spots = [], X = W / 2 - .06, Z = D / 2 - .06;
      for (let x = -X + w / 2; x <= X - w / 2 + .01; x += .2) { spots.push([x, -Z + d / 2, 0, w, d]); if (n === "bed" || n === "table") spots.push([x, Z - d / 2, Math.PI, w, d]); }
      for (let z = -Z + w / 2; z <= Z - w / 2 + .01; z += .2) { spots.push([-X + d / 2, z, Math.PI / 2, d, w]); }
      if (n === "table" || n === "sofa" || n === "pong") for (let x = -X + w / 2 + .6; x <= X - w / 2 - .6; x += .3) for (let z = -Z + d / 2 + .7; z <= Z - d / 2 - .5; z += .3) spots.unshift([x, z, 0, w, d]);
      for (const [x, z, r, bw, bd] of spots) { const c = { x, z, w: bw, d: bd }; if (put.some((p) => hit(p, c))) continue; put.push({ ...c, r, n }); break; } }
    const c = { w: .7, d: .7 }; out: for (let z = D / 2 - .5; z > -D / 2; z -= .25) for (let x = 0; x < W / 2 - .3; x += .25) for (const s of [1, -1]) { const q = { ...c, x: x * s, z }; if (!put.some((p) => hit(p, q))) { put.push({ ...q, r: .2, n: "person" }); break out; } } return put; }
  function grid(n, gapX, gapZ) { const [w, d] = SZ[n]; let best = null; for (const t of [0, 1]) { const a = t ? d : w, b = t ? w : d, nx = Math.floor((W + gapX) / (a + gapX) + 1e-9), nz = Math.floor((D + gapZ) / (b + gapZ) + 1e-9); if (!best || nx * nz > best.c) best = { c: nx * nz, nx, nz, a, b, t }; } const put = []; for (let i = 0; i < best.nx; i++) for (let j = 0; j < best.nz; j++) put.push({ n, x: (i - (best.nx - 1) / 2) * (W / best.nx), z: (j - (best.nz - 1) / 2) * (D / best.nz), r: best.t ? Math.PI / 2 : 0 }); return { put, c: best.c }; }
  const clear = () => { world.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); world.clear(); };
  function render(py, mode) {
    clear(); const m2 = py * PY; W = Math.sqrt(m2 * 1.25); D = m2 / W; if (py < 2) { W = D = Math.sqrt(m2); }
    const fl = new T.Mesh(new T.BoxGeometry(W, .1, D), mode === "car" ? M("#8b98a0") : M("#f3dcb2")); fl.position.y = -.05; fl.receiveShadow = true; world.add(fl);
    const lines = []; for (let x = -W / 2 + S; x < W / 2 - .02; x += S) lines.push(x, .004, -D / 2, x, .004, D / 2); for (let z = -D / 2 + S; z < D / 2 - .02; z += S) lines.push(-W / 2, .004, z, W / 2, .004, z);
    const lg = new T.BufferGeometry(); lg.setAttribute("position", new T.Float32BufferAttribute(lines, 3)); world.add(new T.LineSegments(lg, new T.LineBasicMaterial({ color: "#0e2230", transparent: true, opacity: .45 })));
    const wh = mode === "car" ? .25 : 1.15; for (const [w, d, x, z] of [[W + .24, .12, 0, -D / 2 - .06], [.12, D, -W / 2 - .06, 0]]) box(world, w, wh, d, "white", x, wh / 2 - .05, z, 0);
    let put; if (mode === "home") { put = home(py); count = put.length; } else { const g = grid(mode, mode === "car" ? .7 : mode === "pong" ? 1.4 : mode === "bed" ? .08 : 0, mode === "car" ? .5 : mode === "pong" ? 2 : mode === "bed" ? .08 : .02); put = g.put; count = g.c; }
    // 같은 물건이 많을 때는 한 번에 그린다
    const kinds = {}; for (const p of put) (kinds[p.n] ||= []).push(p);
    for (const [n, list] of Object.entries(kinds)) { const vs = n === "car" || n === "person" ? 4 : 1; for (let v = 0; v < vs; v++) { const L = list.filter((_, i) => i % vs === v); if (!L.length) continue; const src = make[n](v); src.updateMatrixWorld(true); const m4 = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0);
      for (const part of src.children) { const im = new T.InstancedMesh(part.geometry, part.material, L.length); L.forEach((p, i) => { m4.compose(new T.Vector3(p.x, 0, p.z), q.setFromAxisAngle(up, p.r), new T.Vector3(1, 1, 1)).multiply(part.matrixWorld); im.setMatrixAt(i, m4); }); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; world.add(im); } } }
    const R = Math.hypot(W, D), s = Math.max(1, R / 7); st.eye.set(0, R * 1.35 + 1, R * 1.25 + 1.2); st.at.set(0, .3, 0); st.setWide(R * 1.08); Object.assign(st.sun.shadow.camera, { left: -R, right: R, top: R, bottom: -R, far: 60 * s }); st.sun.position.set(R * .5, R * 1.3 + 3, R * .7); st.sun.shadow.camera.updateProjectionMatrix(); st.scene.fog.near = 200; st.scene.fog.far = 400; st.camera.far = 500; st.camera.updateProjectionMatrix();
    shown = { py, mode }; return { count, w: W, d: D };
  }
  let rot = .55, vel = 0, drag = null; const el = st.renderer.domElement; el.style.touchAction = "pan-y"; el.style.cursor = "grab";
  el.addEventListener("pointerdown", (e) => { drag = e.clientX; vel = 0; el.setPointerCapture(e.pointerId); }); el.addEventListener("pointermove", (e) => { if (drag == null) return; vel = (e.clientX - drag) * .009; rot += vel; drag = e.clientX; }); for (const t of ["pointerup", "pointercancel"]) el.addEventListener(t, () => drag = null);
  st.onTick(() => { if (drag == null) { rot += vel; vel *= .93; } world.rotation.y = rot; });
  return { render, turn: (d) => { vel = d * .06; }, get shown() { return shown; } };
}`;
await esbuild.build({ stdin: { contents: room, resolveDir: PLAY, sourcefile: "room.js" }, bundle: true, minify: true, format: "esm", target: "es2022", legalComments: "eof", outfile: path.join(ROOT, "public/tools/space/room.js") });
const faq = [
  ["1평은 몇 ㎡예요?", "1평은 400/121㎡, 약 3.3058㎡예요. ㎡에 0.3025를 곱하면 평이 돼요. 한 변이 약 1.82m인 정사각형이에요."],
  ["전용 84㎡인데 왜 34평이라고 불러요?", "전용면적 84㎡는 25.4평이에요. 여기에 계단, 복도, 엘리베이터 같은 주거공용면적을 더한 공급면적이 34평쯤이라서 34평형이라고 불러요. 공용면적은 단지마다 달라요."],
  ["발코니도 전용면적에 들어가요?", "들어가지 않아요. 발코니는 서비스면적이라 따로 봐요. 그래서 전용면적이 같아도 발코니를 넓힌 집이 더 넓게 느껴져요."],
  ["3D 방의 개수는 정확한가요?", "네모난 빈 공간에 나란히 놓았을 때의 개수예요. 침대는 퀸(1.5×2m), 차는 4.5×1.8m에 문 여는 틈을 더했어요. 기둥, 문, 통로는 계산하지 않았어요."],
];
const css = `<style>
.k #toast{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:50;width:max-content;max-width:calc(100vw - 32px);margin:0;padding:12px 18px;border-radius:10px;background:var(--ink);color:var(--paper);font-size:16px}.k #toast:empty{display:none}
#room{position:relative;height:min(46vh,400px);min-height:290px;border:2px solid var(--ink);border-radius:14px;overflow:hidden;background:#bfe3f2}#room canvas{width:100%!important;height:100%!important;display:block}
#say{position:absolute;left:12px;top:12px;right:12px;margin:0;pointer-events:none}#say b{display:inline-block;background:var(--ink);color:var(--paper);font:400 20px/1.35 var(--font-play);padding:8px 14px;border-radius:10px}
.turn{position:absolute;right:10px;bottom:10px;display:flex;gap:6px}.turn button{width:46px;height:46px;border:2px solid var(--ink);border-radius:10px;background:var(--paper-2);font-size:20px;color:var(--ink);cursor:pointer;touch-action:manipulation}
.three{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}.three input{padding:10px 8px!important;text-align:center;font-size:19px!important}.three label{text-align:center}
.k h1{margin-bottom:18px}.guess .btn{flex:1 1 30%}.k td.here,.k tr.here td{background:var(--sun)}
</style>`;
const common = [[33, 48], [39, 56], [49, 69], [59, 81], [74, 100], [84, 112], [102, 134], [114, 149], [135, 173]];
const body = `<h1>평수 계산기, 3D로 채워 보기</h1>
<div class="cols"><div class="stack">
  <div class="three f"><div><label for="py">평</label><input id="py" inputmode="decimal" value="10" autocomplete="off"></div><div><label for="m2">㎡</label><input id="m2" inputmode="decimal" autocomplete="off"></div><div><label for="ft">ft²</label><input id="ft" inputmode="decimal" autocomplete="off"></div></div>
  <input type="range" id="sl" min="1" max="60" step="0.5" value="10" aria-label="평수 바꾸기">
  <div id="room"><p id="say" role="status"><b>방을 짓고 있어요</b></p><div class="turn"><button type="button" data-t="-1" aria-label="왼쪽으로 돌리기">↶</button><button type="button" data-t="1" aria-label="오른쪽으로 돌리기">↷</button></div></div>
  <fieldset><legend class="lab">무엇으로 채울까요?</legend><div class="seg">${[["home", "살림"], ["bed", "침대"], ["person", "사람"], ["car", "자동차"], ["pong", "탁구대"]].map(([v, l], i) => `<label><input type="radio" name="fill" value="${v}"${i ? "" : " checked"}><span>${l}</span></label>`).join("")}</div></fieldset>
  <div class="panel guess"><h2>몇 평일까요?</h2><p id="gq">방만 보고 평수를 맞혀 보세요. 다섯 문제예요.</p><div class="row" id="gb"><button class="btn main" type="button" id="gs">시작</button></div></div>
</div><div class="stack">
  <div class="dark"><p style="margin:0" id="r1"></p><p class="big" id="r2"></p><p style="margin:0" id="r3"></p></div>
  <button class="btn main wide" id="share" type="button">이 방 친구에게 보내기</button>
</div></div>
<section><h2>평당 가격</h2><div class="panel"><div class="two"><div class="f"><label for="price">집값이나 분양가</label><div class="in"><input id="price" inputmode="numeric" placeholder="80,000"><span class="u">만원</span></div></div><div><span class="lab">위에 넣은 면적 기준</span><p class="big" id="per" style="font-size:28px">0원</p></div></div><p class="hint">시세의 평당가는 보통 공급면적으로 나눠요. 전용면적으로 나누면 더 비싸게 나오니 기준을 맞춰서 비교하세요.</p></div></section>
${AD}
<section><h2>아파트 면적 빨리 보기</h2><div class="scroll"><table id="tb"><thead><tr><th>전용면적</th><th>전용 평수</th><th>공급면적 예</th><th>흔히 부르는 평형</th></tr></thead><tbody>${common.map(([a, b]) => `<tr data-m="${a}"><td>${a}㎡</td><td>${(a * .3025).toFixed(1)}평</td><td>약 ${b}㎡</td><td>${Math.round(b * .3025)}평형</td></tr>`).join("")}</tbody></table></div><p class="hint">공급면적은 전용률을 약 69~78%로 둔 예시예요. 단지마다 다르니 계약서의 면적을 확인하세요.</p></section>
<section class="prose"><h2>집 보러 갈 때</h2><p><b>전용면적끼리 비교하세요.</b> 오피스텔은 계약면적에 주차장까지 들어가서, 같은 "20평"이라도 실제로 쓰는 공간은 아파트보다 훨씬 좁을 수 있어요.</p><p><b>가구 크기를 먼저 재세요.</b> 평수보다 벽 한 면의 길이가 중요해요. 퀸 침대를 놓고 옆으로 지나가려면 벽이 적어도 2.1m는 되어야 편해요.</p></section>
${faqList(faq)}
${nextList([["rent", "전월세 전환 계산기", "보증금과 월세를 바꿔 봐요"], ["realtor-fee", "중개수수료 계산기", "복비가 얼마인지 미리 봐요"], ["commute", "출퇴근 계산기", "집을 옮기면 얼마나 이득일까요"]])}`;
const script = `<script type="module">
import{$,$$,el,korean,share,store,toast}from"${ver("/assets/kit/kit.js")}";
const PY=400/121,FT=10.7639104167;let py=10,mode="home",R=null,quiz=null;
const f=(n,d=2)=>+n.toFixed(d),q=new URLSearchParams(location.search),ro=(w,b,c)=>{const k=w.charCodeAt(w.length-1)-44032,j=k>=0&&k<11172?k%28:0;return w+(j?b:c)};
const clamp=n=>Math.min(1e6,Math.max(0,n||0));
{const u=q.get("u"),v=+q.get("v");if(v>0)py=clamp(u==="m2"||u==="sqm"?v/PY:u&&/ft/.test(u)?v/FT/PY:v);const fl=q.get("fill");if(["home","bed","person","car","pong"].includes(fl))mode=fl;$('[name=fill][value="'+mode+'"]').checked=true}
const WHAT={bed:["퀸 침대","개"],person:["서 있는 사람","명"],car:["자동차","대"],pong:["탁구대","대"]};
function sentence(c){if(mode==="home")return py<1.6?"침대 하나 놓기도 빠듯해요":"살림을 놓으면 이 정도예요";const[n,u]=WHAT[mode];return c?n+" "+c.toLocaleString()+u+" 들어가요":ro(n,"은","는")+" 못 들어가요"}
let cnt=0,tm=0;
function show(from){if(from!=="py")$("#py").value=f(py);if(from!=="m2")$("#m2").value=f(py*PY);if(from!=="ft")$("#ft").value=f(py*PY*FT,0);$("#sl").value=Math.min(60,py);
 $("#r1").textContent=f(py).toLocaleString()+"평은";$("#r2").textContent=f(py*PY).toLocaleString()+"㎡";const s=Math.sqrt(py*PY);$("#r3").textContent="정사각형이면 한 변이 "+s.toFixed(1)+"m예요."+(py>=8&&py<=60?" 전용면적이라면 보통 "+Math.round(py/.75)+"평형이라고 부르는 크기예요.":"");
 const pr=(+$("#price").value.replace(/[^0-9]/g,"")||0)*1e4;$("#per").textContent=pr&&py?korean(Math.round(pr/py/1e4)*1e4):"0원";
 $$("#tb tbody tr").forEach(t=>t.classList.toggle("here",Math.abs(+t.dataset.m-py*PY)<2.5));
 cancelAnimationFrame(tm);tm=requestAnimationFrame(room);store.set("ff_space",{py,mode})}
function room(){if(!R)return;const p=Math.min(200,Math.max(.5,py));cnt=R.render(p,mode).count;$("#say b").textContent=quiz?"이 방은 몇 평일까요?":(py>200?"200평까지만 그려요. ":"")+sentence(cnt)}
const rd=(id,k)=>{$(id).oninput=e=>{endQuiz();py=clamp(parseFloat(e.target.value.replace(/,/g,""))*k);show(id.slice(1))}};rd("#py",1);rd("#m2",1/PY);rd("#ft",1/FT/PY);
$("#sl").oninput=e=>{endQuiz();py=+e.target.value;show()};$("#price").oninput=e=>{const v=e.target.value.replace(/[^0-9]/g,"").slice(0,8);e.target.value=v?(+v).toLocaleString():"";show("py")};
$$("[name=fill]").forEach(x=>x.onchange=()=>{mode=x.value;show()});$$("[data-t]").forEach(b=>b.onclick=()=>R?.turn(+b.dataset.t));
$("#share").onclick=()=>share(f(py)+"평에 "+sentence(cnt)+". 3D로 돌려 봐.",location.origin+location.pathname+"?u=py&v="+f(py)+"&fill="+mode);
function endQuiz(){if(!quiz)return;quiz=null;$("#gq").textContent="방만 보고 평수를 맞혀 보세요. 다섯 문제예요.";gstart()}
function gstart(){$("#gb").replaceChildren(el("button",{class:"btn main",type:"button",onclick(){quiz={i:0,ok:0};ask()}},"시작"))}
function hide(h){for(const id of["#py","#m2","#ft"])if(h)$(id).value="?";if(h){$("#r1").textContent="맞히는 중";$("#r2").textContent="?㎡";$("#r3").textContent="바닥의 선 한 칸이 1평이에요."}}
function ask(){const A=[3,5,7,10,14,18,24,32,42],a=A[Math.floor(Math.random()*A.length)];if(a===quiz.a)return ask();quiz.a=a;py=a;mode=["home","bed","person"][quiz.i%3];$('[name=fill][value="'+mode+'"]').checked=true;show();hide(true);$("#sl").value=30;
 const o=new Set([a]);while(o.size<3){const v=Math.max(2,Math.round(a*(.5+Math.random()*1.2)));if(Math.abs(v-a)>=Math.max(2,a*.18)&&[...o].every(z=>Math.abs(z-v)>=2))o.add(v)}
 $("#gq").textContent=(quiz.i+1)+"번째 방. 몇 평일까요?";$("#gb").replaceChildren(...[...o].sort((x,y)=>x-y).map(v=>el("button",{class:"btn",type:"button",onclick(){pick(v)}},v+"평")));if(innerWidth<820)$("#room").scrollIntoView({block:"center",behavior:"smooth"})}
function pick(v){const ok=v===quiz.a;quiz.ok+=ok;quiz.i++;const keep=quiz;quiz=null;show();quiz=keep;$("#gq").textContent=ok?"맞았어요! "+quiz.a+"평이에요.":"아쉬워요. "+quiz.a+"평이었어요.";
 if(quiz.i<5)$("#gb").replaceChildren(el("button",{class:"btn main",type:"button",onclick:ask},"다음 방"));else{const s=quiz.ok,best=Math.max(s,store.get("ff_space_best",0));store.set("ff_space_best",best);quiz=null;$("#gq").textContent+=" 다섯 방 중 "+s+"개를 맞혔어요. 내 최고 기록은 "+best+"개예요.";$("#gb").replaceChildren(el("button",{class:"btn main",type:"button",onclick(){share("평수 맞히기에서 5개 중 "+s+"개 맞혔어. 너는?")}},"친구랑 겨루기"),el("button",{class:"btn",type:"button",onclick(){quiz={i:0,ok:0};ask()}},"다시"))}}
$("#gs").onclick=()=>{quiz={i:0,ok:0};ask()};
if(!q.get("v")){const s=store.get("ff_space");if(s?.py>0)py=clamp(s.py)}show();
import("${ver("/tools/space/room.js")}").then(m=>{R=m.start($("#room"));room();window.__room=R}).catch(()=>{$("#say b").textContent="이 브라우저에서는 3D 방을 그릴 수 없어요. 계산은 그대로 쓸 수 있어요."});
</script>`;
write("space", page({ slug: "space", title: "평수 계산기, 평 ㎡ 변환과 3D 방 크기 체험", name: "평수 계산기", desc: "평, ㎡, 제곱피트를 바로 바꾸고 3D 방에 침대, 사람, 자동차를 채워 크기를 느껴 보세요. 전용면적 84㎡가 왜 34평형인지, 평당 가격은 얼마인지도 알려 드려요.", faq, head: css, body, script }));
