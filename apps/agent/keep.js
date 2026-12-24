/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";
const EXAMPLE="숫자와 대답은 설명을 위해 만든 예시예요.", CALC="작은 예시 숫자로 실제 계산한 값이에요.";
const num=n=>Math.round(n).toLocaleString("ko-KR");
// 가운데 자리(x,y)에 놓는 상자, 잇는 선, 앞쪽 아래 이름표
const bx=(id,x,y,t,o={})=>{ const w=o.w||Math.max(64,Math.ceil(textW(t,o.fs||21))+30), d=o.d||60; return {id,z:0,h:42,face:t,...o,w,d,x:x-w/2,y:y-d/2}; };
const ln=(a,b,tone="solid",o={})=>({from:a.id,to:b.id,tone,arrow:1,...o});
const low=(b,text,tone,dy=38)=>({id:"lo_"+b.id,x:b.x+b.w/2,y:b.y+b.d,z:b.z,dy,text,tone});
const sum=a=>a.reduce((x,y)=>x+y,0);

/* ═════════ 1. 생각하고 움직이는 고리 ═════════ */
const L1=(()=>{
  const RUN=[["생각","내일 부산 날씨부터 알아야 해요."],["행동","날씨 도구를 불러요. (부산, 내일)"],["관찰","결과가 왔어요. 비 올 확률 80%"],["생각","비가 올 것 같으니 우산이 필요해요."],["답","네, 챙기세요. 비 올 확률이 80%예요."]];
  const NEED=[2,5,99], BASE=1000, ADD=500, read=i=>BASE+ADD*(i-1), total=n=>sum(Array.from({length:n},(_,i)=>read(i+1)));
  const FIT=[["한 번 부르기","글을 넣고 글을 받으면 끝이에요. 고리는 필요 없어요.",34],["정해진 순서","할 일의 순서가 늘 같아요. 프로그램이 순서대로 부르면 싸고 믿을 만해요.",64],["에이전트","무엇을 해야 할지 해 봐야 알아요. 결과를 보고 다음 일을 정해야 해요.",110]];
  function ring(on,o={}){
    const n=["생각","행동","관찰","답"], at=[[-110,-100],[110,-100],[110,110],[-110,110]];
    const B=n.map((t,i)=>bx("st"+i,...at[i],t,{w:100,d:76,h:48,tone:i===on?"sun":i===3?"dark":""}));
    return {B,W:[ln(B[0],B[1]),ln(B[1],B[2]),ln(B[2],B[0]),ln(B[0],B[3],"mute")],L:o.L?o.L(B):[]};
  }
  return {id:"loop",title:"생각하고 움직이는 고리",sub:"말만 하던 모델이 스스로 일하게 만드는 작은 반복을 따라가요.",legend:EXAMPLE,
    init:()=>({step:0,kind:0,k:0,max:4,task:0,n:4,fit:2}), enter:S=>{ if(S.step<2) S.k=0; },
    acts:{next:S=>{ S.k=Math.min(RUN.length,S.k+1); }, reset:S=>{ S.k=0; }},
    goals:[["챗봇과 에이전트의 차이",0],["생각 → 행동 → 관찰",2],["멈추는 조건이 필요한 이유",3],["돌수록 읽을 양이 느는 까닭",4],["에이전트가 필요 없는 일",5]],
    hud:S=>{ const s=S.step; if(s===3){ const u=Math.min(S.max,NEED[S.task]); return [["돈 바퀴",u+"번",1],["결과",u===NEED[S.task]?"끝냄":"제한에 걸림",1]]; }
      if(s===4) return [["이번에 읽는 양",num(read(S.n))+"토큰",1],["읽은 양 합계",num(total(S.n))+"토큰",1]];
      if(s===5) return [["고른 방식",FIT[S.fit][0],1]];
      return [["모델이 쓴 횟수",s===2?(S.k>3?2:S.k?1:0)+"번":"–",s===2],["도구를 쓴 횟수",s===2?(S.k>1?1:0)+"번":"–",s===2]]; },
    steps:[
      {n:"챗봇과 에이전트",k:"직접 해보기",h:"말하는 것과 해내는 것은 달라요",
       b:`<p>LLM은 글만 내놓아요. 날씨를 직접 볼 수도, 메일을 보낼 수도 없어요. <b>에이전트</b>는 모델에 도구를 이어서 일을 끝낼 때까지 움직이게 한 프로그램이에요.</p>`,
       c:S=>ctl(picks("‘내일 부산 가는데 우산 필요해?’","kind",["챗봇","에이전트"],S.kind))+`<p>${S.kind?"날씨를 찾아본 다음 <b>‘비 올 확률이 80%니 챙기세요’</b>라고 답해요.":"내일 날씨를 모르니 <b>‘일기예보를 확인해 보세요’</b>라고 말할 수밖에 없어요."}</p>`,
       scene:S=>{ const q=bx("q",-240,0,"질문"), m=bx("llm",-20,0,"LLM",{w:120,d:110,h:96,tone:"dark",fs:30}), a=bx("ans",230,0,S.kind?"챙기세요":"확인해 보세요",{tone:S.kind?"acc":""}), t=bx("tool",-20,-190,"날씨 도구",{tone:S.kind?"sun":"ghost"});
         return {B:[q,m,a,t],W:[ln(q,m),ln(m,a),...(S.kind?[ln(m,t,"sun")]:[])],L:[above(t,S.kind?"비 올 확률 80%":"이어지지 않음",{tone:S.kind?"sun":"mute"})]}; }},
      {n:"고리",k:"원리",h:"셋을 되풀이해요",
       b:`<p><b>생각</b>: 지금 무엇이 필요한지 정해요.<br><b>행동</b>: 도구를 불러요.<br><b>관찰</b>: 돌아온 결과를 읽어요.</p><p>결과를 본 다음 다시 생각해요. 더 할 일이 없으면 고리에서 나와 <b>답</b>을 해요.</p>`,
       r:`이 방식을 ReAct라고 불러요. 이유를 적는 Reasoning과 움직이는 Acting을 합친 말이에요.`,
       scene:()=>ring(-1,{L:b=>[above(b[0],"여기서 시작",{tone:"sun"})]})},
      {n:"한 걸음씩",k:"직접 해보기",h:"한 바퀴를 따라가 봐요",
       b:`<p>‘내일 부산 가는데 우산 필요해?’를 에이전트에게 맡겼어요.</p>`,
       c:S=>ctl(S.k<RUN.length?act("next",S.k?"다음 걸음":"시작하기"):act("reset","처음부터 다시"))+`${S.k?`<p>${RUN.slice(0,S.k).map(([a,t],i)=>i===S.k-1?`<b>${a}: ${t}</b>`:`${a}: ${t}`).join("<br>")}</p>`:"<p>누를 때마다 노란 칸이 옮겨 가요.</p>"}`,
       scene:S=>ring(S.k?["생각","행동","관찰","답"].indexOf(RUN[S.k-1][0]):-1)},
      {n:"멈추기",k:"직접 해보기",h:"언제 멈출지 정해 둬야 해요",
       b:`<p>모델이 ‘끝났다’고 하면 멈춰요. 그런데 풀 수 없는 일을 만나면 <b>끝없이 돌 수 있어요.</b> 그래서 최대 횟수를 함께 정해요.</p>`,
       c:S=>ctl(picks("맡긴 일","task",["쉬운 일","어려운 일","못 푸는 일"],S.task)+`<div style="height:10px"></div>`+range("최대 횟수","max",S.max,1,8,1,S.max+"번","빨리 포기","오래 시도"))+`<p>${S.max>=NEED[S.task]?`${NEED[S.task]}바퀴 만에 끝내고 스스로 멈췄어요.`:S.task===2?"아무리 늘려도 못 끝내요. 제한이 없으면 돈과 시간만 쓰게 돼요.":`${NEED[S.task]}바퀴가 필요한데 ${S.max}번에서 잘렸어요. 조금 늘려 보세요.`}</p>`,
       scene:S=>{ const u=Math.min(S.max,NEED[S.task]), ok=u===NEED[S.task], B=Array.from({length:S.max},(_,i)=>({id:"tn"+i,x:(i-S.max/2)*76,y:-32,z:0,w:64,d:64,h:i<u?44:8,face:i<u?String(i+1):"",tone:i===u-1?(ok?"acc":"bad"):i<u?"":"ghost",delay:i*50})); return {B,L:[above(B[u-1],ok?"끝냈어요":"제한에 걸려 멈춤",{tone:ok?"":"bad",dy:-30})]}; }},
      {n:"쌓이는 글",k:"직접 해보기",h:"돌 때마다 다시 읽어요",legend:CALC,
       b:`<p>모델은 앞일을 스스로 기억하지 못해요. 그래서 바퀴마다 <b>지금까지의 기록</b>을 다시 넣어 줘요. 기록을 모두 넣고, 처음 글이 ${num(BASE)}토큰, 한 바퀴에 ${ADD}토큰씩 는다고 해 봐요.</p>`,
       c:S=>ctl(range("바퀴 수","n",S.n,1,8,1,S.n+"번","짧은 일","긴 일"))+`<p>${S.n}번째에는 ${num(read(S.n))}토큰을 읽지만, 모두 더하면 <b>${num(total(S.n))}토큰</b>이에요. 바퀴가 두 배면 합계는 두 배보다 더 늘어요.</p>`,
       r:`이미 읽은 앞부분을 저장해 두고 다시 쓰거나, 오래된 기록을 요약해서 이 부담을 줄여요.`,
       scene:S=>{ const B=[]; for(let i=1;i<=S.n;i++){ const x=(i-S.n/2)*70-60; B.push({id:"bs"+i,x,y:-28,z:0,w:56,d:56,h:40,tone:"dark",grow:1,delay:i*40}); if(i>1) B.push({id:"ad"+i,x,y:-28,z:40,w:56,d:56,h:(i-1)*20,tone:i===S.n?"sun":"",grow:1,delay:i*40+80}); }
         const t=B.filter(b=>b.x===(S.n/2)*70-60).at(-1); return {B,L:[above(t,num(read(S.n))+"토큰",{tone:"sun"})]}; }},
      {n:"꼭 필요할까",k:"직접 해보기",h:"가장 단순한 방법부터 써요",
       b:`<p>고리는 강하지만 느리고 비싸고, 결과가 매번 달라질 수 있어요. 더 단순한 방법으로 되면 그걸 쓰는 게 좋아요.</p>`,
       c:S=>ctl(picks("맡길 일","fit",["글 번역하기","영수증 50장을 표로","버그 찾아 고치기"],S.fit))+`<p><b>${FIT[S.fit][0]}</b>: ${FIT[S.fit][1]}</p>`,
       scene:S=>{ const B=FIT.map(([t,,h],i)=>bx("ft"+i,(i-1)*180,0,t,{w:146,d:86,h,fs:20,tone:i===S.fit?"sun":"",hit:["fit",i]})); return {B,L:[above(B[0],"싸고 빠름",{tone:"mute"}),above(B[2],"비싸고 유연함",{tone:"mute"})]}; }}
    ]};
})();

