// 비상금 성벽 (자산 방탄 지수). node scripts/apps/money.mjs
import { page, write, ver, AD, nextList, faqList } from "../kit/shell.mjs";
const app = () => {
  const W = 360, H = 250, cv = $("#field"), g = cv.getContext("2d"), num = (id) => Math.min(1e11, +$("#" + id).value.replace(/\D/g, "") || 0), near = (n) => korean(Math.round(n / 1e4) * 1e4);
  const BX = 206, BY = 208, BW = 13, BH = 13; let wall = [], fly = [], ball = null, tag = null, flag = 0, run = 0, raf = 0, text = "", busy = false;
  const input = () => ({ live: num("live"), cash: num("cash"), inv: num("inv"), loan: num("loan"), mon: +$("[name=mon]:checked").value });
  // 포탄 다섯 발. 현금부터 쓰고 모자라면 투자금을 판다.
  function siege(o, only) {
    let cash = o.cash, inv = o.inv; const need = [], out = [], start = cash + inv;
    for (const [k, n, sub, f] of [["med", "갑자기 병원비", "입원과 수술", () => 3e6], ["rate", "대출 금리 2%p 오름", "1년 이자", () => o.loan * .02], ["crash", "투자금 40% 하락", "바닥에서 팔아야 해요", null], ["fix", "보일러와 차 고장", "하필 같은 날", () => 25e5], ["job", `${o.mon}개월 동안 월급 0원`, `생활비 ${o.mon}달치`, () => o.live * o.mon]]) {
      const before = cash + inv; let cost; if (!f) { cost = inv * .4; inv -= cost; } else { cost = f(); need.push(cost); const a = Math.min(cash, cost); cash -= a; const b = Math.min(inv, cost - a); inv -= b; if (a + b < cost - .5) { out.push({ k, n, sub, cost, cash: 0, inv: 0, before, dead: true, short: cost - a - b }); break; } }
      out.push({ k, n, sub, cost, cash, inv, before });
    }
    if (only) return out.at(-1).dead; const all = 3e6 + o.loan * .02 + 25e5 + o.live * o.mon, rich = (o.cash + o.inv * .6) / all; let gap = 0; if (out.at(-1).dead) { let a = 0, b = all; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; siege({ ...o, cash: o.cash + m }, true) ? a = m : b = m; } gap = b; } const ratio = gap ? (all - gap) / all : Math.max(1, rich); return { out, start, all, gap, score: Math.min(gap ? 99 : 100, Math.max(0, Math.floor(ratio * 100))), ratio, months: o.live ? o.cash / o.live : 99, dead: out.at(-1).dead };
  }
  function build(o) { const t = o.cash + o.inv, n = t ? 100 : 0, c = t ? Math.round(o.cash / t * 100) : 0; wall = []; for (let i = 0; i < n; i++) wall.push({ x: BX + i % 10 * BW, y: BY - Math.floor(i / 10) * BH - BH, inv: i >= c }); fly = []; flag = 0; tag = null; ball = null; }
  function view() {
    const d = Math.min(devicePixelRatio || 1, 2) * cv.clientWidth / W, w = Math.round(W * d); if (!w) return; if (cv.width !== w) { cv.width = w; cv.height = Math.round(H * d); } g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = "#cfe9f5"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#9ed3bb"; g.beginPath(); g.moveTo(0, 190); g.quadraticCurveTo(90, 150, 190, 196); g.quadraticCurveTo(280, 170, 360, 186); g.lineTo(360, 250); g.lineTo(0, 250); g.fill(); g.fillStyle = "#5aa67f"; g.fillRect(0, BY, W, H - BY); g.fillStyle = "#0e2230"; g.fillRect(0, BY, W, 2.5);
    const br = (b) => { g.fillStyle = b.inv ? "#2aa9e0" : "#ffb81c"; g.fillRect(b.x + .6, b.y + .6, BW - 1.2, BH - 1.2); g.strokeStyle = "#0e2230"; g.lineWidth = 1.1; g.strokeRect(b.x + .6, b.y + .6, BW - 1.2, BH - 1.2); };
    // 성 주인: 벽 뒤에 선 사람
    const top = wall.length ? Math.min(...wall.map((b) => b.y)) : BY; g.save(); g.translate(BX + 65, top); g.rotate(flag * 1.2); g.strokeStyle = "#0e2230"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -34); g.stroke(); g.fillStyle = "#ff4b33"; g.beginPath(); g.moveTo(0, -34); g.lineTo(26, -26); g.lineTo(0, -17); g.fill(); g.restore();
    wall.forEach(br); for (const b of fly) { g.save(); g.translate(b.x + 6, b.y + 6); g.rotate(b.r); g.translate(-b.x - 6, -b.y - 6); br(b); g.restore(); }
    g.save(); g.translate(44, 188); g.rotate(-.5); g.fillStyle = "#0e2230"; g.beginPath(); g.roundRect(-14, -13, 58, 26, 9); g.fill(); g.fillStyle = "#4a5f6b"; g.fillRect(38, -15, 7, 30); g.restore(); g.fillStyle = "#ff4b33"; g.beginPath(); g.arc(42, 196, 15, 0, 7); g.fill(); g.strokeStyle = "#0e2230"; g.lineWidth = 3; g.stroke(); g.beginPath(); g.arc(42, 196, 4, 0, 7); g.stroke();
    if (ball) { g.fillStyle = "#0e2230"; g.beginPath(); g.arc(ball.x, ball.y, 9, 0, 7); g.fill(); g.fillStyle = "#fff6de"; g.beginPath(); g.arc(ball.x - 3, ball.y - 3, 2.2, 0, 7); g.fill(); }
    if (tag) { g.textAlign = "left"; g.fillStyle = "#0e2230"; g.beginPath(); g.roundRect(10, 10, 340, 48, 8); g.fill(); g.font = '18px "Jua",sans-serif'; g.fillStyle = "#fff6de"; g.fillText(tag[0], 22, 31); g.font = '15px "Jua",sans-serif'; g.fillStyle = "#ffb81c"; g.fillText(tag[1], 22, 50); }
    else if (!wall.length) { g.fillStyle = "#0e2230"; g.textAlign = "center"; g.font = '16px "Jua",sans-serif'; g.fillText("아직 벽돌이 없어요", BX + 65, 120); }
  }
  const anim = (ms, f) => new Promise((ok) => { const id = run, t0 = performance.now(); let p = t0; const s = (t) => { if (id !== run) return ok(false); const k = Math.min(1, Math.max(0, (t - t0) / ms)); f(k, Math.min(.05, (t - p) / 1000)); p = t; for (const b of fly) { b.vy += 620 * .016; b.x += b.vx * .016; b.y += b.vy * .016; b.r += b.w * .016; if (b.y > BY - BH && b.vy > 0) { b.y = BY - BH; b.vy *= -.3; b.vx *= .6; b.w *= .5; } } view(); k < 1 ? requestAnimationFrame(s) : ok(true); }; requestAnimationFrame(s); });
  async function fire() {
    if (busy) return; const o = input(); if (!o.live) return $("#live").focus(); busy = true; run++; $("#go").disabled = true; $("#res").hidden = true; build(o); const r = siege(o); view(); if (innerWidth < 820) cv.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
    for (const s of r.out) {
      const want = r.start ? Math.round((s.cash + s.inv) / r.start * 100) : 0, wantInv = r.start ? Math.round(s.inv / r.start * 100) : 0; tag = [s.n, `${s.sub}, ${near(s.cost)}`]; const ty = wall.length ? Math.max(...[Math.min(...wall.map((b) => b.y)) + 16]) : BY - 12;
      if (!calm) await anim(850, (k) => { ball = { x: 84 + (BX - 84) * k, y: 164 + (ty - 164) * k - Math.sin(k * Math.PI) * 74 }; }); ball = null;
      const kill = (inv, n) => { for (let i = wall.length - 1; i >= 0 && n > 0; i--) if (wall[i].inv === inv) { const [b] = wall.splice(i, 1); n--; if (!calm) fly.push({ ...b, vx: 20 + Math.random() * 170, vy: -90 - Math.random() * 210, r: 0, w: (Math.random() - .5) * 16 }); } };
      kill(true, wall.filter((b) => b.inv).length - wantInv); kill(false, wall.length - want); wall.forEach((b, i) => { b.ty = BY - Math.floor(i / 10) * BH - BH; b.tx = BX + i % 10 * BW; }); navigator.vibrate?.(20);
      await anim(calm ? 60 : 900, (k) => { for (const b of wall) { b.x += (b.tx - b.x) * .2; b.y += (b.ty - b.y) * .2; } if (s.dead) flag = k; }); fly = fly.filter((b) => b.x < W);
    }
    tag = [r.dead ? "성벽이 무너졌어요" : "끝까지 버텼어요", r.dead ? `${r.out.length}번째 포탄에서 돈이 떨어졌어요` : `남은 돈 ${near(r.out.at(-1).cash + r.out.at(-1).inv)}`]; view(); show(o, r); busy = false; $("#go").disabled = false; $("#go").textContent = "다시 쏘기";
  }
  function show(o, r) {
    const N = r.ratio >= 2 ? "강철 요새" : r.ratio >= 1 ? "튼튼한 돌성" : r.ratio >= .6 ? "벽돌담" : r.ratio >= .3 ? "나무 울타리" : "모래성", gap = r.gap;
    $("#name").textContent = N; $("#score").textContent = r.score; $("#mon").textContent = r.months >= 99 ? "" : `월급이 끊겨도 현금만으로 ${r.months < 1 ? "한 달이 안 되게" : r.months.toFixed(1) + "개월"} 버텨요.`;
    $("#rows").replaceChildren(...["med", "rate", "crash", "fix", "job"].map((k, i) => { const s = r.out[i], nm = { med: "병원비", rate: "금리 오름", crash: "투자금 하락", fix: "보일러와 차", job: `월급 ${o.mon}개월 끊김` }[k]; return el("li", { class: !s ? "skip" : s.dead ? "bad" : "" }, el("span", {}, nm), el("b", {}, !s ? "못 갔어요" : s.dead ? `${near(s.short)} 모자람` : `-${near(s.cost)}`)); }));
    $("#tip").textContent = gap ? `다섯 발을 다 막으려면 현금이 ${near(gap)} 더 필요해요. ${o.loan * .02 > o.live ? "대출을 먼저 줄이면 필요한 돈도 같이 줄어요." : `한 달에 30만원씩 모으면 ${Math.ceil(gap / 3e5).toLocaleString("ko-KR")}개월이에요.`}` : o.cash < o.live * 3 ? "벽은 버텼지만 현금이 생활비 석 달치보다 적어요. 투자금을 바닥에서 팔아야 할 수도 있어요." : "이 정도 충격은 막을 수 있어요. 더 긴 실직도 넣어 보세요.";
    text = `내 비상금 성벽은 "${N}", 방탄 지수 ${r.score}점!\n${r.dead ? `${r.out.length}번째 포탄에서 무너졌어요.` : "포탄 다섯 발을 다 막았어요."} 너는 몇 발까지 버텨?`; $("#res").hidden = false; if (innerWidth >= 820) $("#res").focus({ preventScroll: true });
  }
  for (const id of ["live", "cash", "inv", "loan"]) { const e = $("#" + id), h = $("#k-" + id), f = () => { h.textContent = korean(num(id)); if (!busy) { run++; build(input()); view(); } }; e.addEventListener("input", () => { const n = num(id); e.value = n ? n.toLocaleString("ko-KR") : ""; f(); }); f(); }
  $("#f").addEventListener("submit", (e) => { e.preventDefault(); fire(); }); $("#send").addEventListener("click", () => share(text)); new ResizeObserver(view).observe(cv); document.fonts?.ready.then(view);
};
const faq = [["방탄 지수는 어떻게 계산하나요?", "병원비, 금리, 수리비, 끊긴 월급에 드는 돈 가운데 지금 가진 돈으로 막을 수 있는 비율입니다. 현금을 먼저 쓰고 모자라면 투자금을 팔며, 100점이면 다섯 발을 모두 막습니다."], ["실업급여나 보험금은 왜 없나요?", "받을 수 있는지와 금액이 사람마다 다르기 때문에 뺐습니다. 받을 돈이 있다면 ‘바로 쓸 현금과 예금’에 더해서 계산해 보세요."], ["비상금은 얼마가 알맞나요?", "정답은 없습니다. 월급이 규칙적이면 생활비 3개월치, 수입이 들쭉날쭉하면 6개월치 이상을 첫 목표로 잡는 경우가 많습니다."]];
const field = (id, l, v, d) => `<div class="f"><label for="${id}">${l}</label><div class="in"><input id="${id}" type="text" inputmode="numeric" autocomplete="off" value="${v}"><span class="u">원</span></div><small id="k-${id}"></small>${d ? `<small>${d}</small>` : ""}</div>`;
write("money", page({
  slug: "money", image: "/tools/money/og.jpg", name: "비상금 성벽", cat: "FinanceApplication", faq, title: "비상금 얼마나 필요할까 | 내 돈 방탄 지수 테스트",
  desc: "생활비, 현금, 투자금, 대출을 넣으면 내 돈으로 쌓은 성벽에 병원비, 금리 인상, 주가 하락, 실직 포탄이 날아와요. 몇 발까지 버티는지와 모자란 비상금을 계산해요.",
  head: `<style>.k .lede{margin-bottom:12px}#scene{border:2px solid var(--ink);border-radius:14px;overflow:hidden}#field{display:block;width:100%;aspect-ratio:360/250}#key{display:flex;gap:16px;margin:0;padding:8px 14px;background:var(--ink);color:var(--paper);font-size:15px;flex-wrap:wrap}#key i{display:inline-block;width:14px;height:14px;margin-right:6px;vertical-align:-2px;background:var(--sun)}#key .v{background:var(--sky)}
#res{outline:0}#res .dark{display:grid;grid-template-columns:auto 1fr;gap:4px 18px;align-items:center}#score{font-size:68px;margin:0}#name{font:400 30px/1.2 var(--font-play);margin:0}#mon{margin:0}#rows{list-style:none;padding:0;margin:0}#rows li{display:flex;justify-content:space-between;gap:10px;padding:9px 0;border-bottom:1px solid var(--line)}#rows b{font-family:var(--font-latin)}#rows .bad{color:#a5230f}#rows .skip{color:var(--muted-on-paper)}</style>`,
  body: `<h1>비상금 성벽</h1><p class="lede">내 돈으로 쌓은 벽에 포탄 다섯 발을 쏴 볼게요.</p>
<div class="cols"><div class="stack"><div id="scene"><canvas id="field" role="img" aria-label="내 돈으로 쌓은 성벽에 대포를 쏘는 그림"></canvas><p id="key"><span><i></i>현금</span><span><i class="v"></i>투자금</span><span>벽돌 하나가 내 돈의 1%</span></p></div>
<div id="res" class="stack" tabindex="-1" aria-live="polite" hidden><div class="dark"><p class="big" id="score"></p><div><p style="margin:0">방탄 지수</p><p id="name"></p></div><p id="mon" style="grid-column:1/-1"></p></div><ul id="rows"></ul><p id="tip"></p><button class="btn main wide huge" id="send">친구 성벽도 쏴 보기</button><p id="toast" class="toast" role="status"></p></div></div>
<form id="f" class="stack"><div class="two">${field("live", "생활비 (월세, 상환 포함)", "2,000,000")}${field("cash", "바로 쓸 현금과 예금", "8,000,000")}</div><div class="two">${field("inv", "주식과 코인", "5,000,000")}${field("loan", "변동금리 대출 잔액", "30,000,000")}</div><fieldset class="f"><legend>월급이 끊기는 기간</legend><div class="seg">${[3, 6, 12].map((m) => `<label><input type="radio" name="mon" value="${m}"${m === 6 ? " checked" : ""}><span>${m}개월</span></label>`).join("")}</div></fieldset><button class="btn main wide huge" id="go">포탄 쏘기</button></form></div>
${AD}
<section><h2>날아오는 포탄 다섯 발</h2><div class="scroll"><table><thead><tr><th scope="col">순서</th><th scope="col">무슨 일</th><th scope="col">나가는 돈</th></tr></thead><tbody><tr><th scope="row">1</th><td>갑자기 병원비</td><td>300만원</td></tr><tr><th scope="row">2</th><td>대출 금리 2%포인트 오름</td><td>대출의 2% (1년)</td></tr><tr><th scope="row">3</th><td>주식과 코인 하락</td><td>투자금의 40%</td></tr><tr><th scope="row">4</th><td>보일러와 차 고장</td><td>250만원</td></tr><tr><th scope="row">5</th><td>월급 끊김</td><td>생활비 × 고른 개월</td></tr></tbody></table></div><p class="hint">금액은 시험을 위해 정한 가정이에요. 실제로 이런 일이 한꺼번에 온다는 예측은 아니에요. 그동안 새로 모으는 돈은 계산하지 않아요.</p></section>
<section class="prose"><h2>벽을 두껍게 쌓는 순서</h2><p>먼저 생활비 한 달치 현금을 따로 두세요. 갑자기 고장 난 물건 때문에 카드 할부를 쓰는 일이 줄어요.</p><p>그다음 석 달치까지 늘리고, 이자가 높은 대출을 줄이세요. 투자금은 떨어졌을 때 팔지 않아도 될 만큼 현금이 있을 때 힘을 발휘해요.</p></section>
${nextList([["specific", "내 자산 화물선", "벽을 쌓은 재료가 한쪽으로 쏠렸는지 보세요."], ["savings-goal", "목표 저축 계산기", "모자란 비상금을 언제까지 채울 수 있을까요?"], ["loancalc", "대출 이자 계산기", "금리가 바뀌면 매달 갚을 돈이 얼마나 달라질까요?"]])}
${faqList(faq)}
<section class="src"><p>입력한 금액은 저장하거나 서버로 보내지 않아요. 참고용 계산이고 금융 상담이 아니에요.</p></section>`,
  script: `<script type="module">import { $, el, share, korean, calm } from "${ver("/assets/kit/kit.js")}";\n(${app})();</script>`,
}));
