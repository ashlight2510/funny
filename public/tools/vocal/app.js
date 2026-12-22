import { $, $$, el, toast, share, store, today, calm } from "/assets/kit/kit.js?v=8a978e3a";
import { audio, clamp, hold, fit } from "/tools/audio/core.js?v=2cfa24c6";
hold();
const KO = ["도", "도#", "레", "미♭", "미", "파", "파#", "솔", "솔#", "라", "시♭", "시"], EN = ["C", "C#", "D", "E♭", "E", "F", "F#", "G", "G#", "A", "B♭", "B"], en = (m) => EN[m % 12] + (Math.floor(m / 12) - 1), ko = (m) => (m < 48 ? "저음 " : `${Math.floor(m / 12) - 4}옥타브 `) + KO[m % 12], hz = (m) => 440 * 2 ** ((m - 69) / 12);
const KEY = "ff-vocal-range"; let mic = null, st = null, trace = [], view = 57, now = null, floor = .004, last = store.get(KEY);
const mode = () => $("[name=mode]:checked").value, tell = (t) => { $("#tell").textContent = t; };

/* ---------- 음 높이 (YIN) ---------- */
const W = 1024, LAG = 400, buf = new Float32Array(4096), x = new Float32Array(W + LAG + 1), d = new Float32Array(LAG + 1);
function pitch(src, rate) {
  const k = rate > 32000 ? 2 : 1, r = rate / k, off = src.length - x.length * k; let e = 0; for (let i = 0; i < x.length; i++) { x[i] = k === 2 ? (src[off + i * 2] + src[off + i * 2 + 1]) / 2 : src[off + i]; e += x[i] * x[i]; } const rms = Math.sqrt(e / x.length); if (rms < Math.max(.005, floor * 2.5)) return { rms };
  let sum = 0; d[0] = 1; for (let t = 1; t <= LAG; t++) { let s = 0; for (let i = 0; i < W; i++) { const y = x[i] - x[i + t]; s += y * y; } sum += s; d[t] = sum ? s * t / sum : 1; }
  let t = Math.max(8, Math.floor(r / 1500)); while (t < LAG && d[t] > .15) t++; if (t >= LAG) return { rms }; while (t + 1 < LAG && d[t + 1] < d[t]) t++;
  const a = d[t - 1], b = d[t], c = d[t + 1] ?? b, q = a - 2 * b + c, f = r / (t + (q ? (a - c) / (2 * q) : 0)); return f < 60 || f > 1500 ? { rms } : { rms, midi: 69 + 12 * Math.log2(f / 440) };
}
async function openMic() {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error("이 브라우저에서는 마이크를 쓸 수 없어요. 크롬이나 사파리에서 열어 주세요.");
  const a = audio(); let s; try { s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); } catch (e) { throw new Error(e.name === "NotFoundError" ? "연결된 마이크가 없어요. 아래에서 최고음을 직접 골라도 키를 계산할 수 있어요." : e.name === "NotReadableError" ? "다른 앱이 마이크를 쓰고 있어요. 그 앱을 닫고 다시 눌러 주세요." : "마이크를 쓰지 못하게 되어 있어요. 주소창의 자물쇠를 눌러 허용하거나, 아래에서 최고음을 직접 골라 주세요."); }
  const n = a.createMediaStreamSource(s), an = a.createAnalyser(); an.fftSize = 4096; n.connect(an); mic = { s, n, an, rate: a.sampleRate }; s.getAudioTracks()[0].onended = () => finish(true);
}
function closeMic() { if (mic) { mic.s.getTracks().forEach((t) => { t.onended = null; t.stop(); }); mic.n.disconnect(); mic = null; } }
document.addEventListener("visibilitychange", () => { if (document.hidden && st) { finish(true); tell("화면을 벗어나서 마이크를 껐어요. 다시 시작해 주세요."); } });

