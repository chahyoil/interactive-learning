/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";
/* 재료와 부러짐. 응력·변형률, 알갱이와 열처리, 금 끝의 힘 몰림, 피로, 복합재를 화면에서 계산해요. */
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), f0=v=>String(Math.round(v)+0), f1=v=>(Math.abs(v)<.05?0:v).toFixed(1), f2=v=>v.toFixed(2);
const tag=(id,x,y,z,text,tone="",dy=0)=>({id,x,y,z,dy,text,tone});
const gap=n=>`<div style="height:${n}px"></div>`;
// 큰 수 읽기: 35만, 1,200
const big=n=>n>=1e8?f1(n/1e8)+"억":n>=1e4?(n>=1e6?Math.round(n/1e4).toLocaleString():f1(n/1e4))+"만":Math.round(n).toLocaleString();
// 뒤에 세운 그래프 판. line(점들 [0~1, 0~1])은 판 위에 그려요.
const board=(id,{x=-230,y=-150,z=0,w=460,h=190}={})=>({box:{id,x,y,z,w,d:10,h},at:(u,v)=>[x+12+clamp(u,0,1)*(w-24),y+11,z+10+clamp(v,0,1)*(h-20)],
  line(p,tone="acc"){ return {p:p.map(q=>this.at(...q)),tone,over:1}; },
  dot(i,u,v,tone="sun"){ const q=this.at(u,v); return {id:i,x:q[0]-8,y:q[1],z:q[2]-8,w:16,d:8,h:16,...WHEEL,tone:tone+" thin"}; }});
// 기둥 하나: 앞에 이름 블록, 뒤에 높이, 위에 값
const col=(id,x,name,h,val,tone="acc",{y=0,w=84}={})=>({B:[{id:id+"c",x:x+8,y,z:0,w:w-16,d:44,h:Math.max(.5,h),tone,grow:1},{id:id+"n",x,y:y+54,z:0,w,d:34,h:28,face:name,fs:17,tone:"dark"}],L:[tag(id+"v",x+w/2,y+22,Math.max(3,h),val,"",-24)]});
const mix=(...a)=>({B:a.flatMap(s=>s.B||[]),L:a.flatMap(s=>s.L||[]),W:a.flatMap(s=>s.W||[]),V:a.flatMap(s=>s.V||[])});

