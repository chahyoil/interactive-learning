"use strict";
/* ═════════ 8장 지키기 ═════════ */
// 열쇠: m으로 색을 바꿔요
ART.c8key=(w,d,h,o)=>{ const m=MAT[o.m||"sun"], y=d*.25, D=d*.5, [a,b]=P(w*.24,d/2,h*.6), r=h*.36, q=v=>v.toFixed(1); return cube(w*.42,y,h*.5,w*.56,D,h*.2,m)+cube(w*.7,y,h*.24,w*.09,D,h*.26,m)+cube(w*.87,y,h*.24,w*.09,D,h*.26,m)+`<circle cx="${q(a+4)}" cy="${q(b+2)}" r="${q(r)}" style="fill:${m[2]}"/><circle cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:${m[1]}"/><circle cx="${q(a)}" cy="${q(b)}" r="${q(r*.45)}" style="fill:var(--stage)"/>`; };
SIZE.c8key=[92,20,64];

const LOGIN=(()=>{
  const PW=[["새봄","봄날산책"],["하늘","초록우산"],["바다","봄날산책"]], hex=s=>hash(s).toString(16).padStart(8,"0"), srv=(id,x,y,o={})=>part("server",id,x,y,{h:88,m:"acc",...o});
  const view1=(k,i)=>k===0?PW[i][1]:k===1?hex(PW[i][1]):hex("소금"+i*37+PW[i][1]);
  const COST=[.001,.1,1,10,100,500], TRY=1e8, dur=s=>s>=86400*365*2?`${num(s/86400/365)}년`:s>=86400*2?`${num(s/86400)}일`:s>=7200?`${num(s/3600)}시간`:s>=120?`${num(s/60)}분`:`${num(s)}초`;
  const code=t=>String(hash("둘만 아는 씨앗"+Math.floor(t/30))%1e6).padStart(6,"0");
  const PK=[["문제 보내기","내 휴대폰에는 이 사이트의 <b>비밀 열쇠</b>가, 사이트에는 짝이 되는 <b>공개 열쇠</b>가 있어요."],["지문 대기","사이트가 매번 다른 문제를 보냈어요."],["답 보내기","지문을 확인한 휴대폰이 비밀 열쇠로 문제에 <b>서명</b>했어요. 열쇠는 휴대폰 밖으로 안 나가요."],["처음부터","공개 열쇠로 서명이 맞는 걸 확인했어요. 들어오세요!"]];
  const OA=[["로그인 단추 누르기","가게는 내 비밀번호를 받지 않아요. 믿을 만한 로그인 회사에 대신 물어볼 거예요."],["로그인하고 허락하기","가게가 나를 <b>로그인 회사 화면으로</b> 보냈어요. 비밀번호는 여기서만 넣어요."],["코드 들고 가게로","로그인 회사가 한 번만 쓸 수 있는 <b>짧은 코드</b>를 줬어요."],["코드를 표로 바꾸기","내 브라우저가 코드를 들고 가게로 돌아왔어요. 이 코드는 곧 못 쓰게 돼요."],["표 확인하기","가게 서버가 로그인 회사에 코드를 <b>직접</b> 보내요. 이 길은 내 브라우저를 지나지 않아요."],["처음부터","가게가 <b>신분 표</b>를 받고 도장, 받는 이, 기한을 확인했어요. 로그인 끝!"]];
  const LIFE=[5,15,60,480,1440], lf=m=>m>=60?m/60+"시간":m+"분", USERS=1e5, fresh=m=>USERS/(m*60);
  // 하루에 맞춰 볼 수 있는 횟수
  const tries=k=>{ if(k===0) return 864000; if(k===2) return 5; let t=0, n=0, w=1; while(t<86400){ n++; t+=w; w=Math.min(900,w*2); } return n; };
  return {id:"login",title:"누구인지 확인하기",sub:"비밀번호를 안전하게 맡고, 새어 나가도 버티게 만들어요.",legend:EX,key:"인증 해시 솔트 argon2 bcrypt OTP 2단계 인증 패스키 세션 토큰 JWT OAuth OIDC 리프레시",
    init:()=>({step:0,how:0,c:0,t:12,site:0,ph:0,way:0,n:4,oa:0,life:1,pol:0}),
    enter:S=>{ S.ph=S.oa=0; }, changed:(S,k)=>{ if(k==="site") S.ph=0; },
    acts:{pk:S=>{ S.ph=S.site?(S.ph>=2?0:S.ph+1):(S.ph+1)%4; }, oa:S=>{ S.oa=(S.oa+1)%6; }},
    goals:[["느린 해시와 소금",1],["두 번째 확인과 패스키",3],["세션과 토큰 고르기",4],["다른 서비스로 로그인",5],["표 거두기와 늦추기",7]],
    hud:S=>[
      ()=>[["바로 보이는 비밀번호",S.how?"0개":"3개",1],["같은 비밀번호인 게",S.how===2?"안 보여요":"보여요",0]],
      ()=>[["한 번 계산",COST[S.c]+"ms",0],["1억 개 맞춰 보기",dur(TRY*COST[S.c]/1000),1],["로그인에 쓸 코어",num(Math.max(1,Math.ceil(50*COST[S.c]/1000)))+"개",0]],
      ()=>[["지금 코드",code(S.t),1],["바뀌기까지",30-S.t%30+"초",0]],
      ()=>[["연 주소",S.site?"shop-example.help":"shop.example",0],["결과",S.site?(S.ph===2?"열쇠가 없어요":"아직"):S.ph===3?"들어왔어요":"아직",1]],
      ()=>[["저장소에 묻기",`초당 ${num(S.way?0:1000*S.n)}번`,1],["내보내면 막히기까지",S.way?"표 기한만큼":"바로",0]],
      ()=>[["단계",`${S.oa+1} / 6`,0],["가게가 아는 것",S.oa===5?"내 이름":"아직 몰라요",1]],
      ()=>[["훔친 표가 통하는 시간","길면 "+lf(LIFE[S.life]),1],["새 표 받기",`초당 ${num(fresh(LIFE[S.life]))}번`,0]],
      ()=>[["하루에 해 볼 수 있는 횟수",num(tries(S.pol))+"번",1]]][S.step](),
    steps:[
      {n:"그대로 두면",k:"직접 해보기",h:"창고가 새면 무엇이 보일까요?",legend:"해시는 짧은 계산으로 흉내 낸 값이에요.",
       b:`<p>비밀번호를 글자 그대로 적어 두면, 표가 한 번 샜을 때 모두 드러나요. <b>해시</b>는 되돌릴 수 없게 갈아 버린 값이에요. 새봄과 바다는 비밀번호가 같아요.</p>`,
       c:S=>ctl(picks("적어 두는 방법","how",["글자 그대로","해시","소금 치고 해시"],S.how))+`<p>${["셋 다 바로 보여요. 같은 비밀번호를 쓰는 <b>다른 사이트</b>까지 위험해져요.","글자는 안 보이지만 새봄과 바다의 값이 <b>똑같아요.</b> 하나를 알아내면 둘 다 알게 돼요.","사람마다 다른 글자(<b>소금</b>)를 섞었어요. 같은 비밀번호인데도 값이 달라요."][S.how]}</p>`,
       r:`소금은 비밀이 아니라 해시 옆에 함께 적어 둬요. 로그인할 때 같은 소금을 섞어 다시 갈아 견줘요.`,
       scene:S=>{ const s=srv("srv",-270,0), d=part("db","db",-90,0,{m:S.how?"violet":"bad",icon:S.how?"lock":"eye"}), b=part("c7board","leak",160,0,{title:"새어 나간 표",w:220,h:134,fs:16,rows:PW.map((p,i)=>[p[0],view1(S.how,i)]),mark:S.how===0?{0:"bad",1:"bad",2:"bad"}:S.how===1?{0:"sun",2:"sun"}:{0:"ok",1:"ok",2:"ok"}}); return {B:[s,d,b],L:[under(s,"가게 서버"),under(d,"회원 창고"),above(b,["모두 읽혀요","같은 값이 보여요","알아볼 수 없어요"][S.how],{tone:["bad","sun","ok"][S.how]})],W:[link(s,d),{...link(d,b),tone:"cut"}]}; }},
      {n:"느린 해시",k:"직접 해보기",h:"일부러 느리게 갈아요",legend:"코어 하나로 했을 때의 어림이에요. 전용 장비는 더 빨라요.",
       b:`<p>표를 훔친 쪽은 흔한 비밀번호를 하나씩 갈아서 견줘요. 그래서 <b>한 번 가는 데 오래 걸리게</b> 만들면 지키는 쪽이 유리해요. 우리 가게는 초당 50명이 로그인해요.</p>`,
       c:S=>ctl(range("한 번 가는 시간","c",S.c,0,5,1,COST[S.c]+"ms","빠른 해시","아주 느린 해시"))+`<p>1억 개를 맞춰 보는 데 <b>${dur(TRY*COST[S.c]/1000)}</b>. ${S.c<3?"표가 새면 버틸 시간이 너무 짧아요.":S.c<5?"한 번 로그인할 때는 티가 안 나지만, 1억 번이면 큰 벽이에요.":"튼튼하지만 로그인만으로 코어 25개를 써요. 알맞은 곳에서 멈춰요."}</p>`,
       r:`Argon2id, scrypt, bcrypt처럼 비밀번호용으로 만든 것을 써요. 빠른 SHA-256만으로는 부족해요.`,
       scene:S=>{ const T=TRY*COST[S.c]/1000, a=part("clock","ck",-230,0,{w:96,d:96,h:120,t:(S.c+.4)/6}), b=part("bar","wall",10,0,{w:110,d:130,h:14+S.c*34,m:S.c<3?"bad":"green",grow:1}), core=Math.max(1,Math.ceil(50*COST[S.c]/1000)), n=Math.min(6,Math.ceil(core/4)), v=seq(n,i=>part("server","s"+i,225+(i%2)*92,-90+Math.floor(i/2)*90,{w:60,d:54,h:62,n:3,m:"acc",st:n>4?"busy":"ok"})); return {B:[a,b,...v],L:[under(a,`한 번에 ${COST[S.c]}ms`),above(b,dur(T),{tone:S.c<3?"bad":"ok"}),under(b,"1억 개를 맞춰 보는 시간"),above(v[0],core>1?`로그인에 코어 ${core}개`:"로그인은 가뿐해요",{tone:n>4?"sun":"mute"})],W:[link(a,b)],V:[[10,0,200],[290,90,0]]}; }},
      {n:"두 번째 확인",k:"직접 해보기",h:"휴대폰 코드는 왜 자꾸 바뀔까요?",legend:"30초마다 바뀌는 코드를 짧은 계산으로 흉내 냈어요.",
       b:`<p>비밀번호가 새도 <b>내가 가진 것</b>을 한 번 더 확인하면 막을 수 있어요. 휴대폰과 서버가 같은 씨앗과 시계로 <b>따로따로</b> 코드를 만들어요.</p>`,
       c:S=>ctl(range("시간","t",S.t,0,119,1,S.t+"초","0초","2분"))+`<p>휴대폰 <b>${code(S.t)}</b> · 서버 <b>${code(S.t)}</b></p><p>${S.t>29&&S.t%30<5?"방금 새 코드로 바뀌었어요. ":""}서로 연락하지 않았는데도 같아요. 코드는 30초마다 바뀌어요.</p>`,
       r:`이 코드가 OTP예요. 가짜 사이트에 속아 바로 넣으면 뚫릴 수 있어요. 문자로 받는 코드는 가로채일 위험도 더 있어요.`,
       scene:S=>{ const p=part("phone","ph",-230,0,{w:86,d:40,h:140,text:code(S.t),fs:18}), c=part("clock","ck",0,-60,{w:96,d:96,h:120,t:(S.t%30)/30}), s=srv("srv",230,0,{h:110,icon:"check"}), k=seq(4,i=>part("bar","sl"+i,-66+i*44,120,{w:34,d:34,h:i===Math.floor(S.t/30)?34:12,m:i===Math.floor(S.t/30)?"sun":"steel"})); return {B:[p,c,s,...k],L:[above(p,code(S.t),{tone:"sun"}),under(p,"내 휴대폰"),above(s,code(S.t),{tone:"sun"}),under(s,"가게 서버"),above(c,"같은 시계"),{id:"sl",x:0,y:120,z:0,dy:54,text:"30초마다 새 코드",tone:"mute"}],W:[]}; }},
      {n:"패스키",k:"직접 해보기",h:"속아도 열리지 않는 열쇠",
       b:`<p><b>패스키</b>는 외울 게 없어요. 휴대폰이 비밀 열쇠를 품고 있다가 지문을 확인하고 대신 답해 줘요. 진짜와 가짜 사이트에서 해 보세요.</p>`,
       c:S=>ctl(picks("어디에 접속했나요?","site",["진짜 가게","비슷한 가짜"],S.site)+GAP+act("pk",S.site?["문제 받기","지문 대기","처음부터"][S.ph]:PK[S.ph][0]))+`<p>${S.site?["주소가 <b>shop-example.help</b>예요. 언뜻 보면 진짜 같아요.","가짜가 문제를 보냈어요.","휴대폰이 <b>“이 주소의 열쇠는 없어요”</b> 하고 멈췄어요. 사람은 속아도 열쇠는 주소를 봐요."][S.ph]:PK[S.ph][1]}</p>`,
       r:`사이트에는 공개 열쇠만 있어서, 회원 표가 새도 그걸로 로그인할 수 없어요.`,
       scene:S=>{ const p=part("phone","ph",-250,0,{w:78,d:38,h:128,icon:S.ph>=2?(S.site?"x":"check"):S.ph===1?"key":"lock",c:S.ph>=2?(S.site?"var(--bad)":"#3b8152"):"var(--acc)"}), s=part("tower","shop",230,0,{m:S.site?"bad":"white",h:120}), k=part("c8key","sec",-250,150,{m:"sun"}), pk=S.site?null:part("c8key","pub",230,150,{m:"acc"}), m=S.ph===1||(S.ph===2&&!S.site)?part("mail","msg",0,0,{z:2,w:56,m:S.ph===1?"white":"sun"}):null, stop=S.site&&S.ph>=2; return {B:[p,s,k,pk,m].filter(Boolean),L:[above(p,stop?"열쇠가 없어요":S.ph===3?"로그인 끝":"내 휴대폰",{tone:stop||S.ph===3?"ok":"mute"}),under(k,"비밀 열쇠 (안 나가요)",{tone:"sun"}),above(s,S.site?"가짜 가게":"진짜 가게",{tone:S.site?"bad":"mute"}),...(pk?[under(pk,"공개 열쇠")]:[]),...(m?[above(m,S.ph===1?"문제":"서명한 답",{tone:S.ph===1?"mute":"sun"})]:[])],W:[{...link(p,s,{back:S.ph===1}),tone:stop?"cut":"road",arrow:S.ph===1||(S.ph===2&&!S.site)}]}; }},
      {n:"세션과 토큰",k:"직접 해보기",h:"물어볼까요, 표를 믿을까요?",
       b:`<p><b>세션</b>은 번호표만 주고 내용은 저장소에 둬요. <b>토큰</b>은 내용과 도장이 다 적힌 표예요. 초당 1,000번의 요청이 서비스 여러 개를 거쳐요.</p>`,
       c:S=>ctl(picks("방법","way",["세션 번호","서명한 토큰"],S.way)+range("거치는 서비스","n",S.n,1,8,1,S.n+"개","1개","8개"))+`<p>${S.way?"도장만 확인하니 저장소에 안 물어요. 대신 계정을 막아도 <b>기한이 끝날 때까지</b> 표가 통해요.":`서비스마다 물으면 초당 <b>${num(1000*S.n)}번</b> 저장소에 가요. 대신 지우는 순간 바로 막혀요.`}</p>`,
       r:`섞어 쓰기도 해요. 바깥에서는 세션, 현관 안쪽에서는 짧은 토큰을 돌려요.`,
       scene:S=>{ const u=part("laptop","me",-310,-60,{w:96,d:72,h:74}), v=seq(S.n,i=>srv("s"+i,-110+(i%4)*100,-60+Math.floor(i/4)*110,{w:58,d:52,h:64,n:3,icon:S.way?"check":""})), st=part("chip","store",40,190,{icon:"key",m:S.way?"off":"sun",w:104,d:96}), low=S.n>4?80:-30; return {B:[u,...v,st],L:[under(u,S.way?"도장 찍힌 표":"번호표",{tone:"sun"}),above(v[0],S.way?"도장만 봐요":"매번 물어봐요",{tone:S.way?"ok":"sun"}),under(st,S.way?"물을 일 없음":`초당 ${num(1000*S.n)}번`,{tone:S.way?"mute":S.n>5?"bad":"sun"})],W:[{...link(u,v[0]),flow:go2(1)},...v.slice(1).filter((_,i)=>i!==3).map(b=>link(v[v.indexOf(b)-1],b)),...(S.way?[]:v.filter((_,i)=>S.n<=4||i>3).map(b=>({p:[[b.x+b.w/2,b.y+b.d+9,2],[b.x+b.w/2,115,2],[40,115,2],[40,133,2]],tone:"road",flow:go2(1.1,"bad",1)})))],V:[[190,-60,60],[-200,190,0],[190,60,0]]}; }},
      {n:"대신 로그인",k:"직접 해보기",h:"비밀번호를 안 주고 로그인하기",
       b:`<p>“다른 계정으로 로그인”을 누르면 세 곳이 편지를 주고받아요. 이 약속이 <b>OAuth</b>이고, 신분까지 알려 주는 약속이 <b>OIDC</b>예요.</p>`,
       c:S=>ctl(act("oa",OA[S.oa][0]))+`<p>${OA[S.oa][1]}</p>`,
       r:`코드만 가로채서는 못 쓰게, 처음에 만든 비밀 값을 함께 확인해요(PKCE). 돌아올 주소도 미리 등록해요.`,
       scene:S=>{ const k=S.oa, me=part("laptop","me",-250,20,{ui:k===1||k===2?"lock":"web"}), sh=part("tower","shop",130,-150,{h:110,m:k===5?"green":"white"}), id=part("tower","idp",130,160,{h:110,m:"acc",icon:"shield"}), pos=[null,[-10,160,"가게 이름표"],[-10,160,"짧은 코드"],[-10,-150,"짧은 코드"],[130,0,"코드"],[130,0,"신분 표"]][k], m=pos?part(k===5?"doc":"mail","msg",pos[0],pos[1],{z:2,m:["","sun","sun","sun","acc","green"][k],w:46,h:k===5?46:32}):null; return {B:[me,sh,id,m].filter(Boolean),L:[under(me,k===5?"로그인됐어요":"나",{tone:k===5?"ok":"mute"}),above(sh,k===5?"어서 오세요, 새봄 님":"가게",{tone:k===5?"ok":"mute"}),under(id,"로그인 회사"),...(m?[k>3?{id:"p_msg",x:200,y:0,z:20,dy:0,text:pos[2],tone:"sun"}:above(m,pos[2],{tone:"sun"})]:[])],W:[{...link(me,sh,{turn:"y"}),tone:k===3?"sun":"road",arrow:k===3},{...link(me,id,{turn:"y",back:k===2}),tone:k===1||k===2?"sun":"road",arrow:k===1||k===2},{...link(sh,id,{back:k===5}),tone:k>3?"sun":"road",arrow:k>3}]}; }},
      {n:"표 거두기",k:"직접 해보기",h:"짧은 표와 새로 받는 표",legend:SIM,
       b:`<p>한번 준 토큰은 거두기 어려워요. 그래서 일할 때 쓰는 <b>짧은 표</b>와, 그걸 새로 받는 <b>긴 표</b>를 따로 줘요. 10만 명이 쓰는 중이에요.</p>`,
       c:S=>ctl(range("짧은 표의 기한","life",S.life,0,4,1,lf(LIFE[S.life]),"5분","하루"))+`<p>짧은 표를 도둑맞으면 길어야 <b>${lf(LIFE[S.life])}</b> 동안 통해요. 새 표를 내주는 일은 초당 ${num(fresh(LIFE[S.life]))}번이에요. ${S.life===4?"편하지만 하루 종일 위험해요.":S.life===0?"안전하지만 새로 받느라 바빠요.":""}</p>`,
       r:`긴 표(리프레시 토큰)는 쓸 때마다 새것으로 갈아 줘요. 이미 쓴 표가 또 나타나면 훔친 걸로 보고 모두 거둬요.`,
       scene:S=>{ const m=LIFE[S.life], u=part("laptop","me",-280,0,{w:100,d:76,h:78}), a=part("doc","short",-90,-90,{w:20+S.life*22,d:18,h:62,m:S.life>2?"bad":"sun"}), l=part("doc","long",-90,90,{w:96,d:18,h:62,m:"violet"}), s=srv("api",130,-90,{h:80}), i=part("safe","auth",130,90,{w:84,d:70,h:84,icon:"loop"}), b=part("bar","rf",290,90,{w:52,d:48,h:4+Math.sqrt(fresh(m))*4,m:"acc",grow:1}); return {B:[u,a,l,s,i,b],L:[under(u,"나"),above(a,`짧은 표 ${lf(m)}`,{tone:S.life>2?"bad":"sun"}),under(l,"긴 표"),above(s,"일하는 서비스",{tone:"mute"}),under(i,"표 내주는 곳"),above(b,`초당 ${num(fresh(m))}번`)],W:[link(u,a,{at:-190}),{...link(a,s),flow:go2(1.3)},link(u,l,{at:-190}),{...link(l,i),flow:go2(Math.min(6,1+S.life*1.2),"acc",1)}],V:[[290,90,130]]}; }},
      {n:"늦추기",k:"직접 해보기",h:"자꾸 틀리면 천천히 받아요",legend:SIM,
       b:`<p>누군가 비밀번호를 계속 틀려요. 그냥 두면 하루에 몇 번이나 해 볼 수 있을까요? 틀릴 때마다 <b>기다리는 시간</b>을 두 배로 늘려 봐요.</p>`,
       c:S=>ctl(picks("틀렸을 때","pol",["그냥 둬요","점점 늦춰요","5번이면 잠가요"],S.pol))+`<p>${["1초에 10번씩 하면 하루 <b>864,000번</b>이에요.",`1초, 2초, 4초…로 늘려 15분까지 기다리게 하면 하루 <b>${num(tries(1))}번</b>뿐이에요. 주인은 잠깐만 기다리면 돼요.`,"가장 적지만, 남이 일부러 틀려서 <b>주인을 못 들어오게</b> 할 수 있어요."][S.pol]}</p>`,
       r:`한 계정뿐 아니라 보내는 곳도 함께 세요. 이미 새어 나간 비밀번호는 처음부터 못 쓰게 해요.`,
       scene:S=>{ const u=part("laptop","me",-300,0,{ui:"err",w:104,d:78,h:80}), g=part("c7gate","gt",-130,0,{open:S.pol===0,icon:S.pol===2?"lock":"clock",m:S.pol===1?"sun":"bad"}), w=S.pol===1?[1,2,4,8,16,32]:seq(S.pol?5:6,()=>0), B=w.map((x,i)=>part("bar","w"+i,-10+i*56,0,{w:40,d:56,h:6+x*4.2,m:S.pol===0?"bad":S.pol===1?"sun":"steel",grow:1,delay:i*60})), lk=S.pol===2?part("safe","lk",320,0,{m:"bad"}):null; return {B:[u,g,...B,...(lk?[lk]:[])],L:[under(u,"또 틀렸어요",{tone:"bad"}),above(g,["막지 않아요","기다리세요","다섯 번까지"][S.pol],{tone:S.pol?"sun":"bad"}),...(S.pol===1?[above(B[5],"32초 기다림",{tone:"sun"}),under(B[0],"1초")]:S.pol===2?[under(B[2],"다섯 번",{dy:66}),above(lk,"주인도 못 들어와요",{tone:"bad"})]:[under(B[2],"기다림 없음",{tone:"bad",dy:66})])],W:[{...link(u,g),flow:go2(S.pol?2.4:.7,"bad",S.pol?1:4)},link(g,B[0])],V:[[310,0,150]]}; }}
    ]};
})();

