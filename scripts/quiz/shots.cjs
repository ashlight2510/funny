// 동물 그림 찍기: PW=<playwright 경로> BASE=<미리보기 주소> node shots.cjs [slug...]
const { chromium } = require(process.env.PW || "playwright"), path = require("path"), OUT = path.join(__dirname, "../../public/assets/quiz/pets");
(async () => {
  const { tests } = await import("./data.mjs"), want = process.argv.slice(2), b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--mute-audio"] });
  for (const t of tests.filter((t) => !want.length || want.includes(t.slug))) {
    const p = await b.newPage({ viewport: { width: 700, height: 1000 }, deviceScaleFactor: 1 }); p.on("pageerror", (e) => console.log(t.slug, e.message)); await p.route(/googlesyndication/, (r) => r.abort());
    await p.goto(`${process.env.BASE}/tools/${t.slug}/?shot`); await p.addStyleTag({ content: "#stage{position:fixed!important;inset:0 auto auto 0;width:480px!important;height:480px!important;z-index:99;border:0!important;border-radius:0!important;transition:none!important}" });
    await p.waitForFunction(() => window.__shot); await p.waitForTimeout(900); const s = [];
    for (let i = 0; i < 4; i++) { await p.evaluate((i) => __shot(i), i); await p.waitForTimeout(450); await p.screenshot({ path: `${OUT}/${t.slug}-${i + 1}.jpg`, type: "jpeg", quality: 82, clip: { x: 0, y: 0, width: 480, height: 480 } }); }
    // 공유 미리보기: 네 마리를 한 장에
    await p.setViewportSize({ width: 1200, height: 630 }); await p.setContent(`<style>body{margin:0;width:1200px;height:630px;background:${t.bg};position:relative}img{width:300px;height:300px;display:block}div{display:flex;padding-top:40px}h1{position:absolute;left:0;right:0;bottom:0;margin:0;height:230px;display:grid;place-items:center;background:#fff6de;color:#0e2230;font:400 84px Jua,sans-serif}</style><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jua&display=block"><div>${[1, 2, 3, 4].map((i) => `<img src="${process.env.BASE}/assets/quiz/pets/${t.slug}-${i}.jpg?${Date.now()}">`).join("")}</div><h1>${t.name}</h1>`); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300); await p.screenshot({ path: `${OUT}/${t.slug}-og.jpg`, type: "jpeg", quality: 80 }); await p.close(); console.log("shot", t.slug);
  }
  await b.close();
})();
