/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";

const fix=(v,n=2)=>{ const r=Number(v.toFixed(n)); return (r===0?0:r).toString().replace("-","−"); };
const says=t=>`<p>${t}</p>`, GAP=`<div style="height:9px"></div>`;
// 화면에서 오른쪽으로 u, 위로 v만큼 간 바닥 자리
const at=(u,v)=>[u/(2*C)-v,-u/(2*C)-v];
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const tag=(id,x,y,z,text,o={})=>({id,x,y,z,dy:-26,text,...o});
const disc=(id,x,y,r,z=0,h=8,tone="",o={})=>({id,x:x-r,y:y-r,z,w:2*r,d:2*r,h,tone,...CYL,...o});
// 앞을 보고 선 동그라미 (막의 단면에 써요)
const ball=(id,x,z,r,tone="",y=0,d=14)=>({id,x:x-r,y,z:z-r,w:2*r,d,h:2*r,tone,...WHEEL});
// 큰 수를 우리말로: 12억 3400만
function num(v){
  if(v<1) return v<.01?"0.01 미만":fix(v,2); if(v<1e4) return Math.round(v).toLocaleString("en-US");
  const r=x=>x<10?fix(x,1):Math.round(x).toLocaleString("en-US"); return v<9.995e7?r(v/1e4)+"만":v<9.995e11?r(v/1e8)+"억":r(v/1e12)+"조";
}

/* ───── 유전자 글자 ───── */
const PAIR={A:"T",T:"A",G:"C",C:"G"}, RNA={A:"U",T:"A",G:"C",C:"G"}, BOND={A:2,T:2,G:3,C:3};
const LET="UCAG", TABLE="FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG";
const AA={F:"페닐알라닌",L:"류신",S:"세린",Y:"타이로신",C:"시스테인",W:"트립토판",P:"프롤린",H:"히스티딘",Q:"글루타민",R:"아르지닌",I:"아이소류신",M:"메티오닌",T:"트레오닌",N:"아스파라진",K:"라이신",V:"발린",A:"알라닌",D:"아스파트산",E:"글루탐산",G:"글리신","*":"멈춤"};
const codon=c=>TABLE[LET.indexOf(c[0])*16+LET.indexOf(c[1])*4+LET.indexOf(c[2])];
// 글자 세 개씩 끊어 읽기. 멈춤이 나오면 거기서 끝나요.
function read(m){ const out=[]; for(let i=0;i+2<m.length;i+=3){ const a=codon(m.slice(i,i+3)); out.push(a); if(a==="*") break; } return out; }
const letter=(id,t,x,y,tone,w=44,o={})=>({id,x,y,z:0,w,d:w,h:12,top:t,ts:Math.min(22,w*.62),tone,...o});

