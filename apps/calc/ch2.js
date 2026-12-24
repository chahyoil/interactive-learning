"use strict";
/* ═════════ 2장 미분 도구 상자 ═════════ */

/* 새 부품 세 개 (이름은 calc2로 시작) */
// 톱니바퀴: nt 톱니 수, ang 돌린 각도(도), ph 맞물리는 시작 각도(도)
ART.calc2Gear=(w,d,h,o)=>{ const n=o.nt||12, R=w/2, r0=R*.8, cx=w/2, cy=d/2, m=mat(o,"acc"), pit=2*Math.PI/n, a0=((o.ang||0)+(o.ph||0))*Math.PI/180;
  const ring=z=>{ const a=[]; for(let k=0;k<n;k++){ const c=a0+k*pit; for(const [da,r] of [[-.32,r0],[-.2,R],[.2,R],[.32,r0]]) a.push([cx+r*Math.cos(c+da*pit),cy+r*Math.sin(c+da*pit),z]); } return a; };
  let s=""; for(let i=0;i<4;i++) s+=pg(ring(i*h/4),i%2?m[1]:m[2]);
  s+=pg(ring(h),m[0])+disc(cx,cy,h,r0*.7,m[1],NOL)+disc(cx,cy,h,R*.16,m[2],NOL);
  return s+line([[cx,cy,h],[cx+Math.cos(a0)*r0*.8,cy+Math.sin(a0)*r0*.8,h]],"#fff",3); };
// 풍선: 크기는 h로 정해요
ART.calc2Balloon=(w,d,h,o)=>{ const m=mat(o,"bad"), [a,b]=P(w/2,d/2,h*.55), r=h*.42, q=v=>v.toFixed(1);
  return disc(w/2,d/2,0,r*.7,"rgba(20,30,50,.16)",NOL)+line([[w/2,d/2,0],[w/2,d/2,h*.14]],"#8c949f",1.6)
    +`<circle cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:${m[2]}"/><circle cx="${q(a-r*.05)}" cy="${q(b-r*.05)}" r="${q(r*.9)}" style="fill:${m[1]}"/><circle cx="${q(a-r*.3)}" cy="${q(b-r*.32)}" r="${q(r*.5)}" style="fill:${m[0]};opacity:.8"/><path d="M${q(a-4)} ${q(b+r+5)}L${q(a+4)} ${q(b+r+5)}L${q(a)} ${q(b+r-1)}Z" style="fill:${m[2]}"/>`; };
// 용수철: 길이는 w로 정해요
ART.calc2Spring=(w,d,h,o)=>{ const n=o.nc||9, y=d/2, z=h*.5, a=[[0,y,z]]; for(let i=0;i<=2*n;i++) a.push([w*.08+w*.84*i/(2*n),y,z+(i%2?-1:1)*h*.32*(i===0||i===2*n?0:1)]); a.push([w,y,z]);
  return line(a,"var(--outline)",5.4)+line(a,"#c8d3df",3); };
SIZE.calc2Gear=[100,100,14]; SIZE.calc2Balloon=[70,70,90]; SIZE.calc2Spring=[160,30,40];

