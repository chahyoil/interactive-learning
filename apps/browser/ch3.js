"use strict";
/* ═════════ 3장 자바스크립트와 이벤트 ═════════ */

// 새 부품: 코드 창. lines(줄 목록), at(밝게 보일 줄 번호, 0부터)
ART.browser3Code=(w,d,h,o)=>{
  const rows=o.lines||[], n=Math.max(1,rows.length), g=(h-14)/n, vis=t=>[...t].reduce((a,c)=>a+(c.charCodeAt(0)>255?1.7:1),0), wide=Math.max(8,...rows.map(vis))+3, fs=Math.min(12.5,g*.62,w*.88/(wide*.6));
  let s=cube(0,0,0,w,d,h,MAT.navy)+onF(w*.03,h*.05,w*.94,h*.9,d,"#101a30");
  rows.forEach((t,i)=>{ const z=h-9-(i+1)*g, hot=i===o.at;
    if(hot) s+=onF(w*.035,z+g*.04,w*.93,g*.92,d,"rgba(255,201,77,.38)");
    s+=`<text class="w mono" transform="matrix(${[C,.5,0,1].map(v=>v.toFixed(4)).join(" ")} ${P(w*.06,d,z+g*.5).map(v=>v.toFixed(1)).join(" ")})" font-size="${fs.toFixed(1)}" style="fill:${hot?"#fff":"#aebbd1"};text-anchor:start">${esc(`${i+1}  ${t}`)}</text>`;
  });
  return s;
};
SIZE.browser3Code=[290,24,140];

