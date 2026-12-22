import fs from "node:fs"; import path from "node:path";
// 휴식 신청서: 사유를 고르고 결재를 올리면 도장이 찍히고, 시간과 장소에 맞는 쉬는 법이 나온다.
import { page, write, ver, AD, nextList, faqList, ROOT } from "../kit/shell.mjs";
// [사유, 묶음]
export const WHY = [["같은 줄을 세 번째 읽는 중", "head"], ["눈이 뻑뻑하고 화면이 두 겹", "eye"], ["어깨가 귀까지 올라와 있음", "body"], ["“네네”가 자동으로 나옴", "people"], ["별일 아닌 말에 울컥함", "heart"], ["냉장고를 열고 왜 열었는지 모름", "head"], ["점심 먹고 아직도 안 움직임", "body"], ["알림 소리에 심장이 철렁", "people"], ["좋아하던 것도 시큰둥", "heart"], ["모니터에 코가 닿기 직전", "eye"]];
export const TIMES = [["5", "5분"], ["15", "15분"], ["30", "30분"], ["half", "반나절"], ["day", "하루"]];
// 시간 묶음(s 5·15분, m 30분, l 반나절·하루) × 장소(in 자리, out 밖, home 집)
export const PLAN = {
  eye: { n: "눈 휴식", s: { in: "창밖에서 제일 먼 간판을 찾아 읽기. 다음은 눈 감고 노래 한 곡", out: "하늘 색이 몇 가지인지 세면서 건물 한 바퀴", home: "불 끄고 눈 위에 따뜻한 수건 올리기" }, m: { in: "화면 끄고 종이에만 낙서하며 앉아 있기", out: "휴대폰은 주머니에, 나무 다섯 그루 찾기", home: "커튼 치고 소리만 듣기. 라디오나 좋아하는 목소리" }, l: { in: "오늘 남은 일 중 화면 없는 일만 골라 하기", out: "글자가 적은 곳으로. 공원, 강가, 시장", home: "화면 없이 하기 좋은 것 하나. 요리, 목욕, 낮잠" } },
  body: { n: "몸 휴식", s: { in: "일어나서 기지개 세 번, 어깨 뒤로 열 번", out: "계단으로 한 층만 내려갔다 오기", home: "바닥에 대자로 눕기. 등이 닿는 느낌만 보기" }, m: { in: "의자에서 일어나 물 뜨러 제일 먼 곳까지", out: "노래 여섯 곡만큼 천천히 걷기", home: "따뜻한 물로 씻고 양말 갈아 신기" }, l: { in: "앉아서 할 일을 반으로 줄이고 50분마다 일어나기", out: "가 본 적 없는 동네를 한 시간만 걷기", home: "알람 끄고 낮잠, 일어나면 뜨거운 국물" } },
  head: { n: "머리 휴식", s: { in: "머릿속 할 일을 종이에 전부 쏟고 뒤집어 두기", out: "목적지 없이 걷다가 처음 본 가게에서 돌아오기", home: "설거지 하나만. 손이 바쁘면 머리가 쉬어요" }, m: { in: "정하는 일 말고 단순한 정리만 하기", out: "늘 가던 길 말고 옆길로 돌아오기", home: "아는 결말의 드라마 한 편 다시 보기" }, l: { in: "오늘 결정할 것은 하나만 남기고 전부 내일로", out: "버스 타고 종점까지. 생각은 창밖에 맡기기", home: "계획 없는 날로 정하기. 메뉴만 미리 골라 두기" } },
  people: { n: "사람 휴식", s: { in: "알림 끄고 이어폰만 끼기. 노래는 안 틀어도 돼요", out: "혼자 나가서 아무에게도 말하지 않고 돌아오기", home: "휴대폰을 다른 방에 두고 오기" }, m: { in: "메신저를 ‘자리 비움’으로 바꾸고 혼자 할 일 하기", out: "혼자 앉기 좋은 카페 구석에서 음료 한 잔", home: "답장은 저녁에 몰아서. 지금은 이불 속" }, l: { in: "회의 없는 시간을 달력에 ‘바쁨’으로 막아 두기", out: "혼자 영화 한 편. 팝콘은 큰 걸로", home: "오늘은 약속도 통화도 없는 날로 알리기" } },
  heart: { n: "마음 휴식", s: { in: "지금 기분을 한 단어로 적기. 고치지 않고 두기", out: "숨을 길게 내쉬며 골목 끝까지 걷기", home: "좋아하는 컵에 따뜻한 것 한 잔" }, m: { in: "편한 사람에게 “오늘 좀 그래” 한 줄 보내기", out: "좋아하는 간식을 사서 벤치에 앉아 먹기", home: "울고 싶으면 울기. 끝나면 세수하고 물 마시기" }, l: { in: "꼭 해야 할 것 하나만 하고 일찍 나오기", out: "마음 편한 사람과 밥 한 끼. 말은 적어도 돼요", home: "잘 먹고 일찍 자기. 해결은 내일의 내가" } },
};
export const BOSS = [["미래의 나", "내일 고마워할게요."], ["고양이 부장", "본인은 하루 열네 시간 잡니다."], ["할머니", "밥은 먹고 쉬어라."], ["퇴사한 선배", "그때 쉬었어야 했어."]];
export function plan(idx, t, WHY) { const c = {}; idx.forEach((i) => { const k = WHY[i][1]; c[k] = (c[k] || 0) + 1; }); return Object.keys(c).sort((a, b) => c[b] - c[a]).slice(0, 2); }
const faq = [
  ["쉬어도 되는지 판단해 주는 건가요?", "사유가 하나라도 있으면 승인됩니다. 쉬어도 될지 재는 검사가 아니라 어떻게 쉴지 정해 주는 도구예요. 사유는 재미로 고른 것이라 건강 상태를 진단하지 않습니다."],
  ["실제 회사에 낼 수 있나요?", "아니요. 고양이 부장이 결재한 문서라 효력이 없어요. 실제 연차는 회사 절차로 신청하고, 남은 연차 수당이 궁금하면 연차수당 계산기를 써 보세요."],
  ["타이머를 켜고 화면을 꺼도 되나요?", "끝나는 시각을 기준으로 계산해서 다시 켜면 남은 시간이 맞게 보여요. 다만 화면이 꺼져 있으면 끝나는 소리가 울리지 않을 수 있습니다."],
];
write("rest", page({
  slug: "rest", image: "/tools/rest/og.jpg", name: "휴식 신청서", title: "이 정도면 쉬어야 할까? 휴식 신청서 쓰고 결재받기", desc: "쉬어도 되나 눈치 보일 때 휴식 신청서를 써 보세요. 사유와 시간, 장소를 고르면 고양이 부장이 도장을 찍고, 눈·몸·머리·사람·마음 중 지금 필요한 쉬는 법과 타이머를 드려요.", cat: "LifestyleApplication", faq,
  head: `<style>
.rs h1{font-size:clamp(26px,6vw,42px);margin-bottom:12px}
.rs .doc{position:relative;background:#fffdf6;border:2px solid var(--ink);padding:20px 16px 22px;border-radius:4px}
.rs .doc header{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;border-bottom:3px double var(--ink);padding-bottom:12px;margin-bottom:14px}.rs .doc header h2{font-size:28px;margin:0;letter-spacing:.12em}.rs .doc header p{margin:2px 0 0;font-size:14px}
.rs .sign{display:grid;grid-template-columns:24px 78px;border:1.5px solid var(--ink);flex:none;height:88px}.rs .sign span{display:grid;place-items:center;border-right:1.5px solid var(--ink);font:400 14px/1.4 var(--font-play);writing-mode:vertical-rl;letter-spacing:.3em}.rs .sign div{position:relative}
.rs .why{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:7px}.rs .why label{position:relative}.rs .why input{position:absolute;inset:0;width:100%;height:100%;opacity:0;margin:0;cursor:pointer}.rs .why span{display:flex;align-items:center;min-height:52px;height:100%;padding:5px 10px;border:1.5px solid var(--ink);border-radius:8px;font-size:15px;line-height:1.35;background:var(--paper)}.rs .why input:checked+span{background:var(--ink);color:var(--paper)}.rs .why input:focus-visible+span{outline:3px solid var(--sun);outline-offset:2px}
.rs .part{margin-top:16px}.rs .part .seg span{padding:4px 10px}.rs .part .seg{gap:6px}
.rs .sign .stamp{position:absolute;inset:4px;display:grid;place-items:center;border:4px solid #c8281a;border-radius:50%;color:#c8281a;font:400 22px/1 var(--font-display);transform:rotate(-12deg);animation:rs-s .45s cubic-bezier(.2,1.6,.4,1) both;text-align:center}
@keyframes rs-s{from{transform:rotate(8deg) scale(3.2);opacity:0}}
.rs .facts{margin:0 0 14px;display:grid;gap:0}.rs .facts div{display:grid;grid-template-columns:76px 1fr;gap:10px;padding:9px 0;border-bottom:1px solid var(--line)}.rs .facts dt{font:400 16px/1.6 var(--font-play)}.rs .facts dd{margin:0}
.rs .do{background:var(--mint);border-radius:12px;padding:16px 18px}.rs .do h3{font-size:16px}.rs .do p{margin:0;font:400 20px/1.45 var(--font-play)}
.rs .do.b{background:#cfeefb}
.rs .clock{display:flex;align-items:center;gap:16px;background:var(--ink);color:var(--paper);border-radius:12px;padding:14px 18px}.rs .clock b{font:800 40px/1 var(--font-latin);color:var(--sun);font-variant-numeric:tabular-nums;flex:1}
.rs .help{padding:14px 16px;border-radius:12px;background:#d6f3ea}.rs a[href^=tel]{white-space:nowrap;color:#8f1f10;font-weight:700}
@media(min-width:820px){.rs .doc{padding:28px 30px 30px}}
</style>`,
  body: `<div class="rs"><h1>이 정도면 쉬어야 할까?</h1><div class="cols"><form class="doc" id="doc"><header><div><h2>휴식 신청서</h2><p id="no"></p></div><div class="sign"><span>결재</span><div id="stamp"></div></div></header>
<div id="form"><fieldset><legend class="lab">사유 (있는 대로)</legend><div class="why">${WHY.map((w, i) => `<label><input type="checkbox" name="why" value="${i}"><span>${w[0]}</span></label>`).join("")}</div></fieldset>
<fieldset class="part"><legend class="lab">낼 수 있는 시간</legend><div class="seg">${TIMES.map(([v, l], i) => `<label><input type="radio" name="t" value="${v}"${i === 1 ? " checked" : ""}><span>${l}</span></label>`).join("")}</div></fieldset>
<fieldset class="part"><legend class="lab">지금 있는 곳</legend><div class="seg">${[["in", "자리를 못 비움"], ["out", "나갈 수 있음"], ["home", "집"]].map(([v, l], i) => `<label><input type="radio" name="p" value="${v}"${i ? "" : " checked"}><span>${l}</span></label>`).join("")}</div></fieldset>
<button class="btn main huge wide part" type="submit">결재 올리기</button></div><div id="done" hidden></div></form>
<div class="stack" id="out"><p>사유가 하나라도 있으면 결재가 납니다. 쉬는 시간과 장소에 맞는 쉬는 법을 문서로 받아 보세요.</p><p>결재자는 매번 바뀌어요. 고양이 부장이 나오면 운이 좋은 날입니다.</p></div></div><p id="toast" class="toast" role="status"></p></div>
${AD}
${nextList([["annual-leave", "📅 연차수당 계산기", "못 쓴 연차가 얼마인지 확인해요"], ["lazy", "🛏️ 기운만큼만", "남은 기운에 맞춰 할 일을 줄여요"], ["melancholy", "🪟 오늘 마음 날씨", "창밖 날씨를 고르면 작은 행동 세 가지가 나와요"]])}
<section class="prose"><h2>쉬었는데 왜 그대로일까</h2><p>지친 곳과 쉬는 곳이 어긋나면 그래요. 온종일 화면을 본 눈은 영상을 봐도 쉬지 못하고, 사람에게 지친 날은 반가운 약속도 일이 돼요. 그래서 이 신청서는 사유를 눈, 몸, 머리, 사람, 마음으로 나눠 가장 많이 고른 쪽부터 쉬게 합니다.</p></section>
<section><h2>15분 안에 쉬는 법 모음</h2><div class="scroll"><table><thead><tr><th scope="col">지친 곳</th><th scope="col">자리에서</th><th scope="col">밖에서</th></tr></thead><tbody>${Object.values(PLAN).map((p) => `<tr><th scope="row">${p.n}</th><td>${p.s.in}</td><td>${p.s.out}</td></tr>`).join("")}</tbody></table></div></section>
${faqList(faq)}`,
  script: `<script type="module">
import { $, $$, el, share, toast, calm, today } from "${ver("/assets/kit/kit.js")}";
const WHY = ${JSON.stringify(WHY)}, PLAN = ${JSON.stringify(PLAN)}, BOSS = ${JSON.stringify(BOSS)}, TL = ${JSON.stringify(Object.fromEntries(TIMES))}, PL = { in: "자리", out: "밖", home: "집" };
${plan}
let iv = 0; const no = "제 " + today().slice(0, 4) + "-" + today().slice(5).replace("-", "") + "호"; $("#no").textContent = no + " · " + new Date().toLocaleDateString("ko-KR", { month: "long", day: "numeric", weekday: "short" });
$("#doc").onsubmit = (e) => {
  e.preventDefault(); const f = new FormData(e.target), idx = f.getAll("why").map(Number), t = f.get("t"), p = f.get("p"), k = t === "30" ? "m" : t === "5" || t === "15" ? "s" : "l", boss = BOSS[Math.random() * BOSS.length | 0];
  $("#stamp").replaceChildren(el("div", { class: "stamp" }, idx.length ? "승인" : "보류")); $("#form").hidden = true; $("#done").hidden = false;
  if (!idx.length) { $("#done").replaceChildren(el("p", {}, "사유란이 비어 있네요. 지금 멀쩡하다는 뜻이라면 축하해요. 멀쩡할 때 쉬는 것도 좋은 이유입니다."), el("p", {}, "그래도 쉬고 싶다면 ‘그냥’이라고 치고 물 한 잔 마시고 오세요."), el("button", { type: "button", class: "btn main wide", onclick: back }, "사유 다시 쓰기")); $("#out").replaceChildren(); return; }
  const g = plan(idx, t, WHY), a = PLAN[g[0]], b = g[1] && PLAN[g[1]], many = idx.length >= 7, heart = WHY.filter((w, i) => w[1] === "heart" && idx.includes(i)).length === 2, main = WHY[idx.find((i) => WHY[i][1] === g[0])][0];
  const row = (x, y) => el("div", {}, el("dt", {}, x), el("dd", {}, y));
  $("#done").replaceChildren(...[el("dl", { class: "facts" }, row("사유", idx.slice(0, 3).map((i) => WHY[i][0]).join(", ") + (idx.length > 3 ? " 외 " + (idx.length - 3) + "건" : "")), row("기간", TL[t] + ", " + PL[p] + "에서"), row("종류", a.n + (b ? " + " + b.n : "")), row("결재자", boss[0] + ". “" + boss[1] + "”")), many ? el("p", { class: "warn" }, "특별 조건: 사유가 " + idx.length + "건이라 오늘 저녁 일정 하나를 같이 취소합니다.") : null, el("button", { type: "button", class: "btn wide", onclick: back }, "새 신청서 쓰기")].filter(Boolean));
  const min = { 5: 5, 15: 15, 30: 30 }[t], num = min && el("b", {}, min + ":00"), start = min && el("button", { type: "button", class: "btn main", onclick: () => run(min, num, start) }, "휴식 시작");
  $("#out").replaceChildren(...[el("div", { class: "do" }, el("h3", {}, "먼저, " + a.n), el("p", {}, a[k][p])), b ? el("div", { class: "do b" }, el("h3", {}, "시간이 남으면, " + b.n), el("p", {}, b[k][p])) : null, min ? el("div", { class: "clock" }, num, start) : null,
    many || heart ? el("p", { class: "help" }, "쉬어도 나아지지 않는 날이 2주 넘게 이어지면 병원이나 상담을 받아 보는 게 좋아요. 마음이 위태로우면 ", el("a", { href: "tel:109" }, "109"), "(자살예방 상담전화)나 ", el("a", { href: "tel:15770199" }, "1577-0199"), "(정신건강 위기상담전화)에 지금 전화해도 돼요.") : null,
    el("button", { type: "button", class: "btn main wide", onclick: () => share("[휴식 신청서] 승인됨\\n사유: " + main + "\\n기간: " + TL[t] + "\\n결재자: " + boss[0] + "\\n너도 결재 올려.") }, "승인 문서 보내기"), el("button", { type: "button", class: "btn wide", onclick: () => save(main, TL[t], a.n, boss) }, "문서 그림으로 저장")].filter(Boolean));
  scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
};
function back() { clearInterval(iv); $("#form").hidden = false; $("#done").hidden = true; $("#stamp").replaceChildren(); $("#out").replaceChildren(el("p", {}, "사유가 하나라도 있으면 결재가 납니다.")); }
function run(min, num, btn) {
  if (btn.dataset.on) { clearInterval(iv); btn.dataset.on = ""; btn.textContent = "휴식 시작"; num.textContent = min + ":00"; return; }
  let ac; try { ac = new AudioContext(); } catch {} const end = Date.now() + min * 6e4; btn.dataset.on = "1"; btn.textContent = "그만하기"; clearInterval(iv);
  iv = setInterval(() => { const s = Math.max(0, Math.ceil((end - Date.now()) / 1000)); num.textContent = Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); if (!s) { clearInterval(iv); btn.dataset.on = ""; btn.textContent = "한 번 더"; toast("휴식이 끝났어요. 천천히 돌아오세요."); if (ac) [523, 659, 784].forEach((h, i) => { const o = ac.createOscillator(), g = ac.createGain(), at = ac.currentTime + i * .22; o.frequency.value = h; g.gain.setValueAtTime(.12, at); g.gain.exponentialRampToValueAtTime(.001, at + .6); o.connect(g).connect(ac.destination); o.start(at); o.stop(at + .6); }); } }, 250);
}
async function save(why, time, kind, boss) {
  await Promise.all(['40px "Black Han Sans"', '40px "Jua"'].map((x) => document.fonts.load(x, "휴식 신청서승인결재사유기간종류자" + why + time + kind + boss.join("")))).catch(() => {});
  const c = Object.assign(document.createElement("canvas"), { width: 900, height: 1100 }), g = c.getContext("2d"), J = 'px "Jua",sans-serif', D = 'px "Black Han Sans",sans-serif', tx = (s, x, y, f, col = "#0e2230", al = "left", mw) => { g.font = f; g.fillStyle = col; g.textAlign = al; g.fillText(s, x, y, mw); };
  g.fillStyle = "#ffb81c"; g.fillRect(0, 0, 900, 1100); g.fillStyle = "#fffdf6"; g.fillRect(50, 50, 800, 1000); g.strokeStyle = "#0e2230"; g.lineWidth = 4; g.strokeRect(50, 50, 800, 1000);
  tx("휴식 신청서", 100, 170, 82 + D); tx(no, 100, 225, 30 + J, "#4f4638"); g.lineWidth = 3; g.strokeRect(630, 90, 170, 170); g.beginPath(); g.moveTo(90, 300); g.lineTo(810, 300); g.moveTo(90, 308); g.lineTo(810, 308); g.stroke();
  [["사유", why], ["기간", time], ["종류", kind], ["결재자", boss[0]]].forEach(([a, b], i) => { const y = 400 + i * 120; tx(a, 100, y, 38 + J, "#4f4638"); tx(b, 250, y, 46 + J, "#0e2230", "left", 550); g.lineWidth = 1.5; g.beginPath(); g.moveTo(100, y + 45); g.lineTo(800, y + 45); g.stroke(); });
  tx("“" + boss[1] + "”", 450, 890, 40 + J, "#0e2230", "center", 680); tx("위와 같이 휴식을 승인합니다. 효력은 마음속에만 있어요.", 450, 960, 28 + J, "#4f4638", "center"); tx("funnyfunny.cloud/tools/rest", 450, 1010, 26 + J, "#4f4638", "center");
  g.save(); g.translate(715, 175); g.rotate(-.2); g.strokeStyle = "#c8281a"; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 76, 0, 7); g.stroke(); tx("승인", 0, 22, 62 + D, "#c8281a", "center"); g.restore();
  el("a", { href: c.toDataURL("image/png"), download: "휴식-신청서.png" }).click(); toast("신청서 그림을 저장했어요.");
}
</script>` }));
// 옛 결과 하위 페이지는 본문으로 보낸다.
for (const f of ["result.html", "result/why.html", "result/impact.html"]) fs.writeFileSync(path.join(ROOT, "public/tools/rest", f), `<!DOCTYPE html><html lang="ko" data-ff-renewed="1"><head><meta charset="UTF-8"><title>페이지 이동 | FunnyFunny Cloud</title><meta name="robots" content="noindex"><link rel="canonical" href="https://funnyfunny.cloud/tools/rest/"><meta http-equiv="refresh" content="0;url=/tools/rest/"></head><body><p><a href="/tools/rest/">새 페이지로 이동하기</a></p></body></html>\n`);
