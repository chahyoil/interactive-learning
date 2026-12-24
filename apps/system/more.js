"use strict";
/* ═════════ 1~2장 레슨에 이어 붙이는 단계 ═════════
   more(레슨,{init,acts,goals:[제목,…],steps:[{…, hud:S=>[…]}]}) */

{ // ───── 지연 시간과 처리량
  const KS=[5,10,20,40,80,200], CAP=10, RATE=15, T=1500;
  // 초당 15개가 오고 10개를 할 수 있는 서버. 줄이 K개로 차면 돌려보내요. 2초가 넘으면 이미 떠난 사람이에요.
  const shed=memo(K=>{ const r=rng(3), q=[]; let t=0, good=0, late=0, no=0; while(t<T){ t+=expo(r,1/RATE); while(q.length&&q[0]<=t) q.shift(); if(q.length>=K){ no++; continue; } const e=Math.max(t,q.at(-1)||0)+expo(r,1/CAP); q.push(e); e-t<=2?good++:late++; } return {good:good/T,late:late/T,no:no/T}; });
  const NS=[1,5,10,20,30,50,70,100], slow=n=>1-Math.pow(.99,n), conc=S=>S.lr*S.lt/1000;
  more(OVERLOAD,{init:{k:3,lr:100,lt:200,fan:3},goals:[["넘치면 바로 거절하기",0],["안에 머무는 요청 세기",1]],steps:[
    {n:"거절하기",k:"직접 해보기",h:"못 할 일은 바로 거절해요",legend:SIM,
     b:`<p>초당 15개가 오는데 10개만 할 수 있어요. 사람들은 <b>2초</b>가 지나면 떠나요. 줄을 얼마나 길게 둘까요?</p>`,
     c:S=>{ const a=shed(KS[S.k]); return ctl(range("줄에 설 수 있는 수","k",S.k,0,5,1,KS[S.k]+"개","짧게","길게"))+`<p>${a.good>7?`2초 안에 답한 요청이 초당 <b>${a.good.toFixed(1)}개</b>예요. 나머지는 바로 “지금은 바빠요”라고 답했어요.`:a.good>1?`줄이 길어져서 늦은 답이 섞여요. 제때 답한 건 초당 <b>${a.good.toFixed(1)}개</b>뿐이에요.`:`쉬지 않고 일했는데 거의 다 <b>이미 떠난 사람</b>에게 한 답이에요.`}</p>`; },
     r:`서버가 바쁜데 쓸모 있는 일은 0에 가까운 상태가 가장 무서워요. 줄에는 꼭 끝을 정해 둬요.`,
     hud:S=>{ const a=shed(KS[S.k]); return [["제때 답함",`초당 ${a.good.toFixed(1)}개`,1],["거절",`초당 ${a.no.toFixed(1)}개`,0]]; },
     scene:S=>{ const a=shed(KS[S.k]), s=part("server","srv",-280,0,{m:"acc",st:a.good>7?"ok":a.good>1?"busy":"bad"}), B=[["제때",a.good,"green"],["늦음",a.late,"bad"],["거절",a.no,"steel"]].map(([t,v,m],i)=>({...part("bar","g"+i,-60+i*155,0,{h:Math.max(4,v*16),m,grow:1,delay:i*60}),t,v})); return {B:[s,...B],L:[above(s,"초당 10개 처리",{tone:"mute"}),...B.map((b,i)=>above(b,`${b.t} ${b.v.toFixed(1)}개`,{tone:["ok","bad","mute"][i]}))],V:[[250,0,150]]}; }},
    {n:"머무는 수",k:"직접 해보기",h:"지금 안에 몇 개나 있을까요?",legend:"그림의 한 사람은 요청 5개예요.",
     b:`<p>1분에 2명이 들어와 30분씩 머무는 식당에는 늘 60명쯤 있어요. <b>들어오는 속도 × 머무는 시간</b>이에요. 서버도 똑같아요.</p>`,
     c:S=>ctl(range("들어오는 요청","lr",S.lr,20,400,20,`초당 ${S.lr}개`,"적게","많이")+range("하나가 머무는 시간","lt",S.lt,100,2000,100,ms(S.lt),"0.1초","2초"))+`<p>${S.lr} × ${S.lt/1000}초 = 동시에 <b>${num(conc(S))}개</b>. ${conc(S)>200?"자리 200개를 넘어서 밖에 줄이 생겨요.":"자리 200개 안에 들어와요."}</p>`,
     r:`리틀의 법칙이라고 해요. 뒤쪽 데이터베이스가 두 배 느려지면 똑같은 손님에도 자리가 두 배 필요해요.`,
     hud:S=>[["동시에 머무는 요청",num(conc(S))+"개",1],["서버의 자리","200개",0]],
     scene:S=>{ const n=Math.min(40,Math.ceil(conc(S)/5)), c=part("crowd","room",-60,0,{w:320,d:210,n:40,gray:n,h:46}), d=part("db","db",240,0,{st:S.lt>800?"busy":"ok"}), over=conc(S)>200; return {B:[c,d],L:[above(c,over?`${num(conc(S)-200)}개는 밖에서 기다려요`:`자리 ${num(conc(S))} / 200개`,{tone:over?"bad":"sun",dy:-122}),under(d,"데이터베이스")],W:[{...link(c,d),flow:go2(S.lt>800?3:1.4)}]}; }},
    {n:"겹치는 1%",k:"직접 해보기",h:"부탁이 많으면 느린 1%를 꼭 만나요",legend:"요청마다 따로 1%씩 느리다고 보고 계산했어요.",
     b:`<p>요청 하나가 느릴 확률은 <b>1%</b>예요. 그런데 화면 하나를 그리려고 요청을 여러 개 보내면요?</p>`,
     c:S=>{ const n=NS[S.fan]; return ctl(range("화면 하나에 필요한 요청","fan",S.fan,0,7,1,n+"개","1개","100개"))+`<p>하나라도 느릴 확률은 1 − 0.99<sup>${n}</sup> = <b>${pct(slow(n))}</b>예요. ${n===1?"아직은 100명 중 1명이에요.":n<30?"드문 일이 점점 흔해져요.":n<50?"넷 중 하나쯤은 느린 화면을 봐요.":n<70?"다섯 중 둘쯤은 느린 화면을 봐요.":n<100?"둘 중 하나쯤은 느린 화면을 봐요.":"셋 중 둘 가까이가 느린 화면을 봐요."}</p>`; },
     r:`그래서 큰 서비스일수록 평균보다 느린 1%를 줄이는 데 힘을 써요. 늦는 답은 빼고 화면부터 그리기도 해요.`,
     hud:S=>[["요청",NS[S.fan]+"개",0],["느린 화면을 볼 확률",pct(slow(NS[S.fan])),1]],
     scene:S=>{ const B=chart(NS.map(slow),{sp:66,w:48,d:64,unit:250,id:"f",tone:i=>i===S.fan?"sun":slow(NS[i])>.3?"bad":"acc"}); return {B,L:[above(B[S.fan],`${NS[S.fan]}개 → ${pct(slow(NS[S.fan]))}`,{tone:"sun"})]}; }}
  ]});
}

