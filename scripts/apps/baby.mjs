// 출생아 수 그래프 그려 보기: 2000년 이후를 직접 그리고 실제 값과 겹쳐 본다.
import { page, write, ver, AD, nextList, faqList } from "../kit/shell.mjs";
// 출생아 수(천 명). 1970~2024: 국가데이터처(옛 통계청) 인구동향조사 값을 옮긴 표(위키백과 대한민국의 인구)를 반올림. 2025: 확정치 254,341명.
export const B = [1007, 1025, 953, 966, 923, 874, 796, 825, 751, 863, 863, 867, 848, 769, 675, 655, 636, 624, 633, 639, 650, 709, 731, 716, 721, 715, 691, 675, 642, 621, 640, 560, 497, 495, 477, 439, 452, 497, 466, 445, 470, 471, 485, 436, 435, 438, 406, 358, 327, 303, 272, 261, 249, 230, 238, 254];
const T = { 1970: 4.53, 1980: 2.82, 1990: 1.57, 2000: 1.48, 2005: 1.09, 2010: 1.23, 2015: 1.24, 2020: 0.84, 2023: 0.72, 2024: 0.75, 2025: 0.80 };
const man = (k) => (k / 10).toFixed(1).replace(/\.0$/, "") + "만 명";
const faq = [
  ["출생아 수와 합계출산율은 뭐가 다른가요?", "출생아 수는 그해 태어난 아이의 수예요. 합계출산율은 여성 한 명이 평생 낳을 것으로 예상되는 평균 아이 수입니다. 부모가 될 나이의 인구가 많으면 출산율이 낮아도 출생아 수는 덜 줄 수 있어요."],
  ["2025년에는 왜 늘었나요?", "국가데이터처 확정치로 2025년 출생아는 25만 4,341명, 전년보다 6.7% 늘었어요. 1990년대 초반에 태어난 사람들이 30대가 된 것과 혼인 증가가 이유로 꼽힙니다. 이 흐름이 이어질지는 아직 알 수 없어요."],
  ["숫자가 다른 자료와 조금 달라요", "늦게 신고된 출생을 나중에 더하면서 예전 숫자가 고쳐지기도 해요. 여기서는 천 명 단위로 반올림해 보여 드립니다."],
];
const SRC25 = "https://www.index.go.kr/unify/idx-info.do?idxCd=1011", SRCW = "https://ko.wikipedia.org/wiki/대한민국의_인구", SRC26 = "https://inews24.com/view/2030071";
write("baby", page({
  slug: "baby", image: "/tools/baby/og.jpg", name: "출생아 수 그래프 그리기", title: "출산율 체감 테스트: 출생아 수 그래프, 직접 그릴 수 있나요?", desc: "2000년에 64만 명이던 출생아 수는 그 뒤 어떻게 됐을까요? 손가락으로 그래프를 그리고 실제 숫자와 겹쳐 보세요. 내가 태어난 해 동갑 수와 2025년 확정 출산율까지 확인할 수 있어요.", cat: "EducationalApplication", faq,
  head: `<style>
.bb h1{font-size:clamp(25px,6vw,42px);margin-bottom:4px}.bb .lede{margin-bottom:12px}
.bb .chart{background:#fffdf6;border:2px solid var(--ink);border-radius:14px;padding:8px 6px 4px}.bb canvas{display:block;width:100%;height:clamp(290px,44vh,400px);touch-action:none;cursor:crosshair}
.bb .key{display:flex;flex-wrap:wrap;gap:4px 16px;padding:4px 10px 8px;font-size:15px}.bb .key span::before{content:"";display:inline-block;width:20px;height:5px;border-radius:2px;background:var(--c);vertical-align:middle;margin-right:7px}
.bb #ctl{margin-top:12px}.bb details.kb{margin-top:10px}.bb details.kb summary{min-height:44px;display:flex;align-items:center;cursor:pointer;font-size:15px;text-decoration:underline}.bb .kb label{display:grid;grid-template-columns:62px 1fr 74px;gap:10px;align-items:center;font:500 16px var(--font-latin)}.bb .kb input{min-height:44px}
.bb .hero{background:var(--sun);border-radius:14px;padding:20px;margin-top:14px}.bb .hero .big{margin:0}.bb .hero p{margin:0}
.bb .class{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;margin-top:14px}.bb .rm{background:#d6f3ea;border-radius:14px;padding:16px}.bb .rm+.rm{background:#cfeefb}.bb .rm p{margin:0}.bb .rm b{font:800 28px/1.2 var(--font-latin);display:block}
.bb .seats{display:grid;grid-template-columns:repeat(10,1fr);gap:5px;margin-top:12px}.bb .seats svg{width:100%;height:auto;display:block}.bb .seats .e{opacity:.16}
.bb .yr{display:flex;gap:10px;align-items:end;flex-wrap:wrap}.bb .yr .f{flex:1;max-width:220px}
.bb .facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:0 28px;margin:0}.bb .facts div{border-top:2px solid var(--ink);padding:12px 0 18px}.bb .facts dt{font-size:16px}.bb .facts dd{margin:0;font:800 30px/1.25 var(--font-latin)}
</style>`,
  body: `<div class="bb"><h1>출산율 체감 테스트</h1><p class="lede" id="lead">2000년에 태어난 아이는 64만 명이에요. 그 뒤 25년을 손가락으로 이어 그려 보세요.</p>
<div class="chart"><canvas id="cv" role="img" aria-label="연도별 출생아 수 그래프. 2000년까지 실제 값이 그려져 있고 이후를 직접 그립니다."></canvas><div class="key"><span style="--c:#0e2230">실제</span><span style="--c:#ff4b33">내가 그린 선</span></div></div>
<div id="ctl"><div class="row"><button type="button" class="btn main" id="ok" disabled>2025년까지 그려 주세요</button><button type="button" class="btn" id="clr" style="flex:0 1 auto">지우기</button></div>
<details class="kb"><summary>그리기 어려우면 숫자로 맞히기</summary>${[2005, 2010, 2015, 2020, 2025].map((y) => `<label>${y}년<input type="range" min="0" max="110" value="60" data-y="${y}" aria-label="${y}년 출생아 수, 만 명"><output>60만</output></label>`).join("")}</details></div>
<div id="res" hidden></div>
<section class="sec"><h2>내가 태어난 해에는 몇 명이었을까</h2><div class="yr"><div class="f"><label for="by">태어난 해</label><select id="by">${B.map((_, i) => `<option${i === 25 ? " selected" : ""}>${1970 + i}</option>`).join("")}</select></div><button type="button" class="btn" id="bs">친구에게 물어보기</button></div><div class="class" id="cls" aria-live="polite"></div><p class="hint">교실 그림은 내가 태어난 해를 30명으로 놓고 비율만 바꿔 그린 것이에요. 실제 학급 인원이 아닙니다.</p></section><p id="toast" class="toast" role="status"></p></div>
${AD}
<section><h2>지금 숫자 (2026년 12월 확인)</h2><div class="bb"><dl class="facts"><div><dt>2025년 출생아 수, 확정치</dt><dd>25만 4,341명</dd>전년보다 6.7% 늘었어요.</div><div><dt>2025년 합계출산율</dt><dd>0.80명</dd>2024년 0.75명에서 올랐어요.</div><div><dt>2026년 1~9월 출생아 수</dt><dd>21만 8,896명</dd>1년 전 같은 기간보다 14.3% 많아요.</div></dl></div>
<p class="src">출처: 2025년은 <a href="${SRC25}" rel="noopener">국가데이터처 지표누리 출생아 수</a>, 2026년 1~9월은 국가데이터처 9월 인구동향을 전한 <a href="${SRC26}" rel="noopener">아이뉴스24 기사</a>. 1970~2024년 그래프와 표는 <a href="${encodeURI(SRCW)}" rel="noopener">위키백과 대한민국의 인구</a>에 정리된 인구동향조사 값을 반올림했습니다.</p></section>
${nextList([["edu", "🏢 고3까지 학원비", "한 달 학원비를 고3까지 쌓아 봐요"], ["parental-leave", "👶 육아휴직 급여 계산기", "쉬는 동안 받을 돈을 확인해요"], ["senseyear", "📼 출생연도 바이브 테스트", "내 감성은 몇 년생일까요"]])}
<section class="prose"><h2>이 숫자를 읽는 법</h2><p>아이를 낳는 일도, 낳지 않는 일도, 기다리는 일도 저마다의 사정이 있어요. 이 페이지는 누구에게 무엇을 하라고 말하지 않습니다. 다만 같은 나라에서 한 해에 태어난 사람 수가 이렇게 달라졌다는 걸 눈으로 확인해 보자는 거예요. 교실, 병원, 군대, 연금 이야기가 왜 자주 나오는지도 이 선 하나에서 시작됩니다.</p></section>
<section><h2>연도별 출생아 수와 합계출산율</h2><div class="scroll"><table><thead><tr><th scope="col">연도</th><th scope="col">출생아 수</th><th scope="col">합계출산율</th></tr></thead><tbody>${Object.entries(T).map(([y, t]) => `<tr><th scope="row">${y}년</th><td>${man(B[y - 1970])}</td><td>${t.toFixed(2)}명</td></tr>`).join("")}</tbody></table></div></section>
${faqList(faq)}`,
  script: `<script type="module">
import { $, $$, el, share, calm } from "${ver("/assets/kit/kit.js")}";
const B = ${JSON.stringify(B)}, Y0 = 1970, S = 30, MAX = 1100; const man = ${man};
const cv = $("#cv"), g = cv.getContext("2d"); let W = 0, H = 0, my = Array(26).fill(null), shown = 0, down = false, lastI = null; my[0] = B[S];
const X = (i) => 40 + i / 55 * (W - 58), Y = (v) => H - 28 - v / MAX * (H - 48);
function size() { const d = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); draw(); }
function line(pts, c, w) { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = g.lineCap = "round"; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
const tx = (s, x, y, c = "#4f4638", a = "center", f = '14px "Outfit","Jua",sans-serif') => { g.font = f; g.fillStyle = c; g.textAlign = a; g.fillText(s, x, y); };
function draw() {
  g.clearRect(0, 0, W, H); for (const v of [0, 250, 500, 750, 1000]) { g.strokeStyle = "rgba(14,34,48,.14)"; g.lineWidth = 1; g.beginPath(); g.moveTo(40, Y(v)); g.lineTo(W - 12, Y(v)); g.stroke(); tx(v / 10 + (v ? "만" : ""), 36, Y(v) + 5, "#4f4638", "right"); }
  if (!shown) { g.fillStyle = "rgba(255,184,28,.2)"; g.fillRect(X(S), 18, X(55) - X(S), H - 46); } for (const y of W < 420 ? [1970, 1985, 2000, 2025] : [1970, 1980, 1990, 2000, 2010, 2025]) tx(y, Math.min(X(y - Y0), W - 20), H - 8);
  line(B.slice(0, S + 1).map((v, i) => [X(i), Y(v)]), "#0e2230", 4); const p = my.map((v, i) => v == null ? null : [X(S + i), Y(v)]).filter(Boolean);
  if (p.length === 1) { const a = "여기부터 그려 보세요"; tx(a, X(S) + (X(55) - X(S)) / 2, 44, "#0e2230", "center", '16px "Jua",sans-serif'); }
  if (p.length > 1) line(p, "#ff4b33", 5); g.fillStyle = "#ff4b33"; g.beginPath(); const e = shown ? [X(S), Y(B[S])] : p.at(-1); g.arc(...e, 8, 0, 7); g.fill();
  if (shown) { const n = Math.floor(25 * shown), r = B.slice(S, S + n + 1).map((v, i) => [X(S + i), Y(v)]); line(r, "#0e2230", 5); g.fillStyle = "#0e2230"; g.beginPath(); g.arc(...r.at(-1), 7, 0, 7); g.fill(); if (shown === 1) tx("25.4만", X(55) + 6, Y(B[55]) + (my[25] < B[55] ? -14 : 26), "#0e2230", "right", '800 17px "Outfit","Jua",sans-serif'); }
}
function at(e) { const r = cv.getBoundingClientRect(), i = Math.round((e.clientX - r.left - 40) / (W - 58) * 55) - S, v = Math.max(0, Math.min(MAX, (H - 28 - (e.clientY - r.top)) / (H - 48) * MAX)); return [Math.max(0, Math.min(25, i)), v]; }
function put(e) { const [i, v] = at(e); if (i < 1) { lastI = [0, B[S]]; return; } let [a, av] = lastI || (() => { let k = i; while (my[k] == null) k--; return [k, my[k]]; })(); const n = Math.abs(i - a); for (let k = 1; k <= n; k++) { const j = a + Math.sign(i - a) * k; if (j) my[j] = av + (v - av) * k / n; } if (!n) my[i] = v; for (let k = 1; k < i; k++) if (my[k] == null) { let q = k; while (my[q] == null) q++; my[k] = my[k - 1] + (my[q] - my[k - 1]) / (q - k + 1); } lastI = [i, v]; ready(); draw(); }
function ready() { const f = my.every((v) => v != null); $("#ok").disabled = !f; $("#ok").textContent = f ? "실제 숫자와 겹쳐 보기" : "2025년까지 그려 주세요"; }
cv.addEventListener("pointerdown", (e) => { if (shown) return; down = true; lastI = null; cv.setPointerCapture(e.pointerId); put(e); }); cv.addEventListener("pointermove", (e) => { if (down) put(e); }); for (const t of ["pointerup", "pointercancel"]) cv.addEventListener(t, () => { down = false; lastI = null; });
function reset() { my = Array(26).fill(null); my[0] = B[S]; shown = 0; lastI = null; $("#res").hidden = true; $("#ctl").hidden = false; ready(); draw(); } $("#clr").onclick = reset;
const rg = $$(".kb input"); rg.forEach((r) => { r.oninput = () => { r.nextElementSibling.textContent = r.value + "만"; const p = [[0, B[S]], ...rg.map((x) => [x.dataset.y - 2000, x.value * 10])]; for (let k = 0; k < 5; k++) for (let j = p[k][0]; j <= p[k + 1][0]; j++) my[j] = p[k][1] + (p[k + 1][1] - p[k][1]) * (j - p[k][0]) / 5; ready(); draw(); }; });
$("#ok").onclick = () => {
  $("#ctl").hidden = true; const t0 = performance.now(), D = calm ? 1 : 1800; const step = (t) => { shown = Math.max(.001, Math.min(1, (t - t0) / D)); draw(); if (shown < 1) requestAnimationFrame(step); else done(); }; requestAnimationFrame(step); $(".chart").scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" });
};
function done() {
  const err = my.slice(1).reduce((s, v, i) => s + Math.abs(v - B[S + 1 + i]), 0) / 25, end = my[25] - B[55], T = err < 25 ? ["거의 외우고 있었네요", "통계 보고서를 읽는 취미가 있나요?"] : err < 60 ? ["꽤 가깝게 느끼고 있어요", "큰 흐름을 정확히 짚었어요."] : err < 120 ? ["방향은 맞았어요", "떨어진 시기나 폭이 조금 달랐네요."] : ["생각과 많이 달랐죠?", "그 차이가 이 그래프의 놀라운 점이에요."];
  $("#res").replaceChildren(el("div", { class: "hero" }, el("p", {}, "해마다 평균 이만큼 차이 났어요"), el("p", { class: "big" }, man(err)), el("h3", {}, T[0]), el("p", {}, T[1] + " 2025년은 " + (Math.abs(end) < 15 ? "거의 맞혔어요." : "실제보다 " + man(Math.abs(end)) + " " + (end > 0 ? "많게" : "적게") + " 그렸어요."))), el("p", { style: "margin-top:14px" }, "2001년과 2002년, 단 2년 사이에 14만 명 넘게 줄었어요. 2015년부터 2023년까지 다시 절반 가까이 내려갔고, 2024년과 2025년에는 2년 연속 늘었습니다."), el("div", { class: "row" }, el("button", { type: "button", class: "btn main", onclick: () => share("출생아 수 그래프를 직접 그려 봤는데 실제와 평균 " + man(err) + " 차이 났어. 너는 얼마나 맞힐 것 같아?") }, "친구도 그려 보게 하기"), el("button", { type: "button", class: "btn", onclick: reset }, "다시 그리기")));
  $("#res").hidden = false;
}
const seat = '<svg viewBox="0 0 24 28"><circle cx="12" cy="8" r="6.5" fill="#0e2230"/><path d="M2 28q0-12 10-12t10 12z" fill="#0e2230"/></svg>';
function cls() { const y = +$("#by").value, v = B[y - Y0], n = Math.round(30 * B[55] / v), box = (t, a, k, c) => { const s = el("div", { class: "seats", "aria-hidden": "true" }); for (let i = 0; i < c; i++) { const d = el("div", { class: i < k ? "" : "e" }); d.innerHTML = seat; s.append(d); } return el("div", { class: "rm" }, el("p", {}, t, el("b", {}, a)), s); }; $("#cls").replaceChildren(box(y + "년에 태어난 내 동갑", man(v), 30, 30), box("2025년에 태어난 아이", man(B[55]) + (y === 2025 ? "" : ", 자리로 치면 " + n + "명"), n, Math.max(30, n))); }
$("#by").onchange = cls; $("#bs").onclick = () => { const y = $("#by").value; share(y + "년에 태어난 사람은 " + man(B[y - Y0]) + ". 2025년에 태어난 아이는 25.4만 명이래. 네가 태어난 해는 몇 명일까?"); };
cls(); new ResizeObserver(size).observe(cv); document.fonts?.ready.then(draw);
</script>` }));
