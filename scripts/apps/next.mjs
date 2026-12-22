// 1년 뒤 신문: 여덟 가지 예언에 확률을 걸어 신문으로 찍고 봉인했다가 1년 뒤 채점한다.
import { page, write, ver, AD, nextList, faqList } from "../kit/shell.mjs"; import { SAVE, HOLD } from "./testb-common.mjs";
// [그림, 예언, 가능성 낮을 때 제목, 반반, 높을 때 제목, 채점 질문]
export const Q = [
  ["🏠", "지금 사는 집에 그대로 살고 있다", "이삿짐 트럭 떴다, “상자 40개 중 30개는 안 뜯어”", "이사할까 말까, 부동산 앱만 1년째", "“여기가 제일 편해” 같은 집에서 또 한 해", "지금도 그때 그 집에 사나요?"],
  ["🏃", "일주일에 두 번은 운동한다", "운동복, 올해도 잠옷으로 맹활약", "운동 결심 7번째, 전문가 “이번엔 모른다”", "계단 오르고도 말이 이어져, 주변 “누구세요”", "일주일에 두 번 넘게 운동하나요?"],
  ["💰", "통장에 지금보다 돈이 더 있다", "월급, 통장을 스쳐 지나가다", "모으고 쓰고 다시 모으고, 잔액은 제자리", "통장 잔액 최고 기록, 본인도 두 번 확인", "그때보다 모은 돈이 늘었나요?"],
  ["💼", "같은 곳에서 일하거나 공부한다", "새 명함 나왔다, 첫 주에 길 두 번 잃어", "사직서 초안 9번째 저장, 제출은 미정", "자리 지킨 1년, 화분만 두 배로 자라", "같은 곳에 다니나요?"],
  ["🎸", "새로운 취미가 하나 생겼다", "취미 후보 12개 모두 장바구니에", "새 취미 3주 차, 고비는 다음 주", "뜻밖의 재능 발견, 가족 “방에서만 해라”", "그 뒤로 시작한 취미가 있나요?"],
  ["📱", "휴대폰 보는 시간이 줄었다", "“딱 5분만” 1년째 이어져", "사용 시간 알림, 보고도 못 본 척", "휴대폰 거실에 두고 자, 아침이 두 시간 길어져", "휴대폰을 덜 보나요?"],
  ["💌", "연락이 끊겼던 사람과 다시 만났다", "“언제 밥 한번 먹자” 날짜는 끝내 미정", "생일 축하 메시지, 전송 직전 멈춰", "몇 년 만의 만남, 첫마디는 “너 그대로다”", "끊겼던 사람과 다시 만났나요?"],
  ["🌀", "지금 하는 고민을 아직도 한다", "그 고민, 본인도 뭐였는지 기억 못 해", "고민 크기 반으로 줄어, 나머지는 협상 중", "고민과 동거 1년, 이제 이름도 붙여", "그때 그 고민을 아직 하나요?"],
];
export const band = (p) => p <= 30 ? 0 : p < 70 ? 1 : 2;
/** 맞힘: 50%보다 높게 걸고 일어났거나, 낮게 걸고 안 일어난 경우. 점수는 확신까지 본 100점 만점(브라이어 점수를 뒤집은 값) */
export function mark(p, a) { const hit = p.filter((x, i) => x !== 50 && (x > 50) === a[i]).length; return { hit, score: Math.round(100 * (1 - p.reduce((s, x, i) => s + (x / 100 - (a[i] ? 1 : 0)) ** 2, 0) / p.length)) }; }
const faq = [
  ["1년 뒤에 어떻게 다시 보나요?", "같은 기기, 같은 브라우저로 이 페이지에 오면 채점할 수 있어요. 잊지 않게 달력에 넣을 수 있는 일정 파일도 드립니다. 브라우저 기록을 지우면 신문도 사라지니 그림으로도 저장해 두세요."],
  ["점수는 어떻게 매기나요?", "일어난 일에 높은 확률을, 안 일어난 일에 낮은 확률을 걸수록 높아요. 날씨 예보를 평가할 때도 쓰는 방식(브라이어 점수)을 100점 만점으로 바꿨습니다. 전부 50%로 걸면 75점이에요."],
  ["미래를 알려 주는 앱인가요?", "아니요. 신문 제목은 내가 건 확률로 만든 농담이에요. 재미는 1년 뒤에 내가 나를 얼마나 알고 있었는지 확인하는 데 있습니다."],
];
write("next", page({
  slug: "next", image: "/tools/next/og.jpg", name: "1년 뒤 신문", title: "1년 뒤 나는? 내년의 나를 예언하고 봉인하는 1년 뒤 신문", desc: "1년 뒤에도 같은 집에 살까, 운동은 하고 있을까? 여덟 가지 예언에 확률을 걸면 내년 오늘 날짜의 신문 1면이 나와요. 봉인해 두었다가 1년 뒤 돌아와 얼마나 맞혔는지 채점해 보세요.", cat: "LifestyleApplication", faq,
  head: `<style>
.nx h1{font-size:clamp(28px,6vw,42px);margin-bottom:2px}.nx .lede{margin-bottom:14px}.nx .ask{max-width:620px}.nx #app{min-height:620px}
.nx .q{font:400 25px/1.35 var(--font-play);min-height:2.7em;margin:6px 0 4px;display:flex;align-items:center}.nx .val{font:800 60px/1 var(--font-latin);font-variant-numeric:tabular-nums}.nx .val small{font:400 18px var(--font-play);margin-left:10px}
.nx input[type=range]{min-height:48px}.nx .ends{display:flex;justify-content:space-between;font-size:15px;color:var(--muted-on-paper);margin-bottom:14px}
.nx .head{background:#f3efe4;border:2px solid var(--ink);padding:16px 18px;min-height:112px;display:grid;grid-template-columns:52px 1fr;gap:14px;align-items:center;margin-bottom:14px}.nx .head span{font-size:42px;line-height:1}.nx .head b{font:400 21px/1.35 var(--font-display)}
.nx .dots{display:flex;gap:5px;margin-bottom:12px}.nx .dots i{flex:1;height:8px;border-radius:3px;background:rgba(14,34,48,.16)}.nx .dots .on{background:var(--ink)}
.nx canvas{display:block;width:100%;height:auto;border:2px solid var(--ink)}
.nx .old{list-style:none;padding:0;margin:0;display:grid;gap:10px}.nx .old li{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;justify-content:space-between;padding:12px 16px;border:2px solid var(--ink);border-radius:12px;background:var(--paper)}.nx .old .due{background:var(--sun)}.nx .old .row{flex-wrap:nowrap}
.nx .chk{list-style:none;padding:0;margin:0 0 16px;display:grid;gap:10px}.nx .chk li{display:grid;grid-template-columns:1fr auto;gap:10px;align-items:center;border-bottom:1px solid var(--line);padding-bottom:10px}.nx .chk .seg{flex-wrap:nowrap}.nx .chk .seg span{min-width:64px;padding:6px 8px}
@media(max-width:480px){.nx .chk li{grid-template-columns:1fr}}
</style>`,
  body: `<div class="nx"><h1>1년 뒤 신문</h1><p class="lede" id="lead"></p><div id="app"></div><div id="shelf" class="sec" style="margin-top:32px" hidden></div><p id="toast" class="toast" role="status"></p></div>
${AD}
${nextList([["year", "🏆 올해의 상", "올해의 나에게는 상을 하나 주세요"], ["senseyear", "🕰️ 추억 연표", "이번엔 지난 일의 순서를 맞혀 보세요"], ["life", "⏳ 인생 시간 대시보드", "남은 시간을 주말과 여름으로 세어 봐요"]])}
<section class="prose"><h2>확률을 걸면 달라지는 것</h2><p>“내년엔 운동해야지”는 다짐이고 “내년에 운동하고 있을 확률 30%”는 예상이에요. 다짐과 예상을 떼어 놓으면 내가 정말로 믿는 것이 보입니다. 숫자가 마음에 안 든다면, 그 숫자를 10만 올릴 방법 하나를 이번 주에 해 보세요.</p><p>1년 뒤 채점할 때 많이 틀려도 괜찮아요. 생각보다 많은 것이 바뀌었다는 뜻이니까요.</p></section>
${faqList(faq)}`,
  script: `<script type="module">
import { $, el, share, store, today, toast, calm } from "${ver("/assets/kit/kit.js")}";
const Q = ${JSON.stringify(Q)}, KEY = "next-paper-v1", band = ${band};
${mark}
${SAVE}
${HOLD}
hold($(".nx"));
const T = today(), okp = (p) => Array.isArray(p) && p.length === Q.length && p.every((n) => Number.isFinite(n) && n >= 0 && n <= 100), raw = store.get(KEY, []);
let all = Array.isArray(raw) ? raw.filter((x) => x && okp(x.p) && /^\\d{4}-\\d\\d-\\d\\d$/.test(x.made) && /^\\d{4}-\\d\\d-\\d\\d$/.test(x.open)) : [], p = [], name = "", i = 0;
const D = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); }, ko = (s) => { const d = D(s); return d.getFullYear() + "년 " + (d.getMonth() + 1) + "월 " + d.getDate() + "일"; }, left = (s) => Math.round((D(s) - D(T)) / 864e5), later = () => { const d = new Date(); return today(new Date(d.getFullYear() + 1, d.getMonth(), d.getMonth() === 1 && d.getDate() === 29 ? 28 : d.getDate())); };
const OPEN = later(), NY = OPEN.slice(0, 4), LEAD = "오늘은 " + NY + "년 신문을 미리 찍는 날이에요. 1년 뒤 일어날 확률을 걸어 보세요."; const top = () => scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
function ask(focus) {
  $("#lead").textContent = LEAD; const q = Q[i], v0 = p[i] ?? 50, val = el("span", {}, String(v0)), say = el("small", {}), b = el("b", {}), h = el("h2", { class: "q", tabindex: -1 }, "1년 뒤 나는 " + q[1] + ".");
  const upd = (v) => { p[i] = v; val.textContent = v; say.textContent = v === 0 ? "절대 아니다" : v <= 30 ? "아마 아니다" : v < 70 ? "모르겠다" : v < 100 ? "아마 그렇다" : "무조건이다"; b.textContent = q[2 + band(v)]; }, r = el("input", { type: "range", min: 0, max: 100, step: 10, value: v0, "aria-label": q[1] + " 확률", oninput: (e) => upd(Number(e.target.value)) }); upd(v0);
  fill($("#app"), el("div", { class: "ask" }, el("div", { class: "dots", role: "img", "aria-label": Q.length + "개 중 " + (i + 1) + "번째" }, Q.map((_, k) => el("i", { class: k <= i ? "on" : "" }))), h, el("div", { class: "val" }, val, "%", say), r, el("div", { class: "ends" }, el("span", {}, "그럴 리 없다"), el("span", {}, "틀림없다")), el("div", { class: "head", "aria-live": "polite" }, el("span", { "aria-hidden": "true" }, q[0]), b), el("div", { class: "row" }, i ? el("button", { type: "button", class: "btn", style: "flex:0 1 auto", onclick: () => { i--; ask(true); } }, "이전") : null, el("button", { type: "button", class: "btn main", onclick: () => { i++; i < Q.length ? ask(true) : paper(); } }, i < Q.length - 1 ? "이 기사로 싣기" : "신문 찍기")))); if (focus) h.focus({ preventScroll: true });
}
function wrap(g, s, w) { const o = []; let l = ""; for (const x of s.split(" ")) { const t = l ? l + " " + x : x; if (g.measureText(t).width > w && l) { o.push(l); l = x; } else l = t; } o.push(l); return o; }
async function print(c, p, open, name, a) {
  const g = c.getContext("2d"), W = c.width = 1080, order = p.map((_, k) => k).sort((x, y) => Math.abs(p[y] - 50) - Math.abs(p[x] - 50) || x - y), H = c.height = 1500, who = name ? name + "의 " : "나의 "; await fontsReady(Q.flat().join("") + who + "내일신문"); const DF = '"Black Han Sans","Jua",sans-serif', PF = '"Jua",sans-serif';
  const go = () => { g.fillStyle = "#f3efe4"; g.fillRect(0, 0, W, H); g.fillStyle = "#0e2230"; g.textAlign = "center"; g.font = "104px " + DF; g.fillText(who + "내일신문", W / 2, 138, W - 100); g.fillRect(50, 172, W - 100, 5); g.fillRect(50, 226, W - 100, 2); g.font = "28px " + PF; g.textAlign = "left"; g.fillText(ko(open) + " " + "일월화수목금토"[D(open).getDay()] + "요일", 54, 212); g.textAlign = "right"; g.fillText("예언 특별호 · 값 1년", W - 54, 212);
    const k = order[0]; g.textAlign = "left"; g.fillStyle = "#ffb81c"; g.fillRect(50, 256, 300, 300); g.font = "170px sans-serif"; g.textAlign = "center"; g.fillStyle = "#0e2230"; g.fillText(Q[k][0], 200, 468); g.textAlign = "left"; g.font = "58px " + DF; let y = 312; for (const l of wrap(g, Q[k][2 + band(p[k])], W - 440)) { g.fillText(l, 384, y); y += 70; } g.font = "30px " + PF; for (const l of wrap(g, "“" + Q[k][1] + "” 확률 " + p[k] + "%", W - 440)) { g.fillText(l, 384, Math.max(y, 500)); y = Math.max(y, 500) + 40; } if (a) stamp(a[k] === (p[k] > 50) && p[k] !== 50, 940, 300);
    order.slice(1).forEach((k, n) => { const col = n % 2, r = Math.floor(n / 2), x = 50 + col * 500, y0 = 600 + r * 205, w = n === 6 ? 980 : 470; g.fillStyle = "#0e2230"; g.fillRect(x, y0, w, 3); g.font = "50px sans-serif"; g.fillText(Q[k][0], x, y0 + 62); g.font = "33px " + DF; let y = y0 + 48; for (const l of wrap(g, Q[k][2 + band(p[k])], w - 76)) { g.fillText(l, x + 74, y); y += 42; } g.font = "26px " + PF; g.fillStyle = "#4f4638"; g.fillText("확률 " + p[k] + "%" + (a ? (a[k] ? " · 일어남" : " · 안 일어남") : ""), x + 74, y + 2); if (a) stamp(a[k] === (p[k] > 50) && p[k] !== 50, x + w - 44, y0 + 150); });
    g.fillStyle = "#0e2230"; g.fillRect(50, H - 72, W - 100, 3); g.font = "26px " + PF; g.textAlign = "center"; g.fillText("funnyfunny.cloud/tools/next", W / 2, H - 28); g.textAlign = "left"; };
  function stamp(ok, x, y) { g.save(); g.translate(x, y); g.rotate(-.2); g.strokeStyle = g.fillStyle = ok ? "#0b7a5c" : "#b52d1b"; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 36, 0, 7); g.stroke(); g.font = "26px " + DF; g.textAlign = "center"; g.fillText(ok ? "적중" : "빗나감", 0, 9, 62); g.restore(); }
  go(); c.setAttribute("role", "img"); c.setAttribute("aria-label", who + "내일신문. " + order.map((k) => Q[k][2 + band(p[k])] + ", 확률 " + p[k] + "%").join(". "));
}
function paper() {
  $("#lead").textContent = "1년 뒤 오늘 아침, 문 앞에 놓일 신문이에요."; const c = el("canvas"), inp = el("input", { id: "nm", maxlength: 8, value: name, autocomplete: "off", placeholder: "비우면 ‘나의 내일신문’", oninput: () => { name = inp.value.trim(); print(c, p, OPEN, name); } }); print(c, p, OPEN, name);
  fill($("#app"), el("div", { class: "cols" }, c, el("div", { class: "stack" }, el("div", { class: "f" }, el("label", { for: "nm" }, "신문 이름"), inp), el("button", { type: "button", class: "btn main wide huge", onclick: seal }, "1년 동안 봉인하기"), el("button", { type: "button", class: "btn wide", onclick: () => savePic(c, "내일신문-" + OPEN, "1년 뒤 내 신문") }, "신문 그림 저장"), el("button", { type: "button", class: "btn wide", onclick: () => { const k = p.map((_, k) => k).sort((x, y) => Math.abs(p[y] - 50) - Math.abs(p[x] - 50))[0]; share(ko(OPEN) + " 내 신문 1면\\n" + Q[k][0] + " " + Q[k][2 + band(p[k])] + "\\n너의 1년 뒤 1면은?"); } }, "1면 제목 보내기"), el("button", { type: "button", class: "btn wide", onclick: () => { i = 0; ask(true); top(); } }, "확률 고치기")))); top();
}
function seal() { const one = { made: T, open: OPEN, name, p: [...p], a: null }; all = all.filter((x) => x.made !== T || x.a).concat(one).slice(-12); if (!store.set(KEY, all)) { all = all.filter((x) => x !== one); return toast("이 브라우저에는 저장할 수 없어요. 그림으로 저장해 주세요."); }
  $("#lead").textContent = "봉인했어요."; fill($("#app"), el("div", { class: "dark" }, el("p", {}, ko(OPEN) + "에 다시 만나요"), el("p", { class: "big" }, "D-" + left(OPEN)), el("p", {}, "이 기기의 이 브라우저에만 들어 있어요. 잊지 않게 달력에 넣어 두세요."), el("div", { class: "row" }, el("button", { type: "button", class: "btn main", onclick: () => ics(one) }, "내 달력에 넣기"), el("button", { type: "button", class: "btn", onclick: () => { p = []; i = 0; ask(true); top(); } }, "새 신문 만들기")))); shelf(); top(); }
function ics(x) { const d = x.open.replace(/-/g, ""), n = D(x.open); n.setDate(n.getDate() + 1); const s = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//funnyfunny//next//KO", "BEGIN:VEVENT", "UID:next-" + d + "@funnyfunny.cloud", "DTSTAMP:" + T.replace(/-/g, "") + "T000000Z", "DTSTART;VALUE=DATE:" + d, "DTEND;VALUE=DATE:" + today(n).replace(/-/g, ""), "SUMMARY:1년 전에 봉인한 신문 여는 날", "DESCRIPTION:https://funnyfunny.cloud/tools/next/", "END:VEVENT", "END:VCALENDAR"].join("\\r\\n"), u = URL.createObjectURL(new Blob([s], { type: "text/calendar" })), a = el("a", { href: u, download: "1년뒤신문.ics" }); a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); toast("일정 파일을 받았어요. 열면 달력에 들어가요."); }
function shelf() { const s = $("#shelf"); s.hidden = !all.length; s.replaceChildren(el("h2", {}, "봉인한 신문"), el("ul", { class: "old" }, all.map((x) => { const d = left(x.open), due = d <= 0; return el("li", { class: due && !x.a ? "due" : "" }, el("span", {}, el("strong", {}, (x.name ? x.name + "의 " : "") + ko(x.open) + "자"), el("br"), x.a ? "채점 끝, " + mark(x.p, x.a).score + "점" : due ? "열 수 있어요!" : "D-" + d + " · " + ko(x.made) + "에 봉인"), el("div", { class: "row" }, x.a ? el("button", { type: "button", class: "btn", onclick: () => result(x) }, "다시 보기") : due ? el("button", { type: "button", class: "btn main", onclick: () => grade(x) }, "뜯기") : el("button", { type: "button", class: "btn", onclick: () => { if (confirm("아직 " + d + "일 남았어요. 그래도 미리 뜯어 볼까요? 채점은 그날 다시 할 수 있어요.")) result(x); } }, "미리 뜯기"), el("button", { type: "button", class: "btn", "aria-label": ko(x.open) + "자 버리기", onclick: () => { if (confirm("이 신문을 버릴까요? 되돌릴 수 없어요.")) { all = all.filter((y) => y !== x); store.set(KEY, all); shelf(); } } }, "버리기"))); }))); }
function grade(x) { $("#lead").textContent = "1년 동안 기다린 신문이에요. 뜯기 전에 지금의 나부터 답해 주세요."; const a = []; const go = el("button", { type: "button", class: "btn main wide", disabled: true, onclick: () => { x.a = [...a]; store.set(KEY, all); shelf(); result(x); } }, "봉인 뜯고 채점하기");
  fill($("#app"), el("div", { class: "ask" }, el("ul", { class: "chk" }, Q.map((q, k) => el("li", {}, el("span", {}, q[0] + " " + q[5]), el("div", { class: "seg", role: "radiogroup", "aria-label": q[5] }, [["네", true], ["아니요", false]].map(([t, v]) => el("label", {}, el("input", { type: "radio", name: "g" + k, onchange: () => { a[k] = v; go.disabled = Object.keys(a).length < Q.length; } }), el("span", {}, t))))))), go)); top(); }
function result(x) { const c = el("canvas"); print(c, x.p, x.open, x.name, x.a); const m = x.a && mark(x.p, x.a); $("#lead").textContent = m ? "1년 전의 내가 찍은 신문이에요." : "미리 뜯은 신문이에요. 못 본 척해 드릴게요.";
  fill($("#app"), el("div", { class: "cols" }, c, el("div", { class: "stack" }, m ? el("div", { class: "dark" }, el("p", {}, "예언 점수"), el("p", { class: "big" }, m.score + "점"), el("p", {}, Q.length + "개 중 " + m.hit + "개를 맞혔어요. " + (m.score >= 80 ? "나를 아주 잘 알고 있었네요." : m.score >= 65 ? "반은 알고 반은 놀랐네요." : "예상 밖의 한 해였어요. 그것도 뉴스죠."))) : null, m ? el("button", { type: "button", class: "btn main wide", onclick: () => share("1년 전 내가 찍은 신문을 채점했더니 " + m.score + "점, " + Q.length + "개 중 " + m.hit + "개 적중.\\n너도 1년 뒤를 예언해 봐.") }, "채점 결과 보내기") : null, el("button", { type: "button", class: "btn wide", onclick: () => savePic(c, "내일신문-" + x.open, "내 신문") }, "신문 그림 저장"), el("button", { type: "button", class: "btn wide", onclick: () => { p = []; i = 0; ask(true); top(); } }, "새 신문 만들기")))); top(); }
shelf(); const due = all.find((x) => !x.a && left(x.open) <= 0); due ? grade(due) : ask();
</script>` }));
