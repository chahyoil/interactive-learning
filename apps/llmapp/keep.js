/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";
const EXAMPLE="숫자와 대답은 설명을 위해 만든 예시예요.", CALC="작은 예시 숫자로 실제 계산한 값이에요.", GAP=`<div style="height:10px"></div>`;
const num=(n,d=0)=>n.toLocaleString("ko-KR",{maximumFractionDigits:d});
// 가운데 자리(x,y)에 놓는 상자, 잇는 선, 앞쪽 아래 이름표
const bx=(id,x,y,t,o={})=>{ const w=o.w||Math.max(64,Math.ceil(textW(t,o.fs||21))+30), d=o.d||60; return {id,z:0,h:42,face:t,...o,w,d,x:x-w/2,y:y-d/2}; };
const ln=(a,b,tone="solid",o={})=>({from:a.id,to:b.id,tone,arrow:1,...o});
const low=(b,text,tone,dy=38)=>({id:"lo_"+b.id,x:b.x+b.w/2,y:b.y+b.d,z:b.z,dy,text,tone});
const sum=a=>a.reduce((x,y)=>x+y,0);
const cosine=(a,b)=>{ const d=(x,y)=>x.reduce((s,v,i)=>s+v*y[i],0); return d(a,b)/Math.sqrt(d(a,a)*d(b,b)); };
// 값 막대 여러 개. ids를 주면 순서가 바뀔 때 자리를 옮겨요.
function cols(names,v,{unit=150,sp=112,y=-32,ids,label,tone,id="cl"}={}){
  const B=names.map((t,i)=>({id:`${id}_${ids?ids[i]:i}`,x:(i-(names.length-1)/2)*sp-39,y,z:0,w:78,d:64,h:6+v[i]*unit,tone:tone?tone(i):i===argmax(v)?"acc":"",grow:1}));
  return {B,L:B.map((b,i)=>above(b,label?label(names[i],i):`${names[i]} ${v[i].toFixed(2)}`,{tone:b.tone?"":"mute"}))};
}

/* ═════════ 1. 잘 부탁하는 법 ═════════ */
const L1=(()=>{
  const ALL=["아이","어른"].flatMap(a=>["짧게","길게"].flatMap(l=>["목록","문장"].map(f=>[a,l,f]))), left=S=>ALL.filter(t=>(!S.who||t[0]==="아이")&&(!S.len||t[1]==="짧게")&&(!S.form||t[2]==="목록"));
  const SHOTS=[["맛있어요","좋음"],["불친절해요","나쁨"],["보통이에요","보통"]], USE=[0,1,3], OUT=["조금 아쉬우셨군요!","나쁨","보통"];
  const RAW=['{"이름":"민지","나이":7}','네! 이름은 민지, 나이는 7살이에요.','{"이름":"민지","나이":"일곱"}'];
  const test=t=>{ let o; try{ o=JSON.parse(t); }catch(e){ return "JSON이 아니라 읽을 수 없어요"; } return typeof o.나이!=="number"?"나이가 숫자가 아니에요":""; };
  const VER=[["이 글을 요약해 줘",[1,0,0,1,0]],["+ 세 줄로",[1,1,0,1,0]],["+ 날짜와 금액은 빼지 말고",[1,1,1,1,1]]];
  const tog=(l,k,S)=>picks(l,k,["안 적기","적기"],S[k]);
  return {id:"prompt",title:"잘 부탁하는 법",sub:"같은 모델도 어떻게 부탁하느냐에 따라 결과가 크게 달라져요.",legend:EXAMPLE,
    init:()=>({step:0,who:0,len:0,form:0,shot:0,cot:0,raw:1,v:0}), enter:S=>{ S.v=0; }, acts:{better:S=>{ S.v=(S.v+1)%3; }},
    goals:[["모델이 실제로 받는 글",0],["조건으로 범위 좁히기",1],["예시로 보여 주기",2],["풀이를 쓰게 하는 이유",3],["정해진 형식과 시험",5]],
    hud:S=>{ const s=S.step; return s===1?[["가능한 답",left(S).length+"가지",1],["적은 조건",S.who+S.len+S.form+"개",0]]:s===2?[["보여 준 예시",USE[S.shot]+"개",1],["모델의 답",OUT[S.shot],1]]:s===3?[["쓴 과정",S.cot?"있음":"없음",1],["답",S.cot?3*4-5+"개":"8개",1]]:s===4?[["검사",test(RAW[S.raw])?"막힘":"통과",1]]:s===5?[["통과한 글",sum(VER[S.v][1])+" / 5",1]]:[["모델이 받는 것","글 하나",1]]; },
    steps:[
      {n:"받는 글",k:"개념",h:"모델은 건네받은 글만 봐요",
       b:`<p>모델은 우리 회사도, 지금 화면도, 어제 나눈 이야기도 몰라요. 배울 때 익힌 것 말고는, <b>지시, 자료, 질문</b>을 이어 붙인 글 하나가 전부예요.</p><p>처음 온 똑똑한 동료에게 쪽지 한 장만 남긴다고 생각하면 좋아요. 쪽지에 없으면 짐작할 수밖에 없어요.</p>`,
       scene:()=>{ const r=row([{t:"지시",tone:"dark"},{t:"자료"},{t:"질문",tone:"sun"}],{gap:4,x:-170}), m=bx("llm",80,0,"LLM",{w:110,d:100,h:86,tone:"dark",fs:28}), a=bx("ans",265,0,"답",{tone:"acc"}); return {B:[...r,m,a],W:[[[r[2].x+r[2].w+6,0,2],[22,0,2]],ln(m,a)],L:[low(r[1],"이어 붙인 글 하나","",64)]}; }},
      {n:"조건 적기",k:"직접 해보기",h:"빠진 조건은 모델이 짐작해요",
       b:`<p>‘비가 왜 오는지 알려 줘’라고만 하면 답이 여러 갈래예요. 조건을 적을 때마다 <b>남는 답</b>이 줄어요.</p>`,
       c:S=>ctl(tog("‘일곱 살 아이에게’","who",S)+tog("‘짧게’","len",S)+tog("‘목록으로’","form",S))+`<p>${left(S).length===1?"원하는 답 하나로 좁혀졌어요.":left(S).length===8?"여덟 가지 중 무엇이 나올지 몰라요.":`아직 ${left(S).length}가지가 남았어요.`}</p>`,
       scene:S=>{ const k=left(S); return {B:ALL.map((t,i)=>({id:"op"+i,x:-280+(i%4)*142,y:-90+Math.floor(i/4)*96,z:0,w:130,d:76,h:k.includes(t)?30:5,top:t.join("·"),ts:16,tone:k.includes(t)?(k.length===1?"acc":"sun"):"ghost"})),L:[]}; }},
      {n:"예시 보이기",k:"직접 해보기",h:"말로 설명하기보다 보여 줘요",
       b:`<p>손님 후기를 ‘좋음·나쁨·보통’으로 나누려고 해요. 마지막 후기 <b>‘그냥 그래요’</b>에 모델이 뭐라고 답할까요?</p>`,
       c:S=>ctl(picks("보여 줄 예시","shot",USE.map(n=>n+"개"),S.shot))+`<p>${["모양이 제멋대로예요. 프로그램이 쓰기 어려워요.","한 낱말로 답했지만 ‘보통’이 있는 줄 몰랐어요.","세 가지를 모두 봐서 알맞게 골랐어요. 예시는 <b>골고루</b> 넣는 게 좋아요."][S.shot]}</p>`,
       scene:S=>{ const n=USE[S.shot], B=[], W=[], y=i=>(i-n/2)*88; for(let i=0;i<=n;i++){ const q=i===n, a=bx("in"+(q?"q":i),-120,y(i),q?"그냥 그래요":SHOTS[i][0],{w:150,d:50,h:36,tone:q?"dark":""}), b=bx("ou"+(q?"q":i),110,y(i),q?OUT[S.shot]:SHOTS[i][1],{w:q&&!S.shot?206:100,d:50,h:36,tone:q?(S.shot===2?"acc":"bad"):"sun"}); B.push(a,b); W.push(ln(a,b)); } return {B,W,L:n?[above(B[0],"예시",{tone:"mute"})]:[]}; }},
      {n:"풀이 쓰기",k:"직접 해보기",h:"중간 과정을 적을 자리를 줘요",
       b:`<p>‘사과 3개씩 4봉지를 사서 5개를 먹으면 몇 개 남아?’ 모델은 토큰을 하나씩 쓰기 때문에, 과정을 적으면 <b>적은 글을 다시 보며</b> 다음을 정할 수 있어요.</p>`,
       c:S=>ctl(picks("답하는 방법","cot",["바로 답하기","풀어서 답하기"],S.cot))+`<p>${S.cot?"3×4를 먼저 적어 두니 그다음 뺄셈이 쉬워졌어요. 대신 글이 길어져 조금 느려요.":"한 번에 맞혀야 해서 어려운 문제일수록 틀리기 쉬워요."}</p>`,
       r:`답하기 전에 스스로 긴 풀이를 쓰도록 학습한 모델도 있어요. 이런 모델에는 ‘단계별로 풀어 줘’라고 하지 않아도 돼요.`,
       scene:S=>{ const r=row([{t:"문제",tone:"dark"},...(S.cot?[{t:`3×4=${3*4}`},{t:`12−5=${12-5}`},{t:"7개",tone:"acc"}]:[{t:"8개",tone:"bad"}])],{gap:40,id:"ct"+S.cot+"_"}); return {B:r,W:r.slice(1).map((b,i)=>({p:[[r[i].x+r[i].w+5,0,2],[b.x-5,0,2]],tone:"solid",arrow:1})),L:[above(r.at(-1),S.cot?"맞았어요":"틀렸어요",{tone:S.cot?"":"bad"}),...(S.cot?[above(r[1],"적어 둔 풀이",{tone:"mute"})]:[])]}; }},
      {n:"정해진 형식",k:"직접 해보기",h:"프로그램이 읽을 수 있게 받아요",legend:"화면의 글을 실제로 읽어 보고 판정해요.",
       b:`<p>답을 표에 저장하려면 모양이 늘 같아야 해요. 보통 <b>JSON</b>이라는 형식을 정해 주고, 받은 뒤에 꼭 검사해요.</p>`,
       c:S=>ctl(picks("모델이 내놓은 답","raw",["형식대로","말로 풀어서","숫자를 글자로"],S.raw)+`<p class="sentence" style="font-size:14px;margin:10px 0 0">${esc(RAW[S.raw])}</p>`)+`<p>${test(RAW[S.raw])?`<b>${test(RAW[S.raw])}.</b> 틀린 점을 알려 주고 다시 부탁하면 돼요.`:"이름과 나이를 바로 꺼내 쓸 수 있어요."}</p>`,
       r:`형식에 맞는 토큰만 고르도록 막아서 모양을 보장하는 방법도 있어요. 그래도 안에 든 값이 맞는지는 따로 확인해야 해요.`,
       scene:S=>{ const e=test(RAW[S.raw]), a=bx("ans",-200,0,"모델의 답",{d:76}), g=bx("gate",0,0,"검사",{w:96,d:104,h:80,tone:e?"bad":"acc"}), t=bx("tbl",200,0,"표에 저장",{d:76,tone:e?"ghost":"sun"}); return {B:[a,g,t],W:[ln(a,g),...(e?[]:[ln(g,t)])],L:[above(g,e?"막힘":"통과",{tone:e?"bad":""})]}; }},
      {n:"시험하며 고치기",k:"직접 해보기",h:"하나씩 바꾸고 같은 글로 시험해요",
       b:`<p>글 5개로 시험지를 만들고, 부탁하는 말을 <b>한 번에 하나만</b> 바꿔요. 그래야 무엇이 효과가 있었는지 알 수 있어요.</p>`,
       c:S=>ctl(`<p class="sentence" style="font-size:15px">${VER.slice(0,S.v+1).map(v=>v[0]).join("<br>")}</p>${act("better",S.v<2?"한 가지 더 적기":"처음으로")}`)+`<p>${["너무 길거나 중요한 숫자가 빠졌어요.","길이는 맞았지만 금액이 빠진 글이 있어요.","다섯 글 모두 통과했어요. 새로운 글에서도 되는지 더 확인해요."][S.v]}</p>`,
       scene:S=>{ const B=VER[S.v][1].map((o,i)=>bx("ts"+i,(i-2)*104,0,"글 "+(i+1),{w:84,d:70,h:o?50:24,tone:o?"acc":"bad"})); return {B,L:[above(B[2],`${sum(VER[S.v][1])}개 통과`)]}; }}
    ]};
})();