/* ═════════ 1. 당기기와 누르기 ═════════ */
const L1=(()=>{
  // 왼쪽은 붙잡고 오른쪽을 당겨요
  const pull=(len,s,{tone="acc",arrow=40,shape,id=""}={})=>{ const x0=-150, Z=60; return {B:[{id:"gl",x:x0-46,y:-38,z:Z-38,w:46,d:76,h:76,tone:"dark"},...(shape||[{id:"bar",x:x0,y:-s/2,z:Z-s/2,w:len,d:s,h:s,tone}]),{id:"gr",x:x0+len,y:-38,z:Z-38,w:46,d:76,h:76,tone:"dark"}],W:arrow>0?[{p:[[x0+len+50,0,Z],[x0+len+50+arrow,0,Z]],tone:"bad",arrow:1,over:1}]:[],L:[],V:[[-200,40,0],[245,40,0]]}; };
  // 무른 강철의 응력(MPa). e는 늘어난 비율(%)
  const steel=e=>e<.125?2000*e:e<2?250:e<=20?250+150*(1-((20-e)/18)**2):400-80*((e-20)/10)**2;
  const MAT=[{n:"무른 강철",end:30,f:steel},{n:"알루미늄 합금",end:12,f:e=>e<.394?700*e:276+34*(1-((12-e)/11.606)**2)},{n:"주철",end:.6,f:e=>200*(1-(1-e/.6)**1.8)}];
  const work=m=>{ let s=0; const n=3000, d=m.end/n; for(let i=0;i<n;i++) s+=m.f((i+.5)*d)*d/100; return s; };
  const curve=(b,f,e0,e1,X,Y,tone,n=90)=>b.line(Array.from({length:n+1},(_,i)=>{ const e=e0+(e1-e0)*i/n; return [e/X,f(e)/Y]; }),tone);
  const STIFF=[["강철",200],["알루미늄",70],["나일론",3]];
  // 잘록해지는 시험 조각
  const piece=e=>{ const len=230*(1+e/100), hw=17*Math.sqrt(100/(100+Math.min(e,20))), nk=e>20?(e-20)/10:0, Z=60, x0=-150, at=u=>hw*(1-.45*nk*Math.exp(-(((u-.5)/.09)**2))), N=24, side=(a,b)=>{ const u=Array.from({length:N+1},(_,i)=>a+(b-a)*i/N); return [...u.map(t=>[x0+len*t,Z+at(t)]),...u.reverse().map(t=>[x0+len*t,Z-at(t)])]; };
    return {len,shape:e>=30?[prism("bar",side(0,.488),{y:-17,t:34,tone:"bad"}),prism("bar2",side(.512,1),{y:-17,t:34,tone:"bad"})]:[prism("bar",side(0,1),{y:-17,t:34,tone:e>.125?"sun":"acc"})]}; };
  const stress=S=>S.F*1000/(S.s*S.s);
  const rel=S=>Math.max(0,S.e1-Math.min(S.e1,.125));
  return {id:"stress",title:"당기기와 누르기",sub:"막대를 당기며 얼마나 버티고 얼마나 늘어나는지 재요.",legend:"재료 값은 대표적인 예시예요. 늘어남은 크게 그렸어요.",real:"실제로는",
    init:()=>({step:0,F:20,s:10,len:2,sig:20,e:0,e1:.6,off:0,m:0}),
    enter:S=>{ S.e=0; S.off=0; },
    acts:{test:(S,dt)=>{ if(S.e>=30) S.e=0; S.e=Math.min(30,S.e+dt*6); return S.e<30; }},
    goals:[["응력: 넓이로 나눈 힘",0],["변형률: 길이로 나눈 늘어남",1],["뻣뻣한 정도",2],["탄성과 소성",4],["강한 것과 질긴 것",5]],
    hud:S=>[
      ()=>[["힘",S.F+"kN",0],["넓이",S.s*S.s+"mm²",0],["응력",f0(stress(S))+"MPa",1]],
      ()=>[["응력","100MPa",0],["늘어남",f2(S.len*.5)+"mm",1],["변형률","0.05%",1]],
      ()=>[["응력",S.sig+"MPa",1],["막대 길이","1m",0]],
      ()=>[["늘어남",f1(S.e)+"%",1],["응력",S.e>=30?"0MPa":f0(steel(S.e))+"MPa",1]],
      ()=>[["당겼을 때",f2(S.e1)+"%",0],["놓은 뒤",f2(rel(S))+"%",1]],
      ()=>[["가장 큰 응력",[400,310,200][S.m]+"MPa",1],["끊어질 때까지",MAT[S.m].end+"%",1],["흡수한 일",(v=>v<10?f1(v):f0(v))(work(MAT[S.m]))+"MJ/m³",1]]][S.step](),
    steps:[
      {n:"응력",k:"직접 해보기",h:"같은 힘도 가늘면 더 힘들어요",b:`<p>당기는 힘을 <b>막대의 처음 넓이로 나눈 값</b>을 응력이라고 해요. 1mm²에 1N이 걸리면 1MPa예요.</p>`,
       c:S=>ctl(range("당기는 힘","F",S.F,1,50,1,S.F+"kN","약하게","세게")+range("막대 한 변","s",S.s,5,20,1,S.s+"mm","가늘게","굵게"))+`<p>${S.F}000N ÷ ${S.s*S.s}mm² = <b>${f0(stress(S))}MPa</b></p><p>${stress(S)>400?"무른 강철이면 끊어질 크기예요.":stress(S)>250?"무른 강철이면 늘어나서 안 돌아와요.":"무른 강철이면 거뜬해요."}</p>`,
       scene:S=>{ const r=pull(230,S.s*3.2,{arrow:14+S.F,tone:stress(S)>400?"bad":stress(S)>250?"sun":"acc"}); r.L=[tag("st",-35,S.s*1.6,60+S.s*1.6,f0(stress(S))+"MPa","",-30)]; return r; }},
      {n:"변형률",k:"직접 해보기",h:"긴 막대가 더 많이 늘어나요",b:`<p>같은 응력으로 당겨도 막대가 길면 더 늘어나요. 그래서 <b>늘어난 길이 ÷ 처음 길이</b>로 견줘요. 이게 변형률이에요.</p>`,
       c:S=>ctl(range("강철 막대 길이","len",S.len,.5,3,.1,S.len.toFixed(1)+"m","짧게","길게"))+`<p>${f2(S.len*.5)}mm ÷ ${f0(S.len*1000)}mm = <b>0.05%</b></p><p>길이를 바꿔도 변형률은 그대로예요.</p>`,
       scene:S=>{ const L=80*S.len, d=14*S.len, r=pull(L+d,34); r.B.splice(1,1,{id:"bar",x:-150,y:-17,z:43,w:L,d:34,h:34,tone:"acc"},{id:"add",x:-150+L,y:-17,z:43,w:d,d:34,h:34,tone:"sun"}); r.L=[tag("ad",-150+L+d/2,17,77,`+${f2(S.len*.5)}mm`,"sun",-30)]; return r; }},
      {n:"뻣뻣함",k:"직접 해보기",h:"재료마다 늘어나는 정도가 달라요",b:`<p>조금 당길 때는 <b>응력 = 뻣뻣함 × 변형률</b>이에요. 뻣뻣함은 강철 200, 알루미늄 70, 나일론 3GPa쯤이에요.</p>`,
       c:S=>ctl(range("당기는 응력","sig",S.sig,0,40,1,S.sig+"MPa","안 당김","세게"))+table(["1m 막대","늘어남"],STIFF.map(([n,E])=>[n,`<b>${f2(S.sig/E)}mm</b>`])),
       scene:S=>mix(...STIFF.map(([n,E],i)=>{ const d=S.sig/E*8, y=-95+i*80; return {B:[{id:"g"+i,x:-190,y:y-6,z:0,w:24,d:40,h:40,tone:"dark"},{id:"r"+i,x:-166,y,z:6,w:190,d:28,h:28,face:n,fs:19,tone:"acc"},...(d>0?[{id:"x"+i,x:24,y,z:6,w:d,d:28,h:28,tone:"sun"}]:[])]}; }),{W:[{p:[[24,-115,2],[24,115,2]]}],V:[[140,115,0],[-190,-100,40]],L:[tag("z",24,115,0,"처음 길이","mute",22)]})},
      {n:"당김 시험",k:"직접 해보기",h:"끊어질 때까지 당겨 봐요",b:`<p>무른 강철은 처음에 곧게 버티다가, 어느 순간 <b>죽죽 늘어나요.</b> 그다음 다시 단단해지고, 가운데가 잘록해지며 끊어져요.</p>`,
       c:S=>ctl(range("늘어난 비율","e",S.e,0,30,.1,f1(S.e)+"%","처음","끊어짐")+gap(8)+playBtn("test","천천히 당기기",16))+`<p>${S.e>=30?"끊어졌어요.":S.e>20?"가운데가 잘록해져요. 여기서 힘이 몰려요.":S.e>2?"늘어나면서 조금씩 더 단단해져요.":S.e>.125?"힘을 더 주지 않아도 늘어나요.":"용수철처럼 버티는 구간이에요."}</p>`,
       scene:S=>{ const b=board("bd"), p=piece(S.e), r=pull(p.len,34,{shape:p.shape,arrow:S.e>=30?0:20}); const end=Math.max(.001,Math.min(S.e,30)); r.B=r.B.map(o=>({...o,y:o.y+60})); r.W=r.W.map(w=>({...w,p:w.p.map(q=>[q[0],q[1]+60,q[2]])})); r.B.push(b.box,b.dot("now",S.e/30,(S.e>=30?0:steel(S.e))/440)); r.W.push(curve(b,steel,0,30,30,440,"mute",300),curve(b,steel,0,end,30,440,"acc",200)); r.V=[[-200,100,0],[235,100,0]]; return r; }},
      {n:"놓아 보기",k:"직접 해보기",h:"놓으면 돌아올까요",b:`<p>조금 당기면 놓았을 때 제자리로 돌아와요. 이게 <b>탄성</b>이에요. 한계를 넘기면 일부가 남아요. 이게 <b>소성</b>이에요.</p>`,
       c:S=>ctl(range("당긴 만큼","e1",S.e1,0,1,.01,f2(S.e1)+"%","조금","많이")+gap(8)+picks("지금","off",["당기는 중","놓았어요"],S.off))+`<p>${rel(S)===0?"한계 0.125% 안이라 완전히 돌아와요.":`돌아온 것은 0.125%뿐이고 <b>${f2(rel(S))}%</b>는 남아요.`}</p>`,r:`종이 클립과 자동차 철판은 소성으로 모양을 만들어요.`,
       scene:S=>{ const b=board("bd"), X=1.05, Y=330, top=steel(S.e1), z=rel(S), now=S.off?z:S.e1, r=pull(180+now*90,30,{arrow:S.off?0:24,tone:S.off?(z>0?"sun":"acc"):S.e1>.125?"sun":"acc"}); r.B=r.B.map(o=>({...o,y:o.y+60})); r.W=r.W.map(w=>({...w,p:w.p.map(q=>[q[0],q[1]+60,q[2]])}));
         r.B.push(b.box,b.dot("now",now/X,(S.off?0:top)/Y)); r.W.push(curve(b,steel,0,1,X,Y,"mute",200)); if(S.e1>0) r.W.push(curve(b,steel,0,S.e1,X,Y,"acc",100)); if(S.off&&S.e1>0) r.W.push(b.line([[S.e1/X,top/Y],[z/X,0]],"sun")); r.W.push([[30,110,2],[30,20,2]]); r.L=[tag("z0",30,110,0,"처음 길이","mute",22)]; r.V=[[-200,110,0],[235,110,0]]; return r; }},
      {n:"재료 견주기",k:"직접 해보기",legend:"앞쪽 막대는 끊어질 때까지 견딘 일이에요. 재료 값은 예시예요.",h:"강한 것과 질긴 것은 달라요",b:`<p>선의 높이는 얼마나 <b>강한지</b>, 선 아래 넓이는 끊어질 때까지 얼마나 <b>많은 일을 견디는지</b> 알려 줘요.</p>`,
       c:S=>ctl(picks("재료","m",MAT.map(m=>m.n),S.m))+`<p>${["많이 늘어나며 충격을 먹어요. 부러지기 전에 휘어서 알려 줘요.","가볍고 꽤 강하지만, 강철만큼 늘어나지는 않아요.","거의 늘어나지 않고 뚝 부러져요. 대신 누르는 힘에는 강해요."][S.m]}</p>`,
       scene:S=>{ const b=board("bd",{h:210}), ws=MAT.map(work), mx=Math.max(...ws); return mix({B:[b.box],W:MAT.map((m,i)=>i===S.m?null:curve(b,m.f,0,m.end,30.5,440,"mute",300)).filter(Boolean).concat([curve(b,MAT[S.m].f,0,MAT[S.m].end,30.5,440,"acc",300)])},...MAT.map((m,i)=>({B:[{id:"w"+i,x:-215+i*150,y:20,z:0,w:130,d:44,h:ws[i]/mx*60,tone:i===S.m?"acc":"",grow:1},{id:"n"+i,x:-215+i*150,y:74,z:0,w:130,d:30,h:28,face:["강철","알루미늄","주철"][i],fs:18,tone:"dark"}]})),{}); }}
    ]};
})();

