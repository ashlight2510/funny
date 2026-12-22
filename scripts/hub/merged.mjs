// 비슷한 앱을 합쳤을 때 여기에 적는다: { 옛 slug: 새 slug }. 계산기 묶음의 merge 와 옛 가이드는 자동으로 들어간다.
import fs from "node:fs"; import path from "node:path"; import { ROOT } from "../kit/shell.mjs"; import { calcTools } from "../money/calc-tools.mjs"; import { OLD } from "../apps/arcade-data.mjs";
const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), "utf8")), w = (s) => s.split(" ");
const tools = { "age-now": "birth", "age-diff": "birth", "area-convert": "space", "coffee-yearly": "cafe", "bmi-check": "bmi", "bmi-range": "bmi", "standard-weight": "bmi", "ideal-weight": "bmi", "mortgage-monthly": "loancalc", "loan-remaining": "loancalc", "loan-payoff-date": "loancalc", "leave-balance": "annual-leave", "interest-simple": "saving", "tax-refund": "tax", "tax-bracket": "salary-tax", countdown: "day", "alcohol-monthly": "drink", tip: "n", readability: "charcount", "child-cost": "edu" };
for (const t of calcTools) for (const m of t.merge) tools[m] = t.slug;
// 옛 뽑기통 껍데기 → 캡슐 상자나 제대로 만든 앱. 아직 새로 안 만든 앱이면 만들 때까지 뽑기방으로 보낸다
for (const [box, list] of Object.entries(OLD)) for (const s of w(list)) tools[s] = `arcade/?box=${box}`;
const TO = {
  "unit-price": "calc-001 calc-010", "percent-of": "calc-002 calc-003 calc-007", discount: "calc-004", "work-hours": "calc-005", space: "calc-006", cagr: "calc-008", unit: "calc-009",
  dice: "dice-2d6 dice-d100 dice-d20 dice-fate dice-pool", "coin-flip": "coin-flip-3 yes-no", "spin-wheel": "decision-wheel option-roulette choice-picker random-line tier-picker random-name", "order-random": "elimination-order random-first card-draw card-deck card-hand uno-draw", "dinner-picker": "dinner-roulette", "lottery-six": "lucky-number number-lucky random-number bingo-caller", "fortune-cookie": "magic-8-ball", "timer-bomb": "random-date-timer", balance: "would-you-rather this-or-that", birth: "life-counter", datecalc: "random-date", "bottle-spin": "truth-dare never-have-i", "friend-role": "mbti-random enneagram-random",
  "team-split": "random-pair", stopwatch: "countdown-timer game-timer turn-timer", scoreboard: "score-keeper", "mafia-role": "werewolf-role", "charade-word": "pictionary-word", "first-letter": "word-random riddle-daily", "reaction-test": "quick-draw", "color-random": "color-palette random-hex", "random-flag": "random-country", "nickname-gen": "team-name-gen band-name-gen pet-name-gen baby-name-ko", rps: "rps-lizard-spock", chat: "emoji-combo emoji-random", "arcade/?box=cheer": Array.from({ length: 50 }, (_, i) => `util-${String(i + 1).padStart(3, "0")}`).join(" "),
};
const live = (s) => { const f = path.join(ROOT, "public/tools", s.split("/")[0], "index.html"); return fs.existsSync(f) && !/http-equiv="refresh"/.test(fs.readFileSync(f, "utf8")); };
for (const [to, list] of Object.entries(TO)) for (const s of w(list)) if (fs.existsSync(path.join(ROOT, "public/tools", s))) tools[s] = live(to) ? to : "arcade";
for (const s of read("scripts/arcade-slugs.json")) if (!/^(test|game)-\d/.test(s) && !tools[s] && !live(s)) tools[s] = "arcade"; // 새로 만들면 저절로 빠진다
delete tools.random; tools.random = "arcade";
const to = (s) => tools[s] ?? s;
export const merged = { tools, guides: { ...Object.fromEntries(read("scripts/hub/thin-guides.json").map((s) => [s + "-how", to(s)])), ...Object.fromEntries(Object.entries(read("scripts/hub/old-guides.json")).map(([g, s]) => [g, to(s)])) } };
