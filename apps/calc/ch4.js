"use strict";
/* ═════════ 4장 쌓아서 구하기 ═════════
   기존 레슨 area, pair에 단계를 이어 붙이고, 새 레슨 ANTI, VOLUME, AVERAGE_, DIFFEQ를 만들어요. */

/* ───────── 새 부품 (calc4로 시작) ───────── */
// 자동차: 앞쪽이 +x 방향이에요
ART.calc4Car=(w,d,h,o)=>{
  const m=MAT[o.m||"acc"], r=h*.2;
  const wheel=cx=>pg(seq(14,i=>[cx+r*Math.cos(i*Math.PI/7),d,r+r*Math.sin(i*Math.PI/7)]),"#24304a")+pg(seq(8,i=>[cx+r*.4*Math.cos(i*Math.PI/4),d,r+r*.4*Math.sin(i*Math.PI/4)]),"#b7c3d1");
  return cube(0,0,h*.16,w,d,h*.34,m)+cube(w*.2,d*.08,h*.5,w*.5,d*.84,h*.34,MAT.white)
    +onF(w*.24,h*.56,w*.18,h*.2,d*.92,"#7cc4ff")+onF(w*.48,h*.56,w*.18,h*.2,d*.92,"#7cc4ff")+onR(d*.16,h*.56,d*.68,h*.2,w*.7,"#7cc4ff")
    +onR(d*.1,h*.28,d*.2,h*.1,w,"#ffe9a0")+onR(d*.7,h*.28,d*.2,h*.1,w,"#ffe9a0")+wheel(w*.24)+wheel(w*.76);
};
// 컵과 물통: lv(0~1)만큼 물이 차 있어요. liq는 물 색, steam이면 김이 올라와요
ART.calc4Cup=(w,d,h,o)=>{
  const r=w/2-3, x=w/2, y=d/2, lv=Math.max(0,Math.min(1,o.lv??.6)), m=MAT[o.liq||"acc"], [a,b]=P(x,y,0), rx=r*RX, ry=r*RY, q=v=>v.toFixed(1);
  let s=disc(x,y,0,r,"rgba(150,185,225,.35)");
  if(lv>0) s+=cyl(x,y,2,r*.9,Math.max(1,(h-8)*lv),m);
  s+=`<path d="M${q(a-rx)} ${q(b-h)}V${q(b)}A${q(rx)} ${q(ry)} 0 0 0 ${q(a+rx)} ${q(b)}V${q(b-h)}" style="fill:rgba(150,190,235,.18)"/><ellipse cx="${q(a)}" cy="${q(b-h)}" rx="${q(rx)}" ry="${q(ry)}" style="fill:rgba(255,255,255,.14)"/><path class="i" d="M${q(a-rx*.72)} ${q(b-h*.8)}V${q(b-h*.2)}" style="stroke:rgba(255,255,255,.7);stroke-width:4"/>`;
  if(o.handle) s+=`<path class="i" d="M${q(a+rx)} ${q(b-h*.7)}h${q(rx*.35)}v${q(h*.4)}h${q(-rx*.35)}" style="fill:none;stroke:#93a3b6;stroke-width:5"/>`;
  if(o.steam) for(const k of [-1,0,1]) s+=`<path class="i" d="M${q(a+k*rx*.4)} ${q(b-h-6)}q6 -10 0 -18t0 -18" style="fill:none;stroke:rgba(150,160,175,.7);stroke-width:3"/>`;
  return s;
};
// 전기 계량기: text가 숫자판, rad(라디안)만큼 원판의 표시가 돌아요
ART.calc4Meter=(w,d,h,o)=>{
  const cx=w/2, cz=h*.24, r=h*.15, rad=o.rad||0;
  return cube(0,0,0,w,d,h,MAT.white)+onF(w*.1,h*.5,w*.8,h*.36,d,"#16203a",'class="k"')+word(o.text||"0","F",w/2,d,h*.6,o.fs||20,"#7cffb0",1)
    +pg(seq(16,i=>[cx+r*Math.cos(i*Math.PI/8),d,cz+r*Math.sin(i*Math.PI/8)]),"#cbd5e1")+line([[cx,d,cz],[cx+r*Math.cos(rad),d,cz+r*Math.sin(rad)]],"var(--bad)",3)+onF(w*.1,h*.06,w*.8,h*.05,d,"#9fb1c6");
};
SIZE.calc4Car=[96,48,48]; SIZE.calc4Cup=[70,70,84]; SIZE.calc4Meter=[76,34,92];

