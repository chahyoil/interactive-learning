"use strict";
/* ═════════ 2장 확장 ═════════ */
const SCALE=(()=>{
  const CORES=[2,4,8,16,32,64,128], speed=n=>1/(.05+.95/n), one=100;
  // 하루 동안 5분마다 오는 요청(초당)
  const load=t=>{ const h=t/12; return 60+260*Math.exp(-((h-20)**2)/7)+110*Math.exp(-((h-12.5)**2)/6); };
  const auto=memo(goal=>{ let n=2, wait=[], bad=0, hours=0; const out=[]; for(let t=0;t<288;t++){ wait=wait.map(x=>x-1); while(wait.length&&wait[0]<=0){ wait.shift(); n++; } const want=Math.max(2,Math.ceil(load(t)/one/(goal/100))); if(want>n+wait.length) wait.push(...Array(want-n-wait.length).fill(1)); if(want<n&&load(Math.max(0,t-3))/one/(goal/100)<=want) n--; hours+=n/12; const u=load(t)/(n*one); if(u>1) bad+=5; out.push({n,u}); } return {out,bad,hours}; });
  const fix=g=>Math.ceil(Math.max(...seq(288,load))/one/(g/100));
  return {id:"scale",title:"키우기와 늘리기",sub:"한 대를 크게 만들까요, 여러 대로 늘릴까요?",legend:SIM,key:"수직 확장 수평 확장 스케일업 스케일아웃 오토스케일링",
    init:()=>({step:0,part:0,c:2,n:2,down:0,goal:60,h:20}), enter:S=>{ S.down=0; },
    goals:[["한 대로 시작하기",0],["더 큰 서버의 한계",1],["여러 대와 여유분",2],["두 방법 견주기",3],["손님 수에 맞춰 저절로",4]],
    hud:S=>{ const s=S.step; if(s===0) return [["서버","1대",0]]; if(s===1) return [["코어",CORES[S.c]+"개",0],["빠르기",num1(speed(CORES[S.c]))+"배",1]]; if(s===2){ const up=S.n-S.down; return [["일하는 서버",up+"대",1],["한 대가 받는 요청",up?`초당 ${(25/up).toFixed(1)}개`:"–",1]]; } if(s===3) return [["정답","없어요",0]];
      const a=auto(S.goal); return [["지금 서버",a.out[S.h*12].n+"대",0],["하루 서버 시간",num(a.hours)+"시간",1],["넘친 시간",a.bad+"분",a.bad?1:0]]; },
    steps:[
      {n:"한 대",k:"개념",h:"처음에는 한 대에 다 담아요",
       b:`<p>웹 화면, 프로그램, 데이터베이스가 <b>서버 한 대</b>에 같이 살아요. 만들기 쉽고, 문제를 찾기도 쉬워요. 사람이 적을 때는 이게 정답이에요.</p><p>그러다 사람이 늘면 셋이 같은 책상을 두고 다퉈요. 이때 고를 길이 둘이에요.</p>`,
       scene:()=>{ const a=part("server","srv",40,0,{w:120,d:100,h:170,m:"acc"}), c=part("crowd","cr",-230,0,{n:7}); return {B:[c,a],L:[under(c,"사용자"),above(a,"웹 + 프로그램 + 데이터"),under(a,"서버 한 대")],W:[{...link(c,a),flow:go2(2)}]}; }},
      {n:"키우기",k:"직접 해보기",h:"더 좋은 서버로 바꿔요",
       b:`<p>CPU와 메모리를 늘리는 방법이에요. 프로그램을 고치지 않아도 돼요. 이걸 <b>수직 확장</b>이라고 해요.</p>`,
       c:S=>ctl(range("CPU 코어","c",S.c,0,6,1,CORES[S.c]+"개","2개","128개"))+`<p>코어는 1개의 ${CORES[S.c]}배인데 빠르기는 <b>${num1(speed(CORES[S.c]))}배</b>예요. ${S.c>4?"나눠 할 수 없는 5%가 발목을 잡아요. 아무리 늘려도 20배를 넘지 못해요.":"아직은 늘린 만큼 거의 빨라져요."}</p>`,
       r:`일의 95%를 나눠 할 수 있다고 본 계산(암달의 법칙)이에요. 가장 큰 서버를 사고 나면 더 갈 곳이 없고, 그 한 대가 멈추면 모두 멈춰요.`,
       scene:S=>{ const k=S.c/6, s=part("server","srv",-90,0,{w:74+k*60,d:64+k*46,h:70+k*150,m:"acc"}), b=part("bar","sp",190,0,{h:6+speed(CORES[S.c])*9,m:"sun",grow:1}), lim=part("pad","lim",190,0,{w:100,d:90,h:3}); return {B:[s,lim,{...b,z:3}],L:[under(s,`코어 ${CORES[S.c]}개`),above(b,`${num1(speed(CORES[S.c]))}배`,{tone:"sun"}),under(lim,"빠르기")],V:[[190,0,200]]}; }},
      {n:"늘리기",k:"직접 해보기",h:"같은 서버를 여러 대 둬요",
       b:`<p>이걸 <b>수평 확장</b>이라고 해요. 초당 25개가 오고 한 대는 10개까지 버텨요. 서버 수를 정한 뒤 한 대를 꺼 보세요.</p>`,
       c:S=>{ const up=S.n-S.down, per=up?25/up:99; return ctl(pickN("서버 수","n",[1,2,3,4],S.n,"대")+GAP+picks("고장","down",["모두 멀쩡","한 대 고장"],S.down))+`<p>${!up?"하나뿐인 서버가 멈춰서 <b>서비스 전체가 멈췄어요.</b>":per>10?`한 대에 초당 ${per.toFixed(1)}개가 몰려요. 줄이 끝없이 길어져요.`:S.down?"한 대가 고장 나도 남은 서버가 버텨요. <b>이 여유가 중요해요.</b>":`한 대에 초당 ${per.toFixed(1)}개예요. 지금은 괜찮지만 한 대가 고장 나면 어떨까요?`}</p>`; },
       scene:S=>{ const up=S.n-S.down, per=up?25/up:0, B=[], L=[], lb=part("hub","lb",-250,0); seq(S.n,i=>{ const dead=i>=up, b=part("server","sv"+i,60,(i-(S.n-1)/2)*120,{h:84,m:"acc",st:dead?"off":per>10?"busy":"ok",delay:i*60}); B.push(b); L.push({id:"p"+i,x:b.x+b.w+70,y:b.y+b.d/2-40,z:30,dy:0,text:dead?"멈춤":`초당 ${per.toFixed(1)}개`,tone:dead?"mute":per>10?"bad":"ok"}); }); return {B:[lb,...B],L:[under(lb,"로드 밸런서"),...L],W:B.map((b,i)=>({...link(lb,b,{at:-130}),flow:i<up?go2(1.6,per>10?"bad":"sun"):null})),V:[[60,-200,0],[60,220,0]]}; }},
      {n:"견주기",k:"개념",h:"둘 다 써요, 순서가 있을 뿐이에요",
       b:`<table class="calc"><tr><th></th><th>키우기</th><th>늘리기</th></tr><tr><td><b>쉬운 정도</b></td><td>바꾸기만 하면 돼요</td><td>나눠 주는 곳이 필요해요</td></tr><tr><td><b>한계</b></td><td>가장 큰 기계까지</td><td>훨씬 멀리 가요</td></tr><tr><td><b>한 대가 멈추면</b></td><td>모두 멈춰요</td><td>나머지가 이어요</td></tr><tr><td><b>어울리는 곳</b></td><td>데이터베이스</td><td>웹 서버</td></tr></table><p>보통 먼저 조금 키우고, 웹 서버부터 늘려요. 데이터베이스는 나누기 어려워서 <b>되도록 늦게</b> 나눠요.</p>`,
       scene:()=>{ const a=part("server","srv",-170,30,{w:130,d:104,h:190,m:"acc"}), v=seq(6,i=>part("server","sv"+i,100+(i%3)*92,-60+Math.floor(i/3)*100,{h:66,w:66,d:58,m:"navy",n:3})); return {B:[a,...v],L:[under(a,"키우기"),{id:"t",x:195,y:60,z:0,dy:70,text:"늘리기",tone:"mute"}]}; }},
      {n:"저절로",k:"직접 해보기",h:"바쁠 때만 늘리고 한가하면 줄여요",
       b:`<p>서버가 목표보다 바쁘면 한 대 더 켜고, 한가하면 꺼요. 새 서버가 일을 시작하기까지 <b>5분</b> 걸려요. 막대는 하루의 서버 수예요.</p>`,
       c:S=>{ const a=auto(S.goal); return ctl(range("서버를 얼마나 채울까요?","goal",S.goal,40,95,5,S.goal+"%","넉넉히","빠듯이")+range("시각","h",S.h,0,23,1,S.h+"시","0시","23시"))+`<p>${a.bad?`빠듯해서 요청이 몰리는 속도를 못 따라가요. 하루에 <b>${a.bad}분</b> 동안 넘쳤어요.`:`넘친 적이 없어요. 늘 ${fix(S.goal)}대를 켜 두면 ${fix(S.goal)*24}시간인데, <b>${num(a.hours)}시간</b>만 켰어요.`}</p>`; },
       r:`이걸 오토스케일링이라고 해요. 표 예매처럼 때를 아는 일은 미리 켜 둬요.`,
       scene:S=>{ const a=auto(S.goal), v=seq(24,h=>a.out[h*12].n), B=chart(v,{sp:25,w:20,d:60,unit:20,id:"a",lag:12,tone:h=>h===S.h?"sun":a.out.slice(h*12,h*12+12).some(o=>o.u>1)?"bad":"acc"}); return {B,L:[above(B[S.h],`${S.h}시 · ${v[S.h]}대`,{tone:"sun"})]}; }}
    ]};
})();

