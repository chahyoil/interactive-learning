"use strict";
/* ═════════ 5장 더 넓게 보기 ═════════ */
// 코어가 여럿 든 칩: c=[코어마다 색 이름], t=[코어마다 글자], cols 가로 칸 수, big이면 앞의 두 칸을 크게
ART.osDie=(w,d,h,o)=>{ const c=o.c||["acc"], n=c.length, k=o.cols||Math.ceil(Math.sqrt(n)), r=Math.ceil(n/k), z=h*.25, X=11, Y=11, W=w-26, D=d-26; let s="";
  for(let i=0;i<8;i++) s+=cube(w-8,d*.1+i*d*.8/8,0,8,d*.045,z+4,MAT.steel); for(let i=0;i<8;i++) s+=cube(w*.1+i*w*.8/8,d-8,0,w*.045,8,z+4,MAT.steel);
  s+=cube(4,4,z,w-12,d-12,h*.4,MAT.navy);
  const cell=(x,y,cw,cd,i)=>{ const m=MAT[c[i]]||MAT.acc, Z=h*.65; s+=cube(x+2,y+2,Z,cw-4,cd-4,h*.35,m); if(o.t?.[i]) s+=word(o.t[i],"T",x+cw/2,y+cd/2,h,o.fs||Math.min(cw,cd)*.42,m===MAT.acc||m===MAT.bad||m===MAT.violet||m===MAT.green?"#fff":"#1c2940"); };
  if(o.big){ const b=o.big, H=D*.6; for(let i=0;i<b;i++) cell(X+i*W/b,Y,W/b,H,i); for(let i=b;i<n;i++) cell(X+(i-b)*W/(n-b),Y+H,W/(n-b),D-H,i); }
  else for(let i=0;i<n;i++) cell(X+(i%k)*W/k,Y+Math.floor(i/k)*D/r,W/k,D/r,i);
  return s; };
SIZE.osDie=[150,150,34];
// 건전지: lv(0~1)만큼 차 있어요
ART.osBattery=(w,d,h,o)=>{ const r=w/2-2, x=w/2, y=d/2, H=h-10, lv=Math.max(0,Math.min(1,o.lv??1)), m=lv<.2?MAT.bad:lv<.45?MAT.sun:MAT.green, f=Math.max(3,H*lv); let s=cyl(x,y,0,r,f,m); if(lv<.99) s+=cyl(x,y,f,r,H-f,MAT.white); s+=cyl(x,y,H,r*.42,10,MAT.steel); const [a,b]=P(x,y,H*.5); return s+`<path class="i" transform="translate(${a.toFixed(1)} ${(b+r*RY*.9).toFixed(1)}) scale(${(r/17).toFixed(2)}) translate(-12 -12)" d="${ICO.bolt}" style="fill:#fff;stroke:#24304a;stroke-width:1.6"/>`; };
SIZE.osBattery=[84,84,130];
// 화성 착륙선: 꽃잎처럼 펼친 태양 전지판과 기둥 위 카메라
ART.osLander=(w,d,h,o)=>{ const x=w/2, y=d/2, b=w*.17, z=5, sol=["#6f8fd0","#3f5f9e","#2c4577"]; let s="";
  const petal=(p,q,t)=>{ s+=pg([[...p,z],[...q,z],[...t,z]].map(a=>[a[0],a[1],a[2]-4]),sol[2])+pg([[...p,z],[...q,z],[...t,z]],sol[0]); for(const k of [.33,.66]) s+=line([[p[0]+(t[0]-p[0])*k,p[1]+(t[1]-p[1])*k,z],[q[0]+(t[0]-q[0])*k,q[1]+(t[1]-q[1])*k,z]],"rgba(255,255,255,.65)",1.4); s+=line([[(p[0]+q[0])/2,(p[1]+q[1])/2,z],[...t,z]],"rgba(255,255,255,.65)",1.4); };
  petal([x-b,y-b],[x-b,y+b],[4,y]); petal([x-b,y-b],[x+b,y-b],[x,4]);
  petal([x+b,y-b],[x+b,y+b],[w-4,y]); petal([x-b,y+b],[x+b,y+b],[x,d-4]);
  s+=cube(x-b,y-b,z,b*2,b*2,h*.24,o.st==="bad"?MAT.bad:MAT.sun); s+=onF(x-b*.7,z+h*.07,b*1.4,h*.1,y+b,"#16203a",'class="k"')+onF(x-b*.55,z+h*.1,b*.3,h*.04,y+b,LED[o.st||"ok"],'class="n led l0"');
  const T=z+h*.24; s+=line([[x-b*.3,y-b*.3,T],[x-b*.3,y-b*.3,h*.8]],"var(--outline)",6)+line([[x-b*.3,y-b*.3,T],[x-b*.3,y-b*.3,h*.8]],"#dfe6ee",3)+cube(x-b*.8,y-b*.6,h*.8,b,b*.6,h*.16,MAT.white)+onF(x-b*.65,h*.84,b*.26,h*.08,y,"#16203a")+onF(x-b*.2,h*.84,b*.26,h*.08,y,"#16203a");
  const [a,c]=P(x+b*.6,y-b*.1,T+h*.16); return s+line([[x+b*.6,y-b*.1,T],[x+b*.6,y-b*.1,T+h*.16]],"var(--outline)",3)+`<ellipse cx="${a.toFixed(1)}" cy="${c.toFixed(1)}" rx="${(b*.62).toFixed(1)}" ry="${(b*.4).toFixed(1)}" transform="rotate(-24 ${a.toFixed(1)} ${c.toFixed(1)})" style="fill:#fff"/>`; };
SIZE.osLander=[190,190,110];

