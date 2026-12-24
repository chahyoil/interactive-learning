"use strict";
/* ═════════ 2장 길이와 시공간 ═════════ */

// ───── 새 부품 세 개 (기차, 로켓, 헛간)
// 기차: 가로(w)로 길어요. 옆면(+y)에 창, 앞면(+x)에 앞유리
ART.rel2Train=(w,d,h,o)=>{ const m=mat(o,"acc"), z0=h*.17, bh=h-z0-9, n=Math.max(2,Math.floor(w/44)), pw=w*.88/n,
    wheel=(cx,cz,r,f)=>pg(Array.from({length:12},(_,i)=>[cx+r*Math.cos(i*Math.PI/6),d,cz+r*Math.sin(i*Math.PI/6)]),f);
  let s=cube(w*.03,d*.1,0,w*.94,d*.8,z0,MAT.navy)+cube(0,0,z0,w,d,bh,m);
  for(let i=0;i<n;i++) s+=onF(w*.06+i*pw,z0+bh*.42,pw*.66,bh*.38,d,"#dff0ff");
  s+=onF(0,z0+bh*.12,w,bh*.1,d,"var(--sun)")+onR(d*.14,z0+bh*.4,d*.72,bh*.4,w,"#dff0ff")+cube(-3,-3,h-9,w+6,d+6,9,MAT.navy);
  for(const cx of [w*.2,w*.8]) s+=wheel(cx,z0*.9,z0*.9,"#24304a")+wheel(cx,z0*.9,z0*.4,"#93a3b6");
  return s; };
SIZE.rel2Train=[230,74,84];
// 로켓: +x쪽이 앞이에요. fire를 주면 뒤에서 불꽃이 나와요
ART.rel2Rocket=(w,d,h,o)=>{ const m=mat(o,"white"), bx=w*.72, y1=d*.9, z0=h*.1, z1=h*.9, f=o.fire||0, B=MAT.bad,
    ring=(cx,cz,r,fill)=>pg(Array.from({length:12},(_,i)=>[cx+r*Math.cos(i*Math.PI/6),y1,cz+r*Math.sin(i*Math.PI/6)]),fill);
  let s=f?pg([[0,d*.3,h*.5],[-f*w*.32,d*.5,h*.5],[0,d*.7,h*.5]],"var(--sun)"):"";
  s+=pg([[0,d/2,z1],[bx*.3,d/2,z1],[0,d/2,h*1.18]],B[1])+pg([[0,y1,h*.4],[bx*.3,y1,h*.4],[-w*.04,d,-h*.08]],B[1]);
  s+=cube(0,d*.1,z0,bx,y1-d*.1,z1-z0,m)+pg([[bx,d*.1,z1],[bx,y1,z1],[w,d/2,h/2]],B[0])+pg([[bx,y1,z1],[bx,y1,z0],[w,d/2,h/2]],B[1]);
  return s+ring(bx*.5,h*.55,h*.17,"#9ad3ff"); };
SIZE.rel2Rocket=[120,44,44];
// 헛간: 지붕을 걷어 낸 모양. l, r가 1이면 왼쪽·오른쪽 문이 닫혀요
ART.rel2Barn=(w,d,h,o)=>{ const t=10, y0=d*.2, y1=d*.8, dz=h*.7, M=MAT.bad, D=MAT.sun,
    end=(x,k)=>cube(x,0,5,t,y0,h-5,M)+cube(x,y1,5,t,d-y1,h-5,M)+cube(x,y0,dz,t,y1-y0,h-dz,M)+(k?cube(x+1,y0,5,t-2,y1-y0,dz-5,D):"");
  return cube(0,0,0,w,d,5,MAT.card)+cube(0,0,5,w,8,h-5,M)+end(0,o.l)+end(w-t,o.r); };
SIZE.rel2Barn=[300,110,110];

// ───── 길이와 시공간: 기존 레슨에 단계 둘을 이어 붙여요
{
  const g=b=>1/Math.sqrt(1-b*b), f=(v,n=2)=>String(+v.toFixed(n)), SQ=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]];
  more(KEEP["space"],{init:{gv:.6,gf:0,pv:.8,pm:0},goals:[["직각 방향은 그대로",0],["눌려 보이는 모양",1]],steps:[
    {n:"직각",k:"직접 해보기",h:"높이는 줄어들지 않아요",legend:"높이는 크게 그렸어요. 기차는 길이 300 m, 높이 4 m예요.",
     b:`<p>높이도 줄어든다면, 땅에서는 문틀을 지나는 기차가 기차에서는 부딪혀요. 두 이야기가 어긋나니 직각 방향은 <b>그대로</b>예요.</p>`,
     c:S=>ctl(range("기차 속도","gv",S.gv,0,.9,.05,f(S.gv)+"c","멈춤","0.9c")+picks("누구 기준으로 볼까요?","gf",["땅 기준","기차 기준"],S.gf))+`<p>${S.gf?"문틀의 두께만 얇아지고 높이는 그대로예요.":`기차만 ${f(300/g(S.gv),0)} m로 짧아져요. 높이는 4 m 그대로예요.`}</p>`,
     r:`기차의 폭도 같아요. 그래서 로런츠 변환은 x와 t만 바꿔요.`,
     hud:S=>[["기차 길이",f(300/g(S.gv),0)+" m",1],["기차 높이","4 m"],["문틀 높이","4 m"]],
     scene:S=>{ const k=g(S.gv), L=S.gf?240:240/k, T=S.gf?16/k:16, H=84, Z=8, a=20+110*S.gv, dir=S.gf?-1:1, x0=S.gf?-T/2-12:L/2+12;
       return {B:[part("pad","gr",0,0,{w:560,d:190,h:Z}),part("rel2Train","tr",0,0,{w:L,d:74,h:H,z:Z,m:"acc"}),
         {id:"gl",x:-T/2,y:-92,z:Z,w:T,d:46,h:H+30,tone:"dark"},{id:"gr2",x:-T/2,y:46,z:Z,w:T,d:46,h:H+30,tone:"dark"},{id:"gt",x:-T/2,y:-46,z:Z+H,w:T,d:92,h:30,tone:"dark"}],
         W:S.gv?[{p:[[x0,0,Z+H+50],[x0+dir*a,0,Z+H+50]],tone:"sun",arrow:1,over:1}]:[],
         L:[{id:"len",x:0,y:100,z:Z,dy:30,text:`기차 길이 ${f(S.gf?300:300/k,0)} m`,tone:"sun"},{id:"hi",x:0,y:0,z:Z+H+30,dy:-30,text:"높이 4 m 그대로",tone:"ok"}],V:[[-280,-100,0],[280,100,170]]}; }},
    {n:"사진",k:"직접 해보기",h:"사진에는 눌려 보이지 않아요",legend:"위에서 내려다본 그림이에요. 카메라는 물체 옆에서 찍어요.",
     b:`<p>자로 <b>동시에</b> 재면 짧아져요. 그런데 카메라는 빛이 <b>한꺼번에 도착한 모습</b>을 찍어요.</p><p>먼 쪽 모서리의 빛은 더 일찍 출발해요. 그래서 눌린 게 아니라 <b>돌아간 것</b>처럼 보여요.</p>`,
     c:S=>ctl(range("물체의 속도","pv",S.pv,.1,.95,.05,f(S.pv)+"c","느림","0.95c")+picks("무엇을 볼까요?","pm",["자로 잰 모양","사진에 찍힌 모양"],S.pm))+`<p>${S.pm?`사진 속 정육면체는 크기 그대로 <b>${f(Math.asin(S.pv)*180/Math.PI,0)}°</b> 돌아간 모양이에요.`:`자로 재면 달리는 방향 길이만 ${Math.round(100/g(S.pv))}%예요.`}</p>`,
     r:`멀리서 작은 물체를 찍을 때의 이야기예요. 공은 사진에서도 둥글게 찍혀요.`,
     hud:S=>[["자로 잰 길이",Math.round(100/g(S.pv))+"%",1],["사진 속 돌아간 각",f(Math.asin(S.pv)*180/Math.PI,0)+"°",1]],
     scene:S=>{ const k=g(S.pv), ph=Math.asin(S.pv), a=90, mid=S.pm?{id:"ob",x:-a/2,y:-a/2,z:6,w:a,d:a,h:a,axis:"z",p:SQ,rot:ph,tone:"sun"}:{id:"ob",x:-a/(2*k),y:-a/2,z:6,w:a/k,d:a,h:a,tone:"acc"};
       return {B:[part("pad","gr",0,0,{w:520,d:230,h:6}),{id:"gh",x:-a/2,y:-a/2,z:6,w:a,d:a,h:a,tone:"ghost"},mid,part("phone","cam",0,150,{icon:"photo",z:6})],
         W:[{p:[[0,a/2,60],[0,120,60]],tone:"sun",arrow:1,over:1},{p:[[a/2+30,0,a+20],[a/2+30+20+120*S.pv,0,a+20]],tone:"acc",arrow:1,over:1}],
         L:[{id:"lb",x:0,y:0,z:a+6,dy:-60,text:S.pm?"찍힌 모양":"잰 모양",tone:"sun"},{id:"cm",x:0,y:150,z:6,dy:34,text:"카메라",tone:"mute"}],V:[[-250,-120,0],[250,160,130]]}; }}
  ]});
}