{ // ───── 어림셈
  const IT=[1e5,1e6,1e7,1e8,1e9], SZ=[[1e3,"글 1KB"],[2e4,"작은 사진 20KB"],[3e5,"사진 300KB"]], mem=S=>IT[S.it]*.2*SZ[S.sz][0], box=S=>Math.max(1,Math.ceil(mem(S)/64e9));
  // 서비스마다: 하루에 한 사람이 보내는 요청, 한 번에 내려받는 크기, 하루에 올라오는 개수와 크기 (사용자 100만 명)
  const SVC=[["글 게시판",30,5e3,1e5,1e3],["사진 앱",50,3e5,1e5,3e5],["동영상",10,5e7,1e3,5e8],["채팅",80,500,4e7,200]], WH=["요청","저장","통신"];
  const need=k=>{ const [,per,down,up,sz]=SVC[k], pk=1e6*per/86400*3; return [pk/1000, up*sz*365*3/1e13, pk*down*8/1e10]; };
  const top=k=>{ const a=need(k); return a.indexOf(Math.max(...a)); }, amt=v=>v<.1?"0.1대도 안 돼요":v<1?v.toFixed(1)+"대":v<10?v.toFixed(1)+"대":num(v)+"대";
  more(ESTIMATE,{init:{it:2,sz:0,svc:0},goals:[["캐시 메모리 정하기",0],["무엇이 먼저 막힐지 찾기",1]],steps:[
    {n:"캐시 크기",k:"직접 해보기",h:"메모리는 얼마나 필요할까요?",
     b:`<p>하루에 본 것 가운데 <b>인기 있는 20%</b>만 메모리에 담아 볼게요. 몇 개에 몰리는 서비스라면 이 정도로도 많이 맞혀요.</p>`,
     c:S=>ctl(range("하루에 보는 글과 사진의 가짓수","it",S.it,0,4,1,big(IT[S.it])+"개","10만","10억")+picks("하나의 크기","sz",SZ.map(s=>s[1]),S.sz))+`<p>${big(IT[S.it]*.2)}개 × ${SZ[S.sz][1].split(" ").at(-1)} = <b>${bytes(mem(S))}</b>. ${box(S)===1?"메모리 64GB 서버 한 대에 들어가요.":box(S)<=20?`64GB 서버 ${box(S)}대에 나눠 담아요.`:"너무 커요. 거점(CDN)과 파일 저장소에 맡겨요."}</p>`,
     r:`20%는 출발점이에요. 켜 보고 적중률을 재면서 늘리거나 줄여요.`,
     hud:S=>[["필요한 메모리",bytes(mem(S)),1],["64GB 서버",num(box(S))+"대",0]],
     scene:S=>{ const n=Math.min(12,box(S)), B=seq(n,i=>part("chip","c"+i,(n<4?0:-150)+(i%4)*110-(n<4?(n-1)*55:0),(n<4?0:-110)+Math.floor(i/4)*110,{w:84,d:84,m:box(S)>20?"bad":"sun",delay:i*30})); return {B,L:[{id:"t",x:n<4?0:20,y:n<4?0:-120,z:50,dy:n<4?-56:-40,text:box(S)>12?`모두 ${num(box(S))}대 (12대만 그렸어요)`:bytes(mem(S)),tone:box(S)>20?"bad":"sun"}],V:[[-200,-150,0],[240,150,0]]}; }},
    {n:"막히는 곳",k:"직접 해보기",h:"서비스마다 먼저 막히는 곳이 달라요",legend:"막대는 필요한 서버 수예요. 높이는 한 칸에 10배씩 커지는 눈금이에요.",
     b:`<p>하루 100만 명이 쓰는 서비스예요. 서버 한 대가 초당 <b>1,000번</b>, 저장 <b>10TB</b>, 통신 <b>10Gbps</b>를 맡는다고 해요.</p>`,
     c:S=>ctl(picks("어떤 서비스인가요?","svc",SVC.map(s=>s[0]),S.svc))+`<p>먼저 걱정할 것은 <b>${WH[top(S.svc)]}</b>이에요. ${["글은 작아서 저장과 통신은 넉넉해요.","사진이 해마다 쌓여서 저장이 앞서요.","올린 원본이 아주 커요. 보내는 양도 만만치 않아요.","말은 작지만 아주 자주 오가요."][S.svc]}</p>`,
     r:`설계 이야기를 시작할 때 이 셈부터 하면, 어디에 힘을 쓸지 바로 보여요.`,
     hud:S=>need(S.svc).map((v,i)=>[WH[i],amt(v),i===top(S.svc)?1:0]),
     scene:S=>{ const a=need(S.svc), t=top(S.svc), P3=[["server",{h:70,w:66,d:58,n:3}],["db",{w:78,d:78,h:62}],["edge",{w:88,d:72,h:80}]], B=[], L=[]; a.forEach((v,i)=>{ const x=-190+i*190, p=part(P3[i][0],"p"+i,x,80,{m:["acc","violet","sun"][i],...P3[i][1]}), b=part("bar","b"+i,x,-70,{h:Math.max(4,(Math.log10(v)+3)*30),m:i===t?"bad":"steel",grow:1}); B.push(b,p); L.push(above(b,`${WH[i]} ${amt(v).replace("도 안 돼요"," 미만")}`,{tone:i===t?"bad":"mute"})); }); return {B,L,V:[[0,-70,185]]}; }}
  ]});
}

