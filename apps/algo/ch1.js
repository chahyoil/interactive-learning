"use strict";
/* ═════════ 1장 빠르기 감각과 담는 그릇 ═════════
   모든 상태는 실제로 알고리즘을 돌려 만든 "걸음 기록" T에서 꺼내요. S.t가 지금 보는 걸음이에요. */
const [BIGO,ARRAY,STACKQ,HASHMAP]=(()=>{
  // 걸음 기록을 앞뒤로 보는 도우미
  const at=(S,T)=>T[Math.min(S.t,T.length-1)];
  const walk=(S,T,ms=600,label="걸음")=>{ const n=T.length-1, t=Math.min(S.t,n); return range(label,"t",t,0,n,1,`${t} / ${n}`,"처음","끝")+playBtn("go","재생",ms); };
  const stepper=steps=>S=>{ const T=steps[S.step].tr?.(S); if(!T) return false; const n=T.length-1; if(S.t>=n) S.t=0; else S.t++; if(S.t>=n){ S.t=n; return false; } };
  const hudOf=steps=>S=>steps[S.step].hud(S);
  const randInts=(seed,n,lo,hi,distinct=true)=>{ const r=rng(seed), out=[]; while(out.length<n){ const v=lo+Math.floor(r()*(hi-lo+1)); if(!distinct||!out.includes(v)) out.push(v); } return out; };
  const lg=v=>Math.log10(Math.max(1,v)), jo=(n,a,b)=>"2459".includes(String(n).at(-1))?b:a;

  /* ───────── 얼마나 빨라지나 ───────── */
  const BIGO=(()=>{
    const V=randInts(21,12,10,99), TASK=["맨 앞 보기","가장 큰 수","모든 짝"], SHORT=["맨 앞","큰 수","모든 짝"];
    const total=(k,n)=>[1,n-1,n*(n-1)/2][k];
    const count=memo((k,n)=>{ const T=[{a:-1,b:-1,n:0}]; if(k===0) T.push({a:0,b:-1,n:1}); if(k===1){ let best=0; for(let i=1;i<n;i++){ T.push({a:i,b:best,n:i}); if(V[i]>V[best]) best=i; } T.push({a:-1,b:best,n:n-1,done:1}); } if(k===2){ let c=0; for(let i=0;i<n;i++) for(let j=i+1;j<n;j++){ c++; T.push({a:i,b:j,n:c}); } } return T; });
    // 두 배가 되면: 실제로 세어 봐요
    const bsearch=n=>{ let lo=0, hi=n-1, c=0; while(lo<=hi){ const m=lo+hi>>1; c++; lo=m+1; } return c; };
    const msort=memo(n=>{ const r=rng(n), a=seq(n,()=>r()); let c=0; const go=x=>{ if(x.length<2) return x; const m=x.length>>1, l=go(x.slice(0,m)), q=go(x.slice(m)), o=[]; let i=0, j=0; while(i<l.length&&j<q.length){ c++; o.push(l[i]<=q[j]?l[i++]:q[j++]); } return o.concat(l.slice(i),q.slice(j)); }; go(a); return c; });
    const WORK=[["이진 탐색",bsearch],["하나씩 찾기",n=>n],["잘 만든 정렬",msort],["모든 짝 견주기",n=>n*(n-1)/2]];
    const N2=k=>1000*2**k;
    // 곡선
    const CN=[8,16,64,256,1024], CF=[["log n",n=>Math.log2(Math.max(1,n)),"solid","navy"],["n",n=>n,"acc","acc"],["n log n",n=>n*Math.log2(Math.max(1,n)),"sun","sun"],["n²",n=>n*n,"bad","bad"]];
    // 상수
    const CC=[2,10,50], CNS=[4,8,16,32,64,128,256,512], wA=n=>n*(n-1)/2, wB=(c,n)=>c*n;
    // 최악과 평균: 카드 20장, 40번 찾기
    const SV=randInts(41,20,1,99), runs=memo(miss=>{ const r=rng(42+miss), out=[]; for(let q=0;q<40;q++){ let x; if(miss&&r()<.3){ do{ x=1+Math.floor(r()*99); }while(SV.includes(x)); } else x=SV[Math.floor(r()*20)]; const i=SV.indexOf(x); out.push({x,i,k:i<0?20:i+1}); } return out; });
    // 메모리와 맞바꾸기: 1~64 사이 수 16개, 14번째가 5번째와 같아요
    const DV=(()=>{ const a=randInts(61,16,1,64); a[13]=a[4]; return a; })();
    const dup=memo(way=>{ const T=[{i:-1,j:-1,n:0,mark:[]}]; if(!way){ let c=0; for(let j=1;j<16;j++) for(let i=0;i<j;i++){ c++; const same=DV[i]===DV[j]; T.push({i,j,n:c,same}); if(same) return T; } return T; } const mark=[]; for(let j=0;j<16;j++){ const same=mark.includes(DV[j]); T.push({i:-1,j,n:j+1,same,mark:[...mark]}); if(same) return T; mark.push(DV[j]); } return T; });
    // 1초에 할 수 있는 크기 (컴퓨터가 1초에 간단한 일을 1억 번 한다고 어림)
    const TIME=[["1초",1],["1분",60],["1시간",3600],["하루",86400]], CL=[["n",n=>n],["n log n",n=>n*Math.log2(n)],["n²",n=>n*n],["n³",n=>n**3],["2ⁿ",n=>2**n]];
    const most=memo((k,s)=>{ const f=CL[k][1], B=1e8*TIME[s][1]; let lo=1, hi=2; while(f(hi)<=B) hi*=2; while(hi-lo>1){ const m=Math.floor((lo+hi)/2); if(f(m)<=B) lo=m; else hi=m; } return lo; });
    const steps=[
      {n:"세어 보기",k:"직접 해보기",h:"초 대신 횟수를 세요",
       b:`<p>빠르기는 초가 아니라 <b>몇 번 일하는지</b>로 견줘요. 카드 수 n을 바꾸며 세어 보세요.</p>`,
       tr:S=>count(S.task,S.n),
       c:S=>{ const T=count(S.task,S.n); return ctl(picks("할 일","task",TASK,S.task)+range("카드 수 n","n",S.n,4,12,1,S.n+"장","4장","12장")+walk(S,T,S.task===2?160:450))+`<p>${S.n}장이면 <b>${total(S.task,S.n)}번</b>. ${["몇 장이든 한 번이에요.","한 장 늘면 한 번 늘어요.","n이 두 배면 네 배쯤 늘어요."][S.task]}</p>`; },
       hud:S=>{ const c=at(S,count(S.task,S.n)); return [["카드",S.n+"장",0],["센 횟수",`${c.n} / ${total(S.task,S.n)}번`,1]]; },
       scene:S=>{ const n=S.n, c=at(S,count(S.task,n)), B=seq(n,i=>{ const on=i===c.a||i===c.b, best=S.task===1&&i===c.b; return part("cardO","c"+i,(i-(n-1)/2)*52,-70,{text:V[i],w:42,d:28,h:56,m:best?"acc":on?"sun":"white",up:on?1:0,delay:i*20}); }), mx=66, bars=TASK.map((t,k)=>part("bar","t"+k,(k-1)*190,150,{w:64,d:64,h:Math.max(4,(k===S.task?c.n:total(k,n))*150/mx),m:k===S.task?"sun":"steel",grow:1})); return {B:[...B,...bars],L:bars.map((b,k)=>(k%2?under:above)(b,`${SHORT[k]} ${k===S.task?c.n:total(k,n)}번`,{tone:k===S.task?"sun":"mute"}))}; }},
      {n:"두 배가 되면",k:"직접 해보기",h:"n이 두 배면 일은 몇 배일까요?",
       b:`<p>네 가지 일을 실제로 돌려 횟수를 셌어요. 정렬은 섞인 수를 넣어 비교 횟수를 셌어요. n을 <b>두 배</b>로 늘리면 각각 몇 배가 될까요?</p>`,
       c:S=>{ const n=N2(S.d), rows=WORK.map(([t,f])=>[t,big(f(n)),big(f(2*n)),"×"+(f(2*n)/f(n)).toFixed(1)]); return ctl(range("n","d",S.d,0,5,1,num(n),"1,000","32,000"))+table(["하는 일",num(n),num(2*n),"몇 배"],rows)+`<p>이진 탐색은 <b>한 번</b>만 늘고, 모든 짝은 <b>네 배</b>가 돼요.</p>`; },
       hud:S=>[["n",num(N2(S.d)),0],["모든 짝",`×${(WORK[3][1](2*N2(S.d))/WORK[3][1](N2(S.d))).toFixed(1)}`,1]],
       scene:S=>{ const n=N2(S.d), q=WORK.map(([,f])=>f(2*n)/f(n)), B=q.map((v,i)=>part("bar","r"+i,(i-1.5)*150,0,{w:72,d:72,h:v*48,m:["navy","acc","sun","bad"][i],grow:1,delay:i*60})); return {B,L:B.flatMap((b,i)=>[above(b,"×"+q[i].toFixed(1),{tone:i===3?"bad":"sun"}),under(b,WORK[i][0])])}; }},
      {n:"곡선 견주기",k:"직접 해보기",h:"n이 커지면 모양이 갈라져요",
       b:`<p>가로는 n, 세로는 일의 양이에요. 세로 눈금은 가장 큰 <b>n²</b>에 맞췄어요. n을 키워 보세요.</p>`,
       c:S=>{ const N=CN[S.cn]; return ctl(range("가로 끝 n","cn",S.cn,0,4,1,num(N),"8","1,024"))+`<p>n이 ${num(N)}이면 n²은 ${big(N*N)}, n log n은 ${big(N*Math.log2(N))}이에요. ${S.cn>=2?"n²에 비하면 나머지는 <b>바닥에 붙어</b> 보여요.":"작을 때는 차이가 크지 않아요."}</p>`; },
       r:`이 자라는 모양을 O(n²)처럼 적고 ‘빅오’라고 읽어요. 앞에 붙는 숫자와 작은 항은 떼고 모양만 남겨요.`,
       hud:S=>{ const N=CN[S.cn]; return [["n",num(N),0],["n² ÷ n log n",`${(N/Math.log2(N)).toFixed(1)}배`,1]]; },
       scene:S=>{ const N=CN[S.cn], H=220/(N*N), X=n=>-160+320*n/N, W=[{p:[[-160,160,0],[175,-175,0]],tone:"mute",arrow:1},{p:[[-160,160,0],[-160,160,250]],tone:"mute",arrow:1}], B=[], L=[]; CF.forEach(([t,f,w,m],k)=>{ const pts=seq(49,i=>{ const a=X(Math.max(1,N*i/48)); return [a,-a,f(Math.max(1,N*i/48))*H]; }); W.push({p:pts,tone:w}); const n=N*[.4,.6,.8,1][k], a=X(n), z=f(n)*H; B.push(part("nodeO","e"+k,a,-a,{z,w:20,d:20,h:8,m})); L.push({id:"l"+k,x:a,y:-a,z,dy:-24,text:t,tone:k===3?"bad":k===2?"sun":""}); }); L.push({id:"xn",x:175,y:-175,z:0,dy:26,text:"n = "+num(N),tone:"mute"},{id:"yn",x:-160,y:160,z:250,dy:-22,text:"일의 양",tone:"mute"}); return {B,L,W,V:[[-160,160,270],[190,-190,0]]}; }},
      {n:"앞에 붙는 수",k:"직접 해보기",h:"작을 때는 모양보다 준비가 중요해요",legend:"한 번에 드는 일 c는 설명을 위해 정한 값이에요.",
       b:`<p>A(보라)는 모든 짝을 견줘요. B(노랑)는 하나씩 한 번만 보지만, 하나에 <b>c번</b>의 준비가 들어요. 높이는 10배마다 한 칸이에요.</p>`,
       c:S=>{ const c=S.c, n=CNS[S.cn], x=2*c+1; return ctl(pickN("B가 하나에 드는 일 c","c",CC,c,"번")+GAP+range("n","cn",S.cn,0,7,1,n,"4","512"))+`<p>A는 <b>${num(wA(n))}번</b>, B는 <b>${num(wB(c,n))}번</b>. n이 ${x}보다 작으면 A가, 크면 B가 덜 일해요.</p>`; },
       r:`빅오는 n이 클 때의 모양만 말해요. 정렬 함수도 몇 개 안 남은 조각은 간단한 방법으로 처리하곤 해요.`,
       hud:S=>{ const c=S.c, n=CNS[S.cn]; return [["A (모든 짝)",num(wA(n))+"번",wA(n)<wB(c,n)?1:0],["B (c × n)",num(wB(c,n))+"번",wB(c,n)<wA(n)?1:0],["뒤집히는 n",2*c+1+"",0]]; },
       scene:S=>{ const c=S.c, B=[], L=[], ha=n=>10+lg(wA(n))*38, hb=n=>10+lg(wB(c,n))*38; CNS.forEach((n,i)=>{ const g=-165+i*47, on=i===S.cn; B.push(part("bar","a"+i,g-10,-(g-10),{w:16,d:16,h:ha(n),m:on?"acc":"violet",grow:1,delay:i*30}),part("bar","b"+i,g+10,-(g+10),{w:16,d:16,h:hb(n),m:on?"sun":"card",grow:1,delay:i*30})); if(on) L.push({id:"now",x:g,y:-g,z:Math.max(ha(n),hb(n)),dy:-26,text:`n=${n} · A ${big(wA(n))} · B ${big(wB(c,n))}`,tone:"sun"}); }); const k=CNS.findIndex(n=>wB(c,n)<wA(n)); if(k>=0){ const g=-165+k*47; L.push({id:"flip",x:g,y:-g,z:0,dy:30,text:"여기부터 B가 이겨요",tone:"ok"}); } return {B,L,V:[[-180,180,0],[180,-180,230]]}; }},
      {n:"최악과 평균",k:"직접 해보기",t0:12,h:"운이 나쁠 때를 약속해요",legend:SIM,
       b:`<p>카드 20장에서 하나씩 찾기를 <b>40번</b> 해요. 막대 하나가 한 번에 본 카드 수예요.</p>`,
       tr:S=>[null,...runs(S.miss)],
       c:S=>{ const R=runs(S.miss).slice(0,Math.max(1,S.t)), avg=mean(R.map(q=>q.k)), mx=Math.max(...R.map(q=>q.k)); return ctl(picks("찾는 수","miss",["모두 있는 수","열에 셋은 없는 수"],S.miss)+walk(S,[null,...runs(S.miss)],260,"찾은 횟수"))+`<p>${S.t?`평균 <b>${avg.toFixed(1)}장</b>, 많게는 ${mx}장. `:""}${S.miss?"없는 수는 끝까지 봐서 평균이 올라요.":"평균은 카드 수의 절반쯤이에요."}</p>`; },
       r:`평균은 어떤 입력이 오느냐에 달려 있어요. 그래서 보통은 미리 약속할 수 있는 최악을 기준으로 말해요.`,
       hud:S=>{ const R=runs(S.miss).slice(0,S.t); return [["이번",S.t?R.at(-1).k+"장":"–",1],["평균",S.t?mean(R.map(q=>q.k)).toFixed(1)+"장":"–",0],["최악","20장",0]]; },
       scene:S=>{ const R=runs(S.miss), q=S.t?R[S.t-1]:null, B=SV.map((v,i)=>part("cardO","s"+i,-285+i*30,-110,{text:v,w:26,d:22,h:40,fs:12,m:q&&i===q.i?"acc":q&&i<q.k?"sun":"white",up:q&&i===q.i?1:0})), bars=chart(R.slice(0,S.t).map(x=>x.k),{x:-273,y:110,sp:14,w:11,d:40,unit:6,id:"q",lag:0,tone:i=>i===S.t-1?"sun":R[i].i<0?"bad":"acc"}); return {B:[...B,...bars],L:q?[{id:"qx",x:q.i<0?285:-285+q.i*30,y:-110,z:q.i<0?40:76,dy:-26,text:q.i<0?`${q.x}${jo(q.x,"은","는")} 없어요`:`찾는 수 ${q.x}`,tone:q.i<0?"bad":"sun"}]:[],V:[[-290,110,0],[290,110,130]]}; }},
      {n:"메모리로 사기",k:"직접 해보기",h:"칸을 더 쓰면 일이 줄어요",legend:SIM,
       b:`<p>1~64 사이 수 16개에서 <b>같은 수</b>를 찾아요. 짝을 모두 견주거나, 64칸 판에 본 수를 표시해요.</p>`,
       tr:S=>dup(S.way),
       c:S=>{ const T=dup(S.way), c=at(S,T), end=c.same; return ctl(picks("방법","way",["짝 견주기","칸에 표시하기"],S.way)+walk(S,T,S.way?500:90))+`<p>${end?`${DV[c.j]}가 또 나왔어요! <b>${c.n}번</b> 만이에요.`:S.way?"수마다 제 번호 칸만 봐요. 표시가 있으면 겹친 거예요.":"새 수를 앞의 수 모두와 하나씩 견줘요."}</p>`; },
       r:`메모리를 더 써서 시간을 줄이는 일은 아주 흔해요. 이름처럼 번호가 없는 값은 해시로 번호를 만들어요.`,
       hud:S=>{ const c=at(S,dup(S.way)); return [["일한 횟수",c.n+"번",1],["더 쓴 칸",S.way?"64칸":"0칸",0]]; },
       scene:S=>{ const c=at(S,dup(S.way)), B=DV.map((v,i)=>{ const on=i===c.i||i===c.j; return part("cardO","d"+i,-285+i*38,-120,{text:v,w:32,d:24,h:46,fs:15,m:on&&c.same?"bad":on?"sun":"white",up:on?1:0}); }), L=[]; if(S.way){ const mk=c.mark||[], rows=seq(8,r=>seq(8,k=>{ const v=r*8+k+1; return c.j>=0&&v===DV[c.j]?"*":mk.includes(v)?"o":"."; }).join("")), b=part("boardO","bd",20,130,{w:216,d:216,h:24,v:rows}); B.push(b); L.push(under(b,"1~64번 칸 (본 수에 표시)")); if(c.j>=0){ const v=DV[c.j]-1; L.push({id:"cell",x:20-108+(v%8)*27+13,y:130-108+Math.floor(v/8)*27+13,z:12,dy:-30,text:c.same?`${v+1}번 칸에 표시가 있어요!`:`${v+1}번 칸`,tone:c.same?"bad":"sun"}); } } return {B,L,V:[[-300,-120,0],[300,240,0]]}; }},
      {n:"1초의 한계",k:"직접 해보기",h:"정해진 시간에 다룰 수 있는 크기",legend:"컴퓨터가 1초에 간단한 일을 1억 번 한다고 어림했어요.",
       b:`<p>컴퓨터가 1초에 간단한 일을 <b>1억 번</b>쯤 한다고 해요. 주어진 시간 안에 끝내려면 n이 얼마까지 될까요?</p>`,
       c:S=>ctl(picks("쓸 수 있는 시간","tm",TIME.map(t=>t[0]),S.tm))+`<p>n²이면 <b>${big(most(2,S.tm))}개</b>, 2ⁿ이면 <b>${most(4,S.tm)}개</b>까지예요. ${S.tm?"시간을 아무리 늘려도 2ⁿ은 몇 개 못 늘어요.":"시간을 늘려 보세요."}</p>`,
       r:`1억은 어림이라 실제로는 몇 배 다를 수 있어요. 그래도 입력이 백만 개인데 n²이면 안 된다는 건 바로 알 수 있어요.`,
       hud:S=>[["시간",TIME[S.tm][0],0],["n log n이면",big(most(1,S.tm))+"개",1]],
       scene:S=>{ const ck=part("clock","ck",-330,0,{t:[.04,.2,.5,1][S.tm]}), B=CL.map(([t],k)=>part("bar","m"+k,-180+k*120,0,{w:70,d:70,h:8+lg(most(k,S.tm))*15,m:["acc","sun","violet","bad","navy"][k],grow:1,delay:k*50})); return {B:[ck,...B],L:[under(ck,TIME[S.tm][0]),...B.map((b,k)=>(k%2?under:above)(b,`${CL[k][0]} → ${big(most(k,S.tm))}`,{tone:k===4?"bad":"sun"}))]}; }}
    ];
    return {id:"bigo",title:"얼마나 빨라지나",sub:"같은 일도 방법에 따라, n이 커질 때 느려지는 모양이 달라요.",legend:SIM,key:"빅오 시간 복잡도 O(n) O(log n) O(n²) 최악 평균 맞바꾸기",
      init:()=>({step:0,t:0,task:2,n:8,d:0,cn:1,c:10,miss:0,way:0,tm:0}),
      enter:S=>{ S.t=steps[S.step].t0||0; }, changed:(S,k)=>{ if(k!=="t") S.t=steps[S.step].t0||0; },
      acts:{go:stepper(steps)},
      goals:[["횟수로 빠르기 재기",0],["n이 두 배일 때",1],["자라는 모양 견주기",2],["앞에 붙는 수의 힘",3],["최악과 평균",4],["메모리로 시간 사기",5],["주어진 시간의 한계",6]],
      hud:hudOf(steps), steps};
  })();

  /* ───────── 줄 세운 칸과 이어진 칸 ───────── */
  const ARRAY=(()=>{
    const VA=randInts(71,10,10,99), VB=randInts(72,8,10,98), NEW=50, sx=s=>-270+60*s;
    // 가운데 끼우기: 뒤에서부터 한 칸씩 밀어요
    const ins=memo(p=>{ const pos=seq(8,i=>i), T=[{pos:[...pos],mv:-1,n:0,put:0}]; let n=0; for(let k=7;k>=p;k--){ pos[k]=k+1; n++; T.push({pos:[...pos],mv:k,n,put:0}); } T.push({pos:[...pos],mv:-1,n,put:1}); return T; });
    // 연결 리스트
    const LV=[12,25,31,47,58,66,80], LP=[[-285,-50],[-190,60],[-95,-60],[0,55],[95,-55],[190,60],[285,-45]];
    const lst=memo((op,k)=>{ const T=[{cur:-1,hop:0,ch:0}]; for(let i=0;i<k;i++) T.push({cur:i,hop:i,ch:0}); if(op){ T.push({cur:k-1,hop:k-1,ch:1}); T.push({cur:k-1,hop:k-1,ch:2}); } return T; });
    // 늘어나는 배열: 넣을 때마다 드는 일 = 쓰기 1번 + 옮겨 담기
    const grow=memo(pol=>{ let cap=1, size=0, total=0; const T=[{cap,size,total,cp:0,grew:0}]; for(let i=0;i<24;i++){ let cp=0, grew=0; if(size===cap){ cp=size; total+=cp; cap=pol?cap*2:cap+1; grew=1; } size++; T.push({cap,size,total,cp,grew,cost:1+cp}); } return T; });
    // 캐시: 메모리 16칸 × 8줄, 한 줄 = 64바이트
    const ARR=seq(32,i=>16+i), LIST=(()=>{ const r=rng(77), all=seq(128,i=>i); for(let i=127;i>0;i--){ const j=Math.floor(r()*(i+1)); [all[i],all[j]]=[all[j],all[i]]; } return all.slice(0,32); })();
    const cache=memo(way=>{ const A=way?LIST:ARR, T=[{k:-1,line:-1,loads:0}]; let line=-1, loads=0; A.forEach((s,k)=>{ const l=Math.floor(s/16); if(l!==line){ line=l; loads++; } T.push({k,line,loads}); }); return T; });
    const SIT=[["번호로 자주 꺼내기",1,500,"배열은 곱하고 더해서 바로 가요. 리스트는 평균 500번 따라가야 해요."],["맨 앞에 자꾸 넣기",1000,2,"배열은 넣을 때마다 1,000개를 밀어요. 리스트는 화살표 둘만 바꿔요."],["끝에 자꾸 덧붙이기",2,2,"둘 다 빨라요. 이럴 때는 메모리가 붙어 있는 배열이 더 빨라요."],["처음부터 끝까지 훑기",63,1000,"둘 다 1,000번 읽어요. 배열은 메모리에서 63줄만 가져오면 돼요."]];
    const node=(id,x,y,v,o={})=>part("nodeO",id,x,y,{text:v,w:56,d:56,h:16,fs:19,...o});
    const steps=[
      {n:"번호로 바로",k:"직접 해보기",h:"몇 번 칸이든 한 번에 가요",
       b:`<p><b>배열</b>은 같은 크기의 칸을 빈틈없이 붙여 놓은 거예요. 그래서 i번 칸의 자리는 <b>곱하고 더하기</b> 한 번이면 나와요.</p>`,
       c:S=>{ const z=[4,8][S.sz], a=1000+z*S.i; return ctl(range("칸 번호 i","i",S.i,0,9,1,S.i+"번","0번","9번")+picks("한 칸의 크기","sz",["4바이트","8바이트"],S.sz))+`<p>1000 + ${z} × ${S.i} = <b>${num(a)}번지</b>. 몇 번 칸이든 계산은 <b>한 번</b>이에요.</p>`; },
       r:`번호를 0부터 세는 까닭도 여기 있어요. 0번 칸은 시작 자리에서 0칸 떨어져 있어요.`,
       hud:S=>[["찾아간 자리",num(1000+[4,8][S.sz]*S.i)+"번지",1],["걸음","1번",0]],
       scene:S=>{ const z=[4,8][S.sz], r=part("rowO","arr",0,40,{w:560,d:56,v:VA,no:1,on:[S.i]}), c=part("chip","calc",-170,-160,{w:84,d:84,icon:"bolt"}), x=-280+56*S.i+28; return {B:[r,c],L:[above(c,`1000 + ${z} × ${S.i} = ${num(1000+z*S.i)}`,{tone:"sun"}),under(r,`시작 1000번지 · 칸마다 ${z}바이트`,{dy:72,tone:"mute"})],W:[{p:[[-128,-160,2],[x,-160,2],[x,6,2]],tone:"sun",arrow:1}]}; }},
      {n:"끼우면 밀기",k:"직접 해보기",h:"가운데에 넣으려면 뒤를 밀어요",
       b:`<p>칸은 붙어 있어서 사이에 틈을 낼 수 없어요. 가운데에 넣으려면 그 뒤의 카드를 <b>한 칸씩 밀어</b> 자리를 만들어요.</p>`,
       tr:S=>ins(S.p),
       c:S=>{ const T=ins(S.p), c=at(S,T); return ctl(range("넣을 자리","p",S.p,0,8,1,S.p+"번","맨 앞","맨 끝")+GAP+walk(S,T,500))+`<p>${S.p===8?"맨 끝이라 밀 카드가 없어요.":`뒤의 <b>${8-S.p}장</b>을 밀어야 해요. 덮어쓰지 않게 <b>맨 뒤부터</b> 밀어요.`}${c.put?" 다 넣었어요.":""}</p>`; },
       hud:S=>{ const c=at(S,ins(S.p)); return [["넣을 자리",S.p+"번",0],["민 카드",c.n+"장",1]]; },
       scene:S=>{ const c=at(S,ins(S.p)), fr=part("rowO","fr",0,0,{w:600,d:60,v:seq(10,()=>null),no:1}), B=VB.map((v,k)=>part("cardO","v"+v,sx(c.pos[k]),0,{z:8,text:v,w:44,d:30,h:50,m:k===c.mv?"sun":"white",up:k===c.mv?1:0})), nw=part("cardO","new",sx(S.p),c.put?0:-120,{z:c.put?8:0,text:NEW,w:44,d:30,h:50,m:"acc"}); return {B:[fr,...B,nw],L:c.put?[]:[above(nw,"새 카드",{tone:"sun"})],V:[[0,-150,0]]}; }},
      {n:"연결 리스트",k:"직접 해보기",h:"칸마다 다음 칸을 가리켜요",
       b:`<p><b>연결 리스트</b>는 칸마다 값과 <b>다음 칸의 자리</b>를 함께 적어요. 칸이 메모리 여기저기 흩어져 있어도 화살표로 이어져요.</p>`,
       tr:S=>lst(S.op,S.k),
       c:S=>{ const T=lst(S.op,S.k), c=at(S,T); return ctl(picks("할 일","op",["k번째 값 보기","k번째 뒤에 끼우기"],S.op)+range("k","k",S.k,1,6,1,S.k+"번째","1","6")+walk(S,T,550))+`<p>${S.op?`화살표 <b>두 개</b>만 바꾸면 돼요. 그 자리까지 가는 데 ${S.k-1}번 걸려요.`:`${S.k}번째를 보려면 머리부터 <b>${S.k-1}번</b> 따라가요.`}</p>`; },
       hud:S=>{ const c=at(S,lst(S.op,S.k)); return [["따라간 화살표",c.hop+"번",1],["바꾼 화살표",c.ch+"개",0]]; },
       scene:S=>{ const c=at(S,lst(S.op,S.k)), k=S.k, B=LV.map((v,i)=>node("n"+v,LP[i][0],LP[i][1],v,{m:i===c.cur?"sun":"white",ring:i===c.cur?1:0})), W=[], L=[above(B[0],"머리",{tone:"mute"})], arrow=(a,b,tone="solid")=>({p:[[a[0],a[1],8],[b[0],b[1],8]].map(([x,y,z],j,q)=>{ const o=q[1-j], dx=o[0]-x, dy=o[1]-y, d=Math.hypot(dx,dy)||1; return [x+dx/d*34,y+dy/d*34,z]; }),tone,arrow:1}); const np=[(LP[k-1][0]+LP[k][0])/2,LP[k-1][1]<0?150:-150]; LV.forEach((_,i)=>{ if(i<6&&!(S.op&&c.ch>=2&&i===k-1)) W.push(arrow(LP[i],LP[i+1])); }); if(S.op&&c.ch){ const nw=node("nw",np[0],np[1],40,{m:"acc"}); B.push(nw); L.push(under(nw,"새 칸",{tone:"sun"})); W.push(arrow(np,LP[k],"sun")); if(c.ch>=2) W.push(arrow(LP[k-1],np,"sun")); } return {B,L,W,V:[[-300,-180,0],[300,180,0]]}; }},
      {n:"늘어나는 배열",k:"직접 해보기",t0:9,h:"꽉 차면 더 큰 칸으로 이사해요",
       b:`<p>배열은 칸 수가 정해져 있어요. 꽉 차면 <b>더 큰 칸</b>을 잡고 모두 옮겨요. 막대는 넣을 때 든 일이에요.</p>`,
       tr:S=>grow(S.pol),
       c:S=>{ const T=grow(S.pol), c=at(S,T), avg=c.size?(c.size+c.total)/c.size:0; return ctl(picks("꽉 차면","pol",["한 칸만 늘리기","두 배로 늘리기"],S.pol)+walk(S,T,300,"넣은 개수"))+`<p>${c.size?`평균 <b>${avg.toFixed(2)}번</b>. `:""}${S.pol?"두 배씩이면 아무리 넣어도 평균이 3번을 넘지 않아요.":"한 칸씩이면 매번 모두 옮겨서 평균이 계속 커져요."}</p>`; },
       r:`파이썬 리스트도 이렇게 늘어나요. 늘리는 비율은 언어마다 달라요.`,
       hud:S=>{ const c=at(S,grow(S.pol)); return [["넣은 수",c.size+"개",0],["칸 수",c.cap+"칸",0],["옮긴 수 합",c.total+"번",1]]; },
       scene:S=>{ const T=grow(S.pol), c=at(S,T), w=c.cap*18, r=part("rowO","row",-288+w/2,-70,{w,d:46,v:seq(c.cap,i=>i<c.size?"":null),on:c.size?[c.size-1]:[]}), bars=chart(T.slice(1,S.t+1).map(x=>x.cost),{x:-276,y:110,sp:24,w:18,d:40,unit:6,id:"g",lag:0,tone:i=>i===S.t-1?"sun":T[i+1].grew?"bad":"acc"}); return {B:[r,...bars],L:[above(r,c.grew?`칸 ${c.cap}개로 이사 · ${c.cp}개 옮김`:`칸 ${c.cap}개`,{tone:c.grew?"bad":"mute",dy:-30})],V:[[-300,-100,0],[300,140,150]]}; }},
      {n:"앞에서 넣기",k:"직접 해보기",t0:4,h:"맨 앞에 넣으면 누가 편할까요?",
       b:`<p>카드 10장을 하나씩 <b>맨 앞에</b> 넣어요. 위는 배열, 아래는 연결 리스트예요. 리스트는 새 칸이 옛 머리를 가리키면 끝이에요.</p>`,
       tr:()=>seq(11,i=>i),
       c:S=>ctl(walk(S,seq(11,i=>i),600,"넣은 카드"))+`<p>배열은 <b>${S.t*(S.t-1)/2}번</b> 밀었고, 리스트는 화살표를 <b>${S.t*2}개</b> 바꿨어요. 1,000장이면 ${num(1000*999/2)}번과 ${num(2000)}개예요.</p>`,
       hud:S=>[["배열이 민 수",S.t*(S.t-1)/2+"번",1],["리스트가 바꾼 화살표",S.t*2+"개",1]],
       scene:S=>{ const t=S.t, fr=part("rowO","fr",0,-100,{w:600,d:60,v:seq(10,()=>null)}), A=seq(t,j=>part("cardO","a"+j,sx(t-1-j),-100,{z:8,text:VA[j],w:44,d:30,h:50,m:j===t-1?"acc":"white"})), N=seq(t,j=>node("l"+j,270-60*j,120+(j%2?-26:26),VA[j],{w:46,d:46,fs:16,m:j===t-1?"acc":"white"})), W=seq(Math.max(0,t-1),j=>({p:[[270-60*(j+1)+20,120+((j+1)%2?-26:26),8],[270-60*j-20,120+(j%2?-26:26),8]],tone:j===t-2?"sun":"solid",arrow:1})); return {B:[fr,...A,...N],L:[above(fr,"배열",{tone:"mute",dy:-50}),{id:"lb",x:-150,y:180,z:0,dy:20,text:"연결 리스트",tone:"mute"},...(t?[above(N[t-1],"머리",{tone:"sun"})]:[])],W,V:[[-300,-130,0],[300,160,0]]}; }},
      {n:"붙어 있는 힘",k:"직접 해보기",h:"실제 컴퓨터에서 배열이 빠른 까닭",legend:"그림을 단순하게 하려고, 방금 가져온 한 줄만 기억한다고 보고 세었어요.",
       b:`<p>컴퓨터는 메모리에서 보통 <b>64바이트 한 줄</b>을 통째로 가져와요. 판의 가로 한 줄이 그 한 줄이에요.</p>`,
       tr:S=>cache(S.way),
       c:S=>{ const T=cache(S.way), c=at(S,T); return ctl(picks("값 32개가 놓인 모습","way",["배열","연결 리스트"],S.way)+GAP+walk(S,T,160,"읽은 값"))+`<p>${S.way?`다음 칸이 딴 줄에 있곤 해서 <b>${T.at(-1).loads}번</b> 가져와요.`:`한 줄에 16개씩 있어서 <b>2번</b>이면 돼요.`}</p>`; },
       r:`가져온 줄은 캐시에 둬요. 메모리까지 가는 건 캐시보다 수십 배 넘게 느려요.`,
       hud:S=>{ const c=at(S,cache(S.way)); return [["읽은 값",c.k+1+" / 32개",0],["메모리에서 가져온 줄",c.loads+"번",1]]; },
       scene:S=>{ const c=at(S,cache(S.way)), A=S.way?LIST:ARR, done=new Set(A.slice(0,c.k+1)), all=new Set(A), cur=c.k>=0?A[c.k]:-1, rows=seq(8,r=>seq(16,k=>{ const s=r*16+k; return s===cur?"*":done.has(s)?"o":all.has(s)?"+":r===c.line?"~":"."; }).join("")), b=part("boardO","mem",0,0,{w:416,d:208,h:22,v:rows}); return {B:[b],L:[under(b,"메모리 (가로 한 줄 = 64바이트)",{dy:150}),...(cur>=0?[{id:"ln",x:-208,y:-104+Math.floor(cur/16)*26+13,z:10,dy:0,text:"가져온 줄 →",tone:"sun"}]:[])],V:[[-330,0,0]]}; }},
      {n:"무엇을 고를까",k:"직접 해보기",h:"자주 하는 일에 맞춰 골라요",legend:"1,000개를 담았을 때의 횟수예요.",
       b:`<p>정답은 하나가 아니에요. <b>가장 자주 하는 일</b>이 무엇인지에 따라 골라요.</p>`,
       c:S=>{ const s=SIT[S.sit]; return ctl(picks("가장 자주 하는 일","sit",SIT.map(x=>x[0]),S.sit))+`<p>${s[3]}</p>`; },
       r:`대부분은 배열로 시작해요. 맨 앞에서 자주 넣고 빼야 하면 다음 레슨의 ‘덱’이나 연결 리스트를 써요.`,
       hud:S=>{ const s=SIT[S.sit]; return [["배열",num(s[1])+(S.sit===3?"줄":"번"),s[1]<=s[2]?1:0],["연결 리스트",num(s[2])+(S.sit===3?"번":"번"),s[2]<s[1]?1:0]]; },
       scene:S=>{ const s=SIT[S.sit], win=S.sit===2||S.sit===3||s[1]<s[2]?0:1, r=part("rowO","arr",-90,-110,{w:320,d:52,v:VA.slice(0,6),ok:win?[]:[0,1,2,3,4,5]}), N=[0,1,2].map(i=>node("l"+i,-230+i*120,110+(i%2?-24:24),VA[i],{w:48,d:48,fs:16,m:win?"green":"white"})), W=[0,1].map(i=>({p:[[-230+i*120+28,110+(i%2?-24:24),8],[-230+(i+1)*120-28,110+((i+1)%2?-24:24),8]],tone:"solid",arrow:1})), u=S.sit===3?["줄 가져오기","줄 가져오기"]:["",""]; return {B:[r,...N],L:[{id:"p_arr",x:-290,y:-110,z:0,dy:-20,text:`배열 ${u[0]} ${num(s[1])}번`.replace("  "," "),tone:win?"mute":"ok"},under(N[1],`연결 리스트 ${u[1]} ${num(s[2])}번`.replace("  "," "),{tone:win?"ok":"mute"})],W}; }}
    ];
    return {id:"array",title:"줄 세운 칸과 이어진 칸",sub:"붙어 있는 칸과 화살표로 이은 칸은 잘하는 일이 서로 달라요.",legend:SIM,key:"배열 array 연결 리스트 linked list 동적 배열 캐시 분할 상환",
      init:()=>({step:0,t:0,i:3,sz:0,p:3,op:0,k:3,pol:1,way:0,sit:0}),
      enter:S=>{ S.t=steps[S.step].t0||0; }, changed:(S,k)=>{ if(k!=="t") S.t=steps[S.step].t0||0; },
      acts:{go:stepper(steps)},
      goals:[["번호로 바로 가는 까닭",0],["끼우면 밀어야 하는 까닭",1],["화살표로 잇는 리스트",2],["두 배로 늘리는 배열",3],["앞에 넣기 견주기",4],["붙어 있으면 빠른 까닭",5],["상황에 맞게 고르기",6]],
      hud:hudOf(steps), steps};
  })();

  /* ───────── 쌓기와 줄 서기 ───────── */
  const STACKQ=(()=>{
    const plate=(id,x,y,v,o={})=>part("plateO",id,x,y,{w:104,d:104,h:160,v,...o}), LET="ABCDEFGHIJKLMNOP";
    const EXB=["([]{})","(()","([)]","{[()()]}"], PAIR={")":"(","]":"[","}":"{"};
    const brk=memo(txt=>{ const tk=[...txt].filter(c=>"()[]{}".includes(c)).slice(0,12), T=[{i:-1,st:[],res:0}], st=[];
      for(let i=0;i<tk.length;i++){ const c=tk[i]; if("([{".includes(c)){ st.push(c); T.push({i,st:[...st],res:0,note:`<b>‘${c}’</b>를 쌓아요.`}); } else if(st.at(-1)===PAIR[c]){ st.pop(); T.push({i,st:[...st],res:0,note:`<b>‘${c}’</b>가 맨 위 ‘${PAIR[c]}’와 짝이라 빼요.`}); } else { T.push({i,st:[...st],res:-1,note:st.length?`<b>‘${c}’</b>가 맨 위 ‘${st.at(-1)}’와 짝이 안 맞아요.`:`<b>‘${c}’</b>의 짝이 될 여는 괄호가 없어요.`}); return {tk,T}; } }
      T.push({i:tk.length,st:[...st],res:st.length?-1:1,note:!tk.length?"괄호가 없어요.":st.length?`닫히지 않은 <b>‘${st.at(-1)}’</b>가 남았어요.`:"모두 짝이 맞았어요."}); return {tk,T}; });
    const WORDS=["오늘은","날씨가","맑아서","공원에","갔어요"];
    const EXPR=[["(3 + 4) × 2","3 4 + 2 ×"],["3 + 4 × 2","3 4 2 × +"],["(8 − 2) × (1 + 4)","8 2 − 1 4 + ×"]];
    const calc=memo(k=>{ const tk=EXPR[k][1].split(" "), T=[{i:-1,st:[],note:"왼쪽부터 한 글자씩 읽어요."}], st=[]; tk.forEach((t,i)=>{ if(/^\d+$/.test(t)){ st.push(+t); T.push({i,st:[...st],note:`수 ${t}는 그냥 쌓아요.`}); } else { const b=st.pop(), a=st.pop(), v=t==="+"?a+b:t==="−"?a-b:a*b; st.push(v); T.push({i,st:[...st],note:`‘${t}’는 위의 둘을 꺼내 ${a} ${t} ${b} = <b>${v}</b>를 쌓아요.`}); } }); return {tk,T}; });
    const SW=randInts(91,14,1,9,false);
    const slide=memo(k=>{ const T=[{i:-1,dq:[],ops:0,mx:null,out:[]}], dq=[], out=[]; let ops=0; SW.forEach((v,i)=>{ while(dq.length&&SW[dq.at(-1)]<=v){ dq.pop(); ops++; } dq.push(i); ops++; if(dq[0]<=i-k){ dq.shift(); ops++; } const mx=i>=k-1?dq[0]:null; if(mx!==null) out.push(SW[mx]); T.push({i,dq:[...dq],ops,mx,out:[...out]}); }); return T; });
    const fresh=()=>({st:["A","B","C"],sx:3,out:[],doc:["오늘은","날씨가"],un:["오늘은","날씨가"],re:[],q:[{id:0,v:1},{id:1,v:2},{id:2,v:3}],qh:0,qm:0,qn:3,qmsg:"",ring:[null,null,null,null,null,1,2,3],rh:5,rn:3,rx:4,rmsg:""});
    const qx=s=>-224+64*s, ringP=i=>[Math.cos(i*Math.PI/4)*150,Math.sin(i*Math.PI/4)*150];
    const steps=[
      {n:"접시 쌓기",k:"직접 해보기",h:"나중에 올린 것이 먼저 나와요",
       b:`<p>접시는 <b>맨 위에만</b> 올리고 맨 위에서만 내려요. 그래서 나중에 올린 것이 먼저 나와요. 이런 그릇을 <b>스택</b>이라고 해요.</p>`,
       c:S=>ctl(act("push",`${LET[S.sx%16]} 올리기 (push)`)+act("pop","맨 위 내리기 (pop)",1))+`<p>${S.st.length>=7?"더 올리면 넘어져요. 내려 보세요.":S.out.length?`꺼낸 순서는 <b>${S.out.join(" → ")}</b>. 넣은 순서와 거꾸로예요.`:"올리고 내리며 꺼내는 순서를 보세요."}</p>`,
       r:`프로그램이 함수를 부를 때도 스택을 써요. 부른 함수가 끝나면 맨 위를 내리고 부른 곳으로 돌아가요.`,
       hud:S=>[["쌓인 접시",S.st.length+"개",0],["맨 위",S.st.at(-1)||"없음",1]],
       scene:S=>{ const p=plate("pl",-130,0,S.st), base=Math.max(0,S.out.length-6), C=S.out.slice(base).map((v,j)=>part("cardO","o"+(base+j),40+j*58,60,{text:v,w:42,d:28,h:48,m:j===Math.min(5,S.out.length-1)?"sun":"white"})); return {B:[p,...C],L:[above(p,S.st.length?`맨 위 ${S.st.at(-1)}`:"비었어요",{tone:"sun"}),...(C.length?[under(C[0],"꺼낸 순서 →",{tone:"mute"})]:[])],V:[[340,60,0]]}; }},
      {n:"괄호 맞추기",k:"직접 해보기",h:"여는 괄호를 쌓고 닫을 때 맞춰요",
       b:`<p>여는 괄호는 쌓고, 닫는 괄호가 오면 <b>맨 위</b>와 짝인지 봐요. 끝났을 때 더미가 비어 있어야 맞는 식이에요.</p>`,
       tr:S=>brk(S.br).T,
       c:S=>{ const {T}=brk(S.br), c=at(S,T); return ctl(picks("예","ex",EXB,S.ex)+editor("직접 적어 보기 (괄호 12개까지)","br",S.br,1)+walk(S,T,500))+`<p>${c.i<0?"재생해 보세요.":c.note}${c.res===1?" <b>맞는 식이에요.</b>":c.res<0?" <b>틀린 식이에요.</b>":""}</p>`; },
       hud:S=>{ const c=at(S,brk(S.br).T); return [["더미 높이",c.st.length+"개",0],["결과",c.res>0?"맞아요":c.res<0?"틀려요":"보는 중",1]]; },
       scene:S=>{ const {tk,T}=brk(S.br), c=at(S,T), n=tk.length, B=tk.map((t,i)=>part("cardO","b"+i,(i-(n-1)/2)*48,-120,{text:t,w:38,d:26,h:50,fs:22,m:i===c.i?(c.res<0?"bad":"sun"):i<c.i?"green":"white",up:i===c.i?1:0})), p=plate("pl",0,110,c.st,{m:c.res<0?"bad":"sun",fs:16}); return {B:[...B,p],L:[above(p,c.res>0?"비었어요. 맞아요!":c.res<0?"짝이 안 맞아요":"여는 괄호 더미",{tone:c.res>0?"ok":c.res<0?"bad":"mute"})],V:[[-300,-120,0],[300,-120,0]]}; }},
      {n:"되돌리기",k:"직접 해보기",h:"되돌리기 단추 뒤에도 스택이 있어요",
       b:`<p>글을 쓸 때마다 한 일을 <b>되돌리기 더미</b>에 쌓아요. 되돌리면 맨 위를 꺼내 <b>다시 하기 더미</b>로 옮겨요.</p>`,
       c:S=>ctl(act("write",S.doc.length<5?`‘${WORDS[S.doc.length]}’ 쓰기`:"다 썼어요")+act("undo","되돌리기",1)+act("redo","다시 하기",1))+`<p>${S.umsg||"되돌리기를 두 번 누른 뒤 새로 써 보세요."}</p>`,
       r:`새로 쓰면 다시 하기 더미를 비워요. 갈림길이 생기면 어느 쪽으로 다시 할지 알 수 없거든요.`,
       hud:S=>[["되돌리기 더미",S.un.length+"개",1],["다시 하기 더미",S.re.length+"개",1]],
       scene:S=>{ const W=S.doc.map((w,j)=>part("cardO","w"+j+w,-240+j*120,-130,{text:w,w:96,d:30,h:46,fs:16,m:j===S.doc.length-1?"sun":"white"})), a=plate("un",-150,110,S.un,{w:96,d:96,h:140,fs:12,m:"acc"}), b=plate("re",150,110,S.re,{w:96,d:96,h:140,fs:12,m:"green"}); return {B:[...W,a,b],L:[under(a,"되돌리기 더미"),under(b,"다시 하기 더미")],V:[[-300,-130,0],[300,-130,0]]}; }},
      {n:"줄 서기",k:"직접 해보기",h:"먼저 온 사람이 먼저 나가요",
       b:`<p>줄은 뒤로 들어와 <b>앞에서</b> 나가요. 이런 그릇이 <b>큐</b>예요. 배열로 만들 때 앞에서 뺄 방법이 둘이에요.</p>`,
       c:S=>ctl(picks("앞에서 빼면","qw",["모두 한 칸씩 당기기","앞 번호만 옮기기"],S.qw)+act("enq","뒤에 넣기")+act("deq","앞에서 빼기",1))+`<p>${S.qmsg||(S.qw?"아무도 움직이지 않아요. 앞 번호만 한 칸 옮겨요.":`뺄 때마다 남은 사람이 모두 한 칸씩 움직여요.`)}</p>`,
       hud:S=>[["줄 선 수",S.q.length+"명",0],["옮긴 횟수",S.qm+"번",1]],
       scene:S=>{ const f=part("rowO","fr",0,0,{w:512,d:60,v:seq(8,()=>null),no:1}), cl=part("person","clerk",-330,0,{m:"sun"}), C=S.q.map((o,k)=>part("cardO","q"+o.id,qx((S.qw?S.qh:0)+k),0,{z:8,text:o.v,w:44,d:30,h:50,m:k===0?"sun":"white"})), L=[under(cl,"나가는 곳",{tone:"mute"})]; if(C.length){ L.push(above(C[0],"앞",{tone:"sun"})); if(C.length>1) L.push(above(C.at(-1),"뒤",{tone:"mute"})); } return {B:[f,cl,...C],L,W:[{p:[[-264,0,2],[-310,0,2]],tone:"sun",arrow:1}]}; }},
      {n:"동그란 줄",k:"직접 해보기",h:"끝에 닿으면 처음으로 돌아가요",
       b:`<p>칸 8개를 <b>동그랗게</b> 이어 붙였다고 생각해요. 뒤가 7번 칸을 넘으면 0번으로 돌아가니 앞에 빈 칸을 다시 써요.</p>`,
       c:S=>ctl(act("renq","뒤에 넣기")+act("rdeq","앞에서 빼기",1))+`<p>${S.rmsg||`다음에 넣을 자리 = (앞 ${S.rh} + 개수 ${S.rn}) ÷ 8의 나머지 = <b>${(S.rh+S.rn)%8}번</b>`}</p>`,
       r:`이런 줄을 원형 버퍼라고 해요. 키보드로 친 글자나 스피커로 보낼 소리처럼 끝없이 흐르는 데이터를 담아요.`,
       hud:S=>[["앞 번호",S.rh+"번",0],["들어 있는 수",S.rn+" / 8개",1]],
       scene:S=>{ const tail=(S.rh+S.rn)%8, B=seq(8,i=>{ const [x,y]=ringP(i), v=S.ring[i]; return part("nodeO","r"+i,x,y,{w:62,d:62,h:v===null?6:20,text:v===null?"":v,fs:20,m:v===null?"steel":i===S.rh?"sun":"white",ring:i===S.rh&&S.rn?1:0}); }), L=[]; if(S.rn) L.push(above(B[S.rh],`앞 ${S.rh}번`,{tone:"sun"})); if(S.rn<8) L.push((tail===S.rh?under:above)(B[tail],`다음 자리 ${tail}번`,{tone:"ok"})); return {B,L,V:[[-230,-230,0],[230,230,0]]}; }},
      {n:"계산기",k:"직접 해보기",h:"괄호 없이 계산하는 순서",
       b:`<p>기호를 수 <b>뒤에</b> 쓰면 괄호가 필요 없어요. 수는 쌓고, 기호가 오면 위의 둘로 계산해요.</p>`,
       tr:S=>calc(S.ex2).T,
       c:S=>{ const {T}=calc(S.ex2), c=at(S,T); return ctl(picks("식","ex2",EXPR.map(e=>e[0]),S.ex2)+walk(S,T,700))+`<p>${c.note}</p>`; },
       r:`식을 이렇게 바꾸는 일은 ‘코드가 실행되기까지’ 앱에서 다뤄요.`,
       hud:S=>{ const {tk,T}=calc(S.ex2), c=at(S,T); return [["읽은 글자",c.i+1+" / "+tk.length,0],["더미",c.st.join(", ")||"비었어요",1]]; },
       scene:S=>{ const {tk,T}=calc(S.ex2), c=at(S,T), n=tk.length, B=tk.map((t,i)=>part("cardO","e"+i,(i-(n-1)/2)*56,-120,{text:t,w:46,d:28,h:52,fs:20,m:i===c.i?"sun":i<c.i?"steel":/\d/.test(t)?"white":"acc",up:i===c.i?1:0})), p=plate("pl",0,110,c.st,{fs:16}), end=c.i===n-1; return {B:[...B,p],L:[above(p,end?`답 ${c.st[0]}`:"수 더미",{tone:end?"ok":"mute"})],V:[[-300,-120,0],[300,-120,0]]}; }},
      {n:"덱과 창문",k:"직접 해보기",t0:6,h:"양쪽으로 넣고 빼는 줄",
       b:`<p><b>덱</b>은 앞뒤 양쪽에서 넣고 빼는 줄이에요. 움직이는 창문 속 <b>최댓값</b>을 빨리 구해요.</p>`,
       tr:S=>slide(S.w),
       c:S=>{ const T=slide(S.w), c=at(S,T), naive=(SW.length-S.w+1)*(S.w-1); return ctl(pickN("창문 크기","w",[3,4,5],S.w,"칸")+walk(S,T,650))+`<p>새 값보다 작은 뒤쪽 값을 버려서 <b>앞이 늘 최댓값</b>이에요. 덱 ${c.ops}번, 다 견주면 ${naive}번.</p>`; },
       r:`값마다 많아야 한 번 들어가고 한 번 나와요. 창문이 커져도 일이 늘지 않아요.`,
       hud:S=>{ const c=at(S,slide(S.w)); return [["지금 최댓값",c.mx===null?"–":SW[c.mx],1],["덱이 한 일",c.ops+"번",0]]; },
       scene:S=>{ const c=at(S,slide(S.w)), r=part("rowO","sw",0,-90,{w:560,d:52,v:SW,no:1,on:c.i<0?[]:seq(Math.min(S.w,c.i+1),j=>c.i-j),ok:c.mx===null?[]:[c.mx]}), D=c.dq.map((ix,j)=>part("cardO","d"+ix,-150+j*64,110,{text:SW[ix],sub:ix+"번",w:46,d:30,h:52,m:j===0?"green":"white"})); return {B:[r,...D],L:D.length?[above(D[0],"덱의 앞 = 최댓값",{tone:"ok"})]:[],V:[[-300,-90,0],[300,140,0]]}; }}
    ];
    return {id:"stackqueue",title:"쌓기와 줄 서기",sub:"넣는 곳과 빼는 곳만 정해도 쓸모 있는 그릇이 돼요.",legend:SIM,key:"스택 stack 큐 queue push pop 덱 deque 원형 버퍼 후위 표기",
      init:()=>({step:0,t:0,br:EXB[2],ex:2,qw:0,ex2:0,w:3,...fresh()}),
      enter:S=>{ S.t=steps[S.step].t0||0; Object.assign(S,fresh()); }, changed:(S,k)=>{ if(k==="ex") S.br=EXB[S.ex]; if(k==="br"){ S.ex=EXB.indexOf(S.br); } if(k==="ex"||k==="br") S.t=99; else if(k==="qw") Object.assign(S,{q:[],qh:0,qm:0,qmsg:""}); else if(k!=="t") S.t=steps[S.step].t0||0; },
      acts:{go:stepper(steps),
        push:S=>{ if(S.st.length<7){ S.st.push(LET[S.sx%16]); S.sx++; } },
        pop:S=>{ if(S.st.length) S.out.push(S.st.pop()); },
        write:S=>{ if(S.doc.length>=5){ S.umsg="다 썼어요. 되돌려 보세요."; return; } const w=WORDS[S.doc.length], had=S.re.length; S.doc.push(w); S.un.push(w); S.re=[]; S.umsg=had?"새로 썼어요. 다시 하기 더미는 <b>비웠어요.</b>":`‘${w}’를 쓰고 되돌리기 더미에 쌓았어요.`; },
        undo:S=>{ if(!S.un.length){ S.umsg="되돌릴 게 없어요."; return; } const w=S.un.pop(); S.doc.pop(); S.re.push(w); S.umsg=`‘${w}’를 지우고 다시 하기 더미로 옮겼어요.`; },
        redo:S=>{ if(!S.re.length){ S.umsg="다시 할 게 없어요."; return; } const w=S.re.pop(); S.doc.push(w); S.un.push(w); S.umsg=`‘${w}’를 다시 썼어요.`; },
        enq:S=>{ const end=(S.qw?S.qh:0)+S.q.length; if(end>=8){ S.qmsg=S.qw&&S.qh?`뒤가 꽉 찼어요. 앞에 빈 칸이 <b>${S.qh}개</b>나 있는데도요!`:"줄이 꽉 찼어요."; return; } S.qn++; S.q.push({id:S.qn,v:S.qn}); S.qmsg=""; },
        deq:S=>{ if(!S.q.length){ S.qmsg="줄이 비었어요."; return; } S.q.shift(); if(S.qw){ S.qh++; S.qmsg="앞 번호만 옮겼어요. 아무도 움직이지 않았어요."; } else { S.qm+=S.q.length; S.qmsg=`남은 <b>${S.q.length}명</b>이 한 칸씩 당겼어요.`; } },
        renq:S=>{ if(S.rn>=8){ S.rmsg="꽉 찼어요. 앞에서 먼저 빼야 해요."; return; } const k=(S.rh+S.rn)%8; S.ring[k]=S.rx++; S.rn++; S.rmsg=`${k}번 칸에 넣었어요.${k<S.rh?" 끝을 넘어 <b>처음으로</b> 돌아왔어요.":""}`; },
        rdeq:S=>{ if(!S.rn){ S.rmsg="비었어요."; return; } S.ring[S.rh]=null; S.rh=(S.rh+1)%8; S.rn--; S.rmsg=`앞 번호가 ${S.rh}번이 됐어요. 아무것도 옮기지 않았어요.`; }},
      goals:[["나중에 넣은 것 먼저",0],["괄호 짝 맞추기",1],["되돌리기와 다시 하기",2],["먼저 온 것 먼저",3],["동그랗게 다시 쓰기",4],["스택으로 계산하기",5],["덱과 움직이는 창문",6]],
      hud:hudOf(steps), steps};
  })();

  /* ───────── 이름으로 바로 찾기 ───────── */
  const HASHMAP=(()=>{
    const PICK=["사과","포도","바나나","알고리즘"], bin=(id,x,y,v,o={})=>part("binO",id,x,y,{w:58,d:58,h:92,v,cap:3,...o});
    const F2=["사과","포도","수박","참외","자두","망고","키위","레몬","귤","대추","딸기","배"];
    const chain=memo(()=>{ const B=seq(8,()=>[]), T=[{B:B.map(b=>[...b]),k:-1,hit:0,col:0}]; let col=0; F2.forEach((f,k)=>{ const b=hash(f)%8, hit=B[b].length>0; if(hit) col++; B[b].push(f); T.push({B:B.map(x=>[...x]),k,b,hit,col}); }); return T; });
    const F3=["사과","포도","딸기","키위","체리","귤","수박","레몬"];
    const probe=memo(()=>{ const M=12, tb=Array(M).fill(null), T=[{tb:[...tb],k:-1,at:-1,n:0,all:0}]; let all=0; F3.forEach((f,k)=>{ let s=hash(f)%M, n=0; const home=s; for(;;){ n++; all++; const busy=tb[s]!==null; T.push({tb:[...tb],k,at:s,home,n,all,busy}); if(!busy) break; s=(s+1)%M; } tb[s]=f; T.push({tb:[...tb],k,at:s,home,n,all,put:1}); }); return T; });
    // 얼마나 차면: 칸 1,024개에 무작위 해시 값을 넣고 찾을 때 살펴본 횟수를 세요
    const AL=[.1,.2,.3,.4,.5,.6,.7,.8,.9];
    const load=memo((way,ai)=>{ const M=1024, n=Math.round(AL[ai]*M); let ok=0, no=0; for(let trial=0;trial<4;trial++){ const r=rng(300+trial*17+ai);
      if(!way){ const tb=new Int8Array(M); let s1=0; for(let i=0;i<n;i++){ let s=Math.floor(r()*M), k=1; while(tb[s]){ s=(s+1)%M; k++; } tb[s]=1; s1+=k; } let s2=0; for(let s=0;s<M;s++){ let k=1, j=s; while(tb[j]){ j=(j+1)%M; k++; } s2+=k; } ok+=s1/n; no+=s2/M; }
      else { const c=new Int32Array(M); let s1=0; for(let i=0;i<n;i++){ const b=Math.floor(r()*M); c[b]++; s1+=c[b]; } let s2=0; for(let b=0;b<M;b++) s2+=c[b]+1; ok+=s1/n; no+=s2/M; } }
      return {ok:ok/4,no:no/4}; });
    const F5=["사과","포도","참외","자두","키위","레몬","귤","배","감"];
    const regrow=memo(()=>{ let m=4, moved=0; const items=[], T=[]; const lay=()=>{ const h={}; return items.map(f=>{ const b=hash(f)%m; h[b]=(h[b]||0)+1; return {f,b,lv:h[b]-1}; }); }; T.push({m,it:lay(),moved,note:"칸 4개로 시작해요."});
      F5.forEach(f=>{ items.push(f); T.push({m,it:lay(),moved,cur:f,note:`‘${f}’를 ${hash(f)%m}번 칸에 넣었어요.`}); if(items.length/m>.75){ m*=2; moved+=items.length; T.push({m,it:lay(),moved,grew:1,note:`75%를 넘어서 칸을 <b>${m}개</b>로 늘리고 ${items.length}개를 다시 넣었어요.`}); } }); return T; });
    const NM=["김민준","김서연","김도윤","김하준","김서윤","김지민","김수아","이서준","이하은","이지호","이지우","박도현","이민서","박주원","이채원","최우진"];
    const HF=[["글자 수",s=>s.length%8],["첫 글자 번호",s=>s.codePointAt(0)%8],["잘 섞기",s=>hash(s)%8]];
    const spread=memo(k=>{ const c=Array(8).fill(0); NM.forEach(n=>c[HF[k][1](n)]++); return c; });
    const KS=seq(14,i=>5+i*5), bday=k=>{ let p=1; for(let i=0;i<k;i++) p*=(365-i)/365; return 1-p; }, bsim=memo(k=>{ const r=rng(500+k); let hit=0; for(let t=0;t<2000;t++){ const seen=new Set(); let dup=0; for(let i=0;i<k;i++){ const d=Math.floor(r()*365); if(seen.has(d)){ dup=1; break; } seen.add(d); } hit+=dup; } return hit/2000; });
    const F8=["감","귤","딸기","레몬","망고","배","사과","수박"];
    const order=m=>{ const B=seq(m,()=>[]); F8.forEach(f=>B[hash(f)%m].push(f)); return {B,out:B.flat()}; };
    const cellX=(m,b,cw=36)=>-(m*cw)/2+cw*b+cw/2;
    const stack=(it,m,y,cw,o={})=>it.map(({f,b,lv})=>part("cardO",(o.pre||"h")+f,cellX(m,b,cw),y,{z:6+lv*26,text:f,w:Math.min(40,cw-6),d:26,h:24,fs:12,m:o.cur===f?"sun":"white"}));
    const steps=[
      {n:"글자를 번호로",k:"직접 해보기",h:"이름을 칸 번호로 바꿔요",
       b:`<p>글자도 컴퓨터 안에서는 번호예요. 그 번호들을 <b>잘 섞어</b> 큰 수 하나를 만들고, 칸 수로 나눈 나머지를 칸 번호로 써요. 이게 <b>해시</b>예요.</p>`,
       c:S=>{ const s=[...(S.nm||"")].slice(0,8).join(""), h=s?hash(s):0, cs=[...s].map(c=>num(c.codePointAt(0))); return ctl(picks("이름","pk",PICK,S.pk)+editor("직접 적어 보기","nm",S.nm,1))+(s?`<p>글자 번호 ${cs.slice(0,3).join(" · ")}${cs.length>3?" …":""}<br>섞은 수 ${num(h)}<br>÷ 8의 나머지 = <b>${h%8}번 칸</b></p>`:"<p>이름을 적어 보세요.</p>"); },
       r:`같은 글자는 언제나 같은 칸으로 가요. 그래서 찾을 때도 다시 계산해서 그 칸만 열어 보면 돼요.`,
       hud:S=>{ const s=[...(S.nm||"")].slice(0,8).join(""); return [["이름",s||"–",0],["칸 번호",s?hash(s)%8+"번":"–",1]]; },
       scene:S=>{ const s=[...(S.nm||"")].slice(0,8).join(""), b=s?hash(s)%8:-1, nc=part("cardO","nm",-300,-150,{text:s||"?",w:Math.max(56,Math.min(120,s.length*20+24)),d:30,h:52,fs:16,m:"sun"}), ch=part("chip","mix",-110,-150,{w:80,d:80,icon:"hash",c:"#5a4310"}), B=seq(8,i=>bin("b"+i,-252+i*72,70,i===b&&s.length<=3?[s]:[],{no:i,m:"sun",hot:0,cap:2,h:64})), bx=b<0?0:-252+b*72; return {B:[nc,ch,...B],L:[above(ch,"섞기"),...(b>=0?[above(B[b],`${b}번 칸`,{tone:"sun",dy:-30})]:[])],W:[{...link(nc,ch),arrow:1},...(b>=0?[{p:[[-62,-150,2],[bx,-150,2],[bx,32,2]],tone:"sun",arrow:1}]:[])],V:[[-340,-150,0]]}; }},
      {n:"겹치면 줄줄이",k:"직접 해보기",t0:6,h:"같은 칸에 오면 줄줄이 달아요",
       b:`<p>칸은 8개인데 과일이 12개라 <b>같은 칸</b>에 오는 일이 생겨요. 그러면 그 칸에 줄줄이 달아 둬요.</p>`,
       tr:()=>chain(),
       c:S=>{ const T=chain(), c=at(S,T), mx=Math.max(...c.B.map(b=>b.length)); return ctl(walk(S,T,600,"넣은 과일"))+`<p>${c.k<0?"재생해 보세요.":c.hit?`‘${F2[c.k]}’도 ${c.b}번 칸이에요. <b>겹쳤어요!</b> 뒤에 달아요.`:`‘${F2[c.k]}’는 ${c.b}번 칸이에요.`} 가장 긴 칸도 ${mx}개라 찾을 때 그 칸만 보면 돼요.</p>`; },
       r:`이 방법을 체이닝이라고 해요. 칸이 넉넉하면 한 칸에 몇 개 안 들어가서 거의 한 번에 찾아요.`,
       hud:S=>{ const c=at(S,chain()); return [["넣은 과일",c.k+1+"개",0],["겹친 횟수",c.col+"번",1]]; },
       scene:S=>{ const c=at(S,chain()), B=c.B.map((v,i)=>bin("b"+i,-252+i*72,0,v,{no:i,hot:i===c.b?v.length-1:-1,m:"white",h:100})); return {B,L:c.k>=0?[above(B[c.b],c.hit?"겹쳤어요!":F2[c.k],{tone:c.hit?"bad":"sun",dy:-30})]:[]}; }},
      {n:"옆 칸으로",k:"직접 해보기",t0:9,h:"자리가 차 있으면 옆 칸을 봐요",
       b:`<p>칸에 하나씩만 넣는 방법도 있어요. 자리가 차 있으면 <b>바로 옆 칸</b>, 또 차 있으면 그 옆으로 가요. 찾을 때도 똑같이 따라가요.</p>`,
       tr:()=>probe(),
       c:S=>{ const T=probe(), c=at(S,T); return ctl(walk(S,T,500))+`<p>${c.k<0?"재생해 보세요.":c.put?`‘${F3[c.k]}’를 ${c.at}번 칸에 넣었어요. 칸을 ${c.n}번 봤어요.`:c.busy?`${c.at}번 칸은 차 있어요. 옆으로 가요.`:`${c.at}번 칸이 비었어요.`} ${c.all>8?"차 있는 칸이 뭉칠수록 더 멀리 가요.":""}</p>`; },
       r:`이 방법을 열린 주소법이라고 해요. 칸을 이어서 보니 메모리를 붙여 읽어 빠르지만, 많이 차면 금방 느려져요.`,
       hud:S=>{ const c=at(S,probe()); return [["이번에 본 칸",c.k<0?"–":c.n+"칸",1],["모두 본 칸",c.all+"칸",0]]; },
       scene:S=>{ const c=at(S,probe()), r=part("rowO","tb",0,40,{w:576,d:56,v:c.tb,no:1,fs:13,on:c.at>=0&&!c.put?[c.at]:[],bad:c.busy?[c.at]:[],ok:c.put?[c.at]:[]}), x=s=>-288+48*s+24, cd=c.k>=0&&!c.put?[part("cardO","in",x(c.at),-90,{text:F3[c.k],w:44,d:28,h:50,fs:14,m:"sun"})]:[]; return {B:[r,...cd],L:cd.length?[above(cd[0],`${c.home}번 칸부터`,{tone:"mute"})]:[],V:[[-300,-120,0],[300,-120,0]]}; }},
      {n:"얼마나 차면",k:"직접 해보기",h:"꽉 찰수록 찾기가 느려져요",legend:"칸 1,024개에 무작위 해시 값을 넣고 4번 실제로 세어 평균했어요.",
       b:`<p>칸이 얼마나 찼는지를 <b>적재율</b>이라고 해요. 표에 <b>없는</b> 것을 찾을 때 살펴본 횟수를 세었어요.</p>`,
       c:S=>{ const a=load(S.lw,S.ai); return ctl(picks("겹치면","lw",["옆 칸으로","줄줄이 달기"],S.lw)+range("적재율","ai",S.ai,0,8,1,Math.round(AL[S.ai]*100)+"%","10%","90%"))+`<p>있는 것은 평균 <b>${a.ok.toFixed(1)}번</b>, 없는 것은 <b>${a.no.toFixed(1)}번</b> 만에 알아요. ${!S.lw&&S.ai>=7?"옆 칸 방식은 90% 가까이 차면 확 느려져요.":"그래서 보통 75%쯤 차면 칸을 늘려요."}</p>`; },
       r:`자바의 HashMap은 75%를 넘으면 칸을 두 배로 늘려요. 메모리를 조금 더 써서 빠르기를 지켜요.`,
       hud:S=>{ const a=load(S.lw,S.ai); return [["적재율",Math.round(AL[S.ai]*100)+"%",0],["없는 것 찾기",a.no.toFixed(1)+"번",1]]; },
       scene:S=>{ const mx=load(0,8).no, B=chart(AL.map((_,i)=>load(S.lw,i).no),{sp:62,w:46,d:60,unit:180/mx,id:"lf",lag:30,tone:i=>i===S.ai?"sun":i>=7&&!S.lw?"bad":"acc"}); return {B,L:[above(B[S.ai],`${Math.round(AL[S.ai]*100)}% → ${load(S.lw,S.ai).no.toFixed(1)}번`,{tone:"sun"})],V:[[0,0,190]]}; }},
      {n:"다시 늘리기",k:"직접 해보기",t0:5,h:"칸을 늘리면 모두 이사해요",
       b:`<p>75%를 넘으면 칸을 <b>두 배</b>로 늘려요. 칸 수가 바뀌면 나머지도 바뀌어서, 들어 있던 것을 모두 <b>다시 계산해</b> 옮겨요.</p>`,
       tr:()=>regrow(),
       c:S=>{ const T=regrow(), c=at(S,T); return ctl(walk(S,T,800))+`<p>${c.note} 넣은 ${c.it.length}개에 옮긴 수 합은 ${c.moved}번이에요.</p>`; },
       r:`가끔 한꺼번에 옮기지만 늘 두 배로 늘려서, 하나 넣는 데 드는 일은 평균으로 보면 작아요. 늘어나는 배열과 같은 이치예요.`,
       hud:S=>{ const c=at(S,regrow()); return [["칸 수",c.m+"개",0],["적재율",Math.round(c.it.length/c.m*100)+"%",1],["옮긴 수 합",c.moved+"번",0]]; },
       scene:S=>{ const c=at(S,regrow()), r=part("rowO","tb",0,60,{w:c.m*36,d:40,v:seq(c.m,()=>null),no:1}), B=stack(c.it,c.m,60,36,{cur:c.cur}); return {B:[r,...B],L:[above(r,c.grew?`칸 ${c.m}개로 이사!`:`칸 ${c.m}개`,{tone:c.grew?"sun":"mute",dy:-120})],V:[[-300,60,0],[300,60,0],[0,60,120]]}; }},
      {n:"나쁜 해시",k:"직접 해보기",h:"섞기가 엉성하면 한 칸에 몰려요",
       b:`<p>이름 16개를 칸 8개에 넣어요. 칸 번호를 만드는 방법에 따라 <b>몰리는 정도</b>가 달라요. 몰린 칸은 찾을 때 줄줄이 봐야 해요.</p>`,
       c:S=>{ const c=spread(S.hf), mx=Math.max(...c), avg=c.reduce((a,v)=>a+v*(v+1)/2,0)/16; return ctl(picks("칸 번호 만드는 법","hf",HF.map(h=>h[0]),S.hf))+`<p>${["이름이 모두 세 글자라 <b>한 칸</b>에 다 몰려요.","성이 같으면 같은 칸이에요. 김씨가 한 칸에 몰렸어요.","모든 글자를 섞어서 골고루 퍼졌어요."][S.hf]} 하나 찾는 데 평균 ${avg.toFixed(1)}번 봐요.</p>`; },
       r:`일부러 한 칸에 몰리는 이름만 보내 서버를 느리게 하는 공격도 있어요. 그래서 실행할 때마다 섞는 방법을 바꾸는 언어도 있어요.`,
       hud:S=>{ const c=spread(S.hf); return [["가장 붐비는 칸",Math.max(...c)+"명",1],["빈 칸",c.filter(v=>!v).length+"개",0]]; },
       scene:S=>{ const c=spread(S.hf), B=c.map((v,i)=>bin("b"+i,-252+i*72,0,seq(v,()=>""),{no:i,cap:Math.max(4,v),h:120,m:v>=4?"bad":"acc"})); return {B,L:B.map((b,i)=>(i%2?under:above)(b,c[i]+"명",{tone:c[i]>=4?"bad":"mute",...(i%2?{}:{dy:-28})}))}; }},
      {n:"생일 문제",k:"직접 해보기",h:"생각보다 훨씬 빨리 겹쳐요",
       b:`<p>365일에 사람들의 생일을 넣어요. 칸 365개에 해시를 넣는 것과 같아요. 몇 명이면 <b>생일이 같은 둘</b>이 있을까요?</p>`,
       c:S=>{ const k=KS[S.bk]; return ctl(range("사람 수","bk",S.bk,0,13,1,k+"명","5명","70명"))+`<p>계산하면 <b>${pct(bday(k))}</b>, 2,000번 모의 실험하면 ${pct(bsim(k))}예요. ${k>=25?"23명만 넘어도 절반을 넘어요.":"아직은 드물어요. 늘려 보세요."}</p>`; },
       r:`칸이 아무리 많아도 겹침은 칸 수의 제곱근쯤에서 흔해져요. 암호에서 해시가 겹치는 짝을 찾는 공격도 이 원리예요(‘수와 암호’ 앱).`,
       hud:S=>[["사람",KS[S.bk]+"명",0],["같은 생일이 있을 확률",pct(bday(KS[S.bk])),1]],
       scene:S=>{ const k=KS[S.bk], cr=part("crowd","cr",-290,-210,{w:150,d:110,n:Math.min(24,k)}), B=chart(KS.map(bday),{x:-260,y:70,sp:40,w:30,d:50,unit:180,id:"bd",lag:20,tone:i=>i===S.bk?"sun":bday(KS[i])>=.5?"bad":"acc"}); return {B:[cr,...B],L:[above(cr,k>24?`${k}명 (24명만 그렸어요)`:`${k}명`,{tone:"mute"}),above(B[S.bk],`${k}명 → ${pct(bday(k))}`,{tone:"sun"})],V:[[300,70,190]]}; }},
      {n:"순서가 없어요",k:"직접 해보기",h:"꺼내면 넣은 순서가 사라져요",
       b:`<p>가나다순으로 과일 8개를 넣고, 0번 칸부터 차례로 꺼내요. 칸은 해시로 정해지니 <b>순서가 뒤죽박죽</b>이에요.</p>`,
       c:S=>{ const o=order(S.om?16:8); return ctl(picks("칸 수","om",["8개","16개"],S.om))+`<p>꺼낸 순서: <b>${o.out.join(", ")}</b>. ${S.om?"칸 수만 바꿨는데 순서가 또 바뀌었어요.":"칸 수를 바꿔 보세요."}</p>`; },
       r:`파이썬 dict는 넣은 순서를 따로 적어 둬서 그 순서대로 꺼내요. 크기순이 필요하면 3장의 나무를 써요.`,
       hud:S=>{ const o=order(S.om?16:8); return [["칸 수",(S.om?16:8)+"개",0],["제자리인 과일",o.out.filter((f,i)=>f===F8[i]).length+"개",1]]; },
       scene:S=>{ const m=S.om?16:8, cw=m===8?64:36, o=order(m), it=o.B.flatMap((b,i)=>b.map((f,lv)=>({f,b:i,lv}))), r=part("rowO","tb",0,-80,{w:m*cw,d:40,v:seq(m,()=>null),no:1}), B=stack(it,m,-80,cw), O=o.out.map((f,j)=>part("cardO","o"+f,-245+j*70,130,{text:f,w:50,d:28,h:44,fs:15,m:f===F8[j]?"green":"white",delay:j*40})); return {B:[r,...B,...O],L:[above(r,"칸",{tone:"mute",dy:-90}),under(O[0],"꺼낸 순서 →",{tone:"mute"})],V:[[-300,-80,0],[300,-80,0]]}; }}
    ];
    return {id:"hashmap",title:"이름으로 바로 찾기",sub:"이름을 칸 번호로 바꾸면, 몇 개가 있든 거의 한 번에 찾아요.",legend:SIM,key:"해시 hash 해시 표 hash table 충돌 체이닝 적재율 생일 문제 딕셔너리",
      init:()=>({step:0,t:0,pk:0,nm:PICK[0],lw:0,ai:6,hf:0,bk:3,om:0}),
      enter:S=>{ S.t=steps[S.step].t0||0; }, changed:(S,k)=>{ if(k==="pk") S.nm=PICK[S.pk]; if(k==="nm") S.pk=PICK.indexOf(S.nm); if(k!=="t") S.t=steps[S.step].t0||0; },
      acts:{go:stepper(steps)},
      goals:[["글자를 칸 번호로",0],["겹치면 줄줄이",1],["옆 칸으로 가기",2],["적재율과 빠르기",3],["두 배로 다시 늘리기",4],["좋은 해시와 나쁜 해시",5],["생각보다 잦은 겹침",6],["순서가 없는 까닭",7]],
      hud:hudOf(steps), steps};
  })();
  return [BIGO,ARRAY,STACKQ,HASHMAP];
})();

