#!/usr/bin/env node
// 허브 목록에 쓸 새 이름과 설명을 모은다: node scripts/hub/catalog.mjs → app/lib/catalog.js
import fs from "node:fs"; import path from "node:path"; import { ROOT } from "../kit/shell.mjs"; import { tools as money } from "../money/tools.mjs"; import { calcTools } from "../money/calc-tools.mjs";
const C = {}, dir = path.join(ROOT, "scripts/hub/meta"), moved = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/hub/moved.json"), "utf8")), src = fs.readFileSync(path.join(ROOT, "app/lib/services.js"), "utf8");
for (const t of [...money, ...calcTools]) C[t.slug] = { icon: t.emoji, title: t.name, desc: t.lede };
for (const f of fs.readdirSync(dir).sort()) Object.assign(C, JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")));
for (const s of Object.keys(C)) if (!fs.existsSync(path.join(ROOT, "public/tools", s, "index.html")) || !C[s].title || !C[s].desc) throw Error("목록 확인: " + s);
const gone = (m) => Object.keys(m).filter((s) => src.includes(`/tools/${s}/`) || src.includes(`//${s}.funnyfunny`) || src.includes(`"${s}"`));
fs.writeFileSync(path.join(ROOT, "app/lib/catalog.js"), `// scripts/hub/catalog.mjs 가 만든 파일. 직접 고치지 말 것\nexport const CATALOG = ${JSON.stringify(C, null, 1)};\n// 다른 앱으로 합쳐진 옛 slug\nexport const GONE = ${JSON.stringify([...gone(moved.tools), ...gone(moved.guides)])};\n`); console.log("catalog", Object.keys(C).length);
