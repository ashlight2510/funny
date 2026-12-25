// 입력값 → 화면에 보일 결과. 빌드(기본 결과 미리 그리기)와 브라우저가 같이 쓴다.
import * as c from "./core.js";
export const num = (n) => Math.round(n).toLocaleString("ko-KR");
export const won = (n) => num(n) + "원";
export function korean(n) {
  n = Math.round(n); if (!n) return "";
  const e = Math.floor(n / 1e8), m = Math.floor(n % 1e8 / 1e4), r = n % 1e4;
  return [e && e.toLocaleString("ko-KR") + "억", m && m.toLocaleString("ko-KR") + "만", r && r.toLocaleString("ko-KR")].filter(Boolean).join(" ") + "원";
}
const pct = (n, d = 2) => +n.toFixed(d) + "%";
const span = (m) => [Math.floor(m / 12) && Math.floor(m / 12) + "년", m % 12 && m % 12 + "개월"].filter(Boolean).join(" ") || "0개월";
const kdate = (s) => { const [y, m, d] = s.split("-"); return `${+y}년 ${+m}월 ${+d}일`; };

export const views = {
  "salary-tax"(v) {
    if (!(v.annual > 0)) return null;
    const r = c.salary({ ...v, year: +v.year });
    return { label: "매달 통장에 들어오는 돈", value: won(r.net), note: `1년이면 ${korean(r.netYear)}`,
      rows: [["세전 월급", won(r.monthly)], ["국민연금", "-" + won(r.pension)], ["건강보험", "-" + won(r.health)], ["장기요양", "-" + won(r.care)], ["고용보험", "-" + won(r.employ)], ["소득세", "-" + won(r.income)], ["지방소득세", "-" + won(r.local)]],
      total: ["공제 합계", `${won(r.deduct)} (${pct(r.deduct / r.monthly * 100, 1)})`],
      bar: [["실수령", r.net], ["4대보험", r.pension + r.health + r.care + r.employ], ["세금", r.income + r.local]],
      ticker: r.net / (365 / 12 * 86400), carry: { annual: v.annual, wageMonthly: Math.round(r.monthly) } };
  },
  severance(v) {
    const r = c.severance({ start: v.start, end: v.end, monthly: v.wageMonthly, bonus: v.bonus, leavePay: v.leavePay });
    if (!r) return null;
    if (!r.eligible) return { label: "아직 퇴직금 대상이 아니에요", value: `${r.left}일 남음`, note: "계속 근로 1년을 채우면 퇴직금이 생깁니다.", rows: [["지금까지 재직일수", num(r.days) + "일"]], carry: { wageMonthly: v.wageMonthly } };
    return { label: "세금 떼고 받는 퇴직금", value: won(r.net), note: `세전 ${korean(r.pay)}`,
      rows: [["재직일수", num(r.days) + "일"], ["1일 평균임금", won(r.daily)], ["세전 퇴직금", won(r.pay)], ["퇴직소득세(지방세 포함)", "-" + won(r.tax)]],
      total: ["하루 더 다니면", "+" + won(r.pay / r.days)], bar: [["실수령", r.net], ["세금", r.tax]], carry: { wageMonthly: v.wageMonthly } };
  },
  unemployment(v) {
    const r = c.unemployment({ monthly: v.wageMonthly, months: v.years * 12 + v.monthsExtra, senior: v.senior === "y", hours: v.hours, year: +v.year });
    if (!r) return null;
    if (!r.eligible) return { label: "가입 기간이 더 필요해요", value: "180일 이상", note: "이직 전 18개월 안에 고용보험 단위기간 180일을 채워야 합니다.", rows: [], carry: { wageMonthly: v.wageMonthly } };
    return { label: "받을 수 있는 총액", value: won(r.total), note: `하루 ${won(r.daily)}씩 ${r.days}일`,
      rows: [["1일 구직급여", won(r.daily)], ["적용 기준", r.by], ["받는 기간", `${r.days}일 (약 ${+(r.days / 30).toFixed(1)}개월)`]],
      total: ["30일 기준", won(r.month)], carry: { wageMonthly: v.wageMonthly } };
  },
  "weekly-rest"(v) {
    const r = c.weeklyRest({ ...v, year: +v.year }); if (!r) return null;
    const warn = r.under ? `입력한 시급이 ${v.year}년 최저임금 ${won(r.min)}보다 낮아요.` : "";
    if (!r.eligible) return { label: "주휴수당 대상이 아니에요", value: "0원", note: "1주 소정근로시간이 15시간 이상이어야 합니다.", warn, rows: [["주급", won(r.week)], ["월급 환산", won(r.month)]], total: ["15시간으로 늘리면 주휴수당", won(3 * v.hourly)], carry: { hourly: v.hourly } };
    return { label: "1주 주휴수당", value: won(r.pay), note: `1년이면 ${korean(r.pay * 365 / 7)}`, warn,
      rows: [["주휴시간", +r.rest.toFixed(2) + "시간"], ["일한 시간 임금", won(v.hours * v.hourly)], ["주휴 포함 주급", won(r.week)], ["월급 환산", won(r.month)]],
      total: ["주휴 포함 실질 시급", won(r.real)], bar: [["일한 임금", v.hours * v.hourly], ["주휴수당", r.pay]], carry: { hourly: v.hourly } };
  },
  wage(v) {
    const r = c.wage({ mode: v.mode, amount: v.mode === "hourly" ? v.hourly : v.mode === "annual" ? v.annual : v.wageMonthly, hours: v.hours, year: +v.year });
    if (!r) return null;
    const main = v.mode === "hourly" ? ["월급으로 바꾸면", r.monthly] : ["내 진짜 시급", r.hourly];
    return { label: main[0], value: won(main[1]), note: r.under ? "" : `최저임금보다 시간당 ${won(Math.max(0, r.hourly - r.min))} 높아요`,
      warn: r.under ? `${v.year}년 최저임금 ${won(r.min)}보다 낮아요.` : "",
      rows: [["시급", won(r.hourly)], ["일급 (주 5일 기준)", won(r.day)], ["월급", won(r.monthly)], ["연봉", won(r.annual)]],
      total: ["월 유급시간", r.paid + "시간"], ticker: r.hourly / 3600, tickerWork: true,
      carry: { hourly: Math.round(r.hourly), wageMonthly: Math.round(r.monthly), annual: Math.round(r.annual) } };
  },
  loancalc(v) {
    const o = { principal: v.principal, rate: v.rate, months: v.years * 12, type: v.type, grace: v.grace * 12 };
    const r = c.loan(o); if (!r) return null;
    const x = v.extra > 0 && v.type !== "bullet" ? c.loan({ ...o, extra: v.extra }) : null;
    const y = []; r.rows.forEach((q) => { const i = Math.ceil(q.i / 12) - 1; (y[i] ??= { year: i + 1, principal: 0, interest: 0 }); y[i].principal += q.principal; y[i].interest += q.interest; y[i].balance = q.balance; });
    const lab = v.type === "bullet" ? "매달 내는 이자" : v.grace > 0 ? "거치가 끝난 뒤 매달" : v.type === "equal" ? "매달 갚을 돈" : "첫 달에 갚을 돈";
    return { label: lab, value: won(v.type === "bullet" ? r.rows[0].interest : r.first), note: `${v.years}년 동안 이자만 ${korean(r.interest)}`,
      rows: [["대출 원금", won(v.principal)], ["총 이자", won(r.interest)], ["마지막 달", won(r.last)]], total: ["총 상환액", won(r.total)], bar: [["원금", v.principal], ["이자", r.interest]],
      tip: x ? `매달 ${korean(v.extra)} 더 갚으면 이자 ${korean(r.interest - x.interest)}을 아끼고 ${span(r.months - x.months)} 먼저 끝나요. 중도상환수수료는 뺀 값입니다.` : "",
      table: { head: ["연차", "갚은 원금", "낸 이자", "남은 원금"], rows: y.map((q) => [q.year + "년", won(q.principal), won(q.interest), won(q.balance)]) } };
  },
  "annual-leave"(v) {
    const r = c.annualLeave({ start: v.start, base: v.base, used: v.used, hourly: v.hourly }); if (!r) return null;
    return { label: r.left < 0 ? "발생한 연차보다 더 썼어요" : "남은 연차", value: `${+r.left.toFixed(2)}일`, note: `발생 ${r.days}일 중 ${v.used}일 사용`,
      rows: [["근속기간", span(r.months)], ["다음 연차 발생일", kdate(r.next)], ["그날 생기는 연차", r.nextDays + "일"]],
      total: v.hourly > 0 ? ["남은 연차를 수당으로", won(r.value)] : null, bar: r.days > 0 ? [["남음", Math.max(0, r.left)], ["사용", Math.min(v.used, r.days)]] : null, carry: { hourly: v.hourly } };
  },
  "realtor-fee"(v) {
    const r = c.realtorFee({ deal: v.deal, kind: v.kind, price: v.price, monthly: v.deal === "monthly" ? v.rentMonthly : 0, nego: v.nego }); if (!r) return null;
    return { label: "내가 낼 중개보수", value: won(r.fee), note: `부가세 10%를 따로 받으면 ${won(r.total)}`,
      rows: [["환산 거래금액", korean(r.amount)], ["법정 상한요율", pct(r.rate * 100)], ["한도액", Number.isFinite(r.cap) ? won(r.cap) : "없음"], ["법정 최대", won(r.max)]],
      total: r.saved > 0 ? ["협의로 아끼는 돈", won(r.saved)] : ["0.1%p 깎으면", "-" + won(Math.min(r.max, Math.max(0, r.max - r.amount * (r.rate - .001))))] };
  },
  rent(v) {
    const r = c.rentConvert({ mode: v.mode, deposit: v.deposit, monthly: v.rentMonthly, target: v.target, rate: v.rate, loanRate: v.loanRate }); if (!r) return null;
    if (v.mode === "toJeonse") return { label: "전세로 바꾸면", value: korean(r.jeonse), note: `월세 ${won(v.rentMonthly)} = 보증금 ${korean(r.gap) || "0원"}`,
      rows: [["지금 월세", won(v.rentMonthly)], ["차액을 대출받으면 월 이자", won(r.interest)]],
      total: [r.interest < v.rentMonthly ? "전세가 매달 아끼는 돈" : "월세가 매달 아끼는 돈", won(Math.abs(v.rentMonthly - r.interest))] };
    return { label: "늘어나는 월세", value: won(r.monthly), note: `보증금 ${korean(r.gap) || "0원"}을 줄이는 대신`,
      warn: v.rate > r.legal ? `계약 중 전환이라면 법정 상한 ${pct(r.legal)}를 넘어요. 상한 기준 월세는 ${won(r.legalMonthly)}입니다.` : "",
      rows: [["적용 전환율", pct(v.rate)], ["법정 상한 전환율", pct(r.legal)], ["같은 돈을 대출받으면 월 이자", won(r.interest)]],
      total: [r.interest < r.monthly ? "대출이 매달 아끼는 돈" : "월세가 매달 아끼는 돈", won(Math.abs(r.monthly - r.interest))] };
  },
  saving(v) {
    const o = { mode: v.mode, amount: v.mode === "deposit" ? v.principal : v.pay, rate: v.rate, months: v.months, type: v.type, tax: +v.tax };
    const r = c.saving(o); if (!r) return null;
    const eq = v.mode === "saving" ? c.saving({ ...o, mode: "deposit", amount: r.principal, rate: v.rate }) : null;
    return { label: "만기에 받는 돈", value: won(r.total), note: `세금 떼고 이자 ${won(r.net)}`,
      rows: [["넣은 돈", won(r.principal)], ["세전 이자", won(r.interest)], ["이자소득세", "-" + won(r.tax)]], total: ["세후 실제 수익률", pct(r.real)], bar: [["원금", r.principal], ["세후 이자", r.net]],
      tip: eq ? `같은 금리의 예금에 한꺼번에 넣었다면 세후 이자는 ${won(eq.net)}이에요. 적금은 나중에 넣은 돈일수록 이자가 붙는 기간이 짧습니다.` : "" };
  },
};
const esc = (s) => String(s).replace(/[&<>"]/g, (x) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[x]));
/** 계산할 수 없는 큰 값이 들어오면 결과 대신 안내를 보여준다. */
export const sane = (r) => r && /NaN|∞|Infinity/.test(JSON.stringify(r)) ? null : r;
export function render(r) {
  if (!r) return `<p class="m-label">값을 입력해 주세요</p><p class="m-value">0원</p><p class="m-note">비어 있거나 맞지 않는 항목이 있어요.</p>`;
  const row = ([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`;
  let bar = "";
  if (r.bar) { const s = r.bar.reduce((a, b) => a + b[1], 0) || 1; bar = `<div class="m-bar" aria-hidden="true">${r.bar.map(([, n], i) => `<i class="c${i}" style="flex-grow:${(n / s).toFixed(4)}"></i>`).join("")}</div><p class="m-key">${r.bar.map(([k, n], i) => `<span class="c${i}">${k} ${pct(n / s * 100, 1)}</span>`).join("")}</p>`; }
  return `<p class="m-label">${esc(r.label)}</p><p class="m-value">${esc(r.value)}</p>${r.note ? `<p class="m-note">${esc(r.note)}</p>` : ""}${r.warn ? `<p class="m-warn">${esc(r.warn)}</p>` : ""}${bar}<dl>${r.rows.map(row).join("")}</dl>${r.total ? `<dl class="m-total">${row(r.total)}</dl>` : ""}${r.pile?.n > 0 ? `<p class="m-pile" aria-hidden="true">${r.pile.icon.repeat(Math.min(60, r.pile.n))}</p><p class="m-pk">${esc(r.pile.unit)}: ${r.pile.icon} ${r.pile.n.toLocaleString("ko-KR")}${r.pile.n > 60 ? " (60개까지만 그렸어요)" : ""}</p>` : ""}${r.tip ? `<p class="m-tip">${esc(r.tip)}</p>` : ""}`;
}
export const renderTable = (t) => `<table><thead><tr>${t.head.map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${t.rows.map((r) => `<tr>${r.map((x, i) => i ? `<td>${esc(x)}</td>` : `<th scope="row">${esc(x)}</th>`).join("")}</tr>`).join("")}</tbody></table>`;

/** 막대로 밀 값의 눈금과, 그 값만 바꿨을 때의 결과 표. 빌드와 브라우저가 같이 쓴다 */
export const stepOf = (x) => { const s = 10 ** (Math.floor(Math.log10(Math.abs(x) || 1)) - 1); return Number.isInteger(x) ? Math.max(1, s) : +s.toPrecision(1); };
export function whatIf(view, v, o) {
  const x = +v[o.name]; if (!(x > 0)) return null; const s = stepOf(x), seen = new Set(), rows = []; let label = "";
  for (const k of o.mults) {
    const y = +(k === 1 ? x : Math.round(x * k / s) * s).toFixed(4); if (!(y > 0) || seen.has(y)) continue; seen.add(y);
    let r = null; try { r = sane(view({ ...v, [o.name]: y })); } catch {}
    if (!r) continue; if (k === 1) label = r.label;
    rows.push({ here: k === 1, value: r.value, cells: [o.money ? korean(y) : y.toLocaleString("ko-KR") + o.unit, r.value], label: r.label });
  }
  if (rows.length < 3 || !label || new Set(rows.map((r) => r.value)).size < 2) return null;
  const kinds = new Set(rows.map((r) => r.label)).size, same = kinds <= 2; // 라벨에 넣은 값이 섞여 줄마다 다르면 값만 보여 준다
  return { head: [o.label, same ? label : "결과"], rows: rows.map((r) => ({ here: r.here, cells: [r.cells[0], !same || r.label === label ? r.value : `${r.label}${/^[\d,.]+원$/.test(r.value) ? "" : " " + r.value}`] })) };
}
export const renderWhatIf = (t) => `<table><thead><tr>${t.head.map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${t.rows.map((r) => `<tr${r.here ? ' class="here"' : ""}><th scope="row">${esc(r.cells[0])}${r.here ? " (지금)" : ""}</th><td>${esc(r.cells[1])}</td></tr>`).join("")}</tbody></table>`;
