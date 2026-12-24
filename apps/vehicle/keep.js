/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";
const MODEL="단순하게 만든 모델로 실제 계산한 값이에요.", GAP=`<div style="height:10px"></div>`, G0=9.81;
const num=(v,d=0)=>Number(v.toFixed(d)).toLocaleString("ko-KR",{minimumFractionDigits:d,maximumFractionDigits:d});
const RECT=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]];
// (cx,cz)가 가운데인 납작한 상자. rot으로 기울일 수 있어요.
const slab=(id,cx,cz,w,h,o)=>({id,x:cx-w/2,z:cz-h/2,w,h,axis:"y",p:RECT,...o});
const disc=(id,cx,cz,r,o)=>({id,x:cx-r,z:cz-r,w:2*r,h:2*r,...WHEEL,...o});
// 물(앞면 y=YF)에 뜬 물건: 윤곽을 물 높이 wl에서 잘라 위쪽은 물 위에 얹고, 잠긴 쪽은 물 앞면에 그려요.
const YF=62, cutZ=(P,wl,up)=>P.flatMap((a,i)=>{ const b=P[(i+1)%P.length], s=up?1:-1, p=(a[1]-wl)*s, q=(b[1]-wl)*s, o=p>=0?[a]:[]; if(p*q<0) o.push([a[0]+(b[0]-a[0])*p/(p-q),wl]); return o; });
const dip=(id,P,wl,{t=44,face,fs,...o})=>{ const z=P.map(p=>p[1]), lo=Math.min(...z), hi=Math.max(...z), low=wl-lo>hi-wl, B=[]; if(hi>wl+.5) B.push(prism(id,cutZ(P,wl,true),{y:YF-t,t,...o,...(low?{}:{face,fs})})); if(lo<wl-.5) B.push(prism(id+"u",cutZ(P,wl,false),{y:YF,t:2,...o,...(low?{face,fs}:{})})); return B; };
const quad=(x,z,w,h)=>[[x,z],[x+w,z],[x+w,z+h],[x,z+h]];
const person=(id,x,y,z,s=1,tone="sun")=>[{id,x:x-8*s,y:y-8*s,z,w:16*s,d:16*s,h:24*s,...CYL,tone},{id:id+"h",x:x-6*s,y:y-6*s,z:z+24*s,w:12*s,d:12*s,h:11*s,...CYL}];

