// 파일 도구 10개가 함께 쓰는 부품: 파일 받기, 이미지 열기, 저장, ZIP, PDF, EXIF
import { $, el, toast } from "/assets/kit/kit.js?v=8a978e3a";
export const bytes = (n) => n < 1024 ? `${n}B` : n < 1048576 ? `${(n / 1024).toFixed(n < 10240 ? 1 : 0)}KB` : `${(n / 1048576).toFixed(n < 104857600 ? 1 : 0)}MB`;
export const stem = (n) => n.replace(/\.[^.\/]+$/, "") || "파일";
export const ext = (n) => (n.match(/\.([^.\/]+)$/)?.[1] || "").toLowerCase();
export const tick = () => new Promise((r) => setTimeout(r));
export const MAX_FILE = 300 * 1048576;
export const errText = (e) => /[가-힣]/.test(e?.message || "") ? e.message : "처리하지 못했어요. 파일이 손상됐거나 이 기기의 메모리가 모자랄 수 있어요.";
const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
export const MAX_AREA = ios ? 16_700_000 : 120_000_000, MAX_SIDE = 16000;
/** 브라우저가 그릴 수 있는 크기로 맞추는 배율 (1이면 그대로) */
export const safeScale = (w, h) => Math.min(1, MAX_SIDE / w, MAX_SIDE / h, Math.sqrt(MAX_AREA / (w * h)));

/** 끌어 놓기, 고르기, 붙여넣기를 한 번에 */
export function intake(onFiles, { zone = $("#drop"), input = $("#files"), paste = true } = {}) {
  const give = (list) => { const f = [...list]; if (f.length) onFiles(f); };
  input.addEventListener("change", () => { give(input.files); input.value = ""; });
  let depth = 0; const has = (e) => [...(e.dataTransfer?.types || [])].includes("Files"), on = (v) => zone.classList.toggle("over", v);
  addEventListener("dragenter", (e) => { if (has(e)) { depth++; on(true); } });
  addEventListener("dragleave", (e) => { if (has(e) && --depth <= 0) { depth = 0; on(false); } });
  addEventListener("dragover", (e) => { if (has(e)) e.preventDefault(); });
  addEventListener("drop", (e) => { if (!has(e)) return; e.preventDefault(); depth = 0; on(false); give(e.dataTransfer.files); });
  if (paste) addEventListener("paste", (e) => { const f = [...(e.clipboardData?.files || [])]; if (f.length) { e.preventDefault(); give(f.map((x, i) => /^image\.\w+$/.test(x.name) ? new File([x], `붙여넣은 이미지${i ? i + 1 : ""}.${ext(x.name)}`, { type: x.type }) : x)); } });
}

