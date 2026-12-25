// BMI 지도. 진단이나 감량 권유 없이 숫자의 뜻만 보여 준다. node scripts/apps/bmi.mjs
import { page, write, ver, AD, nextList, faqList } from "../kit/shell.mjs";
const faq = [
  ["BMI는 어떻게 계산해요?", "몸무게(kg)를 키(m)로 두 번 나눠요. 키 170cm에 65kg이면 65 ÷ 1.7 ÷ 1.7 = 22.5예요."],
  ["한국과 외국의 기준이 왜 달라요?", "세계보건기구의 일반 기준은 25부터 과체중, 30부터 비만으로 봐요. 대한비만학회는 한국인 자료를 바탕으로 23과 25를 경계로 써요. 같은 사람도 어느 기준을 쓰느냐에 따라 부르는 이름이 달라져요."],
  ["청소년도 이 표로 보면 되나요?", "아니에요. 만 18세까지는 자라는 중이라 나이와 성별에 맞춘 성장도표로 봐요. 질병관리청 소아청소년 성장도표를 쓰거나 소아청소년과에 물어보세요."],
  ["이 숫자로 건강한지 알 수 있나요?", "알 수 없어요. BMI는 근육과 지방을 구별하지 못하고, 임신 중이거나 근육이 많은 사람, 어르신에게는 잘 맞지 않아요. 몸에 걱정되는 변화가 있으면 숫자와 상관없이 병원에서 상담해 주세요."],
];
const hs = Array.from({ length: 10 }, (_, i) => 148 + i * 4), f1 = (n) => n.toFixed(1);
const table = `<section id="std"><h2>키별 표준체중과 정상 범위 몸무게</h2><p>정상 범위는 BMI 18.5에서 22.9 사이, 표준체중은 키(m)를 두 번 곱하고 남성은 22, 여성은 21을 곱한 값이에요. 표준체중은 병원 식단을 짤 때 쓰는 기준값이지 목표 몸무게가 아니에요.</p><div style="overflow-x:auto"><table class="std"><thead><tr><th scope="col">키</th><th scope="col">정상 범위</th><th scope="col">남성 표준</th><th scope="col">여성 표준</th></tr></thead><tbody>${hs.map((h) => { const m = (h / 100) ** 2; return `<tr><th scope="row">${h}cm</th><td>${f1(18.5 * m)}~${f1(22.9 * m)}kg</td><td>${f1(22 * m)}kg</td><td>${f1(21 * m)}kg</td></tr>`; }).join("")}</tbody></table></div></section>`;
faq.splice(1, 0, ["표준체중과 정상 체중은 다른가요?", "정상 체중은 BMI 18.5에서 22.9 사이의 넓은 범위이고, 표준체중은 그 안에서 고른 한 점이에요. 키 165cm 여성이라면 표준체중은 57.2kg이고 정상 범위는 50.4~62.3kg이에요. 범위 안이면 표준체중과 달라도 괜찮아요."]);
const css = `<style>.std{width:100%;max-width:640px;border-collapse:collapse;font-variant-numeric:tabular-nums}.std th,.std td{padding:10px 6px;text-align:right;border-bottom:1px solid var(--line);white-space:nowrap;font-size:15px}.std tr>:first-child{text-align:left}.std thead th{border-bottom:2px solid var(--ink)}

.k #toast{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:50;width:max-content;max-width:calc(100vw - 32px);margin:0;padding:12px 18px;border-radius:10px;background:var(--ink);color:var(--paper);font-size:16px}.k #toast:empty{display:none}
.k h1{margin-bottom:16px}#map{width:100%;aspect-ratio:1/.86;border:2px solid var(--ink);border-radius:14px;display:block;touch-action:pan-y;cursor:crosshair}
.ctl{display:grid;gap:12px}.ctl .f{display:grid;grid-template-columns:1fr 118px;gap:2px 12px;align-items:center}.ctl label{grid-column:1/-1;margin:0!important}.ctl .in input{min-height:48px!important;padding-right:38px!important;font-size:19px!important}
.key{display:grid;gap:0;list-style:none;margin:0;padding:0}.key li{display:grid;grid-template-columns:18px 1fr auto;gap:10px;align-items:center;padding:9px 10px;border-bottom:1px solid var(--line)}.key i{width:18px;height:18px;border-radius:4px;border:1.5px solid var(--ink)}.key li.here{background:var(--sun);border-radius:8px}.key b{font:600 16px var(--font-latin);white-space:nowrap}
.zoo{height:250px;background:#bfe3f2;border:2px solid var(--ink);border-radius:14px;overflow:hidden}.zoo svg{width:100%;height:100%}
</style>`;
const body = `<h1>BMI 계산기</h1>
<div class="cols"><div class="stack">
  <div class="ctl"><div class="f"><label for="h">키</label><input type="range" id="hr" min="130" max="205" step="1" aria-label="키 조절"><div class="in"><input id="h" inputmode="decimal" value="168"><span class="u">cm</span></div></div>
  <div class="f"><label for="w">몸무게</label><input type="range" id="wr" min="30" max="150" step="0.5" aria-label="몸무게 조절"><div class="in"><input id="w" inputmode="decimal" value="63"><span class="u">kg</span></div></div></div>
  <div class="dark" aria-live="polite"><p style="margin:0">내 BMI는</p><p class="big" id="v"></p><p id="say" style="margin:0"></p></div>
  <div class="row"><button class="btn main" id="share" type="button">기린 키로 바꾼 결과 보내기</button></div>
</div><div class="stack">
  <canvas id="map" role="img" aria-label="가로는 키, 세로는 몸무게인 BMI 지도"></canvas>
  <p class="hint" style="margin:0">지도를 눌러도 키와 몸무게가 바뀌어요. 색은 부르는 이름을 나눈 것이고, 좋고 나쁨이 아니에요.</p>
  <div><h3 id="kh"></h3><ul class="key" id="key"></ul></div>
</div></div>
<section><h2>내 BMI 그대로 키가 바뀐다면?</h2><div class="cols"><div class="stack"><div class="zoo" id="zoo" aria-hidden="true"></div><input type="range" id="zr" min="0" max="100" value="82" aria-label="상상 속 키"></div><div class="stack"><p style="font-size:21px;font-family:var(--font-play)" id="zt" aria-live="polite"></p><p>키가 2배가 되면 같은 BMI의 몸무게는 4배가 돼요. 그런데 실제 몸은 가로, 세로, 두께가 함께 커져서 8배에 가까워져요. 그래서 BMI는 아주 크거나 작은 사람에게 잘 맞지 않아요. 원래 사람들의 무리를 비교하려고 만든 계산식이에요.</p></div></div></section>
${AD}
${table}
<section class="prose"><h2>BMI가 모르는 것</h2>
<p><b>근육인지 지방인지.</b> 운동선수는 체지방이 적어도 BMI가 높게 나와요.</p><p><b>어디에 있는지.</b> 같은 BMI라도 허리둘레가 다르면 의미가 달라요. 그래서 건강검진에서는 허리둘레와 혈압, 혈액 검사를 함께 봐요.</p><p><b>나의 하루.</b> 잠, 식사, 움직임, 기분은 이 숫자에 들어 있지 않아요. 숫자 때문에 마음이 무겁거나 먹는 일이 힘들다면 혼자 버티지 말고 병원이나 상담 기관에 이야기해 주세요. 많이 힘들 때는 109에서 24시간 전화를 받아요.</p></section>
<section class="prose src"><h2>기준과 출처</h2><p>구간 이름은 대한비만학회 기준(18.5 미만, 18.5~22.9, 23~24.9, 25~29.9, 30~34.9, 35 이상)이에요. <a href="https://www.kdca.go.kr/bbs/kdca/42/310049/download.do" target="_blank" rel="noopener">질병관리청 국민건강영양조사</a>도 저체중 18.5 미만, 비만 25 이상을 써요. 만 19세 이상 성인에게만 쓰는 기준이고, 임신 중에는 맞지 않아요. 2026-12-22에 확인했어요.</p></section>
${faqList(faq)}
${nextList([["average", "한국 평균 vs 나", "잠과 책, 월급까지 평균과 비교해요"], ["sleep", "수면 계산기", "일어날 시간에 맞춰 잘 시간을 골라요"], ["tdee", "하루 칼로리 계산기", "내 몸은 하루에 밥 몇 공기를 쓸까요"]])}`;
const script = `<script type="module">
import{$,el,share}from"${ver("/assets/kit/kit.js")}";
const B=[[0,18.5,"저체중","18.5 미만","#bfe3f2"],[18.5,23,"정상","18.5~22.9","#a9e3d3"],[23,25,"비만 전단계","23~24.9","#fff0b8"],[25,30,"1단계 비만","25~29.9","#ffd98a"],[30,35,"2단계 비만","30~34.9","#ffc39b"],[35,999,"3단계 비만","35 이상","#f3b0a5"]];
const bmi=(h,w)=>w/(h/100)**2,r1=n=>Math.round(n*10)/10,band=b=>B.find(x=>r1(b)<x[1]);window.__bmi=(h,w)=>[r1(bmi(h,w)),band(bmi(h,w))[2]];
let h=168,w=63;const cv=$("#map"),H0=130,H1=205,W0=30,W1=150,P=[44,10,12,34];
function map(){const W=cv.clientWidth,H=cv.clientHeight,d=Math.min(devicePixelRatio||1,2);if(!W)return;cv.width=W*d;cv.height=H*d;const g=cv.getContext("2d");g.scale(d,d);
 const x=v=>P[0]+(v-H0)/(H1-H0)*(W-P[0]-P[2]),y=v=>H-P[3]-(v-W0)/(W1-W0)*(H-P[1]-P[3]);g.fillStyle="#fffdf6";g.fillRect(0,0,W,H);g.save();g.beginPath();g.rect(P[0],P[1],W-P[0]-P[2],H-P[1]-P[3]);g.clip();
 for(const[lo,hi,,,c]of B){g.fillStyle=c;g.beginPath();for(let k=H0;k<=H1;k+=1)g.lineTo(x(k),y(lo*(k/100)**2));for(let k=H1;k>=H0;k-=1)g.lineTo(x(k),y(Math.min(400,hi*(k/100)**2)));g.fill()}
 g.strokeStyle="rgba(14,34,48,.55)";g.lineWidth=1.5;for(const b of B.slice(1)){g.beginPath();for(let k=H0;k<=H1;k+=1)g.lineTo(x(k),y(b[0]*(k/100)**2));g.stroke()}
 g.fillStyle="#0e2230";g.font="14px Outfit, sans-serif";g.textAlign="right";for(const b of[18.5,23,25,30,35]){let k=201,yy=y(b*(k/100)**2);while(yy<P[1]+16&&k>140){k-=2;yy=y(b*(k/100)**2)}g.fillText(b,x(k),yy-4)}
 const mx=x(Math.min(H1,Math.max(H0,h))),my=y(Math.min(W1,Math.max(W0,w)));g.setLineDash([4,4]);g.beginPath();g.moveTo(mx,H-P[3]);g.lineTo(mx,my);g.lineTo(P[0],my);g.stroke();g.setLineDash([]);g.beginPath();g.arc(mx,my,10,0,7);g.fillStyle="#ff4b33";g.fill();g.lineWidth=3;g.strokeStyle="#0e2230";g.stroke();g.restore();
 g.fillStyle="#0e2230";g.textAlign="center";for(let k=140;k<=200;k+=20)g.fillText(k+"cm",x(k),H-12);g.textAlign="right";for(let k=40;k<=140;k+=20)g.fillText(k,P[0]-8,y(k)+5);g.textAlign="left";g.fillText("kg",10,22)}
const animals=[[.0004,"개미",.004],[.16,"다람쥐",.2],[.4,"고양이",.45],[1,"펭귄",1.05],[2,"농구 골키퍼",2.1],[3,"코끼리",3],[4.6,"기린",5]];
let zoom=null;
function zoo(){const t=+$("#zr").value/100,m=.1*Math.pow(60,t),kg=bmi(h,w)*m*m;const near=m<.15?"손바닥만 한 나":m<.3?"작은 화분만 한 나":m<.7?"고양이만 한 나":m<1.3?"유치원생만 한 나":m<1.95?"":m<2.6?"문틀에 닿는 나":m<4?"코끼리 어깨만 한 나":"기린만 한 나";
 $("#zt").textContent=(m<1?Math.round(m*100)+"cm":m.toFixed(1)+"m")+(near?", "+near:"")+"라면 "+(kg<1?Math.round(kg*1000).toLocaleString()+"g":r1(kg).toLocaleString()+"kg")+"이에요.";zoom=[m,kg];
 const view=Math.max(2.2,Math.min(5.5,m*2.2)),S=205/view,py=n=>226-n*S,man=(x,H,c)=>{const u=H*S,q=n=>n*u;return'<g fill="'+c+'" stroke="#0e2230" stroke-width="'+Math.min(3,Math.max(.8,u*.02))+'"><rect x="'+(x-q(.115))+'" y="'+(226-q(.47))+'" width="'+q(.1)+'" height="'+q(.47)+'" rx="'+q(.03)+'"/><rect x="'+(x+q(.015))+'" y="'+(226-q(.47))+'" width="'+q(.1)+'" height="'+q(.47)+'" rx="'+q(.03)+'"/><rect x="'+(x-q(.15))+'" y="'+(226-q(.83))+'" width="'+q(.3)+'" height="'+q(.4)+'" rx="'+q(.09)+'"/><circle cx="'+x+'" cy="'+(226-q(.915))+'" r="'+q(.082)+'"/></g>'};
 const gs=5*S,gx=338,gir='<g fill="#ffb81c" stroke="#0e2230" stroke-width="'+Math.max(.8,gs*.008)+'"><path d="M'+[[gx+gs*.16,226],[gx+gs*.16,226-gs*.42],[gx-gs*.1,226-gs*.48],[gx-gs*.2,226-gs*.9],[gx-gs*.32,226-gs*.88],[gx-gs*.34,226-gs*.93],[gx-gs*.2,226-gs*1],[gx-gs*.14,226-gs*.98],[gx-gs*.02,226-gs*.6],[gx+gs*.2,226-gs*.56],[gx+gs*.24,226-gs*.4],[gx+gs*.22,226],[gx+gs*.17,226]].map(p=>p.join(" ")).join("L")+'z"/><path d="M'+(gx-gs*.09)+" "+(226-gs*.46)+"V226h"+gs*.05+"V"+(226-gs*.44)+'z"/></g>';
 $("#zoo").innerHTML='<svg viewBox="0 0 400 240"><rect y="226" width="400" height="14" fill="#16b892"/><path d="M0 226H400" stroke="#0e2230" stroke-width="2"/>'+gir+man(70,h/100,"#fff6de")+man(165,m,"#ff4b33")+"</svg>"}
function draw(from){if(from!=="h")$("#h").value=h;if(from!=="w")$("#w").value=w;$("#hr").value=h;$("#wr").value=w;const ok=h>=50&&h<=250&&w>=10&&w<=400;
 if(!ok){$("#v").textContent="-";$("#say").textContent="키는 50~250cm, 몸무게는 10~400kg 사이로 넣어 주세요.";return}
 const b=bmi(h,w),k=band(b);$("#v").textContent=b.toFixed(1);$("#say").textContent="성인 기준표에서 '"+k[2]+"'이라고 부르는 구간의 숫자예요. 건강 상태를 진단한 결과는 아니에요.";
 $("#kh").textContent="키 "+h+"cm에서 구간별 몸무게";$("#key").replaceChildren(...B.map(x=>{const f=n=>r1(n*(h/100)**2)+"kg";return el("li",{class:x===k?"here":null},el("i",{style:{background:x[4]}}),el("span",{},x[2]+" ("+x[3]+")"),el("b",{},x[0]===0?f(x[1])+" 미만":x[1]>900?f(x[0])+" 이상":f(x[0])+" ~ "+f(x[1])))}));map();zoo()}
const cl=(v,a,b)=>Math.min(b,Math.max(a,v));
$("#h").oninput=e=>{h=parseFloat(e.target.value)||0;draw("h")};$("#w").oninput=e=>{w=parseFloat(e.target.value)||0;draw("w")};$("#hr").oninput=e=>{h=+e.target.value;draw()};$("#wr").oninput=e=>{w=+e.target.value;draw()};
cv.onclick=e=>{const r=cv.getBoundingClientRect();h=Math.round(cl(H0+(e.clientX-r.left-P[0])/(r.width-P[0]-P[2])*(H1-H0),H0,H1));w=Math.round(cl(W0+(r.bottom-P[3]-e.clientY)/(r.height-P[1]-P[3])*(W1-W0),W0,W1));draw()};
$("#zr").oninput=zoo;$("#share").onclick=()=>share("내가 5m 기린만큼 크면 같은 BMI로 "+Math.round(bmi(h,w)*25).toLocaleString()+"kg이래. 너는?");new ResizeObserver(map).observe(cv);draw();
</script>`.replace(/^const animals=.*\n/m, "");
write("bmi", page({ slug: "bmi", title: "BMI 계산기, 키별 표준체중표와 정상 범위 몸무게", name: "BMI 계산기", cat: "HealthApplication", desc: "키와 몸무게로 BMI를 계산하고 지도 위에서 내 위치를 봐요. 키별 표준체중표와 정상 범위 몸무게, 대한비만학회 구간, BMI가 알려 주지 못하는 것까지 쉽게 설명해요. 입력값은 저장하지 않아요.", faq, head: css, body, script }));
