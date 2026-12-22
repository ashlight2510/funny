// 나이 계산기 + 생일 케이크 + 우리 집 생일표. node scripts/apps/birth.mjs
import { page, write, ver, AD, nextList, faqList } from "../kit/shell.mjs";
const NOW = 2026, ZOD = ["원숭이", "닭", "개", "돼지", "쥐", "소", "호랑이", "토끼", "용", "뱀", "말", "양"];
const rows = (Y) => Array.from({ length: 86 }, (_, i) => Y - i).map((y) => `<tr data-y="${y}"><td>${y}년생</td><td>${Y === y ? "0세" : `${Y - y - 1}세 / ${Y - y}세`}</td><td>${Y - y + 1}살</td><td>${ZOD[y % 12]}띠</td></tr>`).join("");
const law = (n, t = n) => `<a href="https://www.law.go.kr/법령/${encodeURIComponent(n)}" target="_blank" rel="noopener">${t}</a>`;
const faq = [
  ["만 나이는 어떻게 계산해요?", "태어난 날을 0살로 보고 생일이 올 때마다 한 살을 더해요. 올해에서 태어난 해를 뺀 뒤, 아직 생일이 안 지났으면 1을 더 빼면 돼요. 2023년 6월 28일부터 법과 행정에서 나이는 따로 정한 게 없으면 만 나이예요."],
  ["연 나이는 어디에 쓰여요?", "올해에서 태어난 해만 뺀 나이예요. 술과 담배를 살 수 있는 나이처럼, 생일과 상관없이 해가 바뀌면 한꺼번에 적용하는 규칙에 쓰여요."],
  ["2월 29일에 태어나면 생일이 언제예요?", "윤년이 아니면 2월 28일에 챙기는 사람도 있고 3월 1일에 챙기는 사람도 있어요. 2월 29일을 넣으면 둘 중에 고를 수 있어요."],
  ["생년월일이 어딘가에 저장되나요?", "서버로 보내지 않아요. 계산한 날짜와 생일표는 이 기기에만 남고, '생일표 비우기'로 지울 수 있어요."],
];
const css = `<style>
.k #toast{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:50;width:max-content;max-width:calc(100vw - 32px);margin:0;padding:12px 18px;border-radius:10px;background:var(--ink);color:var(--paper);font-size:16px}.k #toast:empty{display:none}
.ymd{display:grid;grid-template-columns:1.5fr 1fr 1fr;gap:8px}.ymd input{text-align:center;font-size:21px!important}
.cake{background:#bfe3f2;border:2px solid var(--ink);border-radius:14px;overflow:hidden;position:relative}.cake svg{display:block;width:100%;height:auto;max-height:330px}.cake .btn{position:absolute;right:12px;bottom:12px}
.fl{transform-box:fill-box;transform-origin:50% 100%;animation:fl .5s ease-in-out infinite alternate}@keyframes fl{from{transform:scale(.88,1.05) rotate(-4deg)}to{transform:scale(1.08,.94) rotate(4deg)}}.out .fl{animation:none;opacity:0;transition:opacity .25s}.sm{opacity:0}.out .sm{animation:sm 1.4s ease-out forwards}@keyframes sm{20%{opacity:.7}to{opacity:0;transform:translateY(-34px)}}
@media(max-width:819px){.k .cols{display:flex;flex-direction:column;align-items:stretch;gap:16px}.k .cols>.stack{display:contents}.k .cols form{order:0}.k .cols .dark{order:1}.k .cols .ages{order:2}.k .cols .cake{order:3}.k .cols #cnote{order:4}.k .cols .row,.k .cols details{order:5}}
.ages{display:grid;grid-template-columns:repeat(3,1fr);border:2px solid var(--ink);border-radius:12px;background:var(--paper)}.ages div{padding:12px 8px;text-align:center}.ages div+div{border-left:2px solid var(--ink)}.ages b{display:block;font:800 28px var(--font-latin)}
.time{list-style:none;padding:0;margin:0}.time li{display:grid;grid-template-columns:112px 1fr;gap:14px;padding:12px 0 12px 16px;border-left:3px solid var(--ink);position:relative}.time li::before{content:"";position:absolute;left:-9px;top:20px;width:14px;height:14px;border-radius:50%;border:2px solid var(--ink);background:var(--paper-2)}.time li.past::before{background:var(--mint)}.time li.nextup{background:var(--sun);border-radius:0 10px 10px 0}.time b{font:600 16px var(--font-latin)}.time small{display:block;font-size:14px;color:var(--muted-on-paper)}
.fam{list-style:none;margin:16px 0;padding:0}.fam li{display:grid;grid-template-columns:1fr auto auto;gap:12px;align-items:center;border-bottom:1px solid var(--line);padding:6px 0}.fam b{font:800 20px var(--font-latin)}.fam button{min-width:44px;min-height:44px;border:0;background:none;color:#8f1f10;font-size:15px;cursor:pointer}
.tall{max-height:380px;overflow:auto;border:2px solid var(--ink);border-radius:12px;padding:0 12px}.tall thead th{position:sticky;top:0;background:var(--paper-2)}.k tr.here td{background:var(--sun)}
</style>`;
const body = `<h1>만 나이 계산기</h1>
<div class="cols"><div class="stack">
  <form class="f" id="f" autocomplete="off"><fieldset><legend>태어난 날</legend><div class="ymd"><input id="y" inputmode="numeric" maxlength="4" placeholder="1995" aria-label="태어난 해"><input id="m" inputmode="numeric" maxlength="2" placeholder="3" aria-label="태어난 달"><input id="d" inputmode="numeric" maxlength="2" placeholder="14" aria-label="태어난 날"></div></fieldset><p class="warn" id="err" hidden style="margin:10px 0 0"></p>
  <div id="leap" hidden style="margin-top:12px"><span class="lab">윤년이 아닌 해의 생일</span><div class="seg"><label><input type="radio" name="lp" value="0228" checked><span>2월 28일</span></label><label><input type="radio" name="lp" value="0301"><span>3월 1일</span></label></div></div></form>
  <div class="cake" id="cake"><svg viewBox="0 0 400 300" role="img" id="csvg"></svg><button class="btn main" type="button" id="blow">후! 불기</button></div>
  <p class="hint" id="cnote" style="margin:0"></p>
</div><div class="stack" aria-live="polite">
  <div class="dark"><p style="margin:0" id="r0">오늘 만 나이는</p><p class="big" id="r1">-</p><p style="margin:0" id="r2"></p></div>
  <div class="ages"><div>만 나이<b id="a1">-</b></div><div>연 나이<b id="a2">-</b></div><div>세는 나이<b id="a3">-</b></div></div>
  <div class="row"><button class="btn main" id="share" type="button">내 숫자 보내기</button><button class="btn" id="keep" type="button">생일표에 넣기</button></div>
  <details><summary style="min-height:44px;cursor:pointer;padding:10px 0">다른 날 기준으로 보기</summary><div class="f"><label for="base">기준일</label><input type="date" id="base" min="1900-01-01" max="2200-12-31"></div></details>
</div></div>
<section><h2>우리 집 생일표</h2><p>가족과 친구 생일을 넣어 두면 다음 생일이 가까운 순서로 보여 줘요. 이 기기에만 저장돼요.</p><form class="panel" id="ff"><div class="two"><div class="f"><label for="fn">이름</label><input id="fn" maxlength="12" placeholder="엄마" required></div><div class="f"><label for="fd">양력 생일</label><input id="fd" type="date" min="1900-01-01" required></div></div><button class="btn wide" style="margin-top:14px">추가</button><ul class="fam" id="fam"></ul><button class="btn" type="button" id="fclr" hidden>생일표 비우기</button></form></section>
<section><h2>내 나이로 달라지는 날</h2><p>지금 법을 기준으로 적었어요. 이미 지난 날은 그때 기준이 달랐을 수 있어요.</p><ol class="time" id="time"></ol></section>
${AD}
<section><h2><span id="ty">${NOW}</span>년 출생연도별 나이표</h2><div class="tall" tabindex="0" role="region" aria-label="출생연도별 나이표"><table><thead><tr><th>태어난 해</th><th>만 나이 (생일 전/후)</th><th>세는 나이</th><th>띠</th></tr></thead><tbody id="tb">${rows(NOW)}</tbody></table></div><p class="hint">띠는 양력 태어난 해로 적었어요. 1~2월생은 음력설이나 입춘을 기준으로 앞 해의 띠로 보기도 해요.</p></section>
<section class="prose src"><h2>기준과 출처</h2><p>${law("행정기본법", "행정기본법 제7조의2")}와 ${law("민법", "민법 제4조, 제158조")}(만 나이와 성년), ${law("청소년보호법", "청소년 보호법 제2조")}(만 19세가 되는 해의 1월 1일), ${law("공직선거법", "공직선거법 제15조")}(선거권 18세), ${law("도로교통법", "도로교통법 제82조")}(면허 나이), ${law("국민연금법", "국민연금법")}(연금 받는 나이)을 따랐어요. 법이 바뀌면 달라질 수 있어요.</p></section>
${faqList(faq)}
${nextList([["day", "디데이 계산기", "생일까지 며칠인지 달력으로 봐요"], ["average", "한국 평균 vs 나", "내 하루는 평균과 얼마나 닮았을까요"], ["fortune", "오늘의 운세", "가볍게 오늘 하루를 펼쳐 봐요"]])}`;
const script = `<script type="module">
import{$,$$,el,share,store,toast,today}from"${ver("/assets/kit/kit.js")}";
const DAY=864e5,U=(y,m,d)=>new Date(Date.UTC(y,m-1,d)),parse=s=>{const m=/^(\\d{4})-(\\d\\d?)-(\\d\\d?)$/.exec(s||"");if(!m)return null;const t=U(+m[1],+m[2],+m[3]);return t.getUTCFullYear()===+m[1]&&t.getUTCMonth()===m[2]-1&&t.getUTCDate()===+m[3]?t:null},iso=d=>d.toISOString().slice(0,10),ko=d=>d.getUTCFullYear()+"년 "+(d.getUTCMonth()+1)+"월 "+d.getUTCDate()+"일",WD="일월화수목금토";
const isL=y=>y%4===0&&y%100!==0||y%400===0;
function bday(b,y,lp){const m=b.getUTCMonth()+1,d=b.getUTCDate();return m===2&&d===29&&!isL(y)?(lp==="0301"?U(y,3,1):U(y,2,28)):U(y,m,d)}
function ages(b,t,lp="0228"){const Y=t.getUTCFullYear()-b.getUTCFullYear(),had=t>=bday(b,t.getUTCFullYear(),lp);let n=bday(b,t.getUTCFullYear(),lp);if(n<t)n=bday(b,t.getUTCFullYear()+1,lp);return{man:had?Y:Y-1,yeon:Y,count:Y+1,next:n,left:Math.round((n-t)/DAY),days:Math.round((t-b)/DAY)}}
window.__ages=(b,t,lp)=>{const r=ages(parse(b),parse(t),lp);return{...r,next:iso(r.next)}};
const nps=y=>y<=1952?60:y<=1956?61:y<=1960?62:y<=1964?63:y<=1968?64:65;
let B=null,lp="0228",base=parse(today()),custom=false;
function cake(age){const s=[],big=Math.min(12,Math.floor(age/10)),small=age%10,all=[...Array(big).fill(1),...Array(small).fill(0)],n=all.length,cols=["#ff4b33","#16b892","#2aa9e0","#fffdf6"];
 s.push('<ellipse cx="200" cy="272" rx="170" ry="16" fill="#fffdf6" stroke="#0e2230" stroke-width="3"/><path d="M62 180v78q0 14 138 14t138-14v-78z" fill="#ff8d7b" stroke="#0e2230" stroke-width="3"/><path d="M62 222q138 26 276 0v18q-138 26-276 0z" fill="#fff6de"/><ellipse cx="200" cy="180" rx="138" ry="30" fill="#fffdf6" stroke="#0e2230" stroke-width="3"/><path d="M62 180q2 34 20 34t18-20q4 34 24 32t20-24q6 40 28 36t20-32q6 36 28 32t22-34q6 32 24 30t18-34q4 22 20 20t14-40" fill="#fffdf6" stroke="#0e2230" stroke-width="3"/>');
 const step=n>1?Math.min(34,216/(n-1)):0;all.map((b,i)=>({b,x:200+(i-(n-1)/2)*step,y:176+(i%2?12:-6),i})).sort((a,b)=>a.y-b.y).forEach(({b,x,y,i})=>{const h=b?74:46,w=b?13:8,c=b?"#ffb81c":cols[i%4];s.push('<g><rect x="'+(x-w/2)+'" y="'+(y-h)+'" width="'+w+'" height="'+h+'" rx="3" fill="'+c+'" stroke="#0e2230" stroke-width="2"/><path d="M'+x+" "+(y-h)+'v-6" stroke="#0e2230" stroke-width="2"/><path class="fl" style="animation-delay:-'+(i*.13%1).toFixed(2)+'s" d="M'+x+" "+(y-h-26)+'q9 12 0 22q-9-10 0-22" fill="#ff8a1c" stroke="#0e2230" stroke-width="1.5"/><path class="sm" d="M'+x+" "+(y-h-8)+'q-6-8 0-14t0-14" fill="none" stroke="#6b7a82" stroke-width="3"/></g>')});
 $("#csvg").innerHTML=s.join("");$("#csvg").setAttribute("aria-label","초 "+n+"개를 꽂은 생일 케이크");$("#cake").classList.remove("out");$("#blow").hidden=!n;$("#blow").textContent="후! 불기";
 $("#cnote").textContent=n?"큰 초 "+big+"개, 작은 초 "+small+"개예요."+(age>129?" 큰 초는 12개까지만 그렸어요.":""):"첫 생일을 기다리는 중이에요."}
function draw(){const v=["y","m","d"].map(i=>$("#"+i).value.trim()),full=v[0].length===4&&v[1]&&v[2],b=full?parse(v[0]+"-"+v[1]+"-"+v[2]):null,E=$("#err");
 $("#leap").hidden=!(+v[1]===2&&+v[2]===29);E.hidden=true;if(full&&!b){E.hidden=false;E.textContent="달력에 없는 날짜예요. 다시 확인해 주세요."}else if(b&&b>base){E.hidden=false;E.textContent="기준일보다 뒤에 있는 날짜예요."}
 B=b&&b<=base&&b.getUTCFullYear()>=1900?b:null;if(b&&b.getUTCFullYear()<1900){E.hidden=false;E.textContent="1900년부터 넣을 수 있어요."}
 if(!B){for(const i of["r1","a1","a2","a3"])$("#"+i).textContent="-";$("#r2").textContent="태어난 날을 넣으면 바로 계산해요.";cake(30);$("#cnote").textContent="큰 초 하나가 열 살이에요.";$("#time").replaceChildren(el("li",{},el("b",{},"?"),el("span",{},"위에 태어난 날을 넣어 주세요.")));return}
 const a=ages(B,base,lp);$("#r0").textContent=(custom?ko(base):"오늘")+" 만 나이는";$("#r1").textContent=a.man+"세";$("#a1").textContent=a.man;$("#a2").textContent=a.yeon;$("#a3").textContent=a.count;
 $("#r2").textContent=(a.left===0?"생일이에요. 축하해요! ":"다음 생일은 "+ko(a.next)+" "+WD[a.next.getUTCDay()]+"요일, "+a.left+"일 남았어요. ")+"태어난 지 "+a.days.toLocaleString()+"일이 지났어요.";cake(a.man);
 const Y=B.getUTCFullYear(),at=n=>bday(B,Y+n,lp),L=[...(Y>=2003?[[U(Y+7,3,1),"초등학교 입학","만 6세가 된 다음 해 3월이에요."]]:[]),[at(16),"원동기 면허","만 16세부터예요."],[at(17),"주민등록증","만 17세부터 발급 대상이에요."],[at(18),"운전면허, 투표","1·2종 보통면허와 선거권 모두 만 18세예요."],[U(Y+19,1,1),"술과 담배 구매","생일과 상관없이 만 19세가 되는 해 1월 1일부터예요."],[at(19),"법적 성인","민법에서 성년은 만 19세예요."],[new Date(+B+1e4*DAY),"태어난 지 1만 일","하루하루가 쌓여 1만 번째예요."],[new Date(+B+2e4*DAY),"태어난 지 2만 일","1만 일을 두 번 채웠어요."],[at(60),"환갑","태어난 해의 간지가 60년 만에 돌아와요."],[at(nps(Y)),"국민연금 받는 나이",Y+"년생은 만 "+nps(Y)+"세부터예요 (가입 10년 이상)."],[at(65),"기초연금 신청 나이","만 65세부터이고 소득과 재산 기준도 봐요."]].sort((p,q)=>p[0]-q[0]);
 const nx=L.find(x=>x[0]>base);$("#time").replaceChildren(...L.map(x=>el("li",{class:x===nx?"nextup":x[0]<=base?"past":null},el("b",{},iso(x[0]).replace(/-/g,".")),el("span",{},x[1]+(x===nx?" (다음, "+Math.round((x[0]-base)/DAY).toLocaleString()+"일 뒤)":""),el("small",{},x[2])))));
 $$("#tb tr").forEach(t=>t.classList.toggle("here",+t.dataset.y===Y));store.set("ff_birth",{b:iso(B),lp})}
const set=b=>{$("#y").value=b.getUTCFullYear();$("#m").value=b.getUTCMonth()+1;$("#d").value=b.getUTCDate()};
for(const[i,l,n]of[["y",4,"m"],["m",2,"d"],["d",2,null]])$("#"+i).oninput=e=>{const v=e.target.value.replace(/\\D/g,"");if(i==="y"&&v.length===8){e.target.value=v.slice(0,4);$("#m").value=+v.slice(4,6);$("#d").value=+v.slice(6);draw();return}e.target.value=v.slice(0,l);if(n&&(v.length===l||i==="m"&&+v>1))$("#"+n).focus();draw()};
$("#y").maxLength=8;$$("[name=lp]").forEach(r=>r.onchange=()=>{lp=r.value;draw()});$("#f").onsubmit=e=>e.preventDefault();
$("#blow").onclick=()=>{const o=$("#cake").classList.toggle("out");$("#blow").textContent=o?"다시 켜기":"후! 불기";if(o&&B)$("#cnote").textContent="소원은 비밀로 해 두세요."};
$("#base").value=today();$("#base").onchange=e=>{const t=parse(e.target.value);base=t||parse(today());custom=!!t&&e.target.value!==today();draw()};
$("#share").onclick=()=>{if(!B)return toast("태어난 날을 먼저 넣어 주세요.");const a=ages(B,base,lp);share("오늘은 내가 태어난 지 "+a.days.toLocaleString()+"일째 날이야. 다음 생일까지는 "+a.left+"일. 너는 며칠째야?")};
let fam=store.get("ff_family",[]);if(!Array.isArray(fam))fam=[];fam=fam.filter(x=>x&&parse(x.d));
function famDraw(){store.set("ff_family",fam);const t=parse(today()),L=fam.map(x=>({x,a:ages(parse(x.d),t)})).sort((p,q)=>p.a.left-q.a.left);$("#fclr").hidden=!L.length;$("#fam").replaceChildren(...L.map(({x,a})=>el("li",{},el("span",{},x.n+" ",el("small",{class:"hint",style:"margin:0"},(a.next.getUTCMonth()+1)+"월 "+a.next.getUTCDate()+"일에 만 "+(a.next.getUTCFullYear()-parse(x.d).getUTCFullYear())+"세")),el("b",{},a.left?"D-"+a.left:"오늘!"),el("button",{type:"button","aria-label":x.n+" 지우기",onclick(){fam=fam.filter(z=>z!==x);famDraw()}},"삭제"))))}
const addF=(n,d)=>{if(fam.length>=50)return toast("50명까지 넣을 수 있어요.");fam.push({n,d});famDraw();toast(n+" 생일을 넣었어요.")};
$("#ff").onsubmit=e=>{e.preventDefault();const d=parse($("#fd").value);if(!d||d>parse(today()))return toast("생일을 다시 확인해 주세요.");addF($("#fn").value.trim()||"이름 없음",iso(d));$("#fn").value=$("#fd").value=""};
$("#fclr").onclick=()=>{if(confirm("생일표를 모두 지울까요?")){fam=[];famDraw()}};
$("#keep").onclick=()=>{if(!B)return toast("태어난 날을 먼저 넣어 주세요.");$("#fn").value="";$("#fd").value=iso(B);$("#ff").scrollIntoView({block:"center"});$("#fn").focus();toast("이름을 적고 추가를 눌러 주세요.")};
const Y=new Date().getFullYear();if(Y!==${NOW}){const Z=${JSON.stringify(ZOD)};$("#ty").textContent=Y;$("#tb").replaceChildren(...Array.from({length:86},(_,i)=>Y-i).map(y=>el("tr",{"data-y":y},el("td",{},y+"년생"),el("td",{},y===Y?"0세":(Y-y-1)+"세 / "+(Y-y)+"세"),el("td",{},Y-y+1+"살"),el("td",{},Z[y%12]+"띠"))))}
const q=new URLSearchParams(location.search),qb=parse((q.get("b")||"").replace(/^(\\d{4})(\\d\\d)(\\d\\d)$/,"$1-$2-$3")),sv=store.get("ff_birth");
if(qb){set(qb);if(q.get("lp")==="0301")lp="0301";const d=parse(q.get("d"));if(d){base=d;custom=iso(d)!==today();$("#base").value=iso(d)}}else if(sv&&parse(sv.b)){set(parse(sv.b));lp=sv.lp==="0301"?"0301":"0228"}
$('[name=lp][value="'+lp+'"]').checked=true;draw();famDraw();
</script>`;
write("birth", page({ slug: "birth", title: "만 나이 계산기, 연 나이 세는 나이와 생일 디데이", name: "만 나이 계산기", desc: "생년월일을 넣으면 만 나이, 연 나이, 세는 나이와 다음 생일까지 남은 날을 계산해요. 술, 면허, 국민연금처럼 나이로 달라지는 날짜와 출생연도별 나이표도 있어요.", faq, head: css, body, script }));
