"use strict";
/* ═════════ 3장 데이터 담기 ═════════ */
// 세워 둔 표: rows(첫 줄은 제목, flat이면 제목 없음), cols 칸 너비 비율, hi 노란 줄, sk 훑기만 한 줄, bad 틀린 줄
ART.sheet=(w,d,h,o)=>{ const R=o.rows, H=h/R.length, W=o.cols||R[0].map(()=>1), T=W.reduce((a,b)=>a+b,0), F=o.fs||16; let s=cube(0,0,0,w,d,h,MAT[o.m||"white"]);
  R.forEach((r,i)=>{ const z=h-(i+1)*H, top=!i&&!o.flat; let x=0; s+=onF(0,z,w,H,d,top?(o.head||"#35445f"):o.bad?.includes(i)?"var(--bad-l)":o.hi?.includes(i)?"var(--sun)":o.sk?.includes(i)?"#b9d0f2":i%2?"#fff":"#eef3f8",'class="k"');
    r.forEach((t,j)=>{ const cw=w*W[j]/T; if(t) s+=word(String(t),"F",x+cw/2,d,z+H/2,Math.min(F,H*.66,F*(cw-8)/textW(String(t),F)),top?"#fff":"#17253d"); x+=cw; if(!i&&j<r.length-1&&!o.flat) s+=line([[x,d,0],[x,d,h]],"rgba(35,50,80,.3)",1); }); }); return s; };
// 칸이 이어진 판: cells 글자, ms 칸마다 재질
ART.strip=(w,d,h,o)=>{ const n=o.cells.length, cw=w/n, F=o.fs||18; return o.cells.map((t,i)=>{ const k=o.ms?.[i]||o.m||"white"; return cube(i*cw,0,0,cw,d,h,MAT[k])+(t===""?"":word(String(t),"F",(i+.5)*cw,d,h/2,Math.min(F,h*.7,F*(cw-6)/textW(String(t),F)),/acc|violet|navy|bad|green|teal/.test(k)?"#fff":"#17253d")); }).join(""); };
SIZE.sheet=[220,14,120]; SIZE.strip=[200,40,34];

const SQLNOSQL=(()=>{
  const ALL=[["101","새봄","떡볶이"],["102","새봄","라면"],["103","가온","김밥"],["104","새봄","우동"]], MINE=[0,1,3];
  const WHO=[["7","새봄","1111"],["8","가온","2222"]], ORD=[["101","7","떡볶이"],["102","8","김밥"],["103","7","라면"]];
  const one=n=>1000*n*140, two=n=>1000*100+1000*n*44;
  const JOBS=["주문 펼치기","메뉴별 합계","이름 바꾸기"], HOW=[["표 세 개를 이어 붙여야 해요. 줄이 몇 개뿐이라 빠르지만 손이 더 가요.","주문 메뉴 표 <b>하나만</b> 훑으면 돼요. 표가 잘하는 일이에요.","메뉴 표에서 <b>한 줄만</b> 고치면 모든 주문에 새 이름이 보여요."],["문서 <b>하나만</b> 꺼내면 끝이에요. 화면에 필요한 게 다 들어 있어요.","메뉴 하나를 세려고 주문 문서를 <b>통째로 모두</b> 열어야 해요.","그 메뉴가 적힌 <b>문서마다</b> 찾아가 고쳐야 해요."]], GOOD=[[0,1,1],[1,0,0]];
  const KEYS=["cart:7","login:9","name:8"], VAL=["떡볶이 2개","새봄","가온"], slot=k=>hash(k)%16;
  const ROOM=[["분식방",["9:01","9:04","9:05","9:20","9:31"]],["등산방",["7:10","7:12","8:40","8:41","9:02"]],["독서방",["6:30","6:55","7:20","8:00","9:15"]]];
  const PPL=[["나",-310,10],["",-170,-120],["",-160,20],["",-170,150],["",10,-160],["",10,-20],["",0,130],["",170,-90],["",170,50],["",320,-20]], EDGE=[[0,1],[0,2],[0,3],[1,4],[1,5],[2,5],[3,6],[4,7],[5,8],[6,8],[7,9],[8,9]];
  const dist=(()=>{ const d=PPL.map(()=>99), q=[0]; d[0]=0; while(q.length){ const a=q.shift(); for(const [x,y] of EDGE) for(const [u,v] of [[x,y],[y,x]]) if(u===a&&d[v]===99){ d[v]=d[a]+1; q.push(v); } } return d; })();
  const STORE=["관계형","문서형","키-값","넓은 열","그래프형"];
  const NEED=[["은행 잔액",0,"돈은 틀리면 안 되고, 두 계좌를 함께 고쳐야 해요. <b>관계형</b>이 이런 약속을 가장 잘 지켜요."],["상품 소개",1,"옷은 치수, 책은 쪽수처럼 상품마다 칸이 달라요. <b>문서형</b>이 편해요."],["로그인 기억",2,"열쇠 하나로 값 하나를 아주 자주 찾아요. <b>키-값</b>이면 충분해요."],["채팅 기록",3,"끝없이 쌓이고 방마다 시간순으로 읽어요. <b>넓은 열</b>에 잘 맞아요."],["아는 사람 추천",4,"친구의 친구를 몇 다리씩 건너요. <b>그래프형</b>이 잘하는 일이에요."]];
  const who=(o={})=>part("sheet","who",-190,-70,{w:220,h:114,rows:[["손님 번호","이름","전화"],...WHO],cols:[1.3,1,1],...o}), ord=(o={})=>part("sheet","ord",130,-70,{w:240,h:150,rows:[["주문","손님 번호","메뉴"],...ORD],cols:[1,1.4,1.2],...o});
  return {id:"sqlnosql",title:"표와 문서",sub:"무엇을 자주 묻는지 알면, 어디에 담을지가 보여요.",legend:EX,key:"관계형 SQL NoSQL 정규화 조인 외래 키 문서형 MongoDB 키-값 와이드 컬럼 그래프 데이터베이스",
    init:()=>({step:0,fix:0,n:10,ord:0,how:0,job:0,key:0,by:0,room:0,last:2,hop:1,need:0,gs:-1}), enter:S=>{ S.fix=0; S.gs=-1; },
    changed:(S,k)=>{ if(k==="need") S.gs=-1; }, acts:{fix:S=>{ S.fix=(S.fix+1)%4; }},
    goals:[["같은 걸 두 번 적을 때의 문제",0],["나누고 다시 잇기",2],["문서로 통째로 담기",3],["키-값, 넓은 열, 그래프",6],["요구에 맞춰 고르기",7]],
    hud:S=>[
      ()=>[["고친 줄",S.fix+" / 3",0],["새봄의 전화번호",S.fix%3?"두 가지":"한 가지",1]],
      ()=>[["한 표에 몰면",bytes(one(S.n)),0],["나누면",bytes(two(S.n)),1]],
      ()=>[["들고 간 번호",ORD[S.ord][1],0],["찾은 이름",WHO[ORD[S.ord][1]-7][1],1]],
      ()=>[["하는 일",JOBS[S.job],0],["이 방법은",GOOD[S.how][S.job]?"잘 맞아요":"손이 많이 가요",1]],
      ()=>[["열어 본 칸",S.by?"16칸":"1칸",1]],
      ()=>[["물어본 서버","1 / 3대",0],["읽은 글",S.last+"개",1]],
      ()=>[["건너간 다리",S.hop+"번",0],["만난 사람",dist.filter(d=>d>0&&d<=S.hop).length+"명",1]],
      ()=>[["담을 것",NEED[S.need][0],0],["고른 곳",S.gs<0?"–":STORE[S.gs],1]]][S.step](),
    steps:[
      {n:"한 표에 몰면",k:"직접 해보기",h:"같은 번호를 세 번 적었어요",
       b:`<p>분식집 주문을 표 하나에 모두 적었어요. 새봄 님이 세 번 주문해서 전화번호도 <b>세 번</b> 적혔어요. 번호가 7777로 바뀌었대요. 고쳐 볼까요?</p>`,
       c:S=>ctl(act("fix",S.fix===3?"처음부터":"한 줄 고치기"))+`<p>${["아직은 모두 1111이에요.","한 줄만 바뀌었어요. 새봄 님의 번호가 <b>두 가지</b>가 됐어요. 어느 쪽이 맞을까요?","아직 한 줄이 남았어요. 여기서 잊어버리면 표가 거짓말을 해요.","세 줄을 다 고쳤어요. 주문이 천 번이면 천 줄을 고쳐야 해요."][S.fix]}</p>`,
       r:`같은 사실을 여러 곳에 적으면 언젠가 서로 어긋나요. 그래서 되도록 한 곳에만 적어요.`,
       scene:S=>{ const t=part("sheet","all",30,0,{w:380,h:200,rows:[["주문","손님","전화","메뉴"],...ALL.map((r,i)=>[r[0],r[1],r[1]==="가온"?"2222":MINE.indexOf(i)<S.fix?"7777":"1111",r[2]])],cols:[1,1,1.2,1.3],hi:MINE.slice(0,S.fix).map(i=>i+1),bad:S.fix%3?MINE.slice(S.fix).map(i=>i+1):[]}), p=part("person","p",-240,0,{h:66,m:"sun"}); return {B:[p,t],L:[under(p,"새봄"),above(t,S.fix%3?"번호가 두 가지예요":"주문 표",{tone:S.fix%3?"bad":""})],W:[link(p,t)]}; }},
      {n:"나누기",k:"직접 해보기",h:"손님은 손님끼리, 주문은 주문끼리",
       b:`<p>손님 표를 따로 만들고, 주문에는 <b>손님 번호</b>만 적어요. 이제 전화번호는 한 곳에만 있어요. 이렇게 나누는 일을 <b>정규화</b>라고 해요.</p>`,
       c:S=>ctl(range("한 손님의 주문 수","n",S.n,1,50,1,S.n+"번","1번","50번"))+`<p>손님 1,000명이면 한 표에 ${bytes(one(S.n))}, 나누면 <b>${bytes(two(S.n))}</b>예요. ${S.n===1?"주문이 하나씩뿐이면 나눠도 자리는 줄지 않아요.":"번호는 짧아서 되풀이해도 부담이 적어요."}</p>`,
       r:`자리보다 더 큰 이득은 고칠 곳이 하나라는 점이에요.`,legend:"손님 정보 100바이트, 주문 내용 40바이트, 번호 4바이트로 계산했어요.",
       scene:S=>{ const a=who({y:-107}), b=ord({}), k=130/one(50), x=part("bar","b1",-40,130,{w:80,d:66,h:4+one(S.n)*k,m:"bad",grow:1}), y=part("bar","b2",110,130,{w:80,d:66,h:4+two(S.n)*k,m:"acc",grow:1}); return {B:[a,b,x,y],L:[above(a,"손님 표"),above(b,"주문 표"),under(x,"한 표에 몰기"),under(y,"나누기")],W:[link(a,b)],V:[[-40,130,134]]}; }},
      {n:"다시 잇기",k:"직접 해보기",h:"번호를 따라가 두 줄을 붙여요",
       b:`<p>화면에는 이름과 메뉴가 함께 필요해요. 주문에 적힌 번호로 손님 표를 찾아 <b>줄을 이어 붙여요</b>. 이게 <b>조인</b>(join)이에요.</p>`,
       c:S=>ctl(picks("주문을 골라 보세요","ord",ORD.map(o=>o[0]+"번"),S.ord))+`<p>${ORD[S.ord][0]}번 주문에는 손님 번호 <b>${ORD[S.ord][1]}번</b>이 적혀 있어요. 손님 표에서 그 번호를 찾으면 ‘${WHO[ORD[S.ord][1]-7][1]}’이에요.</p>`,
       r:`다른 표를 가리키는 번호를 외래 키라고 해요. 없는 손님 번호를 적으려 하면 데이터베이스가 막아 주도록 정할 수 있어요.`,
       scene:S=>{ const o=ORD[S.ord], a=who({hi:[o[1]-6]}), b=ord({hi:[S.ord+1]}), c=part("sheet","res",-20,150,{w:250,h:74,rows:[["주문","이름","메뉴"],[o[0],WHO[o[1]-7][1],o[2]]],head:"#3b8152",hi:[1]}); return {B:[a,b,c],L:[above(a,"손님 표"),above(b,"주문 표"),under(c,"이어 붙인 줄",{tone:"ok"})],W:[{...link(a,c,{turn:"y"}),arrow:1},{...link(b,c,{turn:"y"}),arrow:1},{...link(b,a),tone:"sun",arrow:1}]}; }},
      {n:"문서로 담기",k:"직접 해보기",h:"필요한 걸 봉투 하나에 다 넣어요",
       b:`<p><b>문서형</b>은 주문 하나를 통째로 문서 하나에 담아요. 문서마다 칸이 달라도 돼요.</p>`,
       c:S=>ctl(picks("담는 방법","how",["표로 나누기","문서 하나로"],S.how)+GAP+picks("할 일","job",JOBS,S.job))+`<p>${HOW[S.how][S.job]}</p>`,
       r:`지난 주문서처럼 그때 값이 남아야 하면 일부러 복사해 둬요.`,
       scene:S=>{ const ok=GOOD[S.how][S.job], B=S.how?[-1,0,1].map(i=>part("sheet","d"+i,60+i*10,i*128,{w:190,h:92,flat:1,rows:[[`주문 ${102+i}`],["손님: "+["새봄","가온","새봄"][i+1]],["메뉴: "+["떡볶이, 라면","김밥","우동, 떡볶이"][i+1]]],hi:S.job===0?(i===0?[0,1,2]:[]):S.job===1?[0,1,2]:i?[2]:[],m:"card"})):[part("sheet","who",30,-120,{w:200,h:76,rows:[["손님","이름"],["8","가온"]],hi:S.job===0?[1]:[]}),part("sheet","ord",60,10,{w:200,h:76,rows:[["주문","손님"],["102","8"]],hi:S.job===0?[1]:[]}),part("sheet","men",90,140,{w:200,h:100,rows:[["주문","메뉴"],["101","떡볶이"],["102","김밥"]],hi:S.job===0?[2]:S.job===1?[1,2]:[1]})], p=part("laptop","me",-250,10,{w:100,d:74,h:78,ui:"web"}); return {B:[p,...B],L:[under(p,JOBS[S.job]),{id:"say",x:B[0].x+B[0].w/2,y:B[0].y,z:B[0].h,dy:-28,text:ok?"잘 맞아요":"손이 많이 가요",tone:ok?"ok":"bad"}],W:B.map(b=>({...link(b,p,{at:-110}),flow:(b.hi||[]).length?go2(1.8,ok?"green":"bad",1):null}))}; }},
      {n:"키와 값",k:"직접 해보기",h:"열쇠를 대면 서랍이 하나 열려요",
       b:`<p><b>키-값</b> 저장소는 사물함이에요. 열쇠(키)를 계산하면 몇 번째 칸인지 바로 나와요.</p>`,
       c:S=>ctl(picks("찾는 방법","by",["열쇠로","내용으로"],S.by)+GAP+picks("열쇠","key",KEYS,S.key))+`<p>${S.by?`‘${VAL[S.key]}’의 열쇠를 모르면 어느 칸인지 알 수 없어요. <b>16칸을 다</b> 열어 봐야 해요.`:`${KEYS[S.key]}를 계산하니 <b>${slot(KEYS[S.key])+1}번 칸</b>이에요. 칸이 많아져도 한 번에 가요.`}</p>`,
       r:`레디스가 널리 알려져 있어요. 장바구니나 캐시처럼 열쇠를 이미 아는 일에 써요.`,
       scene:S=>{ const d=part("drawers","dr",130,0,{w:190,d:74,h:180,open:S.by?-1:slot(KEYS[S.key]),m:S.by?"sun":"card"}), k=part("safe","ky",-240,0,{icon:S.by?"search":"key",m:S.by?"steel":"sun",h:72}), h=part("hub","hs",-70,0,{icon:S.by?"x":"hash",w:86,d:78,st:S.by?"off":"ok",m:S.by?"off":"acc"}); return {B:[k,h,d],L:[under(k,S.by?"내용만 알아요":KEYS[S.key]),above(h,"자리 계산"),under(d,S.by?"모두 열어 봐요":"값: "+VAL[S.key],{tone:S.by?"bad":"ok"})],W:[link(k,h),{...link(h,d),tone:S.by?"cut":"road",flow:S.by?null:go2(1.4,"sun",1)}],V:[[130,100,0]]}; }},
      {n:"넓은 열",k:"직접 해보기",h:"같은 방의 글을 시간순으로 이어 둬요",
       b:`<p><b>넓은 열</b> 저장소는 방마다 서버를 정하고, 글을 <b>시간순으로 나란히</b> 붙여 둬요.</p>`,
       c:S=>ctl(picks("어느 방?","room",ROOM.map(r=>r[0]),S.room)+GAP+range("최근 글","last",S.last,1,5,1,S.last+"개","1개","5개"))+`<p>서버 한 대에서 이어진 ${S.last}칸만 읽어요. “한 사람이 쓴 글”은 방마다 흩어져 있어서 그 질문용 표를 더 만들어요.</p>`,
       r:`카산드라가 이런 저장소예요. 물어볼 것을 먼저 정하고 거기에 맞춰 표를 짜요.`,
       scene:S=>{ const B=[], L=[]; ROOM.forEach(([n,t],i)=>{ const on=i===S.room, s=part("server","s"+i,-230,(i-1)*140,{h:78,w:70,d:60,m:on?"acc":"navy",n:3}); B.push(s,part("strip","t"+i,60,(i-1)*140,{w:330,d:50,h:36,cells:t,ms:t.map((_,j)=>on&&j>=5-S.last?"sun":"white")})); L.push(above(s,n,{tone:on?"sun":"mute"})); }); return {B,L:[...L,{id:"new",x:200,y:(S.room-1)*140,z:36,dy:-34,text:"최근",tone:"sun"}],W:ROOM.map((_,i)=>({...link(B[i*2+1],B[i*2]),flow:i===S.room?go2(1.2,"sun",1):null}))}; }},
      {n:"관계 따라가기",k:"직접 해보기",h:"친구의 친구를 따라가요",
       b:`<p><b>그래프형</b>은 사람과 사람 사이의 선까지 그대로 담아요. 선을 따라 한 다리씩 건너가면 돼요.</p>`,
       c:S=>ctl(range("몇 다리까지?","hop",S.hop,1,4,1,S.hop+"다리","1다리","4다리"))+`<p>${["친구 3명을 만나요. 표로도 쉽게 찾아요.","친구의 친구까지 만나요. 표라면 친구 표를 한 번 더 이어 붙여야 해요.","건널 때마다 표에서는 조인이 하나씩 늘어요.","아홉 명을 다 만났어요. 표로는 조인이 여러 번 겹쳐 점점 무거워져요."][S.hop-1]}</p>`,
       r:`친구가 100명씩이면 세 다리 만에 최대 100만 명이에요. 어떤 저장소든 너무 멀리까지 가지 않게 막아 둬요.`,
       scene:S=>{ const B=PPL.map(([t,x,y],i)=>part("person","p"+i,x,y,{h:62,w:40,d:40,m:dist[i]>S.hop?"off":["sun","acc","violet","green","bad"][dist[i]]})); return {B,L:[under(B[0],"나"),...[1,4,7,9].filter(i=>dist[i]<=S.hop).map(i=>above(B[i],dist[i]+"다리",{tone:"mute"}))],W:EDGE.map(([a,b])=>{ const on=Math.max(dist[a],dist[b])<=S.hop; return {p:[[PPL[a][1],PPL[a][2],1],[PPL[b][1],PPL[b][2],1]],tone:on?"acc":"mute"}; })}; }},
      {n:"골라 보기",k:"직접 해보기",h:"담을 것을 보고 저장소를 골라요",
       b:`<p>정답은 하나가 아니에요. 무엇을 자주 묻고, 틀리면 얼마나 곤란한지를 봐요. 잘 모르겠으면 <b>관계형부터</b> 시작해요.</p>`,
       c:S=>ctl(picks("담을 것","need",NEED.map(n=>n[0]),S.need)+GAP+picks("어디에 담을까요?","gs",STORE,S.gs))+`<p>${S.gs<0?"먼저 스스로 골라 보세요. 그림을 눌러도 돼요.":S.gs===NEED[S.need][1]?NEED[S.need][2]:`‘${STORE[S.gs]}’${S.gs===3?"로":"으로"}도 할 수는 있어요. 더 잘 맞는 곳이 있으니 다시 골라 보세요.`}</p>`,
       scene:S=>{ const x=i=>-290+i*145, good=S.gs===NEED[S.need][1], on=i=>S.gs===i, h=i=>({hit:["gs",i]}), B=[part("sheet","g0",x(0),0,{w:104,h:96,rows:[["번호","값"],["1","가"],["2","나"]],hi:on(0)?[1,2]:[],...h(0)}),part("doc","g1",x(1),0,{w:70,d:26,h:92,m:on(1)?"sun":"white",...h(1)}),part("drawers","g2",x(2),0,{w:92,d:54,h:92,m:on(2)?"sun":"card",...h(2)}),part("strip","g3",x(3),0,{w:112,d:40,h:34,cells:["1","2","3"],m:on(3)?"sun":"white",...h(3)}),...[[-26,-24],[30,-6],[-10,34]].map(([a,b],j)=>part("person","g4"+j,x(4)+a,b,{h:50,w:30,d:30,m:on(4)?"sun":["acc","violet","green"][j],...h(4)}))];
         return {B,L:STORE.map((t,i)=>({id:"n"+i,x:x(i),y:0,z:i%2?100:0,dy:i%2?-28:72,text:t,tone:on(i)?(good?"ok":"bad"):"mute"})),W:[[x(4)-26,-24,1],[x(4)+30,-6,1],[x(4)-10,34,1]].map((p,j,a)=>({p:[p,a[(j+1)%3]],tone:"acc"}))}; }}
    ]};
})();

