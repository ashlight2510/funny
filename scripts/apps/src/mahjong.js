import { createGame, $, $$, el, share, store, bestOf, days, num, sound, noGL, rng, today, vibrate } from "./games-common.js";
import { tone, noise, loadClip, playClip } from "./games-sound.js";
import { call } from "./games-3d.js";
import * as M from "./mahjong-core.js"; import * as A from "./mahjong-ai.js"; import { BOOK, SAME, TOTAL, parse } from "./mahjong-yaku.js"; import { createTable, cell } from "./mahjong-table.js"; import { CH, BASE, createClub } from "./mahjong-chars.js"; import { clubUI } from "./mahjong-club.js";
const ART = window.__MJ, host = $("#stage"), { kind, isRed } = M;
let table; try { table = createTable($("#tbl"), ART.tiles); } catch (e) { console.error(e); noGL(); throw e; }
const best = bestOf("ff-mj-best"), dayBest = () => bestOf(`ff-mj-day-${today()}`), streak = days("mahjong"), opt = { coach: true, tap: false, fast: false, quiet: false, voice: true, me: 0, ...store.get("ff-mj-opt", {}) }, saveOpt = () => store.set("ff-mj-opt", opt), got = () => store.get("ff-mj-yaku", {}) || {}, rec = () => ({ n: 0, first: 0, sum: 0, ...store.get("ff-mj-rec", {}) });
const club = createClub(store, (i) => !!ART.pic[CH[i].id]); if (!club.has(opt.me)) opt.me = 0;
const LEN = { one: 0, east: 1, south: 2, daily: 1 }, MODE = { one: "한 국", east: "동풍전", south: "반장전", daily: "오늘의 판" };
const SONG = { bpm: 84, wave: "sine", lead: [76, 0, 79, 0, 81, 0, 0, 79, 76, 0, 74, 0, 72, 0, 0, 0, 74, 0, 76, 0, 79, 0, 0, 76, 74, 0, 72, 0, 69, 0, 0, 0], bass: [48, 0, 0, 0, 52, 0, 0, 0, 45, 0, 0, 0, 43, 0, 0, 0] };
let resuming = false, match, rd, mode, seed, chars = [0, 1, 2, 3], token = 0, ask = null, sel = -1, rmode = false, log = [], big = null, fresh = 0;

// ── 작은 도구
export const tileEl = (id, tag = "i", props = {}) => { const c = typeof id === "string" ? 34 + "mps".indexOf(id) : cell(id), t = el(tag, { ...props, class: `mt ${props.class || ""}` }); t.style.setProperty("--x", c % 8); t.style.setProperty("--y", (c / 8) | 0); return t; };
const kt = (k, c) => tileEl(k * 4 + (k === 4 || k === 13 || k === 22 ? 1 : 0), "i", { class: c || "", role: "img", "aria-label": M.tileName(k) }), nm = (id) => (isRed(id) ? "빨간 " : "") + M.tileName(kind(id));
/** 받침에 맞춰 을/를 등을 붙인다 */
const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c % 28 ? a : b); };
const CK = () => { noise(.045, .4, 3200); tone(1500, .035, "triangle", .08, 700); }, sleep = async (ms, my = token) => { let left = ms * (opt.fast ? .45 : 1); while (left > 0 || g.state === "pause") { const t = performance.now(); await new Promise((r) => setTimeout(r, Math.max(16, Math.min(left, 120)))); if (my !== token) throw STOP; if (g.state !== "pause") left -= performance.now() - t; } }, STOP = Symbol();
const talk = (i, k) => { const v = ART.voice?.[CH[i].id]; if (v && opt.voice && v.m[k]) playClip(v.u, v.m[k], .95); };
const portrait = (i, win) => ART.pic[CH[i].id]?.[win ? 1 : 0] || "";
const face = (i, win, cls = "") => { const p = el("span", { class: "ava " + cls }); p.style.backgroundImage = `url(${portrait(i, win)})`; return p; };

const g = createGame({ slug: "mahjong", song: SONG, unit: "점", start: (m) => begin(m), home, blur: false, pause() { host.classList.add("held"); }, resume() { host.classList.remove("held"); },
  keys: { ArrowLeft: (d) => d && step(-1), ArrowRight: (d) => d && step(1), Enter: (d) => d && !document.activeElement?.closest?.("button") && drop(sel), Space: (d) => d && drop(sel) } });