const LORENTZ_=(()=>{
  const V=[.6,.8], g=b=>1/Math.sqrt(1-b*b), f=(v,n=2)=>String(+v.toFixed(n)), U=34, X=x=>-170+x*U;
  const sup=n=>String(n).replace(/-/g,"⁻").replace(/\d/g,d=>"⁰¹²³⁴⁵⁶⁷⁸⁹"[d]), sci=v=>{ const e=Math.floor(Math.log10(v)), m=v/10**e; return `${m.toFixed(1)}×10${sup(e)}`; };
  const pc=r=>r>=.01?f(r*100,1)+"%":sci(r*100)+"%";
  const gm1=b=>b*b/(Math.sqrt(1-b*b)*(1+Math.sqrt(1-b*b)));            // γ − 1을 정확히
  const EV=[["A",0,0],["B",5,10],["C",4,2],["D",10,10]];
  const SLOW=[["자동차 100 km/h",100/3.6],["제트기 900 km/h",250],["인공위성 7.7 km/s",7700],["0.01c",2997924.58],["0.1c",29979245.8],["0.6c",.6*299792458],["0.9c",.9*299792458]].map(([n,v])=>[n,v/299792458]);
  // 그림 도우미: 나무판(자), 눈금, 번개
  const plank=(id,y,a,b,tone)=>({id,x:a,y,z:0,w:b-a,d:16,h:6,tone});
  const ticks=(y,a,b,step,o0=a)=>{ const W=[]; for(let n=Math.ceil((a-o0)/step-1e-6);o0+n*step<=b+1e-6;n++) W.push({p:[[o0+n*step,y,6],[o0+n*step,y+16,6]],tone:"solid"}); return W; };
  const bolt=(id,x,y,z,k)=>prism(id,[[0,0],[24,65],[6,62],[20,116],[-21,49],[-4,51]].map(([a,b])=>[x+a*k,z+b*k]),{y,t:7,tone:"sun"});
  const mark=(id,x,y,tone,h=14)=>({id,x:x-4,y,z:6,w:8,d:16,h,tone});
  const stage=()=>[part("pad","gr",0,0,{w:640,d:150,h:8}),part("rel2Train","tr",-10,0,{w:230,d:74,h:84,z:8}),part("person","pg",-290,50,{z:8,m:"sun"}),part("person","pt",-70,0,{z:92,m:"violet"})];
  const rulers=(S,b,t,xe)=>{ const gm=g(b), ox=X(b*t), uT=U/gm, lo=Math.max(-176,ox-4*uT), hi=Math.min(176,ox+14*uT);
    return {B:[plank("rg",-90,-176,176,"sun"),plank("rt",20,lo,hi,"acc")],W:[...ticks(-90,-176,176,U,X(0)),...ticks(20,lo,hi,uT,ox)],ox,uT}; };
  return {id:"lorentz",title:"좌표를 바꾸는 식",sub:"땅에서 적은 기록을 기차의 기록으로 바꿔요.",legend:EX,key:"로런츠 변환 갈릴레이 변환 좌표 시각 광초 간격 불변량",
    init:()=>({step:0,v:.5,sv:0,x:5,t:10,ev:1,vi:3,dx:5,dt:3,iv:.6}),
    goals:[["옛 식이 안 맞는 까닭",0],["위치를 바꾸는 식",1],["시각을 바꾸는 식",2],["두 기록을 표로 적기",3],["느린 속도에서의 차이",4],["사건 사이의 간격",5],["틀이 바뀌어도 같은 값",6]],
    hud:S=>{ const s=S.step, b=V[S.sv], gm=g(b);
      if(s===0) return [["기차 속도",f(S.v)+"c",0],["옛 식의 빛",f(1-S.v)+"c",1],["실험으로 잰 빛","1c",0]];
      if(s===1) return [["땅의 위치 x",S.x+" 광초",0],["기차의 위치 x′",f(gm*(S.x-b*10))+" 광초",1]];
      if(s===2) return [["땅의 시각 t",S.t+"초",0],["기차의 시각 t′",f(gm*(S.t-b*5))+"초",1]];
      if(s===3){ const [n,x,t]=EV[S.ev]; return [["땅 (x, t)",`(${x}, ${t})`,0],["기차 (x′, t′)",`(${f(gm*(x-b*t))}, ${f(gm*(t-b*x))})`,1]]; }
      if(s===4){ const c=SLOW[S.vi][1]; return [["속도",f(c,c<.001?9:3)+"c",0],["x′의 차이",pc(gm1(c)),1]]; }
      if(s===5){ const ax=g(.6)*(S.dx-.6*S.dt), at=g(.6)*(S.dt-.6*S.dx); return [["땅 (Δx, Δt)",`(${S.dx}, ${S.dt})`,0],["기차 (Δx′, Δt′)",`(${f(ax)}, ${f(at)})`,1]]; }
      return [["땅의 간격²","16",0],["기차의 간격²","16",1]]; },
    steps:[
      {n:"옛 식",k:"직접 해보기",h:"기차에서 본 빛은 느려질까요?",
       b:`<p>옛날 식(<b>갈릴레이 변환</b>)은 x′ = x − vt, t′ = t예요. 시간은 누구에게나 같다고 봐요.</p><p>이 식을 앞으로 가는 빛에 쓰면 기차 안에서는 (1−v)c가 나와요.</p>`,
       c:S=>ctl(range("기차 속도","v",S.v,0,.9,.1,f(S.v)+"c","멈춤","0.9c"))+`<p>${S.v?`옛 식이면 기차에서 잰 빛은 <b>${f(1-S.v)}c</b>예요. 하지만 실험에서는 늘 <b>1c</b>예요.`:"기차가 멈추면 옛 식도 맞아요. 속도를 올려 보세요."}</p>`,
       r:`빛이 어느 틀에서나 c라는 건 실험으로 확인된 사실이에요. 식이 실험과 다르면 식을 고쳐야 해요.`,
       scene:S=>{ const y=0, L=300, z=[130,190,250];
         return {B:stage(),W:[{p:[[-110,y,z[0]],[190,y,z[0]]],tone:"sun",arrow:1,over:1},{p:[[-110,y,z[1]],[-110+L*(1-S.v),y,z[1]]],tone:"bad",arrow:S.v<.95?1:0,over:1},{p:[[-110,y,z[2]],[190,y,z[2]]],tone:"acc",arrow:1,over:1}],
           L:[{id:"l1",x:-110,y,z:z[0],dy:-20,text:"땅에서 잰 빛 1c",tone:"sun"},{id:"l2",x:-110,y,z:z[1],dy:-20,text:`옛 식: 기차에서 ${f(1-S.v)}c`,tone:"bad"},{id:"l3",x:-110,y,z:z[2],dy:-20,text:"실제로 잰 값 1c",tone:"ok"},{id:"p1",x:-290,y:50,z:60,dy:-20,text:"땅 사람",tone:"mute"},{id:"p2",x:-70,y:0,z:60,dy:30,text:"기차 사람",tone:"mute"}],V:[[-330,-80,0],[240,80,330]]}; }},
      {n:"위치 식",k:"직접 해보기",h:"x′ = γ(x − vt)로 바꿔요",legend:"x는 광초(빛이 1초에 가는 거리), t는 초예요. 사건은 t = 10초에 일어났어요.",
       b:`<p>맞는 식은 <b>x′ = γ(x − vt)</b>예요. 기차의 원점은 땅에서 vt까지 갔어요. 땅에서는 기차의 자가 짧게 보여서 γ를 곱해요.</p>`,
       c:S=>{ const b=V[S.sv], gm=g(b); return ctl(range("사건의 위치 x","x",S.x,0,10,1,S.x+" 광초","0","10")+picks("기차 속도","sv",["0.6c","0.8c"],S.sv))+`<p>γ = ${f(gm)}, vt = ${f(b)} × 10 = ${f(b*10)}광초예요. x′ = ${f(gm)} × (${S.x} − ${f(b*10)}) = <b>${f(gm*(S.x-b*10))}</b> 광초</p>`; },
       r:`기차의 눈금은 땅에서 보면 1/γ로 촘촘해요. 사건까지 눈금 몇 칸인지 세면 x′가 나와요.`,
       scene:S=>{ const b=V[S.sv], r=rulers(S,b,10,S.x), Xe=X(S.x), xp=g(b)*(S.x-b*10);
         return {B:[...r.B,mark("om",r.ox,20,"dark",22),mark("em",Xe,20,"sun",22),bolt("bt",Xe,-84,6,.5)],W:[...r.W,{p:[[Xe,-76,6],[Xe,16,6]],tone:""}],
           L:[{id:"a",x:Xe,y:-84,z:68,dy:-24,text:`x = ${S.x}`,tone:"sun"},{id:"o",x:r.ox,y:-27,z:6,dy:0,text:"기차 자의 0",tone:"mute"},{id:"c",x:Xe,y:36,z:0,dy:26,text:`x′ = ${f(xp)}`,tone:"ok"},{id:"g1",x:-176,y:-90,z:6,dy:30,text:"땅의 자",tone:"mute"}],V:[[-230,-110,0],[220,60,100]]}; }},
      {n:"시각 식",k:"직접 해보기",h:"t′ = γ(t − vx/c²)",legend:"c = 1로 두면 vx/c²는 v × x예요. 사건은 x = 5광초에서 일어났어요.",
       b:`<p>시간도 바뀌어요. 기차 시계는 <b>t′ = γ(t − vx/c²)</b>를 읽어요. 사건이 멀수록 기차 시각이 더 일러요.</p>`,
       c:S=>{ const b=V[S.sv], gm=g(b); return ctl(range("땅의 시각 t","t",S.t,0,10,1,S.t+"초","0","10")+picks("기차 속도","sv",["0.6c","0.8c"],S.sv))+`<p>t′ = ${f(gm)} × (${S.t} − ${f(b)} × 5) = <b>${f(gm*(S.t-b*5))}</b>초${gm*(S.t-b*5)<0?" (기차 시계가 0이 되기 전이에요)":""}</p>`; },
       r:`vx/c²는 아주 작은 수예요. 그래서 평소에는 두 시계가 같아 보이는 거예요.`,
       scene:S=>{ const b=V[S.sv], tp=g(b)*(S.t-b*5), Xe=X(5), cg=part("clock","cg",-120,60,{w:64,d:64,h:76,t:S.t/12}), ct=part("clock","ct",120,60,{w:64,d:64,h:76,t:((tp%12)+12)%12/12,st:tp<0?"bad":"ok"});
         return {B:[plank("rg",-90,-176,176,"sun"),cg,ct,bolt("bt",Xe,-84,6,.5)],W:[...ticks(-90,-176,176,U,X(0)),{...link(cg,ct,{gap:40}),tone:"mute"},{p:[[Xe,-76,40],[-120,26,40]],tone:"sun",arrow:1,flow:go2(1.6)},{p:[[Xe,-76,40],[120,26,40]],tone:"acc",arrow:1,flow:go2(1.6,"acc")}],
           L:[{id:"a",x:Xe,y:-84,z:68,dy:-24,text:"x = 5 광초",tone:"sun"},under(cg,`땅 시계 t = ${S.t}초`),under(ct,`기차 시계 t′ = ${f(tp)}초`,{tone:tp<0?"bad":"ok"})],V:[[-230,-120,0],[230,110,120]]}; }},
      {n:"표 만들기",k:"직접 해보기",h:"사건 네 개를 바꿔 적어요",legend:"두 눈금자는 각자의 틀에서 잰 위치예요. 선은 같은 사건을 이어요.",
       b:`<p>두 식을 함께 쓰면 땅의 기록 (x, t)가 기차의 기록 (x′, t′)로 바뀌어요.</p><p>사건을 하나씩 골라 표를 채워 보세요.</p>`,
       c:S=>{ const b=V[S.sv], gm=g(b), [n,x,t]=EV[S.ev], xp=gm*(x-b*t), tp=gm*(t-b*x); return ctl(picks("사건","ev",EV.map(e=>e[0]),S.ev)+picks("기차 속도","sv",["0.6c","0.8c"],S.sv))+`<p>${n}: (${x}, ${t}) → (${f(xp)}, ${f(tp)})</p><p>${tp<-1e-9?"t′가 음수예요. 기차 시계가 0이 되기 전의 일이에요.":x===t&&x?"빛이 지나간 사건이라 x′와 t′가 같아요.":x?"두 틀의 숫자가 모두 달라졌어요.":"원점은 두 틀에서 똑같아요."}</p>`; },
       r:`사건이 일어났다는 사실은 같고, 적는 숫자만 틀마다 달라요.`,
       scene:S=>{ const b=V[S.sv], gm=g(b), B=[plank("rg",-90,-176,176,"sun"),plank("rt",20,-176,176,"acc")], W=[...ticks(-90,-176,176,U,X(0)),...ticks(20,-176,176,U,0)], L=[];
         EV.forEach(([n,x,t],i)=>{ const xp=gm*(x-b*t), on=i===S.ev, xg=X(x), xt=xp*U-(xp*U>170?0:0); B.push(mark("g"+i,xg,-90,on?"sun":"dark",on?34:14),mark("t"+i,xt,20,on?"ok":"dark",on?34:14)); W.push({p:[[xg,-74,8],[xt,20,8]],tone:on?"sun":"mute"});
           if(on) L.push({id:"pg",x:xg,y:-90,z:36,dy:-22,text:`(${x}, ${t})`,tone:"sun"},{id:"pt",x:xt,y:36,z:0,dy:26,text:`(${f(xp)}, ${f(gm*(t-b*x))})`,tone:"ok"}); });
         return {B,W,L:[...L,{id:"n1",x:-176,y:-90,z:6,dy:30,text:"땅의 자",tone:"mute"},{id:"n2",x:-176,y:36,z:6,dy:26,text:"기차의 자",tone:"mute"}],V:[[-240,-110,0],[220,60,60]]}; }},
      {n:"느린 속도",k:"직접 해보기",h:"느리면 옛 식과 같아져요",legend:"사건은 x = 10광초, t = 5초예요. 막대는 옛 식과 새 식의 값이에요.",
       b:`<p>자동차처럼 느리면 v/c가 아주 작아서 γ는 거의 1, vx/c²는 거의 0이에요. 새 식이 <b>옛 식</b>과 똑같아져요.</p><p>속도를 올릴수록 차이가 커져요.</p>`,
       c:S=>{ const c=SLOW[S.vi][1], gm=g(c); return ctl(range("속도","vi",S.vi,0,6,1,SLOW[S.vi][0],"느림","빠름"))+`<p>x′의 차이는 옛 식의 <b>${pc(gm1(c))}</b>, t′의 차이는 <b>${pc(Math.abs(gm*(5-c*10)-5)/5)}</b>예요.</p>`; },
       r:`일상의 속도에서는 차이가 너무 작아서 잴 수 없어요. 그래서 옛 식으로도 늘 맞았던 거예요.`,
       scene:S=>{ const c=SLOW[S.vi][1], gm=g(c), a=[10-c*5,gm*(10-c*5),5,gm*(5-c*10)], nm=["옛 x′","새 x′","옛 t′","새 t′"], B=a.map((v,i)=>part("bar","b"+i,-225+i*150,0,{w:60,d:60,h:Math.max(4,Math.abs(v)*(i<2?17:30)),m:v<0?"bad":["card","acc","card","acc"][i],grow:1}));
         return {B,L:B.map((b,i)=>above(b,`${nm[i]} ${f(a[i])}`,{tone:i%2?"":"mute"})),V:[[-270,0,230],[270,0,0]]}; }},
      {n:"두 사건",k:"직접 해보기",h:"사건 둘 사이의 간격도 바뀌어요",legend:"기차 속도는 0.6c예요. 사건 A는 두 틀의 원점이고, 사건 B가 움직여요.",
       b:`<p>사건 A를 원점에 두고, B와의 간격 Δx, Δt를 바꿔요. 식은 똑같이 <b>Δx′ = γ(Δx − vΔt)</b>, <b>Δt′ = γ(Δt − vΔx)</b>예요.</p>`,
       c:S=>{ const gm=g(.6), ax=gm*(S.dx-.6*S.dt), at=gm*(S.dt-.6*S.dx); return ctl(range("거리 Δx","dx",S.dx,0,10,1,S.dx+" 광초","0","10")+range("시간 Δt","dt",S.dt,0,10,1,S.dt+"초","0","10"))+`<p>Δx′ = ${f(ax)}광초, Δt′ = <b>${f(at)}</b>초${S.dt===0&&S.dx?" 땅에서 동시인 두 사건이 기차에서는 동시가 아니에요.":""}</p>`; },
       r:`Δt가 0인 동시 사건도 기차에서는 시간 차이가 생겨요. 이게 다음 시간에 볼 동시의 상대성이에요.`,
       scene:S=>{ const gm=g(.6), ax=gm*(S.dx-.6*S.dt), at=gm*(S.dt-.6*S.dx), sx=-170+S.dx*U, xt=-60+ax*24, B=[plank("rg",-90,-176,176,"sun"),plank("rt",20,-250,250,"acc"),mark("ga",-170,-90,"dark",24),mark("gb",sx,-90,"sun",24),mark("ta",-60,20,"dark",24),mark("tb",xt,20,at<0?"bad":"ok",24),
           part("bar","bt",330,-90,{w:34,d:34,h:Math.max(4,S.dt*12),m:"sun",grow:1}),part("bar","bp",330,20,{w:34,d:34,h:Math.max(4,Math.abs(at)*12),m:at<0?"bad":"acc",grow:1})];
         return {B,W:[...ticks(-90,-176,176,U,-170),...ticks(20,-250,250,24,-60)],L:[{id:"a1",x:sx,y:-90,z:24,dy:-24,text:`B (${S.dx}, ${S.dt})`,tone:"sun"},{id:"a2",x:xt,y:36,z:0,dy:52,text:`B′ (${f(ax)}, ${f(at)})`,tone:at<0?"bad":"ok"},{id:"a3",x:330,y:-90,z:S.dt*12,dy:-24,text:`Δt ${S.dt}`,tone:"sun"},{id:"a4",x:330,y:20,z:Math.abs(at)*12,dy:-24,text:`Δt′ ${f(at)}`,tone:at<0?"bad":"ok"}],V:[[-280,-120,0],[370,50,170]]}; }},
      {n:"안 변해요",k:"직접 해보기",h:"틀이 달라도 같은 값이 있어요",legend:"사건 사이는 Δx = 3광초, Δt = 5초예요. 막대 높이는 제곱 값이에요.",
       b:`<p>Δx′와 Δt′는 틀마다 달라도 <b>(Δt)² − (Δx)²</b>은 같아요. 이 값을 사건 사이의 <b>간격</b>이라고 해요.</p><p>속도를 바꿔도 막대의 차이는 그대로예요.</p>`,
       c:S=>{ const gm=g(S.iv), ax=gm*(3-5*S.iv), at=gm*(5-3*S.iv); return ctl(range("기차 속도","iv",S.iv,0,.95,.05,f(S.iv)+"c","멈춤","0.95c"))+`<p>땅: 5² − 3² = <b>16</b><br>기차: ${f(at)}² − (${f(ax)})² = <b>${f(at*at-ax*ax,1)}</b></p>`; },
       r:`이 간격은 시공간 그림에서 거리와 같은 구실을 해요. 다음 시간에 그림으로 확인해요.`,
       scene:S=>{ const gm=g(S.iv), ax=gm*(3-5*S.iv), at=gm*(5-3*S.iv), u=4.2, tone=i=>["acc","sun","green"][i], a=chart([25,9,16],{y:-100,x:-130,sp:130,w:56,d:56,unit:u,id:"ga",tone}), b=chart([at*at,ax*ax,at*at-ax*ax],{y:100,x:-130,sp:130,w:56,d:56,unit:u,id:"gb",tone}), nm=["t²","x²","차"];
         return {B:[...a,...b],L:[...a.map((p,i)=>under(p,`${nm[i]} ${f([25,9,16][i],1)}`,{tone:i>1?"ok":"mute"})),...b.map((p,i)=>under(p,`${nm[i]} ${f([at*at,ax*ax,at*at-ax*ax][i],1)}`,{tone:i>1?"ok":"mute"})),{id:"s1",x:-300,y:-100,z:0,dy:0,text:"땅",tone:"sun"},{id:"s2",x:-300,y:100,z:0,dy:0,text:"기차",tone:"sun"}],V:[[-330,-140,0],[200,140,230]]}; }}
    ]};
})();

