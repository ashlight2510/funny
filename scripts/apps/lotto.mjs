// 814만 개의 점: 로또 확률 체험, 번호 만들기, 번호 지갑. node scripts/apps/lotto.mjs
import { page, write, ver, AD, nextList, faqList } from "../kit/shell.mjs";
const faq = [
  ["여기서 만든 번호가 더 잘 맞나요?", "아니에요. 어떤 여섯 개를 골라도 1등 확률은 똑같이 8,145,060분의 1이에요. 지난 회차에 자주 나온 번호나 오래 안 나온 번호도 다음 추첨에는 영향을 주지 않아요."],
  ["오늘의 점은 무엇인가요?", "매일 하나씩 정해지는 가상의 당첨 점이에요. 같은 날에는 누구에게나 같은 자리라서 친구와 누가 더 가까웠는지 비교할 수 있어요. 실제 로또 추첨과는 관계가 없어요."],
  ["1등 당첨금은 왜 19억 5천만원으로 계산했나요?", "판매액의 절반을 당첨금으로 쓰고, 4·5등 금액을 뺀 나머지의 75%를 1등에 나누는 규칙으로 구한 긴 기간의 평균이에요. 실제 금액은 회차마다 판매액과 당첨자 수에 따라 크게 달라져요."],
  ["몇 살부터 살 수 있나요?", "19세부터예요. 재미로 살 만큼만 정해 두고, 줄이기 어렵다고 느끼면 국번 없이 1336(도박 문제 상담)에 전화할 수 있어요."],
];
const css = `<style>
.k #toast{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:50;width:max-content;max-width:calc(100vw - 32px);margin:0;padding:12px 18px;border-radius:10px;background:var(--ink);color:var(--paper);font-size:16px}.k #toast:empty{display:none}
.k .lede{margin-bottom:12px}.jump{margin-bottom:18px}.k .jump .btn{flex:0 1 auto;min-height:44px;padding:4px 14px;font-size:16px}#field{width:100%;max-width:max(300px,min(100%,62vh));justify-self:center;aspect-ratio:1;border:2px solid var(--ink);border-radius:14px;display:block;background:#0e2230;cursor:crosshair;touch-action:manipulation}#field:focus-visible{outline:4px solid var(--sun);outline-offset:3px}
.balls{display:flex;flex-wrap:wrap;gap:6px}.balls i{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font:600 17px var(--font-latin);font-style:normal;border:2px solid var(--ink);color:var(--ink)}.balls i.dim{opacity:.35}
.c1{background:#ffb81c}.c2{background:#7fcdf0}.c3{background:#ff8a78}.c4{background:#cfd6d9}.c5{background:#6fd6bc}
.dark .balls i{border-color:var(--paper)}
.steps{display:flex;gap:6px}.steps span{flex:1;text-align:center;padding:8px 4px;border:1.5px solid var(--ink);border-radius:8px;font-size:15px}.steps .on{background:var(--ink);color:var(--paper)}.steps .hit{background:var(--mint)}.steps .miss{background:#f3d6cf}
.nums{display:grid;grid-template-columns:repeat(9,1fr);gap:5px}.nums button{aspect-ratio:1;min-height:0;border:1.5px solid var(--ink);border-radius:8px;background:var(--paper-2);font:500 16px var(--font-latin);color:var(--ink);padding:0;cursor:pointer;touch-action:manipulation}.nums .in{background:var(--mint);font-weight:800}.nums .no{background:#ddd6c5;text-decoration:line-through;color:#6a6152}@media(max-width:520px){.nums{grid-template-columns:repeat(7,1fr)}}
.sets{list-style:none;margin:0;padding:0}.sets li{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding:12px 0;border-bottom:1px solid var(--line)}.sets .btn{min-height:44px;padding:4px 14px;font-size:16px}.sets em{font-style:normal;font:400 17px var(--font-play)}
.roll td b{font:800 17px var(--font-latin)}
</style>`;
const body = `<h1>814만 개 중 점 하나 찾기</h1>
<p class="lede">로또 1등은 점 8,145,060개 중 하나예요. 세 번 눌러서 오늘의 당첨 점에 얼마나 가까운지 보세요.</p>
<div class="row jump"><a class="btn" href="#makes">번호 만들기</a><a class="btn" href="#wallet">당첨 번호 맞춰 보기</a></div>
<div class="cols"><div class="stack">
  <div class="seg"><label><input type="radio" name="gm" value="day" checked><span>오늘의 점</span></label><label><input type="radio" name="gm" value="free"><span>연습</span></label></div>
  <div class="steps" id="steps" aria-hidden="true"></div>
  <canvas id="field" tabindex="0" role="application" aria-label="점이 가득한 판. 방향키로 칸을 고르고 엔터로 정하세요."></canvas>
</div><div class="stack">
  <div class="dark" id="res" aria-live="polite"></div>
  <div class="row"><button class="btn main" id="share" type="button" hidden>친구와 거리 비교하기</button><button class="btn" id="again" type="button" hidden>다시 찾기</button></div>
  <p class="hint" id="rec" style="margin:0"></p>
</div></div>
<section><h2>1등이 나올 때까지 사 보기</h2><div class="cols"><div class="panel stack"><fieldset><legend class="lab">매주 몇 게임을 살까요?</legend><div class="seg">${[1, 5, 10, 50, 100].map((n) => `<label><input type="radio" name="wk" value="${n}"${n === 5 ? " checked" : ""}><span>${n}게임</span></label>`).join("")}</div></fieldset><button class="btn main wide huge" type="button" id="go">사기 시작</button><p class="hint" style="margin:0">한 게임씩 진짜로 난수를 뽑아요. 운이 나쁘면 몇 초 걸려요.</p></div>
<div><div class="dark" aria-live="off"><p style="margin:0" id="s1">매주 5게임씩 산다면</p><p class="big" id="s2">0년</p><p style="margin:0" id="s3">버튼을 눌러 보세요.</p></div><div class="scroll"><table class="roll"><tbody id="roll"></tbody></table></div></div></div></section>
${AD}
<section id="makes"><h2>로또 번호 만들기</h2><p>번호를 누르면 꼭 넣기, 다시 누르면 빼기로 바뀌어요. 아무것도 고르지 않으면 모두 무작위예요.</p><div class="cols"><div class="stack"><div class="nums" id="nums"></div><div class="row"><button class="btn main" id="make" type="button">5게임 만들기</button><button class="btn" id="clr" type="button">선택 지우기</button></div></div><div><ul class="sets" id="sets"></ul></div></div></section>
<section id="wallet"><h2>번호 지갑</h2><p>담아 둔 번호는 이 기기에만 저장돼요. 토요일에 당첨 번호를 넣으면 한 번에 맞춰 봐요.</p><form class="panel" id="cf"><div class="two"><div class="f"><label for="wn">당첨 번호 6개</label><input id="wn" inputmode="numeric" placeholder="3 11 18 25 33 42" autocomplete="off"></div><div class="f"><label for="bn">보너스 번호</label><input id="bn" inputmode="numeric" placeholder="7" autocomplete="off"></div></div><button class="btn wide" style="margin-top:14px">내 번호와 맞춰 보기</button><p class="hint" id="cr" role="status"></p></form><ul class="sets" id="wal"></ul></section>
<section class="prose"><h2>숫자로 보는 확률</h2><div class="scroll"><table><thead><tr><th>등수</th><th>조건</th><th>확률</th><th>당첨금</th></tr></thead><tbody><tr><td>1등</td><td>6개</td><td>1/8,145,060</td><td>남은 당첨금의 75%</td></tr><tr><td>2등</td><td>5개+보너스</td><td>1/1,357,510</td><td>12.5%</td></tr><tr><td>3등</td><td>5개</td><td>1/35,724</td><td>12.5%</td></tr><tr><td>4등</td><td>4개</td><td>1/733</td><td>5만원</td></tr><tr><td>5등</td><td>3개</td><td>1/45</td><td>5천원</td></tr></tbody></table></div><p style="margin-top:14px">1,000원을 내면 평균 500원이 당첨금으로 돌아오는 구조예요. 오래 살수록 쓴 돈의 절반에 가까워져요.</p><p class="src">출처: <a href="https://www.dhlottery.co.kr/lt645/intro" target="_blank" rel="noopener">동행복권 로또6/45 소개</a>, 2026-12-22에 확인했어요. 이 페이지는 동행복권과 관계없는 확률 체험이고 복권을 팔지 않아요.</p></section>
${faqList(faq)}
${nextList([["lottery-six", "3D 로또 추첨기", "공이 굴러 나오는 걸 직접 봐요"], ["dinner-picker", "저녁 메뉴 인형뽑기", "집게로 오늘 저녁을 뽑아 봐요"], ["fortune", "오늘의 운세", "오늘 하루를 가볍게 펼쳐 봐요"]])}`;
const script = `<script type="module">
import{$,$$,el,won,korean,share,copy,store,toast,today,calm}from"${ver("/assets/kit/kit.js")}";
const N=8145060,G=24,SIDE=2854;
const C=(n,k)=>{let r=1;for(let i=1;i<=k;i++)r=r*(n-k+i)/i;return Math.round(r)};
function combo(i){const out=[];let a=1;for(let k=6;k>0;k--){for(;;a++){const c=C(45-a,k-1);if(i<c)break;i-=c}out.push(a++)}return out}
const cells=G*G,lo=z=>Math.floor(z*N/cells),part=(s,n,c)=>s+Math.floor(c*n/cells);
// 세 단계: 576칸 → 576칸 → 24~25개 점
function split(i){let z=Math.floor(i*cells/N);while(lo(z+1)<=i)z++;while(lo(z)>i)z--;const s=lo(z),n=lo(z+1)-s;let c=Math.floor((i-s)*cells/n);while(part(s,n,c+1)<=i)c++;while(part(s,n,c)>i)c--;const s2=part(s,n,c);return[z,c,i-s2,part(s,n,c+1)-s2]}
const pos=i=>{const[z,c,d]=split(i);return[(z%G+(c%G+(d%5+.5)/5)/G)/G,(Math.floor(z/G)+(Math.floor(c/G)+(Math.floor(d/5)+.5)/5)/G)/G]};
const meters=(a,b)=>{const p=pos(a),q=pos(b);return Math.hypot(p[0]-q[0],p[1]-q[1])*105};
function rnd(){const b=new Uint32Array(1);const lim=Math.floor(2**32/N)*N;do crypto.getRandomValues(b);while(b[0]>=lim);return b[0]%N}
function dayIdx(s){let h=2166136261;for(const c of "ff-lotto-"+s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}for(let k=0;k<3;k++){h^=h>>>16;h=Math.imul(h,2246822507);h^=h>>>13}return(h>>>0)%N}
window.__lotto={combo,split,N,dayIdx,meters};
const col=n=>"c"+Math.ceil(n/10),balls=(a,hit)=>el("div",{class:"balls"},...a.map(n=>el("i",{class:col(n)+(hit&&!hit.includes(n)?" dim":"")},String(n))));
const cv=$("#field"),g=cv.getContext("2d");let mode="day",win=0,pick=[],done=false,cur=300,hov=-1,anim=0;
const dim=()=>pick.length<2?G:5;
function paint(){const W=cv.clientWidth;if(!W)return;const d=Math.min(devicePixelRatio||1,2);if(cv.width!==Math.round(W*d)){cv.width=cv.height=Math.round(W*d)}g.setTransform(d,0,0,d,0,0);g.fillStyle="#0e2230";g.fillRect(0,0,W,W);
 const n=done?G:dim(),s=W/n,st=done?3:pick.length;let seed=(st*7919+(pick[0]||0)*31+(pick[1]||0)*17+1)>>>0;const r=()=>(seed=Math.imul(seed^seed>>>15,2246822519)+0x9e3779b9>>>0)/4294967296;
 const colors=["#fff6de","#ffb81c","#ff4b33","#16b892","#2aa9e0"];
 if(st===2&&!done){const cnt=split(lo(pick[0])+0),S=lo(pick[0]),m=lo(pick[0]+1)-S,k=part(S,m,pick[1]+1)-part(S,m,pick[1]);for(let i=0;i<k;i++){g.fillStyle=colors[i%5];g.beginPath();g.arc((i%5+.5)*s,(Math.floor(i/5)+.5)*s,s*.2,0,7);g.fill()}}
 else{const dots=st===0||done?5200:3400;for(let i=0;i<dots;i++){g.fillStyle=colors[Math.floor(r()*5)];g.globalAlpha=.35+r()*.6;const z=st===0||done?1.5:2.4;g.fillRect(r()*W,r()*W,z,z)}g.globalAlpha=1;g.strokeStyle="rgba(255,246,222,.16)";g.lineWidth=1;g.beginPath();for(let i=1;i<G;i++){g.moveTo(i*s,0);g.lineTo(i*s,W);g.moveTo(0,i*s);g.lineTo(W,i*s)}g.stroke()}
 if(!done){const c=document.activeElement===cv?cur:hov;if(c>=0&&c<n*n){g.strokeStyle="#ffb81c";g.lineWidth=3;g.strokeRect(c%n*s+1.5,Math.floor(c/n)*s+1.5,s-3,s-3)}}
 else{const a=pos(pick.i).map(v=>v*W),b=pos(win).map(v=>v*W),k=Math.min(1,anim);g.strokeStyle="#fff6de";g.lineWidth=3;g.setLineDash([7,6]);g.beginPath();g.moveTo(...a);g.lineTo(a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k);g.stroke();g.setLineDash([]);const mk=(p,c,t)=>{g.beginPath();g.arc(...p,11,0,7);g.fillStyle=c;g.fill();g.strokeStyle="#fff6de";g.lineWidth=3;g.stroke();g.font="18px Jua, sans-serif";const w=g.measureText(t).width+14,x=Math.max(4,Math.min(W-w-4,p[0]-w/2)),y=p[1]>50?p[1]-44:p[1]+18;g.fillStyle="#fff6de";g.beginPath();g.roundRect(x,y,w,26,6);g.fill();g.fillStyle="#0e2230";g.textBaseline="middle";g.fillText(t,x+7,y+14)};mk(a,"#ff4b33","내 점");if(k>=1)mk(b,"#ffb81c","당첨 점")}}
const NM=["1단계: 576칸","2단계: 576칸","3단계: 점 하나"],LEFT=["8,145,060","약 14,141","약 25"];
function steps(){const w=split(win);$("#steps").replaceChildren(...NM.map((t,i)=>el("span",{class:done?(pick.slice(0,i+1).every((v,k)=>v===w[k])?"hit":"miss"):i===pick.length?"on":null},t)))}
function side(){const R=$("#res"),k=pick.length;$("#share").hidden=!done;$("#again").hidden=!done||mode==="day";
 if(!done){R.replaceChildren(el("p",{style:"margin:0"},"지금 이 판에 있는 점"),el("p",{class:"big"},LEFT[k]+"개"),el("p",{style:"margin:0"},k===0?"칸 하나를 골라 누르세요. 그 안으로 들어가요.":k===1?"한 칸을 확대했어요. 또 한 칸을 고르세요.":"이제 점이 하나씩 보여요. 점 하나를 고르세요."))}
 else{const m=meters(pick.i,win),mine=combo(pick.i),w=combo(win),hit=mine.filter(x=>w.includes(x)),ok=pick.i===win;R.replaceChildren(el("p",{style:"margin:0"},ok?"찾았어요! 814만분의 1이에요.":"이 판이 축구장 길이만 하다면"),el("p",{class:"big"},ok?"0m":fm(m)),el("p",{},ok?"오늘은 정말 특별한 날이에요.":"떨어져 있었어요. 점 하나의 크기는 겨우 3.6cm예요."),el("p",{style:"margin:0 0 6px"},"내 점의 번호"),balls(mine,hit),el("p",{style:"margin:14px 0 6px"},(mode==="day"?"오늘의 당첨 점":"당첨 점")+" 번호 (가상)"),balls(w),el("p",{style:"margin:12px 0 0"},"같은 번호 "+hit.length+"개. 점의 거리와 맞은 개수는 서로 상관없어요."))}
 const s=store.get("ff_lotto_rec",{n:0,best:null,d:{}}),days=Object.keys(s.d||{}).length;$("#rec").textContent=s.n?"지금까지 "+s.n+"번 찾았고, 가장 가까웠을 때는 "+fm(s.best)+"였어요."+(days>1?" 오늘의 점은 "+days+"일 했어요.":"")+(done&&mode==="day"?" 내일은 다른 자리에 숨어요.":""):""}
const fm=m=>m<1?Math.max(1,Math.round(m*100))+"cm":m.toFixed(1)+"m";
function choose(c){if(done)return;const n=dim();if(c<0||c>=n*n)return;const S=lo(pick[0]),m=lo(pick[0]+1)-S;if(pick.length===2){const k=part(S,m,pick[1]+1)-part(S,m,pick[1]);if(c>=k)return}
 pick.push(c);if(pick.length===3){finish(part(S,m,pick[1])+c)}else{cur=pick.length===2?12:300;steps();side();paint()}}
function finish(i,quiet){pick=split(i).slice(0,3);pick.i=i;done=true;if(!quiet){const s=store.get("ff_lotto_rec",{n:0,best:null,d:{}}),m=meters(i,win);s.n++;s.best=s.best==null?m:Math.min(s.best,m);s.d=s.d||{};if(mode==="day")s.d[today()]=i;store.set("ff_lotto_rec",s)}steps();side();anim=calm||quiet?1:0;const t0=performance.now();(function f(t){anim=calm||quiet?1:(t-t0)/900;paint();if(anim<1)requestAnimationFrame(f)})(t0)}
function start(){done=false;pick=[];cur=300;hov=-1;if(mode==="day"){win=dayIdx(today());const p=store.get("ff_lotto_rec",{d:{}})?.d?.[today()];if(Number.isInteger(p)&&p>=0&&p<N)return finish(p,true)}else win=rnd();steps();side();paint()}
const at=e=>{const r=cv.getBoundingClientRect(),n=dim();return Math.min(n-1,Math.floor((e.clientX-r.left)/r.width*n))+n*Math.min(n-1,Math.floor((e.clientY-r.top)/r.height*n))};
cv.onclick=e=>choose(at(e));cv.onmousemove=e=>{if(!done){hov=at(e);paint()}};cv.onmouseleave=()=>{hov=-1;paint()};cv.onkeydown=e=>{const n=dim(),m={ArrowLeft:-1,ArrowRight:1,ArrowUp:-n,ArrowDown:n}[e.key];if(m){e.preventDefault();cur=Math.max(0,Math.min(n*n-1,cur+m));paint()}else if(e.key==="Enter"||e.key===" "){e.preventDefault();choose(cur)}};cv.onfocus=cv.onblur=paint;new ResizeObserver(paint).observe(cv);
$$("[name=gm]").forEach(r=>r.onchange=()=>{mode=r.value;start()});$("#again").onclick=start;
$("#share").onclick=()=>{const m=fm(meters(pick.i,win));share(mode==="day"?today().slice(5).replace("-","/")+" 오늘의 당첨 점에서 "+m+" 떨어졌어. 너는 더 가까울까?":"814만 개 점 중에 당첨 점에서 "+m+" 떨어졌어. 너도 찾아봐.")};start();

// 살 때까지 사 보기. 당첨금은 판매액 50%, 4·5등을 뺀 나머지를 75:12.5:12.5로 나누는 규칙의 평균값.
const W=[1,6,228,11115,182780],rest=500-(W[3]*5e4+W[4]*5e3)/N,PR=[rest*.75*N/W[0],rest*.125*N/W[1],rest*.125*N/W[2],5e4,5e3],cum=W.map((_,i)=>W.slice(0,i+1).reduce((a,b)=>a+b)/N);window.__prize=PR;
let run=0;function rolls(c,games){const got=c.reduce((a,x,i)=>a+x*PR[i],0);$("#roll").replaceChildren(...c.map((x,i)=>el("tr",{},el("td",{},i+1+"등"),el("td",{},el("b",{},x.toLocaleString()+"번")),el("td",{},korean(Math.round(PR[i]*x/1e4)*1e4)))),el("tr",{},el("td",{},"쓴 돈"),el("td",{}),el("td",{},el("b",{},korean(Math.round(games/10)*1e4)))),el("tr",{},el("td",{},"받은 돈 (세금 빼기 전)"),el("td",{}),el("td",{},el("b",{},korean(Math.round(got/1e4)*1e4)))));return got}
const yr=(gm,w)=>{const y=Math.ceil(gm/w)*7/365.25;return y<1?Math.max(1,Math.round(y*12))+"개월":Math.floor(y).toLocaleString()+"년"};
$$("[name=wk]").forEach(r=>r.onchange=()=>{if(!run)$("#s1").textContent="매주 "+r.value+"게임씩 산다면"});
$("#go").onclick=()=>{if(run)return;const w=+$("[name=wk]:checked").value,c=[0,0,0,0,0];let gm=0,win=false;run=1;$("#go").disabled=true;$$("[name=wk]").forEach(x=>x.disabled=true);$("#s1").textContent="매주 "+w+"게임씩, 1등을 기다리는 중";
 (function f(){const t=performance.now();while(!win&&performance.now()-t<12)for(let k=0;k<2000;k++){gm++;const x=Math.random();if(x<cum[4]){const i=x<cum[0]?0:x<cum[1]?1:x<cum[2]?2:x<cum[3]?3:4;c[i]++;if(!i){win=true;break}}}
  $("#s2").textContent=yr(gm,w);const got=rolls(c,gm);if(!win){$("#s3").textContent=gm.toLocaleString()+"게임째";requestAnimationFrame(f)}else{run=0;$("#go").disabled=false;$$("[name=wk]").forEach(x=>x.disabled=false);$("#go").textContent="다른 인생으로 다시";$("#s1").textContent="1등이 나왔어요! 걸린 시간은";const y=gm/w*7/365.25;$("#s3").textContent=gm.toLocaleString()+"게임 만이에요. "+(y>=4600?"고조선이 세워졌다는 때부터 사도 모자라요. ":y>=634?"조선이 세워진 해부터 사도 모자라요. ":y>=80?"한 사람의 평생보다 길어요. ":"놀랍도록 운이 좋은 인생이에요. ")+(got>gm*1e3?"그래도 쓴 돈보다 많이 받았어요.":"쓴 돈의 "+Math.round(got/gm/10)+"%를 돌려받았어요.")}})()};
rolls([0,0,0,0,0],0);

let st=Array(46).fill(0),made=[],wal=store.get("ff_lotto_sets",[]);const valid=a=>Array.isArray(a)&&a.length===6&&new Set(a).size===6&&a.every(n=>Number.isInteger(n)&&n>0&&n<46);wal=(Array.isArray(wal)?wal:[]).filter(valid).map(a=>a.slice().sort((x,y)=>x-y));
function nums(){$("#nums").replaceChildren(...Array.from({length:45},(_,i)=>{const n=i+1;return el("button",{type:"button",class:["","in","no"][st[n]]||null,"aria-label":n+["번, 무작위","번, 꼭 넣기","번, 빼기"][st[n]],onclick(){if(!st[n]&&st.filter(x=>x===1).length>=6)st[n]=2;else st[n]=(st[n]+1)%3;if(st[n]===2&&st.filter((x,k)=>k&&x!==2).length<6){st[n]=0;toast("여섯 개는 남겨 두어야 해요.")}nums();$("#nums").children[i].focus()}},String(n))}))}
const ri=n=>{const b=new Uint32Array(1),l=Math.floor(2**32/n)*n;do crypto.getRandomValues(b);while(b[0]>=l);return b[0]%n};
function one(){const a=[],pool=[];for(let n=1;n<46;n++)st[n]===1?a.push(n):st[n]===0&&pool.push(n);while(a.length<6)a.push(pool.splice(ri(pool.length),1)[0]);return a.sort((x,y)=>x-y)}
const same=(a,b)=>a.join()===b.join();
function sets(){$("#sets").replaceChildren(...made.map(a=>{const had=wal.some(b=>same(a,b));return el("li",{},balls(a),el("button",{class:"btn",type:"button",disabled:had,onclick(){if(wal.length>=50)return toast("50개까지 담을 수 있어요.");wal.unshift(a);save();sets()}},had?"담았어요":"담기"))}),...(made.length?[el("li",{},el("button",{class:"btn wide",type:"button",onclick(){copy(made.map(a=>a.join(", ")).join("\\n"),"번호를 복사했어요.")}},"모두 복사"))]:[]))}
$("#make").onclick=()=>{const cnt=st.filter((x,k)=>k&&x===1).length,free=st.filter((x,k)=>k&&x===0).length,max=C(free,6-cnt);made=[];while(made.length<Math.min(5,max)){const a=one();if(!made.some(b=>same(a,b)))made.push(a)}if(max<5)toast("고른 조건으로는 "+max+"가지뿐이에요.");sets()};$("#clr").onclick=()=>{st.fill(0);nums()};
let chk=null;const rank=(a,w,b)=>{const m=a.filter(n=>w.includes(n)).length;return m===6?1:m===5?a.includes(b)?2:3:m===4?4:m===3?5:0};window.__rank=rank;
function save(){store.set("ff_lotto_sets",wal);$("#wal").replaceChildren(...(wal.length?wal.map(a=>{const r=chk?rank(a,chk.w,chk.b):0;return el("li",{},balls(a,chk?chk.w.concat(r===2?chk.b:[]):null),el("div",{class:"row"},chk&&el("em",{},r?r+"등!":"꽝"),el("button",{class:"btn",type:"button","aria-label":a.join(", ")+" 지우기",onclick(){wal=wal.filter(x=>x!==a);save();sets()}},"삭제")))}):[el("li",{class:"hint"},"위에서 만든 번호를 '담기'로 넣어 보세요.")]))}
$("#cf").onsubmit=e=>{e.preventDefault();const w=($("#wn").value.match(/\\d+/g)||[]).map(Number),b=+($("#bn").value.match(/\\d+/)||[0])[0];if(!valid(w)||!(b>0&&b<46)||w.includes(b)){$("#cr").textContent="1부터 45까지, 서로 다른 당첨 번호 6개와 보너스 번호 1개를 넣어 주세요.";return}if(!wal.length){$("#cr").textContent="지갑에 담은 번호가 없어요.";return}chk={w,b};save();const h=wal.map(a=>rank(a,w,b)).filter(Boolean);$("#cr").textContent=h.length?"당첨 조건에 맞는 번호가 "+h.length+"개 있어요. 가장 높은 등수는 "+Math.min(...h)+"등이에요. 꼭 동행복권에서 다시 확인하세요.":"이번에는 맞은 번호가 없어요."};
nums();save();
</script>`;
write("lotto", page({ slug: "lotto", title: "로또 번호 생성기, 814만분의 1 확률 체험과 번호 지갑", name: "로또 확률 체험", cat: "GameApplication", desc: "814만 개 점 중 오늘의 당첨 점을 찾아 로또 1등 확률을 느껴 보세요. 1등이 나올 때까지 몇 년 걸리는지 사 보고, 번호를 만들어 담아 두고 당첨 번호와 맞춰 볼 수 있어요.", faq, head: css, body, script }));
