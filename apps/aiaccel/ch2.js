"use strict";
/* ═════════ 2장 루프라인과 커널 줄이기 ═════════ */

/* 새 부품 1: 루프라인 그래프. 화면을 마주 보는 판이라 화면 좌표로 그려요.
   peak(조 번/초), bw(TB/초), dots:[{i:연산 강도,t:글,c:"sun|bad|acc",v:실제 속도}], ridge:1이면 꺾이는 점 표시 */
ART.aiaccel2Roof=(w,d,h,o)=>{
  const peak=o.peak||100, bw=o.bw||2, X0=-176, X1=214, Y0=108, Y1=-116;
  const X=i=>X0+(Math.log2(i)+4)/14*(X1-X0), Y=v=>Y0-(Math.log10(Math.max(.1,v))+1)/4*(Y0-Y1), f=v=>v.toFixed(1);
  const ln=(a,b,c,wd,dash)=>`<path class="i" d="M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}" style="fill:none;stroke:${c};stroke-width:${wd}${dash?";stroke-dasharray:5 5":""}"/>`;
  const tx=(t,x,y,s,c="#4b5670")=>`<text x="${f(x)}" y="${f(y)}" font-size="${s}" style="fill:${c}">${t}</text>`;
  let s=`<rect x="-236" y="-156" width="472" height="316" rx="16" style="fill:#fff"/>`;
  [.1,1,10,100,1000].forEach(v=>s+=ln([X0,Y(v)],[X1,Y(v)],"#e3e8f0",1.200)+tx(v,X0-20,Y(v),13));
  [[1/16,"1/16"],[1/4,"1/4"],[1,"1"],[4,"4"],[16,"16"],[64,"64"],[256,"256"],[1024,"1024"]].forEach(([v,t])=>s+=ln([X(v),Y0],[X(v),Y1],"#e3e8f0",1.200)+tx(t,X(v),Y0+14,13));
  s+=tx("연산 강도 (번/바이트)",20,Y0+36,14)+tx("속도 (조 번/초)",-160,Y1-22,14);
  const r=peak/bw, from=Math.max(1/16,.1/bw);
  s+=ln([X(from),Y(bw*from)],[X(r),Y(peak)],"#2f9e8f",5)+ln([X(r),Y(peak)],[X1,Y(peak)],"#d4553f",5);
  s+=tx("계산 지붕",X1-40,Y(peak)-42,14,"#b23d29")+tx("대역폭 지붕",X(r)-108,Y(peak)+22,14,"#1f7468");
  if(o.ridge) s+=ln([X(r),Y(peak)],[X(r),Y0],"#4b5670",1.600,1)+`<circle cx="${f(X(r))}" cy="${f(Y(peak))}" r="6" style="fill:#fff;stroke:#24304a;stroke-width:3"/>`+tx("릿지 "+Math.round(r*10)/10,X(r)+32,Y0-12,14,"#24304a");
  (o.dots||[]).forEach(q=>{ const i=Math.max(1/16,Math.min(1024,q.i)), cx=X(i), cy=Y(q.v??Math.min(peak,bw*i)), c={sun:"#eeb04a",bad:"#d4553f",acc:"#3f6fd0"}[q.c||"sun"];
    s+=ln([cx,cy],[cx,Y0],c,1.800,1)+`<circle cx="${f(cx)}" cy="${f(cy)}" r="8" style="fill:${c};stroke:#24304a;stroke-width:2.500"/>`;
    if(q.t) s+=tx(q.t,Math.max(X0+44,Math.min(X1-44,cx+(q.dx||0))),cy+(q.dy??22),15,"#24304a"); });
  return s;
};
SIZE.aiaccel2Roof=[10,10,2];
// 그래프 판이 화면에 다 들어오게 하는 네 귀퉁이
ART.aiaccel2Roof.view=[[-240,-160],[240,-160],[-240,164],[240,164]].map(([a,b])=>[a/(2*C),-a/(2*C),-b]);

/* 새 부품 2: 바닥에 펼친 점수 표. cells×cells 칸, map은 칸마다 한 글자(. 빔, a s g b 색, h 점선) */
ART.aiaccel2Grid=(w,d,h,o)=>{
  const n=o.cells||8, m=o.map||"", g=(w-16)/n, col={a:"var(--acc-l)",s:"var(--sun)",g:"#8fd0a0",b:"var(--bad-l)",".":"#eef2f7"};
  let s=cube(0,0,0,w,d,h,MAT.steel);
  for(let r=0;r<n;r++) for(let c=0;c<n;c++){ const k=m[r*n+c]||".", x=8+c*g+g*.07, y=8+r*g+g*.07;
    s+=onT(x,y,g*.86,g*.86,h,k==="h"?"none":col[k],k==="h"?'class="dash"':'class="k"'); }
  return s;
};
SIZE.aiaccel2Grid=[250,250,10];

