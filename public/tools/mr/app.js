import { $, $$, el, toast } from "/assets/kit/kit.js?v=8a978e3a";
import { stem, intake, save, errText } from "/tools/file/shared.js?v=cdbb9a25";
import { decode, Player, channels, makeBuffer, fromBuffer, toMp3, toWav, peaks, clock, clamp, hold, fit, MAX_SECONDS } from "/tools/audio/core.js?v=2cfa24c6";
hold();
let S = null, key = 0, speed = 100, voc = 0, solo = false, cur = null, pos = 0, job = 0, w = null, timer, gi, gv, busy = false, pk;
const rc = $("#rc"), run = (msg, tr, say) => new Promise((ok, no) => { w?.terminate(); w = new Worker("/tools/mr/dsp.js?v=56c93cb3", { type: "module" }); w.onmessage = ({ data: d }) => d.p != null ? say(d.p) : d.error ? no(new Error("계산하지 못했어요. 더 짧은 파일로 다시 해 보세요.")) : ok(d.out); w.onerror = () => no(new Error("계산하지 못했어요. 새로고침한 뒤 다시 해 보세요.")); w.postMessage(msg, tr); });
const levels = () => solo ? [0, 1] : [1, voc / 100];
const pl = new Player({ onmove(t, end) { pos = end ? 0 : t; paint(); }, onstate(on) { $("#play").textContent = on ? "■ 멈추기" : "▶ 재생"; stat(); } });
const stat = (t) => $("#stat").textContent = t || (!S ? "대기" : pl.on ? "재생 중" : "준비됐어요");
const draw = fit($("#wave"), (g, W, h) => {
  const n = Math.floor(W / 5), b = cur?.buffer; if (b && pk?.id !== cur.id + "," + n) pk = { id: cur.id + "," + n, i: peaks([b.getChannelData(0), b.getChannelData(1)], n), v: S.V ? peaks([b.getChannelData(2)], n) : new Float32Array(n) };
  const [a, c] = levels(), top = b ? Math.max(.05, ...pk.i) : 1, at = b ? pos / b.duration * n : 0;
  for (let i = 0; i < n; i++) { const y = b ? Math.max(1.5, pk.i[i] / top * a * (h / 2 - 2)) : 2 + 10 * Math.abs(Math.sin(i * .4)), z = b ? pk.v[i] / top * c * (h / 2 - 2) : 0; g.fillStyle = b && i < at ? "#ffb81c" : "#5d7683"; g.fillRect(i * 5, h / 2 - y, 3.4, y * 2); if (z > 1) { g.fillStyle = "#ff4b33"; g.fillRect(i * 5, h / 2 - z, 3.4, z * 2); } }
});
function paint() { draw(); $("#now").textContent = clock(pos); $("#end").textContent = clock(cur?.buffer.duration || 0); $("#kv").textContent = key > 0 ? "+" + key : key; $("#sv").textContent = speed + "%"; $("#vo").textContent = solo ? "목소리만" : voc + "%"; $("#voc").value = solo ? 100 : voc; $$("[data-v]").forEach((b) => b.classList.toggle("on", solo ? b.dataset.v === "solo" : b.dataset.v === String(voc))); const off = !cur || busy; for (const i of ["play", "save"]) $("#" + i).disabled = off; for (const x of $$("#voc,[data-v]")) x.disabled = !S?.V; $("#save").textContent = solo ? "목소리만 저장" : voc === 0 && S?.V ? "MR 저장" : "이대로 저장"; }
const wire = (a, s) => { const sp = a.createChannelSplitter(3), m = a.createChannelMerger(2), out = a.createGain(); gi = [a.createGain(), a.createGain()]; gv = a.createGain(); const [x, y] = levels(); gi.forEach((g, i) => { g.gain.value = x; sp.connect(g, i); g.connect(m, 0, i); }); gv.gain.value = y; sp.connect(gv, 2); gv.connect(m, 0, 0); gv.connect(m, 0, 1); s.connect(sp); m.connect(out); return out; };
const play = (at = pos) => { if (at > cur.buffer.duration - .1) at = 0; pl.play(cur.buffer, at, cur.buffer.duration, { wire }); };
const note = (m) => { $("#note").hidden = !m; $("#note").textContent = m || ""; };
function lock(v) { busy = v; rc.setAttribute("aria-busy", v); paint(); }
async function separate() {
  const id = ++job, [L, R] = S.ch; pl.stop(); lock(true); S.V = null; S.I = [L, R];
  if (!S.mono) { const a = L.slice(), b = R.slice(), [V] = await run({ sep: 1, L: a, R: b, rate: S.rate, power: +$("[name=power]:checked").value }, [a.buffer, b.buffer], (p) => id === job && stat(`목소리 찾는 중 ${Math.round(p * 100)}%`)); if (id !== job) return; S.V = V; S.I = [L, R].map((c) => { const o = new Float32Array(c.length); for (let i = 0; i < o.length; i++) o[i] = c[i] - V[i]; return o; }); }
  await tune();
}
async function tune() {
  const id = ++job, was = pl.on, rel = cur ? pos / cur.buffer.duration : 0; const chs = [...S.I, S.V || new Float32Array(1)]; if (!S.V) chs[2] = new Float32Array(S.I[0].length);
  let out = chs; if (key || speed !== 100) { stat("키와 속도 맞추는 중"); lock(true); const c = chs.map((x) => x.slice()); out = await run({ chs: c, rate: S.rate, semis: key, speed: speed / 100 }, c.map((x) => x.buffer), (p) => id === job && stat(`키와 속도 맞추는 중 ${Math.round(p * 100)}%`)); }
  if (id !== job) return; pl.stop(true); cur = { id, buffer: makeBuffer(out, S.rate) }; pos = rel * cur.buffer.duration; lock(false); stat(); if (was) play(pos);
}
const guard = (p) => p.catch((e) => { lock(false); stat("멈춤"); note(errText(e)); });
async function use(name, buffer) {
  note(); pl.stop(); if (buffer.duration > Math.min(MAX_SECONDS, 1200)) throw new Error("20분보다 긴 파일은 메모리가 모자랄 수 있어요. MP3 자르기에서 먼저 잘라 주세요.");
  let [L, R] = channels(buffer); const same = !R; R ||= L; let m = 0, s = 0; for (let i = 0; i < L.length; i += 5) { const d = L[i] - R[i], a = L[i] + R[i]; m += a * a; s += d * d; } const side = s / (m + s || 1);
  S = { name, rate: buffer.sampleRate, ch: [L, R], mono: same || side < 1e-5 }; cur = null; pos = 0; key = 0; speed = 100; voc = 0; solo = false; $("#ttl").textContent = stem(name); $("#out").hidden = false; $("#drop").classList.add("small"); $("#drop .btn").textContent = "다른 노래"; $("#drop p").textContent = "";
  if (S.mono) { voc = 100; note("좌우가 똑같은 모노 파일이라 목소리를 구별할 수 없어요. 키와 속도만 바꿀 수 있습니다."); } else if (side < .01) note("좌우 차이가 거의 없는 파일이에요. 목소리와 함께 반주도 많이 줄어들 수 있어요.");
  $$("[name=power]").forEach((x) => x.disabled = S.mono); await separate(); if (innerWidth < 820) rc.scrollIntoView({ behavior: "smooth", block: "start" });
}
intake((f) => guard((async () => { note(); stat("파일 여는 중"); lock(true); await use(f[0].name, await decode(f[0])); })()), { paste: false });
$("#play").onclick = () => pl.on ? pl.stop() : play(); $("#wave").onclick = (e) => { if (!cur || busy) return; const r = e.currentTarget.getBoundingClientRect(), t = (e.clientX - r.left) / r.width * cur.buffer.duration; if (pl.on) play(t); else { pos = t; paint(); } };
const change = (k, s) => { if (!S) { toast("먼저 노래 파일을 넣어 주세요."); return; } if (!S.I) return; key = clamp(key + k, -7, 7); speed = clamp(speed + s, 60, 140); paint(); clearTimeout(timer); timer = setTimeout(() => { if (busy && !cur) return change(0, 0); guard(tune()); }, 350); };
$("#kd").onclick = () => change(-1, 0); $("#ku").onclick = () => change(1, 0); $("#sd").onclick = () => change(0, -5); $("#su").onclick = () => change(0, 5);
function level(v) { solo = v === "solo"; if (!solo) voc = +v; paint(); if (pl.on && gv) { const [x, y] = levels(), t = gv.context.currentTime; for (const g of gi) g.gain.setTargetAtTime(x, t, .03); gv.gain.setTargetAtTime(y, t, .03); } }
$("#voc").oninput = (e) => level(e.target.value); $$("[data-v]").forEach((b) => b.onclick = () => level(b.dataset.v)); $$("[name=power]").forEach((x) => x.onchange = () => guard(separate()));
$("#save").onclick = () => guard((async () => {
  const [a, v] = levels(), b = cur.buffer, V = b.getChannelData(2), out = [0, 1].map((c) => { const x = b.getChannelData(c), o = new Float32Array(x.length); for (let i = 0; i < o.length; i++) o[i] = x[i] * a + V[i] * v; return o; }); let m = 0; for (const c of out) for (const s of c) { const y = Math.abs(s); if (y > m) m = y; } if (m > 1) for (const c of out) for (let i = 0; i < c.length; i++) c[i] /= m;
  lock(true); $("#barBox").hidden = false; const on = (p) => { $("#bar").style.width = p * 100 + "%"; }, f = $("[name=fmt]:checked").value, src = fromBuffer(makeBuffer(out, S.rate));
  try { const blob = f === "wav" ? await toWav(src, on) : await toMp3(src, +f, on), tag = [solo ? "목소리" : !S.V || voc === 100 ? "" : voc ? "가이드" : "MR", key && `키${key > 0 ? "+" : ""}${key}`, speed !== 100 && `속도${speed}`].filter(Boolean).join("_"); save(blob, `${stem(S.name)}${tag ? "_" + tag : "_사본"}.${f === "wav" ? "wav" : "mp3"}`); toast("저장했어요."); } finally { $("#barBox").hidden = true; lock(false); }
})());
/* 예시: 이 페이지에서 만든 소리. 가운데 '목소리' 자리에 멜로디를 둔다 */
$("#demo").onclick = () => guard((async () => { const r = 44100, n = r * 24, L = new Float32Array(n), R = new Float32Array(n), ch = [[48, 55, 60, 64], [45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59]], mel = [72, 71, 67, 64, 69, 0, 67, 64, 65, 67, 69, 72, 71, 67, 74, 0], F = (m) => 440 * 2 ** ((m - 69) / 12); for (let i = 0; i < 48; i++) { const s = i * r / 2, c = ch[(i >> 2) % 4], m = mel[i % 16]; for (let k = 0; k < r / 2; k++) { const t = k / r, e = Math.exp(-t * 4) * Math.min(1, t * 300), o = s + k; L[o] += e * .13 * (Math.sin(6.2832 * F(c[1] + 12) * t) + Math.sin(6.2832 * F(c[(i & 1) + 1]) * t)); R[o] += e * .13 * (Math.sin(6.2832 * F(c[3]) * t) + Math.sin(6.2832 * F(c[2] + 12) * t)); let y = .2 * Math.sin(6.2832 * F(c[0] - 12) * t) * Math.min(1, t * 100, (.5 - t) * 30); if (i % 2 === 0) y += .35 * Math.sin(6.2832 * (48 * t + 3 * (1 - Math.exp(-t * 30)))) * Math.exp(-t * 14); if (m) { const f = F(m), ph = 6.2832 * (f * t + f * .005 * Math.sin(35 * t) / 5.5), q = Math.min(1, t / .04, (.5 - t) / .06); for (let h = 1; h < 8; h++) y += .1 * q * Math.sin(h * ph) / h * (h === 3 || h === 4 ? 1.8 : 1); } L[o] += y; R[o] += y; } } await use("예시 반주.wav", makeBuffer([L, R], r)); })());
paint();