/* ═════════ 2. 뜻으로 찾기 ═════════ */
const L2=(()=>{
  const Q="차가 안 켜져요", DOC=[["자동차 시동","자동차 시동이 걸리지 않을 때",[1,.8,0,0]],["차가운 커피","차가운 커피 만드는 법",[0,0,1,.3]],["세탁기 청소","세탁기 청소하기",[0,.1,0,1]]], QV=[.9,.9,0,0];
  const word=DOC.map(d=>Q.split(" ").filter(w=>d[1].includes(w)).length), mean=DOC.map(d=>cosine(d[2],QV));
  const EMB=[["강아지",[.9,.2,.1]],["고양이",[.85,.3,.1]],["버스",[.1,.95,.1]],["김밥",[.1,.05,.95]]];
  const PAIR=[["고양이",[.8,.45]],["말",[.65,.75]],["자동차",[.1,.95]]], DOG=[.9,.2], f=x=>x.toFixed(2), f3=x=>x.toFixed(3), angle=v=>Math.round(Math.acos(cosine(DOG,v))*180/Math.PI);
  const MAP=[["사과",-200,-150],["바나나",-80,-190],["포도",-100,-100],["귤",-200,-60],["버스",130,-130],["기차",210,-60],["택시",100,-40],["고양이",-90,110],["강아지",20,130],["토끼",-60,200]], PICK=[0,4,7];
  const near=S=>{ const q=MAP[PICK[S.w]]; return MAP.map((m,i)=>[Math.hypot(m[1]-q[1],m[2]-q[2]),i]).sort((a,b)=>a[0]-b[0]).slice(1,4).map(x=>x[1]); };
  const HY=["E-204 문서","E-104 문서","일반 오류"], KW=[1,0,.3], MN=[.92,.93,.8], mix=S=>HY.map((_,i)=>S.al/100*MN[i]+(1-S.al/100)*KW[i]);
  const G=5, EACH=40000, cells=S=>Array.from({length:G*G},(_,i)=>[Math.hypot(i%G-1.8,Math.floor(i/G)-2.7),i]).sort((a,b)=>a[0]-b[0]).slice(0,S.pr).map(x=>x[1]), comp=S=>G*G+S.pr*EACH;
  return {id:"embed",title:"뜻으로 찾기",sub:"글자가 달라도 뜻이 비슷한 글을 찾는 방법을 숫자로 봐요.",legend:CALC,
    init:()=>({step:0,way:0,pair:0,w:0,pr:3,al:50}), acts:{},
    goals:[["글자로만 찾을 때의 문제",0],["글을 숫자로 바꾸기",1],["두 글이 가까운 정도 재기",2],["많은 글에서 빨리 찾기",4],["글자와 뜻 섞어 쓰기",5]],
    hud:S=>{ const s=S.step; if(s===0){ const v=S.way?mean:word; return [["찾는 방법",S.way?"뜻":"글자",1],["1등",DOC[argmax(v)][0],1]]; } if(s===2) return [["코사인 유사도",f(cosine(DOG,PAIR[S.pair][1])),1],["사이의 각",angle(PAIR[S.pair][1])+"°",1]]; if(s===3) return [["가까운 낱말",near(S).map(i=>MAP[i][0]).join(", "),1]]; if(s===4) return [["비교한 횟수",num(comp(S))+"번",1],["전부 비교하면","1,000,000번",0]]; if(s===5) return [["뜻의 비중",S.al+"%",0],["1등",HY[argmax(mix(S))],1]]; return [["글 하나","숫자 3칸",1]]; },
    steps:[
      {n:"글자와 뜻",k:"직접 해보기",h:"‘차가’는 자동차일까, 차가운 걸까",
       b:`<p>도움말에서 <b>‘${Q}’</b>를 찾아요. 글자만 맞춰 보면 엉뚱한 글이 나와요.</p>`,
       c:S=>ctl(picks("찾는 방법","way",["같은 글자로","비슷한 뜻으로"],S.way))+`<p>${S.way?"‘차가’도 ‘켜져요’도 없는 글인데 <b>자동차 시동이 걸리지 않을 때</b>를 찾았어요.":"‘차가’라는 글자가 들어 있다고 <b>차가운 커피 만드는 법</b>이 나왔어요."}</p>`,
       scene:S=>S.way?cols(DOC.map(d=>d[0]),mean,{sp:130}):cols(DOC.map(d=>d[0]),word,{sp:130,label:(n,i)=>`${n} ${word[i]}번`}) },
      {n:"숫자로 바꾸기",k:"원리",h:"뜻을 숫자 묶음으로 적어요",
       b:`<p>글을 숫자 묶음으로 바꾼 것을 <b>임베딩</b>이라고 해요. 여기서는 세 칸에 ‘동물’, ‘탈것’, ‘음식’다운 정도를 적었어요.</p><p>강아지와 고양이는 막대 모양이 닮았고, 버스와 김밥은 달라요.</p>`,
       r:`보통 수백에서 수천 칸을 써요. 칸마다 사람이 이름을 붙인 게 아니라 학습하면서 저절로 정해져요.`,legend:"파란 막대는 동물, 노란 막대는 탈것, 흰 막대는 음식이에요.",
       scene:()=>{ const r=row(EMB.map(e=>({t:e[0],w:104})),{gap:26,h:40}); return {B:[...r,...r.flatMap((b,i)=>bars(b,EMB[i][1],{unit:70,tones:["acc","sun",""],d:26}))],L:[]}; }},
      {n:"방향 재기",k:"직접 해보기",h:"같은 쪽을 보면 뜻이 가까워요",legend:"바닥을 비스듬히 본 그림이라 각이 실제와 달라 보여요. 진짜 각은 위에 적었어요.",
       b:`<p>숫자 두 칸을 바닥의 화살표로 그렸어요. 두 화살표 사이가 좁을수록 <b>코사인 유사도</b>가 1에 가까워요.</p>`,
       c:S=>{ const v=PAIR[S.pair][1], d=DOG[0]*v[0]+DOG[1]*v[1], a=Math.hypot(...DOG), b=Math.hypot(...v); return ctl(picks("강아지와 비교할 말","pair",PAIR.map(p=>p[0]),S.pair))+table(["곱해서 더하기","길이의 곱","유사도"],[[f3(d),`${f3(a)} × ${f3(b)} = ${f3(a*b)}`,`<b>${f(d/(a*b))}</b>`]])+`<p>${["거의 같은 쪽을 봐요.","타고 다니는 동물이라 중간쯤이에요.","많이 벌어졌어요. 서로 상관이 적어요."][S.pair]}</p>`; },
       scene:S=>{ const K=270, O=-140, p=PAIR[S.pair], tip=(id,t,v,tone)=>({id,x:O+v[0]*K-38,y:O+v[1]*K-22,z:0,w:76,d:44,h:12,top:t,ts:19,tone}), a=tip("dog","강아지",DOG,"acc"), b=tip("cmp",p[0],p[1],"sun");
         return {B:[{id:"org",x:O-12,y:O-12,z:0,w:24,d:24,h:12,tone:"dark"},a,b],W:[{p:[[O,O,2],[O+290,O,2]],tone:"mute",arrow:1},{p:[[O,O,2],[O,O+290,2]],tone:"mute",arrow:1},{p:[[O,O,2],[a.x+38,a.y+22,2]],tone:"acc"},{p:[[O,O,2],[b.x+38,b.y+22,2]],tone:"sun"}],L:[{id:"ax",x:O+335,y:O,z:0,dy:0,text:"동물다움",tone:"mute"},{id:"ay",x:O,y:O+335,z:0,dy:0,text:"탈것다움",tone:"mute"},{id:"cs",x:O,y:O,z:0,dy:-32,text:`유사도 ${f(cosine(DOG,p[1]))}`}]}; }},
      {n:"뜻의 지도",k:"직접 해보기",h:"비슷한 말끼리 모여 있어요",legend:"이해를 돕기 위해 두 칸으로 줄여 놓은 예시 지도예요.",
       b:`<p>숫자 묶음을 자리로 생각하면 지도가 돼요. 찾기란 <b>가장 가까운 이웃</b>을 고르는 일이에요.</p>`,
       c:S=>ctl(picks("찾을 말","w",PICK.map(i=>MAP[i][0]),S.w))+`<p>가까운 순서: <b>${near(S).map(i=>MAP[i][0]).join(", ")}</b></p>`,
       scene:S=>{ const q=PICK[S.w], n=near(S); return {B:MAP.map(([t,x,y],i)=>({id:"mp"+i,x:x-38,y:y-24,z:0,w:76,d:48,h:i===q?34:n.includes(i)?20:10,top:t,ts:19,tone:i===q?"sun":n.includes(i)?"acc":""})),W:n.map(i=>({from:"mp"+q,to:"mp"+i,tone:"acc"})),L:[]}; }},
      {n:"빨리 찾기",k:"직접 해보기",h:"가까운 동네만 뒤져요",
       b:`<p>글이 100만 개면 하나하나 비교하기 벅차요. 미리 25개 동네로 나눠 두고, 질문과 <b>가까운 동네 몇 곳만</b> 봐요.</p>`,
       c:S=>ctl(range("뒤질 동네","pr",S.pr,1,12,1,S.pr+"곳","빠르게","꼼꼼히"))+`<p>${num(comp(S))}번만 비교하면 돼요. 전부 볼 때의 <b>${Math.round(comp(S)/1e4)}%</b>예요. ${S.pr<3?"대신 옆 동네에 있는 정답을 놓칠 수 있어요.":""}</p>`,
       scene:S=>{ const c=cells(S); return {B:Array.from({length:G*G},(_,i)=>({id:"ce"+i,x:(i%G-G/2)*72,y:(Math.floor(i/G)-G/2)*72,z:0,w:64,d:64,h:c.includes(i)?26:6,tone:i===c[0]?"sun":c.includes(i)?"acc":""})),L:[{id:"qq",x:(c[0]%G-G/2)*72+32,y:(Math.floor(c[0]/G)-G/2)*72+32,z:26,dy:-26,text:"질문이 있는 동네",tone:"sun"}]}; }},
      {n:"섞어 쓰기",k:"직접 해보기",h:"번호와 이름은 글자가 더 정확해요",legend:"점수는 예시이고, 섞은 값은 실제로 계산했어요.",
       b:`<p>‘E-204 오류’를 찾을 때 뜻만 보면 <b>E-104</b>와 구별이 잘 안 돼요. 글자 점수와 뜻 점수를 섞으면 서로의 약점을 메워 줘요.</p>`,
       c:S=>ctl(range("뜻의 비중","al",S.al,0,100,5,S.al+"%","글자만","뜻만"))+`<p>${S.al===100?"뜻만 보니 엉뚱한 E-104가 근소하게 1등이에요.":S.al===0?"글자만 보면 말을 바꿔 물었을 때 못 찾아요.":"E-204 문서가 1등이에요."}</p>`,
       scene:S=>{ const o=mix(S).map((v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]); return cols(o.map(x=>HY[x[1]]),o.map(x=>x[0]),{ids:o.map(x=>x[1]),sp:130}); }}
    ]};
})();

