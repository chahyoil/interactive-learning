"use strict";
/* ═════════ 1장 변화를 숫자로 읽기 ═════════
   기존 speed, slope에 단계를 이어 붙이고, LIMIT, POWERD, SECOND를 새로 써요. */

// 자동차: 오른쪽(+x)으로 달려요. m은 차체 색
ART.calc1Car=(w,d,h,o)=>{ const r=h*.19, q=v=>v.toFixed(1); let s=cube(0,0,h*.14,w,d,h*.3,MAT[o.m||"bad"])+cube(w*.2,d*.08,h*.44,w*.52,d*.84,h*.3,MAT.white);
  s+=onF(w*.25,h*.5,w*.19,h*.2,d*.92,"#8fb8dc")+onF(w*.5,h*.5,w*.19,h*.2,d*.92,"#8fb8dc")+onR(d*.16,h*.5,d*.68,h*.2,w*.72,"#8fb8dc")+onR(d*.12,h*.24,d*.17,h*.1,w,"#ffe9a8")+onR(d*.71,h*.24,d*.17,h*.1,w,"#ffe9a8");
  for(const cx of [w*.22,w*.78]){ const [a,b]=P(cx,d,r+h*.02); s+=`<g transform="matrix(${C.toFixed(4)} .5 0 1 ${q(a)} ${q(b)})"><circle class="n" r="${q(r)}" style="fill:#24304a"/><circle class="n" r="${q(r*.5)}" style="fill:#b7c3d1"/></g>`; }
  return s; };
SIZE.calc1Car=[100,54,52];
// 속도계: v(0~1)만큼 바늘이 돌고, text가 숫자로 보여요
ART.calc1Dial=(w,d,h,o)=>{ const R=h*.38, q=v=>v.toFixed(1), [a,b]=P(w/2,d,h*.56), k=(-135+Math.max(0,Math.min(1,o.v||0))*270)*Math.PI/180; let t="";
  for(let i=0;i<=8;i++){ const g=(-135+i*33.75)*Math.PI/180; t+=`<path class="i" d="M${q(Math.sin(g)*R*.76)} ${q(-Math.cos(g)*R*.76)}L${q(Math.sin(g)*R*.94)} ${q(-Math.cos(g)*R*.94)}" style="fill:none;stroke:#35445f;stroke-width:${i%2?1.6:2.6}"/>`; }
  return cube(0,0,0,w,d,h,MAT.navy)+`<g transform="matrix(${C.toFixed(4)} .5 0 1 ${q(a)} ${q(b)})"><circle class="n" r="${q(R+3)}" style="fill:#24304a"/><circle class="n" r="${q(R)}" style="fill:#fbfdff"/>${t}<path class="i" d="M0 0L${q(Math.sin(k)*R*.84)} ${q(-Math.cos(k)*R*.84)}" style="fill:none;stroke:var(--bad);stroke-width:3.6"/><circle class="n" r="${q(R*.11)}" style="fill:#24304a"/></g>`+(o.text?word(o.text,"F",w/2,d,h*.56-R*.52,o.fs||h*.15,"#1c2940"):""); };
SIZE.calc1Dial=[96,24,96];