const STATELESS=(()=>{
  const N=["A","B","C"], me=(o={})=>part("laptop","me",-330,0,{w:96,d:72,h:74,...o}), lb=()=>part("hub","lb",-160,0,{w:86,d:80,h:30}), sv=(i,o={})=>part("server","s"+i,30,(i-1)*150,{h:84,m:"acc",...o});
  const base=(S,o)=>{ const a=me(o.me), b=lb(), v=N.map((_,i)=>sv(i,o.sv?.(i)||{})); return {B:[a,b,...v,...(o.B||[])],L:[under(a,"나"),...N.map((t,i)=>({id:"nm"+i,x:30,y:(i-1)*150,z:84,dy:-24,text:o.name?.(i)||"서버 "+t,tone:o.tone?.(i)??"mute"})),...(o.L||[])],W:[link(a,b),...v.map((x,i)=>({...link(b,x,{at:-80}),flow:o.on===i?go2(1):null})),...(o.W?.(v)||[])]}; };
  const SECRET="가게만 아는 비밀", sign=t=>hash(t+SECRET).toString(16).padStart(8,"0");
  return {id:"stateless",title:"기억은 서버 밖에",sub:"아무 서버나 나를 알아봐야, 서버를 마음껏 늘리고 뺄 수 있어요.",legend:EX,key:"세션 쿠키 sticky session JWT 토큰 무상태 배포",
    init:()=>({step:0,i:0,dead:0,out:0,who:0,ver:0}), enter:S=>{ S.i=S.dead=S.out=S.ver=0; },
    acts:{ask:S=>{ S.i++; }, kill:S=>{ S.dead=S.dead?0:1; S.i++; }, roll:S=>{ S.ver=(S.ver+1)%4; }},
    goals:[["서버가 바뀌면 잊어버리는 문제",0],["붙박이의 약점",1],["기억을 한곳에 모으기",2],["표를 들고 다니기",3],["멈추지 않고 새 버전으로",4]],
    hud:S=>{ const s=S.step; if(s===0) return [["보낸 요청",S.i+"번",0],["나를 아는 서버","A뿐",1]]; if(s===1) return [["서버 A에 붙은 사람","1,000명",0],["로그인이 풀린 사람",S.dead?"1,000명":"0명",1]]; if(s===2) return [["켜진 서버",3-S.dead+"대",0],["로그인이 풀린 사람","0명",1]]; if(s===3) return [["도장 확인",S.who?"안 맞아요":"맞아요",1]]; return [["새 버전",S.ver+" / 3대",1],["멈춘 시간","0초",0]]; },
    steps:[
      {n:"누구세요?",k:"직접 해보기",h:"아까 로그인했는데 또 물어봐요",
       b:`<p>로그인할 때 서버 A가 내 이름을 <b>자기 메모리</b>에 적었어요. 다음 요청은 다른 서버로 갈 수도 있어요.</p>`,
       c:S=>ctl(act("ask","요청 보내기"))+`<p>${!S.i?"눌러서 요청을 보내 보세요.":S.i%3?`이번에는 서버 ${N[S.i%3]}로 갔어요. <b>“누구세요?”</b> 다시 로그인해야 해요.`:"서버 A로 왔어요. “어서 오세요, 새봄 님!”"}</p>`,
       r:`서버가 기억하는 이런 정보를 세션이라고 해요.`,
       scene:S=>{ const k=S.i%3; return base(S,{me:{ui:S.i&&k?"err":"web"},on:S.i?k:-1,B:[part("doc","memo",30,-150,{z:84,w:30,d:14,h:36,m:"sun"})],name:i=>i===k&&S.i?(k?"누구세요?":"어서 오세요!"):"서버 "+N[i],tone:i=>i===k&&S.i?(k?"bad":"ok"):"mute",L:[]}); }},
      {n:"붙박이",k:"직접 해보기",h:"늘 같은 서버로 보내면요?",
       b:`<p>안내원이 나를 <b>항상 서버 A로</b> 보내게 할 수 있어요. 당장은 풀리지만, 서버 A가 멈추면 어떻게 될까요?</p>`,
       c:S=>ctl(act("kill",S.dead?"서버 A 되살리기":"서버 A 끄기"))+`<p>${S.dead?"서버 A의 메모리와 함께 1,000명의 로그인이 <b>모두 사라졌어요.</b> 장바구니도요.":"서버 A에만 사람이 몰려도 옮길 수 없어요. 새 서버를 켜도 원래 있던 사람은 그대로예요."}</p>`,
       r:`이 방법을 스티키 세션이라고 해요. 연결을 오래 이어 두는 서비스에서는 지금도 써요.`,
       scene:S=>base(S,{me:{ui:S.dead?"err":"web"},on:S.dead?1:0,sv:i=>i===0?{st:S.dead?"off":"busy"}:{},name:i=>i===0?(S.dead?"멈춤":"1,000명 붙박이"):"서버 "+N[i],tone:i=>i===0?(S.dead?"bad":"sun"):"mute"})},
      {n:"밖에 두기",k:"직접 해보기",h:"기억을 함께 쓰는 곳에 모아요",
       b:`<p>세 서버가 <b>함께 보는 저장소</b>에 적어요. 서버는 요청마다 거기서 나를 찾아봐요. 이제 서버 안에는 잃어버릴 게 없어요.</p>`,
       c:S=>ctl(act("ask","요청 보내기")+act("kill",S.dead?"서버 A 되살리기":"서버 A 끄기",1))+`<p>${S.dead?"서버 A가 없어도 다른 서버가 저장소를 보고 나를 알아봐요.":S.i?`서버 ${N[S.i%3]}로 갔지만 “어서 오세요, 새봄 님!”`:"어느 서버로 가든 괜찮은지 눌러 보세요."}</p>`,
       r:`이렇게 기억을 갖지 않는 서버를 무상태(stateless) 서버라고 해요. 저장소로는 레디스 같은 빠른 메모리 저장소를 자주 써요.`,
       scene:S=>{ const k=S.dead?1+S.i%2:S.i%3, r=part("chip","store",240,0,{m:"sun",icon:"key"}); return base(S,{on:k,sv:i=>i===0&&S.dead?{st:"off"}:{},name:i=>i===0&&S.dead?"멈춤":i===k?"어서 오세요!":"서버 "+N[i],tone:i=>i===0&&S.dead?"bad":i===k?"ok":"mute",B:[r],L:[under(r,"함께 쓰는 저장소",{tone:"sun"})],W:v=>v.map((x,i)=>({...link(x,r,{at:130}),flow:i===k?go2(1,"acc"):null}))}); }},
      {n:"표 들고 다니기",k:"직접 해보기",h:"이름표에 도장을 찍어 줘요",
       b:`<p>아예 내가 들고 다니는 방법도 있어요. 서버가 이름표에 <b>위조할 수 없는 도장</b>(서명)을 찍어 줘요. 서버는 도장만 확인하면 돼요.</p>`,
       c:S=>{ const t=S.who?"관리자":"새봄"; return ctl(picks("이름표의 이름을 고쳐 볼까요?","who",["새봄 (그대로)","관리자로 고침"],S.who))+`<p>들고 온 도장: <b>${sign("새봄")}</b><br>서버가 다시 계산: <b>${sign(t)}</b></p><p>${S.who?"글자를 고치면 도장이 달라져요. 비밀을 모르면 맞는 도장을 만들 수 없어요.":"똑같아요. 저장소에 묻지 않고도 믿을 수 있어요."}</p>`; },
       r:`이런 표로 JWT를 많이 써요. 한번 준 표는 기한 전에 거두기 어려워서 기한을 짧게 줘요. 표 안의 글은 누구나 읽을 수 있으니 비밀을 적으면 안 돼요.`,
       scene:S=>{ const t=part("doc","tk",-150,0,{w:70,d:24,h:84,m:S.who?"bad":"white"}), s=part("server","s0",100,0,{h:104,m:"acc",icon:S.who?"x":"check"}), a=me(); return {B:[a,t,s],L:[under(a,"나"),above(t,S.who?"관리자":"새봄",{tone:S.who?"bad":"sun"}),above(s,S.who?"도장이 달라요":"도장이 맞아요",{tone:S.who?"bad":"ok"}),under(s,"아무 서버나")],W:[link(a,t),{...link(t,s),arrow:1}]}; }},
      {n:"갈아 끼우기",k:"직접 해보기",h:"멈추지 않고 새 버전으로 바꿔요",
       b:`<p>서버에 기억이 없으니 <b>한 대씩</b> 빼서 바꾸면 돼요. 그동안 나머지가 일을 해요.</p>`,
       c:S=>ctl(act("roll",S.ver===3?"처음부터":`서버 ${N[S.ver]} 바꾸기`))+`<p>${["모두 옛 버전이에요.","한 대가 새 버전이에요. 여기서 오류가 늘면 바로 되돌려요.","옛 버전과 새 버전이 잠깐 함께 일해요.","모두 새 버전이에요. 아무도 눈치채지 못했어요."][S.ver]}</p>`,
       r:`둘이 함께 일하는 동안에도 문제가 없도록, 데이터 모양은 옛 버전도 읽을 수 있게 바꿔요.`,
       scene:S=>base(S,{on:S.ver%3,sv:i=>({m:i<S.ver?"green":"navy"}),name:i=>i<S.ver?"새 버전":"옛 버전",tone:i=>i<S.ver?"ok":"mute"})}
    ]};
})();

