"use strict";
/* ═════════ 1장 길과 이동 ═════════
   새 부품 3개: city1Signal(신호등), city1Bus(버스), city1Tree(나무) */
ART.city1Signal=(w,d,h,o)=>{
  const lamp=o.lamp||"r", ls=o.ped?[["r","#ff5a4a"],["g","#4ade80"]]:[["r","#ff5a4a"],["y","#ffc94d"],["g","#4ade80"]], n=ls.length, Y=d*.75;
  let s=cube(w*.44,d*.4,0,w*.12,d*.2,h*.66,MAT.steel)+cube(0,d*.25,h*.56,w,d*.5,h*.44,MAT.navy);
  ls.forEach(([k,c],i)=>{ s+=onF(w*(.08+.84*i/n+.03),h*.62,w*.84/n*.78,h*.32,Y,k===lamp?c:"#46536c",k===lamp?'class="n led l0"':NOL); });
  return s;
};
SIZE.city1Signal=[40,26,88];
ART.city1Bus=(w,d,h,o)=>{
  const m=mat(o,"green"), n=o.n||5, ww=w*.72/n;
  let s=cube(w*.12,d*.84,0,w*.14,d*.16,7,MAT.navy)+cube(w*.7,d*.84,0,w*.14,d*.16,7,MAT.navy)+cube(0,0,5,w,d,h-5,m)+onT(w*.04,d*.12,w*.92,d*.76,h,"rgba(255,255,255,.3)")+onF(0,5,w,h*.14,d,"rgba(255,255,255,.55)");
  for(let i=0;i<n;i++) s+=onF(w*.05+i*(ww+w*.02),h*.42,ww,h*.38,d,"#16203a",'class="k"');
  s+=onF(w*.8,h*.1,w*.1,h*.64,d,"rgba(255,255,255,.5)",'class="k"')+onR(d*.1,h*.36,d*.8,h*.46,w,"#16203a",'class="k"');
  return s+onR(d*.12,h*.12,d*.2,h*.1,w,"#ffe9a8")+onR(d*.68,h*.12,d*.2,h*.1,w,"#ffe9a8");
};
SIZE.city1Bus=[104,28,38];
ART.city1Tree=(w,d,h)=>cyl(w/2,d/2,0,w*.07,h*.36,MAT.card)+cyl(w/2,d/2,h*.24,w*.4,h*.3,MAT.green)+cyl(w/2,d/2,h*.5,w*.28,h*.3,["#8ccf9f","#63b57d","#3f8d58"]);
SIZE.city1Tree=[40,40,70];

const [WALK_,ROUNDABOUT,BUS,PARKING]=(()=>{
/* ───────── 공통 도우미 ───────── */
const r1=v=>+v.toFixed(1), tau=2*Math.PI, rad=a=>a*Math.PI/180;
const blk=(id,x,y,z,w,d,h,tone="",o={})=>({id,x,y,z,w,d,h,tone,...o});
const drumB=(id,x,y,z,dia,h,tone="")=>blk(id,x-dia/2,y-dia/2,z,dia,dia,h,tone,CYL);
const RECT=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]], CP=[[-.5,-.5],[.36,-.5],[.5,-.32],[.5,.32],[.36,.5],[-.5,.5]];
const strip=(id,cx,cy,len,wid,rot,tone="dark",z=-6,h=6)=>blk(id,cx-len/2,cy-wid/2,z,len,wid,h,tone,{p:RECT,rot});
const car=(id,x,y,rot,tone,k=1)=>[blk(id,x-11*k,y-6*k,1,22*k,12*k,7,tone,{p:CP,rot}),blk(id+"r",x-6*k,y-5*k,8,12*k,10*k,5,"thin",{p:CP,rot})];
const road=(id,x,y,w,d)=>blk(id,x,y,-6,w,d,6,"dark");
const walkway=(id,x,y,w,d)=>blk(id,x,y,-4,w,d,4,"");
const mark=(id,x,y,w,d)=>blk(id,x,y,0,w,d,1,"thin");
const dashX=(id,x0,x1,y,step=40,len=18)=>{ const a=[]; for(let x=x0,i=0;x+len<=x1;x+=step,i++) a.push(mark(id+i,x,y-1.5,len,3)); return a; };
const dashY=(id,y0,y1,x,step=40,len=18)=>{ const a=[]; for(let y=y0,i=0;y+len<=y1;y+=step,i++) a.push(mark(id+i,x-1.5,y,3,len)); return a; };
const zebra=(id,cx,y0,y1,w=40,gap=14)=>{ const a=[]; for(let y=y0+4,i=0;y+7<=y1;y+=gap,i++) a.push(mark(id+i,cx-w/2,y,w,7)); return a; };
const tag=(id,x,y,z,text,tone="mute",dy=-26)=>({id,x,y,z,dy,text,tone});
const ped=(id,x,y,m="acc",s=1)=>part("person",id,x,y,{w:22*s,d:22*s,h:44*s,m});
const sign=(id,x,y)=>[drumB(id+"p",x,y,0,5,42,"dark"),blk(id+"s",x-9,y-2,42,18,4,13,"acc")];
const tree=(id,x,y,s=1)=>({...part("city1Tree",id,x,y,{w:40*s,d:40*s,h:64*s}),z:6});
const house=(id,x,y,s=1,m="white")=>part("tower",id,x,y,{w:28*s,d:28*s,h:38*s,m});
const sig=(id,x,y,l,ped2)=>part("city1Signal",id,x,y,{lamp:l,ped:ped2?1:0});
// 길을 따라 움직이는 점: pts는 [[x,y],…], s는 지나온 길이
const along=(pts,s)=>{ let a=0; for(let i=0;i<pts.length-1;i++){ const [x1,y1]=pts[i],[x2,y2]=pts[i+1], L=Math.hypot(x2-x1,y2-y1); if(s<=a+L||i===pts.length-2){ const t=Math.max(0,Math.min(1,(s-a)/(L||1))); return [x1+(x2-x1)*t,y1+(y2-y1)*t,Math.atan2(y2-y1,x2-x1)]; } a+=L; } };
const plen=pts=>pts.slice(1).reduce((s,p,i)=>s+Math.hypot(p[0]-pts[i][0],p[1]-pts[i][1]),0);
const lesson=o=>({legend:EX,init:()=>({step:0,...o.state}),acts:{},...o,hud:S=>o.steps[S.step].hud(S)});

/* ───────── 기존 레슨 lights에 이어 붙이기 ───────── */
{
  const green=C=>(C-12)/2, nCar=C=>Math.floor(green(C)/2), perH=C=>3600/C*nCar(C), waitS=C=>{ const r=C-green(C); return r*r/(2*C); };
  const GP=40, CY=90, AR=10, DEM=240, NEED=DEM*CY/3600;
  const gapCars=(q,G)=>{ const g=3600/q; return g<4?0:G/g*(Math.floor((g-4)/2)+1); };
  const cap=S=>(S.lgA?AR/2:0)+gapCars(S.lgQ,GP-(S.lgA?AR:0))+2;
  const SPD=[30,40,50], DIST=300;
  const wave=S=>{ const v=SPD[S.lgV]/3.6, T=DIST/v, off=S.lgOff, g2=t=>(((t-off)%60)+60)%60<30, wait=g2(T)?0:(((off-T)%60)+60)%60; return {v,T,off,g2,wait}; };
  more(KEEP["lights"],{init:{lgC:60,lgQ:600,lgA:0,lgV:1,lgOff:30,lgT:0},
    acts:{lgGo:(S,dt)=>{ S.lgT=(S.lgT+dt*5)%70; }},
    goals:[["주기와 잃는 시간 계산",0],["좌회전 신호가 필요한 때",1],["초록 물결 만들기",2]],
    steps:[
    {n:"주기와 손실",k:"직접 해보기",h:"주기를 늘리면 무조건 좋을까요?",legend:EX,
     b:`<p>신호가 바뀔 때마다 시간을 잃어요. 노랑·모두 빨강 3초, 멈춘 차가 출발하는 데 3초예요. 두 방향이 바뀌니 한 주기에 12초를 잃어요.</p>`,
     c:S=>{ const C=S.lgC; return ctl(range("한 주기 길이","lgC",C,20,120,10,C+"초","20초","120초"))+`<p>초록불은 (${C} − 12) ÷ 2 = <b>${green(C)}초</b>예요. 2초에 한 대씩 지나서 한 방향에 한 시간 <b>${num(perH(C))}대</b>예요.</p><p>${C<=30?"주기가 짧으면 잃는 시간의 몫이 커요.":C<=70?"보내는 차와 기다림이 쓸 만해요.":"더 늘려도 차는 조금만 늘고 기다림만 길어져요."}</p>`; },
     r:`실제 주기는 교통량을 세어서 정해요. 거리마다 달라서 정해진 정답은 없어요.`,
     hud:S=>[["한 방향 초록불",green(S.lgC)+"초",0],["한 시간에 보내는 차",num(perH(S.lgC))+"대",1],["평균 기다림",r1(waitS(S.lgC))+"초",1]],
     scene:S=>{ const C=S.lgC, sg=part("city1Signal","sg",-250,0,{lamp:"g"}), ck=part("clock","ck",-100,0,{t:C/120}),
       b1=part("bar","b1",60,0,{h:Math.max(6,perH(C)/900*150),m:"acc",grow:1,w:56,d:56}), b2=part("bar","b2",210,0,{h:Math.max(6,waitS(C)/20*150),m:"sun",grow:1,w:56,d:56});
       return {B:[sg,ck,b1,b2],L:[under(sg,`초록불 ${green(C)}초`),under(ck,`주기 ${C}초`),above(b1,`한 시간 ${num(perH(C))}대`,{tone:"ok"}),above(b2,`기다림 ${r1(waitS(C))}초`,{tone:"sun"})],V:[[0,0,170]]}; }},
    {n:"좌회전",k:"직접 해보기",h:"마주 오는 차 사이로 돌아야 해요",legend:EX+" 주기 90초, 직진 초록불 40초예요.",
     b:`<p>좌회전 차는 마주 오는 차 사이의 <b>틈</b>을 찾아 돌아요. 틈이 4초쯤 있어야 한 대가 돌아요.</p>`,
     c:S=>{ const g=3600/S.lgQ, c=cap(S), ok=c>=NEED; return ctl(range("마주 오는 차","lgQ",S.lgQ,200,1200,100,`시간당 ${S.lgQ}대`,"적게","많이")+picks("좌회전 신호","lgA",["없음","10초 켜기"],S.lgA))+`<p>한 주기에 <b>${r1(c)}대</b>가 돌 수 있고, 돌려는 차는 ${NEED}대예요. ${ok?(S.lgA?"대신 직진 초록불이 30초로 줄어요.":"틈이 충분해요."):`${r1(NEED-c)}대가 쌓여요. 신호를 켜 보세요.`}</p>`; },
     r:`신호를 늘리면 직진이 쓸 시간은 줄어요.`,
     hud:S=>[["마주 오는 차 간격",r1(3600/S.lgQ)+"초",0],["돌 수 있는 차",r1(cap(S))+"대",1],["돌려는 차",NEED+"대",0]],
     scene:S=>{ const g=3600/S.lgQ, c=cap(S), ok=c>=NEED, sp=g*14, B=[road("h",-300,-22,600,44),road("v",-22,-190,44,380),...dashX("dh1",-300,-30,0),...dashX("dh2",30,300,0),...dashY("dv1",-190,-30,0),...dashY("dv2",30,190,0),mark("stop",-34,0,3,22)], W=[];
       for(let i=0;40+i*sp<290&&i<9;i++) B.push(...car("o"+i,40+i*sp,-11,Math.PI,"acc"));
       B.push(...car("lc",-52,11,0,"sun"));
       for(let k=0;k<(ok?0:Math.min(4,Math.ceil(NEED-c)));k++) B.push(...car("lq"+k,-82-30*k,11,0,"bad"));
       const sg=part("city1Signal","ls",-92,40,{lamp:S.lgA?"g":"r"});
       W.push({p:[[-52,11,2],[0,11,2],[0,-70,2]],tone:ok?"sun":"bad",arrow:1,flow:ok?go2(1.6,"sun",2):null});
       return {B:[...B,sg],L:[tag("t1",-52,11,16,"좌회전 차",ok?"ok":"bad"),tag("t2",160,-11,16,`마주 오는 차 ${r1(g)}초 간격`),under(sg,S.lgA?"좌회전 신호 켜짐":"좌회전 신호 없음")],W,V:[[-300,-190,0],[300,190,0]]}; }},
    {n:"초록 물결",k:"직접 해보기",h:"신호 둘의 시차를 맞춰 줘요",legend:EX+" 신호 간격 300m, 주기 60초, 초록불 30초예요.",
     b:`<p>한 신호를 지난 차가 다음 신호에 때맞춰 닿으면 좋아요. 두 신호의 <b>시차</b>를 이동 시간에 맞추면 <b>초록 물결</b>이 돼요.</p>`,
     c:S=>{ const w=wave(S); return ctl(picks("달리는 속도","lgV",SPD.map(v=>v+"km/h"),S.lgV)+range("신호 2의 시차","lgOff",S.lgOff,0,55,5,S.lgOff+"초","0초","55초")+playBtn("lgGo","달려 보기",16))+`<p>${SPD[S.lgV]}km/h로 300m는 약 ${Math.round(w.T)}초예요. ${w.wait?`신호 2는 ${S.lgOff}초에 초록불이라 <b>${Math.round(w.wait)}초</b> 기다려요.`:"신호 2가 초록불이라 <b>멈추지 않고</b> 지나가요."}</p>`; },
     r:`큰길에서는 이렇게 시차를 맞춰요. 중간에 차가 들고나면 어긋나서 자주 손봐요.`,
     hud:S=>{ const w=wave(S); return [["신호 2까지",Math.round(w.T)+"초",0],["도착했을 때",w.g2(w.T)?"초록불":"빨간불",1],["멈춘 시간",Math.round(w.wait)+"초",1]]; },
     scene:S=>{ const w=wave(S), t=S.lgT, g1=(t%60)<30, g2=w.g2(t), m=t<=w.T?w.v*t:(t<w.T+w.wait?DIST:DIST+w.v*(t-w.T-w.wait)), X0=-200, cx=X0+Math.min(m,430)*.8;
       const s1=sig("s1",X0,-42,g1?"g":"r"), s2=sig("s2",X0+DIST*.8,-42,g2?"g":"r");
       const B=[road("rd",-300,-18,640,36),...dashX("dd",-300,340,0,40,18),mark("sl1",X0-6,0,3,18),mark("sl2",X0+DIST*.8-6,0,3,18),walkway("sw",-300,18,640,28),s1,s2,house("h1",-100,-110),house("h2",120,-110,1,"sun"),...car("hero",cx,9,0,"sun")];
       return {B,L:[above(s1,"신호 1"),above(s2,`신호 2 (+${S.lgOff}초)`),tag("tm",-60,9,0,`지금 ${Math.floor(t)}초`,"sun",36)],V:[[-300,-120,0],[340,60,0]]}; }}
    ]});
}