export function save(blob, name) { const u = URL.createObjectURL(blob), a = el("a", { href: u, download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); }
const asFiles = (items) => items.map((i) => new File([i.blob], i.name, { type: i.blob.type }));
export const canShareFiles = () => { try { return matchMedia("(pointer:coarse)").matches && !!navigator.canShare?.({ files: [new File(["a"], "a.png", { type: "image/png" })] }); } catch { return false; } };
/** 휴대폰 공유 창. 아이폰에서는 여기서 '이미지 저장'을 누르면 사진 앱에 들어간다 */
export async function shareFiles(items) { try { await navigator.share({ files: asFiles(items) }); return true; } catch (e) { if (e.name === "NotAllowedError") return false; if (e.name !== "AbortError") toast("이 휴대폰에서는 공유 창으로 보낼 수 없어요. 저장 버튼을 써 주세요."); return true; } }
/** 만드는 데 오래 걸리면 공유 창이 막힌다. 그때는 단추를 한 번 더 누르게 한다 */
export function shareButton(btn, make) { const label = btn.textContent; let ready = null; btn.hidden = !canShareFiles(); btn.onclick = async () => { const items = ready || await make(); ready = null; btn.textContent = label; if (items?.length && !(await shareFiles(items))) { ready = items; btn.textContent = "준비됐어요. 한 번 더 누르세요"; } }; return () => { ready = null; btn.textContent = label; }; }
/** 한 개면 그대로, 여러 개면 ZIP으로 저장 */
export async function saveAll(items, zipName) { if (items.length === 1) save(items[0].blob, items[0].name); else if (items.length) save(await makeZip(items), zipName); }

const CRC = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
function crc32(u8) { let c = -1; for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; }
/** 압축 없는 ZIP. 사진과 PDF는 이미 압축돼 있어서 묶기만 한다 */
export async function makeZip(items) {
  if (items.reduce((s, i) => s + i.blob.size, 0) > 3.5e9) throw new Error("모두 합쳐 3.5GB가 넘어서 한 번에 묶을 수 없어요. 나눠서 저장해 주세요.");
  const used = new Set(), parts = [], central = [], enc = new TextEncoder(), d = new Date();
  const time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate(); let off = 0;
  for (const it of items) {
    let name = it.name; for (let i = 2; used.has(name.toLowerCase()); i++) name = `${stem(it.name)} (${i}).${ext(it.name)}`; used.add(name.toLowerCase());
    const n = enc.encode(name), crc = crc32(new Uint8Array(await it.blob.arrayBuffer())), size = it.blob.size, h = new DataView(new ArrayBuffer(30)), c = new DataView(new ArrayBuffer(46));
    h.setUint32(0, 0x04034b50, true); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true);
    [[h, 4], [c, 6]].forEach(([v, o]) => { v.setUint16(o, 20, true); v.setUint16(o + 2, 0x800, true); v.setUint16(o + 6, time, true); v.setUint16(o + 8, date, true); v.setUint32(o + 10, crc, true); v.setUint32(o + 14, size, true); v.setUint32(o + 18, size, true); v.setUint16(o + 22, n.length, true); });
    c.setUint32(42, off, true); parts.push(h.buffer, n, it.blob); central.push(c.buffer, n); off += 30 + n.length + size; await tick();
  }
  const cs = central.reduce((s, x) => s + x.byteLength, 0), e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, items.length, true); e.setUint16(10, items.length, true); e.setUint32(12, cs, true); e.setUint32(16, off, true);
  return new Blob([...parts, ...central, e.buffer], { type: "application/zip" });
}

