"use strict";
/* ═════════ 5장 믿고 쓰기: https 잇기, CERT, FIREWALL, VPN, PRIVACY_ ═════════ */

{ // ───── 안전하게 주고받기: 왕복 세기, http로 시작하면
  const H=KEEP["https"];
  const HS=[["TLS 1.2",["TCP 악수","TLS 인사와 인증서","TLS 키 주고받기","요청과 답"]],["TLS 1.3",["TCP 악수","TLS 인사, 키, 인증서","요청과 답"]],["QUIC",["QUIC 인사, 키, 인증서","요청과 답"]],["다시 방문",["인사와 요청을 함께, 답"]]];
  const SAY=["인사를 두 번 주고받아야 키가 정해져요.","TLS 1.3은 인사를 한 번으로 줄였어요.","QUIC은 TCP 악수와 TLS 인사를 한 번에 해요.","전에 받은 열쇠로 첫 요청을 인사에 실어 보내요(0-RTT)."];
  const me=(x,y)=>part("laptop","hme",x,y,{w:100,d:76,h:78}), srv=(x,y)=>part("server","hsrv",x,y,{w:70,d:60,h:96,n:3,m:"acc"});
  const LK=[["http:// 링크",2,0],["https:// 링크",0,1],["http:// + 기억(HSTS)",0,1]];
  more(H,{init:{hs:1,rt2:60,hsts:0},goals:[["인사에 드는 왕복 세기",0],["처음부터 https로 가기",1]],steps:[
    {n:"왕복 세기",k:"직접 해보기",h:"자물쇠를 채우는 데 몇 번 오갈까요?",legend:"왕복 시간은 고르게 같다고 보고 계산했어요.",
     b:`<p>자물쇠를 채우기 전에 인사를 주고받아요. 한 번 갔다 오는 것이 <b>왕복</b>이에요. 서버가 멀수록 왕복이 길어서, 몇 번 오가는지가 중요해요.</p>`,
     c:S=>{ const n=HS[S.hs][1].length; return ctl(picks("연결 방식","hs",HS.map(h=>h[0]),S.hs)+range("왕복 한 번","rt2",S.rt2,10,300,10,S.rt2+"ms","가까움","멂"))+`<p>${n}번 × ${S.rt2}ms = 첫 답까지 <b>${ms(n*S.rt2)}</b>. ${SAY[S.hs]}</p>`; },
     r:`0-RTT 요청은 누가 똑같이 다시 보낼 수 있어서, 주문처럼 무언가를 바꾸는 데는 쓰지 않아요.`,
     hud:S=>{ const n=HS[S.hs][1].length; return [["왕복",n+"번",1],["첫 답까지",ms(n*S.rt2),1]]; },
     scene:S=>{ const a=me(-210,-120), s=srv(210,-120), seg=HS[S.hs][1], B=seg.map((t,i)=>part("bar","hb"+i,-250+i*135,120,{w:125,d:34,h:14,m:i===seg.length-1?"sun":"acc",grow:1,delay:i*60}));
       return {B:[a,s,...B],L:[under(a,"나"),under(s,"example.com"),...B.map((b,i)=>({id:"hl"+i,x:b.x+b.w/2,y:120,z:14,dy:-34,text:seg[i],tone:i===seg.length-1?"sun":"mute"})),{id:"htot",x:-250+seg.length*135+10,y:120,z:14,dy:-34,text:ms(seg.length*S.rt2),tone:"ok"}],
         W:[{...link(a,s),flow:go2(1.2,"sun",seg.length)}],V:[[310,120,0]]}; }},
    {n:"처음부터",k:"직접 해보기",h:"http로 시작하면 생기는 틈",
     b:`<p>http:// 링크를 누르면 첫 요청은 잠기지 않고 나가요. 서버가 “https로 오세요” 하고 돌려보내야 자물쇠를 채워요. 서버가 <b>HSTS</b>라는 머리말을 보내 두면, 브라우저가 기억했다가 처음부터 https로 가요.</p>`,
     c:S=>{ const k=LK[S.hsts], n=3+k[1]; return ctl(picks("누른 링크","hsts",LK.map(l=>l[0]),S.hsts))+`<p>${["첫 요청이 그대로 보여서 길 중간에서 바꿔치기할 틈이 생겨요.","처음부터 잠근 채로 가요.","브라우저가 보내기 전에 https로 고쳐 써요."][S.hsts]} 왕복 <b>${n}번</b>, ${S.rt2}ms씩이면 ${ms(n*S.rt2)}예요.</p>`; },
     r:`처음 방문할 때도 지키도록, 브라우저에 미리 들어 있는 HSTS 목록에 이름을 올려 둘 수 있어요.`,
     hud:S=>[["첫 요청",LK[S.hsts][2]?"잠김":"그대로 보임",1],["왕복",(3+LK[S.hsts][1])+"번",1]],
     scene:S=>{ const a=me(-230,-60), s=srv(230,-60), op=!LK[S.hsts][2], f=part("frameO","hfr",0,-60,{w:150,d:36,h:36,parts:op?[["GET /moon","sun"]]:[["암호문","navy"]],fs:15}), spy=part("person","hspy",0,110,{m:"violet"});
       return {B:[a,s,spy,f],L:[under(a,"나"),under(s,"example.com"),above(f,op?"첫 요청이 그대로 보여요":"처음부터 잠겨요",{tone:op?"bad":"ok"}),under(spy,"길 중간")],
         W:[{p:[[-170,-60,2],[-88,-60,2]],tone:"road",flow:go2(1.2,op?"bad":"sun")},{p:[[88,-60,2],[184,-60,2]],tone:"road",flow:go2(1.2,op?"bad":"sun")},{p:[[0,90,2],[0,-30,2]],tone:op?"bad":"mute"}]}; }}
  ]});
}