/* ═════════ 1. 세포 속 공장 ═════════ */
const L1=(()=>{
  const arcP=(cx,cy,r,w,a,b,n=14)=>[...seq(n+1,i=>[r+w,a+(b-a)*i/n]),...seq(n+1,i=>[r,b-(b-a)*i/n])].map(([q,t])=>[cx+q*Math.cos(t),cy+q*Math.sin(t)]);
  const slab=(id,pt,z,t,tone)=>prism(id,pt,{axis:"z",z,t,tone});
  const N=[-80,-80], PARTS=[
    ["핵","설계도인 DNA를 지켜요. 필요한 부분만 베껴서 밖으로 내보내요.","설계도 보관"],
    ["리보솜","베낀 설계도를 읽으며 단백질을 조립해요. 소포체에 붙은 것도 있고, 떠다니는 것도 있어요.","단백질 조립"],
    ["소포체","핵을 둘러싼 얇은 막의 미로예요. 새 단백질을 접고 나르고, 지방도 만들어요.","접고 나르기"],
    ["골지체","납작한 주머니가 쌓여 있어요. 단백질을 다듬고 갈 곳을 정해 포장해요.","포장과 배송"],
    ["미토콘드리아","양분과 산소로 세포가 쓸 에너지를 만들어요. 안쪽 막이 구불구불 접혀 있어요.","에너지 만들기"]];
  const bean=(x,y,a,b)=>circleP(28).map(([u,v])=>[x+u*a,y+v*b]);
  function cell(tone={},lift=-1){
    const t=(i,d)=>i===lift?"sun":tone[i]??d, z=i=>i===lift?32:14, B=[disc("skin",0,0,236,0,12,"acc"),disc("inside",0,0,222,12,2,"")];
    B.push(disc("nuc",N[0],N[1],66,z(0),46,t(0,"dark")),disc("nucl",N[0]+12,N[1]-6,24,z(0)+46,6,t(0,"")));
    [84,104,124].forEach((r,i)=>B.push(slab("er"+i,arcP(N[0],N[1],r,11,-.25,1.8),z(2),24,t(2,""))));
    seq(6,i=>{ const a=-.1+i*.35, r=i%2?109.5:129.5; B.push(disc("rb"+i,N[0]+r*Math.cos(a),N[1]+r*Math.sin(a),6,z(2)+24+(lift===1?16:0),8,t(1,"dark")+" thin")); });
    [[130,-135],[160,-95],[-150,95],[-175,50]].forEach(([x,y],i)=>B.push(disc("rf"+i,x,y,6,z(1),8,t(1,"dark")+" thin")));
    [62,80,98].forEach((r,i)=>B.push(slab("gol"+i,arcP(52,52,r,11,.25,1.32),z(3),20,t(3,""))));
    [[-60,140],[120,-40]].forEach(([x,y],i)=>{ const a=i?58:92, b=i?92:52; B.push(slab("mit"+i,bean(x,y,a,b),z(4),18,t(4,"dark")),slab("min"+i,bean(x,y,a-18,b-18),z(4)+18,3,"thin"));
      seq(3,k=>{ const u=(k-1)*(i?18:20); B.push({id:`cr${i}_${k}`,x:i?x-13:x+u-3,y:i?y+u-3:y-10,z:z(4)+21,w:i?26:6,d:i?6:20,h:5,tone:t(4,"dark")+" thin"}); }); });
    return B;
  }
  const SPOT=[[N[0],N[1],72],[N[0]+95,N[1]+95,60],[N[0]+120,N[1]+65,60],[115,115,56],[-60,140,56]];
  // 단백질이 지나는 길
  const PATH=[[-80,-80,66],[-5,-40,62],[16,16,52],[104,104,48],[141,141,26],[196,196,20]], WHERE=["핵","리보솜","소포체","골지체","작은 주머니","세포 밖"];
  const SAY=["핵 안에서 DNA의 한 부분을 mRNA로 베껴요.","리보솜이 mRNA를 읽으며 단백질을 조립해요.","소포체에서 단백질이 알맞은 모양으로 접혀요.","골지체가 다듬고 갈 곳을 정해요.","작은 주머니에 담겨 세포막으로 가요.","주머니가 막과 합쳐지며 단백질만 밖으로 나가요."];
  // 주머니는 세포막에 닿으면(4.6) 막과 합쳐져 사라져요
  const FUSE=4.6, where=t=>t>FUSE&&t<4.99?"세포막":WHERE[Math.floor(t+.001)], say=t=>SAY[t>FUSE?5:Math.floor(t+.001)], along=f=>f<=.6?f/.6*.11:.11+(f-.6)/.4*.89;
  // 막의 단면: 위가 세포 밖, 아래가 세포 안
  function membrane(gap,kind="acc"){
    const B=[]; seq(17,i=>{ const x=-216+i*27; if(Math.abs(x)<40) return; B.push(ball("ht"+i,x,150,11,"thin",-7),{id:"tt"+i,x:x-4,y:-5,z:113,w:8,d:10,h:25,tone:"thin"},{id:"tb"+i,x:x-4,y:-5,z:86,w:8,d:10,h:25,tone:"thin"},ball("hb"+i,x,74,11,"thin",-7)); });
    for(const s of [-1,1]) B.push({id:"gate"+s,x:s<0?-36:gap,y:-18,z:60,w:36-gap,d:36,h:104,tone:kind}); return B;
  }
  const sides=[tag("out",-268,10,232,"세포 밖",{dy:0,tone:"mute"}),tag("in",-268,10,28,"세포 안",{dy:0,tone:"mute"})], VM=[[-240,0,275],[240,30,0]];
  const passes=S=>S.kind===0||S.door, inside=S=>Math.round(16*S.c), KIND=["산소","포도당"];
  return {id:"factory",title:"세포 속 공장",sub:"눈에 안 보이는 작은 방 안에서 무슨 일이 벌어지는지 들여다봐요.",legend:"이해하기 쉽게 크기와 개수를 줄여 그린 그림이에요.",
    init:()=>({step:0,o:0,t:0,g:2,air:0,c:.125,kind:0,door:0,n:0}),enter:S=>Object.assign(S,{o:0,t:0,g:2,air:0,c:.125,kind:0,door:0,n:0}),
    changed:(S,k)=>{ if(k==="kind"||k==="door") S.c=.125; },
    acts:{go:(S,dt)=>{ if(S.t>=5) S.t=0; S.t=Math.min(5,S.t+dt*.7); return S.t<5; },
      flow:S=>{ if(!passes(S)) return false; S.c+=(.5-S.c)*.25; if(.5-S.c<.02){ S.c=.5; return false; } },
      pump:S=>{ S.n++; }, leak:S=>{ S.n=0; }},
    goals:[["세포 속 다섯 일꾼",0],["단백질이 지나는 길",1],["에너지 만들기",2],["저절로 퍼지기와 펌프",4]],
    hud:S=>{ const s=S.step; if(s===0) return [["살펴보는 곳",PARTS[S.o][0],1],["하는 일",PARTS[S.o][2]]]; if(s===1) return [["지금 있는 곳",where(S.t),1]]; if(s===2) return [["포도당",S.g+"개"],["만든 ATP","약 "+S.g*(S.air?2:30)+"개",1]];
      if(s===3) return [["세포 밖",16-inside(S)+"개"],["세포 안",inside(S)+"개",1]]; return [["쓴 ATP",S.n+"개"],["안쪽 나트륨",10-3*S.n+"개",1],["안쪽 칼륨",9+2*S.n+"개",1]]; },
    steps:[
      {n:"둘러보기",k:"관찰",h:"세포는 작은 공장이에요",
       b:`<p>우리 몸은 수십조 개의 <b>세포</b>로 이루어져 있어요. 세포를 납작하게 잘라 보면 저마다 할 일이 다른 일꾼들이 보여요.</p>`,
       c:S=>ctl(picks("누구를 살펴볼까요?","o",PARTS.map(p=>p[0]),S.o))+says(PARTS[S.o][1]),
       scene:S=>{ const p=SPOT[S.o]; return {B:cell({},S.o),L:[tag("sel",p[0],p[1],p[2]+14,PARTS[S.o][0],{tone:"sun"})]}; }},
      {n:"단백질의 길",k:"직접 해보기",h:"밖으로 나갈 단백질을 따라가요",
       b:`<p>침 속의 효소나 인슐린 같은 단백질은 세포 밖으로 나가야 해요. 핵에서 나온 쪽지(mRNA)를 리보솜이 읽어 단백질을 만들면, 단백질은 만들어지면서 소포체로 들어가요.</p>`,
       c:S=>ctl(range("지나온 길","t",S.t,0,5,.05,where(S.t),"핵","세포 밖")+GAP+playBtn("go","따라가기",16))+says(say(S.t)),
       scene:S=>{ const i=Math.min(4,Math.floor(S.t)), f=i===4?along(S.t-i):S.t-i, p=[0,1,2].map(k=>PATH[i][k]+(PATH[i+1][k]-PATH[i][k])*f), B=cell(), on=Math.floor(S.t+.001);
         const m=S.t<1?p:PATH[1], bag=on===3||on===4&&S.t<=FUSE; if(S.t<2) B.push({id:"mrna",x:m[0]-20,y:m[1]-6,z:m[2],w:40,d:12,h:7,tone:S.t<1?"sun":"thin"}); if(S.t>=1){ if(bag) B.push(disc("bag",p[0],p[1],14,p[2],8,"")); B.push(disc("prot",p[0],p[1],10,p[2]+(bag?8:on===1?7:0),12,"sun")); }
         return {B,W:[{p:PATH.slice(0,i+1).concat([p]),tone:"sun",over:1}],L:[tag("now",p[0],p[1],p[2]+20,S.t<1?"mRNA":"단백질",{tone:"sun"})],V:[[0,0,110]]}; }},
      {n:"에너지",k:"직접 해보기",h:"산소가 있으면 15배를 얻어요",
       b:`<p>세포는 <b>ATP</b>라는 작은 배터리를 써요. 포도당 1개를 쪼개면 미토콘드리아 밖에서 2개가 나와요. 산소가 있으면 미토콘드리아가 더 만들어 모두 약 30개가 돼요.</p>`,
       c:S=>ctl(range("포도당","g",S.g,1,5,1,S.g+"개","1개","5개")+GAP+picks("산소","air",["있음","없음"],S.air))+says(`${S.g} × ${S.air?2:30} = 약 <b>${S.g*(S.air?2:30)}개</b>예요.`),
       r:`책마다 30~32개, 예전 책은 36~38개라고도 적어요. 조건에 따라 달라지는 값이에요.`,
       legend:"육각형은 포도당, 노란 동전 하나는 ATP 2개예요.",
       scene:S=>{ const g=Math.round(S.g), B=[slab("mo",bean(-90,-95,290,150),0,40,S.air?"":"dark"),slab("mi",bean(-90,-95,250,112),40,4,"thin"),...seq(6,k=>({id:"c"+k,x:-188+k*36,y:k%2?-120:-135,z:44,w:8,d:66,h:12,tone:(S.air?"":"acc")+" thin"}))];
         seq(g,i=>{ const x=-190+i*76; B.push(prism("gl"+i,seq(6,k=>[x+20+17*Math.cos(k*Math.PI/3),172+17*Math.sin(k*Math.PI/3)]),{axis:"z",z:0,t:12,tone:"acc"})); seq(S.air?1:15,k=>B.push(disc(`a${i}_${k}`,x+20,104,20,k*9,7,"sun thin"))); });
         return {B,L:[tag("ml",-90,-95,60,S.air?"미토콘드리아는 쉬어요":"미토콘드리아",{tone:"mute"})],V:[[-150,104,140],[150,190,0]]}; }},
      {n:"퍼지기",k:"직접 해보기",h:"빽빽한 쪽에서 성긴 쪽으로",
       b:`<p>알갱이는 저마다 마구 움직이지만, 전체로는 빽빽한 쪽에서 성긴 쪽으로 퍼져요. 이것이 <b>확산</b>이에요. 산소는 막을 그냥 지나지만 포도당은 전용 문이 필요해요.</p>`,
       c:S=>ctl(picks("무엇이 지나가나요?","kind",KIND,S.kind)+GAP+picks("막에 있는 문","door",["닫힘","열림"],S.door)+GAP+playBtn("flow","시간 보내기",450))+says(!passes(S)?"포도당은 막을 거의 못 지나요. 문을 열어 보세요.":S.c===.5?"양쪽이 같아졌어요. 알갱이는 계속 오가지만, 오가는 수가 평균으로 같아요.":`안팎의 차이는 ${16-2*inside(S)}개예요.`),
       legend:"막을 세로로 자른 모습이에요. 알갱이는 16개만 그렸어요.",
       scene:S=>{ const n=inside(S), B=membrane(S.door?13:2); seq(16,i=>{ const k=i<n?0:1, c=i%8, r=i>>3, x=-196+c*56+(r?14:0), y=34; B.push(ball("m"+i,x,k?218+r*28:14+r*24,S.kind?10:7,S.kind?"dark":"acc",y)); }); return {B,L:[...sides,tag("door",0,0,166,S.door?"열린 문":"닫힌 문",{dy:-18,tone:"mute"})],V:VM}; }},
      {n:"펌프",k:"직접 해보기",h:"거꾸로 보내려면 힘이 들어요",
       b:`<p>나트륨은 밖에, 칼륨은 안에 많아야 해요. <b>펌프</b>는 ATP 1개를 써서 나트륨 3개를 내보내고 칼륨 2개를 들여와요. 저절로 퍼지는 방향과 반대예요.</p>`,
       c:S=>ctl((S.n<3?act("pump","ATP 1개 쓰기"):"")+act("leak","처음으로",1))+table(["","안","밖"],[["나트륨",`<b>${10-3*S.n}</b>`,14+3*S.n],["칼륨",`<b>${9+2*S.n}</b>`,7-2*S.n]]),
       r:`신경 세포는 이 차이를 이용해 신호를 보내요. 그래서 뇌는 에너지를 많이 써요.`,
       legend:"노란 알갱이는 나트륨, 어두운 알갱이는 칼륨이에요.",
       scene:S=>{ const B=membrane(8,"acc"), ni=10-3*S.n, ki=9+2*S.n; seq(24,i=>{ const on=i<ni, r=i<12?0:1; B.push(ball("na"+i,-204+(i%12)*36+r*14,(on?32:232)+r*20,8,"sun",34)); }); seq(16,i=>{ const on=i<ki; B.push(ball("k"+i,-198+i*26.5,on?10:208,8,"dark",34)); });
         seq(3,i=>{ if(i>=S.n) B.push(disc("atp"+i,150+i*34,90,14,0,10,"acc")); }); return {B,L:[...sides,tag("pm",0,0,166,"펌프",{dy:-18,tone:"mute"}),...(S.n<3?[tag("at",184,90,10,"ATP",{dy:34})]:[])],V:[...VM,[230,110,0]]}; }}
    ]};
})();