const [LIMIT,POWERD,SECOND]=(()=>{
  const fm=(v,n=2)=>String(+(+v).toFixed(n)).replace("-","−");
  // 그래프 도우미: 구간 a~b, 세로 lo~hi, 가로 한 칸 u, 세로 한 칸 v, zb는 위로 올리는 높이
  const GR=({a,b,lo,hi,u,v,zb=0,tk=1,yt=0})=>{
    const mid=(a+b)/2, X=x=>(x-mid)*u, pt=(x,y)=>{ const s=X(x); return [s,0,400+zb+v*y+s/2]; }, x0=Math.min(Math.max(0,a),b);
    const W=[{p:[pt(a,0),pt(b,0)],tone:"solid"},{p:[pt(x0,lo),pt(x0,hi)],tone:"solid"}];
    for(let i=Math.ceil(a);i<=b+1e-9;i+=tk){ const q=pt(i,0); W.push({p:[[q[0],0,q[2]-5],[q[0],0,q[2]+5]],tone:"solid"}); }
    if(yt) for(let j=Math.ceil(lo/yt)*yt;j<=hi;j+=yt) if(j){ const q=pt(x0,j); W.push({p:[[q[0]-5,0,q[2]-2.5],[q[0]+5,0,q[2]+2.5]],tone:"solid"}); }
    const seg=(x1,y1,x2,y2,tone="sun thick")=>({p:[pt(x1,y1),pt(x2,y2)],tone});
    const fn=(f,tone="acc thick",from=a,to=b,n=120)=>{ const out=[]; let cur=[]; for(let i=0;i<=n;i++){ const x=from+(to-from)*i/n, y=f(x); if(Number.isFinite(y)&&y>=lo-.2&&y<=hi+.2) cur.push(pt(x,y)); else { if(cur.length>1) out.push({p:cur,tone}); cur=[]; } } if(cur.length>1) out.push({p:cur,tone}); return out; };
    const dot=(id,x,y,tone="sun",r=9)=>{ const q=pt(x,y); return {id,...WHEEL,x:q[0]-r,y:-4,z:q[2]-r,w:2*r,d:4,h:2*r,tone}; };
    const lab=(id,x,y,text,dy=-30,tone="mute")=>{ const q=pt(x,y); return {id,x:q[0],y:0,z:q[2],dy,text,tone}; };
    return {W,pt,seg,fn,dot,lab,V:[pt(a,lo),pt(b,hi)]};
  };
  // 길 위의 자동차와 속도계. x0는 출발선, k는 1 m의 길이
  const road=({s,v,vmax,x0,k,m="acc",label,dlabel,dx=60,bars=[]})=>{
    const car={...part("calc1Car","car",x0+s*k,0,{m}),z:8}, dial=part("calc1Dial","dial",dx,-170,{v:v/vmax,text:fm(v,1)});
    return {B:[{id:"road",x:-290,y:-50,z:0,w:570,d:100,h:8,tone:"dark"},{id:"start",x:x0-3,y:-50,z:8,w:6,d:100,h:1,tone:"sun"},car,dial,...bars],L:[above(car,label,{tone:"sun"}),above(dial,dlabel,{tone:"sun"})],V:[[-290,-200,0],[280,60,0]]};
  };
  const DS=[1,.5,.1,.01,.001,.0001], par=v=>v<0?`(${fm(v,1)})`:fm(v,1);

  /* ───────── 1. 순간의 빠르기에 단계 더하기 ───────── */
  more(KEEP["speed"],{init:{sa:0,ct:0,bt:1},
    acts:{go1:(S,dt)=>{ if(S.ct>=4) S.ct=0; S.ct=Math.min(4,S.ct+dt*1.2); return S.ct<4; }},
    goals:[["구간마다 속도 비교하기",0],["속도계 읽기",1],["멈춘 순간 찾기",2]],
    steps:[
      {n:"구간별",k:"직접 해보기",h:"1초 구간마다 평균이 달라요",
       b:`<p>같은 1초라도 구간마다 간 거리가 달라요. 앞으로 갈수록 자동차가 빨라지는 걸 확인해요.</p>`,
       c:S=>{ const a=S.sa; return ctl(picks("1초 구간","sa",["0~1초","1~2초","2~3초","3~4초"],a))+`<p>${(a+1)**2} − ${a*a} = ${2*a+1} m를 1초 동안 갔으니 평균 <b>${2*a+1} m/s</b>예요. ${a<3?"다음 구간은 2 m/s 더 빨라요.":"처음 구간보다 7배 빨라요."}</p>`; },
       r:`평균은 구간 전체의 대표값이에요. 1초 안에서도 속도는 계속 변해요.`,
       hud:S=>[["구간",`${S.sa}~${S.sa+1}초`,0],["이동 거리",`${2*S.sa+1} m`,0],["평균 속도",`${2*S.sa+1} m/s`,1]],
       scene:S=>{ const a=S.sa, y1=a*a, y2=(a+1)**2, g=GR({a:0,b:4.6,lo:0,hi:16,u:80,v:20,yt:4});
         return {B:[g.dot("p1",a,y1,"sun"),g.dot("p2",a+1,y2,"bad")],W:[...g.W,...g.fn(x=>x*x),{p:[g.pt(a,y1),g.pt(a+1,y1),g.pt(a+1,y2)],tone:"bad"},g.seg(a,y1,a+1,y2)],L:[g.lab("run",a+.5,y1,"1초",30),g.lab("rise",a+1.35,(y1+y2)/2,`${y2-y1} m`,0,"bad")],V:g.V}; }},
      {n:"속도계",k:"직접 해보기",h:"속도계 바늘이 순간 속도예요",
       b:`<p>속도계는 <b>순간 속도</b>를 바로 보여 줘요. 2초에 4 m/s였던 것처럼, 이 차는 t초에 2t m/s예요.</p>`,
       c:S=>ctl(range("시간","ct",S.ct,0,4,.1,fm(S.ct,1)+"초","출발","4초")+playBtn("go1","달리기",16))+`<p>${fm(S.ct,1)}초에 속도계는 2 × ${fm(S.ct,1)} = <b>${fm(2*S.ct,1)} m/s</b>예요. 거리 그래프의 기울기와 같은 값이에요.</p>`,
       r:`많은 자동차의 속도계는 바퀴 쪽 회전을 재서 바늘을 움직여요.`,
       hud:S=>[["시간",fm(S.ct,1)+"초",0],["거리",fm(S.ct*S.ct)+" m",0],["속도계",fm(2*S.ct,1)+" m/s",1]],
       scene:S=>road({s:S.ct*S.ct,v:2*S.ct,vmax:8,x0:-215,k:27,label:`${fm(S.ct*S.ct)} m 지점`,dlabel:`속도계 ${fm(2*S.ct,1)}`})},
      {n:"멈춘 순간",k:"직접 해보기",h:"꼭대기에서는 속도가 0이에요",
       b:`<p>이번 차는 브레이크를 밟아요. t초에 간 거리는 <b>4t − t²</b> m예요. 가장 멀리 간 순간을 찾아봐요.</p>`,
       c:S=>{ const t=S.bt, m=4-2*t; return ctl(range("시간","bt",t,0,4,.25,fm(t)+"초","0초","4초"))+`<p>순간 속도는 4 − 2 × ${fm(t)} = <b>${fm(m)} m/s</b>예요. ${m>0?"접선이 오르막이라 아직 앞으로 가요.":m===0?"접선이 수평이에요. 잠깐 멈췄어요.":"접선이 내리막이라 뒤로 돌아와요."}</p>`; },
       r:`멈춘 순간에도 속도는 계속 바뀌는 중이에요. 그 변화는 마지막 레슨에서 읽어요.`,
       hud:S=>[["시간",fm(S.bt)+"초",0],["거리",fm(4*S.bt-S.bt*S.bt)+" m",0],["순간 속도",fm(4-2*S.bt)+" m/s",1]],
       scene:S=>{ const t=S.bt, y=4*t-t*t, m=4-2*t, g=GR({a:0,b:4.4,lo:0,hi:4.4,u:90,v:60,yt:1});
         return {B:[g.dot("now",t,y,m===0?"bad":"sun")],W:[...g.W,...g.fn(x=>4*x-x*x),[g.pt(t,0),g.pt(t,y)],g.seg(t-Math.min(.7,1.2/Math.max(1,Math.abs(m))),y-m*Math.min(.7,1.2/Math.max(1,Math.abs(m))),t+Math.min(.7,1.2/Math.max(1,Math.abs(m))),y+m*Math.min(.7,1.2/Math.max(1,Math.abs(m))))],L:[g.lab("v",t,y,`${fm(m)} m/s`,-34,m===0?"bad":"sun")],V:g.V}; }}
    ]});

  /* ───────── 2. 기울기가 알려 주는 것에 단계 더하기 ───────── */
  const CV=[["직선 y = 2x",x=>2*x,()=>2],["y = x²",x=>x*x,x=>2*x],["y = −x²",x=>-x*x,x=>-2*x]];
  more(KEEP["slope"],{init:{cv:1,qx:0},goals:[["휘는 정도 비교하기",0]],
    steps:[
      {n:"휘는 정도",k:"직접 해보기",h:"곡선마다 기울기의 변화가 달라요",
       b:`<p>곧은 선은 기울기가 늘 같아요. 곡선은 기울기가 변해요. 한 칸 오른쪽 점과 비교해 봐요.</p>`,
       c:S=>{ const [,f,d]=CV[S.cv], m1=d(S.qx), m2=d(S.qx+1); return ctl(picks("곡선","cv",CV.map(c=>c[0]),S.cv)+range("왼쪽 점","qx",S.qx,-1.5,1.5,.5,"x = "+fm(S.qx,1),"−1.5","1.5"))+`<p>기울기가 <b>${fm(m1)}</b>에서 <b>${fm(m2)}</b>로 바뀌어요. ${S.cv===0?"곧은 선은 휘지 않아요.":S.cv===1?"점점 가팔라지는 곡선이에요.":"기울기가 작아지는 위로 볼록한 곡선이에요."}</p>`; },
       r:`기울기가 얼마나 빨리 변하는지는 마지막 레슨에서 읽어요.`,
       hud:S=>{ const d=CV[S.cv][2]; return [["x",fm(S.qx,1)+" → "+fm(S.qx+1,1),0],["기울기",fm(d(S.qx))+" → "+fm(d(S.qx+1)),1]]; },
       scene:S=>{ const [,f,d]=CV[S.cv], x1=S.qx, x2=S.qx+1, r=.45, g=GR({a:-2,b:3,lo:-7,hi:7,u:90,v:20,yt:2});
         return {B:[g.dot("a1",x1,f(x1),"sun",8),g.dot("a2",x2,f(x2),"bad",8)],W:[...g.W,...g.fn(f),g.seg(x1-r,f(x1)-d(x1)*r,x1+r,f(x1)+d(x1)*r),g.seg(x2-r,f(x2)-d(x2)*r,x2+r,f(x2)+d(x2)*r,"bad thick")],L:[g.lab("m1",x1,f(x1),`기울기 ${fm(d(x1))}`,-36,"sun"),g.lab("m2",x2,f(x2),`기울기 ${fm(d(x2))}`,36,"bad")],V:g.V}; }}
    ]});

  /* ───────── 3. 한없이 가까이 ───────── */
  const LIM=(()=>{
    const HV=[1,.5,.1,.01,.001,0], XS=[0,.5,.9,.99,.999,1.001,1.01,1.1,1.5,2], XV=[2,1,.5,.1,.05,.01,.001];
    const f2=[x=>x*x+x, x=>x<2?1:2], fv=v=>v<1?fm(v,2):num(v), g3=x=>(x*x-1)/(x-1);
    const last3=i=>[0,1,2].map(k=>Math.max(0,i-2)+k).filter((k,j,a)=>a.indexOf(k)===j&&k<=i);
    const CN=["이어진 선","점 하나가 튄 선","계단","치솟는 선"], LV=["2","2","없음","없음"], FV=["2","3","2","없음"], OK=[1,0,0,0];
    const steps=[
      {n:"가까이",k:"직접 해보기",h:"3에 다가가면 x²은 어디로?",legend:SIM,
       b:`<p>x를 3에 점점 가까이 보내요. 그때 x²이 어디로 모이는지 보는 것이 <b>극한</b>이에요.</p>`,
       c:S=>{ const d=DS[S.d1], x=3-d; return ctl(range("3까지의 거리","d1",S.d1,0,5,1,String(d),"1","0.0001"))+table(["x","x²","9와의 차이"],last3(S.d1).map(i=>{ const xx=3-DS[i]; return [fm(xx,4),fm(xx*xx,8),fm(9-xx*xx,8)]; }))+`<p>거리가 ${d}이면 9와 ${fm(9-x*x,6)} 차이예요. 거리를 줄일수록 차이도 줄어요.</p>`; },
       r:`표로 어림하는 방법이에요. 값이 한 수로 모이는지 아닌지 직접 계산해서 확인해요.`,
       hud:S=>{ const x=3-DS[S.d1]; return [["x",fm(x,4),0],["x²",fm(x*x,6),0],["9와의 차이",fm(9-x*x,6),1]]; },
       scene:S=>{ const x=3-DS[S.d1], y=x*x, g=GR({a:0,b:4,lo:0,hi:16,u:90,v:20,yt:4});
         return {B:[g.dot("now",x,y,"sun")],W:[...g.W,...g.fn(t=>t*t),[g.pt(x,0),g.pt(x,y),g.pt(0,y)],{p:[g.pt(0,9),g.pt(3,9)],tone:"mute"}],L:[g.lab("tx",3,0,"x = 3",34),g.lab("ty",-.35,9,"9",0,"sun"),g.lab("val",x,y,`x² = ${fm(y,4)}`,-34,"sun")],V:g.V}; }},
      {n:"양쪽에서",k:"직접 해보기",h:"왼쪽과 오른쪽이 같아야 해요",legend:"계단 요금은 설명을 위해 만든 예시예요.",
       b:`<p>한 점에는 왼쪽과 오른쪽 두 길로 다가가요. 둘이 같은 곳에 닿아야 극한이 있어요.</p>`,
       c:S=>{ const d=DS[S.d2], f=f2[S.fn], v=y=>S.fn?num(1000*y)+"원":fm(y,4), near=d<=.01;
         return ctl(picks("함수","fn",["x² + x","계단 요금"],S.fn)+range("2까지의 거리","d2",S.d2,0,5,1,String(d),"1","0.0001"))+table(["거리","왼쪽 값","오른쪽 값"],last3(S.d2).slice(-1).map(i=>[DS[i],v(f(2-DS[i])),v(f(2+DS[i]))]))+`<p>${S.fn?"왼쪽 1,000원, 오른쪽 2,000원이라 <b>극한이 없어요</b>.":near?"양쪽 모두 <b>6</b>으로 모여서 극한이 있어요.":"아직 6과 차이가 커요. 더 줄여 봐요."}</p>`; },
       r:`뛰는 곳에서는 왼쪽과 오른쪽 극한을 따로 읽어요.`,
       hud:S=>{ const f=f2[S.fn], d=DS[S.d2], v=y=>S.fn?num(1000*y)+"원":fm(y,4); return [["거리",String(d),0],["왼쪽 값",v(f(2-d)),0],["오른쪽 값",v(f(2+d)),1]]; },
       scene:S=>{ const d=DS[S.d2], f=f2[S.fn], xl=2-d, xr=2+d, yl=f(xl), yr=f(xr), v=y=>S.fn?num(1000*y)+"원":fm(y,4);
         const g=S.fn?GR({a:0,b:4,lo:0,hi:2.6,u:90,v:100}):GR({a:0,b:3.6,lo:0,hi:13,u:95,v:22,yt:4}), W=[...g.W], B=[];
         if(S.fn){ W.push(g.seg(0,1,2,1,"acc thick"),g.seg(2,2,4,2,"acc thick")); B.push(g.dot("hole",2,1,"ghost thin",10),g.dot("end",2,2,"acc",8)); } else W.push(...g.fn(f2[0]),{p:[g.pt(0,6),g.pt(2,6)],tone:"mute"});
         B.push(g.dot("L",xl,yl,"sun",8),g.dot("R",xr,yr,"bad",8));
         return {B,W,L:[g.lab("lL",xl,yl,"왼쪽 "+v(yl),34,"sun"),g.lab("lR",xr,yr,"오른쪽 "+v(yr),-34,"bad")],V:g.V}; }},
      {n:"빈 구멍",k:"직접 해보기",h:"값이 없는 점 둘레를 살펴봐요",legend:SIM,
       b:`<p>(x² − 1) ÷ (x − 1)에 x = 1을 넣으면 0 ÷ 0이라 계산이 안 돼요. 그래프에는 <b>구멍</b>이 나요.</p>`,
       c:S=>{ const x=XS[S.xi], n=x*x-1, d=x-1; return ctl(range("x","xi",S.xi,0,9,1,fm(x,3),"0","2"))+`<p>(${fm(x,3)}² − 1) ÷ (${fm(x,3)} − 1) = ${fm(n,6)} ÷ ${fm(d,3)} = <b>${fm(g3(x),4)}</b>이에요. 1 둘레에서는 2로 모여요.</p>`; },
       r:`구멍이 있어도 둘레의 값은 잘 정해져요. 극한은 그 점의 값이 아니라 둘레의 값을 봐요.`,
       hud:S=>[["x",fm(XS[S.xi],3),0],["식의 값",fm(g3(XS[S.xi]),4),1],["x = 1일 때","값 없음",0]],
       scene:S=>{ const x=XS[S.xi], y=g3(x), g=GR({a:0,b:2.6,lo:0,hi:3.6,u:130,v:80});
         return {B:[g.dot("hole",1,2,"ghost thin",10),g.dot("now",x,y,"sun")],W:[...g.W,...g.fn(t=>t+1,"acc thick",0,2.5),[g.pt(x,0),g.pt(x,y),g.pt(0,y)]],L:[g.lab("val",x,y,fm(y,4),-34,"sun"),g.lab("hole",1,2,"x = 1: 값 없음",40,"bad")],V:g.V}; }},
      {n:"0 나누기",k:"직접 해보기",h:"0으로 못 나누는데 답이 나와요",legend:SIM,
       b:`<p>간격 h가 0이면 속도는 0 ÷ 0이에요. 그런데 속도는 4 m/s로 잘 나왔어요. 어떻게 된 걸까요?</p>`,
       c:S=>{ const h=HV[S.hi], n=(2+h)**2-4; return ctl(range("간격 h","hi",S.hi,0,5,1,h?String(h):"0","1","0"))+`<p>${h?`${fm(n,6)} ÷ ${h} = <b>${fm(n/h,4)}</b>이에요. 분자 4h + h²에서 h를 약분하면 4 + h예요.`:`0 ÷ 0은 계산할 수 없어요. 대신 h가 0에 아주 가까울 때 4 + h를 봐요.`}</p>`; },
       r:`그래서 극한은 h가 0일 때가 아니라 0에 가까울 때의 값을 말해요.`,
       hud:S=>{ const h=HV[S.hi], n=(2+h)**2-4; return [["분자",fm(n,6),0],["분모",String(h),0],["몫",h?fm(n/h,4):"계산 불가",1]]; },
       scene:S=>{ const h=HV[S.hi], n=(2+h)**2-4, A=part("monitor","num",-210,0,{text:fm(n,6),fs:20}), B=part("monitor","den",0,0,{text:String(h),fs:24}), Q=part("monitor","quo",210,0,h?{text:fm(n/h,4),fs:24}:{icon:"x",c:"#ff6b57",st:"bad"});
         return {B:[A,B,Q],L:[above(A,"분자 (2+h)² − 4"),above(B,"분모 h"),above(Q,h?"몫 = 4 + h":"몫 = ?",{tone:h?"sun":"bad"}),between("dv",A,B,"÷",{dy:-8}),between("eq",B,Q,"=",{dy:-8})],V:[[-300,-60,0],[300,60,120]]}; }},
      {n:"끝없이",k:"직접 해보기",h:"어디로도 모이지 않는 경우",legend:"막대 높이는 값이 10배가 될 때마다 같은 높이만큼 올라가요.",
       b:`<p>이번에는 x가 0에 가까워질 때 1 ÷ x²을 봐요. 분모가 작아지니 값은 어떻게 될까요?</p>`,
       c:S=>{ const x=XV[S.xi5], v=1/(x*x); return ctl(range("x","xi5",S.xi5,0,6,1,String(x),"2","0.001"))+`<p>1 ÷ ${x}² = <b>${fv(v)}</b>이에요. x가 0에 가까울수록 값이 끝없이 커져요.</p><p>한 수로 모이지 않으니 극한이 없어요.</p>`; },
       r:`∞(무한대)는 수가 아니에요. 끝없이 커진다는 뜻으로 쓰는 기호예요.`,
       hud:S=>{ const x=XV[S.xi5]; return [["x",String(x),0],["1 ÷ x²",fv(1/(x*x)),1]]; },
       scene:S=>{ const B=XV.map((x,i)=>part("bar","b"+i,-198+i*66,0,{w:48,d:48,h:22+(Math.log10(1/(x*x))+1)*30,m:i===S.xi5?"sun":"acc",grow:1,delay:i*30}));
         return {B,L:[above(B[S.xi5],fv(1/(XV[S.xi5]**2)),{tone:"sun"}),{id:"inf",x:B[6].x+B[6].w+36,y:B[6].y+B[6].d/2,z:B[6].h/2,dy:0,text:"끝이 없어요",tone:"bad"}],V:[[-230,-60,0],[230,60,240]]}; }},
      {n:"이어짐",k:"직접 해보기",h:"펜을 떼지 않고 그릴 수 있나요?",legend:EX,
       b:`<p>펜을 떼지 않고 그릴 수 있으면 <b>이어진 그래프</b>예요. 네 그래프에서 x = 1 둘레를 살펴봐요.</p>`,
       c:S=>ctl(picks("그래프","ci",CN,S.ci))+`<p>극한 ${LV[S.ci]}, 함수값 ${FV[S.ci]}. ${OK[S.ci]?"둘이 같아서 이어졌어요.":"펜을 떼야 해서 끊겼어요."}</p>`,
       r:`극한과 함수값이 같을 때 그 점에서 이어졌다(연속)고 해요.`,
       hud:S=>[["극한",LV[S.ci],0],["함수값",FV[S.ci],0],["이어짐",OK[S.ci]?"예":"아니요",1]],
       scene:S=>{ const g=GR({a:0,b:2.4,lo:0,hi:4.2,u:140,v:70}), c=S.ci, W=[...g.W], B=[];
         if(c<2) W.push(...g.fn(x=>x+1,"acc thick",0,2.2));
         if(c===0) B.push(g.dot("at",1,2,"sun"));
         if(c===1) B.push(g.dot("hole",1,2,"ghost thin",10),g.dot("at",1,3,"bad"));
         if(c===2){ W.push(g.seg(0,1,1,1,"acc thick"),g.seg(1,2,2.2,2,"acc thick")); B.push(g.dot("hole",1,1,"ghost thin",10),g.dot("at",1,2,"sun")); }
         if(c===3) W.push(...g.fn(x=>1/((x-1)**2),"acc thick",0,2.2),[g.pt(1,0),g.pt(1,4.2)]);
         return {B,W,L:[g.lab("x1",1,0,"x = 1",34)],V:g.V}; }},
      {n:"극한 기울기",k:"개념",h:"기울기도 극한으로 말해요",legend:SIM,
       b:`<p>한 점의 기울기는 평균 기울기에서 간격 h를 0에 보낸 <b>극한</b>이에요. x²의 x = 1에서 확인해요.</p>`,
       c:()=>table(["간격 h","평균 기울기"],[1,.1,.01,.001,-.001].map(h=>[fm(h,3),fm(((1+h)**2-1)/h,4)]))+`<p>h가 양쪽에서 0에 가까워지면 모두 <b>2</b>로 모여요. 그래서 기울기는 2예요.</p>`,
       r:`이 극한이 있는 점에서만 기울기를 말할 수 있어요. 뾰족한 점은 다음 레슨에서 만나요.`,
       hud:()=>[["x² 위의 점","x = 1",0],["기울기","2",1]],
       scene:()=>{ const g=GR({a:0,b:2.6,lo:0,hi:6.8,u:120,v:46,yt:2}), ln=(m,tone)=>g.seg(.7,1+m*(-.3),2.2,1+m*1.2,tone);
         return {B:[g.dot("a",1,1,"sun"),g.dot("b1",2,4,"bad",7),g.dot("b2",1.5,2.25,"bad",7)],W:[...g.W,...g.fn(x=>x*x),ln(3,"bad"),ln(2.5,"bad"),ln(2,"sun thick")],L:[g.lab("m1",2,4,"평균 기울기 3",-32,"bad"),g.lab("m0",2.2,3.4,"접선 기울기 2",38,"sun")],V:g.V}; }}
    ];
    return {id:"limit",title:"한없이 가까이",sub:"가까이 갈수록 값이 어디로 가는지 표로 직접 계산해 봐요.",legend:SIM,key:"극한 가까이 한없이 왼쪽 오른쪽 구멍 연속 발산 무한대 0으로 나누기",
      init:()=>({step:0,d1:2,fn:0,d2:2,xi:3,hi:2,xi5:3,ci:0}),enter:()=>{},acts:{},
      goals:[["표로 극한값 어림하기",0],["양쪽에서 다가가기",1],["구멍 난 식의 극한",2],["0 ÷ 0 이해하기",3],["끝없이 커지는 경우",4],["이어진 그래프 가려내기",5],["극한으로 기울기 말하기",6]],
      hud:S=>steps[S.step].hud(S),steps};
  })();

  /* ───────── 4. x의 거듭제곱을 미분하면 ───────── */
  const PW=(()=>{
    const XP=[-2,-1.5,-1,-.5,0,.5,1,1.5,2], RL=[["n × xⁿ⁻¹",n=>n*2**(n-1)],["xⁿ⁻¹",n=>2**(n-1)],["n × xⁿ",n=>n*2**n]], meas=n=>((2+1e-6)**n-2**n)/1e-6;
    const lin=(c,k)=>{ const m=2*c*k, e=c===1?"x²":c===-1?"−x²":c+"x²"; return {e,m}; };
    const cs=[1,2,3,-1], poly=x=>x**3-3*x+2, dpoly=x=>3*x*x-3;
    const pm=v=>v===0?"":v<0?` + ${fm(-v)}`:` − ${fm(v)}`;
    const steps=[
      {n:"x³ 기울기",k:"직접 해보기",h:"x³의 기울기는 어떤 모양일까요?",legend:SIM,
       b:`<p>x²의 기울기는 2x였어요. x³은 어떨까요? 점을 옮기며 접선의 기울기를 읽어 봐요.</p>`,
       c:S=>{ const x=XP[S.px1], m=3*x*x; return ctl(range("x","px1",S.px1,0,8,1,fm(x,1),"−2","2"))+`<p>x³의 기울기 3 × ${par(x)}² = <b>${fm(m)}</b>, x²의 기울기 2x = ${fm(2*x)}예요. ${x<0?"x³은 왼쪽에서도 오르막이에요.":x===0?"0에서는 둘 다 수평이에요.":m>2*x?"x³의 접선이 더 가팔라요.":"이 점에서는 x²의 접선이 더 가팔라요."}</p>`; },
       r:`기울기 3x²은 어디서나 0 이상이라 x³ 그래프는 내려가는 곳이 없어요.`,
       hud:S=>{ const x=XP[S.px1]; return [["x",fm(x,1),0],["x³",fm(x**3,3),0],["기울기 3x²",fm(3*x*x),1]]; },
       scene:S=>{ const x=XP[S.px1], y=x**3, m=3*x*x, r=Math.min(.6,3/Math.max(1,m)), g=GR({a:-2.6,b:2.6,lo:-9,hi:9,u:80,v:16,yt:3});
         return {B:[g.dot("now",x,y,"sun")],W:[...g.W,...g.fn(t=>t**3),g.seg(x-r,y-m*r,x+r,y+m*r)],L:[g.lab("m",x,y,`기울기 ${fm(m)}`,y>=0?36:-36,"sun")],V:g.V}; }},
      {n:"부피 늘리기",k:"직접 해보기",h:"정육면체를 키우면 3x²이 보여요",legend:"노랑은 면, 검정은 모서리, 빨강은 꼭짓점이에요.",
       b:`<p>한 변이 x인 정육면체를 h만큼 키워요. 늘어난 부피는 면 3개, 모서리 3개, 꼭짓점 1개예요.</p>`,
       c:S=>{ const x=S.cx+1, h=S.ch, f=3*x*x*h, e=3*x*h*h, k=h**3, t=f+e+k; return ctl(picks("처음 한 변 x","cx",["1","2","3"],S.cx)+range("키우는 두께 h","ch",h,.25,1,.25,fm(h),"0.25","1"))+`<p>면 ${fm(f)} + 모서리 ${fm(e)} + 꼭짓점 ${fm(k,3)} = ${fm(t,3)}. h로 나누면 <b>${fm(t/h,3)}</b>이에요.</p><p>h를 줄이면 3x² = ${3*x*x}만 남아요.</p>`; },
       r:`모서리와 꼭짓점은 h²과 h³이라 h가 작아지면 훨씬 빨리 사라져요.`,
       hud:S=>{ const x=S.cx+1, h=S.ch, t=(x+h)**3-x**3; return [["늘어난 부피",fm(t,3),0],["÷ h",fm(t/h,3),1],["3x²",String(3*x*x),0]]; },
       scene:S=>{ const x=S.cx+1, h=S.ch, sc=34, X=x*sc, H=h*sc, o=-70, B=[{id:"c0",x:o,y:o,z:0,w:X,d:X,h:X,tone:"acc"},{id:"fx",x:o+X,y:o,z:0,w:H,d:X,h:X,tone:"sun"},{id:"fy",x:o,y:o+X,z:0,w:X,d:H,h:X,tone:"sun"},{id:"fz",x:o,y:o,z:X,w:X,d:X,h:H,tone:"sun"},{id:"exy",x:o+X,y:o+X,z:0,w:H,d:H,h:X,tone:"dark"},{id:"exz",x:o+X,y:o,z:X,w:H,d:X,h:H,tone:"dark"},{id:"eyz",x:o,y:o+X,z:X,w:X,d:H,h:H,tone:"dark"},{id:"co",x:o+X,y:o+X,z:X,w:H,d:H,h:H,tone:"bad"}];
         return {B,L:[{id:"t0",x:o+X/2,y:o+X/2,z:X+H,dy:-30,text:`x³ = ${x**3}`,tone:"mute"},{id:"t1",x:o+X+H,y:o+X/2,z:X/2,dy:36,text:`3x²h = ${fm(3*x*x*h)}`,tone:"sun"}],V:[[o,o,0],[o+4*sc+10,o+4*sc+10,0],[o,o,4*sc+10]]}; }},
      {n:"패턴 찾기",k:"직접 해보기",h:"기울기 값들에서 규칙을 찾아요",legend:"x = 2에서 간격 0.000001로 잰 기울기예요.",
       b:`<p>x = 2에서 xⁿ의 기울기를 작은 간격으로 재 봤어요. 어떤 규칙일까요?</p>`,
       c:S=>{ const [nm,f]=RL[S.pt], rows=[2,3,4].map(n=>[n,fm(meas(n),2),fm(f(n),0),Math.abs(meas(n)-f(n))<.01?"맞아요":"달라요"]), ok=rows.every(r=>r[3]==="맞아요"); return ctl(picks("규칙을 골라 봐요","pt",RL.map(r=>r[0]),S.pt))+table(["n","잰 값","규칙","비교"],rows)+`<p>${ok?"모두 맞아요. <b>n을 앞에 곱하고 지수는 1 줄여요</b>.":"어긋난 줄이 있어요. 다른 규칙을 골라 봐요."}</p>`; },
       r:`x > 0에서 √x = x^(1/2)도 같은 규칙이에요.`,
       hud:S=>[["고른 규칙",RL[S.pt][0],0],["n = 5일 때",fm(RL[S.pt][1](5),0),0],["잰 값",fm(meas(5),1),1]],
       scene:S=>{ const f=RL[S.pt][1], B=[], L=[]; [2,3,4,5].forEach((n,i)=>{ const x=-165+i*110, ok=Math.abs(meas(n)-f(n))<.01, a=part("bar","m"+i,x-22,0,{w:36,d:40,h:Math.max(5,meas(n)*1.4),m:"acc",grow:1}), b=part("bar","r"+i,x+22,0,{w:36,d:40,h:Math.max(5,f(n)*1.4),m:ok?"sun":"bad",grow:1}); B.push(a,b); L.push(under(a,`n = ${n}`,{dy:46,id:"un"+i})); });
         return {B,L:[...L,{id:"hint",x:-150,y:0,z:210,dy:0,text:"왼쪽 막대는 잰 값, 오른쪽 막대는 규칙",tone:"mute"}],V:[[-240,-60,0],[250,60,170]]}; }},
      {n:"상수 곱",k:"직접 해보기",h:"곱한 수는 앞에, 더한 수는 사라져요",legend:SIM,
       b:`<p>그래프를 c배로 늘이면 기울기도 c배예요. 위아래로 옮겨도 기울기는 그대로예요.</p>`,
       c:S=>{ const c=cs[S.cc], k=S.ck*2, {e,m}=lin(c,1); return ctl(picks("곱하는 수 c","cc",cs.map(v=>String(v).replace("-","−")),S.cc)+picks("위로 올리기","ck",["0","2"],S.ck))+`<p>x = 1에서 y = ${e}${k?" + 2":""}의 기울기는 ${par(c)} × 2 × 1 = <b>${fm(m)}</b>이에요. 더한 2는 기울기에 영향이 없어요.</p>`; },
       r:`상수 하나만 있는 y = 5 같은 식은 어디서나 평평해서 기울기가 0이에요.`,
       hud:S=>{ const c=cs[S.cc]; return [["식",lin(c,1).e+(S.ck?" + 2":""),0],["x","1",0],["기울기",fm(2*c),1]]; },
       scene:S=>{ const c=cs[S.cc], k=S.ck*2, x=1, f=t=>c*t*t+k, m=2*c*x, r=.45, g=GR({a:-2,b:2,lo:-3,hi:9,u:100,v:26,yt:3});
         return {B:[g.dot("now",x,f(x),"sun")],W:[...g.W,...g.fn(t=>t*t,"mute"),...g.fn(f),g.seg(x-r,f(x)-m*r,x+r,f(x)+m*r)],L:[g.lab("m",x,f(x),`기울기 ${fm(m)}`,f(x)>=0?-36:36,"sun")],V:g.V}; }},
      {n:"더하기",k:"직접 해보기",h:"항마다 따로 미분해서 더해요",legend:SIM,
       b:`<p>x³ − 3x + 2는 세 항의 합이에요. 항마다 따로 미분해서 더하면 돼요.</p>`,
       c:S=>{ const x=XP[S.px5], m=dpoly(x); return ctl(range("x","px5",S.px5,0,8,1,fm(x,1),"−2","2"))+`<p>3 × ${par(x)}² − 3 + 0 = <b>${fm(m)}</b>이에요. ${m===0?"기울기 0이라 접선이 수평이에요.":m>0?"접선이 오르막이에요.":"접선이 내리막이에요."}</p>`; },
       r:`기울기가 0이 되는 곳은 3장에서 가장 큰 값과 작은 값을 찾는 데 써요.`,
       hud:S=>{ const x=XP[S.px5]; return [["x",fm(x,1),0],["x³ − 3x + 2",fm(poly(x),3),0],["기울기",fm(dpoly(x)),1]]; },
       scene:S=>{ const x=XP[S.px5], y=poly(x), m=dpoly(x), r=Math.min(.5,3/Math.max(1,Math.abs(m))), g=GR({a:-2.4,b:2.4,lo:-1,hi:9,u:80,v:28,yt:2});
         return {B:[g.dot("now",x,y,m===0?"bad":"sun")],W:[...g.W,...g.fn(poly),g.seg(x-r,y-m*r,x+r,y+m*r)],L:[g.lab("m",x,y,`기울기 ${fm(m)}`,y>4?36:-36,m===0?"bad":"sun")],V:g.V}; }},
      {n:"접선 식",k:"직접 해보기",h:"기울기를 알면 접선의 식이 나와요",legend:SIM,
       b:`<p>접선은 점 (a, f(a))를 지나고 기울기가 f′(a)인 직선이에요. y = x³에서 식을 써 봐요.</p>`,
       c:S=>{ const a=XP[S.ta*2], y=a**3, m=3*a*a, b=-2*a**3; return ctl(picks("점의 x","ta",["−2","−1","0","1","2"],S.ta))+`<p>${a===0?"기울기 3 × 0² = 0이에요. 접선은 x축과 같은 <b>y = 0</b>이에요.":`점 (${fm(a,0)}, ${fm(y,0)})의 기울기는 3 × ${fm(a,0)}² = ${m}이에요. y${pm(y)} = ${m}(x${pm(a)})를 정리하면 <b>y = ${m}x ${b<0?"−":"+"} ${Math.abs(b)}</b>이에요.`}</p>`; },
       r:`접선은 그 점 아주 가까이에서 곡선과 거의 겹치는 직선이에요.`,
       hud:S=>{ const a=XP[S.ta*2]; return [["점",`(${fm(a,0)}, ${fm(a**3,0)})`,0],["기울기",String(3*a*a),1]]; },
       scene:S=>{ const a=XP[S.ta*2], y=a**3, m=3*a*a, r=Math.min(.9,4/Math.max(1,m)), g=GR({a:-2.6,b:2.6,lo:-9,hi:9,u:80,v:16,yt:3});
         return {B:[g.dot("now",a,y,"sun")],W:[...g.W,...g.fn(t=>t**3),g.seg(a-r,y-m*r,a+r,y+m*r)],L:[g.lab("m",a,y,`기울기 ${m}`,y>=0?36:-36,"sun")],V:g.V}; }},
      {n:"뾰족한 곳",k:"직접 해보기",h:"규칙이 통하지 않는 곳도 있어요",legend:SIM,
       b:`<p>꺾인 점은 어떨까요? |x|와 x²을 견주며 0에 다가가요.</p>`,
       c:S=>{ const d=DS[S.pd], l=S.pf?-1:-d, r=S.pf?1:d; return ctl(picks("그래프","pf",["x²","|x|"],S.pf)+range("0까지의 거리","pd",S.pd,0,4,1,String(d),"1","0.001"))+table(["거리","왼쪽 기울기","오른쪽 기울기"],[[d,fm(l,3),fm(r,3)]])+`<p>${S.pf?"왼쪽 −1, 오른쪽 1이라 <b>미분할 수 없어요</b>.":"양쪽 모두 0으로 모여요. 기울기는 0이에요."}</p>`; },
       r:`꺾인 점에서는 왼쪽과 오른쪽 기울기가 달라서 기울기를 정할 수 없어요.`,
       hud:S=>{ const d=DS[S.pd]; return [["거리",String(d),0],["왼쪽",fm(S.pf?-1:-d,3),0],["오른쪽",fm(S.pf?1:d,3),1]]; },
       scene:S=>{ const d=DS[S.pd], f=S.pf?Math.abs:t=>t*t, ml=S.pf?-1:-d, mr=S.pf?1:d, g=GR({a:-2,b:2,lo:0,hi:4.4,u:100,v:60});
         return {B:[g.dot("o",0,0,"acc",8),g.dot("L",-d,f(-d),"bad",7),g.dot("R",d,f(d),"sun",7)],W:[...g.W,...g.fn(f),g.seg(0,0,-1.3,ml*-1.3,"bad thick"),g.seg(0,0,1.3,mr*1.3,"sun thick")],L:[g.lab("pl",-1.3,-ml*1.3,`왼쪽 ${fm(ml,3)}`,-34,"bad"),g.lab("pr",1.3,mr*1.3,`오른쪽 ${fm(mr,3)}`,-34,"sun")],V:g.V}; }}
    ];
    return {id:"powerd",title:"x의 거듭제곱을 미분하면",sub:"x²과 x³의 기울기에서 규칙을 찾고, 직접 계산해 봐요.",legend:SIM,key:"미분 거듭제곱 지수 상수배 합의 법칙 다항식 접선 미분할 수 없는 점",
      init:()=>({step:0,px1:6,cx:1,ch:.5,pt:0,cc:1,ck:0,px5:7,ta:3,pf:1,pd:2}),enter:()=>{},acts:{},
      goals:[["x³의 기울기 알기",0],["부피로 3x² 보기",1],["지수 규칙 찾기",2],["상수 곱과 더하기 규칙",3],["다항식 미분하기",4],["접선의 식 쓰기",5],["미분할 수 없는 곳",6]],
      hud:S=>steps[S.step].hud(S),steps};
  })();

  /* ───────── 5. 빠르기의 빠르기 ───────── */
  const SEC=(()=>{
    const CS=[["가속해요","s = t²",t=>t*t,t=>2*t,2],["일정하게 가요","s = 4t",t=>4*t,()=>4,0],["브레이크를 밟아요","s = 8t − t²",t=>8*t-t*t,t=>8-2*t,-2]];
    const FS=[["t²","2t","2",t=>t*t,t=>2*t,()=>2],["t³","3t²","6t",t=>t**3,t=>3*t*t,t=>6*t],["t⁴","4t³","12t²",t=>t**4,t=>4*t**3,t=>12*t*t],["2t³ + t","6t² + 1","12t",t=>2*t**3+t,t=>6*t*t+1,t=>12*t]];
    const sc7=t=>t**3-6*t*t+9*t, v7=t=>3*t*t-12*t+9, a7=t=>6*t-12;
    const vp=t=>t<4?3*t:t<8?12:12-4*(t-8), ph=t=>t<4?0:t<8?1:2, PN=["가속","일정","브레이크"], PA=[3,0,-4], T5=[.5,1.5,2.5,3.5,4.5,5.5,6.5,7.5,8.5,9.5,10.5];
    const steps=[
      {n:"세 그래프",k:"직접 해보기",h:"거리, 속도, 가속을 위아래로 봐요",legend:"세 그래프의 세로 눈금은 서로 달라요. s = t³이에요.",
       b:`<p>거리를 미분하면 속도, 속도를 한 번 더 미분하면 <b>가속</b>이에요. 같은 시각이 위아래로 맞춰져 있어요.</p>`,
       c:S=>{ const t=S.t1; return ctl(range("시간 t","t1",t,0,2,.5,fm(t,1)+"초","0초","2초"))+`<p>${fm(t,1)}초에 거리 ${fm(t**3,3)} m, 속도 ${fm(3*t*t,3)} m/s, 가속 <b>${fm(6*t,3)} m/s²</b>예요.</p><p>속도는 거리 그래프의 기울기, 가속은 속도 그래프의 기울기예요.</p>`; },
       r:`가속의 단위 m/s²은 1초마다 속도가 몇 m/s씩 늘어나는지를 말해요.`,
       hud:S=>{ const t=S.t1; return [["거리",fm(t**3,3)+" m",0],["속도",fm(3*t*t,3)+" m/s",0],["가속",fm(6*t,3)+" m/s²",1]]; },
       scene:S=>{ const t=S.t1, P3=[[x=>x**3,8,0,"거리 s",acc=>3*t*t],[x=>3*x*x,12,140,"속도 v",()=>6*t],[x=>6*x,12,280,"가속 a",()=>0]], B=[], W=[], L=[], V=[], gs=[];
         P3.forEach(([f,hi,zb,nm,sl],i)=>{ const g=GR({a:0,b:2.4,lo:0,hi,u:120,v:80/hi,zb}); gs.push(g); W.push(...g.W,...g.fn(f,"acc thick",0,2)); B.push(g.dot("d"+i,t,f(t),["acc","sun","bad"][i],8)); L.push(g.lab("n"+i,0,hi,nm,-26),g.lab("v"+i,t,f(t),fm(f(t),3),-30,"sun")); V.push(...g.V); if(i<2) W.push(g.seg(t-.25,f(t)-sl()*.25,t+.25,f(t)+sl()*.25)); });
         W.push([gs[0].pt(t,0),gs[2].pt(t,12)]); return {B,W,L,V}; }},
      {n:"가속하는 차",k:"직접 해보기",h:"가속은 1초마다 늘어나는 속도예요",legend:"뒤쪽 막대는 1초, 2초, 3초, 4초 때의 속도예요.",
       b:`<p>가속이 일정하면 1초마다 속도가 같은 양씩 늘어요.</p>`,
       c:S=>{ const t=S.t2; return ctl(picks("가속","ac2",["1 m/s²","2 m/s²","3 m/s²","4 m/s²"],S.ac2)+range("시간","t2",t,0,4,.1,fm(t,1)+"초","출발","4초")+playBtn("go2","달리기",16))+`<p>속도 ${S.ac2+1} × ${fm(t,1)} = <b>${fm((S.ac2+1)*t,1)} m/s</b>, 거리 ${fm((S.ac2+1)*t*t/2,1)} m예요.</p>`; },
       r:`힘과 가속은 motion 앱에서 이어져요.`,
       hud:S=>{ const a=S.ac2+1, t=S.t2; return [["가속",a+" m/s²",0],["속도",fm(a*t,1)+" m/s",1],["거리",fm(a*t*t/2,1)+" m",0]]; },
       scene:S=>{ const a=S.ac2+1, t=S.t2, bars=[1,2,3,4].map(k=>part("bar","b"+k,-200+(k-1)*65,-170,{w:40,d:40,h:Math.max(5,a*k*5),m:t>=k?"sun":"steel",grow:1}));
         return road({s:a*t*t/2,v:a*t,vmax:16,x0:-215,k:13,label:`${fm(a*t*t/2,1)} m 지점`,dlabel:`속도 ${fm(a*t,1)}`,dx:200,bars}); }},
      {n:"휘는 방향",k:"직접 해보기",h:"거리 그래프의 휨이 가속을 알려요",legend:EX,
       b:`<p>거리 그래프가 휜 모양을 보면 가속인지 브레이크인지 알 수 있어요. 운전을 골라 비교해 봐요.</p>`,
       c:S=>{ const [nm,eq,f,d,a]=CS[S.cs]; return ctl(picks("어떤 운전일까요?","cs",CS.map(c=>c[0]),S.cs))+`<p>${eq}에서 t = 1의 기울기는 <b>${fm(d(1))}</b>, t = 3은 <b>${fm(d(3))}</b>예요. ${a>0?"기울기가 커지니 아래로 볼록(U 모양)이에요.":a===0?"기울기가 그대로라 곧은 선이에요.":"기울기가 작아지니 위로 볼록(∩ 모양)이에요."}</p>`; },
       r:`아래로 볼록, 위로 볼록은 그릇의 입이 위로 열렸는지 닫혔는지를 말해요.`,
       hud:S=>{ const [,,,d,a]=CS[S.cs]; return [["가속",fm(a)+" m/s²",1],["t = 1의 속도",fm(d(1))+" m/s",0],["t = 3의 속도",fm(d(3))+" m/s",0]]; },
       scene:S=>{ const [,,f,d]=CS[S.cs], g=GR({a:0,b:4.4,lo:0,hi:17,u:80,v:18,yt:4}), r=.5;
         return {B:[g.dot("a1",1,f(1),"sun",8),g.dot("a3",3,f(3),"bad",8)],W:[...g.W,{p:[g.pt(0,0),g.pt(4,16)],tone:"mute"},...g.fn(f),g.seg(1-r,f(1)-d(1)*r,1+r,f(1)+d(1)*r),g.seg(3-r,f(3)-d(3)*r,3+r,f(3)+d(3)*r,"bad thick")],L:[g.lab("m1",1,f(1),`기울기 ${fm(d(1))}`,-34,"sun"),g.lab("m3",3,f(3),`기울기 ${fm(d(3))}`,36,"bad")],V:g.V}; }},
      {n:"변곡점",k:"직접 해보기",h:"휘는 방향이 바뀌는 곳을 찾아요",legend:SIM,
       b:`<p>거리 t³ − 6t² + 9t(m)는 위로 볼록하다가 아래로 볼록으로 바뀌어요. 그 점을 찾아봐요.</p>`,
       c:S=>{ const t=S.t4, a=a7(t); return ctl(range("시간 t","t4",t,0,4,.25,fm(t)+"초","0초","4초"))+`<p>가속 6 × ${fm(t)} − 12 = <b>${fm(a)}</b>이에요. ${a>0?"가속이 양수라 아래로 볼록이에요.":a<0?"가속이 음수라 위로 볼록이에요.":"휘는 방향이 바뀌는 <b>변곡점</b>이에요."}</p>`; },
       r:`이 차의 변곡점(t = 2)에서 속도는 −3 m/s로 가장 작아요. 속도 그래프의 바닥이에요.`,
       hud:S=>{ const t=S.t4; return [["거리",fm(sc7(t))+" m",0],["속도",fm(v7(t))+" m/s",0],["가속",fm(a7(t))+" m/s²",1]]; },
       scene:S=>{ const t=S.t4, y=sc7(t), m=v7(t), a=a7(t), r=.45, g=GR({a:0,b:4.4,lo:-1,hi:5,u:110,v:50});
         return {B:[g.dot("hole",2,2,"ghost thin",12),g.dot("now",t,y,a>0?"sun":a<0?"bad":"acc")],W:[...g.W,...g.fn(sc7),g.seg(t-r,y-m*r,t+r,y+m*r)],L:[g.lab("up",1,5,"위로 볼록",-24,"bad"),g.lab("dn",3,5,"아래로 볼록",-24,"sun"),g.lab("pv",2,2,"변곡점 t = 2",44,"mute")],V:g.V}; }},
      {n:"구간 읽기",k:"직접 해보기",h:"속도 그래프의 기울기로 구간을 읽어요",legend:EX,
       b:`<p>속도 그래프의 기울기가 가속이에요. 오르막이면 가속, 수평이면 일정, 내리막이면 브레이크예요.</p>`,
       c:S=>{ const t=T5[S.t5], p=ph(t); return ctl(range("시각","t5",S.t5,0,10,1,fm(t,1)+"초","0.5초","10.5초"))+`<p>그래프가 ${["오르막","수평","내리막"][p]}이라 <b>${PN[p]}</b> 구간이에요. 속도 ${fm(vp(t))} m/s, 가속 ${fm(PA[p])} m/s²예요.</p>`; },
       r:`브레이크를 밟아도 차는 앞으로 가요. 가속이 음수라는 건 속도가 줄어든다는 뜻이에요.`,
       hud:S=>{ const t=T5[S.t5], p=ph(t); return [["구간",PN[p],1],["속도",fm(vp(t))+" m/s",0],["가속",fm(PA[p])+" m/s²",0]]; },
       scene:S=>{ const t=T5[S.t5], p=ph(t), g=GR({a:0,b:11.6,lo:0,hi:14,u:36,v:20,yt:4}), pc=[[0,0,4,12],[4,12,8,12],[8,12,11,0]];
         return {B:[g.dot("now",t,vp(t),"sun")],W:[...g.W,g.seg(0,0,4,12,"acc thick"),g.seg(4,12,8,12,"acc thick"),g.seg(8,12,11,0,"acc thick"),g.seg(...pc[p],"sun thick"),[g.pt(t,0),g.pt(t,vp(t))]],L:[g.lab("ph",t,vp(t),`${PN[p]} ${PA[p]>0?"+":""}${fm(PA[p])}`,-34,"sun")],V:g.V}; }},
      {n:"두 번 미분",k:"직접 해보기",h:"규칙을 두 번 쓰면 가속이 나와요",legend:SIM,
       b:`<p>거리를 미분하면 속도, 속도를 또 미분하면 가속이에요. 이걸 <b>두 번 미분</b>이라 하고 s″로 써요.</p>`,
       c:S=>{ const [,,,fs,fv2,fa]=FS[S.fi], t=S.t6; return ctl(picks("거리 식 s","fi",FS.map(f=>f[0]),S.fi)+range("시각 t","t6",t,0,4,1,"t = "+t,"0","4"))+`<p>t = ${t}일 때 거리 ${fm(fs(t),0)}, 속도 ${fm(fv2(t),0)}, 가속 <b>${fm(fa(t),0)}</b>이에요.</p>`; },
       r:`두 번 미분해도 규칙은 같아요. 지수를 앞으로 곱하고 1을 줄이는 일을 두 번 해요.`,
       hud:S=>{ const [,,,fs,fv2,fa]=FS[S.fi], t=S.t6; return [["거리 s",fm(fs(t),0),0],["속도 s′",fm(fv2(t),0),0],["가속 s″",fm(fa(t),0),1]]; },
       scene:S=>{ const [a,b,c,fs,fv2,fa]=FS[S.fi], t=S.t6, A=part("monitor","ms",-210,0,{text:a,fs:20}), B=part("monitor","mv",0,0,{text:b,fs:20}), Cc=part("monitor","ma",210,0,{text:c,fs:20});
         return {B:[A,B,Cc],L:[above(A,`${fm(fs(t),0)} m`,{tone:"sun"}),above(B,`${fm(fv2(t),0)} m/s`,{tone:"sun"}),above(Cc,`${fm(fa(t),0)} m/s²`,{tone:"sun"}),under(A,"거리 s"),under(B,"속도 s′"),under(Cc,"가속 s″"),between("d1",A,B,"미분",{dy:-10,tone:"mute"}),between("d2",B,Cc,"미분",{dy:-10,tone:"mute"})],W:[{...link(A,B),flow:go2(1.6)},{...link(B,Cc),flow:go2(1.6)}],V:[[-300,-60,0],[300,60,140]]}; }},
      {n:"되돌아옴",k:"직접 해보기",h:"앞으로 갔다가 뒤로 돌아와요",legend:SIM,
       b:`<p>이 차는 s = t³ − 6t² + 9t(m)로 움직여요. 앞으로 갔다가 멈추고, 뒤로 돌아왔다가 다시 앞으로 가요.</p>`,
       c:S=>{ const t=S.t7, v=v7(t); return ctl(range("시간","t7",t,0,4,.05,fm(t)+"초","출발","4초")+playBtn("go3","움직이기",16))+`<p>${fm(t)}초에 거리 ${fm(sc7(t))} m, 속도 <b>${fm(v)} m/s</b>예요. ${Math.abs(v)<.06?"멈추는 순간이에요. 방향이 바뀌어요.":v>0?"앞으로 가요.":"뒤로 돌아와요."}</p>`; },
       r:`속도의 부호가 방향이에요. 부호가 바뀌는 순간 속도는 0이고, 차는 그때 방향을 바꿔요.`,
       hud:S=>{ const t=S.t7; return [["거리",fm(sc7(t))+" m",0],["속도",fm(v7(t))+" m/s",1],["가속",fm(a7(t))+" m/s²",0]]; },
       scene:S=>{ const t=S.t7, v=v7(t), s=sc7(t); return road({s,v:Math.abs(v),vmax:9,x0:-200,k:60,m:Math.abs(v)<.06?"sun":v>0?"acc":"bad",label:`${fm(s)} m 지점`,dlabel:`빠르기 ${fm(Math.abs(v),1)}`}); }}
    ];
    return {id:"second",title:"빠르기의 빠르기",sub:"거리, 속도, 가속을 그래프로 읽고 두 번 미분해 봐요.",legend:SIM,key:"가속 가속도 두 번 미분 변곡점 위로 볼록 아래로 볼록 속도 그래프",
      init:()=>({step:0,t1:1,ac2:1,t2:0,cs:0,t4:.5,t5:2,fi:1,t6:2,t7:.5}),enter:()=>{},
      acts:{go2:(S,dt)=>{ if(S.t2>=4) S.t2=0; S.t2=Math.min(4,S.t2+dt*1.2); return S.t2<4; },go3:(S,dt)=>{ if(S.t7>=4) S.t7=0; S.t7=Math.min(4,S.t7+dt*.9); return S.t7<4; }},
      goals:[["세 그래프 겹쳐 보기",0],["가속의 뜻",1],["휘는 방향 읽기",2],["변곡점 찾기",3],["가속과 브레이크 구간",4],["두 번 미분하기",5],["되돌아오는 움직임",6]],
      hud:S=>steps[S.step].hud(S),steps};
  })();

  return [LIM,PW,SEC];
})();
