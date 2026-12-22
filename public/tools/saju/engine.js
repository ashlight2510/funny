// 사주 계산. 태양 황경으로 절기 시각을 구해 연·월을 가르고, 1984-02-02(병인일)에서 날수를 세어 일주를 정한다.
// 옛 앱의 계산 함수를 옮긴 것. 고친 곳: 대설~소한(12월 초~1월 초)에 태어나면 월주가 한 달 밀리던 오류.
export const STEMS = [..."갑을병정무기경신임계"], BRANCHES = [..."자축인묘진사오미신유술해"];
const STEMS_H = STEMS, BRANCHES_H = BRANCHES, DAY_PILLAR_OFFSET = 2;
export const STEM_ELEM = {
  갑: "목",
  을: "목",
  병: "화",
  정: "화",
  무: "토",
  기: "토",
  경: "금",
  신: "금",
  임: "수",
  계: "수",
};
export const BRANCH_MAIN_ELEM = {
  자: "수",
  축: "토",
  인: "목",
  묘: "목",
  진: "토",
  사: "화",
  오: "화",
  미: "토",
  신: "금",
  유: "금",
  술: "토",
  해: "수",
};

export const HIDDEN_STEMS = {
  자: [["계", 1.0]],
  축: [
    ["기", 0.6],
    ["계", 0.2],
    ["신", 0.2],
  ],
  인: [
    ["갑", 0.6],
    ["병", 0.2],
    ["무", 0.2],
  ],
  묘: [["을", 1.0]],
  진: [
    ["무", 0.6],
    ["을", 0.2],
    ["계", 0.2],
  ],
  사: [
    ["병", 0.6],
    ["경", 0.2],
    ["무", 0.2],
  ],
  오: [
    ["정", 0.7],
    ["기", 0.3],
  ],
  미: [
    ["기", 0.6],
    ["정", 0.2],
    ["을", 0.2],
  ],
  신: [
    ["경", 0.6],
    ["임", 0.2],
    ["무", 0.2],
  ],
  유: [["신", 1.0]],
  술: [
    ["무", 0.6],
    ["신", 0.2],
    ["정", 0.2],
  ],
  해: [
    ["임", 0.7],
    ["갑", 0.3],
  ],
};

const MONTH_BOUNDARIES = [
  { name: "입춘", lon: 315, branch: "인" },
  { name: "경칩", lon: 345, branch: "묘" },
  { name: "청명", lon: 15, branch: "진" },
  { name: "입하", lon: 45, branch: "사" },
  { name: "망종", lon: 75, branch: "오" },
  { name: "소서", lon: 105, branch: "미" },
  { name: "입추", lon: 135, branch: "신" },
  { name: "백로", lon: 165, branch: "유" },
  { name: "한로", lon: 195, branch: "술" },
  { name: "입동", lon: 225, branch: "해" },
  { name: "대설", lon: 255, branch: "자" },
  { name: "소한", lon: 285, branch: "축" },
];

function sunApparentEclipticLongitudeDeg(jd) {
  const T = (jd - 2451545.0) / 36525.0;
  let L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  L0 = normalizeDeg(L0);
  let M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
  M = normalizeDeg(M);
  const Mr = deg2rad(M);
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(Mr) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * Mr) +
    0.000289 * Math.sin(3 * Mr);
  let trueLon = L0 + C;
  const omega = deg2rad(125.04 - 1934.136 * T);
  let lambda = trueLon - 0.00569 - 0.00478 * Math.sin(omega);
  return normalizeDeg(lambda);
}

function findSolarLongitudeTimeUTC(year, targetLonDeg) {
  const approx = approximateDateForLon(year, targetLonDeg);
  let t0 = approx.getTime() - 3 * 86400e3;
  let t1 = approx.getTime() + 3 * 86400e3;

  const f = (t) => {
    const jd = toJulianDay(new Date(t));
    const lon = sunApparentEclipticLongitudeDeg(jd);
    return shortestAngleDiffDeg(lon, targetLonDeg);
  };

  let a = t0,
    b = t1;
  let fa = f(a),
    fb = f(b);
  let tries = 0;
  while (fa * fb > 0 && tries < 12) {
    a -= 2 * 86400e3;
    b += 2 * 86400e3;
    fa = f(a);
    fb = f(b);
    tries++;
  }
  if (fa * fb > 0) {
    return new Date(approx.getTime());
  }

  for (let i = 0; i < 60; i++) {
    const m = (a + b) / 2;
    const fm = f(m);
    if (Math.abs(fm) < 1e-6) {
      a = b = m;
      break;
    }
    if (fa * fm <= 0) {
      b = m;
      fb = fm;
    } else {
      a = m;
      fa = fm;
    }
  }
  return new Date((a + b) / 2);
}

function approximateDateForLon(year, lon) {
  const map = {
    315: [2, 4],
    345: [3, 6],
    15: [4, 5],
    45: [5, 6],
    75: [6, 6],
    105: [7, 7],
    135: [8, 7],
    165: [9, 7],
    195: [10, 8],
    225: [11, 7],
    255: [12, 7],
    285: [1, 6],
  };
  const [mm, dd] = map[lon] || [2, 4];
  return new Date(Date.UTC(year, mm - 1, dd, 12, 0, 0));
}

