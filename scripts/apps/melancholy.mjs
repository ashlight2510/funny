import fs from "node:fs"; import path from "node:path";
// 오늘 마음 날씨: 점수 없는 체크인. 창밖 날씨를 고르고 작은 행동을 하면 방이 조금씩 따뜻해진다.
import { page, write, ver, AD, nextList, faqList, ROOT } from "../kit/shell.mjs";
const WX = [["sun", "맑음", "☀️"], ["cloud", "구름 조금", "🌤️"], ["gray", "잔뜩 흐림", "☁️"], ["fog", "안개", "🌫️"], ["rain", "비", "🌧️"], ["storm", "천둥번개", "⛈️"]];
const SAY = { sun: "맑은 날도 기록할 만해요. 오늘 뭐가 좋았는지 하나만 기억해 두세요.", cloud: "대체로 괜찮은데 뭔가 걸리는 날이네요. 구름이 있어도 낮은 낮이에요.", gray: "무거운 하늘이네요. 이유를 못 찾아도 괜찮아요. 흐린 날에는 원래 이유가 없을 때도 많아요.", fog: "앞이 잘 안 보이는 날이네요. 안개 속에서는 멀리 말고 바로 앞 한 걸음만 보면 돼요.", rain: "비가 오고 있군요. 그치게 하려고 애쓰지 말고, 젖지 않을 자리부터 만들어 봐요.", storm: "많이 요란한 날이네요. 지금은 버티는 것만으로 충분해요. 중요한 결정은 비가 지나간 뒤로 미뤄도 됩니다." };
const BODY = [["nosleep", "잠을 설쳤어요"], ["sleepy", "자꾸 졸려요"], ["noeat", "입맛이 없어요"], ["eat", "계속 먹게 돼요"], ["heavy", "몸이 무거워요"], ["pms", "생리 전이에요"]];
const NEED = [["quiet", "조용히 있기"], ["with", "누가 옆에 있기"], ["move", "조금 움직이기"], ["cry", "실컷 울기"], ["laugh", "피식 웃기"]];
// 행동: [글, 방에 생기는 물건]
const ACT = {
  body: { nosleep: ["오늘 밤은 잠들려고 애쓰지 말고 누워서 눈만 감기", "lamp"], sleepy: ["알람 맞추고 20분만 눈 붙이기", "blanket"], noeat: ["뜯기만 하면 되는 것 한입. 두유, 바나나, 요거트", "tea"], eat: ["먹는 나를 혼내지 않기. 물 한 잔만 곁에 두기", "tea"], heavy: ["누운 채로 발목만 천천히 열 번 돌리기", "blanket"], pms: ["배에 따뜻한 것 올리고 오늘 약속 하나 줄이기", "blanket"] },
  need: { quiet: ["알림을 한 시간만 끄기", "lamp"], with: ["아래 한 줄을 편한 사람에게 보내기", "cat"], move: ["신발만 신고 현관 앞까지 나갔다 오기", "plant"], cry: ["휴지 옆에 두고 슬픈 노래 한 곡 틀기", "lamp"], laugh: ["볼 때마다 웃는 영상 딱 하나 다시 보기", "cat"] },
  wx: { sun: ["지금 하늘 사진 한 장 찍어 두기", "plant"], cloud: ["걸리는 일을 종이에 한 줄만 적기", "plant"], gray: ["불 하나 더 켜고 창문 3분 열기", "lamp"], fog: ["다음에 할 일 딱 하나만 소리 내어 말하기", "plant"], rain: ["제일 편한 옷으로 갈아입기", "blanket"], storm: ["발바닥이 바닥에 닿는 느낌을 열까지 세기", "tea"] },
  extra: [["숨 고르기 1분 (누르면 시작돼요)", "tea", "breath"], ["따뜻한 물 한 컵 두 손으로 쥐기", "tea"], ["화분이나 창밖 초록색 하나 찾아보기", "plant"]],
};
const MSG = { quiet: "나 오늘 마음 날씨가 좀 흐려. 답장 안 해도 되고, 그냥 알고만 있어 줘.", with: "나 오늘 좀 가라앉아 있어. 시간 되면 10분만 통화할 수 있어?", move: "나 오늘 좀 처져서 그러는데 잠깐 같이 걸을래? 말은 안 해도 돼.", cry: "나 오늘 좀 울고 싶은 날이야. 해결 안 해 줘도 돼. 들어만 줘.", laugh: "나 오늘 기운이 없어. 웃긴 거 하나만 보내 줘." };
const faq = [
  ["우울증 검사인가요?", "아니요. 점수를 매기지 않고 진단도 하지 않아요. 오늘 상태에 이름을 붙이고 지금 할 수 있는 작은 행동을 고르는 페이지입니다."],
  ["언제 도움을 받는 게 좋을까요?", "가라앉은 기분이나 흥미가 없는 상태가 2주 넘게 이어지거나, 먹고 자고 일하는 게 힘들어졌다면 정신건강의학과나 가까운 정신건강복지센터에 이야기해 보세요. 죽고 싶다는 생각이 든다면 기다리지 말고 109로 전화하세요."],
  ["생리 전마다 많이 힘들어요", "매달 되풀이되고 일상이 어려울 정도라면 참을 일이 아니에요. 언제 심해지는지 달력에 적어 산부인과나 정신건강의학과에 보여 주면 상담에 도움이 됩니다."],
  ["고른 내용이 저장되나요?", "저장하지 않아요. 서버로 보내지도, 이 기기에 남기지도 않습니다. 창을 닫으면 사라져요."],
];
const call = `<a href="tel:109"><b>109</b> 자살예방 상담전화</a><a href="tel:15770199"><b>1577-0199</b> 정신건강 위기상담전화</a>`;
write("melancholy", page({
  slug: "melancholy", image: "/tools/melancholy/og.jpg", name: "오늘 마음 날씨", title: "오늘 마음 날씨 체크: 우울한 날 지금 할 수 있는 작은 행동", desc: "이유 없이 우울하고 가라앉는 날, 점수를 매기는 검사 대신 창밖 날씨로 마음을 골라 보세요. 오늘 할 수 있는 작은 행동 세 가지와 가까운 사람에게 보낼 한 줄, 1분 숨 고르기를 드려요.", cat: "LifestyleApplication", faq,
  head: `<style>
.me h1{font-size:clamp(26px,6vw,42px);margin-bottom:10px}
.me .room{border-radius:16px;overflow:hidden;border:2px solid var(--ink);background:#33505f;transition:background 1.2s}.me .room svg{display:block;width:100%;height:auto}
.me .room[data-warm="1"]{background:#5c6a62}.me .room[data-warm="2"]{background:#96805a}.me .room[data-warm="3"]{background:#d9a24c}
.me .obj{opacity:0;transform:translateY(14px);transition:opacity .7s,transform .7s}.me .obj.on{opacity:1;transform:none}
.me .sky{transition:fill 1s}.me .w{opacity:0;transition:opacity .9s}.me .w.on{opacity:1}
.me .drop{animation:me-r .9s linear infinite}@keyframes me-r{from{transform:translateY(-60px)}to{transform:translateY(60px)}}
.me .bolt{animation:me-b 4.5s steps(1) infinite}@keyframes me-b{0%,84%,92%,100%{opacity:0}85%,90%{opacity:1}}
.me .mist{animation:me-m 9s ease-in-out infinite alternate}@keyframes me-m{to{transform:translateX(38px)}}
.me .steam{animation:me-s 3s ease-in-out infinite}@keyframes me-s{50%{transform:translateY(-5px);opacity:.4}}
.me h2{font-size:23px;margin:16px 0 10px}
.me .wx{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.me .wx button{min-height:72px;border:2px solid var(--ink);border-radius:12px;background:var(--paper);font:400 17px/1.3 var(--font-play);color:var(--ink);cursor:pointer}.me .wx i{display:block;font-style:normal;font-size:25px;line-height:1.25}
.me .wx button:hover,.me .chips button:hover{background:#ffeebd}
.me .chips{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}.me .chips button{min-height:48px;padding:6px 16px;border:2px solid var(--ink);border-radius:10px;background:var(--paper);font:400 17px/1.3 var(--font-play);color:var(--ink);cursor:pointer}.me .chips button[aria-pressed=true]{background:var(--ink);color:var(--paper)}
.me .sayw{font:400 19px/1.55 var(--font-play);margin:16px 0}
.me .acts{list-style:none;padding:0;margin:0;display:grid;gap:8px}.me .acts label{display:grid;grid-template-columns:30px 1fr;gap:10px;align-items:center;min-height:60px;padding:10px 14px;border:2px solid var(--ink);border-radius:12px;background:var(--paper);cursor:pointer;font:400 17px/1.4 var(--font-play)}.me .acts input{width:26px;height:26px}.me .acts label:has(:checked){background:#d6f3ea}
.me .msg{background:#ffe27a;border-radius:16px 16px 4px 16px;padding:14px 18px;font:400 18px/1.5 var(--font-play);margin:0 0 10px}
.me .help{border:2px solid var(--ink);border-radius:14px;background:#d6f3ea;padding:16px 18px;margin:18px 0}.me .help p{margin:0 0 10px}.me .help a{display:flex;align-items:center;gap:10px;min-height:48px;padding:6px 14px;margin-top:8px;border-radius:10px;background:var(--ink);color:var(--paper);text-decoration:none}.me .help a b{font:800 20px var(--font-latin);color:var(--sun);white-space:nowrap}
.me #sos{margin-top:14px}
.me dialog{border:0;padding:0;width:100%;height:100%;max-width:none;max-height:none;background:#17384a;color:var(--paper)}.me dialog[open]{display:grid;place-content:center;justify-items:center;gap:26px;text-align:center}.me .lung{width:220px;height:220px;border-radius:50%;background:#2aa9e0;display:grid;place-items:center;font:400 26px var(--font-play);color:var(--ink);transform:scale(.55);transition:transform 4s ease-in-out}.me .lung.in{transform:scale(1)}.me .lung.out{transition-duration:6s}.me .lung span{background:var(--paper);border-radius:9px;padding:4px 14px}
</style>`,
  body: `<div class="me"><h1>오늘 마음 날씨</h1><div class="cols"><div><div class="room" id="room" data-warm="0"><svg viewBox="0 0 400 210" role="img" aria-label="창문이 있는 방"><defs><clipPath id="win"><rect x="112" y="18" width="176" height="126" rx="4"/></clipPath></defs>
<rect x="104" y="10" width="192" height="142" rx="8" fill="#fff6de"/><g clip-path="url(#win)"><rect class="sky" id="sky" x="112" y="18" width="176" height="126" fill="#8fb4c4"/><path d="M112 144v-24l22-10 20 12 26-18 30 20 24-12 30 14 24-10v28z" fill="#17384a" opacity=".55"/>
<g class="w" data-w="sun cloud"><circle cx="240" cy="54" r="21" fill="#ffb81c"/></g><g class="w" data-w="cloud gray rain storm" fill="#fffdf6"><path d="M138 74a15 15 0 0 1 4-29 21 21 0 0 1 39-3 16 16 0 0 1 5 32z"/></g><g class="w" data-w="gray rain storm" fill="#dbe3e6"><path d="M196 66a17 17 0 0 1 4-33 24 24 0 0 1 45-3 18 18 0 0 1 5 36z"/><path d="M158 48a13 13 0 0 1 4-25 19 19 0 0 1 34-2 13 13 0 0 1 4 27z"/></g>
<g class="w" data-w="rain storm" stroke="#e8f6fd" stroke-width="2.5" stroke-linecap="round">${[...Array(16)].map((_, i) => `<path class="drop" style="animation-delay:-${(i * .37 % .9).toFixed(2)}s" d="M${120 + i * 10.6} ${88 + (i * 29) % 40}l-4 13"/>`).join("")}</g><g class="w" data-w="storm"><path class="bolt" d="M214 62l-14 28h13l-9 30 28-38h-14l10-20z" fill="#ffb81c"/></g>
<g class="w" data-w="fog" fill="#fffdf6" opacity=".9">${[36, 62, 88, 114].map((y, i) => `<rect class="mist" style="animation-delay:-${i * 2.5}s" x="${70 + i * 9}" y="${y}" width="210" height="15" rx="7" opacity="${.85 - i * .1}"/>`).join("")}</g></g>
<path d="M200 14v134M108 82h184" stroke="#fff6de" stroke-width="7"/><rect x="92" y="150" width="216" height="11" rx="3" fill="#8a5a34"/><rect y="188" width="400" height="22" fill="#0e2230" opacity=".35"/>
<g class="obj" data-o="lamp"><path d="M40 188h36M58 188V104" stroke="#0e2230" stroke-width="6" stroke-linecap="round"/><path d="M34 108l12-34h24l12 34z" fill="#ffb81c"/><path d="M34 108h48l26 80H8z" fill="#ffe27a" opacity=".32"/></g>
<g class="obj" data-o="tea"><g class="steam" stroke="#fffdf6" stroke-width="3" fill="none" stroke-linecap="round"><path d="M126 126q-5-7 0-13M137 126q-5-7 0-13"/></g><path d="M116 132h30v13q0 6-6 6h-18q-6 0-6-6z" fill="#ff4b33"/><path d="M146 136q10 0 8 7t-9 4" fill="none" stroke="#ff4b33" stroke-width="4"/></g>
<g class="obj" data-o="plant"><path d="M258 134h28l-4 17h-20z" fill="#ff4b33"/><path d="M272 134q-2-22-18-26 1 20 18 26M272 134q0-28 16-34 4 24-16 34M272 134q-1-20 0-40" fill="#16b892" stroke="#0f8f70" stroke-width="2.5"/></g>
<g class="obj" data-o="blanket"><path d="M302 190q-4-44 18-52h42q20 6 20 52z" fill="#8a5a34"/><path d="M306 190q0-30 20-34h32q20 4 20 34z" fill="#16b892"/><path d="M322 157v33M342 156v34M360 157v33" stroke="#0f8f70" stroke-width="4"/></g>
<g class="obj" data-o="cat"><path d="M176 200q-4-32 24-34 28 2 26 34z" fill="#f0a04b"/><circle cx="184" cy="170" r="15" fill="#f0a04b"/><path d="M171 163l1-15 11 8zM197 163l-1-15-11 8z" fill="#f0a04b"/><path d="M177 171q3 3 6 0M187 171q3 3 6 0" stroke="#0e2230" stroke-width="2" fill="none"/><path d="M224 198q22 0 18-20" stroke="#f0a04b" stroke-width="8" fill="none" stroke-linecap="round"/></g></svg></div>
<div id="note"></div></div><div id="flow" aria-live="polite"></div></div>
<button type="button" class="btn wide" id="sos">지금 많이 힘들어요</button><div class="help" id="help" hidden><p>말로 정리되지 않아도 괜찮아요. “힘들어서 전화했어요” 한마디면 됩니다. 두 곳 모두 24시간 받아요. 지금 당장 위험하다면 <a href="tel:119" style="display:inline;padding:0;background:none;color:#8f1f10;font-weight:700">119</a>에 전화하세요.</p>${call}</div>
<dialog id="br" aria-label="1분 숨 고르기"><div class="lung" id="lung"><span id="lt">준비</span></div><p id="lc">어깨를 내리고 원을 따라 숨 쉬어요</p><button type="button" class="btn" id="bx">그만할래요</button></dialog><p id="toast" class="toast" role="status"></p></div>
${AD}
${nextList([["lazy", "🛏️ 기운만큼만", "씻기도 힘든 날, 할 일을 아주 작게 줄여요"], ["need", "💌 지금 나에게 필요한 한마디", "오늘 듣고 싶은 말을 골라 보세요"], ["rest", "📝 휴식 신청서", "쉴 이유를 적으면 고양이 부장이 승인해요"]])}
<section class="prose"><h2>이름을 붙이면 조금 멀어져요</h2><p>“나는 우울해” 대신 “오늘은 비가 오네”라고 말해 보세요. 날씨는 내가 아니라 내 위를 지나가는 것이니까요. 비가 온다고 당신이 비인 건 아니에요. 그리고 비 오는 날에 할 수 있는 일과 못 하는 일이 다른 건 당연합니다.</p></section>
<section class="prose"><h2>옆 사람이 힘들어할 때</h2><p>“힘내” 대신 “밥은 먹었어?”나 “지금 갈까, 아니면 혼자 있을래?”처럼 고를 수 있는 질문을 해 보세요. 죽고 싶다는 말을 들었다면 혼자 감당하지 말고 함께 109에 전화하세요. 가족이나 친구도 상담받을 수 있어요.</p></section>
${faqList(faq)}`,
  script: `<script type="module">
import { $, $$, el, share, copy, calm } from "${ver("/assets/kit/kit.js")}";
const WX = ${JSON.stringify(WX)}, SAY = ${JSON.stringify(SAY)}, BODY = ${JSON.stringify(BODY)}, NEED = ${JSON.stringify(NEED)}, ACT = ${JSON.stringify(ACT)}, MSG = ${JSON.stringify(MSG)};
const SKY = { sun: "#8fd6f7", cloud: "#a9dcf2", gray: "#9fb0b8", fog: "#c3ced2", rain: "#7f9aa8", storm: "#4f6674" }; let w = "", body = [], need = "";
const flow = $("#flow"), sky = (k) => { $("#sky").setAttribute("fill", SKY[k] || "#8fb4c4"); $$(".w").forEach((g) => g.classList.toggle("on", !!k && g.dataset.w.split(" ").includes(k))); };
const top = () => scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
function s1() { w = ""; body = []; need = ""; sky(""); $("#room").dataset.warm = 0; $$(".obj").forEach((o) => o.classList.remove("on")); $("#note").replaceChildren(); flow.replaceChildren(el("h2", { style: "margin-top:0" }, "지금 창밖은 어떤 날씨인가요?"), el("div", { class: "wx" }, WX.map(([k, n, i]) => el("button", { type: "button", onclick: () => { w = k; sky(k); s2(); } }, el("i", { "aria-hidden": "true" }, i), n)))); }
function s2() {
  $("#note").replaceChildren(el("p", { class: "sayw" }, SAY[w]));
  const chips = (list, on, multi) => el("div", { class: "chips" }, list.map(([k, n]) => el("button", { type: "button", "aria-pressed": "false", onclick: (e) => { const b = e.currentTarget; if (!multi) $$("button", b.parentNode).forEach((x) => x.setAttribute("aria-pressed", "false")); b.setAttribute("aria-pressed", on(k)); go.disabled = !need; } }, n)));
  const go = el("button", { type: "button", class: "btn main wide", disabled: true, onclick: s3 }, "작은 행동 세 가지 받기");
  flow.replaceChildren(el("h2", { style: "margin-top:0" }, "몸은 어때요?"), el("p", { class: "hint", style: "margin:-6px 0 10px" }, "해당되는 게 없으면 넘어가도 돼요."), chips(BODY, (k) => { body = body.includes(k) ? body.filter((x) => x !== k) : [...body, k]; return body.includes(k); }, true), el("h2", {}, "지금 뭐가 있으면 좋겠어요?"), chips(NEED, (k) => { need = k; return true; }), go, el("button", { type: "button", class: "btn wide", style: "margin-top:8px", onclick: s1 }, "날씨 다시 고르기"));
}
function s3() {
  const acts = [ACT.wx[w], body.length ? ACT.body[body[0]] : ACT.extra[0], ACT.need[need]]; const seen = new Set(), use = []; for (const a of acts) { let o = a[1]; if (seen.has(o)) o = ["lamp", "tea", "plant", "blanket", "cat"].find((x) => !seen.has(x)); seen.add(o); use.push([a[0], o, a[2] === "breath"]); }
  let n = 0; const end = el("p", { class: "sayw", role: "status" }, "순서대로 안 해도 돼요. 하나만 해도 방이 조금 밝아져요.");
  const extra = el("button", { type: "button", class: "btn wide", onclick: breathe }, "1분 숨 고르기");
  flow.replaceChildren(el("h2", { style: "margin-top:0" }, "오늘은 이 정도만"), el("ul", { class: "acts" }, use.map(([t, o, br]) => el("li", {}, el("label", {}, el("input", { type: "checkbox", onchange: (e) => { const c = e.target.checked; if (br && c) breathe(); n += c ? 1 : -1; $('.obj[data-o="' + o + '"]').classList.toggle("on", c); $("#room").dataset.warm = n; end.textContent = ["순서대로 안 해도 돼요. 하나만 해도 방이 조금 밝아져요.", "하나 했네요. 여기서 멈춰도 오늘은 충분해요.", "방에 온기가 돌아요. 비가 와도 안은 따뜻할 수 있어요.", "셋 다 했어요. 이제 정말 쉬어도 돼요."][n]; } }), el("span", {}, t))))), end, ...(body.length ? [extra] : []),
    el("h2", {}, "가까운 사람에게 보낼 한 줄"), el("p", { class: "msg" }, MSG[need]), el("div", { class: "row" }, el("button", { type: "button", class: "btn main", onclick: () => copy(MSG[need], "문장을 복사했어요. 붙여 넣어 보내세요.") }, "한 줄 복사"), el("button", { type: "button", class: "btn", onclick: s1 }, "다시 고르기")), el("button", { type: "button", class: "btn wide", style: "margin-top:8px", onclick: () => share("오늘 내 마음 날씨는 " + WX.find((x) => x[0] === w)[2] + " " + WX.find((x) => x[0] === w)[1] + ". 너는 오늘 어때?") }, "친구 마음 날씨 물어보기"));
  if (["rain", "storm", "fog", "gray"].includes(w) || need === "cry") $("#help").hidden = false; top();
}
let bt = 0; function breathe() { const d = $("#br"), L = $("#lung"); d.showModal(); let n = 0; const go = (i) => { if (!d.open) return; if (n >= 6 && !i) { $("#lt").textContent = "잘했어요"; $("#lc").textContent = "숨이 조금 길어졌으면 그걸로 됐어요"; $("#bx").textContent = "닫기"; return; } L.className = "lung " + (i ? "out" : "in"); $("#lt").textContent = i ? "내쉬고" : "들이쉬고"; $("#lc").textContent = (n + 1) + " / 6"; if (i) n++; bt = setTimeout(() => go(!i), i ? 6000 : 4000); }; $("#bx").textContent = "그만할래요"; $("#lt").textContent = "준비"; L.className = "lung"; bt = setTimeout(() => go(0), 1200); }
$("#bx").onclick = () => $("#br").close(); $("#br").addEventListener("close", () => clearTimeout(bt));
$("#sos").onclick = () => { $("#help").hidden = false; $("#help").scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" }); };
s1();
</script>` }));
// 옛 결과 하위 페이지는 본문으로 보낸다.
for (const f of ["result.html", "result/why.html", "result/impact.html"]) fs.writeFileSync(path.join(ROOT, "public/tools/melancholy", f), `<!DOCTYPE html><html lang="ko" data-ff-renewed="1"><head><meta charset="UTF-8"><title>페이지 이동 | FunnyFunny Cloud</title><meta name="robots" content="noindex"><link rel="canonical" href="https://funnyfunny.cloud/tools/melancholy/"><meta http-equiv="refresh" content="0;url=/tools/melancholy/"></head><body><p><a href="/tools/melancholy/">새 페이지로 이동하기</a></p></body></html>\n`);
