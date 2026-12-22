// 글자 인식 엔진. 이미지 번역기도 함께 쓴다. 인식은 전부 이 기기의 워커에서 한다.
import { canvas, free } from "/tools/file/shared.js?v=cdbb9a25";
import { libScript, libUrl, libBytes } from "/tools/file/libs.js?v=1240d178";
const SIMD = (() => { try { return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11])); } catch { return false; } })();
let worker, langNow = "", onStep = () => {};
// tesseract.js 5는 언어 데이터를 직접 넘기면 언어 이름 자리에 데이터를 써서 실패한다(워커의 initialize). 검증한 워커에서 그 한 곳만 바로잡는다.
let wurl; const workerUrl = async () => wurl ||= URL.createObjectURL(new Blob([new TextDecoder().decode(await libBytes("tessWorker")).replace('"string"==typeof t?t:t.data})).join("+")', '"string"==typeof t?t:t.code})).join("+")')], { type: "text/javascript" }));
async function ready(langs) {
  const key = langs.join("+"); if (worker && langNow === key) return worker; onStep("처음이라 인식 프로그램을 내려받고 있어요", 0);
  const [T, wp, cp, ...data] = await Promise.all([libScript("tess", "Tesseract"), workerUrl(), libUrl(SIMD ? "tessSimd" : "tessPlain"), ...langs.map((l) => libBytes(l))]);
  if (worker) await worker.terminate(); worker = null; onStep("글자를 읽을 준비를 하고 있어요", 0);
  let bad; const failed = new Promise((_, no) => { bad = no; }); failed.catch(() => {});
  worker = await Promise.race([failed, T.createWorker(langs.map((code, i) => ({ code, data: new Uint8Array(data[i].slice(0)) })), 1, { workerPath: wp, corePath: cp + "#.js", workerBlobURL: false, cacheMethod: "none", logger: (m) => m.status === "recognizing text" && onStep("글자를 읽고 있어요", m.progress), errorHandler: (e) => { console.warn(String(e)); bad(new Error("글자 인식 프로그램을 시작하지 못했어요. 새로고침한 뒤 다시 해 보세요.")); } })]);
  langNow = key; return worker;
}
/** 작은 글자는 키우고, 어두운 바탕은 뒤집어서 읽기 좋게 만든다 */
function prep(src, r) {
  const long = Math.max(r.w, r.h), k = Math.min(long < 1000 ? 2.5 : long < 1800 ? 1.6 : 1, 3200 / long), c = canvas(r.w * k, r.h * k), x = c.getContext("2d", { willReadFrequently: true });
  x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = "high"; x.drawImage(src, r.x, r.y, r.w, r.h, 0, 0, c.width, c.height);
  const im = x.getImageData(0, 0, c.width, c.height), d = im.data, hist = new Uint32Array(256); for (let i = 0; i < d.length; i += 4) { const g = (d[i] * 77 + d[i + 1] * 150 + d[i + 2] * 29) >> 8; d[i] = g; hist[g]++; }
  const n = d.length / 4; let lo = 0, hi = 255, s = 0, sum = 0; while ((s += hist[lo]) < n * .01 && lo < 254) lo++; s = 0; while ((s += hist[hi]) < n * .01 && hi > lo + 1) hi--; for (let i = 0; i < 256; i++) sum += i * hist[i]; const inv = sum / n < 105;
  for (let i = 0; i < d.length; i += 4) { let g = Math.max(0, Math.min(255, (d[i] - lo) * 255 / (hi - lo))); if (inv) g = 255 - g; d[i] = d[i + 1] = d[i + 2] = g; d[i + 3] = 255; } x.putImageData(im, 0, 0); return { c, k };
}
const CJK = /[\u3040-\u30ff\u3400-\u9fff]/;
/** src: 캔버스나 비트맵. 결과 좌표는 원본 픽셀 기준 */
export async function recognize(src, langs, step = () => {}, region) {
  onStep = step; const w = await ready(langs), r = region || { x: 0, y: 0, w: src.width, h: src.height }, { c, k } = prep(src, r);
  try {
    const { data } = await w.recognize(c); let para = -1; const lines = [];
    for (const b of data.blocks || []) for (const p of b.paragraphs || []) { para++; for (const l of p.lines || []) { let text = l.text.replace(/\s+/g, " ").trim(); if (/jpn|chi/.test(langs[0])) text = text.replace(new RegExp(`(${CJK.source}|[、。！？]) (?=${CJK.source}|[、。！？])`, "g"), "$1"); if (!text || (l.confidence < 25 && text.length < 4) || !/[\p{L}\p{N}]/u.test(text)) continue; lines.push({ text, conf: l.confidence, para, x: r.x + l.bbox.x0 / k, y: r.y + l.bbox.y0 / k, w: (l.bbox.x1 - l.bbox.x0) / k, h: (l.bbox.y1 - l.bbox.y0) / k }); } }
    return lines;
  } finally { free(c); }
}
export const LANGS = { ko: ["kor", "eng"], en: ["eng"], ja: ["jpn"], zh: ["chi_sim"] };
