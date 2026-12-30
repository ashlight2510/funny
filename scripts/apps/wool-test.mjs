// 레벨 검증. node scripts/apps/wool-test.mjs [레벨번호]: 정답이 있는지, 탭 타이밍과 무관한지, 봇 승률
import fs from'fs';
const src=fs.readFileSync(new URL('./src/wool.html',import.meta.url),'utf8').match(/\/\*LOGIC[\s\S]*?\/\*END\*\//)[0];
const G=new Function(src+';return{LEVELS,make,pick,isOpen,canPick,settle,won,stuck,nextCell,step,picOf}')();
const only=process.argv[2];
G.LEVELS.forEach((L,lv)=>{if(only&&+only!==lv+1)return;const t0=Date.now(),N=G.make(lv).total,gen=Date.now()-t0,pic=G.picOf(lv);
 const at=(S,o)=>S.tray.findIndex(s=>s&&s.id===o);
 for(let k=0;k<100;k++){const S=G.make(lv);for(let o=0;o<N;){if(k)for(let j=Math.random()*60|0;j--;)G.step(S);else G.settle(S);
   const i=at(S,o);if(i<0||!G.isOpen(S.tray,i))throw Error(`L${lv+1}: ${o} not open`);if(G.pick(S,i).length)o=S.n;else if(!G.step(S).length)throw Error(`L${lv+1}: stall at ${o}`)}
  G.settle(S);if(!G.won(S)||S.done!==N||S.tray.some(c=>c&&!c.cave))throw Error(`L${lv+1}: unsolved`)}
 const bot=smart=>{let w=0;const M=60;for(let k=0;k<M;k++){const S=G.make(lv);while(!G.won(S)&&!G.stuck(S)){let o=S.tray.map((_,i)=>i).filter(i=>G.canPick(S,i));if(smart){const g=o.filter(i=>G.nextCell(pic,S.ph,S.tray[i].c,0)>=0);if(g.length)o=g}G.pick(S,o[Math.random()*o.length|0]);G.settle(S)}w+=G.won(S)}return Math.round(w/M*100)+'%'};
 // 한 수 앞을 보고 슬롯이 가장 적게 남는 수를 고르는 봇
 const careful=()=>{let w=0;const M=150;for(let k=0;k<M;k++){let S=G.make(lv);while(!G.won(S)&&!G.stuck(S)){const J=JSON.stringify(S);let best=null,b=1e9;S.tray.forEach((_,i)=>{if(!G.canPick(S,i))return;const Z=JSON.parse(J);G.pick(Z,i);G.settle(Z);const u=Z.slots.filter(Boolean).length+Math.random()*.9;if(u<b){b=u;best=Z}});S=best}w+=G.won(S)}return Math.round(w/M*100)+'%'};
 console.log(lv+1,L.name,'| 실패',N,'| 색',new Set(pic).size,'| 동굴',L.caves.length,'얼음',L.ice,'묶음',L.link,'| 생성',gen+'ms','| 무작위',bot(0),'| 풀리는 색만',bot(1),'| 한 수 앞',careful())});