function computeMonthBoundaryTimesUTC(year) {
  return MONTH_BOUNDARIES.map((b) => ({
    ...b,
    timeUTC: findSolarLongitudeTimeUTC(year, b.lon),
  }));
}

function ganzhiYear(year) {
  const baseYear = 1984;
  const idx = mod(year - baseYear, 60);
  return ganzhiFromIndex(idx);
}

function ganzhiMonth(yearStem, monthBranch) {
  const startStemByYearStem = {
    갑: "병",
    기: "병",
    을: "무",
    경: "무",
    병: "경",
    신: "경",
    정: "임",
    임: "임",
    무: "갑",
    계: "갑",
  };
  const startStem = startStemByYearStem[yearStem] || "병";
  const order = [
    "인",
    "묘",
    "진",
    "사",
    "오",
    "미",
    "신",
    "유",
    "술",
    "해",
    "자",
    "축",
  ];
  const mIdx = order.indexOf(monthBranch);
  const stemIdx = (STEMS_H.indexOf(startStem) + mIdx) % 10;
  return {
    stem: STEMS_H[stemIdx],
    branch: monthBranch,
    text: `${STEMS_H[stemIdx]}${monthBranch}`,
  };
}

function ganzhiDayFromGregorian(y, m, d) {
  const jd = toJulianDayFromGregorian(y, m, d, 12, 0, 0);
  const jdJiaZi = toJulianDayFromGregorian(1984, 2, 2, 12, 0, 0);
  const idx = mod(Math.round(jd - jdJiaZi) + DAY_PILLAR_OFFSET, 60);
  return ganzhiFromIndex(idx);
}

function ganzhiHour(dayStem, hourBranch) {
  const startStemByDayStem = {
    갑: "갑",
    기: "갑",
    을: "병",
    경: "병",
    병: "무",
    신: "무",
    정: "경",
    임: "경",
    무: "임",
    계: "임",
  };
  const startStem = startStemByDayStem[dayStem] || "갑";
  const order = [
    "자",
    "축",
    "인",
    "묘",
    "진",
    "사",
    "오",
    "미",
    "신",
    "유",
    "술",
    "해",
  ];
  const hIdx = order.indexOf(hourBranch);
  const stemIdx = (STEMS_H.indexOf(startStem) + hIdx) % 10;
  return {
    stem: STEMS_H[stemIdx],
    branch: hourBranch,
    text: `${STEMS_H[stemIdx]}${hourBranch}`,
  };
}

function ganzhiFromIndex(idx) {
  const stem = STEMS_H[idx % 10];
  const branch = BRANCHES_H[idx % 12];
  return { stem, branch, text: `${stem}${branch}` };
}

function toJulianDay(dateUTC) {
  const y = dateUTC.getUTCFullYear();
  const m = dateUTC.getUTCMonth() + 1;
  const d = dateUTC.getUTCDate();
  const hh = dateUTC.getUTCHours();
  const mm = dateUTC.getUTCMinutes();
  const ss = dateUTC.getUTCSeconds();
  return toJulianDayFromGregorian(y, m, d, hh, mm, ss);
}

function toJulianDayFromGregorian(y, m, d, hh, mm, ss) {
  let Y = y,
    M = m;
  if (M <= 2) {
    Y -= 1;
    M += 12;
  }
  const A = Math.floor(Y / 100);
  const B = 2 - A + Math.floor(A / 4);
  const dayFrac = (hh + (mm + ss / 60) / 60) / 24;
  const JD =
    Math.floor(365.25 * (Y + 4716)) +
    Math.floor(30.6001 * (M + 1)) +
    d +
    dayFrac +
    B -
    1524.5;
  return JD;
}

