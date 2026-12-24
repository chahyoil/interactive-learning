/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";
/* 로봇과 자동 제어. 팔의 위치, 센서 값 합치기, PID, 균형 잡기, 길 찾기를 모두 화면에서 계산해요. */
const RAD=Math.PI/180, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), f1=v=>(Math.abs(v)<.05?0:v).toFixed(1), f0=v=>String(Math.round(v)+0);
const memo=fn=>{ const m=new Map(); return (...a)=>{ const k=a.join("|"); if(!m.has(k)){ if(m.size>400) m.clear(); m.set(k,fn(...a)); } return m.get(k); }; };
// 늘 같은 잡음 (정규 분포)
const noise=(seed,n)=>{ let a=seed; const r=()=>{ a=(a+0x6D2B79F5)|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; return Array.from({length:n},()=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())); };
const rms=a=>Math.sqrt(a.reduce((s,v)=>s+v*v,0)/a.length);
// 뒤에 세운 그래프 판. line(점들 [0~1, 0~1])은 판 위에 그려요.
const board=(id,{x=-230,y=-150,z=0,w=460,h=150}={})=>({box:{id,x,y,z,w,d:10,h},at:(u,v)=>[x+12+u*(w-24),y+11,z+10+clamp(v,0,1)*(h-20)],
  line(p,tone="acc"){ return {p:p.map(q=>this.at(...q)),tone,over:1}; },
  dot(i,u,v,tone="sun"){ const q=this.at(u,v); return {id:i,x:q[0]-8,y:q[1],z:q[2]-8,w:16,d:8,h:16,...WHEEL,tone:tone+" thin"}; }});
const tag=(id,x,y,z,text,tone="",dy=0)=>({id,x,y,z,dy,text,tone});

/* ═════════ 1. 관절과 좌표 ═════════ */
const L1=(()=>{
  const A=100, B=80, H=80;
  const fk=(a,b)=>{ const e=[A*Math.cos(a*RAD),A*Math.sin(a*RAD)]; return {e,t:[e[0]+B*Math.cos((a+b)*RAD),e[1]+B*Math.sin((a+b)*RAD)]}; };
  // 손끝 자리 → 두 각도 (코사인 법칙). 왼쪽 목표에서는 부호가 뒤집혀야 팔꿈치가 위로 가요
  const ik=(x,z,up)=>{ const d=Math.hypot(x,z), ok=d<=A+B&&d>=A-B, c=clamp((d*d-A*A-B*B)/(2*A*B),-1,1), b=Math.acos(c)/RAD*(up!==x<0?-1:1); return {ok,a:(Math.atan2(z,x)-Math.atan2(B*Math.sin(b*RAD),A+B*Math.cos(b*RAD)))/RAD,b}; };
  const arm=(a,b,{one,tone="acc"}={})=>{ const {e,t}=fk(a,b), w=([x,z])=>[x,z+H], O=[0,H];
    const pin=(id,p,y,d,r,tn)=>({id,x:p[0]-r,y,z:p[1]-r,w:r*2,d,h:r*2,...WHEEL,tone:tn});
    const r=[{id:"foot",x:-50,y:-50,z:0,w:100,d:76,h:14,tone:"dark"},prism("post",[[-22,14],[22,14],[14,H+16],[-14,H+16]],{y:-32,t:20,tone:"dark"}),rod("l1",O,w(e),{y:-10,t:18,width:24,tone}),pin("j1",O,10,9,15,"dark")];
    if(one) return [...r,pin("tip",w(e),10,12,12,"sun")];
    return [...r,pin("j2",w(e),10,9,15,"dark"),rod("l2",w(e),w(t),{y:21,t:15,width:20,tone}),pin("j3",w(e),38,6,10,"dark"),pin("tip",w(t),38,12,12,"sun")]; };
  const V=[[-185,0,0],[185,0,0],[0,0,H+185],[185,50,0],[-185,50,0]], V1=[[-60,0,0],[170,50,0],[40,0,H+170]];
  const arcPts=(r,a0,a1)=>Array.from({length:41},(_,i)=>{ const a=(a0+(a1-a0)*i/40)*RAD; return [r*Math.cos(a),30,H+r*Math.sin(a)]; });
  const ring=k=>[80+45*Math.cos(k*2*Math.PI),70+45*Math.sin(k*2*Math.PI)];
  const goal=S=>S.step===5?ik(...ring(S.k),true):ik(S.x,S.z,S.up===0);
  const ang=S=>S.step===4||S.step===5?(r=>[r.a,r.b])(goal(S)):[S.a,S.b];
  const tip=S=>S.step===1?[A*Math.cos(S.a*RAD),A*Math.sin(S.a*RAD)]:fk(...ang(S)).t;
  const label=S=>{ const t=tip(S); return tag("tp",t[0],50,H+t[1],`(${f0(t[0])}, ${f0(t[1])})`,"sun",-34); };
  return {id:"arm",title:"관절과 좌표",sub:"두 마디 로봇 팔의 각도와 손끝 자리를 오가며 계산해요.",legend:"어깨를 (0, 0)으로 보고 실제로 계산한 값이에요. 단위는 cm예요.",real:"실제로는",
    init:()=>({step:0,a:60,b:-50,x:110,z:60,up:0,k:0,w:0}),
    enter:S=>{ S.a=S.step===1?40:60; S.b=-50; S.k=0; S.w=0; },
    acts:{wave:(S,dt)=>{ S.w+=dt; S.a=75+25*Math.sin(S.w*1.6); S.b=-35+60*Math.sin(S.w*2.3); },draw:(S,dt)=>{ if(S.k>=1) S.k=0; S.k=Math.min(1,S.k+dt/4); return S.k<1; }},
    goals:[["각도를 알면 손끝 자리를 알아요",2],["손이 닿는 범위",3],["자리에서 각도를 거꾸로 구하기",4],["매끄럽게 따라 그리기",5]],
    hud:S=>{ const t=tip(S), [a,b]=S.step===1?[S.a,0]:ang(S); return [["어깨 각도",f0(a)+"도",S.step===1||S.step>3],["팔꿈치 각도",S.step===1?"–":f0(b)+"도",S.step>1],["손끝",`${f0(t[0])}, ${f0(t[1])}`,1]]; },
    steps:[
      {n:"로봇 팔",k:"개념",h:"이 팔은 각도만 바꿀 수 있어요",b:`<p>이 로봇 팔의 모터는 <b>관절의 각도</b>만 돌려요. 손을 원하는 자리에 놓으려면 각도와 자리를 잇는 계산이 필요해요.</p>`,
       c:()=>ctl(playBtn("wave","팔 흔들어 보기",16)),scene:S=>({B:arm(S.a,S.b),L:[tag("sh",-62,26,80,"어깨","mute",0)],V:V1})},
      {n:"마디 하나",k:"직접 해보기",h:"한 마디 끝은 원을 그려요",b:`<p>길이 100cm인 마디 하나를 돌려요. 가로는 <b>길이×cos</b>, 높이는 <b>길이×sin</b>이에요.</p>`,
       c:S=>ctl(range("어깨 각도","a",S.a,0,180,5,S.a+"도","오른쪽","왼쪽"))+table(["","계산","값"],[["가로",`100 × cos ${S.a}도`,`<b>${f0(100*Math.cos(S.a*RAD))}</b>`],["높이",`100 × sin ${S.a}도`,`<b>${f0(100*Math.sin(S.a*RAD))}</b>`]]),
       scene:S=>({B:arm(S.a,0,{one:1}),W:[{p:arcPts(A,0,180),tone:"",over:1}],L:[label(S)],V})},
      {n:"마디 둘",k:"직접 해보기",h:"두 번째 마디를 이어 더해요",b:`<p>팔꿈치 자리에 둘째 마디(80cm)를 더하면 손끝이에요. 둘째 마디의 방향은 <b>두 각도를 더한 값</b>이에요.</p>`,
       c:S=>{ const {e,t}=fk(S.a,S.b); return ctl(range("어깨","a",S.a,20,160,5,S.a+"도","오른쪽","왼쪽")+range("팔꿈치","b",S.b,-140,140,5,S.b+"도","시계 방향","반대 방향"))+table(["","가로","높이"],[["팔꿈치",f1(e[0]),f1(e[1])],["+ 둘째 마디",f1(f1(t[0])-f1(e[0])),f1(f1(t[1])-f1(e[1]))],["<b>손끝</b>",`<b>${f1(t[0])}</b>`,`<b>${f1(t[1])}</b>`]]); },
       scene:S=>({B:arm(S.a,S.b),L:[label(S)],V})},
      {n:"닿는 곳",k:"원리",h:"손이 닿는 곳은 도넛 모양이에요",b:`<p>팔을 쭉 펴면 180cm, 완전히 접으면 20cm예요. 이 <b>두 원 사이</b>만 닿을 수 있어요. 여기서는 어깨 위쪽만 그렸어요.</p>`,
       r:`관절이 도는 각도에도 한계가 있어서, 닿는 곳은 보통 더 좁아요.`,
       scene:S=>({B:arm(S.a,S.b),W:[{p:arcPts(A+B,0,180),tone:"acc",over:1},{p:arcPts(A-B,0,180),tone:"bad",over:1}],L:[tag("far",0,30,H+180,"가장 멀리 180","",-20),tag("near",-52,60,H-34,"가장 가까이 20","mute",24)],V})},
      {n:"거꾸로 풀기",k:"직접 해보기",h:"자리를 주면 각도를 찾아요",b:`<p>노란 상자의 자리를 정하면 세 변의 길이로 각도를 거꾸로 구해요. 같은 자리라도 대개 <b>팔꿈치 위와 아래</b>, 답이 두 개예요.</p>`,
       c:S=>{ const g=goal(S); return ctl(range("가로","x",S.x,-160,160,10,S.x+"cm","왼쪽","오른쪽")+range("높이","z",S.z,-40,170,10,S.z+"cm","아래","위")+`<div style="height:8px"></div>`+picks("팔꿈치","up",["위로","아래로"],S.up))+`<p>${g.ok?`답: 어깨 <b>${f0(g.a)}도</b>, 팔꿈치 <b>${f0(g.b)}도</b>${Math.hypot(S.x,S.z)===A-B?"<br>완전히 접은 자세라 답이 하나뿐이에요.":S.x===0?"<br>여기서는 팔꿈치가 왼쪽이냐 오른쪽이냐로 갈려요.":""}`:"<b>닿지 않는 자리</b>예요. 가장 가까운 데까지만 가요."}</p>`; },
       scene:S=>{ const g=goal(S), ok=g.ok; return {B:[...arm(g.a,g.b,{tone:ok?"acc":"bad"}),{id:"goal",x:S.x-15,y:62,z:H+S.z-15,w:30,d:30,h:30,tone:ok?"sun":"ghost"}],L:[tag("gl",S.x,92,H+S.z-15,ok?"목표":"안 닿아요",ok?"sun":"bad",26)],V}; }},
      {n:"따라 그리기",k:"직접 해보기",h:"점마다 풀면 그림이 돼요",b:`<p>원 위의 점을 하나씩 목표로 주고, 그때마다 각도를 다시 풀어요. 두 관절이 <b>서로 다르게 돌아도</b> 손끝은 원을 그려요.</p>`,
       c:S=>ctl(playBtn("draw",S.k>=1?"다시 그리기":"원 그리기",16))+`<p>지금까지 그린 만큼: 원의 <b>${f0(S.k*100)}%</b></p>`,
       scene:S=>{ const [a,b]=ang(S), n=Math.round(S.k*60), tr=Array.from({length:n+1},(_,i)=>{ const p=ring(Math.min(S.k,i/60)); return [p[0],52,H+p[1]]; }); return {B:arm(a,b),W:n>0?[{p:tr,tone:"sun",over:1}]:[],L:[tag("rg",80,52,H+115,S.k>=1?"원 완성":"그릴 자리","sun",-26)],V:V1}; }}
    ]};
})();

