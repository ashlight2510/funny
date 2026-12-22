import { $, $$, el, toast } from "/assets/kit/kit.js?v=8a978e3a";
import { stem, bytes, intake, save, errText } from "/tools/file/shared.js?v=cdbb9a25";
import { decode, Player, channels, makeBuffer, fromBuffer, toMp3, toWav, peaks, clock, unclock, spoken, clamp, hold, fit, MAX_SECONDS } from "/tools/audio/core.js?v=2cfa24c6";
hold();
let S = null, a = 0, b = 0, v0 = 0, v1 = 1, head = null, zoomed = false, pieces = [], pk = null, busy = false, nid = 0;
const box = $(".tape"), cv = $("#wave"), mode = () => $("[name=mode]:checked").value, fmt = () => $("[name=fmt]:checked").value;
const pl = new Player({ onmove(t, end) { head = end ? null : t; draw(); }, onstate(on) { $("#play").textContent = on ? "■ 멈추기" : "▶ 이 구간 듣기"; $("#playAll").textContent = on ? "■ 멈추기" : "▶ 이어서 듣기"; if (!on) { head = null; draw(); } } });
const draw = fit(cv, (g, w, h) => {
  if (!S) return; const n = Math.floor(w / 5), key = `${n},${v0},${v1}`; if (pk?.key !== key) { const r = S.buffer.sampleRate; pk = { key, p: peaks(S.ch, n, v0 * r, v1 * r) }; } const cut = mode() === "cut";
  for (let i = 0; i < n; i++) { const t = v0 + (i + .5) / n * (v1 - v0), inside = t >= a && t <= b, y = Math.max(2, pk.p[i] / S.top * (h / 2 - 6)); g.fillStyle = inside !== cut ? "#ffb81c" : "#6d7f88"; g.beginPath(); g.roundRect(i * 5 + .5, h / 2 - y, 3.4, y * 2, 1.7); g.fill(); }
  if (head != null && head >= v0 && head <= v1) { g.fillStyle = "#ff4b33"; g.fillRect((head - v0) / (v1 - v0) * w - 1.5, 0, 3, h); }
});
function paint() {
  if (!S) return; const w = cv.clientWidth, x = (t) => 30 + (t - v0) / (v1 - v0) * w, D = S.buffer.duration;
  for (const [h, t] of [[$("#ha"), a], [$("#hb"), b]]) { h.style.left = x(clamp(t, v0, v1)) + "px"; h.setAttribute("aria-valuemin", 0); h.setAttribute("aria-valuemax", D.toFixed(1)); h.setAttribute("aria-valuenow", t.toFixed(1)); h.setAttribute("aria-valuetext", clock(t, 1)); }
  if (document.activeElement !== $("#ta")) $("#ta").value = clock(a, 1); if (document.activeElement !== $("#tb")) $("#tb").value = clock(b, 1);
  $("#t0").textContent = clock(v0, zoomed ? 1 : 0); $("#t1").textContent = clock(v1, zoomed ? 1 : 0); $("#tn").textContent = `${(b - a).toFixed(1)}초 고름`;
  const len = mode() === "cut" ? D - (b - a) : b - a, f = fmt(), size = f === "wav" ? len * S.buffer.sampleRate * S.ch.length * 2 : len * f * 125;
  $("#save").textContent = f === "wav" ? "WAV로 저장" : "MP3로 저장"; $("#info").textContent = `${clock(len, 1)} 길이, 약 ${bytes(size)}`; $("#save").disabled = $("#add").disabled = busy || len < .05; draw();
}
function set(na, nb, who) { const D = S.buffer.duration, g = Math.min(.1, D); if (who === "a") a = clamp(na, 0, b - g); else if (who === "b") b = clamp(nb, a + g, D); else { a = clamp(na, 0, D - g); b = clamp(nb, a + g, D); } paint(); }
function view(z) { const D = S.buffer.duration; zoomed = z && b - a < D * .9; if (zoomed) { const p = Math.max(.5, (b - a) * .2); v0 = Math.max(0, a - p); v1 = Math.min(D, b + p); } else { v0 = 0; v1 = D; } $("#zoom").setAttribute("aria-pressed", zoomed); $("#zoom").textContent = zoomed ? "전체 보기" : "크게 보기"; paint(); }
function use(s) { pl.stop(); $("[name=mode][value=keep]").checked = true; S = s; pk = null; a = 0; b = s.buffer.duration; $("#ed").hidden = $("#out").hidden = false; $("#empty").hidden = true; $("#drop").classList.add("small"); $("#drop .btn").textContent = "다른 파일"; $("#drop p").textContent = "또는 끌어 놓기"; $("#name").textContent = s.name; view(false); }
async function open(file) { const buffer = await decode(file); if (buffer.duration > MAX_SECONDS) toast("긴 파일이라 느릴 수 있어요."); const ch = channels(buffer).slice(0, 2), p = peaks(ch, 800); return { name: file.name, buffer, ch, top: Math.max(.05, ...p) }; }
const err = (m) => { $("#err").hidden = !m; $("#err").textContent = m || ""; };
async function take(files) {
  if (busy) return; busy = true; err(); const many = files.length > 1, bad = []; const lab = $("#drop .btn");
  for (const [i, f] of files.entries()) { lab.textContent = many ? `여는 중 ${i + 1}/${files.length}` : "여는 중"; await new Promise((r) => setTimeout(r, 20)); try { const s = await open(f); if (many) pieces.push({ id: ++nid, name: stem(f.name), buffer: s.buffer }); if (!many || i === 0 || !S) use(s); } catch (e) { bad.push(`${f.name}: ${errText(e)}`); } }
  busy = false; lab.textContent = S ? "다른 파일" : "소리 파일 고르기"; if (bad.length) err(bad.join(" ")); list(); paint(); if (S && innerWidth < 820) $("#name").scrollIntoView({ behavior: "smooth", block: "start" });
}
intake(take, { paste: false });

