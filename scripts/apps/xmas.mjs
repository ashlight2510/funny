// 편지 트리: 장식마다 편지를 담아 링크로 보내는 3D 트리. node scripts/apps/xmas.mjs
import path from "node:path"; import { createRequire } from "node:module";
import { page, write, ver, AD, nextList, faqList, ROOT } from "../kit/shell.mjs"; import { HOLD, PACK } from "./testb-common.mjs";
export const OCC = { xmas: ["🎄 크리스마스", "메리 크리스마스"], birthday: ["🎂 생일", "생일 축하해"], cheer: ["🌸 그냥 응원", "네 생각이 났어"] };
export const KIND = { ball: ["🔴", "공"], gift: ["🎁", "약속 쿠폰"], star: ["⭐", "별"], heart: ["💗", "하트"] };
export const IDEA = { ball: ["올해 네 덕분에 웃은 날이 많았어.", "그때 말 못 했는데 정말 고마웠어.", "너랑 먹은 떡볶이가 올해 최고였어.", "네가 내 친구라서 어깨가 좀 올라가."], gift: ["설거지 1회 쿠폰. 기한 없음", "커피 한 잔 쿠폰. 전화하면 바로 감", "아무 말 없이 들어주기 1시간 쿠폰", "심부름 한 번 쿠폰. 비 오는 날 가능"], star: ["내년엔 네가 바라던 일이 꼭 되길.", "아프지 말고 잠 많이 자기.", "새해 첫 끼는 나랑 먹자.", "네 이름 옆에 좋은 소식만 붙길."], heart: ["많이 좋아해. 여기에만 몰래 적어.", "보고 싶다는 말을 이렇게 돌려서 해.", "네가 웃으면 나도 따라 웃게 돼.", "언제나 네 편 1호는 나야."] };
/** 다음 크리스마스까지 며칠 */
export function dday(d) { const y = d.getFullYear(), t = new Date(y, d.getMonth(), d.getDate()), x = new Date(y, 11, 25); return Math.round(((t > x ? new Date(y + 1, 11, 25) : x) - t) / 864e5); }
/** 링크에 담긴 값은 남이 만든 것이니 모양을 하나씩 확인한다 */
export function clean(o, OCC, KIND) { if (!o || typeof o !== "object" || !Array.isArray(o.m)) return null; const s = (x, n) => typeof x === "string" ? x.slice(0, n) : "", m = o.m.filter((x) => Array.isArray(x) && Object.hasOwn(KIND, x[0]) && s(x[1], 45).trim()).slice(0, 7).map((x) => [x[0], s(x[1], 45)]); return { o: Object.hasOwn(OCC, o.o) ? o.o : "xmas", t: s(o.t, 10), f: s(o.f, 10), m }; }
const faq = [
  ["편지는 어디에 저장되나요?", "서버로 보내지 않아요. 편지 글이 링크 뒤쪽에 그대로 담겨서 링크를 받은 사람은 누구나 읽을 수 있습니다. 비밀번호나 전화번호는 적지 마세요. 만들던 트리는 이 기기 브라우저에만 남아요."],
  ["크리스마스가 아니어도 되나요?", "생일과 응원 트리로 바꿀 수 있어요. 배경과 꼭대기 장식, 흩날리는 것이 함께 바뀝니다. 약속 쿠폰만 가득 단 생일 트리도 괜찮은 선물이에요."],
  ["장식은 몇 개까지 달 수 있나요?", "일곱 개까지예요. 한 장식에 45자를 쓸 수 있어요. 더 길게 쓰고 싶으면 두 장식에 이어서 쓰세요."],
];
const esb = createRequire(path.join(ROOT, "scripts/play/build.mjs"))("esbuild"), play = (f) => path.join(ROOT, "scripts/play", f);
esb.buildSync({ entryPoints: [path.join(ROOT, "scripts/apps/src/xmas-tree.js")], bundle: true, format: "esm", minify: true, target: "es2022", legalComments: "none", nodePaths: [play("node_modules")], outfile: path.join(ROOT, "public/tools/xmas/tree.js"), banner: { js: "/* three.js r188, MIT License, https://threejs.org/license */" } });
write("xmas", page({
  slug: "xmas", image: "/tools/xmas/og.jpg", name: "편지 트리", title: "크리스마스 트리 꾸미기: 장식마다 편지를 담아 보내는 카드", desc: "3D 트리에 공, 별, 하트, 약속 쿠폰을 달고 장식마다 짧은 편지를 넣어 링크로 보내세요. 받은 사람은 장식을 하나씩 눌러 읽어요. 크리스마스 카드뿐 아니라 생일, 응원 트리로도 쓸 수 있습니다.", cat: "LifestyleApplication", faq,
  head: `<style>
.xm h1{font-size:clamp(28px,6vw,42px);margin-bottom:2px}.xm .lede{margin-bottom:12px}
.xm .stage{height:min(44vh,380px);min-height:290px;border-radius:14px;overflow:hidden;background:#17384a}.xm .stage canvas{display:block;width:100%;height:100%}@media(min-width:820px){.xm .stage{height:600px}.xm .cols>:first-child{position:sticky;top:12px}}
.xm .kinds{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.xm .kinds span{padding:4px 2px;font-size:15px;line-height:1.25;text-align:center;white-space:normal}
.xm textarea{min-height:76px!important;resize:vertical}.xm .memo{list-style:none;padding:0;margin:0;display:grid;gap:8px}.xm .memo li{display:grid;grid-template-columns:30px 1fr 48px;gap:8px;align-items:center;border-bottom:1px solid var(--line);padding-bottom:8px;line-height:1.45}.xm .memo .btn{padding:0}
.xm .nums{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}.xm .nums .btn{padding:0;min-width:44px;font-size:20px}.xm .nums .on{background:var(--mint)}@media(max-width:380px){.xm .nums{grid-template-columns:repeat(4,1fr)}}
.xm .letter{background:var(--paper);border:2px solid var(--ink);border-radius:14px;padding:22px 20px;min-height:170px;display:grid;align-content:center;text-align:center}.xm .letter p{margin:0;font:400 24px/1.5 var(--font-play)}.xm .letter .k1{font:400 16px var(--font-body);color:var(--muted-on-paper);margin-bottom:6px}.xm .letter.gift{border-style:dashed;background:#ffe9b0}
</style>`,
  body: `<div class="xm"><h1 id="h">편지 트리</h1><p class="lede" id="lead"></p><div class="cols"><div><div class="stage" id="stage"></div></div><div id="side" class="stack"></div></div><p id="toast" class="toast" role="status"></p></div>
${AD}
${nextList([["winter", "🪟 성에 낀 창문 빙고", "이번 겨울에 할 일 16칸을 닦아요"], ["need", "🥫 한마디 자판기", "짧게 한마디만 보내고 싶을 때"], ["year", "🏆 올해의 상", "올해의 나와 친구에게 상을 주세요"]])}
<section class="prose"><h2>뭐라고 쓸지 막막하다면</h2><p>길게 쓰려고 하면 더 어려워요. 장식 하나에 한 가지만 적어 보세요. 올해 같이 웃은 장면 하나, 고마웠는데 말 못 한 일 하나, 내년에 같이 할 일 하나면 세 개가 금방 찹니다. 마지막 장식은 약속 쿠폰으로 두면 다시 만날 이유가 생겨요.</p><p>쿠폰은 작고 확실한 것이 좋아요. “언제든 도와줄게”보다 “설거지 1회”가 진짜로 쓰입니다.</p></section>
${faqList(faq)}`,
  script: `<script type="module">
import { $, $$, el, share, store, toast, calm } from "${ver("/assets/kit/kit.js")}";
const OCC = ${JSON.stringify(OCC)}, KIND = ${JSON.stringify(KIND)}, IDEA = ${JSON.stringify(IDEA)}, KEY = "xmas-tree-v1";
${dday}
${clean}
${PACK}
${HOLD}
hold($(".xm"));
const hm = location.hash.match(/^#t=([\\w-]{4,6000})$/), got = hm && clean(unpack(hm[1]), OCC, KIND); let S = clean(store.get(KEY), OCC, KIND) || { o: "xmas", t: "", f: "", m: [] }, tree = null, kind = "ball", idea = 0, letter; const read = new Set();
const load = import("${ver("/tools/xmas/tree.js")}").then((m) => { tree = m.createTree($("#stage"), { theme: (got || S).o, onPick: (i) => got && open(i) }); tree.set((got || S).m.map((x) => x[0]), !!got); }).catch(() => { $("#stage").append(el("p", { style: "color:#fff6de;text-align:center;padding:40px 20px" }, "이 기기에서는 트리를 그릴 수 없지만 편지는 그대로 쓰고 읽을 수 있어요.")); });
got && got.m.length ? receive() : make();
function make() {
  const n = dday(new Date()); $("#h").textContent = "편지 트리"; $("#lead").textContent = (n ? "크리스마스까지 " + n + "일. " : "오늘은 크리스마스예요. ") + "장식에 편지를 넣어 달고 링크로 보내세요.";
  const ta = el("textarea", { id: "tx", maxlength: 45, rows: 2, placeholder: "예: " + IDEA.ball[0] }), cnt = el("small", {}, "0/45자"), memo = el("ul", { class: "memo" }), send = el("button", { type: "button", class: "btn main wide", onclick: go }, "트리 보내기"), save = () => store.set(KEY, S), addB = el("button", { type: "button", class: "btn main", onclick: add }, "트리에 달기"); ta.addEventListener("input", () => { cnt.textContent = ta.value.length + "/45자"; });
  function add() { const v = ta.value.trim().replace(/\\s+/g, " "); if (!v) { ta.focus(); return toast("편지를 한 줄 적어 주세요."); } if (S.m.length >= 7) return toast("장식은 일곱 개까지예요."); S.m.push([kind, v]); ta.value = ""; cnt.textContent = "0/45자"; save(); tree?.add(S.m.map((x) => x[0])); list(); if (innerWidth < 820) $("#stage").scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" }); }
  function list() { memo.replaceChildren(...S.m.map((x, i) => el("li", {}, el("span", { "aria-hidden": "true" }, KIND[x[0]][0]), el("span", {}, x[1]), el("button", { type: "button", class: "btn", "aria-label": i + 1 + "번 장식 떼기", onclick: () => { S.m.splice(i, 1); save(); tree?.set(S.m.map((y) => y[0])); list(); } }, "×")))); send.disabled = !S.m.length; send.textContent = S.m.length ? "장식 " + S.m.length + "개 단 트리 보내기" : "장식을 하나 이상 달아 주세요"; addB.disabled = S.m.length >= 7; }
  async function go() { S.t = to.value.trim(); S.f = fr.value.trim(); save(); const u = location.origin + location.pathname + "#t=" + pack(S); await share((S.t ? S.t + ", " : "") + OCC[S.o][1] + "!\\n장식 " + S.m.length + "개에 편지를 넣어 뒀어. 하나씩 눌러 봐.", u); }
  const to = el("input", { id: "to", maxlength: 10, value: S.t, autocomplete: "off" }), fr = el("input", { id: "fr", maxlength: 10, value: S.f, autocomplete: "off" });
  fill($("#side"), el("fieldset", {}, el("legend", { class: "sr" }, "장식 고르기"), el("div", { class: "seg kinds" }, Object.entries(KIND).map(([k, v]) => el("label", {}, el("input", { type: "radio", name: "kd", checked: k === kind, onchange: () => { kind = k; idea = 0; ta.placeholder = "예: " + IDEA[k][0]; } }), el("span", {}, v[0] + " " + v[1]))))), el("div", { class: "f" }, el("label", { for: "tx" }, "장식에 넣을 편지"), ta, cnt), el("div", { class: "row" }, el("button", { type: "button", class: "btn", onclick: () => { ta.value = IDEA[kind][idea++ % 4]; cnt.textContent = ta.value.length + "/45자"; } }, "문장 빌리기"), addB), memo,
    el("fieldset", {}, el("legend", { class: "lab" }, "무슨 트리예요?"), el("div", { class: "seg" }, Object.entries(OCC).map(([k, v]) => el("label", {}, el("input", { type: "radio", name: "oc", checked: k === S.o, onchange: () => { S.o = k; save(); tree?.theme(k); } }), el("span", {}, v[0]))))), el("div", { class: "two" }, el("div", { class: "f" }, el("label", { for: "to" }, "받는 사람"), to), el("div", { class: "f" }, el("label", { for: "fr" }, "보내는 사람"), fr)), send, el("p", { class: "hint", style: "margin:0" }, "편지 글은 링크 안에 담겨요. 링크를 받은 사람은 누구나 읽을 수 있으니 비밀은 적지 마세요.")); list();
}
function receive() { $("#h").textContent = (got.t ? got.t + "에게 온 " : "나에게 온 ") + "편지 트리"; $("#lead").textContent = (got.f || "친구") + "의 편지가 " + got.m.length + "통 달려 있어요. 장식을 눌러 읽어 보세요."; letter = el("div", { class: "letter", "aria-live": "polite" }, el("p", {}, OCC[got.o][1] + "!"));
  fill($("#side"), el("div", { class: "nums" }, got.m.map((x, i) => el("button", { type: "button", class: "btn", "aria-label": i + 1 + "번 장식 열기", onclick: () => open(i) }, String(i + 1)))), letter, el("div", { id: "fin", class: "stack" })); }
function open(i) { const [k, t] = got.m[i]; read.add(i); tree?.open(i); $$(".nums .btn")[i].classList.add("on"); letter.className = "letter " + k; fill(letter, el("p", { class: "k1" }, i + 1 + "번 " + KIND[k][0] + " " + KIND[k][1]), el("p", {}, t));
  if (read.size === got.m.length && !$("#fin").firstChild) { setTimeout(() => tree?.light(), calm ? 0 : 700); fill($("#fin"), el("p", { style: "margin:0" }, "다 읽었어요. 꼭대기에 불이 켜졌네요." + (got.m.some((x) => x[0] === "gift") ? " 쿠폰은 화면을 찍어 두고 꼭 쓰세요." : "")), el("a", { class: "btn main wide", href: location.pathname, id: "mine" }, "나도 트리 답장하기")); } }
addEventListener("hashchange", () => location.reload());
</script>` }));