const PRODUCTR=(()=>{
  /* 그래프 도우미 (2장 레슨들이 함께 써요): 가로축이 화면에서 수평이 되도록 높이를 보정해요 */
  const pt=(x,z)=>[x,0,400+z+x/2], path=(p,tone="solid")=>({p,tone,over:0});
  const dotB=(id,[x,y,z],tone="sun",r=9)=>({id,...WHEEL,x:x-r,y:y-4,z:z-r,w:2*r,d:4,h:2*r,tone});
  const fx=(v,n=2)=>(+v.toFixed(n)||0).toLocaleString("ko-KR",{maximumFractionDigits:n}).replace("-","−");
  const graph=({a,b,lo,hi,u,v,ox=0,oz=0,tk=1})=>{
    const X=x=>(x-(a+b)/2)*u+ox, pnt=(x,y)=>pt(X(x),oz+v*y), ax=a<=0&&b>=0?0:a;
    const g={W:[path([pnt(a,0),pnt(b,0)]),path([pnt(ax,lo),pnt(ax,hi)])],B:[],L:[],V:[pnt(a,lo),pnt(b,hi)],pnt,X};
    for(let i=Math.ceil(a/tk-1e-9);i*tk<=b+1e-9;i++){ const x=i*tk; g.W.push(path([pt(X(x),oz-5),pt(X(x),oz+5)])); }
    g.cur=(f,tone="acc thick",from=a,to=b,n=90)=>{ if(to>from) g.W.push(path(seq(n+1,i=>{ const x=from+(to-from)*i/n; return pnt(x,f(x)); }),tone)); return g; };
    g.par=(fx_,fy_,t0,t1,tone="acc thick",n=120)=>{ g.W.push(path(seq(n+1,i=>{ const t=t0+(t1-t0)*i/n; return pnt(fx_(t),fy_(t)); }),tone)); return g; };
    g.tan=(x,y,m,r,tone="sun thick")=>{ g.W.push(path([pnt(x-r,y-m*r),pnt(x+r,y+m*r)],tone)); return g; };
    g.dir=(x,y,dx,dy,r,tone="sun thick")=>{ g.W.push(path([pnt(x-dx*r,y-dy*r),pnt(x+dx*r,y+dy*r)],tone)); return g; };
    g.seg=(x1,y1,x2,y2,tone="mute")=>{ g.W.push(path([pnt(x1,y1),pnt(x2,y2)],tone)); return g; };
    g.arrow=(x1,y1,x2,y2,tone="sun thick")=>{ g.W.push({...path([pnt(x1,y1),pnt(x2,y2)],tone),arrow:1}); return g; };
    g.dot=(id,x,y,tone="sun",r=9)=>{ g.B.push(dotB(id,pnt(x,y),tone,r)); return g; };
    g.lab=(id,x,y,text,dy=0,tone="mute")=>{ g.L.push({id,x:X(x),y:0,z:pnt(x,y)[2],text,dy,tone}); return g; };
    g.out=()=>({B:g.B,W:g.W,L:g.L,V:g.V});
    return g;
  };
  // 함수의 값 범위를 보고 세로 눈금을 정해요
  const span=(f,a,b,h=150)=>{ const ys=seq(61,i=>f(a+(b-a)*i/60)), lo=Math.min(0,...ys), hi=Math.max(0,...ys); return {lo,hi,v:h/Math.max(1e-6,hi-lo)}; };
  const dnum=(f,x,h=1e-5)=>(f(x+h)-f(x-h))/(2*h);
  const kit={pt,path,dotB,fx,graph,span,dnum};

  const F=t=>3+t, G=t=>2+t/2, AR=t=>F(t)*G(t), SC=30, X0=-120, Y0=-70, DT=[1,.5,.1,.01];
  const EXS=[{t:"x²·(x+1)",f:x=>x*x,fp:x=>2*x,g:x=>x+1,gp:()=>1,ft:"x²",gt:"x+1"},
    {t:"(2x+1)(x−3)",f:x=>2*x+1,fp:()=>2,g:x=>x-3,gp:()=>1,ft:"2x+1",gt:"x−3"},
    {t:"x·(5−x)",f:x=>x,fp:()=>1,g:x=>5-x,gp:()=>-1,ft:"x",gt:"5−x"}];
  const PX=x=>x*x*(x+1);
  // 늘어난 조각들 (가로 5 m, 세로 3 m에서 dt초 뒤). 얇은 띠는 보이도록 조금 부풀려요.
  const pieces=dt=>{ const w=5*SC, h=3*SC, a=Math.max(dt*SC,4), b=Math.max(dt*.5*SC,4);
    return {w,h,a,b,B:[{id:"r",x:X0,y:Y0,z:0,w,d:h,h:10,tone:"acc"},{id:"s1",x:X0+w,y:Y0,z:0,w:a,d:h,h:10,tone:"sun"},{id:"s2",x:X0,y:Y0+h,z:0,w,d:b,h:10,tone:"sun"},{id:"s3",x:X0+w,y:Y0+h,z:0,w:a,d:b,h:10,tone:"bad"}]}; };
  const steps=[
    {n:"넓이",k:"직접 해보기",h:"가로와 세로가 함께 자라요",
     b:`<p>가로와 세로가 둘 다 자라는 땅이 있어요. 넓이는 <b>가로 × 세로</b>예요. 둘이 함께 변하면 넓이는 얼마나 빨리 변할까요?</p>`,
     c:S=>ctl(range("지난 시간","t",S.t,0,4,.1,fx(S.t,1)+"초","0초","4초"))+`<p>가로는 1초에 1 m, 세로는 1초에 0.5 m씩 늘어요. ${fx(S.t,1)}초 뒤 넓이는 <b>${fx(AR(S.t),1)} m²</b>예요.</p>`,
     r:`곱하기는 변화가 둘 겹쳐요. 하나만 변하는 식보다 계산이 까다로운 까닭이에요.`,
     hud:S=>[["가로",fx(F(S.t),1)+" m",0],["세로",fx(G(S.t),2)+" m",0],["넓이",fx(AR(S.t),1)+" m²",1]],
     scene:S=>{ const f=F(S.t), g=G(S.t); return {B:[{id:"r",x:X0,y:Y0,z:0,w:f*SC,d:g*SC,h:10,tone:"acc"}],
       L:[{id:"lf",x:X0+f*SC/2,y:Y0+g*SC+22,z:0,dy:14,text:`가로 ${fx(f,1)} m`,tone:"sun"},{id:"lg",x:X0+f*SC+24,y:Y0+g*SC/2,z:0,dy:14,text:`세로 ${fx(g,2)} m`,tone:"sun"},{id:"la",x:X0+f*SC/2,y:Y0+g*SC/2,z:10,dy:-6,text:`넓이 ${fx(AR(S.t),1)} m²`}],V:[[X0+7*SC+60,Y0+4*SC+40,0],[X0-30,Y0-30,30]]}; }},
    {n:"조각",k:"직접 해보기",h:"늘어난 넓이를 조각으로 나눠요",legend:"아주 얇은 띠는 보이도록 조금 부풀려 그렸어요.",
     b:`<p>2초일 때 가로 5 m, 세로 3 m예요. 시간이 조금 지나면 오른쪽 띠, 아래쪽 띠, 작은 모서리가 새로 생겨요.</p>`,
     c:S=>{ const d=S.d, s1=3*d, s2=2.5*d, co=.5*d*d, share=co/(s1+s2+co); return ctl(range("더 지난 시간","d",d,.1,2,.1,fx(d,1)+"초","0.1초","2초"))+`<p>세로 띠 ${fx(s1)}, 가로 띠 ${fx(s2)}, 모서리 ${fx(co,3)}예요. 모서리는 늘어난 넓이의 <b>${fx(share*100,1)}%</b>뿐이에요.</p>`; },
     r:`모서리는 시간의 제곱에 비례해요. 시간이 짧아질수록 두 띠보다 훨씬 빨리 사라져요.`,
     hud:S=>[["늘어난 넓이",fx(5.5*S.d+.5*S.d*S.d,3)+" m²",1],["모서리",fx(.5*S.d*S.d,3)+" m²",0]],
     scene:S=>{ const p=pieces(S.d), d=S.d; return {B:p.B,L:[{id:"l1",x:X0+p.w+p.a/2,y:Y0-16,z:10,dy:-14,text:`세로 띠 ${fx(3*d)}`,tone:"sun"},{id:"l2",x:X0+p.w/2,y:Y0+p.h+p.b+16,z:0,dy:12,text:`가로 띠 ${fx(2.5*d)}`,tone:"sun"},{id:"l3",x:X0+p.w+p.a+40,y:Y0+p.h+p.b+30,z:0,dy:12,text:`모서리 ${fx(.5*d*d,3)}`,tone:"bad"}],V:[[X0+7*SC,Y0+5*SC,0],[X0-30,Y0-50,40]]}; }},
    {n:"법칙",k:"직접 해보기",h:"띠만 남기면 곱의 법칙이에요",legend:"아주 얇은 띠는 보이도록 조금 부풀려 그렸어요.",
     b:`<p>늘어난 넓이를 지난 시간으로 나눠 봐요. 시간을 줄일수록 모서리가 사라지고 두 띠만 남아요.</p>`,
     c:S=>{ const d=DT[S.j], dA=AR(2+d)-AR(2); return ctl(picks("지난 시간","j",["1초","0.5초","0.1초","0.01초"],S.j))+`<p>${fx(dA,4)} ÷ ${d} = <b>${fx(dA/d,3)}</b> m²/초예요. 줄일수록 <b>5.5</b>에 가까워져요.</p><p>5.5 = 1×3 + 5×0.5 → <b>가로′×세로 + 가로×세로′</b></p>`; },
     r:`식으로는 (f·g)′ = f′·g + f·g′예요. 한쪽씩만 변한다고 보고 더하면 돼요.`,
     hud:S=>{ const d=DT[S.j]; return [["늘어난 넓이 ÷ 시간",fx((AR(2+d)-AR(2))/d,3),0],["곱의 법칙","5.5",1]]; },
     scene:S=>{ const p=pieces(DT[S.j]); return {B:p.B,L:[{id:"l1",x:X0+p.w+p.a/2,y:Y0-16,z:10,dy:-14,text:"가로′ × 세로",tone:"sun"},{id:"l2",x:X0+p.w/2,y:Y0+p.h+p.b+16,z:0,dy:12,text:"가로 × 세로′",tone:"sun"},{id:"l3",x:X0+p.w+p.a+40,y:Y0+p.h+p.b+30,z:0,dy:12,text:S.j>1?"거의 없어요":"모서리",tone:"bad"}],V:[[X0+7*SC,Y0+5*SC,0],[X0-30,Y0-50,40]]}; }},
    {n:"적용",k:"직접 해보기",h:"식을 둘로 나눠 법칙에 넣어요",
     b:`<p>곱해진 식을 f와 g로 나눠 각각 미분한 뒤 법칙에 넣어요. 노란 접선과 같은지 확인해 봐요.</p>`,
     c:S=>{ const e=EXS[S.e], x=S.x, m=e.fp(x)*e.g(x)+e.f(x)*e.gp(x); return ctl(picks("곱해진 식","e",EXS.map(v=>v.t),S.e)+GAP+range("점 x","x",x,0,3,.5,"x = "+fx(x,1),"0","3"))+`<p>f = ${e.ft}, g = ${e.gt}<br>f′g + fg′ = ${fx(e.fp(x))}×${fx(e.g(x))} + ${fx(e.f(x))}×${fx(e.gp(x))} = <b>${fx(m)}</b></p>`; },
     r:`묶인 식을 먼저 풀어서 미분해도 같은 값이에요. 법칙은 묶인 채로 바로 미분하게 해 줘요.`,
     hud:S=>{ const e=EXS[S.e], x=S.x, m=e.fp(x)*e.g(x)+e.f(x)*e.gp(x); return [["법칙으로",fx(m),1],["직접 잰 기울기",fx(dnum(t=>e.f(t)*e.g(t),x)),0]]; },
     scene:S=>{ const e=EXS[S.e], f=t=>e.f(t)*e.g(t), x=S.x, m=e.fp(x)*e.g(x)+e.f(x)*e.gp(x), c=span(f,0,3.5), g=graph({a:0,b:3.5,lo:c.lo,hi:c.hi,u:70,v:c.v});
       g.cur(f).tan(x,f(x),m,Math.min(.6,10/Math.max(1,Math.abs(m)))).dot("d",x,f(x)).lab("nm",3.4,f(3.4),e.t,30,"mute").lab("sl",x,f(x),`기울기 ${fx(m,1)}`,-30,"sun"); return g.out(); }},
    {n:"나눗셈",k:"직접 해보기",h:"나누기도 곱하기로 풀어요",
     b:`<p>넓이 f를 가로 g로 나누면 세로 q예요. f = q·g로 쓰고 곱의 법칙을 쓰면 q′이 나와요.</p>`,
     c:S=>{ const f=3+S.q, g=1+S.q, q=f/g, qp=(1*g-f*1)/(g*g); return ctl(range("지난 시간","q",S.q,0,4,.1,fx(S.q,1)+"초","0초","4초"))+`<p>f = ${fx(f,1)}, g = ${fx(g,1)} → 세로 q = <b>${fx(q)}</b></p><p>q′ = (f′g − fg′) ÷ g² = (${fx(g,1)} − ${fx(f,1)}) ÷ ${fx(g*g)} = <b>${fx(qp,3)}</b></p>`; },
     r:`분모가 늘면 몫은 줄어요. 그래서 나눗셈 꼴의 미분에는 빼기가 자주 나와요.`,
     hud:S=>{ const f=3+S.q, g=1+S.q; return [["세로 q",fx(f/g),0],["q′ 법칙",fx(-2/(g*g),3),1],["직접 잰 값",fx(dnum(t=>(3+t)/(1+t),S.q),3),0]]; },
     scene:S=>{ const f=3+S.q, g=1+S.q, q=f/g, K2=34; return {B:[{id:"r",x:X0,y:Y0,z:0,w:g*K2,d:q*K2,h:10,tone:"acc"}],L:[{id:"lf",x:X0+g*K2/2,y:Y0+q*K2+22,z:0,dy:14,text:`가로 g ${fx(g,1)}`,tone:"sun"},{id:"lg",x:X0+g*K2+24,y:Y0+q*K2/2,z:0,dy:14,text:`세로 q ${fx(q)}`,tone:"sun"},{id:"la",x:X0+g*K2/2,y:Y0+q*K2/2,z:10,dy:-6,text:`넓이 f ${fx(f,1)}`}],V:[[X0+5*K2+70,Y0+3*K2+50,0],[X0-30,Y0-30,30]]}; }},
    {n:"틀린 직감",k:"직접 해보기",h:"미분의 곱은 답이 아니에요",
     b:`<p>‘곱의 미분은 미분끼리 곱하면 되겠지’ 하고 생각하기 쉬워요. 숫자로 부딪혀 볼까요?</p>`,
     c:S=>{ const t=S.w, tr=3.5+t; return ctl(range("지난 시간","w",t,0,4,.1,fx(t,1)+"초","0초","4초"))+`<p>실제로 넓이는 초당 <b>${fx(tr,2)} m²</b>씩 늘어요. 가로′ × 세로′는 0.5뿐이라 <b>맞지 않아요</b>.</p>`; },
     r:`단위로도 알 수 있어요. 1 m/s × 0.5 m/s는 m²/s²이라서 m²/s인 넓이의 변화와 달라요.`,
     hud:S=>[["곱의 법칙",fx(3.5+S.w),1],["직접 잰 값",fx(dnum(AR,S.w)),0],["가로′ × 세로′","0.5",0]],
     scene:S=>{ const t=3.5+S.w, K2=18, bs=[["곱의 법칙",t,"acc"],["가로′×세로′",.5,"bad"],["직접 잰 값",dnum(AR,S.w),"sun"]].map(([nm,v,m],i)=>({...part("bar","b"+i,-160+i*160,0,{h:Math.max(4,v*K2),m,grow:1,delay:i*40}),nm,v})); return {B:bs,L:bs.map((b,i)=>(i===1?under:above)(b,`${b.nm} ${fx(b.v,2)}`,{tone:["","bad",""][i]})),V:[[-160,0,170],[160,0,0]]}; }},
    {n:"검산",k:"직접 해보기",h:"숫자 하나로 확인해요",legend:SIM,
     b:`<p>식이 맞는지 모를 때는 숫자를 하나 넣어 봐요. x²(x+1)을 x=2에서 미분하면 <b>16</b>이어야 해요.</p>`,
     c:S=>{ const h=[1,.5,.1,.01,.001][S.hh], v=(PX(2+h)-PX(2))/h; return ctl(picks("두 점 사이 간격","hh",["1","0.5","0.1","0.01","0.001"],S.hh))+`<p>(P(${fx(2+h,3)}) − 12) ÷ ${h} = <b>${fx(v,3)}</b></p><p>${h<=.01?"16에 거의 같아요. 법칙이 맞아요.":"아직 16에서 떨어져 있어요. 간격을 줄여 보세요."}</p>`; },
     r:`답을 얻은 뒤 가까운 숫자 몇 개로 확인하는 습관이 계산 실수를 막아 줘요.`,
     hud:S=>{ const h=[1,.5,.1,.01,.001][S.hh]; return [["간격 h",String(h),0],["기울기",fx((PX(2+h)-PX(2))/h,3),1],["법칙","16",0]]; },
     scene:S=>{ const h=[1,.5,.1,.01,.001][S.hh], m=(PX(2+h)-PX(2))/h, g=graph({a:0,b:3.2,lo:0,hi:42,u:70,v:3.4});
       g.cur(PX).tan(2,12,16,.7).seg(1.2,12-m*.8,3.2,12+m*1.2,"bad").dot("d",2,12).dot("e",2+h,PX(2+h),"bad",6).lab("a",2,12,"x = 2",34,"sun").lab("b",2.9,PX(2.9),"x²(x+1)",-26,"mute"); return g.out(); }}
  ];
  return {id:"productrule",title:"곱한 것의 변화",sub:"가로와 세로가 함께 자라면 넓이는 어떻게 변할까요?",legend:EX,key:"곱의 법칙 곱의 미분 몫의 법칙 나눗셈 직사각형 넓이",kit,
    init:()=>({step:0,t:2,d:1,j:0,e:0,x:2,q:1,w:2,hh:0}), enter:S=>{},
    goals:[["넓이가 변하는 모습",0],["두 조각의 합",1],["곱의 법칙 만들기",2],["식에 적용하기",3],["나눗셈 꼴",4],["틀린 직감 바로잡기",5],["숫자로 검산하기",6]],
    hud:S=>steps[S.step].hud(S), steps};
})();