/* ═════════ 1. 다리가 버티는 힘 ═════════ */
const L1=(()=>{
  // 폭 30cm 나무판의 가운데에 60kg 사람이 섰을 때 처지는 길이(m)
  const sag=(L,cm)=>60*G0*L**3/(48*1e10*.3*(cm/100)**3/12);
  /* 워런 트러스: 길이 20m, 아래 칸 4개. 마디마다 힘의 합이 0이라는 식 18개를 풀어요. 누르는 힘은 음수예요. */
  const truss=(H,at,W)=>{
    const N=[0,5,10,15,20].map(x=>[x,0]).concat([2.5,7.5,12.5,17.5].map(x=>[x,H])), M=[[0,1],[1,2],[2,3],[3,4],[5,6],[6,7],[7,8],[0,5],[5,1],[1,6],[6,2],[2,7],[7,3],[3,8],[8,4]];
    const A=Array.from({length:18},()=>Array(19).fill(0)); M.forEach(([a,b],m)=>{ const dx=N[b][0]-N[a][0], dz=N[b][1]-N[a][1], l=Math.hypot(dx,dz); A[2*a][m]=dx/l; A[2*a+1][m]=dz/l; A[2*b][m]=-dx/l; A[2*b+1][m]=-dz/l; });
    A[0][15]=1; A[1][16]=1; A[9][17]=1; A[2*at+1][18]=W;
    for(let i=0;i<18;i++){ let p=i; for(let r=i;r<18;r++) if(Math.abs(A[r][i])>Math.abs(A[p][i])) p=r; [A[i],A[p]]=[A[p],A[i]]; for(let r=0;r<18;r++) if(r!==i){ const f=A[r][i]/A[i][i]; if(f) for(let c=i;c<19;c++) A[r][c]-=f*A[i][c]; } }
    return {N,M,F:M.map((_,m)=>A[m][18]/A[m][m])}; };
  const thrust=(W,L,f)=>W*L/(8*f), KIND=[["들보",330],["트러스",549],["아치",600],["현수교",2023]];
  const cable=s=>{ const H=10000*1000/(8*s); return {H,T:H*Math.sqrt(1+16*(s/1000)**2)}; };
  const pillar=(id,x,h,w=44)=>({id,x:x-w/2,y:-30,z:0,w,d:60,h,tone:"dark"});
  return {id:"bridge",title:"다리가 버티는 힘",sub:"누르는 힘과 당기는 힘, 둘만 알면 다리가 보여요.",legend:MODEL,real:"실제로는",
    init:()=>({step:0,pull:0,f:4,L:3,cm:4,H:4,at:2,rise:5,hold:1,s:100,gap:250}), enter:()=>{}, acts:{},
    goals:[["누르는 힘과 당기는 힘",0],["두꺼운 들보가 덜 휘는 이유",1],["트러스 막대마다 받는 힘",2],["아치가 옆으로 미는 힘",3],["거리에 맞는 다리 고르기",5]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["힘의 종류",S.pull?"당기는 힘":"누르는 힘",1],["세기",S.f+"톤",0]];
      if(s===1) return [["처진 길이",sag(S.L,S.cm)*100<1?num(sag(S.L,S.cm)*1000,2)+"mm":num(sag(S.L,S.cm)*100,1)+"cm",1]];
      if(s===2){ const F=truss(S.H,S.at,10).F; return [["가장 센 누르는 힘",num(-Math.min(...F),1)+"톤",1],["가장 센 당기는 힘",num(Math.max(...F),1)+"톤",1]]; }
      if(s===3) return [["옆으로 미는 힘",S.hold?num(thrust(100,20,S.rise))+"톤":"무너짐",1],["다리 무게","100톤",0]];
      if(s===4) return [["줄을 당기는 힘",num(cable(S.s).T)+"톤",1],["다리 무게","10,000톤",0]];
      return [["건널 거리",num(S.gap)+"m",1],["지어 본 종류",KIND.filter(k=>k[1]>=S.gap).length+"가지",1]]; },
    steps:[
      {n:"두 가지 힘",k:"직접 해보기",h:"힘은 누르거나 당겨요",b:`<p>다리가 버티는 힘은 크게 둘, <b>누르는 힘</b>과 <b>당기는 힘</b>이에요. 돌은 누르는 힘에 강하고, 쇠줄은 당기는 힘에 강해요.</p>`,
       c:S=>ctl(picks("힘의 방향","pull",["누르기","당기기"],S.pull)+GAP+range("세기","f",S.f,0,10,1,S.f+"톤","없음","세게"))+`<p>${S.pull?"길고 가늘어져요. 앞으로 파란색은 당기는 힘이에요.":"짧고 뚱뚱해져요. 앞으로 빨간색은 누르는 힘이에요."}</p>`,legend:"힘 1톤은 1톤짜리를 들어 올리는 힘이에요. 변하는 크기는 크게 그렸어요.",
       scene:S=>{ const k=S.f/10, w=200+(S.pull?80:-70)*k, h=64+(S.pull?-24:34)*k, t=S.f?(S.pull?"acc":"bad"):"", A=(x1,x2)=>({p:[[x1,x1<0?h/2:0,h/2],[x2,x1<0?h/2:0,h/2]],tone:S.pull?"acc":"bad",arrow:1,over:1}), g=26+S.f*4;
         return {B:[{id:"blk",x:-w/2,y:-h/2,z:0,w,d:h,h,tone:t,face:S.pull?"쇠줄":"돌",fs:22}],V:[[-210,0,0],[210,0,120]],W:S.f?(S.pull?[A(-w/2-4,-w/2-4-g),A(w/2+4,w/2+4+g)]:[A(-w/2-8-g,-w/2-8),A(w/2+8+g,w/2+8)]):[],L:[]}; }},
      {n:"들보",k:"직접 해보기",h:"두꺼운 판은 덜 휘어요",b:`<p>판이 휘면 <b>위쪽은 눌리고 아래쪽은 당겨져요.</b> 길이가 2배면 8배 더 처지고, 두께가 2배면 8분의 1만 처져요.</p>`,
       c:S=>ctl(range("길이","L",S.L,1,4,.5,S.L+"m","짧게","길게")+range("두께","cm",S.cm,2,10,1,S.cm+"cm","얇게","두껍게"))+`<p>${sag(S.L,S.cm)>.1?"많이 처져서 건너기 무서워요.":"조금만 처져요."} 부러질지는 나무가 얼마나 강한지도 알아야 해요.</p>`,legend:"폭 30cm 나무판에 60kg인 사람이 섰을 때예요. 두께만 2배로 그렸어요.",
       scene:S=>{ const w=S.L*100, d=sag(S.L,S.cm)*100, t=S.cm, xs=Array.from({length:21},(_,i)=>-w/2+i*w/20), z=x=>{ const u=w/2-Math.abs(x); return 80-d*u*(3*w*w-4*u*u)/w**3; };
         const lay=(id,a,b,tone)=>prism(id,[...xs.map(x=>[x,z(x)+a]),...xs.slice().reverse().map(x=>[x,z(x)+b])],{y:-24,t:48,tone});
         return {B:[pillar("p0",-w/2-10,80-t),pillar("p1",w/2+10,80-t),lay("lo",-t,0,"acc"),lay("up",0,t,"bad"),...person("me",0,0,z(0)+t,1.5)],V:[[-230,0,0],[230,0,0],[0,0,170]],L:[]}; }},
      {n:"트러스",k:"직접 해보기",h:"삼각형이 힘을 나눠 가져요",b:`<p>네모는 밀면 찌그러지지만 <b>삼각형은 그대로예요.</b> 빨강은 눌리는 막대, 파랑은 당겨지는 막대, 굵기는 힘의 세기예요.</p>`,
       c:S=>ctl(range("트러스 높이","H",S.H,2,8,.5,S.H+"m","낮게","높게")+picks("10톤 차의 자리","at",["","왼쪽","가운데","오른쪽"],S.at).replace(/<button[^>]*data-val="0"[^>]*>.*?<\/button>/,""))+`<p>${S.H<3?"낮으면 위아래 막대가 아주 세게 버텨야 해요.":"높이가 2배면 위아래 막대의 힘이 절반이 돼요."}</p>`,legend:"길이 20m, 막대 무게는 빼고 마디마다 힘의 균형을 풀었어요.",
       scene:S=>{ const t=truss(S.H,S.at,10), p=t.N.map(([x,z])=>[(x-10)*19,66+z*17]), B=[pillar("p0",-200,56),pillar("p1",200,56)];
         t.M.forEach(([a,b],m)=>{ const F=t.F[m], dia=m>6; B.push(rod("m"+m,p[a],p[b],{width:6+Math.min(16,Math.abs(F)*.7),y:dia?2:-14,t:dia?12:14,tone:F<-.05?"bad":F>.05?"acc":""})); });
         p.forEach(([x,z],i)=>B.push(disc("j"+i,x,z,9,{y:16,d:8,tone:"dark"})));
         const cx=p[S.at][0]; B.push({id:"car",x:cx-26,y:34,z:68,w:52,d:30,h:20,tone:"sun",face:"10톤",fs:15});
         const top=t.F.slice(4,7), k=4+top.indexOf(Math.min(...top)), [a,b]=t.M[k];
         return {B,V:[[0,0,235]],W:[{p:[[cx,64,66],[cx,64,24]],tone:"solid",arrow:1,over:1}],L:[{id:"tf",x:(p[a][0]+p[b][0])/2,y:0,z:p[a][1]+12,dy:-28,text:num(-t.F[k],1)+"톤",tone:"bad"}]}; }},
      {n:"아치",k:"직접 해보기",h:"아치는 힘을 옆으로 넘겨요",b:`<p>아치의 돌은 서로 누르기만 해서 <b>풀 없이도 서 있어요.</b> 대신 양옆을 바깥으로 밀어요.</p>`,
       c:S=>ctl(range("아치 높이","rise",S.rise,2,10,1,S.rise+"m","납작하게","높게")+picks("양옆 받침","hold",["없음","있음"],S.hold))+`<p>${!S.hold?"옆에서 막아 주지 않아 무너졌어요.":S.rise<4?"납작할수록 옆으로 훨씬 세게 밀어요.":"높을수록 옆으로 미는 힘이 줄어요."}</p>`,legend:"폭 20m, 무게 100톤이 고르게 실린 포물선 아치로 계산했어요.",
       scene:S=>{ const n=11, f=S.rise*13, Z=x=>50+f*(1-(x/130)**2), B=[], H=thrust(100,20,S.rise);
         for(let i=0;i<n;i++){ if(!S.hold){ const x=-135+i*27; B.push(slab("s"+i,x,10+(i%2)*15,26,18,{y:-26+(i%3)*8,d:40,rot:((i%5)-2)*.09,tone:""})); continue; }
           const a=-130+i*260/n, b=a+260/n, N=x=>{ const s=-2*f*x/16900, l=Math.hypot(s,1); return [-s/l*24,24/l]; }, [u,v]=N(a), [p,q]=N(b); B.push(prism("s"+i,[[a,Z(a)],[b,Z(b)],[b+p,Z(b)+q],[a+u,Z(a)+v]],{y:-22,t:44,tone:i===5?"sun":"bad"})); }
         if(S.hold){ const s=2*f/130, l=Math.hypot(s,1), u=130+s/l*24, v=50+24/l; [-1,1].forEach((g,i)=>B.push(prism("ab"+i,[[130,0],[210,0],[210,v],[u,v],[130,50]].map(([x,z])=>[g*x,z]),{y:-34,t:68,tone:"dark"}))); } // 받침의 비스듬한 면이 끝 돌과 꼭 맞닿아요
         const k=26+H*.45; return {B,V:[[-215,0,0],[215,0,0],[0,0,215]],W:S.hold?[-1,1].map(g=>({p:[[g*(212-k),36,30],[g*212,36,30]],tone:"bad",arrow:1,over:1})):[],L:S.hold?[{id:"key",x:0,y:0,z:74+f,dy:-30,text:"서로 눌러요"}]:[]}; }},
      {n:"현수교",k:"직접 해보기",h:"줄이 다리를 매달아요",b:`<p>긴 다리는 굵은 줄에 길을 매달아요. <b>줄은 당겨지고, 탑은 눌려요.</b> 줄이 많이 처질수록 덜 팽팽해도 돼요. 대신 탑이 높아져요.</p>`,
       c:S=>ctl(range("줄이 처진 깊이","s",S.s,50,200,10,S.s+"m","팽팽하게","깊게"))+`<p>${S.s<80?"줄이 다리 무게의 1.5배가 넘는 힘으로 당겨져요.":S.s>=150?"힘은 다리 무게보다 작아졌지만 탑이 높아요.":"실제 다리도 대개 길이의 10분의 1쯤 처지게 만들어요."}</p>`,legend:"탑 사이 1,000m, 1m마다 10톤인 다리로 계산했어요.",
       scene:S=>{ const sg=S.s*.42, top=74+sg, z=x=>66+sg*(x/140)**2, B=[{id:"wt",x:-240,y:-70,z:0,w:480,d:110,h:5,tone:"acc"},{id:"dk",x:-225,y:-56,z:46,w:450,d:44,h:10,tone:"dark"}], W=[];
         [-1,1].forEach((g,i)=>{ B.push({id:"tw"+i,x:g*140-10,y:-6,z:5,w:20,d:20,h:top+2,tone:"bad"}); B.push(rod("sd"+i,g<0?[-228,50]:[150,z(140)],g<0?[-150,z(140)]:[228,50],{y:-2,t:10,width:8,tone:"acc"})); });
         for(let i=0;i<12;i++){ const a=-130+i*260/12, b=a+260/12; B.push(rod("c"+i,[a,z(a)],[b,z(b)],{y:-2,t:10,width:8,tone:"acc"})); if(i) W.push({p:[[a,3,z(a)],[a,3,56]],tone:"solid"}); }
         return {B,W,V:[[0,0,185]],L:[{id:"ct",x:0,y:0,z:66,dy:-44,text:"당기는 힘"},{id:"tt",x:-140,y:0,z:top+8,dy:-26,text:"누르는 힘",tone:"bad"}]}; }},
      {n:"다리 고르기",k:"직접 해보기",h:"거리가 다리를 정해요",b:`<p>막대는 종류마다 지금까지 지은 다리의 <b>기둥 사이 가장 긴 거리</b>예요. 건널 거리를 바꿔 보세요.</p>`,
       c:S=>ctl(range("건널 거리","gap",S.gap,10,2000,10,num(S.gap)+"m","개울","바다"))+`<p>${S.gap<=60?"짧으면 가장 단순한 들보가 싸고 쉬워요.":S.gap<=600?"여러 종류를 고를 수 있어요.":"이 거리는 줄에 매단 다리가 맡아요."}</p>`,legend:"2025년까지의 기록을 어림한 값이에요. 앞으로 더 길어질 수 있어요.",
       r:`여수의 이순신대교도 현수교예요. 두 탑 사이가 1,545m예요.`,
       scene:S=>{ const b=KIND.map(([n,m],i)=>({id:"k"+i,x:-215+i*112,y:-35,z:0,w:78,d:70,h:8+m*.09,tone:m>=S.gap?"acc":"",grow:1,delay:i*60})), z=8+S.gap*.09;
         return {B:[...b,...KIND.map(([n],i)=>({id:"n"+i,x:-223+i*112,y:62,z:0,w:94,d:42,h:8,top:n,ts:18,tone:"sun"}))],V:[[160,0,230]],W:[{p:[[-235,36,z],[220,36,z]],tone:"bad",over:1}],L:b.map((x,i)=>above(x,num(KIND[i][1])+"m",{tone:KIND[i][1]>=S.gap?"":"mute"}))}; }}
    ]};
})();

