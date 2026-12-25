#!/usr/bin/env node
// 배포 전 점검: 모든 앱의 광고 단위, 통계, 제목, 공유 그림, 내부 링크. 하나라도 틀리면 실패한다. node scripts/hub/check.mjs
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const PUB = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../public"), CLIENT = "ca-pub-1204894220949193", DISPLAY = "5145068706", GATED = new Set(["ghost-server"]); // 시작을 누른 뒤에 광고를 부르는 앱
const { items } = JSON.parse(fs.readFileSync(path.join(PUB, "../app/lib/shelves.json"), "utf8")), bad = [], titles = {}; let links = 0; const read = (...p) => fs.readFileSync(path.join(PUB, ...p), "utf8"), has = (...p) => fs.existsSync(path.join(PUB, ...p));
for (const s of Object.keys(items)) {
  const h = read("tools", s, "index.html"), no = (m) => bad.push(`${s}: ${m}`), ins = h.match(/<ins\b[^>]*class="adsbygoogle"[^>]*>/g) || [], t = (h.match(/<title>([^<]*)/) || [])[1] || "";
  if (ins.length !== 1) no(`광고 칸 ${ins.length}개`); else if (!ins[0].includes(`data-ad-client="${CLIENT}"`) || !ins[0].includes(`data-ad-slot="${DISPLAY}"`) || !ins[0].includes('data-ad-format="auto"')) no("광고 단위가 디스플레이용이 아님");
  if (GATED.has(s) === /<script[^>]*src="[^"]*adsbygoogle\.js/.test(h)) no("광고 스크립트"); if (/adsbygoogle\.js\?client/.test(h) && !/collapsed-bottom/.test(h)) no("화면을 덮는 큰 하단 광고를 막는 data-overlays 없음"); if (!h.includes("/assets/stats.js")) no("통계 없음"); if (!h.includes("/assets/share.js") || h.indexOf("/assets/share.js") > h.indexOf('<script type="module"')) no("공유 창 없음"); if (!h.includes('id="ff-rd"') || !h.includes('classList.add("rd")')) no("화면 밀림 막기 없음"); if (!h.includes('property="og:image"')) no("공유 그림 없음"); if (((h.match(/name="description" content="([^"]*)/) || [])[1] || "").length < 50) no("설명이 짧음"); if (!h.includes(`rel="canonical" href="https://funnyfunny.cloud/tools/`)) no("대표 주소 없음");
  if (titles[t]) no(`제목이 ${titles[t]}와 같음`); titles[t] = s;
  for (const m of h.matchAll(/href="(?:https:\/\/funnyfunny\.cloud)?\/tools\/([a-z0-9-]+)\/?(?:[?#][^"]*)?"/g)) { links++; if (!has("tools", m[1], "index.html")) no(`없는 앱 링크 ${m[1]}`); else if (read("tools", m[1], "index.html").includes('http-equiv="refresh"')) no(`이동 페이지 링크 ${m[1]}`); }
  for (const m of h.matchAll(/(?:src|href)="(\/(?:assets|tools)\/[^"?#]+\.[a-z0-9]+)/g)) if (!has(m[1])) no(`파일 없음 ${m[1]}`);
}
for (const s of fs.readdirSync(path.join(PUB, "tools"))) { if (!has("tools", s, "index.html")) continue; const h = read("tools", s, "index.html"); if (h.includes("data-decoy") && (/adsbygoogle/.test(h) || !h.includes("noindex"))) bad.push(`${s}: 미끼 서버에는 광고를 넣지 않고 noindex 여야 함`); }
// 영어판: 광고, 통계, 짝이 되는 한국어 주소, 한글이 남지 않았는지
const EN = JSON.parse(fs.readFileSync(path.join(PUB, "../app/lib/enPages.json"), "utf8"));
for (const s of EN) {
  const n = `en/${s}`, no = (m) => bad.push(`${n}: ${m}`); if (!has("en", s, "index.html")) { no("파일 없음"); continue; } const h = read("en", s, "index.html"), url = `https://funnyfunny.cloud/en/${s ? s + "/" : ""}`, t = (h.match(/<title>([^<]*)/) || [])[1] || "";
  if ((h.match(/<ins\b[^>]*class="adsbygoogle"/g) || []).length !== 1 || !h.includes(`data-ad-slot="${DISPLAY}"`) || !h.includes("collapsed-bottom")) no("광고"); if (!h.includes("/assets/stats.js") || !h.includes("/assets/share.js")) no("통계나 공유 없음"); if (!h.includes('<html lang="en"') || !h.includes(`rel="canonical" href="${url}"`)) no("언어나 대표 주소");
  if (titles[t]) no(`제목이 ${titles[t]}와 같음`); titles[t] = n; if (/[가-힣]/.test(h.replace(/<!--[\s\S]*?-->/g, "").replace(/한국어/g, ""))) no("한글이 남아 있음");
  for (const m of h.matchAll(/hreflang="ko" href="https:\/\/funnyfunny\.cloud(\/[^"]*)"/g)) if (m[1] !== "/" && !read(m[1], "index.html").includes(`hreflang="en" href="${url}"`)) no("한국어 쪽에서 이어지지 않음");
  for (const m of h.matchAll(/(?:src|href|content)="(?:https:\/\/funnyfunny\.cloud)?(\/(?:assets\/[^"?#]+\.[a-z0-9]+|en\/[a-z-]*))/g)) if (!has(m[1])) no(`없는 주소 ${m[1]}`);
}
console.log(`영어판 ${EN.length}쪽`);
// 읽을거리: 광고 하나, 통계, 공유, 대표 주소, 링크
const READ = JSON.parse(fs.readFileSync(path.join(PUB, "../app/lib/readPages.json"), "utf8"));
for (const { slug: s } of READ) {
  const n = `read/${s}`, no = (m) => bad.push(`${n}: ${m}`); if (!has("read", s, "index.html")) { no("파일 없음"); continue; } const h = read("read", s, "index.html"), t = (h.match(/<title>([^<]*)/) || [])[1] || "";
  if ((h.match(/<ins\b[^>]*class="adsbygoogle"/g) || []).length !== 1 || !h.includes(`data-ad-slot="${DISPLAY}"`) || !h.includes("collapsed-bottom")) no("광고"); if (!h.includes("/assets/stats.js") || !h.includes("/assets/share.js")) no("통계나 공유 없음"); if (!h.includes(`rel="canonical" href="https://funnyfunny.cloud/read/${s}/"`)) no("대표 주소"); if (titles[t]) no(`제목이 ${titles[t]}와 같음`); titles[t] = n;
  for (const m of h.matchAll(/href="\/tools\/([a-z0-9-]+)\//g)) if (!items[m[1]]) no(`없는 앱 링크 ${m[1]}`);
  for (const m of h.matchAll(/(?:src|href|content)="(?:https:\/\/funnyfunny\.cloud)?(\/assets\/[^"?#]+\.[a-z0-9]+)/g)) if (!has(m[1])) no(`파일 없음 ${m[1]}`);
}
console.log(`읽을거리 ${READ.length}쪽`);
console.log(`앱 ${Object.keys(items).length}개, 링크 ${links}개`); if (bad.length) { console.error(bad.join("\n")); process.exit(1); } console.log("모두 통과");
