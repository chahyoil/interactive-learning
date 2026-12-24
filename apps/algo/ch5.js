"use strict";
/* ═════════ 5장 생각하는 틀 ═════════
   모든 그림은 실제로 알고리즘을 돌려 남긴 "걸음 기록"의 t번째 장면이에요. 무작위는 calc.js의 rng(씨앗)만 써요. */
const [RECUR,DP,GREEDY,STRING,RANDOM_]=(()=>{
// ───── 함께 쓰는 도우미
const ti=(S,T)=>Math.min(S.t,T.length-1), ended=(S,T)=>S.t>=T.length-1;
const walk=(S,T,ms=450,lab="걸음")=>`<div class="lb">${lab} <output>${ti(S,T)} / ${T.length-1}</output></div><div style="display:flex;gap:9px;align-items:center">${playBtn("go","재생",ms).replace('class="btn pick"','class="btn pick" style="width:auto;flex:none;padding:6px 13px"')}<input data-key="t" type="range" aria-label="${lab}" min="0" max="${T.length-1}" step="1" value="${ti(S,T)}" style="flex:1;min-width:0;accent-color:var(--acc)"></div>`;
const goAct=TR=>S=>{ const n=TR(S).length-1; if(S.t>=n){ S.t=0; return; } S.t++; if(S.t>=n) return false; };
// 나무 그리기: 잎을 차례로 놓고, 부모는 자식들 가운데에. 화면에서 가로로 보이도록 x=u/2, y=-u/2 평면에 세워요.
const lay=(N,root,gap)=>{ let n=0; const u=[]; const f=i=>{ const k=N[i].kids; if(!k.length) u[i]=n++*gap; else { k.forEach(f); u[i]=(u[k[0]]+u[k.at(-1)])/2; } }; f(root); const m=(n-1)*gap/2; return u.map(v=>v===undefined?0:v-m); };
const vn=(id,u,z,o={})=>part("nodeO",id,u/2,-u/2,{w:40,d:40,h:14,z,...o});
const edge=(a,b,tone="mute")=>({p:[[a.x+a.w/2,a.y+a.d/2,a.z],[b.x+b.w/2,b.y+b.d/2,b.z+b.h]],tone});
const cells=(id,v,cx,cy,cw,o={})=>part("rowO",id,cx,cy,{w:v.length*cw,d:40,h:12,fs:16,v,...o});
const inp=(label,key,val)=>`<div style="flex:1;min-width:0"><label for="i_${key}">${label}</label><input id="i_${key}" data-key="${key}" type="text" maxlength="8" value="${esc(val)}" autocomplete="off" spellcheck="false" style="width:100%;font:600 15px var(--mono);padding:5px 9px;border:1.5px solid var(--line2);border-radius:8px;background:var(--panel);color:var(--ink)"></div>`;
const shuffleR=(a,r)=>{ a=[...a]; for(let i=a.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const p1=v=>(v*100).toFixed(1)+"%";

/* ═════════ 1. 나를 부르는 나 ═════════ */
const RECUR=(()=>{
  // 이 브라우저의 호출 스택이 실제로 몇 겹까지 버티는지 재요
  const LIMIT=memo(()=>{ let d=0; const f=()=>{ d++; f(); }; try{ f(); }catch(e){} return d; });
  // 합(n) = n + 합(n−1). stop이 0이면 멈추는 조건이 없어요(그림에서는 12겹까지만)
  const sumT=memo((n,stop)=>{ const T=[{st:[],calls:0}], st=[]; let calls=0;
    for(let k=n;;k--){ calls++; st.push(k); T.push({st:[...st],calls,top:k}); if(stop&&k===1) break; if(!stop&&st.length>=12){ T.push({st:[...st],calls,over:1}); return T; } }
    let v=0; while(st.length){ const k=st.pop(); v+=k; T.push({st:[...st],calls,ret:v,from:k}); } return T; });
  const stack=(e,x,y)=>part("plateO","stk",x,y,{w:100,d:100,h:Math.max(40,14+e.st.length*20),v:e.st.map(k=>`합(${k})`),m:e.over?"bad":"sun"});
  const card=(e,x,y)=>part("cardO","ret",x,y,{w:74,d:44,h:76,text:e.ret??"?",m:e.ret!==undefined?"sun":"white",fs:24});
  const say=e=>e.over?`접시가 끝없이 쌓여요. 이 브라우저에서 실제로 재 보니 <b>${num(LIMIT())}겹</b>쯤에서 오류가 나며 멈췄어요.`:e.ret!==undefined?(e.st.length?`합(${e.from})의 답 ${e.ret}이 돌아왔어요. 이제 합(${e.st.at(-1)}) 차례예요.`:`맨 처음 부른 합(${e.from})까지 답이 돌아왔어요. <b>${e.ret}</b>이에요.`):e.top===1?"합(1)은 맡기지 않고 바로 1이라고 답해요.":e.top!==undefined?`합(${e.top}) 차례: 하나 작은 합(${e.top-1})에게 맡기고 접시 위에서 기다려요.`:"재생을 눌러 보세요.";
  // 하노이 탑
  const HN=[3,4,5], MV=[[0,1],[0,2],[1,0],[1,2],[2,0],[2,1]], PEG="ABC";
  const hanoi=memo(n=>{ const out=[]; const h=(k,a,b,c)=>{ if(!k) return; h(k-1,a,c,b); out.push([a,c]); h(k-1,b,a,c); }; h(n,0,1,2); return out; });
  const hreset=S=>{ const n=HN[S.hn]; S.pg=[seq(n,i=>n-i),[],[]]; S.cnt=0; S.msg=""; S.sol=null; };
  const move=(S,[a,b])=>{ const A=S.pg[a], B=S.pg[b]; if(!A.length){ S.msg=`${PEG[a]} 기둥은 비어 있어요.`; return; } if(B.length&&B.at(-1)<A.at(-1)){ S.msg="작은 원판 위에 큰 원판은 못 놓아요."; return; } B.push(A.pop()); S.cnt++; S.msg=""; };
  // 피보나치 호출 나무: in/out은 부른 때와 답한 때
  const fibTree=memo(n=>{ const N=[], ev=[null]; let t=0; const f=(k,d)=>{ const i=N.length; N.push({k,d,kids:[],in:++t}); ev.push({i,go:1}); if(k>=2){ N[i].kids.push(f(k-1,d+1)); N[i].kids.push(f(k-2,d+1)); N[i].v=N[N[i].kids[0]].v+N[N[i].kids[1]].v; } else N[i].v=k; N[i].out=++t; ev.push({i}); return i; }; f(n,0); return {N,ev,u:lay(N,0,50),D:Math.max(...N.map(x=>x.d)),T:seq(t+1,i=>i)}; });
  const naiveCalls=n=>{ let a=1,b=1; for(let k=2;k<=n;k++) [a,b]=[b,1+a+b]; return n<1?1:b; };
  const memoCalls=n=>{ const m=new Map(); let c=0; const f=k=>{ c++; if(m.has(k)) return m.get(k); const v=k<2?k:f(k-1)+f(k-2); m.set(k,v); return v; }; f(n); return c; };
  // 적어 두면 어느 호출이 사라지는지 표시: first 처음, again 또 계산, hit 꺼내 씀, skip 안 해도 됨
  const marks=memo((n,on)=>{ const {N}=fibTree(n), M=[], done=new Set(); const f=(i,skip)=>{ const k=N[i].k; if(skip){ M[i]="skip"; N[i].kids.forEach(c=>f(c,1)); return; } if(done.has(k)){ M[i]=on?"hit":"again"; N[i].kids.forEach(c=>f(c,on)); } else { M[i]="first"; N[i].kids.forEach(c=>f(c,0)); } done.add(k); }; f(0,0); return M; });
  // 퀸 놓기: 줄마다 왼쪽 칸부터 해 보고, 막히면 되돌아가요
  const QN=[4,5,6,8];
  const queens=memo(N=>{ const T=[{q:[],tries:0,backs:0}], q=[]; let tries=0, backs=0;
    const safe=(r,c)=>q.every((cc,rr)=>cc!==c&&Math.abs(cc-c)!==r-rr);
    const f=r=>{ if(r===N) return true; for(let c=0;c<N;c++){ tries++; const ok=safe(r,c); T.push({q:[...q],tr:[r,c],ok,tries,backs}); if(ok){ q.push(c); if(f(r+1)) return true; q.pop(); backs++; T.push({q:[...q],rm:[r,c],tries,backs}); } } return false; };
    f(0); T.push({q:[...q],done:1,tries,backs}); return T; });
  // 재귀와 반복을 이 브라우저에서 실제로 돌려 봐요
  const RN=[10,1000,10000,100000,1000000], RL=["10","1,000","1만","10만","100만"];
  const rsum=n=>n===0?0:n+rsum(n-1);
  const tryRec=memo(i=>{ try{ return {ok:1,v:rsum(RN[i])}; }catch(e){ return {ok:0}; } });
  const loopSum=n=>{ let s=0; for(let k=1;k<=n;k++) s+=k; return s; };
  const short=n=>n>=1e4?big(n):num(n);
  const TR=S=>[()=>sumT(S.n,1),()=>sumT(4,S.st?0:1),null,()=>fibTree(S.fn).T,null,()=>queens(QN[S.qn])][S.step]?.()||[0];
  return {id:"recursion",title:"나를 부르는 나",sub:"큰 문제를 하나 작은 나에게 맡기면, 놀랄 만큼 짧게 풀려요.",legend:SIM,key:"재귀 recursion 호출 스택 stack overflow 하노이 피보나치 메모이제이션 되추적 백트래킹 8 퀸",
    init:()=>({step:0,t:0,n:5,st:0,hn:0,mv:-1,pg:[[3,2,1],[],[]],cnt:0,msg:"",sol:null,fn:5,mm:0,qn:0,rn:0}),
    enter:S=>{ S.t=1e9; hreset(S); },
    changed:(S,k)=>{ if(k==="mv"){ if(S.mv>=0){ move(S,MV[S.mv]); S.sol=null; } S.mv=-1; return; } if(k==="hn") hreset(S); if(k!=="t") S.t=1e9; },
    acts:{go:goAct(TR), hreset,
      solve:S=>{ const M=hanoi(HN[S.hn]); if(S.sol===null||S.sol>=M.length){ hreset(S); S.sol=0; return; } move(S,M[S.sol]); S.sol++; if(S.sol>=M.length) return false; }},
    goals:[["작은 나에게 맡기기",0],["멈추는 조건",1],["하노이 탑 풀기",2],["나무처럼 갈라지는 호출",3],["같은 계산을 적어 두기",4],["막히면 되돌아가기",5],["반복문으로 바꾸기",6]],
    hud:S=>{ const s=S.step, T=TR(S);
      if(s===0||s===1){ const e=T[ti(S,T)]; return [["부른 횟수",e.calls+"번",1],["쌓인 접시",e.st.length+"겹",1],s?["실제 한계",num(LIMIT())+"겹",0]:["답",ended(S,T)?String(e.ret):"?",0]]; }
      if(s===2) return [["옮긴 횟수",S.cnt+"번",1],["가장 적게",(2**HN[S.hn]-1)+"번",0]];
      if(s===3){ const F=fibTree(S.fn), t=ti(S,T), act=F.N.filter(x=>x.in<=t&&x.out>t).length; return [["부른 횟수",F.N.filter(x=>x.in<=t).length+"번",1],["쌓인 깊이",act+"겹",1],["답",ended(S,T)?`f(${S.fn}) = ${F.N[0].v}`:"?",0]]; }
      if(s===4) return [["그냥 부르면",naiveCalls(S.fn)+"번",S.mm?0:1],["적어 두면",memoCalls(S.fn)+"번",S.mm?1:0],["f(40)이면",`${num(naiveCalls(40))} 대 ${memoCalls(40)}`,0]];
      if(s===5){ const e=T[ti(S,T)]; return [["놓아 본 횟수",e.tries+"번",1],["되돌아간 횟수",e.backs+"번",1],["놓인 퀸",e.q.length+" / "+QN[S.qn],0]]; }
      const R=tryRec(S.rn); return [["재귀",R.ok?"성공":"스택 넘침",1],["반복",num(loopSum(RN[S.rn])),1],["쓰는 칸",`${RL[S.rn]}겹 대 2칸`,0]]; },
    steps:[
      {n:"맡기기",k:"직접 해보기",h:"하나 작은 나에게 맡겨요",
       b:`<p>1부터 n까지 더하기가 귀찮으면, <b>하나 작은 나</b>에게 1부터 n−1까지를 맡기고 n만 더해요. 이렇게 자기를 다시 부르는 걸 <b>재귀</b>라고 해요.</p>`,
       c:S=>{ const T=TR(S); return ctl(range("n","n",S.n,3,7,1,S.n,"3","7")+walk(S,T,520))+`<p>${say(T[ti(S,T)])}</p>`; },
       r:`컴퓨터도 함수를 부를 때마다 어디까지 했는지를 호출 스택에 쌓아요. 오류 화면에 보이는 긴 목록이 바로 이 스택이에요.`,
       scene:S=>{ const T=TR(S), e=T[ti(S,T)], st=stack(e,-190,-40), c=card(e,190,-40), lo=S.n-e.calls+1;
         const P=seq(S.n,i=>{ const k=S.n-i; return part("person","pp"+i,-150+i*52,130,{h:50,m:k<lo?"off":e.st.at(-1)===k?"sun":e.st.includes(k)?"acc":"green",delay:i*30}); });
         return {B:[st,c,...P],L:[under(st,"호출 스택"),above(c,e.ret!==undefined?`합(${e.from}) = ${e.ret}`:"기다리는 중",{tone:e.ret!==undefined?"sun":"mute"}),under(P.at(-1),"작은 나",{tone:"mute"}),under(P[0],"처음 부른 나",{tone:"mute"})],V:[[-190,-40,190]]}; }},
      {n:"멈추는 조건",k:"직접 해보기",h:"가장 작은 문제는 바로 답해요",
       b:`<p>맡기기만 하고 멈추지 않으면 어떻게 될까요? 가장 작은 문제는 맡기지 않고 <b>바로 답해야</b> 해요. 이걸 <b>멈추는 조건</b>이라고 해요.</p>`,
       c:S=>{ const T=TR(S); return ctl(picks("합(4)를 구할 때","st",["합(1)이면 바로 1","멈추는 조건 없음"],S.st)+GAP+walk(S,T,420))+`<p>${say(T[ti(S,T)])}${S.st&&!ended(S,T)?" 그림에는 12겹까지만 그려요.":""}</p>`; },
       r:`이 오류를 스택 넘침(stack overflow)이라고 해요. 한계는 언어와 설정마다 달라요.`,
       scene:S=>{ const T=TR(S), e=T[ti(S,T)], st=stack(e,-120,0), c=card(e,140,0); return {B:[st,c],L:[under(st,e.over?"넘쳤어요!":"호출 스택",{tone:e.over?"bad":"mute"}),above(c,e.ret!==undefined?`합(${e.from}) = ${e.ret}`:"기다리는 중",{tone:e.ret!==undefined?"sun":"mute"})],V:[[-120,0,270]]}; }},
      {n:"하노이 탑",k:"직접 해보기",h:"원판을 모두 C로 옮겨요",
       b:`<p>큰 원판은 작은 원판 위에 못 놓아요. 재귀로는 <b>n−1개를 B로, 가장 큰 것을 C로, n−1개를 C로</b>.</p>`,
       c:S=>{ const n=HN[S.hn], win=S.pg[2].length===n; return ctl(picks("원판 수","hn",HN.map(v=>v+"개"),S.hn)+picks("옮기기","mv",MV.map(([a,b])=>PEG[a]+"→"+PEG[b]),-1)+playBtn("solve","재귀로",n===5?260:450))+`<p>${S.msg||(win?`다 옮겼어요! <b>${S.cnt}번</b>${S.cnt===2**n-1?"으로 가장 적게 옮겼어요.":` 옮겼어요. 가장 적게는 ${2**n-1}번이에요.`}`:S.cnt?`${S.cnt}번 옮겼어요.`:"원판 수를 누르면 처음부터예요.")}</p>`; },
       r:`원판 64개면 1초에 하나씩 옮겨도 약 ${big((2**64-1)/31557600)}년 걸려요.`,
       scene:S=>{ const n=HN[S.hn], P=[0,1,2].map(i=>part("pegO","pg"+i,-230+i*230,0,{w:150,d:96,h:130,v:S.pg[i],n})); return {B:P,L:P.map((p,i)=>under(p,["A 처음","B 거쳐 가기","C 목표"][i],{tone:i===2&&S.pg[2].length===n?"ok":"mute"}))}; }},
      {n:"갈라지는 나무",k:"직접 해보기",h:"한 번에 둘을 부르면 나무가 돼요",legend:"노랑: 지금 · 파랑: 답을 기다림 · 초록: 답을 돌려줌",
       b:`<p>피보나치 수 f(n)은 f(n−1)+f(n−2)예요. 한 번에 <b>둘을</b> 부르니 호출이 나무처럼 갈라져요. 왼쪽 가지를 끝까지 마치고 오른쪽으로 가요.</p>`,
       c:S=>{ const F=fibTree(S.fn), T=F.T, t=ti(S,T), e=F.ev[t], nd=e&&F.N[e.i]; return ctl(range("n","fn",S.fn,3,6,1,S.fn,"3","6")+walk(S,T,320))+`<p>${!e?"재생을 눌러 보세요. 위에서부터 불러 내려가요.":e.go?`f(${nd.k})를 불렀어요.${nd.k<2?" 가장 작은 문제라 바로 답해요.":" 다시 둘로 갈라져요."}`:`f(${nd.k}) = ${nd.v}을 돌려줬어요.`}</p>`; },
       r:`가지 하나를 끝까지 파고든 뒤 돌아오는 이 순서는 그래프의 깊이 우선 탐색(DFS)과 같아요.`,
       scene:S=>{ const F=fibTree(S.fn), t=ti(S,F.T), z=d=>(F.D-d)*58+8, at=[], B=[], W=[];
         F.N.forEach((nd,i)=>{ if(nd.in>t) return; const done=nd.out<=t, now=F.ev[t]?.i===i; at[i]=vn("fn"+i,F.u[i],z(nd.d),{text:done?String(nd.v):`f(${nd.k})`,m:now?"sun":done?"green":"acc",fs:done?17:12}); B.push(at[i]); });
         F.N.forEach((nd,i)=>nd.kids.forEach(k=>{ if(at[i]&&at[k]) W.push(edge(at[i],at[k],F.N[k].out>t?"sun":"mute")); }));
         const e=F.ev[t], L=e?[{id:"now",x:at[e.i].x+20,y:at[e.i].y+20,z:at[e.i].z+14,dy:-28,text:e.go?`f(${F.N[e.i].k}) 부름`:`${F.N[e.i].v} 돌려줌`,tone:"sun"}]:[];
         const um=Math.max(...F.u); return {B,L,W,V:[[-um/2-30,um/2+30,z(0)+60],[um/2+30,-um/2-30,0]]}; }},
      {n:"또 계산",k:"직접 해보기",h:"같은 걸 몇 번이나 다시 해요",legend:"초록: 처음 계산 · 빨강: 또 계산 · 노랑: 적어 둔 답 · 회색: 안 해도 됨",
       b:`<p>나무를 보면 f(2), f(3)을 <b>몇 번이나</b> 다시 계산해요. 한 번 구한 답을 적어 두고 꺼내 쓰면 어떨까요? 이걸 <b>메모하기</b>라고 해요.</p>`,
       c:S=>ctl(picks("어떻게 부를까요?","mm",["그냥 부르기","적어 두기"],S.mm)+range("n","fn",S.fn,3,6,1,S.fn,"3","6"))+`<p>f(${S.fn})는 그냥 부르면 <b>${naiveCalls(S.fn)}번</b>, 적어 두면 <b>${memoCalls(S.fn)}번</b> 불러요. f(40)이면 ${num(naiveCalls(40))}번 대 ${memoCalls(40)}번이에요.</p>`,
       r:`그냥 부르면 n이 하나 늘 때마다 호출이 약 1.6배씩 늘어요. 적어 두는 생각을 표로 넓힌 것이 다음 레슨의 동적 계획법이에요.`,
       scene:S=>{ const F=fibTree(S.fn), M=marks(S.fn,S.mm), z=d=>(F.D-d)*58+8, at=F.N.map((nd,i)=>vn("fn"+i,F.u[i],z(nd.d),{text:`f(${nd.k})`,fs:12,m:{first:"green",again:"bad",hit:"sun",skip:"off"}[M[i]],ring:M[i]==="hit"?1:0}));
         const W=[]; F.N.forEach((nd,i)=>nd.kids.forEach(k=>W.push(edge(at[i],at[k],M[k]==="skip"?"mute":"solid")))); const um=Math.max(...F.u); return {B:at,W,V:[[-um/2-30,um/2+30,z(0)+60],[um/2+30,-um/2-30,0]]}; }},
      {n:"되돌아오기",k:"직접 해보기",h:"막히면 한 걸음 물러나요",legend:"노랑: 놓을 수 있는 칸 · 보라: 부딪히는 칸 · 파랑: 방금 치운 칸",
       b:`<p>퀸은 가로, 세로, 대각선으로 공격해요. 줄마다 하나씩 놓다가 놓을 칸이 없으면 <b>한 줄 돌아가</b> 다른 칸을 해 봐요. 이걸 <b>되추적</b>이라고 해요.</p>`,
       c:S=>{ const T=TR(S), e=T[ti(S,T)]; return ctl(picks("판 크기","qn",QN.map(n=>n+"×"+n),S.qn)+GAP+walk(S,T,QN[S.qn]===8?40:300))+`<p>${e.done?`<b>${e.tries}번</b> 놓아 보고 ${e.backs}번 되돌아가서 찾았어요.`:e.rm?`${e.rm[0]+1}번째 줄에서 더 갈 곳이 없어요. 퀸을 치우고 옆 칸을 해 봐요.`:e.tr?`${e.tr[0]+1}번째 줄 ${e.tr[1]+1}번째 칸: ${e.ok?"공격받지 않아서 놓아요.":"다른 퀸과 부딪혀요."}`:"재생을 눌러 보세요."}</p>`; },
       r:`8×8 판에 서로 공격하지 않게 놓는 방법은 모두 92가지예요. 스도쿠 풀이도 같은 생각으로 해요.`,
       scene:S=>{ const N=QN[S.qn], T=TR(S), e=T[ti(S,T)], is=(p,r,c)=>p&&p[0]===r&&p[1]===c, v=seq(N,r=>seq(N,c=>e.q[r]===c?"Q":is(e.tr,r,c)?(e.ok?"*":"+"):is(e.rm,r,c)?"o":".").join("")), b=part("boardO","bd",0,0,{w:N*36,d:N*36,h:30,v,chess:1});
         return {B:[b],L:[under(b,e.done?"다 놓았어요!":e.rm?"되돌아가요":e.tr?(e.ok?"놓을 수 있어요":"부딪혀요"):"빈 판",{tone:e.done?"ok":e.rm||e.tr&&!e.ok?"bad":"mute"})],V:[[-150,-150,0],[150,150,0]]}; }},
      {n:"반복으로",k:"직접 해보기",h:"접시 대신 변수 두 칸으로",
       b:`<p>재귀는 접시를 쌓으며 기억하지만, 반복문은 <b>변수 몇 개</b>만 고쳐 쓰며 같은 일을 해요. 이 브라우저에서 둘 다 실제로 돌려 볼게요.</p>`,
       c:S=>{ const R=tryRec(S.rn), v=loopSum(RN[S.rn]); return ctl(picks("1부터 몇까지 더할까요?","rn",RL,S.rn))+`<p>${R.ok?`재귀도 반복도 <b>${num(v)}</b>를 구했어요.`:`재귀는 스택이 넘쳐 <b>실패</b>했어요. 반복은 변수 두 칸으로 ${num(v)}를 구했어요.`}</p>`; },
       r:`깊이 들어가는 일은 스택을 직접 만들어 반복문으로 돌리기도 해요. 깊이가 얕으면 재귀가 더 읽기 쉬워요.`,
       scene:S=>{ const n=RN[S.rn], R=tryRec(S.rn), lab=n<=10?seq(n,i=>`합(${n-i})`):[`합(${short(n)})`,`합(${short(n-1)})`,"…","…","…","…","…","합(3)","합(2)","합(1)"];
         if(!R.ok) lab.splice(-3,3,"…","…","넘침!"); const st=part("plateO","stk",-170,0,{w:100,d:100,h:14+lab.length*20,v:lab,m:R.ok?"sun":"bad"});
         const lp=part("chip","lp",150,-50,{w:96,d:96,h:30,icon:"loop",m:"sun"}), vs=part("cardO","vs",110,110,{w:56,d:40,h:60,text:"s",fs:24}), vk=part("cardO","vk",200,110,{w:56,d:40,h:60,text:"k",fs:24});
         return {B:[st,lp,vs,vk],L:[under(st,R.ok?`재귀: ${RL[S.rn]}겹`:"재귀: 스택 넘침",{tone:R.ok?"mute":"bad"}),above(lp,"반복: 변수 두 칸",{tone:"ok"})],V:[[-170,0,240]]}; }}
    ]};
})();

/* ═════════ 2. 적어 두고 다시 쓰기 ═════════ */
const DP=(()=>{
  // 계단: 한 번에 1·2칸(또는 1·2·3칸)
  const ways=memo((n,j)=>{ const J=j?[1,2,3]:[1,2], w=[1]; for(let i=1;i<=n;i++) w[i]=J.reduce((s,k)=>s+(i>=k?w[i-k]:0),0); return w; });
  const stairCalls=memo((n,j)=>{ const J=j?[1,2,3]:[1,2], c=[1]; for(let i=1;i<=n;i++) c[i]=1+J.reduce((s,k)=>s+(i>=k?c[i-k]:0),0); return c[n]; });
  // 격자 길 세기: 칸마다 위 + 왼쪽
  const GR=5, GC=6, WALLS=[[1,2],[2,4],[3,1]];
  const grid=memo(g=>{ const wall=(r,c)=>!!g&&WALLS.some(([a,b])=>a===r&&b===c), v=seq(GR,()=>Array(GC).fill(null)), T=[{v:v.map(x=>[...x])}];
    for(let r=0;r<GR;r++) for(let c=0;c<GC;c++){ const w=wall(r,c); v[r][c]=w?0:!r&&!c?1:(r?v[r-1][c]:0)+(c?v[r][c-1]:0); T.push({v:v.map(x=>[...x]),r,c,w}); } return {T,wall}; });
  // 거스름돈: 금액마다 가장 적은 동전 수
  const CS=[[1,3,4],[1,5,6,9],[1,2,5]];
  const change=memo((s,A)=>{ const c=CS[s], d=[0], from=[0], T=[{d:[0]}]; for(let a=1;a<=A;a++){ let b=1e9,k=0; c.forEach(x=>{ if(x<=a&&d[a-x]+1<b){ b=d[a-x]+1; k=x; } }); d[a]=b; from[a]=k; T.push({d:[...d],a,k}); } return {T,from}; });
  const coinsOf=(from,a)=>{ const o={}; while(a>0){ o[from[a]]=(o[from[a]]||0)+1; a-=from[a]; } return o; };
  // 배낭: 물건까지 쓰고 무게 c일 때 가장 큰 점수
  const IT=[["물병",1,1],["책",3,4],["옷",4,5],["카메라",5,7]];
  const knap=memo(cap=>{ const n=IT.length, v=seq(n+1,i=>Array(cap+1).fill(i?null:0)), T=[{v:v.map(r=>[...r])}];
    for(let i=1;i<=n;i++){ const [,w,val]=IT[i-1]; for(let c=0;c<=cap;c++){ const skip=v[i-1][c], take=c>=w?v[i-1][c-w]+val:-1; v[i][c]=Math.max(skip,take); T.push({v:v.map(r=>[...r]),i,c,skip,take,w}); } }
    const pick=[]; let c=cap; for(let i=n;i>0;i--) if(v[i][c]!==v[i-1][c]){ pick.unshift(IT[i-1][0]); c-=IT[i-1][1]; } return {T,pick,best:v[n][cap]}; });
  // 편집 거리
  const EP=[["kitten","sitting"],["sunday","saturday"],["알고리즘","알고있음"]];
  const clean=s=>[...String(s).replace(/[\s,]/g,"")].slice(0,8).join("");
  const editT=memo((a,b)=>{ const A=[...a], B=[...b], la=A.length, lb=B.length, d=seq(la+1,i=>seq(lb+1,j=>!i?j:!j?i:null)), T=[{d:d.map(r=>[...r])}];
    for(let i=1;i<=la;i++) for(let j=1;j<=lb;j++){ const same=A[i-1]===B[j-1], dg=d[i-1][j-1]+(same?0:1), up=d[i-1][j]+1, lf=d[i][j-1]+1; d[i][j]=Math.min(dg,up,lf); T.push({d:d.map(r=>[...r]),i,j,same,dg,up,lf}); }
    // 거슬러 찾기
    const path=[[la,lb]], ops=[]; let i=la, j=lb;
    while(i>0||j>0){ if(i&&j&&A[i-1]===B[j-1]&&d[i][j]===d[i-1][j-1]){ ops.push(["keep",A[i-1]]); i--; j--; } else if(i&&j&&d[i][j]===d[i-1][j-1]+1){ ops.push(["sub",A[i-1],B[j-1]]); i--; j--; } else if(i&&d[i][j]===d[i-1][j]+1){ ops.push(["del",A[i-1]]); i--; } else { ops.push(["ins",B[j-1]]); j--; } path.push([i,j]); }
    return {T,A,B,d,path,ops}; });
  const opTxt=o=>o[0]==="keep"?`${o[1]} 그대로`:o[0]==="sub"?`<b>${o[1]}→${o[2]}</b> 바꿈`:o[0]==="del"?`<b>${o[1]}</b> 지움`:`<b>${o[1]}</b> 넣음`;
  // 표 하나 그리기: 줄마다 rowO, 줄 사이 sp
  const tbl=(rows,o)=>{ const {cw=34,sp=50,id="tb",cur,src=[],path=[],bad=[],no}=o, y0=-(rows.length-1)*sp/2;
    return rows.map((r,i)=>cells(id+i,r.map(x=>x===null?null:String(x)),0,y0+i*sp,cw,{fs:Math.min(17,cw*.5),on:cur&&cur[0]===i?[cur[1]]:[],ok:[...src,...path].filter(p=>p[0]===i).map(p=>p[1]),bad:bad.filter(p=>p[0]===i).map(p=>p[1]),no:no&&i===rows.length-1?1:0})); };
  const edScene=(S,e,path,back)=>{ const E=editT(S.ea,S.eb), cw=34, sp=46, B=tbl(e.d,{cw,sp,id:"ed",cur:e.i?[e.i,e.j]:null,src:e.i&&!back?[[e.i-1,e.j-1],[e.i-1,e.j],[e.i,e.j-1]]:[],path}), x0=-(E.B.length+1)*cw/2, y0=-E.A.length*sp/2;
    E.A.forEach((ch,i)=>B.push(part("cardO","ea"+i,x0-30,y0+(i+1)*sp,{w:30,d:22,h:24,text:ch,fs:15,m:e.i===i+1?"sun":"white"})));
    E.B.forEach((ch,j)=>B.push(part("cardO","eb"+j,x0+(j+1.5)*cw,y0-sp+10,{w:30,d:20,h:24,text:ch,fs:15,m:e.j===j+1?"sun":"white"})));
    return {B,L:[],V:[[x0-50,y0-sp,0],[-x0+10,-y0+20,0]]}; };
  // 언제 쓸까: 그냥 부를 때 호출 수와 서로 다른 작은 문제 수
  const WH=memo(()=>{ const st=n=>{ let a=1,b=1; for(let k=2;k<=n;k++) [a,b]=[b,1+a+b]; return b; };
    const ed=n=>{ const E=seq(n+1,()=>Array(n+1).fill(1)); for(let i=1;i<=n;i++) for(let j=1;j<=n;j++) E[i][j]=1+E[i-1][j]+E[i][j-1]+E[i-1][j-1]; return E[n][n]; };
    const gd=n=>{ const G=seq(n,()=>Array(n).fill(1)); for(let r=0;r<n;r++) for(let c=0;c<n;c++) if(r||c) G[r][c]=1+(r?G[r-1][c]:0)+(c?G[r][c-1]:0); return G[n-1][n-1]; };
    let pm=0, f=1; for(let k=0;k<=8;k++){ pm+=f; f*=8-k; }
    return [["계단 30칸",st(30),31,1],["격자 10×10 길",gd(10),100,1],["8글자 편집 거리",ed(8),81,1],["8명 줄 세우기 모두",pm,pm,0]]; });
  const TR=S=>[()=>seq(S.sn+1,i=>i),()=>grid(S.gw).T,()=>change(S.cs,S.am).T,()=>knap(S.cap).T,()=>editT(S.ea,S.eb).T,()=>editT(S.ea,S.eb).path][S.step]?.()||[0];
  return {id:"dp",title:"적어 두고 다시 쓰기",sub:"작은 문제의 답을 표에 적어 두면, 큰 문제가 덧셈 몇 번으로 풀려요.",legend:SIM,key:"동적 계획법 DP dynamic programming 메모 표 채우기 거스름돈 배낭 knapsack 편집 거리 레벤슈타인",
    init:()=>({step:0,t:0,sn:6,jm:0,gw:0,cs:0,am:10,cap:7,ep:0,ea:"kitten",eb:"sitting",wp:0}),
    enter:S=>{ S.t=1e9; },
    changed:(S,k)=>{ if(k==="ep"){ [S.ea,S.eb]=EP[S.ep]; } if(k==="ea"||k==="eb"){ S[k]=clean(S[k]); S.ep=-1; } if(k!=="t") S.t=1e9; },
    acts:{go:goAct(TR)},
    goals:[["작은 답으로 큰 답 만들기",0],["표를 채우는 순서",1],["거스름돈 표",2],["배낭 싸기 표",3],["두 글의 닮은 정도",4],["답을 거슬러 찾기",5],["언제 쓸 수 있나",6]],
    hud:S=>{ const s=S.step, T=TR(S), t=ti(S,T);
      if(s===0){ const w=ways(S.sn,S.jm); return [["채운 칸",t+1+"칸",1],["방법",t===S.sn?w[S.sn]+"가지":"?",1],["그냥 재귀면",num(stairCalls(S.sn,S.jm))+"번 호출",0]]; }
      if(s===1){ const e=T[t], v=e.v[GR-1][GC-1]; return [["채운 칸",`${t} / ${GR*GC}`,1],["도착까지 길",v===null?"?":v+"가지",1]]; }
      if(s===2){ const e=T[t]; return [["금액",(e.a||0)+"원",0],["가장 적은 동전",(e.d.at(-1)??0)+"개",1],["채운 칸",t+1+"칸",0]]; }
      if(s===3){ const K=knap(S.cap), e=T[t]; return [["지금 칸",e.i?`${IT[e.i-1][0]}까지 · ${e.c}kg`:"–",1],["이 칸의 점수",e.i?String(e.v[e.i][e.c]):"–",1],["가장 좋은 답",ended(S,T)?K.best+"점":"?",0]]; }
      if(s===4){ const E=editT(S.ea,S.eb), e=T[t]; return [["채운 칸",`${t} / ${T.length-1}`,1],["지금 칸의 값",e.i?String(e.d[e.i][e.j]):"–",1],["거리",ended(S,T)?String(E.d[E.A.length][E.B.length]):"?",0]]; }
      if(s===5){ const E=editT(S.ea,S.eb), o=E.ops.slice(0,t), c=k=>o.filter(x=>x[0]===k).length; return [["바꿈",c("sub")+"번",1],["넣기",c("ins")+"번",1],["지우기",c("del")+"번",1]]; }
      const w=WH()[S.wp]; return [["그냥 부르면",num(w[1])+"번",0],["서로 다른 작은 문제",num(w[2])+"개",1]]; },
    steps:[
      {n:"계단",k:"직접 해보기",h:"계단을 오르는 방법은 몇 가지?",
       b:`<p>한 번에 1칸이나 2칸 올라요. n번째 칸에는 <b>바로 아래</b>나 <b>두 칸 아래</b>에서 와요. 둘을 더해요.</p>`,
       c:S=>{ const w=ways(S.sn,S.jm), t=ti(S,TR(S)); return ctl(picks("한 번에","jm",["1·2칸","1·2·3칸"],S.jm)+range("계단 수","sn",S.sn,2,10,1,S.sn+"칸","2칸","10칸")+walk(S,TR(S),480,"채운 칸"))+`<p>${t===0?"땅에 서 있는 방법은 1가지예요.":t===S.sn?`덧셈 몇 번으로 <b>${w[S.sn]}가지</b>를 셌어요.`:`${t}번째 칸: ${(S.jm?[1,2,3]:[1,2]).filter(k=>t>=k).map(k=>w[t-k]).join(" + ")} = <b>${w[t]}</b>`}</p>`; },
       r:`작은 답을 적어 두고 큰 답을 만드는 이 방법이 동적 계획법(DP)이에요.`,
       scene:S=>{ const n=S.sn, w=ways(n,S.jm), t=ti(S,TR(S)), J=S.jm?3:2, hh=i=>22+i*13;
         const B=seq(n+1,i=>part("cardO","st"+i,-250+i*50,0,{w:46,d:64,h:hh(i),text:i<=t?String(w[i]):"?",fs:17,m:i===t?"sun":i<t&&t-i<=J?"green":i<=t?"white":"steel",delay:i*25})), me=part("person","me",-250+t*50,0,{z:hh(t),h:48});
         return {B:[...B,me],L:[above(me,t?`${w[t]}가지`:"출발",{tone:"sun"}),under(B[n],"꼭대기",{tone:"mute"})],V:[[-250,0,0],[-250+n*50,0,hh(n)+70]]}; }},
      {n:"표 채우기",k:"직접 해보기",h:"순서만 잘 지키면 돼요",legend:"노랑: 지금 칸 · 초록: 더하는 칸 · 빨강: 벽",
       b:`<p>왼쪽 위에서 오른쪽 아래로, 오른쪽이나 아래로만 가요. 칸마다 <b>위 칸 + 왼쪽 칸</b>이에요. 줄마다 왼쪽부터 채우면 필요한 값이 언제나 먼저 있어요.</p>`,
       c:S=>{ const T=TR(S), e=T[ti(S,T)]; return ctl(picks("벽","gw",["벽 없음","벽 세 개"],S.gw)+GAP+walk(S,T,260,"채운 칸"))+`<p>${e.r===undefined?"재생을 눌러 보세요.":e.w?"벽이라 0이에요. 여기로는 못 지나가요.":!e.r&&!e.c?"출발점은 1가지예요.":`위 ${e.r?T.at(-1).v[e.r-1][e.c]:0} + 왼쪽 ${e.c?T.at(-1).v[e.r][e.c-1]:0} = <b>${e.v[e.r][e.c]}</b>`}${ended(S,T)?` 길을 하나씩 걷지 않고 칸 ${GR*GC}개만 채웠어요.`:""}</p>`; },
       scene:S=>{ const {T,wall}=grid(S.gw), e=T[ti(S,T)], rows=e.v.map((r,i)=>r.map((x,j)=>wall(i,j)?"벽":x));
         const B=tbl(rows,{cw:54,sp:56,id:"gr",cur:e.r!==undefined?[e.r,e.c]:null,src:e.r!==undefined&&!e.w?[[e.r-1,e.c],[e.r,e.c-1]]:[],bad:WALLS.filter(()=>S.gw)});
         return {B,L:[{id:"go0",x:-GC*27+27,y:-2*56,z:14,dy:-26,text:"출발",tone:"mute"},{id:"go1",x:GC*27-27,y:2*56,z:14,dy:34,text:"도착",tone:"mute"}]}; }},
      {n:"거스름돈",k:"직접 해보기",h:"동전을 가장 적게 쓰려면?",legend:"노랑: 지금 금액 · 초록: 동전 하나를 빼고 본 금액",
       b:`<p>a원의 답은 동전 c 하나를 쓰고 남은 <b>a−c원의 답 + 1</b> 중 가장 작은 값이에요. 0원부터 채워요.</p>`,
       c:S=>{ const {T,from}=change(S.cs,S.am), e=T[ti(S,T)], o=e.a?coinsOf(from,e.a):{}; return ctl(picks("동전(원)","cs",CS.map(c=>c.join("·")),S.cs)+range("금액","am",S.am,3,15,1,S.am+"원","3원","15원")+walk(S,T,380,"채운 칸"))+`<p>${e.a?`${e.a}원은 <b>${e.d[e.a]}개</b>: ${Object.entries(o).map(([c,k])=>`${c}원×${k}`).join(", ")}`:"0원은 동전 0개예요. 재생을 눌러 보세요."}</p>`; },
       r:`큰 것부터면 6원은 4+1+1, 세 개예요. 표는 3+3을 찾아요.`,
       scene:S=>{ const {T,from}=change(S.cs,S.am), e=T[ti(S,T)], row=seq(S.am+1,a=>a<e.d.length?String(e.d[a]):null), cw=Math.min(36,480/(S.am+1));
         const r=cells("cr",row,0,-50,cw,{no:1,fs:15,on:e.a?[e.a]:[],ok:e.a?CS[S.cs].filter(c=>c<=e.a).map(c=>e.a-c):[]}), o=e.a?coinsOf(from,e.a):{}, ks=Object.keys(o).map(Number).sort((a,b)=>b-a);
         const C=ks.map((c,i)=>part("coinO","cn"+c,(i-(ks.length-1)/2)*120,110,{w:54,d:54,n:o[c],text:c+"원",fs:13}));
         return {B:[r,...C],L:C.map((b,i)=>under(b,`×${o[ks[i]]}`,{tone:"mute"})),V:[[-250,-50,0],[250,-50,0],[0,150,0]]}; }},
      {n:"배낭 싸기",k:"직접 해보기",h:"무게 안에서 점수를 가장 크게",legend:"노랑: 지금 칸 · 초록: 넣지 않을 때와 넣을 때 보는 칸",
       b:`<p>칸 하나는 ‘이 물건까지 쓰고 가방이 c kg일 때 가장 큰 점수’예요. <b>안 넣기</b>(바로 위 칸)와 <b>넣기</b>(위 줄 c−무게 칸 + 점수) 중 큰 값을 적어요.</p>`,
       c:S=>{ const K=knap(S.cap), T=K.T, e=T[ti(S,T)]; return ctl(range("가방이 견디는 무게","cap",S.cap,4,9,1,S.cap+"kg","4kg","9kg")+walk(S,T,140,"채운 칸"))+`<p>${ended(S,T)?`가장 좋은 답은 <b>${K.best}점</b>: ${K.pick.join(", ")}`:e.i?`${IT[e.i-1][0]}, ${e.c}kg: 안 넣기 ${e.skip}${e.take<0?", 넣기는 너무 무거워요":`, 넣기 ${e.take-IT[e.i-1][2]}+${IT[e.i-1][2]}=${e.take}`} → <b>${e.v[e.i][e.c]}</b>`:"맨 윗줄은 물건이 없어서 모두 0이에요."}</p>`; },
       scene:S=>{ const K=knap(S.cap), T=K.T, e=T[ti(S,T)], cw=34, sp=56, B=tbl(e.v,{cw,sp,id:"kn",no:1,cur:e.i?[e.i,e.c]:null,src:e.i?[[e.i-1,e.c],...(e.take>=0?[[e.i-1,e.c-e.w]]:[])]:[]}), x=-(S.cap+1)*cw/2-62;
         const P=IT.map(([n,w,v],i)=>part("pack","it"+i,x,(i+1-2)*sp,{w:80,d:28,h:20,text:`${w}kg ${v}점`,fs:11,m:e.i===i+1?"sun":"card"}));
         return {B:[...B,...P],L:[{id:"emp",x,y:-2*sp,z:0,dy:0,text:"빈 가방",tone:"mute"},under(P[3],IT[3][0],{tone:"mute"})]}; }},
      {n:"닮은 정도",k:"직접 해보기",h:"글자를 몇 번 고치면 같아질까?",legend:"노랑: 지금 칸 · 초록: 보는 세 칸",
       b:`<p>위 글을 아래 글로 바꾸는 가장 적은 고침 수를 <b>편집 거리</b>라고 해요. 같은 글자면 <b>왼쪽 위 대각선</b> 값 그대로, 다르면 세 이웃 중 가장 작은 값 + 1이에요.</p>`,
       c:S=>{ const T=TR(S), e=T[ti(S,T)], E=editT(S.ea,S.eb); return ctl(picks("보기","ep",EP.map(p=>p[0]),S.ep)+`<div style="display:flex;gap:8px;margin-top:8px">${inp("세로 글","ea",S.ea)+inp("가로 글","eb",S.eb)}</div>`+walk(S,T,170,"채운 칸"))+`<p>${e.i?`${E.A[e.i-1]}와 ${E.B[e.j-1]}: ${e.same?"같아서 대각선 그대로":"달라서 셋 중 가장 작은 값 + 1"} → <b>${e.d[e.i][e.j]}</b>`:"맨 윗줄과 왼쪽 줄은 글자 수만큼 넣거나 지우는 값이에요."}</p>`; },
       scene:S=>{ const T=TR(S); return edScene(S,T[ti(S,T)],[]); }},
      {n:"거슬러 찾기",k:"직접 해보기",h:"답이 어디서 왔는지 따라가요",legend:"초록: 거슬러 온 길",
       b:`<p>칸마다 <b>어느 이웃에서 왔는지</b> 따져 보면 무엇을 고쳤는지 알 수 있어요. 오른쪽 아래에서 왼쪽 위로 거슬러 가요.</p>`,
       c:S=>{ const E=editT(S.ea,S.eb), t=ti(S,E.path), o=E.ops.slice(0,t).reverse(); return ctl(picks("보기","ep",EP.map(p=>p[0]),S.ep)+GAP+walk(S,E.path,420,"거슬러 간 칸"))+`<p>${t?o.map(opTxt).join(" · "):"대각선은 바꾸거나 그대로, 위는 지우기, 왼쪽은 넣기예요."}</p>`; },
       r:`배낭 표도 이렇게 넣은 물건을 찾아요. 두 파일의 다른 곳 찾기도 같은 생각에서 나왔어요.`,
       scene:S=>{ const E=editT(S.ea,S.eb), t=ti(S,E.path); return edScene(S,{d:E.d,i:E.path[t][0]||null,j:E.path[t][1]},E.path.slice(0,t+1),1); }},
      {n:"언제 쓸까",k:"직접 해보기",h:"겹치는 작은 문제가 있을 때",
       b:`<p>두 가지가 맞아야 해요. 같은 작은 문제가 <b>여러 번</b> 나오고, 작은 문제의 답으로 <b>큰 답을 만들 수</b> 있어야 해요. 막대 두 개를 견줘 봐요.</p>`,
       c:S=>{ const w=WH()[S.wp]; return ctl(picks("문제","wp",WH().map(x=>x[0]),S.wp))+`<p>${w[3]?`그냥 부르면 ${num(w[1])}번인데 서로 다른 문제는 <b>${num(w[2])}개</b>뿐이에요. 적어 두면 크게 줄어요.`:"나열하는 순서가 모두 달라서 <b>겹치는 문제가 없어요.</b> 적어 둬도 줄지 않아요."}</p>`; },
       r:`‘같은 곳을 두 번 지나지 않는 가장 긴 길’은 작은 답을 이어 붙일 수 없어서 이 방법이 통하지 않아요.`,
       scene:S=>{ const w=WH()[S.wp], h=v=>12+Math.log10(v)*32, a=part("bar","wa",-90,0,{w:84,d:84,h:h(w[1]),m:"bad",grow:1}), b=part("bar","wb",90,0,{w:84,d:84,h:h(w[2]),m:w[3]?"green":"steel",grow:1}), dr=part("drawers","dr",260,-30,{w:90,d:50,h:84,r:3,c:3,open:w[3]?4:-1});
         return {B:[a,b,dr],L:[above(a,`그냥 ${big(w[1])}번`,{tone:"bad"}),above(b,`적으면 ${big(w[2])}칸`,{tone:w[3]?"ok":"mute"}),under(dr,"적어 둔 표",{tone:"mute"})]}; }}
    ]};
})();

/* ═════════ 3. 눈앞의 가장 좋은 것 ═════════ */
const GREEDY=(()=>{
  // 거스름돈: 큰 것부터 vs 가장 적게(표로 계산)
  const GS=[[10,50,100,500],[1,3,4],[1,7,10]], GU=[10,1,1];
  const greedyC=(c,a)=>{ const o={}; for(const x of [...c].sort((p,q)=>q-p)){ const k=Math.floor(a/x); if(k){ o[x]=k; a-=k*x; } } return o; };
  const bestT=memo(s=>{ const c=GS[s], M=30*GU[s], d=[0], from=[0]; for(let a=1;a<=M;a++){ d[a]=1e9; for(const x of c) if(x<=a&&d[a-x]+1<d[a]){ d[a]=d[a-x]+1; from[a]=x; } } return {d,from}; });
  const bestC=(s,a)=>{ const {from}=bestT(s), o={}; while(a>0){ o[from[a]]=(o[from[a]]||0)+1; a-=from[a]; } return o; };
  const cnt=o=>Object.values(o).reduce((x,y)=>x+y,0);
  const wrong=memo(s=>seq(30,i=>(i+1)*GU[s]).filter(a=>cnt(greedyC(GS[s],a))>bestT(s).d[a]).length);
  const coins=(o,y,pre)=>{ const ks=Object.keys(o).map(Number).sort((a,b)=>b-a); return ks.map((c,i)=>part("coinO",pre+c,-130+i*100,y,{w:54,d:54,n:o[c],text:c,fs:14})); };
  // 회의실: 시작과 끝(시)
  const MT=[[9,13],[9.5,10.5],[9,11],[11,12.5],[12.5,14],[13.5,14.5],[14,15.5],[13,16],[15.5,17],[16.5,18]], NM="ABCDEFGHIJ";
  const ov=(a,b)=>MT[a][0]<MT[b][1]&&MT[b][0]<MT[a][1];
  const RULE=[m=>m[1],m=>m[0],m=>m[1]-m[0]], RN=["일찍 끝나는 것","일찍 시작하는 것","짧은 것"];
  const meet=memo(g=>{ const o=MT.map((_,i)=>i).sort((a,b)=>RULE[g](MT[a])-RULE[g](MT[b])||a-b), ch=[], T=[{ch:[]}]; for(const i of o){ const ok=ch.every(j=>!ov(i,j)); if(ok) ch.push(i); T.push({ch:[...ch],i,ok}); } return T; });
  const OPT=memo(()=>{ let best=[]; const all=[]; for(let s=0;s<1<<MT.length;s++){ const a=MT.map((_,i)=>i).filter(i=>s>>i&1); if(a.every((i,k)=>a.slice(k+1).every(j=>!ov(i,j)))){ if(a.length>best.length){ best=a; all.length=0; } if(a.length===best.length) all.push(a); } } return all; });
  const fmt=h=>`${Math.floor(h)}:${h%1?"30":"00"}`;
  const meetScene=(S,st)=>{ const B=MT.map((m,i)=>{ const k=st(i), hi=k==="green"||k==="sun"||k==="bad"; return part("cardO","mt"+i,((m[0]+m[1])/2-13.5)*48,(i-4.5)*36,{w:(m[1]-m[0])*48-4,d:26,h:hi?34:14,text:NM[i],fs:13,m:k,delay:i*20}); }), ru=part("rowO","ruler",0,(10-4.5)*36+12,{w:9*48,d:28,h:6,v:seq(9,i=>String(9+i)),fs:13});
    return {B:[...B,ru],W:seq(10,h=>({p:[[(h-4.5)*48,-4.5*36-20,1],[(h-4.5)*48,(10-4.5)*36-4,1]],tone:"mute"})),L:[under(ru,"시각",{tone:"mute",dy:62})]}; };
  // 허프만 부호
  const HT=["ABRACADABRA","MISSISSIPPI","간장 공장 공장장"];
  const huff=memo(s=>{ const f=new Map(); for(const ch of s) f.set(ch,(f.get(ch)||0)+1);
    const N=[...f].map(([c,w])=>({c:c===" "?"_":c,w,kids:[],at:-1})).sort((a,b)=>b.w-a.w), live=N.map((_,i)=>i), M=[];
    while(live.length>1){ live.sort((a,b)=>N[a].w-N[b].w||a-b); const [a,b]=live.splice(0,2); N.push({w:N[a].w+N[b].w,kids:[a,b],at:M.length}); M.push([a,b]); live.push(N.length-1); }
    const root=N.length-1, code=[], dep=[]; const g=(i,c,d)=>{ dep[i]=d; if(!N[i].kids.length) code[i]=c||"0"; N[i].kids.forEach((k,j)=>g(k,c+j,d+1)); }; g(root,"",0);
    const k=f.size, fixed=Math.max(1,Math.ceil(Math.log2(k)))*s.length, bits=N.reduce((t,n,i)=>t+(n.kids.length?0:n.w*code[i].length),0);
    return {N,M,root,code,dep,u:lay(N,root,64),D:Math.max(...dep),fixed,bits,k,T:seq(M.length+1,i=>i)}; });
  // 배낭에 욕심 부리기
  const KI=[["카메라",6,30],["책",5,20],["옷",5,20],["간식",2,3]], KC=10, KR=["1kg당 점수 높은 것","점수 높은 것","가벼운 것"];
  const kord=r=>KI.map((_,i)=>i).sort((a,b)=>r===0?KI[b][2]/KI[b][1]-KI[a][2]/KI[a][1]||a-b:r===1?KI[b][2]-KI[a][2]||a-b:KI[a][1]-KI[b][1]||a-b);
  const kgreedy=(r,fr)=>{ let left=KC, val=0; const got=[]; for(const i of kord(r)){ const [n,w,v]=KI[i]; if(w<=left){ got.push([i,1]); left-=w; val+=v; } else if(fr&&left>0){ got.push([i,left/w,left]); val+=v*left/w; left=0; } } return {got,val}; };
  const kbest=memo(fr=>{ if(fr) return kgreedy(0,1); let b={got:[],val:0}; for(let s=0;s<16;s++){ const a=[0,1,2,3].filter(i=>s>>i&1), w=a.reduce((t,i)=>t+KI[i][1],0), v=a.reduce((t,i)=>t+KI[i][2],0); if(w<=KC&&v>b.val) b={got:a.map(i=>[i,1]),val:v}; } return b; });
  // 시험 시간표: 같은 학생이 듣는 과목끼리는 다른 시간(색). 두 무리 4+4, i와 j가 다르면 이어져 있어요.
  const SUB=["국어","영어","수학","과학","음악","미술","체육","역사"], EDGE=[]; for(let i=0;i<4;i++) for(let j=0;j<4;j++) if(i!==j) EDGE.push([i,4+j]);
  const color=ord=>{ const c=[]; for(const v of ord){ const used=new Set(EDGE.filter(e=>e.includes(v)).map(e=>c[e[0]===v?e[1]:e[0]]).filter(x=>x!==undefined)); let k=0; while(used.has(k)) k++; c[v]=k; } return c; };
  const TRY=memo(()=>{ const r=rng(11), out=[]; for(let t=0;t<40;t++){ const ord=t?shuffleR(seq(8,i=>i),r):[0,4,1,5,2,6,3,7], c=color(ord); out.push({ord,c,k:Math.max(...c)+1}); } return out; });
  const CM=["acc","sun","green","bad","violet","teal"];
  // 정답과의 차이: 무작위 배낭 300개
  const GAPS=memo(()=>{ const r=rng(21), out=[]; for(let k=0;k<300;k++){ const it=seq(8,()=>[1+Math.floor(r()*12),1+Math.floor(r()*20)]), cap=18, dp=Array(cap+1).fill(0);
      for(const [w,v] of it) for(let c=cap;c>=w;c--) dp[c]=Math.max(dp[c],dp[c-w]+v);
      let left=cap, g=0; for(const [w,v] of [...it].sort((a,b)=>b[1]/b[0]-a[1]/a[0])) if(w<=left){ left-=w; g+=v; }
      const one=Math.max(...it.filter(x=>x[0]<=cap).map(x=>x[1])); out.push([g/dp[cap],Math.max(g,one)/dp[cap]]); } return out; });
  const BK=[["80% 아래",0,.8],["80~90%",.8,.9],["90~95%",.9,.95],["95% 넘게",.95,.9999],["딱 맞음",.9999,2]];
  const TR=S=>[null,()=>meet(S.gr),()=>huff(HT[S.ht]).T][S.step]?.()||[0];
  return {id:"greedy",title:"눈앞의 가장 좋은 것",sub:"지금 가장 좋아 보이는 것을 고르기만 해도 맞을 때가 있어요. 언제 맞고 언제 틀릴까요?",legend:SIM,key:"욕심쟁이 그리디 greedy 거스름돈 회의실 배정 허프만 부호 압축 근사 바꿔치기 증명",
    init:()=>({step:0,t:0,cs:1,ga:6,gr:0,ht:0,sw:0,kr:0,fr:0,rt:1,gx:0}),
    enter:S=>{ S.t=1e9; S.sw=0; },
    changed:(S,k)=>{ if(k!=="t") S.t=1e9; },
    acts:{go:goAct(TR), swap:S=>{ S.sw=S.sw?0:1; }},
    goals:[["큰 것부터 집으면 될까",0],["일찍 끝나는 회의부터",1],["자주 나오는 글자는 짧게",2],["욕심이 맞는다는 증명",3],["욕심이 지는 배낭",4],["여러 번 다시 해 보기",5],["정답과 얼마나 차이 날까",6]],
    hud:S=>{ const s=S.step, T=TR(S), t=ti(S,T);
      if(s===0){ const a=S.ga*GU[S.cs], g=cnt(greedyC(GS[S.cs],a)), b=bestT(S.cs).d[a]; return [["큰 것부터",g+"개",1],["가장 적게",b+"개",1],["틀리는 금액",`${wrong(S.cs)} / 30곳`,0]]; }
      if(s===1){ const e=T[t]; return [["살펴본 회의",t+" / 10",0],["잡은 회의",e.ch.length+"개",1],["가장 많이",OPT()[0].length+"개",0]]; }
      if(s===2){ const H=huff(HT[S.ht]); return [["고정 길이",H.fixed+"비트",0],["허프만",H.bits+"비트",1],["줄어든 양",pct(1-H.bits/H.fixed),1]]; }
      if(s===3) return [["잡은 회의","5개",0],["겹치는 회의","0개",1]];
      if(s===4){ const g=kgreedy(S.kr,S.fr), b=kbest(S.fr); return [["욕심",num1(g.val)+"점",1],["가장 좋은 답",num1(b.val)+"점",0]]; }
      if(s===5){ const R=TRY().slice(0,S.rt); return [["해 본 횟수",S.rt+"번",0],["이번",R.at(-1).k+"교시",1],["가장 적게",Math.min(...R.map(x=>x.k))+"교시",1]]; }
      const G=GAPS().map(x=>x[S.gx]); return [["딱 맞음",pct(G.filter(x=>x>.9999).length/G.length),1],["평균",p1(mean(G)),0],["가장 나쁠 때",p1(Math.min(...G)),1]]; },
    steps:[
      {n:"거스름돈",k:"직접 해보기",h:"큰 동전부터 집으면 될까요?",
       b:`<p>거스름돈을 <b>가장 큰 동전부터</b> 집어요. 지금 가장 좋아 보이는 걸 고르는 이 방법을 <b>욕심쟁이</b>(그리디)라고 해요.</p>`,
       c:S=>{ const a=S.ga*GU[S.cs], g=greedyC(GS[S.cs],a), b=bestC(S.cs,a), w=wrong(S.cs); return ctl(picks("동전","cs",GS.map(c=>c.join("·")+"원"),S.cs)+range("금액","ga",S.ga,1,30,1,a+"원",GU[S.cs]+"원",30*GU[S.cs]+"원"))+`<p>${cnt(g)>cnt(b)?`큰 것부터면 ${cnt(g)}개, 잘 고르면 <b>${cnt(b)}개</b>예요. 욕심이 졌어요.`:`둘 다 ${cnt(b)}개예요.`} ${w?`금액 30곳 중 <b>${w}곳</b>에서 틀려요.`:"이 동전들은 30곳에서 한 번도 틀리지 않아요."}</p>`; },
       r:`한국 동전처럼 큰 동전이 작은 동전의 배수로 이어지면 큰 것부터 집어도 가장 적어요.`,
       scene:S=>{ const a=S.ga*GU[S.cs], g=coins(greedyC(GS[S.cs],a),-90,"g"), b=coins(bestC(S.cs,a),90,"b"), pa=part("pad","pg",-10,-90,{w:470,d:120,h:6}), pb=part("pad","pb",-10,90,{w:470,d:120,h:6,m:"green"});
         const ng=cnt(greedyC(GS[S.cs],a)), nb=cnt(bestC(S.cs,a)); return {B:[pa,pb,...g,...b],L:[{id:"lg",x:-245,y:-90,z:6,dy:-30,text:`큰 것부터 ${ng}개`,tone:ng>nb?"bad":"mute"},{id:"lb",x:-245,y:90,z:6,dy:-30,text:`가장 적게 ${nb}개`,tone:"ok"}]}; }},
      {n:"회의실",k:"직접 해보기",h:"회의를 가장 많이 잡으려면?",legend:"초록: 잡은 회의 · 노랑: 지금 보는 회의 · 회색: 겹쳐서 버림",
       b:`<p>회의실 하나에 회의 10개를 잡아요. 겹치면 안 돼요. 무엇부터 고를지 <b>규칙</b>을 하나 정하고, 겹치지 않으면 잡아요.</p>`,
       c:S=>{ const T=TR(S), e=T[ti(S,T)], best=OPT()[0].length; return ctl(picks("무엇부터?","gr",RN,S.gr)+GAP+walk(S,T,520,"살펴본 회의"))+`<p>${e.i===undefined?"재생을 눌러 보세요.":ended(S,T)?`<b>${e.ch.length}개</b>를 잡았어요. ${e.ch.length===best?"모든 경우를 따져 본 가장 많은 수와 같아요.":`모든 경우를 따지면 ${best}개까지 돼요.`}`:`${NM[e.i]} 회의(${fmt(MT[e.i][0])}~${fmt(MT[e.i][1])}): ${e.ok?"겹치지 않아 잡아요.":"이미 잡은 회의와 겹쳐요."}`}</p>`; },
       scene:S=>{ const T=TR(S), e=T[ti(S,T)]; return meetScene(S,i=>i===e.i?(e.ok?"sun":"bad"):e.ch.includes(i)?"green":T.slice(0,ti(S,T)).some(x=>x.i===i)?"off":"white"); }},
      {n:"짧은 부호",k:"직접 해보기",h:"자주 나오는 글자에 짧은 부호를",legend:"동그라미 고리: 다음에 합칠 두 개",
       b:`<p>가장 <b>적게 나온 두 개</b>를 합치기를 되풀이해요. 자주 나온 글자일수록 부호가 짧아요. 이게 <b>허프만 부호</b>예요.</p>`,
       c:S=>{ const H=huff(HT[S.ht]), t=ti(S,H.T), lf=H.N.map((n,i)=>[n,i]).filter(([n])=>!n.kids.length); return ctl(picks("글","ht",HT.map(t=>t.slice(0,6)+"…"),S.ht)+walk(S,H.T,800,"합친 횟수"))+`<p>${t<H.M.length?`다음에 합칠 것: ${H.M[t].map(i=>H.N[i].c??`묶음 ${H.N[i].w}`).join("와 ")}`:lf.map(([n,i])=>`${n.c} <b>${H.code[i]}</b>`).join(" · ")+(S.ht===2?" (_는 띄어쓰기)":"")}</p>`; },
       r:`왼쪽 가지는 0, 오른쪽은 1이에요. 어느 부호도 다른 부호의 앞부분이 아니라서 붙여 써도 풀려요.`,
       scene:S=>{ const H=huff(HT[S.ht]), t=ti(S,H.T), z=i=>(H.D-H.dep[i])*60+8, nxt=t<H.M.length?H.M[t]:[], at=[];
         H.N.forEach((n,i)=>{ if(n.kids.length&&n.at>=t) return; at[i]=vn("hf"+i,H.u[i],z(i),{w:48,d:48,h:14,text:n.kids.length?String(n.w):`${n.c}${n.w}`,fs:n.kids.length?17:14,m:n.kids.length?(n.at===t-1?"sun":"white"):"acc",ring:nxt.includes(i)?1:0}); });
         const W=[]; H.N.forEach((n,i)=>n.kids.forEach(k=>{ if(at[i]&&at[k]) W.push(edge(at[i],at[k],"solid")); })); const um=Math.max(...H.u);
         return {B:at.filter(Boolean),W,L:t===H.M.length?[{id:"rt",x:at[H.root].x+24,y:at[H.root].y+24,z:at[H.root].z+14,dy:-30,text:`모두 ${H.bits}비트`,tone:"sun"}]:[],V:[[-um/2-40,um/2+40,z(H.root)+60],[um/2+40,-um/2-40,0]]}; }},
      {n:"증명하기",k:"직접 해보기",h:"욕심이 손해 보지 않는다는 걸 보여요",legend:"초록: 고른 회의 · 노랑: 바꿔 넣은 회의",
       b:`<p>가장 많이 잡는 답 하나가 있다고 해 봐요. 그 답의 첫 회의를 <b>가장 먼저 끝나는 회의</b>로 바꿔도, 더 일찍 끝나니 뒤 회의와 겹치지 않아요.</p>`,
       c:S=>{ const alt=OPT().find(a=>!a.includes(meet(0)[1].i)); return ctl(act("swap",S.sw?"원래 답으로":`${NM[alt[0]]} 대신 ${NM[meet(0)[1].i]} 넣기`))+`<p>${S.sw?`바꿔도 여전히 <b>5개</b>이고 겹치지 않아요. 남은 시간에서 같은 생각을 되풀이하면, 욕심쟁이의 답도 가장 많은 답이에요.`:`이것도 5개를 잡은 답이에요. 첫 회의 ${NM[alt[0]]}를 바꿔 볼게요.`}</p>`; },
       r:`이런 증명을 ‘바꿔치기 논증’이라고 해요. 욕심쟁이가 맞다고 말하려면 이런 증명이 있어야 해요.`,
       scene:S=>{ const g=meet(0)[1].i, alt=OPT().find(a=>!a.includes(g)), ch=S.sw?[g,...alt.slice(1)]:alt; const sc=meetScene(S,i=>i===(S.sw?g:alt[0])?"sun":ch.includes(i)?"green":"white"); return sc; }},
      {n:"지는 예",k:"직접 해보기",h:"배낭에서는 욕심이 질 수 있어요",
       b:`<p>가방은 ${KC}kg까지예요. 규칙대로 넣어요. 물건을 <b>통째로만</b> 넣을 때와 <b>쪼갤 수</b> 있을 때를 견줘요.</p>`,
       c:S=>{ const g=kgreedy(S.kr,S.fr), b=kbest(S.fr); return ctl(picks("무엇부터?","kr",["1kg당 점수","점수","가벼운 것"],S.kr)+GAP+picks("물건","fr",["통째로만","쪼갤 수 있음"],S.fr))+`<p>욕심은 <b>${num1(g.val)}점</b>, 가장 좋은 답은 ${num1(b.val)}점이에요. ${g.val<b.val?(S.fr?"쪼갤 수 있어도 이 규칙은 모자라요.":"카메라 때문에 책과 옷을 함께 못 넣었어요."):S.fr?"쪼갤 수 있으면 1kg당 점수 순서가 언제나 가장 좋아요.":"이번엔 운 좋게 맞았어요."}</p>`; },
       r:`쪼갤 수 있으면 욕심쟁이로, 통째로만 넣으면 앞 레슨의 표로 풀어요.`,
       scene:S=>{ const g=kgreedy(S.kr,S.fr), inb=new Map(g.got), bag=part("binO","bag",-150,0,{w:110,d:110,h:150,cap:4,v:g.got.map(([i,x,kg])=>x===1?KI[i][0]:`${KI[i][0]} ${kg}kg`)}), out=KI.map((k,i)=>[k,i]).filter(([,i])=>!inb.has(i));
         const P=out.map(([[n,w,v],i],j)=>part("pack","kp"+i,60+j*120,0,{w:76,d:56,h:16+w*7,text:`${w}kg`,fs:14,m:"card"}));
         return {B:[bag,...P],L:[under(bag,`가방 ${num1(g.val)}점`,{tone:"sun"}),...P.map((p,j)=>above(p,`${out[j][0][0]} ${out[j][0][2]}점`,{tone:"mute"}))]}; }},
      {n:"다시 하기",k:"직접 해보기",h:"순서를 바꿔 여러 번 해 봐요",legend:"색이 같으면 같은 교시예요. 이어진 과목은 함께 듣는 학생이 있어요.",
       b:`<p>시험 시간표를 짜요. 함께 듣는 학생이 있으면 다른 교시여야 해요. 과목을 차례로 보며 <b>쓸 수 있는 가장 이른 교시</b>를 줘요. 보는 순서에 따라 결과가 달라요.</p>`,
       c:S=>{ const R=TRY(), k=R.slice(0,S.rt).map(x=>x.k); return ctl(range("섞어서 다시 한 횟수","rt",S.rt,1,40,1,S.rt+"번","1번","40번"))+`<p>${S.rt===1?"처음 순서로는 <b>4교시</b>가 필요해요. 순서를 섞어 다시 해 보세요.":`${S.rt}번 중 가장 좋은 답은 <b>${Math.min(...k)}교시</b>예요. 2교시 ${k.filter(x=>x===2).length}번, 3교시 ${k.filter(x=>x===3).length}번, 4교시 ${k.filter(x=>x===4).length}번 나왔어요.`}</p>`; },
       r:`빨리 끝나는 욕심쟁이를 순서만 바꿔 여러 번 돌리고 가장 좋은 답을 고르는 방법은 실제로도 자주 써요.`,
       scene:S=>{ const R=TRY().slice(0,S.rt), b=R.reduce((a,x)=>x.k<a.k?x:a,R[0]), at=SUB.map((n,i)=>part("nodeO","sb"+i,-180+(i%4)*120,i<4?-110:110,{w:58,d:58,h:16,text:n,fs:15,m:CM[b.c[i]]}));
         return {B:at,W:EDGE.map(([a,c])=>({p:[[at[a].x+29,at[a].y+29,8],[at[c].x+29,at[c].y+29,8]],tone:"mute"})),L:[{id:"kk",x:-280,y:0,z:0,dy:0,text:`${b.k}교시`,tone:"sun"}]}; }},
      {n:"정답과 차이",k:"직접 해보기",h:"욕심쟁이는 정답과 얼마나 멀까요?",
       b:`<p>물건 8개짜리 배낭 문제 300개를 만들어, 1kg당 점수 순서로 넣은 답을 <b>정답과 견줬어요.</b> 막대는 정답의 몇 %를 얻었는지 나눠 센 거예요.</p>`,
       c:S=>{ const G=GAPS().map(x=>x[S.gx]); return ctl(picks("규칙","gx",["1kg당 점수 순서","그것과 가장 비싼 하나 중 나은 것"],S.gx))+`<p>${S.gx?`가장 나쁠 때도 <b>${p1(Math.min(...G))}</b>예요. 이 규칙은 언제나 정답의 절반 넘게 얻는다고 증명돼 있어요.`:`대부분 가깝지만, 가장 나쁠 때는 <b>${p1(Math.min(...G))}</b>까지 떨어져요. 장담할 수 있는 바닥이 없어요.`}</p>`; },
       r:`정답을 구하기 너무 어려운 문제에서는 ‘정답의 몇 % 이상’을 장담하는 근사 방법을 써요. 모두 들르는 길 레슨과 이어져요.`,
       scene:S=>{ const G=GAPS().map(x=>x[S.gx]), c=BK.map(([,a,b])=>G.filter(x=>x>=a&&x<b).length), B=chart(c,{sp:116,w:80,d:80,unit:190/Math.max(...c),id:"gp",lag:60,tone:i=>i===4?"green":i<1?"bad":"acc"});
         return {B,L:B.map((b,i)=>(i%2?under:above)(b,`${BK[i][0]} ${c[i]}개`,{tone:i===4?"ok":"mute"}))}; }}
    ]};
})();

/* ═════════ 4. 글 속에서 찾기 ═════════ */
const STRING=(()=>{
  const CW=26, rowX=(L,s,m)=>-L*CW/2+(s+m/2)*CW;
  // 하나씩 맞춰 보기
  const SP=[["findthenoteinthebook","note"],["aaaaaaaaaaaaaaab","aaab"]];
  const naive=memo((t,p)=>{ const T=[{s:0,j:-1,cmp:0}]; let cmp=0; for(let s=0;s+p.length<=t.length;s++){ for(let j=0;j<p.length;j++){ cmp++; const ok=t[s+j]===p[j]; T.push({s,j,ok,cmp}); if(!ok) break; if(j===p.length-1){ T.push({s,j,ok,cmp,found:1}); return T; } } } T.push({s:t.length-p.length,j:-1,cmp,miss:1}); return T; });
  const pair=(t,p,e,o={})=>{ const L=t.length, m=p.length, s=e.s, J=e.found?m:e.j, okT=[], okP=[]; for(let k=0;k<(e.found?m:e.keep!==undefined?e.keep:Math.max(0,e.j+(e.ok?1:0)));k++){ okT.push(s+k); okP.push(k); }
    const bad=e.j>=0&&!e.ok&&!e.found, a=cells("tx",[...t],0,-50,CW,{ok:okT,bad:bad?[s+e.j]:[],on:o.onT||[]}), b=cells("pt",[...p],rowX(L,s,m)+(o.dx||0),40,CW,{ok:okP,bad:bad?[e.j]:[],on:o.onP||[]}); return [a,b]; };
  // KMP
  const KP=[["aaaaaaaaaaaaaaab","aaab"],["abcabcdababcdabcdabde","abcdabd"]];
  const failT=p=>{ const f=[0]; let k=0; for(let i=1;i<p.length;i++){ while(k&&p[i]!==p[k]) k=f[k-1]; if(p[i]===p[k]) k++; f[i]=k; } return f; };
  const kmp=memo((t,p)=>{ const f=failT(p), T=[{s:0,j:-1,cmp:0}]; let i=0, j=0, cmp=0;
    while(i<t.length){ cmp++; const ok=t[i]===p[j]; T.push({s:i-j,j,ok,cmp}); if(ok){ i++; j++; if(j===p.length){ T.push({s:i-j,j:j-1,ok,cmp,found:1}); return {T,f}; } } else if(j){ const jj=j; j=f[j-1]; T.push({s:i-j,j:-1,jump:jj-1,keep:j,cmp}); } else i++; }
    T.push({s:i-j,j:-1,cmp,miss:1}); return {T,f}; });
  // 뒤에서부터(호스풀)
  const BP=[["hereisasimpleexample","example"],["gcatcgcagagagtatacagtacg","gcagagag"]];
  const horse=memo((t,p)=>{ const m=p.length, sh={}; for(let i=0;i<m-1;i++) sh[p[i]]=m-1-i; const T=[{s:0,j:-1,cmp:0,jumps:0}]; let s=0, cmp=0, jumps=0;
    while(s+m<=t.length){ let j=m-1; for(;j>=0;j--){ cmp++; const ok=t[s+j]===p[j]; T.push({s,j,ok,cmp,jumps,back:1}); if(!ok) break; } if(j<0){ T.push({s,j:0,ok:1,cmp,found:1,jumps}); return T; } const c=t[s+m-1], d=sh[c]||m; jumps++; T.push({s,j:-1,cmp,jumps,by:d,c,ci:s+m-1}); s+=d; }
    T.push({s:Math.min(s,t.length-m),j:-1,cmp,jumps,miss:1}); return T; });
  // 해시로 굴려 찾기
  const RT="314159265358979323846264", RP="4626", RQ=[7,13,101];
  const rk=memo(q=>{ const m=RP.length, P=Number(RP)%q, top=1000%q, T=[{s:-1,h:null,eq:0,real:0,miss:0}]; let h=Number(RT.slice(0,m))%q, eq=0, real=0;
    for(let s=0;s+m<=RT.length;s++){ if(s){ h=(((h-Number(RT[s-1])*top)%q+q)%q*10+Number(RT[s+m-1]))%q; } const e=h===P, r=e&&RT.slice(s,s+m)===RP; eq+=e; real+=r; T.push({s,h,e,r,eq,real}); } return {T,P}; });
  // 여러 낱말 한꺼번에(아호-코라식)
  const AW=[[["he","she","his","hers"],"ushershishers"],[["사과","과자","자두"],"사과자두사과자"]];
  const aho=memo(k=>{ const [W,t]=AW[k], go=[{}], fail=[0], out=[[]], name=[""];
    W.forEach(w=>{ let s=0; for(const ch of w){ if(go[s][ch]===undefined){ go[s][ch]=go.length; go.push({}); fail.push(0); out.push([]); name.push(name[s]+ch); } s=go[s][ch]; } out[s].push(w); });
    const q=Object.values(go[0]); while(q.length){ const s=q.shift(); for(const [ch,n] of Object.entries(go[s])){ let f=fail[s]; while(f&&go[f][ch]===undefined) f=fail[f]; fail[n]=s&&go[f][ch]!==undefined?go[f][ch]:0; out[n]=[...out[n],...out[fail[n]]]; q.push(n); } }
    let s=0, steps=0; const found=[], T=[{i:-1,s:0,found:[],steps:0}];
    [...t].forEach((ch,i)=>{ while(s&&go[s][ch]===undefined){ s=fail[s]; steps++; } s=go[s][ch]??0; steps++; out[s].forEach(w=>found.push([w,i-w.length+1])); T.push({i,s,found:[...found],steps,st:name[s]}); });
    let nv=0; W.forEach(w=>{ for(let a=0;a+w.length<=t.length;a++) for(let b=0;b<w.length;b++){ nv++; if(t[a+b]!==w[b]) break; } });
    return {T,W,t,nv}; });
  // 정규식
  const RX=[["\\d+","숫자가 하나 이상 이어진 곳"],["\\d{2,3}-\\d{3,4}-\\d{4}","전화번호 모양(2~3자리-3~4자리-4자리)"],["[가-힣]+님","‘님’으로 끝나는 한글 낱말"],["colou?r","u가 있어도 없어도 되는 낱말"]];
  const RS="민수님 010-1234-5678, 지아님 02-555-0101, color와 colour 7개";
  const rx=memo(i=>[...RS.matchAll(new RegExp(RX[i][0],"g"))].map(m=>[m.index,m[0]]));
  // 압축(LZ77)
  const ZP=["가나다라가나다라가나다","abcabcabcabcabcx","바나나 바나나 바나나"];
  const lz=memo(k=>{ const t=[...ZP[k]], tok=[]; let i=0; while(i<t.length){ let L=0, D=0; for(let j=0;j<i;j++){ let n=0; while(i+n<t.length&&t[j+n]===t[i+n]) n++; if(n>L){ L=n; D=i-j; } } if(L>=3){ tok.push({i,d:D,len:L}); i+=L; } else { tok.push({i,c:t[i]}); i++; } } return {t,tok,T:seq(tok.length+1,i=>i)}; });
  const TR=S=>[()=>naive(...SP[S.sp]),()=>kmp(...KP[S.kp]).T,()=>horse(...BP[S.bp]),()=>rk(RQ[S.rq]).T,()=>aho(S.aw).T,null,()=>lz(S.zp).T][S.step]?.()||[0];
  return {id:"string",title:"글 속에서 찾기",sub:"긴 글에서 낱말을 찾을 때, 이미 본 것을 버리지 않으면 훨씬 빨라져요.",legend:SIM,key:"문자열 검색 KMP 실패 함수 보이어 무어 라빈 카프 롤링 해시 아호 코라식 정규식 LZ77 압축",
    init:()=>({step:0,t:0,sp:1,kp:0,bp:0,rq:1,aw:0,rx:0,zp:0}),
    enter:S=>{ S.t=1e9; }, changed:(S,k)=>{ if(k!=="t") S.t=1e9; },
    acts:{go:goAct(TR)},
    goals:[["하나씩 맞춰 보기",0],["틀린 자리에서 배우기",1],["뒤에서부터 보기",2],["해시로 굴려 찾기",3],["여러 낱말 한꺼번에",4],["정규식 맛보기",5],["압축에 쓰이는 찾기",6]],
    hud:S=>{ const s=S.step, T=TR(S), e=T[ti(S,T)];
      if(s===0) return [["비교",e.cmp+"번",1],["자리",e.s+1+"번째",0],["결과",e.found?"찾음":e.miss?"없음":"찾는 중",0]];
      if(s===1) return [["KMP 비교",e.cmp+"번",1],["하나씩이면",naive(...KP[S.kp]).at(-1).cmp+"번",0]];
      if(s===2) return [["비교",e.cmp+"번",1],["건너뛰기",e.jumps+"번",0],["하나씩이면",naive(...BP[S.bp]).at(-1).cmp+"번",0]];
      if(s===3) return [["나머지가 같음",e.eq+"번",1],["진짜 같음",e.real+"번",1],["헛걸음",e.eq-e.real+"번",0]];
      if(s===4){ const A=aho(S.aw); return [["찾은 낱말",e.found.length+"개",1],["한꺼번에",e.steps+"걸음",1],["따로따로면",A.nv+"번 비교",0]]; }
      if(s===5) return [["찾은 조각",rx(S.rx).length+"개",1]];
      const Z=lz(S.zp), tk=Z.tok.slice(0,ti(S,T)), sz=tk.reduce((a,x)=>a+(x.c?1:2),0); return [["원래 글자",Z.t.length+"칸",0],["지금까지",`${tk.reduce((a,x)=>a+(x.len||1),0)}글자 → ${sz}칸`,1]]; },
    steps:[
      {n:"하나씩",k:"직접 해보기",h:"한 칸씩 옮기며 맞춰 봐요",legend:"초록: 맞은 글자 · 빨강: 틀린 글자",
       b:`<p>찾는 낱말을 글 맨 앞에 대고 한 글자씩 견줘요. 틀리면 <b>한 칸 옮겨 처음부터</b> 다시 봐요. 가장 쉬운 방법이에요.</p>`,
       c:S=>{ const T=TR(S), e=T[ti(S,T)]; return ctl(picks("글","sp",["보통 글","나쁜 글"],S.sp)+GAP+walk(S,T,S.sp?180:300))+`<p>${e.found?`${e.s+1}번째 자리에서 찾았어요. 비교 <b>${e.cmp}번</b>.`:e.j<0?"재생을 눌러 보세요.":e.ok?"맞아요. 다음 글자를 봐요.":"틀렸어요. 한 칸 옮겨 처음부터 다시 봐요."}${S.sp&&ended(S,T)?" 거의 다 맞다가 끝에서 틀리기를 되풀이했어요.":""}</p>`; },
       r:`대부분의 글에서는 첫 글자부터 금방 틀려서 이 방법도 꽤 빨라요. 나쁜 글에서만 글 길이 × 낱말 길이까지 늘어나요.`,
       scene:S=>{ const [t,p]=SP[S.sp], T=TR(S), [a,b]=pair(t,p,T[ti(S,T)]); return {B:[a,b],L:[under(b,"찾는 낱말",{tone:"mute"})],V:[[-t.length*CW/2,-50,0],[t.length*CW/2,40,0]]}; }},
      {n:"실패 표",k:"직접 해보기",h:"이미 맞힌 글자는 다시 보지 않아요",legend:"초록: 맞은 글자 · 빨강: 틀린 글자 · 노랑: 건너뛸 때 본 표",
       b:`<p>미리 <b>실패 표</b>를 만들어요. 앞 k글자에서 <b>앞머리와 꼬리가 같은 길이</b>예요. 틀리면 그만큼은 맞은 채로 옮겨요. 이게 <b>KMP</b>예요.</p>`,
       c:S=>{ const {T,f}=kmp(...KP[S.kp]), e=T[ti(S,T)]; return ctl(picks("찾을 낱말","kp",KP.map(x=>x[1]),S.kp)+GAP+walk(S,T,S.kp?300:200))+`<p>${e.jump!==undefined?`틀렸어요. 표의 ${e.jump+1}번째 칸을 보면 앞 ${e.keep}글자는 이미 맞아요. 그만큼 맞은 채로 옮겨요.`:e.found?`찾았어요. 글을 한 번도 뒤로 돌아가 읽지 않았어요.`:e.j<0?"아래 줄이 실패 표예요. 재생을 눌러 보세요.":e.ok?"맞아요.":"첫 글자부터 틀려서 한 칸 옮겨요."}</p>`; },
       r:`글을 읽는 손가락이 뒤로 가지 않아서, 글 길이에 비례하는 시간에 끝나요. 1977년에 세 사람의 이름 첫 글자를 따서 KMP라고 불러요.`,
       scene:S=>{ const [t,p]=KP[S.kp], {T,f}=kmp(t,p), e=T[ti(S,T)], [a,b]=pair(t,p,e), ft=cells("fl",f.map(String),rowX(t.length,e.s,p.length),105,CW,{d:34,fs:14,on:e.jump!==undefined?[e.jump]:[]});
         return {B:[a,b,ft],L:[under(ft,"실패 표",{tone:"mute"})],V:[[-t.length*CW/2,-50,0],[t.length*CW/2,105,0]]}; }},
      {n:"뒤에서부터",k:"직접 해보기",h:"낱말의 끝부터 견줘요",legend:"초록: 맞은 글자 · 빨강: 틀린 글자 · 노랑: 얼마나 건너뛸지 정하는 글자",
       b:`<p>이번엔 낱말의 <b>마지막 글자부터</b> 견줘요. 틀리면 글에서 낱말 끝 자리의 글자를 봐요. 그 글자가 낱말에 없으면 낱말 길이만큼 <b>통째로</b> 건너뛰어요.</p>`,
       c:S=>{ const T=TR(S), e=T[ti(S,T)]; return ctl(picks("글","bp",["영어 문장","유전자 글자"],S.bp)+GAP+walk(S,T,380))+`<p>${e.by?`끝 자리 글자는 ‘${e.c}’. ${e.by===BP[S.bp][1].length?"낱말에 없어서 통째로":"낱말 속 같은 글자에 맞춰"} <b>${e.by}칸</b> 옮겨요.`:e.found?`찾았어요. 하나씩 견줄 때보다 비교가 ${naive(...BP[S.bp]).at(-1).cmp-e.cmp}번 적어요.`:e.j<0?"재생을 눌러 보세요.":e.ok?"맞아요. 앞 글자로 가요.":"틀렸어요."}</p>`; },
       r:`글자 종류가 많고 낱말이 길수록 많이 건너뛰어요. 이 생각을 다듬은 보이어-무어 방법은 grep 같은 찾기 도구에 쓰여요.`,
       scene:S=>{ const [t,p]=BP[S.bp], T=TR(S), e=T[ti(S,T)], [a,b]=pair(t,p,e.back&&!e.ok?{...e}:e.back?{s:e.s,j:-1}:e,{onT:e.by?[e.ci]:[]});
         const okT=e.found?seq(p.length,k=>e.s+k):e.back?seq(p.length-e.j-(e.ok?0:1),k=>e.s+p.length-1-k):[], okP=okT.map(x=>x-e.s);
         a.ok=okT.filter(x=>!(e.back&&!e.ok&&x===e.s+e.j)); b.ok=okP.filter(x=>!(e.back&&!e.ok&&x===e.j)); if(e.back&&!e.ok){ a.bad=[e.s+e.j]; b.bad=[e.j]; }
         return {B:[a,b],L:[under(b,"찾는 낱말",{tone:"mute"})],V:[[-t.length*CW/2,-50,0],[t.length*CW/2,40,0]]}; }},
      {n:"해시로",k:"직접 해보기",h:"숫자로 바꿔서 한 번에 견줘요",legend:"노랑: 지금 창 · 초록: 진짜 같음 · 빨강: 나머지만 같은 헛걸음",
       b:`<p>네 글자 창을 숫자로 보고 q로 나눈 <b>나머지</b>만 견줘요. 창을 한 칸 옮길 때 처음부터 계산하지 않고, 앞 숫자를 빼고 새 숫자를 붙여 <b>굴려요.</b></p>`,
       c:S=>{ const q=RQ[S.rq], {T,P}=rk(q), e=T[ti(S,T)]; return ctl(picks("나누는 수 q","rq",RQ.map(String),S.rq)+GAP+walk(S,T,380,"창 위치"))+`<p>${e.s<0?`찾는 ${RP}의 나머지는 ${P}예요.`:`${RT.slice(e.s,e.s+4)} ÷ ${q}의 나머지 <b>${e.h}</b>. ${e.r?"글자도 같아요. 찾았어요!":e.e?"나머지는 같은데 글자는 달라요. 헛걸음이에요.":"달라서 바로 넘어가요."}`}</p>`; },
       r:`나머지가 같을 때만 글자를 하나씩 확인해요. q가 클수록 헛걸음이 줄어서, 실제로는 아주 큰 수를 써요.`,
       scene:S=>{ const q=RQ[S.rq], {T,P}=rk(q), e=T[ti(S,T)], win=e.s<0?[]:seq(4,k=>e.s+k), a=cells("tx",[...RT],0,-40,22,{fs:15,on:e.e&&!e.r?[]:win.filter(()=>!e.r),ok:e.r?win:T.slice(1,ti(S,T)).filter(x=>x.r).flatMap(x=>seq(4,k=>x.s+k)),bad:e.e&&!e.r?win:[]});
         const hp=part("cardO","hp",-90,90,{w:70,d:44,h:66,text:P,fs:22,m:"green"}), hw=part("cardO","hw",90,90,{w:70,d:44,h:66,text:e.h??"–",fs:22,m:e.r?"green":e.e?"bad":"sun"});
         return {B:[a,hp,hw],L:[under(hp,`${RP}의 나머지`,{tone:"mute"}),under(hw,"지금 창의 나머지",{tone:"mute"})]}; }},
      {n:"여러 낱말",k:"직접 해보기",h:"낱말 여러 개를 한 번에 읽으며 찾아요",legend:"노랑: 지금 읽는 글자 · 초록: 찾은 낱말",
       b:`<p>낱말들을 <b>글자 나무</b>로 묶고, 막히면 건너갈 곳을 미리 이어 둬요. 그러면 글을 <b>한 번만</b> 읽어도 모든 낱말을 찾아요. 겹쳐 있어도요.</p>`,
       c:S=>{ const A=aho(S.aw), T=A.T, e=T[ti(S,T)]; return ctl(picks("낱말","aw",AW.map(x=>x[0].join("·")),S.aw)+GAP+walk(S,T,420,"읽은 글자"))+`<p>${e.i<0?"재생을 눌러 보세요.":`‘${A.t[e.i]}’까지 읽었어요. 지금 맞춰 둔 앞부분: <b>${e.st||"없음"}</b>${e.found.length?` · 찾음: ${e.found.map(f=>f[0]).join(", ")}`:""}`}</p>`; },
       r:`욕설 거르기, 바이러스 검사처럼 낱말이 수천 개일 때 써요. 글자 나무 레슨의 나무에 화살표를 더한 모양이에요(아호-코라식).`,
       scene:S=>{ const A=aho(S.aw), T=A.T, e=T[ti(S,T)], ok=[...new Set(e.found.flatMap(([w,a])=>seq([...w].length,k=>a+k)))], a=cells("tx",[...A.t],0,-50,30,{fs:16,on:e.i>=0?[e.i]:[],ok});
         const F=e.found.map(([w],k)=>part("cardO","fw"+k,0,100,{w:[...w].length*14+20,d:26,h:32,text:w,fs:13,m:"green"})); let x=-F.reduce((s,b)=>s+b.w+10,-10)/2; F.forEach(b=>{ b.x=x; x+=b.w+10; });
         return {B:[a,...F],L:[{id:"st",x:-[...A.t].length*15+e.i*30+15,y:-50,z:12,dy:-28,text:`맞춘 앞부분: ${e.st||"없음"}`,tone:"sun"}],V:[[-220,90,0],[220,90,0]]}; }},
      {n:"정규식",k:"직접 해보기",h:"모양으로 찾기",
       b:`<p>낱말 대신 <b>모양</b>을 적어 찾을 수도 있어요. \\d는 숫자 하나, +는 ‘하나 이상’, ?는 ‘있어도 없어도’예요. 이런 규칙 글을 <b>정규식</b>이라고 해요.</p>`,
       c:S=>{ const M=rx(S.rx); let h="", at=0; M.forEach(([i,m])=>{ h+=esc(RS.slice(at,i))+`<b>${esc(m)}</b>`; at=i+m.length; }); h+=esc(RS.slice(at)); return ctl(`<div class="lb">정규식</div><div class="picks code">${RX.map((r,i)=>`<button type="button" data-set="rx" data-val="${i}" aria-pressed="${i===S.rx}">${esc(r[0])}</button>`).join("")}</div>`)+`<p>${RX[S.rx][1]}: ${M.length}개</p><p style="font-family:var(--mono);font-size:13.5px">${h}</p>`; },
       r:`편집기의 찾기, 입력 칸 검사에 써요. 어떤 정규식은 특정 글에서 아주 느려질 수 있어요. 규칙으로 글을 읽는 생각은 언어 앱의 파서 레슨과 이어져요.`,
       scene:S=>{ const M=rx(S.rx), d=part("doc","dc",-230,0,{w:60,d:24,h:96}), F=M.map(([,m],k)=>part("cardO","rm"+k,0,0,{w:Math.max(40,textW(m,14,800)+22),d:34,h:46,text:m,fs:14,m:"sun"}));
         const rows=[[],[]]; F.forEach((b,k)=>rows[k<4?0:1].push(b)); rows.forEach((r,j)=>{ let x=-120; r.forEach(b=>{ b.x=x; b.y=(j?50:-50)-17; x+=b.w+16; }); });
         return {B:[d,...F],L:[under(d,"글",{tone:"mute"})],W:F.length?[{p:[[-190,0,2],[-140,0,2]],tone:"sun",arrow:1}]:[],V:[[-260,-80,0],[330,80,0]]}; }},
      {n:"압축",k:"직접 해보기",h:"앞에서 본 걸 가리키기",legend:"노랑: 지금 줄이는 글자 · 초록: 가리키는 앞부분",
       b:`<p>글 속에서 <b>앞에 나왔던 조각</b>을 찾아, 글자 대신 ‘몇 칸 앞에서 몇 글자’라고 적어요. 같은 말이 되풀이될수록 짧아져요.</p>`,
       c:S=>{ const Z=lz(S.zp), t=ti(S,Z.T), k=Z.tok[t-1]; return ctl(picks("글","zp",ZP.map(t=>t.slice(0,4)+"…"),S.zp)+GAP+walk(S,Z.T,700,"만든 조각"))+`<p>${!k?"재생을 눌러 보세요.":k.c?`앞에 같은 조각이 없어서 ‘${k.c}’를 그대로 적어요.`:`<b>${k.d}칸 앞에서 ${k.len}글자</b>를 가져와요. 겹쳐 있어도 한 글자씩 베끼면 돼요.`}</p>`; },
       r:`zip, PNG에 쓰는 압축(DEFLATE)은 이 방법에 허프만 부호를 더한 거예요.`,
       scene:S=>{ const Z=lz(S.zp), t=ti(S,Z.T), k=Z.tok[t-1], cw=32, on=k?seq(k.len||1,j=>k.i+j):[], src=k&&k.d?seq(k.len,j=>k.i-k.d+j).filter(x=>!on.includes(x)):[];
         const a=cells("tx",Z.t.map(c=>c===" "?"·":c),0,-50,cw,{fs:17,on,ok:src,no:1}), F=Z.tok.slice(0,t).map((x,j)=>part("cardO","tk"+j,0,90,{w:x.c?40:62,d:34,h:46,text:x.c?(x.c===" "?"·":x.c):`${x.d},${x.len}`,fs:15,m:x.c?"white":"sun"}));
         let x=-F.reduce((s,b)=>s+b.w+12,-12)/2; F.forEach(b=>{ b.x=x; x+=b.w+12; }); return {B:[a,...F],L:[],V:[[-Z.t.length*cw/2,-50,0],[Z.t.length*cw/2,90,0]]}; }}
    ]};
})();

/* ═════════ 5. 주사위를 굴리면 ═════════ */
const RANDOM_=(()=>{
  // 섞기: 제대로(피셔-예이츠)와 잘못(아무 자리와 바꾸기)
  const PERM=["ABC","ACB","BAC","BCA","CAB","CBA"], SN=[600,60000,600000], SL=["600번","6만 번","60만 번"];
  const shuf=memo((bad,ni)=>{ const r=rng(17), c={}; PERM.forEach(p=>c[p]=0); for(let k=0;k<SN[ni];k++){ const a=["A","B","C"]; if(bad) for(let i=0;i<3;i++){ const j=Math.floor(r()*3); [a[i],a[j]]=[a[j],a[i]]; } else for(let i=2;i>0;i--){ const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } c[a.join("")]++; } return PERM.map(p=>c[p]/SN[ni]); });
  // 흐르는 물에서 하나 뽑기(저수지 뽑기)
  const ST=[..."가나다라마바사아자차카타"];
  const res=memo(sd=>{ const r=rng(300+sd), T=[{i:0,keep:-1}]; let keep=-1; ST.forEach((_,i)=>{ const sw=r()<1/(i+1); if(sw) keep=i; T.push({i:i+1,keep,sw}); }); return T; });
  const fair=memo(()=>{ const r=rng(99), c=ST.map(()=>0), n=20000; for(let k=0;k<n;k++){ let keep=0; for(let i=0;i<ST.length;i++) if(r()<1/(i+1)) keep=i; c[keep]++; } return c.map(x=>x/n); });
  // 원주율
  const PN=[10,30,100,300,1000,3000,10000];
  const PTS=memo(()=>{ const r=rng(31); return seq(10000,()=>[r(),r()]); });
  const inside=memo(n=>PTS().slice(0,n).filter(([a,b])=>a*a+b*b<=1).length);
  const err=memo(n=>{ let s=0; for(let k=0;k<200;k++){ const r=rng(1000+k); let c=0; for(let i=0;i<n;i++){ const a=r(), b=r(); if(a*a+b*b<=1) c++; } s+=Math.abs(4*c/n-Math.PI); } return s/200; });
  // 블룸 필터
  const BW=["사과","배","포도","귤","감","딸기","수박","참외"], BQ=["사과","망고","키위","자두"], BM=24;
  const bitsOf=(w,k)=>seq(k,j=>hash(w+"#"+j)%BM);
  const filt=(n,k)=>new Set(BW.slice(0,n).flatMap(w=>bitsOf(w,k)));
  const fpr=memo((n,k)=>{ const f=filt(n,k); let c=0; for(let i=0;i<2000;i++) if(bitsOf("낱말"+i,k).every(b=>f.has(b))) c++; return c/2000; });
  // 몇 가지인지 어림 세기: 가장 작은 해시 k개만 기억해요
  const DD=[1000,10000,100000], DL=["천","1만","10만"], KK=[16,64,256];
  const kmv=memo((di,ki)=>{ const D=DD[di], k=KK[ki], r=rng(41+di), N=Math.min(3*D,200000), seen=new Set(), small=[];
    for(let i=0;i<N;i++){ const x=Math.floor(r()*D); seen.add(x); const h=hash("손님"+x)/4294967296; if(small.length<k||h<small[small.length-1]){ let lo=0, hi=small.length; while(lo<hi){ const m=lo+hi>>1; if(small[m]<h) lo=m+1; else hi=m; } if(small[lo]!==h){ small.splice(lo,0,h); if(small.length>k) small.pop(); } } }
    return {N,real:seen.size,est:(k-1)/small[k-1],small,k}; });
  // 넣는 순서와 나무 높이
  const BN=[15,100,1000,10000];
  const height=keys=>{ const L=[], R=[], K=[]; let H=0; keys.forEach((x,n)=>{ K[n]=x; L[n]=R[n]=-1; if(!n){ H=1; return; } let c=0, d=1; for(;;){ d++; const s=x<K[c]?L:R; if(s[c]<0){ s[c]=n; break; } c=s[c]; } H=Math.max(H,d); }); return H; };
  const hgt=memo((o,ni)=>{ const n=BN[ni]; if(!o) return height(seq(n,i=>i)); return mean(seq(20,s=>height(shuffleR(seq(n,i=>i),rng(51+s))))); });
  const tree15=memo(o=>{ const keys=o?shuffleR(seq(15,i=>i+1),rng(5)):seq(15,i=>i+1), N=[]; const ins=(x)=>{ const i=N.length; N.push({k:x,kids:[],l:-1,r:-1,d:0}); if(!i) return; let c=0; for(;;){ const go=x<N[c].k?"l":"r"; if(N[c][go]<0){ N[c][go]=i; N[i].d=N[c].d+1; break; } c=N[c][go]; } }; keys.forEach(ins); return N; });
  const TR=S=>[null,()=>res(S.rs)][S.step]?.()||[0];
  return {id:"random",title:"주사위를 굴리면",sub:"일부러 무작위를 섞으면, 더 공평하고 더 빠르고 더 작게 풀리는 일이 있어요.",legend:SIM,key:"무작위 난수 섞기 셔플 피셔 예이츠 저수지 샘플링 몬테카를로 원주율 블룸 필터 HyperLogLog 시드 씨앗",
    init:()=>({step:0,t:0,sm:1,sn:1,rs:0,pn:2,bk:1,bn:4,bq:1,dd:1,kk:1,bo:0,bz:0,sd:7,re:0}),
    enter:S=>{ S.t=1e9; S.re=0; }, changed:(S,k)=>{ if(k!=="t") S.t=1e9; },
    acts:{go:goAct(TR), again:S=>{ S.rs++; S.t=1e9; }, more:S=>{ if(S.pn>=PN.length-1){ S.pn=0; return; } S.pn++; if(S.pn>=PN.length-1) return false; }, reroll:S=>{ S.re++; }},
    goals:[["제대로 섞기와 잘못 섞기",0],["흐르는 줄에서 공평하게 하나",1],["무작위 점으로 원주율",2],["있는지만 빨리 보는 필터",3],["적은 칸으로 가짓수 어림",4],["나쁜 순서 피하기",5],["씨앗이 같으면 결과도 같아요",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const p=shuf(S.sm,S.sn); return [["가장 많이",p1(Math.max(...p)),1],["가장 적게",p1(Math.min(...p)),1],["고르면","16.7%",0]]; }
      if(s===1){ const T=TR(S), e=T[ti(S,T)]; return [["지나간 것",e.i+"개",0],["바꿀 확률",e.i?`1/${e.i}`:"–",1],["주머니",e.keep<0?"비었음":ST[e.keep],1]]; }
      if(s===2){ const n=PN[S.pn], c=inside(n), v=4*c/n; return [["점",num(n)+"개",0],["어림",v.toFixed(3),1],["틀린 정도",Math.abs(v-Math.PI).toFixed(3),0]]; }
      if(s===3){ const f=filt(S.bn,KK0(S)); return [["켜진 칸",`${f.size} / ${BM}`,1],["잘못 말한 비율",p1(fpr(S.bn,KK0(S))),1],["공식",p1((1-Math.exp(-KK0(S)*S.bn/BM))**KK0(S)),0]]; }
      if(s===4){ const K=kmv(S.dd,S.kk); return [["진짜 가짓수",num(K.real),0],["어림",num(K.est),1],["기억한 칸",K.k+"칸",1]]; }
      if(s===5) return [["정렬된 순서",num(hgt(0,S.bz))+"층",1],["섞은 순서",num1(Math.round(hgt(1,S.bz)*10)/10)+"층",1]];
      const r=rng(S.sd*7919), v=seq(8,()=>1+Math.floor(r()*6)); return [["씨앗",String(S.sd),1],["눈의 합",String(v.reduce((a,b)=>a+b)),1],["다시 굴린 횟수",S.re+"번",0]]; },
    steps:[
      {n:"섞기",k:"직접 해보기",h:"카드 세 장을 공평하게 섞어요",
       b:`<p>A, B, C의 순서 6가지가 똑같이 나와야 공평해요. <b>제대로 섞기</b>는 뒤에서부터 ‘아직 안 정한 자리 하나’와 바꾸고, 잘못 섞기는 아무 자리와 바꿔요.</p>`,
       c:S=>{ const p=shuf(S.sm,S.sn); return ctl(picks("방법","sm",["제대로 섞기","잘못 섞기"],S.sm)+GAP+picks("몇 번 섞을까요?","sn",SL,S.sn))+`<p>${S.sm?`잘못 섞기는 3×3×3=27가지 길로 6가지 순서를 만들어서 <b>고르게 나눌 수 없어요.</b> ${S.sn?"많이 섞을수록 치우침이 또렷해요.":"600번은 너무 적어서 아직 흔들려요."}`:`3×2×1=6가지 길이 순서 6가지와 하나씩 맞아요. ${S.sn?"모두 16.7% 가까이 나와요.":"600번은 적어서 조금 흔들려요."}`}</p>`; },
       r:`섞기는 손으로 짜기보다 검증된 방법(피셔-예이츠)을 써요. 작은 실수로도 치우쳐요.`,
       scene:S=>{ const p=shuf(S.sm,S.sn), B=PERM.map((t,i)=>part("cardO","pm"+i,-250+i*100,0,{w:62,d:44,h:220,bar:p[i]/.2,text:t,fs:15,sub:p1(p[i]),m:p[i]>.176?"sun":p[i]<.157?"acc":"white"}));
         return {B,W:[{p:[[-300,22,220*(1/6)/.2],[300,22,220*(1/6)/.2]],tone:"sun"}],L:[{id:"fair",x:300,y:22,z:220*(1/6)/.2,dy:-24,text:"공평하면 16.7%",tone:"sun"}],V:[[-250,0,240]]}; }},
      {n:"하나 뽑기",k:"직접 해보기",h:"끝을 모르는 줄에서 하나 뽑기",legend:"노랑: 지금 지나가는 것 · 초록: 주머니에 든 것",
       b:`<p>몇 개가 올지 모르는 줄에서 하나를 공평하게 뽑아요. i번째가 오면 <b>1/i 확률로</b> 주머니 속 것과 바꿔요. 주머니는 한 칸이면 돼요.</p>`,
       c:S=>{ const T=TR(S), e=T[ti(S,T)], F=fair(); return ctl(walk(S,T,600,"지나간 것")+act("again","다른 씨앗으로 다시",1))+`<p>${!e.i?"재생을 눌러 보세요.":ended(S,T)?`끝까지 봐도 칸 하나만 썼어요. 2만 번 해 보니 자리마다 ${p1(Math.min(...F))}~${p1(Math.max(...F))}였어요(고르면 8.3%).`:`${e.i}번째 ‘${ST[e.i-1]}’: 1/${e.i} 확률로 ${e.sw?"<b>바꿨어요.</b>":"그대로 둬요."}`}</p>`; },
       r:`끝없이 흘러오는 기록에서 표본을 뽑을 때 써요. 이 방법을 ‘저수지 뽑기’라고 해요.`,
       scene:S=>{ const T=TR(S), e=T[ti(S,T)], B=ST.map((c,i)=>part("cardO","rs"+i,-264+i*48,-100,{w:38,d:30,h:46,text:c,fs:16,up:i===e.i-1?1:0,m:i===e.keep?"green":i===e.i-1?"sun":i<e.i?"white":"steel"})), bag=part("binO","bag",0,120,{w:80,d:80,h:90,cap:1,v:e.keep<0?[]:[ST[e.keep]],m:"green"});
         return {B:[...B,bag],L:[under(bag,"주머니(한 칸)",{tone:"mute"})],W:e.sw?[{p:[[-264+(e.i-1)*48,-80,2],[-264+(e.i-1)*48,120,2],[-45,120,2]],tone:"sun",arrow:1}]:[]}; }},
      {n:"원주율",k:"직접 해보기",h:"무작위 점으로 원주율을 어림해요",legend:"파랑: 원 안 · 노랑: 원 밖 (점은 200개까지만 그려요)",
       b:`<p>점을 아무렇게나 찍으면 사분원 안에 들 확률은 π/4예요. 그러니 <b>π ≈ 4 × 안쪽 점 ÷ 모든 점</b>이에요. 이런 어림을 <b>몬테카를로</b>라고 해요.</p>`,
       c:S=>{ const n=PN[S.pn], c=inside(n); return ctl(range("점","pn",S.pn,0,PN.length-1,1,num(n)+"개","10개","1만 개")+playBtn("more","점 늘리기",650))+`<p>4 × ${num(c)} ÷ ${num(n)} = <b>${(4*c/n).toFixed(3)}</b>. 200번 해 보니 평균 오차는 점 100개에서 ${err(100).toFixed(3)}, 1만 개에서 ${err(10000).toFixed(3)}였어요. 100배 찍어야 10배쯤 정확해져요.</p>`; },
       r:`식으로 풀기 어려운 넓이나 위험을 무작위 실험으로 어림할 때 써요.`,
       scene:S=>{ const n=PN[S.pn], P=PTS().slice(0,Math.min(n,200)), sq=part("pad","sq",0,0,{w:300,d:300,h:10}), B=P.map(([a,b],k)=>({id:"pt"+k,x:-150+300*a-3,y:-150+300*b-3,z:10,w:6,d:6,h:6,tone:a*a+b*b<=1?"acc":"sun",delay:k*2}));
         return {B:[sq,...B],W:[{p:seq(25,k=>[-150+300*Math.cos(k/24*Math.PI/2),-150+300*Math.sin(k/24*Math.PI/2),11]),tone:"acc"}],L:[under(sq,`π ≈ ${(4*inside(n)/n).toFixed(3)}`,{tone:"sun"})]}; }},
      {n:"블룸 필터",k:"직접 해보기",h:"‘없다’만은 확실히 말해요",legend:"노랑: 물어본 낱말의 칸 · 빨강: 꺼진 칸",
       b:`<p>낱말마다 칸 k개에 불을 켜요. 칸이 <b>하나라도 꺼져 있으면 확실히 없어요.</b> 모두 켜져 있으면 ‘있을지도’예요.</p>`,
       c:S=>{ const k=KK0(S), f=filt(S.bn,k), q=BQ[S.bq], all=bitsOf(q,k).every(b=>f.has(b)), real=BW.slice(0,S.bn).includes(q); return ctl(picks("해시 k","bk",["1개","2개","3개"],S.bk)+range("넣은 낱말","bn",S.bn,0,8,1,S.bn+"개","0개","8개")+picks("물어보기","bq",BQ,S.bq))+`<p>${!all?`꺼진 칸이 있어요. ${josa(q,"은","는")} <b>확실히 없어요.</b>`:real?`모두 켜졌어요. 실제로 넣은 낱말이에요.`:`모두 켜졌지만 넣은 적 없어요. <b>잘못 말했어요.</b>`}</p>`; },
       r:`데이터베이스가 없는 것을 미리 걸러요.`,
       scene:S=>{ const k=KK0(S), f=filt(S.bn,k), q=BQ[S.bq], qb=bitsOf(q,k), cw=20, a=cells("bits",seq(BM,i=>f.has(i)?"1":null),0,0,cw,{fs:13,on:qb.filter(b=>f.has(b)),bad:qb.filter(b=>!f.has(b))});
         const W=BW.slice(0,S.bn).map((w,i)=>part("cardO","bw"+i,-210+i*60,-100,{w:50,d:30,h:40,text:w,fs:13,delay:i*30})), qc=part("cardO","bq",0,110,{w:60,d:34,h:46,text:q,fs:15,m:qb.every(b=>f.has(b))?"sun":"bad"});
         return {B:[a,...W,qc],W:qb.map(b=>({p:[[0,93,30],[-BM*cw/2+b*cw+cw/2,22,14]],tone:f.has(b)?"sun":"bad"})),L:[under(qc,"물어본 낱말",{tone:"mute"})],V:[[-240,-100,0],[240,-100,0]]}; }},
      {n:"어림 세기",k:"직접 해보기",h:"몇 명이 왔는지, 다 기억하지 않고",
       b:`<p>해시 값은 0~1에 고르게 흩어져요. 손님 종류가 많을수록 <b>가장 작은 값들이 0에 붙어요.</b> k번째로 작은 값이 x면 약 (k−1)/x가지예요.</p>`,
       c:S=>{ const K=kmv(S.dd,S.kk); return ctl(picks("서로 다른 손님 (대략)","dd",DL,S.dd)+GAP+picks("기억할 칸 k","kk",KK.map(String),S.kk))+`<p>방문 ${num(K.N)}번, 진짜 ${num(K.real)}가지, 어림 <b>${num(K.est)}</b>. ${p1(Math.abs(K.est/K.real-1))} 차이예요. 칸 ${K.k}개만 썼어요.</p>`; },
       r:`큰 서비스의 방문자 수 같은 걸 셀 때 써요. HyperLogLog도 해시 값의 모양을 보는 비슷한 생각이에요.`,
       scene:S=>{ const K=kmv(S.dd,S.kk), n=Math.min(K.k,24), rail=part("pad","rail",0,-120,{w:540,d:60,h:8}), T=seq(n,i=>part("bar","kv"+i,-260+520*K.small[i]/K.small[n-1],-120,{w:8,d:34,h:26,z:8,m:"acc"}));
         const mx=Math.max(K.real,K.est), a=part("bar","br",90,170,{w:70,d:70,h:20+150*K.real/mx,m:"steel",grow:1}), b=part("bar","be",260,170,{w:70,d:70,h:20+150*K.est/mx,m:"sun",grow:1});
         return {B:[rail,...T,a,b],L:[{id:"r0",x:-270,y:-120,z:8,dy:-26,text:"0",tone:"mute"},{id:"r1",x:270,y:-120,z:8,dy:-26,text:`${n}번째로 작은 값`,tone:"mute"},under(a,`진짜 ${num(K.real)}`,{tone:"mute"}),above(b,`어림 ${num(K.est)}`,{tone:"sun"})]}; }},
      {n:"나쁜 순서",k:"직접 해보기",h:"섞어서 넣으면 나쁜 경우를 피해요",
       b:`<p>찾기 나무에 수를 넣을 때, 이미 <b>정렬된 순서</b>로 들어오면 나무가 한 줄이 돼요. 넣기 전에 <b>섞으면</b> 누가 어떤 순서로 주든 평균 높이가 낮아요.</p>`,
       c:S=>ctl(picks("넣는 순서","bo",["정렬된 순서","섞은 순서"],S.bo)+range("넣는 수","bz",S.bz,0,3,1,num(BN[S.bz])+"개","15개","1만 개"))+`<p>${num(BN[S.bz])}개를 넣으면 정렬된 순서는 <b>${num(hgt(0,S.bz))}층</b>, 섞으면 20번 평균 <b>${num1(Math.round(hgt(1,S.bz)*10)/10)}층</b>이에요. 찾을 때 걸음이 그만큼 달라요.</p>`,
       r:`파이썬은 실행할 때마다 글자 해시에 다른 씨앗을 섞어, 일부러 겹치게 만든 입력을 막아요.`,
       scene:S=>{ const N=tree15(S.bo), D=Math.max(...N.map(x=>x.d)), g=Math.min(44,300/D), at=N.map(x=>vn("bt"+x.k,(x.k-8)*36,(D-x.d)*g+6,{w:32,d:32,h:12,text:String(x.k),fs:13,m:x.d===D?"sun":"white"})), W=[];
         N.forEach((x,i)=>["l","r"].forEach(s=>{ if(x[s]>=0) W.push(edge(at[i],at[x[s]],"solid")); })); return {B:at,W,L:[{id:"ht",x:-150,y:150,z:0,dy:0,text:`15개 → ${D+1}층`,tone:"sun"}],V:[[-150,150,0],[150,-150,330]]}; }},
      {n:"씨앗",k:"직접 해보기",h:"씨앗이 같으면 결과도 같아요",
       b:`<p>컴퓨터의 무작위는 대개 계산으로 만든 흉내예요. 처음 넣는 수를 <b>씨앗</b>이라고 해요. 씨앗이 같으면 몇 번을 굴려도 <b>똑같이</b> 나와요.</p>`,
       c:S=>{ const r=rng(S.sd*7919), v=seq(8,()=>1+Math.floor(r()*6)); return ctl(range("씨앗","sd",S.sd,1,20,1,S.sd,"1","20")+act("reroll","같은 씨앗으로 다시 굴리기"))+`<p>나온 눈: ${v.join(", ")}. ${S.re?`${S.re}번 다시 굴려도 똑같아요.`:"다시 굴려 보세요."} 그래서 오류를 다시 볼 수 있고, 이 앱의 그림도 늘 같게 나와요.</p>`; },
       r:`비밀번호나 암호 열쇠는 짐작할 수 없는 난수(브라우저의 crypto.getRandomValues)로 만들어요. 수와 암호 앱에서 더 봐요.`,
       scene:S=>{ const r=rng(S.sd*7919), v=seq(8,()=>1+Math.floor(r()*6)), B=v.map((n,i)=>part("diceO",`dc${i}_${S.re}`,-180+(i%4)*120,i<4?-60:60,{w:52,d:52,h:52,n,delay:i*50}));
         return {B,L:[{id:"sd",x:-300,y:0,z:0,dy:0,text:`씨앗 ${S.sd}`,tone:"sun"}],V:[[-240,-90,0],[240,90,60]]}; }}
    ]};
  function KK0(S){ return S.bk+1; }
})();

return [RECUR,DP,GREEDY,STRING,RANDOM_];
})();