const CHAINR=(()=>{
  const {fx,graph,span,dnum,pt,path}=PRODUCTR.kit;
  const GA=[12,6,4];
  // 톱니바퀴를 가로로 늘어놓아요. 톱니 수 ts, 돌린 각도 an
  const gears=(ts,an,ms)=>{ const r=ts.map(n=>n*4), tot=2*r.reduce((a,b)=>a+b,0); let c=-tot/2; const B=[];
    ts.forEach((n,i)=>{ c+=r[i]; B.push(part("calc2Gear","g"+i,c,0,{w:2*r[i],d:2*r[i],h:16,nt:n,ang:an[i],ph:i%2?180/n:0,m:ms[i]})); c+=r[i]; }); return B; };
  const EXP=[{t:"(3x+1)²",inn:"3x+1",out:"u²",o:["제곱하기","3x+1","x"],ans:1},{t:"(x²+1)³",inn:"x²+1",out:"u³",o:["x²+1","세제곱하기","x"],ans:0},
    {t:"1/(x+2)",inn:"x+2",out:"1/u",o:["1/u","x","x+2"],ans:2},{t:"√(2x+1)",inn:"2x+1",out:"√u",o:["√ 씌우기","x","2x+1"],ans:2}];
  const CF=[{t:"(2x−1)⁴",f:x=>(2*x-1)**4,d:x=>8*(2*x-1)**3,inn:"2x−1",rule:"4(2x−1)³ × 2"},{t:"1/(x+1)",f:x=>1/(x+1),d:x=>-1/(x+1)**2,inn:"x+1",rule:"−1/(x+1)² × 1"},
    {t:"√(3x+1)",f:x=>Math.sqrt(3*x+1),d:x=>1.5/Math.sqrt(3*x+1),inn:"3x+1",rule:"1/(2√(3x+1)) × 3"},{t:"(x²+1)³",f:x=>(x*x+1)**3,d:x=>6*x*(x*x+1)**2,inn:"x²+1",rule:"3(x²+1)² × 2x"}];
  const Y3=x=>(1+4*x*x)**3, BV=r=>2*Math.PI*r*r;
  const steps=[
    {n:"톱니바퀴",k:"직접 해보기",h:"톱니가 적은 쪽이 더 빨리 돌아요",
     b:`<p>큰 톱니바퀴 A가 돌면 맞물린 B도 돌아요. B의 톱니가 적을수록 B는 더 빨리 돌아요. 이 배율이 <b>변화율</b>이에요.</p>`,
     c:S=>{ const r=12/GA[S.gb]; return ctl(picks("B의 톱니","gb",GA.map(v=>v+"칸"),S.gb)+GAP+range("A를 돌린 바퀴 수","ta",S.ta,0,3,.05,fx(S.ta,2)+"바퀴","0","3바퀴"))+`<p>A가 ${fx(S.ta,2)}바퀴 돌면 B는 <b>${fx(S.ta*r,2)}바퀴</b> 돌아요. A 한 바퀴에 B는 ${fx(r,0)}바퀴예요.</p>`; },
     r:`맞물린 톱니는 같은 길이만큼 움직여요. 그래서 톱니 수의 비가 곧 도는 횟수의 비예요.`,
     hud:S=>[["A가 돈 바퀴",fx(S.ta,2),0],["B가 돈 바퀴",fx(S.ta*12/GA[S.gb],2),1],["B ÷ A",fx(12/GA[S.gb],0)+"배",0]],
     scene:S=>{ const r=12/GA[S.gb], B=gears([12,GA[S.gb]],[S.ta*360,-S.ta*360*r],["acc","sun"]); return {B,L:[under(B[0],"A (12칸)"),under(B[1],`B (${GA[S.gb]}칸)`,{dy:under(B[0],"").dy+38}),above(B[1],`${fx(S.ta*r,2)}바퀴`,{tone:"sun"})],V:[[-120,-100,20],[120,100,20]]}; }},
    {n:"안과 밖",k:"직접 해보기",h:"먼저 일하는 쪽이 안쪽이에요",
     b:`<p>식 안에 식이 들어 있어요. x가 <b>먼저</b> 들어가는 쪽이 안쪽, 그 결과를 받아 다시 계산하는 쪽이 바깥이에요.</p>`,
     c:S=>{ const e=EXP[S.ex2], g=S.gs; return ctl(picks("식","ex2",EXP.map(v=>v.t),S.ex2)+GAP+picks(`${e.t}에서 안쪽은?`,"gs",e.o,g))+`<p>${g<0?"x를 먼저 받는 쪽을 골라 보세요.":g===e.ans?`<b>맞아요.</b> ${e.inn}을 u라 하면 바깥은 ${e.out}예요.`:"아니에요. x가 가장 먼저 들어가는 쪽을 찾아보세요."}</p>`; },
     r:`안쪽을 u로 바꿔 놓으면 겹친 식이 단순한 식 두 개로 풀려요.`,
     hud:S=>[["식",EXP[S.ex2].t,0],["안쪽",S.gs===EXP[S.ex2].ans?EXP[S.ex2].inn:"?",1]],
     scene:S=>{ const e=EXP[S.ex2], ok=S.gs===e.ans, a=part("pack","x",-300,0,{text:"x",fs:20,m:"card"}), i=part("chip","in",-120,0,{text:e.inn,fs:19,m:ok?"green":"sun"}), o=part("chip","out",70,0,{text:e.out,fs:22,m:"acc"}), y=part("pack","y",250,0,{text:"y",fs:20,m:"card"});
       return {B:[a,i,o,y],L:[under(a,"넣는 수"),above(i,ok?"안쪽 (먼저)":"안쪽일까요?",{tone:ok?"ok":"mute"}),above(o,"바깥 (나중)",{tone:"mute"}),under(y,"결과")],W:[{...link(a,i),flow:go2(1.3,"sun",2)},{...link(i,o),flow:go2(1.3,"sun",2)},{...link(o,y),flow:go2(1.3,"sun",2)}]}; }},
    {n:"연쇄 법칙",k:"직접 해보기",h:"안쪽의 변화 × 바깥의 변화",
     b:`<p>y = (3x+1)²에서 안쪽 u = 3x+1이에요. x가 1 늘면 u는 3 늘고, u가 1 늘면 y는 2u만큼 늘어요. 둘을 <b>곱해요</b>.</p>`,
     c:S=>{ const u=3*S.cx+1; return ctl(range("점 x","cx",S.cx,-1,1.5,.1,"x = "+fx(S.cx,1),"−1","1.5"))+`<p>안쪽 변화 3 × 바깥 변화 ${fx(2*u)} = <b>${fx(6*u)}</b></p>`; },
     r:`그래서 dy/dx = dy/du × du/dx라고 써요. 분수처럼 약분되는 모양이라 기억하기 좋아요.`,
     hud:S=>{ const u=3*S.cx+1; return [["u = 3x+1",fx(u),0],["dy/du = 2u",fx(2*u),0],["dy/dx",fx(6*u),1]]; },
     scene:S=>{ const f=x=>(3*x+1)**2, u=3*S.cx+1, g=graph({a:-1,b:1.5,lo:0,hi:30,u:80,v:5}); g.cur(f).tan(S.cx,f(S.cx),6*u,Math.min(.35,6/Math.max(1,Math.abs(6*u)))).dot("d",S.cx,f(S.cx)).lab("nm",1.3,f(1.3),"(3x+1)²",-28,"mute").lab("sl",S.cx,f(S.cx),`기울기 ${fx(6*u,1)}`,-32,"sun"); return g.out(); }},
    {n:"세 겹",k:"직접 해보기",h:"세 겹이어도 곱을 이어 가요",
     b:`<p>y = (1 + (2x)²)³은 세 겹이에요. v = 2x, u = 1 + v², y = u³. 바깥에서 안쪽으로 한 겹씩 벗기며 곱해요.</p>`,
     c:S=>{ const x=S.c3, v=2*x, u=1+v*v, r=[2,2*v,3*u*u]; return ctl(range("점 x","c3",x,0,1.5,.25,"x = "+fx(x,2),"0","1.5"))+`<p>안쪽부터 ${fx(r[0])} × ${fx(r[1])} × ${fx(r[2])} = <b>${fx(r[0]*r[1]*r[2])}</b></p>`; },
     r:`겹이 늘어도 곱할 것만 늘어요. 직접 풀어 써서 미분하는 것보다 훨씬 짧아요.`,
     hud:S=>{ const x=S.c3, v=2*x, u=1+v*v; return [["y",fx(u**3),0],["법칙으로",fx(2*2*v*3*u*u),1],["직접 잰 값",fx(dnum(Y3,x),1),0]]; },
     scene:S=>{ const x=S.c3, v=2*x, u=1+v*v, r=[2,2*v,3*u*u], nd=[["x",x],["v",v],["u",u],["y",u**3]].map(([t,val],i)=>part("chip","n"+i,-270+i*180,0,{text:t,fs:26,m:["card","sun","acc","green"][i]}));
       return {B:nd,L:[...nd.map((b,i)=>above(b,fx(i===3?u**3:[x,v,u][i],i===3?0:2),{tone:"sun"})),...[0,1,2].map(i=>({id:"rt"+i,x:(nd[i].x+nd[i+1].x)/2+46,y:nd[i].y+46,z:0,dy:34,text:`× ${fx(r[i])}`,tone:"mute"}))],W:[0,1,2].map(i=>({...link(nd[i],nd[i+1]),flow:go2(1.4,"sun",2)})),V:[[-310,-60,60],[310,60,0]]}; }},
    {n:"안쪽 찾기",k:"직접 해보기",h:"흔한 식에서 안쪽부터 찾아요",
     b:`<p>식을 고르고 점을 옮겨 봐요. 먼저 안쪽을 찾고, 바깥의 도함수에 안쪽의 도함수를 곱하면 돼요.</p>`,
     c:S=>{ const e=CF[S.cf], x=S.cx2; return ctl(picks("식","cf",CF.map(v=>v.t),S.cf)+GAP+range("점 x","cx2",x,0,2,.1,"x = "+fx(x,1),"0","2"))+`<p>안쪽은 <b>${e.inn}</b>이에요. 도함수는 ${e.rule}이고, 값은 <b>${fx(e.d(x),2)}</b>예요.</p>`; },
     r:`1/u와 √u도 같은 방식이에요. 바깥의 미분 규칙만 바뀌고 ‘안쪽을 곱한다’는 건 그대로예요.`,
     hud:S=>{ const e=CF[S.cf]; return [["안쪽",e.inn,0],["법칙으로",fx(e.d(S.cx2),2),1],["직접 잰 값",fx(dnum(e.f,S.cx2),2),0]]; },
     scene:S=>{ const e=CF[S.cf], x=S.cx2, c=span(e.f,0,2), g=graph({a:0,b:2,lo:c.lo,hi:c.hi,u:110,v:c.v}); g.cur(e.f).tan(x,e.f(x),e.d(x),Math.min(.18,12/Math.max(1,Math.abs(e.d(x))))).dot("d",x,e.f(x)).lab("nm",1,c.hi,e.t,-22,"mute").lab("sl",x,e.f(x),`기울기 ${fx(e.d(x),1)}`,34,"sun"); return g.out(); }},
    {n:"풍선",k:"직접 해보기",h:"반지름이 변하면 부피는요?",legend:EX,
     b:`<p>풍선 반지름이 1초에 0.5 cm씩 커져요. 부피 V = 4/3·πr³이고 r이 시간에 따라 변하니, 여기서도 <b>겹친 변화</b>예요.</p>`,
     c:S=>{ const r=2+S.bt/2; return ctl(range("불기 시작한 뒤","bt",S.bt,0,8,.5,fx(S.bt,1)+"초","0초","8초"))+`<p>반지름 ${fx(r,1)} cm. dV/dt = 4πr² × 0.5 = 4π × ${fx(r*r)} × 0.5 = <b>${fx(BV(r),1)} cm³/초</b></p>`; },
     r:`dV/dr = 4πr²은 풍선의 겉넓이예요. 같은 속도로 불어도 클수록 부피가 더 빨리 늘어요.`,
     hud:S=>{ const r=2+S.bt/2; return [["반지름",fx(r,1)+" cm",0],["부피",fx(4/3*Math.PI*r**3,0)+" cm³",0],["부피가 느는 속도",fx(BV(r),1)+" cm³/초",1]]; },
     scene:S=>{ const r=2+S.bt/2, hh=r*31, b=part("calc2Balloon","bl",-130,0,{w:r*20,d:r*20,h:hh,m:"bad"}), bar=part("bar","vb",150,0,{h:Math.max(6,BV(r)*.72),m:"sun",grow:1}); return {B:[b,bar],L:[under(b,`반지름 ${fx(r,1)} cm`),above(bar,`${fx(BV(r),1)} cm³/초`,{tone:"sun"})],V:[[-130,0,210],[150,0,0]]}; }},
    {n:"확인",k:"직접 해보기",h:"숫자로 맞는지 확인해요",legend:SIM,
     b:`<p>y = (3x+1)²을 x=1에서 미분하면 24예요. 가까운 두 점의 기울기가 24로 다가가는지 확인해요.</p>`,
     c:S=>{ const h=[.1,.01,.001][S.ch], f=x=>(3*x+1)**2, v=(f(1+h)-16)/h; return ctl(picks("간격 h","ch",["0.1","0.01","0.001"],S.ch))+`<p>(${fx(f(1+h),4)} − 16) ÷ ${h} = <b>${fx(v,3)}</b>. 안쪽의 3을 곱하지 않으면 8이라서 맞지 않아요.</p>`; },
     r:`연쇄 법칙에서 가장 흔한 실수는 안쪽의 도함수를 빼먹는 것이에요. 숫자 하나로 바로 드러나요.`,
     hud:S=>{ const h=[.1,.01,.001][S.ch]; return [["잰 기울기",fx(((3+3*h+1)**2-16)/h,3),1],["법칙","24",0],["안쪽 빠뜨림","8",0]]; },
     scene:S=>{ const h=[.1,.01,.001][S.ch], v=(((3*(1+h)+1)**2)-16)/h, bs=[["법칙",24,"acc"],["직접 잰 값",v,"sun"],["빠뜨림",8,"bad"]].map(([nm,val,m],i)=>({...part("bar","c"+i,-160+i*160,0,{h:Math.max(4,val*6),m,grow:1,delay:i*40}),nm,val})); return {B:bs,L:bs.map((b,i)=>above(b,`${b.nm} ${fx(b.val,2)}`,{tone:["","","bad"][i]})),V:[[-160,0,170],[160,0,0]]}; }}
  ];
  return {id:"chainrule",title:"겹친 변화",sub:"바퀴가 바퀴를 돌리면, 변하는 빠르기도 곱해져요.",legend:SIM,key:"연쇄 법칙 합성함수 톱니바퀴 안쪽 바깥쪽 풍선",
    init:()=>({step:0,gb:1,ta:1,ex2:0,gs:-1,cx:1,c3:1,cf:0,cx2:1,bt:2,ch:0}), enter:S=>{ S.gs=-1; },
    goals:[["톱니바퀴 배율",0],["안쪽과 바깥 구별",1],["연쇄 법칙 계산",2],["세 겹까지",3],["안쪽 찾기 연습",4],["풍선 부피",5],["숫자로 확인",6]],
    hud:S=>steps[S.step].hud(S), steps};
})();

