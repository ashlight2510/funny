// 오늘 얼굴 도장: 다섯 군데 상태로 얼굴을 만들고 달력에 찍는다.
import { page, write, ver, AD, nextList, faqList } from "../kit/shell.mjs"; import { redirects, SAVE, HELP, HELPCSS, HOLD } from "./testb-common.mjs";
// [이름, 얼굴 부위, 질문, 0~3 대답(나쁨→좋음), 약한 날 할 일]
export const PARTS = [
  ["잠", "눈", "어젯밤 잠은요?", ["거의 못 잤다", "자다 깨다", "그럭저럭 잤다", "푹 잤다"], "오늘은 30분 먼저 불을 끄기로 지금 정해 두세요."],
  ["집중", "눈썹", "머리는 잘 도나요?", ["글자가 튕긴다", "자꾸 샌다", "시키면 한다", "쌩쌩 돈다"], "긴 일은 반으로 자르고 앞쪽 반만 하세요."],
  ["기분", "입", "기분은 어때요?", ["많이 가라앉았다", "좀 꿀꿀하다", "평평하다", "콧노래 나온다"], "좋아하는 것 하나를 저녁에 미리 예약해 두세요."],
  ["몸", "볼", "몸은 어때요?", ["여기저기 아프다", "무겁다", "괜찮다", "가볍다"], "물 한 컵과 어깨 돌리기부터. 아픈 곳이 계속되면 병원이 먼저예요."],
  ["귀찮음", "머리카락", "얼마나 귀찮아요?", ["숨쉬기도 귀찮다", "씻기 귀찮다", "조금 귀찮다", "뭐든 할 기세"], "딱 하나만 하고 나머지는 내일 칸에 적으세요."],
];
export const SAY = {
  A: ["밀어붙여도 되는 날이에요.", "미뤄 둔 어려운 일 하나를 오늘 꺼내세요. 내일도 이럴 거란 보장은 없어요."],
  B: ["반만 힘주는 날이에요.", "꼭 할 일 두 개만 남기고, 결정이 필요한 건 점심 먹고 하세요."],
  C: ["브레이크 밟는 날이에요.", "오늘의 목표는 무사히 끝내기예요. 큰 결정과 긴 답장은 내일로 넘기세요."],
};
export const typeOf = (f) => { const s = f.reduce((a, b) => a + b, 0); return s >= 11 && Math.min(...f) >= 1 ? "A" : s >= 6 ? "B" : "C"; };
export function faceSvg(f, hue = "#ffd36b") {
  const [e, b, m, c, h] = f, ink = "#0e2230", skin = ["#cfe0b4", "#ffe6a8", hue, "#ffc65c"][c];
  const L = (d, w = 7, x = "") => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  const hair = [`<path d="M38 84L20 50l28 8-8-36 30 22 4-36 26 28 22-30 6 36 30-18-6 34 28-6-20 34C146 58 60 58 38 84z" fill="${ink}"/>`, `<path d="M36 88C32 50 52 26 84 26l-6-18 24 16 18-14-2 18c32 4 50 28 46 60-22-26-104-28-128 0z" fill="${ink}"/>`, `<path d="M36 88C32 48 58 24 100 24s68 24 64 64c-24-24-104-24-128 0z" fill="${ink}"/>`, `<path d="M35 90C28 44 62 20 104 22s66 30 61 68C158 66 132 56 96 60 70 62 44 70 35 90z" fill="${ink}"/><path d="M58 46q22-16 46-12" fill="none" stroke="#2aa9e0" stroke-width="6" stroke-linecap="round"/>`][h];
  const eye = (x) => [L(`M${x - 13} 108q13 8 26 0`) + L(`M${x - 11} 121q11 7 22 0`, 4, 'opacity=".5"'), `<path d="M${x - 13} 106h26a13 13 0 0 1-26 0z" fill="${ink}"/>` + L(`M${x - 15} 105h30`, 5), `<circle cx="${x}" cy="108" r="9" fill="${ink}"/>`, `<circle cx="${x}" cy="107" r="13" fill="${ink}"/><circle cx="${x + 5}" cy="102" r="5" fill="#fff"/><circle cx="${x - 4}" cy="112" r="2.6" fill="#fff"/>`][e];
  const brow = [L("M56 86l8-7 8 7 8-7 6 6", 5) + L("M114 85l6-6 8 7 8-7 8 7", 5), L("M56 89q14-9 28-8", 6) + L("M116 81q14-1 28 8", 6), L("M57 84h26", 6) + L("M117 84h26", 6), L("M56 84q14-13 28-5", 6) + L("M116 79q14-8 28 5", 6)][b];
  const mouth = [L("M76 154q6-12 12-4t12-2 12 2 12 4", 6), L("M80 154q20-14 40 0", 6), L("M82 149h36", 6), `<path d="M72 141h56c0 38-56 38-56 0z" fill="${ink}"/><path d="M84 162q16-11 32 0-16 12-32 0z" fill="#ff4b33"/>`][m];
  const cheek = [`<path d="M160 92c10 13 10 23 0 23s-10-10 0-23z" fill="#2aa9e0"/><path d="M50 128l12 7M50 137l12-7M138 137l12-7M138 130l12 7" stroke="#6d7b46" stroke-width="4" stroke-linecap="round"/>`, `<path d="M50 130h14M136 130h14" stroke="#c08a3a" stroke-width="4" stroke-linecap="round"/>`, "", `<circle cx="56" cy="132" r="11" fill="#ff7a66"/><circle cx="144" cy="132" r="11" fill="#ff7a66"/>`][c];
  return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><circle cx="100" cy="116" r="72" fill="${skin}" stroke="${ink}" stroke-width="7"/>${hair}${cheek}${brow}${eye(72)}${eye(128)}${mouth}</svg>`;
}
const faq = [
  ["얼굴은 어디에 저장되나요?", "지금 쓰는 기기의 브라우저에만 저장돼요. 서버로 보내지 않습니다. 달력 아래에서 하루씩 또는 전부 지울 수 있어요."],
  ["예전에 쓰던 기록이 있어요", "그대로 보여요. 예전 방식으로 남긴 날은 얼굴 대신 색 동그라미로 표시되고, 누르면 그날 받은 문장이 나옵니다."],
  ["건강 상태를 검사하는 건가요?", "아니요. 오늘 내가 고른 대답을 얼굴로 바꿔 보여 주는 기록 도구예요. 몸이나 마음이 계속 좋지 않다면 병원이나 상담 전화에 먼저 물어보세요."],
];
write("dailycheck", page({
  slug: "dailycheck", image: "/tools/dailycheck/og.jpg", name: "오늘 얼굴 도장", title: "오늘 컨디션 체크: 5초 만에 얼굴로 남기는 하루 상태 기록", desc: "잠, 집중, 기분, 몸, 귀찮음 다섯 가지를 고르면 오늘의 내 얼굴이 만들어져요. 밀어붙일 날인지 쉬어 갈 날인지 한 줄로 보고 달력에 도장처럼 찍어 한 달 컨디션을 모아 보세요.", cat: "LifestyleApplication", faq,
  head: `<style>
.dc h1{font-size:clamp(28px,6vw,42px);margin-bottom:2px}.dc .lede{margin-bottom:12px}
.dc .face{width:min(100%,250px);margin:0 auto;position:relative}.dc .face svg{display:block;width:100%}.dc .stage{background:#cfeefb;border-radius:14px;padding:8px 12px 12px}
.dc .face.pop svg{animation:dc-p .32s}@keyframes dc-p{40%{transform:scale(1.06) rotate(-2deg)}}
.dc .tabs{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}.dc .tabs button{min-height:46px;padding:4px 2px;border:1.5px solid var(--ink);border-radius:9px;background:var(--paper-2);font:400 16px/1.2 var(--font-play);color:var(--ink);cursor:pointer}.dc .tabs button[aria-pressed=true]{background:var(--ink);color:var(--paper)}.dc .tabs .ok:not([aria-pressed=true]){background:#c5eede}
.dc .ask h2{margin:14px 0 8px}.dc .opts{display:grid;grid-template-columns:1fr 1fr;gap:8px}.dc .opts .btn{padding:8px 6px;min-height:54px}.dc .opts .on{background:var(--sun)}
.dc .say{border-radius:14px;padding:20px;color:var(--ink)}.dc .say h2{font-size:30px;margin:0 0 6px}.dc .say p{margin:0}.dc .say p+p{margin-top:10px;padding-top:10px;border-top:1.5px solid rgba(14,34,48,.25)}.dc .A{background:#a9e6d2}.dc .B{background:var(--sun)}.dc .C{background:#ffc9bf}
.dc .mon{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}.dc .mon h2{margin:0}.dc .mon .btn{min-width:48px;padding:4px}
.dc .cal{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center}.dc .cal>span{font-size:14px;color:var(--muted-on-paper)}.dc .cal button,.dc .cal i{min-height:44px;width:100%;min-width:0;border:0;border-radius:8px;background:rgba(14,34,48,.06);font:500 14px var(--font-latin);color:var(--muted-on-paper);display:grid;place-items:center;padding:0}.dc .cal button{background:none;cursor:pointer}.dc .cal svg{width:100%;max-width:58px;margin:auto;display:block}@media(max-width:819px){.dc .panel{padding:16px 9px}.dc .mon,.dc #pat,.dc #day{padding:0 6px}}.dc .cal .t{outline:2.5px solid var(--coral)}.dc .cal .old{width:68%;aspect-ratio:1;border-radius:50%;display:grid;place-items:center;color:var(--ink)}
.dc .day{display:grid;grid-template-columns:76px 1fr;gap:12px;align-items:center;margin-top:12px;min-height:76px}
${HELPCSS}
</style>`,
  body: `<div class="dc"><h1>오늘 얼굴 도장</h1><p class="lede">다섯 번만 누르면 오늘의 내 얼굴이 나와요.</p>
<div class="cols"><div class="stack" id="left"><div class="stage"><div class="face" id="face" role="img"></div><div class="tabs" id="tabs"></div></div><div class="ask" id="ask"></div></div>
<div class="panel"><div class="mon"><button type="button" class="btn" id="prev" aria-label="지난달">‹</button><h2 id="mon"></h2><button type="button" class="btn" id="nextm" aria-label="다음 달">›</button></div><div class="cal" id="cal"></div><div id="day" aria-live="polite"></div><p id="pat" class="hint" style="margin-top:12px"></p></div></div><p id="toast" class="toast" role="status"></p></div>
${AD}
${nextList([["need", "🥫 한마디 자판기", "오늘 듣고 싶은 말을 캔으로 뽑아요"], ["product", "🐜 오늘 한 일 개미굴", "아무것도 못 한 것 같은 날 눌러 보세요"], ["lazy", "🛏️ 기운만큼만", "남은 기운에 맞춰 할 일을 줄여 줘요"]])}
<section class="prose"><h2>한 달 찍으면 보이는 것</h2><p>하루치 얼굴은 그냥 재미예요. 그런데 열흘쯤 모이면 눈만 계속 처진 주, 월요일마다 헝클어진 머리가 눈에 들어옵니다. 닷새 이상 찍으면 달력 아래에 가장 자주 지친 부위를 알려 드려요.</p><p>매일 같은 때 찍으면 비교하기 쉬워요. 아침 첫 물을 마실 때나 퇴근길처럼 이미 하는 일에 붙여 보세요. 빠진 날이 있어도 괜찮습니다.</p></section>
${faqList(faq)}`,
  script: `<script type="module">
import { $, el, share, store, today, toast } from "${ver("/assets/kit/kit.js")}";
const P = ${JSON.stringify(PARTS)}, SAY = ${JSON.stringify(SAY)}, KEY = "dailycheck:v1:", COL = { A: "#a9e6d2", B: "#ffb81c", C: "#ffc9bf" };
const typeOf = ${typeOf};
${faceSvg}
${SAVE}
${HOLD}
hold($(".dc"));
const T = today(), okFace = (f) => Array.isArray(f) && f.length === 5 && f.every((n) => Number.isInteger(n) && n >= 0 && n < 4);
const load = (d) => { const o = store.get(KEY + d); return o && o.date === d && o.main ? o : null; };
let f = [2, 2, 2, 2, 2], seen = new Set(), cur = 0, ym = T.slice(0, 7), pick = null;
const saved = load(T); if (saved && okFace(saved.face)) { f = [...saved.face]; seen = new Set([0, 1, 2, 3, 4]); }
const say = (f) => { const t = typeOf(f), low = f.indexOf(Math.min(...f)); return [t, SAY[t][0], SAY[t][1], Math.min(...f) < 2 ? P[low][4] : ""]; };
function face(pop) { const b = $("#face"); b.innerHTML = faceSvg(f); b.setAttribute("aria-label", "오늘 얼굴: " + P.map((p, i) => seen.has(i) ? p[0] + " " + p[3][f[i]] : p[0] + " 아직").join(", ")); if (pop) { b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); } }
function tabs(on) { fill($("#tabs"), ...P.map((p, i) => el("button", { type: "button", "aria-pressed": String(on === i), class: seen.has(i) ? "ok" : "", onclick: () => ask(i) }, p[0]))); }
function ask(i, focus) { cur = i; tabs(i); face(); const h = el("h2", { tabindex: -1 }, P[i][2]); fill($("#ask"), h, el("div", { class: "opts" }, P[i][3].map((o, k) => el("button", { type: "button", class: "btn" + (seen.has(i) && f[i] === k ? " on" : ""), onclick: () => { f[i] = k; seen.add(i); face(true); const n = [0, 1, 2, 3, 4].find((x) => !seen.has(x)); n == null ? done(true) : ask(n, true); } }, o)))); if (focus) h.focus({ preventScroll: true }); }
function done(fresh) {
  const [t, main, sub, tip] = say(f); tabs(-1); face(fresh);
  if (fresh) { const ok = store.set(KEY + T, { date: T, type: t, main, sub, safe: tip, face: f, meta: { version: 2 } }); if (!ok) toast("이 브라우저에는 저장할 수 없어요. 결과는 볼 수 있어요."); ym = T.slice(0, 7); pick = null; cal(); }
  let bad = 0; for (let i = 0; i < 4; i++) { const d = new Date(); d.setDate(d.getDate() - i); if (load(today(d))?.type === "C") bad++; }
  const heavy = f[2] === 0 || bad >= 3, h = el("h2", { tabindex: -1 }, main);
  fill($("#ask"), el("div", { class: "stack" }, el("div", { class: "say " + t }, h, el("p", {}, sub), tip ? el("p", {}, tip) : null), heavy ? ${HELP} : null,
    el("button", { type: "button", class: "btn main wide", onclick: pic }, "오늘 얼굴 보내기"), el("button", { type: "button", class: "btn wide", onclick: () => ask(0, true) }, "얼굴 고치기"))); if (fresh) h.focus({ preventScroll: true });
}
async function pic() {
  const [t, main] = say(f), c = document.createElement("canvas"), g = c.getContext("2d"); c.width = c.height = 1000; await fontsReady(main + "오늘 내 얼굴" + T); g.fillStyle = COL[t]; g.fillRect(0, 0, 1000, 1000);
  const im = new Image(); im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(faceSvg(f).replace("<svg ", '<svg width="640" height="640" ')); try { await im.decode(); } catch { return share("오늘 내 얼굴: " + main); } g.drawImage(im, 180, 110, 640, 640);
  g.fillStyle = "#0e2230"; g.textAlign = "center"; g.font = '44px "Jua",sans-serif'; g.fillText(T.slice(5).replace("-", "월 ").replace(/^0/, "").replace(/ 0/, " ") + "일의 내 얼굴", 500, 90); g.font = '66px "Black Han Sans","Jua",sans-serif'; g.fillText(main, 500, 850); g.font = '36px "Jua",sans-serif'; g.fillText("funnyfunny.cloud/tools/dailycheck", 500, 930);
  savePic(c, "오늘얼굴-" + T, "오늘 내 얼굴: " + main);
}
function cal() {
  const [y, m] = ym.split("-").map(Number), first = new Date(y, m - 1, 1).getDay(), n = new Date(y, m, 0).getDate(), cells = [], fs = []; $("#mon").textContent = y + "년 " + m + "월"; $("#nextm").disabled = ym >= T.slice(0, 7);
  for (const d of "일월화수목금토") cells.push(el("span", {}, d)); for (let i = 0; i < first; i++) cells.push(el("i", { style: "visibility:hidden" }));
  for (let d = 1; d <= n; d++) { const k = ym + "-" + String(d).padStart(2, "0"), o = load(k); if (!o) { cells.push(el("i", { class: k === T ? "t" : "" }, String(d))); continue; }
    const b = el("button", { type: "button", class: k === T ? "t" : "", "aria-label": d + "일, " + o.main, onclick: () => { pick = k; day(); } }); if (okFace(o.face)) { b.innerHTML = faceSvg(o.face); fs.push(o.face); } else b.append(el("span", { class: "old", style: { background: COL[o.type] || COL.B } }, String(d))); cells.push(b); }
  fill($("#cal"), ...cells); const pat = $("#pat");
  if (fs.length >= 5) { const s = P.map((_, i) => fs.reduce((a, x) => a + x[i], 0) / fs.length), i = s.indexOf(Math.min(...s)); pat.textContent = s[i] >= 2 ? "이번 달 " + fs.length + "일, 다섯 군데 다 무난해요." : "이번 달 " + fs.length + "일 중 가장 자주 지친 곳은 ‘" + P[i][0] + "’(" + P[i][1] + ")이에요."; } else pat.textContent = fs.length ? "이번 달 " + fs.length + "일 찍었어요. 5일부터 자주 지치는 곳을 알려 드려요." : "아직 이번 달 도장이 없어요."; day();
}
function day() { const o = pick && load(pick); if (!o) return fill($("#day")); const pre = el("div"); if (okFace(o.face)) pre.innerHTML = faceSvg(o.face); else pre.append(el("span", { style: { display: "block", height: "60px", width: "60px", borderRadius: "50%", background: COL[o.type] || COL.B } }));
  fill($("#day"), el("div", { class: "day" }, pre, el("div", {}, el("strong", {}, Number(pick.slice(5, 7)) + "월 " + Number(pick.slice(8)) + "일"), el("br"), String(o.main))), el("button", { type: "button", class: "btn", onclick: () => { if (!confirm("이날 도장을 지울까요?")) return; const was = pick; store.del(KEY + was); pick = null; cal(); if (was === T) { seen.clear(); f = [2, 2, 2, 2, 2]; ask(0); } } }, "이날 지우기")); }
const move = (n) => { const [y, m] = ym.split("-").map(Number); ym = today(new Date(y, m - 1 + n, 1)).slice(0, 7); pick = null; cal(); };
$("#prev").onclick = () => move(-1); $("#nextm").onclick = () => move(1);
cal(); if (seen.size) done(); else { if (saved) { pick = T; day(); } ask(0); }
</script>` }));
redirects("dailycheck", ["result.html", "result/why.html", "result/impact.html", ...["sleep-importance", "relationship-tips", "track-pattern", "when-to-care", "what-affects", "can-change", "is-normal", "improve-tomorrow", "productivity-tips", "improve-now"].map((x) => `faq/${x}.html`)]);