/** JPEG들을 PDF로. pages: [{w,h,images:[{jpeg:Blob,pw,ph,x,y,w,h}]}] 단위 pt, y는 위에서부터 */
export async function makePdf(pages, title = "") {
  const enc = new TextEncoder(), parts = [], offs = []; let len = 0;
  const put = (x) => { const b = typeof x === "string" ? enc.encode(x) : x; parts.push(b); len += b.size ?? b.byteLength; };
  const obj = (id, ...body) => { offs[id] = len; put(`${id} 0 obj\n`); body.forEach(put); put("\nendobj\n"); };
  const f = (n) => +n.toFixed(3), u = "\ufeff" + title, hex = Array.from({ length: u.length }, (_, i) => u.charCodeAt(i).toString(16).padStart(4, "0")).join("");
  put("%PDF-1.4\n"); put(new Uint8Array([37, 226, 227, 207, 211, 10])); let id = 4; const kids = [];
  for (const p of pages) {
    const pid = id++, cid = id++, names = []; let ops = ""; kids.push(pid);
    for (const im of p.images) { const iid = id++; names.push(`/I${iid} ${iid} 0 R`); ops += `q ${f(im.w)} 0 0 ${f(im.h)} ${f(im.x)} ${f(p.h - im.y - im.h)} cm /I${iid} Do Q\n`; obj(iid, `<</Type/XObject/Subtype/Image/Width ${im.pw}/Height ${im.ph}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${im.jpeg.size}>>\nstream\n`, im.jpeg, "\nendstream"); }
    obj(cid, `<</Length ${ops.length}>>\nstream\n${ops}endstream`);
    obj(pid, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${f(p.w)} ${f(p.h)}]/Contents ${cid} 0 R/Resources<</XObject<<${names.join(" ")}>>>>>>`);
  }
  obj(1, "<</Type/Catalog/Pages 2 0 R>>"); obj(2, `<</Type/Pages/Count ${kids.length}/Kids[${kids.map((k) => k + " 0 R").join(" ")}]>>`); obj(3, `<</Title<${hex}>/Producer(funnyfunny.cloud)>>`);
  const xref = len; put(`xref\n0 ${id}\n0000000000 65535 f \n`); for (let i = 1; i < id; i++) put(String(offs[i]).padStart(10, "0") + " 00000 n \n");
  put(`trailer\n<</Size ${id}/Root 1 0 R/Info 3 0 R>>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(parts, { type: "application/pdf" });
}

export const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
export const free = (c) => { if (c) { if (c.close) c.close(); else c.width = c.height = 0; } };
export async function encode(c, type, q) {
  const b = await new Promise((r) => c.toBlob(r, type, q));
  if (!b) throw new Error("이미지가 너무 커서 저장하지 못했어요. 크기를 줄여서 다시 해 보세요.");
  if (b.type !== type) throw new Error("이 브라우저는 WebP로 저장하지 못해요. JPG나 PNG를 골라 주세요.");
  return b;
}
export const EXT = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
/** 비트맵을 원하는 크기로 그리기. 많이 줄일 때는 반씩 줄여 또렷하게 */
export function draw(src, w, h, bg) {
  let s = src, sw = src.width, sh = src.height;
  while (sw / w > 2 && sh / h > 2) { const nw = Math.max(w, sw >> 1), nh = Math.max(h, sh >> 1), t = canvas(nw, nh), x = t.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(s, 0, 0, sw, sh, 0, 0, t.width, t.height); if (s !== src) free(s); s = t; sw = t.width; sh = t.height; }
  const c = canvas(w, h), x = c.getContext("2d"); if (bg) { x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); } x.imageSmoothingQuality = "high"; x.drawImage(s, 0, 0, sw, sh, 0, 0, c.width, c.height); if (s !== src) free(s); return c;
}