/* 구간 고르기 */
for (const [id, who] of [["#ha", "a"], ["#hb", "b"]]) { const h = $(id); let dx = 0, on = false; const at = (e) => v0 + (e.clientX - dx - cv.getBoundingClientRect().left) / cv.clientWidth * (v1 - v0);
  h.addEventListener("pointerdown", (e) => { on = true; h.setPointerCapture(e.pointerId); const r = h.getBoundingClientRect(); dx = e.clientX - (r.left + 22); });
  h.addEventListener("pointermove", (e) => { if (on) { const t = at(e); set(t, t, who); } }); const up = () => { if (!on) return; on = false; if (pl.on) { pl.stop(); } }; h.addEventListener("pointerup", up); h.addEventListener("pointercancel", up);
  h.addEventListener("keydown", (e) => { const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -50, PageUp: 50 }[e.key]; if (!d) return; e.preventDefault(); const s = d * (e.shiftKey ? 1 : .1); set(a + s, b + s, who); }); }
cv.addEventListener("click", (e) => { if (!S) return; const r = cv.getBoundingClientRect(), t = v0 + (e.clientX - r.left) / r.width * (v1 - v0); pl.play(S.buffer, t, t < b ? b : S.buffer.duration); });
for (const [id, who] of [["#ta", "a"], ["#tb", "b"]]) $(id).addEventListener("change", (e) => { const t = unclock(e.target.value); e.target.blur(); if (Number.isNaN(t)) toast("1:23.4처럼 적어 주세요."); else set(t, t, who); paint(); });
$$("[data-n]").forEach((x) => x.addEventListener("click", () => { const [w, d] = x.dataset.n.split(","); set(a + +d, b + +d, w); }));
addEventListener("resize", paint); $("#zoom").onclick = () => view(!zoomed); $("#full").onclick = () => { set(0, S.buffer.duration); view(false); };
/** 0.1초마다 소리의 세기 */
function energy() { if (S.en) return S.en; const st = Math.round(S.buffer.sampleRate / 10), n = Math.ceil(S.buffer.length / st), o = new Float32Array(n); for (let i = 0; i < n; i++) { let s = 0, c = 0; for (const x of S.ch) for (let k = i * st, z = Math.min(x.length, k + st); k < z; k += 3) { s += x[k] * x[k]; c++; } o[i] = Math.sqrt(s / (c || 1)); } return S.en = o; }
$("#hot").onclick = () => { const e = energy(), D = S.buffer.duration, W = Math.min(300, e.length); if (D <= 30) { set(0, D); toast("30초보다 짧은 파일이라 전체를 골랐어요."); return; } let s = 0, best = -1, at = 0; for (let i = 0; i < e.length; i++) { s += e[i]; if (i >= W) s -= e[i - W]; if (i >= W - 1 && s > best + 1e-6) { best = s; at = i - W + 1; } } set(at / 10, at / 10 + 30); view(false); $("#fo").value = "2"; pl.play(S.buffer, a, b); };
$("#trim").onclick = () => { const e = energy(), t = Math.max(.003, Math.max(...e) * .03); let i = 0, j = e.length - 1; while (i < j && e[i] < t) i++; while (j > i && e[j] < t) j--; set(Math.max(0, i / 10 - .1), (j + 1) / 10 + .15); toast(`조용한 ${(S.buffer.duration - (b - a)).toFixed(1)}초를 뺐어요.`); };

