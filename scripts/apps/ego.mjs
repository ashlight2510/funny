import fs from "node:fs"; import path from "node:path";
// 친구가 보는 나: 조하리의 창. 내가 고른 5개와 친구가 고른 5개를 링크로 주고받아 겹쳐 본다. 서버 없음.
import { page, write, ver, AD, nextList, faqList, ROOT } from "../kit/shell.mjs";
// [낱말, 묶음(w 온기, f 재치, s 중심, a 모험), 친구가 골랐을 때 읽어 주는 말]
export const WORDS = [
  ["다정한", "w", "별말 아닌 안부 한 줄이 오래 남았나 봐요."], ["웃긴", "f", "본인은 진지했던 순간까지 포함일 수 있어요."], ["꼼꼼한", "s", "당신이 한 번 본 건 다시 안 봐도 된다고 믿고 있어요."], ["엉뚱한", "a", "다음 말이 예측이 안 돼서 자꾸 듣게 된대요."],
  ["잘 들어주는", "w", "말을 끊지 않는 사람은 생각보다 드물어요."], ["눈치 빠른", "f", "말 안 해도 아는 것 같아서 편할 때가 많았을 거예요."], ["든든한", "s", "급할 때 제일 먼저 떠오르는 번호라는 뜻이에요."], ["호기심 많은", "a", "“그게 뭔데?”라고 물어 준 덕에 신나게 떠들었던 거예요."],
  ["챙겨 주는", "w", "당신이 가방에서 꺼내 준 걸 친구는 다 기억해요."], ["말솜씨 좋은", "f", "같은 얘기도 당신이 하면 더 재밌다는 뜻이에요."], ["솔직한", "s", "돌려 말하지 않아서 오히려 믿을 수 있대요."], ["즉흥적인", "a", "“지금 갈까?” 한마디가 좋은 하루가 됐던 거예요."],
  ["섬세한", "w", "바뀐 머리나 목소리를 먼저 알아챈 적이 있죠?"], ["장난기 많은", "f", "당신이 있으면 자리가 풀려요."], ["차분한", "s", "옆에 있으면 목소리가 같이 낮아진대요."], ["씩씩한", "a", "먼저 문을 열고 들어가는 뒷모습을 봤나 봐요."],
  ["정 많은", "w", "헤어질 때 자꾸 뒤돌아보는 걸 들켰어요."], ["취향 확실한", "f", "선물 고르기 쉬운 친구라는 칭찬이기도 해요."], ["계획적인", "s", "당신을 따라가면 길을 안 잃는다는 믿음이에요."], ["도전하는", "a", "“나 이거 해 보려고”를 자주 들은 모양이에요."],
  ["배려하는", "w", "메뉴를 양보한 횟수를 세고 있었을지도 몰라요."], ["센스 있는", "f", "딱 필요한 말을 딱 필요한 때 했나 봐요."], ["끈기 있는", "s", "그만둘 줄 알았는데 계속하는 걸 지켜봤대요."], ["자유로운", "a", "남 눈치를 덜 보는 모습이 부러웠을 수도 있어요."],
];
export const SOLO = {
  w: ["난로 옆자리", "사람을 데워 주는 말을 많이 골랐어요. 당신은 스스로를 ‘곁에 있는 사람’으로 기억하네요. 받는 쪽일 때의 당신은 어떤지 친구에게 물어보세요."], f: ["분위기 스위치", "자리를 켜고 끄는 낱말을 골랐어요. 사람들이 웃는 순간을 놓치지 않는 편이네요. 친구가 의외로 ‘차분한’을 고를 수도 있어요."],
  s: ["흔들리지 않는 의자", "믿고 기댈 수 있는 낱말을 골랐어요. 스스로 정한 기준이 뚜렷하네요. 친구는 그 기준 뒤의 다정함을 봤을지도 몰라요."], a: ["열린 창문", "밖으로 나가는 낱말을 골랐어요. 새로운 쪽으로 몸이 먼저 기우는 편이네요. 친구 눈에는 든든한 사람일 수도 있어요."],
  wf: ["수다 담요", "따뜻한데 재밌기까지 한 쪽이에요. 위로하다가 웃기고, 웃기다가 위로해요."], ws: ["비상 연락처", "다정하고 믿음직한 쪽이에요. 힘든 날 떠오르는 사람으로 자신을 그렸네요."], wa: ["소풍 대장", "사람을 챙기면서 밖으로 끌고 나가는 쪽이에요. 도시락도 넉넉히 싸 올 것 같아요."],
  fs: ["무표정 개그", "단단한데 웃긴 쪽이에요. 진지한 얼굴로 던진 한마디가 제일 오래가요."], fa: ["예고 없는 불꽃놀이", "재치와 모험이 섞였어요. 당신과의 약속은 계획대로 끝난 적이 드물겠네요."], sa: ["지도 든 탐험가", "겁 없이 떠나지만 준비는 다 해 둔 쪽이에요. 도전하는데 보험도 들어 둡니다."],
};
export function solo(idx, W) { const c = { w: 0, f: 0, s: 0, a: 0 }; idx.forEach((i) => c[W[i][1]]++); const r = Object.keys(c).sort((x, y) => c[y] - c[x]); return c[r[0]] >= 3 ? r[0] : ["w", "f", "s", "a"].filter((k) => k === r[0] || k === r[1]).join(""); }
const faq = [
  ["조하리의 창이 뭔가요?", "심리학자 조셉 루프트와 해링턴 잉햄이 1955년에 소개한 방법이에요. 내가 고른 나와 남이 고른 나를 네 칸에 나눠 놓고 이야기를 시작하는 도구입니다. 여기서는 낱말을 한국어 24개로 새로 골라 가볍게 만들었어요."],
  ["친구 답은 어디에 저장되나요?", "서버로 보내지 않아요. 고른 낱말과 적은 이름이 링크 안에 담겨 오가고, 답장 링크를 열면 이 기기 브라우저에만 쌓입니다. 이름 대신 별명을 써도 돼요."],
  ["친구 여러 명에게 받아도 되나요?", "네. 답장 링크를 열 때마다 같은 창에 더해지고, 같은 낱말을 고른 친구 수가 표시돼요. 한 번에 최대 20명까지 모입니다."],
  ["성격 검사인가요?", "아니에요. 점수도 정답도 없어요. 다르게 고른 낱말을 두고 “왜 그렇게 봤어?”라고 물어보는 게 이 앱의 쓸모입니다."],
];
write("ego", page({
  slug: "ego", image: "/tools/ego/og.jpg", name: "친구가 보는 나", title: "친구가 보는 나 테스트: 내가 아는 나와 얼마나 다를까", desc: "나를 말하는 낱말 5개를 고르고 친구에게 링크를 보내세요. 친구도 5개를 고르면 둘 다 아는 나, 친구만 아는 나, 숨긴 나가 창문 네 칸에 나타나는 조하리의 창 테스트입니다.", cat: "LifestyleApplication", faq,
  head: `<style>
.eg h1{margin-bottom:4px}.eg .lede{margin-bottom:14px}
.eg .words{display:flex;flex-wrap:wrap;gap:8px}
.eg .words button{min-height:46px;padding:6px 14px;border:2px solid var(--ink);border-radius:10px;background:var(--paper);color:var(--ink);font:400 17px/1.3 var(--font-play);cursor:pointer;touch-action:manipulation}
.eg .words button[aria-pressed=true]{background:var(--ink);color:var(--sun)}
.eg .go{position:sticky;bottom:0;padding:12px 0;background:var(--paper-2);margin-top:12px;z-index:2}
.eg .who{display:flex;align-items:center;gap:10px;margin-bottom:14px}.eg .who label{margin:0;flex:none}.eg .who .f{flex:1}
.eg .window{border:12px solid #8a5a34;border-radius:8px;background:#8a5a34;display:grid;grid-template-columns:1fr 1fr;gap:10px;box-shadow:0 12px 0 -2px #6d4426;margin-bottom:26px}
.eg .pane{min-height:190px;padding:12px 10px;background:#cfeefb;display:flex;flex-direction:column;gap:7px;align-items:flex-start;transform-origin:left;animation:eg-open .6s both}
.eg .pane:nth-child(2){background:#ffe6a3;animation-delay:.15s;transform-origin:right}.eg .pane:nth-child(3){background:#ffd3c9;animation-delay:.3s}.eg .pane:nth-child(4){background:#cfd8dc;animation-delay:.45s;transform-origin:right}
@keyframes eg-open{from{transform:perspective(700px) rotateY(70deg);opacity:0}}
.eg .pane h3{margin:0;font-size:18px}.eg .pane small{font-size:14px;line-height:1.4;margin-bottom:4px}
.eg .tag{background:#fffdf6;border:1.5px solid var(--ink);border-radius:7px;padding:3px 9px;font:400 17px/1.4 var(--font-play)}.eg .tag b{color:#b52d1b;font-family:var(--font-latin);margin-left:4px}
.eg .note{border-left:0;padding:0;margin:0 0 14px}.eg .note strong{font:400 18px var(--font-play);display:block}
.eg .solo{background:var(--sun);border-radius:14px;padding:20px}.eg .solo h2{font-size:32px;margin-bottom:6px}.eg .solo p{margin:0}
</style>`,
  body: `<div class="eg"><h1 id="h">친구가 보는 나</h1><p class="lede" id="lead">나를 말하는 낱말을 5개만 고르세요. 그다음 친구에게도 물어볼 거예요.</p>
<div id="app"></div><p id="toast" class="toast" role="status"></p></div>
${AD}
${nextList([["human", "🃏 나를 지치게 하는 사람", "카드를 넘기며 그 사람에게 쓸 말을 찾아요"], ["alcohol", "🍢 술자리 유형 테스트", "하룻밤 고르면 상이 차려지고 영수증이 나와요"], ["soul", "🧭 성향 분석", "나를 더 길게 들여다보는 테스트"]])}
<section class="prose"><h2>네 칸은 이렇게 읽어요</h2><p><strong>둘 다 아는 나</strong>는 서로 말이 통하는 자리예요. <strong>친구만 아는 나</strong>에는 당신이 당연하게 여겨서 못 본 장점이 자주 들어가요. <strong>아직 숨긴 나</strong>는 친구에게 보여 준 적이 없는 모습이고요. 한 칸이 텅 비어도 괜찮아요. 거기서 대화가 시작됩니다.</p></section>
<section class="prose"><h2>누구에게 보내면 재밌을까요</h2><p>제일 오래된 친구와 요즘 친해진 친구에게 같이 보내 보세요. 같은 당신인데 고른 낱말이 다를 거예요. 가족에게 보내면 예상보다 조용한 낱말이 돌아올 때가 많아요.</p></section>
${faqList(faq)}`,
  script: `<script type="module">
import { $, el, share, copy, store, toast } from "${ver("/assets/kit/kit.js")}";
const W = ${JSON.stringify(WORDS)}, SOLO = ${JSON.stringify(SOLO)}, KEY = "ego-window-v1", N = 5;
${solo}
const enc = (a) => a.reduce((m, i) => m + 2 ** i, 0).toString(36), dec = (s) => { const n = parseInt(s, 36); if (!(n > 0 && n < 2 ** 24)) return null; const a = W.map((_, i) => i).filter((i) => Math.floor(n / 2 ** i) % 2); return a.length === N ? a : null; };
const clean = (s) => String(s || "").replace(/\\s+/g, " ").trim().slice(0, 12), q = new URLSearchParams(location.search), a = dec(q.get("a")), b = dec(q.get("b")), name = clean(q.get("n")), from = clean(q.get("m"));
const url = (o) => location.origin + location.pathname + "?" + new URLSearchParams(Object.entries(o).filter(([, v]) => v)), app = $("#app");
let mine = store.get(KEY); if (!mine || !Array.isArray(mine.a) || !Array.isArray(mine.friends)) mine = null;
const title = (h, l) => { $("#h").textContent = h; $("#lead").textContent = l; };
function picker(label, ph, cta, done) {
  let sel = []; const count = el("button", { type: "button", class: "btn main wide", disabled: true }, "5개 더 골라 주세요"), input = el("input", { id: "who", maxlength: 12, placeholder: ph, autocomplete: "off" });
  const order = W.map((_, i) => i);
  const words = el("div", { class: "words", role: "group", "aria-label": "낱말 24개 중 5개" }, order.map((i) => el("button", { type: "button", "aria-pressed": "false", onclick: (e) => { const t = e.currentTarget; if (sel.includes(i)) sel = sel.filter((x) => x !== i); else if (sel.length < N) sel.push(i); else return toast("5개까지예요. 하나를 빼고 골라 주세요."); t.setAttribute("aria-pressed", sel.includes(i)); count.disabled = sel.length < N; count.textContent = sel.length < N ? (N - sel.length) + "개 더 골라 주세요" : cta; } }, W[i][0])));
  count.onclick = () => done(sel.sort((x, y) => x - y), clean(input.value));
  app.replaceChildren(el("div", { class: "who" }, el("label", { for: "who", class: "lab" }, label), el("div", { class: "f" }, input)), words, el("div", { class: "go" }, count));
}
const pane = (h, s, list, cnt) => el("div", { class: "pane" }, el("h3", {}, h), el("small", {}, s), list.map((i) => el("span", { class: "tag" }, W[i][0], cnt && cnt[i] > 1 ? el("b", {}, cnt[i] + "명") : null)));
function windowView(me, friends) {
  const cnt = {}; friends.forEach((f) => f.b.forEach((i) => { cnt[i] = (cnt[i] || 0) + 1; })); const by = (x) => x.sort((p, r) => (cnt[r] || 0) - (cnt[p] || 0)), all = W.map((_, i) => i);
  const both = by(all.filter((i) => me.includes(i) && cnt[i])), only = by(all.filter((i) => !me.includes(i) && cnt[i])), hid = me.filter((i) => !cnt[i]), rest = 24 - both.length - only.length - hid.length;
  return { both, only, hid, node: el("div", { class: "window" }, pane("둘 다 아는 나", both.length ? "서로 고개를 끄덕인 칸" : "아직 겹친 낱말이 없어요", both, cnt), pane("친구만 아는 나", only.length ? "나는 몰랐던 칸" : "친구도 똑같이 봤어요", only, cnt), pane("아직 숨긴 나", hid.length ? "친구가 못 본 칸" : "숨긴 게 하나도 없네요", hid), pane("아무도 안 고른 나", "낱말 " + rest + "개가 남았어요. 다음에 바뀔 수도 있어요.", [])) };
}
const notes = (v) => el("div", {}, el("h2", {}, v.only.length ? "친구는 이걸 봤어요" : "거울처럼 똑같이 봤어요"), (v.only.length ? v.only : v.both).slice(0, 5).map((i) => el("p", { class: "note" }, el("strong", {}, W[i][0]), W[i][2])));
const invite = (m) => share((m.n ? m.n + "님이 " : "") + "“너는 나를 어떤 사람으로 봐?” 낱말 5개만 골라 줘.", url({ a: enc(m.a), n: m.n }));
function home() {
  history.replaceState(null, "", location.pathname); const m = mine, k = solo(m.a, W), S = SOLO[k];
  if (!m.friends.length) {
    title("내가 보는 나는 여기까지", "이제 창문의 나머지 반쪽을 채울 차례예요.");
    app.replaceChildren(el("div", { class: "cols" }, el("div", { class: "solo" }, el("p", {}, m.a.map((i) => W[i][0]).join(", ")), el("h2", {}, S[0]), el("p", {}, S[1])), el("div", { class: "stack" }, el("p", {}, "친구에게 링크를 보내면 내가 뭘 골랐는지 모르는 채로 5개를 골라요. 친구가 보내 준 답장 링크를 이 기기에서 열면 창문이 열립니다."), el("button", { type: "button", class: "btn main huge wide", onclick: () => invite(m) }, "친구에게 물어보기"), el("button", { type: "button", class: "btn wide", onclick: reset }, "낱말 다시 고르기"))));
  } else {
    const v = windowView(m.a, m.friends); title("친구 " + m.friends.length + "명이 본 나", "답장: " + m.friends.map((f) => f.m || "이름 없는 친구").join(", "));
    app.replaceChildren(el("div", { class: "cols" }, v.node, el("div", { class: "stack" }, notes(v), el("button", { type: "button", class: "btn main wide", onclick: () => invite(m) }, "다른 친구에게도 물어보기"), el("button", { type: "button", class: "btn wide", onclick: () => share("친구들이 본 나는 " + v.only.concat(v.both).slice(0, 3).map((i) => W[i][0]).join(", ") + " 사람이래. 너는 어떻게 보여?", url({ a: enc(m.a), n: m.n })) }, "결과 자랑하기"), el("button", { type: "button", class: "btn wide", onclick: reset }, "처음부터 다시"))));
  }
}
function reset() { if (mine?.friends.length && !confirm("모아 둔 친구 답장이 지워져요. 다시 시작할까요?")) return; store.del(KEY); mine = null; start(); }
function start() { history.replaceState(null, "", location.pathname); title("친구가 보는 나", "나를 말하는 낱말을 5개만 고르세요. 그다음 친구에게도 물어볼 거예요."); picker("내 별명", "안 써도 돼요", "내가 보는 나 확인하기", (s, n) => { mine = { a: s, n, friends: [] }; store.set(KEY, mine); home(); scrollTo(0, 0); }); }
function answer() {
  const nm = name || "친구"; title(nm + "님은 어떤 사람인가요?", "떠오르는 대로 5개만 고르세요. " + nm + "님이 고른 낱말은 끝나면 보여 드려요.");
  picker("내 별명", "누가 답했는지 알려 줄 때", "창문 열어 보기", (s, m) => {
    const v = windowView(a, [{ b: s }]), hit = v.both.length; title(hit + "개가 겹쳤어요", [nm + "님에게 꼭 알려 주세요. 모르고 있던 모습만 5개예요.", "하나가 통했네요. 나머지는 새로운 발견이에요.", "서로 꽤 알고 지냈네요.", "많이 통하는 사이예요.", "거의 본인이 고른 수준이에요.", "본인보다 잘 아는 거 아니에요?"][hit]);
    app.replaceChildren(el("div", { class: "cols" }, v.node, el("div", { class: "stack" }, el("p", {}, "‘나’는 " + nm + "님이 고른 낱말, ‘친구’는 당신이 고른 낱말이에요. 답장을 보내면 " + nm + "님도 이 창문을 볼 수 있어요."), el("button", { type: "button", class: "btn main huge wide", onclick: () => share(nm + "님, 내가 본 당신은 " + v.only.concat(v.both).slice(0, 3).map((i) => W[i][0]).join(", ") + " 사람이에요.", url({ a: enc(a), n: name, b: enc(s), m })) }, "답장 보내기"), el("button", { type: "button", class: "btn wide", onclick: () => { mine ? home() : start(); scrollTo(0, 0); } }, "나도 친구에게 물어보기")))); scrollTo(0, 0);
  });
}
if (a && b) {
  if (mine && enc(mine.a) === enc(a)) { if (!mine.friends.some((f) => f.m === from && enc(f.b) === enc(b)) && mine.friends.length < 20) { mine.friends.push({ m: from, b }); store.set(KEY, mine); } home(); }
  else { const v = windowView(a, [{ b }]); title((from ? from + "님이" : "친구가") + " 본 " + (name || "나"), "낱말을 고른 기기에서 이 링크를 열면 다른 친구의 답과 함께 모여요."); app.replaceChildren(el("div", { class: "cols" }, v.node, el("div", { class: "stack" }, notes(v), el("button", { type: "button", class: "btn main wide", onclick: () => { mine ? home() : start(); scrollTo(0, 0); } }, "내 창문 만들기")))); }
} else if (a) answer(); else if (mine) home(); else start();
</script>` }));
// 옛 결과 하위 페이지는 본문으로 보낸다.
for (const f of ["result.html", "result/why.html", "result/impact.html"]) fs.writeFileSync(path.join(ROOT, "public/tools/ego", f), `<!DOCTYPE html><html lang="ko" data-ff-renewed="1"><head><meta charset="UTF-8"><title>페이지 이동 | FunnyFunny Cloud</title><meta name="robots" content="noindex"><link rel="canonical" href="https://funnyfunny.cloud/tools/ego/"><meta http-equiv="refresh" content="0;url=/tools/ego/"></head><body><p><a href="/tools/ego/">새 페이지로 이동하기</a></p></body></html>\n`);
