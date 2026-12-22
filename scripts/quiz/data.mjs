// tests.txt 를 읽어 테스트 목록으로 바꾼다.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const KIND = { 거북이: "turtle", 금붕어: "fish", 용: "dragon", 카피바라: "capy", 나무늘보: "sloth", 원숭이: "monkey", 코알라: "koala", 미어캣: "meerkat", 다람쥐: "squirrel", 비버: "beaver", 호랑이: "tiger", 치타: "cheetah", 너구리: "raccoon", 펭귄: "penguin", 두더지: "mole", 공작: "peacock", 플라밍고: "flamingo", 병아리: "chick", 앵무새: "parrot" };
export const tests = []; let t, q;
for (const l of fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "tests.txt"), "utf8").split("\n")) {
  if (!l || l.startsWith("# ")) continue; const c = l[0], s = l.slice(1);
  if (c === "@") { const p = s.split("|").map((x) => x.trim()); /* title 안에 | 가 하나 있다 */ const [slug, type, name, icon, bg, t1, t2, desc, intro, next] = p; if (p.length !== 10) throw Error(`${slug}: 칸 ${p.length}개`); tests.push(t = { slug, type, name, icon, bg, title: `${t1}, ${t2}`, desc, intro, next: next.split(","), q: [], r: [], area: [] }); }
  else if (c === "?") { if (t.type === "quiz") { const [a, ...o] = s.split("|"); t.q.push({ t: a, o: o.slice(0, 3), why: o[3] }); if (o.length !== 4) throw Error(l); } else t.q.push(q = { t: s, o: null }); }
  else if (c === "-") t.q.push({ t: s }); else if (c === ">") { const [name, tip] = s.split("|"); t.area.push({ name, tip }); }
  else if (s === "care" && c === "!") t.care = 1; else if (c === "!") t.src = s.split("|").slice(1);
  else if (c === "=") { const p = s.split("|"); if (p.length !== 7) throw Error(l); const k = Object.keys(KIND).find((k) => p[0].endsWith(k)); t.r.push({ name: p[0], say: p[1], text: p[2], match: +p[3] - 1, look: [p[4], k ? KIND[k] : p[5], p[6]] }); }
  else { q.o = l.split("|"); if (q.o.length !== 4) throw Error(l); }
}
for (const x of tests) { const n = { type: 8, level: 9, quiz: 10 }[x.type]; if (x.q.length !== n || x.r.length !== 4) throw Error(`${x.slug}: 문항 ${x.q.length}, 결과 ${x.r.length}`); if (x.type === "type" && x.r.some((r, i) => !(r.match >= 0 && r.match < 4) || r.match === i)) throw Error(x.slug + " 짝"); for (const s of x.next) if (!tests.some((y) => y.slug === s)) throw Error(s); }
