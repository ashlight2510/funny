import { createStage, FONT, fitText, free } from "../../play/src/stage.js";
import { ease, shuffle, josa } from "../../play/src/util.js";
import { sound } from "../../play/src/sound.js";
import { creature, egg } from "./creature.js";
import { $, el, share, toast, store, calm } from "../../../public/assets/kit/kit.js";

const D = JSON.parse($("#data").textContent), N = D.q.length, host = $("#stage"), box = $("#ask"), res = $("#res"), URL0 = location.origin + location.pathname;
const track = (n, p = {}) => window.amplitude?.track?.(n, { tool: D.slug, ...p });
const S = D.scene, BEST = "ff-quiz-best:" + D.slug;
let timed = store.get("ff-quiz-timed", true), clock = 0, left = 0, combo = 0, top = 0, pts = 0, since = 0, took = [];
let friend = +(location.hash.match(/f=([1-4])/)?.[1] || 0), fa = (location.hash.match(/a=([0-3]{8}|s\d{1,2})(?!\d)/)?.[1] || ""), st = null, shell = null, pet = null, busy = false, at = 0, ans = [], orders = [];
try { st = createStage(host, { bg: D.bg, cam: [0, 2.7, 8.4], look: [0, 1.62, 0], fov: 30, wide: 3.7 }); } catch { host.hidden = true; }
if (st) st.onTick((dt, t) => { if (pet) pet.userData.tick(dt, t, calm); });
function lay() { if (!st) return; if (pet) { free(pet); pet = null; } if (shell) free(shell.g); shell = egg(D.spot, N); st.scene.add(shell.g); shell.show(0); if (!calm) st.tween(.7, (k) => shell.g.scale.setScalar(k), ease.back); st.view([0, 2.7, 8.4], [0, 1.62, 0], .4); }
async function wobble(n) { if (!st || !shell) return; const s = shell; s.show(n); sound.crack(); st.shake(.04 + n * .008); await st.tween(.5, (_, k) => { s.g.rotation.z = Math.sin(k * 22) * .09 * (1 - k) * (1 + n / N); s.g.rotation.x = Math.cos(k * 17) * .04 * (1 - k); }, ease.line); s.g.rotation.set(0, 0, 0); }

