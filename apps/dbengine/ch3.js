"use strict";
/* ═════════ 3장 MVCC와 청소 ═════════ */

/* 새 부품 1: 행 버전 카드. head 머리글, val 값, l1·l2 칸 내용, st = live|new|vis|dead|off */
ART.dbengine3Row=(w,d,h,o)=>{ const st=o.st||"live", Y=d, band={live:"#5b6c8a",new:"var(--sun)",vis:"var(--acc)",dead:"var(--bad)",off:"#8c949f"}[st], face=st==="dead"?"#fbe0da":st==="off"?"#dfe3e8":"#ffffff";
  let s=cube(0,0,0,w,d,h,st==="off"?MAT.off:MAT.white)+onF(3,3,w-6,h-6,Y,face)+onF(3,h-27,w-6,24,Y,band);
  s+=word(o.head||"","F",w/2,Y,h-15,13,st==="new"?"#23211d":"#fff")+word(o.val||"","F",w/2,Y,h-43,o.fs||19,"#1c2940");
  s+=word(o.l1||"","F",w/2,Y,h-66,13,"#35445f",1)+word(o.l2||"","F",w/2,Y,h-84,13,"#35445f",1);
  return s; };
SIZE.dbengine3Row=[118,30,100];
/* 새 부품 2: 힙 페이지. slots 글자마다 칸 하나: L 살아 있음, N 새 버전, D 죽음, F 빈자리. cols 한 줄 칸 수 */
ART.dbengine3Page=(w,d,h,o)=>{ const a=o.slots||"", cols=o.cols||5, rows=Math.max(1,Math.ceil(a.length/cols)), cw=(w-16)/cols, cd=(d-16)/rows, at=[];
  for(let i=0;i<a.length;i++) at.push([8+(i%cols)*cw+3,8+Math.floor(i/cols)*cd+3,a[i]]);
  let s=cube(0,0,0,w,d,h,MAT.white);
  at.sort((p,q)=>p[0]+p[1]-q[0]-q[1]).forEach(([x,y,c])=>{ s+=c==="F"?onT(x,y,cw-6,cd-6,h,"none",'class="dash"'):cube(x,y,h,cw-6,cd-6,c==="D"?7:15,MAT[c==="D"?"bad":c==="N"?"sun":"acc"]); });
  return s; };
SIZE.dbengine3Page=[240,150,14];
/* 새 부품 3: 청소기. VACUUM과 purge를 나타내요 */
ART.dbengine3Vac=(w,d,h,o)=>{ const m=mat(o,"teal");
  return cube(w*.52,d*.58,0,w*.46,d*.36,10,MAT.navy)+cyl(w*.36,d*.4,8,w*.27,h*.5,m)+cyl(w*.36,d*.4,8+h*.5,w*.17,9,MAT.steel)
   +line([[w*.36,d*.4,h*.72],[w*.55,d*.5,h],[w*.75,d*.7,h*.6],[w*.75,d*.76,10]],"var(--outline)",9)+line([[w*.36,d*.4,h*.72],[w*.55,d*.5,h],[w*.75,d*.7,h*.6],[w*.75,d*.76,10]],"#b7c3d1",5)
   +disc(w*.2,d*.78,7,7,"#24304a")+word(o.text||"","F",w*.36,d*.7,h*.28,12,"#fff"); };
SIZE.dbengine3Vac=[86,76,72];

