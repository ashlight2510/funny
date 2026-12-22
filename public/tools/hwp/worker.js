// 한글 문서를 여는 워커. rhwp(MIT, https://github.com/edwardkim/rhwp)를 쓴다.
import { libModule, libBytes } from "/tools/file/libs.js?v=1240d178";
let ctx, last = ""; const docs = new Map();
globalThis.measureTextWidth = (font, text) => { try { ctx ||= new OffscreenCanvas(8, 8).getContext("2d"); if (font !== last) { ctx.font = font; last = font; } return ctx.measureText(text).width; } catch { const s = +(/([\d.]+)px/.exec(font)?.[1] || 16); return [...text].reduce((w, c) => w + (c > "\u1100" ? s : s * .5), 0); } };
const boot = (() => { let p; return () => p ||= (async () => { const [m, w] = await Promise.all([libModule("rhwp"), libBytes("rhwpWasm")]); await m.default({ module_or_path: w }); return m.HwpDocument; })().catch((e) => { p = null; throw e; }); })();
const run = {
  async open({ id, buf, password }) { const H = await boot(), u = new Uint8Array(buf), d = password == null ? new H(u) : H.openWithPassword(u, password); docs.get(id)?.free(); docs.set(id, d); const n = d.pageCount(), sizes = []; for (let i = 0; i < n; i++) { const p = JSON.parse(d.getPageInfo(i)); sizes.push([p.width, p.height]); } return { pages: n, sizes }; },
  page({ id, no }) { return docs.get(id).renderPageSvg(no); },
  text({ id }) { return JSON.parse(docs.get(id).getTextFileUnicode()).replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n").trim(); },
  hwpx({ id }) { return docs.get(id).exportHwpx(); },
  replace({ id, from, to }) { const d = docs.get(id), r = JSON.parse(d.replaceAll(from, to, true)), n = d.pageCount(), sizes = []; for (let i = 0; i < n; i++) { const p = JSON.parse(d.getPageInfo(i)); sizes.push([p.width, p.height]); } return { count: r.count || 0, pages: n, sizes }; },
  close({ id }) { docs.get(id)?.free(); docs.delete(id); },
};
onmessage = async ({ data }) => { try { postMessage({ no: data.no_, ok: await run[data.do](data) }); } catch (e) { postMessage({ no: data.no_, error: String(e?.message || e), kind: e?.name === "LibError" ? "lib" : "" }); } };
