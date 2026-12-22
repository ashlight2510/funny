#!/usr/bin/env node
// 허브 카드 그림: 실제 화면을 찍는다. node scripts/hub/thumbs.cjs <playwright 경로> <미리보기 주소> [--all | slug ...]
const fs = require("fs"), path = require("path"), [pw, base, ...rest] = process.argv.slice(2), ROOT = path.resolve(__dirname, "../.."), OUT = path.join(ROOT, "public/assets/hub");
const { items, shelves } = JSON.parse(fs.readFileSync(path.join(ROOT, "app/lib/shelves.json"), "utf8")), list = new Set(shelves.filter((s) => s.list).flatMap((s) => s.slugs));
const want = rest.length && rest[0] !== "--all" ? rest : Object.keys(items).filter((s) => !list.has(s) && (rest[0] === "--all" || !fs.existsSync(path.join(OUT, s + ".jpg"))));
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const { chromium } = require(pw), b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--mute-audio"] }); let i = 0;
  await Promise.all([0, 1, 2].map(async () => { while (i < want.length) { const s = want[i++], c = await b.newContext({ viewport: { width: 400, height: 800 }, deviceScaleFactor: 1.2 }), p = await c.newPage(); try {
    await p.route(/googlesyndication|onrender|supabase/, (r) => r.abort()); await p.goto(`${base}/tools/${s}/`, { waitUntil: "load", timeout: 15000 }); await p.waitForTimeout(1300);
    // 제목 아래에 있는 가장 큰 그림(장면)을 찾는다. 없으면 본문 첫 부분
    const y = await p.evaluate(() => { const v = [...document.querySelectorAll("main canvas,main svg,main img,#stage,#booth,main .panel,main .dark")].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 200 && r.height > 130 && r.top < 700).sort((a, b) => a.top - b.top || b.height - a.height)[0], h = document.querySelector("main h1")?.getBoundingClientRect(), t = v ? v.top + Math.max(0, (v.height - 300) / 2) - 6 : (h?.bottom ?? 80) + 4; document.querySelectorAll(".ff-chrome,.ff-awning,#toast").forEach((e) => { e.style.visibility = "hidden"; }); return Math.max(70, Math.min(t, 500)); });
    await p.screenshot({ path: path.join(OUT, s + ".jpg"), type: "jpeg", quality: 68, clip: { x: 8, y, width: 384, height: 288 } });
  } catch (e) { console.log("실패", s, e.message.split("\n")[0]); } await c.close(); } }));
  await b.close(); console.log("thumbs", want.length);
})();