const INDEXING=(()=>{
  const RD=.1, scan=n=>n*1e-4, lev=(n,f)=>Math.ceil(Math.log(n)/Math.log(f)-1e-9), seek=n=>(lev(n,200)+1)*RD;
  const CARD=[4,9,13,18,22,27,31,36,41,48,53,57,64,72,85], AIM=[9,2,12,5];
  // 진짜 B-트리: 한 칸에 열쇠 3개까지, 넘치면 가운데 것을 위로 올리며 둘로 쪼개요
  const KEYS=[50,20,70,30,60,10,80,40,90,25], CAP=3;
  const grow=memo(n=>{ let id=0, root={id:id++,k:[],c:[]}, split=0, last=0; const put=(t,v)=>{ if(t.c.length){ let i=t.k.findIndex(x=>v<x); if(i<0) i=t.k.length; const s=put(t.c[i],v); if(s){ t.k.splice(i,0,s.up); t.c.splice(i+1,0,s.r); } } else { t.k.push(v); t.k.sort((a,b)=>a-b); } if(t.k.length<=CAP) return null; const m=2, r={id:id++,k:t.k.splice(m+1),c:t.c.splice(m+1)}, up=t.k.pop(); split++; return {up,r}; };
    for(let i=0;i<n;i++){ const b=split, s=put(root,KEYS[i]); if(s) root={id:id++,k:[s.up],c:[root,s.r]}; last=split>b; } return {root,split:last}; });
  const PEOPLE=[["서울",21],["서울",28],["서울",34],["서울",45],["부산",19],["부산",24],["부산",27],["부산",52],["대전",23],["대전",31],["대전",36],["대전",40]];
  const isCity=p=>p[0]==="부산", is20=p=>p[1]>=20&&p[1]<30, ASK=[["부산 사람",isCity],["부산의 20대",p=>isCity(p)&&is20(p)],["모든 20대",is20]];
  const plan=memo((o,q)=>{ const r=[...PEOPLE].sort((a,b)=>o?a[1]-b[1]||a[0].localeCompare(b[0]):a[0].localeCompare(b[0])||a[1]-b[1]), read=o?(q===0?()=>true:is20):(q===2?()=>true:ASK[q][1]); return {r,read:r.map(read),hit:r.map(ASK[q][1])}; });
  const WHY=[["도시별로 모여 있어서 부산 칸만 읽어요.","부산 안에서 나이순이라 20대만 <b>딱 집어</b> 읽어요. 가장 좋은 짝이에요.","나이는 도시마다 흩어져 있어요. 첫 열을 모르면 거의 도움이 안 돼요."],["나이순이라 부산 사람이 여기저기 흩어져 있어요. 다 읽어야 해요.","20대 칸을 모두 읽고 그중 부산을 골라내요. 조금 헛걸음이에요.","20대가 한데 모여 있어서 그 칸만 읽어요."]];
  const FOUND=[1,10,100,1000], cover=(n,all)=>Math.ceil(n/200)+(all?n:0);
  const SKIP=[["이름이 ‘새봄’",1,"이름순으로 줄 서 있으니 바로 찾아가요. 이럴 때 색인이 빛나요."],["이름이 ‘봄’으로 끝남",0,"첫 글자를 모르면 어디를 펼칠지 알 수 없어요. 사전에서 끝 글자로 찾는 것과 같아요."],["나이 + 1 = 30",0,"색인에는 계산 전의 나이가 적혀 있어요. <b>‘나이 = 29’</b>로 바꿔 물으면 쓸 수 있어요."],["전체의 절반",0,"500만 번 왔다 갔다 하면 약 500초예요. 차라리 처음부터 훑는 1초가 나아요."]];
  const tree=n=>{ const g=grow(n), B=[], W=[], nodes=[]; const walk=(t,lv)=>{ const me={t,lv,ch:t.c.map(c=>walk(c,lv+1))}; nodes.push(me); return me; }; const r=walk(g.root,0), leaf=nodes.filter(x=>!x.ch.length), deep=Math.max(...nodes.map(x=>x.lv)); leaf.forEach((x,i)=>x.x=(i-(leaf.length-1)/2)*156); const mid=x=>x.x??=x.ch.reduce((a,c)=>a+mid(c),0)/x.ch.length; mid(r);
    const put=x=>{ const b=part("strip","nd"+x.t.id,x.x,deep?(x.lv?100:-90):0,{w:x.t.k.length*46,h:40,cells:x.t.k.map(String),ms:x.t.k.map(k=>k===KEYS[n-1]?"sun":x.lv||!deep?"white":"acc")}); B.push(b); for(const c of x.ch){ const k=put(c); W.push(link(b,k,{turn:"m",at:undefined})); } return b; }; const top=put(r); return {B,W:W.map((_,i)=>{ const c=B.filter(b=>b!==top)[i]; return {p:[[top.x+top.w/2,top.y+top.d/2,1],[c.x+c.w/2,c.y+c.d/2,1]],tone:"road"}; }),top,deep,split:g.split}; };
  const reset=S=>{ S.lo=0; S.hi=14; S.n=1; S.no=0; };
  const mid=S=>(S.lo+S.hi)>>1, goal=S=>AIM[S.t%4], got=S=>mid(S)===goal(S), half=(S,right)=>{ if(got(S)) return; if((goal(S)>mid(S))===right){ if(right) S.lo=mid(S)+1; else S.hi=mid(S)-1; S.n++; S.no=0; } else S.no=1; };
  return {id:"index",title:"색인",sub:"책 뒤의 찾아보기처럼, 어디 있는지를 따로 적어 둬요.",legend:SIM,key:"index 인덱스 이분 탐색 B-tree B+트리 복합 인덱스 커버링 인덱스 EXPLAIN",
    init:()=>({step:0,e:6,t:0,lo:0,hi:14,n:1,no:0,k:0,te:6,f:2,ix:1,o:0,q:0,fd:2,all:0,sk:0}), enter:S=>{ reset(S); S.k=4; },
    acts:{left:S=>half(S,false), right:S=>half(S,true), again:S=>{ S.t++; reset(S); }, put:S=>{ S.k=S.k>=KEYS.length?1:S.k+1; }},
    goals:[["색인이 빠른 까닭",0],["절반씩 줄여 찾기",1],["B-트리가 자라는 모습",2],["색인이 쓰기에 주는 짐",4],["열 순서와 덮는 색인",5],["색인이 소용없을 때",7]],
    hud:S=>[
      ()=>[["처음부터 훑기",ms(scan(10**S.e)),0],["색인으로",ms(seek(10**S.e)),1]],
      ()=>[["펼친 카드",S.n+"장",0],["남은 후보",(got(S)?1:S.hi-S.lo+1)+"장",1]],
      ()=>[["넣은 열쇠",S.k+"개",0],["층수",tree(S.k).deep+1+"층",1]],
      ()=>[["줄 수",big(10**S.te),0],["층수",lev(10**S.te,[2,10,100,500][S.f])+"층",1]],
      ()=>[["고칠 곳",S.ix+1+"곳",0],["1초에 넣는 줄",num(1000/((S.ix+1)*RD))+"줄",1]],
      ()=>{ const p=plan(S.o,S.q); return [["읽은 줄",p.read.filter(Boolean).length+" / 12",1],["찾은 줄",p.hit.filter(Boolean).length+"줄",0]]; },
      ()=>[["디스크 읽기",num(cover(FOUND[S.fd],S.all))+"번",0],["걸린 시간",ms(cover(FOUND[S.fd],S.all)*RD),1]],
      ()=>[["색인",SKIP[S.sk][1]?"써요":"안 써요",1],["걸린 시간",SKIP[S.sk][1]?"0.5ms":"1초",0]]][S.step](),
    steps:[
      {n:"훑기와 찾기",k:"직접 해보기",h:"책을 다 넘길까, 찾아보기를 볼까",
       b:`<p>표에서 한 사람을 찾으려면 원래 처음부터 다 읽어야 해요. <b>색인</b>은 책 뒤의 찾아보기예요. 이름순 목록과 쪽 번호를 따로 적어 둬요.</p>`,
       c:S=>ctl(range("표의 줄 수","e",S.e,3,9,1,big(10**S.e)+"줄","1천","10억"))+`<p>훑으면 ${ms(scan(10**S.e))}, 색인은 ${ms(seek(10**S.e))}예요. ${S.e<4?"작은 표는 그냥 훑는 게 <b>더 빨라요.</b>":S.e<6?"아직은 둘 다 눈 깜짝할 사이예요.":`색인이 약 <b>${big(scan(10**S.e)/seek(10**S.e))}배</b> 빨라요.`}</p>`,
       r:`줄이 천 배로 늘어도 색인으로 찾는 시간은 거의 그대로예요.`,legend:"한 줄 100바이트, 1초에 1GB 읽기, 한 번 찾아가기 0.1ms로 계산했어요.",
       scene:S=>{ const n=S.e-1, d=seq(n,i=>part("sheet","pg"+i,-190,-170+i*24,{w:150,h:120,d:8,flat:1,rows:[["새봄"],["가온"],["다온"],["…"]],delay:i*30})), x=part("drawers","ix",-150,170,{open:6}), f=v=>4+30*Math.log10(1+v*10), a=part("bar","ta",120,-90,{h:f(scan(10**S.e)),m:"bad",grow:1}), b=part("bar","tb",80,170,{h:f(seek(10**S.e)),m:"acc",grow:1}); return {B:[...d,x,a,b],L:[{id:"pgs",x:-190,y:-170,z:120,dy:-34,text:big(10**S.e)+"줄 모두",tone:"mute"},under(x,"색인"),above(a,ms(scan(10**S.e)),{tone:"bad"}),above(b,ms(seek(10**S.e)),{tone:"ok"})],W:[link(x,b),{p:[[-104,-90,2],[76,-90,2]],tone:"road"}],V:[[120,-90,190]]}; }},
      {n:"절반씩",k:"직접 해보기",h:"가운데를 펼치고 절반을 버려요",
       b:`<p>카드 15장이 작은 수부터 <b>순서대로</b> 놓여 있어요. 가운데 한 장만 펼쳐 보면 절반은 볼 필요가 없어요. 직접 찾아보세요.</p>`,
       c:S=>`<p class="sentence">찾는 번호: <mark>${CARD[goal(S)]}</mark></p>`+ctl(got(S)?act("again","다른 번호 찾기"):act("left",`${CARD[mid(S)]}보다 왼쪽이에요`)+act("right",`${CARD[mid(S)]}보다 오른쪽이에요`,1))+`<p>${got(S)?`<b>${S.n}장</b>만 펼쳐서 찾았어요. 앞에서부터 봤다면 ${goal(S)+1}장이에요.`:S.no?`찾는 ${CARD[goal(S)]}쪽을 다시 견줘 보세요. 그쪽에는 없어요.`:"펼친 수와 찾는 수를 견줘서 방향을 골라요."}</p>`,
       r:`이 방법을 이분 탐색이라고 해요. 15장은 많아야 4번, 100만 장도 많아야 20번이면 돼요.`,
       scene:S=>{ const m=mid(S), B=CARD.map((n,i)=>{ const on=i===m, in_=i>=S.lo&&i<=S.hi; return {id:"cd"+i,x:-330+i*44,y:-30,z:0,w:40,d:56,h:on?74:in_?46:12,face:on?String(n):"",fs:22,tone:on?(got(S)?"sun":"acc"):in_?"":"dark"}; }); return {B,L:[above(B[m],got(S)?"찾았어요!":"펼친 카드",{tone:got(S)?"ok":"sun"}),...(S.hi>S.lo&&!got(S)?[{id:"rng",x:-310+(S.lo+S.hi)/2*44,y:30,z:0,dy:46,text:`남은 ${S.hi-S.lo+1}장`,tone:"mute"}]:[])],V:[[0,0,110],[0,60,-20]]}; }},
      {n:"자라는 나무",k:"직접 해보기",h:"칸이 넘치면 둘로 쪼개요",
       b:`<p>줄 세운 카드 사이에 새 카드를 끼우면 뒤를 다 밀어야 해요. <b>B-트리</b>는 작은 묶음으로 나눠 두고, 묶음이 넘칠 때만 쪼개요. 여기서는 한 묶음에 3개까지예요.</p>`,
       c:S=>{ const t=tree(S.k); return ctl(act("put",S.k>=KEYS.length?"처음부터":`${KEYS[S.k]} 넣기`))+`<p>${t.split?`${KEYS[S.k-1]}을 넣자 묶음이 넘쳤어요. 둘로 <b>쪼개고</b> 가운데 수를 위로 올렸어요.`:`${KEYS[S.k-1]}은 빈자리에 쏙 들어갔어요. 그 묶음 하나만 고치면 돼요.`}</p>`; },
       r:`맨 위도 넘치면 새 층이 하나 생겨요. 위로 자라서 모든 맨 아래 묶음의 깊이가 늘 같아요.`,
       scene:S=>{ const t=tree(S.k); return {B:t.B,L:[above(t.top,t.deep?"어느 쪽인지 알려 주는 층":"아직 한 층",{tone:t.deep?"":"mute"}),...(t.deep?[{id:"lf",x:t.B[1].x+t.B[1].w/2,y:t.B[1].y+t.B[1].d/2,z:0,dy:58,text:"작은 수",tone:"mute"},{id:"lg",x:t.B.at(-1).x+t.B.at(-1).w/2,y:t.B.at(-1).y+t.B.at(-1).d/2,z:0,dy:58,text:"큰 수",tone:"mute"}]:[])],W:t.W,V:[[-300,100,0],[300,100,0],[0,-90,60]]}; }},
      {n:"나무의 키",k:"직접 해보기",h:"많이 갈라질수록 키가 작아요",
       b:`<p>한 층 내려갈 때마다 디스크를 한 번 읽어요. 그래서 한 묶음에 열쇠를 <b>수백 개</b>씩 담아 납작한 나무를 만들어요.</p>`,
       c:S=>{ const f=[2,10,100,500][S.f], l=lev(10**S.te,f); return ctl(range("줄 수","te",S.te,3,12,1,big(10**S.te)+"줄","1천","1조")+picks("한 묶음에서 갈라지는 수","f",["2","10","100","500"],S.f))+`<p>${f}갈래로 ${l}번 갈라지면 ${big(10**S.te)}줄을 다 가리켜요. ${S.f===0?"두 갈래는 키가 너무 커요.":S.f>1?"이만큼 납작하면 몇 번 만에 찾아요.":"조금 더 갈라지면 어떨까요?"}</p>`; },
       r:`위쪽 층은 크기가 작아 메모리에 올려 두곤 해요. 그래서 디스크는 한두 번만 읽을 때가 많아요.`,
       scene:S=>{ const n=lev(10**S.te,[2,10,100,500][S.f]), gap=Math.min(44,230/n), h=gap*.72, B=seq(n,i=>{ const w=n>1?70+i/(n-1)*250:320, d=n>1?56+i/(n-1)*150:200; return part("bar","lv"+i,0,0,{z:(n-1-i)*gap,w,d,h,m:i===0?"sun":i===n-1?"white":"acc",delay:i*20}); }); return {B,L:[above(B[0],"맨 위 묶음",{tone:"sun"}),{id:"bt",x:0,y:0,z:0,dy:150,text:big(10**S.te)+"줄",tone:"mute"},{id:"ht",x:250,y:-60,z:n*gap/2,dy:0,text:n+"층"}],V:[[0,0,230]]}; }},
      {n:"쓰기의 짐",k:"직접 해보기",h:"색인마다 같이 고쳐야 해요",
       b:`<p>찾아보기가 많은 책은 한 줄만 고쳐도 찾아보기를 <b>모두</b> 다시 손봐야 해요. 표도 똑같아요. 색인을 늘려 보세요.</p>`,
       c:S=>ctl(range("색인 수","ix",S.ix,0,8,1,S.ix+"개","0개","8개"))+`<p>한 줄 넣을 때 ${S.ix+1}곳을 고쳐요. 10억 줄이면 표 100GB에 색인이 <b>${S.ix*20}GB</b> 더 붙어요. ${S.ix>5?"색인이 표보다 커졌어요.":S.ix?"읽기가 빨라진 만큼 값을 치러요.":"쓰기는 가볍지만 찾을 때 다 훑어야 해요."}</p>`,
       r:`안 쓰는 색인은 지우는 게 좋아요. 대부분의 데이터베이스가 색인마다 몇 번 쓰였는지 알려 줘요.`,legend:"한 곳 고치기 0.1ms, 색인 한 줄 20바이트로 잡은 예시예요.",
       scene:S=>{ const p=part("doc","row",-300,0,{m:"sun",w:44,d:18,h:56}), t=part("sheet","tb",-120,0,{w:150,h:130,d:20,rows:[["번호","이름"],["1","가온"],["2","다온"],["3","새봄"]],hi:[3]}), D=seq(S.ix,i=>part("drawers","dx"+i,60+(i%4)*108,S.ix>4?(Math.floor(i/4)-.5)*150:0,{w:78,d:40,h:78,r:3,c:3,open:i%9,delay:i*30})); return {B:[p,t,...D],L:[under(p,"새 줄"),above(t,"표"),...(S.ix?[{id:"dl",x:D[0].x+D[0].w/2,y:D[0].y+20,z:78,dy:-32,text:`색인 ${S.ix}개`,tone:S.ix>5?"bad":"sun"}]:[])],W:[{...link(p,t),flow:go2(1.4,"sun",1)},...D.map((d,i)=>({...link(t,d,{at:0}),flow:go2(1.4+i*.1,"bad",1)}))],V:[[400,0,0],[60,120,0]]}; }},
      {n:"열의 순서",k:"직접 해보기",h:"어느 열을 앞에 둘까요?",
       b:`<p>열 두 개를 묶어 색인을 만들 수 있어요. 앞 열로 줄을 세우고, 같으면 뒤 열로 세워요. <b>순서</b>에 따라 잘 찾는 질문이 달라요.</p>`,
       c:S=>ctl(picks("묶음 색인","o",["도시, 나이","나이, 도시"],S.o)+GAP+picks("질문","q",ASK.map(a=>a[0]),S.q))+`<p>${WHY[S.o][S.q]}</p>`,
       r:`전화번호부에서 성은 모르고 이름만 알면 찾기 어려운 것과 같아요.`,legend:"열두 사람을 실제로 줄 세우고 읽은 줄을 셌어요.",
       scene:S=>{ const p=plan(S.o,S.q), t=part("sheet","ci",70,0,{w:210,h:290,d:16,rows:[S.o?["나이","도시"]:["도시","나이"],...p.r.map(r=>S.o?[r[1],r[0]]:r)],hi:p.r.map((_,i)=>p.hit[i]&&p.read[i]?i+1:0).filter(Boolean),sk:p.r.map((_,i)=>p.read[i]?i+1:0).filter(Boolean)}), q=part("safe","qs",-200,0,{icon:"search",m:"sun"}); return {B:[q,t],L:[under(q,ASK[S.q][0],{tone:"sun"}),above(t,"색인"),{id:"k1",x:70,y:0,z:0,dy:90,text:"노랑: 찾은 줄 · 파랑: 헛걸음",tone:"mute"}],W:[{...link(q,t),arrow:1}]}; }},
      {n:"덮는 색인",k:"직접 해보기",h:"색인만 보고 답이 끝나요",
       b:`<p>색인에는 원래 줄의 위치가 적혀 있어요. 거기에 <b>필요한 열까지</b> 넣어 두면 표까지 갈 일이 없어요. 색인은 이름과 전화번호를 담고 있어요.</p>`,
       c:S=>ctl(picks("보여 줄 것","all",["이름, 전화","이름, 전화, 주소"],S.all)+range("찾은 사람","fd",S.fd,0,3,1,num(FOUND[S.fd])+"명","1명","1,000명"))+`<p>${S.all?`주소가 색인에 없어서 한 명마다 표에 다녀와요. <b>${num(cover(FOUND[S.fd],1))}번</b> 읽어요.`:`색인에 나란히 적혀 있어서 <b>${cover(FOUND[S.fd],0)}번</b>만 읽으면 끝나요.`}</p>`,
       r:`이걸 커버링 인덱스라고 해요. 필요한 열만 달라고 하면 이 효과를 보기 쉬워요.`,legend:"색인 한 쪽에 200명, 읽기 한 번에 0.1ms로 잡고 계산했어요.",
       scene:S=>{ const p=part("laptop","me",-280,0,{w:100,d:74,h:78}), x=part("drawers","ix",-70,0,{open:5}), t=part("db","tb",200,0,{st:S.all?"ok":"off",w:104,d:104,h:96}); return {B:[p,x,t],L:[under(p,`${num(FOUND[S.fd])}명 찾기`),above(x,"이름, 전화",{tone:"sun"}),under(x,"색인"),above(t,S.all?`${num(FOUND[S.fd])}번 왕복`:"안 가도 돼요",{tone:S.all?"bad":"ok"}),under(t,"표")],W:[{...link(p,x),flow:go2(1.4)},{...link(x,t),tone:S.all?"road":"",flow:S.all?go2(1.6-S.fd*.3,"bad",1+S.fd*2):null}]}; }},
      {n:"소용없을 때",k:"직접 해보기",h:"색인이 있는데도 안 써요",
       b:`<p>1,000만 줄짜리 표에 이름과 나이 색인을 하나씩 만들었어요. 그런데 <b>묻는 방법</b>에 따라 데이터베이스가 색인을 안 쓰기도 해요.</p>`,
       c:S=>ctl(picks("질문","sk",SKIP.map(s=>s[0]),S.sk))+`<p>${SKIP[S.sk][2]}</p>`,
       r:`질문 앞에 EXPLAIN을 붙이면 색인을 쓸지, 처음부터 훑을지 미리 보여 줘요. 느린 질문은 이것부터 봐요.`,legend:"1초에 1GB 읽기, 한 번 찾아가기 0.1ms로 계산했어요.",
       scene:S=>{ const ok=SKIP[S.sk][1], q=part("safe","qs",-270,0,{icon:"search",m:"sun"}), x=part("drawers","ix",0,-120,{open:ok?6:-1,m:ok?"card":"off"}), t=part("db","tb",220,30,{w:110,d:110,h:104,st:ok?"ok":"busy"}); return {B:[q,x,t],L:[under(q,SKIP[S.sk][0]),above(x,ok?"바로 찾았어요":"못 써요",{tone:ok?"ok":"mute"}),above(t,ok?"한 줄만 읽기":"처음부터 훑기",{tone:ok?"ok":"bad"}),under(t,"표 1,000만 줄")],W:ok?[{...link(q,x,{at:-130}),flow:go2(1.2,"green",1)},{...link(x,t,{turn:"x"}),flow:go2(1.2,"green",1)}]:[{...link(q,x,{at:-130}),tone:"cut"},{...link(q,t,{at:-130,back:1}),flow:go2(1,"bad",5)}]}; }}
    ]};
})();