function normalizeDeg(x) {
  x = x % 360;
  if (x < 0) x += 360;
  return x;
}
function deg2rad(d) {
  return (d * Math.PI) / 180;
}
function shortestAngleDiffDeg(a, b) {
  let d = normalizeDeg(a) - normalizeDeg(b);
  d = ((d + 540) % 360) - 180;
  return d;
}
function mod(a, b) {
  return ((a % b) + b) % b;
}
const KST = 540 * 60000;
/** y,m,d = 양력, branch = 태어난 시 지지(모르면 null). late = 밤 11시 반~자정에 태어남(다음 날 자시로 본다) */
export function saju({ y, m, d, branch = null, late = false }) {
  const HOUR = { 자: 45, 축: 150, 인: 270, 묘: 390, 진: 510, 사: 630, 오: 750, 미: 870, 신: 990, 유: 1110, 술: 1230, 해: 1350 };
  const utc = Date.UTC(y, m - 1, d) + (late ? 1425 : branch ? HOUR[branch] : 720) * 60000 - KST;
  // 올해 입춘 ~ 다음 해 소한까지 차례로 놓는다. 소한은 입춘보다 앞선 1월이라 다음 해 것을 쓴다.
  const terms = (yy) => MONTH_BOUNDARIES.map((b) => ({ ...b, t: findSolarLongitudeTimeUTC(b.lon === 285 ? yy + 1 : yy, b.lon).getTime() }));
  let sajuYear = y, list = terms(y); if (utc < list[0].t) { sajuYear = y - 1; list = terms(y - 1); }
  let i = 0; while (i < 11 && utc >= list[i + 1].t) i++;
  const next = i < 11 ? list[i + 1].t : terms(sajuYear + 1)[0].t;
  const year = ganzhiYear(sajuYear), month = ganzhiMonth(year.stem, list[i].branch);
  const dd = new Date(Date.UTC(y, m - 1, d + (late ? 1 : 0))), day = ganzhiDayFromGregorian(dd.getUTCFullYear(), dd.getUTCMonth() + 1, dd.getUTCDate());
  const hour = late ? ganzhiHour(day.stem, "자") : branch ? ganzhiHour(day.stem, branch) : null;
  const near = [list[i], { name: i < 11 ? list[i + 1].name : "입춘", t: next }].find((b) => new Date(b.t + KST).toISOString().slice(0, 10) === new Date(utc + KST).toISOString().slice(0, 10));
  return { year, month, day, hour, sajuYear, prev: list[i].t, next, utc, near: near && { name: near.name, at: new Date(near.t + KST).toISOString().slice(11, 16) } };
}
export const dayPillar = (y, m, d) => ganzhiDayFromGregorian(y, m, d);
export const monthPillar = (y, m) => { const r = saju({ y, m, d: 20 }); return r.month; };
export const yearPillar = (y) => ganzhiYear(y);
/** 대운: 양의 해 남자·음의 해 여자는 다음 절기로, 반대는 지난 절기로 간 날수 ÷ 3 */
export function daewoon(r, male) {
  const yang = STEMS.indexOf(r.year.stem) % 2 === 0, fwd = yang === male, days = Math.abs((fwd ? r.next : r.prev) - r.utc) / 864e5, start = Math.max(1, Math.round(days / 3)), si = STEMS.indexOf(r.month.stem), bi = BRANCHES.indexOf(r.month.branch);
  return Array.from({ length: 8 }, (_, k) => { const n = (k + 1) * (fwd ? 1 : -1); return { age: start + k * 10, stem: STEMS[mod(si + n, 10)], branch: BRANCHES[mod(bi + n, 12)] }; });
}
const GEN = { 목: "화", 화: "토", 토: "금", 금: "수", 수: "목" }, OVER = { 목: "토", 화: "금", 토: "수", 금: "목", 수: "화" };
/** 십성: 일간에서 본 다른 글자의 관계 */
export function tenGod(dayStem, stem) { const a = STEM_ELEM[dayStem], b = STEM_ELEM[stem], same = STEMS.indexOf(dayStem) % 2 === STEMS.indexOf(stem) % 2; return a === b ? (same ? "비견" : "겁재") : GEN[a] === b ? (same ? "식신" : "상관") : OVER[a] === b ? (same ? "편재" : "정재") : OVER[b] === a ? (same ? "편관" : "정관") : (same ? "편인" : "정인"); }
export const mainStem = (branch) => HIDDEN_STEMS[branch][0][0];
/** 지지끼리: 합 / 충 / 삼합 / 없음 */
export function meet(a, b) { const i = BRANCHES.indexOf(a), j = BRANCHES.indexOf(b); return (i + j) % 12 === 1 ? "합" : mod(i - j, 12) === 6 ? "충" : i !== j && mod(i - j, 4) === 0 ? "삼합" : ""; }
/** 음력 → 양력. 브라우저의 단기력 달력으로 찾는다. 2017년 음력 2월만 브라우저가 하루 늦어 바로잡는다. */
export function lunarToSolar(y, m, d, leap = false) {
  const f = new Intl.DateTimeFormat("ko-KR-u-ca-dangi", { timeZone: "UTC", year: "numeric", month: "numeric", day: "numeric" }); if (f.resolvedOptions().calendar !== "dangi") return null;
  for (let t = Date.UTC(y, m - 1, d) + 10 * 864e5, k = 0; k < 85; k++, t += 864e5) { const p = Object.fromEntries(f.formatToParts(new Date(t)).map((x) => [x.type, x.value])); const lp = /윤|bis/.test(p.month); if (+(p.relatedYear || p.year) === y && +p.month.replace(/\D/g, "") === m && lp === leap) { let r = t + (d - +p.day) * 864e5; if (y === 2017 && m === 2) r -= 864e5; const q = Object.fromEntries(f.formatToParts(new Date(r)).map((x) => [x.type, x.value])); if (+q.month.replace(/\D/g, "") !== m && !(y === 2017 && (m === 2 || m === 1))) return null; const z = new Date(r); return { y: z.getUTCFullYear(), m: z.getUTCMonth() + 1, d: z.getUTCDate() }; } }
  return null;
}