/* ═════════ 2. DNA 베껴 쓰기 ═════════ */
const L2=(()=>{
  const SEQS=["GATTACAG","GCGCATGC","ATATTAAT"], STEP=34.3*Math.PI/180;
  // 오른나사 이중 나선. 화면 좌표는 왼손 좌표라 y를 뒤집어야 오른쪽으로 감겨요.
  function helix(n,ph,R=60,dz=13,z0=8){
    const B=[], at=(t,r)=>[r*Math.cos(t),-r*Math.sin(t)], base="GATTACAGCATGC";
    for(let i=0;i<n;i++){ const t=ph+i*STEP, z=z0+i*dz, c=base[i%base.length];
      for(const s of [0,1]){ const a=t+s*Math.PI, [x,y]=at(a,R-4), m=[-Math.sin(a)*4.5,-Math.cos(a)*4.5], [x0,y0]=at(a,1), l=s?PAIR[c]:c; B.push(prism(`r${i}_${s}`,[[x0+m[0],y0+m[1]],[x+m[0],y+m[1]],[x-m[0],y-m[1]],[x0-m[0],y0-m[1]]],{axis:"z",z:z+2,t:6,tone:(l==="A"||l==="T"?"":"sun")+" thin"})); } }
    for(const s of [0,1]) for(let k=0;k<=(n-1)*3;k++){ const t=ph+k/3*STEP+s*Math.PI, [x,y]=at(t,R); B.push(disc(`b${s}_${k}`,x,y,9,z0+k/3*dz,10,(s?"dark":"acc")+" thin")); }
    return B;
  }
  const N=12, LAG=4, span=S=>Math.min(N,S.p), piece=S=>[0,1,2].map(j=>Math.max(0,Math.min(LAG,S.p-LAG*(j+1))));
  const ORI=[1,2,4,8], SIZE=249e6, SPEED=50, perDay=n=>2*SPEED*n*86400, copied=S=>Math.min(1,perDay(ORI[S.ori])*S.day/SIZE);
  const ERR=[["붙이기만",1e-5],["바로 고치기",1e-7],["한 번 더 살피기",1e-9]], errors=i=>12.8e9*ERR[i][1];
  const ENDS=(a,b)=>[a,b];
  const bonds=(x,y1,y2,k)=>seq(k,j=>({p:[[x+12+j*(k===2?20:10),y1,6],[x+12+j*(k===2?20:10),y2,6]],tone:"solid"}));
  const start=()=>({ph:0,sq:0,k:3,p:7,ori:0,day:5,e:0});
  return {id:"copy",title:"DNA 베껴 쓰기",sub:"두 가닥이 풀리고, 짝을 찾아 똑같은 두 벌이 되는 과정을 봐요.",legend:"두 가닥 사이 홈의 크기 차이는 줄여서 그렸어요.",
    init:()=>({step:0,...start()}),enter:S=>Object.assign(S,start()),acts:{spin:(S,dt)=>{ S.ph=(S.ph+dt*.8)%(2*Math.PI); }},
    goals:[["이중 나선과 짝",1],["반은 옛것, 반은 새것",2],["앞선 가닥과 뒤처진 가닥",3],["여러 곳에서 동시에 베끼기",4],["오류와 교정",5]],
    hud:S=>{ const s=S.step, q=SEQS[S.sq]; if(s===0) return [["한 바퀴","약 10.5쌍"],["폭","약 2 nm"]]; if(s===1) return [["수소 결합",[...q].reduce((a,c)=>a+BOND[c],0)+"개",1],["G와 C의 비율",fix([...q].filter(c=>"GC".includes(c)).length/q.length*100,0)+"%"]];
      if(s===2) return [["풀린 짝",S.k+" / 8"],["새로 붙은 글자",2*S.k+"개",1]]; if(s===3) return [["앞선 가닥",span(S)+" / 12"],["뒤처진 가닥",piece(S).reduce((a,b)=>a+b)+" / 12",1]]; if(s===4) return [["지난 시간",S.day+"일"],["베낀 양",fix(copied(S)*100,0)+"%",1]]; return [["살피는 단계",ERR[S.e][0]],["남는 오류","약 "+num(errors(S.e))+"개",1]]; },
    steps:[
      {n:"이중 나선",k:"관찰",h:"두 가닥이 꼬인 사다리예요",
       b:`<p>DNA는 두 가닥이 서로 감긴 <b>이중 나선</b>이에요. 바깥의 두 줄이 뼈대이고, 안쪽 계단이 유전 글자예요. 오른나사와 같은 방향으로 감겨 있어요.</p>`,
       c:()=>ctl(playBtn("spin","돌려 보기",16))+says("글자는 A, T, G, C 네 가지뿐이에요."),
       r:`사람 세포 하나에는 글자 짝이 약 64억 쌍 있어요. 한 쌍의 높이가 0.34 nm라 모두 이으면 2 m쯤 돼요.`,
       scene:S=>({B:helix(18,S.ph),V:[[-80,-80,245],[80,80,0]]})},
      {n:"짝",k:"직접 해보기",h:"A는 T와, G는 C와 짝이에요",
       b:`<p>사다리를 평평하게 폈어요. 한쪽 글자를 알면 맞은편도 바로 정해져요. A와 T는 약한 결합(<b>수소 결합</b>) 2개, G와 C는 3개로 붙어요.</p>`,
       c:S=>ctl(picks("한쪽 가닥","sq",SEQS,S.sq))+says(`맞은편은 <b>${[...SEQS[S.sq]].map(c=>PAIR[c]).join("")}</b>예요. 결합이 많을수록 떼어 내기 어려워요.`),
       legend:"끝에 적힌 5′와 3′은 가닥의 방향이에요. 두 가닥은 서로 반대예요.",
       scene:S=>{ const q=[...SEQS[S.sq]], B=[], W=[]; q.forEach((c,i)=>{ const x=-200+i*50; B.push(letter("a"+i,c,x,-66,"acc"),letter("b"+i,PAIR[c],x,22,"")); W.push(...bonds(x,-18,18,BOND[c])); });
         [["ea",-248,-66,"5′"],["eb",204,-66,"3′"],["ec",-248,22,"3′"],["ed",204,22,"5′"]].forEach(([id,x,y,t])=>B.push(letter(id,t,x,y,"ghost",40))); return {B,W}; }},
      {n:"갈라짐",k:"직접 해보기",h:"풀고, 짝을 새로 붙여요",
       b:`<p>효소가 두 가닥을 풀면 가닥마다 짝이 될 글자가 새로 붙어요. 그래서 새 DNA 두 벌은 모두 <b>반은 옛 가닥, 반은 새 가닥</b>이에요.</p>`,
       c:S=>ctl(range("풀린 정도","k",S.k,0,8,1,S.k+"쌍","시작","끝까지"))+says(S.k===8?"똑같은 두 벌이 됐어요.":S.k?"노란 글자가 새로 붙은 글자예요.":"아직 한 벌이에요."),
       legend:"노란색이 새 가닥이에요. 붙는 순서는 다음 단계에서 봐요.",
       scene:S=>{ const q=[...SEQS[0]], k=Math.round(S.k), B=[]; q.forEach((c,i)=>{ const x=-200+i*50, o=i<k; B.push(letter("a"+i,c,x,o?-132:-58,"acc"),letter("b"+i,PAIR[c],x,o?88:-8,"dark")); if(o) B.push(letter("na"+i,PAIR[c],x,-84,"sun"),letter("nb"+i,c,x,40,"sun")); }); return {B,L:k?[tag("one",-230,-84,12,"한 벌",{dy:0}),tag("two",-230,88,12,"또 한 벌",{dy:0})]:[],V:[[-260,-130,0],[220,130,0]]}; }},
      {n:"방향",k:"직접 해보기",h:"한쪽은 이어서, 한쪽은 조각조각",
       b:`<p>새 가닥은 <b>5′에서 3′ 방향</b>으로만 자라요. 풀리는 쪽으로 자라는 앞선 가닥은 쭉 이어지고, 반대로 자라는 뒤처진 가닥은 짧은 조각으로 만들어져요.</p>`,
       c:S=>ctl(range("진행","p",S.p,0,16,1,S.p+" / 16","시작","끝"))+says(S.p<5?"첫 조각이 자랄 자리가 열릴 때까지 기다리고 있어요.":S.p===16?"마지막에 <b>이음 효소</b>가 조각들을 하나로 이어요.":`조각 ${piece(S).filter(Boolean).length}개가 왼쪽으로 자랐어요. 이 조각을 오카자키 절편이라고 해요.`),
       legend:"화살표는 새 가닥이 자라는 방향이에요. 조각 길이는 크게 줄였어요.",
       scene:S=>{ const g=34, x0=-200, B=[], f=span(S), pc=piece(S), L=[], W=[]; seq(N,i=>{ const x=x0+i*g, o=i<f; B.push(letter("a"+i,"",x,o?-118:-54,"acc",30),letter("b"+i,"",x,o?84:-18,"dark",30)); if(o) B.push(letter("na"+i,"",x,-82,"sun",30)); const j=Math.floor(i/LAG), e=LAG*(j+1); if(i>=e-pc[j]&&i<e) B.push(letter("nb"+i,"",x,48,j%2?"":"sun",30)); });
         [["e1",-256,-118,"3′"],["e3",232,-118,"5′"],["e2",-256,84,"5′"],["e4",232,84,"3′"]].forEach(([id,x,y,t])=>{ const open=(x<0?f>0:f===N); B.push(letter(id,t,x,open?y:y<0?-54:-18,"ghost",34)); });
         if(f) W.push({p:[[x0,-32,4],[x0+f*g-4,-32,4]],tone:"solid",arrow:1}); pc.forEach((n,j)=>{ if(n) W.push({p:[[x0+LAG*(j+1)*g-6,24,8],[x0+(LAG*(j+1)-n)*g,24,8]],tone:"solid",arrow:1}); });
         return {B,W,L:[tag("ld",x0+60,-118,12,"앞선 가닥",{dy:-34}),tag("lg",x0+60,114,0,"뒤처진 가닥",{dy:30})],V:[[-250,-120,30],[250,130,0]]}; }},
      {n:"동시에",k:"직접 해보기",h:"한곳에서만 시작하면 29일",
       b:`<p>사람의 1번 염색체는 약 2억 4,900만 쌍이에요. 복제 기계가 1초에 50쌍쯤 베끼며 양쪽으로 달려도, 한곳에서 시작하면 약 29일이 걸려요.</p>`,
       c:S=>ctl(picks("시작하는 곳의 수","ori",ORI.map(n=>n+"곳"),S.ori)+GAP+range("지난 시간","day",S.day,0,30,1,S.day+"일","0일","30일"))+says(`다 베끼려면 <b>${fix(SIZE/perDay(ORI[S.ori]),1)}일</b>이 걸려요.`),
       r:`사람 세포는 염색체 전체에서 수만 곳을 나눠 시작해요. 그래서 8시간쯤이면 끝나요.`,
       legend:"노란 부분이 이미 베낀 곳이에요.",
       scene:S=>{ const n=ORI[S.ori], w=460/n, f=copied(S), B=[{id:"chr",x:-230,y:-20,z:0,w:460,d:40,h:16,tone:"acc"}], L=[]; seq(n,i=>{ if(!f) return; const c=-230+(i+.5)*w, l=Math.max(6,(w-(f<1?3:0))*f); B.push(prism("bub"+i,f>.97?[[c-l/2,-40],[c+l/2,-40],[c+l/2,40],[c-l/2,40]]:[[c-l/2,0],[c-l*.36,-32],[c,-42],[c+l*.36,-32],[c+l/2,0],[c+l*.36,32],[c,42],[c-l*.36,32]],{axis:"z",z:18,t:14,tone:"sun"})); }); return {B,L:[tag("pc",0,0,32,fix(f*100,0)+"%",{dy:-40}),tag("cl",-230,20,0,"1번 염색체",{dy:34,tone:"mute"})],V:[[-230,-60,0],[230,60,60]]}; }},
      {n:"교정",k:"직접 해보기",h:"틀린 글자는 떼어 내고 다시 써요",
       b:`<p>베끼는 효소는 10만 글자에 한 번쯤 틀려요. 하지만 바로 뒤로 돌아가 고치고, 나중에 다른 효소가 <b>한 번 더 살펴요</b>.</p>`,
       c:S=>ctl(picks("어디까지 살필까요?","e",ERR.map(e=>e[0]),S.e))+says(`새로 붙이는 128억 글자(64억 쌍의 두 가닥) × ${["10만","1천만","10억"][S.e]}분의 1 = 약 <b>${num(errors(S.e))}개</b>의 오류가 남아요.`),
       r:`그래도 남은 오류가 돌연변이예요. 대부분은 큰 영향이 없고, 가끔 병이나 새로운 특징이 돼요.`,
       legend:"대략의 값이에요. 기둥은 한 칸마다 10배를 뜻해요.",
       scene:S=>{ const q=[..."GATTAC"], B=[], W=[], L=[]; q.forEach((c,i)=>{ const x=-256+i*46, bad=i===3&&S.e===0; B.push(letter("a"+i,c,x,-40,"acc",42),letter("b"+i,bad?"G":PAIR[c],x,44,bad?"bad":i===3?"sun":"",42)); if(!bad) W.push(...bonds(x-1,6,40,BOND[c])); });
         ERR.forEach((e,i)=>{ const h=Math.max(6,Math.log10(errors(i))*30), b={id:"er"+i,x:112,y:-150+i*112,z:0,w:48,d:48,h,tone:i===S.e?"sun":"",grow:1}; B.push(b); L.push(above(b,"약 "+num(errors(i))+"개",{tone:i===S.e?"sun":"mute"})); }); return {B,W,L}; }}
    ]};
})();

