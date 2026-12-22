// 우리 집 학원 건물: 고3까지 사교육비. node scripts/apps/edu.mjs
import { page, write, ver, AD, nextList, faqList } from "../kit/shell.mjs";
// 2025년 초중고 사교육비조사(국가데이터처·교육부, 2026-03-12) 월평균, 만원. [참여 학생, 전체 학생, 참여율]
const AVG = { e: [51.2, 43.3, 84.4], m: [63.2, 46.1, 73.0], h: [79.3, 49.9, 63.0] };
const SUBJ = [["영어", 28.1], ["수학", 27.0], ["국어", 18.5], ["사회·과학", 16.6]];
const GR = ["7살 (유치원)", ...[1, 2, 3, 4, 5, 6].map((n) => `초${n}`), "중1", "중2", "중3", "고1", "고2", "고3"];
const T12 = (i) => Math.round(AVG.e[i] * 72 + AVG.m[i] * 36 + AVG.h[i] * 36);
const eok = (n) => `${n >= 1e4 ? Math.floor(n / 1e4) + "억 " : ""}${(n % 1e4).toLocaleString("ko-KR")}만원`;
const faq = [
  ["한국 평균 사교육비는 얼마예요?", `2025년 조사에서 학원이나 과외를 하는 학생은 한 달에 초등 ${AVG.e[0]}만원, 중학교 ${AVG.m[0]}만원, 고등학교 ${AVG.h[0]}만원을 썼어요. 안 하는 학생까지 넣으면 초등 ${AVG.e[1]}만원, 중학교 ${AVG.m[1]}만원, 고등학교 ${AVG.h[1]}만원이에요.`],
  ["초1부터 고3까지 모두 더하면요?", `지금 금액이 12년 동안 그대로라고 보면, 사교육을 하는 학생 평균으로 약 ${eok(T12(0))}, 전체 학생 평균으로 약 ${eok(T12(1))}이에요.`],
  ["학년이 오르면 왜 금액이 커지나요?", "'평균처럼 오르기'를 고르면, 전국 평균에서 초등보다 중학교가, 중학교보다 고등학교가 비싼 비율만큼 키워요. 우리 집 계획이 다르면 '지금 그대로'를 골라 주세요."],
  ["평균보다 적게 쓰면 부족한 건가요?", "아니에요. 이 숫자는 돈의 크기만 알려 줘요. 아이에게 무엇이 필요한지는 평균이 정해 줄 수 없어요."],
];
const css = `<style>
.k #toast{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:50;width:max-content;max-width:calc(100vw - 32px);margin:0;padding:12px 18px;border-radius:10px;background:var(--ink);color:var(--paper);font-size:16px}.k #toast:empty{display:none}
.town{background:#bfe3f2;border:2px solid var(--ink);border-radius:14px;overflow:hidden}.town svg{display:block;width:100%;height:auto;max-height:560px}.fl{animation:up .5s cubic-bezier(.3,1.4,.5,1) backwards}@keyframes up{from{transform:translateY(-26px);opacity:0}}
.kid{display:grid;grid-template-columns:1fr 1.25fr 44px;gap:10px;align-items:end}.kid button{height:50px;border:0;background:none;color:#8f1f10;font-size:15px;cursor:pointer}
.sub{display:grid;gap:14px}.sub>div{display:grid;grid-template-columns:78px 116px 1fr;gap:10px;align-items:center}.sub input{min-height:46px!important}.sub .bar{height:20px;position:relative;overflow:visible}.sub .bar i{border-radius:4px;max-width:100%}.sub .bar u{position:absolute;top:-4px;bottom:-4px;width:3px;background:var(--ink)}
</style>`;
const body = `<h1>고3까지 학원비, 우리 집은 건물 몇 층?</h1>
<p class="lede">지금 학원비를 고3까지 쌓아 봐요. 한 학년이 한 층이고, 돈이 많이 드는 해일수록 층이 높아요.</p>
<div class="cols"><div class="panel stack">
  <div class="stack" id="kids"></div><button class="btn" type="button" id="add">+ 아이 추가</button>
  <fieldset><legend class="lab">학년이 오르면</legend><div class="seg"><label><input type="radio" name="g" value="avg" checked><span>평균처럼 오르기</span></label><label><input type="radio" name="g" value="flat"><span>지금 그대로</span></label></div></fieldset>
  <div class="f"><label for="inf">해마다 학원비 인상 <b id="iv">0%</b></label><input type="range" id="inf" min="0" max="8" step="0.5" value="0"></div>
</div><div class="stack">
  <div class="dark" aria-live="polite"><p style="margin:0" id="r1">고3까지 모두</p><p class="big" id="r2"></p><p style="margin:0" id="r3"></p></div>
  <div class="town" id="town" role="img"></div>
  <button class="btn main wide" type="button" id="share">우리 집 건물 보내기</button>
</div></div>
<section><h2>조금 덜어서 아이 통장에 넣는다면</h2><div class="cols"><div class="panel stack"><div class="f"><label for="cut">학원비에서 덜기 <b id="cv">20%</b></label><input type="range" id="cut" min="0" max="100" step="5" value="20"></div><div class="f"><label for="rate">통장 금리 (1년) <b id="rv">2.5%</b></label><input type="range" id="rate" min="0" max="8" step="0.5" value="2.5"></div></div><div class="dark" aria-live="polite"><p style="margin:0">고3이 끝날 때 통장에는</p><p class="big" id="sv1"></p><p style="margin:0" id="sv2"></p></div></div></section>
${AD}
<section><h2>해마다 얼마나 들까</h2><div class="scroll"><table><thead><tr><th>학년</th><th>한 달</th><th>1년</th></tr></thead><tbody id="tb"></tbody></table></div></section>
<section><h2>과목별 평균과 비교</h2><p>한 달 학원비를 과목별로 적어 보세요. 검은 선이 그 과목 사교육을 하는 학생의 평균이에요.</p><div class="panel sub f" id="sub">${SUBJ.map(([n, a], i) => `<div><label for="s${i}" style="margin:0">${n}</label><div class="in"><input id="s${i}" inputmode="numeric" placeholder="0" style="padding-right:46px!important"><span class="u" style="right:8px">만원</span></div><div class="bar"><i style="width:0"></i><u style="left:50%"></u></div></div>`).join("")}</div><div class="row" style="margin-top:12px"><p id="subt" style="flex:1 1 200px;margin:0" aria-live="polite"></p><button class="btn" type="button" id="usesub">첫째 학원비에 넣기</button></div></section>
<section class="prose"><h2>학원을 정리할 때 묻기 좋은 말</h2><p>"이 학원에서 요즘 제일 재미있는 게 뭐야?" 대답이 바로 나오지 않는 학원부터 이야기해 보세요.</p><p>"한 달 쉬면 무엇이 제일 아쉬울까?" 끊을지 말지보다 쉬어 보는 쪽이 아이도 대답하기 쉬워요.</p><p>학교 방과후 수업이나 EBS처럼 돈이 적게 드는 방법으로 한 과목만 먼저 바꿔 보는 것도 좋아요.</p></section>
<section class="src"><h2>평균과 출처</h2><div class="scroll"><table><thead><tr><th>2025년 한 달</th><th>사교육 하는 학생</th><th>전체 학생</th><th>참여율</th></tr></thead><tbody>${[["초등학교", "e"], ["중학교", "m"], ["고등학교", "h"]].map(([n, k]) => `<tr><td>${n}</td><td>${AVG[k][0]}만원</td><td>${AVG[k][1]}만원</td><td>${AVG[k][2].toFixed(1)}%</td></tr>`).join("")}</tbody></table></div><p style="margin-top:12px">국가데이터처와 교육부가 2026년 3월 12일에 발표한 2025년 초중고 사교육비조사 값이에요 (<a href="https://www.hankyung.com/article/202603126272Y" target="_blank" rel="noopener">보도 내용</a>, <a href="https://www.index.go.kr/unify/idx-info.do?idxCd=2697" target="_blank" rel="noopener">지표누리</a>). 유치원 나이는 이 조사에 없어서, 7살에서 초등으로 올라갈 때는 금액을 그대로 뒀어요. 2026-12-22에 확인했어요.</p></section>
${faqList(faq)}
${nextList([["saving", "예적금 계산기", "아이 통장을 매달 얼마씩 채울까요"], ["savings-goal", "목표 저축", "모으고 싶은 돈까지 얼마나 걸릴까요"], ["birth", "만 나이 계산기", "초등 입학은 몇 년에 할까요"]])}`;
const script = `<script type="module">
import{$,$$,el,korean,share,store,toast}from"${ver("/assets/kit/kit.js")}";
const AVG=${JSON.stringify(AVG)},GR=${JSON.stringify(GR)},SUBJ=${JSON.stringify(SUBJ)},lv=g=>g<7?"e":g<10?"m":"h",COL={k:"#ff8a78",e:"#ffb81c",m:"#16b892",h:"#2aa9e0"};
// 학년별 비용. c: 지금 한 달(만원), g: 지금 학년. 새 학년마다 12개월씩 센다.
function plan(c,g,grow,inf){const out=[];for(let k=g;k<=12;k++){const m=c*(grow?AVG[lv(k)][0]/AVG[lv(g)][0]:1)*(1+inf/100)**(k-g);out.push({g:k,m,y:m*12})}return out}
// 덜어 낸 돈을 매달 말 넣고 월복리로 굴린 값
function save(p,cut,r){let b=0,paid=0;for(const x of p)for(let i=0;i<12;i++){b=b*(1+r/1200)+x.m*cut/100;paid+=x.m*cut/100}return[b,paid]}
window.__edu={plan,save};
let K=[{g:3,c:50}];const sv=store.get("ff_edu");if(Array.isArray(sv?.K)&&sv.K.length)K=sv.K.slice(0,4).map(x=>({g:Math.min(12,Math.max(0,Math.trunc(+x.g)||0)),c:Math.min(9999,Math.max(0,+x.c||0))}));
if(sv){$("#inf").value=+sv.inf||0;const r=$('[name=g][value="'+(sv.grow?"avg":"flat")+'"]');r.checked=true;(sv.s||[]).forEach((v,i)=>{if($("#s"+i)&&+v)$("#s"+i).value=+v})}
const NM=["첫째","둘째","셋째","넷째"],man=n=>korean(Math.round(n)*1e4);
function kids(){$("#kids").replaceChildren(...K.map((k,i)=>el("div",{class:"kid"},el("div",{class:"f"},el("label",{for:"g"+i},(K.length>1?NM[i]+" ":"")+"학년"),el("select",{id:"g"+i,onchange(e){k.g=+e.target.value;draw()}},...GR.map((n,j)=>el("option",{value:j,selected:j===k.g},n)))),el("div",{class:"f"},el("label",{for:"c"+i},"한 달 학원비"),el("div",{class:"in"},el("input",{id:"c"+i,inputmode:"numeric",value:k.c||"",placeholder:"0",oninput(e){e.target.value=e.target.value.replace(/\\D/g,"").slice(0,4);k.c=+e.target.value||0;draw()}}),el("span",{class:"u"},"만원"))),K.length>1?el("button",{type:"button","aria-label":NM[i]+" 지우기",onclick(){K.splice(i,1);kids();draw(true)}},"삭제"):el("span"))));$("#add").hidden=K.length>=4}
$("#add").onclick=()=>{K.push({g:1,c:30});kids();draw(true)};
let R={};
function town(P,anim){const max=Math.max(...P.map(p=>p.reduce((a,x)=>a+x.m,0)),1),n=P.length,bw=n===1?170:n===2?136:n===3?104:82,gap=n>2?14:34,W=400,x0=(W-(n*bw+(n-1)*gap))/2,s=[];
 // 층 높이는 한 달 금액에 비례. 가장 높은 건물이 화면에 맞게 줄어든다.
 const H=Math.max(250,Math.min(470,70+Math.max(...P.map(p=>p.length))*30)),scale=(H-20)/max,G=H+66;
 s.push('<circle cx="352" cy="42" r="20" fill="#ffb81c"/><path d="M20 50q6-16 22-12 8-16 24-6 16-2 16 18z" fill="#fffdf6"/>');
 P.forEach((p,i)=>{const x=x0+i*(bw+gap);let y=G;if(!p.some(f=>f.m>0)){s.push('<path d="M'+x+" "+(G-46)+"h"+bw+"v46h-"+bw+'z" fill="#a9e3d3" stroke="#0e2230" stroke-width="2.5"/><text x="'+(x+bw/2)+'" y="'+(G-17)+'" text-anchor="middle" font-family="Jua" font-size="17" fill="#0e2230">놀이터</text>');return}
  p.forEach((f,j)=>{const h=Math.max(3,f.m*scale),c=f.g===0?COL.k:COL[lv(f.g)];y-=h;s.push('<g class="'+(anim?"fl":"")+'" style="animation-delay:'+j*50+'ms"><rect x="'+x+'" y="'+y+'" width="'+bw+'" height="'+h+'" fill="'+c+'" stroke="#0e2230" stroke-width="2.5"/>');if(h>17){const k=n>2?2:n>1?2:3,ww=n>2?13:18;for(let w=0;w<k;w++)s.push('<rect x="'+(x+bw-10-(w+1)*(ww+5))+'" y="'+(y+h/2-Math.min(8,h*.3))+'" width="'+ww+'" height="'+Math.min(16,h*.6)+'" fill="#fffdf6" stroke="#0e2230" stroke-width="1.5"/>');s.push('<text x="'+(x+9)+'" y="'+(y+h/2+6)+'" font-family="Jua" font-size="17" fill="#0e2230">'+(f.g?GR[f.g]:"7살")+"</text>")}s.push("</g>")});
  s.push('<g class="'+(anim?"fl":"")+'" style="animation-delay:'+p.length*50+'ms"><rect x="'+(x+bw*.16)+'" y="'+(y-30)+'" width="'+bw*.68+'" height="24" fill="#ff4b33" stroke="#0e2230" stroke-width="2.5"/><path d="M'+(x+bw*.3)+" "+(y-6)+"v6M"+(x+bw*.7)+" "+(y-6)+'v6" stroke="#0e2230" stroke-width="3"/><text x="'+(x+bw/2)+'" y="'+(y-12)+'" text-anchor="middle" font-family="Jua" font-size="16" fill="#fffdf6">'+(n>1?NM[i]+" 빌딩":"우리 집 학원")+"</text></g>")});
 s.push('<rect y="'+G+'" width="400" height="22" fill="#0e2230"/><path d="M0 '+(G+11)+'H400" stroke="#ffb81c" stroke-width="2" stroke-dasharray="16 12"/>');$("#town").innerHTML='<svg viewBox="0 0 400 '+(G+22)+'">'+s.join("")+"</svg>"}
function draw(anim){const grow=$("[name=g]:checked").value==="avg",inf=+$("#inf").value,P=K.map(k=>plan(k.c,k.g,grow,inf)),tot=P.flat().reduce((a,x)=>a+x.y,0),fl=P.map(p=>p.length),A=K.reduce((a,k)=>a+plan(AVG[lv(k.g)][0],k.g,true,0).reduce((b,x)=>b+x.y,0),0);
 $("#iv").textContent=inf+"%";$("#r2").textContent=man(tot);$("#r3").textContent=tot?(K.length>1?"건물 "+K.length+"채, 모두 "+fl.reduce((a,b)=>a+b,0)+"층이에요. ":fl[0]+"층짜리 건물이에요. ")+"사교육을 하는 학생의 전국 평균만큼 쓰면 "+man(A)+"이에요.":"학원비가 0원이면 건물 대신 놀이터가 생겨요.";
 $("#town").setAttribute("aria-label","학년마다 한 층씩 쌓은 학원 건물, 합계 "+man(tot));town(P,anim);
 const Y={};P.forEach((p,i)=>p.forEach((x,j)=>(Y[j]||=[]).push([K.length>1?NM[i]+" "+GR[x.g]:GR[x.g],x.m,x.y])));$("#tb").replaceChildren(...Object.values(Y).map(r=>el("tr",{},el("td",{},r.map(x=>x[0]).join(", ")),el("td",{},man(r.reduce((a,x)=>a+x[1],0))),el("td",{},man(r.reduce((a,x)=>a+x[2],0))))),el("tr",{},el("td",{},el("b",{},"합계")),el("td",{}),el("td",{},el("b",{},man(tot)))));
 const cut=+$("#cut").value,r=+$("#rate").value,S=P.map(p=>save(p,cut,r)),b=S.reduce((a,x)=>a+x[0],0),pd=S.reduce((a,x)=>a+x[1],0),m0=K.reduce((a,k)=>a+k.c,0)*cut/100;$("#cv").textContent=cut+"%";$("#rv").textContent=r+"%";$("#sv1").textContent=man(b);$("#sv2").textContent="지금은 한 달에 "+man(m0)+"씩 넣는 셈이에요. 넣은 돈 "+man(pd)+"에 이자 "+man(b-pd)+"이 붙어요. 세금은 빼지 않았어요."+(K.length>1?" 아이마다 고3이 끝날 때의 금액을 더했어요.":"");
 const s=SUBJ.map((x,i)=>+$("#s"+i).value||0),st=s.reduce((a,b)=>a+b,0);SUBJ.forEach(([,a],i)=>{$$("#sub .bar i")[i].style.width=Math.min(100,s[i]/a*50)+"%"});const over=SUBJ.map(([n,a],i)=>[n,s[i]-a]).filter((x,i)=>s[i]).sort((a,b)=>b[1]-a[1])[0];$("#subt").textContent=st?"합계 "+st+"만원이에요."+(over?over[1]>0?" 평균보다 많이 쓰는 과목 중 1위: "+over[0]:" 적은 과목은 모두 평균 이하예요.":""):"";$("#usesub").disabled=!st;
 R={tot,fl,st};store.set("ff_edu",{K,grow,inf,s})}
$$("[name=g],#inf,#cut,#rate").forEach(e=>e.oninput=()=>draw());$$("#sub input").forEach(e=>e.oninput=()=>{e.value=e.value.replace(/\\D/g,"").slice(0,4);draw()});
$("#usesub").onclick=()=>{K[0].c=Math.min(9999,R.st);kids();draw(true);$("#kids").scrollIntoView({block:"center"});toast("첫째 학원비를 "+R.st+"만원으로 바꿨어요.")};
$("#share").onclick=()=>share("우리 집은 고3까지 "+R.fl.reduce((a,b)=>a+b,0)+"층짜리 학원 건물을 짓는 중이야. 너희 집은 몇 층?");kids();draw(true);
</script>`;
write("edu", page({ slug: "edu", title: "사교육비 계산기, 고3까지 학원비 총액과 전국 평균", name: "사교육비 계산기", cat: "FinanceApplication", desc: "아이 학년과 한 달 학원비를 넣으면 고3까지 드는 돈을 학원 건물로 쌓아 보여 줘요. 2025년 초중고 사교육비 평균과 과목별 평균, 덜어서 저축했을 때 금액도 비교해요.", faq, head: css, body, script }));
