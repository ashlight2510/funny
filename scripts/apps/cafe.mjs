// 커피 컵 탑 (3D). node scripts/apps/cafe.mjs  (scripts/play/node_modules 의 three, esbuild 사용)
import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module";
import { page, write, ver, ROOT, AD, nextList, faqList } from "../kit/shell.mjs";
const scene3d = `
import { createStage, label, free } from "./stage.js";
import { ease, clamp } from "./util.js";
export function tower(host, LAND) {
  const st = createStage(host, { bg: "#bfe5f5", cam: [0, 4.2, 15], look: [0, 3.4, 0], fov: 36, wide: 9 }), { T } = st;
  const land = new T.Group(); st.scene.add(land);
  const g = st.mesh(new T.CylinderGeometry(60, 60, .4, 64), "#5aa67f", [0, -.2, 0]); g.castShadow = false;
  // 종이컵 하나: 몸통, 띠, 뚜껑
  const N = 46, prof = [[0, 0], [.36, 0], [.5, 1], [0, 1]].map((p) => new T.Vector2(...p));
  const parts = [[new T.LatheGeometry(prof, 28), "#fffdf6"], [new T.CylinderGeometry(.475, .43, .4, 28).translate(0, .5, 0), "#ff4b33"], [new T.CylinderGeometry(.5, .54, .13, 28).translate(0, 1.05, 0), "#0e2230"]].map(([geo, c]) => { const m = new T.InstancedMesh(geo, st.mat(c), N); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.count = 0; st.scene.add(m); return m; });
  const d = new T.Object3D(); let run = 0;
  const put = (i, x, y, z, s, r) => { d.position.set(x, y, z); d.scale.setScalar(s); d.rotation.set(0, r, 0); d.updateMatrix(); for (const p of parts) p.setMatrixAt(i, d.matrix); };
  const flush = (n) => { for (const p of parts) { p.count = n; p.instanceMatrix.needsUpdate = true; } };
  const M = { ink: "#17384a", sky: "#2aa9e0", paper: "#fff6de", sun: "#ffb81c", mint: "#16b892", coral: "#ff4b33" };
  function build(kind, h) {
    const G = new T.Group(), add = (geo, c, p, r) => { const o = st.mesh(geo, c, p, G); if (r) o.rotation.set(...r); return o; }, w = Math.max(.16, h * .13);
    if (kind === "person") { add(new T.CapsuleGeometry(h * .16, h * .42, 6, 14), M.coral, [0, h * .42, 0]); add(new T.SphereGeometry(h * .14, 18, 14), "#ffd9b3", [0, h * .86, 0]); }
    else if (kind === "apt") { add(new T.BoxGeometry(h * .5, h, h * .28), M.paper, [0, h / 2, 0]); for (let i = 0; i < 7; i++) add(new T.BoxGeometry(h * .42, h * .06, .02), M.sky, [0, h * (.1 + i * .13), h * .14 + .01]); }
    else if (kind === "namsan") { add(new T.CylinderGeometry(w * .4, w * .55, h * .62, 18), M.paper, [0, h * .31, 0]); add(new T.CylinderGeometry(w * 1.1, w * .7, h * .13, 24), M.sky, [0, h * .62, 0]); add(new T.CylinderGeometry(w * .16, w * .22, h * .32, 10), M.coral, [0, h * .84, 0]); }
    else if (kind === "lotte") { const o = add(new T.CylinderGeometry(w * .28, w, h, 28), "#8fc6dd", [0, h / 2, 0]); o.scale.z = .8; for (let i = 1; i < 9; i++) add(new T.TorusGeometry(w * (1 - i * .08) + .005, .012, 6, 28), M.paper, [0, h * i / 9, 0], [Math.PI / 2, 0, 0]); }
    else if (kind === "burj") { for (let i = 0; i < 6; i++) add(new T.CylinderGeometry(w * (.9 - i * .15), w * (.95 - i * .15), h * .15, 6), i % 2 ? "#a9cbd8" : M.paper, [0, h * (.075 + i * .15), 0]); add(new T.ConeGeometry(w * .1, h * .1, 8), M.ink, [0, h * .95, 0]); }
    else { const c = new T.Mesh(new T.ConeGeometry(h * .44, h, 9, 1), new T.MeshStandardMaterial({ color: kind === "snow" ? "#7f95a3" : "#3d8f66", flatShading: true, roughness: .9 })); c.position.y = h / 2; c.castShadow = c.receiveShadow = true; G.add(c); if (kind === "snow") { const s = new T.Mesh(new T.ConeGeometry(h * .44 * .36, h * .36, 9, 1), new T.MeshStandardMaterial({ color: "#fffdf6", flatShading: true, roughness: .8 })); s.position.y = h * .825; s.scale.setScalar(1.03); G.add(s); } }
    return G;
  }
  // 실제 높이 비율 그대로 그린다. 컵 탑과 비교할 것 하나를 나란히 세운다.
  return async function show(meters, mark) {
    const id = ++run; while (land.children.length) free(land.children[0]);
    const top = Math.max(meters, mark.m), U = 6.6 / top, H = Math.max(.12, meters * U), n = clamp(Math.round(H / .56), 1, 12), s = H / (n * 1.11), big = mark.kind === "hill" || mark.kind === "snow", gx = big ? 2.6 : 2.1, tx = -1.8;
    const mk = build(mark.kind, mark.m * U); mk.position.set(gx - (big ? .3 : 0), 0, big ? -2.4 : 0); land.add(mk);
    const a = label(mark.name, { h: .62 }); a.position.set(mk.position.x, mark.m * U + .55, mk.position.z); land.add(a);
    flush(0); const order = [...Array(n).keys()], gap = Math.min(.16, 1.9 / n), dur = .42, total = gap * n + dur;
    await st.tween(total, (_, k) => { if (id !== run) return; const t = k * total; let c = 0; for (const i of order) { const q = clamp((t - i * gap) / dur, 0, 1); if (q <= 0) break; put(i, tx + Math.sin(i * 2.4) * s * .05, i * s * 1.11 + (1 - ease.in(q)) * 0 + (1 - q) * (1 - q) * 4, 0, s, i * .7); c++; } flush(c); }, ease.line);
    if (id !== run) return; st.shake(.05); const b = label("내 컵 탑", { bg: "#ffb81c", h: .62 }); b.position.set(tx, H + .5, 0); land.add(b);
  };
}`;
const need = createRequire(path.join(ROOT, "scripts/play/build.mjs")), esbuild = need("esbuild");
fs.mkdirSync(path.join(ROOT, "public/tools/cafe"), { recursive: true });
await esbuild.build({ stdin: { contents: scene3d, resolveDir: path.join(ROOT, "scripts/play/src"), loader: "js" }, bundle: true, format: "esm", minify: true, target: "es2022", outfile: path.join(ROOT, "public/tools/cafe/tower.js"), legalComments: "none", banner: { js: "/* three.js r188, MIT License, https://threejs.org/license */" } });
const app = () => {
  const LAND = [["person", "어른 키", 1.7], ["apt", "아파트 15층", 42], ["namsan", "N서울타워", 236.7], ["lotte", "롯데월드타워", 555], ["burj", "부르즈 할리파", 828], ["hill", "한라산", 1947], ["snow", "에베레스트", 8849]].map(([kind, name, m]) => ({ kind, name, m })), CUP = .15;
  const now = $("#now"), start = $("#start"), price = $("#price"), cut = $("#cut"), num = (e) => +e.value.replace(/\D/g, "") || 0; let text = "", show = null, last = "", key = "";
  const cups = () => +$("[name=cups]:checked").value, m = (n) => n >= 1000 ? (n / 1000).toFixed(2) + "km" : n >= 10 ? Math.round(n).toLocaleString("ko-KR") + "m" : n.toFixed(1) + "m";
  function calc() {
    const yrs = Math.min(80, Math.max(0, num(now) - num(start))), n = Math.round(cups() * 365 * yrs), won1 = Math.min(1e5, num(price)), sum = n * won1, h = n * CUP; if (!yrs || !won1) { $("#sum").textContent = "0원"; $("#msg").textContent = !yrs ? "지금 나이를 시작한 나이보다 크게 적어 주세요." : "한 잔 값을 적어 주세요."; return null; }
    const below = LAND.filter((l) => l.m <= h).at(-1), above = LAND.find((l) => l.m > h), r = below ? h / below.m : 0;
    const mark = !below || (above && h / above.m > .6) ? above : below, cmp = mark === below ? (r < 1.15 ? `${below.name}만큼 높아요` : `${below.name}의 ${r.toFixed(1)}배예요`) : `${above.name}까지 ${m(above.m - h)} 남았어요`;
    $("#sum").textContent = korean(sum); $("#msg").textContent = `${yrs}년 동안 ${n.toLocaleString("ko-KR")}잔. 컵을 쌓으면 ${m(h)}, ${cmp}.`;
    const c = +cut.value, per = c * 52 * won1; $("#cutN").textContent = `일주일에 ${c}잔`; $("#cutV").textContent = `1년에 ${korean(per)}`; $("#cutS").textContent = `10년이면 ${korean(per * 10)}. 커피를 끊지 않아도 돼요.`; cut.setAttribute("aria-valuetext", `일주일에 ${c}잔`);
    text = `내가 마신 커피 컵을 쌓으면 ${m(h)}! ${cmp}.\n${yrs}년 동안 ${n.toLocaleString("ko-KR")}잔, ${korean(sum)}. 너는 어디까지 쌓여?`; last = `${m(h)}`; return { h, mark, id: h + mark.name };
  }
  let timer; const again = (force) => { const r = calc(); clearTimeout(timer); if (r && show && (force || r.id !== key)) timer = setTimeout(() => { key = r.id; show(r.h, r.mark); }, force ? 0 : 500); };
  for (const e of [now, start]) e.addEventListener("input", () => { e.value = e.value.replace(/\D/g, "").slice(0, 2); again(); }); price.addEventListener("input", () => { const n = num(price); price.value = n ? n.toLocaleString("ko-KR") : ""; again(); }); cut.addEventListener("input", calc);
  $$("[name=cups]").forEach((r) => r.addEventListener("change", () => again())); $("#stack").addEventListener("click", () => again(true)); $("#send").addEventListener("click", () => share(text)); calc();
  const flat = () => { $("#stage").classList.add("flat"); const r = calc(); $("#stage").textContent = r ? `컵 탑 높이 ${last}` : ""; show = async (h) => { $("#stage").textContent = `컵 탑 높이 ${last}`; }; };
  import(TOWER).then((x) => { try { show = x.tower($("#stage"), LAND); window.__tower = 1; again(true); } catch { flat(); } }).catch(flat);
};
const faq = [["컵 탑 높이는 어떻게 구하나요?", "뚜껑을 덮은 컵 하나를 15cm로 보고 잔 수를 곱합니다. 컵을 포개지 않고 위로 쌓았다고 가정한 재미용 값입니다."], ["화면의 컵 개수가 왜 실제보다 적나요?", "수천 개를 그대로 그리면 점처럼 작아집니다. 그래서 컵은 크게 그리고, 탑과 건물의 전체 높이 비율만 실제와 맞췄습니다."], ["커피값이 오른 것도 계산하나요?", "아니요. 넣은 한 잔 값이 내내 같다고 보고 계산합니다. 예전에 더 싸게 마셨다면 실제 쓴 돈은 이보다 적습니다."]];
write("cafe", page({
  slug: "cafe", image: "/tools/cafe/og.jpg", name: "커피 컵 탑", cat: "LifestyleApplication", faq, title: "커피값 계산기 | 마신 컵을 쌓으면 롯데타워보다 높을까",
  desc: "하루에 마시는 커피와 나이를 넣으면 지금까지 쓴 커피값과 잔 수를 계산하고, 마신 컵을 3D 탑으로 쌓아 N서울타워, 롯데월드타워, 한라산과 높이를 비교해요.",
  head: `<link rel="modulepreload" href="${ver("/tools/cafe/tower.js")}" />
<style>.k .lede{margin-bottom:12px}#stage{position:relative;height:min(46vh,380px);border:2px solid var(--ink);border-radius:14px 14px 0 0;background:#bfe5f5;overflow:hidden}#stage canvas{display:block;width:100%;height:100%}#stage.flat{display:grid;place-items:center;font:400 28px var(--font-display);height:150px}@media(min-width:820px){#stage{height:480px}}
#res{border:2px solid var(--ink);border-top:0;border-radius:0 0 14px 14px;background:var(--ink);color:var(--paper);padding:14px 18px 16px}#res p{margin:0}#res .big{color:var(--sun);margin:0 0 2px}#cutV{font:800 30px/1.2 var(--font-latin);margin:2px 0}.ages{display:grid;grid-template-columns:1fr 1fr;gap:12px}</style>`,
  body: `<h1>커피 컵 탑</h1><p class="lede">지금까지 마신 커피 컵을 쌓으면 어디까지 올라갈까요?</p>
<div class="cols"><div><div id="stage" role="img" aria-label="커피 컵 탑과 건물 높이를 비교하는 3D 그림"></div><div id="res" aria-live="polite"><p>지금까지 쓴 커피값</p><p class="big" id="sum"></p><p id="msg"></p></div></div>
<div class="stack"><fieldset class="f"><legend>하루에 몇 잔</legend><div class="seg">${[[.5, "반 잔"], [1, "1잔"], [2, "2잔"], [3, "3잔"], [4, "4잔"]].map(([v, t]) => `<label><input type="radio" name="cups" value="${v}"${v === 1 ? " checked" : ""}><span>${t}</span></label>`).join("")}</div></fieldset>
<div class="ages"><div class="f"><label for="start">마시기 시작한 나이</label><div class="in"><input id="start" type="text" inputmode="numeric" value="20"><span class="u">살</span></div></div><div class="f"><label for="now">지금 나이</label><div class="in"><input id="now" type="text" inputmode="numeric" value="32"><span class="u">살</span></div></div></div>
<div class="f"><label for="price">한 잔 값</label><div class="in"><input id="price" type="text" inputmode="numeric" value="4,500"><span class="u">원</span></div></div>
<div class="row"><button class="btn main huge" id="send">내 탑 보여 주기</button><button class="btn huge" id="stack">다시 쌓기</button></div><p id="toast" class="toast" role="status"></p>
<div class="panel"><label class="lab" for="cut">덜 마신다면 <b id="cutN"></b></label><input type="range" id="cut" min="1" max="14" value="2"><p id="cutV"></p><p id="cutS" style="margin:0"></p></div></div></div>
${AD}
<section><h2>하루 한 잔이면 몇 년에 어디까지</h2><p>컵 하나를 15cm로 보고 하루 한 잔씩 쌓은 값이에요.</p><div class="scroll"><table><thead><tr><th scope="col">비교할 것</th><th scope="col">높이</th><th scope="col">필요한 컵</th><th scope="col">걸리는 때</th></tr></thead><tbody>${[["아파트 15층(약)", 42], ["N서울타워(탑 높이)", 236.7], ["롯데월드타워", 555], ["부르즈 할리파", 828], ["한라산", 1947], ["에베레스트", 8849]].map(([n, h]) => { const c = Math.ceil(h / .15), y = c / 365; return `<tr><th scope="row">${n}</th><td>${h.toLocaleString("ko-KR")}m</td><td>${c.toLocaleString("ko-KR")}개</td><td>${y < 1 ? Math.round(y * 12) + "개월" : y.toFixed(1) + "년"}</td></tr>`; }).join("")}</tbody></table></div></section>
<section class="prose"><h2>커피값, 어디에서 줄일까</h2><p>매일 마시는 커피를 끊기보다 습관처럼 산 한 잔을 찾는 편이 쉬워요. 점심 뒤에 별생각 없이 사는 커피가 있다면 일주일에 두 번만 집이나 회사 커피로 바꿔 보세요.</p><p>참고로 스타벅스 아메리카노 톨 사이즈는 2014년 7월 4,100원, 2025년 1월 4,700원으로 올랐어요.</p></section>
${nextList([["drink", "술병 벽", "커피 다음은 술값이에요. 병이 벽을 채워요."], ["nospend", "안 산 것 저금통", "오늘 참은 커피를 병에 넣어 두세요."], ["coffee", "커피 중독 테스트", "나는 커피 없이 며칠 버틸 수 있을까요?"]])}
${faqList(faq)}
<section class="src"><p>스타벅스 가격: <a href="https://www.khan.co.kr/article/202501201549001" rel="noopener">경향신문 2025년 1월 20일</a>, <a href="https://news.mtn.co.kr/news-detail/2022010614154376045" rel="noopener">MTN 2022년 1월 6일</a>. 건물과 산 높이는 널리 알려진 공식 높이예요. 입력한 값은 서버로 보내지 않아요.</p></section>`,
  script: `<script type="module">import { $, $$, share, korean } from "${ver("/assets/kit/kit.js")}";\nconst TOWER = "${ver("/tools/cafe/tower.js")}";\n(${app})();</script>`,
}));