const ROOFLINE=(()=>{
  const P=100, B=2, IS=[1/8,1/4,1/2,1,2,4,8,16,32,64,128,256], att=(i,p=P,b=B)=>Math.min(p,b*i);
  const fi=i=>i<1?"1/"+Math.round(1/i):String(Math.round(i*10)/10), sp=v=>(v<10?String(Math.round(v*100)/100):num(v))+"조 번";
  const JOB=[["벡터 덧셈",1/12,"1/12"],["행렬×벡터",.5,"0.5"],["큰 행렬 곱",170,"170"],["어떤 커널",32,"32"]];
  const FIX=[["계산 2배 칩",200,2,8],["대역폭 2배",100,4,8],["읽는 바이트 절반",100,2,16]];
  const roof=(o,extra=[])=>({B:[part("aiaccel2Roof","rf",0,0,o),...extra],V:ART.aiaccel2Roof.view});
  const HW="칩 값은 예시예요: 최대 100조 번/초, 대역폭 2TB/초.";
  return {id:"roofline",title:"루프라인 모델",sub:"계산 속도와 메모리 대역폭, 둘 중 무엇이 발목을 잡는지 그림 하나로 봐요.",legend:HW,key:"roofline 루프라인 대역폭 연산 강도 릿지 병목",
    init:()=>({step:0,i:4,g:-1,job:0,ans:-1,pk:100,bwv:2,fix:0,meas:6}), enter:S=>{ S.ans=-1; S.g=-1; },
    changed:(S,k)=>{ if(k==="job") S.ans=-1; },
    goals:[["두 가지 한계",0],["낮은 쪽이 속도를 정해요",2],["꺾이는 점 구하기",3],["어느 쪽 한계인지 판정",4],["칩이 바뀌면 지붕도",5],["실제 속도 견주기",7]],
    hud:S=>{ const s=S.step, i=IS[S.i];
      if(s===0) return [["계산","100조 번/초",0],["대역폭","2TB/초",0]];
      if(s===1) return [["1바이트당 계산",fi(i)+"번",0],["실제 속도",sp(att(i))+"/초",1]];
      if(s===2) return [["연산 강도",fi(i),0],["낼 수 있는 속도",sp(att(i))+"/초",1]];
      if(s===3) return [["꺾이는 점",S.g<0?"?":"50번/바이트",1]];
      if(s===4) return [["연산 강도",JOB[S.job][2],0],["판정",S.ans<0?"?":(JOB[S.job][1]<P/B?"대역폭 한계":"계산 한계"),1]];
      if(s===5) return [["릿지",String(Math.round(S.pk/S.bwv*10)/10),0],["연산 강도 20 커널",sp(att(20,S.pk,S.bwv))+"/초",1]];
      if(s===6){ const f=FIX[S.fix]; return [["바꾸기 전","16조 번/초",0],["바꾼 뒤",sp(att(f[3],f[1],f[2]))+"/초",1]]; }
      return [["지붕","16조 번/초",0],["잰 속도",S.meas+"조 번/초",1],["지붕의",pct(S.meas/16),0]]; },
    steps:[
      {n:"두 한계",k:"개념",h:"요리사가 빨라도 재료가 늦으면",
       b:`<p>칩은 요리사, 메모리는 창고예요. 속도는 <b>계산 속도</b>와 재료를 나르는 <b>메모리 대역폭</b> 가운데 모자란 쪽이 정해요.</p>`,
       r:`대역폭은 1초에 옮길 수 있는 바이트 수예요. 여기 숫자는 모두 예시예요.`,
       scene:()=>{ const m=part("drawers","mem",-200,0), c=part("chip","chip",180,0,{w:150,d:150,h:44,m:"acc"}); return {B:[m,c],L:[under(m,"메모리: 2TB/초"),above(c,"계산: 초당 100조 번")],W:[{...link(m,c),flow:go2(2.2,"sun",3)}]}; }},
      {n:"먹여 살리기",k:"직접 해보기",h:"1바이트로 몇 번 계산하나요?",
       b:`<p>가져온 1바이트당 계산 횟수가 <b>연산 강도</b>예요. 대역폭 × 연산 강도가 재료가 허락하는 속도예요.</p>`,
       c:S=>{ const i=IS[S.i]; return ctl(range("연산 강도","i",S.i,0,11,1,fi(i)+"번","적게","많이"))+`<p>2TB × ${fi(i)} = 초당 <b>${sp(B*i)}</b>. ${B*i<P?"칩은 100조 번을 할 수 있는데 재료가 모자라요.":B*i===P?"재료와 칩이 딱 맞아요.":"재료는 넘치고, 칩이 100조 번에서 막혀요."}</p>`; },
       scene:S=>{ const i=IS[S.i], a=part("bar","sup",-90,0,{h:Math.max(3,Math.min(B*i,512)*.55),m:"teal",grow:1}), b=part("bar","cap",100,0,{h:55,m:"bad",grow:1}); return {B:[a,b],L:[above(a,`재료가 허락 ${sp(B*i)}`,{tone:B*i<P?"sun":"mute",dy:-58}),above(b,"칩 최대 100조",{tone:B*i>P?"sun":"mute"}),under(a,"대역폭 × 강도"),under(b,"계산 속도")],V:[[-90,0,300],[100,0,0]]}; }},
      {n:"지붕 그리기",k:"직접 해보기",h:"둘 중 낮은 쪽이 속도예요",
       b:`<p>낼 수 있는 속도 = <b>min(최대 계산 속도, 대역폭 × 연산 강도)</b>. 그리면 비스듬한 지붕과 평평한 지붕이 돼요.</p>`,
       c:S=>{ const i=IS[S.i]; return ctl(range("연산 강도","i",S.i,0,11,1,fi(i),"낮음","높음"))+`<p>min(100조, 2TB × ${fi(i)}) = <b>${sp(att(i))}</b></p>`; },
       r:`이 그림이 루프라인 모델이에요. 눈금은 한 칸마다 몇 배씩 커지는 로그 눈금이에요.`,
       scene:S=>roof({dots:[{i:IS[S.i],t:sp(att(IS[S.i])),dy:IS[S.i]<50?-18:22,dx:IS[S.i]<50?-30:0}]})},
      {n:"꺾이는 점",k:"직접 해보기",h:"두 지붕은 어디서 만날까요?",
       b:`<p>대역폭 × 연산 강도 = 최대 계산 속도가 되는 곳이에요. 최대 100조 번, 대역폭 2TB라면 얼마일까요?</p>`,
       c:S=>ctl(picks("꺾이는 점의 연산 강도","g",["2","50","200"],S.g))+`<p>${S.g<0?"하나를 골라 보세요.":S.g===1?"맞아요. 100 ÷ 2 = <b>50번/바이트</b>예요.":`${S.g?"200이면 재료로는 400조라 이미 넘어요.":"2면 재료로는 4조뿐이에요."} <b>100 ÷ 2 = 50</b>이에요.`}</p>`,
       r:`이 점을 릿지라고 해요. 왼쪽은 대역폭 한계, 오른쪽은 계산 한계예요.`,
       scene:S=>roof({ridge:S.g>=0?1:0,dots:S.g<0?[]:[{i:[2,50,200][S.g],t:sp(att([2,50,200][S.g])),c:S.g===1?"acc":"bad",dy:-20,dx:S.g===2?20:-30}]})},
      {n:"판정",k:"직접 해보기",h:"점을 올리고 판정해요",
       b:`<p>커널을 하나 고르면 연산 강도 자리에 점이 찍혀요. 릿지 50과 견줘서 판정해 보세요.</p>`,
       c:S=>ctl(picks("커널","job",JOB.map(j=>j[0]),S.job)+picks("무엇이 한계?","ans",["대역폭","계산"],S.ans))+`<p>${S.ans<0?`연산 강도는 <b>${JOB[S.job][2]}</b>예요.`:(JOB[S.job][1]<P/B?0:1)===S.ans?`맞아요. ${JOB[S.job][2]}은 릿지 50보다 ${S.ans?"커요":"작아요"}.`:`다시 봐요. ${JOB[S.job][2]}과 50 중 어느 쪽이 큰가요?`}</p>`,
       scene:S=>{ const j=JOB[S.job]; return roof({ridge:1,dots:[{i:j[1],t:j[0],c:S.ans<0?"sun":(j[1]<50?0:1)===S.ans?"acc":"bad",dy:-20,dx:j[1]>50?0:j[1]<.2?20:-26}]}); }},
      {n:"칩 바꾸기",k:"직접 해보기",h:"칩이 바뀌면 지붕이 바뀌어요",
       b:`<p>연산 강도 <b>20</b>인 커널은 그대로 두고, 칩만 바꿔 봐요. 릿지가 어디로 가는지 보세요.</p>`,
       c:S=>ctl(range("최대 계산 (조 번/초)","pk",S.pk,50,400,50,S.pk,"느림","빠름")+range("대역폭 (TB/초)","bwv",S.bwv,1,8,1,S.bwv,"좁음","넓음"))+`<p>${20*S.bwv<S.pk?`<b>대역폭 한계</b>예요. 계산만 더 빠르게 해도 그대로예요.`:20*S.bwv===S.pk?"딱 릿지 위예요. 두 지붕이 만나는 곳이에요.":`<b>계산 한계</b>예요. 대역폭을 더 늘려도 그대로예요.`}</p>`,
       scene:S=>roof({peak:S.pk,bw:S.bwv,ridge:1,dots:[{i:20,t:"커널",dy:-20,dx:-24}]})},
      {n:"무엇을 살까",k:"직접 해보기",h:"어느 개선이 효과가 있을까요?",
       b:`<p>연산 강도 8인 커널은 지금 16조 번/초예요. 세 가지 중 하나만 바꿀 수 있다면요?</p>`,
       c:S=>ctl(picks("바꿀 것","fix",FIX.map(f=>f[0]),S.fix))+`<p>${["<b>그대로 16조</b>예요. 대역폭 한계라서 계산을 늘려도 소용없어요.","<b>32조</b>로 두 배예요. 비스듬한 지붕이 위로 올라가요.","<b>32조</b>로 두 배예요. 점이 오른쪽으로 옮겨 가요."][S.fix]}</p>`,
       r:`읽는 바이트를 줄이는 건 코드만 고쳐도 될 때가 있어요. 이 장에서 계속 해 볼 일이에요.`,
       scene:S=>{ const f=FIX[S.fix]; return roof({peak:f[1],bw:f[2],dots:[{i:f[3],t:S.fix?"32조":"16조",c:S.fix?"acc":"bad",dy:-20,dx:-26}]}); }},
      {n:"재 보기",k:"직접 해보기",h:"실제 속도는 지붕 아래에 있어요",legend:"잰 속도는 설명을 위한 예시예요.",
       b:`<p>gpu 앱에서 배운 프로파일링으로 속도를 재면, 점은 보통 <b>지붕보다 아래</b>에 찍혀요. 값을 옮겨 보세요.</p>`,
       c:S=>ctl(range("잰 속도 (조 번/초)","meas",S.meas,2,16,1,S.meas,"느림","지붕"))+`<p>${S.meas>=13?"지붕에 가까워요. 더 빨라지려면 지붕을 올리거나 점을 옮겨야 해요.":S.meas>=8?"절반 넘게 쓰고 있어요. 조금 더 다듬을 수 있어요.":"지붕과 멀어요. 접근 순서나 노는 칸부터 살펴요."}</p>`,
       r:`지붕은 넘을 수 없는 위쪽 선이지, 저절로 나오는 속도가 아니에요.`,
       scene:S=>roof({dots:[{i:8,t:"지붕 16조",c:"acc",dy:-20,dx:-40},{i:8,v:S.meas,t:S.meas<=13?`잰 값 ${S.meas}조`:"",c:S.meas<8?"bad":"sun",dx:56,dy:6}]})}
    ]};
})();