/* ───────── 레슨들 (도우미는 이 함수 안에만 있어요) ───────── */
const [ANTI,VOLUME,AVERAGE_,DIFFEQ]=(()=>{
  const PI=Math.PI, sq=x=>x*x, fmt=(x,n=2)=>String(+(+x).toFixed(n));
  // 그래프: 가로축이 수평으로 보이도록 높이를 보정해요
  const pt=(x,z)=>[x,0,400+z+x/2];
  const path=(p,tone="solid",over=0)=>({p,tone,over});
  const label=(id,x,z,text,dy=0,tone="mute")=>({id,x,y:0,z:pt(x,z)[2],text,dy,tone});
  const dot=(id,[x,y,z],tone="sun",r=9)=>({id,...WHEEL,x:x-r,y:y-4,z:z-r,w:2*r,d:4,h:2*r,tone});
  // f(x)의 그래프. u는 x 한 칸, v는 y 한 칸의 화면 길이, tx와 ty는 눈금 간격이에요.
  function graph(f,a,b,u,v,lo,hi,xl,yl,o={}){
    const X=x=>(x-(a+b)/2)*u, point=(x,y)=>pt(X(x),v*y), vx=a<=0&&b>=0?0:a, tx=o.tx||1, ty=o.ty||1, n=o.n||101;
    const W=[path([point(a,0),point(b,0)]),path([point(vx,lo),point(vx,hi)])];
    for(let i=Math.ceil(a/tx-1e-9)*tx;i<=b+1e-9;i+=tx) W.push(path([pt(X(i),-5),pt(X(i),5)]));
    for(let j=Math.ceil(lo/ty-1e-9)*ty;j<=hi+1e-9;j+=ty) if(Math.abs(j)>1e-9) W.push(path([pt(X(vx)-5,v*j),pt(X(vx)+5,v*j)]));
    if(f) W.push(path(seq(n,i=>{ const x=a+(b-a)*i/(n-1); return point(x,f(x)); }),"acc thick",o.over?1:0));
    return {B:[],W,L:[label("hx",X(b),0,xl,38),label("vy",X(vx),hi*v,yl,-36)],V:[point(a,lo),point(b,hi)],point,X,
      lab:(id,x,y,text,dy=-26,tone="mute")=>label(id,X(x),v*y,text,dy,tone)};
  }
  const plot=(g,f,a,b,tone="sun thick",n=101,over=0)=>g.W.push(path(seq(n,i=>{ const x=a+(b-a)*i/(n-1); return g.point(x,f(x)); }),tone,over));
  const line2=(g,pts,tone,over=0)=>g.W.push(path(pts.map(([x,y])=>g.point(x,y)),tone,over));
  const tangent=(g,x,y,m,r,id="cursor")=>{ g.W.push(path([g.point(x-r,y-m*r),g.point(x+r,y+m*r)],"sun thick")); g.B.push(dot(id,g.point(x,y))); return g; };
  // 그래프 위의 얇은 조각 (직사각형이나 사다리꼴)
  const slab=(g,id,x0,x1,y0,y1,tone,t=5)=>{ const q=([x,y])=>{ const [u,,z]=g.point(x,y); return [u,z]; }; return prism(id,[q([x0,y0]),q([x1,y0]),q([x1,y1]),q([x0,y1])],{y:-t,t,tone}); };
  const tag=(id,x,y,z,text,tone="mute",dy=-30)=>({id,x,y,z,dy,text,tone});
  // 그래프 옆에 부품을 띄울 때: 화면 좌표(sx,sy)에 바닥 가운데가 오도록
  const hang=(art,id,sx,sy,o={})=>{ const cx=sx/C; return part(art,id,cx,0,{z:cx/2-sy,...o}); };
  const mk=o=>{ const l={acts:{},...o}; l.hud=S=>l.steps[S.step].hud(S); return l; };
  // 오른쪽 끝이 아닌 가운데 값을 쓰는 합 (중점 합)
  const midSum=(f,a,b,n)=>{ let s=0; for(let i=0;i<n;i++) s+=f(a+(i+.5)*(b-a)/n); return s*(b-a)/n; };
  const poly=ts=>ts.filter(([c])=>c).map(([c,t],i)=>(c===1&&t?"":c)+t).join(" + ")||"0";

  /* ═══ 기존 레슨 area: 7, 8단계 ═══ */
  { const GS=[1,.5,.25,.125];
    const grid=s=>{ let a=0,b=0; const cols=seq(Math.round(3/s),i=>{ const lo=Math.floor(sq(i*s)/s+1e-9), hi=Math.ceil(sq((i+1)*s)/s-1e-9); a+=lo; b+=hi; return [i*s,(i+1)*s,lo*s,hi*s]; }); return {inn:a*s*s,out:b*s*s,cols}; };
    const SEG=[[0,2,3],[2,5,5],[5,7,2]], dist=t=>SEG.reduce((s,[a,b,v])=>s+v*Math.max(0,Math.min(b,t)-a),0), spd=t=>(SEG.find(([a,b])=>t<b)||SEG.at(-1))[2];
    more(KEEP["area"],{init:{gs:1,bt:3},goals:[["격자로 위·아래 어림하기",0],["속도 그래프로 거리 재기",1]],steps:[
      {n:"격자 세기",k:"직접 해보기",h:"통째로 든 칸과 걸친 칸을 세요",legend:"파랑은 곡선 아래에 통째로 든 칸, 노랑은 곡선에 걸친 칸이에요.",
       b:`<p>직사각형 대신 <b>정사각형 칸</b>으로 세어도 돼요. 곡선 아래에 통째로 든 칸과 곡선에 걸친 칸을 따로 세요.</p><p>진짜 넓이 9는 두 값 사이에 있어요.</p>`,
       c:S=>{ const s=GS[S.gs], q=grid(s); return ctl(range("칸의 한 변","gs",S.gs,0,3,1,s,"1","0.125"))+`<p>${fmt(q.inn,3)} ≤ 넓이 ≤ ${fmt(q.out,3)}<br>두 값 사이가 ${fmt(q.out-q.inn,3)}로 ${s<1?"좁아졌어요":"넓어요"}.</p>`; },
       r:`칸이 작을수록 곡선에 걸친 칸이 줄어들어요. 사이가 좁아질수록 넓이가 어디쯤인지 또렷해져요.`,
       hud:S=>{ const q=grid(GS[S.gs]); return [["칸의 한 변",GS[S.gs]],["통째로 든 칸",fmt(q.inn,3)],["걸친 칸까지",fmt(q.out,3),1]]; },
       scene:S=>{ const q=grid(GS[S.gs]), g=graph(sq,0,3,140,30,0,9,"x","x²",{ty:3,over:1});
         q.cols.forEach(([x0,x1,a,b],i)=>{ if(a>0) g.B.push(slab(g,"cell"+i,x0,x1,0,a,"acc thin")); if(b>a) g.B.push(slab(g,"over"+i,x0,x1,a,b,"sun thin")); }); return g; }},
      {n:"속도 그래프",k:"직접 해보기",h:"속도 × 시간이 거리예요",legend:"자전거의 속도가 계단처럼 바뀌는 예시예요.",
       b:`<p>속도 그래프에서 직사각형 하나의 넓이는 <b>속도 × 시간</b>, 곧 그동안 간 거리예요.</p><p>시간을 옮겨 보며 넓이를 더해 봐요.</p>`,
       c:S=>{ const t=S.bt, parts=SEG.filter(([a])=>t>a).map(([a,b,v])=>`${v} × ${fmt(Math.min(b,t)-a,1)}`); return ctl(range("시각","bt",S.bt,0,7,.1,fmt(t,1)+"초","0초","7초"))+`<p>${parts.length?parts.join(" + ")+` = <b>${fmt(dist(t),1)} m</b>`:"아직 출발하지 않았어요."}</p>`; },
       r:`곡선 모양의 속도라면 직사각형이 곡선에 꼭 맞지 않아요. 그래도 칸을 잘게 나누면 같은 방법이 통해요.`,
       hud:S=>[["시각",fmt(S.bt,1)+"초"],["속도",spd(S.bt)+" m/s"],["지금까지 간 거리",fmt(dist(S.bt),1)+" m",1]],
       scene:S=>{ const g=graph(null,0,7,52,30,0,6,"시간(초)","속도(m/s)"), t=S.bt;
         line2(g,[[0,3],[2,3],[2,5],[5,5],[5,2],[7,2]],"acc thick",1);
         SEG.forEach(([a,b,v],i)=>{ if(t>a) g.B.push(slab(g,"seg"+i,a,Math.min(b,t),0,v,(i%2?"sun":"")+" thin")); });
         g.B.push(dot("cursor",g.point(t,spd(t)))); return g; }}
    ]});
  }

  /* ═══ 기존 레슨 pair: 7, 8단계 ═══ */
  { const v=t=>4-2*t, pos=t=>4*t-t*t, way=t=>t<=2?pos(t):8-pos(t), F=x=>x**3/3;
    more(KEEP["pair"],{init:{pt:3,cs:1.5},goals:[["넓이가 음수가 되는 때",0],["구간을 나눠 더하기",1]],steps:[
      {n:"음수 넓이",k:"직접 해보기",h:"뒤로 가면 넓이가 마이너스예요",legend:"속도가 4 − 2t인 예시예요. 파랑은 앞으로, 빨강은 뒤로 간 거리예요.",
       b:`<p>속도가 4 − 2t m/s인 차예요. 2초부터는 속도가 음수라 <b>뒤로</b> 가요.</p><p>0 아래의 넓이는 마이너스로 세요. 위치는 넓이의 합이에요.</p>`,
       c:S=>{ const t=S.pt; return ctl(range("시각","pt",t,0,6,.1,fmt(t,1)+"초","0초","6초"))+`<p>위치 = 4×${fmt(t,1)} − ${fmt(t,1)}² = <b>${fmt(pos(t))} m</b>${t>2?`<br>뒤로 간 만큼 빼서, 달린 길 ${fmt(way(t))} m와 달라요.`:""}</p>`; },
       r:`위치(넓이의 합)와 달린 길(넓이를 모두 양수로 더한 값)은 달라요. 속도계가 말하는 것과 주행 거리계가 말하는 것이 다른 셈이에요.`,
       hud:S=>[["시각",fmt(S.pt,1)+"초"],["속도",fmt(v(S.pt))+" m/s"],["위치(넓이의 합)",fmt(pos(S.pt))+" m",1],["달린 길",fmt(way(S.pt))+" m"]],
       scene:S=>{ const g=graph(v,0,6,56,18,-8,4,"시간(초)","속도(m/s)",{ty:2,over:1}), t=S.pt, n=Math.max(0,Math.round(t/.2));
         for(let i=0;i<n;i++){ const x0=i*.2, x1=Math.min(t,x0+.2), m=v(x0+.1); if(x1-x0<1e-6) continue; g.B.push(slab(g,"part"+i,x0,x1,Math.min(0,m),Math.max(0,m),m>=0?"acc thin":"bad thin")); }
         g.B.push(dot("cursor",g.point(t,v(t)))); return g; }},
      {n:"쪼개 더하기",k:"직접 해보기",h:"둘로 나눠도 합은 같아요",legend:"곡선은 y = x²이에요. 파랑과 노랑을 더하면 0부터 3까지예요.",
       b:`<p>0부터 3까지의 넓이를 가운데 점 c에서 둘로 나눠요. 두 조각을 더하면 <b>처음 넓이와 같아요</b>.</p><p>c를 옮겨도 합은 변하지 않아요.</p>`,
       c:S=>{ const c=S.cs, a=F(c), b=F(3)-F(c); return ctl(range("나누는 곳 c","cs",c,0,3,.25,fmt(c),"0","3"))+table(["구간","넓이"],[[`0 ~ ${fmt(c)}`,fmt(a,3)],[`${fmt(c)} ~ 3`,fmt(b,3)],["합","<b>9</b>"]]); },
       hud:S=>[["c",fmt(S.cs)],["앞 조각",fmt(F(S.cs),3)],["뒤 조각",fmt(9-F(S.cs),3)],["합","9",1]],
       scene:S=>{ const g=graph(sq,0,3,140,30,0,9,"x","x²",{ty:3,over:1}), c=S.cs; for(let i=0;i<30;i++){ const x0=i*.1, m=sq(x0+.05); g.B.push(slab(g,"cut"+i,x0,x0+.1,0,m,x0+.05<c?"acc thin":"sun thin")); }
         g.W.push([g.point(c,0),g.point(c,9)]); return g; }}
    ]});
  }

  /* ═══ ANTI: 거꾸로 미분하기 ═══ */
  const anti=(()=>{
    const CAND=[["x",x=>x,()=>1],["x²",sq,x=>2*x],["x³",x=>x**3,x=>3*x*x]];
    const NP=[["x","x²/2"],["x²","x³/3"],["x³","x⁴/4"],["x⁴","x⁵/5"]];
    const CK=[["2x³",6],["3x³",9],["6x³",18],["x³",3]];
    const F3=["0","1/3","2/3",""], F2=["0","1/2","","3/2"];
    const term=(cf,s)=>cf==="0"?null:(cf===""?s:cf+s);
    const road=S=>{ const X=p=>-330+p*5, p=S.t**3+10, B=[{id:"road",x:-345,y:-36,z:0,w:440,d:72,h:6,tone:"dark"},
        ...seq(9,i=>({id:"tk"+i,x:X(i*10)-2,y:-36,z:6,w:4,d:i%2?10:20,h:1,tone:i%2?"thin":"sun"})),
        part("calc4Car","car",X(p),0,{z:6,w:70,d:36,h:34,m:"acc"})];
      return {B,L:[...[0,20,40,60,80].map(m=>tag("m"+m,X(m),36,6,m+" m","mute",24)),tag("pos",X(p),0,52,fmt(p,1)+" m","sun",-34)],V:[[-345,-60,0],[100,60,60]]}; };
    return mk({id:"anti",title:"거꾸로 미분하기",sub:"기울기만 알 때 원래 모양을 되찾는 방법이에요.",legend:"파랑이 원래 모양, 노랑이 접선이에요.",key:"역도함수 부정적분 적분 상수 초깃값",
      init:()=>({step:0,cand:0,x:1,c:0,n:1,y1:3,t:2,a:1,b:1,k:0}),
      goals:[["되감기의 뜻",0],["상수 C가 붙는 까닭",2],["거듭제곱 거꾸로 하기",3],["시작값으로 하나 고르기",4],["속도에서 위치 구하기",5],["다시 미분해 검산하기",7]],
      steps:[
        {n:"되감기",k:"개념",h:"기울기를 보고 모양을 찾아요",
         b:`<p>미분은 모양에서 기울기를 구해요. x²을 미분하면 2x였어요. 그럼 기울기 2x만 보고 원래 모양을 찾을 수 있을까요?</p><p>이 거꾸로 일이 <b>역도함수</b> 찾기예요.</p>`,
         hud:()=>[["원래 모양","x²"],["미분하면","2x",1]],
         scene:()=>{ const g=graph(sq,-2,2,100,40,-4,5,"x","y"); plot(g,x=>2*x,-2,2,"sun thick"); g.L.push(g.lab("fa",-1.6,2.56,"x²",-22),g.lab("fb",1.7,3.4,"기울기 2x",-24,"sun")); return tangent(g,1,1,2,.55); }},
        {n:"후보 고르기",k:"직접 해보기",h:"후보를 하나씩 미분해 봐요",legend:"노랑은 후보의 접선, 빨강은 필요한 기울기 2x예요.",
         b:`<p>기울기가 2x인 모양의 후보를 골라요. 후보의 접선(노랑)이 필요한 기울기(빨강)와 겹치는지 봐요.</p>`,
         c:S=>{ const [nm,,df]=CAND[S.cand], m=df(S.x); return ctl(picks("후보","cand",CAND.map(c=>c[0]),S.cand)+range("살펴볼 곳 x","x",S.x,0,2,.1,fmt(S.x,1),"0","2"))+`<p>${nm}의 기울기 ${fmt(m)}, 필요한 2x = ${fmt(2*S.x)}<br><b>${Math.abs(m-2*S.x)<1e-9?"이 곳에서는 같아요.":"달라요."}</b></p>`; },
         r:`x = 0처럼 우연히 같은 곳도 있어요. 모든 x에서 맞는 후보는 x²뿐이에요.`,
         hud:S=>{ const m=CAND[S.cand][2](S.x); return [["후보",CAND[S.cand][0]],["후보의 기울기",fmt(m)],["필요한 기울기",fmt(2*S.x),1]]; },
         scene:S=>{ const [nm,f,df]=CAND[S.cand], x=S.x, y=f(x), g=graph(f,0,2,130,22,0,8,"x","y",{ty:2});
           g.W.push(path([g.point(x-.5,y-x),g.point(x+.5,y+x)],"bad thick")); g.L.push(g.lab("fa",1.75,f(1.75),nm,-26,"mute")); return tangent(g,x,y,df(x),.5); }},
        {n:"위아래로",k:"직접 해보기",h:"상수를 더해도 기울기는 같아요",legend:"회색은 C가 다른 같은 모양들이에요.",
         b:`<p>x²에 숫자를 더하면 곡선이 위아래로 옮겨질 뿐, 같은 x에서 접선의 기울기는 그대로예요.</p><p>그래서 거꾸로 할 때는 <b>+C</b>를 붙여요.</p>`,
         c:S=>ctl(range("더하는 수 C","c",S.c,-3,3,1,S.c,"−3","3"))+`<p>y = x² ${S.c>0?"+ "+S.c:S.c<0?"− "+(-S.c):""}<br>x = 1에서 접선의 기울기는 C와 상관없이 <b>2</b>예요.</p>`,
         r:`C를 적분 상수라고 해요. 기울기만으로는 곡선이 얼마나 위에 있는지 알 수 없어요.`,
         hud:S=>[["C",S.c],["x = 1의 높이",1+S.c],["x = 1의 기울기",2,1]],
         scene:S=>{ const g=graph(null,-2,2,90,20,-4,8,"x","y",{ty:2}); for(const k of [-3,-2,-1,0,1,2,3]) if(k!==S.c) plot(g,x=>sq(x)+k,-2,2,"mute",41); plot(g,x=>sq(x)+S.c,-2,2,"acc thick"); return tangent(g,1,1+S.c,2,.6); }},
        {n:"거듭제곱",k:"직접 해보기",h:"지수를 올리고 새 지수로 나눠요",legend:"노랑이 주어진 기울기, 파랑이 찾은 모양이에요.",
         b:`<p>xⁿ의 역도함수는 <b>지수를 1 올리고, 그 새 지수로 나눈 것</b>이에요. 파랑 곡선을 미분하면 노랑 곡선이 나와요.</p>`,
         c:S=>{ const [f,F]=NP[S.n]; return ctl(picks("거듭제곱","n",["x","x²","x³","x⁴"],S.n))+`<p>${f} → <b>${F}</b> + C<br>확인: ${F}를 미분하면 ${f}예요.</p>`; },
         r:`지수가 −1인 1/x에는 이 규칙을 쓸 수 없어요. 0으로 나누게 돼요. 그때는 로그가 나와요.`,
         hud:S=>[["기울기",NP[S.n][0]],["찾은 모양",NP[S.n][1]+" + C",1]],
         scene:S=>{ const p=S.n+1, m=p+1, hi=[3,4.5,9,17][S.n], g=graph(x=>x**(m)/m,0,2,130,170/hi,0,hi,"x","y",{ty:[1,1,2,4][S.n]});
           plot(g,x=>x**p,0,2,"sun thick"); g.L.push(g.lab("lf",1.75,1.75**p,"기울기 "+NP[S.n][0],-26,"sun"),g.lab("lF",1.75,1.75**m/m,"찾은 모양",30,"mute")); return g; }},
        {n:"시작값",k:"직접 해보기",h:"점 하나로 곡선을 하나 골라요",legend:"기울기가 2x인 곡선들이에요. 노랑 점을 지나는 것이 답이에요.",
         b:`<p>기울기가 2x인 곡선은 아주 많아요. 지나는 점을 하나 알려 주면 <b>C가 정해져요</b>.</p>`,
         c:S=>{ const C=S.y1-1; return ctl(range("x = 1일 때의 높이","y1",S.y1,-1,5,1,S.y1,"−1","5"))+`<p>1² + C = ${S.y1}이라서 C = <b>${C}</b><br>y = x²${C>0?" + "+C:C<0?" − "+(-C):""}</p>`; },
         r:`이렇게 시작값을 알려 주고 푸는 문제를 초깃값 문제라고 해요. 뒤에서 변하는 규칙을 풀 때도 써요.`,
         hud:S=>[["지나는 점",`(1, ${S.y1})`],["C",S.y1-1,1]],
         scene:S=>{ const C=S.y1-1, g=graph(null,-2,2,90,20,-4,9,"x","y",{ty:2}); for(const k of [-2,-1,0,1,2,3,4]) if(k!==C) plot(g,x=>sq(x)+k,-2,2,"mute",41); plot(g,x=>sq(x)+C,-2,2,"acc thick"); g.B.push(dot("pt",g.point(1,S.y1),"sun",9)); return g; }},
        {n:"속도에서 위치",k:"직접 해보기",h:"속도를 쌓으면 위치가 돼요",legend:"출발선에서 10 m 앞에서 출발하는 예시예요.",
         b:`<p>속도가 3t² m/s인 자동차가 출발선에서 10 m 앞에서 출발해요. 3t²의 역도함수는 t³이에요.</p><p>위치는 <b>t³ + 10</b>이에요. 10이 바로 C예요.</p>`,
         c:S=>ctl(range("시각 t","t",S.t,0,4,.1,fmt(S.t,1)+"초","0초","4초"))+`<p>위치 = ${fmt(S.t,1)}³ + 10 = <b>${fmt(S.t**3+10,1)} m</b></p>`,
         r:`시작 위치를 모르면 C를 알 수 없어요. 속도만으로는 얼마나 움직였는지만 알고 어디에 있는지는 몰라요.`,
         hud:S=>[["시각",fmt(S.t,1)+"초"],["속도",fmt(3*S.t*S.t,1)+" m/s"],["위치",fmt(S.t**3+10,1)+" m",1]],
         scene:road},
        {n:"합의 규칙",k:"직접 해보기",h:"항마다 따로 거꾸로 해요",legend:"곡선은 찾은 모양이고, 노랑 선은 x = 1에서의 접선이에요.",
         b:`<p>식이 여러 항이면 <b>항마다 따로</b> 거꾸로 해서 더해요. 앞에 곱한 수는 그대로 가져가요.</p>`,
         c:S=>{ const a=S.a, b=S.b, sl=poly([[a,"x²"],[b,"x"]]), sh=[a?term(F3[a],"x³"):null,b?term(F2[b],"x²"):null].filter(Boolean).join(" + ")||"0"; return ctl(range("x²의 수 a","a",a,0,3,1,a,"0","3")+range("x의 수 b","b",b,0,3,1,b,"0","3"))+`<p>기울기 식 ${sl}<br>찾는 모양 <b>${sh} + C</b><br>x = 1에서 기울기 ${a} + ${b} = ${a+b}</p>`; },
         hud:S=>[["x = 1의 높이",fmt(S.a/3+S.b/2)],["x = 1의 기울기",S.a+S.b,1]],
         scene:S=>{ const F=x=>S.a*x**3/3+S.b*x*x/2, g=graph(F,0,2,130,11,0,15,"x","y",{ty:5}); return tangent(g,1,F(1),S.a+S.b,.5); }},
        {n:"검산",k:"직접 해보기",h:"다시 미분하면 맞는지 알아요",legend:"노랑이 목표 6x², 파랑이 후보를 미분한 곡선이에요.",
         b:`<p>역도함수가 맞는지는 <b>다시 미분</b>하면 알아요. 6x²의 역도함수 후보를 골라 미분해 봐요.</p>`,
         c:S=>{ const [nm,k]=CK[S.k]; return ctl(picks("후보","k",CK.map(c=>c[0]),S.k))+`<p>${nm}을 미분하면 <b>${k}x²</b><br>${k===6?"6x²와 같아요. 맞는 답이에요.":"6x²와 달라요. 틀린 후보예요."}</p>`; },
         r:`틀린 답은 미분 한 번이면 잡혀요. 그래서 역도함수는 풀고 나서 꼭 검산해요.`,
         hud:S=>[["후보",CK[S.k][0]],["미분하면",CK[S.k][1]+"x²"],["목표","6x²",1]],
         scene:S=>{ const k=CK[S.k][1], g=graph(x=>k*x*x,0,2,130,2.4,0,76,"x","y",{ty:20}); plot(g,x=>6*x*x,0,2,"sun thick"); g.L.push(g.lab("lg",1.5,6*2.25,"목표 6x²",-26,"sun"),g.lab("lc",1,k,CK[S.k][0]+"의 미분",30,"mute")); return g; }}
      ]});
  })();

  /* ═══ VOLUME: 얇게 썰어 부피 구하기 ═══ */
  const volume=(()=>{
    const vol=(rf,H,n)=>midSum(z=>PI*sq(rf(z)),0,H,n);
    // 높이 H를 n장으로 썬 원판 쌓기. s는 1 cm의 화면 길이, z0는 바닥에서 띄운 화면 길이
    const discs=(rf,H,n,s,o={})=>{ const dz=H/n, gap=n>1?(o.gap??1.4):0; return seq(n,i=>{ const r=Math.max(1,rf((i+.5)*dz)*s); return {id:(o.id||"d")+i,...CYL,x:(o.cx||0)-r,y:(o.cy||0)-r,z:(o.z0||0)+i*dz*s,w:2*r,d:2*r,h:Math.max(2,dz*s-gap),tone:o.tone?o.tone(i):""}; }); };
    const alt=(a,b)=>i=>i%2?a:b;
    const SH=[["원기둥",()=>2],["원뿔",z=>2*(1-z/6)],["모래시계",z=>.8+1.2*Math.abs(z-3)/3]];
    const NN=[4,8,12,24], RF3=[z=>3*(1-z/6),z=>Math.sqrt(Math.max(0,9-sq(z-3)))], EX3=[18*PI,36*PI];
    const vase=w=>z=>2+(w-2)*Math.sin(PI*z/12), VO=vase(3);
    const rf6=vase(3.5), dz6=.5, cum6=h=>seq(24,i=>PI*sq(rf6((i+.5)*dz6))*Math.max(0,Math.min(dz6,h-i*dz6))).reduce((a,b)=>a+b,0);
    const level=T=>{ let acc=0; for(let i=0;i<24;i++){ const v=PI*sq(rf6((i+.5)*dz6))*dz6; if(acc+v>=T) return i*dz6+dz6*(T-acc)/v; acc+=v; } return null; };
    const SG=[1,2,4,8,16,32], chord=n=>{ let s=0; for(let i=0;i<n;i++){ const a=2*i/n, b=2*(i+1)/n; s+=Math.hypot(b-a,sq(b)-sq(a)); } return s; }, TRUE=chord(4000);
    return mk({id:"volume",title:"얇게 썰어 부피 구하기",sub:"원판을 쌓아 올려 병과 그릇의 부피를 재요.",legend:"길이는 cm예요. 1 cm³는 1 mL예요.",key:"부피 회전체 원판 원뿔 구 곡선의 길이",
      init:()=>({step:0,nd:3,sh:1,sp:0,nn:1,vw:3,th:.6,wh:6,sg:1}),
      goals:[["원판의 부피 π r² × 두께",0],["반지름이 변하는 모양",1],["원뿔과 구의 부피",2],["돌려서 만든 그릇",3],["속이 빈 그릇은 뺄셈",4],["물 높이로 눈금 만들기",5],["곡선의 길이 재기",6]],
      steps:[
        {n:"원판 썰기",k:"직접 해보기",h:"통을 얇은 원판으로 썰어요",
         b:`<p>높이 6 cm, 반지름 2 cm인 통을 n장의 <b>원판</b>으로 썰어요. 한 장의 부피는 π × r² × 두께예요.</p>`,
         c:S=>{ const n=S.nd, V=PI*4*6; return ctl(range("원판 수","nd",n,1,8,1,n+"장","1장","8장"))+`<p>한 장 π × 2² × ${fmt(6/n)} = ${fmt(V/n,1)} cm³<br>${n}장을 더하면 <b>${fmt(V,1)} cm³</b>, 몇 장이어도 같아요.</p>`; },
         hud:S=>{ const V=PI*24; return [["원판 수",S.nd+"장"],["한 장의 부피",fmt(V/S.nd,1)+" cm³"],["모두 더하면",fmt(V,1)+" cm³",1]]; },
         scene:S=>({B:discs(()=>2,6,S.nd,28,{tone:alt("sun","acc")}),L:[tag("top",0,0,168,`${S.nd}장 합 ${fmt(PI*24,1)} cm³`,"sun")],V:[[0,0,230],[-70,-70,0],[70,70,0]]})},
        {n:"변하는 반지름",k:"직접 해보기",h:"반지름이 달라도 한 장은 π r²이에요",
         b:`<p>원판의 <b>반지름이 높이마다 달라도</b> 한 장은 π r² × 두께예요. 높이마다 반지름을 따로 재서 더해요.</p>`,
         c:S=>{ const V=vol(SH[S.sh][1],6,12), C=PI*24; return ctl(picks("모양","sh",SH.map(s=>s[0]),S.sh))+`<p>12장의 합 <b>${fmt(V,1)} cm³</b><br>같은 높이의 원기둥(${fmt(C,1)})의 ${fmt(V/C*100,0)}%예요.</p>`; },
         r:`원뿔은 원기둥의 약 1/3이 나와요. 원판 12장으로 어림한 값이라 조금 달라요.`,
         hud:S=>[["모양",SH[S.sh][0]],["12장의 합",fmt(vol(SH[S.sh][1],6,12),1)+" cm³",1]],
         scene:S=>({B:discs(SH[S.sh][1],6,12,28,{tone:alt("sun","acc")}),L:[tag("top",0,0,168,`${SH[S.sh][0]} ${fmt(vol(SH[S.sh][1],6,12),1)} cm³`,"sun")],V:[[0,0,230],[-70,-70,0],[70,70,0]]})},
        {n:"원뿔과 구",k:"직접 해보기",h:"원판을 늘리면 정확한 값이 보여요",legend:"오른쪽 투명한 통은 같은 높이, 같은 반지름의 원기둥이에요.",
         b:`<p>원판이 많아질수록 계단이 매끈해져요. 원뿔은 통의 <b>1/3</b>, 구는 통의 <b>2/3</b>에 다가가요.</p>`,
         c:S=>{ const V=vol(RF3[S.sp],6,NN[S.nn]); return ctl(picks("모양","sp",["원뿔","구"],S.sp)+picks("원판 수","nn",NN.map(n=>n+"장"),S.nn))+`<p>합 ${fmt(V,1)} cm³, 정확한 값 ${fmt(EX3[S.sp],1)} cm³<br>통(${fmt(54*PI,1)})의 <b>${fmt(V/(54*PI),3)}</b> → ${S.sp?"2/3":"1/3"}</p>`; },
         r:`구는 반지름 R일 때 4/3 × π × R³이에요. 3 cm면 36π, 곧 약 113.1 cm³예요.`,
         hud:S=>[["원판 수",NN[S.nn]+"장"],["합",fmt(vol(RF3[S.sp],6,NN[S.nn]),1)+" cm³"],["정확한 값",fmt(EX3[S.sp],1)+" cm³",1]],
         scene:S=>({B:[...discs(RF3[S.sp],6,NN[S.nn],26,{cx:-110,tone:alt("sun","acc")}),{id:"ghost",...CYL,x:34,y:-78,z:0,w:156,d:156,h:156,tone:"ghost thin"}],L:[tag("top",-110,0,156,`${S.sp?"구":"원뿔"} ${fmt(vol(RF3[S.sp],6,NN[S.nn]),1)}`,"sun"),tag("cyl",112,0,156,"통 169.6","mute")],V:[[-110,0,230],[112,0,0]]})},
        {n:"꽃병",k:"직접 해보기",h:"곡선을 한 바퀴 돌려 그릇을 만들어요",
         b:`<p>곡선을 세로 축 둘레로 한 바퀴 돌리면 그릇이 돼요. 반지름이 높이마다 달라서 0.5 cm 원판마다 π r² × 0.5를 더해요.</p>`,
         c:S=>{ const V=vol(vase(S.vw),12,24), C=PI*4*12; return ctl(range("가운데 반지름","vw",S.vw,1,4,.5,S.vw+" cm","1","4"))+`<p>꽃병의 부피 <b>${fmt(V,0)} mL</b><br>양 끝 반지름 2 cm인 통(${fmt(C,0)} mL)보다 ${S.vw>2?"커요":S.vw<2?"작아요":"같아요"}.</p>`; },
         hud:S=>[["가운데 반지름",S.vw+" cm"],["부피",fmt(vol(vase(S.vw),12,24),0)+" mL",1]],
         scene:S=>({B:discs(vase(S.vw),12,24,16,{gap:1,tone:alt("sun","acc")}),L:[tag("top",0,0,192,`${fmt(vol(vase(S.vw),12,24),0)} mL`,"sun")],V:[[0,0,260],[-80,-80,0],[80,80,0]]})},
        {n:"속 빈 그릇",k:"직접 해보기",h:"겉 부피에서 속 부피를 빼요",legend:"겉모양에서 속모양을 빼면 그릇 재료의 부피가 나와요.",
         b:`<p>속이 빈 그릇은 <b>뺄셈</b>이에요. 겉 모양의 부피에서 속 빈 곳의 부피를 빼면 그릇을 만든 재료의 부피가 나와요.</p>`,
         c:S=>{ const o=vol(VO,12,24), n=vol(z=>VO(z+.5)-S.th,11.5,23); return ctl(range("벽 두께","th",S.th,.2,1.2,.1,S.th+" cm","얇게","두껍게"))+`<p>${fmt(o,0)} − ${fmt(n,0)} = <b>${fmt(o-n,0)} cm³</b><br>벽이 두꺼울수록 재료가 많이 들어요.</p>`; },
         hud:S=>{ const o=vol(VO,12,24), n=vol(z=>VO(z+.5)-S.th,11.5,23); return [["벽 두께",S.th+" cm"],["겉",fmt(o,0)+" cm³"],["속",fmt(n,0)+" cm³"],["재료",fmt(o-n,0)+" cm³",1]]; },
         scene:S=>{ const o=vol(VO,12,24), n=vol(z=>VO(z+.5)-S.th,11.5,23), bar=part("bar","mat",170,0,{h:Math.max(4,(o-n)*.7),m:"green",grow:1});
           return {B:[...discs(VO,12,24,11,{cx:-200,id:"o",gap:.8,tone:alt("acc","acc thin")}),...discs(z=>VO(z+.5)-S.th,11.5,23,11,{cx:-30,id:"n",z0:5.5,gap:.8,tone:alt("sun","sun thin")}),bar],
             L:[tag("lo",-200,0,132,"겉 "+fmt(o,0),"mute"),tag("ln",-30,0,132,"속 "+fmt(n,0),"mute"),tag("lm",170,0,bar.h,"재료 "+fmt(o-n,0),"ok")],V:[[-200,0,190],[200,0,0]]}; }},
        {n:"물 높이",k:"직접 해보기",h:"눈금 간격이 고르지 않은 까닭",
         b:`<p>꽃병에 물을 부으면 <b>높이가 같아도 늘어나는 양이 달라요</b>. 반지름이 큰 곳은 한 층에 물이 더 많이 들어가요.</p>`,
         c:S=>{ const h=S.wh, rows=[100,200,300].map(T=>[T+" mL",level(T)==null?"넘쳐요":fmt(level(T),1)+" cm"]); return ctl(range("물 높이","wh",h,0,12,.5,h+" cm","0","12"))+`<p>물 <b>${fmt(cum6(h),0)} mL</b></p>`+table(["눈금","그 높이"],rows); },
         r:`눈금 간격이 같지 않은 병은 이렇게 높이마다 부피를 따로 계산해서 눈금을 그려요.`,
         hud:S=>[["물 높이",S.wh+" cm"],["물의 양",fmt(cum6(S.wh),0)+" mL",1]],
         scene:S=>{ const h=S.wh, B=[]; for(let i=0;i<24;i++){ const z0=i*dz6, z1=z0+dz6, r=Math.max(1,rf6(z0+dz6/2)*17), base={...CYL,x:-r,y:-r,w:2*r,d:2*r};
             if(h>z0) B.push({id:"w"+i,...base,z:z0*17,h:Math.max(2,Math.min(dz6,h-z0)*17-(h>=z1?1:0)),tone:i%2?"acc":"acc thin"});
             if(h<z1) B.push({id:"g"+i,...base,z:Math.max(h,z0)*17,h:Math.max(2,(z1-Math.max(h,z0))*17-1),tone:"ghost thin"}); }
           return {B,L:[tag("top",0,0,204,`물 ${fmt(cum6(h),0)} mL`,"sun")],V:[[0,0,270],[-90,-90,0],[90,90,0]]}; }},
        {n:"곡선의 길이",k:"직접 해보기",h:"길이는 짧은 직선을 이어 재요",legend:"곡선은 y = x²(0 ≤ x ≤ 2)이에요. 길이의 단위는 눈금 한 칸이에요.",
         b:`<p>곡선의 <b>길이</b>는 짧은 직선 조각을 이어 붙여 재요. 조각이 짧고 많을수록 곡선에 딱 붙어요.</p>`,
         c:S=>{ const n=SG[S.sg]; return ctl(range("직선 조각 수","sg",S.sg,0,5,1,n+"개","1개","32개"))+`<p>${n}개의 합 <b>${fmt(chord(n),3)}</b><br>실제 길이는 약 ${fmt(TRUE,3)}이에요.</p>`; },
         r:`직선 조각의 합은 실제 길이보다 짧게 나와요. 조각이 많아질수록 실제 길이에 다가가요.`,
         hud:S=>[["조각 수",SG[S.sg]+"개"],["길이의 합",fmt(chord(SG[S.sg]),3)],["실제 길이",fmt(TRUE,3),1]],
         scene:S=>{ const n=SG[S.sg], g=graph(sq,0,2,150,45,0,4,"x","y"); line2(g,seq(n+1,i=>[2*i/n,sq(2*i/n)]),"bad thick"); for(let i=0;i<=n&&n<=16;i++) g.B.push(dot("v"+i,g.point(2*i/n,sq(2*i/n)),"sun",5)); return g; }}
      ]});
  })();

  /* ═══ AVERAGE_: 평균값과 쌓인 양 ═══ */
  const average=(()=>{
    const T=h=>14+7*Math.sin(2*PI*(h-9)/24), A=midSum(T,6,18,2400), NS=[1,2,3,4,6,12];
    const SL=seq(12,i=>T(6+i+.5)), MS=mean(SL);
    let CROSS=6; for(let h=6;h<=18;h+=.001) if(T(h)>=A){ CROSS=h; break; }
    const V3=t=>t*t, W=h=>.4+1.2*Math.exp(-sq((h-7.5)/1.2))+.6*Math.exp(-sq((h-13)/2))+2.2*Math.exp(-sq((h-19.5)/2));
    const kwh=e=>{ let s=0; for(let i=0;i<48;i++){ const a=i*.5; if(e<=a) break; const len=Math.min(.5,e-a); s+=W(a+len/2)*len; } return s; };
    const TRIP=[[["2시간",2,40],["2시간",2,80]],[["80 km",2,40],["80 km",1,80]]];
    const DAYS=[["구름 낀 날",[13,13,14,14,14,15,15,15,14,14,13,14]],["일교차 큰 날",[4,6,9,13,17,21,23,24,22,16,8,5]],["한낮만 뜨거운 날",[8,8,8,8,10,12,22,30,26,18,10,8]]];
    return mk({id:"average",title:"평균값과 쌓인 양",sub:"변하는 값을 하나의 숫자로 줄이면 무엇이 보일까요?",legend:EX,key:"평균 적분 평균값 가중 평균 전력량 kWh",
      init:()=>({step:0,nb:1,mh:12,ma:0,wm:0,eh:12,ph:8,dy:0}),
      goals:[["막대로 평균 어림하기",0],["평균 높이의 직사각형",1],["속도의 평균 계산하기",2],["시간으로 무게 주기",3],["쌓인 전기 사용량",4],["평균과 같은 순간 찾기",5],["평균이 숨기는 것",6]],
      steps:[
        {n:"막대 평균",k:"직접 해보기",h:"막대 몇 개로 평균을 어림해요",legend:"오전 6시부터 오후 6시까지의 온도를 만든 예시예요. 노랑 선이 평균이에요.",
         b:`<p>낮 12시간 동안 온도는 계속 변해요. 막대 몇 개로 나눠 평균을 어림해 봐요.</p><p>막대를 늘리면 어떻게 될까요?</p>`,
         c:S=>{ const n=NS[S.nb], m=mean(seq(n,i=>T(6+(i+.5)*12/n))); return ctl(range("막대 수","nb",S.nb,0,5,1,n+"개","1개","12개"))+`<p>${n}개의 평균 <b>${fmt(m)}°C</b><br>모든 순간의 평균은 약 ${fmt(A)}°C예요.</p>`; },
         r:`막대가 많을수록 '모든 순간의 평균'에 가까워져요. 그 평균은 곡선 아래 넓이를 시간의 길이로 나눈 값이에요.`,
         hud:S=>{ const n=NS[S.nb]; return [["막대 수",n+"개"],["막대의 평균",fmt(mean(seq(n,i=>T(6+(i+.5)*12/n))))+"°C"],["모든 순간의 평균",fmt(A)+"°C",1]]; },
         scene:S=>{ const n=NS[S.nb], w=360/n, v=seq(n,i=>T(6+(i+.5)*12/n)), m=mean(v), B=v.map((t,i)=>({id:"b"+i,x:-180+i*w+2,y:-30,z:0,w:w-4,d:60,h:t*8,tone:i%2?"sun":"acc",grow:1,delay:i*20}));
           return {B,W:[path([[-190,36,m*8],[190,36,m*8]],"sun thick",1)],L:[tag("av",190,36,m*8,"평균 "+fmt(m,1)+"°C","sun",-24),tag("t0",-180,40,0,"오전 6시","mute",26),tag("t1",180,40,0,"오후 6시","mute",26)],V:[[-200,-40,0],[200,60,190]]}; }},
        {n:"평균 높이",k:"직접 해보기",h:"튀어나온 만큼 모자라는 높이",legend:"노랑은 평균선 위로 튀어나온 부분, 빨강은 모자란 부분이에요.",
         b:`<p>평균은 <b>평균 높이의 직사각형</b>이에요. 곡선 위로 튀어나온 부분(노랑)과 모자란 부분(빨강)이 같아지는 높이를 찾아요.</p>`,
         c:S=>{ const m=S.mh, ex=SL.reduce((s,t)=>s+Math.max(0,t-m),0), df=SL.reduce((s,t)=>s+Math.max(0,m-t),0); return ctl(range("직사각형 높이","mh",m,8,24,.25,fmt(m)+"°C","8","24"))+`<p>노랑 ${fmt(ex)} · 빨강 ${fmt(df)}<br>${Math.abs(ex-df)<.2?"<b>같아요! 이 높이가 평균이에요.</b>":ex>df?"노랑이 더 커요. 높이를 올려 봐요.":"빨강이 더 커요. 높이를 내려 봐요."}</p>`; },
         r:`1시간 단위 막대 12개로 계산했어요. 막대를 더 잘게 나누면 평균이 조금 달라져요.`,
         hud:S=>{ const m=S.mh; return [["직사각형 높이",fmt(m)+"°C"],["노랑 − 빨강",fmt(SL.reduce((s,t)=>s+t-m,0)),1]]; },
         scene:S=>{ const m=S.mh, g=graph(T,6,18,28,7,0,24,"시각(시)","온도(°C)",{tx:2,ty:6,n:61,over:1});
           SL.forEach((t,i)=>{ const x0=6+i; g.B.push(slab(g,"lo"+i,x0,x0+1,0,Math.min(t,m),"acc thin")); if(Math.abs(t-m)>.01) g.B.push(slab(g,"up"+i,x0,x0+1,Math.min(t,m),Math.max(t,m),t>m?"sun thin":"bad thin")); });
           line2(g,[[6,m],[18,m]],"sun thick",1); return g; }},
        {n:"속도 평균",k:"직접 해보기",h:"양 끝만 평균 내면 틀려요",legend:"속도가 t²으로 커지는 예시예요.",
         b:`<p>속도가 0에서 9 m/s까지 커지는 3초 동안 거리는 넓이인 9 m예요. 평균 속도는 어떻게 구할까요?</p>`,
         c:S=>{ const D=midSum(V3,0,3,600); return ctl(picks("방법","ma",["양 끝의 평균","넓이 ÷ 시간"],S.ma))+`<p>${S.ma?`${fmt(D)} ÷ 3 = <b>3 m/s</b><br>3 m/s × 3초 = ${fmt(D)} m, 실제 거리와 같아요.`:`(0 + 9) ÷ 2 = <b>4.5 m/s</b><br>4.5 × 3 = 13.5 m, 실제 9 m와 달라요.`}</p>`; },
         r:`속도가 직선(2t 같은 모양)으로 커질 때는 양 끝의 평균도 맞아요. 곡선이면 맞지 않아요.`,
         hud:S=>[["방법",S.ma?"넓이 ÷ 시간":"양 끝의 평균"],["높이",S.ma?"3 m/s":"4.5 m/s",1],["직사각형 넓이",S.ma?"9 m":"13.5 m"],["실제 거리","9 m"]],
         scene:S=>{ const h=S.ma?3:4.5, g=graph(V3,0,3,100,22,0,10,"시간(초)","속도(m/s)",{ty:3,over:1}); for(let i=0;i<12;i++) g.B.push(slab(g,"v"+i,i*.25,i*.25+.25,0,V3(i*.25+.125),"acc thin"));
           line2(g,[[0,0],[3,0],[3,h],[0,h],[0,0]],S.ma?"sun thick":"bad thick",1); g.L.push(g.lab("hh",1.5,h,h+" m/s",-24,S.ma?"sun":"bad")); return g; }},
        {n:"가중 평균",k:"직접 해보기",h:"오래 달린 속도가 더 크게 들어가요",legend:"파랑과 노랑 막대의 너비는 걸린 시간이에요.",
         b:`<p>평균 속도는 속도들의 평균이 아니라 <b>전체 거리 ÷ 전체 시간</b>이에요. 오래 달린 속도가 평균에 더 크게 들어가요.</p>`,
         c:S=>{ const tr=TRIP[S.wm], D=tr.reduce((s,[,t,v])=>s+t*v,0), Tm=tr.reduce((s,[,t])=>s+t,0); return ctl(picks("두 구간","wm",["같은 시간씩","같은 거리씩"],S.wm))+`<p>거리 ${D} km ÷ 시간 ${Tm}시간 = <b>${fmt(D/Tm,1)} km/h</b><br>${S.wm?"느린 구간에 시간이 더 걸려서 60보다 낮아요.":"두 속도의 한가운데 60이에요."}</p>`; },
         hud:S=>{ const tr=TRIP[S.wm], D=tr.reduce((s,[,t,v])=>s+t*v,0), Tm=tr.reduce((s,[,t])=>s+t,0); return [["전체 거리",D+" km"],["전체 시간",Tm+"시간"],["평균 속도",fmt(D/Tm,1)+" km/h",1]]; },
         scene:S=>{ const tr=TRIP[S.wm], Tm=tr.reduce((s,[,t])=>s+t,0), D=tr.reduce((s,[,t,v])=>s+t*v,0), av=D/Tm; let x=-Tm*40; const B=[], L=[];
           tr.forEach(([nm,t,v],i)=>{ B.push({id:"s"+i,x:x+2,y:-30,z:0,w:t*80-4,d:60,h:v*1.5,tone:i?"sun":"acc",grow:1}); L.push(i?tag("l"+i,x+t*40,0,v*1.5,`${v} km/h × ${t}시간`,"sun",-26):tag("l"+i,x+t*40,40,0,`${v} km/h × ${t}시간`,"mute",26)); x+=t*80; });
           return {B,W:[path([[-Tm*40,38,av*1.5],[Tm*40,38,av*1.5]],"bad thick",1)],L:[...L,tag("av",Tm*40,38,av*1.5,"평균 "+fmt(av,1),"bad",-24)],V:[[-180,-40,0],[180,60,150]]}; }},
        {n:"전기 사용량",k:"직접 해보기",h:"전력의 넓이가 쓴 전기예요",legend:"한 가구의 하루 전력을 만든 예시예요.",
         b:`<p>전력(kW)은 <b>지금 쓰는 세기</b>이고, 전력량(kWh)은 <b>쌓인 양</b>이에요. 전력 그래프 아래 넓이가 쓴 전기예요.</p>`,
         c:S=>ctl(range("끝나는 시각","eh",S.eh,0,24,.5,fmt(S.eh,1)+"시","0시","24시"))+`<p>0시부터 ${fmt(S.eh,1)}시까지 넓이 = <b>${fmt(kwh(S.eh),1)} kWh</b><br>1 kW로 1시간 쓰면 1 kWh예요.</p>`,
         r:`전기 요금은 이 kWh에 단가를 곱해서 정해요. 단가는 나라와 계약마다 달라요.`,
         hud:S=>[["끝나는 시각",fmt(S.eh,1)+"시"],["그때의 전력",fmt(W(S.eh))+" kW"],["쓴 전기",fmt(kwh(S.eh),1)+" kWh",1]],
         scene:S=>{ const e=S.eh, g=graph(W,0,24,17,50,0,3,"시각(시)","전력(kW)",{tx:4,ty:1,n:97,over:1});
           for(let i=0;i<48;i++){ const a=i*.5; if(e<=a) break; const len=Math.min(.5,e-a); g.B.push(slab(g,"k"+i,a,a+len,0,W(a+len/2),i%2?"sun thin":"acc thin")); }
           const m=hang("calc4Meter","meter",300,-380,{text:fmt(kwh(e),1),rad:kwh(e)*.7,fs:19}); g.B.push(m); g.L.push(above(m,"쓴 전기 (kWh)",{dy:-24})); return g; }},
        {n:"같은 순간",k:"직접 해보기",h:"평균과 똑같은 값을 가리키는 때",legend:"앞에서 쓴 오전 6시부터 오후 6시까지의 온도예요.",
         b:`<p>온도가 하루 평균과 <b>딱 같은 값</b>인 순간이 있을까요? 끊기지 않고 변하는 값이라면 반드시 있어요.</p>`,
         c:S=>{ const t=T(S.ph), d=t-A; return ctl(range("시각","ph",S.ph,6,18,.1,fmt(S.ph,1)+"시","6시","18시"))+`<p>지금 ${fmt(t)}°C, 평균 ${fmt(A)}°C<br>${Math.abs(d)<.25?"<b>평균과 같은 순간이에요!</b>":d<0?"아직 평균보다 낮아요.":"평균보다 높아요."} (같아지는 때는 약 ${fmt(CROSS,1)}시)</p>`; },
         r:`이것을 적분의 평균값 정리라고 해요. 평균은 곡선 위 어느 순간에서는 실제로 만나요.`,
         hud:S=>[["시각",fmt(S.ph,1)+"시"],["온도",fmt(T(S.ph))+"°C"],["평균",fmt(A)+"°C",1]],
         scene:S=>{ const g=graph(T,6,18,28,7,0,24,"시각(시)","온도(°C)",{tx:2,ty:6,n:61}); line2(g,[[6,A],[18,A]],"sun thick"); g.W.push([g.point(CROSS,0),g.point(CROSS,A)]);
           g.B.push(dot("cursor",g.point(S.ph,T(S.ph)),Math.abs(T(S.ph)-A)<.25?"sun":"bad")); g.L.push(g.lab("av",17.3,A,"평균",-26,"sun")); return g; }},
        {n:"평균의 한계",k:"직접 해보기",h:"평균이 같아도 하루가 달라요",legend:"세 날의 평균은 모두 14°C예요. 노랑 선이 평균이에요.",
         b:`<p>평균은 쌓인 양을 길이로 나눈 값이라 <b>언제, 얼마나 흔들렸는지</b>는 지워 버려요.</p>`,
         c:S=>{ const v=DAYS[S.dy][1]; return ctl(picks("하루","dy",DAYS.map(d=>d[0]),S.dy))+`<p>평균 ${fmt(mean(v),0)}°C로 같아도<br>최저 ${Math.min(...v)}°C, 최고 ${Math.max(...v)}°C예요.</p>`; },
         r:`그래서 평균 옆에 최저·최고나 흔들린 정도를 같이 적어요. 평균 하나만 보면 놓치는 일이 많아요.`,
         hud:S=>{ const v=DAYS[S.dy][1]; return [["하루",DAYS[S.dy][0]],["최저~최고",`${Math.min(...v)}~${Math.max(...v)}°C`],["평균",fmt(mean(v),0)+"°C",1]]; },
         scene:S=>{ const v=DAYS[S.dy][1], B=v.map((t,i)=>({id:"b"+i,x:-180+i*30+2,y:-30,z:0,w:26,d:60,h:t*6,tone:t>=14?"sun":"acc",grow:1,delay:i*20}));
           return {B,W:[path([[-190,36,84],[190,36,84]],"sun thick",1)],L:[tag("av",190,36,84,"평균 14","sun",-24),tag("d",0,40,0,DAYS[S.dy][0],"mute",26)],V:[[-200,-40,0],[200,60,190]]}; }}
      ]});
  })();

  /* ═══ DIFFEQ: 변하는 규칙으로 이야기 쓰기 ═══ */
  const diffeq=(()=>{
    const K=.3, euler=(dt,T=8)=>{ let y=1; return seq(Math.round(T/dt)+1,i=>{ const r=[i*dt,y]; y+=K*y*dt; return r; }); };
    const POP=memo(p0=>{ let p=p0; const o=[[0,p]]; for(let i=1;i<=320;i++){ p+=.5*p*(1-p/10)*.05; o.push([i*.05,p]); } return o; }), P0=[2,6,10,14];
    const cof=t=>20+70*Math.exp(-.1*t);
    const SC=["효모가 불어나요","물을 일정하게 채워요","뜨거운 물이 식어요"], RU=["y′ = ky","y′ = c","y′ = −k(y − 20)"];
    const EXPL=["크기가 클수록 더 빨리 불어나서 점점 가팔라져요.","일정한 양이 들어와서 일직선으로 올라가요.","차이가 줄수록 식는 속도도 느려져요."], SHAPE=["점점 가팔라져요","일직선으로 올라가요","처음엔 빨리, 나중엔 천천히 내려가요"];
    const RC=[t=>2*Math.exp(.25*t),t=>2+2*t,t=>20+70*Math.exp(-.3*t)], RH=[26,26,100];
    const DT=[2,1,.5,.25,.1], EXACT=Math.exp(2.4), y8=dt=>(1+K*dt)**(8/dt);
    const TK=memo(a=>{ let h=0; const o=[0]; for(let i=1;i<=600;i++){ h=Math.max(0,h+(a-Math.sqrt(h))*.05); if(i%10===0) o.push(h); } return o; });
    return mk({id:"diffeq",title:"변하는 규칙으로 이야기 쓰기",sub:"'지금 얼마나 빨리 변하나'만 알면 미래를 그릴 수 있어요.",legend:EX,key:"미분방정식 오일러 방향장 인구 냉각 시간 걸음",
      init:()=>({step:0,k1:0,y0:1,pp:0,ct:10,sc:0,ru:1,dt:1,ia:1,tt:10}),
      acts:{step:S=>{ S.k1=Math.min(8,S.k1+1); },reset:S=>{ S.k1=0; }},
      goals:[["규칙에서 미래 그리기",0],["방향 화살표 읽기",1],["커졌다 작아지는 인구",2],["식어 가는 커피",3],["이야기에 맞는 식 고르기",4],["걸음 크기와 오차",5],["컴퓨터가 시간을 쌓는 법",6]],
      steps:[
        {n:"한 걸음씩",k:"직접 해보기",h:"규칙대로 한 칸씩 걸어 봐요",legend:"규칙은 y′ = 0.3y예요. 한 걸음은 1시간이에요.",
         b:`<p>규칙은 <b>변하는 속도 = 지금 크기의 0.3배</b>예요. 크기 1에서 출발해 한 걸음마다 새 크기를 구해요.</p>`,
         c:S=>{ const p=euler(1)[S.k1], y=p[1]; return ctl(act("step","한 걸음 가기")+act("reset","처음으로",1))+`<p>${S.k1}걸음 뒤 크기 <b>${fmt(y)}</b><br>${S.k1<8?`다음 크기 = ${fmt(y)} + 0.3 × ${fmt(y)} = <b>${fmt(y*1.3)}</b>`:"여덟 걸음을 모두 갔어요."}</p>`; },
         hud:S=>{ const y=euler(1)[S.k1][1]; return [["걸음",S.k1],["크기",fmt(y)],["변하는 속도",fmt(K*y)+" /시간",1]]; },
         scene:S=>{ const P=euler(1).slice(0,S.k1+1), g=graph(null,0,8,44,24,0,9,"시간(시간)","크기",{ty:3}); line2(g,P,"bad thick"); P.forEach(([t,y],i)=>g.B.push(dot("e"+i,g.point(t,y),"sun",6)));
           const [t,y]=P.at(-1); if(S.k1<8) g.W.push(path([g.point(t,y),g.point(t+1,y+K*y)],"sun thick",1)); return g; }},
        {n:"방향 화살표",k:"직접 해보기",h:"점마다 가는 방향이 정해져 있어요",legend:"짧은 선은 그 점에서 가야 할 방향이에요. 선의 기울기가 변하는 속도예요.",
         b:`<p>규칙 y′ = 0.3y를 점마다 짧은 선으로 그린 것이 <b>방향 화살표</b>예요. 출발 크기를 정하고 선을 따라가 봐요.</p>`,
         c:S=>ctl(range("시작 크기","y0",S.y0,.5,2.5,.1,fmt(S.y0,1),"0.5","2.5"))+`<p>6시간 뒤 크기는 약 <b>${fmt(S.y0*Math.exp(1.8),1)}</b><br>같은 규칙에서 나온 곡선은 서로 겹치지 않아요.</p>`,
         hud:S=>[["시작 크기",fmt(S.y0,1)],["6시간 뒤",fmt(S.y0*Math.exp(1.8),1),1]],
         scene:S=>{ const g=graph(null,0,6,50,12,0,16,"시간","크기",{ty:4}); for(let t=0;t<=6;t++) for(let y=1;y<=15;y+=2){ const m=K*y; g.W.push(path([g.point(t-.2,y-m*.2),g.point(t+.2,y+m*.2)],"mute")); }
           plot(g,t=>S.y0*Math.exp(K*t),0,6,"acc thick",61); g.B.push(dot("st",g.point(0,S.y0),"sun",8)); return g; }},
        {n:"인구 변화",k:"직접 해보기",h:"커졌다 작아지는 인구",legend:EX,
         b:`<p>개체 수 P의 규칙은 <b>P′ = 0.5 × P × (1 − P/10)</b>이에요. 작을 때는 빨리 늘고, 10에 가까우면 거의 멈춰요.</p>`,
         c:S=>{ const p=P0[S.pp], o=POP(p); return ctl(picks("처음 개체 수","pp",P0.map(String),S.pp))+`<p>${p}에서 시작하면 16시간 뒤 <b>${fmt(o.at(-1)[1],1)}</b><br>${p<10?"10보다 작아서 늘어요.":p>10?"10보다 커서 줄어요.":"딱 10이라 변하지 않아요."}</p>`; },
         r:`10은 환경이 감당할 수 있는 수라고 볼 수 있어요. 이런 규칙을 로지스틱 모형이라고 해요.`,
         hud:S=>{ const o=POP(P0[S.pp]); return [["처음",P0[S.pp]],["8시간 뒤",fmt(o[160][1],1)],["16시간 뒤",fmt(o.at(-1)[1],1),1]]; },
         scene:S=>{ const o=POP(P0[S.pp]), g=graph(null,0,16,22,11,0,16,"시간","개체 수",{tx:4,ty:4}); g.W.push([g.point(0,10),g.point(16,10)]); line2(g,o.filter((_,i)=>i%2===0),"acc thick"); g.B.push(dot("st",g.point(0,P0[S.pp]),"sun",8)); g.L.push(g.lab("k",14.5,10,"10",-24)); return g; }},
        {n:"식는 커피",k:"직접 해보기",h:"차이가 클수록 빨리 식어요",legend:"방 온도 20°C, 처음 90°C인 예시예요.",
         b:`<p>커피는 방과의 온도 차이에 비례해서 식어요. 규칙은 <b>T′ = −0.1 × (T − 20)</b>이에요.</p>`,
         c:S=>{ const t=S.ct, T=cof(t); return ctl(range("시간","ct",t,0,40,1,t+"분","0분","40분"))+`<p>방과의 차 ${fmt(T-20,1)}°C × 0.1<br>지금 <b>${fmt(.1*(T-20),1)}°C/분</b>씩 식어요.</p>`; },
         r:`뉴턴의 냉각 법칙이에요. 뚜껑이나 바람이 달라지면 0.1이라는 숫자도 달라져요.`,
         hud:S=>[["시간",S.ct+"분"],["온도",fmt(cof(S.ct),1)+"°C",1],["식는 속도",fmt(.1*(cof(S.ct)-20),1)+"°C/분"]],
         scene:S=>{ const t=S.ct, T=cof(t), g=graph(cof,0,40,9,2,0,100,"시간(분)","온도(°C)",{tx:10,ty:20}), cup=hang("calc4Cup","cup",300,-380,{lv:.7,liq:"card",steam:T>50?1:0,handle:1});
           g.W.push([g.point(0,20),g.point(40,20)]); g.L.push(g.lab("rm",34,20,"방 20°C",28,"mute")); g.B.push(cup); g.L.push(above(cup,fmt(T,0)+"°C",{dy:-30,tone:"sun"})); return tangent(g,t,T,-.1*(T-20),4); }},
        {n:"식 고르기",k:"직접 해보기",h:"이야기에 맞는 규칙을 골라요",legend:"세 규칙에서 나온 곡선과 이야기가 맞는지 확인해요.",
         b:`<p>이야기를 읽고 맞는 <b>변하는 규칙</b>을 골라요. 곡선이 이야기와 같은 모양이면 맞는 거예요.</p>`,
         c:S=>{ const ok=S.sc===S.ru; return ctl(picks("이야기","sc",SC,S.sc)+picks("규칙","ru",RU,S.ru))+`<p>${ok?`<b>맞아요.</b> ${EXPL[S.sc]}`:`이 규칙의 곡선은 ${SHAPE[S.ru]}. 이야기는 ${SHAPE[S.sc]}.<br><b>맞지 않아요.</b>`}</p>`; },
         hud:S=>[["이야기",SC[S.sc]],["규칙",RU[S.ru]],["판정",S.sc===S.ru?"맞아요":"달라요",1]],
         scene:S=>{ const ok=S.sc===S.ru, hi=RH[S.ru], g=graph(null,0,10,34,190/hi,0,hi,"시간","값",{tx:2,ty:hi>50?20:5}); plot(g,RC[S.ru],0,10,ok?"acc thick":"bad thick",61); g.L.push(g.lab("cr",8,RC[S.ru](8),RU[S.ru],S.ru===2?-30:-26,ok?"ok":"bad")); if(S.ru===2) g.W.push([g.point(0,20),g.point(10,20)]); return g; }},
        {n:"걸음 크기",k:"직접 해보기",h:"큰 걸음은 곡선에서 멀어져요",legend:"빨강은 걸어서 구한 값, 파랑은 실제 곡선이에요.",
         b:`<p>같은 규칙도 한 걸음을 얼마나 크게 잡느냐에 따라 답이 달라요. 걸음이 클수록 곡선에서 멀어져요.</p>`,
         c:S=>{ const d=DT[S.dt], y=y8(d); return ctl(picks("걸음 크기","dt",DT.map(x=>x+"시간"),S.dt))+`<p>8시간 뒤 <b>${fmt(y)}</b>, 실제 ${fmt(EXACT)}<br>오차 ${fmt((EXACT-y)/EXACT*100,1)}%</p>`; },
         r:`걸음을 반으로 줄이면 오차도 대략 반으로 줄어요. 대신 계산해야 할 횟수는 두 배가 돼요.`,
         hud:S=>[["걸음",DT[S.dt]+"시간"],["8시간 뒤",fmt(y8(DT[S.dt]))],["실제",fmt(EXACT)],["오차",fmt((EXACT-y8(DT[S.dt]))/EXACT*100,1)+"%",1]],
         scene:S=>{ const g=graph(t=>Math.exp(K*t),0,8,44,16,0,12,"시간","크기",{ty:3,n:81}); line2(g,euler(DT[S.dt]),"bad thick"); return g; }},
        {n:"시간 쌓기",k:"직접 해보기",h:"컴퓨터는 짧은 걸음을 쌓아요",legend:"물통의 규칙을 만든 예시예요. 수위의 단위는 cm예요.",
         b:`<p>컴퓨터는 규칙을 아주 짧은 시간마다 <b>쌓아서</b> 미래를 계산해요. 물이 들어오고 새는 통의 규칙은 수위′ = 들어옴 − √수위예요.</p>`,
         c:S=>{ const a=S.ia+1, h=TK(a)[Math.round(S.tt*2)]; return ctl(picks("들어오는 물","ia",["1","2","3"].map(x=>x+" cm/초"),S.ia)+range("시간","tt",S.tt,0,30,.5,S.tt+"초","0초","30초"))+`<p>0.05초마다 수위에 (${a} − √수위) × 0.05를 더해요. ${fmt(S.tt*20,0)}번 쌓으면 <b>${fmt(h,2)} cm</b>예요.</p>`; },
         r:`날씨 예보 같은 큰 계산도 비슷하게 짧은 시간 걸음을 아주 많이 쌓아요. 걸음이 짧을수록 정확하지만 계산이 늘어요.`,
         hud:S=>{ const a=S.ia+1, h=TK(a)[Math.round(S.tt*2)]; return [["시간",S.tt+"초"],["수위",fmt(h,2)+" cm",1],["빠져나감",fmt(Math.sqrt(h),2)+" cm/초"],["변하는 속도",fmt(a-Math.sqrt(h),2)+" cm/초"]]; },
         scene:S=>{ const a=S.ia+1, h=TK(a)[Math.round(S.tt*2)], lv=Math.min(1,h/12), top=2+162*lv, r=3+a*2, cup=part("calc4Cup","tank",0,0,{w:100,d:100,h:170,lv,liq:"acc"});
           return {B:[cup,{id:"pipe",...CYL,x:-14,y:-14,z:205,w:28,d:28,h:40,tone:"dark"},{id:"stream",...CYL,x:-r,y:-r,z:top,w:2*r,d:2*r,h:Math.max(1,205-top),tone:"acc thin"},{id:"drain",...CYL,x:46,y:-8,z:4,w:16,d:16,h:12,tone:"dark"}],
             L:[tag("lv",0,0,170,"수위 "+fmt(h,1)+" cm","sun",-30),tag("in",0,0,245,`들어옴 ${a} cm/초`,"mute",-24),tag("out",54,0,10,"새는 물","mute",28)],V:[[0,0,270],[-80,-80,0],[80,80,0]]}; }}
      ]});
  })();

  return [anti,volume,average,diffeq];
})();
