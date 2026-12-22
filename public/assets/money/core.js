// 금융 계산 엔진. 브라우저와 Node 테스트가 같이 쓴다. 매년 바뀌는 값은 RATES만 고친다.
export const RATES = {
  2026: { minWage: 10320, pension: 0.0475, health: 0.03595, care: 0.1314, employ: 0.009, uiCap: 68100 },
  // 2027: 고용보험 1.0%와 구직급여 상한 인상은 2026-12-22 기준 미확정이라 현행값을 쓴다.
  2027: { minWage: 10700, pension: 0.05, health: 0.03595, care: 0.139, employ: 0.009, uiCap: 68100 },
};
export const PENSION_MIN = 410000, PENSION_MAX = 6590000; // 2026.7~2027.6
export const BASE_RATE = 3.25; // 한국은행 2026-11-26
const DAY = 86400000;
const floor10 = (n) => Math.floor(n / 10 + 1e-6) * 10;
const max0 = (n) => Math.max(0, n);

export function parseDate(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || "");
  return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : null;
}
export const isoDate = (d) => d.toISOString().slice(0, 10);
export function addMonths(d, n) {
  const y = d.getUTCFullYear(), m = d.getUTCMonth() + n;
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m, Math.min(d.getUTCDate(), last)));
}
export const daysBetween = (a, b) => Math.round((b - a) / DAY);
export function fullMonths(a, b) {
  let n = (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + b.getUTCMonth() - a.getUTCMonth();
  if (addMonths(a, n) > b) n--;
  return n;
}

export function progressiveTax(base) {
  const t = [[14e6, .06, 0], [50e6, .15, 126e4], [88e6, .24, 576e4], [150e6, .35, 1544e4],
    [300e6, .38, 1994e4], [500e6, .40, 2594e4], [1e9, .42, 3594e4], [Infinity, .45, 6594e4]];
  const [, r, d] = t.find(([lim]) => base <= lim);
  return max0(base * r - d);
}
function earnedDeduction(g) {
  const v = g <= 5e6 ? g * .7 : g <= 15e6 ? 35e5 + (g - 5e6) * .4 : g <= 45e6 ? 75e5 + (g - 15e6) * .15
    : g <= 1e8 ? 12e6 + (g - 45e6) * .05 : 1475e4 + (g - 1e8) * .02;
  return Math.min(v, 2e7);
}
function earnedCredit(tax, g) {
  const c = tax <= 13e5 ? tax * .55 : 715e3 + (tax - 13e5) * .3;
  const lim = g <= 33e6 ? 74e4 : g <= 7e7 ? Math.max(74e4 - (g - 33e6) * .008, 66e4)
    : g <= 12e7 ? Math.max(66e4 - (g - 7e7) * .5, 5e5) : Math.max(5e5 - (g - 12e7) * .5, 2e5);
  return Math.min(c, lim);
}
const childCredit = (n) => n <= 0 ? 0 : n === 1 ? 25e4 : 55e4 + (n - 2) * 4e5;

export function salary({ annual, year = 2027, family = 1, kids = 0, taxFree = 200000 }) {
  const R = RATES[year], monthly = annual / 12;
  const free = Math.min(taxFree, monthly), base = monthly - free;
  const pBase = Math.floor(Math.min(Math.max(base, PENSION_MIN), PENSION_MAX) / 1000) * 1000;
  const pension = floor10(pBase * R.pension), health = floor10(base * R.health);
  const care = floor10(health * R.care), employ = floor10(base * R.employ);
  const gross = base * 12, insYear = (pension + health + care + employ) * 12;
  const taxable = max0(gross - earnedDeduction(gross) - Math.max(1, family) * 15e5 - insYear);
  const t0 = progressiveTax(taxable);
  const taxYear = max0(t0 - earnedCredit(t0, gross) - childCredit(kids));
  const income = floor10(taxYear / 12), local = floor10(income * .1);
  const deduct = pension + health + care + employ + income + local;
  return { monthly, pension, health, care, employ, income, local, deduct, net: monthly - deduct, netYear: (monthly - deduct) * 12, taxable };
}

export function severanceTax(pay, days) {
  const n = Math.max(1, Math.ceil(days / 365 - 1e-9));
  const yd = n <= 5 ? n * 1e6 : n <= 10 ? 5e6 + (n - 5) * 2e6 : n <= 20 ? 15e6 + (n - 10) * 25e5 : 4e7 + (n - 20) * 3e6;
  const c = max0(pay - yd) * 12 / n;
  const cd = c <= 8e6 ? c : c <= 7e7 ? 8e6 + (c - 8e6) * .6 : c <= 1e8 ? 452e5 + (c - 7e7) * .55
    : c <= 3e8 ? 617e5 + (c - 1e8) * .45 : 1517e5 + (c - 3e8) * .35;
  const tax = floor10(progressiveTax(c - cd) / 12 * n);
  return tax + floor10(tax * .1);
}
export function severance({ start, end, monthly, bonus = 0, leavePay = 0 }) {
  const a = parseDate(start), b = parseDate(end);
  if (!a || !b || b <= a || !(monthly > 0)) return null;
  const days = daysBetween(a, b), days3 = daysBetween(addMonths(b, -3), b);
  if (days < 365) return { eligible: false, days, left: 365 - days };
  const daily = (monthly * 3 + (bonus + leavePay) * 3 / 12) / days3;
  const pay = daily * 30 * days / 365, tax = severanceTax(pay, days);
  return { eligible: true, days, days3, daily, pay, tax, net: pay - tax };
}

export function unemploymentDays(months, senior) {
  const i = months < 12 ? 0 : months < 36 ? 1 : months < 60 ? 2 : months < 120 ? 3 : 4;
  return (senior ? [120, 180, 210, 240, 270] : [120, 150, 180, 210, 240])[i];
}
export function unemployment({ monthly, months, senior = false, hours = 8, year = 2027 }) {
  if (!(monthly > 0)) return null;
  const R = RATES[year], h = Math.min(8, Math.max(4, hours));
  const raw = monthly * 3 / 91 * .6, low = Math.floor(R.minWage * .8 * h), cap = R.uiCap;
  const daily = Math.floor(Math.max(Math.min(raw, cap), low));
  const days = unemploymentDays(months, senior);
  return { eligible: months >= 6, daily, days, total: daily * days, month: daily * 30, raw, low, cap, by: daily === low ? "하한액" : raw >= cap ? "상한액" : "평균임금의 60%" };
}

export const weeklyRestHours = (h) => h < 15 ? 0 : Math.min(h, 40) / 40 * 8;
export function weeklyRest({ hours, hourly, year = 2027 }) {
  if (!(hours > 0 && hourly > 0)) return null;
  const rest = weeklyRestHours(hours), pay = rest * hourly, week = hours * hourly + pay;
  return { eligible: hours >= 15, rest, pay, week, month: week * 365 / 7 / 12, real: week / hours, under: hourly < RATES[year].minWage, min: RATES[year].minWage };
}
export function wage({ mode, amount, hours = 40, year = 2027 }) {
  if (!(amount > 0 && hours > 0)) return null;
  const paid = Math.round((hours + weeklyRestHours(hours)) * 365 / 7 / 12);
  const hourly = mode === "hourly" ? amount : mode === "annual" ? amount / 12 / paid : amount / paid;
  const min = RATES[year].minWage;
  return { hourly, monthly: hourly * paid, annual: hourly * paid * 12, day: hourly * hours / 5, paid, min, minMonthly: min * paid, under: hourly < min - .5 };
}

export function loan({ principal, rate, months, type = "equal", grace = 0, extra = 0 }) {
  if (!(principal > 0 && months > 0) || rate < 0) return null;
  const r = rate / 1200, n = Math.round(months), g = type === "bullet" ? 0 : Math.min(Math.max(0, grace), n - 1), k = n - g;
  const pmt = r ? principal * r / (1 - Math.pow(1 + r, -k)) : principal / k;
  let bal = principal, interest = 0, first = 0, peak = 0; const rows = [];
  for (let i = 1; i <= n && bal > .5; i++) {
    const it = bal * r;
    let pr = type === "bullet" ? (i === n ? bal : 0) : i <= g ? 0 : type === "equal" ? pmt - it : principal / k;
    pr = Math.min(bal, i === n ? bal : pr + extra);
    bal -= pr; interest += it;
    if (i === g + 1) first = pr + it;
    peak = Math.max(peak, pr + it);
    rows.push({ i, principal: pr, interest: it, balance: max0(bal) });
  }
  return { first, last: rows.at(-1).principal + rows.at(-1).interest, peak, interest, total: principal + interest, months: rows.length, rows };
}

export function annualLeave({ start, base, used = 0, hourly = 0 }) {
  const a = parseDate(start), b = parseDate(base);
  if (!a || !b || b < a) return null;
  const m = fullMonths(a, b), y = Math.floor(m / 12);
  const forYear = (n) => Math.min(25, 15 + Math.floor((n - 1) / 2));
  const days = y < 1 ? Math.min(11, m) : forYear(y);
  const next = y < 1 && m < 11 ? addMonths(a, m + 1) : addMonths(a, (y + 1) * 12);
  const nextDays = y < 1 && m < 11 ? 1 : forYear(y + 1);
  const left = days - used;
  return { months: m, years: y, days, left, next: isoDate(next), nextDays, value: max0(left) * 8 * hourly };
}

const SALE = [[5e7, .006, 25e4], [2e8, .005, 8e5], [9e8, .004], [12e8, .005], [15e8, .006], [Infinity, .007]];
const LEASE = [[5e7, .005, 2e5], [1e8, .004, 3e5], [6e8, .003], [12e8, .004], [15e8, .005], [Infinity, .006]];
export function realtorFee({ deal, kind = "house", price, monthly = 0, nego = null }) {
  let amount = price;
  if (deal === "monthly") { amount = price + monthly * 100; if (amount < 5e7) amount = price + monthly * 70; }
  if (!(amount > 0)) return null;
  const sale = deal === "sale";
  let rate, cap = Infinity;
  if (kind === "other") rate = .009;
  else if (kind === "officetel") rate = sale ? .005 : .004;
  else { const row = (sale ? SALE : LEASE).find(([lim]) => amount < lim); rate = row[1]; cap = row[2] ?? Infinity; }
  const max = Math.min(amount * rate, cap), used = nego > 0 ? Math.min(nego / 100, rate) : rate;
  const fee = Math.min(amount * used, cap);
  return { amount, rate, cap, max, fee, vat: fee * .1, total: fee * 1.1, saved: max - fee };
}

export function rentConvert({ mode, deposit, monthly = 0, target = 0, rate, loanRate = 0 }) {
  if (!(rate > 0)) return null;
  const legal = Math.min(10, BASE_RATE + 2);
  if (mode === "toJeonse") {
    const jeonse = deposit + monthly * 12 / (rate / 100), gap = jeonse - deposit;
    return { jeonse, legal, gap, interest: gap * loanRate / 1200 };
  }
  if (target > deposit) return null;
  const gap = deposit - target;
  return { monthly: gap * rate / 1200, legal, gap, legalMonthly: gap * legal / 1200, interest: gap * loanRate / 1200 };
}

export function saving({ mode, amount, rate, months, type = "simple", tax = 15.4 }) {
  if (!(amount > 0 && months > 0) || rate < 0) return null;
  const r = rate / 1200, n = Math.round(months), dep = mode === "deposit";
  const principal = dep ? amount : amount * n;
  let interest;
  if (dep) interest = type === "simple" ? amount * r * n : amount * (Math.pow(1 + r, n) - 1);
  else if (type === "simple") interest = amount * r * n * (n + 1) / 2;
  else interest = r ? amount * (1 + r) * (Math.pow(1 + r, n) - 1) / r - principal : 0;
  const t = floor10(interest * tax / 100);
  return { principal, interest, tax: t, net: interest - t, total: principal + interest - t, real: (interest - t) / principal * 100 };
}
