"use strict";
/* ═════════ 4장 만드는 쪽의 방어 ═════════
   새 부품: sec4Ticket(입장표) · sec4Key(열쇠) · sec4Gate(차단문)
   기존 레슨 code, resilience는 more()로 단계를 이어 붙이고, 새 레슨 SESSION, SECRETS, SUPPLY, LOGGING을 써요. */

// 입장표: 세로로 선 표. 바코드와 뜯는 선이 있고, text는 앞면에 적어요
ART.sec4Ticket=(w,d,h,o)=>{ const m=mat(o,"sun"), Y=d*.7; let s=cube(0,d*.4,0,w,d*.3,h,m)+onF(w*.07,h*.07,w*.86,h*.86,Y,"rgba(255,255,255,.5)")+line([[w*.7,Y,h*.07],[w*.7,Y,h*.93]],"var(--outline)",1.4,'stroke-dasharray="3 3"');
  for(let i=0;i<4;i++) s+=onF(w*.77+i*w*.05,h*.14,w*.03,h*.26,Y,"#35445f");
  if(o.text) s+=word(o.text,"F",w*.37,Y,h*.58,o.fs||13,"#1c2940");
  if(o.st==="bad") s+=ico("x","F",w*.37,Y,h*.46,h*.42,"var(--bad)",3.5);
  return s; };
SIZE.sec4Ticket=[84,18,62];
// 열쇠: 바닥에 놓인 납작한 열쇠. 고리, 몸통, 이빨 두 개
ART.sec4Key=(w,d,h,o)=>{ const m=mat(o,"sun"), r=d*.46, cy=d/2;
  return cyl(r,cy,0,r,h,m)+disc(r,cy,h,r*.42,"#cfd8e3",NOL)+cube(r*2-8,cy-d*.09,0,w-r*2+8,d*.18,h,m)+cube(w*.62,cy+d*.09,0,w*.07,d*.22,h,m)+cube(w*.8,cy+d*.09,0,w*.07,d*.3,h,m); };
SIZE.sec4Key=[110,50,16];
// 차단문: 기둥 두 개 사이에 막대가 걸려 있어요. open이면 막대가 올라가고 초록불
ART.sec4Gate=(w,d,h,o)=>{ const op=!!o.open, m=mat(o,"acc"), arm=op?MAT.green:MAT.bad; let s=cube(0,0,0,w,d,6,MAT.steel)+cube(w*.05,d*.3,6,w*.16,d*.4,h*.62,m);
  s+=op?cube(w*.08,d*.42,h*.62+6,w*.1,d*.16,h*.34,arm):cube(w*.21,d*.42,h*.5,w*.58,d*.16,h*.1,arm);
  s+=cube(w*.79,d*.3,6,w*.16,d*.4,h*.62,m)+onF(w*.8,h*.2,w*.14,h*.3,d*.7,"#16203a",'class="k"')+ico(op?"check":"lock","F",w*.87,d*.7,h*.35,h*.24,"#fff",2.4);
  const [a,b]=P(w*.87,d*.5,h*.64+6); return s+`<circle class="n led l0" cx="${a.toFixed(1)}" cy="${(b-5).toFixed(1)}" r="5" style="fill:${op?LED.ok:LED.bad}"/>`; };
SIZE.sec4Gate=[110,60,96];