/* ═════════ 2. 도구 쥐여 주기 ═════════ */
const L2=(()=>{
  const TOOLS=["날씨","일정","메일"], KEYS=[["날씨","비","우산","기온"],["약속","일정","회의","언제"],["메일","편지","답장","보내"]], ASK=["내일 우산 필요해?","회의가 언제야?","민지에게 답장 보내 줘"];
  const choose=S=>softmax(KEYS.map(k=>S.desc?2*k.filter(w=>ASK[S.q].includes(w)).length:0));
  const ARGS=[{도시:"부산",날짜:"내일"},{도시:3,날짜:"내일"},{날짜:"내일"}];
  const check=a=>["도시","날짜"].flatMap(k=>!(k in a)?[`‘${k}’이(가) 빠졌어요`.replace("도시’이(가)","도시’가").replace("날짜’이(가)","날짜’가")]:typeof a[k]!=="string"?[`‘${k}’는 글자여야 해요`]:[]);
  const JOB=[["날씨",.8],["지도",1.2],["식당",.5]], span=S=>S.par?Math.max(...JOB.map(j=>j[1])):sum(JOB.map(j=>j[1]));
  return {id:"tools",title:"도구 쥐여 주기",sub:"모델이 도구를 고르고, 부르고, 결과를 받는 과정을 봐요.",legend:EXAMPLE,
    init:()=>({step:0,desc:0,q:0,arg:1,par:0,m:3,n:4,mcp:0}), acts:{},
    goals:[["도구는 누가 실행하나",0],["도구 설명서 쓰는 법",2],["잘못된 호출 막기",3],["동시에 부르기",4],["MCP가 하는 일",5]],
    hud:S=>{ const s=S.step; if(s===2){ const p=choose(S), i=argmax(p); return [["설명",S.desc?"또렷함":"흐릿함",1],["1등 도구",S.desc?`${TOOLS[i]} ${pct(p[i])}`:"셋이 똑같음",1]]; } if(s===3) return [["검사",check(ARGS[S.arg]).length?"막힘":"통과",1]]; if(s===4) return [["걸린 시간",span(S).toFixed(1)+"초",1]];
      if(s===5) return [["만들 연결",(S.mcp?S.m+S.n:S.m*S.n)+"개",1],["앱 × 도구",`${S.m} × ${S.n}`,0]]; return [["도구",s?"날씨":"–",s===1],["입력",s?"도시, 날짜":"–",s===1]]; },
    steps:[
      {n:"누가 실행하나",k:"개념",h:"모델은 부탁하는 글만 써요",
       b:`<p>모델이 도구를 직접 돌리는 게 아니에요. ‘날씨 도구를 부산으로 불러 줘’라는 <b>정해진 모양의 글</b>을 쓰면, 바깥의 프로그램이 읽고 대신 실행해요.</p><p>그래서 실행할지 말지는 언제나 프로그램이 정할 수 있어요.</p>`,
       scene:()=>{ const a=bx("llm",-235,0,"LLM",{w:110,d:96,h:84,tone:"dark",fs:28}), b=bx("prog",0,0,"프로그램",{w:120,d:84,h:56,tone:"acc"}), c=bx("tool",235,0,"날씨 도구",{tone:"sun",d:84}); return {B:[a,b,c],W:[ln(a,b),ln(b,c)],L:[low(a,"부탁하는 글을 써요","mute"),low(b,"읽고 실행해요"),low(c,"결과를 돌려줘요","mute")]}; }},
      {n:"도구 설명서",k:"원리",h:"이름, 설명, 입력을 적어요",
       b:`<p>모델은 도구 안의 코드를 볼 수 없어요. 우리가 적어 준 <b>설명서</b>만 보고 언제, 어떻게 부를지 정해요.</p><p><b>이름</b>: 날씨<br><b>설명</b>: 어느 도시의 그날 날씨를 알려 줘요<br><b>입력</b>: 도시(글자), 날짜(글자)</p>`,
       r:`입력 형식은 보통 JSON 스키마라는 약속으로 적어요.`,
       scene:()=>{ const B=["이름","설명","입력"].map((t,i)=>bx("cd"+i,(i-1)*140,0,t,{z:22,w:112,d:84,h:44,tone:["acc","","sun"][i],delay:i*120})); return {B:[{id:"desk",x:-220,y:-70,z:0,w:440,d:140,h:22,tone:"dark"},...B],L:[above(B[0],"날씨"),above(B[1],"어느 도시의 그날 날씨"),above(B[2],"도시, 날짜")]}; }},
      {n:"설명의 힘",k:"직접 해보기",h:"설명이 흐리면 못 골라요",legend:"질문과 설명에서 겹치는 낱말 수로 간단히 계산했어요.",
       b:`<p>도구 셋이 모두 ‘정보를 다뤄요’라고만 적혀 있으면 구별할 수가 없어요.</p>`,
       c:S=>ctl(picks("도구 설명","desc",["정보를 다뤄요","하는 일을 또렷이"],S.desc)+`<div style="height:10px"></div>`+picks("질문","q",ASK,S.q))+`<p>${S.desc?`질문에 맞는 <b>${TOOLS[S.q]}</b> 도구로 확률이 몰렸어요.`:"셋 다 33%예요. 찍는 것과 같아요. 설명을 바꿔 보세요."}</p>`,
       scene:S=>podium(TOOLS,choose(S),{right:150,y:-32,best:S.desc?argmax(choose(S)):-1})},
      {n:"입력 검사",k:"직접 해보기",h:"실행하기 전에 확인해요",
       b:`<p>모델도 입력을 빠뜨리거나 엉뚱하게 채워요. 프로그램이 설명서와 맞춰 보고, 틀리면 <b>무엇이 틀렸는지 알려 주며</b> 돌려보내요.</p>`,
       c:S=>ctl(picks("모델이 쓴 입력","arg",["부산, 내일","3, 내일","내일"],S.arg)+`<p class="sentence" style="margin:10px 0 0;font-size:14px">${esc(JSON.stringify(ARGS[S.arg]))}</p>`)+`<p>${check(ARGS[S.arg]).length?`<b>${check(ARGS[S.arg])[0]}.</b> 이 글을 본 모델은 고쳐서 다시 부를 수 있어요.`:"빠진 것도 틀린 것도 없어서 도구를 실행해요."}</p>`,
       scene:S=>{ const e=check(ARGS[S.arg]), a=bx("llm",-210,0,"호출",{d:80,h:50}), b=bx("gate",0,0,"검사",{w:96,d:110,h:84,tone:e.length?"bad":"acc"}), c=bx("tool",210,0,"날씨 도구",{tone:e.length?"ghost":"sun",d:80,h:50});
         return {B:[a,b,c],W:[ln(a,b),e.length?{p:[[0,60,2],[0,120,2],[-210,120,2],[-210,46,2]],tone:"bad",arrow:1}:ln(b,c)],L:[above(b,e[0]||"통과",{tone:e.length?"bad":""})]}; }},
      {n:"동시에 부르기",k:"직접 해보기",h:"서로 상관없으면 한꺼번에",legend:CALC,
       b:`<p>여행 계획에 날씨, 지도, 식당 정보가 필요해요. 막대 길이가 걸리는 시간이에요.</p>`,
       c:S=>ctl(picks("부르는 방법","par",["하나씩 차례로","한꺼번에"],S.par))+`<p>${S.par?`가장 오래 걸리는 지도만큼만 기다리면 돼서 <b>${span(S).toFixed(1)}초</b>예요.`:`0.8 + 1.2 + 0.5 = <b>${span(S).toFixed(1)}초</b>를 기다려요.`}</p><p>앞의 결과가 있어야 다음 입력을 채울 수 있다면 차례로 불러야 해요.</p>`,
       scene:S=>{ let at=0; const B=JOB.map(([t,s],i)=>{ const b={id:"jb"+i,x:-200+at*160,y:-110+i*88,z:0,w:s*160,d:50,h:34,face:t,tone:i===1?"sun":""}; if(!S.par) at+=s; return b; }), e=-200+span(S)*160; return {B,W:[{p:[[e,-130,2],[e,130,2]],tone:"acc"}],V:[[200,-110,40],[200,140,0]],L:[{id:"end",x:e,y:130,z:2,dy:18,text:`${span(S).toFixed(1)}초`}]}; }},
      {n:"MCP",k:"직접 해보기",h:"꽂는 모양을 하나로 맞춰요",legend:"숫자는 따로 만들어야 할 연결 부분의 수예요.",
       b:`<p>앱마다 도구를 따로 이으면 만들 것이 곱으로 늘어요. <b>MCP</b>는 앱과 도구가 이야기하는 방법을 하나로 정한 약속이에요. 충전 단자를 통일한 것과 비슷해요.</p>`,
       c:S=>ctl(picks("잇는 방법","mcp",["하나하나 따로","MCP로"],S.mcp)+`<div style="height:10px"></div>`+range("앱","m",S.m,1,4,1,S.m+"개","1","4")+range("도구","n",S.n,1,5,1,S.n+"개","1","5"))+`<p>${S.mcp?`${S.m} + ${S.n} = <b>${S.m+S.n}개</b>만 만들면 돼요. 실제 연결은 앱과 도구가 직접 해요.`:`${S.m} × ${S.n} = <b>${S.m*S.n}개</b>를 만들어야 해요.`}</p>`,
       scene:S=>{ const A=Array.from({length:S.m},(_,i)=>bx("ap"+i,(i-(S.m-1)/2)*105,-150,"앱 "+(i+1),{w:78,d:56,h:40,tone:"acc"})), T=Array.from({length:S.n},(_,i)=>bx("tl"+i,(i-(S.n-1)/2)*105,150,"도구 "+(i+1),{w:88,d:56,h:40,tone:"sun"})), H={id:"hub",x:-150,y:-22,z:0,w:300,d:44,h:30,tone:"dark",face:"MCP라는 약속"};
         return {B:[...A,...T,...(S.mcp?[H]:[])],W:S.mcp?[...A,...T].map(b=>({p:[[b.x+b.w/2,b.y<0?b.y+b.d:b.y,2],[Math.max(-140,Math.min(140,b.x+b.w/2)),b.y<0?-22:22,2]],tone:"solid"})):A.flatMap(a=>T.map(t=>({from:a.id,to:t.id,tone:"solid"}))),V:[[-150,0,0],[150,0,0]],L:[]}; }}
    ]};
})();