/* ═════════ 2. 엘리베이터 ═════════ */
const L2=(()=>{
  const CAR=1200, CAP=975, CW=CAR+CAP/2, N=[1,2,4];
  const REQ=[7,2,9,3,6], START=5, ROUTE=[REQ,[6,7,9,3,2]], dist=r=>r.reduce((s,f,i)=>s+Math.abs(f-(i?r[i-1]:START)),0);
  const car=(x,z,w,h,{y=-40,d=80}={})=>[{id:"cf",x,y,z,w,d,h:6,tone:"dark"},{id:"ck",x,y:y-5,z,w,d:5,h,tone:"acc"},{id:"cl",x:x-5,y:y-5,z,w:5,d:d+5,h,tone:"acc"},{id:"ct",x:x-5,y:y-5,z:z+h,w:w+5,d:d+5,h:6,tone:"dark"}];
  const acc=S=>Math.max(S.a,-G0); // 자유낙하보다 빨리 떨어지지는 않아요
  const need=S=>S.cw?Math.abs(CAR+S.ppl*65-CW):CAR+S.ppl*65;
  // 줄이 모두 끊긴 뒤: 자유낙하 → 정한 속도(초속 2m)를 넘으면 쐐기가 레일을 물어 초속 6m씩 줄여요.
  const fresh=S=>{ S.y=0; S.v=0; S.grip=false; S.end=false; };
  const fall=(S,dt)=>{ if(S.end) fresh(S); dt*=.25; if(S.safe&&S.v>2) S.grip=true; const v0=S.v; S.v=Math.max(0,S.v+(S.grip?-6:G0)*dt); S.y+=(v0+S.v)/2*dt; if(S.grip&&S.v===0){ S.end=true; return false; } if(S.y>=9){ S.y=9; S.end=true; return false; } };
  return {id:"elevator",title:"엘리베이터",sub:"무거운 상자를 작은 힘으로, 안전하게 움직이는 비밀이에요.",legend:MODEL,real:"실제로는",
    init:()=>({step:0,n:0,pull:0,cw:1,ppl:4,fl:1,a:0,cut:0,y:0,v:0,grip:false,end:false,safe:1,rt:0,go:0}),
    enter:S=>{ fresh(S); S.go=0; }, changed:(S,k)=>{ if(k==="safe") fresh(S); if(k==="rt") S.go=0; }, acts:{drop:fall},
    goals:[["도르래로 힘을 줄이는 법",0],["균형추가 하는 일",1],["몸이 무거워지는 느낌",2],["줄이 끊어져도 안전한 이유",4],["기다리는 시간을 줄이는 순서",5]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["필요한 힘",100/N[S.n]+"kg",1],["당긴 줄",S.pull+"m",0],["올라간 높이",num(S.pull/N[S.n],2)+"m",1]];
      if(s===1) return [["탄 사람",S.ppl+"명",0],["모터가 들 무게",num(need(S))+"kg",1]];
      if(s===2) return [["저울 눈금",num(60*(G0+acc(S))/G0)+"kg",1]];
      if(s===3) return [["남은 줄",6-S.cut+"가닥",1],["버티는 힘",S.cut===6?"없음":"무게의 "+2*(6-S.cut)+"배",1]];
      if(s===4) return [["빠르기","초속 "+num(S.v,1)+"m",1],["떨어진 거리",num(S.y,2)+"m",1]];
      return [["움직인 층",dist(ROUTE[S.rt].slice(0,S.go))+"층",1],["끝까지 가면",dist(ROUTE[S.rt])+"층",0]]; },
    steps:[
      {n:"도르래",k:"직접 해보기",h:"줄이 나눠 들면 가벼워요",b:`<p>100kg 짐을 줄 여러 가닥이 나눠 들면 한 가닥이 맡는 무게가 줄어요. 대신 <b>줄을 그만큼 더 길게 당겨야</b> 해요.</p>`,
       c:S=>ctl(picks("짐을 드는 줄","n",["1가닥","2가닥","4가닥"],S.n)+GAP+range("당긴 줄","pull",S.pull,0,2,.1,S.pull+"m","처음","2m"))+`<p>${["천장에 매단 도르래 하나는 당기는 방향만 바꿔 줘요.","힘은 절반, 줄은 2배예요.","힘은 4분의 1, 줄은 4배예요."][S.n]}</p>`,legend:"힘 1kg은 1kg짜리를 드는 힘이에요. 도르래의 무게와 마찰은 뺐어요.",
       scene:S=>{ const n=N[S.n], rise=S.pull/n*40, top=220, zL=20+rise, W=[], B=[{id:"beam",x:-170,y:-20,z:top+24,w:230,d:40,h:16,tone:"dark"}], ln=(x,a,b)=>W.push({p:[[x,8,a],[x,8,b]],tone:"solid"});
         let cx; if(n===1){ cx=-20; B.push(disc("f0",0,top,20,{y:-6,d:12,tone:"acc"})); ln(-20,zL+50,top); } else { const m=n/2; cx=-40*m; for(let i=0;i<m;i++){ const mx=-40-80*i, mz=zL+50+26; B.push(disc("f"+i,-80*i,top,20,{y:-6,d:12,tone:"acc"}),disc("m"+i,mx,mz,20,{y:-6,d:12,tone:"sun"}),{id:"hk"+i,x:mx-4,y:8,z:zL+50,w:8,d:4,h:30,tone:"dark"}); ln(mx+20,mz,top); ln(mx-20,mz,i===m-1?top+24:top); } }
         const hz=168-S.pull*40; ln(20,top,hz+12); B.push({id:"hand",x:6,y:-12,z:hz,w:28,d:24,h:12,tone:"bad"},{id:"load",x:cx-55,y:-30,z:zL,w:110,d:60,h:50,face:"100kg",fs:22});
         return {B,W,V:[[-170,0,0],[90,0,0]],L:[{id:"hl",x:20,y:0,z:hz,dy:34,text:100/n+"kg",tone:"bad"}]}; }},
      {n:"균형추",k:"직접 해보기",h:"반대쪽에도 무게를 달아요",b:`<p>줄 반대쪽에 <b>균형추</b>를 달아요. 둘이 비슷하면 모터는 <b>차이만</b> 들면 돼요.</p>`,
       c:S=>ctl(picks("균형추","cw",["없음","있음"],S.cw)+range("탄 사람","ppl",S.ppl,0,15,1,S.ppl+"명","빈 차","가득")+range("층","fl",S.fl,1,5,1,S.fl+"층","1층","5층"))+`<p>${!S.cw?"모터가 차와 사람을 모두 들어야 해요.":S.ppl===7||S.ppl===8?"거의 완벽하게 균형이 맞아요!":S.ppl<7?"빈 차에 가까우면 균형추가 더 무거워요.":"사람이 많으면 차가 더 무거워요."}</p>`,legend:"차 1,200kg, 한 사람 65kg, 균형추는 절반이 탔을 때에 맞췄어요.",
       scene:S=>{ const u=(S.fl-1)/4, z=8+u*88, B=[{id:"gr",x:-135,y:-50,z:0,w:245,d:100,h:8,tone:""},disc("wh",0,226,60,{y:-8,d:16,tone:"sun"}),...car(-106,z,92,62)], W=[{p:[[-60,8,z+68],[-60,8,226]],tone:"solid"},{p:[[60,8,226],[60,8,S.cw?178-u*88:130]],tone:"solid"}];
         for(let i=0;i<S.ppl;i++) B.push(...person("h"+i,-96+(i%5)*18,24-Math.floor(i/5)*24,z+6,.85,"sun"));
         if(S.cw) B.push({id:"cw",x:40,y:-24,z:96-u*88,w:44,d:48,h:82,tone:"dark",face:"추",fs:24});
         return {B,W,V:[[-135,0,280]],L:[]}; }},
      {n:"몸의 무게",k:"직접 해보기",h:"출발할 때 몸이 무거워져요",b:`<p>엘리베이터가 <b>위로 속도를 낼 때</b> 바닥이 몸을 더 세게 밀어 올려요. 그래서 저울 눈금이 늘어요.</p>`,
       c:S=>ctl(range("속도를 바꾸는 세기","a",S.a,-10,4,.5,(S.a>0?"위로 ":S.a<0?"아래로 ":"")+num(Math.abs(acc(S)),1),"줄이 끊김","위로 출발"))+`<p>${S.a>0?"위로 출발할 때나 내려가다 멈출 때 이래요.":S.a<=-G0?"함께 떨어지면 저울을 누르지 않아 무게를 못 느껴요.":S.a<=-9?"무게가 거의 느껴지지 않아요.":S.a<0?"아래로 출발할 때나 올라가다 멈출 때 이래요.":"멈춰 있거나 똑같은 속도로 가면 그대로예요."}</p>`,legend:"몸무게 60kg으로 계산했어요. 세기의 단위는 m/s²이고, 보통 엘리베이터는 1쯤이에요.",
       scene:S=>{ const B=[...car(-90,10,180,150,{y:-60,d:120}).slice(0,3),{id:"sc",x:-42,y:-32,z:16,w:84,d:64,h:26,tone:"sun",face:num(60*(G0+acc(S))/G0)+"kg",fs:18},...person("me",0,0,42,2.2,"")], k=S.a*9;
         return {B,V:[[0,0,215],[150,0,0]],W:S.a?[{p:[[130,0,S.a>0?60:110],[130,0,(S.a>0?60:110)+(S.a>0?20:-10)+k]],tone:S.a>0?"bad":"acc",arrow:1,over:1}]:[],L:[]}; }},
      {n:"여러 가닥의 줄",k:"직접 해보기",h:"한 가닥만 남아도 버텨요",b:`<p>엘리베이터는 쇠줄 여러 가닥에 매달려 있어요. 한 가닥만으로도 무게를 버틸 만큼 <b>넉넉하게</b> 만들어요.</p>`,
       c:S=>ctl(range("끊어진 줄","cut",S.cut,0,6,1,S.cut+"가닥","없음","전부"))+`<p>${S.cut===0?"전부 합치면 무게의 12배를 버텨요.":S.cut<6?"아직 버텨요. 그래도 바로 멈추고 고쳐야 해요.":"전부 끊어져도 끝이 아니에요. 다음 단계에서 봐요."}</p>`,legend:"6가닥으로 무게의 12배를 버티게 만든 예시예요.",
       scene:S=>{ const z=S.cut===6?20:60, B=[{id:"bm",x:-120,y:-30,z:240,w:240,d:60,h:16,tone:"dark"},{id:"bx",x:-85,y:-45,z,w:170,d:90,h:96,tone:"acc",face:"승객",fs:26}], W=[];
         for(let i=0;i<6;i++){ const x=-62+i*25, off=i<S.cut; W.push(off?{p:[[x,30,240],[x+5,30,212]],tone:"bad",over:1}:{p:[[x,30,240],[x,30,z+96]],tone:"thick",over:1}); if(off) W.push({p:[[x,30,z+96],[x-6,30,z+116]],tone:"bad",over:1}); }
         return {B,W,V:[[0,0,270],[0,0,0]],L:[]}; }},
      {n:"비상 정지",k:"직접 해보기",h:"빨라지면 레일을 꽉 물어요",b:`<p>차가 정한 속도보다 빨라지면 <b>쐐기가 튀어나와 레일을 물어요.</b> 줄이 다 끊어져도 스스로 멈춰요.</p>`,
       c:S=>ctl(picks("안전장치","safe",["없음","있음"],S.safe)+GAP+playBtn("drop","줄 끊어 보기",16))+`<p>${S.grip&&S.end?`${num(S.y,1)}m쯤 내려오고 멈췄어요.`:S.end?"안전장치가 없으면 계속 빨라져요. 그래서 꼭 달아요.":"4배 느리게 보여 줘요."}</p>`,legend:"초속 2m를 넘으면 작동하고, 1초에 초속 6m씩 줄인다고 계산했어요.",
       scene:S=>{ const z=172-S.y*18, g=S.grip?8:0, B=[{id:"gd",x:-130,y:-50,z:0,w:260,d:100,h:8,tone:""},{id:"r0",x:-104,y:-8,z:8,w:14,d:16,h:270,tone:"dark"},{id:"r1",x:90,y:-8,z:8,w:14,d:16,h:270,tone:"dark"},{id:"bx",x:-66,y:-36,z,w:132,d:72,h:78,tone:S.end&&!S.grip?"bad":"acc",face:"승객",fs:24},{id:"w0",x:-82-g,y:-10,z:z+22,w:16,d:20,h:30,tone:"bad"},{id:"w1",x:66+g,y:-10,z:z+22,w:16,d:20,h:30,tone:"bad"}];
         return {B:S.safe?B:B.slice(0,4),V:[[0,0,285]],L:S.grip?[{id:"gp",x:-74,y:0,z:z+52,dy:-46,text:"꽉!",tone:"bad"}]:[]}; }},
      {n:"부르는 순서",k:"직접 해보기",h:"순서만 바꿔도 빨라져요",b:`<p>5층에 있는데 7, 2, 9, 3, 6층에서 차례로 불렀어요. <b>한 방향으로 쭉 가며</b> 태우면 덜 움직여요.</p>`,
       c:S=>ctl(picks("움직이는 방법","rt",["부른 순서대로","한 방향씩"],S.rt)+GAP+range("들른 곳","go",S.go,0,5,1,S.go+"곳","출발","끝"))+`<p>${S.go?ROUTE[S.rt].slice(0,S.go).join(" → ")+"층":"막대를 밀어 움직여 보세요."}</p>`,
       scene:S=>{ const R=ROUTE[S.rt], go=Math.round(S.go), done=R.slice(0,go), at=go?R[go-1]:START, B=Array.from({length:10},(_,i)=>({id:"f"+(i+1),x:-110,y:-45,z:i*24,w:130,d:90,h:23,face:`${i+1}층`,fs:15,tone:done.includes(i+1)?"acc":REQ.includes(i+1)?"sun":""})), W=[];
         [START,...done].forEach((f,i,a)=>{ if(i) W.push({p:[[98+i*16,40,(a[i-1]-1)*24+12],[98+i*16,40,(f-1)*24+12]],tone:i===a.length-1?"bad":"mute",arrow:1,over:1}); });
         B.push({id:"cab",x:30,y:-25,z:(at-1)*24,w:50,d:50,h:23,tone:"bad"}); return {B,W,V:[[180,40,0],[180,40,240]],L:[]}; }}
    ]};
})();