/* ═════════ 2. 로봇의 감각 ═════════ */
const L2=(()=>{
  const SIG=3, NZ=noise(7,400), N=60;
  const cart=(x,y)=>[{id:"body",x:x-34,y:y-26,z:14,w:68,d:52,h:30,tone:"acc"},...[-24,14].map((k,i)=>({id:"wf"+i,x:x+k-6,y:y+27,z:0,w:26,d:9,h:26,...WHEEL,tone:"dark"})),{id:"eye",x:x+34,y:y-14,z:24,w:8,d:28,h:14,tone:"sun thin"}];
  // 멈춰 있다가 24번째부터 다가가는 거리
  const TRUE=Array.from({length:N},(_,i)=>i<24?80:Math.max(40,80-(i-24)*5)), RAW=TRUE.map((v,i)=>v+SIG*1.6*NZ[i]);
  const avg=memo(n=>RAW.map((_,i)=>{ const s=RAW.slice(Math.max(0,i-n+1),i+1); return s.reduce((a,b)=>a+b,0)/s.length; }));
  // 기울기: 자이로는 쌓일수록 밀리고(치우침), 가속도계는 떨려요
  const DT=.05, M=200, tilt=i=>12*Math.sin(i*DT*1.1)+5*Math.sin(i*DT*2.7), GB=.6;
  const gyro=Array.from({length:M},(_,i)=>(tilt(i+1)-tilt(i))/DT+GB+2*NZ[i]), acc=Array.from({length:M},(_,i)=>tilt(i+1)+4*NZ[i+200]);
  const fuse=memo(a=>{ let v=0; return gyro.map((g,i)=>v=a*(v+g*DT)+(1-a)*acc[i]); }), err=p=>rms(p.map((v,i)=>v-tilt(i+1)));
  const CIRC=Math.PI*6.5, loss=S=>S.slip?.15:0, mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
  const pulse=S=>S.p<.5?S.p*2:2-S.p*2;
  return {id:"sense",title:"로봇의 감각",sub:"센서가 준 흔들리는 숫자에서 믿을 만한 값을 만들어요.",legend:"센서 값과 잡음은 예시지만, 합치는 계산은 실제예요.",real:"실제로는",
    init:()=>({step:0,d:100,p:0,got:[],n:5,turn:0,slip:0,a:.95}),
    enter:S=>{ S.p=0; S.got=S.step===1?[100+SIG*NZ[0]]:[]; S.turn=0; },
    acts:{ping:(S,dt)=>{ if(S.p>=1) S.p=0; S.p=Math.min(1,S.p+dt*.9); return S.p<1; },meas:S=>{ if(S.got.length>=10) S.got=[]; S.got.push(100+SIG*NZ[Math.floor(Math.random()*400)]); },roll:(S,dt)=>{ if(S.turn>=3) S.turn=0; S.turn=Math.min(3,S.turn+dt*.75); return S.turn<3; }},
    goals:[["메아리로 거리 재기",0],["잡음과 평균",2],["바퀴로 이동 거리 세기",3],["서로 다른 센서를 합치는 이유",4]],
    hud:S=>[
      ()=>[["거리",S.d+"cm",1],["메아리 시간",(S.d*2/34300*1000).toFixed(2)+"ms",1]],
      ()=>[["잰 횟수",S.got.length+"번",0],["평균",S.got.length?f1(mean(S.got))+"cm":"–",1]],
      ()=>[["모은 개수",S.n+"개",1],["남은 떨림",f1(rms(avg(S.n).slice(10,24).map(v=>v-80)))+"cm",1]],
      ()=>[["바퀴가 센 거리",f0(S.turn*CIRC)+"cm",1],["진짜 거리",f0(S.turn*CIRC*(1-loss(S)))+"cm",S.slip===1]],
      ()=>[["자이로만",f1(err(fuse(1)))+"도 틀림",0],["가속도계만",f1(err(fuse(0)))+"도 틀림",0],["합친 값",f1(err(fuse(S.a)))+"도 틀림",1]]][S.step](),
    steps:[
      {n:"거리 재기",k:"직접 해보기",h:"메아리로 거리를 재요",b:`<p>초음파 센서는 소리를 쏘고 <b>돌아오는 시간</b>을 재요. 소리는 1초에 약 343m를 가고, 갔다가 오니까 반으로 나눠요.</p>`,
       c:S=>ctl(range("벽까지","d",S.d,30,200,5,S.d+"cm","가까이","멀리")+`<div style="height:8px"></div>`+playBtn("ping","소리 쏘기",16))+`<p>${(S.d*2/34300*1000).toFixed(2)}ms × 343m/s ÷ 2 = <b>${S.d}cm</b></p>`,
       scene:S=>{ const x0=-190, gap=60+S.d*1.15, k=pulse(S); return {B:[...cart(x0,0),{id:"wall",x:x0+42+gap,y:-60,z:0,w:22,d:120,h:100,tone:"dark"},...(S.p>0&&S.p<1?[{id:"snd",x:x0+48+k*(gap-12),y:-22,z:18,w:5,d:44,h:26,tone:(S.p<.5?"sun":"acc")+" thin"}]:[])],W:[[[x0+42,66,2],[x0+42+gap,66,2]]],L:[tag("dl",x0+42+gap/2,66,0,S.d+"cm","sun",26)],V:[[130,0,100],[-230,30,0]]}; }},
      {n:"잡음",k:"직접 해보기",h:"같은 거리도 매번 다르게 나와요",b:`<p>100cm 앞의 벽을 여러 번 재 봐요. 온도, 각도, 전기 잡음 때문에 값이 <b>조금씩 흔들려요.</b></p>`,
       c:S=>ctl(act("meas",S.got.length>=10?"처음부터 다시 재기":"한 번 재기"))+`<p>${S.got.length>=5?"하나하나는 틀려도 <b>평균</b>은 100에 가까워요.":S.got.length?"막대의 높이는 100cm에서 벗어난 만큼을 크게 그렸어요.":"여러 번 눌러 보세요."}</p>`,
       scene:S=>{ const x=i=>-220+i*44; return {B:[{id:"flr",x:-230,y:-75,z:-8,w:460,d:110,h:6,tone:"dark"},...S.got.flatMap((v,i)=>{ const t=Math.abs(v-100)<SIG?"acc":"sun"; return [{id:"m"+i,x:x(i),y:-70,z:0,w:36,d:44,h:clamp(70+(v-100)*7,10,150),tone:t,grow:1},{id:"mv"+i,x:x(i),y:-10,z:0,w:38,d:38,h:8,top:f0(v),ts:15}]; }),...(S.got.length?[{id:"avgb",x:-95,y:70,z:0,w:90,d:40,h:32,face:"평균",tone:"dark"},{id:"avgv",x:5,y:70,z:0,w:90,d:40,h:32,face:f1(mean(S.got)),tone:"sun"}]:[])],L:[],V:[[-230,-70,120],[230,35,0],[-100,110,0]]}; }},
      {n:"평균의 값",k:"직접 해보기",h:"많이 모으면 매끈하지만 늦어요",b:`<p>최근 값 여러 개를 평균 내면 떨림이 줄어요. 대신 벽이 다가올 때 <b>뒤늦게 알아채요.</b></p>`,
       c:S=>ctl(range("평균 낼 개수","n",S.n,1,20,1,S.n+"개","빠르게","매끈하게"))+`<p>${S.n<3?"거의 그대로라 많이 떨려요.":S.n>12?"아주 매끈하지만, 거리가 줄어드는 걸 한참 늦게 따라가요.":"떨림과 늦음을 적당히 나눠 가진 값이에요."}</p>`,
       scene:S=>{ const b=board("bd",{h:190}), y=v=>(v-25)/75, ln=(a,t)=>b.line(a.map((v,i)=>[i/(N-1),y(v)]),t); return {B:[b.box],W:[ln(RAW,"mute"),ln(TRUE,""),ln(avg(S.n),"acc")],L:[tag("l1",-160,-139,0,"회색: 잰 값","mute",30),tag("l2",0,-139,0,"점선: 진짜","mute",30),tag("l3",160,-139,0,"굵은 선: 평균","",30)]}; }},
      {n:"바퀴 세기",k:"직접 해보기",h:"바퀴가 돈 만큼 갔다고 봐요",b:`<p>바퀴가 몇 번 돌았는지 세면 이동 거리를 알아요. 지름 6.5cm 바퀴는 한 바퀴에 <b>20.4cm</b>를 가요.</p>`,
       c:S=>ctl(picks("바닥","slip",["거친 바닥","미끄러운 바닥"],S.slip)+`<div style="height:9px"></div>`+playBtn("roll",S.turn>=3?"다시 굴리기":"굴리기",16))+`<p>${S.slip?"바퀴가 헛돌면 센 거리가 진짜보다 길어요. 작은 틀림이 <b>계속 쌓여요.</b>":"구멍 20개 바퀴라면 구멍 하나가 약 1cm예요."}</p>`,
       scene:S=>{ const R=21, g=-200+S.turn*2*Math.PI*R, x=-200+S.turn*2*Math.PI*R*(1-loss(S)), a=-S.turn*2*Math.PI, slid=S.slip&&S.turn>0; return {B:[{id:"road",x:-250,y:-30,z:-10,w:500,d:80,h:8,tone:S.slip?"":"dark"},{id:"wh",x:x-R,y:-12,z:0,w:R*2,d:20,h:R*2,...WHEEL,tone:"dark"},{id:"disc",x:x-15,y:9,z:R-15,w:30,d:5,h:30,axis:"y",p:gearP(10,.2),rot:a,tone:"sun"},{id:"hub",x:x-4,y:15,z:R-4,w:8,d:5,h:8,...WHEEL,tone:"dark"}],W:[[[-200,42,0],[x,42,0]],...(slid?[{p:[[x,42,0],[g,42,0]],tone:"bad",arrow:1}]:[])],L:[tag("wd",slid?(x-200)/2:x,50,0,slid?"진짜 간 거리":"이동 거리","sun",30),...(S.slip&&S.turn>2.5?[tag("gd",g,50,0,"바퀴가 센 자리","bad",30)]:[])],V:[[-250,50,0],[250,50,0],[180,0,100]]}; }},
      {n:"합치기",k:"직접 해보기",h:"약점이 다른 센서를 섞어요",b:`<p>자이로로 셈한 기울기는 매끈하지만 <b>조금씩 밀려나고</b>, 가속도계로 구한 기울기는 안 밀리지만 <b>많이 떨려요.</b> 둘을 섞으면 서로의 약점을 덮어요.</p>`,
       c:S=>ctl(range("자이로를 믿는 정도","a",S.a,0,1,.01,f0(S.a*100)+"%","가속도계만","자이로만"))+`<p>${S.a>.995?"처음은 좋은데 갈수록 위로 밀려나요.":S.a<.6?"밀리지는 않지만 떨림이 심해요.":S.a>.9?"진짜 기울기에 가깝게 따라가요.":"조금 더 오른쪽으로 옮겨 보세요."}</p>`,r:`이 방법을 상보 필터라고 해요. 가속도계는 로봇이 속도를 바꿀 때도 잘못 짚어서, 오래 믿을 때만 써요.`,
       scene:S=>{ const b=board("bd",{h:190}), y=v=>(v+25)/58, ln=(a,t)=>b.line(a.map((v,i)=>[i/(M-1),y(v)]),t); return {B:[b.box],W:[ln(acc,"mute"),ln(Array.from({length:M},(_,i)=>tilt(i+1)),""),ln(fuse(S.a),"acc")],L:[tag("l1",-160,-139,0,"회색: 가속도계","mute",30),tag("l2",0,-139,0,"점선: 진짜","mute",30),tag("l3",160,-139,0,"굵은 선: 합친 값","",30)]}; }}
    ]};
})();

