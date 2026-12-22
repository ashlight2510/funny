// 술자리 유형 테스트: 고를 때마다 3D 술상에 물건이 하나씩 놓인다.
import path from "node:path"; import { createRequire } from "node:module";
import { page, write, ver, AD, nextList, faqList, ROOT } from "../kit/shell.mjs";

export const TYPES = {
  host: { n: "불판 지휘관", i: "🔥", s: "집게를 놓지 않는 사람", d: "예약, 주문, 굽기, 2차 동선까지 머릿속에 순서가 있어요. 당신이 자리에 앉는 순간 다들 메뉴판을 덮습니다. 정작 본인은 식은 고기를 먹고 있을 때가 많아요.", say: "지금 뒤집으면 안 돼. 30초만.", tip: "오늘은 집게를 한 번 넘겨 보세요. 조금 타도 맛있어요.", give: "주문과 불 조절을 맡고", does: "주문과 불 조절을 맡아요", good: "food", bad: "home" },
  food: { n: "안주 탐험가", i: "🍢", s: "술은 거들 뿐, 본체는 안주", d: "술집을 고르는 기준이 술이 아니라 계란찜의 높이예요. 메뉴판을 책처럼 읽고, 볶음밥 타이밍을 절대 놓치지 않습니다. 당신이 '여기 맛있다'고 하면 그 집은 단골집이 돼요.", say: "잠깐, 국물 남기지 마. 사리 넣을 거야.", tip: "먹기 전에 사진 한 장. 다음 약속 장소 고를 때 모두가 고마워해요.", give: "볶음밥 타이밍을 잡고", does: "볶음밥 타이밍을 잡아요", good: "host", bad: "sober" },
  home: { n: "1차 귀가 요정", i: "🚇", s: "인사할 땐 이미 지하철", d: "짧고 굵게 즐기고 사라져요. 의리가 없는 게 아니라 내일의 나와 한 약속을 지키는 중입니다. 다음 날 단톡방에서 제일 멀쩡한 사람도 당신이에요.", say: "나 화장실 좀. (그리고 집)", tip: "일어나기 10분 전에 말해 두면 붙잡는 사람이 줄어요.", give: "딱 좋을 때 끊어 주고", does: "딱 좋을 때 끊어 줘요", good: "sober", bad: "mc" },
  talk: { n: "심야 상담소장", i: "🌙", s: "의자를 돌려 앉는 순간 상담 시작", d: "시끄러운 자리에서도 한 사람의 표정을 봅니다. '사실은 말이야'가 나올 때까지 기다릴 줄 알아요. 다음 날 고맙다는 개인톡을 제일 많이 받는 사람이에요.", say: "그래서 걔한테는 말했어?", tip: "듣기만 하다 집에 오면 나만 무거워져요. 오늘은 내 얘기도 하나 꺼내세요.", give: "속 얘기를 꺼내게 하고", does: "속 얘기를 꺼내게 해요", good: "quiet", bad: "food" },
  mc: { n: "건배 사회자", i: "🎤", s: "3초 정적을 못 견디는 사람", d: "처음 보는 사람 둘 사이에 공통점을 만들어 내는 재주가 있어요. 건배사, 게임, 노래방 첫 곡이 모두 당신 몫입니다. 집에 돌아와 불을 켜면 갑자기 조용해져서 조금 허전하기도 해요.", say: "자자, 잔 비었어? 물이라도 들어!", tip: "정적도 자리의 일부예요. 한 번쯤 남이 웃길 차례를 주세요.", give: "어색한 3초를 지워 주고", does: "어색한 3초를 지워 줘요", good: "care", bad: "quiet" },
  sober: { n: "논알콜 실세", i: "🥤", s: "콜라로 제일 재밌게 노는 사람", d: "안 마시거나 거의 안 마시는데 제일 크게 웃어요. 어제 누가 무슨 말을 했는지 정확히 기억하는 유일한 사람이기도 합니다. 모두가 당신 앞에서는 말을 조심하게 될지도 몰라요.", say: "나 이거 다 기억한다?", tip: "'한 잔만'에는 이유를 대지 않아도 돼요. '나는 콜라가 좋아'면 충분합니다.", give: "마지막까지 또렷하게 기억하고", does: "마지막까지 또렷하게 기억해요", good: "care", bad: "talk" },
  quiet: { n: "구석자리 관찰자", i: "👀", s: "말은 적고 본 건 많다", d: "벽에 등을 기대고 테이블 전체를 봐요. 조용해서 심심한 줄 알지만 사실 제일 재밌게 보고 있습니다. 한 시간에 한 번 던지는 한마디가 그날의 명언이 돼요.", say: "근데 아까 그 얘기, 둘이 똑같은 말 한 거 아냐?", tip: "재밌었으면 말로 한 번 해 주세요. 표정만으로는 몰라요.", give: "한마디로 상황을 정리하고", does: "한마디로 상황을 정리해요", good: "talk", bad: "host" },
  care: { n: "귀가 지킴이", i: "🧤", s: "모두 집에 보내고 마지막에 가는 사람", d: "물잔이 비는 속도를 보고 있어요. 겉옷, 휴대폰, 택시 번호까지 챙깁니다. 다들 당신이 있으면 마음을 놓는데, 정작 당신은 편하게 풀어진 적이 별로 없어요.", say: "도착하면 톡해. 안 하면 전화한다.", tip: "다음 모임에서는 챙김 당번을 정해서 돌아가며 해 보세요.", give: "물과 택시를 챙기고", does: "물과 택시를 챙겨요", good: "mc", bad: "talk" },
};
// [시각, 상황, [[대답, 주 유형, 보조 유형, 물건, 영수증 글자] x4]]
export const QS = [
  ["18:40", "단톡방에 “오늘 한잔?”이 떴어요", [["“어디? 내가 예약할게”", "host", "mc", "menu", "예약 전화"], ["“거기 뭐가 맛있는데?”", "food", "quiet", "menu", "메뉴 검색"], ["“좋지. 나 9시엔 일어난다”", "home", "sober", "phone", "귀가 예고"], ["“왜, 무슨 일 있어?”", "talk", "care", "phone", "안부 확인"]]],
  ["19:05", "가게에 도착했어요. 어디 앉죠?", [["집게가 손에 잡히는 불판 앞", "host", "care", "grill", "집게 자리"], ["등을 기댈 수 있는 구석 벽 쪽", "quiet", "home", "cushion", "구석 자리"], ["양쪽이랑 다 떠들 수 있는 한가운데", "mc", "talk", "mic", "가운데 자리"], ["물통이랑 앞접시 옆자리", "care", "food", "water", "물통 옆자리"]]],
  ["19:15", "첫 주문이 나왔어요", [["콜라 잔을 제일 먼저 든다", "sober", "mc", "cola", "콜라"], ["건배보다 안주 상태부터 본다", "food", "host", "stew", "찌개"], ["짧은 건배사를 이미 준비했다", "mc", "host", "beer", "건배사"], ["한 모금 마시고 분위기를 살핀다", "quiet", "sober", "beer", "한 모금"]]],
  ["20:10", "옆 사람이 작게 한숨을 쉬었어요", [["“뭔데” 하고 의자를 돌린다", "talk", "quiet", "soju", "의자 돌리기"], ["말없이 물잔을 채워 준다", "care", "talk", "water", "물 한 잔"], ["제일 맛있는 조각을 올려 준다", "food", "care", "skewer", "맛있는 조각"], ["지금이다. 게임을 시작한다", "mc", "food", "dice", "술 없는 게임"]]],
  ["20:50", "안주가 애매하게 남았어요", [["“볶음밥 되죠?”", "food", "host", "rice", "볶음밥"], ["먹을 사람 손 들게 하고 하나 더 시킨다", "host", "food", "stew", "추가 주문"], ["슬슬 가방을 무릎에 올린다", "home", "quiet", "bag", "가방 챙김"], ["제로콜라를 한 병 더 시킨다", "sober", "home", "cola", "제로콜라"]]],
  ["21:30", "누가 외쳐요. “2차 갈 사람!”", [["“조용한 데로 가자. 얘기 좀 하게”", "talk", "quiet", "candle", "조용한 2차"], ["이미 지하철 시간을 보고 있다", "home", "care", "phone", "막차 확인"], ["노래방 첫 곡이 정해져 있다", "mc", "talk", "mic", "노래방 첫 곡"], ["“커피면 갈게”", "sober", "talk", "coffee", "커피 2차"]]],
  ["22:20", "이야기가 꽤 깊어졌어요", [["“솔직히 말하면 나도 그랬어”", "talk", "mc", "tissue", "속 얘기"], ["듣다가 한마디로 정리해 버린다", "quiet", "sober", "candle", "명언 한마디"], ["누가 좀 취했는지 보고 있다", "care", "sober", "water", "상태 점검"], ["남은 메뉴와 막차 시간을 계산한다", "host", "home", "menu", "동선 계산"]]],
  ["23:10", "이제 집에 갈 시간이에요", [["다 태워 보내고 마지막에 간다", "care", "host", "taxi", "택시 배웅"], ["맨정신인 내가 택시 번호를 찍어 둔다", "sober", "care", "taxi", "번호판 사진"], ["벌써 집. 씻고 누웠다", "home", "sober", "cushion", "이불 속"], ["창밖을 보며 오늘 장면을 되감는다", "quiet", "talk", "taxi", "혼자 복기"]]],
  ["다음 날", "단톡방에 뭐라고 올리죠?", [["정산 금액과 계좌번호", "host", "care", "receipt", "깔끔한 정산"], ["“다들 살아 있어? 해장은 했고?”", "care", "food", "stew", "생존 확인"], ["제일 웃기게 나온 사진", "mc", "food", "phone", "흑역사 사진"], ["단톡 말고 한 사람에게 “어제 얘기, 잘될 거야”", "talk", "home", "tissue", "개인톡"]]],
  ["다음 주", "또 보자는 연락이 왔어요", [["“저번 그 집, 못 먹은 메뉴 있잖아”", "food", "home", "skewer", "못 먹은 메뉴"], ["“이번엔 낮에 볼까?”", "sober", "quiet", "coffee", "낮 약속"], ["“셋이서만 조용히 보자”", "quiet", "talk", "candle", "셋이서만"], ["“좋아. 일찍 시작해서 일찍 끝내자”", "home", "host", "bag", "이른 마감"]]],
];
// 주 유형 2점, 보조 1점. 비기면 뒤쪽 대답(밤이 깊어질수록 본모습)이 이긴다.
export function score(picks, QS) {
  const s = {}, last = {}; picks.forEach((p, i) => { const [, a, b] = QS[i][2][p]; s[a] = (s[a] || 0) + 2; s[b] = (s[b] || 0) + 1; last[a] = i; });
  return Object.entries(s).sort((x, y) => y[1] - x[1] || (last[y[0]] ?? -1) - (last[x[0]] ?? -1));
}