/* ═════════ 3. 롤러코스터 ═════════ */
const L3=(()=>{
  const smooth=K=>x=>{ if(x<=K[0][0]) return K[0][1]; for(let i=1;i<K.length;i++) if(x<=K[i][0]){ const [a,p]=K[i-1],[b,q]=K[i]; return p+(q-p)*(1-Math.cos((x-a)/(b-a)*Math.PI))/2; } return K.at(-1)[1]; };
  const K0=smooth([[0,30],[40,0],[70,18],[100,4]]), hill2=S=>smooth([[0,30],[35,0],[66,S.h2],[100,0]]), slope=(f,x)=>(f(x+.01)-f(x-.01))/.02;
  const PX=4.2, X=x=>(x-50)*PX, hillB=(f,y=-30,t=40)=>prism("hill",[[X(0),0],[X(100),0],...Array.from({length:51},(_,i)=>{ const x=100-i*2; return [X(x),10+f(x)*PX]; })],{y,t,tone:"acc"});
  const cart=(x,z,rot,o={})=>[slab("cart",x-Math.sin(rot)*11,z+Math.cos(rot)*11,40,18,{y:14,d:24,rot,tone:"sun",...o})];
  const onHill=(f,x)=>cart(X(x),10+f(x)*PX,Math.atan(slope(f,x))), fast=h=>Math.sqrt(2*G0*Math.max(0,h));
  const FR=.06; // 달린 거리마다 잃는 몫
  const ride=(S,dt)=>{ if(S.done){ S.x=0; S.vx=1; S.done=0; S.time=0; S.turn=0; } const f=hill2(S); for(let i=0;i<6;i++){ const d=dt*1.6/6, m=slope(f,S.x), c=1/Math.hypot(1,m); let a=-G0*m*c; if(S.fr) a-=FR*G0*c*Math.sign(S.vx); const was=S.vx; S.vx+=a*d; S.x+=S.vx*c*d; if(S.x>=100){ S.x=100; S.done=1; return false; } if(S.x<=0){ S.x=0; S.done=2; return false; } if(was*S.vx<0) S.turn=1; if(S.turn&&S.x<=35){ S.x=35; S.done=2; return false; } } S.time+=dt; if(S.time>14){ S.done=2; return false; } };
  // 고리: 반지름 10m. 내리막 → 고리(각도 q) → 나감. 바닥이 미는 힘이 0이 되면 떨어져요.
  const R=10, QX=4.6, push=(h,q)=>2*(h/R-(1-Math.cos(q)))+Math.cos(q); // 몸무게의 몇 배
  const reset=S=>{ S.ph=0; S.p=0; S.q=0; S.fell=0; S.over=0; };
  const loop=(S,dt)=>{ if(S.over) reset(S); dt*=1.1;
    if(S.ph===0){ S.p+=dt*(.25+1.3*S.p); if(S.p>=1){ S.p=1; S.ph=1; } }
    else if(S.ph===1){ const v=Math.sqrt(2*G0*Math.max(.1,S.h-R*(1-Math.cos(S.q)))); S.q+=v/R*dt; if(push(S.h,S.q)<0){ S.ph=3; S.fell=1; S.in=0; S.fx=R*Math.sin(S.q); S.fz=R*(1-Math.cos(S.q)); S.ux=v*Math.cos(S.q); S.uz=v*Math.sin(S.q); } else if(S.q>=2*Math.PI){ S.q=2*Math.PI; S.ph=2; S.p=0; } }
    else if(S.ph===2){ S.p+=dt*1.4; if(S.p>=1){ S.p=1; S.over=1; return false; } }
    else { S.fx+=S.ux*dt; S.uz-=G0*dt; S.fz+=S.uz*dt; const d=Math.hypot(S.fx,S.fz-R); if(d<R-.3) S.in=1; if(S.in&&d>=R||S.fz<=0){ S.fz=Math.max(0,S.fz); S.over=1; return false; } } }; // 고리 안쪽에 다시 부딪히면 멈춰요
  // 물방울 고리: 바닥은 완만하고(14m) 꼭대기는 좁게(6m). 높이는 둘 다 20m예요.
  const rad=(t,q)=>t?10+4*Math.cos(q):10, shape=t=>{ const P=[[0,0]]; let x=0,z=0; const n=360; for(let i=0;i<n;i++){ const q=(i+.5)/n*2*Math.PI, d=2*Math.PI/n; x+=rad(t,q)*Math.cos(q)*d; z+=rad(t,q)*Math.sin(q)*d; P.push([x,z]); } return P; }, SH=[shape(0),shape(1)];
  const feel=(t,q)=>Math.max(0,2*(25-SH[t][Math.round(q/Math.PI*180)][1])/rad(t,q)+Math.cos(q));
  return {id:"coaster",title:"롤러코스터",sub:"엔진 없이 달리는 열차가 높이를 속도로 바꾸는 이야기예요.",legend:MODEL,real:"실제로는",
    init:()=>({step:0,at:20,h0:30,m:0,h2:20,fr:1,x:0,vx:1,done:0,time:0,h:28,ph:0,p:0,q:0,fell:0,over:0,t:0,deg:0,sp:10}),
    enter:S=>{ S.x=0; S.vx=1; S.done=0; S.time=0; S.turn=0; reset(S); }, changed:(S,k)=>{ if(k==="h2"||k==="fr"){ S.x=0; S.vx=1; S.done=0; S.time=0; S.turn=0; } if(k==="h") reset(S); }, acts:{ride,loop},
    goals:[["높이가 속도로 바뀌는 모습",0],["무거워도 똑같이 빠른 이유",1],["다음 언덕이 더 낮은 이유",2],["고리에서 안 떨어지는 조건",3],["고리가 동그랗지 않은 이유",4]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["높이",num(K0(S.at),1)+"m",1],["빠르기","시속 "+num(fast(30-K0(S.at))*3.6)+"km",1]];
      if(s===1) return [["출발 높이",S.h0+"m",1],["바닥에서","시속 "+num(fast(S.h0)*3.6)+"km",1]];
      if(s===2) return [["높이",num(hill2(S)(S.x),1)+"m",1],["빠르기","시속 "+num(Math.abs(S.vx)*3.6)+"km",1]];
      if(s===3) return [["꼭대기 빠르기",S.h<2.5*R?"못 올라감":"시속 "+num(fast(S.h-20)*3.6)+"km",1],["필요한 빠르기","시속 "+num(Math.sqrt(G0*R)*3.6)+"km",0]];
      if(s===4) return [["느끼는 무게",num(feel(S.t,S.deg*Math.PI/180)+1e-9,1)+"배",1],["고리 높이","20m",0]];
      const n=1-S.sp**2/(G0*20); return [["빠르기","시속 "+num(S.sp*3.6)+"km",1],[n<0?"안전바가 누르는 힘":"느끼는 무게",(n<0?"몸무게의 ":"")+num(Math.abs(n),2)+"배",1]]; },
    steps:[
      {n:"높이와 속도",k:"직접 해보기",h:"높이가 속도로 바뀌어요",b:`<p>열차는 꼭대기에서 <b>높이 에너지</b>를 가득 안고 있어요. 내려가면 그만큼 <b>속도 에너지</b>로 바뀌어요. 둘을 더하면 늘 같아요.</p>`,
       c:S=>ctl(range("열차의 자리","at",S.at,0,100,1,S.at+"m","출발","끝"))+`<p>${K0(S.at)<3?"가장 낮은 곳에서 가장 빨라요.":S.at<5?"아직 거의 멈춰 있어요.":"뒤쪽 노란 막대가 속도 에너지, 파란 막대가 높이 에너지예요."}</p>`,legend:"공기와 바퀴의 마찰은 뺐어요.",
       scene:S=>{ const h=K0(S.at)*PX, v=(30-K0(S.at))*PX; return {B:[hillB(K0),...onHill(K0,S.at),{id:"ep",x:120,y:-130,z:0,w:54,d:54,h:Math.max(2,h),tone:"acc",grow:1},{id:"ek",x:120,y:-130,z:Math.max(2,h),w:54,d:54,h:Math.max(2,v),tone:"sun",grow:1}],V:[[0,0,170]],L:[]}; }},
      {n:"출발 높이",k:"직접 해보기",h:"무게는 속도와 상관없어요",b:`<p>바닥에서의 빠르기는 <b>출발한 높이만으로</b> 정해져요. 무거우면 에너지도 크지만, 움직이는 데도 그만큼 더 들어요.</p>`,
       c:S=>ctl(range("출발 높이","h0",S.h0,10,60,5,S.h0+"m","낮게","높게")+picks("탄 사람","m",["빈 차","가득"],S.m))+`<p>높이가 4배여야 속도가 2배가 돼요.</p>`,legend:"마찰은 뺐어요. 막대 높이는 시속이에요.",
       scene:S=>{ const z=S.h0*2.6, pts=Array.from({length:21},(_,i)=>{ const u=i/20; return [60-u*260,10+z*(1-Math.cos(u*Math.PI))/2]; }), B=[prism("hill",[[-200,0],[60,0],...pts],{y:-30,t:40,tone:"acc"}),slab("cart",-180,10+z+11,40,18,{y:14,d:24,tone:S.m?"bad":"sun"})];
         if(S.m) [-190,-176].forEach((x,i)=>B.push(...person("p"+i,x,26,10+z+20,.8,"sun")));
         const v=fast(S.h0)*3.6; B.push({id:"sp",x:120,y:-30,z:0,w:64,d:64,h:v*1.2,tone:"sun",grow:1}); return {B,V:[[-200,0,200],[190,0,0]],L:[above(B.at(-1),`시속 ${num(v)}km`)]}; }},
      {n:"두 번째 언덕",k:"직접 해보기",h:"다음 언덕은 더 낮아야 해요",b:`<p>30m에서 출발한 열차예요. 달리는 동안 마찰로 에너지를 조금씩 잃어서 <b>처음 높이까지는 못 올라가요.</b></p>`,
       c:S=>ctl(range("두 번째 언덕","h2",S.h2,10,36,1,S.h2+"m","낮게","높게")+picks("마찰","fr",["없음","있음"],S.fr)+GAP+playBtn("ride","출발",16))+`<p>${S.done===1?"무사히 넘었어요!":S.done===2?"못 넘고 골짜기로 되돌아왔어요. 여기서 그림을 멈췄어요.":"넘을 수 있을까요?"}</p>`,legend:"마찰은 달린 거리에 맞춰 잃는다고 보고 계산했어요.",
       scene:S=>{ const f=hill2(S); return {B:[hillB(f),...onHill(f,S.x)],V:[[0,0,215]],W:[{p:[[X(0),12,10+30*PX],[X(100),12,10+30*PX]],tone:"mute",over:1}],L:[{id:"h0",x:X(84),y:12,z:10+30*PX,dy:-24,text:"처음 높이",tone:"mute"}]}; }},
      {n:"고리",k:"직접 해보기",h:"빠르면 거꾸로도 안 떨어져요",b:`<p>빠르게 돌면 레일이 열차를 안쪽으로 밀어 줘요. 꼭대기에서 너무 느리면 떨어져요. 출발 높이가 <b>반지름의 2.5배</b>는 되어야 해요.</p>`,
       c:S=>ctl(range("출발 높이","h",S.h,14,40,1,S.h+"m","낮게","높게")+playBtn("loop","출발",16))+`<p>${S.over?(S.fell?"레일에서 떨어졌어요. 더 높이 올려 보세요.":"무사히 돌았어요!"):"고리 반지름이 10m니까 25m가 기준이에요."}</p>`,legend:"마찰과 바퀴 고리는 없다고 치고 계산했어요.",
       r:`레일을 위아래로 감싸는 바퀴가 있어서 느려져도 떨어지지 않아요.`,
       scene:S=>{ const cx=50, r=R*QX, z0=12, top=S.h*QX, B=[], ramp=u=>[-215+u*(cx+215),z0+top*(1+Math.cos(u*Math.PI))/2];
         for(let i=0;i<12;i++) B.push(rod("a"+i,ramp(i/12),ramp((i+1)/12),{y:-10,t:20,width:8,tone:"acc"}));
         for(let i=0;i<24;i++){ const c=q=>[cx+Math.sin(q)*(r+5),z0+r-Math.cos(q)*(r+5)]; B.push(rod("l"+i,c(i/24*2*Math.PI),c((i+1)/24*2*Math.PI),{y:-10,t:20,width:8,tone:"dark"})); }
         B.push(rod("ex",[cx,z0-5],[215,z0-5],{y:-10,t:20,width:8,tone:"acc"}));
         let x,z,rot=0; const C=q=>[cx+Math.sin(q)*(r-10),z0+r-Math.cos(q)*(r-10)]; if(S.ph===0){ [x,z]=ramp(S.p); const n=ramp(Math.min(1,S.p+.01)), m=ramp(Math.max(0,S.p-.01)); rot=Math.atan2(n[1]-m[1],n[0]-m[0]); x-=Math.sin(rot)*12; z+=Math.cos(rot)*12; } else if(S.ph===1){ [x,z]=C(S.q); rot=S.q; } else if(S.ph===2){ x=cx+S.p*135; z=z0+10; } else { x=cx+S.fx*.8*QX; z=z0+10+S.fz*.82*QX; rot=S.q; }
         B.push(slab("cart",x,z,30,15,{y:12,d:20,rot,tone:S.fell?"bad":"sun"}));
         return {B,V:[[-215,0,200],[0,0,200]],W:[{p:[[-225,14,z0+25*QX],[cx,14,z0+25*QX]],tone:"mute",over:1}],L:[{id:"lim",x:-60,y:14,z:z0+25*QX,dy:-24,text:"25m",tone:"mute"}]}; }},
      {n:"고리 모양",k:"직접 해보기",h:"물방울 모양이 더 편해요",b:`<p>동그란 고리는 들어설 때 몸이 <b>6배</b>나 무겁게 느껴져요. 바닥을 완만하게, 꼭대기를 좁게 만들면 훨씬 편해요.</p>`,
       c:S=>ctl(picks("모양","t",["동그라미","물방울"],S.t)+GAP+range("도는 자리","deg",S.deg,0,360,10,S.deg+"도","들어섬","나감"))+`<p>${S.deg>150&&S.deg<210?"꼭대기에서는 가벼워져요.":"옆 막대가 느끼는 무게예요. 가로선이 원래 몸무게예요."}</p>`,legend:"25m에서 출발해 높이 20m 고리를 도는 계산이에요. 마찰은 뺐어요.",
       scene:S=>{ const P=SH[S.t], k=7.4, ox=S.t?-120:-75, C=i=>{ const q=i/30*2*Math.PI, [x,z]=P[i*12]; return [ox+x*k+Math.sin(q)*5,16+z*k-Math.cos(q)*5]; }, B=[];
         for(let i=0;i<30;i++) B.push(rod("l"+i,C(i),C(i+1),{y:-10,t:20,width:9,tone:"dark"}));
         const q=S.deg*Math.PI/180, [x,z]=P[S.deg], g=feel(S.t,q); B.push(slab("cart",ox+x*k-Math.sin(q)*9,16+z*k+Math.cos(q)*9,34,16,{y:12,d:20,rot:q,tone:"sun"}));
         B.push({id:"gf",x:110,y:-35,z:0,w:64,d:64,h:Math.max(2,g*28),tone:g>4.8?"bad":"acc",grow:1}); return {B,V:[[-170,0,0],[190,0,0],[0,0,185]],W:[{p:[[96,30,28],[190,30,28]],tone:"mute",over:1}],L:[above(B.at(-1),num(g,1)+"배",{tone:g>4.8?"bad":""})]}; }},
      {n:"붕 뜨는 언덕",k:"직접 해보기",h:"언덕 위에서 몸이 떠요",b:`<p>둥근 언덕을 빠르게 넘으면 몸은 앞으로 곧게 가려는데 열차는 아래로 꺾여요. 그래서 <b>엉덩이가 붕 떠요.</b></p>`,
       c:S=>ctl(range("언덕 위 빠르기","sp",S.sp,0,20,1,`시속 ${num(S.sp*3.6)}km`,"느리게","빠르게"))+`<p>${S.sp>14?"몸이 떠올라 안전바가 잡아 줘요.":S.sp>=13?"무게가 거의 사라졌어요!":S.sp<5?"거의 평소 몸무게 그대로예요.":"몸이 가벼워지기 시작했어요."}</p>`,legend:"반지름 20m인 언덕으로 계산했어요.",
       scene:S=>{ const n=1-S.sp**2/(G0*20), up=n<0?Math.min(14,4-n*10):0, pts=Array.from({length:31},(_,i)=>{ const x=210-i*14; return [x,20+90*(1+Math.cos(x/210*Math.PI))/2]; });
         return {B:[prism("hill",[[-210,0],[210,0],...pts],{y:-40,t:80,tone:"acc"}),{id:"cb",x:-62,y:-30,z:111,w:124,d:60,h:14,tone:"dark"},{id:"cs",x:-62,y:-30,z:125,w:14,d:60,h:34,tone:"sun"},{id:"cs2",x:-2,y:-30,z:125,w:12,d:60,h:34,tone:"sun"},...person("a",-24,0,125+up,1.5,"bad"),...person("b",34,0,125+up,1.5,"bad")],V:[[0,0,215]],W:n>.02?[{p:[[90,40,100],[90,40,100+n*60]],tone:"bad",arrow:1,over:1}]:n<-.02?[{p:[[90,40,170],[90,40,170+n*60]],tone:"acc",arrow:1,over:1}]:[],L:[]}; }}
    ]};
})();