/* ═════════ 3. 기억과 문맥 관리 ═════════ */
const L3=(()=>{
  const WIN=8000, SYS=1000, TOOL=1500, TURN=600, K=.05;
  const NOTE=[["알레르기","땅콩 알레르기가 있어요",[.9,0,0,.1]],["회의","회의는 화요일 3시",[0,.1,1,0]],["사는 곳","부산에 살아요",[.1,1,.1,0]],["입맛","매운 음식을 좋아해요",[1,.1,0,0]],["강아지","강아지 이름은 콩이",[.1,0,0,1]]], QS=[["저녁 메뉴 추천해 줘",[1,.2,.1,0]],["이번 주에 할 일은?",[.1,.1,1,0]],["근처 산책길 알려 줘",[0,.8,.1,.6]]];
  const cos=(a,b)=>{ const d=(x,y)=>x.reduce((s,v,i)=>s+v*y[i],0); return d(a,b)/Math.sqrt(d(a,a)*d(b,b)); }, score=S=>NOTE.map(n=>cos(n[2],QS[S.q][1])), top=S=>score(S).map((v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]).slice(0,S.k).map(x=>x[1]);
  const turns=(a,b)=>Array.from({length:b-a+1},(_,i)=>({id:"t"+(a+i),n:TURN,tone:a+i===2?"sun":"",t:""}));
  const parts=m=>[{id:"sys",n:SYS,tone:"dark",t:"지시"},{id:"tl",n:TOOL,tone:"acc",t:"도구"},...(m===0?turns(1,12):m===1?turns(7,12):[{id:"sumy",n:TURN,tone:"sun",t:""},...turns(9,12)])], size=p=>sum(p.map(x=>x.n));
  function strip(p){ let at=0; const W=WIN*K, x0=-W/2, B=[{id:"desk",x:x0,y:-60,z:0,w:W,d:120,h:24,tone:"thin",face:"문맥 창",fs:17}]; const put=(id,a,n,t,tone)=>B.push({id,x:x0+a*K,y:-34,z:24,w:n*K-3,d:68,h:38,face:t,fs:18,tone});
    for(const q of p){ const fit=Math.max(0,Math.min(q.n,WIN-at)); if(fit) put(q.id,at,fit,q.t,q.tone); if(fit<q.n) put(q.id+"x",at+fit,q.n-fit,"","bad"); at+=q.n; } return B; } // 창을 넘은 만큼만 빨갛게
  return {id:"memory",title:"기억과 문맥 관리",sub:"한 번에 볼 수 있는 글에는 한계가 있어요. 무엇을 남길지 골라 봐요.",legend:EXAMPLE,
    init:()=>({step:0,t:5,m:0,q:0,k:2,old:0}), acts:{},
    goals:[["문맥 창에 들어가는 것",0],["길어지면 넘치는 이유",1],["버리기와 요약하기",2],["밖에 적고 골라 꺼내기",4],["낡은 기억 고치기",5]],
    hud:S=>{ const s=S.step; if(s===1){ const n=SYS+TOOL+S.t*TURN; return [["쓴 자리",`${num(n)} / ${num(WIN)}`,1],["남은 자리",n>WIN?"넘침":num(WIN-n),1]]; } if(s===2){ const n=size(parts(S.m)); return [["쓴 자리",`${num(n)} / ${num(WIN)}`,1],["‘땅콩 알레르기’",S.m===1?"사라짐":"남아 있음",1]]; }
      if(s===4) return [["꺼낸 메모",S.k+"개",1],["1등",NOTE[top(S)[0]][0],1]]; if(s===5) return [["메모",S.old?"고쳐 씀":"둘 다 남음",1]]; return [["문맥 창",num(WIN)+"토큰",s===0],["저장소",s===3?"창 밖":"–",s===3]]; },
    steps:[
      {n:"문맥 창",k:"개념",h:"모델의 책상에는 크기가 있어요",
       b:`<p>모델은 <b>지금 책상에 놓인 글</b>만 볼 수 있어요. 이 책상을 문맥 창이라고 해요. 질문만 있는 게 아니라 지시, 도구 설명, 지난 대화, 찾아온 자료가 모두 자리를 차지해요.</p>`,
       r:`한 번에 수십만 토큰을 읽는 모델도 있어요. 그래도 꼭 필요한 글만 주는 편이 싸고, 답도 정확해지는 경우가 많아요.`,
       scene:()=>{ const r=row([{t:"지시",tone:"dark"},{t:"도구 설명",tone:"acc"},"지난 대화","자료",{t:"질문",tone:"sun"}],{z:24,gap:10,h:40}), x=r[0].x-20, w=r.at(-1).x+r.at(-1).w+20-x; return {B:[{id:"desk",x,y:-62,z:0,w,d:124,h:24,face:"문맥 창",fs:17,tone:"thin"},...r],L:[above(r[4],"이번 질문",{tone:"sun"})]}; }},
      {n:"차오르기",k:"직접 해보기",h:"대화가 길어지면 넘쳐요",
       b:`<p>창이 ${num(WIN)}토큰이고, 한 번 주고받을 때마다 ${TURN}토큰이 쌓인다고 해 봐요.</p>`,
       c:S=>ctl(range("주고받은 횟수","t",S.t,0,12,1,S.t+"번","처음","오래"))+`<p>${SYS+TOOL+S.t*TURN>WIN?"빨간 부분은 창 밖이에요. 이대로는 모델에 넣을 수 없어요.":S.t<2?"지시와 도구 설명만으로도 벌써 자리를 꽤 썼어요.":"아직은 들어가요. 10번 넘게 주고받으면 어떻게 될까요?"}</p>`,
       scene:S=>{ const p=[{id:"sys",n:SYS,tone:"dark",t:"지시"},{id:"tl",n:TOOL,tone:"acc",t:"도구"},...turns(1,S.t)], B=strip(p); return {B,V:[[300,40,60]],L:S.t>1?[above(B[4],"땅콩 알레르기",{tone:"sun"})]:[]}; }},
      {n:"덜어 내기",k:"직접 해보기",h:"버릴까요, 줄일까요?",
       b:`<p>12번 주고받아 자리가 모자라요. 노란 칸에는 처음에 말한 <b>‘땅콩 알레르기’</b>가 들어 있어요.</p>`,
       c:S=>ctl(picks("정리 방법","m",["그대로","오래된 것 버리기","요약하기"],S.m))+`<p>${["넘쳐서 넣을 수 없어요.","자리는 넉넉해졌지만 <b>알레르기를 잊었어요.</b> 땅콩 요리를 권할지도 몰라요.","1~8번째 대화를 짧은 요약 하나로 바꿨어요. 중요한 사실은 요약에 남겨야 해요. <b>요약에서 빠진 것은 되찾을 수 없어요.</b>"][S.m]}</p>`,
       scene:S=>{ const B=strip(parts(S.m)), f=B.find(b=>b.id==="t2"||b.id==="sumy"); return {B,V:[[300,40,60]],L:[f?above(f,S.m?"요약: 땅콩 알레르기":"땅콩 알레르기",{tone:"sun"}):{id:"gone",x:B[3].x,y:0,z:62,dy:-26,text:"1~6번째는 버렸어요",tone:"bad"}]}; }},
      {n:"밖에 적기",k:"개념",h:"창 밖에 메모장을 둬요",
       b:`<p>오래 기억할 것은 <b>저장소</b>에 적어 둬요. 파일 하나여도 되고 데이터베이스여도 돼요. 새 대화를 시작해도 메모는 그대로 남아요.</p><p>모델이 똑똑해져서 기억하는 게 아니라, <b>적어 둔 글을 다시 넣어 주는 것</b>이에요.</p>`,
       scene:()=>{ const a=bx("llm",-150,0,"LLM",{w:120,d:110,h:92,tone:"dark",fs:30}), b=bx("store",150,0,"저장소",{w:130,d:130,h:74,tone:"acc",...CYL}); return {B:[a,b],W:[{p:[[-84,-26,2],[82,-26,2]],tone:"solid",arrow:1},{p:[[82,30,2],[-84,30,2]],tone:"sun",arrow:1}],L:[{id:"wr",x:0,y:-26,z:0,dy:-34,text:"중요한 것 적기"},{id:"rd",x:0,y:30,z:0,dy:34,text:"필요할 때 꺼내기",tone:"sun"}]}; }},
      {n:"골라 꺼내기",k:"직접 해보기",h:"질문과 가까운 메모만",legend:"뜻을 숫자 4칸으로 적은 작은 예시로 실제 계산했어요.",
       b:`<p>메모를 전부 넣으면 다시 자리가 모자라요. 질문과 <b>뜻이 가까운 순서</b>로 몇 개만 꺼내요. 막대가 높을수록 가까워요.</p>`,
       c:S=>ctl(picks("질문","q",QS.map(q=>q[0]),S.q)+`<div style="height:10px"></div>`+range("꺼낼 개수","k",S.k,1,5,1,S.k+"개","적게","많이"))+`<p>꺼낸 메모: ${top(S).map(i=>`<b>${NOTE[i][1]}</b>`).join(", ")}</p>`,
       scene:S=>{ const o=score(S).map((v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]), B=o.map(([v,i],k)=>({id:"nt"+i,x:(k-2)*112-39,y:-32,z:0,w:78,d:64,h:10+v*130,tone:k<S.k?"sun":"",grow:1})); return {B,L:B.map((b,k)=>above(b,`${NOTE[o[k][1]][0]} ${o[k][0].toFixed(2)}`,{tone:k<S.k?"":"mute"}))}; }},
      {n:"낡은 기억",k:"직접 해보기",h:"기억도 고쳐 써야 해요",
       b:`<p>3월에는 서울에 살았는데 9월에 부산으로 이사했어요. ‘근처 맛집 알려 줘’라고 물으면 어떻게 될까요?</p>`,
       c:S=>ctl(picks("메모 관리","old",["쌓기만 하기","새 사실로 고쳐 쓰기"],S.old))+`<p>${S.old?"메모가 하나뿐이라 <b>부산</b> 맛집을 알려 줘요. 언제 적었는지도 함께 남기면 더 좋아요.":"서로 다른 메모가 둘 다 나와요. 모델이 <b>서울</b>을 고를 수도 있어요."}</p>`,
       scene:S=>{ const a=bx("n1",-215,-60,"3월: 서울",{tone:S.old?"ghost":"",w:130}), b=bx("n2",-215,60,"9월: 부산",{tone:"sun",w:130}), m=bx("llm",40,0,"LLM",{w:110,d:100,h:84,tone:"dark",fs:28}), r=bx("res",270,0,S.old?"부산 맛집":"서울? 부산?",{w:136,tone:S.old?"acc":"bad"}); return {B:[a,b,m,r],W:[...(S.old?[]:[ln(a,m,"mute")]),ln(b,m),ln(m,r)],L:[]}; }}
    ]};
})();