const [MVCCTWO,ROWVER,SNAPSHOT,HOTUPD,VACUUMING,UNDOPURGE]=(()=>{
  const NAMES="칸 이름과 번호는 설명용이에요.";
  const card=(id,x,y,o={})=>part("dbengine3Row",id,x,y,o);
  const page=(id,x,y,slots,o={})=>part("dbengine3Page",id,x,y,{slots,...o});
  const vac=(x,y,o={})=>part("dbengine3Vac","vac",x,y,o);
  const man_=(id,x,y,m="acc")=>part("person",id,x,y,{m,w:40,d:40,h:66});
  const arrow=(a,b,o={})=>({...link(a,b,o),tone:o.tone||"solid",arrow:1});
  const lesson=o=>({...o,hud:S=>o.steps[S.step].hud(S)});
  const price=i=>num(5000+i*1000)+"원";
  // 버전 {mn,mx}이 스냅샷 {next,active,bad}의 눈에 보이는지. me는 읽는 트랜잭션 번호
  const done=(t,s,me)=>t===me||(t<s.next&&!s.active.includes(t)&&!(s.bad||[]).includes(t));
  const sees=(v,s,me)=>done(v.mn,s,me)&&!(v.mx&&done(v.mx,s,me));
  // 문장 짝짓기: 문장 하나마다 두 보기 가운데 고르기
  const match=(list,names,S)=>{ const [t,ans,why]=list[S.q], got=S.ans[S.q], n=list.filter((v,i)=>S.ans[i]===v[1]).length;
    return ctl(picks("몇 번 문장","q",list.map((_,i)=>`${i+1}${S.ans[i]<0?"":S.ans[i]===list[i][1]?" ✓":" ✗"}`),S.q)+GAP+`<div class="lb">“${t}”</div><div class="picks">${names.map((v,i)=>`<button type="button" data-act="a${i}" aria-pressed="${got===i}">${v}</button>`).join("")}</div>`)
      +`<p>${got<0?"어느 쪽 이야기인지 골라 보세요.":got===ans?`<b>맞아요.</b> ${why}${n===list.length?" 모두 맞혔어요!":""}`:"<b>다시 생각해 봐요.</b> 다른 쪽이에요."}</p>`; };
  const duo=h=>`<div style="display:flex;gap:8px">${h}</div>`;
  const answer={a0:S=>{ S.ans=S.ans.map((v,i)=>i===S.q?0:v); }, a1:S=>{ S.ans=S.ans.map((v,i)=>i===S.q?1:v); }};

  /* ───────── 1. 읽는 사람을 안 막는 법 ───────── */
  const PAIR=[["고친 새 버전이 테이블 안에 쌓여요",0,"옛 버전도 같은 테이블에 남아요."],["롤백하면 undo를 보고 되돌려 써요",1,"제자리를 고쳤으니 옛 값을 다시 써요."],["옛 버전을 VACUUM이 치워요",0,"테이블을 훑으며 죽은 버전을 치워요."],["오래된 읽기는 undo를 거슬러 올라가요",1,"최신 행에서 뒤로 한 칸씩 가요."]];
  const two=lesson({id:"mvcc-two-ways",title:"읽는 사람을 안 막는 법",sub:"고치는 동안에도 읽을 수 있게, 옛 모습을 남겨 둬요.",legend:EX,key:"MVCC 다중 버전 undo 로그 PostgreSQL InnoDB",
    init:()=>({step:0,how:0,t:1,n:0,cnt:2,eng:0,k:1,q:0,ans:[-1,-1,-1,-1]}),
    enter:S=>{ S.n=0; S.q=0; S.ans=[-1,-1,-1,-1]; },
    acts:{up:S=>{ S.n=Math.min(3,S.n+1); }, reset:S=>{ S.n=0; }, ...answer},
    goals:[["읽기와 쓰기가 부딪히는 문제",0],["PostgreSQL의 새 버전",1],["InnoDB의 undo",2],["옛 모습을 찾는 길",4],["두 방식의 차이",5]],
    steps:[
      {n:"기다림",k:"직접 해보기",h:"고치는 동안 읽으면요?",
       b:`<p>사장님이 가격표를 <b>3초</b> 동안 고쳐요. 손님이 그사이에 보려고 해요. 옛 가격표를 한 장 남겨 두면 어떨까요?</p>`,
       c:S=>{ const w=S.how?0:Math.max(0,3-S.t); return ctl(picks("고치는 방법","how",["잠그고 고치기","옛 모습 남기기"],S.how)+range("손님이 온 때","t",S.t,0,3,1,S.t+"초","고치기 시작","고치기 끝"))+`<p>${S.how&&S.t<3?`바로 <b>${price(0)}</b>을 읽어요. 아직 안 끝난 고침은 안 보여요.`:w?`손님은 <b>${w}초</b> 기다린 뒤 ${price(1)}을 읽어요.`:`고치기가 끝난 뒤라 바로 ${price(1)}을 읽어요.`}</p>`; },
       r:`버전을 여럿 두는 방식이 <b style="display:inline">MVCC</b>예요.`,
       hud:S=>[["읽는 사람이 기다린 시간",(S.how?0:Math.max(0,3-S.t))+"초",1]],
       scene:S=>{ const wait=!S.how&&S.t<3, fin=S.t>=3, a=man_("wr",-260,-60,"sun"), b=man_("rd",260,60), nw=card("new",-40,-60,{head:fin?"새 가격표":"고치는 중",val:price(1),st:"new"}), B=[a,b,nw]; if(S.how&&!fin) B.push(card("old",120,-60,{head:"옛 가격표",val:price(0),st:"vis"})); const to=B[3]||nw;
         return {B,L:[under(a,"사장님"),under(b,wait?"기다리는 중":"손님",{tone:wait?"bad":"mute"}),...(wait?[above(nw,"잠금",{tone:"bad"})]:[])],W:[{...link(a,nw),flow:fin?null:go2(1.5)},{...link(b,to),flow:wait?null:go2(1.4,"acc")}],V:[[120,-60,110]]}; }},
      {n:"새 버전",k:"직접 해보기",h:"PostgreSQL은 한 장을 더해요",
       b:`<p>PostgreSQL은 옛 줄을 지우지 않아요. 테이블(<b>힙</b>)에 <b>새 행 버전</b>을 하나 더 적어요.</p>`,
       c:S=>ctl(duo(act("up",S.n<3?"UPDATE 한 번":"세 번 고쳤어요")+act("reset","처음부터",1)))+`<p>${S.n?`버전이 <b>${S.n+1}개</b>가 됐어요. 최신은 ${price(S.n)}이고, 나머지는 옛 모습이에요.`:"지금은 버전이 하나예요. 눌러서 값을 고쳐 보세요."}</p>`,
       r:`옛 버전은 볼 사람이 없어지면 나중에 VACUUM이 치워요.`,
       hud:S=>[["테이블의 버전",S.n+1+"개",1],["undo 기록","안 써요",0]],
       scene:S=>{ const pad=part("pad","heap",0,0,{w:620,d:100,h:8}), B=seq(S.n+1,i=>card("v"+i,-225+i*150,0,{z:8,head:i===S.n?"최신":"옛 버전",val:price(i),st:i===S.n?"new":"off"})); return {B:[pad,...B],L:[under(pad,"테이블(힙)",{dy:100})],V:[[-290,0,115],[290,0,115]]}; }},
      {n:"제자리",k:"직접 해보기",h:"InnoDB는 그 자리에서 고쳐요",
       b:`<p>InnoDB는 테이블의 줄을 <b>바로 고쳐요</b>. 고치기 전 값은 <b>undo 로그</b>라는 따로 둔 곳에 적어 둬요.</p>`,
       c:S=>ctl(duo(act("up",S.n<3?"UPDATE 한 번":"세 번 고쳤어요")+act("reset","처음부터",1)))+`<p>${S.n?`테이블에는 여전히 <b>한 줄</b>이에요. 옛 모습 ${S.n}개는 undo에 이어져 있어요.`:"눌러서 고치면 옛 값이 어디로 가는지 보세요."}</p>`,
       r:`undo는 롤백에도 쓰고, 옛 모습을 읽을 때도 써요. 볼 사람이 없으면 purge가 치워요.`,
       hud:S=>[["테이블의 줄","1개",0],["undo 기록",S.n+"개",1]],
       scene:S=>{ const cur_=card("cur",-230,-40,{head:"테이블의 줄",val:price(S.n),st:"new"}), pad=part("pad","undo",90,80,{w:470,d:90,h:8}), u=seq(S.n,i=>{ const k=S.n-1-i; return card("u"+k,-60+i*150,80,{z:8,head:"undo",val:price(k),st:"off"}); }), W=u.map((c,i)=>arrow(i?u[i-1]:cur_,c,{turn:"y"})); return {B:[cur_,pad,...u],W,L:[above(cur_,"제자리에서 고쳐요",{tone:"sun"}),under(pad,"undo 로그",{dy:80})],V:[[-290,-40,115],[325,80,115]]}; }},
      {n:"저장 비교",k:"직접 해보기",h:"같은 UPDATE, 다른 흔적",legend:"행 200바이트, undo 기록 40바이트로 정한 예시예요.",
       b:`<p>한 줄을 여러 번 고치면 양쪽에 무엇이 얼마나 남을까요? 막대는 <b>쓰는 자리의 크기</b>예요.</p>`,
       c:S=>ctl(range("같은 줄을 고친 횟수","cnt",S.cnt,0,10,1,S.cnt+"번","0번","10번"))+`<p>PostgreSQL은 테이블에 <b>${num((S.cnt+1)*200)}B</b>, InnoDB는 테이블 200B에 undo <b>${num(S.cnt*40)}B</b>예요.</p>`,
       r:`InnoDB undo에는 보통 바뀐 칸의 옛 값을 적어요. 그래서 조금만 고치면 작아요.`,
       hud:S=>[["PostgreSQL 테이블",num((S.cnt+1)*200)+"B",1],["InnoDB 테이블+undo",num(200+S.cnt*40)+"B",0]],
       scene:S=>{ const k=.085, a=part("bar","pg",-170,0,{h:(S.cnt+1)*200*k,m:"acc",grow:1}), b=part("bar","in",90,0,{h:200*k,m:"violet",grow:1}), c=part("bar","un",210,0,{h:Math.max(3,S.cnt*40*k),m:"sun",grow:1}); return {B:[a,b,c],L:[under(a,"PostgreSQL 테이블"),above(b,"InnoDB 테이블",{tone:"mute"}),under(c,"InnoDB undo")],V:[[-170,0,190],[210,0,100]]}; }},
      {n:"찾아가기",k:"직접 해보기",h:"내가 볼 버전을 찾아가요",
       b:`<p><b>4번</b> 고친 줄이에요. 내가 읽기 시작한 때를 정하고, 어디부터 보는지 견줘요.</p>`,
       c:S=>{ const n=S.eng?5-S.k:S.k+1; return ctl(picks("엔진","eng",["PostgreSQL","InnoDB"],S.eng)+range("내가 시작하기 전에 끝난 고침","k",S.k,0,4,1,S.k+"번","0번","4번"))+`<p>${S.eng?"최신 줄에서 undo를 따라 <b>뒤로</b> 가요.":"옛 버전부터 <b>앞으로</b> 가며 확인해요."} <b>${n}개</b>를 보고 ${price(S.k)}을 찾았어요.</p>`; },
       r:`PostgreSQL 그림은 한 페이지 안에 버전이 이어진(HOT) 때예요.`,
       hud:S=>[["확인한 버전",(S.eng?5-S.k:S.k+1)+"개",1],["읽은 값",price(S.k),0]],
       scene:S=>{ const B=seq(5,i=>{ const v=S.eng?4-i:i, seen=S.eng?v>=S.k:v<=S.k, hit=v===S.k; return card("w"+v,-300+i*150,0,{head:v===4?"최신":`${v}번 고침`,val:price(v),st:hit?"vis":seen?"new":"off"}); }), n=S.eng?5-S.k:S.k+1; return {B,L:[above(B[0],"여기서 출발",{tone:"sun"}),under(B[n-1],"내가 볼 값")],W:B.slice(1).map((c,i)=>({...arrow(B[i],c),tone:i<n-1?"sun":"mute"}))}; }},
      {n:"짝짓기",k:"직접 해보기",h:"어느 엔진 이야기일까요?",
       b:`<p>두 방식은 옛 모습을 두는 곳이 달라요. 문장을 읽고 맞는 쪽을 골라 보세요.</p>`,
       c:S=>match(PAIR,["PostgreSQL","InnoDB"],S),
       hud:S=>[["맞힌 문장",`${PAIR.filter((v,i)=>S.ans[i]===v[1]).length} / 4`,1]],
       scene:S=>{ const a=page("hp",-170,0,"LDDLNDLFFF"), b=page("tb",150,-70,"LLLL",{w:190,d:90,cols:4}), c=page("ub",150,100,"DDD",{w:190,d:90,cols:4}); return {B:[a,b,c],L:[under(a,"PostgreSQL: 힙에 함께"),above(b,"InnoDB 테이블",{dy:-40}),under(c,"InnoDB undo")],W:[arrow(b,c)]}; }},
      {n:"한눈에",k:"개념",h:"공통점은 옛 모습을 남기는 것",
       b:table(["","PostgreSQL","InnoDB"],[["새 값","새 버전을 더해요","제자리를 고쳐요"],["옛 값","테이블에 남아요","undo에 둬요"],["청소","VACUUM","purge"],["롤백","새 버전을 무시해요","undo로 되돌려요"]])+`<p>어느 쪽이 늘 낫지는 않아요. 비용을 내는 곳이 달라요.</p>`,
       hud:()=>[["MVCC 방식","2가지",0]],
       scene:()=>{ const a=part("db","pg",-170,0,{w:130,d:130,h:120,m:"acc"}), b=part("db","in",170,0,{w:130,d:130,h:120,m:"violet"}), v=vac(-20,130,{}), w=part("doc","ud",170,-150,{w:60,d:24,h:70}); return {B:[a,b,v,w],L:[above(a,"PostgreSQL"),above(b,"InnoDB"),under(v,"청소"),above(w,"undo",{tone:"sun"})]}; }}
    ]});

  /* ───────── 2. 행 버전 만들어 보기 ───────── */
  const vers=(S)=>{ // S.log: "i" 넣기, "u" 고치기, "d" 지우기
    const a=[]; let t=100, val=0; for(const op of S.log){ const last=a.at(-1), alive=last&&!last.mx; t++; if(op==="i"&&!alive) a.push({mn:t,mx:0,val:val++}); else if(op==="u"&&alive){ last.mx=t; a.push({mn:t,mx:0,val:val++}); } else if(op==="d"&&alive) last.mx=t; else t--; } return a; };
  const vcard=(v,i,x,y,o={})=>card("r"+i,x,y,{head:v.mx?"옛 버전":"지금 버전",val:price(v.val),l1:"xmin "+v.mn,l2:"xmax "+v.mx,st:v.mx?"off":"vis",...o});
  const run=S=>{ const a=vers(S).slice(-4), B=a.map((v,i)=>vcard(v,vers(S).length-a.length+i,-225+i*150,0)), pad=part("pad","heap",0,0,{w:620,d:100,h:6}); return {B:[pad,...B.map(b=>({...b,z:6}))],L:[under(pad,a.length?"테이블(힙)":"텅 빈 테이블",{dy:100})],V:[[-290,0,115],[290,0,115]]}; };
  const count=memo(u=>{ const r=rng(21), v=[0,0,0]; let s="LLL".split(""), at=[0,1,2]; for(let i=0;i<u;i++){ const k=Math.floor(r()*3); s[at[k]]="D"; at[k]=s.length; s.push("L"); v[k]++; } return {slots:s.join("")+"F".repeat(Math.max(0,15-s.length)),v}; });
  const ASKV=[["T101이 넣고 T107이 고쳤어요. 옛 버전의 xmax는?",["0","101","107"],2,"지운(바꾼) 쪽의 번호가 xmax에 남아요."],["그 UPDATE로 생긴 새 버전의 xmin은?",["101","107","108"],1,"새 버전을 만든 건 T107이에요."],["T110이 DELETE만 했어요. 새 버전은 몇 개?",["0개","1개","2개"],0,"DELETE는 xmax만 적고 새 버전은 안 만들어요."]];
  const ver=lesson({id:"row-versions",title:"행 버전 만들어 보기",sub:"INSERT, UPDATE, DELETE가 버전에 무엇을 적는지 직접 봐요.",legend:NAMES,key:"xmin xmax 트랜잭션 번호 튜플 DB_TRX_ID roll pointer",
    init:()=>({step:0,log:"",who:0,tx:0,u:4,state:0,iu:0,q:0,ans:[-1,-1,-1]}),
    enter:S=>{ S.log=S.step===3?"i":""; S.tx=0; S.iu=0; S.q=0; S.ans=[-1,-1,-1]; },
    acts:{begin:S=>{ S.tx=Math.min(4,S.tx+1); }, clear:S=>{ S.tx=0; }, ins:S=>{ const a=vers(S).at(-1); if(!a||a.mx) S.log+="i"; }, del:S=>{ const a=vers(S).at(-1); if(a&&!a.mx) S.log+="d"; }, upd:S=>{ const a=vers(S).at(-1); if(a&&!a.mx&&S.log.length<4) S.log+="u"; }, again:S=>{ S.log=S.step===3?"i":""; }, iupd:S=>{ S.iu=(S.iu+1)%4; },
      p0:S=>{ S.ans=S.ans.map((v,i)=>i===S.q?0:v); }, p1:S=>{ S.ans=S.ans.map((v,i)=>i===S.q?1:v); }, p2:S=>{ S.ans=S.ans.map((v,i)=>i===S.q?2:v); }},
    goals:[["버전에 붙은 두 칸",0],["넣고 지우고 고치기",3],["쌓이는 버전 세기",4],["커밋 전과 뒤",5],["InnoDB의 행",6]],
    steps:[
      {n:"두 칸",k:"개념",h:"버전마다 이름표가 두 개",
       b:`<p>택배 상자에 보낸 사람과 회수한 사람을 적듯, 버전에도 두 번호를 적어요.</p><p><b>xmin</b>은 만든 트랜잭션, <b>xmax</b>는 지우거나 바꾼 트랜잭션이에요. 0이면 아직 없어요.</p>`,
       r:`트랜잭션은 ‘모두 되거나 모두 안 되는’ 일 묶음이에요. sql 앱에서 배웠어요.`,
       hud:()=>[["xmin","만든 번호",1],["xmax","지운 번호",0]],
       scene:()=>{ const c=card("r0",0,0,{head:"행 버전",val:"김밥 5,000원",l1:"xmin 101",l2:"xmax 0",st:"vis",w:170,h:130,fs:20}), a=man_("t1",-230,0,"sun"); return {B:[a,c],W:[{...link(a,c),flow:go2(2)}],L:[under(a,"101번 일"),above(c,"아직 지운 쪽이 없어요")],V:[[220,0,0]]}; }},
      {n:"번호표",k:"직접 해보기",h:"트랜잭션은 번호표를 받아요",
       b:`<p>은행 번호표처럼 트랜잭션은 <b>점점 커지는 번호</b>를 받아요. 번호가 크면 나중에 받은 거예요.</p>`,
       c:S=>ctl(duo(act("begin",S.tx<4?"새 번호 받기":"네 개 받았어요")+act("clear","처음부터",1)))+`<p>${S.tx?`방금 <b>${100+S.tx}번</b>을 받았어요. 다음 번호는 ${101+S.tx}이에요.`:"눌러서 번호를 받아 보세요."}</p>`,
       r:`PostgreSQL은 보통 처음 고칠 때 번호를 줘요. 읽기만 하면 번호를 안 받을 수 있어요.`,
       hud:S=>[["받은 번호",S.tx+"개",0],["다음 번호",101+S.tx+"",1]],
       scene:S=>{ const h=part("hub","disp",-260,0,{m:"sun",icon:"hash"}), B=seq(S.tx,i=>man_("t"+i,-80+i*120,0,["acc","violet","green","sun"][i])); return {B:[h,...B],L:[above(h,"번호표 기계"),...B.map((b,i)=>above(b,`${101+i}번`,{tone:i===S.tx-1?"sun":"mute"}))],V:[[280,0,80]]}; }},
      {n:"넣고 지우기",k:"직접 해보기",h:"INSERT는 만들고 DELETE는 표시",
       b:`<p><b>INSERT</b>는 xmin에 내 번호를 적어 새 버전을 만들어요. <b>DELETE</b>는 지우지 않고 xmax에 번호만 적어요.</p>`,
       c:S=>{ const a=vers(S).at(-1); return ctl(duo(act("ins","INSERT")+act("del","DELETE",1)+act("again","처음",1)))+`<p>${!a?"먼저 INSERT를 눌러 보세요.":a.mx?`xmax에 <b>${a.mx}</b>이 적혔어요. 줄은 그대로 남아 있어요.`:`xmin <b>${a.mn}</b>인 버전이 생겼어요. 이제 DELETE를 눌러 보세요.`}</p>`; },
       hud:S=>[["테이블의 버전",vers(S).length+"개",1]],
       scene:run},
      {n:"고치기",k:"직접 해보기",h:"UPDATE는 지우기 + 만들기",
       b:`<p>PostgreSQL의 <b>UPDATE</b>는 옛 버전의 xmax에 내 번호를 적고, 같은 번호를 xmin으로 한 새 버전을 더해요.</p>`,
       c:S=>ctl(duo(act("upd",S.log.length<4?"UPDATE":"세 번 고쳤어요")+act("again","처음부터",1)))+`<p>${S.log.length>1?`옛 버전의 xmax와 새 버전의 xmin이 <b>${vers(S).at(-1).mn}</b>으로 똑같아요. 이게 이어진 자국이에요.`:"101번이 넣은 줄이에요. 값을 고쳐 보세요."}</p>`,
       r:`DELETE한 뒤에 INSERT한 것과 비슷해 보이지만, 옛 버전에서 새 버전을 찾는 연결도 남겨요.`,
       hud:S=>[["버전",vers(S).length+"개",1],["지금 값",price(vers(S).at(-1)?.val??0),0]],
       scene:run},
      {n:"쌓이기",k:"직접 해보기",h:"세 줄인데 버전은 몇 개?",legend:"고를 줄은 정해진 난수로 뽑았어요.",
       b:`<p>김밥, 라면, 우동 <b>세 줄</b>에 UPDATE를 여러 번 해요. 파란 칸은 지금 버전, 빨간 칸은 옛 버전이에요.</p>`,
       c:S=>{ const a=count(S.u); return ctl(range("UPDATE 횟수","u",S.u,0,12,1,S.u+"번","0번","12번"))+`<p>김밥 ${a.v[0]+1}개, 라면 ${a.v[1]+1}개, 우동 ${a.v[2]+1}개. 모두 <b>${3+S.u}개</b>지만 보이는 줄은 3개예요.</p>`; },
       r:`옛 버전은 치우기 전까지 자리를 차지해요. 자주 고치는 테이블일수록 빨리 쌓여요.`,
       hud:S=>[["보이는 줄","3개",0],["전체 버전",3+S.u+"개",1],["옛 버전",S.u+"개",0]],
       scene:S=>{ const p=page("heap",0,0,count(S.u).slots,{w:330,d:200,cols:5}); return {B:[p],L:[under(p,"페이지 안의 버전들")]}; }},
      {n:"커밋 전후",k:"직접 해보기",h:"끝났는지에 따라 달라져요",
       b:`<p>105번이 5,000원을 6,000원으로 고쳤어요. 칸은 이미 적혔어요. <b>커밋</b>(확정)인지 <b>롤백</b>(취소)인지가 남았어요.</p>`,
       c:S=>ctl(picks("105번의 상태","state",["진행 중","커밋","롤백"],S.state))+`<p>${["남에게는 아직 <b>5,000원</b>이 보여요. 105번 자신에게는 6,000원이 보여요.","이제 새로 읽는 사람에게 <b>6,000원</b>이 보여요.","<b>5,000원</b>이 그대로 살아요. 새 버전은 아무도 안 보는 찌꺼기가 돼요."][S.state]}</p>`,
       r:`롤백해도 두 칸의 숫자는 남아요. 번호별로 커밋 여부를 따로 적어 두고 그걸 보고 판단해요.`,
       hud:S=>[["남에게 보이는 값",S.state===1?"6,000원":"5,000원",1]],
       scene:S=>{ const s=S.state, a=vcard({mn:100,mx:105,val:0},0,-110,0,{head:"옛 버전",st:s===1?"off":"vis"}), b=vcard({mn:105,mx:0,val:1},1,100,0,{head:"새 버전",st:["new","vis","dead"][s]}), m=man_("t105",-290,0,"sun"); return {B:[m,a,b],W:[arrow(a,b)],L:[under(m,["105번 진행 중","105번 커밋","105번 롤백"][s],{tone:s===2?"bad":"sun"}),above(s===1?b:a,"남이 읽는 버전")],V:[[200,0,130]]}; }},
      {n:"InnoDB",k:"개념",h:"InnoDB의 행에 붙은 것",
       b:`<p>InnoDB 행에는 <b>마지막으로 고친 번호</b>와, 옛 모습이 든 undo를 가리키는 <b>화살표</b>가 있어요.</p>`,
       c:S=>ctl(act("iupd",S.iu<3?"UPDATE 해 보기":"처음부터"))+`<p>${S.iu?`행의 번호가 <b>${100+S.iu*2}</b>으로 바뀌고, 화살표는 방금 만든 undo를 가리켜요.`:"100번이 넣은 줄이에요."}</p>`,
       r:`내부 이름은 DB_TRX_ID, DB_ROLL_PTR이에요. DELETE는 먼저 ‘지움’ 표시만 해요.`,
       hud:S=>[["마지막으로 고친 번호",100+S.iu*2+"",1],["undo 기록",S.iu+"개",0]],
       scene:S=>{ const n=S.iu, c=card("cur",-220,-40,{head:"테이블의 줄",val:price(n),l1:"trx "+(100+n*2),l2:n?"undo →":"undo 없음",st:"new"}), u=seq(n,i=>{ const k=n-1-i; return card("u"+k,-60+i*150,80,{head:"undo",val:price(k),l1:"trx "+(100+k*2),st:"off"}); }); return {B:[c,...u],W:u.map((x,i)=>arrow(i?u[i-1]:c,x,{turn:"y"})),L:[above(c,"행",{tone:"sun"})],V:[[-280,-40,120],[300,80,120]]}; }},
      {n:"맞혀 보기",k:"직접 해보기",h:"번호를 맞혀 보세요",
       b:`<p>PostgreSQL 방식으로 생각해요. 세 문제를 차례로 풀어 보세요.</p>`,
       c:S=>{ const [t,o,ans,why]=ASKV[S.q], g=S.ans[S.q]; return ctl(picks("문제","q",ASKV.map((_,i)=>`${i+1}${S.ans[i]<0?"":S.ans[i]===ASKV[i][2]?" ✓":" ✗"}`),S.q)+GAP+`<div class="lb">${t}</div><div class="picks">${o.map((v,i)=>`<button type="button" data-act="p${i}" aria-pressed="${g===i}">${v}</button>`).join("")}</div>`)+`<p>${g<0?"보기를 골라 보세요.":g===ans?`<b>맞아요.</b> ${why}`:"<b>다시 생각해 봐요.</b> 누가 무엇을 했는지 보세요."}</p>`; },
       hud:S=>[["맞힌 문제",`${ASKV.filter((v,i)=>S.ans[i]===v[2]).length} / 3`,1]],
       scene:S=>{ const g=S.ans[S.q]===ASKV[S.q][2]; if(S.q===2){ const c=card("r0",0,0,{head:"버전",val:"우동",l1:"xmin 108",l2:g?"xmax 110":"xmax ?",st:g?"vis":"live"}); return {B:[c],L:[above(c,"T110이 DELETE")],V:[[-200,0,0],[200,0,120]]}; } const a=card("r0",-110,0,{head:"옛 버전",val:"김밥",l1:"xmin 101",l2:g&&S.q===0?"xmax 107":"xmax ?",st:"off"}), b=card("r1",110,0,{head:"새 버전",val:"새 값",l1:S.q===1&&g?"xmin 107":"xmin ?",l2:"xmax 0",st:"new"}); return {B:[a,b],W:[arrow(a,b)],L:[above(a,"T101이 INSERT",{tone:"mute"}),above(b,"T107이 UPDATE",{tone:"sun"})],V:[[-200,0,0],[200,0,120]]}; }}
    ]});

  /* ───────── 3. 누구 눈에 보일까 ───────── */
  const EV=[["b",101],["b",102],["c",101],["b",103],["b",104],["c",103],["c",102],["c",104]];
  const snap=t=>{ const st={}; EV.slice(0,t).forEach(([k,x])=>st[x]=k==="b"?1:2); const ids=Object.keys(st).map(Number), next=ids.length?Math.max(...ids)+1:101, active=ids.filter(x=>st[x]===1); return {st,next,active,low:active.length?Math.min(...active):next}; };
  const V5=[{row:"김밥",mn:101,mx:104,val:"4,000원"},{row:"김밥",mn:104,mx:106,val:"4,500원"},{row:"김밥",mn:106,mx:0,val:"5,000원"},{row:"라면",mn:101,mx:103,val:"3,500원"},{row:"라면",mn:103,mx:0,val:"4,000원"}];
  const SN={next:108,active:[103,106]}, POS=[[-200,-90],[0,-90],[200,-90],[-100,140],[100,140]], NO="①②③④⑤";
  const five=(o)=>V5.map((v,i)=>card("s"+i,...POS[i],{head:`${NO[i]} ${v.row}`,val:v.val,l1:"xmin "+v.mn,l2:"xmax "+v.mx,...o(v,i)}));
  const truth=V5.map(v=>sees(v,SN,0));
  const READER=[[103,"103번"],[106,"106번"],[0,"다른 사람"]];
  const snapL=lesson({id:"snapshot-visible",title:"누구 눈에 보일까",sub:"스냅샷 한 장으로 어느 버전이 보이는지 판정해요.",legend:NAMES,key:"snapshot 스냅샷 가시성 READ COMMITTED REPEATABLE READ",
    init:()=>({step:0,t:5,mk:0,dl:0,pick:0,tap:0,rd:0,lv:0,at:0,min:10,open:1}),
    enter:S=>{ S.pick=0; S.at=0; },
    changed:(S,k)=>{ if(k==="tap") S.pick^=1<<S.tap; },
    acts:{v0:S=>{ S.pick^=1; }, v1:S=>{ S.pick^=2; }, v2:S=>{ S.pick^=4; }, v3:S=>{ S.pick^=8; }, v4:S=>{ S.pick^=16; }},
    goals:[["스냅샷에 담기는 것",1],["보이는 조건",2],["버전 다섯 판정하기",3],["내가 고친 것",4],["찍는 때의 차이",5]],
    steps:[
      {n:"사진 한 장",k:"개념",h:"읽기 전에 사진을 찍어요",
       b:`<p>단체 사진에는 찍는 순간 있던 사람만 남아요. <b>스냅샷</b>은 ‘지금 안 끝난 트랜잭션 목록’과 ‘다음 번호’를 적어 둔 거예요.</p>`,
       r:`데이터를 통째로 복사하지 않아요. 번호 몇 개만 적어서 가벼워요.`,
       hud:()=>[["진행 중","102, 104",1],["다음 번호","105",0]],
       scene:()=>{ const B=[101,102,103,104].map((x,i)=>man_("t"+x,-180+i*130,-60,i%2?"sun":"off")), c=part("monitor","cam",0,130,{icon:"photo"}); return {B:[...B,c],L:[...B.map((b,i)=>above(b,`${101+i} ${i%2?"진행 중":"끝남"}`,{tone:i%2?"sun":"mute"})),under(c,"스냅샷")]}; }},
      {n:"사진 찍기",k:"직접 해보기",h:"언제 찍느냐에 따라 달라요",
       b:`<p>트랜잭션들이 시작하고 끝나요. 시각을 옮기며 그때 찍은 스냅샷을 살펴보세요.</p>`,
       c:S=>{ const s=snap(S.t), e=EV[S.t-1]; return ctl(range("시각","t",S.t,0,8,1,S.t+"번째 뒤","처음","끝"))+`<p>${e?`방금 ${e[1]}번이 ${e[0]==="b"?"시작":"커밋"}했어요.`:"아직 아무도 시작하지 않았어요."} 진행 중: <b>${s.active.join(", ")||"없음"}</b>. ${s.low}보다 작은 번호는 모두 끝났어요.</p>`; },
       r:`가장 작은 진행 중 번호와 다음 번호가 경계예요. 다음 번호부터는 ‘아직 안 온 일’로 봐요.`,
       hud:S=>{ const s=snap(S.t); return [["낮은 경계",s.low+"",0],["다음 번호",s.next+"",0],["진행 중",s.active.length+"개",1]]; },
       scene:S=>{ const s=snap(S.t), B=[101,102,103,104].map((x,i)=>man_("t"+x,-210+i*140,0,["off","sun","acc"][s.st[x]||0])); return {B,L:B.map((b,i)=>{ const k=s.st[101+i]||0; return above(b,`${101+i} ${["시작 전","진행 중","커밋"][k]}`,{tone:k===1?"sun":"mute"}); }),V:[[-250,0,0],[250,0,100]]}; }},
      {n:"보이는 조건",k:"직접 해보기",h:"만든 쪽 OK, 지운 쪽 아직",
       b:`<p>버전이 보이려면 <b>만든 쪽이 커밋</b>됐고, <b>지운 쪽은 없거나 아직 커밋 전</b>이어야 해요. 스냅샷 기준으로 따져요.</p>`,
       c:S=>{ const see=S.mk===0&&S.dl!==2; return ctl(picks("만든 쪽 (xmin)","mk",["커밋","진행 중","롤백"],S.mk)+GAP+picks("지운 쪽 (xmax)","dl",["없음","진행 중","커밋","롤백"],S.dl))+`<p>${S.mk?`<b>안 보여요.</b> ${S.mk===1?"만든 일이 아직 안 끝났어요.":"만든 일이 취소돼서 없던 버전이에요."}`:see?`<b>보여요.</b> ${["지운 사람이 없어요.","지우는 일이 아직 안 끝났어요.","","지우려던 일이 취소됐어요."][S.dl]}`:"<b>안 보여요.</b> 이미 지워지거나 바뀐 옛 버전이에요."}</p>`; },
       r:`스냅샷 뒤에 커밋한 일은 진행 중처럼 봐요.`,
       hud:S=>[["결과",S.mk===0&&S.dl!==2?"보여요":"안 보여요",1]],
       scene:S=>{ const see=S.mk===0&&S.dl!==2, a=man_("mk",-210,0,["acc","sun","off"][S.mk]), b=man_("dl",210,0,["off","sun","acc","off"][S.dl]), c=card("c",0,0,{head:see?"보여요":"안 보여요",val:"김밥",l1:"xmin 101",l2:S.dl?"xmax 102":"xmax 0",st:see?"vis":"off"}); return {B:[a,c,b],W:[link(a,c),link(c,b)],L:[under(a,"만든 쪽: "+["커밋","진행 중","롤백"][S.mk]),under(b,"지운 쪽: "+["없음","진행 중","커밋","롤백"][S.dl])]}; }},
      {n:"맞히기",k:"직접 해보기",h:"보이는 버전을 골라 보세요",
       b:`<p>진행 중은 <b>103, 106</b>, 다음 번호는 108이에요. 나머지 번호는 커밋했어요. 남이 읽으면 보이는 것을 눌러요.</p>`,
       c:S=>{ const got=truth.map((_,i)=>!!(S.pick>>i&1)), bad=got.filter((g,i)=>g!==truth[i]).length; return ctl(`<div class="picks">${V5.map((v,i)=>`<button type="button" data-act="v${i}" aria-pressed="${got[i]}">${NO[i]} ${v.row}</button>`).join("")}</div>`)+`<p>${!S.pick?"그림의 카드를 눌러도 돼요.":!bad?"<b>정답이에요!</b> 줄마다 버전 하나씩, ②와 ④가 보여요.":`아직 <b>${bad}개</b>가 달라요. xmin이 진행 중이면 안 보이고, xmax가 진행 중이면 아직 안 지운 거예요.`}</p>`; },
       hud:S=>[["고른 버전",truth.filter((_,i)=>S.pick>>i&1).length+"개",0],["틀린 곳",truth.filter((t,i)=>!!(S.pick>>i&1)!==t).length+"개",1]],
       scene:S=>({B:five((v,i)=>({hit:["tap",i],st:S.pick>>i&1?"vis":"live"})),L:[],V:[[-260,-90,110],[260,140,0]]})},
      {n:"내가 한 일",k:"직접 해보기",h:"내가 고친 건 내게 보여요",
       b:`<p>같은 버전 다섯이에요. 안 끝난 일이라도 <b>내가 한 것</b>은 내게 보여요. 읽는 사람을 바꿔 보세요.</p>`,
       c:S=>{ const me=READER[S.rd][0], v=V5.filter(x=>sees(x,SN,me)); return ctl(picks("누가 읽나요?","rd",READER.map(r=>r[1]),S.rd))+`<p>${v.map(x=>`${x.row} <b>${x.val}</b>`).join(", ")}이 보여요. ${["103번은 자기가 고친 라면 새 값을 봐요.","106번은 자기가 고친 김밥 새 값을 봐요.","남의 안 끝난 일은 안 보여요."][S.rd]}</p>`; },
       r:`같은 트랜잭션 안에서는 문장 순서도 따져요. 여기서는 앞 문장에서 고쳤다고 봤어요.`,
       hud:S=>[["읽는 사람",READER[S.rd][1],0],["보이는 버전",V5.filter(x=>sees(x,SN,READER[S.rd][0])).map(x=>NO[V5.indexOf(x)]).join(" "),1]],
       scene:S=>{ const me=READER[S.rd][0]; return {B:five(v=>({st:sees(v,SN,me)?"vis":"off"})),V:[[-260,-90,110],[260,140,0]]}; }},
      {n:"찍는 때",k:"직접 해보기",h:"문장마다 찍나, 처음만 찍나",
       b:`<p>내가 가격을 읽고, 남이 고쳐 커밋한 뒤, 내가 <b>다시 읽어요</b>. 차례를 옮겨 보세요.</p>`,
       c:S=>ctl(picks("격리 수준","lv",["READ COMMITTED","REPEATABLE READ"],S.lv)+range("차례","at",S.at,0,2,1,["① 첫 읽기","② 남이 커밋","③ 다시 읽기"][S.at],"처음","끝"))+`<p>${S.at===0?"첫 문장에서 <b>5,000원</b>을 읽었어요.":S.at===1?"남이 6,000원으로 고치고 커밋했어요.":S.lv?"처음 찍은 사진을 그대로 써서 또 <b>5,000원</b>이에요.":"새로 사진을 찍어서 이번에는 <b>6,000원</b>이에요."}</p>`,
       r:`REPEATABLE READ는 보통 첫 읽기 때 찍어요.`,
       hud:S=>[["스냅샷 찍은 횟수",(S.lv||S.at<2?1:2)+"번",0],["마지막으로 읽은 값",S.at===2&&!S.lv?"6,000원":"5,000원",1]],
       scene:S=>{ const me=man_("me",-270,0), o=man_("ot",270,0,"sun"), a=card("o",-80,0,{head:"옛 버전",val:price(0),st:S.at===2&&!S.lv?"off":"vis"}), B=[me,a,o]; if(S.at) B.push(card("n",90,0,{head:"새 버전",val:price(1),st:S.at===2&&!S.lv?"vis":"new"})); const to=S.at===2&&!S.lv?B[3]:a; return {B,L:[under(me,"나"),under(o,"다른 사람",{tone:S.at===1?"sun":"mute"}),above(to,S.at===1?"내가 아까 본 것":"내가 읽는 값")],W:S.at===1?[{...link(o,B[3]),flow:go2(1.4)}]:[],V:[[-290,0,130],[290,0,0]]}; }},
      {n:"오래 열면",k:"직접 해보기",h:"오래된 사진은 옛 버전을 붙들어요",
       b:`<p>1분에 <b>600번</b> 고치는 테이블이에요. 누가 사진을 찍어 두고 끝내지 않으면, 그 뒤의 옛 버전은 못 치워요.</p>`,
       c:S=>ctl(range("트랜잭션을 열어 둔 시간","min",S.min,0,60,5,S.min+"분","바로 끝냄","1시간")+picks("지금은","open",["끝냈어요","아직 열림"],S.open))+`<p>${S.open&&S.min?`못 치우는 옛 버전이 <b>${num(S.min*600)}개</b>쯤 쌓여요.`:"붙드는 사람이 없어서 옛 버전을 치울 수 있어요."}</p>`,
       r:`치우는 방법은 뒤의 두 레슨에서 봐요.`,
       hud:S=>[["못 치우는 버전",num(S.open?S.min*600:0)+"개",1]],
       scene:S=>{ const k=S.open?S.min/5:0, n=Math.ceil(k*30/12), p=page("heap",60,0,"D".repeat(n)+"L".repeat(4)+"F".repeat(Math.max(0,26-n)),{w:360,d:240,cols:6}), m=man_("me",-260,0,S.open?"bad":"off"); return {B:[m,p],L:[under(m,S.open?"열어 둔 사람":"끝낸 사람",{tone:S.open?"bad":"mute"}),under(p,"빨간 칸: 붙들린 옛 버전")]}; }}
    ]});

  /* ───────── 4. 고치면 생기는 일 ───────── */
  const COLS=["가격 (색인 없음)","이메일 (색인 있음)"], IX=["기본 키","이메일","이름"];
  const ix=(i,x,y,o={})=>part("drawers","ix"+i,x,y,{w:84,d:50,h:80,r:3,c:3,...o});
  const stack=n=>seq(n,i=>ix(i,60+(i%3)*110,-60+Math.floor(i/3)*120));
  const hotN=ff=>Math.min(6,20-Math.floor(20*ff/100+1e-9));
  const hot=lesson({id:"hot-update",title:"고치면 생기는 일",sub:"UPDATE 한 번이 색인까지 얼마나 건드리는지 세어 봐요.",legend:SIM,key:"HOT heap only tuple fillfactor 쓰기 증폭 색인",
    init:()=>({step:0,n:3,col:0,room:1,done:0,ff:90,icol:0,m:4,h:50}),
    enter:S=>{ S.done=0; S.col=0; S.room=1; },
    changed:(S,k)=>{ if(k==="col") S.done=0; },
    acts:{go:S=>{ S.done=1; }, back:S=>{ S.done=0; }},
    goals:[["색인이 늘리는 쓰기",0],["HOT의 두 조건",2],["색인 열을 고치면",3],["빈자리 남기기",4],["평균 쓰기 계산",6]],
    steps:[
      {n:"색인도?",k:"직접 해보기",h:"한 줄 고쳤는데 쓸 곳이 여럿",
       b:`<p>PostgreSQL 색인은 행 버전의 <b>자리</b>를 가리켜요. 새 버전이 다른 곳에 생기면 색인마다 새 길 표시를 적어야 해요.</p>`,
       c:S=>ctl(range("이 테이블의 색인 수","n",S.n,1,6,1,S.n+"개","1개","6개"))+`<p>새 행 버전 1번 + 색인 ${S.n}번 = <b>${S.n+1}번</b> 적어요. 아래에서 배울 HOT이 아닐 때예요.</p>`,
       r:`색인은 찾기를 빠르게 하지만 고칠 때는 짐이에요. 안 쓰는 색인은 지우는 게 좋아요.`,
       hud:S=>[["색인",S.n+"개",0],["적는 곳",S.n+1+"곳",1]],
       scene:S=>{ const p=page("heap",-190,30,"LLDNFF",{w:200,d:130,cols:3}), B=stack(S.n); return {B:[p,...B],L:[under(p,"테이블 페이지"),above(B[0],"색인",{tone:"sun"})],W:B.map(b=>({...link(p,b,{at:-30}),flow:go2(1.6,"sun",1)})),V:[[350,0,0],[0,170,0]]}; }},
      {n:"HOT이란",k:"개념",h:"색인은 그대로 두는 지름길",
       b:`<p>새 버전이 <b>같은 페이지</b>에 들어가면, 옛 버전에 ‘새것은 옆 칸’이라고만 적어요. 색인은 옛 자리를 그대로 가리켜요.</p><p>이게 <b>HOT</b> 갱신이에요.</p>`,
       r:`HOT은 Heap-Only Tuple의 줄임말이에요. 테이블(힙)만 고친다는 뜻이에요.`,
       hud:()=>[["색인에 새로 적는 것","0개",1]],
       scene:()=>{ const i=part("drawers","ix0",-250,0,{w:100,d:60,h:90}), a=card("o",-20,0,{head:"옛 버전",val:price(0),st:"off"}), b=card("n",180,0,{head:"새 버전",val:price(1),st:"new"}), pad=part("pad","pg",80,0,{w:360,d:110,h:6}); return {B:[i,pad,{...a,z:6},{...b,z:6}],W:[arrow(i,a),arrow(a,b)],L:[under(i,"색인"),under(pad,"같은 페이지",{dy:85})]}; }},
      {n:"HOT 판정",k:"직접 해보기",h:"조건 두 개가 모두 맞아야 해요",
       b:`<p>HOT은 <b>색인 열이 안 바뀌고</b>, <b>같은 페이지에 자리</b>가 있을 때 돼요. 두 조건을 바꿔 보세요.</p>`,
       c:S=>{ const ok=!S.col&&S.room; return ctl(picks("고치는 열","col",COLS,S.col)+GAP+picks("페이지 빈자리","room",["없어요","있어요"],S.room))+`<p>${ok?"<b>HOT이에요.</b> 색인은 손대지 않아요.":S.col?"<b>HOT이 아니에요.</b> 색인 열이 바뀌었어요.":"<b>HOT이 아니에요.</b> 새 버전이 다른 페이지로 가요."}</p>`; },
       r:`일부 색인은 예외예요. 버전마다 달라요.`,
       hud:S=>[["HOT",!S.col&&S.room?"돼요":"안 돼요",1]],
       scene:S=>{ const near=!!S.room, ok=!S.col&&near, a=page("p1",-60,0,near?"LLDLNF":"LLDLLL",{w:190,d:130,cols:3}), b=page("p2",200,0,near?"LFFFFF":"LNFFFF",{w:190,d:130,cols:3}), i=ix(0,-280,0,{m:ok?"card":"sun"}); return {B:[i,a,b],L:[under(i,ok?"색인 그대로":"색인에 새 줄",{tone:ok?"mute":"sun"}),under(a,"원래 페이지"),under(b,"다른 페이지")],W:[{...link(i,a),flow:ok?null:go2(1.4)}]}; }},
      {n:"모든 색인",k:"직접 해보기",h:"HOT이 아니면 색인 전부에",
       b:`<p>색인이 세 개예요. 열 하나를 고르고 UPDATE를 눌러, 어느 색인에 새 줄이 생기는지 보세요. 자리는 넉넉해요.</p>`,
       c:S=>ctl(picks("고치는 열","col",COLS,S.col)+GAP+duo(act("go","UPDATE")+act("back","되돌리기",1)))+`<p>${!S.done?"아직 안 고쳤어요.":S.col?"이메일만 바꿨는데 <b>세 색인 모두</b>에 새 줄이 생겼어요. 새 버전의 자리를 알려야 해서예요.":"색인에는 아무것도 안 적었어요. HOT이에요."}</p>`,
       r:`PostgreSQL은 보통 값이 그대로인 색인에도 새 버전의 자리를 적어요.`,
       hud:S=>[["새 색인 줄",(S.done&&S.col?3:0)+"개",1],["새 행 버전",S.done+"개",0]],
       scene:S=>{ const p=page("heap",-200,30,S.done?"LLDNFF":"LLLFFF",{w:200,d:130,cols:3}), B=[0,1,2].map(i=>ix(i,110,-170+i*170,{m:S.done&&S.col?"sun":"card"})); return {B:[p,...B],L:[under(p,"테이블 페이지"),...B.map((b,i)=>above(b,IX[i]+(S.done&&S.col?" +1":""),{tone:S.done&&S.col?"sun":"mute"}))],W:B.map(b=>({...link(p,b,{at:-30}),flow:S.done&&S.col?go2(1.4):null}))}; }},
      {n:"빈자리",k:"직접 해보기",h:"미리 비워 두면 HOT이 늘어요",legend:"20칸 페이지에서, 중간에 치우지 않는다고 본 모형이에요.",
       b:`<p>페이지를 처음에 얼마나 채울까요? 그 뒤 같은 페이지의 줄을 <b>6번</b> 고쳐요. 1장의 fillfactor예요.</p>`,
       c:S=>{ const h=hotN(S.ff); return ctl(range("처음 채우는 정도","ff",S.ff,70,100,10,S.ff+"%","넉넉히 비움","꽉 채움"))+`<p>빈칸 ${20-Math.floor(20*S.ff/100+1e-9)}개. HOT은 <b>${h}번</b>, 다른 페이지로 간 건 ${6-h}번이에요.</p>`; },
       r:`PostgreSQL은 페이지를 읽다가도 죽은 버전을 치워 자리를 다시 만들 수 있어요.`,
       hud:S=>[["HOT 갱신",hotN(S.ff)+" / 6",1],["처음 행 수",Math.floor(20*S.ff/100+1e-9)+"줄",0]],
       scene:S=>{ const rows=Math.floor(20*S.ff/100+1e-9), h=hotN(S.ff), a=("D".repeat(h)+"L".repeat(rows-h)+"N".repeat(h)+"F".repeat(20)).slice(0,20), p=page("p1",-90,0,a,{w:300,d:240,cols:5}), q=page("p2",220,0,"N".repeat(6-h)+"F".repeat(h),{w:150,d:150,cols:2}); return {B:[p,q],L:[under(p,"원래 페이지"),under(q,`밀려난 버전 ${6-h}개`,{tone:h<6?"bad":"mute"})]}; }},
      {n:"InnoDB는",k:"직접 해보기",h:"바뀐 색인만 고쳐요",
       b:`<p>InnoDB 보조 색인은 자리가 아니라 <b>기본 키 값</b>을 가리켜요. 그래서 그 색인의 열이 바뀔 때만 고치면 돼요.</p>`,
       c:S=>ctl(picks("고치는 열","icol",COLS,S.icol))+`<p>행과 undo를 적고, ${S.icol?"<b>이메일 색인</b>에는 옛 줄에 지움 표시, 새 줄 넣기를 해요. 이름 색인은 그대로예요.":"<b>보조 색인은 손대지 않아요.</b>"}</p>`,
       r:`대신 보조 색인으로 찾으면 기본 키로 한 번 더 찾아요. 1장 ‘보조 인덱스로 찾기’예요.`,
       hud:S=>[["고치는 곳",(S.icol?4:2)+"번",1],["바뀌는 보조 색인",(S.icol?1:0)+"개",0]],
       scene:S=>{ const t=page("tb",-180,30,"LNLL",{w:170,d:110,cols:2}), u=part("doc","ud",-180,170,{w:54,d:22,h:58}), B=[1,2].map(i=>ix(i,120,-90+(i-1)*180,{m:S.icol&&i===1?"sun":"card"})); return {B:[t,u,...B],L:[above(t,"테이블(기본 키 순)",{dy:-42}),under(u,"undo"),above(B[0],"이메일 색인",{tone:S.icol?"sun":"mute"}),above(B[1],"이름 색인",{tone:"mute"})],W:[{...link(t,B[0],{at:-20}),flow:S.icol?go2(1.4,"sun",2):null},link(t,B[1],{at:-20})]}; }},
      {n:"쓰기 증폭",k:"직접 해보기",h:"HOT 비율이 쓰기를 바꿔요",
       b:`<p>한 번 고칠 때 실제로 적는 횟수가 불어나는 것을 <b>쓰기 증폭</b>이라고 해요. PostgreSQL에서 세어 봐요.</p>`,
       c:S=>{ const w=1+(1-S.h/100)*S.m; return ctl(range("색인 수","m",S.m,1,8,1,S.m+"개","1개","8개")+range("HOT 비율","h",S.h,0,100,10,S.h+"%","전혀","모두"))+`<p>한 번에 평균 <b>${num1(w)}번</b>. 1,000번 고치면 ${num(w*1000)}번 적어요.</p>`; },
       r:`로그에 적는 양과 페이지 통째 쓰기는 빼고 센 값이에요.`,
       hud:S=>[["평균 쓰기",num1(1+(1-S.h/100)*S.m)+"번",1]],
       scene:S=>{ const B=chart([0,25,50,75,100].map(h=>1+(1-h/100)*S.m),{sp:110,w:66,d:66,unit:22,id:"wa",tone:i=>Math.abs(i*25-S.h)<13?"sun":"acc"}); return {B,L:B.map((b,i)=>under(b,"HOT "+i*25+"%")),V:[[0,0,200]]}; }}
    ]});

  /* ───────── 5. VACUUM과 부풀림 ───────── */
  const DX=[102,105,109];
  const STAGE=[["DLDLDFFFFF","죽은 버전 3개가 자리를 차지해요."],["DLDLDFFFFF","페이지를 훑어 죽은 버전의 자리 번호를 모았어요."],["DLDLDFFFFF","색인에서 그 자리를 가리키는 줄을 먼저 지웠어요."],["FLFLFFFFFF","자리를 비우고 ‘빈 공간 지도’에 적었어요."],["FLFLFFFFFF","남은 버전이 모두에게 보이는 페이지라고 <b>가시성 지도</b>에 표시했어요."]];
  // 살아 있는 1만 줄, 한 시간에 2,000번 고쳐요. every 시간마다 청소. hold 시각부터 오래 열린 트랜잭션이 있어요
  const bloat=memo((every,hold)=>{ let free=0, dead=0, held=0, size=10000; const out=[]; for(let h=1;h<=24;h++){ const use=Math.min(free,2000); free-=use; size+=2000-use; if(hold>=0&&h>hold) held+=2000; else dead+=2000; if(h%every===0){ free+=dead; dead=0; } out.push({dead:dead+held,size}); } return out; });
  const PER=100, pages=v=>Math.ceil(v/PER);
  const bchart=(a,key,pick)=>chart(a.map(o=>o[key]),{sp:24,w:19,d:60,unit:170/58000,id:"bl",lag:8,tone:i=>pick(i)});
  const ROWS=[1e4,1e5,1e6,1e7,1e8], SF=[.2,.05,.01], trig=S=>50+SF[S.sf]*ROWS[S.rw];
  const dur=m=>m>=1440?num1(m/1440)+"일":m>=60?num1(m/60)+"시간":m>=1?num1(m)+"분":num(m*60)+"초";
  const TPS=[10,100,1000,10000], days=S=>2**31/TPS[S.tps]/86400;
  const fsm=S=>{ let a="LLLLLLLLLLLLLLLLLLLL"; if(S.stage>=1) a="LDLDLDLDLDLDLDLDLDLD"; if(S.stage>=2) a="LFLFLFLFLFLFLFLFLFLF"; if(S.stage>=3) a="LNLNLNLNLNLNLNLNLNLN"; return a; };
  const vacL=lesson({id:"vacuum-bloat",title:"VACUUM과 부풀림",sub:"죽은 버전을 언제 치우고, 치워도 왜 파일은 큰지 봐요.",legend:SIM,key:"VACUUM autovacuum bloat 부풀림 freeze wraparound 가시성 지도",
    init:()=>({step:0,hz:104,v:0,every:6,stage:0,hold:1,rw:2,sf:0,tps:2}),
    enter:S=>{ S.v=0; S.stage=0; },
    acts:{clean:S=>{ S.v=Math.min(4,S.v+1); }, redo:S=>{ S.v=0; }, next:S=>{ S.stage=(S.stage+1)%4; }},
    goals:[["치워도 되는 때",0],["VACUUM이 하는 일",1],["쌓이는 죽은 줄",2],["오래 열린 트랜잭션",4],["자동 청소의 문턱",5]],
    steps:[
      {n:"치워도 돼?",k:"직접 해보기",h:"아무도 안 볼 때만 치워요",legend:NAMES,
       b:`<p>옛 버전은 <b>가장 오래된 스냅샷</b>도 볼 일이 없어야 치워요. 바꾼 번호가 그 경계보다 작으면 돼요. 셋 다 커밋했어요.</p>`,
       c:S=>{ const n=DX.filter(x=>x<S.hz).length; return ctl(range("가장 오래된 진행 중 번호","hz",S.hz,101,111,1,S.hz+"번","아주 옛날","최근"))+`<p>${n?`<b>${n}개</b>를 치울 수 있어요. ${n<3?"나머지는 아직 볼 수 있는 사람이 있어요.":"붙드는 사람이 없어요."}`:"하나도 못 치워요. 오래된 사람이 볼 수 있어요."}</p>`; },
       r:`이런 ‘죽은 버전’을 PostgreSQL에서는 dead tuple이라고 불러요.`,
       hud:S=>[["치울 수 있는 버전",DX.filter(x=>x<S.hz).length+"개",1],["경계 번호",S.hz+"",0]],
       scene:S=>{ const B=DX.map((x,i)=>card("d"+i,-90+i*170,0,{head:x<S.hz?"치워도 돼요":"남겨 둬요",val:price(i),l1:"xmin "+(i?DX[i-1]:100),l2:"xmax "+x,st:x<S.hz?"dead":"live"})), m=man_("old",-290,0,"sun"); return {B:[m,...B],L:[under(m,`${S.hz}번`,{tone:"sun"})],V:[[320,0,120]]}; }},
      {n:"청소 순서",k:"직접 해보기",h:"VACUUM이 하는 일",
       b:`<p><b>VACUUM</b>은 죽은 버전을 찾아 치우는 청소예요. 버튼을 눌러 한 단계씩 따라가요.</p>`,
       c:S=>ctl(duo(act("clean",S.v<4?"다음 일":"끝났어요")+act("redo","처음부터",1)))+`<p>${STAGE[S.v][1]}</p>`,
       r:`가시성 지도 덕에 다음 청소는 깨끗한 페이지를 건너뛰고, 색인만 읽고 답하기도 돼요.`,
       hud:S=>[["단계",S.v+" / 4",0],["죽은 버전",(S.v<3?3:0)+"개",1]],
       scene:S=>{ const p=page("heap",0,30,STAGE[S.v][0],{w:300,d:160}), v=vac(-260,0), i=part("drawers","ix",250,-60,{w:96,d:56,h:90,m:S.v===2?"sun":"card"}), mp=part("doc","map",250,120,{w:56,d:24,h:64,m:S.v===4?"sun":"white"}); return {B:[v,p,i,mp],L:[under(v,"VACUUM"),under(p,"테이블 페이지"),above(i,"색인",{tone:S.v===2?"sun":"mute"}),under(mp,"가시성 지도",{tone:S.v===4?"sun":"mute"})],W:[{...link(v,p),flow:S.v&&S.v<4?go2(1.4,"sun",2):null}]}; }},
      {n:"부풀림",k:"직접 해보기",h:"뜸하게 치우면 테이블이 커져요",legend:"1만 줄, 한 시간 2,000번 고침, 페이지당 100줄로 계산했어요.",
       b:`<p>치우기 전에 온 새 버전은 새 자리를 써요. 막대는 하루 동안의 <b>테이블 크기</b>예요.</p>`,
       c:S=>{ const a=bloat(S.every,-1), z=a.at(-1).size; return ctl(range("청소 간격","every",S.every,1,24,1,S.every+"시간마다","자주","하루 한 번"))+`<p>살아 있는 줄은 그대로인데 테이블은 <b>${num(pages(z))}쪽</b>이에요. 처음의 ${num1(z/10000)}배예요.</p>`; },
       r:`이렇게 빈틈이 많아 커진 상태를 <b style="display:inline">부풀림(bloat)</b>이라고 해요.`,
       hud:S=>{ const a=bloat(S.every,-1); return [["처음 크기","100쪽",0],["하루 뒤 크기",num(pages(a.at(-1).size))+"쪽",1]]; },
       scene:S=>{ const a=bloat(S.every,-1), B=bchart(a,"size",i=>(i+1)%S.every===0?"sun":"acc"); return {B,L:[above(B[23],`${num(pages(a[23].size))}쪽`,{tone:"sun"})],V:[[B[0].x,0,190],[B[23].x,0,190]]}; }},
      {n:"파일 크기",k:"직접 해보기",h:"치워도 파일은 대개 그대로",
       b:`<p>VACUUM은 빈자리를 <b>다시 쓸 수 있게</b> 표시해요. 파일을 잘라 주지는 않는 게 보통이에요.</p>`,
       c:S=>ctl(act("next",["절반 DELETE","VACUUM","새 줄 INSERT","처음부터"][S.stage]))+`<p>${["20칸이 모두 찼어요.","10줄을 지웠어요. 죽은 버전이 아직 자리를 차지해요.","빈자리가 됐어요. 그래도 페이지 수는 그대로예요.","새 줄이 빈자리에 들어갔어요. 파일이 안 커졌어요."][S.stage]}</p>`,
       r:`파일을 줄이는 VACUUM FULL은 테이블을 통째로 다시 써서, 그동안 읽기와 쓰기를 막아요.`,
       hud:S=>[["파일","2쪽",0],["빈자리",(S.stage===2?10:0)+"칸",1]],
       scene:S=>{ const a=fsm(S), p=page("p1",-150,0,a.slice(0,10),{w:250,d:120}), q=page("p2",150,0,a.slice(10),{w:250,d:120}); return {B:[p,q],L:[under(p,"1쪽"),under(q,"2쪽")]}; }},
      {n:"붙들기",k:"직접 해보기",h:"오래 열린 한 사람이 막아요",legend:"2시간째에 연 트랜잭션이 계속 열려 있다고 본 계산이에요.",
       b:`<p>한 시간마다 청소해요. 누가 오래 열어 두면, 청소는 돌아도 <b>못 치우는 버전</b>이 쌓여요. 막대는 죽은 버전 수예요.</p>`,
       c:S=>{ const a=bloat(1,S.hold?2:-1); return ctl(picks("오래 열린 트랜잭션","hold",["없어요","있어요"],S.hold))+`<p>${S.hold?`청소를 24번 돌렸는데도 <b>${big(a[23].dead)}개</b>가 남았어요. 테이블은 ${num(pages(a[23].size))}쪽이에요.`:`청소할 때마다 모두 치워져요. 테이블은 ${num(pages(a[23].size))}쪽에서 멈춰요.`}</p>`; },
       r:`오래 ‘트랜잭션 중’인 연결이 있는지 살피는 게 첫 점검이에요.`,
       hud:S=>{ const a=bloat(1,S.hold?2:-1); return [["남은 죽은 버전",num(a[23].dead)+"개",1],["테이블",num(pages(a[23].size))+"쪽",0]]; },
       scene:S=>{ const a=bloat(1,S.hold?2:-1), B=bchart(a,"dead",i=>S.hold&&i>=2?"bad":"acc"), m=man_("me",-230,120,S.hold?"bad":"off"); return {B:[...B.map(b=>({...b,y:b.y-30})),m],L:[under(m,S.hold?"열어 둔 사람":"없음",{tone:S.hold?"bad":"mute"}),above({...B[23],y:B[23].y-30},`${big(a[23].dead)}개`,{tone:S.hold?"bad":"mute"})],V:[[B[0].x,-30,160],[B[23].x,-30,160]]}; }},
      {n:"자동 청소",k:"직접 해보기",h:"얼마나 쌓이면 스스로 돌까?",
       b:`<p><b>autovacuum</b>은 죽은 줄이 문턱을 넘으면 청소해요. 문턱은 보통 <b>50 + 줄 수 × 비율</b>이에요.</p>`,
       c:S=>ctl(range("테이블의 줄 수","rw",S.rw,0,4,1,big(ROWS[S.rw])+"줄","1만","1억")+picks("비율","sf",SF.map(v=>v*100+"%"),S.sf))+`<p>죽은 줄이 <b>${big(trig(S))}개</b>를 넘으면 돌아요. 1분에 1,000번 고치면 ${dur(trig(S)/1000)} 걸려요.</p>`,
       r:`기본은 보통 20%예요. 버전마다 달라요.`,
       hud:S=>[["문턱",big(trig(S))+"개",1]],
       scene:S=>{ const B=chart(ROWS.map(r=>Math.log10(50+SF[S.sf]*r)),{sp:110,w:70,d:70,unit:24,id:"th",tone:i=>i===S.rw?"sun":"acc"}), v=vac(300,90,{st:S.rw>2&&!S.sf?"busy":"ok"}); return {B:[...B,v],L:[above(B[S.rw],`문턱 ${big(trig(S))}개`,{tone:"sun"}),...B.map((b,i)=>under(b,big(ROWS[i])+"줄"))],V:[[0,0,200]]}; }},
      {n:"번호 얼리기",k:"직접 해보기",h:"번호는 돌고 돌아요",legend:"번호 절반(약 21억)을 다 쓰는 데 걸리는 시간이에요.",
       b:`<p>PostgreSQL 번호는 32비트라 한 바퀴 돌아요. 그래서 VACUUM은 아주 오래된 버전에 ‘<b>모두에게 보임</b>’ 표시를 해요. 이를 <b>freeze</b>라고 해요.</p>`,
       c:S=>ctl(range("1초에 쓰는 번호","tps",S.tps,0,3,1,num(TPS[S.tps])+"개","10개","1만 개"))+`<p>약 <b>${num(days(S))}일</b>이면 21억 개를 써요. 그 전에 얼려야 옛 줄이 ‘미래의 일’로 보이지 않아요.</p>`,
       r:`그래서 자동 청소는 보통 훨씬 일찍 강제로 돌아요. 끄지 않는 게 좋아요.`,
       hud:S=>[["21억 개를 쓰는 시간",num(days(S))+"일",1]],
       scene:S=>{ const c=part("clock","ck",-180,0,{w:150,d:150,h:170,t:Math.min(.98,[.02,.08,.35,.95][S.tps]),st:S.tps===3?"bad":"ok"}), a=card("f",90,0,{head:"얼린 버전",val:"김밥",l1:"xmin 101",l2:"얼림 표시",st:"vis"}), v=vac(260,30); return {B:[c,a,v],L:[under(c,"번호가 도는 시계"),under(v,"VACUUM")],W:[link(a,v)]}; }}
    ]});

  /* ───────── 6. undo 로그와 purge ───────── */
  const CH=[{t:109,val:8000},{t:105,val:7000},{t:102,val:6000},{t:100,val:5000}], WHEN=[["방금 시작",110,0],["107번 때 시작",107,1],["104번 때 시작",104,2],["101번 때 시작",101,3]];
  const won=v=>num(v)+"원";
  const chain=(n,o=()=>({}))=>CH.slice(0,n).map((c,i)=>card("c"+c.t,-240+i*160,0,{head:i?"undo":"테이블의 줄",val:won(c.val),l1:"trx "+c.t,st:i?"off":"new",...o(i)}));
  const PU=[[5000,102],[6000,105],[7000,109]];
  const PAIR2=[["테이블 페이지의 죽은 버전을 치워요",0,"PostgreSQL은 옛 버전이 테이블에 있어요."],["볼 사람 없는 undo 기록을 치워요",1,"InnoDB의 옛 모습은 undo에 있어요."],["지움 표시한 행을 실제로 없애요",1,"DELETE 때는 표시만 해 둔 행이에요."],["가시성 지도를 표시해요",0,"PostgreSQL이 가진 지도예요."]];
  const und=memo((rate,min)=>rate*60*min);
  const undo=lesson({id:"undo-purge",title:"undo 로그와 purge",sub:"InnoDB가 옛 모습을 만들고, 다 쓴 기록을 치우는 방법이에요.",legend:NAMES,key:"undo purge read view history list length 롤백",
    init:()=>({step:0,rd:2,hop:0,tx:0,old:1,pg_:0,rate:200,min:10,len:3,q:0,ans:[-1,-1,-1,-1]}),
    enter:S=>{ S.hop=0; S.tx=0; S.pg_=0; S.q=0; S.ans=[-1,-1,-1,-1]; },
    changed:(S,k)=>{ if(k==="rd") S.hop=0; if(k==="old") S.pg_=0; },
    acts:{hop:S=>{ S.hop=Math.min(WHEN[S.rd][2],S.hop+1); }, again:S=>{ S.hop=0; S.tx=0; }, chg:S=>{ if(S.tx<2) S.tx++; }, roll:S=>{ if(S.tx===2) S.tx=3; else if(S.tx===1||S.tx===3) S.tx=4; }, purge:S=>{ S.pg_=1; }, undoPurge:S=>{ S.pg_=0; }, ...answer},
    goals:[["undo 사슬",0],["거슬러 읽기",1],["롤백",2],["purge가 치우는 것",3],["긴 트랜잭션의 비용",4]],
    steps:[
      {n:"사슬",k:"개념",h:"옛 모습이 뒤로 이어져요",
       b:`<p>수첩에 고친 내역을 적어 두면 옛 글을 되살릴 수 있어요. InnoDB는 고칠 때마다 <b>undo 기록</b>을 남기고, 행에서 뒤로 이어 둬요.</p>`,
       r:`5,000원부터 세 번 고친 줄이에요. 새 기록일수록 행 가까이에 이어져요.`,
       hud:()=>[["테이블의 줄","1개",0],["undo 기록","3개",1]],
       scene:()=>{ const B=chain(4); return {B,W:B.slice(1).map((b,i)=>arrow(B[i],b)),L:[above(B[0],"최신",{tone:"sun"}),above(B[3],"가장 옛것",{tone:"mute"})]}; }},
      {n:"거슬러 읽기",k:"직접 해보기",h:"내 시점까지 뒤로 가요",
       b:`<p>읽는 쪽은 최신 줄부터 봐요. 내 <b>read view</b>(스냅샷)에 안 보이는 번호면 한 칸 뒤로 가요.</p>`,
       c:S=>{ const need=WHEN[S.rd][2], at=CH[S.hop]; return ctl(picks("언제 읽기 시작했나요?","rd",WHEN.map((w,i)=>["방금","107때","104때","101때"][i]),S.rd)+GAP+duo(act("hop",S.hop<need?"한 칸 뒤로":"다 왔어요")+act("again","처음부터",1)))+`<p>${S.hop<need?`${at.t}번은 내 뒤의 일이에요. 더 뒤로 가요.`:`<b>${won(at.val)}</b>이 내가 볼 값이에요. ${S.hop}칸 거슬러 왔어요.`}</p>`; },
       r:`번호 순서대로 커밋했다고 정한 예시예요.`,
       hud:S=>[["거슬러 간 칸",S.hop+"칸",1],["지금 보는 값",won(CH[S.hop].val),0]],
       scene:S=>{ const ok=S.hop===WHEN[S.rd][2], B=chain(4,i=>({st:i===S.hop?(ok?"vis":"new"):i<S.hop?"dead":"off"})), m=man_("me",-240+S.hop*160,140,ok?"acc":"sun"); return {B:[...B,m],W:B.slice(1).map((b,i)=>({...arrow(B[i],b),tone:i<S.hop?"sun":"mute"})),L:[under(m,"나 "+WHEN[S.rd][0])],V:[[-300,0,120],[300,140,0]]}; }},
      {n:"롤백",k:"직접 해보기",h:"취소도 undo로 해요",
       b:`<p>111번이 두 줄을 고쳐요. 마음을 바꿔 <b>롤백</b>하면, undo를 <b>나중 것부터</b> 꺼내 되돌려 써요.</p>`,
       c:S=>ctl(duo(act("chg",["김밥 고치기","라면 고치기","두 줄 고침"][Math.min(2,S.tx)])+act("roll","롤백",1)+act("again","처음",1)))+`<p>${["아직 아무것도 안 고쳤어요.","김밥을 6,000원으로 고치고 옛 값을 undo에 적었어요.","라면도 5,000원으로 고쳤어요. undo가 두 개예요.","마지막에 고친 라면부터 되돌렸어요.","고친 줄이 모두 처음 값으로 돌아왔어요."][S.tx]}</p>`,
       r:`고친 양이 아주 많은 트랜잭션은 롤백도 오래 걸릴 수 있어요.`,
       hud:S=>[["undo 기록",[0,1,2,1,0][S.tx]+"개",1]],
       scene:S=>{ const k=S.tx===1||S.tx===2||S.tx===3?"6,000원":"5,000원", r=S.tx===2?"5,000원":"4,000원", a=card("a",-200,-90,{head:"김밥",val:k,st:k==="6,000원"?"new":"live"}), b=card("b",40,-90,{head:"라면",val:r,st:r==="5,000원"?"new":"live"}), B=[a,b], W=[]; if(S.tx>=1&&S.tx<=3){ const u=card("ua",-200,110,{head:"undo 1",val:"5,000원",st:"off"}); B.push(u); W.push(arrow(u,a)); } if(S.tx===2){ const u=card("ub",40,110,{head:"undo 2",val:"4,000원",st:"off"}); B.push(u); W.push(arrow(u,b)); } return {B,W,L:[above(a,"테이블",{tone:"mute"})],V:[[-260,110,0],[110,-90,120],[40,170,0]]}; }},
      {n:"purge",k:"직접 해보기",h:"볼 사람 없는 기록을 치워요",
       b:`<p><b>purge</b>는 커밋이 끝나고 어떤 read view도 안 볼 undo를 치워요. 104번 때 시작한 읽기를 켜고 꺼 보세요.</p>`,
       c:S=>ctl(picks("104번 때 시작한 읽기","old",["끝났어요","아직 열림"],S.old)+GAP+duo(act("purge","purge 돌리기")+act("undoPurge","되돌리기",1)))+`<p>${!S.pg_?"아직 기록 세 개가 있어요.":S.old?"<b>5,000원 기록만</b> 치웠어요. 6,000원과 7,000원은 열린 읽기 때문에 남겨 둬요.":"<b>세 개 모두</b> 치웠어요. 볼 사람이 없어요."}</p>`,
       r:`번호 순서만으로 판단한 단순한 그림이에요.`,
       hud:S=>[["남은 undo",(S.pg_?(S.old?2:0):3)+"개",1]],
       scene:S=>{ const keep=PU.filter(([,by])=>!S.pg_||(S.old&&by>104)), c=card("c109",-240,0,{head:"테이블의 줄",val:"8,000원",l1:"trx 109",st:"new"}), B=[...keep].reverse().map(([v,by],i)=>card("pu"+v,-70+i*150,0,{head:"undo",val:won(v),l1:by+"번이 덮음",st:S.old&&by>104?"vis":"dead"})), v=vac(100,170), m=man_("me",-200,150,S.old?"sun":"off"); return {B:[c,...B,v,m],W:B.map((b,i)=>arrow(i?B[i-1]:c,b)),L:[under(v,"purge"),under(m,S.old?"열린 읽기":"끝난 읽기",{tone:S.old?"sun":"mute"})],V:[[-300,0,120],[300,0,120]]}; }},
      {n:"쌓이는 길이",k:"직접 해보기",h:"긴 트랜잭션이 undo를 늘려요",legend:"undo 기록 하나를 100바이트로 정한 예시 계산이에요.",
       b:`<p>read view 하나가 오래 열려 있으면, 그 뒤에 덮어쓴 옛 모습을 <b>하나도 못 치워요</b>.</p>`,
       c:S=>ctl(range("1초에 고치는 횟수","rate",S.rate,50,1000,50,num(S.rate)+"번","한가","바쁨")+range("열어 둔 시간","min",S.min,0,60,10,S.min+"분","0분","1시간"))+`<p>쌓이는 기록 <b>${big(und(S.rate,S.min))}개</b>, 약 ${und(S.rate,S.min)?bytes(und(S.rate,S.min)*100):"0B"}예요.</p>`,
       r:`MySQL은 아직 안 치운 양을 history list length라는 값으로 보여 줘요.`,
       hud:S=>[["밀린 undo 기록",big(und(S.rate,S.min))+"개",1]],
       scene:S=>{ const n=und(S.rate,S.min), B=chart(seq(7,i=>und(S.rate,i*10)),{sp:80,w:52,d:60,unit:170/3.6e6,id:"un",tone:i=>i*10<=S.min?(i*10>=30?"bad":"sun"):"off"}), m=man_("me",-250,110,S.min?"bad":"off"); return {B:[...B,m],L:[under(m,"열린 read view",{tone:S.min?"bad":"mute"}),under(B[6],"1시간"),above(B[S.min/10],`${big(n)}개`,{tone:"sun"})],V:[[-240,0,200],[240,0,200]]}; }},
      {n:"읽는 비용",k:"직접 해보기",h:"사슬이 길면 읽기가 느려져요",legend:"행 하나를 볼 때 버전 하나를 1번 읽는다고 셌어요.",
       b:`<p>옛 시점으로 읽는 사람은 줄마다 사슬을 거슬러요. <b>1,000줄</b>을 훑을 때 몇 번 읽을까요?</p>`,
       c:S=>ctl(range("줄마다 거슬러 갈 칸","len",S.len,0,20,1,S.len+"칸","0칸","20칸"))+`<p>1,000 × (1 + ${S.len}) = <b>${num(1000*(1+S.len))}번</b>. ${S.len?`바로 읽을 때의 ${1+S.len}배예요.`:"거슬러 갈 일이 없어요."}</p>`,
       r:`그래서 오래 걸리는 조회는 뒤로 갈수록 느려질 수 있고, 다른 사람이 만든 기록도 못 치우게 해요.`,
       hud:S=>[["읽는 버전",num(1000*(1+S.len))+"번",1]],
       scene:S=>{ const n=Math.min(5,S.len), B=seq(n+1,i=>card("h"+i,-275+i*110,0,{w:90,head:i?"undo":"행",val:i?"-"+i:"최신",st:i===n?"vis":i?"off":"new"})); return {B,W:B.slice(1).map((b,i)=>arrow(B[i],b,{gap:2})),L:[above(B[n],S.len>5?`…${S.len}칸 뒤`:S.len?`${S.len}칸 뒤`:"바로 여기",{tone:"sun"})],V:[[-330,0,120],[330,0,120]]}; }},
      {n:"나란히",k:"직접 해보기",h:"VACUUM일까, purge일까",
       b:`<p>두 청소는 하는 일이 닮았지만 치우는 곳이 달라요. 문장마다 맞는 쪽을 골라요.</p>`,
       c:S=>match(PAIR2,["VACUUM","purge"],S),
       r:`둘 다 오래 열린 트랜잭션이 있으면 밀려요. 트랜잭션은 짧게 끝내요.`,
       hud:S=>[["맞힌 문장",`${PAIR2.filter((v,i)=>S.ans[i]===v[1]).length} / 4`,1]],
       scene:S=>{ const k=PAIR2[S.q][1], a=page("hp",-170,0,"LDLDDLFF",{cols:4,w:200,d:110}), b=page("ub",170,0,"DDDFF",{cols:5,w:200,d:80}), v=part("dbengine3Vac","vac",S.ans[S.q]<0?0:k?170:-170,150); return {B:[a,b,v],L:[above(a,"PostgreSQL 테이블",{dy:-42}),above(b,"InnoDB undo",{dy:-42}),under(v,S.ans[S.q]===k?["VACUUM","purge"][k]:"청소")]}; }}
    ]});

  return [two,ver,snapL,hot,vacL,undo];
})();