const BALANCE=(()=>{
  const NAME=["A","B","C"], KINDS=["돌아가며","아무 데나","둘 중 한가한 곳","가장 한가한 곳"], SIZES=[1,1,1,1,6];
  // 서버 4대, 요청 40,000개. 요청 크기는 들쭉날쭉(평균 100ms), 전체 사용률 60%
  const race=memo((kind,slow)=>{ const r=rng(5), sp=[1,1,1,slow?.6:1], lam=.6*sp.reduce((a,b)=>a+b), q=sp.map(()=>[]), out=[]; let t=0;
    for(let i=0;i<40000;i++){ t+=expo(r,1/lam); const size=expo(r,1), a=Math.floor(r()*4), b=(a+1+Math.floor(r()*3))%4; for(const x of q) while(x.length&&x[0]<=t) x.shift();
      let k=i%4; if(kind===1) k=a; if(kind===2) k=q[a].length<=q[b].length?a:b; if(kind===3){ const m=Math.min(...q.map(x=>x.length)), c=[0,1,2,3].filter(j=>q[j].length===m); k=c[a%c.length]; }
      const end=Math.max(t,q[k].at(-1)||0)+size/sp[k]; q[k].push(end); out.push((end-t)*100); }
    return {avg:mean(out),p99:pick99(out)}; });
  const lb=(o={})=>part("hub","lb",-150,0,o), server=(i,o={})=>part("server","s"+i,120,(i-1)*165,{h:72,m:"navy",...o});
  const road=(i,o={})=>({...link(lb(),server(i),{at:10}),...o});
  const DOWN=[99,99.9], RPS=30, hours=S=>Math.pow(1-DOWN[S.up]/100,S.copies)*365*24;
  const span=h=>h>=48?(h/24).toFixed(1)+"일":h>=1?h.toFixed(1)+"시간":h*60>=1?(h*60).toFixed(0)+"분":h*3600>=1?(h*3600).toFixed(0)+"초":"1초 미만";
  const reset=S=>{ S.srv=[[],[],[]]; S.i=S.nid=S.worst=0; S.r=rng(94); };
  return {id:"lb",title:"일을 나눠 주는 로드 밸런서",sub:"같은 서버라도 나눠 주는 방법에 따라 빨라지고 느려져요.",legend:SIM,key:"load balancer 라운드 로빈 헬스 체크 단일 장애점",
    init:()=>({step:0,sent:[],alg:0,srv:[[],[],[]],i:0,nid:0,r:rng(94),worst:0,slow:1,dead:0,gap:5,copies:1,up:0}),
    enter:S=>{ S.sent=[]; reset(S); }, changed:(S,k)=>{ if(k==="alg") reset(S); },
    acts:{send:S=>{ S.sent.push(S.sent.length%3); }, clear:S=>{ S.sent=[]; },
      flow:S=>{ if(S.i>=40) return false; for(const q of S.srv){ if(q.length&&--q[0].left<=0) q.shift(); } const size=SIZES[Math.floor(S.r()*5)], load=S.srv.map(q=>q.reduce((a,b)=>a+b.left,0)), k=S.alg?load.indexOf(Math.min(...load)):S.i%3; S.srv[k].push({id:S.nid++,left:size}); S.i++; S.worst=Math.max(S.worst,...S.srv.map(q=>q.reduce((a,b)=>a+b.left,0))); if(S.i>=40) return false; }, again:reset},
    goals:[["로드 밸런서가 하는 일",0],["돌아가며 나누기의 약점",2],["나누는 방식의 차이",3],["고장 난 서버 빼기",4],["안내원도 둘 이상",5]],
    hud:S=>{ const s=S.step; if(s===0) return [["서버","3대",0]]; if(s===1) return [["보낸 요청",S.sent.length+"개",1]]; if(s===2) return [["보낸 요청",S.i+" / 40개",0],["가장 많이 밀렸을 때",S.worst+"칸",1]];
      if(s===3){ const a=[0,1,2,3].map(k=>race(k,S.slow)); return [["돌아가며",ms(a[0].avg)+" 평균",0],["가장 한가한 곳",ms(a[3].avg)+" 평균",1]]; }
      if(s===4) return [["알아채는 시간",S.dead?`길면 ${S.gap*2}초`:"–",1],["실패한 요청",S.dead?`많으면 ${num(S.gap*2*RPS/3)}개`:"0개",1]];
      return [["1년에 멈추는 시간",span(hours(S)),1]]; },
    steps:[
      {n:"안내원",k:"개념",h:"서버 앞에 안내원을 세워요",legend:EX,
       b:`<p>서버가 여러 대면 누가 어느 서버로 갈지 정해야 해요. 그 일을 하는 게 <b>로드 밸런서</b>예요. 은행 입구에서 빈 창구를 알려 주는 안내원과 같아요.</p><p>사용자는 안내원 주소 하나만 알면 돼요. 뒤에서 서버를 늘리거나 빼도 몰라요.</p>`,
       scene:()=>{ const b=lb(), u=part("crowd","user",-370,0,{w:130,d:110,n:6}), v=[0,1,2].map(i=>server(i)); return {B:[u,b,...v],W:[{...link(u,b),flow:go2(1.4)},...v.map((_,i)=>road(i,{flow:go2(1.8,"sun",1)}))],L:[under(u,"사용자"),above(b,"로드 밸런서")]}; }},
      {n:"돌아가며",k:"직접 해보기",h:"가장 쉬운 방법: 차례대로",
       b:`<p>A, B, C, 다시 A. <b>순서대로 돌아가며</b> 나눠요. 서버의 상태를 몰라도 되니 간단해요.</p>`,
       c:S=>ctl(act("send","요청 보내기")+act("clear","비우기",1))+`<p>${S.sent.length?`${S.sent.length}번 요청은 서버 ${NAME[S.sent.at(-1)]}로 갔어요.${S.sent.length<3?"":S.sent.length%3?" 받은 개수는 많아야 하나 차이예요.":" 세 서버가 받은 개수가 똑같아요."}`:"눌러서 요청이 어디로 가는지 보세요."}</p>`,
       r:`이 방식의 이름은 라운드 로빈이에요. 웹 서버 nginx도 따로 정하지 않으면 이 방식으로 나눠요.`,
       scene:S=>{ const from=Math.max(0,Math.ceil((S.sent.length-12)/3)*3), v=[0,1,2].map(i=>server(i)), B=S.sent.map((k,i)=>part("pack","q"+i,215+Math.floor((i-from)/3)*46,(k-1)*165,{text:String(i+1),fs:15,m:i===S.sent.length-1?"sun":"card"})).slice(from); return {B:[lb(),...v,...B],L:[above(lb(),"로드 밸런서",{tone:"mute"})],W:v.map((_,i)=>S.sent.at(-1)===i&&S.sent.length?road(i,{tone:"sun"}):road(i)),V:[[360,-165,0],[360,165,0]]}; }},
      {n:"들쭉날쭉",k:"직접 해보기",h:"일의 크기가 다르면 어떨까요?",
       b:`<p>요청은 대부분 1칸인데 가끔 <b>6칸짜리 큰일</b>이 와요. 서버는 한 박자에 1칸씩 끝내요. 두 방식 모두 똑같은 요청을 받아요.</p>`,
       c:S=>ctl(picks("나누는 방식","alg",["돌아가며","가장 한가한 곳"],S.alg)+GAP+playBtn("flow","40개 보내기",280)+act("again","처음부터",1))+`<p>${S.i<40?"줄의 길이가 남은 일의 양이에요. 한쪽만 길어지는지 보세요.":S.alg?`가장 많이 밀렸을 때도 ${S.worst}칸이었어요.`:`한 서버에 <b>${S.worst}칸</b>까지 밀렸어요. 다른 방식도 해 보세요.`}</p>`,
       scene:S=>{ const n=S.srv.map(q=>q.reduce((a,b)=>a+b.left,0)), v=[0,1,2].map(i=>server(i,{st:n[i]>7?"bad":n[i]>3?"busy":"ok"})), B=[], L=[]; S.srv.forEach((q,k)=>{ let x=172; q.forEach(t=>{ const w=t.left*17; B.push(part("pack","j"+t.id,x+w/2,(k-1)*165,{w:w-2,d:40,h:30,m:t.left>1?"sun":"card"})); x+=w; }); L.push({id:"n"+k,x:120,y:(k-1)*165,z:72,dy:-24,text:`${n[k]}칸`,tone:n[k]>7?"bad":"mute"}); }); return {B:[lb(),...v,...B],L,W:v.map((_,i)=>road(i)),V:[[430,0,0],[260,165,0]]}; }},
      {n:"방식 비교",k:"직접 해보기",h:"네 가지 방식을 겨뤄 봐요",
       b:`<p>서버 4대에 요청 40,000개를 흘려 보냈어요. 막대는 <b>가장 느린 1%</b>의 응답 시간이라 낮을수록 좋아요.</p>`,
       c:S=>{ const a=[0,1,2,3].map(k=>race(k,S.slow)); return ctl(picks("서버 상태","slow",["모두 똑같음","한 대가 느림"],S.slow))+`<p>${S.slow?`한 대가 느리면 ‘돌아가며’는 느린 서버에도 똑같이 보내서 줄이 쌓여요.`:"서버가 똑같아도 일의 크기가 달라서 차이가 나요."}</p><p>‘둘 중 한가한 곳’은 아무 서버나 두 대만 보고 고르는데도 ${ms(a[2].p99)}로, 모두 살펴보는 ${ms(a[3].p99)}에 꽤 가까워요.</p>`; },
       r:`안내원이 여럿이면 모든 서버의 상태를 늘 정확히 알기 어려워요. 그래서 두 대만 비교하는 방식이 많이 쓰여요.`,
       scene:S=>{ const o=[1,0,2,3], a=KINDS.map((_,k)=>race(k,S.slow).p99), mx=Math.max(...a), B=chart(o.map(k=>a[k]),{sp:145,w:90,d:90,unit:170/mx,id:"rc",lag:70,tone:i=>o[i]===3?"acc":a[o[i]]>3000?"bad":"navy"}); return {B,L:B.map((b,i)=>above(b,`${KINDS[o[i]]} ${ms(a[o[i]])}`,{tone:o[i]===3?"":"mute"}))}; }},
      {n:"고장 빼기",k:"직접 해보기",h:"고장 난 서버에는 보내지 않아요",legend:"대답을 기다리는 시간은 빼고 계산했어요.",
       b:`<p>안내원은 서버마다 ‘괜찮아요?’ 하고 물어요. <b>두 번 연속</b> 대답이 없으면 빼요. 요청은 초당 30개예요.</p>`,
       c:S=>ctl(picks("어느 서버를 꺼 볼까요?","dead",["없음",...NAME],S.dead)+GAP+range("물어보는 간격","gap",S.gap,1,30,1,S.gap+"초","자주","가끔"))+`<p>${S.dead?`알아채기까지 길면 ${S.gap*2}초. 그동안 서버 ${NAME[S.dead-1]}로 간 요청이 많으면 <b>${num(S.gap*2*RPS/3)}개</b> 실패해요.`:"서버를 하나 꺼 보세요. 그림 속 서버를 눌러도 돼요."}</p>`,
       r:`이 확인을 헬스 체크라고 해요. 너무 자주 물으면 잠깐 느린 서버까지 빼 버릴 수 있어요.`,
       scene:S=>{ const d=S.dead-1, v=[0,1,2].map(i=>server(i,{h:88,st:i===d?"bad":"ok",hit:["dead",i===d?0:i+1]})), L=v.map((b,i)=>above(b,i===d?"대답 없음":"괜찮아요",{tone:i===d?"bad":"ok"})); return {B:[lb(),...v],L,W:v.map((_,i)=>i===d?road(i,{tone:"cut"}):road(i,{flow:go2(1.5,"green",1)}))}; }},
      {n:"안내원 둘",k:"직접 해보기",h:"안내원이 쓰러지면요?",
       b:`<p>안내원이 하나면 그 하나가 멈출 때 모두 멈춰요. 이런 곳을 <b>단일 장애점</b>이라고 해요. 그래서 안내원도 둘 이상 둬요.</p>`,
       c:S=>ctl(picks("안내원 한 대가 멀쩡한 시간","up",DOWN.map(v=>v+"%"),S.up)+GAP+range("안내원 수","copies",S.copies,1,3,1,S.copies+"대","1대","3대"))+`<p>모두 한꺼번에 멈춰 있을 시간은 1년에 <b>${span(hours(S))}</b>이에요.</p>`,
       r:`서로 따로 고장 난다고 보고 계산했어요. 실제로는 같은 건물의 정전처럼 함께 멈추는 일도 있어서, 다른 장소에 나눠 둬요.`,
       scene:S=>{ const B=seq(S.copies,i=>part("hub",i?"lb"+i:"lb",-150,(i-(S.copies-1)/2)*150,{m:i?"steel":"acc",delay:i*80})), v=[0,1,2].map(i=>server(i)); return {B:[...B,...v],W:v.map((_,i)=>road(i)),L:[...B.map((b,i)=>above(b,i?"대기":"안내원",{tone:i?"mute":""})),{id:"dn",x:120,y:-165,z:72,dy:-26,text:`1년에 ${span(hours(S))} 멈춤`,tone:"sun"}]}; }}
    ]};
})();