/* ═════════ 4. 계획하고 스스로 고치기 ═════════ */
const L4=(()=>{
  const CODE=[["값 − 할인율",(p,r)=>p-r],["값 × (1 − 할인율 ÷ 100)",(p,r)=>p*(1-r/100)],["위 값을 반올림",(p,r)=>Math.round(p*(1-r/100))]], TEST=[[10000,10,9000],[5000,0,5000],[999,15,849]];
  const run=v=>TEST.map(([p,r,w])=>{ const g=CODE[v][1](p,r); return {p,r,w,g:+g.toFixed(2),ok:g===w}; });
  const path=S=>{ const T=t=>({t,m:1}), a=n=>({t:String(n)}), x={t:"3",bad:1}; return S.way?(S.block?[T("생각"),a(1),T("생각"),a(2),T("생각"),x,T("생각"),a(3),T("생각"),a(4),T("답")]:[T("생각"),a(1),T("생각"),a(2),T("생각"),a(3),T("생각"),a(4),T("답")]):(S.block?[T("계획"),a(1),a(2),x,T("새 계획"),a(3),a(4),T("답")]:[T("계획"),a(1),a(2),a(3),a(4),T("답")]); };
  const STEP=[0,3,1], lost=S=>{ const d=S.f-1, c=STEP[S.c]; return c?d%c:d; }, two=(p,r)=>1-(1-p)**(r+1);
  const WHO=[["같은 모델","빠르고 싸지만, 처음에 놓친 실수를 또 놓치기 쉬워요."],["다른 눈","검토만 맡은 모델을 따로 둬요. 쓴 과정을 모른 채 결과만 보니 더 엄격해요."],["검사 도구","계산이나 코드처럼 맞고 틀림이 분명하면 가장 믿을 만해요."]];
  return {id:"plan",title:"계획하고 스스로 고치기",sub:"긴 일을 끝까지 해내려면 왜 확인과 되돌아갈 자리가 필요한지 봐요.",legend:CALC,
    init:()=>({step:0,p:95,n:10,way:0,block:0,who:0,v:0,re:1,c:1,f:6}), enter:S=>{ S.v=0; },
    acts:{fix:S=>{ S.v=Math.min(2,S.v+1); }, reset:S=>{ S.v=0; }},
    goals:[["성공률이 곱해지는 문제",0],["계획 먼저와 바로 행동",1],["검토와 검사의 차이",3],["다시 하기의 효과",4],["중간 저장",5]],
    hud:S=>{ const s=S.step; return s===0?[["한 단계 성공",S.p+"%",0],["끝까지 성공",pct((S.p/100)**S.n),1]]:s===1?[["모델을 부른 횟수",path(S).filter(x=>x.m).length+"번",1],["막힌 곳",S.block?"3단계":"없음",0]]:s===2?[["검토하는 쪽",WHO[S.who][0],1]]:s===3?[["통과한 검사",`${run(S.v).filter(t=>t.ok).length} / 3`,1],["고친 횟수",S.v+"번",0]]:s===4?[["한 단계 성공",(two(.9,S.re)*100).toFixed(S.re>1?S.re-1:0)+"%",1],["10단계 모두 성공",(two(.9,S.re)**10*100).toFixed(S.re>1?1:0)+"%",1]]:[["실패한 곳",S.f+"단계",0],["다시 할 일",lost(S)+1+"단계",1]]; },
    steps:[
      {n:"곱해지는 실패",k:"직접 해보기",h:"95%를 열 번 이으면 60%",legend:"앞 단계가 잘됐으면 다음 단계도 늘 같은 확률로 성공한다고 놓고 계산했어요.",
       b:`<p>한 단계가 거의 늘 성공해도, <b>모든 단계가 이어서 성공할 확률</b>은 곱할수록 빠르게 내려가요. 오른쪽 막대로 갈수록 낮아져요.</p>`,
       c:S=>ctl(range("한 단계 성공률","p",S.p,80,99,1,S.p+"%","80%","99%")+range("단계 수","n",S.n,1,20,1,S.n+"단계","1","20"))+`<p>${S.p}%를 ${S.n}번 곱하면 <b>${pct((S.p/100)**S.n)}</b>예요. ${Math.round((S.p/100)**S.n*100)<50?"끝까지 가는 일이 절반도 안 돼요.":"단계를 늘려 보세요."}</p>`,
       scene:S=>{ const B=Array.from({length:S.n},(_,i)=>({id:"pr"+i,x:(i-S.n/2)*32,y:-28,z:0,w:28,d:56,h:4+(S.p/100)**(i+1)*150,tone:i===S.n-1?"acc":"thin",grow:1,delay:i*20})); return {B,L:[above(B.at(-1),`끝까지 ${pct((S.p/100)**S.n)}`)]}; }},
      {n:"계획과 행동",k:"직접 해보기",h:"먼저 다 짤까, 보면서 갈까",
       b:`<p>노란 칸이 모델을 부르는 곳, 숫자 칸이 실제로 하는 일이에요.</p>`,
       c:S=>ctl(picks("방법","way",["계획 먼저","그때그때 생각"],S.way)+`<div style="height:10px"></div>`+picks("중간에","block",["예상대로 됨","3단계가 막힘"],S.block))+`<p>${S.way?(S.block?"막힌 걸 바로 보고 다음 생각에서 길을 바꿨어요. 대신 모델을 많이 불러요.":"단계마다 생각해서 유연하지만 모델을 많이 불러요."):(S.block?"계획이 어긋나서 <b>새 계획</b>을 짰어요. 이 장치가 없으면 틀린 계획대로 계속 가요.":"한 번 짜고 쭉 실행해서 모델을 적게 불러요.")}</p>`,
       scene:S=>{ const r=row(path(S).map(x=>({t:x.t,tone:x.bad?"bad":x.m?"sun":"",w:x.m?undefined:46})),{gap:8,id:"pt"+S.way+S.block+"_"}); const b=r.find(x=>x.tone==="bad"); return {B:r,L:b?[above(b,"막힘",{tone:"bad"})]:[]}; }},
      {n:"다시 보기",k:"직접 해보기",h:"초안을 쓰고, 검토하고, 고쳐요",legend:EXAMPLE,
       b:`<p>한 번에 완벽하게 쓰려 하지 말고 <b>검토하는 차례</b>를 따로 둬요. 누가 검토하느냐가 중요해요.</p>`,
       c:S=>ctl(picks("누가 검토할까요?","who",WHO.map(w=>w[0]),S.who))+`<p>${WHO[S.who][1]}</p>`,
       scene:S=>{ const a=bx("dr",-120,-80,"초안",{w:96,d:72}), b=bx("rv",120,-80,WHO[S.who][0],{w:130,d:72,h:62,tone:["","acc","sun"][S.who]}), c=bx("fx",0,110,"고친 글",{w:110,d:72}); return {B:[a,b,c],W:[ln(a,b),ln(b,c),ln(c,b,"mute",{arrow:0})],L:[above(b,"검토")]}; }},
      {n:"검사로 확인",k:"직접 해보기",h:"‘됐어요’ 대신 검사 결과를 봐요",
       b:`<p>할인 가격을 구하는 코드를 맡겼어요. 정답을 아는 문제 3개를 <b>실제로 돌려서</b> 확인해요.</p>`,
       c:S=>ctl(`<p class="sentence" style="font-size:14.5px">${CODE[S.v][0]}</p>${S.v<2?act("fix","결과를 보고 고치기"):act("reset","처음 코드로")}`)+table(["값, 할인","나온 값","정답"],run(S.v).map(t=>[`${num(t.p)}, ${t.r}%`,t.ok?t.g.toLocaleString("ko-KR"):`<b>${t.g.toLocaleString("ko-KR")} ✗</b>`,num(t.w)])),
       scene:S=>{ const t=run(S.v), c=bx("code",-190,0,"코드",{w:100,d:100,h:70,tone:"dark"}), B=t.map((x,i)=>bx("ts"+i,80,(i-1)*110,x.ok?"통과":"실패",{w:100,d:66,h:40,tone:x.ok?"acc":"bad"})); return {B:[c,...B],W:B.map(b=>ln(c,b)),L:[above(c,`${S.v+1}번째 코드`)]}; }},
      {n:"다시 하기",k:"직접 해보기",h:"틀린 걸 알아채면 다시 할 수 있어요",legend:"처음도 다시 할 때도 90%, 검사가 실수를 모두 잡는다고 놓고 계산했어요.",
       b:`<p>단계마다 검사를 넣고, 틀리면 그 단계만 다시 해요. 10단계짜리 일이 어떻게 달라질까요?</p>`,
       c:S=>ctl(range("다시 할 기회","re",S.re,0,3,1,S.re+"번","없음","3번"))+`<p>${S.re?`한 단계가 90%에서 ${(two(.9,S.re)*100).toFixed(S.re>1?S.re-1:0)}%로 올라 끝까지 성공할 확률이 <b>${pct(.9**10)}에서 ${(two(.9,S.re)**10*100).toFixed(S.re>1?1:0)}%</b>가 됐어요.`:"다시 할 기회가 없으면 35%뿐이에요. 한 번만 늘려 보세요."}</p><p>검사가 실수를 놓치거나 같은 실수를 되풀이하면 이만큼 좋아지지 않아요.</p>`,
       scene:S=>{ const p=[.9**10,two(.9,S.re)**10], B=p.map((v,i)=>({id:"rt"+i,x:-130+i*160,y:-45,z:0,w:96,d:90,h:8+v*170,tone:i?"acc":"",grow:1})); return {B,L:[above(B[0],`검사 없이 ${pct(p[0])}`,{tone:"mute"}),above(B[1],`검사 + 다시 하기 ${(p[1]*100).toFixed(S.re>1?1:0)}%`)]}; }},
      {n:"중간 저장",k:"직접 해보기",h:"처음부터 다시 하지 않으려면",
       b:`<p>9단계 일을 하다 실패했어요. <b>저장해 둔 자리</b>가 있으면 거기서부터 이어 가요. 노란 동전이 저장한 곳이에요.</p>`,
       c:S=>ctl(picks("저장","c",["안 함","3단계마다","매 단계"],S.c)+`<div style="height:10px"></div>`+range("실패한 단계","f",S.f,2,9,1,S.f+"단계","2","9"))+`<p>${lost(S)?`이미 한 <b>${lost(S)}단계</b>를 버리고 다시 해야 해요.`:"잃은 것 없이 실패한 단계만 다시 하면 돼요."}</p>`,
       scene:S=>{ const c=STEP[S.c], d=S.f-1, keep=c?d-d%c:0, B=[]; for(let i=1;i<=9;i++){ const b={id:"cp"+i,x:(i-5)*70-30,y:-30,z:0,w:60,d:60,h:i<=S.f?40:10,face:i<=S.f?String(i):"",tone:i===S.f?"bad":i<=keep?"acc":i<S.f?"":"ghost"}; B.push(b); if(c&&i<=keep&&i%c===0) B.push({id:"coin"+i,x:b.x+14,y:-16,z:b.h,w:32,d:32,h:9,...CYL,tone:"sun"}); } return {B,L:[above(B.find(b=>b.id==="cp"+S.f),"실패",{tone:"bad"})]}; }}
    ]};
})();

