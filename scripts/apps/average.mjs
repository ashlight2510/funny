// 한국 평균 vs 나. 확인한 공식 통계만 쓴다. node scripts/apps/average.mjs
import { page, write, ver, AD, nextList, faqList } from "../kit/shell.mjs";
// 모두 2026-12-22에 원문이나 보도로 확인. avg는 입력 단위 기준.
const LIFE = ["https://v.daum.net/v/20250728120146779", "2024년 생활시간조사 (통계청)"];
const S = [
  { k: "sleep", t: "하루에 얼마나 자요?", n: "잠", u: "시간", min: 3, max: 12, st: .25, v: 7, avg: 8 + 4 / 60, say: "8시간 4분", who: "10세 이상 국민의 하루 평균이에요. 5년 전보다 8분 줄었어요.", src: LIFE },
  { k: "free", t: "하루 자유 시간은요?", n: "자유 시간", u: "시간", min: 0, max: 12, st: .25, v: 3, avg: 5 + 8 / 60, say: "5시간 8분", who: "10세 이상 하루 평균. 일과 집안일, 잠과 식사를 뺀 시간이에요.", src: LIFE },
  { k: "media", t: "그중 영상이나 미디어를 보는 시간은요?", n: "미디어", u: "시간", min: 0, max: 10, st: .25, v: 2, avg: 2 + 43 / 60, say: "2시간 43분", who: "여가 시간에 TV, 동영상 등 미디어를 이용한 시간이에요. 10세 이상 평균.", src: LIFE },
  { k: "road", t: "출퇴근에 하루 몇 분 써요? (왕복)", n: "출퇴근", u: "분", min: 0, max: 240, st: 5, v: 60, avg: 73.9, say: "73.9분", who: "통근하는 사람의 왕복 평균, 2024년 6월. 수도권은 82.0분이에요.", src: ["https://eiec.kdi.re.kr/policy/materialView.do?num=261474", "통근 근로자 이동 특성 (통계청, 실험적 통계)"] },
  { k: "book", t: "1년에 책을 몇 권 읽어요?", n: "책", u: "권", min: 0, max: 40, st: 1, v: 3, avg: 2.4, say: "2.4권", who: "만 19세 이상, 종이책과 전자책, 소리책을 합친 종합독서량. 2024년 9월부터 1년. 한 권이라도 읽은 사람은 38.5%예요.", src: ["https://kyeonggi.com/article/20260306580136", "2025년 국민 독서실태조사 (문화체육관광부)"] },
  { k: "trip", t: "1년에 국내 여행을 며칠 다녀요?", n: "국내 여행", u: "일", min: 0, max: 60, st: 1, v: 6, avg: 10.2, say: "10.2일", who: "만 15세 이상 국민 1명 평균, 2025년. 평균 6.5번 떠났어요.", src: ["https://www.newdaily.co.kr/site/data/html/2026/06/30/2026063000117.html", "2025년 국민여행조사 (문화체육관광부)"] },
  { k: "pay", t: "월급은 세전 얼마예요?", n: "월급", u: "만원", min: 0, max: 1200, st: 10, v: 300, avg: 375, say: "375만원", mid: "중앙값은 288만원이에요.", who: "2024년 12월 임금근로자 평균. 많이 받는 사람이 평균을 끌어올려서 중앙값이 더 낮아요.", src: ["https://www.newsis.com/view/NISX20260223_0003523081", "2024년 임금근로일자리 소득 (국가데이터처)"] },
  { k: "solo", t: "혼자 산다면, 한 달에 얼마 써요?", n: "1인 가구 소비", u: "만원", min: 20, max: 500, st: 5, v: 150, avg: 175.7, say: "175만 7천원", who: "1인 가구의 월평균 소비지출, 2025년. 저축과 세금은 빠진 값이에요.", src: ["https://eiec.kdi.re.kr/policy/materialView.do?num=291363", "2026 통계로 보는 1인가구 (국가데이터처)"] },
];
const AGE = { 전체: 375, "20대": 271, "30대": 397, "40대": 469, "50대": 445, "60대": 293 };
const faq = [
  ["평균과 중앙값은 무엇이 달라요?", "평균은 모두 더해서 사람 수로 나눈 값이고, 중앙값은 줄을 세웠을 때 한가운데 있는 값이에요. 월급처럼 아주 큰 값이 섞이면 평균이 중앙값보다 높아져요. 2024년 임금근로자 월급은 평균 375만원, 중앙값 288만원이에요."],
  ["닮음 점수는 어떤 뜻이에요?", "재미로 보는 값이에요. 항목마다 내 답이 평균과 몇 % 차이 나는지 보고 점수를 매겨 평균을 냈어요. 점수가 높다고 좋은 것도, 낮다고 나쁜 것도 아니에요."],
  ["내 답이 저장되나요?", "서버로 보내지 않고 저장도 하지 않아요. 결과를 공유할 때는 닮음 점수와 가장 닮은 항목 이름만 들어가고 월급이나 지출 금액은 넣지 않아요."],
];
const css = `<style>
.k #toast{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:50;width:max-content;max-width:calc(100vw - 32px);margin:0;padding:12px 18px;border-radius:10px;background:var(--ink);color:var(--paper);font-size:16px}.k #toast:empty{display:none}
.play{max-width:640px;margin:0 auto}.dots{display:flex;gap:6px;margin-bottom:14px}.dots i{flex:1;height:8px;border-radius:3px;background:rgba(14,34,48,.16)}.dots i.on{background:var(--ink)}.dots i.now{background:var(--coral)}
.q h2{min-height:2.6em;display:flex;align-items:center;margin:0}.val{font:800 46px/1.1 var(--font-latin);text-align:center;margin:0}
.scene{height:150px;position:relative;margin:0 6px}.scene svg{width:100%;height:100%;overflow:visible}.scene .p{transition:transform .6s cubic-bezier(.3,1.4,.5,1)}
.reveal{background:var(--sun);border-radius:12px;padding:14px 16px}.reveal b{font:800 24px var(--font-latin)}
.score{text-align:center}.score .big{font-size:clamp(60px,18vw,96px)}
.bars{list-style:none;padding:0;margin:0;display:grid;gap:14px}.bars li{display:grid;grid-template-columns:96px 1fr;gap:4px 12px;align-items:center}.bars .tr{position:relative;height:22px;border-radius:5px;background:rgba(14,34,48,.1)}.bars .tr i{position:absolute;top:0;bottom:0;border-radius:4px}.bars .tr::after{content:"";position:absolute;left:50%;top:-4px;bottom:-4px;width:3px;background:var(--ink)}.bars small{grid-column:2;font-size:14px;color:var(--muted-on-paper)}
</style>`;
const body = `<h1>한국 평균 vs 나</h1>
<p class="lede">잠, 월급, 책, 출퇴근까지. 내 답을 고르면 진짜 평균이 바로 옆에 나타나요. 8문제, 1분이면 끝나요.</p>
<div class="play"><div class="dots" id="dots" aria-hidden="true"></div><div class="panel q stack" id="box"></div></div>
${AD}
<section><h2>여기에 쓴 평균값</h2><div class="scroll"><table><thead><tr><th>항목</th><th>평균</th><th>출처</th></tr></thead><tbody>${S.map((s) => `<tr><td>${s.n}</td><td style="white-space:nowrap">${s.say}</td><td><a href="${s.src[0]}" target="_blank" rel="noopener" style="color:#b52d1b">${s.src[1]}</a></td></tr>`).join("")}</tbody></table></div><p class="hint">2026-12-22에 확인한 가장 최근 값이에요. 조사마다 대상과 기간이 달라서 항목끼리 더하거나 빼면 안 돼요.</p></section>
<section><h2>나이대별 월급 평균</h2><div class="scroll"><table><thead><tr><th>나이대</th><th>세전 월평균</th></tr></thead><tbody>${Object.entries(AGE).map(([a, v]) => `<tr><td>${a}</td><td>${v}만원</td></tr>`).join("")}</tbody></table></div><p class="hint">2024년 12월, 임금근로일자리 기준이에요. 자영업 소득은 들어 있지 않아요.</p></section>
<section class="prose"><h2>평균은 목표가 아니에요</h2><p>평균에 딱 맞는 사람은 거의 없어요. 여덟 가지가 모두 평균인 사람을 찾는 게 오히려 어려워요. 남과 다른 곳은 고칠 점이 아니라 내 생활의 모양이라고 봐 주세요.</p></section>
${faqList(faq)}
${nextList([["commute", "출퇴근 계산기", "1년에 며칠을 길에서 보내는지 봐요"], ["salary-tax", "연봉 실수령액", "세금을 빼면 월급이 얼마일까요"], ["sleep", "수면 계산기", "일어날 시간에 맞춰 잘 시간을 골라요"]])}`;
const script = `<script type="module">
import{$,el,share}from"${ver("/assets/kit/kit.js")}";
const S=${JSON.stringify(S)},AGE=${JSON.stringify(AGE)};let i=0,ans=[],age="전체";
const fmt=(s,v)=>s.u==="시간"?(Math.floor(v)?Math.floor(v)+"시간":"")+(v%1?" "+Math.round(v%1*60)+"분":"")||"0분":v.toLocaleString()+s.u;
// 닮음: 평균과의 차이 비율이 0이면 100, 두 배 차이면 0
const like=(v,a)=>Math.round(100*Math.max(0,1-Math.min(Math.abs(v-a)/a,1)));window.__like=like;
const man=(c,x,cls)=>'<g class="p '+cls+'" style="transform:translateX('+x+'px)"><circle cx="0" cy="58" r="17" fill="'+c+'" stroke="#0e2230" stroke-width="3"/><path d="M-22 132v-26q0-24 22-24t22 24v26z" fill="'+c+'" stroke="#0e2230" stroke-width="3"/></g>';
function ask(){const s=S[i],avgOf=()=>s.k==="pay"?AGE[age]:s.avg;$("#dots").replaceChildren(...S.map((_,k)=>el("i",{class:k<i?"on":k===i?"now":null})));
 const val=el("p",{class:"val","aria-live":"polite"},fmt(s,s.v)),r=el("input",{type:"range",min:s.min,max:s.max,step:s.st,value:s.v,"aria-label":s.t}),sc=el("div",{class:"scene","aria-hidden":"true"}),foot=el("div",{class:"stack"});
 const X=v=>24+(Math.min(s.max,v)-s.min)/(s.max-s.min)*352;let shown=false;
 const scene=()=>{sc.innerHTML='<svg viewBox="0 14 400 152"><path d="M10 134H390" stroke="#0e2230" stroke-width="3"/>'+(shown?man("#ffb81c",X(avgOf()),"a"):"")+man("#ff4b33",X(+r.value),"m")+"</svg>";};
 const lab=()=>{const sv=sc.querySelector("svg"),ns="http://www.w3.org/2000/svg";const t=(x,y,m,a)=>{const e=document.createElementNS(ns,"text");e.setAttribute("x",Math.max(26,Math.min(374,x)));e.setAttribute("y",y);e.setAttribute("text-anchor","middle");e.setAttribute("font-size","17");e.setAttribute("font-family","Jua");e.setAttribute("fill","#0e2230");e.textContent=m;sv.append(e)};t(X(+r.value),158,"나");if(shown)t(X(avgOf()),30,"평균")};
 scene();lab();r.oninput=()=>{val.textContent=fmt(s,+r.value);scene();lab()};
 const ages=s.k==="pay"?el("fieldset",{},el("legend",{class:"lab"},"비교할 나이대"),el("div",{class:"seg"},...Object.keys(AGE).map(a=>{const c=el("input",{type:"radio",name:"age",value:a,checked:a===age,onchange(){age=a}});return el("label",{},c,el("span",{},a))}))):null;
 const next=()=>{i++;i<S.length?ask():end()};
 const go=el("button",{class:"btn main wide",type:"button",onclick(){const v=+r.value,a=avgOf();s.v=v;ans[i]={s,v,a};shown=true;r.disabled=true;if(ages)ages.disabled=true;scene();lab();const d=v-a,p=Math.abs(d)/a*100;
  const sayA=s.k==="pay"&&age!=="전체"?age+" 평균 "+AGE[age]+"만원":"평균 "+s.say;
  const nb=el("button",{class:"btn main wide",type:"button",onclick:next},i<S.length-1?"다음":"결과 보기");foot.replaceChildren(el("div",{class:"reveal",role:"status"},el("b",{},sayA),el("div",{},p<3?"거의 똑같아요!":"나는 평균보다 "+(p>=1000?"훨씬":Math.round(p)+"%")+(d>0?" 많아요.":" 적어요.")+(s.mid?" "+s.mid:"")),el("div",{class:"hint"},s.who)),nb);nb.focus({preventScroll:true})}},"평균 보기");
 foot.append(go,el("button",{class:"btn wide",type:"button",onclick(){ans[i]=null;next()}},"건너뛰기"));
 $("#box").replaceChildren(el("h2",{},s.t),sc,val,r,...(ages?[ages]:[]),foot)}
function end(){$("#dots").replaceChildren(...S.map(()=>el("i",{class:"on"})));const A=ans.filter(Boolean),again=el("button",{class:"btn",type:"button",onclick(){i=0;ans=[];ask()}},"다시 하기");
 if(!A.length){$("#box").replaceChildren(el("h2",{},"모두 건너뛰었어요"),el("p",{},"한 문제만 골라도 결과가 나와요."),again);return}
 const L=A.map(x=>({...x,l:like(x.v,x.a),d:(x.v-x.a)/x.a})),sc=Math.round(L.reduce((a,x)=>a+x.l,0)/L.length),so=[...L].sort((a,b)=>b.l-a.l),top=so[0],far=so.at(-1),
 name=sc>=80?"걸어 다니는 평균":sc>=60?"반은 평균, 반은 내 방식":sc>=40?"내 리듬이 뚜렷한 사람":"평균표에 없는 사람";
 $("#box").replaceChildren(el("div",{class:"score"},el("p",{style:"margin:0"},"나는 한국 평균과"),el("p",{class:"big"},sc+"%"),el("h2",{style:"display:block;min-height:0"},name),el("p",{class:"hint"},"재미로 보는 닮음 점수예요. "+L.length+"개 답으로 계산했어요.")),
  el("p",{style:"text-align:center;margin:0"},"가장 닮은 건 ",el("b",{},top.s.n),L.length>1&&" / 가장 다른 건 ",L.length>1&&el("b",{},far.s.n),"!"),
  el("ul",{class:"bars"},...L.map(x=>{const w=Math.min(50,Math.abs(x.d)*50);return el("li",{},el("span",{},x.s.n),el("div",{class:"tr"},el("i",{style:{width:Math.max(1,w)+"%",[x.d<0?"right":"left"]:"50%",background:x.d<0?"#2aa9e0":"#ff4b33"}})),el("small",{},"나 "+fmt(x.s,x.v)+", 평균 "+(x.a===x.s.avg?x.s.say:x.a+"만원")))})),
  el("button",{class:"btn main wide",type:"button",onclick(){share("나는 한국 평균과 "+sc+"% 닮은 '"+name+"'이래. 가장 닮은 건 "+top.s.n+". 너는 몇 %야?")}},"친구와 비교하기"),again);$(".play").scrollIntoView({block:"start"})}
ask();
</script>`;
write("average", page({ slug: "average", title: "한국 평균 vs 나, 수면 월급 독서 평균 비교 테스트", name: "한국 평균 vs 나", cat: "LifestyleApplication", desc: "수면 시간, 자유 시간, 출퇴근, 독서량, 국내 여행, 월급과 1인 가구 생활비를 한국 평균과 비교해요. 공식 통계의 출처와 기준 연도를 함께 보여 드려요.", faq, head: css, body, script }));