/* ═════════ 2. 금속 속 알갱이 ═════════ */
const L2=(()=>{
  const N=8, D=40, R=17, X0=-N*D/2+D/2-20;
  const atom=(id,x,z,tone)=>({id,x:x-R,y:0,z,w:R*2,d:22,h:R*2,...WHEEL,tone});
  // 위 세 층을 u(i)칸만큼 옮긴 결정
  const crystal=(u,hot=()=>0)=>Array.from({length:6*N},(_,k)=>{ const r=Math.floor(k/N), i=k%N, up=r>2; return atom("a"+k,X0+i*D+(up?u(i)*D:0),r*(D-2)+(up?6:0),up?(hot(i)?"sun":"acc"):"" ); });
  // 전위의 자리 d: 왼쪽은 이미 한 칸 옮겨졌고 오른쪽은 아직이에요
  const slip=d=>i=>.5-Math.atan((i-d)/.55)/Math.PI;
  const VV=[[X0-30,22,0],[X0+N*D+20,22,0],[0,0,245]];
  // 알갱이 그림: 점에 가까운 땅 나누기 (보로노이)
  const grains=(nx,ny)=>{ const W=420,H=260, pt=[]; for(let j=0;j<ny;j++) for(let i=0;i<nx;i++){ const a=Math.sin((i*12.9898+j*78.233+nx)*43.7)*.5, b=Math.sin((i*39.346+j*11.135+ny)*51.3)*.5; pt.push([-W/2+(i+.5+a*.62)*W/nx,-H/2+(j+.5+b*.62)*H/ny]); }
    return pt.map((p,k)=>{ let q=[[-W/2,-H/2],[W/2,-H/2],[W/2,H/2],[-W/2,H/2]]; pt.forEach((o,m)=>{ if(m===k) return; const mx=(p[0]+o[0])/2,my=(p[1]+o[1])/2,nxx=o[0]-p[0],nyy=o[1]-p[1],s=v=>(v[0]-mx)*nxx+(v[1]-my)*nyy+1.6*Math.hypot(nxx,nyy), out=[]; q.forEach((v,i)=>{ const w=q[(i+1)%q.length],a=s(v),b=s(w); if(a<=0) out.push(v); if(a<0&&b>0||a>0&&b<0){ const t=a/(a-b); out.push([v[0]+(w[0]-v[0])*t,v[1]+(w[1]-v[1])*t]); } }); q=out; }); return {p,q}; }); };
  const SET=[[3,2],[4,3],[6,4],[9,6]].map(a=>grains(...a)), pickN=d=>d>90?0:d>35?1:d>12?2:3, hall=d=>70+.74/Math.sqrt(d*1e-6)*1;
  // 담금질한 고탄소강을 다시 데웠을 때 (예시 값)
  const TT=[100,200,300,400,500,600,650], HRC=[64,60,56,50,43,36,32], TGH=[5,9,12,22,40,70,85];
  const lerp=(t,Y)=>{ let i=0; while(i<TT.length-2&&t>TT[i+1]) i++; return Y[i]+(Y[i+1]-Y[i])*(t-TT[i])/(TT[i+1]-TT[i]); };
  const COOL=[["천천히",20,"부드럽고 잘 휘어요. 탄소가 쇠 속에서 옮겨 다니며 따로 뭉칠 시간이 있었어요."],["물에 풍덩",65,"아주 단단하지만 잘 깨져요. 제자리에 갇힌 탄소 때문에 원자 층이 잘 못 미끄러져요."]];
  const crossed=d=>clamp(Math.round(d+.5),0,N);
  return {id:"grain",title:"금속 속 알갱이",sub:"원자 층이 미끄러지는 모습에서 열처리까지 들여다봐요.",legend:"원자 그림은 단순하게 줄였고, 경도와 충격값은 예시예요.",real:"실제로는",
    init:()=>({step:0,u:0,d:-2,g:50,cool:0,T:200,heat:0}),
    enter:S=>{ S.u=0; S.d=S.step===2?3.5:-2; S.heat=0; },
    acts:{slide:(S,dt)=>{ if(S.d>=N+1.5) S.d=-2; S.d=Math.min(N+1.5,S.d+dt*2.2); return S.d<N+1.5; }},
    goals:[["금속은 원자가 줄지어 있어요",0],["한꺼번에 밀면 힘들어요",1],["전위가 지나가며 미끄러져요",2],["알갱이가 작으면 단단해요",3],["담금질과 뜨임",5]],
    hud:S=>[
      ()=>[["원자 층","6층",0],["한 층","8개",0]],
      ()=>[["동시에 끊는 손","8개",1],["옮긴 거리",f1(S.u)+"칸",0]],
      ()=>[["동시에 끊는 손",S.d<=-1||S.d>=N?"0개":"1~2개",1],["지나간 자리",crossed(S.d)+" / 8",0]],
      ()=>[["알갱이 크기",S.g+"µm",1],["버티는 응력",f0(hall(S.g))+"MPa",1]],
      ()=>[["식히는 법",COOL[S.cool][0],1],["단단함",COOL[S.cool][1]+" HRC",1]],
      ()=>[["다시 데운 온도",S.T+"℃",1],["단단함",f0(lerp(S.T,HRC))+" HRC",1],["충격값",f0(lerp(S.T,TGH))+"J",1]]][S.step](),
    steps:[
      {n:"줄지은 원자",k:"개념",h:"금속은 원자가 줄을 서 있어요",b:`<p>금속을 아주 크게 들여다보면 원자가 <b>가지런히 줄지어</b> 있어요. 조금 휘면 원자 사이만 살짝 벌어졌다 돌아와요. 세게 휘면 원자 층이 미끄러져서 휜 모양이 남아요.</p>`,
       scene:()=>({B:crystal(()=>0),W:[{p:[[X0-30,23,113],[X0+N*D-10,23,113]],tone:"sun",over:1}],L:[tag("pl",X0+N*D-10,23,113,"미끄러지는 면","sun",26)],V:VV})},
      {n:"한꺼번에 밀기",k:"직접 해보기",h:"한꺼번에 밀면 너무 힘들어요",b:`<p>위층을 통째로 밀면 여덟 원자의 손을 <b>동시에</b> 끊어야 해요. 이렇게 계산하면 금속은 실제보다 훨씬 강해야 해요.</p>`,
       c:S=>ctl(range("위층을 민 거리","u",S.u,0,1,.05,f2(S.u)+"칸","제자리","한 칸"))+`<p>${S.u===0||S.u===1?"원자가 골에 편하게 앉아 있어요.":"모두 한꺼번에 언덕을 넘는 중이에요."}</p>`,
       scene:S=>({B:crystal(()=>S.u,()=>S.u>.05&&S.u<.95),W:[{p:[[X0-96,11,170],[X0-44,11,170]],tone:"bad",arrow:1,over:1}],L:[],V:VV})},
      {n:"전위",k:"직접 해보기",h:"주름이 지나가면 쉬워요",b:`<p>실제 금속에는 줄이 어긋난 자리가 있어요. 이걸 <b>전위</b>라고 해요. 양탄자의 주름을 밀듯, 어긋난 곳만 한 칸씩 옮겨 가요.</p>`,
       c:S=>ctl(range("전위의 자리","d",S.d,-2,N+1.5,.1,S.d>=N?"지나감":S.d<=-1?"아직":S.d<0?"들어옴":f1(S.d)+"번째","왼쪽","오른쪽")+gap(8)+playBtn("slide","전위 보내기",16))+`<p>${S.d<=-1?"전위가 아직 들어오지 않았어요.":S.d>=N?"다 지나가니 위층 전체가 한 칸 옮겨졌어요.":"노란 원자만 손을 바꿔 잡는 중이에요."}</p>`,
       scene:S=>({B:crystal(slip(S.d),i=>Math.abs(i-S.d)<1),W:[{p:[[X0-96,11,170],[X0-44,11,170]],tone:"bad",arrow:1,over:1}],L:[],V:VV})},
      {n:"알갱이 크기",k:"직접 해보기",h:"알갱이가 작으면 더 단단해요",b:`<p>금속은 방향이 다른 알갱이가 모여 있어요. 전위는 <b>경계에서 막혀요.</b> 알갱이가 작을수록 벽이 많아서 더 버텨요.</p>`,
       c:S=>ctl(range("알갱이 크기","g",S.g,5,200,5,S.g+"µm","잘게","굵게"))+`<p>70 + 0.74 ÷ √(${S.g}µm) = <b>${f0(hall(S.g))}MPa</b></p><p>크기는 미터로 바꿔 넣어요. 무른 강철의 예시예요.</p>`,
       scene:S=>{ const k=pickN(S.g), g=SET[k], mid=g.reduce((a,b)=>Math.hypot(a.p[0]+20,a.p[1])<Math.hypot(b.p[0]+20,b.p[1])?a:b), xs=mid.q.flatMap((v,i)=>{ const w=mid.q[(i+1)%mid.q.length], a=v[1]-mid.p[1], b=w[1]-mid.p[1]; return a*b<=0&&a!==b?[v[0]+(w[0]-v[0])*a/(a-b)]:[]; }), l=Math.min(...xs), r=Math.max(...xs);
         const cut=x=>{ const y=mid.p[1]; return [x,y,13]; }; return {B:g.map((c,i)=>prism(`g${k}_${i}`,c.q,{axis:"z",z:0,t:12,tone:c===mid?"sun":["acc","","dark"][(i*7+Math.floor(i/3))%3]})),W:[{p:[cut(l+(mid.p[0]-l)*.4),cut(r-(r-mid.p[0])*.12)],tone:"bad",arrow:1,over:1}],L:[tag("jm",mid.p[0],mid.p[1],12,"전위가 가는 길","bad",-40)],V:[[-210,-130,20],[210,130,0]]}; }},
      {n:"담금질",k:"직접 해보기",h:"얼마나 빨리 식히느냐로 달라요",b:`<p>탄소가 든 강철을 빨갛게 달군 뒤 식혀요. <b>물에 넣어 빨리 식히면</b> 탄소가 쇠 속에서 옮겨 갈 틈이 없어 그대로 갇혀요. 이게 담금질이에요.</p>`,
       c:S=>ctl(picks("식히는 법","cool",COOL.map(c=>c[0]),S.cool))+`<p>${COOL[S.cool][2]}</p><p>HRC는 눌린 자국으로 재는 단단함이에요.</p>`,
       scene:S=>{ const w=S.cool===1; return mix({B:w?[{id:"tank",x:-200,y:-70,z:0,w:200,d:130,h:54,tone:"acc"},{id:"blk",x:-150,y:-30,z:56,w:100,d:50,h:34,tone:"bad"}]:[{id:"tank",x:-200,y:-70,z:0,w:200,d:130,h:14,tone:"dark"},{id:"blk",x:-150,y:-30,z:16,w:100,d:50,h:34,tone:"bad"}],W:[0,1,2].map(i=>({p:[0,1,2,3,4,5].map(k=>[-128+i*28+(k%2?5:-5),-5,(w?98:58)+k*9]),tone:"mute",over:1})),V:[[-200,60,0],[-100,0,150]]},col("a",50,"천천히",40,"20","",{}),col("b",160,"풍덩",130,"65",w?"acc":"",{}),{V:[[160,90,0],[200,0,150]]}); }},
      {n:"뜨임",k:"직접 해보기",h:"다시 데워 질기게 만들어요",b:`<p>담금질만 하면 떨어뜨려도 깨질 수 있어요. 다시 <b>적당히 데우면</b> 단단함을 조금 내주고 질김을 얻어요. 이게 뜨임이에요.</p>`,
       c:S=>ctl(range("다시 데우는 온도","T",S.T,100,650,25,S.T+"℃","낮게","높게"))+`<p>${S.T<=250?"단단함이 중요한 <b>칼과 줄</b>에 어울려요.":S.T<=475?"잘 휘고 돌아오는 <b>용수철</b>에 어울려요.":"충격을 받는 <b>축과 볼트</b>에 어울려요."}</p>`,
       scene:S=>{ const h=lerp(S.T,HRC), t=lerp(S.T,TGH); return mix({B:[{id:"tank",x:-200,y:-60,z:0,w:170,d:110,h:10+S.T/650*34,tone:"sun"},{id:"blk",x:-165,y:-30,z:12+S.T/650*34,w:100,d:50,h:34,tone:S.T>450?"bad":"acc"}]},col("a",40,"단단함",h*2.2,f0(h),"acc"),col("b",160,"질김",t*1.7,f0(t),"sun"),{V:[[200,90,0],[200,0,170]]}); }}
    ]};
})();