const scene = `
import * as T from "three";
import { createStage, free } from "./src/stage.js";
import { ease } from "./src/util.js";
export function open(host) {
  const st = createStage(host, { bg: "#17384a", cam: [0, 7.4, 8.6], look: [0, .1, .35], fov: 34, floor: null, wide: 8.4 });
  const { mesh, mat } = st, cyl = (a, b, h, n = 36) => new T.CylinderGeometry(a, b, h, n), box = (x, y, z) => new T.BoxGeometry(x, y, z);
  mesh(cyl(4.1, 4.1, .28, 72), "#b87a45", [0, -.14, 0]); mesh(cyl(4.18, 4.18, .2, 72), "#6d4426", [0, -.2, 0]); mesh(cyl(1.5, 1.9, .7), "#5c3b22", [0, -.65, 0]);
  const root = new T.Group(); st.scene.add(root);
  const glass = (c, o = .35) => mat(c, { transparent: true, opacity: o, roughness: .08, depthWrite: false });
  const lathe = (p) => new T.LatheGeometry(p.map(([x, y]) => new T.Vector2(x, y)), 36);
  const plate = (g, r = .8) => { mesh(cyl(r, r * .72, .12), "#fffdf6", [0, .06, 0], g); };
  const make = {
    menu(g) { const a = mesh(box(.95, .06, 1.35), "#ff4b33", [-.44, .3, 0], g), b = mesh(box(.95, .06, 1.35), "#ff4b33", [.44, .3, 0], g); a.rotation.z = -.35; b.rotation.z = .35; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const l = mesh(box(.6, .02, .07), "#fff6de", [s * .44, .36, -.42 + i * .27], g); l.rotation.z = s * .35; } },
    phone(g) { const b = mesh(box(.72, .1, 1.35), "#0e2230", [0, .05, 0], g); mesh(box(.62, .02, 1.15), mat("#2aa9e0", { emissive: "#2aa9e0", emissiveIntensity: .5 }), [0, .11, 0], g); mesh(box(.42, .02, .16), "#fff6de", [-.05, .13, -.3], g); mesh(box(.42, .02, .16), "#ffb81c", [.06, .13, 0], g); },
    grill(g) { mesh(cyl(.95, .8, .3), "#3a4a52", [0, .15, 0], g); mesh(cyl(.82, .82, .04), mat("#ff4b33", { emissive: "#ff4b33", emissiveIntensity: .8 }), [0, .3, 0], g); for (let i = -3; i <= 3; i++) mesh(box(.05, .05, 1.75 - Math.abs(i) * .17), "#c9d3d6", [i * .23, .36, 0], g); [[-.35, -.3], [.3, -.1], [-.1, .4]].forEach(([x, z], i) => { const m = mesh(box(.5, .1, .28), "#b5543f", [x, .43, z], g); m.rotation.y = i; mesh(box(.5, .11, .07), "#ffd9c7", [x, .43, z], g).rotation.y = i; }); },
    cushion(g) { const m = mesh(new T.SphereGeometry(.75, 32, 20), "#16b892", [0, .26, 0], g); m.scale.set(1, .35, 1); mesh(new T.SphereGeometry(.09, 16, 12), "#ffb81c", [0, .52, 0], g); },
    mic(g) { const h = new T.Group(); h.rotation.z = 1.2; h.position.y = .35; g.add(h); mesh(cyl(.17, .11, 1.1), "#0e2230", [0, 0, 0], h); mesh(new T.SphereGeometry(.28, 24, 18), mat("#c9d3d6", { metalness: .6, roughness: .35 }), [0, .68, 0], h); mesh(cyl(.2, .2, .08), "#ffb81c", [0, .46, 0], h); },
    water(g) { mesh(cyl(.4, .36, 1), "#2aa9e0", [0, .5, 0], g); mesh(cyl(.42, .42, .12), "#fffdf6", [0, 1.06, 0], g); mesh(new T.TorusGeometry(.26, .06, 10, 24), "#fffdf6", [.46, .55, 0], g); mesh(cyl(.24, .19, .5), glass("#dff4ff", .5), [-.75, .25, .3], g); mesh(cyl(.2, .17, .32), glass("#7fd0f2", .8), [-.75, .18, .3], g); },
    cola(g) { mesh(cyl(.38, .3, 1.05), glass("#ffffff", .3), [0, .53, 0], g); mesh(cyl(.33, .27, .82), "#3b1710", [0, .45, 0], g); mesh(box(.2, .2, .2), glass("#ffffff", .8), [.08, .88, .05], g).rotation.set(.4, .5, 0); mesh(cyl(.035, .035, 1.35, 12), "#ff4b33", [.12, .95, -.05], g).rotation.z = -.22; },
    beer(g) { mesh(cyl(.42, .4, 1), glass("#fff3c9", .35), [0, .5, 0], g); mesh(cyl(.37, .35, .8), "#ffb81c", [0, .43, 0], g); mesh(cyl(.4, .38, .18), "#fffdf6", [0, .92, 0], g); [[-.18, .1], [.2, 0], [0, -.2]].forEach(([x, z]) => mesh(new T.SphereGeometry(.17, 16, 12), "#fffdf6", [x, 1.02, z], g)); mesh(new T.TorusGeometry(.27, .07, 12, 24), glass("#fff3c9", .7), [.5, .5, 0], g); },
    stew(g) { mesh(cyl(.78, .6, .42), "#2b2320", [0, .21, 0], g); mesh(cyl(.68, .68, .05), "#d9431f", [0, .42, 0], g); [[-.3, .1], [.2, .25], [.1, -.3]].forEach(([x, z], i) => mesh(box(.26, .16, .26), "#fff6de", [x, .47, z], g).rotation.y = i); [[.4, -.05], [-.15, .4], [-.35, -.25]].forEach(([x, z]) => mesh(cyl(.09, .09, .06, 12), "#4aa84a", [x, .48, z], g)); for (const s of [-1, 1]) mesh(box(.3, .12, .3), "#2b2320", [s * .86, .3, 0], g); },
    soju(g) { mesh(lathe([[0, 0], [.27, 0], [.29, .05], [.29, .85], [.2, 1.08], [.11, 1.25], [.11, 1.5], [0, 1.5]]), mat("#2f9e5f", { roughness: .12, transparent: true, opacity: .88 }), [0, 0, 0], g); mesh(cyl(.297, .297, .42), "#fffdf6", [0, .48, 0], g); mesh(cyl(.3, .3, .1), "#ffb81c", [0, .48, 0], g); mesh(cyl(.13, .13, .12), "#c9d3d6", [0, 1.55, 0], g); mesh(cyl(.17, .13, .27), glass("#dff4ff", .65), [.62, .14, .3], g); },
    skewer(g) { plate(g, .85); [-.32, 0, .32].forEach((z, k) => { const s = new T.Group(); s.position.set(0, .22, z); s.rotation.y = .12 * (k - 1); g.add(s); mesh(cyl(.025, .025, 1.7, 8), "#e3c08a", [.1, 0, 0], s).rotation.z = Math.PI / 2; ["#c9713b", "#4aa84a", "#c9713b", "#ffb81c"].forEach((c, i) => mesh(box(.26, .19, .24), c, [-.5 + i * .3, 0, 0], s)); }); },
    dice(g) { [[-.3, 0, "#ff4b33"], [.35, .2, "#fffdf6"]].forEach(([x, z, c], i) => { const d = new T.Group(); d.position.set(x, .25, z); d.rotation.y = i + .3; g.add(d); mesh(box(.5, .5, .5), c, [0, 0, 0], d); const p = i ? "#0e2230" : "#fffdf6"; [[-.13, -.13], [.13, .13], [0, 0]].forEach(([a, b]) => mesh(cyl(.05, .05, .02, 14), p, [a, .255, b], d)); mesh(cyl(.06, .06, .02, 14), p, [0, 0, .255], d).rotation.x = Math.PI / 2; }); },
    rice(g) { mesh(cyl(.9, .75, .16), "#2b2320", [0, .08, 0], g); const m = mesh(new T.SphereGeometry(.68, 32, 16), "#f0a04b", [0, .16, 0], g); m.scale.y = .42; const w = mesh(new T.SphereGeometry(.42, 24, 12), "#fffdf6", [0, .4, 0], g); w.scale.y = .2; const y = mesh(new T.SphereGeometry(.17, 20, 14), "#ffb81c", [0, .48, 0], g); y.scale.y = .6; mesh(box(1, .06, .1), "#c9d3d6", [.9, .3, .2], g).rotation.z = .3; },
    bag(g) { mesh(box(1.1, .8, .5), "#ffb81c", [0, .4, 0], g); mesh(box(1.12, .32, .54), "#e09a00", [0, .66, 0], g); mesh(new T.TorusGeometry(.32, .06, 10, 28, Math.PI), "#8a5a34", [0, .8, 0], g); mesh(box(.18, .16, .06), "#fff6de", [0, .52, .28], g); },
    candle(g) { mesh(cyl(.32, .3, .5), glass("#ffd98a", .45), [0, .25, 0], g); mesh(cyl(.25, .25, .3), "#fff6de", [0, .17, 0], g); const f = mesh(new T.SphereGeometry(.09, 16, 12), new T.MeshBasicMaterial({ color: "#ffb81c" }), [0, .45, 0], g); f.scale.y = 1.8; f.castShadow = false; const l = new T.PointLight("#ffb14a", 5, 4); l.position.y = .8; g.add(l); },
    coffee(g) { mesh(cyl(.7, .55, .08), "#fffdf6", [0, .04, 0], g); mesh(cyl(.42, .3, .5), "#fffdf6", [0, .32, 0], g); mesh(cyl(.37, .37, .03), "#5c3b22", [0, .56, 0], g); mesh(new T.TorusGeometry(.17, .05, 10, 24), "#fffdf6", [.46, .34, 0], g); },
    tissue(g) { mesh(box(1, .42, .62), "#2aa9e0", [0, .21, 0], g); mesh(box(.6, .02, .2), "#0e2230", [0, .43, 0], g); const t = mesh(new T.ConeGeometry(.3, .5, 5), "#fffdf6", [0, .6, 0], g); t.rotation.z = Math.PI; },
    taxi(g) { mesh(box(1.4, .36, .7), "#ffb81c", [0, .34, 0], g); mesh(box(.8, .32, .62), "#ffb81c", [-.05, .66, 0], g); mesh(box(.82, .2, .64), "#17384a", [-.05, .68, 0], g); mesh(box(.3, .13, .2), "#fffdf6", [-.05, .88, 0], g); for (const x of [-.42, .42]) for (const z of [-.34, .34]) { const w = mesh(cyl(.17, .17, .12, 20), "#0e2230", [x, .17, z], g); w.rotation.x = Math.PI / 2; } },
    receipt(g) { const m = mesh(box(.7, .03, 1.4), "#fffdf6", [0, .05, 0], g); m.rotation.y = .15; for (let i = 0; i < 6; i++) { const l = mesh(box(i === 5 ? .5 : .42, .01, .05), i === 5 ? "#ff4b33" : "#0e2230", [-.04, .075, -.5 + i * .19], g); l.rotation.y = .15; } },
  };
  const SPOT = [[-2.55, -1.7], [2.5, -1.65], [0, -2.6], [-3, .35], [3, .4], [-1.2, -.8], [1.25, -.7], [-1.7, 1.85], [1.75, 1.85], [0, 1.2]];
  let items = [], turn = 0; st.onTick((dt) => { turn += dt; root.rotation.y = Math.sin(turn * .22) * .16; }); root.add(...st.scene.children.filter((o) => o.isMesh));
  return {
    st,
    add(kind, i) { const g = new T.Group(); make[kind](g); g.position.set(SPOT[i][0], 7, SPOT[i][1]); g.rotation.y = (i * 1.7) % 1 - .5; g.scale.setScalar(1.22); root.add(g); items[i] = g; st.tween(.75, (k) => { const b = k < .6 ? 1 - (k / .6) ** 2 : Math.sin((k - .6) / .4 * Math.PI) * .09; g.position.y = b * 7; }, ease.line).then(() => { g.position.y = 0; st.shake(.05); }); },
    undo(i) { if (items[i]) { free(items[i]); items[i] = null; } },
    clear() { items.forEach((g) => g && free(g)); items = []; },
    party() { st.burst([0, 2, 0], 90); st.view([0, 6.6, 9.4], [0, .1, .3], 1.2); },
  };
}`;
const req = createRequire(path.join(ROOT, "scripts/play/package.json")), esbuild = req("esbuild");
await esbuild.build({ stdin: { contents: scene, resolveDir: path.join(ROOT, "scripts/play"), sourcefile: "scene.js" }, bundle: true, minify: true, format: "esm", target: "es2022", legalComments: "none", outfile: path.join(ROOT, "public/tools/alcohol/scene.js") });