/* ═════════ 3. 자료를 붙여 답하기 ═════════ */
const L3=(()=>{
  const SEN=["회사는 아침 9시에 시작해요.","점심은 12시부터예요.","연차는 1년에 15일이에요.","단, 첫해에는 한 달에 하루씩 생겨요.","재택은 주 2일까지 돼요.","신청은 하루 전에 해요."], NEED=[2,3];
  const chunks=(n,ov)=>{ const o=Math.min(ov,n-1), r=[]; for(let i=0;;i+=n-o){ r.push(Array.from({length:Math.min(n,6-i)},(_,j)=>i+j)); if(i+n>=6) break; } return r; };
  const hitN=c=>c.filter(i=>NEED.includes(i)).length, bestC=cs=>cs.reduce((b,c,i)=>hitN(c)>hitN(cs[b])||hitN(c)===hitN(cs[b])&&c.length<cs[b].length?i:b,0);
  const DOC=[["연차","연차는 1년에 15일이에요"],["점심","점심은 12시부터예요"],["재택","재택은 주 2일까지 돼요"],["출장비","출장비는 영수증을 내면 돌려줘요"],["회의실","회의실은 앱에서 예약해요"]], ASK=["연차는 며칠이에요?","재택은 며칠까지 돼요?","회의실 예약은 어떻게 해요?"];
  const grams=t=>{ const a=t.replace(/[^가-힣0-9]/g,""); return new Set(Array.from({length:a.length-1},(_,i)=>a.slice(i,i+2))); }, like=(a,b)=>{ const x=grams(a), y=grams(b); return [...x].filter(g=>y.has(g)).length/Math.sqrt(x.size*y.size); };
  const score=S=>DOC.map(d=>like(d[1],ASK[S.q])), top=S=>score(S).map((v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]).slice(0,S.k).map(x=>x[1]);
  const CD=[["연차 규정",.71,.62],["연차 신청법",.70,.35],["첫해 연차",.66,.97],["연차 달력",.64,.12],["병가 규정",.52,.20]], order=S=>CD.map((c,i)=>[c[1+S.re],i]).sort((a,b)=>b[0]-a[0]);
  return {id:"rag",title:"자료를 붙여 답하기",sub:"모델이 모르는 우리 자료를 찾아 붙여서 근거 있는 답을 받아요.",legend:EXAMPLE,
    init:()=>({step:0,on:0,n:2,ov:0,q:0,k:2,re:0,has:0}), acts:{},
    goals:[["왜 자료를 붙이나",0],["준비할 때와 질문할 때",1],["조각 크기 고르기",2],["찾고, 다시 순위 매기기",4],["근거를 밝히고 답하기",5]],
    hud:S=>{ const s=S.step; if(s===0) return [["붙인 자료",S.on?"있음":"없음",1]]; if(s===2){ const c=chunks(S.n,S.ov), b=c[bestC(c)]; return [["조각 수",c.length+"개",0],["필요한 문장",hitN(b)+" / 2",1],["딸려 온 문장",b.length-hitN(b)+"개",1]]; } if(s===3) return [["1등",`${DOC[top(S)[0]][0]} ${Math.max(...score(S)).toFixed(2)}`,1]]; if(s===4) return [["넘길 조각",order(S).slice(0,2).map(x=>CD[x[1]][0]).join(", "),1]]; if(s===5) return [["자료에 답이",S.has?"없음":"있음",1]]; return [["준비","한 번만",0],["찾기","질문마다",0]]; },
    steps:[
      {n:"모르는 질문",k:"직접 해보기",h:"우리 회사 일은 배운 적이 없어요",
       b:`<p>‘우리 회사 연차는 며칠이야?’ 회사 안의 <b>우리 자료</b>는 대개 배운 적이 없고, 배웠더라도 그사이 바뀌었을 수 있어요. 질문할 때 관련 자료를 함께 건네면 돼요.</p>`,
       c:S=>ctl(picks("회사 규정집","on",["안 주기","함께 주기"],S.on))+`<p>${S.on?"<b>‘15일이에요. (인사 규정 3쪽)’</b> 근거까지 말할 수 있어요.":"‘보통 15일이에요’라고 <b>짐작</b>하거나 모른다고 해요."}</p>`,
       r:`자료를 찾아 붙여 답하게 하는 방법을 RAG(검색 증강 생성)라고 불러요.`,
       scene:S=>{ const q=bx("q",-230,-60,"질문",{w:96}), d=bx("doc",-230,60,"규정집",{w:96,tone:S.on?"sun":"ghost"}), m=bx("llm",10,0,"LLM",{w:110,d:100,h:84,tone:"dark",fs:28}), a=bx("ans",245,0,S.on?"15일이에요":"아마 15일?",{tone:S.on?"acc":"bad"}); return {B:[q,d,m,a],W:[ln(q,m),...(S.on?[ln(d,m,"sun")]:[]),ln(m,a)],L:[]}; }},
      {n:"전체 흐름",k:"개념",h:"미리 준비하고, 물을 때 찾아요",
       b:`<p><b>뒷줄</b>은 미리 한 번 해 둬요. 문서를 조각으로 자르고, 조각마다 뜻을 담은 숫자로 바꿔 저장해요.</p><p><b>앞줄</b>은 질문이 올 때마다 해요. 가까운 조각을 찾아 질문과 함께 모델에 넣어요.</p>`,
       scene:()=>{ const A=["문서","조각","숫자"].map((t,i)=>bx("pa"+i,-250+i*165,-100,t,{w:84})), s=bx("store",245,-100,"저장소",{w:100,d:100,h:64,tone:"acc",...CYL}), q=["답","LLM","찾기"].map((t,i)=>bx("pq"+i,-85+i*165,90,t,{w:92,d:66,h:i===1?62:42,tone:["acc","dark","sun"][i]})), u=bx("ask",245,215,"질문",{w:92}); return {B:[...A,s,...q,u],W:[ln(A[0],A[1]),ln(A[1],A[2]),ln(A[2],s),ln(s,q[2],"acc"),ln(u,q[2]),ln(q[2],q[1]),ln(q[1],q[0])],L:[above(A[0],"미리 한 번",{tone:"mute"})]}; }},
      {n:"자르기",k:"직접 해보기",h:"너무 잘면 끊기고, 크면 섞여요",legend:"문장 6개를 실제로 잘라 확인해요.",
       b:`<p>‘올해 입사했는데 연차가 며칠이에요?’에 답하려면 <b>노란 3번과 4번</b>이 함께 필요해요.</p>`,
       c:S=>{ const c=chunks(S.n,S.ov), b=c[bestC(c)], x=b.length-hitN(b); return ctl(range("한 조각의 문장 수","n",S.n,1,6,1,S.n+"개","잘게","크게")+(S.n>1?picks("앞 조각과 겹치기","ov",["안 겹침","한 문장"],S.ov):`<p>한 조각이 한 문장이면 앞 조각과 겹칠 수 없어요.</p>`))+`<p>${hitN(b)<2?`둘이 다른 조각으로 갈라졌어요. <b>‘${SEN[b.find(i=>NEED.includes(i))]}’</b>만 보고 답하게 돼요.`:x>2?`둘 다 있지만 상관없는 문장이 ${x}개나 딸려 왔어요.`:"둘이 한 조각에 들어왔어요."}</p>`; },
       scene:S=>{ const cs=chunks(S.n,S.ov), b=bestC(cs), B=[], tot=cs.reduce((a,c)=>a+c.length*52+24,-24); let x=-tot/2; cs.forEach((c,ci)=>{ c.forEach(i=>{ B.push({id:`se${ci}_${i}`,x,y:-40,z:0,w:50,d:80,h:ci===b?44:16,top:String(i+1),ts:22,tone:NEED.includes(i)?"sun":ci===b?"acc":""}); x+=52; }); x+=24; }); const f=B.find(q=>q.id.startsWith("se"+b+"_")); return {B,L:[{id:"pk",x:f.x+cs[b].length*26,y:-40,z:44,dy:-26,text:"찾은 조각"}]}; }},
      {n:"찾기",k:"직접 해보기",h:"질문과 가까운 조각을 골라요",legend:"두 글자씩 겹치는 정도로 실제 계산했어요. 실제 서비스는 임베딩을 쓰거나 둘을 섞기도 해요.",
       b:`<p>질문과 조각마다 점수를 매기고 높은 순서로 꺼내요. 몇 개를 꺼낼지도 정해야 해요.</p>`,
       c:S=>ctl(picks("질문","q",ASK,S.q)+GAP+range("꺼낼 개수","k",S.k,1,4,1,S.k+"개","적게","많이"))+`<p>꺼낸 글: ${top(S).map(i=>`<b>${DOC[i][1]}</b>`).join(", ")}</p>`,
       scene:S=>{ const o=score(S).map((v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]); return cols(o.map(x=>DOC[x[1]][0]),o.map(x=>x[0]),{ids:o.map(x=>x[1]),unit:190,tone:i=>i<S.k?"sun":""}); }},
      {n:"다시 순위",k:"직접 해보기",h:"빠르게 훑고, 꼼꼼히 다시 봐요",
       b:`<p>처음 찾기는 빠른 대신 대충 봐요. 후보를 넉넉히 뽑은 뒤 <b>질문과 조각을 나란히 놓고</b> 다시 점수를 매기면 정확해져요.</p><p>질문: ‘올해 입사했는데 연차가 며칠이에요?’</p>`,
       c:S=>ctl(picks("순위 매기기","re",["처음 찾은 순서","다시 매긴 순서"],S.re))+`<p>${S.re?"3등이던 <b>첫해 연차</b>가 1등으로 올라왔어요. 앞의 2개만 모델에 넘겨요.":"‘연차’라는 말이 든 글이 비슷비슷하게 나왔어요. 정작 필요한 글은 3등이라 빠져요."}</p>`,
       scene:S=>{ const o=order(S); return cols(o.map(x=>CD[x[1]][0]),o.map(x=>x[0]),{ids:o.map(x=>x[1]),sp:118,unit:140,tone:i=>i<2?"sun":""}); }},
      {n:"근거 있는 답",k:"직접 해보기",h:"없으면 없다고 말하게 해요",
       b:`<p>모델에게 두 가지를 함께 부탁해요. <b>붙인 자료만 보고 답하기</b>, 그리고 <b>어느 자료인지 밝히기</b>. 그러면 사람이 확인할 수 있어요.</p>`,
       c:S=>ctl(picks("질문","has",["첫해 연차는?","사내 수영장은 몇 층?"],S.has))+`<p>${S.has?"<b>‘자료에서 찾지 못했어요.’</b> 지어내는 것보다 훨씬 나아요.":"<b>‘한 달에 하루씩 생겨요. [인사 규정 3쪽]’</b>"}</p><p>답이 틀렸다면 먼저 <b>찾은 조각</b>에 정답이 있었는지 봐요. 없으면 찾기를, 있으면 부탁하는 말을 고쳐요.</p>`,
       scene:S=>{ const d=["인사 규정","복지 안내"].map((t,i)=>bx("sr"+i,-235,(i-.5)*110,t,{w:124,d:66,h:38,tone:!S.has&&!i?"sun":""})), m=bx("llm",10,0,"LLM",{w:110,d:100,h:84,tone:"dark",fs:28}), a=bx("ans",255,0,S.has?"못 찾았어요":"한 달에 하루",{tone:S.has?"":"acc",w:144}); return {B:[...d,m,a],W:[ln(d[0],m,S.has?"mute":"sun"),ln(d[1],m,"mute"),ln(m,a)],L:S.has?[]:[above(a,"인사 규정 3쪽",{tone:"sun"})]}; }}
    ]};
})();