const MINKOW=(()=>{
  const f=(v,n=2)=>String(+v.toFixed(n)), g=b=>1/Math.sqrt(1-b*b), K=1/(2*C), U=22;
  // 시공간 그림은 화면 위에 반듯하게 서 있어요: 가로는 곳 x(광초), 세로는 때 t(초)
  const at=(x,t)=>[x*U*K,-x*U*K,t*U], ln=(a,b,tone,o={})=>({p:[at(...a),at(...b)],tone,...o});
  const VV=[at(-11.5,-.7),at(11.5,11)];
  const dot=(id,x,t,tone="sun",r=8)=>({id,x:x*U*K-r,y:-x*U*K-r,z:t*U-4,w:2*r,d:2*r,h:8,tone,...CYL});
  const tag=(id,x,t,text,tone="",dy=-26)=>({id,x:x*U*K,y:-x*U*K,z:t*U,dy,text,tone});
  const frame=(x0,x1,t0,t1)=>{ const W=[]; for(let x=Math.ceil(x0/2)*2;x<=x1;x+=2) if(x) W.push(ln([x,t0],[x,t1],"mute")); for(let t=Math.ceil(t0/2)*2;t<=t1;t+=2) if(t) W.push(ln([x0,t],[x1,t],"mute"));
    return [...W,ln([x0,0],[x1+.6,0],"solid",{arrow:1}),ln([0,t0],[0,t1+.6],"solid",{arrow:1})]; };
  const clip=(a,b,x0,x1,t0,t1)=>{ let u0=0,u1=1; const d=[b[0]-a[0],b[1]-a[1]]; for(const [p,q] of [[-d[0],a[0]-x0],[d[0],x1-a[0]],[-d[1],a[1]-t0],[d[1],t1-a[1]]]){ if(p===0){ if(q<0) return null; } else { const r=q/p; if(p<0){ if(r>u1) return null; if(r>u0) u0=r; } else { if(r<u0) return null; if(r<u1) u1=r; } } }
    return [[a[0]+u0*d[0],a[1]+u0*d[1]],[a[0]+u1*d[0],a[1]+u1*d[1]]]; };
  const VS=[0,.3,.6,.8,1], STEP=[-1,0,1];
  const pathOf=legs=>{ const p=[[0,0]]; legs.forEach((d,i)=>p.push([p[i][0]+d*1.2,2*(i+1)])); return p; };
  const hyp=c=>{ const P=[]; for(let x=-10;x<=10.01;x+=.5){ const t=Math.sqrt(c+x*x); if(t<=10.4) P.push(at(x,t)); } return P; };
  return {id:"minkowski",title:"시공간 그림",sub:"가로는 곳, 세로는 때. 사건을 점으로 찍어 봐요.",legend:EX,key:"민코프스키 시공간 세계선 빛원뿔 간격 동시선",
    init:()=>({step:0,ex:3,et:5,lt:5,wv:2,legs:[],go:-1,qx:3,qt:5,gx:1,gt:5,bv:.6,sv:.6}),
    enter:S=>{ if(S.step===3) S.legs=[]; },
    changed:(S,k)=>{ if(k==="go"){ if(S.go===3) S.legs=[]; else if(S.legs.length<5) S.legs.push(S.go-1); S.go=-1; } },
    goals:[["사건을 점으로 찍기",0],["빛은 45도 선",1],["세계선의 기울기",2],["세계선 그려 보기",3],["빛원뿔 안과 밖",4],["사건 사이의 간격",5],["기울어지는 축",6],["동시가 아닌 선",7]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["곳 x",S.ex+" 광초",0],["때 t",S.et+"초",1]];
      if(s===1) return [["지난 시간",S.lt+"초",0],["빛이 간 거리",S.lt+" 광초",1]];
      if(s===2) return [["속도",f(VS[S.wv])+"c",0],["선의 기울기","x ÷ t = "+f(VS[S.wv]),1]];
      if(s===3){ const p=pathOf(S.legs).at(-1); return [["지난 시간",p[1]+"초",0],["위치",f(p[0])+" 광초",1]]; }
      if(s===4){ const k=Math.abs(S.qt)>Math.abs(S.qx)?"안":Math.abs(S.qt)<Math.abs(S.qx)?"밖":"선 위"; return [["사건 (x, t)",`(${S.qx}, ${S.qt})`,0],["빛원뿔",k,1]]; }
      if(s===5){ const a=[g(.6)*(S.gx-.6*S.gt),g(.6)*(S.gt-.6*S.gx)], b=[g(.8)*(S.gx-.8*S.gt),g(.8)*(S.gt-.8*S.gx)], q=S.gt*S.gt-S.gx*S.gx; return [["땅",f(q,1),0],["0.6c 기차",f(a[1]**2-a[0]**2,1),1],["0.8c 기차",f(b[1]**2-b[0]**2,1),1]]; }
      if(s===6){ const gm=g(S.bv); return [["땅 (x, t)","(4, 6)",0],["기차 (x′, t′)",`(${f(gm*(4-6*S.bv))}, ${f(gm*(6-4*S.bv))})`,1]]; }
      const gm=g(S.sv); return [["땅에서 B − A","0초",0],["기차에서 B − A",f(-8*gm*S.sv)+"초",1]]; },
    steps:[
      {n:"사건 찍기",k:"직접 해보기",h:"점 하나가 사건 하나예요",
       b:`<p>시공간 그림에서 가로는 <b>곳</b> x, 세로는 <b>때</b> t예요. 점 하나가 <b>사건</b> 하나예요.</p><p>x는 광초, t는 초로 재요. 슬라이더로 점을 찍어 보세요.</p>`,
       c:S=>ctl(range("곳 x","ex",S.ex,-8,8,1,S.ex+" 광초","왼쪽","오른쪽")+range("때 t","et",S.et,0,10,1,S.et+"초","처음","10초"))+`<p>${S.ex||S.et?`${S.ex<0?"왼쪽":S.ex?"오른쪽":"같은 곳"}${S.ex?" "+Math.abs(S.ex)+"광초":""}, ${S.et}초째에 일어난 사건이에요.`:"원점은 ‘여기, 지금’이에요."}</p>`,
       r:`광초는 빛이 1초에 가는 거리로, 약 30만 km예요. 이렇게 재면 곳과 때를 같은 눈금으로 읽을 수 있어요.`,
       scene:S=>({B:[part("person","me",34,34,{h:46}),dot("ev",S.ex,S.et,"sun",9)],W:[...frame(-10,10,0,10),ln([S.ex,0],[S.ex,S.et],""),ln([0,S.et],[S.ex,S.et],"")],
         L:[tag("e",S.ex,S.et,`(${S.ex}, ${S.et})`,"sun"),{id:"ax",x:10.8*U*K,y:-10.8*U*K,z:0,dy:26,text:"곳 x",tone:"mute"},{id:"at",x:0,y:0,z:10.9*U,dy:-26,text:"때 t",tone:"mute"}],V:VV})},
      {n:"빛의 길",k:"직접 해보기",h:"빛은 45도 선을 그려요",
       b:`<p>빛은 1초에 1광초를 가요. 그래서 <b>x = t</b>가 돼요. 시공간 그림에서 빛은 항상 <b>45도 선</b>이에요.</p><p>원점에서 손전등을 켜 볼게요.</p>`,
       c:S=>ctl(range("켠 뒤 지난 시간","lt",S.lt,0,10,1,S.lt+"초","0","10초"))+`<p>${S.lt?`${S.lt}초 뒤 빛은 양쪽으로 <b>${S.lt}광초</b>씩 갔어요.`:"아직 켜기만 했어요. 시간을 늘려 보세요."}</p>`,
       r:`빛보다 빠른 점은 이 선 밖에 있어요. 다음 시간에 볼 ‘갈 수 없는 곳’이에요.`,
       scene:S=>({B:[part("person","me",34,34,{h:46}),dot("r",S.lt,S.lt,"sun",8),dot("l",-S.lt,S.lt,"sun",8)],W:[...frame(-10,10,0,10),ln([0,0],[S.lt,S.lt],"sun thick"),ln([0,0],[-S.lt,S.lt],"sun thick"),ln([S.lt,S.lt],[10,10],"mute"),ln([-S.lt,S.lt],[-10,10],"mute")],
         L:[tag("e",S.lt,S.lt,S.lt?`빛 ${S.lt}광초`:"켰어요","sun"),{id:"on",x:0,y:0,z:0,dy:34,text:"손전등 켜기",tone:"mute"}],V:VV})},
      {n:"기울기",k:"직접 해보기",h:"빨리 갈수록 선이 눕는 이유",
       b:`<p>달리는 물체가 그리는 선을 <b>세계선</b>이라고 해요. 멈춰 있으면 곧게 서고, 빠를수록 옆으로 누워요.</p><p>속도를 골라서 비교해 보세요.</p>`,
       c:S=>{ const v=VS[S.wv]; return ctl(picks("속도","wv",["멈춤","0.3c","0.6c","0.8c","빛"],S.wv))+`<p>${v?`1초에 ${f(v)}광초를 가서, 선이 세로축에서 <b>${f(Math.atan(v)*180/Math.PI,0)}°</b> 기울어요.`:"멈춘 사람의 세계선은 곧게 서요. 시간만 흘러요."}</p>`; },
       r:`세로축에서 45도보다 더 눕는 선은 빛보다 빠르다는 뜻이라, 실제 물체는 그릴 수 없어요.`,
       scene:S=>{ const v=VS[S.wv]; return {B:[dot("e",v*10,10,v===1?"sun":"acc",9)],W:[...frame(-10,10,0,10),...VS.map((q,i)=>ln([0,0],[q*10,10],i===S.wv?(q===1?"sun thick":"acc thick"):"mute")),],
         L:[tag("e",v*10,10,v===1?"빛 1c":v?`${f(v)}c`:"멈춤",v===1?"sun":"ok"),{id:"o",x:0,y:0,z:0,dy:30,text:"원점",tone:"mute"}],V:VV}; }},
      {n:"그려 보기",k:"직접 해보기",h:"세계선을 직접 그려 봐요",legend:"한 번에 2초씩, 다섯 번까지 이어 붙여요. 회색 선은 지금 위치에서 갈 수 있는 한계(빛)예요.",
       b:`<p>2초마다 방향을 골라 이어 붙여요. 속도는 0.6c이거나 멈춤이에요.</p><p>어떻게 그려도 선은 <b>위로만</b> 올라가요. 시간은 되돌릴 수 없으니까요.</p>`,
       c:S=>{ const n=S.legs.length, p=pathOf(S.legs).at(-1); return ctl(picks("2초 동안 어떻게 할까요?","go",["← 0.6c","멈춤","→ 0.6c","지우기"],S.go))+`<p>${n?`${n}번 이어 붙였어요. ${p[1]}초가 지나 <b>${f(p[0])}광초</b> 곳에 있어요.`:"버튼을 눌러 2초씩 이어 붙여 보세요."}${n===5?" 다 그렸어요!":""}</p>`; },
       r:`방향을 바꾸려면 가속해야 해요. 여기서는 순간 가속이라고 단순하게 그렸어요.`,
       scene:S=>{ const p=pathOf(S.legs), e=p.at(-1), W=[...frame(-10,10,0,10)]; if(e[1]<10){ W.push(ln(e,[e[0]+(10-e[1]),10],"mute"),ln(e,[e[0]-(10-e[1]),10],"mute")); }
         for(let i=1;i<p.length;i++) W.push(ln(p[i-1],p[i],"acc thick",{arrow:i===p.length-1}));
         return {B:[part("person","me",34,34,{h:46}),...p.slice(1).map((q,i)=>dot("j"+i,q[0],q[1],i===p.length-2?"sun":"acc",7))],W,L:S.legs.length?[tag("e",e[0],e[1],`${e[1]}초 · ${f(e[0])}광초`,"sun")]:[{id:"s",x:0,y:0,z:0,dy:34,text:"출발",tone:"mute"}],V:VV}; }},
      {n:"빛원뿔",k:"직접 해보기",h:"영향을 주고받을 수 있는 곳",legend:"원점은 ‘지금, 여기’예요. 사건을 찍어서 원점과 이어질 수 있는지 봐요.",
       b:`<p>원점에서 나간 빛이 그리는 두 선 사이가 <b>빛원뿔</b>이에요. 원뿔 안의 사건은 빛보다 느려도 닿을 수 있고, 밖은 서로 알 수 없어요.</p>`,
       c:S=>{ const a=Math.abs(S.qx), b=Math.abs(S.qt); return ctl(range("곳 x","qx",S.qx,-8,8,1,S.qx+" 광초","왼쪽","오른쪽")+range("때 t","qt",S.qt,-7,7,1,S.qt+"초","과거","미래"))+`<p>${!a&&!b?"원점과 같은 사건이에요.":b>a?(S.qt>0?"<b>미래</b>의 원뿔 안이에요. 원점의 신호가 닿을 수 있어요.":"<b>과거</b>의 원뿔 안이에요. 이 사건이 원점에 영향을 줄 수 있었어요."):b<a?"원뿔 <b>밖</b>이에요. 빛으로도 닿지 못해서 서로 영향을 줄 수 없어요.":"빛이 딱 닿는 <b>선 위</b>예요."}</p>`; },
       r:`원뿔 안의 사건끼리는 어느 틀에서 보아도 먼저와 나중의 순서가 같아요.`,
       scene:S=>{ const a=Math.abs(S.qx), b=Math.abs(S.qt), tone=b>a?"acc":b<a?"bad":"sun", U2=U*.8;
         return {B:[part("person","me",34,34,{h:46}),dot("ev",S.qx,S.qt,tone,9)],W:[...frame(-11,11,-8,8).filter((w,i,all)=>i>=all.length-2),ln([-8,-8],[8,8],"sun thick"),ln([-8,8],[8,-8],"sun thick"),ln([0,0],[S.qx,S.qt],tone==="bad"?"cut":tone)],
           L:[{id:"f",x:0,y:0,z:8.9*U,dy:-6,text:"미래",tone:"mute"},{id:"pa",x:0,y:0,z:-8.9*U,dy:6,text:"과거",tone:"mute"},{id:"el",x:-11.2*U*K,y:11.2*U*K,z:0,dy:-6,text:"닿지 않아요",tone:"mute"},{id:"er",x:11.2*U*K,y:-11.2*U*K,z:0,dy:-6,text:"닿지 않아요",tone:"mute"}],V:[at(-12.5,-9),at(12.5,9)]}; }},
      {n:"간격",k:"직접 해보기",h:"틀이 달라도 간격은 같아요",legend:"파랑은 땅, 노랑은 0.6c 기차, 어두운 점은 0.8c 기차가 적은 같은 사건이에요.",
       b:`<p>원점과 사건 사이의 <b>간격</b> t² − x²은 어느 틀에서 재도 같아요. 세 틀이 적은 점은 한 곡선 위에 놓여요.</p>`,
       c:S=>{ const a=[g(.6)*(S.gx-.6*S.gt),g(.6)*(S.gt-.6*S.gx)], q=S.gt*S.gt-S.gx*S.gx; return ctl(range("곳 x","gx",S.gx,0,3,1,S.gx+" 광초","0","3")+range("때 t","gt",S.gt,4,6,1,S.gt+"초","4초","6초"))+`<p>땅: ${S.gt}² − ${S.gx}² = <b>${q}</b><br>0.6c: ${f(a[1])}² − (${f(a[0])})² = <b>${f(a[1]**2-a[0]**2,1)}</b></p>`; },
       r:`이 곡선을 쌍곡선이라고 해요. 틀을 바꾸는 일은 이 곡선을 따라 점을 미끄러뜨리는 일이에요.`,
       scene:S=>{ const q=S.gt*S.gt-S.gx*S.gx, P=[[S.gx,S.gt,"acc"],...[.6,.8].map(b=>[g(b)*(S.gx-b*S.gt),g(b)*(S.gt-b*S.gx),b===.6?"sun":"dark"])];
         return {B:[part("person","me",34,34,{h:46}),...P.map(([x,t,tone],i)=>dot("d"+i,x,t,tone,8))],W:[...frame(-10,10,0,10),{p:hyp(q),tone:"acc"}],
           L:P.map(([x,t],i)=>tag("p"+i,x,t,["땅","0.6c","0.8c"][i],i?(i>1?"mute":"sun"):"",[-50,34,-26][i])),V:VV}; }},
      {n:"기울어진 축",k:"직접 해보기",h:"기차의 시간축과 곳축은 기울어요",legend:"굵은 파랑 선이 기차의 축이에요. 얇은 회색 선은 기차의 눈금이에요. 노랑 선(빛)은 그대로예요.",
       b:`<p>달리는 기차의 시간축은 기차의 <b>세계선</b>이에요. 곳축은 그와 맞춰서 <b>같은 만큼 반대로</b> 기울어요.</p><p>둘 사이의 가운데에는 늘 빛의 선이 있어요.</p>`,
       c:S=>{ const gm=g(S.bv); return ctl(range("기차 속도","bv",S.bv,0,.9,.05,f(S.bv)+"c","멈춤","0.9c"))+`<p>사건 E의 땅 기록은 (4, 6)이에요. 기차에서는 (<b>${f(gm*(4-6*S.bv))}</b>, <b>${f(gm*(6-4*S.bv))}</b>)로 읽어요.</p>`; },
       r:`축이 기울어도 빛의 선은 그대로예요. 그래서 어느 틀에서나 빛의 속도가 c로 같아요.`,
       scene:S=>{ const b=S.bv, gm=g(b), W=[...frame(-10,10,0,10).filter((w,i,all)=>i>=all.length-2),ln([0,0],[10,10],"sun"),ln([0,0],[-10,10],"sun")];
         for(const k of [2,4,6,8]){ const c=clip([gm*(-14+b*k),gm*(k-14*b)],[gm*(14+b*k),gm*(k+14*b)],-10.4,10.4,0,10.4); if(c) W.push(ln(c[0],c[1],"mute")); }
         for(const k of [-8,-6,-4,-2,0,2,4,6,8]){ const c=clip([gm*(k+b*-14),gm*(-14+b*k)],[gm*(k+b*14),gm*(14+b*k)],-10.4,10.4,0,10.4); if(c&&k) W.push(ln(c[0],c[1],"mute")); }
         W.push(ln([0,0],[10*b,10],"acc thick",{arrow:1}),ln([0,0],[10,10*b],"acc thick",{arrow:1}));
         return {B:[part("person","me",34,34,{h:46}),dot("ev",4,6,"sun",9)],W,L:[tag("e",4,6,"E","sun"),tag("tp",10*b+2.4,10,"t′ 축","ok"),tag("t0",-2,10.4,"t 축","mute"),{id:"xp",x:10*U*K,y:-10*U*K,z:10*b*U,dy:b>.5?34:-26,text:"x′ 축",tone:"ok"},{id:"x0",x:10.8*U*K,y:-10.8*U*K,z:0,dy:26,text:"x 축",tone:"mute"}],V:VV}; }},
      {n:"동시선",k:"직접 해보기",h:"같은 때를 잇는 선도 기울어요",legend:"A, B는 땅에서 t = 4초에 동시예요. 파랑은 A와, 노랑은 B와 기차에서 동시인 선이에요.",
       b:`<p>한 틀에서 <b>같은 때</b>인 점들은 기차의 곳축과 나란한 선 위에 놓여요. 땅에서는 수평이던 선이 기차에서는 기울어요.</p><p>동시인 두 사건 A와 B를 봐요.</p>`,
       c:S=>{ const d=8*g(S.sv)*S.sv; return ctl(range("기차 속도","sv",S.sv,0,.9,.05,f(S.sv)+"c","멈춤","0.9c"))+`<p>${S.sv?`기차에서는 B가 A보다 <b>${f(d)}초</b> 먼저 일어나요.`:"기차가 멈추면 두 사건은 땅에서처럼 동시예요."}</p>`; },
       r:`가운데로 맞춰 둔 시계가 있어야 ‘동시’를 말할 수 있어요. 그래서 틀마다 동시가 달라요.`,
       scene:S=>{ const b=S.sv, W=[...frame(-10,10,0,10).filter((w,i,all)=>i>=all.length-2),ln([-10,4],[10,4],"mute thick")];
         const lineAt=(x0,tone)=>{ const c=clip([-14,4+b*(-14-x0)],[14,4+b*(14-x0)],-10.4,10.4,0,10.4); if(c) W.push(ln(c[0],c[1],tone)); }; if(b){ lineAt(-4,"acc thick"); lineAt(4,"sun thick"); }
         return {B:[part("person","me",34,34,{h:46}),dot("a",-4,4,"acc",9),dot("b",4,4,"sun",9)],W,L:[tag("la",-4,4,"A","ok"),tag("lb",4,4,"B","sun")],V:VV}; }}
    ]};
})();