function start() { at = 0; ans = []; took = []; combo = top = pts = 0; sky(D.bg); orders = D.q.map((q) => D.type === "level" ? [0, 1, 2, 3] : shuffle([...q.o.keys()])); res.hidden = true; box.hidden = false; $("#intro").hidden = false; lay(); ask(false); }
// 질문 상자는 한번 커지면 줄이지 않는다. 아래 광고가 누르던 자리로 올라오지 않게.
const hold = () => { box.style.minHeight = Math.max(parseFloat(box.style.minHeight) || 0, box.offsetHeight) + "px"; };
/** 하늘색: 시계와 온도계 테스트에서 답할 때마다 무대 색이 바뀐다 */
function sky(c, d = .8) { if (!st) return; const a = st.scene.background.clone(), b = new st.T.Color(c); st.tween(d, (k) => { st.scene.background.lerpColors(a, b, k); st.scene.fog.color.copy(st.scene.background); }); }
const optText = (i, q = at) => D.type === "level" ? ["전혀 아니에요", "가끔 그래요", "자주 그래요", "늘 그래요"][i] : D.q[q].o[i];
const opt = (i, cls, ...kids) => el("button", { type: "button", class: "opt " + (cls || ""), onclick: (e) => choose(i, e.currentTarget) }, kids.length ? kids : optText(i));
const heat = () => ans.slice(0, at).reduce((a, b) => a + b, 0) / (N * 3);
const SCENE = {
  chat(h) {
    const p = at - 1, log = [];
    if (p >= 0) log.push(el("p", { class: "bub me old" }, optText(ans[p], p)));
    h.className = "bub you"; return [el("div", { class: "chat" }, el("p", { class: "who" }, el("span", { "aria-hidden": "true" }, "🥚"), "알 속의 누군가"), log, h), el("div", { class: "opts replies" }, orders[at].map((i) => opt(i)))];
  },
  day(h) { sky(S.sky[at]); return [el("div", { class: "clock" }, el("b", {}, S.at[at]), el("span", { class: "sun", "aria-hidden": "true", style: { left: `${at / (N - 1) * 100}%` } })), h, el("div", { class: "opts" }, orders[at].map((i) => opt(i)))]; },
  cards(h) { return [h, el("div", { class: "opts deck" }, orders[at].map((i, k) => { const b = opt(i, "", el("span", { class: "em", "aria-hidden": "true" }, S.e[at][i]), el("span", {}, optText(i))); b.style.setProperty("--n", k); return b; })), at ? el("p", { class: "tray", "aria-label": `${S.pick} ${at}장` }, `${S.pick} `, el("span", { "aria-hidden": "true" }, ans.slice(0, at).map((a, i) => S.e[i][a]).join(" "))) : null]; },
  gauge(h) {
    const k = heat(); if (st) sky("#" + new st.T.Color(D.bg).lerp(new st.T.Color(S.hot), k * .8).getHexString());
    return [el("div", { class: "tube" }, el("span", {}, `${S.icon} ${S.name}`), el("i", {}, el("b", { style: { width: `${Math.max(3, k * 100)}%` } }))), h, el("div", { class: "opts bars" }, orders[at].map((i) => { const b = opt(i, "lv" + i, el("i", { "aria-hidden": "true" }), el("span", {}, optText(i))); return b; }))];
  },
  race(h) {
    return [el("div", { class: "race" }, el("span", { class: "pts" }, `${pts.toLocaleString("ko-KR")}점`), combo > 1 ? el("span", { class: "combo" }, `${combo}연속!`) : null, el("label", {}, el("input", { type: "checkbox", id: "timed", ...(timed ? { checked: true } : {}), onchange: (e) => { timed = e.target.checked; store.set("ff-quiz-timed", timed); timed ? run() : halt(); } }), "시간 재기")), el("div", { class: "fuse", hidden: !timed }, el("i")), h, el("div", { class: "opts" }, orders[at].map((i) => opt(i)))];
  },
};
const halt = () => { clearInterval(clock); clock = 0; const f = box.querySelector(".fuse"); if (f) f.hidden = !timed; };
/** 첫 문제는 답할 때까지 시계를 멈춰 둔다. 들어오자마자 틀리지 않게 */
function run() {
  halt(); left = S.sec; const i = box.querySelector(".fuse i"); if (!timed || !i) return; i.style.width = "100%"; if (!at && !ans.length) return; let t = performance.now();
  clock = setInterval(() => { const n = performance.now(); if (!document.hidden) left -= Math.min(.5, (n - t) / 1000); t = n; i.style.width = `${Math.max(0, left / S.sec * 100)}%`; i.classList.toggle("hurry", left < 4); if (left <= 0) { halt(); choose(-1, null); } }, 100);
}
function ask(focus = true) {
  const q = D.q[at], h = el("h2", { id: "q", tabindex: "-1" }, q.t);
  const bar = el("div", { class: "prog", role: "img", "aria-label": `${N}개 중 ${at + 1}번째 질문` }); for (let i = 0; i < N; i++) bar.append(el("i", { class: i < at ? "on" : i === at ? "now" : "" }));
  box.className = "s-" + S.k;
  box.replaceChildren(...[bar, ...SCENE[S.k](h), el("div", { class: "under" }, el("span", {}, `${at + 1} / ${N}`), at && D.type !== "quiz" ? el("button", { type: "button", class: "txtbtn", onclick: () => { if (busy) return; at--; ans.pop(); shell?.show(at); ask(); } }, "이전 질문") : null)].filter(Boolean));
  hold(); if (focus) h.focus({ preventScroll: true }); since = performance.now(); if (S.k === "race") run();
}
async function choose(i, btn) {
  if (busy) return; busy = true; sound.unlock(); if (!at) { track("test_start"); $("#intro").hidden = true; } ans[at] = i; took[at] = performance.now() - since; if (S.k === "race") halt();
  btn?.classList.add("picked"); wobble(at + 1);
  if (D.type === "quiz") { // 0번 보기가 항상 정답
    const bs = [...box.querySelectorAll(".opt")]; if (i === 0) { combo++; top = Math.max(top, combo); pts += 100 + (timed && at ? Math.round(left / S.sec * 50) : 0) + (combo - 1) * 20; } else combo = 0;
    const pt = box.querySelector(".pts"); if (pt) pt.textContent = `${pts.toLocaleString("ko-KR")}점`; bs.forEach((b, k) => { b.disabled = true; const o = orders[at][k]; if (o === 0) b.classList.add("ok"); else if (o === i) b.classList.add("no"); });
    i === 0 ? sound.ding() : sound.knock(.3); const next = el("button", { type: "button", class: "btn main wide", onclick: () => { at++; at < N ? ask() : finish(); } }, at + 1 < N ? "다음 문제" : "알 깨기");
    box.append(el("div", { class: "why", role: "status" }, el("p", {}, el("strong", {}, i === 0 ? (combo > 1 ? `맞았어요, ${combo}연속! ` : "맞았어요. ") : i < 0 ? "시간이 다 됐어요. " : "아쉬워요. "), D.q[at].why), next)); hold(); next.focus({ preventScroll: true }); next.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" }); busy = false; return;
  }
  await new Promise((r) => setTimeout(r, calm ? 60 : 330)); at++; busy = false; at < N ? ask() : finish();
}
function score() {
  if (D.type === "type") { const c = [0, 0, 0, 0], last = [0, 0, 0, 0]; ans.forEach((a, i) => { c[a]++; last[a] = i; }); const idx = [0, 1, 2, 3].sort((a, b) => c[b] - c[a] || last[b] - last[a])[0]; return { idx, c }; }
  if (D.type === "level") { const s = ans.reduce((a, b) => a + b, 0); return { idx: s <= 6 ? 0 : s <= 13 ? 1 : s <= 20 ? 2 : 3, s, max: N * 3 }; }
  const s = ans.filter((a) => a === 0).length; return { idx: s <= 3 ? 0 : s <= 6 ? 1 : s <= 8 ? 2 : 3, s, max: N };
}
async function finish() {
  busy = true; sky(D.bg); const r = score(), R = D.r[r.idx]; box.replaceChildren(el("p", { class: "wait", role: "status" }, "알이 움직여요!")); window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
  const dex = store.get("ff-dogam", {}), key = `${D.slug}-${r.idx + 1}`, fresh = !dex[key]; dex[key] = Date.now(); store.set("ff-dogam", dex);
  if (st) { await hatch(R); }
  busy = false; box.hidden = true; $("#fr").hidden = true; show(r, R, fresh, Object.keys(dex).length); track("test_complete", { result: r.idx + 1 });
}
async function hatch(R) {
  const s = shell; for (let i = 0; i < (calm ? 1 : 3); i++) { await wobble(N); }
  pet = creature(...R.look); const nest = new st.T.Group(); nest.add(pet); nest.scale.setScalar(.68); nest.position.y = .25; st.scene.add(nest); s.cracks.forEach((c) => { c.visible = false; }); sound.crack(); sound.pop(); st.shake(.16); st.burst([0, 2.2, 0], 110);
  st.tween(1, (_, k) => { s.top.position.set(-2.6 * k, 5 * k - 5.6 * k * k + .1, -1.6 * k); s.top.rotation.set(-1.4 * k, 0, 2.1 * k); s.top.scale.setScalar(1 - Math.max(0, k - .7) / .3); }, ease.line).then(() => { s.top.visible = false; });
  st.view([0, 2.2, 8], [0, 1.5, 0], .9);
  await st.tween(.5, (k) => { nest.position.y = .25 + .85 * k; }, ease.back); await st.wait(.35); sound.whoosh(); st.tween(.45, (k) => { s.bottom.scale.setScalar(Math.max(.001, 1 - k)); }, ease.in);
  await st.tween(.75, (_, k) => { nest.scale.setScalar(.68 + .32 * Math.min(1, k * 1.6)); nest.position.y = 1.1 * (1 - k); pet.position.y = Math.sin(k * Math.PI) * 1.1; pet.rotation.y = k * Math.PI * 2; }, ease.line); pet.position.y = 0; pet.rotation.y = 0; st.scene.add(pet); nest.removeFromParent(); s.g.visible = false; sound.knock(.35); sound.win();
}
if (st) host.addEventListener("click", async () => { if (busy) return; if (pet) { busy = true; sound.unlock(); sound.pop(); const p = pet; await st.tween(.55, (_, k) => { p.position.y = Math.sin(k * Math.PI) * .8; p.rotation.y = k * Math.PI * 2; }, ease.line); p.position.y = 0; p.rotation.y = 0; busy = false; } else { sound.unlock(); sound.knock(); const s = shell; st.tween(.4, (_, k) => { s.g.rotation.z = Math.sin(k * 18) * .07 * (1 - k); }, ease.line); } });