/* ═════════ 4. 내 일에 맞게 가르치기 ═════════ */
const L4=(()=>{
  const WAY=[["부탁 고치기","먼저 이것부터 해요. 몇 분이면 바꿔 볼 수 있고, 원하는 모양을 예시로 보여 주면 대개 풀려요."],["자료 붙이기","사실을 몰라서 틀리는 거예요. 규정이 바뀌어도 자료만 바꾸면 돼요."],["파인튜닝","모양이 늘 같고 예시가 많을 때예요. 긴 설명을 매번 넣지 않아도 되고 작은 모델로도 할 수 있어요."]], CASE=["말투가 들쭉날쭉해요","우리 규정을 몰라요","하루 10만 건을 같은 모양으로"];
  const D=4096, full=p=>12*p, lora=p=>2*p+.005*p*12, W0=[[2,5,3,4],[4,2,5,3],[3,4,2,5],[5,3,4,2]], U=[0,1,3,1], V=[1,3,1,0];
  const learnShare=bad=>{ let z=[0,0]; const y=[1-bad/10,bad/10]; for(let i=0;i<300;i++){ const p=softmax(z); z=z.map((v,j)=>v+y[j]-p[j]); } return softmax(z); };
  return {id:"tune",title:"내 일에 맞게 가르치기",sub:"모델의 숫자를 조금 고쳐서 우리 일에 맞추는 방법과 비용을 봐요.",legend:CALC,
    init:()=>({step:0,w:0,p:8,r:8,al:1,bad:2}), acts:{},
    goals:[["부탁, 자료, 파인튜닝 고르기",0],["파인튜닝이 하는 일",1],["전부 고치면 드는 메모리",2],["LoRA가 가벼운 이유",4],["예시의 질",5]],
    hud:S=>{ const s=S.step; return s===0?[["먼저 해 볼 것",WAY[S.w][0],1]]:s===2?[["전부 고치기",num(full(S.p))+"GB",1],["LoRA",num(lora(S.p),1)+"GB",1]]:s===3?[["전부",num(D*D)+"개",0],["LoRA",num(2*D*S.r)+"개",1],["비율",(200*S.r/D).toFixed(2)+"%",1]]:s===4?[["전부 저장","16개",0],["작은 두 줄","8개",1]]:s===5?[["섞인 반말",S.bad+" / 10",0],["반말로 답할 확률",pct(learnShare(S.bad)[1]),1]]:[["고치는 것","모델의 숫자",1]]; },
    steps:[
      {n:"무엇부터",k:"직접 해보기",h:"가르치기는 마지막에 해요",legend:EXAMPLE,
       b:`<p>결과가 마음에 안 든다고 바로 학습부터 하면 시간과 돈이 많이 들어요. 문제에 맞는 방법이 따로 있어요.</p>`,
       c:S=>ctl(picks("어떤 문제인가요?","w",CASE,S.w))+`<p><b>${WAY[S.w][0]}</b>: ${WAY[S.w][1]}</p>`,
       scene:S=>{ const B=WAY.map((w,i)=>bx("wy"+i,(i-1)*175,0,w[0],{w:140,d:86,h:[36,66,104][i],tone:i===S.w?"sun":"",hit:["w",i]})); return {B,L:[above(B[0],"쉽고 빠름",{tone:"mute"}),above(B[2],"준비가 많음",{tone:"mute"})]}; }},
      {n:"파인튜닝",k:"개념",h:"예시를 보여 주며 조금 더 학습해요",legend:EXAMPLE,
       b:`<p>이미 글을 많이 읽은 모델에게 <b>우리 일의 질문과 답</b>을 더 보여 줘요. 답을 맞히도록 안쪽 숫자를 조금씩 고치는, 처음 학습과 같은 방법이에요.</p><p>새 사실을 외우게 하기보다 <b>말투, 모양, 판단하는 방식</b>을 익히게 할 때 잘 맞아요.</p>`,
       scene:()=>{ const E=[0,1,2].map(i=>bx("ex"+i,-200,(i-1)*96,"질문과 답",{w:124,d:56,h:36,tone:i===1?"sun":"",delay:i*100})), a=bx("base",20,0,"모델",{w:110,d:100,h:84,tone:"dark",fs:26}), b=bx("tuned",230,0,"맞춘 모델",{w:134,d:100,h:84,tone:"acc"}); return {B:[...E,a,b],W:[...E.map(e=>ln(e,a)),ln(a,b)],L:[above(E[0],"예시 수백~수천 개",{tone:"mute"})]}; }},
      {n:"전부 고치면",k:"직접 해보기",h:"메모리가 몇 배로 필요해요",legend:"숫자 하나에 저장 2 + 기울기 2 + 학습 기록 8바이트, LoRA가 새로 배우는 숫자는 0.5%로 어림했어요.",
       b:`<p>학습하려면 모델의 숫자뿐 아니라 <b>어느 쪽으로 고칠지</b>와 <b>지금까지의 기록</b>도 들고 있어야 해요. 그래서 쓰기만 할 때의 여섯 배쯤 들어요.</p>`,
       c:S=>ctl(range("모델 크기","p",S.p,1,70,1,S.p*10+"억 개","10억","700억"))+`<p>전부 고치려면 <b>${num(full(S.p))}GB</b>, 일부만 새로 배우는 LoRA는 <b>${num(lora(S.p),1)}GB</b>쯤이에요.</p>`,
       scene:S=>{ const v=[full(S.p),lora(S.p)], B=v.map((x,i)=>({id:"mm"+i,x:-130+i*165,y:-48,z:0,w:100,d:96,h:6+x*.24,tone:i?"acc":"dark",grow:1})); return {B,L:[above(B[0],`전부 ${num(v[0])}GB`),above(B[1],`LoRA ${num(v[1],1)}GB`)]}; }},
      {n:"LoRA",k:"직접 해보기",h:"큰 표 옆에 얇은 표 두 개만",
       b:`<p>원래 숫자표는 그대로 얼려 두고, 얇은 표 두 개만 새로 배워요. 둘을 곱하면 큰 표와 <b>같은 크기의 고칠 값</b>이 돼요. 가로세로 ${num(D)}칸인 표로 계산해 봐요.</p>`,
       c:S=>ctl(range("얇은 표의 두께 r","r",S.r,1,64,1,S.r+"줄","얇게","두껍게"))+`<p>${num(D)} × ${S.r} × 2 = <b>${num(2*D*S.r)}개</b>만 배우면 돼요. 전체 ${num(D*D)}개의 ${(200*S.r/D).toFixed(2)}%예요.</p>`,
       scene:S=>{ const t=10+S.r*.7, w={id:"big",x:-230,y:-100,z:0,w:200,d:200,h:24,tone:"dark",top:"얼려 둔 숫자표",ts:22}, a={id:"lb",x:60,y:-100,z:0,w:t,d:200,h:24,tone:"sun"}, b={id:"la",x:60+t+24,y:-100,z:0,w:200,d:t,h:24,tone:"acc"}; return {B:[w,a,b],V:[[340,100,0]],L:[{id:"plus",x:15,y:0,z:0,dy:0,text:"더하기",tone:"mute"},{id:"new",x:190,y:40,z:0,dy:30,text:"새로 배우는 두 표"}]}; }},
      {n:"더해 보기",k:"직접 해보기",h:"두 줄을 곱해 고칠 값을 만들어요",
       b:`<p>4×4 표로 직접 해 봐요. 세로 줄 (${U.join(", ")})과 가로 줄 (${V.join(", ")})을 곱한 값을 원래 표에 더해요. 노란 칸이 <b>바뀐 칸</b>이에요.</p>`,
       c:S=>ctl(range("더하는 세기","al",S.al,0,2,.1,S.al.toFixed(1),"원래 모델","강하게"))+`<p>${S.al?"숫자 8개로 16칸짜리 고칠 값을 만들었어요. 0이 곱해진 칸은 그대로예요. 큰 표일수록 차이가 훨씬 커져요.":"세기가 0이면 원래 모델 그대로예요. 얇은 표만 빼면 언제든 되돌릴 수 있어요."}</p>`,
       scene:S=>{ const B=[]; W0.forEach((r,i)=>r.forEach((v,j)=>{ const x=v+S.al*U[i]*V[j], ch=S.al&&U[i]*V[j]; B.push({id:`w${i}${j}`,x:-140+j*72,y:-140+i*72,z:0,w:64,d:64,h:6+x*1.4,top:x.toFixed(S.al%1?1:0),ts:20,tone:ch?"sun":"",grow:1}); })); return {B,L:[]}; }},
      {n:"예시의 질",k:"직접 해보기",h:"나쁜 예시도 그대로 배워요",legend:"두 가지 말투만 두고 실제로 학습시킨 값이에요.",
       b:`<p>존댓말로 답하게 하려고 예시 10개를 모았어요. 그런데 반말 답이 섞여 들어갔다면 어떻게 될까요?</p>`,
       c:S=>ctl(range("섞인 반말 예시","bad",S.bad,0,10,1,S.bad+"개","깨끗함","전부"))+`<p>${S.bad?`학습이 끝나도 <b>${pct(learnShare(S.bad)[1])}</b>는 반말로 답해요. 예시의 비율을 그대로 닮아요.`:"예시가 깨끗하면 반말이 거의 나오지 않아요."}</p><p>예시를 늘리기 전에 먼저 하나하나 읽어 보세요.</p>`,
       scene:S=>{ const p=learnShare(S.bad), B=[]; for(let i=0;i<10;i++) B.push({id:"eg"+i,x:-270+i*56,y:-150,z:0,w:48,d:64,h:20,tone:i<10-S.bad?"acc":"bad",delay:i*20}); const q=["존댓말","반말"].map((t,i)=>({id:"tn"+i,x:-150+i*250,y:20,z:0,w:90,d:80,h:6+p[i]*130,tone:i?"bad":"acc",grow:1})); return {B:[...B,...q],L:[above(B[0],"예시 10개",{tone:"mute"}),above(q[0],`존댓말 ${pct(p[0])}`),above(q[1],`반말 ${pct(p[1])}`,{tone:S.bad?"bad":"mute"})]}; }}
    ]};
})();