const EXPO=(()=>{
  const {fx,graph,dnum}=PRODUCTR.kit;
  const NS=[1,2,10,100,1000,1000000], E=Math.E, LK=Math.LN2/6, N7=t=>100*2**(-t/6), BS=[2,E,3];
  const steps=[
    {n:"두 배",k:"직접 해보기",h:"두 배씩 늘어나는 세균",
     b:`<p>세균이 한 번에 두 배로 늘어나요. 몇 번 늘었는지 정해 보세요. 이렇게 곱해 가며 느는 것을 <b>지수적 증가</b>라고 해요.</p>`,
     c:S=>{ const n=S.n2; return ctl(range("두 배가 된 횟수","n2",n,0,6,1,n+"번","0번","6번"))+`<p>${n}번 뒤에는 2<sup>${n}</sup> = <b>${2**n}</b>마리예요. 다음 번에는 지금 수와 같은 <b>${2**n}</b>마리가 더 늘어요.</p>`; },
     r:`늘어나는 양이 지금 크기와 같아요. 이 성질이 지수적 증가의 핵심이에요.`,
     hud:S=>[["두 배 횟수",S.n2+"번",0],["세균 수",2**S.n2+"마리",1],["다음에 늘 양",2**S.n2+"마리",0]],
     scene:S=>{ const B=seq(7,i=>part("bar","e"+i,-240+i*80,0,{w:52,d:60,h:Math.max(4,2**i*2.6),m:i<=S.n2?"acc":"off",grow:1,delay:i*20})); return {B,L:[above(B[S.n2],`${2**S.n2}마리`,{tone:"sun"})],V:[[-240,0,180],[300,0,0]]}; }},
    {n:"비례",k:"직접 해보기",h:"크기와 같은 빠르기로 자라요",
     b:`<p>어떤 식물은 지금 크기만큼의 빠르기로 자라요. 클수록 더 빨리 자라니, 크기 곡선의 <b>기울기가 곧 높이</b>예요.</p>`,
     c:S=>{ const y=Math.exp(S.t2); return ctl(range("지난 날","t2",S.t2,0,4,.1,fx(S.t2,1)+"일","0일","4일"))+`<p>${fx(S.t2,1)}일째 크기 <b>${fx(y,2)}</b>, 자라는 빠르기도 <b>${fx(y,2)}</b>예요. 크기가 클수록 더 빨리 자라요.</p>`; },
     r:`이 곡선의 식이 곧 알아볼 e<sup>t</sup>예요. 지금은 ‘크기 = 기울기’라는 성질만 기억해요.`,
     hud:S=>[["크기",fx(Math.exp(S.t2),2),0],["자라는 빠르기",fx(Math.exp(S.t2),2),1]],
     scene:S=>{ const y=Math.exp(S.t2), g=graph({a:0,b:4,lo:0,hi:56,u:95,v:3.1}); g.cur(t=>Math.exp(t)).tan(S.t2,y,y,Math.min(.6,15/y)).dot("d",S.t2,y).lab("sl",S.t2,y,`기울기 ${fx(y,1)} = 높이`,-34,"sun"); return g.out(); }},
    {n:"밑 비교",k:"직접 해보기",h:"밑에 따라 기울기가 달라요",legend:SIM,
     b:`<p>y = b<sup>x</sup>의 x=0에서 접선 기울기를 재 봐요. 밑 b를 바꾸면 기울기가 어떻게 달라질까요?</p>`,
     c:S=>{ const b=S.bb, m=dnum(x=>b**x,0,1e-5); return ctl(range("밑 b","bb",b,1.5,4,.01,fx(b,2),"1.5","4"))+`<p>x=0에서 기울기는 <b>${fx(m,3)}</b>이에요. ${Math.abs(m-1)<.01?"거의 정확히 1이에요!":m>1?"1보다 커요.":"1보다 작아요."}</p>`; },
     r:`기울기가 정확히 1이 되는 밑이 e예요. 약 2.718이고 소수점 아래가 끝없이 이어지는 수예요.`,
     hud:S=>[["밑 b",fx(S.bb,2),0],["x=0 기울기",fx(dnum(x=>S.bb**x,0,1e-5),3),1]],
     scene:S=>{ const b=S.bb, m=dnum(x=>b**x,0,1e-5), g=graph({a:-1.5,b:1.5,lo:0,hi:8,u:80,v:20}); g.cur(x=>b**x).seg(-.9,1-.9,.9,1+.9,"mute").tan(0,1,m,.9).dot("d",0,1).lab("m",.9,1+m*.9,`기울기 ${fx(m,2)}`,-26,"sun").lab("r",-.9,.1,"기울기 1 (점선)",30,"mute"); return g.out(); }},
    {n:"e 찾기",k:"직접 해보기",h:"2.718…에 다가가는 수",legend:SIM,
     b:`<p>(1 + 1/n)<sup>n</sup>에서 n을 키워 봐요. 값이 어디에 다가갈까요?</p>`,
     c:S=>{ const n=NS[S.en], v=(1+1/n)**n; return ctl(picks("n","en",NS.map(v=>v>=1e6?"100만":String(v)),S.en))+`<p>(1 + 1/${n>=1e6?"1,000,000":n})<sup>${n>=1e6?"1,000,000":n}</sup> = <b>${fx(v,5)}</b>. ${S.en>=4?"2.718…에 거의 닿았어요.":"n을 더 키워 보세요."}</p>`; },
     r:`복리 이자를 아주 잘게 쪼개 붙여도 이 수가 나와요. 이자 이야기는 money 앱에서 만나요.`,
     hud:S=>[["n",String(NS[S.en]),0],["값",fx((1+1/NS[S.en])**NS[S.en],5),1],["e","2.71828…",0]],
     scene:S=>{ const B=NS.map((n,i)=>part("bar","f"+i,-250+i*100,0,{w:56,d:60,h:(1+1/n)**n*56,m:i===S.en?"sun":"acc",grow:1,delay:i*30})); return {B,W:[{p:[[-300,-40,E*56],[330,-40,E*56]],tone:"sun",over:1}],L:[above(B[S.en],fx((1+1/NS[S.en])**NS[S.en],4),{tone:"sun"}),{id:"el",x:-300,y:-40,z:E*56,dy:-28,text:"e ≈ 2.718",tone:"sun"}],V:[[-300,0,190],[340,0,0]]}; }},
    {n:"e의 곡선",k:"직접 해보기",h:"미분해도 같은 모양",
     b:`<p>높이와 기울기를 견주어 봐요. <b>기울기 ÷ 높이</b>가 어디서나 1인 곡선이 있어요.</p>`,
     c:S=>{ const b=BS[S.bs], x=S.x5, y=b**x, m=dnum(t=>b**t,x), r=m/y; return ctl(picks("밑","bs",["2","e","3"],S.bs)+GAP+range("점 x","x5",x,-2,2,.1,"x = "+fx(x,1),"−2","2"))+`<p>높이 ${fx(y,2)}, 기울기 ${fx(m,2)} → 기울기 ÷ 높이 = <b>${fx(r,3)}</b></p><p>${S.bs===1?"어디서나 1이에요. 기울기가 높이와 같아요.":"1이 아니에요. 기울기와 높이가 달라요."}</p>`; },
     r:`그래서 e<sup>x</sup>는 미분해도 e<sup>x</sup>예요. 이렇게 변하는 식은 이 곡선뿐이에요(상수배 빼고).`,
     hud:S=>{ const b=BS[S.bs], y=b**S.x5, m=dnum(t=>b**t,S.x5); return [["높이",fx(y,2),0],["기울기",fx(m,2),1],["기울기÷높이",fx(m/y,3),0]]; },
     scene:S=>{ const b=BS[S.bs], x=S.x5, y=b**x, m=dnum(t=>b**t,x), g=graph({a:-2,b:2,lo:0,hi:9,u:80,v:17}); g.cur(t=>b**t).tan(x,y,m,Math.min(.6,3/Math.max(1,m))).dot("d",x,y).lab("nm",1.7,b**1.7,["2ˣ","eˣ","3ˣ"][S.bs],-28,"mute").lab("sl",x,y,`기울기 ${fx(m,2)}`,-32,"sun"); return g.out(); }},
    {n:"로그",k:"직접 해보기",h:"로그는 거울에 비친 모습이에요",
     b:`<p>e<sup>a</sup> = x일 때 a를 <b>ln x</b>(자연로그)라고 불러요. 두 곡선은 y=x 선을 거울 삼아 서로 비쳐 보여요.</p>`,
     c:S=>{ const a=S.a6, x=Math.exp(a); return ctl(range("a","a6",a,-1,1.3,.1,"a = "+fx(a,1),"−1","1.3"))+`<p>e<sup>${fx(a,1)}</sup> = ${fx(x,2)}, 그래서 ln ${fx(x,2)} = ${fx(a,1)}. ln x의 기울기는 1 ÷ ${fx(x,2)} = <b>${fx(1/x,3)}</b>이에요.</p>`; },
     r:`e^x의 기울기는 x(=e^a)이고, 거울에 비친 ln x의 기울기는 그 역수 1/x예요.`,
     hud:S=>{ const x=Math.exp(S.a6); return [["e^a",fx(x,2),0],["ln x",fx(S.a6,1),0],["ln x 기울기",fx(1/x,3),1]]; },
     scene:S=>{ const a=S.a6, x=Math.exp(a), g=graph({a:-1.5,b:4.5,lo:-1.5,hi:4.5,u:42,v:42});
       g.cur(t=>Math.exp(t),"acc thick",-1.5,1.4).cur(Math.log,"sun thick",.25,4.5).seg(-1.4,-1.4,4.4,4.4,"mute").dot("p",a,x,"acc",8).dot("q",x,a,"sun",8).tan(x,a,1/x,.7,"sun thick").lab("n1",.7,Math.exp(.7),"eˣ",-24,"mute").lab("n2",3.6,Math.log(3.6),"ln x",30,"mute"); return g.out(); }},
    {n:"반감기",k:"직접 해보기",h:"절반씩 줄어드는 양",legend:EX,
     b:`<p>어떤 약 성분이 6시간마다 절반이 돼요. 줄어드는 속도는 남은 양에 <b>비례</b>해요. 늘어나는 것과 같은 규칙이 뒤집힌 모양이에요.</p>`,
     c:S=>{ const n=N7(S.t7), r=LK*n; return ctl(range("지난 시간","t7",S.t7,0,24,1,S.t7+"시간","0","24시간"))+`<p>${S.t7}시간 뒤 <b>${fx(n,1)} mg</b>이 남았어요. 줄어드는 속도는 ${fx(r,2)} mg/시간으로, 남은 양의 약 <b>11.6%</b>예요.</p>`; },
     r:`실제 약의 반감기는 약마다 크게 달라요. 여기서는 6시간이라고 가정한 예시예요.`,
     hud:S=>[["남은 양",fx(N7(S.t7),1)+" mg",0],["줄어드는 속도",fx(-LK*N7(S.t7),2)+" mg/시간",1],["남은 양 대비","−11.6%",0]],
     scene:S=>{ const n=N7(S.t7), g=graph({a:0,b:24,lo:0,hi:100,u:11,v:1.6,tk:6}); g.cur(N7); [6,12,18].forEach(t=>g.dot("h"+t,t,N7(t),"dark",5)); g.tan(S.t7,n,-LK*n,3).dot("d",S.t7,n).lab("sl",S.t7,n,`${fx(n,1)} mg`,-30,"sun").lab("hl",12,25,"6시간마다 절반",30,"mute"); return g.out(); }}
  ];
  return {id:"expo",title:"e가 특별한 까닭",sub:"미분해도 자기 자신이 되는 곡선이 있어요.",legend:SIM,key:"지수함수 e 자연로그 ln 반감기 지수적 증가 오일러 수",
    init:()=>({step:0,n2:3,t2:1,bb:2,en:0,bs:1,x5:0,a6:.7,t7:6}), enter:S=>{},
    goals:[["두 배씩 늘어나는 모양",0],["크기가 곧 빠르기",1],["밑에 따른 기울기",2],["e 찾기",3],["미분해도 같은 모양",4],["로그는 거울상",5],["줄어드는 경우",6]],
    hud:S=>steps[S.step].hud(S), steps};
})();