/* ═════════ 3. 목표에 맞추는 법 (PID) ═════════ */
const L3=(()=>{
  const T=8, DT=.01;
  // 수레: 질량 1, 마찰 .6, 모터 힘은 ±12까지. slope는 뒤로 당기는 힘
  const sim=memo((p,i,d,slope,end=T)=>{ let x=0,v=0,s=0; const X=[]; for(let k=0;k<=end/DT;k++){ if(k%4===0) X.push(x); const e=1-x; s=clamp(s+e*DT,-5,5); const u=clamp(p*e+i*s-d*v,-12,12); v+=(u-.6*v-slope)*DT; x+=v*DT; } return X; });
  // 안정은 24초까지 이어서 계산해, 깃발 5cm 안에 들어와 끝까지 머무는 때로 정해요
  const info=S=>{ const X=sim(...G(S)), Y=sim(...G(S),24), over=Math.max(0,Math.max(...X)-1); let st=Y.length-1; while(st>=0&&Math.abs(Y[st]-1)<.05) st--; return {over,off:1-X.at(-1),settle:(st+1)*.04>T?null:(st+1)*.04}; };
  const G=S=>S.step===1?[S.p,0,0,0]:S.step===2?[12,0,S.d,0]:S.step===3?[12,S.i,5,3]:S.step===4?[[12,0,0,3],[12,0,5,3],[12,6,5,3]][S.mode]:[S.p,S.i,S.d,3];
  const X=S=>sim(...G(S)), at=S=>Math.min(X(S).length-1,Math.round(S.t/.04)), pos=S=>S.step===0?S.x0/100:X(S)[at(S)];
  const PX=v=>-130+clamp(v,-.5,1.75)*190;
  function scene(S){ const at0=pos(S), x=PX(at0), slope=S.step>2, L=[], W=[], B=[{id:"track",x:-235,y:20,z:0,w:475,d:80,h:8,tone:"dark"},{id:"flag",x:PX(1)-4,y:26,z:8,w:8,d:8,h:86,tone:"sun"},{id:"cloth",x:PX(1)+4,y:27,z:66,w:44,d:5,h:26,tone:"sun"},{id:"cart",x:x-32,y:42,z:20,w:64,d:40,h:30,tone:"acc"},...[-22,6].map((o,i)=>({id:"w"+i,x:x+o-2,y:83,z:8,w:22,d:8,h:22,...WHEEL,tone:""}))];
    if(slope) W.push({p:[[x-32,62,34],[x-72,62,34]],tone:"bad",arrow:1,over:1});
    if(S.step===0){ W.push([[x,112,2],[PX(1),112,2]]); L.push(tag("er",(x+PX(1))/2,112,0,`오차 ${f0(100-S.x0)}cm`,"sun",28)); }
    else { const b=board("bd",{h:150}), xs=X(S), n=xs.length-1, lo=S.step===5?-.5:0, u=v=>(v-lo)/(1.8-lo), cut=xs.slice(0,at(S)+1); B.push(b.box,b.dot("now",at(S)/n,u(cut.at(-1)))); W.push(b.line([[0,u(1)],[1,u(1)]],"")); if(cut.length>1) W.push(b.line(cut.map((v,i)=>[i/n,u(v)]),"acc")); L.push(tag("g1",-232,-139,10+130*u(1),"목표","sun",0)); if(at0>1.75||at0<-.5) L.push(tag("out",x,62,50,`그림 밖 ${f0(at0*100)}cm`,"bad",-28)); }
    return {B,W,L,V:[[-235,112,0],[240,112,0]]}; }
  const run=S=>playBtn("run",S.t>=T?"달려 보기":"이어서 달리기",16), say=S=>{ const r=info(S); return `<p>넘친 거리 <b>${f0(r.over*100)}cm</b>, 마지막 오차 <b>${f0(r.off*100)}cm</b></p>`; };
  const good=S=>{ const r=info(S); return r.over<.1&&Math.abs(r.off)<.02&&r.settle!==null&&r.settle<3; };
  const hint=S=>{ const r=info(S); return S.i===0&&S.p<=3?"당기는 힘을 못 이겨요. P나 I를 올려 보세요.":r.over>=.1?"많이 넘쳐요. D를 올리거나 I를 줄여 보세요.":S.i===0?"깃발 앞에 멈춰요. I를 올려 보세요.":"아직 모자라요. P나 I를 올려 보세요."; };
  return {id:"pid",title:"목표에 맞추는 법",sub:"깃발까지 1m를 가는 수레를 조절하며 PID를 하나씩 더해요.",legend:"1kg 수레를 실제로 계산했어요. 오차는 m로 넣고, 모터 힘은 12N까지예요.",real:"실제로는",
    init:()=>({step:0,x0:30,p:6,i:4,d:4,mode:0,t:T}),
    enter:S=>{ S.t=T; if(S.step===1) S.p=6; if(S.step===2) S.d=1; if(S.step===3) S.i=0; if(S.step===5){ S.p=4; S.i=1; S.d=0; } },
    changed:S=>{ S.t=T; },
    acts:{run:(S,dt)=>{ if(S.t>=T) S.t=0; S.t=Math.min(T,S.t+dt*1.6); return S.t<T; }},
    goals:[["오차: 목표와 지금의 차이",0],["P: 오차만큼 밀기",1],["D: 미리 브레이크",2],["I: 남은 오차를 쌓아 밀기",3],["세 값을 함께 맞추기",5]],
    hud:S=>S.step===0?[["지금",S.x0+"cm",1],["목표","100cm",0],["오차",100-S.x0+"cm",1]]:(r=>[["지금",f0(pos(S)*100)+"cm",0],["넘침",f0(r.over*100)+"cm",S.step===2],["안정까지",r.settle===null?"8초 넘음":f1(r.settle)+"초",S.step!==2]])(info(S)),
    steps:[
      {n:"오차",k:"직접 해보기",h:"목표까지 얼마나 남았을까요",b:`<p>자동 제어는 <b>오차</b>에서 시작해요. 목표에서 지금 값을 뺀 거예요. 센서로 재고, 모터를 움직이고, 다시 재는 일을 되풀이해요.</p>`,
       c:S=>ctl(range("수레의 자리","x0",S.x0,0,140,5,S.x0+"cm","출발점","깃발 너머"))+`<p>${S.x0>100?"깃발을 지나치면 오차가 마이너스가 돼요. 뒤로 가라는 뜻이에요.":S.x0===100?"오차가 0이에요. 더 밀 필요가 없어요.":"오차가 플러스면 앞으로 밀어요."}</p>`,scene},
      {n:"P",k:"직접 해보기",h:"P: 오차만큼 밀어요",b:`<p>미는 힘 = <b>P × 오차</b>. 멀면 세게, 가까우면 살살 밀어요. 그래도 달려온 속도 때문에 깃발을 지나쳤다 돌아와요.</p>`,
       c:S=>ctl(range("P","p",S.p,1,30,1,S.p,"살살","세게")+`<div style="height:8px"></div>`+run(S))+say(S),scene},
      {n:"D",k:"직접 해보기",h:"D: 빠르면 미리 브레이크",b:`<p>D는 <b>다가가는 속도</b>를 보고 반대로 힘을 줘요. 깃발에 닿기 전에 속도를 줄여서 덜 넘쳐요.</p>`,
       c:S=>ctl(range("D","d",S.d,0,12,.5,S.d,"없음","강하게")+`<div style="height:8px"></div>`+run(S))+say(S)+`<p>${S.d>8?"브레이크가 너무 세면 느릿느릿 다가가요.":S.d<3?"아직 왔다 갔다 해요.":"흔들림이 거의 사라졌어요."}</p>`,scene},
      {n:"I",k:"직접 해보기",h:"I: 남은 오차를 쌓아요",b:`<p>누가 뒤에서 당기면 깃발 조금 앞에서 멈춰요. I는 남은 오차를 <b>시간만큼 쌓아서</b> 점점 더 세게 밀어요.</p>`,
       c:S=>ctl(range("I","i",S.i,0,20,1,S.i,"없음","많이")+`<div style="height:8px"></div>`+run(S))+say(S)+`<p>${S.i===0?"당기는 힘과 비겨서 25cm 앞에 멈춰 있어요.":S.i>12?"너무 많이 쌓여서 크게 넘쳐요.":"남은 오차를 조금씩 없애요."}</p>`,scene},
      {n:"견주기",k:"직접 해보기",h:"하나씩 더하면 이렇게 달라져요",b:`<p>뒤에서 당기는 힘이 있을 때, 세 방법으로 같은 깃발까지 가 봐요. P는 셋 다 12예요.</p>`,
       c:S=>ctl(picks("조절 방법","mode",["P","P+D","P+I+D"],S.mode)+`<div style="height:9px"></div>`+run(S))+say(S)+`<p>${["오래 흔들리면서 깃발 앞쪽에 머물러요.","흔들림은 잡았지만 똑같이 앞에서 멈춰요.","깃발에 딱 맞춰요."][S.mode]}</p>`,scene},
      {n:"직접 맞추기",k:"직접 해보기",h:"세 값을 맞춰 보세요",b:`<p>뒤에서 당기는 힘이 있어요. 넘침 10cm 미만, 3초 안에 깃발 5cm 안에 머물기, 마지막 오차 2cm 미만이 목표예요.</p>`,
       c:S=>ctl(range("P","p",S.p,0,30,1,S.p,"","")+range("I","i",S.i,0,20,1,S.i,"","")+range("D","d",S.d,0,12,.5,S.d,"","")+`<div style="height:6px"></div>`+run(S))+(good(S)?`<p class="ok-msg">성공! 빠르고 정확하게 멈췄어요.</p>`:`<p>${hint(S)}</p>`),scene}
    ]};
})();