/* ---------- 화면 ---------- */
const draw = fit($("#cv"), (g, w, h) => {
  const span = 26, row = h / span, y = (m) => h / 2 - (m - view) * row, T = performance.now(), px = (t) => w * .72 - (T - t) / 6000 * w; g.textBaseline = "middle"; g.font = '600 14px "Outfit","Jua",sans-serif';
  for (let m = Math.floor(view - 14); m <= view + 14; m++) { const b = [1, 3, 6, 8, 10].includes((m % 12 + 12) % 12); g.fillStyle = b ? "#0a1a26" : "#17384a"; g.fillRect(0, y(m) - row / 2 + .5, w, row - 1); }
  for (let m = Math.floor(view - 14); m <= view + 14; m++) { if (m % 12 === 0 && m > 23) { g.fillStyle = "#ffb81c"; g.fillRect(0, y(m) + row / 2 - 1, w, 1.5); g.fillText(`${m < 48 ? "저음" : ko(m)} ${en(m)}`, w - 92, y(m)); } }
  if (st?.got) for (const [a, b, c] of [[st.lo, st.hi, "rgba(22,184,146,.32)"], [st.hi, st.fal, "rgba(42,169,224,.32)"]]) if (a != null && b != null && b >= a) { g.fillStyle = c; g.fillRect(0, y(b) - row / 2, 10, (b - a + 1) * row); }
  if (st?.path) { g.strokeStyle = "rgba(255,184,28,.55)"; g.lineWidth = row * .8; g.lineCap = "round"; g.beginPath(); let on = false; for (let i = -40; i <= 28; i++) { const t = T + i * 60, m = st.path(t); if (m == null) { on = false; continue; } const X = px(t); on ? g.lineTo(X, y(m)) : g.moveTo(X, y(m)); on = true; } g.stroke(); }
  g.strokeStyle = "#ff7a66"; g.lineWidth = 4; g.lineJoin = "round"; g.beginPath(); let p = null; for (const q of trace) { if (q.m == null) { p = null; continue; } const X = px(q.t); if (X < -20) continue; p && Math.abs(p.m - q.m) < 3 ? g.lineTo(X, y(q.m)) : g.moveTo(X, y(q.m)); p = q; } g.stroke();
  if (now != null) { const Y = clamp(y(now), 14, h - 14); g.fillStyle = "#ffb81c"; g.beginPath(); g.arc(w * .72, Y, 12, 0, 7); g.fill(); g.fillStyle = "#0e2230"; g.beginPath(); g.arc(w * .72 - 4, Y - 3, 1.8, 0, 7); g.arc(w * .72 + 4, Y - 3, 1.8, 0, 7); g.fill(); g.beginPath(); g.ellipse(w * .72, Y + 4, 3, 3.6, 0, 0, 7); g.fill(); }
});
let prev = 0;
function loop(t) {
  if (!st) return; st.raf = requestAnimationFrame(loop); if (t - prev < 28) return; const dt = Math.min(100, t - prev); prev = t; if (!mic) { draw(); return; }
  mic.an.getFloatTimeDomainData(buf); const r = pitch(buf, mic.rate), T = performance.now(); if (r.midi == null) floor = floor * .97 + Math.min(r.rms, .02) * .03;
  now = st.deaf > T ? null : r.midi ?? null; trace.push({ t: T, m: now }); while (trace.length && T - trace[0].t > 5000) trace.shift();
  const aim = st.path?.(T) ?? st.aim ?? now; if (aim != null) view += (aim - view) * (calm ? 1 : .08);
  if (now != null) { const m = Math.round(now), c = Math.round((now - m) * 100); $("#nn").textContent = ko(m); $("#nh").textContent = `${en(m)} · ${Math.round(hz(now))}Hz · ${Math.abs(c) < 8 ? "딱 맞아요" : c > 0 ? `${c}센트 높음` : `${-c}센트 낮음`}`; } else { $("#nn").textContent = st.deaf > T ? "들어 보세요" : "…"; $("#nh").textContent = st.deaf > T ? "소리가 끝나면 따라 부르세요" : "소리를 기다려요"; }
  st.step(now, dt, T); draw();
}

