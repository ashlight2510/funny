#!/usr/bin/env node
// 게임 묶기. 사용: node scripts/apps/build-games.mjs [slug ...]   (three 와 esbuild 는 scripts/play 에 설치된 것을 쓴다)
import path from "node:path"; import fs from "node:fs"; import { fileURLToPath, pathToFileURL } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), PLAY = path.resolve(HERE, "../play"), OUT = path.resolve(HERE, "../../public/tools");
const esbuild = await import(pathToFileURL(path.join(PLAY, "node_modules/esbuild/lib/main.js")));
const ALL = ["tet", "sudoku", "solhwatu", "run", "charm", "downy", "neox", "balance", "soccer", "time", "smash", "mahjong"], want = process.argv.slice(2).filter((s) => ALL.includes(s));
for (const s of want.length ? want : ALL) {
  if (!fs.existsSync(path.join(HERE, "src", s + ".js"))) continue;
  const r = await esbuild.build({ entryPoints: [path.join(HERE, "src", s + ".js")], bundle: true, format: "esm", minify: true, target: "es2022", outfile: path.join(OUT, s, "app.js"), nodePaths: [path.join(PLAY, "node_modules")], legalComments: "none", metafile: true, banner: { js: "/* scripts/apps/build-games.mjs 가 만든 파일. 원본은 scripts/apps/src. three.js 는 MIT 라이선스(Copyright three.js authors). */" } });
  console.log(s, Math.round(Object.values(r.metafile.outputs)[0].bytes / 1024) + "KB"); await import(pathToFileURL(path.join(HERE, s + ".mjs")));
}