const ARITHINT=(()=>{
  const d=4096, KN=[64,128,256,512,1024,2048,4096,8192], BS=[1,4,16,64,256,512];
  const lin=(b,sz=4)=>2*b*d*d/(d*d*sz+2*b*d*sz);
  const f1=v=>v<1?String(Math.round(v*100)/100):v<10?String(Math.round(v*10)/10):num(v);
  const OP=[["벡터 덧셈",1024,12*1024],["행렬×벡터",2*1024**2,4*1024**2+8*1024],["행렬×행렬",2*1024**3,12*1024**2]];
  const LAY=[["낱말 표에서 꺼내기",0,"곱셈이 거의 없이 읽기만 해요."],["정규화",1,"원소마다 몇 번 계산하고 읽고 써요. 1 안팎이에요."],["선형층, 배치 1",lin(1),"가중치를 읽어 한 번 쓰고 버려요."],["선형층, 배치 512",lin(512),"읽은 가중치를 512번 다시 써요."]];
  const PREC=[["FP32",4],["FP16",2],["INT8",1]];
  const roof=dots=>({B:[part("aiaccel2Roof","rf",0,0,{ridge:1,dots})],V:ART.aiaccel2Roof.view});
  const tb=(b,sz=4)=>(d*d*sz+2*b*d*sz)/2e12, tc=b=>2*b*d*d/1e14, us=t=>(t*1e6<10?(t*1e6).toFixed(1):num(t*1e6))+"µs";
  return {id:"arithmetic-intensity",title:"연산 강도 계산",sub:"계산 횟수를 읽고 쓴 바이트로 나눠요. 이 비율이 지붕 아래 자리를 정해요.",legend:"FP32(4바이트) 기준이고, 데이터는 메모리에서 한 번만 읽는다고 쳤어요.",key:"arithmetic intensity 연산 강도 FLOP 바이트 배치 행렬 곱",
    init:()=>({step:0,n:4,op:0,k:4,b:0,lay:0,ans:-1,pr:0,bs:0}), enter:S=>{ S.ans=-1; }, changed:(S,k)=>{ if(k==="lay") S.ans=-1; },
    goals:[["연산 강도 세는 법",1],["행렬 곱이 높은 까닭",2],["크기와 배치의 효과",3],["층 종류 분류",5],["정밀도를 낮추면",6],["작은 배치가 느린 까닭",7]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["연산 강도","계산 ÷ 바이트",1]];
      if(s===1) return [["계산",S.n+"번",0],["바이트",12*S.n+"B",0],["연산 강도","1/12",1]];
      if(s===2){ const o=OP[S.op]; return [["계산",big(o[1])+"번",0],["바이트",bytes(o[2]),0],["연산 강도",S.op?f1(o[1]/o[2]):"1/12",1]]; }
      if(s===3) return [["행렬 크기",num(KN[S.k]),0],["연산 강도",f1(KN[S.k]/6),1]];
      if(s===4) return [["배치",BS[S.b]+"",0],["연산 강도",f1(lin(BS[S.b])),1]];
      if(s===5) return [["연산 강도",S.ans<0?"?":f1(LAY[S.lay][1]),1],["릿지","50",0]];
      if(s===6) return [["숫자 하나",PREC[S.pr][1]+"바이트",0],["연산 강도",f1(lin(8,PREC[S.pr][1])),1]];
      const b=BS[S.bs]; return [["요청 하나에 걸린 시간",us(Math.max(tb(b),tc(b))/b),1],["칩을 쓰는 비율",pct(Math.min(1,tc(b)/tb(b))),0]]; },
    steps:[
      {n:"나누기",k:"개념",h:"장 보러 한 번에 요리 몇 접시?",
       b:`<p>재료를 한 번 사 와서 여러 접시를 만들면 이득이에요. <b>연산 강도 = 계산 횟수 ÷ 읽고 쓴 바이트</b>예요.</p>`,
       r:`곱셈 한 번, 덧셈 한 번을 각각 1번으로 세요. 숫자 형식에 따라 바이트가 달라져요.`,
       scene:()=>{ const m=part("drawers","mem",-200,0), a=part("pack","in",-30,0,{text:"8B",w:54,d:48,h:40}), c=part("chip","chip",170,0,{w:140,d:140,h:42,m:"acc"}); return {B:[m,a,c],L:[under(m,"읽고 쓰기: 바이트"),above(c,"계산: 횟수")],W:[{...link(m,a),flow:go2(1.2)},{...link(a,c),flow:go2(1.2)}]}; }},
      {n:"세어 보기",k:"직접 해보기",h:"벡터 덧셈 a = b + c",
       b:`<p>원소 하나마다 b와 c를 읽고(8바이트) a를 써요(4바이트). 계산은 덧셈 1번이에요.</p>`,
       c:S=>ctl(range("원소 수","n",S.n,1,8,1,S.n+"개","1개","8개"))+`<p>계산 ${S.n}번 ÷ ${12*S.n}바이트 = <b>1/12</b>. 길이를 늘려도 비율은 그대로예요.</p>`,
       scene:S=>{ const B=[], L=[]; [["b",-95,"card"],["c",0,"card"],["a",125,"sun"]].forEach(([t,y,m])=>{ seq(S.n,i=>B.push(part("pack",t+i,-150+i*48,y,{w:40,d:44,h:32,m}))); L.push({id:"r"+t,x:-200,y,z:20,dy:0,text:t==="a"?"a 쓰기":t+" 읽기",tone:t==="a"?"sun":"mute"}); }); return {B,L,V:[[-240,-95,0],[210,125,0]]}; }},
      {n:"두 곱셈",k:"직접 해보기",h:"행렬 곱은 왜 높을까요?",
       b:`<p>크기 n=1024예요. 행렬 곱은 읽은 숫자 하나를 <b>여러 번 다시</b> 써요.</p>`,
       c:S=>ctl(picks("무엇을 계산할까요?","op",OP.map(o=>o[0]),S.op))+`<p>${["계산 n번, 바이트 12n. 비율은 늘 <b>1/12</b>이에요.","계산 2n², 바이트 약 4n². 비율은 약 <b>0.5</b>에서 멈춰요.","계산 2n³, 바이트 12n². 비율이 <b>n/6</b>이라 클수록 커져요."][S.op]}</p>`,
       r:`행렬 곱은 칩 안에 타일로 잘 담아야 이 값에 가까워져요.`,
       scene:S=>{ const col=(id,x,m)=>seq(5,i=>part("pack",id+i,x,-80+i*40,{w:34,d:34,h:26,m})), mat2=(id,x,m)=>part("aiaccel2Grid",id,x,0,{cells:6,map:m.repeat(36),w:160,d:160}); let B,names;
         if(S.op===0){ B=[...col("A",-170,"card"),...col("B",0,"card"),...col("C",170,"sun")]; names=["b","c","a"]; }
         else if(S.op===1){ B=[mat2("A",-180,"a"),...col("B",20,"card"),...col("C",170,"sun")]; names=["행렬","벡터","결과"]; }
         else { B=[mat2("A",-200,"a"),mat2("B",0,"a"),mat2("C",200,"s")]; names=["A","B","C = A×B"]; }
         const xs=S.op===0?[-170,0,170]:S.op===1?[-180,20,170]:[-200,0,200]; return {B,L:names.map((t,i)=>({id:"nm"+i,x:xs[i],y:110,z:0,dy:26,text:t,tone:i===2?"sun":"mute"})),V:[[-280,0,0],[280,0,0]]}; }},
      {n:"행렬 크기",k:"직접 해보기",h:"클수록 오른쪽으로 가요",
       b:`<p>n×n 행렬 곱의 연산 강도는 <b>n/6</b>이에요. 크기를 바꿔 점이 릿지를 넘는 곳을 찾아보세요.</p>`,
       c:S=>{ const n=KN[S.k]; return ctl(range("행렬 크기 n","k",S.k,0,7,1,num(n),"64","8,192"))+`<p>${num(n)} ÷ 6 ≈ <b>${f1(n/6)}</b>. ${n/6<50?"아직 대역폭 지붕 아래예요.":"릿지를 넘어 계산 한계예요."}</p>`; },
       scene:S=>roof([{i:KN[S.k]/6,t:`n=${num(KN[S.k])}`,dy:KN[S.k]/6<50?-18:22,dx:KN[S.k]/6<50?-34:0}])},
      {n:"배치 크기",k:"직접 해보기",h:"여럿을 묶으면 올라가요",
       b:`<p>가중치 4096×4096인 선형층이에요. 배치 B개는 가중치를 <b>함께</b> 써요.</p>`,
       c:S=>{ const b=BS[S.b]; return ctl(range("배치 크기","b",S.b,0,5,1,b+"","1","512"))+`<p>계산 2Bd², 바이트 4d²+8Bd. 비율은 <b>${f1(lin(b))}</b>이에요. ${lin(b)<50?"가중치 읽기가 대부분이에요.":"이제 계산이 한계예요."}</p>`; },
       r:`배치를 늘리면 처리량은 늘지만 기다림이 늘 수 있어요. 3장에서 다뤄요.`,
       scene:S=>roof([{i:lin(BS[S.b]),t:`배치 ${BS[S.b]}`,dy:lin(BS[S.b])<50?-18:22,dx:lin(BS[S.b])<50?-34:0}])},
      {n:"층 분류",k:"직접 해보기",h:"이 층은 지붕 어디쯤일까요?",
       b:`<p>층을 고르고, 릿지 50의 왼쪽(대역폭)인지 오른쪽(계산)인지 맞혀 보세요.</p>`,
       c:S=>ctl(picks("층","lay",LAY.map(l=>l[0]),S.lay)+picks("한계는?","ans",["대역폭","계산"],S.ans))+`<p>${S.ans<0?"답을 고르면 점이 찍혀요.":`${(LAY[S.lay][1]<50?0:1)===S.ans?"맞아요.":"아니에요."} ${LAY[S.lay][2]}`}</p>`,
       scene:S=>{ const l=LAY[S.lay]; return roof(S.ans<0?[]:[{i:l[1],t:l[1]?f1(l[1]):"거의 0",c:(l[1]<50?0:1)===S.ans?"acc":"bad",dy:-18,dx:l[1]<50?20:0}]); }},
      {n:"정밀도",k:"직접 해보기",h:"바이트가 줄면 강도가 올라요",
       b:`<p>선형층(배치 8)의 숫자를 작게 바꿔요. 계산 횟수는 같고 <b>바이트만</b> 줄어요.</p>`,
       c:S=>ctl(picks("숫자 형식","pr",PREC.map(p=>p[0]),S.pr))+`<p>연산 강도 <b>${f1(lin(8,PREC[S.pr][1]))}</b>. ${S.pr?`FP32의 ${4/PREC[S.pr][1]}배예요. 대역폭 한계라면 그만큼 빨라져요.`:"여기가 출발점이에요."}</p>`,
       r:`지붕은 그대로라고 쳤어요. 실제 칩은 형식에 따라 계산 지붕도 달라져요.`,
       scene:S=>roof([{i:lin(8,PREC[S.pr][1]),t:PREC[S.pr][0],c:"acc",dy:-18,dx:-30}])},
      {n:"작은 배치",k:"직접 해보기",h:"요청 하나만 처리하면 느려요",legend:"칩 100조 번/초, 2TB/초의 예시 값이에요. 겹쳐 실행한다고 쳐 긴 쪽만 셌어요.",
       b:`<p>가중치를 읽는 시간과 계산 시간을 견줘요. 배치를 바꿔 보세요.</p>`,
       c:S=>{ const b=BS[S.bs]; return ctl(range("배치 크기","bs",S.bs,0,5,1,b+"","1","512"))+`<p>읽기 <b>${us(tb(b))}</b>, 계산 <b>${us(tc(b))}</b>. ${tb(b)>tc(b)?"칩이 재료를 기다려요.":"이제 읽기보다 계산이 오래 걸려요."}</p>`; },
       r:`행렬×벡터는 가중치를 읽어 한 번만 써요. 그래서 한 사람씩 답을 낼 때 느리기 쉬워요.`,
       scene:S=>{ const b=BS[S.bs], k=240/Math.max(tb(512),tc(512)), a=part("bar","tr",-90,0,{h:Math.max(3,tb(b)*k),m:"teal",grow:1}), c=part("bar","tc",100,0,{h:Math.max(3,tc(b)*k),m:"bad",grow:1}); return {B:[a,c],L:[above(a,`읽기 ${us(tb(b))}`,{tone:tb(b)>tc(b)?"sun":"mute"}),above(c,`계산 ${us(tc(b))}`,{tone:tc(b)>=tb(b)?"sun":"mute",dy:-52}),under(a,"메모리"),under(c,"칩")],V:[[-90,0,280]]}; }}
    ]};
})();