/** 친구 링크에 담긴 답과 내 답을 견준다. 유형 테스트는 답 8개, 퀴즈는 맞힌 개수 */
function chem(r) {
  if (!friend || !fa) return null;
  if (D.type === "quiz" && fa[0] === "s") { const f = Math.min(N, +fa.slice(1)), d = r.s - f; return { big: `나 ${r.s} : ${f} 친구`, line: d > 0 ? "내가 이겼어요!" : d < 0 ? `친구가 ${-d}문제 앞섰어요. 다시 도전해 볼까요?` : "똑같이 맞혔어요. 비겼네요.", say: `${D.name} 대결, 나 ${r.s} : ${f} 친구` }; }
  if (D.type !== "type" || fa.length !== N) return null;
  const same = ans.filter((a, i) => a === +fa[i]).length, pair = friend - 1 === r.idx || D.r[r.idx].match === friend - 1 || D.r[friend - 1].match === r.idx, p = 40 + same * 6 + (pair ? 12 : 0), diff = D.q.map((q, i) => i).filter((i) => ans[i] !== +fa[i]);
  return { big: `우리 케미 ${p}%`, line: `${N}개 중 ${same}개를 똑같이 골랐어요. ${same >= 6 ? "말 안 해도 통하는 사이예요." : same >= 3 ? "통할 때는 확실히 통하는 사이예요." : "달라서 심심할 틈이 없는 사이예요."}`, diff: diff.slice(0, 3), say: `${D.name}에서 우리 케미 ${p}%, ${N}개 중 ${same}개를 똑같이 골랐어요` };
}
const eggs = () => { const d = store.get("ff-dogam", {}), i = D.all.findIndex((x) => x[0] === D.slug); return [...D.all.slice(i + 1), ...D.all.slice(0, i)].find(([s]) => !Object.keys(d).some((k) => k.replace(/-\d$/, "") === s)); };
function compare(mine) {
  const F = D.r[friend - 1], M = D.r[mine], a = josa(F.name, "이", "가");
  if (D.type === "type") return friend - 1 === mine ? `친구도 ${F.name}예요. 말하지 않아도 통하는 사이네요.`.replace(/([가-힣])예요/, (m, c) => (c.charCodeAt(0) - 0xac00) % 28 ? c + "이에요" : m) : M.match === friend - 1 || F.match === mine ? `친구는 ${a} 나왔어요. 서로 모자란 곳을 채워 주는 짝이에요.` : `친구는 ${a} 나왔어요. 달라서 할 얘기가 많겠어요. 어느 질문에서 갈렸는지 맞혀 보세요.`;
  const d = mine - (friend - 1); return d === 0 ? `친구도 똑같이 ${a} 나왔어요.` : D.type === "quiz" ? (d > 0 ? `친구는 ${a} 나왔어요. 이번엔 내가 이겼네요.` : `친구는 ${a} 나왔어요. 한 번 더 도전해 볼까요?`) : `친구는 ${a} 나왔어요. ${d > 0 ? "내가" : "친구가"} 조금 더 높은 단계예요.`;
}
function show(r, R, fresh, count) {
  const mineKey = D.type === "type" ? ans.join("") : D.type === "quiz" ? "s" + r.s : "", link = `${URL0}${r.idx + 1}/${mineKey ? "#a=" + mineKey : ""}`, C = chem(r), nx = eggs(), text = `${D.name}에서 ${josa(R.name, "이", "가")} 태어났어요. "${R.say}" 너는 어떤 알이야?`, kids = [];
  if (r.max) kids.push(el("p", { class: "score" }, D.type === "quiz" ? `${N}문제 중 ${r.s}개 정답` : `${r.max}점 중 ${r.s}점`));
  if (S.k === "race") { const old = store.get(BEST, 0), nb = pts > old; if (nb) store.set(BEST, pts); kids.push(el("p", { class: "score" }, `${pts.toLocaleString("ko-KR")}점, 최고 ${top}연속. ${nb && old ? "내 최고 기록이에요!" : `내 최고 기록은 ${Math.max(old, pts).toLocaleString("ko-KR")}점`}`)); }
  if (S.k === "cards") kids.push(el("p", { class: "tray" }, `${S.pick} `, el("span", { "aria-hidden": "true" }, ans.map((a, i) => S.e[i][a]).join(" "))));
  kids.push(el("h2", { id: "rname", tabindex: "-1" }, R.name), el("p", { class: "say" }, `"${R.say}"`), el("p", {}, R.text));
  if (friend) kids.push(el("div", { class: "friend" }, C && el("strong", { class: "chem" }, C.big), C && el("p", {}, C.line), el("p", {}, C ? compare(r.idx).replace(" 달라서 할 얘기가 많겠어요. 어느 질문에서 갈렸는지 맞혀 보세요.", "").replace(/ (한 번 더 도전해 볼까요\?|이번엔 내가 이겼네요\.)$/, "") : compare(r.idx)), C?.diff?.length ? el("details", {}, el("summary", {}, "어디서 갈렸는지 보기"), C.diff.map((i) => el("p", { class: "df" }, el("b", {}, D.q[i].t), el("span", {}, "나: " + D.q[i].o[ans[i]]), el("span", {}, "친구: " + D.q[i].o[+fa[i]])))) : null, C && el("button", { type: "button", class: "btn wide", onclick: () => share(C.say, link) }, "이 결과 친구에게 알려 주기")));
  kids.push(el("div", { class: "row" }, el("button", { type: "button", class: "btn main", onclick: () => share(text, link) }, "친구에게 보내기"), st ? el("button", { type: "button", class: "btn", onclick: () => card(R) }, "그림으로 저장") : null));
  if (mineKey) kids.push(el("p", { class: "hint" }, D.type === "quiz" ? "보낸 링크로 친구가 풀면 점수를 바로 견줄 수 있어요." : "링크에 내 답이 담겨요. 친구가 끝까지 하면 둘의 케미가 나와요."));
  kids.push(el("p", { class: "dex" }, el("a", { href: "/tools/dogam/" }, `도감 보기 (${count} / ${D.total})`), fresh ? " 새 친구가 도감에 들어갔어요." : " 이미 만난 친구예요."));
  const more = el("div", { class: "more" });
  if (r.c) { more.append(el("h3", {}, "내 안의 네 친구")); [0, 1, 2, 3].sort((a, b) => r.c[b] - r.c[a]).forEach((i) => more.append(row(D.r[i].name, r.c[i] / N, `${r.c[i]}번`))); const m = D.r[R.match]; more.append(el("h3", {}, "잘 맞는 친구"), el("a", { class: "mate", href: `#rs` }, el("img", { src: `/assets/quiz/pets/${D.slug}-${R.match + 1}.jpg`, alt: "", width: 84, height: 84 }), el("span", {}, el("strong", {}, m.name), m.say))); }
  if (D.type === "level") { const areas = D.area.map((a, k) => ({ ...a, s: ans.slice(k * 3, k * 3 + 3).reduce((x, y) => x + y, 0) })); more.append(el("h3", {}, "어디가 높았나요")); areas.forEach((a) => more.append(row(a.name, a.s / 9, `9점 중 ${a.s}점`))); const hi = [...areas].sort((a, b) => b.s - a.s)[0]; more.append(el("p", { class: "tip" }, el("strong", {}, hi.s ? "오늘 해 볼 일 " : "이대로 좋아요 "), hi.s ? hi.tip : "지금의 습관을 이어 가세요.")); }
  if (D.type !== "quiz") { const k = took.map((t, i) => [t, i]).filter(([t]) => t > 2500 && t < 6e4).sort((a, b) => b[0] - a[0])[0]; if (k) more.append(el("h3", {}, "가장 오래 망설인 질문"), el("p", { class: "slow" }, el("strong", {}, D.q[k[1]].t), ` ${(k[0] / 1000).toFixed(1)}초 동안 고민하고 “${optText(ans[k[1]], k[1])}”를 골랐어요.`)); }
  if (D.care && r.idx >= 2) more.append(el("p", { class: "care" }, "마음이 많이 힘들다면 혼자 견디지 마세요. 정신건강 상담전화 1577-0199, 자살예방 상담전화 109에서 하루 종일 이야기를 들어 드립니다."));
  if (D.type === "quiz") { const bad = D.q.filter((_, i) => ans[i] !== 0); more.append(el("h3", {}, bad.length ? "다시 볼 문제" : "모두 맞혔어요!")); if (bad.length) more.append(el("ul", { class: "bad" }, bad.map((q) => el("li", {}, el("span", {}, q.t.replace("___", "◯◯")), el("strong", {}, q.o[0]))))); }
  if (nx) more.append(el("a", { class: "btn main wide", href: `/tools/${nx[0]}/` }, `다음 알: ${nx[2]} ${nx[1]}`));
  more.append(el("button", { type: "button", class: "btn wide", onclick: () => { friend = 0; fa = ""; $("#fr").hidden = true; start(); window.scrollTo({ top: 0 }); } }, "처음부터 다시 하기"));
  res.replaceChildren(el("div", { class: "main-res" }, kids), more, el("p", { id: "toast", class: "toast", role: "status" })); res.hidden = false; $("#rname").focus({ preventScroll: true });
}
const row = (n, k, v) => el("div", { class: "axis" }, el("span", {}, n), el("span", {}, v), el("div", { class: "bar" }, el("i", { style: { width: `${Math.round(k * 100)}%` } })));
async function card(R) {
  await document.fonts.load(`80px "Jua"`, R.name + R.say + D.name).catch(() => {});
  const W = 1080, H = 1350, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d"); g.fillStyle = D.bg; g.fillRect(0, 0, W, H);
  st.renderer.render(st.scene, st.camera); const v = st.renderer.domElement, s = Math.min(v.width, v.height), k = 900; g.drawImage(v, (v.width - s) / 2, (v.height - s) / 2, s, s, (W - k) / 2, 40, k, k);
  g.fillStyle = "#fff6de"; g.beginPath(); g.roundRect(60, 930, W - 120, 350, 36); g.fill(); g.fillStyle = "#0e2230"; g.textAlign = "center"; g.textBaseline = "middle";
  const line = (t, px, y) => { const z = fitText(g, t, W - 200, px); g.fillText(z, W / 2, y); }; line(R.name, 84, 1030); line(R.say, 46, 1120); line(`${D.name}  funnyfunny.cloud`, 36, 1215);
  c.toBlob(async (b) => { const f = new File([b], `${D.slug}.png`, { type: "image/png" }); if (matchMedia("(pointer:coarse)").matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === "AbortError") return; } } const a = el("a", { href: URL.createObjectURL(b), download: f.name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast("그림을 저장했어요."); }, "image/png");
}
const mute = $("#mute"), paint = () => { mute.textContent = sound.on ? "소리 켜짐" : "소리 꺼짐"; mute.setAttribute("aria-pressed", String(sound.on)); }; mute.addEventListener("click", () => { sound.toggle(); paint(); }); paint();
if (friend) { const f = $("#fr"); f.hidden = false; f.textContent = `친구의 알에서는 ${josa(D.r[friend - 1].name, "이", "가")} 태어났어요. ${fa ? (D.type === "quiz" ? `친구는 ${N}문제 중 ${Math.min(N, +fa.slice(1))}개를 맞혔어요. 이겨 볼까요?` : "끝까지 하면 둘의 케미가 나와요.") : "내 알에는 누가 있을까요?"}`; }
start();
if (new URLSearchParams(location.search).has("shot")) window.__shot = (i) => { box.hidden = true; if (pet) free(pet); shell.g.visible = false; pet = creature(...D.r[i].look); st.scene.add(pet); pet.rotation.y = -.22; st.eye.set(0, 2.05, 7); st.at.set(0, 1.5, 0); st.setWide(3.6); };
