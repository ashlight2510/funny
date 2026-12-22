// N빵 정산기. node scripts/apps/n.mjs
import { page, write, ver, AD, nextList, faqList } from "../kit/shell.mjs";
const faq = [
  ["술 안 마신 사람은 어떻게 빼요?", "\"술값 따로\" 버튼을 누르면 술값만 다른 영수증으로 나뉘어요. 그 영수증에서 안 마신 사람 이름을 눌러 '빠짐'으로 바꾸면 돼요."],
  ["10원 단위가 안 맞으면 누가 부담해요?", "보내는 사람 금액을 고른 단위로 반올림하고, 남거나 모자란 몇 원은 그 차수를 결제한 사람이 맞춰요."],
  ["링크를 받은 친구는 무엇을 보나요?", "모임 이름, 차수별 금액, 누가 누구에게 얼마를 보낼지가 보여요. 계좌번호는 링크에 넣지 않고 복사하는 글에만 넣어요."],
  ["입력한 이름이 서버로 가나요?", "가지 않아요. 내용은 이 기기에 저장하고, 공유 링크에서는 주소의 # 뒤에 담겨서 서버로 전송되지 않아요."],
];
const css = `<style>
.k #toast{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:50;width:max-content;max-width:calc(100vw - 32px);margin:0;padding:12px 18px;border-radius:10px;background:var(--ink);color:var(--paper);font-size:16px}.k #toast:empty{display:none}
.ppl{display:flex;flex-wrap:wrap;gap:8px}.chip{min-height:44px;padding:6px 12px;border:1.5px solid var(--ink);border-radius:9px;background:var(--paper-2);font:400 16px var(--font-play);color:var(--ink);cursor:pointer;display:inline-flex;align-items:center;gap:7px}
.chip small{font:600 14px var(--font-body);margin:0;color:inherit}.chip[data-w="0"]{background:transparent;border-style:dashed;text-decoration:line-through;color:#5b5346}.chip[data-w="0.5"]{background:#d9f0fb}.chip[data-w="1"]{background:var(--mint)}.chip[data-w="2"]{background:var(--sun)}
.addp{display:flex;gap:8px}.addp input{flex:1;min-width:0}.addp .btn{flex:none}
.round{border-top:2px dashed var(--ink);padding-top:18px}.round header{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px}.round header input{flex:1;min-width:0;border:0!important;border-bottom:1.5px solid var(--ink)!important;border-radius:0!important;background:none!important;font:400 20px var(--font-play)!important;padding:4px 0!important;min-height:44px}
.del{min-height:44px;min-width:44px;border:0;background:none;color:#8f1f10;font-size:15px;cursor:pointer}
.rcpt{background:#fff;border:0;padding:30px 20px 40px;--z:9px;position:relative;-webkit-mask:conic-gradient(from -45deg at bottom,#0000,#000 1deg 89deg,#0000 90deg) 50%/calc(2*var(--z)) 100%;mask:conic-gradient(from -45deg at bottom,#0000,#000 1deg 89deg,#0000 90deg) 50%/calc(2*var(--z)) 100%}
.rw{filter:drop-shadow(0 0 1px #0e2230) drop-shadow(0 0 1px #0e2230) drop-shadow(0 5px 0 rgba(14,34,48,.16))}.rcpt h2{text-align:center;margin:0}.rcpt .sub{text-align:center;font-size:15px;margin-bottom:14px}
.ln{display:flex;justify-content:space-between;gap:10px;padding:5px 0}.ln span:last-child{font:600 16px var(--font-latin);white-space:nowrap}.cut{border-top:1.5px dashed var(--ink);margin:12px 0}
.send{list-style:none;margin:0;padding:0;display:grid;gap:8px}.send li{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 10px;padding:12px 14px;border-radius:10px;background:var(--sun)}.send b{font:800 22px var(--font-latin)}.send li.me{outline:3px solid var(--coral)}
.send label{display:flex;gap:8px;align-items:center;min-height:36px;width:100%;font-size:15px}.send li.done{background:rgba(22,184,146,.25)}.send li.done b{text-decoration:line-through}
</style>`;
const body = `<h1>N빵 정산기</h1>
<p class="lede">1차, 2차, 술 안 마신 사람까지 한 번에 나눠요. 누가 누구에게 얼마를 보내면 되는지 바로 나와요.</p>
<p class="hint" id="shared" hidden>공유받은 정산이에요. 아래에서 내 이름을 눌러 보세요.</p>
<div class="cols">
<div class="panel stack" id="edit">
  <div class="f"><label for="ttl">모임 이름</label><input id="ttl" maxlength="24" placeholder="금요일 회식"></div>
  <div class="f"><label for="nm">누가 갔나요?</label><form class="addp" id="pf"><input id="nm" maxlength="60" placeholder="이름 (쉼표로 여러 명)"><button class="btn">추가</button></form></div>
  <div class="ppl" id="ppl"></div>
  <div id="rounds" class="stack"></div>
  <div class="row"><button class="btn" type="button" id="addr">+ 다음 차수</button><button class="btn" type="button" id="adds">+ 술값 따로</button></div>
  <fieldset><legend class="lab">보내는 금액 단위</legend><div class="seg">${[[1, "1원"], [10, "10원"], [100, "100원"], [1000, "1,000원"]].map(([v, l]) => `<label><input type="radio" name="unit" value="${v}"${v === 10 ? " checked" : ""}><span>${l}</span></label>`).join("")}</div></fieldset>
</div>
<div class="stack" id="out">
  <div class="rw"><div class="rcpt" id="rcpt" aria-live="polite"></div></div>
  <div class="f"><label for="acc">받을 계좌 (복사 글에만 들어가요)</label><input id="acc" maxlength="60" placeholder="은행 이름과 계좌번호" autocomplete="off"><small>저장하지 않아요.</small></div>
  <button class="btn main wide" id="copy" type="button">단톡방에 붙일 글 복사</button>
  <div class="row"><button class="btn" id="share" type="button">정산 링크 보내기</button><button class="btn" id="reset" type="button">새로 만들기</button></div>
</div></div>
${AD}
<section><h2>지난 모임</h2><p>링크를 보내거나 글을 복사하면 이 기기에 저장돼요. 같은 사람들로 바로 다시 시작할 수 있어요.</p><ul class="next" id="hist"></ul></section>
<section class="prose"><h2>덜 어색한 정산을 위해</h2><p><b>반만 먹은 사람은 '반만'으로.</b> 늦게 왔거나 조금만 먹은 사람은 이름을 눌러 비율을 바꿔 보세요. 이름을 누를 때마다 똑같이, 두 배, 빠짐, 반만 순서로 바뀌어요.</p><p><b>결제한 사람이 여러 명이어도 괜찮아요.</b> 1차는 민지가, 2차는 준호가 냈다면 서로 주고받을 돈을 상계해서 송금 횟수를 줄여요.</p></section>
${faqList(faq)}
${nextList([["bottle-spin", "병 돌리기", "정산 전에 한 명 정해 볼까요"], ["discount", "할인 계산기", "할인 받은 뒤 값을 바로 확인해요"]].concat([["commute", "출퇴근 계산기", "내가 길에서 보내는 돈과 시간"]]))}`;
const script = `<script type="module">
import{$,$$,el,won,share,copy,store,toast}from"${ver("/assets/kit/kit.js")}";
const LAB={0:"빠짐",0.5:"반만",1:"똑같이",2:"두 배"},CYC={1:2,2:0,0:.5,.5:1};
let S={t:"",u:10,p:["나","민지","준호","서연"],r:[{n:"1차",a:120000,y:0,w:[1,1,1,1]}]},me=-1,done=new Set();
// 차수마다 낼 돈을 단위로 반올림하고 차이는 결제한 사람이 맞춘 뒤, 큰 금액끼리 상계한다.
function settle(S){const n=S.p.length,bal=Array(n).fill(0),use=Array(n).fill(0);
 for(const r of S.r){const W=r.w.reduce((a,b)=>a+b,0);if(!(r.a>0)||!W)continue;let sum=0;r.w.forEach((w,i)=>{if(i===r.y||!w)return;const s=Math.min(Math.round(r.a*w/W/S.u)*S.u,Math.floor((r.a-sum)/S.u)*S.u);use[i]+=s;bal[i]-=s;sum+=s});use[r.y]+=r.a-sum;bal[r.y]+=sum}
 const T=[],b=bal.slice();for(;;){// 딱 맞는 짝을 먼저 없앤다
  let f=-1,t=-1;for(let i=0;i<n&&f<0;i++)if(b[i]<0)for(let j=0;j<n;j++)if(b[j]===-b[i]){f=i;t=j;break}
  if(f<0){let lo=0,hi=0;for(let i=1;i<n;i++){if(b[i]<b[lo])lo=i;if(b[i]>b[hi])hi=i}if(b[lo]>=0)break;f=lo;t=hi}
  const a=Math.min(-b[f],b[t]);b[f]+=a;b[t]-=a;T.push([f,t,a])}
 return{use,T}}
window.__settle=settle;
const enc=o=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\\+/g,"-").replace(/\\//g,"_").replace(/=+$/,"");
const dec=s=>JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0))));
function clean(o){const p=(Array.isArray(o?.p)?o.p:[]).slice(0,30).map(x=>String(x).slice(0,12)).filter(Boolean);if(p.length<2)return null;
 return{t:String(o.t||"").slice(0,24),u:[1,10,100,1000].includes(+o.u)?+o.u:10,p,r:(Array.isArray(o.r)?o.r:[]).slice(0,12).map(r=>({n:String(r?.n||"").slice(0,20),a:Math.min(1e10,Math.max(0,Math.round(+r?.a)||0)),y:Math.min(p.length-1,Math.max(0,Math.trunc(+r?.y)||0)),w:p.map((_,i)=>[0,.5,1,2].includes(+r?.w?.[i])?+r.w[i]:1)}))}}
function people(){$("#ppl").replaceChildren(...S.p.map((n,i)=>el("button",{class:"chip",type:"button","aria-label":n+" 빼기",onclick(){if(S.p.length<3)return toast("두 명은 있어야 나눌 수 있어요.");S.p.splice(i,1);S.r.forEach(r=>{r.w.splice(i,1);if(r.y===i)r.y=0;else if(r.y>i)r.y--});all()}},n,el("small",{},"×"))))}
function rounds(){$("#rounds").replaceChildren(...S.r.map((r,k)=>{const chips=el("div",{class:"ppl"});const dr=()=>chips.replaceChildren(...S.p.map((n,i)=>el("button",{class:"chip",type:"button","data-w":String(r.w[i]),"aria-label":n+" "+LAB[r.w[i]],onclick(){r.w[i]=CYC[r.w[i]];dr();chips.children[i].focus();out()}},n,el("small",{},LAB[r.w[i]]))));dr();
 const amt=el("input",{id:"a"+k,inputmode:"numeric",value:r.a?r.a.toLocaleString():"",placeholder:"0",oninput(e){const v=e.target.value.replace(/[^0-9]/g,"").slice(0,10);r.a=+v||0;e.target.value=v?(+v).toLocaleString():"";out()}});
 return el("section",{class:"round"},el("header",{},el("input",{value:r.n,maxlength:20,"aria-label":"영수증 이름",oninput(e){r.n=e.target.value;out()}}),S.r.length>1&&el("button",{class:"del",type:"button",onclick(){S.r.splice(k,1);all()}},"삭제")),
 el("div",{class:"two"},el("div",{class:"f"},el("label",{for:"a"+k},"총금액"),el("div",{class:"in"},amt,el("span",{class:"u"},"원"))),el("div",{class:"f"},el("label",{for:"y"+k},"결제한 사람"),el("select",{id:"y"+k,onchange(e){r.y=+e.target.value;out()}},...S.p.map((n,i)=>el("option",{value:i,selected:i===r.y},n))))),
 el("p",{class:"hint",style:"margin:10px 0 6px"},"이름을 누르면 비율이 바뀌어요"),chips)}))}
function out(){const{use,T}=settle(S),tot=S.r.reduce((a,r)=>a+(r.w.some(Boolean)?r.a:0),0);
 $("#rcpt").replaceChildren(el("h2",{},S.t||"정산서"),el("p",{class:"sub"},S.p.length+"명, 총 "+won(tot)),
 ...S.r.map(r=>el("div",{class:"ln"},el("span",{},(r.n||"영수증")+" ("+S.p[r.y]+" 결제"+(r.w.some(Boolean)?"":", 나눌 사람 없음")+")"),el("span",{},won(r.a)))),el("div",{class:"cut"}),
 ...S.p.map((n,i)=>el("div",{class:"ln"},el("span",{},n+(use[i]?"":" (안 냄)")),el("span",{},won(use[i])))),el("div",{class:"cut"}),el("h3",{},T.length?"송금 "+T.length+"번이면 끝나요":"보낼 돈이 없어요"),
 el("ul",{class:"send"},...T.map(([f,t,a],i)=>{const key=f+">"+t+a;return el("li",{class:[f===me&&"me",done.has(key)&&"done"].filter(Boolean).join(" ")||null},el("span",{},S.p[f]+" → "+S.p[t]),el("b",{},won(a)),el("label",{},el("input",{type:"checkbox",checked:done.has(key),onchange(e){e.target.checked?done.add(key):done.delete(key);e.target.closest("li").classList.toggle("done",e.target.checked)}}),"보냈어요"))})));
 if(!shared)store.set("ff_n_draft",S)}
const all=()=>{people();rounds();out()};
const text=()=>{const{use,T}=settle(S);return["["+(S.t||"정산")+"]",...S.r.filter(r=>r.a).map(r=>(r.n||"영수증")+" "+won(r.a)+" ("+S.p[r.y]+" 결제)"),"",...S.p.map((n,i)=>n+": "+won(use[i])),"",...(T.length?T.map(([f,t,a])=>"👉 "+S.p[f]+" → "+S.p[t]+" "+won(a)):["보낼 돈 없음"]),$("#acc").value.trim()&&"\\n받을 계좌: "+$("#acc").value.trim()].filter(x=>x!==false&&x!=="").join("\\n")};
const link=()=>location.origin+location.pathname+"#s="+enc(S);
function keep(){const h=store.get("ff_n_hist",[]).filter(x=>JSON.stringify(x.s)!==JSON.stringify(S));h.unshift({d:Date.now(),s:JSON.parse(JSON.stringify(S))});store.set("ff_n_hist",h.slice(0,8));hist()}
function hist(){const h=store.get("ff_n_hist",[]).map(x=>({d:x.d,s:clean(x.s)})).filter(x=>x.s);$("#hist").replaceChildren(...(h.length?h.map(x=>el("li",{},el("button",{class:"btn wide",type:"button",style:"display:block;text-align:left;height:100%",onclick(){S={...x.s,t:"",r:[{n:"1차",a:0,y:0,w:x.s.p.map(()=>1)}]};done.clear();all();scrollTo({top:0});toast("같은 사람들로 새 정산을 열었어요.")}},el("strong",{style:"display:block"},x.s.t||"정산"),el("span",{class:"hint"},new Date(x.d).toLocaleDateString("ko-KR")+" · "+x.s.p.join(", "))))):[el("li",{class:"hint"},"아직 없어요.")]))}
let shared=false;const m=/^#s=(.+)/.exec(location.hash),q=new URLSearchParams(location.search);
try{const c=m?clean(dec(m[1])):null;if(c){S=c;shared=true}else if(m)toast("링크가 잘려서 내용을 읽지 못했어요.")}catch{toast("링크가 잘려서 내용을 읽지 못했어요.")}
if(!shared){const pp=Math.min(30,Math.trunc(+q.get("people")));if(pp>=2){S={t:(q.get("name")||"").slice(0,24),u:[1,10,100].includes(+q.get("unit"))?+q.get("unit"):10,p:Array.from({length:pp},(_,i)=>i?"친구"+i:"나"),r:[{n:"1차",a:Math.min(1e10,Math.max(0,+(q.get("price")||"").replace(/,/g,"")||0)),y:0,w:Array(pp).fill(1)}]}}else S=clean(store.get("ff_n_draft"))||S}
else{$("#shared").hidden=false;$("#shared").after(el("div",{class:"ppl",style:"margin-bottom:20px"},...S.p.map((n,i)=>el("button",{class:"chip",type:"button",onclick(){me=i;const{T}=settle(S),mine=T.filter(x=>x[0]===i);out();toast("");$("#shared").textContent=mine.length?n+"님이 보낼 돈: "+mine.map(x=>S.p[x[1]]+"에게 "+won(x[2])).join(", "):n+"님은 보낼 돈이 없어요.";$("#shared").style.cssText="font-size:20px;color:#0e2230;background:#ffb81c;padding:14px;border-radius:10px"}},n))));if(innerWidth<820)$("#edit").before($("#out"))}
$("#ttl").value=S.t;$('[name=unit][value="'+S.u+'"]').checked=true;
$("#ttl").oninput=e=>{S.t=e.target.value;out()};$$("[name=unit]").forEach(x=>x.onchange=()=>{S.u=+x.value;out()});
$("#pf").onsubmit=e=>{e.preventDefault();const v=$("#nm").value.split(/[,\\n]+/).map(x=>x.trim().slice(0,12)).filter(Boolean);for(const x of v){if(S.p.length>=30){toast("30명까지 넣을 수 있어요.");break}let k=x,c=2;while(S.p.includes(k))k=x+c++;S.p.push(k);S.r.forEach(r=>r.w.push(1))}$("#nm").value="";all();$("#nm").focus()};
const add=n=>{if(S.r.length>=12)return toast("12개까지 만들 수 있어요.");S.r.push({n,a:0,y:0,w:S.p.map(()=>1)});all();$("#a"+(S.r.length-1)).focus()};
$("#addr").onclick=()=>add(S.r.filter(r=>/차$/.test(r.n)).length+1+"차");$("#adds").onclick=()=>add("술값");
$("#copy").onclick=()=>{copy(text(),"복사했어요. 단톡방에 붙여 넣으세요.");keep()};$("#share").onclick=()=>{share((S.t||"우리 모임")+" 정산이에요. 이름을 누르면 보낼 돈이 나와요.",link());keep()};
$("#reset").onclick=()=>{S={t:"",u:S.u,p:S.p,r:[{n:"1차",a:0,y:0,w:S.p.map(()=>1)}]};$("#ttl").value="";shared=false;history.replaceState(null,"",location.pathname);done.clear();me=-1;$("#shared").hidden=true;const c=$("#shared + .ppl");if(c)c.remove();all()};
all();hist();
</script>`;
write("n", page({ slug: "n", title: "N빵 계산기, 1차 2차 술값 따로 더치페이 정산", name: "N빵 정산기", cat: "FinanceApplication", desc: "모임 비용을 1차, 2차로 나누고 술 안 마신 사람이나 늦게 온 사람은 비율을 다르게 정산해요. 누가 누구에게 얼마 보낼지 정리해 단톡방 글과 링크로 보내세요.", faq, head: css, body, script }));
