// 오늘의 상식 10: 확신을 걸고 푸는 상식 퀴즈. node scripts/apps/news.mjs
import { page, write, ver, AD, nextList, faqList } from "../kit/shell.mjs";
// 질문 | 정답 | 오답 셋 | 풀이. 해가 바뀌어도 답이 달라지지 않는 것만 넣는다
const RAW = `
문어의 심장은 몇 개일까요?|3개|1개|2개|8개|아가미로 피를 보내는 심장 둘, 온몸으로 보내는 심장 하나가 있어요.
태양계에서 가장 큰 행성은?|목성|토성|지구|해왕성|목성의 지름은 지구의 약 11배예요.
사람의 몸에서 가장 큰 장기는?|피부|간|폐|뇌|간은 몸속 장기 가운데 가장 커요. 몸 전체로는 피부예요.
훈민정음을 만든 왕은?|세종|태종|성종|정조|1443년에 만들고 1446년에 반포했어요.
물의 화학식은?|H₂O|CO₂|O₂|NaCl|수소 둘과 산소 하나로 이루어져요.
세계에서 면적이 가장 큰 나라는?|러시아|캐나다|중국|미국|러시아가 1위이고 캐나다가 그다음이에요.
호주의 수도는?|캔버라|시드니|멜버른|퍼스|시드니와 멜버른 사이에 계획해서 만든 도시예요.
캐나다의 수도는?|오타와|토론토|밴쿠버|몬트리올|가장 큰 도시는 토론토지만 수도는 오타와예요.
튀르키예의 수도는?|앙카라|이스탄불|이즈미르|안탈리아|이스탄불은 가장 큰 도시예요.
브라질의 수도는?|브라질리아|리우데자네이루|상파울루|살바도르|1960년에 새로 만들어 옮긴 수도예요.
스위스의 수도 역할을 하는 도시는?|베른|취리히|제네바|바젤|연방 정부와 의회가 베른에 있어요.
한 옥타브 안에서 피아노의 검은 건반은 몇 개?|5개|4개|6개|7개|흰 건반 7개, 검은 건반 5개예요.
표준 피아노의 건반은 모두 몇 개?|88개|76개|96개|100개|흰 건반 52개, 검은 건반 36개예요.
바둑판의 줄은 가로세로 몇 줄?|19줄|17줄|18줄|20줄|만나는 점은 361개예요.
체스에서 한쪽이 처음 갖는 말의 수는?|16개|12개|18개|32개|폰 8개와 나머지 말 8개예요.
축구 경기에서 한 팀은 몇 명이 뛸까요?|11명|9명|10명|12명|골키퍼까지 11명이에요.
야구에서 한 팀의 수비수는 몇 명?|9명|8명|10명|11명|투수와 포수까지 9명이에요.
농구에서 한 팀은 몇 명이 뛸까요?|5명|6명|7명|4명|배구는 6명이에요.
마라톤 풀코스의 거리는?|42.195km|40km|41.195km|45km|1908년 런던 올림픽의 거리가 나중에 기준이 되었어요.
올림픽 오륜기의 고리 색이 아닌 것은?|보라|초록|노랑|검정|파랑, 노랑, 검정, 초록, 빨강이에요.
해가 뜨는 쪽은?|동쪽|서쪽|남쪽|북쪽|지구가 서쪽에서 동쪽으로 돌기 때문이에요.
지구에서 가장 가까운 별은?|태양|북극성|시리우스|달|달은 별이 아니라 위성이에요.
빛이 태양에서 지구까지 오는 데 걸리는 시간은?|약 8분|약 8초|약 1시간|약 하루|약 1억 5천만 km를 8분 20초쯤 걸려 와요.
다이아몬드를 이루는 원소는?|탄소|규소|산소|철|연필심의 흑연도 같은 탄소예요.
공기에서 가장 많은 기체는?|질소|산소|이산화탄소|수소|질소가 약 78%, 산소가 약 21%예요.
금의 원소 기호는?|Au|Ag|Go|Gd|라틴어 이름 aurum에서 왔어요. Ag는 은이에요.
철의 원소 기호는?|Fe|Ir|I|F|라틴어 이름 ferrum에서 왔어요.
거미의 다리는 몇 개?|8개|6개|10개|12개|거미는 곤충이 아니에요. 곤충의 다리는 6개예요.
고래는 어떤 동물일까요?|포유류|어류|양서류|파충류|폐로 숨을 쉬고 새끼에게 젖을 먹여요.
박쥐는 어떤 동물일까요?|포유류|조류|파충류|곤충|스스로 날갯짓해 나는 유일한 포유류예요.
식물학에서 토마토는 무엇일까요?|열매|뿌리|줄기|잎|꽃이 진 자리에 맺히고 씨가 들어 있어요.
감자는 식물의 어느 부분일까요?|줄기|뿌리|열매|잎|땅속줄기가 굵어진 거예요. 고구마는 뿌리예요.
두부의 재료는?|콩|쌀|밀|감자|콩물을 간수로 굳혀 만들어요.
청국장과 된장의 주재료는?|콩|보리|쌀|팥|둘 다 콩을 발효해 만들어요.
사프란은 꽃의 어느 부분일까요?|암술|꽃잎|수술|씨앗|꽃 하나에 붉은 암술머리가 세 갈래뿐이라 비싸요.
초콜릿의 원료가 되는 열매는?|카카오|커피|아몬드|코코넛|카카오 씨앗을 발효하고 볶아 만들어요.
'모나리자'를 그린 사람은?|레오나르도 다빈치|미켈란젤로|라파엘로|고흐|파리 루브르 박물관에 있어요.
'별이 빛나는 밤'을 그린 사람은?|빈센트 반 고흐|클로드 모네|파블로 피카소|폴 고갱|생레미의 요양원에 머물 때 그렸어요.
'절규'를 그린 화가의 나라는?|노르웨이|덴마크|네덜란드|독일|에드바르 뭉크는 노르웨이 화가예요.
'햄릿'을 쓴 사람은?|셰익스피어|괴테|톨스토이|디킨스|4대 비극은 햄릿, 오셀로, 리어왕, 맥베스예요.
'돈키호테'를 쓴 작가의 나라는?|스페인|이탈리아|프랑스|포르투갈|미겔 데 세르반테스의 작품이에요.
'어린 왕자'를 쓴 사람은?|생텍쥐페리|빅토르 위고|알베르 카뮈|쥘 베른|비행기 조종사이기도 했어요.
'홍길동전'의 지은이로 알려진 사람은?|허균|김만중|박지원|정약용|'구운몽'은 김만중, '허생전'은 박지원이 썼어요.
'목민심서'를 쓴 사람은?|정약용|이황|이이|박제가|강진에서 유배 생활을 하던 때에 썼어요.
조선을 세운 사람은?|이성계|왕건|이방원|정도전|1392년에 세웠어요. 고려는 왕건이 세웠어요.
고려의 수도는?|개경|경주|한양|평양|지금의 개성이에요.
신라의 수도였던 곳은?|경주|공주|부여|평양|옛 이름은 서라벌이에요. 공주와 부여는 백제의 수도였어요.
임진왜란이 일어난 해는?|1592년|1492년|1636년|1392년|1636년에는 병자호란이 일어났어요.
거북선으로 이름난 조선의 장군은?|이순신|권율|강감찬|을지문덕|거북선은 임진왜란 때 활약했어요.
팔만대장경판을 보관하는 절은?|해인사|불국사|통도사|부석사|경남 합천에 있어요.
3·1 운동이 일어난 해는?|1919년|1910년|1945년|1926년|같은 해 4월에 대한민국 임시 정부가 세워졌어요.
대한민국에서 가장 높은 산은?|한라산|지리산|설악산|태백산|한라산은 약 1,947m예요. 한반도 전체로는 백두산이에요.
대한민국에서 가장 큰 섬은?|제주도|거제도|진도|강화도|두 번째로 큰 섬은 거제도예요.
독도는 어느 군에 속할까요?|울릉군|영덕군|울진군|양양군|경상북도 울릉군 울릉읍이에요.
세계에서 가장 높은 산은?|에베레스트|K2|킬리만자로|몽블랑|해발 약 8,849m예요.
아프리카에서 가장 높은 산은?|킬리만자로|케냐산|아틀라스산|에베레스트|탄자니아에 있어요.
세계에서 가장 깊은 호수는?|바이칼호|카스피해|빅토리아호|티티카카호|러시아 시베리아에 있고 깊이가 1,600m가 넘어요.
세계에서 가장 넓은 바다는?|태평양|대서양|인도양|북극해|지구 겉넓이의 약 3분의 1이에요.
피라미드가 모여 있는 기자는 어느 나라?|이집트|멕시코|이라크|수단|카이로 바로 옆이에요.
마추픽추가 있는 나라는?|페루|칠레|볼리비아|멕시코|잉카 사람들이 세운 산 위의 도시예요.
앙코르와트가 있는 나라는?|캄보디아|태국|베트남|라오스|캄보디아 국기에도 그려져 있어요.
타지마할은 원래 무엇으로 지었을까요?|무덤|왕궁|시장|요새|무굴 황제가 아내를 위해 지은 무덤이에요.
로마 숫자 L은 얼마일까요?|50|10|100|500|X는 10, C는 100, D는 500이에요.
삼각형의 세 각을 더하면?|180도|90도|270도|360도|평면에서는 어떤 삼각형이든 같아요.
원주율을 나타내는 글자는?|π|Ω|Σ|Δ|원의 둘레를 지름으로 나눈 값이에요.
1부터 10까지 더하면?|55|45|50|60|1+10, 2+9처럼 짝지으면 11이 다섯 묶음이에요.
가장 작은 소수는?|2|1|3|0|1은 소수가 아니에요. 2는 짝수인 유일한 소수예요.
컴퓨터에서 1바이트는 몇 비트?|8비트|4비트|10비트|16비트|1바이트로 256가지를 나타낼 수 있어요.
'www'의 가운데 글자가 뜻하는 말은?|Wide|Web|Word|Wire|World Wide Web의 줄임말이에요.
혈액형을 발견한 사람은?|란트슈타이너|플레밍|파스퇴르|제너|1901년에 ABO식 혈액형을 발표했어요.
페니실린을 발견한 사람은?|플레밍|파스퇴르|코흐|뢴트겐|배양 접시에 핀 푸른곰팡이를 보고 발견했어요.
노벨상을 처음 만든 사람의 발명품은?|다이너마이트|전화기|전구|증기 기관|알프레드 노벨의 유언으로 만들어졌어요.
노벨 평화상을 주는 도시는?|오슬로|스톡홀름|코펜하겐|헬싱키|다른 노벨상은 스톡홀름에서 줘요.
서로 다른 과학 분야에서 노벨상을 두 번 받은 사람은?|마리 퀴리|아인슈타인|뉴턴|보어|물리학상과 화학상을 받았어요.
달에 처음 발을 디딘 사람은?|닐 암스트롱|유리 가가린|버즈 올드린|존 글렌|1969년 아폴로 11호예요. 가가린은 우주를 처음 비행했어요.
윤년은 2월이 며칠일까요?|29일|28일|30일|31일|100으로 나누어떨어져도 400으로 안 나뉘면 윤년이 아니에요.
24절기 가운데 낮이 가장 긴 날은?|하지|동지|춘분|입하|동지는 밤이 가장 긴 날이에요.
동짓날에 먹는 음식은?|팥죽|송편|떡국|오곡밥|송편은 추석, 오곡밥은 정월 대보름이에요.
십이지의 첫 번째 동물은?|쥐|소|호랑이|용|쥐, 소, 호랑이, 토끼 순서로 이어져요.
십이지에 없는 동물은?|고양이|양|닭|돼지|베트남의 십이지에는 토끼 대신 고양이가 있어요.
'삼척동자'의 삼척은 무엇을 뜻할까요?|키|나이|지명|몸무게|한 척은 약 30cm예요. 아주 어린아이를 뜻해요.
'사흘'은 며칠일까요?|3일|4일|2일|5일|4일은 나흘이에요.
'금일'은 언제일까요?|오늘|금요일|내일|어제|내일은 명일, 어제는 작일이라고 해요.
'심심한 사과'의 심심은 무슨 뜻일까요?|깊고 간절함|지루함|싱거움|장난스러움|깊을 심(深)에 심할 심(甚)을 써요.
나이 쉰을 이르는 말은?|지천명|불혹|이립|이순|이립 서른, 불혹 마흔, 이순 예순이에요.
김밥 한 톳의 김은 몇 장일까요?|100장|10장|20장|50장|톳은 김을 묶어 세는 단위예요.
오징어 한 축은 몇 마리일까요?|20마리|10마리|12마리|100마리|마른오징어를 세는 단위예요.
고등어 한 손은 몇 마리일까요?|2마리|1마리|5마리|10마리|큰 것 하나와 작은 것 하나를 합친 거예요.
바늘 한 쌈은 몇 개일까요?|24개|12개|10개|100개|쌈은 바늘을 묶어 세는 단위예요.
기타의 줄은 보통 몇 개?|6개|4개|5개|8개|바이올린은 4개예요.
가야금의 줄은 전통적으로 몇 개?|12개|6개|10개|25개|거문고는 6개예요. 개량 가야금에는 25줄도 있어요.
교향곡 '합창'을 쓴 작곡가는?|베토벤|모차르트|바흐|슈베르트|거의 듣지 못하는 상태에서 완성한 9번 교향곡이에요.
발레 '백조의 호수'를 작곡한 사람은?|차이콥스키|쇼팽|비발디|드보르자크|'호두까기 인형'도 차이콥스키의 작품이에요.
비발디의 대표작 '사계'는 무엇을 그린 곡일까요?|네 계절|네 나라|네 자매|네 도시|봄, 여름, 가을, 겨울 네 곡으로 되어 있어요.
북극에 살지 않는 동물은?|펭귄|북극곰|바다코끼리|순록|야생 펭귄은 거의 모두 남반구에 살아요.
낙타의 혹에 들어 있는 것은?|지방|물|근육|뼈|먹이가 없을 때 쓰는 영양 창고예요.
홍학이 분홍빛인 까닭은?|먹이의 색소|햇볕|피가 비쳐서|태어날 때부터|갓 태어난 새끼는 회색이에요.
코알라가 주로 먹는 잎은?|유칼립투스|대나무|아카시아|뽕나무|대나무는 대왕판다가 먹어요.`;
const Q = RAW.trim().split("\n").map((l) => l.split("|")); for (const q of Q) if (q.length !== 6 || new Set(q.slice(1, 5)).size !== 4) throw Error("형식: " + q[0]); if (new Set(Q.map((q) => q[0])).size !== Q.length) throw Error("중복");
const faq = [
  ["확신은 왜 거나요?", "아는 것과 안다고 느끼는 것이 얼마나 다른지 보려고요. '확실해요'에 맞히면 30점이지만 틀리면 20점을 잃어요. '찍을게요'는 맞히면 10점, 틀려도 잃지 않아요."],
  ["매일 문제가 바뀌나요?", "네. 자정이 지나면 새 문제 10개가 나와요. 같은 날에는 누구나 같은 문제를 풀기 때문에 점수를 비교하기 좋아요. 더 풀고 싶으면 연습 문제를 누르세요."],
  ["문제가 틀린 것 같아요.", "해가 바뀌어도 답이 달라지지 않는 문제만 골랐고, 헷갈리기 쉬운 것은 풀이에 까닭을 적었어요. 그래도 이상한 점이 보이면 홈의 문의처로 알려 주세요."],
];
const css = `<link rel="stylesheet" href="${ver("/assets/party/party.css")}" /><style>
#card{border:2px solid var(--ink);border-radius:16px;background:var(--sun);padding:20px 18px;min-height:190px;display:grid;align-content:space-between;gap:18px}#card .tp{display:flex;justify-content:space-between;font:400 16px var(--font-play)}#qt{font:400 clamp(25px,6.4vw,34px)/1.35 var(--font-display);margin:0!important;text-wrap:balance}#dots{display:flex;gap:5px}#dots i{flex:1;height:9px;border-radius:3px;background:rgba(14,34,48,.18)}#dots .o{background:#0b7d5f}#dots .x{background:#d93622}#dots .n{background:var(--ink)}
#op{display:grid;gap:9px;margin-top:12px}#op .btn{min-height:54px;font-size:18px;justify-content:flex-start;text-align:left}#op [aria-pressed=true]{background:var(--ink);color:var(--paper)}#op .ok{background:#16b892!important;color:var(--ink)!important}#op .no{background:#ff8c7c!important;color:var(--ink)!important}#op .btn:disabled{opacity:1}
#cf{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:14px}#cf .btn{padding:8px 4px;flex-direction:column;gap:0;font-size:17px}#cf small{font:600 14px var(--font-latin);color:inherit;margin:0}#ex{margin:14px 0 0!important;min-height:52px}#nx{margin-top:12px}
#cal{display:flex;gap:6px;flex-wrap:wrap}#cal span{width:44px;height:50px;border:1.5px solid var(--ink);border-radius:9px;display:grid;place-items:center;font:600 14px/1.2 var(--font-latin);text-align:center;background:var(--paper)}#cal .d{background:#16b892}
</style>`;
const body = `<div class="head"><div><h1>오늘의 상식 10</h1><p>답을 고르고 확신을 걸어 보세요. 아는 척하면 점수를 잃어요.</p></div><button type="button" id="mute"></button></div>
<div class="cols"><div id="play"><div id="card"><div class="tp"><span id="no"></span><span id="sc">0점</span></div><h2 id="qt"></h2><div id="dots" aria-hidden="true"></div></div><div id="op"></div><div id="cf"><button type="button" class="btn" data-c="0">찍을게요<small>+10 / 0</small></button><button type="button" class="btn" data-c="1">아마도요<small>+20 / -10</small></button><button type="button" class="btn" data-c="2">확실해요<small>+30 / -20</small></button></div><p id="ex" aria-live="polite">먼저 답을 고르고, 얼마나 확실한지 누르세요.</p><button type="button" class="btn main wide" id="nx" hidden>다음 문제</button></div>
<div class="stack"><div id="res" class="stack" hidden aria-live="polite"><div class="dark"><p id="r0" style="margin:0"></p><p class="big" id="r1"></p><p id="r2" style="margin:0"></p></div><p id="r3" style="margin:0"></p><div class="row"><button type="button" class="btn main" id="share">점수 보내기</button><button type="button" class="btn" id="more">연습 문제 더 풀기</button></div></div><div><h2 id="sk">상식 출석</h2><div id="cal"></div></div><p class="hint" style="margin:0">문제는 모두 ${Q.length}개이고, 매일 자정에 10개씩 바뀌어요.</p></div></div>
${AD}
${nextList([["spelling-test", "🥚 맞춤법 테스트", "사흘을 4일로 알았다면 다음은 이것"], ["money-quiz", "🥚 돈 상식 테스트", "이자와 세금, 얼마나 아시나요"], ["random-flag", "🚩 국기 퀴즈", "나라 이름 맞히고 색칠까지"]])}
${faqList(faq)}`;
const js = `<script type="module">
import { $, $$, el, share, store, today } from "/assets/kit/kit.js"; import { beep, win, buzz, rint, muteBtn } from "${ver("/assets/party/party.js")}"; muteBtn("#mute");
const Q = ${JSON.stringify(Q)}, KEY = "ff-sangsik", PT = [[10, 0], [20, -10], [30, -20]], rng = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, mix = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const day = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5), CY = Math.floor(Q.length / 10); /* 한 바퀴 도는 동안 같은 문제가 다시 나오지 않는다 */ export const deck = (d) => { const c = Math.floor(d / CY), k = d % CY; return mix(Q, rng(c * 7919 + 13)).slice(k * 10, k * 10 + 10); };
let D = [], i = 0, pt = 0, log = [], sel = null, prac = false, R, lock = false, did = "";
function start(p) { prac = p; did = today(); const seed = p ? rint(1e9) : day(); R = rng(seed + 5); D = p ? mix(Q, rng(seed)).slice(0, 10) : deck(day()); i = pt = 0; log = []; $("#res").hidden = true; $("#play").hidden = false; show(); }
function dots() { $("#dots").replaceChildren(...D.map((_, k) => el("i", { class: k < log.length ? (log[k][0] ? "o" : "x") : k === i ? "n" : "" }))); }
function show() { const q = D[i]; sel = null; lock = false; $("#no").textContent = (prac ? "연습 " : "") + (i + 1) + " / 10"; $("#sc").textContent = pt + "점"; $("#qt").textContent = q[0]; dots(); $("#op").replaceChildren(...mix(q.slice(1, 5), R).map((t) => el("button", { type: "button", class: "btn", "aria-pressed": "false", onclick: (e) => { if (lock) return; sel = t; $$("#op button").forEach((b) => b.setAttribute("aria-pressed", b === e.currentTarget)); $$("#cf button").forEach((b) => { b.disabled = false; }); } }, t))); $$("#cf button").forEach((b) => { b.disabled = true; }); $("#cf").hidden = false; $("#nx").hidden = true; $("#ex").textContent = i ? "" : "먼저 답을 고르고, 얼마나 확실한지 누르세요."; }
$$("#cf button").forEach((b) => { b.onclick = () => { if (lock || sel == null) return; lock = true; const q = D[i], ok = sel === q[1], c = +b.dataset.c, p = PT[c][ok ? 0 : 1]; pt += p; log.push([ok, c]); $("#sc").textContent = pt + "점"; $$("#op button").forEach((x) => { x.disabled = true; if (x.textContent === q[1]) x.classList.add("ok"); else if (x.textContent === sel) x.classList.add("no"); }); ok ? win() : buzz(); $("#ex").textContent = (ok ? "맞아요! " : "답은 '" + q[1] + "'. ") + (p > 0 ? "+" : "") + p + "점. " + q[5]; dots(); $("#cf").hidden = true; $("#nx").hidden = false; $("#nx").textContent = i < 9 ? "다음 문제" : "결과 보기"; $("#nx").focus({ preventScroll: true }); }; });
$("#nx").onclick = () => { i++; if (i < 10) return show(); if (!prac) { const s = store.get(KEY, {}) || {}; s[did] ??= { pt, log }; store.set(KEY, s); } result(pt, log); cal(); };
function result(pt, log) { const ok = log.filter((x) => x[0]).length, sure = log.filter((x) => x[1] === 2), so = sure.filter((x) => x[0]).length, gu = log.filter((x) => x[1] === 0), go = gu.filter((x) => x[0]).length; const over = sure.length - so, T = over >= 3 ? "자신만만 앵무새" : ok >= 9 ? "걸어 다니는 백과사전" : go >= 3 ? "감으로 사는 고양이" : gu.length >= 6 ? "조심성 많은 거북이" : ok >= 6 ? "눈치 빠른 여우" : "호기심 많은 햄스터"; $("#r0").textContent = T; $("#r1").textContent = pt + "점"; $("#r2").textContent = "10문제 가운데 " + ok + "개를 맞혔어요."; $("#r3").textContent = (sure.length ? "확실하다고 한 " + sure.length + "개 중 " + so + "개가 맞았어요. " + (over ? "안다고 느꼈지만 틀린 것이 " + over + "개네요." : "아는 것을 정확히 알고 있네요.") : "한 번도 확실하다고 하지 않았어요. 조금 더 믿어 봐도 좋아요.") + (gu.length ? " 찍은 " + gu.length + "개 중에서는 " + go + "개를 맞혔어요." : ""); $("#res").hidden = false; $("#play").hidden = true; const sq = log.map((x) => (x[0] ? "🟩" : "🟥")).join(""); $("#share").onclick = () => share("오늘의 상식 10, " + pt + "점!\\n" + sq + "\\n나는 " + T + "래. 같은 문제 풀어 볼래?"); $("#res").scrollIntoView({ block: "center" }); }
function cal() { const s = store.get(KEY, {}) || {}, W = [..."일월화수목금토"]; const A = []; for (let k = 6; k >= 0; k--) { const d = new Date(); d.setDate(d.getDate() - k); const v = s[today(d)]; A.push(el("span", { class: v ? "d" : "", title: today(d) }, W[d.getDay()], el("br"), v ? String(v.pt) : "·")); } $("#cal").replaceChildren(...A); let n = 0; const d = new Date(); if (!s[today(d)]) d.setDate(d.getDate() - 1); while (s[today(d)]) { n++; d.setDate(d.getDate() - 1); } $("#sk").textContent = n > 1 ? n + "일째 이어 가는 중" : "상식 출석"; }
$("#more").onclick = () => { start(true); $("#card").scrollIntoView({ block: "center" }); }; cal(); const t0 = (store.get(KEY, {}) || {})[today()]; if (t0) result(t0.pt, t0.log); else start(false); window.__sq = { deck, Q, get cur() { return D[i]; } };
</script>`;
write("news", page({ slug: "news", name: "오늘의 상식 10", cat: "GameApplication", title: "상식 퀴즈 | 매일 10문제, 확신을 거는 상식 테스트", desc: "매일 새로 나오는 무료 상식 퀴즈 10문제입니다. 답을 고르고 얼마나 확실한지 걸어 보세요. 과학, 역사, 지리, 우리말 문제를 풀이와 함께 풀고 안다고 착각한 것까지 알아봐요.", faq, head: css, body, script: js }));
console.log("built news", Q.length);
