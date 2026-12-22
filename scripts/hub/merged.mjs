// 비슷한 앱을 합쳤을 때 여기에 적는다: { 옛 slug: 새 slug }. 계산기 묶음의 merge 와 한 줄짜리 옛 가이드는 자동으로 들어간다.
import fs from "node:fs"; import path from "node:path"; import { ROOT } from "../kit/shell.mjs"; import { calcTools } from "../money/calc-tools.mjs";
const tools = { "age-now": "birth", "age-diff": "birth", "area-convert": "space", "coffee-yearly": "cafe", "bmi-check": "bmi", "bmi-range": "bmi", "standard-weight": "bmi", "ideal-weight": "bmi", "mortgage-monthly": "loancalc", "loan-remaining": "loancalc", "loan-payoff-date": "loancalc", "leave-balance": "annual-leave", "interest-simple": "saving", "tax-refund": "tax", "tax-bracket": "salary-tax", countdown: "day", "alcohol-monthly": "drink", tip: "n", readability: "charcount", "child-cost": "edu" };
for (const t of calcTools) for (const m of t.merge) tools[m] = t.slug;
const arcade = new Set(JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/arcade-slugs.json"), "utf8")));
const thin = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/hub/thin-guides.json"), "utf8")); // "버튼을 누르면 결과가 나옵니다" 한 줄뿐이던 가이드
export const merged = { tools, guides: Object.fromEntries(thin.map((s) => [s + "-how", tools[s] ?? (arcade.has(s) ? `arcade/?m=${s}` : s)])) };
