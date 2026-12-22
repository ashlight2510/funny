import fs from "node:fs"; import path from "node:path";
// 기운만큼만: 남은 기운을 밀면 할 일이 그만큼 작아진다.
import { page, write, ver, AD, nextList, faqList, ROOT } from "../kit/shell.mjs";
export const LV = [[5, "이불과 한 몸", "오늘은 버틴 것도 한 일이에요."], [20, "눈만 떴음", "손이 닿는 것만 해도 충분해요."], [40, "앉아는 있음", "하나만 하고 다시 누워도 돼요."], [70, "움직일 만함", "기운 있을 때 내일 것을 조금 당겨 둘까요?"], [100, "웬일로 쌩쌩", "다 하지 말고 딱 세 개만. 내일도 써야 하니까요."]];
// 각 할 일: 5% 20% 40% 70% 100%
export const JOBS = [
  ["씻기", "🚿", ["물티슈로 얼굴만 닦기", "세수하고 양치만 하기", "머리는 두고 몸만 씻기", "머리까지 감고 드라이는 대충", "다 씻고 수건까지 빨래통에"]],
  ["밥 먹기", "🍚", ["바나나나 두유, 뜯기만 하면 되는 것", "즉석밥에 김, 끝", "냉동식품 하나 데우기", "계란 두 개 굽고 밥이랑 먹기", "국 하나 끓여서 두 끼로 나누기"]],
  ["설거지", "🍽️", ["그릇에 물만 받아 두기", "내일 쓸 컵 하나만 씻기", "수저랑 컵만 씻기", "그릇 다 씻고 냄비는 불려 두기", "냄비까지 씻고 싱크대 닦기"]],
  ["빨래", "🧺", ["내일 입을 옷이 있는지만 보기", "바닥의 옷을 한곳에 모으기", "세탁기 돌리고 알람 맞추기", "널기까지만. 개는 건 다음에", "개서 서랍에 넣기"]],
  ["방 치우기", "🧹", ["침대 위 물건만 옆으로 밀기", "컵과 쓰레기만 들고 나오기", "책상 위 한 뼘만 비우기", "바닥만 치우고 청소기 한 번", "청소기 돌리고 이불 털기"]],
  ["답장하기", "💬", ["“확인했어. 내일 답할게!” 한 줄", "제일 급한 한 명에게만 답하기", "세 명에게 짧게 답하기", "밀린 것 다 읽고 급한 것부터", "미뤄 둔 전화 한 통까지"]],
  ["운동", "🏃", ["누운 채로 발목 돌리기 10번", "이불 위에서 기지개 세 번", "제자리에서 노래 한 곡만큼 걷기", "동네 한 바퀴, 15분", "평소 하던 운동의 70%만"]],
  ["공부·업무", "📚", ["파일만 열어 두고 닫지 않기", "할 일 첫 줄만 적기", "제일 쉬운 것 10분 하기", "25분 하고 5분 쉬기, 두 번", "제일 싫은 것부터 50분"]],
  ["서류·예약", "📄", ["필요한 것 이름만 메모하기", "사이트 주소를 찾아 저장하기", "빈칸 반만 채우고 저장하기", "신청 버튼까지 누르기", "신청하고 다음 날짜도 달력에"]],
  ["장보기", "🛒", ["없는 것 하나만 메모", "앱 장바구니에 담아만 두기", "편의점에서 내일 아침거리만", "세 가지만 사서 바로 돌아오기", "사흘 치 장보고 정리하기"]],
];
const faq = [
  ["무기력한 이유를 진단해 주나요?", "아니요. 이유는 여러 가지일 수 있고 웹페이지가 진단할 수 없어요. 이 앱은 이유를 찾는 대신 오늘 할 일을 남은 기운에 맞게 줄여 줍니다."],
  ["이렇게 조금만 해도 되나요?", "네. 다 못 할 바에는 안 하게 되는 날을 위한 도구예요. 물티슈로 닦은 얼굴도 안 씻은 얼굴보다는 개운합니다."],
  ["기록은 어디에 남나요?", "끝낸 개수만 이 기기 브라우저에 남아요. 고른 기운과 할 일은 서버로 보내지 않습니다."],
];
write("lazy", page({
  slug: "lazy", image: "/tools/lazy/og.jpg", name: "기운만큼만", title: "무기력할 때 최소한만: 남은 기운에 맞춰 할 일 줄이기", desc: "귀찮고 무기력한 날, 남은 기운을 5%부터 100%까지 밀어 보세요. 씻기, 설거지, 답장 같은 할 일이 지금 할 수 있는 크기로 줄어듭니다. 하나 골라 3분 타이머로 끝내 보세요.", cat: "LifestyleApplication", faq,
  head: `<style>
.lz h1{margin-bottom:2px}.lz .lede{margin-bottom:12px}
.lz .bed{background:#17384a;border-radius:14px;overflow:hidden;border:2px solid var(--ink)}
.lz .bed svg{display:block;width:100%;height:auto}.lz #quilt,.lz #body,.lz #sunny,.lz #eyes,.lz #mouth{transition:transform .5s cubic-bezier(.2,.9,.3,1.2)}
.lz .gauge{background:var(--sun);padding:12px 16px 10px;border-radius:0 0 11px 11px}.lz .gauge label{display:flex;justify-content:space-between;align-items:baseline;font:400 18px var(--font-play);margin:0}.lz .gauge b{font:800 30px/1 var(--font-latin)}.lz .gauge input{accent-color:var(--ink);min-height:44px;display:block}
.lz #mood{margin:12px 0 0;font:400 18px/1.45 var(--font-play)}
.lz .jobs{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.lz .jobs button{display:grid;grid-template-columns:34px 1fr auto;gap:10px;align-items:center;width:100%;min-height:64px;padding:8px 14px;text-align:left;border:2px solid var(--ink);border-radius:12px;background:var(--paper);color:var(--ink);cursor:pointer;font:400 17px/1.35 var(--font-play);touch-action:manipulation}
.lz .jobs button:hover{background:#ffeebd}.lz .jobs i{font-style:normal;font-size:26px}.lz .jobs small{display:block;font:400 14px/1.3 var(--font-body);color:var(--muted-on-paper)}.lz .jobs em{font:400 15px var(--font-play);color:#b52d1b}
.lz .jobs li.ok button{background:var(--mint);border-color:var(--ink)}.lz .jobs li.ok em{color:var(--ink)}.lz .jobs li.ok small{color:var(--ink)}
.lz #timer{position:fixed;inset:0;z-index:50;background:var(--ink);color:var(--paper);display:grid;place-content:center;justify-items:center;text-align:center;padding:24px;gap:14px;border:0;width:100%;height:100%;max-width:none;max-height:none}
.lz #timer:not([open]){display:none}.lz #timer h2{font-size:30px;max-width:14em}.lz #timer .num{font:800 88px/1 var(--font-latin);color:var(--sun);font-variant-numeric:tabular-nums}.lz #timer p{margin:0}.lz #timer .row{max-width:340px;width:100%}
.lz .tally{display:flex;justify-content:space-between;align-items:center;gap:12px;margin:14px 0}
.lz .help{margin-top:14px;padding:14px 16px;border-radius:12px;background:#d6f3ea}.lz .help p{margin:0}.lz a[href^=tel]{white-space:nowrap;color:#8f1f10;font-weight:700}
</style>`,
  body: `<div class="lz"><h1>기운만큼만</h1><p class="lede">오늘 남은 기운을 밀어 보세요. 할 일이 그 크기로 줄어들어요.</p>
<div class="cols"><div>
<div class="bed"><svg viewBox="0 0 400 190" role="img" aria-label="기운에 따라 이불이 걷히는 사람"><rect width="400" height="190" fill="#17384a"/><rect x="268" y="18" width="96" height="78" rx="6" fill="#0e2230"/><g clip-path="url(#w)"><rect x="274" y="24" width="84" height="66" fill="#2aa9e0"/><circle id="sunny" cx="316" cy="100" r="20" fill="#ffb81c"/></g><clipPath id="w"><rect x="274" y="24" width="84" height="66"/></clipPath><path d="M316 24v66M274 57h84" stroke="#0e2230" stroke-width="5"/>
<rect x="22" y="62" width="20" height="112" rx="6" fill="#8a5a34"/><rect x="30" y="134" width="346" height="34" rx="8" fill="#8a5a34"/><rect x="42" y="112" width="330" height="34" rx="12" fill="#fff6de"/><rect x="50" y="88" width="92" height="36" rx="17" fill="#fffdf6"/>
<g id="body"><path d="M130 128q8-32 52-34h120q28 6 28 34z" fill="#ff4b33"/><circle cx="112" cy="84" r="34" fill="#ffd9b8"/><path d="M78 84q-4-40 36-40 38 2 33 38-10-20-30-20-26 0-39 22z" fill="#3b2314"/><path d="M84 52l-9-13M104 45l-3-15M124 46l7-13" stroke="#3b2314" stroke-width="6" stroke-linecap="round"/><g id="eyes" style="transform-box:fill-box;transform-origin:center"><circle cx="101" cy="87" r="4.5" fill="#0e2230"/><circle cx="125" cy="87" r="4.5" fill="#0e2230"/></g><path id="mouth" d="M107 100q6 5 12 0" stroke="#0e2230" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="92" cy="96" r="5" fill="#ff9d8a"/><circle cx="133" cy="96" r="5" fill="#ff9d8a"/></g>
<g id="quilt"><path d="M92 146q-14-52 26-66 34-12 80 0 90-12 150 8 34 14 30 58z" fill="#16b892"/><path d="M112 146q-8-44 24-60M176 146q-4-40 4-68M246 146q2-38-2-66M314 146q4-34-6-60" stroke="#0f8f70" stroke-width="5" fill="none"/></g></svg>
<div class="gauge"><label for="lv"><span id="lvname"></span><b id="lvnum"></b></label><input type="range" id="lv" min="0" max="4" step="1" value="1"></div></div>
<p id="mood"></p><div class="help" id="help" hidden><p>며칠째 계속 5%라면 의지 문제가 아닐 수 있어요. 가까운 사람이나 병원에 말해 보세요. 마음이 위태롭게 느껴지면 <a href="tel:109">109</a>(자살예방 상담전화)와 <a href="tel:15770199">1577-0199</a>(정신건강 위기상담전화)에 전화할 수 있어요.</p></div>
</div><div><ul class="jobs" id="jobs"></ul>
<div class="tally"><span id="tally"></span><button type="button" class="btn" id="share">오늘 버전 공유</button></div><p id="toast" class="toast" role="status"></p></div></div>
<dialog id="timer" aria-labelledby="tj"><p id="tk"></p><h2 id="tj"></h2><div class="num" id="tn">3:00</div><p id="tl"></p><div class="row"><button type="button" class="btn main" id="done">했어요</button><button type="button" class="btn" id="stop">다음에 할래요</button></div></dialog>
</div>
${AD}
${nextList([["rest", "📝 휴식 신청서", "쉬는 데 눈치 보일 때, 결재부터 받으세요"], ["melancholy", "🪟 오늘 마음 날씨", "창밖 날씨를 고르면 작은 행동 세 가지가 나와요"], ["drain", "🔋 내 배터리 사용량", "어떤 앱이 내 기운을 먹는지 확인해요"]])}
<section class="prose"><h2>전부 아니면 아무것도, 말고</h2><p>귀찮은 날에는 ‘제대로 하기’가 너무 커 보여서 시작을 못 해요. 그럴 때는 할 일의 이름은 그대로 두고 크기만 줄여 보세요. 설거지가 ‘그릇에 물 받기’가 되면 30초면 끝나요. 하다 보니 더 하고 싶으면 더 하고, 아니면 거기서 끝내도 됩니다.</p></section>
<section><h2>기운별로 줄인 할 일 한눈에 보기</h2><div class="scroll"><table><thead><tr><th scope="col">할 일</th><th scope="col">5%</th><th scope="col">40%</th><th scope="col">100%</th></tr></thead><tbody>${JOBS.map(([n, i, t]) => `<tr><th scope="row">${i} ${n}</th><td>${t[0]}</td><td>${t[2]}</td><td>${t[4]}</td></tr>`).join("")}</tbody></table></div></section>
${faqList(faq)}`,
  script: `<script type="module">
import { $, el, share, store, today } from "${ver("/assets/kit/kit.js")}";
const LV = ${JSON.stringify(LV)}, JOBS = ${JSON.stringify(JOBS)}, KEY = "lazy-done-v1"; let lv = 1, ok = new Set(), cur = -1, end = 0, tick = 0;
let log = store.get(KEY); if (!log || typeof log !== "object" || Array.isArray(log)) log = {};
function draw() {
  const [p, n, m] = LV[lv]; $("#lvnum").textContent = p + "%"; $("#lvname").textContent = n; $("#lv").setAttribute("aria-valuetext", p + "%, " + n); $("#mood").textContent = m; $("#help").hidden = lv > 0;
  $("#quilt").style.transform = "translate(" + [-22, 20, 78, 150, 214][lv] + "px," + [-8, 0, 0, 0, 2][lv] + "px)"; $("#body").style.transform = "translateY(" + [4, 2, 0, -6, -14][lv] + "px)"; $("#sunny").style.transform = "translateY(" + [0, -14, -26, -42, -52][lv] + "px)"; $("#eyes").style.transform = "scaleY(" + [.15, .4, .7, 1, 1.25][lv] + ")"; $("#mouth").style.transform = "translateY(" + [2, 1, 0, 0, -1][lv] + "px)"; $("#mouth").setAttribute("d", ["M107 102q6-3 12 0", "M107 101h12", "M107 100q6 3 12 0", "M106 99q7 7 14 0", "M105 98q8 12 16 0"][lv]);
  $("#jobs").replaceChildren(...JOBS.map(([n, i, t], k) => el("li", { class: ok.has(k) ? "ok" : "" }, el("button", { type: "button", onclick: () => begin(k) }, el("i", { "aria-hidden": "true" }, i), el("span", {}, el("small", {}, n), t[lv]), el("em", {}, ok.has(k) ? "했어요" : lv < 3 ? "3분만" : "3분 시작")))));
  const week = [...Array(7)].reduce((s, _, d) => { const x = new Date(); x.setDate(x.getDate() - d); return s + (Number(log[today(x)]) || 0); }, 0); $("#tally").textContent = week ? "최근 7일 동안 " + week + "개 해냈어요" : "하나만 골라 보세요";
}
$("#lv").oninput = (e) => { lv = +e.target.value; draw(); };
function begin(k) { if (ok.has(k)) { ok.delete(k); add(-1); return draw(); } cur = k; $("#tk").textContent = JOBS[k][0] + ", 오늘은 이만큼만"; $("#tj").textContent = JOBS[k][2][lv]; $("#tl").textContent = lv < 3 ? "끝나면 바로 눌러도 돼요. 3분을 다 쓸 필요 없어요." : "일단 3분만 시작해 보세요. 이어서 할지는 그때 정해요."; end = Date.now() + 180000; $("#timer").showModal(); clearInterval(tick); tick = setInterval(count, 250); count(); }
function count() { const s = Math.max(0, Math.ceil((end - Date.now()) / 1000)); $("#tn").textContent = Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); if (!s) { clearInterval(tick); $("#tl").textContent = "3분 지났어요. 여기서 멈춰도 한 거예요."; } }
function add(n) { const d = today(); log[d] = Math.max(0, (Number(log[d]) || 0) + n); for (const k of Object.keys(log).sort().slice(0, -30)) delete log[k]; store.set(KEY, log); }
$("#done").onclick = () => { ok.add(cur); add(1); $("#timer").close(); draw(); }; $("#stop").onclick = () => $("#timer").close(); $("#timer").addEventListener("close", () => clearInterval(tick));
$("#share").onclick = () => { const l = ok.size ? [...ok] : [0, 2, 5]; share("오늘 내 기운은 " + LV[lv][0] + "%.\\n" + l.slice(0, 3).map((k) => JOBS[k][0] + " → " + JOBS[k][2][lv]).join("\\n") + "\\n너는 몇 %야?"); };
draw();
</script>` }));
// 옛 결과 하위 페이지는 본문으로 보낸다.
for (const f of ["result.html", "result/why.html", "result/impact.html"]) fs.writeFileSync(path.join(ROOT, "public/tools/lazy", f), `<!DOCTYPE html><html lang="ko" data-ff-renewed="1"><head><meta charset="UTF-8"><title>페이지 이동 | FunnyFunny Cloud</title><meta name="robots" content="noindex"><link rel="canonical" href="https://funnyfunny.cloud/tools/lazy/"><meta http-equiv="refresh" content="0;url=/tools/lazy/"></head><body><p><a href="/tools/lazy/">새 페이지로 이동하기</a></p></body></html>\n`);
