"use client";
// 홈과 모음 페이지가 함께 쓰는 틀. 목록은 scripts/hub/shelves.mjs 가 만든 shelves.json 에서 온다.
import { useEffect, useMemo, useState } from "react";
import data from "../lib/shelves.json";
import READ from "../lib/readPages.json";
import "./hub.css";
const { items, shelves } = data, href = (s) => `/tools/${s}/`, KEY = "ff-hub-recent";
const NAV = [["/games/", "놀이"], ["/tests/", "테스트"], ["/calculators/", "계산기"], ["/utils/", "도구"]];
const seen = (slug) => { try { const a = JSON.parse(localStorage.getItem(KEY) || "[]").filter((s) => s !== slug); localStorage.setItem(KEY, JSON.stringify([slug, ...a].slice(0, 8))); } catch {} stamp(slug); window.amplitude?.track?.("service_open", { tool: slug }); };
// 오늘의 입장권: 오늘 고른 세 가지를 다 열면 하루 개근. 이 기기에만 저장한다
const TK = "ff-ticket", dayNo = (d = new Date()) => Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5);
const ticket = () => { let t = null; try { t = JSON.parse(localStorage.getItem(TK)); } catch {} const n = dayNo(); t = t && Array.isArray(t.got) ? t : { got: [], streak: 0, last: 0 }; if (t.day !== n) t = { ...t, day: n, got: [] }; if (t.last < n - 1) t.streak = 0; return t; };
function stamp(slug) { const want = todays(dayNo()).map((x) => x[1]); if (!want.includes(slug)) return; const t = ticket(); if (!t.got.includes(slug)) t.got.push(slug); if (t.last !== t.day && want.every((s) => t.got.includes(s))) { t.streak++; t.last = t.day; } try { localStorage.setItem(TK, JSON.stringify(t)); } catch {} }

export function Top() {
  return (
    <header className="h-top">
      <div className="awning" aria-hidden="true" />
      <div className="h-in"><a className="h-brand" href="/">FUNNYFUNNY <span>CLOUD</span></a><nav aria-label="주 메뉴">{NAV.map(([u, n]) => <a key={u} href={u}>{n}</a>)}</nav></div>
    </header>
  );
}
export function Foot() {
  return (
    <footer className="h-foot"><div className="h-in">
      <p><b>FUNNYFUNNY CLOUD</b><br />가입 없이 바로 쓰는 놀이와 도구를 만들어요.<br />만든 사람 AshLight, <a href="mailto:ashlight2510@gmail.com">ashlight2510@gmail.com</a></p>
      <nav aria-label="아래 메뉴"><a href="/blog/">블로그</a><a href="/policy/">운영 정책</a><a href="/privacy/">개인정보처리방침</a><a href="/terms/">이용약관</a><a href="/copyright/">저작권</a></nav>
    </div></footer>
  );
}
function Card({ slug, eager }) {
  const t = items[slug];
  return <li><a className="h-card" href={href(slug)} onClick={() => seen(slug)}><span className="pic">{t.img ? <img src={t.img} alt="" width="400" height="300" loading={eager ? "eager" : "lazy"} /> : <i aria-hidden="true">{t.icon || "🎈"}</i>}</span><strong>{t.name}</strong></a></li>;
}
function Row({ slug }) { const t = items[slug]; return <li><a className="h-row" href={href(slug)} onClick={() => seen(slug)}><i aria-hidden="true">{t.icon || "🔧"}</i><span>{t.name}</span></a></li>; }
export function Shelf({ s, wide }) {
  if (!s.slugs.length) return null;
  return (
    <section className="h-shelf" id={s.id}><div className="t"><h2>{s.name}</h2>{s.line && <p>{s.line}</p>}</div>
      {s.list ? <ul className="h-rows">{s.slugs.map((x) => <Row key={x} slug={x} />)}</ul> : <ul className={"h-cards" + (wide ? " wide" : "")}>{s.slugs.map((x) => <Card key={x} slug={x} />)}</ul>}
    </section>
  );
}
const norm = (s) => s.toLowerCase().replace(/\s/g, "");
function find(q) { const k = norm(q); return Object.keys(items).map((s) => { const t = items[s], n = norm(t.name); return [s, n.startsWith(k) ? 3 : n.includes(k) ? 2 : norm(t.desc).includes(k) || s.includes(k) ? 1 : 0]; }).filter((x) => x[1]).sort((a, b) => b[1] - a[1]).map((x) => x[0]); }
const pickOf = (ids, n) => { const a = shelves.filter((s) => ids.includes(s.id)).flatMap((s) => s.slugs).filter((s) => items[s].img); return a[n % a.length]; };