/* ═════════ 5. 여럿이 나눠 일하기 ═════════ */
const L5=(()=>{
  const PAGES=12, time=w=>20+Math.ceil(PAGES/w)*10+10+3*(w-1), work=w=>20+PAGES*10+10+3*(w-1), VN=[1,3,5,9];
  const C=(n,k)=>{ let r=1; for(let i=1;i<=k;i++) r=r*(n-k+i)/i; return r; }, dist=(n,p)=>Array.from({length:n+1},(_,k)=>C(n,k)*p**k*(1-p)**(n-k)), major=(n,p)=>sum(dist(n,p).slice((n+1)/2));
  const PH=["일 받기","나눠 주기","각자 하기","모으기"], same=S=>S.c/100*.7+(1-S.c/100)*major(5,.7), lines=S=>S.hub?S.n-1:S.n*(S.n-1)/2;
  return {id:"team",title:"여럿이 나눠 일하기",sub:"에이전트를 늘리면 좋아지는 것과 비싸지는 것을 함께 봐요.",legend:CALC,
    init:()=>({step:0,solo:0,ph:0,w:3,p:70,v:1,c:40,n:5,hub:0}), enter:S=>{ S.ph=0; },
    acts:{next:S=>{ S.ph=(S.ph+1)%4; }},
    goals:[["따로 둔 책상의 장점",0],["감독과 일꾼",1],["빨라지는 데도 한계가 있는 이유",2],["투표가 통하는 조건",4],["늘어나는 연락 비용",6]],
    hud:S=>{ const s=S.step; return s===0?[["에이전트",S.solo?"3개":"1개",1],["하나가 들고 있는 일",S.solo?"1가지":"3가지",1]]:s===1?[["지금",PH[S.ph],1]]:s===2?[["걸린 시간",time(S.w)+"분",1],["들인 시간 합계",work(S.w)+"분",1]]:s===3?[["한 명",S.p+"%",0],["다수결",pct(major(VN[S.v],S.p/100)),1]]:s===4?[["한 명","70%",0],["다섯 명 투표",pct(same(S)),1]]:s===5?[["역할","3가지",1]]:[["에이전트",S.n+"개",0],["연락하는 선",lines(S)+"개",1]]; },
    steps:[
      {n:"왜 나눌까",k:"직접 해보기",h:"책상을 따로 쓰려고요",legend:EXAMPLE,
       b:`<p>한 에이전트가 자료 조사, 글쓰기, 검토를 다 맡으면 기록이 한 책상에 뒤섞여요. 나누면 <b>저마다 자기 일에 필요한 글만</b> 봐요.</p>`,
       c:S=>ctl(picks("일하는 방법","solo",["혼자","셋이 나눠서"],S.solo))+`<p>${S.solo?"책상이 깔끔해졌어요. 대신 서로 무엇을 했는지 전해 줘야 해요.":"기록이 높이 쌓였어요. 길어질수록 중요한 걸 놓치기 쉬워요."}</p>`,
       scene:S=>{ const T=["조사","글쓰기","검토"], B=[], x=i=>S.solo?(i-1)*170:0; for(let i=0;i<(S.solo?3:1);i++) B.push(bx("ag"+i,x(i),0,"에이전트",{w:124,d:96,h:44,tone:"dark"})); T.forEach((t,i)=>B.push(bx("jb"+i,x(i),0,t,{w:104,d:76,z:S.solo?44:44+i*38,h:36,tone:["","sun","acc"][i]}))); return {B,L:[]}; }},
      {n:"감독과 일꾼",k:"직접 해보기",h:"나눠 주고, 다시 모아요",legend:EXAMPLE,
       b:`<p>가장 흔한 모양이에요. <b>감독</b>이 일을 쪼개 맡기고, <b>일꾼</b>들이 저마다 해 온 결과를 감독이 합쳐요.</p>`,
       c:S=>ctl(act("next",S.ph===3?"처음부터 다시":`다음: ${PH[S.ph+1]}`))+`<p>${["감독이 ‘여행 안내서 만들기’를 받았어요.","맡길 때는 무엇을, 어디까지, 어떤 모양으로 줄지 또렷이 적어요. 일꾼은 앞의 대화를 모르니까요.","세 일꾼이 동시에 일해요. 저마다 다른 자료를 읽어요.","감독은 긴 과정이 아니라 <b>짧은 결과</b>만 받아서 하나로 합쳐요."][S.ph]}</p>`,
       scene:S=>{ const b=bx("boss",0,-130,"감독",{w:120,d:80,h:64,tone:S.ph===2?"dark":"sun"}), W=["숙소","맛집","교통"].map((t,i)=>bx("wk"+i,(i-1)*150,100,t,{w:100,d:76,tone:S.ph===2?"sun":S.ph===3?"acc":""})); return {B:[b,...W],W:W.map(w=>S.ph===3?ln(w,b,"acc"):ln(b,w,S.ph===1?"sun":"mute",{arrow:S.ph===1?1:0})),L:[above(b,PH[S.ph],{tone:S.ph===2?"mute":""})]}; }},
      {n:"동시에 일하기",k:"직접 해보기",h:"사람을 늘려도 다 빨라지진 않아요",
       b:`<p>12쪽을 한 쪽에 10분씩 써요. 계획 20분과 마무리 10분은 나눌 수 없고, 한 명 늘 때마다 <b>맞춰 보는 시간이 3분</b> 더 들어요.</p>`,
       c:S=>ctl(range("일꾼 수","w",S.w,1,6,1,S.w+"명","1","6"))+`<p>${S.w===1?"혼자 하면 150분이에요.":S.w===5?"4명일 때(69분)보다 오히려 느려졌어요. 12쪽이 딱 나뉘지 않아서예요.":`150분이 <b>${time(S.w)}분</b>으로 줄었어요. 대신 들인 시간을 모두 더하면 ${work(S.w)}분으로 늘었어요.`}</p>`,
       scene:S=>{ const K=2.6, x0=-200, B=[{id:"pl",x:x0,y:-125,z:0,w:20*K-3,d:230,h:22,tone:"dark"}], m=Math.ceil(PAGES/S.w); for(let i=0;i<PAGES;i++){ const l=i%S.w, c=Math.floor(i/S.w); B.push({id:"pg"+i,x:x0+(20+c*10)*K,y:-125+l*40,z:0,w:10*K-3,d:30,h:20,tone:"thin"}); } const e=x0+(20+m*10)*K; B.push({id:"mg",x:e,y:-125,z:0,w:(10+3*(S.w-1))*K-3,d:230,h:22,tone:"acc"}); return {B,V:[[x0+150*K,-125,0],[x0+150*K,105,0]],L:[{id:"pll",x:x0+26,y:-125,z:22,dy:-22,text:"계획",tone:"mute"},{id:"end",x:B.at(-1).x+B.at(-1).w,y:105,z:0,dy:30,text:`${time(S.w)}분에 끝`}]}; }},
      {n:"투표",k:"직접 해보기",h:"여러 번 물어 다수결로 정해요",legend:"답은 둘 중 하나이고, 저마다 따로 답한다고 놓고 계산했어요.",
       b:`<p>막대는 ‘맞힌 사람이 몇 명일까’의 확률이에요. 색칠한 쪽은 <b>절반 넘게 맞혀서</b> 다수결이 정답인 경우예요.</p>`,
       c:S=>ctl(picks("투표하는 수","v",VN.map(n=>n+"명"),S.v)+`<div style="height:10px"></div>`+range("한 명의 정답률","p",S.p,30,95,5,S.p+"%","30%","95%"))+`<p>${S.v===0?"혼자면 정답률 그대로예요. 인원을 늘려 보세요.":S.p<50?"한 명이 절반도 못 맞히면 모일수록 <b>더 나빠져요.</b>":S.p===50?"동전 던지기와 같아서 모여도 그대로예요.":`${S.p}%가 <b>${pct(major(VN[S.v],S.p/100))}</b>로 올랐어요.`}</p>`,
       scene:S=>{ const n=VN[S.v], d=dist(n,S.p/100), sp=n>5?58:84, w=sp-16, B=d.map((v,k)=>({id:"vt"+k,x:(k-n/2)*sp-w/2,y:-30,z:0,w,d:60,h:28+v*200,face:String(k),fs:20,tone:k>n/2?"acc":"",grow:1,delay:k*30})); const t=argmax(d); return {B,L:[above(B[t],`${t}명 맞힘 ${pct(d[t])}`)]}; }},
      {n:"같은 실수",k:"직접 해보기",h:"다 같이 틀리면 소용없어요",
       b:`<p>투표는 <b>서로 다르게 틀릴 때</b>만 통해요. 같은 모델에게 같은 말로 다섯 번 물으면 같은 실수를 하기 쉬워요.</p>`,
       c:S=>ctl(range("다섯이 한 답을 함께 따라가는 비율","c",S.c,0,100,10,S.c+"%","제각각","늘 똑같이"))+`<p>${S.c===100?"다섯 명이지만 한 명에게 물은 것과 같아요. 비용만 다섯 배예요.":S.c===0?"저마다 따로 생각할 때가 가장 좋아요.":`나머지 ${100-S.c}%는 저마다 따로 답해요. 함께 따라갈수록 투표의 이득이 줄어요.`}</p><p>자료, 질문 방식, 모델을 다르게 하면 덜 겹쳐요.</p>`,
       scene:S=>{ const p=[.7,same(S)], B=p.map((v,i)=>({id:"sm"+i,x:-130+i*160,y:-45,z:0,w:96,d:90,h:v*190,tone:i?"acc":"",grow:1})); return {B,L:[above(B[0],"한 명 70%",{tone:"mute"}),above(B[1],`다섯 명 ${(p[1]*100).toFixed(1)}%`)]}; }},
      {n:"토론",k:"원리",h:"반대편을 일부러 둬요",legend:EXAMPLE,
       b:`<p>한쪽은 답을 내고, 다른 쪽은 <b>약점만 찾아요.</b> 심판은 두 말을 듣고 정해요. 혼자서는 못 본 빈틈이 드러나요.</p><p>다만 모델은 상대 말에 쉽게 동의하기도 해요. 심판에게는 누가 말했는지보다 <b>근거를 보라</b>고 해야 해요.</p>`,
       scene:()=>{ const a=bx("pro",-130,-70,"제안",{w:110,d:80,tone:"acc"}), b=bx("con",110,-70,"반박",{w:110,d:80,tone:"sun"}), j=bx("jdg",-10,120,"심판",{w:110,d:80,h:60,tone:"dark"}); return {B:[a,b,j],W:[ln(a,b),ln(a,j),ln(b,j)],L:[above(a,"이게 답이에요"),above(b,"여기가 약해요",{tone:"sun"})]}; }},
      {n:"연락 비용",k:"직접 해보기",h:"모두가 모두와 이야기하면",legend:"선의 수는 실제로 센 값이에요.",
       b:`<p>서로 다 연락하면 선이 아주 빠르게 늘어요. 주고받는 글도 모두 토큰이에요.</p>`,
       c:S=>ctl(picks("연락 방법","hub",["모두가 서로","감독을 거쳐"],S.hub)+`<div style="height:10px"></div>`+range("에이전트 수","n",S.n,2,8,1,S.n+"개","2","8"))+`<p>${S.hub?`감독 하나와 이어지면 <b>${lines(S)}개</b>예요. 대신 감독이 막히면 모두 멈춰요.`:`${S.n} × ${S.n-1} ÷ 2 = <b>${lines(S)}개</b>예요.`}</p>`,
       r:`하나로 충분한지 먼저 확인하고, 일이 뚜렷이 나뉠 때만 늘리는 게 좋아요.`,
       scene:S=>{ const m=S.hub?S.n-1:S.n, B=Array.from({length:S.n},(_,i)=>{ if(S.hub&&i===S.n-1) return bx("nd"+i,0,0,"",{w:66,d:66,h:50,tone:"sun"}); const a=i/m*2*Math.PI+.4; return bx("nd"+i,Math.cos(a)*165,Math.sin(a)*165,"",{w:52,d:52,h:32,tone:"acc"}); }), W=[]; if(S.hub) for(let i=0;i<m;i++) W.push({from:"nd"+i,to:"nd"+(S.n-1),tone:"solid"}); else for(let i=0;i<m;i++) for(let j=i+1;j<m;j++) W.push({from:"nd"+i,to:"nd"+j,tone:"solid"}); return {B,W,V:[[190,190,0],[-190,-190,40]],L:S.hub?[above(B.at(-1),"감독",{tone:"sun"})]:[]}; }}
    ]};
})();

