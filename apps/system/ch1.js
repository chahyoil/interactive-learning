"use strict";
/* ═════════ 1장 기초 ═════════ */
const REQUEST=(()=>{
  const DNS=20, SRV=10, DBT=15, parts=S=>[["주소 찾기",S.keep?0:DNS,"violet"],["연결",S.keep?0:S.rtt,"acc"],["자물쇠",S.keep?0:S.rtt,"green"],["오가기",S.rtt,"sun"],["서버 일",SRV+DBT,"bad"]], sum=S=>parts(S).reduce((a,b)=>a+b[1],0);
  const lap=(o={})=>part("laptop","me",-300,0,o), srv=(o={})=>part("server","srv",60,0,{m:"acc",...o});
  const HAND=[["저 연결하고 싶어요","SYN"],["좋아요, 저도 준비됐어요","SYN-ACK"],["그럼 시작할게요","ACK"]];
  return {id:"request",title:"요청의 여정",sub:"주소를 치고 화면이 뜰 때까지, 눈 깜빡할 사이에 일어나는 일이에요.",legend:EX,key:"DNS TCP TLS HTTP RTT",
    init:()=>({step:0,rtt:50,keep:0,msg:0}), enter:S=>{ S.msg=0; },
    acts:{hand:S=>{ S.msg=(S.msg+1)%4; }},
    goals:[["이름을 주소로 바꾸는 DNS",1],["연결을 맺는 인사",2],["엿보지 못하게 잠그기",3],["서버 안에서 벌어지는 일",5],["가까울수록 빠른 이유",7]],
    hud:S=>{ const s=S.step; return s===7?[["왕복 시간",S.rtt+"ms",0],["화면이 오기까지",sum(S)+"ms",1]]:[["지금까지",[0,DNS,DNS+50,DNS+100,DNS+125,DNS+140,DNS+175][s]+"ms",1],["왕복 한 번","50ms",0]]; },
    steps:[
      {n:"엔터",k:"개념",h:"주소를 치고 엔터를 눌러요",
       b:`<p>주소창에 <b>shop.example</b>을 쳤어요. 가게의 컴퓨터(서버)는 멀리 떨어진 건물에 있어요. 브라우저는 아직 그곳이 어디인지도 몰라요.</p><p>화면이 뜨기까지 이름 찾기, 연결, 잠그기, 부탁하기, 답 받기가 차례로 일어나요.</p>`,
       scene:()=>{ const a=lap({ui:"blank",text:"shop.example",fs:12}), t=part("tower","shop",170,0); return {B:[a,t],L:[under(a,"내 컴퓨터"),under(t,"가게 서버가 있는 곳")],W:[{...link(a,t),tone:""}]}; }},
      {n:"주소 찾기",k:"개념",h:"이름을 숫자 주소로 바꿔요",
       b:`<p>컴퓨터는 이름이 아니라 <b>IP 주소</b>라는 숫자로 서로를 찾아요. 전화번호부처럼 이름을 숫자로 바꿔 주는 곳이 <b>DNS</b>예요.</p><p>“shop.example이 어디예요?” 하고 물으면 “203.0.113.7이에요” 하고 답해요.</p>`,
       r:`한 번 알아낸 주소는 한동안 적어 둬요. 그래서 다음에는 묻지 않고 바로 갈 때가 많아요.`,
       scene:()=>{ const a=lap({ui:"wait"}), d=part("hub","dns",0,-130,{m:"violet",icon:"globe"}); return {B:[a,d],L:[under(a,"내 컴퓨터"),above(d,"203.0.113.7",{tone:"sun"}),under(d,"DNS")],W:[{...link(a,d,{turn:"y",off:-12}),arrow:1,flow:go2(2)},{...link(a,d,{turn:"y",off:14,back:1}),flow:go2(2,"acc")}]}; }},
      {n:"인사",k:"직접 해보기",h:"세 번 인사하고 연결해요",
       b:`<p>주소를 알았으니 연결할 차례예요. 서로 잘 들리는지 <b>세 번</b> 확인해요. 이 약속이 <b>TCP</b>예요.</p>`,
       c:S=>ctl(act("hand",S.msg===3?"처음부터":["첫인사 보내기","답 받기","마지막 인사"][S.msg]))+`<p>${S.msg?`<b>${HAND[S.msg-1][1]}</b> “${HAND[S.msg-1][0]}”`:"눌러서 한 번씩 보내 보세요."}</p><p>${S.msg===3?"마지막 인사는 답을 기다리지 않아요. 그래서 왕복 <b>한 번</b>(50ms)이면 연결돼요.":""}</p>`,
       scene:S=>{ const a=lap({ui:S.msg===3?"web":"wait"}), b=srv(), x=[-235,-90,-90,-90][S.msg]; return {B:[a,b,...(S.msg?[part("mail","msg",x,(S.msg-2)*0,{z:4,m:S.msg===2?"acc":"sun"})]:[])],L:[under(a,"내 컴퓨터"),under(b,"서버"),...(S.msg?[{id:"say",x:-100,y:0,z:36,dy:-26,text:HAND[S.msg-1][1],tone:"sun"}]:[])],W:[{...link(a,b,{back:S.msg===2}),arrow:1}]}; }},
      {n:"잠그기",k:"개념",h:"엿보지 못하게 자물쇠를 걸어요",
       b:`<p>지금까지의 말은 길목에 있는 누구나 엿볼 수 있어요. 그래서 둘만 아는 열쇠를 함께 만들고, 그 뒤의 말은 모두 <b>암호로</b> 바꿔요. 이 약속이 <b>TLS</b>이고, 주소 앞의 https가 그 표시예요.</p><p>서버는 <b>인증서</b>로 “제가 진짜 shop.example이에요”라고 증명해요.</p>`,
       r:`요즘 쓰는 TLS 1.3은 왕복 한 번이면 끝나요. 앞 버전은 두 번이 필요했어요.`,
       scene:()=>{ const a=lap({ui:"lock"}), b=srv(), k=part("safe","lk",-110,0,{w:58,d:50,h:54,z:2}); return {B:[a,k,b],L:[under(a,"내 컴퓨터"),above(k,"둘만 아는 열쇠",{tone:"ok"}),under(b,"서버")],W:[{...link(a,k),flow:go2(1.4,"green")},{...link(k,b),flow:go2(1.4,"green")}]}; }},
      {n:"부탁하기",k:"개념",h:"“첫 화면을 주세요”",
       b:`<p>이제야 진짜 부탁을 해요. <b>HTTP</b>라는 말투로 짧은 편지를 보내요.</p><table class="calc"><tr><td><b>GET /</b></td><td>첫 화면을 주세요</td></tr><tr><td><b>Host</b></td><td>shop.example 가게요</td></tr><tr><td><b>Accept</b></td><td>웹 문서로 주세요</td></tr></table><p>편지가 서버까지 가는 데 왕복 시간의 절반이 걸려요.</p>`,
       scene:()=>{ const a=lap({ui:"wait"}), b=srv(), m=part("mail","msg",-110,0,{z:4,m:"sun"}); return {B:[a,m,b],L:[under(a,"내 컴퓨터"),above(m,"GET /",{tone:"sun"}),under(b,"서버")],W:[{...link(a,b),arrow:1}]}; }},
      {n:"서버 안",k:"개념",h:"서버도 혼자 일하지 않아요",
       b:`<p>안내원(<b>로드 밸런서</b>)이 한가한 서버로 넘겨요. 서버는 상품 목록을 <b>데이터베이스</b>에서 꺼내 화면을 만들어요.</p><p>앞으로 배울 것들은 거의 다 이 안쪽에 있어요. 사람이 늘면 여기부터 막히거든요.</p>`,
       scene:()=>{ const lb=part("hub","lb",-290,0), v=[-1,0,1].map(i=>part("server",i?"s"+i:"srv",-40,i*150,{h:84,m:i?"navy":"acc"})), d=part("db","db",170,0); return {B:[lb,...v,d],L:[under(lb,"로드 밸런서"),{...under(v[2],"서버들")},above(d,"찾는 데 15ms",{tone:"sun"}),under(d,"데이터베이스")],W:[...v.map((s,i)=>({...link(lb,s),flow:i===1?go2(1.2):null})),{...link(v[1],d),flow:go2(1.2)}]}; }},
      {n:"답 받기",k:"개념",h:"답이 오면 화면을 그려요",
       b:`<p>서버가 <b>200 OK</b>와 함께 문서를 돌려줘요. 브라우저는 문서를 읽고, 그 안에 적힌 사진과 글꼴, 프로그램을 <b>다시 여러 번</b> 부탁해요.</p><p>그래서 화면 하나를 여는 데 부탁이 수십 번 오가는 일이 흔해요.</p>`,
       r:`연결은 이미 맺어 두었으니 다시 쓰면 돼요. 새로 인사할 필요가 없어요.`,
       scene:()=>{ const a=lap({ui:"web"}), b=srv(), it=[["doc","white","문서"],["pack","violet","사진"],["pack","sun","글꼴"]].map(([t,m,n],i)=>part(t,"r"+i,-190+i*75,0,{z:4,m,h:t==="doc"?44:28})); return {B:[a,...it,b],L:[under(a,"내 컴퓨터"),...it.map((x,i)=>above(x,["문서","사진","글꼴"][i],{tone:"mute"})),under(b,"서버")],W:[{...link(a,b,{back:1}),arrow:1}]}; }},
      {n:"모두 더하기",k:"직접 해보기",h:"거리가 거의 모든 걸 정해요",
       b:`<p>왕복 시간을 바꿔 보세요. 연결, 자물쇠, 부탁마다 <b>한 번씩 왕복</b>해요.</p>`,
       c:S=>ctl(range("왕복 한 번","rtt",S.rtt,10,200,10,S.rtt+"ms","옆 동네","지구 반대편")+picks("연결","keep",["처음 만남","연결 다시 쓰기"],S.keep))+`<p>${S.keep?`인사와 자물쇠를 건너뛰어 <b>${sum(S)}ms</b>예요. 처음보다 ${2*S.rtt+DNS}ms 빨라요.`:`모두 <b>${sum(S)}ms</b>. 그중 ${Math.round(3*S.rtt/sum(S)*100)}%가 길에서 보낸 시간이에요.`}</p>`,
       r:`서버를 두 배 빠르게 해도 먼 곳의 사람에게는 티가 잘 안 나요. 그래서 연결을 다시 쓰고, 가까운 곳에 답을 둬요.`,
       scene:S=>{ let x=-220; const k=430/(sum(S)+40), B=[], L=[]; parts(S).forEach(([t,v,m],i)=>{ if(!v) return; const w=Math.max(8,v*k); B.push(part("bar","t"+i,x+w/2,-130+i*66,{w,d:46,h:26,m,delay:i*60})); L.push({id:"tl"+i,x:x+w,y:-130+i*66,z:13,dy:0,text:`${t} ${v}ms`,tone:"mute"}); x+=w; });
         return {B,L:L.map(l=>({...l,x:l.x+(textW(l.text,15,700)/2+20)*.6,y:l.y-(textW(l.text,15,700)/2+20)*.6}))}; }}
    ]};
})();