const ENGINE=(()=>{
  const ROWS=1e4, DISK=[["하드디스크",10,150e6],["SSD",.1,500e6]], cost=(m,d)=>m?ROWS*100/DISK[d][2]*1000:ROWS*DISK[d][1];
  const SPOT=[[-90,-80],[70,20],[-40,60],[90,-70],[-100,10],[20,-30],[60,90],[-20,-100]];
  const LOG=[["김밥",3000],["라면",4000],["우동",5000],["김밥",3500],["떡볶이",4500],["라면",4200],["김밥",3800],["우동",5200]], FIND=["김밥","라면","떡볶이"], last=(S,k)=>{ for(let i=S.k-1;i>=0;i--) if(LOG[i][0]===k) return i; return -1; };
  const WHEN=["로그 쓰기 전","로그 쓴 뒤","‘저장했어요’ 답한 뒤","본 파일 쓰는 중","본 파일 쓴 뒤"];
  const LOSS=[[["손님은 답을 못 받았어요. 다시 주문하면 돼요.",1],["로그가 없으니 메모리만 고쳤어요. 사라졌지만 아직 답은 안 했어요.",1],["<b>저장했다고 말했는데</b> 메모리와 함께 사라졌어요. 가장 곤란한 일이에요.",0],["본 파일이 <b>반만 고쳐진 채</b> 망가졌어요. 원래 값도 새 값도 아니에요.",0],["다 쓴 뒤라 괜찮아요.",1]],[["아직 아무것도 안 했어요. 손님도 답을 못 받아서 다시 주문하면 돼요.",1],["켜지면 로그를 읽어 <b>되살려요.</b> 다만 손님은 답을 못 받아 또 보낼 수 있어요.",1],["켜지면 로그를 보고 메모리를 다시 채워요. <b>약속을 지켰어요.</b>",1],["본 파일이 반쯤 쓰였어도 로그대로 다시 쓰면 돼요.",1],["다 쓴 뒤라 로그의 이 줄은 이제 지워도 돼요.",1]]];
  // 쪽 하나에 80줄. 고칠 줄은 흩어진 순서로 골라요
  const ORDER=seq(80,i=>i).sort((a,b)=>hash("r"+a)-hash("r"+b));
  // 작은 LSM: 메모리 표가 4개로 차면 정렬해서 파일로 내려요
  const IN=[31,12,57,44,12,78,25,31,90,57,63,8,44,25,70,12,31,86], CAP=4;
  const put=S=>{ if(S.at>=IN.length){ lsm0(S); return; } const v=IN[S.at++]; S.ev="put"; if(S.mem.includes(v)) S.ev="same"; else S.mem=[...S.mem,v].sort((a,b)=>a-b); if(S.mem.length===CAP){ S.files.push({id:S.fid++,k:S.mem}); S.mem=[]; S.ev="flush"; } };
  const merge=S=>{ if(S.files.length<2) return; const all=S.files.flatMap(f=>f.k), u=[...new Set(all)].sort((a,b)=>a-b); S.drop=all.length-u.length; S.files=[{id:S.fid++,k:u}]; S.ev="merge"; };
  const lsm0=S=>{ S.at=0; S.mem=[]; S.files=[]; S.fid=0; S.drop=0; S.ev=""; for(let i=0;i<6;i++) put(S); };
  const LV=[["메모리 표",[["25"],["78"]]],["새 파일",[["12"],["31"],["63",1],["90"]]],["옛 파일",[["8"],["44"],["57"],["63"]]],["가장 옛 파일",[["12"],["31"],["70"],["86"]]]], WANT=[["25",0],["12",1],["63",1],["70",3],["50",-1]];
  const M=24, IN4=["떡볶이","라면","김밥","우동"], bit=w=>[0,1,2].map(i=>hash(w+"#"+i)%M), ON=new Set(IN4.flatMap(bit)), TRY=["라면","냉면","쫄면","콜라"];
  const DUTY=[["하나 찾기",1,1.04,"번","필터 덕분에 빈 파일을 거의 건너뛰어요. 둘이 비슷해요."],["이어진 줄 훑기",1,5,"곳","B-트리는 나란히 모여 있어요. LSM은 파일 다섯 개를 함께 뒤져 합쳐야 해요."],["한 줄 쓰기",8.1,1,"KB","B-트리는 8KB 쪽을 통째로 다시 써요. LSM은 여러 번 합치며 다시 써도 더 적어요."],["차지하는 자리",1.4,1.1,"배","B-트리는 쪽마다 빈칸이 남아요. LSM은 꽉 채워 쓰지만 옛 값이 잠깐 겹쳐 있어요."]];
  return {id:"engine",title:"저장 엔진",sub:"데이터베이스가 디스크에 적는 두 가지 방법을 들여다봐요.",legend:EX,key:"storage engine WAL 로그 LSM 트리 컴팩션 SSTable 멤테이블 블룸 필터 write amplification RocksDB",
    init:()=>{ const S={step:0,mode:0,disk:0,k:5,fk:0,map:0,wal:0,at4:2,n:1,w:0,b:0,du:0}; lsm0(S); return S; }, enter:S=>{ S.k=5; lsm0(S); },
    acts:{add:S=>{ S.k=S.k>=LOG.length?3:S.k+1; }, put, merge},
    goals:[["덧붙이기가 빠른 까닭",0],["정전을 견디는 로그",2],["제자리에 고치는 B-트리",3],["모아서 쓰는 LSM",4],["없는 걸 빨리 아는 블룸 필터",6],["읽기와 쓰기의 맞바꿈",7]],
    hud:S=>[
      ()=>[["만 줄 쓰는 시간",ms(cost(S.mode,S.disk)),1],["저장 장치",DISK[S.disk][0],0]],
      ()=>[["공책",S.k+"줄",0],["읽은 줄",(S.map?1:last(S,FIND[S.fk])<0?S.k:S.k-last(S,FIND[S.fk]))+"줄",1]],
      ()=>[["정전이 난 때",WHEN[S.at4],0],["주문",LOSS[S.wal][S.at4][1]?"괜찮아요":"잃어버렸어요",1]],
      ()=>[["고친 양",S.n<10?S.n*100+"바이트":S.n/10+"KB",0],["디스크에 쓴 양","8KB",1]],
      ()=>[["메모리",S.mem.length+" / 4개",0],["파일",S.files.length+"개",1]],
      ()=>[["들여다본 곳",(WANT[S.w][1]<0?4:WANT[S.w][1]+1)+" / 4곳",1]],
      ()=>[["켜진 칸",ON.size+" / 24",0],["필터의 답",bit(TRY[S.b]).every(x=>ON.has(x))?"있을지도 몰라요":"없어요",1]],
      ()=>[["B-트리",DUTY[S.du][1]+DUTY[S.du][3],0],["LSM",DUTY[S.du][2]+DUTY[S.du][3],1]]][S.step](),
    steps:[
      {n:"덧붙이기",k:"직접 해보기",h:"끝에 이어 쓰면 훨씬 빨라요",
       b:`<p>공책 여기저기를 찾아 고치면 넘기는 데 시간이 다 가요. 맨 끝에 <b>이어 쓰기만</b> 하면 손이 멈추지 않아요. 디스크도 똑같아요.</p>`,
       c:S=>ctl(picks("쓰는 방법","mode",["여기저기","끝에만"],S.mode)+GAP+picks("저장 장치","disk",DISK.map(d=>d[0]),S.disk))+`<p>만 줄을 쓰는 데 <b>${ms(cost(S.mode,S.disk))}</b>예요. ${S.mode?`여기저기 쓸 때보다 ${big(cost(0,S.disk)/cost(1,S.disk))}배 빨라요.`:S.disk?"SSD도 한 줄마다 따로 부르면 느려요.":"바늘이 자리를 찾느라 거의 모든 시간을 써요."}</p>`,
       r:`SSD는 바늘이 없지만, 작은 쓰기를 모아서 한 번에 보낼수록 빨라요.`,legend:"한 줄 100바이트, 자리 찾기 10ms와 0.1ms, 이어 쓰기 초당 150MB와 500MB로 계산했어요.",
       scene:S=>{ const p=part("pad","disk",0,0,{w:340,d:270,h:14}), at=S.mode?seq(8,i=>[-140+i*40,60]):SPOT, B=at.map(([x,y],i)=>part("pack","pk"+i,x,y,{z:14,w:32,d:30,h:24,m:i===7?"sun":"card"})); return {B:[p,...B],L:[above(B[7],"방금 쓴 줄",{tone:"sun"}),under(p,DISK[S.disk][0])],W:[{p:at.map(([x,y])=>[x,y,15]),tone:S.mode?"acc":"bad",over:1}]}; }},
      {n:"공책 하나",k:"직접 해보기",h:"고치지 않고 새로 적어요",
       b:`<p>값이 바뀌어도 옛 줄은 그대로 두고 <b>새 줄</b>을 덧붙여요. 찾을 때는 뒤에서부터 봐서 가장 나중에 적은 값을 써요.</p>`,
       c:S=>{ const i=last(S,FIND[S.fk]); return ctl(act("add",S.k>=LOG.length?"공책 비우고 다시":`${LOG[S.k][0]} ${num(LOG[S.k][1])}원 적기`)+GAP+picks("찾을 메뉴","fk",FIND,S.fk)+GAP+picks("찾는 방법","map",["뒤에서부터","위치 적어 두기"],S.map))+`<p>${i<0?"그 메뉴는 아직 없어요. 다 읽고 나서야 알아요.":S.map?`메모리에 적어 둔 위치를 보고 <b>${i+1}번째 줄</b>로 바로 가요.`:`뒤에서부터 ${S.k-i}줄을 읽어 ${num(LOG[i][1])}원을 찾았어요.`}</p>`; },
       scene:S=>{ const i=last(S,FIND[S.fk]), t=part("strip","log",0,40,{w:S.k*80,d:54,h:42,fs:15,cells:LOG.slice(0,S.k).map(([a,b])=>a+" "+b),ms:seq(S.k,j=>j===i?"sun":!S.map&&j>i?"acc":"white")}), c=part("chip","mem",-160,-130,{text:"위치",m:S.map?"sun":"off",fs:22}); return {B:[c,t],L:[above(c,"메모리",{tone:"mute"}),{id:"hit",x:t.x+(i<0?0:i+.5)*80,y:40,z:42,dy:-34,text:i<0?"없어요":num(LOG[i][1])+"원",tone:i<0?"bad":"ok"},{id:"end",x:t.x+t.w,y:40,z:0,dy:52,text:"끝",tone:"mute"}],W:S.map&&i>=0?[{p:[[-160,-76,2],[-160,-30,2],[t.x+(i+.5)*80,-30,2],[t.x+(i+.5)*80,8,2]],tone:"sun",arrow:1}]:[],V:[[-320,40,0],[330,40,0]]}; }},
      {n:"정전 견디기",k:"직접 해보기",h:"먼저 로그에 적고 나서 고쳐요",
       b:`<p>빠르려면 메모리에서 고치고 싶은데, 전기가 나가면 사라져요. 그래서 할 일을 <b>먼저 로그 파일 끝에</b> 적어요. 이게 <b>WAL</b>이에요.</p>`,
       c:S=>ctl(picks("방법","wal",["로그 없이","로그 먼저"],S.wal)+range("정전이 난 때","at4",S.at4,0,4,1,WHEN[S.at4],"처음","끝"))+`<p>${LOSS[S.wal][S.at4][0]}</p>`,
       r:`로그도 운영체제가 잠깐 쥐고 있을 수 있어서, 디스크까지 내려갔는지 확인(fsync)하고 답해요.`,
       scene:S=>{ const t=S.at4, ok=LOSS[S.wal][t][1], u=part("phone","me",-320,0,{icon:t>1?"check":"clock",c:t>1?"#3b8152":undefined,h:86}), m=part("chip","mem",-90,S.wal?-110:0,{m:"off",text:"꺼짐",fs:22}), l=part("sheet","wal",-70,130,{w:190,h:96,rows:[["로그"],["떡볶이 1개"],[t>0?"김밥 2개":""]],hi:S.wal&&t>0?[2]:[],m:"white"}), d=part("db","db",200,0,{m:"violet",st:t===3?(S.wal?"busy":"bad"):"ok"}); return {B:[u,m,...(S.wal?[l]:[]),d],L:[under(u,t>1?"“저장했어요”":"답을 기다려요",{tone:t>1?"ok":"mute"}),above(m,"메모리: 다 지워짐",{tone:"bad"}),...(S.wal?[under(l,t?"로그에 남았어요":"아직 안 적었어요",{tone:t?"ok":"mute"})]:[]),above(d,t<3?"옛 값 그대로":t===3?(S.wal?"다시 쓰면 돼요":"반만 쓰였어요"):"새 값",{tone:t===3&&!S.wal?"bad":t===4?"ok":"mute"}),under(d,"본 파일")],W:[link(u,m,{at:-240}),...(S.wal?[{...link(l,d,{at:80}),tone:t>0&&t<4?"sun":"road",arrow:t>0&&t<4?1:0},link(u,l,{at:-240})]:[]),link(m,d,{at:80})]}; }},
      {n:"제자리 고치기",k:"직접 해보기",h:"한 줄을 고쳐도 한 쪽을 다 써요",
       b:`<p>B-트리는 데이터를 8KB짜리 <b>쪽</b>으로 나눠 두고, 바뀐 쪽을 <b>제자리에</b> 다시 써요. 한 쪽에는 100바이트짜리 80줄이 들어 있어요.</p>`,
       c:S=>ctl(range("이 쪽에서 고친 줄","n",S.n,1,80,1,S.n+"줄","1줄","80줄"))+`<p>고친 건 ${S.n*100>=1000?(S.n/10)+"KB":S.n*100+"바이트"}인데 8KB를 다시 써요. ${S.n>=70?"한 쪽을 거의 다 고치면 헛수고가 없어요.":`필요한 양의 <b>${(8000/(S.n*100)).toFixed(S.n>8?1:0)}배</b>예요.${S.n<5?" 여기저기 한 줄씩 고칠 때 아까워요.":""}`}</p>`,
       r:`PostgreSQL은 한 쪽이 8KB, MySQL의 InnoDB는 16KB가 기본이에요. 그래서 고친 쪽을 메모리에 모았다가 한 번에 써요.`,
       scene:S=>{ const on=new Set(ORDER.slice(0,S.n)), B=seq(8,r=>part("strip","pr"+r,-110,-105+r*28,{w:280,d:28,h:16,cells:seq(10,()=>""),ms:seq(10,c=>on.has(r*10+c)?"sun":"white")})), d=part("db","db",230,0,{w:104,d:104,h:96}); return {B:[...B,d],L:[{id:"pg",x:-110,y:-105,z:16,dy:-34,text:"메모리에 올린 한 쪽",tone:"mute"},above(d,"8KB 다시 쓰기",{tone:"sun"}),under(d,"B-트리 파일")],W:[{p:[[40,0,2],[168,0,2]],tone:"road",flow:go2(1.2,"bad",3)}]}; }},
      {n:"모아서 쓰기",k:"직접 해보기",h:"메모리에 모았다가 한꺼번에 내려요",
       b:`<p><b>LSM</b>은 메모리 표에 순서대로 모아요. 네 개가 차면 줄 세운 <b>새 파일</b>로 내려 쓰고, 파일이 쌓이면 뒤에서 하나로 합쳐요.</p>`,
       c:S=>ctl(act("put",S.at>=IN.length?"처음부터":`${IN[S.at]}번 쓰기`)+(S.files.length>1?act("merge",`파일 ${S.files.length}개 합치기`,1):""))+`<p>${{put:"메모리 표에 자리를 찾아 넣었어요. 디스크는 로그만 써요.",same:"메모리에 이미 있던 번호라 새 값으로 바꿨어요.",flush:"네 개가 차서 <b>파일로 한 번에</b> 내렸어요. 이 파일은 다시 고치지 않아요.",merge:`줄 선 파일끼리 차례로 합쳤어요. ${S.drop?`겹친 옛 값 <b>${S.drop}개</b>를 버렸어요.`:"겹친 번호는 없었어요."}`}[S.ev]||"번호를 써 보세요."}</p>`,
       r:`카산드라와 RocksDB가 이 방식이에요. 합치는 일을 컴팩션이라고 해요.`,legend:SIM,
       scene:S=>{ const W=46, mm=part("strip","mem",40,-180,{w:4*W,h:36,cells:seq(4,i=>S.mem[i]??""),ms:seq(4,i=>S.mem[i]?"sun":"off")}), c=part("chip","chip",-150,-180,{w:80,d:80}), F=S.files.map((f,i)=>part("strip","f"+f.id,f.k.length*W/2-200,-20+i*78,{w:f.k.length*W,h:34,cells:f.k,m:i===S.files.length-1&&S.ev!=="put"?"acc":"white"})); return {B:[c,mm,...F],L:[under(c,"메모리"),above(mm,"메모리 표",{tone:"sun"}),...F.filter((_,i)=>!i||i===F.length-1).map((f,i)=>({id:"l"+f.id,x:i||F.length<2?f.x+f.w+50:f.x-46,y:f.y+20,z:17,dy:0,text:F.length<2?"파일":i?"새 파일":"옛 파일",tone:"mute"}))],W:[link(c,mm)],V:[[-240,-20,0],[300,60,0],[-200,210,0]]}; }},
      {n:"차례로 찾기",k:"직접 해보기",h:"새것부터 옛것 차례로 뒤져요",
       b:`<p>LSM에서 읽을 때는 메모리 표를 먼저 보고, 없으면 <b>새 파일부터</b> 차례로 내려가요. 처음 만난 값이 가장 새 값이에요.</p>`,
       c:S=>ctl(picks("찾을 번호","w",WANT.map(w=>w[0]+"번"),S.w))+`<p>${["메모리에 바로 있었어요. <b>한 곳</b>만 봤어요.","새 파일에서 찾았어요. 가장 옛 파일의 12번은 <b>옛 값</b>이라 안 봐도 돼요.","새 파일에 <b>‘지웠음’</b> 표시가 있어요. 더 내려가지 않고 없다고 답해요.","맨 아래까지 내려가서야 찾았어요.","어디에도 없어요. 없다는 걸 알려고 <b>네 곳을 다</b> 봤어요. 아까운 헛걸음이에요."][S.w]}</p>`,
       r:`지울 때도 줄을 없애지 않고 ‘지웠음’ 표시를 덧붙여요. 나중에 파일을 합칠 때 정말로 사라져요.`,
       scene:S=>{ const [k,at]=WANT[S.w], end=at<0?3:at, B=LV.map(([n,c],i)=>part("strip","v"+i,20,-150+i*96,{w:260,h:38,cells:c.map(([t,x])=>x?t+" ✕":t),ms:c.map(([t])=>i===at&&t===k?(S.w===2?"bad":"sun"):i<=end?"white":"off")})), p=part("safe","q",-250,-150,{icon:"search",m:"sun",h:62}); return {B:[p,...B],L:[under(p,k+"번 찾기"),...B.map((b,i)=>({id:"vl"+i,x:b.x+b.w+62,y:b.y+20,z:19,dy:0,text:LV[i][0],tone:i>end?"mute":i===at?"ok":"sun"}))],W:[link(p,B[0]),...seq(end,i=>({p:[[-120,-150+i*96,2],[-150,-150+i*96,2],[-150,-54+i*96,2],[-119,-54+i*96,2]],tone:"road",arrow:1}))]}; }},
      {n:"블룸 필터",k:"직접 해보기",h:"없는 건 없다고 바로 알려 줘요",
       b:`<p><b>블룸 필터</b>는 작은 전구판이에요. 넣을 때 낱말마다 정해진 전구 셋을 켜요. 찾을 때 셋 중 <b>하나라도 꺼져 있으면</b> 넣은 적이 없는 거예요.</p>`,
       c:S=>{ const b=bit(TRY[S.b]), n=b.filter(x=>ON.has(x)).length; return ctl(picks("이 메뉴가 파일에 있나요?","b",TRY,S.b))+`<p>${b.map(x=>x+1).join(", ")}번 전구를 봐요. ${n<3?`${3-n}개가 꺼져 있어요. <b>확실히 없으니</b> 파일을 안 열어요.`:IN4.includes(TRY[S.b])?"셋 다 켜져 있어요. 파일을 열어 보니 정말 있었어요.":"셋 다 켜져 있는데 열어 보니 없었어요. 다른 낱말들이 <b>우연히</b> 켜 둔 거예요."}</p>`; },
       r:`낱말 하나에 전구 10개쯤 쓰면 헛걸음이 100번에 1번쯤이에요. 떡볶이, 라면, 김밥, 우동 네 개를 넣어 뒀어요.`,legend:"해시로 전구 자리를 실제로 계산했어요.",
       scene:S=>{ const b=bit(TRY[S.b]), ok=b.every(x=>ON.has(x)), R=[0,1].map(r=>part("strip","bl"+r,-40,-60+r*100,{w:480,d:44,h:32,fs:14,cells:seq(12,i=>r*12+i+1),ms:seq(12,i=>ON.has(r*12+i)?"sun":"navy")})), T=b.map((x,j)=>{ const r=Math.floor(x/12), q=R[r]; return part("pack","tk"+j,q.x+(x%12+.5)*40,-60+r*100,{z:33,w:24,d:24,h:24,m:ON.has(x)?"green":"bad"}); }), f=part("doc","file",280,-10,{w:60,d:24,h:78,m:ok?"sun":"off"}); return {B:[...R,...T,f],L:[{id:"nm",x:-40,y:-60,z:60,dy:-44,text:`‘${TRY[S.b]}’ 확인`},above(f,ok?"열어 봐요":"안 열어요",{tone:ok?"sun":"ok"}),under(f,"파일")]}; }},
      {n:"맞바꿈",k:"직접 해보기",h:"무엇이 많은 일인지 보고 골라요",
       b:`<p>둘 다 좋은 방법이에요. 읽기가 편하면 쓰기가 무겁고, 쓰기가 가벼우면 <b>훑기와 뒷정리</b>가 늘어요. 막대는 낮을수록 좋아요.</p>`,
       c:S=>ctl(picks("하는 일","du",DUTY.map(d=>d[0]),S.du))+`<p>${DUTY[S.du][4]}</p>`,
       r:`은행이나 쇼핑몰의 표에는 B-트리를 많이 써요. 기록이 쏟아지는 일에는 LSM이 잘 맞아요.`,legend:"한 쪽 8KB, 파일 5개, 합치며 10번 다시 쓴다고 잡은 어림 계산이에요.",
       scene:S=>{ const [,a,b,u]=DUTY[S.du], k=150/Math.max(a,b), x=part("db","bt",-290,0,{m:"violet"}), y=[0,1,2].map(i=>part("strip","ls"+i,250,-46+i*46,{w:140,h:28,cells:["","",""],m:"acc"})), p=part("bar","ba",-90,0,{w:84,d:84,h:4+a*k,m:"violet",grow:1}), q=part("bar","bb",70,0,{w:84,d:84,h:4+b*k,m:"acc",grow:1}); return {B:[x,p,q,...y],L:[under(x,"B-트리"),above(p,a+u,{tone:a>b*1.1?"bad":"ok"}),above(q,b+u,{tone:b>a*1.1?"bad":"ok"}),under(y[2],"LSM")],V:[[-90,0,170],[70,0,170]]}; }}
    ]};
})();