const MULTI=(()=>{
  const NC=[2,4,8,16,32,64,128], AN=[1,2,4,8,16,32,64], PP=[50,75,90,99];
  // 줄 하나를 함께 쓰면 한 번에 한 코어만 꺼낼 수 있어요. 꺼내기 2µs, 일은 평균 100µs
  const one=memo(n=>{ const r=rng(4), q=Array(n).fill(0), T=9e4, T0=1e4; let lock=0, k=0; for(;;){ let i=0; for(let j=1;j<n;j++) if(q[j]<q[i]) i=j; if(q[i]>T) return k/(T-T0); const at=q[i]; lock=Math.max(at,lock)+2; const w=expo(r,100); q[i]=lock+w; if(at>T0) k+=w; } });
  const own=n=>n*100/102;
  // 일감 훔치기: 일 하나에 2박자, 남의 줄에서 가져온 일은 재료를 다시 꺼내느라 3박자
  const fresh=len=>{ let id=0; return len.map(n=>seq(n,()=>({id:id++,left:2,st:0}))); };
  const beat=(qs,steal)=>{ if(steal) qs.forEach(q=>{ if(q.length) return; const m=qs.reduce((a,b)=>b.length>a.length?b:a); if(m.length>1){ const j=m.pop(); j.left=3; j.st=1; q.push(j); } }); let idle=0; qs.forEach(q=>{ if(!q.length){ idle++; return; } if(--q[0].left<=0) q.shift(); }); return idle; };
  const runAll=(len,steal)=>{ const q=fresh(len); let t=0; while(q.some(x=>x.length)){ beat(q,steal); t++; } return t; };
  const START=[7,2,4,1], avg=(()=>{ const r=rng(21), a=[0,0]; for(let k=0;k<1000;k++){ const len=[0,0,0,0]; for(let i=0;i<14;i++) len[Math.floor(r()*4)]++; a[0]+=runAll(len,0); a[1]+=runAll(len,1); } return a.map(x=>x/1000); })();
  const reset=S=>{ S.q=fresh(START); S.t=S.idle=0; };
  // 옮긴 코어의 캐시를 64바이트씩 다시 채우기. 한 번에 0.1µs
  const SETS=[["32KB",32],["256KB",256],["1MB",1024]], fill=k=>SETS[k][1]*1024/64*.1/1000, tot=S=>300+S.mv*fill(S.set);
  const JOB=[["게임 화면",8,22,16.7],["메일 받기",40,110,0]], PW=[3,.5];
  const amd=(p,n)=>1/(1-p/100+p/100/n);
  const NEED=[["계산이 많은 일",1],["큰 자료 훑기",10]], BW=50, mem=S=>Math.min(S.k,BW/NEED[S.kind][1]);
  // 실행 자리 하나에 가닥 하나 또는 둘. 가닥은 가끔 메모리를 4박자쯤 기다려요
  const smt=memo((w,k)=>{ const r=rng(8), W=w/100, q=W/(4*(1-W)), th=seq(k,()=>0), log=[]; let hit=0, last=0; for(let c=0;c<20000;c++){ let u=-1; for(let j=1;j<=k;j++){ const i=(last+j)%k; if(th[i]<=0){ u=i; break; } } for(let i=0;i<k;i++) if(th[i]>0) th[i]--; if(u>=0){ hit++; last=u; if(r()<q) th[u]=2+Math.floor(r()*5); } if(c<26) log.push(u); } return {use:hit/20000,log}; });
  const sec=v=>v<10?(Math.round(v*10)/10)+"ms":num(v)+"ms", flat=(b,t,o={})=>above(b,t,{dy:-(b.w+b.d)/4-18,...o});
  const row4=i=>(i-1.5)*104;
  return {id:"multi",title:"코어가 여럿일 때",sub:"요리사가 많아졌어요. 주문을 어떻게 나눠야 빨라질까요?",legend:SIM,key:"멀티코어 런 큐 work stealing 일감 훔치기 친화도 빅리틀 암달의 법칙 메모리 대역폭 하이퍼스레딩 SMT",
    init:()=>({step:0,n:5,st:0,q:fresh(START),t:0,idle:0,set:1,mv:50,job:0,core:0,p:2,an:3,kind:1,k:8,w:50}),
    enter:reset, changed:(S,k)=>{ if(k==="st") reset(S); },
    acts:{run:S=>{ if(!S.q.some(x=>x.length)) return false; S.idle+=beat(S.q,S.st); S.t++; if(!S.q.some(x=>x.length)) return false; }, again:reset},
    goals:[["코어와 진짜 동시 실행",0],["코어마다 줄을 두는 까닭",1],["일감 훔치기",2],["하던 코어에서 이어 하기",3],["큰 코어와 작은 코어",4],["나눌 수 없는 몫",5],["함께 쓰는 메모리",6],["한 코어 속 두 가닥",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["코어","4개",0],["같은 순간에 도는 일","4개",1]]; if(s===1) return [["줄 하나",num1(one(NC[S.n]))+"개 몫",0],["코어마다 줄",num1(own(NC[S.n]))+"개 몫",1]]; if(s===2) return [["지난 시간",S.t+"박자",0],["코어가 논 시간",S.idle+"박자",1]];
      if(s===3) return [["한 번 옮길 때",sec(fill(S.set)),0],["모두 끝난 시각",num(tot(S))+"ms",1]]; if(s===4){ const t=JOB[S.job][1+S.core]; return [["걸린 시간",t+"ms",0],["쓴 전기",num1(t*PW[S.core])+"mJ",1]]; }
      if(s===5) return [["코어",AN[S.an]+"개",0],["빨라진 정도",num1(amd(PP[S.p],AN[S.an]))+"배",1]]; if(s===6) return [["코어",S.k+"개",0],["실제로 빨라진 정도",num1(mem(S))+"배",1]];
      return [["가닥 하나일 때 쉰 자리",pct(1-smt(S.w,1).use),0],["두 가닥의 빠르기",num1(smt(S.w,2).use/smt(S.w,1).use)+"배",1]]; },
    steps:[
      {n:"요리사 여럿",k:"개념",h:"이제는 정말로 동시에 해요",legend:EX,
       b:`<p>코어 하나는 일을 번갈아 하는 요리사 한 명이에요. 요즘 칩에는 이런 요리사가 여럿 들어 있어요. 이런 칩을 <b>멀티코어</b>라고 해요.</p><p>코어가 넷이면 네 가지 일이 <b>같은 순간에</b> 돌아가요. 대신 누가 어느 주문을 맡을지 정해야 해요. 그 일을 운영체제가 해요.</p>`,
       scene:()=>{ const d=part("osDie","die",0,0,{w:170,d:170,h:40,c:["acc","sun","green","violet"],t:["1","2","3","4"]}), v=[["laptop","화면",-245,-60,{w:96,d:72,h:74}],["doc","글 저장",-20,-200,{w:44,d:18,h:54}],["phone","음악",235,40,{w:52,d:26,h:88,icon:"bell"}],["mail","메일",20,205,{w:58,d:24,h:40,m:"violet"}]].map(([a,t,x,y,o],i)=>({...part(a,"j"+i,x,y,o),t})); return {B:[d,...v],L:v.map((b,i)=>(i===1?above:under)(b,b.t)),W:[{p:[[-190,-60,2],[-92,-60,2]],tone:"road",flow:go2(1.2)},{p:[[-20,-186,2],[-20,-92,2]],tone:"road",flow:go2(1.2)},{p:[[190,40,2],[92,40,2]],tone:"road",flow:go2(1.2)},{p:[[20,190,2],[20,92,2]],tone:"road",flow:go2(1.2)}]}; }},
      {n:"코어마다 줄",k:"직접 해보기",h:"주문 줄은 하나면 될까요?",legend:"꺼내는 데 2µs, 일 하나는 평균 100µs로 본 모의실험이에요.",
       b:`<p>줄이 하나면 모두 거기서 다음 일을 꺼내요. 그런데 두 코어가 같은 일을 집지 않게 <b>한 번에 하나씩만</b> 꺼내야 해요.</p>`,
       c:S=>{ const n=NC[S.n], a=one(n), b=own(n); return ctl(range("코어 수","n",S.n,0,6,1,n+"개","2개","128개"))+`<p>${a>b*.97?"아직은 거의 차이가 없어요. 줄 앞이 한가하거든요.":a>b*.85?`줄 앞에서 조금씩 부딪혀요. 코어 ${n}개가 <b>${num1(a)}개 몫</b>을 해요.`:`코어가 ${n}개인데 <b>${num1(a)}개 몫</b>만 해요. 나머지는 줄 앞에서 기다려요.`} 코어마다 줄을 따로 두면 ${num1(b)}개 몫이에요.</p>`; },
       r:`그래서 리눅스 같은 운영체제는 코어마다 줄을 따로 둬요. 이 줄을 런 큐라고 해요.`,
       scene:S=>{ const n=NC[S.n], a=one(n), b=own(n), d=part("osDie","die",-215,0,{w:160,d:160,h:34,cols:n===2?2:n===8?4:n===32?8:n===128?16:undefined,c:seq(n,i=>i<Math.round(a)?"acc":"bad")}), B=[["한 줄",a,a>b*.85?"sun":"bad"],["따로",b,"green"]].map(([t,v,m],i)=>({...part("bar","g"+i,40+i*195,0,{w:84,d:74,h:Math.max(4,v*1.6),m,grow:1}),t,v})); return {B:[d,...B],L:[under(d,`줄 하나를 쓰는 코어 ${n}개`),...B.map((x,i)=>above(x,`${x.t} ${num1(x.v)}`,{tone:i?"ok":a>b*.85?"sun":"bad"}))],V:[[235,0,205]]}; }},
      {n:"일감 훔치기",k:"직접 해보기",h:"내 줄이 비면 옆줄을 도와요",
       b:`<p>줄을 나누면 길이가 들쭉날쭉해요. 노는 코어가 긴 줄의 <b>맨 뒤</b>에서 일을 가져오게 해 봐요.</p>`,
       c:S=>ctl(picks("노는 코어는","st",["그냥 기다리기","훔쳐 오기"],S.st)+GAP+playBtn("run","일 시작",420)+act("again","처음부터",1))+`<p>${S.q.some(x=>x.length)?"한 상자에 2박자가 걸려요. 훔친 상자는 재료를 다시 꺼내느라 3박자예요.":`<b>${S.t}박자</b>에 끝났어요. ${S.st?"훔친 일이 조금 느려도 모두 함께 일찍 끝나요.":"세 코어가 놀면서 1번을 기다렸어요."}`}</p>`,
       r:`1,000가지로 다르게 나눠 봤더니 평균 ${avg[0].toFixed(1)}박자가 ${avg[1].toFixed(1)}박자로 줄었어요. work stealing이라고 해요.`,
       scene:S=>{ const B=[], L=[]; seq(4,i=>{ const q=S.q[i], b=part("chip","c"+i,-235,row4(i),{w:74,d:74,h:26,m:q.length?"acc":"off",text:String(i+1),fs:26}); B.push(b); if(!q.length) L.push(above(b,S.q.some(x=>x.length)?"놀아요":"끝!",{tone:S.q.some(x=>x.length)?"bad":"ok",dy:-22})); q.forEach((j,k)=>B.push(part("pack","p"+j.id,-150+k*56,row4(i),{w:44,d:42,h:30,m:j.st?"violet":k?"card":"sun",text:String(j.left),fs:15}))); }); return {B,L,V:[[210,-156,0],[210,156,0]]}; }},
      {n:"쓰던 코어",k:"직접 해보기",h:"펼쳐 둔 재료가 아까워요",legend:"3ms씩 100번 일하고, 64바이트를 채우는 데 0.1µs로 본 계산이에요.",
       b:`<p>코어 곁의 빠른 메모리(<b>캐시</b>)는 요리사의 도마예요. 다른 코어로 옮기면 도마를 처음부터 다시 채워야 해요.</p>`,
       c:S=>ctl(range("100번 가운데 코어를 옮긴 횟수","mv",S.mv,0,100,10,S.mv+"번","안 옮김","매번")+picks("펼쳐 둔 재료","set",SETS.map(x=>x[0]),S.set))+`<p>일 300ms에 다시 채우는 시간 <b>${sec(S.mv*fill(S.set))}</b>가 더해져요. ${!S.mv?"옮기지 않으니 버린 시간이 없어요.":tot(S)<310?"재료가 적으면 옮겨도 괜찮아요.":"재료가 많고 자주 옮길수록 아까워요."}</p>`,
       r:`그래서 운영체제는 되도록 쓰던 코어에서 이어 하게 해요. 이걸 친화도(affinity)라고 해요. 훔치기는 줄이 많이 기울었을 때만 해요.`,
       scene:S=>{ const moved=S.mv>0, k=[3,6,9][S.set], a=part("chip","c0",-240,-95,{w:96,d:96,text:"1",fs:30,m:"acc"}), b=part("chip","c1",-240,95,{w:96,d:96,text:"2",fs:30,m:moved?"sun":"off"}), pk=(id,y,on)=>seq(k,i=>part("pack",id+i,-128+(i%3)*42,y-32+Math.floor(i/3)*36,{w:32,d:28,h:20,m:on?"green":"bad"})), u=part("bar","use",150,0,{w:92,d:84,h:120,m:"acc"}), lost=S.mv*fill(S.set), l=part("bar","los",150,0,{z:120,w:92,d:84,h:Math.max(3,S.mv*fill(S.set)*.4),m:"bad",grow:1}); return {B:[a,b,...pk("m",-95,1),...(moved?pk("n",95,0):[]),u,...(lost?[l]:[])],L:[flat(a,"쓰던 코어"),under(b,moved?"옮긴 코어":"노는 코어"),above(lost?l:u,`${num(tot(S))}ms`,{tone:S.mv*fill(S.set)>10?"bad":"ok"}),under(u,"모두 끝난 시각")],W:moved?[{p:[[-240,-38,2],[-240,38,2]],tone:"road",arrow:1}]:[],V:[[150,0,192]]}; }},
      {n:"크고 작은 코어",k:"직접 해보기",h:"힘센 요리사와 알뜰한 요리사",legend:"시간과 전력은 설명을 위해 만든 예시예요.",
       b:`<p>휴대폰 칩에는 <b>빠르지만 전기를 많이 쓰는 코어</b>와 <b>느리지만 아끼는 코어</b>가 함께 있어요. 어디에 맡길까요?</p>`,
       c:S=>{ const j=JOB[S.job], t=j[1+S.core]; return ctl(picks("할 일","job",JOB.map(x=>x[0]),S.job)+picks("맡길 코어","core",["큰 코어","작은 코어"],S.core))+`<p>${S.job?(S.core?"느려도 아무도 몰라요. 전기는 절반도 안 써요. <b>좋은 선택</b>이에요.":"빨리 끝났지만 기다리는 사람이 없어요. 전기만 두 배 넘게 썼어요."):(S.core?`한 장에 ${t}ms예요. 1초에 60장을 그리려면 16.7ms 안에 끝나야 해서 <b>화면이 끊겨요.</b>`:`${t}ms 만에 그려서 16.7ms 안에 들어와요. <b>화면이 매끄러워요.</b>`)}</p>`; },
       r:`운영체제는 화면처럼 급한 일은 큰 코어로, 뒤에서 하는 일은 작은 코어로 보내요. 노트북 칩에도 이런 구성이 많아졌어요.`,
       scene:S=>{ const j=JOB[S.job], t=j[1+S.core], bad=!S.job&&S.core, d=part("osDie","die",-40,0,{w:190,d:170,h:40,big:2,c:seq(6,i=>S.core?(i===2?"sun":"white"):(i===0?"sun":"white")),t:["큰","큰","","","",""],fs:26}), p=part("phone","ph",-255,0,{w:66,d:30,h:112,icon:S.job?"mail":"play",st:bad?"bad":"ok"}), c=part("clock","ck",205,-110,{w:80,d:80,h:92,t:Math.min(.98,t/(S.job?120:24)),st:bad?"bad":"ok"}), e=part("osBattery","bt",205,95,{w:72,d:72,h:100,lv:1-t*PW[S.core]/140}); return {B:[p,d,c,e],L:[under(p,j[0]),above(c,`${t}ms`,{tone:bad?"bad":"ok"}),under(e,`전기 ${num1(t*PW[S.core])}mJ`,{tone:"sun"})],W:[{...link(p,d),flow:go2(S.core?1.8:.9)}]}; }},
      {n:"못 나누는 몫",k:"직접 해보기",h:"뜸 들이기는 나눌 수 없어요",legend:"막대는 걸린 시간이에요. 노란 부분은 나눌 수 없는 몫이에요.",
       b:`<p>채소 썰기는 나눠 하면 빨라져요. 하지만 밥이 뜸 드는 시간은 요리사가 백 명이어도 똑같아요. 일마다 이런 몫이 있어요.</p>`,
       c:S=>{ const n=AN[S.an], p=PP[S.p]; return ctl(range("코어 수","an",S.an,0,6,1,n+"개","1개","64개")+picks("나눌 수 있는 몫","p",PP.map(x=>x+"%"),S.p))+`<p>${n===1?"코어 하나라 아직 나누지 않았어요.":`코어 ${n}개로 <b>${num1(amd(p,n))}배</b> 빨라졌어요.`} 코어를 아무리 늘려도 ${num(100/(100-p))}배를 넘지 못해요.</p>`; },
       r:`이걸 암달의 법칙이라고 해요. 코어를 더 사기 전에, 나눌 수 없는 몫부터 줄이는 편이 나을 때가 많아요.`,
       scene:S=>{ const p=PP[S.p], ser=200*(1-p/100), B=[], X=i=>-240+i*80; AN.forEach((n,i)=>{ const on=i===S.an; B.push(part("bar","s"+i,X(i),0,{w:54,d:60,h:Math.max(2,ser),m:"sun"}),part("bar","r"+i,X(i),0,{z:Math.max(2,ser),w:54,d:60,h:Math.max(1.5,200*p/100/n),m:on?"acc":"steel"})); }); const t=B[S.an*2+1]; return {B,L:[above(t,`${AN[S.an]}개 · ${num1(amd(p,AN[S.an]))}배`),{id:"ser",x:X(6),y:30,z:0,dy:34,text:"못 나누는 몫",tone:"sun"}],V:[[-240,0,200]]}; }},
      {n:"냉장고 하나",k:"직접 해보기",h:"요리사는 많은데 냉장고가 하나예요",legend:"메모리가 1초에 50GB를 준다고 보고 계산했어요.",
       b:`<p>코어는 여럿이어도 <b>메모리로 가는 길</b>은 함께 써요. 코어마다 재료를 많이 가져가면 그 길이 먼저 막혀요.</p>`,
       c:S=>{ const u=NEED[S.kind][1]; return ctl(picks("일의 종류","kind",NEED.map(x=>x[0]),S.kind)+range("코어 수","k",S.k,1,16,1,S.k+"개","1개","16개"))+`<p>${S.k}개가 1초에 모두 ${S.k*u}GB를 달라고 해요. ${S.k*u>BW?`50GB밖에 못 줘서, 더 늘려도 <b>${num1(mem(S))}배</b> 그대로예요.`:S.k*u===BW?"딱 맞게 꽉 찼어요. 여기서 더 늘리면 빨라지지 않아요.":S.k===1?"혼자라서 길이 넉넉해요. 코어를 늘려 보세요.":`길이 넉넉해서 <b>${num1(mem(S))}배</b> 빨라져요.`}</p>`; },
       r:`이 길의 넓이를 메모리 대역폭이라고 해요. 바빠 보이는 코어도 사실은 메모리를 기다릴 때가 있어요.`,
       scene:S=>{ const m=mem(S), full=S.k*NEED[S.kind][1]>BW, d=part("osDie","die",-190,0,{w:180,d:180,h:36,cols:4,c:seq(16,i=>i<Math.floor(m)?"acc":i<S.k?"bad":"off")}), f=part("drawers","mem",190,0,{w:110,d:90,h:140,r:4,c:2,m:"teal"}); return {B:[d,f],L:[under(d,`일하는 코어 ${num1(m)}개 몫`,{tone:full?"bad":"ok"}),above(f,"메모리"),under(f,`1초에 ${Math.min(BW,S.k*NEED[S.kind][1])}GB`,{tone:full?"bad":"sun"})],W:[{...link(f,d),flow:go2(full?2.6:1.3,full?"bad":"sun",full?6:3)}]}; }},
      {n:"두 가닥",k:"직접 해보기",h:"기다리는 틈에 다른 요리를 해요",legend:"칸 하나가 1박자인 단순한 모형이에요. 26박자만 그렸어요.",
       b:`<p>코어는 메모리를 기다리느라 자주 쉬어요. 코어 하나가 <b>일 두 가닥</b>을 쥐고 있다가, 하나가 기다리면 다른 하나를 해요.</p>`,
       c:S=>{ const a=smt(S.w,1).use, b=smt(S.w,2).use; return ctl(range("한 가닥이 기다리는 비율","w",S.w,10,70,10,S.w+"%","적음","많음"))+`<p>${S.w<=20?"쉬는 틈이 적어서":S.w<=40?"쉬는 틈을 조금씩 메워서":"쉬는 틈이 많아서"} 두 가닥이면 <b>${num1(b/a)}배</b> 일해요. 코어가 하나 더 생긴 것과는 달라요.</p>`; },
       r:`인텔은 이걸 하이퍼스레딩이라고 불러요. 코어 4개가 운영체제에는 8개로 보이기도 해요. 실제로는 계산 자리도 나눠 써서 이득이 더 작은 때가 많아요.`,
       scene:S=>{ const B=[], X=i=>-262+i*21, R=[["한 가닥",smt(S.w,1),-75],["두 가닥",smt(S.w,2),75]]; R.forEach(([t,a,y],k)=>a.log.forEach((u,i)=>B.push(part("bar",`t${k}_${i}`,X(i),y,{w:17,d:60,h:u<0?3:u?34:26,m:u<0?"off":u?"sun":"acc"})))); return {B,L:R.map(([t,a,y],k)=>({id:"r"+k,x:X(12),y:y+(k?30:-30),z:k?0:34,dy:k?46:-34,text:`${t}: 자리의 ${pct(a.use)} 사용`,tone:k?"sun":"mute"})),V:[[0,-110,60],[0,150,0]]}; }}
    ]};
})();

