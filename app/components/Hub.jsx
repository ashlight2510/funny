"use client";
// 홈과 모음 페이지가 함께 쓰는 틀. 목록은 scripts/hub/shelves.mjs 가 만든 shelves.json 에서 온다.
import { useEffect, useMemo, useState } from "react";
import data from "../lib/shelves.json";
import "./hub.css";
const { items, shelves } = data, href = (s) => `/tools/${s}/`, KEY = "ff-hub-recent";
const NAV = [["/games/", "놀이"], ["/tests/", "테스트"], ["/calculators/", "계산기"], ["/utils/", "도구"]];
const seen = (slug) => { try { const a = JSON.parse(localStorage.getItem(KEY) || "[]").filter((s) => s !== slug); localStorage.setItem(KEY, JSON.stringify([slug, ...a].slice(0, 8))); } catch {} window.amplitude?.track?.("service_open", { tool: slug }); };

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

export function Home() {
  const [q, setQ] = useState(""), [day, setDay] = useState(null), [recent, setRecent] = useState([]);
  useEffect(() => { const d = new Date(); setDay({ n: Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5), text: `${d.getMonth() + 1}월 ${d.getDate()}일` }); setQ(new URLSearchParams(location.search).get("q") || ""); try { setRecent(JSON.parse(localStorage.getItem(KEY) || "[]").filter((s) => items[s])); } catch {} }, []);
  useEffect(() => { // Dable 추천 광고
    const id = "dablewidget_6Xgdpy6o_37Jam9xo", w = window; if (!w.dable) { w.dable = function () { (w.dable.q = w.dable.q || []).push(arguments); }; const e = document.createElement("script"); e.async = true; e.charset = "utf-8"; e.src = "//static.dable.io/dist/plugin.min.js"; document.head.append(e); }
    w.dable("setService", "funnyfunny.cloud"); w.dable("renderWidgetByWidth", id, { ignore_items: true });
  }, []);
  const n = day?.n ?? 0, hits = useMemo(() => (q.trim() ? find(q) : null), [q]);
  const today = [["오늘의 놀이", pickOf(["play", "games"], n)], ["오늘의 테스트", pickOf(["egg", "me"], n * 3 + 1)], ["오늘의 이야기", pickOf(["whatif", "fortune"], n * 5 + 2)]];
  const any = () => { const a = shelves.filter((s) => !s.list).flatMap((s) => s.slugs), s = a[Math.floor(Math.random() * a.length)]; seen(s); location.href = href(s); };
  const byId = (id) => shelves.find((s) => s.id === id);
  return (
    <div className="h"><Top />
      <main>
        <div className="h-hero"><div className="h-in">
          <div className="say"><h1>오늘은 뭐 하고<br />놀까요?</h1>
            <form role="search" onSubmit={(e) => { e.preventDefault(); if (hits?.length) { seen(hits[0]); location.href = href(hits[0]); } }}><label className="sr" htmlFor="q">찾기</label><input id="q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="타로, 월급, HEIC 찾기" autoComplete="off" /></form>
            <button type="button" onClick={any}>아무거나 하나 열기</button></div>
          <div className="h-ticket" hidden={!!hits} style={{ opacity: day ? 1 : 0 }}><p className="stub"><span>오늘의 입장권</span><b>{day?.text}</b></p><ul>{today.map(([k, s]) => s && <li key={k}><a href={href(s)} onClick={() => seen(s)}><img src={items[s].img} alt="" width="400" height="300" /><span><small>{k}</small><strong>{items[s].name}</strong></span></a></li>)}</ul></div>
        </div></div>
        <div className="h-in body">
          {hits ? <section className="h-shelf" aria-live="polite"><div className="t"><h2>{hits.length ? `${hits.length}개를 찾았어요` : "딱 맞는 게 없어요"}</h2>{!hits.length && <p>다른 말로 찾거나 아래 모음에서 골라 보세요.</p>}</div>{hits.length ? <ul className="h-rows">{hits.map((s) => <Row key={s} slug={s} />)}</ul> : <p className="links">{NAV.map(([u, t]) => <a key={u} href={u}>{t}</a>)}</p>}</section> : <>
            {recent.length > 0 && <Shelf s={{ id: "recent", name: "최근에 연 것", list: true, slugs: recent }} />}
            <Shelf s={byId("play")} /><Shelf s={byId("egg")} />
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
