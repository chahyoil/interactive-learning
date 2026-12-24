/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
"use strict";
/* 알고리즘마다 "한 걸음씩의 기록"을 먼저 계산하고, 화면은 그 기록의 t번째 장면을 그려요. */
const REAL="화면에서 실제로 계산한 결과예요.";
// 숫자 뒤에 붙는 조사: 읽었을 때 받침이 있으면 a, 없으면 b
const jo=(n,a,b)=>"2459".includes(String(n).at(-1))?b:a;
const num=n=>n.toLocaleString("ko-KR");
const clampT=(S,T)=>T[Math.min(S.t,T.length-1)], ended=(S,T)=>S.t>=T.length-1;
function advance(S,T){ if(ended(S,T)){ S.t=0; return; } S.t++; if(ended(S,T)){ S.t=1e9; return false; } }
const runBtns=(ms=600)=>playBtn("next","재생",ms)+act("next","한 걸음",1);

/* ───────── 찾기 ───────── */
function linear(a,x){ const T=[{i:-1,n:0}]; for(let i=0;i<a.length;i++){ const ok=a[i]===x; T.push({i,n:i+1,ok}); if(ok) return T; } T.push({i:a.length,n:a.length,miss:true}); return T; }
function binary(a,x){
  let lo=0, hi=a.length-1, n=0; const T=[{lo,hi,m:-1,n}];
  while(lo<=hi){ const m=lo+hi>>1; n++; T.push({lo,hi,m,n,ok:a[m]===x}); if(a[m]===x) return T; if(a[m]<x) lo=m+1; else hi=m-1; }
  T.push({lo,hi,m:-1,n,miss:true}); return T;
}

/* ═════════ 1. 빠르게 찾는 법 ═════════ */
const L1=(()=>{
  const A=[3,7,11,14,18,22,27,31,36,42,47,53,58,64,71], MIX=[31,7,58,14,42,3,71,27,18,64,11,53,36,22,47], SIZE=[15,1000,1000000,1000000000], NAME=["15장","천 장","백만 장","십억 장"];
  const worst=n=>Math.floor(Math.log2(n))+1;
  const cards=(a,f)=>a.map((v,i)=>({id:"k"+v,x:-352+i*47,y:-27,z:0,w:44,d:54,h:20,top:String(v),ts:20,delay:i*25,...f(v,i)}));
  const ROW=[[-330,145,0],[328,145,0]];
  const T=S=>S.step===0?linear(A,A[S.k]):S.step===1?binary(A,S.x):binary(MIX,MIX[S.j]);
  const half=s=>(v,i)=>i===s.m?{tone:s.ok?"acc":"sun",h:22}:i<s.lo||i>s.hi?{tone:"ghost",h:13}:{};
  const mid=(s,a)=>s.m<0?[]:[{id:"m",x:-352+s.m*47+22,y:120,z:0,dy:0,text:s.ok?"찾았어요!":`가운데 ${a[s.m]}`,tone:s.ok?"sun":""}];
  return {id:"search",title:"빠르게 찾는 법",sub:"같은 숫자를 찾아도, 방법에 따라 걸음 수가 크게 달라요.",legend:REAL,
    init:()=>({step:0,k:9,x:42,j:1,z:1,g:50,lo:1,hi:100,secret:37,ask:0,last:0,t:0}),
    enter:S=>{ S.t=0; if(S.step===5){ S.lo=1; S.hi=100; S.ask=0; S.last=0; S.g=50; } },
    changed:(S,k)=>{ if("kxj".includes(k)) S.t=0; },
    acts:{next:S=>advance(S,T(S)),
      ask:S=>{ if(S.last===S.secret) return; S.ask++; S.last=S.g; if(S.g<S.secret) S.lo=Math.max(S.lo,S.g+1); if(S.g>S.secret) S.hi=Math.min(S.hi,S.g-1); if(S.g!==S.secret) S.g=Math.max(S.lo,Math.min(S.hi,S.g)); },
      fresh:S=>{ const R=rng(S.mix=(S.mix||0)+1); S.secret=1+Math.floor(R()*100); S.lo=1; S.hi=100; S.ask=0; S.last=0; S.g=50; }},
    goals:[["하나씩 찾기",0],["반씩 버리는 이진 탐색",1],["많아질수록 벌어지는 차이",3],["정렬이 먼저인 이유",4]],
    hud:S=>{ const s=S.step; if(s===2) return [["하나씩",S.k+1+"번",0],["이진 탐색",binary(A,A[S.k]).at(-1).n+"번",1]]; if(s===3) return [["카드 수",num(SIZE[S.z])+"장",0],["이진 탐색",`많아야 ${worst(SIZE[S.z])}번`,1]]; if(s===5) return [["물어본 횟수",S.ask+"번",1],["남은 범위",S.last===S.secret?"찾음":`${S.lo}~${S.hi}`,0]];
      const c=clampT(S,T(S)); return [["찾는 숫자",s===0?A[S.k]:s===1?S.x:MIX[S.j],0],["확인한 횟수",c.n+"번",1],["결과",c.ok?"찾음":c.miss?"없다고 함":"찾는 중",0]]; },
    steps:[
      {n:"하나씩",k:"직접 해보기",h:"앞에서부터 하나씩 확인해요",
       b:`<p>카드 15장에서 숫자 하나를 찾아요. 가장 쉬운 방법은 <b>앞에서부터 차례로</b> 보는 거예요.</p>`,
       c:S=>ctl(range("찾을 숫자","k",S.k,0,14,1,A[S.k],"앞쪽","뒤쪽")+runBtns(260))+`<p>뒤쪽에 있을수록 오래 걸려요. 운이 나쁘면 15장을 모두 봐야 해요.</p>`,
       scene:S=>{ const s=clampT(S,T(S)); return {B:cards(A,(v,i)=>i===s.i?{tone:s.ok?"acc":"sun",h:22}:i<s.i?{tone:"ghost",h:13}:{}),L:s.ok?[{id:"m",x:-352+s.i*47+22,y:120,z:0,dy:0,text:"찾았어요!",tone:"sun"}]:[],V:ROW}; }},
      {n:"반씩 버리기",k:"직접 해보기",h:"가운데를 보고 반을 버려요",
       b:`<p>카드가 작은 순서로 놓여 있다면 <b>가운데부터</b> 봐요. 찾는 숫자가 더 크면 왼쪽 절반은 볼 필요가 없어요. 이 방법이 <b>이진 탐색</b>이에요.</p>`,
       c:S=>{ const s=clampT(S,T(S)); return ctl(range("찾을 숫자","x",S.x,1,75,1,S.x,"1","75")+runBtns(900))+`<p>${s.ok?`${s.n}번 만에 찾았어요.`:s.miss?`남은 카드가 없어요. ${S.x}${jo(S.x,"은","는")} 여기 없는 숫자예요.`:s.m>=0?`${A[s.m]}보다 ${S.x>A[s.m]?"커요. 왼쪽을":"작아요. 오른쪽을"} 버릴 차례예요.`:"재생을 눌러 보세요. 흐려진 카드는 버린 카드예요."}</p>`; },
       scene:S=>{ const s=clampT(S,T(S)); return {B:cards(A,half(s)),L:mid(s,A),V:ROW}; }},
      {n:"나란히 비교",k:"직접 해보기",h:"어디에 있든 네 번이면 돼요",
       b:`<p>뒤쪽 막대는 하나씩 찾을 때, 앞쪽 막대는 이진 탐색을 할 때의 <b>확인 횟수</b>예요.</p>`,
       c:S=>ctl(range("찾을 숫자","k",S.k,0,14,1,A[S.k],"앞쪽","뒤쪽"))+`<p>${A[S.k]}${jo(A[S.k],"은","는")} 하나씩 보면 <b>${S.k+1}번</b>, 이진 탐색은 <b>${binary(A,A[S.k]).at(-1).n}번</b>이에요. ${S.k<2?"맨 앞에 있으면 하나씩 보는 게 더 빠를 때도 있어요.":"이진 탐색은 아무리 많아도 4번이에요."}</p>`,
       scene:S=>{ const B=[], L=[]; A.forEach((v,i)=>{ const n=binary(A,v).at(-1).n, on=i===S.k; B.push({id:"ln"+i,x:-352+i*47,y:-90,z:0,w:40,d:40,h:(i+1)*11,tone:on?"sun":"",grow:1,delay:i*20,hit:["k",i]},{id:"bn"+i,x:-352+i*47,y:110,z:0,w:40,d:40,h:n*11,tone:on?"acc":"",grow:1,delay:i*20,hit:["k",i]}); if(on) L.push({id:"pl",x:-332+i*47,y:-70,z:(i+1)*11,dy:-26,text:`하나씩 ${i+1}번`,tone:"sun"},{id:"pb",x:-332+i*47,y:130,z:n*11,dy:-26,text:`이진 탐색 ${n}번`}); }); return {B,L}; }},
      {n:"많아지면",k:"직접 해보기",h:"십억 장도 서른 번이면 돼요",
       b:`<p>하나씩 찾기는 카드가 두 배면 걸음도 두 배예요. 이진 탐색은 카드가 두 배가 돼도 <b>한 번만 더</b> 보면 돼요.</p>`,
       c:S=>ctl(picks("카드가 몇 장인가요?","z",NAME,S.z))+`<p>가장 운이 나쁠 때 하나씩은 ${num(SIZE[S.z])}번, 이진 탐색은 <b>${worst(SIZE[S.z])}번</b>이에요.${S.z>1?" 낮은 막대는 보이도록 키워서 그렸어요.":""}</p>`,
       r:`걸음 수가 늘어나는 모양을 O(n), O(log n)처럼 적어요. 데이터가 커질 때 얼마나 느려지는지 보는 방법이에요.`,
       scene:S=>{ const n=SIZE[S.z], w=worst(n), a={id:"la",x:-130,y:-45,z:0,w:90,d:90,h:210,grow:1}, b={id:"lb",x:50,y:-45,z:0,w:90,d:90,h:Math.max(2,210*w/n),tone:"acc",grow:1}; return {B:[a,b],L:[above(a,`하나씩 ${num(n)}번`,{tone:"sun"}),above(b,`이진 탐색 ${w}번`)]}; }},
      {n:"섞여 있다면",k:"직접 해보기",h:"순서가 없으면 길을 잃어요",
       b:`<p>이번에는 카드가 뒤섞여 있어요. 숫자가 분명히 있는데도 <b>엉뚱한 쪽을 버려서</b> 못 찾을 수 있어요.</p>`,
       c:S=>{ const all=MIX.filter(v=>!binary(MIX,v).at(-1).ok).length, s=clampT(S,T(S)); return ctl(range("찾을 숫자","j",S.j,0,14,1,MIX[S.j],"앞쪽","뒤쪽")+runBtns(900))+`<p>${s.miss?`있는데도 못 찾았어요. 이 카드들은 15장 중 ${all}장을 이렇게 놓쳐요.`:s.ok?"이번에는 운 좋게 만났어요. 다른 숫자도 찾아보세요.":"빨리 찾으려면 먼저 정렬해 둬야 해요."}</p>`; },
       scene:S=>{ const s=clampT(S,T(S)), f=half(s), L=mid(s,MIX); if(s.miss) L.push({id:"there",x:-352+S.j*47+22,y:120,z:0,dy:0,text:`${MIX[S.j]}${jo(MIX[S.j],"은","는")} 여기!`,tone:"bad"}); return {B:cards(MIX,(v,i)=>s.miss&&i===S.j?{tone:"bad",h:20}:f(v,i)),L,V:ROW}; }},
      {n:"숫자 맞히기",k:"직접 해보기",h:"내가 이진 탐색이 되어 봐요",
       b:`<p>1부터 100 사이의 숫자를 하나 골라 뒀어요. 물어보면 <b>더 큰지 작은지</b>만 알려 줄게요. 일곱 번 안에 맞혀 보세요.</p>`,
       c:S=>{ const win=S.last===S.secret; return ctl(range("내 추측","g",S.g,1,100,1,S.g,"1","100")+`<div style="height:8px"></div>`+(win?act("fresh","새 숫자로 다시"):act("ask",`${S.g}인가요?`)))+`<p${win?' class="ok-msg"':""}>${win?`맞았어요! ${S.ask}번 만에 찾았어요.`:S.last?`${S.last}보다 <b>${S.last<S.secret?"커요":"작아요"}</b>. 남은 범위의 가운데는 ${S.lo+S.hi>>1}${jo(S.lo+S.hi>>1,"이에요","예요")}.`:"가운데부터 물어보면 언제나 일곱 번 안에 찾아요."}</p>`; },
       scene:S=>{ const win=S.last===S.secret, at=win?S.secret:S.g, u=6, X=v=>-300+(v-1)*u, lo=win?S.secret:S.lo, hi=win?S.secret:S.hi, B=[{id:"all",x:-300,y:-40,z:0,w:600,d:80,h:10,tone:"dark"},{id:"left",x:X(lo),y:-40,z:10,w:Math.max(u,(hi-lo+1)*u),d:80,h:22,tone:"acc"},{id:"ptr",x:X(at)-4,y:-52,z:32,w:14,d:104,h:14,tone:"sun"}]; return {B,L:[{id:"pg",x:X(at)+3,y:0,z:46,dy:-40,text:win?`정답 ${S.secret}!`:`추측 ${S.g}`,tone:"sun"},{id:"p1",x:-300,y:40,z:0,dy:30,text:"1",tone:"mute"},{id:"p2",x:300,y:40,z:0,dy:30,text:"100",tone:"mute"}]}; }}
    ]};
})();

