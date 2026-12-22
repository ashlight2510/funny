import { $, toast } from "/assets/kit/kit.js?v=8a978e3a";
import { bytes, stem, intake, queue, openImage, thumb, readExif, stampJpeg, encode, draw, free, safeScale, saveAll, shareFiles, canShareFiles, samplePhoto, sniff, EXT, tick } from "/tools/file/shared.js?v=cdbb9a25";
const webp = document.createElement("canvas").toDataURL("image/webp").startsWith("data:image/webp"), form = $("#opt");
if (!webp) $("#fmt option[value='image/webp']").disabled = true;
const opt = () => { const g = form.goal.value, kb = Math.min(50000, Math.max(10, +$("#kb").value || 300)); return { limit: g === "auto" ? 0 : (g === "me" ? kb : +g) * 1000, side: +$("#side").value, fmt: $("#fmt").value, keep: $("#keep").checked }; };
function hasAlpha(b) { const c = draw(b, Math.min(200, b.width), Math.min(200, b.height)), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; free(c); for (let i = 3; i < d.length; i += 4) if (d[i] < 250) return true; return false; }
/** 다시 압축하지 않고 사진 정보만 떼어 낸다 */
async function strip(file) { const u = new Uint8Array(await file.arrayBuffer()), v = new DataView(u.buffer), out = [u.slice(0, 2)]; let o = 2; while (o < u.length - 4 && u[o] === 255 && u[o + 1] !== 0xda) { const n = 2 + v.getUint16(o + 2); if (![0xe1, 0xed].includes(u[o + 1])) out.push(u.slice(o, o + n)); o += n; } out.push(u.slice(o)); return new Blob(out, { type: "image/jpeg" }); }
async function info(it, type) { const h = await crypto.subtle.digest("SHA-256", await it.file.arrayBuffer()); const known = { "application/pdf": "PDF 문서", "application/zip": "ZIP 묶음 (docx, xlsx, hwpx도 여기에 속해요)", "application/x-ole": "옛 오피스·한글 문서", "video/mp4": "MP4 동영상", "video/quicktime": "MOV 동영상", "audio/mpeg": "MP3 음악" }[type]; return { note: `${known || "사진이 아닌 파일"} · ${bytes(it.file.size)} · SHA-256 ${[...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("")}` }; }
async function work(it) {
  const o = opt(), type = await sniff(it.file), looksImg = it.file.type.startsWith("image/") || type.startsWith("image/");
  if (!looksImg) { if (it.file.size > 3e8) throw new Error("300MB가 넘는 파일은 확인할 수 없어요."); return info(it, type); }
  const bmp = await openImage(it.file); it.exif ||= await readExif(it.file); it.thumb ||= await thumb(bmp);
  try {
    const alpha = /png|webp|gif|svg|avif/.test(type) && hasAlpha(bmp), fmt = o.fmt === "auto" ? (alpha || type === "image/webp" ? (webp ? "image/webp" : "image/png") : "image/jpeg") : o.fmt;
    let k = Math.min(1, o.side ? o.side / Math.max(bmp.width, bmp.height) : 1, safeScale(bmp.width, bmp.height)), blob, w, h, tries = 0;
    const jpegBg = fmt === "image/jpeg" ? "#fff" : null, limit = o.limit ? o.limit - (fmt === "image/jpeg" && o.keep ? 400 : 0) : 0;
    for (;; tries++) {
      w = Math.max(1, Math.round(bmp.width * k)); h = Math.max(1, Math.round(bmp.height * k)); const c = draw(bmp, w, h, jpegBg);
      if (!limit) blob = await encode(c, fmt, .8);
      else if (fmt === "image/png") blob = await encode(c, fmt);
      else { blob = await encode(c, fmt, .92); if (blob.size > limit) { let lo = .5, hi = .92; blob = await encode(c, fmt, lo); if (blob.size <= limit) for (let i = 0; i < 5; i++) { const q = (lo + hi) / 2, b = await encode(c, fmt, q); if (b.size <= limit) { blob = b; lo = q; } else hi = q; } } }
      free(c); await tick(); if (!limit || blob.size <= limit || w < 24 || h < 24 || tries > 14) break; k *= Math.max(.4, Math.min(.92, Math.sqrt(limit / blob.size) * .98));
    }
    if (limit && blob.size > limit) throw new Error("이 크기까지는 줄일 수 없었어요. 목표를 조금 늘려 보세요.");
    let same = false; if (type === "image/jpeg" && fmt === type && k === 1 && blob.size >= it.file.size * .97 && (it.exif.orientation || 1) === 1 && (!limit || it.file.size <= limit)) { blob = await strip(it.file); same = true; }
    if (fmt === "image/jpeg" && o.keep) blob = await stampJpeg(blob, it.exif);
    const why = []; if (same) why.push("이미 가벼워서 화질은 그대로 뒀어요"); else if (w !== bmp.width) why.push(`${bmp.width}×${bmp.height} → ${w}×${h}`); if (o.fmt === "auto" && type !== fmt) why.push(alpha ? `투명한 부분이 있어 ${EXT[fmt].toUpperCase()}로 저장` : "JPG로 저장"); if (o.fmt === "image/jpeg" && alpha) why.push("투명한 부분은 흰색으로 채웠어요"); if (!same && !limit && blob.size > it.file.size) why.push("원본이 더 가벼워요. 원본을 쓰는 편이 나아요"); if (it.exif.gps) why.push("위치 정보 지움");
    return { blob, name: `${stem(it.file.name)}_줄임.${EXT[fmt]}`, note: why.join(" · "), w, h, ow: bmp.width, oh: bmp.height };
  } finally { free(bmp); }
}
const q = queue({ list: $("#list"), work, change, pick });
function change() {
  const d = q.done, a = d.reduce((s, i) => s + i.file.size, 0), b = d.reduce((s, i) => s + i.result.blob.size, 0), left = q.items.filter((i) => i.state === "wait" || i.state === "work").length;
  $("#sum").hidden = !d.length; $("#clear").hidden = !q.items.length; $("#sumT").textContent = left ? `${left}장 남았어요` : `${d.length}장을 줄였어요`; $("#sumB").textContent = `${bytes(a)} → ${bytes(b)}`; $("#sumS").textContent = a > b ? `${bytes(a - b)} 가벼워졌어요.` : "원본이 이미 가벼운 사진이에요.";
  $("#all").disabled = left > 0; $("#all").textContent = d.length > 1 ? `${d.length}장 ZIP으로 저장` : "사진 저장"; $("#send").hidden = !canShareFiles(); $("#send").disabled = left > 0;
  const g = q.items.filter((i) => i.exif?.gps), geo = $("#geo"); geo.hidden = !g.length; if (g.length) { const [la, lo] = g[0].exif.gps; geo.textContent = `${g.length > 1 ? `${g.length}장에` : "이 사진에"} 찍은 곳이 적혀 있었어요 (${la >= 0 ? "북위" : "남위"} ${Math.abs(la).toFixed(3)}, ${lo >= 0 ? "동경" : "서경"} ${Math.abs(lo).toFixed(3)}). 줄인 사진에서는 지웠어요.`; }
}
let pair, pt = 0;
async function pick(it) {
  const t = ++pt; if (!it?.result?.blob) { $("#view").hidden = true; return; }
  const [a, b] = await Promise.all([openImage(it.file), createImageBitmap(it.result.blob)]).catch(() => []); if (t !== pt || !b) { free(a); free(b); return; }
  pair?.forEach(free); const W = 1100, k = Math.min(1, W / a.width, 1400 / a.height), w = a.width * k, h = a.height * k; pair = [draw(a, w, h), draw(b, w, h)]; free(a); free(b);
  $("#cv").width = pair[0].width; $("#cv").height = pair[0].height; $("#view").hidden = false; $("#dim").textContent = `${it.result.ow}×${it.result.oh} (${bytes(it.file.size)}) → ${it.result.w}×${it.result.h} (${bytes(it.result.blob.size)}). 가운데 막대를 움직여 비교해 보세요.`; paint();
}
function paint() { if (!pair) return; const c = $("#cv"), x = c.getContext("2d"), v = +$("#cut").value / 100, px = c.width * v; x.clearRect(0, 0, c.width, c.height); x.drawImage(pair[1], 0, 0); if (px >= 1) x.drawImage(pair[0], 0, 0, px, c.height, 0, 0, px, c.height); $("#bar").style.left = v * 100 + "%"; }
$("#cut").addEventListener("input", paint);
intake((f) => { q.add(f); if (innerWidth < 820) setTimeout(() => $("#side2").scrollIntoView({ behavior: "smooth" }), 300); });
let rt; const redo = () => { clearTimeout(rt); rt = setTimeout(() => q.items.length && q.redo(), 350); };
form.addEventListener("submit", (e) => e.preventDefault()); form.addEventListener("input", () => { $("#meBox").hidden = form.goal.value !== "me"; redo(); });
$("#all").onclick = () => saveAll(q.done.map((i) => i.result), "줄인사진.zip").catch((e) => toast(e.message));
$("#send").onclick = () => shareFiles(q.done.map((i) => i.result)); $("#clear").onclick = () => q.clear();
$("#demo").onclick = async () => q.add([await samplePhoto()]);