const URGENT=(()=>{
  // 한 칸은 10ms. [이름, 걸리는 칸, 도착한 칸, 급한 정도, 색]
  const JB=[["백업",12,0,1,"card"],["사진 정리",6,0,0,"violet"],["소리",1,3,3,"sun"],["키보드",1,4,2,"acc"]], RULE=["온 순서","급한 순, 하던 일은 끝내고","급한 순, 바로 끼어들기"];
  const plan=memo(rule=>{ const left=JB.map(j=>j[1]), end=[], line=[]; let c=-1; for(let t=0;left.some(x=>x>0);t++){ if(rule===2||c<0||left[c]<=0) c=[0,1,2,3].filter(i=>JB[i][2]<=t&&left[i]>0).sort((a,b)=>rule?JB[b][3]-JB[a][3]:JB[a][2]-JB[b][2]||a-b)[0]; line.push(c); if(--left[c]===0) end[c]=t+1; } const seg=[]; line.forEach((k,t)=>{ const l=seg.at(-1); l&&l.k===k?l.n++:seg.push({k,t,n:1}); }); return {seg,wait:end.map((e,i)=>(e-JB[i][1]-JB[i][2])*10)}; });
  // 나이 먹이기: 순위 8인 일이 쉬지 않고 와요. 순위 2에서 시작해 기다린 만큼 올라가요
  const AGE=[0,50,100,200], TOP=8, aged=(k,t)=>AGE[k]?Math.min(TOP,2+Math.floor(t/AGE[k])):2, turn=k=>{ if(!AGE[k]) return Infinity; let t=0; while(aged(k,t)<TOP) t+=10; return t; };
  // 리눅스의 nice 값마다 정해진 무게 (0~19)
  const NICE=[1024,820,655,526,423,335,272,215,172,137,110,87,70,56,45,36,29,23,18,15], fair=(nc,n)=>{ const v=[0,0], c=[0,0]; for(let i=0;i<n;i++){ const k=v[0]<=v[1]?0:1; c[k]++; v[k]+=1024/NICE[k?nc:0]; } return {v,c,next:v[0]<=v[1]?0:1}; };
  // 우선순위 뒤집힘: 낮은 일이 열쇠를 3칸 쥐고, 높은 일은 1에 와서 그 열쇠를 기다려요. 보통 일은 2에 와서 6칸
  const flip=memo(inh=>{ const left=[1,6,3], log=[]; for(let t=0;t<10;t++){ const held=left[2]>0, wait=t>=1&&left[0]>0&&held; const pr=[t>=1&&left[0]>0&&!held?3:-1, t>=2&&left[1]>0?2:-1, held?(inh&&wait?3:1):-1], k=argmax(pr); left[k]--; log.push({k,wait}); } return {log,wait:log.filter(x=>x.wait).length,end:log.findIndex(x=>x.k===0)}; });
  const WHO=["높은 일","보통 일","낮은 일"], WM=["sun","acc","violet"];
  // 마감이 있는 일: [이름, 주기, 걸리는 칸]
  const rt=memo((rule,C)=>{ const T=[4,6,8], c=[1,2,C], left=[0,0,0], due=[0,0,0], line=[], miss=[]; for(let t=0;t<24;t++){ T.forEach((p,i)=>{ if(t%p===0){ if(left[i]>0) miss.push([i,t]); left[i]=c[i]; due[i]=t+p; } }); const r=[0,1,2].filter(i=>left[i]>0).sort((a,b)=>rule?due[a]-due[b]||a-b:T[a]-T[b]); if(r.length){ left[r[0]]--; line.push(r[0]); } else line.push(-1); } T.forEach((p,i)=>{ if(left[i]>0) miss.push([i,24]); }); return {line,miss,use:c.reduce((a,x,i)=>a+x/T[i],0)}; });
  const RT=["소리","화면","센서"], RM=["sun","acc","green"];
  // 소리 통: 1초에 48,000개. 통을 다시 채우러 오는 데 늦는 시간은 보통 짧고 가끔 길어요
  const BF=[64,128,256,512,1024,2048], lat=k=>BF[k]/48, drop=memo(k=>{ const r=rng(17), n=Math.round(6e4/lat(k)); let c=0; for(let i=0;i<n;i++) if((r()<.02?expo(r,6):expo(r,.3))>lat(k)) c++; return c; });
  const X=i=>-170+i*42, ROW=[-105,0,105];
  return {id:"urgent",title:"급한 일 먼저",sub:"응급실은 온 순서대로 보지 않아요. 컴퓨터도 그래요.",legend:SIM,key:"우선순위 선점 priority aging nice CFS 우선순위 역전 상속 패스파인더 실시간 EDF 오디오 버퍼 지연",
    init:()=>({step:0,rule:0,age:2,nc:5,tk:12,t:4,inh:0,ed:0,C:3,bf:2,k:3}),
    enter:S=>{ S.tk=12; }, changed:(S,k)=>{ if(k==="nc") S.tk=12; },
    acts:{tick:S=>{ if(S.tk>=24) S.tk=0; S.tk++; if(S.tk>=24) return false; }},
    goals:[["우선순위와 끼어들기",0],["나이 먹여 굶주림 막기",1],["쓴 시간이 적은 쪽 먼저",2],["우선순위 뒤집힘",3],["순위 빌려주기",4],["마감이 있는 일",5],["소리 통과 지연",6],["급함을 아껴 쓰기",7]],
    hud:S=>{ const s=S.step; if(s===0){ const w=plan(S.rule).wait; return [["소리가 기다린 시간",w[2]+"ms",1],["백업이 기다린 시간",w[0]+"ms",0]]; } if(s===1) return [["먼저 하는 일의 순위","8",0],["차례가 온 때",AGE[S.age]?num(turn(S.age))+"ms":"안 와요",1]];
      if(s===2){ const a=fair(S.nc,S.tk); return [["게임",a.c[0]+"번",0],["백업",a.c[1]+"번",1]]; } if(s===3){ const e=flip(0).log[S.t]; return [["지금 CPU",WHO[e.k],0],["높은 일",e.wait?"기다려요":S.t<1?"아직 안 왔어요":e.k===0?"일해요":"끝났어요",1]]; }
      if(s===4) return [["높은 일이 기다린 시간",flip(S.inh).wait+"칸",1],["감시 장치",S.inh?"조용해요":"다시 켰어요",0]]; if(s===5){ const a=rt(S.ed,S.C); return [["CPU 쓰는 정도",Math.round(a.use*100)+"%",0],["놓친 마감",a.miss.length?a.miss.length+"번":"없음",1]]; }
      if(s===6) return [["소리가 늦는 시간",lat(S.bf).toFixed(1)+"ms",0],["1분에 끊긴 횟수",num(drop(S.bf))+"번",1]]; return [["급한 일",S.k+"개",0],["소리의 가장 긴 기다림",(S.k-1)*5+"ms",1]]; },
    steps:[
      {n:"급한 순서",k:"직접 해보기",h:"심장이 아픈 사람을 먼저 봐요",legend:"백업 120ms, 사진 정리 60ms, 소리와 키보드 10ms로 본 계산이에요.",
       b:`<p>응급실은 급한 환자부터 봐요. 운영체제도 일마다 급한 정도, <b>우선순위</b>를 매겨요. 백업 중에 소리와 키보드가 찾아왔어요.</p>`,
       c:S=>{ const w=plan(S.rule).wait; return ctl(picks("어떤 순서로 할까요?","rule",RULE,S.rule))+`<p>소리가 <b>${w[2]}ms</b> 기다렸어요. ${["소리가 뚝 끊기고 글자도 늦게 떠요.","순서를 바꿔도 백업이 끝나야 해서 여전히 늦어요.","백업은 조금 밀렸을 뿐이라 아무도 몰라요."][S.rule]}</p>`; },
       r:`하던 일을 멈추고 급한 일을 끼워 넣는 것을 선점이라고 해요. 백업은 멈춘 자리부터 이어서 해요.`,
       scene:S=>{ const {seg}=plan(S.rule), u=20, x0=-140, c=part("chip","cpu",-235,0,{w:100,d:100,m:"acc"}), bl=part("belt","blt",60,0,{w:420,d:70,h:26}), cnt={}, B=seg.map(g=>{ const j=JB[g.k], n=cnt[g.k]=(cnt[g.k]??-1)+1; return {...part("pack",`j${g.k}_${n}`,x0+(g.t+g.n/2)*u,0,{z:26,w:g.n*u-3,d:44,h:g.k>1?52:32,m:j[4]}),g,t:j[0]}; }), L=[]; for(const b of B) if(b.g.k===2) L.push({id:"lq",x:b.x+20,y:0,z:78,dy:-30,text:"소리와 키보드",tone:"sun"}); else if(b.g.k<2&&!(b.g.k===0&&b.g.n<6)) L.push({id:"l"+b.id,x:b.x+b.w/2,y:35,z:26,dy:58,text:b.t,tone:"mute"}); return {B:[c,bl,...B],L}; }},
      {n:"나이 먹이기",k:"직접 해보기",h:"오래 기다리면 순위를 올려 줘요",legend:"막대 하나는 60ms예요. 뒤의 벽은 급한 일의 순위 8이에요.",
       b:`<p>급한 일이 끝없이 오면 덜 급한 일은 영영 차례가 없어요. 이걸 <b>굶주림</b>이라고 해요. 기다린 만큼 순위를 올려 봐요.</p>`,
       c:S=>ctl(picks("순위를 한 칸 올리는 때","age",["안 올림","50ms마다","100ms마다","200ms마다"],S.age))+`<p>${S.age?`순위 2로 시작해 8까지 여섯 칸을 올라요. <b>${num(turn(S.age))}ms</b> 만에 차례가 왔어요.`:"아무리 기다려도 순위가 2예요. 급한 일이 멈추지 않는 한 <b>차례가 안 와요.</b>"}</p>`,
       r:`에이징이라고 해요. 너무 빨리 올리면 정말 급한 일이 밀리고, 너무 느리면 오래 기다려요. 알맞은 값을 골라야 해요.`,
       scene:S=>{ const T=turn(S.age), v=seq(24,i=>i*60), wall=part("bar","wall",0,-60,{w:528,d:8,h:TOP*17,m:"steel"}), B=v.map((t,i)=>part("bar","a"+i,-253+i*22,0,{w:18,d:62,h:t>T?4:aged(S.age,t)*17,m:t>T?"off":t===T||t>T-60?"green":"sun",grow:1,delay:i*12})), at=B[Math.min(23,Math.floor(T/60))]; return {B:[wall,...B],L:[{id:"w",x:150,y:-60,z:TOP*17,dy:-28,text:"급한 일의 순위",tone:"mute"},S.age?above(at,"드디어 차례!",{tone:"ok"}):above(B[20],"아직도 기다려요",{tone:"bad"})]}; }},
      {n:"공평하게",k:"직접 해보기",h:"적게 쓴 쪽이 다음 차례예요",legend:"상자 하나가 CPU를 쓴 한 차례예요. 무게는 리눅스의 표를 썼어요.",
       b:`<p>일마다 <b>쓴 시간을 재는 시계</b>를 달아요. 시계가 느린 쪽이 다음 차례예요. 양보하는 일은 시계를 빨리 돌려요.</p>`,
       c:S=>{ const n=S.nc, p=NICE[n]/(1024+NICE[n]); return ctl(range("백업이 양보하는 정도","nc",n,0,19,1,n+"","0 똑같이","19 많이")+playBtn("tick","한 차례씩",380))+`<p>${n?`백업의 시계는 한 번에 ${num1(1024/NICE[n])}칸씩 가요. 그래서 오래 보면 CPU의 <b>${pct(p)}</b>를 받아요.`:"시계가 똑같이 가요. 오래 보면 <b>반반</b>이에요."} 적게 받아도 굶지는 않아요.</p>`; },
       r:`양보하는 정도는 nice 값이라고 해요. 한 칸마다 받는 몫이 1.25배쯤 달라져요. 리눅스가 오래 쓴 CFS가 이런 방식이에요.`,
       scene:S=>{ const a=fair(S.nc,S.tk), B=[], L=[]; [["게임","acc"],["백업","violet"]].forEach(([t,m],i)=>{ const y=i?80:-80, p=part("person","p"+i,-255,y,{m,w:44,d:44,h:66}), ck=part("clock","k"+i,-190,y,{w:52,d:52,h:64,t:(a.v[i]%12)/12}); B.push(p,ck,...seq(a.c[i],k=>part("pack",`c${i}_${k}`,-140+k*18,y,{w:14,d:40,h:28,m:i?"violet":"acc"}))); L.push(i?under(p,t):above(p,t),{id:"v"+i,x:-140+Math.max(2,a.c[i])*9,y:y,z:28,dy:i?62:-44,text:`시계 ${num1(a.v[i])}${a.next===i&&S.tk<24?" · 다음 차례":""}`,tone:a.next===i&&S.tk<24?"sun":"mute"}); }); return {B,L,V:[[290,-80,0],[290,80,0]]}; }},
      {n:"뒤집힌 순위",k:"직접 해보기",h:"급한 일이 가장 오래 기다려요",legend:"빨간 칸은 열쇠를 기다리는 때예요.",
       b:`<p>낮은 일이 <b>약장 열쇠</b>를 쥐고 있어요. 높은 일도 그 열쇠가 필요해요. 그런데 열쇠와 상관없는 보통 일이 끼어들어요.</p>`,
       c:S=>ctl(range("지난 시간","t",S.t,0,9,1,S.t+"칸째","0","9"))+`<p>${S.t<1?"낮은 일이 열쇠를 쥐고 일을 시작했어요.":S.t<2?"높은 일이 왔지만 열쇠가 없어요. 낮은 일이 끝내기를 기다려요.":S.t<8?"보통 일이 낮은 일을 밀어냈어요. 낮은 일이 멈추니 <b>높은 일도 못 움직여요.</b>":S.t<9?"보통 일이 끝나고서야 낮은 일이 열쇠를 돌려줄 수 있어요.":"이제야 높은 일 차례예요. <b>8칸</b>이나 기다렸어요."}</p>`,
       r:`이걸 우선순위 뒤집힘이라고 해요. 순위가 가장 높은 일이 보통 일보다 늦게 끝난 거예요.`,
       scene:S=>{ const {log}=flip(0), B=[], L=[]; WHO.forEach((w,i)=>{ const p=part("person","w"+i,-305,ROW[i],{m:WM[i],w:42,d:42,h:62}); B.push(p); L.push(i===2?under(p,w):above(p,w)); }); seq(10,t=>WHO.forEach((_,i)=>{ B.push(part("bar",`e${i}_${t}`,X(t),ROW[i],{w:36,d:54,h:3,m:"steel"})); if(t>S.t) return; const e=log[t], on=e.k===i, w=!i&&e.wait; if(on||w) B.push(part("bar",`g${i}_${t}`,X(t),ROW[i],{z:4,w:36,d:54,h:on?38:10,m:on?WM[i]:"bad",grow:1})); })); const own=S.t<9?2:0, sf=part("safe","key",-236,ROW[own],{w:46,d:42,h:46,icon:"key"}); return {B:[sf,...B],L:[...L,{id:"now",x:X(S.t),y:ROW[log[S.t].k],z:42,dy:-28,text:"지금",tone:"sun"}],V:[[X(9)+20,-105,0],[X(9)+20,130,0]]}; }},
      {n:"화성의 고장",k:"직접 해보기",h:"순위를 잠깐 빌려주면 풀려요",
       b:`<p>1997년 화성에 내린 <b>패스파인더</b>가 자꾸 저절로 다시 켜졌어요. 급한 일이 제때 안 끝나자 감시 장치가 컴퓨터를 껐다 켠 거예요.</p>`,
       c:S=>ctl(picks("낮은 일에 높은 순위를 빌려줄까요?","inh",["안 빌려줌","빌려줌"],S.inh))+`<p>${S.inh?`열쇠를 쥔 동안만 순위를 높여요. 보통 일이 못 끼어들어서 높은 일은 <b>${flip(1).wait}칸</b>만 기다려요.`:`높은 일이 <b>${flip(0).wait}칸</b>이나 기다려요. 감시 장치가 고장으로 보고 다시 켜요.`}</p>`,
       r:`지구의 연구진이 똑같은 고장을 되살려 까닭을 찾았어요. 꺼져 있던 ‘순위 빌려주기(상속)’ 설정을 멀리서 켜서 고쳤어요.`,
       scene:S=>{ const l=part("osLander","ln",-110,20,{w:240,d:240,h:140,st:S.inh?"ok":"bad"}), c=part("clock","ck",190,-105,{w:90,d:90,h:104,t:flip(S.inh).wait/12,st:S.inh?"ok":"bad"}), b=part("breaker","wd",190,105,{w:84,d:46,h:108,open:S.inh?0:1}); return {B:[l,c,b],L:[under(l,S.inh?"할 일을 마쳐요":"자꾸 다시 켜져요",{tone:S.inh?"ok":"bad"}),above(c,`${flip(S.inh).wait}칸 기다림`,{tone:S.inh?"ok":"bad"}),under(b,"감시 장치")]}; }},
      {n:"마감 지키기",k:"직접 해보기",h:"마감이 가까운 일부터 해요",legend:"24칸을 실제로 돌려 봤어요. 빨간 칸은 마감을 놓친 때예요.",
       b:`<p>소리는 4칸마다 1칸, 화면은 6칸마다 2칸, 센서는 8칸마다 일해요. 다음 차례 전에 끝내야 하는 <b>실시간</b> 작업이에요.</p>`,
       c:S=>{ const a=rt(S.ed,S.C), w=[...new Set(a.miss.map(m=>m[0]))].map(i=>RT[i]).join(", "); return ctl(picks("무엇부터 할까요?","ed",["자주 오는 일","마감 가까운 일"],S.ed)+range("센서가 쓰는 칸","C",S.C,1,5,1,S.C+"칸","1칸","5칸"))+`<p>${!a.miss.length?`마감을 모두 지켰어요. CPU를 ${Math.round(a.use*100)}% 써요.`:a.use>1?`할 일이 ${Math.round(a.use*100)}%라 <b>누가 와도 다 못 해요.</b> 놓친 일: ${w}`:`시간은 남는데 <b>${w}</b> 마감을 놓쳤어요. 고르는 법을 바꿔 보세요.`}</p>`; },
       r:`마감이 가까운 일부터 하는 방법은 EDF예요. 코어 하나에서 바꾸는 시간을 빼면, 합이 100%까지는 다 지켜요.`,
       scene:S=>{ const a=rt(S.ed,S.C), B=[], L=[], Y=[-90,0,90], XX=i=>-215+i*20; RT.forEach((t,i)=>{ const miss=a.miss.filter(m=>m[0]===i).map(m=>m[1]-1); seq(24,k=>{ const on=a.line[k]===i, bad=miss.includes(k); B.push(part("bar",`r${i}_${k}`,XX(k),Y[i],{w:17,d:56,h:bad?46:on?32:3,m:bad?"bad":on?RM[i]:"steel"})); }); L.push({id:"rt"+i,x:XX(0)-52,y:Y[i],z:10,dy:0,text:t,tone:miss.length?"bad":"mute"}); }); return {B,L}; }},
      {n:"소리 통",k:"직접 해보기",h:"소리는 왜 뚝뚝 끊길까요?",legend:"채우러 오는 시간이 100번에 2번꼴로 크게 늦는다고 본 모의실험이에요.",
       b:`<p>링거는 통이 비기 전에 갈아야 해요. 소리도 미리 만든 조각을 <b>통(버퍼)</b>에 담아 두고 흘려보내요. 통이 비면 끊겨요.</p>`,
       c:S=>{ const d=drop(S.bf), l=lat(S.bf); return ctl(range("통의 크기","bf",S.bf,0,5,1,num(BF[S.bf])+"개","작게","크게"))+`<p>${d>200?`통이 금세 비어요. 1분에 <b>${num(d)}번</b>이나 끊겨서 듣기 어려워요.`:d>5?`가끔 늦을 때마다 <b>${num(d)}번</b> 틱틱 소리가 나요.`:d?`1분에 ${d}번쯤만 끊겨요. 대신 소리가 ${l.toFixed(0)}ms 늦어요.`:`끊기지 않아요. 대신 건반을 누르면 <b>${l.toFixed(0)}ms</b> 뒤에 소리가 나요. ${S.bf>4?"연주할 때는 꽤 답답해요.":"예민한 연주자는 알아챌 수 있어요."}`}</p>`; },
       r:`음악 듣기는 통을 크게, 연주나 통화는 작게 잡아요. 작은 통을 쓰려면 소리 일의 순위를 높여서 제때 채워야 해요.`,
       scene:S=>{ const d=drop(S.bf), g=d>200?6:d>5?3:d?1:0, w=58+S.bf*14, c=part("chip","cpu",-250,0,{w:92,d:92,m:"acc"}), b=part("bucket","bk",-65,0,{w,d:w,h:70+S.bf*14,max:6,n:d>200?1:d>5?3:5}), m=part("monitor","mo",180,0,{w:210,d:70,h:150,st:d>5?"bad":"ok",data:seq(73,i=>{ const cut=seq(g,k=>Math.round((k+.7)*73/g)).some(q=>i>=q-5&&i<q+1); return cut?.5:.5+.36*Math.sin(i*.55); })}); return {B:[c,b,m],L:[above(c,"소리 만들기",{dy:-60}),under(b,`통 ${lat(S.bf).toFixed(1)}ms`,{tone:"sun"}),under(m,d?`1분에 ${num(d)}번 끊김`:"끊김 없음",{tone:d>5?"bad":"ok"})],W:[{...link(c,b),flow:go2(1.1)},{...link(b,m),flow:go2(1.4,"acc")}],V:[[-65,0,170]]}; }},
      {n:"모두 급하면",k:"직접 해보기",h:"다 급하면 아무도 급하지 않아요",legend:"급한 일들이 5ms씩 돌아가며 쓴다고 본 계산이에요.",
       b:`<p>“제 앱도 급해요!” 너도나도 가장 높은 순위를 달라고 해요. 순위가 같으면 돌아가며 해야 해요. 소리는 <b>10ms</b> 안에 차례가 와야 해요.</p>`,
       c:S=>ctl(range("가장 급하다고 한 앱","k",S.k,1,8,1,S.k+"개","소리만","8개"))+`<p>${S.k===1?"소리만 급하면 바로 차례가 와요.":(S.k-1)*5<=10?`앞의 ${S.k-1}개를 기다려도 길어야 ${(S.k-1)*5}ms예요. 아직은 괜찮아요.`:`소리가 길면 <b>${(S.k-1)*5}ms</b>를 기다려요. 모두 급하다고 하니 정작 급한 소리가 끊겨요.`}</p>`,
       r:`그래서 높은 순위는 아무나 못 갖게 막아 둬요. 짧게 끝나고 정말 마감이 있는 일에만 줘요.`,
       scene:S=>{ const late=(S.k-1)*5>10, c=part("chip","cpu",-255,0,{w:96,d:96,m:"acc"}), B=seq(8,i=>{ const pos=i<S.k?S.k-1-i:i, me=i===0; return part("person","u"+i,-165+pos*56,0,{w:44,d:44,h:me?74:60,m:me?"sun":i<S.k?"bad":"off"}); }); return {B:[c,...B],L:[above(B[0],late?"소리: 언제 와요?":S.k===1?"소리: 바로 제 차례":"소리: 곧 제 차례",{tone:late?"bad":"ok"}),...(S.k<8?[{id:"rest",x:-165+(7+S.k)/2*56,y:22,z:0,dy:40,text:"급하지 않은 앱",tone:"mute"}]:[])],W:[{p:[[230,60,2],[-205,60,2]],tone:"road",arrow:1}],V:[[250,0,80]]}; }}
    ]};
})();

