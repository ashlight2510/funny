// 프리랜서·N잡 종합소득세(3.3% 정산) 계산기. node scripts/apps/tax.mjs
import { page, write, ver, AD, nextList, faqList } from "../kit/shell.mjs"; import { progressiveTax, salary } from "../../public/assets/money/core.js";
// 국세청고시 제2026-14호(2026-03-30) 2025년 귀속 경비율: [코드, 이름, 단순 기본율, 단순 초과율, 기준경비율]
const JOBS = [
  ["940909", "그 밖의 프리랜서 (기타 자영업)", 64.1, 49.7, 17.4], ["940926", "소프트웨어 프리랜서", 64.4, 50.2, 20.9], ["940306", "유튜버·스트리머 (1인 미디어)", 64.1, 49.7, 12.1],
  ["940100", "작가", 58.7, 42.2, 7.2], ["940200", "화가·일러스트 등 예술가", 68.0, 55.2, 16.6], ["940903", "학원 강사", 61.7, 46.4, 15.4], ["940925", "방과후 강사", 69.3, 57.0, 19.3],
  ["940920", "학습지 방문 강사", 75.0, 65.0, 31.5], ["940600", "자문·고문·감독료", 58.4, 41.8, 7.6], ["940302", "배우", 29.0, 10.6, 5.9], ["940303", "모델", 40.9, 17.3, 10.0], ["940304", "가수", 13.5, 4.2, 5.7], ["940301", "작곡가", 49.7, 29.6, 5.8],
  ["940500", "연예 보조 서비스", 70.9, 59.3, 16.2], ["940904", "직업 운동가", 54.5, 36.3, 15.7], ["940906", "보험설계사", 77.6, 68.6, 28.5], ["940918", "퀵서비스 배달원", 79.4, 71.2, 19.8], ["940913", "대리운전 기사", 73.7, 63.2, 32.2],
  ["940916", "행사 도우미", 69.8, 57.7, 15.5], ["940912", "개인 간병인", 80.2, 72.3, 34.0], ["940914", "골프장 캐디", 74.3, 64.0, 20.9], ["940919", "이삿짐 운반원", 74.2, 63.9, 27.6], ["940927", "관광통역 안내사", 64.1, 49.7, 17.0],
];
const SRC = "https://www.law.go.kr/LSW/flDownload.do?flSeq=162974109";
const faq = [
  ["3.3% 뗐는데 세금을 또 내나요?", "3.3%(2027년부터 2.2%)는 최종 세금이 아니라 미리 낸 돈이에요. 다음 해 5월에 1년 치 소득으로 진짜 세금을 계산해서, 미리 낸 돈이 더 많으면 돌려받고 모자라면 더 내요."],
  ["2.2%로 줄면 세금도 줄어드나요?", "아니에요. 미리 떼는 비율만 줄고 1년 세금은 그대로예요. 달마다 받는 돈이 조금 늘어나는 대신, 5월에 돌려받는 돈이 줄거나 더 낼 돈이 늘어요. 100만원을 받을 때마다 11,000원 차이예요."],
  ["2.2%가 안 되는 일도 있나요?", "보험설계사, 방문판매원, 음료 배달원과 의료·보건 용역은 2027년에도 3.3%를 떼요. 간병인이 의료·보건 용역에 들어가는지는 시행령이 나와야 분명해져서, 이 계산기는 2.2%로 계산해요."],
  ["단순경비율과 기준경비율은 무엇이 달라요?", "장부가 없을 때 경비를 얼마나 인정할지 정한 비율이에요. 단순경비율은 수입의 절반 넘게 경비로 보는 업종이 많고, 기준경비율은 비율이 낮은 대신 임차료·인건비처럼 증빙이 있는 주요 경비를 따로 빼요. 프리랜서는 보통 작년 수입 3,600만원이 갈림길이에요."],
  ["직장에 다니면서 부업을 하면 어떻게 되나요?", "월급과 부업 소득을 합쳐서 세율을 정해요. 월급이 이미 높은 구간에 있으면 부업 소득에는 그 높은 세율이 붙어서, 미리 뗀 세금으로는 모자라 더 내는 일이 많아요."],
  ["3.3% 환급금은 언제 들어오나요?", "5월에 종합소득세를 신고하면 신고 기한이 지난 뒤 30일 안에 들어와요. 보통 6월 말쯤이에요. 지방소득세 환급금은 따로 조금 늦게 들어올 수 있어요."],
  ["신고를 안 한 지난해 것도 돌려받을 수 있나요?", "네. 신고를 놓쳤다면 5년 안에 기한 후 신고로 돌려받을 수 있어요. 홈택스에서 해마다 따로 신고해요."],
  ["이 계산기 결과대로 신고하면 되나요?", "아니에요. 의료비, 연금저축, 기부금, 노란우산 같은 공제와 업종별 예외는 넣지 않았어요. 돈을 미리 준비하는 용도로 쓰고, 실제 신고는 홈택스나 세무사에게 확인해 주세요."],
];
const css = `<style>
.k #toast{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:50;width:max-content;max-width:calc(100vw - 32px);margin:0;padding:12px 18px;border-radius:10px;background:var(--ink);color:var(--paper);font-size:16px}.k #toast:empty{display:none}
.seesaw{position:relative;height:230px;margin:6px 0 2px}
.seesaw svg{width:100%;height:100%;display:block}
.seesaw #beam{transform-origin:200px 132px;transition:transform .7s cubic-bezier(.3,1.5,.5,1)}
.seesaw #beam g{transition:transform .7s}
.tx{display:flex;justify-content:space-between;gap:10px;padding:9px 0;border-bottom:1px dashed rgba(14,34,48,.3)}.tx span:last-child{font:600 16px var(--font-latin);white-space:nowrap}.tx.sum{border:0;font:400 19px var(--font-play)}
.tip{background:var(--sun);border-radius:12px;padding:16px 18px}.tip b{font:800 28px/1.2 var(--font-latin);display:block}
.k details.more>summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font:400 17px var(--font-play)}.k details.more>summary::before{content:'+';font:800 22px var(--font-latin);margin-right:8px}.k details.more[open]>summary::before{content:'−'}
.log{list-style:none;padding:0;margin:14px 0}.log li{display:flex;align-items:center;gap:10px;border-bottom:1px solid var(--line);padding:4px 0}.log span{flex:1}.log b{font:600 16px var(--font-latin)}.log button{min-width:44px;min-height:44px;border:0;background:none;font-size:16px;cursor:pointer;color:#8f1f10}
.res h2{margin-bottom:4px}.res #amt.minus{color:#ffb0a4}
</style>`;
const body = `<h1>프리랜서 세금, 5월에 돌려받을까?</h1>
<p class="lede">2027년 1월 1일부터 받는 돈은 3.3%가 아니라 2.2%만 떼요. 내 업종 경비율로 돌려받을 돈이나 더 낼 돈을 미리 봐요.</p>
<div class="cols">
<form class="panel stack" id="f" autocomplete="off">
  <fieldset><legend class="lab">언제 번 돈인가요?</legend><div class="seg"><label><input type="radio" name="yr" value="2026" checked><span>2026년 (3.3%)</span></label><label><input type="radio" name="yr" value="2027"><span>2027년 (2.2%)</span></label></div><small id="yh" class="hint"></small></fieldset>
  <div class="two">
    <div class="f"><label for="inc">세금 떼기 전 1년 수입</label><div class="in"><input id="inc" inputmode="numeric" value="2,400"><span class="u">만원</span></div></div>
    <div class="f"><label for="job">하는 일</label><select id="job">${JOBS.map(([c, n]) => `<option value="${c}">${n}</option>`).join("")}</select></div>
  </div>
  <fieldset><legend class="lab">그 전해 프리랜서 수입은요?</legend><div class="seg">
    <label><input type="radio" name="last" value="new"><span>처음이에요</span></label><label><input type="radio" name="last" value="a" checked><span>3,600만 미만</span></label>
    <label><input type="radio" name="last" value="b"><span>4,800만 미만</span></label><label><input type="radio" name="last" value="c"><span>7,500만 미만</span></label><label><input type="radio" name="last" value="d"><span>그 이상</span></label></div></fieldset>
  <div class="f"><label for="sal">회사 월급도 받나요? (세전 연봉)</label><div class="in"><input id="sal" inputmode="numeric" value="0"><span class="u">만원</span></div><small>없으면 0으로 두세요.</small></div>
  <details class="more"><summary>가족, 연금, 실제 경비 넣기</summary><div class="stack" style="padding-top:8px">
    <div class="two"><div class="f"><label for="fam">부양가족 (나 포함)</label><select id="fam">${[1, 2, 3, 4, 5, 6].map((n) => `<option>${n}</option>`).join("")}</select></div>
    <div class="f"><label for="kid">자녀세액공제 자녀 수</label><select id="kid">${[0, 1, 2, 3, 4].map((n) => `<option>${n}</option>`).join("")}</select><small>2026년은 9세 이상, 2027년은 10세 이상이고 2017년생은 빠져요.</small></div></div>
    <div class="f"><label for="pen">내가 낸 국민연금 (1년)</label><div class="in"><input id="pen" inputmode="numeric" value="0"><span class="u">만원</span></div><small>회사 월급에서 뗀 연금은 자동으로 계산하니 빼고 적어요.</small></div>
    <div class="f"><label for="exp" id="explab">증빙이 있는 실제 경비 (1년)</label><div class="in"><input id="exp" inputmode="numeric" value="0"><span class="u">만원</span></div><small>장부를 쓰면 이 금액으로 계산해서 비교해 드려요.</small></div>
    <div class="f"><label for="major">그중 임차료·인건비·매입비</label><div class="in"><input id="major" inputmode="numeric" value="0"><span class="u">만원</span></div><small>기준경비율로 계산할 때 따로 빼 주는 주요 경비예요.</small></div>
  </div></details>
</form>
<div class="stack res" aria-live="polite">
  <div class="dark"><h2 id="head">내년 5월에 돌려받아요</h2><p class="big" id="amt">0원</p><p id="why" style="margin:0"></p></div>
  <div class="seesaw" aria-hidden="true"><svg viewBox="0 0 400 230"><path d="M200 134 L166 214 H234 Z" fill="#0e2230"/><path d="M20 214H380" stroke="#0e2230" stroke-width="3"/>
    <g id="beam"><rect x="34" y="126" width="332" height="12" rx="4" fill="#0e2230"/><g id="wl"><rect id="bl" x="52" width="96" rx="8" fill="#2aa9e0" stroke="#0e2230" stroke-width="2.5"/><text x="100" y="120" text-anchor="middle" font-size="16" font-family="Jua" fill="#0e2230">미리 낸 돈</text></g><g id="wr"><rect id="br" x="252" width="96" rx="8" fill="#ff4b33" stroke="#0e2230" stroke-width="2.5"/><text x="300" y="120" text-anchor="middle" font-size="16" font-family="Jua" fill="#0e2230">진짜 세금</text></g></g></svg></div>
  <div class="tip"><span>수입 100만원이 들어오면 세금 통장에</span><b id="set">0원</b><span id="setmsg"></span></div>
  <div class="row"><button class="btn main" id="share" type="button">친구도 계산해 보라고 보내기</button></div>
</div></div>
<section><h2>계산 과정</h2><div class="panel" id="steps"></div><p class="hint" id="note"></p>
<div class="scroll" id="cmp" style="margin-top:20px"></div></section>
${AD}
<section><h2>올해 입금 기록장</h2><p>돈이 들어올 때마다 적어 두면 1년 수입과 세금을 바로 다시 계산해요. 이 기기에만 저장돼요.</p>
<form class="panel" id="lf"><div class="two"><div class="f"><label for="la">떼기 전 금액</label><div class="in"><input id="la" inputmode="numeric" placeholder="80"><span class="u">만원</span></div></div><div class="f"><label for="ln">어디서</label><input id="ln" maxlength="20" placeholder="3월 원고료"></div></div><button class="btn main wide" style="margin-top:14px">기록하기</button>
<ul class="log" id="log"></ul><div class="row" id="lsum" hidden><b id="lt" style="flex:1 1 auto"></b><button class="btn" type="button" id="luse">합계로 계산하기</button></div></form></section>
__TABLES__
<section class="prose"><h2>5월이 오기 전에 할 일</h2>
<p><b>영수증을 모아 두세요.</b> 작년 수입이 3,600만원을 넘었다면 올해 신고에서는 경비 인정이 확 줄 수 있어요. 노트북, 작업실 월세, 외주비 증빙이 있으면 장부를 쓰는 쪽이 유리한지 위 표로 비교해 보세요.</p>
<p><b>입금될 때마다 따로 떼어 두세요.</b> 위의 "세금 통장" 금액은 미리 뗀 세금 말고도 더 필요한 돈이에요. 0원이면 지금은 따로 모으지 않아도 되는 상태예요.</p>
<p><b>월급만 있다면</b> <a href="/tools/salary-tax/">연봉 실수령액 계산기</a>가 더 잘 맞아요.</p></section>
<section class="prose src"><h2>기준과 출처</h2><p>경비율은 <a href="${SRC}" rel="noopener" target="_blank">국세청고시 제2026-14호, 2025년 귀속 경비율</a> 값이에요. 2026년에 번 돈에 쓸 경비율은 2027년 봄에 새로 고시돼서 조금 달라질 수 있어요. 단순경비율 4천만원 초과분에는 초과율을 써요. 자녀세액공제 나이는 <a href="https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?nttSn=1356780" rel="noopener" target="_blank">국세청 안내</a>를 따랐어요. 2027년 2.2%는 <a href="https://www.vegannews.co.kr/news/article.html?no=416971" rel="noopener" target="_blank">2026년 12월 2일 국회를 통과한 소득세법</a>, 달라지는 자녀 나이는 <a href="https://funsoft.co.kr/changes/2027/" rel="noopener" target="_blank">2027년 변경 정리</a>를 봤어요. 2027년 소득도 지금 고시된 경비율로 미리 계산해요.</p>
<p>기준경비율 결과에는 소득금액 상한(배율)을 넣지 않아서 실제보다 세금이 크게 나올 수 있어요. 작년 수입이 4,800만원 이상인데 장부가 없으면 무기장가산세 20%를 더했어요. 2026-12-23에 확인했어요.</p></section>
${faqList(faq)}
${nextList([["salary-tax", "연봉 실수령액", "월급에서 얼마나 빠지는지 봐요"], ["n", "N빵 정산기", "회식비를 1차, 2차까지 나눠요"], ["saving", "예적금 계산기", "돌려받은 돈을 굴리면 얼마가 될까요"]])}`;
const script = `<script type="module">
import{$,$$,el,won,korean,share,store,toast,today}from"${ver("/assets/kit/kit.js")}";
import{progressiveTax as prog,salary}from"${ver("/assets/money/core.js")}";
const JOBS=${JSON.stringify(Object.fromEntries(JOBS.map(([c, n, a, b, s]) => [c, [n, a, b, s]])))};
const num=id=>Math.min(1e6,Math.max(0,+$("#"+id).value.replace(/[^0-9.]/g,"")||0))*1e4,f10=n=>Math.floor(n/10+1e-6)*10;
const childCredit=n=>n<1?0:n<2?25e4:55e4+(n-2)*4e5;
// 근로소득공제·근로소득세액공제 (소득세법 제47조, 제59조)
const ded=g=>Math.min(2e7,g<=5e6?g*.7:g<=15e6?35e5+(g-5e6)*.4:g<=45e6?75e5+(g-15e6)*.15:g<=1e8?12e6+(g-45e6)*.05:1475e4+(g-1e8)*.02);
const ecr=(t,g)=>Math.min(t<=13e5?t*.55:715e3+(t-13e5)*.3,g<=33e6?74e4:g<=7e7?Math.max(74e4-(g-33e6)*.008,66e4):g<=12e7?Math.max(66e4-(g-7e7)*.5,5e5):Math.max(5e5-(g-12e7)*.5,2e5));
export function calc(o){ // 원 단위. method: simple|standard|book
  const [,a,b,s]=o.rate,I=o.inc,simple=Math.min(I,4e7)*a/100+Math.max(0,I-4e7)*b/100;
  const cost=o.method==="simple"?simple:o.method==="standard"?o.major+I*s/100:o.exp,B=Math.max(0,I-cost);
  const E=o.sal-ded(o.sal);let ins=0;if(o.sal){const r=salary({annual:o.sal,year:o.yr,taxFree:0});ins=(r.pension+r.health+r.care+r.employ)*12}
  const fam=o.fam*15e5,base=Math.max(0,E+B-fam-o.pen-ins),T0=prog(base),all=E+B;
  const cr=(o.sal?ecr(T0*(all?E/all:0),o.sal):7e4)+childCredit(o.kid);
  const penal=o.method!=="book"&&(o.last==="c"||o.last==="d")&&all?T0*(B/all)*.2:0;
  const tax=Math.max(0,T0-cr)+penal;
  let paid=0;if(o.sal){const t=prog(Math.max(0,E-fam-ins-o.pen));paid=Math.max(0,t-ecr(t,o.sal)-childCredit(o.kid))}
  const wh=I*(o.yr===2027&&o.job!=="940906"?.02:.03),diff=tax-paid-wh,due=diff<0?-f10(-diff)-f10(-diff*.1):f10(diff)+f10(diff*.1);
  return{cost,B,E,ins,fam,base,T0,cr,penal,tax,paid,wh:wh*1.1,due,mine:(tax-paid)*1.1,rate:prog(base+1e4)-T0>0?(prog(base+1e4)-T0)/1e4:0}}
window.__calc=calc;
const RT=o=>o.yr===2027&&o.job!=="940906"?"2.2%":"3.3%";
const read=()=>({yr:+$("[name=yr]:checked").value,job:$("#job").value,inc:num("inc"),rate:JOBS[$("#job").value],last:$("[name=last]:checked").value,sal:num("sal"),fam:+$("#fam").value,kid:+$("#kid").value,pen:num("pen"),exp:num("exp"),major:num("major")});
const NAME={simple:"단순경비율",standard:"기준경비율",book:"장부 (실제 경비)"};
function draw(){const o=read(),I=o.inc,can=(o.last==="new"||o.last==="a")&&I<75e6,ms=(can?["simple"]:[]).concat(o.last==="d"?[]:["standard"],o.exp||o.last==="d"?["book"]:[]);
 const rs=ms.map(m=>[m,calc({...o,method:m})]).sort((x,y)=>x[1].due-y[1].due),[m,r]=rs[0],d=r.due;
 $("#head").textContent=!I?"1년 수입을 넣어 주세요":d<0?(o.yr+1)+"년 5월에 돌려받아요":d>0?(o.yr+1)+"년 5월에 더 내요":"딱 맞게 냈어요";
 $("#amt").textContent=won(Math.abs(d));$("#amt").className="big"+(d>0?" minus":"");
 $("#why").textContent=NAME[m]+" 기준이에요. 미리 낸 "+RT(o)+"는 "+won(r.wh)+", 이 수입에 붙는 진짜 세금은 약 "+won(r.mine)+"이에요."+(o.last==="d"&&!o.exp?" 작년 수입이 7,500만원을 넘으면 장부를 써야 해서, 아래에 실제 경비를 꼭 넣어 주세요.":"");
 $("#yh").textContent=o.yr===2026?"2026년에 입금된 돈이에요. 2027년 5월에 신고해요.":o.job==="940906"?"보험설계사는 2027년에도 3.3%를 떼요.":"2027년 1월 1일부터 입금되는 돈이에요. 일은 12월에 했어도 1월에 받으면 2.2%예요.";
 const mx=Math.max(r.wh,r.mine,1),hl=22+r.wh/mx*76,hr=22+r.mine/mx*76;for(const[b,h]of[["#bl",hl],["#br",hr]]){$(b).setAttribute("height",h);$(b).setAttribute("y",126-h)}
 $("#beam").style.transform="rotate("+Math.max(-9,Math.min(9,(r.mine-r.wh)/mx*9))+"deg)";
 const set=I?Math.max(0,d)/I*1e6:0;$("#set").textContent=won(Math.ceil(set/100)*100);$("#setmsg").textContent=d>0?"씩 넣어 두면 5월에 놀라지 않아요. (미리 뗀 세금과 별도)":"지금 조건이면 따로 모으지 않아도 돼요.";
 const L=[["프리랜서 수입",won(I)],["경비로 빼 주는 돈 ("+NAME[m]+")","- "+won(r.cost)],["사업소득금액",won(r.B)],o.sal&&["근로소득금액 (공제 후 월급)",won(r.E)],["인적공제·연금·보험료","- "+won(r.fam+o.pen+r.ins)],["세금을 매기는 금액",won(r.base)],["세율을 곱한 세금",won(r.T0)],["세액공제","- "+won(Math.min(r.cr,r.T0))],r.penal&&["무기장가산세","+ "+won(r.penal)],o.sal&&["회사 연말정산으로 낸 세금","- "+won(r.paid)],["지방소득세 10%까지 더한 내 몫",won(r.mine)],["미리 낸 "+RT(o),"- "+won(r.wh)]].filter(Boolean);
 $("#steps").replaceChildren(...L.map(([a,b])=>el("div",{class:"tx"},el("span",{},a),el("span",{},b))),el("div",{class:"tx sum"},el("span",{},d<0?"돌려받을 돈":"더 낼 돈"),el("span",{},won(Math.abs(d)))));
 $("#note").textContent="다음 소득 1만원에는 소득세율 "+Math.round(r.rate*100)+"%가 붙어요 (지방소득세 별도).";
 $("#cmp").replaceChildren(rs.length>1?el("table",{},el("caption",{class:"sr"},"신고 방법별 비교"),el("thead",{},el("tr",{},...["신고 방법","인정 경비","5월 결과"].map(t=>el("th",{},t)))),el("tbody",{},...rs.map(([k,v])=>el("tr",{},el("td",{},NAME[k]),el("td",{},korean(v.cost)),el("td",{},won(Math.abs(v.due))+(v.due<0?" 환급":" 납부")))))):"");
 store.set("ff_tax_v2",Object.fromEntries($$("#f input:not([type=radio]),#f select").map(e=>[e.id,e.value]).concat([["last",o.last],["yr",String(o.yr)]])))}
const old=store.get("ff_tax_click_v1"),sv=store.get("ff_tax_v2");
if(sv){for(const[k,v]of Object.entries(sv)){if(k==="last"||k==="yr"){const r=$("[name="+k+'][value="'+v+'"]');if(r)r.checked=true}else if($("#"+k))$("#"+k).value=v}}
else if(old?.mode==="freelancer"&&old.input?.income>0)$("#inc").value=Math.round(old.input.income*12/1e4).toLocaleString();
if(!$("#job").value)$("#job").value="940909";
$("#f").addEventListener("input",e=>{if(e.target.inputMode==="numeric"){const v=e.target.value.replace(/[^0-9]/g,"").slice(0,7);e.target.value=v?(+v).toLocaleString():""}draw()});
$("#f").addEventListener("submit",e=>e.preventDefault());
$("#share").onclick=()=>share("미리 뗀 프리랜서 세금, 5월에 돌려받을지 더 낼지 계산해 봐. 업종만 고르면 돼.");draw();
let log=store.get("ff_tax_log",[]);if(!Array.isArray(log))log=[];const Y=String(new Date().getFullYear());
function logs(){store.set("ff_tax_log",log);const now=log.filter(x=>x.y===Y),t=now.reduce((a,x)=>a+x.a,0);$("#log").replaceChildren(...now.slice().reverse().map(x=>el("li",{},el("span",{},x.d.slice(5).replace("-","/")+" "+(x.n||"입금")),el("b",{},korean(x.a)),el("button",{type:"button","aria-label":(x.n||"입금")+" 기록 지우기",onclick(){log=log.filter(z=>z!==x);logs()}},"삭제"))));$("#lsum").hidden=!now.length;$("#lt").textContent=Y+"년 합계 "+korean(t);return t}
$("#lf").onsubmit=e=>{e.preventDefault();const a=num("la");if(!a){toast("금액을 넣어 주세요.");return}log.push({y:Y,d:today(),a,n:$("#ln").value.trim()});$("#la").value=$("#ln").value="";logs();$("#la").focus()};
$("#la").oninput=e=>{const v=e.target.value.replace(/[^0-9]/g,"").slice(0,6);e.target.value=v?(+v).toLocaleString():""};
$("#luse").onclick=()=>{$("#inc").value=Math.round(logs()/1e4).toLocaleString();draw();$("#head").scrollIntoView({block:"center"})};logs();
</script>`;
// 표는 화면의 계산 함수(calc)를 그대로 꺼내 뽑는다
const src0 = script.slice(script.indexOf("const childCredit"), script.indexOf("window.__calc")).replace("export function", "function"), calc = new Function("prog", "salary", `const f10=n=>Math.floor(n/10+1e-6)*10;${src0};return calc`)(progressiveTax, salary);
const W = (n) => Math.round(n).toLocaleString("ko-KR") + "원", rate = (code) => { const [, n, a, b, s] = JOBS.find((j) => j[0] === code); return [n, a, b, s]; };
const due = (code, inc, yr) => calc({ yr, job: code, inc: inc * 1e4, rate: rate(code), last: "a", sal: 0, fam: 1, kid: 0, pen: 0, exp: 0, major: 0, method: "simple" }).due, say = (d) => (d < 0 ? W(-d) : d > 0 ? "더 냄 " + W(d) : "0원");
const tbl = (h, p, head, rows) => `<section><h2>${h}</h2><p>${p}</p><div class="scroll" tabindex="0" role="region" aria-label="${h}"><table><thead><tr>${head.map((x) => `<th scope="col">${x}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((x, i) => (i ? `<td>${x}</td>` : `<th scope="row">${x}</th>`)).join("")}</tr>`).join("")}</tbody></table></div></section>`;
const INC = [1200, 1800, 2400, 3000, 3600], man = (n) => n.toLocaleString("ko-KR") + "만원";
const tables = tbl("3.3%와 2.2%, 통장에 얼마가 들어오나요", "2026년에는 3.3%, 2027년에는 2.2%를 뗀 금액이 들어와요. 보험설계사처럼 3.3%가 그대로인 일도 있어요.", ["받기로 한 돈", "2026년 입금액", "2027년 입금액", "차이"], [50, 100, 200, 300, 500].map((m) => [man(m), W(m * 9670), W(m * 9780), "+" + W(m * 110)]))
  + tbl("업종별 3.3% 환급금 (2026년에 번 돈)", "2027년 5월에 신고할 때 돌려받는 돈이에요. 혼자 살고 다른 소득이 없으며, 단순경비율로 신고하고 국민연금 공제는 넣지 않은 금액이에요.", ["1년 수입", "일반 프리랜서", "학원 강사", "배달원"], INC.map((m) => [man(m), ...["940909", "940903", "940918"].map((j) => say(due(j, m, 2026)))]))
  + tbl("2.2%로 바뀌면 5월 결과가 어떻게 달라지나요", "같은 돈을 벌었을 때 일반 프리랜서가 돌려받거나 더 내는 돈이에요. 1년 세금은 같고 미리 뗀 돈만 줄어서, 돌려받는 돈이 작아져요.", ["1년 수입", "2026년 수입", "2027년 수입"], INC.map((m) => [man(m), say(due("940909", m, 2026)), say(due("940909", m, 2027))]))
  + `<section class="prose"><h2>2027년 종합소득세 신고 일정</h2><p>2026년에 번 돈은 2027년 5월 1일부터 5월 31일까지 신고해요. 성실신고확인 대상자는 6월 30일까지예요. 지방소득세도 같은 때에 함께 신고해요.</p><p>회사에서 연말정산을 했더라도 3.3%를 떼고 받은 부업 수입이 있으면 5월에 둘을 합쳐 다시 신고해야 해요.</p></section>`;
write("tax", page({ slug: "tax", title: "3.3% 환급 계산기 | 프리랜서 종합소득세, 2027년 2.2%", name: "프리랜서 종합소득세 계산기", cat: "FinanceApplication", desc: "2027년부터 2.2%로 바뀌는 원천징수를 반영했어요. 3.3%를 떼고 받는 프리랜서와 부업 직장인이 5월 종합소득세로 돌려받을 돈이나 더 낼 돈을 계산해요. 업종별 환급금 표와 2027년 5월 신고 일정도 있어요.", faq, head: css, body: body.replace("__TABLES__", () => tables), script }));
