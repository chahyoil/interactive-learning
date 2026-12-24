"use strict";
/* ═════════ 3장 궤도 옮기기 ═════════ */

/* 새 부품 셋: orbit3Map(위에서 본 궤도), orbit3Ship(로켓), orbit3Globe(지구와 기운 궤도) */
{
  const f=v=>v.toFixed(1);
  // 바닥 위의 화살표. 머리는 화면에서 그려요.
  const arrow=(a,b,c,wd=3.5)=>{ const s=P(...a), e=P(...b), g=Math.atan2(e[1]-s[1],e[0]-s[0]);
    return `<path class="i" d="M${f(s[0])} ${f(s[1])}L${f(e[0])} ${f(e[1])}" style="fill:none;stroke:${c};stroke-width:${wd};stroke-linecap:round"/><path class="i" d="M${f(e[0]+Math.cos(g)*7)} ${f(e[1]+Math.sin(g)*7)}L${f(e[0]+Math.cos(g+2.5)*11)} ${f(e[1]+Math.sin(g+2.5)*11)}L${f(e[0]+Math.cos(g-2.5)*11)} ${f(e[1]+Math.sin(g-2.5)*11)}Z" style="fill:${c}"/>`; };
  const ball=(a,r,fill,land)=>{ const [x,y]=P(...a), R=r*RX; return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(R)}" style="fill:${fill}"/>`+(land?`<path class="n" d="M${f(x-R*.65)} ${f(y-R*.45)}q${f(R*.4)} ${f(-R*.4)} ${f(R*.8)} ${f(-R*.1)}q${f(R*.1)} ${f(R*.4)} ${f(-R*.3)} ${f(R*.5)}q${f(-R*.1)} ${f(R*.5)} ${f(-R*.3)} ${f(R*.2)}zM${f(x+R*.2)} ${f(y+R*.1)}q${f(R*.4)} ${f(-R*.3)} ${f(R*.6)} ${f(R*.1)}q${f(-R*.1)} ${f(R*.5)} ${f(-R*.4)} ${f(R*.5)}z" style="fill:#77bd8b"/>`:""); };
  const craft=(x,y,z,m)=>cube(x-18,y-4,z+4,12,8,2,MAT.navy)+cube(x-6,y-6,z,12,12,11,MAT[m])+cube(x+6,y-4,z+4,12,8,2,MAT.navy);
  // rings:[{q:점들,c,dash,wd}] balls:[{at,r,c,land}] ships:[{at,m}] arrows:[{a,b,c}]  좌표는 가운데가 (0,0)
  ART.orbit3Map=(w,d,h,o)=>{ const cx=w/2, cy=d/2, at=([x,y],z=2)=>[cx+x,cy+y,z]; let s="";
    for(const r of o.rings||[]) s+=line(r.q.map(q=>at(q)),r.c||"var(--outline)",r.wd||2.4,r.dash?'stroke-dasharray="6 7"':"");
    for(const b of o.balls||[]) s+=ball(at(b.at),b.r,b.c,b.land);
    for(const a of o.arrows||[]) s+=arrow(at(a.a,8),at(a.b,8),a.c,a.wd);
    for(const k of o.ships||[]) s+=craft(cx+k.at[0],cy+k.at[1],4,k.m||"sun");
    return s; };
  SIZE.orbit3Map=[10,10,2];

  // fill: 연료가 남은 비율, stages: 단 수, fire: 불꽃
  ART.orbit3Ship=(w,d,h,o)=>{ const x=w/2, y=d/2, r=w*.34, n=o.stages||1, fill=o.fill??1, base=22, nose=h*.2, len=(h-base-nose)/n; let s="";
    if(o.fire){ const [a,b]=P(x,y,base-6); s+=`<path class="n" d="M${f(a-r*.8)} ${f(b)}Q${f(a-r*.5)} ${f(b+30)} ${f(a)} ${f(b+52)}Q${f(a+r*.5)} ${f(b+30)} ${f(a+r*.8)} ${f(b)}Z" style="fill:var(--sun)"/>`; }
    s+=cyl(x,y,base-14,r*.6,14,MAT.navy);
    for(let i=0;i<n;i++){ const z=base+i*len, body=len-5, k=Math.max(0,Math.min(1,fill));
      if(k>0) s+=cyl(x,y,z,r,body*k,MAT.sun); if(k<1) s+=cyl(x,y,z+body*k,r,body*(1-k),MAT.white); s+=cyl(x,y,z+body,r*.92,5,MAT.navy); }
    const T=base+n*len, [a,b]=P(x,y,T), R=r*RX, [,t]=P(x,y,T+nose);
    return s+`<path d="M${f(a-R)} ${f(b)}Q${f(a-R*.8)} ${f(t+nose*.35)} ${f(a)} ${f(t)}Q${f(a+R*.8)} ${f(t+nose*.35)} ${f(a+R)} ${f(b)}A${f(R)} ${f(r*RY)} 0 0 1 ${f(a-R)} ${f(b)}Z" style="fill:var(--acc)"/>`; };
  SIZE.orbit3Ship=[70,70,210];

  // rad: 지구 크기, rings:[{lat 또는 tilt,r,c}] spots:[{lat,lon,c}]
  ART.orbit3Globe=(w,d,h,o)=>{ const x=w/2, y=d/2, R=o.rad||80, rad=Math.PI/180;
    const seg=(q,c,front,wd)=>{ let s="", run=[]; const out=()=>{ if(run.length>1) s+=line(run,c,wd,front?"":'stroke-dasharray="4 6" opacity=".45"'); run=[]; };
      q.forEach(p=>{ if((p[0]+p[1]+p[2]>=0)===front) run.push([x+p[0],y+p[1],p[2]]); else out(); }); out(); return s; };
    const rings=(o.rings||[]).map(g=>({c:g.c||"var(--outline)",wd:g.wd||2.6,surf:g.lat!==undefined,q:seq(73,i=>{ const t=i*5*rad; if(g.lat!==undefined){ const r=R*Math.cos(g.lat*rad); return [r*Math.cos(t),r*Math.sin(t),R*Math.sin(g.lat*rad)]; } const a=g.r||R*1.35, k=(g.tilt||0)*rad; return [a*Math.cos(t),a*Math.sin(t)*Math.cos(k),a*Math.sin(t)*Math.sin(k)]; })}));
    let s=rings.filter(g=>!g.surf).map(g=>seg(g.q,g.c,false,g.wd)).join("")+ball([x,y,0],R,"#7fb8e8",1)+line([[x,y,-R*1.25],[x,y,-R]],"var(--outline)",2)+line([[x,y,R],[x,y,R*1.3]],"var(--outline)",2)+rings.map(g=>seg(g.q,g.c,true,g.wd)).join("");
    for(const p of o.spots||[]){ const c=Math.cos(p.lat*rad)*R, q=[c*Math.cos(p.lon*rad),c*Math.sin(p.lon*rad),R*Math.sin(p.lat*rad)]; if(q[0]+q[1]+q[2]>=0) s+=disc(x+q[0],y+q[1],q[2],7,p.c||"var(--bad)"); }
    return s; };
  SIZE.orbit3Globe=[10,10,10];
}

