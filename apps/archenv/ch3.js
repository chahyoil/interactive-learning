"use strict";
/* ═════════ 3장 공기와 소리 ═════════ */

/* ───────── 새 부품 ───────── */
// 앞이 트인 방. wl·wr·wr2·far: 창(0 닫힘~1 열림), door: 문, carpet·curt·board: 흡음 재료, folk: 사람 수, fog: 공기 탁한 정도(0~1)
ART.archenv3Room=(w,d,h,o)=>{
  const glass="#9fd0f4", out="#2f4a6b", frame='class="k"';
  let s=cube(0,0,0,w,d,6,MAT.steel);
  if(o.carpet) s+=onT(w*.12,d*.14,w*.76,d*.72,6,"#a58bd6");
  s+=cube(0,0,6,w,8,h-6,MAT.white)+cube(0,8,6,8,d-8,h-6,MAT.white);
  const left=(k,X)=>{ const y=d*.36, dw=d*.36; let t=onR(y,36,dw,56,X,glass,frame); if(k>0) t+=onR(y,36,dw*k,56,X,out,frame); return t+line([[X,y+dw/2,36],[X,y+dw/2,92]],"#fff",2); };
  const back=(k,x,dw)=>{ let t=onF(x,36,dw,56,8,glass,frame); if(k>0) t+=onF(x,36,dw*k,56,8,out,frame); return t+line([[x+dw/2,8,36],[x+dw/2,8,92]],"#fff",2); };
  if(o.wl!==undefined) s+=left(o.wl,8);
  if(o.wr!==undefined) s+=back(o.wr,w*.14,w*.3);
  if(o.wr2!==undefined) s+=back(o.wr2,w*.6,w*.26);
  if(o.door!==undefined){ const x=w*.68, dw=w*.2; s+=onF(x,6,dw,90,8,o.door?out:"#b9875a",frame); if(o.door) s+=cube(x+dw-5,8,6,5,dw,88,MAT.card); }
  if(o.board) for(let i=0;i<4;i++) s+=onF(w*(.06+i*.23),98,w*.19,h-104,8,"#f2bd55",frame);
  if(o.curt) for(let i=0;i<7;i++){ s+=onR(d*.08+i*d*.035,10,d*.028,90,9,i%2?"#c0566a":"#a8435a"); s+=onF(w*.48+i*w*.022,10,w*.018,90,9,i%2?"#c0566a":"#a8435a"); }
  const n=o.folk||0; if(n){ const c=Math.min(n,Math.max(2,Math.ceil(Math.sqrt(n*1.4)))), r=Math.ceil(n/c), tall=n>12?30:46, cols=["acc","sun","violet","green"], L=[];
    for(let i=0;i<n;i++) L.push([w*.22+((i%c)+.5)*w*.68/c,d*.2+(Math.floor(i/c)+.5)*d*.7/r,i]);
    L.sort((a,b)=>a[0]+a[1]-b[0]-b[1]).forEach(([x,y,i])=>s+=man(x,y,6,tall,cols[i%4])); }
  if(o.fog>0){ const r=rng(11), k=Math.round(Math.min(1,o.fog)*46); for(let i=0;i<k;i++){ const x=18+r()*(w-30), y=18+r()*(d-30), z=14+r()*(h-30), [a,b]=P(x,y,z); s+=`<circle class="n" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${(4+r()*5).toFixed(1)}" style="fill:#c9862f;opacity:.42"/>`; } }
  if(o.far!==undefined){ const y=d*.36, dw=d*.36; s+=onR(y,36,dw,56,w-3,o.far>0?"rgba(47,74,107,.18)":"rgba(120,190,240,.55)",frame)+line([[w-3,y,6],[w-3,y,36]],"#93a3b6",4)+line([[w-3,y+dw,6],[w-3,y+dw,36]],"#93a3b6",4); }
  return s;
};
SIZE.archenv3Room=[260,210,124];

// 건물 단면. floors 층, low·high 아래위 창, npl 중성대 높이(0~1), mark 표시할 층, warm 안쪽 색
ART.archenv3Tall=(w,d,h,o)=>{
  let s=cube(0,0,0,w,d,h,MAT.white)+onF(4,4,w-8,h-8,d,o.warm||"#fde3b8")+cube(-6,-6,h,w+12,d+12,7,MAT.navy);
  const n=o.floors||1, g=(h-8)/n;
  if(n>1){ for(let i=0;i<n;i++){ if(i+1===o.mark) s+=onF(4,4+i*g,w-8,g,d,"var(--sun)"); for(let k=0;k<4;k++) s+=onF(w*(.1+k*.22),4+i*g+g*.22,w*.14,g*.56,d,"#7f91a8"); s+=line([[4,d,4+i*g],[w-4,d,4+i*g]],"#93a3b6",1); } }
  const hole=(x,z,open)=>{ s+=onF(x,z,w*.22,22,d,open?"#2f4a6b":"#9fd0f4",'class="k"'); if(!open) s+=line([[x+w*.11,d,z],[x+w*.11,d,z+22]],"#fff",2); };
  if(o.low!==undefined) hole(w*.12,8,o.low);
  if(o.high!==undefined) hole(w*.66,h-32,o.high);
  if(o.npl!==undefined) s+=line([[0,d,h*o.npl],[w,d,h*o.npl]],"var(--bad)",3,'stroke-dasharray="7 6"');
  return s;
};
SIZE.archenv3Tall=[170,60,180];

// 소리를 막는 벽(y 방향으로 선 벽). gap 빈틈 크기, extra 띄워 덧댄 한 겹. flat: 바닥 단면(1 맨바닥, 2 매트, 3 뜬 바닥)
ART.archenv3Wall=(w,d,h,o)=>{
  if(o.flat){ let s=cube(0,0,0,w,d,26,MAT.steel), top=26;
    if(o.flat===2){ s+=cube(8,8,top,w-16,d-16,9,MAT.violet); top+=9; }
    if(o.flat===3){ for(let i=0;i<6;i++) s+=cube(6+i*(w-30)/5,d-20,top,18,18,11,MAT.sun); s+=cube(0,0,top,w,d-22,11,MAT.sun)+cube(0,0,top+11,w,d,18,MAT.card); top+=29; }
    return s+man(w*.5,d*.45,top+(o.jump?16:0),54,"acc"); }
  const t=o.thick||24, m=MAT[o.m||"steel"]; let s=cube(0,0,0,t,d,h,m);
  for(let z=20;z<h;z+=20) s+=line([[t,0,z],[t,d,z]],"rgba(40,60,90,.28)",1);
  if(o.gap>0) s+=onR(d*.5-o.gap/2,0,o.gap,h*.82,t,"#101a30");
  if(o.extra) s+=cube(t+18,0,0,10,d,h,MAT.card);
  return s;
};
SIZE.archenv3Wall=[60,200,120];

