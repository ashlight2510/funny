import { $, el, toast } from "/assets/kit/kit.js?v=8a978e3a";
import { stem, ext, bytes, intake, queue, saveAll } from "/tools/file/shared.js?v=cdbb9a25";
import { decode, OpenError, fromWav, fromBuffer, toMp3, toWav, clock, hold } from "/tools/audio/core.js?v=2cfa24c6";
hold(); const form = $("#opt"), ear = $("#ear"); let eng, playing;
/** 브라우저가 모르는 형식만 ffmpeg로 푼다 (32MB, 처음 한 번) */
function engine() { return eng ||= (async () => { const at = new URL("/tools/wav/vendor/ffmpeg/", location.origin).href; await new Promise((ok, no) => { const s = el("script", { src: at + "ffmpeg.min.js", onload: ok, onerror: no }); document.head.append(s); }); const f = new window.FFmpegWASM.FFmpeg(); await f.load({ coreURL: at + "ffmpeg-core.js", wasmURL: at + "ffmpeg-core.wasm" }); return f; })().catch(() => { eng = null; throw new Error("변환 엔진을 내려받지 못했어요. 인터넷 연결을 확인하고 다시 넣어 주세요."); }); }
async function rescue(file, say) {
  say("드문 형식이라 변환 엔진(32MB)을 받고 있어요"); const f = await engine(), a = "in." + (ext(file.name) || "bin"); say("변환 엔진으로 푸는 중이에요");
  try { await f.writeFile(a, new Uint8Array(await file.arrayBuffer())); const code = await f.exec(["-i", a, "-vn", "-ac", "2", "-ar", "44100", "-c:a", "pcm_s16le", "out.wav"]); if (code) throw 0; const d = await f.readFile("out.wav"); if (d.length < 100) throw 0; return new Blob([d], { type: "audio/wav" }); } catch { throw new Error("소리를 찾지 못했어요. 파일이 손상됐거나 잠금이 걸린 파일일 수 있어요."); } finally { for (const n of [a, "out.wav"]) await f.deleteFile(n).catch(() => {}); }
}
async function work(it) {
  const fmt = form.fmt.value, q = form.q.value, mono = fmt === "mp3" && q.endsWith("m"), st = it.row.querySelector(".st"), i = el("i"), say = (t) => { if (st) st.textContent = t; }; i.style.width = "0"; st?.after(el("div", { class: "bar" }, i));
  if (!it.file.size) throw new Error("내용이 비어 있는 파일이에요.");
  let src = await fromWav(it.file, mono); if (!src) { say("파일을 여는 중이에요"); let b; try { b = await decode(it.file); } catch (e) { if (!(e instanceof OpenError)) throw e; const w = await rescue(it.file, say); src = await fromWav(w, mono); if (!src) throw e; } src ||= fromBuffer(b, mono); }
  say(fmt === "mp3" ? "MP3로 바꾸는 중이에요" : "WAV로 바꾸는 중이에요"); const stop = { get v() { return !it.row.isConnected; } }, on = (p) => { i.style.width = p * 100 + "%"; };
  const blob = fmt === "mp3" ? await toMp3(src, parseInt(q), on, stop) : await toWav(src, on);
  return { blob, name: `${stem(it.file.name)}.${fmt}`, note: `${clock(src.total / src.rate)} · ${src.ch > 1 ? "스테레오" : "모노"} · ${src.rate / 1000}kHz` };
}
const q = queue({ list: $("#list"), work, change, max: 100 });
function change() {
  const n = q.items.length, d = q.done, bad = q.items.filter((i) => i.state === "error").length, busy = q.busy, x = d.reduce((s, i) => s + i.file.size, 0), y = d.reduce((s, i) => s + i.result.blob.size, 0);
  $("#sum").hidden = !n; $("#clear").hidden = !n; $("#sumT").textContent = busy ? `${n}개 중 ${d.length + bad}개 끝났어요` : bad ? `${bad}개는 열지 못했어요` : `${n}개 다 바꿨어요`; $("#sumB").textContent = d.length ? `${bytes(x)} → ${bytes(y)}` : busy ? "바꾸는 중" : "0개"; $("#prog").style.width = `${n ? (d.length + bad) / n * 100 : 0}%`;
  $("#all").disabled = busy || !d.length; $("#all").textContent = d.length > 1 ? `${d.length}개 ZIP으로 저장` : "저장";
  for (const it of q.items) if (it.result?.blob && !it.row.querySelector(".hear")) it.row.querySelector(".ac").prepend(el("button", { type: "button", class: "del hear", "aria-label": `${it.result.name} 들어 보기`, onclick: () => { if (playing) URL.revokeObjectURL(playing); ear.hidden = false; ear.src = playing = URL.createObjectURL(it.result.blob); ear.play().catch(() => {}); } }, "▶"));
}
intake((f) => { q.add(f); if (innerWidth < 820) setTimeout(() => $("#side2").scrollIntoView({ behavior: "smooth" }), 300); }, { paste: false });
function hint() { $("#qBox").hidden = form.fmt.value === "wav"; $("#qHint").textContent = { 192: "192kbps. 대부분의 노래에 알맞아요.", "64m": "64kbps 모노. 1시간 녹음이 약 29MB예요.", 320: "320kbps. MP3에서 가장 높은 음질이에요." }[form.q.value]; } hint();
form.addEventListener("change", () => { hint(); if (q.items.length) q.redo(); }); form.addEventListener("submit", (e) => e.preventDefault());
$("#all").onclick = () => saveAll(q.done.map((i) => i.result), "변환한 소리.zip").catch((e) => toast(e.message)); $("#clear").onclick = () => { q.clear(); ear.pause(); ear.hidden = true; };