/** 확장자가 아니라 내용으로 파일 종류를 본다 */
export async function sniff(f) {
  const b = new Uint8Array(await f.slice(0, 32).arrayBuffer()), s = String.fromCharCode(...b);
  if (b[0] === 0xff && b[1] === 0xd8) return "image/jpeg"; if (s.startsWith("\x89PNG")) return "image/png"; if (s.startsWith("GIF8")) return "image/gif";
  if (s.startsWith("RIFF") && s.slice(8, 12) === "WEBP") return "image/webp"; if (s.startsWith("BM")) return "image/bmp"; if (s.startsWith("%PDF")) return "application/pdf";
  if (s.slice(4, 8) === "ftyp") { const h = s.slice(8, 32); if (/avi[fs]/.test(h)) return "image/avif"; if (/hei[cxms]|hev[cx]|mif1|msf1/.test(h)) return "image/heic"; if (/qt {2}/.test(h)) return "video/quicktime"; return "video/mp4"; }
  if (s.startsWith("PK\x03\x04")) return "application/zip"; if (s.startsWith("\xd0\xcf\x11\xe0")) return "application/x-ole"; if (/^\s*(<\?xml|<svg)/.test(s.replace(/^\xef\xbb\xbf/, ""))) return "image/svg+xml"; if (s.startsWith("ID3")) return "audio/mpeg";
  return "";
}
let hw, hid = 0; const waits = new Map();
function heic(buf) {
  if (!hw) { hw = new Worker("/tools/heic/worker.js?v=156cd971", { type: "module" }); hw.onerror = () => { waits.forEach(([, no]) => no(new Error("HEIC를 여는 중에 문제가 생겼어요. 새로고침한 뒤 다시 해 보세요."))); waits.clear(); hw.terminate(); hw = null; }; hw.onmessage = ({ data }) => { const w = waits.get(data.id); waits.delete(data.id); data.error ? w?.[1](new Error(data.error)) : w?.[0](data); }; }
  return new Promise((ok, no) => { const id = ++hid; waits.set(id, [ok, no]); hw.postMessage({ id, buf }, [buf]); });
}
/** 어떤 이미지든 비트맵으로. HEIC는 브라우저가 못 열면 워커에서 푼다 */
export async function openImage(file) {
  if (file.size > MAX_FILE) throw new Error(`파일 하나가 ${bytes(MAX_FILE)}를 넘어서 열 수 없어요.`);
  if (!file.size) throw new Error("내용이 비어 있는 파일이에요.");
  const type = await sniff(file);
  if (type === "image/heic") { try { return await createImageBitmap(file); } catch {} const d = await heic(await file.arrayBuffer()); return createImageBitmap(new ImageData(new Uint8ClampedArray(d.rgba), d.w, d.h)); }
  if (type && !type.startsWith("image/")) throw new Error("사진 파일이 아니에요. JPG, PNG, WebP, HEIC 파일을 넣어 주세요.");
  if (type !== "image/svg+xml") try { return await createImageBitmap(file); } catch { throw new Error("사진을 열 수 없어요. 파일이 손상됐거나 이 브라우저가 모르는 형식이에요."); }
  const u = URL.createObjectURL(new Blob([file], { type })); try { const i = new Image(); i.src = u; await i.decode(); const w = i.naturalWidth || 1000, h = i.naturalHeight || 1000, k = Math.max(1, Math.min(4, 1600 / Math.max(w, h))); const c = canvas(w * k, h * k); c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); return c; } catch { throw new Error("SVG를 열 수 없어요. 내용이 잘못됐을 수 있어요."); } finally { URL.revokeObjectURL(u); }
}
export async function thumb(bmp, size = 240) { const k = Math.min(1, size / Math.max(bmp.width, bmp.height)), c = draw(bmp, bmp.width * k, bmp.height * k, "#fff"); const b = await encode(c, "image/jpeg", .8); free(c); return URL.createObjectURL(b); }