const faq = [
  ["술을 안 마셔도 할 수 있나요?", "네. 마시는 양은 묻지 않고, 자리에서 어떻게 행동하는지만 봅니다. 콜라만 마시는 사람을 위한 유형도 있어요."],
  ["결과는 어떻게 정해지나요?", "대답마다 가까운 유형에 2점, 두 번째로 가까운 유형에 1점을 줍니다. 점수가 같으면 밤늦은 시간의 대답을 더 크게 봐요. 재미로 만든 분류이고 심리검사는 아닙니다."],
  ["친구와 비교하려면 어떻게 하나요?", "결과에서 ‘친구 부르기’를 누르면 내 유형이 담긴 링크가 만들어져요. 친구가 그 링크로 테스트를 끝내면 둘의 합석 결과가 나옵니다. 대답은 서버로 보내지 않아요."],
];
write("alcohol", page({
  slug: "alcohol", image: "/tools/alcohol/og.jpg", name: "술자리 유형 테스트", title: "술자리 유형 테스트: 나는 불판 지휘관일까, 귀가 요정일까", desc: "단톡방 “오늘 한잔?”부터 다음 날 정산까지, 하룻밤을 따라가며 고르는 술자리 유형 테스트. 고를 때마다 3D 술상이 차려지고 끝나면 영수증이 나와요. 술을 안 마셔도 됩니다.", cat: "EntertainmentApplication", faq,
  head: `<style>
.al h1{font-size:clamp(26px,6vw,40px);margin:0}.al .lede{margin:2px 0 12px;font-size:15px}
.al #bar{position:relative;height:clamp(210px,31vh,300px);border-radius:14px;overflow:hidden;background:#17384a;border:2px solid var(--ink)}
.al #bar canvas{display:block;width:100%;height:100%}
.al #clock{position:absolute;left:12px;top:10px;margin:0;padding:3px 12px;border-radius:7px;background:var(--sun);font:800 20px/1.5 var(--font-latin);z-index:2}
.al #count{position:absolute;right:14px;top:14px;margin:0;color:var(--paper);font:500 15px var(--font-latin);z-index:2}
.al #flat{position:absolute;inset:50px 12px 12px;margin:0;display:flex;flex-wrap:wrap;gap:8px;align-content:center;justify-content:center;color:var(--paper)}
.al #flat span{background:var(--ink);padding:4px 10px;border-radius:7px}
.al #q{margin:16px 0 10px;font-size:23px}
.al .opts{display:grid;gap:8px}.al .opts .btn{justify-content:flex-start;text-align:left;min-height:52px;background:var(--paper)}.al .opts .btn:hover{background:var(--sun)}
.al #back{margin-top:8px;border:0;background:none;padding:8px 0;font-size:15px;text-decoration:underline}
.al .friend{margin:0 0 12px;padding:10px 14px;border-radius:9px;background:var(--sun);font:400 17px/1.45 var(--font-play)}
.al .rc{background:#fffdf6;border:0;padding:26px 22px 34px;filter:drop-shadow(0 2px 0 rgba(14,34,48,.3)) drop-shadow(0 0 1px var(--ink));clip-path:polygon(0 0,100% 0,100% calc(100% - 10px),97.5% 100%,95% calc(100% - 10px),92.5% 100%,90% calc(100% - 10px),87.5% 100%,85% calc(100% - 10px),82.5% 100%,80% calc(100% - 10px),77.5% 100%,75% calc(100% - 10px),72.5% 100%,70% calc(100% - 10px),67.5% 100%,65% calc(100% - 10px),62.5% 100%,60% calc(100% - 10px),57.5% 100%,55% calc(100% - 10px),52.5% 100%,50% calc(100% - 10px),47.5% 100%,45% calc(100% - 10px),42.5% 100%,40% calc(100% - 10px),37.5% 100%,35% calc(100% - 10px),32.5% 100%,30% calc(100% - 10px),27.5% 100%,25% calc(100% - 10px),22.5% 100%,20% calc(100% - 10px),17.5% 100%,15% calc(100% - 10px),12.5% 100%,10% calc(100% - 10px),7.5% 100%,5% calc(100% - 10px),2.5% 100%,0 calc(100% - 10px));background:#fffdf6}
.al .rcw{background:var(--ink);border-radius:14px;padding:18px}
.al .rc h2{font-size:34px;margin:2px 0}.al .rc .t{text-align:center;border-bottom:2px dashed var(--ink);padding-bottom:14px;margin-bottom:12px}
.al .rc dl{margin:0;display:grid;gap:5px;font:500 15px/1.5 var(--font-latin)}.al .rc dl div{display:flex;gap:12px}.al .rc dt{width:62px;flex:none;color:var(--muted-on-paper)}.al .rc dd{margin:0}
.al .rc .sum{border-top:2px dashed var(--ink);margin-top:12px;padding-top:12px;text-align:center;font:400 19px/1.45 var(--font-play)}
.al .pair{background:var(--mint);border-radius:14px;padding:18px 20px}.al .pair p{margin:0}
@media(min-width:900px){.al #play{display:grid;grid-template-columns:1.15fr 1fr;gap:26px;align-items:start}.al #bar{height:460px}.al #q{margin-top:6px;font-size:28px}}
</style>`,
  body: `<div class="al">
<h1>술자리 유형 테스트</h1><p class="lede">하룻밤을 따라가며 10번 고르면 상이 차려져요. 안 마시는 사람도 환영.</p>
<p class="friend" id="friend" hidden></p>
<div id="play"><div id="bar"><p id="clock">18:40</p><p id="count">1 / 10</p><p id="flat" hidden></p></div>
<div><h2 id="q" tabindex="-1" aria-live="polite">${QS[0][1]}</h2><div class="opts" id="opts"></div><button type="button" class="btn" id="back" hidden>앞 질문으로</button></div></div>
<div id="result" hidden></div>
</div>
${AD}
${nextList([["bottle-spin", "🍾 병 돌리기", "다음 모임에서 바로 쓸 수 있는 3D 병 돌리기"], ["drink", "🍺 그때 마신 술, 지금 얼마?", "술값을 다른 데 썼다면 어땠을지 계산해요"], ["ego", "🪟 친구가 보는 나", "내가 고른 나와 친구가 고른 나를 겹쳐 봐요"]])}
<section><h2>여덟 가지 유형</h2><ul class="next">${Object.values(TYPES).map((t) => `<li class="panel" style="padding:14px 16px"><h3>${t.i} ${t.n}</h3>${t.s}</li>`).join("")}</ul></section>
<section class="prose"><h2>권하지 않아도 재밌는 자리</h2><p>잔을 채워 주기 전에 “뭐 마실래?”라고 먼저 물어보세요. 물이나 음료도 건배가 됩니다. 마셨다면 양과 상관없이 운전대는 잡지 않기로 해요.</p><p>술 때문에 일이나 관계가 자꾸 힘들어진다면 가까운 중독관리통합지원센터나 정신건강 위기상담전화 <a href="tel:15770199">1577-0199</a>에서 상담할 수 있어요.</p></section>
${faqList(faq)}`,
  script: `<script type="module">
import { $, el, share, toast, calm } from "${ver("/assets/kit/kit.js")}";
const TYPES = ${JSON.stringify(TYPES)}, QS = ${JSON.stringify(QS)};
${score}
let picks = [], bar = null, busy = false; const f = new URLSearchParams(location.search).get("f"), friend = Object.hasOwn(TYPES, f) ? f : null;
if (friend) { $("#friend").hidden = false; $("#friend").textContent = "친구는 " + TYPES[friend].i + " " + TYPES[friend].n + ((TYPES[friend].n.charCodeAt(TYPES[friend].n.length - 1) - 0xac00) % 28 ? "이에요" : "예요") + ". 둘이 앉으면 어떤 자리가 될까요?"; }
import("${ver("/tools/alcohol/scene.js")}").then((m) => { bar = m.open($("#bar")); picks.forEach((p, i) => bar.add(QS[i][2][p][3], i)); }).catch(() => { $("#bar canvas")?.remove(); $("#flat").hidden = false; });
function draw(focus) {
  const i = picks.length, [t, q, o] = QS[i]; $("#clock").textContent = t; $("#count").textContent = (i + 1) + " / " + QS.length; $("#q").textContent = q; $("#back").hidden = !i;
  $("#opts").replaceChildren(...o.map((x, k) => el("button", { type: "button", class: "btn", onclick: () => choose(k) }, x[0])));
  $("#flat").replaceChildren(...picks.map((p, j) => el("span", {}, QS[j][2][p][4])));
  if (focus) $("#q").focus({ preventScroll: true });
}
function choose(k) { if (busy) return; busy = true; const i = picks.length; picks.push(k); bar?.add(QS[i][2][k][3], i); setTimeout(() => { busy = false; picks.length === QS.length ? finish() : draw(true); }, calm ? 50 : i === 9 ? 900 : 380); }
$("#back").onclick = () => { if (busy) return; picks.pop(); bar?.undo(picks.length); draw(true); };
function finish() {
  const rank = score(picks, QS), id = rank[0][0], t = TYPES[id], sub = TYPES[rank[1][0]]; bar?.party();
  const link = location.origin + location.pathname + "?f=" + id;
  $("#q").textContent = "상이 다 차려졌어요"; $("#clock").textContent = "마감"; $("#count").textContent = ""; $("#back").hidden = true;
  $("#opts").replaceChildren(el("p", {}, "아래에서 영수증을 확인하세요."));
  const rc = el("div", { class: "rcw" }, el("div", { class: "rc" }, el("div", { class: "t" }, el("span", {}, "오늘 밤 영수증"), el("h2", {}, t.i + " " + t.n), el("span", {}, t.s)), el("dl", {}, picks.map((p, i) => el("div", {}, el("dt", {}, QS[i][0]), el("dd", {}, QS[i][2][p][4])))), el("p", { class: "sum" }, "“" + t.say + "”")));
  const side = el("div", { class: "stack" });
  if (friend) { const g = TYPES[friend], tone = friend === id ? "같은 유형끼리 앉았네요. 말하지 않아도 다음 행동을 알아요. 대신 빈 역할은 둘이 나눠야 해요." : (t.good === friend || g.good === id) ? "서로 찾던 옆자리예요. 다음 약속은 오늘 잡으세요." : (t.bad === friend || g.bad === id) ? "즐기는 속도가 달라요. 끝나는 시간만 미리 정하면 둘 다 편해요." : "역할이 안 겹쳐서 편한 사이예요."; side.append(el("div", { class: "pair" }, el("h3", {}, "나 " + t.i + " + 친구 " + g.i + " " + g.n), el("p", {}, friend === id ? tone : "나는 " + t.give + ", 친구는 " + g.does + ". " + tone))); }
  side.append(el("p", {}, t.d), el("p", {}, el("strong", {}, "두 번째로 가까운 모습: "), sub.i + " " + sub.n + ". " + sub.s + "."),
    el("div", {}, el("p", {}, el("strong", {}, "옆자리에 앉히면 좋은 사람: "), TYPES[t.good].i + " " + TYPES[t.good].n), el("p", { style: "margin:0" }, el("strong", {}, "끝나는 시간을 미리 정할 사람: "), TYPES[t.bad].i + " " + TYPES[t.bad].n)), el("p", {}, el("strong", {}, "다음 모임에서: "), t.tip),
    el("button", { type: "button", class: "btn main wide", onclick: () => share("나는 술자리에서 " + t.i + " " + t.n + ". " + t.s + ". 너랑 앉으면 어떤 자리일까?", link) }, "친구 부르기"),
    el("div", { class: "row" }, el("button", { type: "button", class: "btn", onclick: () => save(t) }, "영수증 저장"), el("button", { type: "button", class: "btn", onclick: again }, "다시 하기")), el("p", { id: "toast", class: "toast", role: "status" }));
  $("#result").replaceChildren(el("div", { class: "cols", style: "margin-top:24px" }, rc, side)); $("#result").hidden = false; $("#result").scrollIntoView({ behavior: calm ? "auto" : "smooth" });
}
function again() { picks = []; bar?.clear(); $("#result").hidden = true; draw(); scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }); }
async function save(t) {
  await Promise.all(['40px "Black Han Sans"', '40px "Jua"'].map((x) => document.fonts.load(x, t.n + t.s + t.say + "오늘밤영수증" + QS.flatMap((q) => q[2].map((o) => o[4])).join("")))).catch(() => {});
  const W = 900, H = 1300, c = Object.assign(document.createElement("canvas"), { width: W, height: H }), g = c.getContext("2d");
  g.fillStyle = "#0e2230"; g.fillRect(0, 0, W, H); g.fillStyle = "#fffdf6"; g.fillRect(70, 60, W - 140, H - 150); for (let x = 70; x < W - 70; x += 38) { g.beginPath(); g.moveTo(x, H - 91); g.lineTo(x + 19, H - 68); g.lineTo(x + 38, H - 91); g.fill(); }
  const tx = (s, x, y, f, col = "#0e2230", a = "center") => { g.font = f; g.fillStyle = col; g.textAlign = a; g.fillText(s, x, y); }, J = '"Jua",sans-serif';
  tx("오늘 밤 영수증", W / 2, 135, "34px " + J, "#4f4638"); tx(t.i + " " + t.n, W / 2, 235, '78px "Black Han Sans",sans-serif'); tx(t.s, W / 2, 300, "36px " + J, "#d93622");
  g.strokeStyle = "#0e2230"; g.lineWidth = 3; g.setLineDash([12, 10]); for (const y of [345, 1040]) { g.beginPath(); g.moveTo(120, y); g.lineTo(W - 120, y); g.stroke(); }
  picks.forEach((p, i) => { tx(QS[i][0], 130, 415 + i * 64, "34px " + J, "#4f4638", "left"); tx(QS[i][2][p][4], W - 130, 415 + i * 64, "38px " + J, "#0e2230", "right"); });
  let size = 38; do g.font = size + "px " + J; while (g.measureText("“" + t.say + "”").width > 700 && --size); tx("“" + t.say + "”", W / 2, 1110, size + "px " + J); tx("funnyfunny.cloud/tools/alcohol", W / 2, 1172, "28px " + J, "#4f4638");
  el("a", { href: c.toDataURL("image/png"), download: "술자리-영수증.png" }).click(); toast("영수증 그림을 저장했어요.");
}
draw();
</script>` }));