const CERT=(()=>{
  const me=(x,y,o={})=>part("laptop","me",x,y,{w:100,d:76,h:78,...o});
  const srv=(id,x,y,o={})=>part("server",id,x,y,{w:66,d:58,h:86,n:3,m:"acc",...o});
  const tile=(id,x,y,text,tone="",w=140)=>({id,x:x-w/2,y:y-22,z:0,w,d:44,h:12,top:text,ts:18,tone});
  const FL=[["이름","example.com, www.example.com","이 인증서를 쓸 수 있는 주소예요."],["공개 열쇠","04 7a 3c … (65바이트)","짝이 되는 비밀 열쇠는 서버만 가지고 있어요."],["기한","2026-11-01 ~ 2027-01-29","이 날짜 밖에서는 믿지 않아요."],["발급한 곳","Example 중간 기관","누가 확인하고 도장을 찍었는지예요."],["서명","발급한 곳의 도장","위 내용이 한 글자도 안 바뀌었다는 증거예요."]];
  const BASE="이름=example.com;기한=2027-01-29;열쇠=047a3c", TAMP=[["그대로",BASE],["이름 한 글자",BASE.replace("example","examp1e")],["기한 하루",BASE.replace("01-29","01-30")]];
  const hx=s=>hash(s).toString(16).padStart(8,"0");
  const BRK=["정상","중간 인증서 빠짐","목록에 없는 뿌리","중간 도장이 틀림"], okL=b=>[b!==1,b!==3,b!==2], CHK=["사이트 인증서의 도장 (중간 기관이 찍음)","중간 기관의 도장 (뿌리가 찍음)","뿌리가 기기의 목록에 있나"];
  const MODE=[[90,0,"90일 · 사람이 직접"],[90,1,"90일 · 자동 갱신"],[47,1,"47일 · 자동 갱신"]], day=S=>S.day*10-10, ymd=d=>{ const t=new Date(Date.UTC(2026,10,1)+d*864e5); return `${t.getUTCFullYear()}-${String(t.getUTCMonth()+1).padStart(2,"0")}-${String(t.getUTCDate()).padStart(2,"0")}`; };
  const life=S=>{ const [L,au]=MODE[S.mode], d=day(S), R=Math.round(L*2/3), iss=au&&d>=0?Math.floor(d/R)*R:0, ok=d>=0&&d<iss+L; return {L,au,d,R,iss,ok,left:iss+L-d,per:Math.ceil(365/(au?R:L))}; };
  const VIS=["example.com","www.example.com","shop.example.com","a.b.example.com","example.net"], PAT=["example.com","*.example.com"];
  const fit=(v,p)=>{ const a=v.split("."), b=p.split("."); return a.length===b.length&&b.every((t,i)=>t==="*"?i===0:t===a[i]); };
  const nameOk=v=>PAT.some(p=>fit(v,p)), patOf=v=>v.split(".").length===2?PAT[0]:PAT[1];
  const wait=lk=>90-lk, cut=()=>2, short=lk=>7-lk%7;
  const WR=[["카페에서 은행 사이트",[1,1,0],"routerO","가짜 인증서는 믿는 뿌리에 닿지 않아요. 누가 가운데서 가로챘을 수도 있어요. <b>들어가지 말고</b> 휴대폰 데이터로 다시 열어 봐요."],["집 공유기 설정 화면",[0,1,0],"routerO","공유기가 스스로 만든 인증서라서 그래요. 우리 집 망이고 주소가 설명서와 같을 때만 들어가요."],["컴퓨터 날짜가 2015년",[1,0,1],"clock","모든 인증서가 ‘아직 시작 전’으로 보여요. 어느 사이트나 같은 경고가 떠요. <b>날짜를 고치면</b> 사라져요."]];
  const L={id:"cert",title:"진짜인지 확인하기",sub:"자물쇠 뒤에는 인증서가 있어요. 브라우저가 무엇을 따져 보고 믿는지 하나씩 확인해요.",legend:EX,key:"인증서 CA 인증 기관 서명 해시 체인 루트 와일드카드 만료 자동 갱신 폐기 CRL OCSP 자체 서명 경고",
    init:()=>({step:0,fld:0,tamp:0,brk:0,ck:0,day:6,mode:0,nm:1,lk:30,wr:0}),
    changed:(S,k)=>{ if(k==="brk") S.ck=0; },
    acts:{ck:S=>{ const ok=okL(S.brk); if(S.ck>=3||(S.ck>0&&!ok[S.ck-1])) S.ck=0; else S.ck++; }},
    goals:[["인증서의 칸 읽기",0],["도장으로 고친 곳 찾기",1],["사슬을 따라 뿌리까지",2],["기한과 자동 갱신",3],["이름 맞추기",4],["잃어버린 열쇠 막기",5],["경고 화면 읽기",6]],
    hud:S=>L.steps[S.step].hud(S),
    steps:[
      {n:"신분증",k:"직접 해보기",h:"서버가 내미는 신분증",
       b:`<p>서버는 연결을 시작할 때 <b>인증서</b>를 보여 줘요. 사람의 신분증처럼 이름, 기한, 발급한 곳이 적혀 있어요. 칸을 하나씩 눌러 보세요.</p>`,
       c:S=>ctl(picks("살펴볼 칸","fld",FL.map(f=>f[0]),S.fld))+`<p><b>${FL[S.fld][1]}</b></p><p>${FL[S.fld][2]}</p>`,
       r:`주소창의 자물쇠를 누르면 진짜 인증서의 이 칸들을 볼 수 있어요.`,
       hud:S=>[["살펴보는 칸",FL[S.fld][0],1],["칸 수","5개",0]],
       scene:S=>{ const s=srv("srv",-270,-60), c=part("certO","leaf",-30,-60,{w:110,d:12,h:140,text:"example.com",fs:12}), a=me(240,-60), T=FL.map((f,i)=>({...tile("f"+i,-260+i*130,130,f[0],i===S.fld?"sun":"",118),hit:["fld",i]}));
         return {B:[s,c,a,...T],L:[under(s,"서버"),above(c,FL[S.fld][1],{tone:"sun"}),under(a,"브라우저")],W:[{...link(s,c),flow:go2(1.4)},{...link(c,a),flow:go2(1.4)}]}; }},
      {n:"도장",k:"직접 해보기",h:"한 글자만 고쳐도 들통나요",legend:"지문은 이 앱의 작은 해시로 계산했어요. 진짜는 SHA-256처럼 훨씬 길어요.",
       b:`<p>발급 기관(<b>CA</b>)은 내용을 짧은 <b>지문</b>(해시)으로 줄이고, 거기에 자기 비밀 열쇠로 도장을 찍어요. 브라우저는 지문을 다시 계산해 도장 속 지문과 견줘요.</p>`,
       c:S=>{ const ok=S.tamp===0; return ctl(picks("누가 몰래 고치면","tamp",TAMP.map(t=>t[0]),S.tamp))+`<p>도장 속 지문 <b>${hx(BASE)}</b>, 다시 계산한 지문 <b>${hx(TAMP[S.tamp][1])}</b>. ${ok?"같아요. 내용이 그대로예요.":"한 글자만 바뀌어도 지문이 통째로 달라져요. <b>도장이 맞지 않아요.</b>"}</p>`; },
       r:`도장은 비밀 열쇠로만 만들 수 있고, 공개 열쇠로 누구나 확인해요. 그 수학은 ‘수와 암호’ 앱에서 다뤄요.`,
       hud:S=>[["지문",S.tamp?"달라요":"같아요",1],["인증서",S.tamp?"믿지 않음":"믿음",1]],
       scene:S=>{ const ok=S.tamp===0, t=part("tower","ca",-260,-40,{w:80,d:74,h:120,icon:"check"}), c=part("certO","leaf",-40,-40,{st:ok?"ok":"bad",text:"example.com",fs:11}), a=part("chip","h0",200,-150,{w:90,d:90,text:hx(BASE),fs:15}), b=part("chip","h1",200,90,{w:90,d:90,m:ok?"green":"bad",text:hx(TAMP[S.tamp][1]),fs:15});
         return {B:[t,c,a,b],L:[under(t,"발급 기관"),above(c,ok?"그대로":TAMP[S.tamp][0]+" 고침",{tone:ok?"ok":"bad"}),above(a,"도장 속 지문",{dy:-62}),under(b,ok?"다시 계산: 같아요":"다시 계산: 달라요",{tone:ok?"ok":"bad"})],
           W:[{...link(t,c),flow:go2(1.6,"sun",1)},{...link(c,a,{turn:"x"})},{...link(c,b,{turn:"x"}),flow:go2(1.2,ok?"sun":"bad")}]}; }},
      {n:"사슬",k:"직접 해보기",h:"도장을 따라 뿌리까지 가요",
       b:`<p>사이트 인증서에 도장을 찍은 곳도 자기 인증서가 있어요. 이렇게 이어진 <b>사슬</b>의 끝이 내 기기에 미리 들어 있는 <b>뿌리</b>에 닿아야 믿어요.</p>`,
       c:S=>{ const ok=okL(S.brk), bad=ok.slice(0,S.ck).indexOf(false), done=S.ck>=3||bad>=0; return ctl(picks("받은 사슬","brk",BRK,S.brk)+act("ck",done?"처음부터 다시":"다음 고리 확인"))+`<p>${S.ck?CHK.slice(0,S.ck).map((t,i)=>`${ok[i]?"✓":"✗"} ${t}`).join("<br>"):"단추를 눌러 고리를 하나씩 확인해 보세요."}</p>${done?`<p><b>${bad<0?"사슬이 뿌리까지 이어졌어요. 믿어요.":"여기서 끊겼어요. 경고를 띄워요."}</b></p>`:""}`; },
       r:`운영체제와 브라우저는 믿는 뿌리 기관 100여 곳의 목록을 들고 다녀요.`,
       hud:S=>{ const ok=okL(S.brk), bad=ok.slice(0,S.ck).indexOf(false); return [["확인한 고리",S.ck+" / 3",1],["결과",bad>=0?"끊김":S.ck>=3?"믿음":"확인 중",1]]; },
       scene:S=>{ const ok=okL(S.brk), st=i=>i<S.ck?(ok[i]?"ok":"bad"):"", X=[-270,-90,90,270];
         const c0=part("certO","leaf",X[0],0,{text:"example.com",fs:11,st:st(0)==="bad"?"bad":"ok"}), c1=part("certO","mid",X[1],0,{text:"중간 기관",fs:12,st:S.brk===1?"off":st(1)==="bad"?"bad":"ok"}), c2=part("certO","root",X[2],0,{text:"뿌리 기관",fs:12,m:"sun"}), sf=part("safe","store",X[3],0,{icon:"shield",m:S.brk===2&&S.ck>=3?"bad":"steel"});
         const W=[[c0,c1],[c1,c2],[c2,sf]].map(([a,b],i)=>({...link(a,b),tone:st(i)==="bad"?"bad":st(i)?"road":"mute",flow:st(i)==="ok"?go2(1.2,"green",1):null}));
         return {B:[c0,c1,c2,sf],L:[under(c0,"사이트 인증서",{tone:st(0)==="bad"?"bad":"mute"}),above(c1,S.brk===1?"빠졌어요":"중간 기관",{tone:S.brk===1?"bad":"mute"}),under(c2,S.brk===2?"목록에 없는 뿌리":"뿌리 기관",{tone:S.brk===2?"bad":"mute"}),above(sf,"내 기기의 믿는 목록",{tone:"sun"})],W}; }},
      {n:"기한",k:"직접 해보기",h:"날짜가 지나면 믿지 않아요",legend:"갱신은 기한의 3분의 2가 지나면 한다고 보고 계산했어요.",
       b:`<p>인증서에는 시작과 끝 날짜가 있어요. 끝나면 열쇠가 그대로여도 믿지 않아요. 그래서 기한 전에 새것으로 바꾸는 <b>갱신</b>을 해요.</p>`,
       c:S=>{ const f=life(S); return ctl(range("오늘","day",S.day,0,23,1,ymd(f.d),"발급 전","220일 뒤")+picks("기한과 바꾸는 방법","mode",MODE.map(m=>m[2]),S.mode))+`<p>${f.d<0?"아직 시작 날짜 전이라 믿지 않아요.":f.ok?`${f.left}일 남았어요.`:"기한이 지났어요. <b>경고가 떠요.</b>"} 1년에 <b>${f.per}번</b> 바꿔야 해요.</p>`; },
       r:`공개 인증서의 최대 기한은 점점 줄어 2029년에는 47일이 돼요. 그래서 자동 갱신이 기본이에요.`,
       hud:S=>{ const f=life(S); return [["오늘",ymd(f.d),0],["남은 기한",f.ok?f.left+"일":"없음",1],["1년에 바꾸기",f.per+"번",0]]; },
       scene:S=>{ const f=life(S), X=d=>-250+(d+10)*500/230, a=me(-240,-120,{ui:f.ok?"lock":"err"}), c=part("certO","leaf",0,-120,{st:f.ok?"ok":"bad",text:"example.com",fs:11}), k=part("clock","ck",230,-120,{t:f.ok?Math.max(.03,(f.d-f.iss)/f.L):1,st:f.ok?"ok":"bad"});
         const x0=X(f.iss), x1=X(Math.min(220,f.iss+f.L)), trk=part("bar","trk",0,110,{w:500,d:12,h:4,m:"steel"}), bar=part("bar","win",(x0+x1)/2,110,{w:Math.max(6,x1-x0),d:30,h:10,m:f.ok?"green":"steel"}), pin=part("pack","pin",X(f.d),110,{w:18,d:18,h:44,m:f.ok?"sun":"bad"});
         return {B:[a,c,k,trk,bar,pin],L:[under(a,f.ok?"자물쇠":"경고"),above(c,f.au&&f.iss?`${Math.round(f.iss/f.R)+1}번째 인증서`:"인증서",{tone:f.ok?"ok":"bad"}),under(k,"기한 "+f.L+"일"),above(pin,ymd(f.d),{tone:f.ok?"sun":"bad"}),{id:"wl",x:x0,y:110,z:10,dy:36,text:"시작",tone:"mute"}],V:[[-260,110,0],[260,110,0]]}; }},
      {n:"이름",k:"직접 해보기",h:"별표는 한 칸만 대신해요",
       b:`<p>이 인증서에 적힌 이름은 <b>example.com</b>과 <b>*.example.com</b>이에요. 별표(*)는 맨 앞 <b>한 칸</b>만 대신해요.</p>`,
       c:S=>{ const v=VIS[S.nm], ok=nameOk(v); return ctl(picks("찾아간 주소","nm",VIS,S.nm))+`<p>${ok?`<b>${patOf(v)}</b>과 맞아요. 자물쇠가 떠요.`:S.nm===3?"별표는 두 칸(a.b)을 대신하지 못해요. <b>경고가 떠요.</b>":"끝 칸이 net이라 달라요. <b>경고가 떠요.</b>"}</p>`; },
       r:`이름이 다르면 진짜 인증서여도 경고가 떠요. 남의 인증서를 훔쳐 와도 이름 검사에서 걸러져요.`,
       hud:S=>[["찾아간 주소",VIS[S.nm],0],["결과",nameOk(VIS[S.nm])?"맞아요":"경고",1]],
       scene:S=>{ const v=VIS[S.nm].split("."), p=patOf(VIS[S.nm]).split("."), ok=nameOk(VIS[S.nm]), X=i=>250-i*125, n=Math.max(v.length,p.length);
         const tA=seq(n,i=>{ const t=p[p.length-1-i]; return t?tile("pa"+i,X(i),-80,t,t==="*"?"sun":"",110):null; }).filter(Boolean), tB=seq(n,i=>{ const t=v[v.length-1-i], q=p[p.length-1-i]; return t?tile("va"+i,X(i),80,t,q===t||(q==="*"&&i===p.length-1)?"acc":"bad",110):null; }).filter(Boolean);
         const c=part("certO","leaf",-270,-80,{st:ok?"ok":"bad",text:"인증서",fs:12}), a=me(-270,90,{w:92,d:70,h:72,ui:ok?"lock":"err"});
         return {B:[c,a,...tA,...tB],L:[above(c,"인증서의 이름"),under(a,ok?"자물쇠":"경고",{tone:ok?"ok":"bad"})]}; }},
      {n:"잃어버림",k:"직접 해보기",h:"열쇠를 도둑맞으면 얼마나 위험할까요?",
       b:`<p>서버의 비밀 열쇠를 도둑맞으면 그 인증서로 가짜 서버를 열 수 있어요. 기관에 알려 <b>폐기</b>해야 해요. 그런데 폐기 소식이 모두에게 닿기까지 시간이 걸려요.</p>`,
       c:S=>ctl(range("도둑맞은 날 (90일짜리 인증서)","lk",S.lk,0,85,5,S.lk+"일째","첫날","85일째"))+`<p>기한까지 기다리면 <b>${wait(S.lk)}일</b>, 폐기 목록이 닿으면 약 <b>${cut()}일</b>, 7일짜리 인증서였다면 <b>${short(S.lk)}일</b> 동안 위험해요.</p>`,
       r:`폐기 목록을 늘 새로 받지 못하는 기기도 있어요. 그래서 기한을 아예 짧게 하는 쪽으로 가고 있어요.`,
       legend:"알아채고 폐기 소식이 퍼지는 데 이틀 걸린다고 보고 계산했어요.",
       hud:S=>[["기다리기",wait(S.lk)+"일",1],["폐기",cut()+"일",0],["짧은 기한",short(S.lk)+"일",1]],
       scene:S=>{ const v=[wait(S.lk),cut(),short(S.lk)], nm=["기한까지 기다림","폐기 목록","7일 인증서"], c=part("certO","leaf",-270,-60,{st:"bad",text:"example.com",fs:11}), B=v.map((d,i)=>part("bar","rb"+i,-90+i*150,60,{w:70,d:60,h:Math.max(6,d*2),m:i===0?"bad":"green",grow:1,delay:i*60}));
         return {B:[c,...B],L:[above(c,"열쇠를 도둑맞음",{tone:"bad"}),...B.map((b,i)=>above(b,`${nm[i]} ${v[i]}일`,{tone:i===0?"bad":"ok"}))],V:[[220,60,190]]}; }},
      {n:"경고 화면",k:"직접 해보기",h:"경고가 떴을 때 할 일",
       b:`<p>사슬, 이름, 기한 가운데 하나라도 틀리면 브라우저가 빨간 <b>경고 화면</b>을 띄워요. 대부분 지켜야 할 신호예요. 왜 떴는지에 따라 할 일이 달라요.</p>`,
       c:S=>ctl(picks("경고가 뜬 상황","wr",WR.map(w=>w[0]),S.wr))+`<p>${WR[S.wr][3]}</p>`,
       r:`‘그래도 계속’은 무엇이 틀렸는지 알 때만 눌러요. 은행, 메일, 로그인 화면이라면 누르지 않아요.`,
       hud:S=>{ const c=WR[S.wr][1]; return [["틀린 곳",["이름","기한","사슬"].filter((_,i)=>!c[i]).join(", "),1],["화면","경고",0]]; },
       scene:S=>{ const w=WR[S.wr], ctx=w[2]==="clock"?part("clock","ctx",-270,-40,{t:.3,st:"bad"}):part("routerO","ctx",-270,-40,{m:S.wr===0?"sun":"white"}), a=me(-60,-40,{ui:"err"}), T=["이름","기한","사슬"].map((t,i)=>tile("w"+i,200,-130+i*90,t+(w[1][i]?" ✓":" ✗"),w[1][i]?"acc":"bad",150));
         return {B:[ctx,a,...T],L:[under(ctx,["카페 와이파이","집 공유기","컴퓨터 시계"][S.wr]),under(a,"경고 화면",{tone:"bad"})],W:[{...link(ctx,a),flow:go2(1.4)}]}; }}
    ]};
  return L;
})();