/* ───────── 기존 레슨 jam에 이어 붙이기 ───────── */
{
  const SC=4.8, LEN=4.5, spaceOf=v=>LEN+v*2, flowOf2=v=>v/spaceOf(v)*3600;
  const BN=[1,2,3], CAPL=1800, BD=10;
  const bn=S=>{ const n=BN[S.jbN], cp=CAPL*n, back=Math.max(0,(S.jbD-cp)/60*BD), len=back/3*7.5; return {n,cp,back,len}; };
  const ACC=[2800,2100], accid=S=>{ const D=ACC[S.jaDet], t=S.jaT, back=(D-1800)*t/60, clear=back/(3600-D)*60; return {D,t,back,clear,total:t+clear}; };
  more(KEEP["jam"],{init:{jmV:5,jbN:0,jbD:3500,jaT:30,jaDet:0},
    goals:[["속도와 간격으로 흐름 구하기",0],["병목의 용량",1],["사고가 만드는 막힘",2]],
    steps:[
    {n:"속도와 간격",k:"직접 해보기",h:"빨리 달리면 간격도 넓어져요",legend:"앞차와 2초 간격을 지킨다고 보고 계산했어요.",
     b:`<p>앞차와는 속도만큼 떨어져야 해요. 보통 <b>2초</b> 간격을 권해요. 빠를수록 거리가 길어져서 한 길에 차가 많이 몰리지는 못해요.</p>`,
     c:S=>{ const vk=S.jmV*10, v=vk/3.6, sp=spaceOf(v); return ctl(range("달리는 속도","jmV",S.jmV,1,10,1,vk+"km/h","10km/h","100km/h"))+`<p>${vk}km/h는 초속 ${r1(v)}m라서 2초 간격이면 ${r1(v*2)}m예요. 차 길이 4.5m를 더해 ${r1(sp)}m마다 한 대, 한 시간에 <b>${num(flowOf2(v))}대</b>예요.</p><p>${vk<=30?"느리면 차가 촘촘해도 지나가는 차가 적어요.":vk<80?"빨라져도 간격이 늘어서 흐름은 조금만 늘어요.":"더 빨라도 한 차로가 보내는 양에는 한계가 있어요."}</p>`; },
     r:`이 계산은 2초 간격 기준이에요. 길과 운전 습관에 따라 달라요.`,
     hud:S=>{ const v=S.jmV*10/3.6; return [["속도",S.jmV*10+"km/h",0],["앞차와 간격",r1(v*2)+"m",1],["한 시간에",num(flowOf2(v))+"대",1]]; },
     scene:S=>{ const v=S.jmV*10/3.6, sp=spaceOf(v)*SC, B=[road("rd",-340,-18,680,36),...dashX("dd",-340,340,0,36,16)], W=[]; let i=0;
       for(let x=-300;x<300&&i<16;x+=sp,i++) B.push(...car("c"+i,x,0,0,i?"acc":"sun"));
       W.push({p:[[-300+sp+11,-26,2],[-300+2*sp-11,-26,2]],tone:"sun thick",arrow:1});
       return {B,L:[tag("g",-300+sp*1.5,-26,2,`간격 ${r1(v*2)}m`,"sun"),tag("v",-300,0,0,`${S.jmV*10}km/h`,"mute",40)],W,V:[[-340,-40,0],[340,40,0]]}; }},
    {n:"병목",k:"직접 해보기",h:"차선이 줄어든 곳이 전체를 정해요",legend:EX+" 막힘이 10분 이어졌을 때예요.",
     b:`<p>차로가 줄어드는 곳에는 <b>병목</b>이 생겨요. 차로 하나가 한 시간에 1,800대쯤 보낸다고 하고 따져 봐요.</p>`,
     c:S=>{ const o=bn(S); return ctl(picks("병목 뒤의 차로","jbN",["1개","2개","3개"],S.jbN)+range("오는 차","jbD",S.jbD,1000,5000,500,`시간당 ${num(S.jbD)}대`,"적게","많이"))+`<p>${o.n} × 1,800 = ${num(o.cp)}대까지 지나가요. ${S.jbD<=o.cp?"오는 차가 더 적어서 줄이 안 생겨요.":`10분이면 <b>${num(o.back)}대</b>가 쌓여 줄이 약 <b>${num(Math.round(o.len/10)*10)}m</b>예요.`}</p>`; },
     r:`합류를 번갈아 하면 흐름이 덜 끊겨요. 병목을 넓히는 게 먼저예요.`,
     hud:S=>{ const o=bn(S); return [["지나갈 수 있는 차",num(o.cp)+"대",0],["못 지나가는 차",num(Math.max(0,S.jbD-o.cp))+"대",1],["줄 길이",o.len?num(Math.round(o.len/10)*10)+"m":"없음",1]]; },
     scene:S=>{ const o=bn(S), ln=[-16,0,16], open=[[0],[-8,8],[-16,0,16]][o.n-1], B=[road("up",-340,-24,300,48),road("dn",-40,-24,380,48),...dashX("u1",-340,-50,-8,36,16),...dashX("u2",-340,-50,8,36,16)], q=o.len?Math.min(12,Math.max(3,Math.round(o.len/60))):0;
       if(o.n===3) B.push(...dashX("m1",-40,340,-8,36,16),...dashX("m2",-40,340,8,36,16)); else if(o.n===2) B.push(...dashX("m1",-40,340,0,36,16));
       if(o.n<3){ const w=24-o.n*8; B.push(blk("cl1",-40,-24,0,380,w,5,"sun"),blk("cl2",-40,24-w,0,380,w,5,"sun")); for(let i=0;i<5;i++) B.push(drumB("cone"+i,-32+i*6,i%2?-24+w-4:24-w+4,5,6,9,"bad")); }
       for(let i=0;i<q;i++) B.push(...car("q"+i,-70-30*Math.floor(i/3),ln[i%3],0,"bad"));
       open.forEach((y,i)=>[0,1,2].forEach(k=>B.push(...car("f"+i+k,60+k*100+i*30,y,0,"acc"))));
       return {B,L:[tag("bt",-40,0,12,`병목 (차로 ${o.n}개)`,o.back?"bad":"ok",-40),...(q?[tag("ql",-190,0,12,`줄 길이 약 ${num(Math.round(o.len/10)*10)}m`,"bad")]:[])],V:[[-340,-40,0],[340,40,0]]}; }},
    {n:"사고 막기",k:"직접 해보기",h:"사고는 막고, 났다면 빨리 치워요",legend:EX+" 두 차로에 시간당 2,800대가 와요.",
     b:`<p>사고가 나면 차로 하나가 막혀 한 시간에 1,800대만 지나가요. 치운 뒤에도 줄이 풀리는 데 시간이 걸려요.</p>`,
     c:S=>{ const a=accid(S); return ctl(range("사고를 치우는 시간","jaT",S.jaT,5,60,5,S.jaT+"분","5분","60분")+picks("다른 길 안내","jaDet",["없음","4분의 1이 돌아가요"],S.jaDet))+`<p>${a.t}분 동안 ${num(a.back)}대가 쌓이고, 풀리는 데 ${r1(a.clear)}분이 더 걸려 모두 <b>${r1(a.total)}분</b>이에요.</p>`; },
     r:`앞차와 2초 이상 떨어지고 딴짓을 하지 않는 것이 가장 쉬운 예방이에요.`,
     hud:S=>{ const a=accid(S); return [["사고 처리",a.t+"분",0],["쌓인 차",num(a.back)+"대",1],["막힌 시간",r1(a.total)+"분",1]]; },
     scene:S=>{ const a=accid(S), q=Math.min(10,Math.max(1,Math.round(a.back/40))), B=[road("rd",-340,-24,680,48),...dashX("dd",-340,340,0,36,16)];
       B.push(...car("x1",40,11,.5,"bad"),...car("x2",64,6,-.35,"sun"),drumB("cn1",-4,11,0,6,10,"bad"),drumB("cn2",-20,11,0,6,10,"bad"),drumB("cn3",-36,11,0,6,10,"bad"));
       for(let i=0;i<q;i++) B.push(...car("q"+i,-60-32*i,11,0,"bad"));
       for(let i=0;i<4;i++) B.push(...car("m"+i,-240+i*130,-11,0,"acc"));
       const b1=part("bar","b1",-150,-130,{h:Math.max(6,a.t*1.2),m:"sun",grow:1,w:50,d:50}), b2=part("bar","b2",150,-130,{h:Math.max(6,a.total*1.2),m:"bad",grow:1,w:50,d:50});
       return {B:[...B,b1,b2],L:[tag("ac",52,11,16,"사고","bad"),under(b1,`치우기 ${a.t}분`,{tone:"sun"}),above(b2,`막힌 시간 ${r1(a.total)}분`,{tone:"bad"})],V:[[-340,-40,0],[340,40,0]]}; }}
    ]});
}

