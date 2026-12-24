"use strict";
/* ═════════ 4장 빠르고 안전하게 ═════════
   색인, 실행 계획, 잠금, 격리 수준은 장면 모의실험이에요. SQL은 SQLX로 실제 실행하고, 읽은 줄 수·층 수·질문 수·기다린 시간은 코드로 계산해요. */
const [INDEX_,EXPLAIN_,TXN,CONCUR,SAFESQL]=(()=>{
const mk=o=>({legend:SIM,key:"",init:()=>({step:0,...JSON.parse(JSON.stringify(o.state||{}))}),enter:()=>{},acts:{},...o,hud:S=>o.steps[S.step].hud(S)});
const T=(cols,rows)=>({cols,rows});
const SHOP={
  flowers:T(["id","name","color","price"],[[1,"장미","빨강",3000],[2,"튤립","노랑",2500],[3,"백합","하양",4000],[4,"해바라기","노랑",3500],[5,"안개꽃","하양",1500],[6,"수국","파랑",6000],[7,"카네이션","빨강",2000],[8,"데이지","하양",1200]]),
  customers:T(["id","name","town"],[[1,"가람","언덕길"],[2,"나래","강변"],[3,"다온","시장통"],[4,"라희","언덕길"],[5,"마루","강변"],[6,"바다","시장통"]]),
  orders:T(["id","customer_id","flower_id","qty","day"],[[1,1,1,3,"월"],[2,2,2,5,"월"],[3,1,3,1,"화"],[4,3,5,4,"화"],[5,4,1,2,"수"],[6,2,4,2,"수"],[7,1,6,1,"목"],[8,5,2,3,"목"],[9,3,1,5,"금"],[10,1,8,12,"금"],[11,4,3,2,"토"],[12,2,1,1,"토"]])
};
const shopDb=()=>SQLX.db(SHOP,5);
const BIGROWS=(()=>{ const r=rng(11), d=["월","화","수","목","금","토"]; return seq(600,i=>[i+1,1+Math.floor(r()*6),1+Math.floor(r()*8),1+Math.floor(r()*12),d[Math.floor(r()*6)]]); })();
const BIGCOLS=["id","customer_id","flower_id","qty","day"];
// 600줄짜리 주문 표에 색인(idx: "열|열,열")을 만들고 질문을 실제로 실행해요
const bigRun=memo((idx,sql)=>{ const db=SQLX.db({orders:T(BIGCOLS,BIGROWS),customers:SHOP.customers},3); if(idx) for(const x of idx.split("|")) db.run(`CREATE INDEX ix_${x.replace(/\W/g,"")} ON orders(${x})`); const r=db.run(sql); return {read:r.read,n:r.rows.length,err:r.error,steps:SQLX.explain(db,sql)}; });
const cell=v=>esc(v===null?"NULL":String(v));
const tbl=(r,max=6)=>r.error?`<p class="sqlerr">${esc(r.error)}</p>`:`<div class="res" style="display:block">${table(r.cols.map(esc),r.rows.slice(0,max).map(x=>x.map(cell)))}</div>`;
const lg=v=>Math.log10(v+1);
// 한 줄에 놓는 작은 단추들: [[act 이름, 글, 눌림 여부], …]
const togs=(label,items)=>`<div class="lb">${label}</div><div class="picks">${items.map(([a,t,on])=>`<button type="button" data-act="${a}" aria-pressed="${!!on}">${t}</button>`).join("")}</div>`;
// 전체 줄 · 읽은 줄 · 찾은 줄을 세 기둥으로
const readScene=(total,read,found,label="읽은 줄")=>{ const h=v=>10+lg(v)*40, X=[-90,90,270], v=[total,read,found], t=["전체",label,"찾은 줄"], m=["steel",read>=total?"bad":"sun","green"];
  const db=part("db","db",-290,0,{w:84,d:84,h:80}), B=v.map((n,i)=>part("bar","b"+i,X[i],0,{w:56,d:50,h:h(n),m:m[i],grow:1,delay:i*50}));
  return {B:[db,...B],L:[under(db,"주문 표"),...B.map((b,i)=>(i%2?under:above)(b,`${t[i]} ${num(v[i])}`,{tone:i===1?(read>=total?"bad":"sun"):"mute"}))],W:[{...link(db,B[0]),flow:go2(1.6,"sun",2)}],V:[[-290,0,100],[270,0,100]]}; };

/* ═════════ 1. 찾아보기 색인 ═════════ */
const IXQ=["day = '금'","customer_id = 3","qty >= 5"], BIGQ=["id = 417","day = '금'","qty = 5"], BIGI=["","id","day","qty"], BIGN=["색인 없음","id에","day에","qty에"];
const COMB=["day = '금' AND customer_id = 3","customer_id = 3","day = '금'"], COMBI=["","day,customer_id","customer_id,day"], COMBN=["색인 없음","(day, customer_id)","(customer_id, day)"];
const USE=[["day = '금'",1,"열을 그대로 견주어요"],["day LIKE '금%'",1,"앞부분이 정해진 글자예요"],["day LIKE '%금'",0,"앞이 %라서 어디서 시작할지 몰라요"],["qty = 5",1,"열을 그대로 견주어요"],["ABS(qty) = 5",0,"열에 함수를 씌워서 색인의 값과 달라요"]];
const levels=(n,b)=>{ let l=0,c=1; while(c<n){ c*=b; l++; } return l; };
const probes=(n,t)=>{ let lo=1,hi=n,k=0; while(lo<=hi){ k++; const m=Math.floor((lo+hi)/2); if(m===t) break; m<t?lo=m+1:hi=m-1; } return k; };
const NS=[12,1000,1e5,1e6,1e8], BR=[2,10,100,500], NT=[1e4,1e6,1e8];
const INDEX_=mk({id:"index",title:"찾아보기 색인",sub:"책 뒤의 찾아보기처럼, 읽을 줄을 확 줄여요.",key:"색인 인덱스 index full scan 이진 탐색 B-tree 복합 색인 쓰기 비용",
  state:{q1:1,n2:3,b3:1,nt:1,q4:0,i4:0,q5:0,i5:1,u6:0,ni:2,rows:1000},
  goals:[["전체를 읽는 비용",0],["반씩 줄이기",1],["가지 많은 나무",2],["어느 열에 만들까",3],["두 열 색인",4],["색인이 안 듣는 조건",5],["쓰기 비용",6]],
  steps:[
  {n:"끝까지 읽기",k:"직접 해보기",h:"색인이 없으면 처음부터 끝까지예요",
   b:`<p>도서관에서 책을 찾으려고 서가를 끝까지 걸으면 오래 걸려요. 색인이 없는 열로 찾으면 DB도 모든 줄을 읽는 <b>전체 훑기</b>를 해요.</p>`,
   c:S=>{ const r=shopDb().run(`SELECT * FROM orders WHERE ${IXQ[S.q1]}`); return ctl(picks("찾는 조건","q1",IXQ,S.q1))+`<p>주문 12줄을 모두 읽었어요(<b>읽은 줄 ${r.read}</b>). 맞는 줄은 ${r.rows.length}줄뿐이에요.</p>`; },
   r:`읽는 줄 수는 표 크기에 따라 늘어요. 100만 줄 표라면 같은 질문도 100만 줄을 읽어요.`,
   hud:S=>{ const r=shopDb().run(`SELECT * FROM orders WHERE ${IXQ[S.q1]}`); return [["읽은 줄",r.read+"줄",1],["찾은 줄",r.rows.length+"줄",0]]; },
   scene:S=>{ const r=shopDb().run(`SELECT * FROM orders WHERE ${IXQ[S.q1]}`), hit=new Set(r.rows.map(x=>x[0])), db=part("db","db",-290,0,{w:92,d:92,h:84}), B=seq(12,i=>part("pack","r"+i,-110+(i%6)*66,(Math.floor(i/6)-.5)*72,{w:46,d:42,h:24,m:hit.has(i+1)?"green":"sun",text:String(i+1),fs:13,delay:i*25}));
     return {B:[db,...B],L:[under(db,"주문 표"),{id:"t",x:-77,y:-100,z:30,dy:-30,text:`12줄 중 ${r.read}줄을 읽어요`,tone:"sun"}],W:[{...link(db,B[0],{at:-200}),flow:go2(1.5,"sun",2)}],V:[[-300,-110,0],[160,110,0]]}; }},
  {n:"반씩 줄이기",k:"직접 해보기",h:"줄 세운 목록은 반씩 버려요",legend:"높이는 10배마다 한 칸 올라가는 눈금이에요.",
   b:`<p>번호순으로 줄 세워 두면 가운데를 보고 위쪽이나 아래쪽 반을 통째로 버릴 수 있어요. <b>2진 탐색</b>이에요. 한 번에 절반씩 줄어요.</p>`,
   c:S=>{ const n=NS[S.n2], p=probes(n,Math.ceil(n*.7)); return ctl(range("표의 줄 수","n2",S.n2,0,4,1,big(n)+"줄","12줄","1억 줄"))+`<p>${big(n)}줄에서 한 줄을 찾는 데 가운데를 <b>${p}번</b> 봤어요. 계산하면 log₂(${big(n)}) 올림은 ${Math.ceil(Math.log2(n+1))}이에요. 다 읽으면 ${big(n)}번이에요.</p>`; },
   r:`줄 세운 상태를 유지해야 해서 줄을 넣을 때 자리를 찾아야 해요. 이 부분은 algo 앱의 이진 탐색에서 더 깊게 다뤄요.`,
   hud:S=>{ const n=NS[S.n2]; return [["다 읽기",big(n)+"번",0],["반씩 줄이기",probes(n,Math.ceil(n*.7))+"번",1]]; },
   scene:S=>{ const n=NS[S.n2], p=probes(n,Math.ceil(n*.7)), a=part("bar","a",-70,0,{w:80,d:64,h:10+lg(n)*34,m:"bad",grow:1}), b=part("bar","b",120,0,{w:80,d:64,h:10+lg(p)*34,m:"green",grow:1});
     return {B:[a,b],L:[above(a,`다 읽기 ${big(n)}번`,{tone:"bad"}),above(b,`반씩 줄이기 ${p}번`,{tone:"ok"})],V:[[0,0,170]]}; }},
  {n:"가지 많은 나무",k:"직접 해보기",h:"가지가 많을수록 층이 낮아져요",legend:"100만 줄이나 선택한 줄 수를 층 수로 바꾼 계산이에요.",
   b:`<p>DB의 색인은 보통 가지가 아주 많은 <b>나무</b>예요. 층마다 가지 수만큼 갈래로 나뉘어서 몇 층만 내려가면 줄에 닿아요.</p>`,
   c:S=>{ const b=BR[S.b3], n=NT[S.nt], l=levels(n,b); return ctl(picks("가지 수","b3",BR.map(x=>x+"갈래"),S.b3)+picks("표의 줄 수","nt",NT.map(x=>big(x)+"줄"),S.nt))+`<p>${b}갈래 나무는 ${b}<sup>${l}</sup> ≥ ${big(n)}이라서 <b>${l}층</b>이면 돼요. ${l<=4?"몇 걸음이면 줄에 닿아요.":"층이 많아서 내려갈 길이 길어요."}</p>`; },
   r:`DB의 나무 색인은 한 칸에 수백 개를 담아서 수억 줄도 대개 서너 층이에요. 정확한 가지 수는 DB와 설정마다 달라요.`,
   hud:S=>[["가지 수",BR[S.b3]+"갈래",0],["층 수",levels(NT[S.nt],BR[S.b3])+"층",1]],
   scene:S=>{ const l=levels(NT[S.nt],BR[S.b3]), k=Math.min(l,8), B=seq(k,i=>part("pad","L"+i,0,0,{z:(k-1-i)*26,w:60+i*(150/Math.max(1,k-1)),d:44+i*(100/Math.max(1,k-1)),h:10,m:i===k-1?"sun":"pad",text:i===0?"뿌리":i===k-1?"줄이 있는 곳":"",fs:14,delay:i*60}));
     return {B,L:[{id:"t",x:0,y:0,z:k*26+14,dy:-40,text:l>8?`모두 ${l}층 (8층만 그렸어요)`:`${l}층`,tone:"sun"}],V:[[0,0,k*26+30],[0,0,0]]}; }},
  {n:"어느 열에",k:"직접 해보기",h:"자주 찾는 열에 색인을 만들어요",legend:"주문 600줄에서 실제로 실행한 읽은 줄 수예요.",
   b:`<p>색인은 열마다 따로 만들어요. 찾는 열에 색인이 있어야 쓸 수 있고, 값 종류가 많을수록 줄을 더 잘 가려요.</p>`,
   c:S=>{ const r=bigRun(BIGI[S.i4],`SELECT * FROM orders WHERE ${BIGQ[S.q4]}`); return ctl(picks("찾는 조건","q4",BIGQ,S.q4)+picks("색인을 만든 열","i4",BIGN,S.i4))+`<p>읽은 줄 <b>${r.read}</b>, 찾은 줄 ${r.n}. ${r.read>=600?(S.i4?"다른 열의 색인은 이 조건을 못 도와요.":"색인이 없으니 전체를 읽어요."):r.read<=2?"고유한 번호라 딱 맞는 줄로 가요.":"값 종류가 적어서 맞는 줄이 많아요."}</p>`; },
   r:`id처럼 값이 겹치지 않는 열이 색인 효과가 커요. 값이 두세 종류뿐인 열은 대개 색인 이득이 작아요.`,
   hud:S=>{ const r=bigRun(BIGI[S.i4],`SELECT * FROM orders WHERE ${BIGQ[S.q4]}`); return [["읽은 줄",r.read+"줄",1],["찾은 줄",r.n+"줄",0]]; },
   scene:S=>{ const r=bigRun(BIGI[S.i4],`SELECT * FROM orders WHERE ${BIGQ[S.q4]}`); return readScene(600,r.read,r.n); }},
  {n:"두 열 색인",k:"직접 해보기",h:"두 열 색인은 앞 열부터 써요",legend:"주문 600줄에서 실제로 실행한 읽은 줄 수예요.",
   b:`<p>두 열 색인은 전화번호부와 같아요. 앞 열로 먼저 정렬돼서 앞 열이 있어야 써요.</p>`,
   c:S=>{ const r=bigRun(COMBI[S.i5],`SELECT * FROM orders WHERE ${COMB[S.q5]}`); return ctl(picks("찾는 조건","q5",["day와 손님","손님만","day만"],S.q5)+picks("색인","i5",COMBN,S.i5))+`<p>읽은 줄 <b>${r.read}</b>, 찾은 줄 ${r.n}. ${r.read>=600?"앞 열이 없거나 색인이 없어요.":"앞 열부터 이어져 색인을 썼어요."}</p>`; },
   r:`일부 DB는 건너뛰며 쓰기도 해요. 자주 쓰는 열을 앞에 두는 게 기본이에요.`,
   hud:S=>{ const r=bigRun(COMBI[S.i5],`SELECT * FROM orders WHERE ${COMB[S.q5]}`); return [["읽은 줄",r.read+"줄",1],["찾은 줄",r.n+"줄",0]]; },
   scene:S=>{ const r=bigRun(COMBI[S.i5],`SELECT * FROM orders WHERE ${COMB[S.q5]}`); return readScene(600,r.read,r.n); }},
  {n:"안 듣는 조건",k:"직접 해보기",h:"앞에 %가 있거나 열을 가공하면 못 써요",legend:"찾은 줄은 실제로 실행했고, 색인을 쓸 수 있는지는 이 앱의 모형 규칙이에요.",
   b:`<p>day와 qty에 색인이 있어요. 찾는 조건이 어떻게 생겼는지에 따라 색인을 쓸 수도, 못 쓸 수도 있어요.</p>`,
   c:S=>{ const [w,ok,why]=USE[S.u6], r=bigRun("day|qty",`SELECT * FROM orders WHERE ${w}`), read=ok?r.n:600; return ctl(picks("조건","u6",USE.map(u=>u[0]),S.u6))+`<p>${ok?"색인을 써요":"색인을 못 써요"}. ${why}. 읽은 줄 <b>${read}</b>, 찾은 줄 ${r.n}.</p>`; },
   r:`열을 가공한 조건은 qty = 5처럼 열을 그대로 두고 상수 쪽을 바꿔 쓰면 색인을 살릴 수 있어요. LIKE의 앞부분 일치는 DB마다 달라요.`,
   hud:S=>{ const [w,ok]=USE[S.u6], r=bigRun("day|qty",`SELECT * FROM orders WHERE ${w}`); return [["색인",ok?"써요":"못 써요",1],["읽은 줄",(ok?r.n:600)+"줄",0]]; },
   scene:S=>{ const [w,ok]=USE[S.u6], r=bigRun("day|qty",`SELECT * FROM orders WHERE ${w}`); return readScene(600,ok?r.n:600,r.n); }},
  {n:"쓰기 비용",k:"직접 해보기",h:"줄을 넣을 때마다 색인도 고쳐요",legend:EX,
   b:`<p>색인은 공짜가 아니에요. 줄을 하나 넣으면 표에도 쓰고 <b>색인마다</b> 자리를 찾아 또 써야 해요. 읽기는 빨라지고 쓰기는 느려져요.</p>`,
   c:S=>{ const n=S.rows, w=n*(1+S.ni); return ctl(range("넣을 줄","rows",S.rows,1000,50000,1000,num(n)+"줄","1,000","50,000")+range("색인 수","ni",S.ni,0,5,1,S.ni+"개","없음","5개"))+`<p>쓰는 횟수는 ${num(n)} × (표 1 + 색인 ${S.ni}) = <b>${num(w)}번</b>이에요. 색인이 없을 때의 ${num(S.ni+1)}배예요.</p>`; },
   r:`읽기가 많은 열에만 만들고, 안 쓰는 색인은 지워요. 표를 크게 바꾸기 전에 색인을 잠시 빼기도 해요.`,
   hud:S=>[["쓰는 횟수",num(S.rows*(1+S.ni))+"번",1],["색인 수",S.ni+"개",0]],
   scene:S=>{ const u=S.rows/50000*150+8, B=seq(1+S.ni,i=>part("bar","w"+i,-260+i*104,0,{w:44,d:50,h:u,m:i?"sun":"acc",grow:1,delay:i*40})); return {B,L:[above(B[0],"표",{tone:"mute"}),...B.slice(1).map((b,i)=>((i+1)%2?under:above)(b,"색인"+(i+1),{tone:"sun"}))],V:[[0,0,190]]}; }}
  ]});

/* ═════════ 2. 실행 계획 읽기 ═════════ */
const PNAME={FROM:"읽기",JOIN:"잇기","LEFT JOIN":"잇기",WHERE:"거르기","GROUP BY":"묶기",HAVING:"묶음 거르기",SELECT:"열 고르기",DISTINCT:"겹침 빼기","ORDER BY":"줄 세우기",LIMIT:"자르기"};
const PQ=["SELECT day, COUNT(*) AS cnt FROM orders GROUP BY day HAVING COUNT(*) >= 100 ORDER BY cnt DESC","SELECT c.name, o.qty FROM orders o JOIN customers c ON o.customer_id = c.id WHERE o.qty >= 10","SELECT * FROM orders WHERE day = '금' ORDER BY qty DESC LIMIT 5"], PQN=["요일별","손님 잇기","금요일 5개"];
const plan=(idx,sql)=>bigRun(idx,sql).steps.filter(s=>PNAME[s.name]);
const plan2=q=>plan("",PQ[q]).filter(s=>s.name!=="SELECT");
const planTable=(st,on=-1)=>table(["하는 일","남은 줄","방법"],st.map((s,i)=>{ const b=t=>i===on?`<b>${t}</b>`:t; return [b(`${i+1}. `+PNAME[s.name]+(s.table?` ${esc(s.table)}`:"")),b(s.n+"줄"),b(s.name==="FROM"?(s.index?"색인":"끝까지"):"–")]; }));
const SC=[10,100,1000,10000,100000], SP=[1,10,30,60], icost=(n,p)=>levels(n,100)+Math.ceil(n*p/100)*3;
const JO=["손님 표부터","주문 표부터"], JM=["하나씩 견주기","색인으로 찾기"];
const jcost=(o,m,M)=>o===0?(m===0?600:1+M):(m===0?3600:600);
const NC=[6,50,200,1000], CP=[["id",8],["name",24],["day",4],["memo",500]], CQ=["SELECT * (모든 열)","id, name, day","name만"], CIDX=[[0,1,2,3],[0,1,2],[1]], RW=[1000,10000,100000];
const bsum=(k,r)=>CIDX[k].reduce((a,i)=>a+CP[i][1],0)*RW[r];
const SLOW=[["주문 목록 화면",5,20000],["월말 통계",2000,3],["손님 검색",40,3000]];
const EXPLAIN_=mk({id:"query-plan",title:"실행 계획 읽기",sub:"DB가 고른 길을 쉬운 표로 읽어 봐요.",key:"실행 계획 explain 전체 훑기 조인 순서 N+1 SELECT * 느린 질문",
  state:{i1:0,q2:0,pl:0,n3:2,p3:1,o4:0,m4:0,nc:1,k6:0,r6:1,m7:0},
  goals:[["DB가 길을 골라요",0],["계획 한 줄씩 읽기",1],["작은 표는 다 읽기",2],["잇는 순서와 방법",3],["N+1 질문",4],["필요한 열만",5],["느린 질문 찾기",6]],
  steps:[
  {n:"길 고르기",k:"직접 해보기",h:"같은 질문도 길이 둘이에요",legend:"주문 600줄에서 실제로 실행했어요. 표는 이 앱만의 모양이에요.",
   b:`<p>네비게이션이 길을 고르듯, DB도 질문을 받으면 읽는 길을 먼저 정해요. 이 길을 적은 표가 <b>실행 계획</b>이에요.</p>`,
   c:S=>{ const st=plan(S.i1?"customer_id":"","SELECT * FROM orders WHERE customer_id = 3"); return ctl(picks("색인","i1",["없음","customer_id에 있음"],S.i1))+planTable(st,0)+`<p>${S.i1?"색인이 있어서 필요한 줄로 바로 가요.":"색인이 없어서 모든 줄을 읽어요."}</p>`; },
   r:`실행 계획을 보는 명령과 모양은 DB마다 달라요. 여기서는 앱이 쉽게 고쳐 그린 표를 봐요.`,
   hud:S=>{ const f=plan(S.i1?"customer_id":"","SELECT * FROM orders WHERE customer_id = 3")[0]; return [["읽은 줄",f.read+"줄",1],["방법",f.index?"색인":"끝까지",0]]; },
   scene:S=>{ const r=bigRun(S.i1?"customer_id":"","SELECT * FROM orders WHERE customer_id = 3"); return readScene(600,r.read,r.n); }},
  {n:"계획 읽기",k:"직접 해보기",h:"계획은 위에서 아래로 한 줄씩 읽어요",legend:"주문 600줄에서 실제로 실행한 줄 수예요.",
   b:`<p>계획의 한 줄은 작업 하나예요. 일찍 거르면 뒤에서 처리할 줄이 줄어요.</p>`,
   c:S=>{ const st=plan2(S.q2), i=Math.min(S.pl,st.length-1); return ctl(picks("질문","q2",PQN,S.q2)+range("몇 번째 줄","pl",i,0,st.length-1,1,`${i+1}번째`,"처음","끝"))+table(["하는 일","남은 줄"],st.map((s,j)=>{ const t=x=>j===i?`<b>${x}</b>`:x; return [t(`${j+1}. `+PNAME[s.name]),t(s.n+"줄")]; })); },
   hud:S=>{ const st=plan2(S.q2), s=st[Math.min(S.pl,st.length-1)]; return [["지금 줄",PNAME[s.name],1],["남은 줄",s.n+"줄",0]]; },
   scene:S=>{ const st=plan2(S.q2), i=Math.min(S.pl,st.length-1), B=chart(st.map(s=>8+lg(s.n)*36),{sp:62,w:46,d:56,id:"p",tone:j=>j===i?"sun":"acc"}); return {B,L:st.map((s,j)=>(j%2?under:above)(B[j],`${PNAME[s.name]} ${s.n}`,{tone:j===i?"sun":"mute"})),V:[[0,0,170]]}; }},
  {n:"작은 표",k:"직접 해보기",h:"작은 표는 다 읽는 게 더 빨라요",legend:"비용은 이 앱의 모형이에요. 색인으로 찾은 줄은 표에서 다시 읽느라 한 줄에 3으로 셌어요.",
   b:`<p>책이 얇으면 찾아보기를 펴는 것보다 넘겨 보는 게 빨라요. 색인은 <b>맞는 줄이 적을 때</b> 이득이에요.</p>`,
   c:S=>{ const n=SC[S.n3], p=SP[S.p3], a=n, b=icost(n,p); return ctl(range("표의 줄 수","n3",S.n3,0,4,1,num(n)+"줄","10줄","10만 줄")+picks("맞는 줄","p3",SP.map(x=>x+"%"),S.p3))+`<p>끝까지 ${num(a)}, 색인 ${levels(n,100)}층 + ${num(Math.ceil(n*p/100))}줄 × 3 = ${num(b)}. <b>${a<=b?"다 읽는 쪽":"색인 쪽"}</b>이 더 싸요.</p>`; },
   r:`그래서 DB가 색인이 있어도 일부러 다 읽기도 해요. 통계를 보고 계산해서 골라요.`,
   hud:S=>[["끝까지",num(SC[S.n3])+"",0],["색인",num(icost(SC[S.n3],SP[S.p3])),1]],
   scene:S=>{ const n=SC[S.n3], p=SP[S.p3], a=n, b=icost(n,p), A=part("bar","a",-100,0,{w:80,d:64,h:10+lg(a)*30,m:a<=b?"green":"steel",grow:1}), B=part("bar","b",100,0,{w:80,d:64,h:10+lg(b)*30,m:b<a?"green":"steel",grow:1}); return {B:[A,B],L:[above(A,`끝까지 ${num(a)}`,{tone:a<=b?"ok":"mute"}),above(B,`색인 ${num(b)}`,{tone:b<a?"ok":"mute"})],V:[[0,0,150]]}; }},
  {n:"잇는 순서",k:"직접 해보기",h:"어느 표부터, 어떻게 이을까요?",legend:"가람의 주문을 찾는 계산이에요. 비교 횟수는 모형이고 맞는 줄 수는 실제로 실행했어요.",
   b:`<p>손님 6명과 주문 600줄을 이어 ‘가람의 주문’을 찾아요. <b>시작할 표</b>와 <b>찾아가는 방법</b>에 따라 일이 크게 달라요.</p>`,
   c:S=>{ const M=bigRun("customer_id","SELECT * FROM orders WHERE customer_id = 1").n, c=jcost(S.o4,S.m4,M); return ctl(picks("시작","o4",JO,S.o4)+picks("찾는 방법","m4",JM,S.m4))+`<p>맞는 주문은 ${M}줄이에요. 이번 길은 약 <b>${num(c)}번</b> 견주거나 읽어요.</p>`; },
   r:`보통은 DB가 줄 수를 어림해서 순서를 정해요. 우리가 정하지 않아도 되지만, 색인이 있어야 좋은 길이 열려요.`,
   hud:S=>{ const M=bigRun("customer_id","SELECT * FROM orders WHERE customer_id = 1").n; return [["일의 양",num(jcost(S.o4,S.m4,M))+"번",1]]; },
   scene:S=>{ const M=bigRun("customer_id","SELECT * FROM orders WHERE customer_id = 1").n, c=jcost(S.o4,S.m4,M), a=part("db","a",-260,0,{w:92,d:92,h:70,m:"violet"}), b=part("db","b",-60,0,{w:92,d:92,h:90,m:"acc"}), x=part("bar","c",190,0,{w:70,d:60,h:8+lg(c)*38,m:c>=3600?"bad":c>=600?"sun":"green",grow:1}), st=S.o4?b:a, go=S.o4?a:b;
     return {B:[a,b,x],L:[under(a,"손님 6줄"),under(b,"주문 600줄"),above(st,"여기서 시작",{tone:"sun"}),above(x,`${num(c)}번`,{tone:"sun"})],W:[{...link(st,go,{gap:9}),flow:go2(1.2,"sun",2)}],V:[[0,0,110]]}; }},
  {n:"N+1",k:"직접 해보기",h:"줄마다 따로 물으면 질문이 N+1번이에요",legend:"6명은 실제로 실행했고, 그 뒤는 질문 수만 계산했어요. 한 번 오가는 시간 1ms는 예시예요.",
   b:`<p>손님 목록을 한 번 묻고, 손님마다 주문을 또 물으면 <b>N+1번 질문</b>이에요. 한 번 묻는 일은 JOIN으로 합칠 수 있어요.</p>`,
   c:S=>{ const db=shopDb(); let q=1; db.run("SELECT id FROM customers").rows.forEach(r=>{ q++; db.run(`SELECT * FROM orders WHERE customer_id = ${r[0]}`); }); const n=NC[S.nc]; return ctl(picks("손님 수","nc",NC.map(x=>num(x)+"명"),S.nc))+`<p>6명이면 질문 ${q}번(1+6)이에요. ${num(n)}명이면 <b>${num(n+1)}번</b>, 합치면 <b>1번</b>이에요. 한 번에 1ms면 ${ms(n+1)}과 1ms예요.</p>`; },
   r:`ORM이라는 도구를 쓰면 코드는 짧아도 질문이 숨어서 늘기 쉬워요. 로그에서 같은 질문이 줄줄이 나오면 의심해요.`,
   hud:S=>[["따로 묻기",num(NC[S.nc]+1)+"번",0],["합쳐 묻기","1번",1]],
   scene:S=>{ const n=NC[S.nc], a=part("laptop","me",-290,0,{w:96,d:72,h:74}), d=part("db","db",250,0,{st:n>200?"busy":"ok"}), P=seq(Math.min(8,n+1),i=>part("pack","q"+i,-110+(i%4)*52,(Math.floor(i/4)-.5)*48,{w:34,d:30,h:20,m:"sun",delay:i*30})); return {B:[a,d,...P],L:[under(a,"앱"),under(d,"DB"),{id:"t",x:-60,y:-70,z:30,dy:-30,text:n>7?`질문 ${num(n+1)}개 (8개만 그렸어요)`:`질문 ${n+1}개`,tone:"sun"}],W:[{...link(a,d),flow:go2(Math.max(.4,1.6-n/800),"sun",Math.min(5,n))}],V:[[-290,0,90],[250,0,90]]}; }},
  {n:"필요한 열만",k:"직접 해보기",h:"필요한 열만 가져오면 옮길 게 줄어요",legend:"열 크기는 예시예요(id 8B, name 24B, day 4B, memo 500B).",
   b:`<p>SELECT *는 이삿짐을 통째로 나르는 일이에요. 메모처럼 긴 열이 있으면 필요 없는 짐이 대부분이에요. 필요한 열만 적어요.</p>`,
   c:S=>{ const all=bsum(0,S.r6), me=bsum(S.k6,S.r6); return ctl(picks("가져올 열","k6",CQ,S.k6)+picks("줄 수","r6",RW.map(x=>num(x)+"줄"),S.r6))+`<p>${bytes(me)}를 옮겨요. 모든 열이면 ${bytes(all)}예요. ${S.k6?`<b>${Math.round(all/me)}분의 1</b>로 줄었어요.`:"가장 무거운 선택이에요."}</p>`; },
   r:`색인에 들어 있는 열만 고르면 표까지 안 가도 될 때도 있어요. 그래서 열 이름을 적는 습관이 좋아요.`,
   hud:S=>[["옮기는 양",bytes(bsum(S.k6,S.r6)),1],["모든 열",bytes(bsum(0,S.r6)),0]],
   scene:S=>{ const all=bsum(0,S.r6), me=bsum(S.k6,S.r6), A=part("bar","a",-90,0,{w:80,d:64,h:10+lg(all/1e3)*28,m:"steel",grow:1}), B=part("bar","b",110,0,{w:80,d:64,h:10+lg(me/1e3)*28,m:S.k6?"green":"bad",grow:1}); return {B:[A,B],L:[above(A,"모든 열 "+bytes(all),{tone:"mute"}),above(B,"고른 열 "+bytes(me),{tone:S.k6?"ok":"bad"})],V:[[0,0,160]]}; }},
  {n:"느린 질문",k:"직접 해보기",h:"어느 질문부터 고칠까요?",legend:EX,
   b:`<p>질문마다 하루 동안 시간을 재 봤어요. 고칠 차례를 정해 봐요.</p>`,
   c:S=>{ const rank=SLOW.map((s,i)=>[s,i]).sort((a,b)=>S.m7?b[0][1]*b[0][2]-a[0][1]*a[0][2]:b[0][1]-a[0][1]); return ctl(picks("무엇으로 줄 세울까요?","m7",["한 번이 느린 순","하루 총 시간 순"],S.m7))+table(["질문","한 번","횟수","총"],rank.map(([s],i)=>[`${i+1}. `+s[0],ms(s[1]),num(s[2]),ms(s[1]*s[2])]))+`<p>${S.m7?"하루 전체로는 ‘"+rank[0][0][0]+"’이 가장 길어요.":"한 번이 가장 느린 건 ‘"+rank[0][0][0]+"’이에요."}</p>`; },
   r:`먼저 재고, 계획을 보고, 고친 뒤 다시 재서 확인해요.`,
   hud:S=>[["기준",S.m7?"하루 총 시간":"한 번의 시간",1]],
   scene:S=>{ const v=SLOW.map(s=>S.m7?s[1]*s[2]:s[1]), mx=Math.max(...v), top=v.indexOf(mx), B=chart(v.map(x=>8+x/mx*150),{sp:130,w:70,d:60,id:"s",tone:i=>i===top?"bad":"acc"}); return {B,L:B.map((b,i)=>(i%2?under:above)(b,SLOW[i][0],{tone:i===top?"bad":"mute"})),V:[[0,0,170]]}; }}
  ]});

/* ═════════ 3. 모두 아니면 하나도 ═════════ */
const BANK0=()=>({accounts:T(["name","balance"],[["가람",10000],["나래",5000]])}), ITEM0=()=>({items:T(["name"],[])});
const copyT=db=>JSON.parse(JSON.stringify(db.tables));
const newBk=t=>{ const db=SQLX.db(t,1); return {db,saved:copyT(db),open:false,msg:"",pt:null}; };
const bkOf=(S,key,t)=>{ if(!S[key]||S[key+"s"]!==S.step){ S[key]=newBk(t()); S[key+"s"]=S.step; } return S[key]; };
const bal=b=>b.db.run("SELECT name, balance FROM accounts").rows, svd=b=>b.saved.accounts.rows, sum=r=>r.reduce((a,x)=>a+x[1],0);
const WQ={"가람 −3,000":"UPDATE accounts SET balance = balance - 3000 WHERE name = '가람'","나래 +3,000":"UPDATE accounts SET balance = balance + 3000 WHERE name = '나래'","나래 +3,000 (이름 오타)":"UPDATE accounts SET balance = balance + 3000 WHERE name = '나레'"};
const bkRun=(S,c)=>{ const b=bkOf(S,"bk",BANK0), run=q=>b.db.run(q); b.msg="";
  if(c==="처음으로"){ S.bk=null; return; }
  if(c==="BEGIN"){ const r=run("BEGIN"); r.error?b.msg=r.error:b.open=true; return; }
  if(c==="COMMIT"){ const r=run("COMMIT"); if(r.error) b.msg=r.error; else { b.saved=copyT(b.db); b.open=false; b.msg="COMMIT: 저장했어요."; } return; }
  if(c==="ROLLBACK"){ run("ROLLBACK"); b.open=false; b.msg="ROLLBACK: 없던 일로 돌렸어요."; return; }
  if(c==="전원 끄기"){ b.db=SQLX.db(b.saved,1); b.open=false; b.msg="전원이 꺼졌어요. 저장된 값만 남아요."; return; }
  const auto=!b.open, r=run(WQ[c]); if(r.error){ b.msg=r.error; return; } b.msg=`바뀐 줄 ${r.changed}줄`+(r.changed?"":" (안 바뀜!)"); if(auto) b.saved=copyT(b.db); };
const bkPanel=(S,chipsList,hint)=>{ const b=bkOf(S,"bk",BANK0), now=bal(b), sv=svd(b); return ctl(chips("누를 단추","bk",chipsList))+table(["이름","지금","저장됨"],now.map((r,i)=>[r[0],num(r[1]),num(sv[i][1])]))+`<p>합계 <b>${num(sum(now))}</b>원${b.open?" · 묶음 안":""}. ${b.msg||hint}</p>`; };
const bkScene=S=>{ const b=bkOf(S,"bk",BANK0), now=bal(b), sv=svd(b), A=part("db","a",-170,0,{w:96,d:96,h:84,m:"violet",text:num(now[0][1]),fs:15,st:b.open?"busy":"ok"}), B=part("db","b",170,0,{w:96,d:96,h:84,m:"acc",text:num(now[1][1]),fs:15,st:b.open?"busy":"ok"});
  return {B:[A,B],L:[above(A,"가람",{tone:"mute"}),above(B,"나래",{tone:"mute"}),under(A,"저장된 "+num(sv[0][1]),{tone:"sun"}),under(B,"저장된 "+num(sv[1][1]),{tone:"sun"}),{id:"tot",x:0,y:0,z:20,dy:-48,text:`합계 ${num(sum(now))}원${sum(now)===15000?"":" (틀어졌어요!)"}`,tone:sum(now)===15000?"ok":"bad"}],W:[{...link(A,B),flow:go2(1.4,"green",2)}],V:[[0,0,130]]}; };
const bkHud=S=>{ const b=bkOf(S,"bk",BANK0), t=sum(bal(b)); return [["합계",num(t)+"원",t!==15000?1:0],["상태",b.open?"트랜잭션 안":"바로 저장",0]]; };
const wal0=()=>({recs:[],file:[10000,5000],crashed:false,msg:""});
const walOf=S=>S.wl??=wal0();
const walRun=(S,c)=>{ const w=walOf(S); w.msg="";
  const flush=()=>{ let n=0; w.recs.forEach(r=>{ if(r.commit&&!r.done){ r.done=1; w.file[0]-=3000; w.file[1]+=3000; n++; } }); return n; };
  if(c==="처음으로"){ S.wl=null; return; }
  if(c==="송금 기록 + COMMIT"){ w.recs.push({commit:1,done:0}); w.msg="기록하고 COMMIT 도장도 찍었어요."; }
  else if(c==="송금 기록만"){ w.recs.push({commit:0,done:0}); w.msg="기록만 적었어요. 도장이 없어요."; }
  else if(c==="파일에 반영"){ w.msg=`기록 ${flush()}건을 표 파일에 적었어요.`; }
  else if(c==="전원 끄기"){ w.crashed=true; w.msg="전원이 꺼졌어요. 표 파일은 낡았을 수 있어요."; }
  else if(c==="기록으로 되살리기"){ const n=flush(); w.crashed=false; w.recs=w.recs.filter(r=>r.commit); w.msg=`COMMIT 기록 ${n}건을 다시 적었어요.`; } };
const SPQ={"장미 넣기":"INSERT INTO items VALUES ('장미')","수국 넣기":"INSERT INTO items VALUES ('수국')"};
const spRun=(S,c)=>{ const b=bkOf(S,"sp",ITEM0); b.msg="";
  if(c==="처음으로"){ S.sp=null; return; }
  if(c==="BEGIN"){ b.open=true; b.pt=null; b.snap=copyT(b.db); return; }
  if(c==="COMMIT"){ b.saved=copyT(b.db); b.open=false; b.pt=null; b.msg="COMMIT: 남은 줄을 저장했어요."; return; }
  if(c==="ROLLBACK"){ b.db=SQLX.db(b.snap||b.saved,1); b.open=false; b.pt=null; b.msg="모두 없던 일이 됐어요."; return; }
  if(!b.open){ b.msg="먼저 BEGIN을 눌러요."; return; }
  if(c==="SAVEPOINT"){ b.pt=copyT(b.db); b.msg="여기에 저장점을 만들었어요."; return; }
  if(c==="ROLLBACK TO"){ if(!b.pt){ b.msg="저장점이 없어요."; return; } b.db=SQLX.db(b.pt,1); b.msg="저장점 뒤의 일만 돌렸어요."; return; }
  const r=b.db.run(SPQ[c]); b.msg=r.error||"줄을 넣었어요."; };
const ACID=[["A 원자성","모두 하거나, 하나도 안 해요.","송금 두 줄이 함께 반영되거나 함께 없던 일이 돼요.","check"],["C 일관성","약속이 지켜진 상태에서 지켜진 상태로 가요.","잔액 합계가 15,000원인 채로 끝나요.","shield"],["I 격리성","동시에 해도 따로 한 것처럼 보여요.","옆 사람의 하다 만 일이 보이지 않아요(다음 레슨).","lock"],["D 지속성","COMMIT한 일은 전원이 꺼져도 남아요.","저장된 값이 디스크에 남아 있어요.","save"]];
const tw=(t,r)=>{ const rho=r*t/1000; return rho>=1?Infinity:rho*t/(2*(1-rho)); };
const TT=[10,20,50,100,200,500,1000,2000], TR=[1,2,5,10,20,40];
const TXN=mk({id:"transaction",title:"모두 아니면 하나도",sub:"여러 문장을 한 덩어리로 묶는 법이에요.",key:"트랜잭션 transaction begin commit rollback acid savepoint wal 로그",
  state:{ac:0,tt:3,tr:2},
  goals:[["중간에 멈추면",0],["BEGIN과 COMMIT",1],["ROLLBACK",2],["네 가지 약속 ACID",3],["먼저 적고 나중에 고치기",4],["SAVEPOINT",5],["짧게 끝내기",6]],
  steps:[
  {n:"중간에 멈추면",k:"직접 해보기",h:"돈을 옮기다 전원이 꺼지면?",
   b:`<p>가람이 나래에게 3,000원을 보내요. 가람에게서 빼고, 나래에게 더하는 <b>문장 두 개</b>예요. 둘 사이에 전원이 꺼지면 어떻게 될까요?</p>`,
   c:S=>bkPanel(S,["가람 −3,000","나래 +3,000","전원 끄기","처음으로"],"가람 −3,000만 누르고 전원 끄기를 눌러 보세요."),
   r:`문장 하나하나는 바로 저장되는 DB가 많아요(자동 저장). 그래서 여러 문장을 묶을 방법이 필요해요.`,
   hud:bkHud, scene:bkScene},
  {n:"BEGIN과 COMMIT",k:"직접 해보기",h:"BEGIN으로 열고 COMMIT으로 닫아요",
   b:`<p><b>BEGIN</b>으로 열고 <b>COMMIT</b>으로 닫으면 한꺼번에 저장돼요.</p>`,
   c:S=>bkPanel(S,["BEGIN","가람 −3,000","나래 +3,000","COMMIT","전원 끄기","처음으로"],"BEGIN, 한 줄, 전원 끄기 순서예요."),
   r:`이 묶음이 트랜잭션이에요.`,
   hud:bkHud, scene:bkScene},
  {n:"ROLLBACK",k:"직접 해보기",h:"틀리면 ROLLBACK으로 되돌려요",
   b:`<p>이름이 틀려도 오류 없이 바뀐 줄만 0이에요. <b>ROLLBACK</b>으로 취소해요.</p>`,
   c:S=>bkPanel(S,["BEGIN","가람 −3,000","나래 +3,000 (이름 오타)","ROLLBACK","COMMIT","처음으로"],"BEGIN, 가람, 오타 순서예요."),
   r:`바뀐 줄 수가 다르면 ROLLBACK해요.`,
   hud:bkHud, scene:bkScene},
  {n:"네 가지 약속",k:"개념",h:"트랜잭션이 지키는 약속 ACID",
   b:`<p>트랜잭션은 네 가지를 약속해요. 앞 글자를 따서 <b>ACID</b>라고 해요. 아래 단추를 눌러 하나씩 봐요.</p>`,
   c:S=>ctl(picks("약속","ac",ACID.map(a=>a[0]),S.ac))+`<p><b>${ACID[S.ac][1]}</b> ${ACID[S.ac][2]}</p>`,
   r:`DB마다 지키는 정도와 설정이 조금씩 달라요. 이 네 가지는 관계형 DB가 오래 지켜 온 기본 약속이에요.`,
   hud:S=>[["약속",ACID[S.ac][0],1]],
   scene:S=>{ const B=ACID.map((a,i)=>part("safe","s"+i,-210+i*140,0,{icon:a[3],m:i===S.ac?"sun":"steel",w:80,d:70,h:84})); return {B,L:B.map((b,i)=>(i%2?under:above)(b,ACID[i][0],{tone:i===S.ac?"sun":"mute"})),V:[[0,0,120]]}; }},
  {n:"기록 먼저",k:"직접 해보기",h:"먼저 적고 나중에 고쳐요",legend:"단순화한 모형이에요. 실제 DB의 기록 방식은 제품마다 달라요.",
   b:`<p>DB는 표를 바로 고치지 않고 먼저 <b>일기(로그)</b>에 적어요. 일기가 남으면 되살려요.</p>`,
   c:S=>{ const w=walOf(S); return ctl(chips("누를 단추","wl",["송금 기록 + COMMIT","송금 기록만","파일에 반영","전원 끄기","기록으로 되살리기","처음으로"]))+table(["","가람","나래"],[["표 파일",num(w.file[0]),num(w.file[1])]])+`<p>기록 ${w.recs.length}건(COMMIT ${w.recs.filter(r=>r.commit).length}건). ${w.msg||"기록 뒤 전원을 끄고 되살려 봐요."}</p>`; },
   r:`이런 방식을 WAL이라고 해요. COMMIT 없는 기록은 버려요.`,
   hud:S=>{ const w=walOf(S); return [["표 파일",num(w.file[0])+" / "+num(w.file[1]),1],["기록",w.recs.length+"건",0]]; },
   scene:S=>{ const w=walOf(S), d=part("db","f",-240,0,{w:96,d:96,h:84,m:"violet",st:w.crashed?"off":"ok"}), R=seq(Math.min(6,w.recs.length),i=>part("doc","r"+i,-40+i*58,0,{w:34,d:18,h:44,m:w.recs[i].done?"steel":w.recs[i].commit?"green":"sun",delay:i*30})); return {B:[d,...R],L:[under(d,"표 파일"),{id:"lg",x:70,y:0,z:50,dy:-44,text:w.recs.length?`일기 ${w.recs.length}건 (초록 = COMMIT)`:"일기가 비어 있어요",tone:"sun"}],V:[[-240,0,100],[270,0,60]]}; }},
  {n:"저장점",k:"직접 해보기",h:"SAVEPOINT까지만 되돌릴 수도 있어요",
   b:`<p>긴 묶음의 중간에 <b>SAVEPOINT</b>를 찍어 두면, 뒤쪽 일만 되돌릴 수 있어요. 장미는 지키고 수국만 취소해 봐요.</p>`,
   c:S=>{ const b=bkOf(S,"sp",ITEM0), rows=b.db.run("SELECT name FROM items").rows; return ctl(chips("누를 단추","sp",["BEGIN","장미 넣기","SAVEPOINT","수국 넣기","ROLLBACK TO","COMMIT","처음으로"]))+`<p>장바구니: <b>${rows.map(r=>r[0]).join(", ")||"비어 있어요"}</b>${b.open?" · 트랜잭션 안":""}. ${b.msg||"장미, SAVEPOINT, 수국 순으로 눌러 보세요."}</p>`; },
   r:`저장점 문법과 지원 범위는 DB마다 조금 달라요. 이 앱의 해석기는 모형으로 보여 줘요.`,
   hud:S=>{ const b=bkOf(S,"sp",ITEM0); return [["장바구니",b.db.run("SELECT name FROM items").rows.length+"개",1],["저장점",b.pt?"있음":"없음",0]]; },
   scene:S=>{ const b=bkOf(S,"sp",ITEM0), rows=b.db.run("SELECT name FROM items").rows, P=seq(rows.length,i=>part("pack","i"+i,-60+i*100,0,{w:52,d:44,h:32,m:rows[i][0]==="장미"?"bad":"violet",text:rows[i][0],fs:15,delay:i*30})), s=part("safe","sv",-250,0,{icon:b.pt?"check":"lock",m:b.pt?"sun":"steel",w:64,d:56,h:64}); return {B:[s,...P],L:[under(s,b.pt?"저장점 있음":"저장점 없음",{tone:b.pt?"sun":"mute"}),{id:"t",x:60,y:0,z:50,dy:-40,text:rows.length?"장바구니":"비어 있어요",tone:"mute"}],V:[[-250,0,80],[250,0,60]]}; }},
  {n:"짧게 끝내기",k:"직접 해보기",h:"묶음은 짧을수록 줄이 짧아요",legend:"같은 줄을 고치려는 요청이 무작위로 온다고 보고 계산했어요.",
   b:`<p>묶음 안에서 고친 줄은 COMMIT까지 다른 사람이 못 고쳐요. 밖의 결제 서버를 기다리는 동안 묶음을 열어 두면 모두 줄을 서요.</p>`,
   c:S=>{ const t=TT[S.tt], r=TR[S.tr], rho=r*t/1000, w=tw(t,r); return ctl(range("묶음이 열려 있는 시간","tt",S.tt,0,7,1,ms(t),"10ms","2초")+range("같은 줄을 고치려는 요청","tr",S.tr,0,5,1,`초당 ${r}개`,"1개","40개"))+`<p>바쁜 정도 ${r} × ${ms(t)} = <b>${Math.round(rho*100)}%</b>. ${rho>=1?"일이 들어오는 속도가 처리 속도보다 빨라서 <b>줄이 끝없이 길어져요</b>.":`평균 기다림은 약 <b>${ms(w)}</b>이에요.`}</p>`; },
   r:`평균보다 느린 요청이 훨씬 오래 기다려요. 밖의 서비스 호출은 묶음 밖으로 빼는 것이 좋아요.`,
   hud:S=>{ const w=tw(TT[S.tt],TR[S.tr]); return [["평균 기다림",w===Infinity?"끝없이":ms(w),1],["바쁜 정도",Math.min(999,Math.round(TR[S.tr]*TT[S.tt]/10))+"%",0]]; },
   scene:S=>{ const t=TT[S.tt], r=TR[S.tr], w=tw(t,r), s=part("safe","s",-200,0,{icon:"lock",m:w===Infinity?"bad":"sun"}), b=part("bar","w",110,0,{w:70,d:60,h:w===Infinity?170:8+lg(w)*38,m:w===Infinity?"bad":w>100?"sun":"green",grow:1}); return {B:[s,b],L:[under(s,"잠긴 줄"),above(b,w===Infinity?"끝없이 기다려요":"기다림 "+ms(w),{tone:w===Infinity?"bad":"ok"})],V:[[0,0,180]]}; }}
  ],
  acts:{bk:bkRun,wl:walRun,sp:spRun}});

/* ═════════ 4. 동시에 고치면 ═════════ */
const stockDb=(q,v=3)=>SQLX.db({stock:T(["id","name","qty","ver"],[[1,"수국",q,v]])},2);
// 두 사람이 읽고(첫 글자) 쓰는(둘째 글자) 순서를 실제로 실행해요. 첫 번째 나온 글자가 읽기, 두 번째가 쓰기예요.
const race=memo((stock,a,b,order,guard)=>{ const db=stockDb(stock), buy={A:a,B:b}, got={}, seen={A:0,B:0}, sold={A:0,B:0};
  for(let i=0;i<order.length;i++){ const w=order[i]; if(!seen[w]++){ got[w]=db.run("SELECT qty FROM stock WHERE id = 1").rows[0][0]; } else if(!guard||got[w]>=buy[w]){ db.run(`UPDATE stock SET qty = ${got[w]-buy[w]} WHERE id = 1`); sold[w]=1; } }
  return {qty:db.run("SELECT qty FROM stock WHERE id = 1").rows[0][0],sold:sold.A+sold.B,reads:[got.A,got.B]}; });
const ORD=["AABB","ABAB","ABBA","BAAB","BABA","BBAA"];
const rscene=(r,stock,a,b)=>{ const ok=r.qty===stock-a*(r.sold>0?1:0)-b*(r.sold>1?1:0)&&r.qty>=0, A=part("laptop","a",-290,-90,{w:96,d:72,h:74}), B=part("laptop","b",-290,90,{w:96,d:72,h:74}), D=part("db","d",210,0,{w:100,d:100,h:90,m:ok?"violet":"bad",text:String(r.qty),fs:22,st:ok?"ok":"bad"});
  return {B:[A,B,D],L:[under(A,"A"),under(B,"B"),above(D,`남은 재고 ${r.qty}`,{tone:ok?"ok":"bad"}),under(D,"수국 재고")],W:[{...link(A,D,{at:-40}),flow:go2(1.4,"sun",2)},{...link(B,D,{at:-80}),flow:go2(1.4,"sun",2)}],V:[[-290,-110,0],[250,110,0]]}; };
// 서로 기다리기: 각자 잠글 순서를 정하고 한 칸씩 실행해 봐요
const dlsim=rule=>{ const seqs=rule===1?[["X","Y"],["X","Y"]]:[["X","Y"],["Y","X"]], held={}, pos=[0,0], wait=[0,0], done=[0,0], snaps=[], note=[]; let dead=false;
  const free=i=>{ for(const k of Object.keys(held)) if(held[k]===i) delete held[k]; };
  for(let t=1;t<=12;t++){ const ev=[];
    for(const i of [0,1]){ if(done[i]) continue; const w=seqs[i][pos[i]];
      if(held[w]===undefined){ held[w]=i; pos[i]++; wait[i]=0; ev.push(`${"AB"[i]}가 ${w==="X"?"수국":"장미"}을 잠갔어요`); if(pos[i]===2){ done[i]=t; free(i); ev.push(`${"AB"[i]} 끝`); } }
      else { wait[i]++; ev.push(`${"AB"[i]}는 기다려요`); if(rule===2&&i===1&&wait[i]>=2){ free(1); pos[1]=0; wait[1]=0; ev.push("B가 포기하고 잠금을 풀었어요"); } } }
    snaps.push({held:{...held},wait:[...wait],done:[...done],pos:[...pos],ev:ev.join(", ")}); if(done[0]&&done[1]) break;
    if(rule===0&&wait[0]>=1&&wait[1]>=1&&held.X!==undefined&&held.Y!==undefined){ dead=true; break; } }
  return {snaps,dead,done,seqs}; };
const RULE=["각자 편한 순서","둘 다 수국부터","시간 제한 두기"];
// 격리 수준: A가 같은 줄을 두 번 읽는 동안 B가 10을 7로 고쳐요
const LV=["읽기 미확정","읽기 확정","같은 값 읽기","순서대로"];
const iso=(lv,cm)=>{ const r2=lv===0?7:lv===1?(cm?7:10):10; return [10,r2]; };
const isoNote=(lv,cm)=>{ const [a,b]=iso(lv,cm); return a===b?(lv===3?"순서대로 한 것처럼 보여요. 기다릴 수도 있어요.":"두 번 읽어도 같은 값이에요."):cm?"읽을 때마다 값이 달라요.":"저장 전 값을 읽었어요. 취소되면 사라져요."; };
const VR={a:null,b:null};
const verRow=db=>db.run("SELECT qty, ver FROM stock WHERE id = 1").rows[0];
const verOf=S=>S.vr??=(()=>({db:stockDb(10,3),A:null,B:null,msg:""}))();
const verRun=(S,c)=>{ const v=verOf(S); v.msg=""; if(c==="처음으로"){ S.vr=null; return; }
  if(c==="A 읽기"){ v.A=verRow(v.db); return; } if(c==="B 읽기"||c==="B 다시 읽기"){ v.B=verRow(v.db); return; }
  const who=c[0], r=v[who], n=who==="A"?3:4; if(!r){ v.msg=`${who}가 먼저 읽어야 해요.`; return; }
  const q=v.db.run(`UPDATE stock SET qty = ${r[0]-n}, ver = ver + 1 WHERE id = 1 AND ver = ${r[1]}`); v.msg=q.changed?`${who} 저장 성공 (바뀐 줄 1)`:`${who} 저장 실패 (0줄). 다시 읽어요.`; if(q.changed) v[who]=null; };
const sqOf=S=>S.sq??=(()=>({db:stockDb(3),log:[]}))();
const SQL7={"한 명 사기 (확인 없이)":"UPDATE stock SET qty = qty - 1 WHERE id = 1","한 명 사기 (재고 > 0 확인)":"UPDATE stock SET qty = qty - 1 WHERE id = 1 AND qty > 0"};
const sqRun=(S,c)=>{ const s=sqOf(S); if(c==="처음으로"){ S.sq=null; return; } const g=!c.includes("없이"), n=/5명/.test(c)?5:1, q=g?SQL7["한 명 사기 (재고 > 0 확인)"]:SQL7["한 명 사기 (확인 없이)"]; for(let i=0;i<n;i++){ const r=s.db.run(q); s.log.push(r.changed?"성공":"실패(0줄)"); } s.log=s.log.slice(-6); };
const CONCUR=mk({id:"concurrency",title:"동시에 고치면",sub:"두 사람이 같은 줄을 고칠 때 생기는 일이에요.",key:"동시성 잠금 락 교착 데드락 격리 수준 낙관적 잠금 버전 재고",
  state:{o1:1,o2:1,hold:2,lock:0,rl:0,dt:1,lv:1,cm:0},
  goals:[["남은 한 송이 다툼",0],["덮어써서 사라진 수정",1],["잠그고 기다리기",2],["서로 기다리다 멈춤",3],["격리 수준",4],["버전 번호",5],["확인하며 빼기",6]],
  steps:[
  {n:"남은 한 송이",k:"직접 해보기",h:"수국이 한 송이 남았는데 둘이 사요",legend:"여섯 가지 순서를 SQL로 실제 실행했어요.",
   b:`<p>수국이 1송이 남았어요. A와 B가 각자 <b>재고를 읽고, 있으면 하나 줄여서 쓰는</b> 일을 해요. 두 일이 어떻게 섞이는지에 따라 결과가 달라요.</p>`,
   c:S=>{ const r=race(1,1,1,ORD[S.o1],1); return ctl(picks("순서 (글자 첫 번째는 읽기, 두 번째는 쓰기)","o1",ORD,S.o1))+`<p>두 사람 중 <b>${r.sold}명</b>이 샀다고 믿어요. 남은 재고는 ${r.qty}. ${r.sold>1?"한 송이를 두 명에게 팔았어요!":"한 명만 샀어요. 맞는 결과예요."}</p>`; },
   r:`6가지를 똑같은 확률로 본다면 4가지에서 중복 판매가 나요. 동시에 올 일이 적어도, 오면 일어나요.`,
   hud:S=>{ const r=race(1,1,1,ORD[S.o1],1); return [["산 사람",r.sold+"명",r.sold>1?1:0],["남은 재고",r.qty+"송이",0]]; },
   scene:S=>rscene(race(1,1,1,ORD[S.o1],1),1,1,1)},
  {n:"덮어쓰기",k:"직접 해보기",h:"내가 쓴 값이 남의 값을 지워요",legend:"여섯 가지 순서를 SQL로 실제 실행했어요.",
   b:`<p>재고가 10송이예요. A는 3송이, B는 4송이를 사요. 둘이 읽은 값에서 뺀 값을 <b>그대로 덮어쓰면</b> 한쪽 수정이 사라져요.</p>`,
   c:S=>{ const r=race(10,3,4,ORD[S.o2],0); return ctl(picks("순서","o2",ORD,S.o2))+`<p>맞는 재고는 <b>3송이</b>예요. 이번 결과는 <b>${r.qty}송이</b>. ${r.qty===3?"두 수정이 모두 남았어요.":`${r.qty-3}송이가 장부에서 사라졌어요(<b>덮어써서 사라진 수정</b>).`}</p>`; },
   r:`읽은 값을 앱에서 계산해서 쓰면 이런 일이 생겨요. qty = qty - 3처럼 DB가 계산하게 하면 줄여요.`,
   hud:S=>{ const r=race(10,3,4,ORD[S.o2],0); return [["남은 재고",r.qty+"송이",r.qty!==3?1:0],["맞는 값","3송이",0]]; },
   scene:S=>{ const r=race(10,3,4,ORD[S.o2],0), s=rscene(r,10,3,4); s.B[2]=part("db","d",210,0,{w:100,d:100,h:90,m:r.qty===3?"violet":"bad",text:String(r.qty),fs:22,st:r.qty===3?"ok":"bad"}); s.L[2]=above(s.B[2],`남은 재고 ${r.qty} (맞는 값 3)`,{tone:r.qty===3?"ok":"bad"}); return s; }},
  {n:"잠그고 기다리기",k:"직접 해보기",h:"잠그면 맞지만 기다려야 해요",legend:"B는 A보다 5ms 늦게 온다고 보고 계산했어요.",
   b:`<p>고치는 줄에 <b>잠금</b>을 걸면 다른 사람은 풀릴 때까지 기다려요. 틀릴 일은 없지만 기다림이 생겨요.</p>`,
   c:S=>{ const h=[10,50,100,200,500][S.hold], r=S.lock?race(10,3,4,"AABB",0):race(10,3,4,"ABAB",0), w=S.lock?h-5:0; return ctl(picks("잠금","lock",["끄기","켜기"],S.lock)+range("A가 잠그는 시간","hold",S.hold,0,4,1,h+"ms","10ms","500ms"))+`<p>남은 재고 ${r.qty}송이(맞는 값 3). B의 기다림은 <b>${w}ms</b>예요. ${S.lock?"B는 A가 끝날 때까지 기다린 뒤 이어서 했어요.":"기다림은 없지만 값이 틀려요."}</p>`; },
   r:`잠금을 오래 쥐고 있으면 뒤의 모든 사람이 기다려요. 앞 레슨처럼 묶음을 짧게 두는 이유예요.`,
   hud:S=>{ const h=[10,50,100,200,500][S.hold]; return [["B의 기다림",(S.lock?h-5:0)+"ms",1],["재고",(S.lock?3:6)+"송이",0]]; },
   scene:S=>{ const r=S.lock?race(10,3,4,"AABB",0):race(10,3,4,"ABAB",0), s=rscene(r,10,3,4), k=part("safe","k",-60,0,{icon:"lock",m:S.lock?"sun":"off",w:60,d:52,h:60}); s.B.push(k); s.L.push(under(k,S.lock?"잠금 켜짐":"잠금 꺼짐",{tone:S.lock?"sun":"mute"})); return s; }},
  {n:"서로 기다림",k:"직접 해보기",h:"서로의 열쇠를 기다리면 영영 멈춰요",legend:"한 칸씩 실제로 따라가며 계산했어요.",
   b:`<p>A는 수국→장미, B는 장미→수국 순서로 잠가요. 서로 가진 걸 기다리면 안 끝나요. 이것이 <b>교착</b>이에요.</p>`,
   c:S=>{ const d=dlsim(S.rl), t=Math.min(S.dt,d.snaps.length), sn=d.snaps[t-1]; return ctl(picks("규칙","rl",RULE,S.rl)+range("몇 번째 칸","dt",t,1,d.snaps.length,1,t+"칸","처음","끝"))+`<p>${sn.ev}. ${t===d.snaps.length?(d.dead?"<b>서로 기다리며 멈췄어요.</b>":`<b>둘 다 끝났어요</b>(A ${d.done[0]}칸, B ${d.done[1]}칸).`):"다음 칸을 봐요."}</p>`; },
   r:`DB는 보통 고리를 찾아 한쪽을 취소해요. 순서를 맞추는 게 안전해요.`,
   hud:S=>{ const d=dlsim(S.rl); return [["결과",d.dead?"멈춤":"끝남",d.dead?1:0],["칸",d.snaps.length+"칸",0]]; },
   scene:S=>{ const d=dlsim(S.rl), sn=d.snaps[Math.min(S.dt,d.snaps.length)-1], A=part("laptop","a",-270,-100,{w:90,d:68,h:70}), B=part("laptop","b",-270,100,{w:90,d:68,h:70}), X=part("safe","x",90,-100,{icon:"lock",m:sn.held.X===undefined?"steel":"sun",w:64,d:56,h:64}), Y=part("safe","y",90,100,{icon:"lock",m:sn.held.Y===undefined?"steel":"sun",w:64,d:56,h:64}), who=[A,B], W=[];
     for(const [k,t] of [["X",X],["Y",Y]]){ const h=sn.held[k]; if(h!==undefined) W.push({...link(who[h],t,{at:k==="X"?-100:-60}),tone:"road",flow:go2(1.2,"sun",2)}); }
     for(const i of [0,1]) if(!sn.done[i]&&sn.wait[i]>0){ const tg=d.seqs[i][sn.pos[i]]==="X"?X:Y; W.push({...link(who[i],tg,{at:i?-140:-20}),tone:"cut"}); }
     return {B:[A,B,X,Y],L:[under(A,"A"),under(B,"B"),above(X,"수국",{tone:"mute"}),above(Y,"장미",{tone:"mute"})],W,V:[[-270,-120,0],[90,120,0]]}; }},
  {n:"격리 수준",k:"직접 해보기",h:"남의 일이 얼마나 보일지 정해요",legend:"표준에 나오는 네 단계를 단순하게 정리한 모형이에요.",
   b:`<p>A가 두 번 읽는 사이 B가 10을 7로 고쳐요. <b>격리 수준</b>이 보이는 정도를 정해요.</p>`,
   c:S=>{ const [a,b]=iso(S.lv,S.cm); return ctl(picks("격리 수준","lv",LV,S.lv)+picks("B는","cm",["저장 전","COMMIT 함"],S.cm))+table(["A가 본 값","첫 번째","두 번째"],[["",a,`<b>${b}</b>`]])+`<p>${isoNote(S.lv,S.cm)}</p>`; },
   r:`높을수록 안전하지만 기다릴 수 있어요.`,
   hud:S=>{ const [a,b]=iso(S.lv,S.cm); return [["A의 두 읽기",`${a} → ${b}`,a!==b?1:0],["수준",LV[S.lv],0]]; },
   scene:S=>{ const [a,b]=iso(S.lv,S.cm), A=part("laptop","a",-250,-90,{w:90,d:68,h:70}), B=part("laptop","b",-250,90,{w:90,d:68,h:70}), D=part("db","d",50,0,{w:96,d:96,h:84,text:S.cm?"7":"10",fs:20}), M=part("monitor","m",260,-90,{text:`${a}→${b}`,fs:22,st:a!==b?"bad":"ok"}); return {B:[A,B,D,M],L:[under(A,"A 읽기"),under(B,S.cm?"B 7로 COMMIT":"B 7로 고치는 중"),under(D,"수국 재고"),under(M,"A가 본 값",{tone:a!==b?"bad":"ok"})],W:[{...link(A,D,{at:-100}),flow:go2(1.4,"sun",2)},{...link(B,D,{at:-100}),flow:go2(1.4,"green",2)}],V:[[-250,-110,0],[260,110,0]]}; }},
  {n:"버전 번호",k:"직접 해보기",h:"읽은 뒤 바뀌었는지 번호로 확인해요",legend:"SQL을 실제로 실행했어요.",
   b:`<p>줄에 <b>버전 번호</b>를 두고 읽은 번호 그대로일 때만 고쳐요.</p>`,
   c:S=>{ const v=verOf(S), row=verRow(v.db); return ctl(chips("누를 단추","vr",["A 읽기","B 읽기","A 저장","B 저장","B 다시 읽기","처음으로"]))+table(["","재고","버전"],[["DB",row[0],row[1]],["A 읽음",v.A?v.A[0]:"–",v.A?v.A[1]:"–"],["B 읽음",v.B?v.B[0]:"–",v.B?v.B[1]:"–"]])+`<p>${v.msg||"둘이 읽고, A 저장 뒤 B 저장을 눌러요."}</p>`; },
   r:`‘낙관적 잠금’이에요.`,
   hud:S=>{ const v=verOf(S), row=verRow(v.db); return [["DB 재고",row[0]+"송이",1],["버전",String(row[1]),0]]; },
   scene:S=>{ const v=verOf(S), row=verRow(v.db), A=part("laptop","a",-250,-90,{w:90,d:68,h:70}), B=part("laptop","b",-250,90,{w:90,d:68,h:70}), D=part("db","d",110,0,{w:100,d:100,h:90,text:`${row[0]} · v${row[1]}`,fs:17}); return {B:[A,B,D],L:[under(A,v.A?`A는 v${v.A[1]}을 읽음`:"A"),under(B,v.B?`B는 v${v.B[1]}을 읽음`:"B"),under(D,"수국 재고")],W:[{...link(A,D,{at:-60}),flow:go2(1.6,"sun",1)},{...link(B,D,{at:-100}),flow:go2(1.6,"sun",1)}],V:[[-250,-110,0],[110,110,0]]}; }},
  {n:"확인하며 빼기",k:"직접 해보기",h:"빼면서 확인도 한 문장에서 해요",legend:"SQL을 실제로 실행했어요.",
   b:`<p>읽고 쓰는 사이의 틈을 없애려면 <code>UPDATE … SET qty = qty - 1 WHERE qty &gt; 0</code>처럼 <b>한 문장</b>에서 확인과 빼기를 함께 해요.</p>`,
   c:S=>{ const s=sqOf(S), q=s.db.run("SELECT qty FROM stock WHERE id = 1").rows[0][0]; return ctl(chips("재고 3송이에서","sq",Object.keys(SQL7).concat(["5명 연달아 (확인 없이)","5명 연달아 (재고 > 0 확인)","처음으로"])))+`<p>남은 재고 <b>${q}</b>송이. 최근 결과: ${s.log.join(", ")||"아직 없어요"}. ${q<0?"재고가 음수가 됐어요!":"확인하면 0에서 멈춰요."}</p>`; },
   r:`재고 열에 CHECK 약속(0 이상)을 걸어 두면 한 번 더 안전해요. 바뀐 줄이 0이면 ‘품절’로 알려 줘요.`,
   hud:S=>{ const q=sqOf(S).db.run("SELECT qty FROM stock WHERE id = 1").rows[0][0]; return [["재고",q+"송이",q<0?1:0]]; },
   scene:S=>{ const q=sqOf(S).db.run("SELECT qty FROM stock WHERE id = 1").rows[0][0], D=part("db","d",0,0,{w:100,d:100,h:90,m:q<0?"bad":"violet",text:String(q),fs:24,st:q<0?"bad":"ok"}), P=part("crowd","c",-250,0,{n:5,w:130,d:100}); return {B:[P,D],L:[under(P,"사려는 사람들"),under(D,q<0?"재고가 음수예요":"수국 재고",{tone:q<0?"bad":"mute"})],W:[{...link(P,D),flow:go2(1.4,q<0?"bad":"sun",3)}],V:[[-250,0,60],[100,0,100]]}; }}
  ],
  acts:{vr:verRun,sq:sqRun}});

/* ═════════ 5. 안전하게 맡기기 ═════════ */
const PEOPLE=T(["id","name","town","phone"],[[1,"가람","언덕길","010-1111-2222"],[2,"나래","강변","010-3333-4444"],[3,"I'm 꽃집","시장통","010-5555-6666"],[4,"라희","언덕길","010-7777-8888"]]);
const peopleDb=()=>SQLX.db({customers:PEOPLE,orders:SHOP.orders},4);
const NAMES=["가람","I'm 꽃집","라희"];
const nameOf=S=>NAMES[S.nm];
const glue=n=>"SELECT * FROM customers WHERE name = '"+n+"'";
const ROLES=[["손님 화면 앱","꽃과 손님 이름을 보여 줘요",["읽기만"]],["주문 접수 앱","주문을 넣고 읽어요",["읽기","쓰기"]],["정산 담당","매출을 읽기만 해요",["읽기만"]]];
const LEVEL=["읽기만","읽기와 쓰기","모든 권한"], NEEDL=[0,1,0], LV_ABOUT=["SELECT만 돼요","SELECT, INSERT, UPDATE가 돼요","표를 지우는 일까지 돼요"];
const VCOLS=["name","town","phone"], VN=["이름","동네","전화번호"];
const MASKQ="SELECT name, SUBSTR(phone, 1, 4) || '****' || SUBSTR(phone, 9) AS phone FROM customers";
const MASK0="SELECT name, phone FROM customers";
const SG=[1,5,20], RATE=30, BK=[1,6,24];
const AUDQ=[["가람","주문 넣기"],["나래","가격 고치기"],["다온","주문 지우기"]];
const audOf=S=>S.au??=(()=>({db:SQLX.db({orders:SHOP.orders,audit:T(["who","what","at"],[])},9),n:0,clock:9*60}))();
const hm=m=>`${String(Math.floor(m/60)).padStart(2,"0")}:${String(m%60).padStart(2,"0")}`;
const AUDL=AUDQ.map(x=>`${x[0]}: ${x[1]}`);
const audRun=(S,c)=>{ const a=audOf(S); if(c==="처음으로"){ S.au=null; return; } const [who,what]=AUDQ[AUDL.indexOf(c)]; a.clock+=7; a.n++;
  const sql=what==="주문 넣기"?`INSERT INTO orders VALUES (${12+a.n}, 1, 2, 1, '토')`:what==="가격 고치기"?"UPDATE orders SET qty = qty + 1 WHERE id = 3":"DELETE FROM orders WHERE id = 12";
  a.db.run("BEGIN"); a.db.run(sql); a.db.run(`INSERT INTO audit VALUES ('${who}', '${what}', '${hm(a.clock)}')`); a.db.run("COMMIT"); };
const tolist=(r)=>r.rows.map(x=>x.join(" · ")).join("<br>");
const SAFESQL=mk({id:"safe-sql",title:"안전하게 맡기기",sub:"입력, 권한, 백업으로 데이터를 지켜요.",key:"자리 표시자 바인딩 권한 뷰 마스킹 백업 감사 기록 SQL 인젝션",
  state:{nm:1,typed:"민들레 꽃집",pl:0,lv:[0,0,0],vc:[1,1,0],bk:1,bg:1,evt:0},
  goals:[["따옴표가 문장을 깨요",0],["자리 표시자",1],["필요한 권한만",2],["보여 줄 열만 담은 뷰",3],["개인정보 가리기",4],["백업과 되살리기",5],["누가 언제 무엇을",6]],
  steps:[
  {n:"문장이 깨져요",k:"직접 해보기",h:"입력을 글에 붙이면 따옴표에서 깨져요",legend:"SQL을 실제로 실행했어요.",
   b:`<p>손님이 입력한 이름을 SQL 글에 <b>그대로 이어 붙이면</b>, 이름 안의 작은따옴표가 값의 끝으로 읽혀요. ‘I'm 꽃집’을 찾아 봐요.</p>`,
   c:S=>{ const n=nameOf(S), sql=glue(n), r=peopleDb().run(sql); return ctl(picks("찾을 이름","nm",NAMES,S.nm))+`<p>만들어진 문장: <code>${esc(sql)}</code></p>${r.error?`<p class="sqlerr">${esc(r.error)}</p>`:`<p>결과 ${r.rows.length}줄.</p>`}`; },
   r:`이름이 문장을 바꿔 버리는 문제예요. 입력은 글 조각이 아니라 값으로만 맡겨야 해요. 보안 앱에서 막는 쪽을 자세히 다뤄요.`,
   hud:S=>{ const r=peopleDb().run(glue(nameOf(S))); return [["결과",r.error?"오류":r.rows.length+"줄",r.error?1:0]]; },
   scene:S=>{ const r=peopleDb().run(glue(nameOf(S))), a=part("laptop","a",-260,0,{w:96,d:72,h:74,ui:"web"}), n=part("doc","n",-60,0,{w:40,d:22,h:50,m:r.error?"bad":"white"}), d=part("db","d",190,0,{st:r.error?"bad":"ok"}); return {B:[a,n,d],L:[under(a,"이름 입력"),above(n,"이어 붙인 문장",{tone:r.error?"bad":"sun"}),under(d,r.error?"문장을 못 읽어요":"찾았어요",{tone:r.error?"bad":"ok"})],W:[{...link(a,n,{gap:16}),flow:go2(1.2,"sun",2)},{...link(n,d,{gap:16}),tone:r.error?"cut":"road",flow:r.error?null:go2(1.2,"green",2)}],V:[[-260,0,90],[190,0,90]]}; }},
  {n:"자리 표시자",k:"직접 해보기",h:"값은 따로 보내요",legend:"여기서는 값을 따옴표로 감싸 대신 실행해요. 실제 DB 도구는 문장과 값을 따로 보내요.",
   b:`<p>문장에는 <b>자리 표시자</b> ?만 두고, 값은 따로 보내요. 값은 아무리 따옴표가 있어도 글자 그대로 한 덩어리로 다뤄요.</p>`,
   c:S=>{ const n=nameOf(S), r=peopleDb().run("SELECT * FROM customers WHERE name = '"+n.replace(/'/g,"''")+"'"); return ctl(picks("찾을 이름","nm",NAMES,S.nm))+`<p>문장: <code>SELECT * FROM customers WHERE name = ?</code><br>값: <code>${esc(n)}</code></p>${r.error?`<p class="sqlerr">${esc(r.error)}</p>`:`<p>결과 <b>${r.rows.length}줄</b>. 이름에 따옴표가 있어도 깨지지 않아요.</p>`}`; },
   r:`앱 코드 도구마다 자리 표시자 기호가 달라요(?, $1, :이름). 값만 나눠 보내는 점은 같아요.`,
   hud:S=>[["문장","그대로",0],["값","따로",1]],
   scene:S=>{ const a=part("laptop","a",-290,0,{w:96,d:72,h:74}), q=part("doc","q",-80,-70,{w:40,d:22,h:50,m:"white"}), v=part("pack","v",-80,80,{w:44,d:40,h:30,m:"sun",text:"값",fs:16}), d=part("db","d",190,0); return {B:[a,q,v,d],L:[under(a,"앱"),above(q,"문장 ?"),under(v,"값은 따로",{tone:"sun"}),under(d,"DB")],W:[{...link(a,q,{at:-190}),flow:go2(1.2,"sun",1)},{...link(a,v,{at:-190}),flow:go2(1.2,"sun",1)},{...link(q,d,{at:50}),flow:go2(1.2,"green",1)},{...link(v,d,{at:50}),flow:go2(1.2,"green",1)}],V:[[-290,0,80],[190,0,80]]}; }},
  {n:"필요한 권한",k:"직접 해보기",h:"계정마다 필요한 만큼만 줘요",legend:EX,
   b:`<p>열쇠 하나를 다 같이 쓰면 새는 순간 모두 위험해요. 계정마다 <b>필요한 권한만</b> 줘요.</p>`,
   c:S=>{ const extra=S.lv.reduce((a,l,i)=>a+Math.max(0,l-NEEDL[i]),0), lack=S.lv.filter((l,i)=>l<NEEDL[i]).length; return ctl(ROLES.map((r,i)=>picks(r[0],"lvx"+i,LEVEL,S.lv[i])).join(""))+`<p>${lack?`<b>${lack}개 계정은 권한이 모자라요.</b> `:""}남는 권한 <b>${extra}단계</b>. ${!lack&&!extra?"딱 맞아요!":extra?"남는 권한은 사고 때 피해가 커져요.":"권한을 올려요."}</p>`; },
   r:`권한 이름은 DB마다 달라요. 관리자 계정은 평소에 쓰지 않아요.`,
   hud:S=>[["남는 권한",S.lv.reduce((a,l,i)=>a+Math.max(0,l-NEEDL[i]),0)+"단계",1],["모자란 계정",S.lv.filter((l,i)=>l<NEEDL[i]).length+"개",0]],
   scene:S=>{ const B=ROLES.map((r,i)=>part("safe","r"+i,-200+i*200,0,{icon:["eye","gear","search"][i],m:S.lv[i]===NEEDL[i]?"green":S.lv[i]<NEEDL[i]?"bad":"sun"})); return {B,L:B.map((b,i)=>(i%2?under:above)(b,`${ROLES[i][0]}: ${LEVEL[S.lv[i]]}`,{tone:S.lv[i]===NEEDL[i]?"ok":S.lv[i]<NEEDL[i]?"bad":"sun"})),V:[[0,0,100]]}; }},
  {n:"뷰",k:"직접 해보기",h:"보여 줄 열만 담은 창을 만들어요",legend:"SELECT를 실제로 실행했어요.",
   b:`<p><b>뷰</b>는 표의 일부만 비추는 창이에요. 전화번호는 빼요.</p>`,
   c:S=>{ const cols=VCOLS.filter((_,i)=>S.vc[i]); const q=cols.length?`SELECT ${cols.join(", ")} FROM customers`:"", r=q?peopleDb().run(q):null; return ctl(togs("뷰에 담을 열",VCOLS.map((c,i)=>["vw"+i,`${VN[i]} ${S.vc[i]?"✓":"✗"}`,S.vc[i]])))+`<p><code>${esc(q||"…")}</code></p>${r?tbl(r,3):"<p>열을 하나 골라요.</p>"}<p>${S.vc[2]?"전화번호가 보여요.":"전화번호는 숨겼어요."}</p>`; },
   r:`뷰에만 권한을 줘요.`,
   hud:S=>[["보이는 열",S.vc.filter(Boolean).length+"개",0],["전화번호",S.vc[2]?"보임":"숨김",S.vc[2]?1:0]],
   scene:S=>{ const d=part("db","d",-230,0,{w:96,d:96,h:84}), g=part("pad","g",-40,0,{w:120,d:90,h:6,text:"뷰",fs:16}), m=part("monitor","m",200,0,{text:S.vc[2]?"전화번호 보임":"안전한 열만",fs:15,st:S.vc[2]?"bad":"ok",w:140}); return {B:[d,g,m],L:[under(d,"손님 표"),under(g,"뷰",{tone:"sun"}),under(m,"화면용 앱",{tone:S.vc[2]?"bad":"ok"})],W:[{...link(d,g),flow:go2(1.4,"sun",2)},{...link(g,m),flow:go2(1.4,S.vc[2]?"bad":"green",2)}],V:[[-230,0,100],[200,0,100]]}; }},
  {n:"가리기",k:"직접 해보기",h:"전화번호는 가운데를 별표로 가려요",legend:"SQL을 실제로 실행했어요.",
   b:`<p>꼭 보여야 하면 일부만 가려요. SUBSTR로 자르고 ||로 별표를 끼워요.</p>`,
   c:S=>{ const q=S.mq??=MASK0, r=peopleDb().run(q), ok=r.rows.length&&r.rows.every((x,i)=>x[1]===PEOPLE.rows[i][3].slice(0,4)+"****"+PEOPLE.rows[i][3].slice(8)); return ctl(editor("SQL (바로 실행돼요)","mq",q,3)+togs("",[["mqans","정답 넣기",0]]))+(r.error?`<p class="sqlerr">${esc(r.error)}</p>`:tbl(r,1)+`<p>${ok?"가운데가 가려졌어요.":"앞 4글자, 뒤 5글자만 보여요."}</p>`); },
   r:`저장된 값은 따로 지켜요.`,
   hud:S=>[["가린 자리","가운데 4자리",1]],
   scene:S=>{ const r=peopleDb().run(S.mq??MASK0), m=part("phone","p",0,0,{text:r.rows[0]?String(r.rows[0][1]):"오류",fs:11,st:r.error?"bad":"ok",w:70,d:30,h:100}), p=part("db","d",-230,0), n=part("person","u",230,0); return {B:[p,m,n],L:[under(p,"원래 번호"),under(m,"가린 번호",{tone:"sun"}),under(n,"화면을 보는 사람")],W:[{...link(p,m),flow:go2(1.4,"sun",2)},{...link(m,n),flow:go2(1.4,"green",2)}],V:[[0,0,110]]}; }},
  {n:"백업",k:"직접 해보기",h:"백업은 얼마나 잃는지를 정해요",legend:"요일 30개와 무작위 사고 시각 1,000번을 시드 있는 난수로 계산했어요.",
   b:`<p>백업은 옛 사진이에요. 사고가 나면 마지막 백업 시점으로 돌아가고, 그 뒤 주문은 사라져요. 주문은 시간당 ${RATE}건이라고 해 볼게요.</p>`,
   c:S=>{ const h=BK[S.bk], r=rng(7); let sum=0,mx=0; for(let i=0;i<1000;i++){ const x=r()*h; sum+=x; mx=Math.max(mx,x); } const av=sum/1000; return ctl(picks("백업 주기","bk",BK.map(x=>x+"시간마다"),S.bk)+picks("DB 크기","bg",SG.map(x=>x+"GB"),S.bg))+`<p>사고가 나면 평균 <b>${num1(av)}시간</b> 치, 주문 약 <b>${num(av*RATE)}건</b>을 잃어요(가장 나쁠 때 ${num1(mx)}시간). 되살리는 데는 ${ms(SG[S.bg]*1e9/100e6*1000)}쯤 걸려요.</p>`; },
   r:`되살리기 시간은 100MB/s로 읽는다는 예시값이에요. 백업 사이를 기록(로그)으로 이으면 잃는 양을 더 줄일 수 있어요.`,
   hud:S=>{ const h=BK[S.bk]; return [["최대로 잃는 시간",h+"시간",1],["최대 주문",num(h*RATE)+"건",0]]; },
   scene:S=>{ const h=BK[S.bk], B=chart(seq(24,i=>8+(i%h)/h*60+(i%h===0?0:0)),{sp:21,w:17,d:50,id:"t",lag:8,tone:i=>i%h===0?"green":"sun"}); return {B,L:[above(B[0],"백업",{tone:"ok"}),under(B[Math.min(23,h-1)],"사고 직전: 백업 뒤 "+(h-1)+"시간",{tone:"bad"})],V:[[0,0,120]]}; }},
  {n:"기록 남기기",k:"직접 해보기",h:"누가 언제 무엇을 했는지 남겨요",legend:"SQL을 실제로 실행했어요. 시각은 가짜 시계예요.",
   b:`<p>원인을 찾으려면 <b>감사 기록</b>이 필요해요. 고치는 일과 기록을 한 묶음으로 하면 빠지지 않아요.</p>`,
   c:S=>{ const a=audOf(S), r=a.db.run("SELECT who, what, at FROM audit"); return ctl(chips("누가 무엇을","au",AUDL.concat(["처음으로"])))+(r.rows.length?tbl(r,6):"<p>아직 기록이 없어요.</p>")+`<p>기록 ${r.rows.length}건. 전화번호 같은 값은 기록에 적지 않아요.</p>`; },
   r:`기록은 고칠 수 없는 곳에 두고, 오래된 것은 기간을 정해 정리해요.`,
   hud:S=>[["기록",audOf(S).db.run("SELECT who FROM audit").rows.length+"건",1]],
   scene:S=>{ const a=audOf(S), n=a.db.run("SELECT who FROM audit").rows.length, d=part("db","d",-210,0), l=part("doc","l",20,0,{w:46,d:20,h:60,m:"sun"}), R=seq(Math.min(5,n),i=>part("doc","r"+i,100+i*40,0,{w:30,d:14,h:36,m:"white",delay:i*30})); return {B:[d,l,...R],L:[under(d,"주문 표"),under(l,"감사 기록",{tone:"sun"}),{id:"t",x:140,y:0,z:50,dy:-40,text:`${n}건`,tone:"mute"}],W:[{...link(d,l),flow:go2(1.4,"sun",1)}],V:[[-210,0,100],[260,0,60]]}; }}
  ],
  acts:{au:audRun,mqans:S=>{ S.mq=MASKQ; },
    vw0:S=>{ S.vc[0]=+!S.vc[0]; },vw1:S=>{ S.vc[1]=+!S.vc[1]; },vw2:S=>{ S.vc[2]=+!S.vc[2]; }},
  changed:(S,k)=>{ const m=/^lvx(\d)$/.exec(k); if(m){ S.lv[+m[1]]=S[k]; } }});
return [INDEX_,EXPLAIN_,TXN,CONCUR,SAFESQL];
})();

/* ═════════ 6. 가게 장부 파헤치기 (기존 레슨에 이어 붙이기) ═════════ */
{
  const T=(cols,rows)=>({cols,rows});
  const togs=(label,items)=>`<div class="lb">${label}</div><div class="picks">${items.map(([a,t,on])=>`<button type="button" data-act="${a}" aria-pressed="${!!on}">${t}</button>`).join("")}</div>`;
  const SH={flowers:T(["id","name","color","price"],[[1,"장미","빨강",3000],[2,"튤립","노랑",2500],[3,"백합","하양",4000],[4,"해바라기","노랑",3500],[5,"안개꽃","하양",1500],[6,"수국","파랑",6000],[7,"카네이션","빨강",2000],[8,"데이지","하양",1200]]),
    customers:T(["id","name","town"],[[1,"가람","언덕길"],[2,"나래","강변"],[3,"다온","시장통"],[4,"라희","언덕길"],[5,"마루","강변"],[6,"바다","시장통"]]),
    orders:T(["id","customer_id","flower_id","qty","day"],[[1,1,1,3,"월"],[2,2,2,5,"월"],[3,1,3,1,"화"],[4,3,5,4,"화"],[5,4,1,2,"수"],[6,2,4,2,"수"],[7,1,6,1,"목"],[8,5,2,3,"목"],[9,3,1,5,"금"],[10,1,8,12,"금"],[11,4,3,2,"토"],[12,2,1,1,"토"]])};
  const run=q=>SQLX.db(SH,5).run(q), key=r=>JSON.stringify(r.rows.map(x=>x.slice().map(v=>typeof v==="number"?+v.toFixed(4):v)).sort());
  const START="SELECT customer_id, COUNT(*) AS cnt\nFROM orders\nGROUP BY customer_id", ANS=START+"\nHAVING COUNT(*) >= 2";
  const resHtml=r=>{
    if(r.error) return `<p class="goal sqlerr">${esc(r.error)}</p>`;
    const rows=r.rows.slice(0,5).map(x=>x.map(v=>esc(v===null?"NULL":String(v))));
    const counts=r.cols.length===2&&r.cols[0]==="customer_id"&&r.cols[1]==="cnt";
    return `<div class="res" style="display:block">${counts&&rows.length
      ?table(["손님 번호",...rows.map(x=>x[0])],[["주문 횟수",...rows.map(x=>x[1])]])
      :table(r.cols.map(esc),rows)}</div>`;
  };
  const rep=()=>({n:run(ANS).rows.length, all:run("SELECT customer_id FROM orders GROUP BY customer_id").rows.length});
  const Q8=[["꽃별 매출 1등","SELECT f.name, SUM(f.price * o.qty) AS sales FROM orders o JOIN flowers f ON o.flower_id = f.id GROUP BY f.name ORDER BY sales DESC LIMIT 1"],
    ["가장 많이 쓴 손님","SELECT c.name, SUM(f.price * o.qty) AS spent FROM orders o JOIN customers c ON o.customer_id = c.id JOIN flowers f ON o.flower_id = f.id GROUP BY c.name ORDER BY spent DESC LIMIT 1"],
    ["안 팔린 꽃","SELECT f.name FROM flowers f LEFT JOIN orders o ON o.flower_id = f.id WHERE o.id IS NULL"],
    ["가장 바쁜 요일","SELECT o.day, SUM(f.price * o.qty) AS sales FROM orders o JOIN flowers f ON o.flower_id = f.id GROUP BY o.day ORDER BY sales DESC LIMIT 1"],
    ["다시 온 손님","REPEAT"]];
  const lab8=i=>{ if(Q8[i][1]==="REPEAT"){ const a=rep(); return `${Math.round(a.n/a.all*100)}%`; } const r=run(Q8[i][1]).rows; return r.length?String(r[0][0])+(r.length>1?` 외 ${r.length-1}`:""):"없음"; };
  const ans8=i=>{ if(Q8[i][1]==="REPEAT"){ const a=rep(); return `${a.n}명 / ${a.all}명 (${Math.round(a.n/a.all*100)}%)`; } const r=run(Q8[i][1]); return r.rows.map(x=>x.join(" ")).join(", ")||"없음"; };
  more(KEEP["shop"],{init:{rq:null,rqs:-1,pm:3},goals:[["다시 온 손님 비율",0],["한 장 요약",1]],
    acts:{
      rrun:S=>{ S.rr=run(S.rq); },
      rans:S=>{ S.rq=ANS; S.rr=run(ANS); },
      rtog0:S=>{ S.pm^=1; },rtog1:S=>{ S.pm^=2; },rtog2:S=>{ S.pm^=4; },rtog3:S=>{ S.pm^=8; },rtog4:S=>{ S.pm^=16; }},
    steps:[
    {n:"다시 온 손님",k:"직접 해보기",h:"단골 후보는 몇 퍼센트일까요?",legend:SIM,
     b:`<p>손님별로 묶은 뒤 <b>HAVING</b>으로 걸러요.</p>`,
     c:S=>{ if(S.rqs!==S.step){ S.rq=START; S.rqs=S.step; S.rr=run(START); } const r=S.rr||run(S.rq), ok=!r.error&&key(r)===key(run(ANS)), a=rep(); return ctl(editor("SQL","rq",S.rq,4)+togs("",[["rrun","실행하기",0],["rans","정답 넣기",0]]))+(ok?`<p class="ok-msg goal">✓ ${a.n}명, 주문한 ${a.all}명 중 <b>${Math.round(a.n/a.all*100)}%</b>예요.</p>`:`<p class="goal"><b>목표:</b> 주문이 2번 이상인 손님만 남겨요.</p>`)+resHtml(r); },
     hud:S=>[["두 번 이상",rep().n+"명",1],["주문한 손님",rep().all+"명",0]],
     scene:S=>{ const r=S.rr||run(START), db=part("db","db",-250,0,{w:92,d:92,h:84,st:r.error?"bad":"ok"}); if(r.error||!r.rows.length) return {B:[db],L:[under(db,r.error?"문장을 확인해요":"남은 줄이 없어요")],V:[[0,0,100]]}; const v=r.rows.map(x=>x[x.length-1]), mx=Math.max(...v.map(Number),1), B=r.rows.slice(0,6).map((x,i)=>part("bar","b"+i,-60+i*72,0,{w:50,d:56,h:8+(typeof x[x.length-1]==="number"?x[x.length-1]/mx*130:40),m:"acc",grow:1,delay:i*40})); return {B:[db,...B],L:[under(db,"주문 표"),...B.map((b,i)=>(i%2?under:above)(b,r.rows[i].join(": "),{tone:"mute"}))],V:[[-250,0,100],[250,0,120]]}; }},
    {n:"한 장 요약",k:"직접 해보기",h:"사장님께 보낼 질문을 골라요",legend:SIM,
     b:`<p>사장님께 보낼 한 장이에요. 꼭 필요한 질문만 골라요.</p>`,
     c:S=>{ const on=Q8.map((q,i)=>i).filter(i=>S.pm>>i&1); return ctl(togs("",Q8.map((q,i)=>["rtog"+i,q[0],S.pm>>i&1])))+`<p>${on.length?on.map(i=>`${Q8[i][0]} <b>${lab8(i)}</b>`).join(" · "):"질문을 골라 보세요."}${on.length>=4?" 많아요. 두세 가지로 줄여요.":""}</p>`; },
     hud:S=>[["고른 질문",Q8.filter((q,i)=>S.pm>>i&1).length+"개",1]],
     scene:S=>{ const on=Q8.map((q,i)=>i).filter(i=>S.pm>>i&1), B=on.map((q,k)=>part("doc","d"+q,-250+k*125,-k*50,{w:46,d:20,h:64,m:"white",delay:k*30})), tier=[above,under,(b,t,o)=>({...above(b,t,o),dy:-70}),(b,t,o)=>({...under(b,t,o),dy:under(b,t).dy+40}),above]; return {B,L:on.map((q,k)=>tier[k](B[k],lab8(q),{tone:"sun"})),V:[[-250,0,100],[250,-200,100]]}; }}
  ]});
}