const CACHING=(()=>{
  const ASK=["김밥","라면","김밥","우동","떡볶이","김밥","라면","우동","김밥","튀김"], SIZE=3, HIT=1, MISS=50, TTLS=[5,30,60,300,900,3600], RATE=10, CHG=300;
  // 메뉴 100개를 20,000번 찾을 때 캐시 크기별 적중률
  const ratio=memo((size,flat)=>{ const r=rng(9), w=seq(100,i=>flat?1:1/(i+1)), sum=w.reduce((a,b)=>a+b), cum=[]; w.reduce((a,b,i)=>cum[i]=a+b/sum,0); const c=new Map(); let hit=0, n=0;
    for(let i=0;i<22000;i++){ const u=r(); let k=cum.findIndex(x=>u<x); if(k<0) k=99; const had=c.delete(k); if(i>=2000){ n++; if(had) hit++; } c.set(k,1); if(c.size>size) c.delete(c.keys().next().value); } return hit/n; });
  const avg=S=>S.hit/100*HIT+(1-S.hit/100)*(HIT+MISS), miss=t=>1/(1+RATE*t), stale=t=>1-(1-Math.exp(-t/CHG))/(t/CHG);
  const HOW=[["창고만 고치기","캐시에는 옛 값 5,000원이 남아요. 유통기한이 끝날 때까지 <b>틀린 가격</b>을 보여 줘요."],["고치고 캐시 지우기","다음 사람이 창고에서 새 값을 가져와 다시 채워요. 간단하고 튼튼해서 <b>가장 많이 써요.</b>"],["둘 다 고치기","바로 새 값이 보여요. 하지만 둘 중 하나만 성공하거나 순서가 엇갈리면 서로 달라질 수 있어요."]];
  const HERD=[["모두 창고로",200],["한 명만 다녀오기",1],["미리 새로 채우기",1]];
  const trio=(S,o={})=>{ const u=part("crowd","user",-310,0,{w:130,d:110,n:6}), c=part("chip","cache",-60,0,o.c), d=part("db","db",190,0,o.d); return {u,c,d}; };
  return {id:"caching",title:"캐시",sub:"자주 찾는 답을 가까이 두면, 빨라지고 창고도 편해져요.",legend:SIM,key:"cache 적중률 LRU TTL stampede 레디스",
    init:()=>({step:0,hit:80,i:0,box:[],hits:0,last:null,size:20,flat:0,ttl:2,how:0,herd:0}),
    enter:S=>{ S.i=S.hits=0; S.box=[]; S.last=null; },
    acts:{ask:S=>{ const k=ASK[S.i%ASK.length], at=S.box.indexOf(k); S.last={k,hit:at>=0,out:null}; if(at>=0){ S.box.splice(at,1); S.hits++; } S.box.unshift(k); if(S.box.length>SIZE) S.last.out=S.box.pop(); S.i++; }, clear:S=>{ S.i=S.hits=0; S.box=[]; S.last=null; }},
    goals:[["캐시가 빠른 이유",0],["꽉 차면 버리는 규칙",1],["적은 자리로 많이 맞히기",2],["유통기한과 고치기",3],["한꺼번에 몰릴 때",5]],
    hud:S=>{ const s=S.step; if(s===0) return [["적중률",S.hit+"%",0],["평균 시간",avg(S).toFixed(1)+"ms",1]]; if(s===1) return [["요청",S.i+"번",0],["캐시에서 찾음",S.hits+"번",1]]; if(s===2) return [["캐시 자리",S.size+"개 / 100개",0],["적중률",pct(ratio(S.size,S.flat)),1]];
      if(s===3) return [["창고로 가는 요청",(miss(TTLS[S.ttl])*100).toFixed(TTLS[S.ttl]>60?2:1)+"%",1],["옛 가격을 보는 비율",pct(stale(TTLS[S.ttl])),1]]; if(s===4) return [["진짜 가격","6,000원",0],["보이는 가격",S.how?"6,000원":"5,000원",1]]; return [["창고가 받은 질문",HERD[S.herd][1]+"개",1]]; },
    steps:[
      {n:"가까이 두기",k:"직접 해보기",h:"자주 찾는 건 책상 위에 둬요",legend:EX,
       b:`<p>매번 창고(데이터베이스)까지 가면 느려요. 자주 찾는 답을 빠른 메모리에 적어 두는 게 <b>캐시</b>예요. 캐시는 1ms, 창고는 50ms라고 해봐요.</p>`,
       c:S=>ctl(range("캐시에서 찾는 비율","hit",S.hit,0,99,1,S.hit+"%","못 찾음","거의 찾음"))+`<p>평균 <b>${avg(S).toFixed(1)}ms</b>예요. 창고로 가는 요청은 100개 중 ${100-S.hit}개뿐이라 창고도 편해져요.</p>`,
       r:`이 비율을 적중률이라고 해요. 90%에서 99%로 오르면 창고로 가는 요청이 10분의 1로 줄어요.`,
       scene:S=>{ const {u,c,d}=trio(S,{d:{st:S.hit<30?"busy":"ok"}}); return {B:[u,c,d],W:[{...link(u,c),flow:go2(1.2,"sun",3)},{...link(c,d),flow:go2(S.hit>90?6:S.hit>60?3:1.4,"bad",S.hit>90?1:2)}],L:[under(u,"사용자"),above(c,"캐시 1ms",{tone:"sun"}),above(d,"50ms"),under(d,"창고")]}; }},
      {n:"버리는 규칙",k:"직접 해보기",h:"꽉 차면 오래 안 쓴 것을 버려요",
       b:`<p>캐시 자리는 세 칸뿐이에요. 새것을 넣을 때 <b>가장 오래 안 쓴 것</b>을 버려요. 이 규칙이 LRU예요.</p>`,
       c:S=>ctl(act("ask",`‘${ASK[S.i%ASK.length]}’ 찾기`)+act("clear","비우고 다시",1))+`<p>${!S.last?"처음에는 텅 비어서 창고에 가야 해요.":S.last.hit?`${josa(S.last.k,"은","는")} <b>캐시에 있었어요!</b> 맨 앞으로 옮겨요.`:`${josa(S.last.k,"이","가")} 없어서 창고에서 가져왔어요.${S.last.out?` 자리가 없어 <b>${josa(S.last.out,"을","를")}</b> 버렸어요.`:""}`}</p>`,
       scene:S=>{ const p=part("pad","shelf",0,40,{w:400,d:120,h:10}), B=S.box.map((k,i)=>({id:"it"+k,x:-183+i*130,y:0,z:10,w:106,d:80,h:46,face:k,fs:23,tone:i===0&&S.last?.hit?"acc":i===0?"sun":""})), d=part("db","db",-130,-190); return {B:[d,p,...B],W:S.last&&!S.last.hit?[{p:[[-130,-134,2],[-130,-30,2]],tone:"sun",arrow:1}]:[],L:[above(d,"창고"),{id:"new",x:-130,y:100,z:0,dy:30,text:"방금 씀",tone:"mute"},{id:"old",x:130,y:100,z:0,dy:30,text:"다음에 버릴 자리",tone:"mute"}]}; }},
      {n:"적중률",k:"직접 해보기",h:"자리가 적어도 꽤 맞혀요",
       b:`<p>메뉴 100개를 20,000번 찾아 봤어요. 막대는 캐시 자리 수마다 <b>적중률</b>이에요.</p>`,
       c:S=>ctl(range("캐시 자리","size",S.size,10,100,10,S.size+"개","10개","100개")+picks("찾는 모습","flat",["인기 메뉴에 몰림","골고루 찾음"],S.flat))+`<p>${S.size===100?"메뉴 100개가 모두 들어가서 무엇을 찾든 <b>100%</b> 맞혀요. 대신 메모리가 가장 많이 들어요.":S.flat?`골고루 찾으면 자리를 늘린 만큼만 맞혀요. 캐시가 힘을 못 써요.`:`전체의 ${S.size}%만 담고도 <b>${pct(ratio(S.size,0))}</b>를 맞혀요. 몇몇 메뉴만 자꾸 찾기 때문이에요.`}</p>`,
       r:`인기 글, 인기 영상처럼 몇 개에 몰리는 일은 아주 흔해요. 그래서 작은 캐시도 큰 도움이 돼요.`,
       scene:S=>{ const B=chart(seq(10,i=>ratio((i+1)*10,S.flat)),{sp:54,w:42,d:66,unit:170,id:"rt",lag:40,tone:i=>(i+1)*10===S.size?"sun":"acc"}); return {B,L:[above(B[S.size/10-1],`${S.size}개 → ${pct(ratio(S.size,S.flat))}`,{tone:"sun"})]}; }},
      {n:"유통기한",k:"직접 해보기",h:"오래 두면 편하지만 상해요",
       b:`<p>가격은 평균 5분에 한 번 바뀌고, 1초에 10명이 봐요. 캐시에 <b>유통기한</b>(TTL)을 얼마로 적을까요?</p>`,
       c:S=>{ const t=TTLS[S.ttl]; return ctl(range("유통기한","ttl",S.ttl,0,5,1,t<60?t+"초":t<3600?t/60+"분":"1시간","5초","1시간"))+`<p>${S.ttl<2?`창고로 가는 건 <b>${(miss(t)*100).toFixed(1)}%</b>뿐인데, 옛 가격을 보는 사람은 ${pct(stale(t))}예요. 5초만 둬도 큰 도움이 되네요.`:S.ttl===2?`100명 중 ${Math.round(stale(t)*100)}명쯤 옛 가격을 봐요. 이 정도가 괜찮은지는 <b>무엇을 보여 주느냐</b>에 달려 있어요.`:`<b>${pct(stale(t))}</b>가 옛 가격을 봐요. 창고는 이미 충분히 편해서 더 늘려도 얻는 게 적어요.`}</p>`; },
       r:`가격은 짧게, 가게 소개 글은 길게 둬요. 절대 틀리면 안 되는 재고와 잔액은 창고에서 직접 확인해요.`,
       scene:S=>{ const t=TTLS[S.ttl], c=part("chip","cache",-190,0), k=part("clock","ck",-190,-120,{t:Math.max(.02,(S.ttl+1)/6.2),w:80,d:80,h:96}), a=part("bar","ms",40,0,{h:4+Math.sqrt(miss(t))*900*.9,m:"violet",grow:1}), b=part("bar","st",220,0,{h:4+stale(t)*190,m:"bad",grow:1}); return {B:[k,c,a,b],L:[under(c,"캐시"),above(a,"창고로 "+(miss(t)*100).toFixed(t>60?2:1)+"%"),under(b,"옛 가격 "+pct(stale(t)),{tone:"bad"})],V:[[220,0,190]]}; },legend:"요청과 가격 바뀜이 제멋대로 일어난다고 보고 공식으로 계산했어요."},
      {n:"고칠 때",k:"직접 해보기",h:"가격이 올랐어요. 캐시는요?",legend:EX,
       b:`<p>떡볶이가 5,000원에서 <b>6,000원</b>이 됐어요. 창고와 캐시, 두 곳에 값이 있으니 어떻게 고칠지 정해야 해요.</p>`,
       c:S=>ctl(picks("어떻게 고칠까요?","how",HOW.map(h=>h[0]),S.how))+`<p>${HOW[S.how][1]}</p>`,
       r:`컴퓨터 과학에서 유난히 어렵다고 꼽히는 두 가지가 ‘이름 짓기’와 ‘캐시 비우기’라는 농담이 있을 정도예요.`,
       scene:S=>{ const {u,c,d}=trio(S,{c:S.how===1?{m:"off",text:"빔",icon:0,fs:22}:{text:S.how?"6,000":"5,000",fs:19}}); return {B:[u,c,d],W:[{...link(u,c),flow:go2(1.6)},{...link(c,d,{back:S.how===1}),arrow:S.how===1?1:0,flow:S.how===1?go2(1.6,"acc"):null}],L:[under(u,"사용자"),above(c,["옛 값이 남았어요","지웠어요","새 값이에요"][S.how],{tone:["bad","sun","ok"][S.how]}),above(d,"6,000원",{tone:"ok"}),under(d,"창고")]}; }},
      {n:"우르르",k:"직접 해보기",h:"기한이 끝나는 순간 모두 달려가요",legend:EX,
       b:`<p>1초에 1,000명이 보는 인기 글이에요. 유통기한이 끝난 순간, 창고가 답하는 <b>0.2초</b> 동안 온 사람은 모두 캐시에서 허탕을 쳐요.</p>`,
       c:S=>ctl(picks("어떻게 할까요?","herd",HERD.map(h=>h[0]),S.herd))+`<p>${[`1,000명 × 0.2초 = <b>200명</b>이 같은 걸 물어요. 창고가 느려지면 더 많이 쌓여요.`,"맨 처음 온 한 사람만 창고에 다녀오고, 나머지는 잠깐 기다리거나 옛 값을 봐요.","기한이 끝나기 전에 뒤에서 조용히 새로 채워요. 아무도 기다리지 않아요."][S.herd]}</p>`,
       r:`이 현상을 캐시 스탬피드라고 해요. 여러 값의 기한이 똑같은 때 끝나지 않게 조금씩 다르게 주는 것도 좋은 방법이에요.`,
       scene:S=>{ const u=part("crowd","user",-330,0,{w:150,d:130,n:12}), c=part("chip","cache",-90,0,S.herd===2?{}:{m:"off"}), d=part("db","db",250,0,{st:S.herd?"ok":"bad",w:110,d:110,h:100}), n=S.herd===0?10:S.herd===1?1:0, q=seq(n,i=>part("person","p"+i,30+(i%5)*32,-26+Math.floor(i/5)*50,{w:30,d:30,h:46,m:i%2?"sun":"acc",delay:i*30})); return {B:[u,c,...q,d],W:[link(u,c),link(c,d)],L:[under(u,"초당 1,000명"),above(c,S.herd===2?"미리 채웠어요":"기한 끝",{tone:S.herd===2?"ok":"mute"}),above(d,S.herd?"편안해요":"질문 200개!",{tone:S.herd?"ok":"bad"}),under(d,"창고")]}; }}
    ]};
})();