const FUSION=(()=>{
  const OPS=["×a","+b","ReLU","×c","+d","ReLU","×e","+f"], NS=[1,10,100,1000], LN=[1e3,1e4,1e5,1e6,1e7];
  const TRIP=["x 읽기","t1 쓰기","t1 읽기","t2 쓰기","t2 읽기","y 쓰기"];
  const CASE=[["×2 다음에 +1",1,"원소끼리만 봐요. 한 원소를 끝까지 계산하면 돼요."],["×2 다음에 줄 합",1,"곱하면서 바로 더해 가면 돼요. 중간 결과를 안 써도 돼요."],["합으로 나누기",0,"합을 다 알아야 나눌 수 있어요. 합을 구하는 훑기가 먼저예요."],["정렬한 뒤 +1",0,"정렬이 끝나야 어느 값이 어디인지 알아요. 그 앞뒤에서 끊겨요."]];
  const t=v=>v<1e-6?Math.round(v*1e9)+"ns":v<1e-3?(v*1e6<10?(v*1e6).toFixed(2):num(v*1e6))+"µs":(v*1e3).toFixed(v<.01?2:1)+"ms";
  const mem=()=>part("drawers","mem",-220,0), chip=(o={})=>part("chip","chip",170,0,{w:130,d:130,h:40,m:"acc",...o});
  const roof=dots=>({B:[part("aiaccel2Roof","rf",0,0,{ridge:1,dots})],V:ART.aiaccel2Roof.view});
  // 호출 고정 비용 10µs, 원소마다 8바이트, 2TB/초
  const call=(n,k)=>({sep:k*(10e-6+8*n/2e12),one:10e-6+8*n/2e12});
  return {id:"kernel-fusion",title:"커널 합치기",sub:"중간 결과를 메모리에 내려놓지 않으면 읽고 쓰는 일이 확 줄어요.",legend:"원소는 FP32(4바이트)이고 배열이 커서 칩 안 메모리에 남지 않는다고 쳤어요.",key:"kernel fusion 커널 합치기 요소별 연산 컴파일러",
    init:()=>({step:0,at:0,one:0,len:1,k:3,c:3,sz:0,cs:0,how:0}), enter:S=>{ S.at=0; S.cs=0; },
    acts:{trip:S=>{ S.at=S.at>=6?0:S.at+1; }},
    goals:[["따로 부르면 생기는 낭비",1],["합치면 줄어드는 바이트",2],["절약한 시간 계산",3],["부르는 비용",5],["합칠 수 없는 경우",6],["컴파일러의 도움",7]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["커널","3개",0]];
      if(s===1) return [["메모리에 다녀온 횟수",S.at+" / 6",1]];
      if(s===2) return [["다녀온 횟수",(S.one?2:6)+"번",1],["커널",(S.one?1:3)+"개",0]];
      if(s===3){ const n=NS[S.len]*1e6; return [["따로",bytes(8*n*S.k),0],["합치면",bytes(8*n),1]]; }
      if(s===4) return [["연산 강도",S.c+"/8",0],["속도",S.c/4+"조 번/초",1]];
      if(s===5){ const c=call(LN[S.sz],3); return [["따로 3번",t(c.sep),0],["합쳐 1번",t(c.one),1]]; }
      if(s===6) return [["판정",CASE[S.cs][1]?"합칠 수 있어요":"끊겨요",1]];
      return [["커널",(S.how?1:3)+"개",1]]; },
    steps:[
      {n:"따로 부르기",k:"개념",h:"설거지를 그릇마다 따로 해요",
       b:`<p>y = ReLU(x×a + b)를 커널 셋으로 나눠 불러요. 커널마다 중간 결과를 <b>메모리에 썼다가 다시</b> 읽어요.</p>`,
       r:`a와 b는 숫자 하나라고 쳐요. 원소마다 따로 계산하는 이런 일을 요소별 연산이라고 해요.`,
       scene:()=>{ const m=part("drawers","mem",-60,-160), v=[0,1,2].map(i=>part("chip","k"+i,-170+i*170,90,{w:90,d:90,text:OPS[i],fs:22})); return {B:[m,...v],L:[above(m,"메모리"),...v.map((b,i)=>under(b,`커널 ${i+1}`))],W:v.map((b,i)=>({p:[[-60+(i-1)*40,-120,2],[b.x+45,40,2]],tone:"road",flow:go2(1.4)}))}; }},
      {n:"세어 보기",k:"직접 해보기",h:"몇 번 다녀오는지 세어 봐요",
       b:`<p>단추를 눌러 커널 셋이 메모리를 오가는 것을 하나씩 따라가요.</p>`,
       c:S=>ctl(act("trip",S.at>=6?"처음부터":"다음 오가기"))+`<p>${!S.at?"아직 메모리에 다녀오지 않았어요.":`<b>${TRIP[S.at-1]}</b>. ${S.at>=6?"t1과 t2를 쓰고 읽은 네 번은 결과에 남지 않아요.":`지금까지 ${S.at}번이에요.`}`}</p>`,
       scene:S=>{ const m=mem(), c=chip({text:S.at?OPS[Math.floor((S.at-1)/2)]:"",fs:26}), rd=S.at%2===1, ids=["x","t1","t2","y"], made=[1,S.at>=2?1:0,S.at>=4?1:0,S.at>=6?1:0], cur=S.at?ids[Math.floor(S.at/2)]:""; const B=ids.map((n,i)=>made[i]?part("pack",n,-220+(i-1.5)*56,130,{text:n,w:44,d:44,h:36,m:n===cur?"sun":"card"}):null).filter(Boolean); return {B:[m,c,...B],L:[under(c,"칩"),above(m,"메모리")],W:[{...link(m,c),flow:S.at?{n:3,dur:1,tone:"sun",rev:rd?0:1}:null}],V:[[-330,130,0],[-110,130,0]]}; }},
      {n:"합치기",k:"직접 해보기",h:"하나로 합쳐 볼까요?",
       b:`<p>원소 하나를 읽어 <b>×a, +b, ReLU까지 이어서</b> 하고 한 번만 써요.</p>`,
       c:S=>ctl(picks("커널 짜임","one",["따로 3개","하나로 합치기"],S.one))+`<p>${S.one?"읽기 1번, 쓰기 1번. 중간 값은 칩 안 <b>레지스터</b>에만 있어요.":"읽기 3번, 쓰기 3번. 계산하는 내용은 같아요."}</p>`,
       r:`이것이 커널 합치기(fusion)예요. 중간 배열을 둘 메모리도 아낄 수 있어요.`,
       scene:S=>{ const m=part("drawers","mem",-60,-160), v=S.one?[part("chip","k1",0,100,{w:170,d:120,h:40,m:"acc",text:"×a +b ReLU",fs:20})]:[0,1,2].map(i=>part("chip","k"+i,-170+i*170,90,{w:90,d:90,text:OPS[i],fs:22})); return {B:[m,...v],L:[above(m,"메모리"),...v.map(b=>under(b,S.one?"커널 1개":"커널"))],W:v.map((b,i)=>({p:[[-60+(i-(v.length-1)/2)*40,-120,2],[b.x+b.w/2,b.y-10,2]],tone:"road",flow:go2(S.one?2:1.4)}))}; }},
      {n:"절약 계산",k:"직접 해보기",h:"얼마나 아낄까요?",legend:"대역폭 2TB/초는 예시 값이고, 읽고 쓰는 시간만 셌어요.",
       b:`<p>커널 하나는 원소마다 4바이트를 읽고 4바이트를 써요. 합치면 그 일을 한 번만 해요.</p>`,
       c:S=>{ const n=NS[S.len]*1e6; return ctl(range("원소 수","len",S.len,0,3,1,big(n)+"개","100만","10억")+range("이어진 연산 수","k",S.k,2,8,1,S.k+"개","2개","8개"))+`<p>${t(8*n*S.k/2e12)} → <b>${t(8*n/2e12)}</b>. 바이트가 ${S.k}분의 1이 돼요.</p>`; },
       scene:S=>{ const a=part("bar","sep",-90,0,{h:S.k*32,m:"bad",grow:1}), b=part("bar","one",100,0,{h:32,m:"green",grow:1}), n=NS[S.len]*1e6; return {B:[a,b],L:[above(a,`따로 ${bytes(8*n*S.k)}`,{tone:"mute"}),above(b,`합치면 ${bytes(8*n)}`,{tone:"sun",dy:-52}),under(a,"커널 "+S.k+"개"),under(b,"커널 1개")],V:[[-90,0,280]]}; }},
      {n:"지붕에서",k:"직접 해보기",h:"점이 오른쪽으로 옮겨 가요",
       b:`<p>읽고 쓰는 8바이트는 그대로인데 계산이 늘어요. 합친 연산 수를 바꿔 보세요.</p>`,
       c:S=>ctl(range("합친 연산 수","c",S.c,1,8,1,S.c+"개","1개","8개"))+`<p>연산 강도 ${S.c} ÷ 8 = <b>${String(S.c/8)}</b>. ${S.c>1?`합치기 전(1/8)의 ${S.c}배예요.`:"하나뿐이면 합치기 전과 같아요."}</p>`,
       r:`릿지 50보다 훨씬 왼쪽이라 여전히 대역폭 한계예요. 그래서 효과가 커요.`,
       scene:S=>roof([{i:1/8,t:S.c>2?"따로":"",c:"bad",dy:24},{i:S.c/8,t:S.c>1?"합침":"따로",c:S.c>1?"acc":"bad",dy:-18,dx:8}])},
      {n:"부르는 비용",k:"직접 해보기",h:"부를 때마다 드는 시간이 있어요",legend:"한 번 부를 때 10µs, 대역폭 2TB/초라고 친 예시예요.",
       b:`<p>커널을 부를 때마다 준비 시간이 붙어요. 데이터가 작으면 이 시간이 더 커요.</p>`,
       c:S=>{ const n=LN[S.sz], c=call(n,3); return ctl(range("원소 수","sz",S.sz,0,4,1,big(n)+"개","1,000","1,000만"))+`<p>따로 ${t(c.sep)}, 합치면 <b>${t(c.one)}</b>. ${8*n/2e12<10e-6?"시간 대부분이 <b>부르는 비용</b>이에요.":"이제는 <b>데이터 옮기기</b>가 대부분이에요."}</p>`; },
       r:`어느 쪽이 커도 합치면 둘 다 줄어요. 줄어드는 몫이 무엇인지만 달라요.`,
       scene:S=>{ const n=LN[S.sz], move=8*n/2e12, small=move<10e-6, v=[0,1,2].map(i=>part("clock","c"+i,-190+i*120,-70,{t:small?.9:.15,w:80,d:80,h:96})), p=seq(S.sz+1,i=>part("pack","d"+i,-130+i*60,110,{w:48,d:48,h:40,m:small?"card":"sun"})); return {B:[...v,...p],L:[above(v[1],"부름 3번 = 30µs",{tone:small?"sun":"mute"}),{id:"mv",x:-10,y:110,z:40,dy:56,text:`옮기기 한 번 ${t(move)}`,tone:small?"mute":"sun"}],V:[[-200,110,0],[200,110,0]]}; }},
      {n:"못 합칠 때",k:"직접 해보기",h:"전체를 봐야 하면 끊겨요",
       b:`<p>원소 하나씩 이어 갈 수 있으면 합쳐요. 앞 일이 <b>전부 끝나야</b> 시작할 수 있으면 끊겨요.</p>`,
       c:S=>ctl(picks("한 번 훑어서 할 수 있을까요?","cs",CASE.map(c=>c[0]),S.cs))+`<p><b>${CASE[S.cs][1]?"돼요.":"안 돼요."}</b> ${CASE[S.cs][2]}</p>`,
       r:`끊기는 곳이 있어도 그 앞뒤는 따로따로 합칠 수 있어요.`,
       scene:S=>{ const ok=CASE[S.cs][1], a=part("chip","k0",-170,0,{w:110,d:110,m:"acc",text:["×2","×2","합","정렬"][S.cs],fs:26}), b=part("chip","k1",ok?-50:170,0,{w:110,d:110,m:ok?"acc":"violet",text:["+1","합","나눔","+1"][S.cs],fs:26}), w=ok?[]:[part("doc","tmp",0,0,{w:54,d:24,h:70,m:"sun"})]; return {B:[a,...w,b],L:ok?[above(b,"한 커널",{tone:"ok"})]:[above(w[0],["","","합 S","정렬 결과"][S.cs],{tone:"sun"}),under(a,"커널 1"),under(b,"커널 2")],W:ok?[]:[link(a,w[0]),{...link(w[0],b),arrow:1}],V:[[-240,0,0],[240,0,0]]}; }},
      {n:"자동으로",k:"직접 해보기",h:"컴파일러가 합쳐 주기도 해요",
       b:`<p>compiler 앱에서 본 것처럼, 컴파일러는 연산 순서를 그래프로 보고 <b>이어 붙일 곳을 찾아</b> 코드를 만들어요.</p>`,
       c:S=>ctl(picks("실행 방법","how",["하나씩 바로 실행","컴파일해서 실행"],S.how))+`<p>${S.how?"전체를 먼저 보니까 요소별 연산 셋을 커널 하나로 묶을 수 있어요.":"다음에 무슨 연산이 올지 몰라서 보통 부를 때마다 따로 실행해요."}</p>`,
       r:`모두 알아서 되지는 않아요. 만든 커널을 프로파일러로 확인하는 게 좋아요.`,
       scene:S=>{ const doc=part("doc","code",-230,0,{w:80,d:30,h:110}), g=part("hub","cc",-40,0,{w:110,d:100,h:44,icon:"gear",m:S.how?"acc":"off"}), n=S.how?1:3, v=seq(n,i=>part("chip","k"+i,190,(i-(n-1)/2)*130,{w:S.how?130:90,d:S.how?110:90,text:S.how?"합친 것":OPS[i],fs:22})); return {B:[doc,g,...v],L:[under(doc,"파이썬 코드"),above(g,S.how?"컴파일러":"쉬는 중",{tone:S.how?"sun":"mute"}),under(v.at(-1),`커널 ${n}개`)],W:[{...link(doc,g),flow:S.how?go2(1.4):null},...v.map(k=>({...link(g,k,{at:60}),flow:go2(1.4)}))]}; }}
    ]};
})();