/* ───────── WALK_ 횡단보도와 걷는 사람 ───────── */
const walk=(()=>{
  const SP=[1.2,1.0,.8], NM=["어른","어린이","노인"], K=5;           // 걷는 속도(m/s), 5px = 1m
  const REACT=1, ACC=[7,4];                                        // 반응 시간 1초, 마른/젖은 길의 감속(m/s²)
  const stopOf=(vk,wet)=>{ const v=vk/3.6, re=v*REACT, br=v*v/(2*ACC[wet]); return {v,re,br,tot:re+br}; };
  const hit=(vk,wet,d)=>{ const s=stopOf(vk,wet); if(s.tot<=d) return 0; const av=d-s.re, v2=av<0?s.v*s.v:s.v*s.v-2*ACC[wet]*av; return Math.sqrt(Math.max(0,v2))*3.6; };
  const base=(W,zw=40)=>[road("rd",-330,-W*K/2,660,W*K),walkway("swN",-330,-W*K/2-46,660,46),walkway("swS",-330,W*K/2,660,46),...zebra("zb",0,-W*K/2,W*K/2,zw),...dashX("dd",-330,-zw/2-4,0,36,16),...dashX("de",zw/2+4,330,0,36,16)];
  const GRP=[[40,30,"학교 앞"],[100,40,"정류장"],[160,30,"가게 앞"]];
  const use=S=>{ const ps=S.wkN?[S.wkP1,S.wkP2]:[S.wkP1]; let u=0,x=0; const det=GRP.map(([p,n])=>{ const d=Math.min(...ps.map(q=>Math.abs(q-p))), ok=d<=40; if(ok){ u+=n; x+=n*d; } return {ok,d}; }); return {det,u,avg:u?x/u:0}; };
  const oneWay=S=>S.wkIs?(S.wkWd/2)/SP[2]:S.wkWd/SP[2];
  const VIS=60, VK=[20,30,40,50], seen=S=>S.wkVan?(S.wkGap?S.wkGap*1.5:.5):VIS;
  return lesson({id:"walk",title:"횡단보도와 걷는 사람",sub:"도로 폭, 걷는 속도, 차의 속도로 건널목을 설계해 봐요.",legend:EX,key:"횡단보도 보행 신호 중앙 섬 제동 거리 반응 시간 스쿨존",
    state:{wkW:14,wkT:0,wkP:0,wkG:12,wkWd:24,wkIs:0,wkV:50,wkWet:0,wkVan:1,wkGap:0,wkSp:1,wkN:0,wkP1:100,wkP2:160},
    enter:S=>{ S.wkT=0; },
    acts:{wkGo:(S,dt)=>{ const T=S.wkW/1.2; S.wkT=(S.wkT+dt*2)%(T+3); }},
    goals:[["건너는 시간 계산",0],["느린 사람에게 맞추기",1],["보행 신호 길이",2],["중앙 섬의 도움",3],["차가 멈추는 거리",4],["눈에 잘 띄게",5],["건널목 자리",6]],
    steps:[
    {n:"건너는 시간",k:"직접 해보기",h:"시간은 거리를 속도로 나눠요",
     b:`<p>건널목에서는 <b>시간 = 거리 ÷ 걷는 속도</b>예요. 어른은 보통 1초에 1.2m쯤 걸어요. 도로가 넓을수록 보행자 초록불이 길어야 해요.</p>`,
     c:S=>{ const T=S.wkW/1.2; return ctl(range("도로 폭","wkW",S.wkW,6,30,2,S.wkW+"m","6m","30m")+playBtn("wkGo","건너 보기",16))+`<p>${S.wkW}m ÷ 1.2 = <b>${r1(T)}초</b>예요. ${S.wkW<=8?"좁은 길은 몇 초면 건너요.":S.wkW<=16?"왕복 4차로쯤(12m)이면 10초 안팎이에요.":"넓은 큰길은 걸리는 시간이 훨씬 길어요."}</p>`; },
     r:`실제 보행 신호는 이 계산에 출발 전 멈칫하는 시간까지 더해서 정해요.`,
     hud:S=>[["도로 폭",S.wkW+"m",0],["건너는 시간",r1(S.wkW/1.2)+"초",1],["지난 시간",r1(Math.min(S.wkT,S.wkW/1.2))+"초",0]],
     scene:S=>{ const W=S.wkW, T=W/1.2, f=Math.min(1,S.wkT/T), y=-W*K/2+f*W*K; return {B:[...base(W),ped("p1",0,y),sig("ps",52,W*K/2+26,f>=1?"r":"g",1),tree("t1",-200,W*K/2+26),tree("t2",220,-W*K/2-26)],
       L:[tag("tt",0,y,44,`${r1(Math.min(S.wkT,T))}초`,f>=1?"ok":"sun"),tag("ww",-150,0,0,`${W}m`,"mute",30)],V:[[-330,-W*K/2-46,0],[330,W*K/2+46,0]]}; }},
    {n:"느린 걸음",k:"직접 해보기",h:"어린이와 노인은 더 오래 걸려요",legend:EX+" 걷는 속도는 어림값이에요.",
     b:`<p>모두가 같은 속도로 걷지는 않아요. 어린이와 나이 드신 분은 어른보다 느려요. 그래서 <b>걸음이 느린 사람</b>에게 맞춰 시간을 정해요.</p>`,
     c:S=>{ const v=SP[S.wkP], W=S.wkW; return ctl(range("도로 폭","wkW",W,6,30,2,W+"m","6m","30m")+picks("걷는 사람","wkP",NM.map((n,i)=>`${n} ${SP[i]}m/s`),S.wkP))+`<p>${W}m ÷ ${v} = <b>${r1(W/v)}초</b>예요. 어른보다 ${r1(W/v-W/1.2)}초 더 걸려요.</p>`; },
     r:`걸음이 느린 사람이 많은 곳(학교, 병원 근처)은 더 느린 속도로 계산하기도 해요.`,
     hud:S=>[["걷는 사람",NM[S.wkP],0],["걸리는 시간",r1(S.wkW/SP[S.wkP])+"초",1],["어른과 차이",r1(S.wkW/SP[S.wkP]-S.wkW/1.2)+"초",0]],
     scene:S=>{ const W=S.wkW, t0=W/1.2, ms=["acc","sun","violet"], yy=v=>-W*K/2+Math.min(1,v*t0/W)*W*K; return {B:[...base(W,260),...SP.map((v,i)=>ped("q"+i,-90+i*90,yy(v),S.wkP===i?ms[i]:"off")),sig("ps",160,W*K/2+26,"g",1)],
       L:SP.map((v,i)=>i%2?tag("n"+i,-90+i*90,yy(v),0,i===S.wkP?`${NM[i]} ${r1(W/v)}초`:NM[i],i===S.wkP?"sun":"mute",34):tag("n"+i,-90+i*90,yy(v),44,i===S.wkP?`${NM[i]} ${r1(W/v)}초`:NM[i],i===S.wkP?"sun":"mute")),V:[[-330,-W*K/2-46,0],[330,W*K/2+46,0]]}; }},
    {n:"신호 길이",k:"직접 해보기",h:"초록불이 꺼질 때 모두 건넜을까요?",legend:EX+" 도로 폭 14m, 주기 90초예요.",
     b:`<p>세 사람이 함께 출발해요. 보행자 초록불을 얼마로 할까요? 길면 안전하지만, 그만큼 <b>차가 쓸 초록불</b>이 줄어요.</p>`,
     c:S=>{ const k=SP.filter(v=>v*S.wkG>=14).length; return ctl(range("보행자 초록불","wkG",S.wkG,5,30,1,S.wkG+"초","5초","30초"))+`<p>초록불 <b>${S.wkG}초</b>면 ${k===3?"세 사람이 건너요.":`${k}명만 건너요. 도로에 남은 ${3-k}명이 위험해요.`} 차가 쓸 초록불은 ${78-S.wkG}초로 줄어요.</p>`; },
     r:`그래서 건너는 데 오래 걸리는 곳에는 중앙 섬을 두거나 신호를 두 번에 나눠요.`,
     hud:S=>{ const k=SP.filter(v=>v*S.wkG>=14).length; return [["초록불",S.wkG+"초",0],["건넌 사람",k+" / 3명",1],["차 초록불",78-S.wkG+"초",0]]; },
     scene:S=>{ const W=14, B=[...base(W,260),...car("c1",-200,17,0,"sun"),...car("c2",200,-17,Math.PI,"acc"),sig("ps",160,W*K/2+26,"g",1)];
       const L=SP.map((v,i)=>{ const f=Math.min(1,v*S.wkG/W), ok=f>=1, y=-W*K/2+f*W*K; B.push(ped("q"+i,-90+i*90,y,ok?"green":"bad")); return tag("n"+i,-90+i*90,y,44,`${NM[i]} ${ok?"건넘":"못 건넘"}`,ok?"ok":"bad"); });
       return {B,L,V:[[-330,-W*K/2-46,0],[330,W*K/2+46,0]]}; }},
    {n:"중앙 섬",k:"직접 해보기",h:"가운데 쉴 곳이 있으면 반만 건너요",legend:EX+" 걷는 속도 0.8m/s로 계산했어요.",
     b:`<p>길이 넓으면 한 번에 건너기 힘들어요. 가운데에 <b>중앙 섬</b>이 있으면 반만 건너고 쉬었다 다시 건널 수 있어요.</p>`,
     c:S=>{ const t=oneWay(S); return ctl(range("도로 폭","wkWd",S.wkWd,10,30,2,S.wkWd+"m","10m","30m")+picks("중앙 섬","wkIs",["없음","있음"],S.wkIs))+`<p>${S.wkIs?`반(${r1(S.wkWd/2)}m)씩 두 번이고, 한 번에 ${r1(S.wkWd/2)} ÷ 0.8 = <b>${r1(t)}초</b>면 돼요.`:`한 번에 ${S.wkWd} ÷ 0.8 = <b>${r1(t)}초</b>를 걸어야 해요.`} ${S.wkIs?"섬에서 한 번 쉴 수 있어요.":"천천히 걷는 사람은 도로 한가운데서 마음이 급해져요."}</p>`; },
     r:`섬이 너무 좁으면 휠체어나 유모차가 들어가기 어려워요. 폭을 충분히 둬요.`,
     hud:S=>[["한 번에 건너는 길",(S.wkIs?S.wkWd/2:S.wkWd)+"m",0],["걸리는 시간",r1(oneWay(S))+"초",1],["중앙 섬",S.wkIs?"있음":"없음",0]],
     scene:S=>{ const W=S.wkWd, B=[...base(W)], y=S.wkIs?0:-W*K/2+.55*W*K;
       if(S.wkIs) B.push(blk("isl",-34,-9,0,68,18,6,""),tree("t1",0,0,.9));
       B.push(ped("q0",S.wkIs?-14:0,y,S.wkIs?"green":"bad"),...car("c1",-130,W*K/4,0,"sun"),...car("c2",130,-W*K/4,Math.PI,"acc"));
       return {B,L:[tag("st",0,y,48,S.wkIs?"섬에서 쉬어요":"도로 한가운데예요",S.wkIs?"ok":"bad")],V:[[-330,-W*K/2-46,0],[330,W*K/2+46,0]]}; }},
    {n:"멈추는 거리",k:"직접 해보기",h:"빠를수록 훨씬 멀리서 멈춰요",legend:EX+" 반응 1초, 마른 길 7·젖은 길 4m/s²로 단순하게 계산했어요.",
     b:`<p>차는 사람을 보고 <b>반응하는 동안</b> 달리고, 브레이크를 밟은 뒤에도 더 가요. 멈추는 거리는 이 둘을 더한 값이에요.</p>`,
     c:S=>{ const s=stopOf(S.wkV,S.wkWet), h=hit(S.wkV,S.wkWet,30); return ctl(range("차의 속도","wkV",S.wkV,20,70,10,S.wkV+"km/h","20km/h","70km/h")+picks("길 상태","wkWet",["마른 길","젖은 길"],S.wkWet))+`<p>반응 ${r1(s.re)}m + 제동 ${r1(s.br)}m = <b>${r1(s.tot)}m</b>예요. ${h?`30m 앞 사람과 <b>부딪혀요</b>(시속 약 ${Math.round(h)}km).`:"30m 앞 사람 앞에서 멈춰요."}</p>`; },
     r:`어린이 보호구역은 시속 30km 이하로 달려야 해요.`,
     hud:S=>{ const s=stopOf(S.wkV,S.wkWet), h=hit(S.wkV,S.wkWet,30); return [["반응 + 제동",r1(s.re)+" + "+r1(s.br)+"m",0],["멈추는 거리",r1(s.tot)+"m",1],["30m 앞 사람",h?"부딪혀요":"무사해요",1]]; },
     scene:S=>{ const s=stopOf(S.wkV,S.wkWet), h=hit(S.wkV,S.wkWet,30), x0=-300, xe=x0+s.tot*4.5, B=[road("rd",-340,-24,700,48),...dashX("dd",-340,360,0,36,16),walkway("sw",-340,24,700,40),...zebra("zb",x0+30*4.5,-24,24,40),
       blk("re",x0,4,0,s.re*4.5,14,2,"sun"),blk("br",x0+s.re*4.5,4,0,s.br*4.5,14,2,"bad"),...car("c0",x0-4,11,0,"acc"),...car("c1",Math.min(xe,330),11,0,"ghost"),ped("p",x0+30*4.5,10,h?"bad":"green")];
       return {B,L:[tag("l1",x0+s.re*2.25,11,4,`반응 ${r1(s.re)}m`,"sun",-34),tag("l2",x0+s.re*4.5+s.br*2.25,11,4,`제동 ${r1(s.br)}m`,"bad",36),...(h?[tag("ht",x0+30*4.5,10,120,`시속 ${Math.round(h)}km로 부딪혀요`,"bad")]:[tag("ok",x0+30*4.5,10,120,"안전해요","ok")])],V:[[-340,-30,0],[360,60,0]]}; }},
    {n:"눈에 띄기",k:"직접 해보기",h:"가리는 차가 있으면 늦게 보여요",legend:EX+" 길가 차와 아이 위치는 단순하게 정한 값이에요.",
     b:`<p>큰 차가 가리면 늦게 보여요. <b>멈추는 거리</b>보다 멀리서 보여야 해요.</p>`,
     c:S=>{ const vis=seen(S), s=stopOf(VK[S.wkSp],0), ok=vis>=s.tot; return ctl(picks("큰 차","wkVan",["없음","있음"],S.wkVan)+(S.wkVan?range("차와 거리","wkGap",S.wkGap,0,20,2,S.wkGap+"m","0m","20m"):"")+picks("차의 속도","wkSp",VK.map(v=>v+"km/h"),S.wkSp))+`<p>${r1(vis)}m 앞에서 보여요. 필요 ${r1(s.tot)}m, ${ok?"멈춰요.":"못 멈춰요."}</p>`; },
     r:`밝은 옷이 도움이 돼요.`,
     hud:S=>{ const vis=seen(S), s=stopOf(VK[S.wkSp],0); return [["처음 보이는 거리",r1(vis)+"m",1],["멈추는 거리",r1(s.tot)+"m",0],["결과",vis>=s.tot?"멈춰요":"위험해요",1]]; },
     scene:S=>{ const vis=Math.min(seen(S),VIS), s=stopOf(VK[S.wkSp],0), xc=60, ok=seen(S)>=s.tot, xs=xc-vis*4.5, B=[road("rd",-340,-20,700,40),...dashX("dd",-340,360,-6,36,16),walkway("sw",-340,20,700,50),...zebra("zb",xc,-20,20),...car("c0",xs,3,0,"acc"),ped("kid",xc,28,ok?"green":"bad",.9),house("h1",-100,80,1.4),house("h2",200,80,1.4,"sun")];
       if(S.wkVan) B.push(blk("van",xc-54-S.wkGap*4.5,8,0,48,12,16,""));
       return {B,L:[tag("v1",xs,3,0,`처음 보이는 곳 ${r1(vis)}m`,ok?"ok":"bad",40),...(S.wkVan?[tag("v2",xc-30-S.wkGap*4.5,14,18,"큰 차","mute",-30)]:[])],W:[{p:[[xs+10,3,12],[xc,28,12]],tone:ok?"sun":"mute"}],V:[[-340,-30,0],[360,80,0]]}; }},
    {n:"건널목 자리",k:"직접 해보기",h:"멀리 돌아가야 하면 그냥 건너요",legend:EX+" 40m보다 더 돌아가야 하면 건널목을 안 쓴다고 봤어요.",
     b:`<p>200m 구역에 사람이 몰리는 곳이 셋이에요. 건널목이 <b>40m 안</b>이면 쓰고, 더 멀면 그냥 건너요.</p>`,
     c:S=>{ const o=use(S); return ctl(picks("건널목 수","wkN",["1개","2개"],S.wkN)+range(S.wkN?"건널목 1":"건널목 위치","wkP1",S.wkP1,0,200,10,S.wkP1+"m","0m","200m")+(S.wkN?range("건널목 2","wkP2",S.wkP2,0,200,10,S.wkP2+"m","0m","200m"):""))+`<p>이용 <b>${o.u}%</b>, 무단횡단 ${100-o.u}%예요. 평균 ${r1(o.avg)}m를 돌아가요.</p>`; },
     r:`사람이 다니는 길을 지켜보고 자리를 정해요.`,
     hud:S=>{ const o=use(S); return [["건널목 이용",o.u+"%",1],["무단횡단",100-o.u+"%",1],["돌아가는 길",r1(o.avg)+"m",0]]; },
     scene:S=>{ const o=use(S), X=m=>-300+m*3, ps=S.wkN?[S.wkP1,S.wkP2]:[S.wkP1], B=[road("rd",-330,-30,660,60),walkway("swN",-330,-76,660,46),walkway("swS",-330,30,660,46),...dashX("dd",-330,330,0,36,16)];
       ps.forEach((p,i)=>B.push(...zebra("zb"+i,X(p),-30,30,34)));
       GRP.forEach(([p],i)=>B.push(ped("g"+i,X(p),-54,o.det[i].ok?"green":"bad"),house("hs"+i,X(p),-132,1.1,["white","sun","white"][i])));
       return {B,L:GRP.map(([p,n,nm],i)=>tag("l"+i,X(p),-54,44,`${nm} ${n}명`,o.det[i].ok?"ok":"bad")),V:[[-330,-150,0],[330,60,0]]}; }}
    ]});
})();