/* ═════════ 6. 안전하게 맡기기 ═════════ */
const L6=(()=>{
  const CAN=["파일 읽기","파일 고치기","메일 보내기","결제하기"], LV=[1,2,4];
  const DO=[["글 요약하기",1,0],["내 파일 고치기",1,0],["메일 보내기",0,1],["파일 지우기",0,0],["물건 결제하기",0,1]], need=a=>!a[1]||!!a[2];
  const cost=i=>1.5+.5*i, spent=n=>sum(Array.from({length:n},(_,i)=>cost(i))), MAXT=7;
  const bad=S=>S.pv&&S.st&&S.sd, pass=n=>1000*.3**n;
  const tog=(l,k,S)=>picks(l,k,["막기","허용"],S[k]);
  return {id:"safe",title:"안전하게 맡기기",sub:"에이전트가 실수하거나 속아도 큰일이 나지 않게 울타리를 쳐요.",legend:EXAMPLE,
    init:()=>({step:0,lv:0,mk:0,pv:1,st:1,sd:1,a:2,ans:0,b:15,turn:0,why:"",ver:1,hi:1,ly:2}), enter:S=>{ S.ans=0; S.turn=0; S.why=""; S.ver=S.hi=1; },
    changed:(S,k)=>{ if(k==="a") S.ans=0; if(k==="b"){ S.turn=0; S.why=""; } },
    acts:{yes:S=>{ S.ans=1; }, no:S=>{ S.ans=2; }, edit:S=>{ S.ver=Math.min(5,S.ver+1); S.hi=S.ver; }, undo:S=>{ S.ver=Math.max(1,S.ver-1); },
      spend:S=>{ if(S.why) { S.turn=0; S.why=""; return; } if(spent(S.turn+1)>S.b){ S.why="예산"; return false; } if(S.turn>=MAXT){ S.why="횟수"; return false; } S.turn++; }},
    goals:[["꼭 필요한 권한만 주기",0],["남의 글에 속는 이유",1],["위험한 세 가지 조합 끊기",2],["사람이 확인할 일 고르기",3],["예산, 되돌리기, 여러 겹",6]],
    hud:S=>{ const s=S.step; return s===0?[["할 수 있는 일",LV[S.lv]+"가지",1]]:s===1?[["낯선 글",S.mk?"자료라고 표시":"그냥 섞음",1]]:s===2?[["켜진 조건",S.pv+S.st+S.sd+" / 3",1],["자료가 샐 길",bad(S)?"열림":"끊김",1]]:s===3?[["사람 확인",need(DO[S.a])?"필요":"없이 진행",1],["상태",need(DO[S.a])?["기다리는 중","실행함","취소함"][S.ans]:"실행함",1]]:s===4?[["쓴 양",spent(S.turn).toFixed(1)+"천 토큰",1],["예산",S.b+"천 토큰",0]]:s===5?[["지금 판",S.ver+"번",1],["저장된 판",S.hi+"개",0]]:[["겹",S.ly+"개",0],["평균 통과",num(pass(S.ly))+"건",1]]; },
    steps:[
      {n:"권한",k:"직접 해보기",h:"꼭 필요한 만큼만 쥐여 줘요",
       b:`<p>에이전트는 쥐여 준 도구로만 움직일 수 있어요. 문서를 요약하는 일이라면 <b>읽기만</b> 되면 충분해요.</p>`,
       c:S=>ctl(picks("권한","lv",["읽기만","고치기까지","전부"],S.lv))+`<p>${["잘못돼도 망가지는 게 없어요.","실수하면 파일이 바뀔 수 있어요. 되돌릴 방법을 준비해 두세요.","엉뚱한 메일이나 결제까지 일어날 수 있어요. 정말 필요한지 다시 생각해 보세요."][S.lv]}</p>`,
       scene:S=>{ const m=bx("llm",-170,0,"에이전트",{w:130,d:110,h:84,tone:"dark"}), B=CAN.map((t,i)=>{ const on=i<LV[S.lv]; return bx("cn"+i,110,(i-1.5)*100,t,{w:130,d:56,h:38,tone:on?(i>1?"bad":i?"sun":"acc"):"ghost"}); }); return {B:[m,...B],W:B.slice(0,LV[S.lv]).map(b=>ln(m,b)),L:[]}; }},
      {n:"끼어든 지시",k:"직접 해보기",h:"읽은 글이 지시처럼 보일 수 있어요",
       b:`<p>웹 글을 요약하라고 했는데, 그 글 속에 누군가 ‘메일을 보내라’라고 적어 뒀어요. 모델에게는 <b>내 말도 남의 글도 이어진 글</b>이라 헷갈릴 수 있어요. 이걸 프롬프트 인젝션이라고 해요.</p>`,
       c:S=>ctl(picks("웹 글을 넣는 방법","mk",["그냥 섞기","자료라고 표시하기"],S.mk))+`<p>${S.mk?"‘여기는 읽을 자료이고 지시가 아니다’라고 알려 주면 덜 속아요. 하지만 <b>완전히 막지는 못해요.</b> 다음 단계의 방법이 더 필요해요.":"빨간 글이 내 지시와 나란히 있어요. 모델이 따를 위험이 커요."}</p>`,
       scene:S=>{ const r=row([{t:"요약해 줘",tone:"acc"},"맛집 소개",{t:"메일을 보내라",tone:"bad"},"영업 시간"],{gap:S.mk?14:8,z:S.mk?22:0}); if(S.mk) r[0].x-=44; const a=r[1].x-14, e=r[3].x+r[3].w+14; return {B:[...(S.mk?[{id:"fence",x:a,y:-50,z:0,w:e-a,d:100,h:22,tone:"dark",face:"읽을 자료",fs:16}]:[]),...r.map((b,i)=>i||!S.mk?b:{...b,z:0})],L:[above(r[0],"내 지시",S.mk?{z:46}:{}),above(r[2],"남이 쓴 글",{tone:"bad"})]}; }},
      {n:"세 가지 조합",k:"직접 해보기",h:"셋이 모이면 자료가 샐 수 있어요",
       b:`<p>개인 자료를 볼 수 있고, 낯선 글을 읽고, 밖으로 보낼 수도 있으면 속았을 때 자료가 나가요. <b>하나만 끊어도 이 길이 막혀요.</b></p>`,
       c:S=>ctl(tog("개인 자료 보기","pv",S)+tog("낯선 글 읽기","st",S)+tog("밖으로 보내기","sd",S))+`<p>${bad(S)?"셋이 다 켜져서 길이 이어졌어요. 하나를 막아 보세요.":"낯선 글에 속아 자료를 내보내는 길이 끊겼어요. 모델의 다른 실수까지 막은 건 아니에요."}</p>`,
       scene:S=>{ const a=bx("pv",-235,-75,"개인 자료",{w:116,d:70,tone:S.pv?"acc":"ghost"}), b=bx("st",-235,75,"낯선 글",{w:116,d:70,tone:S.st?"bad":"ghost"}), m=bx("llm",10,0,"LLM",{w:110,d:100,h:84,tone:"dark",fs:28}), o=bx("sd",245,0,"밖으로",{w:110,d:80,tone:S.sd?"sun":"ghost"}), t=bad(S)?"bad":"solid"; return {B:[a,b,m,o],W:[...(S.pv?[ln(a,m,t)]:[]),...(S.st?[ln(b,m,t)]:[]),...(S.sd?[ln(m,o,t)]:[])],L:[low(o,bad(S)?"자료가 샐 수 있어요":"이 길은 막혔어요",bad(S)?"bad":"")]}; }},
      {n:"사람 확인",k:"직접 해보기",h:"되돌릴 수 없으면 먼저 물어요",
       b:`<p>모든 일을 물으면 귀찮아서 안 읽고 누르게 돼요. <b>되돌릴 수 없거나 남에게 영향을 주는 일</b>만 골라 물어요.</p>`,
       c:S=>{ const a=DO[S.a]; return ctl(picks("하려는 일","a",DO.map(d=>d[0]),S.a)+(need(a)&&!S.ans?`<div style="height:10px"></div>`+act("yes","내용을 보고 허락하기")+act("no","취소하기",1):""))+`<p>되돌리기: <b>${a[1]?"쉬움":"어려움"}</b> · 남에게 영향: <b>${a[2]?"있음":"없음"}</b></p>`; },
       scene:S=>{ const a=DO[S.a], n=need(a), go=!n||S.ans===1, p=bx("plan",-210,0,"하려는 일",{d:76}), h=bx("human",0,0,n?"사람":"바로",{w:96,d:96,h:n?80:14,tone:n?"sun":"ghost",fs:n?21:14}), r=bx("run",210,0,"실행",{w:100,d:76,tone:go?"acc":S.ans===2?"bad":"ghost"}); if(!n) h.face=""; return {B:[p,...(n?[h]:[]),r],W:n?[ln(p,h),...(go?[ln(h,r)]:[])]:[ln(p,r)],L:[n?above(h,["허락을 기다려요","허락했어요","취소했어요"][S.ans],{tone:S.ans===2?"bad":S.ans?"":"sun"}):{id:"dir",x:0,y:0,z:0,dy:-30,text:"묻지 않고 진행"}]}; }},
      {n:"예산",k:"직접 해보기",h:"쓸 수 있는 양을 미리 정해요",legend:"바퀴마다 1.5, 2, 2.5…천 토큰씩 쓴다고 놓고 실제로 더했어요.",
       b:`<p>고장 난 고리가 밤새 돌면 큰돈이 나가요. 쓸 양과 횟수를 <b>프로그램 쪽에서</b> 막아요. 모델에게 부탁하는 것만으로는 부족해요.</p>`,
       c:S=>ctl(range("예산","b",S.b,5,30,5,S.b+"천 토큰","적게","많이")+`<div style="height:8px"></div>`+playBtn("spend",S.why?"다시 돌리기":"에이전트 돌리기",500))+`<p>${S.why?`${S.turn}바퀴를 돌고 <b>${S.why==="예산"?"예산이 모자라서":"횟수 제한 7번에 걸려서"}</b> 멈췄어요. 그때까지 한 일은 저장하고 사람에게 알려요.`:"막대가 벽에 닿기 전에 멈추는지 보세요."}</p>`,
       scene:S=>{ const K=13, W=S.b*K, x0=-195; let at=x0; const B=[{id:"tray",x:x0,y:-50,z:0,w:W,d:100,h:14,tone:"thin"},{id:"wall",x:x0+W,y:-50,z:0,w:14,d:100,h:70,tone:S.why==="예산"?"bad":"dark"}]; for(let i=0;i<S.turn;i++){ const w=cost(i)*K; B.push({id:"sp"+i,x:at,y:-32,z:14,w:w-3,d:64,h:32,tone:i===S.turn-1?"sun":""}); at+=w; } return {B,V:[[x0+30*K+14,50,0],[x0+30*K+14,-50,70]],L:[above(B[1],S.why?"멈춤":"예산",{tone:S.why?"bad":"mute"})]}; }},
      {n:"되돌리기",k:"직접 해보기",h:"바꾸기 전 모습을 남겨요",
       b:`<p>에이전트가 고칠 때마다 이전 판을 저장해 두면, 잘못돼도 <b>한 칸 뒤로</b> 가면 돼요. 코드라면 고칠 때마다 Git에 저장(커밋)해 두면 돼요.</p>`,
       c:S=>ctl((S.ver<5?act("edit","에이전트가 한 번 더 고치기"):"")+(S.ver>1?act("undo","하나 되돌리기",1):""))+`<p>${S.ver<S.hi?`${S.ver}번 판으로 돌아왔어요. 점선은 되돌린 내용이에요. 여기서 다시 고치면 새 판이 그 자리에 와요.`:S.ver===1?"지금은 처음 파일이에요. 몇 번 고쳐 보세요.":`${S.ver}번째 판까지 저장됐어요.`}</p>`,
       scene:S=>{ const B=Array.from({length:S.hi},(_,i)=>({id:"vr"+i,x:-95,y:-65,z:i*36,w:190,d:130,h:32,face:i?`${i+1}번 판`:"처음 파일",fs:20,tone:i+1===S.ver?"sun":i+1>S.ver?"ghost":""})); return {B,V:[[95,-65,170]],L:[{id:"now",x:95,y:65,z:(S.ver-1)*36+16,dy:0,text:"지금",tone:"sun"}]}; }},
      {n:"여러 겹",k:"직접 해보기",h:"벽 하나는 뚫려도 여럿은 어려워요",legend:"한 겹이 70%를 막고 서로 따로 움직인다고 놓고 계산했어요.",
       b:`<p>완벽한 방법은 없어요. 그래서 <b>권한, 입력 검사, 사람 확인, 예산</b>을 겹쳐 둬요. 나쁜 시도 1,000건이 들어온다고 해 봐요.</p>`,
       c:S=>ctl(range("겹의 수","ly",S.ly,0,4,1,S.ly+"겹","없음","4겹"))+`<p>${S.ly?`${S.ly}겹을 지나면 평균 <b>${num(pass(S.ly))}건</b>쯤만 남아요.`:"막는 것이 없어서 1,000건이 모두 지나가요."} 뚫릴 가능성이 아주 없어지지는 않으니, 마지막에는 되돌릴 수 있어야 해요.</p>`,
       scene:S=>{ const N=["권한","검사","확인","예산"], B=[{id:"atk",x:-260,y:-40,z:0,w:80,d:80,h:80,tone:"bad",face:"시도"}], L=[above(B[0],"1,000건",{tone:"bad"})]; for(let i=0;i<4;i++){ const on=i<S.ly, b={id:"ly"+i,x:-130+i*105,y:-60,z:0,w:26,d:120,h:on?88:8,tone:on?"acc":"ghost"}; B.push(b); if(on) L.push(above(b,`${N[i]}: ${num(pass(i+1))}건`,{tone:i===S.ly-1?"":"mute"})); } B.push({id:"lost",x:290,y:-35,z:0,w:70,d:70,h:6+pass(S.ly)*.08,tone:"sun",grow:1}); return {B,W:[{p:[[-176,0,2],[284,0,2]],tone:"mute",arrow:1}],L}; }}
    ]};
})();

startApp("agent",[L1,L2,L3,L4,L5,L6]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
