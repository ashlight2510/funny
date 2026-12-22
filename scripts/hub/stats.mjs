// 모든 앱 페이지에 방문 통계 한 줄을 넣는다. 여러 번 돌려도 한 번만 들어간다. 실행: node scripts/hub/stats.mjs
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "../.."), TAG = '<script defer src="/assets/stats.js"></script>';
const { items } = JSON.parse(fs.readFileSync(path.join(ROOT, "app/lib/shelves.json"), "utf8")); let n = 0, had = 0;
for (const s of Object.keys(items)) { const f = path.join(ROOT, "public/tools", s, "index.html"), t = fs.readFileSync(f, "utf8"); if (t.includes("/assets/stats.js")) { had++; continue; } if (!t.includes("</head>")) throw Error("head 없음: " + s); fs.writeFileSync(f, t.replace("</head>", () => `  ${TAG}\n</head>`)); n++; }
console.log("넣음", n, "이미 있음", had);
