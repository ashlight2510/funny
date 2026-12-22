#!/usr/bin/env node
// 새 앱으로 합쳐진 옛 주소. 옛 도구와 옛 가이드 주소에 이동 페이지를 만들고 moved.json 을 남긴다(사이트맵에서 제외).
import fs from "node:fs"; import path from "node:path"; import { ROOT, SITE } from "../kit/shell.mjs"; import { merged } from "./merged.mjs";
// 숫자 테스트 300개는 39개 주제가 7~8번씩 되풀이된 페이지였다. 순서는 test-002 부터.
const TEST = "delay-type friend-role office-animal money-quiz health sleep-type health homebody-test melancholy ego office-animal delay-type chat-style burnout-test burnout-test melancholy mental ego fight-style investor-type office-animal office-animal fight-style spending-type spending-type investor-type homebody-test burnout-test delay-type spelling-test delay-type energy burnout-test friend-role friend-role travel-type travel-type fight-style burnout-test".split(" ");
// 숫자 뽑기는 20개 주제가 되풀이됐다. 간식 영화 노래 책 취미 주말 여행지 음료 디저트 운동 드라마 쇼핑 점심 저녁 카페 과일 색상 숫자 요일 계절
const PICK = "dinner-picker watch watch watch hobby weekend travel-type snack dinner-picker dare watch gift dinner-picker dinner-picker snack snack draw lottery-six omen omen".split(" ").map((s) => (/-/.test(s) ? s : `arcade/?box=${s}`)), id = (n) => String(n).padStart(3, "0"), tools = {}, guides = {};
for (let n = 1; n <= 300; n++) tools[`test-${id(n)}`] = guides[`test-${id(n)}-how`] = TEST[(n + 37) % 39];
for (let n = 1; n <= 120; n++) tools[`game-${id(n)}`] = guides[`game-${id(n)}-how`] = PICK[(n - 1) % 20];
Object.assign(tools, merged.tools); Object.assign(guides, merged.guides);
const stub = (to, what) => { const u = `${SITE}/tools/${to}${to.includes("?") ? "" : "/"}`; return `<!DOCTYPE html>
<html lang="ko" data-ff-renewed="1"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><title>새 주소로 옮겼어요 | FunnyFunny Cloud</title><meta name="description" content="더 재미있게 새로 만든 ${what}로 이동합니다." /><meta name="robots" content="noindex,follow" /><meta property="og:title" content="새 주소로 옮겼어요" /><meta property="og:url" content="${u}" /><link rel="canonical" href="${u}" /><meta http-equiv="refresh" content="0;url=${u}" /></head><body><p><a href="${u}">새로 만든 페이지로 가기</a></p></body></html>
`; };
const has = (s) => fs.existsSync(path.join(ROOT, "public/tools", s.split("/")[0], "index.html"));
// 옛 뽑기 7개는 유령상사 털기의 가짜 서버로 쓴다. 이동 페이지로 덮지 않되, 목록과 사이트맵에서는 계속 뺀다.
const DECOY = new Set("random-date random-line word-random random-hex random-first random-pair emoji-random".split(" "));
for (const [dir, map] of [["tools", tools], ["guide", guides]]) for (const [from, to] of Object.entries(map)) { if (dir === "tools" && DECOY.has(from)) continue; if (!has(to)) throw Error(`${from} → ${to}: 갈 곳이 없음`); if (tools[to]) throw Error(`${from} → ${to}: 두 번 이동`); const d = path.join(ROOT, "public", dir, from); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, "index.html"), stub(to, "페이지")); }
// 새로 만든 앱에 남은 옛 하위 페이지(faq, 소개, 영어판 등)는 새 앱으로 넘긴다.
const SPECIAL = { "day/widget.html": "day/embed.html", "day/widget-guide.html": "day/embed.html" }, walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)])), base = path.join(ROOT, "public/tools"); let left = 0;
for (const m of fs.readdirSync(path.join(ROOT, "scripts/hub/meta"))) for (const slug of Object.keys(JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/hub/meta", m), "utf8")))) for (const f of walk(path.join(base, slug))) {
  const rel = path.relative(base, f); if (!f.endsWith(".html") || rel === `${slug}/index.html`) continue;
  const t = fs.readFileSync(f, "utf8"); if (t.slice(0, 300).includes("data-ff-renewed") || t.includes('http-equiv="refresh"')) continue;
  const to = SPECIAL[rel]; fs.writeFileSync(f, to ? stub(to, "페이지").replaceAll(`${to}/`, to) : stub(slug, "페이지")); left++;
}
console.log("old subpages", left);
fs.writeFileSync(path.join(ROOT, "scripts/hub/moved.json"), JSON.stringify({ tools, guides }, null, 1) + "\n"); console.log("moved", Object.keys(tools).length, "tools,", Object.keys(guides).length, "guides");
