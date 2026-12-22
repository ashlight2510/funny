// 무한회귀 무림: 상대의 낌새를 외워 막고, 죽으면 첫 문 앞으로 돌아간다. node scripts/apps/murim.mjs
import { AD, nextList, faqList } from "../kit/shell.mjs"; import { run, make, TOAST } from "./fortune-common.mjs";
const DATA = {
  cue: { sh: "어깨가 들썩", ft: "발끝이 움찔", ey: "눈이 번쩍", sl: "소매가 펄럭", br: "숨을 훅", sw: "칼끝이 까딱" },
  act: ["막기", "피하기", "베기"],
  // 이름, 자리, 처음 만날 때, 낌새 수, 공격 수, 한 수 시간(ms), 옷 색, 특징, 특징 설명
  foe: [
    ["만두 가게 왕씨", "객잔 앞", "외상값은 갚고 지나가게.", 2, 4, 5200, "#ffb81c", ""],
    ["졸린 문지기", "산문", "하암. 몇 번째 오는 얼굴 같은데.", 2, 5, 4600, "#7fc8e8", ""],
    ["부채 든 서생", "대나무 숲", "말로 하지요. 아니, 부채로 하지요.", 3, 5, 4200, "#16b892", ""],
    ["쌍둥이 아우", "안개 다리", "형인지 아우인지 맞혀 보시오.", 3, 6, 3900, "#c9b3f5", "twist", "같은 낌새가 이어서 나오면 답이 한 칸 밀려요. 막기는 피하기로, 피하기는 베기로, 베기는 막기로."],
    ["가면 쓴 객", "빈 절", "내 버릇은 말해 주지 않겠다.", 3, 6, 3900, "#ff8a73", "mute", "낌새를 글로 알려 주지 않아요. 몸을 보세요."],
    ["백발 장로", "구름 계단", "자네, 전에도 여기서 넘어졌지.", 4, 7, 3200, "#f2ead2", ""],
    ["천마", "맨 꼭대기", "그래, 이번이 몇 번째냐.", 4, 9, 2700, "#ff4b33", "twist", "같은 낌새가 이어서 나오면 답이 한 칸 밀려요."],
  ],
  again: ["눈을 뜨니 또 객잔 앞이다. 만두 냄새가 난다.", "닭이 운다. 아까 그 닭이다.", "손바닥에 식은땀뿐, 상처는 없다.", "왕씨가 똑같은 말을 하려고 입을 연다.", "수첩의 먹이 아직 마르지 않았다.", "이번엔 발을 어디에 둘지 안다."],
};
function app(K, H, D) {
  const { $, el, share, toast, store, today, calm } = K, KEY = "murim:v1", A = D.act, day = today(); let free = false, S, F, timer, raf, locked = false;
  const blank = (seed) => ({ seed, loop: 0, best: 0, hp: 3, at: 0, know: D.foe.map(() => ({})), won: [], done: false });
  const saved = store.get(KEY, {}) || {};
  /** 상대마다 낌새와 답의 짝은 씨앗으로 정해진다. 오늘은 누구에게나 같다 */
  const foe = (i) => { const f = D.foe[i], r = H.rng(`${S.seed}:${i}`), cues = H.shuffle(Object.keys(D.cue), r).slice(0, f[3]), map = {}; cues.forEach((c, k) => { map[c] = k < 2 ? -1 : Math.floor(r() * 3); }); const two = H.shuffle([0, 1, 2], r); map[cues[0]] = two[0]; map[cues[1]] = two[1];
    const seq = [...cues]; while (seq.length < f[4]) seq.push(H.pick(cues, r)); let s = H.shuffle(seq, r); if (f[7] === "twist" && !s.some((c, k) => c === s[k - 1])) { const c = s[1]; s[2] = c; } return { f, map, s }; };
  const save = () => { if (!free) store.set(KEY, { ...S, day }); };
  const art = (c) => `<svg viewBox="0 0 400 300" role="img" aria-label="상대 무사"><rect width="400" height="300" fill="#cfe6ee"/><circle cx="318" cy="66" r="34" fill="#ff4b33"/><path d="M0 220 70 120l46 58 60-104 78 118 50-60 96 88v80H0z" fill="#9cc3cf"/><path d="M0 246q100-22 200-6t200-8v68H0z" fill="#0e2230"/><g class="man"><g class="legs" stroke="#0e2230" stroke-width="15" stroke-linecap="round" fill="none"><path d="M192 208l-22 48"/><path class="p-ft" d="M210 208l26 46h16"/></g><g class="p-br"><path d="M166 132q34-20 70 0l12 92q-46 16-94 0z" fill="${c}" stroke="#0e2230" stroke-width="5"/><path d="M160 184h84" stroke="#0e2230" stroke-width="9"/><path d="M186 124l15 34 15-34" fill="none" stroke="#0e2230" stroke-width="5"/></g><path class="p-sl" d="M172 138q-46 18-52 66l30 8q8-34 30-46z" fill="${c}" stroke="#0e2230" stroke-width="5" stroke-linejoin="round"/><g class="p-sh"><path d="M228 136q36 10 48 48l-24 12q-10-24-30-32z" fill="${c}" stroke="#0e2230" stroke-width="5" stroke-linejoin="round"/><g class="p-sw"><path d="M262 196l74-104 6 5-70 106z" fill="#fffdf4" stroke="#0e2230" stroke-width="4" stroke-linejoin="round"/><path d="M252 182l26 20" stroke="#0e2230" stroke-width="9" stroke-linecap="round"/></g></g><circle cx="201" cy="92" r="34" fill="#ffe0bd" stroke="#0e2230" stroke-width="5"/><path d="M166 84q6-42 36-42t34 42q-34-18-70 0z" fill="#0e2230"/><circle cx="201" cy="38" r="11" fill="#0e2230"/><g class="p-ey"><path d="M184 94h11M207 94h11" stroke="#0e2230" stroke-width="6" stroke-linecap="round"/><path class="spark" d="M212 78l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="#ffb81c"/></g><path d="M194 110h14" stroke="#0e2230" stroke-width="4" stroke-linecap="round"/><g class="puff" fill="#fffdf4" stroke="#0e2230" stroke-width="3"><circle cx="160" cy="112" r="9"/><circle cx="140" cy="106" r="13"/></g></g></svg>`;
  const hearts = () => "●".repeat(S.hp) + "○".repeat(3 - S.hp);
  function status() { $("#st").replaceChildren(el("span", {}, `회귀 ${S.loop}번`), el("span", { "aria-label": `기력 ${S.hp}개 남음` }, `기력 ${hearts()}`), el("span", {}, `${Math.min(S.at + 1, 7)}번째 문`)); $("#path").replaceChildren(...D.foe.map((f, i) => el("li", { class: i === S.at && !S.done ? "now" : S.won.includes(i) ? "ok" : "" }, S.won.includes(i) || i <= S.best ? f[0] : "?"))); }
  const say = (...k) => $("#say").replaceChildren(...k.filter(Boolean));
  function note(i) { const k = S.know[i], c = Object.keys(k); return c.length ? el("div", { class: "note" }, el("b", {}, "회귀 수첩"), ...c.map((x) => el("p", {}, `${D.cue[x]} → ${A[k[x]]}`)), F.f[3] > c.length ? el("p", {}, `아직 모르는 낌새 ${F.f[3] - c.length}개`) : null) : null; }
  const btn = (t, fn, main = true) => el("button", { type: "button", class: "btn wide" + (main ? " main huge" : ""), onclick: fn }, t);
  /** 문 앞: 수첩을 외우는 시간 */
  function gate() { clearTimeout(timer); cancelAnimationFrame(raf); F = foe(S.at); S.best = Math.max(S.best, S.at); $("#man").innerHTML = art(F.f[6]); $("#man").className = ""; $("#acts").hidden = true; $("#bar").style.transform = "scaleX(1)"; status(); save();
    const quick = S.won.includes(S.at); say(el("h2", {}, `${F.f[1]}, ${F.f[0]}`), el("p", {}, quick ? "이미 꺾어 본 상대. 한 수면 충분하다." : `“${F.f[2]}”`), F.f[8] ? el("p", { class: "rule" }, F.f[8]) : null, note(S.at), btn(quick ? "한 수에 끝내기" : "칼 뽑기", () => fight(quick))); }
  function fight(quick) { F.i = 0; F.q = quick ? [H.pick(F.s)] : F.s; $("#acts").hidden = false; turn(true); }
  const answer = () => { const c = F.q[F.i], b = F.map[c]; return F.f[7] === "twist" && F.q[F.i - 1] === c ? (b + 1) % 3 : b; };
  function turn(first) { const c = F.q[F.i], m = $("#man"); locked = true; m.className = ""; say(el("p", { class: "cue" }, first ? "온다…" : "…")); $("#bar").style.transform = "scaleX(1)";
    timer = setTimeout(() => { locked = false; m.className = "c-" + c; H.snd.tone(330, .08, .06, "triangle"); say(el("p", { class: "cue" }, F.f[7] === "mute" ? "……" : D.cue[c]), el("p", { class: "cnt" }, `${F.i + 1} / ${F.q.length}`)); const t0 = performance.now(), T = F.f[5] * (calm ? 1.6 : 1); const tick = (n) => { const x = 1 - (n - t0) / T; $("#bar").style.transform = `scaleX(${Math.max(0, x)})`; if (x <= 0) return hit(-1); raf = requestAnimationFrame(tick); }; raf = requestAnimationFrame(tick); }, first ? 650 : 380); }
  function hit(a) { if (locked) return; locked = true; cancelAnimationFrame(raf); const c = F.q[F.i], ok = a === answer(), m = $("#man"); S.know[S.at][c] = F.map[c]; m.className = ok ? "win" : "lose";
    if (ok) { H.snd.tone(520, .12, .12, "square", 880); F.i++; if (F.i >= F.q.length) return timer = setTimeout(beat, 420); say(el("p", { class: "cue" }, ["챙!", "휙!", "쉭!"][a])); return timer = setTimeout(turn, 330); }
    S.hp--; H.snd.tone(160, .35, .2, "sawtooth", 60); status(); const right = A[answer()], tw = answer() !== F.map[c]; say(el("p", { class: "cue bad" }, a < 0 ? "늦었다!" : "당했다!"), el("p", {}, `${D.cue[c]}${tw ? "가 이어서 나왔으니" : "에는"} ${right}.`)); save(); timer = setTimeout(() => (S.hp <= 0 ? die() : turn()), 1700); }
  function beat() { $("#acts").hidden = true; const nw = !S.won.includes(S.at); if (nw) S.won.push(S.at); [523, 659, 784].forEach((f, i) => H.snd.tone(f, .25, .12, "triangle", f, i * .09)); S.at++; if (S.at >= 7) return end(); save(); if (!nw) return gate(); say(el("h2", {}, `${F.f[0]} 격파`), el("p", {}, "다음에 만나면 한 수로 끝낼 수 있다."), btn("다음 문으로", gate)); status(); }
  function die() { $("#acts").hidden = true; S.loop++; S.hp = 3; const where = D.foe[S.at][0]; S.at = 0; save(); status(); $("#man").className = "back"; say(el("h2", {}, `${S.loop}번째 회귀`), el("p", {}, `${where}에게 쓰러졌다. ${D.again[(S.loop - 1) % D.again.length]}`), el("p", {}, "본 것은 전부 수첩에 남아 있다."), btn("다시 산으로", gate)); }
  const rank = () => (S.loop === 0 ? "단 한 번에 오른 전설" : S.loop <= 2 ? "기억력 고수" : S.loop <= 5 ? "수첩을 잘 쓰는 협객" : S.loop <= 9 ? "만두 가게 단골" : "닭 울음소리 전문가");
  const text = () => `무한회귀 무림 ${free ? "자유 수련" : day.slice(5).replace("-", "/")}\n회귀 ${S.loop}번 만에 천마 격파\n${S.loop ? "🔁".repeat(Math.min(S.loop, 10)) + "⚔️" : "⚔️ 한 번에!"}\n${rank()}`;
  function end() { S.done = true; S.at = 6; save(); status(); $("#man").className = "win"; $("#acts").hidden = true; say(el("h2", {}, S.loop ? `회귀 ${S.loop}번 만에 정상` : "회귀 없이 정상"), el("p", { class: "cue" }, rank()), el("p", {}, "천마가 칼을 거두고 묻는다. “내일도 오나?”"), btn("결과 보내기", () => share(text())), btn("새 상대들과 자유 수련", () => { free = true; S = blank(Math.random().toString(36).slice(2)); $("#mode").textContent = "자유 수련"; gate(); }, false)); }
  $("#acts").replaceChildren(...A.map((t, i) => el("button", { type: "button", class: "btn huge a" + i, onclick: () => hit(i) }, t, el("small", { "aria-hidden": "true" }, String(i + 1)))));
  addEventListener("keydown", (e) => { if ($("#acts").hidden || e.repeat) return; const i = ["1", "2", "3"].indexOf(e.key); if (i >= 0) hit(i); });
  document.addEventListener("visibilitychange", () => { if (document.hidden && !$("#acts").hidden) { clearTimeout(timer); cancelAnimationFrame(raf); gate(); } });
  H.snd.button($("#snd")); S = saved.day === day ? saved : blank(day); $("#mode").textContent = `${+day.slice(5, 7)}월 ${+day.slice(8)}일의 무림`; if (S.done) { F = foe(6); $("#man").innerHTML = art(F.f[6]); end(); } else gate();
}
const faq = [["어떻게 하는 게임인가요?", "상대는 공격하기 전에 어깨, 발끝, 눈 같은 곳을 살짝 움직여요. 그 낌새마다 통하는 답이 하나씩 정해져 있어요. 막기, 피하기, 베기 중에서 제때 고르면 됩니다."], ["처음 보는 낌새는 어떻게 맞히나요?", "처음엔 찍어야 해요. 틀리면 기력이 하나 줄지만 정답이 회귀 수첩에 남아요. 기력 세 개를 다 쓰면 첫 문으로 돌아가고 수첩은 그대로예요."], ["매일 바뀌나요?", "네. 날마다 낌새와 답의 짝이 바뀌고, 같은 날에는 모두 같은 상대를 만나요. 친구와 회귀 횟수를 견줘 보세요. 다 깨면 자유 수련으로 더 할 수 있어요."]];
make({ slug: "murim", name: "무한회귀 무림", cat: "GameApplication", faq, title: "무한회귀 무림 | 죽을수록 강해지는 기억력 무협 게임", desc: "상대의 낌새를 읽고 막기, 피하기, 베기 중 하나를 고르세요. 쓰러지면 첫 문 앞으로 돌아가지만 수첩은 남아요. 회귀 몇 번 만에 천마를 꺾을까요? 매일 상대의 버릇이 바뀌는 무료 웹게임이에요.",
  head: `<style>
.k h1{margin-bottom:4px}.k .lede{margin-bottom:14px}.gm{max-width:620px;margin:0 auto}#st{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 14px;font:400 17px var(--font-play);margin-bottom:8px}
#man{border:2px solid var(--ink);border-radius:14px 14px 0 0;overflow:hidden}#man svg{display:block;width:100%}.tb{height:12px;background:var(--paper-2);border:2px solid var(--ink);border-top:0;overflow:hidden}#bar{height:100%;background:var(--coral);transform-origin:left}
#say{border:2px solid var(--ink);border-top:0;border-radius:0 0 14px 14px;background:var(--paper);padding:16px 18px;min-height:190px;display:grid;gap:10px;align-content:center;text-align:center}#say>*{margin:0}.cue{font:400 34px/1.2 var(--font-display)}.bad{color:#b52d1b}.cnt{font-family:var(--font-play)}.rule{background:#ffe9b3;border-radius:9px;padding:9px 12px}
.note{border:1.5px dashed var(--ink);border-radius:9px;padding:10px 14px;text-align:left;background:var(--paper-2)}.note b{font:400 17px var(--font-play)}.note p{margin:2px 0 0}
#acts{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}#acts .btn{padding:8px 4px;touch-action:manipulation;flex-direction:column;gap:0}#acts small{font:500 13px var(--font-latin)}.a0{background:#bfe3f4!important}.a1{background:#c5efe0!important}.a2{background:#ffb4a6!important}@media(hover:none){#acts small{display:none}}
#path{list-style:none;display:flex;flex-wrap:wrap;gap:6px;padding:0;margin:14px 0}#path li{border:1.5px solid var(--ink);border-radius:8px;padding:3px 10px;font-size:15px;background:var(--paper-2)}#path .ok{background:var(--mint)}#path .now{background:var(--sun)}
#man g,#man path{transform-box:fill-box}.spark,.puff{opacity:0}.c-sh .p-sh{animation:up .3s 3 alternate}.c-ft .p-ft{animation:ft .16s 6 alternate}.c-sl .p-sl{transform-origin:right top;animation:sl .2s 5 alternate}.c-br .p-br{transform-origin:center bottom;animation:br .35s 2 alternate}.c-br .puff{animation:puff .8s 1 both}.c-ey .spark{transform-origin:center;animation:spark .45s 2 both}.c-sw .p-sw{transform-origin:left bottom;animation:sw .18s 5 alternate}.win .man{animation:rec .3s}.lose .man{animation:atk .35s}.back svg{animation:bk .7s}
@keyframes up{to{transform:translateY(-16px)}}@keyframes ft{to{transform:translate(12px,-10px)}}@keyframes sl{to{transform:rotate(20deg)}}@keyframes br{to{transform:scale(1.18,1.05)}}@keyframes puff{0%{opacity:0}40%{opacity:1}100%{opacity:0;transform:translateX(-26px)}}@keyframes spark{0%{opacity:0;transform:scale(.4)}50%{opacity:1;transform:scale(2)}100%{opacity:0;transform:scale(.4)}}@keyframes sw{to{transform:rotate(-20deg)}}@keyframes rec{40%{transform:translateX(24px) rotate(5deg)}}@keyframes atk{45%{transform:translate(-22px,16px) scale(1.18)}}@keyframes bk{0%{filter:invert(1)}100%{filter:none}}
@media(prefers-reduced-motion:reduce){.c-sh .p-sh,.c-ft .p-ft,.c-sl .p-sl,.c-br .p-br,.c-sw .p-sw{animation:none;filter:drop-shadow(0 0 0 #ffb81c) drop-shadow(0 0 7px #ffb81c)}.c-ey .spark,.c-br .puff{animation:none;opacity:1}}
</style>`,
  body: `<h1>무한회귀 무림</h1><p class="lede">상대의 낌새를 읽고 답을 고르세요. 쓰러지면 처음으로 돌아가지만, 수첩은 남아요.</p>
<div class="gm"><div id="st"></div><div id="man"></div><div class="tb"><div id="bar"></div></div><div id="say" aria-live="polite"></div><div id="acts" hidden></div><ol id="path" aria-label="일곱 문"></ol><div class="row"><b id="mode"></b><button type="button" class="btn" id="snd"></button></div>${TOAST}</div>
${AD}
<section class="prose"><h2>빨리 깨는 법</h2><p>처음 보는 상대에게는 답을 하나로 정해 놓고 찍으세요. 틀려도 정답이 수첩에 남으니, 한 번 본 낌새에서 다시 틀리지 않는 게 핵심이에요. 이미 꺾은 상대는 한 수만 맞히면 지나가요.</p><p>안개 다리와 정상에는 규칙이 하나 더 있어요. 같은 낌새가 바로 이어지면 답이 한 칸 밀립니다.</p></section>
${nextList([["rps", "나를 읽는 가위바위보", "이번엔 여우가 내 버릇을 외워요."], ["charm", "참참참", "눈치 하나로 이기는 뿅망치 승부예요."], ["reaction-test", "반응속도 테스트", "내 손은 몇 밀리초일까요?"]])}
${faqList(faq)}`, script: run(app, DATA) });