/* 만들기 */
function render() {
  const r = S.buffer.sampleRate, i = Math.round(a * r), j = Math.round(b * r), x = Math.min(Math.round(r * .01), i, S.buffer.length - j); let chs;
  if (mode() === "keep") chs = S.ch.map((c) => c.slice(i, j)); else chs = S.ch.map((c) => { const o = new Float32Array(c.length - (j - i)); o.set(c.subarray(0, i)); o.set(c.subarray(j), i); for (let k = 0; k < x; k++) { const t = (k + .5) / x; o[i - x + k] = c[i - x + k] * (1 - t) + c[j - x + k] * t; } return o; });
  const n = chs[0].length, tiny = Math.round(r * .004), fi = Math.min(n, Math.max(tiny, $("#fi").value * r)), fo = Math.min(n, Math.max(tiny, $("#fo").value * r)); let k = 1;
  if ($("#loud").checked) { let m = 0; for (const c of chs) for (const s of c) { const y = Math.abs(s); if (y > m) m = y; } if (m > 1e-4) k = .97 / m; }
  for (const c of chs) { if (k !== 1) for (let q = 0; q < n; q++) c[q] *= k; for (let q = 0; q < fi; q++) c[q] *= q / fi; for (let q = 0; q < fo; q++) c[n - 1 - q] *= q / fo; } return makeBuffer(chs, r);
}
async function write(buf, name) {
  if (busy) return; busy = true; paint(); $("#barBox").hidden = false; const on = (p) => { $("#bar").style.width = p * 100 + "%"; }; on(0); const f = fmt();
  try { const src = fromBuffer(buf), blob = f === "wav" ? await toWav(src, on) : await toMp3(src, +f, on); save(blob, `${name}.${f === "wav" ? "wav" : "mp3"}`); toast(`저장했어요. ${spoken(buf.duration)}, ${bytes(blob.size)}`); } catch (e) { err(errText(e)); } busy = false; $("#barBox").hidden = true; paint();
}
$("#play").onclick = () => { if (pl.on) return pl.stop(); if (mode() === "cut") { pl.play(render()); } else pl.play(S.buffer, a, b); };
$("#save").onclick = () => write(render(), stem(S.name) + (mode() === "cut" ? "_편집" : "_자른 구간"));
$("#out").addEventListener("change", paint);