const todays = (n) => [["오늘의 놀이", pickOf(["play", "games"], n)], ["오늘의 테스트", pickOf(["egg", "me"], n * 3 + 1)], ["오늘의 이야기", pickOf(["whatif", "fortune"], n * 5 + 2)]];
// 자주 필요한 계산과 운세. 12월부터 2월까지는 새해 이야기로 바꿔 보여 준다
const NEED = [["saju", "🐑", "2027년 띠별 운세", "쥐띠부터 돼지띠까지, 삼재도 확인"], ["salary-tax", "💸", "2027년 내 월급", "연봉에서 얼마를 떼고 받을까"], ["tax", "🧾", "5월에 돌려받을 세금", "프리랜서와 부업 직장인"], ["severance", "🎁", "퇴직금 얼마일까", "입사일과 월급만 넣으면 끝"], ["unemployment", "🛟", "실업급여 계산", "하루 금액과 받는 기간"], ["birth", "🎂", "내 만 나이", "다음 생일까지 며칠 남았을까"]];
const DUEL = [["duel", "오늘은 모두 같은 문제"], ["mahjong", "오늘의 판, 모두 같은 패"], ["smash", "밥그릇을 누가 더 오래 지키나"], ["color-random", "몇 단계까지 보이나"], ["reaction-test", "0.001초 싸움"], ["murim", "오늘 상대는 모두 같아요"], ["typing", "누가 더 빠를까"], ["couple-name", "우리 이름 점수는"], ["chat-style", "답을 비교하면 케미가 나와요"]];

