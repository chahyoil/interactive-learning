/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";
(()=>{
const CALC="작은 예시로 실제 계산한 값이에요.";
const sig=x=>1/(1+Math.exp(-x)), f1=x=>(x<-.049?"−":"")+Math.abs(x).toFixed(1), f2=x=>(x<-.0049?"−":"")+Math.abs(x).toFixed(2), sg=x=>(x>.049?"+":"")+f1(x), neg=v=>String(v).replace("-","−");
// 늘 같은 값이 나오는 난수
const rng=s=>()=>{ s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
const gauss=r=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r());
// 바닥 타일: fn(줄, 칸) → {h,tone,top,hit}
const tiles=(id,n,m,fn,{x=0,y=0,p=36,delay=12}={})=>Array.from({length:n*m},(_,k)=>{ const r=Math.floor(k/m), c=k%m, t=fn(r,c); return {id:`${id}${r}_${c}`,x:x+c*p,y:y+r*p,z:0,w:p-3,d:p-3,grow:1,delay:(r+c)*delay,ts:Math.round(p*.5),...t,tone:(t.tone||"")+" thin"}; });
const under=(b,text,o={})=>({id:"u_"+b.id,x:b.x+b.w/2,y:b.y+b.d,z:0,dy:22,text,...o});

/* 두 입력 → 확률을 바닥 지도로. f(x1,x2)=확률, data=[[x1,x2,정답]] */
const GN=9, GP=38, GX=-GN*GP/2, MAPKEY="바닥 높이는 칸마다 가운데 값으로 계산했어요.";
function field(f,data,names){
  const ht=p=>6+p*28, at=v=>Math.max(0,Math.min(GN-1,Math.floor(v*GN))), D=data.length>20?15:19, q=v=>Math.max(D/2+2,Math.min(GN*GP-D/2-5,v*GN*GP)); // 자료는 실제 값의 자리에, 깔고 앉은 칸 중 가장 높은 칸 위에
  const B=tiles("f",GN,GN,(r,c)=>{ const p=f((c+.5)/GN,(r+.5)/GN); return {h:ht(p),tone:p>=.5?"acc":""}; },{x:GX,y:GX,p:GP});
  data.forEach(([a,b,y],i)=>{ const p=f(a,b), px=q(a)-D/2, py=q(b)-D/2, z=Math.max(...[px,px+D].flatMap(u=>[py,py+D].map(v=>ht(f((at(u/GN/GP)+.5)/GN,(at(v/GN/GP)+.5)/GN))))); B.push({id:"d"+i,x:GX+px,y:GX+py,z,w:D,d:D,h:D,tone:((p>=.5)!==!!y?"bad":y?"sun":"dark")+" thin",delay:200+i*30}); });
  return {B,L:[{id:"ax",x:0,y:-GX,z:0,dy:30,text:names[0]+" →",tone:"mute"},{id:"ay",x:-GX,y:0,z:0,dy:30,text:"← "+names[1],tone:"mute"}]};
}
const acc=(f,data)=>data.filter(([a,b,y])=>(f(a,b)>=.5)===!!y).length;
const loss=(f,data)=>data.reduce((s,[a,b,y])=>{ const p=Math.min(1-1e-9,Math.max(1e-9,f(a,b))); return s-(y?Math.log(p):Math.log(1-p)); },0)/data.length;

/* ═════════ 1. 뉴런 하나로 판단하기 ═════════ */
const DAYS=[[.9,.2,1],[.8,.5,1],[.7,.1,1],[.5,.2,1],[1,.6,1],[.6,.35,1],[.2,.3,0],[.4,.7,0],[.1,.8,0],[.6,.9,0],[.8,1,0],[.3,.55,0]];
const LIGHT=[[0,0,0],[1,0,1],[0,1,1],[1,1,0]];
const L1=(()=>{
  const sum=(S,a,b)=>{ const v=a*S.w1+b*S.w2+S.b; return Math.abs(v)<1e-9?0:v; }, z=S=>sum(S,S.x1,S.x2), f=S=>(a,b)=>sig(sum(S,a,b)), ft=x=>f2(x).replace(/(\.\d)0$/,"$1"), st=x=>(x>0?"+":"")+ft(x), go=p=>p>=.5?"나가자":"집에 있자";
  function grad(S,data,lr){ let g=[0,0,0]; for(const [a,b,y] of data){ const e=y-f(S)(a,b); g[0]+=e*a; g[1]+=e*b; g[2]+=e; } S.w1+=lr*g[0]/data.length; S.w2+=lr*g[1]/data.length; S.b+=lr*g[2]/data.length; }
  const parts=S=>[["맑음",S.x1*S.w1],["추위",S.x2*S.w2],["기본 점수",S.b],["합계",z(S)]];
  const W=S=>range("‘맑음’의 가중치","w1",S.w1,-6,6,.5,f1(S.w1),"싫어함","좋아함")+range("‘추위’의 가중치","w2",S.w2,-6,6,.5,f1(S.w2),"싫어함","좋아함");
  const adding=S=>{ const q=parts(S), B=q.map(([t,v],i)=>({id:"pt"+i,x:-220+i*118+(i===3?24:0),y:-34,z:0,w:80,d:68,h:6+Math.abs(v)*20,tone:v<-.049?"bad":i===3?"sun":"acc",grow:1,delay:i*70})); return {B,L:B.map((b,i)=>under(b,`${q[i][0]} ${st(q[i][1])}`,{tone:i===3?"sun":""}))}; };
  return {id:"neuron",title:"뉴런 하나로 판단하기",sub:"숫자 두 개를 받아 ‘예’나 ‘아니요’를 정하는 가장 작은 AI예요.",legend:CALC,
    init:()=>({step:0,x1:.8,x2:.3,w1:3,w2:-4,b:.5,z:1,n:0}),
    enter:S=>{ S.n=0; if(S.step===5) Object.assign(S,{w1:0,w2:0,b:0}); else if(S.step===6) Object.assign(S,{w1:2,w2:-1,b:0}); else Object.assign(S,{x1:.8,x2:.3,w1:3,w2:S.step===4?-1:-4,b:.5}); },
    acts:{learn:S=>{ for(let i=0;i<4;i++) grad(S,DAYS,2); S.n+=4; return S.n<200; },zero:S=>{ S.w1=S.w2=S.b=0; S.n=0; }},
    goals:[["입력, 가중치, 합계",2],["점수를 확률로 바꾸기",3],["경계선 하나로 나누기",4],["틀린 만큼 고치며 배우기",5],["뉴런 하나의 한계",6]],
    hud:S=>{ const s=S.step; if(s===3) return [["점수",f1(S.z),1],["확률",pct(sig(S.z)),1]]; if(s>3){ const d=s===6?LIGHT:DAYS; return [["맞힌 개수",`${acc(f(S),d)} / ${d.length}`,1],...(s===5?[["손실",loss(f(S),d).toFixed(2),1],["학습 횟수",S.n+"번",0]]:[])]; }
      return [["점수",s>0?ft(z(S)):"–",s===1||s===2],["판단",s>0?go(sig(z(S))):"–",s===1]]; },
    steps:[
      {n:"심판 한 명",k:"개념",h:"뉴런은 작은 심판이에요",legend:"그림에 적힌 날씨는 예시예요.",
       b:`<p>인공 뉴런은 숫자 몇 개를 받아서 <b>점수 하나</b>를 내요. 점수가 높으면 ‘예’, 낮으면 ‘아니요’예요.</p><p>날씨를 보고 나들이를 갈지 정하는 뉴런을 만들어 볼게요. ‘맑음’과 ‘추위’를 0에서 1 사이 숫자로 넣어요.</p>`,
       r:`딥러닝 모델은 이런 뉴런을 아주 많이 이어 붙인 거예요.`,
       scene:()=>({B:[{id:"i1",x:-290,y:-105,z:0,w:124,d:64,h:40,face:"맑음 0.8"},{id:"i2",x:-290,y:35,z:0,w:124,d:64,h:40,face:"추위 0.3"},{id:"nr",x:-44,y:-48,z:0,w:96,d:96,h:64,...CYL,tone:"acc",face:"뉴런",fs:22},{id:"o",x:176,y:-32,z:0,w:116,d:64,h:30,face:"나가자",tone:"sun"}],
         W:[{p:[[-160,-73,2],[-95,-26,2]],tone:"solid",arrow:1},{p:[[-160,67,2],[-75,20,2]],tone:"solid",arrow:1},{p:[[62,0,2],[134,0,2]],tone:"solid",arrow:1}],L:[{id:"pi",x:-228,y:99,z:0,dy:28,text:"입력",tone:"mute"},{id:"po",x:234,y:46,z:0,dy:30,text:"판단",tone:"mute"}]})},
      {n:"가중치",k:"직접 해보기",h:"무엇을 더 중요하게 볼까요?",
       b:`<p>입력마다 <b>가중치</b>를 곱해요. 양수면 ‘나가자’ 쪽으로, 음수면 ‘집에 있자’ 쪽으로 밀어요. 빨간 막대는 빼는 점수예요.</p>`,
       c:S=>ctl(W(S))+`<p>합계가 0 이상이면 나가요. 지금은 <b>${go(sig(z(S)))}</b>예요.</p>`,
       scene:adding},
      {n:"계산해 보기",k:"원리",h:"곱하고, 모두 더해요",
       b:`<p>뉴런이 하는 계산은 이게 거의 전부예요. 마지막에 더하는 <b>기본 점수</b>는 편향이라고 불러요. 날씨와 상관없이 원래 얼마나 나가고 싶은지예요.</p>`,
       c:S=>table(["입력","값 × 가중치","점수"],[["맑음",`${f1(S.x1)} × ${f1(S.w1)}`,ft(S.x1*S.w1)],["추위",`${f1(S.x2)} × ${f1(S.w2)}`,ft(S.x2*S.w2)],["기본 점수","",f1(S.b)],["<b>합계</b>","",`<b>${ft(z(S))}</b>`]]),
       scene:adding},
      {n:"확률로",k:"직접 해보기",h:"점수를 0~100%로 바꿔요",
       b:`<p>점수는 얼마든지 커질 수 있어서, <b>시그모이드</b>라는 S자 곡선으로 0%와 100% 사이에 눌러 담아요. 점수 0이 딱 50%예요.</p>`,
       c:S=>ctl(range("점수","z",S.z,-6,6,.5,f1(S.z),"집에 있자","나가자"))+`<p>${Math.abs(S.z)>4?"끝으로 갈수록 점수가 더 변해도 확률은 거의 그대로예요.":"가운데에서는 점수가 조금만 변해도 확률이 크게 움직여요."}</p>`,
       r:`층이 많은 모델은 중간에 ReLU처럼 더 단순한 함수를 많이 써요. 음수는 0으로, 양수는 그대로 내보내요.`,
       scene:S=>{ const k=Math.round((S.z+6)*2), B=Array.from({length:25},(_,i)=>({id:"sg"+i,x:-221+i*17.7,y:-30,z:0,w:17.7,d:60,h:6+sig(i/2-6)*110,tone:i===k?"sun":i>12?"acc":"",grow:1,delay:i*15})); return {B,L:[above(B[k],`점수 ${f1(S.z)} → ${pct(sig(S.z))}`,{tone:"sun"}),{id:"zl",x:0,y:30,z:0,dy:30,text:"점수 0",tone:"mute"}]}; }},
      {n:"경계선",k:"직접 해보기",h:"날씨 지도를 선 하나로 나눠요",legend:MAPKEY,
       b:`<p>지난 12일을 지도에 놓았어요. 노란 블록은 나간 날, 검은 블록은 집에 있던 날, <b>빨간 블록은 뉴런이 틀린 날</b>이에요. 높은 쪽이 ‘나가자’예요.</p>`,
       c:S=>ctl(W(S)+range("기본 점수","b",S.b,-4,4,.5,f1(S.b),"집에 있자","나가자"))+`<p>${acc(f(S),DAYS)===12?"모두 맞혔어요!":"빨간 블록이 없어지도록 움직여 보세요."}</p>`,
       scene:S=>field(f(S),DAYS,["맑음","추위"])},
      {n:"스스로 배우기",k:"직접 해보기",h:"이번에는 뉴런이 직접 맞춰요",legend:MAPKEY,
       b:`<p>가중치를 모두 0으로 두고 시작해요. <b>정답에서 예측을 뺀 값</b>에 그때의 입력을 곱하고, 그만큼 가중치를 조금씩 고쳐요. 이게 학습이에요.</p>`,
       c:S=>ctl(playBtn("learn","계속 학습하기",250)+act("learn","4번만 학습하기",1)+act("zero","처음으로",1))+`<p>${S.n===0?"아직 모두 50%라서 찍는 것과 같아요.":acc(f(S),DAYS)===12?`맑음 ${f1(S.w1)}, 추위 ${f1(S.w2)}. 맑으면 나가고 추우면 안 나간다는 걸 <b>스스로 알아냈어요.</b>`:"손실이 줄어들면서 경계선이 자리를 찾아가요."}</p>`,
       scene:S=>field(f(S),DAYS,["맑음","추위"])},
      {n:"한계",k:"직접 해보기",h:"선 하나로는 못 푸는 문제",
       b:`<p>계단 전등은 아래층과 위층에 스위치가 있어요. <b>둘 중 하나만 올라가야</b> 켜져요. 양옆 모서리가 켜져야 할 곳, 빨간 블록은 틀린 곳이에요.</p>`,
       c:S=>ctl(range("‘아래층’의 가중치","w1",S.w1,-6,6,.5,f1(S.w1),"−","+")+range("‘위층’의 가중치","w2",S.w2,-6,6,.5,f1(S.w2),"−","+")+range("기본 점수","b",S.b,-4,4,.5,f1(S.b),"−","+"))+`<p>${acc(f(S),LIGHT)===3?"3개가 최고예요. 선 하나로는 마주 보는 두 모서리만 떼어 낼 수 없어요.":"4개를 모두 맞혀 보세요. 잘 안 될 거예요."}</p>`,
       scene:S=>field(f(S),LIGHT,["아래층 스위치","위층 스위치"])}
    ]};
})();

/* 2 → n → 1 신경망. 전체 자료로 한 걸음씩 실제 학습해요(Adam). */
function Net(n,seed){
  const r=rng(seed), R=()=>(r()*2-1)*2, N={n,W:Array.from({length:n},()=>[R(),R(),R()]),V:Array.from({length:n},()=>R()*.5),c:0,m:null,t:0};
  N.hid=(a,b)=>N.W.map(w=>Math.tanh(w[0]*(a*2-1)+w[1]*(b*2-1)+w[2]));
  N.f=(a,b)=>sig(N.hid(a,b).reduce((s,h,i)=>s+h*N.V[i],N.c));
  N.grad=data=>{ const g=N.W.map(()=>[0,0,0,0]); let gc=0;
    for(const [a,b,y] of data){ const h=N.hid(a,b), e=(sig(h.reduce((s,v,i)=>s+v*N.V[i],N.c))-y)/data.length; gc+=e; h.forEach((v,i)=>{ const d=e*N.V[i]*(1-v*v); g[i][0]+=d*(a*2-1); g[i][1]+=d*(b*2-1); g[i][2]+=d; g[i][3]+=e*v; }); }
    return [...g.flat(),gc]; };
  N.step=(data,lr=.05)=>{ const flat=N.grad(data); N.m=N.m||flat.map(()=>[0,0]); N.t++; const up=flat.map((v,i)=>{ const m=N.m[i]; m[0]=.9*m[0]+.1*v; m[1]=.999*m[1]+.001*v*v; return lr*(m[0]/(1-.9**N.t))/(Math.sqrt(m[1]/(1-.999**N.t))+1e-8); });
    N.W.forEach((w,i)=>{ for(let k=0;k<3;k++) w[k]-=up[i*4+k]; N.V[i]-=up[i*4+3]; }); N.c-=up.at(-1); };
  return N;
}

/* ═════════ 2. 층을 쌓아 문제 풀기 ═════════ */
const L2=(()=>{
  const h1=(a,b)=>sig(10*(a+b)-5), h2=(a,b)=>sig(10*(a+b)-15), out=(a,b)=>sig(10*h1(a,b)-20*h2(a,b)-5), SW=["아래층 스위치","위층 스위치"];
  const r=rng(14), CLOUD=Array.from({length:24},(_,i)=>{ const q=i%4, a=.06+r()*.36+(q%2)*.52, b=.06+r()*.36+(q>1?.52:0); return [a,b,(q===1||q===2)?1:0]; });
  const r2=rng(7), RING=Array.from({length:28},(_,i)=>{ const inn=i<10, t=i*2.399, d=inn?.05+r2()*.13:.36+r2()*.1; return [.5+Math.cos(t)*d,.5+Math.sin(t)*d,inn?1:0]; });
  const SIZES=[1,2,3,8], memo={}, trained=n=>memo[n]||(memo[n]=(()=>{ let best=null; for(const sd of [1,2,3]){ const N=Net(n,sd); for(let i=0;i<700;i++) N.step(RING,.05); if(!best||loss(N.f,RING)<loss(best.f,RING)) best=N; } return best; })());
  // 뒤로 고치기: 아직 덜 배운 망에 (1,0)을 넣고 정답 1과 비교
  const BW={a:[1.2,.6,-.4],b:[.5,.9,-1],v:[.8,-1.1],c:-.2}, bp=(()=>{ const H=[sig(BW.a[0]+BW.a[2]),sig(BW.b[0]+BW.b[2])], p=sig(H[0]*BW.v[0]+H[1]*BW.v[1]+BW.c), e=1-p; return {H,p,e,d:H.map((h,i)=>e*BW.v[i]*h*(1-h))}; })(), plus=v=>(v>0?"+":"")+f2(v);
  function graph(vals,lab,wires){
    const at=[[-210,-80],[-210,70],[-10,-80],[-10,70],[190,-5]], names=["아래","위","뉴런1","뉴런2","전등"], B=at.map(([x,y],i)=>({id:"n"+i,x:x-38,y:y-38,z:0,w:76,d:76,h:42,...CYL,face:names[i],fs:18,tone:i===4?(vals[4]>=.5?"sun":"dark"):vals[i]>=.5?"acc":""}));
    return {B,W:wires,L:B.map((b,i)=>lab(i)&&above(b,lab(i),{tone:i===4?"sun":"",dy:-30})).filter(Boolean)};
  }
  const LINK=[[0,2],[0,3],[1,2],[1,3],[2,4],[3,4]];
  return {id:"layers",title:"층을 쌓아 문제 풀기",sub:"뉴런 하나가 못 푼 전등 문제를 여러 개가 나눠서 풀어요.",legend:CALC,
    init:()=>({step:0,h:0,a:1,b:0,seed:1,net:Net(4,1),n:0,size:1}),
    enter:S=>{ S.net=Net(4,S.seed); S.n=0; },
    acts:{train:S=>{ for(let i=0;i<10;i++) S.net.step(CLOUD,.05); S.n+=10; return S.n<400; },again:S=>{ S.seed=S.seed%5+1; S.net=Net(4,S.seed); S.n=0; }},
    goals:[["선 두 개로 나누기",1],["층: 앞 결과를 다시 입력으로",2],["앞으로 계산하기",3],["뒤로 고치기(역전파)",4],["뉴런 수와 풀 수 있는 모양",6]],
    hud:S=>{ const s=S.step; return s===0?[["스위치","2개",0],["켜지는 경우","2 / 4",1]]:s===1?[["보는 뉴런",S.h?"뉴런 2":"뉴런 1",1],["맞힌 개수",`${acc(S.h?h2:h1,LIGHT)} / 4`,0]]:s===2?[["맞힌 개수",`${acc(out,LIGHT)} / 4`,1]]:s===3?[["스위치",`${S.a?"올림":"내림"}, ${S.b?"올림":"내림"}`,1],["전등",out(S.a,S.b)>=.5?"켜짐":"꺼짐",1]]:s===4?[["예측",pct(bp.p),0],["정답","100%",0],["차이",plus(bp.e),1]]
      :s===5?[["맞힌 개수",`${acc(S.net.f,CLOUD)} / ${CLOUD.length}`,1],["손실",loss(S.net.f,CLOUD).toFixed(2),1],["학습 횟수",S.n+"번",0]]:[["중간 뉴런",SIZES[S.size]+"개",1],["맞힌 개수",`${acc(trained(SIZES[S.size]).f,RING)} / ${RING.length}`,1]]; },
    steps:[
      {n:"전등 문제",k:"개념",h:"하나만 올려야 켜지는 전등",
       b:`<p>계단 전등은 아래층과 위층 스위치 중 <b>하나만 올렸을 때</b> 켜져요. 둘 다 올리거나 둘 다 내리면 꺼져요.</p><p>뉴런 하나는 지도에 선을 하나만 그을 수 있어서 이 문제를 못 풀어요. 그럼 뉴런을 더 쓰면 어떨까요?</p>`,
       r:`이 문제는 XOR라고 불러요. 한 층짜리 신경망의 한계를 보여 주는 유명한 예예요.`,
       scene:()=>{ const B=[], L=[]; LIGHT.forEach(([a,b,y],i)=>{ const x=-150+a*160, v=-150+b*160; B.push({id:"pl"+i,x,y:v,z:0,w:130,d:130,h:8,tone:"",delay:i*90},{id:"sa"+i,x:x+14,y:v+76,z:8,w:34,d:34,h:a?34:8,tone:a?"acc":"dark",delay:i*90+150},{id:"sb"+i,x:x+80,y:v+76,z:8,w:34,d:34,h:b?34:8,tone:b?"acc":"dark",delay:i*90+200}); const lamp={id:"lm"+i,x:x+42,y:v+14,z:8,w:46,d:46,h:40,...CYL,tone:y?"sun":"dark",delay:i*90+280}; B.push(lamp); L.push(above(lamp,y?"켜짐":"꺼짐",{tone:y?"sun":"mute"})); }); return {B,L}; }},
      {n:"선 두 개",k:"직접 해보기",h:"뉴런마다 다른 선을 그어요",
       b:`<p>뉴런 두 개에 서로 다른 일을 맡겨요. 높이 솟은 쪽이 ‘예’라고 답한 곳이에요.</p>`,
       c:S=>ctl(picks("어느 뉴런의 지도를 볼까요?","h",["뉴런 1","뉴런 2"],S.h))+`<p>${S.h?"뉴런 2는 <b>‘둘 다 올라갔나?’</b>를 봐요. 앞쪽 모서리 하나만 높아요.":"뉴런 1은 <b>‘하나라도 올라갔나?’</b>를 봐요. 뒤쪽 모서리만 낮아요."}</p><p>빨간 블록은 이 뉴런만 썼을 때 틀리는 곳이에요. 혼자서는 둘 다 부족해요.</p>`,
       scene:S=>field(S.h?h2:h1,LIGHT,SW)},
      {n:"합치기",k:"원리",h:"두 답을 모아 다시 판단해요",
       b:`<p>마지막 뉴런은 스위치 대신 <b>앞 뉴런들의 답</b>을 입력으로 받아요. ‘하나라도 올라갔고, 둘 다는 아니다’면 켜요.</p>`,
       c:()=>table(["아래, 위","뉴런 1","뉴런 2","전등"],LIGHT.map(([a,b])=>[`${a}, ${b}`,f1(h1(a,b)),f1(h2(a,b)),`<b>${out(a,b)>=.5?"켜짐":"꺼짐"}</b>`]))+`<p>이렇게 중간에 낀 층을 <b>은닉층</b>이라고 해요.</p>`,
       scene:()=>field(out,LIGHT,SW)},
      {n:"앞으로 계산",k:"직접 해보기",h:"값이 앞으로 흘러가요",
       b:`<p>입력에서 출력까지 차례로 계산하는 걸 <b>순전파</b>라고 해요. 스위치를 바꾸면 뒤에 있는 값이 모두 다시 계산돼요.</p>`,
       c:S=>ctl(picks("아래층 스위치","a",["내림","올림"],S.a)+`<div style="height:10px"></div>`+picks("위층 스위치","b",["내림","올림"],S.b))+`<p>${out(S.a,S.b)>=.5?"뉴런 1만 ‘예’라고 해서 전등이 켜졌어요.":S.a?"뉴런 2도 ‘예’라고 해서 전등을 꺼요.":"아무도 ‘예’라고 하지 않아서 꺼져 있어요."}</p>`,
       scene:S=>{ const v=[S.a,S.b,h1(S.a,S.b),h2(S.a,S.b),out(S.a,S.b)]; return graph(v,i=>i<2?String(v[i]):f2(v[i]),LINK.map(([a,b])=>({from:"n"+a,to:"n"+b,tone:v[a]>=.5?"acc":"mute",arrow:1}))); }},
      {n:"뒤로 고치기",k:"원리",h:"틀린 책임을 뒤로 나눠요",
       b:`<p>아래층 스위치만 올렸으니 정답은 100%예요. 그런데 아직 덜 배운 망은 <b>${pct(bp.p)}</b>라고 했어요. 이 차이를 뒤에서 앞으로 거슬러 올라가며, 누구를 얼마나 고칠지 나눠요. 이게 <b>역전파</b>예요.</p>`,
       c:()=>table(["뉴런","낸 값","가중치","고칠 방향"],[["전등",f2(bp.p),"",`<b>${plus(bp.e)}</b>`],...bp.d.map((d,i)=>["뉴런 "+(i+1),f2(bp.H[i]),f1(BW.v[i]),`<b>${plus(d)}</b>`])])+`<p>뉴런 1은 값을 키우고 뉴런 2는 줄이면 정답에 가까워져요.</p>`,
       scene:()=>graph([1,0,...bp.H,bp.p],i=>i<2?["올림","내림"][i]:plus(i===4?bp.e:bp.d[i-2]),LINK.map(([a,b])=>({from:"n"+b,to:"n"+a,tone:"bad",arrow:1})))},
      {n:"학습시키기",k:"직접 해보기",h:"선을 스스로 찾게 해요",
       b:`<p>이번에는 가중치를 아무 값으로 두고, 앞으로 계산하고 뒤로 고치는 일을 되풀이해요. 중간 뉴런은 4개예요.</p>`,
       c:S=>ctl(playBtn("train","학습시키기",250)+act("train","10번만",1)+act("again","다른 시작값으로",1))+`<p>${S.n===0?"아직은 아무렇게나 생긴 지도예요.":acc(S.net.f,CLOUD)===CLOUD.length?`${S.n}번 학습했고 <b>모두 맞혀요.</b> 시작값을 바꿔도 되는지 해 보세요.`:"지도가 점점 노란 블록 쪽으로 솟아올라요."}</p>`,
       scene:S=>field(S.net.f,CLOUD,SW)},
      {n:"몇 개면 될까",k:"직접 해보기",h:"뉴런이 많으면 모양도 다양해요",
       b:`<p>가운데만 켜야 하는 문제예요. 중간 뉴런 수를 바꿔 가며 <b>같은 횟수만큼 학습한 결과</b>를 비교해 보세요.</p>`,
       c:S=>ctl(picks("중간 뉴런","size",SIZES.map(n=>n+"개"),S.size))+`<p>${["선이 하나뿐이라 한쪽만 잘라 낼 수 있어요.","선 두 개로는 아직 가운데만 남길 수 없어요.","선 세 개면 가운데를 둘러쌀 수 있어요.","가운데를 더 빈틈없이 감싸요."][S.size]}</p>`,
       r:`층을 여러 개 쌓기도 해요. 앞 층이 찾은 단순한 모양을 뒤층이 다시 조합할 수 있어요. 그래서 ‘딥’러닝이에요.`,
       scene:S=>field(trained(SIZES[S.size]).f,RING,["가로 위치","세로 위치"])}
    ]};
})();

/* ═════════ 3. 외우기와 배우기의 차이 ═════════ */
const L3=(()=>{
  const TRUE=x=>.5+.3*Math.sin(x*6.6-.6), MAX=9, memo={};
  // 시각 x(0~1)마다 손님 수. 공부용 10개 사이에 검증용 10개를 놓고, 공부용을 늘릴 때는 처음 자료를 그대로 두고 그 틈에 새로 끼워요.
  const at=(x,r)=>Math.min(.98,Math.max(.06,TRUE(x)+gauss(r)*.085)), BASE=(()=>{ const r=rng(50), test=new Set(Array.from({length:10},(_,k)=>Math.floor((k+1)*19/11))); return Array.from({length:20},(_,i)=>({i,x:i/19,y:at(i/19,r),test:test.has(i)})); })();
  const MORE=(()=>{ const r=rng(1), all=Array.from({length:38},(_,k)=>(Math.floor(k/2)*3+k%2+1)/57), first=new Set(Array.from({length:10},(_,j)=>Math.floor((j+.5)*3.8))), o=[...all.keys()].sort((a,b)=>first.has(b)-first.has(a)||(a*23)%38-(b*23)%38); return o.slice(0,30).map((k,i)=>({i:20+i,x:all[k],y:at(all[k],r),test:false})); })();
  const days=n=>memo[n]||(memo[n]=[...BASE,...MORE.slice(0,n-10)].sort((a,b)=>a.x-b.x));
  const basis=(x,d)=>{ const t=2*x-1, a=[1,t]; for(let k=2;k<=d;k++) a.push(2*t*a[k-1]-a[k-2]); return a.slice(0,d+1); };
  function fit(D,d,lam=0){ // 최소제곱을 가우스 소거로 풀어요
    const tr=D.filter(p=>!p.test), X=tr.map(p=>basis(p.x,d)), n=d+1, A=Array.from({length:n},(_,i)=>[...Array.from({length:n},(_,j)=>X.reduce((s,r)=>s+r[i]*r[j],0)+(i===j?(i?lam:0)+1e-9:0)),X.reduce((s,r,k)=>s+r[i]*tr[k].y,0)]);
    for(let i=0;i<n;i++){ let p=i; for(let k=i+1;k<n;k++) if(Math.abs(A[k][i])>Math.abs(A[p][i])) p=k; [A[i],A[p]]=[A[p],A[i]]; for(let k=0;k<n;k++) if(k!==i){ const m=A[k][i]/A[i][i]; for(let j=i;j<=n;j++) A[k][j]-=m*A[i][j]; } }
    const w=A.map((r,i)=>r[n]/r[i]), f=x=>basis(x,d).reduce((s,v,i)=>s+v*w[i],0), err=t=>{ const q=D.filter(p=>p.test===t); return Math.sqrt(q.reduce((s,p)=>s+(f(p.x)-p.y)**2,0)/q.length)*100; };
    return {f,tr:err(false),te:err(true)};
  }
  const n0=S=>S.step===4?[10,20,40][S.more]:10, deg=S=>[1,1,S.d,S.d,MAX,MAX][S.step], lam=S=>S.step===5&&S.l>0?10**(S.l*.6-2.5):0, now=S=>fit(days(n0(S)),deg(S),lam(S));
  const man=v=>v.toFixed(1)+"명";
  function chart(S,line){
    const D=days(n0(S)), sp=D.length>20?25/3:25, X=x=>-237.5+x*475, H=y=>y*190;
    const B=D.map(p=>({id:"q"+p.i,x:X(p.x)-sp*.38,y:-17,z:0,w:sp*.76,d:34,h:H(p.y),tone:(p.test?"sun":"acc")+(sp<14?" thin":""),grow:1,delay:p.x*240})), W=[];
    if(line){ const f=now(S).f; W.push({p:Array.from({length:121},(_,i)=>[X(i/120),17,Math.max(0,Math.min(205,H(f(i/120))))]),tone:"bad",over:1}); }
    return {B,W,V:[[-250,0,205]],L:[{id:"t0",x:-250,y:40,z:0,dy:26,text:"아침",tone:"mute"},{id:"t1",x:250,y:40,z:0,dy:26,text:"밤",tone:"mute"}]};
  }
  const lineKey="빨간 선이 모델의 예측이에요. 청록 막대는 공부용, 노란 막대는 검증용이에요.";
  return {id:"overfit",title:"외우기와 배우기의 차이",sub:"문제집을 통째로 외운 AI가 시험을 망치는 이유를 알아봐요.",legend:"청록 막대는 공부용, 노란 막대는 검증용이에요.",
    init:()=>({step:0,d:3,more:0,l:0}), enter:S=>{ S.d=3; S.more=0; S.l=0; }, acts:{},
    goals:[["검증용 자료를 따로 두는 이유",0],["너무 단순한 모델",1],["외워 버리는 모델(과적합)",2],["알맞은 복잡함 고르기",3],["과적합을 줄이는 방법",5]],
    hud:S=>{ if(S.step===0) return [["공부용","10개",0],["검증용","10개",1]]; const r=now(S); return [["공부용 오차",man(r.tr),S.step>1],["검증용 오차",man(r.te),1],["복잡함",deg(S)+"단계",S.step===2||S.step===3]]; },
    steps:[
      {n:"모의고사 따로",k:"개념",h:"모의고사 문제는 숨겨 둬요",
       b:`<p>어느 카페의 시간대별 손님 수예요. 이 자료로 <b>손님 수를 맞히는 모델</b>을 만들 거예요. (연습용으로 만든 자료예요.)</p><p>절반은 공부용으로 쓰고, 나머지는 <b>검증용으로 숨겨 둬요.</b> 모의고사처럼, 처음 보는 자료도 잘 맞히는지 보는 거예요.</p>`,
       scene:S=>chart(S)},
      {n:"너무 단순",k:"원리",h:"곧은 선은 너무 단순해요",legend:lineKey,
       b:`<p>빨간 선이 막대 끝에 가까울수록 잘 맞힌 거예요.</p><p>곧은 선 하나로는 손님이 몰렸다 빠지는 모양을 따라갈 수 없어요. 공부용도 검증용도 많이 틀리죠. 이걸 <b>과소적합</b>이라고 해요.</p>`,
       scene:S=>chart(S,1)},
      {n:"구불구불하게",k:"직접 해보기",h:"복잡하게 만들면 어떨까요?",legend:lineKey,
       b:`<p>복잡함을 올리면 선이 더 많이 휠 수 있어요. <b>두 오차가 어떻게 달라지는지</b> 보세요.</p>`,
       c:S=>ctl(range("복잡함","d",S.d,1,MAX,1,S.d+"단계","곧은 선","구불구불"))+`<p>${S.d<3?"아직 모양을 다 따라가지 못해요.":S.d<6?"흐름을 잘 따라가고 있어요.":S.d<9?"공부용은 잘 맞히는데 막대 사이에서 흔들리기 시작해요.":"공부용은 완벽한데 검증용은 크게 틀려요. 흐름이 아니라 <b>답을 외운 거예요.</b> 이게 과적합이에요."}</p>`,
       scene:S=>chart(S,1)},
      {n:"딱 좋은 곳",k:"직접 해보기",h:"검증용 오차가 가장 낮은 곳",legend:"뒷줄은 공부용 오차, 앞줄은 검증용 오차예요. 너무 높은 막대는 잘라서 그렸어요.",
       b:`<p>복잡함 1단계부터 9단계까지 모두 학습시켜 오차를 막대로 세웠어요. 공부용 오차는 계속 줄지만, 검증용 오차는 <b>내려갔다가 다시 올라가요.</b></p>`,
       c:S=>ctl(range("복잡함","d",S.d,1,MAX,1,S.d+"단계","단순","복잡"))+`<p>공부용 오차만 보면 9단계를 고르게 돼요. 검증용을 봐야 알맞은 곳이 보여요.</p>`,
       r:`검증용을 보며 골랐으니, 마지막 실력은 한 번도 안 본 시험용 자료로 따로 재요.`,
       scene:S=>{ const R=Array.from({length:MAX},(_,i)=>fit(days(10),i+1)), h=v=>4+Math.min(v,32)*4, B=[]; R.forEach((r,i)=>{ const x=-240+i*54, on=i+1===S.d; B.push({id:"ea"+i,x,y:-120,z:0,w:40,d:44,h:h(r.tr),tone:on?"acc":"",grow:1,delay:i*30},{id:"eb"+i,x,y:50,z:0,w:40,d:44,h:h(r.te),tone:on?"sun":"",grow:1,delay:i*30+100},{id:"en"+i,x,y:112,z:0,w:40,d:36,h:6,top:String(i+1),ts:19,tone:on?"sun":"",delay:i*30}); });
         const k=S.d-1; return {B,L:[above(B[k*3],`공부용 ${R[k].tr.toFixed(1)}`),above(B[k*3+1],`검증용 ${R[k].te.toFixed(1)}`,{tone:"sun"})]}; }},
      {n:"자료 늘리기",k:"직접 해보기",h:"자료가 많으면 외우기 어려워요",legend:lineKey,
       b:`<p>가장 복잡한 9단계 모델에 자료를 더 줘 볼게요. 검증용 10개는 그대로예요.</p>`,
       c:S=>ctl(picks("공부용 자료","more",["10개","20개","40개"],S.more))+`<p>${S.more?"자료가 촘촘해지니 멋대로 휠 틈이 줄었어요. <b>검증용 오차도 내려가요.</b>":"자료 사이가 비어 있어서 그 틈에서 크게 출렁여요."}</p>`,
       r:`사진을 뒤집거나 잘라서 자료를 늘리는 방법도 많이 써요. 데이터 증강이라고 해요.`,
       scene:S=>chart(S,1)},
      {n:"벌점 주기",k:"직접 해보기",h:"가중치가 커지면 벌점을 줘요",legend:lineKey,
       b:`<p>자료를 더 못 구할 때도 있어요. 그럴 땐 <b>가중치가 커질수록 벌점</b>을 매겨요. 그러면 선이 심하게 휘지 못해요. 이걸 규제라고 해요.</p>`,
       c:S=>ctl(range("벌점 세기","l",S.l,0,6,.5,S.l?S.l.toFixed(1):"없음","없음","아주 세게"))+`<p>${S.l===0?"벌점이 없으면 공부용 자료를 그대로 외워요.":S.l<2.5?"선이 조금씩 얌전해지고 있어요.":S.l<=5?"선이 부드러워지고 검증용 오차가 <b>크게 줄었어요.</b>":"벌점이 너무 세면 다시 너무 단순해져요."}</p>`,
       scene:S=>chart(S,1)}
    ]};
})();

/* ═════════ 4. 사진을 알아보는 눈 ═════════ */
const L4=(()=>{
  const PIC={세로줄:["...9....","...9....","...9....","...9....","...9....","...9....","...9....","...9...."],가로줄:["........","........","........","99999999","........","........","........","........"],네모:["........",".999999.",".9....9.",".9....9.",".9....9.",".9....9.",".999999.","........"],니은:["........",".9......",".9......",".9......",".9......",".9......",".999999.","........"]}, NAMES=Object.keys(PIC);
  const img=n=>PIC[NAMES[n]].map(r=>[...r].map(c=>c==="."?0:+c)), shift=a=>a.map(r=>[0,...r.slice(0,-1)]);
  const FIL=[["세로선 찾기",[[-1,2,-1],[-1,2,-1],[-1,2,-1]]],["가로선 찾기",[[-1,-1,-1],[2,2,2],[-1,-1,-1]]],["흐리게",[[1,1,1],[1,1,1],[1,1,1]]]];
  const conv=(a,k)=>Array.from({length:6},(_,r)=>Array.from({length:6},(_,c)=>k.reduce((s,q,i)=>s+q.reduce((t,w,j)=>t+w*a[r+i][c+j],0),0)));
  const relu=m=>m.map(r=>r.map(v=>Math.max(0,v))), pool=m=>[0,1,2].map(r=>[0,1,2].map(c=>Math.max(m[r*2][c*2],m[r*2][c*2+1],m[r*2+1][c*2],m[r*2+1][c*2+1])));
  const pic=S=>S.step===4&&S.mv?shift(S.a):S.a, map=S=>relu(conv(pic(S),FIL[S.f][1])), top=S=>S.f===2?81:54;
  const P8=34, at=S=>[Math.floor(S.pos/6),S.pos%6];
  const image=(S,o={})=>tiles("im",8,8,(r,c)=>{ const v=pic(S)[r][c], on=o.win&&r>=o.win[0]&&r<o.win[0]+3&&c>=o.win[1]&&c<o.win[1]+3; return {h:on?11:6,tone:on?"sun":v?"acc":"",top:o.num?String(v):"",hit:o.hit?["tap",r*8+c]:null}; },{x:o.x??-300,y:-136,p:P8,delay:8});
  const fmap=(m,max,o={})=>tiles("fm",m.length,m.length,(r,c)=>({h:4+m[r][c]/max*42,tone:r*m.length+c===o.now?"sun":m[r][c]>max*.3?"acc":""}),{x:o.x??60,y:o.y??-102,p:P8,delay:8});
  const LB=(x,y,text,id)=>({id,x,y,z:0,dy:28,text,tone:"mute"});
  const guess=a=>{ const s=f=>relu(conv(a,f)).flat().reduce((x,y)=>x+y,0), v=s(FIL[0][1]), h=s(FIL[1][1]), t=v+h; return {v,h,p:t?softmax([4*(v-h)/t,4*(h-v)/t,8*Math.min(v,h)/t-1]):[1/3,1/3,1/3]}; };
  const KIND=["세로줄","가로줄","둘 다"];
  return {id:"cnn",title:"사진을 알아보는 눈",sub:"작은 돋보기로 사진을 훑어 선과 모양을 찾아내는 방법이에요.",legend:CALC,
    init:()=>({step:0,a:img(2),g:2,f:0,pos:6,mv:0,set tap(i){ const r=Math.floor(i/8), c=i%8; this.a=this.a.map(q=>[...q]); this.a[r][c]=this.a[r][c]?0:9; this.g=-1; }}),
    enter:S=>{ S.g=S.step===4?0:S.step===6?3:2; S.a=img(S.g); S.f=0; S.mv=0; S.pos=S.step===2?0:6; },
    changed:(S,k)=>{ if(k==="g") S.a=img(S.g); },
    acts:{scan:S=>{ S.pos=S.pos>=35?0:S.pos+1; return S.pos<35; },clear:S=>{ S.a=S.a.map(r=>r.map(()=>0)); S.g=-1; }},
    goals:[["사진은 숫자판",0],["필터: 작은 돋보기",1],["훑어서 특징 지도 만들기",2],["줄여서 요점만 남기기",4],["선에서 물건까지",5]],
    hud:S=>{ const s=S.step; if(s===0) return [["사진 크기","8 × 8",1],["숫자","64개",1]]; if(s===1) return [["위치",`${at(S)[0]+1}줄 ${at(S)[1]+1}칸`,1],["합계",neg(conv(S.a,FIL[0][1])[at(S)[0]][at(S)[1]]),1]]; if(s===2) return [["훑은 곳",`${S.pos+1} / 36`,1]]; if(s===3) return [["필터",FIL[S.f][0],1],["가장 큰 값",Math.max(...map(S).flat()),0]]; if(s===4) return [["특징 지도","36칸",0],["줄인 지도","9칸",1]]; if(s===5) return [["층","4개",0]];
      const g=guess(S.a); return [["세로선 점수",g.v,0],["가로선 점수",g.h,0],["판단",g.v+g.h?KIND[argmax(g.p)]:"–",1]]; },
    steps:[
      {n:"숫자판",k:"직접 해보기",h:"컴퓨터에게 사진은 숫자예요",
       b:`<p>사진을 크게 확대하면 작은 칸(픽셀)이 나와요. 칸마다 <b>밝기가 숫자로</b> 적혀 있어요. 여기서는 0이 빈 곳, 9가 칠한 곳이에요.</p>`,
       c:S=>ctl(picks("그림 고르기","g",NAMES,S.g))+`<p>바닥의 칸을 눌러 직접 그려도 돼요.</p>`,
       r:`컬러 사진은 빨강, 초록, 파랑 세 장이 겹쳐 있어요. 칸마다 숫자가 3개예요.`,
       scene:S=>({B:image(S,{num:1,hit:1,x:-136}),L:[]})},
      {n:"돋보기 하나",k:"직접 해보기",h:"3×3 돋보기로 조금씩 봐요",
       b:`<p>노란 칸이 돋보기, <b>필터</b>가 보는 곳이에요. 겹친 칸끼리 곱해서 모두 더해요. 이 필터는 <b>가운데 세로줄만 칠해져 있을 때</b> 큰 값이 나와요.</p>`,
       c:S=>{ const [r,c]=at(S), a=S.a, v=conv(a,FIL[0][1])[r][c], col=[0,1,2].map(j=>a[r][c+j]+a[r+1][c+j]+a[r+2][c+j]); return ctl(range("돋보기 위치","pos",S.pos,0,35,1,`${r+1}줄 ${c+1}칸`,"처음","끝"))+table(["왼쪽","가운데","오른쪽","합계"],[[`−1 × ${col[0]}`,`2 × ${col[1]}`,`−1 × ${col[2]}`,`<b>${neg(v)}</b>`]]); },
       scene:S=>({B:[...image(S,{win:at(S),num:1}),...tiles("k",3,3,(r,c)=>({h:8,top:neg(FIL[0][1][r][c]),tone:FIL[0][1][r][c]>0?"sun":""}),{x:70,y:-70,p:48})],L:[LB(-164,136,"사진","a1"),LB(142,74,"필터","a2")]})},
      {n:"훑기",k:"직접 해보기",h:"사진 전체를 훑어요",
       b:`<p>같은 필터를 한 칸씩 옮기며 되풀이해요. 나온 숫자를 자리대로 놓으면 <b>특징 지도</b>가 돼요. 높은 곳이 ‘여기 세로선이 있어요’라는 표시예요.</p>`,
       c:S=>ctl(playBtn("scan","훑기",160)+`<div style="height:10px"></div>`+range("훑은 곳","pos",S.pos,0,35,1,`${S.pos+1} / 36`,"처음","끝"))+`<p>${S.pos>=35?"양쪽 세로선만 또렷하게 남았어요. 가로선은 거의 사라졌고요.":"음수가 나오면 0으로 둬요."}</p>`,
       scene:S=>{ const m=map(S).map((r,i)=>r.map((v,j)=>i*6+j<=S.pos?v:0)); return {B:[...image(S,{win:at(S)}),...fmap(m,54,{now:S.pos})],L:[LB(-164,136,"사진","a1"),LB(162,102,"특징 지도","a2")]}; }},
      {n:"필터 바꾸기",k:"직접 해보기",h:"필터마다 보는 게 달라요",
       b:`<p>필터 안의 숫자를 바꾸면 찾아내는 것도 달라져요.</p>`,
       c:S=>ctl(picks("필터","f",FIL.map(f=>f[0]),S.f)+`<div style="height:10px"></div>`+picks("그림","g",NAMES,S.g))+`<p>${["세로로 이어진 곳만 높아요.","가로로 이어진 곳만 높아요.","주변을 모두 더해서 그림이 번진 것처럼 보여요."][S.f]}</p>`,
       r:`필터 숫자는 사람이 정하지 않아요. 앞 레슨처럼 틀린 만큼 고치면서 스스로 찾아내요.`,
       scene:S=>({B:[...image(S),...fmap(map(S),top(S))],L:[LB(-164,136,"사진","a1"),LB(162,102,"특징 지도","a2")]})},
      {n:"줄이기",k:"직접 해보기",h:"네 칸 중 가장 큰 값만 남겨요",
       b:`<p>2×2칸마다 <b>가장 큰 값 하나</b>만 남겨요. 이걸 풀링이라고 해요. 지도가 작아져서 계산이 줄고, 위치가 조금 달라져도 비슷한 결과가 나와요.</p>`,
       c:S=>ctl(picks("세로줄 그림을 옮겨 보세요","mv",["그대로","오른쪽으로 한 칸"],S.mv))+`<p>${S.mv?"특징 지도의 선은 한 칸 옮겨졌는데 <b>줄인 지도는 그대로</b>예요.":"특징 지도에서 세로선이 어디 있는지 보고 옮겨 보세요."}</p>`,
       scene:S=>{ const m=map(S), q=pool(m); return {B:[...fmap(m,54,{x:-230}),...tiles("po",3,3,(r,c)=>({h:4+q[r][c]/54*42,tone:q[r][c]?"sun":""}),{x:50,y:-90,p:60})],L:[LB(-128,102,"특징 지도","a2"),LB(140,90,"줄인 지도","a3")]}; }},
      {n:"겹겹이",k:"개념",h:"선이 모여 모양, 모양이 모여 물건",legend:"층마다 보는 것을 간단히 나타낸 그림이에요.",
       b:`<p>특징 지도를 다시 다음 층의 입력으로 넣어요. 첫 층은 선을 찾고, 다음 층은 <b>선이 모인 모서리</b>를, 그다음은 바퀴나 창문 같은 <b>부분</b>을 찾아요.</p><p>이렇게 훑는 층을 쌓은 신경망을 <b>CNN</b>이라고 해요.</p>`,
       r:`학습이 끝난 CNN의 첫 층을 열어 보면 정말로 선과 색 경계를 찾는 필터가 많이 나와요.`,
       scene:()=>({B:["선","모서리","바퀴, 창문","자동차"].map((t,k)=>({id:"sl"+k,x:-170+k*30,y:-110+k*20,z:k*46,w:340-k*60,d:220-k*40,h:42,face:t,fs:22,tone:["dark","","acc","sun"][k],delay:k*160})),L:[]})},
      {n:"맞혀 보기",k:"직접 해보기",h:"직접 그려서 물어보세요",legend:"필터 계산은 진짜이고, 마지막 판단 규칙은 단순하게 만든 예시예요.",
       b:`<p>바닥의 칸을 눌러 그림을 그려 보세요. 세로선과 가로선 필터의 점수를 모아 <b>무엇이 있는지</b> 판단해요.</p>`,
       c:S=>ctl(picks("그림 불러오기","g",NAMES,S.g)+`<div style="height:10px"></div>`+act("clear","모두 지우기",1))+`<p>점 하나만 찍거나 비스듬한 선도 그려 보세요. 준비하지 않은 그림에도 셋 중 하나로 <b>억지로 답해요.</b></p>${guess(S.a).v+guess(S.a).h?"":"<p>지금은 두 점수가 모두 0이라 판단하지 못해요.</p>"}`,
       scene:S=>{ const g=guess(S.a), p=g.p, i0=g.v+g.h?argmax(p):-1, d=KIND.map((t,i)=>({id:"g"+i,x:30+i*112,y:-32,z:0,w:74,d:64,h:8+p[i]*120,tone:i===i0?"sun":"",grow:1})); return {B:[...image(S,{hit:1,x:-310}),...d],L:d.map((b,i)=>under(b,`${KIND[i]} ${pct(p[i])}`,{tone:i===i0?"sun":"mute"}))}; }}
    ]};
})();

/* ═════════ 5. 그림을 만드는 AI ═════════ */
const L5=(()=>{
  const ART={하트:[".......",".##.##.","#######","#######",".#####.","..###..","...#..."],십자:["..###..","..###..","#######","#######","#######","..###..","..###.."],액자:["#######","#.....#","#.....#","#.....#","#.....#","#.....#","#######"],세모:[".......","...#...","..###..","..###..",".#####.",".#####.","#######"]};
  const NM=Object.keys(ART), X0=NM.map(n=>ART[n].flatMap(r=>[...r].map(c=>c==="#"?1:-1))), T=12;
  const ab=t=>t===0?1:Math.cos(t/T*Math.PI/2*.97)**2, noise=sd=>{ const r=rng(sd*97+3); return Array.from({length:49},()=>gauss(r)); };
  const mix=(x,e,t)=>x.map((v,i)=>Math.sqrt(ab(t))*v+Math.sqrt(1-ab(t))*e[i]);
  // 그림 네 장만 아는 모델: 지금 모습이 각 그림에 잡음을 섞은 것일 확률을 정확히 계산해요.
  const who=(x,t,only=-1)=>{ const a=ab(t), s=1-a+1e-6; return softmax(X0.map((q,k)=>only>=0&&k!==only?-1e9:-q.reduce((u,v,i)=>u+(x[i]-Math.sqrt(a)*v)**2,0)/(2*s))); };
  const clean=(x,t,only)=>{ const w=who(x,t,only); return x.map((_,i)=>w.reduce((s,v,k)=>s+v*X0[k][i],0)); };
  const eps=(x,t,only)=>{ const c=clean(x,t,only), a=ab(t); return x.map((v,i)=>(v-Math.sqrt(a)*c[i])/Math.sqrt(1-a)); };
  const back=(x,t,only)=>mix(clean(x,t,only),eps(x,t,only),t-1);
  const sheet=(id,x,{k=26,tone,...o}={})=>tiles(id,7,7,(r,c)=>{ const v=x[r*7+c]; return {h:4+Math.max(0,Math.min(1.5,(v+1)/2))*k,tone:tone?tone(v):v>0?"acc":""}; },{p:40,x:-140,y:-140,delay:10,...o});
  // 위조범과 감정사(GAN): 동전 무게만 흉내 내는 1차원 모델
  const cdf=m=>{ const a=Math.abs(m), t=1/(1+.2316419*a), q=.3989423*Math.exp(-m*m/2)*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274)))); return m>0?1-q:q; };
  const Z=Array.from({length:40},(_,i)=>{ let lo=-4, hi=4; for(let k=0;k<40;k++){ const m=(lo+hi)/2; cdf(m)<(i+.5)/40?lo=m:hi=m; } return (lo+hi)/2; });
  const RE=8, judge=(S,x)=>sig(S.da*(x-6)+S.db), mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
  const right=S=>mean(Z.flatMap(z=>[judge(S,RE+z)>=.5?1:0,judge(S,S.mu+z)<.5?1:0]));
  const trainD=(S,n)=>{ for(let k=0;k<n;k++){ let ga=0, gb=0; for(const z of Z){ const r=RE+z, g=S.mu+z, er=1-judge(S,r), ef=-judge(S,g); ga+=(er*(r-6)+ef*(g-6))/40; gb+=(er+ef)/40; } S.da+=.1*(ga-.02*S.da); S.db+=.1*(gb-.02*S.db); } };
  const gan=()=>({mu:3,da:0,db:0,g:0});
  const LB=(x,y,text,id,tone="mute")=>({id,x,y,z:0,dy:28,text,tone});
  function coins(S){ const hist=m=>{ const n=Array(13).fill(0); Z.forEach(z=>{ n[Math.max(0,Math.min(12,Math.round(m+z)))]++; }); return n; }, a=hist(RE), b=hist(S.mu), B=[];
    for(let i=0;i<13;i++){ const x=-234+i*39; B.push({id:"ra"+i,x,y:-95,z:0,w:33,d:40,h:4+a[i]*5,tone:(a[i]?"acc":"")+" thin",grow:1,delay:i*20},{id:"rb"+i,x,y:20,z:0,w:33,d:40,h:4+b[i]*5,tone:(b[i]?"sun":"")+" thin",grow:1,delay:i*20+80},{id:"rn"+i,x,y:78,z:0,w:33,d:30,h:4,top:String(i),ts:15,tone:"thin"}); }
    return {B,L:[{id:"k1",x:-280,y:-75,z:0,dy:0,text:"진짜"},{id:"k2",x:-280,y:40,z:0,dy:0,text:"가짜",tone:"sun"},{id:"k3",x:20,y:108,z:0,dy:42,text:"무게(g)",tone:"mute"}]}; }
  return {id:"generate",title:"그림을 만드는 AI",sub:"잡음에서 그림을 꺼내는 방법과, 속고 속이며 배우는 방법이에요.",legend:CALC,
    init:()=>({step:0,t:4,sd:1,x:noise(1),k:T,w:0,...gan()}),
    enter:S=>{ S.t=S.step===2?7:4; S.k=T; S.x=noise(S.sd); Object.assign(S,gan()); if(S.step===5) trainD(S,300); },
    changed:(S,k)=>{ if(k==="w"){ S.k=T; S.x=noise(S.sd); } },
    acts:{peel:S=>{ if(S.k===0){ S.k=T; S.x=noise(S.sd); return true; } const o=S.step===4?S.w:-1; S.x=S.k===1?clean(S.x,1,o):back(S.x,S.k,o); S.k--; return S.k>0; },other:S=>{ S.sd=S.sd%9+1; S.k=T; S.x=noise(S.sd); },
      duel:S=>{ trainD(S,60); S.mu+=.6*mean(Z.map(z=>S.da*(1-judge(S,S.mu+z)))); S.g++; return S.g<40; },reset:S=>{ Object.assign(S,gan()); }},
    goals:[["알아보기와 만들기의 차이",0],["잡음을 섞고 걷어내기(확산)",3],["말로 원하는 그림 시키기",4],["위조범과 감정사(GAN)",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["시작점","잡음",0]]; if(s===1||s===2) return [["섞은 잡음",pct(1-ab(S.t)),1]]; if(s===3||s===4) return [["남은 걸음",S.k+"번",1],s===4?["시킨 말",NM[S.w],1]:["가장 닮은 그림",NM[argmax(who(S.x,Math.max(1,S.k)))],0]];
      return [["진짜 평균",RE+"g",0],["가짜 평균",S.mu.toFixed(1)+"g",s===6],["감정사 정답률",pct(right(S)),1]]; },
    steps:[
      {n:"거꾸로 하기",k:"개념",h:"알아보기를 거꾸로 하면 만들기",legend:"그림은 설명용으로 만든 작은 예시예요.",
       b:`<p>지금까지 본 AI는 그림을 받아 <b>‘하트’라는 말</b>을 내놓았어요. 그림을 만드는 AI는 거꾸로 <b>말을 받아 그림</b>을 내놓아요.</p><p>그런데 ‘하트’ 그림은 하나가 아니라 셀 수 없이 많아요. 그래서 매번 다른 시작점이 필요해요. 그게 <b>잡음</b>이에요.</p>`,
       scene:()=>{ const g=(id,x,y)=>tiles(id,7,7,(r,c)=>({h:X0[0][r*7+c]>0?14:4,tone:X0[0][r*7+c]>0?"acc":""}),{p:17,x,y,delay:8}), go=(a,b,y)=>({p:[[a,y,2],[b,y,2]],tone:"solid",arrow:1});
         return {B:[...g("sa",-296,-165),{id:"m1",x:-60,y:-146,z:0,w:100,d:80,h:36,tone:"dark",face:"AI",fs:24},{id:"w1",x:164,y:-134,z:0,w:100,d:56,h:26,fs:19,face:"하트",tone:"sun"},{id:"w2",x:-276,y:82,z:0,w:100,d:56,h:26,fs:19,face:"하트",tone:"sun"},{id:"m2",x:-60,y:70,z:0,w:100,d:80,h:36,tone:"dark",face:"AI",fs:24},...g("sb",130,51)],W:[go(-166,-106,-106),go(50,128,-106),go(-166,-106,110),go(50,122,110)],L:[LB(-10,-66,"알아보기","k1"),LB(-10,150,"만들기","k2","sun")]}; }},
      {n:"잡음 섞기",k:"직접 해보기",h:"먼저 그림을 망가뜨려요",
       b:`<p>그림에 <b>잡음</b>을 조금씩 섞어요. 칸마다 아무 숫자나 더하는 거예요. 끝까지 섞으면 무슨 그림이었는지 알 수 없어요.</p>`,
       c:S=>ctl(range("섞은 정도","t",S.t,0,T,1,S.t?pct(1-ab(S.t)):"0%","깨끗한 그림","거의 잡음뿐"))+`<p>${S.t===0?"잡음이 없는 하트예요.":S.t<6?"아직 하트가 보여요.":S.t<10?"하트였다는 걸 알아보기 어려워졌어요.":"이제 하트의 흔적이 거의 없어요."}</p>`,
       scene:S=>({B:sheet("s",S.t?mix(X0[0],noise(1),S.t):X0[0]),L:[],V:[[-140,-140,44]]})},
      {n:"잡음 맞히기",k:"직접 해보기",h:"섞인 잡음이 무엇인지 맞혀요",
       b:`<p>모델은 망가진 그림을 보고 <b>‘이만큼이 잡음이에요’</b>를 맞히도록 배워요. 맞힌 잡음을 덜어 내면 원래 그림을 짐작할 수 있어요. 잡음이 많을수록 빗나가기 쉬워요.</p>`,
       c:S=>{ const w=who(mix(X0[0],noise(1),S.t),S.t); return ctl(range("섞은 정도","t",S.t,1,T,1,pct(1-ab(S.t)),"조금","많이"))+`<p>모델 생각: ${NM.map((n,i)=>`${n} ${pct(w[i])}`).join(", ")}</p>`; },
       r:`정답은 이미 알고 있어요. 잡음을 섞은 게 우리니까요. 그래서 사진만 많이 있으면 문제를 얼마든지 만들 수 있어요.`,
       scene:S=>{ const x=mix(X0[0],noise(1),S.t), o={p:25,k:20,y:-87}; return {B:[...sheet("s",x,{...o,x:-330}),...sheet("e",eps(x,S.t),{...o,x:-87,tone:v=>v>0?"dark":""}),...sheet("c",clean(x,S.t),{...o,x:156})],L:[LB(-243,88,"망가진 그림","k1"),LB(0,88,"맞힌 잡음","k2"),LB(243,88,"잡음을 뺀 그림","k3","sun")]}; }},
      {n:"걷어내기",k:"직접 해보기",h:"잡음에서 그림을 꺼내요",
       b:`<p>이제 <b>잡음만</b> 주고 시작해요. 조금 맞히고 조금 걷어내기를 ${T}번 되풀이하면 없던 그림이 나타나요. 이 방법이 <b>확산 모델</b>이에요.</p>`,
       c:S=>ctl(playBtn("peel",S.k===0?"처음부터 다시":"걷어내기",350)+act("other","다른 잡음으로",1))+`<p>${S.k===T?"아직은 아무 그림도 아니에요.":S.k>0?"뭔가 떠오르고 있어요.":`<b>${NM[argmax(who(S.x,1))]}</b> 그림이 나왔어요. 시작 잡음을 바꾸면 다른 그림이 나오기도 해요.`}</p>`,
       r:`이 작은 모델은 그림 4장만 알아서 외운 그림을 그대로 꺼내요. 진짜 모델은 아주 많은 그림으로 배워서 본 적 없는 조합도 만들어요.`,
       scene:S=>({B:sheet("s",S.x),L:[],V:[[-140,-140,44]]})},
      {n:"말로 시키기",k:"직접 해보기",h:"말이 방향을 정해 줘요",
       b:`<p>걷어낼 때마다 <b>어떤 그림인지 말로 함께</b> 알려 주면, 같은 잡음에서도 그쪽으로 걷어내요.</p>`,
       c:S=>ctl(picks("어떤 그림을 만들까요?","w",NM,S.w)+`<div style="height:10px"></div>`+playBtn("peel",S.k===0?"처음부터 다시":"걷어내기",350))+`<p>${S.k===0?`같은 잡음에서 <b>${NM[S.w]}</b> 그림이 나왔어요. 다른 말도 골라 보세요.`:"말을 고르고 걷어내 보세요. 시작 잡음은 늘 같아요."}</p>`,
       r:`글로 그림을 만드는 서비스들이 이런 방식을 많이 써요. 글을 숫자 묶음으로 바꿔서 걸음마다 함께 넣어요.`,
       scene:S=>({B:sheet("s",S.x),L:[],V:[[-140,-140,44]]})},
      {n:"위조범과 감정사",k:"개념",h:"두 AI를 겨루게 하는 방법",legend:"무게마다 동전이 몇 개인지 쌓은 그림이에요.",
       b:`<p>확산보다 먼저 유행한 방법이에요. <b>위조범</b>은 가짜 동전을 만들고, <b>감정사</b>는 진짜인지 가려내요. 서로 이기려다 함께 실력이 늘어요. 이게 <b>GAN</b>이에요.</p><p>뒷줄이 진짜 동전, 앞줄이 가짜 동전의 무게예요. 지금은 너무 가벼워서 바로 들켜요.</p>`,
       scene:coins},
      {n:"겨루기",k:"직접 해보기",h:"들킬 때마다 더 비슷하게",legend:"무게마다 동전이 몇 개인지 쌓은 그림이에요.",
       b:`<p>한 판마다 감정사가 먼저 연습하고, 위조범은 <b>감정사가 속을 만한 쪽</b>으로 무게를 바꿔요.</p>`,
       c:S=>ctl(playBtn("duel","겨루기",250)+act("duel","한 판만",1)+act("reset","처음으로",1))+`<p>${S.g===0?"감정사도 아직 초보라 찍고 있어요.":right(S)>.8?`${S.g}판째. 감정사가 아직 잘 가려내요.`:right(S)>.55?`${S.g}판째. 가짜가 비슷해져서 감정사가 자주 틀려요.`:`${S.g}판째. 감정사 정답률이 50%에 가까워요. <b>찍는 것과 비슷한 실력</b>이에요.`}</p>`,
       r:`GAN은 그림을 한 번에 만들어서 빠르지만, 둘의 실력을 맞추기가 까다로워요. 요즘 그림 만들기에는 확산 방식을 더 많이 써요.`,
       scene:coins}
    ]};
})();

startApp("dl",[L1,L2,L3,L4,L5]);
})();

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