{ // ───── 키우기와 늘리기
  const WEB=200, NEED=1000, DBC=[500,2000], thr=S=>Math.min(NEED,S.web*WEB,DBC[S.dbk]);
  // 표 예매: 30분에 갑자기 몰려요. 새 서버는 5분 뒤에 켜져요.
  const ld=t=>200+(t>=30?1800*Math.exp(-(t-30)/12):0), open=memo(k=>{ let n=k===2?34:4, wait=[], drop=0, hrs=0; const out=[]; for(let t=0;t<60;t++){ wait=wait.filter(w=>w>t||(n++,0)); let want=k===2?34:Math.max(4,Math.ceil(ld(t)/60)); if(k===1&&t>=20) want=Math.max(want,t<40?34:0); const add=want-n-wait.length; for(let i=0;i<add;i++) wait.push(t+5); if(k<2&&want<n&&t>40) n--; drop+=Math.max(0,ld(t)-n*100)*60; hrs+=n/60; out.push({n,bad:ld(t)>n*100}); } return {out,drop,hrs}; });
  const DIR=[["똑같이 늘리기","같은 서버를 여러 대 둬요. 가장 쉽지만 데이터는 여전히 한곳에 있어요."],["일별로 나누기","검색, 주문, 알림을 다른 서버로 떼어 내요. 바쁜 일만 따로 늘릴 수 있어요."],["데이터로 나누기","회원 번호로 데이터를 쪼개요. 가장 멀리 가지만 가장 어려워요."]];
  more(SCALE,{init:{web:2,dbk:0,pre:0,dir:0},goals:[["막힌 곳부터 늘리기",0],["때를 아는 일은 미리",1],["늘리는 세 방향",2]],steps:[
    {n:"막힌 곳",k:"직접 해보기",h:"엉뚱한 곳을 늘리면 그대로예요",legend:EX,
     b:`<p>초당 1,000개가 와요. 웹 서버 한 대는 200개를 하고, 요청마다 데이터베이스를 들러요. <b>가장 좁은 곳</b>이 전체를 정해요.</p>`,
     c:S=>ctl(range("웹 서버","web",S.web,1,8,1,S.web+"대","1대","8대")+picks("데이터베이스","dbk",["그대로 (초당 500)","캐시 붙이기 (초당 2,000)"],S.dbk))+`<p>${thr(S)===NEED?"1,000개를 모두 처리해요. <b>성공!</b>":S.web*WEB<DBC[S.dbk]?`웹 서버가 막혔어요. 지금은 초당 <b>${num(thr(S))}개</b>예요.`:S.web*WEB===DBC[S.dbk]?`초당 ${num(thr(S))}개예요.`:`데이터베이스가 막혔어요. 웹 서버를 더 늘려도 <b>${num(thr(S))}개</b> 그대로예요.`}</p>`,
     r:`그래서 늘리기 전에 재 봐요. 막힌 곳을 풀면 다음으로 좁은 곳이 새로 막혀요.`,
     hud:S=>[["들어오는 요청","초당 1,000개",0],["처리한 요청",`초당 ${num(thr(S))}개`,1]],
     scene:S=>{ const wb=S.web*WEB<Math.min(NEED,DBC[S.dbk]), dbb=!wb&&DBC[S.dbk]<NEED, c=part("crowd","cr",-310,0,{n:12,w:130,d:120}), v=seq(S.web,i=>part("server","sv"+i,-90+Math.floor(i/4)*84,((i%4)-(Math.min(S.web,4)-1)/2)*84,{w:58,d:52,h:62,n:3,m:"acc",st:wb?"busy":"ok",delay:i*30})), d=part("db","db",240,0,{w:110,d:110,h:100,st:dbb?"bad":"ok"}), ca=S.dbk?[part("chip","ca",240,-150,{w:80,d:80})]:[]; return {B:[c,...v,...ca,d],L:[under(c,"초당 1,000개"),{id:"wl",x:-90,y:-((Math.min(S.web,4)-1)/2)*84,z:62,dy:-46,text:`웹 서버 ${num(S.web*WEB)}개`,tone:wb?"bad":"mute"},under(d,`${S.dbk?"캐시 덕분에":"데이터베이스"} ${num(DBC[S.dbk])}개`,{tone:dbb?"bad":"mute"}),...(S.dbk?[above(ca[0],"캐시",{tone:"sun",dy:-34})]:[])],W:[{p:[[-236,0,2],[-128,0,2]],tone:"road",flow:go2(1.2)},{p:[[S.web>4?35:-49,0,2],[176,0,2]],tone:"road",flow:go2(1.2,dbb?"bad":"sun")}],V:[[-90,-190,0],[-90,190,0]]}; }},
    {n:"미리 켜기",k:"직접 해보기",h:"표 예매는 30분에 시작해요",legend:"막대 하나는 2분이에요. 빨간 막대는 요청이 넘친 때예요.",
     b:`<p>예매가 열리는 순간 요청이 <b>10배</b>로 뛰어요. 새 서버는 켜는 데 5분이 걸려요.</p>`,
     c:S=>{ const a=open(S.pre); return ctl(picks("어떻게 준비할까요?","pre",["저절로 늘리기만","10분 전에 켜 두기","늘 많이 켜 두기"],S.pre))+`<p>${[`바쁜 걸 보고 켜면 이미 늦어요. 켜지는 동안 요청 <b>${big(a.drop)}개</b>가 넘쳤어요.`,`넘친 요청이 없어요. 한 시간에 서버를 <b>${a.hrs.toFixed(0)}시간</b>어치만 썼어요.`,`넘치지는 않지만 <b>${a.hrs.toFixed(0)}시간</b>어치를 써요. 거의 내내 놀아요.`][S.pre]}</p>`; },
     r:`그래도 모자랄 만큼 몰리면 줄을 세워요. 대기실 화면이 바로 그거예요.`,
     hud:S=>{ const a=open(S.pre); return [["넘친 요청",a.drop?big(a.drop)+"개":"없음",a.drop?1:0],["서버 시간",a.hrs.toFixed(0)+"시간",1]]; },
     scene:S=>{ const a=open(S.pre), v=seq(30,i=>Math.max(a.out[i*2].n,a.out[i*2+1].n)), bad=i=>a.out[i*2].bad||a.out[i*2+1].bad, B=chart(v,{sp:21,w:17,d:60,unit:4.6,id:"o",lag:8,tone:i=>bad(i)?"bad":i>=15?"sun":"acc"}); return {B,L:[{id:"go",x:B[15].x,y:60,z:0,dy:26,text:"여기서 예매 시작",tone:S.pre?"sun":"bad"},above(B[2],`${v[2]}대`,{tone:"mute"})],V:[[0,0,170]]}; }},
    {n:"세 방향",k:"직접 해보기",h:"늘리는 방향은 셋이에요",legend:"가장 단순하게 그린 그림이에요.",
     b:`<p>서버를 늘리는 길은 크게 세 갈래예요. 앞으로 배울 장들이 이 세 방향을 하나씩 다뤄요.</p>`,
     c:S=>ctl(picks("어느 쪽으로 늘릴까요?","dir",DIR.map(d=>d[0]),S.dir))+`<p>${DIR[S.dir][1]}</p><p>${["이 장에서 이어서 배워요.","7장 ‘나누고 내보내기’에서 배워요.","4장 ‘데이터 나누기’에서 배워요."][S.dir]}</p>`,
     r:`셋을 함께 쓰는 서비스가 많아요. 쉬운 것부터, 꼭 필요한 만큼만 해요.`,
     hud:S=>[["방향",DIR[S.dir][0],1],["어려운 정도",["쉬움","보통","어려움"][S.dir],0]],
     scene:S=>{ const nm=[["서버 1","서버 2","서버 3"],["검색","주문","알림"],["회원 1~3","회원 4~6","회원 7~9"]][S.dir], B=seq(3,i=>S.dir===2?part("db","d"+i,-190+i*190,0,{w:110,d:110,h:100,m:["violet","acc","green"][i]}):part("server","s"+i,-190+i*190,0,{w:92,d:80,h:120,m:S.dir?["acc","green","violet"][i]:"acc",icon:S.dir?["search","check","bell"][i]:undefined})); return {B,L:B.map((b,i)=>under(b,nm[i],{tone:"sun"}))}; }}
  ]});
}