/* ───────── ROUNDABOUT 회전교차로 ───────── */
const roundabout=(()=>{
  const KP=3.6, LW=23, ARM=270;                                    // 1m = 3.6px, 차로 폭 23px
  const geom=D=>{ const Ri=D/2*KP, R=Ri+LW/2; return {Ri,R,Ro:Ri+LW}; };
  const base=(D,ox=0,oy=0,pre="",arm=ARM)=>{ const g=geom(D), B=[drumB(pre+"ring",ox,oy,-6,g.Ro*2,6,"dark")];
    for(let k=0;k<4;k++){ const a=k*Math.PI/2, c=(g.Ro-4+arm)/2; B.push(strip(pre+"arm"+k,ox+Math.cos(a)*c,oy+Math.sin(a)*c,arm-(g.Ro-4),2*LW,a)); }
    B.push(drumB(pre+"isl",ox,oy,0,g.Ri*2,6,""),tree(pre+"tr",ox,oy,Math.min(1,g.Ri/32))); return B; };
  // 갈래 a에서 들어와 갈래 b로 나가는 길(점 목록). 갈래는 k × 90도 방향이에요.
  const route=(D,a,b,arm=ARM)=>{ const {R}=geom(D), e=LW/2, th=Math.asin(e/R), A=a*Math.PI/2, B=b*Math.PI/2, pin=A-th; let pout=B+th; while(pout>pin) pout-=tau;
    const pts=[[Math.cos(A)*arm+Math.sin(A)*e,Math.sin(A)*arm-Math.cos(A)*e]], n=Math.max(2,Math.ceil((pin-pout)/.12));
    for(let i=0;i<=n;i++){ const f=pin-(pin-pout)*i/n; pts.push([R*Math.cos(f),R*Math.sin(f)]); }
    pts.push([Math.cos(B)*arm-Math.sin(B)*e,Math.sin(B)*arm+Math.cos(B)*e]); return pts; };
  const onRing=(D,f)=>{ const {R}=geom(D); return [R*Math.cos(f),R*Math.sin(f),Math.atan2(-Math.cos(f),Math.sin(f))]; };
  const TH=D=>Math.asin(LW/2/geom(D).R);
  const LOOPS=memo(D=>[[0,2,0,"acc"],[1,3,.17,"sun"],[2,0,.33,"bad"],[3,1,.5,"acc"],[0,3,.66,"sun"],[2,1,.83,"acc"]].map(([a,b,ph,tn])=>{ const p=route(D,a,b), L=plen(p); return {p,L,ph,tn,loop:L+170}; }));
  const VR=70;
  const SPD=[15,20,25], CAPR=D=>1100*Math.exp(-D/1000), CAPS=700;
  const NEED=[6,10,13], VN=["승용차","버스","긴 트럭"];
  const lap=S=>{ const R=S.rbDia/2+3.2, L=tau*R, v=SPD[S.rbSp]/3.6; return {R,L,t:L/v}; };
  const near=d=>d/5.56;
  return lesson({id:"roundabout",title:"회전교차로",sub:"신호등 없이 돌면서 섞이는 교차로를 계산하며 살펴봐요.",legend:EX,key:"회전교차로 양보 원심력 충돌 지점 처리 용량 신호 교차로",
    state:{rbT:0,rbD:10,rbYes:0,rbDia:30,rbSp:1,rbRad:20,rbAng:0,rbSpd:40,rbDem:500,rbV:1,rbDi:20},
    enter:S=>{ S.rbT=0; },
    acts:{rbGo:(S,dt)=>{ S.rbT+=dt*1.5; }},
    goals:[["신호 없이 섞이는 모습",0],["들어가는 차가 양보하기",1],["한 바퀴 도는 시간",2],["속도가 낮아지는 까닭",3],["부딪히는 각도와 사고",4],["신호 교차로와 견주기",5],["어울리지 않는 곳",6]],
    steps:[
    {n:"섞이는 길",k:"개념",h:"신호 없이 돌면서 섞여요",legend:"가운데 섬을 시계 반대 방향으로 돌아요.",
     b:`<p>회전교차로는 신호등 없이 <b>가운데 섬을 둥글게 돌아</b> 가려는 길로 빠져나가요. 오른쪽으로 다니는 우리나라에서는 시계 반대 방향으로 돌아요.</p>`,
     c:()=>ctl(playBtn("rbGo","돌려 보기",16))+`<p>들어갈 때 잠깐 속도를 줄이고 도는 차에게 먼저 길을 내줘요. 큰 도로에서 멈추는 일이 줄어요.</p>`,
     r:`차가 아주 많아지면 도는 길이 가득 차서 막힐 수 있어요. 차가 많지 않은 곳에 잘 맞아요.`,
     hud:()=>[["도는 방향","시계 반대",0],["신호등","없음",1],["들어가는 차","양보",1]],
     scene:S=>{ const D=30, B=[...base(D)]; LOOPS(D).forEach((c,i)=>{ const s=(c.ph*c.loop+S.rbT*VR)%c.loop; if(s<=c.L){ const [x,y,r]=along(c.p,s); B.push(...car("c"+i,x,y,r,c.tn)); } });
       return {B,L:[tag("l1",0,0,36,"회전교차로","mute",-18)],V:[[-270,-270,0],[270,270,0]]}; }},
    {n:"양보하기",k:"직접 해보기",h:"들어가는 차가 먼저 멈춰요",legend:EX+" 도는 차는 시속 20km, 들어가는 데 3초로 봤어요.",
     b:`<p>회전교차로에서는 <b>이미 돌고 있는 차가 먼저</b>예요. 들어가려는 차는 입구에서 속도를 줄이고, 도는 차가 오는지 왼쪽을 살펴요.</p>`,
     c:S=>{ const d=S.rbD, t=near(d), bad=S.rbYes&&t<3; return ctl(range("도는 차가 입구까지","rbD",d,0,40,5,d+"m","0m","40m")+picks("들어가는 차","rbYes",["기다리기","그냥 들어가기"],S.rbYes))+`<p>시속 20km(초속 5.6m)면 도는 차는 ${r1(t)}초 뒤에 와요. 들어가는 데는 3초쯤 걸려요. ${bad?"<b>부딪혀요!</b>":S.rbYes?"안전하게 들어가요.":t<3?"도는 차가 지나가길 기다려요.":"틈이 충분하지만 천천히 확인해요."}</p>`; },
     r:`입구에는 양보 표지와 차를 가르는 섬을 두어서 들어가는 차가 속도를 줄이게 해요.`,
     hud:S=>{ const t=near(S.rbD), bad=S.rbYes&&t<3; return [["도는 차 도착",r1(t)+"초",1],["들어가는 데","3초",0],["결과",bad?"부딪혀요":"안전해요",1]]; },
     scene:S=>{ const D=30, g=geom(D), R=g.R, th=TH(D), d=S.rbD, bad=S.rbYes&&near(d)<3, B=[...base(D),...sign("yd",150,-70)];
       const [rx,ry,rr]=onRing(D,-th+d*KP/R), [ex,ey,er]=S.rbYes?onRing(D,-th):[g.Ro+34,-LW/2,Math.PI];
       B.push(...car("ring",rx,ry,rr,bad?"bad":"acc"),...car("ent",ex,ey,er,bad?"bad":"sun"));
       return {B,L:[tag("y1",150,-70,56,"양보","sun",-30),tag("y2",rx,ry,0,`도는 차 ${d}m`,bad?"bad":"mute",36),...(bad?[tag("y3",ex,ey,30,"충돌","bad",-52)]:[])],V:[[-200,-200,0],[270,200,0]]}; }},
    {n:"도는 시간",k:"직접 해보기",h:"섬이 클수록 오래 돌아요",legend:EX+" 도는 길 한가운데를 기준으로 계산했어요.",
     b:`<p>한 바퀴 길이는 <b>2 × 3.14 × 반지름</b>이에요. 섬이 클수록 길어요. 우회전은 ¼, 직진은 ½, 좌회전은 ¾바퀴예요.</p>`,
     c:S=>{ const o=lap(S); return ctl(range("가운데 섬 지름","rbDia",S.rbDia,10,50,5,S.rbDia+"m","10m","50m")+picks("도는 속도","rbSp",SPD.map(v=>v+"km/h"),S.rbSp))+`<p>반지름 ${r1(o.R)}m라서 한 바퀴는 ${num(o.L)}m, <b>${r1(o.t)}초</b>예요.</p>`; },
     r:`입구와 출구 길이까지 더하면 조금 더 걸려요.`,
     hud:S=>{ const o=lap(S); return [["한 바퀴 길이",num(o.L)+"m",0],["한 바퀴",r1(o.t)+"초",1],["직진",r1(o.t/2)+"초",0]]; },
     scene:S=>{ const D=S.rbDia, o=lap(S), arm=ARM, B=[...base(D)], W=[], L=[], tn=["acc","sun","bad"], nm=["우회전","직진","좌회전"], fr=[.25,.5,.75];
       [3,2,1].forEach((b,i)=>{ const p=route(D,0,b); W.push({p:p.map(q=>[q[0],q[1],2+i]),tone:tn[i]+" thick",arrow:1}); const k=b*Math.PI/2; L.push(tag("x"+i,Math.cos(k)*(arm-40),Math.sin(k)*(arm-40),0,`${nm[i]} ${r1(o.t*fr[i])}초`,["","sun","bad"][i]||"mute",-22)); });
       B.push(...car("c0",arm-30,-LW/2,Math.PI,"sun"));
       return {B,L,W,V:[[-270,-270,0],[270,270,0]]}; }},
    {n:"느려지는 까닭",k:"직접 해보기",h:"곡선이 급하면 천천히 돌아요",legend:EX+" 옆으로 쏠리는 가속도를 2m/s²로 두고 계산했어요.",
     b:`<p>곡선을 돌 때는 몸이 옆으로 쏠려요. 편하게 돌 수 있는 속도는 <b>반지름이 작을수록</b> 느려요. 그래서 회전교차로에서는 자연히 속도가 줄어요.</p>`,
     c:S=>{ const v=Math.sqrt(2*S.rbRad); return ctl(range("도는 길의 반지름","rbRad",S.rbRad,8,60,4,S.rbRad+"m","8m","60m"))+`<p>√(2 × ${S.rbRad}) = ${r1(v)}m/s, 시속 약 <b>${Math.round(v*3.6)}km</b>예요. 곧은 길 50km/h보다 ${Math.round(50-v*3.6)}km/h 느려요.</p>`; },
     r:`너무 큰 회전교차로는 차가 빨라져서 안전 효과가 줄어요. 속도를 낮추려고 입구를 휘게 만들기도 해요.`,
     hud:S=>[["반지름",S.rbRad+"m",0],["편한 속도",Math.round(Math.sqrt(2*S.rbRad)*3.6)+"km/h",1],["곧은 길","50km/h",0]],
     scene:S=>{ const r=S.rbRad, Rp=r*KP, v=Math.sqrt(2*r)*3.6, ox=-100, B=[drumB("ring",ox,0,-6,(Rp+LW/2)*2,6,"dark"),drumB("isl",ox,0,0,(Rp-LW/2)*2,6,""),...car("c",ox+Rp*Math.cos(-.8),Rp*Math.sin(-.8),Math.atan2(-Math.cos(-.8),Math.sin(-.8)),"sun")],
       b1=part("bar","b1",230,0,{h:50*2.4,m:"navy",grow:1,w:50,d:50}), b2=part("bar","b2",310,0,{h:Math.max(6,v*2.4),m:"acc",grow:1,w:50,d:50});
       return {B:[...B,b1,b2],L:[above(b1,"곧은 길 50km/h",{tone:"mute"}),above(b2,`곡선 ${Math.round(v)}km/h`,{tone:"sun"}),tag("rr",ox,0,6,`반지름 ${r}m`,"mute",-18)],V:[[-330,-240,0],[340,200,0]]}; }},
    {n:"사고 줄이기",k:"직접 해보기",h:"부딪히는 각도가 작아져요",legend:EX+" 두 차가 같은 속도로 달린다고 봤어요. 자리 수는 한 차로 네 갈래 길 기준이에요.",
     b:`<p>사고의 피해는 두 차가 <b>서로 다가가는 속도</b>에 달려 있어요. 같은 방향으로 합쳐지면 이 속도가 작아요.</p>`,
     c:S=>{ const th=[90,180,30][S.rbAng], rel=2*S.rbSpd*Math.sin(rad(th/2)); return ctl(picks("만나는 모양","rbAng",["옆면 90°","마주 180°","합류 30°"],S.rbAng)+range("두 차의 속도","rbSpd",S.rbSpd,20,60,10,S.rbSpd+"km/h","20km/h","60km/h"))+`<p>2 × ${S.rbSpd} × sin(${th/2}°) = <b>${Math.round(rel)}km/h</b>로 다가가요. 부딪힐 자리는 신호 교차로 32곳, 회전교차로 8곳이에요.</p>`; },
     r:`자전거와 오토바이는 여전히 조심해야 해요.`,
     hud:S=>{ const th=[90,180,30][S.rbAng]; return [["만나는 각도",th+"°",0],["다가가는 속도",Math.round(2*S.rbSpd*Math.sin(rad(th/2)))+"km/h",1],["부딪힐 자리",S.rbAng===2?"8곳":"32곳",1]]; },
     scene:S=>{ const th=rad([90,180,30][S.rbAng]), d=130, a=[-d,0], b=[-d*Math.cos(th),-d*Math.sin(th)], B=[strip("sa",0,0,2*(d+70),26,0),strip("sb",0,0,2*(d+70),26,th),drumB("hit",0,0,0,28,5,"bad"),...car("ca",a[0],a[1],0,"acc",1.2),...car("cb",b[0],b[1],th,"sun",1.2)];
       return {B,L:[tag("h",0,0,22,S.rbAng===2?"합쳐져요":"부딪히는 자리",S.rbAng===2?"ok":"bad",-26)],W:[{p:[[a[0]+18,a[1],2],[-16,0,2]],tone:"acc",arrow:1,flow:go2(1.2,"sun",2)},{p:[[b[0]+Math.cos(th)*18,b[1]+Math.sin(th)*18,2],[-Math.cos(th)*16,-Math.sin(th)*16,2]],tone:"sun",arrow:1,flow:go2(1.2,"sun",2)}],V:[[-250,-190,0],[190,190,0]]}; }},
    {n:"처리 대수",k:"직접 해보기",h:"차가 많아지면 누가 더 보낼까요?",legend:"단순한 식으로 만든 예시 값이에요. 도는 차 수는 들어오는 차 수와 같다고 봤어요.",
     b:`<p>같은 땅에서 <b>한 입구가 시간당 받는 차</b>를 견줘 봐요. 회전교차로는 도는 차가 많으면 틈이 줄고, 신호 교차로는 초록불 시간만큼 받아요.</p>`,
     c:S=>{ const D=S.rbDem, c=CAPR(D), a=Math.min(D,c), s=Math.min(D,CAPS); return ctl(range("한 입구로 오는 차","rbDem",D,100,900,100,`시간당 ${D}대`,"적게","많이"))+`<p>회전교차로는 최대 ${Math.round(c)}대, 신호 교차로는 700대까지 받아요. 보낸 차는 ${Math.round(a)}대와 ${Math.round(s)}대예요. ${D<=600?"차가 적으면 회전교차로가 기다림 없이 다 받아요.":D<=700?"회전교차로는 줄이 생기지만 신호는 다 받아요.":"차가 많으면 신호 교차로가 더 보내요."}</p>`; },
     r:`그래서 회전교차로는 차가 많지 않은 동네 길에, 큰길 교차로에는 신호를 많이 써요.`,
     hud:S=>[["오는 차",S.rbDem+"대",0],["회전 보낸 차",Math.round(Math.min(S.rbDem,CAPR(S.rbDem)))+"대",1],["신호 보낸 차",Math.min(S.rbDem,CAPS)+"대",1]],
     scene:S=>{ const D=S.rbDem, a=Math.min(D,CAPR(D)), s=Math.min(D,CAPS), B=[...base(20,-170,0,"r",100),road("sh",70,-23,200,46),road("sv",147,-100,46,200),...dashX("sd",70,270,0,30,14),...dashY("se",-100,100,170,30,14),mark("s1",150,-23,3,20),mark("s2",190,3,3,20),
       sig("g1",134,-44,"g"),sig("g2",206,44,"r"),...car("rc1",-230,-LW/2,Math.PI,"sun"),...car("sc1",110,12,0,"acc")], b1=part("bar","b1",-170,150,{h:Math.max(6,a*.17),m:"acc",grow:1,w:50,d:50}), b2=part("bar","b2",170,150,{h:Math.max(6,s*.17),m:"sun",grow:1,w:50,d:50});
       return {B:[...B,b1,b2],L:[above(b1,`회전 ${Math.round(a)}대`,{tone:"ok"}),above(b2,`신호 ${s}대`,{tone:"sun"}),tag("t1",-170,-80,0,"회전교차로","mute",-8),tag("t2",170,-100,0,"신호 교차로","mute",-8)],V:[[-290,-120,0],[290,190,0]]}; }},
    {n:"맞지 않는 곳",k:"직접 해보기",h:"큰 차가 돌 자리가 있을까요?",legend:EX+" 필요한 반지름은 설명용 어림값이에요.",
     b:`<p>회전교차로가 모든 곳에 맞지는 않아요. 땅이 좁으면 섬이 작아서 <b>버스나 긴 트럭</b>이 돌기 어려워요.</p>`,
     c:S=>{ const Ro=S.rbDi/2+6.4, nd=NEED[S.rbV], ok=Ro>=nd; return ctl(range("가운데 섬 지름","rbDi",S.rbDi,10,50,5,S.rbDi+"m","10m","50m")+picks("지나가는 차","rbV",VN,S.rbV))+`<p>바깥 반지름은 ${S.rbDi/2} + 6.4 = ${r1(Ro)}m예요. ${VN[S.rbV]}는 돌려면 약 ${nd}m가 필요해서 ${ok?"여유 있게 돌아요.":"섬을 넘어가야 해요."}</p>`; },
     r:`걷는 사람이 아주 많은 곳, 큰길과 골목의 차 수가 크게 다른 곳도 잘 맞지 않아요.`,
     hud:S=>[["바깥 반지름",r1(S.rbDi/2+6.4)+"m",0],["필요한 반지름",NEED[S.rbV]+"m",1],["결과",S.rbDi/2+6.4>=NEED[S.rbV]?"돌 수 있어요":"안 맞아요",1]],
     scene:S=>{ const D=S.rbDi, ok=D/2+6.4>=NEED[S.rbV], [x,y,r]=onRing(D,-.9), B=[...base(D)], tn=ok?(S.rbV===1?"acc":"sun"):"bad";
       if(S.rbV===0) B.push(...car("v",x,y,r,tn,1.3)); else if(S.rbV===1) B.push(strip("vb",x,y,43,11,r,tn,1,12),strip("vr",x,y,36,8,r,"thin",13,4)); else { const ux=Math.cos(r), uy=Math.sin(r); B.push(strip("vt1",x+ux*24,y+uy*24,20,10,r,tn,1,13),strip("vt2",x-ux*12,y-uy*12,40,10,r,"thin",1,10)); }
       return {B,L:[tag("vl",x,y,22,ok?`${VN[S.rbV]} 지나가요`:`${VN[S.rbV]}는 섬을 넘어요`,ok?"ok":"bad",-26)],V:[[-270,-270,0],[270,270,0]]}; }}
    ]});
})();