// ── 판 시작과 진행
function begin(m) {
  token++; clearUI(); let s = null; const old = resuming; resuming = false; if (old && (s = store.get("ff-mj-save"))) { mode = s.mode; seed = s.seed; match = s.match; chars = s.chars; log = s.log || []; big = s.big || null; fresh = s.fresh || 0; }
  else { mode = m; seed = m === "daily" ? "mj" + today() : String(Math.random()).slice(2); const r = rng(seed + "seat"), mix = (l) => l.filter((i) => i !== opt.me).map((i) => [r(), i]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    // 오늘의 판은 누구에게나 같은 상대. 다른 판은 모은 친구들이 오고, 가끔 아직 못 만난 손님이 한 자리에 앉는다
    let foes = mix(m === "daily" ? [0, 1, 2, 3] : club.own()).slice(0, 3); if ((m === "east" || m === "south") && club.left().length && r() < .5) foes = mix([...foes.slice(0, 2), mix(club.left())[0]]); chars = [opt.me, ...foes]; match = M.newMatch(LEN[m], Math.floor(r() * 4)); log = []; big = null; fresh = 0; }
  chars.forEach((i) => { new Image().src = portrait(i, true); const v = ART.voice?.[CH[i].id]; if (v && opt.voice) loadClip(v.u); }); streak.mark(); run(token).catch((e) => { if (e !== STOP) { console.error(e); throw e; } });
}
async function run(my) {
  while (!match.over) {
    store.set("ff-mj-save", { mode, seed, match, chars, log, big, fresh, day: today() }); rd = M.roundOf(match, M.shuffleWall(rng(`${seed}-${match.n}`))); rd.no = (match.hand % 4) + 1; closeRes(); sel = -1; rmode = false; seats(); table.zoom(1); table.speed.k = opt.fast ? .6 : 1; hand([]); table.sync(rd); dora();
    call(`${M.WIND[rd.wind]} ${rd.no}국${rd.honba ? ` ${rd.honba}본장` : ""}`); for (let i = 0; i < 3; i++) { CK(); await sleep(150, my); } if (!match.n) { const q = chars.findIndex((i) => !club.has(i)); if (q > 0) { say(q, "hello"); line(`손님 ${jo(CH[chars[q]].name, "이", "가")} 왔어요! 1등을 하면 친구가 돼요.`); await sleep(1500, my); } } hand(); await sleep(600, my);
    while (rd.phase !== "end") { if (rd.phase === "act") await turn(my); else await calls(my); }
    await finish(my); match = M.advance(match, rd);
  }
  store.del("ff-mj-save"); over();
}
async function turn(my) {
  const p = rd.turn, o = rd.acts(p); show(); let a;
  if (p === 0) { if (rd.riichi[0] && !o.tsumo && !o.kans.length) { await sleep(520, my); a = { t: "discard", id: rd.drawn[0] }; } else a = await myTurn(o, my); }
  else { const t0 = performance.now(); a = A.choose(rd, p, o, A.STYLE[chars[p]]); await sleep((a.riichi || a.t !== "discard" ? 700 : 430) + Math.random() * 260 - (performance.now() - t0), my); }
  acts([]); if (a.riichi) { say(p, "riichi"); await cut(p, "리치!", my); }
  if (a.t === "ankan" || a.t === "kakan") { say(p, "kan"); call("깡!"); tone(180, .4, "triangle", .3, 80); }
  if (a.t === "tsumo") { say(p, "tsumo"); await cut(p, "쯔모!", my, true); }
  rd.act(p, a); if (a.t === "discard") CK(); sel = -1; rmode = false; acts([]); show(); if (rd.phase !== "end") await sleep(a.t === "discard" ? 300 : 560, my);
}
async function calls(my) {
  const L = rd.last, pick = [null, null, null, null], opts = [0, 1, 2, 3].map((p) => (p === L.p ? null : rd.calls_(p))), can = (o) => o && (o.ron || o.pon.length || o.chi.length || o.kan);
  for (let p = 1; p < 4; p++) if (can(opts[p])) pick[p] = A.react(rd, p, opts[p], A.STYLE[chars[p]]);
  const mine = opts[0]; if (mine && opt.quiet) { mine.pon = []; mine.chi = []; mine.kan = false; } if (can(mine)) pick[0] = await myCall(mine, my); acts([]);
  // 론 > 퐁·깡 > 치. 실제로 이뤄지는 것만 외친다
  const order = [1, 2, 3].map((i) => (L.p + i) % 4), ron = order.filter((p) => pick[p]?.t === "ron"), who = ron[0] ?? order.find((p) => pick[p]?.t === "pon" || pick[p]?.t === "kan") ?? order.find((p) => pick[p]?.t === "chi");
  if (ron.length) for (const p of ron) { say(p, "ron"); await cut(p, "론!", my, true); } else if (who !== undefined) { const t = pick[who].t; say(who, t); call({ pon: "퐁!", chi: "치!", kan: "깡!" }[t]); tone(420, .12, "triangle", .2, 640); noise(.06, .35, 2400, "lowpass", .1); vibrate(20); }
  const wasRiichi = L.riichi && !ron.length; rd.resolve(pick); if (wasRiichi) tone(1200, .25, "sine", .1); dora(); acts([]); show(); if (who !== undefined && !ron.length) await sleep(520, my); else if (rd.phase !== "end") await sleep(120, my);
}

// ── 내 차례
const wait = (my) => new Promise((ok, no) => { ask = { ok: (v) => { ask = null; ok(v); }, no }; const t = setInterval(() => { if (!ask || my !== token) { clearInterval(t); if (my !== token) no(STOP); } }, 300); });
let options = null, tips = null;
async function myTurn(o, my) {
  options = o; tips = o.discards.length ? A.rate(rd, 0, o.discards) : null; if (rd.drawn[0] >= 0) tone(700, .04, "sine", .05); const B = [];
  if (o.tsumo) B.push(["쯔모", () => ask.ok({ t: "tsumo" }), "win"]); if (o.riichi.length) B.push([rmode ? "리치 취소" : "리치", toggleRiichi, "ri"]);
  for (const k of o.kans) B.push([o.kans.length > 1 ? `깡 ${M.tileName(k.k)}` : "깡", () => ask.ok(k)]); if (o.nine) B.push(["다시 나누기", () => ask.ok({ t: "nine" })]); if (rd.riichi[0]) B.push(["그냥 버리기", () => ask.ok({ t: "discard", id: rd.drawn[0] })]);
  acts(B); hand(); coach(); const a = await wait(my); options = tips = null; return a;
}
function toggleRiichi() { rmode = !rmode; sel = -1; const b = $("#acts .ri"); if (b) b.textContent = rmode ? "리치 취소" : "리치"; hand(); coach(); }
function drop(id) { if (!ask || !options || id < 0 || !options.discards.includes(id) || rd.phase !== "act") return; if (rmode && !options.riichi.includes(id)) return; ask.ok({ t: "discard", id, riichi: rmode }); }
function tap(id) { if (!ask || !options) return; if (rmode && !options.riichi.includes(id)) return; if (!options.discards.includes(id)) return coach("방금 부른 패와 이어지는 패는 바로 버릴 수 없어요."); if (sel === id || opt.tap) return drop(id); sel = id; tone(900, .03, "sine", .05); hand(); coach(); }
function step(d) { if (!options) return; const h = order(), i = h.indexOf(sel); let j = i < 0 ? (d < 0 ? h.length - 1 : 0) : (i + d + h.length) % h.length; for (let n = 0; n < h.length && !(options.discards.includes(h[j]) && (!rmode || options.riichi.includes(h[j]))); n++) j = (j + d + h.length) % h.length; sel = h[j]; hand(); coach(); }
async function myCall(o, my) {
  const id = rd.last.id, B = [], rec = opt.coach && !o.ron ? A.react(rd, 0, o) : null; vibrate(30); tone(880, .1, "sine", .12); sleep(130, my).then(() => tone(1175, .14, "sine", .12), () => {});
  if (o.ron) B.push(["론", () => ask.ok({ t: "ron" }), "win"]); if (o.kan) B.push(["깡", () => ask.ok({ t: "kan" })]);
  const pair = (t, name, l) => l.forEach((ids) => B.push([name, () => ask.ok({ t, ids }), rec?.t === t && String(rec.ids) === String(ids) ? "rec" : "", ids])); pair("pon", "퐁", o.pon); pair("chi", "치", o.chi); B.push([o.ron ? "안 받기" : "넘기기", () => ask.ok(null), "no"]); acts(B);
  if (o.ron) line([tileEl(id, "i", { class: "s" }), `${kind(id) === 32 ? "발로" : jo(nm(id), "으로", "로")} 났어요! 론을 누르면 ${num(M.up100(o.ron.base * (rd.dealer === 0 ? 6 : 4)))}점이에요.`]); else line([tileEl(id, "i", { class: "s" }), !opt.coach ? "부를 수 있는 패예요." : rec ? `코치: ${{ pon: "퐁", chi: "치", kan: "깡" }[rec.t]} 추천. 손이 빨라져요.` : "코치: 넘기는 걸 추천해요. 부르면 리치를 못 해요."]);
  const a = await wait(my); acts([]); line(); return a;
}

// ── 화면
const order = () => { const h = rd.hands[0], d = rd.drawn[0]; return [...h.filter((i) => i !== d), ...(d >= 0 ? [d] : [])]; };
function hand(force) {
  const box = $("#hand"), ids = force || order(), focus = document.activeElement?.dataset?.id, my = !!options, bestK = opt.coach && my && !options.tsumo && !rd.riichi[0] && tips?.[0] ? tips[0].k : -1, risk = tips?.risk || []; if (rmode) $("#acts").classList.add("wait"); else $("#acts").classList.remove("wait");
  const rk = rmode && tips ? tips.filter((x) => options.riichi.some((i) => kind(i) === x.k)).sort((a, b) => b.n - a.n)[0]?.k : bestK;
  box.replaceChildren(...ids.map((id) => { const k = kind(id), ok = my && options.discards.includes(id) && (!rmode || options.riichi.includes(id)), safe = opt.coach && my && risk.length && risk.every((f) => f.safe.has(k)), b = tileEl(id, "button", { type: "button", class: `${id === rd.drawn[0] ? "new " : ""}${id === sel ? "sel " : ""}${my && !ok ? "off " : ""}${rk === k && ok ? "best " : ""}`, "data-id": id, "aria-label": nm(id) + (rk === k ? ", 코치 추천" : "") + (safe ? ", 안전" : ""), onclick: () => tap(id) }); if (rk === k && ok) b.append(el("b", {}, "추천")); else if (safe && ok) b.append(el("b", { class: "safe" }, "안전")); if (rd.dora.some((x) => M.doraOf(kind(x)) === k) || isRed(id)) b.append(el("u")); return b; }));
  if (focus) $(`[data-id="${focus}"]`, box)?.focus({ preventScroll: true });
}
const line = (kids = []) => $("#coach").replaceChildren(...[].concat(kids).filter((x) => x != null));
function coach(msg) {
  if (msg) return line(msg); if (!options || !tips) return line(); if (options.tsumo) return line("다 모았어요! 쯔모를 누르면 이겨요."); if (rd.riichi[0]) return line("깡을 할 수 있어요. 안 해도 괜찮아요.");
  const pickK = sel >= 0 ? kind(sel) : -1, x = tips.find((t) => t.k === pickK), b = tips[0], ks = (l) => l.slice(0, 7).map((k) => kt(k, "s"));
  if (x) { if (x.sh === 0 && x.ks.length) { const all = rd.rivers[0].some((r) => x.ks.includes(kind(r.id))) || x.ks.includes(x.k); return line([`${jo(M.tileName(x.k), "을", "를")} 버리면`, ...ks(x.ks), `기다림 (${x.n}장 남음)${all ? " · 내가 버린 패라 쯔모로만 나요" : ""}`]); }
    if (!opt.coach) return line(opt.tap ? "" : "한 번 더 누르면 버려요."); return line(x.sh > tips.base ? `${jo(M.tileName(x.k), "은", "는")} 필요한 패예요. 버리면 한 걸음 멀어져요.` : [`${M.tileName(x.k)} 버리면 좋은 패 ${x.ks.length}종 ${x.n}장`, " · 한 번 더 누르면 버려요"]); }
  if (rmode) return line("리치! 버릴 패를 골라요. 밝은 패만 버릴 수 있어요."); if (!opt.coach) return line(); const hot = tips.risk.filter((f) => f.riichi).map((f) => CH[chars[f.q]].name);
  if (hot.length && b.sh > 0) return line(`${hot[0]} 리치 중! ${b.d < 1 ? "맞지 않을 패부터 버려요." : "덜 위험한 패를 골랐어요."}`); if (options.riichi.length) return line("한 장 남았어요! 리치를 걸 수 있어요."); if (tips.base <= 0) return line("한 장만 더 오면 나요.");
  line(`${tips.base === 1 ? "두 장" : tips.base + 1 + "장"} 더 맞추면 완성 · 노려 볼 족보: ${A.hopes(rd, 0).join(", ") || "리치"}`);
}
function acts(list) { $("#acts").replaceChildren(...list.map(([t, f, c, ids]) => el("button", { type: "button", class: c || "", onclick: () => ask && f() }, t, ids ? el("span", {}, ...[...ids, rd.last.id].sort((a, b) => a - b).map((i) => tileEl(i, "i", { class: "s" + (i === rd.last.id ? " hot" : "") }))) : null))); }
function dora() { $("#dora").replaceChildren(el("small", {}, "도라"), ...rd.dora.map((i) => kt(M.doraOf(kind(i))))); }
function show() { table.sync(rd); hand(); seats(); }
function seats() { for (let p = 0; p < 4; p++) { const s = $(`#s${p}`), i = chars[p]; if (s.dataset.c !== String(i)) { s.dataset.c = i; $(".ava", s).replaceWith(face(i)); $("strong", s).textContent = CH[i].nick; } $("em", s).textContent = `${M.WIND[rd.seat(p)]} ${rd.scores[p]}`; s.classList.toggle("on", rd.phase === "act" && rd.turn === p); s.classList.toggle("ri", !!rd.riichi[p]); s.classList.toggle("boss", rd.dealer === p); } }
function say(p, k) { const b = $(`#s${p} q`); b.textContent = CH[chars[p]].say[k]; talk(chars[p], k); b.classList.remove("go"); void b.offsetWidth; b.classList.add("go"); }
async function cut(p, text, my, win) { const c = $("#cut"); c.className = win ? "win" : ""; c.replaceChildren(face(chars[p], true), el("b", {}, text)); void c.offsetWidth; c.classList.add("go"); if (win) { sound.crack(); tone(220, .5, "triangle", .25, 880); table.burst(p, true); vibrate([40, 40, 120]); } else { sound.whoosh(); tone(660, .5, "triangle", .16, 1320, .1); vibrate(60); } await sleep(win ? 1250 : 950, my); c.classList.remove("go"); }
const clearUI = () => { ask = options = tips = null; closeRes(); acts([]); line(); $("#hand").replaceChildren(); $("#cut").classList.remove("go"); $$(".seat q").forEach((q) => q.classList.remove("go")); };

// ── 한 국의 결과
const closeRes = () => { $("#res").hidden = true; $("#res").replaceChildren(); };
const deltaRow = (delta) => el("ul", { class: "dl" }, ...[0, 1, 2, 3].map((p) => el("li", { class: p ? "" : "me" }, face(chars[p]), el("span", {}, p ? CH[chars[p]].name : "나"), el("b", { class: delta[p] > 0 ? "up" : delta[p] < 0 ? "dn" : "" }, delta[p] > 0 ? "+" + num(delta[p]) : num(delta[p])), el("small", {}, num(rd.scores[p])))));
async function finish(my) {
  const r = rd.result, box = $("#res"); acts([]); line(); rmode = false; const open = r.type === "win" ? r.wins.map((w) => w.p) : r.type === "draw" ? [1, 2, 3].filter((p) => r.tenpai[p]) : []; table.sync(rd, { open }); hand(); seats();
  const next = (kids, last) => new Promise((ok, no) => { box.replaceChildren(el("div", { class: "card" }, ...kids, el("button", { type: "button", class: "btn main huge", onclick: () => ok() }, last ? "계속" : "다음 사람"))); box.hidden = false; box.scrollTop = 0; $("button.huge", box).focus({ preventScroll: true }); const t = setInterval(() => { if (my !== token) { clearInterval(t); no(STOP); } else if (box.hidden) clearInterval(t); }, 300); });
  if (r.type === "win") {
    for (const [i, w] of r.wins.entries()) {
      const s = w.score, ts = w.from === w.p, melds = rd.melds[w.p], h = rd.hands[w.p].filter((x) => x !== w.id), rank = M.rankName(s), pt = Math.max(...[w.delta[w.p] - (i ? 0 : rd.honba * 300 + stickPts(r, i))]), me = w.p === 0;
      const line1 = s.yakuman ? rank : `${s.han}판 ${s.fu}부${rank ? " · " + rank : ""}`; let news = []; if (me) { const o = got(); for (const y of s.yaku) { const id = SAME[y[2]] || y[2]; if (M.YAKU[id] && !o[id]) { o[id] = today(); news.push(y[0]); fresh++; } } store.set("ff-mj-yaku", o); if (!big || pt > big.pt) big = { pt, rank, hand: [...h, ...melds.flatMap((m) => m.ids), w.id], yaku: s.yaku.map((y) => y[0] + (y[1] > 1 && !s.yakuman && /도라/.test(y[0]) ? ` ${y[1]}` : "")) }; sound.win(); } else if (w.from === 0) sound.lose(); else sound.ding(.8);
      await next([el("div", { class: "hd" }, face(chars[w.p], true, "lg"), el("div", {}, el("h2", {}, `${me ? "내가" : jo(CH[chars[w.p]].name, "이", "가")} ${ts ? "쯔모" : "론"}`), el("p", {}, ts ? "직접 뽑아서 났어요" : `${w.from ? CH[chars[w.from]].name : "내"}${w.from ? "의" : "가 버린"} 패로 났어요`), el("p", { class: "pt" }, el("b", {}, num(pt)), "점"), el("p", {}, line1))),
        el("div", { class: "row t-row" }, el("span", {}, ...h.map((x) => tileEl(x, "i", { class: "m" }))), ...melds.map((m) => el("span", {}, ...m.ids.map((x) => tileEl(x, "i", { class: "m" })))), el("span", { class: "w" }, tileEl(w.id, "i", { class: "m" }))),
        el("ol", { class: "yk" }, ...s.yaku.map((y, n) => { const li = el("li", {}, el("span", {}, y[0], news.includes(y[0]) ? el("mark", {}, "첫 수집") : null), el("b", {}, s.yakuman ? "역만" : `${y[1]}판`)); li.style.animationDelay = `${.15 + n * .16}s`; return li; })), i === r.wins.length - 1 ? deltaRow(r.delta) : null], i === r.wins.length - 1);
    }
  } else {
    const t = r.type === "draw" ? [0, 1, 2, 3].filter((p) => r.tenpai[p]) : []; sound.pop(.7);
    await next([el("h2", {}, r.type === "abort" ? `${r.why}, 다시 나눠요` : r.flow?.length ? "유국만관!" : "유국, 패가 다 떨어졌어요"), el("p", {}, r.type === "abort" ? { 구종구패: "첫 손에 1, 9, 글자패가 아홉 종류 넘게 왔어요.", 사풍연타: "네 명이 첫 차례에 같은 바람패를 버렸어요.", 사가리치: "네 명 모두 리치를 걸었어요.", 사깡산료: "깡이 네 번 나왔어요." }[r.why] : r.flow?.length ? "1, 9, 글자패만 버리고 끝까지 갔어요." : t.length ? `한 장 남긴 사람: ${t.map((p) => (p ? CH[chars[p]].name : "나")).join(", ")}` : "모두 한 장 남은 손이 아니었어요."), t.includes(0) || t.length ? el("div", { class: "row t-row" }, el("span", {}, ...(t.includes(0) ? rd.hands[0].map((x) => tileEl(x, "i", { class: "m" })) : []))) : null, deltaRow(r.delta)], true);
  }
  log.push(r.delta[0]); closeRes();
}
const stickPts = (r, i) => { if (i) return 0; const s = r.wins.reduce((a, w) => a + w.delta.reduce((x, y) => x + y), 0); return s; };

// ── 끝
function over() {
  const o = M.rankOrder(match), me = o.indexOf(0) + 1, pt = match.scores[0], r = rec(), isBest = best.put(pt), dayUp = mode === "daily" && dayBest().put(pt); store.set("ff-mj-rec", { n: r.n + 1, first: r.first + (me === 1), sum: r.sum + me }); if (me === 1) { sound.win(); table.st.burst([0, 3, 0], 120); }
  const text = `솔바람 마작 ${MODE[mode]}${mode === "daily" ? ` (${today().slice(5).replace("-", "/")})` : ""} ${me}등, ${num(pt)}점${big ? `\n제일 큰 손: ${big.yaku.slice(0, 4).join(" ")} ${big.rank || num(big.pt) + "점"}` : ""}`;
  const win = o[0], gs = chars.findIndex((i) => !club.has(i)), pay = club.settle({ mode, me: chars[0], rank: me, fresh, guest: gs > 0 && LEN[mode] && mode !== "daily" ? chars[gs] : -1 }); setTimeout(() => talk(win ? chars[win] : chars[0], "win"), 900);
  g.over([el("div", { class: "end" }, face(chars[win], true, "xl"), el("div", {}, el("h2", {}, `${me}등이에요`), el("p", {}, win ? `${CH[chars[win]].name}: “${CH[chars[win]].say.win}”` : `“${CH[chars[0]].say.win}”`))), el("ol", { class: "rk" }, ...o.map((p, i) => el("li", { class: p ? "" : "me" }, el("b", {}, i + 1), face(chars[p]), el("span", {}, p ? CH[chars[p]].name : `나 (${CH[chars[0]].name})`), el("em", {}, num(match.scores[p]))))), big ? el("p", {}, `제일 큰 손: ${big.yaku.join(" ")} (${num(big.pt)}점)`) : null, g.rival ? el("p", { class: "rival" }, pt > g.rival.n ? `친구 기록 ${num(g.rival.n)}점을 넘었어요!` : `친구 기록 ${num(g.rival.n)}점까지 ${num(g.rival.n - pt)}점 남았어요.`) : null, ...ui.reward(pay, chars[0]), isBest && r.n ? el("p", { class: "rival" }, "내 최고 점수예요!") : dayUp ? el("p", {}, "오늘 내 최고 점수로 적었어요.") : null], text, { score: Math.max(0, pt), delay: 700, again: "한 판 더", url: `${location.origin}${location.pathname}#a=1&beat=${Math.max(0, pt)}&m=${mode}${mode === "daily" ? `&d=${today()}` : ""}`, send: (t, u) => sendCard(t, u, endCard(me, pt)) });
}
function home(ov) {
  token++; host.classList.remove("held"); clearUI(); rd = null; table.zoom(1.18); table.poster([0, 4, 8, 9, 13, 17, 18, 22, 26, 27, 28, 29, 30, 31, 32, 33].map((k) => k * 4)); const s = store.get("ff-mj-save"), r = rec(), yk = Object.keys(got()).length, d = dayBest().v;
  $("#hi", ov).style.backgroundImage = `url(${portrait(opt.me)})`; const rs = $("#rs", ov); if (s && !s.match?.over && (s.mode !== "daily" || s.day === today())) { rs.hidden = false; rs.textContent = `이어서 하기 (${MODE[s.mode]} ${M.WIND[(s.match.hand >> 2) % 4]} ${(s.match.hand % 4) + 1}국)`; rs.addEventListener("click", () => { resuming = true; g.start(s.mode); }); }
  $("#hb", ov).textContent = [r.n ? `${r.n}판, 평균 ${(r.sum / r.n).toFixed(1)}등, 1등 ${r.first}번` : "", d ? `오늘의 판 ${num(d)}점` : ""].filter(Boolean).join(" · "); $("#ykb", ov).textContent = `족보 도감 ${yk}/${TOTAL}`; $("#ykb", ov).onclick = book; $("#lrn", ov).onclick = learn; $("#qz", ov).onclick = () => quiz(daily());
  pickRow(ov); if (!r.n) $("#lrn", ov).classList.add("main");
}

function pickRow(ov = document) {
  const pk = $("#pk", ov); if (!pk) return; const who = () => { const c = CH[opt.me]; $("#hi", ov).style.backgroundImage = `url(${portrait(opt.me, club.lv(opt.me) > 3)})`; $("#who", ov).textContent = `${c.name} · ${c.line}`; };
  pk.replaceChildren(...club.own().map((i) => el("button", { type: "button", "aria-pressed": String(i === opt.me), "aria-label": `${CH[i].name}로 하기`, onclick: (e) => { choose(i); e.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" }); } }, face(i)))); who();
  const b = $("#clb", ov), go = club.ready(); b.classList.toggle("main", go); b.replaceChildren(go ? "새 친구 만나기" : "친구 도감", el("small", {}, ` ${club.own().length}/${club.all.length} · 솔방울 ${num(club.pine)}`)); b.onclick = () => (club.ready() ? ui.meet() : ui.list()); const on = $("[aria-pressed=true]", pk); if (on) pk.scrollLeft = on.offsetLeft - pk.offsetLeft - 60;
}
function choose(i) { opt.me = i; saveOpt(); sound.unlock(); talk(i, "hello"); pickRow(); }

// ── 창: 배우기, 족보, 설정, 문제
const dlg = $("#dlg"), open = (title, ...kids) => { $("#dt").textContent = title; $("#db").replaceChildren(...kids.filter(Boolean)); if (!dlg.open) dlg.showModal(); $("#db").scrollTop = 0; }; $("#dx").onclick = () => dlg.close(); dlg.addEventListener("click", (e) => e.target === dlg && dlg.close());
const ui = clubUI({ club, open, face, portrait, talk: (i, k) => { sound.unlock(); talk(i, k); }, choose: (i) => { choose(i); dlg.close(); }, me: () => opt.me, refresh: () => pickRow(), hasVoice: (i) => !!ART.voice?.[CH[i].id],
  brag: (i) => { dlg.close(); sendCard(`솔바람 마작에서 ${jo(CH[i].name, "을", "를")} 만났어!`, `${location.origin}${location.pathname}#a=1`, friendCard(i)); } });
const rowOf = (s, c = "m") => el("div", { class: "row t-row" }, ...(s.match(/\d+[mpsz]/g) || []).map((x) => el("span", {}, ...parse(x).map((k) => kt(k, c)))));
function book() { const o = got(); open(`족보 도감 ${Object.keys(o).length}/${TOTAL}`, el("p", {}, "이 가운데 하나는 있어야 이길 수 있어요. 직접 이기면 도장이 찍혀요."), ...BOOK.map(([t, l]) => el("section", {}, el("h3", {}, t), el("ul", { class: "bk" }, ...l.map(([id, d, h]) => el("li", { class: o[id] ? "got" : "" }, el("strong", {}, M.YAKU[id][0]), el("p", {}, d), h ? rowOf(h, "s") : null)))))); }
const LESSON = [
  ["네 묶음과 한 쌍을 먼저 만들면 이겨요", ["세 장짜리 묶음 넷과 똑같은 두 장(머리) 하나, 모두 14장이에요. 묶음은 숫자가 이어지거나, 같은 패 세 장이면 됩니다."], "234m567p888s345s99m"],
  ["패는 34종류, 네 장씩 있어요", ["만(萬), 통(동그라미), 삭(대나무)은 1부터 9까지 있어요. 글자패는 동남서북과 백발중이고, 이어지는 묶음은 못 만들어요."], "19m19p19s1234567z"],
  ["한 장 뽑고 한 장 버려요", ["내 차례가 되면 한 장이 저절로 와요. 필요 없는 패를 눌러 버리세요. ‘추천’이 붙은 패를 따라 버리면 됩니다."], ""],
  ["한 장 남으면 리치", ["한 장만 오면 끝나는 손이 되면 리치를 걸 수 있어요. 1,000점을 걸고, 그 뒤로는 손을 못 바꿔요. 대신 리치만으로 이길 자격이 생깁니다."], "234m567m345p99s67s"],
  ["남이 버리면 론, 내가 뽑으면 쯔모", ["남이 버린 패로 완성하면 론, 그 사람이 점수를 다 내요. 내가 뽑으면 쯔모, 셋이 나눠 냅니다."], ""],
  ["치, 퐁은 조심해서", ["남이 버린 패를 가져와 묶음을 만들 수 있어요. 빨라지지만 리치를 못 걸어요. 그때는 탕야오나 백발중 같은 다른 족보가 꼭 있어야 이길 수 있어요."], "555z"],
];
function learn() { let i = 0; const draw = () => { const [t, ps, h] = LESSON[i]; open(`마작 배우기 ${i + 1}/${LESSON.length}`, el("h3", {}, t), h ? rowOf(h) : null, ...ps.map((p) => el("p", {}, p)), el("div", { class: "row" }, i ? el("button", { type: "button", class: "btn", onclick: () => { i--; draw(); } }, "이전") : null, el("button", { type: "button", class: "btn main", onclick: () => { if (++i < LESSON.length) return draw(); dlg.close(); opt.coach = true; saveOpt(); g.start("one"); } }, i < LESSON.length - 1 ? "다음" : "코치랑 한 국 해 보기"))); }; draw(); }
function setup() { const ck = (k, t, d) => el("label", { class: "ck" }, el("input", { type: "checkbox", ...(opt[k] ? { checked: "" } : {}), onchange: (e) => { opt[k] = e.target.checked; saveOpt(); table.speed.k = opt.fast ? .6 : 1; if (rd && options) { hand(); coach(); } } }), el("span", {}, el("strong", {}, t), d)); open("설정", ck("coach", "코치 켜기", "버릴 패를 추천하고 안전한 패를 알려 줘요."), ck("quiet", "부르기 끄기", "치, 퐁, 깡을 묻지 않아요. 론은 물어봐요."), ck("tap", "한 번 눌러 버리기", "끄면 두 번 눌러야 버려요."), ck("fast", "빠르게", "상대가 더 빨리 둬요."), ART.voice && Object.keys(ART.voice).length ? ck("voice", "목소리 켜기", "캐릭터가 말할 때 소리가 나요.") : null, rd && rd.phase === "act" && rd.turn === 0 && options && !rd.melds[0].length && rd.hands[0].length === 14 ? el("button", { type: "button", class: "btn wide", onclick: () => askFriend(rd.hands[0], rd.dora.map((i) => M.doraOf(kind(i)))) }, "지금 내 손패, 친구에게 물어보기") : null, isFull() ? el("div", { class: "row" }, el("button", { type: "button", class: "btn", onclick: (e) => { $("#mute").click(); e.currentTarget.textContent = $("#mute").textContent; } }, $("#mute").textContent), g.playing ? el("button", { type: "button", class: "btn", onclick: () => { dlg.close(); g.pause(); } }, "잠깐 멈춤") : null) : null); }
$("#set").onclick = setup; $("#yb").onclick = book;

// 뭐 버릴래: 손패 14장을 링크에 담아 친구에게 묻는다
const AB = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijk", enc = (ids) => ids.map((i) => AB[cell(i)]).join(""), dec = (s) => { const n = {}; const r = [...s].map((c) => { const x = AB.indexOf(c); if (x < 0) return -1; if (x > 33) return [16, 52, 88][x - 34]; const red = x === 4 || x === 13 || x === 22; n[x] = (n[x] ?? (red ? 0 : -1)) + 1; return n[x] > 3 ? -1 : x * 4 + n[x]; }); return r.length === 14 && !r.includes(-1) && new Set(r).size === 14 ? r.sort((a, b) => a - b) : null; };
// 공유 그림(1080x1080): 손패가 그대로 보여야 친구가 바로 답할 수 있다
const load = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
async function cardOf(paint) {
  const c = document.createElement("canvas"), x = c.getContext("2d"), css = getComputedStyle(document.querySelector("main h1")).fontFamily, atlas = await load(ART.tiles); c.width = c.height = 1080; try { await Promise.race([document.fonts.load(`80px ${css}`, "솔바람 마작 뭐 버릴래 등 점"), new Promise((r) => setTimeout(r, 1500))]); } catch {}
  x.fillStyle = "#177a66"; x.fillRect(0, 0, 1080, 1080); x.fillStyle = "#c4763c"; for (const r of [[0, 0, 1080, 26], [0, 1054, 1080, 26], [0, 0, 26, 1080], [1054, 0, 26, 1080]]) x.fillRect(...r); x.textAlign = "center"; x.textBaseline = "alphabetic"; x.lineJoin = "round";
  const text = (t, y, size, fill = "#fff6de", edge = "#10222e", X = 540, w = 940) => { x.font = `400 ${size}px ${css}`; while (x.measureText(t).width > w && size > 30) x.font = `400 ${(size -= 3)}px ${css}`; if (edge) { x.strokeStyle = edge; x.lineWidth = size * .2; x.strokeText(t, X, y); } x.fillStyle = fill; x.fillText(t, X, y); };
  const tile = (id, X, Y, w, on) => { const n = cell(id), h = w * 1.375; x.fillStyle = "#10222e"; x.beginPath(); x.roundRect(X - 3, Y - 3, w + 6, h + w * .1 + 6, w * .15); x.fill(); x.fillStyle = "#ff7a4d"; x.beginPath(); x.roundRect(X, Y, w, h + w * .1, w * .13); x.fill(); x.fillStyle = on ? "#ffd766" : "#fffaf0"; x.beginPath(); x.roundRect(X, Y, w, h, w * .13); x.fill(); if (atlas) x.drawImage(atlas, (n % 8) * 128, ((n / 8) | 0) * 176, 128, 176, X, Y, w, h); };
  await paint({ x, text, tile }); return new Promise((ok) => c.toBlob(ok, "image/png"));
}
const quizCard = (ids, dk) => cardOf(({ text, tile }) => { text("너라면 뭐 버릴래?", 205, 112); text("도라", 320, 46, "#ffcf33", "#10222e", 480); tile(dk[0] * 4 + (dk[0] === 4 || dk[0] === 13 || dk[0] === 22 ? 1 : 0), 540, 258, 62); ids.forEach((id, i) => tile(id, 72 + (i % 7) * 136, 410 + ((i / 7) | 0) * 212, 120)); text("솔바람 마작", 930, 66, "#ffcf33"); text("funnyfunny.cloud", 996, 38, "#fff6de", null); });
const endCard = (me, pt) => cardOf(async ({ x, text, tile }) => { const im = await load(portrait(chars[0], me === 1)); if (im) { const h = 640, k = Math.max(460 / im.width, h / im.height); x.save(); x.beginPath(); x.roundRect(80, 90, 460, h, 40); x.fillStyle = "#8fd8c4"; x.fill(); x.clip(); x.drawImage(im, 80 + (460 - im.width * k) / 2, 90, im.width * k, im.height * k); x.restore(); x.strokeStyle = "#10222e"; x.lineWidth = 8; x.beginPath(); x.roundRect(80, 90, 460, h, 40); x.stroke(); }
  text(`${me}등`, 330, 190, me === 1 ? "#ffcf33" : "#fff6de", "#10222e", 790, 420); text(`${num(pt)}점`, 440, 76, "#fff6de", "#10222e", 790, 420); text(MODE[mode], 530, 50, "#8fe0cb", "#10222e", 790, 420); if (big) { text(big.rank || `${num(big.pt)}점`, 630, 62, "#ff9a7a", "#10222e", 790, 420); text(big.yaku.join(" "), 700, 38, "#fff6de", "#10222e", 790, 430); const h = big.hand || []; h.forEach((id, i) => tile(id, 540 - (h.length * 66) / 2 + i * 66, 782, 60, i === h.length - 1)); } else text(CH[chars[0]].say[me === 1 ? "win" : "lose"], 850, 50, "#fff6de"); text("솔바람 마작", 960, 60, "#ffcf33"); text("funnyfunny.cloud", 1018, 34, "#fff6de", null); });
const friendCard = (i) => cardOf(async ({ x, text }) => { const im = await load(portrait(i, true)); if (im) { const h = 720, w = 620, k = Math.max(w / im.width, h / im.height); x.save(); x.beginPath(); x.roundRect(230, 60, w, h, 44); x.clip(); x.drawImage(im, 230 + (w - im.width * k) / 2, 60, im.width * k, im.height * k); x.restore(); x.strokeStyle = "#10222e"; x.lineWidth = 10; x.beginPath(); x.roundRect(230, 60, w, h, 44); x.stroke(); } text(CH[i].name, 860, 96, "#ffcf33"); text(`“${CH[i].say.hello}”`, 930, 46); text(`솔바람 마작 · 친구 ${club.own().length}/${club.all.length}`, 988, 40, "#8fe0cb"); text("funnyfunny.cloud", 1034, 30, "#fff6de", null); });
const sendCard = (text, url, file) => (window.ffShare ? window.ffShare({ text, url, file }) : share(text, url));
const qurl = (ids, dk, a) => `${location.origin}${location.pathname}#a=${a >= 0 ? AB[a] : "-"}&q=${enc(ids)}&d=${dk.map((k) => AB[k]).join("")}`;
function askFriend(ids, dk, a = -1) { dlg.close(); sendCard(a >= 0 ? `마작 손패 문제, 나는 ${jo(M.tileName(a), "을", "를")} 버린다!` : "마작 하다 막혔어. 여기서 뭘 버릴까?", qurl(ids, dk, a), quizCard(ids, dk)); }
const fake = (ids, dk) => { const r = new M.Round({ wall: M.shuffleWall(rng("q")) }); r.hands[0] = ids; r.drawn = [ids[13], -1, -1, -1]; r.wall = [...r.wall]; const ind = Array.from({ length: 34 }, (_, k) => k).find((k) => M.doraOf(k) === dk[0]) ?? 27; r.wall[130] = ind * 4 + 3; return r; };
function daily() { const r = rng("mq" + today()); for (let n = 0; n < 80; n++) { const x = new M.Round({ wall: M.shuffleWall(r) }); for (let s = 0; s < 90 && x.phase !== "end"; s++) { if (x.phase === "act") { const p = x.turn, o = x.acts(p); if (p === 0 && !x.melds[0].length && x.hands[0].length === 14 && !o.tsumo && !x.riichi.some(Boolean)) { const l = A.rate(fake(x.hands[0], [M.doraOf(kind(x.dora[0]))]), 0); if (l.base === 1 && l.filter((t) => t.sh === 1).length > 2 && l[0].n > l[1].n) return { ids: [...x.hands[0]], dk: [M.doraOf(kind(x.dora[0]))], day: true }; } x.act(p, A.choose(x, p, o, A.STYLE[p], r)); } else x.resolve([null, null, null, null]); } } return { ids: dec("ABCDEFJKLSTUVW"), dk: [0], day: true }; }
function quiz({ ids, dk, a = -1, day }) {
  const list = A.rate(fake(ids, dk), 0), say = (k) => { const x = list.find((t) => t.k === k), b = list[0]; return x.k === b.k ? "코치도 같은 생각이에요!" : x.sh > b.sh ? `코치는 ${M.tileName(b.k)}. ${jo(M.tileName(k), "을", "를")} 버리면 한 걸음 멀어져요.` : `코치는 ${M.tileName(b.k)}. 한 끗 차이예요.`; };
  const res = el("div", { class: "qa", role: "status" }), pick = (id) => { const k = kind(id), x = list.find((t) => t.k === k), b = list[0], info = (t) => el("p", { class: "ln" }, `${M.tileName(t.k)} 버리면 `, ...t.ks.slice(0, 12).map((q) => kt(q, "s")), ` ${t.n}장이 도움`); $$("button.mt", $("#db")).forEach((z) => z.classList.toggle("sel", +z.dataset.id === id)); res.replaceChildren(...[el("h3", {}, `나는 ${M.tileName(k)}`), a >= 0 ? el("p", {}, a === k ? "친구와 같은 답이에요!" : `친구는 ${jo(M.tileName(a), "을", "를")} 골랐어요.`) : null, el("p", {}, say(k)), x.ks.length ? info(x) : null, b.k !== k ? info(b) : null, el("button", { type: "button", class: "btn main wide", onclick: () => askFriend(ids, dk, k) }, "친구에게 이 문제 보내기")].filter(Boolean)); };
  open(day ? "오늘의 한 수" : "친구가 물어봤어요", el("p", {}, day ? "오늘은 모두 같은 손패예요. 한 장 버린다면?" : "이 손패에서 한 장 버린다면?"), el("p", { class: "ln" }, "도라 ", ...dk.map((k) => kt(k, "s"))), el("div", { class: "qh" }, ...ids.map((id) => tileEl(id, "button", { type: "button", "data-id": id, "aria-label": nm(id), onclick: () => pick(id) }))), res);
}

// ── 전체 화면. 브라우저가 막아 두면(아이폰) 게임만 창 가득 채운다. 아래 붙는 광고는 가리지 않고 그 위까지만 쓴다
const root = document.documentElement, fsb = $("#fs"), isFull = () => host.classList.contains("full"), ad = () => { const q = $('ins.adsbygoogle[data-anchor-status="displayed"]')?.getBoundingClientRect(); host.style.setProperty("--ad", `${q && q.height && q.top > innerHeight / 2 ? Math.max(0, innerHeight - q.top) : 0}px`); }; let fsT = 0;
function setFull(on) { if (on === isFull()) return; host.classList.toggle("full", on); root.classList.toggle("mjfull", on); fsb.setAttribute("aria-pressed", String(on)); fsb.setAttribute("aria-label", on ? "전체 화면 끝내기" : "전체 화면"); clearInterval(fsT); if (on) { ad(); fsT = setInterval(ad, 700); try { root.requestFullscreen?.({ navigationUI: "hide" })?.catch(() => {}); } catch {} } else { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); host.scrollIntoView({ block: "end", behavior: "instant" }); } }
fsb.onclick = () => { setFull(!isFull()); fsb.blur(); }; let wasFs = false; document.addEventListener("fullscreenchange", () => { if (document.fullscreenElement) wasFs = true; else if (wasFs) { wasFs = false; setFull(false); } });
// ── 크기: 넓으면 손패 한 줄, 좁으면 두 줄
new ResizeObserver(() => { const w = host.clientWidth, h = host.clientHeight; host.classList.toggle("wide", w >= 640); host.style.setProperty("--tw", (w >= 640 ? Math.min(74, (w - 40) / 15, h / 7) : Math.min(66, (w - 10 - 6 * 2) / 7, h / 9.5)) + "px"); }).observe(host);
document.addEventListener("keydown", (e) => { if (dlg.open) e.stopPropagation(); }, true);
g.ready(); { const h = new URLSearchParams(location.hash.slice(1)), ids = h.get("q") && dec(h.get("q")); if (ids) quiz({ ids, dk: [...(h.get("d") || "A")].slice(0, 1).map((c) => Math.min(33, Math.max(0, AB.indexOf(c)))), a: AB.indexOf(h.get("a") || "?") }); }
if (location.hostname === "127.0.0.1") window.__mj = { get rd() { return rd; }, get match() { return match; }, set match(m) { match = m; }, get ask() { return ask; }, get options() { return options; }, get tips() { return tips; }, opt, A, M, table, daily, get token() { return token; } };