/* ---------- 음역 재기 ---------- */
const RANGE = [["편한 높이에서 '아' 하고 시작해 한 음씩 천천히 내려가세요. 더 안 내려가면 다음을 누르세요.", "다음: 높은 음"], ["이번엔 한 음씩 올라가세요. 편하게 낼 수 있는 진성까지만요.", "다음: 가성"], ["가성으로 더 올라가 보세요. 가성이 어려우면 그냥 결과를 누르세요.", "결과 보기"]];
function rangeTest() {
  let run = [], held = 0; st = { got: true, n: 0, lo: null, hi: null, fal: null, step(m, dt) {
    if (m == null) { held = 0; run = []; return; } run.push(m); if (run.length > 9) run.shift(); const s = [...run].sort((a, b) => a - b), mid = s[s.length >> 1]; if (Math.abs(m - mid) > .7) { held = 0; run = [m]; return; } held += dt; if (held < 450) return; const k = Math.round(mid);
    const lo = st.lo, hi = st.hi, f = st.fal; if (st.n === 0) { st.lo = Math.min(lo ?? 999, k); st.hi = Math.max(hi ?? 0, k); } else if (st.n === 1) { st.hi = Math.max(hi ?? 0, k); st.lo = Math.min(lo ?? 999, k); } else if (k > st.hi) st.fal = Math.max(f ?? 0, k);
    if (st.lo !== lo || st.hi !== hi || st.fal !== f) { const v = st.n === 0 ? st.lo : st.n === 1 ? st.hi : st.fal; tell(`${RANGE[st.n][0]} 지금까지 ${st.n ? "가장 높은" : "가장 낮은"} 음은 ${ko(v)}예요.`); $("#go").disabled = false; }
  } }; stepUi(); }
