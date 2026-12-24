"use strict";
/* ═════════ 2장 묶고 잇고 겹치기 ═════════
   기존 group, join에 단계를 이어 붙이고, 새 레슨 SUBQ, SETOPS, SELFJOIN, WINDOW_를 만들어요.
   모든 SQL은 art.js의 SQLX로 실제 실행해요. */

/* 새 부품 (둘): 줄 더미, 창틀 */
ART.sql2Pile=(w,d,h,o)=>{ const k=Math.max(1,Math.min(o.k||5,16)), g=h/k, a=MAT[o.m||"sun"], b=MAT[o.m2||"white"]; let s=""; for(let i=0;i<k;i++) s+=cube(0,0,i*g,w,d,Math.max(1,g-1.5),i%2?b:a); return s+(o.text?word(o.text,"T",w/2,d/2,h,o.fs||18,"#1c2940"):""); };
SIZE.sql2Pile=[84,66,60];
ART.sql2Frame=(w,d,h,o)=>{ const t=o.th||8, m=MAT[o.m||"sun"]; return cube(0,0,0,w,t,h,m)+cube(0,t,0,t,d-2*t,h,m)+cube(w-t,t,0,t,d-2*t,h,m)+cube(0,d-t,0,w,t,h,m); };
SIZE.sql2Frame=[200,120,8];

/* PC 화면에서 설명 칸이 스크롤되지 않게 여백을 조금 줄여요 */
document.head.insertAdjacentHTML("beforeend",`<style>@media(min-width:781px){.body h2{margin:0 0 5px}.body p{margin:0 0 7px}.real{margin-top:8px;padding:7px 12px}.ctl{margin:6px 0}.ok-msg{padding:3px 10px}.sqlerr{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}}</style>`);