/* ═════════ 4. 균형 잡기 (수레 위 막대, 실제 운동 방정식) ═════════ */
const L4=(()=>{
  const g=9.8, M=1, m=.1, DT=.005;
  // th: 똑바로 선 자세에서 기운 각(오른쪽 +), hl: 막대 길이의 절반
  const next=(s,F,hl=.5)=>{ const [x,v,th,w]=s, c=Math.cos(th), sn=Math.sin(th), q=(F+m*hl*w*w*sn)/(M+m), a=(g*sn-c*q)/(hl*(4/3-m*c*c/(M+m))), ax=q-m*hl*a*c/(M+m), v2=v+ax*DT, w2=w+a*DT; return [x+v2*DT,v2,th+w2*DT,w2]; };
  const GAIN=[[0,0,25,0],[0,0,40,9],[2,4,45,10]], force=([x,v,th,w],k)=>clamp(k[0]*x+k[1]*v+k[2]*th+k[3]*w,-15,15);
  const step=(s,k,dt)=>{ let n=Math.max(1,Math.round(dt/DT)); while(n-->0){ if(Math.abs(s[2])>=Math.PI/2) return [s[0],0,Math.sign(s[2])*Math.PI/2,0,s[4]];
    // 레일 끝에 박힌 뒤: 제자리 축에서 막대만 넘어가요
    if(s[4]){ const w=s[3]+g*Math.sin(s[2])/(.5*4/3)*DT; s=[s[0],0,s[2]+w*DT,w,1]; continue; }
    s=next(s,k?force(s,k):0); if(Math.abs(s[0])>=2.2) s=[Math.sign(s[0])*2.2,0,s[2],s[3]+1.5*Math.cos(s[2])*s[1],1]; } return s; };
  const path=memo((deg,mode)=>{ let s=[0,0,deg*RAD,0]; const out=[s]; for(let i=0;i<150;i++){ s=step(s,mode<0?null:GAIN[mode],.04); out.push(s); } return out; });
  const fell=p=>p.findIndex(s=>Math.abs(s[2])>=Math.PI/2);
  // 바닥에 고정된 축에서 1도 → 30도까지 걸리는 시간
  const fallTime=memo(len=>{ let a=RAD,w=0,t=0; while(a<30*RAD){ w+=g*Math.sin(a)/(len/2*4/3)*.001; a+=w*.001; t+=.001; } return t; });
  const robot=(s,{len=130,arrow=0}={})=>{ const x=s[0]*95, z=60, W=[], tx=x+Math.sin(s[2])*len, tz=z+Math.cos(s[2])*len;
    const B=[{id:"track",x:-250,y:-34,z:0,w:500,d:86,h:8,tone:"dark"},{id:"cart",x:x-38,y:-24,z:20,w:76,d:48,h:30,tone:"acc"},...[-30,8].map((o,i)=>({id:"w"+i,x:x+o,y:25,z:8,w:22,d:8,h:22,...WHEEL,tone:""})),rod("pole",[x,z],[tx,tz],{y:34,t:12,width:12,tone:"sun"}),{id:"pin",x:x-9,y:47,z:z-9,w:18,d:6,h:18,...WHEEL,tone:"dark"},{id:"bob",x:tx-11,y:47,z:tz-11,w:22,d:8,h:22,...WHEEL,tone:"bad"}];
    if(Math.abs(arrow)>.3) W.push({p:[[x,66,14],[x+clamp(arrow,-15,15)*7,66,14]],tone:"bad",arrow:1,over:1});
    return {B,W,L:[],V:[[-250,52,0],[250,52,0],[-60,0,76+len],[60,0,76+len]]}; };
  const at=S=>{ const p=S.step===5?path(S.deg,2):S.step===3?path(8,S.mode):path(3,-1); return p[Math.min(p.length-1,Math.round(S.t/.04))]; };
  const poke=(S,w)=>{ S.live=[S.live[0],S.live[1],S.live[2],S.live[3]+w,S.live[4]]; if(cur&&playing?.name!=="live") play("live",16); };
  const withChart=S=>{ const r=robot(at(S),{len:100}), b=board("bd",{y:-200,h:120}), p=S.step===5?path(S.deg,2):path(8,S.mode), n=Math.min(p.length,Math.round(S.t/.04)+1), r90=S.step===5?90:20; r.B.push(b.box); r.W.push(b.line([[0,.5],[1,.5]],"")); if(n>1) r.W.push(b.line(p.slice(0,n).map((s,i)=>[i/150,.5+s[2]/RAD/r90*.5]),"acc")); r.L.push(tag("cl",-240,-189,60,"0도","mute",0)); return r; };
  return {id:"balance",title:"균형 잡기",sub:"가만두면 쓰러지는 막대를 수레가 받쳐 세우게 해요.",legend:"막대와 수레의 운동을 실제로 계산한 모형이에요.",real:"실제로는",
    init:()=>({step:0,t:0,len:1,mode:0,live:[0,0,0,0],deg:15,th:10,f:0}),
    enter:S=>{ S.t=S.step===3||S.step===5?6:0; S.mode=0; S.live=[0,0,0,0]; S.f=0; },
    changed:S=>{ S.t=6; },
    acts:{run:(S,dt)=>{ const end=S.step===0?1.6:6; if(S.t>=end) S.t=0; S.t=Math.min(end,S.t+dt); return S.t<end; },
      // 톡 치면 움직이기 시작하고, 다시 똑바로 서서 잠잠해지면 멈춰요
      live:(S,dt)=>{ S.live=step(S.live,GAIN[2],dt||.016); S.f=force(S.live,GAIN[2]); const [x,v,th,w]=S.live; if(S.live[4]||Math.abs(th)>1.5||Math.abs(x)+Math.abs(v)+Math.abs(th)+Math.abs(w)<.01){ S.live=[0,0,0,0]; S.f=0; return false; } },
      pushR:S=>poke(S,1.1),pushL:S=>poke(S,-1.1)},
    goals:[["불안정하다는 뜻",0],["긴 막대가 더 쉬운 이유",1],["쓰러지는 쪽으로 받치기",2],["각도, 속도, 자리를 함께 보기",3],["되돌릴 수 있는 한계",5]],
    hud:S=>{ if(S.step===1) return [["막대 길이",S.len.toFixed(1)+"m",1],["30도까지",fallTime(S.len).toFixed(2)+"초",1]]; if(S.step===2) return [["기운 각도",S.th+"도",1],["미는 힘",f1(clamp(45*S.th*RAD,-15,15))+"N",1]]; const s=S.step===4?S.live:at(S); return [["기운 각도",f0(s[2]/RAD)+"도",1],["수레 자리",f0(s[0]*100)+"cm",S.step>2]]; },
    steps:[
      {n:"쓰러져요",k:"직접 해보기",h:"조금만 기울어도 더 기울어요",b:`<p>똑바로 선 막대는 <b>불안정</b>해요. 3도만 기울어도 무게의 중심이 받침점 옆으로 벗어나서, 중력이 막대를 점점 빨리 눕혀요.</p>`,
       c:S=>ctl(playBtn("run","손 놓기",16))+`<p>${S.t>0?`${f1(S.t)}초 뒤 <b>${f0(Math.abs(at(S)[2])/RAD)}도</b> 기울었어요.`:"지금은 3도 기울어 있어요."}</p>`,scene:S=>robot(at(S))},
      {n:"막대 길이",k:"직접 해보기",h:"긴 막대가 더 천천히 넘어가요",b:`<p>연필보다 빗자루를 세우기 쉬워요. 길수록 <b>천천히 기울어서</b> 고칠 시간이 생겨요.</p>`,
       c:S=>ctl(range("막대 길이","len",S.len,.2,2,.1,S.len.toFixed(1)+"m","연필","빗자루"))+`<p>1도에서 30도까지 기우는 데 <b>${fallTime(S.len).toFixed(2)}초</b> 걸려요. 길이가 4배면 시간은 2배예요.</p>`,scene:S=>({...robot([0,0,6*RAD,0],{len:40+S.len*70}),V:[[-250,52,0],[250,52,0],[0,0,256]]})},
      {n:"받치기",k:"직접 해보기",h:"기우는 쪽으로 달려가요",b:`<p>손바닥 위 막대를 세울 때처럼, 막대가 오른쪽으로 기울면 <b>오른쪽으로</b> 밀어야 밑이 다시 막대 아래로 들어가요.</p>`,
       c:S=>ctl(range("기운 각도","th",S.th,-20,20,1,S.th+"도","왼쪽","오른쪽"))+`<p>${S.th===0?"똑바르면 밀지 않아요.":`힘 = 45 × ${(S.th*RAD).toFixed(4)} = <b>${f1(45*S.th*RAD)}N</b>, ${S.th>0?"오른쪽":"왼쪽"}으로 밀어요. 각도는 라디안으로 바꿔 곱해요.${Math.abs(45*S.th*RAD)>15?" 모터는 15N까지만 낼 수 있어요.":""}`}</p>`,scene:S=>robot([0,0,S.th*RAD,0],{arrow:45*S.th*RAD})},
      {n:"무엇을 볼까",k:"직접 해보기",h:"각도만 봐서는 모자라요",b:`<p>무엇을 보고 미느냐에 따라 결과가 달라요. 뒤쪽 판은 시간에 따른 막대 각도예요.</p>`,
       c:S=>{ const e=path(8,S.mode).at(-1); return ctl(picks("보는 것","mode",["각도","+기우는 속도","+수레"],S.mode)+`<div style="height:9px"></div>`+playBtn("run","움직여 보기",16))+`<p>${["바로 서지 못하고 계속 흔들려요.","기우는 속도까지 보면 막대는 서지만, 수레가 흘러가다 레일 끝에 부딪혀요.","수레의 자리와 속도까지 보면 막대도 서고 수레도 돌아와요."][S.mode]}</p><p>6초 뒤: 각도 <b>${f1(e[2]/RAD)}도</b>, 수레 <b>${f0(e[0]*100)}cm</b></p>`; },scene:withChart},
      {n:"밀어 보기",k:"직접 해보기",h:"톡 밀어도 다시 서요",b:`<p>모터가 쉬지 않고 재고 밀어요. 막대를 톡 치면 수레가 잽싸게 따라가 받쳐요. 움직이는 중에 또 쳐 보세요.</p>`,
       c:()=>ctl(act("pushL","← 왼쪽으로 톡")+act("pushR","오른쪽으로 톡 →"))+`<p>화살표는 지금 모터가 미는 힘이에요. 레일 끝에 닿으면 처음으로 돌아가요.</p>`,r:`두 바퀴로 서는 탈것과 똑바로 내려앉는 로켓도 같은 원리예요.`,scene:S=>robot(S.live,{arrow:S.f})},
      {n:"한계",k:"직접 해보기",h:"너무 기울면 못 돌아와요",b:`<p>모터 힘은 15N까지이고 레일은 양쪽으로 2.2m예요. 처음 기울기가 크면 온 힘을 다해도 늦어요.</p>`,
       c:S=>{ const p=path(S.deg,2), f=fell(p), e=p.findIndex(s=>s[4]); return ctl(range("처음 기울기","deg",S.deg,0,60,1,S.deg+"도","똑바로","많이")+`<div style="height:8px"></div>`+playBtn("run","손 놓기",16))+`<p>${f<0?"다시 똑바로 섰어요.":`${e>=0&&e<f?"수레가 레일 끝에 부딪혀서 ":""}<b>${f1(f*.04)}초</b> 만에 쓰러졌어요.`}</p>`; },scene:withChart}
    ]};
})();