const [CALLSTACK,EVENTLOOP,TASKS,JSENGINE,DOMEVENT]=(()=>{
  /* ───────── 공통: 작은 실행 모형 ─────────
     코드 한 줄 한 줄을 정말로 따라 하며 스택, 작은 일 줄, 큰 일 줄(콜백 큐)의 모습을 기록해요.
     규칙: 스택이 비면 작은 일을 전부, 그다음 큰 일을 하나 꺼내요. */
  const sL=(t,ln)=>({k:"log",t,ln}), sC=(f,ln)=>({k:"call",f,ln}), sT=(f,ms,ln)=>({k:"timer",f,ms,ln}), sM=(f,ln)=>({k:"then",f,ln}),
    sA=(f,ln)=>({k:"await",f,ln}), sW=(ms,ln)=>({k:"work",ms,ln}), sS=(v,val,ln)=>({k:"set",v,val,ln}), sV=(v,ln)=>({k:"logv",v,ln});
  const run=(Pg,o={})=>{
    const F=Pg.fns, T=[], out=[], vars={}, stack=[], micro=[], web=[], macro=[]; let now=0, sq=0, ln=-1, pend=1;
    const nm=f=>F[f].label||f;
    const snap=(msg,k="",fn="")=>T.push({k,fn,msg,ln,now,stack:stack.map(f=>f.n),micro:micro.map(m=>m.n),macro:macro.map(m=>m.n),web:web.map(w=>({n:w.n,ms:w.ms})),out:[...out]});
    const enter=(f,msg)=>{ if(F[f].ln!=null) ln=F[f].ln; stack.push({n:nm(f),s:F[f].s,pc:0}); snap(msg,"enter",f); };
    enter("main","코드가 시작돼요. main이 스택에 올라가요");
    for(let g=0;g<400;g++){
      const f=stack.at(-1);
      if(f){
        if(f.pc>=f.s.length){ stack.pop(); snap(`${f.n} 끝: 스택에서 빠져요`,"pop"); continue; }
        const s=f.s[f.pc++]; ln=s.ln??ln;
        if(s.k==="log"){ out.push(s.t); snap(`출력: ${s.t}`,"log"); }
        else if(s.k==="call") enter(s.f,`${nm(s.f)} 호출: 스택 위에 쌓여요`);
        else if(s.k==="timer"){ web.push({f:s.f,n:nm(s.f),ms:s.ms,due:now+s.ms,sq:sq++}); snap(`타이머 ${nm(s.f)}(${s.ms}ms)를 브라우저에 맡겨요`,"timer"); }
        else if(s.k==="then"){ micro.push({f:s.f,n:nm(s.f)}); snap(`작은 일 줄에 ${nm(s.f)} 추가`,"then"); }
        else if(s.k==="await"){ micro.push({f:s.f,n:nm(s.f)}); f.pc=f.s.length; snap(`await: 나머지 줄 ${nm(s.f)}은 작은 일로 맡기고 나가요`,"then"); }
        else if(s.k==="work"){ now+=s.ms; snap(`긴 계산 ${s.ms}ms: 스택이 계속 차 있어요`,"work"); }
        else if(s.k==="set"){ vars[s.v]=s.val; snap(`${s.v}에 ${s.val} 저장`,"set"); }
        else if(s.k==="logv"){ out.push(vars[s.v]); snap(`출력: ${vars[s.v]}`,"log"); }
        continue;
      }
      if(micro.length){ const m=micro.shift(); enter(m.f,`스택이 비었어요. 작은 일 꺼냄: ${m.n}`); continue; }
      if(o.paint&&pend){ pend=0; snap("그릴 기회: 큰 일 하나가 끝났어요","paint"); continue; }
      const due=web.filter(w=>w.due<=now).sort((a,b)=>a.due-b.due||a.sq-b.sq);
      if(due.length){ for(const w of due){ web.splice(web.indexOf(w),1); macro.push(w); } snap(`시간이 된 타이머 ${due.map(w=>w.n).join(", ")}가 콜백 큐로 와요`,"queue"); continue; }
      if(macro.length){ const w=macro.shift(); pend=1; enter(w.f,`큰 일 꺼냄: ${w.n}`); continue; }
      if(web.length){ now=Math.min(...web.map(w=>w.due)); snap(`${now}ms가 지났어요`,"time"); continue; }
      snap("할 일이 다 끝났어요","end"); break;
    }
    return T;
  };
  const join=a=>a.join(" → ");
  // 정답 하나와 틀린 보기를 섞어요(rot만큼 돌려서 정답 자리를 바꿔요)
  const pr=(Pg,wrong,rot,o)=>{ const T=run(Pg,o), c=join(T.at(-1).out), a=[c,...wrong.filter(w=>w!==c)]; for(let i=0;i<rot;i++) a.push(a.shift()); return {Pg,T,a,ans:a.indexOf(c)}; };
  const verdict=(S,X)=>S.pk<0?"먼저 하나 골라 보세요.":S.pk===X.ans?"<b>맞아요!</b> 한 걸음씩 눌러 확인해 봐요.":"<b>아니에요.</b> 한 걸음씩 눌러 어디서 달라지는지 찾아봐요.";

  // 실행 장면: 코드 창, 스택, (큰 일 줄, 작은 일 줄, 브라우저가 기다리는 곳), 출력
  const world=(Pg,sn,o={})=>{
    const B=[], L=[], W=[], n=Pg.lines.length;
    B.push(part("browser3Code","code",-225,-5,{lines:Pg.lines,at:sn.ln,h:Math.max(84,n*19+16)}));
    const base=part("pad","sbase",20,0,{w:120,d:80,h:6}); B.push(base);
    sn.stack.forEach((t,i)=>B.push(part("pack","fr"+i+t,20,0,{z:6+i*27,w:104,d:60,h:25,text:t,m:i===sn.stack.length-1?"sun":"card"})));
    L.push(under(base,"스택"));
    const zone=(id,cy,txt,list,m)=>{ B.push(part("pad","z"+id,235,cy,{w:170,d:56,h:6})); L.push({id:"zl"+id,x:235,y:cy-46,z:0,dy:-8,text:txt,tone:"mute"}); list.slice(0,3).forEach((it,i)=>B.push(part("pack","it"+it.n,183+i*56,cy,{z:6,w:50,d:40,h:22,text:it.n,m}))); };
    if(o.q){ if(o.web) zone("w",-110,"브라우저가 기다려요",sn.web,"violet"); if(o.micro) zone("m",-25,"작은 일 줄",sn.micro.map(n=>({n})),"green"); zone("k",60,o.q===2?"큰 일 줄":"콜백 큐",sn.macro.map(n=>({n})),"sun"); }
    sn.out.forEach((t,i)=>B.push(part("pack","o"+i,-150+i*60,150,{w:54,d:40,h:22,text:String(t),m:"green"})));
    L.push({id:"ol",x:-205,y:150,z:0,dy:-4,text:"출력",tone:"sun"});
    if(o.screen) B.push(part("monitor","scr",205,150,{icon:sn.k==="paint"?"photo":"clock",c:sn.k==="paint"?"#7cc4ff":"#8a99ad"})),L.push({id:"sl",x:205,y:178,z:0,dy:34,text:sn.k==="paint"?"화면이 그려져요":"화면",tone:sn.k==="paint"?"ok":"mute"});
    return {B,L,W,V:[[-345,-5,150],[330,150,0],[330,-130,0]]};
  };
  const nav=two=>two?act("next","한 걸음 →")+act("rst","처음으로",1):act("prev","← 뒤로",1)+act("next","한 걸음 →")+playBtn("auto","저절로",900)+act("rst","처음으로",1);
  const walker=len=>({next:S=>{ S.t=Math.min(len(S)-1,S.t+1); }, prev:S=>{ S.t=Math.max(0,S.t-1); }, rst:S=>{ S.t=0; }, auto:S=>{ if(S.t>=len(S)-1) return false; S.t++; return S.t<len(S)-1; }});
  const at=(T,t)=>T[Math.min(T.length-1,t)];
  const strip=(n,job=120,x0=-190,y=0,tiles=0)=>{ const ch=job/n, sc=3, B=[]; let x=x0; for(let i=0;i<n;i++){ const w=Math.max(6,ch*sc); B.push(part("bar","ck"+i,x+w/2,y,{w:w-3,d:40,h:18,m:i%2?"acc":"sun"})); x+=w+(i<n-1?sc:0); } return B; };
  const speed=ms=>Math.floor(ms/16.7);

  /* ═════════ 1. 호출 스택 ═════════ */
  const P_ST={lines:['function c(){ log("c"); }','function b(){ c(); log("b"); }','function a(){ b(); log("a"); }','a();'],
    fns:{main:{label:"main",s:[sC("a",3)]},a:{label:"a()",ln:2,s:[sC("b",2),sL("a",2)]},b:{label:"b()",ln:1,s:[sC("c",1),sL("b",1)]},c:{label:"c()",ln:0,s:[sL("c",0)]}}};
  const P_OR={lines:['function pay(){ log("결제"); }','function ship(){ log("배송"); }','function order(){','  log("주문"); pay(); ship();','}','order(); log("끝");'],
    fns:{main:{label:"main",s:[sC("order",5),sL("끝",5)]},order:{label:"order()",ln:2,s:[sL("주문",3),sC("pay",3),sC("ship",3)]},pay:{label:"pay()",ln:0,s:[sL("결제",0)]},ship:{label:"ship()",ln:1,s:[sL("배송",1)]}}};
  const T_ST=run(P_ST), X_OR=pr(P_OR,["결제 → 배송 → 주문 → 끝","주문 → 끝 → 결제 → 배송"],1);
  const CAP=10, down=S=>{ const need=S.base?S.n+2:Infinity; return {need,over:need>CAP,shown:Math.min(need,CAP)}; };
  const TRACE=["JSON.parse (&lt;anonymous&gt;)","readName (app.js:2)","show (app.js:4)","onClick (app.js:5)"];
  const P_TR={lines:["function readName(s){","  return JSON.parse(s).name;","}","function show(s){ log(readName(s)); }","function onClick(){ show(\"{이름\"); }","button.onclick = onClick;"]};
  const WHO=["onClick","readName","JSON.parse"], WHOLN=[4,0,1];
  const callstack={id:"call-stack",title:"한 번에 한 가지 일",sub:"자바스크립트는 요리사가 한 명뿐인 주방과 같아요.",legend:SIM,key:"호출 스택 call stack 스택 오버플로 재귀 긴 작업 개발자 도구 스택 기록",
    init:()=>({step:0,t:0,pk:-1,n:3,base:1,k:4,who:-1,m:60}),
    enter:S=>{ S.t=0; S.pk=-1; S.who=-1; },
    acts:walker(S=>S.step===1?T_ST.length:X_OR.T.length),
    goals:[["스택에 쌓이고 빠지는 순서",1],["스택이 넘치는 때",3],["긴 일이 화면을 멈추는 까닭",4],["스택 기록 읽기",5],["시간이 간 곳 찾기",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["한 번에 하는 일","1개",0]];
      if(s===1||s===2){ const sn=at(s===1?T_ST:X_OR.T,S.t); return [["스택 높이",sn.stack.length+"칸",1],["출력",sn.out.join(" ")||"–",0]]; }
      if(s===3){ const d=down(S); return [["필요한 칸",d.over?"한도 넘음":d.need+"칸",1],["그림의 한도",CAP+"칸",0]]; }
      if(s===4){ const t=S.k*12.5; return [["걸린 시간",num1(t)+"ms",1],["못 그린 장면",speed(t)+"장",speed(t)?1:0]]; }
      if(s===5) return [["스택 기록","4줄",0],["고른 답",S.who<0?"–":WHO[S.who],S.who<0?0:1]];
      const t=12+S.m*.2; return [["한 프레임 합계",num1(t)+"ms",1],["예산","16.7ms",0]]; },
    steps:[
      {n:"한 줄기",k:"개념",h:"요리사는 한 명뿐이에요",legend:EX,
       b:`<p>자바스크립트는 한 번에 <b>한 가지 일</b>만 해요. 요리사가 한 명인 주방과 같아요. 지금 하는 일을 접시탑처럼 쌓아 두는데, 이게 <b>호출 스택</b>이에요.</p><p>함수를 부르면 접시가 얹히고, 끝나면 맨 위부터 빠져요.</p>`,
       scene:()=>{ const cook=part("person","cook",-170,0,{w:44,d:44,h:76,m:"sun"}), base=part("pad","sbase",60,0,{w:120,d:80,h:6}), fr=["main","a()","b()"].map((t,i)=>part("pack","fr"+i+t,60,0,{z:6+i*27,w:104,d:60,h:25,text:t,m:i===2?"sun":"card"}));
         return {B:[cook,base,...fr],L:[under(cook,"요리사 한 명"),above(fr[2],"지금 하는 일",{tone:"sun"}),under(base,"스택")],W:[{...link(cook,base),flow:go2(1.8)}],V:[[60,0,120]]}; }},
      {n:"쌓고 빼기",k:"직접 해보기",h:"함수가 쌓이고 빠져요",
       b:`<p>코드는 4줄이에요. <b>한 걸음</b>을 눌러 접시가 쌓이고 빠지는 순서를 따라가 보세요.</p>`,
       c:S=>ctl(nav())+`<p><b>${at(T_ST,S.t).msg}</b></p>`,
       r:`먼저 쌓인 main이 가장 나중에 빠져요. 나중에 들어온 것이 먼저 나가요.`,
       scene:S=>world(P_ST,at(T_ST,S.t),{})},
      {n:"맞혀 보기",k:"직접 해보기",h:"출력 순서를 맞혀요",
       b:`<p>이번에는 먼저 맞혀 봐요. 코드를 읽고 <b>출력되는 순서</b>를 골라 보세요.</p>`,
       c:S=>ctl(picks("어떤 순서로 나올까요?","pk",X_OR.a,S.pk)+GAP+nav(1))+`<p>${verdict(S,X_OR)}</p><p>${at(X_OR.T,S.t).msg}</p>`,
       scene:S=>world(P_OR,at(X_OR.T,S.t),{})},
      {n:"넘침",k:"직접 해보기",h:"너무 깊이 쌓으면 넘쳐요",legend:"그림의 스택은 10칸으로 줄여 그렸어요. 실제 한도는 훨씬 커요.",
       b:`<p>함수가 자기 자신을 부르면 접시가 계속 쌓여요. 멈추는 조건이 없거나 너무 깊으면 접시탑이 <b>넘쳐요</b>.</p>`,
       c:S=>{ const d=down(S); return ctl(range("시작 숫자 n","n",S.n,1,12,1,S.n,"1","12")+picks("멈출 조건","base",["없음","n이 0이면 멈춤"],S.base))+`<p>${d.over?`<b>스택이 넘쳤어요!</b> ${S.base?`n=${S.n}이면 ${d.need}칸이 필요한데 한도는 ${CAP}칸이에요.`:"멈출 조건이 없어서 n이 얼마든 끝없이 쌓여요."}`:`${d.need}칸까지 쌓였다가 하나씩 빠져요. 한도 ${CAP}칸 안이에요.`}</p>`; },
       r:`실제 한도는 브라우저와 함수마다 달라요. 보통 수천에서 만 칸쯤이고, 넘치면 RangeError 오류가 나요.`,
       scene:S=>{ const d=down(S), n=S.n, lines=S.base?["function down(n){","  if (n === 0) return;","  down(n - 1);","}",`down(${n});`]:["function down(n){","  down(n - 1);","}",`down(${n});`],
           code=part("browser3Code","code",-225,-5,{lines,at:S.base?2:1,h:Math.max(84,lines.length*19+16)}), base=part("pad","sbase",60,0,{w:120,d:80,h:6}),
           fr=seq(d.shown,i=>part("pack","fr"+i,60,0,{z:6+i*19,w:100,d:56,h:18,text:i?`down(${n-i+1})`:"main",m:d.over&&i===d.shown-1?"bad":i===d.shown-1?"sun":"card"})), cap=part("pad","cap",60,0,{z:6+CAP*19+4,w:112,d:70,h:3,m:"steel"});
         return {B:[code,base,...fr,cap],L:[d.over?above(fr.at(-1),"넘쳤어요!",{tone:"bad"}):above(cap,`한도 ${CAP}칸`,{tone:"mute"}),under(base,"스택")],V:[[-345,-5,150],[60,0,230]]}; }},
      {n:"긴 일",k:"직접 해보기",h:"긴 일이 돌면 화면이 멈춰요",legend:EX,
       b:`<p>요리사가 한 명이라 <b>긴 일</b>이 돌면 화면 그리기도 클릭 받기도 기다려야 해요. 화면은 보통 16.7ms마다 새로 그려요.</p>`,
       c:S=>{ const t=S.k*12.5, m=speed(t); return ctl(range("계산 횟수","k",S.k,1,20,1,num(S.k*500)+"만 번","500만","1억"))+`<p>${num(S.k*500)}만 번 × 100만 번당 2.5ms = <b>${num1(t)}ms</b>.</p><p>${m?`그동안 화면을 <b>${m}장</b> 못 그리고 클릭도 기다려요.`:"한 장면 시간 안이라서 아무도 눈치채지 못해요."}</p>`; },
       r:`화면 그리기도 같은 요리사가 해서 긴 일이 끝나야 해요. 버튼이 눌리지 않는 것도 같은 까닭이에요.`,
       scene:S=>{ const t=S.k*12.5, m=speed(t), lap=part("laptop","me",-215,0,{ui:m?"wait":"web"}), job=part("pack","job",10,0,{w:104,d:60,h:10+t*.5,m:m?"bad":"sun",text:"긴 일"}), bar=part("bar","miss",215,0,{h:4+m*14,m:"bad",grow:1});
         return {B:[lap,job,bar],L:[under(lap,m?"화면이 멈췄어요":"화면이 잘 돌아요",{tone:m?"bad":"ok"}),above(job,num1(t)+"ms",{tone:"sun"}),above(bar,`못 그린 장면 ${m}장`,{tone:m?"bad":"mute"})],V:[[10,0,150],[215,0,160]]}; }},
      {n:"스택 읽기",k:"직접 해보기",h:"개발자 도구의 스택 기록",
       b:`<p>오류가 나면 개발자 도구에 <b>스택 기록</b>이 떠요. 그때 쌓여 있던 접시를 위에서부터 읽은 거예요.</p><p>${TRACE.map(t=>`<b>at</b> ${t}`).join("<br>")}</p>`,
       c:S=>ctl(picks("show를 부른 함수는?","who",WHO,S.who))+`<p>${S.who<0?"기록에서 show 바로 아래 줄을 찾아보세요.":S.who===0?"<b>맞아요.</b> 아래 줄이 위 줄을 부른 쪽이에요.":"<b>아니에요.</b> 아래 줄이 위 줄을 부른 쪽이에요."}</p>`,
       r:`맨 위 줄이 오류가 난 곳이에요. 아래로 내려갈수록 그 함수를 부른 쪽이라 원인을 거슬러 올라가요.`,
       scene:S=>{ const code=part("browser3Code","code",-225,-5,{lines:P_TR.lines,at:S.who<0?1:WHOLN[S.who],h:Math.max(84,P_TR.lines.length*19+16)}), base=part("pad","sbase",60,0,{w:120,d:80,h:6}),
           nm=["onClick","show","readName","JSON.parse"], fr=nm.map((t,i)=>part("pack","fr"+i,60,0,{z:6+i*27,w:108,d:60,h:25,text:t,m:i===3?"bad":S.who>=0&&t===WHO[S.who]?"green":"card",fs:12}));
         return {B:[code,base,...fr],L:[above(fr[3],"오류가 난 곳",{tone:"bad"}),under(base,"스택")],V:[[-345,-5,150],[60,0,150]]}; }},
      {n:"시간 어디로",k:"직접 해보기",h:"짧아도 많이 부르면 커요",legend:EX,
       b:`<p>큰 함수 하나는 12ms 걸려요. 작은 함수는 한 번에 0.2ms인데 여러 번 불러요. 어디서 시간이 갈까요?</p>`,
       c:S=>{ const sm=S.m*.2, t=12+sm; return ctl(range("작은 함수를 부르는 횟수","m",S.m,1,200,1,S.m+"번","1번","200번"))+`<p>작은 함수 ${S.m}번 = <b>${num1(sm)}ms</b>. ${sm>12?"큰 함수보다 오래 걸려요.":"아직 큰 함수가 더 커요."}</p><p>합치면 ${num1(t)}ms로 한 장면(16.7ms)에 ${t<=16.7?"들어가요":"안 들어가요"}.</p>`; },
       r:`개발자 도구의 성능 기록에서 가로로 긴 칸이 오래 걸린 곳이에요. 함수를 부른 횟수도 같이 봐요.`,
       scene:S=>{ const sm=S.m*.2, k=3.2, a=part("bar","big",-190,0,{h:12*k,m:"sun",grow:1}), b=part("bar","sm",0,0,{h:Math.max(6,sm*k),m:sm>12?"bad":"acc",grow:1}), c=part("bar","bud",190,0,{h:16.7*k,m:"steel"});
         return {B:[a,b,c],L:[above(a,"큰 함수 12ms",{tone:"sun"}),above(b,`작은 함수 ${num1(sm)}ms`,{tone:sm>12?"bad":""}),above(c,"한 장면 16.7ms",{tone:"mute"})],V:[[0,0,170]]}; }}
    ]};

  /* ═════════ 2. 이벤트 루프 ═════════ */
  const P_TM={lines:['function cb(){ log("타이머"); }','log("시작");','setTimeout(cb, 0);','log("끝");'],
    fns:{main:{label:"main",s:[sL("시작",1),sT("cb",0,2),sL("끝",3)]},cb:{label:"cb",ln:0,s:[sL("타이머",0)]}}};
  const P_P1={lines:['function slow(){ log("느림"); }','function fast(){ log("빠름"); }','setTimeout(slow, 50);','setTimeout(fast, 10);','log("지금");'],
    fns:{main:{label:"main",s:[sT("slow",50,2),sT("fast",10,3),sL("지금",4)]},slow:{label:"slow",ln:0,s:[sL("느림",0)]},fast:{label:"fast",ln:1,s:[sL("빠름",1)]}}};
  const P_PT={lines:['function a(){ log("A"); then(m); }','function m(){ log("M"); }','function b(){ log("B"); }','setTimeout(a, 0);','setTimeout(b, 0);'],
    fns:{main:{label:"main",s:[sT("a",0,3),sT("b",0,4)]},a:{label:"a",ln:0,s:[sL("A",0),sM("m",0)]},m:{label:"m",ln:1,s:[sL("M",1)]},b:{label:"b",ln:2,s:[sL("B",2)]}}};
  const T_TM=run(P_TM), X_P1=pr(P_P1,["느림 → 빠름 → 지금","지금 → 느림 → 빠름"],2), T_PT=run(P_PT,{paint:1});
  const lag=S=>{ const dl=[0,50,200][S.d], w=S.wk, Pg={lines:[`setTimeout(cb, ${dl});`,`busy(${w}ms);`,'function cb(){ log("cb"); }'],fns:{main:{label:"main",s:[sT("cb",dl,0),sW(w,1)]},cb:{label:"cb",ln:2,s:[sL("cb",2)]}}}; return {dl,w,st:run(Pg).find(s=>s.k==="enter"&&s.fn==="cb").now}; };
  // 120ms짜리 일을 n조각으로 나눠 setTimeout으로 이으면: 조각 사이에서만 그릴 기회가 와요(마지막 그림 뒤 16.7ms가 지났을 때).
  const slice=n=>{ const ch=120/n; let t=0, last=0, paints=0; for(let i=0;i<n;i++){ t+=ch+(i?1:0); if(t-last>=16.7){ paints++; last=t; } } return {ch,t,paints}; };
  const hold=S=>S.cut?20-(S.c%20):120-S.c;
  const eventloop={id:"event-loop",title:"기다리지 않고 맡기기",sub:"기다리는 일은 브라우저에게 맡기고, 요리사는 다음 일을 해요.",legend:SIM,key:"이벤트 루프 콜백 큐 setTimeout 비동기 타이머 렌더링 긴 작업 쪼개기",
    init:()=>({step:0,t:0,pk:-1,w:0,ms:1000,d:0,wk:60,n:6,c:30,cut:0}),
    enter:S=>{ S.t=0; S.pk=-1; },
    acts:walker(S=>S.step===2?T_TM.length:S.step===3?X_P1.T.length:T_PT.length),
    goals:[["브라우저에 맡기는 이유",1],["콜백 큐의 순서",2],["setTimeout 0의 뜻",4],["그릴 기회가 오는 때",5],["긴 일 쪼개기",6],["입력이 먹통인 까닭",7]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["기다리는 쪽","브라우저",0]];
      if(s===1) return [["화면이 멈춘 시간",S.w?"거의 0ms":ms(S.ms),1]];
      if(s===2||s===3){ const sn=at(s===2?T_TM:X_P1.T,S.t); return [["기다리는 중",sn.web.map(w=>`${w.n} ${w.ms}ms`).join(", ")||"–",0],["출력",sn.out.join(" ")||"–",1]]; }
      if(s===4){ const l=lag(S); return [["예약",l.dl+"ms",0],["실제 시작",l.st+"ms",l.st>l.dl?1:0]]; }
      if(s===5){ const n=T_PT.slice(0,S.t+1).filter(x=>x.k==="paint").length; return [["그릴 기회",n+"번",1],["출력",at(T_PT,S.t).out.join(" ")||"–",0]]; }
      if(s===6){ const a=slice(S.n); return [["그릴 기회",a.paints+"번",1],["클릭 기다림",`길어야 ${num1(a.ch)}ms`,0]]; }
      const w=hold(S); return [["클릭이 기다린 시간",w+"ms",1],["느낌",w<=100?"바로 반응":"느려요",w<=100?0:1]]; },
    steps:[
      {n:"맡기기",k:"개념",h:"기다리는 일은 맡겨요",legend:EX,
       b:`<p>타이머와 인터넷 요청은 요리사가 직접 기다리지 않고 <b>브라우저</b>에 맡겨요. 다 되면 브라우저가 “끝났어요” 쪽지(<b>콜백</b>)를 <b>콜백 큐</b>에 올려 둬요.</p>`,
       scene:()=>{ const cook=part("person","cook",-250,0,{w:44,d:44,h:76,m:"sun"}), tm=part("clock","tm",0,-120,{t:.3}), gl=part("globe","gl",70,120), q=part("pad","q",250,0,{w:130,d:70,h:6}), k=[0,1].map(i=>part("pack","k"+i,225+i*52,0,{z:6,w:46,d:38,h:22,text:"콜백",m:"sun"}));
         return {B:[cook,tm,gl,q,...k],L:[under(cook,"요리사"),above(tm,"타이머"),above(gl,"인터넷 요청"),under(q,"콜백 큐")],W:[{...link(cook,tm,{turn:"y"}),flow:go2(2)},{...link(cook,gl,{turn:"y"}),flow:go2(2)},{...link(tm,q,{turn:"x"}),flow:go2(2,"green")},{...link(gl,q,{turn:"x"}),flow:go2(2,"green")}]}; }},
      {n:"기다림",k:"직접 해보기",h:"직접 기다리면 멈춰요",legend:EX,
       b:`<p>서버에 요청하고 답을 기다린다고 해 봐요. 요리사가 그 앞에서 <b>직접 기다리면</b> 어떻게 될까요?</p>`,
       c:S=>ctl(picks("기다리는 방법","w",["직접 기다려요","브라우저에 맡겨요"],S.w)+GAP+range("답이 오는 시간","ms",S.ms,100,2000,100,ms(S.ms),"0.1초","2초"))+`<p>${S.w?"요리사는 그동안 다른 일을 해요. 답이 오면 콜백이 줄에 서서 차례를 기다려요.":`답이 올 때까지 <b>${ms(S.ms)}</b> 동안 화면도 클릭도 멈춰요.`}</p>`,
       r:`예전의 동기 방식 XMLHttpRequest가 이렇게 화면을 막았어요. 지금은 쓰지 말라고 권해요.`,
       scene:S=>{ const lap=part("laptop","me",-235,0,{ui:S.w?"web":"wait"}), cook=part("person","cook",-20,0,{w:44,d:44,h:76,m:S.w?"acc":"bad"}), gl=part("globe","gl",200,0);
         return {B:[lap,cook,gl],L:[under(lap,S.w?"화면이 살아 있어요":"화면이 멈췄어요",{tone:S.w?"ok":"bad"}),above(cook,S.w?"다른 일 하는 중":"기다리는 중",{tone:S.w?"ok":"bad"}),under(gl,"서버 "+ms(S.ms))],W:[{...link(cook,gl),flow:go2(.8+S.ms/700,"sun")}]}; }},
      {n:"콜백 큐",k:"직접 해보기",h:"스택이 비면 꺼내요",
       b:`<p>코드가 다 돌아 스택이 비면 요리사는 콜백 큐에서 <b>다음 일</b>을 꺼내요. 한 걸음씩 따라가 보세요.</p>`,
       c:S=>ctl(nav())+`<p><b>${at(T_TM,S.t).msg}</b></p>`,
       r:`이렇게 스택과 큐를 계속 살피는 반복을 이벤트 루프라고 해요.`,
       scene:S=>world(P_TM,at(T_TM,S.t),{q:1,web:1})},
      {n:"맞혀 보기",k:"직접 해보기",h:"타이머가 둘이면 누가 먼저?",
       b:`<p>타이머를 둘 맡겼어요. <b>시간이 짧은 쪽</b>이 먼저 큐에 와요. 출력 순서를 골라 보세요.</p>`,
       c:S=>ctl(picks("어떤 순서일까요?","pk",X_P1.a,S.pk)+GAP+nav(1))+`<p>${verdict(S,X_P1)}</p><p>${at(X_P1.T,S.t).msg}</p>`,
       scene:S=>world(P_P1,at(X_P1.T,S.t),{q:1,web:1})},
      {n:"0의 뜻",k:"직접 해보기",h:"setTimeout 0은 지금이 아니에요",legend:EX,
       b:`<p>setTimeout(cb, 0)은 “<b>빨라도</b> 이 시간 뒤에, 차례가 오면”이라는 뜻이에요. 그동안 긴 일이 돌고 있다면요?</p>`,
       c:S=>{ const l=lag(S); return ctl(picks("예약한 시간","d",["0ms","50ms","200ms"],S.d)+GAP+range("그동안 도는 긴 일","wk",S.wk,0,200,10,ms(S.wk),"없음","200ms"))+`<p>예약 ${l.dl}ms, 실제 시작은 <b>${l.st}ms</b>예요. ${l.st>l.dl?"긴 일이 끝나길 기다렸어요.":"긴 일에 가로막히지 않았어요."}</p>`; },
       r:`브라우저는 0ms라도 몇 ms의 최소 간격을 둘 수 있어요. 시간은 최소 약속일 뿐이에요.`,
       scene:S=>{ const l=lag(S), k=1.4, row=(id,len,y,m)=>part("bar",id,-250+Math.max(6,len*k)/2,y,{w:Math.max(6,len*k),d:36,h:18,m}), a=row("w",l.w,-80,"bad"), b=row("d",l.dl,0,"sun"), c=row("s",l.st,80,"green");
         return {B:[a,b,c],L:[above(a,`긴 일 ${l.w}ms`,{tone:"bad"}),above(b,`예약 ${l.dl}ms`,{tone:"sun"}),above(c,`실제 시작 ${l.st}ms`,{tone:"ok"})],V:[[-260,-80,0],[40,80,0]]}; }},
      {n:"그리기",k:"직접 해보기",h:"그릴 기회는 큰 일 사이에",
       b:`<p>큰 일 하나가 끝나고 작은 일도 다 끝나면 <b>화면을 그릴 기회</b>가 와요. 그 기회를 찾아보세요.</p>`,
       c:S=>ctl(nav())+`<p><b>${at(T_PT,S.t).msg}</b></p>`,
       r:`기회마다 꼭 그리진 않아요. 바뀐 것이 있을 때 그려요.`,
       scene:S=>world(P_PT,at(T_PT,S.t),{q:1,web:1,micro:1,screen:1})},
      {n:"쪼개기",k:"직접 해보기",h:"긴 일을 조각내요",legend:EX,
       b:`<p>120ms 걸리는 일을 한 번에 하지 않고 <b>여러 조각</b>으로 나눠 setTimeout으로 이어요. 조각 사이마다 브라우저가 끼어들 수 있어요.</p>`,
       c:S=>{ const a=slice(S.n); return ctl(range("조각 수","n",S.n,1,12,1,S.n+"조각","통째로","12조각"))+`<p>한 조각은 ${num1(a.ch)}ms예요. 그동안 화면을 그릴 수 있던 때는 <b>${a.paints}번</b>이고, 클릭은 길어야 ${num1(a.ch)}ms만 기다려요.</p><p>대신 전체는 ${num1(a.t)}ms로 조금 늘어요.</p>`; },
       r:`조각마다 몇 ms의 이음새 비용이 들어서 전체 시간은 조금 늘어요. 필요한 만큼만 나눠요.`,
       scene:S=>{ const a=slice(S.n), B=strip(S.n), x0=-190; let x=x0; const tiles=B.map((b,i)=>{ const p=(i+1)*a.ch+i; return part("pack","pt"+i,b.x+b.w/2,70,{w:34,d:30,h:14,text:"그림",fs:11,m:"green"}); });
         const shown=tiles.filter((_,i)=>{ let t=0,last=0; for(let j=0;j<=i;j++){ t+=a.ch+(j?1:0); if(t-last>=16.7){ if(j===i) return true; last=t; } } return false; });
         return {B:[...B,...shown],L:[above(B[0],`조각 ${num1(a.ch)}ms`,{tone:"sun"}),{id:"pl",x:x0-40,y:70,z:0,dy:-4,text:"그릴 기회",tone:"ok"}],V:[[-200,0,0],[190,70,0]]}; }},
      {n:"먹통",k:"직접 해보기",h:"입력이 먹통인 까닭",legend:EX,
       b:`<p>120ms짜리 일이 도는 도중에 클릭하면, 그 클릭은 <b>일이 끝나야</b> 처리돼요. 언제 눌러도 기다리는 시간이 다른지 보세요.</p>`,
       c:S=>{ const w=hold(S); return ctl(picks("일을","cut",["통째로","6조각(20ms)"],S.cut)+GAP+range("클릭한 때","c",S.c,0,119,1,S.c+"ms","처음","끝"))+`<p>클릭이 <b>${w}ms</b> 기다려요. ${w<=100?"사람은 보통 100ms 안이면 바로 반응했다고 느껴요.":"100ms를 넘으면 느리다고 느끼기 시작해요."}</p>`; },
       r:`사람이 느끼는 기준은 사람마다 달라요. 100ms는 널리 쓰는 어림값이에요.`,
       scene:S=>{ const w=hold(S), B=strip(S.cut?6:1), i=S.cut?Math.floor(S.c/20):0, x=-190+(S.cut?i*63+(S.c%20)*3:S.c*3), bar=part("bar","wt",x+w*3/2,80,{w:Math.max(6,w*3),d:30,h:12,m:w>100?"bad":"acc"}), k=part("pack","clk",x,-70,{w:44,d:34,h:18,m:"sun",text:"클릭",fs:12});
         return {B:[...B,k,bar],L:[above(bar,`기다림 ${w}ms`,{tone:w>100?"bad":"ok"})],V:[[-200,-70,0],[190,80,0]]}; }}
    ]};

  /* ═════════ 3. 큰 일과 작은 일 ═════════ */
  const P_M2={lines:['function m1(){ log("M1"); }','function m2(){ log("M2"); }','function t(){ log("T"); }','setTimeout(t, 0);','then(m1); then(m2);','log("S");'],
    fns:{main:{label:"main",s:[sT("t",0,3),sM("m1",4),sM("m2",4),sL("S",5)]},m1:{label:"m1",ln:0,s:[sL("M1",0)]},m2:{label:"m2",ln:1,s:[sL("M2",1)]},t:{label:"t",ln:2,s:[sL("T",2)]}}};
  const P_AB={lines:['function b(){ log("B"); }','function c(){ log("C"); }','log("A");','setTimeout(b, 0);','Promise.resolve().then(c);','log("D");'],
    fns:{main:{label:"main",s:[sL("A",2),sT("b",0,3),sM("c",4),sL("D",5)]},b:{label:"b",ln:0,s:[sL("B",0)]},c:{label:"c",ln:1,s:[sL("C",1)]}}};
  const P_TT={lines:['function t1(){ log("T1"); then(m2); }','setTimeout(t1, 0);','setTimeout(t2, 0);','then(m1);','log("S");'],
    fns:{main:{label:"main",s:[sT("t1",0,1),sT("t2",0,2),sM("m1",3),sL("S",4)]},t1:{label:"t1",ln:0,s:[sL("T1",0),sM("m2",0)]},t2:{label:"t2",ln:2,s:[sL("T2",2)]},m1:{label:"m1",ln:3,s:[sL("M1",3)]},m2:{label:"m2",ln:0,s:[sL("M2",0)]}}};
  const P_AS={lines:['async function f(){','  log("f1");','  await Promise.resolve();','  log("f2");','}','f(); log("main");'],
    fns:{main:{label:"main",s:[sC("f",5),sL("main",5)]},f:{label:"f()",ln:0,s:[sL("f1",1),sA("g",2)]},g:{label:"f2줄",ln:3,s:[sL("f2",3)]}}};
  const T_M2=run(P_M2), X_AB=pr(P_AB,["A → B → C → D","A → D → B → C"],0), X_TT=pr(P_TT,["S → T1 → T2 → M1 → M2","S → M1 → M2 → T1 → T2"],1), X_AS=pr(P_AS,["f1 → f2 → main","main → f1 → f2"],2);
  const TTL=S=>[T_M2,T_M2,X_AB.T,X_TT.T,X_AS.T][S.step]||T_M2, TLEN=S=>TTL(S).length;
  // 애니메이션: 60Hz 화면 한 장(16.7ms)마다 움직임이 몇 번 일어났는지
  const upd=(m,n)=>seq(n,k=>{ const a=k*1000/60, b=(k+1)*1000/60, ms2=[16,20][m]; return m===2?1:seq(Math.floor(1000/ms2)+3,j=>(j+1)*ms2).filter(f=>f>a&&f<=b).length; });
  const closure=useLet=>{ const f=[]; if(useLet){ for(let i=0;i<3;i++) f.push(()=>i); } else { for(var i=0;i<3;i++) f.push(()=>i); } return f.map(g=>g()); };
  const BUG=S=>{ const fx=S.fx;
    if(S.mi===0) return {lines:[`for (${fx?"let":"var"} i = 0; i < 3; i++) {`,"  setTimeout(() => log(i), 0);","}"],out:closure(!!fx).map(String),note:fx?"let은 반복마다 새 i를 만들어서 <b>0 1 2</b>가 나와요.":"콜백이 돌 때는 반복이 이미 끝나 i가 3이에요. var 하나를 다 같이 써서 <b>3 3 3</b>이에요."};
    if(S.mi===1){ const Pg=fx?{lines:['let price = "없음";','setTimeout(() => {','  price = 500; log(price);','}, 0);'],fns:{main:{label:"main",s:[sS("price","없음",0),sT("cb",0,1)]},cb:{label:"cb",ln:2,s:[sS("price","500",2),sV("price",2)]}}}
        :{lines:['let price = "없음";','setTimeout(() => { price = 500; }, 0);','log(price);'],fns:{main:{label:"main",s:[sS("price","없음",0),sT("cb",0,1),sV("price",2)]},cb:{label:"cb",ln:1,s:[sS("price","500",1)]}}};
      return {lines:Pg.lines,out:run(Pg).at(-1).out,note:fx?"값을 쓰는 줄을 콜백 안으로 옮기면 바뀐 뒤의 <b>500</b>을 읽어요.":"log(price)가 먼저 돌아서 <b>없음</b>이 나와요. 타이머 안의 값은 나중에 바뀌어요."}; }
    const Pg=fx?{lines:['setTimeout(click, 0);','then(m1);','function m1(){ log("M1"); setTimeout(m2, 0); }','function m2(){ log("M2"); setTimeout(m3, 0); }','function m3(){ log("M3"); }'],fns:{main:{label:"main",s:[sT("click",0,0),sM("m1",1)]},click:{label:"click",ln:0,s:[sL("클릭",0)]},m1:{label:"m1",ln:2,s:[sL("M1",2),sT("m2",0,2)]},m2:{label:"m2",ln:3,s:[sL("M2",3),sT("m3",0,3)]},m3:{label:"m3",ln:4,s:[sL("M3",4)]}}}
      :{lines:['setTimeout(click, 0);','then(m1);','function m1(){ log("M1"); then(m2); }','function m2(){ log("M2"); then(m3); }','function m3(){ log("M3"); }'],fns:{main:{label:"main",s:[sT("click",0,0),sM("m1",1)]},click:{label:"click",ln:0,s:[sL("클릭",0)]},m1:{label:"m1",ln:2,s:[sL("M1",2),sM("m2",2)]},m2:{label:"m2",ln:3,s:[sL("M2",3),sM("m3",3)]},m3:{label:"m3",ln:4,s:[sL("M3",4)]}}};
    return {lines:Pg.lines,out:run(Pg).at(-1).out,note:fx?"중간에 큰 일로 넘겼더니 <b>클릭이 끼어들</b> 틈이 생겼어요.":"작은 일이 작은 일을 낳아서 클릭이 맨 뒤로 밀려요. 끝없이 이으면 화면도 멈춰요."}; };
  const tasks={id:"tasks",title:"큰 일과 작은 일의 순서",sub:"스택이 비면 작은 일은 전부, 큰 일은 하나만 꺼내요.",legend:SIM,key:"마이크로태스크 매크로태스크 Promise async await requestAnimationFrame requestIdleCallback 출력 순서",
    init:()=>({step:0,t:0,pk:-1,m:0,used:8,mi:0,fx:0}),
    enter:S=>{ S.t=0; S.pk=-1; },
    acts:walker(TLEN),
    goals:[["큰 일과 작은 일의 줄",0],["작은 일을 몰아서 하기",1],["출력 순서 맞히기",3],["await 뒤의 줄",4],["그리기 직전과 한가할 때",6],["순서가 꼬이는 실수",7]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["작은 일","전부 먼저",0],["큰 일","하나씩",0]];
      if(s>=1&&s<=4){ const sn=at(TTL(S),S.t); return [["작은 일 줄",sn.micro.join(", ")||"비었어요",0],["큰 일 줄",sn.macro.join(", ")||"비었어요",0],["출력",sn.out.join(" ")||"–",1]]; }
      if(s===5){ const a=upd(S.m,60), z=a.filter(v=>v===0).length, d=a.filter(v=>v>1).length; return [["60장 중 안 움직임",z+"장",z?1:0],["60장 중 두 번 움직임",d+"장",d?1:0]]; }
      if(s===6){ const left=Math.max(0,16.7-S.used); return [["남은 시간",num1(left)+"ms",1],["끝낸 일",Math.min(3,Math.floor(left/4))+" / 3개",0]]; }
      const b=BUG(S); return [["출력",b.out.join(" "),1]]; },
    steps:[
      {n:"두 줄",k:"개념",h:"할 일 줄이 둘이에요",legend:EX,
       b:`<p>할 일 줄이 둘이에요. 타이머나 클릭 같은 <b>큰 일</b>의 줄과, 약속의 후속 처리(then) 같은 <b>작은 일</b>의 줄이에요.</p><p>스택이 비면 작은 일은 <b>전부</b>, 그다음 큰 일은 <b>하나만</b> 꺼내요.</p>`,
       r:`전문 용어로 큰 일은 매크로태스크, 작은 일은 마이크로태스크라고 해요.`,
       scene:()=>{ const base=part("pad","sbase",-215,0,{w:120,d:80,h:6}), fr=part("pack","fr0",-215,0,{z:6,w:104,d:60,h:25,text:"코드",m:"sun"}), mt=part("pad","mq",60,-90,{w:170,d:56,h:6}), kt=part("pad","kq",60,90,{w:170,d:56,h:6}),
           a=[0,1].map(i=>part("pack","a"+i,8+i*56,-90,{z:6,w:50,d:40,h:22,text:"then",m:"green"})), b=[0,1].map(i=>part("pack","b"+i,8+i*56,90,{z:6,w:50,d:40,h:22,text:["타이머","클릭"][i],m:"sun"}));
         return {B:[base,fr,mt,kt,...a,...b],L:[under(base,"스택"),{id:"l1",x:60,y:-136,z:0,dy:-8,text:"작은 일 줄: 먼저, 전부",tone:"ok"},{id:"l2",x:60,y:136,z:0,dy:34,text:"큰 일 줄: 그다음, 하나",tone:"sun"}],W:[{...link(mt,base,{turn:"y"}),flow:go2(2,"green")},{...link(kt,base,{turn:"y"}),flow:go2(2)}]}; }},
      {n:"몰아서",k:"직접 해보기",h:"작은 일은 한꺼번에 해요",
       b:`<p>타이머 하나와 작은 일 둘을 맡겼어요. 스택이 비었을 때 <b>무엇부터</b> 꺼내는지 한 걸음씩 보세요.</p>`,
       c:S=>ctl(nav())+`<p><b>${at(T_M2,S.t).msg}</b></p>`,
       r:`작은 일 줄이 빌 때까지 큰 일은 시작하지 못해요. 그래서 작은 일은 빨리 끝나는 것만 맡겨요.`,
       scene:S=>world(P_M2,at(T_M2,S.t),{q:2,web:1,micro:1})},
      {n:"맞혀 보기",k:"직접 해보기",h:"A, B, C, D 중 순서는?",
       b:`<p>가장 유명한 문제예요. 규칙대로 생각해서 <b>출력 순서</b>를 골라 보세요.</p>`,
       c:S=>ctl(picks("어떤 순서일까요?","pk",X_AB.a,S.pk)+GAP+nav(1))+`<p>${verdict(S,X_AB)}</p><p>${at(X_AB.T,S.t).msg}</p>`,
       scene:S=>world(P_AB,at(X_AB.T,S.t),{q:2,web:1,micro:1})},
      {n:"새 작은 일",k:"직접 해보기",h:"일 안에서 새 일이 생겨요",
       b:`<p>큰 일 t1이 도는 중에 <b>새 작은 일</b> m2가 생기면 언제 돌까요?</p>`,
       c:S=>ctl(picks("어떤 순서일까요?","pk",X_TT.a,S.pk)+GAP+nav(1))+`<p>${verdict(S,X_TT)}</p><p>${at(X_TT.T,S.t).msg}</p>`,
       scene:S=>world(P_TT,at(X_TT.T,S.t),{q:2,web:1,micro:1})},
      {n:"async",k:"직접 해보기",h:"await 뒤의 줄은 작은 일이에요",
       b:`<p><b>async</b> 함수는 await를 만나면 나머지 줄을 <b>작은 일</b>로 맡기고 일단 나가요. 이미 끝난 약속을 기다릴 때를 따라가 봐요.</p>`,
       c:S=>ctl(picks("어떤 순서일까요?","pk",X_AS.a,S.pk)+GAP+nav(1))+`<p>${verdict(S,X_AS)}</p><p>${at(X_AS.T,S.t).msg}</p>`,
       scene:S=>world(P_AS,at(X_AS.T,S.t),{q:2,micro:1})},
      {n:"그리기 전",k:"직접 해보기",h:"그리기 직전에 불러 줘요",legend:"타이머가 정확히 울린다고 보고 계산한 모형이에요.",
       b:`<p>움직임은 화면이 바뀔 때마다 한 칸씩이어야 해요. <b>requestAnimationFrame</b>은 “그리기 직전에 불러 줘요”라는 부탁이에요.</p>`,
       c:S=>{ const a=upd(S.m,60), z=a.filter(v=>v===0).length, d=a.filter(v=>v>1).length; return ctl(picks("움직이는 방법","m",["setTimeout 16ms","setTimeout 20ms","requestAnimationFrame"],S.m))+`<p>${S.m===0?`60장 중 <b>${d}장</b>은 두 번 움직여요. 둘째는 눈에 안 보이는 헛일이에요.`:S.m===1?`60장 중 <b>${z}장</b>은 움직임이 없어요. 뚝뚝 끊겨 보여요.`:"그리기 직전에 한 번씩 불러 줘서 60장이 다 한 번씩 움직여요."}</p>`; },
       r:`실제 타이머는 이보다 더 들쭉날쭉해요. 애니메이션에는 requestAnimationFrame을 쓰는 게 좋아요.`,
       scene:S=>{ const a=upd(S.m,30), B=a.map((v,k)=>part("pad","t"+k,-182+(k%15)*26,-22+Math.floor(k/15)*44,{w:20,d:24,h:8,m:v===1?"green":v>1?"sun":"bad"}));
         return {B,L:[{id:"g1",x:-150,y:-95,z:0,dy:0,text:"한 번 움직임",tone:"ok"},{id:"g2",x:0,y:-95,z:0,dy:0,text:"두 번",tone:"sun"},{id:"g3",x:150,y:-95,z:0,dy:0,text:"안 움직임",tone:"bad"},{id:"g4",x:0,y:85,z:0,dy:20,text:"화면 30장(약 0.5초)",tone:"mute"}],V:[[-190,-22,0],[190,66,0]]}; }},
      {n:"한가할 때",k:"직접 해보기",h:"남는 시간에 하는 일",legend:EX,
       b:`<p>한 장면은 16.7ms예요. 장면 일을 하고 시간이 남으면 <b>한가할 때 하는 일</b>(4ms짜리 3개)을 끼워 넣을 수 있어요.</p>`,
       c:S=>{ const left=Math.max(0,16.7-S.used), done=Math.min(3,Math.floor(left/4)); return ctl(range("이번 장면에 쓴 시간","used",S.used,0,20,1,S.used+"ms","0ms","20ms"))+`<p>남은 시간 <b>${num1(left)}ms</b>에 할 일 3개 중 <b>${done}개</b>를 해요. ${left===0?"한가한 시간이 없어서 하나도 못 해요.":done<3?"나머지는 다음 한가한 때로 미뤄요.":"다 끝냈어요."}</p>`; },
       r:`이 기능은 requestIdleCallback이에요. 모든 브라우저에서 되는 건 아니라서, 없을 때를 따로 챙겨요.`,
       scene:S=>{ const left=Math.max(0,16.7-S.used), done=Math.min(3,Math.floor(left/4)), k=14, pad=part("pad","bud",-250+16.7*k/2,0,{w:16.7*k,d:44,h:6}), B=[pad];
         if(S.used>0) B.push(part("bar","us",-250+S.used*k/2,0,{z:6,w:S.used*k,d:36,h:18,m:S.used>16.7?"bad":"sun"}));
         if(left>0) B.push(part("bar","id",-250+S.used*k+left*k/2,0,{z:6,w:left*k,d:36,h:18,m:"green"}));
         const tk=[0,1,2].map(i=>part("pack","task"+i,-150+i*100,100,{w:70,d:40,h:22,text:"할 일 "+(i+1),m:i<done?"green":"card",fs:12}));
         return {B:[...B,...tk],L:[...(S.used>0?[above(B[1],`쓴 ${S.used}ms`,{tone:S.used>16.7?"bad":"sun"})]:[]),...(left>0?[under(B.at(-1),`한가한 ${num1(left)}ms`,{tone:"ok"})]:[])],V:[[-250,0,0],[-250+20*k,0,0],[-50,100,0]]}; }},
      {n:"꼬임",k:"직접 해보기",h:"순서가 꼬이는 흔한 실수",
       b:`<p>실수 셋 중 하나를 고르고, 코드를 <b>고쳐서</b> 출력이 어떻게 달라지는지 비교해 보세요.</p>`,
       c:S=>{ const b=BUG(S); return ctl(picks("실수","mi",["반복문과 var","바로 읽기","작은 일 꼬리 물기"],S.mi)+GAP+picks("코드","fx",["그대로","고침"],S.fx))+`<p>출력: <b>${b.out.join(" ")}</b></p><p>${b.note}</p>`; },
       scene:S=>{ const b=BUG(S); return world({lines:b.lines},{stack:[],micro:[],macro:[],web:[],out:b.out.map(String),ln:-1},{}); }}
    ]};

  /* ═════════ 4. 엔진 속 ═════════ */
  const BC=["price 읽기","2 곱하기","100 더하기","total에 저장"], PRICE=[1500,3000,4500], NSTEP=["아직 아무것도 안 했어요.","price 값을 계산판에 올려요.","계산판의 값에 2를 곱해요.","계산판의 값에 100을 더해요.","계산판의 값을 total에 저장해요."];
  const accOf=(p,u)=>u<1?null:u===1?p:p*2+(u>=3?100:0);
  const HOT=[50,100,200,400,1000,5000,10000], jit=n=>n<=200?10*n:2000+1500+(n-200);
  const ADD=[[2,3],["2","3"],[2,"3"]], addShow=a=>`add(${a.map(v=>typeof v==="string"?`"${v}"`:v).join(", ")})`;
  const spoil=memo(m=>{ const r=rng(7), bad=new Set(); while(bad.size<m) bad.add(Math.floor(r()*1000)); let cost=0, rem=0; for(let i=0;i<1000;i++){ if(bad.has(i)){ cost+=100; rem=50; } else { cost+=rem>0?8:1; if(rem>0) rem--; } } return cost; });
  const LEAK=[["계속 쌓는 목록",1.2e6,["const log = [];","function onMsg(m){","  log.push(m);   // 안 비워요","}"],"다 쓴 데이터도 목록에 붙들려 있어요."],
    ["안 뗀 리스너",1.5e6,["function open(){","  addEventListener(\"resize\", h);","}  // 닫을 때 remove를 안 해요"],"화면을 닫아도 리스너가 데이터를 붙들어요."],
    ["안 끈 타이머",2e6,["setInterval(() => {","  cache.push(load());","}, 1000);   // clearInterval 없음"],"타이머가 도는 동안 데이터도 살아 있어요."]];
  const jsengine={id:"js-engine",title:"엔진 속",sub:"코드를 읽고, 짧은 명령으로 바꿔 돌리고, 뜨거운 곳은 더 빠르게 만들어요.",legend:EX,key:"자바스크립트 엔진 V8 바이트코드 JIT 최적화 쓰레기 수집 GC 메모리 누수 웹 워커",
    init:()=>({step:0,pr:1,u:0,h:3,ty:0,sp:5,g:100,lk:0,min:30,wh:0,jb:300}),
    enter:S=>{ S.u=0; },
    changed:(S,k)=>{ if(k==="pr") S.u=0; },
    acts:{bnext:S=>{ S.u=Math.min(4,S.u+1); }, brst:S=>{ S.u=0; }},
    goals:[["읽고 돌리는 순서",0],["바이트코드 따라가기",1],["뜨거운 곳과 JIT",2],["추측이 틀리면 느려져요",4],["쓰레기 치우기",5],["메모리가 새는 모양",6],["오래 도는 일은 워커에게",7]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["엔진","V8 · SpiderMonkey · JavaScriptCore",0]];
      if(s===1){ const a=accOf(PRICE[S.pr],S.u); return [["계산판",a===null?"–":num(a),1],["total",S.u===4?num(accOf(PRICE[S.pr],4)):"–",0]]; }
      if(s===2){ const n=HOT[S.h]; return [["도는 횟수",num(n)+"번",0],["JIT로 줄어든 시간",jit(n)<10*n?num1(10*n/jit(n))+"배 빨라요":"아직 안 켜짐",jit(n)<10*n?1:0]]; }
      if(s===3){ const r=ADD[S.ty], ok=r.every(v=>typeof v==="number"); return [["결과",JSON.stringify(r[0]+r[1]),1],["엔진의 추측",ok?"맞았어요":"틀렸어요",ok?0:1]]; }
      if(s===4) return [["걸린 시간",num1(spoil(S.sp)/1000)+"배",S.sp?1:0],["섞인 횟수",S.sp+"번",0]];
      if(s===5) return [["청소",`초당 ${num1(S.g/100)}번`,S.g?1:0],["한 번에 멈추는 시간","8ms",0]];
      if(s===6) return [["늘어난 메모리",bytes(LEAK[S.lk][1]*S.min),1]];
      const stuck=S.wh?0:speed(S.jb); return [["화면이 멈춘 시간",S.wh?"약 2ms":ms(S.jb),S.wh?0:1],["못 그린 장면",stuck+"장",stuck?1:0]]; },
    steps:[
      {n:"읽고 돌리기",k:"개념",h:"글자가 명령이 되기까지",
       b:`<p>엔진은 먼저 코드 글자를 <b>읽어서</b> 짧은 중간 명령인 <b>바이트코드</b>로 바꿔요. 그다음 그걸 하나씩 <b>돌려 봐요</b>.</p><p>시작이 빠르도록 처음엔 이렇게 가볍게 출발해요.</p>`,
       r:`크롬의 V8, 파이어폭스의 SpiderMonkey, 사파리의 JavaScriptCore가 널리 알려진 엔진이에요.`,
       scene:()=>{ const d=part("doc","src",-270,0,{w:54,d:22,h:66}), c1=part("chip","parse",-90,0,{icon:"search"}), bc=part("pack","bc",90,0,{w:90,d:50,h:30,text:"바이트코드",fs:12}), c2=part("chip","run",270,0,{icon:"play",m:"acc"});
         return {B:[d,c1,bc,c2],L:[under(d,"코드 글자"),above(c1,"읽기"),under(bc,"짧은 명령"),above(c2,"돌려 보기")],W:[{...link(d,c1),flow:go2(1.6)},{...link(c1,bc),flow:go2(1.6)},{...link(bc,c2),flow:go2(1.6)}]}; }},
      {n:"명령 따라가기",k:"직접 해보기",h:"계산판에 올려 가며 계산해요",
       b:`<p><b>바이트코드</b>는 계산판 하나에 값을 올려 가며 계산해요. 가격을 고르고 명령을 하나씩 돌려 보세요.</p>`,
       c:S=>ctl(picks("price 값","pr",PRICE.map(num),S.pr)+GAP+act("bnext","명령 하나 더 →")+act("brst","처음으로",1))+`<p><b>${NSTEP[S.u]}</b></p>`,
       r:`명령의 이름과 모양은 엔진마다 달라요. 여기서는 알아보기 쉽게 풀어 썼어요.`,
       scene:S=>{ const p=PRICE[S.pr], a=accOf(p,S.u), src=part("browser3Code","src",-215,-95,{lines:[`price = ${p};`,"total = price * 2 + 100;"],at:S.u?1:-1,h:62}), bc=part("browser3Code","bc",-215,45,{lines:BC,at:S.u-1,h:100}),
           acc=part("pack","acc",110,-25,{w:92,d:54,h:30,text:a===null?"–":num(a),m:"sun"}), tot=part("pack","tot",260,-25,{w:92,d:54,h:30,text:S.u===4?num(a):"–",m:S.u===4?"green":"card"});
         return {B:[src,bc,acc,tot],L:[under(acc,"계산판"),under(tot,"total")],W:[{...link(bc,acc),flow:S.u>0&&S.u<4?go2(1.2):null},{...link(acc,tot),flow:S.u===4?go2(1.2,"green"):null}],V:[[-360,-95,70],[310,-25,0]]}; }},
      {n:"뜨거운 곳",k:"직접 해보기",h:"자주 도는 곳만 번역해요",legend:"시간 단위는 설명을 위해 만든 예시예요.",
       b:`<p>같은 곳을 아주 여러 번 도는 코드가 <b>뜨거운 곳</b>이에요. 엔진은 거기만 기계가 바로 읽는 <b>기계어</b>로 바꿔 둬요(<b>JIT</b>). 번역 방법은 컴파일러 앱에서 만나요.</p>`,
       c:S=>{ const n=HOT[S.h], a=10*n, b=jit(n); return ctl(range("도는 횟수","h",S.h,0,6,1,num(n)+"번","50번","1만 번"))+`<p>번역만 쓰면 <b>${num(a)}</b>, JIT를 켜면 <b>${num(b)}</b>이에요. ${a===b?"아직 뜨거운 곳이 아니라서 JIT가 켜지지 않았어요.":b>a*.8?"번역하는 비용이 커서 이득이 별로 없어요.":`<b>${num1(a/b)}배</b> 빨라요.`}</p>`; },
       r:`기계어로 바꾸는 데도 시간이 들어요. 몇 번 안 도는 곳은 그냥 돌리는 게 나아요.`,
       scene:S=>{ const n=HOT[S.h], a=10*n, b=jit(n), mx=Math.max(a,b), x=part("bar","ip",-100,0,{h:Math.max(6,170*a/mx),m:"sun",grow:1}), y=part("bar","jt",100,0,{h:Math.max(6,170*b/mx),m:"acc",grow:1});
         return {B:[x,y],L:[above(x,`번역만 ${num(a)}`,{tone:"sun"}),above(y,`JIT ${num(b)}`),under(x,"그냥 돌리기",{tone:"mute"}),under(y,"뜨거운 곳은 기계어",{tone:"mute"})],V:[[0,0,190]]}; }},
      {n:"종류 추측",k:"직접 해보기",h:"“또 숫자겠지” 하고 달려요",
       b:`<p>함수가 늘 숫자만 받았다면 엔진은 <b>“또 숫자겠지”</b> 하고 추측해서 빠른 길로 달려요. 다른 값을 넣어 볼까요?</p>`,
       c:S=>{ const a=ADD[S.ty], r=a[0]+a[1], ok=a.every(v=>typeof v==="number"); return ctl(picks("add(a, b)에 넣는 값","ty",ADD.map(addShow),S.ty))+`<p>결과는 <b>${esc(JSON.stringify(r))}</b>이에요. ${ok?"숫자끼리라 추측이 맞아서 빠른 길로 가요.":"글자가 섞여서 이어 붙였어요. 추측이 틀려서 꼼꼼한 길로 가요."}</p>`; },
       r:`엔진은 값의 모양을 기억해 둬요. 같은 모양만 오는 함수가 가장 빨리 달려요.`,
       scene:S=>{ const a=ADD[S.ty], r=a[0]+a[1], ok=a.every(v=>typeof v==="number"), ar=part("pack","ga",-270,-50,{w:56,d:40,h:24,text:String(a[0]),m:typeof a[0]==="number"?"acc":"violet"}), br=part("pack","gb",-270,50,{w:56,d:40,h:24,text:String(a[1]),m:typeof a[1]==="number"?"acc":"violet"}), g=part("chip","guess",-100,0,{text:"숫자?",fs:20}),
           f=part("pad","fast",130,-75,{w:120,d:56,h:6,m:ok?"green":"pad"}), sl=part("pad","slow",130,75,{w:120,d:56,h:6,m:ok?"pad":"bad"}), res=part("pack","res",130,ok?-75:75,{z:6,w:56,d:40,h:24,text:String(r),m:"sun"});
         return {B:[ar,br,g,f,sl,res],L:[under(g,"엔진의 추측"),above(f,"빠른 길",{tone:ok?"ok":"mute"}),under(sl,"꼼꼼한 길",{tone:ok?"mute":"bad"})],W:[link(ar,g),link(br,g),{...link(g,ok?f:sl,{turn:"x"}),flow:go2(1.4,ok?"green":"bad")}]}; }},
      {n:"틀린 추측",k:"직접 해보기",h:"추측이 틀리면 느려져요",legend:"숫자는 설명을 위해 만든 예시예요.",
       b:`<p>추측이 틀리면 엔진은 빨리 만든 코드를 <b>버리고</b> 느리게 다시 시작해요. 1,000번 부르는 동안 다른 종류가 몇 번 섞일까요?</p>`,
       c:S=>{ const r=spoil(S.sp)/1000; return ctl(range("다른 종류가 섞인 횟수","sp",S.sp,0,30,1,S.sp+"번","0번","30번"))+`<p>걸리는 시간이 <b>${S.sp?num1(r)+"배":"1배"}</b>예요. ${S.sp===0?"추측이 계속 맞으니 가장 빨라요.":S.sp<6?"조금 섞여도 눈에 띄게 느려져요.":"섞일 때마다 버렸다 다시 만들어서 크게 느려져요."}</p>`; },
       r:`이걸 최적화 해제(디옵티마이즈)라고 해요. 같은 함수에는 같은 종류의 값을 넣어 주면 도움이 돼요.`,
       scene:S=>{ const c=spoil(S.sp), mx=Math.max(c,1000), a=part("bar","base",-100,0,{h:Math.max(6,170*1000/mx),m:"acc",grow:1}), b=part("bar","mix",100,0,{h:Math.max(6,170*c/mx),m:S.sp?"bad":"acc",grow:1});
         return {B:[a,b],L:[above(a,"늘 같은 종류 1배",{tone:"ok"}),above(b,`섞임 ${S.sp?num1(c/1000):1}배`,{tone:S.sp?"bad":"ok"})],V:[[0,0,190]]}; }},
      {n:"청소",k:"직접 해보기",h:"쓰레기 치우기가 끼어들어요",legend:"숫자는 설명을 위해 만든 예시예요.",
       b:`<p>다 쓴 객체는 엔진이 알아서 치워요. 이걸 <b>쓰레기 치우기</b>(GC)라고 해요. 임시 객체 통이 차면 청소가 <b>끼어들어</b> 잠깐 일이 멈춰요.</p>`,
       c:S=>{ const gc=S.g/100; return ctl(range("한 장면에 만드는 임시 객체","g",S.g,0,300,10,S.g+"개","0개","300개"))+`<p>초당 ${num(S.g*60)}개가 쌓여요. 통은 6,000개라서 청소는 <b>초당 ${num1(gc)}번</b>${gc?`, 한 번에 8ms씩 멈춰요.`:" 일어나지 않아요."}</p>`; },
       r:`요즘 엔진은 청소 대부분을 일하는 사이사이 나눠서 해요. 그래도 임시 객체가 많으면 끼어드는 횟수가 늘어요.`,
       scene:S=>{ const gc=S.g/100, bk=part("bucket","bk",-130,0,{n:Math.min(10,Math.round(S.g/30)),max:10}), b=part("bar","gc",150,0,{h:4+gc*45,m:gc>1.5?"bad":"acc",grow:1});
         return {B:[bk,b],L:[under(bk,"임시 객체 통"),above(b,`청소 초당 ${num1(gc)}번`,{tone:gc>1.5?"bad":"mute"})],V:[[0,0,170]]}; }},
      {n:"새는 곳",k:"직접 해보기",h:"메모리가 새는 모양",legend:"숫자는 설명을 위해 만든 예시예요.",
       b:`<p>안 쓰는데 누가 붙들고 있는 객체는 청소가 못 치워요. 이게 <b>메모리 누수</b>예요.</p>`,
       c:S=>{ const [,rate,,note]=LEAK[S.lk]; return ctl(picks("새는 모양","lk",LEAK.map(l=>l[0]),S.lk)+GAP+range("지난 시간","min",S.min,1,60,1,S.min+"분","1분","60분"))+`<p>${S.min}분 뒤 늘어난 메모리 <b>${bytes(rate*S.min)}</b>. ${note}</p>`; },
       r:`개발자 도구의 메모리 기록에서 청소 뒤에도 안 줄어드는 것을 찾아요.`,
       scene:S=>{ const [,rate,lines]=LEAK[S.lk], mb=rate*S.min/1e6, code=part("browser3Code","code",-190,0,{lines,at:-1,h:Math.max(80,lines.length*19+16)}), b=part("bar","mem",190,0,{h:4+mb*1.3,m:mb>80?"bad":"sun",grow:1});
         return {B:[code,b],L:[above(b,`+${bytes(rate*S.min)}`,{tone:mb>80?"bad":"sun"}),under(b,"메모리",{tone:"mute"})],V:[[-340,0,100],[190,0,170]]}; }},
      {n:"일꾼",k:"직접 해보기",h:"오래 도는 일은 워커에게",legend:EX,
       b:`<p>오래 걸리는 계산은 <b>워커</b>(다른 일꾼)에게 맡길 수 있어요. 워커는 따로 일하고, 결과를 <b>메시지</b>로 보내 줘요.</p>`,
       c:S=>{ const lost=speed(S.jb); return ctl(picks("계산하는 곳","wh",["메인에서","워커에서"],S.wh)+GAP+range("계산 시간","jb",S.jb,50,1000,50,ms(S.jb),"0.05초","1초"))+`<p>${S.wh?`일꾼이 따로 계산해서 화면은 계속 움직여요. 결과는 ${ms(S.jb)} 뒤에 메시지로 와요.`:`<b>${ms(S.jb)}</b> 동안 화면이 멈춰서 ${lost}장을 못 그려요.`}</p>`; },
       r:`워커는 화면(DOM)을 직접 만질 수 없어요. 계산만 맡기고 그리는 일은 메인이 해요. 메시지의 데이터는 보통 복사돼요.`,
       scene:S=>{ const lap=part("laptop","me",-235,0,{ui:!S.wh&&S.jb>=17?"wait":"web"}), cook=part("person","cook",-20,-70,{w:44,d:44,h:76,m:S.wh?"acc":"bad"}), wk=part("person","wk",150,70,{w:44,d:44,h:76,m:"violet"}), job=part("pack","job",S.wh?245:85,S.wh?70:-70,{w:70,d:50,h:24,text:"계산",m:S.wh?"green":"bad"});
         return {B:[lap,cook,wk,job],L:[under(lap,!S.wh&&S.jb>=17?"화면이 멈췄어요":"화면이 살아 있어요",{tone:!S.wh&&S.jb>=17?"bad":"ok"}),above(cook,"메인(화면 담당)"),above(wk,"워커(계산 담당)",{tone:"mute"})],W:S.wh?[{...link(cook,wk,{turn:"y"}),flow:go2(1.6,"acc")}]:[]}; }}
    ]};

  /* ═════════ 5. 클릭이 전해지는 길 ═════════ */
  const EL=[["html",300,210],["body",262,176],["ul",224,142],["li",186,108],["button",116,56]];
  // 겹친 요소 그림: m(이름)이 색을 정해요
  const nest=(m=()=>"pad")=>EL.map(([t,w,d],i)=>i<4?part("pad","e"+i,0,0,{z:i*14,w,d,h:14,text:t,fs:12,m:m(t)}):part("pack","e"+i,0,0,{z:56,w,d,h:24,text:t,fs:13,m:m(t)==="pad"?"card":m(t)}));
  const NAMES=EL.map(e=>e[0]);
  // 클릭이 지나가는 길: 내려가며 캡처 리스너, 목표의 리스너, 올라오며 버블 리스너
  const dispatch=(ti,ls,stopAt)=>{ const out=[];
    for(let i=0;i<ti;i++) if(ls[NAMES[i]]?.cap){ out.push(ls[NAMES[i]].t); if(stopAt===NAMES[i]) return out; }
    if(ls[NAMES[ti]]){ out.push(ls[NAMES[ti]].t); if(stopAt===NAMES[ti]) return out; }
    for(let i=ti-1;i>=0;i--) if(ls[NAMES[i]]&&!ls[NAMES[i]].cap){ out.push(ls[NAMES[i]].t); if(stopAt===NAMES[i]) return out; }
    return out; };
  const SEQ=[["html","캡처"],["body","캡처"],["ul","캡처"],["li","캡처"],["button","목표"],["li","버블"],["ul","버블"],["body","버블"],["html","버블"]];
  const PH={캡처:"위에서 아래로 내려가는 중(캡처링)",목표:"눌린 요소에 도착(target)",버블:"아래에서 위로 올라오는 중(버블링)"};
  const LS3={body:{cap:1,t:"body↓"},ul:{t:"ul↑"},li:{t:"li↑"},button:{t:"button"}}, LS4={ul:{cap:1,t:"ul↓"},li:{t:"li↑"},button:{t:"button"}};
  const run3=S=>{ const ti=[4,3,2][S.tg], out=dispatch(ti,LS3,S.st&&S.tg===0?"button":null); return {ti,out}; };
  const OUT4=dispatch(4,LS4,null), OPT4=(()=>{ const c=join(OUT4), a=[c,"button → li↑ → ul↓","ul↓ → li↑ → button"]; a.push(a.shift()); return {a,ans:a.indexOf(c)}; })();
  const outRow=(list,y=170)=>list.map((t,i)=>part("pack","o"+i,-130+i*66,y,{w:58,d:38,h:22,text:`${i+1} ${t}`,fs:11,m:"green"}));
  const TIMES=(()=>{ const r=rng(11), t=[]; for(const [s,n] of [[0,14],[900,10],[1700,12]]){ let x=s; for(let i=0;i<n;i++){ t.push(Math.round(x)); x+=25+r()*45; } } return t; })();
  const thin=(md,w)=>{ if(md===0) return TIMES; const o=[]; if(md===1){ let last=-1e9; for(const e of TIMES) if(e-last>=w){ o.push(e); last=e; } } else TIMES.forEach((e,i)=>{ const nx=TIMES[i+1]; if(nx===undefined||nx-e>w) o.push(e+w); }); return o; };
  const POINT=["pointerdown → mousedown → pointerup → mouseup → click","pointerdown → touchstart → pointerup → touchend → mousedown → mouseup → click","pointerdown → mousedown → pointerup → mouseup → click"], DEV=["마우스","손가락","펜"];
  const domevent={id:"dom-events",title:"클릭이 전해지는 길",sub:"클릭은 안쪽에서 시작해 내려갔다가 다시 올라와요.",legend:SIM,key:"이벤트 캡처링 버블링 target 이벤트 위임 preventDefault stopPropagation debounce throttle pointer 터치",
    init:()=>({step:0,e:0,tg:0,st:0,pk:-1,n:40,how:1,ad:1,sp:0,pd:0,md:2,w:200,dv:1,sz:36}),
    enter:S=>{ S.e=0; S.pk=-1; },
    acts:{enext:S=>{ S.e=Math.min(9,S.e+1); }, eprev:S=>{ S.e=Math.max(0,S.e-1); }, erst:S=>{ S.e=0; }, eauto:S=>{ if(S.e>=9) return false; S.e++; return S.e<9; }},
    goals:[["클릭이 시작되는 곳",0],["내려가고 올라오는 길",1],["순서 맞히기",3],["이벤트 위임",4],["기본 동작과 전파",5],["솎아서 부르기",6],["터치와 마우스",7]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["눌린 요소","button",0]];
      if(s===1) return [["지금",S.e?SEQ[S.e-1][0]:"–",1],["단계",S.e?SEQ[S.e-1][1]:"–",0]];
      if(s===2){ const r=run3(S); return [["불린 리스너",r.out.length+"개",1]]; }
      if(s===3) return [["고른 답",S.pk<0?"–":S.pk===OPT4.ans?"맞아요":"아니에요",S.pk<0?0:1]];
      if(s===4) return [["리스너",S.how?"1개":num(S.n)+"개",1],["새 항목",S.ad?(S.how?"동작":"반응 없음"):"–",0]];
      if(s===5) return [["윗 요소 리스너",S.sp?"안 불림":"불림",0],["링크 이동",S.pd?"막힘":"일어남",1]];
      if(s===6){ const o=thin(S.md,S.w); return [["이벤트",TIMES.length+"번",0],["핸들러",o.length+"번",1]]; }
      return [["장치",DEV[S.dv],0],["누를 곳",S.sz+"px",S.dv===1&&S.sz<44?1:0]]; },
    steps:[
      {n:"시작",k:"개념",h:"눌린 곳은 겹쳐 있어요",legend:EX,
       b:`<p>요소들은 상자 속의 상자처럼 겹쳐 있어요. 안쪽 버튼을 누르면 li, ul, body, html도 같은 자리에서 눌린 거예요.</p><p>가장 안쪽 요소를 <b>target</b>이라고 해요.</p>`,
       scene:()=>{ const B=nest(t=>t==="button"?"sun":"pad"); return {B,L:[above(B[4],"여기를 눌렀어요",{tone:"sun"})],V:[[0,0,100],[0,170,0]]}; }},
      {n:"오가는 길",k:"직접 해보기",h:"내려갔다가 올라와요",
       b:`<p>html에서 목표까지 <b>내려가고</b>(캡처링), 다시 <b>올라와요</b>(버블링). 한 칸씩 따라가요.</p>`,
       c:S=>ctl(act("eprev","← 뒤로",1)+act("enext","한 칸 →")+playBtn("eauto","저절로",800)+act("erst","처음으로",1))+`<p>${S.e?`<b>${SEQ[S.e-1][0]}</b>: ${PH[SEQ[S.e-1][1]]}`:"버튼을 눌렀어요. 이벤트가 어디로 갈까요?"}</p>`,
       r:`리스너는 보통 올라올 때 들어요. 내려올 때 들으려면 capture 옵션을 켜요.`,
       scene:S=>{ const cur=S.e?SEQ[S.e-1][0]:"", B=nest(t=>t===cur?"sun":"pad"); return {B,L:S.e?[{id:"ph",x:0,y:-120,z:70,dy:-34,text:PH[SEQ[S.e-1][1]],tone:"sun"}]:[],V:[[0,0,100],[0,170,0]]}; }},
      {n:"직접 클릭",k:"직접 해보기",h:"어디를 누르면 무엇이 불릴까요",
       b:`<p>body는 <b>내려올 때</b>, ul·li·button은 <b>올라올 때</b> 듣고 있어요. 눌러 볼 곳을 바꿔 보세요.</p>`,
       c:S=>{ const r=run3(S); return ctl(picks("어디를 누를까요?","tg",["button","li","ul"],S.tg)+GAP+picks("button에서 stopPropagation","st",["안 불러요","불러요"],S.st))+`<p>불린 순서: <b>${r.out.join(" → ")}</b></p><p>${S.st&&S.tg===0?"button에서 멈추면 위쪽 리스너는 못 들어요.":"초록색이 불린 요소예요. 누른 곳의 안쪽은 아예 지나가지 않아요."}</p>`; },
       r:`stopPropagation은 이벤트가 더 가는 걸 막아요. 남이 달아 둔 리스너도 못 듣게 되니 꼭 필요할 때만 써요.`,
       scene:S=>{ const r=run3(S), fired=r.out, B=nest(t=>fired.includes(LS3[t]?.t)?"green":LS3[t]?"violet":"pad"); return {B:[...B,...outRow(r.out)],L:[{id:"ol",x:-190,y:170,z:0,dy:-4,text:"불린 순서",tone:"sun"}],V:[[0,0,100],[0,200,0]]}; }},
      {n:"맞혀 보기",k:"직접 해보기",h:"내려갈 때 듣는 것은 먼저",
       b:`<p>이번엔 ul이 <b>내려갈 때</b>, li는 올라올 때 듣고 있어요. button을 눌렀을 때 순서를 맞혀 보세요.</p>`,
       c:S=>ctl(picks("어떤 순서일까요?","pk",OPT4.a,S.pk))+`<p>${S.pk<0?"먼저 하나 골라 보세요.":S.pk===OPT4.ans?"<b>맞아요!</b> 내려갈 때, 목표, 올라올 때 순서예요.":"<b>아니에요.</b> 내려갈 때 듣는 것이 가장 먼저예요."}</p>`,
       scene:S=>{ const show=S.pk>=0, B=nest(t=>show&&OUT4.includes(LS4[t]?.t)?"green":LS4[t]?"violet":"pad"); return {B:[...B,...(show?outRow(OUT4):[])],L:show?[{id:"ol",x:-190,y:170,z:0,dy:-4,text:"실제 순서",tone:"sun"}]:[],V:[[0,0,100],[0,200,0]]}; }},
      {n:"위임",k:"직접 해보기",h:"하나가 수백 개를 맡아요",legend:"그림에는 항목을 8개까지만 그려요.",
       b:`<p>리스너를 <b>목록 하나</b>에만 달고 누른 항목을 찾는 것이 <b>이벤트 위임</b>이에요.</p>`,
       c:S=>ctl(picks("달기","how",["항목마다","목록에 하나"],S.how)+GAP+range("항목 수","n",S.n,1,300,1,S.n+"개","1개","300개")+picks("새 항목","ad",["없음","더함"],S.ad))+`<p>리스너 <b>${S.how?"1개":num(S.n)+"개"}</b>. ${S.ad?(S.how?"새 항목도 잘 동작해요.":"새 항목은 <b>반응이 없어요</b>."):"새 항목을 더해 보세요."}</p>`,
       scene:S=>{ const ul=part("pad","ul",0,0,{w:340,d:130,h:10,text:"ul",fs:12,m:S.how?"green":"pad"}), k=Math.min(S.n,8), slot=i=>[-130+(i%5)*65,-28+Math.floor(i/5)*56], li=seq(k,i=>part("pack","li"+i,...slot(i),{z:10,w:56,d:38,h:22,text:"li",m:S.how?"card":"violet"})), nw=S.ad?[part("pack","new",...slot(k),{z:10,w:56,d:38,h:22,text:"새 항목",fs:11,m:"sun"})]:[];
         return {B:[ul,...li,...nw],L:[above(ul,S.how?"리스너 1개":`리스너 ${num(S.n)}개`,{tone:S.how?"ok":"mute",dy:-70}),...(S.ad?[{id:"nl",x:slot(k)[0],y:slot(k)[1]+34,z:10,dy:26,text:S.how?"동작해요":"반응 없음",tone:S.how?"ok":"bad"}]:[])],V:[[0,0,100]]}; }},
      {n:"기본 동작",k:"직접 해보기",h:"전파와 기본 동작은 따로예요",
       b:`<p>링크를 누르면 <b>이동</b>하고, 이벤트는 위로 올라가요. 이 둘은 따로 막을 수 있어요. 눌러서 비교해 보세요.</p>`,
       c:S=>ctl(picks("stopPropagation (위로 못 올라가게)","sp",["안 불러요","불러요"],S.sp)+GAP+picks("preventDefault (원래 동작 막기)","pd",["안 불러요","불러요"],S.pd))+`<p>윗 요소의 리스너는 <b>${S.sp?"안 불려요":"불려요"}</b>. 링크 이동은 <b>${S.pd?"막혔어요":"일어나요"}</b>.</p>`,
       r:`스크롤 같은 일부 이벤트는 기본 동작을 못 막게(passive) 해 두기도 해요. 그래야 스크롤이 부드러워요.`,
       scene:S=>{ const lap=part("laptop","me",-250,0,{ui:S.pd?"web":"wait"}), a=part("pack","lk",-20,0,{w:70,d:44,h:24,text:"링크",m:"sun"}), up=part("pad","up",210,0,{w:130,d:70,h:10,text:"윗 요소",fs:12,m:S.sp?"off":"green"});
         return {B:[lap,a,up],L:[under(lap,S.pd?"그대로 있어요":"새 페이지로 이동",{tone:S.pd?"ok":"sun"}),under(up,S.sp?"리스너 안 불림":"리스너 불림",{tone:S.sp?"bad":"ok"})],W:[{...link(a,lap),tone:S.pd?"cut":"road",flow:S.pd?null:go2(1.4)},{...link(a,up),tone:S.sp?"cut":"road",flow:S.sp?null:go2(1.4,"green")}]}; }},
      {n:"솎기",k:"직접 해보기",h:"쏟아지는 이벤트를 솎아요",
       b:`<p>스크롤이나 글자 입력은 이벤트가 <b>수십 번</b>씩 쏟아져요. 매번 핸들러를 부르면 일이 너무 많아서 <b>솎아</b> 불러요.</p>`,
       c:S=>{ const o=thin(S.md,S.w); return ctl(picks("솎는 방법","md",["그대로","throttle","debounce"],S.md)+GAP+range("기다리는 간격","w",S.w,50,500,50,ms(S.w),"짧게","길게"))+`<p>${S.md===0?`이벤트 ${TIMES.length}번에 핸들러도 <b>${o.length}번</b> 불려요.`:S.md===1?`${ms(S.w)}에 한 번씩만 불러요. 핸들러 <b>${o.length}번</b>.`:`이벤트가 ${ms(S.w)} 멈춘 뒤에 한 번 불러요. 핸들러 <b>${o.length}번</b>.`}</p>`; },
       r:`검색창 자동완성에는 debounce, 스크롤 위치 표시에는 throttle을 자주 써요.`,
       scene:S=>{ const o=thin(S.md,S.w), k=.19, ev=TIMES.map((t,i)=>part("bar","ev"+i,-270+t*k,-50,{w:5,d:30,h:22,m:"acc"})), hd=o.map((t,i)=>part("bar","hd"+i,-270+t*k,50,{w:5,d:30,h:30,m:"green"}));
         return {B:[...ev,...hd],L:[{id:"l1",x:-120,y:-95,z:0,dy:-6,text:`이벤트 ${TIMES.length}번`,tone:"mute"},{id:"l2",x:-120,y:100,z:0,dy:24,text:`핸들러 ${o.length}번`,tone:"ok"}],V:[[-280,-50,0],[290,50,0]]}; }},
      {n:"터치",k:"직접 해보기",h:"손가락, 마우스, 펜",legend:EX,
       b:`<p>마우스, 손가락, 펜은 <b>pointer 이벤트</b> 하나로 같이 받을 수 있어요.</p>`,
       c:S=>ctl(picks("장치","dv",DEV,S.dv)+GAP+range("누를 곳의 크기","sz",S.sz,20,64,2,S.sz+"px","작게","크게"))+`<p>${POINT[S.dv]}</p><p>${S.dv!==1?`${DEV[S.dv]}은 작은 곳도 정확히 눌러요.`:S.sz<44?"<b>작아요.</b> 손가락으로 누르기 어려워요.":S.sz<48?"아슬아슬해요. 조금 더 키워요.":"손가락으로 누르기 충분해요."}</p>`,
       r:`누를 곳은 44~48px 이상을 권해요.`,
       scene:S=>{ const ph=part("phone","ph",-200,0,{w:56,d:30,h:100,icon:"play"}), ref=part("pad","ref",110,0,{w:48,d:48,h:4,m:"steel"}), b=part("pack","btn",110,0,{z:4,w:S.sz,d:S.sz,h:14,m:S.dv!==1||S.sz>=48?"green":S.sz>=44?"sun":"bad"});
         return {B:[ph,ref,b],L:[above(ph,DEV[S.dv],{tone:"sun"}),above(b,`${S.sz}px`,{tone:S.dv===1&&S.sz<44?"bad":"ok"}),under(ref,"권장 48px",{tone:"mute"})],V:[[-200,0,110],[110,0,40]]}; }}
    ]};

  return [callstack,eventloop,tasks,jsengine,domevent];
})();