const ATTNMEM=(()=>{
  const LN=[1024,2048,4096,8192,16384,32768,65536,131072], HD=[1,8,16,32], BT=[1,4,8,32], DS=[32,64,128];
  const tab=n=>n*n*4, MOVE=["점수 표 쓰기","점수 표 읽기","가중치 표 쓰기","가중치 표 읽기"];
  const MEM=()=>part("drawers","mem",-240,0), grid=(o={})=>part("aiaccel2Grid","tb",60,0,o);
  const full=c=>c.repeat(64);
  return {id:"attention-memory",title:"어텐션이 메모리를 잡아먹는 이유",sub:"낱말끼리 견주는 점수 표가 길이의 제곱으로 커져요.",legend:"점수는 FP32(4바이트)로 표에 담는 단순한 구현이라고 쳤어요.",key:"attention 어텐션 점수 표 N×N 메모리 대역폭 헤드",
    init:()=>({step:0,n:8,len:3,at:0,dbl:0,h:0,bt:0,dh:1,fix:0}), enter:S=>{ S.at=0; },
    acts:{move:S=>{ S.at=S.at>=4?0:S.at+1; }},
    goals:[["점수 표는 N×N",1],["표를 쓰고 읽는 바이트",3],["두 배면 네 배",4],["헤드와 배치까지",5],["메모리가 한계인 까닭",7]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["낱말","N개",0],["점수","N×N개",1]];
      if(s===1) return [["낱말",S.n+"개",0],["점수",S.n*S.n+"칸",1]];
      if(s===2) return [["길이",num(LN[S.len]),0],["표 하나",bytes(tab(LN[S.len])),1]];
      if(s===3) return [["표를 옮긴 횟수",S.at+" / 4",0],["옮긴 양",S.at?bytes(S.at*tab(8192)):"0",1]];
      if(s===4) return [["길이",["4,096","8,192","16,384"][S.dbl],0],["표 하나",bytes(tab(4096*2**S.dbl)),1]];
      if(s===5) return [["표 수",HD[S.h]*BT[S.bt]+"개",0],["옮기는 양",bytes(4*tab(8192)*HD[S.h]*BT[S.bt]),1]];
      if(s===6) return [["헤드 크기",DS[S.dh]+"",0],["연산 강도",DS[S.dh]/4+"",1]];
      return [["낼 수 있는 속도",["32","32","64"][S.fix]+"조 번/초",1]]; },
    steps:[
      {n:"견주기",k:"개념",h:"모든 낱말이 서로를 봐요",
       b:`<p>llm 앱의 어텐션은 낱말마다 다른 낱말을 얼마나 볼지 <b>점수</b>를 매겨요. N개가 N개를 보니 점수는 N×N개예요.</p>`,
       r:`앞 낱말만 보는 모델은 표의 절반만 써요. 여기서는 전체를 세요.`,
       scene:()=>{ const v=seq(4,i=>part("pack","w"+i,-240+i*42,120-i*70,{w:46,d:46,h:34,text:["나","는","밥","을"][i],m:"sun"})); return {B:[...v,grid({cells:4,map:"a".repeat(16),w:200,d:200})],L:[{id:"wd",x:-200,y:150,z:0,dy:34,text:"낱말 4개",tone:"mute"},above(grid({w:200,d:200}),"점수 16칸")]}; }},
      {n:"N×N 표",k:"직접 해보기",h:"낱말 수를 바꿔 칸을 세요",
       b:`<p>가로 한 줄은 한 낱말이 다른 낱말들에게 준 점수예요. 칸 수를 확인해 보세요.</p>`,
       c:S=>ctl(range("낱말 수 N","n",S.n,4,16,4,S.n+"개","4","16"))+`<p>${S.n} × ${S.n} = <b>${S.n*S.n}칸</b>이에요. ${S.n>4?`N이 4일 때 16칸의 ${S.n*S.n/16}배예요.`:"작아 보이지만 길어지면 달라져요."}</p>`,
       scene:S=>{ const g=grid({cells:S.n,map:seq(S.n*S.n,i=>Math.floor(i/S.n)===1?"s":".").join("")}); return {B:[g],L:[above(g,`${S.n}×${S.n}`),{id:"row",x:200,y:-100,z:10,dy:-20,text:"노란 줄: 한 낱말의 점수",tone:"sun"}]}; }},
      {n:"바이트",k:"직접 해보기",h:"긴 글이면 표가 얼마나 클까요?",
       b:`<p>칸 하나가 4바이트면 표 하나는 <b>N×N×4바이트</b>예요. 길이를 바꿔 보세요.</p>`,
       c:S=>{ const n=LN[S.len]; return ctl(range("글 길이 N","len",S.len,0,7,1,num(n),"1,024","131,072"))+`<p>${num(n)}² × 4 = <b>${bytes(tab(n))}</b>. ${tab(n)>1e10?"표 하나가 칩 메모리를 크게 차지해요.":"헤드와 배치를 곱하기 전, 표 하나의 크기예요."}</p>`; },
       scene:S=>{ const n=Math.min(12,1+S.len*1.6|0), B=seq(n,i=>part("chip","m"+i,-170+(i%4)*115,-100+Math.floor(i/4)*110,{w:84,d:84,m:S.len>5?"bad":"sun"})); return {B,L:[above(B[Math.min(1,n-1)],bytes(tab(LN[S.len])),{tone:"sun"}),{id:"nt",x:0,y:150,z:0,dy:30,text:"칩 그림 수는 크기의 느낌만 보여 줘요",tone:"mute"}],V:[[-220,-150,0],[220,150,0]]}; }},
      {n:"쓰고 읽기",k:"직접 해보기",h:"표를 메모리에 쓰고 다시 읽어요",
       b:`<p>단계마다 결과를 메모리에 내려놓는 구현이에요. N은 8,192예요. 눌러서 따라가 보세요.</p>`,
       c:S=>ctl(act("move",S.at>=4?"처음부터":"다음 단계"))+`<p>${["Q×Kᵀ로 점수를 만들 준비가 됐어요.","점수를 만들어 <b>표 전체를 써요</b>.","표를 다시 읽어 <b>소프트맥스</b>를 해요.","비율로 바꾼 <b>가중치 표를 또 써요</b>.",`가중치를 읽어 V와 곱해요. 모두 <b>${bytes(4*tab(8192))}</b>를 옮겼어요.`][S.at]}</p>`,
       r:`소프트맥스는 점수를 합이 1인 비율로 바꾸는 계산이에요.`,
       scene:S=>{ const m=MEM(), g=grid({cells:8,map:full([".","s","s","a","a"][S.at])}), rd=S.at===2||S.at===4; return {B:[m,g],L:[under(m,"메모리"),above(g,S.at?MOVE[S.at-1]:"빈 표",{tone:S.at?"sun":"mute"})],W:[{...link(m,g),flow:S.at?{n:4,dur:1,tone:"sun",rev:rd?0:1}:null}]}; }},
      {n:"네 배",k:"직접 해보기",h:"길이 2배, 표는 4배",
       b:`<p>길이를 두 배씩 늘려 보세요. 가로도 세로도 늘어나요.</p>`,
       c:S=>ctl(picks("글 길이","dbl",["4,096","8,192","16,384"],S.dbl))+`<p>${["기준이에요.","길이는 2배, 표는 <b>4배</b>예요.","길이는 4배, 표는 <b>16배</b>예요."][S.dbl]}</p>`,
       r:`그래서 긴 글을 넣을 때 메모리가 먼저 모자라기 쉬워요.`,
       scene:S=>{ const s=75*2**S.dbl, g=part("aiaccel2Grid","sq",0,0,{w:s,d:s,cells:2*2**S.dbl,map:"a".repeat(64)}); return {B:[g],L:[above(g,bytes(tab(4096*2**S.dbl)),{tone:"sun"})],V:[[-160,-160,0],[160,160,0],[160,-160,0],[-160,160,0]]}; }},
      {n:"헤드와 배치",k:"직접 해보기",h:"표는 하나가 아니에요",
       b:`<p>헤드마다, 요청마다 표가 따로 있어요. N은 8,192이고 표마다 네 번 옮겨요.</p>`,
       c:S=>ctl(picks("헤드 수","h",HD,S.h)+picks("배치(요청 수)","bt",BT,S.bt))+`<p>1.1GB × ${HD[S.h]} × ${BT[S.bt]} = <b>${bytes(4*tab(8192)*HD[S.h]*BT[S.bt])}</b>. 2TB/초면 ${ms(4*tab(8192)*HD[S.h]*BT[S.bt]/2e12*1000)}예요.</p>`,
       r:`한 층의 값이에요. 층이 여러 개면 그만큼 더 옮겨요.`,
       scene:S=>{ const hn=Math.min(4,S.h+1), bn=S.bt+1, B=[]; for(let i=0;i<bn;i++) for(let k=0;k<hn;k++) B.push(part("aiaccel2Grid",`t${i}_${k}`,-180+k*120,-165+i*110,{w:90,d:90,cells:4,map:"a".repeat(16)})); return {B,L:[{id:"hn",x:0,y:-240,z:10,dy:-24,text:`헤드 ${HD[S.h]} × 배치 ${BT[S.bt]}`,tone:"sun"}],V:[[-240,-220,0],[240,220,0],[-240,220,0]]}; }},
      {n:"계산량",k:"직접 해보기",h:"계산은 그리 많지 않아요",
       b:`<p>헤드 크기가 d면 계산은 약 4N²d번, 표는 16N²바이트를 옮겨요. 나누면 <b>d/4</b>예요.</p>`,
       c:S=>ctl(picks("헤드 크기 d","dh",DS,S.dh))+`<p>연산 강도 <b>${DS[S.dh]/4}</b>. 길이와 상관없고, 계산 시간은 옮기는 시간의 ${Math.round(DS[S.dh]/2)}%예요.</p>`,
       r:`100조 번/초, 2TB/초 칩의 예시예요. N에 비례하는 Q, K, V 읽기는 뺐어요.`,
       scene:S=>{ const d=DS[S.dh], a=part("bar","by",-90,0,{h:200,m:"teal",grow:1}), b=part("bar","fl",100,0,{h:d,m:"bad",grow:1}); return {B:[a,b],L:[above(a,"16N²바이트",{tone:"sun"}),above(b,`4N²×${d}번`,{tone:"mute",dy:-52}),under(a,"옮기는 시간"),under(b,"계산 시간")],V:[[0,0,290]]}; }},
      {n:"점 찍기",k:"직접 해보기",h:"루프라인에 올려 봐요",
       b:`<p>d=64면 연산 강도 16이에요. 릿지 50의 왼쪽이죠. 칩을 바꿔 보세요.</p>`,
       c:S=>ctl(picks("칩","fix",["그대로","계산 2배","대역폭 2배"],S.fix))+`<p>${["<b>대역폭 한계</b>라 100조 중 32조만 써요.","계산 지붕만 올라가요. 속도는 <b>그대로 32조</b>예요.","비스듬한 지붕이 올라가 <b>64조</b>가 돼요."][S.fix]}</p>`,
       r:`대역폭을 사는 대신 옮기는 양을 줄이는 방법이 다음 레슨이에요.`,
       scene:S=>({B:[part("aiaccel2Roof","rf",0,0,{peak:S.fix===1?200:100,bw:S.fix===2?4:2,ridge:1,dots:[{i:16,t:"어텐션",c:S.fix===2?"acc":"bad",dy:-20,dx:-30}]})],V:ART.aiaccel2Roof.view})}
    ]};
})();