/* ───────── 정렬: 기록의 한 장면 = {slot:{번호:[자리,줄]}, cmp, done, n 비교, mv 옮김, note} ───────── */
function recorder(v){
  const slot=v.map((_,i)=>[i,0]), T=[]; let n=0, mv=0; const done=new Set();
  const snap=(cmp=[],note="",pv=-1)=>T.push({slot:slot.map(s=>[...s]),cmp,done:[...done],n,mv,note,pv});
  return {T,slot,done,snap,less:(a,b,pv)=>{ n++; snap([a,b],`${v[a]}${jo(v[a],"과","와")} ${v[b]} 비교`,pv); return v[a]<v[b]; },move:k=>{ mv+=k; }};
}
const SORT={
  bubble(v){ const r=recorder(v), o=v.map((_,i)=>i); r.snap();
    for(let e=o.length-1;e>0;e--){ let sw=false; for(let i=0;i<e;i++) if(r.less(o[i+1],o[i])){ [o[i],o[i+1]]=[o[i+1],o[i]]; r.slot[o[i]][0]=i; r.slot[o[i+1]][0]=i+1; r.move(1); r.snap([o[i],o[i+1]],"자리를 바꿔요"); sw=true; } r.done.add(o[e]); if(!sw) break; }
    o.forEach(i=>r.done.add(i)); r.snap([],"다 됐어요"); return {T:r.T,out:o}; },
  insertion(v){ const r=recorder(v), o=v.map((_,i)=>i); r.done.add(0); r.snap();
    for(let k=1;k<o.length;k++){ let i=k; const me=o[k]; while(i>0&&r.less(me,o[i-1])){ o[i]=o[i-1]; o[i-1]=me; r.slot[o[i]][0]=i; r.slot[me][0]=i-1; r.move(1); r.snap([me],"왼쪽으로 한 칸"); i--; } r.done.add(me); }
    r.snap([],"다 됐어요"); return {T:r.T,out:o}; },
  merge(v){ const r=recorder(v), o=v.map((_,i)=>i); r.snap();
    const go=(l,h)=>{ if(h-l<2) return; const m=l+h>>1; go(l,m); go(m,h); const a=o.slice(l,m), b=o.slice(m,h), out=[];
      while(a.length||b.length){ const t=!a.length?b.shift():!b.length?a.shift():r.less(b[0],a[0])?b.shift():a.shift(); r.slot[t]=[l+out.length,1]; out.push(t); r.move(1); r.snap([t],"작은 것을 앞줄로"); }
      out.forEach((t,i)=>{ o[l+i]=t; r.slot[t]=[l+i,0]; if(h-l===v.length) r.done.add(t); }); r.snap([],`${h-l}개짜리 묶음 완성`); };
    go(0,v.length); o.forEach(i=>r.done.add(i)); r.snap([],"다 됐어요"); return {T:r.T,out:o}; },
  quick(v){ const r=recorder(v), o=v.map((_,i)=>i), swap=(i,j)=>{ if(i===j) return; [o[i],o[j]]=[o[j],o[i]]; r.slot[o[i]][0]=i; r.slot[o[j]][0]=j; r.move(1); }; r.snap();
    const go=(l,h)=>{ if(l>h) return; if(l===h){ r.done.add(o[l]); return; } const p=o[h]; let k=l; for(let i=l;i<h;i++) if(r.less(o[i],p,p)){ const a=o[i]; swap(i,k++); r.snap([a],"기준보다 작아서 앞으로",p); } swap(k,h); r.done.add(p); r.snap([p],`기준 ${v[p]}의 자리 확정`,p); go(l,k-1); go(k+1,h); };
    go(0,v.length-1); r.snap([],"다 됐어요"); return {T:r.T,out:o}; }
};
// 시합용: 장면 없이 비교 횟수만 세요
function countSort(kind,v){
  const a=[...v]; let n=0; const less=(x,y)=>{ n++; return x<y; };
  if(kind==="bubble") for(let e=a.length-1;e>0;e--){ let s=false; for(let i=0;i<e;i++) if(less(a[i+1],a[i])){ [a[i],a[i+1]]=[a[i+1],a[i]]; s=true; } if(!s) break; }
  if(kind==="insertion") for(let k=1;k<a.length;k++) for(let i=k;i>0&&less(a[i],a[i-1]);i--) [a[i],a[i-1]]=[a[i-1],a[i]];
  if(kind==="merge"){ const go=x=>{ if(x.length<2) return x; const m=x.length>>1, l=go(x.slice(0,m)), r=go(x.slice(m)), o=[]; let i=0,j=0; while(i<l.length&&j<r.length) o.push(less(r[j],l[i])?r[j++]:l[i++]); return o.concat(l.slice(i),r.slice(j)); }; const o=go(a); o.forEach((x,i)=>a[i]=x); }
  if(kind==="quick"){ const st=[[0,a.length-1]]; while(st.length){ const [l,h]=st.pop(); if(l>=h) continue; let k=l; for(let i=l;i<h;i++) if(less(a[i],a[h])){ [a[i],a[k]]=[a[k],a[i]]; k++; } [a[k],a[h]]=[a[h],a[k]]; st.push([l,k-1],[k+1,h]); } }
  return {n,out:a};
}
function sample(kind,n){ let s=7; const rnd=()=>(s=s*16807%2147483647)/2147483647, a=Array.from({length:n},(_,i)=>i+1); if(kind===2) return a.reverse(); if(kind===0) for(let i=n-1;i>0;i--){ const j=Math.floor(rnd()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } else for(let k=0;k<n/20;k++){ const i=Math.floor(rnd()*(n-1)); [a[i],a[i+1]]=[a[i+1],a[i]]; } return a; }

/* ═════════ 2. 줄 세우는 법 ═════════ */
const L2=(()=>{
  const N=8, FIRST=[5,2,8,1,9,4,7,3], KEY=["","bubble","insertion","merge","quick"], KO={bubble:"버블",insertion:"삽입",merge:"병합",quick:"퀵"}, ORDER=["섞여 있음","거의 정렬됨","거꾸로"];
  const vals=S=>Array.from({length:N},(_,i)=>S["v"+i]), rec=S=>SORT[KEY[S.step]](vals(S)).T;
  const inv=v=>v.reduce((c,a,i)=>c+v.slice(i+1).filter(b=>b<a).length,0);
  const setV=(S,a)=>a.forEach((x,i)=>S["v"+i]=x);
  const block=(S,i,s,row,o)=>({id:"b"+i,x:-236+s*60,y:-27+row*165,z:0,w:50,d:54,h:28+S["v"+i]*9,face:String(S["v"+i]),fs:24,...o});
  const show=S=>{ const s=clampT(S,rec(S)); return {B:s.slot.map(([p,row],i)=>block(S,i,p,row,{tone:i===s.pv?"dark":s.cmp.includes(i)?"sun":s.done.includes(i)?"acc":"",hit:["v"+i,S["v"+i]%9+1]})),L:[]}; };
  const panel=(S,tip)=>{ const T=rec(S), s=clampT(S,T); return ctl(runBtns(420)+act("shuffle","다시 섞기",1))+`<p>${s.note?`<b>${s.note}</b>${ended(S,T)?`. 비교 ${s.n}번, ${S.step===3?"앞줄로 ":""}옮기기 ${s.mv}번이에요.`:""}`:tip}</p>`; };
  return {id:"sort",title:"줄 세우는 법",sub:"작은 것부터 큰 것까지, 네 가지 방법으로 줄을 세워요.",legend:"블록을 누르면 숫자가 바뀌어요. 비교 횟수는 실제로 센 값이에요.",
    init:()=>({step:0,t:0,kind:0,n:60,...Object.fromEntries(FIRST.map((x,i)=>["v"+i,x]))}),
    enter:S=>{ S.t=0; },
    acts:{next:S=>advance(S,rec(S)), shuffle:S=>{ const R=rng(S.mix=(S.mix||0)+1), a=vals(S); for(let i=N-1;i>0;i--){ const j=Math.floor(R()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } setV(S,a); S.t=0; }, line:S=>setV(S,vals(S).sort((a,b)=>a-b)), rev:S=>setV(S,vals(S).sort((a,b)=>b-a))},
    goals:[["정렬이 하는 일",0],["옆끼리 바꾸는 버블 정렬",1],["끼워 넣는 삽입 정렬",2],["나누고 합치는 병합 정렬",3],["기준으로 가르는 퀵 정렬",4],["상황마다 다른 승자",5]],
    hud:S=>{ if(S.step===0) return [["순서가 뒤바뀐 짝",inv(vals(S))+"쌍",1]]; if(S.step===5) return [["블록 수",S.n+"개",0],["상태",ORDER[S.kind],0]]; const s=clampT(S,rec(S)); return [["비교",s.n+"번",1],[S.step===3?"앞줄로 옮기기":"옮기기",s.mv+"번",0],[S.step===2?"정리한 블록":"자리 확정",s.done.length+" / 8",0]]; },
    steps:[
      {n:"뒤죽박죽",k:"직접 해보기",h:"얼마나 흐트러졌을까요?",
       b:`<p>큰 숫자가 작은 숫자보다 앞에 있으면 <b>뒤바뀐 짝</b>이에요. 정렬은 이 짝을 0으로 만드는 일이에요.</p>`,
       c:S=>ctl(act("shuffle","섞기")+act("rev","거꾸로 놓기",1)+act("line","작은 순서로 놓기",1))+`<p>${inv(vals(S))===0?"뒤바뀐 짝이 없어요. 정렬된 상태예요.":`지금은 <b>${inv(vals(S))}쌍</b>이 뒤바뀌어 있어요. 8개면 많아야 28쌍이에요.`}</p>`,
       scene:S=>({B:vals(S).map((_,i)=>block(S,i,i,0,{hit:["v"+i,S["v"+i]%9+1],delay:i*40})),L:[]})},
      {n:"버블",k:"직접 해보기",h:"옆끼리 비교해서 바꿔요",
       b:`<p>나란한 두 개를 비교해서 앞이 더 크면 바꿔요. 한 바퀴 돌 때마다 <b>가장 큰 것이 맨 뒤로</b> 밀려나요.</p>`,
       c:S=>panel(S,"노란 블록이 지금 비교하는 둘이에요."), scene:show},
      {n:"삽입",k:"직접 해보기",h:"손에 든 카드처럼 끼워 넣어요",
       b:`<p>왼쪽은 늘 정렬해 둬요. 새 블록을 하나 집어서 <b>자기 자리가 나올 때까지</b> 왼쪽으로 옮겨요.</p>`,
       c:S=>panel(S,"카드를 한 장씩 받아 정리하는 모습과 같아요."), scene:show},
      {n:"병합",k:"직접 해보기",h:"작게 나눠서 합쳐 올라가요",
       b:`<p>둘씩, 넷씩, 여덟씩 묶음을 키워요. 정렬된 두 묶음은 <b>맨 앞끼리만 비교하면</b> 하나로 합칠 수 있어요.</p>`,
       c:S=>panel(S,"앞줄은 합치는 동안 잠깐 쓰는 빈자리예요."), scene:S=>({...show(S),V:[[-236,192,0],[234,192,0]]})},
      {n:"퀵",k:"직접 해보기",h:"기준 하나로 양쪽을 갈라요",
       b:`<p>맨 끝 블록을 기준으로 잡고 <b>작은 것은 앞, 큰 것은 뒤</b>로 보내요. 기준의 자리가 정해지면 양쪽에서 같은 일을 되풀이해요.</p>`,
       c:S=>panel(S,"어두운 블록이 기준이에요."), scene:show},
      {n:"시합",k:"직접 해보기",h:"누가 가장 적게 비교할까요?",
       b:`<p>같은 블록을 네 방법으로 정렬하고 <b>비교 횟수</b>를 세요. 처음 상태에 따라 승자가 달라져요.</p>`,
       c:S=>{ const a=sample(S.kind,S.n), r=Object.keys(KO).map(k=>countSort(k,a).n), w=Object.keys(KO)[r.indexOf(Math.min(...r))]; return ctl(picks("처음 상태","kind",ORDER,S.kind)+`<div style="height:10px"></div>`+range("블록 수","n",S.n,10,200,10,S.n+"개","10","200"))+`<p>가장 적게 비교한 건 <b>${KO[w]} 정렬</b>이에요. ${["블록이 많으면 병합과 퀵이 훨씬 적게 비교해요.","거의 정렬돼 있으면 삽입이 유리하고 퀵은 불리해요.","거꾸로면 병합만 여유로워요."][S.kind]}</p>`; },
       r:`파이썬의 정렬은 삽입과 병합을 섞은 팀소트에서 출발했어요.`,
       scene:S=>{ const a=sample(S.kind,S.n), k=Object.keys(KO), r=k.map(x=>countSort(x,a).n), mx=Math.max(...r), B=r.map((n,i)=>({id:"rc"+i,x:-250+i*135,y:-40,z:0,w:84,d:80,h:8+n/mx*190,tone:n===Math.min(...r)?"acc":"",grow:1,delay:i*60})); return {B,L:B.map((b,i)=>above(b,`${KO[k[i]]} ${num(r[i])}`,{tone:r[i]===Math.min(...r)?"sun":"mute"}))}; }}
    ]};
})();

/* ───────── 트리와 힙 ───────── */
function bst(keys){ let root=null; const at={}; for(const k of keys){ if(at[k]) continue; const n=at[k]={k,l:null,r:null,dep:0,par:null}; if(!root){ root=n; continue; } let p=root; for(;;){ const s=k<p.k?"l":"r"; n.dep=p.dep+1; if(!p[s]){ p[s]=n; n.par=p; break; } p=p[s]; } } const order=[]; const go=n=>{ if(n){ go(n.l); order.push(n); go(n.r); } }; go(root); order.forEach((n,i)=>n.u=i-(order.length-1)/2); return {root,at,order,height:Math.max(0,...order.map(n=>n.dep+1))}; }
function treeFind(t,x){ const T=[{path:[]}]; let n=t.root, p=[]; while(n){ p=[...p,n.k]; T.push({path:p,ok:n.k===x}); if(n.k===x) return T; n=x<n.k?n.l:n.r; } T.push({path:p,miss:true}); return T; }
// 최소 힙. 항목은 {id,v}로 두어서 움직임이 이어져요.
function heapPush(h,v){ const a=[...h,{id:"new",v}], T=[{a:[...a],on:[a.length-1],n:0}]; let i=a.length-1, n=0; while(i>0){ const p=i-1>>1; n++; T.push({a:[...a],on:[i,p],n}); if(a[p].v<=a[i].v) break; [a[p],a[i]]=[a[i],a[p]]; i=p; T.push({a:[...a],on:[i],n,sw:1}); } T.push({a:[...a],on:[],n,end:1}); return T; }
function heapPop(h){ const a=[...h], T=[{a:[...a],on:[0],n:0}], out=a[0], last=a.pop(); let n=0; if(a.length) a[0]=last; T.push({a:[...a],on:[0],n,out}); let i=0; for(;;){ const l=2*i+1, r=l+1; if(l>=a.length) break; n++; let c=l; if(r<a.length&&a[r].v<a[l].v) c=r; T.push({a:[...a],on:[i,c],n,out}); if(a[i].v<=a[c].v) break; [a[i],a[c]]=[a[c],a[i]]; i=c; T.push({a:[...a],on:[i],n,out,sw:1}); } T.push({a:[...a],on:[],n,out,end:1}); return T; }

/* ═════════ 3. 트리와 힙 ═════════ */
const L3=(()=>{
  const KEYS=[42,20,61,11,31,53,70,25,36], HEAP=[4,9,12,15,21,17,30,28,16].map((v,i)=>({id:i,v}));
  // 화면에서 뿌리가 위로 가도록 바닥에 비스듬히 놓아요
  const spot=(u,dep,m=33,dd=66)=>({x:dep*dd+u*m,y:dep*dd-u*m});
  const node=(id,u,dep,text,o={},m,dd)=>{ const p=spot(u,dep,m,dd); return {id,x:p.x-26,y:p.y-26,z:0,w:52,d:52,h:16,...CYL,top:String(text),ts:21,delay:dep*90,...o}; };
  const drawTree=(t,path=[],f=()=>({}))=>({B:t.order.map(n=>node("n"+n.k,n.u,n.dep,n.k,{tone:path.includes(n.k)?"sun":"",...f(n)})),W:t.order.filter(n=>n.par).map(n=>({from:"n"+n.par.k,to:"n"+n.k,z:6,tone:path.includes(n.k)&&path.includes(n.par.k)?"sun":"solid"})),L:[]});
  const hpos=i=>{ const dep=Math.floor(Math.log2(i+1)), k=i+1-(1<<dep), span=8>>dep; return [(k+.5)*span-4,dep]; };
  const drawHeap=(a,on,extra=()=>({}))=>({B:a.map((e,i)=>node("h"+e.id,...hpos(i),e.v,{tone:on.includes(i)?"sun":i===0?"acc":"",...extra(i)},41,66)),W:a.slice(1).map((e,j)=>{ const i=j+1,p=i-1>>1, A=spot(...hpos(p),41,66), B=spot(...hpos(i),41,66); return {p:[[A.x,A.y,4],[B.x,B.y,4]],tone:on.includes(i)&&on.includes(p)?"sun":"solid"}; }),L:[]});
  const keysOf=S=>{ if(S.step!==2) return S.keys; const a=[4,2,6,1,3,5,7].slice(0,S.n); return S.ord?a.sort((x,y)=>x-y):a; };
  const T=S=>S.step===0?treeFind(bst(KEYS),S.k):S.step===4?heapPush(HEAP,S.v):heapPop(HEAP);
  const avg=t=>t.order.reduce((a,n)=>a+n.dep+1,0)/t.order.length;
  return {id:"tree",title:"트리와 힙",sub:"가지를 뻗어 두면 찾기도, 급한 것 꺼내기도 빨라져요.",legend:REAL,
    init:()=>({step:0,k:36,keys:[50,30,70],x:60,last:null,ord:1,n:7,i:1,v:7,t:0}),
    enter:S=>{ S.t=0; if(S.step===1){ S.keys=[50,30,70]; S.last=null; } },
    changed:(S,k)=>{ if(k==="k"||k==="v") S.t=0; },
    acts:{next:S=>advance(S,T(S)), put:S=>{ const t=bst(S.keys); if(t.at[S.x]){ S.last={x:S.x,dup:1,path:treeFind(t,S.x).at(-1).path}; return; } if(S.keys.length>=12) return; S.keys=[...S.keys,S.x]; S.last={x:S.x,path:treeFind(bst(S.keys),S.x).at(-1).path}; S.x=1+(S.x*37+23)%99; }, clear:S=>{ S.keys=[50,30,70]; S.last=null; }},
    goals:[["왼쪽은 작고 오른쪽은 커요",0],["트리에 새 값 넣기",1],["치우치면 느려지는 이유",2],["힙: 가장 급한 것이 맨 위",3],["힙에 넣고 꺼내기",5]],
    hud:S=>{ const s=S.step; if(s===0){ const c=clampT(S,T(S)); return [["찾는 숫자",S.k,0],["확인한 횟수",c.path.length+"번",1]]; } if(s===1) return [["들어 있는 수",S.keys.length+"개",0],["층",bst(S.keys).height+"층",1]]; if(s===2){ const t=bst(keysOf(S)); return [["층",t.height+"층",1],["평균 확인 횟수",avg(t).toFixed(1)+"번",1]]; } if(s===3) return [["칸 번호",S.i+"번",1],["값",HEAP[S.i].v,0]]; const c=clampT(S,T(S)); return [["비교한 층",c.n+"번",1],["맨 위",c.a[0].v,0]]; },
    steps:[
      {n:"찾기",k:"직접 해보기",h:"갈림길마다 한쪽을 건너뛰어요",
       b:`<p><b>이진 탐색 트리</b>에서는 어느 자리에서든 왼쪽 가지는 모두 작고, 오른쪽 가지는 모두 커요. 그래서 <b>한 번 비교할 때마다 한쪽 가지를 통째로</b> 건너뛰어요.</p>`,
       c:S=>{ const s=clampT(S,T(S)), l=s.path.at(-1); return ctl(range("찾을 숫자","k",S.k,1,75,1,S.k,"1","75")+runBtns(800))+`<p>${s.ok?`찾았어요! 9개 중 ${s.path.length}개만 봤어요.`:s.miss?"갈 가지가 없어요. 트리에 없는 숫자예요.":l?`${S.k}${jo(S.k,"은","는")} ${l}보다 ${S.k<l?"작아서 왼쪽":"커서 오른쪽"}으로 가요.`:"트리의 동그라미를 눌러도 골라져요."}</p>`; },
       scene:S=>{ const s=clampT(S,T(S)), t=bst(KEYS); return drawTree(t,s.path,n=>({hit:["k",n.k],...(s.ok&&n.k===S.k?{tone:"acc"}:{})})); }},
      {n:"넣기",k:"직접 해보기",h:"찾다가 막힌 곳이 새 자리예요",
       b:`<p>새 값도 찾을 때와 똑같이 내려가요. 더 갈 가지가 없으면 <b>거기에 매달면</b> 돼요.</p>`,
       c:S=>ctl(range("넣을 숫자","x",S.x,1,99,1,S.x,"1","99")+`<div style="height:8px"></div>`+(S.keys.length<12?act("put",`${S.x} 넣기`):"")+act("clear","처음으로",1))+`<p>${S.keys.length>=12?"열두 개가 찼어요. 처음으로 돌아가 다른 순서로 넣어 보세요.":!S.last?"숫자를 골라 넣어 보세요.":S.last.dup?`${S.last.x}${jo(S.last.x,"은","는")} 이미 있어요.`:`${S.last.path.join(" → ")} 자리에 매달았어요.`}</p>`,
       scene:S=>drawTree(bst(S.keys),S.last?.path||[],n=>S.last&&n.k===S.last.x?{tone:"acc"}:{})},
      {n:"치우친 트리",k:"직접 해보기",h:"순서대로 넣으면 한 줄이 돼요",
       b:`<p>같은 숫자라도 <b>넣는 순서</b>에 따라 모양이 달라요. 작은 것부터 차례로 넣으면 가지가 없는 줄이 돼서, 하나씩 찾는 것과 다를 게 없어요.</p>`,
       c:S=>ctl(picks("넣는 순서","ord",["골고루","작은 것부터"],S.ord)+`<div style="height:10px"></div>`+range("넣은 개수","n",S.n,1,7,1,S.n+"개","1","7"))+`<p>넣은 순서: ${keysOf(S).join(", ")}</p>`,
       r:`그래서 실제로는 스스로 균형을 맞추는 트리를 써요. 데이터베이스의 색인은 보통 가지가 아주 많은 B-트리 계열이에요.`,
       scene:S=>drawTree(bst(keysOf(S)))},
      {n:"힙",k:"직접 해보기",h:"부모는 자식보다 크지 않아요",
       b:`<p><b>힙</b>은 약속이 더 느슨해요. <b>부모가 자식보다 크지만 않으면</b> 돼요. 그래서 가장 작은 값이 늘 맨 위에 있어요.</p><p>빈칸 없이 채우기 때문에 앞쪽처럼 <b>배열 한 줄</b>에 담을 수 있어요.</p>`,
       c:S=>{ const p=S.i-1>>1, ch=[2*S.i+1,2*S.i+2].filter(j=>j<HEAP.length); return ctl(range("칸 번호","i",S.i,0,8,1,S.i+"번","0","8"))+`<p>${S.i?`부모는 (${S.i}−1)÷2${S.i%2?"":"에서 소수점을 버려"} → <b>${p}번</b>`:"맨 위라서 부모가 없어요"}, ${ch.length?`자식은 <b>${ch.join("번, ")}번</b>이에요.`:"자식은 없어요."}</p>`; },
       scene:S=>{ const near=[S.i,S.i?S.i-1>>1:-1,2*S.i+1,2*S.i+2], s=drawHeap(HEAP,[S.i],i=>({hit:["i",i],tone:i===S.i?"sun":near.includes(i)?"acc":""})); HEAP.forEach((e,i)=>{ const u=i-4; s.B.push({id:"ar"+i,x:282+u*50-23,y:282-u*50-23,z:0,w:46,d:46,h:12,top:String(e.v),ts:20,tone:i===S.i?"sun":near.includes(i)?"acc":"",hit:["i",i]}); }); s.L=[{id:"arl",x:282-4*50-60,y:282+4*50+60,z:0,dy:0,text:"배열",tone:"mute"}]; return s; }},
      {n:"힙에 넣기",k:"직접 해보기",h:"맨 끝에 놓고 위로 올라가요",
       b:`<p>새 값은 마지막 칸에 놓아요. <b>부모보다 작으면 자리를 바꾸며</b> 올라가고, 더 바꿀 게 없으면 멈춰요.</p>`,
       c:S=>{ const s=clampT(S,T(S)); return ctl(range("넣을 숫자","v",S.v,1,40,1,S.v,"1","40")+runBtns(700))+`<p>${s.end?`${s.n}번 비교해서 자리를 찾았어요.`:s.sw?"부모보다 작아서 자리를 바꿨어요.":s.on.length===2?`${s.a[s.on[0]].v}${jo(s.a[s.on[0]].v,"과","와")} 부모 ${s.a[s.on[1]].v}${jo(s.a[s.on[1]].v,"을","를")} 비교해요.`:"맨 끝 칸에 놓았어요."}</p>`; },
       scene:S=>{ const s=clampT(S,T(S)); return drawHeap(s.a,s.on); }},
      {n:"가장 작은 값 꺼내기",k:"직접 해보기",h:"맨 위를 꺼내고 다시 정리해요",
       b:`<p>맨 위를 꺼내면 빈자리에 <b>마지막 값을 올려요.</b> 작은 쪽 자식과 견줘서 <b>더 크면 바꾸며</b> 내려보내요.</p>`,
       c:S=>{ const s=clampT(S,T(S)); return ctl(runBtns(700))+`<p>${s.end?`정리가 끝났어요. 다음으로 작은 ${s.a[0].v}${jo(s.a[0].v,"이","가")} 맨 위로 왔어요.`:!s.out?"맨 위의 4가 가장 작아요. 이걸 꺼낼게요.":s.sw?"작은 자식과 자리를 바꿨어요.":s.on.length===2?`${s.a[s.on[0]].v}${jo(s.a[s.on[0]].v,"과","와")} 작은 자식 ${s.a[s.on[1]].v}${jo(s.a[s.on[1]].v,"을","를")} 비교해요.`:"마지막 값을 맨 위에 올렸어요."}</p>`; },
       r:`급한 일부터 처리하는 대기줄(우선순위 큐)을 보통 힙으로 만들어요. 다음다음 레슨의 길찾기도 힙을 쓰면 빨라져요.`,
       scene:S=>{ const s=clampT(S,T(S)), r=drawHeap(s.a,s.on); if(s.out){ r.B.push({id:"h"+s.out.id,x:120,y:-190,z:0,w:52,d:52,h:16,...CYL,top:String(s.out.v),ts:21,tone:"acc"}); r.L.push({id:"po",x:146,y:-164,z:16,dy:-40,text:"꺼낸 값",tone:"sun"}); } return {...r,V:[[172,-190,60]]}; }}
    ]};
})();

/* ───────── 그래프와 지도 ───────── */
function bfs(adj,s,goal){ const seen={[s]:0}, par={}, q=[s], order=[], T=[{cur:null,seen:{...seen},q:[...q],order:[]}]; while(q.length){ const u=q.shift(); order.push(u); if(u!==goal) for(const v of adj[u]) if(!(v in seen)){ seen[v]=seen[u]+1; par[v]=u; q.push(v); } T.push({cur:u,seen:{...seen},q:[...q],order:[...order],par}); if(u===goal) break; } return T; }
function dfs(adj,s){ const seen={[s]:0}, par={}, st=[s], order=[s], T=[{cur:null,seen:{},q:[],order:[]},{cur:s,seen:{...seen},q:[...st],order:[...order],par}]; while(st.length){ const u=st.at(-1), v=adj[u].find(w=>!(w in seen)); if(v!==undefined){ seen[v]=seen[u]+1; par[v]=u; st.push(v); order.push(v); T.push({cur:v,seen:{...seen},q:[...st],order:[...order],par}); } else { st.pop(); if(st.length) T.push({cur:st.at(-1),seen:{...seen},q:[...st],order:[...order],par,back:1}); } } T.push({cur:null,seen:{...seen},q:[],order:[...order],par}); return T; }
const trail=(par,s,g)=>{ const p=[g]; while(p[0]!==s){ if(par[p[0]]===undefined) return null; p.unshift(par[p[0]]); } return p; };
const COLS=9, ROWS=7, CELLS=COLS*ROWS, START=27, GOAL=35;
const nbr=i=>{ const r=Math.floor(i/COLS), c=i%COLS, o=[]; if(c<COLS-1) o.push(i+1); if(r>0) o.push(i-COLS); if(r<ROWS-1) o.push(i+COLS); if(c>0) o.push(i-1); return o; };
// 지도에서 길찾기. mode: bfs 온 칸 수 순서 · dfs 한 길로 깊게 · dij 온 값이 싼 순서 · astar 온 값 + 남은 칸
const DFS_ORDER={[COLS]:0,[-COLS]:1,1:2,[-1]:3}; // 아래, 위, 오른쪽, 왼쪽 순으로 먼저 가 봐요
const COSTS=[1,Infinity,3], far=(a,b)=>Math.abs(a%COLS-b%COLS)+Math.abs(Math.floor(a/COLS)-Math.floor(b/COLS));
function mapSearch(cells,mode,s=START,g=GOAL){
  const G={[s]:0}, par={}, shut=[], open=[{i:s,f:mode==="astar"?far(s,g):0,h:0,o:0}], T=[{cur:-1,G:{...G},shut:[]}]; let k=1; const closed=new Set();
  while(open.length){
    let b=open.length-1; if(mode!=="dfs") open.forEach((e,j)=>{ const c=open[b]; if(e.f<c.f||e.f===c.f&&(e.h<c.h||e.h===c.h&&e.o<c.o)) b=j; });
    const u=open.splice(b,1)[0].i; if(closed.has(u)) continue; closed.add(u); shut.push(u); T.push({cur:u,G:{...G},shut:[...shut]}); if(u===g) break;
    const ns=nbr(u); if(mode==="dfs") ns.sort((a,b)=>DFS_ORDER[b-u]-DFS_ORDER[a-u]);
    for(const v of ns){ const c=mode==="dij"||mode==="astar"?COSTS[cells[v]]:cells[v]===1?Infinity:1; if(c===Infinity||closed.has(v)) continue; const d=G[u]+c; if(mode==="dfs"||!(v in G)||d<G[v]){ G[v]=d; par[v]=u; const h=mode==="astar"?far(v,g):0; open.push({i:v,f:mode==="bfs"||mode==="dfs"?(mode==="bfs"?d:0):d+h,h,o:k++}); } }
  }
  const path=closed.has(g)?trail(par,s,g):null; T.push({cur:-1,G:{...G},shut:[...shut],path,end:1}); return T;
}
const readMap=rows=>rows.join("").split("").map(c=>c==="#"?1:c==="F"?2:0);
const MAZE=readMap([".........","..#..##..","..#...#..","..#.#.#..","..#.#.#..","....#....","....#...."]), WOOD=readMap([".........","..FFF.#..","..FFF.#..","..FFF.#..","..FFF.#..","...F..#..","........."]), OPEN=readMap(Array(7).fill("........."));
const cellsOf=S=>Array.from({length:CELLS},(_,i)=>S["c"+i]), putMap=(S,m)=>m.forEach((v,i)=>S["c"+i]=v);
// label(i): 칸에 적을 글자
function drawMap(S,s,label,next,goal=GOAL){
  const B=[], path=s.path||[];
  for(let i=0;i<CELLS;i++){
    const r=Math.floor(i/COLS), c=i%COLS, v=S["c"+i], x=-216+c*48, y=-168+r*48, end=i===START||i===goal, on=path.includes(i), shut=s.shut.includes(i), txt=v===1?"":label(i);
    B.push({id:"c"+i,x,y,z:0,w:44,d:44,h:v===1?14:8,top:i===START?"출발":i===goal?"도착":txt,ts:end?15:18,tone:v===1?"dark":end||on||i===s.cur?"sun":shut?"acc":"",hit:end?null:["c"+i,next(v)],delay:(r+c)*18});
    if(v===2) B.push({id:"t"+i,x:x+2,y:y+2,z:8,w:12,d:12,h:9,...CYL,tone:"dark thin",delay:(r+c)*18+80});
  }
  return {B,L:[]};
}

/* ═════════ 4. 그래프 돌아다니기 ═════════ */
const L4=(()=>{
  const POS={집:[-270,-130],공원:[-90,-130],학교:[90,-130],도서관:[270,-130],시장:[-180,0],역:[0,0],바다:[270,10],병원:[-180,130],서점:[30,130]}, NAMES=Object.keys(POS);
  const E=[["집","공원"],["공원","학교"],["학교","도서관"],["도서관","바다"],["집","시장"],["공원","역"],["시장","역"],["시장","병원"],["병원","서점"],["역","서점"],["서점","바다"]];
  const live=S=>E.filter(([a,b])=>!(S.step===3&&(S.e1&&a==="도서관"&&b==="바다"||S.e2&&a==="서점"&&b==="바다")));
  const adjOf=e=>Object.fromEntries(NAMES.map(n=>[n,e.filter(x=>x.includes(n)).map(x=>x[0]===n?x[1]:x[0])]));
  const T=S=>S.step===1?bfs(adjOf(E),"집"):S.step===2?dfs(adjOf(E),"집"):S.step===4?mapSearch(cellsOf(S),"bfs"):mapSearch(cellsOf(S),["bfs","dfs"][S.how]);
  const town=(S,tone,o={})=>({B:NAMES.map((n,i)=>{ const [x,y]=POS[n], w=n.length>2?84:66; return {id:"p"+i,x:x-w/2,y:y-28,z:0,w,d:56,h:34,face:n,fs:20,tone:"",...tone(n,i)}; }),W:live(S).map(([a,b])=>({from:"p"+NAMES.indexOf(a),to:"p"+NAMES.indexOf(b),tone:(o.edge||(()=>0))(a,b)?"sun":"solid"})),L:[]});
  const walk=(S,word)=>{ const s=clampT(S,T(S)), tree=(a,b)=>s.par&&(s.par[a]===b&&a in s.seen||s.par[b]===a&&b in s.seen), r=town(S,n=>({top:s.order.includes(n)?String(s.order.indexOf(n)+1):"",ts:22,tone:n===s.cur?"sun":s.order.includes(n)?"acc":s.q.includes(n)?"":"" ,...(S.step===1&&s.q.includes(n)&&n!==s.cur?{h:44}:{})}),{edge:tree}); s.q.forEach((n,i)=>r.B.push({id:"q_"+n,x:-290+i*92,y:235,z:0,w:84,d:46,h:12,top:n,ts:18,tone:i===(S.step===1?0:s.q.length-1)?"sun":""})); r.L.push({id:"ql",x:-345,y:258,z:6,dy:0,text:word,tone:"mute"}); return {...r,V:[[130,281,0]]}; };
  const route=S=>{ const t=bfs(adjOf(live(S)),"집",NAMES[S.g]).at(-1); return NAMES[S.g] in t.seen?trail(t.par,"집",NAMES[S.g]):null; };
  const mapPanel=(S,s)=>s.end?(s.path?`<p>${S.step===5&&S.how?"길을 찾긴 했는데":"찾았어요!"} <b>${s.path.length-1}칸</b>짜리 길이에요. ${s.shut.length}칸을 확인했어요.</p>`:`<p>길이 모두 막혔어요. 벽을 눌러 열어 주세요.</p>`):`<p>칸을 누르면 벽이 생기거나 사라져요. 벽을 바꾸면 길도 다시 계산해요.</p>`;
  return {id:"graph",title:"그래프 돌아다니기",sub:"점과 선으로 된 동네를 빠짐없이 돌아봐요.",legend:REAL,
    init:()=>({step:0,n:5,g:6,e1:0,e2:0,how:1,t:0,...Object.fromEntries(MAZE.map((v,i)=>["c"+i,v]))}),
    enter:S=>{ S.t=S.step===5?1e9:0; if(S.step===4) putMap(S,MAZE); }, changed:(S,k)=>{ if(k==="how") S.t=1e9; },
    acts:{next:S=>advance(S,T(S)), clear:S=>putMap(S,OPEN), reset:S=>putMap(S,MAZE)},
    goals:[["그래프: 점과 선",0],["가까운 곳부터 도는 BFS",1],["한 길로 깊이 가는 DFS",2],["가장 짧은 길 찾기",3],["지도에서 길찾기",4]],
    hud:S=>{ const s=S.step; if(s===0) return [["고른 곳",NAMES[S.n],1],["이어진 길",adjOf(E)[NAMES[S.n]].length+"개",0]]; if(s===3){ const r=route(S); return [["도착",NAMES[S.g],0],["가장 짧은 길",r?r.length-1+"번 이동":"없음",1]]; } const c=clampT(S,T(S)); if(s<3) return [["지금",c.cur||"–",1],["들른 곳",c.order.length+" / 9",0],[s===1?"기다리는 곳":"되돌아갈 길",c.q.length+"곳",0]]; return [["확인한 칸",c.shut.length+"칸",0],["길의 길이",c.path?c.path.length-1+"칸":"–",1]]; },
    steps:[
      {n:"점과 선",k:"직접 해보기",h:"이어진 것은 모두 그래프예요",
       b:`<p>장소를 <b>점</b>, 길을 <b>선</b>으로 나타낸 그림이 그래프예요. 친구 관계, 지하철 노선, 웹 페이지의 링크도 모두 그래프로 그릴 수 있어요.</p>`,
       c:S=>ctl(picks("한 곳을 골라 보세요","n",NAMES,S.n))+`<p><b>${NAMES[S.n]}</b>에서 바로 갈 수 있는 곳은 ${adjOf(E)[NAMES[S.n]].join(", ")}예요.</p>`.replace("시장예요","시장이에요").replace("서점예요","서점이에요").replace("도서관예요","도서관이에요").replace("병원예요","병원이에요"),
       scene:S=>{ const me=NAMES[S.n], a=adjOf(E)[me]; return town(S,(n,i)=>({tone:n===me?"sun":a.includes(n)?"acc":"",hit:["n",i]}),{edge:(x,y)=>x===me||y===me}); }},
      {n:"BFS",k:"직접 해보기",h:"가까운 곳부터 차례로 들러요",
       b:`<p>새로 알게 된 곳을 <b>줄 맨 뒤에</b> 세우고, 맨 앞부터 들러요. 그러면 집에서 한 번에 가는 곳, 두 번에 가는 곳 순서로 퍼져요. <b>너비 우선 탐색(BFS)</b>이라고 해요.</p>`,
       c:S=>{ const s=clampT(S,T(S)); return ctl(runBtns(800))+`<p>${s.cur?`<b>${s.cur}</b>에 들렀어요. 집에서 ${s.seen[s.cur]}번 만에 오는 곳이에요.`:"블록 위의 숫자는 들른 순서예요."}</p>`; },
       scene:S=>walk(S,"줄")},
      {n:"DFS",k:"직접 해보기",h:"갈 수 있는 데까지 가 봐요",
       b:`<p>이어진 곳 중 안 가 본 곳이 있으면 <b>계속 앞으로</b> 가고, 없으면 한 곳씩 되돌아와요. <b>깊이 우선 탐색(DFS)</b>이에요. 되돌아갈 길을 쌓아 두고 맨 위부터 꺼내요.</p>`,
       c:S=>{ const s=clampT(S,T(S)); return ctl(runBtns(800))+`<p>${s.back?`막혀서 <b>${s.cur}</b>${/[교다]$/.test(s.cur)?"로":"으로"} 되돌아왔어요.`:s.cur?`<b>${s.cur}</b>에 들렀어요.`:ended(S,T(S))?"집까지 돌아왔어요. 모든 곳을 들렀어요.":"미로에서 한쪽 벽을 짚고 가는 것과 비슷해요."}</p>`; },
       scene:S=>walk(S,"쌓은 길")},
      {n:"짧은 길",k:"직접 해보기",h:"BFS는 가장 짧은 길을 알아요",
       b:`<p>BFS는 가까운 곳부터 들르니까, 어떤 곳에 <b>처음 닿은 길이 가장 짧은 길</b>이에요. 길을 막고 다시 찾아보세요.</p>`,
       c:S=>{ const r=route(S); return ctl(picks("어디로 갈까요?","g",NAMES,S.g)+`<div class="lb">길 막기</div><div class="picks"><button type="button" data-set="e1" data-val="${1-S.e1}" aria-pressed="${!!S.e1}">도서관–바다</button><button type="button" data-set="e2" data-val="${1-S.e2}" aria-pressed="${!!S.e2}">서점–바다</button></div>`)+`<p>${r?r.length>1?r.join(" → "):"지금 있는 곳이에요.":"이어진 길이 하나도 없어요. 갈 수 없는 곳이에요."}</p>`; },
       scene:S=>{ const r=route(S)||[]; return town(S,(n,i)=>({hit:["g",i],tone:n===NAMES[S.g]&&!r.length?"bad":r.includes(n)?"sun":""}),{edge:(a,b)=>r.some((x,j)=>j&&(r[j-1]===a&&x===b||r[j-1]===b&&x===a))}); }},
      {n:"지도 위에서",k:"직접 해보기",h:"칸은 점, 맞닿은 칸끼리는 선이에요",
       b:`<p>지도의 칸을 점으로 보면 똑같이 풀려요. 숫자는 출발에서 <b>몇 칸 떨어졌는지</b>예요. 물결처럼 퍼지다가 도착에 닿으면 끝나요.</p>`,
       c:S=>ctl(runBtns(90)+act("clear","벽 모두 지우기",1))+mapPanel(S,clampT(S,T(S))),
       scene:S=>{ const s=clampT(S,T(S)); return drawMap(S,s,i=>i in s.G?String(s.G[i]):"",v=>1-v); }},
      {n:"둘의 차이",k:"직접 해보기",h:"DFS의 길은 짧지 않을 수 있어요",
       b:`<p>같은 지도를 두 방법으로 풀어요. DFS도 길을 찾지만, <b>처음 찾은 길이 가장 짧다는 보장이 없어요.</b></p>`,
       c:S=>ctl(picks("방법","how",["BFS","DFS"],S.how)+`<div style="height:10px"></div>`+playBtn("next","재생",90))+mapPanel(S,clampT(S,T(S))),
       r:`길이를 줄여야 하면 BFS, 빠짐없이 훑거나 순서를 정할 때는 DFS를 자주 써요.`,
       scene:S=>{ const s=clampT(S,T(S)); return drawMap(S,s,i=>s.shut.includes(i)?String(S.how?s.shut.indexOf(i):s.G[i]):"",v=>1-v); }}
    ]};
})();

/* ───────── 값이 있는 길 ───────── */
function dijkstra(adj,s){ const D={[s]:0}, par={}, shut=[], T=[{cur:null,D:{...D},par:{},shut:[]}]; for(;;){ let u=null; for(const k in D) if(!shut.includes(k)&&(u===null||D[k]<D[u])) u=k; if(u===null) break; shut.push(u); const up=[]; for(const [v,w] of adj[u]) if(!shut.includes(v)&&(!(v in D)||D[u]+w<D[v])){ if(v in D) up.push(v); D[v]=D[u]+w; par[v]=u; } T.push({cur:u,D:{...D},par:{...par},shut:[...shut],up}); } return T; }

/* ═════════ 5. 가장 싼 길 찾기 ═════════ */
const L5=(()=>{
  const POS={집:[-280,-40],공원:[-110,-150],시장:[-110,80],역:[90,-150],서점:[90,80],바다:[280,-40]}, NAMES=Object.keys(POS);
  const edges=S=>[["집","공원",4],["집","시장",2],["시장","공원",1],["공원","역",5],["시장","서점",8],["서점","역",2],["역","바다",S.w],["서점","바다",6]];
  const adjOf=e=>Object.fromEntries(NAMES.map(n=>[n,e.filter(x=>x[0]===n||x[1]===n).map(x=>[x[0]===n?x[1]:x[0],x[2]])]));
  const ROUTE=[["집","공원","역","바다"],["집","시장","서점","바다"],["집","시장","공원","역","바다"]];
  const cost=(S,r)=>r.slice(1).reduce((a,n,i)=>a+edges(S).find(e=>e.includes(n)&&e.includes(r[i]))[2],0);
  const MAPS=[OPEN,MAZE,WOOD], MODE=["dij","astar"];
  const T=S=>S.step===1?dijkstra(adjOf(edges(S)),"집"):mapSearch(cellsOf(S),S.step===2?"dij":S.step===4?"astar":MODE[S.how]);
  const onWay=(r,a,b)=>r.some((x,j)=>j&&(r[j-1]===a&&x===b||r[j-1]===b&&x===a));
  function net(S,way,o){ const e=edges(S); return {B:NAMES.map((n,i)=>{ const [x,y]=POS[n]; return {id:"w"+i,x:x-36,y:y-30,z:0,w:72,d:60,h:34,face:n,tone:way.includes(n)?"sun":"",ts:22,...o(n)}; }),W:e.map(([a,b])=>({from:"w"+NAMES.indexOf(a),to:"w"+NAMES.indexOf(b),tone:onWay(way,a,b)?"sun":"solid"})),L:e.map(([a,b,w])=>{ const p=POS[a], q=POS[b]; return {id:`e${a}${b}`,x:(p[0]+q[0])/2,y:(p[1]+q[1])/2,z:0,dy:0,text:String(w),tone:onWay(way,a,b)?"sun":""}; })}; }
  const sum=(S,s)=>s.path?s.path.slice(1).reduce((a,i)=>a+COSTS[S["c"+i]],0):null;
  const tell=(S,s)=>s.end?(s.path?`<p>가장 싼 길의 값은 <b>${sum(S,s)}</b>, 확인한 칸은 ${s.shut.length}칸이에요.</p>`:`<p>길이 모두 막혔어요. 벽을 눌러 바꿔 보세요.</p>`):`<p>칸을 누를 때마다 들판 → 벽 → 숲으로 바뀌어요.</p>`;
  const cyc=v=>(v+1)%3;
  return {id:"path",title:"가장 싼 길 찾기",sub:"길마다 드는 값이 다를 때, 헤매지 않고 가장 싼 길을 찾아요.",legend:"들판은 1, 나무가 있는 숲은 3이 들어요. 실제로 계산한 결과예요.",
    init:()=>({step:0,r:0,w:3,t:0,goal:35,how:0,m:0,...Object.fromEntries(WOOD.map((v,i)=>["c"+i,v]))}),
    enter:S=>{ S.t=S.step===5?1e9:0; if(S.step===0) S.w=3; if(S.step===2||S.step===4) putMap(S,WOOD); if(S.step===3) putMap(S,OPEN); if(S.step===5) putMap(S,MAPS[S.m]); },
    changed:(S,k)=>{ if(k==="m") putMap(S,MAPS[S.m]); if(k==="m"||k==="how") S.t=1e9; },
    acts:{next:S=>advance(S,T(S)), clear:S=>putMap(S,OPEN)},
    goals:[["이동 횟수와 값은 달라요",0],["싼 곳부터 확정하는 다익스트라",1],["지형이 있는 지도",2],["남은 거리를 어림하기",3],["목표를 향해 가는 A*",4]],
    hud:S=>{ const s=S.step; if(s===0) return [["이동",ROUTE[S.r].length-1+"번",0],["드는 값",cost(S,ROUTE[S.r]),1]]; if(s===3) return [["출발에서 어림",far(START,S.goal)+"칸",1]]; const c=clampT(S,T(S)); if(s===1) return [["확정한 곳",c.shut.length+" / 6",0],["바다까지",c.D.바다??"–",1]]; const x=sum(S,c); if(s===5) return [["다익스트라",mapSearch(cellsOf(S),"dij").at(-1).shut.length+"칸 확인",!S.how],["A*",mapSearch(cellsOf(S),"astar").at(-1).shut.length+"칸 확인",S.how],["길의 값",x??"–",0]]; return [["확인한 칸",c.shut.length+"칸",0],["길의 값",x??"–",1]]; },
    steps:[
      {n:"길마다 다른 값",k:"직접 해보기",h:"적게 움직인다고 싸지는 않아요",
       b:`<p>길 위의 숫자는 <b>지나가는 데 드는 값</b>이에요. 시간이나 요금이라고 생각하면 돼요. 집에서 바다까지 가는 길을 비교해 보세요.</p>`,
       c:S=>ctl(picks("어떤 길로 갈까요?","r",["공원 쪽","서점 쪽","시장 들렀다가"],S.r))+`<p>${ROUTE[S.r].join(" → ")}: 모두 <b>${cost(S,ROUTE[S.r])}</b>${jo(cost(S,ROUTE[S.r]),"이","가")} 들어요.</p><p>${S.r===2?"한 번 더 움직이는데도 가장 싸요. BFS처럼 이동 횟수만 세면 이 길을 놓쳐요.":"더 싼 길이 있을까요?"}</p>`,
       scene:S=>net(S,ROUTE[S.r],()=>({}))},
      {n:"다익스트라",k:"직접 해보기",h:"지금까지 가장 싼 곳부터 확정해요",
       b:`<p>블록 위의 숫자는 <b>지금까지 알아낸 가장 싼 값</b>이에요. 아직 확정 안 한 곳 중 가장 작은 곳을 확정하고, 거기서 갈 곳의 값을 고쳐요.</p>`,
       c:S=>{ const s=clampT(S,T(S)), fin=ended(S,T(S)); return ctl(range("역–바다 길의 값","w",S.w,1,9,1,S.w,"1","9")+runBtns(900))+`<p>${fin?`바다까지 <b>${s.D.바다}</b>: ${trail(s.par,"집","바다").join(" → ")}`:s.cur?`<b>${s.cur}</b> 확정! ${s.up.length?`${s.up.join(", ")}까지 더 싼 길을 찾아서 값을 고쳤어요.`:"이보다 싸게 올 방법은 없어요."}`:"집은 0에서 시작해요."}</p>`; },
       scene:S=>{ const s=clampT(S,T(S)), way=ended(S,T(S))?trail(s.par,"집","바다"):[]; return net(S,way,n=>({top:n in s.D?String(s.D[n]):"?",ts:24,tone:way.includes(n)||n===s.cur?"sun":s.shut.includes(n)?"acc":""})); }},
      {n:"숲이 있는 지도",k:"직접 해보기",h:"숲은 돌아가는 게 나을 수도 있어요",
       b:`<p>들판 한 칸은 1, 나무가 있는 숲은 3이 들어요. 다익스트라는 <b>값이 싼 칸부터</b> 퍼져 나가요.</p>`,
       c:S=>ctl(runBtns(70)+act("clear","모두 들판으로",1))+tell(S,clampT(S,T(S))),
       scene:S=>{ const s=clampT(S,T(S)); return drawMap(S,s,i=>i in s.G?String(s.G[i]):"",cyc); }},
      {n:"남은 거리 어림",k:"직접 해보기",h:"목표가 어느 쪽인지는 알아요",
       b:`<p>다익스트라는 목표의 반대쪽도 똑같이 뒤져요. 그런데 <b>가로로 몇 칸, 세로로 몇 칸 남았는지</b>는 바로 셀 수 있어요. 칸의 숫자가 그 어림값이에요.</p>`,
       c:S=>`<p>${S.goal===START?"출발과 도착이 같은 자리라 0칸이에요.":"칸을 눌러 도착 자리를 옮겨 보세요."}</p>`+ctl(range("도착 자리","goal",S.goal,0,CELLS-1,1,`${Math.floor(S.goal/COLS)+1}줄 ${S.goal%COLS+1}칸`,"처음","끝"))+`<p>벽이 있으면 실제로는 더 멀 수 있어요. 하지만 <b>이보다 가까울 수는 없어요.</b> 그래서 믿고 쓸 수 있어요.</p>`,
       scene:S=>{ const g=S.goal, r=drawMap(S,{shut:[],cur:-1},i=>String(far(i,g)),()=>0,g); r.B.forEach(b=>{ const i=+b.id.slice(1); b.hit=i===START?null:["goal",i]; b.h=8+far(i,g)*1.6; if(i!==START&&i!==g) b.tone=far(i,g)<4?"acc":""; }); return r; }},
      {n:"A*",k:"직접 해보기",h:"온 값과 남은 거리를 더해요",
       b:`<p><b>A*</b>는 ‘여기까지 온 값 + 남은 어림값’이 가장 작은 칸부터 봐요. 칸의 숫자가 그 합이에요. 목표 쪽 칸을 먼저 보니까 덜 헤매요.</p>`,
       c:S=>ctl(runBtns(70)+act("clear","모두 들판으로",1))+tell(S,clampT(S,T(S))),
       scene:S=>{ const s=clampT(S,T(S)); return drawMap(S,s,i=>i in s.G?String(s.G[i]+far(i,GOAL)):"",cyc); }},
      {n:"나란히 비교",k:"직접 해보기",h:"답은 같고, 덜 뒤져요",
       b:`<p>어림값이 실제보다 크지 않아서 A*도 <b>가장 싼 길</b>을 찾아요. 숫자가 적힌 칸이 확인한 칸이에요.</p>`,
       c:S=>{ const c=cellsOf(S), a=mapSearch(c,"dij").at(-1), b=mapSearch(c,"astar").at(-1); return ctl(picks("지도","m",["빈 들판","벽","숲"],S.m)+`<div style="height:10px"></div>`+picks("방법","how",["다익스트라","A*"],S.how)+`<div style="height:10px"></div>`+playBtn("next","재생",70))+`<p>${a.path?`다익스트라는 ${a.shut.length}칸, A*는 <b>${b.shut.length}칸</b>을 봤어요. ${a.shut.length-b.shut.length>15?"차이가 커요!":"벽과 숲의 자리에 달렸어요."}`:"길이 모두 막혔어요."}</p>`; },
       r:`게임 캐릭터의 길찾기에 A*와 그 변형을 많이 써요.`,
       scene:S=>{ const s=clampT(S,T(S)); return drawMap(S,s,i=>s.shut.includes(i)?String(s.G[i]+(S.how?far(i,GOAL):0)):"",cyc); }}
    ]};
})();

return Object.fromEntries([L1,L2,L3,L4,L5].map(l=>[l.id,l]));
})();