/* ═════════ 3. 유전자가 단백질로 ═════════ */
const L3=(()=>{
  const TEMP="TACCGAATGTTTACT", MR=[...TEMP].map(c=>RNA[c]).join(""), CHAIN=read(MR);
  const BEFORE="CUGACUCCU", AFTER="GAGAAG", SIX=["GAG","GAA","GUG","UAG"], ORG="AUGGCUUACAAAGGUUGA";
  const EDIT=[["그대로",ORG],["1글자 빼기",ORG.slice(0,3)+ORG.slice(4)],["3글자 빼기",ORG.slice(0,3)+ORG.slice(6)],["1글자 넣기",ORG.slice(0,3)+"A"+ORG.slice(3)]];
  // 코돈마다 세 글자와 아미노산을 나란히 놓아요. mark: 강조할 글자 자리
  function sentence(m,{mark=[],ref=null,n=6,y=-40}={}){
    const aa=read(m), B=[], g=78, x0=-n*g/2; for(let i=0;i<m.length;i++){ const j=Math.floor(i/3); B.push(letter("n"+i,m[i],x0+j*g+(i%3)*24,y,mark.includes(i)?"sun":j<aa.length?"":"ghost",22)); }
    for(let j=0;j<n&&j*3+2<m.length;j++){ const a=aa[j], diff=ref&&a&&a!==ref[j]; B.push({id:"aa"+j,x:x0+j*g-1,y:y+46,z:0,w:73,d:46,h:a?18:4,top:a?AA[a]:"",ts:AA[a]?.length>4?13:15,tone:!a?"ghost":a==="*"?"bad":diff?"sun":"acc"}); } return B;
  }
  const start=()=>({n:5,a:0,b:2,c:3,r:1,m:0,e:0});
  const cod=S=>LET[S.a]+LET[S.b]+LET[S.c], six=S=>BEFORE+SIX[S.m]+AFTER;
  const kinds=S=>{ const r=read(EDIT[0][1]), q=read(EDIT[S.e][1]); return q.filter((a,i)=>a!==r[i]).length; };
  return {id:"protein",title:"유전자가 단백질로",sub:"DNA 글자를 베끼고, 세 글자씩 읽어 단백질을 조립해요.",legend:"실제 유전 암호표로 계산해요.",
    init:()=>({step:0,...start()}),enter:S=>Object.assign(S,start()),acts:{next:S=>{ S.r++; },again:S=>{ S.r=0; }},
    goals:[["DNA를 RNA로 베끼기",0],["세 글자가 아미노산 하나",1],["리보솜이 조립하는 순서",2],["한 글자 바뀜",3],["읽는 틀이 밀리면",4]],
    hud:S=>{ const s=S.step; if(s===0) return [["베낀 글자",S.n+" / 15"],["mRNA",S.n?MR.slice(0,S.n):"–",1]]; if(s===1) return [["코돈",cod(S)],["뜻",AA[codon(cod(S))],1]]; if(s===2) return [["읽은 코돈",S.r+" / 5"],["이어진 아미노산",Math.min(4,S.r)+"개",1]]; if(s===3) return [["여섯째 자리",SIX[S.m]],["뜻",AA[codon(SIX[S.m])],1]]; return [["글자 수",EDIT[S.e][1].length+"개"],["만들어진 아미노산",read(EDIT[S.e][1]).filter(a=>a!=="*").length+"개",1]]; },
    steps:[
      {n:"베끼기",k:"직접 해보기",h:"필요한 부분만 쪽지로 옮겨요",
       b:`<p>DNA 한 가닥에 짝을 맞춰 <b>mRNA</b>를 만들어요. 이 과정을 <b>전사</b>라고 해요. RNA에는 T가 없어서 A의 짝으로 <b>U</b>가 와요.</p>`,
       c:S=>ctl(range("베낀 글자","n",S.n,0,15,1,S.n+"개","시작","끝"))+says(S.n>=1?`방금 DNA의 ${TEMP[Math.round(S.n)-1]}를 보고 <b>${MR[Math.round(S.n)-1]}</b>를 붙였어요.`:"오른쪽으로 밀어 보세요."),
       legend:"위 줄은 DNA(3′에서 5′), 아래 줄은 mRNA(5′에서 3′)예요.",
       scene:S=>{ const g=31, n=Math.round(S.n), x=-232+Math.min(14,Math.max(0,n-1))*g; return {B:[{id:"pol",x:Math.max(-236,x-62),y:-96,z:0,w:130,d:40,h:36,tone:"dark",face:"전사 효소",fs:19},...[...TEMP].map((c,i)=>letter("t"+i,c,-232+i*g,-28,"acc",28)),...[...MR].slice(0,n).map((c,i)=>letter("m"+i,c,-232+i*g,12,c==="U"?"sun":"",28))],W:[],L:[tag("dn",-276,-6,6,"DNA",{dy:0,tone:"mute"}),...(n?[tag("rn",-232+n*g-16,52,0,"mRNA",{dy:22})]:[])],V:[[-260,-100,60],[230,60,0]]}; }},
      {n:"암호표",k:"직접 해보기",h:"세 글자가 한 단어예요",
       b:`<p>mRNA의 세 글자 묶음을 <b>코돈</b>이라고 해요. 64가지 코돈이 아미노산 20가지와 ‘멈춤’을 뜻해요. 글자를 골라 보세요.</p>`,
       c:S=>ctl(picks("첫째","a",[...LET],S.a)+GAP+picks("둘째","b",[...LET],S.b)+GAP+picks("셋째","c",[...LET],S.c))+says(`<b>${cod(S)}</b>는 ${AA[codon(cod(S))]}${codon(cod(S))==="*"?"이에요. 조립을 끝내라는 뜻이에요.":codon(cod(S))==="M"?"이에요. 조립을 시작하는 신호이기도 해요.":`을 뜻해요. 같은 뜻의 코돈이 모두 ${[...TABLE].filter(x=>x===codon(cod(S))).length}개예요.`}`),
       legend:"왼쪽은 앞의 두 글자, 오른쪽은 셋째 글자까지 정한 뜻이에요.",
       scene:S=>{ const B=[]; seq(4,i=>seq(4,j=>B.push({id:`c${i}${j}`,x:-240+j*56,y:-112+i*56,z:0,w:50,d:50,h:i===S.a&&j===S.b?20:8,top:LET[i]+LET[j],ts:20,tone:i===S.a&&j===S.b?"acc":""})));
         seq(4,k=>{ const c=LET[S.a]+LET[S.b]+LET[k]; B.push({id:"o"+k,x:26,y:-112+k*56,z:0,w:176,d:50,h:k===S.c?20:8,top:`${c} ${AA[codon(c)]}`,ts:18,tone:k===S.c?(codon(c)==="*"?"bad":"sun"):""}); }); return {B}; }},
      {n:"조립",k:"직접 해보기",h:"리보솜이 한 칸씩 읽어 가요",
       b:`<p>리보솜이 mRNA를 세 글자씩 읽으면, 그 코돈에 맞는 <b>tRNA</b>가 아미노산을 하나 가져와요. 이 과정을 <b>번역</b>이라고 해요.</p>`,
       c:S=>ctl((S.r<5?act("next","다음 코돈 읽기"):"")+act("again","처음으로",1))+says(S.r===0?"AUG를 찾으면 시작해요.":S.r===5?"UGA는 <b>멈춤</b>이에요. 완성된 사슬이 떨어져 나와 접혀요.":`${MR.slice(S.r*3-3,S.r*3)}를 읽고 <b>${AA[CHAIN[S.r-1]]}</b>을 이었어요.`),
       legend:"새 아미노산은 사슬의 맨 아래에 붙어요.",
       scene:S=>{ const r=S.r, at=Math.max(0,r-1), g=90, x0=-222, cx=x0+at*g+40, B=[...MR].map((c,i)=>letter("m"+i,c,x0+Math.floor(i/3)*g+(i%3)*27,70,r&&Math.floor(i/3)===r-1?"sun":"",25)), L=[];
         if(r){ B.push({id:"rib",x:cx-58,y:-40,z:0,w:116,d:60,h:54,tone:r===5?"":"dark",face:"리보솜",fs:20}); const k=Math.min(4,r); seq(k,i=>B.push({id:"am"+i,x:cx-52,y:-30,z:(r===5?70:56)+(k-1-i)*36,w:104,d:34,h:32,face:AA[CHAIN[i]],fs:17,tone:i===k-1&&r<5?"sun":"acc"})); }
         return {B,L,V:[[-230,-40,110],[240,100,0],[40,-30,200]]}; }},
      {n:"한 글자",k:"직접 해보기",h:"한 글자만 바뀌어도 달라져요",
       b:`<p>적혈구에 든 헤모글로빈 유전자의 일부예요. 노란 글자가 있는 코돈에서 한 글자만 바꿔 봐요. 뜻이 그대로일 때도, 크게 달라질 때도 있어요.</p>`,
       c:S=>ctl(picks("이 코돈을 바꾸면","m",SIX,S.m))+says(["원래 글자예요. 글루탐산을 뜻해요.","글자는 바뀌었지만 <b>뜻은 같아요</b>. 단백질이 그대로예요.","글루탐산이 <b>발린</b>으로 바뀌어요. 적혈구가 낫 모양이 되는 겸상 적혈구병의 원인이에요.","갑자기 <b>멈춤</b>이 나와서 단백질이 만들어지다 말아요."][S.m]),
       r:`사람은 같은 유전자를 둘씩 가져요. 이 병은 보통 둘 다 바뀌었을 때 뚜렷이 나타나요.`,
       legend:"완성된 베타 글로빈의 3~8번째 아미노산 자리예요.",
       scene:S=>({B:sentence(six(S),{mark:[0,1,2].filter(i=>S.m?SIX[S.m][i]!=="GAG"[i]:true).map(i=>9+i),ref:read(six({m:0}))}),V:[[-240,-60,60],[240,70,0]]})},
      {n:"밀림",k:"직접 해보기",h:"한 글자가 빠지면 모두 밀려요",
       b:`<p>리보솜은 띄어쓰기를 몰라요. 시작한 곳부터 무조건 세 글자씩 끊어요. 그래서 한 글자만 빠지거나 끼어들어도 <b>그 뒤의 묶음이 모두</b> 밀려서 뜻이 크게 달라져요.</p>`,
       c:S=>ctl(picks("넷째 글자 자리에서","e",EDIT.map(e=>e[0]),S.e))+says([`AUG에서 시작해 UGA에서 멈춰요.`,`뒤의 ${read(EDIT[S.e][1]).length-1}개 가운데 <b>${kinds(S)}개</b>가 달라졌어요. 이 구간의 멈춤도 사라졌어요.`,`세 글자가 통째로 빠지면 아미노산 <b>하나만</b> 없어지고, 뒤는 그대로예요.`,`뒤의 ${read(EDIT[S.e][1]).length-1}개 가운데 <b>${kinds(S)}개</b>가 달라졌어요. 이 구간의 멈춤도 사라졌어요.`][S.e]),
       legend:"노란 칸은 원래와 달라진 아미노산이에요.",
       scene:S=>{ const m=EDIT[S.e][1], ref=S.e===2?["M",...read(ORG).slice(2)]:read(ORG); return {B:sentence(m,{mark:S.e===3?[3]:[],ref}),V:[[-240,-60,60],[256,70,0]]}; }}
    ]};
})();