/* ═════════ 3. 금이 자라는 이유 ═════════ */
const L3=(()=>{
  const CX=-130, CZ=95, Kt=(a,b)=>1+2*a/b, Kr=(a,r)=>1+2*Math.sqrt(a/r);
  // 좌우로 당기는 판과 그 앞면에 뚫린 구멍. a: 위아래 반지름, b: 좌우 반지름
  const plate=(a,b,{tone="",tips=1,dy=0}={})=>({B:[{id:"pl",x:CX-120,y:-12,z:0,w:240,d:24,h:190,tone},{id:"ho",x:CX-b,y:12,z:CZ-a,w:b*2,d:2,h:a*2,...WHEEL,tone:"dark thin"},...(tips?[1,-1].map((s,i)=>({id:"tp"+i,x:CX-6,y:14,z:CZ+s*a-6,w:12,d:2,h:12,...WHEEL,tone:"bad thin"})):[])],
    W:[{p:[[CX+126,0,CZ],[CX+166,0,CZ]],tone:"bad",arrow:1,over:1},{p:[[CX-126,14,CZ],[CX-166,14,CZ]],tone:"bad",arrow:1,over:1}],V:[[CX-166,14,0],[CX+166,0,190]]});
  // 둥근 구멍 둘레를 돌아가는 힘의 길: 탄성 판의 풀이(키르슈)에서 얻은 flux=c를 이분 탐색으로 풀어요. 줄 간격이 응력과 맞아요 (구멍 끝에서 3배)
  const flux=(x,z,R)=>{ const q=x*x+z*z, k=R*R; return z*(1-k/(2*q)-2*k*x*x/(q*q)-k*k*(z*z-3*x*x)/(2*q*q*q)); };
  const path=(c,R)=>Array.from({length:41},(_,i)=>{ const x=-116+i*5.8, s=Math.sign(c), t=Math.abs(c); let lo=Math.sqrt(Math.max(0,R*R-x*x)), hi=t+R+1; for(let k=0;k<40;k++){ const m=(lo+hi)/2; flux(x,m,R)<t?lo=m:hi=m; } return [CX+x,15,CZ+s*Math.min(93,lo)]; });
  const K=[["유리",.75],["알루미늄 합금",30],["강철",100]], sK=S=>S.s*Math.sqrt(Math.PI*S.c/1000), need=S=>(K[S.m][1]/S.s)**2/Math.PI*1000;
  // 판정과 어긋나 보이지 않게 소수 둘째 자리 아래를 버려요
  const cut2=v=>f2(Math.floor(v*100+1e-9)/100);
  const RHO=[.01,.02,.05,.1,.2,.5,1,2,5,10], rho=S=>RHO[Math.round(S.r)];
  return {id:"crack",title:"금이 자라는 이유",sub:"구멍과 금 끝에 응력이 얼마나 몰리는지 계산해요.",legend:"넓은 판 가운데의 타원 구멍을 다룬 식으로 계산했어요.",real:"실제로는",
    init:()=>({step:0,hole:1,a:20,b:20,r:6,m:0,s:30,c:1,rr:0}),
    goals:[["힘은 구멍을 돌아가며 몰려요",0],["타원 구멍의 힘 몰림 계산",1],["뾰족한 금 끝이 위험한 이유",2],["금이 저절로 자라는 크기",3],["끝을 둥글게 하기",4]],
    hud:S=>[
      ()=>[["구멍",S.hole?"있음":"없음",1],["구멍 끝의 응력",S.hole?"3배":"1배",1]],
      ()=>[["모양 a ÷ b",f2(S.a/S.b),0],["구멍 끝의 응력",f1(Kt(S.a,S.b))+"배",1]],
      ()=>[["끝의 둥근 반지름",rho(S)+"mm",1],["금 끝의 응력",f1(Kr(10,rho(S)))+"배",1]],
      ()=>[["금 끝의 세기",cut2(sK(S)),1],["버티는 한계",K[S.m][1]+" MPa√m",0],["결과",sK(S)>=K[S.m][1]?"깨져요":"버텨요",1]],
      ()=>[["끝의 둥근 반지름",S.rr?S.rr+"mm":"0.05mm",1],["끝의 응력",f1(Kr(10,S.rr||.05))+"배",1]]][S.step](),
    steps:[
      {n:"힘의 길",k:"직접 해보기",h:"힘도 구멍을 돌아가요",b:`<p>판을 양쪽에서 당기면 힘이 판을 따라 흘러요. 가운데 구멍이 있으면 힘의 길이 <b>구멍 위아래로 몰려요.</b></p>`,
       c:S=>ctl(picks("판","hole",["구멍 없음","둥근 구멍"],S.hole))+`<p>${S.hole?"둥근 구멍의 위아래 끝은 응력이 평균의 <b>3배</b>예요.":"어디나 똑같이 나눠 들어요."}</p><p>길이 촘촘한 곳일수록 응력이 커요.</p>`,
       scene:S=>{ const R=S.hole?34:.01, p=S.hole?plate(R,R):{...plate(1,1,{tips:0})}; if(!S.hole) p.B=p.B.filter(b=>b.id!=="ho"); p.W=[...p.W,...[-80,-62,-44,-26,-9,9,26,44,62,80].map(c=>({p:path(c,R),tone:Math.abs(c)<30&&S.hole?"bad":"acc",over:1}))]; return mix(p,col("m",45,"평균",30,"1배",""),col("t",145,"끝",S.hole?90:30,S.hole?"3배":"1배",S.hole?"bad":"")); }},
      {n:"타원 구멍",k:"직접 해보기",h:"모양만으로 응력이 달라져요",b:`<p>구멍 끝의 응력은 평균의 <b>1 + 2a ÷ b</b>배예요. a는 당기는 방향에 수직인 반지름, b는 나란한 반지름이에요.</p>`,
       c:S=>ctl(range("위아래 반지름 a","a",S.a,5,50,1,S.a+"mm","낮게","높게")+range("좌우 반지름 b","b",S.b,5,50,1,S.b+"mm","좁게","넓게"))+`<p>1 + 2 × ${S.a} ÷ ${S.b} = <b>${f1(Kt(S.a,S.b))}배</b></p>`,
       scene:S=>mix(plate(S.a*1.3,S.b*1.3),col("m",45,"평균",8,"1배",""),col("t",145,"끝",Kt(S.a,S.b)*8,f1(Kt(S.a,S.b))+"배","bad"),{V:[[200,0,190]]})},
      {n:"뾰족한 금",k:"직접 해보기",h:"뾰족할수록 응력이 몰려요",b:`<p>금은 아주 납작한 구멍이에요. 길이가 같아도 끝이 뾰족하면 응력이 커져요. 같은 식을 <b>1 + 2√(a ÷ 끝 반지름)</b>으로 쓸 수 있어요.</p>`,
       c:S=>ctl(range("끝의 둥근 정도","r",S.r,0,9,1,rho(S)+"mm","뾰족","둥글"))+`<p>a는 10mm. 1 + 2√(10 ÷ ${rho(S)}) = <b>${f1(Kr(10,rho(S)))}배</b></p>`,
       scene:S=>{ const k=Kr(10,rho(S)), b=Math.max(2,45*Math.sqrt(rho(S)/10)); return mix(plate(45,b),col("m",45,"평균",2.5,"1배",""),col("t",145,"끝",k*2.5,f1(k)+"배","bad"),{V:[[200,0,190]]}); }},
      {n:"깨지는 크기",k:"직접 해보기",h:"금이 어떤 크기를 넘으면 깨져요",b:`<p>금 끝의 세기는 <b>응력 × √(π × 금 길이의 반)</b>이에요. 재료의 한계를 넘으면 금이 단숨에 달려요. 둘 다 단위는 MPa·√m예요.</p>`,
       c:S=>ctl(picks("재료","m",K.map(k=>k[0]),S.m)+gap(6)+range("응력","s",S.s,10,200,5,S.s+"MPa","약하게","세게")+range("금 길이의 반","c",S.c,.1,30,.1,f1(S.c)+"mm","짧게","길게"))+`<p>이 응력에서는 금 길이의 반이 <b>${need(S)>=1000?"1m를 넘어야":Number(need(S).toPrecision(4))+"mm면"}</b> 위험해요.</p>`,
       scene:S=>{ const br=sK(S)>=K[S.m][1], p=br?{...plate(94,2.5,{tips:0,tone:"bad"})}:plate(clamp(S.c*2.6,3,80),2.5), r=clamp(sK(S)/K[S.m][1],0,1.4); return mix(p,col("m",45,"한계",90,String(K[S.m][1]),""),col("t",145,"금 끝",r*90,cut2(sK(S)),br?"bad":"acc"),{V:[[200,0,160]]}); }},
      {n:"둥글게 하기",k:"직접 해보기",h:"금 끝에 구멍을 뚫어 늦춰요",b:`<p>금 끝에 작은 구멍을 뚫으면 뾰족한 끝이 <b>둥근 끝</b>으로 바뀌어요. 응력이 덜 몰려서 금이 더디게 자라요. 다시 갈라질 수 있어 계속 살펴봐요.</p>`,
       c:S=>ctl(range("끝 구멍의 반지름","rr",S.rr,0,5,1,S.rr?S.rr+"mm":"안 뚫음","없음","크게"))+`<p>${S.rr?`1 + 2√(10 ÷ ${S.rr}) = <b>${f1(Kr(10,S.rr))}배</b>`:`끝 반지름 0.05mm: <b>${f1(Kr(10,.05))}배</b>`}</p><p>앞의 타원 식으로 어림한 값이에요.</p>`,r:`비행기 창문의 모서리가 둥근 것도 같은 까닭이에요.`,
       scene:S=>{ const k=Kr(10,S.rr||.05), q=S.rr*4.5, p=plate(45,2.5,{tips:S.rr?0:1}); if(S.rr) p.B.push(...[1,-1].map((s,i)=>({id:"dr"+i,x:CX-q,y:14,z:CZ+s*(45-q)-q,w:q*2,d:2,h:q*2,...WHEEL,tone:"dark thin"}))); return mix(p,col("m",45,"평균",4,"1배",""),col("t",145,"끝",k*4,f1(k)+"배",S.rr?"acc":"bad"),{V:[[200,0,170]]}); }}
    ]};
})();