const TRANSACT=(()=>{
  const TX=["시작 전","시작했어요","새봄에서 뺐어요","가온에 더했어요","끝! 확정했어요"];
  const read=S=>{ S.own=[null,null]; S.dn=[0,0]; S.stock=10; S.sold=0; S.log=""; }, NM=["가온","새봄"];
  // 두 점원이 읽고, 계산하고, 써요. how=1이면 저장소가 한 번에 빼요
  const sell=(S,i)=>{ if(S.dn[i]) return; if(S.how){ S.stock--; S.dn[i]=1; S.sold++; S.log=`${NM[i]}: 재고에서 하나를 바로 뺐어요.`; } else if(S.own[i]===null){ S.own[i]=S.stock; S.log=`${NM[i]}: 재고 ${S.stock}개를 읽었어요.`; } else { S.stock=S.own[i]-1; S.dn[i]=1; S.sold++; S.log=`${NM[i]}: ${S.own[i]} - 1 = ${S.stock}, 재고를 ${S.stock}개로 적었어요.`; } };
  const HOLD=[1,5,20,100,500], MANY=[1,100];
  // 교착: 한 걸음씩. 값은 [가온이 쥔 것, 가온이 기다리는 것, 새봄이 쥔 것, 새봄이 기다리는 것, 말, 상태]
  const DEAD=[[[[],-1,[],-1,"둘 다 두 줄을 잠가야 해요.",0],[[0],-1,[],-1,"가온이 떡볶이 줄을 잠갔어요.",0],[[0],-1,[1],-1,"새봄은 라면 줄부터 잠갔어요.",0],[[0],1,[1],-1,"가온이 라면 줄도 필요한데 새봄이 쥐고 있어요. 기다려요.",1],[[0],1,[1],0,"새봄도 떡볶이 줄을 기다려요. <b>서로 기다리니 영영 안 끝나요.</b>",2],[[0,1],-1,[],-1,"데이터베이스가 알아채고 새봄을 물렸어요. 가온이 마저 끝내요.",3]],
    [[[],-1,[],-1,"둘 다 떡볶이 줄부터 잠그기로 약속했어요.",0],[[0],-1,[],-1,"가온이 떡볶이 줄을 잠갔어요.",0],[[0],-1,[],0,"새봄은 떡볶이 줄부터 기다려요. 아직 아무것도 쥐지 않았어요.",1],[[0,1],-1,[],0,"가온이 라면 줄도 잠갔어요. 막는 사람이 없어요.",1],[[],-1,[0],-1,"가온이 끝내고 놓자 새봄이 떡볶이 줄을 잠가요.",0],[[],-1,[0,1],-1,"새봄도 라면 줄까지 잠그고 끝냈어요.",3]]];
  const ver0=S=>{ S.ver=7; S.see=[0,0]; S.fin=[0,0]; S.miss=0; S.say="둘 다 같은 소개 글을 고치려고 해요."; };
  const edit=(S,i)=>{ if(S.fin[i]) return; if(!S.see[i]){ S.see[i]=S.ver; S.say=`${NM[i]}: ${S.ver}판을 열었어요.`; } else if(S.see[i]===S.ver){ S.ver++; S.fin[i]=1; S.say=`${NM[i]}: 아직 ${S.see[i]}판이네요. 저장하고 <b>${S.ver}판</b>으로 올려요.`; } else { S.say=`${NM[i]}: ${S.see[i]}판을 고쳤는데 벌써 ${S.ver}판이에요. <b>거절됐어요.</b> 새로 열어야 해요.`; S.see[i]=0; S.miss++; } };
  const LEVEL=["낮게","중간","높게"], LVN=["Read Committed","Repeatable Read","Serializable"], CASE=["안 끝난 값","다시 읽기","당직 빠지기"];
  const SAFE=[[1,1,1],[0,1,1],[0,0,1]], TELL=[["취소될지도 모르는 값은 안 보여 줘요. 세 수준 모두 막아요.","취소될지도 모르는 값은 안 보여 줘요.","취소될지도 모르는 값은 안 보여 줘요."],["처음엔 10개, 다시 읽으니 8개예요. 그새 <b>남이 끝낸 일</b>이 보여요.","시작할 때 찍어 둔 사진만 봐요. 몇 번을 읽어도 10개예요.","중간에 남이 바꾼 값이 끼어들지 않아요."],["“나 말고 한 명 더 있네” 하고 둘 다 빠졌어요. <b>당직이 0명</b>이에요.","각자 처음 사진을 보고 빠져서 역시 <b>0명</b>이 돼요.","둘을 차례로 했다면 나올 수 없는 결과라, 한 명을 거절해요."]];
  const undo=S=>{ S.t=0; S.cut=0; }, purse=(id,x,y,n,o={})=>part("bucket",id,x,y,{n,max:10,w:84,d:84,h:104,...o});
  const duo=(L,o=()=>({}))=>[0,1].map(i=>part("person","who"+i,-270,i?110:-110,{h:70,w:44,d:44,m:i?"sun":"acc",...o(i)}));
  return {id:"transaction",title:"트랜잭션",sub:"여러 일을 하나로 묶어, 중간에 멈추거나 섞이지 않게 해요.",legend:SIM,key:"transaction ACID 원자성 롤백 커밋 락 데드락 교착 낙관적 잠금 격리 수준 isolation lost update",
    init:()=>{ const S={step:0,t:0,cut:0,tx:0,rb:0,how:0,hd:2,mn:0,dd:0,d:0,lv:0,cs:1}; read(S); ver0(S); return S; },
    enter:S=>{ undo(S); S.tx=S.rb=0; S.d=0; read(S); ver0(S); }, changed:(S,k)=>{ if(k==="how") read(S); if(k==="dd") S.d=0; },
    acts:{pay:S=>{ if(S.cut||S.t===2) undo(S); else S.t++; }, cut:S=>{ S.cut=1; }, tx:S=>{ if(S.rb||S.tx===4){ S.tx=0; S.rb=0; } else S.tx++; }, rb:S=>{ S.rb=1; },
      a:S=>sell(S,0), b:S=>sell(S,1), again:S=>{ read(S); ver0(S); }, dead:S=>{ S.d=(S.d+1)%6; }, ea:S=>edit(S,0), eb:S=>edit(S,1)},
    goals:[["중간에 끊기는 송금",0],["모두 하거나 하나도 안 하기",1],["사라지는 갱신",3],["잠금과 교착",4],["버전으로 겹침 피하기",6],["격리 수준 고르기",7]],
    hud:S=>[
      ()=>[["두 사람 돈",(S.t===1?6:8)+"만원",1],["원래","8만원",0]],
      ()=>[["지금",S.rb?"되돌렸어요":TX[S.tx],0],["남이 보는 합계","8만원",1]],
      ()=>[["약속","네 가지",0]],
      ()=>[["판 떡볶이",S.sold+"개",0],["남은 재고",S.stock+"개",1]],
      ()=>[["한 상품에","초당 "+num(1000/HOLD[S.hd])+"건",0],["모두 합쳐","초당 "+num(1000/HOLD[S.hd]*MANY[S.mn])+"건",1]],
      ()=>[["걸음",S.d+" / 5",0],["지금",["움직여요","기다려요","교착!","끝났어요"][DEAD[S.dd][S.d][5]],1]],
      ()=>[["소개 글",S.ver+"판",0],["거절된 저장",S.miss+"번",1]],
      ()=>[["격리 수준",LVN[S.lv],0],["이 문제는",SAFE[S.cs][S.lv]?"막아 줘요":"생겨요",1]]][S.step](),
    steps:[
      {n:"끊긴 송금",k:"직접 해보기",h:"빼기만 하고 멈추면 어떡하죠?",legend:EX,
       b:`<p>새봄이 가온에게 <b>2만원</b>을 보내요. 컴퓨터는 두 번 일해요. 새봄에게서 빼고, 가온에게 더해요. 그 사이에 정전이 나면요?</p>`,
       c:S=>ctl(act("pay",S.cut||S.t===2?"처음부터":S.t?"가온에게 더하기":"새봄에게서 빼기")+(S.t===1&&!S.cut?act("cut","여기서 정전!",1):""))+`<p>${S.cut?"전기가 돌아와도 컴퓨터는 어디까지 했는지 몰라요. <b>2만원이 사라졌어요.</b>":["새봄 5만원, 가온 3만원. 합치면 8만원이에요.","새봄에게서 뺐고 아직 더하지 않았어요. 지금이 가장 위험한 순간이에요.","새봄 3만원, 가온 5만원. 합계는 그대로 8만원이에요."][S.t]}</p>`,
       scene:S=>{ const a=purse("a",-210,0,S.t?3:5), b=purse("b",210,0,S.t===2?5:3), s=part("server","sv",0,-130,{m:"acc",h:84,st:S.cut?"off":"ok"}), c=S.t===1?[part("pack","mn",0,0,{m:S.cut?"bad":"sun",w:50,d:44,h:32,text:"2만"})]:[]; return {B:[s,a,b,...c],L:[under(a,`새봄 ${S.t?3:5}만원`),under(b,`가온 ${S.t===2?5:3}만원`),above(s,S.cut?"꺼졌어요":"송금 프로그램",{tone:S.cut?"bad":"mute"}),...(S.cut?[under(c[0],"어디로?",{tone:"bad"})]:[])],W:[{...link(a,b),tone:S.cut?"cut":"road",arrow:S.cut?0:1}]}; }},
      {n:"묶어서 하기",k:"직접 해보기",h:"모두 하거나, 하나도 안 하거나",legend:EX,
       b:`<p>두 일을 끈으로 묶어요. 이 묶음이 <b>트랜잭션</b>이에요. 확정(커밋)하기 전에는 <b>연습장</b>에만 적혀 있어서 남에게 안 보여요.</p>`,
       c:S=>ctl(act("tx",S.rb||S.tx===4?"처음부터":["묶음 시작","새봄에서 2만원 빼기","가온에 2만원 더하기","확정하기"][S.tx])+(S.tx>0&&S.tx<4&&!S.rb?act("rb","정전! 또는 취소",1):""))+`<p>${S.rb?"연습장을 버렸어요. 장부는 <b>처음 그대로</b>예요. 다시 보내면 돼요.":["장부에는 새봄 5만원, 가온 3만원이 적혀 있어요.","이제부터 하는 일은 한 묶음이에요.","연습장에서만 뺐어요. 남이 보는 장부는 그대로예요.","연습장에서는 다 됐어요. 아직 장부는 그대로예요.","두 줄이 <b>한꺼번에</b> 장부로 옮겨졌어요."][S.tx]}</p>`,
       r:`SQL로는 BEGIN으로 묶고 COMMIT으로 확정해요. 되돌리기는 ROLLBACK이에요.`,
       scene:S=>{ const v=S.rb?0:S.tx, d=v===4, k=part("sheet","book",170,0,{w:220,h:124,rows:[["장부","만원"],["새봄",d?3:5],["가온",d?5:3]],cols:[1.2,1],hi:d?[1,2]:[],head:d?"#3b8152":undefined}), n=part("sheet","note",-150,0,{w:200,h:112,m:"card",head:"#b8925b",rows:[["연습장","만원"],["새봄",v===0||d?"":v>1?3:5],["가온",v===0||d?"":v>2?5:3]],cols:[1.2,1],hi:d?[]:v===3?[1,2]:v===2?[1]:[]}); return {B:[n,k],L:[above(n,v===0||d?"비어 있어요":"나만 보여요",{tone:"mute"}),above(k,"모두가 봐요",{tone:d?"ok":""}),...(S.rb?[under(n,"버렸어요",{tone:"bad"})]:[])],W:[{...link(n,k),tone:S.rb?"cut":d?"acc":"road",arrow:S.rb?0:1}]}; }},
      {n:"네 가지 약속",k:"개념",h:"데이터베이스가 지켜 주는 약속",legend:EX,
       b:`<p>트랜잭션이 지키는 네 약속의 첫 글자를 모아 <b>ACID</b>라고 해요.</p><table class="calc"><tr><td><b>A</b> 원자성</td><td>모두 하거나 하나도 안 해요</td></tr><tr><td><b>C</b> 일관성</td><td>정한 규칙을 어기지 않아요</td></tr><tr><td><b>I</b> 격리성</td><td>동시에 해도 덜 섞이게 해요</td></tr><tr><td><b>D</b> 지속성</td><td>확정한 일은 정전에도 남아요</td></tr></table><p>‘잔액은 0원보다 작을 수 없다’ 같은 규칙은 우리가 정해 줘야 지켜 줘요.</p>`,
       scene:()=>{ const a=[-46,0,46].map((x,i)=>part("pack","at"+i,-240+x,0,{m:"sun",w:44,d:44,h:40})), c=part("safe","co",-60,0,{icon:"shield",m:"green",w:76,d:62,h:76}), i=[-1,1].map((s,j)=>part("person","is"+j,110,s*44,{h:60,m:j?"violet":"acc"})), w=part("bar","wall",110,0,{w:80,d:8,h:54,m:"steel"}), d=part("db","du",280,0,{icon:"check"}); return {B:[...a,c,i[0],w,i[1],d],L:[above(a[1],"A 한 묶음"),{id:"c",x:-60,y:0,z:0,dy:56,text:"C 규칙",tone:""},{id:"i",x:110,y:-44,z:60,dy:-34,text:"I 칸막이"},under(d,"D 남는 기록")]}; }},
      {n:"사라진 갱신",k:"직접 해보기",h:"두 개 팔았는데 하나만 줄었어요",
       b:`<p>재고가 10개예요. 점원 둘이 동시에 하나씩 팔아요. 두 단추를 <b>번갈아</b> 눌러 보세요.</p>`,
       c:S=>{ const t=i=>S.dn[i]?`${NM[i]}: 끝`:S.how?`${NM[i]}: 하나 빼기`:S.own[i]===null?`${NM[i]}: 재고 읽기`:`${NM[i]}: ${S.own[i]-1}개로 적기`; return ctl(picks("파는 방법","how",["읽고 나서 적기","저장소가 바로 빼기"],S.how)+GAP+(S.sold===2?act("again","다시 하기"):act("a",t(0))+act("b",t(1),1)))+`<p>${S.sold===2?(S.stock===9?"두 개를 팔았는데 재고는 <b>9개</b>예요. 먼저 적은 값이 덮였어요.":S.how?"언제 눌러도 <b>8개</b>예요. 읽기와 빼기가 한 동작이라 끼어들 틈이 없어요.":"이번엔 8개로 맞았어요. 한 명씩 차례로 했으니까요. 번갈아도 해 보세요."):S.log||"먼저 가온이 재고를 읽게 해 보세요."}</p>`; },
       r:`이걸 갱신 분실이라고 해요. SQL로는 재고 = 재고 - 1처럼 한 문장으로 써요.`,
       scene:S=>{ const w=duo(), k=part("sheet","stk",150,0,{w:190,h:104,rows:[["떡볶이 재고"],[S.stock+"개"]],hi:[1],fs:20,...(S.sold===2&&S.stock===9?{bad:[1],hi:[]}:{})}); return {B:[...w,k],L:[...w.map((p,i)=>above(p,S.dn[i]?"다 팔았어요":S.own[i]!==null?`본 값 ${S.own[i]}개`:NM[i],{tone:S.dn[i]?"ok":S.own[i]!==null?"sun":"mute"})),above(k,`${S.sold}개 팔림`,{tone:S.sold===2?(S.stock===9?"bad":"ok"):"mute"})],W:w.map((p,i)=>({...link(p,k,{at:-90}),tone:S.dn[i]?"acc":S.own[i]!==null?"sun":"road"})),V:[[250,0,0]]}; }},
      {n:"잠그는 값",k:"직접 해보기",h:"잠근 동안 뒷사람은 기다려요",
       b:`<p>고치는 동안 그 줄에 <b>잠금</b>(lock)을 걸면 겹치지 않아요. 대신 한 번에 한 명만 지나가요. 잠근 시간이 곧 속도의 한계예요.</p>`,
       c:S=>ctl(range("잠그고 있는 시간","hd",S.hd,0,4,1,HOLD[S.hd]+"ms","1ms","500ms")+picks("고치는 상품","mn",["모두 같은 상품","상품 100가지"],S.mn))+`<p>${S.mn?`서로 다른 줄은 막지 않아요. 고루 나뉘면 초당 최대 <b>${num(1000/HOLD[S.hd]*100)}건</b>이에요.`:`1초를 ${HOLD[S.hd]}ms씩 나누니 초당 최대 <b>${num(1000/HOLD[S.hd])}건</b>이에요. ${S.hd>2?"인기 상품이면 줄이 끝없이 길어져요.":"짧게 잠글수록 많이 지나가요."}`}</p>`,
       r:`잠근 채로 카드 회사의 답을 기다리면 안 돼요. 느린 일은 묶음 밖에서 해요.`,
       scene:S=>{ if(S.mn){ const v=[-1,0,1].map(i=>part("safe","lk"+(i+1),140,i*135,{icon:"lock",m:i?"steel":"sun"})), p=[-1,0,1].map(i=>part("person","q"+(i+1),-20,i*135,{h:58,m:["violet","acc","green"][i+1]})); return {B:[...v,...p],L:[above(v[0],"줄마다 따로 잠가요",{tone:"ok"})],W:v.map((s,i)=>({...link(p[i],s),flow:go2(.6+S.hd*.5,"green",1)}))}; } const n=[2,3,5,8,11][S.hd], s=part("safe","lk1",230,0,{icon:"lock",m:"sun",w:84,d:70,h:84}), q=seq(n,i=>part("person","q"+i,130-i*42,0,{h:58,m:i?["violet","acc","green"][i%3]:"sun",delay:i*30})), c=part("clock","ck",230,-130,{t:Math.max(.03,(S.hd+1)/5.4)}); return {B:[c,s,...q],L:[under(s,"떡볶이 한 줄"),above(q[0],"지금 차례",{tone:"sun"}),...(n>2?[under(q[n-1],`기다리는 ${n-1}명`,{tone:S.hd>2?"bad":"mute"})]:[])],V:[[-310,0,0]]}; }},
      {n:"서로 기다림",k:"직접 해보기",h:"둘 다 한 발도 못 움직여요",
       b:`<p>떡볶이와 라면을 함께 파는 두 사람이 있어요. 한 줄씩 쥔 채 서로의 것을 기다리면 <b>교착</b>(데드락)이에요.</p>`,
       c:S=>ctl(picks("잠그는 순서","dd",["서로 다른 순서","같은 순서"],S.dd)+GAP+act("dead",S.d===5?"처음부터":"한 걸음"))+`<p>${DEAD[S.dd][S.d][4]}</p>`,
       r:`물려진 쪽은 처음부터 다시 하면 돼요. 번호가 작은 줄부터 잠그기처럼 순서를 정해 두면 이런 일이 크게 줄어요.`,
       scene:S=>{ const [a,wa,b,wb,,st]=DEAD[S.dd][S.d], w=duo(0,i=>st===2?{m:"bad"}:{}), s=[0,1].map(i=>part("safe","row"+i,150,i?110:-110,{icon:"lock",w:84,d:70,h:80,m:a.includes(i)?"acc":b.includes(i)?"sun":"steel"})), W=[]; [[a,wa],[b,wb]].forEach(([h,x],i)=>{ const f=(j,o)=>W.push({p:[[-238,(i?110:-110)+(j===i?0:i?-12:12),2],[98,(j?110:-110)+(j===i?0:i?14:-14),2]],arrow:1,...o}); h.forEach(j=>f(j,{tone:i?"sun":"acc"})); if(x>=0) f(x,{tone:"bad"}); }); return {B:[...w,...s],L:[...w.map((p,i)=>above(p,(i?wb:wa)>=0?NM[i]+": 기다려요":NM[i],{tone:(i?wb:wa)>=0?"bad":"mute"})),...s.map((x,i)=>under(x,i?"라면 줄":"떡볶이 줄"))],W}; }},
      {n:"판 번호",k:"직접 해보기",h:"잠그지 않고 저장할 때 확인해요",
       b:`<p>글마다 <b>판 번호</b>를 붙여요. 저장할 때 “내가 본 판이 그대로인가요?”만 물어요. 바뀌었으면 거절하고 다시 해요.</p>`,
       c:S=>{ const t=i=>S.fin[i]?`${NM[i]}: 저장 끝`:S.see[i]?`${NM[i]}: ${S.see[i]}판에 저장`:`${NM[i]}: 글 열기`; return ctl(S.fin[0]&&S.fin[1]?act("again","다시 하기"):act("ea",t(0))+act("eb",t(1),1))+`<p>${S.fin[0]&&S.fin[1]?`둘 다 저장했고 아무도 덮이지 않았어요. ${S.miss?`한 번 거절된 덕분이에요.`:"이번에는 겹치지 않았네요. 둘 다 먼저 열고 저장해 보세요."}`:S.say}</p>`; },
       r:`낙관적 잠금이라고 해요. 겹치는 일이 드물 때 좋아요. 자주 겹치면 다시 하느라 더 느려질 수 있어요.`,
       scene:S=>{ const lp=[0,1].map(i=>part("laptop","lp"+i,-220,i?110:-110,{w:104,d:76,h:80,ui:S.see[i]||S.fin[i]?"x":"wait",text:S.fin[i]?"완료":S.see[i]?S.see[i]+"판":"",fs:20})), d=part("doc","art",160,0,{w:92,d:30,h:120,m:"sun"}); return {B:[...lp,d],L:[...lp.map((p,i)=>above(p,S.fin[i]?NM[i]+": 저장함":S.see[i]&&S.see[i]!==S.ver?NM[i]+": 옛 판이에요":NM[i],{tone:S.fin[i]?"ok":S.see[i]&&S.see[i]!==S.ver?"bad":"mute"})),above(d,S.ver+"판",{tone:"sun"}),under(d,"가게 소개 글")],W:lp.map((p,i)=>({...link(p,d,{at:-20}),tone:S.see[i]&&!S.fin[i]?(S.see[i]===S.ver?"sun":"cut"):"road"}))}; }},
      {n:"얼마나 나눌까",k:"직접 해보기",h:"칸막이 높이를 골라요",
       b:`<p>동시에 하는 일을 얼마나 떼어 놓을지가 <b>격리 수준</b>이에요. 높으면 안전하지만 기다리거나 거절되는 일이 늘어요.</p>`,
       c:S=>ctl(picks("어떤 장면?","cs",CASE,S.cs)+GAP+picks("격리 수준","lv",LEVEL,S.lv))+`<p>${TELL[S.cs][S.lv]}</p>`,
       r:`PostgreSQL은 ‘낮게’, MySQL은 ‘중간’이 기본이에요. 자세한 규칙은 제품마다 조금 달라요.`,legend:EX,
       scene:S=>{ const ok=SAFE[S.cs][S.lv], w=[0,1].map(i=>part("person","who"+i,-110,i?100:-100,{h:72,w:46,d:46,m:i?"sun":"acc"})), wl=part("bar","wall",-110,0,{w:210,d:16,h:[22,52,86][S.lv],m:"steel",grow:1}), x=S.cs===2?part("sheet","ob",170,0,{w:170,h:120,rows:[["당직"],[ok?"가온 (거절)":"가온 빠짐"],["새봄 빠짐"]],bad:ok?[]:[1,2],hi:ok?[1]:[]}):part("sheet","ob",170,0,{w:170,h:120,rows:[["읽은 재고"],[S.cs?"처음: 10개":"확정: 10개"],[S.cs?`다시: ${ok?10:8}개`:"고치는 중: 숨김"]],bad:ok?[]:[2],hi:ok?[1,2]:[1]}); return {B:[w[0],wl,w[1],x],L:[above(w[0],"가온",{tone:"mute"}),under(w[1],"새봄"),under(x,["재고","재고","당직표"][S.cs]),above(x,ok?"막아 줬어요":"문제가 생겼어요",{tone:ok?"ok":"bad"})],V:[[-110,0,150]]}; }}
    ]};
})();