/* ═════════ 4. 세포가 둘로 ═════════ */
const L4=(()=>{
  const PH=[["G1기",11,"자라면서 할 일을 해요."],["S기",8,"DNA를 베껴 두 배로 만들어요."],["G2기",4,"베낀 것을 확인하고 준비해요."],["분열기",1,"둘로 나뉘어요."]], TOT=24;
  const phase=h=>{ let a=0; for(let i=0;i<4;i++){ a+=PH[i][1]; if(h<a) return i; } return 3; };
  const dna=h=>h<11?1:h<19?1+(h-11)/8:2;
  const ang=h=>(225+h/TOT*360)*Math.PI/180, RR=[104,150];
  const sector=(id,h0,h1,tone,z=0,t=12)=>{ const n=Math.max(2,Math.round((h1-h0)*2.5)); return prism(id,[...seq(n+1,i=>[RR[1],ang(h0+(h1-h0)*i/n)]),...seq(n+1,i=>[RR[0],ang(h1-(h1-h0)*i/n)])].map(([r,a])=>[r*Math.cos(a),r*Math.sin(a)]),{axis:"z",z,t,tone}); };
  const ring=now=>{ let a=0; return PH.map((p,i)=>{ const b=sector("ph"+i,a+.12,a+p[1]-.12,i===now?"sun":i===3?"dark":"",0,i===now?22:12); a+=p[1]; return b; }); };
  const onRing=(h,r=127)=>[r*Math.cos(ang(h)),r*Math.sin(ang(h))];
  // 염색분체 하나: 가운데가 side 쪽으로 튀어나온 굽은 막대
  const bar=(id,x,y,s,side,tone,z)=>{ const k=s*.42*side, w=5; return prism(id,[[x-k-w,y-s],[x-k+w,y-s],[x+w,y],[x-k+w,y+s],[x-k-w,y+s],[x-w,y]],{axis:"z",z,t:9,tone}); };
  const X=(id,x,y,s,tone,z=16)=>[bar(id+"L",x-6,y,s,1,tone,z),bar(id+"R",x+6,y,s,-1,tone,z)];
  const KIND=[["b1",27,"acc"],["b2",27,"sun"],["s1",16,"acc"],["s2",16,"sun"]];
  function mitosis(i){
    const B=[], W=[]; if(i<3) B.push(disc("cell",0,0,190,0,10,"")); else if(i===3) B.push({...disc("cell",0,0,190,0,10,""),x:-230,w:460,y:-170,d:340}); else B.push(disc("cell",-125,0,112,0,10,""),disc("cell2",125,0,112,0,10,""));
    const P0=[[-55,-50],[45,-60],[50,50],[-50,55]], P1=[[-70,-75],[62,-82],[72,62],[-62,78]], Y=[-108,-36,36,98];
    KIND.forEach(([id,s,t],k)=>{ if(i===0) B.push(...X(id,P0[k][0],P0[k][1],s*.8,t,18)); else if(i===1) B.push(...X(id,P1[k][0],P1[k][1],s,t)); else if(i===2) B.push(...X(id,0,Y[k],s,t)); else { const d=i===3?112:125, y=i===3?Y[k]*.8:Y[k]*.6, z=i===4?18:16, q=i===4?.8:1; B.push(bar(id+"L",-d,y,s*q,-1,t,z),bar(id+"R",d,y,s*q,1,t,z)); }
      if(i===2||i===3) for(const g of [-1,1]) W.push({p:[[g*(i===2?172:212),0,16],[i===2?g*8:g*112,Y[k]*(i===3?.8:1),16]],tone:"mute",over:1}); });
    if(i===0) B.push(disc("nuc",0,0,118,10,6,"dark")); if(i===4) for(const g of [-1,1]) B.push(disc("nuc"+(g<0?"":"2"),g*125,0,84,10,6,"dark"));
    return {B,W,V:[[-240,-170,0],[240,170,60],[-200,170,0]]};
  }
  function meiosis(i){
    const B=[], [b1,b2,s1,s2]=KIND; if(i===0){ B.push(disc("cell",0,0,175,0,10,"")); KIND.forEach(([id,s,t],k)=>B.push(...X(id,[-60,50,64,-52][k],[-60,-70,50,64][k],s,t))); }
    if(i===1){ B.push(disc("cell",0,0,175,0,10,"")); B.push(...X("b1",-26,-46,27,"acc"),...X("b2",26,-46,27,"sun"),...X("s1",26,50,16,"acc"),...X("s2",-26,50,16,"sun")); }
    if(i===2) for(const g of [-1,1]){ B.push(disc(g<0?"cell":"cell2",g*120,0,108,0,10,"")); const [p,q]=g<0?[b1,s2]:[b2,s1]; B.push(...X(p[0],g*120,-34,p[1],p[2]),...X(q[0],g*120,40,q[1],q[2])); }
    if(i===3) for(const g of [-1,1]) for(const v of [-1,1]){ const x=g*115, y=v*115, [p,q]=g<0?[b1,s2]:[b2,s1], r=v<0?"L":"R"; B.push(disc(`cell${g<0?(v<0?"":"3"):(v<0?"2":"4")}`,x,y,86,0,10,"")); B.push(bar(p[0]+r,x,y-26,p[1],v,p[2],16),bar(q[0]+r,x,y+34,q[1],v,q[2],16)); }
    return {B,V:[[-200,-200,0],[200,200,40],[-200,200,0],[200,-200,0]]};
  }
  const GATE=[11,22.6], cellsSide=n=>Math.cbrt(2**n)*.01; // mm, 세포 하나를 한 변 0.01 mm로 봄
  const start=s=>({h:s===4?1:14,m:0,e:0,g:3,red:1,d:20,hurt:1,ok:0,bad:s===4?1:0,cells:1,wait:0,lap:0,fixd:0,c:0});
  const reset=S=>Object.assign(S,{h:1,cells:1,bad:S.hurt,wait:0,lap:0,fixd:0});
  return {id:"divide",title:"세포가 둘로",sub:"설계도를 똑같이 나눠 갖는 방법과, 멈출 줄 모르면 생기는 일을 봐요.",legend:"염색체 4개짜리 세포로 줄여 그렸어요.",
    init:()=>({step:0,...start(0)}),enter:S=>Object.assign(S,start(S.step)),changed:(S,k)=>{ if(S.step===4) reset(S); },
    acts:{run:(S,dt)=>{ if(S.lap>=3) reset(S); if(S.wait>0){ S.wait-=dt; if(S.wait<=0){ S.bad=0; S.fixd=1; } return; } const a=S.h; S.h+=dt*7; if(S.bad&&!S.ok&&a<GATE[0]&&S.h>=GATE[0]){ S.h=GATE[0]; S.wait=1.4; return; } if(S.h>=TOT){ S.h-=TOT; S.cells*=2; S.bad*=2; S.lap++; if(S.lap>=3){ S.h=1; return false; } } }},
    goals:[["세포 주기와 DNA의 양",0],["체세포 분열의 단계",1],["감수 분열로 절반이 되기",3],["분열을 멈추는 검문소",4],["멈추지 않는 세포, 암",5]],
    hud:S=>{ const s=S.step; if(s===0) return [["시각",fix(S.h,1)+"시간"],["지금",PH[phase(S.h)][0],1],["DNA 양",fix(dna(S.h),1)+"배",1]]; if(s===1) return [["그림 세포",["4개","4개","4개","8개","4개씩"][S.m]],["사람이라면",["46개","46개","46개","92개","46개씩"][S.m],1]]; if(s===2) return [["세포",[1,1,2,4][S.e]+"개"],["사람이라면",["46개","46개","23개씩","23개씩"][S.e],1]];
      if(s===3) return [["세대",S.g+"번째"],["염색체",num(46*(S.red?2**S.g:1))+"개",1]]; if(s===4) return [["지금",S.wait>0?"멈추고 고치는 중":PH[phase(S.h)][0],S.wait>0],["세포",S.cells+"개"],["고장 난 세포",S.bad+"개",1]]; return [["분열 횟수",S.d+"번"],["세포 수",S.c?"1개":num(2**S.d)+"개",1]]; },
    steps:[
      {n:"세포 주기",k:"직접 해보기",h:"나뉘는 시간은 아주 짧아요",
       b:`<p>세포는 자라고, DNA를 베끼고, 확인한 뒤에야 나뉘어요. 이 한 바퀴를 <b>세포 주기</b>라고 해요. 하루 중 실제로 나뉘는 시간은 1시간쯤이에요.</p>`,
       c:S=>ctl(range("시각","h",S.h,0,24,.5,fix(S.h,1)+"시간","0","24"))+says(`<b>${PH[phase(S.h)][0]}</b>: ${PH[phase(S.h)][2]}`),
       r:`빨리 나뉘는 사람 세포의 예예요. 신경 세포처럼 거의 나뉘지 않는 세포도 있어요.`,
       legend:"시계 방향으로 돌아요. 가운데 기둥이 DNA의 양이에요.",
       scene:S=>{ const p=onRing(Math.min(S.h,23.99)), i=phase(S.h); return {B:[...ring(i),disc("dna",0,0,34,0,60*dna(S.h),"acc"),disc("now",p[0],p[1],12,22,14,"dark")],L:[tag("l0",36,36,0,"DNA "+fix(dna(S.h),1)+"배",{dy:12}),...PH.map((q,k)=>{ const m=onRing([5.5,15,21,23.5][k],196); return tag("lp"+k,m[0],m[1],0,q[0],{dy:0,tone:k===i?"sun":"mute"}); })]}; }},
      {n:"나누기",k:"직접 해보기",h:"베낀 것을 한 벌씩 나눠요",
       b:`<p>베낀 DNA는 X 모양의 <b>염색체</b>로 뭉쳐요. 가운데에 줄을 선 다음, 똑같은 두 짝이 양쪽으로 끌려가요. 그래서 두 세포가 같은 설계도를 가져요.</p>`,
       c:S=>ctl(picks("단계","m",["시작 전","전기","중기","후기","말기"],S.m))+says(["핵 안에 풀어져 있어요. 이미 베낀 뒤라 똑같은 짝이 붙어 있어요. 그림은 보기 쉽게 뭉쳐 그렸어요.","염색체가 굵게 뭉치고 핵막이 사라져요.","가운데에 한 줄로 서요.","짝이 떨어져 양쪽으로 가요. 잠깐 개수가 두 배가 돼요.","핵이 다시 생기고 세포가 둘로 나뉘어요."][S.m]),
       scene:S=>mitosis(S.m)},
      {n:"절반으로",k:"직접 해보기",h:"두 번 나뉘어 절반이 돼요",
       b:`<p>정자와 난자를 만들 때는 한 번 베끼고 <b>두 번</b> 나뉘어요. 이것이 감수 분열이에요. 장미색과 노란색은 부모에게서 하나씩 받은 짝이에요.</p>`,
       c:S=>ctl(picks("단계","e",["시작","짝 맞추기","1번째 분열","2번째 분열"],S.e))+says(["이미 베낀 상태예요.","같은 종류끼리 나란히 서요. 이때 일부를 서로 바꾸기도 해요.","<b>짝끼리</b> 갈라져서 종류마다 하나씩만 남아요. 개수가 절반이에요.","붙어 있던 두 줄이 갈라져 세포 네 개가 돼요. 난자 쪽은 하나만 크게 자라고 나머지는 작아요."][S.e]),
       r:`사람은 23쌍이 저마다 따로 나뉘어요. 조합만 2의 23제곱, 약 840만 가지예요.`,
       scene:S=>meiosis(S.e)},
      {n:"왜 절반일까",k:"직접 해보기",h:"절반이 아니면 자꾸 늘어나요",
       b:`<p>아기는 정자와 난자가 합쳐져 생겨요. 절반으로 줄이지 않고 합치면 세대마다 염색체가 <b>두 배</b>가 돼요.</p>`,
       c:S=>ctl(picks("정자와 난자의 염색체","red",["절반으로 줄임","부모와 같은 수"],S.red)+GAP+range("세대","g",S.g,0,5,1,S.g+"번째","지금","5번째"))+says(S.red?S.g?`46에 2를 ${S.g}번 곱하면 <b>${num(46*2**S.g)}개</b>. 이러면 사람이 제대로 자랄 수 없어요.`:"지금은 46개예요. 세대를 늘려 보세요.":"23 + 23 = <b>46개</b>. 몇 세대가 지나도 그대로예요."),
       legend:"기둥 높이가 염색체 수예요.",
       scene:S=>{ const g=Math.round(S.g), B=seq(g+1,i=>{ const n=46*(S.red?2**i:1); return {id:"g"+i,x:-210+i*74,y:-24,z:0,w:48,d:48,h:Math.max(6,n*.13),tone:i===g?"sun":"acc",grow:1,delay:i*50}; }), b=B.at(-1); return {B,L:[above(b,num(46*(S.red?2**g:1))+"개")],V:[[-220,0,0],[220,0,0],[160,0,200]]}; }},
      {n:"검문소",k:"직접 해보기",h:"이상이 있으면 멈춰 세워요",
       b:`<p>주기 중간에는 DNA가 멀쩡한지 확인하는 <b>검문소</b>가 있어요. 망가진 곳이 있으면 멈추고 고쳐요. 못 고치면 세포가 스스로 죽기도 해요.</p>`,
       c:S=>ctl(picks("DNA 손상","hurt",["없음","있음"],S.hurt)+GAP+picks("검문소","ok",["일함","고장"],S.ok)+GAP+playBtn("run","세 바퀴 돌리기",16))+says(S.wait>0?"검문소에서 멈췄어요. 고치는 중이에요.":S.bad&&S.ok?`검문소가 고장 나서 손상이 그대로 이어져요. 고장 난 세포가 <b>${S.bad}개</b>예요.`:S.fixd?S.cells===1?"손상을 고쳤어요. 이제 나뉘러 가요.":"고친 뒤에 나뉘어서 새 세포들이 멀쩡해요.":"돌려 보세요. 한 바퀴마다 세포가 두 배가 돼요."),
       legend:"어두운 기둥이 검문소예요. 실제 검문소는 여러 곳이에요.",
       scene:S=>{ const p=onRing(S.h), B=ring(phase(S.h)), n=S.cells; GATE.forEach((h,i)=>{ for(const r of [92,164]){ const q=onRing(h,r); B.push(disc(`gt${i}_${r}`,q[0],q[1],8,0,S.wait>0&&!i?58:40,S.ok?"ghost":"dark")); } }); B.push(disc("now",p[0],p[1],13,22,14,S.bad?"bad":"acc"));
         seq(n,i=>{ const a=i*Math.PI*2/8, r=n===1?0:52; B.push(disc("c"+i,r*Math.cos(a),r*Math.sin(a),17,0,14,i<S.bad?"bad":"acc")); }); const q=onRing(GATE[0],205); return {B,L:[tag("gl",q[0],q[1],0,"검문소",{dy:0,tone:"mute"})],V:[[-165,-165,40],[165,165,0],[-165,165,0],[165,-165,0]]}; }},
      {n:"멈추지 않으면",k:"직접 해보기",h:"두 배씩 서른 번이면 10억 개",
       b:`<p>검문소와 멈춤 신호가 여럿 고장 나면 세포가 자꾸 늘 수 있어요. 그러면서 옆 조직을 파고들거나 다른 곳으로 퍼지는 병이 <b>암</b>이에요.</p>`,
       c:S=>ctl(range("분열 횟수","d",S.d,0,30,1,S.d+"번","0번","30번")+GAP+picks("세포가","c",["멈추지 않음","균형을 지킴"],S.c))+says(S.c?"건강한 조직처럼 하나가 나뉘면 하나가 죽어요. 덩어리가 커지지 않아요.":`죽는 세포가 없다면 2를 ${S.d}번 곱하면 <b>${num(2**S.d)}개</b>, 한 변이 약 ${fix(cellsSide(S.d),cellsSide(S.d)<1?2:1)} mm인 덩어리예요.`),
       r:`실제 암은 일부 세포가 죽기도 해서 이보다 느리게 커요. 일찍 찾을수록 작을 때 다룰 수 있어요.`,
       legend:"자 한 칸이 1 mm예요. 0.2 mm보다 작은 덩어리는 보이도록 키워 그렸어요.",
       scene:S=>{ const k=15, s=Math.max(3,S.c?3:cellsSide(S.d)*k), B=[{id:"lump",x:-90,y:66-s,z:0,w:s,d:s,h:s,tone:S.c?"acc":"bad"},{id:"rule",x:-90,y:76,z:0,w:11*k,d:26,h:6,tone:""},...seq(12,i=>({id:"tk"+i,x:-90+i*k-(i===11?3:0),y:i%5?88:80,z:6,w:2,d:i%5?12:20,h:2,tone:"dark thin"}))]; return {B,L:[tag("rl",-90+10*k,106,0,"10 mm",{dy:26,tone:"mute"}),tag("ll",-90+s/2,66-s/2,s,S.c?"세포 1개":num(2**S.d)+"개",{dy:-30})],V:[[-100,-90,150],[100,110,0]]}; }}
    ]};
})();

