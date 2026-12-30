#!/usr/bin/env node
// 허브 선반. 여기 순서대로 홈과 모음 페이지에 놓인다: node scripts/hub/shelves.mjs → app/lib/shelves.json
import fs from "node:fs"; import path from "node:path"; import { ROOT } from "../kit/shell.mjs"; import { tools as money } from "../money/tools.mjs"; import { calcTools } from "../money/calc-tools.mjs"; import { CATALOG } from "../../app/lib/catalog.js";
const w = (s) => s.trim().split(/\s+/);
export const SHELVES = [
  { id: "play", page: "games", name: "골라 주는 3D 놀이", line: "못 정하겠을 때 구슬과 집게에게 맡기세요", slugs: w("arcade order-random dinner-picker spin-wheel lottery-six dice coin-flip timer-bomb bottle-spin") },
  { id: "games", page: "games", name: "한 판만 하는 게임", line: "설치 없이 바로 시작해요", slugs: w("wool mahjong smash eraser duel run neox downy charm tet sudoku solhwatu time reaction-test color-random random-flag first-letter news typing rps murim ghost-server") },
  { id: "party", page: "games", name: "여럿이 모였을 때", line: "휴대폰 한 대면 됩니다", slugs: w("ladder team-split charade-word mafia-role secret-santa balance scoreboard couple-name nickname-gen korean-name chat flow") },
  { id: "egg", page: "tests", name: "알 깨기 테스트", line: "답할 때마다 알에 금이 가고, 마지막에 동물이 태어나요", slugs: w("office-animal chat-style travel-type spending-type investor-type fight-style dessert-love sleep-type delay-type friend-role burnout-test kkondae-test homebody-test nunchi-test money-quiz spelling-test dogam") },
  { id: "me", page: "tests", name: "나와 친구 알아보기", line: "혼자 해도 되고 보내서 같이 해도 돼요", slugs: w("ego alcohol soccer senseyear human inlaw average baby beauty hand soul maldives") },
  { id: "whatif", page: "whatif", name: "그때 샀더라면", line: "돈 이야기를 눈으로 보여 드려요", slugs: w("bit house nospend cafe drink waste edu money specific invest lotto year life") },
  { id: "fortune", page: "tests", name: "운세와 한마디", line: "믿거나 말거나, 재미로 보는 하루", slugs: w("tarot-single fortune-cookie fortune hwatu saju wisdom temple motivate heal need miracle joke") },
  { id: "daily", page: "daily", name: "하루 돌보기", line: "쓴 내용은 내 기기에만 남아요", slugs: w("dailycheck rest sleep coffee todo day product drain energy lazy melancholy mental mood emote mind dream happy today next winter xmas health") },
  { id: "food", page: "daily", name: "먹고 사는 일", line: "냉장고부터 날씨까지", slugs: w("fridge cook chef anju weather cosmetics hairloss pick") },
  { id: "file", page: "utils", name: "사진·문서 도구", line: "파일은 서버로 보내지 않고 이 기기에서 바꿔요", list: true, slugs: w("file heic hwp image pdfimg ocr imtranslate qrcode charcount meta emojicon snaptrail") },
  { id: "media", page: "utils", name: "소리·영상 도구", line: "자르고, 바꾸고, 연습해요", list: true, slugs: w("audio wav mr video vocal beat music") },
  { id: "salary", page: "calculators", name: "월급과 세금", list: true, slugs: w("salary-tax severance unemployment weekly-rest wage daily-prorated annual-leave parental-leave work-hours tax vat platformfee") },
  { id: "bank", page: "calculators", name: "대출·저축·투자", list: true, slugs: w("loancalc saving rent realtor-fee dsr installment compound-interest cagr savings-goal pension-monthly inflation margin-markup break-even") },
  { id: "life", page: "calculators", name: "생활비와 정산", list: true, slugs: w("n electric gas fuel-cost parking discount unit-price phone-compare subscription-yearly delivery-yearly fee-per-use cigarette-cost pet-cost wedding-cost moving meeting-cost exchange") },
  { id: "date", page: "calculators", name: "날짜와 시간", list: true, slugs: w("day birth datecalc due-date timezone-diff stopwatch commute study-hours sleep-debt") },
  { id: "body", page: "calculators", name: "몸과 운동, 단위", list: true, slugs: w("bmi tdee calorie-burn body-fat-est one-rep-max pace-calc space unit percent-of battery-life") },
];
const moved = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/hub/moved.json"), "utf8")).tools, items = {}, un = (s) => s.replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&amp;/g, "&");
for (const slug of fs.readdirSync(path.join(ROOT, "public/tools"))) {
  const f = path.join(ROOT, "public/tools", slug, "index.html"); if (moved[slug] || !fs.existsSync(f)) continue; const t = fs.readFileSync(f, "utf8"); if (!t.slice(0, 300).includes("data-ff-renewed") || t.includes('http-equiv="refresh"')) continue;
  const name = JSON.parse((t.match(/"@type":"WebApplication","name":("(?:[^"\\]|\\.)*")/) || [])[1] || "null") || CATALOG[slug]?.title; if (!name) throw Error("이름 없음: " + slug);
  const desc = un((t.match(/<meta name="description" content="([^"]*)"/) || [])[1] || ""), m = [...money, ...calcTools].find((x) => x.slug === slug), icon = CATALOG[slug]?.icon || m?.emoji || "";
  items[slug] = { name, desc, icon, img: [`/assets/quiz/pets/${slug}-1.jpg`, `/assets/hub/${slug}.jpg`].find((x) => fs.existsSync(path.join(ROOT, "public", x))) };
}
const placed = new Set(SHELVES.flatMap((s) => s.slugs)), lost = Object.keys(items).filter((s) => !placed.has(s)); if (lost.length) console.log("선반에 없는 앱:", lost.join(" "));
const shelves = SHELVES.map((s) => ({ ...s, slugs: s.slugs.filter((x) => items[x]) })), wait = [...placed].filter((s) => !items[s]); console.log("아직 새로 안 만든 앱:", wait.join(" "));
fs.writeFileSync(path.join(ROOT, "app/lib/shelves.json"), JSON.stringify({ items, shelves }, null, 1) + "\n"); console.log("items", Object.keys(items).length);
