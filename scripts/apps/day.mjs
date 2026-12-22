// 뜯는 디데이 달력. node scripts/apps/day.mjs
import fs from "node:fs"; import path from "node:path";
import { page, write, ver, ROOT, AD, nextList, faqList } from "../kit/shell.mjs";
const faq = [
  ["디데이와 '며칠째'는 어떻게 달라요?", "디데이는 목표일까지 남은 날이라 당일이 D-Day예요. 사귄 지 며칠처럼 시작일부터 세는 날은 시작한 날을 1일로 봐요. 그래서 100일은 시작일에서 99일 뒤예요."],
  ["저장한 날짜는 어디에 있나요?", "이 기기의 브라우저에만 있어요. 인터넷 기록을 지우면 함께 사라지니, 중요한 날은 '캘린더에 넣기'로 휴대폰 달력에도 넣어 두세요."],
  ["블로그에 붙일 수 있나요?", "네. 날짜를 고르고 '블로그에 붙이기'를 열면 iframe 코드가 나와요. 남은 날은 보는 날에 맞춰 자동으로 바뀌어요."],
  ["예전에 적은 메모는요?", "같은 기기, 같은 브라우저라면 아래 '메모' 칸에 그대로 있어요."],
];
const css = `<style>
.k #toast{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:50;width:max-content;max-width:calc(100vw - 32px);margin:0;padding:12px 18px;border-radius:10px;background:var(--ink);color:var(--paper);font-size:16px}.k #toast:empty{display:none}
.pad{position:relative;height:330px;max-width:330px;margin:8px auto 0;width:100%}.sheet{position:absolute;inset:14px 0 0;background:#fff;border:2px solid var(--ink);border-radius:4px 4px 10px 10px;text-align:center;padding:26px 14px 12px;overflow:hidden}.pad::before{content:"";position:absolute;z-index:3;top:0;left:-6px;right:-6px;height:30px;background:var(--coral);border:2px solid var(--ink);border-radius:6px}.pad::after{content:"";position:absolute;inset:22px 5px -7px;background:#efe6cc;border:2px solid var(--ink);border-radius:4px 4px 12px 12px;z-index:-1}
.k .pad{isolation:isolate;justify-self:center}.sheet .d{font:800 104px/1 var(--font-latin);margin:14px 0 2px;letter-spacing:-.03em}.sheet.red .d{color:#d93622}.sheet.blue .d{color:#17699a}.sheet .n{font:400 25px/1.2 var(--font-play);margin:10px 0 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sheet .c{font:800 34px/1.1 var(--font-latin);margin:2px 0}
.top{z-index:2;transform-origin:50% 0}.tear{animation:tear .75s cubic-bezier(.5,.1,.8,.6) forwards;pointer-events:none}@keyframes tear{25%{transform:rotate(-4deg) translateY(6px)}to{transform:rotate(26deg) translate(150px,520px);opacity:0}}
.list{list-style:none;margin:0;padding:0}.list li{display:grid;grid-template-columns:1fr auto auto;align-items:center;gap:8px;border-bottom:1px solid var(--line)}.list .pick{border:0;background:none;text-align:left;min-height:54px;padding:6px 0;font:400 17px/1.3 var(--font-play);color:var(--ink);cursor:pointer}.list .pick small{display:block;font:400 14px var(--font-body);color:var(--muted-on-paper)}.list b{font:800 20px var(--font-latin)}.list li.on{background:var(--sun);border-radius:8px;padding:0 0 0 10px}.del{min-width:44px;min-height:44px;border:0;background:none;color:#8f1f10;font-size:15px;cursor:pointer}
.pre{display:flex;gap:8px;overflow-x:auto;padding-bottom:6px}.pre .btn{flex:none;min-height:44px;font-size:16px;padding:6px 14px}
textarea.code{font-size:14px!important;font-family:ui-monospace,monospace!important}
</style>`;
const body = `<h1>디데이 계산기</h1>
<div class="cols"><div class="stack">
  <form class="panel stack" id="f"><fieldset><legend class="sr">세는 방법</legend><div class="seg"><label><input type="radio" name="mode" value="to" checked><span>그날까지 며칠</span></label><label><input type="radio" name="mode" value="from"><span>그날부터 며칠째</span></label></div></fieldset>
    <div class="two"><div class="f"><label for="d">날짜</label><input type="date" id="d" min="1900-01-01" max="2999-12-31" required></div><div class="f"><label for="t">이름</label><input id="t" maxlength="20" placeholder="제주도 여행"></div></div>
    <div class="pre" id="pre" role="group" aria-label="자주 찾는 날"></div>
    <button class="btn main wide">내 달력에 저장</button></form>
  <div class="dark" aria-live="polite"><p style="margin:0" id="o1"></p><p class="big" id="o2"></p><p style="margin:0" id="o3"></p></div>
</div><div class="stack">
  <div class="pad" id="pad"></div><button class="btn wide" type="button" id="tear">오늘 종이 뜯기</button><p class="hint" id="torn" style="text-align:center;margin:0"></p>
  <div class="row"><button class="btn" type="button" id="share">디데이 보내기</button><button class="btn" type="button" id="ics">캘린더에 넣기</button></div>
</div></div>
<section><h2>내 디데이</h2><ul class="list" id="list"></ul></section>
<section id="annis"><h2>다가오는 기념일</h2><div class="scroll"><table><thead><tr><th>기념일</th><th>날짜</th><th>남은 날</th></tr></thead><tbody id="ann"></tbody></table></div><p class="hint" id="annh"></p></section>
${AD}
<section><h2>며칠 뒤는 언제일까?</h2><div class="panel"><div class="two"><div class="f"><label for="nb">시작일</label><input type="date" id="nb" min="1900-01-01" max="2999-12-31"></div><div class="f"><label for="nn">며칠</label><div class="in"><input id="nn" inputmode="numeric" value="100"><span class="u">일</span></div></div></div><div class="seg" style="margin-top:14px"><label><input type="radio" name="nd" value="1" checked><span>뒤</span></label><label><input type="radio" name="nd" value="-1"><span>전</span></label></div><p class="big" id="no" style="font-size:clamp(24px,6.5vw,34px);margin-top:16px" aria-live="polite"></p><p class="hint" id="nh"></p></div></section>
<section><h2>메모</h2><form class="f" id="mf"><label for="mt">잊지 않을 말 한 줄</label><textarea id="mt" rows="2" maxlength="300" placeholder="그날까지 매일 30분만"></textarea><button class="btn" style="margin-top:10px">메모 남기기</button></form><ul class="list" id="memos" style="margin-top:14px"></ul></section>
<section><details><summary style="min-height:44px;cursor:pointer;font:400 19px var(--font-play)">블로그에 붙이기</summary><div class="f" style="margin-top:12px"><label for="code">지금 보고 있는 디데이 코드</label><textarea id="code" class="code" rows="4" readonly></textarea><button class="btn" type="button" id="cc" style="margin-top:10px">코드 복사</button></div></details></section>
<section class="prose src"><h2>날짜 기준</h2><p>2027년 설날은 2월 7일, 추석은 9월 15일이에요 (<a href="https://astro.kasi.re.kr/kor/life/post/calendarData?search_year=2027" target="_blank" rel="noopener">한국천문연구원 2027년 월력요항</a>). 2028학년도 수능은 2027년 11월 18일로 안내됐어요 (<a href="https://www.korea.kr/news/policyNewsView.do?newsId=148942032" target="_blank" rel="noopener">교육부 발표</a>). 시험 날짜는 바뀔 수 있으니 공고를 다시 확인해 주세요. 남은 날은 이 기기의 날짜를 기준으로 세요.</p></section>
${faqList(faq)}
${nextList([["birth", "만 나이 계산기", "가족 생일표도 만들 수 있어요"], ["datecalc", "날짜 계산기", "두 날짜 사이가 며칠인지 세요"], ["todo", "할 일 목록", "그날까지 할 일을 적어 둬요"]])}`;
const script = `<script type="module">
import{$,$$,el,share,copy,store,toast,today,calm}from"${ver("/assets/kit/kit.js")}";
const DAY=864e5,WD="일월화수목금토",P=s=>{const m=/^(\\d{4})-(\\d\\d)-(\\d\\d)$/.exec(s||"");if(!m)return null;const t=new Date(Date.UTC(+m[1],m[2]-1,+m[3]));return iso(t)===s?t:null},iso=d=>d.toISOString().slice(0,10),ko=(d,y=true)=>(y?d.getUTCFullYear()+"년 ":"")+(d.getUTCMonth()+1)+"월 "+d.getUTCDate()+"일 "+WD[d.getUTCDay()]+"요일",add=(d,n)=>new Date(+d+n*DAY),diff=(a,b)=>Math.round((b-a)/DAY);
let now=P(today()),mode="to",sel=null;
const label=(d,m,t=now)=>{const n=diff(t,d);return m==="to"?(n?n>0?"D-"+n:"D+"+-n:"D-Day"):n<=0?(1-n).toLocaleString()+"일째":"시작 "+n+"일 전"};
const addY=(d,n)=>{const y=d.getUTCFullYear()+n,l=new Date(Date.UTC(y,d.getUTCMonth()+1,0)).getUTCDate();return new Date(Date.UTC(y,d.getUTCMonth(),Math.min(l,d.getUTCDate())))};
window.__day={label:(a,b,m)=>label(P(a),m,P(b)),nth:(a,n)=>iso(add(P(a),n-1)),addY:(a,n)=>iso(addY(P(a),n))};
let L=store.get("ff_ddays",[]);if(!Array.isArray(L))L=[];L=L.filter(x=>x&&P(x.d)).map(x=>({id:String(x.id),t:String(x.t||"").slice(0,20),d:x.d,m:x.m==="from"?"from":"to"}));
const cur=()=>{const d=P($("#d").value);return d?{d,t:$("#t").value.trim()||(mode==="to"?"그날":"시작한 날"),m:mode}:null};
function sheet(day,c,cls=""){const w=day.getUTCDay();return el("div",{class:"sheet "+cls+(w===0?" red":w===6?" blue":"")},el("div",{style:{fontSize:"18px"}},day.getUTCFullYear()+"년 "+(day.getUTCMonth()+1)+"월"),el("div",{class:"d"},day.getUTCDate()),el("div",{},WD[w]+"요일"),el("p",{class:"n"},c.t),el("p",{class:"c"},label(c.d,c.m,day)))}
function pad(){const c=cur()||{d:now,t:"오늘",m:"to"},T=store.get("ff_day_tear",{n:0,last:""}),done=T.last===iso(now);$("#pad").replaceChildren(sheet(now,c),...(done?[]:[sheet(add(now,-1),c,"top")]));$("#tear").hidden=done;$("#torn").textContent=done?"오늘 종이를 뜯었어요. 지금까지 "+T.n+"장. 내일 또 한 장 있어요.":T.n?"지금까지 "+T.n+"장 뜯었어요.":"위에 있는 건 어제 종이예요."}
$("#tear").onclick=()=>{const T=store.get("ff_day_tear",{n:0,last:""});store.set("ff_day_tear",{n:(+T.n||0)+1,last:iso(now)});const s=$("#pad .top");s?.classList.add("tear");$("#tear").hidden=true;setTimeout(pad,calm?0:760)};
function draw(){const c=cur();if(!c){$("#o1").textContent="날짜를 골라 주세요";$("#o2").textContent="-";$("#o3").textContent="";pad();$("#annis").hidden=true;return}
 const n=diff(now,c.d);$("#o1").textContent=c.t;$("#o2").textContent=label(c.d,c.m);const a=Math.abs(n);$("#o3").textContent=ko(c.d)+(c.m==="to"?n>0?"까지 "+n.toLocaleString()+"일 ("+(a>=7?Math.floor(a/7)+"주 "+(a%7?a%7+"일, ":""):"")+"주말 "+wk(now,c.d)+"일) 남았어요.":n?"에서 "+a.toLocaleString()+"일 지났어요.":", 바로 오늘이에요!":n<=0?"을 1일로 세었어요.":"에 시작해요.");
 const from=c.m==="from"?c.d:null;$("#annis").hidden=!from;if(from){const A=[...[50,100,200,300,500,700,1000,1500,2000,3000,5000,10000].map(k=>[k.toLocaleString()+"일",add(from,k-1)]),...Array.from({length:60},(_,i)=>[(i+1)+"주년",addY(from,i+1)])].sort((x,y)=>x[1]-y[1]).filter(x=>x[1]>=now).slice(0,8);$("#ann").replaceChildren(...A.map(([k,d])=>el("tr",{},el("td",{},k),el("td",{},ko(d)),el("td",{},diff(now,d)?"D-"+diff(now,d).toLocaleString():"오늘!"))));$("#annh").textContent="시작한 날을 1일로 세었어요."}
 $("#code").value='<iframe src="https://funnyfunny.cloud/tools/day/embed.html?date='+iso(c.d)+"&title="+encodeURIComponent(c.t)+"&mode="+c.m+'" width="300" height="150" style="border:0" title="디데이"></iframe>';pad();list()}
function wk(a,b){let k=0;const n=diff(a,b),f=Math.floor(n/7);k=f*2;for(let i=f*7+1;i<=n;i++){const w=add(a,i).getUTCDay();if(w===0||w===6)k++}return k}
window.__wk=(a,b)=>wk(P(a),P(b));
function list(){store.set("ff_ddays",L);const c=cur(),A=L.map(x=>({x,n:diff(now,P(x.d))})).sort((a,b)=>(a.x.m==="from")-(b.x.m==="from")||(a.n<0)-(b.n<0)||a.n-b.n);
 $("#list").replaceChildren(...(A.length?A.map(({x})=>el("li",{class:c&&iso(c.d)===x.d&&c.m===x.m&&c.t===x.t?"on":null},el("button",{class:"pick",type:"button",onclick(){set(x);$("#o1").scrollIntoView({block:"center"})}},x.t,el("small",{},ko(P(x.d)))),el("b",{},label(P(x.d),x.m)),el("button",{class:"del",type:"button","aria-label":x.t+" 지우기",onclick(){L=L.filter(z=>z!==x);list()}},"삭제"))):[el("li",{},el("span",{class:"hint",style:"padding:12px 0"},"저장한 날이 아직 없어요. 위에서 날짜를 고르고 저장해 보세요."))]))}
function set(x){mode=x.m;$('[name=mode][value="'+mode+'"]').checked=true;$("#d").value=x.d;$("#t").value=x.t;draw()}
$$("[name=mode]").forEach(r=>r.onchange=()=>{mode=r.value;draw()});$("#d").oninput=draw;$("#t").oninput=draw;
$("#f").onsubmit=e=>{e.preventDefault();const c=cur();if(!c)return toast("날짜를 골라 주세요.");if(L.some(x=>x.d===iso(c.d)&&x.t===c.t&&x.m===c.m))return toast("이미 저장한 날이에요.");if(L.length>=60)return toast("60개까지 저장할 수 있어요.");L.push({id:String(Date.now()),t:c.t,d:iso(c.d),m:c.m});list();toast("내 디데이에 저장했어요.")};
const y=now.getUTCFullYear(),nx=(m,d)=>{let t=new Date(Date.UTC(y,m-1,d));if(t<now)t=new Date(Date.UTC(y+1,m-1,d));return iso(t)};
$("#pre").replaceChildren(...[["크리스마스",nx(12,25)],["새해",nx(1,1)],["설날","2027-02-07"],["추석","2027-09-15"],["수능","2027-11-18"]].filter(x=>P(x[1])>=now).sort((a,b)=>a[1]<b[1]?-1:1).map(([t,d])=>el("button",{class:"btn",type:"button",onclick(){set({t,d,m:"to"})}},t)));
$("#share").onclick=()=>{const c=cur();if(!c)return toast("날짜를 골라 주세요.");share(c.t+" "+label(c.d,c.m),location.origin+location.pathname+"#d="+iso(c.d)+"&m="+c.m+"&t="+encodeURIComponent(c.t))};
$("#ics").onclick=()=>{const c=cur();if(!c)return toast("날짜를 골라 주세요.");const q=s=>s.replace(/[\\\\;,]/g,"\\\\$&").replace(/\\n/g," "),f=d=>iso(d).replace(/-/g,""),b=new Blob([["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//funnyfunny.cloud//dday//KO","BEGIN:VEVENT","UID:"+Date.now()+"@funnyfunny.cloud","DTSTAMP:"+new Date().toISOString().replace(/[-:]|\\.\\d{3}/g,""),"DTSTART;VALUE=DATE:"+f(c.d),"DTEND;VALUE=DATE:"+f(add(c.d,1)),"SUMMARY:"+q(c.t),"BEGIN:VALARM","TRIGGER:-P1D","ACTION:DISPLAY","DESCRIPTION:"+q(c.t),"END:VALARM","END:VEVENT","END:VCALENDAR"].join("\\r\\n")],{type:"text/calendar"}),a=el("a",{href:URL.createObjectURL(b),download:"dday.ics"});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3);toast("캘린더 파일을 만들었어요. 하루 전에 알려 드려요.")};
$("#cc").onclick=()=>copy($("#code").value,"코드를 복사했어요.");
function nth(){const b=P($("#nb").value),n=Math.min(1e5,+$("#nn").value.replace(/\\D/g,"")||0),s=+$("[name=nd]:checked").value;if(!b){$("#no").textContent="시작일을 골라 주세요";$("#nh").textContent="";return}$("#no").textContent=ko(add(b,n*s));$("#nh").textContent=s>0&&n>0?"시작일을 1일로 세는 기념일 "+n.toLocaleString()+"일은 하루 앞선 "+ko(add(b,n-1),false)+"이에요.":""}
$("#nb").value=iso(now);$("#nb").oninput=$("#nn").oninput=nth;$$("[name=nd]").forEach(x=>x.onchange=nth);nth();
// 예전 앱과 같은 열쇠, 같은 모양으로 메모를 읽고 쓴다
const getM=()=>{const m=store.get("ddayMemos",[]);return Array.isArray(m)?m:[]};
function memos(){const m=getM().slice().sort((a,b)=>new Date(b.date)-new Date(a.date));$("#memos").replaceChildren(...m.map(x=>el("li",{style:"grid-template-columns:1fr auto"},el("span",{style:"padding:10px 0;white-space:pre-wrap"},String(x.text||""),el("small",{class:"hint"},String(x.dateString||"")||(isNaN(new Date(x.date))?"":new Date(x.date).toLocaleDateString("ko-KR")))),el("button",{class:"del",type:"button","aria-label":"메모 지우기",onclick(){if(confirm("이 메모를 지울까요?")){store.set("ddayMemos",getM().filter(z=>z.id!==x.id));memos()}}},"삭제"))))}
$("#mf").onsubmit=e=>{e.preventDefault();const t=$("#mt").value.trim();if(!t)return;const m=getM();m.push({id:String(Date.now()),text:t,date:new Date().toISOString(),dateString:new Date().toLocaleDateString("ko-KR",{year:"numeric",month:"long",day:"numeric"})});if(store.set("ddayMemos",m)){$("#mt").value="";memos();toast("메모를 남겼어요.")}else toast("이 브라우저에는 저장할 수 없어요.")};memos();
const h=new URLSearchParams(location.hash.slice(1));if(P(h.get("d")))set({d:h.get("d"),t:(h.get("t")||"").slice(0,20),m:h.get("m")==="from"?"from":"to"});else if(L.length){const u=L.filter(x=>x.m==="to"&&P(x.d)>=now).sort((a,b)=>a.d<b.d?-1:1)[0]||L[0];set(u)}else set({t:"새해",d:nx(1,1),m:"to"});
document.addEventListener("visibilitychange",()=>{const t=P(today());if(!document.hidden&&+t!==+now){now=t;draw()}});
</script>`;
write("day", page({ slug: "day", title: "디데이 계산기, 날짜 계산과 기념일 100일 200일", name: "디데이 계산기", desc: "수능, 여행, 생일까지 며칠 남았는지 계산하고 매일 한 장씩 뜯는 달력으로 모아 보세요. 사귄 지 며칠째인지, 100일과 1주년이 언제인지, 며칠 뒤 날짜도 바로 나와요.", faq, head: css, body, script }));
// 블로그에 붙이는 작은 화면. 옛 widget.html은 그대로 둔다.
fs.writeFileSync(path.join(ROOT, "public/tools/day/embed.html"), `<!DOCTYPE html>
<html lang="ko" data-ff-renewed="1"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>디데이 | FunnyFunny Cloud</title>
<style>body{margin:0;height:100vh;box-sizing:border-box;display:grid;place-content:center;text-align:center;background:#fff6de;color:#0e2230;border:2px solid #0e2230;border-radius:12px;font:16px/1.4 "Apple SD Gothic Neo","Malgun Gothic",sans-serif;overflow:hidden;padding:8px}b{display:block;font-size:38px;line-height:1.15}a{color:inherit;text-decoration:none}small{font-size:14px;color:#4f4638}</style></head>
<body><a href="https://funnyfunny.cloud/tools/day/" target="_blank" rel="noopener"><span id="t"></span><b id="n"></b><small id="d"></small></a>
<script>const q=new URLSearchParams(location.search),m=/^(\\d{4})-(\\d\\d)-(\\d\\d)$/.exec(q.get("date")||""),$=i=>document.getElementById(i);if(!m)$("t").textContent="날짜를 넣어 주세요";else{const n=new Date(),d=Math.round((Date.UTC(m[1],m[2]-1,m[3])-Date.UTC(n.getFullYear(),n.getMonth(),n.getDate()))/864e5);$("t").textContent=(q.get("title")||"디데이").slice(0,20);$("n").textContent=q.get("mode")==="from"&&d<=0?1-d+"일째":d?d>0?"D-"+d:"D+"+-d:"D-Day";$("d").textContent=m[1]+"."+m[2]+"."+m[3]}</script></body></html>
`);