const FLASHIDEA=(()=>{
  const SC=[2,0,1, 4,1,3, 0,5,2], V=[1,2,3, 4,5,6, 7,8,9];
  // 조각 k개까지 본 온라인 소프트맥스: 최댓값 m, 합 l, 값의 합 o
  const run=k=>{ let m=-Infinity,l=0,o=0; for(let c=0;c<k;c++){ const s=SC.slice(c*3,c*3+3), v=V.slice(c*3,c*3+3), mm=Math.max(m,...s), a=Math.exp(m-mm), e=s.map(x=>Math.exp(x-mm)); l=a*l+e.reduce((x,y)=>x+y,0); o=a*o+e.reduce((x,y,i)=>x+y*v[i],0); m=mm; } return {m,l,o}; };
  const FULL=(()=>{ const p=softmax(SC); return p.reduce((a,q,i)=>a+q*V[i],0); })();
  const PART=mean([0,1,2].map(c=>softmax(SC.slice(c*3,c*3+3)).reduce((a,q,i)=>a+q*V[c*3+i],0)));
  const LN=[1024,2048,4096,8192,16384,32768], TS=[32,64,128,256,512], FAST=[64e3,256e3,1e6], FN=["64KB","256KB","1MB"];
  // Q·출력은 FP16 한 번, K·V는 Q 타일마다 다시 읽어요 (헤드 크기 64)
  const flash=(n,b=128)=>n*64*2*2+Math.ceil(n/b)*n*64*2*2, naive=n=>16*n*n+n*64*2*4;
  const need=b=>b*64*2*3+b*b*4;
  const SIT=[["작은 요소별 연산이 줄줄이",0],["긴 글의 어텐션 표가 커요",1],["큰 행렬 곱이 이미 지붕 근처",2]], DO=["커널 합치기","타일 어텐션","계산 지붕 올리기"];
  const tile=(k,o={})=>part("aiaccel2Grid","tb",40,0,{cells:8,...o,map:seq(64,i=>{ const t=Math.floor(Math.floor(i/8)/2)*4+Math.floor((i%8)/2); return t===k-1?"s":t<k-1?"h":"."; }).join("")});
  return {id:"flash-attention",title:"FlashAttention의 아이디어",sub:"점수 표를 메모리에 만들지 않고, 조각씩 칩 안에서 끝내요.",legend:"헤드 크기 64, 점수 FP32, Q·K·V FP16의 단순한 모형이에요.",key:"FlashAttention 타일 온라인 소프트맥스 다시 계산",
    init:()=>({step:0,k:0,how:0,c:0,len:3,tb:2,fm:1,bk:0,s:0,a:-1}), enter:S=>{ S.k=S.c=0; S.a=-1; }, changed:(S,k)=>{ if(k==="s") S.a=-1; },
    acts:{tile:S=>{ S.k=S.k>=16?0:S.k+1; }, chunk:S=>{ S.c=S.c>=3?0:S.c+1; }},
    goals:[["표를 만들지 않는 생각",0],["타일 옮기며 계산하기",1],["조각으로 잇는 소프트맥스",3],["바이트가 줄어드는 양",4],["타일과 빠른 메모리",5],["다시 계산하는 맞바꿈",6],["2장 되짚기",7]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["메모리에 쓰는 점수 표","없음",1]];
      if(s===1) return [["끝낸 타일",S.k+" / 16",0],["완성한 줄",Math.floor(S.k/4)*2+" / 8",1]];
      if(s===2) return [["정답",FULL.toFixed(3),0],["얻은 값",(S.how?FULL:PART).toFixed(3),1]];
      if(s===3){ const r=run(S.c); return [["m (최댓값)",S.c?r.m+"":"–",0],["l (합)",S.c?r.l.toFixed(3):"0",0],["o ÷ l",S.c?(r.o/r.l).toFixed(3):"–",1]]; }
      if(s===4){ const n=LN[S.len]; return [["표를 만들면",bytes(naive(n)),0],["타일이면",bytes(flash(n)),1]]; }
      if(s===5) return [["타일 하나에 필요",bytes(need(TS[S.tb])),0],["들어가나요?",need(TS[S.tb])<=FAST[S.fm]?"들어가요":"넘쳐요",1]];
      if(s===6) return [["보관할 양",S.bk?bytes(8192*64*2*3):bytes(8192*8192*4),1]];
      return [["고른 방법",S.a<0?"?":DO[S.a],1]]; },
    steps:[
      {n:"아이디어",k:"개념",h:"표를 창고에 두지 않아요",
       b:`<p>gpu 앱의 메모리 계층처럼 칩 안 메모리는 작지만 빨라요. 점수 표를 <b>조각(타일)</b>씩 거기서 만들고 바로 써 버려요.</p>`,
       r:`이 방식이 FlashAttention이에요. 근삿값이 아니라 같은 계산이에요.`,
       scene:()=>{ const m=part("drawers","mem",-220,0), c=part("chip","sram",0,0,{w:110,d:110,h:36,m:"sun"}), g=part("aiaccel2Grid","tb",190,0,{w:150,d:150,cells:4,map:"h".repeat(16)}); return {B:[m,c,g],L:[under(m,"큰 메모리"),above(c,"칩 안 빠른 메모리"),under(g,"표는 안 만들어요")],W:[{...link(m,c),flow:go2(1.4)}]}; }},
      {n:"타일 옮기기",k:"직접 해보기",h:"타일을 하나씩 처리해요",
       b:`<p>Q 2줄과 K·V 2칸을 가져와 <b>타일 하나</b>를 계산해요. 한 Q 줄의 타일을 다 돌면 그 출력이 완성돼요.</p>`,
       c:S=>ctl(act("tile",S.k>=16?"처음부터":"다음 타일"))+`<p>${!S.k?"아직 아무 타일도 만들지 않았어요.":S.k>=16?"끝났어요. 점수 표 전체는 <b>한 번도</b> 메모리에 없었어요.":S.k%4?`노란 타일은 칩 안에서 계산하고 곧 버려요.`:"Q 두 줄의 출력이 완성됐어요. 메모리에 써요."}</p>`,
       r:`지나간 타일은 버리고, 줄마다 짧은 누적값만 들고 가요.`,
       scene:S=>{ const g=tile(S.k), out=seq(Math.floor(S.k/4),i=>part("pack","o"+i,-190,-80+i*56,{w:50,d:44,h:30,text:"출력",m:"sun",fs:14})); return {B:[g,...out],L:[above(g,S.k&&S.k<16?"칩 안에서 계산 중":S.k?"끝":"점선: 버린 타일",{tone:S.k?"sun":"mute"}),{id:"ot",x:-190,y:-140,z:0,dy:-20,text:"완성한 출력",tone:"mute"}],V:[[-240,-150,0],[-190,140,0]]}; }},
      {n:"조각의 함정",k:"직접 해보기",h:"조각만 보고 비율을 내면?",
       b:`<p>점수 9개를 3개씩 나눴어요. 소프트맥스는 <b>줄 전체의 합</b>으로 나눠야 해요.</p>`,
       c:S=>ctl(picks("어떻게 계산할까요?","how",["조각마다 따로","전체를 한꺼번에"],S.how))+`<p>${S.how?`정답 <b>${FULL.toFixed(3)}</b>이에요. 하지만 점수가 모두 있어야 해요.`:`조각 결과를 평균 내면 <b>${PART.toFixed(3)}</b>. 정답 ${FULL.toFixed(3)}과 달라요.`}</p>`,
       scene:S=>{ const p=S.how?softmax(SC):[0,1,2].flatMap(c=>softmax(SC.slice(c*3,c*3+3))), B=chart(p,{sp:44,w:32,d:54,unit:210,id:"pb",tone:i=>["acc","sun","green"][Math.floor(i/3)]}); if(S.how) return {B,L:[above(B[7],`점수 5: ${pct(p[7])}`,{tone:"sun"})],V:[[0,0,220]]}; return {B,L:[1,4,7].map((i,c)=>above(B[i],`조각 ${c+1} 합 1`,{tone:"mute",dy:c===1?-56:-26})),V:[[0,0,220]]}; }},
      {n:"이어 계산",k:"직접 해보기",h:"최댓값과 합을 고쳐 가요",
       b:`<p>최댓값 m, 합 l, 값의 합 o만 들고 가요. 새 최댓값이 나오면 옛 l, o에 <b>e^(옛 m−새 m)</b>을 곱해 맞춰요.</p>`,
       c:S=>{ const r=run(S.c), q=S.c?SC.slice(S.c*3-3,S.c*3):null, prev=S.c>1?run(S.c-1).m:null; return ctl(act("chunk",S.c>=3?"처음부터":`조각 ${S.c+1} 넣기`))+(S.c?`<p>점수 [${q.join(", ")}] → m=${r.m}${prev===null?"":prev===r.m?", 옛 값에 1을 곱해요.":`, 옛 값에 e^(${prev}−${r.m})을 곱해요.`}</p><p>${S.c===3?`o÷l = <b>${(r.o/r.l).toFixed(3)}</b>. 한꺼번에 한 ${FULL.toFixed(3)}과 같아요.`:`여기까지의 답 o÷l = <b>${(r.o/r.l).toFixed(3)}</b>`}</p>`:`<p>m은 아직 없고 l, o는 0이에요. 값 v는 1부터 9까지예요.</p>`); },
       r:`지수는 점수에서 m을 빼고 계산해요. 그래야 큰 수가 넘치지 않아요.`,
       scene:S=>{ const B=chart(SC.map(x=>x+.3),{sp:44,w:32,d:54,unit:38,id:"sc",tone:i=>Math.floor(i/3)===S.c-1?"sun":i<S.c*3?"off":"steel"}), r=run(S.c); return {B,L:[...B.map((b,i)=>i%3===1?under(b,`조각 ${(i+2)/3|0}`,{tone:i<S.c*3?"sun":"mute"}):null).filter(Boolean),...(S.c?[above(B[SC.indexOf(r.m)],`m=${r.m}`,{tone:"sun"})]:[])],V:[[0,0,240]]}; }},
      {n:"바이트 비교",k:"직접 해보기",h:"답은 같고 옮기는 양만 줄어요",
       b:`<p>표를 쓰는 대신 K·V를 Q 타일마다 다시 읽어요. Q 타일은 128줄이에요.</p>`,
       c:S=>{ const n=LN[S.len]; return ctl(range("글 길이 N","len",S.len,0,5,1,num(n),"1,024","32,768"))+`<p>${bytes(naive(n))} → <b>${bytes(flash(n))}</b>, 약 ${Math.round(naive(n)/flash(n))}분의 1이에요.</p>`; },
       r:`K·V 읽기도 N²에 비례해요. 타일 줄 수만큼 나눠져 훨씬 작을 뿐이에요.`,
       scene:S=>{ const n=LN[S.len], h=v=>Math.max(3,Math.sqrt(v/naive(32768))*250), a=part("bar","nv",-90,0,{h:h(naive(n)),m:"bad",grow:1}), b=part("bar","fl",100,0,{h:h(flash(n)),m:"green",grow:1}); return {B:[a,b],L:[above(a,`표 ${bytes(naive(n))}`,{tone:"mute"}),above(b,`타일 ${bytes(flash(n))}`,{tone:"sun",dy:-52}),under(a,"표를 만들기"),under(b,"타일로")],V:[[0,0,300]]}; },legend:"막대 높이는 바이트의 제곱근이라 차이가 실제보다 작아 보여요."},
      {n:"타일 크기",k:"직접 해보기",h:"빠른 메모리에 들어가야 해요",
       b:`<p>타일이 크면 K·V를 덜 다시 읽어요. 대신 Q·K·V 조각과 타일이 <b>칩 안에</b> 다 들어가야 해요.</p>`,
       c:S=>{ const b=TS[S.tb], ok=need(b)<=FAST[S.fm]; return ctl(range("타일 한 변","tb",S.tb,0,4,1,b+"","32","512")+picks("빠른 메모리","fm",FN,S.fm))+`<p>${ok?`${bytes(need(b))}라 들어가요. N=8,192면 <b>${bytes(flash(8192,b))}</b>를 읽고 써요.`:`${bytes(need(b))}가 필요해 <b>넘쳐요</b>. 타일을 줄여요.`}</p>`; },
       r:`빠른 메모리 크기는 예시예요. 실제 구현은 칩에 맞춰 타일을 정해요.`,
       scene:S=>{ const b=TS[S.tb], ok=need(b)<=FAST[S.fm], c=part("pad","sram",0,0,{w:[150,220,290][S.fm],d:[150,220,290][S.fm],h:12}), g=part("aiaccel2Grid","tl",0,0,{z:12,w:80+S.tb*60,d:80+S.tb*60,cells:4,map:(ok?"s":"b").repeat(16)}); return {B:[c,g],L:[above(g,`타일 ${b}×${b}`,{tone:ok?"sun":"bad"}),under(c,`빠른 메모리 ${FN[S.fm]}`)],V:[[-190,-190,0],[190,190,0],[0,0,80]]}; }},
      {n:"거꾸로 계산",k:"직접 해보기",h:"학습할 때는 다시 계산해요",
       b:`<p>학습의 거꾸로 계산에는 점수가 또 필요해요. 길이 8,192의 헤드 하나예요. 저장할까요, 다시 만들까요?</p>`,
       c:S=>ctl(picks("방법","bk",["표를 저장","필요할 때 다시 계산"],S.bk))+`<p>${S.bk?"Q·K·V만 두고 타일마다 점수를 다시 만들어요. <b>계산은 늘고</b> 메모리는 확 줄어요.":"다시 계산은 안 해요. 대신 N×N 표를 메모리에 들고 있어야 해요."}</p>`,
       r:`계산에 여유가 있고 대역폭이 모자랄 때 남는 맞바꿈이에요.`,
       scene:S=>{ const m=part("drawers","mem",-200,0), c=part("chip","sram",190,0,{w:120,d:120,m:"sun",icon:S.bk?"loop":undefined}), it=S.bk?[0,1,2].map(i=>part("pack","q"+i,-20,-80+i*80,{w:48,d:48,h:38,text:["Q","K","V"][i]})):[part("aiaccel2Grid","tb",-20,0,{w:170,d:170,cells:8,map:"a".repeat(64)})]; return {B:[m,...it,c],L:[under(m,"메모리"),above(c,S.bk?"다시 계산":"읽기만",{tone:"sun"}),above(it[0],S.bk?bytes(8192*64*6):"표 "+bytes(8192*8192*4),{tone:S.bk?"ok":"bad"})],W:[{...link(m,c),flow:S.bk?go2(2):go2(.8,"bad",5)}]}; }},
      {n:"되짚기",k:"직접 해보기",h:"상황에 맞는 방법 고르기",
       b:`<p>2장의 순서는 같아요. <b>연산 강도를 세고</b>, 지붕에 올리고, 모자란 쪽을 손봐요.</p>`,
       c:S=>ctl(picks("상황","s",SIT.map(x=>x[0]),S.s)+picks("먼저 할 일","a",DO,S.a))+`<p>${S.a<0?"알맞은 일을 골라 보세요.":S.a===SIT[S.s][1]?["맞아요. 중간 결과 읽고 쓰기가 사라져요.","맞아요. 표를 메모리에 두지 않아요.","맞아요. 계산 한계면 계산을 늘려야 해요."][S.a]:["다시 봐요. 요소별 연산의 낭비는 중간 결과예요.","다시 봐요. 커지는 것은 N×N 표예요.","다시 봐요. 이미 평평한 지붕에 닿아 있어요."][S.s]}</p>`,
       scene:S=>{ const i=SIT[S.s][1]; return {B:[part("aiaccel2Roof","rf",0,0,{ridge:1,dots:[{i:[.125,16,170][i],t:["요소별","어텐션","행렬 곱"][i],c:S.a===i?"acc":"sun",dy:-20,dx:[30,-30,0][i]}]})],V:ART.aiaccel2Roof.view}; }}
    ]};
})();