/* ═════════ 4. 배와 잠수함 ═════════ */
const L4=(()=>{
  const STEEL=7.87, THING=[["스티로폼",.03],["나무",.6],["얼음",.917],["쇠",STEEL]], LIQ=[["민물",1],["바닷물",1.025],["사해",1.24]];
  const draft=c=>(4000+c)/(1.025*100*20);                         // 길이 100m, 폭 20m 상자 배가 잠기는 깊이(m)
  const KM=3+400/(12*6), gz=(kg,deg)=>{ const t=deg*Math.PI/180; return Math.sin(t)*(KM-kg+400/72*Math.tan(t)**2/2); }; // 폭 20m, 잠긴 깊이 6m
  const FULL=2050, mass=f=>1850+250*f/100, press=d=>1+1025*G0*d/101325;
  const sea=(x,w,h,o={})=>({id:"sea",x,y:-40,z:0,w,d:YF+40,h,tone:"acc",...o});
  return {id:"ship",title:"배와 잠수함",sub:"무거운 쇳덩이가 물에 뜨는 까닭을 직접 재 봐요.",legend:MODEL,real:"실제로는",
    init:()=>({step:0,im:0,th:1,lq:0,shp:1,c:6000,kg:4,tilt:20,f:0,d:0}), enter:()=>{}, acts:{},
    goals:[["밀어낸 물의 무게가 부력인 것",0],["뜨고 가라앉는 기준",1],["쇠로 만든 배가 뜨는 이유",2],["기울어도 바로 서는 이유",3],["잠수함이 오르내리는 법",4]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["저울",num(STEEL-S.im/10,2)+"kg",1],["넘친 물",num(S.im/10,1)+"kg",1]];
      if(s===1){ const r=THING[S.th][1]/LIQ[S.lq][1]; return [["잠긴 부분",r>1?"전부":num(r*100)+"%",1],["결과",r>1?"가라앉음":"뜸",1]]; }
      if(s===2) return S.shp?[["잠긴 깊이",draft(S.c)>10?"가라앉음":num(draft(S.c),1)+"m",1],[draft(S.c)>10?"밀어낼 수 있는 물":"밀어낸 물",num(Math.min(20500,4000+S.c))+"톤",1]]:[["쇳덩이","4,000톤",0],["밀어낸 물",num(4000/STEEL*1.025)+"톤",1]];
      if(s===3) return [["기울기",S.tilt+"도",0],["세우는 힘",S.tilt===0?"없음":gz(S.kg,S.tilt)>0?"있음":"더 기울이는 힘",1]];
      if(s===4) return [["잠수함 무게",num(mass(S.f),1)+"톤",1],["최대 부력",num(FULL)+"톤",0]];
      return [["전체 압력",num(press(S.d),1)+"기압",1],["풍선 크기",num(100/press(S.d))+"%",1]]; },
    steps:[
      {n:"밀어낸 물",k:"직접 해보기",h:"밀어낸 물만큼 가벼워져요",b:`<p>가득 찬 물에 쇠를 담그면 물이 넘쳐요. <b>넘친 물의 무게만큼</b> 저울이 가벼워져요. 물이 떠받치는 이 힘이 <b>부력</b>이에요.</p>`,
       c:S=>ctl(range("담근 깊이","im",S.im,0,10,1,S.im+"cm","물 밖","전부"))+`<p>${S.im===10?"전부 잠기면 더 깊이 넣어도 부력은 그대로예요.":S.im?"저울과 넘친 물을 더해 보세요. 늘 7.87kg이에요.":"쇠를 천천히 담가 보세요."}</p>`,legend:"한 변이 10cm인 쇠 상자(7.87kg)로 계산했어요.",
       scene:S=>{ const z=110-S.im*6; return {B:[{id:"sea",x:-190,y:-20,z:0,w:190,d:YF+20,h:110,tone:"acc"},...dip("st",quad(-125,z,60,60),110,{t:34,tone:"dark",face:S.im===5?"":"쇠",fs:S.im>2&&S.im<8?18:24}),{id:"sc",x:-140,y:22,z:214,w:90,d:46,h:34,tone:"sun",face:num(STEEL-S.im/10,2)+"kg",fs:18},{id:"cup",x:60,y:-18,z:0,w:110,d:80,h:8,tone:"dark"},{id:"ov",x:64,y:-14,z:8,w:102,d:72,h:Math.max(1,S.im*7),tone:"acc",grow:1,face:S.im>3?num(S.im/10,1)+"kg":"",fs:18}],W:[{p:[[-95,47,z+60],[-95,47,214]],tone:"solid"},...(S.im?[{p:[[2,20,108],[60,20,108],[100,20,S.im*7+14]],tone:"acc",arrow:1,over:1}]:[])],V:[[-95,40,260]],L:[]}; }},
      {n:"뜨는 기준",k:"직접 해보기",h:"같은 크기의 물과 비교해요",b:`<p>같은 크기의 물보다 가벼우면 떠요. 물의 <b>몇 %</b> 무게인지가 그대로 <b>잠기는 비율</b>이 돼요.</p>`,
       c:S=>ctl(picks("물건","th",THING.map(t=>t[0]),S.th)+GAP+picks("물","lq",LIQ.map(t=>t[0]),S.lq))+`<p>${S.th===3?"쇠는 같은 크기의 물보다 6배 넘게 무거워서 어디서든 가라앉아요.":S.th===2?"얼음은 대부분 물속에 있어요. 빙산도 그래요.":S.lq===2?"사해는 소금이 많아 물이 무거워서 더 잘 떠요.":"물이 무거울수록 덜 잠겨요."}</p>`,
       scene:S=>{ const r=Math.min(1,THING[S.th][1]/LIQ[S.lq][1]), z=THING[S.th][1]>LIQ[S.lq][1]?4:150-100*r; return {B:[sea(-200,400,150),...dip("ob",quad(-65,z,130,100),150,{tone:["","sun","","dark"][S.th],face:THING[S.th][0],fs:24})],V:[[0,0,260]],L:[]}; }},
      {n:"쇠로 만든 배",k:"직접 해보기",h:"속이 비면 쇠도 떠요",b:`<p>쇳덩이는 가라앉지만 <b>넓은 그릇 모양</b>으로 펴면 물을 훨씬 많이 밀어내요. 밀어낸 물의 무게가 배 무게와 같아지는 깊이에서 떠요.</p>`,
       c:S=>ctl(picks("쇠 4,000톤","shp",["덩어리","배 모양"],S.shp)+(S.shp?GAP+range("실은 짐","c",S.c,0,18000,1000,num(S.c)+"톤","빈 배","가득"):""))+`<p>${!S.shp?"덩어리는 물을 조금밖에 못 밀어내요.":draft(S.c)>10?"물이 갑판을 넘어 들어와 가라앉았어요.":draft(S.c)>8?"물이 갑판 가까이 올라왔어요. 위험해요.":"짐 1,000톤마다 약 0.5m씩 더 잠겨요."}</p>`,legend:"길이 100m, 폭 20m, 높이 10m인 상자 모양 배예요. 높이는 크게 그렸어요.",
       r:`배 옆에는 여기까지만 잠겨야 한다는 선이 그려져 있어요.`,
       scene:S=>{ const t=draft(S.c), sink=t>10, z=sink?6:120-t*9, B=[sea(-235,470,120)]; if(!S.shp) B.push(...dip("hull",quad(-40,4,80,60),120,{tone:"dark",face:"쇳덩이",fs:20})); else { B.push(...dip("hull",[[-150,0],[150,0],[185,90],[-170,90]].map(([x,q])=>[x,z+q]),120,{t:50,tone:"dark"})); if(sink) B.push(...dip("br",quad(-155,z+90,44,44),120,{t:34,tone:""})); else B.push({id:"br",x:-155,y:20,z:z+90,w:44,d:34,h:44,tone:""}); for(let i=0;i<(sink?0:Math.round(S.c/1000));i++) B.push({id:"cn"+i,x:-96+(i%9)*27,y:20,z:z+90+Math.floor(i/9)*18,w:26,d:34,h:17,tone:["bad","sun","acc"][i%3]}); }
         return {B,V:[[0,0,235]],L:[]}; }},
      {n:"바로 서기",k:"직접 해보기",h:"무거운 짐은 아래에 실어요",b:`<p>배를 앞에서 본 모습이에요. 기울면 물에 잠긴 모양이 바뀌어 <b>떠받치는 힘이 낮은 쪽으로 옮겨 가요.</b> 그 힘이 배를 다시 세워요.</p>`,
       c:S=>ctl(range("무게중심 높이","kg",S.kg,3,12,.5,S.kg+"m","아래","위")+range("기울기","tilt",S.tilt,0,30,5,S.tilt+"도","바로","많이"))+`<p>${S.tilt===0?"기울여 보세요.":gz(S.kg,S.tilt)>0?(S.kg>KM?"이만큼 기울면 버티지만, 똑바로 서지는 못해요.":"파란 힘이 더 바깥쪽이라 배가 다시 서요."):"빨간 힘이 더 바깥쪽이라 배가 더 기울어요. 그대로 뒤집힐 수도 있어요."}</p>`,legend:"빨강은 무게, 파랑은 부력이에요. 폭 20m, 잠긴 깊이 6m인 상자 배로 계산했어요.",
       scene:S=>{ const t=S.tilt*Math.PI/180, k=10, z0=104, rt=(u,v)=>[(u*Math.cos(t)+v*Math.sin(t))*k,z0+(-u*Math.sin(t)+v*Math.cos(t))*k], bm=400/72, g=rt(0,S.kg-6), b=rt(bm*Math.tan(t),3-6+bm*Math.tan(t)**2/2);
         return {B:[sea(-225,450,z0),...dip("hull",[[-10,-6],[10,-6],[10,6],[-10,6]].map(([u,v])=>rt(u,v)),z0,{tone:""}),disc("gg",g[0],g[1],9,{y:66,d:6,tone:"bad"}),disc("bb",b[0],b[1],9,{y:66,d:6,tone:"acc"})],V:[[0,0,230],[0,0,-10]],W:[{p:[[g[0],72,g[1]],[g[0],72,g[1]-62]],tone:"bad",arrow:1,over:1},{p:[[b[0],72,b[1]],[b[0],72,b[1]+62]],tone:"acc",arrow:1,over:1}],L:[]}; }},
      {n:"잠수함",k:"직접 해보기",h:"물을 채워 가라앉아요",b:`<p>잠수함의 크기는 늘 같아서 최대 부력도 같아요. 대신 <b>물탱크에 바닷물을 넣고 빼서</b> 무게를 바꿔요.</p>`,
       c:S=>ctl(range("물탱크","f",S.f,0,100,5,S.f+"%","비움","가득"))+`<p>${S.f<80?"부력이 남아서 물 위에 떠 있어요.":S.f===80?"무게와 부력이 똑같아요. 물속에 가만히 떠요.":"부력보다 무거워져서 가라앉아요."}</p>`,legend:"크기 2,000㎥, 빈 무게 1,850톤, 물탱크 250톤인 예시예요.",
       r:`떠오를 때는 눌러 담아 둔 공기로 탱크의 물을 밀어내요.`,
       scene:S=>{ const m=mass(S.f), z=S.f<80?180-64*m/FULL:S.f===80?68:8, e=circleP(40).map(([a,b])=>[a*250,z+32+b*64]), fw=170*S.f/100;
         return {B:[sea(-225,450,180),...dip("sub",e,180,{t:50,tone:"sun"}),...dip("tow",quad(-34,z+62,60,24),180,{t:36,tone:"dark"}),{id:"tank",x:-85,y:66,z:z+20,w:170,d:4,h:22,tone:""},{id:"fill",x:-85,y:71,z:z+20,w:Math.max(1,fw),d:4,h:22,tone:"acc"}],V:[[0,0,265]],L:[]}; }},
      {n:"깊은 바다",k:"직접 해보기",h:"깊을수록 물이 세게 눌러요",b:`<p>10m 내려갈 때마다 누르는 압력이 <b>1기압쯤</b> 늘어요. 풍선은 점점 쪼그라들어요. 그래서 잠수함 벽은 두껍고 둥글어요.</p>`,
       c:S=>ctl(range("깊이","d",S.d,0,300,10,S.d+"m","물 위","300m"))+`<p>${S.d===0?"물 위에서는 공기가 1기압으로 눌러요.":S.d<=10?"10m만 내려가도 풍선이 절반이 돼요.":"공기는 빼고 물만 쳐도, 손바닥만 한 넓이(100㎠)에 "+num((press(S.d)-1)*101325*.01/G0)+"kg이 얹힌 것과 같아요."}</p>`,legend:"바닷물의 온도는 그대로라고 치고 계산했어요.",
       scene:S=>{ const r=38*Math.cbrt(1/press(S.d)), z=206-S.d*.56, a=.35+Math.min(1,press(S.d)/31)*.65, B=[sea(-150,300,240),disc("bal",0,z,r,{y:YF+2,d:20,tone:"bad"})], W=[[1,0],[-1,0],[0,1],[0,-1]].map(([x,q])=>({p:[[x*(r+8+50*a),86,z+q*(r+8+50*a)],[x*(r+8),86,z+q*(r+8)]],tone:"solid",arrow:1,over:1}));
         for(let i=0;i<4;i++) B.push({id:"mk"+i,x:156,y:-20,z:i?(206-i*100*.56)-8:198,w:64,d:40,h:16,face:i*100+"m",fs:13}); return {B,W,V:[[0,0,300]],L:[]}; }}
    ]};
})();

