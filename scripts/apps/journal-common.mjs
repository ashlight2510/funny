// 기록·마음 앱 10개(dream todo happy emote mood mind sleep maldives soul pick)가 함께 쓰는 조각
import fs from "node:fs"; import path from "node:path";
import { page, write, ver, AD, nextList, faqList, ROOT } from "../kit/shell.mjs"; import { SAVE, PACK, HELP, HELPCSS, HOLD, redirects } from "./testb-common.mjs";
export { AD, nextList, faqList, redirects, HELPCSS };
const BASE = `.k .chips{display:flex;flex-wrap:wrap;gap:7px}.k .chips button{min-height:44px;padding:5px 13px;border:1.5px solid var(--ink);border-radius:9px;background:var(--paper-2);font:400 16px/1.3 var(--font-play);color:var(--ink);cursor:pointer;touch-action:manipulation}.k .chips button:hover{background:#ffeebd}.k .chips button[aria-pressed=true]{background:var(--ink);color:var(--paper)}
.k h1{margin-bottom:4px}.k .lede{margin-bottom:14px}.k .toast:not(:empty){position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:50;width:max-content;max-width:calc(100vw - 32px);margin:0;padding:11px 18px;border-radius:10px;background:var(--ink);color:var(--paper);font-size:15px}.k .more summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font:400 17px var(--font-play)}.k .more summary::before{content:"＋";margin-right:7px;font-weight:700}.k .more[open] summary::before{content:"－"}
.k button:focus-visible,.k a:focus-visible,.k [tabindex]:focus-visible,.k summary:focus-visible{outline:3px solid var(--coral);outline-offset:2px}.k .mini{display:inline-grid;place-items:center;min-width:44px;min-height:44px;padding:4px 10px;border:0;background:none;color:var(--ink);font:400 16px var(--font-play);cursor:pointer;border-radius:8px}.k .mini:hover{background:rgba(14,34,48,.08)}
.k dialog.sheet{border:2px solid var(--ink);border-radius:16px;background:var(--paper-2);color:var(--ink);padding:22px 20px;width:min(480px,calc(100vw - 24px));max-height:88vh;overflow:auto}.k dialog.sheet::backdrop{background:rgba(14,34,48,.6)}`;
/** 브라우저에서 돌 함수를 그대로 적는다. D = data, 키트 함수와 savePic, pack, hold, fill, help 를 쓸 수 있다. */
export const mod = (fn, data = {}) => `<script type="module">
import { $, $$, el, share, copy, toast, store, today, calm } from "${ver("/assets/kit/kit.js")}";
const D = ${JSON.stringify(data).replace(/</g, "\\u003c")};
${SAVE}
${PACK}
${HOLD}
const help = () => ${HELP};
(${fn})();
</script>`;
export function build(o, css, fn, data) {
  const og = `/tools/${o.slug}/og.jpg`, image = fs.existsSync(path.join(ROOT, "public", og)) ? og : undefined;
  write(o.slug, page({ cat: "LifestyleApplication", image, ...o, head: `<style>\n${BASE}\n${HELPCSS}\n${css}\n</style>`, script: mod(fn, data) })); console.log("built", o.slug);
}
