// 오늘 한 일 개미굴: 한 일을 누를 때마다 개미가 방을 하나 판다. 날이 바뀌면 지층처럼 아래로 쌓인다.
import { page, write, ver, AD, nextList, faqList } from "../kit/shell.mjs"; import { redirects, SAVE, HOLD } from "./testb-common.mjs";
// [이름, 방 이름, 아이콘, 색, 목록에 적히는 일인가, 예시]
export const JOBS = {
  make: ["만들었다", "버섯 농장", "🍄", "#ff7a66", 1, ["한 장이라도 썼다", "조금 진도 나감", "끝낸 것 하나", "연습했다"]],
  reply: ["답했다", "소식방", "✉️", "#2aa9e0", 0, ["메일 답장", "톡 답장", "전화 받음", "질문에 답함"]],
  tidy: ["치웠다", "창고", "📦", "#c98a4b", 0, ["설거지", "빨래", "책상 정리", "파일 정리"]],
  care: ["챙겼다", "아기방", "🥚", "#ffb81c", 0, ["밥 챙겨 먹음", "가족 챙김", "친구 얘기 들어줌", "병원 다녀옴"]],
  find: ["알아봤다", "지도방", "🗺️", "#16b892", 0, ["검색하고 비교함", "고민 끝에 정함", "예약함", "배웠다"]],
  hold: ["버텼다", "기둥방", "🪨", "#8fa0a8", 0, ["회의에 앉아 있음", "줄 서서 기다림", "화를 참음", "출퇴근함"]],
};
export const ANT = { make: ["농부 개미", "눈에 보이는 걸 키워 낸 날이에요. 버섯은 하루 만에 크지 않으니 오늘 물 준 것으로 충분해요."], reply: ["우체부 개미", "남의 일이 굴러가게 답을 날랐어요. 내 일 칸이 비어 있던 이유가 여기 있었네요."], tidy: ["창고지기 개미", "티 안 나는데 안 하면 바로 티 나는 일을 했어요. 내일의 내가 덜 걸려 넘어집니다."], care: ["보모 개미", "누군가를, 혹은 나를 돌봤어요. 할 일 목록에는 없지만 하루에서 제일 무거운 일이에요."], find: ["정찰 개미", "길을 찾아다녔어요. 정하기까지가 일의 절반입니다."], hold: ["기둥 개미", "무너지지 않게 버티고 있었어요. 가만히 있던 게 아니라 받치고 있던 거예요."], mix: ["만능 개미", "이 방 저 방 다 팠어요. 집중을 못 한 게 아니라 부르는 데가 많았던 날이에요."] };
export function sum(list, J) { const c = {}; for (const [t] of list) c[t] = (c[t] || 0) + 1; const s = Object.entries(c).sort((a, b) => b[1] - a[1]); return { top: !s.length ? null : s[1] && s[1][1] === s[0][1] ? "mix" : s[0][0], hidden: list.filter(([t]) => !J[t][4]).length }; }
const faq = [
  ["이게 왜 생산성 체크예요?", "점수를 매기는 대신 오늘 실제로 한 일을 꺼내 보는 방식이에요. 답장, 정리, 기다림처럼 할 일 목록에 안 적히는 일까지 세면 하루가 어디로 갔는지 보입니다."],
  ["기록은 어디에 남나요?", "이 기기 브라우저에만 60일치를 저장해요. 서버로 보내지 않습니다. 브라우저 기록을 지우면 개미굴도 사라져요."],
  ["잘못 눌렀어요", "그림 아래 목록에서 그 일을 누르면 방이 다시 메워져요."],
];
write("product", page({
  slug: "product", image: "/tools/product/og.jpg", name: "오늘 한 일 개미굴", title: "하루 생산성 체크: 아무것도 못 한 것 같은 날, 한 일 세어 보기", desc: "오늘 뭐 했지 싶은 날, 한 일을 누를 때마다 개미가 방을 하나씩 파요. 답장, 정리, 버티기처럼 목록에 안 적히는 일까지 세어 하루 생산성을 눈으로 보고 매일 더 깊은 개미굴로 쌓아 보세요.", cat: "ProductivityApplication", faq,
  head: `<style>
.an h1{font-size:clamp(28px,6vw,42px);margin-bottom:2px}.an .lede{margin-bottom:12px}
.an .jobs{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.an .jobs button{min-height:64px;border:2px solid var(--ink);border-radius:12px;background:var(--paper);font:400 17px/1.25 var(--font-play);color:var(--ink);cursor:pointer;touch-action:manipulation;padding:6px 4px}.an .jobs span{display:block;font-size:22px;line-height:1.2}.an .jobs button[aria-pressed=true]{background:var(--sun)}
.an .sub{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}.an .sub .btn{padding:6px 8px;font-size:16px}.an .own{display:flex;gap:8px;grid-column:1/-1}.an .own input{flex:1;min-width:0;min-height:48px;border:1.5px solid var(--ink);border-radius:9px;padding:8px 12px;font:500 16px var(--font-latin)}
.an .nest{border:2px solid var(--ink);border-radius:14px;overflow:hidden;background:#d9a566}.an .nest svg{display:block;width:100%}.an .nest text{font-family:var(--font-play)}
.an .room{animation:an-in .45s cubic-bezier(.3,1.6,.5,1) both;transform-box:fill-box;transform-origin:center}@keyframes an-in{from{transform:scale(.1)}}
.an .sumry{background:var(--ink);color:var(--paper);border-radius:14px;padding:20px}.an .sumry h2{font-size:29px;color:var(--sun);margin:0 0 4px}.an .sumry p{margin:0}.an .sumry p+p{margin-top:10px;font:400 18px/1.45 var(--font-play)}
.an .done{list-style:none;display:flex;flex-wrap:wrap;gap:6px;padding:0;margin:0}.an .done button{min-height:44px;padding:4px 12px;border:1.5px solid var(--ink);border-radius:9px;background:var(--paper-2);font:400 16px var(--font-play);color:var(--ink);cursor:pointer}
@media(max-width:819px){.an .cols{gap:14px}}
</style>`,
  body: `<div class="an"><h1>오늘 한 일 개미굴</h1><p class="lede">오늘 한 일을 누르세요. 아주 작은 것도 방 하나예요.</p>
<div class="cols"><div class="stack"><div><div class="jobs" id="jobs"></div><div class="sub" id="sub"></div></div><div id="res" class="stack" aria-live="polite"></div></div>
<div class="stack"><div class="nest" id="nest" role="img"></div><p id="deep" class="hint" style="margin:0"></p></div></div><p id="toast" class="toast" role="status"></p></div>
${AD}
${nextList([["dailycheck", "🙂 오늘 얼굴 도장", "컨디션을 얼굴로 만들어 달력에 찍어요"], ["drain", "🔋 내 배터리 사용량", "하루 기운이 어디서 새는지 봐요"], ["todo", "✅ 오늘의 할 일", "내일 할 일은 여기에 짧게 적어 두세요"]])}
<section class="prose"><h2>목록에 안 적히는 일</h2><p>하루가 끝나고 “오늘 뭐 했지?” 싶을 때는 대개 일을 안 한 게 아니라 적히지 않는 일을 한 날이에요. 답장 여덟 통, 회의 두 번, 빨래 한 번은 할 일 목록에 체크 표시를 남기지 않습니다. 개미굴에는 그런 일도 방으로 남아요.</p><p>며칠 쌓아 보고 한 색깔만 가득하다면 내일은 다른 방을 하나 먼저 파 보세요. 아침 첫 방이 하루 색을 정하는 날이 많아요.</p></section>
<section><h2>여섯 가지 방</h2><ul class="next">${Object.values(JOBS).map((j) => `<li class="panel" style="padding:14px 16px"><h3>${j[2]} ${j[1]}</h3>${j[0]}: ${j[5].slice(0, 3).join(", ")}</li>`).join("")}</ul></section>
${faqList(faq)}`,
  script: `<script type="module">
import { $, el, share, store, today, toast, calm } from "${ver("/assets/kit/kit.js")}";
const J = ${JSON.stringify(JOBS)}, ANT = ${JSON.stringify(ANT)}, KEY = "product-ants-v1", MAX = 24;
${sum}
${SAVE}
${HOLD}
hold($(".an"));
const raw = store.get(KEY, {}), db = {}, T = today(); if (raw && typeof raw === "object") for (const [d, l] of Object.entries(raw)) if (/^\\d{4}-\\d\\d-\\d\\d$/.test(d) && Array.isArray(l)) { const ok = l.filter((x) => Array.isArray(x) && Object.hasOwn(J, x[0])).map((x) => [x[0], String(x[1] ?? "").slice(0, 20)]); if (ok.length) db[d] = ok; }
let open = "make", fresh = -1; const list = () => db[T] || []; const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
function save() { const keep = Object.keys(db).sort().slice(-60); for (const k of Object.keys(db)) if (!keep.includes(k)) delete db[k]; if (!store.set(KEY, db)) toast("이 브라우저에는 저장할 수 없어요."); }
function add(t, label) { if (list().length >= MAX) return toast("오늘은 방 " + MAX + "개까지예요. 정말 많이 했네요."); (db[T] ||= []).push([t, label]); fresh = db[T].length - 1; save(); draw(); }
function jobs() {
  fill($("#jobs"), ...Object.entries(J).map(([k, j]) => el("button", { type: "button", "aria-pressed": String(k === open), onclick: () => { open = k; jobs(); $("#jobs").querySelector('[aria-pressed="true"]').focus(); } }, el("span", { "aria-hidden": "true" }, j[2]), j[0])));
  const inp = el("input", { maxlength: 20, placeholder: "직접 적기", "aria-label": J[open][0] + ", 직접 적기", autocomplete: "off" }), go = () => { const v = inp.value.trim(); if (v) { add(open, v); inp.value = ""; } else inp.focus(); }; inp.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.isComposing) go(); });
  fill($("#sub"), ...J[open][5].map((x) => el("button", { type: "button", class: "btn", onclick: () => add(open, x) }, x)), el("div", { class: "own" }, inp, el("button", { type: "button", class: "btn main", onclick: go }, "파기")));
}
// 방은 왼쪽, 오른쪽으로 번갈아 내려간다
function layer(l, y0, small, anim) {
  const s = small ? .56 : 1, per = small ? 5 : 3, gapY = small ? 46 : 78, rows = Math.max(1, Math.ceil(l.length / per)), W = 360, h = rows * gapY + (small ? 34 : 26); let o = "", tun = "";
  l.forEach(([t, n], i) => { const r = Math.floor(i / per), c = i % per, x = (W / per) * (c + .5) + ((r % 2) ? 6 : -6), y = y0 + (small ? 44 : 44) + r * gapY, mid = y0 + (small ? 44 : 44) + r * gapY; tun += "M180 " + (mid - gapY / 2) + "Q" + (x + 180) / 2 + " " + (mid - gapY / 2 + 6) + " " + x + " " + y;
    o += '<g transform="translate(' + x + " " + y + ") scale(" + s + ')"><g' + (anim && i === fresh ? ' class="room"' : "") + '><ellipse rx="46" ry="29" fill="#6b3f1d"/><ellipse rx="41" ry="24" fill="' + J[t][3] + '"/><text y="' + (small ? 10 : -1) + '" text-anchor="middle" font-size="' + (small ? 28 : 20) + '">' + J[t][2] + "</text>" + (small ? "" : '<text y="16" text-anchor="middle" font-size="14" fill="#0e2230">' + esc(n.length > 6 ? n.slice(0, 5) + "…" : n) + "</text>") + "</g></g>"; });
  return { h, svg: '<path d="M180 ' + (y0 - 4) + "V" + (y0 + (small ? 20 : 6) + (rows - 1) * gapY) + tun + '" fill="none" stroke="#6b3f1d" stroke-width="' + (small ? 10 : 15) + '" stroke-linecap="round"/>' + o };
}
const antSvg = (id, dur, d, path) => '<g>' + (calm ? "" : '<animateMotion dur="' + dur + 's" begin="' + d + 's" repeatCount="indefinite" rotate="auto" keyPoints="0;1;0" keyTimes="0;.5;1" calcMode="linear" path="' + path + '"/>') + '<g fill="#0e2230"><circle r="4.5"/><circle cx="8" r="3.5"/><circle cx="-8" r="5.5"/><path d="M-3 0l-4 8M1 0l1 8M4 0l5 7M-3 0l-4-8M1 0l1-8M4 0l5-7" stroke="#0e2230" stroke-width="1.6"/></g></g>';
function nest(days) {
  const bands = ["#d9a566", "#cc9455", "#bd8447", "#ae763c", "#9f6932"]; let y = 78, o = '<rect width="360" height="78" fill="#cfeefb"/><circle cx="312" cy="30" r="17" fill="#ffb81c"/><path d="M0 78V62q40-9 90-2t100-3 90 4 80-5v22z" fill="#16b892"/><path d="M150 66q30-34 60 0z" fill="#8a5a34"/><ellipse cx="180" cy="62" rx="12" ry="6" fill="#0e2230"/>', deep = "";
  const now = list(), a = layer(now, y, false, true), h0 = Math.max(a.h, 150); o += '<rect y="78" width="360" height="' + h0 + '" fill="' + bands[0] + '"/><path d="M180 62V80" stroke="#6b3f1d" stroke-width="15"/>' + (now.length ? a.svg : '<path d="M180 70V120" stroke="#6b3f1d" stroke-width="15" stroke-linecap="round"/><text x="180" y="160" text-anchor="middle" font-size="17" fill="#0e2230">첫 방을 파 주세요</text>'); y += h0;
  days.forEach((d, i) => { const b = layer(db[d], y, true); o += '<rect y="' + y + '" width="360" height="' + b.h + '" fill="' + bands[Math.min(i + 1, 4)] + '"/>' + b.svg + '<text x="10" y="' + (y + 17) + '" font-size="14" fill="#0e2230">' + Number(d.slice(5, 7)) + "/" + Number(d.slice(8)) + "</text>"; y += b.h; });
  const p = "M20 60Q90 52 165 62L180 66V" + (78 + Math.min(h0 - 24, 130)); o += antSvg(0, 13, 0, p) + antSvg(1, 17, -6, "M345 58Q260 56 195 62L180 66V" + (78 + Math.min(h0 - 30, 110)));
  return '<svg viewBox="0 0 360 ' + (y + 12) + '" xmlns="http://www.w3.org/2000/svg" font-family="Jua, sans-serif">' + '<rect width="360" height="' + (y + 12) + '" fill="#8c5a28"/>' + o + "</svg>";
}
const past = () => Object.keys(db).filter((d) => d !== T).sort().reverse();
function draw() {
  const l = list(), s = sum(l, J), ps = past(), all = Object.values(db).reduce((a, x) => a + x.length, 0); $("#nest").innerHTML = nest(ps.slice(0, 14)); $("#nest").setAttribute("aria-label", "오늘 판 방 " + l.length + "개, 지난 " + ps.length + "일의 굴"); fresh = -1;
  const old = parseInt(store.get("prod_score"), 10); $("#deep").textContent = (all ? "지금까지 " + Object.keys(db).length + "일 동안 방 " + all + "개를 팠어요. 내일 오면 오늘 굴이 아래층으로 내려가요." : "내일 오면 오늘 굴이 아래층으로 내려가고 새 층이 생겨요.") + (Number.isFinite(old) ? " 예전 1분 체크 점수는 " + old + "/24점이었어요." : "");
  if (!l.length) return fill($("#res")); const a = ANT[s.top];
  fill($("#res"), el("ul", { class: "done", "aria-label": "오늘 한 일. 누르면 지워요" }, l.map(([t, n], i) => el("li", {}, el("button", { type: "button", "aria-label": n + " 지우기", onclick: () => { l.splice(i, 1); if (!l.length) delete db[T]; save(); draw(); } }, J[t][2] + " " + n + " ×")))),
    l.length < 3 ? el("p", { class: "hint", style: "margin:0" }, "방 3개부터 오늘의 개미를 알려 드려요. " + (3 - l.length) + "개 남았어요.") : el("div", { class: "sumry" }, el("p", {}, "오늘 방 " + l.length + "개를 판"), el("h2", {}, a[0]), el("p", {}, a[1]), s.hidden ? el("p", {}, l.length + "개 중 " + s.hidden + "개는 할 일 목록에 안 적히는 일이에요.") : null),
    l.length < 3 ? null : el("div", { class: "row" }, el("button", { type: "button", class: "btn main", onclick: () => share("오늘 나는 ‘" + a[0] + "’. 방 " + l.length + "개 중 " + s.hidden + "개는 목록에 안 적히는 일.\\n" + l.slice(0, 6).map(([t, n]) => J[t][2] + " " + n).join(", ")) }, "오늘 한 일 자랑하기"), el("button", { type: "button", class: "btn", onclick: pic }, "개미굴 그림 저장")));
}
async function pic() { await fontsReady("오늘 한 일 개미굴 방개"); const svg = nest([]), H = Number(svg.match(/viewBox="0 0 360 (\\d+)/)[1]), im = new Image(); im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg.replace("<svg ", '<svg width="1080" height="' + H * 3 + '" ')); try { await im.decode(); } catch { return toast("그림을 만들지 못했어요."); }
  const c = document.createElement("canvas"), g = c.getContext("2d"); c.width = 1080; c.height = H * 3 + 190; g.fillStyle = "#fff6de"; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 130); g.fillStyle = "#0e2230"; g.textAlign = "center"; g.font = '58px "Jua",sans-serif'; g.fillText("오늘 한 일 " + list().length + "개, " + ANT[sum(list(), J).top][0], 540, 88); g.font = '30px "Jua",sans-serif'; g.fillText("funnyfunny.cloud/tools/product", 540, c.height - 20); savePic(c, "개미굴-" + T, "오늘 한 일 개미굴"); }
jobs(); draw();
</script>` }));
redirects("product", ["result.html"]);
