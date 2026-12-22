// 하루·계절 앱 10개가 함께 쓰는 조각: 옛 주소 이동, 그림 저장, 링크에 글 담기
import fs from "node:fs"; import path from "node:path"; import { ROOT } from "../kit/shell.mjs";
export const redirects = (slug, files) => { for (const f of files) { const p = path.join(ROOT, "public/tools", slug, f); if (!fs.existsSync(p)) continue; fs.writeFileSync(p, `<!DOCTYPE html><html lang="ko" data-ff-renewed="1"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>페이지 이동 | FunnyFunny Cloud</title><meta name="robots" content="noindex"><link rel="canonical" href="https://funnyfunny.cloud/tools/${slug}/"><meta http-equiv="refresh" content="0;url=/tools/${slug}/"></head><body><p><a href="/tools/${slug}/">새 페이지로 이동하기</a></p></body></html>\n`); } };
/** 캔버스 그림을 휴대폰에서는 공유 창으로, 컴퓨터에서는 파일로 저장 */
export const SAVE = `async function savePic(canvas, name, text) {
  const blob = await new Promise((r) => canvas.toBlob(r, "image/png")); if (!blob) return toast("그림을 만들지 못했어요."); const file = new File([blob], name + ".png", { type: "image/png" });
  if (matchMedia("(pointer:coarse)").matches && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], text }); return; } catch (e) { if (e.name === "AbortError") return; } }
  const a = document.createElement("a"), u = URL.createObjectURL(blob); a.href = u; a.download = name + ".png"; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); toast("그림을 저장했어요.");
}
const fontsReady = (s) => Promise.all(['40px "Jua"', '40px "Black Han Sans"'].map((f) => document.fonts.load(f, s))).catch(() => {});`;
export const PACK = `const pack = (o) => { let s = ""; for (const b of new TextEncoder().encode(JSON.stringify(o))) s += String.fromCharCode(b); return btoa(s).replace(/\\+/g, "-").replace(/\\//g, "_").replace(/=+$/, ""); };
const unpack = (s) => { try { return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)))); } catch { return null; } };`;
export const HELP = `el("p", { class: "help" }, "혼자 견디기 버거운 날이면 ", el("a", { href: "tel:109" }, "109"), "(자살예방 상담전화)나 ", el("a", { href: "tel:15770199" }, "1577-0199"), "(정신건강 위기상담전화)에 전화해 보세요. 24시간 이야기를 들어 줘요.")`;
export const HELPCSS = `.k .help{padding:14px 16px;border-radius:12px;background:#d6f3ea;margin:0}.k .help a{white-space:nowrap;color:#8f1f10;font-weight:700}`;
/** 도구 영역은 커지기만 한다. 줄어들면서 아래 광고가 손가락 밑으로 올라오는 일을 막는다. */
export const HOLD = `function hold(e) { let m = 0, w = innerWidth; new ResizeObserver(() => { if (innerWidth !== w) { w = innerWidth; m = 0; e.style.minHeight = ""; } const h = e.offsetHeight; if (h > m) { m = h; e.style.minHeight = h + "px"; } }).observe(e); }
function fill(e, ...k) { e.replaceChildren(...k.flat().filter((x) => x != null && x !== false)); }`;