const {SUBQ,SETOPS,SELFJOIN,WINDOW_}=(()=>{
/* ───────── 장부 (지어낸 꽃집) ───────── */
const JS=o=>JSON.parse(JSON.stringify(o));
const BOOK={
  flowers:{cols:["id","name","color","price"],rows:[[1,"장미","빨강",3000],[2,"튤립","노랑",2500],[3,"백합","하양",4000],[4,"해바라기","노랑",3500],[5,"안개꽃","하양",1500],[6,"수국","파랑",6000],[7,"카네이션","빨강",2000],[8,"데이지","하양",1200]]},
  customers:{cols:["id","name","town","referrer_id"],rows:[[1,"가람","언덕길",null],[2,"나래","강변",1],[3,"다온","시장통",2],[4,"라희","언덕길",1],[5,"마루","강변",4],[6,"바다","시장통",3]]},
  orders:{cols:["id","customer_id","flower_id","qty","day"],rows:[[1,1,1,3,"월"],[2,2,2,5,"월"],[3,1,3,1,"화"],[4,3,5,4,"화"],[5,4,1,2,"수"],[6,2,4,2,"수"],[7,1,6,1,"목"],[8,5,2,3,"목"],[9,3,1,5,"금"],[10,1,8,12,"금"],[11,4,3,2,"토"],[12,2,1,1,"토"]]},
  days:{cols:["day","no"],rows:[["월",1],["화",2],["수",3],["목",4],["금",5],["토",6]]}
};
const NAMES=["가람","나래","다온","라희","마루","바다"], DAYS=["월","화","수","목","금","토"], FL=BOOK.flowers.rows, FLN=FL.map(f=>f[1]);
const LG="지어낸 꽃집의 데이터예요. 결과는 실제로 계산한 값이에요.";
const mk=patch=>{ const b=JS(BOOK); if(patch) patch(b); return SQLX.db(b,11); };
const Q=memo(sql=>mk().run(sql));
const QX=(sql,patch)=>mk(patch).run(sql);
const execs=(sql,tb,patch)=>SQLX.explain(mk(patch),sql).filter(s=>s.name==="FROM"&&s.table===tb).length;
const val=v=>v===null?"NULL":typeof v==="number"?String(+v.toFixed(2)):String(v);
const f2=v=>String(+v.toFixed(2));
const nv=v=>typeof v==="number"?+v.toFixed(4):v;
const sameRes=(a,b,ord)=>{ if(a.error||b.error||a.cols.length!==b.cols.length||a.rows.length!==b.rows.length) return false; const f=r=>JSON.stringify(r.map(nv)), x=a.rows.map(f), y=b.rows.map(f); if(!ord){ x.sort(); y.sort(); } return x.join("|")===y.join("|"); };
const altBy=(rows,c)=>{ let g=0; return rows.map((x,i)=>{ if(i&&x[c]!==rows[i-1][c]) g++; return g; }); };

/* ───────── 그림 도우미: 표를 줄 블록으로 ───────── */
const tag=(id,text,x,y,tone="",dy=0,z=0)=>({id,x,y,z,dy,text,tone});
/* 표 묶음 왼쪽 위 바깥에 다는 이름표: 제목과 열 이름 글자를 가리지 않아요 */
const cap=(g,id,text,tone="")=>tag(id,text,g.x0,g.y0-150,tone,-20);
const T=(id,title,cols,rows,o={})=>{ const max=o.max||12, cut=rows.length>max?rows.slice(0,max-1):rows,
  ws=cols.map((c,j)=>Math.max(46,Math.ceil(textW(String(c),16))+20,...cut.map(r=>Math.ceil(textW(val(r[j]),17))+20)));
  return {id,title,cols,rows,cut,ws,o,w:Math.max(0,ws.reduce((a,v)=>a+v+5,-5)),h:cut.length}; };
const lay=(ts,{gap=60,dx=0,dy=0}={})=>{ const total=ts.reduce((a,t)=>a+t.w,0)+gap*(ts.length-1), tall=Math.max(1,...ts.map(t=>t.h)), y0=-tall*19+dy, B=[], L=[], pos={}; let x=-total/2+dx;
  for(const t of ts){ const xs=[]; let at=x; t.ws.forEach(w=>{ xs.push(at); at+=w+5; });
    t.cols.forEach((c,j)=>B.push({id:t.id+"h"+j,x:xs[j],y:y0-46,z:0,w:t.ws[j],d:34,h:16,top:String(c),ts:16,tone:"dark",delay:j*40}));
    const nm=t.o.plain?t.title:`${t.title} ${t.rows.length}줄`;
    B.push({id:t.id+"t",x,y:y0-85,z:0,w:Math.ceil(textW(nm,17))+28,d:34,h:16,top:nm,ts:17,tone:t.o.tab||"",delay:0});
    let y=y0;
    t.cut.forEach((r,i)=>{ r.forEach((v,j)=>B.push({id:`${t.id}r${i}c${j}`,x:xs[j],y,z:0,w:t.ws[j],d:32,h:10,top:val(v),ts:17,tone:v===null?"bad":(t.o.tone?.(i,j,r)||""),delay:i*30+j*12})); y+=37; });
    if(t.rows.length>t.cut.length) L.push(tag(t.id+"m",`… ${t.rows.length-t.cut.length}줄 더`,x+t.w/2,y+14,"mute",12));
    if(!t.rows.length) L.push(tag(t.id+"n","남은 줄이 없어요",x+Math.max(t.w,60)/2,y+20,"sun"));
    pos[t.id]={x,w:t.w}; x+=t.w+gap; }
  return {B,L,pos,y0,total,x0:-total/2+dx}; };
const resTable=r=>`<div class="res">${table(r.cols.map(esc),r.rows.slice(0,50).map(x=>x.map(v=>esc(val(v)))))}</div>`;
const vl=q=>q.split("\n").reduce((a,l)=>a+Math.max(1,Math.ceil(l.length/31)),0);
const rowsFor=(q,s)=>Math.max(3,Math.min(7,Math.max(vl(q),s?Math.max(vl(s.q0),vl(s.q1)):0)));

/* ───────── SQL 직접 쓰기 단계 ───────── */
const st=S=>{ const s=cur.steps[S.step]; if(S.xk!==S.step||S.xl!==cur.id){ S.xk=S.step; S.xl=cur.id; S.xq=s.q0; S.xr={q:s.q0,r:Q(s.q0)}; S.xok=false; S.xran=false; } return s; };
const ACTS={
  xrun:S=>{ const s=st(S), r=Q(S.xq); S.xr={q:S.xq,r}; S.xran=true; S.xok=!r.error&&sameRes(r,Q(s.q1),s.ordered); },
  xans:S=>{ const s=st(S); S.xq=s.q1; S.xr={q:s.q1,r:Q(s.q1)}; S.xran=true; S.xok=true; }
};
function labScene(S,s){
  const x=S.xr, r=x.r, err=!!r.error; let ts, srcs=[];
  if(err){ const b=Q(s.bg||"SELECT * FROM orders"); ts=[T("bg",s.bgt||"표",b.cols,b.rows,{tab:"sun",plain:1})]; }
  else{
    srcs=(s.src?s.src(S,r):[]).map(([,sq])=>Q(sq));
    const keys=srcs.map(q=>new Set(q.rows.map(w=>JSON.stringify(w)))), tn=s.tone?s.tone(r):(i,j,row)=>{ const k=keys.findIndex(ks=>ks.has(JSON.stringify(row))); return k<0?"":["sun","acc"][k%2]; };
    ts=[...srcs.map((q,k)=>T("s"+k,s.src(S,r)[k][0],q.cols,q.rows,{tab:["sun","acc"][k%2],tone:()=>["sun","acc"][k%2]})),T("res","결과",r.cols,r.rows,{tone:tn})];
  }
  const g=lay(ts,{gap:s.gap||60}), B=[...g.B], L=[...g.L], W=[];
  if(err) L.push(cap(g,"err",S.xran?"고쳐서 다시 실행해요":"실행해 보세요","bad"));
  if(s.chip&&!err){ const c=s.chip(S,r), cx=g.x0-110, cy=g.y0+60, b=part(c.art,"chip",cx,cy,c.o||{}); B.push(b); L.push(under(b,c.label,{tone:"sun"})); W.push({...link(b,{x:g.x0,y:g.y0,w:g.total,d:120}),flow:go2(1.4,"sun",3)}); }
  return {B,L,W};
}
const lab=o=>({k:"직접 해보기",...o,
  c:S=>{ st(S); const x=S.xr, bad=S.xran&&x.r.error, ok=S.xok&&x.q===S.xq;
    return `${ok?`<p class="ok-msg goal">✓ ${o.yes}</p>`:bad?`<p class="goal sqlerr">${esc(x.r.error)}</p>`:`<p class="goal"><b>목표:</b> ${o.goal}${S.xran&&x.q===S.xq&&!x.r.error?" <b>아직 달라요.</b>":""}</p>`}${ctl(editor("SQL을 고쳐서 실행하세요","xq",S.xq,rowsFor(S.xq,o))+`<div class="duo">${act("xrun","실행하기")}${act("xans","정답 넣기",1)}</div>`)}${S.xran&&!x.r.error?resTable(x.r):""}`; },
  hud:S=>{ st(S); const x=S.xr; return x.r.error?[["상태",S.xran?"오류를 고쳐요":"실행해 보세요",1]]:[["결과",x.r.rows.length+"줄",1],["읽은 줄",x.r.read+"줄",0]]; },
  scene:S=>{ const s=st(S); return s.viz?s.viz(S,S.xr.r,s):labScene(S,s); } });

/* 요일×꽃 칸 그림 */
function matrix(rl,cl,tone,o={}){ const cw=o.cw||70, ch=36, nc=cl.length, nr=rl.length, x0=-(nc*(cw+5))/2+30, y0=-(nr*(ch+5))/2, B=[];
  cl.forEach((c,j)=>B.push({id:"mh"+j,x:x0+j*(cw+5),y:y0-46,z:0,w:cw,d:34,h:16,top:c,ts:15,tone:"dark",delay:j*30}));
  rl.forEach((c,i)=>B.push({id:"mr"+i,x:x0-54,y:y0+i*(ch+5),z:0,w:46,d:ch,h:16,top:c,ts:16,tone:"dark",delay:i*30}));
  rl.forEach((_,i)=>cl.forEach((__,j)=>B.push({id:`m${i}_${j}`,x:x0+j*(cw+5),y:y0+i*(ch+5),z:0,w:cw,d:ch,h:10,top:"",ts:15,tone:tone(i,j),delay:i*25+j*10})));
  return {B,x0,y0,w:nc*(cw+5),h:nr*(ch+5)}; }

/* ═════════════════════════════════════════
   기존 group에 이어 붙이기 (7, 8단계)
   ═════════════════════════════════════════ */
const GN=()=>Q(`SELECT COUNT(*) AS n, COUNT(DISTINCT customer_id) AS people, COUNT(DISTINCT flower_id) AS kinds FROM orders`).rows[0];
const GAV=()=>Q(`SELECT customer_id, AVG(qty) AS a FROM orders GROUP BY customer_id`).rows.map(r=>r[1]);
const GALL=()=>Q(`SELECT AVG(qty) FROM orders`).rows[0][0];
const GP=()=>Q(`SELECT day, SUM(qty) AS total, ROUND(SUM(qty)*100.0/41,1) AS pct FROM orders GROUP BY day`).rows;
const GT=()=>Q(`SELECT SUM(qty) FROM orders`).rows[0][0];
more(KEEP["group"],{init:{gm:0,ga:0,gd:4},acts:ACTS,goals:[["두 열로 묶기",0],["묶음에서 세고 나누기",1]],steps:[
  lab({n:"두 열로",h:"요일과 꽃으로 한 번에 묶어요",
   b:`<p>묶는 기준은 열 두 개도 돼요. <b>GROUP BY day, flower_id</b>는 두 값이 모두 같은 줄만 한 묶음이에요.</p>`,
   q0:`SELECT day, flower_id,\n  SUM(qty) AS total\nFROM orders\nGROUP BY day`,q1:`SELECT day, flower_id,\n  SUM(qty) AS total\nFROM orders\nGROUP BY day, flower_id`,
   goal:"요일과 꽃 짝마다 송이 합을 봐요.",yes:"묶음이 12개예요.",
   r:`기준 열이 많을수록 묶음이 잘게 쪼개져요. 요일만 6개, 둘이면 12개예요.`,
   bg:"SELECT * FROM orders",bgt:"orders",tone:r=>{ const g=altBy(r.rows,0); return i=>g[i]%2?"sun":""; }}),
  {n:"묶음 계산",k:"직접 해보기",h:"묶음 안에서 세고 나눠요",
   b:`<p>묶음에서 자주 틀리는 계산 셋을 직접 해 봐요.</p>`,
   c:S=>{ const m=S.gm; let sql, txt, ex="";
     if(m===0){ const [n,p,k]=GN(); sql=`SELECT COUNT(*),\n  COUNT(DISTINCT customer_id),\n  COUNT(DISTINCT flower_id)\nFROM orders`; txt=`줄은 ${n}개, 손님은 ${p}명, 꽃은 ${k}가지예요. <b>DISTINCT</b>는 같은 값을 한 번만 세요.`; }
     else if(m===1){ const a=GAV(), mm=mean(a), all=GALL(); ex=picks("어느 평균일까요?","ga",["손님별 평균의 평균","전체 줄의 평균"],S.ga); sql=S.ga?`SELECT AVG(qty)\nFROM orders`:`SELECT customer_id, AVG(qty)\nFROM orders\nGROUP BY customer_id`; txt=S.ga?`12줄을 한 번에 평균 내면 <b>${f2(all)}</b>예요. 줄이 많은 손님 몫이 제대로 들어가요.`:`손님별 평균을 다시 평균 내면 <b>${f2(mm)}</b>이고, 전체 평균 ${f2(all)}와 달라요.`; }
     else{ const d=GP()[S.gd]; ex=range("요일 고르기","gd",S.gd,0,5,1,DAYS[S.gd]+"요일","월","토"); sql=`SELECT day, SUM(qty) AS total,\n  ROUND(SUM(qty)*100.0/41, 1) AS pct\nFROM orders GROUP BY day`; txt=`${DAYS[S.gd]}요일은 ${d[1]}송이로 전체 ${GT()}송이의 <b>${f2(d[2])}%</b>예요.`; }
     return ctl(picks("무엇을 계산할까요?","gm",["서로 다른 것","평균의 평균","묶음의 비율"],S.gm)+ex+`<pre>${esc(sql)}</pre>`)+`<p>${txt}</p>`; },
   r:`평균의 평균은 줄 수를 무시해요. 합과 개수를 모아 한 번에 나눠요.`,
   hud:S=>{ if(S.gm===0){ const [n,p,k]=GN(); return [["COUNT(*)",n+"줄",0],["손님 · 꽃",`${p}명 · ${k}가지`,1]]; } if(S.gm===1) return [["평균의 평균",f2(mean(GAV())),0],["전체 평균",f2(GALL()),1]]; const d=GP()[S.gd]; return [[DAYS[S.gd]+"요일",d[1]+"송이",0],["비율",f2(d[2])+"%",1]]; },
   scene:S=>{ const m=S.gm;
     if(m===0){ const [n,p,k]=GN(), v=[["COUNT(*)",n,"줄","sun"],["DISTINCT 손님",p,"명","acc"],["DISTINCT 꽃",k,"가지","green"]], B=v.map(([,c,,mm],i)=>part("sql2Pile","gp"+i,-210+i*210,0,{k:c,h:12+c*10,m:mm,text:String(c),delay:i*40})); return {B,L:B.map((b,i)=>under(b,`${v[i][0]} ${v[i][1]}${v[i][2]}`,{tone:"sun"}))}; }
     if(m===1){ const a=GAV(), mm=mean(a), all=GALL(), B=chart([...a,mm,all],{sp:120,w:42,d:56,unit:26,id:"gb",tone:i=>i<5?"acc":i===5?(S.ga?"steel":"bad"):(S.ga?"green":"steel")}); return {B,L:[...B.slice(0,5).map((b,i)=>under(b,NAMES[i])),...B.slice(0,5).map((b,i)=>above(b,f2(a[i]))),under(B[5],"평균의 평균 "+f2(mm),{tone:S.ga?"mute":"bad"}),under(B[6],"전체 "+f2(all),{tone:S.ga?"ok":"mute"})]}; }
     const rows=GP(), B=chart(rows.map(r=>r[2]),{sp:66,w:42,d:56,unit:4.2,id:"gb",tone:i=>i===S.gd?"sun":"acc"}); return {B,L:[...B.map((b,i)=>under(b,DAYS[i])),...B.map((b,i)=>above(b,f2(rows[i][2])+"%",{tone:i===S.gd?"sun":"mute"}))]}; }}
]});

/* ═════════════════════════════════════════
   기존 join에 이어 붙이기 (7, 8단계)
   ═════════════════════════════════════════ */
const JQ=[`SELECT c.town, COUNT(*) AS n\nFROM customers c JOIN orders o\n  ON o.customer_id = c.id\nGROUP BY c.town`,`SELECT c.town,\n  COUNT(DISTINCT c.id) AS n\nFROM customers c JOIN orders o\n  ON o.customer_id = c.id\nGROUP BY c.town`,`SELECT town, COUNT(*) AS n\nFROM customers\nGROUP BY town`];
const JON=`SELECT c.name, o.id\nFROM customers c LEFT JOIN orders o\n  ON c.id = o.customer_id\n  AND o.day = '월'`, JWH=`SELECT c.name, o.id\nFROM customers c LEFT JOIN orders o\n  ON c.id = o.customer_id\nWHERE o.day = '월'`;
const JALL=[JQ[0],JQ[1],JQ[2],JON,JWH];
more(KEEP["join"],{init:{jm:0},acts:ACTS,goals:[["ON을 빠뜨리면",0],["이은 뒤 숫자 살피기",1]],steps:[
  lab({n:"ON 없이",h:"ON을 빼먹으면 모든 짝이 나와요",
   b:`<p>별명 f, o로 부른 두 표를 <b>ON 없이</b> 이으면 가능한 모든 짝이 나와요. 줄 수는 8 × 12예요.</p>`,
   q0:`SELECT f.name, o.id\nFROM flowers f\nJOIN orders o`,q1:`SELECT f.name, o.id\nFROM flowers f\nJOIN orders o ON o.flower_id = f.id`,
   goal:"번호가 같은 짝만 남도록 ON을 적어요.",yes:"12줄이에요. 주문 한 건에 꽃이 하나씩만 이어졌어요.",
   r:`ON이 없으면 줄 수가 두 표의 곱으로 늘어요. ON 없는 JOIN을 오류로 막는 DB도 있어요.`,
   bg:"SELECT * FROM orders",bgt:"orders",
   viz:(S,r)=>{ const n=r.error?0:r.rows.length, hp=k=>Math.max(14,Math.min(190,10+k*1.8)),
     a=part("sql2Pile","jf",-250,-90,{k:8,h:hp(8),m:"acc",text:"8"}), b=part("sql2Pile","jo",-250,90,{k:12,h:hp(12),m:"sun",text:"12"}),
     c=part("sql2Pile","jr",150,0,{w:130,d:100,k:Math.max(1,Math.min(16,Math.round(n/6))),h:hp(n),m:n===96?"bad":"green",text:r.error?"?":String(n)});
     return {B:[a,b,c],L:[under(a,"flowers 8줄"),under(b,"orders 12줄"),under(c,r.error?"오류예요":n===96?"8 × 12 = 96줄":n+"줄",{tone:n===96?"bad":"sun"})],W:[{...link(a,c,{turn:"x"}),flow:go2(1.6,"sun",3)},{...link(b,c,{turn:"x"}),flow:go2(1.6,"sun",3)}]}; }}),
  {n:"이은 뒤",k:"직접 해보기",h:"이으면 숫자가 변해요",
   b:`<p>JOIN은 줄 수를 바꿔요. 이은 뒤에 세면 숫자가 부풀 수 있어요.</p>`,
   c:S=>{ const m=S.jm, sql=JALL[m], r=Q(sql); let txt;
     if(m<3) txt=m===2?`손님 표에서 세면 동네마다 2명이에요.`:`${r.rows.map(x=>x[0]+" "+x[1]).join(" · ")}. 동네마다 2명인데 어긋났어요.`;
     else txt=m===3?`ON에 두면 손님 6명이 남고 월요일 주문이 없으면 NULL이에요. <b>${r.rows.length}줄</b>`:`WHERE는 NULL 줄도 지워서 JOIN처럼 돼요. <b>${r.rows.length}줄</b>`;
     return ctl(picks("살펴볼 것","jm",["이은 뒤","DISTINCT","표 하나만","ON 조건","WHERE 조건"],S.jm)+`<pre>${esc(sql)}</pre>`)+`<p>${txt}</p>`; },
   r:`합계를 내기 전에 이은 뒤 줄이 몇 배로 늘었는지 확인해요.`,
   hud:S=>{ const r=Q(JALL[S.jm]); if(S.jm<3) return [["세어 낸 합",r.rows.reduce((a,x)=>a+x[1],0)+"명",1],["실제 손님","6명",0]]; return [["결과",r.rows.length+"줄",1],["손님","6명",0]]; },
   scene:S=>{ const r=Q(JALL[S.jm]); if(S.jm<3){ const tr=Q(JQ[2]).rows.map(x=>x[1]), B=chart(r.rows.map(x=>x[1]),{sp:120,w:70,d:60,unit:26,id:"jb",tone:i=>r.rows[i][1]===tr[i]?"green":"bad"}); return {B,L:[...B.map((b,i)=>under(b,r.rows[i][0])),...B.map((b,i)=>above(b,r.rows[i][1]+"명",{tone:r.rows[i][1]===tr[i]?"ok":"bad"}))]}; }
     const g=lay([T("res","결과",r.cols,r.rows,{tone:i=>""})]); return {B:g.B,L:[...g.L,tag("jt",S.jm===3?"ON에 두면 6줄":"WHERE에 두면 2줄",g.x0+g.total/2+90,g.y0-125,S.jm===3?"ok":"bad",-34)]}; }}
]});

/* ═════════════════════════════════════════
   SUBQ 질문 안의 질문
   ═════════════════════════════════════════ */
const SQ1=memo(p=>{ const patch=b=>{ b.flowers.rows[5][3]=p; }, old=Q("SELECT AVG(price) FROM flowers").rows[0][0];
  return {old,live:QX("SELECT AVG(price) FROM flowers",patch).rows[0][0],n2:QX("SELECT name FROM flowers WHERE price > "+old,patch).rows.length,nl:QX("SELECT name FROM flowers WHERE price > (SELECT AVG(price) FROM flowers)",patch).rows.length}; });
const SEX=`SELECT name FROM customers c\nWHERE EXISTS (\n  SELECT 1 FROM orders o\n  WHERE o.customer_id = c.id)`;
const SC=memo(n=>{ const patch=b=>{ b.customers.rows=b.customers.rows.slice(0,n); }, r=QX(SEX,patch), inner=Q("SELECT customer_id FROM orders"); return {n,runs:execs(SEX,"orders",patch),read:r.read,inRead:n+inner.read}; });
const SW=`WITH per AS (\n  SELECT customer_id, SUM(qty) AS total\n  FROM orders GROUP BY customer_id)\nSELECT * FROM per\nWHERE total > (SELECT AVG(total) FROM per)`;
const SUB6=`SELECT customer_id, SUM(qty) AS total\nFROM orders\nGROUP BY customer_id`;
const SUB6Q1=`SELECT AVG(total) FROM (\n  SELECT customer_id,\n    SUM(qty) AS total\n  FROM orders\n  GROUP BY customer_id) t`;
const SUBQ=(()=>{
  const steps=[
    {n:"합치기",k:"직접 해보기",h:"평균보다 비싼 꽃을 찾아요",
     b:`<p>‘평균보다 비싼 꽃’은 평균을 먼저 알아야 풀려요. 괄호 안에 질문을 넣는 <b>서브쿼리</b>로 합쳐요.</p>`,
     c:S=>{ const a=SQ1(S.sp), pre=S.sm?`SELECT name FROM flowers\nWHERE price >\n  (SELECT AVG(price) FROM flowers)`:`1) SELECT AVG(price) FROM flowers\n2) WHERE price > ${f2(a.old)}`;
       return ctl(picks("푸는 방법","sm",["두 번에 나눠서","하나로 합쳐서"],S.sm)+range("수국의 값","sp",S.sp,2000,9000,500,num(S.sp)+"원","싸게","비싸게")+`<pre>${esc(pre)}</pre>`)+`<p>${S.sm?`질문은 1번이에요. 지금 평균 ${f2(a.live)}원보다 비싼 꽃은 <b>${a.nl}가지</b>예요.`:`적어 둔 ${f2(a.old)}원으로는 <b>${a.n2}가지</b>${a.n2!==a.nl?`, 지금 평균으로는 ${a.nl}가지예요.`:"예요."}`}</p>`; },
     r:`서브쿼리는 값이 바뀌어도 그때그때 다시 구해요.`,
     hud:S=>{ const a=SQ1(S.sp); return [["질문 횟수",S.sm?"1번":"2번",1],["남은 꽃",(S.sm?a.nl:a.n2)+"가지",a.n2!==a.nl&&!S.sm?1:0]]; },
     scene:S=>{ const a=SQ1(S.sp), thr=S.sm?a.live:a.old, pr=FL.map((f,i)=>i===5?S.sp:f[3]), U=.022, B=chart(pr,{sp:62,w:40,d:56,unit:U,id:"fb",tone:i=>pr[i]>thr?"sun":"steel"}), x0=B[0].x+B[0].w/2-20, x1=B[7].x+B[7].w/2+20, z=thr*U;
       return {B,L:[...B.map((b,i)=>i%2?under(b,FLN[i]):above(b,FLN[i])),tag("thr",`평균 ${f2(thr)}원`,x1+40,34,S.sm?"ok":a.n2!==a.nl?"bad":"sun",0,z)],W:[{p:[[x0,34,z],[x1,34,z]],tone:"sun"}]}; }},
    lab({n:"값 하나",h:"질문이 값 하나를 돌려줘요",
     b:`<p>괄호 안의 질문이 <b>값 하나</b>를 돌려주면 숫자처럼 비교에 쓸 수 있어요. 열이 둘이면 오류예요.</p>`,
     q0:`SELECT name, price FROM flowers\nWHERE price = (\n  SELECT MIN(price), MAX(price)\n  FROM flowers)`,q1:`SELECT name, price FROM flowers\nWHERE price = (\n  SELECT MIN(price)\n  FROM flowers)`,
     goal:"가장 싼 꽃의 이름과 값을 봐요.",yes:"데이지 1200원이에요.",
     r:`값 하나 자리에 여러 줄이 나오면 DB마다 다르게 움직여요.`,
     bg:"SELECT * FROM flowers",bgt:"flowers",chip:()=>({art:"chip",o:{text:String(Q("SELECT MIN(price) FROM flowers").rows[0][0]),fs:22,m:"sun"},label:"안쪽 질문의 답"})}),
    lab({n:"IN 목록",h:"목록을 돌려주는 질문",
     b:`<p>안쪽 질문이 여러 줄이면 <b>IN</b>으로 ‘그중 하나’인지 물어요. 값 하나용 = 는 목록에 맞지 않아요.</p>`,
     q0:`SELECT name FROM flowers\nWHERE id = (\n  SELECT flower_id FROM orders)`,q1:`SELECT name FROM flowers\nWHERE id IN (\n  SELECT flower_id FROM orders)`,
     goal:"한 번이라도 주문된 꽃을 모두 봐요.",yes:"7가지예요.",
     r:`NOT IN은 안쪽 목록에 NULL이 있으면 결과가 비어요.`,
     bg:"SELECT * FROM flowers",bgt:"flowers",chip:()=>({art:"sql2Pile",o:{k:12,h:70,m:"acc",text:"12"},label:"안쪽 질문: 12줄 목록"})}),
    lab({n:"EXISTS",h:"주문한 적 있는 손님은?",
     b:`<p><b>EXISTS</b>는 안쪽 결과가 한 줄이라도 있으면 참이에요. 손님마다 ‘주문이 있나?’를 물어봐요.</p>`,
     q0:SEX,q1:SEX.replace("WHERE EXISTS","WHERE NOT EXISTS"),
     goal:"주문이 없는 손님을 찾아요.",yes:"바다예요.",
     r:`LEFT JOIN … IS NULL로도 같은 일을 할 수 있어요.`,
     bg:"SELECT * FROM customers",bgt:"customers",chip:()=>({art:"chip",o:{icon:"search",m:"sun"},label:"손님마다 물어요"})}),
    {n:"여러 번",k:"직접 해보기",h:"안쪽 질문은 몇 번 실행될까요?",legend:"IN은 안쪽을 한 번만 실행한다고 보고 어림해 계산했어요.",
     b:`<p>안쪽 질문이 바깥 줄의 값을 쓰면 <b>줄마다 한 번씩</b> 다시 실행돼요. 줄이 많으면 읽는 양이 곱으로 늘어요.</p>`,
     c:S=>{ const a=SC(S.sn); return ctl(range("손님 수","sn",S.sn,1,6,1,S.sn+"명","1명","6명")+picks("푸는 방법","sk",["줄마다 묻기(EXISTS)","한 번 묻기(IN)"],S.sk))+`<p>${S.sk?`안쪽을 <b>1번</b>만 실행해 12줄 목록을 만들어요. 읽는 줄은 ${a.inRead}줄이에요.`:`안쪽 질문이 <b>${a.runs}번</b> 실행되고 주문 ${a.n} × 12 = ${a.n*12}줄을 읽어요.`} 손님 1,000명, 주문 10만 줄이면 ${S.sk?big(100000+1000)+"줄":big(1000*100000)+"줄"}이에요.</p>`; },
     r:`큰 표에서는 이 차이가 크게 벌어져요. DB가 EXISTS와 IN을 서로 바꿔 실행하기도 해요.`,
     hud:S=>{ const a=SC(S.sn); return [["안쪽 질문 실행",(S.sk?1:a.runs)+"번",1],["읽은 줄",(S.sk?a.inRead:a.read)+"줄",0]]; },
     scene:S=>{ const a=SC(S.sn), pe=seq(a.n,i=>part("person","pe"+i,-300,(i-(a.n-1)/2)*50,{w:34,d:34,h:52,m:"acc"})), hp=k=>14+k*2, pa=part("sql2Pile","pa",-60,0,{k:Math.min(16,Math.ceil(a.read/6)),h:hp(a.read),m:S.sk?"steel":"sun",text:String(a.read)}), pb=part("sql2Pile","pb",150,0,{k:Math.min(16,Math.ceil(a.inRead/6)),h:hp(a.inRead),m:S.sk?"sun":"steel",text:String(a.inRead)});
       return {B:[...pe,pa,pb],L:[above(pe[0],`손님 ${a.n}명`),under(pa,`줄마다 ${a.read}줄`,{tone:S.sk?"mute":"sun"}),under(pb,`한 번만 ${a.inRead}줄`,{tone:S.sk?"sun":"mute"}),above(pa,`${a.runs}번 실행`,{tone:S.sk?"mute":"bad"}),above(pb,"1번 실행",{tone:S.sk?"ok":"mute"})]}; }},
    lab({n:"FROM에",h:"결과를 표처럼 FROM에 넣어요",
     b:`<p>괄호 안의 SELECT 결과는 <b>작은 표</b>예요. FROM 뒤에 넣고 별명을 붙이면 또 물을 수 있어요.</p>`,
     q0:SUB6,q1:SUB6Q1,
     goal:"손님별 합계의 평균을 봐요.",yes:"8.2예요.",
     r:`안쪽 표는 잠깐 쓰고 사라져요. 별명이 필요한 DB가 많아요.`,
     bg:"SELECT * FROM orders",bgt:"orders",
     viz:(S,r)=>{ const inner=Q(SUB6), ts=[T("t","t (안쪽 표)",inner.cols,inner.rows,{tab:"sun"})]; if(!r.error&&JSON.stringify(r.rows)!==JSON.stringify(inner.rows)) ts.push(T("res","결과",r.cols,r.rows,{})); const g=lay(ts,{gap:110}), L=[...g.L]; if(r.error) L.push(cap(g,"err",S.xran?"고쳐서 다시 실행해요":"실행해 보세요","bad")); return {B:g.B,L,W:[]}; }}),
    {n:"WITH",k:"개념",h:"중간 결과에 이름을 붙여요",
     b:`<p><b>WITH 이름 AS (…)</b>로 중간 결과에 이름을 붙이면 위에서 아래로 읽어요. 괄호를 겹쳐 쓰는 것보다 쉬워요.</p>`,
     c:S=>{ const per=Q(SUB6), avg=Q("SELECT AVG(total) FROM (\n"+SUB6+") t").rows[0][0], fin=Q(SW);
       return ctl(range("읽는 차례","sw",S.sw,0,2,1,["1. per 만들기","2. 평균 구하기","3. 거르기"][S.sw],"처음","끝")+`<pre>${esc(SW)}</pre>`)+`<p>${[`먼저 손님별 합계 ${per.rows.length}줄에 <b>per</b>라는 이름을 붙여요.`,`per의 평균은 <b>${f2(avg)}</b>이에요. 이 값이 바깥 조건에 들어가요.`,`평균보다 많이 산 손님이 <b>${fin.rows.length}명</b> 남아요.`][S.sw]}</p>`; },
     r:`WITH로 붙인 이름은 그 질문 안에서만 쓰여요. 같은 중간 결과를 여러 번 쓸 때 특히 편해요.`,
     hud:S=>{ const fin=Q(SW); return [["차례",(S.sw+1)+" / 3",1],["남은 손님",S.sw===2?fin.rows.length+"명":"–",0]]; },
     scene:S=>{ const per=Q(SUB6), avg=Q("SELECT AVG(total) FROM (\n"+SUB6+") t").rows[0][0], fin=Q(SW), ts=[T("per","per (이름 붙인 표)",per.cols,per.rows,{tab:"sun",tone:(i,j,row)=>S.sw>=2&&row[1]>avg?"sun":""})]; if(S.sw>=2) ts.push(T("res","결과",fin.cols,fin.rows,{tab:"acc"})); const g=lay(ts,{gap:90,dx:S.sw>=1?40:0}), B=[...g.B], L=[...g.L], W=[];
       if(S.sw>=1){ const c=part("chip","chip",g.x0-90,g.y0+60,{text:f2(avg),fs:22,m:"sun"}); B.push(c); L.push(under(c,"평균",{tone:"sun"})); }
       return {B,L,W}; }}
  ];
  return {id:"subquery",title:"질문 안의 질문",sub:"괄호 안에 또 하나의 질문을 넣어 한 번에 풀어요.",legend:LG,real:"실제로는",key:"서브쿼리 IN EXISTS 상관 서브쿼리 FROM 안의 SELECT WITH CTE 스칼라",
    init:()=>({step:0,sm:0,sp:6000,sn:6,sk:0,sw:0}),enter:()=>{},acts:ACTS,
    goals:[["두 질문을 하나로",0],["값 하나와 목록",1],["EXISTS로 있는지 묻기",3],["줄마다 다시 묻기",4],["FROM과 WITH",5]],
    hud:S=>steps[S.step].hud(S),steps};
})();

/* ═════════════════════════════════════════
   SETOPS 결과를 쌓고 빼기
   ═════════════════════════════════════════ */
const SO=(d)=>`SELECT customer_id FROM orders WHERE day='${d}'`;
const SOQ=(a,b,op)=>`SELECT customer_id FROM orders\nWHERE day = '${a}'\n${op}\nSELECT customer_id FROM orders\nWHERE day = '${b}'`;
const SETOPS=(()=>{
  const RED=`SELECT name FROM flowers WHERE color='빨강'`, YEL=`SELECT name FROM flowers WHERE color='노랑'`, WHT=`SELECT name FROM flowers WHERE color='하양'`;
  const steps=[
    lab({n:"쌓기",h:"두 결과를 위아래로 쌓아요",
     b:`<p><b>UNION</b>은 두 SELECT의 결과를 위아래로 쌓아요. 옆으로 붙이는 JOIN과 달리 줄이 늘어요.</p>`,
     q0:`SELECT name FROM flowers\nWHERE color = '빨강'`,q1:`SELECT name FROM flowers\nWHERE color = '빨강'\nUNION\nSELECT name FROM flowers\nWHERE color = '노랑'`,
     goal:"빨강 꽃과 노랑 꽃을 한 목록으로 봐요.",yes:"4줄로 쌓였어요.",
     r:`쌓은 결과의 열 이름은 보통 첫 SELECT를 따라요.`,
     bg:"SELECT * FROM flowers",bgt:"flowers",src:()=>[["빨강 꽃",RED],["노랑 꽃",YEL]]}),
    lab({n:"열 맞추기",h:"열 수와 종류가 같아야 해요",
     b:`<p>쌓으려면 두 SELECT의 <b>열 수</b>와 <b>열 종류</b>가 같아야 해요. 오류를 읽고 고쳐 보세요.</p>`,
     q0:`SELECT name, price FROM flowers\nWHERE color = '빨강'\nUNION\nSELECT name FROM flowers\nWHERE color = '하양'`,q1:`SELECT name, price FROM flowers\nWHERE color = '빨강'\nUNION\nSELECT name, price FROM flowers\nWHERE color = '하양'`,
     goal:"오류를 고쳐 이름과 값으로 쌓아요.",yes:"5줄로 쌓였어요.",
     r:`열 이름이 달라도 쌓여요. 개수와 종류가 중요해요.`,
     bg:"SELECT * FROM flowers",bgt:"flowers",src:(S,r)=>[["빨강 꽃",`SELECT name, price FROM flowers WHERE color='빨강'`],["하양 꽃",`SELECT name, price FROM flowers WHERE color='하양'`]]}),
    {n:"UNION ALL",k:"직접 해보기",h:"겹친 줄을 지울까요?",
     b:`<p>두 날의 주문 손님을 쌓아요. <b>UNION</b>은 겹친 줄을 지우고 <b>UNION ALL</b>은 그대로 두어요.</p>`,
     c:S=>{ const a=SOR(S), A=a.A.rows.length, B=a.B.rows.length; return ctl(picks("위 SELECT의 요일","sa",DAYS,S.sa)+picks("아래 SELECT의 요일","sb",DAYS,S.sb))+`<p>${DAYS[S.sa]}요일 ${A}줄 + ${DAYS[S.sb]}요일 ${B}줄. UNION ALL은 <b>${a.all.rows.length}줄</b>, UNION은 겹친 ${a.all.rows.length-a.un.rows.length}줄을 지워 <b>${a.un.rows.length}줄</b>이에요.</p>`; },
     r:`UNION은 겹친 줄을 찾으려고 정렬하거나 해시를 만들어서 UNION ALL보다 느릴 수 있어요. 겹칠 일이 없으면 ALL이 좋아요.`,
     hud:S=>{ const a=SOR(S); return [["UNION ALL",a.all.rows.length+"줄",0],["UNION",a.un.rows.length+"줄",1]]; },
     scene:S=>{ const a=SOR(S), dup=new Set(a.all.rows.map(r=>JSON.stringify(r)).filter((k,i,ar)=>ar.indexOf(k)!==i)), g=lay([T("A",DAYS[S.sa]+"요일",a.A.cols,a.A.rows,{tab:"sun"}),T("B",DAYS[S.sb]+"요일",a.B.cols,a.B.rows,{tab:"acc"}),T("U1","UNION ALL",a.all.cols,a.all.rows,{tab:"sun",tone:(i,j,r)=>dup.has(JSON.stringify(r))?"bad":""}),T("U2","UNION",a.un.cols,a.un.rows,{tab:"acc"})],{gap:40}); return {B:g.B,L:[...g.L,tag("dp",dup.size?"빨강 = 겹친 줄":"겹친 줄이 없어요",g.x0+g.total/2,g.y0-125,dup.size?"bad":"ok")]}; }},
    lab({n:"INTERSECT",h:"둘 다에 있는 줄만 남겨요",
     b:`<p><b>INTERSECT</b>는 두 결과에 모두 있는 줄만 남겨요. 월요일과 금요일에 모두 온 손님을 찾아요.</p>`,
     q0:SOQ("월","금","UNION"),q1:SOQ("월","금","INTERSECT"),
     goal:"월에도 금에도 주문한 손님을 봐요.",yes:"1번(가람)만 남았어요.",
     r:`예전 MySQL처럼 INTERSECT가 없는 DB는 JOIN이나 IN으로 풀어요.`,
     bg:"SELECT * FROM orders",bgt:"orders",src:()=>[["월 손님",SO("월")],["금 손님",SO("금")]]}),
    lab({n:"EXCEPT",h:"앞 결과에서 뒤 결과를 빼요",
     b:`<p><b>EXCEPT</b>는 앞 결과에서 뒤 결과에 있는 줄을 빼요. 앞뒤 순서가 중요해요.</p>`,
     q0:SOQ("월","금","INTERSECT"),q1:SOQ("월","금","EXCEPT"),
     goal:"월에만 온 손님을 봐요.",yes:"2번(나래)이에요.",
     r:`Oracle에서는 EXCEPT를 MINUS라고 불러요.`,
     bg:"SELECT * FROM orders",bgt:"orders",src:()=>[["월 손님",SO("월")],["금 손님",SO("금")]]}),
    {n:"쌓기와 잇기",k:"직접 해보기",h:"쌓으면 줄이, 이으면 열이 늘어요",
     b:`<p>UNION은 줄을 위아래로 늘리고, JOIN은 열을 옆으로 늘려요. 같은 데이터도 붙이는 방법이 달라요.</p>`,
     c:S=>{ const r=SJU(S.ju); return ctl(picks("어떻게 붙일까요?","ju",["위아래로 쌓기(UNION ALL)","옆으로 잇기(JOIN)"],S.ju))+`<p>${S.ju?`ON o.customer_id = c.id로 손님 이름을 옆에 붙였어요. <b>${r.res.rows.length}줄 × ${r.res.cols.length}열</b>이에요. 줄은 그대로고 열이 늘었어요.`:`쌓았더니 <b>${r.res.rows.length}줄 × ${r.res.cols.length}열</b>이에요. 줄이 늘고 열은 그대로예요.`}</p>`; },
     r:`쌓을 때는 열의 모양이 같아야 하고, 이을 때는 서로 맞는 열(키)이 있어야 해요.`,
     hud:S=>{ const r=SJU(S.ju); return [["줄",r.res.rows.length+"줄",1],["열",r.res.cols.length+"개",1]]; },
     scene:S=>{ const r=SJU(S.ju), g=lay([T("A",r.ta,r.A.cols,r.A.rows,{tab:"sun"}),T("B",r.tb,r.B.cols,r.B.rows,{tab:"acc",tone:S.ju?(i,j,row)=>row[0]<=2?"sun":"":null}),T("R",S.ju?"이은 결과":"쌓은 결과",r.res.cols,r.res.rows,{tab:"sun"})],{gap:45}); return {B:g.B,L:g.L}; }},
    lab({n:"정렬",h:"정렬은 맨 끝에 한 번만",
     b:`<p>쌓은 결과를 줄 세우는 <b>ORDER BY</b>는 맨 끝에 한 번만 써요. 각 SELECT 뒤에 쓰면 오류예요.</p>`,
     q0:`SELECT name FROM flowers\nWHERE color = '빨강'\nORDER BY name\nUNION\nSELECT name FROM flowers\nWHERE color = '하양'`,q1:`SELECT name FROM flowers\nWHERE color = '빨강'\nUNION\nSELECT name FROM flowers\nWHERE color = '하양'\nORDER BY name`,ordered:true,
     goal:"빨강과 하양 꽃의 이름을 이름순으로 쌓아요.",yes:"맨 끝의 ORDER BY가 쌓인 전체를 이름순으로 줄 세웠어요.",
     r:`쌓은 뒤의 순서는 정해져 있지 않아서, 순서가 필요하면 꼭 맨 끝에 ORDER BY를 써요.`,
     bg:"SELECT * FROM flowers",bgt:"flowers",src:()=>[["빨강 꽃",RED],["하양 꽃",WHT]],tone:r=>(i,j,row)=>"acc"})
  ];
  return {id:"set-ops",title:"결과를 쌓고 빼기",sub:"두 질문의 결과를 위아래로 쌓고, 겹치고, 빼 봐요.",legend:LG,real:"실제로는",key:"UNION UNION ALL INTERSECT EXCEPT 집합 연산 합집합 교집합 차집합",
    init:()=>({step:0,sa:0,sb:4,ju:0}),enter:()=>{},acts:ACTS,
    goals:[["두 결과를 쌓기",0],["열을 맞추기",1],["UNION과 UNION ALL",2],["INTERSECT와 EXCEPT",3],["쌓기와 잇기 견주기",5],["정렬은 맨 끝에",6]],
    hud:S=>steps[S.step].hud(S),steps};
})();
function SOR(S){ return SORm(S.sa,S.sb); }
const SORm=memo((a,b)=>({A:Q(SO(DAYS[a])),B:Q(SO(DAYS[b])),all:Q(SOQ(DAYS[a],DAYS[b],"UNION ALL")),un:Q(SOQ(DAYS[a],DAYS[b],"UNION"))}));
const SJU=memo(k=>k?{ta:"월 주문",tb:"손님",A:Q(`SELECT id, qty FROM orders WHERE day='월'`),B:Q(`SELECT id, name FROM customers`),res:Q(`SELECT o.id, o.qty, c.name FROM orders o JOIN customers c ON o.customer_id = c.id WHERE o.day='월'`)}:{ta:"월 주문",tb:"화 주문",A:Q(`SELECT id, qty FROM orders WHERE day='월'`),B:Q(`SELECT id, qty FROM orders WHERE day='화'`),res:Q(`SELECT id, qty FROM orders WHERE day='월' UNION ALL SELECT id, qty FROM orders WHERE day='화'`)});

/* ═════════════════════════════════════════
   SELFJOIN 한 표를 두 번 쓰기
   ═════════════════════════════════════════ */
const SJQ=k=>`SELECT c1.id, c1.name, c2.id, c2.name\nFROM customers c1\nJOIN customers c2\n  ON c1.town = c2.town${["","\n  AND c1.id <> c2.id","\n  AND c1.id < c2.id"][k]}`;
const SJ1=memo(i=>Q(`SELECT c2.id, c2.name FROM customers c1 JOIN customers c2 ON c1.town = c2.town WHERE c1.id = ${i}`));
const RCH=(name,k)=>{ const patch=k>=1?b=>{ b.customers.rows[0][3]=5; }:null, lim=k===2?"\n  WHERE chain.depth < 3":"";
  return QX(`WITH RECURSIVE chain(id, name, ref, depth) AS (\n  SELECT id, name, referrer_id, 0 FROM customers WHERE name = '${name}'\n  UNION ALL\n  SELECT c.id, c.name, c.referrer_id, chain.depth + 1\n  FROM customers c JOIN chain ON c.id = chain.ref${lim}\n)\nSELECT name, depth FROM chain`,patch); };
const RCHm=memo((i,k)=>RCH(NAMES[i],k));
const CSJ=`SELECT d.day, f.name\nFROM days d\nCROSS JOIN flowers f`;
const CSJ2=`SELECT d.day, f.name\nFROM days d\nCROSS JOIN flowers f\nLEFT JOIN orders o\n  ON o.day = d.day\n  AND o.flower_id = f.id\nWHERE o.id IS NULL`;
const SELFJOIN=(()=>{
  const REFQ=`SELECT c.name, r.name\nFROM customers c\nJOIN customers r\n  ON c.referrer_id = r.id`;
  const steps=[
    {n:"별명 둘",k:"직접 해보기",h:"한 표를 두 장처럼 불러요",
     b:`<p>같은 표에 별명을 두 개 붙이면 표를 <b>두 장</b>처럼 쓸 수 있어요. c1은 왼쪽 장, c2는 오른쪽 장이에요.</p>`,
     c:S=>{ const m=SJ1(S.fa+1); return ctl(picks("c1에서 고른 손님","fa",NAMES,S.fa))+`<p>c1이 ${NAMES[S.fa]}이면 c2에서 같은 동네(${BOOK.customers.rows[S.fa][2]})는 <b>${m.rows.map(x=>x[1]).join(", ")}</b>이에요. 자기 자신도 짝이 돼요.</p>`; },
     r:`ON c1.town = c2.town처럼 같은 표의 두 장을 이어요. 별명이 없으면 어느 장의 열인지 알 수 없어서 별명이 꼭 필요해요.`,
     hud:S=>{ const m=SJ1(S.fa+1); return [["c1",NAMES[S.fa],1],["c2의 짝",m.rows.length+"명",0]]; },
     scene:S=>{ const m=SJ1(S.fa+1), ids=new Set(m.rows.map(x=>x[0])), cs=BOOK.customers.rows.map(r=>[r[1],r[2]]), g=lay([T("c1","c1 (왼쪽 장)",["name","town"],cs,{tab:"sun",plain:1,tone:i=>i===S.fa?"sun":""}),T("c2","c2 (오른쪽 장)",["name","town"],cs,{tab:"acc",plain:1,tone:i=>ids.has(i+1)?"acc":""})],{gap:110}); return {B:g.B,L:[...g.L,tag("on","ON c1.town = c2.town",g.x0+g.total/2,g.y0-125,"sun")]}; }},
    {n:"짝 만들기",k:"직접 해보기",h:"같은 동네 손님 짝을 만들어요",
     b:`<p>자기 자신과의 짝과 거꾸로 같은 짝이 끼어들어요. 조건을 하나씩 더해 짝을 정리해 봐요.</p>`,
     c:S=>{ const n=Q(SJQ(S.sj)).rows.length; return ctl(picks("조건을 더해요","sj",["동네만 같으면","+ 자기 자신 빼기","+ 한 쌍은 한 번만"],S.sj)+`<pre>${esc(SJQ(S.sj))}</pre>`)+`<p>${[`자기 자신과의 짝(빨강)과 거꾸로 같은 짝(노랑)까지 모두 나와 <b>${n}줄</b>이에요.`,`자기 자신은 빠졌지만 거꾸로 같은 짝이 남아 <b>${n}줄</b>이에요.`,`한 쌍을 한 번만 세어 <b>${n}줄</b>이에요. 2명씩 3동네라 3쌍이에요.`][S.sj]}</p>`; },
     r:`n명 가운데 두 명을 고르는 짝은 n × (n − 1) ÷ 2쌍이에요. 6명이면 15쌍, 같은 동네만이면 3쌍이에요.`,
     hud:S=>[["짝의 수",Q(SJQ(S.sj)).rows.length+"줄",1],["조건",["동네","+ 다른 사람","+ 한 번만"][S.sj],0]],
     scene:S=>{ const r=Q(SJQ(S.sj)), g=lay([T("res","짝",r.cols,r.rows,{tone:(i,j,row)=>row[0]===row[2]?"bad":row[0]>row[2]?"sun":""})]); return {B:g.B,L:[...g.L,cap(g,"sj","빨강 자기 자신 · 노랑 거꾸로 같은 짝","mute")]}; }},
    lab({n:"추천인",h:"데려온 손님을 따라가요",legend:"추천인 열은 설명을 위해 지어낸 값이에요.",
     b:`<p>손님 표의 referrer_id는 같은 표 다른 줄의 번호예요. 표를 한 번 더 불러 번호를 이름으로 바꿔요.</p>`,
     q0:REFQ,q1:REFQ.replace("JOIN customers r","LEFT JOIN customers r"),
     goal:"추천인이 없는 가람도 보이게 이름 짝을 봐요.",yes:"6줄이에요. 가람은 추천인 칸이 NULL이에요.",
     r:`같은 표 안의 번호가 다른 줄을 가리키는 짜임은 흔해요. 직원과 상사, 댓글과 답글도 그래요.`,
     bg:"SELECT * FROM customers",bgt:"customers",src:()=>[["customers",`SELECT id, name, referrer_id FROM customers`]],tone:r=>(i,j,row)=>row[1]===null?"":"acc"}),
    {n:"모든 조합",k:"직접 해보기",h:"모든 짝을 만드는 CROSS JOIN",legend:"요일 표(days)는 설명을 위해 만든 표예요.",
     b:`<p><b>CROSS JOIN</b>은 두 표의 모든 짝을 만들어요. 줄 수는 두 표의 줄 수를 곱한 값이에요.</p>`,
     c:S=>{ const n=CJ(S.ca,S.cb); return ctl(range("요일","ca",S.ca,1,6,1,S.ca+"일","1일","6일")+range("꽃 종류","cb",S.cb,2,8,1,S.cb+"가지","2가지","8가지"))+`<p>${S.ca} × ${S.cb} = <b>${n}줄</b>이에요. 해석기가 센 줄 수도 ${n}줄이에요.</p>`; },
     r:`표마다 100줄만 돼도 CROSS JOIN은 1만 줄이에요. 일부러 모든 짝이 필요할 때만 써요.`,
     hud:S=>[["요일 × 꽃",`${S.ca} × ${S.cb}`,0],["줄 수",CJ(S.ca,S.cb)+"줄",1]],
     scene:S=>{ const m=matrix(DAYS.slice(0,S.ca),FLN.slice(0,S.cb),()=>"sun",{cw:70}); return {B:m.B,L:[tag("cj",`${S.ca} × ${S.cb} = ${CJ(S.ca,S.cb)}칸`,m.x0+m.w/2,m.y0-125,"sun")]}; }},
    lab({n:"빈칸 찾기",h:"안 팔린 칸을 찾아요",legend:"요일 표(days)는 설명을 위해 만든 표예요.",
     b:`<p>모든 칸을 만들고 주문을 LEFT JOIN으로 붙인 뒤, 주문이 NULL인 칸만 남겨요.</p>`,
     q0:CSJ,q1:CSJ2,
     goal:"안 팔린 요일 × 꽃 칸만 봐요.",yes:"36칸이 비었어요.",
     r:`빈칸은 가능한 칸 전체를 먼저 만들어야 찾을 수 있어요.`,
     bg:"SELECT * FROM days",bgt:"days",
     viz:(S,r)=>{ const set=new Set(r.error?[]:r.rows.map(x=>x[0]+"|"+x[1])), m=matrix(DAYS,FLN,(i,j)=>set.has(DAYS[i]+"|"+FLN[j])?"sun":"",{cw:70}), L=[tag("mc",r.error?(S.xran?"고쳐서 다시 실행해요":"실행해 보세요"):`노랑 ${set.size}칸`,m.x0+m.w/2,m.y0-125,r.error?"bad":"sun")]; return {B:m.B,L}; }}),
    lab({n:"가격대 짝",h:"비슷한 값끼리 이어요",
     b:`<p>ON에는 = 말고 부등호와 BETWEEN도 써요. 값이 비슷한 줄끼리 잇는 <b>범위 조건</b>이에요.</p>`,
     q0:`SELECT a.name, b.name\nFROM flowers a JOIN flowers b\n  ON a.id < b.id\n  AND a.price = b.price`,q1:`SELECT a.name, b.name\nFROM flowers a JOIN flowers b\n  ON a.id < b.id AND b.price\n  BETWEEN a.price - 500\n  AND a.price + 500`,
     goal:"값 차이가 500원 이하인 짝을 봐요.",yes:"6쌍이에요.",
     r:`범위 조건은 모든 쌍을 비교할 수 있어서 줄이 많으면 느려져요.`,
     bg:"SELECT * FROM flowers",bgt:"flowers",
     viz:(S,r)=>{ const U=.026, top=Math.max(...FL.map(f=>f[3]))*U, W=[], gx=i=>-180+(i%4)*120, gy=i=>-60+Math.floor(i/4)*120,
       B=FL.map((f,i)=>part("bar","pb"+i,gx(i),gy(i),{w:36,d:56,h:Math.max(4,f[3]*U),m:"acc",grow:1,delay:i*25})), L=B.map((b,i)=>under(b,`${FLN[i]} ${FL[i][3]}`));
       if(!r.error&&r.cols.length===2) r.rows.forEach((p,k)=>{ const i=FLN.indexOf(p[0]), j=FLN.indexOf(p[1]); if(i<0||j<0) return; const z=top+16+k*9; W.push({p:[[gx(i)+18,gy(i)+28,FL[i][3]*U],[gx(i)+18,gy(i)+28,z],[gx(j)+18,gy(j)+28,z],[gx(j)+18,gy(j)+28,FL[j][3]*U]],tone:"sun"}); });
       L.push(tag("cap",r.error?(S.xran?"고쳐서 다시 실행해요":"실행해 보세요"):`짝 ${r.rows.length}쌍`,-180,-210,r.error?"bad":"sun",-20)); return {B,L,W}; }}),
    {n:"재귀",k:"직접 해보기",h:"몇 단계든 따라가요",legend:"추천인 열은 설명을 위해 지어낸 값이에요.",
     b:`<p>추천인 사슬을 <b>WITH RECURSIVE</b>로 따라가요. 자기 결과에 한 줄씩 이어 붙여요.</p>`,
     c:S=>{ const r=RCHm(S.rs,S.rm), pre=`출발: name = '${NAMES[S.rs]}'\n한 걸음: 추천인 줄을 이어 붙이기${S.rm===2?"\n끝: depth < 3":""}`;
       return ctl(range("출발할 손님","rs",S.rs,0,5,1,NAMES[S.rs],"가람","바다")+picks("조건","rm",["그대로","돌고 돌 때","깊이 3까지"],S.rm)+`<pre>${esc(pre)}</pre>`)+`<p>${r.error?`끝나는 조건이 없어 100단계에서 멈췄어요.`:`${r.rows.map(x=>x[0]).join(" → ")}. 깊이 <b>${r.rows.length-1}</b>이에요.`}</p>`; },
     r:`깊이 제한은 스스로 거는 습관이 좋아요.`,
     hud:S=>{ const r=RCHm(S.rs,S.rm); return r.error?[["결과","끝없이 돌아요",1]]:[["따라간 단계",r.rows.length-1+"단계",1],["줄 수",r.rows.length+"줄",0]]; },
     scene:S=>{ const r=RCHm(S.rs,S.rm), names=r.error?["가람","마루","라희"]:r.rows.map(x=>x[0]), n=names.length, P=names.map((nm,i)=>part("person","rp"+i,(i-(n-1)/2)*120,0,{w:56,d:56,h:84,m:r.error?"bad":i===0?"sun":"acc"}));
       return {B:P,L:[...P.map((p,i)=>under(p,names[i])),...(r.error?[tag("rd","끝없이 돌아요",0,-110,"bad")]:P.map((p,i)=>above(p,"깊이 "+i,{tone:i===0?"sun":"mute"})))],W:P.slice(1).map((p,i)=>({...link(P[i],p,{gap:10}),flow:go2(1.4,r.error?"bad":"sun",2),arrow:1}))}; }}
  ];
  return {id:"self-join",title:"한 표를 두 번 쓰기",sub:"같은 표를 두 번 불러 짝을 짓고, 모든 조합과 빈칸도 찾아요.",legend:LG,real:"실제로는",key:"셀프 조인 자기 조인 CROSS JOIN 재귀 WITH RECURSIVE 추천인 범위 조인",
    init:()=>({step:0,fa:0,sj:0,ca:6,cb:8,rs:4,rm:0}),enter:()=>{},acts:ACTS,
    goals:[["같은 표에 별명 둘",0],["같은 동네 짝",1],["추천인 따라가기",2],["모든 조합과 빈칸",3],["범위 조건으로 잇기",5],["재귀 맛보기",6]],
    hud:S=>steps[S.step].hud(S),steps};
})();
function CJ(a,b){ return CJm(a,b); }
const CJm=memo((a,b)=>QX(CSJ,x=>{ x.days.rows=x.days.rows.slice(0,a); x.flowers.rows=x.flowers.rows.slice(0,b); }).rows.length);

/* ═════════════════════════════════════════
   WINDOW_ 묶지 않고 옆에 붙이기
   ═════════════════════════════════════════ */
const WG=`SELECT day, SUM(qty) AS total\nFROM orders\nGROUP BY day`, WW=`SELECT id, day, qty,\n  SUM(qty) OVER (PARTITION BY day) AS day_total\nFROM orders`;
const RK=t=>{ const o=`qty DESC${t?", id":""}`; return `SELECT id, qty,\n  ROW_NUMBER() OVER (ORDER BY ${o}) AS rn,\n  RANK() OVER (ORDER BY ${o}) AS rk,\n  DENSE_RANK() OVER (ORDER BY ${o}) AS dr\nFROM orders\nORDER BY ${o}`; };
const RUN=`SELECT id, qty,\n  SUM(qty) OVER (ORDER BY id) AS running\nFROM orders`;
const LAGQ=`SELECT day, SUM(qty) AS total,\n  SUM(qty) - LAG(SUM(qty))\n    OVER (ORDER BY MIN(id)) AS diff\nFROM orders GROUP BY day`;
const WTOP=`WITH r AS (SELECT customer_id,\n  id, qty, ROW_NUMBER() OVER (\n  PARTITION BY customer_id\n  ORDER BY qty DESC) AS rn\n  FROM orders)\nSELECT * FROM r`;
const WTOP1=WTOP+` WHERE rn = 1`;
const WINDOW_=(()=>{
  const steps=[
    {n:"줄이 안 줄어요",k:"직접 해보기",h:"묶으면 줄고, 창은 그대로예요",
     b:`<p>GROUP BY는 줄을 묶어 하나로 줄여요. <b>창 함수</b>는 줄을 그대로 두고 묶음 계산 결과를 옆에 붙여요.</p>`,
     c:S=>{ const r=Q(S.wa?WW:WG); return ctl(picks("계산 방법","wa",["GROUP BY로 묶기","창 함수 OVER"],S.wa)+`<pre>${esc(S.wa?WW:WG)}</pre>`)+`<p>${S.wa?`줄은 <b>${r.rows.length}줄 그대로</b>예요. 각 줄 옆에 그 요일의 합이 붙었어요.`:`12줄이 묶여 <b>${r.rows.length}줄</b>로 줄었어요. 어느 주문이었는지는 사라졌어요.`}</p>`; },
     r:`창 함수는 SQL 표준에 있고 많은 DB가 지원해요. 오래된 DB나 일부 환경에서는 쓸 수 없을 수 있어요.`,
     hud:S=>[["원래 줄","12줄",0],["결과 줄",Q(S.wa?WW:WG).rows.length+"줄",1]],
     scene:S=>{ const r=Q(S.wa?WW:WG), g=lay([T("res","결과",r.cols,r.rows,{tone:i=>S.wa?(altBy(r.rows,1)[i]%2?"sun":""):(i%2?"sun":"")})],{dx:60}), n=r.rows.length, p=part("sql2Pile","cnt",g.x0-110,g.y0+80,{k:n,h:10+n*7,m:S.wa?"acc":"sun",text:String(n)}); return {B:[...g.B,p],L:[...g.L,under(p,S.wa?"줄 그대로":"줄이 줄어요",{tone:"sun"})]}; }},
    lab({n:"전체 합",h:"전체 합을 옆에 붙여요",
     b:`<p><b>OVER ()</b>처럼 괄호를 비우면 전체 줄이 하나의 창이에요. 모든 줄 옆에 전체 합이 붙어요.</p>`,
     q0:`SELECT id, qty,\n  SUM(qty) OVER () AS total\nFROM orders`,q1:`SELECT id, qty,\n  SUM(qty) OVER () AS total,\n  ROUND(qty*100.0/SUM(qty)\n    OVER (), 1) AS pct\nFROM orders`,
     goal:"각 주문의 비율 pct를 소수 첫째 자리로 봐요.",yes:"10번 주문이 29.3%예요.",
     r:`GROUP BY 없이 비율과 평균 대비 차이를 구할 수 있어요.`,
     bg:"SELECT * FROM orders",bgt:"orders",chip:()=>({art:"chip",o:{text:String(GT()),fs:24,m:"sun"},label:"전체 합"}),tone:r=>(i,j)=>j===3?"acc":""}),
    lab({n:"묶음별",h:"묶음마다 합을 붙여요",
     b:`<p><b>PARTITION BY 열</b>은 창을 열 값마다 나눠요. GROUP BY처럼 묶되 줄은 줄이지 않아요.</p>`,
     q0:`SELECT id, customer_id, qty,\n  SUM(qty) OVER () AS mine\nFROM orders`,q1:`SELECT id, customer_id, qty,\n  SUM(qty) OVER (\n    PARTITION BY customer_id) AS mine\nFROM orders`,
     goal:"각 줄 옆에 그 손님의 송이 합(mine)을 붙여요.",yes:"가람의 네 줄 옆에는 모두 17이 붙었어요.",
     r:`PARTITION BY는 창을 나누는 선이에요. 같은 묶음의 줄은 모두 같은 합을 봐요.`,
     bg:"SELECT * FROM orders",bgt:"orders",tone:r=>(i,j,row)=>["","sun","acc"][row[1]%3]}),
    {n:"순위 셋",k:"직접 해보기",h:"동점이면 순위가 갈라져요",
     b:`<p>순위 함수는 셋이에요. 송이 수가 많은 순서로 순위를 매기면, 같은 송이 수(동점)에서 서로 달라져요.</p>`,
     c:S=>{ const r=Q(RK(S.rt)), col=2+S.rf, tie=r.rows.filter(x=>x[1]===5).map(x=>x[col]), nx=r.rows.find(x=>x[1]===4)[col];
       return ctl(picks("순위 함수","rf",["ROW_NUMBER","RANK","DENSE_RANK"],S.rf)+picks("동점이면","rt",["그대로","id로 가르기"],S.rt))+`<p>송이 5가 둘인 줄은 ${tie.join(", ")}위, 그다음(송이 4)은 <b>${nx}위</b>예요. ${S.rt?"id까지 정렬에 넣어 동점이 없어졌어요.":["동점이어도 번호가 모두 달라요.","공동 순위 뒤를 건너뛰어요.","건너뛰지 않고 이어서 매겨요."][S.rf]}</p>`; },
     r:`1등 하나만 뽑을 땐 ROW_NUMBER, 공동 1등을 모두 뽑을 땐 RANK가 맞아요.`,
     hud:S=>{ const r=Q(RK(S.rt)), col=2+S.rf; return [["동점인 줄",r.rows.filter(x=>r.rows.filter(y=>y[1]===x[1]).length>1).length+"줄",0],["가장 큰 순위",Math.max(...r.rows.map(x=>x[col]))+"위",1]]; },
     scene:S=>{ const r=Q(RK(S.rt)), g=lay([T("res","송이 많은 순서",r.cols,r.rows,{tone:(i,j,row)=>j===2+S.rf?"acc":row[1]===5?"sun":""})]); return {B:g.B,L:[...g.L,cap(g,"rk","노랑 = 송이 5(동점)","mute")]}; }},
    {n:"누적 합",k:"직접 해보기",h:"첫 줄부터 지금까지 더해요",
     b:`<p>창에 ORDER BY를 넣으면 <b>첫 줄부터 지금 줄까지</b> 더한 누적 합이 돼요. 몇 번째 주문에서 30송이를 넘을까요?</p>`,
     c:S=>{ const r=Q(RUN), k=S.wk, first=r.rows.findIndex(x=>x[2]>=30)+1; return ctl(range("몇 번째 주문까지","wk",k,1,12,1,k+"번째","1번째","12번째")+`<pre>${esc(RUN)}</pre>`)+`<p>${k}번째 주문까지 합은 <b>${r.rows[k-1][2]}송이</b>예요. 30송이를 처음 넘는 건 <b>${first}번째</b> 주문이에요.</p>`; },
     r:`ORDER BY가 있는 창의 기본 범위는 처음부터 지금 줄까지예요. 같은 값이 겹치면 그 줄들을 한꺼번에 더하는 DB가 많아요.`,
     hud:S=>{ const r=Q(RUN); return [["지금까지",r.rows[S.wk-1][2]+"송이",1],["전체","41송이",0]]; },
     scene:S=>{ const r=Q(RUN), k=S.wk, g=lay([T("res","누적 합",r.cols,r.rows,{tone:(i,j)=>i===k-1&&j===2?"sun":i<k?"acc":""})]), t=g.pos.res, fr=part("sql2Frame","fr",t.x+t.w/2,g.y0+(37*k+19)/2-12,{w:t.w+24,d:37*k+19});
       return {B:[...g.B,fr],L:[...g.L,cap(g,"wk",`1 ~ ${k}번째가 창이에요`,"sun")]}; }},
    lab({n:"어제와",h:"앞줄과 견줘요",
     b:`<p><b>LAG(값)</b>은 창 안에서 바로 앞줄의 값을 가져와요. 오늘 값에서 빼면 어제보다 얼마 늘었는지 알아요.</p>`,
     q0:`SELECT day, SUM(qty) AS total,\n  LAG(SUM(qty))\n    OVER (ORDER BY MIN(id)) AS prev\nFROM orders GROUP BY day`,q1:LAGQ,
     goal:"어제와의 차이를 diff 열로 봐요.",yes:"첫 줄은 앞이 없어 NULL이에요.",
     r:`LAG(값, 2)처럼 몇 줄 앞인지 고를 수 있어요.`,
     bg:"SELECT * FROM orders",bgt:"orders",
     viz:(S,r)=>{ if(r.error){ const g=lay([T("bg","orders",Q("SELECT * FROM orders").cols,Q("SELECT * FROM orders").rows,{tab:"sun",plain:1})]); return {B:g.B,L:[...g.L,cap(g,"err",S.xran?"고쳐서 다시 실행해요":"실행해 보세요","bad")]}; }
       const want=Q(LAGQ).rows, di=r.cols.length>2&&r.rows.length===want.length&&r.rows.every((x,i)=>x[2]===want[i][2])?2:-1, B=chart(r.rows.map(x=>x[1]),{sp:80,w:46,d:56,unit:9,id:"lb",tone:i=>di<0?"acc":r.rows[i][di]===null?"steel":r.rows[i][di]>0?"green":r.rows[i][di]<0?"bad":"acc"});
       return {B,L:[...B.map((b,i)=>under(b,String(r.rows[i][0]))),...B.map((b,i)=>above(b,di<0?String(r.rows[i][1]):`${r.rows[i][1]}${r.rows[i][di]===null?"":` (${r.rows[i][di]>0?"+":""}${r.rows[i][di]})`}`,{tone:di<0||r.rows[i][di]===null?"mute":r.rows[i][di]>0?"ok":r.rows[i][di]<0?"bad":"mute"}))]}; }}),
    lab({n:"1등만",h:"묶음마다 1등만 남겨요",
     b:`<p>창 함수는 WHERE에 바로 못 써요. WITH로 감싸 순위를 매기고 바깥에서 1등만 걸러요.</p>`,
     q0:WTOP,q1:WTOP1,
     goal:"손님마다 송이가 가장 많은 주문을 봐요.",yes:"5줄이에요.",
     r:`동점이면 ROW_NUMBER는 하나만, RANK는 모두 남겨요.`,
     bg:"SELECT * FROM orders",bgt:"orders",chip:()=>({art:"chip",o:{icon:"crown",m:"sun"},label:"rn = 1이 1등"}),tone:r=>(i,j,row)=>row[3]===1?"sun":""})
  ];
  return {id:"window",title:"묶지 않고 옆에 붙이기",sub:"줄을 그대로 둔 채, 묶음 계산과 순위를 옆에 붙여요.",legend:LG,real:"실제로는",key:"창 함수 윈도우 함수 OVER PARTITION BY ROW_NUMBER RANK DENSE_RANK 누적 합 LAG",
    init:()=>({step:0,wa:0,rf:1,rt:0,wk:6}),enter:()=>{},acts:ACTS,
    goals:[["줄이 안 줄어요",0],["전체 합과 비율",1],["묶음마다",2],["순위 세 가지",3],["누적 합과 LAG",4],["묶음마다 1등",6]],
    hud:S=>steps[S.step].hud(S),steps};
})();

return {SUBQ,SETOPS,SELFJOIN,WINDOW_};
})();