const FIREWALL=(()=>{
  const CO="198.51.100.200";
  const PK=[["198.51.100.7",443,"웹 손님",1],["192.0.2.44",443,"웹 손님",1],[CO,22,"회사",1],["203.0.113.99",22,"모르는 곳",0],["192.0.2.9",3306,"DB 문",0],["203.0.113.50",3389,"원격 화면",0]];
  const R22=[["22번 → 허용",p=>p[1]===22,1],["22번, 회사에서 → 허용",p=>p[1]===22&&p[0]===CO,1],["22번 → 막기",p=>p[1]===22,0]], DEF=[["나머지 → 막기",()=>true,0],["나머지 → 허용",()=>true,1]];
  const run=(rules,pk)=>pk.map(p=>{ const i=rules.findIndex(r=>r[1](p)); return i<0?{i,a:0}:{i,a:rules[i][2]}; });
  const rules1=S=>[["443번 → 허용",p=>p[1]===443,1],R22[S.r22],DEF[S.rdef]];
  const wall=(o={})=>part("wallO","wall",0,0,{w:600,d:30,h:80,...o});
  const pkt=(id,x,y,text,m)=>part("pack",id,x,y,{w:62,d:40,h:30,m,text,fs:14});
  // 들어오고 나가기: [이름, 나가는 것인가, 문 번호, 안쪽 x, 바깥 x]
  const FL=[["웹 보기",1,443,-220,-220],["이름 묻기",1,53,-220,-40],["낯선 곳에 몰래 보내기",1,7777,150,150],["밖에서 원격 접속",0,3389,150,300]];
  const pass2=(S,f)=>f[1]?(S.out===0||f[2]===443||f[2]===53):false;
  // 칸 나누기: 기기와 칸
  const DEV=[["web","웹 서버",-230,-100,0],["db","데이터베이스",-230,120,2],["pc1","직원 PC 1",40,-120,1],["pc2","직원 PC 2",200,-120,1],["prn","프린터",120,90,1]];
  const may=(S,a,b)=>{ if(!S.zone) return true; const A=DEV[a][4], B=DEV[b][4]; return A===B&&A===1||A===0&&B===2||A===1&&B===0; };
  const reach=S=>{ const k=S.pw?2:0; return DEV.map((_,j)=>j!==k&&may(S,k,j)); };
  const LIM=[0,60,10,3], NA=[1,100], perMin=S=>NA[S.na]*(LIM[S.lim]?Math.min(600,LIM[S.lim]):600), guess=S=>5000/perMin(S);
  const dur=m=>m<1?"1분 안":m<60?num1(m)+"분":m<1440?num1(m/60)+"시간":num1(m/1440)+"일";
  const BASE6=[["192.0.2.0/24 → 막기",p=>p[0].startsWith("192.0.2."),0],["443번 → 허용",p=>p[1]===443,1],["22번, 회사에서 → 허용",p=>p[1]===22&&p[0]===CO,1]], ANY=["모두 허용 (시험용)",()=>true,1], END=["나머지 → 막기",()=>true,0];
  const PK6=[["198.51.100.7",443,1],["192.0.2.66",443,0],[CO,22,1],["203.0.113.99",22,0],["203.0.113.50",3389,0]];
  const rules6=S=>{ const r=[...BASE6]; if(S.pos<4) r.splice(S.pos,0,ANY); return [...r,END]; };
  const TH=[["443 구멍 노리기",0,"허용한 웹 문으로 들어와 프로그램의 구멍을 노려요. 서버 업데이트와 웹 방화벽이 맡아요."],["피싱 링크",0,"안에서 밖으로 나가는 443이라 통과해요. 교육과 메일 거르기가 맡아요(‘보안’ 앱)."],["감염된 노트북",0,"이미 벽 안이에요. 칸 나누기와 기기 점검이 맡아요."],["회선 채우기",0,"벽에 닿기 전에 들어오는 길이 꽉 차요. 통신사나 앞단에서 미리 걸러요."],["닫힌 문 두드리기",1,"열지 않은 문은 규칙대로 막아요. 이건 문지기가 잘해요."]];
  const L={id:"firewall",title:"문지기",sub:"방화벽은 규칙표를 들고 오가는 패킷을 하나씩 확인해요. 규칙을 직접 만들어 보고, 문지기가 못 하는 일도 알아봐요.",legend:EX,key:"방화벽 규칙 허용 차단 포트 상태 기반 stateful 연결 추적 DMZ 칸 나누기 속도 제한 규칙 순서",
    init:()=>({step:0,r22:0,rdef:1,out:0,sf:0,nc:8,zone:0,pw:0,lim:0,na:0,pos:0,th:0}),
    goals:[["규칙을 위에서부터 맞춰 보기",0],["들어오는 것과 나가는 것",1],["연결을 기억하는 문지기",2],["칸을 나눠 피해 줄이기",3],["너무 잦은 시도 막기",4],["규칙 순서 실수 찾기",5],["문지기가 못 하는 일",6]],
    hud:S=>L.steps[S.step].hud(S),
    steps:[
      {n:"규칙표",k:"직접 해보기",h:"규칙은 위에서부터 맞춰 봐요",
       b:`<p><b>방화벽</b>은 패킷마다 규칙표를 위에서부터 읽고, 처음 맞는 줄대로 들이거나 막아요. 웹(443)과 회사의 원격 관리(22)만 들이게 만들어 보세요.</p>`,
       c:S=>{ const R=rules1(S), r=run(R,PK), bad=r.filter((x,i)=>x.a!==PK[i][3]).length; return ctl(picks("둘째 줄","r22",["22 허용","22 회사만","22 막기"],S.r22)+picks("마지막 줄","rdef",["나머지 막기","나머지 허용"],S.rdef))+table(["줄","규칙","맞은 패킷"],R.map((x,i)=>[i+1,x[0],r.filter(y=>y.i===i).length+"개"]))+`<p>${bad?`뜻과 다르게 처리된 패킷이 <b>${bad}개</b>예요.`:"<b>목표대로예요.</b> 웹과 회사만 들어와요."}</p>`; },
       hud:S=>{ const r=run(rules1(S),PK); return [["들어옴",r.filter(x=>x.a).length+"개",1],["막음",r.filter(x=>!x.a).length+"개",1]]; },
       scene:S=>{ const r=run(rules1(S),PK), B=PK.map((p,i)=>{ const ok=r[i].a; return pkt("pk"+i,-250+i*100,ok?130:-170,String(p[1]),ok?(p[3]?"green":"bad"):p[3]?"bad":"steel"); });
         return {B:[wall({open:1}),...B],L:[above({...B[0],x:-310,y:-190,w:0,d:0,z:0,h:0,id:"out"},"바깥",{dy:-30,tone:"mute"}),...B.map((b,i)=>(i%2?under:above)(b,PK[i][2],{tone:r[i].a===PK[i][3]?"mute":"bad"}))],W:B.map((b,i)=>r[i].a?{p:[[b.x+31,-140,2],[b.x+31,100,2]],tone:"road",flow:go2(1.4,PK[i][3]?"green":"bad",1)}:null).filter(Boolean)}; }},
      {n:"안과 밖",k:"직접 해보기",h:"나가는 길도 지킬까요?",
       b:`<p>집과 회사의 방화벽은 보통 밖에서 먼저 오는 것은 막고, 안에서 나가는 것은 허용해요. 그런데 안의 컴퓨터가 감염되면 <b>나가는 길</b>로 정보를 몰래 보내요.</p>`,
       c:S=>{ const n=FL.filter(f=>pass2(S,f)).length; return ctl(picks("나가는 쪽 규칙","out",["모두 허용","필요한 것만 (443, 53)"],S.out))+`<p>${S.out?"웹과 이름 묻기만 나가요. 낯선 문 번호로 몰래 보내던 것이 <b>막혀요</b>.":"안에서 나가는 것은 무엇이든 나가요. 감염된 PC의 보고도 <b>나가요</b>."} 통과 ${n}개 / 4개.</p>`; },
       r:`나가는 길을 좁히면 감염을 늦게 알아도 피해가 줄어요. 다만 필요한 프로그램이 막히지 않게 목록을 챙겨야 해요.`,
       hud:S=>[["나가는 규칙",S.out?"필요한 것만":"모두 허용",1],["몰래 보내기",S.out?"막음":"나감",1]],
       scene:S=>{ const A=part("laptop","pcA",-220,150,{w:92,d:70,h:72}), Bp=part("laptop","pcB",150,150,{w:92,d:70,h:72,ui:"err"}), web=part("globe","web",-220,-160,{w:70,d:70,h:90}), dns=part("hub","dns",-40,-160,{w:80,d:70,h:28,icon:"search"}), bad=part("server","odd",150,-160,{w:56,d:50,h:72,n:3,m:"violet",st:"bad"}), at=part("person","att",300,-160,{m:"bad"});
         const W=FL.map((f,i)=>{ const ok=pass2(S,f), y0=f[1]?115:-130, y1=f[1]?-125:110, xs=f[1]?f[3]:f[4], xe=f[1]?f[4]:f[3]; const yw=f[1]?25:-25, xw=xs+(xe-xs)*(yw-y0)/(y1-y0); return ok?{p:[[xs,y0,2],[xe,y1,2]],tone:"road",flow:go2(1.4,i===2?"bad":"sun",1)}:{p:[[xs,y0,2],[xw,yw,2]],tone:"bad"}; });
         return {B:[wall(),A,Bp,web,dns,bad,at],L:[under(A,"PC"),under(Bp,"감염된 PC",{tone:"bad"}),above(web,"웹"),above(dns,"이름 묻기"),above(bad,"낯선 서버",{tone:S.out?"mute":"bad"}),above(at,"밖에서 접속",{tone:"mute"})],W}; }},
      {n:"기억하기",k:"직접 해보기",h:"나간 요청을 적어 두는 문지기",
       b:`<p>안에서 요청하면 답이 밖에서 들어와요. 기억 못 하는 문지기는 답이 올 만한 문을 <b>모두</b> 열어 둬야 해요. <b>연결을 기억하는</b> 문지기는 나간 요청을 적어 두고 짝이 맞는 답만 들여요.</p>`,
       c:S=>{ const d=S.sf?S.nc:64512; return ctl(picks("문지기","sf",["기억 못 함","연결을 기억함"],S.sf)+range("지금 열린 연결","nc",S.nc,1,40,1,S.nc+"개","1개","40개"))+`<p>열어 둔 문 <b>${num(d)}개</b>. ${S.sf?"적어 둔 연결과 주소, 문 번호가 모두 맞아야 들어와요. 꾸민 답은 막혀요.":"보낸 문 번호를 443으로 꾸민 가짜 답도 그냥 들어와요."}</p>`; },
       r:`공유기의 바꿔 적는 표(2장)와 닮은 기록이에요. 한동안 조용한 연결은 표에서 지워요.`,
       hud:S=>[["열어 둔 문",num(S.sf?S.nc:64512)+"개",1],["꾸민 답",S.sf?"막음":"통과",1]],
       scene:S=>{ const web=part("server","web",-150,-160,{w:60,d:54,h:78,n:3,m:"acc"}), at=part("person","att",180,-160,{m:"bad"}), pc=part("laptop","pcA",60,160,{w:92,d:70,h:72,ui:S.sf?"web":"err"}), B=[wall({open:S.sf?0:1}),web,at,pc], L2=[above(web,"203.0.113.5:443"),above(at,"꾸민 답",{tone:"bad"}),under(pc,"192.168.0.10")];
         if(S.sf){ const dr=part("drawers","tbl",-230,150,{w:100,d:56,h:120,r:Math.min(6,S.nc),c:1,m:"sun"}); B.push(dr); L2.push(under(dr,`기억표 ${S.nc}줄`,{tone:"sun"})); }
         return {B,L:L2,W:[{p:[[-150,-120,2],[40,120,2]],tone:"road",flow:go2(1.4,"green",1)},S.sf?{p:[[180,-130,2],[140,-25,2]],tone:"bad"}:{p:[[180,-130,2],[90,120,2]],tone:"road",flow:go2(1.4,"bad",1)}]}; }},
      {n:"칸 나누기",k:"직접 해보기",h:"한 곳이 뚫려도 다른 곳은 지켜요",
       b:`<p>회사 안을 한 칸에 두면, 한 대가 뚫렸을 때 모든 기기에 바로 말을 걸 수 있어요. 안쪽도 <b>칸</b>으로 나누고 칸 사이에 문지기를 두면 피해가 그 칸에 머물러요.</p>`,
       c:S=>{ const r=reach(S), n=r.filter(Boolean).length; return ctl(picks("나누는 방법","zone",["한 칸에 모두","세 칸으로 나누기"],S.zone)+picks("뚫린 기기","pw",["웹 서버","직원 PC"],S.pw))+`<p>뚫린 기기가 바로 닿는 기기 <b>${n}대</b> / 4대. ${S.zone?(S.pw?"데이터베이스 칸은 웹 서버만 들어올 수 있어서 닿지 않아요.":"웹 서버는 데이터베이스의 한 문에만 말을 걸 수 있어요."):"칸이 하나라 모두에게 닿아요."}</p>`; },
       r:`바깥에 보여 주는 서버만 모아 둔 칸을 DMZ라고 해요. 데이터베이스는 가장 안쪽 칸에 둬요.`,
       hud:S=>[["칸",S.zone?"3칸":"1칸",0],["바로 닿는 기기",reach(S).filter(Boolean).length+"대",1]],
       scene:S=>{ const r=reach(S), k=S.pw?2:0, pads=S.zone?[part("pad","z0",-230,-100,{w:170,d:160,h:8,text:"공개 칸",fs:13}),part("pad","z2",-230,120,{w:170,d:160,h:8,text:"데이터 칸",fs:13}),part("pad","z1",120,-15,{w:320,d:350,h:8,text:"사무실 칸",fs:13})]:[part("pad","z0",25,0,{w:600,d:400,h:8,text:"한 칸",fs:13})];
         const D=DEV.map(([id,t,x,y],j)=>{ const st=j===k?"bad":r[j]?"busy":"ok"; return id==="web"?part("server",id,x,y,{w:58,d:52,h:74,n:3,m:"acc",st,z:8}):id==="db"?part("db",id,x,y,{w:70,d:70,h:66,st,z:8}):id==="prn"?part("hub",id,x,y,{w:80,d:66,h:30,icon:"doc",m:"steel",st,z:8}):part("laptop",id,x,y,{w:84,d:64,h:66,ui:st==="bad"?"err":st==="busy"?"wait":"web",z:8}); });
         return {B:[...pads,...D],L:D.map((d,j)=>(j%2?above:under)(d,DEV[j][1],{tone:j===k?"bad":r[j]?"sun":"mute"})),W:D.map((d,j)=>r[j]?{p:[[DEV[k][2],DEV[k][3],10],[DEV[j][2],DEV[j][3],10]],tone:"bad",flow:go2(1.4,"bad",1)}:null).filter(Boolean)}; }},
      {n:"두드리기",k:"직접 해보기",h:"너무 잦은 시도는 늦춰요",legend:"흔한 비밀번호 1만 개 가운데 하나라고 보고, 평균 5,000번째에 맞힌다고 계산했어요.",
       b:`<p>로그인 문에 1초에 10번씩 비밀번호를 넣어 보는 곳이 있어요. 한 주소가 <b>1분에 몇 번</b>까지 두드릴 수 있는지 정해 두면 맞히기까지 오래 걸려요.</p>`,
       c:S=>ctl(range("한 주소의 한도 (1분에)","lim",S.lim,0,3,1,LIM[S.lim]?LIM[S.lim]+"번":"없음","없음","3번")+picks("두드리는 주소","na",["1곳","100곳"],S.na))+`<p>1분에 ${num(perMin(S))}번 → 맞히기까지 평균 <b>${dur(guess(S))}</b>. ${S.na&&LIM[S.lim]?"주소가 많으면 한도가 금방 무뎌져요.":LIM[S.lim]===3?"보통 사람은 1분에 세 번도 틀리지 않으니 불편이 없어요.":""}</p>`,
       r:`그래서 계정마다 몇 번 틀리면 잠그고, 강한 비밀번호(‘보안’ 앱)를 함께 써요. 서버 쪽 요청 조절은 ‘시스템 디자인’ 앱에 있어요.`,
       hud:S=>[["1분에 시도",num(perMin(S))+"번",1],["맞히기까지",dur(guess(S)),1]],
       scene:S=>{ const c=S.na?part("crowd","att",160,-160,{w:140,d:100,n:12,gray:0}):part("person","att1",160,-160,{m:"bad"}), bk=part("bucket","bk",-160,-120,{w:70,d:70,h:90,n:LIM[S.lim]?Math.min(10,LIM[S.lim]/6+1|0):10,max:10}), sv=part("server","srv",160,150,{w:66,d:58,h:86,n:3,m:"acc",st:guess(S)<60?"bad":guess(S)<1440?"busy":"ok"});
         return {B:[wall(),c,bk,sv],L:[above(c,S.na?"주소 100곳":"주소 1곳",{tone:"bad"}),above(bk,LIM[S.lim]?`1분에 ${LIM[S.lim]}번까지`:"한도 없음",{tone:"sun"}),under(sv,"로그인 문 (22)")],W:[{p:[[160,-110,2],[160,105,2]],tone:"road",flow:go2(guess(S)<60?.6:2,"bad",guess(S)<60?4:1)}]}; }},
      {n:"순서 실수",k:"직접 해보기",h:"위에 둔 넓은 줄이 아래를 가려요",
       b:`<p>시험하느라 ‘모두 허용’ 줄을 넣어 두고 잊었어요. 규칙은 처음 맞는 줄에서 끝나니, 그 아래 줄은 <b>가려져서</b> 영영 쓰이지 않아요. 줄을 옮겨 보세요.</p>`,
       c:S=>{ const R=rules6(S), r=run(R,PK6), bad=r.filter((x,i)=>x.a!==PK6[i][2]).length, sh=S.pos<4?R.length-S.pos-1:0; return ctl(range("‘모두 허용’ 줄의 자리","pos",S.pos,0,4,1,S.pos<4?`${S.pos+1}번째 줄`:"지움","맨 위","지움"))+`<p>가려진 줄 <b>${sh}개</b>, 잘못 들어온 패킷 <b>${bad}개</b> / 5개. ${S.pos===4?"뜻대로 돌아가요.":S.pos===3?"마지막 ‘막기’만 가려져도 모르는 문이 다 열려요.":"나쁜 주소를 막는 줄까지 가려졌어요."}</p>`; },
       r:`관리 도구는 이렇게 가려진 줄을 찾아 알려 줘요. 고칠 때마다 시험 패킷으로 다시 확인해요.`,
       hud:S=>{ const R=rules6(S), r=run(R,PK6); return [["가려진 줄",(S.pos<4?R.length-S.pos-1:0)+"개",1],["잘못 들어옴",r.filter((x,i)=>x.a!==PK6[i][2]).length+"개",1]]; },
       scene:S=>{ const R=rules6(S), r=run(R,PK6), n=R.length, at=S.pos<4?S.pos:99, B=R.map((x,i)=>({id:"rl"+(x===ANY?"any":x===END?"end":BASE6.indexOf(x)),x:-170,y:-150+i*68,z:(n-1-i)*26,w:340,d:56,h:12,top:x[0],ts:17,tone:x===ANY?"bad":i>at?"ghost":x[2]?"acc":"dark"}));
         return {B,L:B.map((b,i)=>({id:"lc"+b.id,x:b.x+b.w+44,y:b.y+28,z:b.z+12,dy:0,text:i>at?"가려짐":r.filter(y=>y.i===i).length+"개",tone:i>at?"bad":"mute"}))}; }},
      {n:"모자란 점",k:"직접 해보기",h:"문지기만으로는 모자라요",
       b:`<p>방화벽은 주소와 문 번호를 보고 정해요. 허용한 문으로 오는 나쁜 것, 이미 안에 있는 것은 잘 못 막아요. 여러 겹으로 지키는 까닭이에요.</p>`,
       c:S=>ctl(picks("이런 일이 생기면","th",TH.map(t=>t[0]),S.th))+`<p>방화벽이 <b>${TH[S.th][1]?"막아요":"못 막아요"}</b>. ${TH[S.th][2]}</p>`,
       r:`이렇게 여러 겹으로 지키는 것을 ‘심층 방어’라고 해요. 한 겹이 뚫려도 다음 겹이 버텨요.`,
       hud:S=>[["방화벽이",TH[S.th][1]?"막아요":"못 막아요",1],["이런 일",TH[S.th][0],0]],
       scene:S=>{ const k=S.th, sv=part("server","srv",200,150,{w:66,d:58,h:86,n:3,m:"acc",st:k===0?"bad":k===3?"busy":"ok"}), pc=part("laptop","pcA",-200,150,{w:92,d:70,h:72,ui:k===1||k===2?"err":"web"}), B=[wall({open:k===0||k===1?1:0}),sv,pc], L2=[under(sv,"서버"),under(pc,"직원 PC")]; let W=[];
         if(k===0||k===4){ const a=part("person","att",200,-160,{m:"bad"}); B.push(a); L2.push(above(a,k?"3389 두드리기":"443으로 오는 공격",{tone:"bad"})); W=[k?{p:[[200,-130,2],[200,-25,2]],tone:"bad"}:{p:[[200,-130,2],[200,105,2]],tone:"road",flow:go2(1.4,"bad",1)}]; }
         if(k===1){ const g=part("globe","fake",-200,-170,{w:70,d:70,h:90}); B.push(g); L2.push(above(g,"가짜 사이트",{tone:"bad"})); W=[{p:[[-200,110,2],[-200,-130,2]],tone:"road",flow:go2(1.4,"bad",1)}]; }
         if(k===2) W=[{p:[[-140,150,2],[150,150,2]],tone:"road",flow:go2(1.4,"bad",1)}];
         if(k===3){ const c=part("crowd","flood",0,-170,{w:200,d:90,n:16}); B.push(c); L2.push(above(c,"한꺼번에 몰려옴",{tone:"bad"})); W=[-60,0,60].map(x=>({p:[[x,-120,2],[x,-25,2]],tone:"bad",flow:go2(.6,"bad",4)})); }
         return {B,L:L2,W}; }}
    ]};
  return L;
})();