/* ═════════ 5. 잘하는지 재는 법 ═════════ */
const L5=(()=>{
  const KIND=[["흔한 질문",5],["어려운 질문",3],["엉뚱한 질문",2],["예전에 틀린 것",3]], GOLD="100도", ANS=["100도","100도예요","섭씨 백 도","90도예요"];
  const HOW=[["똑같은지",a=>a===GOLD],["들어 있는지",a=>a.includes(GOLD)],["모델이 채점",a=>a!=="90도예요"]], NS=[50,200,1000];
  const span=(p,n)=>{ const t=1.96**2/n, m=(p+t/2)/(1+t), e=1.96*Math.sqrt((p*(1-p)+t/4)/n)/(1+t); return [m-e,m+e]; }, pp=x=>(x*100).toFixed(1); // 윌슨 구간: 문제 수가 적어도 잘 맞아요
  const diff=S=>{ const n=NS[S.n2], a=.8, b=S.b/100, d=b-a, e=1.96*Math.sqrt(a*(1-a)/n+b*(1-b)/n); return {d,e,real:Math.abs(d)>e}; };
  const MOD=[["큰 모델",94,10],["중간 모델",88,3],["작은 모델",79,1]], pickM=S=>MOD.reduce((b,m,i)=>m[1]>=S.min&&(b<0||m[2]<MOD[b][2])?i:b,-1);
  const gauge=(id,x,p,n,tone)=>{ const [lo,hi]=span(p,n), K=190; return [{id:id+"a",x,y:-45,z:0,w:92,d:90,h:lo*K,tone,grow:1},{id:id+"b",x,y:-45,z:lo*K,w:92,d:90,h:Math.max(2,(hi-lo)*K),tone:"sun",grow:1}]; };
  return {id:"eval",title:"잘하는지 재는 법",sub:"느낌 대신 시험지로 재고, 차이가 진짜인지 확인해요.",legend:CALC,
    init:()=>({step:0,tries:[],last:[],how:0,n:50,b:84,n2:0,min:85}), enter:S=>{ S.tries=[]; S.last=[]; },
    changed:(S,k)=>{ if(k==="n2"&&!S.n2) S.b=Math.min(94,S.b-S.b%2); }, // 50문제면 한 문제가 2%p
    acts:{draw3:S=>{ S.last=(R=>[0,1,2].map(()=>R()<.7?1:0))(rng(S.draws=(S.draws||0)+1)); S.tries.push(sum(S.last)); }},
    goals:[["몇 번 써 본 느낌의 함정",0],["시험지에 넣을 문제",1],["채점하는 방법",2],["문제 수와 오차",3],["바꾸기 전후 비교",4]],
    hud:S=>{ const s=S.step; if(s===0) return [["진짜 실력","70%",0],["이번 결과",S.last.length?sum(S.last)+" / 3":"–",1],["해 본 횟수",S.tries.length+"번",0]]; if(s===1) return [["문제",sum(KIND.map(k=>k[1]))+"개",1]]; if(s===2) return [["맞음으로 본 답",ANS.filter(HOW[S.how][1]).length+" / 4",1]]; if(s===3) return [["점수","80%",0],["있을 만한 범위",span(.8,S.n).map(pp).join("~")+"%",1]]; if(s===4){ const d=diff(S); return [["차이",(d.d>=0?"+":"")+pp(d.d)+"%p",0],["오차","±"+pp(d.e)+"%p",0],["판단",d.real?"운으로 보기 어려움":"아직 모름",1]]; } const i=pickM(S); return [["고른 모델",i<0?"없음":MOD[i][0],1],["비용",i<0?"–":MOD[i][2]+"배",0]]; },
    steps:[
      {n:"세 번의 함정",k:"직접 해보기",h:"세 번 써 보고 정하면 안 돼요",legend:"70% 확률로 맞히는 모델을 실제로 뽑아 봐요.",
       b:`<p>진짜 실력이 <b>70%</b>인 모델이에요. 세 문제만 풀게 하면 운에 따라 완벽해 보이기도, 엉망으로 보이기도 해요.</p>`,
       c:S=>ctl(act("draw3","세 문제 풀게 하기"))+`<p>${S.last.length?(sum(S.last)===3?"세 개 다 맞혔어요. 완벽한 모델일까요?":sum(S.last)<2?"형편없어 보이지만 같은 모델이에요.":"이번에는 두 개 맞혔어요."):"여러 번 눌러서 결과가 얼마나 들쭉날쭉한지 보세요."} ${S.tries.length>4?`지금까지 3개 다 맞힌 적이 ${S.tries.filter(x=>x===3).length}번, 1개 이하가 ${S.tries.filter(x=>x<2).length}번이에요.`:""}</p>`,
       scene:S=>{ const B=[0,1,2].map(i=>bx("qz"+i,(i-1)*110,-90,S.last.length?(S.last[i]?"맞음":"틀림"):"문제",{w:84,d:66,tone:S.last.length?(S.last[i]?"acc":"bad"):""})), N=[0,1,2,3].map(k=>S.tries.filter(x=>x===k).length), u=Math.min(9,120/Math.max(1,...N)), H=N.map((n,k)=>({id:"hs"+k,x:(k-1.5)*100-34,y:60,z:0,w:68,d:60,h:5+n*u,top:String(k),ts:22,tone:S.last.length&&sum(S.last)===k?"sun":""})); return {B:[...B,...H],V:[[150,60,60]],L:[{id:"hh",x:200,y:90,z:0,dy:6,text:"맞힌 개수별 횟수",tone:"mute"}]}; }},
      {n:"시험지",k:"개념",h:"실제로 들어올 질문을 모아요",legend:EXAMPLE,
       b:`<p>쉬운 질문만 넣으면 늘 만점이 나와요. <b>어려운 질문</b>, 답하면 안 되는 <b>엉뚱한 질문</b>, 그리고 <b>예전에 틀렸던 질문</b>도 넣어요.</p><p>서비스를 하다 새로 틀린 것을 찾으면 시험지에 더해요. 같은 실수가 돌아왔는지 바로 알 수 있어요.</p>`,
       scene:()=>{ const B=[], L=[]; KIND.forEach(([t,n],i)=>{ for(let k=0;k<n;k++) B.push({id:`kd${i}_${k}`,x:(i-1.5)*120-44,y:-35,z:k*20,w:88,d:70,h:17,tone:["","acc","dark","sun"][i],delay:i*80+k*40}); L.push(above(B.at(-1),`${t} ${n}`,{tone:i===3?"sun":"mute"})); }); return {B,L}; }},
      {n:"채점",k:"직접 해보기",h:"무엇을 맞다고 볼까요?",legend:"앞의 두 방법은 화면에서 실제로 채점해요.",
       b:`<p>‘1기압에서 물은 몇 도에 끓어?’의 정답은 <b>${GOLD}</b>예요. 네 가지 답을 채점해 봐요.</p>`,
       c:S=>ctl(picks("채점 방법","how",HOW.map(h=>h[0]),S.how))+`<p>${["글자까지 똑같아야 해서 맞는 답도 틀렸다고 해요. 고르기 문제나 숫자만 받을 때 좋아요.","말끝은 봐주지만 ‘섭씨 백 도’는 놓쳤어요. ‘100도는 아니에요’도 맞다고 할 수 있어요.","뜻을 보고 채점해요. 긴 글에 좋지만 <b>채점하는 모델도 틀려요.</b> 사람이 채점한 것과 맞는지 가끔 확인해요."][S.how]}</p>`,
       scene:S=>{ const r=row(ANS.map(a=>({t:a,tone:HOW[S.how][1](a)?"acc":"bad"})),{gap:34}); return {B:r,L:r.map(b=>above(b,b.tone==="acc"?"맞음":"틀림",{tone:b.tone==="acc"?"":"bad"}))}; }},
      {n:"문제 수",k:"직접 해보기",h:"많이 풀수록 점수를 믿을 수 있어요",legend:"이런 시험을 100번 하면 95번쯤은 진짜 실력이 들어가는 범위예요.",
       b:`<p>시험에서 80%가 나왔어요. 노란 부분은 <b>진짜 실력이 있을 만한 범위</b>예요. 문제 수를 늘려 보세요.</p>`,
       c:S=>ctl(range("문제 수","n",S.n,10,1000,10,num(S.n)+"개","10","1,000"))+`<p>진짜 실력은 <b>${span(.8,S.n).map(pp).join("~")}%</b> 사이일 거예요. 범위를 절반으로 좁히려면 문제가 <b>네 배쯤</b> 필요해요.</p>`,
       scene:S=>{ const a=gauge("g0",-150,.8,10,""), b=gauge("g1",30,.8,S.n,"acc"); return {B:[...a,...b],L:[above(a[1],"10문제",{tone:"mute"}),above(b[1],`${num(S.n)}문제`)]}; }},
      {n:"전후 비교",k:"직접 해보기",h:"점수가 올랐다고 좋아진 걸까요?",legend:"두 버전이 서로 다른 문제를 따로 풀었다고 놓고 95% 범위를 계산했어요.",
       b:`<p>지금 버전은 80%예요. 새 버전이 더 높게 나와도, 차이가 오차보다 작으면 <b>운일 수 있어요.</b></p>`,
       c:S=>{ const d=diff(S); return ctl(range("새 버전 점수","b",S.b,70,S.n2?95:94,S.n2?1:2,S.b+"%","70%",S.n2?"95%":"94%")+picks("문제 수","n2",NS.map(n=>num(n)+"개"),S.n2))+`<p>차이 ${pp(d.d)}%p, 오차 ±${pp(d.e)}%p. <b>${d.real?(d.d>0?"오차보다 커요. 좋아졌다고 볼 만해요.":"오차보다 크게 나빠졌어요. 바꾸지 마세요."):"오차 안이에요. 문제를 더 풀어 봐야 해요."}</b></p>`; },
       r:`같은 시험지로 비교할 때는 어느 문제가 맞음에서 틀림으로, 틀림에서 맞음으로 바뀌었는지 세면 더 정확해요.`,
       scene:S=>{ const n=NS[S.n2], a=gauge("v0",-150,.8,n,""), b=gauge("v1",30,S.b/100,n,diff(S).real?(diff(S).d>0?"acc":"bad"):""); return {B:[...a,...b],L:[above(a[1],"지금 80%",{tone:"mute"}),above(b[1],`새 버전 ${S.b}%`)]}; }},
      {n:"한눈에 고르기",k:"직접 해보기",h:"점수만 보지 말고 비용도 봐요",legend:EXAMPLE,
       b:`<p>막대 높이가 비용이에요. 꼭 필요한 점수를 먼저 정하고, 그 점수 이상인 것 중 <b>가장 싼 것</b>을 골라요.</p>`,
       c:S=>ctl(range("필요한 점수","min",S.min,70,98,1,S.min+"%","너그럽게","엄격하게"))+`<p>${pickM(S)<0?"기준에 닿는 모델이 없어요. 기준을 낮추거나 부탁하는 말과 자료를 고쳐요.":`<b>${MOD[pickM(S)][0]}</b>이면 충분해요. ${pickM(S)?"더 큰 모델에 돈을 더 쓸 까닭이 없어요.":"이만큼 엄격하면 비싸도 큰 모델이 필요해요."}`}</p>`,
       scene:S=>{ const c=pickM(S), B=MOD.map((m,i)=>bx("md"+i,(i-1)*160,0,m[0],{w:118,d:86,h:34+m[2]*9,tone:i===c?"acc":m[1]<S.min?"ghost":""})); return {B,L:B.map((b,i)=>above(b,`${MOD[i][1]}점`,{tone:i===c?"":"mute"}))}; }}
    ]};
})();