function stepUi() { $("#steps").replaceChildren(...RANGE.map((_, i) => el("li", { class: i < st.n ? "ok" : i === st.n ? "on" : "" }))); tell(RANGE[st.n][0]); $("#go").textContent = RANGE[st.n][1]; $("#go").disabled = st.n === 0; }
const PART = [["베이스", 43, 60], ["바리톤", 47, 65], ["테너", 50, 69], ["알토", 53, 72], ["메조소프라노", 57, 79], ["소프라노", 60, 91]];
function result(r, before) {
  const top = r.fal ?? r.hi, n = r.hi - r.lo, mid = (r.lo + r.hi) / 2, part = PART.reduce((a, b) => Math.abs((b[1] + b[2]) / 2 - mid) < Math.abs((a[1] + a[2]) / 2 - mid) ? b : a), cv = el("canvas", { role: "img", "aria-label": "건반에 표시한 내 음역" });
  const diff = before && before.hi !== r.hi ? `지난번(${before.date})보다 최고음이 ${Math.abs(r.hi - before.hi)}칸 ${r.hi > before.hi ? "높아요" : "낮아요"}.` : null;
  $("#res").replaceChildren(...[el("p", {}, "내 음역은"), el("p", { class: "big" }, `${ko(r.lo)} ~ ${ko(r.hi)}`), el("p", {}, `${en(r.lo)}~${en(r.hi)}, ${n < 12 ? `건반 ${n + 1}개` : `${(n / 12).toFixed(1)}옥타브`}를 진성으로 냈어요.${r.fal ? ` 가성은 ${ko(r.fal)}(${en(r.fal)})까지 올라가요.` : ""}`), cv, el("p", {}, `합창 파트와 견주면 ${part[0]} 쪽에 가까워요. 음 높이만 본 재미용 비교예요.`), diff && el("p", {}, diff)].filter(Boolean));
  $("#res").hidden = $("#resB").hidden = false; fit(cv, (g, w, h) => keys(g, 0, 0, w, h, r))(); $("#mine").value = clamp(r.hi, 57, 90); keyout(); $("#share").onclick = () => share(`내 음역은 ${ko(r.lo)}(${en(r.lo)}) ~ ${ko(r.hi)}(${en(r.hi)})${r.fal ? `, 가성 ${ko(r.fal)}` : ""}. 너는 몇 옥타브까지 올라가?`); $("#img").onclick = () => card(r, n);
}
function keys(g, X, Y, w, h, r) { const a = 36, b = 88, white = (m) => ![1, 3, 6, 8, 10].includes(m % 12), W = []; for (let m = a; m <= b; m++) if (white(m)) W.push(m); const k = w / W.length, col = (m, o) => m >= r.lo && m <= r.hi ? "#ffb81c" : r.fal && m > r.hi && m <= r.fal ? "#2aa9e0" : o; W.forEach((m, i) => { g.fillStyle = col(m, "#fffdf6"); g.fillRect(X + i * k + .5, Y, k - 1, h); if (m % 12 === 0) { g.fillStyle = "#0e2230"; g.font = `700 ${Math.max(10, k * .8)}px Outfit,sans-serif`; g.textAlign = "center"; g.fillText(Math.floor(m / 12) - 1, X + (i + .5) * k, Y + h - k * .8); } }); W.forEach((m, i) => { if (m < b && !white(m + 1)) { g.fillStyle = col(m + 1, "#0e2230"); g.fillRect(X + (i + 1) * k - k * .3, Y, k * .6, h * .6); g.strokeStyle = "#0e2230"; g.lineWidth = 1; g.strokeRect(X + (i + 1) * k - k * .3, Y, k * .6, h * .6); } }); g.textAlign = "left"; }
async function card(r, n) { await document.fonts.load('60px "Black Han Sans"', "내음역은옥타브도레미파솔라시저음").catch(() => {}); await document.fonts.load('60px "Jua"', "진성가성까지").catch(() => {}); const c = el("canvas", { width: 1080, height: 1080 }), g = c.getContext("2d"), F = (s, f = "Black Han Sans") => { g.font = `400 ${s}px "${f}","Apple SD Gothic Neo",sans-serif`; }; g.fillStyle = "#0e2230"; g.fillRect(0, 0, 1080, 1080); ["#ff4b33", "#fffdf6", "#ffb81c", "#fffdf6", "#16b892", "#fffdf6"].forEach((k, i, a) => { for (let j = i; j < 18; j += a.length) { g.fillStyle = k; g.fillRect(j * 60, 0, 60, 34); } }); g.fillStyle = "#fff6de"; F(54); g.fillText("내 음역은", 80, 180); g.fillStyle = "#ffb81c"; F(108); g.fillText(ko(r.lo), 80, 330); g.fillText("~ " + ko(r.hi), 80, 460); g.fillStyle = "#fff6de"; F(44, "Jua"); g.fillText(`${en(r.lo)} ~ ${en(r.hi)}  /  ${(n / 12).toFixed(1)}옥타브`, 80, 550); if (r.fal) { g.fillStyle = "#7fd0f2"; g.fillText(`가성은 ${ko(r.fal)} (${en(r.fal)})까지`, 80, 620); } keys(g, 80, 700, 920, 220, r); g.fillStyle = "#fff6de"; F(36, "Jua"); g.fillText("funnyfunny.cloud/tools/vocal", 80, 1010); c.toBlob((b) => { const u = URL.createObjectURL(b); el("a", { href: u, download: "내 음역대.png" }).click(); setTimeout(() => URL.revokeObjectURL(u), 30000); toast("그림을 저장했어요."); }); }