const VELADD=(()=>{
  const f=(v,n=2)=>String(+v.toFixed(n)), add=(u,v)=>(u+v)/(1+u*v), X=s=>-170+s*210, CC=299792458;
  const sup=n=>String(n).replace(/-/g,"⁻").replace(/\d/g,d=>"⁰¹²³⁴⁵⁶⁷⁸⁹"[d]), sci=v=>{ const e=Math.floor(Math.log10(v)), m=v/10**e; return `${m.toFixed(1)}×10${sup(e)}`; };
  const SC=[["기차",30,10,"기차 30 m/s, 공 10 m/s"],["제트기",300,900,"제트기 300 m/s, 미사일 900 m/s"],["위성",7700,3000,"위성 7,700 m/s, 탐사선 3,000 m/s"],["0.1c",.1*CC,.1*CC,"0.1c와 0.1c"]];
  const small=(v,u)=>{ const x=u*v/CC**2; return x/(1+x); };       // (옛 식 − 새 식) ÷ 옛 식
  const arrow=(y,a,b,tone,o={})=>({p:[[X(a),y,3],[X(b),y,3]],tone,arrow:Math.abs(b-a)>.04?1:0,...o});
  const wall=()=>({id:"cw",x:X(1)-3,y:-170,z:0,w:6,d:340,h:70,tone:"ghost"});
  // 로켓은 v로 달리고, 그 안에서 u로 쏜 것을 땅에서 w로 재요. 위에서부터 로켓, 로켓 안의 속도, 새 식, 옛 식 줄이에요. 이름표는 오른쪽 줄에 모아서 겹치지 않게 해요.
  const rows=(v,u,o={})=>{ const w=add(u,v), s=u+v, YR=-135, YS=-45, YN=45, YO=135, LX=340, W=[arrow(YR,0,v,"acc"),arrow(YS,v,s,"sun"),arrow(YO,0,s,"bad")], L=[{id:"r1",x:LX,y:YR,z:3,dy:0,text:`로켓 ${f(v)}c`,tone:"mute"},{id:"r2",x:LX,y:YS,z:3,dy:0,text:`${o.name||"쏜 것"} ${f(u)}c`,tone:"sun"},{id:"r4",x:LX,y:YO,z:3,dy:0,text:`옛 식 ${f(s)}c`,tone:"bad"}];
    if(!o.hide){ W.push(arrow(YN,0,w,"solid thick")); L.push({id:"r3",x:LX,y:YN,z:3,dy:0,text:`새 식 ${f(w,3)}c`,tone:"ok"}); }
    if(s>1.0001) L.push({id:"ov",x:X(1),y:-170,z:70,dy:-24,text:"빛의 속도를 넘어요!",tone:"bad"}); else L.push({id:"cl",x:X(1),y:-170,z:70,dy:-24,text:"빛의 속도 c",tone:"mute"});
    return {B:[wall(),part("rel2Rocket","rk",-270,YR,{fire:v?.6+v:.2,m:"white"})],W,L,V:[[-330,-180,0],[LX+40,160,90]]}; };
  const chain=n=>{ let v=0; const a=[]; for(let i=0;i<n;i++){ v=add(.5,v); a.push(v); } return a; };
  return {id:"velocityadd",title:"속도 더하기의 진짜 식",sub:"빠른 속도끼리는 그냥 더하면 안 돼요. 어떻게 더할까요?",legend:EX,key:"속도 합성 속도 더하기 상대론적 합 로켓 총알",
    init:()=>({step:0,u1:.6,v2:.5,u2:.6,s3:1,v4:.6,n5:3,v6:1,u6:.5,c7:0,a8:1,b8:1}),
    goals:[["옛 식이 틀리는 곳",0],["새 더하기 식",1],["같은 속도 두 번 더하기",2],["빛에 빛을 더하면",3],["끝없이 더해도 c 아래",4],["앞과 뒤로 쏜 것",5],["느린 속도에서의 차이",6],["표로 한눈에 비교",7]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["옛 식 (u + v)",f(S.u1+.6)+"c",1],["빛의 속도","1c",0]];
      if(s===1) return [["옛 식",f(S.v2+S.u2)+"c",0],["새 식",f(add(S.u2,S.v2),3)+"c",1]];
      if(s===2){ const x=[.6,.8,.9][S.s3]; return [["옛 식",f(2*x)+"c",0],["새 식",f(add(x,x),4)+"c",1]]; }
      if(s===3) return [["옛 식",f(1+S.v4)+"c",0],["새 식","1c",1]];
      if(s===4){ const a=chain(S.n5); return [["옛 식",f(S.n5*.5)+"c",0],["새 식",f(a.at(-1),4)+"c",1]]; }
      if(s===5){ const v=[.6,.9][S.v6]; return [["옛 식",f(v+S.u6)+"c",0],["땅에서 잰 속도",f(add(S.u6,v),3)+"c",1]]; }
      if(s===6){ const [n,v,u]=SC[S.c7], d=small(v,u); return [["옛 식과의 차이",sci(d*100)+"%",1],["같은 자릿수","소수 "+Math.floor(-Math.log10(d))+"자리",0]]; }
      const u=[.3,.6,.9][S.a8], v=[.3,.6,.9][S.b8]; return [["옛 식",f(u+v)+"c",0],["새 식",f(add(u,v),3)+"c",1]]; },
    steps:[
      {n:"더하면?",k:"직접 해보기",h:"0.6c 기차에서 던진 공",legend:"화살표 길이가 속도예요. 점선 벽은 빛의 속도 c예요.",
       b:`<p>기차가 지상에서 0.6c로 달려요. 기차 안에서 앞으로 u의 속도로 공을 던지면, 옛날 식은 지상 속도를 <b>u + 0.6c</b>로 계산해요.</p>`,
       c:S=>ctl(range("공의 속도 u","u1",S.u1,0,1,.1,f(S.u1)+"c","0","1c"))+`<p>옛 식으로는 <b>${f(S.u1+.6)}c</b>예요. ${S.u1+.6>1.0001?"빛보다 빨라져요. 뭔가 잘못됐어요!":"아직은 빛보다 느려요. u를 더 올려 보세요."}</p>`,
       r:`느린 속도에서 맞던 식이라서, 빛에 가까운 속도에서는 그대로 쓸 수 없어요.`,
       scene:S=>rows(.6,S.u1,{hide:1,name:"공"})},
      {n:"새 식",k:"직접 해보기",h:"w = (u + v)/(1 + uv/c²)",legend:"굵은 검정 화살표가 새 식의 답이에요. 붉은 화살표는 옛 식이에요.",
       b:`<p>맞는 식은 <b>w = (u + v)/(1 + uv/c²)</b>예요. 분모가 합을 눌러 줘서 c를 넘지 못해요. c를 1로 두고 써요.</p>`,
       c:S=>ctl(range("로켓의 속도 v","v2",S.v2,0,.9,.1,f(S.v2)+"c","0","0.9c")+range("쏜 것의 속도 u","u2",S.u2,0,.9,.1,f(S.u2)+"c","0","0.9c"))+`<p>w = (${f(S.u2)} + ${f(S.v2)}) ÷ (1 + ${f(S.u2*S.v2)}) = <b>${f(add(S.u2,S.v2),3)}c</b></p>`,
       r:`느린 속도에서는 uv가 0에 가까워서 분모가 1이에요. 그러면 옛 식과 같아져요.`,
       scene:S=>rows(S.v2,S.u2)},
      {n:"같은 속도",k:"직접 해보기",h:"0.6c에 0.6c를 더하면",legend:"로켓이 v로 달리고, 그 안에서 같은 속도로 쏴요.",
       b:`<p>로켓이 0.6c로 날면서 앞으로 0.6c의 탐사선을 쏴요. 분자는 1.2인데 분모가 <b>1 + 0.36 = 1.36</b>이 돼요.</p>`,
       c:S=>{ const x=[.6,.8,.9][S.s3]; return ctl(picks("같은 속도를 두 번","s3",["0.6c","0.8c","0.9c"],S.s3))+`<p>${f(2*x)} ÷ ${f(1+x*x)} = <b>${f(add(x,x),4)}c</b>예요. 옛 식의 ${f(2*x)}c보다 훨씬 작아요.</p>`; },
       r:`속도가 빠를수록 분모가 커서 더하는 효과가 줄어요. 0.9c 둘을 더해도 0.99c쯤이에요.`,
       scene:S=>{ const x=[.6,.8,.9][S.s3]; return rows(x,x,{name:"탐사선"}); }},
      {n:"빛에 빛",k:"직접 해보기",h:"빛을 쏘면 늘 c예요",legend:"빛을 쏘는 로켓이에요. 붉은 화살표는 옛 식, 굵은 검정 화살표는 새 식이에요.",
       b:`<p>로켓이 앞으로 빛(u = c)을 쏴요. 식에 넣으면 분자 1 + v와 분모 1 + v가 <b>같은 수</b>예요. 몇 배 빠른 로켓이어도 답은 c예요.</p>`,
       c:S=>ctl(range("로켓의 속도 v","v4",S.v4,0,.95,.05,f(S.v4)+"c","멈춤","0.95c"))+`<p>(1 + ${f(S.v4)}) ÷ (1 + ${f(S.v4)}) = <b>1</b>이라서 늘 c예요. 옛 식은 ${f(1+S.v4)}c예요.</p>`,
       r:`빛의 속도가 모든 관성계에서 같다는 사실이 이 식에 이미 들어 있어요.`,
       scene:S=>rows(S.v4,1,{name:"빛"})},
      {n:"끝없이",k:"직접 해보기",h:"계속 더해도 c 아래예요",legend:"막대는 땅에서 잰 속도예요. 단마다 앞 단에서 0.5c를 더 쏴요.",
       b:`<p>다단 로켓이 있어요. 한 단이 지날 때마다 앞 단 기준으로 <b>0.5c</b>를 더해요. 몇 번을 더하면 c에 닿을까요?</p>`,
       c:S=>{ const a=chain(S.n5); return ctl(range("더한 횟수","n5",S.n5,1,10,1,S.n5+"번","1번","10번"))+`<p>옛 식이면 ${f(S.n5*.5,1)}c예요. 새 식으로는 <b>${f(a.at(-1),4)}c</b>예요. ${S.n5===2?"0.5c 두 번이 딱 0.8c예요.":S.n5>4?"끝이 없이 더해도 1c 아래예요.":""}</p>`; },
       r:`속도가 c에 가까워질수록 같은 에너지를 들여도 속도는 거의 늘지 않아요.`,
       scene:S=>{ const a=chain(10), B=chart(a,{y:0,sp:50,w:34,d:40,unit:220,id:"c",lag:15,tone:i=>i===S.n5-1?"sun":i<S.n5?"acc":"steel"}); return {B,W:[{p:[[-265,0,220],[265,0,220]],tone:"solid thick"}],L:[above(B[S.n5-1],`${S.n5}번 ${f(a[S.n5-1],3)}c`,{tone:"sun"}),{id:"cc",x:-265,y:0,z:220,dy:-22,text:"빛의 속도 c",tone:"mute"}],V:[[-270,0,0],[270,0,260]]}; }},
      {n:"앞과 뒤",k:"직접 해보기",h:"앞뒤로 쏜 총알은요?",legend:"왼쪽으로 쏘면 화살표가 거꾸로 가요.",
       b:`<p>빠른 로켓에서 총알을 앞으로, 또는 <b>뒤로</b> 쏴요. 뒤로 쏘면 u가 음수예요. 같은 식에 부호만 넣으면 돼요.</p>`,
       c:S=>{ const v=[.6,.9][S.v6], w=add(S.u6,v); return ctl(picks("로켓의 속도","v6",["0.6c","0.9c"],S.v6)+range("총알의 속도 u","u6",S.u6,-.9,.9,.1,f(S.u6)+"c","뒤로","앞으로"))+`<p>w = (${f(S.u6)} + ${f(v)}) ÷ (1 + ${f(S.u6*v)}) = <b>${f(w,3)}c</b>${w<-.0005?" (땅에서 보면 뒤로 가요)":""}</p>`; },
       r:`총알이 로켓과 같은 속도로 뒤로 가면 땅에서는 멈춘 것처럼 보여요. 이때는 옛 식과 같아요.`,
       scene:S=>rows([.6,.9][S.v6],S.u6,{name:"총알"})},
      {n:"느린 속도",k:"직접 해보기",h:"일상에서는 그냥 더해도 돼요",legend:"막대는 옛 식과 새 식이 같은 소수 자릿수예요. 높을수록 거의 같다는 뜻이에요.",
       b:`<p>속도가 느리면 분모 1 + uv/c²이 <b>1에 아주 가까워요</b>. 그래서 새 식과 옛 식 값이 거의 같아요.</p>`,
       c:S=>{ const [n,v,u,tx]=SC[S.c7], d=small(v,u), s=u+v; return ctl(picks("무엇을 더할까요?","c7",SC.map(x=>x[0]),S.c7))+`<p>${tx}. 더하면 ${S.c7<3?num(s)+" m/s":"0.2c"}인데, 새 식과의 차이는 겨우 <b>${sci(d*100)}%</b>예요.</p>`; },
       r:`차이가 이렇게 작아서 자동차나 비행기에서는 옛 식으로도 늘 맞았어요.`,
       scene:S=>{ const dg=SC.map(([n,v,u])=>-Math.log10(small(v,u))), B=chart(dg,{y:0,sp:120,w:70,d:70,unit:12,id:"s",lag:30,tone:i=>i===S.c7?"sun":"acc"});
         return {B,L:B.map((b,i)=>above(b,i===S.c7?`${SC[i][0]} · ${Math.floor(dg[i])}자리`:SC[i][0],{tone:i===S.c7?"sun":"mute"}))}; }},
      {n:"표로 비교",k:"직접 해보기",h:"옛 식과 새 식을 한눈에",legend:"점선 기둥은 옛 식, 색 기둥은 새 식이에요. 높이는 속도(c)에 비례해요.",
       b:`<p>속도 두 개를 골라 두 식을 견줘 봐요. 3×3 칸 모두에서 새 식 기둥이 옛 식 점선 기둥보다 낮고, 1c 높이를 못 넘어요.</p>`,
       c:S=>{ const u=[.3,.6,.9][S.a8], v=[.3,.6,.9][S.b8]; return ctl(picks("앞의 속도 u","a8",["0.3c","0.6c","0.9c"],S.a8)+picks("로켓의 속도 v","b8",["0.3c","0.6c","0.9c"],S.b8))+`<p>옛 식 ${f(u+v)}c, 새 식 <b>${f(add(u,v),3)}c</b>예요. 차이는 ${f(u+v-add(u,v),3)}c예요.</p>`; },
       r:`두 속도가 작을수록 두 식의 차이도 작아요. 왼쪽 위 칸이 가장 비슷해요.`,
       scene:S=>{ const A=[.3,.6,.9], B=[]; A.forEach((u,i)=>A.forEach((v,j)=>{ const on=i===S.a8&&j===S.b8, x=-170+j*170, y=-170+i*170, w=add(u,v);
           B.push({id:`o${i}${j}`,x:x-64,y:y-20,z:0,w:40,d:40,h:(u+v)*100,tone:"ghost"},{id:`n${i}${j}`,x:x-4,y:y-20,z:0,w:40,d:40,h:Math.max(6,w*100),tone:on?"sun":"acc",top:f(w,2),ts:15,grow:1}); }));
         return {B,L:[],V:[[-260,-260,0],[260,260,0]]}; }}
    ]};
})();