const VPN=(()=>{
  const me=(x,y,o={})=>part("laptop","me",x,y,{w:96,d:72,h:74,...o});
  const vs=(x,y,o={})=>part("server","vpn",x,y,{w:62,d:56,h:82,n:3,m:"teal",...o});
  const site=(x,y,o={})=>part("server","site",x,y,{w:62,d:56,h:82,n:3,m:"acc",...o});
  const tile=(id,x,y,text,tone="",w=130)=>({id,x:x-w/2,y:y-22,z:0,w,d:44,h:12,top:text,ts:17,tone});
  const seg=(a,b,o={})=>({p:[[a[0],a[1],2],[b[0],b[1],2]],tone:"road",...o});
  const F2=["내 주소","가는 곳","양과 시간","내용"], WHO=["카페 와이파이","통신사","VPN 서버","찾아간 사이트"];
  const SEE=[[[1,1,1,0],[1,1,1,0],null,[1,1,1,1]],[[1,0,1,0],[1,0,1,0],[1,1,1,0],[0,1,1,1]]];
  const MT=[["VPN 없이",1500,0],["VPN, 1500 그대로",1500,60],["VPN, 1420으로 맞춤",1420,60]], FILE=1e7;
  const mtu=k=>{ const [,inn,ov]=MT[k], out=inn+ov, pc=out>1500?2:1, wire=pc===2?1500+(out-1480):out, n=Math.ceil(FILE/(inn-40)); return {inn,out,pc,wire,n,pk:n*pc,eff:FILE/(n*wire)}; };
  const CITY=["서울","도쿄","미국 서부","유럽"], KM=[[20,1160,9600,8600],[1160,20,8800,9300],[9600,8800,20,9200],[8600,9300,9200,20]], rtt=km=>km*1.5/200*2+2;
  const SITE=[0,2], direct=S=>rtt(KM[0][SITE[S.site]]), via=S=>rtt(KM[0][S.loc])+rtt(KM[S.loc][SITE[S.site]]);
  const CAP=300, load=S=>S.emp*(.5+(S.split?0:3));
  const T8=["내용 엿보기","가는 곳 엿보기","가짜 사이트"], SAFE=[[0,0,0],[1,0,1],[1,1,1]];
  const L={id:"vpn",title:"터널",sub:"패킷을 잠가 새 봉투에 넣어 보내는 VPN이에요. 무엇을 가려 주고, 무엇을 대가로 내는지 따져 봐요.",legend:EX,key:"VPN 터널 캡슐화 WireGuard IPsec MTU 분할 터널 split tunneling 지연 공공 와이파이 사설 주소",
    init:()=>({step:0,tun:1,who:0,dst:0,mtu:1,loc:2,site:0,emp:60,split:0,s7:0,prot:1}),
    goals:[["봉투 속 봉투",0],["누구에게서 무엇이 가려지나",1],["회사 안으로 들어가기",2],["겉봉투가 차지하는 몫",3],["멀리 돌아가는 길",4],["회사 것만 터널로",5],["터널이 끝나는 곳",6],["공공 와이파이에서",7]],
    hud:S=>L.steps[S.step].hud(S),
    steps:[
      {n:"봉투 속 봉투",k:"직접 해보기",h:"패킷을 통째로 잠가 다시 싸요",
       b:`<p><b>VPN</b>은 패킷을 통째로 잠가 새 봉투에 넣어요. 겉봉투에는 VPN 서버 주소만 적혀요. 이렇게 봉투 속에 봉투를 넣어 보내는 길을 <b>터널</b>이라고 해요.</p>`,
       c:S=>ctl(picks("VPN","tun",["끔","켬"],S.tun))+`<p>${S.tun?"길에서는 VPN 서버로 가는 봉투만 보여요. VPN 서버가 겉봉투를 벗겨 원래 패킷을 사이트로 보내요.":"받는 곳 203.0.113.5가 그대로 보여요. 내용은 HTTPS로 잠겨 있어요."}</p>`,
       r:`WireGuard 같은 VPN은 IPv4에서 패킷마다 60바이트를 붙여요. 바깥 IP 20, UDP 8, VPN 머리말과 꼬리 32바이트예요.`,
       hud:S=>[["길에서 보이는 받는 곳",S.tun?"198.51.100.1":"203.0.113.5",1],["겉포장",S.tun?"60바이트":"없음",1]],
       scene:S=>{ const a=me(-290,0), r=part("routerO","cafe",-120,0,{w:76,d:52,h:64}), v=vs(60,-170,{st:S.tun?"ok":"off"}), s=site(260,0), f=part("frameO","pkt",20,150,{w:S.tun?360:280,d:38,h:38,fs:13,parts:S.tun?[["받는 곳 VPN","teal",2],["UDP","violet",.9],["","navy",.6],["잠긴 원래 패킷","card",2.6],["꼬리","off",.9]]:[["받는 곳 203.0.113.5","acc",2.6],["TCP","violet",1],["잠긴 내용","navy",1.6]]});
         return {B:[a,r,v,s,f],L:[under(a,"나"),above(r,"카페 공유기"),above(v,S.tun?"VPN 서버 198.51.100.1":"VPN 꺼짐",{tone:S.tun?"sun":"mute"}),under(s,"사이트 203.0.113.5"),under(f,S.tun?"길 위의 패킷: 겉봉투 + 원래 패킷":"길 위의 패킷",{tone:"sun"})],
           W:[seg([-232,0],[-168,0],{flow:go2(1.2)}),...(S.tun?[{p:[[-72,0,2],[60,0,2],[60,-132,2]],tone:"road",flow:go2(1.4,"sun")},{p:[[60,-132,2],[60,0,2],[220,0,2]],tone:"road",flow:go2(1.4,"green")}]:[seg([-72,0],[220,0],{flow:go2(1.4)})])]}; }},
      {n:"가려지나",k:"직접 해보기",h:"누구에게서 무엇이 가려질까요?",
       b:`<p>VPN을 켜면 무엇이 누구에게서 가려질까요? 보는 자리를 바꿔 가며 VPN을 켜고 꺼 보세요.</p>`,
       c:S=>{ const v=SEE[S.tun][S.who]; return ctl(picks("보는 자리","who",WHO,S.who)+picks("VPN","tun",["끔","켬"],S.tun))+`<p>${v?`보이는 것: <b>${F2.filter((_,i)=>v[i]).join(", ")}</b>. ${v.includes(0)?`가려진 것: ${F2.filter((_,i)=>!v[i]).join(", ")}.`:""}`:"VPN을 끄면 VPN 서버를 거치지 않아요."}</p>`; },
       r:`내용은 VPN이 없어도 HTTPS가 이미 가려 줘요. VPN이 더 가려 주는 것은 주로 ‘어디로 가는지’예요.`,
       hud:S=>{ const v=SEE[S.tun][S.who]; return [["보는 자리",WHO[S.who],0],["보이는 것",v?v.filter(Boolean).length+" / 4":"거치지 않음",1]]; },
       scene:S=>{ const v=SEE[S.tun][S.who], X=[-280,-140,0,140,280], N=[me(X[0],-90),part("routerO","cafe",X[1],-90,{w:76,d:52,h:64}),part("tower","isp",X[2],-90,{w:70,d:64,h:96}),vs(X[3],-90,{st:S.tun?"ok":"off"}),site(X[4],-90)], spy=part("person","eye",X[S.who+1],40,{m:"violet"}), T=F2.map((t,i)=>tile("f"+i,-220+i*145,160,t+(v?(v[i]?" 보임":" 가림"):""),!v?"ghost":v[i]?"sun":"acc",136));
         return {B:[...N,spy,...T],L:[under(N[0],"나"),above(N[1],"카페"),under(N[2],"통신사"),above(N[3],S.tun?"VPN":"안 씀",{tone:S.tun?"mute":"mute"}),under(N[4],"사이트")],
           W:[0,1,2,3].map(i=>!S.tun&&i===2?seg([X[2]+40,-90],[X[4]-36,-90],{flow:go2(1.4)}):!S.tun&&i===3?null:seg([X[i]+(i?40:52),-90],[X[i+1]-(i===0?40:36),-90],{flow:go2(1.4,i<2+S.tun?(S.tun?"sun":"acc"):"acc")})).filter(Boolean)}; }},
      {n:"회사 안으로",k:"직접 해보기",h:"집에서 회사 안의 서버로",
       b:`<p>회사 서버는 10.0.5.20 같은 <b>사설 주소</b>라 인터넷에서 못 가요. VPN으로 회사 문까지 터널을 이으면 노트북이 회사 안에 있는 셈이 돼요.</p>`,
       c:S=>{ const ok=S.tun||S.dst; return ctl(picks("VPN","tun",["끔","켬"],S.tun)+picks("가려는 곳","dst",["사내 위키 10.0.5.20","공개 사이트"],S.dst))+`<p>${!ok?"10.0.5.20으로 가는 길이 인터넷에는 없어요. <b>닿지 않아요.</b>":S.tun&&!S.dst?"터널 끝의 회사 문이 겉봉투를 벗겨 위키로 넘겨요. <b>닿아요.</b>":S.tun?"회사 문을 거쳐 밖으로 나가요. 6단계에서 더 봐요.":"인터넷으로 바로 가요."}</p>`; },
       r:`요즘은 앱마다 사람과 기기를 확인해 열어 주는 방식(제로 트러스트)도 많이 써요.`,
       hud:S=>[["가려는 곳",S.dst?"공개 사이트":"사내 위키",0],["결과",S.tun||S.dst?"닿아요":"길이 없어요",1]],
       scene:S=>{ const a=me(-290,0), g=part("globe","net",-100,0,{w:76,d:76,h:100}), pad=part("pad","co",190,0,{w:250,d:380,h:8,text:"회사",fs:14}), gw=part("hub","gw",130,-110,{w:90,d:76,h:30,icon:"lock",z:8,m:"teal"}), wk=part("server","wiki",240,100,{w:60,d:54,h:80,n:3,m:"acc",z:8,st:!S.tun&&!S.dst?"off":"ok"}), pub=site(-100,-190);
         const W=[seg([-238,0],[-142,0],{flow:go2(1.2)})]; if(!S.tun&&!S.dst) W.push(seg([-58,0],[60,0],{tone:"bad"})); if(!S.tun&&S.dst) W.push(seg([-100,-45],[-100,-150],{flow:go2(1.2)}));
         if(S.tun){ W.push({p:[[-58,0,2],[130,0,2],[130,-68,2]],tone:"road",flow:go2(1.4,"sun")}); W.push(S.dst?{p:[[82,-110,10],[-100,-110,10],[-100,-150,2]],tone:"road",flow:go2(1.4,"green")}:{p:[[130,-68,10],[130,100,10],[206,100,10]],tone:"road",flow:go2(1.4,"green")}); }
         return {B:[a,g,pad,gw,wk,pub],L:[under(a,"집의 노트북"),under(g,"인터넷"),above(gw,"회사 VPN 문"),under(wk,"사내 위키 10.0.5.20",{tone:!S.tun&&!S.dst?"bad":"mute"}),above(pub,"공개 사이트")],W}; }},
      {n:"겉포장",k:"직접 해보기",h:"한도를 넘으면 둘로 쪼개요",legend:"10MB 파일을 IPv4로 보낸다고 보고 계산했어요.",
       b:`<p>길마다 한 번에 실을 수 있는 크기(<b>MTU</b>)가 있어요. 흔히 1,500바이트예요. 겉봉투 60바이트를 붙였더니 한도를 넘으면 둘로 쪼개야 해요.</p>`,
       c:S=>{ const m=mtu(S.mtu); return ctl(picks("어떻게 보내나","mtu",MT.map(t=>t[0]),S.mtu))+`<p>패킷 하나 ${num(m.out)}바이트 → ${m.pc>1?"<b>두 조각</b>":"한 조각"}. 패킷 <b>${num(m.pk)}개</b>, 쓸모 있는 몫 <b>${(m.eff*100).toFixed(1)}%</b>. ${["겉봉투가 없어요.","조각 하나만 잃어도 둘 다 다시 보내야 해요.","안쪽을 줄여서 겉봉투까지 한도 안에 들어가요."][S.mtu]}</p>`; },
       r:`WireGuard는 안쪽 크기를 1420으로 잡아요. 바깥이 IPv6여서 겉봉투가 80바이트가 돼도 들어가게 여유를 둔 거예요.`,
       hud:S=>{ const m=mtu(S.mtu); return [["패킷 수",num(m.pk)+"개",1],["쓸모 있는 몫",(m.eff*100).toFixed(1)+"%",1]]; },
       scene:S=>{ const m=mtu(S.mtu), k=.22, ov=MT[S.mtu][2], w1=Math.min(1500,m.out)*k, lim={id:"lim",x:-165,y:-110,z:0,w:1500*k,d:44,h:46,tone:"ghost"};
         const f1=part("frameO","pa",-165+w1/2,-88,{w:w1,d:40,h:40,fs:13,parts:[...(ov?[["겉","teal",.7]]:[]),["머리말","violet",.8],["자료","sun",m.pc>1?3.4:3]]}), B=[lim,f1], L2=[above(lim,"한 번에 1,500바이트까지",{tone:"mute",dy:-46}),under(f1,num(Math.min(1500,m.out))+"바이트",{tone:m.pc>1?"bad":"ok"})];
         if(m.pc>1){ const f2=part("frameO","pb",-165+40,90,{w:80,d:40,h:40,fs:13,parts:[["머리","violet",1],["나머지","bad",1.4]]}); B.push(f2); L2.push(under(f2,`쪼개진 조각 ${m.out-1480}바이트`,{tone:"bad"})); }
         return {B,L:L2,V:[[-200,-120,0],[200,120,0]]}; }},
      {n:"먼 길",k:"직접 해보기",h:"VPN 서버를 들렀다 가요",legend:"케이블이 직선 거리의 1.5배를 돌아간다고 보고 계산했어요. 실제 길은 더 돌기도 해요.",
       b:`<p>VPN을 켜면 패킷이 VPN 서버를 <b>들렀다</b> 가요. 서버가 멀면 길도 그만큼 길어져요. 빛도 유리 실 속에서는 1ms에 200km쯤밖에 못 가요.</p>`,
       c:S=>ctl(picks("VPN 서버","loc",CITY,S.loc)+picks("사이트","site",["서울","미국 서부"],S.site))+`<p>거리 ${num(KM[0][S.loc])}km + ${num(KM[S.loc][SITE[S.site]])}km. 왕복 ${ms(direct(S))} → <b>${ms(via(S))}</b>. ${via(S)-direct(S)<10?"거의 손해가 없어요.":`한 번 오갈 때마다 ${ms(via(S)-direct(S))}씩 늘어요. 첫 답까지는 왕복 세 번이라 ${ms(3*(via(S)-direct(S)))} 늦어요.`}</p>`,
       r:`그래서 VPN 서버는 나나 사이트와 가까운 곳을 고르는 게 좋아요. 사이트 바로 옆이면 거의 손해가 없어요.`,
       hud:S=>[["바로 가면",ms(direct(S)),0],["VPN 거치면",ms(via(S)),1]],
       scene:S=>{ const a=me(-280,-60), v=vs(0,-60), s=site(280,-60), d1=KM[0][S.loc], d2=KM[S.loc][SITE[S.site]], b1=part("bar","bd",-40,170,{w:64,d:56,h:Math.max(6,direct(S)*.35),m:"steel",grow:1}), b2=part("bar","bv",120,170,{w:64,d:56,h:Math.max(6,via(S)*.35),m:via(S)-direct(S)<10?"green":"sun",grow:1});
         return {B:[a,v,s,b1,b2],L:[under(a,"나 · 서울"),above(v,"VPN · "+CITY[S.loc],{tone:"sun"}),under(s,"사이트 · "+["서울","미국 서부"][S.site]),under(b1,"바로 "+ms(direct(S)),{tone:"mute"}),above(b2,"VPN "+ms(via(S)),{tone:"sun"})],
           W:[seg([-226,-60],[-40,-60],{flow:go2(1.2,"sun")}),seg([40,-60],[240,-60],{flow:go2(1.2,"green")})]}; }},
      {n:"나눠 보내기",k:"직접 해보기",h:"회사 것만 터널로 보내요",legend:"회사 일 0.5Mbps, 영상과 웹 3Mbps, 회사 문 300Mbps로 정한 예시예요.",
       b:`<p>집에서 일하는 사람이 많으면 회사의 VPN 문이 붐벼요. 회사 일만 터널로 보내고 나머지는 바로 인터넷으로 보내는 것을 <b>나눠 보내기</b>라고 해요.</p>`,
       c:S=>{ const l=load(S); return ctl(range("집에서 일하는 사람","emp",S.emp,10,200,10,S.emp+"명","10명","200명")+picks("터널로 보낼 것","split",["모두","회사 것만"],S.split))+`<p>${S.emp}명 × ${S.split?"0.5":"3.5"}Mbps = <b>${num(l)}Mbps</b> / ${CAP}Mbps. ${l>CAP?"문이 넘쳐서 회사 일까지 느려져요.":S.split?"문은 한가하지만, 바로 나가는 길은 회사가 지켜 주지 못해요.":"아직 버텨요."}</p>`; },
       r:`정답은 회사마다 달라요. 지키는 게 중요하면 모두 보내고 문을 키우고, 아니면 나눠 보내요.`,
       hud:S=>{ const l=load(S); return [["회사 문",num(l)+"Mbps",1],["여유",l>CAP?"넘침":pct(1-l/CAP),1]]; },
       scene:S=>{ const l=load(S), c=part("crowd","home",-250,0,{w:140,d:120,n:Math.max(2,Math.min(16,Math.round(S.emp/12)))}), gw=part("hub","gw",0,0,{w:96,d:80,h:32,icon:"lock",m:"teal",st:l>CAP?"bad":l>CAP*.7?"busy":"ok"}), t=part("tower","co",230,-130,{w:80,d:74,h:110}), g=part("globe","net",230,130,{w:76,d:76,h:100});
         return {B:[c,gw,t,g],L:[above(c,"집에서 일하는 사람"),under(gw,`회사 문 ${num(l)} / ${CAP}Mbps`,{tone:l>CAP?"bad":"sun"}),above(t,"회사 서버"),under(g,"인터넷")],
           W:[seg([-172,0],[-56,0],{flow:go2(l>CAP?.6:1.2,l>CAP?"bad":"sun",l>CAP?4:2)}),{...link(gw,t,{turn:"x"}),flow:go2(1.4,"green",1)},...(S.split?[{p:[[-250,68,2],[-250,130,2],[184,130,2]],tone:"road",flow:go2(1.4,"acc")}]:[{...link(gw,g,{turn:"x"}),flow:go2(1.4,"acc")}])]}; }},
      {n:"터널 끝",k:"직접 해보기",h:"터널은 VPN 서버에서 끝나요",
       b:`<p>터널은 <b>VPN 서버에서 끝나요</b>. 거기부터 사이트까지는 보통 인터넷이에요. VPN을 켜면 카페 대신 <b>VPN 운영자</b>가 내가 가는 곳을 모두 보게 돼요.</p>`,
       c:S=>ctl(picks("찾아간 사이트","s7",["HTTPS 사이트","HTTP 사이트"],S.s7))+`<p>${S.s7?"HTTP라면 VPN 서버 뒤에서는 <b>내용까지 그대로</b> 보여요.":"HTTPS라면 내용은 사이트에 닿을 때까지 잠겨 있어요."} 어느 쪽이든 VPN 운영자는 가는 사이트를 알아요.</p>`,
       r:`그래서 VPN은 믿을 만한 곳을 골라야 해요. VPN이 바이러스나 피싱까지 막아 주지는 않아요.`,
       hud:S=>[["운영자가 보는 사이트","보여요",0],["운영자가 보는 내용",S.s7?"보여요":"잠김",1]],
       scene:S=>{ const a=me(-280,-60), v=vs(10,-60), s=site(280,-60), f1=part("frameO","fa",-135,110,{w:150,d:36,h:36,fs:13,parts:[["터널: 잠김","navy"]]}), f2=part("frameO","fb",150,110,{w:150,d:36,h:36,fs:13,parts:S.s7?[["GET /moon","sun"]]:[["HTTPS: 잠김","navy"]]});
         return {B:[a,v,s,f1,f2],L:[under(a,"나"),above(v,"VPN 운영자",{tone:"sun"}),under(s,"사이트"),under(f1,"나 → VPN"),under(f2,"VPN → 사이트",{tone:S.s7?"bad":"mute"})],W:[seg([-228,-60],[-26,-60],{flow:go2(1.2,"sun")}),seg([46,-60],[242,-60],{flow:go2(1.2,S.s7?"bad":"green")})]}; }},
      {n:"공공 와이파이",k:"직접 해보기",h:"카페 와이파이에서 무엇을 켤까요?",
       b:`<p>공공 와이파이에는 같은 이름의 <b>가짜 와이파이</b>가 섞여 있을 수 있어요. 그러면 내 패킷이 모르는 사람의 기계를 지나가요. 무엇을 켜면 무엇이 지켜질까요?</p>`,
       c:S=>ctl(picks("켜 둔 보호","prot",["없음 (HTTP)","HTTPS만","HTTPS + VPN"],S.prot))+`<p>${["모두 드러나요. 내용을 바꿔치기할 수도 있어요.","내용은 잠기고, 가짜 사이트는 인증서 검사에서 걸러져요. 어느 사이트에 가는지는 보여요.","가는 곳까지 터널 속에 들어가요. 남는 것은 주고받는 양과 시간이에요."][S.prot]}</p>`,
       r:`모르는 와이파이에 저절로 붙지 않게 하고, 인증서 경고가 뜨면 바로 멈춰요.`,
       hud:S=>[["지켜진 것",SAFE[S.prot].filter(Boolean).length+" / 3",1],["보호",["없음","HTTPS","HTTPS + VPN"][S.prot],0]],
       scene:S=>{ const a=me(-280,0), f=part("routerO","fake",-90,0,{w:76,d:52,h:64,m:"bad"}), spy=part("person","spy",-90,-150,{m:"violet"}), v=vs(90,-150,{st:S.prot===2?"ok":"off"}), s=site(260,0), T=T8.map((t,i)=>tile("t"+i,-80+i*150,165,t+(SAFE[S.prot][i]?" ✓":" ✗"),SAFE[S.prot][i]?"acc":"bad",140));
         return {B:[a,f,spy,v,s,...T],L:[under(a,"나"),under(f,"같은 이름의 가짜",{tone:"bad"}),above(spy,"엿보는 사람",{tone:"bad"}),above(v,S.prot===2?"VPN":"VPN 꺼짐",{tone:S.prot===2?"sun":"mute"}),above(s,"사이트")],
           W:[seg([-232,0],[-138,0],{flow:go2(1.2,S.prot?"sun":"bad")}),seg([-90,-30],[-90,-120],{tone:S.prot===2?"mute":"bad"}),...(S.prot===2?[{p:[[-42,0,2],[90,0,2],[90,-112,2]],tone:"road",flow:go2(1.4,"sun")},{p:[[90,-112,2],[90,0,2],[220,0,2]],tone:"road",flow:go2(1.4,"green")}]:[seg([-42,0],[220,0],{flow:go2(1.4,S.prot?"sun":"bad")})])]}; }}
    ]};
  return L;
})();