/* ───────── BUS 버스 노선과 정류장 ───────── */
const bus=(()=>{
  const ROUTE=4000, DW=30, VB=30/3.6, WALK=1.2;                    // 노선 4km, 정류장마다 30초, 버스 시속 30km, 걷기 1.2m/s
  const trip=S=>{ const n=Math.round(ROUTE/S)+1, ride=ROUTE/VB+(n-2)*DW, walk=2*(S/4)/WALK; return {n,ride,walk,tot:ride+walk}; };
  const CARV=[40,25,15,8], SPC=[130,90,56,40], LANEV=30, STOPS=5;
  const times=S=>{ const vc=CARV[S.bsL]*(S.bsLane?.85:1), vb=S.bsLane?LANEV:CARV[S.bsL], f=v=>ROUTE/(v/3.6)/60; return {vc,vb,tc:f(vc),tb:f(vb)+STOPS*DW/60}; };
  // 뭉침 모의실험: 순환 노선 14.4km, 정류장 12곳, 버스 5대, 시속 29km. 정류장에는 1분에 1.5명이 오고, 오래 기다린 정류장일수록 타는 데 오래 걸려요.
  const sim=memo(hold=>{ const r=rng(11), L=14400, NS=12, SPN=L/NS, N=5, V=8, DT=2, TOT=3*3600, wait=Array(NS).fill(0), dep=Array(NS).fill(-1e9);
    const pos=Array.from({length:N},(_,i)=>i*L/N+(r()-.5)*600), dw=Array(N).fill(0), out=[];
    for(let t=0;t<=TOT;t+=DT){
      if(t%60===0) out.push(pos.map(p=>((p%L)+L)%L));
      for(let s=0;s<NS;s++) wait[s]+=1.5*DT/60;
      for(let i=0;i<N;i++){
        if(dw[i]>0){ dw[i]-=DT; if(dw[i]<0) dw[i]=0; continue; }
        const ahead=pos[(i+1)%N]+(i===N-1?L:0); if(ahead-pos[i]<25) continue;
        const np=pos[i]+V*DT, k0=Math.floor(pos[i]/SPN), k1=Math.floor(np/SPN);
        if(k1>k0){ const s=k1%NS; let d=5+5*wait[s]+r()*6; wait[s]=0; if(hold&&t-dep[s]<180) d=Math.max(d,180-(t-dep[s])); dep[s]=t+d; pos[i]=k1*SPN; dw[i]=d; } else pos[i]=np; }
    } return out; });
  const mm=S=>Math.max(0,Math.min(180,Math.round(S.bsM)));
  const gapsAt=o=>o.map((p,i)=>{ const q=o[(i+1)%o.length]; return (((q-p)%14400)+14400)%14400/8/60; });
  const PL=[["아파트",-270,-90,400],["학교",-130,60,300],["시장",0,-100,200],["병원",110,70,150],["역",250,-80,500],["공원",250,130,80]];
  const plan=S=>{ const ids=PL.map((p,i)=>i).filter(i=>S.bsSel>>i&1), pts=ids.map(i=>[PL[i][1],PL[i][2]]), len=plen(pts)*6, t=len/(20/3.6)+25*ids.length, riders=ids.reduce((s,i)=>s+PL[i][3],0); return {ids,pts,len,t,riders}; };
  return lesson({id:"bus",title:"버스 노선과 정류장",sub:"정류장 간격, 전용 차로, 배차 간격을 바꿔 가며 노선을 짜 봐요.",legend:EX,key:"버스 정류장 간격 전용 차로 배차 간격 뭉침 환승 노선",
    state:{bsS:400,bsL:2,bsLane:0,bsH:10,bsM:0,bsHold:0,bfT:20,bfLeg:0,bsSel:17},
    acts:{bsRun:(S,dt)=>{ S.bsM=Math.min(180,S.bsM+dt*10); if(S.bsM>=180) return false; },
      ...Object.fromEntries(PL.map((p,i)=>["bt"+i,S=>{ S.bsSel^=1<<i; }]))},
    goals:[["정류장 간격과 걷는 거리",0],["간격의 좋은 점과 나쁜 점",1],["전용 차로의 효과",2],["배차 간격과 기다림",3],["버스가 뭉치는 까닭",4],["환승 할인",5],["노선 하나 짜기",6]],
    steps:[
    {n:"걷는 거리",k:"직접 해보기",h:"정류장 사이가 멀면 더 걸어요",
     b:`<p>정류장 사이가 <b>S</b>m이고 집이 길 따라 고르게 있다면, 가장 먼 사람은 S의 절반을 걸어요. 평균은 S의 4분의 1이에요.</p>`,
     c:S=>{ const s=S.bsS; return ctl(range("정류장 사이","bsS",s,200,1000,100,s+"m","200m","1,000m"))+`<p>가장 먼 사람은 ${s} ÷ 2 = <b>${s/2}m</b>, 평균은 ${s} ÷ 4 = <b>${s/4}m</b>예요. 평균 ${Math.round(s/4/1.2)}초를 걸어요.</p>`; },
     r:`걷기 힘든 노인과 어린이가 많은 동네는 정류장을 더 촘촘히 두기도 해요.`,
     hud:S=>[["정류장 사이",S.bsS+"m",0],["가장 먼 사람",S.bsS/2+"m",1],["평균",S.bsS/4+"m",1]],
     scene:S=>{ const sp=S.bsS*.55, xs=[]; for(let x=-280;x<=300;x+=sp) xs.push(x); const xp=xs[0]+sp/2, B=[road("rd",-330,-14,660,28),walkway("sw",-330,14,660,50)];
       for(let i=0;i<9;i++) B.push(house("h"+i,-300+i*75,-90,1,i%3===1?"sun":"white"));
       xs.forEach((x,i)=>B.push(...sign("st"+i,x,24)));
       B.push(ped("far",xp,42,"bad"));
       return {B,L:[tag("lf",xp,42,50,`가장 먼 사람 ${S.bsS/2}m`,"bad"),tag("ls",xs[0],24,60,"정류장","sun")],W:[{p:[[xp,42,2],[xs[0]+8,42,2]],tone:"bad thick",arrow:1}],V:[[-330,-130,0],[330,70,0]]}; }},
    {n:"간격과 시간",k:"직접 해보기",h:"넓으면 빠르고 좁으면 가까워요",legend:EX+" 노선 4km, 시속 30km, 정류장마다 30초 서요.",
     b:`<p>정류장이 <b>많으면</b> 가깝지만 자주 서서 느려요. <b>적으면</b> 빠르지만 더 걸어야 해요. 집에서 목적지까지 걸리는 시간으로 견줘 봐요.</p>`,
     c:S=>{ const o=trip(S.bsS); return ctl(range("정류장 사이","bsS",S.bsS,200,1000,100,S.bsS+"m","200m","1,000m"))+`<p>정류장 ${o.n}곳. 타기 ${r1(o.ride/60)}분 + 양쪽 걷기 ${r1(o.walk/60)}분 = <b>${r1(o.tot/60)}분</b>이에요. ${S.bsS<=300?"너무 자주 서요.":S.bsS>=900?"걷는 시간이 길어요.":"걷기와 타기가 균형을 이뤄요."}</p>`; },
     r:`실제로는 사람이 많은 곳, 역, 학교 앞에 먼저 정류장을 두고 간격을 조절해요.`,
     hud:S=>{ const o=trip(S.bsS); return [["정류장 수",o.n+"곳",0],["타는 시간",r1(o.ride/60)+"분",0],["집에서 목적지까지",r1(o.tot/60)+"분",1]]; },
     scene:S=>{ const o=trip(S.bsS), U=8/60, b=part("city1Bus","bus",-230,0,{m:"green"}), b1=part("bar","w",-60,0,{h:Math.max(6,o.walk*U),m:"sun",grow:1,w:56,d:56}), b2=part("bar","r",70,0,{h:Math.max(6,o.ride*U),m:"acc",grow:1,w:56,d:56}), b3=part("bar","t",200,0,{h:Math.max(6,o.tot*U),m:"green",grow:1,w:56,d:56});
       return {B:[b,b1,b2,b3],L:[under(b,`정류장 ${o.n}곳`),above(b1,`걷기 ${r1(o.walk/60)}분`,{tone:"sun"}),under(b2,`타기 ${r1(o.ride/60)}분`,{tone:"mute"}),above(b3,`합계 ${r1(o.tot/60)}분`,{tone:"ok"})],V:[[0,0,200]]}; }},
    {n:"전용 차로",k:"직접 해보기",h:"막힐 때 버스만 달리게 해요",legend:EX+" 노선 4km, 정류장 5곳, 일반 차로는 15% 느려진다고 봤어요.",
     b:`<p><b>버스 전용 차로</b>는 버스만 다니는 차로예요. 길이 막혀도 버스는 정해진 속도로 달릴 수 있어요.</p>`,
     c:S=>{ const t=times(S); return ctl(picks("도로 상태","bsL",["한산","보통","혼잡","꽉 막힘"],S.bsL)+picks("전용 차로","bsLane",["없음","있음"],S.bsLane))+`<p>버스는 4km를 <b>${r1(t.tb)}분</b>, 승용차는 ${r1(t.tc)}분 걸려요. ${S.bsL===0?"한산할 때는 전용 차로가 필요 없어요.":S.bsLane?"막혀도 버스는 같은 속도로 달려요.":"버스도 승용차와 같이 막혀요."}</p>`; },
     r:`전용 차로를 두면 일반 차로가 줄어서 불만도 커요. 막히는 큰길에서 효과가 커요.`,
     hud:S=>{ const t=times(S); return [["버스",r1(t.tb)+"분",1],["승용차",r1(t.tc)+"분",0],["일반 차로 속도",Math.round(t.vc)+"km/h",0]]; },
     scene:S=>{ const t=times(S), sp=SPC[S.bsL]*(S.bsLane?.85:1), tone=S.bsL>=2?"bad":"acc", bx=S.bsLane?120:-30, B=[road("rd",-330,-27,660,54),...dashX("d1",-330,330,-8,36,16),...dashX("d2",-330,330,8,36,16)];
       if(S.bsLane) B.push(blk("bl",-330,8,0,660,19,1,"bad"));
       [-16,0,16].forEach((y,li)=>{ if(li===2&&S.bsLane) return; for(let x=-300+li*17,i=0;x<320;x+=sp,i++){ if(li===2&&Math.abs(x-bx)<80) continue; B.push(...car("c"+li+"_"+i,x,y,0,tone)); } });
       const b=part("city1Bus","bus",bx,16,{m:"green",w:96,d:18,h:34});
       return {B:[...B,b],L:[above(b,`버스 ${r1(t.tb)}분`,{tone:"ok"}),tag("tc",-250,-16,12,`승용차 ${r1(t.tc)}분`,S.bsL>=2?"bad":"mute"),...(S.bsLane?[tag("bl",230,16,2,"버스 전용","bad",28)]:[])],V:[[-330,-60,0],[330,60,0]]}; }},
    {n:"배차 간격",k:"직접 해보기",h:"버스가 뜸하면 얼마나 기다릴까요?",legend:EX+" 1분에 2명씩 정류장에 온다고 봤어요.",
     b:`<p>버스가 오는 시간 차이를 <b>배차 간격</b>이라고 해요. 아무 때나 도착하는 사람은 평균 <b>간격의 절반</b>을 기다려요.</p>`,
     c:S=>{ const H=S.bsH, w=2*H; return ctl(range("배차 간격","bsH",H,2,30,2,H+"분","2분","30분"))+`<p>평균 ${H} ÷ 2 = <b>${H/2}분</b>을 기다려요. 버스가 올 때쯤 ${w}명이 모여요. ${w>50?"자리 50개를 넘어서 다 못 타요.":"한 대에 다 탈 수 있어요."}</p>`; },
     r:`출퇴근 시간에는 자주, 한낮에는 드물게 다니는 것도 이 계산 때문이에요.`,
     hud:S=>[["배차 간격",S.bsH+"분",0],["평균 기다림",S.bsH/2+"분",1],["모인 사람",2*S.bsH+"명",1]],
     scene:S=>{ const H=S.bsH, c=part("crowd","cr",-220,0,{n:H,w:150,d:100,h:44}), k=part("clock","ck",-50,0,{t:H/30}), b=part("city1Bus","bus",150,0,{m:"green"});
       return {B:[c,k,b],L:[under(c,`기다리는 사람 ${2*H}명`,{tone:H>25?"bad":"mute"}),under(k,`간격 ${H}분`),under(b,"탈 수 있는 자리 50개")],V:[[0,0,110]]}; }},
    {n:"뭉치는 버스",k:"직접 해보기",h:"앞차를 따라잡아 둘이 붙어 와요",legend:SIM+" 순환 노선에 버스 5대가 달려요.",
     b:`<p>늦은 버스에는 사람이 더 쌓여서 타는 데 오래 걸려요. 그러면 더 늦어지고 뒤차가 따라잡아요. 이렇게 붙어 오는 일이 <b>뭉침</b>이에요.</p>`,
     c:S=>{ const g=gapsAt(sim(S.bsHold)[mm(S)]), k=g.filter(x=>x<1.5).length; return ctl(picks("운행 방법","bsHold",["그대로 두기","정류장에서 간격 맞추기"],S.bsHold)+range("지난 시간","bsM",mm(S),0,180,10,mm(S)+"분","0분","180분")+playBtn("bsRun","흘려 보기",16))+`<p>${mm(S)}분 뒤, 앞차와 1.5분 안으로 붙은 버스가 <b>${k}대</b>예요. 가장 긴 틈은 ${r1(Math.max(...g))}분이에요.</p>`; },
     r:`실제로는 정류장에서 잠깐 서서 간격을 맞추거나, 앞 버스 위치를 보며 속도를 조절해요.`,
     hud:S=>{ const g=gapsAt(sim(S.bsHold)[mm(S)]); return [["지난 시간",mm(S)+"분",0],["붙어 가는 버스",g.filter(x=>x<1.5).length+"대",1],["가장 긴 틈",r1(Math.max(...g))+"분",1]]; },
     scene:S=>{ const o=sim(S.bsHold)[mm(S)], g=gapsAt(o), ox=-120, R=130, LW_=22, B=[drumB("ring",ox,0,-6,2*(R+LW_),6,"dark"),drumB("isl",ox,0,0,2*(R-LW_),6,"")];
       for(let i=0;i<12;i++){ const f=-i/12*tau; B.push(drumB("sp"+i,ox+R*Math.cos(f),R*Math.sin(f),0,8,7,"sun")); }
       o.forEach((p,i)=>{ const f=-p/14400*tau, rr=R+(i%2?9:-9); B.push(...car("b"+i,ox+rr*Math.cos(f),rr*Math.sin(f),Math.atan2(-Math.cos(f),Math.sin(f)),g[i]<1.5||g[(i+4)%5]<1.5?"bad":"sun",1.5)); });
       const bars=g.map((v,i)=>part("bar","g"+i,150+i*44,0,{h:Math.max(4,v*9),m:v<1.5?"bad":"acc",grow:1,w:32,d:32}));
       return {B:[...B,...bars],L:[tag("gl",240,0,0,"앞 버스와의 간격(분)","mute",42),tag("rg",ox,0,10,"순환 노선","mute",-18)],V:[[-290,-170,0],[340,180,0]]}; }},
    {n:"환승 할인",k:"직접 해보기",h:"갈아타도 기본요금은 한 번이에요",legend:EX+" 요금과 시간은 설명용 예시예요. 거리에 붙는 요금은 뺐어요.",
     b:`<p>버스를 갈아타면 <b>환승 할인</b>으로 정해진 시간 안에는 한 번 탄 것으로 계산해 기본요금을 다시 내지 않아요.</p>`,
     c:S=>{ const legs=S.bfLeg+2, ok=S.bfT<=30; return ctl(picks("타는 버스","bfLeg",["2번","3번"],S.bfLeg)+range("갈아타는 데 걸린 시간","bfT",S.bfT,0,60,5,S.bfT+"분","0분","60분"))+`<p>${ok?`정해진 30분 안이에요. 기본요금 <b>1,500원</b>만 내요.`:`30분을 넘겼어요. ${legs}번 탈 때마다 1,500원이라 <b>${num(1500*legs)}원</b>이에요.`}</p>`; },
     r:`지하철과 갈아탈 때도 이어서 계산해 주는 곳이 많아요. 지하철은 rail 앱에서 봐요.`,
     hud:S=>{ const legs=S.bfLeg+2, ok=S.bfT<=30; return [["타는 버스",legs+"번",0],["내는 요금",num(ok?1500:1500*legs)+"원",1],["할인",ok?"받아요":"못 받아요",1]]; },
     scene:S=>{ const legs=S.bfLeg+2, ok=S.bfT<=30, bs=[0,1,2].map(i=>part("city1Bus","b"+i,-250+i*200,0,{m:["green","acc","violet"][i],st:i<legs?"ok":"off",w:96,d:20,h:34})), k=part("clock","ck",-50,-130,{t:S.bfT/60,st:ok?"ok":"bad"}), p=part("phone","ph",150,-130,{icon:ok?"check":"x",c:ok?"#3b8152":"#d4513f"});
       return {B:[...bs,k,p],L:[...bs.map((b,i)=>under(b,i<legs?`버스 ${i+1}`:"안 타요")),under(k,`갈아타기 ${S.bfT}분`,{tone:ok?"ok":"bad"}),under(p,ok?"1,500원":num(1500*legs)+"원",{tone:ok?"ok":"bad"})],V:[[-250,-180,0],[300,60,0]]}; }},
    {n:"노선 짜기",k:"직접 해보기",h:"어디를 거치면 가장 좋을까요?",legend:EX+" 지도에서 1칸은 6m, 버스는 시속 20km, 정류장마다 25초 서요.",
     b:`<p>거칠 곳을 골라 노선을 만들어요. 많이 거칠수록 <b>탈 사람</b>은 늘지만 <b>걸리는 시간</b>도 길어져요. 목표는 1,000명 이상, 15분 이내예요.</p>`,
     c:S=>{ const o=plan(S), good=o.riders>=1000&&o.t<=900; return ctl(`<div class="lb">거칠 곳</div><div class="picks">${PL.map((p,i)=>`<button type="button" data-act="bt${i}" aria-pressed="${!!(S.bsSel>>i&1)}">${p[0]}</button>`).join("")}</div>`)+`<p>탈 사람 <b>${num(o.riders)}명</b>, 걸리는 시간 <b>${r1(o.t/60)}분</b>이에요. ${o.ids.length<2?"두 곳 이상 골라야 노선이 돼요.":good?"목표를 이뤘어요!":o.riders<1000?"탈 사람이 모자라요.":"너무 오래 걸려요."}</p>`; },
     r:`실제 노선은 도로 폭, 신호, 승객 수 조사까지 따져서 정해요. 한번 정해도 자주 고쳐요.`,
     hud:S=>{ const o=plan(S); return [["거치는 곳",o.ids.length+"곳",0],["탈 사람",num(o.riders)+"명",1],["걸리는 시간",r1(o.t/60)+"분",1]]; },
     scene:S=>{ const o=plan(S), B=[part("pad","gr",0,0,{w:660,d:400,h:3})], L=[];
       PL.forEach(([nm,x,y,w],i)=>{ const on=S.bsSel>>i&1, b=part("tower","pl"+i,x,y,{w:44,d:44,h:50,m:on?"sun":"white"}); B.push(b); L.push(above(b,`${nm} ${w}명`,{tone:on?"sun":"mute"})); });
       return {B,L,W:o.pts.length>1?[{p:o.pts.map(q=>[q[0],q[1],4]),tone:"sun thick",arrow:1,flow:go2(2,"sun",3)}]:[],V:[[-330,-200,0],[330,200,0]]}; }}
    ]});
})();

