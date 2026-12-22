// 초성 퀴즈. node scripts/apps/first-letter.mjs
import { page, write, ver, AD, nextList, faqList } from "../kit/shell.mjs";
const D = {
  food: ["🍜", "음식", "떡볶이 김치찌개 삼겹살 비빔밥 된장찌개 순두부찌개 짜장면 탕수육 볶음밥 칼국수 수제비 갈비탕 삼계탕 냉면 불고기 잡채 감자전 해물파전 계란말이 콩나물국 미역국 떡국 만둣국 김치볶음밥 돈가스 카레라이스 오므라이스 샌드위치 햄버거 스파게티 샤부샤부 월남쌈 쌀국수 닭갈비 닭볶음탕 부대찌개 육개장 설렁탕 순댓국 족발 보쌈 골뱅이무침 도토리묵 약과 식혜 수정과 붕어빵 호떡 팥빙수 솜사탕"],
  animal: ["🐘", "동물", "코끼리 호랑이 다람쥐 고슴도치 너구리 고양이 강아지 토끼 거북이 원숭이 기린 하마 코뿔소 얼룩말 캥거루 코알라 펭귄 북극곰 돌고래 고래 상어 문어 오징어 해파리 불가사리 두루미 독수리 부엉이 참새 비둘기 까치 앵무새 공작새 딱따구리 개구리 두꺼비 도마뱀 카멜레온 악어 달팽이 잠자리 나비 무당벌레 장수풍뎅이 사슴벌레 메뚜기 귀뚜라미 낙타 염소 나무늘보"],
  place: ["🗺️", "나라·도시", "대한민국 미국 캐나다 멕시코 브라질 아르헨티나 칠레 페루 영국 프랑스 독일 이탈리아 스페인 포르투갈 네덜란드 벨기에 스위스 오스트리아 노르웨이 스웨덴 핀란드 덴마크 폴란드 그리스 튀르키예 이집트 모로코 케냐 남아프리카공화국 인도 네팔 태국 베트남 필리핀 인도네시아 말레이시아 싱가포르 몽골 뉴질랜드 서울 부산 대구 인천 광주 대전 울산 강릉 전주 경주 여수"],
  saying: ["📜", "사자성어", "일석이조 동문서답 유유상종 작심삼일 고진감래 새옹지마 설상가상 금상첨화 대기만성 칠전팔기 자업자득 과유불급 다다익선 이심전심 청출어람 어부지리 토사구팽 사면초가 온고지신 우공이산 형설지공 죽마고우 결초보은 역지사지 임기응변 자화자찬 적반하장 전화위복 조삼모사 천고마비 풍전등화 화룡점정 근묵자흑 군계일학 마이동풍 무용지물 백전백승 십중팔구 아전인수 오비이락"],
  thing: ["🧺", "집 안 물건", "냉장고 세탁기 전자레인지 청소기 선풍기 에어컨 텔레비전 리모컨 충전기 이어폰 노트북 키보드 마우스 책상 의자 소파 침대 베개 이불 옷장 서랍 거울 칫솔 치약 수건 비누 샴푸 휴지 숟가락 젓가락 냄비 프라이팬 도마 국자 주전자 컵 접시 쓰레기통 빗자루 우산 신발장 슬리퍼 손톱깎이 가위 테이프 볼펜 지우개 달력 액자 화분"],
};
const cats = Object.entries(D).map(([id, [icon, name, s]]) => ({ id, icon, name, w: s.split(" ") })), total = cats.reduce((a, c) => a + c.w.length, 0);
for (const c of cats) if (new Set(c.w).size !== c.w.length) throw Error("겹침 " + c.name);
const faq = [
  ["답이 여러 개면 어떻게 돼요?", "초성이 같은 다른 단어를 적어도, 이 주제의 문제에 들어 있는 단어면 맞은 것으로 해 드려요. 여기 없는 단어는 정답으로 보지 못해요."],
  ["된소리도 그대로 나와요?", "네. 떡볶이는 ㄸㅂㅇ처럼 쌍자음을 그대로 보여 줘요."],
  ["수업이나 모임에서 쓸 수 있나요?", "진행자 모드로 바꾸면 답을 적지 않고 큰 글씨로 문제를 보여 주고, 버튼을 누르면 답이 열려요."],
];
const css = `<link rel="stylesheet" href="${ver("/assets/party/party.css")}" /><style>
#board{border:2px solid var(--ink);border-radius:16px;background:#16b892;padding:16px;display:grid;gap:14px}#info{display:flex;justify-content:space-between;font:700 18px var(--font-latin)}#tiles{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-content:center;min-height:128px}#tiles span{display:grid;place-items:center;width:var(--z);height:var(--z);background:var(--paper-2);border:2px solid var(--ink);border-radius:12px;font:400 calc(var(--z)*.62)/1 var(--font-display);transition:transform .25s}#tiles .o{background:var(--sun)}#tiles.ok span{animation:pt-pop .35s}#board .bar{background:rgba(14,34,48,.25)}#board .bar i{background:var(--paper-2);transition:width .1s linear}
#ans{display:grid;grid-template-columns:1fr auto;gap:8px}#ans input{min-height:56px;border:2px solid var(--ink);border-radius:12px;padding:0 14px;font:400 22px var(--font-play);background:var(--paper-2);color:var(--ink);min-width:0;width:100%}
#miss{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:6px 16px}
</style>`;
const seg = (name, o) => `<div class="seg">${o.map(([v, l], i) => `<label><input type="radio" name="${name}" value="${v}"${i ? "" : " checked"}><span>${l}</span></label>`).join("")}</div>`;
const body = `<div class="head"><div><h1>초성 퀴즈</h1><p>첫소리만 보고 단어를 맞혀 보세요.</p></div><button type="button" id="mute"></button></div>
<div class="cols"><div class="stack"><div id="board"><div id="info"><span id="cat">🍜 음식</span><span id="st">0 / 10</span></div><div class="bar"><i id="tb" style="width:100%"></i></div><div id="tiles"></div></div>
<button type="button" id="go" class="btn main huge wide">시작하기</button>
<form id="ans" autocomplete="off" hidden><label class="sr" for="in">정답</label><input id="in" placeholder="정답 적기" enterkeyhint="done" disabled><button class="btn main" id="ok" disabled>확인</button></form>
<div class="row" id="hl" hidden><button type="button" id="hint" class="btn" disabled>글자 하나 열기</button><button type="button" id="skip" class="btn" disabled>모르겠어요</button></div></div>
<div><div id="res" class="stack" hidden aria-live="polite" style="margin-bottom:22px"><div class="dark"><p style="margin:0">열 문제 점수</p><p class="big" id="sc"></p><p id="sl" style="margin:0"></p></div><div id="mb"><h3>놓친 단어</h3><ul id="miss"></ul></div><button type="button" id="share" class="btn wide">친구에게 같은 문제 보내기</button></div>
<div class="stack"><fieldset class="f"><legend>주제</legend>${seg("c", cats.map((c) => [c.id, c.icon + " " + c.name]))}</fieldset><fieldset class="f"><legend>방식</legend>${seg("m", [["solo", "혼자 풀기"], ["host", "진행자 모드"]])}</fieldset><p class="hint" id="bs" style="margin:0"></p></div></div></div>
${AD}
<section class="prose"><h2>점수는 이렇게 매겨요</h2><p>한 문제에 20초예요. 맞히면 100점에 남은 시간만큼 최대 50점을 더하고, 글자를 하나 열 때마다 30점이 줄어요. 열 문제를 모두 바로 맞히면 1,500점에 가까워져요. 문제는 다섯 주제에 모두 ${total}개 들어 있어요.</p></section>
${nextList([["spelling-test", "🥚 맞춤법 테스트", "헷갈리는 맞춤법을 풀면 알이 깨져요"], ["charade-word", "🙆 몸으로 말해요", "이마에 대고 맞히는 스피드 퀴즈"], ["color-random", "🎨 색감 테스트", "하나만 다른 색을 찾아요"]])}
${faqList(faq)}`;
const js = `<script type="module">
import { $, el, share, store } from "/assets/kit/kit.js"; import { rint, beep, win, buzz, muteBtn } from "${ver("/assets/party/party.js")}"; muteBtn("#mute");
const CATS = ${JSON.stringify(cats)}, CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"; export const cho = (w) => [...w].map((c) => { const k = c.charCodeAt(0) - 0xac00; return k >= 0 && k < 11172 ? CHO[Math.floor(k / 588)] : c; }).join("");
let Q = [], i = 0, score = 0, open = new Set(), end = 0, tk, st = "idle", miss = [], seed = 0, C = CATS[0]; const TIME = 20, KEY = "ff-chosung-best"; window.__cho = { cho, get w() { return Q[i]; } };
const rng = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pickQ = (list, seed) => { const r = rng(seed), a = [...list]; for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a.slice(0, 10); };
const tiles = (w, all) => { const t = $("#tiles"); t.style.setProperty("--z", (w.length > 5 ? 46 : w.length > 4 ? 56 : 68) + "px"); t.className = all ? "ok" : ""; const c = cho(w); t.replaceChildren(...[...w].map((x, k) => el("span", { class: all || open.has(k) ? "o" : "" }, all || open.has(k) ? x : c[k]))); };
const host = () => $("input[name=m]:checked").value === "host", able = (v) => { for (const s of ["#in", "#ok", "#hint", "#skip"]) $(s).disabled = !v; };
function begin(s) { C = CATS.find((c) => c.id === $("input[name=c]:checked").value); seed = s ?? rint(1e9); Q = pickQ(C.w, seed); i = 0; score = 0; miss = []; $("#res").hidden = true; $("#cat").textContent = C.icon + " " + C.name; $("#ans").hidden = host(); $("#hl").hidden = false; $("#go").hidden = true; $("#skip").textContent = host() ? "정답 열기" : "모르겠어요"; show(); $("#board").scrollIntoView({ block: "center" }); }
function show() { open = new Set(); st = "ask"; $("#st").textContent = i + 1 + " / 10"; tiles(Q[i]); able(true); $("#in").value = ""; if (!host()) $("#in").focus({ preventScroll: true }); end = performance.now() + TIME * 1000; clearInterval(tk); $("#tb").style.width = "100%"; if (!host()) tk = setInterval(() => { const r = Math.max(0, end - performance.now()); $("#tb").style.width = r / TIME / 10 + "%"; if (!r) done(false); }, 100); }
function done(ok) { if (st !== "ask") return; st = "rest"; clearInterval(tk); $("#ok").disabled = $("#hint").disabled = true; tiles(Q[i], true); if (ok) { const l = Math.max(0, end - performance.now()) / 1000; score += Math.max(10, Math.round(100 + l / TIME * 50 - open.size * 30)); win(); } else if (!host()) { miss.push(Q[i]); buzz(); } if (host()) { $("#skip").textContent = "다음 문제"; return; } $("#skip").disabled = true; setTimeout(step, ok ? 850 : 1500); }
function step() { i++; if (i < Q.length) return show(); st = "idle"; able(false); $("#ans").hidden = $("#hl").hidden = true; $("#go").hidden = false; $("#skip").textContent = "모르겠어요"; if (host()) { tiles("끝났어요", true); return; } const b = store.get(KEY, {}) || {}, old = b[C.id] || 0; if (score > old) { b[C.id] = score; store.set(KEY, b); } $("#sc").textContent = score.toLocaleString() + "점"; $("#sl").textContent = 10 - miss.length + "문제 맞혔어요." + (score > old && old ? " 최고 기록이에요!" : old ? " 내 최고 기록 " + old.toLocaleString() + "점" : ""); $("#mb").hidden = !miss.length; $("#miss").replaceChildren(...miss.map((m) => el("li", {}, cho(m) + " " + m))); $("#res").hidden = false; $("#in").blur(); $("#go").textContent = "새 문제로 다시"; $("#res").scrollIntoView({ block: "center" }); }
$("#ans").onsubmit = (e) => { e.preventDefault(); if (st !== "ask") return; const v = $("#in").value.replace(/\\s/g, ""); if (!v) return; if (v === Q[i] || (cho(v) === cho(Q[i]) && C.w.includes(v))) { done(true); } else { beep(200, .15); $("#in").select(); $("#tiles").animate?.([{ transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "none" }], 180); } };
$("#hint").onclick = () => { if (st !== "ask") return; const left = [...Q[i]].map((_, k) => k).filter((k) => !open.has(k)); if (left.length <= 1) return done(false); open.add(left[rint(left.length)]); tiles(Q[i]); beep(500, .08); if (!host()) $("#in").focus({ preventScroll: true }); };
$("#skip").onclick = () => { if (host() && st === "rest") { $("#skip").textContent = "정답 열기"; return step(); } done(false); }; $("#go").onclick = () => begin();
$("#share").onclick = () => share("초성 퀴즈 " + C.name + " " + score + "점! 같은 문제로 붙어 볼래?", location.origin + location.pathname + "?c=" + C.id + "&s=" + seed);
const p = new URLSearchParams(location.search), pc = CATS.find((c) => c.id === p.get("c")); if (pc) { $(\`input[name=c][value="\${pc.id}"]\`).checked = true; $("#cat").textContent = pc.icon + " " + pc.name; } tiles("초성퀴즈"); const ps = p.get("s"); if (pc && /^\\d{1,10}$/.test(ps || "")) { $("#go").textContent = "친구가 보낸 문제 풀기"; $("#go").onclick = () => { begin(+ps); $("#go").onclick = () => begin(); }; } const b0 = Object.values(store.get(KEY, {}) || {}); if (b0.length) $("#bs").textContent = "내 최고 점수 " + Math.max(...b0).toLocaleString() + "점";
</script>`;
write("first-letter", page({ slug: "first-letter", name: "초성 퀴즈", cat: "GameApplication", title: `초성 퀴즈 ${total}문제 | 음식·동물·나라·사자성어 맞히기`, desc: `ㄸㅂㅇ가 뭘까요? 첫소리만 보고 음식, 동물, 나라, 사자성어, 물건 이름을 맞히는 무료 초성 퀴즈 ${total}문제입니다. 친구에게 같은 문제를 보내고, 수업용 진행자 모드로도 쓸 수 있어요.`, faq, head: css, body, script: js }));
console.log("built first-letter", total);