export function Home() {
  const [q, setQ] = useState(""), [day, setDay] = useState(null), [recent, setRecent] = useState([]), [tk, setTk] = useState(null);
  useEffect(() => { const d = new Date(); setDay({ n: Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5), text: `${d.getMonth() + 1}월 ${d.getDate()}일` }); setQ(new URLSearchParams(location.search).get("q") || ""); try { setRecent(JSON.parse(localStorage.getItem(KEY) || "[]").filter((s) => items[s])); } catch {} }, []);
  useEffect(() => { const f = () => { setTk(ticket()); const d = new Date(); setDay((o) => (o && o.n !== dayNo(d) ? { n: dayNo(d), text: `${d.getMonth() + 1}월 ${d.getDate()}일` } : o)); }; f(); addEventListener("pageshow", f); document.addEventListener("visibilitychange", f); if (!document.querySelector("script[data-share]")) { const e = document.createElement("script"); e.src = "/assets/share.js"; e.dataset.share = "1"; document.head.append(e); } return () => { removeEventListener("pageshow", f); document.removeEventListener("visibilitychange", f); }; }, []);
  useEffect(() => { // Dable 추천 광고
    const id = "dablewidget_6Xgdpy6o_37Jam9xo", w = window; if (!w.dable) { w.dable = function () { (w.dable.q = w.dable.q || []).push(arguments); }; const e = document.createElement("script"); e.async = true; e.charset = "utf-8"; e.src = "//static.dable.io/dist/plugin.min.js"; document.head.append(e); }
    w.dable("setService", "funnyfunny.cloud"); w.dable("renderWidgetByWidth", id, { ignore_items: true });
  }, []);
  const n = day?.n ?? 0, hits = useMemo(() => (q.trim() ? find(q) : null), [q]);
  const today = todays(n), got = tk?.got || [], full = today.every(([, s]) => got.includes(s)), newYear = !day || [11, 0, 1].includes(new Date().getMonth());
  const send = () => window.ffShare?.({ text: full ? `오늘의 입장권 도장 3개 다 모았어요, ${tk.streak}일째 개근` : `오늘의 입장권: ${today.map(([, s]) => items[s].name).join(", ")}` });
  const any = () => { const a = shelves.filter((s) => !s.list).flatMap((s) => s.slugs), s = a[Math.floor(Math.random() * a.length)]; seen(s); location.href = href(s); };
  const byId = (id) => shelves.find((s) => s.id === id);
  return (
    <div className="h"><Top />
      <main>
        <div className="h-hero"><div className="h-in">
          <div className="say"><h1>오늘은 뭐 하고{" "}<br />놀까요?</h1>
            <form role="search" onSubmit={(e) => { e.preventDefault(); if (hits?.length) { seen(hits[0]); location.href = href(hits[0]); } }}><label className="sr" htmlFor="q">찾기</label><input id="q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="타로, 월급, HEIC 찾기" autoComplete="off" /></form>
            <button type="button" onClick={any}>아무거나 하나 열기</button></div>
          <div className="h-ticket" hidden={!!hits} style={{ opacity: day ? 1 : 0 }}><p className="stub"><span>오늘의 입장권</span><b>{day?.text}</b></p><ul>{today.map(([k, s]) => s && <li key={k}><a href={href(s)} onClick={() => seen(s)}><img src={items[s].img} alt="" width="400" height="300" /><span><small>{k}</small><strong>{items[s].name}</strong></span>{got.includes(s) && <em>도장 쾅</em>}</a></li>)}</ul><div className="tkf"><p>{full ? <><b>{tk.streak}일째 개근!</b> 내일 새 입장권이 나와요.</> : <>세 곳을 다 열면 개근 도장.{tk?.streak > 0 && <b> 어제까지 {tk.streak}일째</b>}</>}</p><button type="button" onClick={send}>공유</button></div></div>
        </div></div>
        <div className="h-in body">
          {hits ? <section className="h-shelf" aria-live="polite"><div className="t"><h2>{hits.length ? `${hits.length}개를 찾았어요` : "딱 맞는 게 없어요"}</h2>{!hits.length && <p>다른 말로 찾거나 아래 모음에서 골라 보세요.</p>}</div>{hits.length ? <ul className="h-rows">{hits.map((s) => <Row key={s} slug={s} />)}</ul> : <p className="links">{NAV.map(([u, t]) => <a key={u} href={u}>{t}</a>)}</p>}</section> : <>
            {recent.length > 0 && <Shelf s={{ id: "recent", name: "최근에 연 것", list: true, slugs: recent }} />}
            <section className="h-shelf"><div className="t"><h2>{newYear ? "새해맞이로 볼 것" : "이럴 때 꺼내 쓰세요"}</h2><p>{newYear ? "2027년 운세와 새 요율을 담았어요" : "월급날, 퇴사하는 날, 생일에"}</p></div><ul className="h-need">{NEED.map(([s, i, t, d]) => <li key={s}><a href={href(s)} onClick={() => seen(s)}><i aria-hidden="true">{i}</i><span><strong>{t}</strong>{d}</span></a></li>)}</ul>{newYear && <p className="links more">{READ.map((r) => <a key={r.slug} href={`/read/${r.slug}/`}>{r.name}</a>)}</p>}</section>
            <Shelf s={byId("play")} /><Shelf s={byId("egg")} />
            <section className="h-duel"><div className="t"><h2>친구한테 이기고 싶을 때</h2><p>먼저 하고 결과 링크를 보내세요. 친구 화면에 내 기록이 떠요.</p></div><ul>{DUEL.map(([s, d]) => <li key={s}><a href={href(s)} onClick={() => seen(s)}><strong>{items[s].name}</strong>{d}</a></li>)}</ul></section>
            <section className="h-big" aria-label="함께 만든 큰 서비스"><a href="https://chess.funnyfunny.cloud/"><strong>말들이싸운다</strong><span>잡으면 한판 쇼가 나는 아레나 체스. 말이 직접 싸워요.</span></a><a href="https://trip.funnyfunny.cloud/explore/"><strong>풍경너머</strong><span>지도와 후기, 거리뷰로 여행지를 먼저 가 봐요.</span></a></section>
            <Shelf s={byId("games")} /><Shelf s={byId("whatif")} /><Shelf s={byId("party")} />
            <aside className="h-ad" aria-label="광고"><span>광고</span><div id="dablewidget_6Xgdpy6o_37Jam9xo" data-widget_id-pc="6Xgdpy6o" data-widget_id-mo="37Jam9xo" /></aside>
            <Shelf s={byId("me")} /><Shelf s={byId("fortune")} /><Shelf s={byId("daily")} /><Shelf s={byId("food")} />
            {["file", "media", "salary", "bank", "life", "date", "body"].map((id) => <Shelf key={id} s={byId(id)} />)}</>}
        </div>
      </main><Foot /></div>
  );
}
export function Collection({ page, title, lede, extra }) {
  const mine = page.flatMap((k) => shelves.filter((s) => s.page === k && s.slugs.length));
  return <div className="h"><Top /><main className="h-in body col"><h1>{title}</h1><p className="lede">{lede}</p>{mine.length > 1 && <p className="links">{mine.map((s) => <a key={s.id} href={`#${s.id}`}>{s.name}</a>)}</p>}{mine.map((s) => <Shelf key={s.id} s={s} wide />)}{extra}</main><Foot /></div>;
}