const FILES=(()=>{
  const span=s=>s>=172800?num1(Math.round(s/8640)/10).replace("약 ","")+"일":s>=5400?(s/3600).toFixed(1)+"시간":s>=600?Math.round(s/60)+"분":s>=10?Math.round(s)+"초":s>=1?s.toFixed(1)+"초":s<.01?"0.01초 미만":s.toFixed(2)+"초";
  const db=(e,h)=>10**e*(h?200:2e6+200);
  const OBJ=["봄/꽃.jpg","봄/비.jpg","여름/바다.jpg","여름/수박.jpg"], TODO=[["이름으로 꺼내기","긴 이름을 대면 바로 하나가 나와요. 파일이 몇억 개여도 같아요."],["새 파일로 바꾸기","같은 이름으로 다시 올리면 <b>통째로</b> 바뀌어요. 옛 판을 남기게 정해 둘 수도 있어요."],["가운데만 고치기","객체는 가운데 몇 글자만 고칠 수 없어요. 내려받아 고친 뒤 <b>다시 올려야</b> 해요."],["‘봄’ 폴더 열기","진짜 폴더는 없어요. 이름이 <b>‘봄/’으로 시작하는 것</b>을 골라 보여 줄 뿐이에요."]];
  // 500MB를 초당 5MB로 올려요. 평균 1분에 한 번 끊기고, 조각마다 0.1초가 더 들어요
  const PART=[1,5,20,100,500], upload=memo(k=>{ const r=rng(77), size=PART[k], n=500/size, need=size/5+.1; let time=0, sent=0; const T=400; for(let t=0;t<T;t++) for(let i=0;i<n;i++){ for(;;){ const cut=expo(r,60); if(cut>=need){ time+=need; sent+=size; break; } time+=cut; sent+=Math.max(0,cut-.1)*5; } } return {time:time/T,extra:sent/T-500}; });
  const PPL=[10,50,100,250,1000], LINE=1250;
  const SIZE=[["작은 그림",200],["목록용",800],["화면 가득",1600],["원본",4000]], kb=w=>w*w*.75*.3, sec30=i=>30*kb(SIZE[i][1])/2.5e6;
  const DATA=[[1,0,1,1],[0,1,1,0],[1,1,0,1]], SUM=seq(4,j=>DATA[0][j]^DATA[1][j]^DATA[2][j]), RAW=[...DATA,SUM], NAME=["조각 1","조각 2","조각 3","덤 조각"];
  const CODE=[["세 벌 복사",1,2],["4 + 덤 2",4,2],["10 + 덤 4",10,4]];
  // 한 달이 지날 때마다 덜 봐요. 36달 동안 1GB에 드는 값
  const HOT=25, COLD=5, TAKE=30, look=m=>2*Math.exp(-m/1.5), bill=t=>{ let s=0; for(let m=0;m<36;m++) s+=m<t?HOT:COLD+TAKE*look(m+.5); return s; }, best=seq(13,i=>i).reduce((a,b)=>bill(b)<bill(a)?b:a,0);
  const store=(o={})=>part("drawers","st",220,0,{m:"teal",w:140,d:70,h:130,...o});
  return {id:"files",title:"사진과 파일",sub:"크고 잘 안 바뀌는 것은 데이터베이스 말고 다른 곳에 담아요.",legend:EX,key:"객체 저장소 object storage S3 멀티파트 업로드 presigned URL 썸네일 이레이저 코딩 erasure coding 콜드 스토리지 수명 주기",
    init:()=>({step:0,e:6,h:0,td:0,pt:2,pp:2,way:0,sz:3,bad:0,cd:0,f:0,mv:2}),
    goals:[["사진을 밖에 두는 까닭",0],["객체 저장소의 규칙",1],["조각내어 이어 올리기",2],["서버를 거치지 않고 올리기",3],["여러 크기 만들어 두기",4],["적은 자리로 고장 견디기",5],["오래된 파일 옮기기",7]],
    hud:S=>[
      ()=>[["데이터베이스 크기",bytes(db(S.e,S.h)),0],["통째로 베끼는 시간",span(db(S.e,S.h)/2e8),1]],
      ()=>[["담긴 객체","4개",0],["이 일은",S.td===2?"못 해요":"돼요",1]],
      ()=>[["올리는 시간",span(upload(S.pt).time),1],["다시 보낸 양",num(upload(S.pt).extra)+"MB",0]],
      ()=>[["서버를 지나는 양",S.way?"주소만":`초당 ${num(PPL[S.pp]*5)}MB`,1],["서버 선",S.way?"한가해요":PPL[S.pp]*5>=LINE?"꽉 찼어요":`${PPL[S.pp]*5/LINE*100}% 참`,0]],
      ()=>[["사진 한 장",bytes(kb(SIZE[S.sz][1])),0],["30장 뜨는 시간",span(sec30(S.sz)),1]],
      ()=>[["망가진 디스크",S.bad?NAME[S.bad-1]:"없음",0],["원본",S.bad?"계산해서 살렸어요":"그대로예요",1]],
      ()=>[["100TB를 담으려면",num((CODE[S.cd][1]+CODE[S.cd][2])/CODE[S.cd][1]*100)+"TB",1],["견디는 고장",CODE[S.cd][2]+"대까지",0]],
      ()=>[["옮기는 때",S.mv?S.mv+"달 뒤":"바로",0],["3년 동안 1GB에",num(bill(S.mv))+"원",1]]][S.step](),
    steps:[
      {n:"사진은 어디에",k:"직접 해보기",h:"책장에 냉장고를 넣지 마세요",
       b:`<p>데이터베이스는 작은 줄을 빨리 찾는 책장이에요. 사진은 한 장이 2MB, 글 한 줄보다 만 배쯤 커요. 사진은 <b>밖에</b> 두고 <b>주소만</b> 적어요.</p>`,
       c:S=>ctl(picks("담는 방법","h",["사진째로","주소만"],S.h)+range("사진 수","e",S.e,4,8,1,big(10**S.e)+"장","1만","1억"))+`<p>${S.h?`주소만 적으니 <b>${bytes(db(S.e,1))}</b>예요. 베끼고 옮기기가 가벼워요.`:`<b>${bytes(db(S.e,0))}</b>예요. ${S.e>5?"안전하게 한 벌 베껴 두는 데만 한참 걸려요.":"아직은 버틸 만하지만 금방 불어나요."}`}</p>`,
       r:`작은 그림 몇 장뿐이라면 함께 담아도 괜찮아요. 양이 늘 것 같으면 처음부터 나눠요.`,legend:"사진 2MB, 한 줄 200바이트, 1초에 200MB 베끼기로 계산했어요.",
       scene:S=>{ const n=S.h?2:S.e-1, d=part("db","db",-100,0,{n,h:n*27,w:S.h?92:110,d:S.h?92:110,st:!S.h&&S.e>6?"busy":"ok"}), p=seq(6,i=>part("monitor","ph"+i,S.h?190+(i%2)*104:120+(i%2)*104,-110+Math.floor(i/2)*110,{w:84,d:40,h:72,icon:"photo",delay:i*40})); return {B:[d,...p],L:[above(d,S.h?"주소만":"사진까지",{tone:S.h?"ok":"bad"}),under(d,"데이터베이스"),above(p[0],S.h?"사진 저장소":"들어갈 사진",{tone:"mute"})],W:[{p:S.h?[[-34,0,2],[130,0,2]]:[[70,0,2],[-34,0,2]],tone:"road",arrow:1}],V:[[-100,0,190]]}; }},
      {n:"객체 저장소",k:"직접 해보기",h:"긴 이름표가 붙은 큰 창고",
       b:`<p><b>객체 저장소</b>는 이름과 파일을 짝지어 통째로 맡기는 창고예요. 자리가 모자랄 걱정이 거의 없고, 복사본도 알아서 만들어요.</p>`,
       c:S=>ctl(picks("해 보기","td",TODO.map(t=>t[0]),S.td))+`<p>${TODO[S.td][1]}</p>`,
       r:`아마존 S3가 널리 알려졌어요. 다른 회사들도 비슷한 창고를 빌려줘요.`,
       scene:S=>{ const p=part("pad","wh",40,0,{w:420,d:290,h:10}), hot=[[0],[1],[2],[0,1]][S.td], B=OBJ.map((t,i)=>part("pack","ob"+i,-65+(i%2)*210,-72+Math.floor(i/2)*140,{z:10,w:86,d:70,h:hot.includes(i)?66:46,m:hot.includes(i)?["sun","green","bad","sun"][S.td]:"card"})); return {B:[p,...B],L:[...B.map((b,i)=>({...under(b,OBJ[i]),id:"on"+i,dy:62,tone:hot.includes(i)?(S.td===2?"bad":"sun"):"mute"})),above(B[hot[0]],["여기 있어요","새 파일로","고칠 수 없어요","‘봄/’으로 시작"][S.td],{tone:S.td===2?"bad":"ok"})]}; }},
      {n:"조각내기",k:"직접 해보기",h:"끊겨도 그 조각만 다시 보내요",
       b:`<p>500MB 영상을 휴대폰으로 올려요. 평균 1분에 한 번 끊긴대요. 통째로 보내면 끊길 때마다 <b>처음부터</b>예요. 조각내면 어떨까요?</p>`,
       c:S=>{ const u=upload(S.pt); return ctl(range("조각 크기","pt",S.pt,0,4,1,S.pt===4?"통째로 500MB":PART[S.pt]+"MB","1MB","통째로"))+`<p>평균 <b>${span(u.time)}</b> 걸리고 ${num(u.extra)}MB를 헛되이 다시 보내요. ${S.pt===0?"헛수고는 거의 없지만 조각 500개를 챙기는 데 시간이 들어요.":S.pt===4?"99%에서 끊겨도 처음부터예요.":S.pt===3?"끊기면 많게는 100MB를 다시 보내요.":"끊겨도 잃는 게 적어요."}</p>`; },
       r:`이걸 멀티파트 업로드라고 해요. 다 도착하면 저장소가 조각을 이어 붙여요. 여러 조각을 나란히 보낼 수도 있어요.`,legend:"초당 5MB, 조각마다 0.1초가 더 든다고 보고 400번씩 올려 본 평균이에요.",
       scene:S=>{ const u=upload(S.pt), p=part("phone","me",-300,0,{icon:"play"}), n=[12,10,8,5,1][S.pt], cut=Math.floor(n*.6), w=300/n, B=seq(n,i=>part("pack","pc"+i,-160+(i+.5)*w,0,{z:34,w:Math.max(14,w-(n>1?6:0)),d:38,h:32,m:i>n-1-cut?"green":i===n-1-cut?"bad":"card",delay:i*20})), b=part("belt","bt",-10,0,{w:330}); return {B:[p,b,...B,store({open:5})],L:[under(p,"휴대폰"),above(B[n-1-cut],n>1?"이것만 다시":"처음부터 다시",{tone:"bad"}),under(store(),"객체 저장소"),{id:"tm",x:-10,y:0,z:0,dy:140,text:`평균 ${span(u.time)}`,tone:u.time<115?"ok":"sun"}],W:[]}; }},
      {n:"바로 올리기",k:"직접 해보기",h:"서버는 허락만 해 줘요",
       b:`<p>큰 파일이 서버를 거치면 서버 선이 꽉 차요. 대신 서버는 <b>미리 서명된 주소</b>만 줘요. 휴대폰은 그 주소로 저장소에 바로 올려요.</p>`,
       c:S=>ctl(picks("올리는 길","way",["서버를 거쳐","저장소로 바로"],S.way)+range("동시에 올리는 사람","pp",S.pp,0,4,1,num(PPL[S.pp])+"명","10명","1,000명"))+`<p>${S.way?"서버는 짧은 주소만 만들어요. <b>몇 명이 와도</b> 영상은 서버를 안 지나가요.":PPL[S.pp]*5>=LINE?`초당 ${num(PPL[S.pp]*5)}MB가 몰려요. 선은 초당 1,250MB까지라 <b>다른 요청까지</b> 막혀요.`:"서버가 받아서 다시 보내요. 사람이 늘면 금방 차요."}</p>`,
       r:`주소에는 파일 이름과 끝나는 때가 들어 있고 도장이 찍혀 있어요. 고치면 안 통하고, 정한 때가 지나면 못 써요.`,legend:"한 사람이 초당 5MB, 서버 선 10Gbps(초당 1,250MB)로 잡은 예시예요.",
       scene:S=>{ const full=!S.way&&PPL[S.pp]*5>=LINE, u=part("crowd","us",-260,60,{w:130,d:110,n:[3,5,7,9,12][S.pp]}), s=part("server","sv",-20,-140,{m:"acc",st:full?"bad":S.way||S.pp<2?"ok":"busy"}), t=part("drawers","st",210,60,{m:"teal",w:140,d:70,h:120}); return {B:[u,s,t],L:[under(u,num(PPL[S.pp])+"명"),above(s,S.way?"주소만 줘요":full?"선이 꽉 찼어요":"받아서 다시 보내요",{tone:S.way?"ok":full?"bad":"sun"}),under(t,"객체 저장소")],W:S.way?[{...link(u,s,{turn:"y"}),tone:""},{...link(u,t),flow:go2(1.1,"green",4),arrow:1}]:[{...link(u,s,{turn:"y"}),flow:go2(1.4-S.pp*.15,"bad",2+S.pp)},{...link(s,t,{turn:"x"}),flow:go2(1.4-S.pp*.15,"bad",2+S.pp)}]}; }},
      {n:"여러 크기",k:"직접 해보기",h:"작은 화면에는 작은 사진을",
       b:`<p>휴대폰 목록에 원본을 보내면 데이터도 시간도 아까워요. 올린 뒤에 <b>여러 크기</b>로 미리 줄여 두고, 자리에 맞는 걸 보내요.</p>`,
       c:S=>ctl(picks("목록에 보낼 사진","sz",SIZE.map(s=>s[0]),S.sz))+`<p>가로 ${num(SIZE[S.sz][1])}칸이면 한 장에 ${bytes(kb(SIZE[S.sz][1]))}예요. 30장이 뜨는 데 <b>${span(sec30(S.sz))}</b> 걸려요. ${["빠르지만 크게 보면 흐려요.","목록에는 이 정도가 알맞아요.","한 장씩 볼 때 쓰면 좋아요.","아무리 기다려도 작은 칸에서는 티가 안 나요."][S.sz]}</p>`,
       r:`작은 사진 세 장을 더 두어도 원본의 5분의 1쯤 자리만 더 들어요. 줄이는 일은 답을 먼저 준 뒤 뒤에서 해요.`,legend:"점 하나에 0.3바이트, 초당 2.5MB(20Mbps)로 받는다고 계산했어요.",
       scene:S=>{ const X=[-270,-170,-40,140], Z=[[44,40],[70,62],[110,96],[170,146]], B=SIZE.map(([t],i)=>part("monitor","sz"+i,X[i],-30,{w:Z[i][0],h:Z[i][1],d:44,icon:"photo",c:i===S.sz?"#ffc94d":"#7cc4ff",hit:["sz",i]})), p=part("phone","me",X[S.sz]+40,150,{list:4,w:54,h:100}); return {B:[...B,p],L:[above(B[S.sz],SIZE[S.sz][0]+" "+bytes(kb(SIZE[S.sz][1])),{tone:S.sz===3?"bad":"sun"}),under(p,span(sec30(S.sz)),{tone:sec30(S.sz)>5?"bad":"ok"})],W:[{p:[[X[S.sz]+20,8,2],[X[S.sz]+20,126,2]],tone:"road",flow:go2(S.sz===3?3:1,S.sz===3?"bad":"green",2)}],V:[[-250,190,0],[200,190,0]]}; }},
      {n:"덤 조각",k:"직접 해보기",h:"하나를 잃어도 계산으로 되살려요",
       b:`<p>파일을 셋으로 나누고 <b>덤 조각</b>을 하나 만들어요. 세로로 1이 <b>짝수 개</b>가 되게 덤을 채워요. 디스크를 하나 망가뜨려 보세요.</p>`,
       c:S=>ctl(picks("망가뜨릴 디스크","bad",["없음",...NAME.map(n=>n.replace("조각 ",""))].map((t,i)=>i&&i<4?t+"번":t),S.bad))+`<p>${S.bad?`첫 칸에 남은 1은 ${RAW.filter((_,i)=>i!==S.bad-1).reduce((a,r)=>a+r[0],0)}개예요. 짝수가 되려면 빈칸은 <b>${RAW[S.bad-1][0]}</b>이어야 해요. 이렇게 네 칸을 다 채우면 ${RAW[S.bad-1].join("")}!`:"첫 칸을 세로로 더하면 1, 0, 1, 0. 1이 두 개라 짝수예요."}</p>`,
       r:`이 생각을 넓혀 덤을 여러 개 만드는 방법이 이레이저 코딩이에요. 덤 수만큼 잃어도 되살릴 수 있어요.`,legend:SIM,
       scene:S=>{ const y=i=>-160+i*106, B=RAW.flatMap((r,i)=>{ const dead=i===S.bad-1; return [part("db","dk"+i,-170,y(i),{w:70,d:70,h:44,n:2,st:dead?"off":"ok",m:i===3?"sun":"violet"}),part("strip","bt"+i,70,y(i),{w:232,d:46,h:38,fs:22,cells:r,ms:r.map(v=>dead?"green":i===3?"sun":v?"acc":"white")})]; }); return {B,L:RAW.map((_,i)=>({id:"nm"+i,x:235,y:y(i),z:20,dy:0,text:i===S.bad-1?"되살림":NAME[i],tone:i===S.bad-1?"ok":i===3?"sun":"mute"})),W:RAW.map((_,i)=>({...link(B[i*2],B[i*2+1]),tone:i===S.bad-1?"cut":"road"}))}; }},
      {n:"자리 견주기",k:"직접 해보기",h:"복사 세 벌과 덤 조각, 무엇이 나을까",
       b:`<p>100TB를 안전하게 담아요. <b>세 벌 복사</b>는 간단하고, <b>덤 조각</b>은 자리를 덜 써요. 디스크를 몇 대 고장 내 보세요.</p>`,
       c:S=>{ const [,k,m]=CODE[S.cd], ok=S.f<=m; return ctl(picks("방법","cd",CODE.map(c=>c[0]),S.cd)+range("고장 난 디스크","f",S.f,0,5,1,S.f+"대","0대","5대"))+`<p>${(k+m)*100/k===300?"세 벌이라 300TB가 들어요.":`자리는 ${(k+m)*100/k}TB면 돼요.`} ${!S.f?`${m}대까지 고장 나도 버텨요.`:S.f>=k+m?"모두 고장 나서 <b>잃어버렸어요.</b>":ok?(k>1?`남은 조각 ${k}개를 모아 되살려요.`:"남은 한 벌을 베끼면 돼요."):`덤보다 많이 고장 나서 <b>잃어버렸어요.</b>`}</p>`; },
       r:`덤 조각은 되살릴 때 여러 대를 읽고 계산해야 해요. 그래서 자주 고치는 작은 것은 복사, 큰 파일은 덤 조각을 많이 써요.`,legend:SIM,
       scene:S=>{ const [,k,m]=CODE[S.cd], n=k+m, c=S.cd===2?5:3, sp=S.cd===2?100:116, B=seq(n,i=>part("db","dk"+i,(i%c-(c-1)/2)*sp,(Math.floor(i/c)-(Math.ceil(n/c)-1)/2)*sp,{w:76,d:76,h:56,n:2,m:k>1&&i>=k?"sun":"violet",st:i<S.f?"bad":"ok",delay:i*25})), ok=S.f<=m; return {B,L:[above(B[0],ok?(S.f?"되살릴 수 있어요":"모두 멀쩡해요"):"되살릴 수 없어요",{tone:ok?(S.f?"ok":"mute"):"bad"}),under(B[n-1],k>1?"노랑은 덤 조각":"똑같은 세 벌",{tone:k>1?"sun":"mute"})]}; }},
      {n:"싼 곳으로",k:"직접 해보기",h:"안 보는 사진은 창고 안쪽으로",
       b:`<p>사진은 올린 첫 주에 많이 보고, 갈수록 안 봐요. 안쪽 창고는 <b>맡기는 값이 싼 대신 꺼낼 때 돈</b>을 받아요. 언제 옮길까요?</p>`,
       c:S=>ctl(range("옮기는 때","mv",S.mv,0,12,1,S.mv?S.mv+"달 뒤":"바로","바로","12달"))+`<p>3년에 <b>${num(bill(S.mv))}원</b>이에요. ${S.mv<best?"너무 일찍 옮기면 자꾸 꺼내느라 돈이 더 들어요.":S.mv===best?"<b>가장 싼 때</b>예요. 꺼내는 값과 맡기는 값이 딱 균형을 이뤄요.":S.mv<6?"조금 늦었어요. 안 보는 사진이 비싼 자리에 있어요.":"너무 오래 비싼 자리에 두고 있어요."}</p>`,
       r:`옮기는 규칙은 저장소에 적어 두면 저절로 지켜져요. 아주 싼 곳은 꺼내는 데 몇 시간 걸리기도 해요.`,legend:"1GB 한 달에 25원과 5원, 안쪽에서 꺼내기 30원으로 잡은 예시예요.",
       scene:S=>{ const v=seq(13,bill), lo=Math.min(...v), hi=Math.max(...v), B=chart(v.map(x=>20+(x-lo)/(hi-lo)*150),{sp:46,w:36,d:60,id:"bl",lag:20,tone:i=>i===S.mv?"sun":i===best?"green":"acc"}); return {B,L:[above(B[S.mv],num(v[S.mv])+"원",{tone:S.mv===best?"ok":"sun"}),{id:"x0",x:-276,y:40,z:0,dy:44,text:"바로",tone:"mute"},{id:"x1",x:276,y:40,z:0,dy:44,text:"12달 뒤",tone:"mute"}]}; }}
    ]};
})();

