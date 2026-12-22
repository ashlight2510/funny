import { $, $$, el, toast, copy } from "/assets/kit/kit.js?v=8a978e3a";
import { stem, bytes, intake, save, errText } from "/tools/file/shared.js?v=cdbb9a25";
import { libModule, clock, clamp, spoken, hold, fit } from "/tools/audio/core.js?v=2cfa24c6";
hold();
const HOPS = 50, v = $("#v"); let S = null, segs = [], flip = new Set(), mode = null, raf, job = null, gen = 0, url;
const err = (m) => { $("#err").hidden = !m; $("#err").textContent = m || ""; };

/* ---------- 분석 ---------- */
async function open(file) {
  const id = ++gen; err(); stopView(); if (job) job.stop = true; $("#drop .btn").textContent = "영상 여는 중";
  try {
    const B = await libModule("media"), input = new B.Input({ source: new B.BlobSource(file), formats: B.ALL_FORMATS }); if (!(await input.canRead())) throw new Error("열 수 없는 영상이에요. MP4, MOV, WebM 파일을 넣어 주세요.");
    const vt = await input.getPrimaryVideoTrack(), at = await input.getPrimaryAudioTrack(); if (!vt) throw new Error("영상이 들어 있지 않은 파일이에요. 소리만 자르려면 MP3 자르기를 써 주세요."); if (!at) throw new Error("소리가 없는 영상이라 조용한 구간을 찾을 수 없어요."); if (!(await at.canDecode())) throw new Error("이 브라우저가 열 수 없는 소리 형식이에요. 다른 브라우저에서 해 보세요.");
    const dur = await input.computeDuration(), n = Math.ceil(dur * HOPS) + 1, sum = new Float32Array(n), cnt = new Uint32Array(n), sink = new B.AudioSampleSink(at); let lastP = 0;
    for await (const s of sink.samples()) { if (id !== gen) { s.close(); return; } const f = s.numberOfFrames, x = new Float32Array(s.allocationSize({ format: "f32-planar", planeIndex: 0 }) / 4), t0 = s.timestamp; for (let c = 0; c < Math.min(2, s.numberOfChannels); c++) { s.copyTo(x, { format: "f32-planar", planeIndex: c }); for (let i = 0; i < f; i += 2) { const k = Math.floor((t0 + i / s.sampleRate) * HOPS); if (k >= 0 && k < n) { sum[k] += x[i] * x[i]; cnt[k]++; } } } s.close(); const p = Math.floor(t0 / dur * 100); if (p > lastP + 4) { lastP = p; $("#drop .btn").textContent = `소리 듣는 중 ${p}%`; await new Promise((r) => setTimeout(r)); } }
    if (id !== gen) return; const db = Float32Array.from(sum, (x, i) => cnt[i] ? Math.max(-90, 10 * Math.log10(x / cnt[i] + 1e-9)) : -90), sorted = [...db].sort((a, b) => a - b), q = (p) => sorted[Math.floor(p * (n - 1))];
    S?.input.dispose(); S = { file, input, vt, at, dur, db, lo: Math.max(-80, q(.05)), hi: q(.95), w: await vt.getDisplayWidth(), h: await vt.getDisplayHeight(), can: await vt.canDecode() }; flip.clear();
    if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(file); v.src = url; $("#ed").hidden = $("#set").hidden = $("#out").hidden = $("#sum").hidden = false; $("#empty").hidden = true; $("#drop").classList.add("small"); $("#drop p").textContent = file.name.length > 18 ? file.name.slice(0, 15) + "…" : file.name; find(); support(); if (innerWidth < 820) $("#ed").scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (e) { if (id === gen) err(errText(e)); } finally { if (id === gen) $("#drop .btn").textContent = S ? "다른 영상" : "영상 고르기"; }
}
intake((f) => open(f[0]), { paste: false });
const level = () => S.lo + (S.hi - S.lo) * (.08 + $("#th").value / 100 * .8);
/** 말하는 구간 찾기. segs: [{a,b,keep}] 가 영상 전체를 빈틈없이 채운다 */
function find() {
  const th = level(), min = +$("#min").value, pad = +$("#pad").value, n = S.db.length, talk = []; let i = 0;
  while (i < n) { if (S.db[i] < th) { i++; continue; } let j = i; while (j < n && S.db[j] >= th) j++; if (j - i >= 2) talk.push([i / HOPS, j / HOPS]); i = j; }
  let t = []; for (const [a, b] of talk) { const p = t.at(-1); if (p && a - p[1] < min) p[1] = b; else t.push([a, b]); } t = t.filter(([a, b]) => b - a > .08).map(([a, b]) => [Math.max(0, a - pad), Math.min(S.dur, b + pad)]);
  segs = []; let at = 0; for (const [a, b] of t) { if (a - at > .06) segs.push({ a: at, b: a, keep: false }); segs.push({ a: a - at > .06 ? a : at, b, keep: true }); at = b; } if (S.dur - at > .06) segs.push({ a: at, b: S.dur, keep: false }); else if (segs.length) segs.at(-1).b = S.dur; if (!t.length) segs = [{ a: 0, b: S.dur, keep: true }]; flip.clear(); paint(true);
}
const keeps = () => { const o = []; for (const s of segs) if (s.keep) { const p = o.at(-1); if (p && Math.abs(p[1] - s.a) < .001) p[1] = s.b; else o.push([s.a, s.b]); } return o; };
function paint(list) {
  const K = keeps(), left = K.reduce((s, [a, b]) => s + b - a, 0), cut = S.dur - left; $("#thO").textContent = `${Math.round(level())}dB`; $("#s1").textContent = cut > .1 ? `${segs.filter((s) => !s.keep).length}곳, ${spoken(cut)}를 잘라요` : "잘라 낼 조용한 곳이 없어요"; $("#s2").textContent = `${clock(S.dur)} → ${clock(left)}`; $("#s3").textContent = cut > .1 ? `${Math.round(cut / S.dur * 100)}% 짧아져요.` : "조용함 기준을 오른쪽으로 옮겨 보세요."; $("#cnt").textContent = `(${segs.length}개)`; $("#save").disabled = !!job || !left || !S.ok;
  if (list) $("#segs").replaceChildren(...segs.map((s) => { const li = el("li", { class: s.keep ? "" : "off" }), x = el("button", { type: "button", class: "x", onclick: () => { s.keep = !s.keep; li.className = s.keep ? "" : "off"; x.textContent = s.keep ? "빼기" : "살리기"; paint(); } }, s.keep ? "빼기" : "살리기"); li.append(el("button", { type: "button", class: "t", onclick: () => { stopView(); v.currentTime = s.a; v.play().catch(() => {}); mode = "raw"; } }, `${clock(s.a, 1)} ~ ${clock(s.b, 1)}`), x); return li; })); draw();
}
const draw = fit($("#cv"), (g, w, h) => {
  if (!S) return; for (const s of segs) { g.fillStyle = s.keep ? "#0f6e5b" : "#8f2a1c"; g.fillRect(s.a / S.dur * w, 0, Math.max(1, (s.b - s.a) / S.dur * w - 1), h); }
  const n = Math.floor(w / 3), k = S.db.length / n, th = level(); let q = 0; for (let i = 0; i < n; i++) { let m = -90; for (let j = Math.floor(i * k); j < Math.max(Math.floor(i * k) + 1, (i + 1) * k); j++) m = Math.max(m, S.db[j] ?? -90); const t = (i + .5) / n * S.dur; while (q < segs.length - 1 && segs[q].b < t) q++; const y = clamp((m - S.lo + 4) / (S.hi - S.lo + 8), .02, 1) * (h - 8); g.fillStyle = segs[q]?.keep ? "#7ff0d2" : "#ff9d8c"; g.fillRect(i * 3, h - y, 2.2, y); }
  const Y = h - clamp((th - S.lo + 4) / (S.hi - S.lo + 8), 0, 1) * (h - 8); g.fillStyle = "#ffb81c"; g.fillRect(0, Y, w, 1.5); g.fillStyle = "#fffdf6"; g.fillRect(v.currentTime / S.dur * w - 1.5, 0, 3, h);
});
$("#th").oninput = $("#min").onchange = $("#pad").onchange = () => S && find();

/* ---------- 미리 보기 ---------- */
function tick() { if (!mode) return; raf = requestAnimationFrame(tick); if (mode === "cut") { const t = v.currentTime, K = keeps(), s = K.find(([a, b]) => t < b - .02); if (!s) { stopView(); return; } if (t < s[0] - .05 && !v.seeking) v.currentTime = s[0]; } $("#pos").textContent = clock(v.currentTime); draw(); }
function view(m) { const was = mode; stopView(); if (was === m) return; mode = m; if (m === "cut") { const K = keeps(); if (!K.length) return stopView(); if (v.currentTime >= K.at(-1)[1] - .1) v.currentTime = K[0][0]; } v.play().catch(() => { stopView(); toast("이 브라우저가 재생할 수 없는 영상이에요. 저장은 될 수 있어요."); }); $("#play").textContent = m === "cut" ? "■ 멈추기" : "▶ 잘린 결과로 보기"; $("#raw").textContent = m === "raw" ? "■ 멈추기" : "원본 보기"; tick(); }
function stopView() { mode = null; cancelAnimationFrame(raf); v.pause(); $("#play").textContent = "▶ 잘린 결과로 보기"; $("#raw").textContent = "원본 보기"; }
$("#play").onclick = () => view("cut"); $("#raw").onclick = () => view("raw"); v.onended = stopView; v.onseeked = () => { if (S) { $("#pos").textContent = clock(v.currentTime); draw(); } }; $("#cv").onclick = (e) => { if (!S) return; const r = $("#cv").getBoundingClientRect(); v.currentTime = clamp((e.clientX - r.left) / r.width, 0, 1) * S.dur; };

/* ---------- MP4 만들기 ---------- */
const dims = () => { const lim = +$("[name=size]:checked").value, k = lim ? Math.min(1, lim / Math.min(S.w, S.h)) : 1; return [Math.round(S.w * k / 2) * 2, Math.round(S.h * k / 2) * 2]; };
async function support() {
  const s = S; s.ok = false; paint(); if (typeof VideoEncoder === "undefined" || typeof AudioEncoder === "undefined") { $("#can").textContent = "이 브라우저는 영상을 만들 수 없어요. 시간표나 EDL을 받아 편집 프로그램에서 자르세요."; return; }
  const B = await libModule("media"), [w, h] = dims(), rate = 48000; let vc = null, ac = null; for (const c of ["avc", "hevc", "vp9", "av1"]) if (await B.canEncodeVideo(c, { width: w, height: h })) { vc = c; break; } for (const c of ["aac", "opus"]) if (await B.canEncodeAudio(c, { numberOfChannels: 2, sampleRate: rate })) { ac = c; break; }
  if (s !== S) return; s.vc = vc; s.ac = ac; s.ok = !!(vc && ac && s.can); $("#can").textContent = !s.can ? "이 브라우저가 풀 수 없는 영상 형식이에요. 시간표나 EDL을 써 주세요." : s.ok ? `${w}×${h}${vc !== "avc" || ac !== "aac" ? ". 이 브라우저에서는 일부 재생기에서 안 열리는 형식으로 저장돼요." : " 크기로 저장해요."}` : "이 크기로는 저장할 수 없어요. 더 작은 크기를 골라 보세요."; paint();
}
$$("[name=size]").forEach((x) => x.onchange = () => S && support());
async function make(J) {
  const B = await libModule("media"), K = keeps(), total = K.reduce((s, [a, b]) => s + b - a, 0), [w, h] = dims(), f = Math.min(60, (await S.vt.computePacketStats(120)).averagePacketRate || 30), rate = clamp(w * h * f * .1, 1.2e6, 24e6);
  const out = new B.Output({ format: new B.Mp4OutputFormat({ fastStart: "in-memory" }), target: new B.BufferTarget() }); J.out = out;
  const vs = new B.VideoSampleSource({ codec: S.vc, bitrate: rate, keyFrameInterval: 2, sizeChangeBehavior: "contain" }), as = new B.AudioSampleSource({ codec: S.ac, bitrate: 160000 }); out.addVideoTrack(vs); out.addAudioTrack(as); await out.start();
  const SR = 48000, vk = new B.VideoSampleSink(S.vt), ak = new B.AudioSampleSink(S.at), cv = new OffscreenCanvas(w, h), g = cv.getContext("2d", { alpha: false }), started = performance.now(); let t0 = 0, lastV = -1, done = 0;
  const prog = (t) => { done = Math.max(done, t); const p = done / total; $("#bar").style.width = p * 100 + "%"; const e = (performance.now() - started) / 1000; $("#left").textContent = `${Math.round(p * 100)}%${p > .06 ? `, 약 ${spoken(e / p - e)} 남음` : ""}`; }, check = () => { if (J.stop) throw new Error("멈췄어요."); };
  let audioAt = 0; // 소리는 표본 수로 이어 붙여 밀리지 않게 한다
  for (const [a, b] of K) {
    check(); const base = t0; const video = (async () => { for await (const s of vk.samples(a, b)) { try { check(); const t = Math.max(0, s.timestamp - a) + base; if (t > lastV + 1e-4 && t < base + b - a - .002) { g.fillStyle = "#000"; g.fillRect(0, 0, w, h); s.draw(g, 0, 0, w, h); const o = new B.VideoSample(cv, { timestamp: t, duration: Math.min(s.duration || 1 / f, base + b - a - t) }); await vs.add(o); o.close(); lastV = t; prog(t); } } finally { s.close(); } } })();
    const audio = (async () => { const n = Math.round((base + b - a) * SR) - audioAt, L = new Float32Array(n), R = new Float32Array(n); for await (const s of ak.samples(a, b)) { try { check(); const m = s.numberOfFrames, r = s.sampleRate, ch = Math.min(2, s.numberOfChannels), x = [0, 1].map((c) => { const y = new Float32Array(m); s.copyTo(y, { format: "f32-planar", planeIndex: Math.min(c, ch - 1) }); return y; }), i0 = Math.max(0, Math.ceil((s.timestamp - a) * SR)), i1 = Math.min(n, Math.ceil((s.timestamp - a) * SR + m * SR / r)); for (let i = i0; i < i1; i++) { const p = (i / SR - (s.timestamp - a)) * r, j = Math.min(m - 1, Math.max(0, Math.floor(p))), q = Math.min(m - 1, j + 1), z = p - j; L[i] = x[0][j] + (x[0][q] - x[0][j]) * z; R[i] = x[1][j] + (x[1][q] - x[1][j]) * z; } } finally { s.close(); } }
      const e = Math.min(n >> 1, SR * .006 | 0); for (let i = 0; i < e; i++) { const z = i / e; L[i] *= z; R[i] *= z; L[n - 1 - i] *= z; R[n - 1 - i] *= z; } const N = SR; for (let i = 0; i < n; i += N) { check(); const m = Math.min(N, n - i), d = new Float32Array(m * 2); d.set(L.subarray(i, i + m)); d.set(R.subarray(i, i + m), m); const o = new B.AudioSample({ data: d, format: "f32-planar", numberOfChannels: 2, sampleRate: SR, timestamp: (audioAt + i) / SR }); await as.add(o); o.close(); } audioAt += n; })();
    const r = await Promise.allSettled([video, audio]); const bad = r.find((x) => x.status === "rejected"); if (bad) throw bad.reason; t0 = base + b - a;
  }
  vs.close(); as.close(); await out.finalize(); return new Blob([out.target.buffer], { type: "video/mp4" });
}
$("#save").onclick = async () => {
  if (job || !S?.ok) return; stopView(); const J = job = { stop: false }, name = `${stem(S.file.name)}_컷편집.mp4`, before = S.dur, left = keeps().reduce((s, [a, b]) => s + b - a, 0); err(); $("#work").hidden = false; $("#bar").style.width = "0"; $("#left").textContent = "준비하고 있어요"; for (const x of $$("#set input,#set select,#segs button,[name=size],#files")) x.disabled = true; paint(); let lock; try { lock = await navigator.wakeLock?.request("screen"); } catch {}
  try { const b = await make(J); save(b, name); $("#left").textContent = ""; toast(`${clock(before)} 영상을 ${clock(left)}로 줄였어요. ${bytes(b.size)}`); } catch (e) { try { await J.out?.cancel(); } catch {} if (J.stop) toast("저장을 그만뒀어요."); else { console.warn(e); err(errText(e)); } }
  lock?.release().catch(() => {}); job = null; $("#work").hidden = true; for (const x of $$("#set input,#set select,#segs button,[name=size],#files")) x.disabled = false; paint();
};
$("#cancel").onclick = () => { if (job) job.stop = true; }; addEventListener("beforeunload", (e) => { if (job) e.preventDefault(); });

/* ---------- 컷 목록 ---------- */
$("#ts").onclick = () => copy(keeps().map(([a, b], i) => `${i + 1}. ${clock(a, 1)} ~ ${clock(b, 1)}`).join("\n"), "남는 구간의 시간표를 복사했어요.");
$("#edl").onclick = async () => { const fps = Math.round((await S.vt.computePacketStats(120)).averagePacketRate) || 30, tc = (s) => { const f = Math.round(s * fps); return [f / fps / 3600, f / fps / 60 % 60, f / fps % 60, f % fps].map((x) => String(Math.floor(x + 1e-6)).padStart(2, "0")).join(":"); }; let t = 0; const L = [`TITLE: ${stem(S.file.name)}`, "FCM: NON-DROP FRAME", ""]; keeps().forEach(([a, b], i) => { L.push(`${String(i + 1).padStart(3, "0")}  AX       AA/V  C        ${tc(a)} ${tc(b)} ${tc(t)} ${tc(t + b - a)}`, `* FROM CLIP NAME: ${S.file.name}`, ""); t += b - a; }); save(new Blob([L.join("\r\n")], { type: "text/plain" }), `${stem(S.file.name)}.edl`); toast(`${fps}프레임 기준 컷 목록을 저장했어요.`); };
