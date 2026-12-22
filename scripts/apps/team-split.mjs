// 팀 나누기. node scripts/apps/team-split.mjs
import { page, write, ver, AD, nextList, faqList } from "../kit/shell.mjs";
const faq = [
  ["실력을 맞춰서 나눌 수 있나요?", "이름 뒤에 별을 붙이세요. 민지** 처럼 별 두 개까지 적으면 별이 한 팀에 몰리지 않게 먼저 나눈 다음, 나머지를 무작위로 채워요."],
  ["인원이 딱 나누어떨어지지 않으면요?", "팀끼리 인원 차이가 한 명을 넘지 않아요. 한 명 더 많은 팀이 어디가 될지도 무작위예요."],
  ["떨어뜨려야 하는 사람이 있어요.", "'다른 팀이어야 하는 사람'에 민지-현우처럼 적어 주세요. 조건을 지킬 수 없으면 알려 드려요."],
];
const css = `<link rel="stylesheet" href="${ver("/assets/party/party.css")}" /><style>
#field{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;min-height:260px}#field section{border:2px solid var(--ink);border-radius:14px;overflow:hidden;background:var(--c);margin:0}#field h3{margin:0;padding:10px 14px;background:var(--ink);color:var(--paper);display:flex;justify-content:space-between;gap:8px}#field ul{list-style:none;margin:0;padding:8px 12px 12px;min-height:90px}#field li{display:flex;align-items:center;gap:9px;padding:4px 0;font:400 18px/1.3 var(--font-play);color:var(--ink)}#field li img{width:38px;height:38px;border-radius:50%;border:2px solid var(--ink);background:#fff}#field li small{font-size:14px;padding:1px 7px;border-radius:6px;background:var(--ink);color:var(--paper)}
#wait{border:2px dashed var(--ink);border-radius:14px;padding:18px;display:flex;flex-wrap:wrap;gap:8px;align-content:center;justify-content:center;min-height:260px}#wait img{width:52px;height:52px;border-radius:50%;border:2px solid var(--ink)}#wait.go img{animation:hop .28s infinite alternate}#wait img:nth-child(2n){animation-delay:.12s!important}@keyframes hop{to{transform:translateY(-16px) rotate(8deg)}}
</style>`;
const body = `<div class="head"><div><h1>팀 나누기</h1><p>이름을 넣으면 인원과 실력을 맞춰 나눠요.</p></div><button type="button" id="mute"></button></div>
<div class="cols"><div class="stack"><div class="f"><label for="nm">나눌 사람</label><textarea id="nm" rows="6" spellcheck="false"></textarea></div>
<fieldset class="f"><legend>팀 수</legend><div class="seg" id="tn">${[2, 3, 4, 5, 6].map((n) => `<label><input type="radio" name="t" value="${n}"${n === 2 ? " checked" : ""}><span>${n}팀</span></label>`).join("")}</div></fieldset>
<div class="row"><label style="display:flex;gap:8px;align-items:center;min-height:44px"><input type="checkbox" id="cap" checked> 팀장도 뽑기</label></div>
<div class="f"><label for="ex">다른 팀이어야 하는 사람 (선택)</label><input id="ex" placeholder="민지-현우"></div>
<button type="button" id="go" class="btn main huge wide">팀 나누기</button><p id="err" role="alert" class="hint" style="margin:0"></p></div>
<div><div id="wait" aria-hidden="true"></div><div id="field" aria-live="polite" hidden></div><button type="button" id="share" class="btn wide" hidden style="margin-top:12px">팀 명단 보내기</button></div></div>
${AD}
${nextList([["charade-word", "🙆 몸으로 말해요", "나눈 팀으로 바로 한 판"], ["scoreboard", "🔢 점수판", "휴대폰을 점수판으로 써요"], ["order-random", "🏁 구슬 레이스", "어느 팀이 먼저 할까요"]])}
<section class="prose"><h2>실력까지 맞추는 요령</h2><p>축구나 피구처럼 실력 차이가 큰 놀이는 잘하는 사람에게 별을 붙여 보세요. 별 두 개인 사람부터 팀마다 고르게 앉히기 때문에 한쪽으로 쏠리지 않아요. 별은 결과 화면에 나오지 않으니 기분 상할 일도 없어요.</p></section>
${faqList(faq)}`;
const js = `<script type="module">
import { $, el, share, calm } from "/assets/kit/kit.js"; import { names, rint, shuffle, pet, COLORS, beep, win, muteBtn } from "${ver("/assets/party/party.js")}";
const TN = ["번개", "파도", "숲", "태양", "딸기", "새싹"], C = ["#ff9c8c", "#94d5ef", "#8fdcc4", "#ffd474", "#ffbecb", "#c5ea9d"];
const draw = () => { const w = $("#wait"); w.replaceChildren(...get().slice(0, 40).map((_, i) => el("img", { src: pet(i), alt: "" }))); w.hidden = false; $("#field").hidden = true; $("#share").hidden = true; }, get = names("#nm", { max: 60, def: "민지, 현우, 서연, 준호, 지우, 도윤", onChange: () => draw() }); draw(); muteBtn("#mute");
/* 별 많은 순서로, 별 합이 적고 인원이 적은 팀에 앉힌다. 같으면 무작위. */
function split(P, n, ban) { const max = Math.ceil(P.length / n), extra = P.length % n || n; for (let t = 0; t < 400; t++) { const cap = shuffle(Array.from({ length: n }, (_, i) => (i < extra ? max : max - 1))).map((x) => x), T = Array.from({ length: n }, () => []), sum = Array(n).fill(0); let ok = true; for (const p of shuffle(P).sort((a, b) => b.s - a.s)) { const c = T.map((_, i) => i).filter((i) => T[i].length < cap[i] && !T[i].some((q) => ban.has(q.n + ":" + p.n))); if (!c.length) { ok = false; break; } const best = p.s ? Math.min(...c.map((i) => sum[i])) : 0, d = p.s ? c.filter((i) => sum[i] === best) : c, k = d[rint(d.length)]; T[k].push(p); sum[k] += p.s; } if (ok) return T; } return null; }
window.__split = split; let last = null;
$("#go").onclick = async () => { const P = get().map((n, i) => ({ n: n.replace(/\\*+$/, "").trim() || n, s: Math.min(2, (n.match(/\\*+$/) || [""])[0].length), i })), n = +$("input[name=t]:checked").value, e = $("#err"); e.textContent = ""; if (P.length < n) { e.textContent = "팀 수보다 사람이 적어요."; return; }
  const ban = new Set(); for (const s of $("#ex").value.split(",").map((x) => x.trim()).filter(Boolean)) { const [a, b] = s.split("-").map((x) => x?.trim()); if (!P.some((p) => p.n === a) || !P.some((p) => p.n === b)) { e.textContent = "이름을 찾지 못했어요: " + s; return; } ban.add(a + ":" + b); ban.add(b + ":" + a); }
  const T = split(P, n, ban); if (!T) { e.textContent = "이 조건으로는 나눌 수 없어요. 조건을 줄여 주세요."; return; } $("#go").disabled = true; draw(); $("#wait").classList.add("go"); $("#wait").scrollIntoView({ block: "nearest" }); for (let i = 0; i < 5; i++) { beep(300 + i * 60, .07); await new Promise((r) => setTimeout(r, calm ? 0 : 130)); } $("#wait").classList.remove("go"); $("#wait").hidden = true;
  const F = $("#field"); F.hidden = false; const uls = T.map((t, k) => el("ul")); F.replaceChildren(...T.map((t, k) => el("section", { style: "--c:" + C[k] }, el("h3", {}, TN[k] + " 팀", el("span", {}, t.length + "명")), uls[k]))); const caps = T.map((t) => ($("#cap").checked ? rint(t.length) : -1)); last = T.map((t, k) => ({ name: TN[k], list: shuffle(t).map((p) => p) })); last.forEach((t, k) => { t.cap = caps[k]; });
  const m = Math.max(...last.map((t) => t.list.length)), step = calm ? 0 : Math.min(160, 2400 / P.length); for (let r = 0; r < m; r++) for (let k = 0; k < n; k++) { const p = last[k].list[r]; if (!p) continue; uls[k].append(el("li", { class: "pop" }, el("img", { src: pet(p.i), alt: "" }), p.n, r === last[k].cap && el("small", {}, "팀장"))); beep(420 + k * 90, .06, .07); await new Promise((q) => setTimeout(q, step)); }
  win(); $("#share").hidden = false; $("#go").disabled = false; $("#go").textContent = "다시 나누기"; };
$("#share").onclick = () => share(last.map((t) => t.name + " 팀: " + t.list.map((p, i) => p.n + (i === t.cap ? "(팀장)" : "")).join(", ")).join("\\n"));
</script>`;
write("team-split", page({ slug: "team-split", name: "팀 나누기", title: "팀 나누기 | 랜덤 조 편성, 실력 맞춤과 팀장 뽑기", desc: "이름만 넣으면 인원을 고르게 맞춰 2팀에서 6팀까지 나누는 무료 랜덤 팀 나누기입니다. 실력 별점, 떨어뜨릴 사람, 팀장 뽑기까지 한 번에 하고 명단을 바로 보내세요.", faq, head: css, body, script: js }));
console.log("built team-split");