{ // ───── 빠르게 찾는 법: 같은 수가 여럿일 때, 답을 반씩 좁히기
  const D=[3,7,7,7,11,14,14,18,22,22,22,22,27,31,36], ROW=[[-330,145,0],[328,145,0]], jo=(n,a,b)=>"2459".includes(String(n).at(-1))?b:a;
  const tr=memo((x,first)=>{ const T=[{lo:0,hi:D.length-1,m:-1,n:0}]; let lo=0, hi=D.length-1, n=0, got=-1; while(lo<=hi){ const m=lo+hi>>1; n++; if(D[m]===x){ got=m; T.push({lo,hi,m,n,eq:1}); if(!first) break; hi=m-1; } else if(D[m]<x){ T.push({lo,hi,m,n}); lo=m+1; } else { T.push({lo,hi,m,n}); hi=m-1; } } T.push({lo:got,hi:got,m:-1,n,got,end:1}); return T; });
  const root=memo(N=>{ let lo=0, hi=10; const T=[{lo,hi,m:-1,n:0}]; for(let n=1;n<=12;n++){ const m=(lo+hi)/2; T.push({lo,hi,m,n,big:m*m>N}); if(m*m>N) hi=m; else lo=m; } T.push({lo,hi,m:-1,n:12,end:1}); return T; });
  const T=S=>S.step===6?tr(S.dq,S.dw):root(S.sq), cur=S=>{ const a=T(S); return a[Math.min(S.u,a.length-1)]; };
  const walk2=(S,ms)=>{ const n=T(S).length-1, u=Math.min(S.u,n); return range("걸음","u",u,0,n,1,`${u} / ${n}`,"처음","끝")+playBtn("sgo","재생",ms); };
  const L=KEEP["search"], e0=L.enter, c0=L.changed; L.enter=S=>{ e0?.(S); S.u=0; }; L.changed=(S,k)=>{ c0?.(S,k); if("dq dw sq".split(" ").includes(k)) S.u=0; };
  more(L,{init:{u:0,dq:22,dw:1,sq:2},
    acts:{sgo:S=>{ const n=T(S).length-1; if(S.u>=n) S.u=0; else S.u++; if(S.u>=n){ S.u=n; return false; } }},
    goals:[["같은 수 중 맨 앞 찾기",0],["답을 반씩 좁히기",1]],
    steps:[
      {n:"맨 앞 찾기",k:"직접 해보기",h:"같은 수가 여럿이면요?",
       b:`<p>같은 수가 여럿이면 이진 탐색은 <b>아무거나</b> 찾아요. 맨 앞이 필요하면 찾아도 <b>왼쪽을 계속</b> 좁혀요.</p>`,
       c:S=>{ const c=cur(S), cnt=D.filter(v=>v===S.dq).length, a=D.indexOf(S.dq); return ctl(picks("22를 찾을 때","dw",["찾으면 멈춤","맨 앞까지 좁히기"],S.dw)+walk2(S,800))+`<p>${c.end?(S.dw?`맨 앞은 <b>${c.got}번 자리</b>, 모두 ${cnt}장이에요.`:`<b>${c.got}번 자리</b>에서 찾았어요. ${c.got===a?"운 좋게 맨 앞이에요.":`맨 앞은 ${a}번이에요.`}`):c.m>=0?`가운데 ${D[c.m]}. ${D[c.m]===S.dq?(S.dw?"같아도 왼쪽을 더 봐요.":"찾았어요!"):D[c.m]<S.dq?"왼쪽을 버려요.":"오른쪽을 버려요."}`:"재생해 보세요."}</p>`; },
       r:`맨 앞과 맨 뒤를 찾으면 몇 장인지도 바로 세요.`,
       hud:S=>{ const c=cur(S); return [["찾는 수",S.dq,0],["확인한 횟수",c.n+"번",1],["찾은 자리",c.end?c.got+"번":"찾는 중",0]]; },
       scene:S=>{ const c=cur(S); return {B:D.map((v,i)=>({id:"q"+i,x:-352+i*47,y:-27,z:0,w:44,d:54,h:i===c.m?22:c.end&&i===c.got?22:20,top:String(v),ts:20,tone:i===c.m?(D[i]===S.dq?"acc":"sun"):c.end&&i===c.got?"acc":!c.end&&(i<c.lo||i>c.hi)?"ghost":v===S.dq?"":"",delay:i*20})),L:c.m>=0?[{id:"m",x:-352+c.m*47+22,y:120,z:0,dy:0,text:`가운데 ${D[c.m]}`,tone:D[c.m]===S.dq?"sun":""}]:c.end?[{id:"m",x:-352+c.got*47+22,y:120,z:0,dy:0,text:`${c.got}번 자리`,tone:"sun"}]:[],V:ROW}; }},
      {n:"답을 반씩",k:"직접 해보기",h:"카드가 없어도 반씩 버릴 수 있어요",
       b:`<p>반씩 버리기는 카드 밖에서도 통해요. <b>√N</b>을 구할 때 가운데 값을 제곱해 N보다 크면 위쪽 반을 버려요.</p>`,
       c:S=>{ const c=cur(S), w=c.hi-c.lo; return ctl(range("N","sq",S.sq,2,99,1,S.sq,"2","99")+walk2(S,600))+`<p>${c.m>=0?`${c.m.toFixed(3)}² = ${(c.m*c.m).toFixed(2)}, ${c.big?"위쪽을":"아래쪽을"} 버려요.`:`답은 0과 10 사이예요.`} 폭 <b>${w<.01?w.toFixed(4):w.toFixed(2)}</b></p>`; },
       r:`‘Git’ 앱의 git bisect도 이렇게 반씩 좁혀 버그 난 커밋을 찾아요.`,
       hud:S=>{ const c=cur(S); return [["물어본 횟수",c.n+"번",0],["범위",`${c.lo.toFixed(3)} ~ ${c.hi.toFixed(3)}`,1],["진짜 √N",Math.sqrt(S.sq).toFixed(3),0]]; },
       scene:S=>{ const c=cur(S), X=v=>-300+v*60, at=c.m>=0?c.m:(c.lo+c.hi)/2; return {B:[{id:"all",x:-300,y:-40,z:0,w:600,d:80,h:10,tone:"dark"},{id:"left",x:X(c.lo),y:-40,z:10,w:Math.max(2,(c.hi-c.lo)*60),d:80,h:22,tone:"acc"},{id:"ptr",x:X(at)-4,y:-52,z:32,w:8,d:104,h:14,tone:"sun"}],L:[{id:"pg",x:X(at),y:0,z:46,dy:-40,text:c.m>=0?`${c.m.toFixed(3)}² = ${(c.m*c.m).toFixed(2)}`:c.end?`√${S.sq} ≈ ${at.toFixed(3)}`:`√${S.sq}${jo(S.sq,"은","는")} 어디쯤?`,tone:"sun"},{id:"p1",x:-300,y:40,z:0,dy:30,text:"0",tone:"mute"},{id:"p2",x:300,y:40,z:0,dy:30,text:"10",tone:"mute"}]}; }}
    ]});
}
