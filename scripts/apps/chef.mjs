// 버너 네 개 (3D 요리 게임). node scripts/apps/chef.mjs  (scripts/play/node_modules 의 three, esbuild 사용)
import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module";
import { page, write, ver, ROOT, AD, nextList, faqList } from "../kit/shell.mjs";
const scene3d = `
import { createStage, roundBox, free } from "./stage.js";
import { ease, clamp, rnd } from "./util.js";
export { sound } from "./sound.js";
const RAW = { egg: "#fffdf2", jeon: "#f7e6b0", steak: "#e0737c", sausage: "#f0a08c" }, GOLD = { egg: "#f6dfa0", jeon: "#dd9a35", steak: "#8d4c2c", sausage: "#b84a2c" }, CHAR = "#1d1512";
export function kitchen(host) {
  const st = createStage(host, { bg: "#ffcf5c", cam: [0, 11, 6.2], look: [0, 0, .15], fov: 36, wide: 7.3 }), { T } = st;
  st.mesh(roundBox(7, .6, 7.3, .25), "#fff6de", [0, -.55, 0]);
  const P = [[-1.7, -1.85], [1.7, -1.85], [-1.7, 1.8], [1.7, 1.8]], c0 = new T.Color(), c1 = new T.Color();
  const pans = P.map(([x, z], i) => {
    const g = new T.Group(); g.position.set(x, 0, z); st.scene.add(g); st.mesh(new T.CylinderGeometry(1.3, 1.3, .08, 40), "#0e2230", [0, -.22, 0], g);
    const pan = new T.Group(); g.add(pan); st.mesh(new T.CylinderGeometry(1.32, 1.14, .3, 48, 1, true), st.mat("#2f4452", { side: T.DoubleSide, metalness: .4 }), [0, .14, 0], pan); st.mesh(new T.CylinderGeometry(1.16, 1.16, .06, 48), st.mat("#1b2c37", { metalness: .3 }), [0, .02, 0], pan);
    st.mesh(new T.TorusGeometry(1.32, .05, 10, 48).rotateX(Math.PI / 2), st.mat("#4d6675", { metalness: .4 }), [0, .29, 0], pan); const h = st.mesh(roundBox(1.1, .16, .3, .07), "#ff4b33", [x < 0 ? -1.75 : 1.75, .24, 0], pan); h.castShadow = false;
    const fl = []; for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2, m = new T.Mesh(new T.ConeGeometry(.12, .34, 8), new T.MeshBasicMaterial({ color: k % 2 ? "#2aa9e0" : "#ff7a1c" })); m.position.set(Math.cos(a) * 1.24, -.1, Math.sin(a) * 1.24); g.add(m); fl.push(m); }
    const smoke = [...Array(5)].map(() => { const m = new T.Mesh(new T.SphereGeometry(.22, 12, 10), new T.MeshBasicMaterial({ color: "#6b625c", transparent: true, opacity: 0, depthWrite: false })); m.userData.t = Math.random(); g.add(m); return m; });
    return { g, pan, fl, smoke, food: null, mats: [], heat: 0, kind: "" };
  });
  function make(kind) {
    const g = new T.Group(), mats = [], add = (geo, c, p, tint) => { const o = st.mesh(geo, c, p, g); if (tint) mats.push(o.material); return o; };
    if (kind === "egg") { const w = add(new T.CylinderGeometry(.86, .9, .1, 40), RAW.egg, [0, 0, 0], 1); w.scale.z = .84; const y = add(new T.SphereGeometry(.32, 24, 16), "#ffb01c", [.08, .06, 0]); y.scale.y = .6; }
    else if (kind === "jeon") { add(new T.CylinderGeometry(.95, .95, .14, 44), RAW.jeon, [0, 0, 0], 1); for (const s of [1, -1]) for (let k = 0; k < 8; k++) { const a = k * 2.4, r = .2 + k * .075, b = add(roundBox(.34, .04, .1, .015, 2), k % 3 ? "#3f9b57" : "#ff4b33", [Math.cos(a) * r, .07 * s, Math.sin(a) * r]); b.rotation.y = k * 1.3; } }
    else if (kind === "steak") { const o = add(roundBox(1.5, .36, 1.05, .17, 6), RAW.steak, [0, .04, 0], 1); o.rotation.y = .4; for (const s of [1, -1]) for (const k of [-.3, 0, .3]) { const b = add(roundBox(.06, .03, .8, .012, 2), "#5a2a1b", [k, .04 + .185 * s, 0]); b.rotation.y = .7; } }
    else for (const z of [-.45, 0, .45]) { const o = add(new T.CapsuleGeometry(.17, 1, 8, 16).rotateZ(Math.PI / 2), RAW.sausage, [0, .05, z], 1); for (const s of [1, -1]) for (const x of [-.3, 0, .3]) { const b = add(roundBox(.05, .03, .24, .012, 2), "#7a2a18", [x, .05 + .165 * s, z]); b.rotation.y = .5; } }
    return [g, mats];
  }
  st.onTick((dt, t) => pans.forEach((q, i) => {
    q.fl.forEach((m, k) => { m.scale.y = .8 + Math.sin(t * 13 + k * 2.1 + i) * .3; }); const a = clamp((q.heat - 1.15) / .4, 0, 1);
    q.smoke.forEach((m, k) => { m.userData.t = (m.userData.t + dt * .8) % 1; const u = m.userData.t; m.position.set(Math.sin(k * 2 + t) * .35, .4 + u * 1.7, Math.cos(k * 3) * .3 - u * .4); m.scale.setScalar(.6 + u * 1.6); m.material.opacity = a * .7 * (1 - u); });
    if (q.food && q.heat > .15 && !q.busy) q.food.position.y = .16 + Math.abs(Math.sin(t * 26 + i)) * .012;
  }));
  const v = {
    pos: () => P.map(([x, z]) => { const a = new T.Vector3(x, .1, z).project(st.camera); return [(a.x + 1) / 2, (1 - a.y) / 2]; }),
    land(i, kind) { const q = pans[i]; v.clear(i); const [g, m] = make(kind); q.food = g; q.mats = m; q.kind = kind; q.heat = 0; q.busy = 1; q.pan.add(g); st.tween(.32, (k) => { g.position.y = 3 - (3 - .16) * k; }, ease.in).then(() => { q.busy = 0; }); },
    tint(i, side, p) { const q = pans[i]; if (!q.food) return; q.heat = p; const r = side ? .45 + .55 * Math.min(1, p) : Math.min(1, p), b = clamp((p - 1.3) / .35, 0, 1); c0.set(RAW[q.kind]).lerp(c1.set(GOLD[q.kind]), r).lerp(c1.set(CHAR), b); q.mats.forEach((m) => m.color.copy(c0)); },
    flip(i) { const q = pans[i], g = q.food; q.heat = 0; q.busy = 1; const f = g.rotation.x; return st.tween(.36, (k, t) => { g.position.y = .16 + Math.sin(Math.PI * t) * 1.9; g.rotation.x = f + Math.PI * k; q.pan.rotation.x = -Math.sin(Math.PI * Math.min(1, t * 2)) * .18; }).then(() => { q.busy = 0; }); },
    serve(i) { const q = pans[i], g = q.food; q.food = null; q.heat = 0; if (!g) return; const x = P[i][0]; st.tween(.5, (k, t) => { g.position.set((x < 0 ? -1 : 1) * k * 4.5, .16 + Math.sin(Math.PI * t) * 2.4, k * 1.5); g.rotation.y = k * 4; }, ease.line).then(() => free(g)); },
    burn(i) { const q = pans[i], g = q.food; q.food = null; if (!g) return; st.shake(.12); q.mats.forEach((m) => m.color.set(CHAR)); st.tween(.6, (k) => { g.scale.setScalar(1 - k * .9); }, ease.in).then(() => { free(g); q.heat = 0; }); },
    nope(i) { const q = pans[i]; st.tween(.22, (k, t) => { q.pan.position.x = Math.sin(t * Math.PI * 4) * .08; }).then(() => { q.pan.position.x = 0; }); },
    clear(i) { const q = pans[i]; if (q.food) free(q.food); q.food = null; q.heat = 0; }, party: () => st.burst([0, 1, 0], 90),
  };
  return v;
}`;
const need = createRequire(path.join(ROOT, "scripts/play/build.mjs")), esbuild = need("esbuild");
fs.mkdirSync(path.join(ROOT, "public/tools/chef"), { recursive: true });
await esbuild.build({ stdin: { contents: scene3d, resolveDir: path.join(ROOT, "scripts/play/src"), loader: "js" }, bundle: true, format: "esm", minify: true, target: "es2022", outfile: path.join(ROOT, "public/tools/chef/kitchen.js"), legalComments: "none", banner: { js: "/* three.js r188, MIT License, https://threejs.org/license */" } });
const app = () => {
  const F = { egg: ["달걀", 2.3, "🍳"], sausage: ["소시지", 2.8, "🌭"], jeon: ["부침개", 3.3, "🥞"], steak: ["스테이크", 4.1, "🥩"] }, KS = Object.keys(F), OK = 1, END = 1.6, BEST = "chef_best", LEN = 60;
  const box = $("#game"), btn = $$("#pans button"), rival = Math.min(9999, Math.max(0, parseInt(new URLSearchParams(location.search).get("s"), 10) || 0));
  let view = null, snd = null, on = false, left = LEN, last = 0, S, raf = 0, best = +store.get(BEST, 0) || 0;
  const flat = { pos: () => [[.27, .27], [.73, .27], [.27, .75], [.73, .75]], land: (i, k) => { btn[i].querySelector("em").textContent = F[k][2]; }, tint() {}, flip() {}, nope() {}, party() {}, serve: (i) => flat.clear(i), burn: (i) => flat.clear(i), clear: (i) => { btn[i].querySelector("em").textContent = ""; } };
  const pop = (i, t, c) => { const e = btn[i].querySelector("b"); e.textContent = t; e.className = c || ""; void e.offsetWidth; e.classList.add("go"); };
  const kinds = () => { const t = LEN - left; return t < 6 ? ["egg", "sausage"] : t < 16 ? KS.slice(0, 3) : KS; };
  function reset() { S = { score: 0, served: 0, burnt: 0, perfect: 0, combo: 0, top: 0, early: 0, by: {}, p: btn.map((_, i) => ({ wait: .2 + i * .9, k: null, side: 0, h: 0 })) }; left = LEN; }
  function start() {
    reset(); btn.forEach((b, i) => { view.clear(i); b.querySelector("b").textContent = ""; }); $("#cover").hidden = true; snd?.sound.unlock(); on = true; last = performance.now(); place(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); hud(); btn[0].focus({ preventScroll: true }); box.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
  }
  const speed = () => 1 + (LEN - left) / LEN * .75;
  function loop(now) {
    if (!on) return; const dt = Math.min(.1, (now - last) / 1000); last = now; left -= dt; if (left <= 0) return end();
    S.p.forEach((q, i) => {
      const g = btn[i].querySelector("i"); if (!q.k) { q.wait -= dt; g.parentElement.hidden = true; if (q.wait <= 0 && left > 3) { const l = kinds(); q.k = l[Math.floor(Math.random() * l.length)]; q.side = 0; q.h = -.12; view.land(i, q.k); btn[i].setAttribute("aria-label", `${i + 1}번 팬 ${F[q.k][0]}`); } return; }
      q.h += dt / F[q.k][1] * speed(); const h = Math.max(0, q.h); g.parentElement.hidden = false; g.style.left = Math.min(100, h / END * 100) + "%"; const z = h >= OK && h < END; if (z !== q.z) { q.z = z; btn[i].classList.toggle("ready", z); if (z) snd?.sound.tick(q.side ? 1.5 : 1.2); } view.tint(i, q.side, h);
      if (h >= END) { S.burnt++; S.combo = 0; q.k = null; q.z = false; q.wait = 1; btn[i].classList.remove("ready"); view.burn(i); pop(i, "탔어요", "bad"); snd?.sound.crack(); if (S.burnt >= 5) return end(true); hud(); }
    }); if (on) { hudT(); raf = requestAnimationFrame(loop); }
  }
  function tap(i) {
    if (!on) return; const q = S.p[i]; if (!q.k) return; if (q.h < OK) { if (q.h > .05) { S.combo = 0; S.early++; pop(i, "아직이요", "bad"); view.nope(i); snd?.sound.knock(.12); hud(); } return; }
    const top = q.h < 1.3; if (top) { S.perfect++; S.combo++; S.top = Math.max(S.top, S.combo); } else S.combo = 0; const add = (top ? 10 : 5) + Math.min(10, Math.floor(S.combo / 3) * 2); S.score += add; q.z = false; btn[i].classList.remove("ready"); navigator.vibrate?.(12);
    if (!q.side) { q.side = 1; q.h = -.1; view.flip(i); snd?.sound.whoosh(); pop(i, top ? `딱 좋아 +${add}` : `늦었어 +${add}`, top ? "good" : ""); }
    else { S.served++; S.by[q.k] = (S.by[q.k] || 0) + 1; S.score += 10; view.serve(i); q.k = null; q.wait = Math.max(.35, .9 - (LEN - left) / LEN * .5); snd?.sound.ding(); pop(i, `완성 +${add + 10}`, "good"); } hud();
  }
  const hudT = () => { $("#time").textContent = Math.ceil(left); }, hud = () => { hudT(); $("#score").textContent = S.score; $("#fire").textContent = `탄 접시 ${S.burnt}/5`; $("#combo").textContent = S.combo > 2 ? `${S.combo}번 연속` : ""; };
  const RANK = [[0, "설거지 담당"], [150, "양파 까는 막내"], [350, "불판 앞 견습"], [600, "믿고 맡기는 요리사"], [900, "주방장"], [1250, "불의 신"]];
  function judge() {
    const s = S; if (s.served < 2) return "손님이 물만 마시고 가셨어요. 색이 초록 칸에 들어오면 바로 뒤집어 보세요."; if (s.burnt >= 5) return "소방서에서 메뉴를 물어보네요. 팬 네 개를 한 번에 보지 말고 시계 방향으로 돌려 보세요."; if (s.early > s.served) return "성격이 급하시네요. 음식은 재촉한다고 익지 않아요."; if (!s.burnt && s.served > 6) return "한 접시도 안 태웠네요. 이 정도면 집들이에 불러도 되겠어요."; if (s.perfect > s.served * 1.7) return "뒤집는 손이 정확해요. 말이 필요 없는 접시예요."; if ((s.by.steak || 0) > 3) return "스테이크를 이렇게 잘 굽는데 왜 여태 시켜 먹었어요?"; return "맛은 있는데 접시마다 표정이 달라요. 한 박자만 빨리 뒤집어 보세요.";
  }
  function end(smoke) {
    on = false; cancelAnimationFrame(raf); btn.forEach((b, i) => { b.classList.remove("ready"); b.querySelector(".g").hidden = true; view.clear(i); }); left = Math.max(0, left); hud(); const r = [...RANK].reverse().find((x) => S.score >= x[0])[1], rec = S.score > best; if (rec) { best = S.score; store.set(BEST, best); }
    $("#rank").textContent = r; $("#pts").textContent = `${S.score}점`; $("#line").textContent = `“${judge()}”`; $("#sum").textContent = `낸 접시 ${S.served}개, 딱 맞게 익힌 면 ${S.perfect}번, 최고 ${S.top}번 연속, 태운 접시 ${S.burnt}개`; $("#vs").textContent = rival ? S.score > rival ? `친구의 ${rival}점을 넘었어요!` : `친구 기록까지 ${rival - S.score + 1}점 더!` : rec ? "새 최고 기록이에요." : `내 최고 기록은 ${best}점이에요.`;
    $("#send").disabled = false; $("#coverT").textContent = smoke ? "주방에 연기가 가득해요" : "영업 끝!"; $("#coverS").textContent = `${S.score}점, ${r}`; $("#go").textContent = "한 판 더"; setTimeout(() => { $("#cover").hidden = false; }, 700); if (rec || (rival && S.score > rival)) { view.party(); snd?.sound.win(); } else snd?.sound.lose();
    $("#send").onclick = () => share(`버너 네 개로 60초 영업했어. ${S.score}점, ${r}!\n접시 ${S.served}개 냈고 ${S.burnt}개 태웠어. 넘을 수 있어?`, `${location.origin}${location.pathname}?s=${S.score}`);
  }
  function place() { view.pos().forEach(([x, y], i) => { const g = btn[i].querySelector(".g"), r = btn[i].getBoundingClientRect(), h = box.getBoundingClientRect(); g.style.left = x * h.width - (r.left - h.left) + "px"; g.style.top = y * h.height - (r.top - h.top) + h.height * .125 + "px"; const b = btn[i].querySelector("b"); b.style.left = g.style.left; b.style.top = y * h.height - (r.top - h.top) - 24 + "px"; }); }
  btn.forEach((b, i) => { b.addEventListener("pointerdown", (e) => { e.preventDefault(); tap(i); }); b.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && !e.repeat) { e.preventDefault(); tap(i); } }); });
  addEventListener("keydown", (e) => { if (on && !e.repeat && "1234".includes(e.key)) tap(+e.key - 1); }); new ResizeObserver(() => view && setTimeout(place, 60)).observe(box);
  $("#go").onclick = start; $("#mute").onclick = () => { if (!snd) return; $("#mute").textContent = snd.sound.toggle() ? "소리 끄기" : "소리 켜기"; };
  if (rival) $("#coverS").textContent = `친구가 ${rival}점을 받았어요. 넘어 보세요.`; else if (best) $("#coverS").textContent = `내 최고 기록 ${best}점`;
  const ready = () => { $("#go").disabled = false; $("#go").textContent = "영업 시작"; place(); }; const no3d = () => { view = flat; box.classList.add("flat"); ready(); };
  import(SCENE).then((m) => { snd = m; $("#mute").textContent = m.sound.on ? "소리 끄기" : "소리 켜기"; try { view = m.kitchen($("#stage")); setTimeout(ready, 80); } catch { no3d(); } }).catch(no3d); window.__chef = () => on ? S.p.map((q) => q.k ? q.h : -1) : null;
};
const faq = [["언제 눌러야 점수가 높나요?", "막대가 초록 칸에 막 들어왔을 때예요. 앞쪽 초록은 10점, 뒤쪽 노란 칸은 5점이고, 딱 맞게 이어 갈수록 점수가 더 붙어요."], ["너무 빨리 누르면 어떻게 되나요?", "뒤집히지 않고 연속 기록만 끊겨요. 덜 익은 음식은 손님에게 못 나가요."], ["키보드로도 할 수 있나요?", "숫자 1, 2, 3, 4가 왼쪽 위부터 차례로 네 팬이에요."], ["예전 셰프 심사위원 테스트는 없어졌나요?", "심사평은 남았어요. 이제 고른 답이 아니라 실제로 구운 접시를 보고 한마디 해 드려요."]];
write("chef", page({
  slug: "chef", name: "버너 네 개", cat: "GameApplication", faq, title: "요리 게임 버너 네 개: 60초 동안 팬을 지켜라",
  desc: "팬 네 개에 달걀, 소시지, 부침개, 스테이크가 쏟아져요. 타기 전에 뒤집고 접시에 담으세요. 60초 영업이 끝나면 심사평과 주방 직급이 나오고, 링크로 친구에게 도전장을 보낼 수 있어요.",
  head: `<link rel="modulepreload" href="${ver("/tools/chef/kitchen.js")}" />
<style>.k .lede{margin-bottom:12px}#game{position:relative;height:min(54vh,470px);min-height:350px;border:2px solid var(--ink);border-radius:0 0 14px 14px;overflow:hidden;background:#ffcf5c;user-select:none;-webkit-user-select:none}#stage,#stage canvas{position:absolute;inset:0;width:100%;height:100%;display:block}#hud{display:flex;align-items:center;gap:14px;background:var(--ink);color:var(--paper);border-radius:14px 14px 0 0;padding:8px 16px;min-height:58px}#hud b{font:800 28px/1 var(--font-latin);color:var(--sun);font-variant-numeric:tabular-nums}#hud span{white-space:nowrap}#hud #combo{margin-left:auto;font:400 17px var(--font-play);color:#8ff0d6}
#pans{position:absolute;inset:0;display:grid;grid-template:1fr 1fr/1fr 1fr}#pans button{position:relative;border:0;background:none;cursor:pointer;touch-action:manipulation;padding:0;-webkit-tap-highlight-color:transparent}#pans button:focus-visible{outline:4px solid var(--ink);outline-offset:-6px;border-radius:12px}#pans button>u{position:absolute;top:8px;left:12px;text-decoration:none;font:800 18px var(--font-latin);color:var(--ink)}#pans button:nth-child(2n)>u{left:auto;right:12px}
.g{position:absolute;width:112px;height:17px;transform:translateX(-50%);border:2px solid var(--ink);border-radius:6px;background:linear-gradient(90deg,#fffdf6 0 62.5%,var(--mint) 62.5% 81.25%,var(--sun) 81.25% 92%,var(--coral) 92%)}.g i{position:absolute;top:-6px;width:7px;height:25px;margin-left:-3px;background:var(--ink);border:1.5px solid #fff;border-radius:3px}.ready .g{outline:4px solid #fff}#pans b{position:absolute;transform:translate(-50%,-50%);font:400 18px/1.2 var(--font-play);background:var(--ink);color:var(--paper);padding:5px 10px;border-radius:8px;opacity:0;white-space:nowrap;pointer-events:none}#pans b.good{background:#075c48}#pans b.bad{background:#a82513}#pans b.go{animation:up .8s}@keyframes up{0%{opacity:1;margin-top:10px}70%{opacity:1}100%{opacity:0;margin-top:-26px}}#pans em{font-size:64px;font-style:normal}
#cover{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:10px;padding:20px;text-align:center;background:rgba(255,246,222,.9)}#cover p{margin:0}#coverT{font:400 30px/1.25 var(--font-display)}#cover .btn{min-width:210px}
#rank{font:400 clamp(30px,7vw,40px)/1.2 var(--font-display);color:var(--sun);margin:0}#pts{font:800 26px var(--font-latin),var(--font-play);margin:0 0 8px}#line{font:400 20px/1.5 var(--font-play)}@media(max-width:480px){.k{padding-top:16px}}</style>`,
  body: `<h1>버너 네 개</h1><p class="lede">막대가 초록 칸에 들어오면 팬을 누르세요. 한 번은 뒤집기, 두 번은 완성.</p>
<div class="cols"><div><div id="hud"><span><b id="time">60</b> 초</span><span><b id="score">0</b> 점</span><span id="fire">탄 접시 0/5</span><span id="combo"></span></div><div id="game"><div id="stage"></div><div id="pans">${[1, 2, 3, 4].map((n) => `<button type="button" aria-label="${n}번 팬"><u>${n}</u><em></em><span class="g" hidden><i></i></span><b></b></button>`).join("")}</div><div id="cover"><p id="coverT">오늘 영업은 60초</p><p id="coverS">다섯 접시를 태우면 문을 닫아요.</p><button class="btn main huge" id="go" disabled>불 켜는 중</button></div></div></div>
<div class="stack"><div id="res" class="dark" aria-live="polite"><p>주방 직급</p><p id="rank">첫 출근</p><p id="pts">0점</p><p id="line">“앞치마부터 매세요. 손님이 문 앞에 와 있어요.”</p><p id="sum">초록 칸에서 누르면 10점, 노란 칸은 5점, 접시에 담으면 10점이 더 붙어요.</p><p id="vs" style="margin:0;color:#8ff0d6">설거지 담당부터 불의 신까지 직급이 여섯 개예요.</p></div><div class="row"><button class="btn main" id="send" disabled>친구에게 도전장 보내기</button><button class="btn" id="mute">소리 끄기</button></div><p id="toast" class="toast" role="status"></p></div></div>
${AD}
<section class="prose"><h2>점수 올리는 요령</h2><p>달걀은 빨리, 스테이크는 천천히 익어요. 팬 네 개를 한꺼번에 보려고 하면 오히려 늦어요. 눈을 왼쪽 위, 오른쪽 위, 오른쪽 아래, 왼쪽 아래 순서로 계속 돌리면 놓치는 팬이 줄어요.</p><p>연기가 나기 시작하면 이미 늦은 쪽이에요. 태우는 것보다 5점이라도 받고 넘기는 편이 나아요.</p><p>게임 시간은 실제 요리 시간과 달라요. 진짜 고기는 속까지 익었는지 꼭 갈라 보세요.</p></section>
${nextList([["cook", "옆에서 봐 주는 요리 타이머", "진짜 요리는 여기서 시간을 재세요."], ["fridge", "냉장고 구조대", "집에 있는 재료로 되는 요리를 찾아요."], ["anju", "포장마차 주문서", "오늘 밤 안주 하나를 골라 드려요."]])}
${faqList(faq)}
<section class="src"><p>최고 기록은 이 기기에만 저장해요. 실제 인물이나 방송과 관계없는 게임이에요.</p></section>`,
  script: `<script type="module">import { $, $$, share, store, calm } from "${ver("/assets/kit/kit.js")}";\nconst SCENE = "${ver("/tools/chef/kitchen.js")}";\n(${app})();</script>`,
}));
