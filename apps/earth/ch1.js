"use strict";
/* 1장 움직이는 땅: 새 레슨 ROCK, RIVER, STRATA, ICE_ 와 기존 plates, quake에 이어 붙이는 단계.
   그림은 단면(옆에서 자른 모습)과 위에서 본 모습을 기본 도형으로 만들어요. */
const [ROCK,RIVER,STRATA,ICE_]=(()=>{
const fmt=v=>Math.round(v).toLocaleString("ko-KR"), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(a,b,t)=>a+(b-a)*t;
const sec=(id,pt,o={})=>prism(id,pt,{y:-60,t:120,...o});                       // 옆에서 자른 면: 점은 [x,높이]
const disc=(id,x,y,z,r,tone)=>({id,x:x-r,y:y-r,z,w:2*r,d:2*r,h:2*r,...WHEEL,tone});  // 앞뒤로 얇게 민 동그라미 기둥
const ribbon=(id,path,w,o={})=>{ const up=[], dn=[]; path.forEach((p,i)=>{ const a=path[Math.max(0,i-1)], b=path[Math.min(path.length-1,i+1)], L=Math.hypot(b[0]-a[0],b[1]-a[1])||1, nx=-(b[1]-a[1])/L*w/2, ny=(b[0]-a[0])/L*w/2; up.push([p[0]+nx,p[1]+ny]); dn.push([p[0]-nx,p[1]-ny]); }); return prism(id,[...up,...dn.reverse()],{axis:"z",...o}); };
const tag=(id,x,y,z,text,o={})=>({id,x,y,z,dy:-26,text,...o});
const dateOf=d=>{ const ML=[31,28,31,30,31,30,31,31,30,31,30,31]; let m=0, k=Math.floor(d); while(m<11&&k>=ML[m]){ k-=ML[m]; m++; } return `${m+1}월 ${k+1}일`; };

/* ═════════ 1. 돌이 돌고 도는 길 ═════════ */
const ROCK=(()=>{
  const TYPES=[["화성암","마그마가 식어서 굳은 돌","화강암, 현무암"],["퇴적암","알갱이가 쌓여 눌려 굳은 돌","사암, 셰일, 석회암"],["변성암","열과 압력에 속이 바뀐 돌","편마암, 대리암"]];
  const KM=[0,.5,2,4,7,10,15], SZ=["0.2mm","0.5mm","1mm","2mm","4mm","6mm","10mm"], NT=[9,8,6,5,4,3,2], TM=["며칠","몇 달","수십 년","수백~수천 년","수만 년","수십만 년","수백만 년"];
  const TT=(()=>{ const r=rng(11); return Array.from({length:81},()=>["","sun","dark","acc"][Math.floor(r()*4)]); })();
  const por=d=>.4*Math.exp(-d/3000), mpa=d=>2500*9.81*d/1e6;
  const GR=["셰일","석회암","사암"], BASE=[["셰일","점판암","편암","편마암"],["석회암","대리암","대리암","대리암"],["사암","규암","규암","규암"]];
  const lvl=T=>T<90?0:T<250?1:T<450?2:T<650?3:4, temp=d=>15+25*d;
  const MIN=[["화강암",[["장석",55,""],["석영",30,"acc"],["운모·각섬석",15,"dark"]]],["현무암",[["사장석",50,""],["휘석",40,"dark"],["감람석",10,"sun"]]],["사암",[["석영",80,"acc"],["장석",15,""],["그 밖의 것",5,"dark"]]],["대리암",[["방해석",95,""],["백운석 등",3,"sun"],["그 밖의 것",2,"dark"]]]];
  const tiles=memo(r=>{ const a=[]; MIN[r][1].forEach(([,p],j)=>{ for(let i=0;i<Math.round(p*.4);i++) a.push(j); }); while(a.length<40) a.push(0); a.length=40; const g=rng(5+r); for(let i=39;i>0;i--){ const j=Math.floor(g()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; });
  const NODE=["마그마","화성암","퇴적암","변성암"], POS=[[-130,110],[-130,-110],[110,-110],[110,110]], NTONE=["bad","dark","sun","acc"];
  const EDGE=[[[1,"식어서 굳어요"]],[[2,"깎이고 쌓여요"],[3,"열과 압력을 받아요"],[0,"깊이 묻혀 녹아요"]],[[3,"열과 압력을 받아요"],[0,"깊이 묻혀 녹아요"],[2,"깎이고 다시 쌓여요"]],[[3,"더 센 열과 압력을 받아요"],[0,"깊이 묻혀 녹아요"],[2,"깎이고 쌓여요"]]];
  const SM=[["알갱이가 크고 반짝여요. 구멍이 없어요.",0,"화강암"],["검은 돌에 작은 구멍이 송송 나 있어요.",0,"현무암"],["층층이 쌓였고 조개껍데기가 박혀 있어요.",1,"석회암"],["휘어진 줄무늬를 따라 반짝이는 알갱이가 줄지어 있어요.",2,"편마암"]];
  function sample(i){ const B=[], x=-90, y=-70;
    if(i===0) for(let a=0;a<6;a++) for(let b=0;b<4;b++) B.push({id:`q${a}_${b}`,x:x+a*30,y:y+b*35,z:0,w:30,d:35,h:50,tone:TT[a*4+b]});
    if(i===1){ B.push({id:"q0",x,y,z:0,w:180,d:140,h:50,tone:"dark"}); for(let k=0;k<8;k++) B.push({id:"h"+k,x:x+14+(k%4)*42,y:y+18+Math.floor(k/4)*60,z:50,w:18,d:18,h:2,...CYL,tone:""}); }
    if(i===2){ for(let k=0;k<4;k++) B.push({id:"q"+k,x,y,z:k*13,w:180,d:140,h:12,tone:k%2?"":"sun"}); for(let k=0;k<3;k++) B.push({id:"sh"+k,x:x+30+k*55,y:y+138,z:10+k*14,w:26,d:10,h:20,...WHEEL,tone:"dark"}); }
    if(i===3) for(let k=0;k<6;k++) B.push({id:"q"+k,x:x+k*30,y,z:0,w:30,d:140,h:42+(k%2)*12+k*3,tone:k%2?"acc":"dark"});
    return B; }
  return {id:"rock",title:"돌이 돌고 도는 길",sub:"돌이 어떻게 만들어지고 어떻게 모습을 바꾸는지 따라가요.",legend:EX,real:"실제로는",key:"암석 화성암 퇴적암 변성암 광물 마그마 순환 결정",
    init:()=>({step:0,k:0,dp:3,D:1000,rk:0,dep:10,ro:0,mn:0,at:1,way:0,n:0,vis:2,sm:0,gu:0,gs:[-1,-1,-1,-1]}),
    enter:S=>{ if(S.step===5){ S.at=1; S.way=0; S.n=0; S.vis=2; } },
    changed:(S,k)=>{ if(k==="ro") S.mn=0; if(k==="sm") S.gu=0; },
    acts:{go:S=>{ const e=EDGE[S.at][Math.min(S.way,EDGE[S.at].length-1)]; S.at=e[0]; S.n++; S.vis|=1<<S.at; S.way=0; }, judge:S=>{ S.gs[S.sm]=S.gu; }},
    goals:[["돌의 세 무리",0],["알갱이가 커지는 까닭",1],["퇴적암이 되는 길",2],["변성암이 되는 길",3],["광물과 돌의 차이",4],["돌이 순환하는 길",5],["돌 종류 알아보기",6]],
    hud:S=>[[["무리",TYPES[S.k][0],1],["예",TYPES[S.k][2],0]],[["알갱이 크기",SZ[S.dp],1],["식는 시간",TM[S.dp],0]],[["누르는 힘",mpa(S.D).toFixed(0)+"MPa",1],["알갱이 사이 빈틈",Math.round(por(S.D)*100)+"%",1]],[["온도",Math.round(temp(S.dep))+"℃",1],["이름",lvl(temp(S.dep))>3?"녹아서 마그마":BASE[S.rk][lvl(temp(S.dep))],1]],[["돌",MIN[S.ro][0],0],["고른 광물",MIN[S.ro][1][S.mn][0]+" "+MIN[S.ro][1][S.mn][1]+"%",1]],[["지금 있는 곳",NODE[S.at],1],["움직인 횟수",S.n+"번",0]],[["맞힌 것",S.gs.filter((g,i)=>g===SM[i][1]).length+" / 4",1]]][S.step],
    steps:[
      {n:"세 가지 돌",k:"직접 해보기",h:"돌은 세 무리로 나눠요",
       b:`<p>돌은 어떻게 만들어졌는지로 나눠요. <b>화성암</b>은 식어서 굳고, <b>퇴적암</b>은 쌓여서 굳고, <b>변성암</b>은 열과 압력에 변해요.</p>`,
       c:S=>ctl(picks("어떤 돌을 볼까요?","k",TYPES.map(t=>t[0]),S.k))+`<p>${TYPES[S.k][1]}이에요. 예를 들면 ${TYPES[S.k][2]}이 있어요.</p>`,
       scene:S=>{ const X=[-250,-65,120], B=[], L=[]; TYPES.forEach((t,i)=>{ const u=i===S.k?40:0, x=X[i];
           if(i===0) B.push({id:"i0",x,y:-55,z:u,w:130,d:110,h:70,tone:"dark"});
           if(i===1) for(let j=0;j<3;j++) B.push({id:"s"+j,x,y:-55,z:u+j*24,w:130,d:110,h:23,tone:j===1?"":"sun"});
           if(i===2) for(let j=0;j<5;j++) B.push({id:"m"+j,x:x+j*26,y:-55,z:u,w:26,d:110,h:[60,74,64,78,66][j],tone:j%2?"":"acc"});
           L.push(tag("n"+i,x+65,0,76+u,t[0],i===S.k?{tone:"sun"}:{tone:"mute"})); });
         return {B,L,V:[[-260,-60,0],[260,60,130]]}; }},
      {n:"식어서 굳어요",k:"직접 해보기",h:"천천히 식으면 알갱이가 커져요",legend:"알갱이 크기와 시간은 어림값이에요. 오른쪽 알갱이는 크기를 견주려고 그렸어요.",
       b:`<p>마그마가 식으면 광물이 알갱이(<b>결정</b>)로 자라요. 오래 걸려 식을수록 알갱이가 커요.</p>`,
       c:S=>ctl(range("마그마가 식은 깊이","dp",S.dp,0,6,1,KM[S.dp]?KM[S.dp]+"km":"땅 위","땅 위","깊은 땅속"))+`<p>식는 데 <b>${TM[S.dp]}</b>쯤 걸려서 알갱이는 ${SZ[S.dp]}예요. ${S.dp<=1?"현무암처럼 알갱이가 작아요.":S.dp>=4?"화강암처럼 알갱이가 굵어요.":"알갱이가 중간쯤이에요."}</p>`,
       r:`땅 위에서 빨리 식은 용암은 알갱이가 너무 작아 눈에 안 보이거나 유리처럼 굳기도 해요.`,
       scene:S=>{ const z=KM[S.dp]===0?126:120-KM[S.dp]/15*100-12, B=[sec("gr",[[-260,0],[-260,120],[-40,120],[-40,0]],{tone:"dark"}),{id:"mg",x:-190,y:-30,z:z,w:100,d:60,h:S.dp?24:8,tone:"bad"}], n=NT[S.dp], s=120/n;
         for(let a=0;a<n;a++) for(let b=0;b<n;b++) B.push({id:`t${a}_${b}`,x:20+a*s,y:-60+b*s,z:0,w:s,d:s,h:12,tone:TT[a*9+b]});
         return {B,L:[tag("g",-150,0,146,S.dp?`땅속 ${KM[S.dp]}km`:"땅 위로 나온 용암",{tone:"sun"}),tag("c",80,0,26,S.dp>=4?"굵은 알갱이":S.dp<=1?"잔 알갱이":"중간 알갱이")],V:[[-260,-60,0],[150,70,150]]}; }},
      {n:"쌓여서 굳어요",k:"직접 해보기",h:"눌리고 붙어서 돌이 돼요",legend:"빈틈이 깊이에 따라 줄어드는 모양을 어림식으로 그렸어요.",
       b:`<p>모래와 진흙이 쌓이면 아래는 위의 무게에 눌려요. 빈틈이 줄고 광물이 풀처럼 붙어(<b>교결</b>) 돌이 돼요.</p>`,
       c:S=>ctl(range("위에 쌓인 흙의 두께","D",S.D,0,4000,250,fmt(S.D)+"m","얕게","깊게"))+`<p>${S.D<1000?"아직 알갱이가 느슨한 모래예요.":S.D<2500?"눌려서 빈틈이 줄어요. 굳기 시작해요.":"빈틈이 많이 줄었어요. 단단한 사암이 돼요."} 누르는 힘은 ${mpa(S.D).toFixed(0)}MPa예요.</p>`,
       r:`빈틈 사이로 스며든 물이 광물을 남겨 알갱이를 붙이기도 해요.`,
       scene:S=>{ const s=24, g=por(S.D)*60, W=7*s+6*g, H=3*s+2*g, tone=S.D<1000?"sun":S.D<2500?"":"dark", B=[];
         for(let a=0;a<7;a++) for(let b=0;b<3;b++) B.push({id:`g${a}_${b}`,x:-W/2+a*(s+g),y:-H/2+b*(s+g),z:0,w:s,d:s,h:s,tone});
         B.push({id:"ov",x:-165,y:-110,z:s+3,w:330,d:220,h:6+S.D/4000*120,tone:"dark",face:S.D>=750?"위에 쌓인 흙":"",fs:20});
         return {B,L:[tag("st",0,0,s+6+S.D/4000*120+6,S.D<1000?"모래":S.D<2500?"눌리는 중":"사암",{tone:"sun"})],V:[[-170,-110,0],[170,110,170]]}; }},
      {n:"변하는 돌",k:"직접 해보기",h:"녹지 않고 속이 바뀌어요",legend:"땅속 온도는 1km마다 약 25℃씩 오른다고 보고 계산한 어림값이에요.",
       b:`<p>깊이 묻힌 돌은 뜨겁고 눌려서 <b>녹지 않은 채</b> 알갱이가 바뀌어요. 이것이 변성이에요.</p>`,
       c:S=>{ const T=temp(S.dep), L=lvl(T); return ctl(picks("처음 돌","rk",GR,S.rk)+range("묻힌 깊이","dep",S.dep,0,30,1,S.dep+"km","얕게","깊게"))+`<p>${T.toFixed(0)}℃예요. ${L===0?"거의 변하지 않았어요.":L===4?"너무 뜨거워서 녹아 마그마가 돼요. 더는 변성암이 아니에요.":`<b>${BASE[S.rk][L]}</b>이 돼요.`}</p>`; },
       r:`변성암의 줄무늬는 압력이 센 쪽에 수직으로 알갱이가 늘어서서 생겨요.`,
       scene:S=>{ const T=temp(S.dep), L=lvl(T), B=[], n=[0,3,5,8][Math.min(3,L)], name=L===4?"마그마":BASE[S.rk][L];
         if(L===4) B.push({id:"bl",x:-110,y:-60,z:0,w:220,d:120,h:100,tone:"bad",face:name,fs:24});
         else if(S.rk===0&&L>=1) for(let j=0;j<n;j++) B.push({id:"bl"+j,x:-110+j*220/n,y:-60,z:0,w:220/n,d:120,h:96+(j%2)*6,tone:j%2?"dark":"acc"});
         else B.push({id:"bl",x:-110,y:-60,z:0,w:220,d:120,h:100,tone:L===0?"sun":S.rk===1?"":"acc",face:name,fs:24});
         B.push({id:"th",x:150,y:-13,z:0,w:26,d:26,h:10+T/700*160,tone:T>=650?"bad":"sun"});
         return {B,L:[tag("nm",0,0,112,name,{tone:"sun"}),tag("tt",163,0,10+T/700*160,Math.round(T)+"℃",{tone:T>=650?"bad":"mute"})],V:[[-120,-70,0],[180,70,170]]}; }},
      {n:"광물과 돌",k:"직접 해보기",h:"광물은 재료, 돌은 모음이에요",legend:"광물 비율은 대략적인 값이고, 같은 이름의 돌도 조금씩 달라요.",
       b:`<p><b>광물</b>은 성분과 모양이 정해진 알갱이예요. 돌은 광물이 한 가지 또는 여러 가지 모여 된 덩어리예요.</p>`,
       c:S=>ctl(picks("어떤 돌인가요?","ro",MIN.map(m=>m[0]),S.ro)+picks("찾을 광물","mn",MIN[S.ro][1].map(m=>m[0]),S.mn))+`<p>${MIN[S.ro][0]}에는 <b>${MIN[S.ro][1][S.mn][0]}</b>이 약 ${MIN[S.ro][1][S.mn][1]}%예요. ${S.ro===3?"거의 한 가지 광물이에요.":S.ro===2?"석영이 대부분이라 희고 단단해요.":"여러 광물이 섞여 있어요."}</p>`,
       r:`같은 광물이라도 어떤 돌에 든 것인지에 따라 비율이 크게 달라져요.`,
       scene:S=>{ const t=tiles(S.ro), B=[]; t.forEach((j,i)=>B.push({id:"m"+i,x:-176+(i%8)*44,y:-110+Math.floor(i/8)*44,z:0,w:40,d:40,h:14,tone:j===S.mn?MIN[S.ro][1][j][2]:"ghost"}));
         return {B,L:[tag("mm",0,0,22,`${MIN[S.ro][1][S.mn][0]} ${MIN[S.ro][1][S.mn][1]}%`,{tone:"sun"})],V:[[-180,-115,0],[180,115,40]]}; }},
      {n:"돌의 순환",k:"직접 해보기",h:"돌은 끝없이 모습을 바꿔요",
       b:`<p>화성암은 깎여 퇴적암이 되고, 땅속에서 변성암이 되고, 녹아서 다시 마그마가 돼요. 이 한 바퀴가 <b>암석 순환</b>이에요.</p>`,
       c:S=>{ const E=EDGE[S.at], w=Math.min(S.way,E.length-1); return ctl(picks("다음 길","way",E.map(e=>e[1]),w)+GAP+act("go","그 길로 가기"))+`<p>지금 <b>${NODE[S.at]}</b>이에요. ${S.vis===15?"네 곳을 모두 들렀어요!":"네 곳을 모두 들러 보세요."}</p>`; },
       r:`한 바퀴 도는 데는 수천만~수억 년이 걸려요. 중간에 건너뛰거나 되돌아가는 길도 많아요.`,
       scene:S=>{ const E=EDGE[S.at], w=Math.min(S.way,E.length-1), B=NODE.map((t,i)=>({id:"nd"+i,x:POS[i][0]-55,y:POS[i][1]-45,z:0,w:110,d:90,h:i===S.at?100:50,tone:NTONE[i],face:t,fs:22})), W=[0,1,2,3].map(i=>{ const j=(i+1)%4, a=POS[i], b=POS[j], dx=Math.sign(b[0]-a[0]), dy=Math.sign(b[1]-a[1]); return {p:[[a[0]+dx*60,a[1]+dy*50,6],[b[0]-dx*60,b[1]-dy*50,6]],tone:"mute",arrow:1,over:1}; }), t=E[w][0], a=POS[S.at], b=POS[t];
         if(t!==S.at) W.push({p:[[a[0],a[1],104],[b[0],b[1],56]],tone:"sun",arrow:1,over:1});
         return {B,W,L:[tag("cur",POS[S.at][0],POS[S.at][1],104,"지금 여기",{tone:"sun"})],V:[[-190,-160,0],[170,160,110]]}; }},
      {n:"돌 알아보기",k:"직접 해보기",h:"특징을 보고 무리를 골라요",
       b:`<p>돌을 만나면 알갱이, 층, 줄무늬, 구멍을 살펴요. 단서를 보고 어느 무리인지 골라 보세요.</p>`,
       c:S=>{ const g=S.gs[S.sm], s=SM[S.sm]; return ctl(picks("어느 돌인가요?","sm",["1번","2번","3번","4번"],S.sm)+`<p>${s[0]}</p>`+picks("무리 고르기","gu",TYPES.map(t=>t[0]),S.gu)+GAP+act("judge","정했어요"))+`<p>${g<0?"단서를 보고 무리를 골라요.":g===s[1]?`맞아요! <b>${s[2]}</b>이에요.`:`아니에요. 단서를 다시 봐요. 이 돌은 <b>${TYPES[s[1]][0]}</b>이에요.`}</p>`; },
       r:`현장에서는 돌 하나만 보지 않고 둘레의 층과 화석도 함께 봐요.`,
       scene:S=>{ const g=S.gs[S.sm], B=[...sample(S.sm)]; return {B,L:[tag("v",0,0,70,g<0?"무엇일까요?":g===SM[S.sm][1]?"맞아요":"다시 볼까요",{tone:g<0?"mute":g===SM[S.sm][1]?"sun":"bad"})],V:[[-100,-80,0],[100,80,110]]}; }}
    ]};
})();

/* ═════════ 2. 강이 땅을 깎는 법 ═════════ */
const RIVER=(()=>{
  const vel=sl=>18*Math.sqrt(sl/100), CF=[.3,.5,.9], SU=["숲","논과 밭","도시"], QCAP=500, AREA=50, qOf=S=>CF[S.su]*S.ri*AREA/3.6;
  const RATE=[["단단한 돌",.05],["중간 돌",.2],["무른 돌",.5]], rate=S=>RATE[S.rk2][1];
  const amp=sl=>Math.min(100,130*Math.exp(-sl/1)), wave=A=>Array.from({length:61},(_,i)=>{ const x=-250+500*i/60; return [x,A*Math.sin(x/250*2*Math.PI)]; });
  const plen=p=>p.slice(1).reduce((s,q,i)=>s+Math.hypot(q[0]-p[i][0],q[1]-p[i][1]),0);
  const ZN=[["들판",3],["계단 땅",8],["언덕",20]], FL=[["평소",1],["10년 만에",5],["100년 만에",11]], USE=["논밭","집","병원"];
  const house=(id,x,z,tone)=>[{id:id+"b",x:x-14,y:-14,z,w:28,d:28,h:20,tone},prism(id+"r",[[x-18,z+20],[x,z+36],[x+18,z+20]],{y:-16,t:32,tone:"dark"})];
  const stuck=S=>{ const e=ZN[S.zn][1], f=FL[S.fl][1], wet=f>e; return [e,f,wet]; };
  const shift=S=>Math.max(0,S.vq*1.5-.6)*.5*S.yr;
  return {id:"river",title:"강이 땅을 깎는 법",sub:"흐르는 물이 땅을 깎고 나르고 쌓는 모습을 따라가요.",legend:EX,real:"실제로는",key:"강 하천 침식 퇴적 삼각주 협곡 홍수 범람원 곡류",
    init:()=>({step:0,sl:1,t:0,vq:1,yr:40,sl3:1,dV:5,dy:50,su:1,ri:60,rk2:1,tm:3,fl:1,zn:0,us:0}),enter:S=>{ S.t=0; },
    acts:{run:(S,dt)=>{ S.t+=dt; }},
    goals:[["비탈과 물의 속도",0],["깎는 곳과 쌓는 곳",1],["강이 굽이치는 까닭",2],["삼각주가 자라는 길",3],["비의 양과 강물의 양",4],["협곡이 깊어지는 시간",5],["강 옆 땅 쓰기",6]],
    hud:S=>[[["경사",S.sl.toFixed(1)+"%",1],["물 빠르기",vel(S.sl).toFixed(1)+"m/s",1],["옮기는 돌 무게",`×${fmt(Math.pow(vel(S.sl),6))}`,0]],[["바깥쪽 물살",(S.vq*1.5).toFixed(2)+"m/s",1],["안쪽 물살",(S.vq*.5).toFixed(2)+"m/s",1],["강이 옮겨 간 거리",fmt(shift(S))+"m",0]],[["강 길이",(plen(wave(amp(S.sl3)))/50).toFixed(1)+"km",1],["직선으로는","10km",0],["구불구불 정도",(plen(wave(amp(S.sl3)))/500).toFixed(2),1]],[["앞으로 나온 거리",(S.dV*20*S.dy/1000).toFixed(1)+"km",1],["새 땅의 넓이",fmt(Math.PI/3*Math.pow(S.dV*20*S.dy/1000,2))+"㎢",0]],[["땅 상태",SU[S.su],0],["흘러드는 물",fmt(qOf(S))+"m³/s",1],["둑이 견디는 양",QCAP+"m³/s",0]],[["깎는 빠르기",rate(S)+"mm/년",0],["깊이",fmt(rate(S)*S.tm*1000)+"m",1]],[["홍수",FL[S.fl][0],0],["물 높이",FL[S.fl][1]+"m",1],["땅 높이",ZN[S.zn][1]+"m",1]]][S.step],
    steps:[
      {n:"비탈과 속도",k:"직접 해보기",h:"가파를수록 물이 빨라요",auto:["run",16],legend:"물 빠르기는 한 줄 식(마닝식)으로 어림했어요. 비탈은 그림에서 더 가파르게 그렸어요.",
       b:`<p>강물은 높은 곳에서 낮은 곳으로 흘러요. 비탈이 가파를수록 빨라지고, 빠른 물은 더 큰 돌을 굴려요.</p>`,
       c:S=>ctl(range("강바닥의 경사","sl",S.sl,.2,5,.2,S.sl.toFixed(1)+"%","완만","가파름")+playBtn("run","흘려 보내기",16))+`<p>물이 <b>${vel(S.sl).toFixed(1)}m/s</b>로 흘러요. 속도가 2배면 옮기는 돌 무게는 약 64배예요.</p>`,
       r:`경사 1%는 100m 가서 1m 내려가는 정도예요. 큰 강의 아랫부분은 0.1%도 안 될 때가 많아요.`,
       scene:S=>{ const zL=40+S.sl*22, zR=40, B=[sec("gd",[[-230,0],[230,0],[230,zR],[-230,zL]]),sec("wt",[[-230,zL],[230,zR],[230,zR+8],[-230,zL+8]],{tone:"acc"})], v=vel(S.sl), r=3+v*1.6;
         for(let k=0;k<8;k++){ const q=(S.t*v*.06+k/8)%1; B.push(disc("p"+k,-230+460*q,0,zL+(zR-zL)*q+8,r,k%3?"sun":"dark")); }
         return {B,L:[tag("a",-200,0,zL+30,"위쪽"),tag("b",200,0,zR+30,"아래쪽")],V:[[-235,-60,0],[235,60,200]]}; }},
      {n:"깎고 쌓고",k:"직접 해보기",h:"굽이 바깥은 깎이고 안쪽은 쌓여요",legend:"물살 비율과 깎이는 빠르기는 설명하려고 정한 예시값이에요.",
       b:`<p>강이 굽는 곳에서는 바깥쪽 물살이 빨라 둑을 <b>깎고</b>, 안쪽은 느려서 모래를 <b>쌓아요</b>.</p>`,
       c:S=>ctl(range("물살의 세기","vq",S.vq,.4,1.5,.1,S.vq.toFixed(1)+"배","약하게","세게")+range("지난 시간","yr",S.yr,0,100,10,S.yr+"년","지금","100년"))+`<p>바깥쪽은 ${(S.vq*1.5).toFixed(2)}m/s, 안쪽은 ${(S.vq*.5).toFixed(2)}m/s예요. 강은 ${fmt(shift(S))}m쯤 바깥쪽으로 옮겨 가요.</p>`,
       r:`강이 옮겨 가면 안쪽에 모래톱(점 모래톱)이 넓게 쌓여요.`,
       scene:S=>{ const sh=shift(S), cx=-sh, L=S.vq*1.5*30, R=S.vq*.5*30;
         const B=[sec("lf",[[-230,0],[-230,70],[cx-52,70],[cx-42,10],[cx-30,4],[cx+10,12],[cx+10,0]],{tone:"dark"}),sec("rt",[[cx+10,0],[cx+10,12],[cx+55,36],[cx+95,60],[cx+125,70],[230,70],[230,0]],{tone:"sun"}),sec("wt",[[cx-46,46],[cx+70,46],[cx+55,36],[cx+10,12],[cx-30,10],[cx-43,12]],{tone:"acc"})];
         if(sh>4) B.push(sec("old",[[-46,46],[70,46],[55,36],[10,12],[-30,10],[-43,12]],{tone:"ghost"}));
         return {B,W:[{p:[[cx-30,L/2,52],[cx-30,-L/2,52]],tone:"bad",arrow:1,over:1},{p:[[cx+45,R/2,52],[cx+45,-R/2,52]],tone:"sun",arrow:1,over:1}],L:[tag("o",cx-40,0,74,"바깥쪽: 깎여요",{tone:"bad"}),tag("i",cx+110,0,74,"안쪽: 쌓여요",{tone:"sun"})],V:[[-235,-60,0],[235,60,110]]}; }},
      {n:"굽이치는 강",k:"직접 해보기",h:"완만한 땅에서 더 굽이쳐요",legend:"경사와 굽이의 관계는 어림이고, 강 길이는 그린 선의 길이를 실제로 쟀어요.",
       b:`<p>경사가 완만한 평지에서는 강이 옆으로 깎고 쌓으며 <b>굽이굽이</b> 흘러요. 가파른 곳에서는 곧게 흘러요.</p>`,
       c:S=>{ const p=wave(amp(S.sl3)), k=plen(p)/500; return ctl(range("땅의 경사","sl3",S.sl3,.2,5,.2,S.sl3.toFixed(1)+"%","완만","가파름"))+`<p>직선으로 10km인 길을 강은 <b>${(k*10).toFixed(1)}km</b>를 흘러요. 굽이 정도는 ${k.toFixed(2)}예요.</p>`; },
       r:`굽이가 너무 커지면 목이 끊겨 떨어져 나간 초승달 모양 호수(우각호)가 생겨요.`,
       scene:S=>{ const p=wave(amp(S.sl3)); return {B:[{id:"ld",x:-270,y:-140,z:0,w:540,d:280,h:12},ribbon("rv",p,30,{z:12,t:3,tone:"acc"})],W:[{p:[[-250,0,18],[250,0,18]],tone:"mute",over:1,arrow:1}],L:[tag("s",-210,0,24,"곧은 거리 10km",{tone:"mute"})],V:[[-270,-140,0],[270,140,30]]}; }},
      {n:"삼각주",k:"직접 해보기",h:"강이 흙을 바다에 부려요",legend:"하나의 어림 식으로 계산했어요. 바다 깊이 10m, 삼각주 폭 5km로 봤어요.",
       b:`<p>강이 바다로 들어가면 느려져서 날라 온 흙을 내려놓아요. 부채꼴로 자라는 땅이 <b>삼각주</b>예요.</p>`,
       c:S=>{ const km=S.dV*20*S.dy/1000; return ctl(range("한 해에 나르는 흙","dV",S.dV,1,10,1,S.dV+"백만 m³","적게","많이")+range("지난 시간","dy",S.dy,0,100,10,S.dy+"년","지금","100년"))+`<p>바다 쪽으로 <b>${km.toFixed(1)}km</b> 나왔고, 새 땅은 약 ${fmt(Math.PI/3*km*km)}㎢예요.</p>`; },
       r:`삼각주와 강가의 넓은 땅(충적 평야)은 흙이 기름져서 예부터 논농사에 많이 쓰였어요.`,
       scene:S=>{ const km=S.dV*20*S.dy/1000, r=km*8+6, pt=[[0,0],...Array.from({length:9},(_,i)=>{ const a=(-60+i*15)*Math.PI/180; return [r*Math.cos(a),r*Math.sin(a)]; })];
         const B=[{id:"ld",x:-260,y:-150,z:0,w:260,d:300,h:18},{id:"se",x:0,y:-150,z:0,w:290,d:300,h:8,tone:"acc"},ribbon("rv",[[-260,0],[0,0]],24,{z:18,t:2,tone:"acc"}),prism("dl",pt,{axis:"z",z:8,t:6,tone:"sun"})], W=[];
         if(km>2) for(const a of [-30,0,30]) W.push({p:[[0,0,16],[r*Math.cos(a*Math.PI/180)*.9,r*Math.sin(a*Math.PI/180)*.9,16]],tone:"acc",over:1});
         return {B,W,L:[tag("l",-130,0,24,"강"),tag("sea",200,0,12,"바다",{tone:"mute"}),...(km>1?[tag("d",r*.55,0,16,`삼각주 ${km.toFixed(1)}km`,{tone:"sun"})]:[])],V:[[-260,-150,0],[290,150,30]]}; }},
      {n:"폭우와 강물",k:"직접 해보기",h:"비가 오면 강물은 얼마나 늘까요",legend:"흘러드는 양 = 흘러내리는 비율 × 비의 양 × 넓이 ÷ 3.6으로 어림했어요. 넓이는 50㎢예요.",
       b:`<p>비가 스며들지 않고 흘러내리는 비율은 <b>땅 상태</b>마다 달라요. 숲은 낮고 도시는 높아서 같은 비에도 강물이 확 늘어요.</p>`,
       c:S=>{ const q=qOf(S); return ctl(picks("땅 상태","su",SU,S.su)+range("한 시간 동안 내린 비","ri",S.ri,10,120,10,S.ri+"mm","약하게","폭우"))+`<p>강으로 <b>${fmt(q)}m³/s</b>가 들어와요. ${q>QCAP?"둑이 견디는 500을 넘어서 물이 넘쳐요.":"둑 안에서 흘러요."}</p>`; },
       r:`상류에 비가 오고 몇 시간 뒤에 아래쪽 강물이 늘어요. 그래서 맑아도 강가는 조심해요.`,
       scene:S=>{ const q=qOf(S), h=60*Math.sqrt(q/QCAP), over=h>60, m=Math.min(h,60), B=[sec("gd",[[-230,0],[-230,60],[-85,60],[-70,12],[70,12],[85,60],[230,60],[230,0]]),sec("wt",[[-70,12],[70,12],[70+m*.3,m],[-70-m*.3,m]],{tone:"acc"}),...house("h1",-160,60,over?"bad":"sun"),...house("h2",160,60,over?"bad":"sun")];
         if(over) B.push(sec("sp",[[-220,60],[220,60],[220,Math.min(h,100)],[-220,Math.min(h,100)]],{y:10,t:50,tone:"acc"}));
         return {B,L:[tag("q",0,0,Math.max(h,60)+30,`${fmt(q)}m³/s`,{tone:over?"bad":"sun"}),tag("lv",-150,0,100,"둑 높이",{tone:"mute"})],W:[{p:[[-230,60,60],[230,60,60]],tone:"mute",over:1}],V:[[-235,-60,0],[235,60,140]]}; }},
      {n:"협곡의 깊이",k:"직접 해보기",h:"조금씩 깎여도 오래 쌓이면 깊어요",legend:"깎는 빠르기는 돌마다 곳마다 달라요. 어림한 예시값이에요.",
       b:`<p>강이 바닥을 해마다 조금씩 깎으면, 아주 긴 시간 뒤에는 깊은 <b>협곡</b>이 돼요. 깊이 = 빠르기 × 시간이에요.</p>`,
       c:S=>ctl(picks("돌의 단단함","rk2",RATE.map(r=>r[0]),S.rk2)+range("흐른 시간","tm",S.tm,0,6,.5,S.tm+"백만 년","지금","600만 년"))+`<p>해마다 ${rate(S)}mm씩 ${S.tm}백만 년이면 <b>${fmt(rate(S)*S.tm*1000)}m</b>예요.</p>`,
       r:`그랜드캐니언은 깊이가 약 1.8km예요. 생긴 시간은 연구마다 다르게 어림해요.`,
       scene:S=>{ const dp=Math.min(rate(S)*S.tm*1000/15,190), H=210, W=15+dp*.7, f=H-dp;
         return {B:[sec("lf",[[-230,0],[-230,H],[-W,H],[-12,f],[-12,0]],{tone:"sun"}),sec("rt",[[12,0],[12,f],[W,H],[230,H],[230,0]],{tone:"sun"}),sec("wt",[[-12,f],[12,f],[12,f+5],[-12,f+5]],{tone:"acc"})],L:[tag("dp",0,0,H+10,`깊이 ${fmt(rate(S)*S.tm*1000)}m`,{tone:"sun"})],V:[[-235,-60,0],[235,60,230]]}; }},
      {n:"강 옆 땅 쓰기",k:"직접 해보기",h:"홍수를 생각해 땅을 골라요",legend:"땅과 물 높이는 강바닥에서 잰 어림값이에요. 오래된 마을은 둑 뒤나 높은 땅에, 낮은 들판은 논밭으로 쓰는 경우가 많아요.",
       b:`<p>강 옆 낮은 들판은 홍수 때 물이 들어와요. 홍수 크기에 맞춰 땅 쓰임을 골라 봐요.</p>`,
       c:S=>{ const [e,f,wet]=stuck(S), t=S.us===0?(wet?"잠기지만 흙이 기름져져요.":"물이 닿지 않아요."):wet?"잠겨요. 사는 곳으로는 위험해요.":"물이 닿지 않아 안전해요."; return ctl(picks("땅","zn",ZN.map(z=>z[0]),S.zn)+picks("홍수","fl",FL.map(z=>z[0]),S.fl)+picks("짓는 것","us",USE,S.us))+`<p>땅 ${e}m, 물 ${f}m예요. ${t}</p>`; },
       scene:S=>{ const [e,f,wet]=stuck(S), X=[-60,60,175], B=[{id:"bs",x:-230,y:-60,z:0,w:460,d:120,h:4},{id:"fp",x:-120,y:-60,z:4,w:120,d:120,h:14,tone:"sun"},{id:"tr",x:0,y:-60,z:4,w:120,d:120,h:44},{id:"hl",x:120,y:-60,z:4,w:110,d:120,h:116,tone:"dark"},{id:"w1",x:-200,y:-60,z:4,w:80,d:120,h:Math.max(2,f*6-4),tone:"acc"}];
         if(f*6>18) B.push({id:"w2",x:-120,y:-60,z:18,w:120,d:120,h:f*6-18,tone:"acc"}); if(f*6>48) B.push({id:"w3",x:0,y:-60,z:48,w:120,d:120,h:f*6-48,tone:"acc"});
         const tone=wet?"bad":"sun", x=X[S.zn], zt=4+[14,44,116][S.zn];
         if(S.us===0) for(let k=0;k<3;k++) B.push({id:"f"+k,x:x-30+k*22,y:-20,z:zt,w:16,d:40,h:6,tone:wet?"bad":"acc"});
         if(S.us===1) B.push(...house("a",x-24,zt,tone),...house("b",x+24,zt,tone));
         if(S.us===2) B.push({id:"hp",x:x-24,y:-24,z:zt,w:48,d:48,h:40,tone,face:"병원",fs:16});
         return {B,L:[tag("st",x,0,zt+60,wet?"잠겨요":"안전해요",{tone:wet?"bad":"sun"}),tag("wl",-160,0,f*6+30,`물 ${f}m`,{tone:"mute"})],V:[[-235,-60,0],[235,60,150]]}; }}
    ]};
})();

/* ═════════ 3. 층층이 쌓인 시간 ═════════ */
const STRATA=(()=>{
  const LT=["sun","","acc","sun",""], LN=["사암","셰일","석회암","사암","셰일"];
  const CASE=[["그냥 쌓인 층",0],["위층이 덮은 맥",1],["모두 뚫은 맥",2]], YOUNG=[0,0,4], OPT=["A","B","C","D","E"];
  const FOS=[["삼엽충","약 5억 년 전~2.5억 년 전의 바다에 살았어요.",[0],"짧은 시기에 널리 퍼져서 시대를 알려 줘요."],["암모나이트","약 4억 년 전~6,600만 년 전의 바다에 살았고 중생대에 특히 흔해요.",[1],"중생대 층이라는 단서가 돼요."],["매머드","약 수십만 년 전~1만 년 전쯤 살았어요.",[2],"가까운 시대를 알려 줘요."],["산호","따뜻하고 얕은 바다에 살아요.",[1],"그 층이 쌓일 때의 환경을 알려 줘요."]];
  const ERA=["고생대층","중생대층","신생대층"], ETONE=["dark","","sun"];
  const ENV=[["깊은 바다 밑",.005],["얕은 바다 밑",.1],["강가 평야",1]];
  const yrs=S=>S.th*1000/ENV[S.ev][1];
  const ISO=[["탄소-14",5730],["칼륨-40",1.25e9],["우라늄-238",4.47e9]];
  const ORD=(()=>{ const a=Array.from({length:64},(_,i)=>i), g=rng(3); for(let i=63;i>0;i--){ const j=Math.floor(g()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; })();
  const EV=[["지구 탄생",45.4],["첫 생명(어림)",37],["산소가 늘기 시작(어림)",24],["큰 동물이 늘기 시작",5.4],["공룡 시대 시작",2.3],["현생 인류",.003]];
  const dayOf=g=>(1-g/45.4)*365;
  const when=g=>{ const d=dayOf(g); if(d>=364){ const h=Math.floor((d-364)*24), m=Math.floor(((d-364)*24%1)*60); return `12월 31일 ${h>=12?"밤 "+(h-12||12):"낮 "+h}시 ${m}분쯤`; } return dateOf(d)+"쯤"; };
  const TH=22, XS=[-220,-180,-140,-100,-60,-20,20,60,100,140,180,220];
  function layers(S){ const f=S.f, ty=S.ty, B=[], u=f/100;
    const dz=x=>ty===0?x*Math.tan(u*.35):ty===1?u*50*Math.cos(x*Math.PI/220):ty===3?x*Math.tan(Math.min(1,f/45)*.28):0, zc=ty===3&&f>=45?95:999, cl=z=>clamp(z,0,175);
    for(let i=0;i<5;i++){ if(ty===3&&i>=3) break; const lo=x=>Math.min(zc,cl(i*TH+10+dz(x))), hi=x=>Math.min(zc,cl((i+1)*TH+10+dz(x)));
      if(ty===2){ const off=u*50, sides=[[[-220,-180,-140,-100,-60,-20,-6],off],[[6,20,60,100,140,180,220],0]]; sides.forEach(([xs,o],k)=>B.push(sec(`b${i}_${k}`,[...xs.map(x=>[x,i*TH+10+o]),...xs.map(x=>[x,(i+1)*TH+10+o]).reverse()],{tone:LT[i]}))); }
      else B.push(sec("b"+i,[...XS.map(x=>[x,lo(x)]),...XS.map(x=>[x,hi(x)]).reverse()],{tone:LT[i]})); }
    if(ty===3){ const g=f>=45?(f-45)/55:0; for(let j=0;j<2;j++) B.push(sec("n"+j,[[-220,95+j*22*g],[220,95+j*22*g],[220,95+(j+1)*22*g],[-220,95+(j+1)*22*g]],{tone:LT[j+3]})); }
    return B; }
  return {id:"strata",title:"층층이 쌓인 시간",sub:"땅속 층을 책장처럼 읽어서 옛날 이야기를 알아내요.",legend:EX,real:"실제로는",key:"지층 화석 부정합 단층 습곡 반감기 방사성 연대 측정 지구 나이",
    init:()=>({step:0,n:3,ca:0,an:-1,fo:0,ev:2,th:20,ty:0,f:40,iso:0,hl:2,pe:0}),enter:()=>{},acts:{},
    changed:(S,k)=>{ if(k==="ca") S.an=-1; },
    goals:[["아래가 먼저 쌓여요",0],["지층 순서 읽기",1],["화석이 알려 주는 것",2],["두께로 시간 어림하기",3],["기울고 끊긴 층",4],["방사성 시계",5],["지구의 나이",6]],
    hud:S=>[[["쌓인 층",S.n+"겹",1],["가장 오래된 층",S.n?"맨 아래":"-",0]],[["물음","가장 늦게 생긴 것은?",0],["내 답",S.an<0?"?":OPT[S.an],1]],[["화석",FOS[S.fo][0],1],["나온 층",FOS[S.fo][2].map(i=>ERA[i]).join(", "),0]],[["두께",S.th+"m",0],["걸린 시간",big(yrs(S))+"년",1]],[["일어난 일",["기울어짐","휘어짐","끊어짐","부정합"][S.ty],1],["힘의 크기",S.f+"%",0]],[["지난 반감기",S.hl/2+"번",0],["남은 부모 원소",Math.round(Math.pow(.5,S.hl/2)*100)+"%",1],["지난 시간",big(S.hl/2*ISO[S.iso][1])+"년",1]],[["사건",EV[S.pe][0],0],["달력",when(EV[S.pe][1]),1]]][S.step],
    steps:[
      {n:"아래가 먼저",k:"직접 해보기",h:"아래층이 먼저 쌓였어요",
       b:`<p>모래와 진흙은 바닥에 한 겹씩 쌓여요. 그래서 보통은 <b>아래층이 더 오래됐고</b> 위층이 더 새로워요.</p>`,
       c:S=>ctl(range("쌓인 시간","n",S.n,0,5,1,S.n+"겹","처음","다섯 겹"))+`<p>${S.n===0?"아직 아무것도 쌓이지 않았어요.":S.n===1?"한 겹이 쌓였어요. 이게 가장 오래된 층이에요.":`맨 아래가 가장 오래되고 맨 위(${S.n}번째)가 가장 새로워요.`}</p>`,
       r:`산이 솟으며 층이 뒤집히면 위아래가 거꾸로일 수 있어요. 그래서 화석도 함께 살펴요.`,
       scene:S=>{ const B=[{id:"bs",x:-150,y:-70,z:0,w:300,d:140,h:24,tone:"dark",face:"기반암",fs:18}]; for(let i=0;i<S.n;i++) B.push({id:"ly"+i,x:-150,y:-70,z:24+i*26,w:300,d:140,h:25,tone:LT[i],face:LN[i],fs:20,grow:1});
         return {B,L:[...(S.n?[tag("t",0,0,24+S.n*26,"가장 새로운 층",{tone:"sun"})]:[]),...(S.n>1?[{id:"o",x:150,y:70,z:26,dy:0,text:"가장 오래된 층",tone:"mute"}]:[])],V:[[-155,-70,0],[155,70,170]]}; }},
      {n:"지층 읽기",k:"직접 해보기",h:"순서를 거꾸로 짚어 봐요",
       b:`<p>층 사이를 뚫고 지나간 <b>맥</b>은 뚫린 층보다 나중에 생겼어요. 맥을 덮은 층은 맥보다 더 나중이에요.</p>`,
       c:S=>{ const opts=OPT.slice(0,S.ca?5:4), ok=S.an===YOUNG[S.ca]; return ctl(picks("그림","ca",CASE.map(c=>c[0]),S.ca)+picks("가장 늦게 생긴 것은?","an",opts,S.an))+`<p>${S.an<0?"그림을 보고 골라 보세요.":ok?["가장 위의 A가 마지막에 쌓였어요.","맥 E를 덮은 A가 가장 새로워요.","E가 모든 층을 뚫었어요. 가장 늦게 생겼어요."][S.ca]:"다시 생각해 봐요. 무엇이 무엇을 자르거나 덮었는지 봐요."}</p>`; },
       scene:S=>{ const ca=S.ca, B=[], N=["A","B","C","D"], tn=["acc","sun","","sun"];
         for(let i=0;i<4;i++){ const z=(3-i)*28, cut=ca===2||(ca===1&&i>0); if(cut){ B.push({id:`l${i}a`,x:-170,y:-60,z,w:158,d:120,h:27,tone:tn[i],face:N[i],fs:20},{id:`l${i}b`,x:12,y:-60,z,w:158,d:120,h:27,tone:tn[i],face:N[i],fs:20}); } else B.push({id:`l${i}a`,x:-170,y:-60,z,w:340,d:120,h:27,tone:tn[i],face:N[i],fs:20}); }
         if(ca>0) B.push({id:"dk",x:-12,y:-60,z:0,w:24,d:120,h:ca===2?122:84,tone:"bad",face:"E",fs:20});
         return {B,L:[tag("q",0,0,128,S.an<0?"가장 늦은 것은?":S.an===YOUNG[ca]?"맞아요":"다시",{tone:S.an<0?"mute":S.an===YOUNG[ca]?"sun":"bad"})],V:[[-175,-60,0],[175,60,130]]}; }},
      {n:"화석",k:"직접 해보기",h:"화석은 시대와 환경을 알려 줘요",legend:"시기는 어림값이에요. 그림 속 층은 세 시대를 단순하게 나타냈어요.",
       b:`<p>짧은 시기에 널리 살았던 생물의 화석(<b>표준화석</b>)은 층의 나이를, 사는 곳이 정해진 생물의 화석은 옛 환경을 알려 줘요.</p>`,
       c:S=>ctl(picks("어떤 화석일까요?","fo",FOS.map(f=>f[0]),S.fo))+`<p>${FOS[S.fo][1]} 그래서 ${FOS[S.fo][3]}</p>`,
       r:`서로 멀리 떨어진 곳의 같은 화석은 두 층이 같은 시대라는 단서가 돼요.`,
       scene:S=>{ const on=FOS[S.fo][2], B=[], L=[]; ERA.forEach((e,i)=>{ const hit=on.includes(i); B.push({id:"e"+i,x:-150,y:-60,z:i*50,w:300,d:120,h:49,tone:hit?ETONE[i]:"ghost",face:e,fs:18}); if(hit){ B.push({id:"fs"+i,x:-125,y:56,z:i*50+10,w:34,d:8,h:30,...WHEEL,tone:"dark"}); L.push({...tag("f"+i,125,60,i*50+25,FOS[S.fo][0],{tone:"sun"}),dy:0}); } });
         return {B,L,V:[[-155,-60,0],[155,70,170]]}; }},
      {n:"두께와 시간",k:"직접 해보기",h:"층의 두께로 시간을 어림해요",legend:"쌓이는 빠르기는 곳마다 달라요. 어림한 예시값을 썼어요.",
       b:`<p>한 곳에서 층이 쌓이는 빠르기를 알면, <b>두께 ÷ 빠르기</b>로 걸린 시간을 어림할 수 있어요.</p>`,
       c:S=>ctl(picks("어디에 쌓였나요?","ev",ENV.map(e=>e[0]),S.ev)+range("층의 두께","th",S.th,0,100,5,S.th+"m","얇게","두껍게"))+`<p>해마다 ${ENV[S.ev][1]}mm씩 쌓이면 ${S.th}m는 약 <b>${big(yrs(S))}년</b>이 걸려요.</p>`,
       r:`중간에 깎여 없어진 층이 있으면 실제 시간이 더 길어요. 이 틈은 뒤에서 만나요.`,
       scene:S=>{ const h=Math.max(4,S.th*1.4), lg=yrs(S)>0?Math.max(4,(Math.log10(yrs(S))-1.5)*30):4;
         return {B:[{id:"st",x:-150,y:-60,z:0,w:100,d:120,h,tone:"sun",face:h>=30?S.th+"m":"",fs:20,grow:1},{id:"tm",x:50,y:-60,z:0,w:100,d:120,h:lg,tone:"acc",grow:1}],L:[tag("a",-100,0,h+8,"층 두께 "+S.th+"m"),tag("b",100,0,lg+8,big(yrs(S))+"년",{tone:"sun"}),{id:"nt",x:100,y:70,z:0,dy:30,text:"시간 막대는 10배씩 커지는 눈금",tone:"mute"}],V:[[-155,-60,0],[155,60,170]]}; }},
      {n:"기울고 끊겨요",k:"직접 해보기",h:"힘을 받은 층은 모습이 변해요",legend:"층이 변하는 모습을 단순하게 그린 그림이에요.",
       b:`<p>땅이 힘을 받으면 층이 기울고(<b>경사</b>), 휘고(<b>습곡</b>), 끊어져요(<b>단층</b>). 깎인 뒤 새로 덮이면 <b>부정합</b>이에요.</p>`,
       c:S=>ctl(picks("무슨 일이 있었나요?","ty",["기울어짐","휘어짐","끊어짐","부정합"],S.ty)+range("힘의 크기","f",S.f,0,100,5,S.f+"%","없음","아주 큼"))+`<p>${["층이 한쪽으로 기울었어요. 먼저 평평하게 쌓였던 거예요.","층이 물결처럼 휘었어요. 옆에서 밀렸어요.","층이 끊겨 어긋났어요. 끊긴 면이 단층면이에요.",S.f<45?"먼저 아래 층이 기울어요. 힘을 더 줘 봐요.":"깎여 평평해진 면 위에 새 층이 쌓였어요. 그 사이에 시간 틈이 있어요."][S.ty]}</p>`,
       r:`부정합 면은 그 사이 오랜 시간이 기록되지 않았다는 뜻이에요.`,
       scene:S=>({B:layers(S),L:S.ty===3&&S.f>=45?[tag("un",0,0,102,"부정합 면",{tone:"sun"})]:S.ty===2&&S.f>10?[tag("fl",0,0,130,"단층",{tone:"bad"})]:[],V:[[-225,-60,0],[225,60,170]]})},
      {n:"방사성 시계",k:"직접 해보기",h:"원소가 반씩 변해요",legend:"원자 64개로 그린 그림이에요. 반감기 몇 번이 지났는지 계산했어요.",
       b:`<p>어떤 원소는 일정한 시간마다 반씩 다른 원소로 변해요. 이 시간이 <b>반감기</b>예요. 남은 양으로 나이를 알아내요.</p>`,
       c:S=>{ const n=S.hl/2, f=Math.pow(.5,n); return ctl(picks("원소","iso",ISO.map(i=>i[0]),S.iso)+range("지난 반감기","hl",S.hl,0,12,1,n+"번","0번","6번"))+`<p>반감기는 ${big(ISO[S.iso][1])}년이에요. ${n}번이면 <b>${big(n*ISO[S.iso][1])}년</b>이 지나 ${(f*100).toFixed(f<.1?1:0)}%가 남아요.</p>`; },
       r:`탄소-14는 5만 년쯤보다 오래된 것에는 너무 적게 남아서 못 써요. 원자가 변하는 일은 particle 앱에서 자세히 봐요.`,
       scene:S=>{ const keep=Math.round(64*Math.pow(.5,S.hl/2)), B=[]; ORD.forEach((o,i)=>B.push({id:"a"+i,x:-112+(i%8)*28,y:-112+Math.floor(i/8)*28,z:0,w:24,d:24,h:12,tone:ORD.indexOf(i)<keep?"sun":"acc"}));
         return {B,L:[tag("k",0,0,22,`남은 부모 원소 ${keep}개`,{tone:"sun"})],V:[[-115,-115,0],[115,115,40]]}; }},
      {n:"지구의 나이",k:"직접 해보기",h:"45억 년을 1년 달력으로 줄여요",legend:"사건의 시기는 어림값이에요. 달력은 45억 4천만 년을 1년으로 줄여 계산했어요.",
       b:`<p>지구는 약 <b>45억 4천만 년</b> 전에 생겼다고 봐요. 가장 오래된 운석과 땅속 돌의 방사성 시계로 어림해요.</p>`,
       c:S=>ctl(picks("무슨 일이 있었나요?","pe",["탄생","생명","산소","동물","공룡","사람"],S.pe))+`<p>${EV[S.pe][0]}은 1년 달력으로 <b>${when(EV[S.pe][1])}</b>이에요. ${S.pe===5?"사람의 역사는 달력의 마지막 한 시간도 안 돼요.":"사람이 나오기 한참 전이에요."}</p>`,
       r:`공룡 시대가 시작된 때도 달력으로는 12월 중순이에요. 지구의 시간은 이렇게 아주 길어요.`,
       scene:S=>{ const B=Array.from({length:12},(_,i)=>({id:"mo"+i,x:-216+i*36,y:-30,z:0,w:34,d:60,h:14,tone:i%2?"":"sun"}));
         EV.forEach(([,g],i)=>{ const x=-216+dayOf(g)/365*432, sel=i===S.pe; B.push({id:"pn"+i,x:Math.min(x,208),y:-8,z:14,w:8,d:16,h:sel?70:26,tone:sel?"bad":"dark"}); });
         return {B,L:[tag("e",Math.min(-216+dayOf(EV[S.pe][1])/365*432,200),0,92,when(EV[S.pe][1]),{tone:"sun"}),tag("a",-200,0,14,"1월 1일",{tone:"mute"}),{id:"b",x:200,y:0,z:0,dy:36,text:"12월 31일",tone:"mute"}],V:[[-220,-30,0],[220,30,100]]}; }}
    ]};
})();

/* ═════════ 4. 얼음이 흐른다 ═════════ */
const ICE_=(()=>{
  const rho=d=>917-(917-350)*Math.exp(-d/30), stage=r=>r<550?0:r<830?1:2, SN=["눈","굳어 가는 눈(퍼언)","빙하 얼음"];
  const flow=(H,a)=>{ const t=917*9.81*H*Math.sin(a*Math.PI/180); return 1.2e-24*Math.pow(t,3)*H*3.156e7; };
  const ELA=dT=>2800+150*dT, TOP=3400, term=dT=>Math.min(TOP,Math.max(1500,ELA(dT)-.6*(TOP-ELA(dT)))), zOf=e=>20+(e-1500)*.0895;
  const SHEET=[["그린란드",2.9e6,"약 7m"],["남극",2.65e7,"약 58m"]], OC=3.61e8, rise=S=>SHEET[S.sh][1]*.917/OC*1000*S.pc/100;
  const AGE=[[0,0],[500,8000],[1000,25000],[1500,55000],[2000,95000],[2500,125000],[3000,140000]];
  const ageAt=d=>{ for(let i=1;i<AGE.length;i++) if(d<=AGE[i][0]) return lerp(AGE[i-1][1],AGE[i][1],(d-AGE[i-1][0])/(AGE[i][0]-AGE[i-1][0])); return AGE.at(-1)[1]; };
  const warm=a=>a<11700||(a>=116000&&a<130000), CO=a=>warm(a)?[260,290]:[180,220];
  const prof=(x,t)=>{ const a=Math.abs(x), V=10+a*.75; if(t===0) return V; const U=150*Math.pow(Math.min(1,a/175),6); return lerp(V,U,t); };
  const isU=S=>S.gv>0&&S.s3>=50;
  return {id:"ice",title:"얼음이 흐른다",sub:"눈이 얼음이 되어 천천히 흐르며 땅을 깎는 모습을 따라가요.",legend:EX,real:"실제로는",key:"빙하 빙산 얼음 U자 계곡 만년설 빙상 극지방 빙하기 얼음 코어 눈",
    init:()=>({step:0,dp:20,t:0,H:150,al:4,s3:0,gv:0,dT:0,wt:0,sz:60,sh:0,pc:50,cd:1500}),enter:S=>{ S.t=0; },
    acts:{run:(S,dt)=>{ S.t+=dt; }},
    goals:[["눈이 얼음이 되는 길",0],["빙하가 흐르는 속도",1],["U자 계곡이 생기는 까닭",2],["기후와 빙하의 끝",3],["빙산이 뜨는 부피",4],["극지방의 얼음",5],["얼음 속 옛 공기",6]],
    hud:S=>[[["깊이",S.dp+"m",0],["밀도",Math.round(rho(S.dp))+"kg/m³",1],["상태",SN[stage(rho(S.dp))],1]],[["얼음 두께",S.H+"m",0],["흐르는 속도","1년에 "+fmt(flow(S.H,S.al))+"m",1]],[["계곡 모양",isU(S)?"U자":"V자",1],["얼음이 머문 정도",S.gv?Math.round(S.s3)+"%":"없음",0]],[["기온 변화",(S.dT>0?"+":"")+S.dT+"℃",0],["빙하 길이",((TOP-term(S.dT))/200).toFixed(1)+"km",1],["얼음",(TOP-term(S.dT))<=0?"다 사라짐":"남아 있어요",0]],[["물 위로",((1-917/[1025,1000][S.wt])*100).toFixed(1)+"%",1],["물 속",(917/[1025,1000][S.wt]*100).toFixed(1)+"%",1]],[["얼음",SHEET[S.sh][0],0],["녹은 비율",S.pc+"%",0],["바다 높이",rise(S).toFixed(1)+"m",1]],[["깊이",fmt(S.cd)+"m",0],["나이",big(ageAt(S.cd))+"년",1],["이산화탄소",CO(ageAt(S.cd)).join("~")+"ppm",1]]][S.step],
    steps:[
      {n:"눈에서 얼음",k:"직접 해보기",h:"눈이 쌓여 눌리면 얼음이 돼요",legend:"밀도 변화는 어림식으로 계산했어요. 곳에 따라 깊이가 달라요.",
       b:`<p>녹지 않고 쌓이는 눈은 위에 눌려 알갱이가 붙고 빈틈이 줄어요. 중간 단계가 <b>퍼언</b>이고, 끝에는 푸른 <b>빙하 얼음</b>이 돼요.</p>`,
       c:S=>{ const r=rho(S.dp); return ctl(range("눈 속 깊이","dp",S.dp,0,100,5,S.dp+"m","표면","100m"))+`<p>밀도는 ${Math.round(r)}kg/m³예요. ${["아직 눈이에요.","눈과 얼음 사이의 퍼언이에요.","빈틈이 막힌 빙하 얼음이에요."][stage(r)]} 물은 1,000이에요.</p>`; },
       r:`춥고 눈이 적은 곳은 얼음이 되는 데 수백 년이 걸리고, 눈이 많은 따뜻한 곳은 훨씬 빨라요.`,
       scene:S=>{ const B=[]; for(let i=0;i<11;i++){ const r=rho(i*10); B.push({id:"d"+i,x:-150,y:-40,z:150-i*14,w:r/917*300,d:80,h:13,tone:["","sun","acc"][stage(r)]}); } B.push({id:"mk",x:-170,y:-48,z:150-S.dp/10*14,w:16,d:96,h:5,tone:"bad"});
         return {B,L:[tag("tp",0,0,168,SN[stage(rho(S.dp))],{tone:"sun"}),tag("m",-110,60,Math.max(4,150-S.dp/10*14),S.dp+"m",{tone:"mute"})],V:[[-175,-50,0],[160,50,170]]}; }},
      {n:"흐르는 얼음",k:"직접 해보기",h:"단단한 얼음이 천천히 흘러요",auto:["run",16],legend:"얼음 흐름을 어림하는 식(글렌의 법칙)으로 계산했어요. 그림의 움직임은 실제보다 훨씬 빨라요.",
       b:`<p>얼음은 단단해 보여도 무게에 눌려 아주 천천히 흘러요. 두꺼울수록, 비탈이 가파를수록 빨라요.</p>`,
       c:S=>ctl(range("얼음 두께","H",S.H,50,300,10,S.H+"m","얇게","두껍게")+range("비탈","al",S.al,1,8,1,S.al+"도","완만","가파름")+playBtn("run","흐르게 하기",16))+`<p>1년에 약 <b>${fmt(flow(S.H,S.al))}m</b> 흘러요. ${flow(S.H,S.al)>100?"하루에 30cm가 넘게 가는 속도예요.":"걸음보다 훨씬 느려요."}</p>`,
       r:`얼음이 바닥에서 미끄러지는 움직임까지 더하면 실제 속도는 더 빨라질 수 있어요.`,
       scene:S=>{ const a=S.al*Math.PI/180, zA=60+440*Math.tan(a)*.7, h=S.H*.4, v=Math.min(1,Math.sqrt(flow(S.H,S.al)/400)), B=[sec("gd",[[-230,0],[-230,zA],[210,60],[210,0]],{tone:"dark"}),sec("ic",[[-230,zA],[210,60],[210,60+h*.4],[-230,zA+h]],{tone:"acc"})];
         for(let k=0;k<5;k++){ const q=((S.t*v*.25+k/5)%1), x=-220+q*420, z=lerp(zA,60,q)+h*lerp(1,.4,q)+2; B.push({id:"sk"+k,x:x-4,y:-6,z,w:8,d:12,h:16,tone:"bad"}); }
         return {B,L:[tag("v",0,0,zA+h+20,`1년에 ${fmt(flow(S.H,S.al))}m`,{tone:"sun"})],V:[[-235,-60,0],[215,60,zA+h+30]]}; }},
      {n:"U자 계곡",k:"직접 해보기",h:"빙하가 지나면 계곡이 U자가 돼요",legend:"계곡 단면을 단순하게 그렸어요.",
       b:`<p>강은 바닥을 깎아 <b>V자</b> 계곡을, 빙하는 바닥과 옆을 함께 깎아 <b>U자</b> 계곡을 만들어요.</p>`,
       c:S=>ctl(picks("무엇이 지나갔나요?","gv",["강만","빙하","빙하 + 바닷물"],S.gv)+(S.gv?GAP+range("얼음이 머문 시간","s3",S.s3,0,100,10,Math.round(S.s3)+"%","짧게","오래"):""))+`<p>${S.gv===0?"강물이 바닥만 깎아 V자예요.":S.gv===1?"얼음이 옆과 바닥을 깎아 평평한 바닥에 가파른 벽이 돼요.":"바다가 U자 계곡을 채우면 좁고 깊은 바다 골짜기(<b>피오르</b>)가 돼요."}</p>`,
       r:`곁 골짜기는 본 계곡보다 높이 걸린 모양(현곡)이 되어 폭포가 생기기도 해요.`,
       scene:S=>{ const t=S.gv?S.s3/100:0, xs=Array.from({length:17},(_,i)=>-200+i*25), z=x=>prof(x,t);
         const L=xs.filter(x=>x<=0), R=xs.filter(x=>x>=0), pl=[[-230,0],[-230,175],[-200,Math.min(175,z(-200))],...L.slice(1).map(x=>[x,z(x)]),[0,0]], pr=[[0,0],...R.slice(0,-1).map(x=>[x,z(x)]),[200,Math.min(175,z(200))],[230,175],[230,0]];
         const out=[sec("lf",pl,{tone:"sun"}),sec("rt",pr,{tone:"sun"})]; if(S.gv===1&&t>0) out.push(sec("ic",[[-100,z(-100)],[0,z(0)],[100,z(100)],[100,z(100)+20],[-100,z(-100)+20]],{tone:"acc",y:-30,t:60})); if(S.gv===2) out.push(sec("sw",[[-125,0],[125,0],[125,70],[-125,70]],{tone:"acc",y:-30,t:60}));
         return {B:out,L:[tag("sh",0,0,190,isU(S)?"U자":"V자",{tone:"sun"})],V:[[-235,-60,0],[235,60,185]]}; }},
      {n:"빙하의 끝",k:"직접 해보기",h:"따뜻해지면 빙하가 짧아져요",legend:"기온이 1℃ 오를 때 눈이 녹는 높이가 약 150m 오른다고 보고 단순하게 계산했어요.",
       b:`<p>눈이 쌓이는 윗부분과 녹는 아랫부분의 경계가 <b>평형선</b>이에요. 따뜻해지면 평형선이 올라가서 빙하 끝이 물러나요.</p>`,
       c:S=>{ const len=(TOP-term(S.dT))/200; return ctl(range("평균 기온 변화","dT",S.dT,-2,4,.5,(S.dT>0?"+":"")+S.dT+"℃","추워짐","더워짐"))+`<p>${len<=0?"평형선이 산꼭대기를 넘어서 얼음이 거의 사라져요.":`빙하 길이는 약 <b>${len.toFixed(1)}km</b>예요. 끝은 해발 ${fmt(term(S.dT))}m예요.`}</p>`; },
       r:`산악 빙하가 줄면 녹은 물이 강으로 흘러서, 한동안은 강물이 늘고 나중에는 줄 수 있어요.`,
       scene:S=>{ const tz=zOf(term(S.dT)), xt=-230+(TOP-term(S.dT))/1900*460, ez=zOf(ELA(S.dT)), xe=-230+(TOP-ELA(S.dT))/1900*460, B=[sec("mt",[[-230,0],[-230,zOf(TOP)],[230,zOf(1500)],[230,0]],{tone:"dark"})];
         if(xt>-200) B.push(sec("ic",[[-230,zOf(TOP)],[xt,tz],[xt,tz+2],[-230,zOf(TOP)+26]],{tone:"acc"}));
         return {B,W:[{p:[[xe,-60,ez+12],[xe,60,ez+12]],tone:"sun",over:1}],L:[tag("el",xe,0,ez+30,"평형선",{tone:"sun"}),...(xt>-130?[tag("en",xt,0,tz+20,"빙하 끝",{tone:"mute"})]:[])],V:[[-235,-60,0],[235,60,zOf(TOP)+40]]}; }},
      {n:"빙산의 부피",k:"직접 해보기",h:"물 위에 뜬 건 일부뿐이에요",legend:"얼음 밀도 917kg/m³, 바닷물 1,025, 민물 1,000으로 계산했어요.",
       b:`<p>얼음은 물보다 가벼워서 떠요. 물에 잠기는 부피는 <b>얼음 밀도 ÷ 물 밀도</b>예요.</p>`,
       c:S=>{ const w=[1025,1000][S.wt], sub=917/w; return ctl(picks("어떤 물에 띄울까요?","wt",["바닷물","민물"],S.wt)+range("빙산의 크기","sz",S.sz,30,120,10,S.sz+"m","작게","크게"))+`<p>${S.sz}m 높이의 빙산은 <b>${(sub*100).toFixed(1)}%</b>가 물속에 잠겨요. 위로는 ${(S.sz*(1-sub)).toFixed(1)}m만 보여요.</p>`; },
       r:`바다에 뜬 얼음이 녹아도 바다 높이는 거의 변하지 않아요. 땅 위의 얼음이 녹아 흘러들 때만 올라가요.`,
       scene:S=>{ const w=[1025,1000][S.wt], sub=917/w, a=S.sz*(1-sub)*1.2, b=S.sz*sub*1.2;
         return {B:[{id:"ub",x:-70,y:-70,z:-b,w:140,d:140,h:b,tone:"ghost",face:"빙산",fs:20},{id:"ua",x:-70,y:-70,z:0,w:140,d:140,h:a,tone:"acc"},{id:"sf",x:-230,y:-110,z:-2,w:460,d:220,h:2,tone:"acc thin"}],L:[tag("up",0,0,a+8,`물 위 ${(100-sub*100).toFixed(1)}%`,{tone:"sun"}),{id:"dn",x:130,y:70,z:-b/2,dy:0,text:`물속 ${(sub*100).toFixed(1)}%`,tone:"mute"}],V:[[-235,-110,-b-10],[235,110,a+20]]}; }},
      {n:"극지방의 얼음",k:"직접 해보기",h:"얼음 덩어리가 다 녹으면?",legend:"얼음 부피로 바다 높이를 단순하게 계산했어요. 실제로는 바다 밑 얼음 등 때문에 값이 조금 달라요.",
       b:`<p>그린란드와 남극에는 두꺼운 얼음(<b>빙상</b>)이 있어요. 땅 위의 이 얼음이 녹아 바다로 흘러가면 바다 높이가 올라가요.</p>`,
       c:S=>{ const [n,v,r]=SHEET[S.sh]; return ctl(picks("어느 얼음일까요?","sh",SHEET.map(s=>s[0]),S.sh)+range("녹는 비율","pc",S.pc,0,100,10,S.pc+"%","그대로","모두"))+`<p>${n}의 얼음은 약 ${big(v)}㎦예요. ${S.pc}%가 녹으면 바다는 <b>${rise(S).toFixed(1)}m</b>쯤 올라요. 연구가 어림한 전체 값은 ${r}예요.</p>`; },
       r:`한꺼번에 녹지는 않아요. 몇백 년에서 몇천 년에 걸쳐 일어나는 일이에요.`,
       scene:S=>{ const [,v]=SHEET[S.sh], rest=1-S.pc/100, h=v/2.65e7*150*rest+4;
         return {B:[{id:"ic",x:-150,y:-70,z:0,w:140,d:140,h,tone:"acc"},{id:"oc",x:30,y:-70,z:0,w:120,d:140,h:20+rise(S)*1.2,tone:"acc thin",face:"바다",fs:20}],L:[tag("a",-110,0,h+10,SHEET[S.sh][0]+" "+Math.round(rest*100)+"% 남음",{tone:"sun"}),tag("b",90,0,40,"바다 +"+rise(S).toFixed(1)+"m",{tone:"mute"})],V:[[-155,-70,0],[155,70,170]]}; }},
      {n:"옛 공기",k:"직접 해보기",h:"얼음 속에 옛 공기가 갇혀 있어요",legend:"깊이와 나이의 관계는 곳마다 달라서 어림한 예시예요. 이산화탄소 값은 대략적인 범위예요.",
       b:`<p>눈이 얼음이 될 때 공기 방울이 갇혀요. 깊이 구멍을 뚫어 얼음 기둥(<b>얼음 코어</b>)을 꺼내면 옛 공기를 잴 수 있어요.</p>`,
       c:S=>{ const a=ageAt(S.cd), c=CO(a); return ctl(range("얼음 기둥 깊이","cd",S.cd,0,3000,100,fmt(S.cd)+"m","표면","3,000m"))+`<p>약 <b>${big(a)}년</b> 전의 공기예요. 이산화탄소는 약 ${c[0]}~${c[1]}ppm이고, ${warm(a)?"따뜻한 시기":"추운 시기"}예요. 지금은 약 420ppm이에요.</p>`; },
       r:`얼음 코어는 남극과 그린란드에서 얻어요. 깊을수록 눌려서 한 해의 층이 얇아져요.`,
       scene:S=>{ const a=ageAt(S.cd), c=CO(a), B=[]; for(let i=0;i<12;i++) B.push({id:"cl"+i,x:-170,y:-30,z:150-i*12,w:60,d:60,h:11,tone:i%2?"":"acc",...CYL});
         B.push({id:"cm",x:-174,y:-34,z:150-S.cd/3000*132-3,w:68,d:68,h:6,tone:"bad",...CYL},{id:"b1",x:-20,y:-30,z:0,w:60,d:60,h:c[1]*.4,tone:warm(a)?"sun":"acc",grow:1},{id:"b2",x:100,y:-30,z:0,w:60,d:60,h:420*.4,tone:"bad",grow:1});
         return {B,L:[{...tag("l1",10,0,c[1]*.4+8,`그때 약 ${c[1]}ppm`),dy:-16},tag("l2",130,0,420*.4+64,"지금 약 420ppm",{tone:"bad"}),tag("l0",-140,0,168,"얼음 기둥",{tone:"mute"})],V:[[-175,-35,0],[165,35,240]]}; }}
    ]};
})();

return [ROCK,RIVER,STRATA,ICE_];
})();

/* ═════════ 기존 레슨에 이어 붙이는 단계 ═════════ */
{ const fmt=num, sec=(id,pt,o={})=>prism(id,pt,{y:-60,t:120,...o}), tag=(id,x,y,z,text,o={})=>({id,x,y,z,dy:-26,text,...o});
{ // ───── 판의 이동: 열점과 해저의 나이
  const SPD=[5,8,10], BORN=[0,1.5,3,4.5], HX=60, KMPX=.45, RT=[1,2.5,5];
  const age=(km,r)=>km/(r*10);
  more(KEEP["plates"],{init:{hv:1,ht:5,rt:1,dk:1200},goals:[["열점이 만드는 섬의 줄",0],["바다 바닥의 나이",1]],steps:[
    {n:"열점",k:"직접 해보기",h:"움직이는 판 위에 섬이 줄지어요",legend:"섬이 생기는 간격은 설명하려고 정한 예시예요. 판 속도는 어림값이에요.",
     b:`<p>맨틀 깊은 곳에서 뜨거운 덩어리가 솟는 자리를 <b>열점</b>이라고 해요. 판이 그 위를 지나면 화산섬이 줄지어 생겨요.</p>`,
     c:S=>{ const v=SPD[S.hv]; return ctl(picks("판의 속도","hv",SPD.map(s=>`1년에 ${s}cm`),S.hv)+range("지난 시간","ht",S.ht,0,6,.5,S.ht+"백만 년","지금","600만 년"))+`<p>가장 오래된 섬은 열점에서 <b>${fmt(v*10*S.ht)}km</b> 떨어졌어요.</p>`; },
     r:`하와이 섬들이 이런 줄이에요. 열점 위 섬만 화산이 살아 있어요.`,
     hud:S=>[["판의 속도",`1년에 ${SPD[S.hv]}cm`,0],["가장 오래된 섬까지",fmt(SPD[S.hv]*10*S.ht)+"km",1]],
     scene:S=>{ const v=SPD[S.hv], B=[{id:"mn",x:-230,y:-60,z:0,w:460,d:120,h:34,tone:"sun",face:"맨틀",fs:20},sec("pl",[[-230,34],[230,34],[230,58],[-230,58]]),rod("pm",[HX,0],[HX,40],{width:16,y:-8,t:16,tone:"bad"})], L=[];
       BORN.forEach((t,i)=>{ const ag=S.ht-t; if(ag<0) return; const x=HX-v*10*ag*KMPX, h=10+55*Math.exp(-ag/2.5), hot=ag<.3; B.push(sec("v"+i,[[x-26,58],[x,58+h],[x+26,58]],{y:-24,t:48,tone:hot?"bad":"dark"})); });
       const x0=HX-v*10*S.ht*KMPX; L.push(tag("hs",HX,0,24,"열점",{tone:"bad"})); if(HX-x0>90) L.push(tag("od",x0,0,86,"가장 오래된 섬",{tone:"mute"}));
       return {B,W:[{p:[[210,0,70],[140,0,70]],tone:"sun",arrow:1,over:1}],L,V:[[-235,-60,0],[235,60,130]]}; }},
    {n:"바다 바닥 나이",k:"직접 해보기",h:"멀수록 바다 바닥이 늙어요",legend:"바다 바닥이 양쪽으로 같은 빠르기로 퍼진다고 보고 계산했어요.",
     b:`<p>바다 밑 산맥(<b>해령</b>)에서는 새 바다 바닥이 생겨 양쪽으로 퍼져요. <b>거리 ÷ 속도</b>로 바다 바닥의 나이를 구해요.</p>`,
     c:S=>{ const a=age(S.dk,RT[S.rt]); return ctl(picks("한쪽으로 퍼지는 속도","rt",RT.map(r=>`1년에 ${r}cm`),S.rt)+range("해령에서 떨어진 거리","dk",S.dk,0,3000,100,fmt(S.dk)+"km","가까이","멀리"))+`<p>${fmt(S.dk)}km ÷ ${RT[S.rt]}cm/년 = <b>${a.toFixed(0)}백만 년</b>이에요. 이 시간표로 대륙이 갈라진 때도 어림해요.</p>`; },
     r:`대서양은 약 2억 년 전부터 열렸다고 봐요. 지금 바다 바닥은 대부분 2억 년보다 젊어요.`,
     hud:S=>[["거리",fmt(S.dk)+"km",0],["바다 바닥 나이",age(S.dk,RT[S.rt]).toFixed(0)+"백만 년",1]],
     scene:S=>{ const r=RT[S.rt], wb=20*r*10, B=[{id:"rg",x:-12,y:-60,z:0,w:24,d:120,h:30,tone:"bad"}], k=S.dk*.075, n=Math.ceil(3000/wb);
       for(let i=0;i<n;i++){ const a=i*wb*.075, w=Math.min(wb*.075,225-a); if(w<=0) break; for(const [s,nm] of [[1,"R"],[-1,"L"]]) B.push({id:nm+i,x:s>0?12+a:-12-a-w,y:-60,z:0,w,d:120,h:12,tone:i%2?"sun":"acc"}); }
       B.push({id:"mk",x:12+k-3,y:-62,z:12,w:6,d:124,h:60,tone:"bad"});
       return {B,L:[{...tag("r0",0,60,0,"해령",{tone:"bad"}),dy:30},tag("ag",12+k,0,76,age(S.dk,r).toFixed(0)+"백만 년",{tone:"sun"}),{...tag("nt",-170,60,0,"한 칸이 2천만 년",{tone:"mute"}),dy:30}],V:[[-240,-60,0],[240,60,90]]}; }}
  ]});
}
{ // ───── 지진: 쓰나미와 대피
  const V=198, WALK=70;
  const tArr=D=>D*1000/V/60, tMe=c=>(c?0:10)+1+800/WALK;
  more(KEEP["quake"],{init:{dd:300,ac:0},goals:[["쓰나미가 달려오는 시간",0]],steps:[
    {n:"쓰나미 대피",k:"직접 해보기",h:"파도보다 먼저 높은 곳으로",legend:"깊이 4,000m 바다에서 파도 속도 √(9.8×깊이)로 어림했어요. 높은 곳까지 걷기 800m, 알아채기 1분, 경보 기다리기 10분으로 봤어요.",
     b:`<p>바다 밑에서 큰 지진이 나면 <b>쓰나미</b>가 깊은 바다에서 비행기만큼 빠르게 와요. 크게 흔들리면 경보를 기다리지 말고 높은 곳으로 가요.</p>`,
     c:S=>{ const a=tArr(S.dd), m=tMe(S.ac), ok=m<a; return ctl(range("진원에서 해안까지","dd",S.dd,50,800,50,S.dd+"km","가까움","멂")+picks("행동","ac",["경보를 기다려요","바로 높은 곳으로"],S.ac))+`<p>파도는 약 <b>${a.toFixed(0)}분</b> 뒤에 와요. 나는 약 <b>${m.toFixed(0)}분</b> 걸려요. ${ok?"파도보다 먼저 도착해요.":"늦어요. 더 일찍 움직여야 해요."}</p>`; },
     r:`바닷가에 가까운 곳에서 난 지진은 몇 분 안에 닥칠 수 있어요. 흔들림이 길고 크면 바로 움직여요.`,
     hud:S=>[["파도가 닿는 때",tArr(S.dd).toFixed(0)+"분",1],["내가 도착하는 때",tMe(S.ac).toFixed(0)+"분",1]],
     scene:S=>{ const a=tArr(S.dd), m=tMe(S.ac), ok=m<a;
       return {B:[{id:"wv",x:-230,y:-110,z:0,w:a*4,d:70,h:22,tone:"acc"},{id:"me",x:-230,y:30,z:0,w:m*4,d:70,h:22,tone:ok?"sun":"bad"}],W:[{p:[[-230+a*4,-130,24],[-230+a*4,110,24]],tone:"bad",over:1}],L:[tag("a",-230+a*2,-75,22,`파도 ${a.toFixed(0)}분`,{tone:"mute"}),tag("m",-230+m*2,65,22,`나 ${m.toFixed(0)}분`,{tone:ok?"sun":"bad"})],V:[[-235,-130,0],[40,110,40]]}; }}
  ]});
}
}