const WAVED=(()=>{
  const {fx,graph,dnum}=PRODUCTR.kit, TP=2*Math.PI, rad=d=>d*Math.PI/180;
  const sl=f=>x=>dnum(f,x,1e-4), FN=[["sin x",Math.sin],["cos x",Math.cos],["−sin x",x=>-Math.sin(x)],["−cos x",x=>-Math.cos(x)]];
  // 위에는 곡선, 아래에는 그 기울기를 지나온 만큼만 그려요
  const stack=(f,df,x,nt,nb)=>{ const o={a:0,b:TP,lo:-1,hi:1,u:40,v:48,tk:Math.PI/2}, g1=graph({...o,oz:78}), g2=graph({...o,oz:-78});
    g1.cur(f).tan(x,f(x),df(x),.9).dot("d1",x,f(x)).lab("t1",TP+.3,0,nt,0,"mute");
    g2.cur(df,"sun thick",0,x).dot("d2",x,df(x),"bad",8).lab("t2",TP+.3,0,nb,0,"mute");
    const W=[...g1.W,...g2.W,{p:[g1.pnt(x,f(x)),g2.pnt(x,df(x))],tone:"mute",over:0}]; return {B:[...g1.B,...g2.B],W,L:[...g1.L,...g2.L],V:[...g1.V,...g2.V]}; };
  const spring=S=>{ const t=S.ts, mc=-20+70*Math.sin(t), ml=mc-30, len=Math.max(30,ml+244), vel=Math.cos(t);
    const g=graph({a:0,b:TP,lo:-1,hi:1,u:40,v:42,oz:-250,tk:Math.PI/2}); g.cur(Math.sin,"acc thick").cur(Math.cos,"sun thick").dot("d1",t,Math.sin(t),"acc",7).dot("d2",t,Math.cos(t),"sun",7).lab("a",TP+.3,Math.sin(TP*.75),"위치",0,"mute").lab("b",TP+.3,1.0,"속도",0,"sun");
    const B=[{id:"wall",x:-258,y:-50,z:0,w:14,d:100,h:84,tone:"dark"},{id:"tr",x:-258,y:-50,z:0,w:368,d:100,h:6,tone:"dark thin"},part("calc2Spring","sp",(-244+ml)/2,0,{w:len,d:30,h:40,z:6}),{id:"m",x:ml,y:-30,z:6,w:60,d:60,h:50,tone:"acc"},...g.B];
    return {B,W:[...g.W,{p:[[mc,0,76],[mc+vel*55,0,76]],tone:"sun thick",arrow:1}],L:[...g.L,{id:"mv",x:mc,y:0,z:76,dy:-30,text:`속도 ${fx(vel,2)}`,tone:"sun"}],V:[...g.V,[-258,-50,90],[110,50,0]]}; };
  const steps=[
    {n:"접선",k:"직접 해보기",h:"사인 곡선 위의 접선",
     b:`<p>사인 곡선은 파도처럼 오르내려요. 곡선 위 점마다 접선을 대 보면 기울기가 계속 바뀌어요. 점을 옮겨 보세요.</p>`,
     c:S=>{ const x=rad(S.d1), m=sl(Math.sin)(x); return ctl(range("각도","d1",S.d1,0,360,5,S.d1+"°","0°","360°"))+`<p>${S.d1}°(${fx(x,2)}라디안)에서 접선 기울기는 <b>${fx(m,2)}</b>이에요. ${m>.05?"오르는 곳은 +예요.":m<-.05?"내려가는 곳은 −예요.":"꼭대기와 바닥에서는 0이에요."}</p>`; },
     r:`각도를 라디안으로 재면 x축 숫자가 곧 호의 길이예요. 뜻은 geom 앱의 삼각함수에서 배워요.`,
     hud:S=>{ const x=rad(S.d1); return [["각도",S.d1+"°",0],["높이 sin x",fx(Math.sin(x),2),0],["기울기",fx(sl(Math.sin)(x),2),1]]; },
     scene:S=>{ const x=rad(S.d1), m=sl(Math.sin)(x), g=graph({a:0,b:TP,lo:-1,hi:1,u:42,v:70,tk:Math.PI/2}); g.cur(Math.sin).tan(x,Math.sin(x),m,.9).dot("d",x,Math.sin(x)).lab("sl",x,Math.sin(x),`기울기 ${fx(m,2)}`,Math.abs(Math.sin(x))<.5?-66:Math.sin(x)>0?-32:34,"sun");
       [90,180,270,360].forEach(a=>g.lab("a"+a,rad(a),0,a+"°",a===360?30:(a===180?-30:30),"mute")); return g.out(); }},
    {n:"기울기 그래프",k:"직접 해보기",h:"기울기만 모아서 그려요",
     b:`<p>아래 그래프는 위 점에서 잰 기울기를 지나온 만큼 그려요. 점을 끝까지 옮기면 어떤 모양이 될까요?</p>`,
     c:S=>{ const x=rad(S.d2); return ctl(range("각도","d2",S.d2,0,360,5,S.d2+"°","0°","360°"))+`<p>${S.d2<180?"기울기는 1에서 시작해 점점 줄어요. 꼭대기(90°)에서 0이에요.":S.d2<340?"내려가는 곳에서 기울기는 −예요. 바닥(270°)에서 다시 0이에요.":"1에서 시작해 한 바퀴 돌아온 이 모양이 <b>코사인</b> 곡선이에요."}</p>`; },
     r:`기울기를 점마다 재서 모은 그래프가 도함수의 그래프예요. 도함수는 곧 ‘기울기의 함수’예요.`,
     hud:S=>[["사인",fx(Math.sin(rad(S.d2)),2),0],["기울기",fx(sl(Math.sin)(rad(S.d2)),2),1]],
     scene:S=>stack(Math.sin,sl(Math.sin),rad(S.d2),"사인","기울기")},
    {n:"코사인",k:"직접 해보기",h:"코사인의 기울기는 −사인이에요",
     b:`<p>코사인은 1에서 출발해 내려가는 곡선이에요. 같은 방법으로 기울기를 모으면 어떤 곡선이 될까요?</p>`,
     c:S=>{ const x=rad(S.d3); return ctl(range("각도","d3",S.d3,0,360,5,S.d3+"°","0°","360°"))+`<p>cos = ${fx(Math.cos(x),2)}, 기울기 = <b>${fx(sl(Math.cos)(x),2)}</b>이에요. 기울기가 <b>−sin x</b>(사인을 뒤집은 모양)와 같아요.</p>`; },
     r:`부호가 −인 까닭은 코사인이 처음에 내려가기 때문이에요. 시작이 내려가면 기울기는 −예요.`,
     hud:S=>[["코사인",fx(Math.cos(rad(S.d3)),2),0],["기울기",fx(sl(Math.cos)(rad(S.d3)),2),1],["−sin x",fx(-Math.sin(rad(S.d3)),2),0]],
     scene:S=>stack(Math.cos,sl(Math.cos),rad(S.d3),"코사인","기울기")},
    {n:"한 바퀴",k:"직접 해보기",h:"네 번 미분하면 제자리예요",
     b:`<p>미분을 거듭하면 사인, 코사인, −사인, −코사인으로 돌다가 네 번째에 제자리로 와요.</p>`,
     c:S=>{ const k=S.nd%4; return ctl(act("more","한 번 더 미분하기")+act("back","처음으로",1)+GAP+range("각도","d4",S.d4,0,360,5,S.d4+"°","0°","360°"))+`<p>지금 곡선은 <b>${FN[k][0]}</b>이에요. 미분하면 <b>${FN[(k+1)%4][0]}</b>가 돼요. ${S.nd?`${S.nd}번 미분했어요.`:""}</p>`; },
     r:`물결치는 움직임을 다루는 식에서 이 성질이 자주 나와요. 두 번 미분하면 부호만 뒤집혀요.`,
     hud:S=>[["미분한 횟수",S.nd+"번",0],["곡선",FN[S.nd%4][0],1]],
     scene:S=>{ const k=S.nd%4; return stack(FN[k][1],FN[(k+1)%4][1],rad(S.d4),FN[k][0],"미분한 곡선"); }},
    {n:"90° 쌍",k:"직접 해보기",h:"사인을 밀면 코사인이에요",
     b:`<p>사인과 코사인은 모양이 같고 위치만 달라요. 사인 곡선을 왼쪽으로 옮겨서 코사인과 겹쳐 봐요.</p>`,
     c:S=>{ const s=rad(S.sh), gap=Math.max(...seq(73,i=>Math.abs(Math.sin(i*TP/72+s)-Math.cos(i*TP/72)))); return ctl(range("옮긴 각도","sh",S.sh,0,90,5,S.sh+"°","0°","90°"))+`<p>${S.sh===90?"<b>완전히 겹쳤어요.</b> 사인을 90° 옮긴 것이 코사인이에요.":`가장 큰 틈이 ${fx(gap,2)}예요. 90°까지 옮겨 보세요.`}</p>`; },
     r:`사인의 기울기가 코사인이니, 기울기 곡선은 원래 곡선보다 90°만큼 앞서 가요.`,
     hud:S=>{ const s=rad(S.sh); return [["옮긴 각도",S.sh+"°",0],["가장 큰 틈",fx(Math.max(...seq(73,i=>Math.abs(Math.sin(i*TP/72+s)-Math.cos(i*TP/72)))),2),1]]; },
     scene:S=>{ const s=rad(S.sh), g=graph({a:0,b:TP,lo:-1,hi:1,u:42,v:70,tk:Math.PI/2}); g.cur(Math.sin,"mute").cur(Math.cos,"sun thick").cur(x=>Math.sin(x+s),"acc thick").lab("n1",1.5,Math.sin(1.5),"사인",-26,"mute").lab("n2",5.9,Math.cos(5.9),"코사인",-26,"sun").lab("n3",3.6,Math.sin(3.6+s),`사인을 ${S.sh}° 옮김`,36,"ok"); return g.out(); }},
    {n:"용수철",k:"직접 해보기",h:"위치의 기울기는 속도예요",
     b:`<p>벽에 매단 용수철이 흔들려요. 위치가 사인이면 속도는 위치의 기울기이니 <b>코사인</b>이에요.</p>`,
     c:S=>ctl(playBtn("swing","흔들기",16)+range("시간","ts",S.ts,0,6.28,.01,fx(S.ts,2)+"초","0","6.28초"))+`<p>위치 ${fx(Math.sin(S.ts),2)}, 속도 <b>${fx(Math.cos(S.ts),2)}</b>이에요. 가운데를 지날 때(위치 0) 속도가 가장 커요.</p>`,
     r:`끝에서 잠깐 멈추는 순간 속도가 0이에요. 위치 곡선의 꼭대기에서 기울기가 0인 것과 같아요.`,
     hud:S=>[["위치",fx(Math.sin(S.ts),2),0],["속도",fx(Math.cos(S.ts),2),1]],
     scene:spring},
    {n:"탄젠트",k:"직접 해보기",h:"탄젠트의 기울기는 1 + tan²",
     b:`<p>tan x = sin x ÷ cos x이니 앞에서 배운 몫의 법칙을 써요. 결과는 1 ÷ cos²x, 곧 <b>1 + tan²x</b>예요.</p>`,
     c:S=>{ const x=rad(S.d7), t=Math.tan(x); return ctl(range("각도","d7",S.d7,-75,75,5,S.d7+"°","−75°","75°"))+`<p>tan = ${fx(t,2)}이니 기울기는 1 + ${fx(t*t,2)} = <b>${fx(1+t*t,2)}</b>이에요. 직접 잰 값은 ${fx(sl(Math.tan)(x),2)}예요.</p>`; },
     r:`90°에 가까워지면 cos이 0에 가까워져서 기울기가 한없이 커져요. 90°에서는 정의되지 않아요.`,
     hud:S=>{ const x=rad(S.d7); return [["tan x",fx(Math.tan(x),2),0],["기울기",fx(1+Math.tan(x)**2,2),1]]; },
     scene:S=>{ const x=rad(S.d7), t=Math.tan(x), g=graph({a:-1.4,b:1.4,lo:-4,hi:4,u:80,v:36}); g.cur(Math.tan,"acc thick",-1.3,1.3).tan(x,t,1+t*t,.1).dot("d",x,t).lab("sl",x,t,`기울기 ${fx(1+t*t,2)}`,t>=0?-32:34,"sun").lab("nm",-.9,3.2,"tan x",0,"mute"); return g.out(); }},
    {n:"도와 라디안",k:"직접 해보기",h:"단위가 다르면 기울기도 달라요",legend:SIM,
     b:`<p>x를 도 단위로 재면 sin의 기울기는 어떻게 될까요? 단위만 바꿨는데 숫자가 달라져요.</p>`,
     c:S=>{ const dg=S.un===1, v=S.d8, m=dg?Math.PI/180*Math.cos(rad(v)):Math.cos(rad(v)); return ctl(picks("x를 재는 단위","un",["라디안","도"],S.un)+GAP+range("각도","d8",v,0,180,10,v+"°","0°","180°"))+`<p>${dg?`도 단위에서는 기울기가 <b>${fx(m,4)}</b>이에요. 라디안의 π÷180 ≈ 0.01745배예요.`:`라디안에서는 기울기가 <b>${fx(m,3)}</b>, 곧 cos x예요.`}</p>`; },
     r:`도 단위를 쓰면 공식마다 π/180이 붙어요. 라디안은 이 번거로움을 없애 줘서 미적분에서 기본으로 써요.`,
     hud:S=>{ const dg=S.un===1, m=dg?Math.PI/180*Math.cos(rad(S.d8)):Math.cos(rad(S.d8)); return [["단위",dg?"도":"라디안",0],["sin의 기울기",fx(m,dg?4:3),1],["x=0 기울기",dg?"0.01745":"1",0]]; },
     scene:S=>{ const dg=S.un===1, k=dg?180/Math.PI:1, x=rad(S.d8), xx=dg?S.d8:x, m=dg?Math.PI/180*Math.cos(x):Math.cos(x), g=graph({a:0,b:dg?360:TP,lo:-1,hi:1,u:dg?.7:42,v:70,tk:dg?90:Math.PI/2});
       g.cur(t=>Math.sin(t/k)).tan(xx,Math.sin(x),m,dg?45:.9).dot("d",xx,Math.sin(x)).lab("sl",xx,Math.sin(x),`기울기 ${fx(m,dg?4:2)}`,Math.sin(x)>.3?34:-34,"sun").lab("un",dg?360:TP,0,dg?"x (도)":"x (라디안)",30,"mute"); return g.out(); }}
  ];
  return {id:"waved",title:"사인의 기울기",sub:"파도 곡선의 접선이 움직이면 코사인이 그려져요.",legend:SIM,key:"사인 코사인 탄젠트 미분 라디안 위상 용수철 삼각함수",
    init:()=>({step:0,d1:60,d2:90,d3:90,nd:0,d4:90,sh:0,ts:1,d7:45,un:0,d8:60}),enter:S=>{},
    acts:{more:S=>{ S.nd++; },back:S=>{ S.nd=0; },swing:(S,dt)=>{ S.ts=(S.ts+dt*1.6)%6.28; }},
    goals:[["사인 위의 접선",0],["기울기 그래프",1],["코사인의 미분",2],["네 번 미분",3],["90도 쌍",4],["용수철의 위치와 속도",5],["탄젠트의 미분",6],["도와 라디안",7]],
    hud:S=>steps[S.step].hud(S), steps};
})();