const TWIN=(()=>{
  const f=(v,n=2)=>String(+v.toFixed(n)), K=1/(2*C), U=20, VS=[.6,.8,.9], gm=b=>1/Math.sqrt(1-b*b), PX=70;
  // 지구와 별 사이의 그림 (왼쪽이 지구, 오른쪽이 5광년 떨어진 별)
  const star=(id,cx,cz,R,y)=>prism(id,Array.from({length:10},(_,i)=>[cx+(i%2?R*.45:R)*Math.cos(Math.PI/2+i*Math.PI/5),cz+(i%2?R*.45:R)*Math.sin(Math.PI/2+i*Math.PI/5)]),{y,t:14,tone:"sun"});
  const sky=(rx,o={})=>{ const gl=part("globe","gl",-265,0), r=part("rel2Rocket","rk",rx,0,{fire:o.fire??.6,m:"white"});
    return {B:[gl,star("st",285,56,48,-7),r,part("person","me",-265,75,{m:"sun"})],W:[{p:[[-215,0,2],[240,0,2]],tone:"road"}],L:[under(gl,"지구",{dy:62}),{id:"star",x:285,y:0,z:0,dy:36,text:"별 (5광년)",tone:"mute"},...(o.L||[])],r}; };
  const at=(x,t)=>[x*U*K,-x*U*K,t*U], ln=(a,b,tone,o={})=>({p:[at(...a),at(...b)],tone,...o});
  const dot=(id,x,t,tone="sun",r=8)=>({id,x:x*U*K-r,y:-x*U*K-r,z:t*U-4,w:2*r,d:2*r,h:8,tone,...CYL});
  const tag=(id,x,t,text,tone="",dy=-26)=>({id,x:x*U*K,y:-x*U*K,z:t*U,dy,text,tone});
  const axes=()=>{ const W=[]; for(let x=0;x<=8;x+=2) W.push(ln([x,0],[x,13.4],"mute")); for(let t=2;t<=12;t+=2) W.push(ln([-1,t],[8,t],"mute"));
    return [...W,ln([-1,0],[8.6,0],"solid",{arrow:1}),ln([0,0],[0,14],"solid",{arrow:1})]; };
  const clk=(id,x,t,o)=>part("clock",id,at(x,0)[0],at(x,0)[1],{z:t*U,w:54,d:54,h:66,...o});
  const T=12.5, HALF=6.25, trip=D=>2*Math.sqrt(HALF*HALF-D*D);
  return {id:"twins",title:"쌍둥이 역설",sub:"우주를 다녀온 쌍둥이는 누가 더 젊을까요?",legend:EX,key:"쌍둥이 역설 시간 지연 고유시간 시공간 그림 가속 동시",
    init:()=>({step:0,g1:-1,rf:0,t2:4,p3:60,sp:1,d4:5,c5:0,D6:5,m7:0}),
    goals:[["두 쌍둥이의 약속",0],["서로 느리게 보이는 시계",1],["다시 만났을 때의 시계",2],["여정을 설계해 보기",3],["나이 차이를 두 가지로 계산",4],["가장 긴 고유시간",5],["대칭이 아닌 까닭",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["로켓 속도","0.8c",0],["별까지","5광년",0]];
      if(s===1){ const a=S.rf?"로켓":"지구", b=S.rf?"지구":"로켓"; return [[a+" 시계",S.t2+"년",0],[b+" 시계",f(.6*S.t2,1)+"년",1]]; }
      if(s===2){ const t=T*S.p3/100; return [["지구 시계",f(t,1)+"년",0],["로켓 시계",f(.6*t,1)+"년",1]]; }
      if(s===3){ const v=VS[S.sp], Tt=2*S.d4/v; return [["지구 시계",f(Tt,1)+"년",0],["로켓 시계",f(Tt/gm(v),1)+"년",1]]; }
      if(s===4) return [["지구 시계","12.5년",0],["로켓 시계","7.5년",1],["나이 차이","5년",1]];
      if(s===5) return [["지구 (곧은 길)",f(T)+"년",0],["로켓 (꺾인 길)",f(trip(S.D6),2)+"년",1]];
      return [["건너뛴 지구 시간",S.m7===2?"8년":"–",1]]; },
    steps:[
      {n:"출발",k:"직접 해보기",h:"한 명이 별까지 다녀와요",
       b:`<p>쌍둥이 중 한 명은 지구에 남고, 한 명은 5광년 떨어진 별까지 <b>0.8c</b>로 갔다가 돌아와요.</p><p>다시 만났을 때 나이가 어떨 것 같나요? 먼저 예상을 골라 봐요.</p>`,
       c:S=>ctl(picks("누가 더 젊을까요?","g1",["똑같아요","여행한 쪽","지구에 남은 쪽"],S.g1))+`<p>${["예상을 골라 보세요. 레슨이 끝날 때 맞는지 봐요.","같을 것 같지만, 두 시계는 서로 다른 길을 가요. 끝에서 확인해요.","좋은 짐작이에요. 얼마나 차이 날지 계산해 봐요.","지구가 움직인다고 봐도 되지 않을까요? 그 생각은 끝에서 확인해요."][S.g1+1]}</p>`,
       r:`이 이야기는 실제로 해 본 적은 없어요. 하지만 시간 지연은 입자와 위성의 시계로 확인돼 있어요.`,
       scene:S=>{ const s=sky(-170); return {B:s.B,W:s.W,L:[...s.L,above(s.r,"여행하는 쌍둥이 0.8c",{tone:"sun"})],V:[[-330,-60,0],[340,60,150]]}; }},
      {n:"서로 느려요",k:"직접 해보기",h:"상대의 시계가 느리게 보여요",legend:"시계는 γ = 1.667, 곧 0.6배로 가요. 그림은 지구에서 본 위치예요.",
       b:`<p>지구에서 보면 로켓 시계가 느려요. 그런데 로켓에서 보면 지구 시계도 느려요. 둘은 서로를 <b>느리다</b>고 해요.</p>`,
       c:S=>{ const a=S.rf?"로켓":"지구", b=S.rf?"지구":"로켓"; return ctl(picks("누구 기준으로 볼까요?","rf",["지구 기준","로켓 기준"],S.rf)+range("지난 시간","t2",S.t2,0,6,1,S.t2+"년","0","6년"))+`<p>${a} 시계로 ${S.t2}년이 지나면 ${b} 시계는 <b>${f(.6*S.t2,1)}년</b>만 가요.</p>`; },
       r:`둘 다 맞아요. 서로 떨어져 있어서 ‘같은 때’를 정하는 방법이 틀마다 달라서 그래요.`,
       scene:S=>{ const d=.8*S.t2, s=sky(-170+d*PX,{fire:.6}), A=S.rf?.6*S.t2:S.t2, B=S.rf?S.t2:.6*S.t2, ce=part("clock","ce",-110,110,{w:60,d:60,h:72,t:A/12.5}), cr=part("clock","cr",110,110,{w:60,d:60,h:72,t:B/12.5});
         const W=[...s.W]; if(S.t2) W.push(S.rf?{p:[[-265,-60,110],[-325,-60,110]],tone:"sun",arrow:1,over:1}:{p:[[s.r.x+s.r.w+8,0,60],[s.r.x+s.r.w+60,0,60]],tone:"sun",arrow:1,over:1});
         return {B:[...s.B,ce,cr],W,L:[...s.L,under(ce,`${S.rf?"로켓":"지구"} ${f(A,1)}년`,{tone:"sun"}),under(cr,`${S.rf?"지구":"로켓"} ${f(B,1)}년`,{tone:"ok"})],V:[[-340,-60,0],[340,170,150]]}; }},
      {n:"돌아올 때",k:"직접 해보기",h:"다시 만나면 시계가 달라요",legend:"지구에서 본 계산이에요. 한 번 왕복에 지구 시계로 12.5년이 걸려요.",
       b:`<p>이제 로켓이 별에서 돌아와요. 만나서 시계를 맞대면 <b>한쪽만</b> 더 많이 갔어요. 서로 느리다고 했는데 어떻게 될까요?</p>`,
       c:S=>{ const t=T*S.p3/100; return ctl(range("여행 진행","p3",S.p3,0,100,5,S.p3+"%","출발","도착"))+`<p>${S.p3===100?"다시 만났어요! 로켓 쪽이 <b>5년</b> 덜 늙었어요.":S.p3<50?`가는 중이에요. 지구 ${f(t,1)}년, 로켓 ${f(.6*t,1)}년이에요.`:`돌아오는 중이에요. 지구 ${f(t,1)}년, 로켓 ${f(.6*t,1)}년이에요.`}</p>`; },
       r:`이 차이는 둘 중 누가 돌아섰는지에 달려 있어요. 다음 단계에서 그 이유를 봐요.`,
       scene:S=>{ const t=T*S.p3/100, d=t<=HALF?.8*t:5-.8*(t-HALF), s=sky(-170+d*PX,{fire:S.p3<100?.6:0}), ce=part("clock","ce",-110,110,{w:60,d:60,h:72,t:t/12.5}), cr=part("clock","cr",110,110,{w:60,d:60,h:72,t:.6*t/12.5,st:S.p3===100?"bad":"ok"});
         return {B:[...s.B,ce,cr],W:s.W,L:[...s.L,under(ce,`지구 ${f(t,1)}년`,{tone:"sun"}),under(cr,`로켓 ${f(.6*t,1)}년`,{tone:S.p3===100?"bad":"ok"}),above(s.r,S.p3===0?"출발":S.p3===100?"도착":t<=HALF?"가는 중":"오는 중",{tone:"mute"})],V:[[-340,-60,0],[340,170,150]]}; }},
      {n:"돌아서는 쪽",k:"직접 해보기",h:"여정을 설계해 봐요",legend:"로켓의 속도와 별까지의 거리를 정해요. 왕복에 걸리는 시간은 2d ÷ v예요.",
       b:`<p>다시 만날 수 있는 건 로켓이 <b>방향을 바꿨기</b> 때문이에요. 방향을 바꿀 때 가속하는 쪽은 로켓뿐이에요.</p><p>속도와 거리를 바꿔 나이 차이를 봐요.</p>`,
       c:S=>{ const v=VS[S.sp], Tt=2*S.d4/v, ta=Tt/gm(v); return ctl(picks("로켓의 속도","sp",["0.6c","0.8c","0.9c"],S.sp)+range("별까지 거리","d4",S.d4,1,10,1,S.d4+"광년","1","10광년"))+`<p>지구 ${f(Tt,1)}년, 로켓 ${f(ta,1)}년이에요. 로켓 쪽이 <b>${f(Tt-ta,1)}년</b> 덜 늙어요.</p>`; },
       r:`가속하는 동안의 시간은 아주 짧다고 보고 뺐어요. 실제 가속은 몸에 힘이 걸리는 큰 일이에요.`,
       scene:S=>{ const v=VS[S.sp], Tt=2*S.d4/v, ta=Tt/gm(v), b=chart([Tt,ta],{y:-10,sp:170,w:80,d:80,unit:7,id:"tw",tone:i=>i?"sun":"acc"}), gl=part("globe","g2",-85,100,{w:70,d:70,h:90}), rk=part("rel2Rocket","r2",85,100,{fire:.5,w:100,d:36,h:36});
         return {B:[...b,gl,rk],L:[above(b[0],`지구 ${f(Tt,1)}년`,{tone:"mute"}),above(b[1],`로켓 ${f(ta,1)}년`,{tone:"sun"}),under(gl,"지구에 남은 쪽",{dy:52}),under(rk,"여행한 쪽",{dy:48})],V:[[-200,-60,0],[200,140,260]]}; }},
      {n:"나이 차이",k:"직접 해보기",h:"0.8c, 10광년 왕복을 계산해요",legend:"왕복 10광년은 한쪽 5광년이에요. γ = 1 ÷ 0.6 = 1.667이에요.",
       b:`<p>왕복 거리가 10광년이에요. 두 틀에서 따로 계산해도 로켓의 시계는 <b>같은 값</b>이 나와요.</p>`,
       c:S=>ctl(picks("누구의 틀로 계산할까요?","c5",["지구의 틀","로켓의 틀"],S.c5))+`<p>${S.c5?"길이가 줄어 10 × 0.6 = 6광년이에요. 6 ÷ 0.8 = <b>7.5년</b>이에요.":"10 ÷ 0.8 = 12.5년이 지나요. 로켓 시계는 × 0.6이라 <b>7.5년</b>이에요."}</p><p>지구 12.5년, 로켓 7.5년이라 <b>5년</b> 차이예요.</p>`,
       r:`지구 틀에서는 시계가 느려지고, 로켓 틀에서는 길이가 줄어요. 두 계산이 같은 답을 줘요.`,
       scene:S=>{ const bar=(id,y,len,tone)=>({id,x:-200,y,z:0,w:len*30,d:18,h:12,tone}), a=bar("b1",-40,10,S.c5?"ghost":"sun"), b=bar("b2",40,6,S.c5?"acc":"ghost");
         return {B:[a,b,part("globe","gl",-265,0,{w:60,d:60,h:80})],L:[{id:"l1",x:-50,y:-40,z:12,dy:-24,text:"지구의 틀: 10광년",tone:S.c5?"mute":"sun"},{id:"l2",x:-110,y:40,z:12,dy:56,text:"로켓의 틀: 6광년",tone:S.c5?"ok":"mute"},{id:"gg",x:-265,y:0,z:0,dy:50,text:"지구",tone:"mute"}],V:[[-300,-70,0],[130,90,100]]}; }},
      {n:"고유시간",k:"직접 해보기",h:"곧은 길이 가장 길어요",legend:"가로는 지구에서의 거리(광년), 세로는 지구 시간(년)이에요. 두 쌍둥이는 같은 두 사건을 이어요.",
       b:`<p>각자 시계가 재는 시간이 <b>고유시간</b>이에요. 출발과 재회는 같은 두 사건이고, 쌍둥이는 서로 다른 길로 이어요.</p><p>꺾일수록 고유시간이 짧아요.</p>`,
       c:S=>ctl(range("돌아서는 곳","D6",S.D6,0,6,.5,f(S.D6,1)+"광년","0","6광년"))+`<p>곧은 길 <b>12.5년</b>, 꺾인 길 <b>${f(trip(S.D6),2)}년</b>이에요. ${S.D6?`속도는 ${f(S.D6/HALF)}c예요.`:"둘이 같은 길을 가서 시계도 같아요."}</p>`,
       r:`평평한 땅에서는 곧은 길이 가장 짧지만, 시공간에서는 곧은 길이 가장 길어요. 그림의 거리 규칙이 달라서예요.`,
       scene:S=>{ const D=S.D6, tp=trip(D), W=[...axes(),ln([0,0],[0,T],"acc thick"),ln([0,0],[D,HALF],"sun thick"),ln([D,HALF],[0,T],"sun thick",{arrow:1}),ln([0,0],[8,8],"mute")];
         const ce=clk("ce",-2.2,T,{t:1}), cr=clk("cr",2.4,T,{t:tp/T});
         return {B:[dot("tn",D,HALF,"sun",8),ce,cr],W,L:[tag("tt",D,HALF,"돌아서는 곳","mute",D<1.5?-52:-26),tag("e1",0,2.2,"지구","sun",-26),above(ce,`지구 ${f(T,1)}년`,{tone:"sun"}),above(cr,`로켓 ${f(tp,1)}년`,{tone:"ok",dy:-76})],V:[at(-3,-.5),at(9,14.5)]}; }},
      {n:"대칭 아님",k:"직접 해보기",h:"왜 역설이 아닐까요?",legend:"로켓이 돌아서는 사건(노랑 점)을 잇는 ‘같은 때’의 선이에요. 별까지 5광년, 속도 0.8c예요.",
       b:`<p>두 쌍둥이는 <b>대칭이 아니에요</b>. 로켓만 방향을 바꿔서 틀이 둘로 나뉘어요. 지구는 하나의 틀로 모든 걸 설명해요.</p>`,
       c:S=>ctl(picks("로켓의 틀","m7",["나갈 때","돌아올 때","틀을 바꿀 때"],S.m7))+`<p>${["돌아서는 순간 지구 시계는 <b>2.25년</b>이에요. 이 틀에서는 지구 시계가 느려요.","같은 순간 지구 시계는 <b>10.25년</b>이에요. 이 틀에서도 지구 시계는 느려요.","로켓의 ‘지금’이 2.25년에서 10.25년으로 옮겨요. 지구의 <b>8년이 건너뛰어요</b>. 이 8년이 차이를 만들어요."][S.m7]}</p>`,
       r:`서로 느리다는 말은 한 틀 안에서만 맞아요. 틀을 바꾸면 ‘지금’이 달라져요.`,
       scene:S=>{ const W=[...axes(),ln([0,0],[0,T],"acc thick"),ln([0,0],[5,HALF],"sun thick"),ln([5,HALF],[0,T],"sun thick",{arrow:1})], m=S.m7, B=[dot("tn",5,HALF,"sun",8)], L=[tag("e1",0,12.9,"지구","sun",-26)];
         if(m!==1){ W.push(ln([5.6,HALF+.8*.6],[0,2.25],"acc thick")); B.push(dot("p1",0,2.25,"acc",8)); L.push(tag("p1",0,2.25,"지구 2.25년","ok",26)); }
         if(m!==0){ W.push(ln([5.6,HALF-.8*.6],[0,10.25],"sun thick")); B.push(dot("p2",0,10.25,"sun",8)); L.push(tag("p2",0,10.25,"지구 10.25년","sun",-26)); }
         if(m===2){ W.push(ln([0,2.25],[0,10.25],"bad thick",{over:1})); L.push(tag("jp",0,6.25,"8년 건너뜀","bad",26)); }
         return {B,W,L,V:[at(-3,-.5),at(9,14.5)]}; }}
    ]};
})();