/* ---------- 음 맞추기 / 두성 연습 ---------- */
function tone(from, to, sec) { const a = audio(), o = a.createOscillator(), o2 = a.createOscillator(), g = a.createGain(), h = a.createGain(), t = a.currentTime + .05; for (const [q, k] of [[o, 1], [o2, 2]]) { q.type = "sine"; q.frequency.setValueAtTime(hz(from) * k, t); if (to !== from) { q.frequency.exponentialRampToValueAtTime(hz(to) * k, t + sec / 2); q.frequency.exponentialRampToValueAtTime(hz(from) * k, t + sec); } } h.gain.value = .35; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.35, t + .04); g.gain.setValueAtTime(.35, t + sec - .15); g.gain.exponentialRampToValueAtTime(.0001, t + sec); o.connect(g); o2.connect(h).connect(g); g.connect(a.destination); for (const q of [o, o2]) { q.start(t); q.stop(t + sec); } return sec * 1000 + 250; }
const near = (m, t) => { const k = m - t; return k - 12 * Math.round(k / 12); }; // 옥타브가 달라도 같은 음으로 친다
function match() {
  const lo = last ? last.lo + 3 : 50, hi = last ? Math.max(lo + 7, last.hi - 3) : 64, notes = []; while (notes.length < 5) { const m = lo + Math.floor(Math.random() * (hi - lo + 1)); if (m !== notes.at(-1)) notes.push(m); }
  let i = -1, ok = 0, all = 0, devs = [], cur = []; const score = []; st = { step(m, dt, T) { if (T < st.deaf || st.over) return; all += dt; const e = m == null ? null : near(m, notes[i]); if (e != null && Math.abs(e) < .5) { ok += dt; cur.push(Math.abs(e) * 100); } else ok = Math.max(0, ok - dt * .7); $("#steps").children[i].style.background = `linear-gradient(90deg,#16b892 ${Math.min(100, ok / 9)}%,rgba(14,34,48,.16) 0)`; if (ok > 900) next(true); else if (all > 9000) next(false); }, path: (T) => st.over ? null : T > st.deaf ? notes[i] : null, aim: 57 };
  $("#steps").replaceChildren(...notes.map(() => el("li")));
  function next(hit) { if (i >= 0) { const s = $("#steps").children[i]; s.style.background = ""; s.className = hit ? "ok" : "on"; score.push(hit); if (hit) devs.push(cur.reduce((a, b) => a + b, 0) / cur.length); } if (++i >= 5) { st.over = true; const n = score.filter(Boolean).length, c = devs.length ? Math.round(devs.reduce((a, b) => a + b, 0) / devs.length) : null; const say = `5개 중 ${n}개를 맞혔어요.${c != null ? ` 맞힌 음은 평균 ${c}센트 벗어났어요.` : ""}`; finish(); tell(say + (c != null && c < 15 ? " 귀가 아주 밝네요." : n < 3 ? " 먼저 소리를 입으로 흥얼거린 다음 불러 보세요." : "")); return; } ok = all = 0; cur = []; st.aim = notes[i]; tell(`${i + 1}번째 음을 듣고 따라 불러서 1초쯤 유지하세요. 편한 옥타브로 불러도 돼요.`); st.deaf = performance.now() + tone(notes[i], notes[i], .9); }
  st.replay = () => { if (performance.now() > st.deaf) { ok = 0; st.deaf = performance.now() + tone(notes[i], notes[i], .9); } }; next(); $("#go").textContent = "음 다시 듣기"; $("#go").disabled = false;
}
function siren() {
  const top = last?.hi ?? 64, base = clamp(top - 11, 43, 67), SEC = 3; let i = -1, sum = 0, cnt = 0, total = 0; const score = [], shape = (u, b) => b + 7 * (u < .5 ? u * 2 : 2 - u * 2);
  st = { aim: base + 4, path: (T) => { const u = (T - st.deaf - 400) / (SEC * 1000); return i >= 0 && u >= 0 && u <= 1 ? shape(u, base + i) : null; }, step(m, dt, T) { const u = (T - st.deaf - 400) / (SEC * 1000); if (u > 1.05) return next(); if (u < 0 || u > 1) return; total++; if (m != null) { const e = Math.abs(near(m, shape(u, base + i))); if (e < 1.5) sum++; cnt++; } } };
  $("#steps").replaceChildren(...Array.from({ length: 6 }, () => el("li")));
  function next() { if (i >= 0) { const p = total ? sum / total : 0; score.push(p); $("#steps").children[i].className = p > .5 ? "ok" : "on"; } if (++i >= 6) { const n = score.filter((s) => s > .5).length; finish(); tell(`사이렌 6번 가운데 ${n}번을 부드럽게 따라왔어요. 물 한 모금 마시고 목을 쉬어 주세요.`); return; } sum = cnt = total = 0; tell(`${i + 1}/6. 먼저 듣고, 노란 길이 나오면 '우' 하고 작게 따라가세요. 목이 아프면 바로 멈추세요.`); st.deaf = performance.now() + tone(base + i, base + i + 7, SEC); }
  next(); $("#go").textContent = "따라 부르는 중"; $("#go").disabled = true;
}

