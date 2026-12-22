import test from "node:test";
import assert from "node:assert/strict";
import * as c from "../../public/assets/money/core.js";
const near = (a, b, e = 1) => assert.ok(Math.abs(a - b) <= e, `${a} != ${b}`);

test("월급 300만 전액 과세: 2027 4대보험 공제 299,840원", () => {
  const r = c.salary({ annual: 36e6, taxFree: 0 });
  assert.deepEqual([r.pension, r.health, r.care, r.employ], [150000, 107850, 14990, 27000]);
  assert.equal(r.pension + r.health + r.care + r.employ, 299840);
});
test("국민연금 상한 적용", () => assert.equal(c.salary({ annual: 12e7 }).pension, 329500));
test("누진세 구간 경계가 이어진다", () => {
  for (const [b, t] of [[14e6, 84e4], [50e6, 624e4], [88e6, 1536e4], [150e6, 3706e4], [3e8, 9406e4], [5e8, 17406e4], [1e9, 38406e4]]) {
    near(c.progressiveTax(b), t); near(c.progressiveTax(b + 1), t, 2);
  }
});
test("연봉이 오르면 실수령도 오른다", () => {
  let p = 0; for (let a = 12e6; a <= 1e9; a += 1e6) { const n = c.salary({ annual: a }).net; assert.ok(n > p, String(a)); p = n; }
});
test("부양가족이 늘면 세금이 준다", () => assert.ok(c.salary({ annual: 6e7, family: 3 }).income < c.salary({ annual: 6e7 }).income));
test("퇴직금: 3년, 월 300만", () => {
  const r = c.severance({ start: "2024-01-01", end: "2027-01-01", monthly: 3e6 });
  assert.equal(r.days, 1096); assert.equal(r.days3, 92); near(r.pay, 9e6 / 92 * 30 * 1096 / 365);
  assert.ok(r.tax > 0 && r.tax < r.pay * .05);
});
test("퇴직금: 364일은 대상 아님, 365일은 대상", () => {
  assert.equal(c.severance({ start: "2026-01-01", end: "2026-12-31", monthly: 3e6 }).eligible, false);
  assert.equal(c.severance({ start: "2026-01-01", end: "2027-01-01", monthly: 3e6 }).eligible, true);
});
test("퇴직소득세: 10년 1억", () => {
  // 근속공제 1500만 → 환산 1.02억 → 공제 6260만 → 과표 3940만 → 465만/12*10 = 387.5만 + 지방세
  near(c.severanceTax(1e8, 3650), 4262500, 20);
});
test("실업급여 기간과 하한 역전", () => {
  assert.deepEqual([6, 12, 36, 60, 120].map((m) => c.unemploymentDays(m, false)), [120, 150, 180, 210, 240]);
  assert.deepEqual([6, 12, 36, 60, 120].map((m) => c.unemploymentDays(m, true)), [120, 180, 210, 240, 270]);
  assert.equal(c.unemployment({ monthly: 5e6, months: 40 }).daily, 68480);
  assert.equal(c.unemployment({ monthly: 5e6, months: 40, year: 2026 }).daily, 68100);
  assert.equal(c.unemployment({ monthly: 2e6, months: 40, year: 2026 }).daily, 66048);
});
test("주휴수당", () => {
  assert.equal(c.weeklyRest({ hours: 14, hourly: 10700 }).pay, 0);
  near(c.weeklyRest({ hours: 20, hourly: 10700 }).pay, 42800);
  near(c.weeklyRest({ hours: 52, hourly: 10700 }).pay, 85600);
});
test("최저임금 월 환산 2,236,300원", () => {
  const r = c.wage({ mode: "hourly", amount: 10700 }); assert.equal(r.paid, 209); assert.equal(r.monthly, 2236300); assert.equal(r.under, false);
  assert.equal(c.wage({ mode: "monthly", amount: 2236300 }).under, false);
});
test("대출 세 방식", () => {
  const e = c.loan({ principal: 1e8, rate: 4, months: 360 }); near(e.first, 477415, 1); near(e.rows.at(-1).balance, 0);
  near(c.loan({ principal: 12e6, rate: 12, months: 12, type: "principal" }).interest, 78e4);
  near(c.loan({ principal: 1e8, rate: 6, months: 12, type: "bullet" }).interest, 6e6);
  near(c.loan({ principal: 12e6, rate: 0, months: 12 }).first, 1e6);
  const x = c.loan({ principal: 1e8, rate: 4, months: 360, extra: 1e5 }); assert.ok(x.months < 360 && x.interest < e.interest);
  near(c.loan({ principal: 1e8, rate: 4, months: 360, grace: 12 }).rows[11].balance, 1e8);
});
test("연차", () => {
  const d = (s, b) => c.annualLeave({ start: s, base: b }).days;
  assert.equal(d("2026-01-01", "2026-12-31"), 11); assert.equal(d("2026-01-01", "2027-01-01"), 15);
  assert.equal(d("2024-01-01", "2027-01-01"), 16); assert.equal(d("2000-01-01", "2027-01-01"), 25);
  assert.equal(c.annualLeave({ start: "2026-01-31", base: "2026-02-28" }).days, 1);
});
test("중개보수 상한: 공식 요율표 구간", () => {
  const f = (deal, price, o = {}) => Math.round(c.realtorFee({ deal, price, ...o }).max);
  assert.equal(f("sale", 899999999), 3600000); assert.equal(f("sale", 9e8), 4500000);
  assert.equal(f("sale", 49e6), 250000); assert.equal(f("sale", 19e7), 800000);
  assert.equal(f("jeonse", 3e8), 900000); assert.equal(f("jeonse", 6e8), 2400000);
  assert.equal(c.realtorFee({ deal: "monthly", price: 1e7, monthly: 5e5 }).amount, 6e7);
  assert.equal(c.realtorFee({ deal: "monthly", price: 5e6, monthly: 4e5 }).amount, 33e6);
  assert.equal(f("sale", 3e8, { kind: "officetel" }), 1500000);
});
test("전월세 전환은 왕복해도 같다", () => {
  const m = c.rentConvert({ mode: "toMonthly", deposit: 3e8, target: 1e8, rate: 5.25 }).monthly; near(m, 875000);
  near(c.rentConvert({ mode: "toJeonse", deposit: 1e8, monthly: m, rate: 5.25 }).jeonse, 3e8);
});
test("예적금", () => {
  near(c.saving({ mode: "deposit", amount: 1e7, rate: 3, months: 12 }).net, 253800);
  near(c.saving({ mode: "saving", amount: 1e6, rate: 5, months: 12 }).interest, 325000);
});