const LADDER=(()=>{
  const f=(v,n=2)=>String(+v.toFixed(n)), g=b=>1/Math.sqrt(1-b*b), M=15, L0=20, B0=18, V6=.6, GM=g(V6), K=1/(2*C), U=14, NS=.299792458;
  // 사다리는 바닥에 누운 막대 둘과 가로대로 그려요 (x는 왼쪽 끝, len은 화면 길이)
  const lad=(x,len,tone="sun")=>[{id:"ra",x,y:-12,z:5,w:len,d:4,h:5,tone},{id:"rb",x,y:8,z:5,w:len,d:4,h:5,tone},...Array.from({length:9},(_,i)=>({id:"rg"+i,x:x+(i+.5)*len/9-2,y:-12,z:5,w:4,d:24,h:4,tone}))];
  const floor=()=>part("pad","gr",0,0,{w:720,d:150,h:5});
  const barn=(cx,w,o={})=>part("rel2Barn","bn",cx,0,{w,d:110,h:100,...o});
  const at=(x,t)=>[(x-9)*U*K,-(x-9)*U*K,t*U], ln=(a,b,tone,o={})=>({p:[at(...a),at(...b)],tone,...o});
  const dot=(id,x,t,tone="sun",r=8)=>({id,x:(x-9)*U*K-r,y:-(x-9)*U*K-r,z:t*U-4,w:2*r,d:2*r,h:8,tone,...CYL});
  const clip=(a,b,x0,x1,t0,t1)=>{ let u0=0,u1=1; const d=[b[0]-a[0],b[1]-a[1]]; for(const [p,q] of [[-d[0],a[0]-x0],[d[0],x1-a[0]],[-d[1],a[1]-t0],[d[1],t1-a[1]]]){ if(p===0){ if(q<0) return null; } else { const r=q/p; if(p<0){ if(r>u1) return null; if(r>u0) u0=r; } else { if(r<u0) return null; if(r<u1) u1=r; } } }
    return [[a[0]+u0*d[0],a[1]+u0*d[1]],[a[0]+u1*d[0],a[1]+u1*d[1]]]; };
  const TT=5/3, E1=1.25*(TT), E2L=GM*(TT-V6*18), E1L=GM*TT;        // 문 닫는 때(헛간 기준 ct = 5/3 m)와 사다리 기준 때
  const flash=.5;
  return {id:"ladder",title:"사다리와 헛간",sub:"긴 사다리가 짧은 헛간에 들어갈까요? 보는 사람에 따라 달라요.",legend:EX,key:"사다리 헛간 역설 길이 수축 동시 문 로런츠",
    init:()=>({step:0,v1:.6,v2:.7,d2:0,v3:.7,d3:0,fr4:0,p4:50,fr5:0,sc6:0,v7:0,B7:18}),
    goals:[["긴 사다리와 짧은 헛간",0],["헛간 입장의 이야기",1],["사다리 입장의 이야기",2],["문이 닫히는 순서",3],["시공간 그림으로 보기",4],["부딪히면 달라져요",5],["길이를 계산해 비교",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const Lc=L0/g(S.v1); return [["사다리 길이",f(Lc,1)+" m",1],["헛간 길이",B0+" m",0],["들어가나요?",Lc<=B0?"들어가요":"안 들어가요",1]]; }
      if(s===1){ const Lc=L0/g(S.v2); return [["사다리 길이",f(Lc,1)+" m",1],["양쪽 틈",f((B0-Lc)/2,1)+" m",0]]; }
      if(s===2){ const Bc=B0/g(S.v3); return [["헛간 길이",f(Bc,1)+" m",1],["양쪽으로 삐져나옴",f((L0-Bc)/2,1)+" m",1]]; }
      if(s===3){ const p=S.p4/100, ns=S.fr4?-14+18*p:-2+7*p, t=ns, a=S.fr4?Math.abs(t-E1L)<=flash*GM:Math.abs(t-TT)<=flash, b=S.fr4?Math.abs(t-E2L)<=flash*GM:a; return [["지금 때",f(t/NS,0)+" ns",0],["입구 문",a?"닫힘":"열림",a?1:0],["출구 문",b?"닫힘":"열림",b?1:0]]; }
      if(s===4) return [["헛간 기준","두 문이 동시",0],["사다리 기준","출구가 45 ns 먼저",1]];
      if(s===5) return [["사다리",["지나가요","닿지 않아요","앞 끝이 부딪혀요"][S.sc6],1]];
      const g7=g([.6,.8][S.v7]); return [["γ",f(g7),0],["헛간 기준 사다리",f(L0/g7,1)+" m",1],["사다리 기준 헛간",f(S.B7/g7,1)+" m",1]]; },
    steps:[
      {n:"이야기",k:"직접 해보기",h:"긴 사다리를 짧은 헛간에",legend:"헛간에서 본 모습이에요. 사다리는 오른쪽으로 달려요. 길이 20 m, 헛간 18 m는 가만히 있을 때 값이에요.",
       b:`<p>길이 20 m 사다리를 18 m 헛간에 넣고 싶어요. 가만히 있으면 안 들어가요.</p><p>그래서 사다리를 빠르게 달리게 해요. 헛간에서 보면 사다리가 <b>짧아져요</b>.</p>`,
       c:S=>{ const Lc=L0/g(S.v1); return ctl(range("사다리의 속도","v1",S.v1,0,.9,.05,f(S.v1)+"c","멈춤","0.9c"))+`<p>헛간에서 재면 사다리는 <b>${f(Lc,1)} m</b>예요. ${Lc<=B0?"18 m보다 짧아서 쏙 들어가요.":"아직 18 m보다 길어요. 약 0.44c보다 빨라야 해요."}</p>`; },
       r:`0.44c는 초속 약 13만 km예요. 이야기 속 상상이고, 실제 사다리를 이렇게 달리게 할 수는 없어요.`,
       scene:S=>{ const Lc=L0/g(S.v1), fit=Lc<=B0+1e-9, a=Lc*M;
         return {B:[floor(),barn(0,B0*M),...lad(-a/2,a,fit?"sun":"bad")],W:S.v1?[{p:[[a/2+12,0,40],[a/2+12+20+90*S.v1,0,40]],tone:"sun",arrow:1,over:1}]:[],L:[{id:"p1",x:0,y:-55,z:100,dy:-26,text:`헛간 ${B0} m`,tone:"mute"},{id:"p2",x:0,y:55,z:5,dy:36,text:`사다리 ${f(Lc,1)} m`,tone:fit?"ok":"bad"}],V:[[-290,-80,0],[290,80,130]]}; }},
      {n:"헛간 입장",k:"직접 해보기",h:"헛간에서 보면 들어가요",legend:"헛간에서 본 모습이에요. 두 문은 같은 순간에 닫혀요.",
       b:`<p>헛간 사람은 두 문을 <b>같은 순간</b>에 닫을 수 있어요. 그 순간 사다리는 짧아져서 통째로 안에 있어요.</p>`,
       c:S=>{ const Lc=L0/g(S.v2); return ctl(range("사다리의 속도","v2",S.v2,.5,.9,.05,f(S.v2)+"c","0.5c","0.9c")+picks("두 문","d2",["열림","동시에 닫기"],S.d2))+`<p>사다리 ${f(Lc,1)} m, 헛간 18 m예요. ${S.d2?`양쪽에 <b>${f((B0-Lc)/2,1)} m</b>씩 틈이 남아 문이 닿지 않아요.`:"문을 닫아 보세요."}</p>`; },
       r:`문은 잠깐 닫혔다가 바로 열린다고 봐요. 사다리가 문에 닿는 일은 없어요.`,
       scene:S=>{ const Lc=L0/g(S.v2), a=Lc*M; return {B:[floor(),barn(0,B0*M,{l:S.d2,r:S.d2}),...lad(-a/2,a,"sun")],W:[{p:[[a/2+12+(S.d2?0:0),0,40],[a/2+32+90*S.v2,0,40]],tone:"sun",arrow:1,over:1}],L:[{id:"p1",x:0,y:-55,z:100,dy:-26,text:S.d2?"두 문이 동시에 닫혔어요":"문이 열려 있어요",tone:S.d2?"ok":"mute"},{id:"p2",x:0,y:55,z:5,dy:36,text:`사다리 ${f(Lc,1)} m`,tone:"sun"}],V:[[-290,-80,0],[290,80,130]]}; }},
      {n:"사다리 입장",k:"직접 해보기",h:"사다리에서 보면 안 들어가요",legend:"사다리에서 본 모습이에요. 헛간이 왼쪽으로 달려요.",
       b:`<p>사다리 사람에게는 사다리가 그대로 20 m예요. 달려오는 헛간이 <b>짧아져서</b> 사다리가 양쪽으로 삐져나와요.</p>`,
       c:S=>{ const Bc=B0/g(S.v3); return ctl(range("헛간의 속도","v3",S.v3,.5,.9,.05,f(S.v3)+"c","0.5c","0.9c")+picks("두 문을 동시에 닫으면","d3",["열려 있어요","닫아 봐요"],S.d3))+`<p>${S.d3?"문이 사다리에 <b>부딪혀요</b>. 헛간의 ‘동시’는 이 틀의 ‘동시’가 아니에요.":`헛간은 ${f(Bc,1)} m예요. 사다리가 양쪽에 ${f((L0-Bc)/2,1)} m씩 삐져나와요.`}</p>`; },
       r:`이 틀에서 문이 동시에 닫히는 일은 없어요. 다음 단계에서 문이 닫히는 순서를 따라가요.`,
       scene:S=>{ const Bc=B0/g(S.v3), a=Bc*M; return {B:[floor(),barn(0,a,{l:S.d3,r:S.d3}),...lad(-150,300,S.d3?"bad":"sun")],W:[{p:[[-a/2-12,-70,60],[-a/2-32-90*S.v3,-70,60]],tone:"sun",arrow:1,over:1}],L:[{id:"p1",x:0,y:-55,z:100,dy:-26,text:`헛간 ${f(Bc,1)} m`,tone:"mute"},{id:"p2",x:0,y:55,z:5,dy:36,text:S.d3?"문이 사다리에 부딪혀요":"사다리 20 m",tone:S.d3?"bad":"sun"}],V:[[-290,-90,0],[290,80,130]]}; }},
      {n:"문 타이밍",k:"직접 해보기",h:"두 문은 어떤 순서로 닫혀요?",legend:"0.6c예요. 시간은 ns(10억분의 1초)로 보여요. 문은 잠깐만 닫혀요.",
       b:`<p>헛간 틀에서는 두 문이 <b>동시에</b> 닫혀요. 사다리 틀에서도 같은 두 사건을 볼 거예요.</p><p>시간을 움직이며 문을 지켜보세요.</p>`,
       c:S=>{ const t=S.fr4?-14+18*S.p4/100:-2+7*S.p4/100, a=S.fr4?Math.abs(t-E1L)<=flash*GM:Math.abs(t-TT)<=flash, b=S.fr4?Math.abs(t-E2L)<=flash*GM:a; return ctl(picks("누구의 시계로 볼까요?","fr4",["헛간 기준","사다리 기준"],S.fr4)+range("시간","p4",S.p4,0,100,1,f(t/NS,0)+" ns","이른 때","늦은 때"))+`<p>${a&&b?"두 문이 <b>동시에</b> 닫혔어요!":b?"<b>출구</b> 문이 닫혀 있어요. 입구는 아직 열려 있어요.":a?"<b>입구</b> 문이 닫혀 있어요. 출구는 이미 열렸어요.":"두 문이 열려 있어요. 닫히는 때를 찾아봐요."}</p>`; },
       r:`사다리 틀에서는 출구가 입구보다 약 45 ns 먼저 닫혀요. 그 사이 사다리는 문에 한 번도 닿지 않아요.`,
       scene:S=>{ const t=S.fr4?-14+18*S.p4/100:-2+7*S.p4/100;
         if(!S.fr4){ const a=Math.abs(t-TT)<=flash, xr=.6*t, len=16*M, x0=-135+xr*M;
           return {B:[floor(),barn(0,B0*M,{l:a?1:0,r:a?1:0}),...lad(x0,len,"sun")],W:[{p:[[x0+len+10,0,40],[x0+len+60,0,40]],tone:"sun",arrow:1,over:1}],L:[{id:"p1",x:0,y:-55,z:100,dy:-26,text:a?"두 문이 동시에 닫혔어요":"헛간 기준",tone:a?"ok":"mute"},{id:"p2",x:0,y:55,z:5,dy:36,text:"사다리 16 m",tone:"sun"}],V:[[-290,-80,0],[290,80,130]]}; }
         const xe=-.6*t, a=Math.abs(t-E1L)<=flash*GM, b=Math.abs(t-E2L)<=flash*GM, w=B0/GM*M, px=-150+xe*M;
         return {B:[floor(),barn(px+w/2,w,{l:a?1:0,r:b?1:0}),...lad(-150,300,"sun")],W:[{p:[[px-12,-70,60],[px-52,-70,60]],tone:"sun",arrow:1,over:1}],L:[{id:"p1",x:px+w/2,y:-55,z:100,dy:-26,text:b&&!a?"출구 문이 먼저 닫혔어요":a&&!b?"입구 문이 닫혔어요":"사다리 기준",tone:a||b?"ok":"mute"},{id:"p2",x:0,y:55,z:5,dy:36,text:"사다리 20 m",tone:"sun"}],V:[[-250,-90,0],[270,80,130]]}; }},
      {n:"시공간 그림",k:"직접 해보기",h:"같은 두 사건, 다른 ‘동시’",legend:"가로는 헛간 위의 위치(m), 세로는 때 ct(m)예요. 굵은 검정 선은 헛간의 두 문, 파랑은 사다리의 두 끝이에요.",
       b:`<p>두 문이 닫히는 사건 E1, E2를 시공간 그림에 찍었어요. 헛간에서는 둘이 한 수평선 위에 있어요.</p><p>사다리 틀의 ‘같은 때’ 선은 <b>기울어져요</b>.</p>`,
       c:S=>ctl(picks("누구의 ‘같은 때’ 선일까요?","fr5",["헛간 기준","사다리 기준"],S.fr5))+`<p>${S.fr5?"사다리 기준의 같은 때 선이 E1과 E2를 따로 지나요. 출구(E2)가 <b>13.5 m ÷ c = 45 ns</b> 먼저예요.":"헛간 기준의 같은 때 선은 수평이에요. E1과 E2가 <b>같은 선</b> 위에 있어요."}</p>`,
       r:`Δt′ = γvΔx/c² = 1.25 × 0.6 × 18 m ÷ c = 13.5 m ÷ c이고, 이 시간은 약 45 ns예요.`,
       scene:S=>{ const t=TT, W=[ln([0,-11.5],[0,5.5],"solid thick"),ln([18,-11.5],[18,5.5],"solid thick"),ln([-3,-5],[3,5],"acc thick"),ln([10,-10],[19.3,5.5],"acc thick")];
         if(!S.fr5) W.push(ln([-3,t],[21,t],"sun thick")); else for(const x0 of [0,18]){ const c=clip([-3,t+V6*(-3-x0)],[21,t+V6*(21-x0)],-3,21,-11.5,5.5); if(c) W.push(ln(c[0],c[1],"sun thick")); }
         return {B:[dot("e1",0,t,"sun",9),dot("e2",18,t,"sun",9)],W,L:[{id:"a1",x:(0-9)*U*K,y:-(0-9)*U*K,z:t*U,dy:-26,text:"E1 입구 문",tone:"sun"},{id:"a2",x:(18-9)*U*K,y:-(18-9)*U*K,z:t*U,dy:-26,text:"E2 출구 문",tone:"sun"}],V:[at(-4,-12),at(22,6)]}; }},
      {n:"부딪히면",k:"직접 해보기",h:"부딪히지 않아야 모순이 없어요",legend:"헛간에서 본 모습이에요. 사다리는 0.6c로 달려요.",
       b:`<p>문을 잠깐 닫았다 열기만 하면 사다리는 문에 닿지 않아서 모순이 없어요. 문을 계속 닫아 두면 사다리가 부딪혀요.</p>`,
       c:S=>ctl(picks("출구 문을","sc6",["열어 둬요","잠깐 닫았다 열어요","계속 닫아 둬요"],S.sc6))+`<p>${["사다리는 그냥 지나가요. 아무 일도 안 일어나요.","사다리는 문에 닿지 않아요. 닿지 않으니 두 이야기가 모두 맞아요.","앞 끝이 문에 부딪혀 서요. 그 소식은 빛보다 빨리 갈 수 없어서 <b>뒤 끝은 한동안 모르고</b> 계속 와요."][S.sc6]}</p>`,
       r:`그래서 완전히 단단한 사다리는 없어요. 충돌 소식은 소리 같은 속도로 퍼져서 뒤 끝이 늦게 알고, 사다리는 찌그러져요.`,
       scene:S=>{ const k=S.sc6, len=(k===2?14:16)*M, xf=k===2?135:k===1?-135+(16+.6*TT)*M:-135+(16+.6*4.3)*M, x0=xf-len;
         return {B:[floor(),barn(0,B0*M,{l:k===1?1:0,r:k>=1?1:0}),...lad(x0,len,k===2?"bad":"sun")],W:[{p:[[x0-8,0,40],[x0-8+(k===2?50:40),0,40]],tone:"sun",arrow:1,over:1}],L:[{id:"p1",x:0,y:-55,z:100,dy:-26,text:k===2?"앞 끝이 부딪혀요":k===1?"문이 잠깐 닫혔어요":"문이 열려 있어요",tone:k===2?"bad":k===1?"ok":"mute"},{id:"p2",x:x0,y:55,z:5,dy:36,text:k===2?"뒤 끝은 아직 몰라요":"사다리 16 m",tone:k===2?"bad":"sun"}],V:[[-290,-80,0],[290,80,130]]}; }},
      {n:"길이 계산",k:"직접 해보기",h:"두 틀에서 길이를 따로 재요",legend:"위 칸은 헛간의 틀, 아래 칸은 사다리의 틀이에요. 사다리는 20 m로 같아요.",
       b:`<p>γ로 나눠서 각 틀에서 길이를 재요. 0.6c(γ = 1.25)면 사다리는 <b>16 m</b>로 줄어요.</p>`,
       c:S=>{ const gg=g([.6,.8][S.v7]), Lc=L0/gg, Bc=S.B7/gg; return ctl(picks("속도","v7",["0.6c","0.8c"],S.v7)+range("헛간 길이","B7",S.B7,12,24,1,S.B7+" m","12 m","24 m"))+`<p>헛간 틀: ${f(Lc,1)} m ${Lc<=S.B7?"≤":">"} 헛간 ${S.B7} m, <b>${Lc<=S.B7?"들어가요":"안 들어가요"}</b><br>사다리 틀: 20 m ${L0<=Bc?"≤":">"} 헛간 ${f(Bc,1)} m, <b>${L0<=Bc?"들어가요":"안 들어가요"}</b></p>`; },
       r:`두 결과가 달라도 괜찮아요. ‘들어간다’는 건 두 끝에서 동시에 일어나는 일을 말하는 것이라 틀에 따라 달라요.`,
       scene:S=>{ const gg=g([.6,.8][S.v7]), Lc=L0/gg, Bc=S.B7/gg, row=(id,y,bl,ll,tn)=>[{id:"b"+id,x:-bl*10/2,y,z:0,w:bl*10,d:36,h:10,tone:"acc"},{id:"l"+id,x:-ll*10/2,y:y+11,z:10,w:ll*10,d:14,h:10,tone:tn}];
         return {B:[...row("1",-90,S.B7,Lc,Lc<=S.B7?"sun":"bad"),...row("2",90,Bc,L0,L0<=Bc?"sun":"bad")],L:[{id:"h1",x:0,y:-90,z:20,dy:-30,text:`헛간 틀 · 헛간 ${S.B7} m, 사다리 ${f(Lc,1)} m`,tone:Lc<=S.B7?"ok":"bad"},{id:"h2",x:0,y:90,z:20,dy:-30,text:`사다리 틀 · 헛간 ${f(Bc,1)} m, 사다리 20 m`,tone:L0<=Bc?"ok":"bad"}],V:[[-170,-120,0],[170,120,40]]}; }}
    ]};
})();
