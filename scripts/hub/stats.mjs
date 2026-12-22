// 모든 앱 페이지에 공유 창, 방문 통계 한 줄과 화면 밀림 막기(준비될 때까지 제목만 보이고 한 번에 나타남)를 넣는다. 여러 번 돌려도 한 번만 들어간다. 실행: node scripts/hub/stats.mjs
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "../.."), TAG = '<script defer src="/assets/stats.js"></script>', SHARE = '<script defer src="/assets/share.js"></script>', CSS = '<style id="ff-rd">html:not(.rd) main>*{visibility:hidden;animation:ff-rd 0s 1.5s forwards}html:not(.rd) main h1,html:not(.rd) main .lede{visibility:visible;animation:none}@keyframes ff-rd{to{visibility:visible}}</style>', JS = '<script type="module">document.documentElement.classList.add("rd")</script>';
const { items } = JSON.parse(fs.readFileSync(path.join(ROOT, "app/lib/shelves.json"), "utf8")); let n = 0, had = 0;
for (const s of Object.keys(items)) { const f = path.join(ROOT, "public/tools", s, "index.html"), t = fs.readFileSync(f, "utf8"); let u = t; if (!u.includes("</head>") || !u.includes("</body>")) throw Error("틀 확인: " + s);
  if (!u.includes("/assets/share.js")) u = u.includes(TAG) ? u.replace(TAG, () => `${SHARE}\n  ${TAG}`) : u.replace("</head>", () => `  ${SHARE}\n</head>`);
  if (!u.includes("/assets/stats.js")) u = u.replace("</head>", () => `  ${TAG}\n</head>`); if (!u.includes('id="ff-rd"')) { u = u.replace("</head>", () => `  ${CSS}\n</head>`); const i = u.lastIndexOf("</body>"); u = u.slice(0, i) + JS + "\n" + u.slice(i); }
  u === t ? had++ : (fs.writeFileSync(f, u), n++); }
console.log("넣음", n, "이미 있음", had);
