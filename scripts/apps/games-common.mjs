// 게임 10종이 함께 쓰는 페이지 틀. 앱별 파일은 {slug}.mjs
import { page, write, nextList, faqList, AD, ver } from "../kit/shell.mjs";
import fs from "node:fs"; import path from "node:path"; import { ROOT } from "../kit/shell.mjs";
export const CSS = `
.k{padding-top:12px}
.gt{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:10px}.gt>.google-auto-placed{flex:0 0 100%;min-width:0;order:-1}.gt h1{flex:1;margin:0;white-space:nowrap;font-size:clamp(24px,6vw,36px)}
.gt button{min-height:44px;padding:6px 12px;border:1.5px solid var(--ink);border-radius:10px;background:var(--paper-2);color:var(--ink);font:400 15px/1.2 var(--font-play);cursor:pointer;white-space:nowrap}.gt button:disabled{opacity:.45;cursor:default}
.gs{position:relative;height:calc(100svh - 172px);min-height:480px;max-height:780px;border:2px solid var(--ink);border-radius:14px;overflow:hidden;background:var(--bg,#cfe9f3);-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;isolation:isolate}
.gs>canvas{position:absolute;inset:0;width:100%!important;height:100%!important;display:block}.gs.on{touch-action:none}
.hud{position:absolute;z-index:2;pointer-events:none;font-family:var(--font-play);color:var(--ink);line-height:1.15}.hud b{display:block;font:800 clamp(26px,7vw,38px)/1 var(--font-latin);font-variant-numeric:tabular-nums}.hud small{font-size:15px}
.hud.l{left:14px;top:12px}.hud.r{right:14px;top:12px;text-align:right}.hud.c{left:50%;top:12px;transform:translateX(-50%);text-align:center}
.call{position:absolute;z-index:3;left:0;right:0;top:27%;text-align:center;pointer-events:none;font:400 clamp(30px,9vw,54px)/1.1 var(--font-display);color:var(--ink);-webkit-text-stroke:6px var(--paper-2);paint-order:stroke fill;opacity:0}.call.go{animation:call .95s ease-out both}
@keyframes call{0%{opacity:0;transform:scale(.6)}18%{opacity:1;transform:scale(1.08)}30%{transform:none}75%{opacity:1}100%{opacity:0;transform:translateY(-16px)}}
#ov{position:absolute;inset:0;z-index:6;display:flex;align-items:flex-end;justify-content:center;padding:12px;pointer-events:none}
.sheet{pointer-events:auto;width:100%;max-width:440px;max-height:100%;overflow:auto;background:var(--paper-2);border:2px solid var(--ink);border-radius:16px;padding:18px;display:grid;gap:10px;text-align:center;animation:up .28s ease-out both}.sheet>*{margin:0!important}.sheet h2{font-size:26px}.sheet p{font-size:16px;line-height:1.5}
@keyframes up{from{opacity:0;transform:translateY(24px)}}
@media(min-width:820px){#ov{align-items:center;justify-content:flex-end;padding:28px}}
.k .btn kbd{font:600 14px var(--font-latin);padding:2px 7px;border:1.5px solid currentColor;border-radius:6px}
.stamps{display:flex;gap:6px;justify-content:center}.stamps span{width:36px;height:36px;display:grid;place-items:center;border:1.5px dashed var(--ink);border-radius:50%;font:600 14px var(--font-latin);color:var(--muted-on-paper)}.stamps .on{background:var(--coral);border:2px solid var(--ink);color:var(--ink);transform:rotate(-8deg)}
#toast:empty{display:none}
.rival{background:var(--sun);border:2px solid var(--ink);border-radius:10px;padding:8px 10px;font-family:var(--font-play)}
.g-note{margin:10px 2px 0!important;font-size:15px;color:var(--muted-on-paper);text-align:center}
.touch{position:absolute;z-index:3;left:12px;right:12px;bottom:12px;display:flex;gap:8px;justify-content:space-between}.touch button{flex:1;min-height:58px;border:2px solid var(--ink);border-radius:14px;background:var(--paper-2);color:var(--ink);font:400 18px/1.1 var(--font-play);touch-action:none;-webkit-user-select:none;user-select:none;cursor:pointer}.touch button:active{background:var(--sun)}
.gs:not([data-state=play]) .touch{display:none}
.gs[data-state=idle] .hud,.sheet p:empty{display:none}
`;
/** o: slug,name,h1,title,desc,css,bg,stage(내용),home(시작 화면),note,after(무대 아래),text[[제목,문단...]],faq,next */
export function game(o) {
  const js = `/tools/${o.slug}/app.js`, og = `/tools/${o.slug}/og.jpg`, has = fs.existsSync(path.join(ROOT, "public", og));
  write(o.slug, page({ slug: o.slug, title: o.title, desc: o.desc, name: o.name, cat: "GameApplication", faq: o.faq, image: has ? og : undefined,
    head: `  <link rel="modulepreload" href="${ver(js)}" />\n  <style>${CSS}${o.css || ""}</style>`,
    body: `<div class="gt"><h1>${o.h1 || o.name}</h1><button type="button" id="mute" aria-pressed="true">소리 켜짐</button>${o.nopause ? "" : `<button type="button" id="pause" disabled>잠깐 멈춤</button>`}</div>
<div class="gs" id="stage" style="--bg:${o.bg || "#cfe9f3"}" data-state="idle">
${o.stage || ""}
<div class="call" id="call" aria-hidden="true"></div>
<div id="ov"></div>
</div>
<template id="home"><div class="sheet">${o.home}</div></template>
${o.note ? `<p class="g-note">${o.note}</p>` : ""}
<p id="toast" class="toast" role="status"></p>
${o.after || ""}
${AD}
${(o.text || []).map(([h, ...ps]) => `<section class="prose"><h2>${h}</h2>${ps.map((p) => (p.startsWith("<") ? p : `<p>${p}</p>`)).join("")}</section>`).join("\n")}
${nextList(o.next)}
${faqList(o.faq)}`,
    script: `<script type="module" src="${ver(js)}"></script>` }));
  console.log("built", o.slug);
}
/** 무대 틀을 쓰지 않는 게임(스도쿠, 화투, 밸런스 등) */
export function plain(o) {
  const js = `/tools/${o.slug}/app.js`, og = `/tools/${o.slug}/og.jpg`, has = fs.existsSync(path.join(ROOT, "public", og));
  write(o.slug, page({ slug: o.slug, title: o.title, desc: o.desc, name: o.name, cat: "GameApplication", faq: o.faq, image: has ? og : undefined, head: `  <link rel="modulepreload" href="${ver(js)}" />\n  <style>${CSS}${o.css || ""}</style>`,
    body: `${o.body}
${AD}
${(o.text || []).map(([h, ...ps]) => `<section class="prose"><h2>${h}</h2>${ps.map((p) => (p.startsWith("<") ? p : `<p>${p}</p>`)).join("")}</section>`).join("\n")}
${nextList(o.next)}
${faqList(o.faq)}`, script: `<script type="module" src="${ver(js)}"></script>` }));
  console.log("built", o.slug);
}