/* ───────── 레슨 다섯 개. 도우미는 이 안에 숨겨요 ───────── */
const [AIRCHANGE,STACKVENT,CROSSVENT,REVERB,SOUNDINS]=(()=>{
const LAB=(id,x,y,z,text,tone="mute",dy=0)=>({id,x,y,z,text,tone,dy});
const room=(o,cx=0,cy=0)=>part("archenv3Room","room",cx,cy,o);
// 방 앞쪽 바닥 아래에 붙이는 이름표
const foot=(b,text,tone="mute")=>LAB("ft",b.x+b.w,b.y+b.d,0,text,tone,26);
const blow=(p,tone="acc",dur=1.6,n=3)=>({p,tone,arrow:1,over:1,flow:go2(dur,tone==="bad"?"bad":"sun",n)});
// 방의 왼쪽 창, 맞은편 창, 뒤쪽 창을 지나는 높이와 자리
const winL=b=>[b.x+8,b.y+b.d*.54,62], winF=b=>[b.x+b.w,b.y+b.d*.54,62], winB=b=>[b.x+b.w*.29,b.y+8,62];
const shift=([x,y,z],dx=0,dy=0,dz=0)=>[x+dx,y+dy,z+dz];
// 마주 보는 창을 지나는 바람. rev면 반대로
const through=(b,rev,tone,dur)=>{ const p=[shift(winL(b),-100),winL(b),winF(b),shift(winF(b),100)]; return blow(rev?p.reverse():p,tone,dur,4); };
// 창 하나에서 들락날락하는 약한 바람
const puff=b=>[blow([shift(winL(b),-80,-16),shift(winL(b),34,-16)],"mute",3.4,1),blow([shift(winL(b),34,18,-16),shift(winL(b),-80,18,-16)],"mute",3.4,1)];
const tall=(o={})=>part("archenv3Tall","tw",0,0,o);
// 건물 앞면의 낮은 창과 높은 창을 지나는 흐름. up이면 아래로 들어와 위로 나가요
const chimney=(b,up,q)=>{ const x1=b.x+b.w*.23, x2=b.x+b.w*.77, Y=b.y+b.d, lo=19, hi=b.h-21, dur=Math.max(.7,3.4-q/300); const inLow=[[x1,Y+90,lo],[x1,Y,lo]], outHi=[[x2,Y,hi],[x2,Y+90,hi]]; return up?[blow(inLow,"acc",dur),blow(outHi,"bad",dur)]:[blow([...inLow].reverse(),"acc",dur),blow([...outHi].reverse(),"bad",dur)]; };

/* ───────── 1. 환기 횟수 ───────── */
const AIRCHANGE=(()=>{
  const OUT=420, VOL=[20,30,60], VN=["작은 방 20m³","침실 30m³","거실 60m³"], GEN=[.012,.018,.05], GN=["자요","앉아 있어요","몸을 움직여요"];
  const WIN=[.3,2,6,15], WN=["닫기","조금 열기","활짝 열기","맞바람"], TG=[800,1000,1500];
  // 처음 c0, t시간 뒤의 농도(ppm). q는 시간당 들어오는 공기(m³)
  const co2=(t,n,g,q,v,c0=OUT)=>{ const end=OUT+n*g/q*1e6; return end+(c0-end)*Math.exp(-q/v*t); };
  const fog=c=>(c-500)/3000, mood=c=>c<=1000?"ok":c<=2000?"sun":"bad";
  const inout=(b,q)=>q<=0?[]:[blow([shift(winL(b),-100),winL(b),shift(winL(b),90)],"acc",Math.max(.8,4-q/45),3),blow([shift(winB(b),0,90),winB(b),shift(winB(b),0,-90)],"bad",Math.max(.8,4-q/45),2)];
  const V0=[[-240,0,0],[0,-200,0],[200,60,0]];
  return {id:"air-change",title:"방 공기는 얼마나 바뀌나",sub:"들어오는 공기와 사람 수로 방 안 공기를 계산해요.",legend:SIM,key:"환기 횟수 ACH 이산화탄소 ppm 필요 환기량",
    init:()=>({step:0,q:30,v:1,n:2,a:1,h:0,win:0,m:0,cls:20,tg:1,fan:60,big:0}), enter:S=>{ S.m=0; }, changed:(S,k)=>{ if(k==="win") S.m=0; },
    acts:{air:S=>{ if(S.m>=30) return false; S.m++; if(S.m>=30) return false; }, back:S=>{ S.m=0; }},
    goals:[["환기 횟수 계산하기",0],["사람이 내는 이산화탄소",1],["닫힌 방에 쌓이는 농도",2],["창을 열고 걸리는 시간",3],["필요한 환기량 구하기",5]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["들어오는 공기",`시간당 ${S.q}m³`,0],["환기 횟수",num1(S.q/VOL[S.v])+"회",1]];
      if(s===1) return [["1시간에 내쉰 양",num(S.n*GEN[S.a]*1000)+"L",0],["닫힌 방의 농도",`시간당 +${num(S.n*GEN[S.a]/30*1e6)}ppm`,1]];
      if(s===2) return [["지난 시간",S.h+"시간",0],["이산화탄소",num(co2(S.h,S.n,.012,9,30))+"ppm",1]];
      if(s===3) return [["창을 연 뒤",S.m+"분",0],["이산화탄소",num(co2(S.m/60,2,.018,WIN[S.win]*30,30,2500))+"ppm",1]];
      if(s===4) return [["예시 기준","1,000ppm",1]];
      if(s===5) return [["필요한 공기",`시간당 ${num(S.cls*.018/(TG[S.tg]-OUT)*1e6)}m³`,1],["교실 200m³이면",num1(Math.round(S.cls*.018/(TG[S.tg]-OUT)*1e6/20)/10)+"회",0]];
      return [["마지막에 닿는 농도",num(OUT+2*.018/S.fan*1e6)+"ppm",1],["4시간 뒤",num(co2(4,2,.018,S.fan,VOL[S.big+1]))+"ppm",0]]; },
    steps:[
      {n:"바뀌는 횟수",k:"직접 해보기",h:"방 공기는 몇 번 바뀔까요?",
       b:`<p>1시간 동안 방 부피의 몇 배만큼 새 공기가 들어오는지가 <b>환기 횟수</b>(ACH)예요.</p>`,
       c:S=>{ const a=S.q/VOL[S.v]; return ctl(range("시간당 들어오는 공기","q",S.q,0,180,10,S.q+"m³","없음","많이")+picks("방 크기","v",VN,S.v))+`<p>${S.q} ÷ ${VOL[S.v]} = <b>${num1(a)}회</b>. ${!S.q?"새 공기가 들어오지 않아요.":a<1?"한 시간에 방 하나만큼도 안 들어와요.":"방 부피만큼의 공기가 한 번 넘게 들어와요."}</p>`; },
       scene:S=>{ const k=[.78,1,1.3][S.v], b=room({w:Math.round(260*k),d:Math.round(210*k),wl:S.q?Math.min(1,S.q/120):0,wr:S.q?Math.min(1,S.q/120):0}); return {B:[b],W:inout(b,S.q),L:[foot(b,`${VOL[S.v]}m³ 방`),LAB("in",-200,40,62,S.q?"새 공기":"창이 닫혔어요",S.q?"":"bad",-34)],V:[...V0,[220,120,0]]}; }},
      {n:"내쉬는 숨",k:"직접 해보기",h:"사람은 이산화탄소를 내놔요",legend:"한 사람이 내는 양은 예시예요. 몸집과 활동에 따라 달라요.",
       b:`<p>숨을 내쉬면 <b>이산화탄소</b>가 나와서, 환기가 모자란지 보는 눈금이 돼요. 단위 <b>ppm</b>은 백만분의 몇이에요.</p>`,
       c:S=>ctl(range("방에 있는 사람","n",S.n,1,6,1,S.n+"명","1명","6명")+picks("무엇을 하나요?","a",GN,S.a))+`<p>한 사람이 1시간에 약 <b>${num(GEN[S.a]*1000)}L</b>를 내요. 30m³ 방이 꽉 닫혔다면 1시간에 <b>${num(S.n*GEN[S.a]/30*1e6)}ppm</b>씩 올라요.</p>`,
       scene:S=>{ const b=room({folk:S.n,wl:0,wr:0,fog:S.n*GEN[S.a]/.2},-70), t=part("bar","tank",220,0,{w:60,d:60,h:8+S.n*GEN[S.a]*500,m:"sun",grow:1}); return {B:[b,t],L:[foot(b,`${S.n}명이 ${["자는 중","앉아 있는 중","움직이는 중"][S.a]}`),above(t,`1시간 ${num(S.n*GEN[S.a]*1000)}L`,{tone:"sun"})],V:[[220,0,170],[-200,0,0]]}; }},
      {n:"밤새 닫기",k:"직접 해보기",h:"닫힌 침실에 차곡차곡 쌓여요",legend:"30m³ 침실, 틈으로 시간당 0.3회 바뀐다고 본 계산이에요.",
       b:`<p>문과 창을 닫고 자요. 틈으로 새는 공기는 조금뿐이에요. 시간을 밀어 보세요.</p>`,
       c:S=>{ const c=co2(S.h,S.n,.012,9,30); return ctl(range("자는 사람","n",S.n,1,4,1,S.n+"명","1명","4명")+range("잠든 지","h",S.h,0,8,1,S.h+"시간","0시간","8시간"))+`<p>${!S.h?"막 누웠어요. 바깥 공기와 같은 420ppm에서 시작해요.":`<b>${num(c)}ppm</b>이에요. ${c>2000?"예시 기준 1,000ppm의 두 배를 넘었어요.":c>1000?"예시 기준 1,000ppm을 넘었어요.":"아직 예시 기준 아래예요."}`}</p>`; },
       scene:S=>{ const c=co2(S.h,S.n,.012,9,30), b=room({folk:S.n,wl:0,wr:0,fog:fog(c)},-90), B=chart(seq(9,i=>co2(i,S.n,.012,9,30)),{x:110,y:90,sp:27,w:21,d:40,unit:.04,id:"nt",tone:i=>i===S.h?"sun":co2(i,S.n,.012,9,30)>1000?"bad":"acc"}); return {B:[b,...B],L:[foot(b,`${num(c)}ppm`,mood(c)),above(B[S.h],`${S.h}시간`,{tone:"sun"})],V:[[320,90,190],[-220,0,0]]}; }},
      {n:"창 열기",k:"직접 해보기",h:"창을 열면 얼마나 빨리 내려갈까",legend:"2명이 있는 30m³ 방이에요. 창마다 환기 횟수는 예시예요.",
       b:`<p>2,500ppm까지 오른 방이에요. 창을 고르고 시간을 흘려 <b>1,000ppm</b>까지 가 보세요.</p>`,
       c:S=>{ const q=WIN[S.win]*30, end=OUT+2*.018/q*1e6, t=end<1000?Math.ceil(Math.log((2500-end)/(1000-end))/(q/30)*60):0; return ctl(picks("창","win",WN,S.win)+playBtn("air","30분 보기",150)+act("back","처음부터",1))+`<p>시간당 ${WIN[S.win]}회. ${end>2500?"오히려 더 올라가요.":!t?"사람이 계속 내쉬어서 <b>1,000ppm 아래로는 못 가요.</b>":`약 <b>${t}분</b>이면 1,000ppm까지 내려와요.`}</p>`; },
       scene:S=>{ const c=co2(S.m/60,2,.018,WIN[S.win]*30,30,2500), k=[0,.25,.85,1][S.win], b=room({folk:2,wl:k,far:S.win===3?1:0,fog:fog(c)}); const W=S.win===0?[]:S.win===3?[through(b,0,"acc",1)]:[blow([shift(winL(b),-100),winL(b),shift(winL(b),110)],"acc",S.win===1?2.6:1.3,S.win+1)]; return {B:[b],W,L:[foot(b,`${num(c)}ppm`,mood(c))],V:[...V0,[240,40,0]]}; }},
      {n:"1,000ppm",k:"개념",h:"왜 1,000ppm 안팎을 볼까요?",legend:"막대 값은 예시예요. 기준은 나라와 시설마다 달라요.",
       b:`<p>1,000ppm 안팎은 <b>새 공기가 모자라지 않은지</b> 보는 눈금으로 많이 써요. 넘었다고 바로 위험하다는 뜻은 아니에요.</p><p>이 농도가 높으면 냄새나 다른 오염 물질도 함께 쌓였을 수 있어요.</p>`,
       r:`먼지는 이 숫자에 안 잡혀요. 거르는 법은 hvac 앱 ‘환기와 공기 거르기’에서 다뤘어요.`,
       scene:()=>{ const v=[[420,"바깥 420","green"],[700,"잘 환기한 방 700","acc"],[1000,"예시 기준 1,000","sun"],[2800,"밤새 닫은 침실 2,800","bad"]], B=v.map((k,i)=>part("bar","lv"+i,-240+i*160,0,{w:70,d:70,h:k[0]*.07,m:k[2],grow:1,delay:i*90})); return {B,L:B.map((b,i)=>above(b,v[i][1],{tone:["ok","","sun","bad"][i],dy:-34})),V:[[0,0,260]]}; }},
      {n:"필요한 양",k:"직접 해보기",h:"새 공기가 얼마나 필요할까요?",
       b:`<p>필요한 공기 = <b>내쉬는 양 ÷ (목표 − 바깥)</b>이에요. 한 사람이 시간당 0.018m³를 낸다고 해요.</p>`,
       c:S=>{ const q=S.cls*.018/(TG[S.tg]-OUT)*1e6; return ctl(range("교실의 사람","cls",S.cls,5,30,5,S.cls+"명","5명","30명")+picks("목표 농도","tg",TG.map(v=>num(v)+"ppm"),S.tg))+`<p>${S.cls} × 0.018 ÷ (${num(TG[S.tg])}ppm − 420ppm) = 시간당 <b>${num(q)}m³</b>. 한 사람에 ${num(q/S.cls)}m³예요.</p>`; },
       scene:S=>{ const q=S.cls*.018/(TG[S.tg]-OUT)*1e6, b=room({folk:S.cls,wl:Math.min(1,q/1000),wr:Math.min(1,q/1000),wr2:Math.min(1,q/1000),fog:fog(TG[S.tg])}); return {B:[b],W:[blow([shift(winL(b),-100),winL(b),shift(winL(b),80)],"acc",Math.max(.7,3-q/500),Math.min(6,1+Math.round(q/250))),blow([shift(winB(b),0,70),winB(b),shift(winB(b),0,-90)],"bad",Math.max(.7,3-q/500),2)],L:[foot(b,`${S.cls}명 · 시간당 ${num(q)}m³`,"sun")],V:[...V0,[220,120,0]]}; }},
      {n:"오래 켜면",k:"직접 해보기",h:"방이 크면 끝값도 낮아질까?",legend:"2명이 앉아 있고, 420ppm에서 시작한 4시간이에요.",
       b:`<p>환풍기를 켜 두면 농도는 어느 값에서 멈춰요. 방 크기를 바꿔 견줘 보세요.</p>`,
       c:S=>{ const end=OUT+.036/S.fan*1e6; return ctl(range("환풍기 공기량","fan",S.fan,30,240,30,`시간당 ${S.fan}m³`,"약하게","세게")+picks("방 크기","big",["30m³","60m³"],S.big))+`<p>끝값은 <b>${num(end)}ppm</b>으로 방 크기와 상관없어요. ${S.big?"큰 방은 거기까지 천천히 가요.":"작은 방은 거기까지 빨리 가요."}</p>`; },
       scene:S=>{ const f=i=>co2(i/3,2,.018,S.fan,VOL[S.big+1]), B=chart(seq(13,f),{sp:38,w:30,d:50,unit:Math.min(.08,190/(OUT+.036/S.fan*1e6)),id:"lg",lag:15,tone:i=>f(i)>1000?"bad":"acc"}); return {B,L:[above(B[12],`4시간 ${num(f(12))}ppm`,{tone:mood(f(12))}),under(B[0],"시작")],V:[[0,0,210]]}; }}
    ]};
})();

/* ───────── 2. 굴뚝 효과와 바람 ───────── */
const STACKVENT=(()=>{
  const rho=t=>353/(t+273.15), dp=(h,ti,to)=>9.81*h*(rho(to)-rho(ti));
  const aeff=(a,b)=>a*b/Math.hypot(a,b), flow=(h,ti,to,a=.2,b=.2)=>.6*aeff(a,b)*Math.sqrt(2*Math.abs(dp(h,ti,to))/1.2)*3600;
  const wind=v=>.9*.5*1.2*v*v;
  const OT=[-10,0,20], ON=["영하 10도","0도","20도"], SEA=[[20,0,"겨울"],[28,22,"여름 밤"],[26,33,"냉방한 낮"]], FT=[-10,0,20];
  return {id:"stack-effect",title:"굴뚝 효과와 바람 환기",sub:"온도 차와 바람이 공기를 밀어요.",legend:SIM,key:"굴뚝 효과 연돌 효과 압력 차 중성대 풍압",
    init:()=>({step:0,ti:20,to:1,h:3,dt:20,lo:0,hi:0,sea:0,ab:2,at:2,fl:1,out:0,v:3,dir:0,cv:2,cdt:10}),
    goals:[["따뜻한 공기가 가벼운 이유",0],["압력 차 계산하기",1],["아래위 창 함께 열기",3],["중성대 찾기",4],["바람과 굴뚝 견주기",7]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["바깥 1m³",rho(OT[S.to]).toFixed(2)+"kg",0],["안 1m³",rho(S.ti).toFixed(2)+"kg",1]];
      if(s===1) return [["창 높이 차",S.h+"m",0],["압력 차",dp(S.h,20,0).toFixed(1)+"Pa",1]];
      if(s===2) return [["압력 차",dp(S.h,20,20-S.dt).toFixed(1)+"Pa",0],["지나는 공기",`시간당 ${num(flow(S.h,20,20-S.dt))}m³`,1]];
      if(s===3){ const [ti,to]=SEA[S.sea]; return [["안 / 밖",`${ti}도 / ${to}도`,0],["지나는 공기",S.lo&&S.hi?`시간당 ${num(flow(3,ti,to))}m³`:"흐름 거의 없음",1]]; }
      if(s===4){ const z=4*S.at**2/(S.at**2+S.ab**2); return [["중성대 높이",`아래 창에서 ${z.toFixed(1)}m`,1]]; }
      if(s===5) return [["보는 층",S.fl+"층",0],["안팎 압력 차",Math.abs(dp((S.fl-.5)*3-30,20,FT[S.out])).toFixed(0)+"Pa",1]];
      if(s===6) return [["바람",S.v+"m/s",0],["앞뒤 압력 차",wind(S.v).toFixed(1)+"Pa",1]];
      return [["굴뚝 효과",dp(3,20,20-S.cdt).toFixed(1)+"Pa",0],["바람",wind(S.cv).toFixed(1)+"Pa",1]]; },
    steps:[
      {n:"가벼운 공기",k:"직접 해보기",h:"따뜻한 공기는 위로 떠요",
       b:`<p>공기도 무게가 있어요. 따뜻하면 부풀어서 같은 1m³라도 <b>가벼워져요</b>. 물에 뜬 나무처럼 위로 밀려요.</p>`,
       c:S=>{ const d=rho(OT[S.to])-rho(S.ti); return ctl(range("방 안 온도","ti",S.ti,20,30,1,S.ti+"도","20도","30도")+picks("바깥 온도","to",ON,S.to))+`<p>${d>.001?`안 공기가 1m³에 <b>${num(d*1000)}g</b> 가벼워요. 그래서 위로 올라가려 해요.`:"안팎 온도가 같아서 무게도 같아요. 떠오르지 않아요."}</p>`; },
       scene:S=>{ const d=rho(OT[S.to])-rho(S.ti), lift=Math.round(d*560), a=part("pack","cold",-130,0,{w:110,d:110,h:100,m:"acc",text:"밖 1m³",fs:19}), b={...part("pack","hot",130,0,{w:110,d:110,h:100,m:"sun",text:"안 1m³",fs:19}),z:lift}; return {B:[a,b],L:[under(a,rho(OT[S.to]).toFixed(2)+"kg"),LAB("hk",130,0,lift+100,rho(S.ti).toFixed(2)+"kg","sun",-28)],W:d>.001?[{p:[[220,0,10],[220,0,lift+80]],tone:"sun",arrow:1}]:[],V:[[0,0,250]]}; }},
      {n:"압력 차",k:"직접 해보기",h:"높이 차가 클수록 세게 밀어요",legend:"안 20도, 밖 0도로 계산했어요.",
       b:`<p>압력 차 = <b>9.81 × 높이 차 × 공기 무게 차</b>예요. 아래 창은 빨아들이고 위 창은 밀어내요. 이걸 <b>굴뚝 효과</b>라고 해요.</p>`,
       c:S=>ctl(range("두 창의 높이 차","h",S.h,1,12,1,S.h+"m","1m","12m"))+`<p>9.81 × ${S.h} × ${(rho(0)-rho(20)).toFixed(3)} = <b>${dp(S.h,20,0).toFixed(1)}Pa</b>. 높이가 두 배면 압력 차도 두 배예요.</p>`,
       r:`Pa(파스칼)은 압력의 단위예요. 1Pa은 종이 한 장의 무게보다도 약하게 누르는 힘이에요.`,
       scene:S=>{ const b=tall({h:60+S.h*16,low:1,high:1}); return {B:[b],W:chimney(b,1,S.h*60),L:[LAB("top",b.x+b.w*.77,b.y+b.d+90,b.h-21,"나가요","bad",-30),LAB("bot",b.x+b.w*.23,b.y+b.d+90,19,"들어와요","",30),LAB("hh",b.x+b.w,b.y,b.h/2,`높이 ${S.h}m`,"sun",0)],V:[[0,0,265],[-90,130,0]]}; }},
      {n:"얼마나 빠지나",k:"직접 해보기",h:"높이와 온도 차로 공기량이 변해요",legend:"아래위 창 0.2m²씩, 안 20도로 계산했어요.",
       b:`<p>압력 차가 크면 공기가 빨리 지나가요. 공기량은 압력 차의 <b>제곱근</b>만큼 늘어요.</p>`,
       c:S=>ctl(range("높이 차","h",S.h,1,12,1,S.h+"m","1m","12m")+range("안팎 온도 차","dt",S.dt,0,30,5,S.dt+"도","0도","30도"))+`<p>${S.dt?`시간당 <b>${num(flow(S.h,20,20-S.dt))}m³</b>예요. 높이를 4배로 해야 약 2배가 돼요.`:"온도 차가 없으면 높아도 흐르지 않아요."}</p>`,
       scene:S=>{ const q=flow(S.h,20,20-S.dt), b={...tall({h:60+S.h*16,low:1,high:1,warm:S.dt?"#fde3b8":"#e3eefa"}),x:-200}, g=part("bar","qb",150,0,{w:80,d:80,h:6+q*.17,m:"sun",grow:1}); return {B:[b,g],W:S.dt?chimney(b,1,q):[],L:[above(g,`시간당 ${num(q)}m³`,{tone:"sun"})],V:[[0,0,265],[-200,130,0]]}; }},
      {n:"창 열기",k:"직접 해보기",h:"아래와 위를 함께 열어 보세요",legend:"두 창의 높이 차 3m, 0.2m²씩으로 계산했어요.",
       b:`<p>들어올 길과 나갈 길이 <b>둘 다</b> 있어야 해요. 안이 밖보다 시원하면 방향이 뒤집혀요.</p>`,
       c:S=>{ const [ti,to]=SEA[S.sea]; return ctl(picks("아래 창","lo",["닫기","열기"],S.lo)+picks("위 창","hi",["닫기","열기"],S.hi)+picks("언제","sea",SEA.map(s=>s[2]),S.sea))+`<p>${!(S.lo&&S.hi)?"두 창을 모두 열어야 뚜렷한 길이 생겨요.":ti>to?"<b>아래로 들어와 위로</b> 나가요.":"거꾸로 <b>위로 들어와 아래로</b> 나가요."}</p>`; },
       scene:S=>{ const [ti,to]=SEA[S.sea], b=tall({h:190,low:S.lo,high:S.hi,warm:ti>to?"#fde3b8":"#e3eefa"}); return {B:[b],W:S.lo&&S.hi?chimney(b,ti>to,flow(3,ti,to)):[],L:[above(b,`안 ${ti}도 · 밖 ${to}도`,{tone:"sun"})],V:[[0,0,250],[-90,130,0],[90,130,0]]}; }},
      {n:"중성대",k:"직접 해보기",h:"드나들지 않는 높이가 있어요",legend:"두 창의 높이 차 4m, 안이 더 따뜻한 때예요.",
       b:`<p>아래는 밖이 밀고 위는 안이 밀어요. 그 사이에 압력이 같은 높이가 <b>중성대</b>예요. 빨간 점선이에요.</p>`,
       c:S=>{ const z=4*S.at**2/(S.at**2+S.ab**2); return ctl(range("위 창 크기","at",S.at,1,6,1,(S.at/10)+"m²","작게","크게")+range("아래 창 크기","ab",S.ab,1,6,1,(S.ab/10)+"m²","작게","크게"))+`<p>${S.at===S.ab?"크기가 같으면 <b>한가운데</b>예요.":`중성대가 <b>${z>2?"큰 위 창":"큰 아래 창"} 쪽</b>으로 가요. 작은 창에 압력이 더 크게 걸려요.`}</p>`; },
       scene:S=>{ const z=S.at**2/(S.at**2+S.ab**2), b=tall({h:200,low:1,high:1,npl:19/200+z*(160/200)}); return {B:[b],W:chimney(b,1,400),L:[LAB("np",b.x+b.w,b.y+b.d,19+z*160,"중성대","bad",0),LAB("t1",b.x+b.w*.77,b.y+b.d+90,179,`위 ${S.at/10}m²`,"mute",-30),LAB("t2",b.x+b.w*.23,b.y+b.d+90,19,`아래 ${S.ab/10}m²`,"mute",30)],V:[[0,0,260],[-90,130,0],[130,60,0]]}; }},
      {n:"높은 건물",k:"직접 해보기",h:"겨울 고층 건물 1층은 바람이 세요",legend:"20층(60m)을 한 통으로 보고, 중성대가 가운데라고 어림했어요.",
       b:`<p>높은 건물은 긴 굴뚝이라 겨울엔 아래층으로 찬 공기가 <b>빨려 들어와요</b>. 1층 회전문과 이중문이 이 흐름을 줄여요.</p>`,
       c:S=>{ const p=dp((S.fl-.5)*3-30,20,FT[S.out]); return ctl(range("층","fl",S.fl,1,20,1,S.fl+"층","1층","20층")+picks("바깥 온도","out",ON,S.out))+`<p>${Math.abs(p)<.5?"안팎 온도가 같아 압력 차가 없어요.":`${p<0?"밖에서 안으로":"안에서 밖으로"} 약 <b>${Math.abs(p).toFixed(0)}Pa</b>. ${Math.abs(p)>30?"이 차이가 문 하나에 다 걸리면 꽤 무거워요.":Math.abs(p)>8?"틈으로 바람 소리가 날 수 있어요.":"중성대 가까이는 잔잔해요."}`}</p>`; },
       scene:S=>{ const p=dp((S.fl-.5)*3-30,20,FT[S.out]), b=tall({w:130,h:260,floors:20,mark:S.fl,npl:FT[S.out]===20?undefined:.5}), z=4+(S.fl-.5)*12.6, x=b.x+b.w*.5, Y=b.y+b.d, path=[[x,Y+100,z],[x,Y,z]]; return {B:[b],W:Math.abs(p)<.5?[]:[blow(p<0?path:[...path].reverse(),p<0?"acc":"bad",Math.max(.6,3-Math.abs(p)/30))],L:[LAB("fl",x,Y+100,z,`${S.fl}층`,"sun",-26),LAB("np",b.x+b.w,b.y,134,FT[S.out]===20?"온도 차 없음":"중성대","mute",0)],V:[[0,0,300],[-30,150,0]]}; }},
      {n:"바람 압력",k:"직접 해보기",h:"바람은 앞은 밀고 뒤는 당겨요",legend:"앞 +0.6, 뒤 −0.3의 압력 계수를 쓴 예시 계산이에요.",
       b:`<p>바람을 맞는 벽은 눌리고(+), 반대쪽 벽은 빨려요(−). 그 차이가 공기를 지나가게 해요.</p>`,
       c:S=>ctl(range("바람 빠르기","v",S.v,0,8,1,S.v+"m/s","잔잔","강하게")+picks("바람이 오는 쪽","dir",["왼쪽","오른쪽"],S.dir))+`<p>${S.v?`차이는 <b>${wind(S.v).toFixed(1)}Pa</b>예요. 빠르기가 두 배면 압력은 <b>네 배</b>예요.`:"바람이 없으면 이 압력은 0이에요."}</p>`,
       scene:S=>{ const b=room({wl:S.v?1:0,far:S.v?1:0}), q=.5*1.2*S.v*S.v, L=[LAB("pa",b.x,b.y+b.d,100,`${S.dir?"−":"+"}${(q*(S.dir?.3:.6)).toFixed(1)}Pa`,S.dir?"bad":"sun",-26),LAB("pb",b.x+b.w,b.y+b.d*.3,100,`${S.dir?"+":"−"}${(q*(S.dir?.6:.3)).toFixed(1)}Pa`,S.dir?"sun":"bad",-26)]; return {B:[b],W:S.v?[through(b,S.dir,"acc",Math.max(.5,3-S.v*.35))]:[],L,V:[[-260,40,0],[260,0,0],[0,0,200]]}; }},
      {n:"누가 셀까",k:"직접 해보기",h:"바람과 굴뚝, 누가 더 셀까요?",legend:"창 높이 차 3m, 안 20도로 계산했어요.",
       b:`<p>집 한 층에서 두 힘을 나란히 견줘 봐요. 막대가 높은 쪽이 공기를 더 세게 밀어요.</p>`,
       c:S=>{ const a=dp(3,20,20-S.cdt), w=wind(S.cv); return ctl(range("바람 빠르기","cv",S.cv,0,5,.5,S.cv+"m/s","0","5")+range("안팎 온도 차","cdt",S.cdt,0,30,5,S.cdt+"도","0도","30도"))+`<p>${!a&&!w?"둘 다 0이에요. 창을 열어도 잘 안 바뀌어요.":w>a?"지금은 <b>바람</b>이 더 세요.":"지금은 <b>온도 차</b>가 더 세요."} 두 방향이 엇갈리면 서로 깎아먹기도 해요.</p>`; },
       scene:S=>{ const a=dp(3,20,20-S.cdt), w=wind(S.cv), A=part("bar","sa",-130,0,{w:90,d:90,h:4+a*14,m:"sun",grow:1}), B=part("bar","sb",130,0,{w:90,d:90,h:4+w*14,m:"acc",grow:1}); return {B:[A,B],L:[under(A,"굴뚝 효과"),under(B,"바람"),above(A,a.toFixed(1)+"Pa",{tone:"sun"}),above(B,w.toFixed(1)+"Pa",{tone:""})],V:[[0,0,220]]}; }}
    ]};
})();