const CDN=(()=>{
  // 서울에서 직선거리(km, 어림). 광섬유 속 빛은 1초에 약 20만 km
  const CITY=[["부산",325],["도쿄",1150],["싱가포르",4670],["런던",8860],["뉴욕",11050]], rtt=k=>2*k/200;
  const WHAT=[["로고 사진",1,"모두에게 똑같고 거의 안 바뀌어요. <b>거점에 두기 딱 좋아요.</b>"],["동영상",1,"크고, 많은 사람이 같은 걸 봐요. 거점에 두면 효과가 가장 커요."],["내 장바구니",0,"사람마다 달라요. 거점에 두었다가 <b>남에게 보이면 큰일</b>이에요."],["뉴스 첫 화면",1,"모두에게 같지만 자주 바뀌어요. 1분처럼 <b>짧은 기한</b>을 주면 돼요."]];
  const ORG=10000;
  return {id:"cdn",title:"가까운 곳에서 주기",sub:"빛의 속도는 못 바꿔요. 대신 답을 사람 곁에 옮겨 둬요.",legend:EX,key:"CDN 엣지 거점 purge 광섬유",
    init:()=>({step:0,city:4,n:0,what:0,way:0,hit:90}), enter:S=>{ S.n=0; },
    acts:{ask:S=>{ S.n++; }, clear:S=>{ S.n=0; }},
    goals:[["거리가 만드는 최소 시간",0],["거점이 답하는 방법",1],["맡겨도 되는 것",2],["새 파일로 바꾸는 요령",3],["원래 서버가 편해지는 정도",4]],
    hud:S=>{ const s=S.step; if(s===0) return [["서울에서",num(CITY[S.city][1])+"km",0],["왕복, 아무리 빨라도",ms(rtt(CITY[S.city][1])),1]]; if(s===1) return [["요청",S.n+"번",0],["이번에 걸린 시간",!S.n?"–":S.n===1?"210ms":"10ms",1]]; if(s===2) return [["거점에 두기",WHAT[S.what][1]?"좋아요":"안 돼요",1]]; if(s===3) return [["파일 이름",S.way?"app.v2.js":"app.js",1]]; return [["모두",`초당 ${num(ORG)}번`,0],["원래 서버로",`초당 ${num(ORG*(100-S.hit)/100)}번`,1]]; },
    steps:[
      {n:"거리",k:"직접 해보기",h:"빛도 시간이 걸려요",legend:"직선거리로 어림한 값이에요. 실제 케이블은 더 길어요.",
       b:`<p>인터넷 신호는 광섬유 속을 1초에 약 <b>20만 km</b> 달려요. 서울의 서버까지 다녀오는 시간은 아무리 좋은 서버라도 이보다 짧을 수 없어요.</p>`,
       c:S=>ctl(picks("보는 사람은 어디에?","city",CITY.map(c=>c[0]),S.city))+`<p>${num(CITY[S.city][1])}km × 2 ÷ 20만 km = <b>${ms(rtt(CITY[S.city][1]))}</b></p><p>${S.city>2?`연결하고 답을 받기까지 세 번 왕복하면 ${ms(rtt(CITY[S.city][1])*3)}예요. 길을 돌아가니 실제로는 더 걸려요.`:"가까우면 거리는 걱정거리가 아니에요."}</p>`,
       scene:S=>{ const k=CITY[S.city][1]/11050, a=part("server","srv",-250,0,{m:"acc"}), b=part("laptop","me",-60+k*320,0,{w:96,d:72,h:74}); return {B:[a,b],L:[under(a,"서울 서버"),under(b,CITY[S.city][0]),{id:"d",x:(-250-60+k*320)/2+20,y:-50,z:0,dy:-34,text:num(CITY[S.city][1])+"km",tone:"sun"}],W:[{...link(a,b),flow:{n:2,dur:.8+k*3,tone:"sun"}}],V:[[270,0,0]]}; }},
      {n:"거점",k:"직접 해보기",h:"처음 한 번만 멀리 다녀와요",
       b:`<p>세계 곳곳의 거점에 답을 복사해 두는 서비스가 <b>CDN</b>이에요. 뉴욕 사람은 뉴욕 거점에 물어요.</p>`,
       c:S=>ctl(act("ask",S.n?"다른 뉴욕 사람도 보기":"뉴욕에서 처음 보기")+act("clear","거점 비우기",1))+`<p>${!S.n?"거점은 아직 비어 있어요.":S.n===1?"거점에 없어서 서울까지 다녀왔어요. <b>210ms</b>. 오는 길에 거점에도 한 부 남겼어요.":`거점에 있어서 <b>10ms</b> 만에 받았어요. 서울 서버는 이 요청이 있었는지도 몰라요.`}</p>`,
       scene:S=>{ const a=part("server","srv",-290,0,{m:"acc"}), g=part("globe","gl",-90,-170,{w:80,d:80,h:104}), e=part("edge","ed",70,0,{m:S.n?"sun":"acc",w:104,d:84,h:104}), v=[-1,0,1].map(i=>part("person","p"+i,270,i*70,{m:["sun","acc","violet"][i+1],h:54})); return {B:[g,a,e,...v],L:[under(a,"서울 원래 서버"),above(e,S.n?"복사본 있음":"비어 있음",{tone:S.n?"ok":"mute"}),under(e,"뉴욕 거점"),under(v[2],"뉴욕 사람들")],W:[{...link(e,a),flow:S.n===1?go2(2.2,"bad"):null},...v.map((p,i)=>({...link(e,p,{at:175}),flow:S.n&&(S.n-1)%3===i?go2(.9,"green"):null}))]}; }},
      {n:"무엇을 맡길까",k:"직접 해보기",h:"모두에게 같은 것만 맡겨요",
       b:`<p>거점은 누가 물었는지 따지지 않고 <b>같은 답</b>을 줘요. 그래서 맡길 것을 잘 골라야 해요.</p>`,
       c:S=>ctl(picks("맡겨도 될까요?","what",WHAT.map(w=>w[0]),S.what))+`<p>${WHAT[S.what][2]}</p>`,
       r:`서버는 답에 ‘Cache-Control’이라는 쪽지를 붙여 얼마나 두어도 되는지 알려 줘요. 나만 보는 화면에는 private이나 no-store를 적어요.`,
       scene:S=>{ const ok=WHAT[S.what][1], e=part("edge","ed",130,0,{w:120,d:96,h:120,st:ok?"ok":"off"}), it=S.what===2?part("pack","it",-160,0,{w:62,d:56,h:46,m:"bad"}):S.what===3?part("doc","it",-160,0,{w:62,d:24,h:80}):part("monitor","it",-160,0,{icon:S.what?"play":"photo"}); return {B:[it,e],L:[above(it,WHAT[S.what][0],{tone:"sun"}),above(e,ok?"맡아 둘게요":"맡을 수 없어요",{tone:ok?"ok":"bad"}),under(e,"거점")],W:[{...link(it,e),tone:ok?"road":"cut",arrow:ok}]}; }},
      {n:"새 파일로",k:"직접 해보기",h:"거점의 옛 파일을 어떻게 바꿀까요?",
       b:`<p>프로그램을 고쳤는데 수백 곳의 거점과 사람들의 브라우저에 <b>옛 파일</b>이 남아 있어요.</p>`,
       c:S=>ctl(picks("방법","way",["지우라고 알리기","이름을 새로 짓기"],S.way))+`<p>${S.way?"<b>이름이 다르면 다른 파일</b>이에요. app.v2.js를 처음 찾는 순간 새 파일이 퍼져요. 옛 화면을 보던 사람도 깨지지 않아요.":"모든 거점에 “app.js를 지워 주세요” 하고 알려요. 하지만 <b>사람들 브라우저</b>에 남은 파일까지는 지울 수 없어요."}</p>`,
       r:`그래서 app.3f2a9c.js처럼 내용으로 만든 이름을 붙이고 1년씩 맡기는 방법을 많이 써요.`,
       scene:S=>{ const a=part("server","srv",-260,0,{m:"acc"}), es=[-1,0,1].map(i=>part("edge","e"+i,0,i*140,{w:96,d:76,h:92,m:"acc"})), me=part("laptop","me",240,0,{ui:S.way?"web":"err"}); return {B:[a,...es,me],L:[under(a,"새 파일"),...es.map((e,i)=>above(e,S.way?"v2":"지움",{tone:S.way?"ok":"sun"})),above(me,S.way?"새 화면":"옛 파일이 남았어요",{tone:S.way?"ok":"bad"})],W:[...es.map(e=>({...link(a,e,{at:-150}),flow:go2(1.8,S.way?"green":"sun",1)})),...es.map(e=>link(e,me,{at:130}))]}; }},
      {n:"편해진 서버",k:"직접 해보기",h:"원래 서버는 얼마나 편해질까요?",
       b:`<p>전 세계에서 초당 10,000번 와요. 거점이 답하는 비율이 오르면 원래 서버로 가는 요청이 <b>뚝뚝</b> 줄어요.</p>`,
       c:S=>ctl(range("거점이 답하는 비율","hit",S.hit,0,99,1,S.hit+"%","모두 서버로","거의 거점에서"))+`<p>원래 서버는 초당 <b>${num(ORG*(100-S.hit)/100)}번</b>만 받아요. ${S.hit>=95?"95%에서 99%로 조금 오른 것 같지만, 서버가 할 일은 5분의 1이 돼요.":S.hit>=50?"더 올려 보세요. 마지막 몇 %가 큰 차이를 만들어요.":"이 정도면 서버가 여전히 바빠요."}</p>`,
       r:`한꺼번에 가짜 요청을 쏟아붓는 공격이 와도, 여러 거점이 나눠 받아 원래 서버를 지켜 주는 데 도움이 돼요.`,
       scene:S=>{ const n=Math.max(1,Math.ceil((100-S.hit)/100*8)), v=seq(8,i=>part("server","s"+i,-260+(i%2)*80,-120+Math.floor(i/2)*84,{w:60,d:54,h:56,n:3,m:"acc",st:i<n?(n>4?"busy":"ok"):"off"})), es=[-1,0,1].map(i=>part("edge","e"+i,130,i*140,{w:96,d:76,h:92,m:"sun"})); return {B:[...v,...es],L:[{id:"o",x:-220,y:-120,z:56,dy:-30,text:`서버 ${n}대면 충분`,tone:n>4?"bad":"ok"},above(es[0],`거점이 ${S.hit}% 답해요`,{tone:"sun"})],W:es.map(e=>({p:[[-130,0,2],[0,0,2],[0,e.y+e.d/2,2],[e.x-9,e.y+e.d/2,2]],tone:"road",flow:go2(S.hit>90?6:S.hit>60?3:1.4,"bad",1)}))}; }}
    ]};
})();