const SEARCH=(()=>{
  const DOC=["매운 떡볶이 맛집","떡볶이 떡 만들기","매운 라면 끓이기","라면 맛집 지도","매운 떡볶이 라면"], post=memo(n=>{ const m={}; DOC.slice(0,n).forEach((d,i)=>d.split(" ").forEach(w=>(m[w]??=[]).push(i+1))); return m; });
  const TWO=["떡볶이","매운","라면","맛집"], both=(a,b,or)=>{ const m=post(5), A=m[TWO[a]], B=m[TWO[b]]; return or?[...new Set([...A,...B])].sort():A.filter(x=>B.includes(x)); };
  // 순위: 글 안의 비율(TF) × 드문 정도(IDF)
  const SHOP=["떡볶이 떡볶이 맛집 떡볶이 가게","매운 떡볶이 만들기","떡볶이 맛집 지도","떡볶이 국물 남기기","매운 라면 끓이는 방법 정리"], QRY=["매운 떡볶이","떡볶이 맛집"], words=SHOP.map(d=>d.split(" ")), df=w=>words.filter(d=>d.includes(w)).length, idf=w=>Math.log(SHOP.length/df(w));
  const score=(q,m)=>words.map(d=>QRY[q].split(" ").reduce((s,w)=>{ const c=d.filter(x=>x===w).length; return s+(m?c/d.length*idf(w):c); },0)), top=a=>a.map((v,i)=>[v,i]).sort((x,y)=>y[0]-x[0]||x[1]-y[1]).map(x=>x[1]);
  // 토막 내기: 띄어쓰기 / 두 글자씩 / 작은 사전에서 가장 긴 낱말부터
  const APPLE=["사과 먹기","사과를 샀다","풋사과 주스","이사과정 안내"], DIC=["사과","먹기","를","샀다","풋","주스","이사","과정","안내"];
  const cutUp=(d,k)=>d.split(" ").flatMap(w=>{ if(k===0) return [w]; if(k===1) return w.length<3?[w]:seq(w.length-1,i=>w.slice(i,i+2)); const o=[]; for(let i=0;i<w.length;){ const t=DIC.filter(x=>w.startsWith(x,i)).sort((a,b)=>b.length-a.length)[0]||w[i]; o.push(t); i+=t.length; } return o; });
  // 오타: 글자를 자음과 모음으로 풀어 몇 번 고치면 같아지는지 세요
  const MENU=["떡볶이","라볶이","라면","우동","김밥","순대"], jamo=s=>[...s].flatMap(c=>{ const n=c.charCodeAt(0)-0xAC00; return n<0||n>11171?[c]:["초"+Math.floor(n/588),"중"+Math.floor(n%588/28),...(n%28?["종"+n%28]:[])]; });
  // 받침 번호와 첫소리 번호가 같은 소리를 가리키도록 맞춰요
  const JONG=[0,0,1,,2,,,3,5,,,,,,,,6,7,,9,10,11,12,14,15,16,17,18], same=(a,b)=>a===b||a[0]!==b[0]&&/[초종]/.test(a[0])&&/[초종]/.test(b[0])&&(x=>x[0]==="종"?JONG[+x.slice(1)]:+x.slice(1))(a)===(x=>x[0]==="종"?JONG[+x.slice(1)]:+x.slice(1))(b);
  const dist=(a,b)=>{ const x=jamo(a), y=jamo(b), d=seq(x.length+1,i=>seq(y.length+1,j=>i&&j?0:i+j)); for(let i=1;i<=x.length;i++) for(let j=1;j<=y.length;j++) d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(same(x[i-1],y[j-1])?0:1)); return d[x.length][y.length]; };
  const typed=S=>[...S.q.trim()].slice(0,8).join(""), gaps=S=>MENU.map(m=>dist(typed(S),m));
  // 트라이: [글자, x, y, 부모, 여기서 끝나는 낱말의 인기]
  const TRIE=[["떡",-170,-100,-1,0],["라",-170,110,-1,0],["볶",0,-170,0,0],["국",0,-95,0,40],["집",0,-20,0,25],["면",0,60,1,80],["볶",0,135,1,0],["떼",0,210,1,60],["이",160,-170,2,90],["이",160,135,6,35]], spell=i=>(TRIE[i][3]<0?"":spell(TRIE[i][3]))+TRIE[i][0], PRE=["떡","떡볶","라","라볶"], under_=(i,r)=>i===r||(TRIE[i][3]>=0&&under_(TRIE[i][3],r));
  const node=p=>TRIE.findIndex((_,i)=>spell(i)===p), sug=p=>TRIE.map((t,i)=>[i,t[4]]).filter(([i,v])=>v&&under_(i,node(p))).sort((a,b)=>b[1]-a[1]);
  const NSH=[1,2,4,10,30,100], slow=n=>1-.99**n, took=n=>800/n;
  const cp0=S=>{ S.src=1; S.idx=1; S.que=0; S.lost=0; S.down=0; };
  const vsheet=(id,x,rows,o={})=>part("sheet",id,x,0,{rows,...o});
  return {id:"search",title:"검색",sub:"글에서 낱말을 찾는 대신, 낱말에서 글을 찾아요.",legend:SIM,key:"역색인 inverted index TF-IDF BM25 형태소 n-gram 오타 편집 거리 트라이 자동 완성 엘라스틱서치 scatter gather",
    init:()=>{ const S={step:0,n:2,wa:0,wb:1,or:0,qr:0,mt:0,cu:0,q:"떡복이",pr:0,md:0,sh:2}; cp0(S); return S; }, enter:S=>{ S.n=2; cp0(S); }, changed:(S,k)=>{ if(k==="md") cp0(S); },
    acts:{doc:S=>{ S.n=S.n>=5?1:S.n+1; }, say:(S,v)=>{ S.q=v; }, save:S=>{ if(S.src>=9){ cp0(S); return; } S.src++; if(S.md) S.down?S.que++:S.idx=S.src; else S.down?S.lost++:S.idx=S.src; }, down:S=>{ S.down=S.down?0:1; if(!S.down&&S.md){ S.idx=S.src; S.que=0; } }},
    goals:[["뒤집어 적는 역색인",0],["두 낱말이 겹치는 글",1],["드문 낱말에 더 큰 점수",2],["한국어 토막 내기와 오타",3],["자동 완성",5],["원본과 맞추고 나눠 찾기",6]],
    hud:S=>[
      ()=>[["글",S.n+"개",0],["역색인의 낱말",Object.keys(post(S.n)).length+"개",1]],
      ()=>[["다시 읽은 글","0개",0],["찾은 글",both(S.wa,S.wb,S.or).length+"개",1]],
      ()=>[["검색어",QRY[S.qr],0],["1등",top(score(S.qr,S.mt))[0]+1+"번 글",1]],
      ()=>{ const g=APPLE.map(d=>cutUp(d,S.cu).includes("사과")); return [["찾은 글",g.filter(Boolean).length+"개",1],["잘못 찾은 글",(g[3]?1:0)+"개",0]]; },
      ()=>{ const g=gaps(S), m=Math.min(...g); return [["가장 가까운 낱말",typed(S)?MENU[g.indexOf(m)]:"–",1],["다른 자모",typed(S)?m+"개":"–",0]]; },
      ()=>[["친 글자",PRE[S.pr],0],["첫 번째 추천",spell(sug(PRE[S.pr])[0][0]),1]],
      ()=>[["원본",S.src+"판",0],["검색",S.idx+"판",1]],
      ()=>[["조각마다",ms(took(NSH[S.sh])),0],["느린 조각을 만날 확률",pct(slow(NSH[S.sh])),1]]][S.step](),
    steps:[
      {n:"뒤집어 적기",k:"직접 해보기",h:"낱말마다 나온 글 번호를 적어요",
       b:`<p>글이 백만 개면 하나씩 열어 낱말을 찾을 수 없어요. 그래서 거꾸로, <b>낱말마다 나온 글 번호</b>를 적어 둬요. 이게 <b>역색인</b>이에요.</p>`,
       c:S=>ctl(act("doc",S.n>=5?"처음부터":`${S.n+1}번 글 넣기`))+`<p>${S.n}번 글 ‘${DOC[S.n-1]}’을 토막 내 <b>노란 줄</b>에 번호를 적었어요. ‘${DOC[S.n-1].split(" ")[0]}’의 줄에는 ${post(S.n)[DOC[S.n-1].split(" ")[0]].join(", ")}번이 있어요.</p>`,
       r:`글을 넣을 때 미리 품을 들여, 찾을 때 빨라지는 거예요.`,
       scene:S=>{ const m=post(S.n), k=Object.keys(m), hi=k.map((w,i)=>m[w].includes(S.n)?i+1:0).filter(Boolean), a=vsheet("docs",-180,[["번호","글"],...DOC.slice(0,S.n).map((d,i)=>[i+1,d])],{w:250,h:(S.n+1)*30,cols:[1,3.4],hi:[S.n],fs:15}), b=vsheet("inv",150,[["낱말","글 번호"],...k.map(w=>[w,m[w].join(", ")])],{w:190,h:(k.length+1)*27,cols:[1.2,1],hi,fs:15}); return {B:[a,b],L:[above(a,"글"),above(b,"역색인",{tone:"sun"})],W:[{...link(a,b),arrow:1}],V:[[150,0,250],[-180,0,190]]}; }},
      {n:"겹치는 글",k:"직접 해보기",h:"번호 목록 두 개를 견줘요",
       b:`<p>두 낱말을 함께 찾을 때도 글을 열지 않아요. 낱말마다 적힌 <b>번호 목록</b>을 꺼내서 겹치는 번호만 골라요.</p>`,
       c:S=>{ const r=both(S.wa,S.wb,S.or); return ctl(picks("첫 낱말","wa",TWO,S.wa)+GAP+picks("둘째 낱말","wb",TWO,S.wb)+GAP+picks("찾는 방법","or",["둘 다 있는 글","하나라도 있는 글"],S.or))+`<p>${r.length?`<b>${r.join(", ")}번 글</b>이 맞아요.`:"겹치는 번호가 없어요."} ${S.wa===S.wb?"같은 낱말이라 목록도 같아요.":r.length>2?"많이 나왔으니 이제 순서를 매겨야 해요.":""}</p>`; },
       scene:S=>{ const m=post(5), r=both(S.wa,S.wb,S.or), row=(id,y,has,c,h=38)=>part("strip",id,50,y,{w:300,d:50,h,fs:20,cells:[1,2,3,4,5],ms:[1,2,3,4,5].map(i=>has.includes(i)?c:"off")}), a=row("pa",-130,m[TWO[S.wa]],"acc"), b=row("pb",-20,m[TWO[S.wb]],"violet"), c=row("pc",130,r,"sun",50); return {B:[a,b,c],L:[{id:"na",x:-145,y:-130,z:19,dy:0,text:TWO[S.wa]},{id:"nb",x:-145,y:-20,z:19,dy:0,text:TWO[S.wb]},{id:"nc",x:-150,y:130,z:25,dy:0,text:S.or?"하나라도":"둘 다",tone:"sun"}],W:r.map(i=>({p:[[-130+i*60,8,2],[-130+i*60,102,2]],tone:"sun",arrow:1}))}; }},
      {n:"순위 매기기",k:"직접 해보기",h:"드문 낱말이 맞으면 더 반가워요",
       b:`<p>떡볶이 가게 글에서 ‘떡볶이’는 흔해서 힌트가 못 돼요. 글에서 차지하는 비율에 <b>드문 정도</b>를 곱해요. 이 점수가 <b>TF-IDF</b>예요.</p>`,
       c:S=>{ const s=score(S.qr,S.mt), t=top(s)[0]; return ctl(picks("검색어","qr",QRY,S.qr)+GAP+picks("점수","mt",["나온 횟수만","드문 낱말 더"],S.mt))+`<p>1등은 <b>${t+1}번 ‘${SHOP[t]}’</b>예요. ${S.qr===0?(S.mt?"둘 중 드문 ‘매운’이 있는 글이 올라왔어요.":"떡볶이만 세 번 적은 글이 이겼어요. 매운 건 없는데요."):S.mt?"‘맛집’이 든 짧은 글이 올라왔어요.":"횟수만 세면 되풀이한 글이 유리해요."}</p>`; },
       r:`요즘 검색 엔진은 이걸 다듬은 BM25를 많이 쓰고, 최신 글인지, 많이 봤는지도 함께 셈해요.`,
       scene:S=>{ const s=score(S.qr,S.mt), mx=Math.max(...s), t=top(s)[0], B=chart(s,{sp:118,w:78,d:78,unit:160/mx,id:"sc",lag:50,tone:i=>i===t?"sun":"acc"}); return {B,L:[...B.map((b,i)=>above(b,S.mt?s[i].toFixed(2):s[i]+"번",{tone:i===t?"sun":"mute"})),...B.map((b,i)=>under(b,`${i+1}번 글`))]}; }},
      {n:"토막 내기",k:"직접 해보기",h:"‘사과를’에서 ‘사과’를 찾으려면",
       b:`<p>한국어는 낱말에 ‘를, 이, 에서’가 붙어요. 띄어쓰기로만 자르면 ‘사과’를 찾을 때 <b>‘사과를’을 놓쳐요.</b></p>`,
       c:S=>ctl(picks("자르는 방법","cu",["띄어쓰기","두 글자씩","뜻 단위로"],S.cu))+`<p>${["‘사과’와 똑같은 토막은 하나뿐이에요. 두 개를 놓쳤어요.","모두 찾았지만 <b>‘이사과정’</b>까지 딸려 왔어요. 간단한 대신 헛것이 섞여요.","사전을 보고 뜻대로 잘라서 세 개를 딱 맞게 찾았어요. 새로 생긴 말은 사전에 넣어 줘야 해요."][S.cu]}</p>`,
       r:`뜻 단위로 자르는 일을 형태소 분석이라고 해요. 두 글자씩 자른 토막은 바이그램이에요.`,legend:"아홉 낱말짜리 작은 사전으로 실제로 잘랐어요.",
       scene:S=>{ const B=[], L=[]; APPLE.forEach((d,i)=>{ const t=cutUp(d,S.cu), hit=t.includes("사과"), y=-150+i*98, w=t.map(x=>28+x.length*22), W=w.reduce((a,b)=>a+b+8,-8); let x=-130; t.forEach((c,j)=>{ B.push(part("strip",`t${i}_${j}`,x+w[j]/2,y,{w:w[j],d:46,h:40,fs:19,cells:[c],m:c==="사과"?(i===3?"bad":"sun"):"white",delay:j*30})); x+=w[j]+8; }); L.push({id:"r"+i,x:-215,y,z:20,dy:0,text:hit?(i===3?"엉뚱해요":"찾음"):i===3?"안 나옴":"놓침",tone:hit?(i===3?"bad":"ok"):i===3?"ok":"bad"}); }); return {B,L,V:[[210,0,0],[210,150,0]]}; }},
      {n:"오타",k:"직접 해보기",h:"조금 틀려도 알아들어요",
       b:`<p>글자를 자음과 모음으로 풀고, <b>몇 개를 고치면</b> 메뉴와 같아지는지 세요. 이걸 <b>편집 거리</b>라고 해요. 마음대로 틀려 보세요.</p>`,
       c:S=>{ const g=gaps(S), m=Math.min(...g), t=esc(typed(S)); return ctl(editor("검색어","q",S.q,1))+chips("이렇게 쳐 볼까요?","say",["떡복이","떡뽁이","나면","김빱"])+`<p style="margin-top:12px">${!t?"글자를 넣어 보세요.":m===0?`${josa(t,"은","는")} 메뉴에 그대로 있어요.`:m<3?`‘${t}’에서 <b>${m}개</b>만 고치면 돼요. ${josa(MENU[g.indexOf(m)],"을","를")} 찾으시나요?`:`가장 가까운 것도 ${m}개나 달라요. 이럴 땐 묻지 않는 게 나아요.`}</p>`; },
       r:`짧은 낱말은 한두 개만 달라도 뜻이 바뀌어서, 길이에 따라 봐주는 정도를 다르게 해요.`,
       scene:S=>{ const g=gaps(S), m=Math.min(...g), B=chart(g.map(v=>Math.min(v,9)),{sp:106,w:70,d:70,unit:18,min:5,id:"ed",lag:30,tone:i=>g[i]===m&&m<3?"sun":"navy"}); return {B,L:[...B.map((b,i)=>above(b,g[i]+"개",{tone:g[i]===m&&m<3?"sun":"mute"})),...B.map((b,i)=>under(b,MENU[i],{tone:g[i]===m&&m<3?"ok":"mute"}))],V:[[0,0,150]]}; }},
      {n:"자동 완성",k:"직접 해보기",h:"글자 나무를 따라 내려가요",
       b:`<p>첫 글자가 같은 낱말은 길을 함께 써요. 이런 나무를 <b>트라이</b>라고 해요. 친 글자까지 내려간 뒤, 그 아래에서 인기 있는 낱말을 보여 줘요.</p>`,
       c:S=>{ const s=sug(PRE[S.pr]); return ctl(picks("여기까지 쳤어요","pr",PRE,S.pr))+`<p>${s.map(([i,v],j)=>`${j+1}위 <b>${spell(i)}</b> ${v}`).join(", ")}</p><p>${s.length>1?"숫자는 하루에 찾은 횟수예요.":"남은 길이 하나뿐이에요."}</p>`; },
       r:`글자를 칠 때마다 물어보니 아주 빨라야 해요. 마디마다 인기 낱말 몇 개를 미리 적어 두면 내려가서 뒤질 필요가 없어요.`,legend:EX,
       scene:S=>{ const r=node(PRE[S.pr]), path=new Set(), best=sug(PRE[S.pr])[0][0]; for(let i=r;i>=0;i=TRIE[i][3]) path.add(i); const B=TRIE.map(([c,x,y,p,v],i)=>part("strip","tr"+i,x,y,{w:54,d:18,h:48,fs:26,cells:[c],m:i===best?"green":path.has(i)?"sun":under_(i,r)?"acc":"white"})), t=part("phone","me",-310,5,{text:PRE[S.pr],fs:18}); return {B:[t,...B],L:[above(t,"추천: "+spell(best),{tone:"ok"})],W:[...TRIE.map(([,x,y,p],i)=>p<0?{p:[[-285,5,1],[-235,5,1],[-235,y,1],[x-30,y,1]],tone:path.has(i)?"sun":"road"}:{p:[[TRIE[p][1]+30,TRIE[p][2],1],[TRIE[p][1]+85,TRIE[p][2],1],[TRIE[p][1]+85,y,1],[x-30,y,1]],tone:path.has(i)?"sun":under_(i,r)?"acc":"road"})],V:[[250,0,0]]}; }},
      {n:"원본 따라가기",k:"직접 해보기",h:"고친 글이 검색에도 나타나게",
       b:`<p>원본은 데이터베이스에, 검색용 사본은 검색 저장소에 있어요. 원본을 고치면 사본도 따라와야 해요. 검색 서버를 <b>끈 채로</b> 고쳐 보세요.</p>`,
       c:S=>ctl(picks("맞추는 방법","md",["두 곳에 따로 쓰기","바뀐 기록 따라가기"],S.md)+GAP+act("save",S.src>=9?"처음부터":"글 고치기")+act("down",S.down?"검색 서버 켜기":"검색 서버 끄기",1))+`<p>${S.src===S.idx?"원본과 검색이 같은 판이에요.":S.md?`기록 ${S.que}개가 줄에서 기다려요. 켜지면 <b>밀린 것부터</b> 따라잡아요.`:S.down?"검색 쪽 쓰기가 실패했어요. 다시 해 줄 사람이 없어요.":`서버를 켰는데도 검색은 옛 ${S.idx}판이에요. <b>놓친 걸 아무도 몰라요.</b>`}</p>`,
       scene:S=>{ const w=part("laptop","me",-310,0,{w:96,d:72,h:74}), d=part("db","src",-80,S.md?0:-110,{}), x=part("drawers","idx",S.md?270:130,S.md?0:110,{w:110,d:56,h:104,m:S.down?"off":"card",open:S.down?-1:5}), q=S.md?[part("belt","bt",100,0,{w:170}),...seq(Math.min(S.que,4),i=>part("pack","q"+i,160-i*38,0,{z:34,w:30,d:30,h:24,m:"sun"}))]:[], same=S.src===S.idx; return {B:[w,d,x,...q],L:[under(w,"글쓴이"),above(d,`원본 ${S.src}판`),above(x,S.down?"꺼짐":`검색 ${S.idx}판`,{tone:S.down?"mute":same?"ok":"bad"}),...(S.md?[{id:"ql",x:100,y:0,z:0,dy:66,text:S.que?`밀린 기록 ${S.que}개`:"바뀐 기록",tone:S.que?"sun":"mute"}]:[])],W:S.md?[link(w,d),link(d,q[0])]:[link(w,d,{at:-200}),{...link(w,x,{at:-200}),tone:S.down?"cut":"road"}]}; }},
      {n:"나눠 묻기",k:"직접 해보기",h:"여러 대에 묻고 답을 모아요",
       b:`<p>글이 많으면 조각내어 여러 서버에 나눠 담아요. 물을 때는 <b>모두에게</b> 묻고, 저마다 고른 상위 10개를 모아 다시 순위를 매겨요.</p>`,
       c:S=>{ const n=NSH[S.sh]; return ctl(range("조각 수","sh",S.sh,0,5,1,n+"개","1개","100개"))+`<p>${n===1?"혼자 다 뒤지느라 800ms나 걸려요. 나눠 볼까요?":`조각마다 ${ms(took(n))}면 되지만, 하나라도 느리면 다 같이 기다려요. 느린 조각을 만날 확률이 <b>${pct(slow(n))}</b>예요.`} ${n>=30?"무작정 잘게 나누면 안 되는 까닭이에요.":""}</p>`; },
       r:`너무 늦는 조각은 빼고 답하거나, 같은 조각의 복사본에 한 번 더 물어서 기다림을 줄여요.`,legend:"혼자 뒤지면 800ms, 서버마다 100번에 1번 느려진다고 보고 계산했어요.",
       scene:S=>{ const n=NSH[S.sh], v=Math.min(n,10), c=v>4?2:1, r=Math.ceil(v/c), bad=slow(n)>.2, h=part("hub","hb",-190,0,{icon:"search"}), me=part("person","me",-330,0,{h:62}), B=seq(v,i=>part("server","sh"+i,60+(i%c)*140,(Math.floor(i/c)-(r-1)/2)*(r>4?84:104),{w:62,d:54,h:r>4?56:72,n:3,m:"acc",st:bad&&i===v-1?"busy":"ok",delay:i*25})); return {B:[me,h,...B],L:[under(h,"묻고 모으기"),{id:"cn",x:60+(c-1)*70,y:-(r-1)/2*(r>4?84:104),z:80,dy:-36,text:n>v?`${n}개 중 10개만 그렸어요`:`조각 ${n}개`,tone:"mute"},...(bad?[under(B[v-1],"늦어요",{tone:"bad"})]:[])],W:[link(me,h),...B.filter((_,i)=>i%c===0).map(b=>({...link(h,b,{at:-60}),flow:go2(1.4,"sun",1)}))]}; }}
    ]};
})();