/* ═════════ 5. 유전자 고쳐 쓰기 ═════════ */
const L5=(()=>{
  const STG=[["뜨겁게",95,"뜨거워지면 두 가닥이 떨어져요."],["식히기",55,"짧은 시작 조각이 양쪽 끝에 붙어요."],["늘리기",72,"효소가 시작 조각부터 새 가닥을 채워요."]], Q="GATTACAGCA";
  const EFF=[2,1.9], amount=S=>EFF[S.ef]**S.n;
  const G="GACT", DNA="GACTTCAGGCTTGGGACTAGG", hits=p=>[...G].map((c,i)=>DNA[p+i]===c), pam=p=>DNA.slice(p+5,p+7)==="GG", full=p=>hits(p).every(Boolean);
  const chance=n=>6.4e9/4**n;
  const FIX=[["고치기 전","CUGACUCCUGUGGAGAAG"],["그냥 잇기","CUGACUCCUGGGAGAAG"],["본보기 따라","CUGACUCCUGAGGAGAAG"]];
  const start=()=>({t:2,n:10,ef:0,p:0,l:12,f:0,g:2,who:0});
  const tree=S=>seq(S.g+1,g=>2**g).reduce((a,b)=>a+b);
  return {id:"edit",title:"유전자 고쳐 쓰기",sub:"DNA를 늘리고, 원하는 자리를 찾아 고치는 원리와 지켜야 할 선을 봐요.",legend:"원리를 설명하려고 크게 줄인 그림이에요.",
    init:()=>({step:0,...start()}),enter:S=>Object.assign(S,start()),acts:{},
    goals:[["PCR로 DNA 늘리기",1],["자리를 찾는 안내 RNA",2],["안내가 길어야 하는 이유",3],["자른 뒤 고치는 두 길",4],["쓰임과 윤리",5]],
    hud:S=>{ const s=S.step; if(s===0) return [["온도",STG[S.t][1]+"°C",1],["하는 일",STG[S.t][0]]]; if(s===1) return [["반복",S.n+"번"],["DNA","약 "+num(amount(S))+"배",1]]; if(s===2) return [["맞는 글자",hits(S.p).filter(Boolean).length+" / 4"],["옆의 표지 GG",pam(S.p)?"있음":"없음"],["결과",full(S.p)&&pam(S.p)?"자름":"지나감",1]];
      if(s===3) return [["안내 길이",S.l+"글자"],["우연히 맞는 곳",chance(S.l)<.01?"0.01곳 미만":"약 "+num(chance(S.l))+"곳",1]]; if(s===4) return [["방법",FIX[S.f][0]],["넷째 아미노산",AA[read(FIX[S.f][1])[3]],1]]; return [["고친 세포",S.who?"생식세포·배아":"몸의 세포"],["변화를 지닐 수 있는 사람",(S.who?tree(S):1)+"명",1]]; },
    steps:[
      {n:"PCR",k:"직접 해보기",h:"온도만 바꿔 DNA를 베껴요",
       b:`<p>아주 적은 DNA를 늘려 읽는 기술이 <b>PCR</b>이에요. 온도를 세 번 바꾸면 한 벌이 두 벌이 돼요. 뜨거워도 망가지지 않는 효소를 써요.</p>`,
       c:S=>ctl(picks("온도 바꾸기","t",STG.map(s=>`${s[0]} ${s[1]}°`),S.t))+says(STG[S.t][2]),
       r:`감염 검사나 유전자 검사에 널리 쓰여요. 온도는 흔히 쓰는 값이고, 시작 조각마다 조금씩 달라요.`,
       legend:"노란색이 새로 붙은 부분이에요. 왼쪽 기둥은 온도예요.",
       scene:S=>{ const B=[], g=38, x0=-160; [...Q].forEach((c,i)=>{ const x=x0+i*g; B.push(letter("a"+i,c,x,-112,"acc",34),letter("b"+i,PAIR[c],x,88,"dark",34)); if(S.t===2||(S.t===1&&i>7)) B.push(letter("na"+i,PAIR[c],x,-74,"sun",34)); if(S.t===2||(S.t===1&&i<2)) B.push(letter("nb"+i,c,x,50,"sun",34)); });
         B.push(disc("tp",-225,0,17,0,STG[S.t][1]*1.6,["bad","acc","sun"][S.t])); return {B,W:S.t===2?[{p:[[x0+7*g,-30,4],[x0+40,-30,4]],tone:"sun",arrow:1},{p:[[x0+3*g,40,4],[x0+9*g,40,4]],tone:"sun",arrow:1}]:[],L:[tag("tl",-225,0,STG[S.t][1]*1.6,STG[S.t][1]+"°C")],V:[[-240,0,180],[230,120,0]]}; }},
      {n:"두 배씩",k:"직접 해보기",h:"서른 번이면 10억 배",
       b:`<p>한 번 돌 때마다 두 배가 되니 2를 거듭 곱하면 돼요. 앞 막대보다 뒤 막대가 늘 두 배쯤 높아요. 실제로는 조금 덜 늘어나요.</p>`,
       c:S=>ctl(range("반복 횟수","n",S.n,1,30,1,S.n+"번","1번","30번")+GAP+picks("한 번에 늘어나는 배율","ef",["2배","1.9배"],S.ef))+says(`${EFF[S.ef]}를 ${S.n}번 곱하면 약 <b>${num(amount(S))}배</b>예요.${S.ef?` 꼭 2배일 때의 ${fix((1.9/2)**S.n*100,0)}%예요.`:""}`),
       legend:"마지막 여덟 번만 그렸어요. 가장 높은 막대에 크기를 맞췄어요.",
       scene:S=>{ const n=Math.round(S.n), k=Math.min(8,n+1), B=[], r=EFF[S.ef]; seq(k,i=>{ const c=n-k+1+i, x=-224+(8-k+i)*56; B.push({id:"q"+i+"_"+k,x,y:-30,z:0,w:40,d:40,h:190*r**(c-n),tone:c===n?"sun":"acc",grow:1},{id:"t"+i+"_"+k,x:x-4,y:26,z:0,w:48,d:34,h:5,top:String(c),ts:18,tone:""}); }); return {B,L:[above(B[(k-1)*2],num(amount(S))+"배"),tag("cy",-224+4*56,66,0,"반복 횟수",{dy:30,tone:"mute"})],V:[[-230,0,0],[220,60,0],[188,-10,230]]}; }},
      {n:"자리 찾기",k:"직접 해보기",h:"글자로 주소를 찾아가요",
       b:`<p><b>CRISPR</b>은 안내 RNA와 자르는 단백질 Cas9이 한 팀이에요. 옆에 GG 표지가 있고, 안내 글자가 짝을 이루는 곳을 찾아 DNA를 잘라요. 여기서는 네 글자가 모두 맞아야 잘라요.</p>`,
       c:S=>ctl(range("살펴보는 자리","p",S.p,0,14,1,S.p+1+"번째","왼쪽","오른쪽"))+says(full(S.p)&&pam(S.p)?"글자도 표지도 맞아요. <b>여기서 잘라요!</b>":full(S.p)?"글자는 다 맞지만 옆에 GG 표지가 없어서 지나가요.":pam(S.p)?`GG 표지는 있지만 글자가 ${hits(S.p).filter(x=>!x).length}개 달라요.`:"표지도 없고 글자도 달라요."),
       r:`실제 안내는 20글자쯤이고, 한두 글자 달라도 잘릴 때가 있어요. 가장 많이 쓰는 Cas9의 표지는 ‘아무 글자 하나 + GG’예요.`,
       legend:"안내를 4글자로 줄였어요. 안내 RNA는 뒤쪽 가닥의 글자와 같아요.",
       scene:S=>{ const p=Math.round(S.p), g=22.5, x0=-236, cut=full(p)&&pam(p), h=hits(p), B=[]; [...DNA].forEach((c,i)=>{ const in7=i>=p&&i<p+4, inP=pam(p)&&(i===p+5||i===p+6), s=cut&&i>=p+1?12:0; B.push(letter("a"+i,c,x0+i*g+s,-30,inP?"sun":in7?"acc":"",20),letter("b"+i,PAIR[c],x0+i*g+s,-4,in7?"acc":"",20)); });
         [...G].forEach((c,i)=>B.push(letter("g"+i,c==="T"?"U":c,x0+(p+i)*g+(cut&&i>=1?12:0),30,h[i]?"sun":"bad",20))); B.push({id:"cas",x:x0+p*g-8,y:-92,z:0,w:7*g+16+(cut?12:0),d:40,h:44,tone:"dark",face:"Cas9",fs:22}); return {B,L:[tag("gl",x0+(p+2)*g,54,0,cut?"잘렸어요":"안내 RNA",{dy:26,tone:cut?"sun":""})],V:[[-245,-90,60],[250,60,0]]}; }},
      {n:"안내 길이",k:"직접 해보기",h:"짧으면 엉뚱한 곳도 맞아요",
       b:`<p>글자는 네 가지라 안내가 한 글자 길어질 때마다 우연히 맞을 가능성이 <b>4분의 1</b>로 줄어요. 사람 DNA 전체에서 우연히 맞는 곳을 세어 봐요.</p>`,
       c:S=>ctl(range("안내 길이","l",S.l,8,20,1,S.l+"글자","8","20"))+says(`64억 자리 ÷ 4의 ${S.l}제곱 = ${chance(S.l)<.01?"<b>0.01곳</b>보다 적어요":`약 <b>${num(chance(S.l))}곳</b>`}<br>${chance(S.l)>=1?"엉뚱한 곳도 맞을 수 있어요.":chance(S.l)>=.1?"가끔은 엉뚱한 곳도 맞을 수 있어요.":"우연히 또 맞는 곳이 거의 없어요."}`),
       r:`진짜 DNA에는 되풀이되는 글도 많아요. 그래서 엉뚱한 곳이 잘리지 않았는지 꼭 확인해요.`,
       legend:"글자가 마구 섞였다고 본 계산이에요. 붉은 칸은 99개까지만 그렸어요.",
       scene:S=>{ const n=Math.min(99,Math.round(chance(S.l))), B=[], goal=45, order=seq(100,i=>(i*37+11)%100).filter(i=>i!==goal), lit=new Set(order.slice(0,n)); seq(100,i=>{ const x=-170+(i%10)*34, y=-170+Math.floor(i/10)*34; B.push({id:"f"+i,x,y,z:0,w:29,d:29,h:i===goal?26:lit.has(i)?14:5,tone:(i===goal?"sun":lit.has(i)?"bad":"")+" thin"}); }); return {B,L:[tag("go",-170+5*34+14,-170+4*34+14,26,"진짜 목표",{tone:"sun"})],V:[[-170,-170,50]]}; }},
      {n:"고치기",k:"직접 해보기",h:"자른 자리는 세포가 이어요",
       b:`<p>CRISPR은 자르기만 하고 잇는 일은 세포가 해요. 그냥 이으면 글자가 빠지거나 끼어들어 유전자가 <b>꺼질 때</b>가 많고, 본보기 DNA를 넣으면 보고 <b>베껴 고치기도</b> 해요.</p>`,
       c:S=>ctl(picks("자른 뒤에","f",FIX.map(f=>f[0]),S.f))+says(["이 구간의 넷째, 완성된 단백질의 여섯째 자리가 발린이에요. 겸상 적혈구병의 글자예요.","한 글자가 빠져서 그 뒤의 틀이 밀렸어요. 유전자를 끌 때 쓰는 방법이에요.","GUG가 GAG로 돌아와 글루탐산이 됐어요."][S.f]),
       r:`지금 허가된 치료는 이 글자를 고치는 대신, 태아 때 쓰던 헤모글로빈을 다시 켜는 방식이에요.`,
       legend:"고친 유전자에서 나온 mRNA와 아미노산이에요.",
       scene:S=>{ const m=FIX[S.f][1], aa=read(m), was=read(FIX[0][1]), B=[], g=78, x0=-3*g; [...m].forEach((c,i)=>{ const j=Math.floor(i/3); B.push(letter("n"+i,c,x0+j*g+(i%3)*24,-40,(S.f!==1&&i===10)?(S.f?"sun":"bad"):"",22)); }); aa.forEach((a,j)=>B.push({id:"aa"+j,x:x0+j*g-1,y:6,z:0,w:73,d:46,h:18,top:AA[a],ts:AA[a].length>4?13:15,tone:S.f?(a!==was[j]?"sun":"acc"):j===3?"bad":"acc"})); return {B,V:[[-240,-60,60],[240,70,0]]}; }},
      {n:"지켜야 할 선",k:"직접 해보기",h:"누구에게까지 이어질까요?",
       b:`<p>몸의 세포를 고치면 그 사람에게만 남아요. 정자, 난자, 배아를 고치면 <b>태어날 후손</b>에게도 이어질 수 있어요. 후손은 동의할 기회가 없어요.</p>`,
       c:S=>ctl(picks("무엇을 고치나요?","who",["몸의 세포","생식세포·배아"],S.who)+GAP+range("지난 세대","g",S.g,0,3,1,S.g+"세대","지금","3세대")),
       r:`2023년에 겸상 적혈구병의 CRISPR 치료가 영국과 미국에서 허가됐어요. 환자의 혈액 줄기세포만 고쳐요. 배아를 고쳐 아기를 낳는 일은 많은 나라에서 금지해요.`,
       legend:"한 사람이 아이를 둘씩 낳는다고 본 예시예요.",
       scene:S=>{ const B=[], W=[], pos=(g,i)=>at(460*(i+.5)/2**g-230,120-g*84); seq(Math.round(S.g)+1,g=>seq(2**g,i=>{ const [x,y]=pos(g,i), on=g===0||S.who; B.push(disc(`p${g}_${i}`,x,y,15,0,30,on?"sun":""),disc(`h${g}_${i}`,x,y,10,30,16,on?"sun":"")); if(g){ const [a,b]=pos(g-1,i>>1); W.push({p:[[a,b,2],[x,y,2]],tone:on?"sun":"mute"}); } })); return {B,W,L:[tag("me",pos(0,0)[0],pos(0,0)[1],46,"고친 사람",{tone:"sun"})],V:[[...at(-240,-150),0],[...at(240,-150),0],[...at(0,160),40]]}; }}
    ]};
})();

startApp("cell",[L1,L2,L3,L4,L5]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