{ // ───── 기억은 서버 밖에
  const N=["A","B","C"], me=(o={})=>part("laptop","me",-330,0,{w:96,d:72,h:74,...o}), lb=()=>part("hub","lb",-160,0,{w:86,d:80,h:30}), sv=(i,o={})=>part("server","s"+i,30,(i-1)*150,{h:84,m:"acc",...o});
  const DUR=(()=>{ const r=rng(12); return seq(40,()=>expo(r,4)).sort((a,b)=>a-b); })(), cut=t=>DUR.filter(d=>d>t).length;
  const hand=n=>40*n, mold=60+3, hm=m=>m<60?m+"분":(m%60?`${Math.floor(m/60)}시간 ${m%60}분`:m/60+"시간");
  more(STATELESS,{init:{wt:0,wh:0,cnt:6},goals:[["하던 일 끝내고 끄기",0],["올린 파일도 밖에",1],["틀로 찍어 내기",2]],steps:[
    {n:"곱게 끄기",k:"직접 해보기",h:"하던 일은 끝내고 꺼요",legend:SIM,
     b:`<p>서버를 빼려는데 아직 <b>40개</b>를 처리하는 중이에요. 새 요청은 막고, 하던 일은 조금 기다려 줘요.</p>`,
     c:S=>ctl(range("기다려 주는 시간","wt",S.wt,0,30,1,S.wt+"초","바로 끄기","30초"))+`<p>${!S.wt?"바로 끄면 하던 <b>40개</b>가 모두 끊겨요. 화면에는 오류가 떠요.":cut(S.wt)?`아직 <b>${cut(S.wt)}개</b>가 끊겨요. 가장 오래 걸리는 일은 ${DUR.at(-1).toFixed(0)}초예요.`:"모두 끝내고 꺼졌어요. 아무도 몰라요."}</p>`,
     r:`연결 비우기(드레이닝)라고 해요. 끝없이 기다릴 수는 없으니 시간을 정해 두고, 끊겨도 다시 할 수 있게 만들어요.`,
     hud:S=>[["무사히 끝난 일",40-cut(S.wt)+"개",0],["끊긴 일",cut(S.wt)+"개",1]],
     scene:S=>{ const s=part("server","s0",-230,0,{h:110,m:"acc",st:cut(S.wt)?"busy":"off"}), ok=40-cut(S.wt), B=seq(40,i=>part("pack","w"+i,-90+(i%10)*40,-66+Math.floor(i/10)*44,{w:30,d:28,h:22,m:i<ok?"green":"bad"})); return {B:[s,...B],L:[above(s,"새 요청은 그만",{tone:"sun"}),under(s,"서버 A"),{id:"t",x:270,y:90,z:0,dy:36,text:cut(S.wt)?`${cut(S.wt)}개 끊김`:"모두 끝남",tone:cut(S.wt)?"bad":"ok"}]}; }},
    {n:"올린 사진",k:"직접 해보기",h:"내 사진이 보였다 안 보였다 해요",legend:EX,
     b:`<p>올린 사진을 <b>서버 A의 디스크</b>에 저장했어요. 새로 고칠 때마다 다른 서버로 가면 어떻게 될까요?</p>`,
     c:S=>ctl(picks("어디에 저장할까요?","wh",["서버 A의 디스크","함께 쓰는 저장소"],S.wh)+GAP+act("ask","새로 고침"))+`<p>${S.wh?`어느 서버로 가도 <b>같은 사진</b>이 보여요. 서버 A를 없애도 괜찮아요.`:S.i%3?`서버 ${N[S.i%3]}에는 사진이 없어요. <b>그림이 깨져 보여요.</b>`:"서버 A로 와서 사진이 보여요. 몇 번 더 눌러 보세요."}</p>`,
     r:`로그인 기억, 올린 파일, 기록까지 밖에 두면 서버는 언제든 버리고 새로 켤 수 있어요.`,
     hud:S=>[["찾아간 서버",N[S.i%3],0],["사진",S.wh||!(S.i%3)?"보여요":"깨졌어요",1]],
     scene:S=>{ const k=S.i%3, ok=S.wh||!k, a=me({ui:ok?"web":"err"}), b=lb(), v=N.map((_,i)=>sv(i)), st=S.wh?[part("tower","st",250,0,{icon:"photo"})]:[], ph=S.wh?[]:[part("doc","ph",30,-150,{z:84,w:36,d:16,h:36,m:"sun"})]; return {B:[a,b,...v,...st,...ph],L:[under(a,"나"),...N.map((t,i)=>({id:"nm"+i,x:30,y:(i-1)*150,z:i||S.wh?84:120,dy:-24,text:!i&&!S.wh?"서버 A에만 사진":"서버 "+t,tone:!i&&!S.wh?"sun":"mute"})),...(S.wh?[under(st[0],"사진 저장소",{tone:"sun"})]:[])],W:[link(a,b),...v.map((x,i)=>({...link(b,x,{at:-80}),flow:i===k?go2(1,ok?"sun":"bad"):null})),...(S.wh?v.map((x,i)=>({...link(x,st[0],{at:130}),flow:i===k?go2(1,"green"):null})):[])]}; }},
    {n:"틀로 찍기",k:"직접 해보기",h:"손으로 꾸미지 말고 찍어 내요",legend:EX,
     b:`<p>서버 한 대를 손으로 꾸미면 40분이 걸려요. <b>틀</b>(이미지)을 한 번 만들어 두면 몇 대든 똑같이 찍어 낼 수 있어요.</p>`,
     c:S=>ctl(range("필요한 서버","cnt",S.cnt,1,20,1,S.cnt+"대","1대","20대"))+`<p>손으로 ${hm(hand(S.cnt))}, 틀로 <b>${hm(mold)}</b>. ${S.cnt===1?"한 대뿐이라면 손이 더 빨라요. 그래도 다음에 또 쓸 수 있어요.":"틀을 만드는 데 1시간, 한꺼번에 켜는 데 3분이에요."}</p>`,
     r:`손으로 만든 서버는 조금씩 달라져서 “저 서버만 이상해요”가 생겨요. 고칠 때도 서버가 아니라 틀을 고치고 다시 찍어요.`,
     hud:S=>[["손으로",hm(hand(S.cnt)),0],["틀로",hm(mold),1]],
     scene:S=>{ const cols=Math.min(5,S.cnt), m=part("safe","mold",-290,0,{w:84,d:74,h:84,icon:"gear",m:"sun"}), B=seq(S.cnt,i=>part("server","s"+i,-120+(i%5)*88,-132+Math.floor(i/5)*88+(S.cnt<=5?132:S.cnt<=10?88:S.cnt<=15?44:0),{w:58,d:52,h:56,n:3,m:"acc",delay:i*20})); return {B:[m,...B],L:[under(m,"틀",{tone:"sun"}),{id:"t",x:-120+(cols-1)*44,y:S.cnt<=5?0:S.cnt<=10?-44:S.cnt<=15?-88:-132,z:56,dy:-56,text:`똑같은 서버 ${S.cnt}대`,tone:"mute"}],V:[[260,150,0],[-120,160,0]]}; }}
  ]});
}

