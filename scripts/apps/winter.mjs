// 성에 낀 창문 빙고: 겨울에 할 일 16칸. 해내면 손가락으로 성에를 닦고 안에 불이 켜진다.
import { page, write, ver, AD, nextList, faqList } from "../kit/shell.mjs"; import { SAVE, HOLD, HELPCSS } from "./testb-common.mjs";
// 나를 먼저 무너뜨리는 것 → 그걸 이기는 여섯 칸
export const WHY = {
  cold: ["🥶 추위", "몸이 굳으면 하루가 같이 굳어요. 따뜻해지는 칸을 섞었어요.", [["🧣", "목도리 두르기"], ["🛁", "뜨끈한 샤워"], ["🍵", "보온병 들고 외출"], ["🧦", "수면 양말 개시"], ["🚪", "문틈 바람 막기"], ["🍲", "국물 끓이기"]]],
  bed: ["🛌 이불", "이불은 죄가 없지만 너무 다정해요. 몸을 꺼내는 칸을 섞었어요.", [["🌅", "해 뜨는 것 보기"], ["🪟", "아침 창문 열기"], ["🚶", "점심 산책 10분"], ["🧹", "이불 털기"], ["⏰", "알람 한 번에 기상"], ["☀️", "햇볕에 앉기"]]],
  phone: ["📱 휴대폰", "밤이 길어지면 화면도 길어져요. 손이 바쁜 칸을 섞었어요.", [["🧶", "손으로 만들기"], ["📖", "이불 속 책 한 권"], ["🧩", "퍼즐이나 보드게임"], ["✉️", "손글씨 카드"], ["🌙", "폰 없이 잠들기"], ["🎬", "영화 딴짓 없이"]]],
  alone: ["🫥 외로움", "추우면 약속도 얼어요. 사람 쪽으로 가는 칸을 섞었어요.", [["📞", "먼저 전화 걸기"], ["🫕", "여럿이 전골"], ["🎁", "이유 없는 선물"], ["☕", "친구와 코코아"], ["👋", "이웃에 인사"], ["📷", "같이 사진 찍기"]]],
};
export const BASE = [["🍊", "귤 한 봉지"], ["🐟", "붕어빵 사 먹기"], ["⛄", "눈사람 만들기"], ["❄️", "첫눈 소식 전하기"], ["🍠", "군고구마 호호"], ["♨️", "뜨끈한 곳에 눕기"], ["🧤", "장갑 짝 맞추기"], ["🎄", "불빛 구경"], ["🐦", "겨울새 찾기"], ["🍜", "호빵이나 어묵"], ["⛸️", "얼음 위에 서기"], ["🧥", "안 입는 옷 나눔"], ["🌠", "별자리 하나 찾기"], ["🎶", "겨울 노래 고르기"], ["🧊", "아이스크림 먹기"], ["🗓️", "새 달력 걸기"]];
/** 겨울은 12~2월. 3, 4월까지는 지난 겨울 판을, 5월부터는 다가올 겨울 판을 쓴다. */
export function season(d) { const y = d.getFullYear(), m = d.getMonth() + 1, w = m <= 4 ? y - 1 : y, inw = m === 12 || m <= 2, next = inw ? new Date(m === 12 ? y + 1 : y, 2, 1) : new Date(y, 11, 1); return { w, inw, days: Math.round((next - new Date(y, m - 1, d.getDate())) / 864e5) }; }
export const LINES = [0, 1, 2, 3].flatMap((r) => [[0, 1, 2, 3].map((c) => r * 4 + c), [0, 1, 2, 3].map((c) => c * 4 + r)]).concat([[0, 5, 10, 15], [3, 6, 9, 12]]);
const faq = [
  ["언제까지 할 수 있나요?", "겨울마다 새 창문이 하나 생겨요. 12월부터 2월까지가 한 판이고, 못 채운 칸은 4월까지 닦을 수 있어요. 5월이 되면 다음 겨울 창문을 미리 걸 수 있습니다."],
  ["겨울이 아닌데 해도 되나요?", "그럼요. 다가올 겨울 판을 미리 골라 두면 돼요. 귤이나 아이스크림 칸은 여름에도 닦을 수 있습니다."],
  ["겨울마다 기분이 많이 가라앉아요", "해가 짧아지는 철에 처지는 사람이 적지 않아요. 두 주 넘게 거의 매일 가라앉거나 일상이 힘들다면 참지 말고 병원이나 정신건강 위기상담전화 1577-0199에 이야기해 보세요. 빙고가 치료를 대신하지는 않아요."],
];
write("winter", page({
  slug: "winter", image: "/tools/winter/og.jpg", name: "성에 낀 창문 빙고", title: "겨울 버킷리스트 빙고: 성에 낀 창문 16칸 닦기", desc: "붕어빵, 첫눈, 귤 한 봉지까지 이번 겨울에 할 일 16칸을 창문 빙고로 만들어요. 나를 먼저 무너뜨리는 것이 추위인지 이불인지 고르면 칸이 바뀌고, 해낼 때마다 손가락으로 성에를 닦아 불을 켭니다.", cat: "LifestyleApplication", faq,
  head: `<style>
.wt h1{font-size:clamp(28px,6vw,42px);margin-bottom:2px}.wt .lede{margin-bottom:12px}
.wt #app{min-height:500px}.wt .why{display:grid;grid-template-columns:1fr 1fr;gap:10px;max-width:560px}.wt .why .btn{min-height:104px;font-size:21px;flex-direction:column;gap:2px;background:var(--paper)}.wt .why .btn:hover{background:var(--sun)}
.wt .house{background:#17384a;border-radius:14px;padding:14px 10px 0;overflow:hidden}.wt .win{border:9px solid #8a5a34;border-radius:6px;background:#8a5a34;display:grid;grid-template-columns:repeat(4,1fr);gap:5px;max-width:520px;margin:0 auto}.wt .sill{height:16px;background:#6d4426;border-radius:4px 4px 0 0;max-width:556px;margin:0 auto}
.wt .pane{aspect-ratio:1/1.12;border:0;padding:4px 2px;background:#dcecf2;color:var(--ink);font:400 14px/1.25 var(--font-play);cursor:pointer;display:grid;place-content:center;justify-items:center;gap:2px;position:relative;touch-action:manipulation;min-width:0;background-image:radial-gradient(circle at 12% 10%,#fff 0 16%,transparent 17%),radial-gradient(circle at 92% 88%,#fff 0 18%,transparent 19%),radial-gradient(circle at 84% 8%,#fff 0 9%,transparent 10%)}.wt .pane span{font-size:22px;line-height:1.1;filter:grayscale(1);opacity:.5}.wt .pane:focus-visible{outline:4px solid var(--coral);outline-offset:-4px;z-index:1}
.wt .pane.on{background:#ffcf5c}.wt .pane.on span{font-size:38px;filter:none;opacity:1}.wt .pane.on em{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.wt .pane.li{background:#ffb81c;box-shadow:inset 0 0 0 4px var(--coral)}.wt .pane em{font-style:normal}
.wt .wipe{position:relative;width:min(100%,300px);aspect-ratio:1;margin:0 auto;border:9px solid #8a5a34;border-radius:6px;overflow:hidden;background:#ffcf5c;display:grid;place-items:center}.wt .wipe span{font-size:130px;line-height:1}.wt .wipe canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:grab}
.wt dialog{border:2px solid var(--ink);border-radius:16px;background:var(--paper-2);color:var(--ink);padding:20px;width:min(390px,calc(100vw - 28px));font:16px/1.6 var(--font-body)}.wt dialog::backdrop{background:rgba(14,34,48,.66)}.wt dialog h2{margin:0 0 4px}.wt .score{background:var(--sun);border-radius:14px;padding:16px 20px}.wt .score .big{margin:0}.wt .score p{margin:0}
.wt .past{list-style:none;margin:0;padding:0}.wt .past li{padding:8px 0;border-bottom:1px solid var(--line)}
${HELPCSS}
</style>`,
  body: `<div class="wt"><h1>성에 낀 창문 빙고</h1><p class="lede" id="lead"></p><div id="app"></div><dialog id="dlg" aria-labelledby="dh"></dialog><p id="toast" class="toast" role="status"></p></div>
${AD}
${nextList([["xmas", "🎄 편지 트리", "장식마다 편지를 담아 친구에게 보내요"], ["next", "🗞️ 1년 뒤 신문", "내년 겨울의 나를 미리 찍어 보세요"], ["homebody-test", "🥚 집순이 집돌이 테스트", "겨울이 반가운 사람인지 알아봐요"]])}
<section class="prose"><h2>16칸을 다 못 채워도</h2><p>한 줄이면 빙고예요. 겨울에는 해가 짧아 하루에 하나도 못 하는 날이 많으니 한 주에 한두 칸이면 넉넉합니다. 밖에 나가는 칸은 해가 있을 때, 집에서 하는 칸은 저녁에 닦아 보세요.</p><p>가족이나 친구와 같은 날 시작해 창문 그림을 서로 보내면 누구 집에 불이 더 켜졌는지 바로 보여요.</p></section>
${faqList(faq)}`,
  script: `<script type="module">
import { $, el, share, store, today, toast, calm } from "${ver("/assets/kit/kit.js")}";
const WHY = ${JSON.stringify(WHY)}, BASE = ${JSON.stringify(BASE)}, KEY = "winter-window-v1", LINES = ${JSON.stringify(LINES)};
${season}
${SAVE}
${HOLD}
hold($(".wt"));
const S = season(new Date()), name = S.w + "~" + String(S.w + 1).slice(2) + " 겨울", raw = store.get(KEY, {}), db = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
const valid = (b) => b && Object.hasOwn(WHY, b.why) && Array.isArray(b.c) && b.c.length === 16 && b.c.every((x) => Array.isArray(x) && x.length === 2) && b.done && typeof b.done === "object";
let B = valid(db[S.w]) ? db[S.w] : null; const save = () => { db[S.w] = B; if (!store.set(KEY, db)) toast("이 브라우저에는 저장할 수 없어요."); };
const mix = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }, lines = (b) => LINES.filter((l) => l.every((i) => b.done[i])), num = (b) => Object.keys(b.done).length;
const when = () => S.inw ? "봄(3월 1일)까지 " + S.days + "일" : "겨울(12월 1일)까지 " + S.days + "일";
function start() { $("#lead").textContent = "겨울에 나를 제일 먼저 무너뜨리는 건 뭐예요? 거기에 맞춰 " + name + " 창문을 달아 드려요."; fill($("#app"), el("div", { class: "why" }, Object.entries(WHY).map(([k, w]) => el("button", { type: "button", class: "btn", onclick: () => { B = { why: k, c: mix([...w[2], ...mix(BASE).slice(0, 10)]), done: {} }; save(); draw(); scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }); } }, el("span", { "aria-hidden": "true", style: "font-size:32px" }, w[0].split(" ")[0]), w[0].split(" ")[1]))), el("p", { class: "hint", style: "margin-top:14px" }, when() + " 남았어요. 고르면 할 일 16칸이 바로 나와요."), past()); }
function past() { const o = Object.entries(db).filter(([k, b]) => Number(k) !== S.w && valid(b)).sort((a, b) => b[0] - a[0]); return o.length ? el("div", { style: "margin-top:24px" }, el("h2", {}, "지난 겨울들"), el("ul", { class: "past" }, o.map(([k, b]) => el("li", {}, k + "~" + String(Number(k) + 1).slice(2) + " 겨울: " + num(b) + "칸, 빙고 " + lines(b).length + "줄 " + b.c.filter((_, i) => b.done[i]).map((x) => x[0]).join(""))))) : null; }
function draw() {
  $("#lead").textContent = "했으면 칸을 눌러 성에를 닦으세요. " + when() + "."; const L = lines(B), lit = new Set(L.flat()), n = num(B);
  fill($("#app"), el("div", { class: "cols" }, el("div", { class: "house" }, el("div", { class: "win", role: "group", "aria-label": name + " 창문" }, B.c.map(([e, t], i) => el("button", { type: "button", class: "pane" + (B.done[i] ? " on" : "") + (lit.has(i) ? " li" : ""), "aria-label": t + (B.done[i] ? ", 닦음" : ", 아직"), onclick: () => open(i) }, el("span", { "aria-hidden": "true" }, e), el("em", {}, t)))), el("div", { class: "sill" })),
    el("div", { class: "stack" }, el("div", { class: "score", "aria-live": "polite" }, el("p", {}, name), el("p", { class: "big" }, L.length ? "빙고 " + L.length + "줄" : n + " / 16칸"), el("p", {}, n === 16 ? "창문이 전부 환해요. 올겨울은 당신이 이겼어요." : L.length ? "불 켜진 칸 " + n + "개. 다음 줄도 가까워요." : n ? "한 줄까지 가장 가까운 곳은 " + Math.min(...LINES.map((l) => l.filter((i) => !B.done[i]).length)) + "칸 남았어요." : WHY[B.why][1])), el("button", { type: "button", class: "btn main wide", onclick: pic }, "내 창문 그림 저장"), el("button", { type: "button", class: "btn wide", onclick: () => share(name + " 창문 빙고, " + n + "칸 닦고 빙고 " + L.length + "줄!\\n" + [0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((c) => B.done[r * 4 + c] ? B.c[r * 4 + c][0] : "🌫️").join("")).join("\\n") + "\\n너희 집 창문은 몇 칸이야?") }, "친구와 겨루기"), el("button", { type: "button", class: "btn wide", onclick: () => { if (!n || confirm("닦은 칸 " + n + "개가 사라져요. 새 창문을 달까요?")) { B = null; delete db[S.w]; store.set(KEY, db); start(); } } }, "칸 새로 뽑기"), past())));
}
function open(i) {
  const d = $("#dlg"), [e, t] = B.c[i], x = el("button", { type: "button", class: "btn wide", onclick: () => d.close() }, "닫기");
  if (B.done[i]) { fill(d, el("div", { class: "stack" }, el("h2", { id: "dh" }, t), el("div", { class: "wipe" }, el("span", {}, e)), el("p", {}, String(B.done[i]) + "에 닦았어요."), el("button", { type: "button", class: "btn wide", onclick: () => { delete B.done[i]; save(); d.close(); draw(); } }, "아직 안 했어요, 되돌리기"), x)); d.showModal(); return; }
  const c = el("canvas", { width: 300, height: 300, "aria-hidden": "true" }), g = c.getContext("2d"); let ok = false, lp = null, tick = 0;
  const p = el("p", { role: "status", style: "margin:0" }, "했으면 손가락으로 문질러 닦아 주세요."), btn = el("button", { type: "button", class: "btn main wide", onclick: () => fin() }, "했어요, 한 번에 닦기");
  g.fillStyle = "#dcecf2"; g.fillRect(0, 0, 300, 300); g.strokeStyle = "#fff"; g.lineCap = "round"; for (let k = 0; k < 26; k++) { const cx = Math.random() * 300, cy = Math.random() * 300, r = 14 + Math.random() * 26; g.lineWidth = 2.5; for (let a = 0; a < 6; a++) { const A = a * Math.PI / 3; g.beginPath(); g.moveTo(cx, cy); const X = cx + Math.cos(A) * r, Y = cy + Math.sin(A) * r; g.lineTo(X, Y); for (const s of [-.6, .6]) { const mx = cx + Math.cos(A) * r * .6, my = cy + Math.sin(A) * r * .6; g.moveTo(mx, my); g.lineTo(mx + Math.cos(A + s) * r * .3, my + Math.sin(A + s) * r * .3); } g.stroke(); } }
  const fin = () => { if (ok) return; ok = true; const was = lines(B).length; B.done[i] = today(); save(); c.style.transition = "opacity .4s"; c.style.opacity = 0; const more = lines(B).length - was; p.textContent = more ? "빙고! " + lines(B).length + "줄째예요." : "불이 켜졌어요."; btn.remove(); draw(); x.focus(); }, pos = (ev) => { const r = c.getBoundingClientRect(); return [(ev.clientX - r.left) / r.width * 300, (ev.clientY - r.top) / r.height * 300]; };
  const rub = (ev) => { if (!lp || ok) return; const q = pos(ev); g.globalCompositeOperation = "destination-out"; g.lineWidth = 54; g.beginPath(); g.moveTo(...lp); g.lineTo(q[0] + .1, q[1]); g.stroke(); lp = q; if (++tick % 6 === 0) { const a = g.getImageData(0, 0, 300, 300).data; let z = 0; for (let k = 3; k < a.length; k += 400) if (a[k] < 80) z++; if (z / (a.length / 400) > .55) fin(); } };
  c.addEventListener("pointerdown", (ev) => { c.setPointerCapture(ev.pointerId); lp = pos(ev); rub(ev); }); c.addEventListener("pointermove", rub); for (const n of ["pointerup", "pointercancel"]) c.addEventListener(n, () => { lp = null; });
  fill(d, el("div", { class: "stack" }, el("h2", { id: "dh" }, t), el("div", { class: "wipe" }, el("span", { "aria-hidden": "true" }, e), c), p, btn, x)); d.showModal();
}
async function pic() { const c = el("canvas"), g = c.getContext("2d"); c.width = 1080; c.height = 1300; await fontsReady(name + "창문 빙고줄칸" + B.c.map((x) => x[1]).join("")); g.fillStyle = "#17384a"; g.fillRect(0, 0, 1080, 1300); g.fillStyle = "#fff6de"; for (let k = 0; k < 90; k++) { g.globalAlpha = .7; g.beginPath(); g.arc(Math.random() * 1080, Math.random() * 1300, 2 + Math.random() * 5, 0, 7); g.fill(); } g.globalAlpha = 1;
  g.textAlign = "center"; g.fillStyle = "#ffb81c"; g.font = '70px "Black Han Sans",sans-serif'; g.fillText(name + " 창문", 540, 105); g.fillStyle = "#8a5a34"; g.fillRect(60, 150, 960, 960); const lit = new Set(lines(B).flat()); B.c.forEach(([e, t], i) => { const x = 82 + (i % 4) * 231, y = 172 + Math.floor(i / 4) * 231, on = B.done[i]; g.fillStyle = on ? "#ffcf5c" : "#dcecf2"; g.fillRect(x, y, 222, 222); if (lit.has(i)) { g.strokeStyle = "#ff4b33"; g.lineWidth = 10; g.strokeRect(x + 5, y + 5, 212, 212); } g.fillStyle = "#0e2230"; g.globalAlpha = on ? 1 : .35; g.font = on ? "110px sans-serif" : "62px sans-serif"; g.fillText(e, x + 111, y + (on ? 128 : 106)); g.globalAlpha = 1; g.font = '27px "Jua",sans-serif'; g.fillText(t, x + 111, y + 192, 208); }); g.fillStyle = "#fff6de"; g.font = '44px "Jua",sans-serif'; g.fillText(num(B) + "칸 닦고 빙고 " + lines(B).length + "줄", 540, 1190); g.font = '30px "Jua",sans-serif'; g.fillText("funnyfunny.cloud/tools/winter", 540, 1250); savePic(c, "겨울창문", name + " 창문 빙고"); }
$("#dlg").addEventListener("click", (e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }); B ? draw() : start();
</script>` }));
