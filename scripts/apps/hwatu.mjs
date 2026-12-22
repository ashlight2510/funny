// 화투점 석 장: 아침·낮·밤 패를 뒤집어 하루 이야기를 만들고, 하루 세 장씩 48장을 모은다.
import { AD, nextList, faqList, ver } from "../kit/shell.mjs"; import { run, make, moved, TOAST } from "./fortune-common.mjs";
// [이름, 전해 오는 뜻, 아침, 낮, 밤]
const M = [
  ["송학", "소식", "아침부터 소식이 하나 날아와요. 학이 물고 온 거라 나쁜 말은 아니에요.", "점심 무렵 반가운 연락이 와요. 답장은 바로 하는 게 좋아요.", "자기 전에 기다리던 소식을 듣거나, 내가 먼저 전하게 돼요."],
  ["매조", "임", "아침에 마음 가는 사람이 떠올라요. 좋아하는 가수여도 괜찮아요.", "낮에는 보고 싶던 사람과 말이 잘 통해요.", "밤에는 좋아하는 사람 생각으로 조금 늦게 자요."],
  ["벚꽃", "나들이", "평소와 다른 길로 가면 아침이 산뜻해요.", "낮에는 밖으로 나갈 일이 생겨요. 10분만 걸어도 나들이예요.", "저녁 산책이 하루의 하이라이트가 돼요."],
  ["흑싸리", "말다툼", "아침에는 말을 반만 하세요. 알람과도 싸우지 말고요.", "낮에는 따지고 싶은 일이 있어도 물부터 한 모금 마셔요.", "밤에는 읽씹에 의미를 두지 마세요. 그 사람은 자고 있어요."],
  ["난초", "국수", "아침을 챙겨 먹으면 하루가 길고 순해요.", "점심은 면이에요. 얻어먹을 운도 살짝 있어요.", "밤에 후루룩 소리가 들려요. 그게 내 소리일 수 있어요."],
  ["모란", "기쁨", "눈뜨자마자 피식 웃을 일이 있어요.", "낮에 칭찬 하나가 활짝 펴요. 사양하지 말고 받으세요.", "밤에 오늘 참 괜찮았다는 말이 나와요."],
  ["홍싸리", "뜻밖의 복", "주머니나 가방에서 잊고 있던 걸 찾아요.", "멧돼지가 달려오듯 복이 갑자기 와요. 덤이나 서비스 같은 거요.", "밤에 기대 안 한 좋은 일이 하나 끼어들어요."],
  ["공산", "달밤", "아침엔 멍해도 괜찮아요. 오늘 힘은 늦게 켜져요.", "낮에 혼자 있는 시간이 보름달처럼 채워 줘요.", "달 보기 좋은 밤이에요. 창문을 한 번 열어 보세요."],
  ["국화", "술", "아침부터 뜨끈한 국물이나 차 한 잔이 당겨요.", "낮에는 누가 “한잔할래?” 하고 물어요. 커피도 한 잔이에요.", "밤에는 잔을 부딪칠 일이 있어요. 물잔이어도 소리는 똑같아요."],
  ["단풍", "근심", "아침 걱정은 점심이면 반으로 줄어요. 미리 끓이지 마세요.", "낮에 살짝 신경 쓰일 일이 있어요. 적어 두면 작아져요.", "밤 생각은 부풀기 쉬워요. 결론은 내일 아침에 내세요."],
  ["오동", "돈", "아침에 아낀 커피값이 오늘 운의 씨앗이에요.", "낮에 돈 얘기가 순하게 풀려요. 정산을 미뤘다면 지금이에요.", "밤에 통장이나 포인트를 보면 생각보다 괜찮아요."],
  ["비", "손님", "아침부터 누가 찾아요. 택배 기사님일 수도 있어요.", "낮에 뜻밖의 사람을 만나요. 우산을 같이 쓸 만큼 반가워요.", "밤에 누가 말을 걸어요. 짧게라도 들어 주면 좋아요."],
];
const KIND = { 1: "광띠피피", 2: "열띠피피", 3: "광띠피피", 4: "열띠피피", 5: "열띠피피", 6: "열띠피피", 7: "열띠피피", 8: "광열피피", 9: "열띠피피", 10: "열띠피피", 11: "광쌍피피", 12: "광열띠쌍" };
function app(K, H, D) {
  const { $, el, share, store, today, calm } = K, WHEN = ["아침", "낮", "밤"], NAME = { 광: "광", 열: "열끗", 띠: "띠", 피: "피", 쌍: "쌍피" }, TONE = { 광: "광이라 크게 와요.", 열: "열끗이라 빠르게 움직여요.", 띠: "띠라서 다음 일로 이어져요.", 피: "피라서 소소하게 와요.", 쌍: "쌍피라서 두 번 와요." };
  const mon = (id) => Math.ceil(id / 4), no = (id) => (id - 1) % 4 + 1, kind = (id) => D.KIND[mon(id)][no(id) - 1], label = (id) => `${mon(id)}월 ${D.M[mon(id) - 1][0]} ${NAME[kind(id)]}`;
  const bg = (id) => `background-image:url(${D.sheet});background-position:${(mon(id) - 1) / 11 * 100}% ${(no(id) - 1) / 3 * 100}%`, pic = (id, cls = "") => el("span", { class: "hw " + cls, style: undefined, role: "img", "aria-label": label(id) });
  const card = (id, cls) => { const e = pic(id, cls); e.style.cssText = bg(id); return e; };
  // 옛 앱의 기록(hwatu.history: 최근 7장)도 모은 패에 넣는다
  const old = store.get("hwatu.history", []) || [], sv = Object.assign({ got: [], days: {} }, store.get("hwatu.cards", {}));
  sv.got = [...new Set([...sv.got, ...(Array.isArray(old) ? old : []).map((x) => +x?.id).filter((n) => n >= 1 && n <= 48)])];
  const mk = (l) => (l || "").split(",").map(Number).filter((n) => n >= 1 && n <= 48), friend = (() => { const f = [...new Set(mk(H.hash().get("c")))].slice(0, 3); return f.length === 3 ? f : null; })();
  // 족보
  const id = (m, n) => (m - 1) * 4 + n, SET = [["고도리", [id(2, 1), id(4, 1), id(8, 2)], "새 다섯 마리가 다 모였어요. 여기저기서 반가운 소리가 들려요."], ["홍단", [id(1, 2), id(2, 2), id(3, 2)], "붉은 띠 석 장이에요. 시작한 일에 도장이 쾅 찍혀요."], ["청단", [id(6, 2), id(9, 2), id(10, 2)], "푸른 띠 석 장이에요. 머리가 맑고 말이 술술 나와요."], ["초단", [id(4, 2), id(5, 2), id(7, 2)], "풀 띠 석 장이에요. 꾸준히 한 일이 눈에 보여요."]];
  function jokbo(ids) {
    const out = [], g = ids.filter((i) => kind(i) === "광"); if (g.length === 5) out.push(["오광", "광 다섯이 다 모였어요. 이 화면은 꼭 찍어 두세요."]); else if (g.length === 4) out.push(["사광", "광이 넉 장이에요. 어디 가서 자랑해도 됩니다."]); else if (g.length === 3) out.push(g.includes(id(12, 1)) ? ["비삼광", "비 광이 낀 삼광이에요. 우산 속에서도 빛나요."] : ["삼광", "광이 석 장! 오늘은 어깨를 펴고 다니세요."]); else if (g.length === 2) out.push(["광 두 장", "번쩍이는 일이 두 번 있어요."]);
    for (const [n, l, t] of SET) { const k = l.filter((i) => ids.includes(i)).length; if (k === 3) out.push([n, t]); else if (k === 2) out.push([`${n} 두 장`, "한 장이 모자라 더 두근거리는 패예요."]); }
    const c = {}; ids.forEach((i) => { c[mon(i)] = (c[mon(i)] || 0) + 1; }); for (const [m, n] of Object.entries(c)) if (n > 1) out.push([n === 4 ? `${m}월 총통` : n === 3 ? `${m}월 흔들기` : `${m}월 한 쌍`, `‘${D.M[m - 1][1]}’의 뜻이 ${n === 2 ? "두 배" : n === 3 ? "세 배" : "네 배"}로 진해져요.`]);
    return out;
  }
  let picked = [], deck = [], practice = false;
  function deal() { picked = []; deck = H.shuffle(Array.from({ length: 48 }, (_, i) => i + 1)); const fan = $("#fan"); $("#story").hidden = true; $("#after").hidden = true; $("#deal").hidden = false; slots(); say();
    fan.replaceChildren(...deck.slice(0, 21).map((c, i) => { const b = el("button", { type: "button", class: "bk", "aria-label": `뒤집힌 패 ${i + 1}`, onclick: () => choose(b, c) }); b.style.setProperty("--i", i % 7 - 3); return b; })); H.hold($(".cols")); }
  const say = () => { $("#say").textContent = picked.length < 3 ? `${WHEN[picked.length]} 패를 고르세요. ${3 - picked.length}장 남았어요.` : "세 장이 다 나왔어요."; };
  function slots() { $("#slots").replaceChildren(...WHEN.map((w, i) => el("div", { class: "slot" }, picked[i] ? card(picked[i], i === picked.length - 1 && !calm ? "flip" : "") : el("span", { class: "hw empty" }), el("b", {}, w)))); }
  function choose(b, c) { if (picked.length >= 3 || b.classList.contains("gone")) return; b.classList.add("gone"); b.setAttribute("aria-hidden", "true"); b.tabIndex = -1; picked.push(c); H.snd.tone(420, .07, .18, "square", 120); slots(); say(); if (picked.length === 3) setTimeout(() => { if (!practice) { sv.days[today()] = picked; sv.got = [...new Set([...sv.got, ...picked])]; for (const k of Object.keys(sv.days).sort().slice(0, -60)) delete sv.days[k]; store.set("hwatu.cards", sv); } story(true); }, calm ? 50 : 700); }
  function story(focus) {
    $("#deal").hidden = true; slots(); say(); const j = jokbo(picked), last = D.M[mon(picked[2]) - 1], words = picked.map((c) => D.M[mon(c) - 1][1]);
    $("#say").textContent = practice ? "연습으로 뽑은 패예요. 모음에는 들어가지 않아요." : "오늘 뽑은 패예요. 내일 새로 석 장을 뽑아요.";
    $("#story").replaceChildren(el("h2", { id: "sh", tabindex: "-1" }, words.join(", ")), ...picked.map((c, i) => el("p", {}, el("b", {}, `${WHEN[i]}, ${label(c)}`), `${D.M[mon(c) - 1][2 + i]} ${TONE[kind(c)]}`)), ...(j.length ? j.map(([n, t]) => el("p", { class: "jok" }, el("b", {}, n), t)) : [el("p", { class: "jok" }, el("b", {}, "족보 없음"), "서로 다른 석 장이라 하루가 심심할 틈이 없어요.")]));
    $("#story").hidden = false; $("#after").hidden = false; $("#again").textContent = practice ? "연습으로 또 뽑기" : "연습 삼아 더 뽑기"; $("#mine").hidden = !practice || !sv.days[today()]; H.hold($(".cols")); dex(); if (friend) meet(); H.hold($(".cols")); if (focus) $("#sh").focus({ preventScroll: true });
  }
  function meet() { const box = $("#fr"), all = [...new Set([...friend, ...picked])], solo = [...jokbo(friend), ...jokbo(picked)].map((x) => x[0]), j = jokbo(all), fresh = j.filter(([n]) => !solo.includes(n));
    box.replaceChildren(el("h2", {}, "친구 패와 합치면"), el("div", { class: "six" }, ...friend.map((c) => card(c)), ...picked.map((c) => card(c))), ...(j.length ? j.map(([n, t]) => el("p", { class: "jok" }, el("b", {}, n), t)) : [el("p", {}, "여섯 장이 전부 제각각이에요. 둘이 만나면 할 얘기가 많겠어요.")]), el("p", { class: "hint" }, fresh.length ? "혼자서는 없던 족보가 둘이 모여 생겼어요." : "앞의 석 장이 친구 패예요.")); }
  function dex() { $("#cnt").textContent = `${sv.got.length} / 48`; $("#dex").replaceChildren(...Array.from({ length: 48 }, (_, i) => sv.got.includes(i + 1) ? card(i + 1) : el("span", { class: "hw empty", role: "img", "aria-label": `${mon(i + 1)}월 아직 없음` }))); }
  $("#send").addEventListener("click", () => share(`오늘 화투점: ${picked.map((c, i) => `${WHEN[i]} ${label(c)}`).join(", ")}. 네 패랑 합치면 족보가 될까?`, H.link({ c: picked.join(",") })));
  $("#again").addEventListener("click", () => { practice = true; deal(); $("#table").scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" }); });
  $("#mine").addEventListener("click", () => { practice = false; picked = sv.days[today()]; story(true); });
  $("#save").addEventListener("click", () => H.poster("hwatu", async (g, W, h) => { const im = new Image(); im.src = D.sheet; await im.decode(); g.fillStyle = "#17684f"; g.fillRect(0, 0, W, h); H.text(g, "오늘의 화투점", W / 2, 60, W, 92, { font: "Black Han Sans", align: "center", color: "#fff6de" }); const cw = im.width / 12, ch = im.height / 4;
    picked.forEach((c, i) => { const x = 90 + i * 310; g.fillStyle = "#fff"; g.fillRect(x - 6, 244, 292, 456); g.drawImage(im, (mon(c) - 1) * cw, (no(c) - 1) * ch, cw, ch, x, 250, 280, 444); H.text(g, WHEN[i], x + 140, 712, 280, 46, { font: "Jua", align: "center", color: "#ffb81c" }); });
    let y = H.text(g, picked.map((c) => D.M[mon(c) - 1][1]).join(", "), W / 2, 810, W - 120, 78, { font: "Black Han Sans", align: "center", color: "#fff6de" }) + 14; picked.forEach((c, i) => { y = H.text(g, D.M[mon(c) - 1][2 + i], 100, y, W - 200, 35, { color: "#fff6de", max: 2 }) + 4; }); const j = jokbo(picked)[0]; if (j) H.text(g, `족보: ${j[0]}`, W / 2, y + 10, W, 50, { font: "Jua", align: "center", color: "#ffb81c" }); H.text(g, "funnyfunny.cloud", W / 2, h - 90, W, 34, { font: "Jua", align: "center", color: "#fff6de" }); }));
  if (friend) { const box = $("#fr"); box.hidden = false; box.replaceChildren(el("h2", {}, "친구가 뽑은 석 장"), el("div", { class: "six" }, ...friend.map((c) => card(c))), el("p", {}, "내 석 장을 뽑으면 여섯 장을 합쳐 족보를 봐 드려요.")); }
  dex(); if (sv.days[today()]) { picked = sv.days[today()]; story(false); } else deal();
}
const faq = [
  ["화투점의 달별 뜻은 정해져 있나요?", "지역과 집안마다 조금씩 달라요. 이 앱은 1월 소식, 2월 임, 3월 나들이, 4월 말다툼, 5월 국수, 6월 기쁨, 7월 뜻밖의 복, 8월 달밤, 9월 술, 10월 근심, 11월 돈, 12월 손님으로 전해 오는 풀이를 바탕으로 문장을 새로 썼어요."],
  ["하루에 몇 번 뽑을 수 있나요?", "오늘의 패는 하루 석 장이에요. 더 뽑고 싶으면 연습으로 얼마든지 뽑을 수 있지만, 연습 패는 48장 모음에 들어가지 않아요."],
  ["돈을 걸거나 결제하는 기능이 있나요?", "없어요. 패를 뒤집어 이야기를 읽는 놀이예요. 결과는 재미로만 봐 주세요."],
];
moved("hwatu", ["en.html"]);
make({ slug: "hwatu", name: "화투점 석 장", cat: "EntertainmentApplication", faq, title: "화투점 무료 보기 | 오늘의 화투 운세 석 장", desc: "뒤집힌 화투에서 석 장을 고르면 아침, 낮, 밤의 하루 이야기가 나와요. 고도리·홍단·삼광 같은 족보도 확인하고, 친구 패와 합쳐 보고, 매일 48장을 모아 보세요.",
  head: `<style>
.k h1{margin-bottom:4px}.k .lede{margin-bottom:12px}#table{background:#17684f;color:#fff6de;border:2px solid var(--ink);border-radius:14px;padding:16px 14px}#say{text-align:center;font:400 18px var(--font-play);margin:0 0 10px}
.hw{display:block;aspect-ratio:229/362;background-size:1200% 400%;border-radius:5px;background-color:#fff}.hw.empty{background:none;border:2px dashed rgba(255,246,222,.65)}
#slots{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;max-width:300px;margin:0 auto}.slot{text-align:center}.slot b{font:400 16px var(--font-play)}.flip{animation:fl .4s ease-out}@keyframes fl{from{transform:rotateY(90deg) scale(1.15)}}
#fan{display:grid;grid-template-columns:repeat(7,1fr);gap:8px 0;margin:16px 0 4px}.bk{appearance:none;aspect-ratio:229/362;min-width:44px;min-height:66px;margin:0 -3px;padding:0;border:2px solid #fff6de;border-radius:6px;background:#d8261c repeating-linear-gradient(45deg,transparent 0 7px,rgba(0,0,0,.14) 7px 9px);cursor:pointer;transform:rotate(calc(var(--i)*2.4deg)) translateY(calc(var(--i)*var(--i)*1.3px));transition:transform .18s}.bk:hover{transform:translateY(-8px)}.bk:focus-visible{outline:3px solid var(--sun);outline-offset:2px;z-index:1}.bk.gone{opacity:0;pointer-events:none}
#story{margin-top:14px;border-top:2px solid rgba(255,246,222,.4);padding-top:14px}#story h2{font-size:30px;text-align:center;outline:0;color:var(--sun)}#story p{margin:0 0 10px}#story b,.jok b{display:block;font:400 18px var(--font-play)}.jok{background:var(--paper);color:var(--ink);border-radius:9px;padding:9px 13px}
#fr .jok{background:var(--sun)}.six{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin-bottom:14px}#dex{display:grid;grid-template-columns:repeat(8,1fr);gap:5px}#dex .empty{border:1.5px dashed rgba(14,34,48,.45)}
@media(min-width:820px){#fan{padding:0 20px 14px}.bk{margin:0 4px}}
</style>`,
  body: `<h1>화투점 석 장</h1><p class="lede">마음 가는 패 석 장을 뒤집으면 오늘 하루 이야기가 돼요.</p>
<div class="cols"><div><div id="table"><p id="say" role="status"></p><div id="slots"></div><div id="deal"><div id="fan"></div></div><div id="story" hidden></div></div></div>
<div class="stack"><div id="after" hidden><div class="row"><button type="button" class="btn main" id="send">친구 패와 합쳐 보기</button><button type="button" class="btn" id="save">그림 저장</button><button type="button" class="btn" id="again">연습 삼아 더 뽑기</button><button type="button" class="btn" id="mine" hidden>오늘 패로 돌아가기</button></div>${TOAST}</div><div id="fr" class="panel" hidden></div>
<div class="panel"><h2>모은 패 <span id="cnt"></span></h2><p>하루 석 장씩 모여요. 48장을 다 채워 보세요.</p><div id="dex"></div></div></div></div>
${AD}
<section><h2>화투 열두 달의 뜻</h2><div class="scroll"><table><thead><tr><th scope="col">달</th><th scope="col">그림</th><th scope="col">전해 오는 풀이</th></tr></thead><tbody>${M.map((m, i) => `<tr><th scope="row">${i + 1}월</th><td>${m[0]}</td><td>${m[1]}</td></tr>`).join("")}</tbody></table></div><p class="hint">10월 단풍이 근심이라고 나쁜 하루라는 뜻은 아니에요. 옛사람들이 심심풀이로 붙인 말입니다.</p></section>
${nextList([["solhwatu", "화투 솔리테어", "이번엔 뜻 말고 머리를 써서 화투를 치워 보세요."], ["tarot-single", "타로 한 장", "화투 다음은 타로예요. 카드 한 장을 뒤집어요."], ["fortune", "운세일보 호외", "이름을 넣으면 내 소식이 신문 1면에 실려요."]])}
${faqList(faq)}`, script: run(app, { M, KIND, sheet: ver("/tools/hwatu/cards.webp") }) });