const VIRTUAL=(()=>{
  const USE=[12,7,20,9,15,6,11,8], group=m=>{ const o=[]; for(let i=0;i<8;i+=m) o.push(USE.slice(i,i+m).reduce((a,b)=>a+b)); return o; };
  const OPS=[["1 + 1 계산","그냥 CPU가 바로 해요. 대부분의 명령이 이래서 가상 머신도 꽤 빨라요."],["디스크에 쓰기","하이퍼바이저가 가로채요. 진짜 디스크 대신 <b>큰 파일 하나</b>의 정해진 자리에 적어 줘요."],["전원 끄기","하이퍼바이저가 가로채서 <b>그 가상 머신만</b> 꺼요. 진짜 기계는 멀쩡해요."]];
  const MEM=[1200,200], fit=k=>Math.floor(32000/MEM[k]), gb=v=>v>=1000?v/1000+"GB":v+"MB";
  const SEEN=[[["1","첫 프로세스"],["2101","방 A의 웹"],["2102","방 A의 일꾼"],["2230","방 B의 웹"]],[["1","웹"],["2","일꾼"]],[["1","웹"]]], WHERE=["건물 밖","방 A 안","방 B 안"];
  // 100ms마다 정해진 만큼만 쓰는 방. 80ms짜리 일을 해요
  const JOB=80, fin=q=>{ const f=Math.ceil(JOB/q)-1; return f*100+JOB-f*q; };
  const LAY=[["운영체제 파일",80,30,"steel"],["언어와 도구",150,42,"teal"],["라이브러리",40,24,"green"],["내 코드",5,12,"sun"]], ORD=[[0,1,2,3],[0,3,1,2]];
  // 내 코드가 다른 층부터는 함께 쓸 수 없어요
  const cut=o=>ORD[o].indexOf(3), share=o=>ORD[o].slice(0,cut(o)).reduce((a,i)=>a+LAY[i][1],0), each=o=>ORD[o].slice(cut(o)).reduce((a,i)=>a+LAY[i][1],0), disk=S=>share(S.ord)+each(S.ord)*S.cp;
  const PICK=["가상 머신","컨테이너","그냥 실행"], NEED=[
    ["낯선 코드",0,"무슨 짓을 할지 몰라요. 커널까지 따로 두는 편이 더 안전해요. 가볍게 만든 가상 머신도 있어요."],
    ["윈도우 전용 앱",0,"리눅스에서는 윈도우를 통째로 켜는 편이 확실해요. 컨테이너는 리눅스 커널을 함께 써서 어려워요."],
    ["서비스 50개",1,"모두 우리 코드고 같은 리눅스를 써요. 가볍고 빨리 켜지는 컨테이너가 어울려요."],
    ["메모장 하나",2,"내 컴퓨터에서 잠깐 쓸 거예요. 벽을 더 세울 까닭이 없어요."]];
  const base=(o={})=>part("server","host",0,0,{w:300,d:150,h:52,n:2,...o});
  const vm=(id,x,z,o={})=>part("laptop",id,x,0,{z,w:84,d:66,h:66,...o});
  return {id:"virtual",title:"컴퓨터 속 컴퓨터",sub:"건물 한 채를 여러 집처럼 나눠 쓰는 법이에요.",legend:EX,key:"가상 머신 VM 하이퍼바이저 컨테이너 도커 네임스페이스 cgroup 이미지 레이어",
    init:()=>({step:0,m:2,tp:0,op:0,kd:0,cn:8,fr:0,q:50,cp:5,ord:0,cs:0,an:-1}),
    enter:S=>{ S.an=-1; }, changed:(S,k)=>{ if(k==="cs") S.an=-1; },
    goals:[["노는 서버 합치기",0],["가상 머신과 하이퍼바이저",1],["부탁을 가로채는 법",2],["컨테이너는 무엇이 다른가",3],["이름 공간",4],["자원의 몫 정하기",5],["이미지 겹겹이 쌓기",6],["알맞은 벽 고르기",7]],
    hud:S=>{ const s=S.step; if(s===0){ const g=group(S.m); return [["켜 둔 서버",g.length+"대",1],["가장 바쁜 서버",Math.max(...g)+"%",0]]; } if(s===1) return [["하이퍼바이저의 자리",S.tp?"내 운영체제 위":"기계 바로 위",1]]; if(s===2) return [["부탁",OPS[S.op][0],0],["하이퍼바이저",S.op?"가로챘어요":"지켜보기만",1]];
      if(s===3) return [["메모리",gb(MEM[S.kd]*S.cn),1],["32GB에 들어가는 수",fit(S.kd)+"개",0]]; if(s===4) return [["보는 곳",WHERE[S.fr],0],["보이는 프로세스",SEEN[S.fr].length+"개",1]]; if(s===5) return [["100ms마다 쓸 수 있는 시간",S.q+"ms",0],["일이 끝난 때",fin(S.q)+"ms",1]];
      if(s===6) return [["따로 저장하면",num(275*S.cp)+"MB",0],["겹쳐서 저장",num(disk(S))+"MB",1]]; return [["고른 답",S.an<0?"아직":PICK[S.an],1]]; },
    steps:[
      {n:"노는 서버",k:"직접 해보기",h:"집은 여덟 채인데 다 텅 비었어요",
       b:`<p>서비스 8개를 서버 8대에 하나씩 뒀더니 모두 놀고 있어요. 전기와 자리는 똑같이 들어요. 한 대에 <b>여러 개를 모아</b> 볼까요?</p>`,
       c:S=>{ const g=group(S.m), mx=Math.max(...g); return ctl(pickN("서버 한 대에 넣을 서비스","m",[1,2,4,8],S.m,"개"))+`<p>${S.m===1?"가장 바쁜 서버도 20%만 써요. 나머지는 그냥 전기를 먹어요.":S.m===8?`한 대로 다 돼요. 하지만 ${mx}%라 갑자기 몰리면 넘치고, 이 한 대가 멈추면 다 멈춰요.`:`서버 <b>${g.length}대</b>면 돼요. 가장 바쁜 곳도 ${mx}%라 여유가 있어요.`}</p>`; },
       r:`그런데 한 대에 섞어 두면 서로 파일을 건드리거나 메모리를 다 써 버릴 수 있어요. 그래서 사이에 벽이 필요해요.`,
       scene:S=>{ const g=group(S.m), n=g.length, c=n===8?4:n, B=g.map((v,i)=>part("server","s"+i,(i%c-(c-1)/2)*140,n===8?(Math.floor(i/4)-.5)*150:0,{w:78+(8-n)*4,d:66+(8-n)*3,h:88+(8-n)*5,m:"acc",n:5,load:v/100,st:v>80?"busy":"ok",delay:i*30})); return {B,L:B.map((b,i)=>(n===8&&i>3?under:above)(b,g[i]+"%",{tone:g[i]>80?"bad":g[i]>30?"ok":"mute"}))}; }},
      {n:"가짜 컴퓨터",k:"직접 해보기",h:"기계 한 대에 집을 여러 채 지어요",
       b:`<p>프로그램으로 흉내 낸 컴퓨터를 <b>가상 머신</b>이라고 해요. 저마다 운영체제가 따로 있는 단독 주택이에요. 땅을 나눠 주는 쪽은 <b>하이퍼바이저</b>예요.</p>`,
       c:S=>ctl(picks("하이퍼바이저를 어디에 둘까요?","tp",["기계 바로 위","내 운영체제 위"],S.tp))+`<p>${S.tp?"내 컴퓨터에 프로그램처럼 설치해요. 쓰던 앱과 함께 쓸 수 있어서 연습용으로 좋아요.":"기계를 하이퍼바이저가 바로 다뤄요. 군더더기가 적어서 데이터센터에서 많이 써요."}</p>`,
       r:`앞의 것을 1형, 뒤의 것을 2형이라고 불러요. 요즘은 운영체제 안에 하이퍼바이저가 들어 있어서 딱 나누기 어려운 것도 있어요.`,
       scene:S=>{ const h=base(), os=S.tp?[part("pad","os",0,0,{z:54,w:300,d:150,h:28,text:"내 운영체제"})]:[], z=S.tp?84:54, hv=part("pad","hv",S.tp?-52:0,0,{z,w:S.tp?196:300,d:150,h:28,m:"sun",text:"하이퍼바이저"}), v=S.tp?[vm("v0",-100,z+30),vm("v1",0,z+30,{ui:"blank",text:"윈도우",fs:17}),part("laptop","app",104,0,{z,w:84,d:66,h:66,ui:"wait"})]:[vm("v0",-100,z+30),vm("v1",0,z+30,{ui:"blank",text:"윈도우",fs:17}),vm("v2",100,z+30,{ui:"blank",text:"리눅스",fs:17})]; return {B:[h,...os,hv,...v],L:[under(h,"진짜 기계 한 대"),above(v[0],"가상 머신",{tone:"sun"}),above(v[2],S.tp?"내가 쓰던 앱":"가상 머신",{tone:S.tp?"mute":"sun"})]}; }},
      {n:"가로채기",k:"직접 해보기",h:"진짜 컴퓨터인 줄 알게 해요",
       b:`<p>가상 머신 속 운영체제는 자기가 진짜 기계의 주인인 줄 알아요. 위험한 부탁을 하면 CPU가 멈추고 하이퍼바이저를 불러요.</p>`,
       c:S=>ctl(picks("가상 머신이 부탁해요","op",OPS.map(o=>o[0]),S.op))+`<p>${OPS[S.op][1]}</p>`,
       r:`요즘 CPU에는 이런 부탁을 알아서 붙잡아 주는 기능이 들어 있어요. 그래서 옛날처럼 명령을 하나하나 흉내 내지 않아도 돼요.`,
       scene:S=>{ const o=S.op, v=part("laptop","v0",-260,0,{w:120,d:92,h:92,ui:o===2?"blank":"web"}), hv=part("hub","hv",-20,95,{m:o?"sun":"steel",icon:"eye",w:110,d:100}), c=part("chip","cpu",130,-95,{m:o?"steel":"acc",w:100,d:100}), d=part("db","dk",220,95,{icon:"doc",st:o===1?"busy":"ok",m:o===1?"violet":"steel"}), x=-130; return {B:[v,hv,c,d],L:[under(v,o===2?"가상 머신만 꺼짐":"가상 머신",{tone:o===2?"bad":"mute"}),under(hv,"하이퍼바이저",{tone:o?"sun":"mute"}),above(c,"진짜 CPU",{dy:-68,tone:o?"mute":""}),under(d,"진짜 디스크")],W:[{...link(v,c,{at:x}),flow:o?null:go2(1)},{...link(v,hv,{at:x}),flow:o?go2(1.2,"bad"):null},{...link(hv,d),flow:o===1?go2(1.2,"acc"):null}]}; }},
      {n:"컨테이너",k:"직접 해보기",h:"보일러는 하나, 방은 여러 개",legend:"운영체제 하나 1GB, 프로그램 하나 200MB로 본 계산이에요.",
       b:`<p>집마다 보일러를 두지 않고 건물 하나를 방으로 나누면 어떨까요? <b>컨테이너</b>는 <b>커널 하나를 함께 쓰는</b> 방이에요.</p>`,
       c:S=>ctl(picks("무엇으로 나눌까요?","kd",["가상 머신","컨테이너"],S.kd)+range("몇 개를 켤까요?","cn",S.cn,1,20,1,S.cn+"개","1개","20개"))+`<p>${S.kd?`프로그램 몫만 더해져서 <b>${gb(200*S.cn)}</b>예요. 켤 때도 운영체제를 새로 켜지 않아 금방이에요.`:`하나마다 운영체제가 딸려 와서 <b>${gb(1200*S.cn)}</b>예요. 켤 때도 저마다 부팅을 해요.`}</p>`,
       r:`컨테이너는 가볍지만 커널에 구멍이 나면 옆방까지 위험해요. 가상 머신은 무겁지만 벽이 더 두꺼워요.`,
       scene:S=>{ const h=base({w:310,d:230,h:46}), k=S.kd, slab=part("pad","ker",0,0,{z:48,w:310,d:230,h:24,m:k?"sun":"steel",text:k?"함께 쓰는 커널 하나":"하이퍼바이저"}), B=[h,slab], X=i=>-120+(i%5)*60, Y=i=>-81+Math.floor(i/5)*54; seq(S.cn,i=>{ if(!k) B.push(part("bar","os"+i,X(i),Y(i),{z:74,w:44,d:40,h:42,m:"violet"})); B.push(part("bar","ap"+i,X(i),Y(i),{z:k?74:118,w:44,d:40,h:14,m:"green"})); }); return {B,L:[{id:"tot",x:0,y:-115,z:k?88:132,dy:-40,text:`${k?"컨테이너":"가상 머신"} ${S.cn}개 · ${gb(MEM[k]*S.cn)}`,tone:k?"ok":"sun"},under(h,k?"초록은 프로그램":"보라는 저마다의 운영체제")],V:[[0,-115,190]]}; }},
      {n:"이름 공간",k:"직접 해보기",h:"방 안에서는 옆방이 안 보여요",
       b:`<p>커널은 하나인데 방마다 <b>다른 목록</b>을 보여 줘요. 방 안의 프로그램은 자기가 1번인 줄 알아요. 이걸 <b>이름 공간</b>이라고 해요.</p>`,
       c:S=>ctl(picks("어디에서 볼까요?","fr",WHERE,S.fr))+`<p>${SEEN[S.fr].map(p=>`<b>${p[0]}번</b> ${p[1]}`).join("<br>")}</p><p>${S.fr?"옆방의 프로그램은 목록에 아예 없어요.":"밖에서는 모두 보여요. 방 A의 1번이 사실은 2101번이에요."}</p>`,
       r:`파일과 네트워크도 이렇게 나눠요. 그래서 방마다 80번 포트를 따로 쓸 수 있어요.`,
       scene:S=>{ const f=S.fr, B=[part("pad","bld",0,0,{w:470,d:240,h:12})], L=[], R=[["A",-115,[["웹","2101","1"],["일꾼","2102","2"]],"acc"],["B",130,[["웹","2230","1"]],"green"]]; R.forEach(([n,x,ps,m],i)=>{ const see=!f||f===i+1, w=i?170:240; B.push(part("pad","rm"+i,x,0,{z:14,w,d:180,h:12,m:see?(i?"teal":"sun"):"off"})); ps.forEach((p,j)=>{ const b=part("server","p"+i+j,x+(j-(ps.length-1)/2)*112,-6,{z:28,w:66,d:58,h:78,m:see?m:"off",st:see?"ok":"off"}); B.push(b); if(see) L.push(above(b,`${f?p[2]:p[1]}번 ${p[0]}`,{tone:"sun"})); }); L.push({id:"rn"+i,x,y:90,z:20,dy:44,text:see?"방 "+n:`방 ${n} (안 보여요)`,tone:"mute"}); }); return {B,L}; }},
      {n:"몫 정하기",k:"직접 해보기",h:"물을 혼자 다 쓰지 못하게",legend:"막대 하나는 10ms, 묶음 하나는 100ms예요. 할 일은 80ms예요.",
       b:`<p>방 하나가 CPU를 다 써 버리면 옆방이 굶어요. 그래서 <b>100ms마다 얼마까지</b> 쓸지 정해 둬요. 이 장치를 <b>cgroup</b>이라고 해요.</p>`,
       c:S=>{ const f=fin(S.q); return ctl(range("100ms 가운데 쓸 수 있는 시간","q",S.q,20,100,10,S.q+"ms","20ms","100ms"))+`<p>${f===JOB?"한 번에 끝나서 80ms가 걸렸어요.":`몫을 다 쓰면 다음 100ms까지 멈춰요. 80ms짜리 일이 <b>${f}ms</b> 만에 끝났어요.`}</p>`; },
       r:`CPU는 모자라면 기다리게 하면 돼요. 메모리는 넘으면 줄 곳이 없어서, 보통 그 방의 프로세스를 꺼 버려요.`,
       scene:S=>{ const f=fin(S.q)/10, q=S.q/10, B=seq(40,i=>{ const run=i<f&&i%10<q; return part("bar","t"+i,-268+i*12.4+Math.floor(i/10)*16,0,{w:10,d:64,h:run?84:i<f?26:4,m:run?"green":i<f?"bad":"off"}); }); return {B,L:[{id:"e",x:B[f-1].x+5,y:0,z:84,dy:-30,text:`${f*10}ms에 끝`,tone:f>8?"bad":"ok"},...seq(4,k=>({id:"k"+k,x:B[k*10+5].x,y:32,z:0,dy:30,text:`${k*100}ms~`,tone:"mute"}))]}; }},
      {n:"겹쳐 쌓기",k:"직접 해보기",h:"똑같은 층은 한 번만 저장해요",legend:"층의 크기는 예시고, 저장 공간은 그걸로 계산했어요.",
       b:`<p>컨테이너를 찍어 내는 틀을 <b>이미지</b>라고 해요. 파일을 층층이 쌓아 만들고, 아래층이 똑같으면 서로 함께 써요.</p>`,
       c:S=>ctl(range("서비스 수","cp",S.cp,1,8,1,S.cp+"개","1개","8개")+picks("내 코드를 어디에 쌓을까요?","ord",["맨 위","운영체제 바로 위"],S.ord))+`<p>${S.ord?`내 코드가 다르면 그 위층은 모두 새로 쌓아요. 모두 <b>${num(disk(S))}MB</b>예요.`:`서비스마다 5MB만 더해져요. 모두 <b>${num(disk(S))}MB</b>예요.`} 코드를 고치면 ${each(S.ord)}MB를 다시 만들어요.</p>`,
       r:`그래서 자주 바뀌는 것일수록 위에 쌓아요. 켜진 뒤에 바꾼 내용은 맨 위의 얇은 층에만 적어요.`,
       scene:S=>{ const c=cut(S.ord), B=[], L=[]; let z=0; ORD[S.ord].slice(0,c).forEach(i=>{ const [t,mb,h,m]=LAY[i]; B.push(part("pad","ly"+i,0,0,{z,w:400,d:120,h,m,text:`${t} ${mb}MB`,fs:15})); z+=h+2; }); seq(S.cp,k=>{ let u=z; ORD[S.ord].slice(c).forEach(i=>{ const h=LAY[i][2]; B.push(part("bar",`tw${k}_${i}`,-175+k*50,0,{z:u,w:40,d:84,h,m:LAY[i][3]})); u+=h+1; }); }); const top=B.at(-1); return {B,L:[{id:"mine",x:-175+(S.cp-1)*50,y:0,z:top.z+top.h,dy:-46,text:S.ord?`서비스마다 ${each(1)}MB`:"서비스마다 5MB",tone:S.ord?"bad":"ok"},under(B[0],`여기까지 함께 써요: ${share(S.ord)}MB`)],V:[[0,0,170]]}; }},
      {n:"알맞은 벽",k:"직접 해보기",h:"벽은 필요한 만큼만 두껍게",
       b:`<p>벽이 두꺼우면 안전하지만 무거워요. 이럴 때는 무엇이 어울릴지 골라 보세요.</p>`,
       c:S=>ctl(picks("무엇을 돌리나요?","cs",NEED.map(x=>x[0]),S.cs)+picks("어디에 넣을까요?","an",PICK,S.an))+`<p>${S.an<0?"어디에 넣을지 골라 보세요.":S.an===NEED[S.cs][1]?"<b>좋아요!</b> "+NEED[S.cs][2]:"<b>다시 생각해 봐요.</b> "+["이 일에는 너무 무거워요.",S.cs===0?"커널을 함께 쓰면 구멍이 났을 때 위험해요.":S.cs===1?"커널이 리눅스라 윈도우 앱은 바로 못 켜요.":"방까지 꾸밀 일은 아니에요.",S.cs===0?"벽이 거의 없어서 내 파일이 위험해요.":S.cs===1?"리눅스에서는 그냥 열리지 않는 앱이 많아요.":"서로 건드리고 자원을 다투기 쉬워요."][S.an]}</p>`,
       r:`둘을 겹쳐 쓰는 곳도 많아요. 클라우드에서는 가상 머신을 빌리고, 그 안에서 컨테이너를 여러 개 돌려요.`,
       scene:S=>{ const a=S.an, ok=a===NEED[S.cs][1], it=[["doc",{w:70,d:28,h:80,m:"bad"}],["laptop",{w:110,d:84,h:84,ui:"blank",text:"윈도우",fs:21}],["pad",{w:150,d:120,h:8}],["doc",{w:70,d:28,h:80}]][S.cs], t=part(it[0],"it"+S.cs,-215,0,it[1]), h=part("server","host",110,0,{w:200,d:160,h:70,n:2}), B=[t,h,...(S.cs===2?seq(12,i=>part("pack","sv"+i,-265+(i%4)*33,-34+Math.floor(i/4)*34,{z:9,w:25,d:25,h:20,m:["sun","acc","green","violet"][(i*7+3)%4]})):[])], z=72; if(a===0) B.push(part("safe","wall",110,0,{z,w:130,d:110,h:112,icon:"lock",m:"violet"})); if(a===1) B.push(part("pad","ker",110,0,{z,w:190,d:150,h:18,m:"sun"}),...seq(4,i=>part("pack","bx"+i,68+(i%2)*84,-34+Math.floor(i/2)*68,{z:z+20,w:62,d:50,h:42,m:"acc"}))); if(a===2) B.push(part("doc","file",110,0,{z,w:60,d:26,h:74})); return {B,L:[under(t,NEED[S.cs][0]),under(h,"컴퓨터"),...(a<0?[]:[{id:"a",x:110,y:0,z:z+(a===1?62:a?74:112),dy:-34,text:PICK[a]+(ok?" 좋아요!":" 글쎄요"),tone:ok?"ok":"bad"}])],W:[{...link(t,h),flow:go2(1.4,a<0?"sun":ok?"green":"bad")}],V:[[110,0,205]]}; }}
    ]};
})();

