import { $, toast } from "/assets/kit/kit.js?v=8a978e3a";
import { bytes, stem, intake, queue, openImage, thumb, readExif, stampJpeg, encode, draw, free, safeScale, saveAll, shareFiles, canShareFiles, niceDate, sniff, EXT } from "/tools/file/shared.js?v=cdbb9a25";
const form = $("#opt");
if (!document.createElement("canvas").toDataURL("image/webp").startsWith("data:image/webp")) form.querySelector("[value='image/webp']").disabled = true;
async function work(it) {
  const fmt = form.fmt.value, side = +$("#side").value, type = await sniff(it.file), bmp = await openImage(it.file);
  try {
    it.exif ||= await readExif(it.file); it.thumb ||= await thumb(bmp, 480);
    const k = Math.min(1, side ? side / Math.max(bmp.width, bmp.height) : 1, safeScale(bmp.width, bmp.height)), c = draw(bmp, bmp.width * k, bmp.height * k, fmt === "image/jpeg" ? "#fff" : null);
    let blob = await encode(c, fmt, +$("#q").value); const w = c.width, h = c.height; free(c);
    if (fmt === "image/jpeg" && $("#keep").checked) blob = await stampJpeg(blob, it.exif);
    const d = /^(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d):(\d\d)$/.exec(it.exif.date || ""), byDate = $("#byDate").checked;
    const note = [niceDate(it.exif.date), `${w}×${h}`, type !== "image/heic" && "HEIC가 아니지만 바꿨어요", byDate && !d && "날짜 정보가 없어 이름을 그대로 뒀어요"].filter(Boolean).join(" · ");
    return { blob, name: `${byDate && d ? `${d[1]}-${d[2]}-${d[3]}_${d[4]}${d[5]}${d[6]}` : stem(it.file.name)}.${EXT[fmt]}`, note };
  } finally { free(bmp); }
}
const q = queue({ list: $("#list"), work, change, max: 200 });
function change() {
  const n = q.items.length, d = q.done.length, bad = q.items.filter((i) => i.state === "error").length, busy = q.busy;
  $("#sum").hidden = !n; $("#clear").hidden = !n; $("#sumT").textContent = busy ? "사진을 바꾸고 있어요" : bad ? `${bad}장은 열지 못했어요` : "다 바꿨어요"; $("#sumB").textContent = `${d} / ${n}장`; $("#prog").style.width = `${n ? (d + bad) / n * 100 : 0}%`;
  $("#all").disabled = busy || !d; $("#all").textContent = d > 1 ? `${d}장 ZIP으로 저장 (${bytes(q.done.reduce((s, i) => s + i.result.blob.size, 0))})` : "사진 저장"; $("#send").hidden = !canShareFiles(); $("#send").disabled = busy || !d;
}
intake((f) => { q.add(f); if (innerWidth < 820) setTimeout(() => $("#side2").scrollIntoView({ behavior: "smooth" }), 300); });
let t; form.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => q.items.length && q.redo(), 300); }); form.addEventListener("submit", (e) => e.preventDefault());
$("#all").onclick = () => saveAll(q.done.map((i) => i.result), "HEIC변환.zip").catch((e) => toast(e.message)); $("#send").onclick = () => shareFiles(q.done.map((i) => i.result)); $("#clear").onclick = () => q.clear();