{ // ───── 로드 밸런서
  const lb=(x=-150)=>part("hub","lb",x,0), RQ=[["/photo/cat.jpg","사진 서버",0],["/api/order","주문 서버",1],["/search?q=라면","검색 서버",2]];
  // 직선거리(km, 어림): 서울, 독일, 미국 동부의 서버까지
  const CT=["서울","런던","뉴욕"], RG=["서울","독일","미국 동부"], KM=[[10,8570,11200],[8860,640,5900],[11050,6200,330]];
  const best=S=>{ const o=[0,1,2].sort((a,b)=>KM[S.ct][a]-KM[S.ct][b]); return o[S.rd]; }, rt=S=>Math.max(1,2*KM[S.ct][best(S)]/200);
  more(BALANCE,{init:{l7:0,rq:0,ct:0,rd:0},goals:[["봉투만 볼까, 편지까지 볼까",0],["가까운 지역으로 보내기",1]],steps:[
    {n:"어디까지 보나",k:"직접 해보기",h:"봉투만 볼까요, 편지까지 볼까요?",legend:EX,
     b:`<p>주소만 보는 안내원(<b>L4</b>)과, 내용을 열어 보고 고르는 안내원(<b>L7</b>)이 있어요.</p>`,
     c:S=>ctl(picks("안내원","l7",["봉투만 보기","편지까지 보기"],S.l7)+picks("보낸 요청","rq",RQ.map(r=>r[0]),S.rq))+`<p>${S.l7?`‘${RQ[S.rq][0].split("?")[0]}’를 읽고 <b>${RQ[S.rq][1]}</b>로 보냈어요.`:"무슨 부탁인지 몰라서, 뒤에는 <b>무엇이든 하는</b> 서버를 둬요. 대신 빨라요."}</p>`,
     r:`편지까지 보려면 암호를 풀어야 해서 일이 늘어요. 웹 서비스는 편리한 L7을 많이 써요.`,
     hud:S=>[["안내원",S.l7?"L7":"L4",0],["간 곳",S.l7?RQ[S.rq][1]:"아무 서버",1]],
     scene:S=>{ const b=lb(-130), m=part(S.l7?"doc":"mail","msg",-300,0,{z:4,m:S.l7?"white":"sun",...(S.l7?{w:52,d:20,h:62}:{w:56,d:24,h:40})}), k=S.l7?S.rq:[1,2,0][S.rq], v=[0,1,2].map(i=>part("server","s"+i,120,(i-1)*165,{h:88,m:S.l7?["sun","acc","violet"][i]:"navy",icon:S.l7?["photo","check","search"][i]:undefined})); return {B:[m,b,...v],L:[above(m,S.l7?RQ[S.rq][0].split("?")[0]:"주소만 보여요",{tone:"sun"}),above(b,"로드 밸런서"),...v.map((x,i)=>above(x,S.l7?RQ[i][1]:"서버 "+"ABC"[i],{tone:i===k?"":"mute"}))],W:[link(m,b),...v.map((x,i)=>({...link(b,x,{at:10}),flow:i===k?go2(1.1):null}))]}; }},
    {n:"지역 고르기",k:"직접 해보기",h:"안내원 앞에 또 안내가 있어요",legend:"직선거리로 어림한 가장 짧은 왕복 시간이에요.",
     b:`<p>서버가 여러 나라에 있으면, DNS가 <b>가까운 지역</b>의 주소를 알려 줘요. 그곳이 멈추면 다음으로 가까운 곳을 알려 줘요.</p>`,
     c:S=>ctl(picks("접속하는 사람","ct",CT,S.ct)+picks("가까운 지역","rd",["멀쩡해요","멈췄어요"],S.rd))+`<p><b>${RG[best(S)]}</b> 지역으로 가요. 왕복 ${rt(S)<=1?"1ms 안팎":`적어도 ${ms(rt(S))}`}예요.${S.rd?" 느려졌지만 멈추지는 않았어요.":""}</p>`,
     r:`알려 준 주소를 컴퓨터가 잠깐 기억해 두기 때문에, 지역을 바꿔도 모두 옮겨 오기까지 몇 분이 걸릴 수 있어요.`,
     hud:S=>[["간 지역",RG[best(S)],1],["왕복",rt(S)<=1?"약 1ms":ms(rt(S))+" 이상",1]],
     scene:S=>{ const p=part("laptop","me",-300,0,{w:96,d:72,h:74}), near=[0,1,2].sort((a,b)=>KM[S.ct][a]-KM[S.ct][b])[0], g=best(S), v=RG.map((_,i)=>part("tower","r"+i,110,(i-1)*170,{w:84,d:76,h:104,st:S.rd&&i===near?"off":"ok"})); return {B:[p,...v],L:[under(p,CT[S.ct]+"의 사용자"),...v.map((b,i)=>above(b,RG[i]+(S.rd&&i===near?" (멈춤)":""),{tone:S.rd&&i===near?"bad":i===g?"ok":"mute"}))],W:v.map((b,i)=>S.rd&&i===near?{...link(p,b,{at:-100}),tone:"cut"}:{...link(p,b,{at:-100}),flow:i===g?go2(.8+rt(S)/50):null})}; }}
  ]});
}