/* ═════════ 6. 빠르고 싸게 돌리기 ═════════ */
const L6=(()=>{
  const RD=4000, WR=50, ttft=S=>S.p/RD, gen=S=>(S.o-1)/WR, P0=4;
  const calc=S=>S.kv?P0+S.n-1:sum(Array.from({length:S.n},(_,i)=>P0+i));
  const REQ=[2,5,3,6,2,4], LANE=3;
  const plan=cont=>{ const free=Array(LANE).fill(0), out=[]; REQ.forEach((n,i)=>{ if(!cont&&i%LANE===0&&i) free.fill(Math.max(...free)); const l=cont?free.indexOf(Math.min(...free)):i%LANE; out.push({i,l,s:free[l],n}); free[l]+=n; }); return {out,end:Math.max(...free)}; };
  const BITS=[16,8,4], gb=S=>S.b*BITS[S.q]/8, V0=.7312, rnd=b=>b===16?Math.round(V0*2048)/2048:Math.round(V0*(2**(b-1)-1))/(2**(b-1)-1);
  const ORD=[[["지시",1000],["도구 설명",1500],["예시",600],["날짜",50],["질문",150]],[["날짜",50],["지시",1000],["도구 설명",1500],["예시",600],["질문",150]]], CHG=["날짜","질문"], hitC=S=>{ const i=ORD[S.ord].findIndex(p=>CHG.includes(p[0])); return i; }, saved=S=>sum(ORD[S.ord].slice(0,hitC(S)).map(p=>p[1]));
  const cost=S=>S.rt?(S.ez*1+(10-S.ez)*10)/10+.2:10;
  return {id:"serve",title:"빠르고 싸게 돌리기",sub:"답이 나오는 시간과 비용이 어디서 생기고 어떻게 줄이는지 봐요.",legend:CALC,
    init:()=>({step:0,p:2000,o:150,n:4,kv:0,ct:0,b:8,q:0,ord:1,ez:6,rt:0}), acts:{},
    goals:[["읽는 시간과 쓰는 시간",0],["같은 계산 되풀이하지 않기",1],["함께 처리하기",2],["숫자를 짧게 줄이기",3],["앞부분 다시 쓰기와 나눠 맡기기",5]],
    hud:S=>{ const s=S.step; return s===0?[["첫 글자까지",ttft(S).toFixed(2)+"초",1],["다 나올 때까지",(ttft(S)+gen(S)).toFixed(1)+"초",1]]:s===1?[["K·V를 만든 칸",calc(S)+"칸",1]]:s===2?[["끝난 시간",plan(S.ct).end+"박자",1],["빈 자리",plan(S.ct).end*LANE-sum(REQ)+"칸",1]]:s===3?[["모델 크기",num(gb(S),1)+"GB",1],[`0.7312를 적으면`,rnd(BITS[S.q]).toFixed(4),1]]:s===4?[["다시 쓴 앞부분",num(saved(S))+"토큰",1],["새로 읽은 양",num(3300-saved(S))+"토큰",1]]:[["질문 하나의 비용",cost(S).toFixed(1),1],["모두 큰 모델이면","10.0",0]]; },
    steps:[
      {n:"두 가지 시간",k:"직접 해보기",h:"먼저 다 읽고, 한 토큰씩 써요",legend:"1초에 4,000토큰을 읽고 50토큰을 쓴다고 놓았어요. 첫 토큰은 다 읽자마자 나와요.",
       b:`<p>질문은 한꺼번에 읽지만 답은 <b>한 토큰씩</b> 써야 해요. 사람은 첫 글자가 나올 때까지를 가장 길게 느껴요.</p>`,
       c:S=>ctl(range("읽을 글","p",S.p,200,8000,200,num(S.p)+"토큰","짧은 질문","긴 자료")+range("쓸 답","o",S.o,20,400,10,S.o+"토큰","짧게","길게"))+`<p>${gen(S)>ttft(S)*3?"시간이 대부분 <b>쓰는 데</b> 들어요. 답을 짧게 하면 바로 빨라져요.":"읽는 시간도 꽤 커요. 꼭 필요한 자료만 넣어 보세요."}</p>`,
       scene:S=>{ const K=46, x0=-230, a={id:"rd",x:x0,y:-40,z:0,w:Math.max(5,ttft(S)*K),d:80,h:46,tone:"acc"}, b={id:"wr",x:x0+a.w+3,y:-40,z:0,w:gen(S)*K,d:80,h:28,tone:"sun"}; return {B:[a,b],V:[[x0+10*K,40,0],[x0,-40,46]],L:[above(a,`읽기 ${ttft(S).toFixed(2)}초`),{id:"wl",x:b.x+b.w,y:40,z:0,dy:30,text:`쓰기 ${gen(S).toFixed(1)}초`,tone:"sun"}]}; }},
      {n:"KV 캐시",k:"직접 해보기",h:"읽은 것은 적어 두고 다시 써요",
       b:`<p>한 줄이 토큰 하나를 쓸 때예요. 어텐션의 <b>K와 V를 저장</b>해 두면 새 칸 것만 만들면 돼요. 새 칸이 앞 칸들을 살펴보는 계산은 그대로 해요.</p>`,
       c:S=>ctl(picks("저장","kv",["안 하기","하기"],S.kv)+GAP+range("쓴 토큰","n",S.n,1,6,1,S.n+"개","1","6"))+`<p>색칠한 칸을 세면 <b>${calc(S)}칸</b>이에요. ${S.kv?"토큰 하나에 한 칸씩만 늘어요.":"길어질수록 점점 더 많이 되풀이해요."}</p>`,
       r:`저장한 K와 V도 메모리를 차지해요. 글이 길고 사용자가 많으면 이 메모리가 모자라기 쉬워요.`,
       scene:S=>{ const B=[]; for(let i=0;i<S.n;i++) for(let j=0;j<P0+i;j++){ const c=!S.kv||i===0||j===P0+i-1; B.push({id:`kv${i}_${j}`,x:-200+j*46,y:-140+i*46,z:0,w:40,d:40,h:c?22:4,tone:c?(j>=P0?"sun":"acc"):"dark",delay:i*50}); } return {B,V:[[-200+9*46,-140,22],[-200,-140+6*46,0]],L:[{id:"pr",x:-200,y:-120,z:20,dy:-26,text:"질문 4칸",tone:"mute"}]}; }},
      {n:"묶어 처리하기",k:"직접 해보기",h:"자리가 비면 바로 다음 손님",
       b:`<p>한 번에 세 개씩 처리할 수 있어요. 질문마다 답의 길이가 달라서(2, 5, 3, 6, 2, 4박자) <b>먼저 끝난 자리</b>가 비어요.</p>`,
       c:S=>ctl(picks("묶는 방법","ct",["다 끝나면 다음 묶음","빈자리에 바로 넣기"],S.ct))+`<p>${S.ct?"빈 자리에 곧바로 넣어 <b>11박자가 9박자</b>로 줄었어요.":"짧은 답이 끝나도 가장 긴 답을 기다려요. 빈 자리가 많죠?"}</p>`,
       scene:S=>{ const K=44, {out,end}=plan(S.ct), x0=-242, B=out.map(o=>({id:"rq"+o.i,x:x0+o.s*K,y:-125+o.l*94,z:0,w:o.n*K-4,d:56,h:32,face:String(o.i+1),tone:o.i<3?"":"sun"})), e=x0+end*K; return {B,W:[{p:[[e,-140,2],[e,135,2]],tone:"acc"}],V:[[x0+11*K,-110,30]],L:[{id:"end",x:e,y:135,z:0,dy:20,text:`${end}박자에 끝`}]}; }},
      {n:"숫자 줄이기",k:"직접 해보기",h:"숫자를 듬성듬성한 눈금에 맞춰요",legend:"8비트와 4비트는 −1부터 1까지를 같은 간격으로 나눠 계산했어요.",
       b:`<p>모델은 숫자 덩어리예요. 숫자 하나를 <b>짧게 적으면</b> 크기가 그대로 줄어요. 대신 적을 수 있는 눈금이 듬성듬성해져서 조금 어긋나요. 이것을 양자화라고 해요. 8비트까지는 대개 티가 잘 안 나요.</p>`,
       c:S=>ctl(picks("숫자 하나의 길이","q",BITS.map(b=>b+"비트"),S.q)+GAP+range("모델 크기","b",S.b,1,70,1,S.b*10+"억 개","10억","700억"))+`<p>${num(S.b*10)}억 × ${BITS[S.q]}비트 ÷ 8 = <b>${num(gb(S),1)}GB</b>. ${gb(S)<=24?"24GB 메모리에 담겨요. 실제로 돌리려면 자리가 조금 더 필요해요.":"24GB 메모리에는 안 들어가요."}</p>`,
       scene:S=>{ const a={id:"gpu",x:-140,y:-50,z:0,w:100,d:100,h:24*1.4,tone:"dark"}, b={id:"mdl",x:40,y:-50,z:0,w:100,d:100,h:gb(S)*1.4,tone:gb(S)<=24?"acc":"bad",grow:1}; return {B:[a,b],L:[above(a,"메모리 24GB",{tone:"mute"}),above(b,`모델 ${num(gb(S),1)}GB`)]}; }},
      {n:"앞부분 다시 쓰기",k:"직접 해보기",h:"늘 같은 글을 맨 앞에 둬요",legend:"토큰 수는 예시이고, 앞에서부터 같은 만큼을 실제로 세요.",
       b:`<p>질문마다 같은 지시와 도구 설명을 넣는다면, 읽어 둔 결과를 다시 쓸 수 있어요. 단, <b>맨 앞부터 똑같은 데까지만</b> 돼요.</p>`,
       c:S=>ctl(picks("놓는 순서","ord",["바뀌는 것을 뒤에","날짜를 맨 앞에"],S.ord))+`<p>${S.ord?"첫 칸인 날짜가 매일 바뀌어서 그 뒤는 같아도 <b>전부 다시</b> 읽어요.":`앞의 ${num(saved(S))}토큰을 다시 써요. 빨라지고 싸져요.`}</p>`,
       scene:S=>{ const k=hitC(S), r=row(ORD[S.ord].map((p,i)=>({t:p[0],tone:i<k?"dark":"sun"})),{gap:10}); r.forEach((b,i)=>{ b.id="pc_"+ORD[S.ord][i][0]; b.h=i<k?30:46; }); return {B:r,L:[k?{id:"keep",x:r[0].x+60,y:0,z:30,dy:-30,text:"다시 쓰기",tone:"mute"}:null,{id:"read",x:r[k].x+r[k].w/2,y:0,z:46,dy:-30,text:"여기부터 새로 읽기",tone:"sun"}].filter(Boolean)}; }},
      {n:"나눠 맡기기",k:"직접 해보기",h:"쉬운 질문은 작은 모델에게",legend:"비용은 작은 모델 1, 큰 모델 10, 고르는 일 0.2로 놓은 예시예요.",
       b:`<p>질문 10개가 왔어요. 모두 큰 모델에 보내면 편하지만 비싸요. <b>쉬운 질문만 골라</b> 작은 모델에 보내 봐요.</p>`,
       c:S=>ctl(picks("보내는 방법","rt",["모두 큰 모델","나눠서"],S.rt)+GAP+range("쉬운 질문","ez",S.ez,0,10,1,S.ez+"개","모두 어려움","모두 쉬움"))+`<p>${S.rt?`하나에 평균 <b>${cost(S).toFixed(1)}</b>이 들어요. ${cost(S)>10?"나눌 쉬운 질문이 없으면 고르는 비용만 더 들어요.":`${Math.round((1-cost(S)/10)*100)}% 아꼈어요.`}`:"쉬운 질문에도 똑같이 10이 들어요."}</p><p>잘못 보내면 답이 나빠지니 시험지로 꼭 확인해요.</p>`,
       scene:S=>{ const a=bx("sm",-110,0,"작은 모델",{w:126,d:96,h:44,tone:"acc"}), b=bx("bg",110,0,"큰 모델",{w:126,d:96,h:80,tone:"dark"}), B=[a,b]; let i1=0,i2=0; for(let i=0;i<10;i++){ const e=i<S.ez, s=e&&S.rt, h=s?a:b, k=s?i1++:i2++; B.push({id:"qq"+i,x:h.x+10+(k%2)*54,y:h.y+20,z:h.h+Math.floor(k/2)*20,w:50,d:56,h:17,tone:e?"":"sun"}); } return {B,V:[[0,0,190]],L:[low(a,"비용 1","mute"),low(b,"비용 10","mute")]}; }}
    ]};
})();

startApp("llmapp",[L1,L2,L3,L4,L5,L6]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