/* 이어붙이기 */
$("#add").onclick = () => { const buffer = render(); pieces.push({ id: ++nid, name: stem(S.name), buffer }); list(); toast(`${pieces.length}번째 조각으로 담았어요.`); };
function list() {
  $("#join").hidden = !pieces.length; const mv = (i, d) => { const [p] = pieces.splice(i, 1); pieces.splice(i + d, 0, p); list(); };
  $("#pieces").replaceChildren(...pieces.map((p, i) => el("li", {}, el("div", {}, el("strong", {}, p.name), el("span", {}, clock(p.buffer.duration, 1))), el("div", { class: "ac" }, el("button", { type: "button", "aria-label": `${i + 1}번 듣기`, onclick: () => pl.on ? pl.stop() : pl.play(p.buffer) }, "▶"), el("button", { type: "button", "aria-label": `${i + 1}번 위로`, disabled: !i, onclick: () => mv(i, -1) }, "▲"), el("button", { type: "button", "aria-label": `${i + 1}번 아래로`, disabled: i === pieces.length - 1, onclick: () => mv(i, 1) }, "▼"), el("button", { type: "button", "aria-label": `${i + 1}번 빼기`, onclick: () => { pieces.splice(i, 1); list(); } }, "✕")))));
}
async function joined() {
  const g = $("#gap").value, x = g[0] === "x" ? +g[1] : 0, gap = g[0] === "g" ? +g[1] : 0, rate = Math.max(...pieces.map((p) => p.buffer.sampleRate)); let t = 0; const at = pieces.map((p, i) => { if (i) t += gap - Math.min(x, p.buffer.duration / 2, pieces[i - 1].buffer.duration / 2); const s = t; t += p.buffer.duration; return s; });
  const c = new OfflineAudioContext(Math.max(...pieces.map((p) => Math.min(2, p.buffer.numberOfChannels))), Math.ceil(t * rate), rate);
  pieces.forEach((p, i) => { const s = c.createBufferSource(), v = c.createGain(), d = p.buffer.duration; s.buffer = p.buffer; s.connect(v).connect(c.destination); const curve = (up) => Float32Array.from({ length: 65 }, (_, k) => Math.sin((up ? k : 64 - k) / 64 * Math.PI / 2)); const l = x && i ? Math.min(x, d / 2, pieces[i - 1].buffer.duration / 2) : 0, r = x && i < pieces.length - 1 ? Math.min(x, d / 2, pieces[i + 1].buffer.duration / 2) : 0; if (l > .01) v.gain.setValueCurveAtTime(curve(true), at[i], l); if (r > .01) v.gain.setValueCurveAtTime(curve(false), at[i] + d - r, r - .001); s.start(at[i]); });
  return c.startRendering();
}
$("#playAll").onclick = async () => pl.on ? pl.stop() : pl.play(await joined()); $("#saveAll").onclick = async () => write(await joined(), pieces.length > 1 ? `${pieces[0].name}_이어붙임` : pieces[0].name);

$("#demo").onclick = () => { const r = 44100, n = r * 42, L = new Float32Array(n), R = new Float32Array(n), tune = [60, 64, 67, 72, 71, 67, 64, 62, 57, 60, 64, 69, 67, 64, 60, 59]; for (let i = 0; i < 160; i++) { const on = i > 63 && i < 144, f = 440 * 2 ** ((tune[i % 16] - 69) / 12), s = Math.round((.8 + i * .25) * r), pan = .5 + .3 * Math.sin(i); for (let k = 0; k < r * .6 && s + k < n; k++) { const t = k / r, e = Math.exp(-t * 6) * Math.min(1, t * 200), y = (Math.sin(6.2832 * f * t) + .4 * Math.sin(12.566 * f * t)) * e * (on ? .3 : .13) + (on && i % 2 === 0 ? .3 * Math.sin(6.2832 * (55 * t + 2 * (1 - Math.exp(-t * 30)))) * Math.exp(-t * 14) : 0); L[s + k] += y * (1 - pan) * 1.4; R[s + k] += y * pan * 1.4; } } const buffer = makeBuffer([L, R], r); err(); use({ name: "예시 멜로디.wav", buffer, ch: [L, R], top: .7 }); };