/* ---------- 흐름 ---------- */
function idle() { $("#go").textContent = "마이크 켜고 시작"; $("#go").disabled = false; $("#stop").hidden = true; now = null; trace = []; $("#nn").textContent = "준비"; $("#nh").textContent = "시작을 누르세요"; $$("[name=mode]").forEach((x) => x.disabled = false); draw(); }
function finish(cut) { if (st) cancelAnimationFrame(st.raf); const s = st; st = null; closeMic(); idle(); return s && !cut ? s : null; }
const intro = { range: "낮은 음, 높은 음, 가성 순서로 재요. 1분이면 끝나요.", match: "들려주는 음 다섯 개를 따라 부르는 놀이예요.", siren: "낮은 음에서 높은 음까지 미끄러지는 연습을 여섯 번 해요." };
function setMode() { tell(intro[mode()]); $("#steps").replaceChildren(...Array.from({ length: { range: 3, match: 5, siren: 6 }[mode()] }, () => el("li"))); } $$("[name=mode]").forEach((x) => x.onchange = setMode);
$("#go").onclick = async () => {
  if (st) { if (st.replay) return st.replay(); if (st.got) { if (st.n < 2) { st.n++; return stepUi(); } const r = finish(); const out = { lo: r.lo, hi: r.hi, fal: r.fal, date: today() }, before = last; last = out; store.set(KEY, out); tell("다 쟀어요."); $("#go").textContent = "다시 재기"; $("#steps").replaceChildren(...RANGE.map(() => el("li", { class: "ok" }))); result(out, before); if (innerWidth < 820) $("#res").scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" }); } return; }
  $("#err").hidden = true; $("#go").disabled = true; $("#go").textContent = "마이크 여는 중"; try { await openMic(); } catch (e) { $("#err").textContent = e.message; $("#err").hidden = false; idle(); $("#err").scrollIntoView({ block: "center" }); return; }
  $$("[name=mode]").forEach((x) => x.disabled = true); $("#stop").hidden = false; trace = []; floor = .004; $("#go").disabled = false; ({ range: rangeTest, match, siren })[mode()](); prev = 0; st.raf = requestAnimationFrame(loop);
};
$("#stop").onclick = () => { finish(true); setMode(); };
function keyout() { const n = +$("#top").value - +$("#mine").value; $("#keyout").textContent = n > 0 ? `${n}키 내리면 최고음이 딱 맞아요. 편하게 부르려면 ${n + 1}키를 내리세요.${n > 6 ? ` 아니면 한 옥타브 낮춰 ${12 - n}키 올려도 돼요.` : ""}` : n === 0 ? "원래 키로 최고음이 딱 닿아요. 1키 내리면 편해요." : `원래 키로 충분해요. ${-n}키까지 올릴 수 있어요.`; }
$("#mine").onchange = $("#top").onchange = keyout; keyout(); setMode(); if (last?.lo) { $("#mine").value = clamp(last.hi, 57, 90); keyout(); tell(`${intro.range} 지난번 결과는 ${ko(last.lo)} ~ ${ko(last.hi)}였어요.`); }
