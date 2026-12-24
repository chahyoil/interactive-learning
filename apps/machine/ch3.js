"use strict";
/* ═════════ 3장 힘을 전하는 길 ═════════
   움직이는 기계는 한 덩어리 그림으로 그려요. machine3Rig는 전체 자리(월드) 좌표로 그린 svg를 그대로 담는 부품이에요. */
ART.machine3Rig=(w,d,h,o)=>ART_at(o.svg,-o.at[0],-o.at[1],-o.at[2]); SIZE.machine3Rig=[100,100,100];
const {CLUTCH,DIFF,PLANET,LINKAGE}=(()=>{
  const RAD=Math.PI/180, TAU=Math.PI*2, cos=a=>Math.cos(a*RAD), sin=a=>Math.sin(a*RAD), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), mix=(a,b,t)=>a+(b-a)*t;
  const f1=v=>v.toLocaleString("ko-KR",{maximumFractionDigits:1}), f2=v=>v.toLocaleString("ko-KR",{maximumFractionDigits:2});
  const M=m=>typeof m==="string"?MO[m]:m;
  /* ───── 그림 ───── */
  // 자리 [x0,x1],[y0,y1],[z0,z1]는 앞뒤 순서와 화면 크기를 정해요. 단계마다 고정해 두면 흔들리지 않아요
  const rig=(id,[x0,x1],[y0,y1],[z0,z1],svg,o={})=>({id,art:"machine3Rig",tone:"art",x:x0,y:y0,z:z0,w:x1-x0,d:y1-y0,h:z1-z0,at:[x0,y0,z0],svg,...o});
  // x와 y를 맞바꿔요: 앞(y쪽)을 보고 그린 원판이 옆(x쪽)을 봐요. 축이 x를 따라가는 기계에 써요
  const flip=s=>`<g transform="scale(-1 1)">${s}</g>`;
  const pin=(x,z,r,y0,y1,m,n=22)=>ext(ringP(x,z,r,n),y0,y1,M(m));
  const poly=(p,Y,f,o=NOL)=>pg(p.map(q=>[q[0],Y,q[1]]),f,o);
  const pol=(x,z,r,a)=>[x+cos(a)*r,z+sin(a)*r];
  const turn=(p,x,z,a)=>p.map(([u,v])=>[x+u*cos(a)-v*sin(a),z+u*sin(a)+v*cos(a)]);
  // 두 점을 잇는 끝이 둥근 막대의 윤곽
  const barP=(a,b,w,v=w)=>{ const t=Math.atan2(b[1]-a[1],b[0]-a[0])/RAD; return [...seq(9,i=>pol(a[0],a[1],w/2,t+90+i*22.5)),...seq(9,i=>pol(b[0],b[1],v/2,t-90+i*22.5))]; };
  const bar=(a,b,w,y0,y1,m,v)=>ext(barP(a,b,w,v),y0,y1,M(m));
  const dot=(x,z,r,Y,c="#2a313b")=>face(x,z,r,Y,c,"");
  // 톱니바퀴: k는 톱니 하나의 크기(반지름 = k × 톱니 수 ÷ 2), a는 도
  const gear=(x,z,T,a,{k=4,y0=0,y1=20,m="iron",hub=.24,mark=1,plain}={})=>{ const r=k*T/2, c=M(m); let s=ext(gearPts(x,z,r,T,a),y0,y1,c);
    if(!plain&&r>34) for(let i=0;i<5;i++){ const q=pol(x,z,r*.55,a+36+i*72); s+=face(q[0],q[1],r*.16,y1,c[2],""); }
    if(hub) s+=pin(x,z,r*hub,y1,y1+6,c)+face(x,z,r*hub*.45,y1+6,"#2a313b"); if(mark){ const q=pol(x,z,r*.84,a); s+=face(q[0],q[1],Math.max(3,r*.055),y1,m==="sun"?"#24304a":"var(--sun)",""); } return s; };
  // 톱니 A(각도 a)와 dir 방향에 놓인 톱니 B가 맞물리는 각도
  const mesh=(a,Ta,Tb,dir)=>dir+180-180/Tb+(dir-a)*Ta/Tb;
  const wall=(p,y0,y1,c)=>p.map((a,i)=>[a,p[(i+1)%p.length]]).filter(([a,b])=>b[1]-a[1]-(b[0]-a[0])>.01).map(([a,b])=>pg([[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]],-(b[0]-a[0])>b[1]-a[1]?c[0]:c[2],'style="stroke-width:.6"')).join("");
  // 안쪽에 톱니가 난 고리. back을 먼저, 속 부품을 그린 다음 front를 그려요
  const ring=(x,z,T,a,{k=4,rim=20,y0=0,y1=20,m="steel",lugs=0,n=6}={})=>{ const r=k*T/2, c=M(m), out=ringP(x,z,r+rim,64), hole=[]; for(let i=0;i<T;i++) for(const [f,ra] of [[-.32,r-k*.62],[-.19,r+k*.78],[.19,r+k*.78],[.32,r-k*.62]]) hole.push(pol(x,z,ra,a+(i+f)*360/T));
    let back=poly(hole,y1,"#46525f",""), s=""; const L=hole.length;
    for(let i=0;i<L;i++){ const p=hole[i], q=hole[(i+1)%L], nx=-(q[1]-p[1]), nz=q[0]-p[0]; if(nx+nz>.01) s+=pg([[p[0],y1,p[1]],[q[0],y1,q[1]],[q[0],y0,q[1]],[p[0],y0,p[1]]],nz>nx?c[0]:c[2],'style="stroke-width:.6"'); }
    const pt=h=>"M"+pts(h.map(q=>P(q[0],y1,q[1])))+"Z"; let front=wall(out,y0,y1,c)+`<path d="${pt(out)}${pt(hole)}" style="fill:${c[1]};fill-rule:evenodd"/>`; for(let i=0;i<n;i++){ const q=pol(x,z,r+rim*.55,a+i*360/n); front+=face(q[0],q[1],rim*.17,y1,i?c[2]:"var(--sun)",""); } return {back:back+s,front}; };
  // 유성 기어 한 벌: 해 S, 행성 P, 고리 R=S+2P, 행성 n개. aS 해의 각도, aC 운반틀의 각도
  const ringA=(S,P,R,aS,aC)=>{ const a=mesh(0,S,P,0); return a*P/R+((R+S)*aC-S*aS)/R; };
  const planetary=(x,z,{S,P,n=3,k=3.4,aS=0,aC=0,y0=0,y1=20,mS="sun",mP="rod",mR="steel",mC="acc",rim=16,arm=1,shaft=1,load}={})=>{ const R=S+2*P, d=k*(S+P)/2, g=ring(x,z,R,ringA(S,P,R,aS,aC),{k,rim,y0,y1,m:mR}); let s=g.back, c="";
    seq(n,i=>aC+i*360/n).sort((u,v)=>sin(v)-cos(v)-(sin(u)-cos(u))).forEach(t=>{ const q=pol(x,z,d,t); s+=gear(q[0],q[1],P,mesh(aS,S,P,t),{k,y0,y1,m:load||mP,hub:0,plain:1}); });
    s+=gear(x,z,S,aS,{k,y0,y1,m:mS,hub:0,plain:1})+g.front;
    if(arm){ seq(n,i=>pol(x,z,d,aC+i*360/n)).forEach(q=>{ c+=bar([x,z],q,k*4.6,y1+2,y1+9,mC); }); c+=pin(x,z,k*4.2,y1+2,y1+12,mC); seq(n,i=>pol(x,z,d,aC+i*360/n)).forEach(q=>{ c+=pin(q[0],q[1],k*1.5,y1+9,y1+13,"rod",16); }); } else if(shaft) c=pin(x,z,k*2.4,y1,y1+10,mS);
    return s+c; };
  /* 어느 방향으로든 놓인 입체: 면 목록을 보이는 것만 골라 뒤부터 칠해요. 면은 [[x,y,z],…] 바깥에서 볼 때 반시계 방향 */
  const lerpC=(a,b,t)=>/^#/.test(a)&&/^#/.test(b)?"#"+[1,3,5].map(i=>Math.round(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),t)).toString(16).padStart(2,"0")).join(""):`color-mix(in srgb,${b} ${Math.round(t*100)}%,${a})`;
  const lit=(m,n)=>{ const b=clamp(.48+.5*n[2]-.4*n[0]+.04*n[1],0,1), q=Math.round(b*8)/8; return q>=.5?lerpC(m[1],m[0],(q-.5)*2):lerpC(m[2],m[1],q*2); };
  const solid=list=>{ const out=[]; for(const {f,m,o,bias=0} of list){ const c=M(m); for(const a of f){ let n=[0,0,0]; a.forEach((p,i)=>{ const q=a[(i+1)%a.length]; n[0]+=(p[1]-q[1])*(p[2]+q[2]); n[1]+=(p[2]-q[2])*(p[0]+q[0]); n[2]+=(p[0]-q[0])*(p[1]+q[1]); }); const L=Math.hypot(...n)||1; if((n[0]+n[1]+n[2])/L<=.01) continue; const e=a.reduce((s,p)=>s+p[0]+p[1]+p[2],0)/a.length; out.push([e+bias,pg(a,typeof m==="object"&&m.flat?m.flat:lit(c,n.map(v=>v/L)),o||'style="stroke-width:.9"')]); } }
    return out.sort((u,v)=>u[0]-v[0]).map(q=>q[1]).join(""); };
  // 축 방향 u(0:x,1:y,2:z)로 놓인 두 단면을 잇는 입체. 단면은 반지름 함수, h0과 h1은 축 위의 자리
  const loft=(A,B)=>{ const n=A.length; return [[...A].reverse(),B,...seq(n,i=>[A[i],A[(i+1)%n],B[(i+1)%n],B[i]])]; };
  const move=(f,g)=>f.map(a=>a.map(g));
  /* ───── 조작 ───── */
  // 슬라이더를 끌 때 부품이 따로 놀지 않게 바로 옮겨요
  const snap=()=>{ quick=25; queueMicrotask(()=>{ quick=null; }); };
  // 단계에 들어올 때 저절로 도는 건 4.5초 뒤 멈추고, 단추로 돌리면 계속 돌아요
  const arrive=S=>{ S.until=cur.steps[S.step].auto?performance.now()+4500:0; };
  const over=S=>{ const d=S.until?performance.now()-S.until:-1; if(d>0) S.until=0; return d>0&&d<1000; };
  const spin=(S,dt)=>{ S.a+=dt*90; return !over(S); };
  const lead=(id,p,q,text,tone="mute",dy=0)=>[{p:[p,q],over:1,tone:"solid"},{id,x:q[0],y:q[1],z:q[2],dy,text,tone}];
  const near=(a,to,n)=>a+Math.round((to-a)/(360/n))*360/n;             // n갈래로 도는 것 가운데 to 방향에 가장 가까운 것
  // x축을 따라 놓인 원판과 축. XR은 그 부품의 자리예요
  const xd=(y,z,r,x0,x1,m,n=44,a=0)=>flip(ext(ringP(y,z,r,n,a),x0,x1,M(m))), XR=(id,x0,x1,R,z,svg,o)=>rig(id,[x0,x1],[-R,R],[z-R,z+R],svg,o);
  // 세워 둔 칠판과 곡선: f(0~1)은 0~1 값
  const board=(x,y,z,w,h)=>({x,y,z,w,h,svg:cube(x,y-8,z,w,8,h,MAT.white)+[.25,.5,.75].map(k=>line([[x+10,y,z+10+(h-20)*k],[x+w-10,y,z+10+(h-20)*k]],"#c3ced9",1)).join("")}), curveOn=(b,f,n,c,w=3.4)=>line(seq(n+1,i=>[b.x+10+(b.w-20)*i/n,b.y,b.z+10+(b.h-20)*clamp(f(i/n),0,1)]),c,w), spot=(b,t,v,c,r=6)=>face(b.x+10+(b.w-20)*t,b.z+10+(b.h-20)*clamp(v,0,1),r,b.y,c,"");
  const tag=(id,x,y,z,text,tone="mute",dy=0)=>({id,x,y,z,dy,text,tone});

/* ═════════ 톱니바퀴와 변속에 이어 붙이는 단계 ═════════ */
{
  // 눕혀 놓은 톱니바퀴(처음 여섯 단계와 같은 모양)
  const PT={}, tp=T=>PT[T]||=(()=>{ const o=T/2+.9, i=T/2-1.1; return seq(T*4,k=>{ const a=(Math.floor(k/4)+[-.27,-.15,.15,.27][k%4])/T*TAU, r=(k%4===1||k%4===2?o:i)/(2*o); return [Math.cos(a)*r,Math.sin(a)*r]; }); })();
  const flatG=(id,x,y,T,a,{m=7,z=0,h=22,tone=""}={})=>{ const R=m*(T/2+.9); return {id,x:x-R,y:y-R,z,w:2*R,d:2*R,h,axis:"z",p:tp(T),rot:((a*RAD)%TAU+TAU)%TAU,tone}; };
  const peg=(id,x,y,z,r=6,tone="dark thin")=>({id,x:x-r,y:y-r,z,w:2*r,d:2*r,h:6,axis:"z",p:circleP(16),tone}), hub=(id,x,y,z,h=16)=>({id,x:x-10,y:y-10,z,w:20,d:20,h,...CYL,tone:"dark"});
  /* 웜 기어 */
  const WT=[20,30,40], wt=S=>WT[S.wt];
  const worm=(a,y,z,r,q,m)=>{ let s=flip(ext(ringP(y,z,9,20),-150,-88,MO.rod)+ext(ringP(y,z,r-6),-88,88,M(m))), c=M(m); const L=[]; for(let k=-8;k<=9;k++){ const p=[]; for(let f=-45;f<=135;f+=12){ const x=-q*(f-(a%360))/360+k*q; if(x>-84&&x<84) p.push([x,y+cos(f)*r,z+sin(f)*r]); } if(p.length>2) L.push(p); }
    L.sort((u,v)=>u[0][0]-v[0][0]).forEach(p=>{ s+=line(p,"var(--line-art,#1d2736)",10.5)+line(p,c[0],7); });
    const h=pol(y,z,40,a); return s+flip(ext(ringP(y,z,10,20),88,142,MO.rod)+ext(barP([y,z],h,17),142,152,M("sun"))+ext(ringP(h[0],h[1],8,18),152,186,MO.wood)); };
  /* 톱니 수가 공통으로 나누어지면 같은 이끼리 자주 만나요 */
  const gcd=(a,b)=>b?gcd(b,a%b):a, met=T=>T/gcd(12,T), last=T=>{ const n=met(T)*12/T; return n; };
  more(KEEP["gears"],{init:{wt:1,push:0,tn:24},acts:{crank:(S,dt)=>{ if(S.push) return false; S.a+=dt*5.5; return true; }},goals:[["한 바퀴에 이 하나, 웜 기어",0],["이가 고르게 닳는 톱니 수",1]],steps:[
    {n:"웜 기어",k:"직접 해보기",h:"나사로 톱니바퀴를 돌려요",legend:"나사산이 한 줄인 웜으로 계산했어요.",
     b:`<p>나사처럼 생긴 <b>웜</b>이 한 바퀴 돌면 톱니는 <b>딱 하나</b>만 넘어가요. 그래서 기어비가 커요.</p>`,
     c:S=>ctl(picks("파란 바퀴의 톱니 수","wt",WT.map(t=>t+"개"),S.wt)+GAP+picks("어느 쪽을 돌릴까요?","push",["손잡이","파란 바퀴"],S.push)+(S.push?"":GAP+playBtn("crank","손잡이 돌리기",16)))+`<p>${S.push?"비스듬한 나사산에 막혀 꼼짝하지 않아요. 손을 놓아도 <b>거꾸로 풀리지 않아요.</b>":`손잡이를 <b>${wt(S)}바퀴</b> 돌려야 파란 바퀴가 한 바퀴 돌아요.`}</p>`,
     r:`기타 줄감개가 이 방식이에요. 줄이 당겨도 안 풀리는 건 나사산이 눕고 마찰이 넉넉할 때예요.`,
     hud:S=>[["기어비",wt(S)+" : 1",1],["손잡이",f1(S.a/TAU)+"바퀴",0],["파란 바퀴",f2(S.a/TAU/wt(S))+"바퀴",1]],
     scene:S=>{ const T=wt(S), m=5, R=m*T/2, yw=R+21, y0=-55, A=S.a/RAD, G=flatG("wg",0,y0,T,90+180/T-(A-180)/T,{m,z:16,h:24,tone:S.push?"bad":"acc"}), q=pol(0,y0,R*.66,G.rot/RAD);
       const w=rig("worm",[-150,190],[y0+R+5,y0+R+66],[0,76],worm(A,y0+yw,30,24,Math.PI*m,S.push?"bad":"iron"));
       return {B:[{id:"wax",x:-14,y:y0-14,z:0,w:28,d:28,h:16,...CYL,tone:"dark"},G,hub("wh",0,y0,40),peg("wp",q[0],q[1],40),w],L:[tag("lw",0,y0,56,`${T}개`,S.push?"bad":"sun",-28),tag("lm",186,y0+yw,30,S.push?"꼼짝 안 해요":"손잡이",S.push?"bad":"mute",62)],W:S.push?[{p:seq(15,i=>{ const c=pol(0,y0,R+20,-75+i*4.5); return [c[0],c[1],30]; }),over:1,tone:"bad",arrow:1}]:[],V:[[0,-160,40],[0,150,0],[-190,60,0]]}; }},
    {n:"이의 만남",k:"직접 해보기",h:"톱니 수를 살짝 어긋나게 해요",legend:"검은 점이 찍힌 이는 빨간 이와 만나는 이예요.",
     b:`<p>작은 바퀴에 흠이 난 <b>빨간 이</b>가 하나 있어요. 큰 바퀴의 어느 이가 이 흠과 부딪칠까요?</p>`,
     c:S=>ctl(range("큰 바퀴의 톱니 수","tn",S.tn,18,30,1,S.tn+"개","18개","30개")+GAP+playBtn("spin","돌리기",16))+`<p>${met(S.tn)===S.tn?`<b>${S.tn}개가 골고루</b> 돌아가며 만나요. 작은 바퀴가 ${S.tn}바퀴 돌아야 같은 짝이 다시 만나요.`:`<b>${met(S.tn)}개</b>만 자꾸 만나요. 작은 바퀴가 ${met(S.tn)}바퀴 돌 때마다 같은 짝이 또 부딪쳐서 거기만 닳아요.`}</p>`,
     r:`오래 쓰는 기계는 두 톱니 수가 공통으로 나누어지지 않게 고를 때가 많아요. 24개 대신 25개처럼요.`,
     hud:S=>[["작은 바퀴","12개",0],["큰 바퀴",S.tn+"개",0],["흠과 만나는 이",`${met(S.tn)} / ${S.tn}개`,1]],
     scene:S=>{ const T=S.tn, m=8, D=m*(12+T)/2, x=-D/2-10, a=S.a/RAD, A=flatG("gA",x,0,12,a,{m,tone:"sun"}), ga=mesh(a,12,T,0), G=flatG("gB",x+D,0,T,ga,{m,tone:"acc"}), g=gcd(12,T), q=pol(x,0,m*5.6,a), B=[A,G,hub("ha",x,0,22),hub("hb",x+D,0,22),peg("bad",q[0],q[1],22,7,"bad thin")];
       // 빨간 이(0번)가 오른쪽을 볼 때 만나는 큰 바퀴의 이: 각도가 180도 언저리에 오는 이부터 g칸씩
       const k0=Math.round((180-mesh(0,12,T,0))/360*T); for(let i=0;i<T/g;i++){ const p=pol(x+D,0,m*(T/2-1.9),ga+(k0+i*g)*360/T); B.push(peg("m"+i,p[0],p[1],22,4.5)); }
       return {B,L:[tag("la",x,0,42,"12개","mute",-28),tag("lb",x+D,0,42,T+"개","sun",-28)],V:[[-170,-60,0],[190,0,40],[60,-140,0],[60,140,0]]}; }}
  ]});
}

const CLUTCH=(()=>{
  const Z=100;                                                       // 축의 높이
  // 네모난 엔진 덩어리. off면 꺼진 색
  const motor=(x,off,shake=0)=>{ const m=off?MAT.off:MAT.navy; let s=cube(x,-42,Z-62,112,84,100,m)+onF(x+10,Z-44,92,10,42,"rgba(255,255,255,.16)")+onF(x+10,Z-26,92,10,42,"rgba(255,255,255,.16)"); for(let i=0;i<4;i++) s+=cyl(x+16+i*27,0,Z+38,10,14+(off?0:4*Math.max(0,sin(shake+i*180))),off?MAT.off:MO.copper); return s+onR(-20,Z-20,40,40,x+112,"#1d2736",'class="k"'); };
  const spokes=(r0,r1,a,x,n,c)=>flip(seq(n,i=>pg(barP(pol(0,Z,r0,a+i*360/n),pol(0,Z,r1,a+i*360/n),7).map(q=>[q[0],x,q[1]]),c)).join(""));
  const marks=(r,a,x,n,c,s=4)=>flip(seq(n,i=>{ const q=pol(0,Z,r,a+i*360/n); return face(q[0],q[1],s,x,i?c:"var(--sun)",""); }).join(""));
  const wheelX=(id,x,a,r=78,z=r)=>rig(id,[x,x+44],[-r,r],[z-r,z+r],flip(ART_at(ART.wheelO(r*2.05,44,r*2.05,{a}),-r*1.025,x,z-r*1.025)));
  const fly=(x,a)=>xd(0,Z,86,x,x+20,"iron",56)+marks(76,a,x+20,8,"#55626f"), disk=(x,a,hot)=>xd(0,Z,70,x,x+9,hot?"bad":"wood",48)+xd(0,Z,40,x+9,x+12,"steel",36)+marks(31,a,x+12,4,"#76838f",6)+marks(58,a,x+9,12,hot?"#ffd9a0":"#8a5f30",3.4);
  /* 2 누르는 힘: 마찰 계수 .3, 평균 반지름 10cm, 판의 양면 */
  const Fc=S=>Math.max(0,5000*(1-S.ped/60)), cap=S=>2*.3*Fc(S)*.1, TE=180;
  /* 3 출발: 엔진 .18, 차 쪽 .55 kg·m². 클러치가 전하는 힘이 0에서 300까지 rel초에 걸쳐 커져요 */
  const sim=memo(rel=>{ let e=105,c=0,ae=0,ac=0,heat=0,dead=false,sync=0; const dt=.004, out=[]; for(let i=0;i<=1000;i++){ const t=i*dt, T=Math.min(1,t/rel)*300; if(i%10===0) out.push([e,c,ae,ac]); if(dead){ e=Math.max(0,e-600*dt); c=Math.max(0,c-300*dt); } else if(sync){ e=c=Math.min(200,c+(70-5)/.73*dt); } else { const Tc=Math.min(T,e>c?T:0); e=Math.min(250,e+(70-Tc)/.18*dt); c+=Math.max(0,Tc-5)/.55*dt; heat+=Tc*Math.max(0,e-c)*dt; if(e<52) dead=true; else if(c>=e){ sync=t; e=c; } } ae+=e*dt; ac+=c*dt; } return {out,dead,sync,heat}; });
  const rpm=w=>w*60/TAU, at3=S=>sim(S.rel).out[Math.min(100,Math.round(S.t/.04))];
  /* 4 기어 고르기 */
  const PR=[[14,34],[22,26]], K=3.3, DD=K*24, sel=S=>S.g===1?-1:S.g/2, spin4=S=>S.g===1?0:-S.a*PR[sel(S)][0]/PR[sel(S)][1];
  /* 5 싱크로: 2단(2.0)에서 3단(1.29)으로. 바퀴 둘레 1.9m, 마지막 기어비 4.1 */
  const out5=S=>S.kmh*1000/60/1.9*4.1, fr=S=>S.syn?0:clamp((S.push-20)/45,0,1), gap5=S=>out5(S)*(32/16/(27/21)-1)*(1-fr(S));
  /* 6 토크 컨버터: 멈춤에서 2배, 85%에서 1배로 줄어드는 흔한 모양 */
  const tr=S=>S.sr>=85?1:2-S.sr/85, eff=S=>S.sr/100*tr(S);
  /* 7 무단 변속: 벨트 길이가 그대로인 두 원 */
  const CD=200, LEN=2*CD+Math.PI*108, beltL=(a,b)=>{ const t=Math.asin((b-a)/CD); return 2*CD*Math.cos(t)+Math.PI*(a+b)+2*t*(b-a); }, r2=memo(a=>{ let lo=20,hi=100; for(let i=0;i<40;i++){ const m=(lo+hi)/2; beltL(a,m)<LEN?lo=m:hi=m; } return (lo+hi)/2; });
  return {id:"clutch",title:"클러치와 변속기",sub:"엔진과 바퀴를 잇고 끊고, 알맞은 톱니로 갈아타요.",legend:"작은 모형으로 계산한 예시예요.",key:"수동 변속기 싱크로나이저 토크 컨버터 CVT 무단 변속 반클러치",
    init:()=>({step:0,a:0,b:0,cl:1,go:0,ped:0,rel:1,t:0,g:0,kmh:40,push:0,syn:0,sr:20,r1:34}), enter:S=>{ S.a=S.b=0; S.t=0; if(S.step===4) S.push=0; arrive(S); }, changed:(S,k)=>{ if(k==="rel") S.t=0; if(k==="syn") S.push=0; snap(); },
    acts:{spin,one:(S,dt)=>{ const v=!S.cl&&!S.go; if(v||S.cl&&S.go) return false; S.a+=dt*(S.cl?260:140); if(S.go===0) S.b+=dt*260; if(S.cl) S.b=S.a; },
      press:(S,dt)=>{ S.a+=dt*200; S.b+=dt*200*(cap(S)>=TE?1:cap(S)/TE*.7); }, start:(S,dt)=>{ if(S.t>=4) S.t=0; S.t=Math.min(4,S.t+Math.max(.004,dt)); return S.t<4; },
      shiftIt:(S,dt)=>{ S.a+=dt*120; S.b+=dt*120*(1+gap5(S)/out5(S)); }, oil:(S,dt)=>{ S.a+=dt*220; S.b+=dt*220*S.sr/100; }, belt:(S,dt)=>{ S.a+=dt*110; S.b+=dt*110*S.r1/r2(S.r1); }},
    goals:[["왜 끊어야 할까요?",0],["판을 눌러 힘 전하기",1],["미끄러뜨리며 출발하기",2],["물려 있던 톱니를 축에 걸기",3],["속도를 맞춘 다음 끼우기",4],["기름으로 잇기",5],["단이 없는 변속",6]],
    hud:S=>{ const s=S.step; if(s===0){ const dead=S.cl&&S.go; return [["엔진",dead?"꺼짐":S.go||!S.cl?"분당 800회전":"분당 2,000회전",dead?1:0],["차",S.go?"멈춤":"달리는 중",0]]; } if(s===1) return [["누르는 힘",num(Fc(S))+"N",0],["전할 수 있는 힘",num(cap(S))+" N·m",1],["엔진의 힘",TE+" N·m",0]];
      if(s===2){ const q=at3(S), r=sim(S.rel); return [["엔진",num(rpm(q[0]))+"회전",0],["차 쪽 판",num(rpm(q[1]))+"회전",0],["생기는 열",r.dead?"–":f1(r.heat/1000)+"kJ",1]]; } if(s===3) return [["걸린 단",["1단","중립","2단"][S.g],1],["힘",S.g===1?"안 가요":f2(PR[sel(S)][1]/PR[sel(S)][0])+"배",S.g!==1]];
      if(s===4) return [["나가는 축",num(out5(S))+"회전",0],["3단 톱니",num(out5(S)+gap5(S))+"회전",0],["차이",num(gap5(S))+"회전",1]]; if(s===5) return [["빠르기",S.sr+"%",0],["힘",f2(tr(S))+"배",1],["효율",Math.round(eff(S)*100)+"%",0]]; return [["엔진 쪽 반지름",num(S.r1)+"mm",0],["바퀴 쪽 반지름",num(r2(S.r1))+"mm",0],["기어비",f2(r2(S.r1)/S.r1)+" : 1",1]]; },
    steps:[
      {n:"끊기",k:"직접 해보기",h:"차는 서도 엔진은 돌아야 해요",legend:"기어비는 빼고 단순하게 그렸어요.",
       b:`<p>엔진은 너무 느려지면 꺼져요. 신호등 앞에서 바퀴만 세우려고 사이에 <b>클러치</b>를 두고 잇고 끊어요.</p>`,
       c:S=>{ const dead=S.cl&&S.go; return ctl(picks("클러치","cl",["끊기","잇기"],S.cl)+GAP+picks("차","go",["달리기","멈추기"],S.go)+(dead?"":GAP+playBtn("one","돌려 보기",16)))+`<p>${dead?"멈춘 바퀴가 엔진까지 붙잡아서 <b>시동이 꺼졌어요.</b>":S.cl?"한 덩어리가 되어 엔진 힘이 바퀴까지 가요.":S.go?"바퀴는 서도 엔진은 천천히 돌아요.":"엔진 힘이 끊겨서 차는 기세로만 굴러가요."}</p>`; },
       r:`전기차는 모터가 멈춘 채로도 힘을 내서 보통 클러치가 없어요.`,
       scene:S=>{ const dead=S.cl&&S.go, g=S.cl?0:34, x=-85; return {B:[rig("mo",[-245,-133],[-42,42],[Z-62,Z+56],motor(-245,dead,S.a*2)),XR("fl",-133,x,86,Z,xd(0,Z,12,-133,x-20,"rod",20)+fly(x-20,S.a)),XR("dk",x+g,x+g+12,70,Z,disk(x+g,S.b,0)),XR("sh",x+g+12,150,11,Z,xd(0,Z,10,x+g+12,150,"rod",20)),wheelX("wh",150,S.b,84,Z)],
         L:[tag("l1",-190,0,Z+56,dead?"시동 꺼짐":"엔진",dead?"bad":"mute",-26),tag("l2",x+g/2,0,Z-86,S.cl?"이어짐":"끊김",S.cl?"sun":"mute",40),tag("l3",172,0,Z+84,S.go?"멈춘 바퀴":"구르는 바퀴","mute",-24)],V:[[-260,0,20],[230,0,20]]}; }},
      {n:"판 누르기",k:"직접 해보기",h:"세게 눌러야 미끄러지지 않아요",legend:"마찰 계수 0.3, 판의 평균 반지름 10cm로 계산했어요.",
       b:`<p>스프링이 <b>마찰판</b>을 엔진 쪽 원판에 꽉 눌러요. 클러치 페달을 밟으면 스프링이 물러나면서 누르는 힘이 약해져요.</p>`,
       c:S=>ctl(range("페달을 밟은 정도","ped",S.ped,0,100,5,S.ped+"%","놓음","끝까지")+GAP+playBtn("press","엔진 돌리기",16))+`<p>${cap(S)>=TE?`전할 수 있는 힘이 엔진의 힘보다 커서 <b>한 몸처럼</b> 돌아요.`:cap(S)>0?`엔진의 힘 180을 다 못 받아서 판이 <b>미끄러져요.</b> 열이 나요.`:"판이 떨어졌어요. 엔진만 혼자 돌아요."}</p>`,
       r:`마찰판이 닳거나 기름이 묻으면 페달을 놓아도 미끄러져서, 엔진 소리만 커지고 차는 잘 안 나가요.`,
       scene:S=>{ const g=Math.max(0,S.ped-60)/40*16, hot=cap(S)<TE&&cap(S)>0, x=-60, d=x+20+g, p=d+12+g, q=S.a, th=-28*S.ped/100, py=170, k=pol(-150,150,96,-90+th*-1);
         let sp=flip(seq(14,i=>{ const t=i*360/14+q; return pg([pol(0,Z,56,t-7),pol(0,Z,56,t+7),pol(0,Z,18,t+5),pol(0,Z,18,t-5)].map((u,j)=>[u[0],p+18+(j>1?22-S.ped*.2:0),u[1]]),MO.steel[i%2]); }).join(""));
         const pedal=ext(barP([-150,150],k,13),py,py+10,MO.iron)+pin(-150,150,9,py-6,py+14,"rod")+ext(turn([[-30,-8],[26,-8],[26,6],[-30,6]],k[0],k[1],-(-90+th*-1)*0-th),py-12,py+22,MO.rubber);
         return {B:[XR("fl",x-60,x+20,86,Z,xd(0,Z,14,x-60,x,"rod",20)+fly(x,q)),XR("dk",d,d+12,70,Z,disk(d,S.b,hot)),XR("pp",p,p+42,62,Z,xd(0,Z,60,p,p+18,"steel",44)+sp),XR("sh",p+42,190,10,Z,xd(0,Z,10,p+18,190,"rod",20)+marks(5,S.b,190,1,"#2a313b",3)),rig("ped",[-190,-60],[py-12,py+22],[36,164],pedal)],
           L:[tag("l1",x,0,Z+86,"엔진 쪽 원판","mute",-24),tag("l2",d+6,0,Z-70,hot?"미끄러지는 마찰판":"마찰판",hot?"bad":"sun",46),tag("l3",p+60,0,Z+62,"누름판과 스프링","mute",-34),tag("l4",-150,py,160,"클러치 페달","mute",-26)],V:[[-200,190,0],[230,0,20]]}; }},
      {n:"반쯤 붙이기",k:"직접 해보기",h:"출발할 때는 살살 미끄러뜨려요",legend:SIM,
       b:`<p>엔진은 돌고 차는 서 있어요. 갑자기 붙이면 부딪치듯 걸려요. 페달을 <b>천천히 떼면</b> 판이 미끄러지며 둘의 속도가 만나요.</p>`,
       c:S=>{ const r=sim(S.rel); return ctl(range("페달을 떼는 시간","rel",S.rel,.2,2.6,.2,f1(S.rel)+"초","확","천천히")+GAP+playBtn("start","출발하기",16))+`<p>${r.dead?"너무 빨리 붙여서 엔진이 차를 못 이기고 <b>꺼졌어요.</b>":`${f1(r.sync)}초 만에 속도가 같아졌어요. ${r.heat>9000?"부드럽지만 오래 미끄러져 <b>열이 많이</b> 나요.":"그때부터는 미끄러지지 않아요."}`}</p>`; },
       r:`이렇게 살짝 붙인 상태를 반클러치라고 해요. 언덕에서 오래 쓰면 판이 타고 빨리 닳아요.`,
       scene:S=>{ const r=sim(S.rel), q=at3(S), b=board(10,20,20,250,190), n=clamp(S.t/4,0,1), at=t=>r.out[Math.min(100,Math.round(t*100))], M2=260, x=-190; let s=b.svg+curveOn(b,t=>at(t)[0]/M2,100,"var(--sun-d)")+curveOn(b,t=>at(t)[1]/M2,100,"var(--acc)"); s+=line([[b.x+10+(b.w-20)*n,b.y,b.z+8],[b.x+10+(b.w-20)*n,b.y,b.z+b.h-8]],"#8a99ad",1.6,'stroke-dasharray="4 5"')+spot(b,n,q[0]/M2,"var(--sun)")+spot(b,n,q[1]/M2,"var(--acc)");
         const slip=q[0]-q[1]>4&&S.t>0&&!(r.dead&&S.t>1), gp=S.t>0?0:22; return {B:[XR("fl",x-60,x+20,86,Z,xd(0,Z,14,x-60,x,"rod",20)+fly(x,q[2]/RAD*.25)),XR("dk",x+20+gp,x+32+gp,70,Z,disk(x+20+gp,q[3]/RAD*.25,slip)),XR("sh",x+32+gp,x+124,10,Z,xd(0,Z,10,x+32+gp,x+124,"rod",20)),rig("bd",[b.x,b.x+b.w],[12,21],[b.z,b.z+b.h],s)],
           L:[tag("l1",x+10,0,Z+86,slip?"미끄러지는 중":r.dead&&S.t>1?"꺼짐":S.t>0?"함께 돌아요":"아직 떨어져 있어요",slip?"bad":"mute",-26),tag("lt",b.x+b.w/2,20,b.z+b.h,"노랑 엔진, 파랑 차","mute",-24),tag("l0",b.x+b.w-20,20,b.z,"4초","mute",26)],V:[[-270,0,20],[280,20,20]]}; }},
      {n:"고르기",k:"직접 해보기",h:"톱니는 그대로, 거는 곳만 바꿔요",legend:"톱니 14:34와 22:26인 두 단짜리 모형이에요.",
       b:`<p>아래 축의 톱니바퀴들은 평소에 <b>축 위에서 헛돌아요.</b> 손잡이로 가운데 노란 고리를 밀면, 고리가 한쪽 톱니바퀴를 축에 딱 걸어 줘요.</p>`,
       c:S=>ctl(picks("변속 손잡이","g",["1단","중립","2단"],S.g)+GAP+playBtn("spin","엔진 돌리기",16))+`<p>${["왼쪽 톱니가 걸렸어요. 바퀴 축이 천천히, 세게 돌아요.","톱니는 다 도는데 바퀴 축은 가만히 있어요. 이게 <b>중립</b>이에요.","오른쪽 톱니가 걸렸어요. 바퀴 축이 더 빨리 돌아요."][S.g]}</p>`,
       r:`이 고리를 슬리브라고 해요. 톱니바퀴끼리는 늘 물려 있어서 이가 부러질 걱정이 적어요.`,
       scene:S=>{ const z1=100, z2=z1+DD, xs=[-125,75], B=[], a=S.a, o=spin4(S), y=0; const one=(i)=>{ const [p,q]=PR[i], x=xs[i], on=sel(S)===i, ga=mesh(a,p,q,-90); B.push(rig("lo"+i,[x,x+26],[-62,62],[z1-62,z1+62],flip(gear(y,z1,q,ga,{k:K,y0:x,y1:x+26,m:on?"acc":"iron",hub:.3})))); B.push(rig("up"+i,[x,x+26],[-42,42],[z1+63,z1+130],flip(gear(y,z2,p,a,{k:K,y0:x,y1:x+26,m:"sun",hub:.34})))); };
         const sl=[-86,-28,30][S.g]; B.push(rig("a0",[-235,-125],[-9,9],[z2-9,z2+9],xd(0,z2,8,-235,-125,"rod",18)));
         one(0); B.push(rig("a1",[-99,75],[-9,9],[z2-9,z2+9],xd(0,z2,8,-99,75,"rod",18)),rig("b0",[-93,75],[-34,34],[z1-34,z1+34],xd(0,z1,9,-93,sl,"rod",18)+xd(0,z1,33,sl,sl+44,"sun",30)+xd(0,z1,28,sl+44,sl+45,"iron",30)+flip(seq(6,i=>{ const q=pol(0,z1,24,o+i*60); return face(q[0],q[1],3.4,sl+45,"#2a313b",""); }).join(""))+(sl+45<75?xd(0,z1,9,sl+45,75,"rod",18):"")));
         one(1); B.push(rig("b1",[107,190],[-9,9],[z1-9,z1+9],xd(0,z1,9,107,190,"rod",18)),wheelX("wh",190,o,66,z1));
         return {B,L:[tag("l0",-235,0,z2,"엔진에서","mute",-30),tag("l1",xs[0]+13,0,z1-62,"1단 톱니",S.g===0?"sun":"mute",40),tag("l2",xs[1]+13,0,z1-62,"2단 톱니",S.g===2?"sun":"mute",40),tag("l3",212,0,z1+66,"바퀴로","mute",-24)],V:[[-250,0,40],[250,0,20]]}; }},
      {n:"속도 맞추기",k:"직접 해보기",h:"부딪치기 전에 속도부터 맞춰요",legend:"클러치를 끊고 2단에서 3단으로 넘어가는 순간이에요.",
       b:`<p>도는 속도가 다른데 이를 끼우면 드르륵 긁혀요. 그래서 놋쇠 고리가 먼저 <b>비벼서</b> 속도를 맞춰요. 이걸 <b>싱크로</b>라고 해요.</p>`,
       c:S=>ctl(range("고리를 미는 정도","push",S.push,0,100,5,S.push+"%","떨어짐","끝까지")+range("차의 빠르기","kmh",S.kmh,20,60,10,`시속 ${S.kmh}km`,"느리게","빠르게")+picks("놋쇠 고리","syn",["있음","없음"],S.syn)+GAP+playBtn("shiftIt","돌리기",16))+`<p>${S.push<=20?`3단 톱니가 ${num(gap5(S))}회전 더 빨리 돌아요.`:S.syn?S.push>65?"속도가 다른 채로 이가 부딪쳐 <b>드르륵</b> 긁혀요.":"맞춰 줄 고리가 없어서 차이가 그대로예요.":S.push<65?"비비는 동안 차이가 줄어들어요.":"속도가 같아져서 이가 <b>스르륵</b> 들어가요."}</p>`,
       scene:S=>{ const p=S.push/100, bad=S.syn&&S.push>65, x=-120, rg=x+64+(1-clamp(p/.2,0,1))*26, sl=140-p*(140-(x+70)), aG=S.b, aO=S.a;
         const dog=(r,a,x0,x1,m)=>flip(ext(gearPts(0,Z,r,24,a),x0,x1,M(m)));
         return {B:[XR("sh0",-230,x,9,Z,xd(0,Z,9,-230,x,"rod",18)),XR("g3",x,x+64,92,Z,flip(gear(0,Z,42,aG,{k:4.1,y0:x,y1:x+30,m:"acc",hub:0}))+dog(47,aG,x+30,x+42,bad?"bad":"iron")+xd(0,Z,36,x+42,x+64,"steel",36)),...(S.syn?[]:[XR("br",rg,rg+14,44,Z,flip(ext(gearPts(0,Z,43,24,mix(aO,aG,p<.2?0:1-fr(S))),rg,rg+14,MO.brass)))]),...(sl>x+92?[XR("sm",S.syn?x+64:rg+14,sl,12,Z,xd(0,Z,12,S.syn?x+64:rg+14,sl,"rod",20))]:[]),XR("sl",Math.max(sl,S.syn?x+64:rg+14),sl+50,58,Z,xd(0,Z,57,sl,sl+50,"sun",44)+xd(0,Z,60,sl+18,sl+30,"sun",44)+flip(ext(ringP(0,Z,44,40),sl+50,sl+51,MO.iron)+seq(8,i=>{ const q=pol(0,Z,34,aO+i*45); return face(q[0],q[1],4.5,sl+51,i?"#2a313b":"var(--sun)",""); }).join(""))),XR("sh",sl+51,250,9,Z,xd(0,Z,9,sl+51,250,"rod",18))],
           L:[tag("l1",x+15,0,Z+92,`3단 톱니 ${num(out5(S)+gap5(S))}`,"mute",-24),...(S.syn?[]:[tag("l2",rg+7,0,Z-44,"놋쇠 고리",fr(S)>0&&fr(S)<1?"bad":"mute",60)]),tag("l3",sl+25,0,Z+60,`고리 ${num(out5(S))}`,bad?"bad":"sun",-34)],V:[[-240,0,20],[260,0,20]]}; }},
      {n:"기름 날개",k:"직접 해보기",h:"선풍기 두 대처럼 이어요",legend:"멈췄을 때 2배인 흔한 토크 컨버터를 단순하게 셈했어요.",
       b:`<p>선풍기 하나를 켜면 마주 본 선풍기도 따라 돌아요. 바람 대신 <b>기름</b>을 쓰면 엔진과 바퀴를 부드럽게 이어요. 이게 <b>토크 컨버터</b>예요.</p>`,
       c:S=>ctl(range("바퀴 쪽 날개의 빠르기","sr",S.sr,0,95,5,`엔진의 ${S.sr}%`,"멈춤","거의 같음")+GAP+playBtn("oil","엔진 돌리기",16))+`<p>${S.sr===0?"바퀴가 멈춰도 엔진은 꺼지지 않아요. 미는 힘은 <b>2배</b>예요.":S.sr<85?`가운데 날개가 기름을 되돌려 힘을 <b>${f2(tr(S))}배</b>로 키워요. 대신 기름이 데워져요.`:"둘이 거의 같이 돌아서 힘은 그대로 전해져요."}</p>`,
       r:`기름은 조금씩 미끄러져서 아까워요. 그래서 달릴 때는 속의 판을 붙여 완전히 이어 버려요.`,
       scene:S=>{ const fan=(x,a,n,m,r,ring)=>flip(ART_at(ART.fanO(2*r/.98,34,2*r/.98,{a,n,m,ring}),-r/.98,x,Z-r/.98)), F=(id,x,s,r=84)=>XR(id,x,x+34,r,Z,s), flow=(y,z,o)=>({p:[[-88,y,z],[72,y+o,z+o]],tone:"mute",over:0,flow:go2(S.sr<50?1:1.8,"sun",2)});
         return {B:[XR("sh0",-230,-130,10,Z,xd(0,Z,10,-230,-130,"rod",18)),F("im",-130,fan(-130,S.a,11,"sun",82,1)),F("st",-22,fan(-22,S.sr>85?S.b:0,7,"steel",44,0),46),F("tu",80,fan(80,S.b,9,"acc",82,0)),XR("sh",114,235,10,Z,xd(0,Z,10,114,235,"rod",18)+marks(5,S.b,235,1,"#2a313b",3))],
           L:[tag("l1",-113,0,Z+84,"엔진 쪽 날개","sun",-24),tag("l2",-5,0,Z-46,"되돌리는 날개","mute",48),tag("l3",97,0,Z+84,"바퀴 쪽 날개","mute",-24)],W:[flow(-46,Z+30,0),flow(46,Z+30,0)],V:[[-245,0,20],[250,0,20]]}; }},
      {n:"무단 변속",k:"직접 해보기",h:"단 없이 매끄럽게 바꿔요",legend:"벨트 길이가 늘 같도록 두 반지름을 계산했어요.",
       b:`<p>원뿔 두 개를 마주 붙인 바퀴에 벨트를 걸어요. 원뿔 사이를 <b>좁히면</b> 벨트가 바깥으로 밀려나 반지름이 커져요.</p>`,
       c:S=>ctl(range("엔진 쪽 벨트 반지름","r1",S.r1,30,78,2,S.r1+"mm","작게","크게")+GAP+playBtn("belt","돌리기",16))+`<p>기어비는 ${f2(r2(S.r1)/S.r1)}예요. ${S.r1<48?"힘이 세서 <b>출발하거나 언덕을</b> 오를 때 좋아요.":S.r1<61?"엔진과 바퀴 쪽이 비슷한 빠르기로 돌아요.":"바퀴 쪽이 더 빨리 돌아서 <b>빠르게 달릴 때</b> 좋아요."}</p>`,
       r:`단이 없어서 덜컹임이 없고 엔진을 알맞은 회전에 둘 수 있어요. 자동차에는 쇠로 만든 벨트를 많이 써요.`,
       scene:S=>{ const z=110, x1=-CD/2, x2=CD/2, a=S.r1, b=r2(a), t=Math.asin((b-a)/CD)/RAD, R=88, half=r=>4+(R-r)*.42;
         const loop=[...seq(17,i=>pol(x1,z,a,90+t+(180-2*t)*i/16)),...seq(17,i=>pol(x2,z,b,-90-t+(180+2*t)*i/16))], pl=loop.map(q=>[q[0],0,q[1]]); pl.push(pl[0]);
         const cone=(x,r,ang,front,m)=>{ const g=half(r), Y=front?g:-g, n=40, O=ringP(x,z,R,n), I=ringP(x,z,14,n), c=M(m); if(!front) return pin(x,z,12,Y-60,Y-18,"rod")+ext(O,Y-20,Y-10,c)+seq(3,k=>face(x,z,R*(1-k*.25),Y-10+k*3,["#8a96a3","#a9b4c0","#c5ced8"][k],'class="k"')).join("")+pin(x,z,13,Y-4,g,"rod"); let s=wall(O,Y,Y+9,c)+face(x,z,R,Y+9,"rgba(214,224,235,.42)","")+face(x,z,R*.5,Y+9,"rgba(170,184,200,.5)",'class="k"')+pin(x,z,16,Y+9,Y+30,m); for(let i=0;i<4;i++){ const q=pol(x,z,R*.8,ang+i*90); s+=face(q[0],q[1],5,Y+9,i?"#55626f":m==="sun"?"var(--sun)":"var(--acc)",""); } return s; };
         const belt=line(pl,"var(--line-art,#1d2736)",17)+line(pl,"#e59a3c",13)+line(pl,"#7a4a12",11,`stroke-dasharray="3 9" stroke-dashoffset="${(((S.a*RAD*a*1.0)%12)+12)%12}"`);
         const s=cone(x1,a,-S.a,0,"sun")+cone(x2,b,-S.b,0,"acc")+belt+cone(x1,a,-S.a,1,"sun")+cone(x2,b,-S.b,1,"acc");
         return {B:[rig("cv",[x1-90,x2+90],[-90,64],[20,200],s)],L:[tag("l1",x1,40,z-90,`엔진 쪽 ${S.r1}mm`,"sun",34),tag("l2",x2,40,z-90,`바퀴 쪽 ${num(b)}mm`,"mute",34)],V:[[-230,0,20],[230,0,20]]}; }}
    ]};
})();

const DIFF=(()=>{
  const TW=1.5, WB=2.7, CIR=1.9;                                     // 바퀴 사이 거리, 앞뒤 거리, 바퀴 둘레(m)
  const add3=(...v)=>[0,1,2].map(i=>v.reduce((s,q)=>s+q[i],0)), mul=(v,k)=>v.map(q=>q*k);
  // 틀(e1,e2,u) 위에 놓인 단면: 축 위 h 자리에 [[a,b],…]
  const sec=(O,e1,e2,u,h,p)=>p.map(([a,b])=>add3(O,mul(u,h),mul(e1,a),mul(e2,b)));
  // 땅 위를 구르는 바퀴: 중심 (x,y), 반지름 r, 폭 w, 가는 방향 hd(도), 구른 각도 a
  const roll3=(x,y,r,w,hd,a,m="rubber",z=r)=>{ const t=[cos(hd),sin(hd),0], n=[-sin(hd),cos(hd),0], e2=[0,0,1], u=mul(n,-1), O=[x,y,z], ring=k=>ringP(0,0,k,26); let s=solid([{m,f:loft(sec(O,t,e2,u,-w/2,ring(r)),sec(O,t,e2,u,w/2,ring(r)))}]);
    const k=u[0]+u[1]>0?w/2:-w/2, F=(p,c,o="")=>pg(sec(O,t,e2,u,k,p),c,o); s+=F(ring(r*.66),"#cfd6de")+F(ring(r*.52),"#5d6976"); for(let i=0;i<5;i++) s+=F(barP([0,0],pol(0,0,r*.58,-a+i*72),r*.16),i?"#eef2f6":"var(--sun)",NOL); return s+F(ring(r*.15),"var(--acc)"); };
  /* 진짜 차동 기어: 가운데 O, 상자가 돈 각도 f, 작은 기어가 스스로 돈 각도 q. 양쪽 기어의 각도는 맞물림에서 나와요 */
  const TT=14, sideA=(f,q,right)=>f+180/TT+(right?-q:q);
  const diff3=(x,z,f,q,{lock=0,stuck=0,drive=1}={})=>{ const O=[x,0,z], X=[1,0,0], Y=[0,1,0], Zv=[0,0,1], g=(h,a)=>gearPts(0,0,h,TT,a), R=44, r=25, L=[];
    const back=xd(0,z,20,x-86,x-72,"rod",22)+flip(gear(0,z,40,f*1+4.5,{k:4.5,y0:x-72,y1:x-58,m:"acc",hub:0,plain:1})), al=sideA(f,q,0), ar=sideA(f,q,1);
    L.push({m:"rod",f:loft(sec(O,Y,Zv,X,-R,g(R,al)),sec(O,Y,Zv,X,-r,g(r,al)))},{m:stuck?"bad":"rod",f:loft(sec(O,Y,Zv,X,r,g(r,ar)),sec(O,Y,Zv,X,R,g(R,ar)))},{m:"rod",f:loft(sec(O,Y,Zv,X,R,ringP(0,0,22,20)),sec(O,Y,Zv,X,R+10,ringP(0,0,22,20)))});
    for(const k of [0,180]){ const u=[0,cos(f+k),sin(f+k)], fr=u[1]+u[2]>0?70:-70, e2=[0,sin(f+k),-cos(f+k)]; L.push({m:"sun",f:loft(sec(O,X,e2,u,r,g(r,q)),sec(O,X,e2,u,R,g(R,q)))},{m:"rod",f:loft(sec(O,X,e2,u,0,ringP(0,0,6,12)),sec(O,X,e2,u,r,ringP(0,0,6,12)))});
      const box=[[-58,-8],[10,-8],[10,8],[-58,8]]; L.push({m:"violet",bias:fr,f:loft(sec(O,X,e2,u,R+4,box),sec(O,X,e2,u,R+14,box))}); }
    let s=back+solid(L); if(drive){ const px=x-30, pr=20, a=-f*4, sm=gearPts(px,z,pr*.72,10,a), bg=gearPts(px,z,pr,10,a), A3=(p,y)=>p.map(v=>[v[0],y,v[1]]).reverse(); s+=solid([{m:"sun",f:loft(A3(sm,64),A3(bg,92))}])+pin(px,z,9,92,150,"rod",18); } return s; };
  const wheel=(id,x,a,z,r=62,o={})=>rig(id,[x,x+34],[-r,r],[z-r,z+r],flip(ART_at(ART.wheelO(r*2.05,34,r*2.05,{a,...o}),-r*1.025,x,z-r*1.025)));
  /* 1, 2 직각 모퉁이 */
  const Lq=(R,k)=>Math.PI/2*(R+k*TW/2), DL=Math.PI/2*TW;
  /* 3 톱니 막대 */
  const rk=S=>S.hold===1?[0,2*S.pull]:S.hold===2?[2*S.pull,0]:[S.pull,S.pull];
  /* 4 진짜 기어 */
  const TURN=[0,.3,-.3,1], spd=S=>[1+TURN[S.tn],1-TURN[S.tn]];
  /* 5, 6 바퀴마다 4,000N으로 땅을 눌러요. 왼쪽은 마른 길(0.8) */
  const N=4000, NEED=1500, lo=S=>N*S.mu/100, HI=N*.8, pull=(S,k)=>{ const a=lo(S); return [k===0?Math.min(HI,a):k===1?Math.min(HI,3*a):HI,a]; }, sum=a=>a[0]+a[1], ground=mu=>mu<20?"얼음":mu<40?"눈길":mu<65?"젖은 길":"마른 길";
  const patch=(id,x,mu,z=0)=>{ const c=mu<20?["#e4f5ff","#b5dcf2","#8fc3e0"]:mu<40?["#ffffff","#dfe7ef","#c2cedb"]:mu<65?["#8d9dad","#6b7c8d","#546473"]:["#b9b2a6","#968f83","#787267"]; return rig(id,[x-52,x+52],[-90,90],[z,z+8],cube(x-52,-90,z,104,180,8,c)+(mu<20?line([[x-30,-50,z+8],[x+8,-20,z+8],[x-4,24,z+8]],"#fff",2.4)+line([[x+10,30,z+8],[x+34,56,z+8]],"#fff",2.4):mu<40?[[-30,-60],[20,-30],[-10,40],[30,60]].map(([a,b])=>disc(x+a,b,z+8,5,"#eef4fa",NOL)).join(""):[[-26,-66],[18,-44],[-34,30],[26,48],[2,70]].map(([a,b])=>disc(x+a,b,z+8,3,"rgba(30,35,45,.28)",NOL)).join(""))); };
  /* 7 네 바퀴가 그리는 원 */
  const four=S=>{ const R=S.r4, i=R-TW/2, o=R+TW/2, f=q=>Math.hypot(q,WB); return {ri:i,ro:o,fi:f(i),fo:f(o),fa:(f(i)+f(o))/2,R}; }, pc=v=>Math.round(v*100);
  const steps=[
      {n:"모퉁이",k:"직접 해보기",h:"바깥 바퀴가 더 먼 길을 가요",legend:"바퀴 사이 거리 1.5m, 바퀴 둘레 1.9m로 계산했어요. 바퀴는 조금 크게 그렸어요.",
       b:`<p>운동장을 여럿이 나란히 돌면 바깥 줄이 더 많이 걸어요. 자동차 바퀴도 그래요. 직각으로 꺾는 동안 두 바퀴가 <b>간 거리</b>를 재 볼까요?</p>`,
       c:S=>ctl(range("도는 길의 반지름","rad",S.rad,3,9,.5,f1(S.rad)+"m","좁게","넓게")+GAP+playBtn("corner","꺾어 보기",16))+`<p>바깥 ${f1(Lq(S.rad,1))}m, 안쪽 ${f1(Lq(S.rad,-1))}m. 차이는 <b>${f1(DL)}m</b>예요. 크게 돌아도 좁게 돌아도 차이는 똑같아요!</p>`,
       r:`차이는 바퀴 사이 거리와 꺾은 각도로만 정해져요. 직각이면 바깥 바퀴가 1.2바퀴쯤 더 돌아요.`,
       hud:S=>[["바깥 바퀴",f1(Lq(S.rad,1)/CIR)+"바퀴",1],["안쪽 바퀴",f1(Lq(S.rad,-1)/CIR)+"바퀴",0]],
       scene:S=>{ const k=235/(S.rad+TW/2), O=[-30,40], t=S.q*90, A=(r,a)=>[O[0]+r*k*cos(a),O[1]-r*k*sin(a),1], ri=S.rad-TW/2, ro=S.rad+TW/2, w=(id,r,c)=>{ const q=A(r,t), a=-t-90, R=27; return rig(id,[q[0]-30,q[0]+30],[q[1]-30,q[1]+30],[0,56],roll3(q[0],q[1],R,17,a,r*Math.PI/2*S.q/CIR*360,"rubber")); };
         const arc=(r,b,tone)=>({p:seq(25,i=>A(r,b*i/24)),tone}), c1=A(ri,t), c2=A(ro,t), strip=(id,y,L,m,full)=>[rig(id+"f",[-300,-300+full*k],[y,y+20],[0,3],cube(-300,y,0,full*k,20,3,MAT.pad)),rig(id,[-300,-300+Math.max(2,L*k)],[y,y+20],[3,11],cube(-300,y,3,Math.max(2,L*k),20,8,MAT[m]))];
         return {B:[...strip("so",136,Lq(S.rad,1)*S.q,"sun",Lq(S.rad,1)),...strip("si",176,Lq(S.rad,-1)*S.q,"acc",Lq(S.rad,-1)),w("wi",ri),w("wo",ro),rig("ax",[Math.min(c1[0],c2[0])-1,Math.max(c1[0],c2[0])+1],[Math.min(c1[1],c2[1])-1,Math.max(c1[1],c2[1])+1],[22,32],line([[c1[0],c1[1],27],[c2[0],c2[1],27]],"var(--line-art,#1d2736)",9)+line([[c1[0],c1[1],27],[c2[0],c2[1],27]],"#cfd6de",5.4))],
           W:[arc(ro,90,"mute"),arc(ri,90,"mute"),arc(ro,t,"sun"),arc(ri,t,"acc"),{p:[[O[0],O[1],1],A(ro,0)],tone:""},{p:[[O[0],O[1],1],A(ro,90)],tone:""}],L:[tag("l1",-300,146,8,"바깥","sun",-24),tag("l2",-300,186,8,"안쪽","mute",30)],V:[[210,40,0],[-30,-200,0],[80,200,0]]}; }},
      {n:"한 축이면",k:"직접 해보기",h:"함께 돌면 한쪽은 끌려가요",legend:"직각으로 꺾을 때예요. 빨강은 구르지 못하고 미끄러진 거리예요.",
       b:`<p>막대 하나로 묶으면 두 바퀴가 <b>똑같이</b> 돌아요. 가야 할 거리는 다른데요.</p>`,
       c:S=>ctl(picks("두 바퀴","tie",["막대 하나로 묶기","따로 돌게 하기"],S.tie)+range("도는 길의 반지름","rad",S.rad,3,9,.5,f1(S.rad)+"m","좁게","넓게")+GAP+playBtn("spin","굴려 보기",16))+`<p>${S.tie?"미끄러지지 않아요. 그런데 엔진 힘은 <b>어떻게</b> 나눠 줄까요?":`바퀴마다 길이의 <b>${Math.round(75/S.rad)}%</b>쯤을 억지로 미끄러져요. 타이어가 닳고 차가 잘 안 꺾여요.`}</p>`,
       r:`막대 하나로 묶인 고카트는 꺾을 때 안쪽 뒷바퀴가 살짝 들리게 만들어요.`,
       hud:S=>[["바깥이 갈 길",f1(Lq(S.rad,1))+"m",0],["안쪽이 갈 길",f1(Lq(S.rad,-1))+"m",0],["미끄러진 거리",S.tie?"0m":`${f1(DL/2)}m씩`,1]],
       scene:S=>{ const e=.75/S.rad, U=165, z=62, a=-S.a, w=(x,k)=>wheel("w"+k,x,a*(S.tie?1+k*e:1),z), road=(id,x,k)=>{ const need=U*(1+k*e), base=S.tie?need:Math.min(need,U), red=S.tie?0:Math.abs(need-U), y0=66; return [rig(id,[x-15,x+15],[y0,y0+base],[0,4],cube(x-15,y0,0,30,base,4,MAT.navy)+seq(Math.floor(base/16),i=>onT(x-11,y0+5+i*16,22,6,4,"rgba(255,255,255,.3)")).join("")),...(red?[rig(id+"r",[x-15,x+15],[y0+base,y0+base+red],[0,4],cube(x-15,y0+base,0,30,red,4,MAT.bad))]:[])]; };
         return {B:[w(-150,1),rig("bar",[-116,S.tie?-14:120],[-10,10],[z-10,z+10],xd(0,z,9,-116,S.tie?-14:120,S.tie?"rod":"bad",20)),...(S.tie?[rig("bar2",[14,120],[-10,10],[z-10,z+10],xd(0,z,9,14,120,"rod",20))]:[]),w(120,-1),...road("r1",-133,1),...road("r2",137,-1)],
           L:[tag("l1",-133,0,z+62,"바깥 바퀴","sun",-24),tag("l2",137,0,z+62,"안쪽 바퀴","mute",-24),...(S.tie?[tag("l3",0,0,z,"무엇으로 이을까요?","mute",46)]:[])],V:[[-150,270,0],[170,270,0]]}; }},
      {n:"작은 톱니",k:"직접 해보기",h:"가운데 톱니가 저절로 나눠 줘요",legend:"톱니 막대 두 개로 바꿔 그린 모형이에요.",
       b:`<p>톱니 막대 두 개 사이에 톱니바퀴를 끼우고 <b>톱니바퀴의 축</b>을 위로 당겨요. 막대 하나가 막히면 어떻게 될까요?</p>`,
       c:S=>ctl(picks("막힌 쪽","hold",["없음","왼쪽","오른쪽"],S.hold)+range("축을 당긴 거리","pull",S.pull,0,50,1,S.pull+"mm","그대로","높이"))+`<p>${S.hold?`톱니바퀴가 막힌 막대를 <b>굴러 올라가며</b> 다른 막대를 두 배, ${2*S.pull}mm 밀어 올려요.`:"양쪽이 똑같이 버티니 톱니바퀴는 돌지 않고 둘을 <b>똑같이</b> 끌어 올려요."}</p>`,
       r:`어느 쪽이 얼마나 움직이든 둘을 더하면 당긴 거리의 두 배예요. 이것이 차동 기어의 비밀이에요.`,
       hud:S=>{ const [l,r]=rk(S); return [["왼쪽 막대",l+"mm",S.hold===2],["오른쪽 막대",r+"mm",S.hold===1],["평균",S.pull+"mm",0]]; },
       scene:S=>{ const [l,r]=rk(S), K=8, T=16, R=K*T/2, z0=128, zc=z0+S.pull, a=(r-l)/2/R/RAD, pitch=Math.PI*K;
         // 막대의 이: 톱니바퀴의 이가 없는 자리에 오도록 (각도 0과 180에서 톱니바퀴의 이가 막대를 봐요)
         const rk1=(sg,dz,m)=>{ const x=sg*R, t=[]; for(let i=-6;i<=6;i++){ const c=z0+dz+(i+.5)*pitch; if(c<32+dz||c>208+dz) continue; t.push([x+sg*4.6,c-pitch*.27],[x-sg*3.8,c-pitch*.13],[x-sg*3.8,c+pitch*.13],[x+sg*4.6,c+pitch*.27]); } return ext([[x+sg*30,14+dz],[x+sg*4.6,14+dz],...t,[x+sg*4.6,222+dz],[x+sg*30,222+dz]],-10,10,M(m)); };
         let s=ext([[-140,0],[140,0],[140,10],[-140,10]],-22,22,MO.iron)+rk1(-1,l,S.hold===1?"bad":"acc")+gear(0,zc,T,a,{k:K,y0:-10,y1:10,m:"sun",hub:0})+rk1(1,r,S.hold===2?"bad":"acc")+ext([[-8,zc-4],[8,zc-4],[8,zc+128],[-8,zc+128]],12,20,MAT.steel)+pin(0,zc,12,10,26,"rod")+ext(ringP(0,zc+140,17,24),12,20,MAT.steel)+face(0,zc+140,8,20,"var(--stage)","");
         if(S.hold) { const x=(S.hold===1?-1:1)*(R+48); s+=ext([[x-14,10],[x+14,10],[x+14,216],[x-14,216]],-14,14,MO.iron)+ext([[x-30,210],[x+30,210],[x+30,238],[x-30,238]],-14,14,M("bad")); }
         return {B:[rig("rk",[-142,142],[-22,28],[0,342],s)],L:[tag("l1",-92,20,30,`왼쪽 ${l}mm`,S.hold===1?"bad":"sun",74),tag("l2",92,20,30,`오른쪽 ${r}mm`,S.hold===2?"bad":"sun",74),tag("l3",60,20,zc+140,"축을 당겨요","mute",-14)],V:[[-200,0,0],[200,0,0]]}; }},
      {n:"차동 기어",k:"직접 해보기",h:"막대를 둥글게 말면 차동 기어예요",legend:"파란 큰 톱니가 상자를 돌리고, 노란 기어가 양쪽 은색 기어를 밀어요.",
       b:`<p>톱니 막대를 둥글게 말아 은색 기어로 만들었어요. 노란 <b>작은 기어</b>는 상자와 함께 돌면서, 필요할 때만 <b>스스로도</b> 돌아요.</p>`,
       c:S=>ctl(picks("가는 길","tn",["똑바로","오른쪽 굽이","왼쪽 굽이","오른쪽 바퀴 잡기"],S.tn)+GAP+playBtn("drive","엔진 돌리기",16))+`<p>${["노란 기어는 제자리에서 돌지 않아요. 모두 <b>한 덩어리로</b> 돌아요.","노란 기어가 천천히 돌며 바깥인 왼쪽을 빠르게, 오른쪽을 느리게 해요.","이번에는 거꾸로 돌아 오른쪽이 빨라져요.","오른쪽은 멈추고 왼쪽이 <b>두 배</b>로 돌아요."][S.tn]}</p>`,
       r:`똑바로 갈 때는 작은 기어가 쉬기 때문에 거의 닳지 않아요.`,
       hud:S=>{ const [l,r]=spd(S); return [["왼쪽",num(l*100)+"",l>1],["상자","100",0],["오른쪽",num(r*100)+"",r>1]]; },
       scene:S=>{ const z=100, f=S.f, q=S.f*TURN[S.tn], al=sideA(f,q,0), ar=sideA(f,q,1), st=S.tn===3; return {B:[wheel("wl",-232,al,z),rig("sl",[-198,-86],[-9,9],[z-9,z+9],xd(0,z,9,-198,-86,"rod",20)),rig("df",[-86,54],[-94,150],[z-96,z+96],diff3(0,z,f,q,{stuck:st})),rig("sr",[54,190],[-9,9],[z-9,z+9],xd(0,z,9,54,190,"rod",20)),wheel("wr",190,ar,z,62,{st:st?"bad":"ok"})],
         L:[tag("l1",-215,0,z+62,`왼쪽 ${num(spd(S)[0]*100)}`,spd(S)[0]>1?"sun":"mute",-24),tag("l2",207,0,z+62,`오른쪽 ${num(spd(S)[1]*100)}`,st?"bad":spd(S)[1]>1?"sun":"mute",-24),tag("l3",-30,150,z,"엔진에서","mute",34)],V:[[-245,0,20],[245,0,20]]}; }},
      {n:"빙판",k:"직접 해보기",h:"한쪽이 미끄러우면 둘 다 힘을 못 써요",legend:"바퀴마다 4,000N으로 누르고, 왼쪽은 늘 마른 길이라고 봤어요.",
       b:`<p>차동 기어는 양쪽에 <b>같은 힘</b>을 나눠 줘요. 미끄러운 쪽이 조금밖에 못 버티면 마른 쪽도 <b>딱 그만큼만</b> 받아요. 언덕에는 1,500N이 필요해요.</p>`,
       c:S=>ctl(range("오른쪽 바닥의 잡는 힘","mu",S.mu,5,80,5,`${ground(S.mu)} ${f2(S.mu/100)}`,"빙판","마른 길")+GAP+playBtn("ice","출발하기",16))+`<p>${num(lo(S))} + ${num(lo(S))} = <b>${num(2*lo(S))}N</b>. ${2*lo(S)<NEED?"힘이 모자라요. 오른쪽만 <b>헛돌고</b> 마른 길 위의 왼쪽은 가만히 있어요.":"언덕을 오를 수 있어요."}</p>`,
       r:`한쪽 바퀴가 눈에 빠졌을 때 가속 페달을 더 밟아도 소용없는 까닭이에요. 헛도는 쪽만 더 빨리 돌아요.`,
       hud:S=>[["왼쪽 힘",num(lo(S))+"N",0],["오른쪽 힘",num(lo(S))+"N",0],["모두",num(2*lo(S))+"N",1]],
       scene:S=>{ const z=70, stuck=2*lo(S)<NEED, h=v=>10+v*.05, bars=[-1,1].map((k,i)=>part("bar","f"+i,k*165+(k<0?-0:0),-150,{w:44,d:44,h:h(lo(S)),m:stuck?"bad":"green",grow:1}));
         return {B:[patch("p1",-133,80),patch("p2",137,S.mu),...bars,wheel("wl",-150,-S.b,z),rig("bx",[-116,120],[-24,24],[z-24,z+24],xd(0,z,9,-116,-24,"rod",20)+xd(0,z,23,-24,24,"acc",32)+xd(0,z,9,24,120,"rod",20)),wheel("wr",120,-S.a,z,62,{st:stuck?"bad":"ok"})],
           L:[above(bars[0],num(lo(S))+"N",{tone:stuck?"bad":"ok"}),above(bars[1],num(lo(S))+"N",{tone:stuck?"bad":"ok"}),tag("g1",-133,90,0,"마른 길","mute",44),tag("g2",137,90,0,ground(S.mu),stuck?"bad":"mute",44)],V:[[-165,-150,170],[165,-150,190],[-250,0,20],[250,0,20]]}; }},
      {n:"잠그기",k:"직접 해보기",h:"헛돌면 둘을 다시 묶어요",legend:"미끄럼 제한은 한쪽에 최대 3배까지 더 보낸다고 보고 계산했어요.",
       b:`<p>눈길에서는 차동 기어를 <b>잠그는</b> 게 나아요. 덜 미끄러운 쪽이 제힘을 다 써요.</p>`,
       c:S=>{ const p=pull(S,S.lk); return ctl(picks("차동 기어","lk",["보통","미끄럼 제한","잠금"],S.lk)+range("오른쪽 바닥의 잡는 힘","mu",S.mu,5,80,5,`${ground(S.mu)} ${f2(S.mu/100)}`,"빙판","마른 길")+GAP+playBtn("ice","출발하기",16))+`<p>${num(p[0])} + ${num(p[1])} = <b>${num(sum(p))}N</b>. ${sum(p)<NEED?"아직 못 올라가요.":S.lk===2?"올라가요! 마른 길에서는 풀어요.":"언덕을 올라가요!"}</p>`; },
       r:`헛도는 바퀴에만 브레이크를 걸어서 다른 쪽에 힘을 보내는 차도 많아요.`,
       hud:S=>{ const p=pull(S,S.lk); return [["왼쪽 힘",num(p[0])+"N",S.lk>0],["오른쪽 힘",num(p[1])+"N",0],["모두",num(sum(p))+"N",1]]; },
       scene:S=>{ const z=100, p=pull(S,S.lk), go=sum(p)>=NEED, f=S.a, q=go?0:S.a, col=S.lk===2?"bad":"sun", al=sideA(f,q,1), sl=S.lk===2?56:S.lk===1?66:92, ar=(id,x,v)=>({p:[[x,64,10],[x,64+20+v*.034,10]],over:1,arrow:1,tone:go?"acc":"bad"});
         return {B:[patch("p1",-215,80,z-70),patch("p2",207,S.mu,z-70),wheel("wl",-232,-sideA(f,q,1),z),rig("sl",[-198,-86],[-9,9],[z-9,z+9],xd(0,z,9,-198,-86,"rod",20)),rig("df",[-86,54],[-94,96],[z-96,z+96],diff3(0,z,-f,-q,{drive:0})),rig("sr",[54,190],[-34,34],[z-34,z+34],xd(0,z,9,54,sl,"rod",20)+(S.lk?xd(0,z,33,sl,sl+20,col,30)+flip(seq(6,i=>{ const c=pol(0,z,23,-f+i*60); return face(c[0],c[1],4,sl+20,"#2a313b",""); }).join("")):"")+xd(0,z,9,S.lk?sl+20:sl,190,"rod",20)),wheel("wr",190,-sideA(f,q,0),z,62,{st:go?"ok":"bad"})],
           L:[tag("l1",-215,0,z+62,num(p[0])+"N",go?"ok":"bad",-24),tag("l2",207,0,z+62,num(p[1])+"N",go?"ok":"bad",-24),tag("l3",0,0,z+92,["따로따로 돌아요","살짝 붙잡아요","한 축으로 묶였어요"][S.lk],["mute","sun","bad"][S.lk],-24),tag("g2",207,90,z-70,ground(S.mu),"mute",40)],V:[[-250,0,20],[262,0,20]]}; }},
      {n:"네 바퀴",k:"직접 해보기",h:"앞바퀴와 뒷바퀴도 가는 길이 달라요",legend:"바퀴 사이 1.5m, 앞뒤 2.7m인 차로 계산했어요. 뒤쪽 가운데가 100이에요.",
       b:`<p>네 바퀴는 저마다 다른 원을 그려요. 그래서 앞, 뒤, <b>가운데</b>에 차동 기어가 하나씩 필요해요.</p>`,
       c:S=>{ const q=four(S); return ctl(range("도는 길의 반지름","r4",S.r4,4,20,1,S.r4+"m","좁게","넓게")+picks("가운데 차동 기어","mid",["있음","묶어 둠"],S.mid)+GAP+playBtn("roll4","굴려 보기",16))+`<p>앞쪽이 뒤쪽보다 <b>${f1((q.fa/q.R-1)*100)}%</b> 더 가요. ${S.mid?"묶어 두면 앞뒤가 서로 버텨서 마른 길에서는 끼익 끌려요.":"가운데 기어가 그 차이를 받아 줘요."}</p>`; },
       r:`앞뒤를 묶는 방식의 차는 마른 길에서 풀고 달리도록 안내해요.`,
       hud:S=>{ const q=four(S); return [["앞쪽 평균",f1(q.fa/q.R*100),1],["뒤쪽 평균","100",0]]; },
       scene:S=>{ const q=four(S), X=115, Y=88, R=34, z=R, hi=Math.atan2(WB,q.ri)/RAD, ho=Math.atan2(WB,q.ro)/RAD, W4=[["ri",-X,Y,0,q.ri],["ro",-X,-Y,0,q.ro],["fi",X,Y,hi,q.fi],["fo",X,-Y,ho,q.fo]], bad=S.mid, B=W4.map(([id,x,y,h,r])=>rig("w"+id,[x-38,x+38],[y-(y>0?20:36),y+(y>0?36:20)],[0,2*R],roll3(x,y,R,22,h,S.a*r/q.R)));
         const sh=(id,x0,x1,y0,y1,m="rod")=>rig(id,[x0,x1],[y0,y1],[z-8,z+8],x1-x0>y1-y0?xd((y0+y1)/2,z,7,x0,x1,m,18):pin((x0+x1)/2,z,7,y0,y1,m,18)), dg=(id,x,m)=>rig(id,[x-22,x+22],[-22,22],[z-22,z+22],xd(0,z,21,x-20,x+12,m,30)+xd(0,z,12,x+12,x+22,"steel",22)+marks4(x+12,z,S.a));
         B.push(sh("a1",-X-7,-X+7,-Y+14,-22),sh("a2",-X-7,-X+7,22,Y-14),sh("a3",X-7,X+7,-Y+14,-22),sh("a4",X-7,X+7,22,Y-14),dg("dr",-X,"acc"),sh("s1",-X+22,-22,-8,8,bad?"bad":"rod"),dg("dc",0,bad?"bad":"sun"),sh("s2",22,X-22,-8,8,bad?"bad":"rod"),dg("df",X,"acc"));
         const pl=(id,x,y,r,dy)=>tag("p"+id,x,y,z,`${pc(r/q.R)}`,r>q.R?"sun":"mute",dy); return {B,L:[pl("ri",-X,Y,q.ri,58),pl("ro",-X,-Y,q.ro,-58),pl("fi",X,Y,q.fi,62),pl("fo",X,-Y,q.fo,-58),tag("lc",0,0,z+22,bad?"앞뒤가 묶였어요":"가운데 차동",bad?"bad":"sun",-40)],W:[{p:[[X+55,0,4],[X+118,34,4]],arrow:1,tone:"mute"}],V:[[-190,0,0],[215,0,0],[0,-150,60],[0,150,0]]}; }}
    ];
  function marks4(x,z,a){ return flip(seq(4,i=>{ const q=pol(0,z,16.5,a+i*90); return face(q[0],q[1],2.8,x+.1,i?"#1d2736":"var(--sun)",""); }).join("")); }
  return {id:"diff",title:"차동 기어",sub:"하나의 힘을 두 바퀴에 나눠 주면서, 서로 다르게 돌게 해요.",legend:SIM,key:"디퍼렌셜 LSD 사륜구동 잠금 차동장치",
    init:()=>({step:0,a:0,b:0,f:0,q:.55,rad:5,tie:0,hold:1,pull:24,tn:1,mu:10,lk:1,r4:6,mid:0}), enter:S=>{ S.a=S.b=0; if(S.step===3) S.f=20; arrive(S); }, changed:snap,
    acts:{spin,corner:(S,dt)=>{ if(S.q>=1) S.q=0; S.q=Math.min(1,S.q+Math.max(.004,dt)*.42); return S.q<1; }, drive:(S,dt)=>{ S.f+=dt*70; },
      ice:(S,dt)=>{ const go=sum(pull(S,S.step===4?0:S.lk))>=NEED; S.a+=dt*(go?120:S.step===4?420:130); if(go) S.b+=dt*120; }, roll4:(S,dt)=>{ S.a+=dt*150; }},
    goals:[["바깥 바퀴가 더 가는 거리",0],["묶으면 끌려요",1],["작은 톱니가 나누는 원리",2],["진짜 차동 기어의 모양",3],["한쪽이 빙판에 빠지면",4],["미끄럼 제한과 잠금",5],["네 바퀴 굴림",6]],
    hud:S=>steps[Math.min(S.step,6)].hud(S), steps};
})();

const PLANET=(()=>{
  const COL="노랑은 돌려 주는 쪽, 파랑은 나가는 쪽, 빨강은 붙잡은 쪽이에요.", y0=-9, y1=9;
  const SUNS=[12,18,24,30,36], s2=S=>SUNS[S.si], p2=S=>(60-s2(S))/2;
  // 고리를 붙잡으면 해 → 운반틀, 해를 붙잡으면 고리 → 운반틀
  const r2=S=>S.hold?1+s2(S)/60:1+60/s2(S);
  /* 겹치기: 앞 세트는 고리 → 운반틀(해를 붙잡음) 1.6배, 뒤 세트는 해 → 운반틀(고리를 붙잡음) 3배 */
  const gear4=S=>[[1,1.6],[3,4.8]][S.kb][S.ka], shift=S=>["4단","3단","2단","1단"][S.kb*2+S.ka];
  /* 하이브리드: 해 30, 고리 78. 고리는 시속 1km마다 분당 36바퀴 */
  const wr=S=>S.kmh*36, ws=S=>(108*S.eng-78*wr(S))/30;
  /* 전동 드라이버: 한 벌에 5배, 힘은 벌마다 5%씩 잃는다고 봐요 */
  const rpmD=S=>18000/5**S.st, tqD=S=>.08*(5*.95)**S.st;
  /* 나눠 들기: 해에 5N·m, 해의 반지름 10mm */
  const NP=[1,2,3,4,6], fN=S=>500/NP[S.np];
  const VV=[[-215,0,20],[215,0,20],[0,0,285]];
  // 받침대에 얹은 유성 기어 한 벌
  const foot=(x,z,r,m="iron")=>ext([[x-r*.72,0],[x+r*.72,0],[x+r*.5,z*.42],[x-r*.5,z*.42]],y0-4,y1-6,M(m));
  const car=(S,back)=>part("carO","car",-215,40,{w:200,d:88,h:88,a:back?S.a*.5:-S.a*.5});
  return {id:"planet",title:"유성 기어",sub:"해 둘레를 행성이 돌듯, 톱니바퀴가 톱니바퀴를 돌아요.",legend:COL,key:"선기어 유성기어 링기어 캐리어 자동 변속기 하이브리드 전동 드라이버",
    init:()=>({step:0,a:0,hold:0,si:2,dir:0,ka:1,kb:1,kmh:40,eng:0,g1:0,g2:0,st:2,np:2}), enter:S=>{ S.a=0; arrive(S); }, changed:snap,
    acts:{spin,blend:(S,dt)=>{ S.g1+=ws(S)*dt*.05; S.g2+=S.eng*dt*.05; }},
    goals:[["해, 행성, 고리, 운반틀",0],["무엇을 붙잡느냐로 비율 정하기",1],["운반틀을 잡으면 거꾸로",2],["겹쳐서 여러 단 만들기",3],["두 힘을 섞는 하이브리드",4],["드라이버 속 세 겹",5],["여럿이 나눠 드는 힘",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["해","24개",0],["행성","18개씩 3개",0],["고리","60개",0]]; if(s===1) return [["붙잡은 것",S.hold?"해":"고리",0],["속도",`1/${f2(r2(S))}`,0],["힘",f2(r2(S))+"배",1]]; if(s===2) return [["붙잡은 것",S.dir?"운반틀":"고리",0],["나가는 방향",S.dir?"거꾸로":"그대로",1],["힘",(S.dir?2.5:3.5)+"배",0]];
      if(s===3) return [["앞 세트",S.ka?"1.6배":"1배",0],["뒤 세트",S.kb?"3배":"1배",0],["모두",gear4(S)+"배",1]]; if(s===4) return [["엔진",num(S.eng)+"회전",0],["바퀴 쪽",num(wr(S))+"회전",0],["작은 모터",num(ws(S))+"회전",1]]; if(s===5) return [["나사 비트",`분당 ${num(rpmD(S))}회전`,1],["힘",f2(tqD(S))+" N·m",1]]; return [["행성",NP[S.np]+"개",0],["이 하나가 받는 힘",num(fN(S))+"N",1]]; },
    steps:[
      {n:"세 식구",k:"개념",h:"해 둘레를 행성이 돌아요",
       b:`<p>가운데 <b>해</b>, 둘레를 도는 <b>행성</b>, 바깥을 감싼 <b>고리</b>예요. 파란 <b>운반틀</b>이 행성들의 축을 붙들어요.</p><p>고리를 붙잡고 해를 돌리면, 행성은 고리 안쪽을 굴러가며 운반틀을 끌고 가요.</p>`,
       c:()=>ctl(playBtn("spin","해 돌리기",16)),auto:["spin",16],
       r:`행성을 옮기는 틀은 캐리어, 해와 고리는 선 기어, 링 기어라고도 불러요.`,
       scene:S=>{ const z=140, c=S.a/3.5, q=pol(0,z,3.4*21,near(c,135,3)), u=pol(0,z,28,near(c+60,0,3)), v=pol(0,z,48,near(c,-70,3)), a=lead("lr",[78,y1,z+82],[185,y1,z+110],"고리"), b=lead("lp",[q[0],y1+10,q[1]],[-190,y1,z+60],"행성"), d=lead("ls",[u[0],y1,u[1]],[205,y1,z-10],"해"), e=lead("lc",[v[0],y1+9,v[1]],[175,y1,z-130],"운반틀");
         return {B:[rig("p0",[-125,125],[y0,y1+14],[0,270],foot(0,z,118)+planetary(0,z,{S:24,P:18,aS:S.a,aC:c,y0,y1,mR:"bad"}))],L:[a[1],b[1],d[1],e[1]],W:[a[0],b[0],d[0],e[0]],V:VV}; }},
      {n:"붙잡기",k:"직접 해보기",h:"붙잡는 것만 바꿔도 비율이 달라져요",
       b:`<p>고리의 톱니는 60개예요. <b>하나를 붙잡고</b> 다른 하나를 돌리면 운반틀이 천천히, 세게 돌아요.</p>`,
       c:S=>ctl(picks("무엇을 붙잡을까요?","hold",["고리","해"],S.hold)+range("해의 톱니 수","si",S.si,0,4,1,s2(S)+"개","12개","36개")+GAP+playBtn("spin","돌리기",16))+`<p>1 + ${S.hold?`${s2(S)} ÷ 60`:`60 ÷ ${s2(S)}`} = <b>${f2(r2(S))}배</b>. ${S.hold?"고리를 돌리면 힘이 조금만 커져요.":"해가 작을수록 힘이 더 커져요."}</p>`,
       r:`셋 중 아무거나 두 개를 묶으면 모두 한 덩어리로 돌아서 비율이 1이 돼요.`,
       scene:S=>{ const z=140, i=S.a, c=i/r2(S), aS=S.hold?0:i, u=pol(0,z,3.4*s2(S)*.36,near(c+60,0,3)), v=pol(0,z,45,near(c,180,3)), l=lead("lh",S.hold?[u[0],y1,u[1]]:[84,y1,z+78],[190,y1,z+(S.hold?20:112)],S.hold?"해를 붙잡음":"고리를 붙잡음","bad"), n=lead("li",S.hold?[84,y1,z+78]:[u[0],y1,u[1]],[S.hold?170:205,y1,z+(S.hold?125:-6)],S.hold?"고리를 돌림":"해를 돌림","sun");
         return {B:[rig("p1",[-125,125],[y0,y1+14],[0,270],foot(0,z,118)+planetary(0,z,{S:s2(S),P:p2(S),aS,aC:c,y0,y1,mR:S.hold?"sun":"bad",mS:S.hold?"bad":"sun"}))],L:[l[1],n[1],tag("lo",-180,y1,z-40,`운반틀 1/${f2(r2(S))}`)],W:[l[0],n[0],{p:[[v[0],y1+9,v[1]],[-150,y1,z-37]],over:1,tone:"solid"}],V:VV}; }},
      {n:"거꾸로",k:"직접 해보기",h:"운반틀을 잡으면 거꾸로 돌아요",
       b:`<p>엔진은 늘 한쪽으로만 돌아요. 차가 뒤로 가려면 어떻게 할까요? 이번에는 <b>운반틀</b>을 붙잡아 봐요.</p>`,
       c:S=>ctl(picks("변속 손잡이","dir",["앞으로 (고리 잡기)","뒤로 (운반틀 잡기)"],S.dir)+GAP+playBtn("spin","엔진 돌리기",16))+`<p>${S.dir?"행성이 제자리에서 돌며 방향을 뒤집어요. 고리가 거꾸로 <b>1/2.5</b> 빠르기로 돌아요.":"고리를 잡으면 운반틀이 엔진과 같은 쪽으로 <b>1/3.5</b> 빠르기로 돌아요."}</p>`,
       r:`톱니를 끼웠다 뺐다 하지 않고, 어느 것을 붙잡을지만 바꾸면 되니 변속이 부드러워요.`,
       scene:S=>{ const z=130, x=105, i=-S.a, D=S.dir; return {B:[car(S,D),rig("p2",[x-122,x+122],[y0,y1+14],[0,255],foot(x,z,116)+planetary(x,z,{S:24,P:18,aS:i,aC:D?0:i/3.5,y0,y1,mR:D?"acc":"bad",mC:D?"bad":"acc"}))],
         L:[tag("lk",-215,40,88,D?"뒤로 가요":"앞으로 가요",D?"bad":"ok",-34),tag("lq",x,y1,252,D?"고리가 거꾸로 나가요":"고리를 붙잡음",D?"sun":"bad",-24)],W:[{p:D?[[-200,130,2],[-300,130,2]]:[[-230,130,2],[-130,130,2]],arrow:1,tone:"acc"}],V:[[-320,130,0],[230,0,20]]}; }},
      {n:"겹치기",k:"직접 해보기",h:"두 벌이면 네 단이 나와요",legend:"빨강은 붙잡은 쪽이에요. 묶으면 한 덩어리로 돌아요.",
       b:`<p>자동 변속기는 유성 기어를 여러 벌 겹쳐 놓아요. 벌마다 <b>붙잡기</b>와 <b>묶기</b> 중에서 골라요.</p>`,
       c:S=>ctl(picks("앞 세트","ka",["묶기 1배","해 잡기 1.6배"],S.ka)+GAP+picks("뒤 세트","kb",["묶기 1배","고리 잡기 3배"],S.kb)+GAP+playBtn("spin","돌리기",16))+`<p>${S.ka?1.6:1} × ${S.kb?3:1} = <b>${gear4(S)}배</b>, ${shift(S)}이에요. ${["엔진과 똑같은 빠르기로 달려요.","시내를 달릴 때 좋아요.","속도를 올릴 때 좋아요.","힘이 가장 세서 출발할 때 써요."][S.kb*2+S.ka]}</p>`,
       r:`붙잡고 묶는 일은 기름의 힘으로 누르는 여러 장의 판이 해요. 요즘은 8단, 10단짜리도 있어요.`,
       scene:S=>{ const z=118, k=3, i=S.a*1.6, m=i/(S.ka?1.6:1), o=m/(S.kb?3:1), A={S:36,P:12,aS:S.ka?0:i,aC:m}, F={S:30,P:15,aS:m,aC:o};
         const one=(q,Y,mR,mS)=>planetary(0,z,{...q,k,rim:13,y0:Y-9,y1:Y+9,mR,mS}), sh=(a,b)=>pin(0,z,11,a,b,"rod");
         return {B:[rig("s0",[-20,20],[-215,-133],[90,150],sh(-215,-133)),rig("s1",[-112,112],[-133,-90],[0,236],foot2(z,-124)+one(A,-110,"sun",S.ka?"bad":"sun")),rig("s2",[-20,20],[-90,87],[90,150],sh(-90,87)),rig("s3",[-112,112],[87,130],[0,236],foot2(z,96)+one(F,110,S.kb?"bad":"steel","sun")),rig("s4",[-20,20],[130,205],[90,150],sh(130,205))],
           L:[tag("t1",0,-110,236,S.ka?"앞 세트 1.6배":"앞 세트 1배",S.ka?"bad":"mute",-24),tag("t2",0,110,236,S.kb?"뒤 세트 3배":"뒤 세트 1배",S.kb?"bad":"mute",-24),tag("t3",0,205,z,"바퀴로","sun",34),tag("t0",0,-215,z,"엔진에서","mute",-34)],V:[[180,0,0],[-150,0,0]]}; }},
      {n:"섞기",k:"직접 해보기",h:"엔진과 모터를 하나로 섞어요",legend:"톱니 수는 해 30, 고리 78개예요. 회전은 분당 바퀴 수예요.",
       b:`<p>하이브리드차 가운데에는 아무것도 붙잡지 않은 유성 기어가 있어요. 세 점은 늘 <b>한 줄</b>로 놓여요.</p>`,
       c:S=>ctl(range("차의 빠르기","kmh",S.kmh,0,100,5,`시속 ${S.kmh}km`,"멈춤","빠르게")+range("엔진","eng",S.eng,0,2600,200,S.eng?num(S.eng)+"회전":"꺼짐","꺼짐","빨리")+GAP+playBtn("blend","돌려 보기",16))+`<p>${!S.eng&&!S.kmh?"모두 멈춰 있어요.":!S.eng?"엔진을 <b>끈 채로</b> 달려요. 작은 모터가 거꾸로 돌며 맞춰 줘요.":!S.kmh?"차는 서 있는데 엔진이 작은 모터를 돌려 <b>전기를 만들어요.</b>":Math.abs(ws(S))<200?"작은 모터가 거의 멈췄어요. 엔진 힘이 바퀴로 잘 가요.":`작은 모터의 빠르기만 바꾸면 엔진은 <b>알맞은 회전</b>을 지킬 수 있어요.`}</p>`,
       r:`토요타 프리우스에 쓰인 짜임이에요. 바퀴 쪽에는 큰 모터가 하나 더 붙어 있어요.`,
       scene:S=>{ const z=128, x=-95, U=.0125, Z=134, bx=[90,90+165*78/108,255], v=[ws(S),S.eng,wr(S)], h=v.map(q=>Z+q*U), nm=["작은 모터","엔진","바퀴"], cl=["violet","sun","acc"]; let s=cube(74,-22,0,198,34,8,MO.iron);
         s+=line([[74,0,Z],[272,0,Z]],"var(--ink3)",2,'stroke-dasharray="4 6"'); bx.forEach(q=>{ s+=ext([[q-5,8],[q+5,8],[q+5,262],[q-5,262]],-10,-2,MO.steel); });
         s+=line([[bx[0],2,h[0]],[bx[2],2,h[2]]],"var(--line-art)",8)+line([[bx[0],2,h[0]],[bx[2],2,h[2]]],"var(--sun)",4.5); bx.forEach((q,i)=>{ s+=pin(q,h[i],11,-2,10,cl[i]); });
         return {B:[rig("p4",[x-128,x+128],[y0,y1+14],[0,262],foot(x,z,122)+planetary(x,z,{S:30,P:24,k:2.75,aS:S.g1,aC:S.g2,y0,y1,rim:15,mS:"violet",mC:"sun",mR:"acc"})),rig("lv",[74,272],[-22,12],[0,268],s)],
           L:bx.map((q,i)=>tag("n"+i,q,12,i===1?268:0,nm[i],["mute","sun","mute"][i],i===1?-22:[30,0,30][i])),V:[[-240,0,20],[290,0,20]]}; }},
      {n:"드라이버",k:"직접 해보기",h:"손안에서 힘을 백 배로 키워요",legend:"벌마다 힘을 5%씩 잃는다고 보고 계산한 예시예요.",
       b:`<p>전동 드라이버의 모터는 작아서 힘은 약하지만 <b>1분에 18,000번</b> 돌아요. 5배짜리 유성 기어를 몇 벌 겹칠까요?</p>`,
       c:S=>ctl(picks("유성 기어","st",["없음","한 벌","두 벌","세 벌"],S.st)+GAP+playBtn("spin","돌리기",16))+`<p>${["너무 빠르고 약해서 나사는 꿈쩍도 안 해요.","아직 빨라요. 나사못보다 작은 구멍을 뚫을 때 어울려요.","나무에 작은 나사를 박을 만해요.","천천히, 아주 세게 돌아요. <b>큰 나사도</b> 박을 수 있어요."][S.st]}</p>`,
       r:`벌마다 축이 한 줄에 놓여서 드라이버가 가늘고 곧은 모양이 될 수 있어요.`,
       scene:S=>{ const z=70, n=S.st, L=[], B=[], x0=-(150+n*92)/2-60, w=130; let x=x0;
         B.push(rig("mo",[x,x+w],[-48,48],[z-48,z+48],flip(ext(ringP(0,z,46,40),x,x+w,MO.navy)+ext(ringP(0,z,30,32),x+w-1,x+w,MO.steel)+pin(0,z,8,x+w,x+w+14,"rod")))); L.push(tag("lm",x+w/2,0,z+48,"모터","mute",-26)); x+=w;
         let a=S.a*4; for(let i=0;i<n;i++){ const c=a/5; B.push(rig("d"+i,[x+22,x+70],[-66,66],[z-66,z+66],flip(pin(0,z,8,x+4,x+22,"rod")+planetary(0,z,{S:12,P:18,k:2.2,rim:11,aS:a,aC:c,y0:x+22,y1:x+44,mR:"bad"})+pin(0,z,8,x+57,x+70,"rod")))); L.push(tag("ld"+i,x+46,0,i%2?z+66:z-66,num(18000/5**(i+1))+"회전","mute",i%2?-30:54)); a=c; x+=92; }
         B.push(rig("bit",[x+14,x+150],[-34,34],[z-34,z+34],flip(pin(0,z,8,x-4,x+22,"rod")+ext(ringP(0,z,30,6,a),x+22,x+62,M("sun"))+ext(ringP(0,z,17,24),x+62,x+82,MO.iron)+ext(ringP(0,z,8,6,a),x+82,x+130,MO.rod)+ext([[-7,-2.4],[7,-2.4],[7,2.4],[-7,2.4]].map(([u,v])=>[u*cos(a)-v*sin(a),z+u*sin(a)+v*cos(a)]),x+130,x+148,MO.iron)))); L.push(tag("lb",x+90,0,z+34,`${f2(tqD(S))} N·m`,"sun",-34));
         return {B,L,V:[[-320,0,20],[300,0,20]]}; }},
      {n:"나눠 들기",k:"직접 해보기",h:"행성이 많으면 이 하나가 편해요",legend:"해를 5 N·m로 돌리고 해의 반지름은 10mm로 봤어요.",
       b:`<p>톱니 한 쌍은 <b>이 하나둘</b>이 힘을 다 받아요. 유성 기어는 여러 행성이 나눠 받아서 작아도 튼튼해요.</p>`,
       c:S=>ctl(picks("행성의 수","np",NP.map(n=>n+"개"),S.np)+GAP+playBtn("spin","돌리기",16))+`<p>500N ÷ ${NP[S.np]} = <b>${num(fN(S))}N</b>. ${S.np===0?"행성 하나가 다 짊어져요. 해도 한쪽으로 밀려서 축이 휘어요.":S.np===1?"마주 보는 둘이 미는 힘이 서로 지워져서 축이 편해요.":"해를 둘러싸고 고르게 밀어서 축도 휘지 않아요."}</p>`,
       r:`행성이 많을수록 아주 정밀하게 깎아야 힘이 고르게 나뉘어요. 그래서 보통 세 개에서 다섯 개쯤 써요.`,
       scene:S=>{ const z=140, x=-70, n=NP[S.np], c=S.a/3.5, f=fN(S), b=part("bar","fb",205,0,{w:56,d:56,h:14+f*.42,m:f>400?"bad":f>200?"sun":"green",grow:1});
         return {B:[rig("p6",[x-125,x+125],[y0,y1+14],[0,270],foot(x,z,118)+planetary(x,z,{S:24,P:18,n,aS:S.a,aC:c,y0,y1,load:f>400?"bad":f>200?"sun":"green",mS:"iron",mC:"acc"})),b],L:[above(b,num(f)+"N",{tone:f>400?"bad":"sun"}),under(b,"이 하나가 받는 힘")],V:[[-250,0,20],[240,0,235]]}; }}
    ]};
  function foot2(z,Y){ return ext([[-78,0],[78,0],[52,z*.4],[-52,z*.4]],Y-10,Y+10,MO.iron); }
})();

const LINKAGE=(()=>{
  const add=(a,b)=>[a[0]+b[0],a[1]+b[1]], dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  // 두 원이 만나는 점: 중심 p와 q, 반지름 a와 b. sg로 어느 쪽인지 골라요
  const meet=(p,q,a,b,sg=1)=>{ const d=dist(p,q), k=clamp((a*a-b*b+d*d)/(2*d),-a,a), h=Math.sqrt(Math.max(0,a*a-k*k)), u=[(q[0]-p[0])/d,(q[1]-p[1])/d]; return [p[0]+u[0]*k-sg*u[1]*h,p[1]+u[1]*k+sg*u[0]*h]; };
  const joint=(p,Y,r=7)=>pin(p[0],p[1],r,Y,Y+6,"rod",18)+face(p[0],p[1],r*.4,Y+6,"#2a313b","");
  const foot=(x,z,y0,y1,w=26)=>ext([[x-w,0],[x+w,0],[x+w*.42,z],[x-w*.42,z]],y0,y1,MO.iron);
  /* 1 네 막대: 바닥 150, 잇는 막대 120, 흔들 막대 90 */
  const G4=150, C4=120, R4=90, full=S=>S.len+G4<=C4+R4, lim=S=>Math.acos(clamp((G4*G4+S.len*S.len-(C4+R4)**2)/(2*G4*S.len),-1,1))/RAD;
  const four=(S,t)=>{ const k=1.3, A=[-100,140], B=[A[0]+G4*k,140], D=add(A,[cos(t)*S.len*k,sin(t)*S.len*k]), E=meet(D,B,C4*k,R4*k), u=[(E[0]-D[0])/C4,(E[1]-D[1])/C4], T=[D[0]+u[0]*60-u[1]*52,D[1]+u[1]*60+u[0]*52]; return {A,B,D,E,T}; };
  const ang4=S=>full(S)?S.a:lim(S)*.985*sin(S.a*.8+30);
  /* 2 와이퍼: 모터 팔 cr, 잇는 막대 100, 흔들 막대 50, 두 축 사이 100 */
  const beta=d=>Math.acos((100*100+50*50-d*d)/10000)/RAD, wipe2=S=>[beta(100-S.cr),beta(100+S.cr)];
  /* 3 캠 */
  const CAMS=[["달걀",t=>{ const k=clamp(1-Math.abs(((t+540)%360)-180)/75,0,1); return 40+36*k*k*(3-2*k); },"대부분 가만히 있다가 볼록한 곳에서만 <b>쑥</b> 올라와요. 엔진의 밸브를 여닫는 모양이에요."],["하트",t=>{ const k=1-Math.abs(((t+540)%360)-180)/180; return 38+44*k; },"올라가는 빠르기와 내려가는 빠르기가 <b>늘 똑같아요.</b> 실을 고르게 감을 때 써요."],["달팽이",t=>38+44*(((t%360)+360)%360)/360,"천천히 올라갔다가 <b>뚝</b> 떨어져요. 망치를 들었다 떨어뜨릴 때 좋아요."]];
  const camP=(S,a)=>seq(120,i=>pol(0,110,CAMS[S.cam][1](i*3),a+i*3)), RO=9, liftA=memo((c,a)=>{ let m=0; const f=CAMS[c][1]; for(let i=0;i<720;i++){ const r=f(i/2), x=r*cos(a+i/2), z=r*sin(a+i/2); if(z>0&&Math.abs(x)<RO) m=Math.max(m,z+Math.sqrt(RO*RO-x*x)); } return m; }), lift=(S,a)=>liftA(S.cam,((Math.round(a)%360)+360)%360);
  /* 4 크랭크와 슬라이더: 잇는 막대 110mm */
  const LR=110, down=(r,t)=>r*cos(t)+Math.sqrt(LR*LR-(r*sin(t))**2);        // t=0일 때 가장 아래
  /* 5 제네바 바퀴 */
  const GN=[4,5,6,8], gn=S=>GN[S.gi], GD=160, gen=(n,a)=>{ const rev=Math.floor((a+180)/360), al=a-360*rev, m=90-180/n, rc=GD*sin(180/n), b=Math.atan2(rc*sin(al),GD-rc*cos(al))/RAD; return {rc,al,on:Math.abs(al)<m,w:-rev*360/n+(al<-m?180/n:al>m?-180/n:-b)}; }, move5=n=>(n-2)/(2*n);
  /* 6 라쳇 */
  const stp=S=>360/S.rt, clicks=S=>Math.floor(S.sw/stp(S)+1e-6), stroke=S=>{ const c=S.a/360, k=Math.floor(c), p=c-k, lv=S.sw*(p<.5?(1-Math.cos(p*TAU))/2:(1+Math.cos((p-.5)*TAU))/2), n=clicks(S), lost=S.sw-n*stp(S); return {lv,lost,w:k*n*stp(S)+(p<.5?Math.max(0,lv-lost):n*stp(S)),fwd:p<.5,k}; };
  /* 7 재봉틀 */
  const ND=S=>26*cos(S.th), dogUp=S=>cos(S.th)>0;
  const steps=[
      {n:"네 막대",k:"직접 해보기",h:"막대 길이가 움직임을 정해요",legend:"바닥 150, 잇는 막대 120, 흔들리는 막대 90mm로 계산했어요.",
       b:`<p>막대 네 개를 핀으로 이으면 한쪽을 돌릴 때 나머지가 <b>정해진 길로만</b> 움직여요. 노란 막대는 한 바퀴를 다 돌 수 있을까요?</p>`,
       c:S=>ctl(range("노란 막대의 길이","len",S.len,20,90,5,S.len+"mm","짧게","길게")+GAP+playBtn("spin","움직이기",16))+`<p>짧은 것 + 긴 것 = ${S.len+150}, 나머지 둘 = 210. ${full(S)?"더 크지 않아서 <b>한 바퀴를 다</b> 돌아요.":"더 커서 중간에 <b>걸려요.</b> 왔다 갔다만 해요."}</p>`,
       r:`가장 짧은 막대와 가장 긴 막대의 합이 나머지 둘의 합보다 크지 않아야 해요. 그라스호프의 법칙이라고 해요.`,
       hud:S=>[["짧은 것 + 긴 것",S.len+150+"mm",1],["나머지 둘","210mm",0],["노란 막대",full(S)?"다 돌아요":"못 돌아요",!full(S)]],
       scene:S=>{ const t=ang4(S), q=four(S,t), ok=full(S), y=0, tr=seq(61,i=>four(S,ok?i*6:-lim(S)*.985+i*lim(S)*1.97/60).T).map(p=>[p[0],-6,p[1]]);
         let s=ext([[-165,0],[160,0],[160,12],[-165,12]],-26,26,MO.iron)+foot(q.A[0],q.A[1],-20,-10)+foot(q.B[0],q.B[1],-20,-10)+line(tr,ok?"var(--acc)":"var(--bad)",3.4,'stroke-dasharray="2 7"');
         s+=bar(q.B,q.E,17,-8,0,"steel")+ext([q.D,q.E,q.T],0,7,M("acc"))+bar(q.D,q.E,17,0,7,"acc")+bar(q.A,q.D,19,7,15,ok?"sun":"bad")+joint(q.A,15)+joint(q.D,15)+joint(q.E,7)+joint(q.B,0)+face(q.T[0],q.T[1],6,8,"var(--bad)","");
         return {B:[rig("f4",[-225,215],[-26,26],[0,345],s)],L:[tag("l1",q.A[0],15,0,"돌리는 막대",ok?"sun":"bad",34),tag("l2",q.B[0],15,0,"흔들리는 막대","mute",34)],V:[[-240,0,0],[240,0,0]]}; }},
      {n:"와이퍼",k:"직접 해보기",h:"계속 도는 모터로 왔다 갔다 해요",legend:"모터 팔의 길이와 나머지 막대 길이로 각도를 계산했어요.",
       b:`<p>와이퍼 모터는 <b>한쪽으로만</b> 돌아요. 짧은 팔이 한 바퀴 돌 때 긴 막대는 한 번 흔들려요. 방금 본 네 막대예요.</p>`,
       c:S=>{ const w=wipe2(S); return ctl(range("모터 팔의 길이","cr",S.cr,15,45,3,S.cr+"mm","짧게","길게")+GAP+playBtn("spin","와이퍼 켜기",16))+`<p>유리를 <b>${num(w[1]-w[0])}°</b> 닦아요. ${S.cr<24?"너무 좁아서 앞이 잘 안 보여요.":S.cr<39?"앞을 보기에 알맞은 넓이예요.":"아주 넓게 닦지만 양쪽이 서로 닿을 만큼 커요."}</p>`; },
       r:`모터를 거꾸로 돌렸다 바로 돌렸다 하지 않아도 되니 단순하고 튼튼해요. 두 와이퍼는 긴 막대로 묶여 함께 움직여요.`,
       hud:S=>{ const w=wipe2(S); return [["모터","한쪽으로 돌기",0],["닦는 각도",num(w[1]-w[0])+"°",1]]; },
       scene:S=>{ const P1=[-115,74], P2=[35,74], M1=[P1[0]+100,74], D=pol(M1[0],M1[1],S.cr,S.a), E=meet(D,P1,100,50,1), b=(dist(E,P1),Math.atan2(E[1]-P1[1],E[0]-P1[0])/RAD), w=wipe2(S), off=90+(w[0]+w[1])/2, arm=b+off, lo=off-w[1], hi=off-w[0], E2=add(E,[150,0]);
         const sect=p=>[...seq(19,i=>pol(p[0],p[1],140,lo+(hi-lo)*i/18)),...seq(19,i=>pol(p[0],p[1],46,hi-(hi-lo)*i/18))], wet=[], r=rng(5); for(let i=0;i<90;i++){ const x=-195+r()*350, z=92+r()*150, inw=[P1,P2].some(p=>{ const d=dist([x,z],p), t=Math.atan2(z-p[1],x-p[0])/RAD; return d>42&&d<144&&t>lo-2&&t<hi+2; }); if(!inw&&x>-215+(z-80)*.12&&x<172-(z-80)*.12) wet.push([x,z]); }
         let s=ext([[-228,84],[182,84],[158,256],[-204,256]],-34,-28,["#eef7ff","#cfe4f5","#a9c6dd"])+poly(sect(P1),-28,"rgba(255,255,255,.62)")+poly(sect(P2),-28,"rgba(255,255,255,.62)")+wet.map(q=>face(q[0],q[1],3.4,-28,"#7fb0d8")).join("");
         const wiper=p=>{ const u=pol(p[0],p[1],140,arm), m=pol(p[0],p[1],46,arm), n=pol(p[0],p[1],92,arm); return bar(m,u,7,-26,-18,MO.rubber)+bar(p,n,9,-18,-12,MO.iron); };
         s+=wiper(P1)+wiper(P2)+ext([[-240,8],[196,8],[196,20],[-240,20]],-40,-22,MO.iron)+[P1,P2,M1].map(p=>ext([[p[0]-10,8],[p[0]+10,8],[p[0]+7,p[1]],[p[0]-7,p[1]]],-20,-12,MAT.steel)).join("");
         s+=pin(M1[0],M1[1],25,-12,-4,"navy",30)+bar(P1,E,14,-10,-2,"acc")+bar(P2,E2,14,-10,-2,"acc")+bar(E,E2,10,-2,3,"steel")+bar(E,D,10,3,8,"rod")+bar(M1,D,15,8,15,"sun")+[P1,P2].map(p=>joint(p,-2,8)).join("")+joint(E,8,6)+joint(E2,3,6)+joint(D,15,6)+joint(M1,15,8);
         return {B:[rig("wp",[-242,198],[-42,24],[0,262],s)],L:[tag("l1",M1[0]+18,24,8,"모터 팔","sun",34),tag("l2",P1[0]-10,24,8,"흔들리는 막대","mute",40)],V:[[-250,0,0],[230,0,0]]}; }},
      {n:"캠",k:"직접 해보기",h:"모양이 곧 움직임이에요",legend:"구르개가 캠에 닿는 높이를 실제로 계산했어요.",
       b:`<p>둥글지 않은 바퀴를 <b>캠</b>이라고 해요. 위에 얹은 막대가 둘레를 따라 오르내려요. 모양을 깎는 대로 움직임이 나와요.</p>`,
       c:S=>ctl(picks("캠의 모양","cam",CAMS.map(c=>c[0]),S.cam)+GAP+playBtn("camgo","돌리기",16))+`<p>${CAMS[S.cam][2]}</p>`,
       r:`오르골 통의 돌기도 비슷해요. 움직임을 모양으로 적어 두고 돌려서 꺼내 쓰는 셈이에요.`,
       hud:S=>[["돌아간 각도",num(((S.a%360)+360)%360)+"°",0],["올라간 높이",num(lift(S,-S.a+90)-CAMS[S.cam][1](S.cam===0?180:0)-RO)+"mm",1]],
       scene:S=>{ const x=-120, a=90-S.a, cam=camP(S,a).map(p=>[p[0]+x,p[1]]), h=110+lift(S,a), b=board(10,14,40,230,200), base=CAMS[S.cam][1](S.cam===0?180:0)+RO, k=((S.a%360)+360)%360/360;
         const wall2=(X0)=>ext([[X0,232],[X0+20,232],[X0+20,262],[X0,262]],-14,14,MO.iron);
         let s=ext([[x-100,0],[x+100,0],[x+100,12],[x-100,12]],-26,26,MO.iron)+foot(x,110,-22,-12)+ext(cam,-10,10,M("acc"))+pin(x,110,12,10,20,"rod")+dot(cam[0][0]*.8+x*.2,cam[0][1]*.8+22,5,10,"var(--sun)");
         s+=wall2(x-30)+ext([[x-7,h+4],[x+7,h+4],[x+7,h+120],[x-7,h+120]],-8,4,MO.rod)+wall2(x+10)+pin(x,h,RO,-9,9,"sun",20)+dot(x,h,3,9)+ext([[x-24,h+120],[x+24,h+120],[x+24,h+132],[x-24,h+132]],-14,14,M("sun"));
         const g=b.svg+poly([[b.x+10,b.z+10],...seq(91,i=>[b.x+10+(b.w-20)*i/90,b.z+10+(b.h-20)*clamp((lift(S,90-i*4)-base)/50,0,1)]),[b.x+b.w-10,b.z+10]],b.y,"var(--acc-l)")+curveOn(b,t=>(lift(S,90-t*360)-base)/50,90,"var(--acc)")+spot(b,k,(h-110-base)/50,"var(--sun)",7);
         return {B:[rig("cm",[x-102,x+102],[-26,26],[0,332],s),rig("cb",[b.x,b.x+b.w],[6,16],[b.z,b.z+b.h],g)],L:[tag("l1",x,20,0,"캠","mute",36),tag("l2",b.x+b.w/2,16,b.z+b.h,"막대의 높이","sun",-22),tag("l3",b.x+b.w-24,16,b.z,"한 바퀴","mute",28)],V:[[-240,0,0],[270,0,30]]}; }},
      {n:"왕복",k:"직접 해보기",h:"도는 것을 오르내리게 바꿔요",legend:"잇는 막대가 110mm인 실톱 모형이에요.",
       b:`<p>실톱은 도는 팔 <b>크랭크</b>에, 곧은 길만 오가는 <b>슬라이더</b>를 이어 톱날을 위아래로 움직여요.</p>`,
       c:S=>ctl(range("도는 팔의 길이","rr",S.rr,10,40,2,S.rr+"mm","짧게","길게")+range("돌아간 각도","th",S.th,0,360,10,num(S.th)+"°","맨 아래","한 바퀴")+GAP+playBtn("turnTh","톱질하기",16))+`<p>톱날은 팔 길이의 두 배, <b>${2*S.rr}mm</b>를 오가요. ${Math.abs(S.th-90)<5||Math.abs(S.th-270)<5?`반의반 바퀴인데 가운데보다 ${f1(LR-Math.sqrt(LR*LR-S.rr*S.rr))}mm 위예요.`:"90°에서 멈춰 가운데인지 살펴봐요."}</p>`,
       r:`막대가 비스듬해져서 생기는 차이예요. 막대가 길수록 줄어요.`,
       hud:S=>[["오가는 거리",2*S.rr+"mm",1],["가운데에서",(v=>v<.05?"0mm":f1(v)+"mm "+(down(S.rr,S.th)>LR?"아래":"위"))(Math.abs(down(S.rr,S.th)-LR)),0]],
       scene:S=>{ const O=[0,268], t=S.th-90, D=pol(O[0],O[1],S.rr,t), E=[0,268-down(S.rr,S.th)], z=E[1]; let s="";
         const wood=ext([[-190,20],[190,20],[190,52],[-190,52]],-70,-7,MO.wood), wood2=ext([[-190,20],[-3,20],[-3,52],[-190,52]],-7,60,MO.wood)+ext([[3,20],[190,20],[190,52],[3,52]],-7,60,MO.wood);
         const saw=ext([[-4,z-16],[5,z-16],[5,z-135],[1,z-140],...seq(14,i=>[i%2?-4:-8,z-136+i*8.4])],-4,0,MO.rod);
         s+=ext([[-22,z-22],[22,z-22],[22,z+16],[-22,z+16]],-14,2,M("acc"))+ext([[-38,96],[-24,96],[-24,206],[-38,206]],-16,8,MO.iron)+ext([[24,96],[38,96],[38,206],[24,206]],-16,8,MO.iron);
         s+=pin(O[0],O[1],50,-14,-4,"iron",44)+face(O[0],O[1],40,-4,"#76838f",'class="k"')+bar(E,D,15,4,11,"rod")+bar(O,D,20,-4,4,"sun")+joint(D,11,7)+joint(E,11,7)+joint(O,4,7);
         return {B:[rig("wd",[-190,190],[-70,-7],[20,52],wood),rig("sw",[-52,52],[-16,18],[0,322],"")].slice(0,1).concat([rig("bl",[-9,6],[-6,0],[2,96],saw),rig("wd2",[-190,190],[0,60],[20,52],wood2),rig("sw",[-52,52],[-16,18],[96,322],ext([[-5,Math.max(97,z-24)],[5,Math.max(97,z-24)],[5,96],[-5,96]],-4,0,MO.rod)+s)]),
           L:[tag("l1",0,10,318,"도는 팔","sun",-22),tag("l2",112,10,150,"톱날 잡는 곳")],V:[[-200,0,0],[200,0,0]]}; }},
      {n:"한 칸씩",k:"직접 해보기",h:"돌다가 멈추고, 한 칸 가고",legend:"핀이 홈에 드나드는 각도로 계산했어요.",
       b:`<p>노란 바퀴는 쉬지 않고 돌아요. 그런데 파란 바퀴는 핀이 홈에 들어올 때만 <b>한 칸</b> 가고 딱 멈춰요. <b>제네바 바퀴</b>예요.</p>`,
       c:S=>ctl(picks("홈의 수","gi",GN.map(n=>n+"개"),S.gi)+GAP+playBtn("spin","돌리기",16))+`<p>한 바퀴에 <b>${f1(360/gn(S))}°</b>씩 가요. 움직이는 시간은 ${f1(move5(gn(S))*100)}%뿐이고 나머지는 멈춰 있어요.</p>`,
       r:`필름 영사기가 이 바퀴로 그림 한 장을 멈춰 비추고, 얼른 다음 장으로 넘겼어요.`,
       hud:S=>{ const g=gen(gn(S),S.a); return [["한 번에",f1(360/gn(S))+"°",0],["지금",g.on?"움직이는 중":"멈춤",g.on],["멈춘 시간",f1(100-move5(gn(S))*100)+"%",0]]; },
       scene:S=>{ const n=gn(S), g=gen(n,S.a), rc=g.rc, rw=GD*cos(180/n), z=152, A=[-85,z], W=[A[0]+GD,z], sw=7.5, rl=rc-15, rin=GD-rc-9, st=360/n;
         const wh=[], gm=Math.acos(clamp((GD*GD+rl*rl-rw*rw)/(2*GD*rl),-1,1)); for(let i=0;i<n;i++){ const a=180+i*st+g.w, u=(x,y)=>turn([[x,y]],W[0],W[1],a)[0], e=Math.sqrt(rw*rw-sw*sw); wh.push(u(e,-sw),u(rin,-sw),...seq(5,k=>u(rin-sw*sin(36*k+18),-sw*cos(36*k+18))),u(rin,sw),u(e,sw)); const m=a+st/2, v=(x,y)=>turn([[x,y]],W[0],W[1],m)[0]; seq(9,k=>{ const q=-gm+2*gm*k/8; wh.push(v(GD-rl*Math.cos(q),rl*Math.sin(q))); }); }
         const RR=rw+4, lock=seq(72,i=>{ const t=i*5, c=GD*cos(t), q=RR*RR-(GD*sin(t))**2; let r=rl-2; if(c>0&&q>0) r=Math.max(12,Math.min(r,c-Math.sqrt(q))); return pol(A[0],A[1],r,t+g.al); }), D=pol(A[0],A[1],rc,g.al);
         let s=ext([[-170,0],[190,0],[190,10],[-170,10]],-30,20,MO.iron)+foot(A[0],A[1],-26,-18)+foot(W[0],W[1],-26,-18)+pin(A[0],A[1],10,-18,-12,"rod")+bar(A,D,24,-12,-4,"sun")+ext(wh,-2,10,M("acc"))+ext(lock,-4,10,M("sun"))+pin(D[0],D[1],6.5,-4,14,"rod",18)+joint(A,10,9)+joint(W,10,10);
         const k=pol(W[0],W[1],rw*.55,180+st/2+g.w); s+=face(k[0],k[1],6,10,"var(--sun)","");
         return {B:[rig("gv",[-205,235],[-30,22],[0,305],s)],L:[tag("l1",A[0],20,0,"늘 도는 바퀴","sun",34),tag("l2",W[0],20,0,g.on?"한 칸 가는 중":"딱 멈춤",g.on?"ok":"mute",34)],V:[[-240,0,0],[250,0,0]]}; }},
      {n:"라쳇",k:"직접 해보기",h:"한쪽으로만 돌게 막아요",legend:"손잡이를 한 번 밀었다 당길 때 바퀴가 도는 각도예요.",
       b:`<p>비스듬한 톱니와 <b>걸쇠</b>가 있으면 한쪽으로만 돌아요. 손잡이를 되돌리면 “따르륵” 타고 넘어요.</p>`,
       c:S=>ctl(range("톱니 수","rt",S.rt,8,36,2,S.rt+"개","적게","많이")+range("손잡이를 흔드는 각도","sw",S.sw,15,60,5,S.sw+"°","조금","크게")+GAP+playBtn("spin","손잡이 흔들기",16))+`<p>톱니 하나는 ${f1(stp(S))}°예요. ${clicks(S)?`한 번 흔들면 ${clicks(S)}칸, <b>${f1(clicks(S)*stp(S))}°</b> 돌아요.`:"한 칸도 못 넘어서 바퀴가 <b>제자리</b>예요."}</p>`,
       r:`좁은 틈에서 쓰는 라쳇 렌치는 톱니가 촘촘해서 조금만 흔들어도 돼요.`,
       hud:S=>[["톱니 하나",f1(stp(S))+"°",0],["한 번 흔들면",clicks(S)+"칸",1],["모두",num(stroke(S).w)+"°",0]],
       scene:S=>{ const q=stroke(S), O=[-10,124], R=92, r0=R-Math.min(20,R*TAU/S.rt*.62), T=S.rt, st=stp(S), z=q.w; const prof=t=>{ const u=(((t-z)%st)+st)%st; return mix(R,r0,u/st); };
         const pts2=[]; for(let i=0;i<T;i++){ pts2.push(pol(O[0],O[1],r0,z+i*st),pol(O[0],O[1],R,z+i*st),pol(O[0],O[1],mix(R,r0,.5),z+(i+.5)*st)); }
         const t0=Math.round(70/st)*st-q.lost, tip=t0+q.lv, tp=pol(O[0],O[1],prof(tip-.6)+5,tip-2.5), pv=pol(O[0],O[1],R+26,tip-30), hd=pol(O[0],O[1],R+105,tip-30), F=Math.round(165/st)*st, la=lead('la',[(pol(O[0],O[1],R+30,F-24)[0]),6,pol(O[0],O[1],R+30,F-24)[1]],[-165,6,285],'거꾸로 막는 걸쇠','bad'), lb=lead('lb',[(pv[0]+tp[0])/2,8,(pv[1]+tp[1])/2],[215,8,215],'미는 걸쇠','sun'), ft=pol(O[0],O[1],prof(F-.6)+5,F-2.5), fp=pol(O[0],O[1],R+30,F-24);
         let s=ext([[-150,0],[130,0],[130,10],[-150,10]],-26,26,MO.iron)+foot(O[0],O[1],-22,-14,34)+ext(pts2,-8,8,M(clicks(S)?"acc":"iron"))+seq(5,i=>{ const k=pol(O[0],O[1],50,z+i*72); return face(k[0],k[1],9,8,i?"#2b3643":"var(--sun)",""); }).join("")+bar(fp,ft,15,-6,6,"bad",7)+joint(fp,6,7)+bar(O,hd,20,9,17,"steel",16)+bar(pol(O[0],O[1],R+62,tip-30),hd,24,8,18,MO.rubber)+bar(pv,tp,15,-6,8,"sun",7)+joint(pv,17,7)+pin(O[0],O[1],18,17,24,"iron")+face(O[0],O[1],8,24,"#2a313b","");
         return {B:[rig("rc",[-160,215],[-26,26],[0,330],s)],W:[la[0],lb[0]],L:[la[1],lb[1],tag("l3",O[0],20,0,q.fwd?(q.lv>q.lost&&clicks(S)?"밀어요":"빈 걸음"):"따르륵 되돌아가요",q.fwd&&q.lv>q.lost&&clicks(S)?"ok":"mute",36)],V:[[-240,0,0],[250,0,0]]}; }},
      {n:"재봉틀",k:"직접 해보기",h:"한 축에서 세 움직임이 나와요",legend:"움직임이 잘 보이게 단순하게 그렸어요.",
       b:`<p>재봉틀은 <b>축 하나</b>로 바늘, 실채기, 옷감 톱니를 박자에 맞춰 움직여요.</p>`,
       c:S=>ctl(picks("무엇을 볼까요?","part",["바늘","실채기","옷감 톱니"],S.part)+range("축이 돈 각도","th",S.th,0,360,10,num(S.th)+"°","바늘 맨 위","한 바퀴")+GAP+playBtn("turnTh","바느질하기",16))+`<p>${["<b>크랭크와 슬라이더</b>예요. 도는 힘을 오르내림으로 바꿔요.","<b>캠</b>이나 작은 막대가 팔을 흔들어 헐거워진 실을 위로 당겨요.","<b>캠과 네 막대</b>가 톱니를 네모나게 움직여요. 올라와서 밀고, 내려가서 돌아와요."][S.part]}</p>`,
       r:`바늘이 옷감에서 빠졌을 때만 톱니가 옷감을 밀어요.`,
       hud:S=>[["바늘",ND(S)>8?"옷감 위":ND(S)<-8?"옷감 속":"지나는 중",0],["옷감 톱니",dogUp(S)?"올라와 밀기":"내려가 돌아오기",1]],
       scene:S=>{ const t=S.th, X0=-150, zs=232, bed=70, hl=i=>S.part===i?"sun":"iron", dy=16*sin(t), dz=7*cos(t), fab=((S.rev||0)*32+(t<90?16*sin(t):t<270?16:32+16*sin(t)))%32, C2=[0,zs], D=pol(0,zs,26,t+90), nz=zs+down2(t), eye=pol(-46,zs+14,112,-6+24*cos(t));
         // 옆을 보는 부품은 [y,z]로 그리고 flip으로 돌려요
         const yz=(p,x0,x1,m)=>flip(ext(p,x0,x1,M(m)));
         const top=yz(barP([-46,zs+14],eye,13,8),X0-12,X0-5,hl(1))+xd(-46,zs+14,8,X0-5,X0+1,"rod",18)+xd(0,zs,46,X0,X0+14,"steel",44)+yz(ringP(D[0],D[1],8,18),X0+14,X0+30,"rod")+yz(barP([0,nz],D,14),X0+20,X0+28,hl(0));
         const needle=yz([[-6,nz-46],[6,nz-46],[6,nz+10],[-6,nz+10]],X0+16,X0+26,hl(0))+yz([[-2.4,Math.max(bed+3,nz-134)],[0,Math.max(bed+2,nz-140)],[2.4,Math.max(bed+3,nz-134)],[2.4,nz-46],[-2.4,nz-46]],X0+19,X0+23,"rod")+(nz-140<bed+2?flip(face(0,bed+2,4,X0+24,"#2a1c4a","")):"");
         const cz=zs-104-12*cos(t), ecc=[12*sin(0),zs+12*cos(t)], cam=xd(12*-sin(t),zs+12*cos(t),30,20,38,hl(2),36), foll=yz(barP([12*-sin(t),zs+12*cos(t)],[0,34],15),38,46,hl(2))+xd(0,34,9,46,54,"rod",18);
         const hole=cube(X0-62,-86,bed-14,62+48,172,14,MAT.white), holeR=cube(X0+48,-86,bed-14,190,172,14,MAT.white);
         const dog=[-1,1].map(k=>cube(X0+20+k*16-5,dy-26,bed-16+dz,10,52,16,M(hl(2)))+seq(5,i=>onT(X0+20+k*16-5,dy-24+i*10.500,10,4,bed+dz,"rgba(20,30,45,.45)")).join("")).join("");
         const cloth=onT(X0-44,-110,140,220,bed+Math.max(0,dz),"rgba(142,114,201,.34)",'style2=""').replace(' style2=""',"")+line([[X0-44,-110,bed+1],[X0-44,110,bed+1],[X0+96,110,bed+1],[X0+96,-110,bed+1],[X0-44,-110,bed+1]],"#6c52a6",1.6)+seq(4,i=>{ const y=i*32+fab; return y<106?line([[X0+21,y+3,bed+2+Math.max(0,dz)],[X0+21,Math.min(108,y+22),bed+2+Math.max(0,dz)]],"#4b357f",3.4):""; }).join("");
         return {B:[rig("low",[X0+10,54],[-12,12],[22,46],xd(0,34,8,X0+20,38,"rod",18)),rig("bed",[X0-62,X0+238],[-86,86],[bed-14,bed],hole+holeR),rig("dog",[X0-46,X0+98],[-112,112],[bed,bed+8],dog+cloth),rig("ndl",[X0+15,X0+28],[-8,8],[bed+8,zs-20],needle),rig("top",[X0-14,X0+30],[-60,80],[zs-20,zs+76],top),rig("sh",[X0+30,20],[-10,10],[zs-10,zs+10],xd(0,zs,9,X0+30,20,"rod",20)),rig("cam",[20,54],[-46,46],[bed+8,zs+46],cam+foll),rig("sh2",[54,190],[-10,10],[zs-10,zs+10],xd(0,zs,9,54,190,"rod",20)),rig("hw",[190,212],[-52,52],[zs-52,zs+52],xd(0,zs,52,190,210,"navy",48)+flip(seq(5,i=>{ const q=pol(0,zs,33,t+i*72); return face(q[0],q[1],7,210,i?"#8a99ad":"var(--sun)",""); }).join("")))],
           L:[S.part===0?tag("l0",X0,40,bed+80,"바늘","sun",0):S.part===1?tag("l0",X0-12,80,zs+62,"실채기","sun",-30):tag("l0",X0+20,112,bed,"옷감 톱니","sun",40),tag("l1",212,0,zs+52,"손바퀴","mute",-20)],V:[[-250,0,0],[230,0,0]]}; }}
    ];
  function down2(t){ return 26*cos(t)-Math.sqrt(84*84-(26*sin(t))**2); }
  return {id:"linkage",title:"막대와 캠",sub:"도는 힘을 흔들고, 오르내리고, 한 칸씩 가는 움직임으로 바꿔요.",legend:SIM,key:"링크 사절 기구 그라스호프 캠 크랭크 슬라이더 제네바 라쳇",
    init:()=>({step:0,a:30,len:45,cr:30,cam:0,rr:26,th:40,gi:0,rt:16,sw:40,part:0,rev:0}), enter:S=>{ S.a=S.step===4?-150:S.step===5?0:30; S.th=S.step===6?0:40; S.rev=0; arrive(S); }, changed:snap,
    acts:{spin:(S,dt)=>{ S.a+=dt*(S.step===5?200:S.step===4?110:120); }, camgo:(S,dt)=>{ S.a+=dt*100; }, turnTh:(S,dt)=>{ S.th+=dt*170; if(S.th>=360){ S.th-=360; S.rev++; } }},
    goals:[["네 막대가 도는 조건",0],["도는 모터로 흔들기",1],["캠의 모양과 움직임",2],["크랭크와 슬라이더",3],["한 칸씩 가는 제네바 바퀴",4],["한쪽으로만 도는 라쳇",5],["재봉틀에서 모두 만나기",6]],
    hud:S=>steps[Math.min(S.step,6)].hud(S), steps};
})();
  return {CLUTCH,DIFF,PLANET,LINKAGE};
})();