/* ---------- EXIF ---------- */
const T = { 0x010f: "make", 0x0110: "model", 0x0112: "orientation", 0x0132: "modified", 0x9003: "date", 0x9011: "zone", 0x829a: "exposure", 0x829d: "fnumber", 0x8827: "iso", 0x920a: "focal", 0xa434: "lens" };
function tiff(u8) {
  const v = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), le = v.getUint16(0) === 0x4949, u16 = (o) => v.getUint16(o, le), u32 = (o) => v.getUint32(o, le), size = [0, 1, 1, 2, 4, 8, 1, 1, 2, 4, 8], out = {};
  const read = (o) => { const t = u16(o + 2), n = u32(o + 4), at = (size[t] || 1) * n > 4 ? u32(o + 8) : o + 8; if (t === 2) return new TextDecoder().decode(u8.subarray(at, at + n)).replace(/\0.*$/s, "").trim(); if (n > 16) return null; const a = Array.from({ length: n }, (_, i) => t === 3 ? u16(at + i * 2) : t === 4 ? u32(at + i * 4) : t === 5 ? u32(at + i * 8) / (u32(at + i * 8 + 4) || 1) : u8[at + i]); return n === 1 ? a[0] : a; };
  const ifd = (o, gps) => { const n = u16(o); for (let i = 0; i < n; i++) { const e = o + 2 + i * 12, tag = u16(e); if (gps) { if (tag <= 4) gps[tag] = read(e); } else if (tag === 0x8769) ifd(u32(e + 8)); else if (tag === 0x8825) { const g = {}; ifd(u32(e + 8), g); const d = (a, r) => Array.isArray(a) ? (a[0] + a[1] / 60 + a[2] / 3600) * (/[SW]/.test(r) ? -1 : 1) : null, la = d(g[2], g[1]), lo = d(g[4], g[3]); if (la != null && lo != null && (la || lo)) out.gps = [la, lo]; } else if (T[tag]) out[T[tag]] = read(e); } };
  ifd(u32(4)); return out;
}
/** 사진 안에 들어 있는 촬영 정보. 없으면 {} */
export async function readExif(file) {
  try {
    const type = await sniff(file), u8 = new Uint8Array(await file.slice(0, 4 * 1048576).arrayBuffer()), v = new DataView(u8.buffer);
    if (type === "image/jpeg") for (let o = 2; o < u8.length - 4 && u8[o] === 0xff && u8[o + 1] !== 0xda; o += 2 + v.getUint16(o + 2)) if (u8[o + 1] === 0xe1 && String.fromCharCode(...u8.subarray(o + 4, o + 8)) === "Exif") return tiff(u8.subarray(o + 10, o + 2 + v.getUint16(o + 2)));
    if (type === "image/webp" || type === "image/png") { const png = type === "image/png"; for (let o = png ? 8 : 12; o < u8.length - 8;) { const n = v.getUint32(png ? o : o + 4, !png), name = String.fromCharCode(...u8.subarray(png ? o + 4 : o, png ? o + 8 : o + 4)), d = o + 8; if (/exif/i.test(name)) { const x = u8.subarray(d, d + n); return tiff(x[0] === 69 ? x.subarray(6) : x); } o += png ? n + 12 : 8 + n + (n & 1); } }
    if (type === "image/heic") {
      const box = (s, e, f) => { while (s < e - 8) { let n = v.getUint32(s), h = 8; const t = String.fromCharCode(...u8.subarray(s + 4, s + 8)); if (n === 1) { n = Number(v.getBigUint64(s + 8)); h = 16; } if (!n) n = e - s; f(t, s + h, Math.min(e, s + n)); s += n; } }; let id, loc;
      box(0, u8.length, (t, s, e) => t === "meta" && box(s + 4, e, (t, s, e) => {
        if (t === "iinf") box(s + (u8[s] ? 8 : 6), e, (t, s) => { if (t !== "infe") return; const big = u8[s] === 3, i = big ? v.getUint32(s + 4) : v.getUint16(s + 4), k = s + (big ? 10 : 8); if (String.fromCharCode(...u8.subarray(k, k + 4)) === "Exif") id = i; });
        if (t === "iloc") loc = s;
      }));
      if (id != null && loc != null) {
        const ver = u8[loc], a = u8[loc + 4], b = u8[loc + 5], os = a >> 4, ls = a & 15, bs = b >> 4, is = ver ? b & 15 : 0; let o = loc + 6; const num = (n) => { let r = 0; for (let i = 0; i < n; i++) r = r * 256 + u8[o++]; return r; };
        const cnt = num(ver === 2 ? 4 : 2); for (let i = 0; i < cnt; i++) { const it = num(ver === 2 ? 4 : 2), method = ver ? num(2) & 15 : 0; o += 2; const base = num(bs), ex = num(2); for (let j = 0; j < ex; j++) { o += is; const at = base + num(os), n = num(ls); if (it === id && !method) { const d = new Uint8Array(await file.slice(at, at + n).arrayBuffer()), skip = new DataView(d.buffer).getUint32(0) + 4; return tiff(d.subarray(skip)); } } }
      }
    }
  } catch {} return {};
}
/** JPEG에 촬영 날짜와 기종만 새로 써 넣는다. 위치는 넣지 않는다 */
export async function stampJpeg(blob, x) {
  const when = /^\d{4}:\d\d:\d\d \d\d:\d\d:\d\d$/.test(x.date || x.modified || "") ? x.date || x.modified : null, a0 = [[0x010f, x.make], [0x0110, x.model], [0x0132, when]].filter((e) => e[1]), a1 = [[0x9003, when], [0x9011, /^[+-]\d\d:\d\d$/.test(x.zone || "") ? x.zone : null]].filter((e) => e[1]);
  if (!a0.length) return blob;
  const enc = new TextEncoder(), i0 = 8, n0 = a0.length + (a1.length ? 1 : 0), i1 = i0 + 2 + n0 * 12 + 4, n1 = a1.length; let data = i1 + (n1 ? 2 + n1 * 12 + 4 : 0);
  const strs = [...a0, ...a1].map((e) => enc.encode(String(e[1]) + "\0")), total = data + strs.reduce((s, b) => s + (b.length > 4 ? b.length + (b.length & 1) : 0), 0), u = new Uint8Array(total), v = new DataView(u.buffer); u.set([77, 77, 0, 42, 0, 0, 0, 8]);
  let k = 0; const w = (o, list, extra) => { v.setUint16(o, list.length + extra); o += 2; for (const [tag] of list) { const b = strs[k++]; v.setUint16(o, tag); v.setUint16(o + 2, 2); v.setUint32(o + 4, b.length); if (b.length > 4) { v.setUint32(o + 8, data); u.set(b, data); data += b.length + (b.length & 1); } else u.set(b, o + 8); o += 12; } return o; };
  const o = w(i0, a0, n1 ? 1 : 0); if (n1) { v.setUint16(o, 0x8769); v.setUint16(o + 2, 4); v.setUint32(o + 4, 1); v.setUint32(o + 8, i1); w(i1, a1, 0); }
  const h = new Uint8Array([255, 0xe1, 0, 0, 69, 120, 105, 102, 0, 0]); new DataView(h.buffer).setUint16(2, total + 8);
  return new Blob([new Uint8Array([255, 216]), h, u, blob.slice(2)], { type: "image/jpeg" });
}
export const niceDate = (d) => { const m = /^(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d)/.exec(d || ""); return m ? `${m[1]}년 ${+m[2]}월 ${+m[3]}일 ${m[4]}:${m[5]}` : ""; };