const PERMIT=(()=>{
  const hex=s=>hash(s).toString(16).padStart(8,"0").slice(0,6), srv=(id,x,y,o={})=>part("server",id,x,y,{h:84,m:"acc",...o});
  const WHO=[["이름표 없는 사람","401",0,0,"누구인지부터 몰라요. 로그인하고 오라고 해요."],["손님 새봄","403",1,0,"누구인지는 알아요. 하지만 관리 화면을 열 <b>허락</b>은 없어요."],["관리자 하늘","200",1,1,"누구인지도 알고, 허락도 있어요."]];
  const DO=["주문 보기","환불하기","재고 고치기","권한 바꾸기"], ROLE=[["손님",[1,0,0,0],"자기 주문만 봐요."],["상담원",[1,1,0,0],"손님을 도와 환불까지 해요."],["창고 직원",[1,0,1,0],"주문을 보고 물건 수를 고쳐요."],["관리자",[1,1,1,1],"사람을 넣고 빼요. <b>꼭 필요한 몇 명</b>만 맡아요."]];
  const rule=S=>[["담당 지역이 같다",S.area===0],["9시부터 18시 사이다",S.h>=9&&S.h<18],["10만 원 이하다",S.won<=10]], okAll=S=>rule(S).every(r=>r[1]);
  const ORDER=[["1041","새봄","운동화"],["1042","하늘","목걸이"]];
  const PERM=[["주문 읽기",1],["메일 보내기",1],["결제 기록 보기",0],["손님 주소 고치기",0],["표 지우기",0]], ON=S=>PERM.map((_,i)=>S.mask>>i&1), extra=S=>ON(S).filter((v,i)=>v&&!PERM[i][1]).length, lack=S=>ON(S).filter((v,i)=>!v&&PERM[i][1]).length;
  const SV=["현관","주문","결제","재고","알림","통계"], EDGE=[[0,1],[1,2],[1,3],[1,4]], reach=S=>SV.map((_,i)=>i!==S.hit&&(S.mtls?EDGE.some(([a,b])=>a===S.hit&&b===i):true)), nOf=S=>reach(S).filter(Boolean).length;
  const LOG=["하늘이 환불함","바다가 재고 고침","하늘이 권한 줌","새봄이 주소 바꿈","바다가 로그아웃"];
  // 앞줄의 도장까지 넣어 새 도장을 만들어요
  const chain=a=>{ let p="처음"; return a.map(t=>p=hex(p+t)); }, stamps=chain(LOG), now=S=>chain(LOG.slice(0,S.len).map((t,i)=>S.fake&&i===1?"아무 일 없었음":t)), wrong=S=>now(S).filter((x,i)=>x!==stamps[i]).length;
  return {id:"permit",title:"어디까지 해도 되는지",sub:"누구인지 아는 것과, 해도 되는지 아는 것은 달라요.",legend:EX,key:"인가 권한 RBAC ABAC 최소 권한 제로 트러스트 mTLS 감사 로그 IDOR 401 403",
    init:()=>({step:0,who:1,role:1,n:50,area:0,h:14,won:7,ord:1,chk:0,t:-1,mask:31,hit:4,mtls:0,len:3,fake:0}),
    enter:S=>{ S.fake=0; S.len=3; }, changed:(S,k)=>{ if(k==="t") S.mask^=1<<S.t; },
    acts:{add:S=>{ S.len=S.len>=5?1:S.len+1; if(S.len<2) S.fake=0; }, fake:S=>{ if(S.len<2) S.len=2; S.fake=S.fake?0:1; }},
    goals:[["확인과 허락의 차이",0],["역할과 속성",2],["서버에서 주인 확인",3],["꼭 필요한 만큼만",4],["서로 확인하고 기록하기",6]],
    hud:S=>[
      ()=>[["누구인지",WHO[S.who][2]?"알아요":"몰라요",0],["서버의 답",WHO[S.who][1],1]],
      ()=>[["사람마다 적으면",num(S.n*4)+"칸",0],["역할로 묶으면",num(S.n+16)+"칸",1]],
      ()=>[["맞는 조건",rule(S).filter(r=>r[1]).length+" / 3",0],["환불",okAll(S)?"해도 돼요":"안 돼요",1]],
      ()=>[["로그인한 사람","새봄",0],["서버의 답",S.ord===0?"200":S.ord===2||S.chk?"404":"200 (남의 것!)",1]],
      ()=>[["빠진 권한",lack(S)+"개",0],["남는 권한",extra(S)+"개",1]],
      ()=>[["뚫린 곳",SV[S.hit],0],["바로 부를 수 있는 곳",nOf(S)+"곳",1]],
      ()=>[["기록",S.len+"줄",0],["도장이 어긋난 줄",wrong(S)+"줄",1]]][S.step](),
    steps:[
      {n:"두 개의 문",k:"직접 해보기",h:"누구세요? 그리고, 해도 되나요?",
       b:`<p>건물에 들어올 때 이름표를 보는 것이 <b>인증</b>, 그 이름표로 이 방을 열어도 되는지 보는 것이 <b>인가</b>예요. 관리 화면으로 가 보세요.</p>`,
       c:S=>ctl(picks("누가 왔나요?","who",WHO.map(w=>w[0]),S.who))+`<p><b>${WHO[S.who][1]}</b> · ${WHO[S.who][4]}</p>`,
       r:`숫자 401은 “누구인지 몰라요”, 403은 “알지만 안 돼요”라는 뜻으로 써요.`,
       scene:S=>{ const w=WHO[S.who], p=part("person","p",w[2]?(w[3]?195:-10):-220,0,{w:50,d:50,h:80,m:["off","acc","sun"][S.who]}), a=part("c7gate","g1",-120,0,{open:w[2],icon:"key"}), b=part("c7gate","g2",100,0,{open:w[3],icon:"shield"}), m=part("monitor","adm",310,0,{icon:"gear",st:w[3]?"ok":"busy"}); return {B:[p,a,b,m],L:[under(p,w[0],{tone:w[3]?"ok":"mute"}),above(a,"누구인지 확인",{tone:w[2]?"ok":"bad"}),above(b,"해도 되는지 허락",{tone:w[3]?"ok":w[2]?"bad":"mute"}),under(m,"관리 화면")],W:[{p:[[-290,0,1],[240,0,1]],tone:"road"}]}; }},
      {n:"역할",k:"직접 해보기",h:"사람 말고 역할에 줘요",
       b:`<p>사람마다 적으면 금세 엉켜요. 할 일은 <b>역할</b>에 적고, 사람에게는 역할만 줘요(RBAC).</p>`,
       c:S=>ctl(picks("역할","role",ROLE.map(r=>r[0]),S.role)+range("사람 수","n",S.n,10,500,10,S.n+"명","10명","500명"))+`<p>${ROLE[S.role][2]} ${num(S.n*4)}칸 대신 사람 ${S.n}칸 + 역할 16칸이면 돼요.</p>`,
       r:`예외가 생길 때마다 역할을 새로 만들면 역할이 사람만큼 많아져요.`,
       scene:S=>{ const c=part("crowd","cr",-290,0,{w:130,d:116,n:Math.min(20,4+Math.round(S.n/28))}), M=["steel","sun","green","acc"], v=ROLE.map((r,i)=>part("safe","r"+i,-60,(i-1.5)*98,{w:58,d:50,h:i===S.role?72:46,m:i===S.role?M[i]:"white",icon:["heart","chat","save","crown"][i],hit:["role",i]})), b=part("c7board","do",225,20,{title:ROLE[S.role][0]+"의 할 일",w:180,h:146,fs:15,rows:DO.map((t,i)=>[t,ROLE[S.role][1][i]?"✓":"✗"]),mark:Object.fromEntries(DO.map((_,i)=>[i,ROLE[S.role][1][i]?"ok":"off"]))}); return {B:[c,...v,b],L:[above(c,S.n+"명"),above(v[S.role],ROLE[S.role][0],{tone:"sun"})],W:[...v.map((x,i)=>({...link(c,x,{at:-160}),flow:i===S.role?go2(1.4,"sun",1):null})),{...link(v[S.role],b,{at:30}),flow:go2(1.4,"green")}]}; }},
      {n:"형편 보기",k:"직접 해보기",h:"같은 상담원도 때에 따라 달라요",
       b:`<p>역할만으로는 “우리 지역 주문만, 일하는 시간에만”을 적기 어려워요. 사람, 물건, 때의 <b>속성</b>을 보고 정하는 게 <b>ABAC</b>예요. 상담원은 서울 담당이에요.</p>`,
       c:S=>ctl(picks("주문한 곳","area",["서울","부산"],S.area)+range("지금","h",S.h,0,23,1,S.h+"시","0시","23시")+range("환불할 돈","won",S.won,1,30,1,S.won+"만 원","1만","30만"))+`<p>${okAll(S)?"세 조건이 모두 맞아서 <b>바로 환불</b>할 수 있어요.":`‘${rule(S).find(r=>!r[1])[0]}’에 맞지 않아요. 윗사람에게 넘겨요.`}</p>`,
       scene:S=>{ const ok=okAll(S), p=part("person","p",-300,0,{w:50,d:50,h:80,m:"sun"}), R=rule(S), b=part("c7board","rule",-90,0,{title:"환불 규칙",w:200,h:128,fs:15,rows:R.map(r=>[r[0],r[1]?"✓":"✗"]),mark:Object.fromEntries(R.map((r,i)=>[i,r[1]?"ok":"bad"]))}), g=part("c7gate","g1",110,0,{open:ok,icon:"shield"}), m=part("pack","won",260,0,{w:64+S.won,d:56+S.won*.6,h:34+S.won,m:ok?"green":"off",text:S.won+"만",fs:18}); return {B:[p,b,g,m],L:[under(p,"상담원 (서울)"),above(g,ok?"허락":"막음",{tone:ok?"ok":"bad"}),under(m,`${S.area?"부산":"서울"} 주문`)],W:[link(p,b),link(b,g),{...link(g,m),tone:ok?"road":"cut",flow:ok?go2(1.1,"green",1):null}]}; }},
      {n:"남의 주문",k:"직접 해보기",h:"주소창의 번호를 바꾸면?",
       b:`<p>새봄이 <b>/orders/1041</b>로 자기 주문을 봐요. 번호만 1042로 바꿔도 하늘의 주문이 보이면 큰일이에요. 서버가 <b>주인을 확인</b>해야 해요.</p>`,
       c:S=>ctl(picks("새봄이 부른 번호","ord",["1041 (내 것)","1042 (남의 것)","9999 (없음)"],S.ord)+GAP+picks("서버의 주인 확인","chk",["안 해요","해요"],S.chk))+`<p>${S.ord===0?"내 주문이라 잘 보여요.":S.ord===2?"없는 번호라 “없어요” 하고 답해요.":S.chk?"“없어요” 하고 답해요. 남의 주문이 <b>있다는 것조차</b> 알려 주지 않아요.":"로그인은 했으니 그냥 보여 줬어요. <b>남의 주문이 새어 나갔어요!</b>"}</p>`,
       r:`화면에서 단추를 숨기는 걸로는 부족해요. 보기, 고치기, 지우기마다 서버에서 확인해요.`,
       scene:S=>{ const leak=S.ord===1&&!S.chk, see=S.ord===0||leak, u=part("laptop","me",-300,0,{ui:"blank",text:see?ORDER[S.ord][2]:"없어요",fs:17}), g=S.chk?part("c7gate","g1",70,0,{open:S.ord===0,icon:"shield"}):null, s=srv("srv",-90,0), b=part("c7board","tb",235,0,{title:"주문 표",w:170,h:104,fs:15,rows:ORDER.map(o=>[o[0]+" "+o[1],o[2]]),mark:see?{[S.ord]:leak?"bad":"ok"}:{}}); return {B:[u,g,s,b].filter(Boolean),L:[under(u,"새봄"),above(u,leak?"남의 주문이 보여요!":S.ord===0?"내 주문":"없어요",{tone:leak?"bad":S.ord===0?"ok":"mute"}),...(g?[above(g,"주인인가요?",{tone:S.ord===0?"ok":"sun"})]:[]),under(s,"주문 서비스")],W:[{...link(u,s),flow:go2(1.5,"sun",1)},...(g?[link(s,g),{...link(g,b),flow:see?{...go2(1.4,"green",1),rev:1}:null}]:[{...link(s,b),flow:see?{...go2(1.4,leak?"bad":"green"),rev:1}:null}])]}; }},
      {n:"필요한 만큼",k:"직접 해보기",h:"알림 서비스에 무엇을 줄까요?",
       b:`<p>알림 서비스는 주문을 읽고 메일을 보내요. 편하다고 다 주면, 이 서비스가 뚫릴 때 다 잃어요. <b>꼭 필요한 권한만</b> 남겨 보세요.</p>`,
       c:S=>ctl(`<div class="lb">눌러서 주거나 빼요</div><div class="picks">${PERM.map((p,i)=>`<button type="button" data-set="t" data-val="${i}" aria-pressed="${!!ON(S)[i]}">${p[0]}</button>`).join("")}</div>`)+`<p>${lack(S)?`${josa(PERM.find((p,i)=>p[1]&&!ON(S)[i])[0],"이","가")} 없어서 <b>일을 못 해요.</b>`:extra(S)?`일은 되지만 필요 없는 권한이 <b>${extra(S)}개</b> 남았어요.`:"딱 맞아요. 이 서비스가 뚫려도 결제 기록과 표는 안전해요."}</p>`,
       r:`이걸 최소 권한이라고 해요. 처음엔 막아 두고, 필요할 때 하나씩 열어요.`,
       scene:S=>{ const o=ON(S), s=srv("srv",-180,0,{h:110,icon:"bell",st:lack(S)?"busy":"ok"}), K=[["doc",{w:56,d:20,h:66}],["mail",{w:62,d:24,h:42}],["db",{w:66,d:66,h:58}],["tower",{w:62,d:56,h:66}],["safe",{icon:"x",w:60,d:52,h:58}]], v=PERM.map((p,i)=>{ const [a,q]=K[i]; return part(a,"o"+i,140,(i-2)*98,{...q,m:o[i]?(p[1]?"green":"bad"):"off",hit:["t",i]}); }); return {B:[s,...v],L:[under(s,"알림 서비스"),...v.map((b,i)=>({id:"o"+i,x:b.x+b.w+70,y:b.y+b.d/2-40,z:16,dy:0,text:PERM[i][0],tone:o[i]?(PERM[i][1]?"ok":"bad"):"mute"}))],W:v.map((b,i)=>({...link(s,b,{at:0}),tone:o[i]?"road":"mute",flow:o[i]?go2(1.8,PERM[i][1]?"green":"bad",1):null}))}; }},
      {n:"안쪽도 확인",k:"직접 해보기",h:"담장 안이라고 믿지 않아요",
       b:`<p>안쪽끼리 확인하지 않으면 하나가 뚫렸을 때 <b>모두</b>에게 닿아요. 부를 때마다 신분증을 보고 정해진 상대만 받아요.</p>`,
       c:S=>ctl(picks("뚫린 곳","hit",SV,S.hit)+GAP+picks("안쪽 규칙","mtls",["안쪽은 믿기","서로 확인하기"],S.mtls))+`<p>${josa(SV[S.hit],"이","가")} 뚫리면 ${nOf(S)?`<b>${nOf(S)}곳</b>을 바로 부를 수 있어요. `:""}${S.mtls?(nOf(S)?"일하느라 꼭 불러야 하는 곳뿐이에요.":"남을 부를 일이 없는 서비스라 <b>여기서 막혀요.</b>"):"확인하지 않으니 아무 데나 갈 수 있어요."}</p>`,
       r:`늘 확인하는 생각이 제로 트러스트, 서로 인증서를 보이는 방법이 mTLS예요.`,
       scene:S=>{ const X=[-280,-90,150,150,150,-90], Y=[0,0,-140,0,140,170], r=reach(S), v=SV.map((t,i)=>srv("s"+i,X[i],Y[i],{w:68,d:60,h:72,n:3,m:i===S.hit?"bad":r[i]?"sun":"green",st:i===S.hit?"bad":"ok",hit:["hit",i]})), low=i=>i===0||i===1||i===5; return {B:v,L:v.map((b,i)=>({id:"n"+i,x:b.x+b.w/2,y:b.y+b.d/2,z:low(i)?0:72,dy:low(i)?52:-24,text:SV[i]+(i===S.hit?" · 뚫림":""),tone:i===S.hit?"bad":r[i]?"sun":"ok"})),W:EDGE.map(([a,b])=>({...link(v[a],v[b],{at:30}),flow:a===S.hit?go2(1.2,"bad",1):null}))}; }},
      {n:"기록 남기기",k:"직접 해보기",h:"누가 무엇을 했을까요?",legend:SIM,
       b:`<p>중요한 일은 <b>감사 기록</b>에 한 줄씩 덧붙여요. 줄마다 앞줄까지 넣어 만든 도장을 찍으면, 몰래 고친 걸 알아챌 수 있어요.</p>`,
       c:S=>ctl(act("add",S.len>=5?"새로 시작":"한 줄 더하기")+act("fake",S.fake?"원래대로":"2번째 줄 몰래 고치기",1))+`<p>${S.fake?`2번째 줄부터 도장이 어긋나서 <b>${wrong(S)}줄</b>이 들통났어요.${S.len>2?" 뒷줄 도장에 앞줄이 들어 있으니까요.":""}`:"다시 계산한 도장이 모두 맞아요."}</p>`,
       r:`언제 했는지도 함께 적고, 고칠 수 없는 다른 곳에도 보내 둬요. 비밀번호나 카드 번호는 적지 않아요.`,
       scene:S=>{ const nw=now(S), H=30+S.len*28, a=part("c7board","log",-150,0,{title:"감사 기록",w:200,h:H,fs:14.5,rows:LOG.slice(0,S.len).map((t,i)=>`${i+1}. ${S.fake&&i===1?"아무 일 없었음":t}`),mark:S.fake?{1:"bad"}:{}}), b=part("c7board","st",50,0,{title:"적힌 도장",w:120,h:H,fs:14.5,rows:stamps.slice(0,S.len)}), c=part("c7board","nw",210,0,{title:"다시 계산",w:120,h:H,fs:14.5,rows:nw,mark:Object.fromEntries(nw.map((x,i)=>[i,x!==stamps[i]?"bad":"ok"]))}); return {B:[a,b,c],L:[above(c,S.fake?"어긋났어요":"모두 맞아요",{tone:S.fake?"bad":"ok"})],W:[],V:[[-120,0,200],[-240,60,0]]}; }}
    ]};
})();

