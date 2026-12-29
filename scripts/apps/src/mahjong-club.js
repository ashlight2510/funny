// 친구 도감, 새 친구 만나기, 한 판 뒤에 받는 것
import { $, el, num, sound, vibrate } from "./games-common.js";
import { CH, SAY, STORY_LV, LV } from "./mahjong-chars.js";
export function clubUI({ club, open, face, talk, choose, me, refresh, hasVoice, brag }) {
  const btn = (t, f, c = "btn") => el("button", { type: "button", class: c, onclick: f }, t), hearts = (i) => { const n = club.lv(i); return el("span", { class: "hts", role: "img", "aria-label": `친밀도 ${n}` }, "♥".repeat(n), el("i", {}, "♥".repeat(LV.length - n))); };
  const how = () => (club.left().length ? (club.ready() ? "" : `솔방울 ${num(club.cost() - club.pine)}개를 더 모으면 새 친구를 만나요. 손님이 앉은 판에서 1등을 해도 친구가 돼요.`) : "모두 만났어요! 이제 친밀도를 올려 이야기를 열어 보세요.");
  function list() {
    open(`친구 도감 ${club.own().length}/${club.all.length}`, el("p", {}, `솔방울 ${num(club.pine)}개. `, how()), club.ready() ? btn(`새 친구 만나기 (${club.cost() ? `솔방울 ${club.cost()}개` : "처음은 무료"})`, meet, "btn main wide") : null,
      el("div", { class: "cg" }, ...club.all.map((i) => { const ok = club.has(i); return el("button", { type: "button", class: ok ? (i === me() ? "me" : "") : "no", onclick: () => detail(i), "aria-label": ok ? `${CH[i].name} 보기` : "아직 못 만난 친구" }, face(i), ok ? CH[i].nick : "???", ok ? hearts(i) : null); })));
  }
  function detail(i) {
    const c = CH[i]; if (!club.has(i)) return open("아직 못 만난 친구", el("p", {}, `${c.from}에서 온다는 소문이 있어요. ${c.line}`), el("p", {}, how()), club.ready() ? btn("새 친구 만나기", meet, "btn main wide") : null, btn("도감으로", list, "btn wide"));
    const lv = club.lv(i), nx = club.next(i), bar = el("i"); bar.style.width = `${nx ? Math.max(4, nx.k * 100) : 100}%`; const line = el("p", { class: "st", role: "status" }, `“${c.say.hello}”`);
    open(c.name, el("div", { class: "who" }, face(i, lv > 3), el("div", {}, el("p", {}, c.from), el("p", {}, c.line), hearts(i), el("div", { class: "bar" }, bar), el("p", {}, nx ? `${nx.need} 더 오르면 친밀도 ${lv + 1}` : "단짝이 됐어요!"), i === me() ? el("p", {}, "지금 함께하는 중이에요.") : btn("이 친구로 하기", () => choose(i), "btn main"))),
      el("h3", {}, hasVoice(i) ? "목소리 듣기" : "하는 말"), line, el("div", { class: "vs" }, ...Object.entries(SAY).map(([k, t]) => btn(t, () => { line.textContent = `“${c.say[k]}”`; talk(i, k); }, ""))),
      el("h3", {}, "이야기"), ...c.story.map((t, n) => (lv >= STORY_LV[n] ? el("p", { class: "st" }, t) : el("p", { class: "st lock" }, `친밀도 ${STORY_LV[n]}에 열려요.`))), el("p", {}, "이 친구로 판을 두면 친밀도가 올라요. 친밀도 4부터는 활짝 웃는 그림으로 맞아 줘요."),
      el("div", { class: "row" }, btn("친구에게 자랑하기", () => brag(i)), btn("도감으로", list)));
  }
  function meet() {
    const i = club.meet(); if (i < 0) return list(); const c = CH[i], out = el("div", { role: "status" }), b = el("button", { type: "button", class: "fl", "aria-label": "패를 뒤집어 새 친구 만나기" }, el("span", {}, el("span", { class: "bk0" }, "톡!"), face(i, true)));
    b.onclick = () => { if (b.classList.contains("on")) return; b.classList.add("on"); b.setAttribute("aria-label", c.name); sound.unlock(); sound.whoosh(); vibrate(40); setTimeout(() => { sound.win(); vibrate([40, 40, 120]); talk(i, "hello"); out.replaceChildren(el("div", { class: "nw" }, el("h3", {}, `${c.name}, 반가워요!`), el("p", {}, `“${c.say.hello}”`), el("p", {}, `${c.from} · ${c.line}`), el("div", { class: "row" }, btn("이 친구로 하기", () => choose(i), "btn main"), btn("자랑하기", () => brag(i)), btn("도감 보기", list)))); }, 520); };
    open("누가 왔을까요?", b, out); refresh();
  }
  /** 결과 화면에 붙일 조각들 */
  function reward(r, i) { return [el("div", { class: "pay" }, el("span", {}, `솔방울 +${r.pine}`), el("span", {}, `${CH[i].nick} 친밀도 +${r.aff}`), r.up ? el("span", { class: "up" }, `친밀도 ${r.up} 달성!${STORY_LV.includes(r.up) ? " 이야기가 열렸어요" : ""}`) : null), r.joined >= 0 ? el("p", { class: "rival" }, `${CH[r.joined].name}: “${CH[r.joined].say.lose}” 새 친구가 됐어요!`) : null, r.joined >= 0 || r.up ? btn(r.joined >= 0 ? `${CH[r.joined].nick} 만나 보기` : `${CH[i].nick} 이야기 보기`, () => detail(r.joined >= 0 ? r.joined : i), "btn wide") : club.ready() ? btn("새 친구 만나기", meet, "btn wide") : null]; }
  return { list, detail, meet, reward };
}
void $;