/* ───────── 3. 맞통풍 ───────── */
const CROSSVENT=(()=>{
  const aeff=(...a)=>1/Math.sqrt(a.reduce((s,x)=>s+1/(x*x),0));
  // 시간당 공기량(m³). 앞뒤 압력 계수 차 0.9, 창을 지나는 계수 0.6
  const cross=(v,...a)=>.6*Math.sqrt(.9)*aeff(...a)*v*3600, single=(v,a)=>.05*a*v*3600;
  const turn=d=>Math.max(.2,Math.cos(d*Math.PI/180));
  // 위아래로 난 창, 높이 차 1.5m, 온도 차 5도
  const stack=.6*aeff(.5,.5)*Math.sqrt(2*9.81*1.5*(353/293.15-353/298.15)/1.2)*3600;
  const dur=q=>Math.max(.55,3.2-q/600), times=q=>num(q/30);
  const MODE3=["창 하나","같은 벽에 둘","마주 보게 둘"];
  const V0=[[-260,40,0],[260,0,0],[0,0,200]];
  return {id:"cross-vent",title:"맞통풍과 창 크기",sub:"들어올 길과 나갈 길을 함께 만들어요.",legend:SIM,key:"맞통풍 창 면적 풍속 일면 환기",
    init:()=>({step:0,a:0,b:0,ar:5,v:2,ain:5,mode:0,dr:0,cw:0,deg:0,calm:0}),
    goals:[["마주 보는 창의 힘",0],["공기량 계산하기",1],["들어오고 나가는 창 크기",2],["문으로 길 만들기",4],["바람이 없는 날",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const q=S.a&&S.b?cross(2,.5,.5):S.a||S.b?single(2,.5):0; return [["들어오는 공기",`시간당 ${num(q)}m³`,1],["환기 횟수",times(q)+"회",0]]; }
      if(s===1) return [["공기량",`시간당 ${num(cross(S.v,S.ar/10,S.ar/10))}m³`,1],["환기 횟수",times(cross(S.v,S.ar/10,S.ar/10))+"회",0]];
      if(s===2){ const q=cross(2,S.ain/10,1-S.ain/10); return [["공기량",`시간당 ${num(q)}m³`,1],["들어오는 창의 빠르기",(q/3600/(S.ain/10)).toFixed(1)+"m/s",0]]; }
      if(s===3) return [["공기량",`시간당 ${num([single(2,.5),single(2,1),cross(2,.5,.5)][S.mode])}m³`,1]];
      if(s===4) return [["공기량",`시간당 ${num(S.dr&&S.cw?cross(2,.5,1.6,.5):single(2,.5))}m³`,1]];
      if(s===5) return [["바람 각도",S.deg+"도",0],["공기량",`시간당 ${num(cross(2,.5,.5)*turn(S.deg))}m³`,1]];
      return [["바람","거의 없음",0],["들어오는 공기",S.calm===0?"거의 없음":`시간당 ${num(S.calm===1?100:stack)}m³`,1]]; },
    steps:[
      {n:"길 만들기",k:"직접 해보기",h:"마주 보는 두 창을 열어 보세요",legend:"30m³ 방, 창 0.5m², 바람 2m/s로 계산했어요.",
       b:`<p>들어온 만큼 나가야 해요. 마주 보는 창을 함께 열면 바람이 방을 <b>뚫고 지나가요</b>. 이게 <b>맞통풍</b>이에요.</p>`,
       c:S=>ctl(picks("바람 쪽 창","a",["닫기","열기"],S.a)+picks("맞은편 창","b",["닫기","열기"],S.b))+`<p>${S.a&&S.b?`시간당 <b>${num(cross(2,.5,.5))}m³</b>, 한쪽만 열 때의 ${num(cross(2,.5,.5)/single(2,.5))}배예요.`:S.a||S.b?"한쪽만 열면 공기가 들락날락할 뿐이에요.":"두 창이 모두 닫혀 있어요."}</p>`,
       scene:S=>{ const b=room({wl:S.a,far:S.b}); const W=S.a&&S.b?[through(b,0,"acc",1.1)]:S.a?puff(b):S.b?[blow([shift(winF(b),80,-16),shift(winF(b),-34,-16)],"mute",3.4,1),blow([shift(winF(b),-34,18,-16),shift(winF(b),80,18,-16)],"mute",3.4,1)]:[]; return {B:[b],W,L:[LAB("wa",b.x,b.y+b.d,80,"바람 쪽","mute",-20),LAB("wb",b.x+b.w,b.y+b.d*.25,100,"맞은편","mute",-20)],V:V0}; }},
      {n:"공기량",k:"직접 해보기",h:"창 넓이 × 바람 × 계수",legend:"마주 보는 같은 창, 정면 바람의 어림식이에요. 방충망이 있으면 줄어요.",
       b:`<p>같은 크기의 두 창이면 <b>공기량 ≈ 0.4 × 창 넓이 × 바람 빠르기</b>예요. 1초에 지나는 양이에요.</p>`,
       c:S=>{ const q=cross(S.v,S.ar/10,S.ar/10); return ctl(range("창 하나의 넓이","ar",S.ar,1,10,1,(S.ar/10)+"m²","작게","크게")+range("바람 빠르기","v",S.v,.5,5,.5,S.v+"m/s","약하게","세게"))+`<p>0.4 × ${S.ar/10} × ${S.v} × 3,600초 = 시간당 약 <b>${num(q)}m³</b>. 둘 중 하나를 두 배로 하면 양도 두 배예요.</p>`; },
       scene:S=>{ const q=cross(S.v,S.ar/10,S.ar/10), b=room({wl:S.ar/10,far:1},-80), g=part("bar","qb",240,0,{w:64,d:64,h:6+q*.05,m:"sun",grow:1}); return {B:[b,g],W:[through(b,0,"acc",dur(q))],L:[above(g,`${num(q)}m³`,{tone:"sun"}),foot(b,`창 ${S.ar/10}m² · 바람 ${S.v}m/s`)],V:[[-290,40,0],[240,0,200]]}; }},
      {n:"창 비율",k:"직접 해보기",h:"들어오는 창을 작게 하면?",legend:"두 창 넓이의 합은 1m², 바람은 2m/s예요.",
       b:`<p>두 창의 합이 같을 때, 어떻게 나눠야 공기가 가장 많이 지나갈까요?</p>`,
       c:S=>{ const a=S.ain/10, q=cross(2,a,1-a); return ctl(range("들어오는 창 넓이","ain",S.ain,1,9,1,a.toFixed(1)+"m²","작게","크게"))+`<p>나가는 창은 ${(1-a).toFixed(1)}m². ${S.ain===5?"<b>반반일 때 공기량이 가장 많아요.</b>":S.ain<5?`양은 줄지만 들어오는 바람은 <b>${(q/3600/a).toFixed(1)}m/s</b>로 빨라요.`:`양이 줄고, 들어오는 바람도 <b>${(q/3600/a).toFixed(1)}m/s</b>로 느려요.`}</p>`; },
       r:`작은 창이 병목이 돼요. 몸에 바람을 느끼고 싶으면 들어오는 쪽을 조금 작게 하기도 해요.`,
       scene:S=>{ const a=S.ain/10, q=cross(2,a,1-a), b=room({wl:a,far:1}), v=q/3600/a; return {B:[b],W:[blow([shift(winL(b),-100),winL(b),shift(winL(b),90)],"acc",Math.max(.5,2.6-v*1.8),3),blow([shift(winL(b),90),winF(b),shift(winF(b),100)],"bad",Math.max(.5,2.6-q/3600/(1-a)*1.8),3)],L:[LAB("wa",b.x,b.y+b.d,90,`${a.toFixed(1)}m²`,"sun",-22),LAB("wb",b.x+b.w,b.y+b.d*.25,104,`${(1-a).toFixed(1)}m²`,"mute",-22),foot(b,`시간당 ${num(q)}m³`,"sun")],V:V0}; }},
      {n:"같은 쪽",k:"직접 해보기",h:"같은 벽의 창만 열면 약해요",legend:"창 하나 0.5m², 바람 2m/s. 같은 쪽 창은 어림식이에요.",
       b:`<p>맞은편에 창이 없는 방도 많아요. 창을 어디에 두느냐에 따라 얼마나 다를까요?</p>`,
       c:S=>ctl(picks("창의 자리","mode",MODE3,S.mode))+`<p>${["압력 차가 거의 없어 바람이 살랑 드나들어요.","넓이는 두 배지만 두 창의 압력이 비슷해서 <b>길이 잘 안 생겨요.</b>",`창 넓이는 같은 쪽 둘과 같은데 <b>${num(cross(2,.5,.5)/single(2,1))}배</b>나 지나가요.`][S.mode]}</p>`,
       r:`같은 벽이라도 창을 멀리 떼고 창 옆에 바람막이 벽을 두면 조금 나아져요.`,
       scene:S=>{ const b=room(S.mode===2?{wl:1,far:1,wr:0}:{wr:1,wr2:S.mode?1:0}); if(S.mode===2) return {B:[b],W:[through(b,0,"acc",1.1)],L:[foot(b,MODE3[2],"sun")],V:V0}; const xs=S.mode?[.29,.73]:[.29]; return {B:[b],W:xs.flatMap(f=>[blow([[b.x+b.w*f-18,b.y-90,62],[b.x+b.w*f-18,b.y+50,62]],"mute",3,1),blow([[b.x+b.w*f+22,b.y+50,46],[b.x+b.w*f+22,b.y-90,46]],"mute",3,1)]),L:[foot(b,MODE3[S.mode],"sun")],V:V0}; }},
      {n:"문 열기",k:"직접 해보기",h:"방문과 복도 창으로 길을 이어요",legend:"창 0.5m², 방문 1.6m², 바람 2m/s 계산. 방화문은 괴어 두지 마세요.",
       b:`<p>방 창은 하나뿐이에요. 방문을 지나 <b>복도 건너 창</b>까지 이어지면 맞통풍이 돼요.</p>`,
       c:S=>ctl(picks("방문","dr",["닫기","열기"],S.dr)+picks("복도 건너 창","cw",["닫기","열기"],S.cw))+`<p>${S.dr&&S.cw?`길이 이어졌어요! 시간당 <b>${num(cross(2,.5,1.6,.5))}m³</b>예요.`:S.dr?"문은 열렸지만 나갈 창이 닫혀 있어요.":S.cw?"방문이 길을 막고 있어요.":"길이 두 군데에서 끊겼어요."}</p>`,
       scene:S=>{ const b=room({wl:1,door:S.dr},30), dx=b.x+b.w*.78, w=part("archenv3Tall","cw",dx-30,b.y-130,{w:110,d:12,h:83,high:S.cw,warm:"#e6ecf3"}); const W=S.dr&&S.cw?[blow([shift(winL(b),-90),winL(b),[dx,b.y+b.d*.54,62],[dx,b.y-120,62],[dx,b.y-200,62]],"acc",1.8,5)]:puff(b); return {B:[b,w],W,L:[LAB("cw",dx,b.y-130,125,S.cw?"복도 창 열림":"복도 창 닫힘",S.cw?"ok":"bad",-22),foot(b,S.dr?"방문 열림":"방문 닫힘",S.dr?"ok":"bad")],V:[...V0,[dx,b.y-210,100]]}; }},
      {n:"바람 방향",k:"직접 해보기",h:"바람이 비스듬히 불면 줄어요",legend:"각도에 따른 줄어듦은 간단히 어림한 예시예요.",
       b:`<p>창을 정면으로 때릴 때가 0도, 창 면을 스치듯 지나가면 90도예요. 바람을 돌려 보세요.</p>`,
       c:S=>ctl(range("바람 각도","deg",S.deg,0,90,15,S.deg+"도","정면","옆으로"))+`<p>정면일 때의 약 <b>${Math.round(turn(S.deg)*100)}%</b>예요. ${S.deg>=75?"창 앞에 앞으로 튀어나온 벽을 두면 바람을 잡는 데 도움이 될 수 있어요.":S.deg>=45?"비스듬해도 꽤 지나가요.":"거의 그대로 들어와요."}</p>`,
       r:`그래서 창을 낼 때는 그 동네에서 여름에 자주 부는 바람 방향을 살펴요.`,
       scene:S=>{ const b=room({wl:1,far:1}), a=S.deg*Math.PI/180, p=winL(b), q=cross(2,.5,.5)*turn(S.deg), s=[p[0]-150*Math.cos(a),p[1]+150*Math.sin(a),p[2]]; return {B:[b],W:[blow([s,p],"bad",1.4,3),blow([p,winF(b),shift(winF(b),90)],"acc",dur(q),Math.max(1,Math.round(4*turn(S.deg))))],L:[LAB("wd",s[0],s[1],s[2],`바람 ${S.deg}도`,"sun",-24),foot(b,`시간당 ${num(q)}m³`)],V:[[-200,220,0],[260,0,0],[0,0,190],[-260,40,0]]}; }},
      {n:"바람 없는 날",k:"직접 해보기",h:"바람이 멎으면 어떻게 할까요?",legend:"환풍기 양은 예시, 위아래 창은 높이 차 1.5m, 온도 차 5도예요.",
       b:`<p>바람이 0이면 맞통풍 계산값도 0이에요. 공기를 움직일 다른 힘이 필요해요.</p>`,
       c:S=>ctl(picks("방법","calm",["창만 열고 기다리기","환풍기 켜기","위아래 창 열기"],S.calm))+`<p>${["밀어 주는 힘이 거의 없어요. 천천히 섞일 뿐이에요.","전기로 밀어요. 날씨와 상관없이 <b>꾸준해요.</b>",`안이 더 따뜻하면 굴뚝 효과로 시간당 <b>${num(stack)}m³</b>쯤 흘러요. 온도 차가 없으면 0이에요.`][S.calm]}</p>`,
       r:`선풍기는 창밖을 향해 두면 방 공기를 내보내는 데 도움이 돼요.`,
       scene:S=>{ if(S.calm===2){ const t=tall({h:190,low:1,high:1}); return {B:[t],W:chimney(t,1,stack),L:[above(t,"안이 5도 더 따뜻해요",{tone:"sun"})],V:[[0,0,250],[-90,130,0],[90,130,0]]}; } const b=room({wl:1,wr:0}), fan=part("hub","fan",b.x+b.w*.6,b.y+50,{w:60,d:60,h:24,icon:"loop",m:"acc"}); fan.z=6; const W=S.calm?[blow([shift(winL(b),-90),winL(b),[fan.x,fan.y+30,50]],"acc",1.8)]:puff(b); return {B:S.calm?[b,fan]:[b],W,L:[foot(b,S.calm?"환풍기":"잔잔",S.calm?"ok":"bad")],V:V0}; }}
    ]};
})();