const CRYPT=(()=>{
  const srv=(id,x,y,o={})=>part("server",id,x,y,{h:84,m:"acc",...o});
  const TXT=["HELLO","SEE YOU AT 3"], shift=(s,k)=>[...s].map(c=>c>="A"&&c<="Z"?String.fromCharCode((c.charCodeAt(0)-65+k+26*4)%26+65):c).join(""), open1=S=>shift(shift(TXT[S.tx],S.k),-(S.k+(S.key?3:0)));
  // 작은 수로 해 보는 RSA: 61 × 53 = 3233
  const MOD=3233, PUB=17, SEC=2753, pw=(b,e)=>{ let r=1; b%=MOD; while(e){ if(e&1) r=r*b%MOD; b=b*b%MOD; e>>=1; } return r; }, lock2=S=>pw(S.msg,PUB), open2=S=>pw(lock2(S),S.k2?PUB:SEC);
  const SZ=[["짧은 글 1KB",1e3],["사진 1MB",1e6],["동영상 100MB",1e8],["영화 1GB",1e9]], RSAPS=1500, CHUNK=190, slow=b=>Math.ceil(b/CHUNK)/RSAPS*1000, fast=b=>1000/RSAPS+b/1e9*1000, tm=v=>v>=120000?num(v/60000)+"분":ms(v), cost=S=>S.mix?fast(SZ[S.sz][1]):slow(SZ[S.sz][1]);
  const CERT=[["멀쩡함","도장을 거슬러 올라가니 브라우저가 이미 믿는 <b>뿌리</b>에 닿았어요.",9],["기한이 지남","가게 인증서의 기한이 끝났어요. 도장은 맞아도 더는 믿지 않아요.",2],["이름이 다름","인증서에 적힌 이름이 내가 연 주소와 달라요. 다른 곳에 닿았을 수 있어요.",2],["모르는 뿌리","끝까지 올라갔는데 내 브라우저가 <b>모르는 기관</b>이에요. 도장 자체는 누구나 만들 수 있어요.",0]];
  const LOST=["디스크 도난","백업이 샘","프로그램이 뚫림"], opened=S=>S.lost===2||!S.vault;
  const EVERY=[7,30,90,365], DAY=40e9, TOTAL=100e12, KEYS=1e6, redo=w=>w?KEYS*.001:TOTAL/1e9, hm=s=>s>=7200?num1(Math.round(s/360)/10)+"시간":"약 "+num(s/60)+"분";
  const FIELD=[["이름",1],["전화번호",1],["주소",1],["생일",0],["주민등록번호",0],["직업",0]], ON=S=>FIELD.map((_,i)=>S.mask>>i&1), over=S=>ON(S).filter((v,i)=>v&&!FIELD[i][1]).length, miss=S=>ON(S).filter((v,i)=>!v&&FIELD[i][1]).length;
  const VIEW=[["손님 본인",["이새봄","010-1234-5678","서울 마포구 1길 2","신발 2켤레"],"자기 정보는 그대로 봐요. 고치거나 지워 달라고 할 수도 있어요."],["상담원",["이*봄","010-****-5678","서울 마포구 ***","신발 2켤레"],"본인이 맞는지 물어볼 만큼만 보여요. 전화번호는 뒤 네 자리면 충분해요."],["배송 기사",["이새봄","임시 번호","서울 마포구 1길 2","상자 1개"],"주소는 알아야 하지만 진짜 전화번호는 몰라도 돼요."],["통계팀",["(없음)","(없음)","서울","신발 2켤레"],"누구인지는 필요 없어요. 지역과 물건 수만 남겨요."]], hid=S=>VIEW[S.who][1].filter((t,i)=>t!==VIEW[0][1][i]).length;
  return {id:"crypt",title:"잠그고 가리기",sub:"엿보고 훔쳐 가도 읽을 수 없게, 애초에 가진 것도 적게.",legend:EX,key:"암호화 대칭키 공개키 RSA AES TLS 인증서 KMS 봉투 암호화 키 교체 마스킹 개인정보",
    init:()=>({step:0,tx:0,k:3,key:0,msg:42,k2:0,sz:1,mix:0,cert:0,lost:0,vault:0,ev:2,rw:0,t:-1,mask:63,who:1}),
    changed:(S,k)=>{ if(k==="t") S.mask^=1<<S.t; },
    goals:[["열쇠 하나와 둘",1],["섞어 쓰는 까닭",2],["믿음의 사슬",3],["열쇠 금고와 갈기",5],["덜 모으고 가리기",7]],
    hud:S=>[
      ()=>[["잠근 글",shift(TXT[S.tx],S.k),0],["열어 본 글",open1(S),1]],
      ()=>[["잠근 수",num(lock2(S)),0],["열어 본 수",num(open2(S)),1]],
      ()=>[["크기",SZ[S.sz][0].split(" ").at(-1),0],["푸는 시간",tm(cost(S)),1]],
      ()=>[["연 주소","shop.example",0],["브라우저",S.cert?"경고 화면":"열어요",1]],
      ()=>[["데이터","잠겨 있음",0],["도둑이 읽을 수 있나",opened(S)?"읽어요":"못 읽어요",1]],
      ()=>[["한 열쇠로 잠근 양",bytes(DAY*EVERY[S.ev]),1],["가는 데 걸리는 일",hm(redo(S.rw)),0]],
      ()=>[["모으는 것",ON(S).filter(Boolean).length+"가지",0],["없어도 되는 것",over(S)+"가지",1]],
      ()=>[["보는 사람",VIEW[S.who][0],0],["원래와 다른 칸",hid(S)+" / 4",1]]][S.step](),
    steps:[
      {n:"한 열쇠",k:"직접 해보기",h:"같은 열쇠로 잠그고 열어요",legend:"글자를 밀어서 잠그는 장난감 암호예요.",
       b:`<p>글자를 몇 칸 밀어 잠가요. 민 칸 수가 <b>열쇠</b>예요. 열 때도 같은 열쇠를 써서 <b>대칭키</b> 암호라고 해요.</p>`,
       c:S=>ctl(picks("보낼 글","tx",TXT,S.tx)+range("열쇠 (미는 칸 수)","k",S.k,1,25,1,S.k+"칸","1칸","25칸")+picks("받는 사람의 열쇠","key",["같은 열쇠","다른 열쇠"],S.key))+`<p>${S.key?"열쇠가 달라서 엉뚱한 글이 나왔어요.":"같은 만큼 되돌려 밀어 글이 돌아왔어요."}</p>`,
       r:`이 암호는 25번이면 풀려요. 진짜로 쓰는 AES는 열쇠가 적어도 2의 128제곱 가지예요.`,
       scene:S=>{ const w=S.tx?136:96, a=part("c7board","pl",-290,0,{rows:[TXT[S.tx]],w,h:54,fs:16}), k1=part("safe","k1",-140,0,{icon:"key",m:"sun"}), b=part("c7board","ct",10,0,{rows:[shift(TXT[S.tx],S.k)],w,h:54,fs:16,m:"steel"}), k2=part("safe","k2",160,0,{icon:"key",m:S.key?"bad":"sun"}), c=part("c7board","op",310,0,{rows:[open1(S)],w,h:54,fs:16,mark:{0:S.key?"bad":"ok"}}); return {B:[a,k1,b,k2,c],L:[under(a,"보낼 글"),above(k1,`열쇠 ${S.k}`,{tone:"sun"}),under(b,"길에서 보이는 글"),above(k2,`열쇠 ${S.key?S.k+3:S.k}`,{tone:S.key?"bad":"sun"}),under(c,S.key?"못 읽어요":"열렸어요",{tone:S.key?"bad":"ok"})],W:[link(a,k1),link(k1,b),link(b,k2),link(k2,c)]}; }},
      {n:"열쇠 둘",k:"직접 해보기",h:"잠그는 열쇠를 나눠 줘요",legend:"아주 작은 수로 실제 계산한 RSA예요.",
       b:`<p>한 열쇠는 몰래 건네기가 어려워요. 그래서 누구에게나 주는 <b>공개 열쇠</b>로 잠그고, 짝이 되는 <b>비밀 열쇠</b>로만 열어요.</p>`,
       c:S=>ctl(range("보낼 수","msg",S.msg,2,99,1,S.msg,"2","99")+picks("무엇으로 열까요?","k2",["비밀 열쇠","공개 열쇠"],S.k2))+`<p>잠그기: ${S.msg}<sup>17</sup> ÷ 3233의 나머지 <b>${lock2(S)}</b><br>열기: ${lock2(S)}<sup>${S.k2?17:2753}</sup> ÷ 3233의 나머지 <b>${open2(S)}</b></p><p>${S.k2?"잠근 열쇠로는 열리지 않아요.":"비밀 열쇠로 원래 수가 나왔어요."}</p>`,
       r:`진짜 RSA는 600자리가 넘는 수를 써요. 비밀 열쇠로는 서명도 해요.`,
       scene:S=>{ const u=part("person","me",-290,0,{w:50,d:50,h:80,m:"acc"}), k1=part("c8key","pub",-70,-130,{m:"acc"}), b=part("safe","box",-70,0,{w:92,d:78,h:86}), k2=part("c8key","sec",130,-130,{m:S.k2?"acc":"sun"}), o=part("person","you",290,0,{w:50,d:50,h:80,m:"violet"}), d=part("c7board","op",130,0,{rows:[String(open2(S))],w:92,h:58,fs:24,mark:{0:S.k2?"bad":"ok"}}); return {B:[u,k1,b,k2,d,o],L:[above(u,`보낼 수 ${S.msg}`),above(k1,"공개 열쇠로 잠금"),under(b,`잠근 수 ${lock2(S)}`,{tone:"mute"}),above(k2,S.k2?"공개 열쇠로 열기":"비밀 열쇠로 열기",{tone:S.k2?"bad":"sun"}),under(d,S.k2?"엉뚱한 수":"원래 수",{tone:S.k2?"bad":"ok"}),above(o,"받는 사람",{tone:"mute"})],W:[link(u,b),link(b,d),link(d,o),link(k1,b),link(k2,d)]}; }},
      {n:"섞어 쓰기",k:"직접 해보기",h:"큰 짐은 한 열쇠, 열쇠는 둘로",legend:"코어 하나의 어림값이에요. 기계마다 달라요.",
       b:`<p>열쇠 둘짜리는 안전하게 건네지만 <b>느려요.</b> 190바이트씩 1초에 1,500번 푼다고 해 볼게요. 한 열쇠 암호는 1초에 1GB예요.</p>`,
       c:S=>ctl(picks("보낼 것","sz",SZ.map(s=>s[0]),S.sz)+GAP+picks("방법","mix",["열쇠 둘로만","섞어서"],S.mix))+`<p><b>${tm(cost(S))}</b>. ${S.mix?"짐은 한 열쇠로, <b>그 열쇠만</b> 공개 열쇠로 잠가요.":S.sz===0?"짧은 글이면 이래도 티가 안 나요.":"짐이 커질수록 기다리기 어려워져요."}</p>`,
       r:`https도 비슷해요. 처음에 둘만의 열쇠를 정하고, 그 뒤로는 한 열쇠 암호를 써요.`,
       scene:S=>{ const k=S.sz, hot=cost(S)>3000, a=part("pack","file",-240,0,{w:56+k*24,d:50+k*20,h:44+k*18,m:S.mix?"sun":"acc"}), key=S.mix?part("c8key","dk",-50,-130,{m:"sun",w:80,h:56}):null, env=S.mix?part("safe","env",90,-130,{w:66,d:56,h:62,m:"acc",icon:"key"}):null, c=part("clock","ck",40,20,{w:90,d:90,h:112,t:Math.min(.999,Math.max(.01,Math.log10(cost(S)+1)/7)),st:hot?"bad":"ok"}), s=srv("srv",290,0,{h:100,st:hot?"busy":"ok"}); return {B:[a,key,env,c,s].filter(Boolean),L:[under(a,SZ[k][0]),...(key?[above(key,"한 번 쓰는 열쇠",{tone:"sun"}),above(env,"그 열쇠만 단단히")]:[]),under(c,tm(cost(S)),{tone:hot?"bad":"ok"}),under(s,"받는 서버")],W:[{p:[[a.x+a.w+9,0,2],[240,0,2]],tone:"road",flow:go2(hot?5:1.4,S.mix?"sun":"acc")},...(key?[link(key,env),{...link(env,s,{turn:"x"}),flow:go2(1.4,"acc",1)}]:[])]}; }},
      {n:"믿음의 사슬",k:"직접 해보기",h:"이 열쇠, 진짜 가게 것일까요?",
       b:`<p>누가 중간에서 자기 열쇠를 가게 것인 척 주면요? 그래서 믿을 만한 기관이 “이 열쇠는 shop.example 것”이라고 도장을 찍어 줘요. <b>인증서</b>예요.</p>`,
       c:S=>ctl(picks("받은 인증서","cert",CERT.map(c=>c[0]),S.cert))+`<p>${CERT[S.cert][1]}</p>`,
       r:`뿌리는 아주 조심히 보관하고, 평소에는 중간 기관이 도장을 찍어요. 인증서는 기한 전에 저절로 새로 받게 해 둬요.`,
       scene:S=>{ const j=CERT[S.cert][2], N=[["뿌리 기관","crown"],["중간 기관","shield"],["가게 인증서","globe"]], v=N.map((n,i)=>part("safe","c"+i,-40+i*165,-110,{w:88-i*8,d:72-i*5,h:100-i*14,icon:n[1],m:j===i?"bad":j===9?"green":"steel"})), l=part("laptop","me",-40,110,{ui:S.cert?"err":"lock"}), s=part("tower","shop",290,110,{h:110}); return {B:[l,...v,s],L:[under(l,S.cert?"경고!":"안심하고 열어요",{tone:S.cert?"bad":"ok"}),under(s,"shop.example 가게"),...v.map((b,i)=>above(b,j===i?["모르는 기관","",S.cert===1?"기한이 지남":"other.example"][i]:N[i][0],{tone:j===i?"bad":"mute"}))],W:[{...link(v[0],v[1]),arrow:1},{...link(v[1],v[2]),arrow:1},{...link(l,v[0]),tone:S.cert===3?"cut":"road"},{...link(s,v[2],{turn:"y"})},{...link(l,s),tone:S.cert?"cut":"road",flow:S.cert?null:go2(1.8,"green")}]}; }},
      {n:"열쇠 금고",k:"직접 해보기",h:"열쇠를 짐 옆에 두지 마요",
       b:`<p>잠근 데이터 옆에 열쇠를 두면 화분 밑에 집 열쇠를 둔 셈이에요. 열쇠만 맡는 <b>금고</b>(KMS)에 따로 둬요.</p>`,
       c:S=>ctl(picks("열쇠를 둔 곳","vault",["데이터 옆","따로 둔 금고"],S.vault)+GAP+picks("무슨 일이 생겼나요?","lost",LOST,S.lost))+`<p>${S.lost===2?(S.vault?"프로그램이 읽는 만큼은 <b>도둑도 읽어요.</b> 대신 금고에 기록이 남고 바로 막을 수 있어요.":"프로그램도 열쇠도 넘어갔어요. 이미 가져간 데이터는 막을 수 없어요."):S.vault?"가져간 건 <b>잠긴 덩어리</b>뿐이에요. 열쇠는 금고에 있어요.":"열쇠까지 함께 가져가서 <b>바로 열렸어요.</b>"}</p>`,
       r:`데이터는 작은 열쇠로 잠그고, 그 열쇠를 금고의 큰 열쇠로 다시 잠가요. 봉투 암호화예요.`,
       scene:S=>{ const op=opened(S), s=srv("srv",-240,20,{h:96,st:S.lost===2?"bad":"ok"}), d=part("db","db",10,20,{w:104,d:104,h:92,icon:"lock",m:op?"bad":"violet"}), k=S.vault?part("safe","kv",-240,-140,{w:86,d:72,h:88,icon:"key",m:"sun"}):part("c8key","key",10,150,{w:84,h:58,m:"bad"}), t=part("person","th",250,20,{w:50,d:50,h:80,m:"off"}); return {B:[s,d,k,t],L:[under(s,"프로그램"),S.vault?above(k,"열쇠 금고",{tone:"ok"}):under(k,"열쇠가 바로 옆",{tone:"bad"}),above(t,op?"다 보인다!":"읽을 수가 없네",{tone:op?"bad":"ok"}),above(d,["도둑맞은 디스크","새어 나간 백업","데이터"][S.lost],{tone:S.lost===2?"mute":"sun"})],W:[link(s,d),...(S.vault?[{...link(s,k),flow:go2(1.6,"sun",1)}]:[]),S.lost===2?{p:[[-240,62,2],[-240,100,2],[250,100,2],[250,54,2]],tone:"cut"}:{...link(d,t),tone:"cut"}]}; }},
      {n:"열쇠 갈기",k:"직접 해보기",h:"오래 쓴 열쇠는 위험이 커져요",legend:SIM,
       b:`<p>열쇠 하나로 오래 잠글수록, 그 열쇠가 샜을 때 잃는 게 많아요. 하루에 40GB씩 쌓이고, 이제까지 100TB가 있어요.</p>`,
       c:S=>ctl(range("새 열쇠로 바꾸는 간격","ev",S.ev,0,3,1,EVERY[S.ev]+"일","7일","365일")+picks("갈 때 새로 잠글 것","rw",["데이터 전부","작은 열쇠만"],S.rw))+`<p>한 열쇠가 새면 <b>${bytes(DAY*EVERY[S.ev])}</b>가 위험해요. ${S.rw?"큰 열쇠를 갈 때는 작은 열쇠 100만 개만 다시 싸면 돼요.":"100TB를 1초에 1GB씩 모두 다시 잠그려면 하루가 넘게 걸려요."}</p>`,
       r:`작은 열쇠가 샌 것 같으면 그 데이터는 새 열쇠로 다시 잠가야 해요. 바꾸는 일은 기계에 맡겨요.`,
       scene:S=>{ const e=EVERY[S.ev], all=Math.round(365/e), n=Math.min(12,all), kk=seq(n,i=>part("c8key","k"+i,-230+(i%4)*84,-90+Math.floor(i/4)*84,{w:64,h:46,d:16,m:i===n-1?"sun":"steel",delay:i*40})), b=part("bar","ex",130,0,{w:92,d:84,h:8+Math.sqrt(e)*7,m:e>90?"bad":"acc",grow:1}), c=part("clock","ck",290,0,{w:88,d:88,h:108,t:Math.min(.999,redo(S.rw)/3600/36),st:S.rw?"ok":"bad"}); return {B:[...kk,b,c],L:[above(kk[0],`1년에 열쇠 ${all}개`,{tone:"sun"}),above(b,bytes(DAY*e),{tone:e>90?"bad":""}),under(b,"열쇠 하나에 걸린 양"),above(c,hm(redo(S.rw)),{tone:S.rw?"ok":"bad"})],V:[[130,0,150],[-230,120,0]]}; }},
      {n:"덜 모으기",k:"직접 해보기",h:"없는 정보는 샐 수도 없어요",
       b:`<p>가장 튼튼한 자물쇠는 <b>아예 안 갖는 것</b>이에요. 신발을 배송하려고 회원 정보를 받아요. 꼭 필요한 것만 남겨 보세요.</p>`,
       c:S=>ctl(`<div class="lb">눌러서 빼거나 넣어요</div><div class="picks">${FIELD.map((p,i)=>`<button type="button" data-set="t" data-val="${i}" aria-pressed="${!!ON(S)[i]}">${p[0]}</button>`).join("")}</div>`)+`<p>${miss(S)?`${josa(FIELD.find((p,i)=>p[1]&&!ON(S)[i])[0],"이","가")} 없으면 신발을 <b>보내기 어려워요.</b>`:over(S)?`배송에 필요 없는 게 <b>${over(S)}가지</b> 있어요. 갖고 있으면 지켜야 할 짐이에요.`:"딱 필요한 세 가지만 남았어요. 새어 나가도 피해가 작아요."}</p>`,
       r:`다 쓴 정보는 정해 둔 날에 지워요. 주민등록번호는 보통 법에 근거가 있어야 받을 수 있어요.`,
       scene:S=>{ const o=ON(S), t=o.filter(Boolean).length, v=FIELD.map((f,i)=>part("doc","f"+i,-260+(i%3)*110,-70+Math.floor(i/3)*150,{w:62,d:22,h:o[i]?78:40,m:o[i]?(f[1]?"green":"bad"):"off",hit:["t",i]})), d=part("db","db",220,0,{w:70+6*t,d:70+6*t,h:40+10*t,m:over(S)?"bad":"violet"}); return {B:[...v,d],L:[...v.map((b,i)=>(i<3?above:under)(b,FIELD[i][0],{tone:o[i]?(FIELD[i][1]?"ok":"bad"):"mute"})),under(d,over(S)?"지킬 게 많아요":miss(S)?"배송이 어려워요":"가벼운 창고",{tone:over(S)?"bad":miss(S)?"sun":"ok"})],W:[{p:[[20,0,2],[150,0,2]],tone:"road",flow:go2(1.4)}],V:[[220,0,110]]}; }},
      {n:"가려서 보기",k:"직접 해보기",h:"보는 사람마다 다르게 보여요",
       b:`<p>필요해서 모은 정보도 누구에게나 다 보여 줄 까닭은 없어요. 일에 필요한 만큼만 남기고 별표로 가려요. <b>마스킹</b>이라고 해요.</p>`,
       c:S=>ctl(picks("누가 보나요?","who",VIEW.map(v=>v[0]),S.who))+`<p>${VIEW[S.who][2]}</p>`,
       r:`화면에서만 별표로 바꾸면 소용없어요. 서버가 가린 값을 보내야 해요. 시험용 복사본도 가려서 만들어요.`,
       scene:S=>{ const d=part("db","db",-290,0,{icon:"lock"}), g=part("c7gate","mk",-130,0,{open:1,icon:"eye",m:"sun"}), b=part("c7board","card",70,0,{title:VIEW[S.who][0]+" 화면",w:230,h:150,fs:15,rows:VIEW[S.who][1].map((t,i)=>[["이름","전화","주소","산 것"][i],t]),mark:Object.fromEntries(VIEW[S.who][1].map((t,i)=>[i,t===VIEW[0][1][i]?"ok":"sun"]))}), p=part("person","p",290,0,{w:54,d:54,h:84,m:["acc","sun","green","violet"][S.who]}); return {B:[d,g,b,p],L:[under(d,"원래 정보"),above(g,"가리는 문",{tone:"sun"}),under(p,VIEW[S.who][0])],W:[link(d,g),{...link(g,b),flow:go2(1.2)},link(b,p)]}; }}
    ]};
})();