{ // ───── 캐시
  const FL=[0,1,10,60], LK=1000, wr=k=>k?1/FL[k]:LK, LAY=[["브라우저","laptop"],["거점","edge"],["서버 메모리","server"],["공용 캐시","chip"]], left=S=>10000*Math.pow(1-S.lh/100,S.ln);
  more(CACHING,{init:{fl:1,ln:2,lh:60},goals:[["모아서 한 번에 쓰기",0],["캐시 여러 겹 두기",1]],steps:[
    {n:"모아 쓰기",k:"직접 해보기",h:"좋아요 1,000개를 한 번에 적어요",legend:EX,
     b:`<p>인기 글에 좋아요가 초당 <b>1,000개</b> 눌려요. 캐시에서 세고, 창고에는 모아서 적을 수 있어요.</p>`,
     c:S=>ctl(picks("창고에 적는 때","fl",["누를 때마다","1초마다","10초마다","1분마다"],S.fl))+`<p>${S.fl?`창고에 적는 일이 초당 1,000번에서 <b>${S.fl===1?"1번으로":`${FL[S.fl]}초에 1번으로`}</b> 줄어요. 대신 캐시가 꺼지면 좋아요를 많으면 <b>${num(LK*FL[S.fl])}개</b> 잃어요.`:"누를 때마다 둘 다 적어요. 잃을 일은 거의 없지만 창고가 초당 <b>1,000번</b> 일해요."}</p>`,
     r:`누를 때마다 둘 다 적으면 write-through, 모아서 적으면 write-back이라고 해요. 좋아요는 괜찮지만 돈은 모아 적지 않아요.`,
     hud:S=>[["창고에 쓰기",S.fl<2?`초당 ${num(wr(S.fl))}번`:`${FL[S.fl]}초에 1번`,1],["잃을 수 있는 수",S.fl?num(LK*FL[S.fl])+"개":"거의 없음",0]],
     scene:S=>{ const u=part("crowd","user",-310,0,{w:130,d:110,n:9}), c=part("chip","cache",-60,0,{icon:"heart",c:"#fff",m:"bad",w:104,d:104}), d=part("db","db",200,0,{st:S.fl?"ok":"busy"}); return {B:[u,c,d],L:[under(u,"초당 1,000번"),above(c,S.fl?`모은 좋아요 ${num(LK*FL[S.fl])}`:"좋아요 +1",{tone:"sun"}),above(d,S.fl?"한 번에 적기":"매번 적기",{tone:S.fl?"ok":"bad"}),under(d,"창고")],W:[{...link(u,c),flow:go2(1,"sun",4)},{...link(c,d),flow:S.fl?go2(1.5+S.fl*1.5,"green",1):go2(1,"bad",4)}]}; }},
    {n:"겹겹이",k:"직접 해보기",h:"창고까지 가는 길에 캐시가 여러 겹",legend:"겹마다 똑같은 비율로 맞힌다고 보고 계산했어요.",
     b:`<p>캐시는 한 곳에만 있지 않아요. 내 브라우저부터 서버까지, 길목마다 둘 수 있어요. 요청 <b>10,000개</b>가 출발해요.</p>`,
     c:S=>ctl(range("켜 둔 캐시","ln",S.ln,0,4,1,S.ln+"겹","없음","네 겹")+range("겹마다 맞히는 비율","lh",S.lh,20,90,10,S.lh+"%","20%","90%"))+`<p>${S.ln?`창고까지 간 요청은 <b>${left(S)<1?"1개뿐":big(left(S))+"개"}</b>예요. ${S.ln>1?"그저 그런 캐시도 겹치면 강해져요.":"한 겹 더 켜 보세요."}`:"모두 창고로 달려가요."}</p>`,
     r:`겹이 많을수록 값을 고칠 때 지울 곳도 많아져요. 가장 바깥쪽 브라우저의 캐시는 우리가 지울 수도 없어요.`,
     hud:S=>[["출발","10,000개",0],["창고 도착",(left(S)<1?"1":big(left(S)))+"개",1]],
     scene:S=>{ const X=[-215,-75,65,195], v=LAY.map(([t,a],i)=>part(a,"l"+i,X[i],0,{...(a==="laptop"?{w:80,d:60,h:64,ui:i<S.ln?"web":"blank"}:a==="edge"?{w:86,d:70,h:84}:a==="server"?{w:62,d:56,h:78}:{w:80,d:80}),...(i<S.ln?(a==="laptop"?{}:{m:"sun"}):{m:"off",st:"off"})})), u=part("person","u",-330,0,{w:40,d:40,h:60}), d=part("db","db",330,0,{st:left(S)>3000?"bad":left(S)>800?"busy":"ok"}), all=[u,...v,d]; return {B:all,L:[...v.map((b,i)=>(i%2?under:above)(b,LAY[i][0],{tone:i<S.ln?"sun":"mute"})),above(d,(left(S)<1?"1":big(left(S)))+"개",{tone:left(S)>3000?"bad":"ok"}),under(d,"창고")],W:all.slice(1).map((b,i)=>({...link(all[i],b),flow:go2(.9,"sun",Math.max(1,i>S.ln?1:4-i))}))}; }}
  ]});
}