const PRIVACY_=(()=>{
  const me=(x,y,o={})=>part("laptop","me",x,y,{w:96,d:72,h:74,...o});
  const tile=(id,x,y,text,tone="",w=136)=>({id,x:x-w/2,y:y-22,z:0,w,d:44,h:12,top:text,ts:16,tone});
  const seg=(a,b,o={})=>({p:[[a[0],a[1],2],[b[0],b[1],2]],tone:"road",...o});
  const tog=(label,pre,list,mask)=>`<div class="lb">${label}</div><div class="picks">${list.map((t,i)=>`<button type="button" data-act="${pre}${i}" aria-pressed="${!!(mask>>i&1)}">${t}</button>`).join("")}</div>`;
  const NET=[["집 공유기",4,"서울쯤 · 통신사 A","통신사와 대략 어느 도시인지 알 수 있어요. 이름이나 집 주소는 나오지 않아요."],["휴대폰 데이터",500,"어딘가 · 통신사 B","통신사가 주소 하나를 여럿이 나눠 쓰게 해서, 위치가 크게 어긋나기도 해요."],["회사",300,"Example 회사","주소의 주인이 회사라서 어느 회사에서 왔는지 드러날 수 있어요."],["VPN",2000,"VPN 회사 · 도쿄","사이트는 VPN 서버의 주소와 위치만 봐요."]];
  const FP=[["브라우저와 버전",50],["화면 크기",20],["시간대와 언어",30],["설치된 글꼴",1000],["그래픽으로 그린 그림",200]], POP=5e7;
  const bits=m=>FP.reduce((a,f,i)=>a+(m>>i&1?Math.log2(f[1]):0),0), twin=m=>POP/Math.pow(2,bits(m));
  // 사이트 30곳에 추적기 셋을 무작위로 심어요: A, B는 막는 목록에 있고, C는 사이트 자기 주소로 와요
  const TK=[["광고 A",.6],["광고 B",.35],["분석 C",.15]], WEB=(()=>{ const r=rng(7); return seq(30,()=>TK.map(t=>r()<t[1])); })();
  const seen=S=>TK.map((_,k)=>S.blk&&k<2?0:WEB.slice(0,S.ns).filter(w=>w[k]).length);
  const DN=["보통 DNS","암호화 DNS","암호화 DNS + ECH"], DF=["물은 이름","인사말 속 이름","찾아간 주소","내용"], DV=[[1,1,1,0],[0,1,1,0],[0,0,1,0]];
  const HX=[[0],[-80,80],[-130,0,130]], knows=(i,h)=>i===0&&i===h-1?"나와 목적지 모두 앎":i===0?"나를 앎":i===h-1?"목적지를 앎":"둘 다 모름", lat=h=>40+h*80;
  const CL=["아무것도 안 함","방문 기록만 지우기","기록과 쿠키 지우기","비공개 창"], TR=["내 기기의 방문 기록","사이트가 남긴 쿠키","사이트 서버의 기록","통신사와 DNS 기록"], LEFT=[[1,1,1,1],[0,1,1,1],[0,0,1,1],[0,0,1,1]];
  const SET=[["암호화 DNS","카페와 통신사가 내가 묻는 이름을 봐요."],["위치 권한 줄이기","앱이 쓰지 않을 때도 위치를 알 수 있어요."],["광고 ID 끄기","여러 앱이 같은 번호로 나를 이어 붙여요."],["자동 연결 끄기","모르는 와이파이나 가짜 와이파이에 저절로 붙어요."],["자동 업데이트","이미 알려진 구멍이 그대로 남아요."]];
  const sOn=S=>SET.filter((_,i)=>S.sm>>i&1).length;
  const L={id:"privacy",title:"흔적",sub:"인터넷을 쓰면 여기저기 흔적이 남아요. 누가 무엇을 알 수 있는지 따져 보고, 줄이는 법을 익혀요.",legend:EX,key:"개인정보 사생활 IP 주소 핑거프린팅 브라우저 지문 추적기 광고 암호화 DNS DoH ECH SNI 어니언 라우팅 Tor 비공개 창 권한",
    init:()=>({step:0,net:0,fm:3,ns:15,blk:0,dns:0,hop:1,clr:0,sm:0}),
    acts:Object.fromEntries([...FP.map((_,i)=>["f"+i,S=>{ S.fm^=1<<i; }]),...SET.map((_,i)=>["s"+i,S=>{ S.sm^=1<<i; }])]),
    goals:[["주소가 알려 주는 것",0],["지문처럼 알아보기",1],["광고가 따라오는 길",2],["이름 묻기도 가리기",3],["여러 곳을 거쳐 가기",4],["지울 수 있는 흔적",5],["내 기기 설정 점검",6]],
    hud:S=>L.steps[S.step].hud(S),
    steps:[
      {n:"내 주소",k:"직접 해보기",h:"주소만 보고 무엇을 알까요?",
       b:`<p>사이트는 답을 돌려보내려고 내 <b>IP 주소</b>를 꼭 알아야 해요. 주소에는 이름이 없지만, 어느 통신사인지와 대략의 지역이 묻어 나와요.</p>`,
       c:S=>{ const n=NET[S.net]; return ctl(picks("어디서 접속했나","net",NET.map(x=>x[0]),S.net))+`<p>같은 주소 뒤에 약 <b>${num(n[1])}명</b>이 있어요. ${n[3]}</p>`; },
       r:`IPv6에서는 기기마다 주소가 생겨서, 주소를 자주 바꾸는 ‘임시 주소’를 기본으로 써요.`,
       hud:S=>[["같은 주소 뒤",num(NET[S.net][1])+"명",1],["사이트가 짐작",NET[S.net][2],1]],
       scene:S=>{ const k=S.net, src=k===0?part("houseO","src",-250,-20,{w:110,d:100,h:110}):k===1?part("cellO","src",-250,-20,{w:80,d:80,h:150}):k===2?part("tower","src",-250,-20,{w:90,d:84,h:120}):part("server","src",-250,-20,{w:66,d:58,h:86,n:3,m:"teal"}), c=part("crowd","cr",-230,160,{w:150,d:90,n:Math.min(16,Math.max(2,Math.round(Math.log2(NET[k][1])*1.6)))}), m=part("monitor","site",220,-40,{w:120,d:56,h:104,icon:"globe"});
         return {B:[src,c,m],L:[above(src,NET[k][0]),under(c,`같은 주소 약 ${num(NET[k][1])}명`,{tone:"sun"}),above(m,NET[k][2],{tone:"sun"}),under(m,"사이트가 보는 것")],W:[{p:[[-180,-20,2],[150,-20,2]],tone:"road",flow:go2(1.4)}]}; }},
      {n:"지문",k:"직접 해보기",h:"작은 특징이 모이면 나를 가려내요",legend:"특징마다 같은 값을 가진 사람의 몫은 설명용 예시예요. 서로 따로 논다고 보고 계산했어요.",
       b:`<p>쿠키가 없어도 사이트는 브라우저의 특징을 읽어요. 특징 하나가 사람을 반으로 가를 때마다 <b>1비트</b>예요. 비트가 쌓이면 지문처럼 나를 가려내요.</p>`,
       c:S=>{ const b=bits(S.fm), t=twin(S.fm); return ctl(tog("사이트가 읽는 특징","f",FP.map(f=>f[0]),S.fm))+`<p>모두 <b>${b.toFixed(1)}비트</b>. 5,000만 명 가운데 나와 같은 지문은 ${t>=1.5?`약 <b>${big(t)}명</b>이에요.`:"<b>나 혼자</b>예요."}</p>`; },
       r:`25.6비트면 5,000만 명을 다 가려내요. 그래서 일부 브라우저는 특징을 흐리거나 같은 값으로 맞춰요.`,
       hud:S=>[["모은 비트",bits(S.fm).toFixed(1)+"비트",1],["같은 지문",twin(S.fm)>=1.5?"약 "+big(twin(S.fm))+"명":"나 혼자",1]],
       scene:S=>{ const B=FP.map((f,i)=>part("bar","fb"+i,-270+i*95,-70,{w:56,d:56,h:S.fm>>i&1?Math.log2(f[1])*14:6,m:S.fm>>i&1?"acc":"steel",grow:1,delay:i*40})), on=Math.max(1,Math.min(20,Math.round(20*(1-bits(S.fm)/25.6)))), c=part("crowd","cr",230,110,{w:160,d:130,n:20,gray:on});
         return {B:[...B,c],L:[...B.map((b,i)=>under(b,`${["브라우저","화면","시간대","글꼴","그래픽"][i]} ${S.fm>>i&1?Math.log2(FP[i][1]).toFixed(1):0}비트`,{tone:S.fm>>i&1?"sun":"mute"})),under(c,twin(S.fm)>=1.5?`같은 지문 약 ${big(twin(S.fm))}명`:"나 혼자 남았어요",{tone:twin(S.fm)>=1.5?"mute":"bad"})]}; }},
      {n:"광고",k:"직접 해보기",h:"여러 사이트에 숨은 같은 회사",legend:"사이트 30곳에 추적기를 무작위로 넣은 작은 모형으로 계산했어요.",
       b:`<p>페이지를 열면 그 안에 숨은 광고, 분석 회사의 서버에도 요청이 가요. 같은 회사가 여러 사이트에 있으면 내 발자국을 <b>이어 붙일</b> 수 있어요.</p>`,
       c:S=>{ const v=seen(S); return ctl(range("오늘 들른 사이트","ns",S.ns,5,30,5,S.ns+"곳","5곳","30곳")+picks("추적기 막기","blk",["끔","켬"],S.blk))+`<p>${TK.map((t,k)=>`${t[0]} <b>${v[k]}곳</b>`).join(", ")}에서 나를 봤어요. ${S.blk?"막는 목록에 없는 C는 사이트 자기 주소로 와서 그대로예요.":`A 혼자 오늘 들른 곳의 ${pct(v[0]/S.ns)}를 이어 붙여요.`}</p>`; },
       r:`같은 사람임을 알아보는 쿠키는 1장 ‘나를 기억하는 쪽지’에서 봤어요.`,
       hud:S=>{ const v=seen(S); return [["들른 사이트",S.ns+"곳",0],["가장 많이 본 회사",Math.max(...v)+"곳",1]]; },
       scene:S=>{ const v=seen(S), T=TK.map((t,k)=>part("server","tk"+k,-200+k*200,-160,{w:58,d:52,h:74,n:3,m:k===2?"violet":"sun",st:S.blk&&k<2?"off":"ok"})), B=v.map((n,k)=>part("bar","tb"+k,-200+k*200,0,{w:56,d:56,h:Math.max(4,n*6),m:S.blk&&k<2?"steel":"bad",grow:1})), a=me(0,170,{w:90,d:68,h:70});
         return {B:[...T,...B,a],L:[...T.map((t,k)=>above(t,TK[k][0]+(S.blk&&k<2?" 막힘":""),{tone:S.blk&&k<2?"mute":"sun"})),...B.map((b,k)=>above(b,`${v[k]}곳`,{tone:v[k]?"bad":"mute"})),under(a,"나")],W:v.map((n,k)=>n?{p:[[0,128,2],[-200+k*200,-125,2]],tone:"road",flow:go2(1.6,"bad",1)}:null).filter(Boolean)}; }},
      {n:"이름 가리기",k:"직접 해보기",h:"이름을 묻는 것도 잠가요",
       b:`<p>사이트에 가기 전에 이름부터 물어요(1장). 보통 이 질문은 잠그지 않아서, 카페나 통신사가 어느 사이트에 가는지 알 수 있어요. 질문까지 잠그는 것이 <b>암호화 DNS</b>예요.</p>`,
       c:S=>ctl(picks("이름 묻는 방법","dns",DN,S.dns))+`<p>카페가 보는 것: <b>${DF.filter((_,i)=>DV[S.dns][i]).join(", ")}</b>. ${["질문도, 연결 첫 인사 속 이름도 그대로예요.","질문은 잠겼지만 TLS 첫 인사에 이름이 남아요.","첫 인사 속 이름까지 가려요(ECH). 주소는 남아요."][S.dns]}</p>`,
       r:`이름을 잠그면 이제 내가 고른 리졸버가 질문을 모두 봐요. ECH는 아직 쓰는 사이트가 많지 않아요.`,
       hud:S=>[["카페가 보는 것",DV[S.dns].filter(Boolean).length+" / 4",1],["방법",DN[S.dns],0]],
       scene:S=>{ const a=me(-280,30), r=part("routerO","cafe",-100,30,{w:76,d:52,h:64}), spy=part("person","spy",-100,-120,{m:"violet"}), rs=part("hub","rs",100,-130,{w:86,d:72,h:30,icon:"search",m:S.dns?"teal":"acc"}), s=part("server","site",270,30,{w:62,d:56,h:82,n:3,m:"acc"}), T=DF.map((t,i)=>tile("d"+i,-215+i*145,175,t,DV[S.dns][i]?"sun":"acc",136));
         return {B:[a,r,spy,rs,s,...T],L:[above(a,"나"),under(r,"카페 와이파이"),above(spy,"카페에서 엿보기",{tone:"mute"}),above(rs,S.dns?"고른 리졸버":"통신사 리졸버"),above(s,"사이트")],
           W:[seg([-232,30],[-148,30],{flow:go2(1.2,S.dns?"sun":"bad")}),{p:[[-52,30,2],[100,30,2],[100,-84,2]],tone:"road",flow:go2(1.4,S.dns?"sun":"bad",1)},seg([100,30],[230,30],{flow:go2(1.4,S.dns===2?"sun":"acc")}),seg([-100,0],[-100,-92],{tone:S.dns===2?"mute":"bad"})]}; }},
      {n:"여러 곳",k:"직접 해보기",h:"아무도 둘을 함께 모르게",legend:"중계 한 곳마다 왕복 80ms가 는다고 본 예시예요.",
       b:`<p>한 곳만 거치면 그곳이 나와 목적지를 둘 다 알아요. 세 곳을 거치며 봉투를 <b>세 겹</b>으로 싸면, 어느 곳도 둘을 함께 알지 못해요. 양파 같아서 <b>어니언 라우팅</b>이라고 해요.</p>`,
       c:S=>ctl(range("거쳐 가는 곳","hop",S.hop,1,3,1,S.hop+"곳","1곳","3곳"))+`<p>나와 목적지를 둘 다 아는 곳 <b>${S.hop===1?1:0}곳</b>. 왕복은 ${ms(40)}에서 <b>${ms(lat(S.hop))}</b>로 늘어요.</p>`,
       r:`널리 알려진 예가 Tor예요. 마지막 곳 뒤로는 겹이 다 벗겨지니, 내용은 HTTPS로 따로 지켜야 해요.`,
       hud:S=>[["둘 다 아는 곳",(S.hop===1?1:0)+"곳",1],["왕복",ms(lat(S.hop)),1]],
       scene:S=>{ const h=S.hop, a=me(-290,-40), s=part("server","site",290,-40,{w:62,d:56,h:82,n:3,m:"acc"}), R=HX[h-1].map((x,i)=>part("server","r"+i,x,-40,{w:56,d:50,h:72,n:3,m:i===0&&h>1?"teal":i===h-1&&h>1?"violet":h===1?"bad":"steel"})), f=part("frameO","pkt",0,140,{w:110+h*70,d:38,h:38,fs:13,parts:[...seq(h,i=>[(h-i)+"겹","navy"]),["요청","sun"]]}), X=[-290,...HX[h-1],290];
         return {B:[a,s,...R,f],L:[under(a,"나"),under(s,"목적지"),...R.map((r,i)=>(i%2?under:above)(r,knows(i,h),{tone:h===1?"bad":"sun"})),under(f,`처음에 ${h}겹으로 싸요`)],W:X.slice(1).map((x,i)=>seg([X[i]+(i?32:52),-40],[x-(i===X.length-2?36:32),-40],{flow:go2(1.2,i<h?"sun":"green")}))}; }},
      {n:"지우기",k:"직접 해보기",h:"내가 지울 수 있는 흔적",
       b:`<p>흔적은 여러 곳에 남아요. 내 기기에 남은 것은 지울 수 있지만, 사이트나 통신사 컴퓨터에 남은 것은 내가 지울 수 없어요.</p>`,
       c:S=>{ const l=LEFT[S.clr]; return ctl(picks("내가 한 일","clr",CL,S.clr))+`<p>남은 흔적 <b>${l.filter(Boolean).length}곳</b>: ${TR.filter((_,i)=>l[i]).join(", ")}. ${S.clr===3?"비공개 창은 닫을 때 내 기기 쪽만 지워요.":""}</p>`; },
       r:`남의 쪽 기록은 그곳의 보관 규칙을 따라요. 얼마나 두는지는 개인정보 처리방침에 적혀 있어요.`,
       hud:S=>[["남은 흔적",LEFT[S.clr].filter(Boolean).length+" / 4",1],["지운 곳","내 기기",0]],
       scene:S=>{ const l=LEFT[S.clr], a=me(-260,-70), t0=part("doc","t0",-270,90,{w:40,d:18,h:52,m:l[0]?"white":"off"}), t1=part("pack","t1",-120,80,{w:62,d:44,h:30,m:l[1]?"card":"off",text:"쿠키",fs:13}), sv=part("server","site",250,-110,{w:62,d:56,h:82,n:3,m:"acc"}), t2=part("drawers","t2",90,-110,{w:90,d:50,h:96,r:3,c:2}), t3=part("tower","t3",200,110,{w:78,d:72,h:100,icon:"globe"});
         return {B:[a,t0,t1,sv,t2,t3],L:[above(a,"내 기기"),under(t0,"방문 기록",{tone:l[0]?"sun":"mute"}),under(t1,"쿠키",{tone:l[1]?"sun":"mute"}),under(sv,"사이트"),above(t2,"서버 기록",{tone:"sun"}),under(t3,"통신사와 DNS 기록",{tone:"sun"})],W:[{p:[[-200,-70,2],[30,-70,2],[30,-110,2],[210,-110,2]],tone:"road",flow:go2(1.6)}]}; }},
      {n:"설정 점검",k:"직접 해보기",h:"내 기기에서 할 수 있는 다섯 가지",
       b:`<p>마지막으로 내 휴대폰을 점검해요. 켜 둘 만한 설정 다섯 가지를 눌러 보세요. 하나씩 켤 때마다 흔적이 새는 길이 하나씩 닫혀요.</p>`,
       c:S=>{ const n=sOn(S), k=SET.findIndex((_,i)=>!(S.sm>>i&1)); return ctl(tog("켤 설정","s",SET.map(x=>x[0]),S.sm))+`<p><b>${n} / 5</b> 닫혔어요. ${k<0?"기본 점검을 마쳤어요.":`아직 열린 길: ${SET[k][1]}`}</p>`; },
       r:`설정 이름은 기기마다 조금씩 달라요. 대개 ‘개인정보 보호’나 ‘보안’ 메뉴에 모여 있어요.`,
       hud:S=>[["닫힌 길",sOn(S)+" / 5",1]],
       scene:S=>{ const ph=part("phone","ph",-280,-110,{w:56,d:30,h:110,list:Math.min(4,sOn(S))}), K=SET.map((s,i)=>part("safe","k"+i,-180+i*120,70,{w:56,d:50,h:56,m:S.sm>>i&1?"green":"steel",icon:S.sm>>i&1?"lock":"x"}));
         return {B:[ph,...K],L:[above(ph,"내 휴대폰"),...K.map((k,i)=>(i%2?under:above)(k,["암호화 DNS","위치","광고 ID","자동 연결","업데이트"][i],{tone:S.sm>>i&1?"ok":"mute"}))]}; }}
    ]};
  return L;
})();