const IMPLICIT=(()=>{
  const {fx,graph}=PRODUCTR.kit, TP=2*Math.PI, rad=d=>d*Math.PI/180, SL=36, WF=-156;
  const circ=g=>g.par(t=>5*Math.cos(t),t=>5*Math.sin(t),0,TP,"mute");
  const CV=[{nm:"x²+y²=25",gr:{a:-6,b:6,lo:-6,hi:6,u:24,v:24},pos:s=>{ const t=rad(s*3.6); return [5*Math.cos(t),5*Math.sin(t)]; },draw:g=>g.par(t=>5*Math.cos(t),t=>5*Math.sin(t),0,TP),slope:(x,y)=>[-x,y],rule:"2x + 2y·y′ = 0 → y′ = −x ÷ y"},
    {nm:"xy=12",gr:{a:0,b:10,lo:0,hi:10,u:24,v:24},pos:s=>{ const x=1.5+s*.07; return [x,12/x]; },draw:g=>g.cur(x=>12/x,"acc thick",1.2,10),slope:(x,y)=>[-y,x],rule:"y + x·y′ = 0 → y′ = −y ÷ x"},
    {nm:"4x²+y²=32",gr:{a:-6,b:6,lo:-6,hi:6,u:24,v:24},pos:s=>{ const t=rad(s*3.6); return [Math.sqrt(8)*Math.cos(t),Math.sqrt(32)*Math.sin(t)]; },draw:g=>g.par(t=>Math.sqrt(8)*Math.cos(t),t=>Math.sqrt(32)*Math.sin(t),0,TP),slope:(x,y)=>[-4*x,y],rule:"8x + 2y·y′ = 0 → y′ = −4x ÷ y"}];
  const PT=[[3,4],[-3,4],[4,-3]], upper=(x,sg)=>sg*Math.sqrt(25-x*x), sv=(n,d)=>Math.abs(d)<.06?"세로":fx(n/d,2);
  const steps=[
    {n:"원 위의 점",k:"직접 해보기",h:"함수가 아니어도 기울기는 있어요",
     b:`<p>원 x²+y²=25는 x 하나에 y가 둘이라 y가 x의 함수가 아니에요. 그래도 점마다 접선 기울기를 말할 수 있어요.</p>`,
     c:S=>{ const t=rad(S.a1), x=5*Math.cos(t), y=5*Math.sin(t); return ctl(range("점의 위치","a1",S.a1,0,360,5,S.a1+"°","0°","360°"))+`<p>점 (${fx(x,1)}, ${fx(y,1)})에서 기울기는 <b>−x ÷ y = ${sv(-x,y)}</b>이에요. ${Math.abs(y)<.06?"접선이 세로라서 기울기를 수로 말할 수 없어요.":""}</p>`; },
     r:`접선은 반지름과 수직이에요. 오른쪽 위로 향한 반지름이면 접선은 오른쪽 아래로 내려가요.`,
     hud:S=>{ const t=rad(S.a1), x=5*Math.cos(t), y=5*Math.sin(t); return [["점",`(${fx(x,1)}, ${fx(y,1)})`,0],["기울기",sv(-x,y),1]]; },
     scene:S=>{ const t=rad(S.a1), x=5*Math.cos(t), y=5*Math.sin(t), g=graph({a:-6,b:6,lo:-6,hi:6,u:24,v:24}); g.par(s=>5*Math.cos(s),s=>5*Math.sin(s),0,TP).dir(x,y,-y/5,x/5,2.6).dot("d",x,y).lab("nm",0,0,"x² + y² = 25",0,"mute"); return g.out(); }},
    {n:"가까이서",k:"직접 해보기",h:"가까이서 보면 y는 x의 함수예요",
     b:`<p>윗부분만 보면 y = √(25 − x²)로 쓸 수 있어요. 점 근처만 보면 y는 x의 함수예요. 이 식을 직접 미분해 봐요.</p>`,
     c:S=>{ const sg=S.hf?-1:1, x=S.x2, y=upper(x,sg), d1=-sg*x/Math.sqrt(25-x*x); return ctl(picks("보는 부분","hf",["윗부분","아랫부분"],S.hf)+GAP+range("점 x","x2",x,-4.5,4.5,.1,"x = "+fx(x,1),"−4.5","4.5"))+`<p>y = ${sg>0?"":"−"}√(25 − x²) = ${fx(y,2)}. 직접 미분하면 <b>${fx(d1,3)}</b>, −x ÷ y도 <b>${fx(-x/y,3)}</b>이에요.</p>`; },
     r:`두 방법의 값이 같아요. 다음 단계의 방법은 √를 풀 필요 없이 y를 y로 둔 채로 미분해요.`,
     hud:S=>{ const sg=S.hf?-1:1, x=S.x2, y=upper(x,sg); return [["점",`(${fx(x,1)}, ${fx(y,2)})`,0],["직접 미분",fx(-sg*x/Math.sqrt(25-x*x),3),1],["−x ÷ y",fx(-x/y,3),0]]; },
     scene:S=>{ const sg=S.hf?-1:1, x=S.x2, y=upper(x,sg), m=-x/y, g=graph({a:-6,b:6,lo:-6,hi:6,u:24,v:24}); circ(g); g.cur(t=>sg*Math.sqrt(Math.max(0,25-t*t)),"acc thick",-5,5).tan(x,y,m,1.4).dot("d",x,y).lab("sl",x,y,`기울기 ${fx(m,2)}`,sg>0?-34:34,"sun"); return g.out(); }},
    {n:"양쪽 미분",k:"직접 해보기",h:"양쪽을 한꺼번에 미분해요",
     b:`<p>x²+y²=25의 양쪽을 x로 미분해요. y도 x에 따라 변하니 y²은 연쇄 법칙으로 <b>2y·y′</b>이 돼요.</p>`,
     c:S=>{ const [x,y]=PT[S.pq], L=["x² + y² = 25","2x + 2y·y′ = 0","y′ = −x ÷ y",`y′ = −(${x}) ÷ (${y}) = ${fx(-x/y,2)}`]; return ctl(picks("점","pq",PT.map(p=>`(${p[0]}, ${p[1]})`),S.pq)+GAP+picks("진행","sg",["식","양쪽 미분","y′ 정리","값 넣기"],S.sg))+`<p>${L[S.sg]}</p>`; },
     r:`y′을 곱하는 것이 핵심이에요. y가 x에 기대어 변하기 때문에 연쇄 법칙이 숨어 있어요.`,
     hud:S=>{ const [x,y]=PT[S.pq]; return [["점",`(${x}, ${y})`,0],["기울기",S.sg>=3?fx(-x/y,2):"?",1]]; },
     scene:S=>{ const [x,y]=PT[S.pq], g=graph({a:-6,b:6,lo:-6,hi:6,u:24,v:24}); g.par(t=>5*Math.cos(t),t=>5*Math.sin(t),0,TP); if(S.sg>=3) g.tan(x,y,-x/y,2.2); g.dot("d",x,y).lab("eq",0,0,["x²+y²=25","2x + 2y·y′ = 0","y′ = −x÷y","y′ = "+fx(-x/y,2)][S.sg],0,S.sg>=3?"sun":"mute"); return g.out(); }},
    {n:"접선",k:"직접 해보기",h:"다른 곡선에도 같은 방법이에요",
     b:`<p>곡선을 고르고 점을 옮겨 봐요. 양쪽을 미분하면 y′의 식이 나와요.</p>`,
     c:S=>{ const cv=CV[S.cv], [x,y]=cv.pos(S.s4), [n,d]=cv.slope(x,y); return ctl(picks("곡선","cv",CV.map(v=>v.nm),S.cv)+GAP+range("점의 위치","s4",S.s4,0,100,2,S.s4+"%","처음","끝"))+`<p>${cv.rule}<br>점 (${fx(x,1)}, ${fx(y,1)})에서 <b>${sv(n,d)}</b></p>`; },
     r:`xy=12에서는 곱의 법칙이 쓰여요. 앞의 도구가 한곳에 모여요.`,
     hud:S=>{ const cv=CV[S.cv], [x,y]=cv.pos(S.s4), [n,d]=cv.slope(x,y); return [["점",`(${fx(x,1)}, ${fx(y,1)})`,0],["기울기",sv(n,d),1]]; },
     scene:S=>{ const cv=CV[S.cv], [x,y]=cv.pos(S.s4), [n,d]=cv.slope(x,y), g=graph(cv.gr); cv.draw(g); if(Math.abs(d)<.06) g.seg(x,y-2.4,x,y+2.4,"sun thick"); else g.tan(x,y,n/d,Math.min(2.2,3/Math.max(1,Math.abs(n/d)))); g.dot("d",x,y).lab("sl",x,y,`기울기 ${sv(n,d)}`,-34,"sun"); return g.out(); }},
    {n:"사다리",k:"직접 해보기",h:"미끄러지는 사다리",legend:EX,
     b:`<p>길이 5 m 사다리가 벽에 기대 있어요. 아래 끝을 벽에서 1 m/s로 밀면 위쪽 끝은 얼마나 빨리 내려올까요?</p>`,
     c:S=>{ const x=S.lx, y=Math.sqrt(25-x*x); return ctl(range("아래 끝과 벽 사이","lx",x,.5,4.8,.1,fx(x,1)+" m","0.5 m","4.8 m"))+`<p>2x·x′ + 2y·y′ = 0이고 x′ = 1이니 y′ = −x ÷ y = <b>${fx(-x/y,2)} m/s</b>예요.</p>`; },
     r:`식대로면 바닥 가까이에서 속도가 한없이 커져요. 실제 사다리는 그전에 벽에서 떨어질 수 있어요.`,
     hud:S=>{ const x=S.lx, y=Math.sqrt(25-x*x); return [["아래 끝 x",fx(x,1)+" m",0],["위 끝 y",fx(y,2)+" m",0],["내려오는 속도",fx(-x/y,2)+" m/s",1]]; },
     scene:S=>{ const x=S.lx, y=Math.sqrt(25-x*x), bx=WF+SL*x, tz=6+SL*y, sp=x/y;
       const B=[{id:"wall",x:WF-14,y:-50,z:0,w:14,d:100,h:215,tone:"dark"},{id:"fl",x:WF,y:-50,z:0,w:300,d:100,h:6,tone:"dark thin"},rod("ld",[bx,6],[WF,tz],{width:9,y:-5,t:10,tone:"sun"})];
       return {B,W:[{p:[[bx+8,0,16],[bx+60,0,16]],tone:"sun thick",arrow:1},{p:[[WF+12,0,tz],[WF+12,0,Math.max(10,tz-sp*20)]],tone:"bad thick",arrow:1}],L:[{id:"ly",x:WF,y:0,z:tz,dy:-30,text:`y = ${fx(y,2)} m`,tone:"mute"},{id:"lx",x:bx,y:0,z:6,dy:34,text:`x = ${fx(x,1)} m`,tone:"mute"},{id:"lv",x:WF+70,y:0,z:tz-14,dy:0,text:`${fx(-sp,2)} m/s`,tone:"bad"}],V:[[WF-14,-50,225],[WF+310,50,0]]}; }},
    {n:"점이 도는 속도",k:"직접 해보기",h:"함께 변하는 두 속도",
     b:`<p>점이 원을 따라 1 m/s로 돌아요. 식 x²+y²=25를 시간으로 미분하면 가로 속도와 세로 속도가 한 식으로 묶여요.</p>`,
     c:S=>{ const t=rad(S.a6), x=5*Math.cos(t), y=5*Math.sin(t), vx=-y/5, vy=x/5; return ctl(range("점의 위치","a6",S.a6,0,360,5,S.a6+"°","0°","360°"))+`<p>가로 속도 ${fx(vx,2)}, 세로 속도 ${fx(vy,2)}. x·x′ + y·y′ = ${fx(x*vx,2)} + ${fx(y*vy,2)} = <b>${fx(x*vx+y*vy,2)}</b></p>`; },
     r:`이렇게 시간에 따라 함께 변하는 양을 다루는 문제를 연관 변화율이라고 해요. 3장에서 더 풀어 봐요.`,
     hud:S=>{ const t=rad(S.a6), x=5*Math.cos(t), y=5*Math.sin(t); return [["가로 속도 x′",fx(-y/5,2),0],["세로 속도 y′",fx(x/5,2),0],["x·x′ + y·y′",fx(x*(-y/5)+y*(x/5),2),1]]; },
     scene:S=>{ const t=rad(S.a6), x=5*Math.cos(t), y=5*Math.sin(t), vx=-y/5, vy=x/5, g=graph({a:-6,b:6,lo:-6,hi:6,u:24,v:24}); g.par(s=>5*Math.cos(s),s=>5*Math.sin(s),0,TP,"mute").arrow(x,y,x+vx*3,y,"sun thick").arrow(x,y,x,y+vy*3,"bad thick").dot("d",x,y).lab("a",x+vx*3,y,`x′ ${fx(vx,2)}`,-26,"sun").lab("b",x,y+vy*3,`y′ ${fx(vy,2)}`,vy>=0?-26:34,"bad"); return g.out(); }},
    {n:"점검",k:"직접 해보기",h:"숫자로 확인해요",legend:SIM,
     b:`<p>점 (3, 4)에서 기울기가 −0.75라고 했어요. 이웃한 점의 기울기를 재면 −0.75에 다가가는지 확인해요.</p>`,
     c:S=>{ const h=[.5,.1,.01,.001][S.ph], y2=Math.sqrt(25-(3+h)**2), v=(y2-4)/h; return ctl(picks("간격 h","ph",["0.5","0.1","0.01","0.001"],S.ph))+`<p>(${fx(y2,4)} − 4) ÷ ${h} = <b>${fx(v,3)}</b>. ${h<=.01?"−0.75에 거의 같아요.":"아직 조금 떨어져 있어요. 간격을 줄여 보세요."}</p>`; },
     r:`맞지 않으면 y를 미분할 때 y′을 곱하는 것을 빠뜨리지 않았는지 먼저 살펴봐요.`,
     hud:S=>{ const h=[.5,.1,.01,.001][S.ph]; return [["잰 기울기",fx((Math.sqrt(25-(3+h)**2)-4)/h,3),1],["식으로","−0.75",0]]; },
     scene:S=>{ const h=[.5,.1,.01,.001][S.ph], y2=Math.sqrt(25-(3+h)**2), m=(y2-4)/h, g=graph({a:-6,b:6,lo:-6,hi:6,u:24,v:24}); circ(g); g.cur(t=>Math.sqrt(Math.max(0,25-t*t)),"acc thick",-5,5).tan(3,4,-.75,2).seg(1,4-m*2,5,4+m*2,"bad").dot("d",3,4).dot("e",3+h,y2,"bad",6).lab("a",3,4,"(3, 4)",-34,"sun"); return g.out(); }}
  ];
  return {id:"implicit",title:"식에서 바로 기울기를",sub:"y를 따로 풀지 않아도 접선의 기울기를 구할 수 있어요.",legend:SIM,key:"음함수 미분 연관 변화율 원 접선 사다리",
    init:()=>({step:0,a1:50,hf:0,x2:3,pq:0,sg:0,cv:0,s4:20,lx:3,a6:50,ph:0}), enter:S=>{},
    goals:[["원 위의 점의 기울기",0],["가까이서 함수로 보기",1],["양쪽을 미분하기",2],["접선 그리기",3],["미끄러지는 사다리",4],["함께 변하는 속도",5],["숫자로 점검",6]],
    hud:S=>steps[S.step].hud(S), steps};
})();
