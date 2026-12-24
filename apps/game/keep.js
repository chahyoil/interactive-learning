/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";
(()=>{
const CALC="점수는 정해 둔 규칙으로 실제 계산한 값이에요.";
const more=t=>`<div class="real"><b>더 알아보기</b>${t}</div>`;
const sg=v=>(v>0?"+":v<0?"−":"")+Math.abs(v), f1=v=>(v<-.049?"−":"")+Math.abs(v).toFixed(1);
const under=(b,text,o={})=>({id:"u_"+b.id,x:b.x+b.w/2,y:b.y+b.d,z:0,dy:22,text,...o});
// 도우면 나는 2 손해, 상대는 5 이득
const COST=2, GAIN=5, pay=(me,you,c=COST,fine=0)=>(you?GAIN:0)-(me?c:fine), ACT=["모른 척","돕기"];

/* 전략: 상태마다 도울 확률(act)과, 상대가 한 일을 보고 옮겨 갈 다음 상태(next → [[상태,확률]]) */
const ST={
  늘돕기:{act:[1],next:()=>[[0,1]],rule:"무슨 일이 있어도 도와요.",tone:""},
  늘외면:{act:[0],next:()=>[[0,1]],rule:"한 번도 돕지 않아요.",tone:"dark"},
  되갚기:{act:[1,0],next:(s,o)=>[[o?0:1,1]],rule:"처음엔 돕고, 그다음부터는 상대가 방금 한 대로 똑같이 해요.",tone:"acc"},
  한번삐침:{act:[1,0],next:(s,o)=>[[s===1||!o?1:0,1]],rule:"돕다가 한 번이라도 외면당하면 다시는 돕지 않아요.",tone:"bad"},
  두번참기:{act:[1,1,0],next:(s,o)=>[[o?0:Math.min(2,s+1),1]],rule:"한 번은 봐줘요. 잇달아 두 번 외면당하면 그때 외면해요.",tone:"sun"}
}, NM=Object.keys(ST);
const generous=g=>({act:[1,0],next:(s,o)=>o?[[0,1]]:[[0,g],[1,1-g]]});
// 실수 확률 e일 때 n번 만난 점수의 기댓값(정확한 계산). 실수하면 하려던 것과 반대로 돼요.
function expect(A,B,n,e=0){
  let d=new Map([["0,0",1]]), sa=0, sb=0;
  for(let i=0;i<n;i++){ const nx=new Map(); for(const [k,p] of d){ const [x,y]=k.split(",").map(Number), pa=A.act[x]*(1-e)+(1-A.act[x])*e, pb=B.act[y]*(1-e)+(1-B.act[y])*e;
    for(const a of [0,1]) for(const b of [0,1]){ const q=p*(a?pa:1-pa)*(b?pb:1-pb); if(!q) continue; sa+=q*pay(a,b); sb+=q*pay(b,a); for(const [u,r] of A.next(x,b)) for(const [v,s] of B.next(y,a)) if(r*s) nx.set(u+","+v,(nx.get(u+","+v)||0)+q*r*s); } } d=nx; }
  return [sa,sb];
}
// 한 판을 그대로 따라가기. slip=[몇 번째, 누구]는 그때 실수한다는 뜻
function match(A,B,n,slip){ let x=0,y=0; return Array.from({length:n},(_,i)=>{ let a=A.act[x], b=B.act[y]; const ea=!!slip&&slip[0]===i&&slip[1]===0, eb=!!slip&&slip[0]===i&&slip[1]===1; if(ea) a=1-a; if(eb) b=1-b; x=A.next(x,b)[0][0]; y=B.next(y,a)[0][0]; return {a,b,ea,eb}; }); }
const sum=(t,k)=>t.reduce((s,r)=>s+(k?pay(r.b,r.a):pay(r.a,r.b)),0);
function board(t,n,names,{p=54}={}){
  const x0=-n*p/2+30, B=[], L=[{id:"na",x:x0-58,y:-52,z:0,dy:0,text:names[0],tone:"sun"},{id:"nb",x:x0-58,y:28,z:0,dy:0,text:names[1]}];
  for(let i=0;i<n;i++){ const r=t[i]; for(const [k,y] of [["a",-74],["b",6]]) B.push({id:k+i,x:x0+i*p,y,z:0,w:p-8,d:46,h:r?(r[k]?20:8):4,top:r?(r[k]?"○":"×"):"",ts:22,tone:r?(r["e"+k]?"bad":r[k]?"acc":"dark"):"ghost",delay:i*35}); B.push({id:"no"+i,x:x0+i*p,y:66,z:0,w:p-8,d:34,h:4,top:String(i+1),ts:17,delay:i*35}); }
  return {B,L};
}
const KEY="○ 높은 칸은 돕기, × 검은 칸은 모른 척이에요.";
const column=(list,{sp=112,k=1,x0=-(list.length-1)*sp/2-39}={})=>{ const B=list.map(([id,t,v,tone],i)=>({id:"v_"+id,x:x0+i*sp,y:-32,z:0,w:78,d:64,h:6+Math.abs(v)*k,tone:v<-.049?"bad":tone,grow:1,delay:i*60})); return {B,L:B.map((b,i)=>under(b,list[i][1],{tone:list[i][4]?"sun":""}))}; };

/* ═════════ 1. 한 번만 만난다면 ═════════ */
const L1=(()=>{
  const cell=(me,you)=>({x:-135+(1-you)*140,y:-135+(1-me)*140});
  function grid(S,{c=COST,fine=0,on=()=>"",W}={}){
    const B=[], L=[]; for(const me of [1,0]) for(const you of [1,0]){ const {x,y}=cell(me,you), a=pay(me,you,c,fine), b=pay(you,me,c,fine), t=on(me,you); B.push({id:`g${me}${you}`,x,y,z:0,w:128,d:128,h:10,tone:t}); L.push({id:`p${me}${you}`,x:x+64,y:y+64,z:10,dy:0,text:`나 ${sg(a)} · 이웃 ${sg(b)}`,tone:t==="acc"||t==="sun"?"sun":""}); }
    for(const v of [1,0]) B.push({id:"cy"+v,x:cell(1,v).x,y:151,z:0,w:128,d:44,h:8,top:"이웃 "+ACT[v],ts:18},{id:"cm"+v,x:151,y:cell(v,1).y,z:0,w:112,d:128,h:8,top:"나 "+ACT[v],ts:18});
    return {B,L,W:W||[]};
  }
  const face=(S)=>[{id:"me",x:-190,y:-45,z:0,w:90,d:90,h:74,...CYL,face:"나",fs:24,tone:"sun"},{id:"you",x:100,y:-45,z:0,w:90,d:90,h:74,...CYL,face:"이웃",fs:22}];
  const better=S=>S.fine>S.c?1:S.fine<S.c?0:-1;
  return {id:"once",title:"한 번만 만난다면",sub:"서로 도우면 모두 좋은데도 돕지 않게 되는 까닭을 알아봐요.",legend:CALC,
    init:()=>({step:0,me:1,you:1,if:1,c:2,fine:0}), enter:S=>{ S.me=1; S.you=1; S.if=1; S.c=2; S.fine=0; }, acts:{},
    goals:[["서로 걸린 선택",0],["점수표 읽기",2],["늘 더 나은 선택이 있다는 것",3],["모두에게 나쁜 결말",4],["규칙을 바꾸면 달라지는 것",5]],
    hud:S=>{ const s=S.step; if(s===1) return [["내 점수",sg(pay(S.me,S.you)),1],["이웃 점수",sg(pay(S.you,S.me)),1]]; if(s===3) return [["이웃",ACT[S.if],1],["모른 척이 더 얻는 점수","+2",0]]; if(s===5) return [["나에게 나은 선택",["모른 척","돕기","둘 다 같음"][better(S)<0?2:better(S)],1]]; return [["도울 때 드는 힘","−2",s===0],["도움받는 이득","+5",s===0]]; },
    steps:[
      {n:"두 농부",k:"개념",h:"내일 수확, 도와줄까요?",
       b:`<p>이웃한 두 농부가 같은 날 수확해요. 내가 가서 도우면 <b>나는 2점만큼 힘들고, 이웃은 5점만큼 이득</b>이에요. 이웃이 나를 도울 때도 똑같아요.</p><p>서로 의논할 수 없고, 올해가 지나면 다시 만날 일도 없어요. 돕기와 모른 척하기 중에 무엇을 고를까요?</p>`,
       scene:S=>({B:face(S),W:[{p:[[-92,-18,2],[58,-18,2]],tone:"acc",arrow:1},{p:[[92,18,2],[-92,18,2]],tone:"acc",arrow:1}],L:[{id:"t1",x:0,y:-18,z:2,dy:-34,text:"도우면 이웃 +5",tone:"sun"},{id:"t2",x:0,y:18,z:2,dy:40,text:"도와주면 나 +5"}]})},
      {n:"골라 보기",k:"직접 해보기",h:"네 가지 결말이 있어요",
       b:`<p>두 사람의 선택을 바꿔 보세요. 막대는 각자 얻는 점수이고, <b>빨간 막대는 손해</b>예요.</p>`,
       c:S=>ctl(picks("나는","me",ACT,S.me)+`<div style="height:10px"></div>`+picks("이웃은","you",ACT,S.you))+`<p>${S.me&&S.you?"서로 도와서 둘 다 3점씩 얻었어요. 5 − 2 = 3이에요.":S.me?"나만 힘들고 아무것도 못 받았어요.":S.you?"힘 하나 안 들이고 도움만 받았어요.":"아무 일도 없었어요. 둘 다 0점이에요."}</p>`,
       scene:S=>{ const a=pay(S.me,S.you), b=pay(S.you,S.me), B=[["ba",a,-130,"sun"],["bb",b,40,"acc"]].map(([id,v,x,t])=>({id,x,y:-45,z:0,w:96,d:90,h:8+Math.abs(v)*26,tone:v<0?"bad":v?t:"",grow:1})); return {B,L:[under(B[0],`나 ${sg(a)}`,{tone:"sun"}),under(B[1],`이웃 ${sg(b)}`)],V:[[-130,-45,138],[136,45,0]]}; }},
      {n:"점수표",k:"원리",h:"표 하나에 모두 담아요",
       b:`<p>네 결말을 표로 모았어요. 이런 표를 <b>보수표</b>라고 해요. 게임이론에서는 이렇게 <b>서로의 선택이 얽힌 상황</b>을 게임이라고 불러요.</p><p>두 사람 점수를 더하면 서로 도울 때가 6점으로 가장 커요.</p>`,
       scene:S=>grid(S,{on:(m,y)=>m&&y?"acc":""})},
      {n:"나라면",k:"직접 해보기",h:"이웃이 무엇을 하든 비교해 봐요",
       b:`<p>이웃의 선택을 하나로 정해 두고, 내 두 선택만 비교해요.</p>`,
       c:S=>ctl(picks("이웃이 이렇게 한다면?","if",ACT,S.if))+table(["내 선택","내 점수"],[["돕기",sg(pay(1,S.if))],["모른 척",`<b>${sg(pay(0,S.if))}</b>`]])+`<p>${S.if?"도와주는 이웃을 모른 척하면 2점 더 얻어요.":"안 돕는 이웃이라면 나도 안 돕는 게 2점 나아요."} 이웃이 무엇을 하든 <b>모른 척이 더 나아요.</b></p>`,
       scene:S=>grid(S,{on:(m,y)=>y===S.if?(m?"":"sun"):"dark"})},
      {n:"아쉬운 결말",k:"개념",h:"둘 다 똑똑하게 골랐는데…",
       b:`<p>이웃도 똑같이 생각해요. 화살표는 점수를 더 얻으려고 옮겨 가는 방향이에요. 모두 <b>‘둘 다 모른 척’</b>으로 모여요.</p><p>혼자서는 여기서 벗어날 이유가 없어요. 이런 자리를 <b>내시 균형</b>이라고 해요. 서로 도우면 3점씩 얻는데, 0점에 멈춰 버려요.</p>`+more(`이 상황은 ‘죄수의 딜레마’라는 이름으로 알려져 있어요. 군비 경쟁이나 환경 문제를 설명할 때도 자주 나와요.`),
       scene:S=>grid(S,{on:(m,y)=>!m&&!y?"sun":"",W:[{p:[[-112,-30,14],[-112,48,14]],tone:"acc",arrow:1,over:1},{p:[[-30,-112,14],[48,-112,14]],tone:"acc",arrow:1,over:1},{p:[[110,-30,14],[110,48,14]],tone:"acc",arrow:1,over:1},{p:[[-30,110,14],[48,110,14]],tone:"acc",arrow:1,over:1}]})},
      {n:"규칙 바꾸기",k:"직접 해보기",h:"규칙이 바뀌면 선택도 바뀌어요",
       b:`<p>마을에서 <b>모른 척하면 벌금</b>을 물리기로 했어요. 돕는 데 드는 힘도 바꿔 보세요.</p>`,
       c:S=>ctl(range("모른 척할 때 벌금","fine",S.fine,0,4,1,S.fine+"점","없음","많이")+range("도울 때 드는 힘","c",S.c,1,4,1,S.c+"점","쉬움","힘듦"))+`<p>${better(S)===1?"이제 무엇을 생각해도 <b>돕는 게 이득</b>이에요. 착해진 게 아니라 규칙이 달라진 거예요.":better(S)===0?"벌금이 드는 힘보다 작으면 여전히 모른 척이 나아요.":"딱 같아졌어요. 어느 쪽이든 점수가 같아요."}</p>`,
       scene:S=>grid(S,{c:S.c,fine:S.fine,on:(m,y)=>better(S)<0?"":m===better(S)&&y===better(S)?"sun":""})}
    ]};
})();

/* ═════════ 2. 계속 만난다면 ═════════ */
const total=(n,e=0)=>NM.map(a=>NM.reduce((s,b)=>s+expect(ST[a],ST[b],n,e)[0],0));
const L2=(()=>{
  const ROUNDS=8, N=10, SCRIPT=[1,0,1,0,0,1,1,1];
  const opp=S=>{ const t=[]; S.log.forEach((a,i)=>t.push({a,b:i===0?1:S.log[i-1]})); return t; };
  const demo=S=>{ const A=ST[NM[S.s]]; let x=0; return SCRIPT.map(b=>{ const a=A.act[x]; x=A.next(x,b)[0][0]; return {a,b}; }); };
  const duel=S=>match(ST[NM[S.p]],ST[NM[S.q]],N);
  const rank=n=>{ const t=total(n), m=Math.max(...t); return {t,best:NM.filter((_,i)=>t[i]===m)}; };
  const league=n=>{ const {t,best}=rank(n), k=120/Math.max(...t); return column(NM.map((s,i)=>[s,`${s} ${t[i]}`,t[i],best.includes(s)?"acc":"",best.includes(s)]),{k}); };
  return {id:"repeat",title:"계속 만난다면",sub:"내일도 만날 사이라면 오늘의 선택이 달라져요.",legend:CALC,
    init:()=>({step:0,log:[],s:2,p:2,q:1,n:1}), enter:S=>{ S.log=[]; S.s=2; S.p=2; S.q=1; S.n=1; },
    acts:{help:S=>{ if(S.log.length<ROUNDS) S.log.push(1); },skip:S=>{ if(S.log.length<ROUNDS) S.log.push(0); },again:S=>{ S.log=[]; }},
    goals:[["오늘의 선택이 내일로 이어지는 것",0],["상대의 규칙 알아내기",1],["전략 다섯 가지",2],["지지 않는 것과 많이 얻는 것",4],["만남 횟수가 중요한 이유",5]],
    hud:S=>{ const s=S.step; if(s===1){ const t=opp(S); return [["내 점수",sg(sum(t,0)),1],["상대 점수",sg(sum(t,1)),0],["남은 해",ROUNDS-t.length+"번",0]]; } if(s===3){ const t=duel(S); return [[NM[S.p],sg(sum(t,0)),1],["상대 "+NM[S.q],sg(sum(t,1)),0]]; } if(s>3){ const r=rank(s===4?N:S.n); return [["만난 횟수",(s===4?N:S.n)+"번",s===5],["1등",r.best.join(", "),1]]; } if(s===2) return [["고른 전략",NM[S.s],1]]; return [["돕기","−2",0],["도움받기","+5",0]]; },
    steps:[
      {n:"내년에도",k:"개념",h:"내년에도 이웃이에요",legend:KEY,
       b:`<p>이번에는 두 농부가 <b>해마다 다시 만나요.</b> 올해 모른 척하면 이웃은 그걸 기억하고 내년에 되갚을 수 있어요.</p><p>이제 ‘돕기’나 ‘모른 척’ 하나가 아니라, <b>지난 일을 보고 어떻게 할지 정하는 규칙</b>이 필요해요. 이걸 전략이라고 해요.</p>`,
       scene:()=>board([{a:1,b:1},{a:1,b:1},{a:0,b:1},{a:1,b:0},{a:1,b:1}],6,["나","이웃"])},
      {n:"겨뤄 보기",k:"직접 해보기",h:"8년 동안 이웃과 지내 봐요",legend:KEY,
       b:`<p>이웃은 정해진 규칙대로 움직여요. 여러 가지로 해 보면서 <b>어떤 규칙인지</b> 알아맞혀 보세요.</p>`,
       c:S=>{ const t=opp(S); return ctl(S.log.length<ROUNDS?act("help","올해는 돕기")+act("skip","올해는 모른 척",1):act("again","다시 8년 지내기"))+`<p>${S.log.length<ROUNDS?(S.log.length?`이웃이 올해 ${t.at(-1).b?"도와줬어요":"모른 척했어요"}.`:"첫해에 무엇을 할까요?"):`이웃은 <b>내가 전해에 한 대로</b> 따라 했어요. 내 점수는 ${sum(t,0)}점이에요. 여덟 번 모두 도우면 24점인데, ${sum(t,0)>24?"마지막 해에만 슬쩍 모른 척하면 더 얻기도 해요.":"더 얻을 방법이 있을까요?"}`}</p>`; },
       scene:S=>board(opp(S),ROUNDS,["나","이웃"])},
      {n:"전략 다섯",k:"직접 해보기",h:"성격이 다른 다섯 전략",legend:KEY,
       b:`<p>아랫줄 이웃은 늘 같은 순서로 움직여요. 윗줄에서 전략마다 어떻게 반응하는지 보세요.</p>`,
       c:S=>ctl(picks("전략 고르기","s",NM,S.s))+`<p><b>${NM[S.s]}</b>: ${ST[NM[S.s]].rule}</p>`,
       scene:S=>board(demo(S),8,[NM[S.s],"이웃"])},
      {n:"일대일",k:"직접 해보기",h:"둘을 골라 붙여 보세요",legend:KEY,
       b:`<p>열 번 만나게 했어요. 점수는 위에 나와요.</p>`,
       c:S=>{ const t=duel(S), a=sum(t,0), b=sum(t,1); return ctl(picks("윗줄","p",NM,S.p)+`<div style="height:10px"></div>`+picks("아랫줄","q",NM,S.q))+`<p>${a===b?(a===30?"서로 계속 도와서 30점씩 얻었어요.":a===0?"아무도 돕지 않아서 0점이에요.":"비겼어요."):a<b?`${NM[S.q]}이 더 얻었어요.`:`${NM[S.p]}이 더 얻었어요.`}${a!==b&&Math.max(a,b)<20?" 그래도 서로 도울 때의 30점보다 훨씬 적어요.":""}</p>`.replace(/기이 더/g,"기가 더"); },
       scene:S=>board(duel(S),N,[NM[S.p],NM[S.q]],{p:50})},
      {n:"모두와 붙기",k:"원리",h:"이긴 적 없는 1등",
       b:`<p>다섯 전략을 자기 자신까지 <b>모두와 열 번씩</b> 만나게 하고 점수를 더했어요.</p><p>‘되갚기’는 한 번도 상대보다 많이 얻은 적이 없어요. 비기거나 조금 져요. 그런데도 <b>총점은 가장 높아요.</b> (한번삐침과 공동 1등) ‘늘외면’은 늘 이기거나 비기지만 꼴찌예요.</p>`+more(`정치학자 로버트 액설로드가 1980년에 발표한 두 번의 컴퓨터 대회에서도, 되갚기와 같은 전략이 우승했어요.`),
       scene:()=>league(N)},
      {n:"몇 번 만날까",k:"직접 해보기",h:"만남이 짧으면 결과가 뒤집혀요",
       b:`<p>만나는 횟수를 바꿔 보세요. 나중에 되갚을 기회가 없으면 어떻게 될까요?</p>`,
       c:S=>ctl(range("만나는 횟수","n",S.n,1,20,1,S.n+"번","한 번","오래"))+`<p>${rank(S.n).best.includes("늘외면")?"금방 헤어질 사이라면 <b>늘외면</b>이 1등이에요.":"오래 볼 사이라면 서로 돕는 전략이 앞서요."}</p>`,
       scene:S=>league(S.n)}
    ]};
})();

/* 세대교체: 평균보다 점수가 높은 전략은 다음 세대에 늘어나요. */
function evolve(share,M,times=1){ let s=[...share]; for(let t=0;t<times;t++){ const f=s.map((_,i)=>s.reduce((a,q,j)=>a+q*M[i][j],0)), g=f.map(v=>Math.max(.05,v+2.2)), m=s.reduce((a,q,i)=>a+q*g[i],0); s=s.map((q,i)=>q*g[i]/m); } return s; }
const matrix=(list,n,e=0)=>list.map(a=>list.map(b=>expect(a,b,n,e)[0]/n));
const heads=(s,N)=>{ const r=s.map(v=>Math.floor(v*N)); s.map((v,i)=>[v*N-r[i],i]).sort((a,b)=>b[0]-a[0]).slice(0,N-r.reduce((a,b)=>a+b,0)).forEach(([,i])=>r[i]++); return r; };

/* ═════════ 3. 살아남는 전략 ═════════ */
const L3=(()=>{
  const KIND=["늘돕기","늘외면","되갚기"], LIST=KIND.map(k=>ST[k]), START=[14/24,6/24,4/24], MEET=[2,4,10], END=80;
  const M=matrix(LIST,10), memo={}, mx=n=>memo[n]||(memo[n]=matrix(LIST,n));
  const fit=s=>s.map((_,i)=>s.reduce((a,q,j)=>a+q*M[i][j],0));
  const duel=S=>{ const n=MEET[S.m], s=evolve([0,1-S.k/24,S.k/24],mx(n),300); return heads(s,24); };
  const village=S=>heads(evolve(START,mx(S.n),END),24);
  function town(c,names=KIND,tones=["","dark","acc"]){
    const who=c.flatMap((n,i)=>Array(n).fill(i)), B=who.map((k,i)=>({id:"h"+i,x:-290+(i%6)*52,y:-104+Math.floor(i/6)*52,z:0,w:36,d:36,h:34,...CYL,tone:tones[k],delay:i*15}));
    const bars=names.map((_,i)=>({id:"cn"+i,x:84+i*104,y:-34,z:0,w:70,d:64,h:5+c[i]*5.5,tone:tones[i],grow:1})); return {B:[...B,...bars],L:bars.map((b,i)=>under(b,`${names[i]} ${c[i]}명`)),V:[[84,-34,137]]};
  }
  return {id:"evolve",title:"살아남는 전략",sub:"잘되는 사람을 따라 하면 마을이 어떻게 변하는지 지켜봐요.",legend:CALC,
    init:()=>({step:0,s:START,g:0,k:6,m:1,n:10}), enter:S=>{ S.s=START; S.g=0; S.k=6; S.m=1; S.n=10; },
    acts:{gen:S=>{ S.s=evolve(S.s,M); S.g++; return S.g<END; },reset:S=>{ S.s=START; S.g=0; }},
    goals:[["잘되는 전략이 퍼지는 규칙",1],["속이는 쪽이 반짝 느는 이유",2],["돕는 사람이 모이는 힘",3],["협력이 자라는 조건",5]],
    hud:S=>{ const s=S.step; if(s===1){ const f=fit(START); return KIND.map((k,i)=>[k,f1(f[i])+"점",i===1]); } if(s===3) return [["시작할 때 되갚기",S.k+"명",1],["나중에",duel(S)[2]+"명",1]]; if(s===4) return [["만나는 횟수",S.n+"번",1],[END+"세대 뒤 늘외면",village(S)[1]+"명",1]]; return [["세대",s===2?S.g+"번째":"처음",s===2],["마을 사람","24명",0]]; },
    steps:[
      {n:"스물네 명",k:"개념",h:"세 전략이 섞인 마을이에요",
       b:`<p>마을에 24명이 살아요. <b>늘돕기 14명, 늘외면 6명, 되갚기 4명</b>이에요. 상대는 <b>마을의 비율대로</b> 정해지고, 한 상대와 열 번씩 만나요.</p><p>흰색은 늘돕기, 검은색은 늘외면, 초록빛은 되갚기예요.</p>`,
       scene:()=>town(heads(START,24))},
      {n:"따라 하기",k:"원리",h:"점수가 높으면 따라 해요",
       b:`<p>한 세대가 지나면 사람들은 <b>점수가 높은 전략을 따라 해요.</b> 평균보다 잘한 전략은 늘고, 못한 전략은 줄어요.</p>`,
       c:()=>{ const f=fit(START); return table(["전략","만날 때마다 평균"],KIND.map((k,i)=>[k,i===argmax(f)?`<b>${f1(f[i])}점</b>`:f1(f[i])+"점"]))+`<p>지금은 <b>늘외면</b>이 가장 잘돼요. 무조건 돕는 사람이 많아서 이용할 상대가 널렸거든요.</p>`+more(`생물의 진화도 같은 식으로 설명해요. 이때는 따라 하는 대신 자손을 더 많이 남겨요.`); },
       scene:()=>{ const f=fit(START); return column(KIND.map((k,i)=>[k,`${k} ${f1(f[i])}`,f[i],["","dark","acc"][i],i===argmax(f)]),{sp:130,k:40}); }},
      {n:"세대 넘기기",k:"직접 해보기",h:"시간을 흘려 보내 봐요",
       b:`<p>단추를 눌러 세대를 넘겨 보세요. 처음과 나중이 전혀 달라요.</p>`,
       c:S=>{ const c=heads(S.s,24); return ctl(playBtn("gen","세대 넘기기",200)+act("gen","한 세대만",1)+act("reset","처음으로",1))+`<p>${S.g===0?"누가 먼저 늘어날까요?":c[0]>2&&c[1]>=6?"늘외면이 늘돕기를 이용하며 불어나요.":c[1]>2?"이용할 사람이 줄자 늘외면도 힘을 잃어요. <b>서로 돕는 되갚기</b>가 올라와요.":"늘외면이 거의 사라졌어요. 속임수는 <b>속을 사람이 있을 때만</b> 통해요."}</p>`; },
       scene:S=>town(heads(S.s,24))},
      {n:"몇 명이면 될까",k:"직접 해보기",h:"몇 명이 모여야 버틸까요?",
       b:`<p>늘외면이 가득한 마을에 되갚기 몇 명이 들어왔어요. 오래 지난 뒤의 모습을 보여 줄게요.</p>`,
       c:S=>ctl(range("처음 되갚기","k",S.k,1,23,1,S.k+"명","1명","23명")+`<div style="height:10px"></div>`+picks("만나는 횟수","m",MEET.map(n=>n+"번"),S.m))+`<p>${duel(S)[2]===24?"되갚기끼리 만나 얻는 점수가 커서 <b>마을을 채웠어요.</b>":duel(S)[2]===0?"서로 만날 일이 너무 적어서 늘외면에게 밀렸어요.":"두 전략의 평균 점수가 똑같아서 <b>처음 비율이 그대로예요.</b>"} 오래 만날수록 적은 수로도 버텨요.</p>`,
       scene:S=>{ const c=duel(S); return town([c[0],c[1],c[2]]); }},
      {n:"짧은 만남",k:"직접 해보기",h:"처음 마을에서 만남만 줄이면",
       b:`<p>처음 마을(늘돕기 14, 늘외면 6, 되갚기 4)로 돌아가서, 만나는 횟수만 바꾸고 ${END}세대를 보냈어요.</p>`,
       c:S=>ctl(range("만나는 횟수","n",S.n,1,12,1,S.n+"번","한 번","여러 번"))+`<p>${village(S)[1]>12?"금방 헤어지는 사이에서는 <b>외면이 이겨요.</b>":"다시 만날 일이 많으면 돕는 사람들이 남아요."}</p>`,
       scene:S=>town(village(S))},
      {n:"정리",k:"개념",h:"협력이 자라려면",legend:"레슨에서 확인한 내용을 정리한 그림이에요.",
       b:`<p>마음씨만으로 정해지는 게 아니었어요. 세 가지가 갖춰질수록 서로 돕는 쪽이 살아남기 쉬워요.</p><p><b>여러 번 다시 만날 것</b>, <b>서로 도우면 둘 다 이득일 것</b>, 그리고 <b>외면에는 되갚을 수 있을 것</b>이에요. 처음에 돕는 사람도 어느 정도 모여 있어야 해요.</p>`+more(`단골 가게가 바가지를 잘 씌우지 않는 것, 거래 후기가 중요한 것도 비슷하게 볼 수 있어요.`),
       scene:()=>({B:["여러 번 만난다","둘 다 이득","되갚을 수 있다"].map((t,k)=>({id:"sl"+k,x:-150+k*26,y:-100+k*18,z:k*48,w:300-k*52,d:200-k*36,h:44,face:t,fs:21,tone:["dark","","acc"][k],delay:k*180})).concat({id:"tp",x:-42,y:-32,z:144,w:84,d:64,h:40,face:"협력",tone:"sun",delay:640}),L:[]})}
    ]};
})();

/* ═════════ 4. 실수가 생기면 ═════════ */
const L4=(()=>{
  const N=10, KIND=["되갚기","두번참기","한번삐침"], SLIP=[2,0], LONG=20, ALL=NM.map(k=>ST[k]), memo={};
  const same=S=>match(ST[KIND[S.s]],ST[KIND[S.s]],N,SLIP), e=S=>S.e/100;
  const avg=S=>{ const k="a"+S.e; return memo[k]||(memo[k]=matrix(ALL,LONG,e(S)).map(r=>r.reduce((a,b)=>a+b,0)/r.length)); };
  const fin=S=>{ const k="f"+S.e; return memo[k]||(memo[k]=evolve(ALL.map(()=>1/ALL.length),matrix(ALL,LONG,e(S)),300)); };
  const lead=(a,tol=.005)=>NM.filter((_,i)=>Math.max(...a)-a[i]<tol);
  const gen=S=>{ const G=generous(S.gv/100); return [expect(G,G,LONG,.05)[0]/LONG,expect(G,ST.늘외면,LONG,.05)[0]/LONG]; };
  return {id:"noise",title:"실수가 생기면",sub:"오해 한 번이 싸움으로 번지는 걸 막는 방법을 찾아봐요.",legend:CALC,
    init:()=>({step:0,s:0,e:5,gv:0}), enter:S=>{ S.s=0; S.e=S.step===5?0:5; S.gv=0; }, acts:{},
    goals:[["실수가 복수로 번지는 이유",1],["너그러운 전략의 힘",2],["실수가 잦을 때 유리한 전략",3],["알맞은 용서의 정도",4],["상황에 따라 답이 달라지는 것",5]],
    hud:S=>{ const s=S.step; if(s<3){ const t=s===2?same(S):match(ST.되갚기,ST.되갚기,N,s===1?SLIP:null); return [["윗줄",sg(sum(t,0)),s>0],["아랫줄",sg(sum(t,1)),s>0],["실수",s?"1번":"없음",0]]; } if(s===3){ const a=avg(S); return [["실수할 확률",S.e+"%",1],["1등",S.e===50?"모두 같음":lead(a).join(", "),1]]; } if(s===4) return [["용서할 확률",S.gv+"%",1],["실수할 확률","5%",0]]; if(s===5){ const f=fin(S); return [["실수할 확률",S.e+"%",1],["가장 많은 전략",S.e===50?"모두 같음":S.e===0?"셋이 비슷함":NM[argmax(f)],1]]; } return [["남은 교훈","3가지",0]]; },
    steps:[
      {n:"평화로운 사이",k:"개념",h:"되갚기끼리는 사이가 좋아요",legend:KEY,
       b:`<p>되갚기 둘이 만나면 첫 번째부터 계속 도와요. 열 번이면 <b>30점씩</b> 얻어요.</p><p>그런데 현실에서는 실수가 생겨요. 도우러 가다가 길이 막히거나, 도와줬는데 전해지지 않기도 해요.</p>`,
       scene:()=>board(match(ST.되갚기,ST.되갚기,N),N,["되갚기","되갚기"],{p:50})},
      {n:"실수 한 번",k:"원리",h:"딱 한 번 어긋났을 뿐인데",legend:KEY+" 빨간 칸이 실수예요.",
       b:`<p>세 번째에 윗줄이 <b>실수로</b> 돕지 못했어요. 아랫줄은 다음번에 되갚고, 윗줄도 그걸 보고 다시 되갚아요.</p><p>둘 다 나쁜 마음이 없는데도 <b>복수가 끝없이 오가요.</b> 되갚기는 실수에 약해요.</p>`,
       scene:()=>board(match(ST.되갚기,ST.되갚기,N,SLIP),N,["되갚기","되갚기"],{p:50})},
      {n:"누가 잘 버틸까",k:"직접 해보기",h:"같은 실수, 다른 반응",legend:KEY+" 빨간 칸이 실수예요.",
       b:`<p>같은 전략끼리 만나고, 똑같이 세 번째에 실수해요.</p>`,
       c:S=>{ const t=same(S); return ctl(picks("전략 고르기","s",KIND,S.s))+`<p>${["번갈아 가며 서로 벌을 줘요.","한 번은 봐주니까 <b>바로 화해해요.</b>","아랫줄은 네 번째부터, 윗줄은 다섯 번째부터 돕지 않아요. 한 번 삐치면 끝이에요."][S.s]} 두 사람 점수를 더하면 <b>${sum(t,0)+sum(t,1)}점</b>이에요. 실수가 없으면 60점이에요.</p>`; },
       scene:S=>board(same(S),N,[KIND[S.s],KIND[S.s]],{p:50})},
      {n:"실수가 잦으면",k:"직접 해보기",h:"실수할 확률을 올려 보세요",
       b:`<p>다섯 전략이 모두와 ${LONG}번씩 만난 평균 점수예요. 실수하면 하려던 것과 반대로 돼요.</p>`,
       c:S=>{ const a=avg(S); return ctl(range("실수할 확률","e",S.e,0,50,5,S.e+"%","없음","동전 던지기"))+`<p>${S.e===50?"행동이 완전히 동전 던지기라서 <b>어떤 전략이든 똑같아요.</b>":S.e===0?"실수가 없으면 앞 레슨처럼 <b>되갚기와 한번삐침</b>이 앞서요.":NM[argmax(a)]==="늘외면"?"실수가 잦으면 누가 믿을 만한지 알 수 없어서 <b>늘외면</b>이 앞서요.":`지금은 <b>${NM[argmax(a)]}</b> 전략이 가장 많이 얻어요.${NM[argmax(a)]==="두번참기"?" 한 번은 실수로 봐주는 게 도움이 돼요.":""}`}</p>`; },
       scene:S=>{ const a=avg(S); return column(NM.map((k,i)=>[k,`${k} ${a[i].toFixed(2)}`,a[i],lead(a).includes(k)?"acc":"",lead(a).includes(k)]),{k:42}); }},
      {n:"용서 섞기",k:"직접 해보기",h:"얼마나 용서하면 좋을까요?",
       b:`<p>되갚기를 조금 고쳐서, 외면당해도 <b>가끔은 그냥 넘어가게</b> 했어요. 실수는 100번에 5번 생겨요.</p>`,
       c:S=>{ const [a,b]=gen(S); return ctl(range("용서할 확률","gv",S.gv,0,100,10,S.gv+"%","꼭 되갚기","늘 용서"))+`<p>${S.gv===0?"용서가 없으면 실수 한 번에 복수가 이어져요.":S.gv<=30?"친구끼리는 금방 화해하고, 외면하는 상대에게 <b>잃는 점수도 아직 작아요.</b>":"친구끼리는 잘 지내지만, 늘외면에게는 계속 이용당해요."}</p>`; },
       scene:S=>{ const [a,b]=gen(S); return column([["self",`같은 전략끼리 ${f1(a)}`,a,"acc",1],["bad",`늘외면과 만나면 ${f1(b)}`,b,"",0]],{sp:190,k:46}); }},
      {n:"실수하는 마을",k:"직접 해보기",h:"마을에는 누가 남을까요?",
       b:`<p>다섯 전략이 같은 수로 시작해서 300세대를 보냈어요. 막대는 <b>마을에서 차지하는 비율</b>이에요.</p>`,
       c:S=>{ const f=fin(S), i=argmax(f); return ctl(range("실수할 확률","e",S.e,0,50,5,S.e+"%","없음","동전 던지기"))+`<p>${S.e===50?"모두 동전 던지기처럼 움직여서 아무도 늘거나 줄지 않아요.":NM[i]==="늘외면"?"실수가 너무 많으면 되갚는 것도 용서하는 것도 뜻이 흐려져요. <b>늘외면</b>이 마을을 차지해요.":S.e===0?"실수가 없으면 늘외면이 사라진 뒤 여러 전략이 함께 남아요.":`이 정도 실수에서는 <b>${NM[i]}</b> 전략이 가장 많이 남아요.`}</p>`; },
       scene:S=>{ const f=fin(S), i=argmax(f); return column(NM.map((k,j)=>[k,`${k} ${pct(f[j])}`,f[j],lead(f,.01).includes(k)?"acc":"",lead(f,.01).includes(k)]),{k:130}); }},
      {n:"정리",k:"개념",h:"믿음을 지키는 세 가지",legend:"레슨에서 확인한 내용을 정리한 그림이에요.",
       b:`<p>먼저 도와주고, 외면당하면 되갚되, <b>실수일지도 모르니 한 번은 넘어가요.</b></p><p>하지만 정답이 하나인 건 아니에요. 얼마나 자주 만나는지, 실수가 얼마나 잦은지에 따라 <b>좋은 전략도 달라져요.</b></p>`+more(`이 모형에서는 모두가 똑같은 점수표를 쓰고 상대의 행동을 그대로 볼 수 있어요. 현실은 그렇지 않아서, 결론을 그대로 옮기기보다 생각의 도구로 쓰는 게 좋아요.`),
       scene:()=>({B:["먼저 돕기","되갚기","한 번은 용서"].map((t,k)=>({id:"sl"+k,x:-150+k*26,y:-100+k*18,z:k*48,w:300-k*52,d:200-k*36,h:44,face:t,fs:21,tone:["dark","","acc"][k],delay:k*180})).concat({id:"tp",x:-42,y:-32,z:144,w:84,d:64,h:40,face:"믿음",tone:"sun",delay:640}),L:[]})}
    ]};
})();

startApp("game",[L1,L2,L3,L4]);
})();

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
