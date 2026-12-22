// 소리·영상 도구가 함께 쓰는 생성 도우미
import fs from "node:fs"; import path from "node:path";
import { ROOT, SITE } from "../kit/shell.mjs"; import { stamp } from "./file.mjs";
export { build, drop, seg, section, empty, IMG, stamp } from "./file.mjs";
stamp("/tools/audio/core.js");
export const AUDIO = "audio/*,video/*,.mp3,.wav,.m4a,.aac,.flac,.ogg,.opus,.aif,.aiff,.mp4,.mov,.webm";
export const sel = (id, label, opts, on) => `<div class="f"><label for="${id}">${label}</label><select id="${id}">${opts.map(([v, t]) => `<option value="${v}"${v === on ? " selected" : ""}>${t}</option>`).join("")}</select></div>`;
/** 옛 하위 페이지를 앱 첫 화면으로 보낸다 */
export function redirect(slug, files) { for (const f of files) { const p = path.join(ROOT, "public/tools", slug, f); if (!fs.existsSync(p)) throw new Error("없는 파일: " + p); fs.writeFileSync(p, `<!DOCTYPE html><html lang="ko" data-ff-renewed="1"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>페이지 이동 | FunnyFunny Cloud</title><meta name="robots" content="noindex"><link rel="canonical" href="${SITE}/tools/${slug}/"><meta http-equiv="refresh" content="0;url=/tools/${slug}/"></head><body><p><a href="/tools/${slug}/">새 페이지로 이동하기</a></p></body></html>\n`); } }
/** 소리 도구 공통 모양 */
export const CSS = `.k{padding-top:24px}.k .lede{margin-bottom:18px}.k .btn.on{background:var(--ink);color:var(--paper)}.k .btn.sm{min-height:44px;font-size:16px;padding:6px 14px}.k .chips{display:flex;flex-wrap:wrap;gap:8px}.k .chips .btn{flex:1 1 auto}.k .fname{margin:0;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.k .big{overflow-wrap:normal}.k #toast{margin:0;min-height:0}.k #toast:not(:empty){position:fixed;z-index:20;left:50%;bottom:18px;transform:translateX(-50%);width:max-content;max-width:calc(100vw - 32px);padding:12px 18px;border-radius:10px;background:var(--ink);color:var(--paper);border:2px solid var(--sun);font-size:15px}`;