/* ═════════ 4. 반복하면 부러지는 이유 ═════════ */
const L4=(()=>{
  // S-N 곡선 예시: 강철은 1,000번에 450MPa, 100만 번에 200MPa, 그 아래는 계속 버팀
  const B1=Math.log10(450/200)/3, ST=s=>s<=200?Infinity:1e3*(s/450)**(-1/B1), AL=s=>1e3*(s/300)**(-1/.12), LIFE=[ST,AL];
  const sAt=[n=>Math.max(200,450*(n/1e3)**-B1),n=>300*(n/1e3)**-.12];
  // 파리스 법칙 da/dN = C·ΔK³, ΔK = Δσ√(πa) (길이 m, 세기 MPa√m)
  const Cp=1e-11, KC=60, ac=s=>(KC/s)**2/Math.PI, cyc=(s,a0,a1)=>a1<=a0?0:2/(Cp*s**3*Math.PI**1.5)*(1/Math.sqrt(a0)-1/Math.sqrt(a1));
  const grow=(s,a0,n)=>{ const q=1/Math.sqrt(a0)-n*Cp*s**3*Math.PI**1.5/2; return q<=1/Math.sqrt(ac(s))?ac(s):1/(q*q); };
  const A0=.001, life=s=>cyc(s,A0,ac(s)), aNow=S=>grow(S.ds,A0,life(S.ds)*S.k);
  const beam=b=>{ const N=20, y=u=>60+b*u*u, up=[], dn=[]; for(let i=0;i<=N;i++){ const u=i/N, x=-130+u*300; up.push([x,y(u)+11]); dn.unshift([x,y(u)-11]); } return prism("beam",[...up,...dn],{y:20,t:34,tone:"acc"}); };
  const lg=n=>clamp((Math.log10(n)-3)/6,0,1), sn=(b,i,tone)=>b.line(Array.from({length:61},(_,k)=>[k/60,sAt[i](10**(3+k/10))/500]),tone);
  const ticks=()=>["1천","1만","10만","100만","1천만","1억","10억"].map((t,i)=>({id:"n"+i,x:-251+i*436/6,y:-110,z:0,w:66,d:34,h:26,face:t,fs:16,tone:"dark"}));
  const front=(a,tone="")=>({B:[{id:"pl",x:-230,y:20,z:0,w:200,d:24,h:130,tone},{id:"ck",x:-132,y:44,z:65-a,w:4,d:2,h:a*2,...WHEEL,tone:"bad thin"}],W:[{p:[[-24,32,65],[10,32,65]],tone:"sun",arrow:1,over:1},{p:[[-236,46,65],[-270,46,65]],tone:"sun",arrow:1,over:1}],V:[[-270,46,0],[10,32,130]]});
  const dmg=S=>S.n1*1e3/ST(350)+S.n2*1e4/ST(250);
  // 남은 횟수는 버림: 반올림하면 살펴볼 기회와 어긋나 보여요
  const left=n=>{ const u=n>=1e6?1e4:1e3; return big(Math.floor(n/u)*u); };
  const gapN=S=>cyc(S.ds,.003,ac(S.ds)), chances=S=>Math.floor(gapN(S)/(S.iv*1e4));
  return {id:"fatigue",title:"반복하면 부러지는 이유",sub:"한 번에는 끄떡없던 힘이 수십만 번 쌓이면 어떻게 될까요.",legend:"수명 곡선과 금이 자라는 값은 계산을 위한 예시예요.",real:"실제로는",
    init:()=>({step:0,ph:0,cnt:0,s:300,mat:0,ds:100,k:0,iv:20,n1:3,n2:5}),
    enter:S=>{ S.ph=0; S.cnt=0; S.k=S.step===3?0:S.k; S.ds=100; S.s=S.step===2?150:300; S.mat=S.step===2?1:0; },
    acts:{bend:(S,dt)=>{ S.ph+=dt*9; S.cnt=Math.floor(S.ph/(2*Math.PI))*100; },grow:(S,dt)=>{ if(S.k>=1) S.k=0; S.k=Math.min(1,S.k+dt/4); return S.k<1; }},
    goals:[["피로: 약한 힘도 되풀이되면",0],["힘과 수명의 관계 읽기",1],["재료마다 다른 한계",2],["금이 자라는 속도 계산",3],["늦기 전에 찾아내기",4]],
    hud:S=>[
      ()=>[["되풀이",S.cnt.toLocaleString()+"번",1]],
      ()=>[["응력 진폭",S.s+"MPa",1],["버티는 횟수",ST(S.s)===Infinity?"계속":big(ST(S.s))+"번",1]],
      ()=>[["재료",["강철","알루미늄"][S.mat],1],["버티는 횟수",LIFE[S.mat](S.s)===Infinity?"계속":big(LIFE[S.mat](S.s))+"번",1]],
      ()=>[["되풀이",big(life(S.ds)*S.k)+"번",1],["금 길이의 반",f1(aNow(S)*1000)+"mm",1]],
      ()=>[["남은 횟수",left(gapN(S))+"번",0],["살펴볼 기회",chances(S)+"번",1]],
      ()=>[["쌓인 피로",Math.floor(dmg(S)*100)+"%",1],["상태",dmg(S)>=1?"부러져요":"아직 괜찮아요",1]]][S.step](),
    steps:[
      {n:"되풀이",k:"개념",h:"약한 힘도 쌓이면 부러져요",b:`<p>종이 클립을 한 번 굽히면 괜찮지만 여러 번 굽히면 똑 부러져요. 이렇게 <b>되풀이되는 힘</b>에 약해지는 것을 피로라고 해요.</p>`,
       c:()=>ctl(playBtn("bend","되풀이해 굽히기",16))+`<p>한 번 흔들 때마다 100번씩 세요.</p>`,
       scene:S=>({B:[{id:"wall",x:-190,y:-10,z:0,w:60,d:94,h:130,tone:"dark"},beam(34*Math.sin(S.ph))],W:[{p:[[176,37,60+34*Math.sin(S.ph)],[176,37,60+34*Math.sin(S.ph)+(Math.cos(S.ph)>=0?40:-40)]],tone:"bad",arrow:1,over:1}],L:[tag("rt",-100,54,50,"응력이 가장 큰 곳","sun",40)],V:[[180,50,0],[180,0,130],[-190,84,0]]})},
      {n:"수명 곡선",k:"직접 해보기",h:"응력을 줄이면 훨씬 오래 가요",b:`<p>가로는 버틴 횟수이고 한 칸이 <b>10배</b>예요. 세로는 응력 진폭, 곧 가운데에서 한쪽으로 흔들리는 크기예요. 조금만 줄여도 수명이 크게 늘어요.</p>`,
       c:S=>ctl(range("응력 진폭","s",S.s,150,450,10,S.s+"MPa","약하게","세게"))+`<p>${S.s<=200?"200MPa 아래에서는 아무리 되풀이해도 버틴다고 봐요.":`약 <b>${big(ST(S.s))}번</b> 만에 부러져요.`}</p><p>한 번에 끊으려면 600MPa가 필요한 강철이에요.</p>`,
       scene:S=>{ const b=board("bd",{h:200}), n=ST(S.s); return {B:[b.box,b.dot("now",n===Infinity?1:lg(n),S.s/500),...ticks()],W:[sn(b,0,"acc"),b.line([[0,S.s/500],[n===Infinity?1:lg(n),S.s/500]],"sun")],L:[]}; }},
      {n:"한계가 없는 재료",k:"직접 해보기",h:"알루미늄은 바닥이 없어요",b:`<p>강철의 선은 어느 높이에서 평평해져요. 알루미늄은 <b>계속 내려가서</b>, 약한 힘에도 언젠가는 부러져요.</p>`,
       c:S=>ctl(picks("재료","mat",["강철","알루미늄"],S.mat)+gap(6)+range("응력 진폭","s",S.s,60,300,10,S.s+"MPa","약하게","세게"))+`<p>${LIFE[S.mat](S.s)===Infinity?"이 응력이면 계속 버틴다고 봐요.":`약 <b>${big(LIFE[S.mat](S.s))}번</b>까지 버텨요.`}</p>`,r:`그래서 알루미늄 비행기는 쓸 수 있는 횟수를 정해 두고 살펴봐요.`,
       scene:S=>{ const b=board("bd",{h:200}), n=LIFE[S.mat](S.s); return {B:[b.box,b.dot("now",lg(Math.min(n,1e9)),S.s/500),...ticks()],W:[sn(b,1-S.mat,"mute"),sn(b,S.mat,"acc"),b.line([[0,S.s/500],[lg(Math.min(n,1e9)),S.s/500]],"sun")],L:[]}; }},
      {n:"금의 성장",k:"직접 해보기",h:"금은 갈수록 빨리 자라요",b:`<p>한 번 당길 때 자라는 길이는 <b>금 끝 세기가 오르내린 폭의 세제곱</b>에 비례한다고 봐요. 여기서는 응력이 0과 정한 값 사이를 오가요. 금이 길수록 폭이 커져 점점 빨라져요.</p>`,
       c:S=>ctl(range("되풀이하는 응력","ds",S.ds,50,200,10,S.ds+"MPa","약하게","세게")+gap(8)+playBtn("grow","되풀이하기",16))+`<p>금 길이의 반이 1mm일 때부터 깨질 때까지 <b>${big(life(S.ds))}번</b>. 응력을 반으로 줄이면 8배 넘게 오래 가요.</p>`,r:`이 관계를 파리스 법칙이라고 해요.`,
       scene:S=>{ const b=board("bd",{h:170,x:-230}), a1=ac(S.ds), Y=a1*1.05, pt=n=>Array.from({length:81},(_,i)=>{ const u=i/80*n; return [u*.98,grow(S.ds,A0,life(S.ds)*u)/Y]; }), a=aNow(S), f=front(clamp(a/a1*62,3,62),S.k>=1?"bad":""); return mix({B:[b.box,b.dot("now",S.k*.98,a/Y)],W:[b.line(pt(1),"mute"),...(S.k>0?[b.line(pt(S.k),"acc")]:[])],V:[[230,100,0]]},{...f,B:f.B.map(o=>({...o,y:o.y+40,x:o.x+130})),W:f.W.map(w=>({...w,p:w.p.map(q=>[q[0]+130,q[1]+40,q[2]])})),V:[]}); }},
      {n:"찾아내기",k:"직접 해보기",h:"깨지기 전에 두 번은 봐야 해요",b:`<p>금 길이의 반이 3mm가 되면 눈에 띈다고 해요. 그때부터 깨질 때까지가 <b>찾아낼 시간</b>이에요. 한 번 놓쳐도 되도록 두 번은 살펴봐요.</p>`,
       c:S=>ctl(range("되풀이하는 응력","ds",S.ds,60,200,10,S.ds+"MPa","약하게","세게")+range("살피는 간격","iv",S.iv,5,60,5,S.iv+"만 번","자주","가끔"))+(chances(S)>=2?`<p class="ok-msg">기회가 ${chances(S)}번이라 괜찮아요.</p>`:`<p>기회가 <b>${chances(S)}번</b>뿐이에요. 더 자주 살피거나 힘을 줄여요.</p>`),
       scene:S=>{ const b=board("bd",{h:180}), T=life(S.ds), a1=ac(S.ds), Y=a1*1.05, t3=T-gapN(S), k=S.iv*1e4, W=[b.line(Array.from({length:81},(_,i)=>[i/80*.98,grow(S.ds,A0,T*i/80)/Y]),"acc"),b.line([[t3/T*.98,0],[t3/T*.98,1]],"")], dots=[]; for(let i=1;i<=chances(S);i++){ const n=t3+k*i; dots.push(b.dot("in"+i,n/T*.98,grow(S.ds,A0,n)/Y)); } const q=b.at(t3/T*.98,0); return {B:[b.box,...dots],W,L:[tag("se",q[0],q[1],0,"보이기 시작","mute",28),tag("en",218,-139,0,"깨짐","bad",28)]}; }},
      {n:"피로 쌓기",k:"직접 해보기",h:"크고 작은 힘을 모두 더해요",b:`<p>실제 힘은 크기가 제각각이에요. 힘마다 <b>쓴 횟수 ÷ 버티는 횟수</b>를 구해 더하고, 합이 1이 되면 부러진다고 봐요.</p>`,
       c:S=>ctl(range("350MPa로","n1",S.n1,0,10,1,S.n1+"천 번","0","1만")+range("250MPa로","n2",S.n2,0,20,1,S.n2+"만 번","0","20만"))+`<p>${S.n1}천 ÷ ${big(ST(350))} + ${S.n2}만 ÷ ${big(ST(250))} = <b>${f2(Math.floor(dmg(S)*100)/100)}</b></p>`,r:`순서나 환경도 영향을 줘서, 넉넉히 여유를 두고 써요.`,
       scene:S=>{ const u=150, p=S.n1*1e3/ST(350)*u, q=S.n2*1e4/ST(250)*u, k=Math.min(1,230/Math.max(1,p+q)); return {B:[{id:"base",x:-60,y:-40,z:0,w:120,d:80,h:10,tone:"dark"},...(p>0?[{id:"pa",x:-40,y:-24,z:10,w:80,d:48,h:p*k,tone:dmg(S)>=1?"bad":"sun"}]:[]),...(q>0?[{id:"pb",x:-40,y:-24,z:10+p*k,w:80,d:48,h:q*k,tone:dmg(S)>=1?"bad":"acc"}]:[])],W:[{p:[[-90,40,10+u*k],[90,40,10+u*k]],tone:"solid",over:1}],L:[tag("li",90,40,10+u*k,"합이 1","bad",0),...(p*k>14?[tag("la",-40,24,10+p*k/2,"350MPa","sun",0)]:[]),...(q*k>14&&(q+p)*k/2>30?[tag("lb",-40,24,10+p*k+q*k/2,"250MPa","",0)]:[])].map((l,i)=>i?{...l,x:-110}:{...l,x:140}),V:[[0,0,250]]}; }}
    ]};
})();