/* ───── 3장에서 함께 쓰는 계산 ───── */
const [HOHMANN,ROCKETEQ,GEOTRANS,PLANESHIFT,RENDEZVOUS]=(()=>{
  const MU=398600, RE=6378, SUNMU=1.327e11, AU=1.496e8, GEO=42164, DEG=Math.PI/180, TAU=2*Math.PI;
  const vc=(r,mu=MU)=>Math.sqrt(mu/r), period=(a,mu=MU)=>TAU*Math.sqrt(a**3/mu);
  const hoh=(r1,r2,mu=MU)=>{ const a=(r1+r2)/2, vp=Math.sqrt(mu*(2/r1-1/a)), va=Math.sqrt(mu*(2/r2-1/a)); return {a,vp,va,d1:vp-vc(r1,mu),d2:vc(r2,mu)-va,t:period(a,mu)/2}; };
  const k2=v=>v.toFixed(2), alt=r=>num(r-RE)+"km", hrs=s=>s<5400?Math.round(s/60)+"분":(s/3600).toFixed(1)+"시간";
  const NOTE="계산한 값이에요. 그림의 크기는 실제 비율이 아니에요.";

  // 궤도 위의 점
  const pol=(r,t)=>[r*Math.cos(t),r*Math.sin(t)];
  const circ=(r,from=0,to=TAU)=>seq(91,i=>pol(r,from+(to-from)*i/90));
  // 가까운 점 rp(방향 th), 먼 점 ra인 타원에서 가까운 점부터 잰 각 nu
  const ept=(rp,ra,th,nu)=>{ const e=(ra-rp)/(ra+rp); return pol(rp*(1+e)/(1+e*Math.cos(nu)),th+nu); };
  const oval=(rp,ra,th,from=0,to=TAU)=>seq(91,i=>ept(rp,ra,th,from+(to-from)*i/90));
  const nuOf=(M,e)=>{ let E=M; for(let i=0;i<10;i++) E-=(E-e*Math.sin(E)-M)/(1-e*Math.cos(E)); return 2*Math.atan2(Math.sqrt(1+e)*Math.sin(E/2),Math.sqrt(1-e)*Math.cos(E/2)); };
  // 진행 방향 화살표
  const push=(at,len,c="var(--bad)")=>{ const r=Math.hypot(...at)||1; return {a:at,b:[at[0]-at[1]/r*len,at[1]+at[0]/r*len],c}; };
  const EARTH={at:[0,0],r:30,c:"#7fb8e8",land:1}, SUN={at:[0,0],r:24,c:"var(--sun)"};
  const map=o=>({...part("orbit3Map","map",0,0,o)});
  const view=R=>[pol(R,-45*DEG),pol(R,135*DEG),pol(R,45*DEG),pol(R,225*DEG)].map(q=>[...q,0]);
  const tag=(id,r,deg,text,o={})=>{ const [x,y]=pol(r,deg*DEG); return {id,x,y,z:8,dy:0,text,tone:"mute",...o}; };
  const TH=135*DEG, ACC="var(--acc)", SC="var(--sun-d)", GR="#55a66d", BAD="var(--bad)", MUTE="#93a3b6";
  // 두 원과 그 사이 그림의 기본 모양
  const two=(extra={},L=[],r1=80,r2=180)=>({B:[map({balls:[extra.body||EARTH,...(extra.balls||[])],rings:[{q:circ(r1),c:ACC},{q:circ(r2),c:GR},...(extra.rings||[])],ships:extra.ships,arrows:extra.arrows})],L,V:view(r2+30)});
  const lesson=o=>({...o,hud:S=>o.steps[S.step].hud(S)});
  const bars3=(items,unit,o={})=>{ const sp=o.sp||150, B=items.map(([t,v,m],i)=>part("bar","b"+i,(i-(items.length-1)/2)*sp,0,{w:o.w||80,d:70,h:Math.max(4,v*unit),m,grow:1,delay:i*60})); return {B,L:B.map((b,i)=>(i===o.low?under:above)(b,items[i][0],{tone:items[i][3]||"mute"})),V:[[0,0,o.top||190]]}; };

  /* ═════ 호만 전이 ═════ */
  const HOHMANN=(()=>{
    const R1=80, R2=180, W=1.6, MARS=1.524, mars=hoh(AU,MARS*AU,SUNMU), DAYS=mars.t/86400;
    const nMars=360/(365.25*Math.pow(MARS,1.5)), lead=180-nMars*DAYS;
    const fresh=S=>Object.assign(S,{b:0,ang:200*DEG,M:0,th:0,early:0});
    const pos=S=>S.b===0?pol(R1,S.ang):S.b===1?ept(R1,R2,S.th,nuOf(S.M,(R2-R1)/(R2+R1))):pol(R2,S.ang);
    const R7=7000, spd=(()=>{ const h=hoh(R7,42000); return [["안쪽 원",vc(R7)],["1차 불 직후",h.vp],["타원 먼 끝",h.va],["2차 불 직후",vc(42000)]]; })();
    const ORDER=[["안 → 먼 끝","두 번 다 <b>앞으로</b> 밀었어요. 타원을 타고 올라가 바깥 원에 잘 올라탔어요."],["한 번만","두 번째 불이 없어요. 타원을 계속 돌아 <b>처음 자리로 돌아와요.</b>"],["연달아 두 번","같은 자리에서 또 밀면 타원만 더 길어져요. 먼 끝이 바깥 원을 <b>지나쳐요.</b>"],["밖에서 뒤로","바깥 원에서 <b>뒤로</b> 밀면 안쪽으로 내려가는 타원이 돼요. 거꾸로 가는 호만 전이예요."]];
    return lesson({id:"hohmann",title:"호만 전이",sub:"두 원 궤도를 타원 하나로 이어요. 불은 두 번만 켜요.",legend:NOTE,key:"Hohmann 전이 궤도 델타v 화성 타원",
      init:()=>fresh({step:0,near:110,far:140,r2:42000,r3:20000,day:0,order:0,at:0}),
      enter:S=>{ fresh(S); S.day=0; },
      acts:{fly:(S,dt)=>{ if(S.b===1){ const n=W*Math.pow(R1/((R1+R2)/2),1.5); S.M=Math.min(Math.PI,S.M+n*dt); if(S.M>=Math.PI){ S.early=0; return false; } } else S.ang+=W*(S.b?Math.pow(R1/R2,1.5):1)*dt; },
        fire:S=>{ if(S.b===0){ S.b=1; S.th=S.ang; S.M=0; } else if(S.b===1){ if(S.M<Math.PI) S.early=1; else { S.b=2; S.ang=S.th+Math.PI; } } else fresh(S); }},
      goals:[["타원이 두 원에 닿는 조건",1],["불을 켜는 두 순간",2],["속도 변화 계산하기",3],["걸리는 시간 구하기",4],["불 켜는 곳 판정하기",6],["빨라졌다 느려지는 까닭",7]],
      steps:[
        {n:"두 궤도",k:"개념",h:"낮은 원에서 높은 원으로",
         b:`<p>지구를 도는 길을 위층과 아래층이라고 해 봐요. 아래층 우주선을 위층으로 옮기고 싶어요.</p><p>곧장 위로 솟지 않고, 두 층에 걸친 <b>타원</b>을 타고 가요.</p>`,
         r:`1925년에 발터 호만이 정리해서 호만 전이라고 불러요. 연료를 아끼는 대표 방법이에요.`,
         hud:()=>[["아래 원",alt(R7),0],["위 원",alt(42000),1]],
         scene:()=>two({ships:[{at:pol(R1,200*DEG)}],rings:[{q:oval(R1,R2,TH),c:SC,dash:1}]},[tag("a",R1,45,"아래 궤도"),tag("b",R2,225,"위 궤도"),tag("c",R2,-45,"이어 주는 타원",{tone:"sun",dy:-24})])},
        {n:"타원 그리기",k:"직접 해보기",h:"양 끝이 두 원에 닿게 해요",
         b:`<p>지구는 타원의 한 <b>초점</b>에 있어요. 타원의 가까운 끝과 먼 끝을 정해서 두 원을 이어 보세요.</p>`,
         c:S=>ctl(range("가까운 끝","near",S.near,50,180,10,S.near===R1?"아래 원에 닿음":S.near<R1?"아래 원 안쪽":"아래 원 바깥","지구 쪽","바깥")+range("먼 끝","far",S.far,80,210,10,S.far===R2?"위 원에 닿음":S.far<R2?"위 원 안쪽":"위 원 바깥","지구 쪽","바깥"))+`<p>${S.near===R1&&S.far===R2?"<b>완성!</b> 두 원에 살짝 스치듯 닿아요. 이게 전이 타원이에요.":S.near>S.far?"가까운 끝이 더 멀어졌어요. 두 값을 바꿔 보세요.":S.near===S.far?"두 끝이 같으면 타원이 아니라 원이에요.":"두 끝이 각각 두 원에 딱 닿게 맞춰 보세요."}</p>`,
         hud:S=>[["아래 원과",S.near===R1?"닿아요":"안 닿아요",S.near===R1?0:1],["위 원과",S.far===R2?"닿아요":"안 닿아요",S.far===R2?0:1]],
         scene:S=>{ const rp=Math.min(S.near,S.far), ra=Math.max(S.near,S.far), ok=S.near===R1&&S.far===R2; return two({rings:[{q:oval(S.near,S.far,TH),c:ok?SC:BAD,wd:3.5}]},[tag("n",S.near,135,"가까운 끝",{tone:"sun",dy:24}),tag("f",S.far,-45,"먼 끝",{tone:"sun",dy:-24})]); }},
        {n:"불 두 번",k:"직접 해보기",h:"불을 켜면 길이 바로 바뀌어요",
         b:`<p>우주선을 움직이고 불을 켜 보세요. 첫 불은 원을 타원으로, 먼 끝의 둘째 불은 타원을 큰 원으로 바꿔요.</p>`,
         c:S=>ctl(playBtn("fly","움직이기",16)+act("fire",["첫 번째 불 켜기","두 번째 불 켜기","처음부터"][S.b],1))+`<p>${S.b===0?"아래 원을 돌고 있어요. 아무 때나 불을 켜면 그 자리가 타원의 가까운 끝이 돼요.":S.b===2?"<b>위 원에 올라탔어요.</b> 불은 두 번, 그 사이에는 엔진을 끄고 갔어요.":S.M>=Math.PI?"먼 끝에 왔어요. 여기서 두 번째 불을 켜세요.":S.early?"아직이에요. <b>먼 끝</b>에 닿을 때까지 움직여요.":"길이 타원으로 바뀌었어요. 움직여서 먼 끝까지 가요."}</p>`,
         r:`실제 엔진은 몇 분쯤 켜지만, 도는 시간에 비해 짧아서 한순간으로 보고 계산해요.`,
         hud:S=>[["켠 횟수",S.b+"번",0],["지금 길",["아래 원","타원","위 원"][S.b],1]],
         scene:S=>{ const at=pos(S), path=S.b===0?{q:circ(R1),c:SC,wd:4}:S.b===1?{q:oval(R1,R2,S.th),c:SC,wd:4}:{q:circ(R2),c:SC,wd:4}; return two({rings:[path],ships:[{at}]},[tag("s",R2,225,["아래 원","전이 타원","위 원"][S.b],{tone:"sun",dy:-20})]); }},
        {n:"속도 변화",k:"직접 해보기",h:"얼마나 더 밀어야 할까요?",
         b:`<p>불로 바꾼 속도를 <b>Δv</b>(델타 브이)라고 해요. 반지름 7,000km 원에서 출발해 목표를 바꿔 보세요.</p>`,
         c:S=>{ const h=hoh(R7,S.r2); return ctl(range("목표 원의 반지름","r2",S.r2,10000,42000,2000,num(S.r2)+"km","가깝게","멀리"))+`<p>첫 불 ${k2(h.vp)} − ${k2(vc(R7))} = <b>${k2(h.d1)}</b><br>둘째 불 ${k2(vc(S.r2))} − ${k2(h.va)} = <b>${k2(h.d2)}</b> (km/s)</p>`; },
         r:`속도는 v = √(GM(2/r − 1/a))로 구해요. a는 타원 긴지름의 절반이에요.`,
         hud:S=>{ const h=hoh(R7,S.r2); return [["첫 번째 Δv",k2(h.d1)+" km/s",0],["두 번째 Δv",k2(h.d2)+" km/s",0],["합",k2(h.d1+h.d2)+" km/s",1]]; },
         scene:S=>{ const r2=80+S.r2/42000*110, h=hoh(R7,S.r2), a=pol(80,TH), b=pol(r2,-45*DEG); return two({rings:[{q:oval(80,r2,TH,0,Math.PI),c:SC,wd:3.5}],arrows:[push(a,h.d1*30),push(b,h.d2*30)]},[tag("n",80,135,`Δv ${k2(h.d1)}`,{tone:"bad",dy:36}),tag("f",r2,-45,`Δv ${k2(h.d2)}`,{tone:"bad",dy:34})],80,r2); }},
        {n:"걸리는 시간",k:"직접 해보기",h:"타원 반 바퀴만큼 걸려요",
         b:`<p>케플러 제3법칙으로 타원 한 바퀴 시간을 구해요. 전이는 가까운 끝에서 먼 끝까지라 <b>그 절반</b>이에요.</p>`,
         c:S=>{ const h=hoh(R7,S.r3); return ctl(range("목표 원의 반지름","r3",S.r3,10000,42000,2000,num(S.r3)+"km","가깝게","멀리"))+`<p>a = (7,000 + ${num(S.r3)}) ÷ 2 = <b>${num(h.a)}km</b><br>반 바퀴 = π√(a³/GM) = <b>${hrs(h.t)}</b></p>`; },
         r:`목표가 멀수록 타원이 커져요. 길도 길어지고 평균 속도도 느려져 더 오래 걸려요.`,
         hud:S=>{ const h=hoh(R7,S.r3); return [["타원 한 바퀴",hrs(2*h.t),0],["전이 시간",hrs(h.t),1]]; },
         scene:S=>{ const r2=80+S.r3/42000*110; return two({rings:[{q:oval(80,r2,TH,0,Math.PI),c:SC,wd:4},{q:oval(80,r2,TH,Math.PI,TAU),c:MUTE,dash:1}],ships:[{at:pol(r2,-45*DEG)}]},[tag("n",80,135,"출발",{dy:28}),tag("f",r2,-45,`${hrs(hoh(R7,S.r3).t)} 뒤 도착`,{tone:"sun",dy:-30})],80,r2); }},
        {n:"화성 가기",k:"직접 해보기",h:"도착하는 날을 맞혀 보세요",
         b:`<p>태양 둘레에서도 똑같아요. 지구 궤도에서 화성 궤도로 가요. 화성도 움직이니 <b>만나는 날</b>을 찾아보세요.</p>`,
         c:S=>ctl(range("떠난 뒤 날짜","day",S.day,0,330,1,S.day+"일","출발","330일"))+`<p>${Math.abs(S.day-DAYS)<=3?`<b>만났어요!</b> 약 ${Math.round(DAYS)}일, 여덟아홉 달이에요.`:S.day<DAYS?"아직 가는 중이에요. 화성은 앞에서 돌고 있어요.":"우주선은 먼 끝에 닿았어야 해요. 날짜를 되돌려 보세요."}</p>`,
         r:`두 궤도를 같은 평면의 원으로 본 어림이에요. 실제 여행은 대략 6~9개월로 다양해요.`,
         hud:S=>[["날짜",S.day+"일째",0],["우주선",Math.abs(S.day-DAYS)<=3?"화성 도착":S.day<DAYS?"가는 중":"지나친 날짜",1]],
         scene:S=>{ const M=Math.min(Math.PI,S.day/DAYS*Math.PI), e=(MARS-1)/(MARS+1), r2=110*MARS, ship=ept(110,r2,TH,nuOf(M,e)), mAng=TH+(lead+nMars*S.day)*DEG, eAng=TH+360/365.25*S.day*DEG; return two({body:SUN,balls:[{at:pol(110,eAng),r:9,c:"#7fb8e8"},{at:pol(r2,mAng),r:8,c:BAD}],rings:[{q:oval(110,r2,TH,0,Math.PI),c:SC,dash:1}],ships:[{at:ship}]},[tag("e",110,eAng/DEG,"지구",{dy:30}),tag("m",r2,mAng/DEG,"화성",{tone:"bad",dy:-28})],110,r2); }},
        {n:"순서 판정",k:"직접 해보기",h:"불을 다른 곳에서 켜면요?",
         b:`<p>목표는 안쪽 원에서 바깥 원으로 옮기는 거예요. 방법마다 어떤 길이 되는지 먼저 짐작하고 눌러 보세요.</p>`,
         c:S=>ctl(picks("불을 켜는 방법","order",ORDER.map(o=>o[0]),S.order))+`<p>${ORDER[S.order][1]}</p>`,
         r:`같은 불이라도 켜는 곳에 따라 길이 달라져요. 바뀌는 건 주로 그 자리의 반대편이에요.`,
         hud:S=>[["결과",["바깥 원 도착","처음으로 되돌아옴","바깥 원을 지나침","안쪽 원 도착"][S.order],1]],
         scene:S=>{ const o=S.order, path=o===0?[{q:oval(R1,R2,TH,0,Math.PI),c:SC,wd:4},{q:circ(R2),c:SC,dash:1,wd:3.5}]:o===1?[{q:oval(R1,R2,TH),c:SC,wd:4}]:o===2?[{q:oval(R1,215,TH),c:BAD,wd:4}]:[{q:oval(R1,R2,TH,Math.PI,TAU),c:SC,wd:4},{q:circ(R1),c:SC,dash:1,wd:3.5}], at=o===3?pol(R2,-45*DEG):pol(R1,TH); return two({rings:path,ships:[{at}]},[tag("k",o===3?R2:R1,o===3?-45:135,o===3?"여기서 뒤로":o===2?"여기서 두 번":"여기서 앞으로",{tone:"sun",dy:30})]); }},
        {n:"속도 역설",k:"직접 해보기",h:"더 밀었는데 결국 느려져요",
         b:`<p>앞으로 두 번 밀었는데 위 원의 속도는 처음보다 작아요. 어디서 속도를 잃었는지 따라가 보세요.</p>`,
         c:S=>ctl(picks("어느 순간인가요?","at",spd.map(s=>s[0]),S.at))+`<p>${["낮은 원은 지구에 가까워 빠르게 돌아요.","첫 불로 <b>더 빨라졌어요.</b>","타원을 오르는 동안 지구가 뒤에서 당겨 <b>크게 느려졌어요.</b>","둘째 불로 조금 되찾았지만, 처음보다는 느려요."][S.at]}</p>`,
         r:`언덕을 오르는 공과 같아요. 속도를 높이(위치에너지)와 바꾼 셈이라 에너지는 늘었어요.`,
         hud:S=>[["지금 속도",k2(spd[S.at][1])+" km/s",1],["반지름",num(S.at<2?R7:42000)+"km",0]],
         scene:S=>bars3(spd.map(([t,v],i)=>[`${k2(v)}`,v,i===S.at?"sun":"acc",i===S.at?"sun":"mute"]),19,{sp:135,top:220})}
      ]});
  })();

  /* ═════ 로켓 방정식 ═════ */
  const ROCKETEQ=(()=>{
    const VE=3, dv=(R,ve=VE)=>ve*Math.log(R);
    // 80kg짜리 짐 없는 수레 100kg에 20kg 짐 5개
    const thrown=n=>seq(n,i=>3*20/(200-20*i)).reduce((a,b)=>a+b,0);
    const ENG=[["고체 연료",2.7],["등유",3.4],["수소",4.4],["이온",30]];
    // 전체 100t, 실은 짐 2t, 각 단의 10%는 빈 통, 분사 속도 3.3km/s
    const staged=n=>{ const each=98/n; let m=100, v=0; for(let i=0;i<n;i++){ const fuel=each*.9; v+=3.3*Math.log(m/(m-fuel)); m-=each; } return v; };
    const ship=(o={},x=0,id="rk")=>part("orbit3Ship",id,x,0,o);
    return lesson({id:"rocket-equation",title:"로켓이 낼 수 있는 속도",sub:"뒤로 내보낸 만큼 앞으로 가요. 연료가 곧 속도 예산이에요.",legend:NOTE,key:"치올콥스키 로켓 방정식 질량비 분사 속도 다단",
      init:()=>({step:0,n:0,R:4,fuel:50,eng:1,goal:3,st:1}), enter:S=>{ S.n=0; },
      acts:{toss:S=>{ S.n=S.n>=5?0:S.n+1; }},
      goals:[["던지면 밀리는 까닭",1],["질량비로 속도 구하기",2],["분사 속도의 힘",4],["연료가 연료를 부르기",5],["단을 나누는 이유",6]],
      steps:[
        {n:"밀어내기",k:"개념",h:"짚을 곳이 없어도 앞으로 가요",
         b:`<p>얼음 위에서 가방을 뒤로 던지면 몸이 앞으로 밀려요. 땅을 차지 않아도요.</p><p>로켓도 뜨거운 기체를 <b>뒤로 내보내며</b> 그 반대로 가요.</p>`,
         r:`그래서 공기가 없는 우주에서도 로켓은 움직여요. 밀 상대는 내보내는 기체예요.`,
         hud:()=>[["내보내는 것","뒤로",0],["로켓","앞으로",1]],
         scene:()=>{ const a=ship({fire:1}), b=part("person","me",-200,80,{h:70,w:44,d:44}), c=part("pack","bag",-290,130,{m:"sun",w:40,d:36,h:28}); return {B:[a,b,c],L:[above(a,"로켓"),above(b,"얼음 위의 나",{dy:-30}),under(c,"던진 가방")],W:[{p:[[-228,95,4],[-268,118,4]],tone:"sun",arrow:1}]}; }},
        {n:"짐 던지기",k:"직접 해보기",h:"던질수록 한 번의 효과가 커져요",
         b:`<p>100kg 수레에 20kg 짐이 5개 있어요. 하나씩 초속 3m로 뒤로 던져요. 전체 <b>운동량</b>은 그대로예요.</p>`,
         c:S=>ctl(act("toss",S.n>=5?"다시 싣기":"짐 하나 던지기"))+`<p>${!S.n?"지금은 모두 멈춰 있어요.":`이번에 얻은 속도는 3 × 20 ÷ ${200-20*(S.n-1)} = <b>${k2(thrown(S.n)-thrown(S.n-1))}m/s</b>예요.${S.n>1?" 수레가 가벼워져서 점점 커져요.":""}`}</p>`,
         r:`던진 속도는 던진 직후의 수레에서 본 값이에요.`,
         hud:S=>[["수레와 짐",200-20*S.n+"kg",0],["수레 속도",k2(thrown(S.n))+" m/s",1]],
         scene:S=>{ const cart=part("pad","cart",60,0,{w:240,d:100,h:30,m:"acc"}), load=seq(5-S.n,i=>part("pack","l"+i,-10+i*44,0,{z:30,m:"sun"})), out=seq(S.n,i=>part("pack","l"+(4-i),-280+(S.n-1-i)*48,0,{m:"card"})); return {B:[cart,...load,...out],L:[under(cart,`속도 ${k2(thrown(S.n))} m/s`,{tone:"sun"}),...(S.n?[{id:"o",x:-240,y:0,z:28,dy:-42,text:`던진 짐 ${S.n}개`,tone:"mute"}]:[])],V:[[-310,0,0],[200,0,90]]}; }},
        {n:"방정식",k:"직접 해보기",h:"처음 무게 ÷ 나중 무게",
         b:`<p>아주 잘게 계속 던지면 식이 하나 나와요. <b>Δv = vₑ × ln(m₀/m_f)</b>. ln은 자연로그, vₑ는 분사 속도예요.</p>`,
         c:S=>ctl(range("질량비 (처음 ÷ 나중)","R",S.R,1,20,1,S.R+"배","연료 없음","거의 연료"))+`<p>3 × ln ${S.R} = <b>${k2(dv(S.R))}km/s</b>. ${S.R===1?"내보낼 연료가 없으니 속도도 그대로예요.":"질량비를 두 배로 해도 속도는 두 배가 안 돼요."}</p>`,
         r:`치올콥스키 로켓 방정식이라고 해요. 중력과 공기 저항으로 잃는 양은 빠져 있어요.`,
         hud:S=>[["질량비",S.R+"배",0],["Δv",k2(dv(S.R))+" km/s",1]],
         scene:S=>{ const a=ship({fill:1-1/S.R},-140), b=chart([2,4,8,16].map(r=>dv(r)),{x:30,sp:70,w:44,d:44,unit:22,id:"d",tone:i=>[2,4,8,16][i]===S.R?"sun":"acc"}); return {B:[a,...b],L:[under(a,"노란 곳이 연료"),...b.map((x,i)=>(i%2?under:above)(x,`${[2,4,8,16][i]}배`,{tone:[2,4,8,16][i]===S.R?"sun":"mute"}))]}; }},
        {n:"연료 90%",k:"직접 해보기",h:"무게의 대부분이 연료라면?",
         b:`<p>이번에는 처음 무게 가운데 <b>연료가 차지하는 비율</b>을 바꿔요. 분사 속도는 초속 3km예요.</p>`,
         c:S=>{ const R=100/(100-S.fuel); return ctl(range("연료의 비율","fuel",S.fuel,0,95,5,S.fuel+"%","없음","95%"))+`<p>남는 무게는 ${100-S.fuel}%라 질량비는 ${k2(R)}배, Δv는 <b>${k2(dv(R))}km/s</b>예요. ${S.fuel===95?"7.8km/s를 넘지만 통과 짐은 겨우 5%예요.":S.fuel===90?"90%인데도 궤도 속도 약 7.8km/s에 못 미쳐요.":""}</p>`; },
         r:`음료 캔은 내용물이 90%를 넘어요. 로켓도 그만큼 얇은 통에 연료를 채워요.`,
         hud:S=>[["연료",S.fuel+"%",0],["Δv",k2(dv(100/(100-S.fuel)))+" km/s",1]],
         scene:S=>{ const a=ship({fill:S.fuel/95},-110), b=part("bar","dv",100,0,{h:Math.max(4,dv(100/(100-S.fuel))*20),m:"sun",grow:1}), c=part("bar","leo",220,0,{h:156,m:"steel",grow:1}); return {B:[a,b,c],L:[under(a,`연료 ${S.fuel}%`),above(b,`${k2(dv(100/(100-S.fuel)))}`,{tone:"sun"}),above(c,"7.8"),under(b,"얻는 속도"),under(c,"궤도 속도")],V:[[100,0,200]]}; }},
        {n:"분사 속도",k:"직접 해보기",h:"빨리 내보낼수록 유리해요",
         b:`<p>같은 연료라도 더 빠르게 내보내면 더 많이 밀려요. 질량비를 <b>5배</b>로 똑같이 두고 엔진을 바꿔 보세요.</p>`,
         c:S=>{ const [t,v]=ENG[S.eng]; return ctl(picks("엔진 종류","eng",ENG.map(e=>e[0]),S.eng))+`<p>분사 속도 약 ${v}km/s라서 Δv = <b>${k2(dv(5,v))}km/s</b>예요. ${S.eng===3?"대신 미는 힘이 아주 약해서 땅에서는 못 떠요.":"Δv는 분사 속도에 딱 비례해요."}</p>`; },
         r:`분사 속도는 진공에서의 대략값이에요. 이온 엔진은 탐사선이 우주에서 오래 켜는 데 써요.`,
         hud:S=>[["분사 속도","약 "+ENG[S.eng][1]+" km/s",0],["Δv",k2(dv(5,ENG[S.eng][1]))+" km/s",1]],
         scene:S=>{ const B=chart(ENG.map(e=>dv(5,e[1])),{sp:130,w:76,d:66,unit:4,id:"e",tone:i=>i===S.eng?"sun":"acc"}); return {B,L:B.map((b,i)=>above(b,`${ENG[i][0]} ${Math.round(dv(5,ENG[i][1])*10)/10}`,{tone:i===S.eng?"sun":"mute"})),V:[[0,0,215]]}; }},
        {n:"연료의 연료",k:"직접 해보기",h:"연료를 실어 나를 연료도 필요해요",
         b:`<p>짐과 빈 통을 합쳐 <b>1톤</b>이에요. 원하는 속도를 올리면 연료가 몇 톤 필요할까요? 분사 속도는 초속 3km예요.</p>`,
         c:S=>{ const fuel=Math.exp(S.goal/VE)-1; return ctl(range("원하는 Δv","goal",S.goal,1,10,1,S.goal+" km/s","1","10"))+`<p>필요한 연료는 e<sup>${S.goal}/3</sup> − 1 = <b>${fuel.toFixed(1)}톤</b>이에요. ${S.goal>=7?"조금 더 원할 뿐인데 연료가 훌쩍 늘어요.":"속도를 3km/s 더할 때마다 전체 무게가 약 2.7배가 돼요."}</p>`; },
         r:`실제로는 연료가 늘면 통도 커져서 더 불리해요. 여기서는 통 무게를 고정했어요.`,
         hud:S=>[["실어 보내는 것","1톤",0],["연료",(Math.exp(S.goal/VE)-1).toFixed(1)+"톤",1]],
         scene:S=>{ const fuel=Math.exp(S.goal/VE)-1, n=Math.ceil(fuel), B=seq(n,i=>part("pack","f"+i,-150+(i%7)*50,-100+Math.floor(i/7)*50,{m:"sun",delay:i*12})), a=part("pack","pay",-260,0,{w:56,d:52,h:48,m:"acc"}); return {B:[a,...B],L:[under(a,"짐 1톤"),{id:"f",x:0,y:-100,z:30,dy:-46,text:`연료 ${fuel.toFixed(1)}톤`,tone:"sun"}],V:[[-270,-110,70],[190,110,0]]}; }},
        {n:"단 나누기",k:"직접 해보기",h:"다 쓴 통은 버리고 가요",
         b:`<p>전체 100톤, 짐 2톤이에요. 로켓을 여러 <b>단</b>으로 나누고 다 쓴 단의 빈 통을 버려요. 몇 단이 좋을까요?</p>`,
         c:S=>ctl(picks("단 수","st",["1단","2단","3단"],S.st))+`<p>Δv 합계는 <b>${k2(staged(S.st+1))}km/s</b>예요. ${S.st?`1단보다 ${k2(staged(S.st+1)-staged(1))}km/s 더 얻어요.`:"빈 통을 끝까지 끌고 가야 해요."}</p>`,
         r:`단을 늘릴수록 더 얻는 양은 줄고 구조는 복잡해져요. 그래서 2~3단이 흔해요.`,
         legend:"각 단의 10%를 빈 통, 분사 속도를 3.3km/s로 둔 모형이에요.",
         hud:S=>[["단 수",S.st+1+"단",0],["Δv",k2(staged(S.st+1))+" km/s",1]],
         scene:S=>{ const a=ship({stages:S.st+1},-150,"rk"+S.st), B=[1,2,3].map((n,i)=>part("bar","s"+i,20+i*110,0,{h:staged(n)*18,m:i===S.st?"sun":"acc",grow:1})); return {B:[a,...B],L:[under(a,`${S.st+1}단 로켓`),...B.map((b,i)=>(i===1?under:above)(b,`${i+1}단 ${k2(staged(i+1))}`,{tone:i===S.st?"sun":"mute"}))],V:[[20,0,205]]}; }},
        {n:"속도 예산",k:"개념",h:"Δv는 여행에 쓰는 돈이에요",
         b:`<p>목적지마다 필요한 Δv가 있어요. 로켓이 가진 Δv가 그보다 커야 갈 수 있어요.</p><p>flight 앱의 로켓이 나는 힘을 여기서는 <b>속도 예산</b>으로 센 거예요.</p>`,
         r:`낮은 궤도까지는 중력과 공기로 잃는 몫을 더해 대략 9~10km/s가 필요해요.`,
         hud:()=>[["낮은 궤도까지","대략 9~10 km/s",1]],
         scene:()=>bars3([["낮은 궤도 약 9.4",9.4,"acc"],["정지궤도로 더 3.9",3.9,"sun"],["3단 모형 9.3",staged(3),"green"]],18,{sp:165,top:215,low:1})}
      ]});
  })();

  /* ═════ 정지궤도 ═════ */
  const GEOTRANS=(()=>{
    const LEO=RE+400, H=hoh(LEO,GEO), DAY=86164, R1=80, R2=185;
    // 먼 점에서 속도를 add만큼 더했을 때 반대쪽 끝의 반지름
    const other=add=>{ const v=H.va+add, a=1/(2/GEO-v*v/MU); return Math.min(GEO,2*a-GEO); };
    const draw_=r=>R1+(r-LEO)/(GEO-LEO)*(R2-R1);
    const USE=[["방송·날씨 감시","정지궤도",2],["길 찾기 신호","중간 궤도",1],["가까이 찍는 사진","낮은 궤도",0]], ORB=["낮은 궤도","중간 궤도","정지궤도"];
    const WHY=["낮아서 땅이 자세히 보이고 신호도 빨라요. 대신 금방 지나가요.","약 2만 km 높이예요. 수십 개면 어디서나 여러 개가 보여요.","한곳에 떠 있어 넓은 지역을 계속 봐요. 멀어서 신호는 늦어요."];
    return lesson({id:"geo-transfer",title:"낮은 궤도에서 정지궤도로",sub:"400km에서 약 3만 6천 km까지, 두 번 밀고 하늘의 한 점에 머물러요.",legend:NOTE,key:"GEO LEO 정지위성 전이 궤도 안테나",
      init:()=>({step:0,h:2000,f1:0,add:0,sum:-1,t:0,orb:0,h2:2000,dish:0,job:0,pick:-1}),
      enter:S=>{ S.f1=0; S.add=0; S.sum=-1; }, changed:(S,k)=>{ if(k==="job") S.pick=-1; },
      acts:{fire:S=>{ S.f1=S.f1?0:1; }},
      goals:[["가야 할 높이",0],["두 번의 속도 변화",2],["총 속도 변화 더하기",3],["하늘의 한 점에 머물기",5],["쓰임에 맞는 궤도",7]],
      steps:[
        {n:"목표",k:"직접 해보기",h:"얼마나 높이 올라갈까요?",
         b:`<p>출발은 땅에서 <b>400km</b> 높이의 원 궤도예요. 목표 높이를 끝까지 올려 정지궤도를 찾아보세요.</p>`,
         c:S=>ctl(range("목표 높이","h",S.h,400,35800,200,num(S.h)+"km","400km","35,800km"))+`<p>${S.h>=35600?"<b>정지궤도 높이</b>예요. 약 3만 6천 km로 지구 지름의 세 배쯤이에요.":S.h===400?"지금 있는 곳이에요. 지구 반지름 6,378km에 비하면 아주 낮아요.":`여기 원 궤도의 속도는 <b>${k2(vc(RE+S.h))}km/s</b>예요.`}</p>`,
         r:`땅에서 400km는 서울과 부산 사이 거리쯤이에요.`,
         hud:S=>[["목표 높이",num(S.h)+"km",1],["그곳의 원 속도",k2(vc(RE+S.h))+" km/s",0]],
         scene:S=>{ const r=draw_(RE+Math.min(S.h,35786)); return two({rings:[{q:circ(r),c:SC,wd:4}]},[tag("a",R1,45,"400km"),tag("b",R2,225,"정지궤도")],R1,R2); }},
        {n:"첫 번째 불",k:"직접 해보기",h:"먼 끝을 정지궤도까지 늘려요",
         b:`<p>낮은 원에서 앞으로 밀어요. 반대편 끝이 솟아 <b>전이 타원</b>이 돼요. 눌러서 길이 바뀌는 걸 보세요.</p>`,
         c:S=>ctl(act("fire",S.f1?"불 켜기 전으로":"첫 번째 불 켜기"))+`<p>${S.f1?`${k2(vc(LEO))}에서 ${k2(H.vp)}km/s로, <b>Δv₁ = ${k2(H.d1)}km/s</b>예요. 먼 끝까지 약 ${H.t/3600|0}시간 넘게 올라가요.`:`지금은 초속 ${k2(vc(LEO))}km로 원을 돌고 있어요.`}</p>`,
         r:`정지궤도로 옮겨 가는 이 타원을 GTO(정지 전이 궤도)라고 불러요.`,
         hud:S=>[["지금 길",S.f1?"전이 타원":"낮은 원",0],["쓴 Δv",(S.f1?k2(H.d1):"0.00")+" km/s",1]],
         scene:S=>two({rings:[{q:S.f1?oval(R1,R2,TH):circ(R1),c:SC,wd:4}],ships:[{at:pol(R1,TH)}],arrows:S.f1?[push(pol(R1,TH),70)]:[]},[tag("a",R1,135,"여기서 밀어요",{tone:"sun",dy:34}),tag("b",R2,225,"정지궤도")],R1,R2)},
        {n:"두 번째 불",k:"직접 해보기",h:"먼 끝에서 더 밀면 원이 돼요",
         b:`<p>우주선이 타원의 먼 끝에 왔어요. 불의 세기를 올리며 <b>반대편 끝</b>이 어떻게 되는지 보세요.</p>`,
         c:S=>{ const a=S.add/100; return ctl(range("더하는 속도","add",S.add,0,Math.round(H.d2*100),1,"+"+k2(a)+" km/s","0",k2(H.d2)))+`<p>${S.add>=Math.round(H.d2*100)?`<b>원이 됐어요.</b> 속도는 ${k2(vc(GEO))}km/s, Δv₂ = ${k2(H.d2)}km/s예요.`:`반대편 끝은 높이 <b>${alt(other(a))}</b>예요. 아직 타원이에요.`}</p>`; },
         r:`덜 밀면 다시 낮은 곳으로 내려와요. 원이 되는 속도는 하나예요.`,
         hud:S=>[["먼 끝 속도",k2(H.va+S.add/100)+" km/s",1],["낮은 쪽 높이",alt(S.add>=Math.round(H.d2*100)?GEO:other(S.add/100)),0]],
         scene:S=>{ const full=S.add>=Math.round(H.d2*100), rp=full?R2:draw_(other(S.add/100)), at=pol(R2,-45*DEG); return two({rings:[{q:oval(rp,R2,TH),c:SC,wd:4}],ships:[{at}],arrows:S.add?[push(at,20+S.add*.35)]:[]},[tag("a",R2,-45,"먼 끝",{tone:"sun",dy:38}),tag("b",R2,225,"정지궤도")],R1,R2); }},
        {n:"합치기",k:"직접 해보기",h:"두 번의 Δv를 직접 더해요",
         b:`<p>Δv는 앞으로 밀든 언제 밀든 <b>더해서</b> 연료 예산을 잡아요. 두 막대의 합은 얼마일까요?</p>`,
         c:S=>ctl(picks(`${k2(H.d1)} + ${k2(H.d2)} = ?`,"sum",["약 0.9","약 3.9","약 7.7"],S.sum))+`<p>${S.sum<0?"하나를 골라 보세요.":S.sum===1?"<b>맞아요.</b> 대략 3.9km/s예요. 낮은 궤도에 오른 뒤에도 이만큼 더 필요해요.":S.sum===0?"그건 두 값의 차이에 가까워요. 연료는 두 번 다 써요.":"너무 커요. 다시 더해 보세요."}</p>`,
         r:`궤도면도 함께 돌려야 하면 더 들어요. 다음 레슨에서 계산해요.`,
         hud:S=>[["첫 번째",k2(H.d1)+" km/s",0],["두 번째",k2(H.d2)+" km/s",0],["합",S.sum===1?k2(H.d1+H.d2)+" km/s":"?",1]],
         scene:S=>bars3([[`Δv₁ ${k2(H.d1)}`,H.d1,"acc"],[`Δv₂ ${k2(H.d2)}`,H.d2,"acc"],[S.sum===1?`합 ${k2(H.d1+H.d2)}`:"합 ?",S.sum===1?H.d1+H.d2:0,"sun","sun"]],45,{top:200})},
        {n:"한 점에",k:"직접 해보기",h:"땅과 같이 돌면 멈춘 듯 보여요",
         b:`<p>빨간 점은 내 집, 상자는 위성이에요. 시간을 흘려 위성이 <b>집 위에 계속 있는지</b> 보세요.</p>`,
         c:S=>ctl(picks("위성의 궤도","orb",["400km","정지궤도"],S.orb)+range("지난 시간","t",S.t,0,24,.5,S.t+"시간","0","24시간"))+`<p>${S.orb?"지구가 도는 만큼 위성도 돌아요. <b>늘 같은 자리</b>에 보여요.":S.t?"위성은 약 92분에 한 바퀴라 집을 금방 앞질러 가요.":"지금은 집 바로 위에 있어요."}</p>`,
         r:`정지궤도는 적도 위에 있어야 해요. 기울어지면 하늘에서 위아래로 오가요.`,
         hud:S=>{ const T=S.orb?DAY:period(LEO); return [["집이 돈 바퀴",(S.t*3600/DAY).toFixed(2),0],["위성이 돈 바퀴",(S.t*3600/T).toFixed(2),1]]; },
         scene:S=>{ const home=TH+TAU*S.t*3600/DAY, sat=TH+TAU*S.t*3600/(S.orb?DAY:period(LEO)), r=S.orb?170:90, down=S.orb&&Math.sin(home+45*DEG)>.3; return {B:[map({balls:[{...EARTH,r:45}],rings:[{q:circ(r),c:SC},{q:circ(48),c:MUTE,dash:1}],ships:[{at:pol(r,sat)}],arrows:[{a:pol(30,home),b:pol(60,home),c:BAD,wd:5}]})],L:[tag("s",r,sat/DEG,"위성",{tone:"sun",dy:down?30:-30}),tag("h",64,home/DEG,"집",{tone:"bad",dy:down?-22:20})],V:view(200)}; }},
        {n:"주기 계산",k:"직접 해보기",h:"하루 한 바퀴가 되는 높이",
         b:`<p>주기는 T = 2π√(r³/GM)이에요. 지구가 한 바퀴 도는 <b>약 23시간 56분</b>과 같아지는 높이를 찾아보세요.</p>`,
         c:S=>{ const T=period(RE+S.h2); return ctl(range("높이","h2",S.h2,400,40000,200,num(S.h2)+"km","낮게","높게"))+`<p>주기는 <b>${hrs(T)}</b>예요. ${Math.abs(T-DAY)<600?"<b>거의 딱 하루!</b> 정확한 값은 약 35,786km예요.":T<DAY?"지구보다 빨리 돌아요. 더 높여 보세요.":"이번에는 지구보다 느려요. 낮춰 보세요."}</p>`; },
         r:`23시간 56분은 먼 별을 기준으로 지구가 한 바퀴 도는 시간이에요.`,
         hud:S=>[["주기",hrs(period(RE+S.h2)),1],["지구 자전","23.9시간",0]],
         scene:S=>{ const a=part("clock","ck",-150,0,{t:Math.min(.999,period(RE+S.h2)/DAY),w:130,d:130,h:160,st:period(RE+S.h2)>DAY+600?"bad":"ok"}), b=part("bar","t",70,0,{h:Math.max(4,period(RE+S.h2)/3600*6),m:"sun",grow:1}), c=part("bar","d",210,0,{h:DAY/3600*6,m:"acc",grow:1}); return {B:[a,b,c],L:[under(a,"하루를 한 바퀴로"),above(b,hrs(period(RE+S.h2)),{tone:"sun"}),above(c,"23.9시간"),under(b,"위성"),under(c,"지구")],V:[[70,0,180]]}; }},
        {n:"안테나",k:"개념",h:"접시 안테나는 고개를 안 돌려요",
         b:`<p>방송 위성은 하늘의 한 점에 떠 있어요. 그래서 접시 안테나를 <b>한 번 맞춰 두면</b> 그대로 받아요.</p><p>우리나라에서는 적도 쪽인 남쪽 하늘을 봐요.</p>`,
         r:`멀어서 전파가 다녀오는 데 약 0.24초 이상 걸려요. 그래서 위성 통화는 살짝 늦어요.`,
         hud:()=>[["안테나","한 방향 고정",1],["위성까지","3만 6천 km 이상",0]],
         scene:()=>{ const h=part("tower","house",-200,60,{h:80,w:90,d:80}), a=part("edge","dish",-60,60,{w:80,d:70,h:90,m:"acc"}), s=part("pack","sat",220,-80,{z:150,w:50,d:40,h:34,m:"sun"}); return {B:[h,a,s],L:[under(h,"우리 집"),under(a,"접시 안테나"),above(s,"방송 위성",{tone:"sun"})],W:[{p:[[-27,50,85],[205,-75,160]],tone:"sun",arrow:1}]}; }},
        {n:"궤도 짝짓기",k:"직접 해보기",h:"하는 일에 맞는 궤도를 골라요",
         b:`<p>궤도마다 잘하는 일이 달라요. 일을 하나 고르고 어울리는 궤도를 짝지어 보세요.</p>`,
         c:S=>ctl(picks("할 일","job",USE.map(u=>u[0]),S.job)+picks("어느 궤도?","pick",ORB,S.pick))+`<p>${S.pick<0?"궤도를 골라 보세요.":S.pick===USE[S.job][2]?`<b>좋은 짝이에요.</b> ${WHY[S.pick]}`:`보통은 다른 궤도를 써요. ${WHY[S.pick]}`}</p>`,
         r:`낮은 궤도에 위성을 아주 많이 띄워 통신에 쓰는 방식도 있어요. 쓰임은 겹치기도 해요.`,
         hud:S=>[["할 일",USE[S.job][0],0],["짝",S.pick<0?"?":S.pick===USE[S.job][2]?"맞아요":"다시",1]],
         scene:S=>{ const r=[62,125,190], col=i=>i===S.pick?(i===USE[S.job][2]?SC:BAD):MUTE; return {B:[map({balls:[EARTH],rings:r.map((v,i)=>({q:circ(v),c:col(i),wd:i===S.pick?5:2.4})),ships:r.map((v,i)=>({at:pol(v,[200,330,120][i]*DEG),m:i===S.pick?"sun":"steel"}))})],L:[tag("a",62,45,"낮은",{dy:4}),tag("b",125,225,"중간"),tag("c",190,225,"정지")],V:view(215)}; }}
      ]});
  })();

  /* ═════ 궤도면 ═════ */
  const PLANESHIFT=(()=>{
    const LEO=RE+400, V=vc(LEO), H=hoh(LEO,GEO), I=28.5, turn=(v,di)=>2*v*Math.sin(di/2*DEG);
    const join=(a,b,di)=>Math.sqrt(a*a+b*b-2*a*b*Math.cos(di*DEG));
    const PLACE=[["400km 원",V],["정지궤도 원",vc(GEO)],["타원 먼 끝",H.va]];
    const CITY=[["적도",0],["서울",37.6],["북극",90]];
    const SITE=[["기아나(남미)",5],["플로리다",28.5],["나로(고흥)",34.4],["바이코누르",46]];
    const PLAN=[["낮은 곳에서 먼저",turn(V,I)+H.d1+H.d2,"가장 빠른 곳에서 꺾어서 아주 비싸요."],["도착한 뒤에",H.d1+H.d2+turn(vc(GEO),I),"느린 곳이라 훨씬 싸요."],["둘째 불과 함께",H.d1+join(H.va,vc(GEO),I),"원 만들기와 꺾기를 <b>한 번에</b> 해서 더 아껴요."]];
    const globe=(o,y=0)=>part("orbit3Globe","gl",0,y,o), gview=[[-130,130,-20],[130,-130,-20],[0,0,135],[0,0,-135]];
    const eq={lat:0,c:MUTE,wd:2};
    // 한 바퀴마다 땅이 25도 돌아가요. 올라갈 때와 내려올 때 두 줄을 칠해요.
    const painted=n=>seq(24,i=>{ const lon=i*15+7.5; return seq(n,k=>[-25*k+172.5,-25*k+352.5]).flat().some(c=>Math.abs(((lon-c)%360+540)%360-180)<=13); });
    return lesson({id:"plane-change",title:"궤도면 기울이기",sub:"도는 방향을 꺾는 일은 생각보다 비싸요.",legend:NOTE,key:"궤도 경사각 기울기 극궤도 발사장 적도 자전",
      init:()=>({step:0,i:30,i2:30,city:1,di:30,where:0,lat:35,site:2,n:0,plan:0}), enter:S=>{ S.n=0; },
      acts:{lap:S=>{ S.n=S.n>=8?0:S.n+1; }},
      goals:[["기울기가 뜻하는 것",0],["꺾는 데 드는 Δv",2],["느린 곳에서 꺾기",3],["자전 속도 빌리기",4],["극궤도로 지구 훑기",6],["합쳐서 아끼기",7]],
      steps:[
        {n:"기울기",k:"직접 해보기",h:"궤도는 비스듬히 누울 수 있어요",
         b:`<p>궤도는 한 장의 평평한 판 위에 있어요. 이 판이 적도와 이루는 각이 <b>궤도 기울기 i</b>예요.</p>`,
         c:S=>ctl(range("기울기 i","i",S.i,0,90,5,S.i+"°","적도 위","남북으로"))+`<p>${S.i===0?"적도를 따라 도는 <b>적도 궤도</b>예요.":S.i===90?"남극과 북극 위를 지나는 <b>극궤도</b>예요.":"적도를 비스듬히 가로지르며 남북을 오가요."}</p>`,
         r:`국제우주정거장의 기울기는 약 51.6도예요.`,
         hud:S=>[["기울기",S.i+"°",1]],
         scene:S=>({B:[globe({rad:80,rings:[eq,{tilt:S.i,c:SC,wd:4}]})],L:[{id:"o",x:0,y:0,z:135,dy:-14,text:`궤도 ${S.i}°`,tone:"sun"},{id:"e",x:0,y:0,z:-110,dy:20,text:"회색 선이 적도",tone:"mute"}],V:gview})},
        {n:"닿는 위도",k:"직접 해보기",h:"어느 동네 위를 지날까요?",
         b:`<p>위성은 기울기만큼의 <b>위도</b>까지 북쪽과 남쪽으로 올라가요. 도시를 고르고 기울기를 바꿔 보세요.</p>`,
         c:S=>ctl(picks("도시","city",CITY.map(c=>c[0]),S.city)+range("기울기 i","i2",S.i2,0,90,5,S.i2+"°","0°","90°"))+`<p>${S.i2>=CITY[S.city][1]?`위성이 ${CITY[S.city][0]} 위도까지 <b>올라갈 수 있어요.</b>`:`위성은 ${S.i2}°까지만 가요. ${CITY[S.city][0]} 머리 위는 지나지 않아요.`}</p>`,
         r:`바로 위를 지나지 않아도 비스듬히 볼 수는 있어요. 여기서는 바로 위만 따졌어요.`,
         hud:S=>[["도시 위도","약 "+CITY[S.city][1]+"°",0],["머리 위 통과",S.i2>=CITY[S.city][1]?"가능":"안 지나요",1]],
         scene:S=>{ const la=CITY[S.city][1]; return {B:[globe({rad:90,rings:[eq,{lat:S.i2,c:SC},{lat:-S.i2,c:SC}],spots:[{lat:Math.min(la,89),lon:45}]})],L:[{id:"c",x:0,y:0,z:135,dy:-14,text:`빨간 점: ${CITY[S.city][0]}`,tone:"bad"},{id:"b",x:0,y:0,z:-120,dy:20,text:`노란 선: 남북 ${S.i2}°`,tone:"sun"}],V:gview}; }},
        {n:"꺾는 값",k:"직접 해보기",h:"방향만 바꿔도 연료가 들어요",
         b:`<p>빠르기는 그대로 두고 방향을 Δi만큼 꺾어요. 두 화살표의 <b>끝을 잇는 길이</b>가 필요한 Δv예요.</p>`,
         c:S=>ctl(range("꺾는 각 Δi","di",S.di,0,60,5,S.di+"°","0°","60°"))+`<p>Δv = 2 × ${k2(V)} × sin(${S.di}°/2) = <b>${k2(turn(V,S.di))}km/s</b>${S.di===60?". 60도를 꺾는 값은 지금 속도만큼이에요!":""}</p>`,
         r:`400km 원 궤도의 속도 ${k2(V)}km/s로 계산했어요.`,
         hud:S=>[["꺾는 각",S.di+"°",0],["Δv",k2(turn(V,S.di))+" km/s",1]],
         scene:S=>{ const L=210, o=[-100,100], at=a=>[o[0]+L*Math.cos(-45*DEG+a*DEG),o[1]+L*Math.sin(-45*DEG+a*DEG)], a=at(0), b=at(-S.di); return {B:[map({ships:[{at:o}],arrows:[{a:o,b:a,c:ACC,wd:5},{a:o,b,c:GR,wd:5},...(S.di?[{a,b,c:BAD,wd:5}]:[])]})],L:[{id:"a",x:a[0],y:a[1],z:8,dy:26,text:"처음 속도",tone:"mute"},{id:"b",x:b[0],y:b[1],z:8,dy:-30,text:"새 속도",tone:"ok"},...(S.di>=20?[{id:"d",x:(a[0]+b[0])/2+45,y:(a[1]+b[1])/2-45,z:8,dy:0,text:`Δv ${k2(turn(V,S.di))}`,tone:"bad"}]:[])],V:[[-140,120,0],[110,-200,0],[70,-70,0],[-160,-110,0]]}; }},
        {n:"느린 곳",k:"직접 해보기",h:"어디에서 꺾는 게 쌀까요?",
         b:`<p>같은 <b>28.5도</b>를 꺾어도 속도가 느린 곳이면 적게 들어요. 위치를 바꿔 견줘 보세요.</p>`,
         c:S=>ctl(picks("꺾는 곳","where",PLACE.map(p=>p[0]),S.where))+`<p>거기 속도는 ${k2(PLACE[S.where][1])}km/s라서 Δv는 <b>${k2(turn(PLACE[S.where][1],I))}km/s</b>예요.</p>`,
         r:`그래서 면을 바꾸는 불은 되도록 지구에서 먼 곳, 적도를 지나는 순간에 켜요.`,
         hud:S=>[["그곳 속도",k2(PLACE[S.where][1])+" km/s",0],["Δv",k2(turn(PLACE[S.where][1],I))+" km/s",1]],
         scene:S=>bars3(PLACE.map(([t,v],i)=>[`${t} ${k2(turn(v,I))}`,turn(v,I),i===S.where?"sun":"acc",i===S.where?"sun":"mute"]),45,{sp:165,top:200})},
        {n:"자전 빌리기",k:"직접 해보기",h:"동쪽으로 쏘면 공짜 속도가 있어요",
         b:`<p>지구는 서쪽에서 동쪽으로 돌아요. 적도의 땅은 초속 약 <b>0.46km</b>로 움직여요. 출발할 위도를 골라 보세요.</p>`,
         c:S=>ctl(range("출발 위도","lat",S.lat,0,90,5,S.lat+"°","적도","극"))+`<p>0.465 × cos ${S.lat}° = <b>${k2(.465*Math.cos(S.lat*DEG))}km/s</b>를 얻고 시작해요. ${S.lat===90?"극에서는 빌릴 속도가 없어요.":""}</p>`,
         r:`달리는 차에서 앞으로 던진 공이 더 빠른 것과 같아요. 동쪽으로 갈 때의 이야기예요.`,
         hud:S=>[["위도",S.lat+"°",0],["자전이 주는 속도",k2(Math.abs(.465*Math.cos(S.lat*DEG)))+" km/s",1]],
         scene:S=>({B:[globe({rad:95,rings:[eq,{lat:S.lat,c:SC,wd:4}],spots:[{lat:S.lat,lon:45}]})],L:[{id:"c",x:0,y:0,z:135,dy:-14,text:`위도 ${S.lat}°`,tone:"sun"},{id:"v",x:0,y:0,z:-125,dy:20,text:`땅 속도 ${k2(Math.abs(.465*Math.cos(S.lat*DEG)))} km/s`,tone:"mute"}],V:gview})},
        {n:"발사장",k:"개념",h:"발사장은 왜 남쪽에 많을까요?",
         b:`<p>적도에 가까우면 자전 속도를 더 받아요. 또 동쪽으로 쏘면 기울기가 <b>발사장 위도보다 작아지기 어려워요.</b></p>`,
         c:S=>ctl(picks("발사장","site",SITE.map(s=>s[0]),S.site))+`<p>위도 약 ${SITE[S.site][1]}°. 정지궤도에 가려면 최소 그만큼 꺾어야 해요. 먼 끝에서 함께 꺾어 총 <b>${k2(H.d1+join(H.va,vc(GEO),SITE[S.site][1]))}km/s</b>예요.</p>`,
         r:`실제 위치는 바다 같은 주변 환경도 함께 따져 정해요.`,
         hud:S=>[["위도","약 "+SITE[S.site][1]+"°",0],["자전 도움",k2(.465*Math.cos(SITE[S.site][1]*DEG))+" km/s",1]],
         scene:S=>{ const la=SITE[S.site][1]; return {B:[globe({rad:95,rings:[eq,{lat:la,c:SC}],spots:[{lat:la,lon:45}]})],L:[{id:"c",x:0,y:0,z:135,dy:-14,text:SITE[S.site][0],tone:"sun"},{id:"v",x:0,y:0,z:-125,dy:20,text:`적도에서 ${la}°`,tone:"mute"}],V:gview}; }},
        {n:"극궤도",k:"직접 해보기",h:"한 바퀴마다 옆 동네를 훑어요",
         b:`<p>극궤도 위성 아래에서 지구가 돌아요. 한 바퀴 약 100분 동안 땅은 약 <b>25도</b> 동쪽으로 가요. 지도를 칠해 보세요.</p>`,
         c:S=>ctl(act("lap",S.n>=8?"지도 지우기":"한 바퀴 돌기"))+`<p>${!S.n?"아직 아무 곳도 못 봤어요.":S.n>=8?"<b>빈틈이 다 메워졌어요.</b> 약 13시간 만이에요.":`올라갈 때 한 줄, 내려올 때 한 줄. 지금까지 <b>${Math.round(painted(S.n).filter(Boolean).length/24*100)}%</b>를 봤어요.`}</p>`,
         r:`카메라가 보는 폭이 좁으면 며칠이 걸려요. 날씨·지도 위성이 이런 궤도를 써요.`,
         legend:"보는 폭을 넓게 잡고 줄을 곧게 그린 모형이에요.",
         hud:S=>[["돈 바퀴",S.n+"바퀴",0],["훑은 경도",Math.round(painted(S.n).filter(Boolean).length/24*100)+"%",1]],
         scene:S=>{ const on=painted(S.n), B=on.map((v,i)=>({id:"m"+i,x:-264+i*22,y:-95,z:0,w:22,d:190,h:v?14:4,tone:v?"acc":""})); return {B,L:[{id:"w",x:-264,y:95,z:0,dy:30,text:"서경 180°",tone:"mute"},{id:"e",x:264,y:95,z:0,dy:30,text:"동경 180°",tone:"mute"},{id:"n",x:0,y:-95,z:14,dy:-30,text:S.n?`${S.n}바퀴`:"빈 지도",tone:"sun"}]}; }},
        {n:"함께 꺾기",k:"직접 해보기",h:"올라가기와 꺾기를 합쳐요",
         b:`<p>위도 28.5도에서 출발해 적도 위 정지궤도로 가요. <b>언제 꺾을지</b> 골라 총 Δv를 견줘 보세요.</p>`,
         c:S=>ctl(picks("꺾는 때","plan",PLAN.map(p=>p[0]),S.plan))+`<p>총 <b>${k2(PLAN[S.plan][1])}km/s</b>. ${PLAN[S.plan][2]}</p>`,
         r:`실제로는 첫 불에서 아주 조금 꺾어 두면 살짝 더 아낄 수 있어요.`,
         hud:S=>[["총 Δv",k2(PLAN[S.plan][1])+" km/s",1],["꺾지 않을 때",k2(H.d1+H.d2)+" km/s",0]],
         scene:S=>bars3(PLAN.map(([t,v],i)=>[`${k2(v)}`,v,i===S.plan?"sun":"acc",i===S.plan?"sun":"mute"]),24,{sp:150,top:220})}
      ]});
  })();

  /* ═════ 랑데부 ═════ */
  const RENDEZVOUS=(()=>{
    const LEO=RE+400, mod=(a,m=360)=>((a%m)+m)%m;
    // 아래 300km, 위 400km
    const lo=period(RE+300), up=period(LEO), need=180-360*hoh(RE+300,LEO).t/up, rate=360/lo-360/up;
    // 같은 궤도에서 0.1km/s 밀거나 당겼을 때
    const KICK=[0,.1,-.1], after=k=>{ const a=1/(2/LEO-(vc(LEO)+KICK[k])**2/MU); return {a,ratio:Math.pow(a/LEO,1.5)}; };
    const gapAt=(k,laps)=>-20+360*(laps/after(k).ratio-laps);
    // 태양 둘레: 지구와 화성
    const TE=365.25, TM=TE*Math.pow(1.524,1.5), SYN=1/(1/TE-1/TM), LEAD=180-360/TM*hoh(AU,1.524*AU,SUNMU).t/86400, lead=d=>mod(200-360/SYN*d);
    const LIM=[["1km → 200m",800,2],["200m → 20m",180,.5],["20m → 닿기",20,.1]], SPD=[2,.5,.1];
    const solar=(e,m,L=[],ex={})=>({B:[map({balls:[SUN,{at:pol(100,e),r:10,c:"#7fb8e8",land:1},{at:pol(175,m),r:9,c:BAD}],rings:[{q:circ(100),c:ACC},{q:circ(175),c:GR},...(ex.rings||[])]})],L:[tag("e",100,e/DEG,"지구",{dy:30}),tag("m",175,m/DEG,"화성",{tone:"bad",dy:-28}),...L],V:view(200)});
    return lesson({id:"rendezvous",title:"다른 우주선과 만나기",sub:"앞서 가는 친구를 잡으려면, 때를 기다려 아래 길로 가요.",legend:NOTE,key:"랑데부 도킹 위상각 발사창 결합 주기",
      init:()=>({step:0,u:0,kick:0,laps:0,alt:35786,go:0,now:90,month:0,day:0,spd:0,leg:0,fast:0}), enter:S=>{ S.u=0; S.leg=0; S.fast=0; },
      changed:(S,k)=>{ if(k==="spd") S.fast=0; },
      acts:{spin:(S,dt)=>{ S.u+=dt; }, move:S=>{ if(S.leg>=3){ S.leg=0; S.fast=0; return; } if(SPD[S.spd]>LIM[S.leg][2]) S.fast=1; else { S.leg++; S.fast=0; } }},
      goals:[["아래 길이 더 빠른 까닭",0],["가속하면 멀어지는 역설",1],["위상각과 기다림",3],["26개월마다 오는 기회",4],["천천히 다가가기",6]],
      steps:[
        {n:"따라잡기",k:"직접 해보기",h:"아래 길이 더 빨리 돌아요",
         b:`<p>친구는 위 궤도, 나는 아래 궤도에 있어요. 돌려 보면 누가 앞서는지 보여요. 육상 트랙 <b>안쪽 줄</b>과 비슷해요.</p>`,
         c:S=>ctl(playBtn("spin","돌리기",16))+`<p>아래는 길이 짧고 속도도 빨라요. 그래서 <b>가만히 있어도</b> 친구와의 각도가 바뀌어요.</p>`,
         r:`그림은 차이를 크게 그렸어요. 300km와 400km의 주기 차이는 약 2분이에요.`,
         hud:S=>[["내 주기",(lo/60).toFixed(1)+"분",0],["친구 주기",(up/60).toFixed(1)+"분",0],["친구가 앞선 각",Math.round(mod(80+S.u*1.2*(Math.pow(100/175,1.5)-1)/DEG))%360+"°",1]],
         scene:S=>{ const me=200*DEG+S.u*1.2, fr=280*DEG+S.u*1.2*Math.pow(100/175,1.5); return {B:[map({balls:[EARTH],rings:[{q:circ(100),c:ACC},{q:circ(175),c:GR}],ships:[{at:pol(100,me)},{at:pol(175,fr),m:"green"}]})],L:[tag("me",100,me/DEG,"나",{tone:"sun",dy:-30}),tag("fr",175,fr/DEG,"친구",{tone:"ok",dy:-30})],V:view(200)}; }},
        {n:"가속하면?",k:"직접 해보기",h:"앞으로 밀었는데 뒤처져요",
         b:`<p>같은 궤도에서 친구가 <b>20도 앞</b>에 있어요. 초속 0.1km를 밀거나 당기고, 바퀴 수를 늘려 보세요.</p>`,
         c:S=>ctl(picks("무엇을 할까요?","kick",["그대로","앞으로 밀기","뒤로 밀기"],S.kick)+range("친구가 돈 바퀴","laps",S.laps,0,1.4,.1,S.laps+"바퀴","0","1.4"))+`<p>${S.kick===0?"같은 길이라 간격이 그대로예요.":S.kick===1?"길이 커지고 주기가 길어져 <b>점점 멀어져요.</b>":"낮고 짧은 길이 돼서 <b>점점 따라잡아요.</b>"}</p>`,
         r:`다 따라잡은 뒤에는 다시 앞으로 밀어 친구의 궤도로 돌아와요.`,
         hud:S=>[["내 주기",(period(after(S.kick).a)/60).toFixed(1)+"분",0],["친구와 간격",Math.round(-gapAt(S.kick,S.laps))+"° 뒤",1]],
         scene:S=>{ const R=140, k=S.kick, o=after(k), other=R+(o.a-LEO)*2*.16, start=TH, M=S.laps/o.ratio*TAU, rp=Math.min(R,other), ra=Math.max(R,other), e=(ra-rp)/(ra+rp), nu=k===2?nuOf(M+Math.PI,e)-Math.PI:nuOf(M,e), me=k===0?pol(R,start+M):k===1?ept(rp,ra,start,nu):ept(rp,ra,start+Math.PI,nu+Math.PI), fr=start+(20+360*S.laps)*DEG, ring=k===0?[]:[{q:oval(rp,ra,k===1?start:start+Math.PI),c:SC,dash:1,wd:3}]; return {B:[map({balls:[EARTH],rings:[{q:circ(R),c:GR},...ring],ships:[{at:me},{at:pol(R,fr),m:"green"}]})],L:[{id:"me",x:me[0],y:me[1],z:8,dy:30,text:"나",tone:"sun"},tag("fr",R,fr/DEG,"친구",{tone:"ok",dy:-30})],V:view(190)}; }},
        {n:"위상각",k:"직접 해보기",h:"친구가 어디 있을 때 떠날까요?",
         b:`<p>내가 타원 반 바퀴를 가는 동안 친구도 움직여요. 그만큼 덜 앞선 곳에 있을 때 떠나요. 이 각이 <b>위상각</b>이에요.</p>`,
         c:S=>{ const r=RE+S.alt, t=hoh(LEO,r).t, moved=360*t/period(r); return ctl(range("친구의 높이","alt",S.alt,2000,35786,2,num(S.alt)+"km","낮게","정지궤도")+range("내가 간 정도","go",S.go,0,100,5,S.go+"%","출발","도착"))+`<p>180° − ${Math.round(moved)}° = <b>${Math.round(180-moved)}°</b> 앞에 있을 때 출발해요.${S.go===100?" 먼 끝에서 딱 만났어요!":""}</p>`; },
         r:`나는 400km 원에서 출발해요. 만나려면 도착한 뒤 속도도 맞춰야 해요.`,
         hud:S=>{ const r=RE+S.alt, t=hoh(LEO,r).t; return [["가는 시간",hrs(t),0],["위상각",Math.round(180-360*t/period(r))+"°",1]]; },
         scene:S=>{ const r=RE+S.alt, moved=360*hoh(LEO,r).t/period(r), r2=110+S.alt/35786*70, k=S.go/100, e=(r2-80)/(r2+80), M=Math.PI*k, me=ept(80,r2,TH,nuOf(M,e)), fr=TH+(180-moved+moved*k)*DEG; return {B:[map({balls:[EARTH],rings:[{q:circ(80),c:ACC},{q:circ(r2),c:GR},{q:oval(80,r2,TH,0,Math.PI),c:SC,dash:1,wd:3}],ships:[{at:me},{at:pol(r2,fr),m:"green"}]})],L:[{id:"me",x:me[0],y:me[1],z:8,dy:30,text:"나",tone:"sun"},tag("fr",r2,fr/DEG,"친구",{tone:"ok",dy:-30})],V:view(205)}; }},
        {n:"기다리기",k:"직접 해보기",h:"딱 맞는 각이 올 때까지",
         b:`<p>나는 300km, 친구는 400km예요. 한 시간에 약 5도씩 따라붙어요. 지금 친구가 <b>몇 도 앞</b>인지 바꿔 보세요.</p>`,
         c:S=>{ const w=mod(S.now-need)/rate/3600; return ctl(range("지금 친구의 위치","now",S.now,0,355,5,S.now+"° 앞","0°","355°"))+`<p>필요한 위상각은 약 ${need.toFixed(1)}°예요. (${S.now} − ${need.toFixed(1)}) ÷ ${(rate*3600).toFixed(1)} ≈ <b>${w.toFixed(1)}시간</b>${mod(S.now-need)>350?". 방금 놓쳐서 거의 한 바퀴를 더 기다려요.":" 뒤에 떠나요."}</p>`; },
         r:`실제 우주선은 여러 번 나눠 고도를 올리며 이 각을 맞춰요.`,
         hud:S=>[["지금 각",S.now+"°",0],["기다릴 시간",(mod(S.now-need)/rate/3600).toFixed(1)+"시간",1]],
         scene:S=>{ const fr=TH+S.now*DEG; return {B:[map({balls:[EARTH],rings:[{q:circ(110),c:ACC},{q:circ(165),c:GR},{q:circ(200,TH,fr),c:SC,dash:1,wd:3}],ships:[{at:pol(110,TH)},{at:pol(165,fr),m:"green"}]})],L:[tag("me",110,135,"나",{tone:"sun",dy:30}),tag("fr",165,fr/DEG,"친구",{tone:"ok",dy:-32})],V:view(215)}; }},
        {n:"26개월",k:"직접 해보기",h:"지구와 화성은 언제 다시 만날까요?",
         b:`<p>태양, 지구, 화성이 한 줄인 날부터 세요. 지구가 빨라 앞서 가다가 <b>한 바퀴를 더 돌면</b> 다시 한 줄이에요.</p>`,
         c:S=>{ const d=S.month*30.44; return ctl(range("지난 달 수","month",S.month,0,30,1,S.month+"개월","0","30"))+`<p>${S.month===0?"지금은 한 줄이에요.":S.month===26?`<b>다시 거의 한 줄!</b> 1 ÷ (1/365 − 1/687) ≈ ${Math.round(SYN)}일이에요.`:`지구가 화성보다 ${Math.round(mod(360*d/SYN))}° 앞서 있어요.`}</p>`; },
         r:`이 시간을 결합 주기(회합 주기)라고 해요. 궤도를 원으로 본 평균값이에요.`,
         hud:S=>[["지구",(S.month*30.44/TE).toFixed(2)+"바퀴",0],["화성",(S.month*30.44/TM).toFixed(2)+"바퀴",0],["결합 주기",S.month>=26?`약 ${Math.round(SYN/30.44)}개월`:"?",1]],
         scene:S=>{ const d=S.month*30.44; return solar(TH+TAU*d/TE,TH+TAU*d/TM); }},
        {n:"발사창",k:"직접 해보기",h:"떠날 수 있는 날을 골라요",
         b:`<p>화성행은 화성이 지구보다 약 <b>44도 앞</b>일 때 떠나야 해요. 날짜를 옮겨 그 때를 찾아보세요.</p>`,
         c:S=>{ const g=lead(S.day), off=Math.abs(g-LEAD); return ctl(range("오늘부터","day",S.day,0,780,2,S.day+"일 뒤","오늘","780일"))+`<p>화성은 지금 <b>${Math.round(g)}° 앞</b>이에요. ${off<=8?"<b>발사창이 열렸어요!</b> 이때 떠나면 약 259일 뒤에 만나요.":"이 날 호만 전이로 떠나면 화성과 어긋나요."}</p>`; },
         r:`이렇게 떠날 수 있는 기간을 발사창이라고 해요. 놓치면 약 26개월을 기다려요.`,
         hud:S=>[["화성의 앞선 각",Math.round(lead(S.day))+"°",0],["발사창",Math.abs(lead(S.day)-LEAD)<=8?"열림":"닫힘",1]],
         scene:S=>{ const e=TH+TAU*S.day/TE, ok=Math.abs(lead(S.day)-LEAD)<=8; return solar(e,e+lead(S.day)*DEG,[],{rings:ok?[{q:oval(100,175,e,0,Math.PI),c:SC,wd:4}]:[{q:oval(100,175,e,0,Math.PI),c:MUTE,dash:1}]}); }},
        {n:"다가가기",k:"직접 해보기",h:"가까울수록 더 느리게",
         b:`<p>같은 궤도에 왔어요. 남은 1km는 구간마다 <b>속도를 줄이며</b> 다가가요. 알맞은 빠르기를 골라 보세요.</p>`,
         c:S=>ctl(picks("다가가는 빠르기","spd",SPD.map(v=>"초속 "+v+"m"),S.spd)+act("move",S.leg>=3?"처음부터":"이 구간 가기"))+`<p>${S.leg>=3?"<b>살짝 닿았어요.</b> 천천히 온 덕분이에요.":S.fast?`${LIM[S.leg][0]} 구간에는 너무 빨라요. <b>멈추고 더 느리게</b> 골라요.`:`다음 구간은 ${LIM[S.leg][0]}이에요.`}</p>`,
         r:`제한 속도는 설명을 위한 예시예요. 실제 기준은 우주선마다 달라요.`,
         legend:EX,
         hud:S=>[["남은 거리",[1000,200,20,0][S.leg]+"m",1],["고른 빠르기","초속 "+SPD[S.spd]+"m",0]],
         scene:S=>{ const x=[-260,-100,20,108][S.leg], st=part("server","st",190,0,{w:90,d:70,h:60,m:"acc",n:2}), me=part("pack","me",x,0,{w:62,d:44,h:36,m:"sun"}); return {B:[me,st],L:[above(me,"나",{tone:S.fast?"bad":"sun"}),above(st,"정거장"),{id:"d",x:-70,y:80,z:0,dy:30,text:S.leg>=3?"도착":`남은 ${[1000,200,20][S.leg]}m`,tone:"mute"}],W:S.leg<3?[{p:[[x+34,0,18],[140,0,18]],tone:S.fast?"bad":"sun",arrow:1}]:[],V:[[-300,0,0],[240,0,100]]}; }},
        {n:"도킹",k:"개념",h:"마지막은 확인하고 또 확인해요",
         b:`<p>도킹은 주차와 비슷해요. 잠깐 <b>멈춰 점검</b>하고, 문을 마주 보게 맞춘 뒤, 살살 닿아 걸쇠를 걸어요.</p><p>이상하면 뒤로 물러나 다시 해요.</p>`,
         r:`요즘 우주선은 대개 자동으로 도킹하고, 사람은 지켜보다가 필요하면 끼어들어요.`,
         hud:()=>[["순서","멈춤 → 정렬 → 접촉 → 고정",1]],
         scene:()=>{ const T=["멈춰 점검","방향 맞추기","살짝 접촉","걸쇠 고정"], B=T.map((t,i)=>i===3?part("safe","k",210,0,{m:"acc"}):i===2?part("pack","c",70,0,{w:60,d:44,h:36,m:"sun"}):i===1?part("globe","g",-80,0,{w:70,d:70,h:90}):part("clock","t",-230,0,{t:.25})); return {B,L:B.map((b,i)=>under(b,`${i+1}. ${T[i]}`,{tone:i===3?"sun":"mute"})),W:[0,1,2].map(i=>({...link(B[i],B[i+1]),arrow:1}))}; }}
      ]});
  })();

  return [HOHMANN,ROCKETEQ,GEOTRANS,PLANESHIFT,RENDEZVOUS];
})();