{ // ───── 틈을 막는 코드: 5단계 뒤에 이어요
  const FIELDS=[["나이",["27","-3","2천",""],v=>/^\d{1,3}$/.test(v)&&+v<=120,"0부터 120까지 숫자만 받아요."],
    ["우편번호",["12345","123","12a45","123456"],v=>/^\d{5}$/.test(v),"숫자 다섯 자리만 받아요."],
    ["별명",["별이","봄날 2호","달's",""],v=>/^[가-힣A-Za-z0-9 '’-]{1,20}$/.test(v),"1~20자, 글자·숫자·공백·작은따옴표만 받아요."]];
  const shown=v=>v||"(빈칸)", ok=S=>FIELDS[S.fd][2](FIELDS[S.fd][1][S.sv]);
  const POSTS=["안녕하세요","<b>세일</b> 중이에요","A & B 세트"], LEAK=["서버 폴더 위치","쓰는 부품과 버전","데이터베이스 표 이름","실패한 명령 문장"];
  const code=S=>"E-"+(hash("e"+S.en)%65536).toString(16).toUpperCase().padStart(4,"0");
  const page=S=>S.em?esc(POSTS[S.ps]):POSTS[S.ps];
  const look=S=>S.em||S.ps!==1?POSTS[S.ps]:"세일 중이에요";
  more(KEEP["code"],{init:{fd:0,sv:0,ps:1,em:0,ev:0,en:0},acts:{again:S=>{ S.en++; }},
    goals:[["입력은 모양부터 검사하기",0],["내보낼 때 글자로 바꾸기",1],["오류에는 번호만 보이기",2]],steps:[
    {n:"입력 검사",k:"직접 해보기",h:"문 앞에서 모양부터 봐요",legend:EX,
     b:`<p>입력은 낯선 손님이에요. 서버는 <b>받아도 되는 모양</b>을 먼저 정하고, 맞는 것만 들여요.</p>`,
     c:S=>{ const [nm,vals,,rule]=FIELDS[S.fd], v=vals[S.sv], p=ok(S); return ctl(picks("받는 칸","fd",FIELDS.map(f=>f[0]),S.fd)+picks("들어온 값","sv",vals.map(shown),S.sv))+`<p>${nm} ‘${esc(shown(v))}’은 ${p?"모양이 맞아서 <b>통과</b>예요.":"규칙에 안 맞아서 <b>돌려보내요</b>."} ${rule}${v==="달's"?" 따옴표를 막는 게 아니라 값으로만 다뤄요.":""}</p>`; },
     r:`화면의 검사는 친절이고, 서버의 검사가 방어예요.`,
     hud:S=>[["검사한 칸",FIELDS[S.fd][0]],["결과",ok(S)?"통과":"돌려보냄",1]],
     scene:S=>{ const p=ok(S), a=part("laptop","me",-270,0,{w:96,d:72,h:74}), g=part("sec4Gate","gate",-20,0,{open:p}), s=part("server","srv",240,0,{m:"acc",h:84}); return {B:[a,g,s],L:[above(a,`‘${shown(FIELDS[S.fd][1][S.sv])}’`,{tone:"sun"}),under(a,"입력"),above(g,p?"통과":"돌려보냄",{tone:p?"ok":"bad"}),under(g,"검사"),under(s,"서버")],W:[{...link(a,g),flow:go2(1.1)},p?{...link(g,s),flow:go2(1.1,"green")}:{...link(g,s),tone:"cut"}]}; }},
    {n:"내보낼 때",k:"직접 해보기",h:"화면에 쓸 때도 글자로만",legend:EX,
     b:`<p>받은 글을 화면에 쓸 때, 글 속 <b>꺾쇠 기호</b>가 화면 모양 명령으로 읽히면 안 돼요.</p>`,
     c:S=>ctl(picks("게시글","ps",["평범한 글","꺾쇠 든 글","& 든 글"],S.ps)+picks("내보내기","em",["그대로","글자로 바꿔"],S.em))+`<p>화면 코드 <b>${esc(page(S))}</b> → 보이는 모습 <b>${esc(look(S))}</b>${S.ps===1&&!S.em?" (굵게 바뀜)":""}</p>`,
     r:`기호를 글자로 바꿔 쓰는 일을 이스케이프라고 해요. 화면 도구가 기본으로 해 주기도 해요.`,
     hud:S=>[["글자로 바꿨나요",S.em?"바꿨어요":"그대로예요"],["글이 명령이 됨",S.ps===1&&!S.em?"예":"아니요",1]],
     scene:S=>{ const bad=S.ps===1&&!S.em, d=part("db","db",-280,0,{m:"violet",h:76}), s=part("server","srv",-30,0,{m:"acc",h:84}), a=part("laptop","me",240,0,{w:96,d:72,h:74,ui:"web"}); return {B:[d,s,a],L:[under(d,"저장된 글"),under(s,S.em?"글자로 바꿔 보내요":"그대로 보내요",{tone:S.em?"ok":"mute"}),above(a,look(S),{tone:bad?"bad":"sun"}),under(a,"손님 화면")],W:[{...link(d,s),flow:go2(1.2)},{...link(s,a),flow:go2(1.2,bad?"bad":"green")}]}; }},
    {n:"오류 메시지",k:"직접 해보기",h:"실패할 땐 짧게만 알려요",legend:EX,
     b:`<p>오류의 속사정을 화면에 보이면 안 돼요. 손님에게는 <b>짧은 안내와 번호</b>만 주고, 자세한 건 서버 기록에 남겨요.</p>`,
     c:S=>ctl(picks("손님 화면","ev",["속사정 모두","안내와 번호"],S.ev)+GAP+act("again","오류 한 번 더 내 보기",1))+`<p>${S.ev?`“문제가 생겼어요. 번호 <b>${code(S)}</b>” 속사정은 서버 기록에만 남아요.`:`손님 화면에 <b>${LEAK.length}가지</b>가 보여요: ${LEAK.join(", ")}.`}</p>`,
     r:`번호만 알려 주면 고객센터가 기록에서 바로 찾을 수 있어요.`,
     hud:S=>[["손님에게 새는 것",S.ev?"0가지":LEAK.length+"가지",1],["서버 기록",LEAK.length+"가지"]],
     scene:S=>{ const a=part("laptop","me",-280,0,{w:96,d:72,h:74,ui:"err"}), s=part("server","srv",-20,0,{m:"acc",h:84,st:S.ev?"ok":"bad"}), d=part("db","log",250,0,{m:"sun",h:70}); return {B:[a,s,d],L:[above(a,S.ev?`번호 ${code(S)}`:`속사정 ${LEAK.length}가지`,{tone:S.ev?"ok":"bad"}),under(a,"손님 화면"),under(s,"서버"),under(d,"서버 기록",{tone:"sun"})],W:[{...link(s,a),flow:go2(1.2,S.ev?"green":"bad",S.ev?1:4)},{...link(s,d),flow:go2(1.2,"sun",3)}]}; }}
  ]});
}

/* ═════════ 누구인지 기억하기 ═════════ */
const SESSION=(()=>{
  // 눌러서 켜고 끄는 단추 줄
  const tgl=(label,name,list,on)=>`<div class="lb">${label}</div><div class="picks">${list.map((t,i)=>`<button type="button" data-act="${name}${i}" aria-pressed="${!!on[i]}">${t}</button>`).join("")}</div>`;
  const flip=(key,n)=>Object.fromEntries(seq(n,i=>[key+i,S=>{ S[key]=S[key].map((v,j)=>j===i?1-v:v); }]));
  const tid=n=>hash("표"+n).toString(16).padStart(8,"0");
  const ROUTE=[["공용 와이파이","암호화 안 된 연결이면 옆 사람이 표를 볼 수 있어요.","표는 암호화 연결(HTTPS)로만 보내요."],
    ["오류 기록","요청을 통째로 기록하면 표까지 적혀요.","기록에는 표의 앞 몇 글자만 남겨요."],
    ["빌린 컴퓨터","로그아웃을 안 하면 표가 그 컴퓨터에 남아요.","수명을 짧게 하고 로그아웃을 눈에 띄게 둬요."],
    ["주소창","표를 주소에 넣으면 링크와 기록에 남아요.","표는 주소가 아니라 쿠키 칸에 담아요."]];
  const LT=[5,15,30,60,240,1440], mm=m=>m>=1440?"하루":m>=60?m/60+"시간":m+"분";
  const logins=S=>S.ren?1:Math.ceil(480/LT[S.lt]), live=S=>S.ren?480:LT[S.lt];
  const DEV=["내 노트북","내 휴대폰","낯선 기기"], VALID=[[1,1,1],[0,1,1],[0,0,0]];
  const REQ=[["내 주문 보기",1,1,1],["남의 주문 열기",1,1,0],["관리자 화면",1,0,1],["로그인 없이",0,0,0]], WANT=[1,0,0,0];
  const open=(S,r)=>(!S.ck[0]||r[1])&&(!S.ck[1]||r[2])&&(!S.ck[2]||r[3]);
  const OPT=[["Secure","lock","암호화 안 된 연결로도 쿠키가 나가요."],["HttpOnly","eye","화면 속 스크립트가 쿠키를 읽을 수 있어요."],["SameSite","link","다른 사이트가 시킨 요청에도 쿠키가 붙어요."],["Max-Age","clock","브라우저에 쿠키가 오래 남아요."]];
  const COOKIE=["Secure","HttpOnly","SameSite=Lax","Max-Age=1800"];
  const PH=["주소 입력","같은 답","한 번 쓰는 링크","새 비밀번호","옛 표 폐기"];
  const PT=S=>[
    "새봄이 가입한 이메일 주소를 입력해요.",
    S.msg?"가입 여부와 상관없이 <b>“메일을 보냈어요”</b>라고만 답해요. 회원 여부가 새지 않아요.":"“가입자가 아니에요”라고 답하면 밖에서 <b>누가 회원인지</b> 알 수 있어요.",
    "메일로 <b>한 번만 쓰는 긴 링크</b>를 보내요. 30분 뒤에 만료돼요.",
    "링크로 들어와 새 비밀번호를 정해요. 규칙은 서버에서 다시 확인해요.",
    "바뀌는 순간 <b>옛 로그인 표를 모두 지우고</b> 알림 메일을 보내요."][S.ph];
  const steps=[
    {n:"세션 표",k:"직접 해보기",h:"로그인하면 표를 받아요",legend:EX,
     b:`<p>놀이공원은 입구에서 신분증을 한 번 보고 <b>팔찌</b>를 줘요. 서비스도 로그인하면 <b>세션 표</b>를 줘요. 이후엔 표만 보여 주면 돼요.</p>`,
     c:S=>ctl(act("login",S.inn?"다시 로그인하기":"로그인하기")+act("ask","화면 열기",1))+`<p>${S.inn?(S.req?`표 <b>${tid(S.n).slice(0,4)}…</b>를 보고 <b>새봄 님</b>으로 알아봐요. 비밀번호는 다시 묻지 않아요.`:"표를 받았어요. 화면을 열어 보세요."):(S.req?"표가 없어서 서버가 <b>누구세요?</b> 하고 되물어요.":"로그인 전이에요. 화면을 열어 보세요.")}</p>`,
     r:`표 번호는 길고 예측할 수 없는 무작위 값으로 만들어요.`,
     hud:S=>[["내 상태",S.inn?"로그인함":"로그인 전"],["서버가 아는 표",S.inn?"1장":"0장",1]],
     scene:S=>{ const a=part("laptop","me",-290,0,{w:96,d:72,h:74,ui:S.inn?"web":S.req?"err":"blank"}), s=part("server","srv",0,0,{m:"acc",h:84}), d=part("db","db",250,0,{m:"violet",icon:"key",h:76}), t=part("sec4Ticket","tk",-145,-80,{text:"표",st:S.inn?"ok":"off"}); return {B:[a,s,d,...(S.inn?[t]:[])],L:[under(a,"나"),under(s,"서버"),under(d,"표 목록"),...(S.req?[above(s,S.inn?"어서 오세요":"누구세요?",{tone:S.inn?"ok":"bad"})]:[]),...(S.inn?[above(t,"내 표",{tone:"sun"})]:[])],W:[{...link(a,s),flow:go2(1.2,S.inn?"green":"sun",S.req?3:1)},...(S.inn&&S.req?[{...link(s,d),flow:go2(1.4,"sun",2)}]:[])],V:[[-145,-110,70]]}; }},
    {n:"새는 길",k:"직접 해보기",h:"표가 새는 길을 막아요",legend:EX,
     b:`<p>표는 <b>가진 사람이 곧 나</b>예요. 그래서 표가 새는 길을 하나씩 찾아 막아요.</p>`,
     c:S=>ctl(tgl("눌러서 길을 막아요","fx",ROUTE.map(r=>r[0]),S.fix))+`<p>${ROUTE[S.lk][1]} <b>${S.fix[S.lk]?ROUTE[S.lk][2]:"아직 열려 있어요."}</b></p>`,
     r:`표가 새면 비밀번호를 몰라도 로그인한 것과 같아요.`,
     hud:S=>[["고른 길",ROUTE[S.lk][0]],["막은 길",S.fix.filter(Boolean).length+" / 4",1]],
     scene:S=>{ const f=S.fix[S.lk], a=part("laptop","me",-290,0,{w:96,d:72,h:74}), s=part("server","srv",250,0,{m:"acc",h:84}), t=part("sec4Ticket","tk",-20,-90,{text:"표",st:f?"ok":"bad"}), p=part("person","ob",-20,140,{m:f?"off":"bad"}); return {B:[a,s,t,p],L:[under(a,"나"),under(s,"서버"),above(t,"내 표",{tone:"sun"}),under(p,f?"볼 수 없어요":"엿볼 수 있어요",{tone:f?"ok":"bad"}),above(p,ROUTE[S.lk][0],{tone:"mute"})],W:[{...link(a,s),flow:go2(1.3,"sun",2)},{p:[[-20,28,2],[-20,100,2]],tone:f?"cut":"bad",arrow:f?0:1}]}; }},
    {n:"수명",k:"직접 해보기",h:"표는 얼마나 살까요?",legend:"하루 8시간 계속 쓴다고 보고 계산했어요.",
     b:`<p>수명이 길면 편하지만 새었을 때 오래 쓰여요. 하루 8시간 일한다고 보고 <b>편함과 안전</b>을 저울질해요.</p>`,
     c:S=>{ const n=logins(S), l=live(S); return ctl(range("표의 수명","lt",S.lt,0,5,1,mm(LT[S.lt]),"5분","하루")+tgl("갱신 방식","rt",["쓸 때마다 연장(최대 8시간)"],[S.ren]))+`<p>하루 <b>${n}번</b> 로그인하고, 새면 최대 <b>${mm(l)}</b> 쓰여요. ${S.ren?"훔친 표도 상한까지 살아남아요.":n>16?"너무 자주 로그인해요.":LT[S.lt]>=1440?"하루 종일 열려 있는 셈이에요.":"균형이 맞아요."}</p>`; },
     r:`쓸 때마다 늘리면 끝이 없어서, 로그인한 때부터 재는 최대 수명도 같이 둬요.`,
     hud:S=>[["수명",mm(LT[S.lt])],["하루 로그인",logins(S)+"번"],["새면 쓰이는 최대",mm(live(S)),1]],
     scene:S=>{ const c=part("clock","ck",-240,0,{t:Math.min(.99,LT[S.lt]/480),st:LT[S.lt]>480?"bad":"ok"}), a=part("bar","b1",30,0,{h:Math.max(6,logins(S)/96*150),m:"sun",grow:1}), b=part("bar","b2",190,0,{h:Math.max(6,live(S)/1440*150),m:live(S)>=480?"bad":"acc",grow:1}); return {B:[c,a,b],L:[under(c,`수명 ${mm(LT[S.lt])}`),above(a,`${logins(S)}번`,{tone:"sun"}),under(a,"하루 로그인"),above(b,mm(live(S)),{tone:live(S)>=480?"bad":"ok"}),under(b,"표 유효 시간")],V:[[30,0,170]]}; }},
    {n:"표 지우기",k:"직접 해보기",h:"로그아웃은 서버에서 해요",legend:EX,
     b:`<p>브라우저의 표를 버리는 것만으로는 부족해요. 서버 목록에서 표를 <b>지워야</b> 그 표가 쓸모없어져요.</p>`,
     c:S=>ctl(picks("로그아웃하는 방법","rv",["브라우저만","서버에서 지우기","모두 지우기"],S.rv))+`<p>${["서버 목록에는 표가 그대로예요. <b>3장 모두 유효</b>해요.","이 기기의 표만 무효예요. 낯선 기기의 표는 <b>2장 유효</b>해요.","서버 목록에서 모두 지웠어요. <b>0장 유효</b>해요."][S.rv]}</p>`,
     r:`비밀번호를 바꿀 때나 낯선 기기를 발견했을 땐 ‘모든 기기에서 로그아웃’이 필요해요.`,
     hud:S=>[["서버에서 유효한 표",VALID[S.rv].filter(Boolean).length+"장",1],["낯선 기기",VALID[S.rv][2]?"아직 열려요":"막혔어요"]],
     scene:S=>{ const v=VALID[S.rv], B=DEV.map((_,i)=>part("sec4Ticket","t"+i,-260+i*130,0,{text:"표 "+(i+1),st:v[i]?"ok":"off",m:i===2?"violet":"sun"})), d=part("db","db",230,0,{m:"violet",h:76}); return {B:[...B,d],L:[...B.map((b,i)=>under(b,DEV[i])),...B.map((b,i)=>above(b,v[i]?"쓸 수 있어요":"쓸 수 없어요",{tone:v[i]?"ok":"mute"})),under(d,"서버의 표 목록"),above(d,`유효 ${v.filter(Boolean).length}장`,{tone:"sun"})]}; }},
    {n:"세 질문",k:"직접 해보기",h:"문지기는 세 가지를 물어요",legend:EX,
     b:`<p>서버는 요청마다 <b>누구인가, 이 일을 해도 되나, 이 물건이 그 사람 것인가</b>를 물어요. 하나라도 빼면 문이 잘못 열려요.</p>`,
     c:S=>{ const o=REQ.map(r=>open(S,r)), wo=o.filter((v,i)=>v&&!WANT[i]).length, ws=o.filter((v,i)=>!v&&WANT[i]).length; return ctl(tgl("서버가 확인하는 것","ck",["로그인했나","역할이 맞나","내 것인가"],S.ck))+`<p>${wo?`열려선 안 되는 문이 <b>${wo}개</b> 열렸어요.`:ws?"내 주문까지 막혔어요.":"<b>맞게 열고 닫았어요.</b>"}</p>`; },
     r:`화면에서 버튼을 숨겨도 요청은 올 수 있어요. 문지기는 서버에 있어야 해요.`,
     hud:S=>{ const o=REQ.map(r=>open(S,r)); return [["잘못 열린 문",o.filter((v,i)=>v&&!WANT[i]).length+"개",1],["잘못 막힌 문",o.filter((v,i)=>!v&&WANT[i]).length+"개"]]; },
     scene:S=>{ const B=REQ.map((r,i)=>part("sec4Gate","g"+i,-240+i*160,0,{open:open(S,r),m:open(S,r)&&!WANT[i]?"bad":"acc"})); return {B,L:[...B.map((b,i)=>under(b,REQ[i][0])),...B.map((b,i)=>above(b,open(S,REQ[i])?"열림":"막힘",{tone:open(S,REQ[i])&&!WANT[i]?"bad":open(S,REQ[i])?"ok":"mute"}))]}; }},
    {n:"쿠키 옵션",k:"직접 해보기",h:"표를 담는 쿠키를 점검해요",legend:EX,
     b:`<p>쿠키에 붙이는 <b>옵션</b> 하나가 길 하나를 막아요. 모두 켠 모양이 안전한 기본형이에요.</p>`,
     c:S=>{ const on=COOKIE.filter((_,i)=>S.co[i]), miss=S.co.indexOf(0); return ctl(tgl("켤 옵션","co",OPT.map(o=>o[0]),S.co))+`<p style="font:600 12px var(--mono);word-break:break-all;background:var(--acc-w);padding:4px 8px;border-radius:8px">Set-Cookie: sid=${tid(1).slice(0,6)}…${on.map(t=>"; "+t).join("")}</p><p>${miss<0?"모두 켰어요. 쿠키가 새는 길을 막았어요.":`<b>${OPT[miss][0]}</b>가 없으면 ${OPT[miss][2]}`}</p>`; },
     r:`SameSite는 직접 적어 둬요. 기본값이 브라우저마다 달라요.`,
     hud:S=>[["켠 옵션",S.co.filter(Boolean).length+" / 4"],["열린 길",4-S.co.filter(Boolean).length+"개",1]],
     scene:S=>{ const B=OPT.map((o,i)=>part("chip","o"+i,-195+i*130,-130,{w:76,d:76,h:30,icon:o[1],c:"#fff",m:S.co[i]?"green":"off",st:S.co[i]?"ok":"off"})), t=part("sec4Ticket","tk",0,80,{w:110,h:78,text:"sid",fs:16,st:"ok"}); return {B:[...B,t],L:[...B.map((b,i)=>under(b,OPT[i][0],{tone:S.co[i]?"ok":"mute"})),above(t,`열린 길 ${4-S.co.filter(Boolean).length}개`,{tone:S.co.every(Boolean)?"ok":"bad"})],V:[[0,-150,0],[0,120,90]]}; }},
    {n:"재설정",k:"직접 해보기",h:"비밀번호 재설정을 안전하게",legend:EX,
     b:`<p>비밀번호를 잊었을 때가 가장 허술하기 쉬워요. 다섯 걸음을 <b>안전한 쪽</b>으로 만들어 봐요.</p>`,
     c:S=>ctl(picks("가입하지 않은 주소일 때","msg",["가입자 아님 알림","같은 문구로 답"],S.msg)+GAP+act("rnext",S.ph===4?"처음부터":"다음: "+PH[S.ph+1],1))+`<p><b>${S.ph+1}. ${PH[S.ph]}</b> ${PT(S)}</p>`,
     r:`링크는 한 번 쓰면 끝나야 하고, 요청 횟수도 제한해요.`,
     hud:S=>[["지금",`${S.ph+1} / 5 ${PH[S.ph]}`],["가입 여부 노출",S.msg?"없음":"있음",1]],
     scene:S=>{ const p=S.ph, a=part("laptop","me",-290,0,{w:96,d:72,h:74,ui:p===1&&!S.msg?"err":"web"}), s=part("server","srv",-20,0,{m:"acc",h:84,st:p===4?"busy":"ok"}), m=part("phone","ml",250,0,{icon:"mail",h:84}), t=part("sec4Ticket","tk",-20,-130,{text:"옛 표",st:"bad"}); return {B:[a,s,m,...(p===4?[t]:[])],L:[under(a,"새봄"),under(s,"서버"),under(m,"메일함"),above(s,PH[p],{tone:"sun"}),...(p===4?[above(t,"모두 폐기",{tone:"bad"})]:[])],W:[p===0||p===3?{...link(a,s),flow:go2(1.2)}:p===1?{...link(s,a),flow:go2(1.2,S.msg?"green":"bad",2)}:{...link(a,s),tone:"road"},p===2?{...link(s,m),flow:go2(1.2,"green",2)}:{...link(s,m),tone:"road"}],V:[[-20,-160,60]]}; }}
  ];
  return {id:"session",title:"누구인지 기억하기",sub:"로그인한 사람을 서버가 어떻게 알아보고, 표를 어떻게 지키는지 따라가요.",legend:EX,key:"세션 쿠키 로그인 토큰 로그아웃 HttpOnly Secure SameSite 재설정 권한",
    init:()=>({step:0,inn:0,n:1,req:0,lk:0,fix:[0,0,0,0],lt:2,ren:0,rv:0,ck:[1,0,0],co:[0,0,0,0],ph:0,msg:0}),
    acts:{login:S=>{ S.inn=1; S.n++; S.req=0; },ask:S=>{ S.req++; },rt0:S=>{ S.ren=1-S.ren; },rnext:S=>{ S.ph=(S.ph+1)%5; },...Object.fromEntries(seq(4,i=>["fx"+i,S=>{ S.lk=i; S.fix=S.fix.map((v,j)=>j===i?1-v:v); }])),...flip("ck",3),...flip("co",4)},
    goals:[["세션 표가 하는 일",0],["표가 새는 길 막기",1],["수명과 불편의 균형",2],["서버에서 표 지우기",3],["서버가 묻는 세 가지",4],["쿠키 옵션 점검",5],["안전한 비밀번호 재설정",6]],
    hud:S=>steps[S.step].hud(S),steps};
})();

/* ═════════ 비밀 값을 코드 밖에 ═════════ */
const SECRETS=(()=>{
  const tgl=(label,name,list,on)=>`<div class="lb">${label}</div><div class="picks">${list.map((t,i)=>`<button type="button" data-act="${name}${i}" aria-pressed="${!!on[i]}">${t}</button>`).join("")}</div>`;
  const flip=(key,n)=>Object.fromEntries(seq(n,i=>[key+i,S=>{ S[key]=S[key].map((v,j)=>j===i?1-v:v); }]));
  const ITEMS=[["사이트 이름",0],["DB 비밀번호",1],["결제 열쇠",1],["화면 기본 색",0],["메일 서버 비번",1]];
  const inCode=S=>ITEMS.filter((it,i)=>it[1]&&!S.put[i]).length;
  const WHO=[["결제 서버","server",1],["인턴","person",0],["옛 서비스","server",0],["외부 업체","person",0],["담당 개발자","person",1]];
  const nOpen=S=>S.perm.filter(Boolean).length, unneeded=S=>WHO.filter((w,i)=>S.perm[i]&&!w[2]).length, blocked=S=>WHO.filter((w,i)=>!S.perm[i]&&w[2]).length;
  const updated=S=>Math.min(10,Math.floor(S.off/3));
  const lostChance=S=>1-Math.pow(.95,S.dv);
  // 올리기 전 검사: [표시 이름, 글자 수, 무작위처럼 보임, 진짜 비밀]
  const LINES=[["PAY_KEY",32,1,1],["DB_PASS",14,0,1],["BUILD_ID",32,1,0],["MAIL_TOKEN",40,1,1],["SORT_KEY",8,0,0],["APP_NAME",8,0,0],["IMG_HASH",64,1,0],["PORT",4,0,0],["LANG",5,0,0],["CACHE_KEY",9,0,0],["THEME",5,0,0],["NOTE",36,1,1]];
  const hit=(S,l)=>S.sens===1?/KEY|PASS|TOKEN|SECRET/.test(l[0]):S.sens===2?l[1]>=30&&!!l[2]:S.sens===3?(/KEY|PASS|TOKEN|SECRET/.test(l[0])||l[1]>=30&&!!l[2]):false;
  const score=S=>{ let tp=0,fn=0,fp=0; for(const l of LINES){ const h=hit(S,l); if(l[3]&&h) tp++; else if(l[3]) fn++; else if(h) fp++; } return {tp,fn,fp}; };
  const steps=[
    {n:"퍼지는 길",k:"직접 해보기",h:"코드에 넣은 열쇠는 퍼져요",legend:"열쇠 하나가 복사본 한 벌이에요. 12벌까지만 그려요.",
     b:`<p>열쇠를 코드에 적어 두면 코드가 복사되는 곳마다 열쇠도 복사돼요. 사람이 늘수록 <b>복사본</b>도 늘어요.</p>`,
     c:S=>ctl(range("함께 일하는 사람","n",S.n,1,20,1,S.n+"명","1명","20명"))+`<p>사람 컴퓨터 ${S.n}벌에 저장소, 빌드 서버, 백업까지 <b>${S.n+3}벌</b>이에요. 한 곳만 새도 열쇠는 샌 거예요.</p>`,
     r:`그만둔 사람의 컴퓨터에도 열쇠는 남아요. 복사본을 하나씩 찾아 지우기는 어려워요.`,
     hud:S=>[["함께 일하는 사람",S.n+"명"],["열쇠가 적힌 복사본",S.n+3+"벌",1]],
     scene:S=>{ const n=Math.min(12,S.n+3), K=seq(n,i=>part("sec4Key","k"+i,-195+(i%4)*130,-110+Math.floor(i/4)*110,{m:i<3?["acc","violet","green"][i]:"sun",delay:i*30})); return {B:K,L:[...["저장소","빌드 서버","백업"].map((t,i)=>under(K[i],t)),...(n>3?[under(K[3],"개발자 컴퓨터")]:[])],V:[[-195,-110,0],[195,110,0]]}; }},
    {n:"밖에 두기",k:"직접 해보기",h:"값은 보관소, 코드엔 이름만",legend:"항목과 이름은 지어낸 예시예요. 그림의 항목을 눌러도 골라져요.",
     b:`<p>열쇠 같은 값은 코드 밖으로 빼요. 코드에는 <b>이름</b>만 적고, 값은 실행할 때 보관소에서 읽어요.</p>`,
     c:S=>{ const it=ITEMS[S.sel]; return ctl(range("옮길 항목","sel",S.sel,0,4,1,it[0],"사이트 이름","메일 서버 비번")+GAP+act("mv",S.put[S.sel]?"코드 파일로 되돌리기":"비밀 보관소로 옮기기",1))+`<p>${it[1]?"비밀이에요. 보관소에 두고 코드엔 이름만 적어요.":"비밀이 아니라서 코드에 둬도 괜찮아요."} 코드에 남은 비밀 <b>${inCode(S)}개</b>.</p>`; },
     r:`값을 읽는 코드는 한 줄이에요. 환경 변수에서 이름으로 꺼내 써요.`,
     hud:S=>[["코드에 남은 비밀",inCode(S)+"개",1],["보관소에 있는 항목",S.put.filter(Boolean).length+"개"]],
     scene:S=>{ const cnt=[0,0], B=[part("pad","pc",-190,0,{w:260,d:200,h:16,text:"코드 파일"}),part("pad","pv",190,0,{w:260,d:200,h:16,m:"green",text:"비밀 보관소"})]; ITEMS.forEach((it,i)=>{ const side=S.put[i], k=cnt[side]++, cx=side?190:-190; B.push(part("pack","it"+i,cx+(k%2?55:-55),-45+Math.floor(k/2)*58,{z:16,w:100,d:40,h:30,fs:12,text:it[0],m:it[1]?(side?"green":"bad"):(side?"sun":"card"),hit:["sel",i]})); }); return {B,L:[above(B[2+S.sel],"고른 항목",{tone:"sun"})],V:[[-190,-110,0],[190,110,0]]}; }},
    {n:"교체가 답",k:"직접 해보기",h:"지우기만으론 안 돼요",legend:EX,
     b:`<p>실수로 올린 열쇠를 파일에서 지웠어요. 이미 복사된 곳은요? 무엇을 해야 옛 열쇠가 <b>쓸모없어질까요</b>?</p>`,
     c:S=>ctl(picks("할 일","fx",["파일만 지우기","기록도 지우기","열쇠 교체"],S.fx))+`<p>${["지금 파일에서만 사라졌어요. 기록과 복사본에는 <b>그대로 남아 있어요</b>.","기록을 고쳐도 내려받은 복사본은 못 지워요. 옛 열쇠는 <b>여전히 열려요</b>.","발급처에서 옛 열쇠를 끄면 복사본이 남아도 <b>열리지 않아요</b>."][S.fx]}</p>`,
     r:`샌 것 같으면 쓴 흔적이 없어도 먼저 바꾸고 나중에 따져요.`,
     hud:S=>{ const v=[[0,1,1],[0,0,1],[0,0,0]][S.fx]; return [["옛 열쇠",S.fx===2?"꺼짐":"켜져 있음",1],["아직 열리는 복사본",v.filter(Boolean).length+"벌"]]; },
     scene:S=>{ const v=[[0,1,1],[0,0,1],[0,0,0]][S.fx], N=["현재 파일","지난 기록","내려받은 복사본"], K=N.map((_,i)=>part("sec4Key","k"+i,-190+i*190,0,{st:v[i]?"ok":"off",m:"sun"})); return {B:K,L:[...K.map((k,i)=>above(k,N[i],{tone:"mute"})),...K.map((k,i)=>under(k,v[i]?"아직 열려요":"열리지 않아요",{tone:v[i]?"bad":"ok"}))]}; }},
    {n:"겹쳐 바꾸기",k:"직접 해보기",h:"새 열쇠 먼저, 옛것은 나중에",legend:"서버 10대가 3분 간격으로 바뀐다고 보고 계산했어요.",
     b:`<p>열쇠는 <b>새것을 먼저 나눠 주고</b>, 모두 받은 걸 확인한 뒤 옛것을 꺼요. 서버 10대가 3분마다 한 대씩 바뀌어요.</p>`,
     c:S=>{ const f=10-updated(S); return ctl(range("옛 열쇠를 끄는 때","off",S.off,0,40,5,S.off?S.off+"분 뒤":"바로","바로","40분 뒤"))+`<p>${f?`끄는 순간 새 열쇠를 못 받은 서버 <b>${f}대</b>가 멈춰요.`:`모두 바뀐 뒤에 껐어요. 두 열쇠가 <b>${S.off}분</b> 겹쳤어요.${S.off>30?" 필요 이상으로 오래 뒀어요.":""}`}</p>`; },
     r:`겹치는 시간은 짧을수록 안전하고 길수록 안 멈춰요. 연습해 두고 정해요.`,
     hud:S=>[["새 열쇠로 바뀐 서버",updated(S)+"대"],["멈추는 서버",10-updated(S)+"대",1],["옛 열쇠가 산 시간",S.off+"분"]],
     scene:S=>{ const u=updated(S), B=seq(10,i=>part("server","s"+i,-260+(i%5)*130,-65+Math.floor(i/5)*130,{w:58,d:52,h:56,n:2,m:i<u?"green":"navy",st:i<u?"ok":10-u?"bad":"ok"})); return {B,L:[above(B[2],u===10?"모두 새 열쇠":`멈춘 서버 ${10-u}대`,{tone:u===10?"ok":"bad"}),under(B[7],`옛 열쇠 ${S.off}분 뒤에 끔`,{tone:"mute"})]}; }},
    {n:"읽는 사람",k:"직접 해보기",h:"읽을 수 있는 곳을 줄여요",legend:EX,
     b:`<p>비밀 보관소에도 문이 있어요. 읽는 곳을 <b>꼭 필요한 곳만</b> 남기고, 누가 언제 읽었는지 기록해요.</p>`,
     c:S=>{ const u=unneeded(S), nb=blocked(S); return ctl(tgl("읽을 수 있게 둘 곳","perm",WHO.map(w=>w[0]),S.perm))+`<p>읽는 곳 <b>${nOpen(S)}곳</b>, 그중 필요 없는 곳 <b>${u}곳</b>. ${nb?"필요한 곳이 막혀 결제가 멈춰요.":u?"빼도 서비스는 그대로예요.":"꼭 필요한 곳만 열었어요."}</p>`; },
     r:`읽을 때마다 기록이 남으면 샌 곳을 좁힐 수 있어요.`,
     hud:S=>[["읽을 수 있는 곳",nOpen(S)+"곳"],["필요 없이 열린 곳",unneeded(S)+"곳",1]],
     scene:S=>{ const sf=part("safe","vault",0,-100,{w:96,d:80,h:90,m:"acc"}), Q=WHO.map((w,i)=>{ const on=S.perm[i], m=on?(w[2]?"green":"bad"):"off", x=-260+i*130; return w[1]==="server"?part("server","w"+i,x,100,{w:58,d:52,h:62,n:2,m,st:on?"ok":"off"}):part("person","w"+i,x,100,{m,h:62}); }); return {B:[sf,...Q],L:[under(sf,"비밀 보관소"),...Q.map((p,i)=>under(p,WHO[i][0],{tone:S.perm[i]&&!WHO[i][2]?"bad":"mute"}))],W:WHO.map((w,i)=>{ const x=-260+i*130; return S.perm[i]?{p:[[x,72,2],[x,10,2],[0,10,2],[0,-52,2]],tone:"road",flow:go2(1.6,w[2]?"green":"bad",1)}:{p:[[x,72,2],[x,42,2]],tone:"cut"}; })}; }},
    {n:"개발과 운영",k:"직접 해보기",h:"시험용과 진짜 열쇠를 나눠요",legend:"노트북 한 대를 1년 안에 잃을 확률을 5%로 보고 계산했어요.",
     b:`<p>개발자 컴퓨터에 <b>운영 열쇠</b>가 있으면 노트북 하나가 진짜 고객 데이터의 문이 돼요. 열쇠는 환경마다 따로 둬요.</p>`,
     c:S=>ctl(act("sepT",S.sep?"따로 둔 상태 (눌러서 합치기)":"같은 열쇠 상태 (눌러서 나누기)",1)+range("열쇠를 가진 개발자","dv",S.dv,1,10,1,S.dv+"명","1명","10명"))+`<p>${S.sep?"노트북엔 시험용 열쇠만 있어요. 잃어도 시험 데이터뿐이에요.":`운영 열쇠가 노트북 ${S.dv}대에 있어요. 한 해에 한 대라도 잃을 확률은 <b>${pct(lostChance(S))}</b>예요.`}</p>`,
     r:`시험용 열쇠는 일부러 힘을 약하게 만들어요. 읽기만 되거나 가짜 데이터에만 닿게요.`,
     hud:S=>[["운영 열쇠가 있는 노트북",S.sep?"0대":S.dv+"대"],["한 해 안에 잃을 확률",S.sep?"해당 없음":pct(lostChance(S)),1]],
     scene:S=>{ const c=part("crowd","dev",-270,0,{n:S.dv,w:140,d:110,h:44}), t=part("db","test",50,-120,{m:"sun",h:70}), p=part("db","prod",50,120,{m:"violet",h:84,st:S.sep?"ok":"bad"}); return {B:[c,t,p],L:[under(c,`개발자 ${S.dv}명`),under(t,"시험 데이터"),under(p,"고객 데이터",{tone:S.sep?"mute":"bad"})],W:[{...link(c,t,{at:-110}),flow:go2(1.3,"sun",2)},S.sep?{...link(c,p,{at:-110}),tone:"cut"}:{...link(c,p,{at:-110}),flow:go2(1.1,"bad",3)}]}; }},
    {n:"올리기 전 검사",k:"직접 해보기",h:"올리기 전에 기계가 또 봐요",legend:"초록 잡음 · 빨강 놓침 · 노랑 헛경보. 줄 이름은 지어낸 예시예요.",
     b:`<p>코드를 올리기 전에 <b>비밀처럼 생긴 줄</b>을 찾아 막는 검사기를 둬요. 찾는 방식에 따라 놓치기도, 호들갑 떨기도 해요.</p>`,
     c:S=>{ const r=score(S); return ctl(picks("검사 방식","sens",["안 함","이름만","긴 글자만","둘 다"],S.sens))+`<p>비밀 4개 중 <b>${r.tp}개</b> 잡고 ${r.fn}개 놓쳤어요. 헛경보는 <b>${r.fp}번</b>이에요.${S.sens&&r.fn?" 이름을 숨긴 비밀은 놓쳐요.":""}</p>`; },
     r:`검사기는 완벽하지 않아요. 걸린 줄은 사람이 확인하고, 놓칠 때를 대비해 교체 절차도 준비해요.`,
     hud:S=>{ const r=score(S); return [["잡은 비밀",r.tp+" / 4",1],["놓친 비밀",r.fn+"개"],["헛경보",r.fp+"번"]]; },
     scene:S=>({B:LINES.map((l,i)=>{ const h=hit(S,l); return part("pack","ln"+i,-195+(i%4)*130,-100+Math.floor(i/4)*100,{w:100,d:40,h:30,fs:12,text:l[0],m:l[3]?(h?"green":"bad"):(h?"sun":"card")}); }),V:[[-195,-100,0],[195,100,0]]})}
  ];
  return {id:"secrets",title:"비밀 값을 코드 밖에",sub:"열쇠와 비밀번호를 코드에 적지 않고 지키는 습관을 익혀요.",legend:EX,key:"비밀 값 열쇠 환경 변수 비밀 보관소 교체 권한 올리기 전 검사",
    init:()=>({step:0,n:5,put:[0,0,0,0,0],sel:1,fx:0,off:10,perm:[1,1,1,1,1],sep:0,dv:3,sens:1}),
    acts:{mv:S=>{ S.put=S.put.map((v,i)=>i===S.sel?1-v:v); },sepT:S=>{ S.sep=1-S.sep; },...flip("perm",5)},
    goals:[["열쇠가 퍼지는 길",0],["코드에는 이름만 적기",1],["교체가 답인 까닭",2],["겹쳐서 바꾸는 순서",3],["읽을 수 있는 곳 줄이기",4],["개발과 운영 나누기",5],["올리기 전 자동 검사",6]],
    hud:S=>steps[S.step].hud(S),steps};
})();

/* ═════════ 남이 만든 부품 믿기 ═════════ */
const SUPPLY=(()=>{
  const share=S=>5000/(5000+7500*S.dep);
  const REL=["2.3.1","2.4.0","3.0.0"], POL=["늘 최신으로","범위로 허락","정확히 고정"], POLLINE=['"date-lite": "latest"','"date-lite": "^2.3.1"','"date-lite": "2.3.1" + 잠금 파일'];
  const ver=(S,i)=>i===0||!S.rel?"2.3.1":S.pol===0?REL[S.rel]:S.pol===1?(S.rel===1?"2.4.0":"2.3.1"):"2.3.1";
  const BUILD=["어제 만든 것","오늘 서버","내일 새로 만들 때"];
  const PARTS=[["date-lite","2.3.1","2.3.4","보통"],["log-tiny","1.8.0",0],["zip-fast","4.0.2","4.0.5","높음"],["img-shrink","3.1.0","3.2.0","보통"],["form-check","5.2.4",0],["color-mix","0.9.7","0.9.8","낮음"]];
  const issue=(S,i)=>PARTS[i][2]&&!S.up[i], issues=S=>PARTS.filter((p,i)=>issue(S,i)).length;
  const CAND=[["date-lite","주 320만 번","공식 조직 mini-dev","6년 전"],["date-lite-js","주 41번","낯선 개인","3일 전"],["datelite","주 7번","낯선 개인","5일 전"]];
  const DEPS=[["date-lite",12],["old-http",0],["zip-fast",5],["fancy-toast",0],["log-tiny",9],["color-mix",3],["demo-chart",0],["form-check",4]];
  const broken=S=>DEPS.filter((d,i)=>d[1]&&S.rm[i]).length, unused=S=>DEPS.filter((d,i)=>!d[1]&&!S.rm[i]).length, total=S=>DEPS.filter((d,i)=>!S.rm[i]).length*5;
  const CAD=[1,7,30,90,180], batch=S=>Math.max(1,Math.round(CAD[S.cad]/7*3)), wait=S=>CAD[S.cad]/2;
  const hrs=S=>(S.wr?1:S.pl)*.5+1;
  const steps=[
    {n:"남의 코드",k:"직접 해보기",h:"내 코드는 얼마나 될까요?",legend:"부품 하나가 평균 4개를 더 데려오고 각각 1,500줄이라고 가정했어요.",
     b:`<p>앱을 만들 때 남이 만든 <b>부품</b>을 가져다 써요. 그 부품이 또 다른 부품을 데려와요. 내 코드는 얼마나 될까요?</p>`,
     c:S=>ctl(range("직접 가져온 부품","dep",S.dep,1,30,1,S.dep+"개","1개","30개"))+`<p>부품 ${S.dep}개가 ${4*S.dep}개를 더 데려와 <b>${5*S.dep}개</b>예요. 내 코드는 전체의 <b>${pct(share(S))}</b>예요.</p>`,
     r:`딸려 온 부품에 틈이 있어도 내 앱의 틈이 돼요. 쓰는 부품 목록부터 알아 둬요.`,
     hud:S=>[["직접 가져온 부품",S.dep+"개"],["딸려 오는 부품 포함",5*S.dep+"개",1],["내가 쓴 코드의 몫",pct(share(S))]],
     scene:S=>{ const m=Math.max(8,share(S)*170), a=part("laptop","me",-200,0,{w:96,d:72,h:74}), x=part("bar","mine",170,0,{w:90,d:70,h:m,m:"acc",grow:1}), o=part("bar","oth",170,0,{w:90,d:70,z:m,h:Math.max(4,170-m),m:"violet",grow:1}); return {B:[a,x,o],L:[under(a,"내 앱"),under(x,`내 코드 ${pct(share(S))}`,{tone:"sun"}),above(o,`남의 코드 ${5*S.dep}개 부품`,{tone:"mute"})],W:[{...link(a,x),arrow:1}],V:[[170,0,200]]}; }},
    {n:"버전 고정",k:"직접 해보기",h:"새 버전이 나온 날",legend:EX,
     b:`<p>부품이 새 버전을 냈어요. 내 앱이 받아들이는 방식은 <b>버전을 적은 방법</b>이 정해요.</p>`,
     c:S=>{ const n=new Set(BUILD.map((_,i)=>ver(S,i))).size; return ctl(picks("버전 적는 법","pol",POL,S.pol)+range("부품 창고의 새 소식","rel",S.rel,0,2,1,["없음","작은 변화 2.4.0","큰 변화 3.0.0"][S.rel],"없음","큰 변화"))+`<p>${n===1?"세 곳 모두 같은 버전이라 다시 만들어도 같은 결과예요.":`버전이 <b>${n}종</b>이에요. ‘내 컴퓨터에선 됐는데’가 생겨요.`}</p>`; },
     r:`잠금 파일에는 딸려 온 부품 버전까지 적혀요. 함께 올려서 모두가 같은 부품을 써요.`,
     hud:S=>{ const n=new Set(BUILD.map((_,i)=>ver(S,i))).size; return [["서로 다른 버전",n+"종",1],["다시 만들면 같은 결과",n===1?"예":"아니요"]]; },
     scene:S=>{ const d=part("db","reg",0,-130,{m:"violet",h:70}), B=BUILD.map((_,i)=>{ const v=ver(S,i); return part("server","b"+i,-200+i*200,70,{w:58,d:52,h:62,n:2,m:v==="2.3.1"?"acc":v==="2.4.0"?"sun":"bad"}); }); return {B:[d,...B],L:[above(d,`부품 창고 · 최신 ${REL[S.rel]}`,{tone:"sun"}),under(d,POLLINE[S.pol],{tone:"mute"}),...B.map((b,i)=>above(b,ver(S,i),{tone:ver(S,i)==="2.3.1"?"mute":"sun"})),...B.map((b,i)=>under(b,BUILD[i]))],W:B.map((b,i)=>({...link(d,b),flow:i&&ver(S,i)!=="2.3.1"?go2(1.3,"sun",2):null}))}; }},
    {n:"알려진 틈",k:"직접 해보기",h:"알려진 문제 목록과 맞춰 봐요",legend:"부품 이름과 문제는 지어낸 예시예요. 그림의 부품을 눌러도 골라져요.",
     b:`<p>부품 버전을 <b>알려진 문제 목록</b>과 맞춰 보는 도구가 있어요. 걸리면 고친 버전으로 올리고 시험해요.</p>`,
     c:S=>{ const p=PARTS[S.ps], i=issue(S,S.ps); return ctl(range("부품","ps",S.ps,0,5,1,p[0],"date-lite","color-mix")+(p[2]?GAP+act("upd",S.up[S.ps]?"되돌리기":`${p[2]}로 올리기`,1):""))+`<p>${!p[2]?"알려진 문제가 없어요. 새 버전은 계속 살펴봐요.":i?`${p[0]} ${p[1]}에는 <b>${p[3]} 위험</b>의 문제가 있어요. ${p[2]}부터 고쳐졌어요.`:`${p[2]}로 올렸어요. 시험이 통과하면 그대로 써요.`}</p>`; },
     r:`목록의 문제는 누구나 읽을 수 있어서, 늦게 올릴수록 위험이 커져요.`,
     hud:S=>[["남은 알려진 문제",issues(S)+"곳",1],["올린 부품",S.up.filter(Boolean).length+"개"]],
     scene:S=>{ const B=PARTS.map((p,i)=>part("pack","p"+i,-190+(i%3)*190,-65+Math.floor(i/3)*130,{w:128,d:44,h:34,fs:11,text:`${p[0]} ${S.up[i]?p[2]:p[1]}`,m:issue(S,i)?(p[3]==="높음"?"bad":"sun"):p[2]?"green":"card",hit:["ps",i]})); return {B,L:PARTS.flatMap((p,i)=>issue(S,i)?[above(B[i],`${p[3]} 위험`,{tone:p[3]==="높음"?"bad":"sun"})]:[]),V:[[-190,-65,0],[190,65,0]]}; }},
    {n:"비슷한 이름",k:"직접 해보기",h:"이름만 보고 받지 않아요",legend:"부품 이름과 숫자는 지어낸 예시예요.",
     b:`<p>이름이 비슷한 <b>가짜 부품</b>이 있을 수 있어요. 만든 곳, 쓰는 사람 수, 처음 올린 때를 봐요.</p>`,
     c:S=>{ const c=CAND[S.cd]; return ctl(picks("받으려는 이름","cd",CAND.map(x=>x[0]),S.cd))+`<p>쓰는 사람 <b>${c[1]}</b> · 만든 곳 <b>${c[2]}</b> · 처음 올린 때 <b>${c[3]}</b>. ${S.cd?"신호가 모두 달라요. 받지 않아요.":"세 신호가 모두 믿을 만해요."}</p>`; },
     r:`설치 명령은 공식 문서에서 복사하고, 글자 하나까지 같은지 봐요.`,
     hud:S=>[["고른 이름",CAND[S.cd][0]],["믿을 만한 신호",S.cd?"0 / 3":"3 / 3",1]],
     scene:S=>{ const a=part("laptop","me",-280,0,{w:96,d:72,h:74}), B=CAND.map((c,i)=>part("pack","c"+i,40,-130+i*130,{w:124,d:44,h:36,fs:13,text:c[0],m:i===S.cd?(i?"bad":"green"):"card",hit:["cd",i]})); return {B:[a,...B],L:[under(a,"내 앱"),above(B[S.cd],S.cd?"받지 않아요":"믿어도 돼요",{tone:S.cd?"bad":"ok"})],W:[{...link(a,B[S.cd],{turn:"x"}),flow:go2(1.3,S.cd?"bad":"green",2)}]}; }},
    {n:"줄이기",k:"직접 해보기",h:"안 쓰는 부품은 지워요",legend:"부품 이름과 불러오는 곳 수는 지어낸 예시예요. 그림의 부품을 눌러도 골라져요.",
     b:`<p>안 쓰는 부품도 앱에 들어 있으면 <b>점검할 대상</b>이에요. 코드에서 불러오는 곳이 0곳이면 지워도 돼요.</p>`,
     c:S=>{ const d=DEPS[S.rs]; return ctl(range("부품","rs",S.rs,0,7,1,d[0],"date-lite","form-check")+GAP+act("rmv",S.rm[S.rs]?"다시 넣기":"지우기",1))+`<p>불러오는 곳 <b>${d[1]}곳</b>. ${S.rm[S.rs]?(d[1]?"지웠더니 그 코드가 깨져요.":"지웠어요. 아무 일도 없어요."):(d[1]?"쓰고 있어서 지우면 깨져요.":"아무도 안 불러요. 지워도 돼요.")}</p>`; },
     r:`지운 뒤에는 시험을 돌려서 정말 안 쓰는지 확인해요.`,
     hud:S=>[["남은 부품 (딸려 오는 것 포함)",total(S)+"개"],["쓰는데 지운 것",broken(S)+"개",1],["안 쓰는데 남은 것",unused(S)+"개"]],
     scene:S=>{ const B=DEPS.map((d,i)=>part("pack","d"+i,-195+(i%4)*130,-65+Math.floor(i/4)*130,{w:112,d:44,h:34,fs:12,text:d[0],m:S.rm[i]?(d[1]?"bad":"off"):d[1]?"card":"sun",hit:["rs",i]})); return {B,L:B.map((b,i)=>above(b,`${DEPS[i][1]}곳`,{tone:S.rm[i]&&DEPS[i][1]?"bad":DEPS[i][1]?"mute":"sun"})),V:[[-195,-65,0],[195,65,0]]}; }},
    {n:"올리는 주기",k:"직접 해보기",h:"얼마나 자주 올릴까요?",legend:"한 주에 새 버전이 3개 나온다고 보고 계산했어요.",
     b:`<p>부품을 올리는 주기도 정해야 해요. 자주 올리면 작게 바뀌고, 드물게 올리면 한꺼번에 많이 바뀌어요.</p>`,
     c:S=>ctl(range("올리는 주기","cad",S.cad,0,4,1,CAD[S.cad]===1?"매일":CAD[S.cad]+"일마다","매일","180일"))+`<p>평균 <b>${num1(wait(S))}일</b> 기다리고 한 번에 <b>${batch(S)}개</b>를 시험해요. ${CAD[S.cad]===1?"자동화가 꼭 필요해요.":CAD[S.cad]>=90?"깨지면 원인 찾기가 어려워요.":"균형이 맞아요."}</p>`,
     r:`보안 수정은 이 주기와 따로 바로 올려요. 새 버전을 알려 주는 도구가 있으면 쉬워요.`,
     hud:S=>[["평균 기다림",num1(wait(S))+"일"],["한 번에 시험할 것",batch(S)+"개",1]],
     scene:S=>{ const c=part("clock","ck",-250,0,{t:CAD[S.cad]/180}), a=part("bar","w",0,0,{h:Math.max(6,wait(S)/90*150),m:"sun",grow:1}), b=part("bar","t",170,0,{h:Math.max(6,batch(S)/77*150),m:"violet",grow:1}); return {B:[c,a,b],L:[under(c,CAD[S.cad]===1?"매일":`${CAD[S.cad]}일마다`),above(a,num1(wait(S))+"일",{tone:"sun"}),under(a,"평균 기다림"),above(b,batch(S)+"개",{tone:"mute"}),under(b,"한 번에 시험")],V:[[0,0,170]]}; }},
    {n:"바꿀 길",k:"직접 해보기",h:"바꿔야 할 날을 준비해요",legend:"한 곳을 고치고 시험하는 데 30분, 마무리 시험에 1시간이라고 가정했어요.",
     b:`<p>부품 주인이 손을 떼면 <b>바꿀 길</b>이 있어야 해요. 얇은 겹으로 감싸 두면 고칠 곳이 줄어요.</p>`,
     c:S=>ctl(picks("부품 쓰는 법","wr",["바로 불러요","겹으로 감싸요"],S.wr)+range("부품을 쓰는 코드","pl",S.pl,3,40,1,S.pl+"곳","3곳","40곳"))+`<p><b>${S.wr?1:S.pl}곳</b>을 고쳐요. 시험까지 약 <b>${num1(hrs(S))}시간</b>이에요.${S.wr?" 겹 안쪽만 고치면 돼요.":""}</p>`,
     r:`겹은 얇게, 우리가 쓰는 기능만 감싸요.`,
     hud:S=>[["고칠 곳",(S.wr?1:S.pl)+"곳",1],["걸리는 시간",num1(hrs(S))+"시간"]],
     scene:S=>{ const n=Math.min(S.pl,6), D=seq(n,i=>part("doc","f"+i,-300,-150+i*60,{w:36,d:16,h:44,m:"white"})), t=part("pack","pt",250,0,{w:112,d:44,h:40,fs:13,text:"date-lite",m:"card"}), h=part("hub","wp",-40,0,{w:80,d:70,h:30,icon:"gear",m:"green"}); return {B:[...D,t,...(S.wr?[h]:[])],L:[above(t,"바꿀 부품",{tone:"mute"}),above(D[0],`이 코드 ${S.pl}곳`,{tone:"sun"}),...(S.wr?[above(h,"얇은 겹",{tone:"ok"})]:[])],W:[...D.map((d,i)=>({p:[[-270,-150+i*60,2],[S.wr?-86:188,0,2]],tone:"road",flow:go2(1.6,S.wr?"green":"bad",1)})),...(S.wr?[{...link(h,t),flow:go2(1.2,"green",2)}]:[])],V:[[-300,-150,0],[250,150,0]]}; }}
  ];
  return {id:"supply",title:"남이 만든 부품 믿기",sub:"가져다 쓰는 부품을 믿되 확인하는 습관을 익혀요.",legend:EX,key:"의존성 패키지 버전 고정 잠금 파일 취약점 업데이트 공급망",
    init:()=>({step:0,dep:8,pol:0,rel:1,ps:0,up:[0,0,0,0,0,0],cd:1,rs:1,rm:[0,0,0,0,0,0,0,0],cad:2,wr:0,pl:12}),
    acts:{upd:S=>{ S.up=S.up.map((v,i)=>i===S.ps?1-v:v); },rmv:S=>{ S.rm=S.rm.map((v,i)=>i===S.rs?1-v:v); }},
    goals:[["남의 코드가 차지하는 몫",0],["버전을 고정하는 까닭",1],["알려진 문제 확인하고 올리기",2],["비슷한 이름의 가짜 알아보기",3],["안 쓰는 부품 줄이기",4],["올리는 주기의 균형",5],["감싸서 바꾸기 쉽게",6]],
    hud:S=>steps[S.step].hud(S),steps};
})();

/* ═════════ 기록하고 알아채기 ═════════ */
const LOGGING=(()=>{
  const tgl=(label,name,list,on)=>`<div class="lb">${label}</div><div class="picks">${list.map((t,i)=>`<button type="button" data-act="${name}${i}" aria-pressed="${!!on[i]}">${t}</button>`).join("")}</div>`;
  const flip=(key,n)=>Object.fromEntries(seq(n,i=>[key+i,S=>{ S[key]=S[key].map((v,j)=>j===i?1-v:v); }]));
  const LG=[["로그인 시도",1],["비밀번호 값",0],["카드 번호",0],["주문 번호",1],["권한 변경",1],["처리 시간",1]];
  const badKept=S=>LG.filter((l,i)=>!l[1]&&S.keep[i]).length, missed=S=>LG.filter((l,i)=>l[1]&&!S.keep[i]).length;
  // 한 시간의 로그인 실패 기록: 배경 60건 + 한 주소에서 15분 동안 몰린 90건 (지어낸 모의 자료)
  const hour=memo(()=>{ const r=rng(21), ev=[]; for(let i=0;i<60;i++) ev.push({t:Math.floor(r()*60),a:Math.floor(r()*30),u:Math.floor(r()*40)});
    const one=Math.floor(r()*30); for(let i=0;i<90;i++) ev.push({t:30+Math.floor(r()*15),a:one,u:Math.floor(r()*30)});
    const by=(k,n)=>{ const c=Array(n).fill(0); ev.forEach(e=>c[e[k]]++); return c.sort((x,y)=>y-x); };
    const time=seq(12,i=>ev.filter(e=>Math.floor(e.t/5)===i).length), addr=by("a",30), user=by("u",40), med=a=>[...a].sort((x,y)=>x-y)[a.length>>1];
    return {total:ev.length,view:[time,addr.slice(0,12),user.slice(0,12)],cut:[time,addr,user].map(a=>Math.max(15,3*med(a)))}; });
  const GB=["5분마다","주소별","계정별"];
  // 한 달의 시간별 로그인 실패: 평소 평균 3회, 진짜 사고 3번(5일, 14일, 23일 새벽 3시에 14회, 22회, 9회)
  const month=memo(()=>{ const r=rng(8), real={4:14,13:22,22:9}; const H=seq(30,d=>seq(24,h=>d in real&&h===3?real[d]:poisson(r,3))); return {H,day:H.map(a=>Math.max(...a))}; });
  const alarms=T=>{ const {H}=month(); let a=0, c=0; H.forEach(day=>day.forEach(v=>{ if(v>=T) a++; })); [14,22,9].forEach(v=>{ if(v>=T) c++; }); return {a,c,f:a-c}; };
  const ENT=["09:01 로그인 성공 계정 12","09:07 권한 변경 계정 12","09:15 설정 화면 열람","09:22 로그인 실패 계정 31","09:30 로그아웃 계정 12"], TM=[-1,1,2,3];
  const chain=t=>{ const h=[]; t.forEach((x,i)=>h.push(hash((i?h[i-1]:"시작")+x).toString(16).padStart(8,"0"))); return h; };
  const texts=S=>ENT.map((t,i)=>i===TM[S.tm]?t+" (고침)":t);
  const mis=S=>{ const a=chain(texts(S)), b=S.place?chain(ENT):a; return a.map((x,i)=>x!==b[i]); };
  const RET=[7,30,90,180,365], cov=S=>1-Math.exp(-RET[S.ret]/20);
  const FIELD=[["이메일","saebom@example.com",v=>v[0]+"*".repeat(v.indexOf("@")-1)+v.slice(v.indexOf("@"))],["전화번호","010-0000-1234",v=>v.slice(0,4)+"****"+v.slice(8)],["아이디","saebom",v=>v.slice(0,2)+"*".repeat(v.length-2)]];
  const masked=(S,i)=>S.mk===0?FIELD[i][1]:S.mk===1?FIELD[i][2](FIELD[i][1]):"id_"+hash(FIELD[i][1]).toString(16).slice(0,6);
  const SHORT=["확인","격리","보존","원인","복구"];
  const WHY=["<b>확인</b> 헛경보일 수 있어요. 기록으로 진짜인지 먼저 봐요.","<b>격리</b> 영향 받은 계정이나 서버를 떼어 놓아 번지지 않게 해요.","<b>보존</b> 기록은 지우지 말고 복사해 둬요. 원인을 찾을 단서예요.","<b>원인</b> 기록을 보고 어디로 들어왔는지 찾아요.","<b>복구</b> 원인을 고친 뒤 다시 열고, 배운 점을 적어요."];
  const steps=[
    {n:"남길 것",k:"직접 해보기",h:"무엇을 남기고 무엇을 빼요?",legend:"항목은 설명을 위해 고른 예시예요.",
     b:`<p>기록은 사고를 따질 때 쓰는 <b>블랙박스</b>예요. 필요한 것만 남기고, 민감한 값은 처음부터 빼요.</p>`,
     c:S=>{ const bad=badKept(S), m=missed(S); return ctl(tgl("남길 것","keep",LG.map(l=>l[0]),S.keep))+`<p>${bad?`남기면 안 되는 것이 <b>${bad}가지</b> 들어 있어요.`:m?`빠뜨린 것이 <b>${m}가지</b>예요. 사고를 따질 때 필요해요.`:"<b>알맞게 골랐어요.</b> 민감한 값은 뺐어요."}</p>`; },
     r:`누가, 언제, 무엇을 했는지를 남겨요. 비밀번호나 카드 번호 값은 남기지 않아요.`,
     hud:S=>[["남긴 것",S.keep.filter(Boolean).length+"가지"],["남기면 안 되는 것",badKept(S)+"가지",1],["빠뜨린 것",missed(S)+"가지"]],
     scene:S=>{ const B=LG.map((l,i)=>part("pack","l"+i,-250+(i%3)*130,-65+Math.floor(i/3)*130,{w:112,d:44,h:34,fs:12,text:l[0],m:S.keep[i]?(l[1]?"green":"bad"):"off"})), d=part("db","db",230,0,{m:"sun",h:76}), n=S.keep.filter(Boolean).length; return {B:[...B,d],L:[under(d,"기록 저장소"),above(d,`남긴 것 ${n}가지`,{tone:badKept(S)?"bad":"sun"})],W:n?[{p:[[90,0,2],[168,0,2]],tone:"road",flow:go2(1.3,badKept(S)?"bad":"green",2)}]:[],V:[[-250,-65,0],[230,65,0]]}; }},
    {n:"이상한 모양",k:"직접 해보기",h:"어떻게 묶어 보느냐가 달라요",legend:SIM,
     b:`<p>한 시간 동안 로그인 실패 기록이 <b>${hour().total}건</b> 쌓였어요. 줄만 읽어서는 몰라요. 묶어서 막대로 보면 모양이 드러나요.</p>`,
     c:S=>{ const h=hour(), v=h.view[S.gb], mx=Math.max(...v); return ctl(picks("묶는 기준","gb",GB,S.gb))+`<p>${S.gb===0?"30분쯤부터 15분 동안 몰려요. 누가 그랬는지는 안 보여요.":S.gb===1?`한 주소가 <b>${mx}건</b>이에요. 나머지는 몇 건뿐이에요.`:"계정마다 고르게 퍼져서 눈에 띄는 막대가 없어요."}</p>`; },
     r:`계정 하나가 아니라 여러 계정에 조금씩 오는 실패는 기준을 바꿔야 보여요.`,
     hud:S=>{ const h=hour(), v=h.view[S.gb]; return [["묶는 기준",GB[S.gb]],["가장 높은 막대",Math.max(...v)+"건"],["눈에 띄는 막대",v.filter(x=>x>=h.cut[S.gb]).length+"곳",1]]; },
     scene:S=>{ const h=hour(), v=h.view[S.gb], B=chart(v,{sp:44,w:34,d:56,unit:1.8,id:"g",tone:i=>v[i]>=h.cut[S.gb]?"bad":"acc"}), top=v.indexOf(Math.max(...v)); return {B,L:[above(B[top],`${v[top]}건`,{tone:v[top]>=h.cut[S.gb]?"bad":"mute"})],V:[[0,0,175]]}; }},
    {n:"알림 기준",k:"직접 해보기",h:"기준을 어디에 둘까요?",legend:SIM,
     b:`<p>한 달 동안 시간별 로그인 실패를 쟀어요. 평소엔 3번쯤이고 진짜 사고가 <b>3번</b> 있었어요. 몇 번부터 알릴까요?</p>`,
     c:S=>{ const r=alarms(S.th); return ctl(range("알림 기준","th",S.th,4,25,1,S.th+"회부터","4회","25회"))+`<p>알림이 <b>${r.a}번</b> 울려요. 진짜 ${r.c}번, 헛경보 <b>${r.f}번</b>. ${r.f>=30?"아무도 안 봐요.":r.c<3?"진짜 사고를 놓쳤어요.":r.f>8?"헛경보가 많아 지쳐요.":"놓치지 않고 헛경보도 적어요."}</p>`; },
     r:`헛경보가 많으면 알림을 끄고 진짜도 놓쳐요. 기준은 계속 다듬어요.`,
     hud:S=>{ const r=alarms(S.th); return [["알림",r.a+"번"],["진짜를 잡음",r.c+" / 3",1],["헛경보",r.f+"번"]]; },
     scene:S=>{ const {day}=month(), real={4:1,13:1,22:1}, B=chart(day,{sp:21,w:16,d:56,unit:6,id:"dm",lag:8,tone:i=>day[i]>=S.th?(i in real?"green":"bad"):(i in real?"sun":"acc")}), z=S.th*6, x0=B[0].x-10, x1=B.at(-1).x+B.at(-1).w+10; return {B,L:[{id:"th",x:x1,y:0,z,dy:-20,text:`기준 ${S.th}회`,tone:"bad"}],W:[{p:[[x0,0,z],[x1,0,z]],tone:"bad",over:1}],V:[[0,0,150]]}; }},
    {n:"기록 지키기",k:"직접 해보기",h:"고친 흔적이 남게 해요",legend:"도장은 연습용 작은 해시로 계산했어요.",
     b:`<p>각 줄에 <b>앞 줄의 도장</b>을 섞어서 새 도장을 찍어요. 한 줄이 바뀌면 그 뒤 도장이 모두 달라져요.</p>`,
     c:S=>{ const i=TM[S.tm], m=mis(S); return ctl(picks("바뀐 줄","tm",["없음","줄 2","줄 3","줄 4"],S.tm)+picks("도장 사본","place",["같은 서버에만","다른 곳에도"],S.place))+`<p>${i<0?"고친 줄이 없어요.":S.place?`사본과 달라지는 첫 줄이 <b>줄 ${m.indexOf(true)+1}</b>이에요. 거기가 고친 곳이에요.`:"고친 사람이 도장을 다시 계산하면 <b>티가 안 나요</b>."}</p>`; },
     r:`기록은 쓰기만 되는 다른 곳에도 바로 보내 둬요.`,
     hud:S=>{ const m=mis(S); return [["안 맞는 줄",m.filter(Boolean).length+"개",1],["들켰나요",TM[S.tm]<0?"고친 줄 없음":S.place?"들켰어요":"못 알아챘어요"]]; },
     scene:S=>{ const h=chain(texts(S)), m=mis(S), B=ENT.map((t,i)=>part("doc","e"+i,-260+i*130,0,{w:44,d:16,h:52,m:m[i]?"bad":"white"})); return {B,L:[...B.map((b,i)=>above(b,h[i],{tone:m[i]?"bad":"mute"})),...B.map((b,i)=>under(b,i===TM[S.tm]?`줄 ${i+1} (고침)`:`줄 ${i+1}`,{tone:i===TM[S.tm]?"sun":"mute"}))],W:B.slice(1).map((b,i)=>({...link(B[i],b),arrow:1}))}; }},
    {n:"보관 기간",k:"직접 해보기",h:"기록을 얼마나 오래 둘까요?",legend:"하루 2GB가 쌓이고, 사고를 알아채기까지 평균 20일 걸린다고 가정했어요.",
     b:`<p>기록이 오래될수록 공간이 들지만, 사고는 한참 뒤에 알아채기도 해요. 알아챘을 때 <b>시작한 때의 기록</b>이 남아 있어야 해요.</p>`,
     c:S=>ctl(range("보관 기간","ret",S.ret,0,4,1,RET[S.ret]+"일","7일","365일"))+`<p>${bytes(2e9*RET[S.ret])}가 쌓여요. 사고를 20일 뒤에 알아챈다면 시작한 때의 기록이 남을 가능성은 <b>${pct(cov(S))}</b>예요.</p>`,
     r:`법이나 규칙이 정한 기간이 먼저예요. 오래된 기록은 따로 싸게 보관해요.`,
     hud:S=>[["보관 기간",RET[S.ret]+"일"],["저장 공간",bytes(2e9*RET[S.ret])],["되짚을 가능성",pct(cov(S)),1]],
     scene:S=>{ const d=part("db","st",-230,0,{n:S.ret+1,h:50+S.ret*18,m:"sun"}), a=part("bar","cv",30,0,{h:Math.max(6,cov(S)*150),m:"green",grow:1}), b=part("bar","sp",190,0,{h:Math.max(6,RET[S.ret]/365*150),m:"violet",grow:1}); return {B:[d,a,b],L:[under(d,`${RET[S.ret]}일치 기록`),above(a,pct(cov(S)),{tone:"ok"}),under(a,"되짚기 가능"),above(b,bytes(2e9*RET[S.ret]),{tone:"mute"}),under(b,"저장 공간")],V:[[30,0,175]]}; }},
    {n:"가려서 적기",k:"직접 해보기",h:"개인정보는 가리거나 바꿔요",legend:"이메일, 전화번호, 아이디는 지어낸 예시예요.",
     b:`<p>기록에 이메일이나 전화번호가 그대로 있으면 기록이 새는 순간 개인정보도 새요. <b>가리거나 번호표로 바꿔서</b> 적어요.</p>`,
     c:S=>ctl(picks("남기는 방법","mk",["그대로","가려서","번호표로 바꿔서"],S.mk))+`<p style="font:600 12.5px var(--mono);word-break:break-all">${FIELD.map((f,i)=>`${f[0]} ${esc(masked(S,i))}`).join("<br>")}</p><p>${["누구나 읽을 수 있어요.","누군지 짐작하기 어려워요.","누군지 못 읽지만 같은 사람은 이어 볼 수 있어요."][S.mk]}</p>`,
     r:`전화번호처럼 경우의 수가 적은 값은 비밀 열쇠를 섞은 번호표를 써요.`,
     hud:S=>[["누군지 읽힘",["예","일부","아니요"][S.mk],S.mk?0:1],["같은 사람 이어 보기",["예","대충","예"][S.mk]]],
     scene:S=>{ const d=part("doc","src",-270,0,{w:56,d:20,h:70}), h=part("hub","mask",-20,0,{w:84,d:74,h:32,icon:["eye","gear","hash"][S.mk],m:["bad","sun","green"][S.mk]}), l=part("db","log",240,0,{m:"sun",h:76}); return {B:[d,h,l],L:[under(d,"원본 줄"),above(h,["그대로","가려서","번호표로"][S.mk],{tone:["bad","sun","ok"][S.mk]}),under(l,"기록 저장소")],W:[{...link(d,h),flow:go2(1.2,"sun",2)},{...link(h,l),flow:go2(1.2,["bad","sun","green"][S.mk],2)}]}; }},
    {n:"알아챈 뒤",k:"직접 해보기",h:"경보가 울린 뒤의 순서",legend:EX,
     b:`<p>경보가 울렸어요. 서두르다 기록을 지우면 원인을 못 찾아요. 다섯 일을 <b>알맞은 순서</b>로 눌러 봐요.</p>`,
     c:S=>ctl(tgl("다음에 할 일","pk",SHORT,SHORT.map((_,i)=>S.seq.includes(i)?1:0))+GAP+act("rst","처음부터",1))+`<p>${S.seq.length===5?WHY[4]+" <b>모두 맞췄어요.</b>":S.hint>=0?`아직 아니에요. <b>${SHORT[S.hint]}</b> 앞에 할 일이 있어요.`:S.seq.length?WHY[S.seq.length-1]:"첫 일은 무엇일까요?"}</p>`,
     r:`미리 정한 연락망과 순서표가 있어야 해요. 사고가 난 뒤에 처음 만들 수는 없어요.`,
     hud:S=>[["고른 순서",S.seq.length+" / 5"],["헷갈린 횟수",S.miss+"번",1]],
     scene:S=>{ const B=SHORT.map((_,i)=>part("pack","c"+i,-260+i*130,0,{w:84,d:40,h:36,fs:15,text:SHORT[i],m:S.seq.includes(i)?"green":S.hint===i?"bad":"card"})); return {B,L:B.map((b,i)=>S.seq.includes(i)?above(b,String(S.seq.indexOf(i)+1)+"번째",{tone:"ok"}):under(b,"아직",{tone:"mute"})),W:B.slice(1).flatMap((b,i)=>S.seq.includes(i)&&S.seq.includes(i+1)?[{...link(B[i],b),arrow:1,tone:"acc"}]:[])}; }}
  ];
  return {id:"logging",title:"기록하고 알아채기",sub:"무엇을 남기고, 어떻게 지키고, 이상한 모양을 어떻게 알아챌지 익혀요.",legend:EX,key:"로그 기록 알림 오탐 보관 기간 개인정보 마스킹 사고 대응",
    init:()=>({step:0,keep:[1,1,1,1,1,1],gb:0,th:10,tm:0,place:0,ret:2,mk:0,seq:[],miss:0,hint:-1}),
    acts:{...flip("keep",6),rst:S=>{ S.seq=[]; S.miss=0; S.hint=-1; },...Object.fromEntries(seq(5,i=>["pk"+i,S=>{ if(S.seq.includes(i)) return; if(i===S.seq.length){ S.seq=[...S.seq,i]; S.hint=-1; } else { S.miss++; S.hint=i; } }]))},
    goals:[["남길 것과 남기지 말 것",0],["묶는 기준에 따라 보이는 것",1],["알림 기준과 헛경보",2],["기록이 바뀐 걸 알아채기",3],["보관 기간의 균형",4],["개인정보 가리기",5],["알아챈 뒤의 순서",6]],
    hud:S=>steps[S.step].hud(S),steps};
})();

{ // ───── 뚫려도 덜 다치게: 5단계 뒤에 이어요
  const K=[1,2,3,4,6,12], reach=S=>S.lp?(12/K[S.kk])*10:120;
  const hm=m=>m>=60?(m%60?`${Math.floor(m/60)}시간 ${m%60}분`:m/60+"시간"):m+"분";
  const PROB=["백업 비밀번호를 아는 사람이 한 명뿐","연락 목록에 그만둔 사람이 있음","복구 순서가 문서에 없음","백업에서 빠진 폴더가 있음","새 서버에 필요한 설정을 모름","복구 뒤 확인하는 방법이 없음"];
  const DR=[[],[0,1],[2,3],[4],[5]], found=S=>DR.slice(0,S.dr+1).flat(), left=S=>6-found(S).length, time=S=>90+left(S)*45;
  const layerPass=S=>1000*Math.pow(1-S.pl/100,S.nl);
  more(KEEP["resilience"],{init:{kk:0,lp:1,nl:1,pl:70,dr:0},
    goals:[["칸을 나누면 줄어드는 피해",0],["겹을 쌓으면 달라지는 것",1],["연습으로 구멍 찾기",2]],steps:[
    {n:"피해 범위",k:"직접 해보기",h:"어디까지 닿을까요?",legend:"기기 120대를 칸으로 나눈다고 보고 계산했어요. 서버 그림 하나가 10대예요.",
     b:`<p>기기 120대 중 한 대가 뚫렸어요. 닿는 범위는 <b>칸의 수</b>와 칸 사이 통로에 달렸어요.</p>`,
     c:S=>ctl(range("칸의 수","kk",S.kk,0,5,1,K[S.kk]+"칸","1칸","12칸")+picks("칸 사이 통로","lp",["모두 열어 둠","필요한 길만"],S.lp))+`<p>닿는 기기는 <b>${reach(S)}대</b>, 전체의 ${pct(reach(S)/120)}예요. ${!S.lp?"통로가 열려 있으면 소용없어요.":K[S.kk]===1?"칸이 하나뿐이에요.":"칸만큼 피해가 줄었어요."}</p>`,
     r:`칸이 많을수록 관리할 규칙도 늘어요. 중요한 것부터 나눠요.`,
     hud:S=>[["칸의 수",K[S.kk]+"칸"],["닿을 수 있는 기기",reach(S)+"대",1],["전체 중",pct(reach(S)/120)]],
     scene:S=>{ const g=12/K[S.kk], hit=i=>!S.lp||i<g, B=seq(12,i=>part("server","n"+i,-195+(i%4)*130,-130+Math.floor(i/4)*130,{w:58,d:52,h:56,n:2,m:hit(i)?"bad":(Math.floor(i/g)%2?"violet":"navy"),st:i===0?"bad":hit(i)?"busy":"ok"})); return {B,L:[above(B[0],"처음 뚫린 곳",{tone:"bad"}),under(B[11],`닿는 기기 ${reach(S)}대`,{tone:S.lp?"sun":"bad"})],V:[[-195,-130,0],[195,130,0]]}; }},
    {n:"여러 겹",k:"직접 해보기",h:"겹을 쌓으면 달라져요",legend:"겹마다 서로 독립이라고 보고 계산했어요.",
     b:`<p>한 겹이 시도의 일부를 막아요. 서로 다른 <b>겹을 쌓으면</b> 지나가는 시도가 곱셈으로 줄어요.</p>`,
     c:S=>ctl(range("겹의 수","nl",S.nl,1,5,1,S.nl+"겹","1겹","5겹")+range("한 겹이 막는 비율","pl",S.pl,50,90,10,S.pl+"%","50%","90%"))+`<p>1,000번 중 <b>${num(layerPass(S))}번</b>이 끝까지 지나가요.</p>`,
     r:`같은 약점을 가진 겹은 한 겹이나 마찬가지예요. 종류가 다르게 쌓아요.`,
     hud:S=>[["겹의 수",S.nl+"겹"],["지나가는 시도",`1,000번 중 ${num(layerPass(S))}번`,1]],
     scene:S=>{ const n=S.nl, G=seq(n,i=>part("sec4Gate","y"+i,n>1?-200+i*400/(n-1):0,0,{w:70,open:false})), c=part("crowd","src",-320,0,{n:9,w:100,d:90}), v=part("safe","vault",320,0,{w:70,d:60,h:70,m:"acc"}); return {B:[c,...G,v],L:[under(c,"시도"),under(v,"지킬 것"),...G.map((g,i)=>under(g,`${i+1}겹`))],W:[{p:[[-262,0,2],[280,0,2]],tone:"road",flow:go2(1.8,"bad",Math.max(1,Math.round(layerPass(S)/90)))}],V:[[-330,0,0],[340,0,100]]}; }},
    {n:"연습과 회고",k:"직접 해보기",h:"연습해야 구멍이 보여요",legend:"문제 6가지와 복구 시간은 설명을 위해 만든 예시예요.",
     b:`<p>복구 계획은 써 두기만 하면 안 돼요. <b>연습해 보면</b> 빠진 것이 나와요. 끝나면 알게 된 점을 적고 고쳐요.</p>`,
     c:S=>{ const f=DR[S.dr]; return ctl(range("복구 연습 횟수","dr",S.dr,0,4,1,S.dr+"번","0번","4번"))+`<p>${S.dr?`알게 된 점: <b>${f.length?f.map(i=>PROB[i]).join(", "):"새로 나온 문제 없음"}</b>.`:"연습하지 않았어요. 문제가 숨어 있어요."} 복구 예상 <b>${hm(time(S))}</b>.</p>`; },
     r:`알게 된 점은 담당자와 기한을 정해 적어요. 사람을 탓하지 말고 순서와 문서를 고쳐요.`,
     hud:S=>[["찾은 문제",found(S).length+" / 6",1],["복구 예상",hm(time(S))]],
     scene:S=>{ const t=time(S), c=part("clock","rt",-250,0,{t:Math.min(.99,t/360),st:t>240?"bad":"ok"}), D=PROB.map((_,i)=>part("doc","q"+i,-20+(i%3)*130,-65+Math.floor(i/3)*130,{w:36,d:16,h:44,m:found(S).includes(i)?"green":"off"})); return {B:[c,...D],L:[under(c,`복구 ${hm(t)}`,{tone:t>240?"bad":"sun"}),above(D[1],`찾은 문제 ${found(S).length} / 6`,{tone:"sun"})],V:[[-250,0,90],[240,70,50]]}; }}
  ]});
}