/* ───────── 4. 잔향 ───────── */
const REVERB=(()=>{
  const HARD=.05, BARE=126*HARD, FULL=30*.3+30*.7+20*.5+46*HARD, rt=(v,a)=>.16*v/a;
  const TYPE=[["교실",90,.5,.8,6,40,1],["회의실",60,.4,.7,4,30,1],["음악 홀",12000,1.8,2.2,600,1600,50]];
  const soft=S=>BARE+(S.cp?30*(.3-HARD):0)+(S.ct?20*(.5-HARD):0)+(S.bd?30*(.7-HARD):0);
  const sec=t=>t.toFixed(t<10?1:0)+"초";
  const bar=(id,x,h,m,o={})=>part("bar",id,x,0,{w:70,d:70,h:Math.max(4,h),m,grow:1,...o});
  return {id:"reverb-time",title:"방의 울림: 잔향 시간",sub:"소리가 얼마나 오래 남는지 계산해요.",legend:"흡음률은 500Hz 안팎의 예시 값이에요. 재료마다 달라요.",key:"잔향 시간 세이빈 흡음률 흡음력 음향",
    init:()=>({step:0,full:0,t:0,v:1,a:12,bd:0,cp:0,ct:0,pp:0,ty:0,ta:12,lv:0}), enter:S=>{ S.t=0; S.bd=S.cp=S.ct=0; }, changed:(S,k)=>{ if(k==="full") S.t=0; if(k==="ty") S.ta=[12,8,800][S.ty]; },
    acts:{clap:S=>{ if(S.t>=2.5) S.t=0; S.t=Math.round((S.t+.1)*10)/10; return S.t<2.5; }},
    goals:[["소리가 남는 까닭",0],["잔향 시간 계산",1],["흡음력 더하기",2],["재료와 사람의 효과",4],["알맞은 잔향 고르기",5]],
    hud:S=>{ const s=S.step;
      if(s===0){ const T=rt(90,S.full?FULL:BARE); return [["손뼉 친 뒤",S.t.toFixed(1)+"초",0],["남은 소리",S.t>=T?"거의 안 들려요":`${Math.round(-60*S.t/T)||0}dB`,1]]; }
      if(s===1) return [["방 부피",num([30,90,300][S.v])+"m³",0],["잔향 시간",sec(rt([30,90,300][S.v],S.a)),1]];
      if(s===2){ const a=BARE+S.bd*(.7-HARD); return [["흡음력",a.toFixed(1)+"m²",0],["잔향 시간",sec(rt(90,a)),1]]; }
      if(s===3) return [["흡음력",soft(S).toFixed(1)+"m²",0],["잔향 시간",sec(rt(90,soft(S))),1]];
      if(s===4) return [["사람",S.pp+"명",0],["잔향 시간",sec(rt(90,BARE+S.pp*.45)),1]];
      if(s===5){ const y=TYPE[S.ty]; return [["알맞은 범위(예시)",`${y[2]}~${y[3]}초`,0],["잔향 시간",sec(rt(y[1],S.ta)),1]]; }
      return [["말","짧은 쪽이 또렷",0],["음악","조금 긴 쪽이 풍성",1]]; },
    steps:[
      {n:"울림",k:"직접 해보기",h:"손뼉을 치고 귀를 기울여 봐요",
       b:`<p>소리는 벽에 부딪혀 되돌아와요. 60dB만큼 작아질 때까지 걸리는 시간이 <b>잔향 시간</b>이에요.</p>`,
       c:S=>ctl(picks("어떤 방","full",["빈 방","푹신한 방"],S.full)+playBtn("clap","손뼉 치기",100))+`<p>이 방의 잔향 시간은 <b>${sec(rt(90,S.full?FULL:BARE))}</b>예요. ${S.full?"푹신한 면이 소리를 금방 삼켜요.":"딱딱한 면은 소리를 거의 다 튕겨 내요."}</p>`,
       r:`60dB 작아지면 소리 에너지는 백만분의 1이 돼요.`,
       scene:S=>{ const T=rt(90,S.full?FULL:BARE), left=Math.max(0,1-S.t/T), b=room({folk:1,carpet:S.full,curt:S.full,board:S.full},-80), g=bar("lvl",220,190*left,"sun",{w:60,d:60}), c=[b.x+b.w*.55,b.y+b.d*.55,50]; return {B:[b,g],W:S.t>0&&left>0?[[b.x+8,c[1]],[c[0],b.y+8],[b.x+b.w,c[1]],[c[0],b.y+b.d]].map(([x,y])=>blow(S.full?[c,[x,y,50]]:[c,[x,y,50],c],"sun",.9,left>.5?3:1)):[],L:[above(g,"남은 소리",{tone:"sun"}),foot(b,S.full?"푹신한 방":"빈 방")],V:[[220,0,210],[-240,0,0]]}; }},
      {n:"계산식",k:"직접 해보기",h:"T = 0.16 × 부피 ÷ 흡음력",legend:"세이빈 어림식이에요. 흡음력이 아주 큰 방에서는 더 길게 나와요.",
       b:`<p>방이 크면 오래 울리고, <b>흡음력</b>이 크면 빨리 사라져요. 흡음력은 소리를 완전히 삼키는 창 넓이로 바꾼 값(m²)이에요.</p>`,
       c:S=>{ const V=[30,90,300][S.v]; return ctl(picks("방 부피","v",["30m³","90m³","300m³"],S.v)+range("흡음력","a",S.a,5,60,1,S.a+"m²","적게","많이"))+`<p>0.16 × ${V} ÷ ${S.a} = <b>${sec(rt(V,S.a))}</b></p>`; },
       scene:S=>{ const V=[30,90,300][S.v], T=rt(V,S.a), k=[.7,.95,1.2][S.v], b=room({w:Math.round(260*k),d:Math.round(210*k)},-80), g=bar("tt",230,Math.min(220,T*55),"sun",{w:60,d:60}); return {B:[b,g],L:[above(g,sec(T),{tone:"sun"}),foot(b,`${V}m³`)],V:[[230,0,240],[-260,0,0],[-80,170,0]]}; }},
      {n:"흡음력",k:"직접 해보기",h:"면적 × 흡음률을 모두 더해요",legend:"6×5×3m 방(90m³), 딱딱한 면의 흡음률 0.05 예시예요.",
       b:`<p><b>흡음률</b>은 부딪힌 소리 중 되돌아오지 않는 비율이에요. 천장에 흡음판(0.7)을 붙여 보세요.</p>`,
       c:S=>ctl(range("천장 흡음판 넓이","bd",S.bd,0,30,5,S.bd+"m²","없음","천장 전부"))+table(["면","넓이 × 흡음률","흡음력"],[["딱딱한 면",`${126-S.bd} × 0.05`,((126-S.bd)*HARD).toFixed(1)],["흡음판",`${S.bd} × 0.7`,(S.bd*.7).toFixed(1)],["합",'126m²',`<b>${(BARE+S.bd*.65).toFixed(1)}</b>`]]),
       scene:S=>{ const n=S.bd/5, b=room({},-60), tiles=seq(n,i=>{ const t=part("bar","tl"+i,b.x+60+(i%3)*72,b.y+60+Math.floor(i/3)*80,{w:64,d:70,h:8,m:"sun",delay:i*40}); t.z=150; return t; }); return {B:[b,...tiles],L:[foot(b,`잔향 ${sec(rt(90,BARE+S.bd*.65))}`,"sun"),LAB("bd",b.x+b.w/2,b.y+b.d/2,164,S.bd?`흡음판 ${S.bd}m²`:"흡음판 없음","sun",-30)],V:[[0,0,240],[-230,0,0],[180,0,0]]}; }},
      {n:"재료 더하기",k:"직접 해보기",h:"카펫과 커튼으로 줄여요",legend:"90m³ 방. 카펫 30m² 0.3, 커튼 20m² 0.5, 흡음판 30m² 0.7 예시.",
       b:`<p>푹신하고 구멍이 많은 재료가 소리를 잘 삼켜요. 하나씩 넣고 시간을 봐요.</p>`,
       c:S=>ctl(picks("바닥 카펫","cp",["없음","깔기"],S.cp)+picks("두꺼운 커튼","ct",["없음","달기"],S.ct)+picks("천장 흡음판","bd",["없음","붙이기"],S.bd))+`<p>${BARE.toFixed(1)}m²에서 <b>${soft(S).toFixed(1)}m²</b>가 됐어요. ${S.cp||S.ct||S.bd?"흡음력이 적을 때 더할수록 시간이 크게 줄어요.":"지금은 빈 방이에요."}</p>`,
       scene:S=>{ const b=room({carpet:S.cp,curt:S.ct,board:S.bd},-60), g=bar("tt",220,rt(90,soft(S))*85,"sun",{w:60,d:60}); return {B:[b,g],L:[above(g,sec(rt(90,soft(S))),{tone:"sun"}),under(g,"잔향"),foot(b,"90m³ 방")],V:[[220,0,220],[-230,0,0]]}; }},
      {n:"사람도",k:"직접 해보기",h:"사람이 차면 덜 울려요",legend:"한 사람의 흡음력은 0.45m² 예시예요. 옷과 자세에 따라 달라요.",
       b:`<p>옷을 입은 사람도 소리를 삼켜요. 빈 교실과 꽉 찬 교실은 울림이 달라요.</p>`,
       c:S=>ctl(range("교실의 사람","pp",S.pp,0,30,5,S.pp+"명","빈 교실","30명"))+`<p>${BARE.toFixed(1)} + ${S.pp} × 0.45 = <b>${(BARE+S.pp*.45).toFixed(1)}m²</b>. ${S.pp?`잔향이 ${sec(rt(90,BARE))}에서 <b>${sec(rt(90,BARE+S.pp*.45))}</b>로 줄었어요.`:`빈 교실은 ${sec(rt(90,BARE))}나 울려요.`}</p>`,
       r:`그래서 공연장은 빈자리도 사람과 비슷하게 소리를 삼키는 의자를 써요.`,
       scene:S=>({B:[room({folk:S.pp})],L:[foot(room({}),`${S.pp}명 · ${sec(rt(90,BARE+S.pp*.45))}`,"sun")],V:[[-230,0,0],[230,0,0],[0,0,190]]})},
      {n:"알맞은 시간",k:"직접 해보기",h:"방 쓰임새에 맞춰 보세요",legend:"알맞은 범위는 예시예요. 나라와 기준, 방 크기마다 달라요.",
       b:`<p>쓰임새를 고르고 흡음력을 움직여서 <b>알맞은 범위</b>에 넣어 보세요.</p>`,
       c:S=>{ const y=TYPE[S.ty], T=rt(y[1],S.ta); return ctl(picks("어떤 방","ty",TYPE.map(t=>t[0]),S.ty)+range("흡음력","ta",S.ta,y[4],y[5],y[6],num(S.ta)+"m²","적게","많이"))+`<p>${num(y[1])}m³ 방, <b>${sec(T)}</b>. ${T>y[3]?"너무 울려요. 흡음력을 늘려요.":T<y[2]?"너무 먹먹해요. 흡음력을 줄여요.":"<b>딱 맞아요!</b>"}</p>`; },
       scene:S=>{ const y=TYPE[S.ty], T=rt(y[1],S.ta), k=80, A=bar("lo",-180,y[2]*k,"steel"), B=bar("me",0,Math.min(3.4,T)*k,T>y[3]||T<y[2]?"bad":"green"), Cc=bar("hi",180,y[3]*k,"steel"); return {B:[A,B,Cc],L:[above(A,`아래 ${y[2]}초`,{tone:"mute"}),above(B,sec(T),{tone:T>y[3]||T<y[2]?"bad":"ok"}),above(Cc,`위 ${y[3]}초`,{tone:"mute"}),under(B,y[0])],V:[[0,0,290]]}; }},
      {n:"너무 짧아도",k:"개념",h:"울림이 없으면 음악이 메말라요",legend:"방마다 흔히 말하는 잔향 시간의 예시예요.",
       b:`<p>말은 앞소리가 뒷소리를 덮지 않게 짧아야 해요. 음악은 소리가 조금 <b>겹치며 남아야</b> 풍성해요.</p><p>너무 짧으면 연주자가 힘을 더 들여야 하고 소리가 뚝뚝 끊겨요.</p>`,
       r:`그래서 음악 홀은 벽을 무작정 푹신하게 하지 않고, 소리를 고루 퍼뜨리는 모양을 써요.`,
       scene:()=>{ const v=[["녹음실",.3,"steel"],["교실",.6,"acc"],["음악 홀",2,"sun"],["큰 성당",5,"violet"]], B=v.map((k,i)=>bar("ex"+i,-240+i*160,k[1]*44,k[2],{delay:i*80})); return {B,L:B.map((b,i)=>above(b,`${v[i][0]} ${v[i][1]}초`,{tone:i===2?"sun":"mute"})),V:[[0,0,270]]}; }}
    ]};
})();