const POWER=(()=>{
  const flat=(b,t,o={})=>above(b,t,{dy:-(b.w+b.d)/4-18,...o}), hr=v=>v>=10?num(v)+"시간":(Math.round(v*10)/10)+"시간", W1=v=>(Math.round(v*10)/10)+"W";
  // 노트북 전지 50Wh. CPU는 일할 때 15W, 쉴 때 0.5W
  const cpuW=S=>S.sl?S.b/100*15+(1-S.b/100)*.5:15;
  // 잠의 깊이: [이름, 자는 동안 전력(W), 다시 깨는 데 드는 에너지(µJ), 깨는 시간(µs)]
  const NAP=[["선잠",1,4,2],["낮잠",.4,100,50],["깊은 잠",.05,1600,800]], GAPS=[20,100,500,1000,5000,20000,100000], us=v=>v>=1000?v/1000+"ms":v+"µs", nap=k=>NAP.map(n=>n[1]*GAPS[k]+n[2]), low=a=>a.indexOf(Math.min(...a));
  // 전력은 빠르기 × 전압의 제곱. 빠를수록 전압도 높아야 해요. 4GHz에서 20W
  const volt=f=>.55+.15*f, pw=f=>20*f*volt(f)**2/(4*volt(4)**2), job=f=>4/f, FS=[1,1.5,2,2.5,3,3.5,4];
  const REST=[.5,6], whole=(f,r)=>(pw(f)+REST[r])*job(f), bestF=r=>low(FS.map(f=>whole(f,r)));
  // 1분 동안 여섯 앱이 저마다 깨워요. 봐주는 시간 안에서 뒤로 미뤄 겹쳐요
  const TM=[[5,0],[7,2],[10,3],[12,5],[15,8],[20,11]], calls=TM.flatMap(([p,s])=>{ const o=[]; for(let t=s;t<60;t+=p) o.push(t); return o; }).sort((a,b)=>a-b);
  const wake=memo(sl=>{ const at=[]; for(const t of calls){ const l=at.at(-1); if(l&&t<=l.t) l.n++; else at.push({t:t+sl,n:1}); } return at; });
  // 휴대폰 전지 15Wh = 54,000J. 무선은 한 번 깨면 10초쯤 1W로 켜져 있어요
  const EV=[[288,"5분마다"],[96,"15분마다"],[24,"1시간마다"],[0,"알림만"]], radio=S=>S.ev===3?100:EV[S.ev][0]*S.ap, day=S=>radio(S)*10/54000*100;
  // 뜨거워지면 빠르기를 낮추기. 1초마다 계산해요
  const heat=memo(fan=>{ const R=fan?2.6:4.6, out=[]; let T=30, f=4; for(let t=0;t<600;t++){ T+=(pw(f)*R-(T-25))/70; if(T>90) f=Math.max(1,f-.1); else if(T<87) f=Math.min(4,f+.05); out.push({T,f}); } return out; });
  // [이름, 계산(W), 통신과 위치(W)]
  const DO=[["읽기",.3,.1],["동영상",.6,.5],["게임",3.2,.3],["길 찾기",1,1.2]], scr=S=>.3+S.br/100*1.4, sum=S=>scr(S)+DO[S.dd][1]+DO[S.dd][2]+.2;
  return {id:"power",title:"배터리를 아끼는 법",sub:"달리기와 똑같아요. 언제 뛰고 언제 쉬느냐가 중요해요.",legend:SIM,key:"배터리 전력 유휴 C-state DVFS race to idle 타이머 합치기 백그라운드 푸시 발열 스로틀링",
    init:()=>({step:0,b:10,sl:0,g:3,f:4,rs:0,sk:0,ap:5,ev:0,fan:0,tm:29,br:60,dd:0}),
    goals:[["할 일이 없으면 잠자기",0],["얼마나 깊이 잘까",1],["천천히 돌면 덜 먹기",2],["빨리 끝내고 자기",3],["깨우는 일 모으기",4],["뒤에서 도는 앱",5],["뜨거우면 느려지기",6],["무엇이 배터리를 먹나",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["CPU 전력",W1(cpuW(S)),0],["버티는 시간",hr(50/cpuW(S)),1]]; if(s===1) return [["쉬는 시간",us(GAPS[S.g]),0],["가장 아끼는 잠",NAP[low(nap(S.g))][0],1]]; if(s===2) return [["전력",W1(pw(S.f)),0],["걸린 시간",job(S.f).toFixed(1)+"초",0],["쓴 에너지",(pw(S.f)*job(S.f)).toFixed(0)+"J",1]];
      if(s===3) return [["모두 쓴 에너지",whole(S.f,S.rs).toFixed(0)+"J",1],["가장 아끼는 빠르기",FS[bestF(S.rs)]+"GHz",0]]; if(s===4) return [["부탁",calls.length+"번",0],["실제로 깬 횟수",wake(S.sk).length+"번",1]]; if(s===5) return [["하루에 켜진 횟수",num(radio(S))+"번",0],["쓴 배터리",(Math.round(day(S)*10)/10)+"%",1]];
      if(s===6){ const h=heat(S.fan)[S.tm*20+19]; return [["온도",num(h.T)+"도",h.T>86?1:0],["빠르기",h.f.toFixed(1)+"GHz",1]]; } return [["모두 합친 전력",W1(sum(S)),0],["버티는 시간",hr(15/sum(S)),1]]; },
    steps:[
      {n:"쉴 때는 자기",k:"직접 해보기",h:"할 일이 없으면 앉아서 쉬어요",legend:"배터리 50Wh, 일할 때 15W, 쉴 때 0.5W로 CPU만 계산했어요.",
       b:`<p>다음 일을 기다리며 제자리에서 계속 뛰면 지쳐요. 운영체제는 할 일이 없으면 CPU를 <b>재우고</b>, 신호가 오면 깨워요.</p>`,
       c:S=>ctl(picks("일이 없을 때","sl",["제자리 뛰기","앉아서 쉬기"],S.sl)+range("일하는 시간의 비율","b",S.b,5,100,5,S.b+"%","한가함","쉴 틈 없음"))+`<p>${S.sl?S.b===100?"쉴 틈이 없어서 재울 수가 없어요. <b>"+hr(50/15)+"</b>이에요.":`쉴 때마다 재워서 <b>${hr(50/cpuW(S))}</b>을 버텨요.`:`일이 있든 없든 15W를 써요. 겨우 <b>${hr(50/15)}</b>이에요.`}</p>`,
       r:`글을 읽거나 쓸 때 CPU는 대부분 놀아요. 그래서 얼마나 잘 재우느냐가 배터리 시간을 크게 바꿔요.`,
       scene:S=>{ const w=cpuW(S), lv=Math.max(0,1-3*w/50), l=part("laptop","me",-230,0,{w:128,d:98,h:98,ui:"blank",text:S.sl&&S.b<100?"z z z":"!"}), c=part("chip","cpu",-10,0,{w:110,d:110,m:S.sl?(S.b>50?"sun":"acc"):"bad"}), b=part("osBattery","bat",200,0,{w:100,d:100,h:150,lv}); return {B:[l,c,b],L:[under(l,`일하는 시간 ${S.b}%`),flat(c,`평균 ${W1(w)}`,{tone:S.sl?"sun":"bad"}),above(b,`3시간 뒤 ${Math.round(lv*100)}%`,{tone:lv>.5?"ok":lv>.2?"sun":"bad"})],W:[{...link(b,c),flow:go2(S.sl?3:1,S.sl?"sun":"bad",S.sl?1+Math.round(S.b/40):5)},link(c,l)]}; }},
      {n:"잠의 깊이",k:"직접 해보기",h:"푹 자면 일어나기 힘들어요",legend:"전력과 깨는 비용은 설명을 위해 만든 예시예요. 막대는 쉬는 동안 쓴 에너지예요.",
       b:`<p>CPU의 잠도 깊이가 여러 가지예요. 깊이 잘수록 전기를 덜 쓰지만, <b>깨어날 때 힘과 시간</b>이 더 들어요.</p>`,
       c:S=>{ const k=low(nap(S.g)); return ctl(range("다음 일까지 쉬는 시간","g",S.g,0,6,1,us(GAPS[S.g]),"20µs","100ms"))+`<p>${us(GAPS[S.g])}를 쉴 때는 <b>${NAP[k][0]}</b>이 가장 아껴요. ${["금방 또 일해야 하니 깊이 자면 손해예요.","적당히 자고 적당히 일어나요.","오래 쉬니 일어나는 힘이 아깝지 않아요."][k]}</p>`; },
       r:`운영체제는 지난 기록과 다음 알람을 보고 얼마나 쉴지 짐작해서 잠의 깊이를 골라요. 이런 단계를 <span style="white-space:nowrap">C-state</span>라고 해요.`,
       scene:S=>{ const a=nap(S.g), mx=Math.max(...a), k=low(a), B=[], L=[]; NAP.forEach((n,i)=>{ const x=-190+i*190, c=part("chip","c"+i,x,95,{w:88,d:88,m:i===k?"sun":["acc","violet","steel"][i],text:["z","zz","zzz"][i],fs:26}), b=part("bar","b"+i,x,-45,{w:76,d:70,h:Math.max(5,a[i]/mx*140),m:i===k?"green":"steel",grow:1}); B.push(b,c); L.push(above(b,a[i]>=1000?`${num1(a[i]/1000)}mJ`:`${num(a[i])}µJ`,{tone:i===k?"ok":"mute"}),under(c,n[0],{tone:i===k?"sun":"mute"})); }); return {B,L,V:[[0,-45,170]]}; }},
      {n:"천천히 돌기",k:"직접 해보기",h:"두 배 빠르면 힘은 네 배 가까이",legend:"전력은 빠르기 × 전압의 제곱으로 계산했어요. 4GHz에서 20W예요.",
       b:`<p>전속력으로 뛰면 숨이 훨씬 가빠요. CPU도 빨리 돌리려면 <b>전압까지</b> 높여야 해서, 전력이 빠르기보다 훨씬 가파르게 늘어요.</p>`,
       c:S=>{ const p=pw(S.f)/pw(4), e=p*4/S.f; return ctl(range("빠르기","f",S.f,1,4,.5,S.f+"GHz","1GHz","4GHz"))+`<p>${S.f===4?"가장 빨리 끝나지만 전력이 20W예요. 조금 늦춰 보세요.":`시간은 전속력의 ${num1(4/S.f)}배지만 전력은 <b>${pct(p)}</b>뿐이에요. 일 하나에 쓴 에너지도 ${pct(e)}로 줄어요.`}</p>`; },
       r:`전압이 빠르기에 딱 비례하면 전력은 세제곱으로 늘어요. 실제로는 전압을 끝없이 낮출 수 없어서 그보다 덜해요. 이걸 DVFS라고 해요.`,
       scene:S=>{ const f=S.f, c=part("chip","cpu",-245,0,{w:110,d:110,m:f>3?"bad":f>2?"sun":"acc"}), B=[["시간",job(f)*38,job(f).toFixed(1)+"초","steel"],["전력",pw(f)*7.6,W1(pw(f)),"bad"],["에너지",pw(f)*job(f)*7.6,(pw(f)*job(f)).toFixed(0)+"J","green"]].map(([t,h,v,m],i)=>({...part("bar","g"+i,-60+i*140,0,{w:78,d:72,h,m,grow:1}),t,v})); return {B:[c,...B],L:[flat(c,f+"GHz",{tone:"sun"}),...B.map((b,i)=>above(b,b.v,{tone:["mute","bad","ok"][i]})),...B.map(b=>({...under(b,b.t),id:"t"+b.id}))],V:[[80,0,170]]}; }},
      {n:"끝내고 자기",k:"직접 해보기",h:"가장 느리게가 늘 좋을까요?",legend:"위쪽 회색은 켜 둔 나머지 부품, 아래쪽은 CPU가 쓴 에너지예요.",
       b:`<p>일하는 동안에는 메모리와 회로 같은 <b>나머지 부품</b>도 켜 둬야 해요. 느리게 하면 그것들이 오래 켜져 있어요.</p>`,
       c:S=>{ const b=FS[bestF(S.rs)]; return ctl(range("빠르기","f",S.f,1,4,.5,S.f+"GHz","1GHz","4GHz")+picks("나머지 부품이 쓰는 전력","rs",["적음 0.5W","많음 6W"],S.rs))+`<p>${S.f===b?"<b>여기가 가장 아껴요.</b>":S.f<b?"너무 느려서 나머지 부품이 오래 켜져 있어요.":"CPU가 전력을 너무 많이 써요."} ${S.rs?"켜 두는 값이 비싸면 조금 서둘러 끝내고 자요.":"켜 두는 값이 싸면 천천히 해요."}</p>`; },
       r:`빨리 끝내고 자는 방법을 race to idle이라고 해요. 어느 쪽이 나은지는 기계와 일마다 달라서, 운영체제가 둘을 섞어 써요.`,
       scene:S=>{ const k=FS.indexOf(S.f), bk=bestF(S.rs), B=[]; FS.forEach((f,i)=>{ const x=-240+i*80, a=pw(f)*job(f)*5.4, r=REST[S.rs]*job(f)*5.4; B.push(part("bar","c"+i,x,0,{w:56,d:60,h:a,m:i===bk?"green":i===k?"sun":"acc"}),part("bar","r"+i,x,0,{z:a,w:56,d:60,h:r,m:"steel"})); }); const t=i=>B[i*2+1]; return {B,L:[above(t(k),`${S.f}GHz · ${whole(S.f,S.rs).toFixed(0)}J`,{tone:k===bk?"ok":"sun"}),...(k===bk?[]:[{id:"best",x:B[bk*2].x+28,y:30,z:0,dy:36,text:"가장 아껴요",tone:"ok"}])],V:[[-240,0,180],[240,0,150]]}; }},
      {n:"모아서 깨우기",k:"직접 해보기",h:"한 번 깬 김에 다 해요",legend:"1분을 60칸으로 그렸어요. 막대가 높으면 여러 부탁을 한꺼번에 한 거예요.",
       b:`<p>앱 여섯 개가 저마다 “5초마다 깨워 줘”, “7초마다 깨워 줘” 해요. 조금 늦어도 되는 부탁은 <b>미뤄서 겹치면</b> 푹 잘 수 있어요.</p>`,
       c:S=>{ const n=wake(S.sk).length; return ctl(range("얼마나 늦어도 될까요?","sk",S.sk,0,8,1,S.sk+"초","정확히","8초까지"))+`<p>부탁은 ${calls.length}번인데 <b>${n}번</b>만 깼어요. ${S.sk?`평균 ${num1(60/n)}초씩 이어서 자요.`:"같은 순간에 겹친 것만 함께 했어요."}</p>`; },
       r:`타이머 합치기라고 해요. 앱은 “몇 초쯤 늦어도 돼요”라고 알려 주면 돼요. 알람 시계처럼 꼭 제때 울려야 하는 것은 미루지 않아요.`,
       scene:S=>{ const a=wake(S.sk), B=seq(68,i=>{ const e=a.find(x=>x.t===i); return part("bar","t"+i,-270+i*8,0,{w:7,d:66,h:e?22+e.n*17:3,m:e?(e.n>1?"green":"sun"):"steel"}); }), big=a.reduce((p,q)=>q.n>p.n?q:p), c=part("clock","ck",-250,-140,{w:80,d:80,h:92,t:a.length/30}); return {B:[...B,c],L:[above(c,`1분에 ${a.length}번 깸`,{tone:"sun"}),above(B[big.t],`${big.n}개를 한 번에`,{tone:"ok"}),{id:"z",x:200,y:33,z:0,dy:36,text:"낮은 칸은 자는 때",tone:"mute"}],V:[[0,0,140]]}; }},
      {n:"뒤에서 도는 앱",k:"직접 해보기",h:"무선을 켜면 한동안 안 꺼져요",legend:"배터리 15Wh, 한 번 켜지면 10초 동안 1W로 본 계산이에요. 알림은 하루 100번이에요.",
       b:`<p>앱이 “새 소식 있어요?” 물을 때마다 무선 장치가 켜져요. 다 묻고도 <b>몇 초는 켜진 채</b>예요.</p>`,
       c:S=>ctl(range("뒤에서 도는 앱","ap",S.ap,1,10,1,S.ap+"개","1개","10개")+picks("새 소식 확인","ev",EV.map(e=>e[1]),S.ev))+`<p>하루에 배터리의 <b>${(Math.round(day(S)*10)/10)}%</b>를 써요. ${S.ev===3?"운영체제가 알림을 한곳에서 받아 줘서 앱이 늘어도 그대로예요.":day(S)>20?"화면을 안 켜도 이만큼 닳아요.":S.ap===1?"앱이 늘면 그만큼 더 닳아요.":S.ev===2?"덜 닳는 대신 소식을 늦게 알아요.":"앱 하나하나는 작아도 모이면 커요."}</p>`,
       r:`그래서 휴대폰은 안 쓰는 앱을 재우고, 새 소식 확인은 한꺼번에 하게 모아요.`,
       scene:S=>{ const push=S.ev===3, p=part("phone","ph",-60,0,{w:84,d:40,h:140,icon:push?"bell":"loop"}), e=part("edge","tw",-275,0,{w:104,d:86,h:112}), b=part("osBattery","bat",130,-85,{w:92,d:92,h:134,lv:1-day(S)/100}), a=seq(S.ap,i=>part("pack","a"+i,70+(i%5)*48,75+Math.floor(i/5)*48,{w:36,d:36,h:26,m:push?"steel":["sun","acc","green","violet","card"][i%5]})); return {B:[e,p,b,...a],L:[under(e,"기지국"),above(b,`하루에 ${(Math.round(day(S)*10)/10)}% 씀`,{tone:day(S)>20?"bad":day(S)>5?"sun":"ok"}),{id:"ap",x:70+(Math.min(S.ap,5)-1)*24,y:S.ap>5?123:75,z:0,dy:48,text:push?`앱 ${S.ap}개는 자요`:`앱 ${S.ap}개가 저마다 물어요`,tone:"mute"}],W:[{...link(p,e),flow:push?go2(2.6,"green",1):go2(1.2,"bad",Math.min(6,1+Math.round(radio(S)/250)))}]}; }},
      {n:"뜨거우면",k:"직접 해보기",h:"처음엔 빠르다가 점점 느려져요",legend:"막대는 빠르기, 한 칸은 20초예요. 90도를 넘으면 늦추는 모형이에요.",
       b:`<p>온 힘으로 달리면 몸이 뜨거워져요. CPU는 너무 뜨거우면 망가질 수 있어서, 온도를 재다가 <b>스스로 빠르기를 낮춰요.</b></p>`,
       c:S=>{ const h=heat(S.fan)[S.tm*20+19], end=heat(S.fan).at(-1).f, cap=heat(S.fan).some(x=>x.f<3.9); return ctl(picks("식히는 바람","fan",["없음","있음"],S.fan)+range("지난 시간","tm",S.tm,0,29,1,Math.floor((S.tm+1)*20/60)+"분 "+(S.tm+1)*20%60+"초","시작","10분"))+`<p>지금 ${num(h.T)}도, <b>${h.f.toFixed(1)}GHz</b>예요. ${!cap?"바람이 열을 실어 가서 끝까지 전속력이에요.":h.f>3.9?"아직은 버틸 만해요.":`열이 갇혀서 전속력의 ${Math.round(end/4*100)}%쯤으로 늦춰요.`}</p>`; },
       r:`이걸 스로틀링이라고 해요. 얇은 휴대폰으로 게임을 오래 하면 화면이 버벅이는 까닭 가운데 하나예요.`,
       scene:S=>{ const a=heat(S.fan), v=seq(30,i=>a[i*20+19]), wall=part("bar","wall",0,-58,{w:542,d:8,h:148,m:"steel"}), B=v.map((h,i)=>part("bar","h"+i,-261+i*18,0,{w:15,d:60,h:h.f*36,m:i===S.tm?"sun":h.f<3.9?"bad":"acc",grow:1})); return {B:[wall,...B],L:[above(B[S.tm],`${num(v[S.tm].T)}도 · ${v[S.tm].f.toFixed(1)}GHz`,{tone:"sun"}),{id:"full",x:S.tm<14?170:-170,y:-58,z:148,dy:-26,text:"전속력 4GHz",tone:"mute"}]}; }},
      {n:"누가 먹었나",k:"직접 해보기",h:"배터리를 먹는 것은 따로 있어요",legend:"배터리 15Wh인 휴대폰의 예시예요. 전력은 어림값이에요.",
       b:`<p>아끼려면 먼저 <b>누가 많이 먹는지</b> 봐야 해요. 하는 일과 화면 밝기를 바꿔 보세요.</p>`,
       c:S=>{ const p=[scr(S),DO[S.dd][1],DO[S.dd][2]], k=argmax(p); return ctl(picks("하는 일","dd",DO.map(d=>d[0]),S.dd)+range("화면 밝기","br",S.br,0,100,10,S.br+"%","어둡게","밝게"))+`<p>가장 많이 먹는 것은 <b>${["화면","계산","통신과 위치"][k]}</b>이에요. ${[S.br?"밝기를 낮추면 버티는 시간이 바로 늘어나요.":"이미 가장 어두워요. 다 봤으면 화면을 끄는 게 좋아요.",S.dd===2?"밝기를 낮춰도 조금만 늘어나요. 그림 품질을 낮추는 편이 나아요.":"화면이 어두워서 이제는 계산이 앞서요.","신호가 약한 곳에서는 더 많이 먹어요."][k]}</p>`; },
       r:`설정의 배터리 화면에서 앱마다 얼마나 썼는지 볼 수 있어요. 짐작보다 그 숫자를 먼저 보세요.`,
       scene:S=>{ const d=DO[S.dd], p=[["화면",scr(S),"sun"],["계산",d[1],"acc"],["통신과 위치",d[2],"violet"]], mx=argmax(p.map(x=>x[1])), ph=part("phone","ph",-255,0,{w:84,d:40,h:146,icon:["doc","play","star","globe"][S.dd]}), B=p.map(([t,v,m],i)=>({...part("bar","e"+i,-95+i*120,0,{w:70,d:66,h:v*46,m,grow:1}),t,v})), b=part("osBattery","bat",270,0,{w:88,d:88,h:128,lv:Math.max(0,1-3*sum(S)/15)}); return {B:[ph,...B,b],L:[under(ph,d[0]),...B.map((x,i)=>above(x,W1(x.v),{tone:i===mx?"bad":"mute"})),...B.map((x,i)=>({...under(x,x.t),id:"n"+i})),above(b,hr(15/sum(S)),{tone:15/sum(S)>6?"ok":"bad"})],V:[[0,0,160]]}; }}
    ]};
})();

