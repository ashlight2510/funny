// 오늘의 운세 호외: 이름을 넣으면 내 얘기가 1면에 실린 신문이 나온다. 하루에 한 호.
import { AD, nextList, faqList } from "../kit/shell.mjs"; import { run, make, TOAST } from "./fortune-common.mjs";
// [그림, 제목({n}=이름), 본문, 목격자 말]
const NEWS = [
  ["🛗", "엘리베이터, {n} 앞에서 이미 열려 있었다", "버튼을 누르기도 전에 문이 열리는 일이 오늘 두 번쯤 예상된다. 기다림이 짧아지니 마음도 한 뼘 넓어지겠다.", "“저도 같이 탔는데 닫힘 버튼을 안 누르더라고요. 여유가 느껴졌어요.”"],
  ["🍗", "{n}, 마지막 한 조각 앞에서 양보받아", "망설이는 사이 접시가 앞으로 밀려온다. 받아도 되는 날이다. 대신 물은 직접 따라 주자.", "“평소에 잘해 주니까 그렇죠.” 앞자리 사람의 말이다."],
  ["🚦", "초록불 세 번 연속, {n} 일대 교통 원활", "서두르지 않아도 제때 닿는 흐름이다. 약속은 5분만 일찍 나서면 넉넉하다.", "“뛰지 않고 건너는 뒷모습이 멋있었습니다.”"],
  ["🧦", "사라진 양말 한 짝, {n} 품으로 돌아오다", "잃어버린 줄 알았던 물건이나 연락이 제자리를 찾는 날이다. 서랍 안쪽과 가방 앞주머니를 한 번 보자.", "“어디 안 갔어요. 세탁기 뒤에 있었어요.” 양말 측 입장."],
  ["🔋", "{n}, 퇴근 무렵 배터리 41% 남겨", "힘을 아껴 쓰는 요령이 생겼다. 오후 3시에 욕심만 안 부리면 저녁에 좋아하는 일을 할 기운이 남는다.", "“저녁에도 눈빛이 살아 있었어요.”"],
  ["💬", "{n}의 답장 한 줄, 단톡방을 살리다", "길게 쓰지 않아도 통하는 날이다. 미뤄 둔 안부 하나를 오늘 보내면 생각보다 반가운 답이 온다.", "“ㅋ 하나 차이인데 온도가 달랐습니다.”"],
  ["🌂", "우산 챙긴 {n}, 비는 안 왔지만 든든", "걱정이 빗나가서 다행인 하루다. 준비한 건 헛일이 아니라 보험이었다.", "“든든해 보여서 옆에 서 있었어요.” 버스 정류장 시민."],
  ["🥐", "빵집 문 열자마자 갓 구운 빵, {n} 도착과 동시", "타이밍이 도와주는 날이다. 오늘은 평소 안 가던 시간에 가 보는 쪽이 재미있다.", "“방금 나왔어요, 하는 순간 딱 들어오셨어요.”"],
  ["📌", "{n}, 3주 미룬 일 11분 만에 끝내", "생각보다 훨씬 작은 일이었던 것으로 밝혀졌다. 전문가들은 ‘걱정이 일보다 컸다’고 입을 모았다.", "“시작하니까 끝나던데요?” 본인 해명."],
  ["🎧", "이어폰 줄 안 꼬인 채 발견, {n} ‘이게 되네’", "꼬였던 일이 의외로 순하게 풀린다. 억지로 당기지 말고 끝부터 천천히 풀자.", "“무선 쓰시는 줄 알았는데 유선이었습니다.”"],
  ["🪑", "만석 지하철, {n} 앞자리 다음 역에서 일어나", "서 있던 시간이 헛되지 않다. 자리든 기회든 문이 열린 쪽 가까이에 있으면 온다.", "“앉으시라고 눈짓했더니 웃으시더라고요.”"],
  ["🧾", "{n} 영수증 뒷면에서 좋은 생각 발견", "번쩍하는 생각은 책상 밖에서 온다. 떠오르면 바로 적자. 저녁이면 증발한다.", "“갑자기 펜을 빌려 달라고 하셨어요.” 편의점 직원."],
  ["🐈", "길고양이, {n} 보고 도망 안 가 화제", "말수를 줄이고 천천히 움직이면 사람도 고양이도 다가온다. 급히 쓰다듬지는 말 것.", "“눈을 천천히 깜빡였어요. 인정한 거죠.” 고양이 이웃."],
  ["🍱", "{n}, 점심 메뉴 한 번에 정해", "고민 시간 0초. 오늘은 처음 떠오른 답이 꽤 괜찮은 날이다. 점심에서 시험해 보고 다른 일에도 써 보자.", "“다들 놀라서 그냥 따라갔어요.”"],
  ["📦", "택배 예정보다 하루 먼저, {n} 집 앞 도착", "기다리던 소식이 조금 빨리 올 수 있다. 안 와도 내일은 온다.", "“상자를 흔들어 보고 웃으셨습니다.” 문 앞 센서등."],
  ["🎤", "{n}, 회의에서 한 말에 고개 세 개 끄덕", "짧고 쉬운 말이 멀리 간다. 준비한 말의 절반만 꺼내도 충분하다.", "“무슨 말인지 바로 알아들었어요. 드문 일이에요.”"],
  ["🧊", "아이스 음료 얼음 양 완벽, {n} 만족 표명", "사소한 게 딱 맞는 날이다. 큰 행운 대신 작은 정답이 여러 개 온다. 세어 보면 다섯 개쯤 된다.", "“첫 모금에 고개를 끄덕이셨어요.”"],
  ["🗝️", "{n}, 가방에서 열쇠 한 번에 꺼내", "찾던 답이 손 닿는 곳에 있다. 멀리 묻기 전에 어제 적어 둔 메모부터 보자.", "“마술인 줄 알았습니다.” 현관문."],
  ["🌙", "{n} 이불, 예정보다 30분 일찍 개장", "일찍 눕는 사람이 이기는 날이다. 오늘 못 한 일은 내일의 내가 더 잘한다.", "“오랜만에 제시간에 뵀어요.” 베개."],
  ["🍀", "네잎클로버, {n} 눈에만 보여", "남들이 지나친 것을 알아보는 날이다. 이상하다 싶은 부분은 한 번 더 들여다보자.", "“저는 거기 열 번 지나갔는데 몰랐어요.”"],
  ["📸", "찍힌 줄 몰랐던 사진, {n} 인생 컷으로 판명", "힘 뺀 모습이 더 좋다. 잘 보이려는 자리보다 웃고 떠드는 자리에서 점수를 딴다.", "“포즈 취한 건 다 지웠어요.”"],
  ["🎁", "{n}, 이유 없이 간식 받아", "베푼 게 돌아온다. 작은 간식이면 그 자리에서 고맙다고 말하고 반은 나누자.", "“두 개 사면 하나 더 주길래요.” 간식 제공자."],
  ["🧭", "길 잃은 {n}, 단골집 발견", "계획에서 벗어난 10분이 오늘의 하이라이트다. 돌아가는 길을 너무 아까워하지 말자.", "“간판이 작아서 다들 못 보고 가거든요.” 가게 주인."],
  ["🪴", "죽은 줄 알았던 화분, {n} 앞에서 새잎", "포기한 일에 다시 물을 줘도 되는 때다. 많이 말고 한 컵만.", "“저 원래 겨울엔 쉬어요.” 화분."],
  ["🧮", "{n}, 총무 맡고도 정산 1원까지 맞아", "숫자가 또렷하게 보이는 날이다. 가계부, 영수증, 미룬 계산을 하기 좋다.", "“계산 끝나고 박수가 나왔습니다.”"],
  ["🫖", "{n}의 ‘잠깐 쉬자’, 만장일치 통과", "멈추자는 말을 기다린 사람이 많았다. 오늘은 먼저 말하는 사람이 고마운 사람이다.", "“사실 저도 힘들었거든요.”"],
  ["🎯", "종이 뭉치 던진 {n}, 휴지통에 그대로", "감이 좋은 날이지만 두 번째는 장담 못 한다. 잘됐을 때 멈추는 것도 실력이다.", "“두 번째는 빗나갔는데 못 본 척했어요.”"],
  ["🚲", "바람, {n} 등 뒤에서 불어", "밀어 주는 사람이 있다. 누군지 모르겠다면 최근에 “잘돼 가?” 하고 물어본 사람을 떠올려 보자.", "“페달을 안 밟는데 가더라고요.”"],
  ["🧥", "작년 외투 주머니에서 {n} 비상금 나와", "예전의 내가 도와주는 날이다. 옛 메모, 옛 사진, 옛 인연에 힌트가 있다.", "“제가 맡아 두고 있었습니다.” 외투."],
  ["🍜", "{n}, 라면 물 정확히 맞춰", "눈대중이 통한다. 재지 말고 손이 기억하는 대로 해 보자. 오늘의 실력은 이미 몸에 있다.", "“계량컵을 꺼내지도 않았어요.” 냄비."],
  ["🎵", "카페에서 {n} 최애곡 흘러나와", "나를 위한 우연이 하나 있다. 들리면 하던 일을 잠깐 놓고 끝까지 듣자.", "“어깨를 살짝 흔드시던데요.”"],
  ["🗣️", "“그 옷 어디서 샀어요?” {n}에게 질문 쏟아져", "칭찬을 들으면 “에이, 아니에요” 대신 “고마워요”라고 답하자. 그게 오늘의 숙제다.", "“색이 얼굴이랑 잘 어울렸어요.”"],
  ["🧹", "{n} 책상, 5분 만에 다른 사람 책상으로", "자리를 치우면 머리도 비는 날이다. 컵 하나부터 옮겨 보자.", "“면접 보러 온 줄 알았습니다.” 동료."],
  ["🎲", "가위바위보 {n}, 결승까지 진출", "가벼운 승부에 운이 붙는다. 커피 내기까지는 괜찮다. 그 이상은 신문사가 책임지지 않는다.", "“보를 낼 것 같았는데 정말 보였어요.”"],
  ["🌤️", "{n} 머리 위만 구름 걷혀", "기분이 먼저 좋아지고 이유가 나중에 따라온다. 햇볕 쪽으로 자리를 옮겨 보자.", "“옆에 있었더니 저도 따뜻했어요.”"],
  ["📖", "{n}, 책 펼친 곳이 마침 필요한 쪽", "필요한 말이 우연히 눈에 들어온다. 간판, 노래, 책등을 조금 천천히 보자.", "“밑줄이 이미 그어져 있었어요.” 도서관 책."],
];
const DATA = {
  NEWS,
  when: [["아침", ["서두르면 양말이 짝짝이", "첫 선택이 맞아요", "물 한 잔이 시동을 걸어요", "천천히 켜져요"]], ["점심", ["사람 운이 들어와요", "메뉴 고르는 감이 좋아요", "말수를 줄이면 편해요", "산책이 잘 맞아요"]], ["오후", ["집중이 붙는 시간", "졸음 주의, 창문 열기", "부탁하기 좋은 때", "결정은 조금 미루기"]], ["밤", ["연락 하나가 반가워요", "일찍 누우면 이겨요", "정리가 술술 돼요", "좋아하는 걸 하세요"]]],
  part: { 돈: ["새는 구멍을 찾는 날. 구독 하나만 확인하세요", "작은 돈이 돌아와요. 포인트를 확인해 보세요", "사기 전에 하루만 장바구니에 재우세요", "쓴 만큼 기분 좋은 날. 한도만 정하세요", "정산은 오늘 하면 깔끔해요"], 일: ["첫 줄만 쓰면 나머지가 따라와요", "혼자 붙잡지 말고 한 번 물어보세요", "어려운 일은 오전에 두세요", "마무리에 운이 있어요. 새로 벌이지 마세요", "칭찬은 메모해 두세요. 나중에 힘이 돼요"], 사람: ["먼저 인사하면 하루가 부드러워져요", "농담은 한 번 접었다 꺼내세요", "오래된 친구가 생각나면 연락하세요", "듣기만 해도 점수를 따요", "거절은 짧고 웃으면서"], 쉼: ["10분 낮잠이 보약이에요", "화면을 끄면 저녁이 길어져요", "따뜻한 물에 손만 담가도 좋아요", "좋아하는 노래 한 곡이면 충분해요", "일부러 한 정거장 걸어 보세요"] },
  who: ["초록색을 걸친 사람", "이름에 ‘ㅈ’이 들어간 사람", "먼저 문을 잡아 주는 사람", "커피 대신 차를 마시는 사람", "큰 가방을 멘 사람", "이름을 자주 불러 주는 사람", "웃을 때 손으로 입을 가리는 사람", "우산을 두 개 가진 사람", "지각했는데 간식을 사 온 사람", "늘 같은 자리에 앉는 사람"],
  item: ["영수증", "머리끈", "연필", "귤", "동전 세 개", "손수건", "노란 메모지", "물병", "면양말", "열쇠고리", "껌", "책갈피", "장갑", "사탕", "단추"],
  food: ["김치볶음밥", "잔치국수", "계란말이", "떡볶이", "된장찌개", "돈가스", "비빔밥", "칼국수", "유부초밥", "만둣국", "샌드위치", "카레", "김밥", "수제비"],
  avoid: ["새벽 쇼핑", "빈속에 커피 두 잔", "“아무거나”라는 대답", "답장 재촉", "비밀번호 새로 바꾸기", "남의 연애 상담 두 시간", "‘딱 한 편만’ 더 보기", "젖은 우산 접어 넣기"],
  sky: [["☀️", "맑음", "운이 구김 없이 펴지는 날"], ["🌤️", "대체로 맑음", "구름 한 점은 간식으로 해결"], ["🌬️", "바람 조금", "계획이 살짝 흔들려도 도착은 같음"], ["🌈", "오후에 갬", "아침의 기분을 하루로 착각하지 말 것"], ["☁️", "포근한 흐림", "눈에 안 띄게 일이 풀리는 날"]],
};
function app(K, H, D) {
  const { $, el, share, toast, store, today, calm } = K, KEY = "ff-fortune", s = Object.assign({ name: "", id: "", judged: {} }, store.get(KEY, {}));
  s.id ||= Math.random().toString(36).slice(2, 9); store.set(KEY, s);
  const guest = (H.hash().get("n") || "").trim().slice(0, 10), WD = "일월화수목금토", now = new Date(); let cur;
  const make = (name, no = H.dayNo()) => { // 이름이 없으면 이 기기만의 호
    const seed = name || s.id, r = H.rng(seed + no), news = H.daily(D.NEWS, seed, no);
    return { name: name || "독자", news, sky: H.pick(D.sky, r), when: D.when.map(([t, l]) => [t, H.pick(l, r), 35 + Math.floor(r() * 61)]), part: Object.entries(D.part).map(([k, l]) => [k, H.pick(l, r), 2 + Math.floor(r() * 4)]), who: H.pick(D.who, r), item: H.pick(D.item, r), food: H.pick(D.food, r), avoid: H.pick(D.avoid, r), num: 1 + Math.floor(r() * 45) };
  };
  const title = (p) => p.news[1].replace("{n}", p.name), date = `${now.getFullYear()}년 ${now.getMonth() + 1}월 ${now.getDate()}일 ${WD[now.getDay()]}요일`, issue = Math.floor((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - new Date(now.getFullYear(), 0, 1)) / 864e5 + 1.5);
  function print(name, anim) {
    cur = make(name); const p = cur, best = [...p.when].sort((a, b) => b[2] - a[2])[0][0];
    const paper = el("article", { class: "paper" + (anim && !calm ? " in" : ""), "aria-label": "오늘의 운세 신문" },
      el("header", {}, el("p", { class: "mast" }, "운세일보"), el("p", { class: "dl" }, el("span", {}, date), el("span", {}, `제${issue}호`))),
      el("h2", { id: "head", tabindex: "-1" }, title(p)),
      el("div", { class: "lead" }, el("div", { class: "pic", "aria-hidden": "true" }, p.news[0]), el("div", {}, el("p", {}, p.news[2]), el("p", { class: "wit" }, p.news[3]))),
      el("div", { class: "sky" }, el("span", { class: "em", "aria-hidden": "true" }, p.sky[0]), el("p", {}, el("b", {}, `오늘의 운 날씨 ${p.sky[1]}`), p.sky[2])),
      el("section", {}, el("h3", {}, `시간대별 운, ${H.josa(best, "이", "가")} 가장 좋아요`), el("div", { class: "hours" }, p.when.map(([t, m, v]) => el("div", { class: t === best ? "best" : "" }, el("div", { class: "col" }, el("i", { style: { height: v + "%" } })), el("b", {}, t), el("span", {}, m))))),
      el("section", {}, el("h3", {}, "분야별 소식"), el("dl", {}, p.part.map(([k, m, n]) => el("div", {}, el("dt", {}, k, el("span", { class: "dots", role: "img", "aria-label": `다섯 칸 중 ${n}칸` }, [1, 2, 3, 4, 5].map((i) => el("i", { class: i <= n ? "on" : "" })))), el("dd", {}, m))))),
      el("section", { class: "want" }, el("p", {}, el("b", {}, "사람을 찾습니다 "), `${p.who}. 오늘 마주치면 말을 걸어 보세요.`), el("p", {}, el("b", {}, "행운 "), `물건은 ${p.item}, 숫자는 ${p.num}, 메뉴는 ${p.food}.`), el("p", {}, el("b", {}, "오늘은 참기 "), `${p.avoid}.`)));
    $("#out").replaceChildren(paper); judge(); H.hold($("#area"));
  }
  function judge() { // 어제 신문이 맞았는지 스스로 채점
    const y = H.back(1), box = $("#judge"), log = s.judged, n = Object.values(log), ok = n.filter(Boolean).length;
    if (!s.name && !n.length || log[y] != null || s.first === today() || !s.first) { box.replaceChildren(el("p", {}, n.length ? `지금까지 ${n.length}번 채점해서 ${ok}번 맞았어요. ${ok / n.length >= .5 ? "운세일보 기자가 우쭐해합니다." : "운세일보가 정정 보도를 준비합니다."}` : "내일 다시 오면 오늘 신문이 맞았는지 채점할 수 있어요.")); return; }
    const p = make(s.name, H.dayNo() - 1), set = (v) => { log[y] = v; for (const k of Object.keys(log).sort().slice(0, -60)) delete log[k]; store.set(KEY, s); judge(); };
    box.replaceChildren(el("p", {}, el("b", {}, "어제 1면 "), title(p)), el("div", { class: "row" }, el("button", { type: "button", class: "btn", onclick: () => set(1) }, "비슷했어요"), el("button", { type: "button", class: "btn", onclick: () => set(0) }, "오보였어요")));
  }
  const inp = $("#name"); inp.value = guest || s.name;
  $("#f").addEventListener("submit", (e) => { e.preventDefault(); const n = inp.value.trim(); s.name = n; s.first ||= today(); store.set(KEY, s); history.replaceState(null, "", location.pathname); $("#from").hidden = true; print(n, true); $("#head").focus({ preventScroll: true }); $("#out").scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" }); H.snd.tone(180, .12, .1, "square", 90); });
  $("#send").addEventListener("click", () => share(`[운세일보 호외] ${title(cur)}\n${cur.news[2]}`, location.origin + location.pathname));
  $("#friend").addEventListener("click", () => { const v = $("#fn").value.trim(); if (!v) { $("#fn").focus(); return toast("친구 이름을 먼저 적어 주세요."); } const p = make(v); share(`[운세일보 호외] ${title(p)}\n${v} 앞으로 신문이 왔어요.`, H.link({ n: v })); });
  $("#save").addEventListener("click", () => H.poster("unse-ilbo", (g, W, h) => { const p = cur, T = H.text, x = 70, w = W - 140;
    g.fillStyle = "#fffaf0"; g.fillRect(0, 0, W, h); T(g, "운세일보", W / 2, 40, w, 120, { font: "Black Han Sans", align: "center", lh: 1.1 }); g.fillStyle = "#0e2230"; g.fillRect(x, 190, w, 6); g.fillRect(x, 252, w, 2); T(g, date, x, 194, w, 30, {}); T(g, `제${issue}호`, W - x, 194, w, 30, { align: "right" });
    let y = T(g, title(p), x, 268, w, 86, { font: "Black Han Sans", lh: 1.22, max: 4 }) + 34; g.fillStyle = "#ffb81c"; g.fillRect(x, y, 300, 300); g.font = "190px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#0e2230"; g.fillText(p.news[0], x + 150, y + 160);
    const y2 = T(g, p.news[2], x + 335, y - 12, w - 335, 42, { max: 6 }); y = Math.max(y + 330, y2 + 24); y = T(g, p.news[3], x, y, w, 42, { color: "#8f1f10", max: 3 }) + 26; g.fillStyle = "#0e2230"; g.fillRect(x, y, w, 2); y += 12;
    y = T(g, `행운의 물건 ${p.item}, 숫자 ${p.num}, 메뉴 ${p.food}`, x, y + 8, w, 46, { font: "Jua" }); T(g, `찾습니다: ${p.who}`, x, y + 8, w, 46, { font: "Jua" }); g.fillStyle = "#0e2230"; g.fillRect(0, h - 84, W, 84); T(g, "내 이름으로 된 신문 받기  funnyfunny.cloud", W / 2, h - 82, w, 34, { font: "Jua", align: "center", color: "#fff6de" }); }));
  if (guest) { const f = $("#from"); f.hidden = false; f.textContent = `${guest} 앞으로 온 호외예요. 이름을 바꾸면 다른 사람 신문도 찍을 수 있어요.`; }
  print(guest || s.name, false);
}
const faq = [
  ["이름을 넣으면 어디로 보내지나요?", "보내지 않아요. 이름은 이 기기에만 저장돼요. 친구 신문 링크를 만들면 친구 이름이 링크 뒤에 붙으니, 별명을 써도 좋아요."],
  ["하루에 여러 번 보면 바뀌나요?", "같은 이름이면 자정까지 같은 신문이 나와요. 다음 날 0시가 지나면 새 호가 나옵니다."],
  ["정말 맞는 운세인가요?", "재미로 읽는 신문이에요. 이름과 날짜로 미리 써 둔 기사를 고르는 방식이고, 앞날을 알려 주지는 못해요. 중요한 결정은 신문 말고 본인의 생각으로 하세요."],
];
make({ slug: "fortune", name: "운세일보 호외", cat: "EntertainmentApplication", faq, title: "오늘의 운세 호외 | 이름 넣으면 내 신문 1면", desc: "이름을 넣으면 오늘의 운세가 신문 1면 기사로 나와요. 시간대별 운, 돈·일·사람 운, 행운의 물건과 메뉴까지 무료로 보고 친구 이름으로 된 신문도 보내 보세요.",
  head: `<style>
.k h1{margin-bottom:4px}.k .lede{margin-bottom:14px}#f{display:grid;grid-template-columns:1fr auto;gap:8px;margin-bottom:16px}#f label{grid-column:1/-1;margin:0}
#from{background:var(--sun);padding:10px 14px;border-radius:9px;margin-bottom:12px}
.paper{background:#fffaf0;border:2px solid var(--ink);padding:16px 18px 20px;transform-origin:top}.paper.in{animation:pr 1s steps(14) both}@keyframes pr{from{clip-path:inset(0 0 100% 0);transform:translateY(-24px)}to{clip-path:inset(0)}}
.paper p{margin:0}.mast{font:400 clamp(40px,12vw,62px)/1.05 var(--font-display);text-align:center;letter-spacing:.04em}.dl{display:flex;justify-content:space-between;font-size:15px;border-block:3px double var(--ink);padding:4px 0;margin-top:8px!important}
.paper h2{font-size:clamp(31px,8.4vw,48px);line-height:1.2;margin:14px 0 14px;outline:0}.lead{display:grid;grid-template-columns:112px 1fr;gap:14px;align-items:start}.pic{display:grid;place-items:center;aspect-ratio:1;font-size:62px;background-color:var(--sun);background-image:radial-gradient(rgba(14,34,48,.28) 1.3px,transparent 1.5px);background-size:7px 7px}
.wit{margin-top:8px!important;color:#8f1f10}.sky{display:flex;gap:12px;align-items:center;border-block:1px solid var(--ink);margin:16px 0 0;padding:10px 0}.sky .em{font-size:34px;line-height:1}.sky b,.want b{display:block;font:400 17px var(--font-play)}
.paper section{margin-top:18px}.hours{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.hours>div{text-align:center}.hours b{display:block;font:400 17px var(--font-play)}.hours span{display:block;font-size:14px;line-height:1.4}.col{height:74px;display:flex;align-items:flex-end;border-bottom:2px solid var(--ink);margin-bottom:5px}.col i{flex:1;background:var(--sky)}.best .col i{background:var(--coral)}
.paper dl{margin:0}.paper dl>div{display:grid;grid-template-columns:104px 1fr;gap:10px;padding:8px 0;border-top:1px solid var(--line)}.paper dt{font:400 17px var(--font-play)}.paper dd{margin:0}.dots{display:flex;gap:3px;margin-top:4px}.dots i{width:12px;height:12px;border-radius:50%;border:1.5px solid var(--ink)}.dots i.on{background:var(--ink)}
.want{display:grid;gap:10px;border:2px solid var(--ink);padding:12px 14px}#judge p{margin:0 0 8px}#judge b{font-family:var(--font-play);font-weight:400}
@media(min-width:820px){.k .cols.fx{grid-template-columns:minmax(0,1.45fr) minmax(0,1fr)}.lead{grid-template-columns:170px 1fr}.pic{font-size:92px}}
</style>`,
  body: `<h1>오늘의 운세 호외</h1><p class="lede">이름을 넣으면 오늘 내 소식이 1면에 실려요.</p><p id="from" hidden></p>
<div id="area" class="cols fx"><div><form id="f" class="f"><label class="lab" for="name">1면 주인공 이름</label><input id="name" maxlength="10" autocomplete="off" placeholder="이름이나 별명"><button class="btn main">신문 찍기</button></form><div id="out"></div></div>
<div class="stack"><div class="stack"><div class="row"><button type="button" class="btn main" id="send">내 1면 보내기</button><button type="button" class="btn" id="save">신문 그림 저장</button></div>${TOAST}</div>
<div class="panel"><h2>친구 신문도 찍어 주기</h2><p>친구 이름으로 1면을 찍어 링크로 보내요.</p><div class="f"><label for="fn">친구 이름</label><input id="fn" maxlength="10" autocomplete="off" placeholder="이름이나 별명"></div><button type="button" class="btn wide" id="friend" style="margin-top:10px">친구에게 호외 보내기</button></div>
<div class="panel"><h2>어제 신문, 맞았나요?</h2><div id="judge"></div></div><p class="hint">재미로 보는 운세예요. 기사는 모두 지어낸 이야기입니다.</p></div></div>
${AD}
${nextList([["hwatu", "화투점 석 장", "아침, 낮, 밤 패를 뒤집어 하루 이야기를 만들어요."], ["saju", "2027 사주풀이", "태어난 날로 보는 신년운세와 월별 흐름이에요."], ["today", "오늘의 상장", "하루 끝에 잘한 일 하나로 상장을 받아요."]])}
<section class="prose"><h2>오늘의 운세를 재미있게 읽는 법</h2><p>좋은 말은 오늘 한 번 해 볼 거리로, 참으라는 말은 잠깐 멈출 핑계로 쓰면 돼요. 예를 들어 행운의 물건이 귤이라면 귤 두 개를 사서 하나는 옆 사람에게 주는 식이에요. 운세가 맞은 게 아니라 내가 좋은 일을 하나 만든 거죠.</p><p>다음 날 돌아와 어제 1면을 채점해 보세요. 며칠 모으면 내가 어떤 말을 ‘맞았다’고 느끼는지 보여서 그것도 재미있어요.</p></section>
${faqList(faq)}`, script: run(app, DATA) });