/* ───────── 5. 차음 ───────── */
const SOUNDINS=(()=>{
  const CNT=[1,2,10,100], WALL=[["얇은 칸막이",30,16],["벽돌 벽",45,30],["두꺼운 콘크리트",55,46]];
  // 질량 법칙 어림: 500Hz, 1m²의 무게 m(kg)
  const law=m=>20*Math.log10(m*500)-47;
  // 벽에 빈틈이 넓이의 f만큼 있을 때 실제로 막는 양
  const leak=(R,f)=>-10*Math.log10((1-f)*Math.pow(10,-R/10)+f);
  const GAP_=[0,.001,.01,.05], GN=["없음","0.1%","1%","5%"];
  const SND=[["말소리",0],["TV 소리",0],["아이가 뛰는 소리",1],["의자 끄는 소리",1]];
  const FLOOR=["맨 콘크리트","매트 깔기","뜬 바닥"], HIT=[["숟가락 떨어뜨리기",70,[0,15,22]],["아이가 뛰기",65,[0,3,8]]];
  const fixes=S=>{ const R=45+(S.f2?12:0), src=70-(S.f3?10:0), tl=leak(R,S.f1?0:.01); return {src,tl,out:src-tl}; };
  const wall=(o={},x=0)=>part("archenv3Wall","wl",x,0,o);
  const meter=(id,x,db,m)=>part("bar",id,x,0,{w:44,d:44,h:Math.max(4,db*1.8),m,grow:1});
  const waves=(x1,x2,db,tone="sun",y=0)=>db<=0?[]:[{p:[[x1,y,56],[x2,y,56]],tone:"mute",over:1,flow:go2(1.6,tone,Math.max(1,Math.round(db/12)))}];
  // 왼쪽에 시끄러운 방, 가운데 벽, 오른쪽에 조용한 방
  const scene2=(src,heard,o={})=>{ const a=part("person","src",-200,0,{m:"sun",w:50,d:50,h:80}), w=wall(o), b=part("person","me",170,0,{m:"acc",w:50,d:50,h:80}), m1=meter("m1",-300,src,"sun"), m2=meter("m2",290,heard,heard>40?"bad":"green"); return {B:[m1,a,w,b,m2],W:[...waves(-170,w.x,src),...waves(w.x+(o.extra?58:o.thick||24),140,heard,heard>40?"bad":"green")],L:[above(m1,`${num(src)}dB`,{tone:"sun"}),above(m2,`${num(heard)}dB`,{tone:heard>40?"bad":"ok"}),under(a,"옆집"),under(b,"우리 방")],V:[[0,0,220],[-330,0,0],[320,0,0]]}; };
  return {id:"sound-insulation",title:"벽과 바닥이 소리를 막는 법",sub:"데시벨, 무게, 빈틈, 그리고 층간소음.",legend:"숫자는 설명을 위한 예시와 어림이에요. 방 크기와 높낮이에 따라 달라요.",key:"데시벨 차음 질량 법칙 빈틈 층간소음 충격음 뜬 바닥",
    init:()=>({step:0,c:0,src:70,wt:1,cm:10,gp:0,snd:0,fl:0,hit:0,f1:0,f2:0,f3:0}), enter:S=>{ S.f1=S.f2=S.f3=0; },
    acts:{f1:S=>{ S.f1^=1; }, f2:S=>{ S.f2^=1; }, f3:S=>{ S.f3^=1; }},
    goals:[["데시벨 읽기",0],["무거운 벽의 힘",2],["빈틈의 영향",3],["두 가지 소리 가르기",4],["고치는 순서 정하기",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["말하는 사람",CNT[S.c]+"명",0],["소리 크기",num(60+10*Math.log10(CNT[S.c]))+"dB",1]];
      if(s===1) return [["옆집",S.src+"dB",0],["우리 방",num(S.src-WALL[S.wt][1])+"dB",1]];
      if(s===2) return [["1m²의 무게",num(S.cm*23)+"kg",0],["막는 양",num(law(S.cm*23))+"dB",1]];
      if(s===3) return [["빈틈 없는 벽","45dB",0],["실제로 막는 양",num(leak(45,GAP_[S.gp]))+"dB",1]];
      if(s===4) return [["소리의 종류",SND[S.snd][1]?"충격 소리":"공기 소리",1]];
      if(s===5) return [["아래층에서 들리는 소리",num(HIT[S.hit][1]-HIT[S.hit][2][S.fl])+"dB",1]];
      return [["막는 양",num(fixes(S).tl)+"dB",0],["우리 방",num(fixes(S).out)+"dB",1]]; },
    steps:[
      {n:"데시벨",k:"직접 해보기",h:"10명이 말해도 10배가 아니에요",
       b:`<p>소리 크기는 <b>dB(데시벨)</b>로 재요. 10dB 오를 때마다 소리 에너지가 <b>10배</b>가 되는 눈금이에요.</p>`,
       c:S=>ctl(picks("동시에 말하는 사람","c",CNT.map(n=>n+"명"),S.c))+`<p>60 + 10 × log(${CNT[S.c]}) = <b>${num(60+10*Math.log10(CNT[S.c]))}dB</b>. ${["한 사람의 말소리예요.","에너지가 2배면 약 3dB만 올라요.","에너지가 10배, 눈금은 10dB 올라요.","에너지가 100배라도 20dB 오를 뿐이에요."][S.c]}</p>`,
       r:`사람 귀에는 10dB 올라가면 대략 두 배 시끄럽게 느껴져요.`,
       scene:S=>{ const n=CNT[S.c], c=part("crowd","cr",-120,0,{w:n<3?110:220,d:n<3?90:180,n:Math.min(n,40),h:n<3?60:46}), g=part("bar","db",180,0,{w:70,d:70,h:(60+10*Math.log10(n))*2.2,m:"sun",grow:1}); return {B:[c,g],L:[under(c,n>40?"100명 (40명만 그렸어요)":n+"명"),above(g,num(60+10*Math.log10(n))+"dB",{tone:"sun"})],W:[{...link(c,g),flow:go2(1.4,"sun",[1,2,3,5][S.c])}],V:[[180,0,230],[-250,0,0]]}; }},
      {n:"벽이 막기",k:"직접 해보기",h:"벽을 지나면 얼마나 남을까요?",legend:"벽마다 막는 양은 예시예요. 조용한 방 기준 40dB도 예시예요.",
       b:`<p>벽이 <b>막는 양</b>(dB)을 빼면 건너편 소리를 어림할 수 있어요. 막대가 초록이면 40dB 이하예요.</p>`,
       c:S=>ctl(range("옆집 소리","src",S.src,60,90,5,S.src+"dB","대화","큰 음악")+picks("벽","wt",WALL.map(w=>w[0]),S.wt))+`<p>${S.src} − ${WALL[S.wt][1]} = <b>${S.src-WALL[S.wt][1]}dB</b>. ${S.src-WALL[S.wt][1]>40?"예시 기준보다 커요.":"예시 기준 안이에요."}</p>`,
       scene:S=>scene2(S.src,S.src-WALL[S.wt][1],{w:WALL[S.wt][2],thick:WALL[S.wt][2],m:["white","card","steel"][S.wt]})},
      {n:"무거운 벽",k:"직접 해보기",h:"무거울수록 잘 안 흔들려요",legend:"질량 법칙의 어림식(500Hz)이에요. 실제 벽은 더 낮게 나오기도 해요.",
       b:`<p>소리는 벽을 떨게 해서 건너가요. 무거운 벽은 덜 떨어요. 콘크리트 두께를 바꿔 보세요.</p>`,
       c:S=>ctl(range("콘크리트 두께","cm",S.cm,5,30,5,S.cm+"cm","5cm","30cm"))+`<p>1m²에 ${num(S.cm*23)}kg, 약 <b>${num(law(S.cm*23))}dB</b>를 막아요. 무게가 두 배가 될 때마다 약 6dB씩 늘어요.</p>`,
       r:`두께를 두 배로 해도 6dB뿐이라, 무게만으로 조용하게 만들기는 비싸요.`,
       scene:S=>scene2(80,80-law(S.cm*23),{w:S.cm*2.4,thick:S.cm*2.4})},
      {n:"빈틈",k:"직접 해보기",h:"작은 틈이 벽 전체를 망쳐요",legend:"45dB를 막는 벽에 틈이 뚫려 있다고 본 넓이 계산이에요.",
       b:`<p>틈으로는 소리가 <b>거의 그대로</b> 지나가요. 벽에서 틈이 차지하는 넓이를 바꿔 보세요.</p>`,
       c:S=>ctl(picks("빈틈 넓이","gp",GN,S.gp))+`<p>${S.gp?`45dB짜리 벽이 <b>${num(leak(45,GAP_[S.gp]))}dB</b>밖에 못 막아요. ${S.gp===1?"천 분의 1인 틈인데도 크게 줄어요.":"벽이 두꺼워도 소용이 적어요."}`:"틈이 없으면 벽의 힘 45dB가 다 나와요."}</p>`,
       r:`문 아래, 콘센트 구멍, 배관 둘레가 흔한 틈이에요. 꼼꼼히 메우면 효과가 커요.`,
       scene:S=>scene2(70,70-leak(45,GAP_[S.gp]),{w:30,thick:30,m:"card",gap:[0,4,14,34][S.gp]})},
      {n:"두 가지 소리",k:"직접 해보기",h:"공기 소리와 충격 소리는 달라요",
       b:`<p>말소리처럼 공기를 타면 <b>공기 소리</b>, 바닥을 직접 때려 구조를 타면 <b>충격 소리</b>예요. 층간소음에서 자주 문제예요.</p>`,
       c:S=>ctl(picks("어떤 소리","snd",SND.map(s=>s[0]),S.snd))+`<p>${SND[S.snd][1]?"<b>충격 소리</b>예요. 바닥과 벽이 통째로 떨려서 멀리까지 가요.":"<b>공기 소리</b>예요. 무거운 벽과 틈 막기가 잘 들어요."}</p>`,
       r:`충격 소리는 귀마개처럼 공기를 막는 방법보다 때리는 곳을 푹신하게 하는 게 좋아요.`,
       scene:S=>{ const imp=SND[S.snd][1], up=part("archenv3Wall","fl",0,0,{w:240,d:150,h:30,flat:1,jump:S.snd===2?1:0}); up.z=110; const tv=part("monitor","tv",70,0,{icon:S.snd===1?"play":S.snd===0?"chat":"bell"}); tv.z=140; const me=part("person","me",0,0,{w:50,d:50,h:80,m:"violet"}); return {B:S.snd===2?[me,up]:[me,up,tv],W:[{p:imp?[[-40,20,136],[-115,70,112],[-115,70,40],[-20,20,40]]:[[60,10,180],[190,60,140],[190,60,50],[30,10,50]],tone:imp?"bad":"sun",over:1,arrow:1,flow:go2(1.6,imp?"bad":"sun",3)}],L:[LAB("u",0,0,215,SND[S.snd][0],imp?"bad":"sun",-10),under(me,"아래층"),LAB("kind",imp?-115:190,imp?70:60,100,imp?"구조를 타요":"공기를 타요",imp?"bad":"sun",0)],V:[[0,0,240],[-200,70,0],[230,0,0]]}; }},
      {n:"뜬 바닥",k:"직접 해보기",h:"바닥을 살짝 띄워 떨림을 끊어요",legend:"값은 예시예요. 뜬 바닥이 벽이나 배관에 닿으면 그리로 떨림이 새요.",
       b:`<p>푹신한 층 위에 바닥을 따로 얹어요. 이게 <b>뜬 바닥</b>이에요. 매트와 견줘 봐요.</p>`,
       c:S=>ctl(picks("바닥","fl",FLOOR,S.fl)+picks("위층에서","hit",HIT.map(h=>h[0]),S.hit))+`<p>${!S.fl?"떨림이 콘크리트로 바로 전해져요.":`<b>${HIT[S.hit][2][S.fl]}dB</b> 줄었어요. ${S.hit?"무겁게 쿵 뛰는 소리는 잘 안 줄어요.":"가볍게 딱 치는 소리는 잘 줄어요."}`}</p>`,
       scene:S=>{ const f=part("archenv3Wall","fl",-60,0,{w:240,d:160,h:40,flat:S.fl+1,jump:S.hit}), v=HIT[S.hit][1]-HIT[S.hit][2][S.fl], g=meter("m2",220,v,v>50?"bad":"green"); return {B:[f,g],L:[under(f,FLOOR[S.fl]),above(g,`아래층 ${num(v)}dB`,{tone:v>50?"bad":"ok"})],V:[[0,0,220],[-260,0,0],[260,0,0]]}; }},
      {n:"고치는 순서",k:"직접 해보기",h:"무엇부터 고쳐야 할까요?",legend:"45dB 벽에 1% 틈, 옆집 70dB에서 시작하는 예시예요.",
       b:`<p>옆집 소리가 들려요. 하나씩 눌러 보며 <b>가장 먼저 효과가 나는 것</b>을 찾아보세요.</p>`,
       c:S=>ctl(act("f1",S.f1?"✓ 틈 막기":"틈 막기",!S.f1)+act("f2",S.f2?"✓ 벽 한 겹 띄워 대기":"벽 한 겹 띄워 대기",!S.f2)+act("f3",S.f3?"✓ 옆집 소리 10dB 줄이기":"옆집 소리 10dB 줄이기",!S.f3))+`<p>${!S.f1&&S.f2?"틈이 남아 있어서 덧댄 벽이 <b>거의 소용없어요.</b>":!S.f1?"틈부터 막아 보세요. 지금은 벽이 20dB만 막아요.":S.f2?"틈을 막은 뒤라 덧댄 벽이 <b>제 몫</b>을 해요.":"틈 하나 막았을 뿐인데 25dB나 좋아졌어요."}</p>`,
       scene:S=>{ const f=fixes(S); return scene2(f.src,Math.max(0,f.out),{w:S.f2?60:28,thick:28,m:"card",gap:S.f1?0:14,extra:S.f2}); }}
    ]};
})();
return [AIRCHANGE,STACKVENT,CROSSVENT,REVERB,SOUNDINS];
})();