const SLOW=(()=>{
  const flat=(b,t,o={})=>above(b,t,{dy:-(b.w+b.d)/4-18,...o}), WHO=["CPU","메모리","디스크","통신"];
  // 용의자 넷: 부품 그림
  const who=(i,x,y,o={})=>part(...[["chip","u0",x,y,{w:92,d:92,m:"acc",text:"CPU",fs:22}],["drawers","u1",x,y,{w:92,d:60,h:92,r:4,c:2,m:"teal"}],["db","u2",x,y,{w:88,d:88,h:78,m:"violet"}],["hub","u3",x,y,{w:96,d:84,h:32,icon:"globe",m:"green"}]][i].map((v,k)=>k===4?{...v,...o}:v));
  const LOOK=[["일한 시간의 비율","차례를 기다리는 일의 수","열이 나서 느려졌나"],["쓰고 있는 양","디스크로 내보내는 양(스왑)","모자라서 꺼진 프로그램"],["읽고 쓴 시간의 비율","기다리는 부탁의 수와 시간","읽기 실패 기록"],["1초에 오간 양","못 보내고 쌓인 양","다시 보낸 횟수"]];
  // 부하 평균: 코어 4개, 5분부터 15분까지 일 8개가 돌아요. 5초마다 옛 값을 조금씩 잊어요
  const LOAD=(()=>{ const o=[[0,0,0]], v=[.5,.5,.5]; for(let i=1;i<=360;i++){ const t=i/12, n=t>5&&t<=15?8:.5; [1,5,15].forEach((m,k)=>{ const e=Math.exp(-5/60/m); v[k]=v[k]*e+n*(1-e); }); if(i%12===0) o.push([...v]); } o[0]=[.5,.5,.5]; return o; })();
  // 화면 하나: 계산 10ms, 디스크 부탁 20번 × 9ms, 네트워크 10ms
  const FIX=[["그대로",10,180],["CPU 2배 빠르게",5,180],["디스크 2배 빠르게",10,90],["부탁을 2번으로",10,18]], all=f=>f[1]+f[2]+10;
  const CLUE=[
    {t:"영상 바꾸기",v:["99%","절반 비었음","3%","조금"],a:0,why:"코어 4개에 일이 12개나 줄 서 있어요. 나머지는 한가해요."},
    {t:"탭 40개",v:["20%","거의 꽉 참","95%","조금"],a:1,why:"메모리가 모자라 디스크로 옮기느라(스왑) 함께 바빠졌어요. 디스크는 <b>휘말린 쪽</b>이에요."},
    {t:"파일 백업",v:["12%","절반 비었음","100%","조금"],a:2,why:"메모리는 넉넉한데 디스크 앞에만 줄이 길어요. 여기저기 흩어진 파일을 읽느라 바빠요."},
    {t:"사진 올리기",v:["6%","절반 비었음","8%","한계까지"],a:3,why:"컴퓨터 안은 모두 놀아요. 올려 보내는 길이 꽉 찼어요."}];
  // 표본 뽑기: 진짜 비율에서 n번 엿보기
  const FN=[["글꼴 찾기",.45],["선 긋기",.25],["압축 풀기",.2],["나머지",.1]], NS=[10,30,100,300,1000,3000], peek=memo(k=>{ const r=rng(33), c=[0,0,0,0]; for(let i=0;i<NS[k];i++){ let u=r(), j=0; while(j<3&&(u-=FN[j][1])>0) j++; c[j]++; } return c.map(x=>x/NS[k]); }), off=k=>Math.max(...peek(k).map((v,i)=>Math.abs(v-FN[i][1])));
  // 불꽃 그래프: [이름, 시작 %, 너비 %, 층, 직접 쓴 몫이 있는 함수면 번호]
  const FL=[["프로그램 전체 100%",0,100,0,-1],["화면 그리기 70%",0,70,1,-1],["자료 읽기 22%",70,22,1,-1],["기록",92,8,1,3],["글꼴 찾기 45%",0,45,2,0],["선 긋기 20%",45,20,2,1],["압축 풀기",70,18,2,2]], HOT=[["글꼴 찾기",45],["선 긋기",20],["압축 풀기",18],["기록",8]];
  // 고치기 전과 뒤를 재기: 원래 1초, 잴 때마다 8%쯤 흔들려요. A는 10% 빠르게, B는 6% 느리게 해요
  const TRUE=[.9,1.06,.9*1.06], TRY=[1,3,10,30,100], trial=memo((w,k)=>{ const r=rng(60+w), g=()=>{ let s=0; for(let i=0;i<12;i++) s+=r(); return s-6; }; return seq(14,()=>{ let a=0, b=0; for(let i=0;i<TRY[k];i++){ a+=1+g()*.08; b+=TRUE[w]*(1+g()*.08); } return b/a; }); });
  const CURE=[
    [["쓸데없는 계산 빼기","불꽃 그래프에서 넓은 곳부터 고쳐요."],["나눠 하기, 미리 하기","코어에 나누거나 한가할 때 미리 해 둬요."],["더 빠른 CPU","나눌 수 없는 일이라면 코어 수보다 코어 하나의 빠르기를 봐요."]],
    [["안 쓰는 것 닫기","계속 늘기만 하는 프로그램이 있으면 새는 곳을 고쳐요."],["조금씩 읽어 쓰기","큰 파일을 통째로 올리지 않고 나눠 읽어요."],["메모리 늘리기","스왑이 자주 일어나는 컴퓨터라면 효과가 커요."]],
    [["부탁 줄이기","여러 번 읽을 것을 한 번에 모아 읽어요."],["기억해 두기","자주 읽는 것은 메모리에 남겨 둬요(캐시)."],["더 빠른 디스크","하드디스크를 SSD로 바꾸면 여기저기 읽기가 크게 빨라져요."]],
    [["작게 줄여 보내기","압축하고, 바뀐 것만 보내요."],["왕복 줄이기","여러 부탁을 한 번에 보내고, 받은 것은 남겨 둬요."],["더 넓은 회선","길이 꽉 찼을 때만 도움이 돼요. 멀어서 느린 것은 그대로예요."]]];
  return {id:"slow",title:"느릴 때 들여다보기",sub:"탐정처럼 하나씩 증거를 모아 범인을 찾아요.",legend:EX,key:"성능 병목 부하 평균 load average iowait 프로파일러 불꽃 그래프 flame graph USE 측정 최적화",
    init:()=>({step:0,rs:0,tm:8,fx:0,cs:0,gu:-1,n:2,hot:0,w:0,rp:0,cr:0,rx:0}),
    enter:S=>{ S.gu=-1; }, changed:(S,k)=>{ if(k==="cs") S.gu=-1; },
    goals:[["네 가지 자원부터 보기",0],["부하 평균 읽기",1],["CPU는 노는데 느린 까닭",2],["증거로 범인 찾기",3],["엿보기로 시간 재기",4],["불꽃 그래프 읽기",5],["하나씩 바꾸고 다시 재기",6],["처방의 순서",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["살펴보는 곳",WHO[S.rs],1]]; if(s===1) return LOAD[S.tm].map((v,i)=>[[1,5,15][i]+"분 평균",v.toFixed(1),i?0:1]); if(s===2) return [["화면 하나",all(FIX[S.fx])+"ms",1],["CPU 사용률",Math.round(FIX[S.fx][1]/all(FIX[S.fx])*100)+"%",0]]; if(s===3) return CLUE[S.cs].v.map((v,i)=>[WHO[i],v,0]);
      if(s===4) return [["엿본 횟수",num(NS[S.n])+"번",0],["가장 많이 빗나간 곳",(Math.round(off(S.n)*1000)/10)+"%p",1]]; if(s===5) return [["고친 곳",HOT[S.hot][0],0],["걸린 시간",`100 → ${100-HOT[S.hot][1]/2}`,1]]; if(s===6){ const a=trial(S.w,S.rp); return [["한 번에 잰 횟수",TRY[S.rp]+"번",0],["거꾸로 나온 실험",a.filter(x=>x>1!==TRUE[S.w]>1).length+" / 14",1]]; }
      return [["범인",WHO[S.cr],0],["드는 돈",["거의 없음","조금","많음"][S.rx],1]]; },
    steps:[
      {n:"네 용의자",k:"직접 해보기",h:"느리면 네 곳부터 살펴봐요",
       b:`<p>탐정은 짐작으로 범인을 찍지 않아요. 네 용의자 <b>CPU, 메모리, 디스크, 통신(네트워크)</b>을 똑같이 살펴봐요.</p>`,
       c:S=>ctl(picks("누구를 살펴볼까요?","rs",WHO,S.rs))+table(["물어볼 것","볼 숫자"],[["얼마나 바빠?",LOOK[S.rs][0]],["줄이 섰어?",LOOK[S.rs][1]],["탈이 났어?",LOOK[S.rs][2]]]),
       r:`이 세 물음을 USE 방법이라고 해요. 작업 관리자나 top에서 많이 볼 수 있어요.`,
       scene:S=>{ const B=[], L=[]; seq(4,i=>{ const x=-225+i*150, on=i===S.rs, b=who(i,x,70,on?{m:"sun"}:{}); B.push(b); L.push(under(b,WHO[i],{tone:on?"sun":"mute"})); }); const m=part("monitor","mo",-225+S.rs*150,-90,{w:150,d:60,h:124,data:seq(24,i=>.45+.28*Math.sin(i*.9+S.rs)+.12*Math.sin(i*2.3))}), d=part("person","tec",-225+S.rs*150+(S.rs>2?-120:120),-90,{w:44,d:44,h:66,m:"card"}); return {B:[m,d,...B],L:[...L,above(d,"탐정",{tone:"mute"})],W:[{...link(B[S.rs],m),flow:go2(1.4)}],V:[[-300,-120,130],[290,-120,130]]}; }},
      {n:"부하 평균",k:"직접 해보기",h:"일하거나 줄 선 일은 몇 개일까요?",legend:"리눅스가 쓰는 식으로 계산했어요. 뒤의 벽은 코어 수 4예요.",
       b:`<p>코어 4개인 컴퓨터에 5분부터 15분까지 일 8개가 몰렸어요. <b>부하 평균</b>은 일하는 중이거나 기다리는 일의 수를 부드럽게 이은 값이에요.</p>`,
       c:S=>{ const [a,b,c]=LOAD[S.tm]; return ctl(range("시각","tm",S.tm,0,30,1,S.tm+"분","0분","30분"))+`<p>1분, 5분, 15분 평균이 <b>${a.toFixed(1)}, ${b.toFixed(1)}, ${c.toFixed(1)}</b>이에요. ${a>4.2?"코어 4개보다 많으니 줄이 섰어요.":"코어 4개로 다 할 수 있어요."} ${a>c+.3?"1분이 15분보다 크니 요즘 바빠졌어요.":a<c-.3?"1분이 더 작으니 고비는 지났어요.":"셋이 비슷하니 큰 변화가 없어요."}</p>`; },
       r:`숫자만 보지 말고 코어 수와 견줘요. 리눅스는 디스크를 기다리는 일도 함께 세어서, CPU가 놀아도 부하 평균이 높을 수 있어요.`,
       scene:S=>{ const wall=part("bar","wall",0,-58,{w:530,d:8,h:4*19,m:"steel"}), B=LOAD.map((v,i)=>part("bar","l"+i,-255+i*17,0,{w:14,d:60,h:Math.max(3,v[0]*19),m:i===S.tm?"sun":v[0]>4?"bad":"acc",grow:1})), at=B[S.tm]; return {B:[wall,...B],L:[above(at,`${S.tm}분 · ${LOAD[S.tm][0].toFixed(1)}`,{tone:"sun"}),{id:"w",x:S.tm>18?-215:215,y:-58,z:76,dy:-26,text:"코어 4개",tone:"mute"}],V:[[0,0,170]]}; }},
      {n:"노는데 느려요",k:"직접 해보기",h:"일하는 시간보다 기다리는 시간",legend:"화면 하나를 만드는 시간의 예시예요. 빨강은 디스크, 초록은 CPU, 회색은 통신이에요.",
       b:`<p>CPU 사용률은 5%뿐인데 화면 하나에 200ms가 걸려요. CPU는 게으른 게 아니라 <b>디스크의 답을 기다리는</b> 중이에요.</p>`,
       c:S=>{ const f=FIX[S.fx], t=all(f); return ctl(picks("무엇을 바꿔 볼까요?","fx",FIX.map(x=>x[0]),S.fx))+`<p>${["200ms 가운데 180ms가 디스크를 기다린 시간이에요.","CPU를 두 배로 해도 <b>195ms</b>예요. 엉뚱한 곳을 고쳤어요.","기다림이 반으로 줄어 <b>110ms</b>예요. 돈은 좀 들어요.","파일을 스무 번 따로 읽던 것을 두 번에 모았더니 <b>38ms</b>예요."][S.fx]}</p>`; },
       r:`사용률이 낮은데 느리면 무언가를 기다리는 거예요. 디스크, 네트워크, 자물쇠 가운데 무엇을 기다리는지 찾아요.`,
       scene:S=>{ const c=part("chip","u0",-270,-75,{w:92,d:92,m:"acc",text:"CPU",fs:22}), d=part("db","u2",-270,95,{w:88,d:88,h:78,m:"violet",st:S.fx<2?"busy":"ok"}), B=[c,d], L=[flat(c,S.fx===3?"덜 기다려요":"기다리는 중",{tone:S.fx===3?"ok":"sun"}),under(d,`부탁 ${S.fx===3?2:20}번`)]; FIX.forEach((f,i)=>{ const x=-58+i*112, on=i===S.fx, k=.85, o={w:64,d:64}; let z=0; [["c",f[1],"acc"],["d",f[2],"bad"],["n",10,"steel"]].forEach(([n,v,m])=>{ B.push(part("bar",n+i,x,0,{...o,z,h:v*k,m:on?m:m==="steel"?"steel":"off"})); z+=v*k; }); L.push({...above(B.at(-1),`${all(f)}ms`,{tone:on?"sun":"mute"}),id:"t"+i}); }); return {B,L,W:[{...link(c,d),flow:go2(S.fx===3?3:1,"bad",S.fx===3?1:4)}],V:[[90,0,195]]}; }},
      {n:"범인 찾기",k:"직접 해보기",h:"증거를 보고 범인을 골라요",
       b:`<p>위쪽 증거 네 개를 읽고 범인을 골라요. <b>휘말려서 바빠진 쪽</b>에 속지 마세요.</p>`,
       c:S=>{ const c=CLUE[S.cs]; return ctl(picks("사건","cs",CLUE.map(x=>x.t),S.cs)+picks("범인은?","gu",WHO,S.gu))+`<p>${S.gu<0?"증거를 보고 골라 보세요.":S.gu===c.a?"<b>찾았어요!</b> "+c.why:`<b>${WHO[S.gu]}</b>${S.gu===2&&S.cs===1?"도 바쁘지만 까닭은 따로 있어요. 왜 바빠졌을까요?":"는 한가해요. 다른 증거를 더 보세요."}`}</p>`; },
       r:`하나가 모자라면 다른 것까지 바빠져요. 처음 시작된 곳을 찾아요.`,
       scene:S=>{ const c=CLUE[S.cs], busy=[[1,0,0,0],[0,1,1,0],[0,0,1,0],[0,0,0,1]][S.cs], B=[], L=[]; seq(4,i=>{ const g=i===S.gu, ok=g&&i===c.a, x=[-120,120,-120,120][i], y=[-105,-105,105,105][i], b=who(i,x,y,{st:busy[i]?"busy":"ok",m:g?(ok?"sun":"off"):undefined}); if(b.m===undefined) b.m=["acc","teal","violet","green"][i]; B.push(b); L.push((i<2?above:under)(b,g?(ok?"범인!":"아니에요"):`${WHO[i]} ${c.v[i]}`,{tone:g?(ok?"ok":"bad"):busy[i]?"bad":"mute",...(i===0?{dy:-62}:{})})); }); const d=part("person","tec",0,0,{w:46,d:46,h:70,m:"card"}); return {B:[d,...B],L}; }},
      {n:"엿보기",k:"직접 해보기",h:"가끔 엿보면 어디가 느린지 보여요",legend:"진짜 비율에서 뽑아 본 모의실험이에요. 회색이 진짜예요.",
       b:`<p>프로그램 안 어디에서 시간을 쓰는지 다 적으면 느려져요. 대신 <b>가끔 멈춰 세워</b> 지금 뭘 하는지 엿봐요. 이런 도구를 <b>프로파일러</b>라고 해요.</p>`,
       c:S=>ctl(range("엿본 횟수","n",S.n,0,5,1,num(NS[S.n])+"번","10번","3,000번"))+`<p>${off(S.n)>.08?`몇 번 안 봐서 진짜와 <b>${Math.round(off(S.n)*100)}%p</b>까지 달라요. 순서가 바뀔 수도 있어요.`:off(S.n)>.02?`많아야 <b>${num1(off(S.n)*100)}%p</b> 빗나가요. 어디가 큰지는 알 수 있어요.`:`진짜와 거의 같아요. 프로그램은 거의 느려지지 않았고요.`}</p>`,
       r:`1초에 100번쯤 엿보는 도구가 많아요. 아주 짧고 드문 일은 엿보기로는 놓칠 수 있어요.`,
       scene:S=>{ const p=peek(S.n), B=[], L=[]; FN.forEach(([t,v],i)=>{ const x=-225+i*150, a=part("bar","a"+i,x,-38,{w:60,d:52,h:v*340,m:"steel",grow:1}), b=part("bar","b"+i,x,38,{w:60,d:52,h:Math.max(3,p[i]*340),m:"sun",grow:1}); B.push(a,b); L.push({...above(b,pct(p[i]),{tone:"sun"}),dy:-22},under({...a,y:20,d:60,id:"n"+i},t)); }); return {B,L,V:[[-225,-38,180]]}; }},
      {n:"불꽃 그래프",k:"직접 해보기",h:"넓은 곳이 시간을 많이 쓴 곳",legend:"너비가 쓴 시간이에요. 위에 있는 일은 아래 일이 불러낸 거예요.",
       b:`<p>엿본 것을 쌓아 그리면 <b>불꽃 그래프</b>가 돼요. 옆으로 넓을수록 오래 걸린 일이에요. 한 곳을 두 배 빠르게 고쳐 볼까요?</p>`,
       c:S=>{ const [t,v]=HOT[S.hot]; return ctl(picks("두 배 빠르게 할 곳","hot",HOT.map(h=>h[0]),S.hot))+`<p>${t}만 고치면 전체는 100에서 <b>${100-v/2}</b>로 줄어요. ${v>40?"가장 넓은 곳이라 효과가 커요.":v>10?"애쓴 만큼 줄긴 하지만 더 넓은 곳이 있어요.":"거의 그대로예요. 고치기 쉬워도 뒤로 미뤄요."}</p>`; },
       r:`높이는 부름이 몇 겹인지일 뿐이에요. 높다고 느린 게 아니니, 넓고 평평한 꼭대기를 먼저 찾아요.`,
       scene:S=>({B:FL.map(([t,s,w,z,h],i)=>({id:"f"+i,x:-260+s*5.2,y:-32,z:z*48,w:w*5.2-3,d:64,h:46,face:t,fs:16,tone:h===S.hot?"sun":i===0?"dark":h<0?"":"acc",delay:z*120,...(h<0?{}:{hit:["hot",h]})})),L:[{id:"hot",x:-260+(FL.find(f=>f[4]===S.hot)[1]+HOT[S.hot][1]/2)*5.2,y:0,z:(FL.find(f=>f[4]===S.hot)[3]+1)*48,dy:-34,text:`${HOT[S.hot][1]}% → ${HOT[S.hot][1]/2}%`,tone:"sun"}],V:[[-260,0,200]]})},
      {n:"다시 재기",k:"직접 해보기",h:"한 번 재고 기뻐하지 마세요",legend:"잴 때마다 8%쯤 흔들리는 모의실험이에요. 벽보다 높으면 느려졌다고 나온 거예요.",
       b:`<p>고침 A는 10% 빠르게, B는 6% 느리게 만들어요. 그런데 우리는 모르죠. 앞뒤로 몇 번 재면 알 수 있을까요? 막대 하나가 <b>실험 한 번</b>이에요.</p>`,
       c:S=>{ const a=trial(S.w,S.rp), bad=a.filter(x=>x>1!==TRUE[S.w]>1).length; return ctl(picks("무엇을 바꿨나요?","w",["A만","B만","둘 다"],S.w)+range("앞뒤로 잰 횟수","rp",S.rp,0,4,1,TRY[S.rp]+"번씩","1번","100번"))+`<p>${bad?`실험 14번 가운데 <b>${bad}번</b>은 거꾸로 나왔어요. 더 많이 재야 믿을 수 있어요.`:S.w===2?"5%쯤 빨라졌다고 나와요. B가 갉아먹은 건 <b>둘을 따로 재야</b> 보여요.":`이만큼 재니 모두 <b>${S.w?"느려졌다":"빨라졌다"}</b>고 나와요.`}</p>`; },
       r:`그래서 하나씩 바꾸고, 여러 번 재고, 나아지지 않으면 되돌려요. 켠 직후처럼 조건이 다른 때는 빼고 재요.`,
       scene:S=>{ const a=trial(S.w,S.rp), H=v=>Math.max(4,(v-.72)*420), wall=part("bar","wall",0,-60,{w:540,d:8,h:H(1),m:"steel"}), B=a.map((v,i)=>part("bar","t"+i,-250+i*38.5,0,{w:30,d:62,h:H(v),m:v>1?"bad":"green",grow:1})); return {B:[wall,...B],L:[{id:"w",x:180,y:-60,z:H(1),dy:-28,text:"고치기 전",tone:"mute"},under({...B[6],id:"av"},`평균 ${mean(a)>1?"+":"−"}${Math.abs((mean(a)-1)*100).toFixed(1)}%`,{tone:mean(a)>1?"bad":"ok",dy:62})],V:[[0,0,190],[-250,0,170]]}; }},
      {n:"처방",k:"직접 해보기",h:"덜 하기, 똑똑하게 하기, 사기",
       b:`<p>범인을 찾았다면 처방은 대개 <b>싼 것부터</b> 써요. 덜 하기, 똑똑하게 하기, 더 좋은 부품 사기 순서예요.</p>`,
       c:S=>{ const r=CURE[S.cr][S.rx]; return ctl(picks("범인","cr",WHO,S.cr)+picks("처방","rx",["덜 하기","똑똑하게","사기"],S.rx))+`<p><b>${r[0]}.</b> ${r[1]}</p>`; },
       r:`한 곳을 풀면 다음으로 좁은 곳이 새 범인이 돼요. 이만하면 됐다 싶은 목표를 먼저 정해 두고, 닿으면 멈춰요.`,
       scene:S=>{ const u=who(S.cr,-215,0,{m:"sun"}), B=[u], L=[under(u,"범인: "+WHO[S.cr],{tone:"bad"})]; [["check","덜 하기","green"],["gear","똑똑하게","acc"],["crown","사기","bad"]].forEach(([ic,t,m],i)=>{ const on=i===S.rx, h=44+i*52, b=part("bar","p"+i,0+i*125,0,{w:92,d:84,h,m:on?m:"steel"}), s=part("safe","s"+i,0+i*125,0,{z:h,w:58,d:46,h:56,icon:ic,m:on?"sun":"white"}); B.push(b,s); L.push(above(s,t,{tone:on?"sun":"mute"})); }); L.push({id:"cost",x:125,y:42,z:0,dy:66,text:"높을수록 돈이 들어요",tone:"mute"}); return {B,L,W:[{p:[[-155,0,2],[-58,0,2]],tone:"road",arrow:1}],V:[[250,0,250]]}; }}
    ]};
})();
