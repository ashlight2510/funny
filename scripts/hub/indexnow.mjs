#!/usr/bin/env node
// 새로 생기거나 바뀐 페이지를 네이버와 빙에 알린다(IndexNow). 배포가 끝난 뒤 돌린다.
// node scripts/hub/indexnow.mjs           마지막 커밋에서 바뀐 앱만
// node scripts/hub/indexnow.mjs --all     사이트맵의 모든 주소
// --dry 를 붙이면 보내지 않고 주소만 보여 준다. 실패해도 배포는 멈추지 않는다.
import fs from "node:fs"; import path from "node:path"; import { execFileSync } from "node:child_process"; import { fileURLToPath } from "node:url";
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "../.."), HOST = "funnyfunny.cloud", SITE = `https://${HOST}`, KEY = "32a933a3d7e39510a435725f8a1a2b51"; // 비밀이 아니다. public/ 에 같은 이름의 파일로 공개한다
const TO = { 네이버: "https://searchadvisor.naver.com/indexnow", 빙: "https://www.bing.com/indexnow" }, all = process.argv.includes("--all"), dry = process.argv.includes("--dry");
const map = [...(await (await fetch(`${SITE}/sitemap.xml`)).text()).matchAll(/<loc>([^<]+)/g)].map((m) => m[1]); let urls = map;
if (!all) { const files = execFileSync("git", ["diff", "--name-only", "HEAD~1", "HEAD"], { cwd: ROOT, encoding: "utf8" }).split("\n"), set = new Set(files.map((f) => f.match(/^public\/tools\/([a-z0-9-]+)\/index\.html$/)?.[1]).filter(Boolean).map((s) => `${SITE}/tools/${s}/`)); for (const f of files) { const m = f.match(/^public\/en\/(?:([a-z0-9-]+)\/)?index\.html$/); if (m) set.add(`${SITE}/en/${m[1] ? m[1] + "/" : ""}`); } for (const f of files) { const m = f.match(/^public\/read\/([a-z0-9-]+)\/index\.html$/); if (m) set.add(`${SITE}/read/${m[1]}/`); } if (files.some((f) => /^app\/(components|lib|page)/.test(f))) set.add(`${SITE}/`); urls = map.filter((u) => set.has(u)); }
console.log(`알릴 주소 ${urls.length}개 / 사이트맵 ${map.length}개`); if (dry) console.log(urls.join("\n")); else if (urls.length) {
  if ((await (await fetch(`${SITE}/${KEY}.txt`)).text()).trim() !== KEY) throw Error("키 파일이 아직 배포되지 않았어요");
  for (const [n, u] of Object.entries(TO)) try { const r = await fetch(u, { method: "POST", headers: { "content-type": "application/json; charset=utf-8" }, body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList: urls }), signal: AbortSignal.timeout(20000) }); console.log(n, r.status, r.ok ? "받음" : (await r.text()).slice(0, 200)); } catch (e) { console.log(n, "실패", e.message); }
}