/** 써 보기용 그림. 바다와 해, 잔물결 */
export async function samplePhoto(name = "예시 사진.jpg", w = 3000, h = 2250, type = "image/jpeg", hue = 0) {
  const c = canvas(w, h), x = c.getContext("2d"); let seed = 7 + hue; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  x.fillStyle = ["#bfe6f5", "#ffd9a0", "#cfeedd"][hue % 3]; x.fillRect(0, 0, w, h); x.fillStyle = "#ffb81c"; x.beginPath(); x.arc(w * (.68 - hue * .15), h * .3, h * .13, 0, 7); x.fill();
  x.fillStyle = "#17384a"; x.beginPath(); x.moveTo(0, h * .56); for (let i = 0; i <= 40; i++) x.lineTo(w * i / 40, h * (.5 - .14 * Math.sin(i / 5 + hue) * Math.sin(i / 13))); x.lineTo(w, h * .6); x.lineTo(0, h * .6); x.fill(); x.fillStyle = "#2aa9e0"; x.fillRect(0, h * .56, w, h * .44);
  for (let i = 0; i < 2600; i++) { const y = h * (.56 + r() * .44), s = (y / h - .5) * w * .12; x.fillStyle = `rgba(${r() > .5 ? "255,255,255" : "14,34,48"},${.08 + r() * .3})`; x.fillRect(r() * w, y, s * r(), 2 + s * .05); }
  x.fillStyle = "#ff4b33"; x.beginPath(); x.moveTo(w * .22, h * .78); x.lineTo(w * .46, h * .78); x.lineTo(w * .41, h * .86); x.lineTo(w * .27, h * .86); x.fill(); x.fillStyle = "#fffdf6"; x.beginPath(); x.moveTo(w * .34, h * .46); x.lineTo(w * .34, h * .76); x.lineTo(w * .45, h * .76); x.fill();
  const b = await encode(c, type, .95); free(c); return new File([b], name, { type });
}