const OVERLOAD=(()=>{
  const CAP=10, SVC=100, LOADS=[50,80,90], resp=u=>SVC/(1-u/100);
  // 서버 한 대 앞에 줄 서는 요청 20,000개
  const sample=memo(u=>{ const r=rng(7), out=[]; let w=0; for(let i=0;i<20000;i++){ const s=expo(r,SVC); out.push(w+s); w=Math.max(0,w+s-expo(r,SVC/(u/100))); } return out; });
  return {id:"overload",title:"지연 시간과 처리량",sub:"빠른 것과 많이 하는 것은 달라요. 줄이 생기면 둘 다 나빠져요.",legend:SIM,key:"latency throughput p99 백분위 사용률",
    init:()=>({step:0,way:0,t:100,w:2,rate:8,q:[],nid:0,sec:0,r:rng(11),u:50,load:1}),
    enter:S=>{ S.q=[]; S.nid=S.sec=0; S.r=rng(11); },
    acts:{tick:S=>{ const k=poisson(S.r,S.rate/2); S.q.splice(0,CAP/2); for(let i=0;i<k;i++) S.q.push(S.nid++); S.sec+=.5; }, clear:S=>{ S.q=[]; S.sec=0; }},
    goals:[["빠르기와 양의 차이",0],["처리량 계산하기",1],["줄이 생기는 때",2],["꽉 차기 전부터 느려지는 이유",3],["평균이 숨기는 것",4]],
    hud:S=>{ const s=S.step; if(s===0) return [["짐 하나가 도착",S.way?"6시간":"1시간",1],["하루에 나르는 짐",S.way?"4,000개":"24개",1]]; if(s===1) return [["처리량",`초당 ${num1(S.w*1000/S.t)}개`,1]];
      if(s===2) return [["지난 시간",S.sec.toFixed(1)+"초",0],["줄 선 요청",S.q.length+"개",1],["마지막 사람 대기",ms(Math.max(0,S.q.length-1)/CAP*1000),1]];
      if(s===3) return [["바쁜 정도",S.u+"%",0],["평균 응답",ms(resp(S.u)),1]];
      const a=sample(LOADS[S.load]); return [["가운데 사람",ms(pickP(a,.5)),0],["평균",ms(mean(a)),0],["100명 중 가장 느린 1명",ms(pick99(a))+" 이상",1]]; },
    steps:[
      {n:"빠르기와 양",k:"직접 해보기",h:"오토바이와 화물차, 누가 빠를까요?",legend:EX,
       b:`<p>짐 하나를 받기까지 걸리는 시간이 <b>지연 시간</b>, 정해진 시간에 끝내는 양이 <b>처리량</b>이에요. 둘은 따로 움직여요.</p>`,
       c:S=>ctl(picks("무엇으로 나를까요?","way",["오토바이","화물차"],S.way))+`<p>${S.way?"화물차는 6시간이나 걸리지만 한 번에 1,000개를 실어요. 하루 네 번이면 4,000개, <b>처리량</b>이 커요.":"오토바이는 1시간이면 와요. <b>지연 시간</b>이 짧지만 한 번에 하나씩, 하루에 24개뿐이에요."}</p>`,
       r:`검색처럼 사람이 기다리는 일은 지연 시간이, 밤새 하는 정산 같은 일은 처리량이 중요해요.`,
       scene:S=>{ const a=part("tower","from",-280,0), b=part("person","to",230,0,{w:46,d:46,h:70}), n=S.way?12:1, B=seq(n,i=>part("pack","g"+i,-60+(i%3)*44-(n>1?44:0),(Math.floor(i/3)%2)*40-20+(n>1?0:20),{z:4+Math.floor(i/6)*29,delay:i*20})); return {B:[a,b,...B],L:[under(a,"창고"),under(b,"받는 사람"),{id:"n",x:-40,y:0,z:n>1?70:40,dy:-26,text:S.way?"한 번에 1,000개":"한 번에 1개",tone:"sun"}],W:[{...link(a,b),arrow:1}]}; }},
      {n:"처리량",k:"직접 해보기",h:"1초에 몇 개나 할 수 있을까요?",
       b:`<p>한 일꾼이 요청 하나에 100ms를 쓰면 1초에 10개를 끝내요. 이 수가 처리량이에요.</p>`,
       c:S=>ctl(range("요청 하나에 걸리는 시간","t",S.t,20,500,20,S.t+"ms","짧게","길게")+range("동시에 일하는 일꾼","w",S.w,1,8,1,S.w+"명","1명","8명"))+`<p>일꾼 ${S.w}명 × (1,000 ÷ ${S.t}) = <b>초당 ${num1(S.w*1000/S.t)}개</b></p><p>요청을 빨리 끝내거나 일꾼을 늘리면 처리량이 늘어요.</p>`,
       scene:S=>{ const cap=S.w*1000/S.t, B=seq(8,i=>part("server","wk"+i,-190+(i%4)*92,-50+Math.floor(i/4)*110,{w:64,d:56,h:62,n:3,st:i<S.w?"ok":"off",m:"acc"})), c=part("bar","cap",240,5,{h:8+cap*.5,m:"sun",grow:1}); return {B:[...B,c],L:[above(c,`초당 ${num1(cap)}개`,{tone:"sun"})]}; }},
      {n:"줄 서기",k:"직접 해보기",h:"더 많이 오면 줄이 생겨요",
       b:`<p>이 서버는 <b>초당 10개</b>까지 할 수 있어요. 요청을 흘려보내고, 들어오는 양을 바꿔 보세요.</p>`,
       c:S=>ctl(range("들어오는 요청","rate",S.rate,2,20,1,`초당 ${S.rate}개`,"한산","몰림")+playBtn("tick","흘려보내기",500)+act("clear","줄 비우기",1))+`<p>${S.rate>CAP?"들어오는 게 나가는 것보다 많아서 줄이 <b>끝없이</b> 길어져요.":S.rate===CAP?"딱 맞아 보여도, 요청은 고르게 오지 않아서 줄이 잘 줄지 않아요.":"가끔 몰려서 줄이 생겨도 금방 다시 줄어들어요."}</p>`,
       scene:S=>{ const s=part("server","srv",215,0,{st:S.q.length>40?"bad":S.q.length>10?"busy":"ok",m:"acc"}), B=S.q.slice(0,40).map((id,i)=>part("pack","rq"+id,125-(i%10)*42,-63+Math.floor(i/10)*42,{w:32,d:30,h:22,m:i<5?"sun":"card"})), more=S.q.length-40;
         return {B:[s,...B],L:[above(s,"초당 10개 처리",{tone:"mute"}),...(more>0?[{id:"more",x:-260,y:100,z:0,dy:34,text:`뒤에 ${more}개 더`,tone:"bad"}]:[])],V:[[-270,-80,0],[-270,90,0]]}; }},
      {n:"바쁜 정도",k:"직접 해보기",h:"꽉 차기 전부터 느려져요",
       b:`<p>서버가 쉬지 않고 일하는 시간의 비율을 <b>사용률</b>이라고 해요. 막대는 사용률마다 평균 응답 시간이에요.</p>`,
       c:S=>ctl(range("사용률","u",S.u,10,95,5,S.u+"%","여유","꽉 참"))+`<p>${S.u<=50?"절반쯤 바쁠 때는 기다림이 짧아요.":S.u<85?"슬슬 느려져요. 조금만 몰려도 줄이 생겨요.":"여기부터는 사용률이 조금만 올라도 응답 시간이 껑충 뛰어요."}</p><p>혼자면 100ms인 일이 지금은 평균 <b>${ms(resp(S.u))}</b> 걸려요.</p>`,
       r:`그래서 서버는 100%를 채워 쓰지 않고 여유를 남겨 둬요. 이 그래프는 요청이 제멋대로 오는 서버 한 대(M/M/1 모형)의 공식이에요.`,
       scene:S=>{ const us=seq(18,i=>10+i*5), B=chart(us.map(resp),{sp:32,w:26,unit:.12,id:"u",tone:i=>us[i]===S.u?"sun":us[i]>80?"bad":"acc"}), b=B[us.indexOf(S.u)]; return {B,L:[above(b,`${S.u}% → ${ms(resp(S.u))}`,{tone:"sun"})]}; }},
      {n:"느린 1%",k:"직접 해보기",h:"평균은 가장 힘든 사람을 숨겨요",
       b:`<p>요청 20,000개를 흘려 보고 응답 시간별로 쌓았어요. 왼쪽이 빠른 요청, 오른쪽이 느린 요청이에요.</p>`,
       c:S=>{ const a=sample(LOADS[S.load]); return ctl(picks("서버가 얼마나 바쁜가요?","load",LOADS.map(v=>v+"%"),S.load))+`<p>평균은 ${ms(mean(a))}인데, 100명 중 1명은 <b>${ms(pick99(a))}</b> 넘게 기다려요. 평균의 ${(pick99(a)/mean(a)).toFixed(1)}배예요.</p>`; },
       r:`이 값을 p99라고 불러요. 한 화면에서 요청을 여러 개 보내면 그중 하나가 느릴 가능성이 커져서, 많은 팀이 평균 대신 p99를 지켜봐요.`,
       scene:S=>{ const a=sample(LOADS[S.load]), p=pick99(a), m=mean(a), w=p/9, n=Array(12).fill(0); a.forEach(v=>n[Math.min(11,Math.floor(v/w))]++); const mx=Math.max(...n), at=v=>Math.min(11,Math.floor(v/w+1e-9));
         const B=chart(n,{sp:46,w:38,d:70,unit:170/mx,id:"h",tone:i=>i>=at(p)?"bad":i===at(m)?"sun":"acc"});
         return {B,L:[above(B[at(m)],`평균 ${ms(m)}`,{tone:"sun"}),above(B[at(p)],`느린 1%: ${ms(p)} 이상`,{tone:"bad",dy:-34})]}; }}
    ]};
})();