/* ═════════ 5. 로켓 ═════════ */
const L5=(()=>{
  const FUEL=[["고체",2.6],["등유",3.3],["수소",4.4]], NEED=9.4, dv=(ve,pct)=>ve*Math.log(1/(1-pct/100));
  // 출발 무게 1 가운데 짐 2%, 단마다 빈 통이 8%. 단을 같은 비율로 나눠요.
  const stage=n=>{ const l=.02**(1/n), end=l+.08*(1-l); return {l,one:3.3*Math.log(1/end)}; };
  const GM=398600, RE=6371, H0=400;
  const orbit=memoOrbit(v=>{ let p=[0,RE+H0], u=[v,0], o=[p.slice()], hit=false, turn=0, last=Math.PI/2; const dt=10, acc=([x,y])=>{ const r=Math.hypot(x,y), k=-GM/r**3; return [x*k,y*k]; };
    for(let i=0;i<9000;i++){ const a=acc(p); u=[u[0]+a[0]*dt/2,u[1]+a[1]*dt/2]; p=[p[0]+u[0]*dt,p[1]+u[1]*dt]; const b=acc(p); u=[u[0]+b[0]*dt/2,u[1]+b[1]*dt/2]; const r=Math.hypot(...p), g=Math.atan2(p[1],p[0]); let d=last-g; if(d<-Math.PI) d+=2*Math.PI; if(d>Math.PI) d-=2*Math.PI; turn+=d; last=g; o.push(p.slice()); if(r<=RE){ hit=true; break; } if(turn>=2*Math.PI) break; if(r>RE*4.2) break; } // 한 바퀴 시간은 케플러 식으로, 그림 크기는 가장 먼 곳에 맞춰요
    const s=Math.max(1,Math.floor(o.length/90)), pts=o.filter((_,i)=>i%s===0); pts.push(o.at(-1)); return {pts,hit,away:!hit&&turn<2*Math.PI,min:2*Math.PI*Math.sqrt(Math.abs(1/(2/(RE+H0)-v*v/GM))**3/GM)/60,k:Math.max(45,Math.min(75,190*RE/Math.max(...o.map(p=>Math.hypot(...p)))))}; });
  function memoOrbit(f){ const m=new Map(); return v=>{ if(!m.has(v)) m.set(v,f(v)); return m.get(v); }; }
  const nose=(id,x,y,z,w,tone)=>[[.8,.14],[.56,.14],[.28,.16]].map(([k,h],i)=>({id:id+"n"+i,x:x-w*k/2,y:y-w*k/2,z:z+w*.28*[0,.5,1][i],w:w*k,d:w*k,h:w*.14,...CYL,tone})).map((b,i)=>({...b,h:w*(i===2?.2:.14)}));
  const fire=(id,x,y,z,s,tone="sun")=>prism(id,[[x-9*s,z],[x-13*s,z-14*s],[x-5*s,z-22*s],[x,z-40*s],[x+5*s,z-22*s],[x+13*s,z-14*s],[x+9*s,z]],{y:y-5,t:10,tone});
  const limit=(x1,x2,y,z,id,x)=>({W:{p:[[x1,y,z],[x2,y,z]],tone:"bad",over:1},L:{id,x,y,z,dy:-24,text:"궤도까지 9.4",tone:"bad"}});
  return {id:"rocket",title:"로켓",sub:"뒤로 내뿜고 앞으로 나아가, 지구를 계속 빗나가는 이야기예요.",legend:MODEL,real:"실제로는",
    init:()=>({step:0,m:10,u:6,t:0,T:1400,h:0,end:false,fu:1,p:80,n:1,go:0,v:7.7,k:0}),
    enter:S=>{ S.t=0; S.h=0; S.end=false; S.go=0; S.k=0; }, changed:(S,k)=>{ if(k==="m"||k==="u"||k==="T"){ S.t=0; S.h=0; S.end=false; } if(k==="n") S.go=0; if(k==="v") S.k=0; },
    acts:{toss:(S,dt)=>{ if(S.t*S.u*22>=170){ S.t=0; } S.t+=dt; if(S.t*S.u*22>=170) return false; },
      launch:(S,dt)=>{ if(S.end){ S.t=0; S.end=false; } S.t=Math.min(5,S.t+dt); S.h=Math.max(0,(S.T/1000-1)*G0*S.t**2/2); if(S.h>=130||S.t>=5){ S.end=true; return false; } },
      fly:(S,dt)=>{ if(S.k>=1) S.k=0; S.k=Math.min(1,S.k+dt/4); if(S.k>=1) return false; }},
    goals:[["뒤로 던지면 앞으로 가는 이유",0],["무게보다 세게 밀기",1],["연료와 속도의 관계",2],["단을 떼어 내는 이유",4],["궤도에서 떨어지지 않는 이유",5]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["던진 공",`초속 ${S.u}m`,0],["우주인",`초속 ${num(S.m*S.u/100,2)}m`,1]];
      if(s===1) return [["미는 힘",num(S.T)+"톤",1],["높이",num(S.h)+"m",1],["시간",num(S.t,1)+"초",0]];
      if(s===2) return [["늘어난 속도",`초속 ${num(dv(FUEL[S.fu][1],S.p),1)}km`,1],["연료의 몫",S.p+"%",0]];
      if(s===3) return [["내뿜는 빠르기",`초속 ${FUEL[S.fu][1]}km`,0],["초속 10km까지",num(Math.exp(10/FUEL[S.fu][1]),1)+"톤",1]];
      if(s===4) return [["모은 속도",`초속 ${num(stage(S.n+1).one*Math.min(S.go,S.n+1),1)}km`,1],["끝까지 가면",`초속 ${num(stage(S.n+1).one*(S.n+1),1)}km`,0]];
      const o=orbit(S.v); return [["옆으로 쏜 빠르기",`초속 ${S.v}km`,1],["결과",o.hit?"떨어짐":o.away?(S.v>=10.9?"지구를 떠남":"아주 먼 궤도"):"궤도에 오름",1],...(o.hit||o.away?[]:[["한 바퀴",num(o.min)+"분",0]])]; },
    steps:[
      {n:"작용과 반작용",k:"직접 해보기",h:"뒤로 던지면 앞으로 가요",b:`<p>우주에 떠 있는 100kg 우주인이 공을 던져요. 공을 미는 만큼 <b>공도 우주인을 밀어요.</b> 공기가 없어도 되는 일이에요.</p>`,
       c:S=>ctl(range("공의 무게","m",S.m,1,30,1,S.m+"kg","가볍게","무겁게")+range("던지는 빠르기","u",S.u,2,10,1,`초속 ${S.u}m`,"느리게","빠르게")+playBtn("toss","던지기",16))+`<p>무겁게, 빠르게 던질수록 우주인도 빨리 밀려나요.</p>`,legend:"우주인 100kg은 공을 뺀 무게예요.",
       scene:S=>{ const r=9+Math.cbrt(S.m)*5, xb=26+r+S.t*S.u*22, xa=-20-S.t*S.m*S.u/100*22, z=70; return {B:[{id:"pk",x:xa-34,y:-18,z:z+6,w:16,d:36,h:46,tone:"dark"},{id:"bd",x:xa-17,y:-22,z,w:34,d:44,h:54,tone:"acc"},{id:"hd",x:xa-17,y:-17,z:z+54,w:34,d:34,h:30,...CYL,tone:""},{id:"am",x:xa+17,y:8,z:z+30,w:20,d:10,h:10,tone:"acc"},{id:"lg",x:xa-13,y:-16,z:z-26,w:26,d:32,h:26,tone:"dark"},disc("bl",xb,z+35,r,{y:0,d:24,tone:"sun"})],V:[[-190,0,30],[225,0,30],[0,0,190]],W:S.t?[{p:[[xa-40,0,z+30],[xa-40-Math.min(60,10+S.m*S.u/6),0,z+30]],tone:"bad",arrow:1,over:1},{p:[[xb+r+3,12,z+35],[xb+r+13+S.u*3,12,z+35]],tone:"acc",arrow:1,over:1}]:[],L:[]}; }},
      {n:"발사",k:"직접 해보기",h:"무게보다 세게 밀어야 해요",b:`<p>1,000톤 로켓이 땅에서 뜨려면 <b>1,000톤을 드는 힘보다 세게</b> 밀어야 해요. 남는 힘만 속도를 내는 데 쓰여요.</p>`,
       c:S=>ctl(range("미는 힘","T",S.T,800,2000,100,num(S.T)+"톤","약하게","세게")+playBtn("launch","발사",16))+`<p>${S.end&&S.h===0?"연료만 태우고 꼼짝도 못 했어요.":S.T<=1000?"무게를 이기지 못해요.":`5초 뒤 높이는 ${num((S.T/1000-1)*G0*12.5)}m예요.`}</p>`,legend:"처음 5초 동안 무게가 그대로라고 치고 계산했어요.",
       scene:S=>{ const z=44+S.h, B=[{id:"pad",x:-75,y:-75,z:0,w:150,d:150,h:12,tone:"dark"},{id:"tw",x:-120,y:-60,z:0,w:30,d:30,h:150,tone:""},{id:"bod",x:-22,y:-22,z,w:44,d:44,h:96,...CYL,tone:"",face:"",},...nose("r",0,0,z+96,44,"bad"),prism("fn",[[-40,z-6],[-22,z+6],[-22,z+34]],{y:-4,t:8,tone:"bad"}),prism("fm",[[22,z+34],[22,z+6],[40,z-6]],{y:-4,t:8,tone:"bad"})];
         if(S.t>0) B.push(fire("fi",0,0,z,S.h<4?.75:.5+S.T/2000)); return {B,V:[[0,0,300]],L:[]}; }},
      {n:"연료와 속도",k:"직접 해보기",h:"거의 전부가 연료예요",b:`<p>로켓의 속도는 <b>내뿜는 빠르기</b>와 <b>연료의 몫</b>이 정해요. 여기서 연료는 함께 싣는 산소까지 합친 무게예요. 궤도까지는 잃는 몫을 더해 초속 약 9.4km가 필요해요.</p>`,
       c:S=>ctl(picks("연료","fu",FUEL.map(f=>f[0]),S.fu)+GAP+range("연료의 몫","p",S.p,0,96,2,S.p+"%","없음","거의 전부"))+`<p>${dv(FUEL[S.fu][1],S.p)>=NEED?"궤도에 닿을 속도예요! 남은 "+(100-S.p)+"%에 통과 엔진, 짐이 다 들어가야 해요.":"아직 모자라요."}</p>`,legend:"로켓 방정식으로 계산했어요. 내뿜는 빠르기는 대표적인 값이에요.",
       scene:S=>{ const v=dv(FUEL[S.fu][1],S.p), q=150*S.p/100, l=limit(60,215,40,NEED*14,"nd",150), B=[...(q?[{id:"fu",x:-130,y:-40,z:30,w:80,d:80,h:q,...CYL,tone:"sun"}]:[]),{id:"em",x:-130,y:-40,z:30+q,w:80,d:80,h:150-q,...CYL,tone:""},...nose("r",-90,0,180,80,"bad"),prism("fn",[[-154,14],[-130,30],[-130,70]],{y:-5,t:10,tone:"bad"}),prism("fm",[[-50,70],[-50,30],[-26,14]],{y:-5,t:10,tone:"bad"}),{id:"v",x:100,y:-35,z:0,w:70,d:70,h:Math.max(2,v*14),tone:v>=NEED?"acc":"",grow:1}];
         return {B,V:[[0,0,235],[200,0,205]],W:[l.W],L:[l.L,{id:"vv",x:135,y:40,z:0,dy:34,text:`초속 ${num(v,1)}km`}]}; }},
      {n:"무거운 연료",k:"직접 해보기",h:"연료가 연료를 날라요",b:`<p>연료도 무거워서, 그 연료를 밀 연료가 또 필요해요. 막대는 <b>1톤을 그 속도까지 보낼 때</b> 출발하는 무게예요.</p>`,
       c:S=>ctl(picks("연료","fu",FUEL.map(f=>f[0]),S.fu))+`<p>${["속도를 조금만 올려도 무게가 폭발하듯 늘어요.","초속 2km를 더할 때마다 1.8배씩 무거워져요.","빠르게 내뿜는 연료는 훨씬 가볍게 갈 수 있어요."][S.fu]}</p>`,legend:"연료 통과 엔진의 무게는 뺀 계산이에요.",
       scene:S=>{ const V=[2,4,6,8,10], b=V.map((v,i)=>({id:"b"+i,x:-225+i*92,y:-30,z:0,w:66,d:60,h:4+Math.exp(v/FUEL[S.fu][1])*4.2,tone:i===4?"bad":"sun",grow:1,delay:i*60}));
         return {B:[...b,...V.map((v,i)=>({id:"n"+i,x:-231+i*92,y:56,z:0,w:78,d:42,h:8,top:v+"km/s",ts:16}))],V:[[176,0,215]],L:[0,2,4].map(i=>above(b[i],num(Math.exp(V[i]/FUEL[S.fu][1]),1)+"톤",{tone:i===4?"bad":"mute"}))}; }},
      {n:"단 분리",k:"직접 해보기",h:"빈 통은 버리고 가요",b:`<p>연료를 다 쓴 통은 짐일 뿐이에요. <b>떼어 버리면</b> 남은 연료가 더 가벼운 로켓을 밀어요. 출발 무게와 짐은 모두 같아요.</p>`,
       c:S=>ctl(picks("로켓","n",["1단","2단","3단"],S.n)+GAP+range("다 쓴 단","go",S.go,0,S.n+1,1,S.go+"개","출발","끝"))+`<p>${S.go<=S.n?"단을 하나씩 써 보세요.":stage(S.n+1).one*(S.n+1)>=NEED?"궤도에 오를 만큼 속도를 모았어요!":"연료를 다 썼는데도 모자라요."}</p>`,legend:"짐은 출발 무게의 2%, 빈 통은 단마다 8%, 등유 로켓으로 계산했어요.",
       scene:S=>{ const n=S.n+1, s=stage(n), B=[], W=[]; let z=56, w=1; for(let i=0;i<n;i++){ const part=w*(1-s.l), h=Math.max(22,230*Math.cbrt(part)/[1.3,1.75,2][n-1]), r=62*Math.cbrt(w); const used=i<S.go&&i<n, last=i===n-1; B.push({id:"st"+i,x:(used&&!last?-190+i*62:-60)-r/2,y:(used&&!last?70:0)-r/2,z:used&&!last?0:z,w:r,d:r,h,...CYL,tone:used?"mono":["sun","acc","sun"][i]}); z+=h; w*=s.l; }
         const r=62*Math.cbrt(.02)*1.15; B.push({id:"pl",x:-60-r/2,y:-r/2,z,w:r,d:r,h:16,...CYL,tone:"bad"},...nose("r",-60,0,z+16,r,"bad")); if(S.go<n){ let zz=56; for(let i=0;i<S.go;i++) zz+=B[i].h; const q=62*Math.cbrt(s.l**S.go); B.push(fire("fi",-60+q*.3,q*.3,zz,q/46)); }
         const v=s.one*Math.min(S.go,n), l=limit(60,215,40,NEED*15,"nd",150); B.push({id:"v",x:100,y:-35,z:0,w:70,d:70,h:Math.max(2,v*15),tone:v>=NEED?"acc":"",grow:1}); return {B,V:[[-190,70,0],[-60,0,300],[200,0,205]],W:[l.W],L:[l.L]}; }},
      {n:"궤도",k:"직접 해보기",h:"계속 떨어지며 빗나가요",b:`<p>높이 400km에서 옆으로 쏘아 봐요. 충분히 빠르면 떨어지는 만큼 <b>땅도 둥글게 휘어져서</b> 영원히 빗나가요. 그게 궤도예요.</p>`,
       c:S=>ctl(range("옆으로 쏘는 빠르기","v",S.v,3,11.5,.1,`초속 ${S.v}km`,"느리게","빠르게")+playBtn("fly","쏘기",16))+`<p>${orbit(S.v).hit?"땅에 떨어졌어요. 더 빠르게!":orbit(S.v).away?"너무 빨라서 그림 밖으로 멀리 가요.":S.v<7.9?"거의 동그란 궤도예요. 우주정거장이 이래요.":"길쭉한 궤도가 됐어요."}</p>`,legend:"공기는 없다고 치고 지구의 중력으로 실제 계산했어요.",
       r:`우주정거장 높이에서도 중력은 땅의 약 89%예요. 함께 떨어지는 중이라 둥둥 떠 보여요.`,
       scene:S=>{ const o=orbit(S.v), z0=165, KM=o.k/RE, Q=([x,y])=>[x*KM,30,z0+y*KM], P=o.pts.map(Q), i=Math.min(P.length-1,Math.floor(S.k*(P.length-1))), s=P[i];
         return {B:[disc("earth",0,z0,o.k,{y:0,d:30,tone:"acc",face:"지구",fs:24}),{id:"sat",x:s[0]-7,y:31,z:s[2]-7,w:14,d:12,h:14,tone:"bad"}],V:[[-190,30,z0],[190,30,z0],[0,30,345],[0,30,-20]],W:[{p:P,tone:o.hit?"bad":"solid",over:1}],L:[]}; }}
    ]};
})();

startApp("vehicle",[L1,L2,L3,L4,L5]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