/* ═════════ 5. 스스로 길 찾기 ═════════ */
const L5=(()=>{
  const W=9,H=7,G=46,O=[-W*G/2,-H*G/2], id=(c,r)=>r*W+c, cr=i=>[i%W,Math.floor(i/W)];
  const MAP=["...#.....",".#.#.##..",".#...#...",".###.#.#.","...#...#.",".#...###.",".#.#....."].join(""), wall=i=>MAP[i]==="#", START=id(0,0), END=id(8,6);
  const ROOM=[".........","....#....","....#....","....#....",".........",".........","........."].join(""), EXIT=id(8,0);
  const near=i=>{ const [c,r]=cr(i); return [[1,0],[0,1],[-1,0],[0,-1]].map(([a,b])=>[c+a,r+b]).filter(([a,b])=>a>=0&&b>=0&&a<W&&b<H).map(([a,b])=>id(a,b)); };
  const bfs=(s,goal,free)=>{ const from=new Map([[s,-1]]), q=[s]; for(const i of q){ if(goal(i)){ const p=[i]; while(from.get(p[0])>=0) p.unshift(from.get(p[0])); return p; } for(const n of near(i)) if(!from.has(n)&&free(n)){ from.set(n,i); q.push(n); } } return null; };
  // 벽 바로 옆 칸(대각선 포함)
  const fat=i=>{ const [c,r]=cr(i); for(let a=-1;a<=1;a++) for(let b=-1;b<=1;b++) if(c+a>=0&&c+a<W&&r+b>=0&&r+b<H&&ROOM[id(c+a,r+b)]==="#") return true; return false; };
  const roomPath=S=>bfs(START,i=>i===EXIT,i=>ROOM[i]!=="#"&&!(S.size&&fat(i)));
  // 보이는 칸: 벽에 막히지 않고 2.6칸 안
  const sees=(i,j)=>{ const [a,b]=cr(i),[c,d]=cr(j), L=Math.hypot(c-a,d-b); if(L>2.6) return false; for(let k=.2;k<L-.5;k+=.2) if(wall(id(Math.round(a+(c-a)*k/L),Math.round(b+(d-b)*k/L)))) return false; return true; };
  const look=(known,i)=>known.map((v,j)=>v||sees(i,j)?1:0);
  const fresh=S=>{ S.at=START; S.known=look(Array(W*H).fill(0),START); S.walk=[START]; S.re=0; S.done=0; };
  // 아는 칸의 벽만 피해서 목적지로 / 아는 빈칸 중 모르는 곳과 맞닿은 가장 가까운 칸으로
  const toGoal=S=>bfs(S.at,i=>i===END,i=>!(S.known[i]&&wall(i)));
  const toEdge=S=>bfs(S.at,i=>S.known[i]&&!wall(i)&&near(i).some(n=>!S.known[n]),i=>S.known[i]&&!wall(i));
  const tile=(i,o)=>{ const [c,r]=cr(i); return {id:"t"+i,x:O[0]+c*G,y:O[1]+r*G,z:0,w:G-4,d:G-4,h:6,...o}; };
  const bot=(i,big)=>{ const [c,r]=cr(i), R=big?28:14, x=O[0]+c*G+(G-4)/2, y=O[1]+r*G+(G-4)/2; return [{id:"bot",x:x-R,y:y-R,z:10,w:R*2,d:R*2,h:20,...CYL,tone:"sun"},{id:"hat",x:x-6,y:y-6,z:30,w:12,d:12,h:10,...CYL,tone:"dark"}]; };
  const grid=f=>Array.from({length:W*H},(_,i)=>tile(i,f(i))), WALL={h:30,tone:"dark"};
  // 복도에서 내 자리 찾기: 문이 있는 칸
  const DOOR=[0,1,0,0,1,1,0,0,0,1], norm=b=>{ const s=b.reduce((a,c)=>a+c,0); return b.map(v=>v/s); };
  const sense=S=>{ const z=DOOR[S.me]; S.bel=norm(S.bel.map((p,i)=>p*(DOOR[i]===z?.9:.1))); S.msg=z?"문이 보여요. 문이 있는 칸의 막대가 높아졌어요.":"벽만 보여요. 문이 없는 칸의 막대가 높아졌어요."; };
  const walk=S=>{ S.me=(S.me+1)%10; S.bel=S.bel.map((_,i)=>.8*S.bel[(i+9)%10]+.1*S.bel[i]+.1*S.bel[(i+8)%10]); S.msg="한 칸 갔어요. 막대도 한 칸 옮겨 가고 조금 흐려졌어요."; };
  const goalPath=S=>bfs(START,i=>i===S.to,i=>!wall(i));
  return {id:"path",title:"스스로 길 찾기",sub:"로봇이 지도를 만들고, 길을 정하고, 막히면 다시 생각해요.",legend:"작은 격자 지도에서 실제로 계산한 길이에요.",real:"실제로는",
    init:()=>{ const S={step:0,size:0,goal_:END,get to(){ return this.goal_; },set to(i){ this.goal_=i; this.k=0; },k:0,me:2,bel:Array(10).fill(.1),msg:""}; fresh(S); return S; },
    enter:S=>{ fresh(S); S.k=0; S.to=END; S.me=3; S.bel=Array(10).fill(.1); S.msg="지금은 어디인지 전혀 몰라요. 막대가 모두 같아요."; },
    changed:S=>{ S.k=0; },
    acts:{drive:S=>{ const n=goalPath(S).length-1; S.k=S.k>=n?0:S.k+1; return S.k<n; },
      explore:S=>{ if(S.done) fresh(S); const p=toEdge(S); if(!p){ S.done=1; return false; } S.at=p[Math.min(1,p.length-1)]; S.walk.push(S.at); S.known=look(S.known,S.at); S.done=toEdge(S)?0:1; return !S.done; },
      go:S=>{ if(S.at===END) fresh(S); const p=toGoal(S); S.at=p[1]; S.walk.push(S.at); S.known=look(S.known,S.at); if(p.some(i=>S.known[i]&&wall(i))) S.re++; return S.at!==END; },
      look:sense,walk},
    goals:[["공간을 칸으로 나누기",0],["내 몸집만큼 벽을 두껍게",1],["모르는 곳을 지도로 채우기",3],["막히면 길을 다시 짜기",4],["내 위치를 확률로 좁히기",5]],
    hud:S=>[
      ()=>[["칸",`${W} × ${H}`,1],["막힌 칸",[...MAP].filter(c=>c==="#").length+"개",0]],
      ()=>[["로봇",S.size?"큰 로봇":"작은 로봇",1],["길",roomPath(S).length-1+"칸",1]],
      ()=>[["길",goalPath(S).length-1+"칸",1],["지나온 칸",S.k+"칸",0]],
      ()=>[["움직인 횟수",S.walk.length-1+"번",0],["알아낸 칸",`${S.known.filter(Boolean).length} / ${W*H}`,1]],
      ()=>[["움직인 횟수",S.walk.length-1+"번",0],["길을 바꾼 횟수",S.re+"번",1]],
      ()=>[["가장 그럴듯한 칸",Math.max(...S.bel)>.11?(t=>t.length>3?t.length+"칸이 똑같아요":t.join(", ")+"번")(S.bel.flatMap((p,i)=>p>Math.max(...S.bel)-1e-9?[i+1]:[])):"몰라요",1],["칸마다 확률",pct(Math.max(...S.bel)),1]]][S.step](),
    steps:[
      {n:"칸으로 나누기",k:"개념",h:"방을 칸으로 나눠 봐요",b:`<p>로봇에게 방은 너무 복잡해요. 그래서 바닥을 칸으로 나누고, 칸마다 <b>비었는지 막혔는지</b>만 적어요. 이게 로봇의 지도예요.</p>`,
       scene:()=>({B:[...grid(i=>wall(i)?WALL:{}),...bot(START)],L:[]})},
      {n:"몸집 생각하기",k:"직접 해보기",h:"벽에서 몸집만큼 떨어져요",b:`<p>로봇을 점 하나로 보면 계산이 쉬워요. 대신 벽을 <b>로봇 몸집만큼 두껍게</b> 칠해요. 노란 칸은 큰 로봇이 갈 수 없는 칸이에요.</p>`,
       c:S=>ctl(picks("로봇","size",["작은 로봇","큰 로봇"],S.size))+`<p>${S.size?"위쪽 틈이 좁아서 아래로 돌아가요.":"위쪽 좁은 틈으로 바로 지나가요."}</p>`,
       scene:S=>{ const p=roomPath(S); return {B:[...grid(i=>ROOM[i]==="#"?WALL:S.size&&fat(i)?{tone:"sun"}:i===EXIT?{tone:"bad",h:9}:p.includes(i)?{tone:"acc",h:9}:{}),...bot(START,S.size)],L:[]}; }},
      {n:"길 따라가기",k:"직접 해보기",h:"목적지를 누르면 길이 나와요",b:`<p>빈 칸을 눌러 목적지를 정하면 <b>가장 적은 칸</b>을 지나는 길을 찾아요. 로봇은 그 길을 한 칸씩 따라가요.</p>`,
       c:()=>ctl(playBtn("drive","길 따라가기",380))+`<p>색칠한 칸이 정해진 길이에요.</p>`,
       scene:S=>{ const p=goalPath(S); return {B:[...grid(i=>wall(i)?WALL:{tone:i===S.to?"bad":p.includes(i)?"acc":"",h:p.includes(i)?9:6,hit:i===START?null:["to",i]}),...bot(p[Math.min(S.k,p.length-1)])],L:[]}; }},
      {n:"지도 만들기",k:"직접 해보기",h:"모르는 곳으로 가 봐요",b:`<p>처음 간 집에는 지도가 없어요. 로봇은 두 칸쯤 둘러보고, <b>아는 곳과 모르는 곳의 경계</b> 중 가장 가까운 데로 가요.</p>`,
       c:S=>ctl(playBtn("explore",S.done?"처음부터 다시":"둘러보기",420))+`<p>${S.done?"갈 수 있는 곳을 모두 둘러봤어요.":"점선 칸은 아직 모르는 곳이에요."}</p>`,r:`지도를 그리는 로봇 청소기도 벽까지의 거리를 재며 다녀요.`,
       scene:S=>({B:[...grid(i=>!S.known[i]?{tone:"ghost thin",h:3}:wall(i)?WALL:{tone:S.walk.includes(i)?"acc":""}),...bot(S.at)],L:[]})},
      {n:"길 다시 짜기",k:"직접 해보기",h:"막히면 길을 다시 짜요",b:`<p>모르는 칸은 일단 <b>비었다고 믿고</b> 출발해요. 가다가 벽이 보이면 그 자리에서 길을 다시 계산해요.</p>`,
       c:S=>ctl(playBtn("go",S.at===END?"처음부터 다시":"출발",420))+`<p>${S.at===END?`도착! 가는 동안 길을 <b>${S.re}번</b> 바꿨어요.`:S.re?`벽을 만나서 지금까지 <b>${S.re}번</b> 길을 바꿨어요.`:"노란 칸이 지금 믿고 있는 길이에요."}</p>`,
       scene:S=>{ const p=S.at===END?[]:toGoal(S); return {B:[...grid(i=>S.known[i]&&wall(i)?WALL:i===END?{tone:"bad",h:9}:p.includes(i)?{tone:"sun",h:9}:!S.known[i]?{tone:"ghost thin",h:3}:{tone:S.walk.includes(i)?"acc":""}),...bot(S.at)],L:[]}; }},
      {n:"여기가 어디지",k:"직접 해보기",h:"내 자리를 확률로 좁혀요",b:`<p>복도 10칸 중 어디인지 몰라요. <b>문이 보이는지</b> 살피고 한 칸 가기를 되풀이하면, 맞을 만한 칸으로 막대가 모여요.</p>`,
       c:S=>ctl(act("look","둘러보기")+act("walk","한 칸 가기",1))+`<p>${S.msg}</p><p>센서가 열 번에 한 번 틀리고 바퀴도 가끔 헛돈다고 보고 계산해요.</p>`,
       scene:S=>{ const x=i=>-230+i*46, top=Math.max(...S.bel); return {B:[...DOOR.map((d,i)=>({id:"wl"+i,x:x(i),y:-90,z:0,w:44,d:12,h:80,tone:d?"sun":""})),...DOOR.map((_,i)=>({id:"fl"+i,x:x(i),y:-70,z:0,w:42,d:44,h:6})),...S.bel.map((p,i)=>({id:"be"+i,x:x(i),y:60,z:0,w:42,d:40,h:6+p*100,top:String(i+1),ts:17,tone:p>top-1e-9&&p>.11?"acc":"",grow:1})),{id:"bot",x:x(S.me)+7,y:-62,z:7,w:28,d:28,h:20,...CYL,tone:"bad"},{id:"hat",x:x(S.me)+15,y:-54,z:27,w:12,d:12,h:10,...CYL,tone:"dark"}],L:[tag("dr",x(1)+22,-78,80,"문","sun",-20),tag("pb",x(1),104,0,"여기 있을 확률","mute",48)],V:[[0,60,106],[-230,60,106]]}; }}
    ]};
})();

startApp("robot",[L1,L2,L3,L4,L5]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