/* ───────── PARKING 주차와 도로 한 칸 ───────── */
const parking=(()=>{
  const SC=6, CO=Math.PI/2;                                        // 1m = 6px
  const lift=(a,dz)=>a.map(b=>({...b,z:b.z+dz}));
  const FR=[6,2.5/Math.sin(rad(45)),2.5/Math.sin(rad(60)),2.5], ANG=[0,45,60,90];
  const depthOf=a=>a===0?2.5:5*Math.sin(rad(a))+2.5*Math.cos(rad(a));
  const capOf=S=>S.pkBan?1800:1800*(1-S.pkM*20/3600);              // 한 번 드나들 때 길을 20초 막는다고 봐요
  const perm=memo(()=>{ const r=rng(5), a=seq(40,i=>i); for(let i=39;i>0;i--){ const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; });
  const extra=rho=>rho/(1-rho);                                    // 빈자리를 만날 때까지 지나치는 칸 수
  const wanted=S=>130-25*S.pkP/1000, rhoOf=S=>Math.min(.98,Math.max(0,wanted(S)/100));
  const landOf=f=>24*20/f*(f>1?1.15:1);
  const people=S=>(10-S.pkB)*1.3+S.pkB*10;
  return lesson({id:"parking",title:"주차와 도로 한 칸",sub:"차 한 대가 차지하는 땅을 넓이로 재고, 주차가 길에 미치는 일을 따져 봐요.",legend:EX,key:"주차 면적 주차 요금 입체 주차 자전거 길가 주차",
    state:{pkN:24,pkA:3,pkM:60,pkBan:0,pkO:85,pkP:1500,pkF:2,pkB:4},
    goals:[["차 한 대가 차지하는 땅",0],["주차 칸 각도와 대수",1],["길가 주차와 흐름",2],["주차장 찾아 도는 차",3],["요금으로 빈자리 만들기",4],["층을 쌓아 땅 아끼기",5],["자전거와 견주기",6]],
    steps:[
    {n:"한 대의 땅",k:"직접 해보기",h:"차 한 대는 생각보다 넓어요",legend:EX+" 한 칸 2.5m × 5m, 드나드는 길 몫을 더해 한 대에 20㎡로 봤어요.",
     b:`<p>주차 한 칸은 보통 <b>2.5m × 5m = 12.5㎡</b>예요. 차가 드나드는 길까지 나눠 가지면 한 대에 약 20㎡가 필요해요.</p>`,
     c:S=>ctl(range("주차 대수","pkN",S.pkN,4,48,4,S.pkN+"대","4대","48대"))+`<p>${S.pkN}대 × 20 = <b>${num(S.pkN*20)}㎡</b>예요. 농구 코트(약 420㎡) <b>${r1(S.pkN*20/420)}개</b>의 넓이예요.</p>`,
     r:`주차장이 늘면 집, 가게, 공원을 지을 땅이 줄어요. 땅값이 비싼 도심에서 특히 그래요.`,
     hud:S=>[["차",S.pkN+"대",0],["필요한 땅",num(S.pkN*20)+"㎡",1],["농구 코트",r1(S.pkN*20/420)+"개",1]],
     scene:S=>{ const n=S.pkN, rows=Math.ceil(n/12), B=[], maxY=[], top=-110;
       for(let i=0;i<n;i++){ const row=Math.floor(i/12), col=i%12, pair=Math.floor(row/2), low=row%2, y0=top+pair*96+(low?66:0), x0=-330+col*15; maxY.push(y0+30);
         B.push(blk("s"+i,x0,y0,0,15,30,1,"thin"),...car("c"+i,x0+7.5,y0+15,low?-CO:CO,["acc","sun","bad",""][(i*5)%4])); }
       B.unshift(blk("lot",-336,top-4,-6,192,Math.max(...maxY)-top+(rows%2?22:8),6,"dark"));
       const court=part("pad","court",150,-40,{w:168,d:90,h:3});
       return {B:[...B,court],L:[tag("a",-240,top-4,0,`내 주차장 ${num(n*20)}㎡`,"sun",-14),above(court,"농구 코트 약 420㎡",{tone:"mute"})],V:[[-340,-130,0],[240,120,0]]}; }},
    {n:"칸의 각도",k:"직접 해보기",h:"비스듬히 대면 더 많이 들어가요",legend:EX+" 60m 길이의 길가예요. 한 칸은 2.5m × 5m(나란히는 6m)예요.",
     b:`<p>길가에 차를 <b>나란히</b>, <b>비스듬히</b>, <b>수직</b>으로 세워요. 각도에 따라 차 한 대가 차지하는 길이가 달라요.</p>`,
     c:S=>{ const a=ANG[S.pkA], f=FR[S.pkA], n=Math.floor(60/f), dp=depthOf(a); return ctl(picks("주차 칸 각도","pkA",["나란히","45도","60도","수직 90도"],S.pkA))+`<p>한 대가 길가를 ${r1(f)}m 차지해서 60m에 <b>${n}대</b>가 들어가요. 도로 쪽으로 ${r1(dp)}m 튀어나와서 12m 길에 달리는 차로는 ${r1(12-dp)}m가 남아요.</p>`; },
     r:`수직 주차는 많이 들어가지만 뒤로 나올 때 시야가 좁아요. 비스듬한 칸은 드나들기 쉬워요.`,
     hud:S=>[["60m에",Math.floor(60/FR[S.pkA])+"대",1],["튀어나온 깊이",r1(depthOf(ANG[S.pkA]))+"m",0],["남는 길 폭",r1(12-depthOf(ANG[S.pkA]))+"m",1]],
     scene:S=>{ const a=ANG[S.pkA], th=rad(a), f=FR[S.pkA], n=Math.floor(60/f), dp=depthOf(a), yc=30, B=[road("rd",-340,-42,700,72),...dashX("dd",-340,360,-8,36,16),walkway("sw",-340,30,700,60)];
       for(let i=0;i<n;i++){ const xb=-180+i*f*SC, cx=a?xb+f*SC/2:xb+18, cy=yc-(a?dp*SC/2:7.5), len=a?30:36;
         B.push(strip("s"+i,cx,cy,len,15,-th,"thin",0,1),...car("c"+i,cx,cy,-th,["acc","sun","bad",""][(i*3)%4],1.05)); }
       return {B,L:[tag("c",0,yc-dp*SC-6,0,`${n}대 · 한 대에 ${r1(f)}m`,"sun",-12)],V:[[-340,-50,0],[360,90,0]]}; }},
    {n:"길가 주차",k:"직접 해보기",h:"차를 대고 빼는 동안 뒤차가 서요",legend:EX+" 한 번 대거나 뺄 때 길이 20초쯤 막힌다고 봤어요.",
     b:`<p>길가 주차 칸에 차를 넣고 뺄 때 뒤따르는 차는 기다려요. 이렇게 <b>길이 막히는 시간</b>이 늘수록 한 차로가 보내는 차가 줄어요.</p>`,
     c:S=>ctl(range("한 시간에 드나드는 차","pkM",S.pkM,0,120,10,S.pkM+"번","0번","120번")+picks("길가 주차","pkBan",["허용","금지"],S.pkBan))+`<p>${S.pkBan?"주차를 막으면 차로 하나가 한 시간에 <b>1,800대</b>를 보내요.":`${S.pkM} × 20초 = ${r1(S.pkM*20/60)}분을 잃어서 <b>${num(capOf(S))}대</b>까지 보내요.`}</p>`,
     r:`가게 앞이 붐빌수록 이 효과가 커요. 그래서 붐비는 시간에만 주차를 막기도 해요.`,
     hud:S=>[["드나드는 차",S.pkBan?"0번":S.pkM+"번",0],["한 시간에 보내는 차",num(capOf(S))+"대",1],["길 막히는 시간",S.pkBan?"0분":r1(S.pkM*20/60)+"분",1]],
     scene:S=>{ const cap=capOf(S), sp=46*1800/cap, q=S.pkBan?0:Math.min(5,Math.round(S.pkM/24)), B=[road("rd",-340,-22,700,56),...dashX("dd",-340,360,-6,36,16),walkway("sw",-340,34,700,40),blk("pl",-340,18,0,700,1,1,"thin")];
       if(!S.pkBan){ for(let i=0;i<8;i++) if(i!==5) B.push(...car("pk"+i,-300+i*50,26,0,["","dark","acc"][i%3])); B.push(...car("mv",250,16,.7,"sun"));
         for(let k=0;k<q;k++) B.push(...car("q"+k,200-32*(k+1),6,0,"bad")); }
       for(let i=0,x=(S.pkBan?-300:290);x<330&&i<10;i++,x+=sp) B.push(...car("f"+i,x,6,0,"acc"));
       for(let i=0;i<4;i++) B.push(...car("w"+i,-240+i*140,-14,Math.PI,"acc"));
       return {B,L:S.pkBan?[tag("ban",0,26,0,"길가 주차 금지","ok",24)]:[tag("mvl",250,16,16,"드나드는 차","sun",-30),...(q?[tag("qq",20,6,0,`기다리는 차 ${q}대`,"bad",40)]:[])],V:[[-340,-30,0],[360,70,0]]}; }},
    {n:"도는 차",k:"직접 해보기",h:"빈자리를 찾느라 길을 돌아요",legend:EX+" 한 칸 100m, 시속 15km, 시간당 100대가 찾는다고 봤어요.",
     b:`<p>자리가 찬 비율이 <b>높을수록</b> 빈자리를 만나기 어려워요. 빈자리를 만날 때까지 지나치는 칸은 <b>찬 비율 ÷ 빈 비율</b>이에요.</p>`,
     c:S=>{ const ex=extra(S.pkO/100), d=ex*100, t=d/(15/3.6), N=100*t/3600; return ctl(range("자리가 찬 비율","pkO",S.pkO,50,95,5,S.pkO+"%","50%","95%"))+`<p>${S.pkO} ÷ ${100-S.pkO} = 평균 <b>${r1(ex)}칸</b>, 약 ${num(Math.round(d/10)*10)}m를 더 돌아요. 시간당 100대가 찾으니 늘 <b>${r1(N)}대</b>가 길을 돌아요.</p>`; },
     r:`도는 시간 × 찾는 차 수가 지금 길에 있는 차 수예요. 도는 차는 이웃 길까지 막아요.`,
     hud:S=>{ const ex=extra(S.pkO/100); return [["자리가 찬 비율",S.pkO+"%",0],["더 도는 거리",num(Math.round(ex*10)*10)+"m",1],["도는 차",r1(ex*100/150)+"대",1]]; },
     scene:S=>{ const rho=S.pkO/100, ex=extra(rho), N=Math.max(1,Math.round(ex*100/150)), B=[blk("r1",-150,-110,-6,300,36,6,"dark"),blk("r2",-150,74,-6,300,36,6,"dark"),blk("r3",-150,-74,-6,36,148,6,"dark"),blk("r4",114,-74,-6,36,148,6,"dark"),blk("lot",-112,-66,-6,224,132,6,"dark")], pm=perm(), occ=Math.round(rho*40), pts=[[132,92],[132,-92],[-132,-92],[-132,92],[132,92]], len=plen(pts);
       for(let i=0;i<40;i++){ const row=Math.floor(i/10), col=i%10, x0=-110+col*22, y0=-60+row*30; B.push(blk("s"+i,x0,y0,0,22,30,1,"thin")); if(pm.indexOf(i)<occ) B.push(...car("c"+i,x0+11,y0+15,row%2?-CO:CO,["acc","","sun"][i%3],.9)); }
       for(let i=0;i<N;i++){ const [x,y,r]=along(pts,(i*len/N+30)%len); B.push(...car("m"+i,x,y,r,"bad")); }
       return {B,L:[tag("o",0,0,10,`빈자리 ${40-occ} / 40`,rho>.9?"bad":"mute",-30),tag("m",132,-92,16,`도는 차 ${N}대`,"bad")],V:[[-160,-120,0],[160,120,0]]}; }},
    {n:"주차 요금",k:"직접 해보기",h:"값을 올리면 빈자리가 생겨요",legend:EX+" 길가 주차 자리 100개, 값이 오르면 대려는 차가 줄어든다고 봤어요.",
     b:`<p>공짜면 대려는 차가 자리보다 많아서 늘 꽉 차요. <b>요금</b>을 올리면 오래 대는 차가 줄고 자리가 비어요. 빈자리가 있으면 도는 차도 줄어요.</p>`,
     c:S=>{ const w=wanted(S), rho=rhoOf(S); return ctl(range("한 시간 주차 요금","pkP",S.pkP,0,4000,500,num(S.pkP)+"원","공짜","4,000원"))+`<p>${num(S.pkP)}원이면 대려는 차가 ${Math.round(w)}대, 자리는 100개예요. ${w>=100?"꽉 차서 빈자리를 찾아 계속 돌아요.":`${Math.round(rho*100)}% 차서 빈자리까지 평균 <b>${r1(extra(rho))}칸</b>이에요.${rho<.6?" 너무 비싸서 자리가 남아돌아요.":""}`}</p>`; },
     r:`일부 도시는 빈자리를 15% 안팎 남기도록 요금을 조절해요. 너무 높으면 가게 손님도 줄 수 있어요.`,
     hud:S=>{ const rho=rhoOf(S), full=wanted(S)>=100; return [["요금",num(S.pkP)+"원",0],["찬 자리",full?"꽉 참":Math.round(rho*100)+"%",1],["빈자리까지",full?"찾기 어려워요":r1(extra(rho))+"칸",1]]; },
     scene:S=>{ const rho=rhoOf(S), full=wanted(S)>=100, occ=Math.round(Math.min(1,wanted(S)/100)*20), N=full?8:Math.min(8,Math.max(0,Math.round(extra(rho)*100/150))), B=[road("rd",-340,-70,700,56),...dashX("dd",-340,360,-42,36,16),walkway("sw",-340,-14,700,14)], pm=seq(20,i=>(i*7)%20);
       for(let i=0;i<20;i++){ const x0=-150+i*15; B.push(blk("s"+i,x0,0,0,15,30,1,"thin")); if(pm[i]<occ) B.push(...car("c"+i,x0+7.5,15,CO,["acc","","sun"][i%3],.8)); }
       for(let i=0;i<N;i++) B.push(...car("m"+i,-300+i*80,-30,0,"bad"));
       const mon=part("monitor","mon",-300,70,{text:num(S.pkP)+"원",w:110,h:80}), bar=part("bar","oc",-200,70,{h:Math.max(4,occ/20*100),m:full?"bad":"acc",grow:1,w:40,d:40});
       return {B:[...B,mon,bar],L:[under(mon,"한 시간 요금"),above(bar,full?"꽉 참":`${Math.round(rho*100)}% 참`,{tone:full?"bad":"ok"}),tag("mm",40,-30,12,N?`도는 차 ${N}대${full?" 이상":""}`:"도는 차 없음",N?"bad":"ok")],V:[[-340,-90,0],[340,110,0]]}; }},
    {n:"층 쌓기",k:"직접 해보기",h:"위로 쌓으면 땅이 줄어요",legend:EX+" 차 24대, 한 대 20㎡, 경사로가 15%를 더 차지한다고 봤어요.",
     b:`<p><b>입체 주차장</b>은 층을 쌓아서 같은 차를 더 작은 땅에 세워요. 대신 경사로가 필요하고 차가 오르내리는 시간이 들어요.</p>`,
     c:S=>{ const f=S.pkF; return ctl(range("층 수","pkF",f,1,6,1,f+"층","1층","6층"))+`<p>24대 × 20 ÷ ${f}층${f>1?" × 1.15":""} = <b>${num(landOf(f))}㎡</b>예요. 한 층에 ${Math.ceil(24/f)}대가 들어가요. ${f>1?`위층까지 평균 ${r1((f-1)/2*25)}초를 더 써요.`:"한 층이면 경사로가 없어요."}</p>`; },
     r:`층을 높이면 짓는 비용이 늘어요. 도심에서는 땅값과 비교해서 층수를 정해요.`,
     hud:S=>[["층",S.pkF+"층",0],["필요한 땅",num(landOf(S.pkF))+"㎡",1],["오르내리는 시간",r1((S.pkF-1)/2*25)+"초",1]],
     scene:S=>{ const f=S.pkF, per=Math.ceil(24/f), cols=Math.ceil(per/2), W=cols*15, x0=-150, B=[blk("gr",x0-4,-52,-6,W+8,104,6,"dark")];
       for(let fl=0;fl<f;fl++){ const z=fl*44; if(fl) B.push(blk("sl"+fl,x0,-48,z-4,W,96,4,""));
         for(let i=0;i<per&&fl*per+i<24;i++){ const row=i%2, col=Math.floor(i/2), cx=x0+col*15+7.5, cy=row?33:-33; B.push(...lift(car(`c${fl}_${i}`,cx,cy,row?-CO:CO,["acc","","sun"][(i+fl)%3]),z)); } }
       [[x0,-48],[x0+W-4,-48],[x0,44],[x0+W-4,44]].forEach(([px,py],i)=>B.push(blk("pl"+i,px,py,0,4,4,f*44-4,"thin")));
       if(f>1) B.push(prism("ramp",[[x0-80,0],[x0,44],[x0,0]],{axis:"y",y:-30,t:22,tone:"sun"}));
       return {B,L:[tag("ld",x0+W/2,-48,f*44,`땅 ${num(landOf(f))}㎡`,"sun",-14),tag("fl",x0+W+60,0,0,`${f}층 · 한 층 ${per}대`,"mute",10)],V:[[-260,-60,0],[x0+W+120,90,0]]}; }},
    {n:"자전거로 바꾸기",k:"직접 해보기",h:"차 한 칸에 자전거 열 대예요",legend:EX+" 차 한 대에 평균 1.3명이 타고, 칸 하나(12.5㎡)에 자전거 10대가 들어간다고 봤어요.",
     b:`<p>주차 칸 10개 가운데 몇 칸을 <b>자전거 거치대</b>로 바꿔 봐요. 한 칸에 자전거를 열 대쯤 둘 수 있어요.</p>`,
     c:S=>{ const b=S.pkB; return ctl(range("거치대로 바꾼 칸","pkB",b,0,10,1,b+"칸","0칸","10칸"))+`<p>차 ${10-b}대 × 1.3명 + 자전거 ${b*10}대 × 1명 = <b>${r1(people(S))}명</b>이 세워요. 한 사람이 쓰는 땅은 차 9.6㎡, 자전거 1.3㎡쯤이에요.</p>`; },
     r:`자전거는 가까운 거리에서 빛나요. 안전한 자전거 길과 보관 장소가 있어야 타는 사람이 늘어요.`,
     hud:S=>[["차",10-S.pkB+"대",0],["자전거",S.pkB*10+"대",0],["세운 사람",r1(people(S))+"명",1]],
     scene:S=>{ const b=S.pkB, B=[blk("lot",-336,-8,-6,272,58,6,"dark")];
       for(let i=0;i<10;i++){ const cx=-325+i*26+11, y0=-4; B.push(blk("s"+i,cx-11,y0,0,22,44,1,"thin"));
         if(i<b){ for(let k=0;k<10;k++) B.push(blk(`bk${i}_${k}`,cx-9+(k%2)*10.5,y0+3+Math.floor(k/2)*8.4,1,5,7.5,5,"acc",{p:circleP(8)})); } else B.push(...car("c"+i,cx,y0+22,CO,["acc","","sun"][i%3],1.5)); }
       const b1=part("bar","b1",30,100,{h:13*1.5,m:"steel",grow:1,w:44,d:44}), b2=part("bar","b2",170,-40,{h:Math.max(4,people(S)*1.5),m:"green",grow:1,w:44,d:44});
       return {B:[...B,b1,b2],L:[above(b1,"모두 차 13명",{tone:"mute"}),above(b2,`지금 ${r1(people(S))}명`,{tone:"ok"}),tag("lb",-330+b*13,-4,0,b?`자전거 ${b*10}대`:"",""),tag("lc",-330+b*26+(10-b)*13,-4,22,b<10?`차 ${10-b}대`:"","mute")].filter(l=>l.text),V:[[-340,-60,0],[250,80,0]]}; }}
    ]});
})();

return [walk,roundabout,bus,parking];
})();