{ // ───── 가까운 곳에서 주기
  const SEC="가게 비밀", sig=t=>hash("movie.mp4|"+t+SEC).toString(16).padStart(8,"0"), CS=[["제시간에 열기","21:00","20:30"],["기한 지나서 열기","21:00","21:10"],["주소의 기한 고치기","23:00","21:10"]], good=S=>S.cs===0;
  const DEV=[["휴대폰",400],["노트북",1200],["큰 화면",2400]], ORGPX=4000, ORGB=3e6, sz=S=>S.fit?ORGB*(DEV[S.dev][1]/ORGPX)**2:ORGB, sec=v=>v*8/2e7*1000;
  more(CDN,{init:{far:200,cs:0,dev:0,fit:0},goals:[["매번 다른 답도 빠르게",0],["돈 낸 사람만 보게",1],["화면에 맞는 크기로",2]],steps:[
    {n:"연결만 가까이",k:"직접 해보기",h:"복사할 수 없는 답도 빨라져요",legend:"거점까지 왕복 10ms, 서버가 일하는 시간은 빼고 계산했어요.",
     b:`<p>장바구니처럼 사람마다 다른 답은 복사해 둘 수 없어요. 그래도 <b>인사와 자물쇠</b>는 가까운 거점에서 끝낼 수 있어요.</p>`,
     c:S=>ctl(range("서버까지 왕복","far",S.far,20,250,10,S.far+"ms","가까움","지구 반대편"))+`<p>바로 가면 세 번 왕복해서 <b>${3*S.far}ms</b>. 거점을 거치면 가까운 왕복 세 번에 먼 왕복 한 번, <b>${30+S.far}ms</b>예요.</p>`,
     r:`거점과 원래 서버 사이에는 연결을 미리 맺어 두고 계속 다시 써요. 그래서 먼 길은 한 번만 다녀오면 돼요.`,
     hud:S=>[["바로 가기",3*S.far+"ms",0],["거점 거치기",30+S.far+"ms",1]],
     scene:S=>{ const a=part("laptop","me",-310,0,{w:96,d:72,h:74}), e=part("edge","ed",-120,0,{w:100,d:80,h:100,m:"sun"}), s=part("server","srv",230,0,{m:"acc"}); return {B:[a,e,s],L:[under(a,"나"),above(e,"인사는 여기서",{tone:"sun"}),under(e,"거점"),{id:"w",x:60,y:0,z:0,dy:-32,text:"미리 맺어 둔 연결",tone:"ok"},under(s,"원래 서버")],W:[{...link(a,e),flow:go2(.7,"sun",3)},{...link(e,s),flow:go2(.8+S.far/80,"green",1)}]}; }},
    {n:"기한 있는 주소",k:"직접 해보기",h:"돈 낸 사람만 볼 수 있게 해요",legend:EX,
     b:`<p>거점은 누가 누구인지 몰라요. 그래서 서버가 <b>기한과 도장</b>을 붙인 주소를 만들어 줘요. 거점은 도장만 확인해요.</p>`,
     c:S=>{ const [,u]=CS[S.cs]; return ctl(picks("어떻게 열어 볼까요?","cs",CS.map(c=>c[0]),S.cs))+`<p>기한 <b>${u}</b>, 도장 <b>${sig("21:00")}</b><br>지금 ${CS[S.cs][2]}, 다시 계산한 도장 <b>${sig(u)}</b></p><p>${["도장도 맞고 기한도 남았어요. 보여 줘요.","도장은 맞지만 기한이 지났어요.","기한을 고치니 도장이 달라졌어요. 들켰어요!"][S.cs]}</p>`; },
     r:`서명된 주소(signed URL)라고 해요. 기한 안에는 남에게 줘도 열리니, 기한을 짧게 잡아요.`,
     hud:S=>[["거점의 대답",good(S)?"보여 줘요":"안 돼요",1]],
     scene:S=>{ const k=part("doc","tk",-240,0,{w:74,d:26,h:88,m:S.cs===2?"bad":"white"}), e=part("edge","ed",0,0,{w:116,d:94,h:116,m:good(S)?"green":"acc"}), m=part("monitor","mv",250,0,{icon:good(S)?"play":"lock",st:good(S)?"ok":"off"}); return {B:[k,e,m],L:[above(k,"기한 "+CS[S.cs][1],{tone:S.cs===2?"bad":"sun"}),under(k,"받은 주소"),above(e,["도장이 맞아요","기한이 지났어요","도장이 달라요"][S.cs],{tone:good(S)?"ok":"bad"}),under(e,"거점"),under(m,good(S)?"영상이 나와요":"막혔어요")],W:[{...link(k,e),arrow:1},{...link(e,m),tone:good(S)?"road":"cut",flow:good(S)?go2(1.2,"green",3):null}]}; }},
    {n:"크기 맞추기",k:"직접 해보기",h:"휴대폰에 벽보만 한 사진을?",legend:"원본은 가로 4,000칸에 3MB, 인터넷은 20Mbps라고 보고 계산했어요.",
     b:`<p>작은 화면에 큰 사진을 보내면 통신만 낭비해요. 거점이 <b>기기에 맞는 크기</b>로 줄여서 주기도 해요.</p>`,
     c:S=>ctl(picks("보는 기기","dev",DEV.map(d=>d[0]),S.dev)+picks("보내는 사진","fit",["원본 그대로","크기 맞춰서"],S.fit))+`<p>${bytes(sz(S))}, 받는 데 <b>${ms(sec(sz(S)))}</b> 걸려요. ${S.fit?`원본의 ${Math.round(ORGB/sz(S))}분의 1만 보내요.`:`화면은 가로 ${num(DEV[S.dev][1])}칸뿐이라 나머지는 버려져요.`}</p>`,
     r:`가로가 반이면 넓이는 4분의 1이에요. 크기를 줄이는 것과 함께, 더 잘 눌러 담는 새 파일 형식을 쓰면 더 작아져요.`,
     hud:S=>[["보낸 크기",bytes(sz(S)),1],["받는 시간",ms(sec(sz(S))),0]],
     scene:S=>{ const e=part("edge","ed",-250,0,{w:104,d:84,h:104,m:"sun"}), k=S.fit?DEV[S.dev][1]/ORGPX:1, p=part("pack","ph",-40,0,{w:26+k*90,d:22+k*70,h:16+k*60,m:S.fit?"green":"bad"}), t=[part("phone","dv",200,0,{icon:"photo"}),part("laptop","dv",200,0),part("monitor","dv",200,0,{w:170,h:140,icon:"photo"})][S.dev]; return {B:[e,p,{...t,id:"dv"+S.dev}],L:[under(e,"거점"),above(p,bytes(sz(S)),{tone:S.fit?"ok":"bad",dy:-36}),under({...t,id:"dv"},DEV[S.dev][0])],W:[{...link(e,p)},{...link(p,t),arrow:1}]}; }}
  ]});
}
