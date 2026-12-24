"use strict";
/* ═════════ 1장 복제와 읽기 늘리기 ═════════ */

// 새 부품: 작은 표(또는 문장)를 적어 세운 판. head 제목, rows 줄 글자, marks 줄 색(new|ok|bad|off)
ART.dbops1Table=(w,d,h,o)=>{
  const rows=o.rows||[], marks=o.marks||[], m=MAT[o.m||"acc"], hh=24, rh=(h-hh-6)/Math.max(1,rows.length);
  const col={new:"#fbe3b0",ok:"#cfeed8",bad:"#f6c4ba",off:"#dfe4ea"};
  let s=cube(0,0,0,w,d,h,MAT.white)+onF(0,h-hh,w,hh,d,m[1])+word(o.head||"","F",w/2,d,h-hh/2,14,"#fff");
  rows.forEach((t,i)=>{ const z=h-hh-(i+1)*rh; if(marks[i]) s+=onF(5,z+1,w-10,rh-2,d,col[marks[i]]); s+=word(t,"F",w/2,d,z+rh/2,13,"#23211d"); });
  return s;
};
SIZE.dbops1Table=[170,16,120];

const [PHYSREP,LOGREPL,BINLOG,SYNCMODE,LAGCALC,READSPLIT]=(()=>{

/* ───────── 함께 쓰는 도우미 ───────── */
const tbl=(id,x,y,head,rows,marks=[],o={})=>part("dbops1Table",id,x,y,{head,rows,marks,h:32+Math.max(1,rows.length)*22,...o});
const db=(id,x,y,o={})=>part("db",id,x,y,o);
const top=(b,text,tone="mute",dy=-32)=>above(b,text,{tone,dy});
const sz=v=>v<1000?Math.round(v)+"B":bytes(v);
const sec=v=>v<1?"1초 미만":v<120?Math.round(v)+"초":v<7200?Math.round(v/60)+"분":(Math.round(v/360)/10)+"시간";
// 골라서 판정하는 단계: items=[[짧은 이름,물음,정답 번호,풀이]]
const judgeInit=(k,n)=>({[k+"i"]:0,[k+"p"]:-1,[k+"a"]:Array(n).fill(-1)});
const judge=(S,k,items,opts)=>{ const i=S[k+"i"], a=S[k+"a"][i], it=items[i];
  return ctl(picks("무엇을 따져 볼까요?",k+"i",items.map((t,j)=>t[0]+(S[k+"a"][j]<0?"":S[k+"a"][j]===t[2]?" ✓":" ✗")),i)+picks(it[1],k+"p",opts,a))+`<p>${a<0?"골라 보면 까닭이 나와요.":(a===it[2]?"<b>맞아요.</b> ":"<b>다시 생각해 봐요.</b> ")+(a===it[2]?it[3]:"")}</p>`; };
const right=(S,k,items)=>items.filter((t,i)=>S[k+"a"][i]===t[2]).length;
const cards=(S,k,items,o={})=>{ const B=items.map((t,i)=>{ const a=S[k+"a"][i]; return part("doc",k+"c"+i,(i-(items.length-1)/2)*(o.sp||135),0,{w:70,d:20,h:i===S[k+"i"]?104:80,m:a<0?(i===S[k+"i"]?"sun":"white"):a===t[2]?"green":"bad"}); });
  return {B,L:B.map((b,i)=>i%2?under(b,items[i][0],{tone:i===S[k+"i"]?"sun":"mute"}):top(b,items[i][0],i===S[k+"i"]?"sun":"mute",-30)),V:[[0,0,170]]}; };
const lesson=(id,title,sub,key,init,goals,steps,extra={})=>({id,title,sub,legend:SIM,key,
  init:()=>({step:0,...JSON.parse(JSON.stringify(init))}),
  enter:extra.enter, acts:extra.acts||{},
  changed:(S,k)=>{ const m=k.match(/^(j\w+)p$/); if(m) S[m[1]+"a"][S[m[1]+"i"]]=S[k]; extra.changed?.(S,k); },
  goals, hud:S=>steps[S.step].hud(S), steps});

/* ───────── 같은 쓰기 네 개 (물리·논리 복제에서 함께 써요) ───────── */
const START=[[1,"김밥",3500],[2,"라면",4500],[3,"떡볶이",5000]];
const WR=[{t:"우동 추가",op:"i",row:[4,"우동",6000],say:"4번 우동 6000원 넣기"},{t:"김밥 값",op:"u",row:[1,"김밥",4000],say:"1번 값을 4000원으로"},{t:"라면 삭제",op:"d",row:[2],say:"2번 지우기"},{t:"우동 값",op:"u",row:[4,"우동",6500],say:"4번 값을 6500원으로"}];
const menu=n=>{ const r=START.map(x=>[...x]); WR.slice(0,n).forEach(w=>{ if(w.op==="i") r.push([...w.row]); else { const i=r.findIndex(x=>x[0]===w.row[0]); if(w.op==="d") r.splice(i,1); else r[i]=[...w.row]; } }); return r; };
const lines=r=>r.map(x=>x.join("  "));
const markLast=(r,n)=>r.map(x=>n&&WR[n-1].op!=="d"&&x[0]===WR[n-1].row[0]?"new":"");
// 물리 로그: [바꾼 곳, 끝 위치]. 위치는 쉬운 작은 수예요.
const WAL=[["표 4번 칸",110,0],["색인 새 열쇠",115,0],["표 1번 칸",125,1],["표 2번 칸",129,2],["표 4번 칸",139,3]];
const walDone=n=>WAL.filter((w,i)=>i<n);
const rowsDone=n=>{ let k=0; for(let i=0;i<WR.length;i++){ const last=WAL.map(w=>w[2]).lastIndexOf(i); if(n>last) k=i+1; } return k; };

/* ═════════ 1. 물리 복제 ═════════ */
const VER=["16","17"], KEEPGB=[1,10,100], DATA=[20,50,200,500,1000];
const copyCalc=gb=>{ const copy=gb*1000/200, made=copy*2, catchUp=made/(20-2); return {copy,made,catchUp}; };
const P1=lesson("physical-repl","물리 복제: 로그를 그대로 보내기","주가 적은 장부를 복제본이 한 줄씩 그대로 따라 해요.","physical streaming replication WAL LSN primary standby 복제 슬롯 basebackup",
  {sent:0,got:2,app:0,try:0,size:2,vp:1,vr:1,off:2,keep:1},
  [["원본과 복제본",0],["로그를 한 줄씩 재생",1],["로그 위치로 진도 재기",2],["똑같은 복사본과 읽기 전용",3],["처음 만들기",5],["버전과 끊김 대비",6]],
  [
  {n:"원본 복사",k:"개념",h:"장부를 따라 쓰는 사본을 둬요",legend:EX,
   b:`<p>가게 장부가 한 권이면 잃어버릴 때 끝이에요. 그래서 사본을 둬요. 원본이 <b>주(primary)</b>, 사본이 <b>복제본(replica)</b>이에요.</p><p>주는 바꾸기 전에 <b>WAL</b>(먼저 적는 로그)부터 써요. 이 로그를 보내면 돼요.</p>`,
   r:`WAL은 dbengine 앱의 그 로그예요. 복제의 큰 그림은 system·distsys 앱과 이어져요.`,
   hud:()=>[["주","1대",0],["복제본","1대",0]],
   scene:()=>{ const u=part("crowd","cr",-330,0,{n:6,w:120,d:100}), a=db("pri",-120,0,{text:"주"}), lg=part("doc","wal",40,0,{w:60,d:20,h:70,m:"sun"}), b=db("rep",220,0,{m:"teal",text:"복제"}); return {B:[u,a,lg,b],W:[{...link(u,a),flow:go2(1.6)},{...link(a,lg),flow:go2(1.2)},{...link(lg,b),flow:go2(1.2)}],L:[under(u,"손님"),top(a,"주(primary)",""),under(lg,"WAL"),top(b,"복제본")]}; }},
  {n:"한 줄씩",k:"직접 해보기",h:"로그를 한 줄씩 보내요",
   b:`<p>쓰기 네 개를 했더니 로그가 다섯 줄 생겼어요. 로그는 SQL이 아니라 <b>어느 칸을 어떻게 바꿨는지</b>를 적어요.</p>`,
   c:S=>ctl(act("send",S.sent<5?"로그 한 줄 보내기":"모두 보냈어요")+act("rewind","처음부터",1))+`<p>${!S.sent?"복제본은 아직 옛 모습이에요.":`방금 보낸 줄은 <b>${WAL[S.sent-1][0]}</b>(위치 ${WAL[S.sent-1][1]})이에요. ${S.sent===1?"색인 줄이 아직 안 왔어요.":S.sent===2?"추가 한 번에 표와 색인, 두 줄이 들었어요.":S.sent<5?"보낸 순서대로 재생해요.":"이제 주와 똑같아졌어요."}`}</p>`,
   r:`이렇게 로그를 그대로 재생하는 게 <b style="display:inline">물리 복제</b>예요. PostgreSQL의 스트리밍 복제가 대표예요.`,
   hud:S=>[["주의 로그 위치","139",0],["복제본이 재생한 곳",String(S.sent?WAL[S.sent-1][1]:100),1]],
   scene:S=>{ const n=rowsDone(S.sent), a=tbl("pt",-200,0,"주",lines(menu(4))), b=tbl("rt",200,0,"복제본",lines(menu(n)),markLast(menu(n),n),{m:"teal"}); const q=WAL.map((w,i)=>part("pack","w"+i,(i-2)*52,i<S.sent?-45:45,{text:String(w[1]),fs:14,m:i<S.sent?"card":"sun"})), pa={...a,x:-215,y:122}, rb={...b,x:45,y:-138}; return {B:[pa,...q,rb],L:[under(pa,"주의 메뉴"),under(rb,"복제본의 메뉴"),{id:"lg",x:0,y:0,z:28,dy:-130,text:`보낸 로그 ${S.sent} / 5줄`,tone:S.sent?"sun":"mute"}],V:[[0,0,170]]}; }},
  {n:"로그 위치",k:"직접 해보기",h:"번호로 어디까지 왔는지 알아요",
   b:`<p>로그 자리마다 번호가 있어요. PostgreSQL의 <b>LSN</b>이에요.</p>`,
   c:S=>{ const P=WAL[4][1], G=WAL[S.got][1], A=WAL[Math.min(S.app,S.got)][1]; return ctl(range("복제본이 받은 곳","got",S.got,0,4,1,String(G),"110","139")+range("복제본이 재생한 곳","app",S.app,0,4,1,String(A),"110","139"))+`<p>아직 못 받은 양 ${P} − ${G} = <b>${P-G}</b><br>받았지만 재생 전 ${G} − ${A} = <b>${G-A}</b></p><p>${P===A?"차이가 0이면 다 따라온 거예요.":P>G?"못 받은 부분은 주가 사라지면 잃을 수 있어요.":"받아 두었으니 재생만 하면 돼요."}</p>`; },
   r:`재생 위치는 받은 위치를 넘지 못해요.`,
   hud:S=>{ const A=WAL[Math.min(S.app,S.got)][1]; return [["주의 위치","139",0],["뒤처진 양",String(139-A),1]]; },
   scene:S=>{ const g=S.got, ap=Math.min(S.app,g), B=WAL.map((w,i)=>part("pack","w"+i,-180+i*90,0,{w:66,d:50,h:i<=ap?54:i<=g?40:26,text:String(w[1]),fs:16,m:i<=ap?"green":i<=g?"sun":"steel"})); return {B,L:[top(B[4],g===4?"주 139, 모두 받음":"주는 139까지","",-30),under(B[ap],`재생 ${WAL[ap][1]}`,{tone:"mute"}),...(g>ap&&g<4?[top(B[g],`받음 ${WAL[g][1]}`,"sun",-30)]:[])],V:[[0,0,120],[0,110,0]]}; }},
  {n:"똑같은 사본",k:"직접 해보기",h:"바이트까지 같은 복사본이에요",
   b:`<p>칸 번호까지 그대로 따라 해요. 그래서 표의 <b>저장 칸</b> 모습이 주와 같아져요. 색인도 함께 따라와요.</p>`,
   c:S=>{ const n=S.sent, diff=5-n; return ctl(range("재생한 로그","sent",S.sent,0,5,1,`${S.sent}줄`,"0줄","5줄"))+`<p>${diff?`아직 <b>${diff}줄</b>이 남아서 저장 칸이 주와 달라요.`:"주와 <b>한 칸도 다르지 않아요.</b> 통째 복사본이에요."} 색인 조각도 ${n>=2?"들어왔어요.":"아직이에요."}</p>`; },
   r:`표 하나만 골라 받을 수는 없어요. 데이터베이스 묶음 전체가 함께 따라와요.`,
   hud:S=>[["재생한 로그",`${S.sent} / 5줄`,0],["주와 같은가",S.sent===5?"똑같아요":"아직 달라요",1]],
   scene:S=>{ const slots=n=>{ const s=["1 김밥 3500","2 라면 4500","3 떡볶이 5000","4 (빈 칸)"]; if(n>=1) s[3]="4 우동 6000"; if(n>=3) s[0]="1 김밥 4000"; if(n>=4) s[1]="2 (지움 표시)"; if(n>=5) s[3]="4 우동 6500"; return s; }; const f=slots(5), r=slots(S.sent), a=tbl("pt",-170,0,"주의 저장 칸",f), b=tbl("rt",170,0,"복제본의 저장 칸",r,r.map((x,i)=>x===f[i]?"ok":"bad"),{m:"teal"}); return {B:[a,b],W:[{...link(a,b),flow:S.sent<5?go2(1.4):null}],L:[under(a,"주"),under(b,S.sent===5?"똑같아요":"빨간 줄이 달라요",{tone:S.sent===5?"ok":"bad"})],V:[[0,0,150]]}; }},
  {n:"읽기만",k:"직접 해보기",h:"복제본은 읽기만 돼요",
   b:`<p>복제본이 혼자 바꾸면 칸이 어긋나 다음 로그를 재생할 수 없어요. 그래서 쓰기는 거절해요.</p>`,
   c:S=>ctl(picks("복제본에 무엇을 시킬까요?","try",["메뉴 읽기","메뉴 넣기","색인 새로 만들기"],S.try))+`<p>${["읽기는 돼요. 손님 조회를 나눠 받을 수 있어요.","<b>거절돼요.</b> 쓰기는 주에게 보내야 해요.","<b>거절돼요.</b> 색인은 주에서 만들면 로그를 타고 따라와요."][S.try]}</p>`,
   r:`읽기를 받는 복제본을 PostgreSQL에서는 핫 스탠바이라고 불러요.`,
   hud:S=>[["부탁",["읽기","쓰기","색인 만들기"][S.try],0],["결과",S.try?"거절":"성공",1]],
   scene:S=>{ const u=part("laptop","me",-200,0,{ui:S.try?"err":"web"}), b=db("rep",100,0,{m:"teal",text:"복제",st:"ok"}), s=part("safe","lk",250,0,{icon:"lock",m:S.try?"bad":"steel"}); return {B:[u,b,s],W:[{...link(u,b,{}),flow:go2(1.2,S.try?"bad":"sun")}],L:[under(u,"앱"),top(b,S.try?"쓸 수 없어요":"여기 있어요",S.try?"bad":"ok"),under(s,"쓰기 잠김")]}; }},
  {n:"처음 만들기",k:"직접 해보기",h:"통째로 복사하고 로그를 이어요",
   b:`<p>새 복제본은 먼저 <b>전체 복사</b>를 떠요. 복사하는 동안 쌓인 로그를 그다음에 이어 재생해요.</p>`,
   c:S=>{ const gb=DATA[S.size], a=copyCalc(gb); return ctl(range("데이터 크기","size",S.size,0,4,1,gb>=1000?"1TB":gb+"GB","20GB","1TB"))+`<p>복사 <b>${sec(a.copy)}</b> → 그동안 로그 ${bytes(a.made*1e6)} 쌓임 → 따라잡기 <b>${sec(a.catchUp)}</b></p>`; },
   r:`복사 초당 200MB, 로그 초당 2MB, 재생 초당 20MB로 정한 예시예요. PostgreSQL은 pg_basebackup을 써요.`,
   hud:S=>{ const a=copyCalc(DATA[S.size]); return [["전체 복사",sec(a.copy),0],["준비까지",sec(a.copy+a.catchUp),1]]; },
   scene:S=>{ const a=db("pri",-220,0,{text:"주"}), k=S.size, c=part("pack","cp",0,-70,{w:50+k*14,d:46+k*8,h:36+k*12,text:"전체",m:"card"}), l=part("pack","lg",0,90,{w:40+k*8,d:36,h:28,text:"로그",m:"sun"}), b=db("rep",220,0,{m:"teal",text:"새"}); return {B:[a,c,l,b],W:[{...link(a,c,{turn:"y"}),flow:go2(2)},{...link(c,b,{turn:"x"}),flow:go2(2)},{...link(a,l,{turn:"y"}),flow:go2(1.2,"acc")},{...link(l,b,{turn:"x"}),flow:go2(1.2,"acc")}],L:[under(a,"주"),top(c,"① 통째 복사",""),under(l,"② 이어 재생",{tone:"mute"}),top(b,"새 복제본")]}; }},
  {n:"버전",k:"직접 해보기",h:"버전이 같아야 해요",
   b:`<p>저장 칸을 그대로 따라 하니, 칸의 <b>생김새</b>가 같아야 해요. 큰 버전이 다르면 모양이 달라질 수 있어요.</p>`,
   c:S=>ctl(picks("주의 큰 버전","vp",VER,S.vp)+picks("복제본의 큰 버전","vr",VER,S.vr))+`<p>${S.vp===S.vr?"둘이 같아서 로그를 그대로 재생할 수 있어요.":"<b>연결되지 않아요.</b> 큰 버전 올리기는 물리 복제만으로는 어려워요."}</p>`,
   r:`PostgreSQL은 큰 버전과 CPU 종류 같은 조건이 맞아야 해요. 작은 버전 차이는 보통 괜찮아요.`,
   hud:S=>[["버전",`${VER[S.vp]} → ${VER[S.vr]}`,0],["물리 복제",S.vp===S.vr?"돼요":"안 돼요",1]],
   scene:S=>{ const ok=S.vp===S.vr, a=part("server","sp",-170,0,{m:"acc"}), b=part("server","sr",170,0,{m:ok?"teal":"bad",st:ok?"ok":"bad"}); return {B:[a,b],W:[{...link(a,b),tone:ok?"road":"cut",flow:ok?go2(1.4):null}],L:[top(a,`주 ${VER[S.vp]}`,""),top(b,`복제본 ${VER[S.vr]}`,ok?"":"bad"),under(b,ok?"재생해요":"못 읽어요",{tone:ok?"ok":"bad"})]}; }},
  {n:"끊겼다면",k:"직접 해보기",h:"오래 끊기면 로그가 모자라요",
   b:`<p>주는 옛 로그를 조금만 남기고 지워요. 복제본이 돌아왔을 때 <b>필요한 로그가 없으면</b> 처음부터 복사해야 해요.</p>`,
   c:S=>{ const need=S.off*3600/1000, ok=need<=KEEPGB[S.keep]; return ctl(range("끊겨 있던 시간","off",S.off,1,24,1,S.off+"시간","1시간","24시간")+picks("주가 남겨 두는 로그","keep",KEEPGB.map(v=>v+"GB"),S.keep))+`<p>필요한 로그는 ${num1(need)}GB예요. ${ok?"남아 있어서 <b>이어 받아요.</b>":"일부가 지워져 <b>다시 전체 복사</b>예요."}</p>`; },
   r:`로그를 붙잡는 복제 슬롯도 있어요. 오래 끊기면 주의 디스크가 찰 수 있어 지켜봐야 해요.`,
   legend:"로그가 초당 1MB씩 쌓인다고 본 계산이에요.",
   hud:S=>[["필요한 로그",num1(S.off*3.6)+"GB",0],["결과",S.off*3.6<=KEEPGB[S.keep]?"이어 받기":"전체 복사",1]],
   scene:S=>{ const need=S.off*3.6, keep=KEEPGB[S.keep], ok=need<=keep, h=v=>14+Math.log10(1+v)*70, a=db("pri",-220,0,{text:"주"}), n=part("bar","nd",-20,0,{h:h(need),m:ok?"sun":"bad",grow:1}), k=part("bar","kp",110,0,{h:h(keep),m:"steel",grow:1}), b=db("rep",300,0,{m:"teal",text:"복제",st:ok?"ok":"bad"}); return {B:[a,n,k,b],L:[under(a,"주"),top(n,`필요 ${num1(need)}GB`,ok?"sun":"bad"),under(k,`남긴 ${keep}GB`,{tone:"mute"}),top(b,ok?"이어 받아요":"처음부터",ok?"ok":"bad")]}; }}
  ],{acts:{send:S=>{ S.sent=Math.min(5,S.sent+1); },rewind:S=>{ S.sent=0; }},enter:S=>{ S.sent=0; }});

/* ═════════ 2. 논리 복제 ═════════ */
const TB=[["메뉴",200],["주문",50000],["직원",5]], PUB=[["주문만",[1]],["메뉴와 주문",[0,1]],["셋 모두",[0,1,2]]], pubSum=k=>PUB[k][1].reduce((a,i)=>a+TB[i][1],0);
const UP=[["준비","새 버전 서버를 빈 채로 세우고 표 모양을 만들어요.",0],["첫 복사","지금 있는 줄을 한 번 베껴 가요.",1],["따라잡기","그 뒤에 바뀐 줄을 계속 받아요. 손님은 옛 서버를 써요.",2],["전환","잠깐 쓰기를 멈추고, 다 받은 것을 확인한 뒤 새 서버로 옮겨요.",3]];
const PICK2=[
  ["업그레이드","큰 버전을 올리며 옮겨야 해요",1,"논리 복제는 버전이 달라도 돼요."],
  ["똑같은 대기","장애 때 그대로 넘겨받을 사본",0,"저장 칸까지 같은 물리 복제가 어울려요."],
  ["표 하나","주문 표만 분석 서버로 보내요",1,"표를 골라 보낼 수 있어요."],
  ["색인 따로","분석용 색인을 더 만들래요",1,"구독 쪽은 쓰기가 돼서 색인을 만들 수 있어요."],
  ["DDL 그대로","표 모양 변경도 저절로 따라오길",0,"물리 복제는 로그째 따라와요."]];
const L1=lesson("logical-repl","논리 복제: 변경 내용 보내기","저장 칸 대신 ‘무슨 줄이 어떻게 바뀌었나’를 보내요.","logical replication publication subscription 기본 키 replica identity 업그레이드 충돌",
  {n:0,tb:1,up:0,same:0,pk:1,op:0,ddl:0,...judgeInit("jm",5)},
  [["줄 단위로 보내기",1],["표 골라 보내기",2],["버전 올리기에 쓰기",3],["충돌 조심하기",4],["기본 키의 역할",5],["물리와 비교하기",7]],
  [
  {n:"말로 옮기기",k:"개념",h:"칸 번호 말고 내용을 알려요",legend:EX,
   b:`<p>“3번 칸을 이렇게”가 아니라 “1번 메뉴 값이 4000원이 됐어”라고 알려요. 이게 <b>논리 복제</b>예요.</p><p>보내는 쪽에 <b>발행</b>, 받는 쪽에 <b>구독</b>을 만들어요.</p>`,
   r:`PostgreSQL은 WAL을 풀어 줄 단위 변경으로 바꿔 보내요. 설정을 켜야 해요(버전마다 달라요).`,
   hud:()=>[["보내는 것","바뀐 줄",0]],
   scene:()=>{ const a=db("pri",-220,0,{text:"주"}), d=part("doc","msg",0,0,{w:64,d:20,h:74,m:"sun"}), b=db("sub",220,0,{m:"green",text:"구독"}); return {B:[a,d,b],W:[{...link(a,d),flow:go2(1.3)},{...link(d,b),flow:go2(1.3)}],L:[top(a,"발행",""),under(d,"1번 값 → 4000"),top(b,"구독","")]}; }},
  {n:"따라가기",k:"직접 해보기",h:"INSERT·UPDATE·DELETE를 받아요",
   b:`<p>앞 레슨과 <b>같은 쓰기 네 개</b>예요. 이번에는 색인 이야기 없이 바뀐 줄만 와요. 색인은 구독 쪽이 알아서 고쳐요.</p>`,
   c:S=>ctl(act("next",S.n<4?`변경 ${S.n+1} 적용`:"모두 적용했어요")+act("zero","처음부터",1))+`<p>${S.n?`받은 말: <b>${WR[S.n-1].say}</b>. ${S.n===4?"물리 로그는 다섯 줄, 여기는 네 건이에요.":""}`:"구독 쪽은 처음 모습이에요."}</p>`,
   r:`구독 쪽은 저장 칸 배치가 주와 달라도 돼요. 내용만 맞으면 되니까요.`,
   hud:S=>[["받은 변경",`${S.n} / 4건`,1]],
   scene:S=>{ const a=tbl("pt",-200,0,"주",lines(menu(4))), b=tbl("rt",200,0,"구독",lines(menu(S.n)),markLast(menu(S.n),S.n),{m:"green"}), m=part("doc","msg",0,0,{w:56,d:18,h:60,m:S.n?"sun":"white"}); return {B:[a,m,b],W:[{...link(a,m),flow:S.n<4?go2(1.3):null},{...link(m,b),flow:S.n<4?go2(1.3):null}],L:[under(a,"주"),top(m,S.n?WR[S.n-1].t:"대기",S.n?"sun":"mute",-30),under(b,"구독")],V:[[200,0,150]]}; }},
  {n:"골라 보내기",k:"직접 해보기",h:"필요한 표만 보낼 수 있어요",
   b:`<p>분석 서버에는 주문 표만 있으면 될 수도 있어요. 하루 변경은 메뉴 200, 주문 50,000, 직원 5건이에요.</p>`,
   c:S=>ctl(picks("어느 표를 보낼까요?","tb",PUB.map(p=>p[0]),S.tb))+`<p>하루 <b>${num(pubSum(S.tb))}건</b>을 보내요. ${["분석에 쓸 것만 가볍게 보내요.","메뉴 이름까지 함께 분석할 수 있어요.","직원 정보도 나가요. 꼭 필요한지 따져요."][S.tb]}</p>`,
   r:`발행에 표를 적어요. 일부 줄이나 열만 고르는 기능은 버전마다 달라요.`,
   hud:S=>[["보내는 표",PUB[S.tb][1].length+"개",0],["하루 변경",num(pubSum(S.tb))+"건",1]],
   scene:S=>{ const on=i=>PUB[S.tb][1].includes(i), s=part("server","src",-200,0,{m:"acc",h:120}), v=TB.map((t,i)=>part("drawers","d"+i,20,(i-1)*140,{w:100,d:54,h:66,r:2,c:2,m:on(i)?"card":"off"})), b=db("sub",250,0,{m:"green",text:"구독"}); return {B:[s,...v,b],W:v.flatMap((x,i)=>[link(s,x,{at:-100}),{...link(x,b,{at:140}),tone:on(i)?"road":"cut",flow:on(i)?go2(i===1?.8:2):null}]),L:[under(s,"주"),...v.map((x,i)=>top(x,TB[i][0],on(i)?"sun":"mute",-28)),under(b,"구독")],V:[[20,-180,0],[20,180,0]]}; }},
  {n:"버전 올리기",k:"직접 해보기",h:"버전이 달라도 보낼 수 있어요",
   b:`<p>저장 모양이 달라도 내용은 통해요. 그래서 <b>큰 버전 올리기</b>에 자주 써요.</p>`,
   c:S=>ctl(picks("어느 단계인가요?","up",UP.map(u=>u[0]),S.up))+`<p>${UP[S.up][1]}</p>`,
   r:`번호 생성기(시퀀스) 값은 따라오지 않을 수 있어요. 전환 전에 맞추는지 확인해요.`,
   hud:S=>[["단계",UP[S.up][0],1],["손님이 쓰는 서버",S.up===3?"새 버전":"옛 버전",0]],
   scene:S=>{ const u=part("crowd","cr",-20,-170,{n:6,w:110,d:90}), a=part("server","old",-170,40,{m:S.up===3?"steel":"acc"}), b=part("server","new",170,40,{m:S.up===3?"acc":"green"}); return {B:[u,a,b],W:[{...link(a,b),flow:S.up===1?go2(.9,"sun",3):S.up===2?go2(1.8,"acc"):null},{...link(S.up===3?b:a,u,{turn:"y"}),flow:go2(2,"sun",1)}],L:[top(u,"손님"),under(a,"옛 버전",{tone:"mute"}),under(b,"새 버전",{tone:S.up===3?"sun":"mute"})]}; }},
  {n:"충돌",k:"직접 해보기",h:"구독 쪽에 쓸 때는 조심해요",
   b:`<p>구독 쪽은 쓰기가 돼요. 누가 거기에 직접 메뉴를 넣었다고 해요. 그 뒤 주에서 <b>4번 우동</b>이 오면요?</p>`,
   c:S=>ctl(picks("구독 쪽에서 직접 넣은 번호","same",["9번","4번"],S.same))+`<p>${S.same?"4번이 이미 있어 적용이 <b>멈춰요.</b> 고치기 전까지 뒤 변경도 밀려요.":"겹치지 않아 4번 우동이 잘 들어와요."}</p>`,
   r:`PostgreSQL은 이런 충돌이 나면 오류를 남기고 다시 시도해요. 사람이 겹친 줄을 정리해야 풀려요.`,
   hud:S=>[["구독 상태",S.same?"멈춤":"정상",1],["밀린 변경",S.same?"쌓이는 중":"0건",0]],
   scene:S=>{ const r=[...lines(START), S.same?"4  튀김  3000":"4  우동  6000", ...(S.same?[]:["9  튀김  3000"])], a=tbl("pt",-200,0,"주",lines(menu(1)),markLast(menu(1),1)), b=tbl("rt",200,0,"구독",r,S.same?["","","","bad"]:["","","","new",""],{m:"green"}); return {B:[a,b],W:[{...link(a,b),tone:S.same?"cut":"road",flow:S.same?null:go2(1.4)}],L:[under(a,"4번 우동 추가"),top(b,S.same?"4번이 겹쳐요":"잘 받았어요",S.same?"bad":"ok",-44)],V:[[0,0,190]]}; }},
  {n:"기본 키",k:"직접 해보기",h:"어느 줄인지 알아야 고쳐요",
   b:`<p>“값을 바꿔”라고 하려면 <b>어느 줄인지</b> 짚어야 해요. 보통 <b>기본 키</b>로 짚어요.</p>`,
   c:S=>ctl(picks("표에 기본 키가","pk",["없어요","있어요"],S.pk)+picks("주에서 하는 일","op",["INSERT","UPDATE","DELETE"],S.op))+`<p>${S.pk?"번호로 줄을 바로 찾아 적용해요.":S.op===0?"새 줄을 넣는 건 짚을 필요가 없어서 돼요.":"PostgreSQL에서는 <b>주에서 오류가 나요.</b> 줄을 짚을 방법이 없어서예요."}</p>`,
   r:`PostgreSQL은 ‘복제 식별자’를 전체 줄로 바꿀 수도 있어요. 대신 느려질 수 있어요.`,
   hud:S=>[["기본 키",S.pk?"있음":"없음",0],["결과",S.pk||!S.op?"돼요":"오류",1]],
   scene:S=>{ const ok=S.pk||!S.op, a=tbl("pt",-190,0,S.pk?"주 (번호 = 키)":"주 (키 없음)",S.pk?["1  김밥  3500","2  라면  4500"]:["김밥  3500","김밥  3500"],["",S.op===0?"":"new"]), k=part("safe","key",20,0,{icon:S.pk?"key":"x",m:ok?"steel":"bad"}), b=db("sub",200,0,{m:ok?"green":"bad",st:ok?"ok":"bad",text:"구독"}); return {B:[a,k,b],W:[{...link(a,k),flow:go2(1.3)},{...link(k,b),tone:ok?"road":"cut",flow:ok?go2(1.3):null}],L:[under(a,["INSERT","UPDATE","DELETE"][S.op]),under(k,S.pk?"키로 짚기":ok?"짚을 일 없음":"못 짚어요",{tone:ok?"mute":"bad"}),top(b,ok?"적용":"안 와요",ok?"ok":"bad")]}; }},
  {n:"모양 바꾸기",k:"직접 해보기",h:"표 모양 변경은 안 따라와요",
   b:`<p>주에 ‘설명’ 열을 더해요. 논리 복제는 줄만 보내고 <b>DDL</b>(표 모양 명령)은 보통 보내지 않아요. 순서를 골라 보세요.</p>`,
   c:S=>ctl(picks("어디에 먼저 열을 더할까요?","ddl",["주 먼저","구독 먼저"],S.ddl))+`<p>${S.ddl?"구독에 빈칸을 허용하는 열을 먼저 만들면, 새 줄이 와도 받을 수 있어요.":"새 열이 담긴 줄이 왔는데 구독에 자리가 없어 <b>적용이 멈춰요.</b>"}</p>`,
   r:`그래서 열 더하기는 보통 받는 쪽부터 해요. 지우기는 순서를 따로 따져야 해요.`,
   hud:S=>[["순서",S.ddl?"구독 → 주":"주 → 구독",0],["복제",S.ddl?"계속":"멈춤",1]],
   scene:S=>{ const a=tbl("pt",-190,0,"주",["번호 이름 설명","5  만두  새것"],["","new"]), b=tbl("rt",190,0,"구독",S.ddl?["번호 이름 설명","5  만두  새것"]:["번호 이름","(받을 자리 없음)"],S.ddl?["","ok"]:["","bad"],{m:"green"}); return {B:[a,b],W:[{...link(a,b),tone:S.ddl?"road":"cut",flow:S.ddl?go2(1.4):null}],L:[under(a,"열이 3개"),under(b,S.ddl?"열이 3개":"열이 2개",{tone:S.ddl?"ok":"bad"})],V:[[0,0,130]]}; }},
  {n:"짝짓기",k:"직접 해보기",h:"물리일까, 논리일까?",
   b:`<p>필요에 맞는 쪽을 골라요. <b>물리</b>는 통째로 똑같이, <b>논리</b>는 골라서 유연하게예요.</p>`,
   c:S=>judge(S,"jm",PICK2,["물리","논리"]),
   r:`둘을 함께 쓰기도 해요. 장애 대비는 물리, 분석 서버에는 논리처럼요.`,
   hud:S=>[["맞힌 것",`${right(S,"jm",PICK2)} / 5`,1]],
   scene:S=>cards(S,"jm",PICK2)}
  ],{acts:{next:S=>{ S.n=Math.min(4,S.n+1); },zero:S=>{ S.n=0; }},enter:S=>{ S.n=0; }});

/* ═════════ 3. binlog ═════════ */
const ROWS=[1,10,100,1000,10000,100000], RB=[100,200,1000];
const STMT=70, rowBytes=(n,b,kind)=>n*b*(kind===1?2:1);
const KIND=[["INSERT","INSERT INTO 주문 …",0],["UPDATE","UPDATE 주문 SET 상태='끝' …",1],["DELETE","DELETE FROM 주문 …",2]];
const DET=[
  ["고정 값","SET 값=5000 WHERE 번호=1",0,"적힌 값 그대로라 어디서나 같아요."],
  ["NOW()","SET 시각=NOW()",0,"MySQL은 문장의 시각도 함께 적어 보내서 같아요."],
  ["SYSDATE()","SET 시각=SYSDATE()",1,"실행하는 순간의 시계를 읽어 달라질 수 있어요."],
  ["UUID()","SET 코드=UUID()",1,"부를 때마다 새 값이 나와요."],
  ["LIMIT","DELETE … LIMIT 2 (정렬 없음)",1,"어느 줄이 먼저인지 정해지지 않아요."]];
// 정렬 없는 LIMIT: 두 서버가 줄을 읽는 순서가 다르면 지워지는 줄이 달라요
const ORDER=[[1,2,3,4,5,6],[3,1,5,2,6,4]];
const limitRun=(times,sorted,row)=>ORDER.map((o,s)=>{ const gone=(sorted||row?ORDER[0]:o).slice(0,times*2); return [1,2,3,4,5,6].filter(x=>!gone.includes(x)); });
const MIX=[["값 바꾸기","SET 값=5000 …",0],["UUID()","SET 코드=UUID()",1],["LIMIT","DELETE … LIMIT 2",1]];
const B1=lesson("binlog-format","MySQL binlog 형식","복제본에게 문장을 보낼까요, 바뀐 줄을 보낼까요?","binlog statement row mixed redo log InnoDB UUID SYSDATE",
  {nr:3,sent:0,kind:1,rb:1,n5:0,sorted:0,fmt:0,mx:0,...judgeInit("jd",5)},
  [["binlog가 하는 일",0],["문장 방식",1],["행 방식",2],["값이 갈라지는 문장",3],["혼합 방식",5],["크기 셈하고 고르기",6]],
  [
  {n:"두 장부",k:"개념",h:"MySQL에는 장부가 둘이에요",legend:EX,
   b:`<p><b>redo 로그</b>는 InnoDB가 사고 뒤 되살리려고 적어요. <b>binlog</b>는 서버가 바뀐 일을 적는 복제용 기록이에요.</p><p>복제본은 binlog를 받아 다시 실행해요.</p>`,
   r:`binlog는 백업 뒤의 일을 이어 되살릴 때도 써요. 켜짐·보관 기간은 설정과 버전마다 달라요.`,
   hud:()=>[["장부","2가지",0]],
   scene:()=>{ const s=part("server","my",-200,0,{m:"acc",h:120}), rd=part("drawers","redo",0,-110,{w:90,d:50,h:74,r:3,c:2}), bl=part("doc","bin",0,110,{w:66,d:20,h:80,m:"sun"}), b=db("rep",220,110,{m:"teal",text:"복제"}); return {B:[s,rd,bl,b],W:[{...link(s,rd),flow:go2(1.4,"acc")},{...link(s,bl),flow:go2(1.4)},{...link(bl,b),flow:go2(1.4)}],L:[under(s,"MySQL"),top(rd,"redo: 내 복구용"),under(bl,"binlog",{tone:"sun"}),under(b,"복제본")]}; }},
  {n:"문장 방식",k:"직접 해보기",h:"SQL 문장을 그대로 보내요",
   b:`<p>실행한 문장을 적어 보내고 복제본이 <b>다시 실행</b>해요. 요리 결과 말고 조리법을 보내는 셈이에요.</p>`,
   c:S=>ctl(range("바뀌는 줄","nr",S.nr,0,5,1,num(ROWS[S.nr])+"줄","1줄","10만 줄")+act("go","문장 보내기"))+`<p>${S.sent?`복제본도 ${num(ROWS[S.nr])}줄을 <b>직접 다시</b> 찾아 바꿔요. `:""}binlog에는 약 <b>${STMT}B</b>만 남아요. 줄 수와 상관없어요.</p>`,
   r:`MySQL 설정 binlog_format의 STATEMENT예요. 문장 길이에 따라 크기가 달라요.`,
   hud:S=>[["바뀌는 줄",num(ROWS[S.nr]),0],["binlog 크기","약 "+STMT+"B",1]],
   scene:S=>{ const a=db("pri",-220,0,{text:"주"}), d=tbl("sql",0,0,"binlog",["UPDATE 메뉴","SET 값=값+500"],[],{m:"sun",w:140}), b=db("rep",220,0,{m:"teal",text:"복제",st:S.sent&&S.nr>3?"busy":"ok"}); return {B:[a,d,b],W:[{...link(a,d),flow:go2(1.4)},{...link(d,b),flow:S.sent?go2(1.4):null}],L:[under(a,"주"),under(d,"문장 한 개",{tone:"sun"}),top(b,S.sent?`${num(ROWS[S.nr])}줄 다시 계산`:"대기")]}; }},
  {n:"행 방식",k:"직접 해보기",h:"바뀐 줄을 통째로 보내요",
   b:`<p>어느 줄이 <b>무엇에서 무엇으로</b> 바뀌었는지 적어요. 복제본은 계산하지 않고 그대로 반영해요.</p>`,
   c:S=>ctl(range("바뀌는 줄","nr",S.nr,0,5,1,num(ROWS[S.nr])+"줄","1줄","10만 줄"))+`<p>UPDATE는 전·후 두 벌이라 ${num(ROWS[S.nr])} × 200B × 2 = <b>${sz(rowBytes(ROWS[S.nr],200,1))}</b>예요. 값이 정확히 전해져요.</p>`,
   r:`ROW 방식이에요. 바뀐 열만 담는 설정도 있어요. 여기서는 전체 줄을 담는다고 셈했어요.`,
   hud:S=>[["바뀌는 줄",num(ROWS[S.nr]),0],["binlog 크기",sz(rowBytes(ROWS[S.nr],200,1)),1]],
   scene:S=>{ const a=db("pri",-230,0,{text:"주"}), n=S.nr+1, P2=seq(n,i=>part("pack","rw"+i,-40+(i%3)*56,-30+Math.floor(i/3)*60,{w:44,d:38,h:30,text:"전후",fs:13,m:"sun",delay:i*30})), b=db("rep",240,0,{m:"teal",text:"복제"}); return {B:[a,...P2,b],W:[{...link(a,P2[0]),flow:go2(1.2)},{...link(P2[Math.min(2,n-1)],b),flow:go2(1.2)}],L:[under(a,"주"),{id:"sum",x:16,y:-30,z:40,dy:-60,text:sz(rowBytes(ROWS[S.nr],200,1)),tone:"sun"},under(b,"그대로 반영")],V:[[100,90,0]]}; }},
  {n:"판정",k:"직접 해보기",h:"다시 실행해도 같을까요?",
   b:`<p>문장 방식에서 <b>부를 때마다 답이 다른</b> 문장은 복제본이 어긋날 수 있어요. 골라 보세요.</p>`,
   c:S=>judge(S,"jd",DET,["같아요","다를 수 있어요"]),
   r:`RAND()는 씨앗 값도 함께 적지만 줄 읽는 순서가 다르면 어긋날 수 있어 조심해요.`,
   hud:S=>[["맞힌 것",`${right(S,"jd",DET)} / 5`,1]],
   scene:S=>{ const i=S.jdi, a=S.jda[i], diff=DET[i][2], shown=a>=0, V2=[["5000","5000"],["12:00:00","12:00:00"],["12:00:00","12:00:03"],["a3f1","9c02"],["1, 2번 삭제",`${ORDER[1][0]}, ${ORDER[1][1]}번 삭제`]][i]; const p=tbl("pt",-180,0,"주의 결과",[shown?V2[0]:"?"]), r=tbl("rt",180,0,"복제본의 결과",[shown?V2[1]:"?"],[shown?(diff?"bad":"ok"):""],{m:"teal"}), d=part("doc","q",0,0,{w:56,d:18,h:66,m:"sun"}); return {B:[p,d,r],W:[{...link(p,d),flow:go2(1.3)},{...link(d,r),flow:go2(1.3)}],L:[top(d,DET[i][0],"sun",-30),under(p,DET[i][1]),...(shown?[top(r,diff?"달라져요":"같아요",diff?"bad":"ok",-44)]:[])],V:[[0,0,130]]}; }},
  {n:"어긋남",k:"직접 해보기",h:"어긋남은 조용히 쌓여요",
   b:`<p>쿠폰 6장에서 <b>2장씩 지우는</b> 문장이에요. 복제본은 줄을 읽는 순서가 달라요. 오류도 안 나요.</p>`,
   c:S=>{ const [x,y]=limitRun(S.n5,S.sorted,S.fmt), d=x.filter(v=>!y.includes(v)).length; return ctl(range("실행한 횟수","n5",S.n5,0,2,1,S.n5+"번","0번","2번")+picks("문장","sorted",["정렬 없음","ORDER BY 번호"],S.sorted)+picks("binlog 방식","fmt",["문장","행"],S.fmt))+`<p>${!S.n5?"실행 횟수를 늘려 보세요.":d?`남은 쿠폰이 <b>${d}장씩 서로 달라요.</b>`:"주와 복제본이 같아요."}</p>`; },
   r:`MySQL은 이런 문장을 ‘안전하지 않다’고 경고해요. 정렬을 고정하거나 행 방식을 써요.`,
   legend:"읽는 순서가 다른 상황을 가정한 예시예요.",
   hud:S=>{ const [x,y]=limitRun(S.n5,S.sorted,S.fmt); return [["남은 쿠폰",x.length+"장",0],["서로 다른 것",x.filter(v=>!y.includes(v)).length+"장",1]]; },
   scene:S=>{ const [x,y]=limitRun(S.n5,S.sorted,S.fmt), mk=(id,x0,list,other,label,m)=>list.map(v=>part("pack",id+v,x0+((v-1)%3)*56,-40+Math.floor((v-1)/3)*70,{w:44,d:40,h:34,text:String(v),m:other.includes(v)?"card":"bad"})); const a=mk("a",-220,x,y), b=mk("b",110,y,x); return {B:[part("pad","pa",-164,-5,{w:190,d:170,h:5}),part("pad","pb",166,-5,{w:190,d:170,h:5}),...a.map(t=>({...t,z:5})),...b.map(t=>({...t,z:5}))],L:[{id:"la",x:-164,y:80,z:0,dy:56,text:"주에 남은 쿠폰",tone:"mute"},{id:"lb",x:166,y:80,z:0,dy:56,text:"복제본에 남은 쿠폰",tone:"mute"}],V:[[-260,0,70],[260,0,70]]}; }},
  {n:"혼합 방식",k:"직접 해보기",h:"평소엔 문장, 위험하면 행",
   b:`<p><b>MIXED</b>는 보통 문장으로 적다가, 어긋날 수 있다고 판단하면 행으로 바꿔 적어요.</p>`,
   c:S=>ctl(picks("어떤 문장을 실행할까요?","mx",MIX.map(m=>m[0]),S.mx))+`<p><b>${MIX[S.mx][2]?"행":"문장"}</b>으로 적어요. ${MIX[S.mx][2]?"어긋날 수 있는 문장이라 결과를 보내요.":"결과가 정해진 문장이라 짧게 보내요."}</p>`,
   r:`무엇을 위험하다고 볼지는 MySQL의 규칙을 따라요. 버전마다 달라요.`,
   hud:S=>[["문장",MIX[S.mx][0],0],["적는 방식",MIX[S.mx][2]?"행":"문장",1]],
   scene:S=>{ const row=MIX[S.mx][2], q=tbl("sql",-200,0,"문장",[MIX[S.mx][1]],[],{m:"sun",w:160}), h=part("hub","sw",0,0,{icon:"split"}), s=part("doc","st",180,-90,{w:60,d:20,h:64,m:row?"off":"white"}), r=part("pack","ro",180,90,{w:64,d:50,h:44,text:"줄",m:row?"sun":"off"}); return {B:[q,h,s,r],W:[{...link(q,h),flow:go2(1.3)},{...link(h,s,{at:80}),flow:row?null:go2(1)},{...link(h,r,{at:80}),flow:row?go2(1):null}],L:[top(h,"MIXED","",-30),top(s,"문장으로",row?"mute":"sun",-28),under(r,"행으로",{tone:row?"sun":"mute"})]}; }},
  {n:"크기 비교",k:"직접 해보기",h:"두 방식의 크기를 셈해요",
   b:`<p>문장은 약 70B로 거의 일정하고, 행 방식은 <b>바뀐 줄 × 줄 크기</b>만큼 늘어요.</p>`,
   c:S=>{ const n=ROWS[S.nr], v=rowBytes(n,RB[S.rb],S.kind); return ctl(picks("무슨 일?","kind",KIND.map(k=>k[0]),S.kind)+range("바뀌는 줄","nr",S.nr,0,5,1,num(n)+"줄","1줄","10만 줄")+picks("줄 하나 크기","rb",RB.map(sz),S.rb))+`<p>행 ${sz(v)} ÷ 문장 ${STMT}B ≈ <b>${num(Math.max(1,v/STMT))}배</b></p>`; },
   r:`큰 UPDATE 한 번이 binlog를 크게 불려요. 디스크와 복제 지연을 함께 봐요.`,
   hud:S=>[["문장 방식",STMT+"B",0],["행 방식",sz(rowBytes(ROWS[S.nr],RB[S.rb],S.kind)),1]],
   legend:"높이는 10배마다 한 칸씩 커지는 눈금이에요. 머리글 같은 덧붙는 바이트는 뺐어요.",
   scene:S=>{ const v=rowBytes(ROWS[S.nr],RB[S.rb],S.kind), h=x=>Math.max(8,(Math.log10(x)-1)*32), a=part("bar","s",-110,0,{w:90,d:80,h:h(STMT),m:"acc",grow:1}), b=part("bar","r",110,0,{w:90,d:80,h:h(v),m:"sun",grow:1}); return {B:[a,b],L:[top(a,`문장 ${STMT}B`,""),top(b,`행 ${sz(v)}`,"sun")],V:[[0,0,230]]}; }},
  {n:"고르기",k:"개념",h:"보통은 행 방식을 써요",
   b:`<table class="calc"><tr><th></th><th>문장</th><th>행</th></tr><tr><td><b>크기</b></td><td>작아요</td><td>클 수 있어요</td></tr><tr><td><b>정확함</b></td><td>어긋날 수 있어요</td><td>결과 그대로예요</td></tr></table><p>정확한 편이 중요해서 <b>보통 ROW</b>를 써요. 요즘 MySQL의 기본이 대개 ROW예요(버전마다 달라요).</p>`,
   r:`행 방식도 복제본 데이터가 이미 다르면 줄을 못 찾아 멈출 수 있어요. 기본 키를 두면 좋아요.`,
   hud:()=>[["흔한 선택","ROW",1]],
   scene:()=>{ const a=db("pri",-200,0,{text:"주"}), c=part("safe","ok",0,0,{icon:"check",m:"steel"}), b=db("rep",200,0,{m:"teal",text:"복제"}); return {B:[a,c,b],W:[{...link(a,c),flow:go2(1.4)},{...link(c,b),flow:go2(1.4)}],L:[under(a,"주"),top(c,"바뀐 줄 그대로","sun",-30),under(b,"같은 결과")]}; }}
  ],{acts:{go:S=>{ S.sent=1; }},enter:S=>{ S.sent=0; }});

/* ═════════ 4. 동기·비동기 ═════════ */
const DIST=[["같은 건물",1],["다른 도시",10],["다른 대륙",150]];
const wtime=(mode,rtt)=>mode?2+rtt+2:2;
const MODE3=[["비동기",0],["하나만 받으면",1],["둘 다 받으면",2]], twoT=m=>m===0?2:m===1?wtime(1,1):wtime(1,30);
const SET=["A만 지정","둘 중 하나","반동기"], DOWN=[[0,0],[1,0],[0,1],[1,1]];
const stuck=S=>{ const [da,db_]=DOWN[S.off]; return S.set===0?!!da:S.set===1?!!(da&&db_):false; };
const LEVEL=[["받음","복제본 운영체제에 넘어감",0.2],["디스크에 씀","복제본 디스크까지",2],["적용함","복제본에서 읽힘",5]];
const PICK4=[
  ["결제","돈이 오간 기록",1,"잃으면 안 되니 동기 쪽이 어울려요."],
  ["조회수","글 조회수 올리기",0,"몇 개 빠져도 괜찮고 빨라야 해요."],
  ["좌석 예약","한 자리를 팔았다는 기록",1,"잃으면 같은 자리를 또 팔 수 있어요."],
  ["접속 기록","화면을 본 흔적 모으기",0,"양이 많고 조금 잃어도 돼요."]];
const S1=lesson("sync-async","동기·비동기와 안전","‘저장했어요’라고 언제 말할지가 안전과 속도를 정해요.","synchronous asynchronous semi-sync commit quorum synchronous_commit 반동기",
  {rate:500,lag:200,dead:0,dist:0,m3:1,set:0,off:0,lv:1,...judgeInit("js",4)},
  [["확정의 뜻",0],["비동기에서 잃는 양",1],["동기 쓰기 시간",2],["일부만 기다리기",3],["복제본이 죽으면",4],["일에 맞게 고르기",6]],
  [
  {n:"확정",k:"개념",h:"‘됐어요’는 언제 말할까요?",legend:EX,
   b:`<p>주문을 저장하면 앱은 <b>확정(commit)</b> 대답을 기다려요. 주만 적고 대답할 수도, 복제본이 받은 뒤 대답할 수도 있어요.</p><p>앞의 것이 <b>비동기</b>, 뒤의 것이 <b>동기</b>예요.</p>`,
   r:`PostgreSQL과 MySQL의 복제는 따로 설정하지 않으면 보통 비동기예요(버전마다 달라요).`,
   hud:()=>[["방식","2가지",0]],
   scene:()=>{ const u=part("phone","me",-270,0,{icon:"check"}), a=db("pri",-60,0,{text:"주"}), b=db("rep",180,0,{m:"teal",text:"복제"}); return {B:[u,a,b],W:[{...link(u,a),flow:go2(1.4)},{...link(a,b),flow:go2(2,"acc")}],L:[under(u,"앱"),top(a,"언제 대답?","sun"),under(b,"복제본")]}; }},
  {n:"비동기",k:"직접 해보기",h:"빠르지만 잃을 수 있어요",
   b:`<p>주는 혼자 적고 바로 대답해요. 그 직후 주가 죽으면 <b>아직 안 간 줄</b>은 어떻게 될까요?</p>`,
   c:S=>ctl(range("초당 쓰기","rate",S.rate,100,2000,100,num(S.rate)+"줄","100","2,000")+range("복제본이 뒤처진 시간","lag",S.lag,0,2000,100,ms(S.lag),"0","2초")+act("kill",S.dead?"주 되살리기":"주 죽이기"))+`<p>${num(S.rate)} × ${S.lag/1000}초 = <b>${num(S.rate*S.lag/1000)}줄</b>${!S.lag?"이에요. 이때는 잃을 줄이 없어요.":S.dead?"이 복제본에 없어요. 이미 ‘성공’이라고 답한 것들이에요.":"이 지금 주에만 있어요."}</p>`,
   r:`이 값은 초당 쓰기가 고르다고 본 어림이에요. 몰릴 때는 더 많을 수 있어요.`,
   hud:S=>[["쓰기 시간","약 2ms",0],["잃을 수 있는 줄",num(S.rate*S.lag/1000)+"줄",1]],
   scene:S=>{ const lost=S.rate*S.lag/1000, a=db("pri",-200,0,{text:"주",st:S.dead?"bad":"ok",m:S.dead?"off":"violet"}), k=Math.min(8,Math.ceil(lost/250)), P4=seq(k,i=>part("pack","l"+i,-60+(i%4)*48,-40+Math.floor(i/4)*60,{w:36,d:34,h:26,m:S.dead?"bad":"sun"})), b=db("rep",230,0,{m:"teal",text:"복제"}); return {B:[a,...P4,b],W:S.dead?[]:[{...link(a,b),flow:go2(1.4)}],L:[top(a,S.dead?"죽었어요":"주",S.dead?"bad":""),{id:"lost",x:20,y:70,z:0,dy:48,text:`아직 안 간 ${num(lost)}줄`,tone:S.dead?"bad":"sun"},under(b,"복제본")],V:[[0,100,0]]}; }},
  {n:"동기",k:"직접 해보기",h:"복제본까지 갔다 와야 대답해요",
   b:`<p>주가 디스크에 2ms, 복제본도 2ms 걸려요. 여기에 <b>왕복 시간</b>이 더해져요.</p>`,
   c:S=>{ const r=DIST[S.dist][1], t=wtime(1,r); return ctl(picks("복제본의 위치","dist",DIST.map(d=>d[0]),S.dist))+`<p>2 + ${r} + 2 = <b>${t}ms</b><br>한 연결이 차례로 쓰면 초당 <b>${num(1000/t)}번</b>이에요. 비동기(2ms)는 500번이에요.</p>`; },
   r:`동시에 여러 연결이 쓰면 전체 처리량은 더 늘 수 있어요. 하나하나는 여전히 느려요.`,
   hud:S=>[["쓰기 시간",wtime(1,DIST[S.dist][1])+"ms",1],["비동기라면","2ms",0]],
   scene:S=>{ const x=90+S.dist*80, a=db("pri",-190,0,{text:"주"}), b=db("rep",x,0,{m:"teal",text:"복제"}), u=part("clock","ck",-30,-150,{t:Math.min(1,wtime(1,DIST[S.dist][1])/160+.04),w:80,d:80,h:96}); return {B:[u,a,b],W:[{...link(a,b),flow:go2(.8+S.dist*1.2,"sun",2)}],L:[under(a,"주"),top(b,DIST[S.dist][0],""),top(u,`${wtime(1,DIST[S.dist][1])}ms`,"sun",-28)],V:[[250,0,100]]}; }},
  {n:"절충",k:"직접 해보기",h:"몇 대만 기다리는 길도 있어요",
   b:`<p>복제본 A는 왕복 1ms, B는 30ms예요. <b>누구까지</b> 기다릴지 골라 보세요.</p>`,
   c:S=>ctl(picks("언제 대답할까요?","m3",MODE3.map(m=>m[0]),S.m3))+`<p><b>${twoT(S.m3)}ms</b>. ${["주만 죽어도 마지막 줄을 잃을 수 있어요.","가까운 A의 대답만 기다려요. 주가 죽어도 줄은 A나 B에 있어요.","느린 B가 속도를 정해요. 두 곳에 확실히 있어요."][S.m3]}</p>`,
   r:`PostgreSQL은 ‘여럿 중 몇 대’를 고를 수 있어요. 여러 대의 합의는 distsys 앱에서 배워요.`,
   hud:S=>[["쓰기 시간",twoT(S.m3)+"ms",1],["반드시 가진 복제본",["0대","1대 이상","2대"][S.m3],0]],
   scene:S=>{ const a=db("pri",-190,0,{text:"주"}), A=db("ra",120,-110,{m:"teal",text:"A"}), B=db("rb",240,110,{m:"teal",text:"B"}); return {B:[a,A,B],W:[{...link(a,A,{at:-60}),tone:S.m3?"acc":"road",flow:go2(1,"sun",1)},{...link(a,B,{at:-60}),tone:S.m3===2?"acc":"road",flow:go2(3,"sun",1)}],L:[under(a,"주"),top(A,"A 1ms",S.m3?"sun":"mute"),top(B,"B 30ms",S.m3===2?"sun":"mute")]}; }},
  {n:"복제본 고장",k:"직접 해보기",h:"복제본이 죽으면 주도 멈춰요?",
   b:`<p>동기는 대답을 기다려요. 대답할 복제본을 <b>직접 꺼</b> 보세요.</p>`,
   c:S=>ctl(picks("설정","set",SET,S.set)+picks("꺼진 복제본","off",["없음","A","B","둘 다"],S.off))+`<p>${stuck(S)?"<b>쓰기가 멈춰 기다려요.</b> 주는 멀쩡한데도요.":S.set===2&&S.off===3?"시간이 지나 <b>비동기로 내려갔어요.</b> 안전 보장이 약해져요.":S.set===0&&S.off===2?"A만 기다려서 B가 꺼져도 상관없어요.":"쓰기가 이어져요."}</p>`,
   r:`반동기는 MySQL 방식이에요. 기다리다 비동기로 내려가는 시간은 보통 10초예요(버전마다 달라요).`,
   hud:S=>[["설정",SET[S.set],0],["쓰기",stuck(S)?"멈춤":S.set===2&&S.off===3?"비동기로":"정상",1]],
   scene:S=>{ const st=stuck(S), [da,dn]=DOWN[S.off], a=db("pri",-190,0,{text:"주",st:st?"busy":"ok"}), A=db("ra",150,-110,{m:da?"off":"teal",st:da?"off":"ok",text:"A"}), B=db("rb",150,110,{m:dn?"off":"teal",st:dn?"off":"ok",text:"B"}), u=part("crowd","cr",-350,0,{n:6,w:110,d:90}); return {B:[u,a,A,B],W:[{...link(u,a),flow:st?null:go2(1.5)},{...link(a,A,{at:-40}),tone:da?"cut":"road",flow:da||st?null:go2(1.2)},{...link(a,B,{at:-40}),tone:dn?"cut":"road",flow:dn||st?null:go2(1.2)}],L:[under(u,st?"기다려요":"손님",{tone:st?"bad":"mute"}),under(a,"주"),top(A,da?"A 꺼짐":"A",da?"bad":"ok"),under(B,dn?"B 꺼짐":"B",{tone:dn?"bad":"ok"})]}; }},
  {n:"어디까지",k:"직접 해보기",h:"‘받았다’와 ‘적용했다’는 달라요",
   b:`<p>동기라도 복제본이 <b>어디까지</b> 했을 때 대답할지 고를 수 있어요. 깊이 갈수록 느려요.</p>`,
   c:S=>ctl(picks("기다리는 깊이","lv",LEVEL.map(l=>l[0]),S.lv))+`<p>${LEVEL[S.lv][1]}. 복제본 몫 약 <b>${LEVEL[S.lv][2]}ms</b>. ${["복제본 기계가 꺼지면 잃을 수 있어요.","꺼졌다 켜져도 남아요. 바로 읽히지는 않을 수 있어요.","대답 뒤에는 그 복제본에서 바로 읽혀요."][S.lv]}</p>`,
   r:`PostgreSQL의 synchronous_commit이 이런 단계를 골라요(remote_write, on, remote_apply).`,
   hud:S=>[["왕복 1ms일 때",num1(2+1+LEVEL[S.lv][2])+"ms",1],["바로 읽히나",S.lv===2?"네":"보장 안 됨",0]],
   legend:"시간은 설명을 위해 만든 예시예요.",
   scene:S=>{ const a=db("pri",-230,0,{text:"주"}), items=[["hub","받음"],["drawers","디스크"],["db","적용"]], B=items.map((t,i)=>part(t[0],"lv"+i,-40+i*140,0,i===0?{w:80,d:70,h:30,m:i<=S.lv?"sun":"off"}:i===1?{w:90,d:50,h:70,r:3,c:2,m:i<=S.lv?"card":"off"}:{w:80,d:80,h:76,m:i<=S.lv?"teal":"off",text:"표"})); return {B:[a,...B],W:[{...link(a,B[0]),flow:go2(1.2)},{...link(B[0],B[1]),flow:S.lv>=1?go2(1.2):null},{...link(B[1],B[2]),flow:S.lv>=2?go2(1.2):null}],L:[under(a,"주"),...B.map((b,i)=>i%2?under(b,items[i][1],{tone:i<=S.lv?"sun":"mute"}):top(b,items[i][1],i<=S.lv?"sun":"mute"))]}; }},
  {n:"고르기",k:"직접 해보기",h:"일마다 알맞게 골라요",
   b:`<p>안전과 속도는 맞바꿈이에요. 각 일에 <b>비동기</b>와 <b>동기</b> 중 무엇이 어울릴까요?</p>`,
   c:S=>judge(S,"js",PICK4,["비동기","동기"]),
   r:`PostgreSQL은 거래마다 기다리는 정도를 바꿀 수 있어서 한 DB에서 섞어 쓰기도 해요.`,
   hud:S=>[["맞힌 것",`${right(S,"js",PICK4)} / 4`,1]],
   scene:S=>cards(S,"js",PICK4,{sp:150})}
  ],{acts:{kill:S=>{ S.dead=S.dead?0:1; }},enter:S=>{ S.dead=0; }});

/* ═════════ 5. 복제 지연 ═════════ */
// 1초마다 p개가 들어오고 a개를 적용해요. 5초에 큰 트랜잭션(big)이 chunk씩 gap초 간격으로 와요.
const sim=memo((big,chunk,gap,p,a)=>{ let b=0, peak=0; const out=[]; const n=chunk?Math.ceil(big/chunk):0; for(let t=0;t<120;t++){ let inn=p; if(t>=5&&n){ const k=(t-5)/gap; if(Number.isInteger(k)&&k<n) inn+=Math.min(chunk,big-k*chunk); } b=Math.max(0,b+inn-a); const lag=b/a; peak=Math.max(peak,lag); out.push(lag); } return {out,peak}; });
// 일꾼 w명이 거래 400개를 적용해요. 같은 줄을 고치는 거래는 순서대로 해야 해요. 거래 하나는 1ms.
const apply_=memo((w,keys)=>{ const r=rng(12), free=Array(w).fill(0), last={}; let end=0; for(let i=0;i<400;i++){ const k=Math.floor(r()*keys), j=free.indexOf(Math.min(...free)), s=Math.max(free[j],last[k]||0); free[j]=last[k]=s+1; end=Math.max(end,s+1); } return Math.round(400/end*1000); });
const WK=[1,2,4,8], KEYS=[["여러 줄에 고루",1000],["몇 줄에 몰림",3],["모두 같은 줄",1]];
const BIG=[0,10000,50000,100000,300000], CHUNK=[100000,10000,1000], GAPS=[1,5,20];
const SEE=[["바쁜 시간","주가 쓰는 중, 복제본이 적용이 느려요",[900,880,600],40],["한가한 밤","주에 새 쓰기가 없고 다 따라왔어요",[900,900,900],600],["네트워크 막힘","로그가 복제본까지 못 가요",[900,520,520],40]];
const PICK5=[
  ["내 주문","방금 낸 주문이 목록에 보여야 해요",1,"몇 분 전 모습이라 안 보여요."],
  ["월간 통계","지난달 매출 합계",0,"이미 끝난 달이라 몇 분 늦어도 괜찮아요."],
  ["장애 전환","주가 죽어 이 복제본을 올려요",1,"몇 분치를 잃거나 따라잡는 시간이 들어요."],
  ["재고 확인","남은 개수를 보고 팔아요",1,"옛 개수를 보고 더 팔 수 있어요."]];
const G1=lesson("repl-lag","복제 지연 계산하기","쌓이는 양과 적용하는 속도를 알면 늦어지는 시간이 보여요.","replication lag 지연 LSN Seconds_Behind 병렬 적용 큰 트랜잭션",
  {p:1500,a:1000,t:60,q:800,big:3,wk:0,ks:0,see:0,ch:0,gp:1,...judgeInit("jl",4)},
  [["속도 차이로 쌓임",0],["지연 = 쌓인 양 ÷ 속도",1],["따라잡는 시간",2],["큰 트랜잭션의 영향",3],["병렬 적용의 한계",4],["지연을 재는 법",5],["지연을 줄이기",6]],
  [
  {n:"두 속도",k:"직접 해보기",h:"만드는 속도와 적용하는 속도",
   b:`<p>주는 변경을 <b>만들고</b> 복제본은 <b>적용해요</b>. 설거지거리가 닦는 것보다 빨리 오면 쌓여요.</p>`,
   c:S=>ctl(range("주가 만드는 변경","p",S.p,200,3000,100,`초당 ${num(S.p)}개`,"적게","많이")+range("복제본이 적용","a",S.a,500,3000,100,`초당 ${num(S.a)}개`,"느림","빠름"))+`<p>${S.p>S.a?`1초마다 <b>${num(S.p-S.a)}개</b>씩 쌓여요.`:S.p===S.a?"딱 맞아요. 여유가 없어서 한 번 쌓이면 줄지 않아요.":"적용이 더 빨라서 쌓이지 않아요."}</p>`,
   r:`이 늦어짐이 <b style="display:inline">복제 지연(replication lag)</b>이에요.`,
   hud:S=>[["1초에 쌓임",num(Math.max(0,S.p-S.a))+"개",1]],
   scene:S=>{ const a=db("pri",-230,0,{text:"주"}), q=part("belt","bt",0,0,{w:220,d:60}), n=Math.min(6,Math.ceil(Math.max(0,S.p-S.a)/400)), P5=seq(n,i=>({...part("pack","q"+i,80-i*34,0,{w:28,d:34,h:26,m:"sun"}),z:34})), b=db("rep",240,0,{m:"teal",text:"복제",st:S.p>S.a?"busy":"ok"}); return {B:[a,q,...P5,b],W:[{...link(a,q),flow:go2(2000/S.p)},{...link(q,b),flow:go2(2000/S.a,"acc")}],L:[top(a,`${num(S.p)}/초`,""),under(q,"대기 줄"),top(b,`${num(S.a)}/초`,S.p>S.a?"sun":"")]}; }},
  {n:"지연 셈",k:"직접 해보기",h:"지연 = 쌓인 양 ÷ 적용 속도",
   b:`<p>초당 1,500개를 만들고 1,000개를 적용해요. 몰리는 시간이 길수록 얼마나 늦어질까요?</p>`,
   c:S=>{ const b=500*S.t; return ctl(range("몰린 시간","t",S.t,0,600,30,sec(S.t).replace("1초 미만","0초"),"0","10분"))+`<p>쌓인 양 500 × ${num(S.t)}초 = <b>${num(b)}개</b><br>지연 ${num(b)} ÷ 1,000 = <b>${num(b/1000)}초</b></p>`; },
   r:`지금 쌓인 것을 다 적용해야 방금 온 것 차례라서, 이만큼 늦게 보여요.`,
   hud:S=>[["쌓인 양",num(500*S.t)+"개",0],["지연",num(S.t/2)+"초",1]],
   scene:S=>{ const n=Math.min(10,Math.round(S.t/60)), P6=seq(n,i=>part("pack","s"+i,-150+i*32,-60,{w:26,d:40,h:30,m:"sun"})), a=part("bar","bq",-60,100,{h:8+500*S.t/1600,m:"sun",grow:1}), c=part("clock","ck",180,40,{t:S.t/640,w:90,d:90,h:110}); return {B:[...P6,a,c],L:[under(a,`쌓임 ${num(500*S.t)}개`),top(c,`지연 ${num(S.t/2)}초`,"sun",-28)],V:[[-60,100,200],[180,-80,0]]}; }},
  {n:"따라잡기",k:"직접 해보기",h:"몰림이 끝나면 언제 따라잡을까요?",
   b:`<p>30만 개가 쌓였어요. 몰림은 끝났지만 주는 계속 조금씩 써요. 복제본은 초당 1,000개를 적용해요.</p>`,
   c:S=>{ const d=1000-S.q; return ctl(range("그 뒤 주의 쓰기","q",S.q,0,1000,100,`초당 ${num(S.q)}개`,"0","1,000"))+`<p>${d?`300,000 ÷ (1,000 − ${num(S.q)}) = <b>${sec(300000/d)}</b>`:"빼면 0이라 <b>영영 못 따라잡아요.</b>"}</p>`; },
   r:`줄일 수 있는 건 남는 속도뿐이에요. 평소에도 적용 속도에 여유가 필요해요.`,
   hud:S=>[["남는 속도",`초당 ${num(1000-S.q)}개`,0],["따라잡기",S.q<1000?sec(300000/(1000-S.q)):"못 해요",1]],
   scene:S=>{ const B=chart(seq(11,i=>Math.max(0,300000-(1000-S.q)*i*60)),{sp:46,w:34,d:56,unit:150/300000,id:"c",tone:()=>S.q<1000?"sun":"bad"}); return {B,L:[top(B[0],"30만 개",""),under(B[10],"10분 뒤",{tone:"mute"})],V:[[0,0,180]]}; }},
  {n:"큰 작업",k:"직접 해보기",h:"큰 트랜잭션 하나가 확 밀어요",
   b:`<p>평소는 초당 500개, 적용은 1,000개예요. 5초 때 <b>한 번에 많은 줄</b>을 바꾸면요? 막대는 지연(초)이에요.</p>`,
   c:S=>{ const n=BIG[S.big], a=sim(n,n,1,500,1000); return ctl(range("한 번에 바꾸는 줄","big",S.big,0,4,1,n?big(n)+"줄":"없음","없음","30만 줄"))+`<p>${n?`지연이 최대 <b>${num(a.peak)}초</b>까지 뛰어요. 뒤에 온 작은 변경도 기다려요.`:"쌓이지 않아 지연이 0이에요."}</p>`; },
   r:`MySQL은 거래를 확정할 때 binlog에 한 덩어리로 적어요. 그래서 큰 거래는 뒤늦게 몰려요.`,
   hud:S=>{ const n=BIG[S.big]; return [["최대 지연",num(sim(n,n,1,500,1000).peak)+"초",1]]; },
   scene:S=>{ const n=BIG[S.big], a=sim(n,n,1,500,1000), v=seq(20,i=>a.out[i*3+2]), B=chart(v,{sp:27,w:21,d:56,unit:.6,id:"b",lag:8,tone:i=>v[i]>60?"bad":v[i]>0?"sun":"acc"}); const m=v.indexOf(Math.max(...v)); return {B,L:[top(B[m],n?`약 ${num(a.peak)}초`:"0초",n?"sun":"mute"),under(B[0],"0초",{tone:"mute"}),under(B[19],"60초",{tone:"mute"})],V:[[0,0,200]]}; }},
  {n:"병렬 적용",k:"직접 해보기",h:"일꾼을 늘리면 빨라질까요?",
   b:`<p>복제본이 <b>한 줄로</b> 적용하면 밀려요. 같은 줄은 순서를 지켜요.</p>`,
   c:S=>ctl(picks("적용 일꾼","wk",WK.map(w=>w+"명"),S.wk)+picks("고치는 줄","ks",KEYS.map(k=>k[0]),S.ks))+`<p>초당 <b>${num(apply_(WK[S.wk],KEYS[S.ks][1]))}개</b> 적용해요. ${S.ks===2&&S.wk?"차례를 기다려야 해서 늘려도 그대로예요.":S.wk?"겹치지 않는 일은 동시에 해요.":"한 명은 하나씩만 해요."}</p>`,
   r:`MySQL은 일꾼 수를 정할 수 있어요. PostgreSQL 물리 복제는 보통 하나예요.`,
   legend:"거래 400개, 하나에 1ms로 계산한 모형이에요.",
   hud:S=>[["일꾼",WK[S.wk]+"명",0],["적용 속도",`초당 ${num(apply_(WK[S.wk],KEYS[S.ks][1]))}개`,1]],
   scene:S=>{ const n=WK[S.wk], q=part("belt","bt",-190,0,{w:150,d:60}), v=seq(n,i=>part("person","m"+i,20+Math.floor(i/4)*70,((i%4)-(Math.min(n,4)-1)/2)*70,{w:40,d:40,h:60,m:S.ks===2&&i?"off":"acc"})), b=db("rep",250,0,{m:"teal",text:"복제"}); return {B:[q,...v,b],W:[{...link(v[0],b),flow:go2(2000/apply_(n,KEYS[S.ks][1]))}],L:[under(q,"받은 거래"),{id:"wl",x:40,y:130,z:0,dy:30,text:S.ks===2&&n>1?"한 명만 일해요":`일꾼 ${n}명`,tone:S.ks===2&&n>1?"bad":"sun"},under(b,"복제본")],V:[[20,-130,70],[20,150,0]]}; }},
  {n:"숫자로 보기",k:"직접 해보기",h:"위치 차이와 시간 차이",
   b:`<p>지연은 <b>로그 위치 차이</b>와 <b>마지막으로 적용한 일의 나이</b>로 봐요. 둘이 다른 말을 할 때가 있어요.</p>`,
   c:S=>{ const [,say,[P,G,A],age]=SEE[S.see]; return ctl(picks("지금 상황","see",SEE.map(s=>s[0]),S.see))+`<p>${say}.<br>못 받음 <b>${P-G}</b>, 재생 전 <b>${G-A}</b>, 시간 <b>${age}초</b></p><p>${["받았는데 적용이 밀려요.","위치 차이는 0인데 시간만 커요. 속지 마세요.","받지 못해요. 네트워크부터 봐요."][S.see]}</p>`; },
   r:`PostgreSQL은 pg_stat_replication, MySQL은 SHOW REPLICA STATUS를 봐요. 이름은 버전마다 달라요.`,
   legend:EX,
   hud:S=>{ const [, ,[P,,A],age]=SEE[S.see]; return [["위치 차이",String(P-A),1],["시간 차이",age+"초",1]]; },
   scene:S=>{ const [, ,v]=SEE[S.see], nm=["주가 쓴 곳","받은 곳","재생한 곳"], B=v.map((x,i)=>part("bar","pos"+i,-160+i*160,0,{h:x/6,m:["acc","sun","green"][i],grow:1})); return {B,W:[{...link(B[0],B[1]),tone:S.see===2?"cut":"road",flow:S.see===2?null:go2(1.4)},{...link(B[1],B[2]),flow:S.see===0?go2(3):null}],L:B.map((b,i)=>top(b,`${nm[i]} ${v[i]}`,i===0?"":"sun")),V:[[0,0,200]]}; }},
  {n:"쪼개기",k:"직접 해보기",h:"큰 작업은 나눠서 보내요",
   b:`<p>10만 줄을 바꿔야 해요. <b>작게 잘라</b> 사이를 두면 복제본이 숨을 돌려요. 평소 쓰기 500, 적용 1,000이에요.</p>`,
   c:S=>{ const c=CHUNK[S.ch], g=GAPS[S.gp], a=sim(100000,c,g,500,1000), t=(100000/c-1)*g; return ctl(picks("한 조각","ch",CHUNK.map(v=>big(v)+"줄"),S.ch)+picks("조각 사이","gp",GAPS.map(v=>v+"초"),S.gp))+`<p>최대 지연 <b>${num1(Math.round(a.peak*10)/10)}초</b>, 마지막 조각 시작까지 <b>${t?sec(t):"0초"}</b>. 조각 ÷ 사이가 남는 속도 500보다 작아야 안 쌓여요.</p>`; },
   r:`대신 전체가 오래 걸리고, 중간에는 일부만 바뀐 상태가 보여요. 괜찮은 일에만 써요.`,
   hud:S=>[["최대 지연",num1(Math.round(sim(100000,CHUNK[S.ch],GAPS[S.gp],500,1000).peak*10)/10)+"초",1]],
   scene:S=>{ const c=CHUNK[S.ch], n=S.ch===0?1:S.ch===1?5:9, a=sim(100000,c,GAPS[S.gp],500,1000), pk=a.peak, P7=seq(n,i=>part("pack","ck"+i,-150+i*(S.ch===2?30:60),-70,{w:n===1?110:S.ch===1?44:22,d:50,h:n===1?70:S.ch===1?40:24,m:"card"})), bar=part("bar","lg",0,110,{h:6+pk*1.6,m:pk>30?"bad":pk>2?"sun":"green",grow:1}); return {B:[...P7,bar],L:[top(P7[0],S.ch===0?"통째 한 조각":S.ch===1?"10조각 중 일부":"100조각 중 일부","mute",-30),under(bar,`최대 지연 ${num1(Math.round(pk*10)/10)}초`,{tone:pk>30?"bad":"sun"})],V:[[0,110,200]]}; }},
  {n:"분 단위",k:"직접 해보기",h:"5분이 늦으면 무슨 일이?",
   b:`<p>복제본이 <b>5분</b> 뒤처졌어요. 이 일들은 곤란해질까요?</p>`,
   c:S=>judge(S,"jl",PICK5,["괜찮아요","곤란해요"]),
   r:`그래서 지연에는 경보를 걸어요. 복제본의 긴 조회도 재생을 늦출 수 있어요.`,
   hud:S=>[["지연","5분",0],["맞힌 것",`${right(S,"jl",PICK5)} / 4`,1]],
   scene:S=>cards(S,"jl",PICK5,{sp:150})}
  ]);

/* ═════════ 6. 읽기 나누기 ═════════ */
const load=(total,wp,n)=>{ const w=total*wp/100, r=total-w; return {w,r,pri:n?w:total,rep:n?w+r/n:0}; };
const stale=memo((mean_,d)=>{ const r=rng(21); let k=0; for(let i=0;i<10000;i++) if(expo(r,mean_)>d) k++; return k/10000; });
// 쓴 직후 pin초 동안은 주에서 읽어요. 다시 읽는 때는 평균 2초, 지연은 평균 0.5초.
const pinned=memo(pin=>{ const r=rng(8); let old=0, pri=0; for(let i=0;i<10000;i++){ const d=expo(r,2), l=expo(r,.5); if(d<pin) pri++; else if(l>d) old++; } return {old:old/10000,pri:pri/10000}; });
const REPPOS=[130,138,144,150,156], WAIT=[1,3];
const CHOOSE=[
  ["잔액","돈을 보내기 직전의 잔액",0,"옛 값으로 판단하면 안 돼요."],
  ["상품 목록","둘러보는 상품 목록",1,"잠깐 옛 모습이어도 괜찮아요."],
  ["새 비밀번호","방금 바꾼 뒤 바로 로그인",0,"옛 비밀번호가 보이면 안 돼요."],
  ["인기 순위","10분마다 새로 매기는 순위",1,"원래 조금 늦는 값이에요."]];
const RECAP=[
  ["장애 대비","주와 똑같은 대기 서버",0,"물리 복제가 어울려요."],
  ["표 골라 분석","주문 표만 다른 서버로",1,"논리 복제로 골라 보내요."],
  ["값이 갈려요","MySQL 복제본 값이 조금씩 달라요",2,"문장 방식인지 보고 행 방식을 써요."],
  ["읽기 폭주","조회가 많아 주가 바빠요",3,"읽기 복제본으로 나눠요."]];
const R1=lesson("read-replica","읽기 복제본으로 나누기","읽기를 복제본에 맡기면 가벼워지지만, 늦게 보일 수 있어요.","read replica 읽기 분산 read your writes 방금 쓴 것 읽기 단조 읽기",
  {wp:10,n:2,w:0,d:200,lg:1000,mean:500,dl:1000,pin:2,pos:1,wt:0,nr:2,...judgeInit("jc",4),...judgeInit("jr",4)},
  [["읽기와 쓰기 나누기",0],["방금 쓴 것이 안 보임",1],["주에서 읽어 풀기",3],["따라잡을 때까지 기다리기",4],["중요한 읽기 가려내기",5],["쓰기는 안 줄어요",6],["1장 되짚기",7]],
  [
  {n:"나누기",k:"직접 해보기",h:"쓰기는 주, 읽기는 복제본",
   b:`<p>초당 요청 10,000개예요. 쓰기는 주만 받고, 읽기는 <b>읽기 복제본</b>들이 나눠 받아요.</p>`,
   c:S=>{ const a=load(10000,S.wp,S.n); return ctl(range("쓰기 비율","wp",S.wp,1,50,1,S.wp+"%","1%","50%")+pickN("읽기 복제본","n",[0,1,2,4],S.n,"대"))+`<p>${S.n?`주는 쓰기 <b>${num(a.pri)}</b>. 복제본 한 대는 따라 쓰기 ${num(a.w)} + 읽기 ${num(a.r/S.n)} = <b>${num(a.rep)}</b>`:`주 혼자 <b>${num(a.pri)}개</b>를 모두 받아요.`}</p>`; },
   r:`복제본도 주의 쓰기를 따라 해야 해요. 여기서는 따라 쓰기를 쓰기와 같은 일로 셈했어요.`,
   hud:S=>{ const a=load(10000,S.wp,S.n); return [["주의 일",`초당 ${num(a.pri)}`,1],["복제본 한 대",S.n?`초당 ${num(a.rep)}`:"없음",0]]; },
   scene:S=>{ const u=part("crowd","cr",-330,0,{n:9}), a=db("pri",-60,-100,{text:"주"}), v=seq(S.n,i=>db("r"+i,170,(i-(S.n-1)/2)*105+40,{m:"teal",text:"R"+(i+1),w:74,d:74,h:68,delay:i*50})); return {B:[u,a,...v],W:[{...link(u,a,{at:-190}),flow:go2(S.wp>25?.9:2)},...v.map(x=>({...link(u,x,{at:-190}),flow:go2(1.2,"acc",1)}))],L:[under(u,"앱"),top(a,"주: 쓰기",""),...(S.n?[top(v[0],"읽기","sun",-28)]:[])],V:[[170,-130,0],[170,210,0]]}; }},
  {n:"안 보여요",k:"직접 해보기",h:"방금 쓴 글이 안 보여요",
   b:`<p>글을 쓰고(주) 곧바로 목록을 읽어요(복제본). 복제본이 <b>늦으면</b> 어떻게 될까요?</p>`,
   c:S=>ctl(range("복제 지연","lg",S.lg,0,3000,100,ms(S.lg),"0","3초")+range("쓰고 나서 읽기까지","d",S.d,0,3000,100,ms(S.d),"바로","3초 뒤")+act("write",S.w?"다시 쓰기 전으로":"글 쓰고 읽기"))+`<p>${!S.w?"눌러서 해 보세요.":S.d>=S.lg?"<b>새 글이 보여요.</b> 복제본이 먼저 받았어요.":"<b>내 글이 없어요!</b> 아직 복제본에 안 왔어요. 저장이 실패한 것처럼 보여요."}</p>`,
   r:`이걸 ‘방금 쓴 것 읽기’ 문제라고 해요. 저장은 됐는데 읽는 곳이 늦은 거예요.`,
   hud:S=>[["지연",ms(S.lg),0],["읽은 결과",!S.w?"–":S.d>=S.lg?"보여요":"안 보여요",1]],
   scene:S=>{ const see=S.d>=S.lg, u=part("phone","me",-260,0,{list:S.w?(see?3:2):2}), a=db("pri",0,-110,{text:"주"}), b=db("r0",0,110,{m:"teal",text:"R",st:S.lg>1500?"busy":"ok"}); return {B:[u,a,b],W:[{...link(u,a,{at:-130}),flow:S.w?go2(1.4):null},{...link(b,u,{at:-130}),flow:S.w?go2(1.4,see?"green":"bad"):null},{...link(a,b),flow:go2(.6+S.lg/900,"acc",1)}],L:[under(u,!S.w?"내 화면":see?"내 글이 보여요":"내 글이 없어요",{tone:!S.w?"mute":see?"ok":"bad"}),top(a,"① 쓰기",""),under(b,"② 읽기")]}; }},
  {n:"얼마나 자주",k:"직접 해보기",h:"몇 명이 옛 모습을 볼까요?",
   b:`<p>지연은 그때그때 달라요. 1만 번 흉내 내어, 쓰고 나서 읽었을 때 <b>옛 모습일 비율</b>을 셌어요.</p>`,
   c:S=>ctl(range("평균 지연","mean",S.mean,100,3000,100,ms(S.mean),"0.1초","3초")+range("쓰고 나서 읽기까지","dl",S.dl,0,5000,250,ms(S.dl),"바로","5초 뒤"))+`<p>100명 중 약 <b>${Math.round(stale(S.mean,S.dl)*100)}명</b>이 옛 모습을 봐요.</p>`,
   r:`복제본마다 늦는 정도가 달라, 새로고침 때 글이 보였다 사라지기도 해요.`,
   legend:"지연 크기가 지수 분포라고 보고 1만 번 흉내 냈어요.",
   hud:S=>[["옛 모습을 볼 확률",pct(stale(S.mean,S.dl)),1]],
   scene:S=>{ const D=[0,500,1000,2000,3000,5000], B=chart(D.map(d=>stale(S.mean,d)),{sp:80,w:56,d:66,unit:180,id:"st",tone:i=>D[i]===S.dl?"sun":stale(S.mean,D[i])>.3?"bad":"acc"}); return {B,L:B.map((b,i)=>i%2?top(b,D[i]?ms(D[i])+" 뒤":"바로"):under(b,D[i]?ms(D[i])+" 뒤":"바로",{tone:"mute"})),V:[[0,0,220]]}; }},
  {n:"주에서 읽기",k:"직접 해보기",h:"해결 1: 쓴 직후엔 주에서",
   b:`<p>방금 쓴 사람은 <b>잠깐 동안</b> 주에서 읽게 해요. 그 시간이 길수록 안전하지만 주가 바빠져요.</p>`,
   c:S=>{ const a=pinned(S.pin); return ctl(range("주에서 읽는 시간","pin",S.pin,0,10,1,S.pin+"초","0초","10초"))+`<p>쓴 뒤의 다시 읽기 중 옛 모습 <b>${pct(a.old)}</b>, 주로 가는 비율 <b>${pct(a.pri)}</b>예요.</p>`; },
   r:`‘방금 썼다’는 표시는 쿠키나 세션에 시각으로 남기기도 해요. 지연이 더 크면 새요.`,
   legend:"평균 2초 뒤에 다시 읽고, 평균 지연 0.5초라고 본 모형이에요.",
   hud:S=>{ const a=pinned(S.pin); return [["옛 모습",pct(a.old),1],["주로 간 읽기",pct(a.pri),0]]; },
   scene:S=>{ const a=pinned(S.pin), x=part("bar","old",-70,90,{h:6+a.old*700,m:"bad",grow:1}), y=part("bar","pri",90,90,{h:6+a.pri*160,m:"violet",grow:1}), c=part("clock","ck",-190,-80,{t:Math.max(.01,S.pin/11),w:80,d:80,h:96}), p=db("pdb",90,-110,{text:"주",st:a.pri>.7?"busy":"ok"}); return {B:[c,p,x,y],L:[top(c,`${S.pin}초`,"sun",-28),top(p,"주"),under(x,`옛 모습 ${pct(a.old)}`,{tone:"bad"}),under(y,`주로 ${pct(a.pri)}`,{tone:"mute"})]}; }},
  {n:"기다리기",k:"직접 해보기",h:"해결 2: 따라잡을 때까지",
   b:`<p>내가 쓴 로그 위치가 <b>150</b>이에요. 복제본이 150까지 재생했을 때만 거기서 읽어요.</p>`,
   c:S=>{ const p=REPPOS[S.pos], ok=p>=150; return ctl(range("복제본이 재생한 위치","pos",S.pos,0,4,1,String(p),"130","156")+picks("기다려도 안 되면","wt",["계속 기다림","주에서 읽기"],S.wt))+`<p>${ok?`${p} ≥ 150이라 <b>복제본에서 읽어요.</b>`:`아직 ${150-p} 모자라요. ${S.wt?"시간 제한이 지나면 <b>주에서 읽어요.</b>":"<b>화면이 계속 기다려요.</b>"}`}</p>`; },
   r:`PostgreSQL은 LSN, MySQL은 GTID라는 거래 번호로 이렇게 확인할 수 있어요.`,
   hud:S=>[["필요한 위치","150",0],["읽는 곳",REPPOS[S.pos]>=150?"복제본":S.wt?"주":"대기 중",1]],
   scene:S=>{ const p=REPPOS[S.pos], ok=p>=150, u=part("phone","me",-260,0,{icon:ok||S.wt?"check":"clock"}), a=db("pri",30,-110,{text:"주"}), b=db("r0",30,110,{m:"teal",text:"R",st:ok?"ok":"busy"}), m=part("bar","mk",210,110,{w:40,d:40,h:p-90,m:ok?"green":"sun",grow:1}); return {B:[u,a,b,m],W:[{...link(ok?b:a,u,{at:-130}),flow:ok||S.wt?go2(1.4,"green"):null},{...link(a,b),flow:ok?null:go2(1.6,"acc")}],L:[under(u,"내 화면"),top(a,"위치 150",""),top(b,`위치 ${p}`,ok?"ok":"sun"),under(m,"진도",{tone:"mute"})]}; }},
  {n:"가려내기",k:"직접 해보기",h:"중요한 읽기는 주로",
   b:`<p>모든 읽기를 같게 다룰 필요는 없어요. <b>옛 값이면 안 되는 읽기</b>만 주로 보내요.</p>`,
   c:S=>judge(S,"jc",CHOOSE,["주에서","복제본에서"]),
   r:`앱 코드에서 읽을 곳을 고르거나, 중간 도구가 나눠 주기도 해요.`,
   hud:S=>[["맞힌 것",`${right(S,"jc",CHOOSE)} / 4`,1]],
   scene:S=>cards(S,"jc",CHOOSE,{sp:150})},
  {n:"쓰기는 그대로",k:"직접 해보기",h:"복제본을 늘려도 쓰기는 안 줄어요",
   b:`<p>초당 10,000개 중 쓰기가 2,000개예요. 복제본 한 대의 일을 세어 봐요. <b>한 대는 5,000개</b>까지 버텨요.</p>`,
   c:S=>{ const n=S.nr, a=load(10000,20,n); return ctl(range("읽기 복제본","nr",S.nr,1,16,1,n+"대","1대","16대"))+`<p>따라 쓰기 <b>2,000</b> + 읽기 ${num(a.r/n)} = <b>${num(a.rep)}</b>. ${a.rep>5000?"한 대의 한계를 넘어요.":n>=8?"늘려도 2,000 아래로는 못 내려가요.":"버틸 만해요."}</p>`; },
   r:`쓰기가 넘치면 복제본이 아니라 데이터를 나누는 방법(샤딩)을 따져요. 2장에서 이어요.`,
   hud:S=>[["주의 쓰기","초당 2,000",0],["복제본 한 대",`초당 ${num(load(10000,20,S.nr).rep)}`,1]],
   legend:"파란 곳은 따라 쓰기, 노란 곳은 읽기예요.",
   scene:S=>{ const N=[1,2,4,8,16], list=N.includes(S.nr)?N:[...N,S.nr].sort((a,b)=>a-b), B=[], L=[]; list.forEach((n,i)=>{ const x=(i-(list.length-1)/2)*78, rh=8000/n*.02, w=part("bar","w"+n,x,0,{w:52,d:56,h:40,m:"acc"}), r=part("bar","r"+n,x,0,{w:52,d:56,h:Math.max(4,rh),m:n===S.nr?"bad":"sun",grow:1}); r.z=40; B.push(w,r); L.push(n===S.nr?top(r,`${n}대: ${num(2000+8000/n)}`,"sun",-30):under(w,`${n}대`,{tone:"mute"})); }); return {B,L,V:[[0,0,240]]}; }},
  {n:"되짚기",k:"직접 해보기",h:"1장을 상황으로 되짚어요",
   b:`<p>이 상황에는 어떤 방법이 어울릴까요?</p>`,
   c:S=>judge(S,"jr",RECAP,["물리","논리","행 방식","읽기 복제본"]),
   r:`어느 방법이든 지연과 장애를 함께 지켜봐요. 4장에서 전환과 감시를 다뤄요.`,
   hud:S=>[["맞힌 것",`${right(S,"jr",RECAP)} / 4`,1]],
   scene:S=>cards(S,"jr",RECAP,{sp:150})}
  ],{acts:{write:S=>{ S.w=S.w?0:1; }},enter:S=>{ S.w=0; }});

return [P1,L1,B1,S1,G1,R1];
})();