const ESTIMATE=(()=>{
  const DAU=[1e4,1e5,1e6,1e7,1e8], DAY=86400, PEAK=3, RCAP=1000;
  const qps=S=>DAU[S.dau]*S.per/DAY, peak=S=>qps(S)*PEAK, SIZES=[[1e3,"글 1KB"],[3e5,"사진 300KB"],[5e7,"동영상 50MB"]], store=S=>DAU[S.dau]*.1*SIZES[S.kind][0], flowB=S=>peak(S)*SIZES[S.kind][0]*8;
  const LAD=[["메모리",1e-4],["SSD에서 읽기",.1],["같은 건물 왕복",.5],["하드디스크",10],["대륙 사이 왕복",150]];
  const human=v=>{ const s=v/1e-4; return s<60?num(s)+"초":s<3600?num(s/60)+"분":s<86400?num1(s/3600)+"시간":num(s/86400)+"일"; };
  const bits=v=>v>=1e12?num1(v/1e12)+"Tbps":v>=1e9?num1(v/1e9)+"Gbps":v>=1e6?num1(v/1e6)+"Mbps":num1(v/1e3)+"kbps";
  const users=S=>range("하루에 쓰는 사람","dau",S.dau,0,4,1,big(DAU[S.dau])+"명","1만","1억");
  return {id:"estimate",title:"어림셈",sub:"정확한 숫자가 없어도, 필요한 크기는 미리 짐작할 수 있어요.",legend:EX,key:"DAU QPS 트래픽 용량 산정",
    init:()=>({step:0,dau:2,per:20,kind:1,lad:1}),
    goals:[["하루를 10만 초로 보기",0],["초당 요청 짐작하기",1],["저장 공간과 통신량",2],["서버 수 정하기",4],["컴퓨터의 빠르기 감각",5]],
    hud:S=>{ const s=S.step; if(s===0) return [["하루","86,400초",0],["어림하면","약 10만 초",1]]; if(s===1) return [["평소",`초당 ${big(qps(S))}번`,0],["몰릴 때",`초당 ${big(peak(S))}번`,1]]; if(s===2) return [["하루에 쌓이는 양",bytes(store(S)),0],["1년, 복사본 셋",bytes(store(S)*365*3),1]]; if(s===3) return [["몰릴 때 통신량",bits(flowB(S)),1]]; if(s===4) return [["몰릴 때",`초당 ${big(peak(S))}번`,0],["필요한 서버",num(Math.max(2,Math.ceil(peak(S)/RCAP/.6)))+"대",1]]; return [[LAD[S.lad][0],LAD[S.lad][1]<.01?"100ns":ms(LAD[S.lad][1]),0],["메모리를 1초로 치면",human(LAD[S.lad][1]),1]]; },
    steps:[
      {n:"10만 초",k:"개념",h:"하루는 약 10만 초예요",
       b:`<p>하루는 24 × 60 × 60 = <b>86,400초</b>예요. 외우기 쉽게 <b>10만 초</b>로 봐요. 그러면 나눗셈이 0을 지우는 일이 돼요.</p><p>하루 1,000만 번이면? 1,000만 ÷ 10만 = <b>초당 약 100번</b>. 어림셈은 이렇게 해요.</p>`,
       r:`조금 틀려도 괜찮아요. 서버가 1대인지 100대인지 가리는 게 목적이에요.`,
       scene:()=>{ const c=part("clock","ck",-140,0,{w:110,d:110,h:150,t:.92}), m=part("monitor","mo",110,0,{w:190,h:150,text:"÷ 100,000",fs:26}); return {B:[c,m],L:[under(c,"하루 86,400초"),under(m,"약 10만 초",{tone:"sun"})]}; }},
      {n:"초당 요청",k:"직접 해보기",h:"1초에 몇 번 올까요?",
       b:`<p>쓰는 사람 수에 한 사람이 누르는 횟수를 곱하고 하루로 나눠요. 저녁처럼 몰릴 때는 <b>평소의 세 배</b>로 잡아 볼게요.</p>`,
       c:S=>ctl(users(S)+range("한 사람이 하루에","per",S.per,5,100,5,S.per+"번","가끔","자주"))+`<p>${big(DAU[S.dau])} × ${S.per} ÷ 86,400 = <b>초당 ${big(qps(S))}번</b>. 몰릴 때는 <b>${big(peak(S))}번</b>이에요.</p>`,
       r:`몰리는 배수는 서비스마다 달라요. 표 예매처럼 한순간에 몰리면 수십 배도 돼요.`,
       scene:S=>{ const c=part("crowd","cr",-190,0,{n:4+S.dau*4}), B=chart([.4,.3,.5,.8,1.1,1.3,3,2.2],{x:20,sp:38,w:30,unit:24+S.dau*8,id:"h",tone:i=>i===6?"sun":"acc"}); return {B:[c,...B],L:[under(c,big(DAU[S.dau])+"명"),above(B[6],"저녁에 몰려요",{tone:"sun"})]}; }},
      {n:"저장 공간",k:"직접 해보기",h:"얼마나 쌓일까요?",
       b:`<p>열 명 중 한 명이 하루에 하나씩 올려요. <b>세 벌</b> 복사해 두면 1년에 얼마나 필요할까요?</p>`,
       c:S=>ctl(users(S)+picks("올리는 것","kind",SIZES.map(k=>k[1]),S.kind))+`<p>하루 ${big(DAU[S.dau]*.1)}개 × ${SIZES[S.kind][1].split(" ")[1]} = <b>${bytes(store(S))}</b></p><p>× 365일 × 3벌 = <b>${bytes(store(S)*365*3)}</b></p>`,
       r:`글은 디스크 몇 개로도 오래 버텨요. 사진과 동영상이 들어오면 달라져요.`,
       scene:S=>{ const y=store(S)*365*3, n=Math.max(1,Math.min(15,Math.round((Math.log10(y)-8)*1.7))), B=seq(n,i=>part("db","d"+i,-160+(i%5)*100-Math.floor(i/5)*20,-110+Math.floor(i/5)*110,{w:84,d:84,h:52,n:2,m:"violet",delay:i*30})); return {B,L:[{id:"t",x:40,y:-160,z:60,dy:-34,text:`1년에 ${bytes(y)}`,tone:"sun"}],V:[[-200,-150,0],[300,160,0]]}; }},
      {n:"통신량",k:"직접 해보기",h:"길은 얼마나 넓어야 할까요?",
       b:`<p>요청마다 보내는 크기를 곱하면 <b>통신량</b>이에요. 통신은 비트로 세니 바이트에 8을 곱해요.</p>`,
       c:S=>ctl(users(S)+picks("한 번에 보내는 것","kind",SIZES.map(k=>k[1]),S.kind))+`<p>초당 ${big(peak(S))}번 × ${SIZES[S.kind][1].split(" ")[1]} × 8 = <b>${bits(flowB(S))}</b></p><p>${flowB(S)>1e11?"서버 몇 대의 선으로는 어림없어요. 가까운 거점에 나눠 두는 <b>CDN</b>이 꼭 필요해요.":flowB(S)>1e9?"서버 한 대의 선(보통 1~25Gbps)을 넘보기 시작해요.":"서버 한 대의 선으로도 넉넉해요."}</p>`,
       scene:S=>{ const w=Math.max(6,Math.min(96,(Math.log10(flowB(S))-6)*14)), a=part("server","srv",-230,0,{m:"acc",h:120}), c=part("crowd","cr",220,0,{n:12}), p=part("bar","pipe",-10,0,{w:270,d:w,h:Math.max(5,w*.35),m:w>70?"bad":"sun"}); return {B:[a,p,c],L:[under(a,"서버"),above(p,bits(flowB(S)),{tone:w>70?"bad":"sun"}),under(c,"사용자")]}; }},
      {n:"서버 수",k:"직접 해보기",h:"그래서 몇 대면 될까요?",
       b:`<p>한 대가 초당 1,000번을 버틴다고 해요. 60%까지만 채우고, 고장에 대비해 <b>적어도 두 대</b>는 둬요.</p>`,
       c:S=>{ const n=Math.max(2,Math.ceil(peak(S)/RCAP/.6)); return ctl(users(S)+range("한 사람이 하루에","per",S.per,5,100,5,S.per+"번","가끔","자주"))+`<p>${big(peak(S))} ÷ (1,000 × 0.6) → <b>${num(n)}대</b></p><p>${n<=2?"생각보다 적죠? 작은 서비스는 서버 두 대로도 충분해요.":n<60?"여기부터는 나눠 주는 방법과 데이터베이스가 고민거리예요.":"이 정도면 여러 지역에 나눠 두는 걸 생각할 때예요."}</p>`; },
       scene:S=>{ const n=Math.max(2,Math.ceil(peak(S)/RCAP/.6)), k=Math.min(18,n), B=seq(k,i=>part("server","s"+i,-210+(i%6)*84,-90+Math.floor(i/6)*96,{w:62,d:56,h:58,n:3,m:"acc",delay:i*25})); return {B,L:[{id:"t",x:0,y:-110,z:70,dy:-36,text:n>k?`모두 ${num(n)}대 (${k}대만 그렸어요)`:`${n}대`,tone:"sun"}],V:[[-250,-130,0],[250,140,0]]}; }},
      {n:"빠르기 감각",k:"직접 해보기",h:"메모리를 1초라고 해 볼까요?",
       b:`<p>컴퓨터의 시간은 너무 짧아서 감이 안 와요. 메모리에서 읽는 시간(약 100ns)을 <b>1초</b>로 늘려서 견줘 봐요.</p>`,
       c:S=>ctl(picks("무엇을 할까요?","lad",LAD.map(l=>l[0]),S.lad))+`<p>${josa(LAD[S.lad][0],"은","는")} <b>${human(LAD[S.lad][1])}</b>처럼 느껴져요.</p><p>${["책상 위의 메모를 보는 정도예요.","잠깐 다녀오는 일이에요.","옆 건물에 심부름을 다녀와요.","하루를 꼬박 넘겨 기다려요.","편지를 부치고 답장을 기다리는 셈이에요."][S.lad]}</p>`,
       r:`장비마다 값이 달라요. 자릿수만 기억해 두면 어디가 느린지 바로 짐작할 수 있어요.`,
       scene:S=>{ const B=chart(LAD.map(l=>Math.log10(l[1]/1e-4)+.35),{sp:98,w:66,d:66,unit:27,id:"l",tone:i=>i===S.lad?"sun":"acc"}); return {B,L:B.map((b,i)=>above(b,LAD[i][1]<.01?"100ns":ms(LAD[i][1]),{tone:i===S.lad?"sun":"mute"})).concat({...under(B[S.lad],LAD[S.lad][0],{tone:""})})}; },legend:"막대 높이는 한 칸에 10배씩 커지는 눈금(로그)으로 그렸어요."}
    ]};
})();
