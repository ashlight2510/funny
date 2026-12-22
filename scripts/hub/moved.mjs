#!/usr/bin/env node
// 새 앱으로 합쳐진 옛 주소. 옛 도구와 옛 가이드 주소에 이동 페이지를 만들고 moved.json 을 남긴다(사이트맵에서 제외).
import fs from "node:fs"; import path from "node:path"; import { ROOT, SITE } from "../kit/shell.mjs"; import { merged } from "./merged.mjs";
// 숫자 테스트 300개는 39개 주제가 7~8번씩 되풀이된 페이지였다. 순서는 test-002 부터.
const TEST = "delay-type friend-role office-animal money-quiz health sleep-type health homebody-test melancholy ego office-animal delay-type chat-style burnout-test burnout-test melancholy mental ego fight-style investor-type office-animal office-animal fight-style spending-type spending-type investor-type homebody-test burnout-test delay-type spelling-test delay-type energy burnout-test friend-role friend-role travel-type travel-type fight-style burnout-test".split(" ");
// 숫자 뽑기는 20개 주제가 되풀이됐다. 간식 영화 노래 책 취미 주말 여행지 음료 디저트 운동 드라마 쇼핑 점심 저녁 카페 과일 색상 숫자 요일 계절
const EAT = new Set([1, 9, 13, 14]), id = (n) => String(n).padStart(3, "0"), tools = {}, guides = {};
for (let n = 1; n <= 300; n++) tools[`test-${id(n)}`] = guides[`test-${id(n)}-how`] = TEST[(n + 37) % 39];
for (let n = 1; n <= 120; n++) { const k = (n - 1) % 20 + 1, to = EAT.has(k) ? "dinner-picker" : k === 7 ? "travel-type" : `arcade/?m=game-${id(k)}`; if (n > 20 || !to.startsWith("arcade")) tools[`game-${id(n)}`] = to; guides[`game-${id(n)}-how`] = to; }
Object.assign(tools, merged.tools); Object.assign(guides, merged.guides);
const stub = (to, what) => { const u = `${SITE}/tools/${to}${to.includes("?") ? "" : "/"}`; return `<!DOCTYPE html>
<html lang="ko" data-ff-renewed="1"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><title>새 주소로 옮겼어요 | FunnyFunny Cloud</title><meta name="description" content="더 재미있게 새로 만든 ${what}로 이동합니다." /><meta name="robots" content="noindex,follow" /><meta property="og:title" content="새 주소로 옮겼어요" /><meta property="og:url" content="${u}" /><link rel="canonical" href="${u}" /><meta http-equiv="refresh" content="0;url=${u}" /></head><body><p><a href="${u}">새로 만든 페이지로 가기</a></p></body></html>
`; };
const has = (s) => fs.existsSync(path.join(ROOT, "public/tools", s.split("/")[0], "index.html"));
for (const [dir, map] of [["tools", tools], ["guide", guides]]) for (const [from, to] of Object.entries(map)) { if (!has(to)) throw Error(`${from} → ${to}: 갈 곳이 없음`); if (tools[to]) throw Error(`${from} → ${to}: 두 번 이동`); const d = path.join(ROOT, "public", dir, from); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, "index.html"), stub(to, "페이지")); }
fs.writeFileSync(path.join(ROOT, "scripts/hub/moved.json"), JSON.stringify({ tools, guides }, null, 1) + "\n"); console.log("moved", Object.keys(tools).length, "tools,", Object.keys(guides).length, "guides");