/** 여러 파일을 차례로 처리하는 목록. work(item)이 {blob,name,note?}를 돌려준다 */
export function queue({ list, work, change: tell, pick, max = 100 }) {
  const change = () => { const e = $("#empty"); if (e) e.hidden = items.length > 0; tell?.(); };
  let items = [], gen = 0, busy = false, id = 0, sel = null;
  const drop = (it) => { if (it.thumb) URL.revokeObjectURL(it.thumb); it.thumb = null; it.result = null; };
  const api = {
    get items() { return items; }, get done() { return items.filter((i) => i.result?.blob); }, get busy() { return items.some((i) => i.state === "wait" || i.state === "work"); }, get sel() { return sel; },
    add(files) { const room = max - items.length; if (files.length > room) toast(`한 번에 ${max}개까지 할 수 있어요. 앞에서부터 ${Math.max(0, room)}개만 넣었어요.`); for (const file of files.slice(0, Math.max(0, room))) { const it = { id: ++id, file, state: "wait" }; it.row = el("li", { class: "fi" }); items.push(it); list.append(it.row); paint(it); } run(); change(); },
    remove(it) { drop(it); it.row.remove(); items = items.filter((x) => x !== it); if (sel === it) api.select(items.find((x) => x.result)); change(); },
    clear() { gen++; items.forEach((i) => { drop(i); i.row.remove(); }); items = []; sel = null; change(); pick?.(null); },
    redo() { gen++; items.forEach((i) => { i.result = null; i.state = "wait"; paint(i); }); run(); change(); },
    select(it) { sel = it || null; items.forEach((i) => i.row.classList.toggle("on", !!pick && i === sel)); pick?.(sel); },
  };
  function paint(it) {
    const r = it.result, before = it.file.size, after = r?.blob?.size, cut = after ? Math.round((1 - after / before) * 100) : 0;
    const line = it.state === "wait" ? "차례를 기다려요" : it.state === "work" ? "처리하고 있어요" : it.state === "error" ? it.error : null;
    const body = [el("strong", { class: "nm" }, r?.name || it.file.name), line ? el("span", { class: it.state === "error" ? "bad" : "st" }, line) : after ? el("span", { class: "sz" }, `${bytes(before)} → `, el("b", {}, bytes(after)), cut ? ` (${cut > 0 ? cut + "% 줄어듦" : -cut + "% 늘어남"})` : "") : null, r?.note ? el("small", {}, r.note) : null];
    const pic = it.thumb ? el("img", { src: it.thumb, alt: "" }) : el("span", { class: "ph", "aria-hidden": "true" }, it.state === "error" ? "!" : ext(it.file.name).slice(0, 4).toUpperCase() || "파일");
    it.row.className = `fi ${it.state}${pick && sel === it ? " on" : ""}`; it.row.setAttribute("aria-busy", it.state === "work");
    it.row.replaceChildren(pick && it.thumb ? el("button", { type: "button", class: "pic", "aria-label": `${it.file.name} 크게 보기`, onclick: () => api.select(it) }, pic) : el("span", { class: "pic" }, pic), el("div", { class: "tx" }, ...body.filter(Boolean)),
      el("div", { class: "ac" }, r?.blob ? el("button", { type: "button", class: "btn", onclick: () => save(r.blob, r.name), "aria-label": `${r.name} 저장` }, "저장") : null, el("button", { type: "button", class: "del", onclick: () => api.remove(it), "aria-label": `${it.file.name} 목록에서 빼기` }, "✕")));
  }
  async function run() {
    if (busy) return; busy = true;
    for (let it; (it = items.find((i) => i.state === "wait"));) {
      const g = gen; it.state = "work"; paint(it); change(); await tick();
      try { const r = await work(it); if (g !== gen || !items.includes(it)) { if (!items.includes(it)) drop(it); continue; } it.result = r; it.state = "done"; } catch (e) { if (g !== gen) continue; console.warn(e?.message); it.state = "error"; it.error = errText(e); }
      paint(it); if (it.result?.blob && (!sel || sel === it)) api.select(it); change();
    }
    busy = false; change();
  }
  return api;
}
