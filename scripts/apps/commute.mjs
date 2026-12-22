// 출퇴근 계산기: 1년 동안 길에서 보내는 날. node scripts/apps/commute.mjs
import { page, write, ver, AD, nextList, faqList } from "../kit/shell.mjs";
const faq = [
  ["출퇴근 시간 가치는 어떻게 계산하나요?", "한 달 실수령액을 209시간(주 40시간 근무의 월 환산 시간)으로 나눠 시간당 값을 구하고, 길에서 보내는 시간에 곱해요. 실제로 빠져나가는 돈이 아니라 비교용 숫자예요."],
  ["K-패스 환급은 어떻게 반영했나요?", "한 달에 15번 이상 타면, 비율 환급(일반 20%, 청년 30%)과 정액형 모두의카드 중 더 많이 돌려받는 쪽으로 계산해요. 출퇴근 시차 추가 환급이나 저소득층, 다자녀, 지자체 추가 혜택은 넣지 않았어요."],
  ["1년 근무일은 며칠로 보나요?", "일주일 출근 횟수에 52주를 곱하고 공휴일과 휴가로 20일(주 5일 기준)을 뺐어요. 출근 횟수가 적으면 같은 비율로 줄여요."],
  ["이사할 때 월세를 얼마나 더 내도 되나요?", "아래 '옮기면 이득일까' 칸에 새 출퇴근 시간을 넣으면, 아끼는 교통비와 시간 값을 더해 매달 얼마까지 더 내도 본전인지 알려 드려요."],
];
const M = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const css = `<style>
.k #toast{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:50;width:max-content;max-width:calc(100vw - 32px);margin:0;padding:12px 18px;border-radius:10px;background:var(--ink);color:var(--paper);font-size:16px}.k #toast:empty{display:none}
.cal{display:grid;grid-template-columns:repeat(31,1fr);gap:2px}.cal i{aspect-ratio:1;border-radius:2px;background:rgba(14,34,48,.13)}.cal i.x{background:transparent}.cal i.on{background:var(--coral)}.cal i.p{background:linear-gradient(90deg,var(--coral) var(--f),rgba(14,34,48,.13) var(--f))}
.trip{position:relative;height:78px;overflow:hidden;border-bottom:3px solid var(--ink);margin-bottom:12px}.trip svg{position:absolute;bottom:-1px;left:0;height:62px;animation:go 7s linear infinite}@keyframes go{from{transform:translateX(-160px)}to{transform:translateX(560px)}}
.do{list-style:none;padding:0;margin:0;display:grid;gap:10px}.do li{display:flex;justify-content:space-between;gap:12px;border-bottom:1px solid var(--line);padding-bottom:10px}.do b{font:800 19px var(--font-latin);white-space:nowrap}
.k .cols.b2{align-items:stretch}
</style>`;
const body = `<h1>나는 1년에 며칠을 길에서 보낼까?</h1>
<p class="lede">출퇴근 비용과 시간을 계산해요. 이사나 이직을 하면 얼마나 이득인지도 비교해요.</p>
<div class="cols"><form class="panel stack" id="f" autocomplete="off">
  <fieldset><legend class="lab">무엇을 타요?</legend><div class="seg"><label><input type="radio" name="mode" value="t" checked><span>대중교통</span></label><label><input type="radio" name="mode" value="c"><span>자동차</span></label><label><input type="radio" name="mode" value="w"><span>걷기·자전거</span></label></div></fieldset>
  <div class="f"><label for="min">집에서 회사까지 편도 <b id="mv">45분</b></label><input type="range" id="min" min="5" max="150" step="5" value="45"></div>
  <div class="two"><div class="f"><label for="days">일주일 출근</label><select id="days">${[1, 2, 3, 4, 5, 6].map((n) => `<option value="${n}"${n === 5 ? " selected" : ""}>${n}일</option>`).join("")}</select></div>
  <div class="f"><label for="pay">한 달 실수령액</label><div class="in"><input id="pay" inputmode="numeric" value="280"><span class="u">만원</span></div></div></div>
  <div class="stack" id="bt"><div class="two"><div class="f"><label for="fare">편도 요금 (환승 포함)</label><div class="in"><input id="fare" inputmode="numeric" value="1,550"><span class="u">원</span></div></div>
    <div class="f"><label for="kp">K-패스</label><select id="kp"><option value="no">안 써요</option><option value="g,1" selected>수도권 일반</option><option value="y,1">수도권 청년 (19~34세)</option><option value="g,0">지방 일반</option><option value="y,0">지방 청년 (19~34세)</option></select></div></div></div>
  <div class="stack" id="bc" hidden><div class="two"><div class="f"><label for="km">편도 거리</label><div class="in"><input id="km" inputmode="decimal" value="17"><span class="u">km</span></div></div><div class="f"><label for="eff">연비</label><div class="in"><input id="eff" inputmode="decimal" value="12"><span class="u">km/L</span></div></div>
    <div class="f"><label for="oil">기름값</label><div class="in"><input id="oil" inputmode="numeric" value="1,834"><span class="u">원/L</span></div></div><div class="f"><label for="toll">하루 통행료</label><div class="in"><input id="toll" inputmode="numeric" value="0"><span class="u">원</span></div></div><div class="f"><label for="park">한 달 주차비</label><div class="in"><input id="park" inputmode="numeric" value="0"><span class="u">원</span></div></div></div><small class="hint">보험료, 할부금, 수리비는 넣지 않은 값이에요.</small></div>
</form>
<div class="stack" aria-live="polite">
  <div class="dark"><p style="margin:0">하루 24시간 내내 달린다면 1년에</p><p class="big" id="dy"></p><p id="till" style="margin:0"></p></div>
  <div><div class="trip" aria-hidden="true"><svg viewBox="0 0 150 62" id="veh"></svg></div><div class="cal" id="cal" role="img" aria-label="1년 달력에서 길 위에 있는 날"></div><p class="hint" id="caln"></p></div>
  <button class="btn main wide" id="share" type="button">내 길 위의 날짜 보내기</button>
</div></div>
<section><h2>돈으로 보면</h2><div class="scroll"><table><thead><tr><th></th><th>한 달</th><th>1년</th></tr></thead><tbody id="tb"></tbody></table></div><p class="hint" id="kn"></p></section>
${AD}
<section><h2>옮기면 이득일까?</h2><div class="cols b2"><div class="panel stack"><div class="f"><label for="nmin">새 출퇴근 편도 <b id="nv">20분</b></label><input type="range" id="nmin" min="0" max="150" step="5" value="20"></div><div class="f"><label for="ncost">새 교통비 (한 달)</label><div class="in"><input id="ncost" inputmode="numeric" value="50,000"><span class="u">원</span></div></div></div><div class="dark" id="mv2" aria-live="polite"></div></div></section>
<section><h2>그 시간에 할 수 있던 것</h2><ul class="do" id="can"></ul></section>
<section class="prose src"><h2>기준과 출처</h2><p>통근 평균은 하루 왕복 73.9분, 수도권 82.0분이에요 (<a href="https://eiec.kdi.re.kr/policy/materialView.do?num=261474" target="_blank" rel="noopener">통계청 통근 근로자 이동 특성, 2024년 6월 기준</a>). 통신 자료로 만든 실험적 통계예요.</p><p>모두의카드 기준금액은 <a href="https://www.korea.kr/news/policyNewsView.do?newsId=148957978" target="_blank" rel="noopener">정부 안내</a>의 원래 금액이에요. 2026년 4~9월의 반값 기준은 끝나서 넣지 않았어요. 2027년에 반값 기준을 1년 내내 쓰는 방안이 국회에서 논의됐지만, 확정된 기준금액은 2026년 12월 23일까지 확인하지 못했어요. 정해지면 돌려받는 돈이 더 커질 수 있어요. 기름값 1,834원은 2026년 12월 셋째 주 <a href="https://biz.sbs.co.kr/amp/article/20000353857" target="_blank" rel="noopener">전국 휘발유 평균</a>, 1,550원은 <a href="https://www.etoday.co.kr/news/view/2480312" target="_blank" rel="noopener">수도권 지하철 기본요금</a>이에요. 2026-12-22에 확인했어요.</p></section>
${faqList(faq)}
${nextList([["space", "평수 계산기", "이사 갈 집을 3D로 채워 봐요"], ["rent", "전월세 전환 계산기", "보증금과 월세를 바꿔 봐요"], ["salary-tax", "연봉 실수령액", "옮길 회사 월급을 비교해요"]])}`;
const script = `<script type="module">
import{$,$$,el,won,korean,share,store}from"${ver("/assets/kit/kit.js")}";
const n=id=>Math.min(1e9,Math.max(0,parseFloat($("#"+id).value.replace(/,/g,""))||0)),ML=${JSON.stringify(M)};
// K-패스: 비율 환급과 정액형(일반형: 1회 3천원 미만, 플러스형: 제한 없음) 중 큰 쪽. 월 15회 이상.
function kpass(kind,rides,fare){if(kind==="no"||rides<15)return{r:0,by:""};const[a,m]=kind.split(","),S=rides*fare,y=a==="y",cap=m==="1"?(y?[55e3,9e4]:[62e3,1e5]):(y?[5e4,85e3]:[55e3,95e3]);
 const L=[["비율 환급 "+(y?30:20)+"%",Math.min(rides,60)*fare*(y?.3:.2)],["모두의카드 플러스형",S-cap[1]]];if(fare<3000)L.push(["모두의카드 일반형",S-cap[0]]);const b=L.sort((p,q)=>q[1]-p[1])[0];return{r:Math.floor(b[1]),by:b[0]}}
window.__kpass=kpass;
const train='<rect x="4" y="8" width="118" height="42" rx="10" fill="#16b892" stroke="#0e2230" stroke-width="3"/><path d="M122 14q18 6 20 34h-20z" fill="#16b892" stroke="#0e2230" stroke-width="3"/><rect x="14" y="17" width="20" height="14" rx="3" fill="#fffdf6"/><rect x="41" y="17" width="20" height="14" rx="3" fill="#fffdf6"/><rect x="68" y="17" width="20" height="14" rx="3" fill="#fffdf6"/><rect x="95" y="17" width="20" height="14" rx="3" fill="#fffdf6"/><path d="M4 39h118" stroke="#ffb81c" stroke-width="5"/><g fill="#0e2230"><circle cx="26" cy="54" r="7"/><circle cx="50" cy="54" r="7"/><circle cx="92" cy="54" r="7"/><circle cx="116" cy="54" r="7"/></g>';
const car='<path d="M10 44v-14q0-6 8-7l14-3 14-14q3-3 8-3h32q6 0 9 4l12 13 16 3q9 2 9 11v10z" fill="#ff4b33" stroke="#0e2230" stroke-width="3"/><path d="M42 20l10-10h16v10zM74 10h12l9 10H74z" fill="#fffdf6"/><circle cx="36" cy="48" r="12" fill="#0e2230"/><circle cx="104" cy="48" r="12" fill="#0e2230"/><circle cx="36" cy="48" r="5" fill="#fff6de"/><circle cx="104" cy="48" r="5" fill="#fff6de"/>';
const bike='<g fill="none" stroke="#0e2230" stroke-width="4"><circle cx="38" cy="44" r="15"/><circle cx="102" cy="44" r="15"/><path d="M38 44l20-24h32l12 24M58 20l12 24h-32M70 44l20-24-3-9h10" stroke="#ff4b33"/></g><path d="M48 18h18" stroke="#0e2230" stroke-width="6"/>';
let R={};
function draw(){const mode=$("[name=mode]:checked").value,w=+$("#days").value,min=+$("#min").value,D=Math.round(w*(52-4)),dm=D/12,h=min*2*D/60,days=h/24,hourly=n("pay")*1e4/209;
 $("#bt").hidden=mode!=="t";$("#bc").hidden=mode!=="c";$("#mv").textContent=min+"분";$("#nv").textContent=$("#nmin").value+"분";$("#veh").innerHTML=mode==="t"?train:mode==="c"?car:bike;
 let gross=0,ref={r:0,by:""};if(mode==="t"){const rides=Math.round(dm*2);gross=rides*n("fare");ref=kpass($("#kp").value,rides,n("fare"))}else if(mode==="c")gross=(n("eff")?n("km")*2/n("eff")*n("oil"):0)*dm+n("toll")*dm+n("park");
 const net=gross-ref.r,tv=Math.round(h/12*hourly/1e3)*1e3;R={days,h,net,hourly,D,dm,min};
 $("#dy").textContent=days.toFixed(1)+"일";const d=new Date(2027,0,1);d.setHours(0,0,0,0);d.setTime(d.getTime()+Math.max(0,Math.ceil(days)-1)*864e5);
 $("#till").textContent="1월 1일에 출발해서 "+(d.getMonth()+1)+"월 "+d.getDate()+"일에야 내리는 셈이에요. 시간으로는 "+Math.round(h).toLocaleString()+"시간이에요.";
 const c=[];let left=days;for(let m=0;m<12;m++)for(let k=1;k<=31;k++){const i=document.createElement("i");if(k>ML[m])i.className="x";else{if(left>=1)i.className="on";else if(left>0){i.className="p";i.style.setProperty("--f",Math.round(left*100)+"%")}left-=1}c.push(i)}$("#cal").replaceChildren(...c);
 const rt=min*2,df=rt-73.9;$("#caln").textContent="1년 "+D+"일 출근 기준이에요. 하루 왕복 "+rt+"분으로 전국 평균 73.9분보다 "+Math.abs(df).toFixed(0)+"분 "+(df>=0?"길어요.":"짧아요.");
 const row=(a,m,y)=>el("tr",{},el("td",{},a),el("td",{},won(m)),el("td",{},korean(Math.round(y))));
 $("#tb").replaceChildren(...[row("교통비",gross,gross*12),ref.r&&row("K-패스 환급",-ref.r,-ref.r*12),ref.r&&row("실제로 쓰는 돈",net,net*12),row("시간을 돈으로 바꾸면",tv,tv*12)].filter(Boolean));
 $("#kn").textContent=ref.r?"이 조건에서는 "+ref.by+" 쪽이 더 많이 돌려받아요.":mode==="t"&&$("#kp").value!=="no"?"K-패스 환급은 한 달에 15번 이상 탈 때 받을 수 있어요.":"";
 const nm=+$("#nmin").value,sh=(min-nm)*2*dm/60,sm=net-n("ncost"),val=sm+sh*hourly;
 $("#mv2").replaceChildren(el("p",{style:"margin:0"},val>=0?"매달 이만큼 더 내도 본전이에요":"옮기면 매달 이만큼 손해예요"),el("p",{class:"big"},won(Math.abs(Math.round(val/1e3)*1e3))),el("p",{style:"margin:0"},"한 달에 "+Math.abs(sh).toFixed(1)+"시간"+(sh>=0?"이 생기고":"을 더 쓰고")+" 교통비는 "+won(Math.abs(sm))+(sm>=0?" 줄어요.":" 늘어요.")+" 연봉으로 치면 실수령 "+korean(Math.abs(Math.round(val*12/1e4)*1e4))+" 차이예요."));
 $("#can").replaceChildren(...[["2시간짜리 영화",h/2,"편"],["잠 8시간",h/8,"번"],["30분 산책",h/.5,"번"],["서울에서 부산까지 KTX (편도 2시간 40분으로 계산)",h/(160/60),"번"]].map(([a,v,u])=>el("li",{},el("span",{},a),el("b",{},Math.floor(v).toLocaleString()+u))));
 store.set("ff_commute",Object.fromEntries($$("#f input:not([type=radio]),#f select,#nmin,#ncost").map(e=>[e.id,e.value]).concat([["mode",mode]])))}
const s=store.get("ff_commute");if(s)for(const[k,v]of Object.entries(s)){if(k==="mode"){const r=$('[name=mode][value="'+v+'"]');if(r)r.checked=true}else if($("#"+k))$("#"+k).value=v}
document.querySelector(".k").addEventListener("input",e=>{if(e.target.inputMode==="numeric"){const v=e.target.value.replace(/[^0-9]/g,"").slice(0,8);e.target.value=v?(+v).toLocaleString():""}draw()});$("#f").onsubmit=e=>e.preventDefault();
$("#share").onclick=()=>share("나는 출퇴근으로 1년에 "+R.days.toFixed(1)+"일을 길에서 보내. 너는 며칠이야?");draw();
</script>`;
write("commute", page({ slug: "commute", title: "출퇴근 비용 시간 계산기, 1년에 며칠을 길에서 보낼까", name: "출퇴근 계산기", desc: "편도 시간과 요금을 넣으면 1년 출퇴근 시간이 며칠인지, 교통비와 K-패스 환급이 얼마인지 계산해요. 이사하거나 이직할 때 월세를 얼마까지 더 내도 본전인지도 비교해요.", faq, head: css, body, script }));