/* ═════════ 5. 섞어서 강해지기 ═════════ */
const L5=(()=>{
  const EM=3.5, EF=[230,70], FN=["탄소 섬유","유리 섬유"], E1=(v,f)=>v*EF[f]+(1-v)*EM, E2=(v,f)=>1/(v/EF[f]+(1-v)/EM);
  // 얇은 층을 겹친 판을 x 방향으로 당길 때의 뻣뻣함 (층마다 각도를 돌려 더한 뒤 거꾸로 풀기)
  const PL={e1:E1(.6,0),e2:E2(.6,0),g:5,n:.3};
  const Ex=(angles)=>{ const {e1,e2,g,n}=PL, q=1-n*n*e2/e1, a=e1/q,b=e2/q,c=n*e2/q,A=[0,0,0,0,0,0]; for(const t of angles){ const r=t*Math.PI/180,m=Math.cos(r),s=Math.sin(r),m2=m*m,s2=s*s; [a*m2*m2+2*(c+2*g)*s2*m2+b*s2*s2,(a+b-4*g)*s2*m2+c*(s2*s2+m2*m2),a*s2*s2+2*(c+2*g)*s2*m2+b*m2*m2,(a-c-2*g)*s*m*m2+(c-b+2*g)*s*s2*m,(a-c-2*g)*s*s2*m+(c-b+2*g)*s*m*m2,(a+b-2*c-2*g)*s2*m2+g*(s2*s2+m2*m2)].forEach((v,i)=>A[i]+=v/angles.length); }
    const [A11,A12,A22,A16,A26,A66]=A, det=A11*(A22*A66-A26*A26)-A12*(A12*A66-A26*A16)+A16*(A12*A26-A22*A16); return det/(A22*A66-A26*A26); };
  const LAY=[["모두 한 방향",[0,0,0,0]],["가로세로",[0,90,90,0]],["네 방향",[0,45,-45,90]]], DIR=[0,45,90];
  // 판 위의 섬유 줄 (가운데가 원점인 w×d 사각형으로 자름)
  const lines=(deg,w,d,z,n=9,tone="solid")=>{ const r=deg*Math.PI/180,c=Math.cos(r),s=Math.sin(r), out=[], L=Math.hypot(w,d); for(let i=0;i<n;i++){ const o=(i-(n-1)/2)*L/n, px=-s*o, py=c*o; let t0=-L,t1=L; for(const [p,v,h] of [[px,c,w/2-4],[py,s,d/2-4]]){ if(Math.abs(v)<1e-9){ if(Math.abs(p)>h) t1=-L*2; } else { const a=(-h-p)/v,b=(h-p)/v; t0=Math.max(t0,Math.min(a,b)); t1=Math.min(t1,Math.max(a,b)); } } if(t1-t0>6) out.push({p:[[px+c*t0,py+s*t0,z],[px+c*t1,py+s*t1,z]],tone,over:1}); } return out; };
  const arrows=(x,z)=>[{p:[[x,0,z],[x+46,0,z]],tone:"bad",arrow:1,over:1},{p:[[-x,0,z],[-x-46,0,z]],tone:"bad",arrow:1,over:1}];
  const RC={b:300,h:500,d:440,fc:30,fr:3,fy:400,L:6};
  const Mplain=RC.fr*RC.b*RC.h**2/6/1e6, Mrc=As=>{ const a=As*RC.fy/(.85*RC.fc*RC.b); return As*RC.fy*(RC.d-a/2)/1e6; }, Pmax=M=>4*M/RC.L, capa=S=>S.bar===1?Math.max(Pmax(Mplain),Pmax(Mrc(S.As*100))):Pmax(Mplain);
  const cap2=S=>S.step===5?Math.max(Pmax(Mplain),Pmax(Mrc(S.As*100))):capa(S);
  const beam=(S,bar,cap)=>{ const crack=S.P>Pmax(Mplain), br=S.P>cap, sag=br?26:S.P/170*10, y0=-30, N=24, zt=u=>70-sag*Math.sin(Math.PI*u), up=[],dn=[]; for(let i=0;i<=N;i++){ const u=i/N,x=-210+420*u; up.push([x,zt(u)+70]); dn.unshift([x,zt(u)]); }
    const line=(dz,tone)=>({p:Array.from({length:N+1},(_,i)=>[-204+408*i/N,31,zt(i/N)+dz]),tone,over:1}), W=[{p:[[0,0,176-sag+S.P*.25],[0,0,146-sag]],tone:"bad thick",arrow:1,over:1}];
    if(crack) for(const k of br?[-60,-30,0,30,60]:bar===1?[-75,-45,-15,15,45,75]:[0]) W.push({p:[[k,31,zt(.5+k/420)+1],[k+3,31,zt(.5+k/420)+20],[k-2,31,zt(.5+k/420)+(br?58:34)]],tone:"solid",over:1});
    if(bar) W.push(line(bar===1?11:59,"sun")); return {B:[prism("beam",[...up,...dn],{y:y0,t:60,tone:br?"bad":""}),{id:"s1",x:-215,y:-30,z:0,w:44,d:60,h:68,tone:"dark"},{id:"s2",x:171,y:-30,z:0,w:44,d:60,h:68,tone:"dark"}],W,L:[],V:[[-215,31,0],[215,31,0],[0,0,222]]}; };
  return {id:"mix",title:"섞어서 강해지기",sub:"섬유와 바탕, 철근과 콘크리트가 서로의 약점을 메워요.",legend:"재료 값은 예시이고, 섞은 결과는 실제 식으로 계산했어요.",real:"실제로는",
    init:()=>({step:0,v:60,f:0,th:0,lay:0,dir:0,bar:0,P:20,As:15}),
    enter:S=>{ S.P=S.step===4?20:100; S.bar=S.step===5?1:0; S.v=60; },
    goals:[["섬유와 바탕의 일 나누기",0],["섞은 뻣뻣함 계산하기",1],["방향이 중요한 이유",2],["겹쳐서 약점 없애기",3],["철근 콘크리트",5]],
    hud:S=>[
      ()=>[["섬유",FN[0],0],["바탕","플라스틱",0]],
      ()=>[["결 방향",f1(E1(S.v/100,S.f))+"GPa",1],["가로 방향",f1(E2(S.v/100,S.f))+"GPa",1]],
      ()=>[["결과의 각도",S.th+"도",0],["뻣뻣함",f0(Ex([S.th]))+"GPa",1]],
      ()=>DIR.map((d,i)=>[d+"도로 당김",f0(Ex(LAY[S.lay][1].map(a=>a-d)))+"GPa",S.dir===i]),
      ()=>[["가운데 힘",S.P+"kN",1],["버티는 한계",Math.floor(capa(S))+"kN",1]],
      ()=>[["철근 넓이",S.As*100+"mm²",1],["버티는 한계",Math.floor(cap2(S))+"kN",1]]][S.step](),
    steps:[
      {n:"섬유와 바탕",k:"개념",h:"실과 풀이 힘을 합쳐요",b:`<p>가는 섬유는 당기는 힘에 아주 강하지만 혼자서는 흐물흐물해요. 플라스틱 <b>바탕</b>이 섬유를 붙잡아 모양을 지키고 힘을 전해요.</p>`,
       r:`나무도 질긴 섬유를 다른 성분이 붙잡은 재료예요.`,
       scene:()=>({B:[{id:"mt",x:-170,y:-60,z:10,w:260,d:120,h:100,face:"플라스틱 바탕",tone:"acc"},...Array.from({length:12},(_,k)=>({id:"fb"+k,x:91,y:-52+(k%4)*28,z:20+Math.floor(k/4)*30,w:56,d:20,h:20,axis:"x",p:circleP(20),tone:"dark"}))],L:[tag("fl",150,42,20,"탄소 섬유","",34)]})},
      {n:"섞은 값",k:"직접 해보기",h:"결 방향은 섬유가 정해요",b:`<p>결 방향으로 당기면 섬유와 바탕이 <b>나란히</b> 버텨요. 그래서 양만큼 더하면 돼요. 옆으로 당기면 무른 바탕이 먼저 늘어나요.</p>`,
       c:S=>ctl(picks("섬유","f",FN,S.f)+gap(6)+range("섬유의 양","v",S.v,0,70,5,S.v+"%","없음","가득"))+`<p>결 방향: ${S.v/100}×${EF[S.f]} + ${f2(1-S.v/100)}×3.5 = <b>${f1(E1(S.v/100,S.f))}</b></p><p>가로 방향은 거꾸로 더해서 <b>${f1(E2(S.v/100,S.f))}</b>이에요.</p>`,
       scene:S=>{ const n=Math.round(S.v/70*20); return mix({B:[{id:"mt",x:-230,y:-70,z:0,w:150,d:140,h:120,tone:"acc"},...Array.from({length:n},(_,k)=>({id:"fb"+k,x:-79,y:-64+(k%5)*26,z:6+Math.floor(k/5)*28,w:26,d:20,h:20,axis:"x",p:circleP(16),tone:S.f?"sun":"dark"}))]},col("a",40,"결",E1(S.v/100,S.f)*.9,f1(E1(S.v/100,S.f)),"acc"),col("b",150,"가로",E2(S.v/100,S.f)*.9,f1(E2(S.v/100,S.f)),"sun"),{V:[[200,90,0],[200,0,165]]}); }},
      {n:"당기는 방향",k:"직접 해보기",h:"조금만 비틀려도 확 약해져요",b:`<p>섬유가 당기는 방향과 나란하면 아주 뻣뻣해요. <b>10도만 어긋나도</b> 크게 무르고, 옆으로는 거의 바탕만 남아요.</p>`,
       c:S=>ctl(range("섬유의 각도","th",S.th,0,90,5,S.th+"도","나란히","직각"))+`<p>나란할 때의 <b>${f0(Ex([S.th])/Ex([0])*100)}%</b>만큼 뻣뻣해요.</p>`,
       scene:S=>({B:[{id:"sh",x:-130,y:-85,z:0,w:260,d:170,h:14,tone:"acc"}],W:[...lines(S.th,260,170,15,11),...arrows(136,10)],L:[tag("ex",0,85,0,f0(Ex([S.th]))+"GPa","sun",30)],V:[[-184,0,0],[184,0,0],[0,0,60]]})},
      {n:"겹치기",k:"직접 해보기",h:"방향을 바꿔 겹쳐요",b:`<p>얇은 층을 서로 다른 방향으로 겹치면 <b>어느 쪽으로 당겨도</b> 버텨요. 대신 한 방향의 최고 기록은 포기해요.</p>`,
       c:S=>ctl(picks("겹치는 법","lay",LAY.map(l=>l[0]),S.lay)+gap(6)+picks("당기는 방향","dir",DIR.map(d=>d+"도"),S.dir))+`<p>${["한 방향으로만 강해요.","가로세로는 강한데 비스듬히는 물러요.","판이 휘지 않게 잡고 당기면 어느 방향이나 똑같이 뻣뻣해요."][S.lay]}</p>`,
       scene:S=>{ const A=LAY[S.lay][1], v=DIR.map(d=>Ex(A.map(a=>a-d))); return mix({B:A.map((a,i)=>({id:"ly"+i,x:-240,y:-80,z:(3-i)*32,w:220,d:150,h:28,face:a+"도",fs:19,tone:a===0?"acc":a===90?"dark":"sun"})),W:lines(A[0],220,150,125,9).map(w=>({...w,p:w.p.map(q=>[q[0]-130,q[1]-5,q[2]])}))},...v.map((e,i)=>({B:[{id:"c"+i,x:30+i*80,y:-60,z:0,w:56,d:40,h:e,tone:i===S.dir?"acc":"",grow:1},{id:"n"+i,x:22+i*80,y:-6,z:0,w:72,d:34,h:28,face:DIR[i]+"도",fs:17,tone:i===S.dir?"sun":"dark"}]})),{V:[[230,40,0],[230,-60,145]]}); }},
      {n:"콘크리트",k:"직접 해보기",h:"콘크리트는 당기면 약해요",b:`<p>보를 누르면 <b>아래쪽은 당겨져요.</b> 콘크리트는 누르는 힘은 잘 버티지만 당기면 약 10분의 1에서 갈라져요. 그래서 철근을 넣어요.</p>`,
       c:S=>ctl(picks("철근","bar",["없음","아래쪽","위쪽"],S.bar)+gap(6)+range("가운데 누르는 힘","P",S.P,0,170,5,S.P+"kN","없음","세게"))+`<p>${S.P>capa(S)?"버티지 못하고 부러졌어요.":S.P>Pmax(Mplain)?"실금은 갔지만 철근이 당기는 힘을 맡아 버텨요.":"아직 금이 가지 않았어요."}</p>`,
       scene:S=>beam(S,S.bar,capa(S))},
      {n:"철근의 양",k:"직접 해보기",h:"얼마나 넣을지 계산해요",b:`<p>위쪽 콘크리트가 미는 힘과 아래 철근이 당기는 힘이 짝을 이뤄요. 철근의 힘에 <b>둘 사이의 거리</b>를 곱하면 버티는 크기예요.</p>`,
       c:S=>ctl(range("철근 넓이","As",S.As,2,25,1,S.As*100+"mm²","적게","많이")+range("누르는 힘","P",S.P,0,240,5,S.P+"kN","없음","세게"))+`<p>철근이 죽 늘어나기 시작하는 힘 ${f0(S.As*40)}kN. 보의 한계 <b>${Math.floor(cap2(S))}kN</b>. ${S.P>cap2(S)?"부러져요.":"버텨요."}</p>`,r:`안전 여유를 두고, 보의 무게도 함께 계산해요.`,
       scene:S=>beam(S,1,cap2(S))}
    ]};
})();

startApp("material",[L1,L2,L3,L4,L5]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
