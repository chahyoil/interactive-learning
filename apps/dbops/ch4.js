"use strict";
/* ═════════ 4장 장애와 감시 ═════════ */

/* 새 부품 1: 표의 한 쪽(페이지). n칸 중 dead칸은 죽은 줄, free칸은 빈자리예요. */
ART.dbops4Page=(w,d,h,o)=>{ const n=o.n||20, c=o.cols||5, r=Math.ceil(n/c), dead=o.dead||0, free=o.free||0; let s=cube(0,0,0,w,d,h,MAT.white);
  for(let i=0;i<n;i++){ const x=6+(i%c)*(w-12)/c, y=6+Math.floor(i/c)*(d-12)/r, cw=(w-12)/c-4, cd=(d-12)/r-4;
    if(i>=n-free) s+=onT(x,y,cw,cd,h,"none",'class="dash"');
    else { const gone=i<dead; s+=cube(x,y,h,cw,cd,7,gone?MAT.off:MAT.green); if(gone) s+=ico("x","S",x+cw/2,y+cd/2,h+7,Math.min(cw,cd)*.9,"#c4463a",3.5); } }
  return s; };
SIZE.dbops4Page=[150,120,12];

/* 새 부품 2: 그래프 화면. vals(0~1) 꺾은선, limit(0~1) 경보선, marks=[[칸,진짜인가]] */
ART.dbops4Graph=(w,d,h,o)=>{ const Y=d, v=o.vals||[], N=Math.max(1,v.length-1), X=i=>w*.05+w*.9*i/N, Z=q=>h*.1+h*.8*Math.max(0,Math.min(1,q));
  let s=cube(0,0,0,w,d,h,MAT.navy)+onF(w*.025,h*.04,w*.95,h*.92,Y,"#101a30");
  for(let i=1;i<4;i++) s+=line([[w*.05,Y,Z(i/4)],[w*.95,Y,Z(i/4)]],"rgba(255,255,255,.12)",1);
  if(v.length) s+=line(v.map((q,i)=>[X(i),Y,Z(q)]),"#5fe08a",2.2);
  if(o.limit!==undefined) s+=line([[w*.05,Y,Z(o.limit)],[w*.95,Y,Z(o.limit)]],"#ff6b57",2.4,'stroke-dasharray="7 6"');
  for(const [i,real] of o.marks||[]) s+=disc(X(i),Y,h*.93,5,real?"#5fe08a":"#ffc94d");
  return s; };
SIZE.dbops4Graph=[380,24,210];

const FAILOVER=(()=>{
  const REP=["A","B","C"], POS=[970,995,940], TOP=1000;
  const IV=[1,2,5,10], FAILS=[1,2,3,5], WPS=200, LAG=[.1,.5,2,10,60];
  // 30일 동안 네트워크가 600번 잠깐 끊겨요. 끊긴 시간이 판단 시간보다 길면 헛되이 전환해요.
  const blips=(()=>{ const r=rng(11); return seq(600,()=>expo(r,2.5)); })(), falses=t=>blips.filter(b=>b>t).length;
  const app=(o={})=>part("laptop","app",-320,0,{w:96,d:72,h:74,...o});
  const pri=(o={})=>part("db","pri",-90,0,{m:"acc",text:"주",...o});
  const rep=(i,o={})=>part("db","r"+i,160,(i-1)*165,{text:REP[i],...o});
  const WAY=[["앱 설정을 고쳐 다시 배포",300],["DNS 이름이 새 주를 가리키게",60],["프록시가 새 주로 보내게",2]];
  const WHO=[["낮",5],["새벽",20]], auto=10+20+5, manual=S=>10+WHO[S.who][1]*60+20+60;
  const span=s=>s>=60?`${Math.floor(s/60)}분${s%60?" "+s%60+"초":""}`:s+"초";
  return {id:"failover",title:"장애 조치",sub:"주가 죽으면 복제본 하나를 새 주로 올려요.",legend:EX,key:"failover 페일오버 승격 promote 헬스 체크 프록시 RPO",
    init:()=>({step:0,dead:0,iv:2,f:2,pick:-1,lag:2,sync:0,way:0,who:1,back:0}), enter:S=>{ S.dead=0; S.pick=-1; S.back=0; },
    acts:{kill:S=>{ S.dead=S.dead?0:1; }},
    goals:[["주가 멈추면 생기는 일",0],["죽었다고 판단하기",1],["새 주 고르기와 잃는 쓰기",2],["앱이 새 주를 찾는 법",4],["돌아온 옛 주 다루기",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["쓰기",S.dead?"안 돼요":"돼요",1],["읽기",S.dead?"복제본은 돼요":"돼요",0]];
      if(s===1) return [["판단까지",IV[S.iv]*FAILS[S.f]+"초",1],["헛된 전환 (30일)",falses(IV[S.iv]*FAILS[S.f])+"번",1]];
      if(s===2) return [["옛 주의 마지막 번호",num(TOP),0],["잃는 쓰기",S.pick<0?"–":TOP-POS[S.pick]+"개",1]];
      if(s===3) return [["잃을 수 있는 쓰기",S.sync?"0개":"약 "+num(WPS*LAG[S.lag])+"개",1]];
      if(s===4) return [["연결이 돌아오기까지","길면 "+span(WAY[S.way][1]),1]];
      if(s===5) return [["자동",span(auto),0],["수동",span(manual(S)),1]];
      return [["주 노릇 하는 서버",S.back===1?"2대":"1대",1]]; },
    steps:[
      {n:"멈추면",k:"직접 해보기",h:"주를 꺼 볼게요",
       b:`<p>쓰기를 받는 서버는 <b>주</b> 하나예요. 복제본 셋은 주를 따라 베껴요. 주가 갑자기 멈추면 어떻게 될까요?</p>`,
       c:S=>ctl(act("kill",S.dead?"주 다시 켜기":"주 끄기"))+`<p>${S.dead?"새 주문을 저장할 곳이 없어요. 복제본 하나를 주로 올려야 해요. 이게 <b>장애 조치</b>예요.":"쓰기는 주로 가고, 주의 변경이 복제본으로 흘러요."}</p>`,
       r:`복제본은 그냥 두면 읽기 전용이에요. 올리는 일(승격)은 사람이나 도구가 해야 해요.`,
       scene:S=>{ const a=app({ui:S.dead?"err":"web"}), p=pri({st:S.dead?"off":"ok"}), v=[0,1,2].map(i=>rep(i)); return {B:[a,p,...v],L:[under(a,"앱"),above(p,S.dead?"멈춤":"주",{tone:S.dead?"bad":"sun"}),...v.map((x,i)=>under(x,"복제본 "+REP[i]))],W:[{...link(a,p),flow:S.dead?null:go2()},...v.map(x=>({...link(p,x,{at:40}),flow:S.dead?null:go2(2,"acc",1)}))]}; }},
      {n:"알아채기",k:"직접 해보기",h:"정말 죽은 걸까요?",legend:SIM,
       b:`<p>안부를 물어(<b>헬스 체크</b>) 잇달아 답이 없으면 죽었다고 봐요.</p>`,
       c:S=>{ const t=IV[S.iv]*FAILS[S.f], n=falses(t); return ctl(range("안부를 묻는 간격","iv",S.iv,0,3,1,IV[S.iv]+"초","자주","드물게")+range("몇 번 실패하면","f",S.f,0,3,1,FAILS[S.f]+"번","성급","신중"))+`<p>${n>50?`잠깐 끊긴 것까지 장애로 봐서 <b>${n}번</b>이나 헛되이 바꿔요.`:n>0?`헛된 전환은 <b>${n}번</b>이에요. 대신 ${t}초 넘게 기다려야 알아채요.`:`헛된 전환은 없었지만 진짜 고장도 <b>${t}초</b> 뒤에야 알아요.`}</p>`; },
       r:`감시 쪽 선만 끊겨도 죽었다고 볼 수 있어요. 여러 곳에서 봐요.`,
       scene:S=>{ const t=IV[S.iv]*FAILS[S.f], m=part("monitor","mon",-190,0,{icon:"heart"}), p=pri(), c=part("clock","ck",120,-110,{t:Math.min(.97,t/50)}); p.x=70; return {B:[m,p,c],L:[under(m,"감시 도구"),under(p,"주"),above(c,`${t}초 뒤 판단`,{tone:"sun"})],W:[{...link(m,p),flow:go2(IV[S.iv]/2+.5,"sun",1)}]}; }},
      {n:"새 주 고르기",k:"직접 해보기",h:"어느 복제본을 올릴까요?",
       b:`<p>변경 기록에는 차례대로 <b>로그 번호</b>가 붙어요. 주는 1,000번까지 썼어요. 복제본마다 받은 곳이 달라요.</p>`,
       c:S=>ctl(picks("새 주로 올릴 복제본","pick",REP.map((t,i)=>`${t} · ${POS[i]}번`),S.pick))+`<p>${S.pick<0?"하나를 골라 보세요.":S.pick===1?"<b>가장 많이 받은</b> B가 맞아요. 그래도 996~1,000번의 5개는 없어요.":`${REP[S.pick]}를 올리면 ${TOP-POS[S.pick]}개를 잃어요. B가 가진 <b>${995-POS[S.pick]}개</b>까지 버려져요.`}</p>`,
       r:`PostgreSQL은 LSN, MySQL은 GTID나 binlog 위치를 견줘서 가장 앞선 곳을 골라요.`,
       scene:S=>{ const v=[0,1,2].map(i=>rep(i,{m:S.pick===i?"acc":"violet"})), p=pri({st:"off"}), B=POS.map((q,i)=>({...part("bar","g"+i,330,(i-1)*165,{h:(q-900)*1.4,w:44,d:44,m:i===S.pick?"sun":"steel",grow:1})})); return {B:[p,...v,...B],L:[above(p,"옛 주 · 1,000번",{tone:"bad"}),...v.map((x,i)=>under(x,(i===S.pick?"새 주 ":"복제본 ")+REP[i]+" · "+POS[i]+"번",{tone:i===S.pick?"sun":"mute"}))]}; }},
      {n:"잃는 쓰기",k:"직접 해보기",h:"비동기면 끝부분이 사라져요",legend:SIM,
       b:`<p><b>비동기 복제</b>는 복제본을 안 기다리고 확정해요. 초당 200개를 쓴다고 해요.</p>`,
       c:S=>ctl(range("복제 지연","lag",S.lag,0,4,1,LAG[S.lag]+"초","짧게","길게")+picks("복제 방식","sync",["비동기","동기"],S.sync))+`<p>${S.sync?"<b>받은 복제본</b>을 올리면 확정한 쓰기는 남아요.":`200 × ${LAG[S.lag]}초 = 약 <b>${num(WPS*LAG[S.lag])}개</b>`}</p>`,
       r:`잃어도 되는 양의 목표를 RPO라고 해요. 동기 방식은 쓰기가 느려져요.`,
       scene:S=>{ const lost=S.sync?0:WPS*LAG[S.lag], n=lost?Math.min(8,Math.max(1,Math.round(Math.log10(lost)*1.8))):0, p=pri({st:"off"}), r=rep(1,{text:"B"}), B=seq(n,i=>part("pack","k"+i,-30+(i%4)*48,-35+Math.floor(i/4)*70,{m:"bad",delay:i*30})); p.x=-240; r.x=200; return {B:[p,r,...B],L:[under(p,"멈춘 옛 주"),under(r,"새 주"),{id:"t",x:40,y:0,z:60,dy:-46,text:lost?`못 건너간 쓰기 약 ${num(lost)}개`:"못 건너간 확정 쓰기 없음",tone:lost?"bad":"ok"}],V:[[-60,-80,0],[160,80,0]]}; }},
      {n:"새 주 찾기",k:"직접 해보기",h:"앱은 새 주를 어떻게 알까요?",
       b:`<p>새 주를 올려도 앱이 옛 주소로 가면 소용없어요. 길을 바꾸는 방법을 골라 보세요.</p>`,
       c:S=>ctl(picks("바꾸는 방법","way",["앱 설정","DNS 이름","프록시"],S.way))+`<p>${WAY[S.way][0]} 해요. 예시로 <b>${span(WAY[S.way][1])}</b>쯤 걸려요. ${["앱 서버가 많으면 빠뜨리기도 해요.","앱이 옛 주소를 잠시 기억해서 늦어져요.","앱은 늘 같은 주소만 알면 돼요."][S.way]}</p>`,
       r:`프록시도 멈출 수 있어 두 대 이상 둬요. 접속 주소를 여러 개 적어 두는 방법도 있어요.`,
       scene:S=>{ const a=app(), o=pri({st:"off",text:"옛"}), n=rep(1,{text:"새",m:"acc"}), B=[a,o,n]; o.x=110; o.y=-200; n.x=150; n.y=50;
        const mid=S.way===0?part("doc","mid",-130,0,{w:60,d:24,h:70}):S.way===1?part("globe","mid",-130,0,{w:80,d:80,h:100}):part("hub","mid",-130,0); B.push(mid);
        return {B,L:[under(a,"앱"),above(mid,["설정 파일","DNS","프록시"][S.way],{tone:"sun"}),above(o,"멈춤",{tone:"bad"}),under(n,"새 주")],W:[link(a,mid),{...link(mid,n),flow:go2([3,2,1][S.way])},{...link(mid,o),tone:"mute"}]}; }},
      {n:"자동·수동",k:"직접 해보기",h:"사람이 할까요, 도구가 할까요?",
       b:`<p>알아채는 데 10초, 올리는 데 20초가 든다고 해요. 사람이 하면 깨어나 확인하는 시간이 더 붙어요.</p>`,
       c:S=>ctl(picks("장애가 난 때","who",WHO.map(w=>w[0]),S.who))+`<p>자동은 <b>${span(auto)}</b>, 수동은 알림을 보고 오는 ${WHO[S.who][1]}분이 더해져 <b>${span(manual(S))}</b>이에요.</p>`,
       r:`자동은 빠르지만 잘못 판단하면 일이 커져요. 두 주를 막는 장치와 함께 써요.`,
       scene:S=>{ const k=.16, a=part("bar","ba",-60,0,{w:80,d:70,h:Math.max(8,auto*k),m:"acc",grow:1}), b=part("bar","bm",150,0,{w:80,d:70,h:manual(S)*k,m:"sun",grow:1}), g=part("hub","bot",-230,0,{icon:"gear"}), m=part("person","man",300,0,{w:50,d:50,h:90,m:"violet"}); return {B:[g,a,b,m],L:[above(a,"자동 "+span(auto)),above(b,"수동 "+span(manual(S)),{tone:"sun"}),under(g,"전환 도구"),under(m,"담당자")],V:[[150,0,220]]}; }},
      {n:"옛 주 복귀",k:"직접 해보기",h:"죽었던 주가 다시 켜졌어요",
       b:`<p>고쳐진 옛 주는 자기가 아직 <b>주인 줄</b> 알아요. 어떻게 데려올까요?</p>`,
       c:S=>ctl(picks("옛 주를 켤 때","back",["아직 꺼 둠","그냥 켜기","복제본으로"],S.back))+`<p>${["새 주 하나만 일해요.","주가 <b>둘</b>이 됐어요. 양쪽에 따로 쓰이면 합치기 어려워요.","새 주를 따라가게 설정하고 켜요. 안전해요."][S.back]}</p>`,
       r:`옛 주에만 남은 쓰기가 있으면 바로 못 붙어요. 여러 서버가 대표를 정하는 법은 distsys 앱에서 봐요.`,
       scene:S=>{ const n=rep(1,{text:"새",m:"acc"}), o=pri({text:"옛",st:S.back===0?"off":S.back===1?"bad":"ok",m:S.back===2?"violet":"acc"}), a=app(); n.x=130; n.y=40; o.x=-40; o.y=-190; return {B:[a,o,n],L:[under(a,"앱"),above(o,["꺼 둠","나도 주!","복제본"][S.back],{tone:["mute","bad","ok"][S.back]}),under(n,"새 주",{tone:"sun"})],W:[{...link(a,n),flow:go2()},...(S.back===1?[{...link(a,o),tone:"bad",flow:go2(1.6,"bad")}]:[]),...(S.back===2?[{...link(n,o),flow:go2(2,"acc")}]:[])]}; }}
    ]};
})();

const FENCING=(()=>{
  const PH=["모두 정상이에요.","옛 주가 30초 동안 얼었어요. 죽은 것처럼 보여요.","감시 도구가 B를 새 주로 올렸어요.","옛 주가 깨어났어요. 주가 <b>둘</b>이에요. 이걸 <b>스플릿 브레인</b>이라고 해요."];
  const WAY=[["아무것도 안 함","옛 주가 깨어나면 다시 쓰기를 받아요.",0],["전원 끄기","새 주를 올리기 전에 옛 주의 전원을 꺼요.",1],["네트워크 차단","앱과 옛 주 사이의 길을 막아요.",1]];
  const LEASE=[5,10,30,60];
  const oldp=(o={})=>part("db","old",-60,-110,{text:"A",m:"acc",...o}), newp=(o={})=>part("db","new",-60,130,{text:"B",...o});
  const a1=(o={})=>part("laptop","a1",-300,-110,{w:90,d:68,h:70,...o}), a2=(o={})=>part("laptop","a2",-300,130,{w:90,d:68,h:70,...o});
  const nodes=S=>[3,4,5][S.total], left=S=>Math.min(S.left,nodes(S));
  return {id:"split-brain-guard",title:"두 주가 생기지 않게",sub:"옛 주가 안 죽고 느릴 뿐이라면 어떻게 될까요?",legend:EX,key:"split brain 스플릿 브레인 펜싱 STONITH 과반 quorum 임차 lease pg_rewind",
    init:()=>({step:0,ph:0,o:0,n:0,way:0,ep:0,total:2,left:2,ls:1,gap:2,back:0}), enter:S=>{ S.ph=S.o=S.n=S.ep=S.back=0; },
    acts:{next:S=>{ S.ph=(S.ph+1)%4; }, wo:S=>{ if(S.o<3) S.o++; }, wn:S=>{ if(S.n<3) S.n++; }, clr:S=>{ S.o=S.n=0; }},
    goals:[["스플릿 브레인",0],["갈라진 데이터 보기",1],["펜싱으로 막기",2],["과반과 임차",4],["옛 주 되돌리기",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["주라고 믿는 서버",S.ph===3?"2대":S.ph===1?"1대 (멈칫)":"1대",1]];
      if(s===1) return [["겹친 주문 번호",Math.min(S.o,S.n)+"개",1]];
      if(s===2) return [["주가 둘이 될 위험",WAY[S.way][2]?"막았어요":"있어요",1]];
      if(s===3) return [["저장소의 최신 번호","2번",0],["옛 주의 쓰기",S.ep?"거절":"–",1]];
      if(s===4){ const n=nodes(S), m=Math.floor(n/2)+1; return [["과반",m+"대",0],["주를 둘 수 있는 쪽",left(S)>=m?"왼쪽":n-left(S)>=m?"오른쪽":"없어요",1]]; }
      if(s===5) return [["쓰기가 멈추는 시간","길면 "+(LEASE[S.ls]+S.gap)+"초",1]];
      return [["옛 주에만 있는 쓰기","3개",0],["되돌리기",S.back===0?"아직":S.back===1?"실패":"성공",1]]; },
    steps:[
      {n:"느린 옛 주",k:"직접 해보기",h:"죽은 줄 알았는데 느렸어요",
       b:`<p>답이 없다고 꼭 죽은 건 아니에요. 긴 멈칫이나 끊긴 선일 수도 있어요. 장면을 넘겨 보세요.</p>`,
       c:S=>ctl(act("next",S.ph===3?"처음부터":"다음 장면"))+`<p>${PH[S.ph]}</p>`,
       r:`디스크가 막히거나 서버가 잠시 얼면 이런 일이 생겨요. 밖에서는 죽음과 구별하기 어려워요.`,
       scene:S=>{ const o=oldp({st:S.ph===1||S.ph===2?"busy":"ok"}), n=newp({m:S.ph>=2?"acc":"violet"}), x=a1(), y=a2(); return {B:[x,y,o,n],L:[under(x,"앱 1"),under(y,"앱 2"),above(o,["주","답 없음","답 없음","나는 주!"][S.ph],{tone:S.ph===3?"bad":S.ph?"mute":"sun"}),above(n,S.ph>=2?"새 주":"복제본",{tone:S.ph===3?"bad":S.ph===2?"sun":"mute"})],W:[{...link(x,o),flow:S.ph===0||S.ph===3?go2():null},{...link(y,S.ph>=2?n:o,{turn:"x"}),flow:S.ph===1?null:go2()}]}; }},
      {n:"갈라짐",k:"직접 해보기",h:"양쪽에 쓰면 어떻게 될까요?",
       b:`<p>두 주 모두 주문 번호를 <b>101번</b>부터 매겨요.</p>`,
       c:S=>ctl(act("wo","앱 1이 A에 주문")+act("wn","앱 2가 B에 주문")+act("clr","비우기",1))+`<p>${Math.min(S.o,S.n)?`<b>${101}번</b>부터 ${Math.min(S.o,S.n)}개는 같은 번호인데 내용이 달라요. 자동으로 합치기 어려워요.`:S.o+S.n?"다른 쪽에도 써 보세요.":"아직 두 쪽이 똑같아요."}</p>`,
       r:`재고 1개를 양쪽에서 팔 수도 있어요. 나중에 사람이 하나씩 맞춰야 해요.`,
       scene:S=>{ const o=oldp(), n=newp({m:"acc"}), B=[o,n]; const L=[above(o,"주 A",{tone:"bad"}),above(n,"주 B",{tone:"bad"})]; for(const [k,c,y,m,t] of [["o",S.o,-110,"sun","사과"],["n",S.n,130,"teal","포도"]]){ seq(c,i=>{ const b=part("pack",k+i,60+i*75,y,{w:54,d:46,h:36,m,text:String(101+i)}); B.push(b); if(i===c-1) L.push(under(b,t+" 주문",{tone:"mute"})); }); } return {B,L,V:[[240,-110,0],[240,130,0],[-120,0,150]]}; }},
      {n:"펜싱",k:"직접 해보기",h:"옛 주를 확실히 멈춰요",
       b:`<p>새 주를 올리기 전에 옛 주가 <b>쓰지 못하게</b> 만들어요. 울타리를 친다는 뜻의 <b>펜싱</b>이에요.</p>`,
       c:S=>ctl(picks("올리기 전에 할 일","way",WAY.map(w=>w[0]),S.way))+`<p>${WAY[S.way][1]} ${WAY[S.way][2]?"옛 주가 깨어나도 앱의 주문을 못 받아요.":"<b>주가 둘</b>이 될 수 있어요."}</p>`,
       r:`전원을 끄는 방식은 STONITH라고도 불러요. 껐는지 확인이 안 되면 올리지 않는 게 안전해요.`,
       scene:S=>{ const o=oldp({st:S.way===1?"off":S.way===0?"bad":"ok"}), n=newp({m:"acc"}), a=part("laptop","a1",-320,0,{w:90,d:68,h:70}), br=part("breaker","br",S.way===2?-190:80,S.way===2?-80:-150,{open:S.way?1:0}); return {B:[a,br,o,n],L:[under(a,"앱"),above(br,S.way===2?"길 차단기":"전원 차단기",{tone:S.way?"ok":"mute"}),under(o,"옛 주 A",{tone:S.way?"mute":"bad"}),under(n,"새 주 B",{tone:"sun"})],W:[{...link(a,n),flow:go2()},{...link(a,o),tone:S.way?"mute":"bad",flow:S.way?null:go2(1.6,"bad")}]}; }},
      {n:"번호표",k:"직접 해보기",h:"저장소가 옛 번호를 거절해요",
       b:`<p>주를 새로 뽑을 때마다 번호를 1 올려요. 저장소는 <b>더 낮은 번호</b>의 쓰기를 받지 않아요.</p>`,
       c:S=>ctl(picks("누가 쓰기를 보낼까요?","ep",["새 주 (2번)","옛 주 (1번)"],S.ep))+`<p>${S.ep?"저장소는 이미 2번을 봤어요. 1번의 쓰기는 <b>거절</b>해요. 옛 주가 자기를 주라고 믿어도 소용없어요.":"가장 새 번호라서 받아요."}</p>`,
       r:`이 번호를 펜싱 토큰이라고 해요. 받는 쪽이 번호를 검사해야만 효과가 있어요.`,
       scene:S=>{ const o=oldp({m:"navy"}), n=newp({m:"acc"}), s=part("safe","st",200,0,{w:120,d:100,h:120,icon:"shield"}); o.x=-200; n.x=-200; return {B:[o,n,s],L:[under(o,"옛 주 · 1번"),under(n,"새 주 · 2번",{tone:"sun"}),above(s,S.ep?"1번은 안 돼요":"2번 통과",{tone:S.ep?"bad":"ok"}),under(s,"공유 저장소")],W:[{...link(o,s),tone:S.ep?"bad":"mute",flow:S.ep?go2(1.4,"bad"):null},{...link(n,s),flow:S.ep?null:go2()}]}; }},
      {n:"과반",k:"직접 해보기",h:"절반 넘게 모인 쪽만 주를 가져요",legend:SIM,
       b:`<p>선이 끊겨 서버가 두 무리로 나뉘면, <b>과반</b>이 있는 쪽만 주를 두기로 해요. 두 무리가 함께 과반일 수는 없어요.</p>`,
       c:S=>{ const n=nodes(S), l=left(S), m=Math.floor(n/2)+1; return ctl(picks("서버 수","total",["3대","4대","5대"],S.total)+range("왼쪽 무리","left",l,0,n,1,l+"대","0대",n+"대"))+`<p>${l} 대 ${n-l}: ${l>=m?"왼쪽만 주를 가져요.":n-l>=m?"오른쪽만 주를 가져요.":"어느 쪽도 과반이 아니라 <b>쓰기를 멈춰요.</b>"}</p>`; },
       r:`그래서 보통 홀수로 둬요. 과반으로 대표를 뽑는 규칙은 distsys 앱에서 자세히 봐요.`,
       scene:S=>{ const n=nodes(S), l=left(S), m=Math.floor(n/2)+1, v=seq(n,i=>{ const L=i<l, k=L?i:i-l, c=L?l:n-l, win=(L?l:n-l)>=m; return part("server","n"+i,L?-200:200,(k-(c-1)/2)*105,{w:66,d:56,h:72,n:3,m:win?"acc":"navy",icon:win&&k===0?"crown":""}); }), w=part("pad","wall",0,0,{w:16,d:420,h:50,m:"bad"}); return {B:[...v,w],L:[{id:"wl",x:0,y:-230,z:50,dy:-20,text:"끊긴 선",tone:"bad"},{id:"l",x:-200,y:260,z:0,dy:20,text:`왼쪽 ${l}대`,tone:l>=m?"sun":"mute"},{id:"r",x:200,y:260,z:0,dy:20,text:`오른쪽 ${n-l}대`,tone:n-l>=m?"sun":"mute"}],V:[[-250,-220,0],[250,260,0]]}; }},
      {n:"임차",k:"직접 해보기",h:"주 자격에 유효 시간을 둬요",legend:SIM,
       b:`<p>주 자격을 잠깐 빌려줘요(<b>임차</b>). 갱신 못 하면 스스로 쓰기를 멈춰요.</p>`,
       c:S=>ctl(range("임차 시간","ls",S.ls,0,3,1,LEASE[S.ls]+"초","짧게","길게")+range("시간 오차 여유","gap",S.gap,1,5,1,S.gap+"초","1초","5초"))+`<p>끊기기 직전에 갱신했다면 새 주는 <b>${LEASE[S.ls]} + ${S.gap} = ${LEASE[S.ls]+S.gap}초</b>를 기다려요. ${S.ls<1?"짧으면 잠깐의 끊김에도 주가 바뀌어요.":S.ls>1?"길면 진짜 고장 때 오래 멈춰요.":""}</p>`,
       r:`시계 빠르기가 비슷하고 옛 주가 만료를 지켜야 안전해요.`,
       scene:S=>{ const t=LEASE[S.ls], c=part("clock","ck",-200,0,{w:120,d:120,h:150,t:Math.min(.97,t/70)}), a=part("bar","lb1",20,0,{w:t*3+10,d:60,h:40,m:"acc"}), g=part("bar","lb2",20+(t*3+10)/2+S.gap*3+6,0,{w:S.gap*6,d:60,h:40,m:"sun"}), n=newp(); a.x=-60; g.x=a.x+a.w+4; n.x=g.x+g.w+60; n.y=-140; return {B:[c,a,g,n],L:[above(c,"임차 시계"),above(a,`임차 ${t}초`),under(g,`여유 ${S.gap}초`,{tone:"sun"}),above(n,"그 뒤에 새 주",{tone:"sun"})]}; }},
      {n:"되돌리기",k:"직접 해보기",h:"옛 주를 복제본으로 되돌려요",
       b:`<p>A와 B는 500번까지 같아요. A에는 501~503번이 더 있고, B는 501번부터 <b>다른 내용</b>을 썼어요.</p>`,
       c:S=>ctl(picks("A를 어떻게 붙일까요?","back",["아직","그냥 연결","갈라진 곳부터 되감기"],S.back))+`<p>${["먼저 A의 501~503번을 따로 보관해 두세요.","501번부터 서로 달라서 이어 받을 수 없어요.","A를 500번으로 되돌린 뒤 B의 기록을 받아요. 버린 3개는 사람이 확인해요."][S.back]}</p>`,
       r:`PostgreSQL은 pg_rewind를 쓸 수 있어요(미리 설정 필요). 안 되면 전체를 다시 복사해요.`,
       scene:S=>{ const B=[], L=[]; const o=oldp({m:S.back===2?"violet":"acc",st:S.back===1?"bad":"ok"}), n=newp({m:"acc"}); o.x=-270; n.x=-270; B.push(o,n); L.push(above(o,"옛 주 A"),under(n,"새 주 B")); for(const [k,y] of [["a",-110],["b",130]]){ seq(4,i=>B.push(part("pack",k+i,-100+i*80,y,{w:56,d:46,h:36,m:!i?"steel":k==="a"&&S.back!==2?"sun":"teal",text:String(500+i)}))); } L.push({id:"m",x:-100,y:10,z:30,dy:0,text:"500번까지 같음",tone:"mute"}); return {B,L,V:[[200,-110,0],[200,130,0]]}; }}
    ]};
})();

const METRICS=(()=>{
  const M=[["지연","질문 하나에 답하기까지 걸린 시간","clock"],["처리량","1초에 끝낸 질문의 수","loop"],["연결 수","지금 붙어 있는 연결, 한도와 함께 봐요","link"],["잠금 대기","남이 잡은 잠금을 기다리는 수","lock"],["복제 지연","복제본이 주보다 뒤처진 정도","split"],["디스크 여유","남은 저장 공간","save"]];
  const Q=[4,4,5,5,6,6,7,7,8,8,9,9,10,11,12,14,18,30,90,400], PC=[50,75,90,95], at=p=>Q[Math.ceil(p/100*Q.length)-1];
  const SLOW=[0,.5,2,5,10];
  const tail=memo(k=>{ const r=rng(7), n=1000, m=Math.round(SLOW[k]*10), a=seq(n,i=>i<m?2000:5+r()*10); return {avg:mean(a),p50:pickP(a,.5),p99:pick99(a),p999:pickP(a,.999)}; });
  const LOAD=[200,500,800,900,950,1100], CAP=1000, thr=q=>Math.min(q,CAP), lat=q=>q<CAP?5/(1-q/CAP):Infinity;
  const CASE=[["복제본 화면에서만 방금 쓴 글이 안 보여요",["12ms","보통","40","0","95초","300GB"],4],["갑자기 일부 쓰기만 멈춰 있어요",["3.2초","낮음","180","57","1초","300GB"],3],["새 요청이 접속부터 실패해요",["15ms","보통","200 / 200","0","1초","300GB"],2]];
  // 하루치 복제 지연(5분 간격 288칸): 잠깐 튀는 값과 진짜 사고 두 번
  const DAY=(()=>{ const r=rng(21), a=seq(288,()=>1+r()*2); for(let i=0;i<14;i++) a[Math.floor(r()*288)]=8+r()*40; for(let i=100;i<120;i++) a[i]=15+(i-100)*5; for(let i=220;i<234;i++) a[i]=25+r()*15; return a; })();
  const TH=[5,10,20,30,60], DUR=[1,2,3,6], REAL=[[100,120],[220,234]];
  const alarms=memo((th,dur)=>{ const out=[]; let run=0, start=0; DAY.forEach((v,i)=>{ if(v>TH[th]){ if(!run) start=i; run++; if(run===DUR[dur]) out.push({i,real:REAL.findIndex(([a,b])=>i>=a&&start<b)}); } else run=0; });
    const hit=REAL.map((_,k)=>out.find(o=>o.real===k)); return {out,fake:out.filter(o=>o.real<0).length,miss:hit.filter(h=>!h).length,late:hit.map((h,k)=>h?(h.i-REAL[k][0]+1)*5:null)}; });
  const shape=v=>Math.sqrt(v/120);
  const graph=(S,dur)=>{ const a=alarms(S.th,dur), g=part("dbops4Graph","gr",0,0,{vals:DAY.map(shape),limit:shape(TH[S.th]),marks:a.out.map(o=>[o.i,o.real>=0])}); return {B:[g],L:[above(g,`경보 ${a.out.length}번`,{tone:a.fake>3||a.miss?"bad":"ok"}),under(g,"하루의 복제 지연 (초록 점: 진짜, 노랑 점: 헛것)")]}; };
  const fmt=v=>v>=1000?(v/1000).toFixed(1)+"초":num(v)+"ms";
  return {id:"key-metrics",title:"무엇을 지켜볼까",sub:"숫자 몇 개로 데이터베이스의 건강을 읽어요.",legend:EX,key:"지표 모니터링 지연 p99 백분위 처리량 경보 알람",
    init:()=>({step:0,m:0,pc:0,sl:0,q:0,cs:0,ans:-1,th:0,dur:0}), enter:S=>{ S.ans=-1; }, changed:(S,k)=>{ if(k==="cs") S.ans=-1; },
    goals:[["지켜볼 여섯 가지",0],["평균과 느린 꼬리",1],["처리량과 지연",3],["지표로 문제 찾기",4],["경보 문턱 정하기",5]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["고른 지표",M[S.m][0],1]];
      if(s===1) return [["평균",num(mean(Q))+"ms",0],[`p${PC[S.pc]}`,at(PC[S.pc])+"ms",1]];
      if(s===2){ const t=tail(S.sl); return [["평균",fmt(t.avg),1],["p99",fmt(t.p99),1]]; }
      if(s===3) return [["끝낸 질문",`초당 ${num(thr(LOAD[S.q]))}개`,0],["답 시간",LOAD[S.q]<CAP?num(lat(LOAD[S.q]))+"ms":"계속 늘어요",1]];
      if(s===4) return [["판정",S.ans<0?"–":S.ans===CASE[S.cs][2]?"맞아요":"다시",1]];
      const a=alarms(S.th,s===5?0:S.dur); return [["헛 경보",a.fake+"번",1],["놓친 사고",a.miss+"번",1]]; },
    steps:[
      {n:"여섯 바늘",k:"개념",h:"자동차 계기판처럼 지켜봐요",
       b:`<p>데이터베이스에도 계기판이 필요해요. 이런 숫자를 <b>지표</b>라고 해요. 하나씩 눌러 보세요.</p>`,
       c:S=>ctl(picks("지표","m",M.map(m=>m[0]),S.m))+`<p><b>${M[S.m][0]}</b>: ${M[S.m][1]}.</p>`,
       r:`한 숫자만 봐서는 몰라요. 여러 지표가 같은 때에 함께 변하는지 봐요.`,
       scene:S=>{ const B=M.map((m,i)=>part("monitor","m"+i,-170+(i%3)*190,i<3?-90:100,{w:120,h:104,icon:m[2],st:"ok",c:i===S.m?"#ffc94d":"#7cc4ff"})); return {B,L:B.map((b,i)=>i<3?above(b,M[i][0],{tone:i===S.m?"sun":"mute"}):under(b,M[i][0],{tone:i===S.m?"sun":"mute"}))}; }},
      {n:"꼬리 읽기",k:"직접 해보기",h:"느린 쪽 끝을 읽어요",
       b:`<p>질문 20개를 빠른 순서로 세웠어요. <b>p95</b>는 100개 중 95개가 이 시간 안에 끝났다는 뜻이에요.</p>`,
       c:S=>ctl(range("어느 자리를 볼까요?","pc",S.pc,0,3,1,"p"+PC[S.pc],"가운데","느린 쪽"))+`<p>p${PC[S.pc]}는 <b>${at(PC[S.pc])}ms</b>예요. 평균은 ${num(mean(Q))}ms인데, 가장 느린 것은 400ms예요.</p>`,
       r:`p50은 보통 사용자, p95나 p99는 운 나쁜 사용자의 경험이에요. 이 느린 쪽을 꼬리라고 해요.`,
       scene:S=>{ const k=Math.ceil(PC[S.pc]/100*20)-1, B=chart(Q,{sp:30,w:24,d:50,unit:.6,id:"q",lag:10,tone:i=>i===k?"sun":i>k?"bad":"acc"}); return {B,L:[above(B[k],`p${PC[S.pc]} = ${at(PC[S.pc])}ms`,{tone:"sun"}),...(k<19?[above(B[19],"400ms",{tone:"bad"})]:[])],V:[[280,0,270]]}; }},
      {n:"평균 함정",k:"직접 해보기",h:"평균만 보면 놓쳐요",legend:SIM,
       b:`<p>질문 1,000개는 보통 5~15ms예요. 그중 일부가 <b>2초</b> 걸리면 어떤 숫자가 알려 줄까요?</p>`,
       c:S=>{ const t=tail(S.sl); return ctl(range("2초 걸리는 질문의 비율","sl",S.sl,0,4,1,SLOW[S.sl]+"%","없음","10%"))+`<p>${!S.sl?"평균, p50, p99가 모두 작아요.":t.p99<100?`평균은 ${fmt(t.avg)}인데 p99는 그대로예요. <b>p99.9</b>를 봐야 보여요.`:`p50은 여전히 ${fmt(t.p50)}인데 p99는 <b>${fmt(t.p99)}</b>예요.`}</p>`; },
       r:`평균, p50, p99를 함께 그려요. 드문 느림은 더 뒤쪽 꼬리를 봐야 해요.`,
       scene:S=>{ const t=tail(S.sl), v=[["p50",t.p50],["평균",t.avg],["p99",t.p99],["p99.9",t.p999]], B=v.map(([n,q],i)=>part("bar","t"+i,-180+i*130,0,{h:Math.max(8,Math.log10(q)*70),m:q>1000?"bad":q>50?"sun":"acc",grow:1})); return {B,L:B.map((b,i)=>(i%2?above:under)(b,`${v[i][0]} ${fmt(v[i][1])}`,{tone:v[i][1]>1000?"bad":""})),V:[[0,0,260]]}; }},
      {n:"처리량",k:"직접 해보기",h:"많이 올수록 답이 늦어져요",legend:SIM,
       b:`<p>1초에 끝낸 수가 <b>처리량</b>이에요. 이 서버는 초당 1,000개가 한계라고 해요. 손님을 늘려 보세요.</p>`,
       c:S=>{ const q=LOAD[S.q]; return ctl(range("초당 들어오는 질문","q",S.q,0,5,1,num(q)+"개","한가","넘침"))+`<p>${q>CAP?"한계를 넘었어요. 끝내는 수는 1,000개에 멈추고 <b>줄이 계속 길어져요.</b>":`바쁨 ${q/10}%, 답 시간은 약 <b>${num(lat(q))}ms</b>예요. ${q>=900?"한계 근처에서 가파르게 늘어요.":"아직 여유가 있어요."}`}</p>`; },
       r:`대기 줄의 단순한 식(5ms ÷ 남은 여유)이에요. 처리량만 보면 늦어진 걸 놓쳐요.`,
       scene:S=>{ const q=LOAD[S.q], s=part("server","srv",-60,0,{h:120,m:"acc",load:Math.min(1,q/CAP),st:q>CAP?"bad":q>=900?"busy":"ok"}), c=part("crowd","cr",-300,0,{w:130,d:100,n:Math.round(q/80)}), a=part("bar","tp",130,0,{h:thr(q)/6,w:54,d:54,m:"green",grow:1}), b=part("bar","lt",260,0,{h:Math.min(200,q<CAP?lat(q)*2:200),w:54,d:54,m:q>=900?"bad":"sun",grow:1}); return {B:[c,s,a,b],L:[under(c,"손님"),above(a,"처리량"),above(b,"답 시간",{tone:q>=900?"bad":"sun"})],W:[{...link(c,s),flow:go2(q>800?.8:1.8,"sun",q>800?4:2)}],V:[[260,0,220]]}; }},
      {n:"원인 고르기",k:"직접 해보기",h:"어느 지표가 범인을 가리킬까요?",
       b:`<p><b>먼저 파 볼 지표</b>를 골라요.</p>`,
       c:S=>{ const c=CASE[S.cs]; return ctl(picks("상황","cs",["1번","2번","3번"],S.cs)+picks("먼저 볼 지표","ans",M.map(m=>m[0]),S.ans))+`<p>${c[0]}. ${S.ans<0?"":S.ans===c[2]?"<b>맞아요.</b>":"다시 봐요."}</p>`; },
       r:`정확한 원인은 로그와 실행 계획으로 더 확인해요.`,
       scene:S=>{ const c=CASE[S.cs], B=c[1].map((v,i)=>part("monitor","m"+i,-170+(i%3)*190,i<3?-90:100,{w:128,h:104,text:v,fs:v.length>6?15:20,st:S.ans>=0&&i===c[2]&&S.ans===c[2]?"busy":"ok"})); return {B,L:B.map((b,i)=>{ const t={tone:i===S.ans?(S.ans===c[2]?"ok":"bad"):"mute"}; return i<3?above(b,M[i][0],t):under(b,M[i][0],t); })}; }},
      {n:"경보 문턱",k:"직접 해보기",h:"얼마를 넘으면 부를까요?",legend:SIM,
       b:`<p>복제 지연이 <b>문턱</b>(빨간 점선)을 넘으면 경보가 울려요. 하루에 진짜 사고가 두 번 있었어요.</p>`,
       c:S=>{ const a=alarms(S.th,0); return ctl(range("경보 문턱","th",S.th,0,4,1,TH[S.th]+"초","낮게","높게"))+`<p>${a.miss?`너무 높아 진짜 사고 <b>${a.miss}번</b>을 놓쳐요.`:a.fake>3?`헛 경보가 <b>${a.fake}번</b>이에요. 자주 속으면 아무도 안 봐요.`:`헛 경보 ${a.fake}번, 사고는 모두 잡았어요.`}</p>`; },
       r:`경보는 사람이 지금 할 일이 있을 때 울려야 해요. 참고만 할 것은 화면에 둬요.`,
       scene:S=>graph(S,0)},
      {n:"이어지면",k:"직접 해보기",h:"잠깐 튄 값은 참아요",legend:SIM,
       b:`<p>문턱을 <b>계속</b> 넘을 때만 불러 볼게요.</p>`,
       c:S=>{ const a=alarms(S.th,S.dur), late=a.late.filter(v=>v!==null); return ctl(range("경보 문턱","th",S.th,0,4,1,TH[S.th]+"초","낮게","높게")+range("이어져야 하는 시간","dur",S.dur,0,3,1,DUR[S.dur]*5+"분","5분","30분"))+`<p>헛 경보 ${a.fake}번, 놓친 사고 ${a.miss}번. ${late.length?`사고를 알기까지 길면 <b>${Math.max(...late)}분</b>.`:""}</p>`; },
       r:`디스크가 곧 차는 것처럼 급한 일은 기다리는 시간을 짧게 둬요.`,
       scene:S=>graph(S,S.dur)}
    ]};
})();

const CACHEHIT=(()=>{
  const DISKR=[0,50,100,500,1000,5000], TOTAL=10000, HITS=[90,95,98,99,99.5,99.9,100], MEM=.01, DSK=1, avg=h=>h/100*MEM+(1-h/100)*DSK;
  const PAGES=10000;
  // 가장 오래 안 쓴 것부터 버리는(LRU) 작은 버퍼 풀
  const lru=cap=>{ const m=new Map(); return {m,get(k){ const hit=m.delete(k); m.set(k,1); while(m.size>cap) m.delete(m.keys().next().value); return hit; },resize(c){ cap=c; while(m.size>cap) m.delete(m.keys().next().value); }}; };
  // 읽기의 98%는 자주 쓰는 w쪽(작업 집합)에 몰려요
  const rate=memo((pool,w)=>{ const r=rng(5), c=lru(pool); let h=0; for(let i=0;i<60000;i++){ const k=r()<.98?Math.floor(r()*w):w+Math.floor(r()*(PAGES-w)); const x=c.get(k); if(i>=30000&&x) h++; } return h/300; });
  const WS=[500,1000,2000,3000,5000,8000], POOL=[500,1000,2000,3000,4000,6000,8000];
  const line_=memo(ev=>{ const r=rng(9), c=lru(2000), out=[]; let scan=0; const one=()=>c.get(r()<.98?Math.floor(r()*1500):1500+Math.floor(r()*(PAGES-1500)));
    for(let i=0;i<20000;i++) one();
    for(let t=0;t<60;t++){ if(t===25){ if(ev===1) c.resize(700); if(ev===2) c.m.clear(); } let h=0; for(let i=0;i<500;i++){ if(ev===0&&t>=25&&t<31){ c.get(scan++%PAGES); c.get(scan++%PAGES); } if(one()) h++; } out.push(h/5); } return out; });
  const EV=["큰 표 훑기","메모리 줄임","서버 재시작"];
  const CLUE=[["새벽 3시마다 20분간 떨어졌다가 돌아와요",0],["설정을 바꾼 뒤로 계속 낮아요",1],["점검하고 켠 직후 낮았다가 서서히 올라요",2]];
  const gb=v=>num(v/100)+"GB";
  const pool=(o={})=>part("chip","pool",0,0,{m:"sun",icon:"bolt",...o});
  const pc=v=>(Math.round(v*10)/10)+"%";
  return {id:"cache-hit-watch",title:"캐시 적중률 감시",sub:"메모리에서 바로 찾는 비율이 빠르기를 좌우해요.",legend:SIM,key:"cache hit ratio 버퍼 풀 buffer pool shared_buffers 작업 집합",
    init:()=>({step:0,dr:2,h:3,ws:1,ps:1,ev:0,cl:0,ans:-1,view:0}), enter:S=>{ S.ans=-1; }, changed:(S,k)=>{ if(k==="cl") S.ans=-1; },
    goals:[["적중률 계산하기",0],["평균 읽기 시간",1],["작업 집합과 풀 크기",2],["갑자기 떨어진 원인",4],["서버마다 따로 보기",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["적중률",pc(100-DISKR[S.dr]/TOTAL*100),1]];
      if(s===1) return [["평균 읽기 시간",avg(HITS[S.h]).toFixed(3)+"ms",1]];
      if(s===2) return [["작업 집합",gb(WS[S.ws]),0],["적중률",pc(rate(2000,WS[S.ws])),1]];
      if(s===3) return [["풀 크기",gb(POOL[S.ps]),0],["적중률",pc(rate(POOL[S.ps],3000)),1]];
      if(s===4) return [["가장 낮을 때",pc(Math.min(...line_(S.ev))),1]];
      if(s===5) return [["판정",S.ans<0?"–":S.ans===CLUE[S.cl][1]?"맞아요":"다시",1]];
      return [["합친 적중률","96.6%",0],["복제본 B","70%",1]]; },
    steps:[
      {n:"적중률",k:"직접 해보기",h:"책상에서 찾았나, 창고에 갔나",legend:EX,
       b:`<p>자주 보는 책은 책상에 두면 빨라요. 데이터베이스의 책상이 <b>버퍼 풀</b>이에요. 책상에서 찾은 비율이 <b>적중률</b>이에요.</p>`,
       c:S=>ctl(range("1만 번 읽기 중 디스크까지 간 횟수","dr",S.dr,0,5,1,num(DISKR[S.dr])+"번","없음","절반"))+`<p>(10,000 − ${num(DISKR[S.dr])}) ÷ 10,000 = <b>${pc(100-DISKR[S.dr]/100)}</b></p>`,
       r:`PostgreSQL은 blks_hit, blks_read, MySQL은 InnoDB 버퍼 풀 읽기 값으로 계산해요.`,
       scene:S=>{ const s=part("server","srv",-260,0,{m:"acc"}), p=pool(), d=part("db","disk",250,0,{text:"디스크",fs:20}); const q=DISKR[S.dr]; return {B:[s,p,d],L:[under(s,"질문"),above(p,"버퍼 풀",{tone:"sun"}),under(d,q?`${num(q)}번 다녀옴`:"갈 일 없음",{tone:q?"bad":"ok"})],W:[{...link(s,p),flow:go2(1)},{...link(p,d),flow:q?go2(q>500?1:3,"bad",q>500?3:1):null}]}; }},
      {n:"평균 시간",k:"직접 해보기",h:"1%가 큰 차이를 만들어요",
       b:`<p>메모리는 <b>0.01ms</b>, 디스크는 <b>1ms</b>라고 해요(예시). 평균은 비율대로 섞어서 구해요.</p>`,
       c:S=>{ const h=HITS[S.h]; return ctl(range("적중률","h",S.h,0,6,1,h+"%","90%","100%"))+`<p>${h}% × 0.01 + ${pc(100-h)} × 1 = <b>${avg(h).toFixed(3)}ms</b>. ${h<99?`99%일 때의 ${(avg(h)/avg(99)).toFixed(1)}배예요.`:h===99?"여기를 기준으로 낮춰 보세요.":"99%보다 빨라요."}</p>`; },
       r:`99%에서 95%로 4% 포인트만 내려가도 평균은 약 3배가 돼요. 비율보다 놓친 횟수를 봐요.`,
       scene:S=>{ const B=chart(HITS.map(avg),{sp:62,w:44,d:60,unit:1700,id:"a",tone:i=>i===S.h?"sun":"acc"}); return {B,L:[above(B[S.h],`${HITS[S.h]}% → ${avg(HITS[S.h]).toFixed(3)}ms`,{tone:"sun"}),under(B[0],"90%"),under(B[6],"100%")],V:[[0,0,230]]}; }},
      {n:"작업 집합",k:"직접 해보기",h:"자주 쓰는 양이 책상보다 크면",
       b:`<p>요즘 자주 읽는 부분을 <b>작업 집합</b>이라고 해요. 풀은 <b>20GB</b>, 데이터는 100GB예요.</p>`,
       c:S=>{ const w=WS[S.ws], h=rate(2000,w); return ctl(range("작업 집합 크기","ws",S.ws,0,5,1,gb(w),"작게","크게"))+`<p>${w<2000?`책상에 다 들어가서 <b>${pc(h)}</b>를 맞혀요.`:w===2000?`딱 맞는 크기라 다른 읽기에 밀려 <b>${pc(h)}</b>예요.`:`다 못 올려요. 방금 버린 것을 또 가져와서 <b>${pc(h)}</b>까지 떨어져요.`}</p>`; },
       r:`데이터 전체가 커도 작업 집합이 메모리에 들어가면 빨라요. 읽기가 고르게 흩어지면 달라요.`,
       scene:S=>{ const w=WS[S.ws], a=part("pad","desk",-140,0,{w:2000/22+40,d:150,h:14,m:"sun"}), b=part("bar","set",150,0,{w:w/32+30,d:w/45+30,h:60,m:w>2000?"bad":"green"}); return {B:[a,b],L:[above(a,"버퍼 풀 20GB",{tone:"sun"}),above(b,`작업 집합 ${gb(w)}`,{tone:w>2000?"bad":"ok"})],W:[{...link(b,a),flow:go2(w>2000?1:3,w>2000?"bad":"acc")}],V:[[-260,0,120],[320,0,120]]}; }},
      {n:"풀 키우기",k:"직접 해보기",h:"키운다고 끝없이 좋아지진 않아요",
       b:`<p>작업 집합이 <b>30GB</b>일 때 풀을 키워 볼게요. 막대 하나가 풀 크기 하나예요.</p>`,
       c:S=>{ const p=POOL[S.ps], h=rate(p,3000); return ctl(range("버퍼 풀 크기","ps",S.ps,0,6,1,gb(p),"5GB","80GB"))+`<p>적중률 <b>${pc(h)}</b>. ${p<3000?"아직 작업 집합보다 작아서 키운 만큼 좋아져요.":p===3000?"작업 집합이 거의 다 들어가요.":"그 뒤로는 늘려도 조금밖에 안 올라요."}</p>`; },
       r:`연결과 정렬, 운영체제가 쓸 메모리를 남겨야 해요. 너무 키우면 메모리가 모자라요.`,
       scene:S=>{ const B=chart(POOL.map(p=>rate(p,3000)),{sp:64,w:46,d:60,unit:2,id:"p",tone:i=>i===S.ps?"sun":POOL[i]<3000?"steel":"acc"}); return {B,L:[above(B[S.ps],`${gb(POOL[S.ps])} → ${pc(rate(POOL[S.ps],3000))}`,{tone:"sun"}),under(B[0],"5GB"),under(B[6],"80GB")],V:[[0,0,240]]}; }},
      {n:"갑자기 뚝",k:"직접 해보기",h:"무슨 일이 생기면 떨어질까요?",
       b:`<p>1시간의 적중률이에요. 중간에 일이 하나 생겨요. 골라서 모양을 견줘 보세요.</p>`,
       c:S=>ctl(picks("중간에 생긴 일","ev",EV,S.ev))+`<p>${["안 쓰던 쪽이 한꺼번에 들어와 자주 쓰는 것을 밀어내요. 끝나면 돌아와요.","책상이 좁아져서 <b>계속</b> 낮게 머물러요.","책상이 텅 비었다가 읽으면서 다시 채워져요."][S.ev]}</p>`,
       r:`단순한 모형이에요. 실제 제품은 큰 훑기가 풀을 덜 밀어내게 하는 장치가 있어요.`,
       scene:S=>{ const v=line_(S.ev), g=part("dbops4Graph","gr",0,0,{vals:v.map(x=>x/100)}); return {B:[g],L:[above(g,`최저 ${pc(Math.min(...v))}`,{tone:"bad"}),under(g,"가로: 시간, 세로: 적중률 0~100%")]}; }},
      {n:"원인 맞히기",k:"직접 해보기",h:"단서를 보고 원인을 골라요",legend:EX,
       b:`<p>떨어진 <b>때와 모양</b>이 단서예요.</p>`,
       c:S=>ctl(picks("단서","cl",["1번","2번","3번"],S.cl)+picks("원인","ans",EV,S.ans))+`<p>${CLUE[S.cl][0]}. ${S.ans<0?"":S.ans===CLUE[S.cl][1]?["<b>맞아요.</b> 정해진 시각의 보고서나 백업을 의심해요.","<b>맞아요.</b> 풀이나 서버 메모리를 확인해요.","<b>맞아요.</b> 데워지기 전이라 느린 거예요."][S.ans]:"돌아오는지, 언제 시작했는지 다시 보세요."}</p>`,
       r:`재시작 직후의 느림을 줄이려고 풀 내용을 저장했다 다시 올리는 기능도 있어요.`,
       scene:S=>{ const ic=["doc","gear","loop"], B=EV.map((t,i)=>part("monitor","e"+i,(i-1)*185,0,{icon:ic[i],st:"ok",c:S.ans===i?"#ffc94d":"#7cc4ff"})); return {B,L:B.map((b,i)=>above(b,EV[i],{tone:S.ans===i?(i===CLUE[S.cl][1]?"ok":"bad"):"mute"}))}; }},
      {n:"복제본마다",k:"직접 해보기",h:"합치면 숨어 버려요",legend:EX,
       b:`<p>A는 앱의 읽기 9,000번, B는 보고서 읽기 1,000번을 받아요. 버퍼 풀은 <b>서버마다 따로</b>예요.</p>`,
       c:S=>ctl(picks("어떻게 볼까요?","view",["합쳐서","따로"],S.view))+`<p>${S.view?"A는 <b>99.5%</b>, B는 <b>70%</b>예요. B를 새 주로 올리면 처음에는 앱 읽기가 느릴 수 있어요.":"(8,955 + 700) ÷ 10,000 = <b>96.6%</b>. 조금 낮아 보일 뿐 어디가 문제인지 몰라요."}</p>`,
       r:`지표는 서버별로 모아요. 데워지지 않은 복제본으로 바꾸면 한동안 느려져요.`,
       scene:S=>{ if(!S.view){ const p=pool({w:140,d:140,h:40}); return {B:[p],L:[above(p,"합친 값 96.6%",{tone:"sun"})],V:[[-200,0,0],[200,0,90]]}; } const a=part("db","ra",-130,0,{text:"A",m:"acc"}), b=part("db","rb",150,0,{text:"B",m:"bad",st:"busy"}); return {B:[a,b],L:[above(a,"적중률 99.5%",{tone:"ok"}),under(a,"앱 읽기"),above(b,"적중률 70%",{tone:"bad"}),under(b,"보고서 읽기")]}; }}
    ]};
})();

const BLOATMON=(()=>{
  const UP=[0,200,500,1000,3000], ratio=(dead,live=1000)=>dead/(live+dead);
  const ROWS=[1e4,1e6,1e8], SF=[.2,.05,.01], th=S=>50+ROWS[S.rows]*SF[S.sf];
  const SES=[["보고서",4,"일하는 중"],["주문",0,"일하는 중"],["콘솔",95,"아무것도 안 함"],["집계",30,"일하는 중"]], RATE=500;
  const ROOT=["결제 T1","재고 T2","주문 T3","환불 T4"], WAIT=[null,0,1,1];
  const KILL=[["30분째 노는 트랜잭션이 여럿을 막아요",0,"주인에게 알리고 끊어요."],["2시간짜리 대량 수정이 거의 끝났어요",1,"끊으면 되돌리기도 오래 걸려요."],["잠금을 기다리는 표 바꾸기 뒤로 조회가 섰어요",0,"그 명령을 취소하면 줄이 풀려요."]];
  const FREE=200, GROW=[2,10,40];
  const page=(id,x,y,o)=>part("dbops4Page",id,x,y,o);
  return {id:"bloat-lock-watch",title:"부풀림과 잠금 대기 감시",sub:"죽은 줄이 쌓이거나 줄이 막히기 전에 찾아요.",legend:EX,key:"bloat vacuum autovacuum dead tuple purge undo 잠금 대기 blocking",
    init:()=>({step:0,up:1,rows:2,sf:0,vac:0,pick:-1,lk:-1,cs:0,ans:-1,gr:1}), enter:S=>{ S.pick=-1; S.lk=-1; S.ans=-1; }, changed:(S,k)=>{ if(k==="cs") S.ans=-1; },
    goals:[["죽은 줄 비율",0],["청소를 더 자주",1],["청소를 막는 트랜잭션",3],["막은 쪽 찾고 판단하기",4],["디스크가 차기 전에",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["죽은 줄",num(UP[S.up])+"개",0],["죽은 줄 비율",pct(ratio(UP[S.up])),1]];
      if(s===1) return [["청소를 시작하는 죽은 줄",big(th(S))+"개",1]];
      if(s===2) return [["파일 크기",["100GB","100GB","60GB"][S.vac],1],["다시 쓸 빈자리",["0GB","40GB","0GB"][S.vac],0]];
      if(s===3) return [["못 치우는 죽은 줄",S.pick===2?num(RATE*30)+"개":num(RATE*95)+"개",1]];
      if(s===4) return [["판정",S.lk<0?"–":S.lk===0?"맨 앞 찾음":"아직 뒤쪽",1]];
      if(s===5) return [["판정",S.ans<0?"–":S.ans===KILL[S.cs][1]?"좋아요":"다시",1]];
      return [["남은 공간",FREE+"GB",0],["다 차기까지",FREE/GROW[S.gr]+"일",1]]; },
    steps:[
      {n:"죽은 줄",k:"직접 해보기",h:"고치면 옛 줄이 남아요",
       b:`<p>PostgreSQL은 줄을 고치면 새 줄을 쓰고 옛 줄을 남겨요. 이 <b>죽은 줄</b>이 쌓여 표가 커지는 게 <b>부풀림</b>이에요.</p>`,
       c:S=>ctl(range("청소 전에 고친 횟수 (산 줄 1,000개)","up",S.up,0,4,1,num(UP[S.up])+"번","없음","많이"))+`<p>죽은 줄 ÷ (산 줄 + 죽은 줄) = ${num(UP[S.up])} ÷ ${num(1000+UP[S.up])} = <b>${pct(ratio(UP[S.up]))}</b></p>`,
       r:`pg_stat_user_tables의 n_dead_tup에서 어림값을 봐요. InnoDB는 옛 버전을 undo에 모아요.`,
       scene:S=>{ const n=Math.ceil((1000+UP[S.up])/250), B=seq(n,i=>{ const dead=Math.max(0,Math.min(5,Math.round(UP[S.up]/50)-(i-4)*5)); return page("pg"+i,-180+(i%4)*170,-80+Math.floor(i/4)*140,{n:5,cols:1,w:100,d:110,dead:i<4?0:dead,delay:i*30}); }); return {B,L:[{id:"t",x:-100,y:-160,z:30,dy:-20,text:`쪽 ${n}개`,tone:UP[S.up]?"sun":"ok"}],V:[[-240,-150,0],[390,200,0]]}; }},
      {n:"청소 늘리기",k:"직접 해보기",h:"큰 표는 청소가 늦게 와요",legend:SIM,
       b:`<p>자동 청소(<b>autovacuum</b>)는 죽은 줄이 <b>50 + 줄 수 × 비율</b>을 넘으면 시작해요. 표마다 비율을 낮출 수 있어요.</p>`,
       c:S=>ctl(picks("표의 줄 수","rows",["1만","100만","1억"],S.rows)+picks("비율","sf",["0.2","0.05","0.01"],S.sf))+`<p>50 + ${big(ROWS[S.rows])} × ${SF[S.sf]} = <b>${big(th(S))}개</b>가 쌓여야 시작해요.${th(S)>=5e6?" 그때는 치울 것이 너무 많아요.":""}</p>`,
       r:`0.2는 PostgreSQL의 흔한 기본값이에요. 버전마다 달라요. 청소 속도 제한도 함께 봐요.`,
       scene:S=>{ const t=th(S), h=Math.max(8,Math.log10(t)*26), a=part("db","tb",-170,0,{n:S.rows+2,h:60+S.rows*30,text:"표"}), b=part("bar","th",50,0,{h,m:t>=5e6?"bad":"sun",grow:1}), g=part("hub","vac",220,0,{icon:"loop"}); return {B:[a,b,g],L:[under(a,`${big(ROWS[S.rows])} 줄`),above(b,`죽은 줄 ${big(t)}개`,{tone:t>=5e6?"bad":"sun"}),under(g,"자동 청소")],W:[{...link(b,g),flow:go2(1+S.sf)}],V:[[50,0,230]]}; }},
      {n:"파일 크기",k:"직접 해보기",h:"청소해도 파일은 잘 안 줄어요",
       b:`<p>100GB 표에서 40GB가 죽은 줄이에요. 두 가지 청소를 견줘 보세요.</p>`,
       c:S=>ctl(picks("무엇을 할까요?","vac",["아직","보통 청소","표 다시 쓰기"],S.vac))+`<p>${["죽은 줄이 자리를 차지해요.","자리를 <b>다시 쓸 수 있게</b> 표시해요. 파일 크기는 대개 그대로예요.","산 줄만 새 파일에 옮겨 줄어요. 대신 <b>표가 잠기고</b> 60GB가 더 필요해요."][S.vac]}</p>`,
       r:`PostgreSQL의 VACUUM FULL은 그동안 읽기도 막아요. 잠금이 짧은 도구도 따로 있어요.`,
       scene:S=>{ const B=seq(S.vac===2?3:5,i=>page("pg"+i,-240+i*130,0,{n:5,cols:1,w:100,d:120,dead:S.vac===0?2:0,free:S.vac===1?2:0})); return {B,L:[{id:"t",x:0,y:-90,z:30,dy:-30,text:["100GB · 죽은 줄 40GB","100GB · 빈자리 40GB","60GB"][S.vac],tone:["bad","sun","ok"][S.vac]}],V:[[-300,0,0],[340,0,0]]}; }},
      {n:"오래 열린 것",k:"직접 해보기",h:"누가 청소를 막고 있을까요?",
       b:`<p>열린 트랜잭션이 볼 수 있는 옛 줄은 못 치워요. 분당 500개가 죽어요.</p>`,
       c:S=>ctl(picks("끊어 볼 연결","pick",SES.map(s=>`${s[0]} ${s[1]}분`),S.pick))+`<p>${S.pick<0?"가장 오래 열린 것을 찾아요.":S.pick===2?"95분짜리를 끊었어요. 이제 다음으로 오래된 30분짜리까지만 남아요.":"아직 95분짜리가 열려 있어요. 달라지지 않아요."}</p>`,
       r:`pg_stat_activity의 xact_start를 봐요. 시간 제한을 걸어 둘 수도 있어요. MySQL도 purge가 밀려요.`,
       scene:S=>{ const B=SES.map((s,i)=>part("laptop","s"+i,-270+i*180,0,{w:90,d:68,h:70,ui:S.pick===i?"err":i===2?"wait":"web"})), c=SES.map((s,i)=>part("bar","age"+i,-270+i*180,-130,{w:36,d:36,h:6+s[1]*1.5,m:i===2?"bad":"steel"})); return {B:[...c,...B],L:[...B.map((b,i)=>under(b,SES[i][2],{tone:S.pick===i?"bad":"mute"})),...c.map((b,i)=>above(b,SES[i][1]+"분",{tone:i===2&&S.pick!==2?"bad":"mute"}))]}; }},
      {n:"맨 앞 찾기",k:"직접 해보기",h:"줄 맨 앞의 막는 쪽을 찾아요",
       b:`<p>화살표는 “이쪽을 <b>기다려요</b>”라는 뜻이에요. 모두가 멈춘 원인을 눌러 보세요.</p>`,
       c:S=>ctl(picks("원인","lk",ROOT,S.lk))+`<p>${S.lk<0?"누구를 풀어야 다 풀릴까요?":S.lk===0?"<b>T1</b>은 아무도 기다리지 않으면서 잠금을 쥐고 있어요. 여기부터 봐요.":S.lk===1?"T2는 둘을 막지만 자기도 T1을 기다려요.":"이쪽은 기다리기만 해요."}</p>`,
       r:`PostgreSQL은 pg_blocking_pids(), MySQL은 sys.innodb_lock_waits로 막는 쪽을 찾아요.`,
       scene:S=>{ const at=[[180,0],[0,0],[-200,-120],[-200,130]], B=at.map(([x,y],i)=>part("server","tx"+i,x,y,{w:70,d:60,h:80,n:3,m:i===S.lk?(i?"sun":"bad"):"navy",icon:"lock",st:i?"busy":"ok"})); return {B,L:B.map((b,i)=>(i===1||i===2?above:under)(b,ROOT[i],{tone:i===S.lk?(i?"sun":"bad"):"mute"})),W:[1,2,3].map(i=>({...link(B[i],B[WAIT[i]],{at:i>1?-100:undefined}),arrow:1,tone:"acc"}))}; }},
      {n:"끊기 판정",k:"직접 해보기",h:"끊을까요, 기다릴까요?",
       b:`<p>끊으면 그 일은 <b>처음으로 되돌아가요</b>. 상황을 보고 정해 보세요.</p>`,
       c:S=>ctl(picks("상황","cs",["1번","2번","3번"],S.cs)+picks("어떻게 할까요?","ans",["끊거나 취소","기다리기"],S.ans))+`<p>${KILL[S.cs][0]}. ${S.ans<0?"":`<b>${S.ans===KILL[S.cs][1]?"좋아요.":"다시 생각해요."}</b> ${S.ans===KILL[S.cs][1]?KILL[S.cs][2]:""}`}</p>`,
       r:`끊기 전에 무슨 일인지, 되돌리는 데 얼마나 걸릴지 먼저 봐요.`,
       scene:S=>{ const k=S.cs, a=part(k===0?"laptop":"server","blk",90,0,k===0?{ui:"wait"}:{h:90,m:k===1?"acc":"sun",icon:k===2?"gear":"doc",st:k===1?"busy":"ok"}), c=part("crowd","wt",-160,0,{w:150,d:120,n:k===2?12:5}), br=part("breaker","br",250,0,{open:S.ans===0?1:0}); return {B:[c,a,br],L:[under(c,"기다리는 요청"),above(a,["노는 연결","대량 수정 99%","표 바꾸기 명령"][k],{tone:"sun"}),under(br,S.ans===0?"끊음":"그대로")],W:[{...link(c,a),flow:S.ans===0?go2():null}]}; }},
      {n:"디스크",k:"직접 해보기",h:"차기 전에 며칠 남았을까요?",
       b:`<p>남은 공간은 <b>200GB</b>예요. 다 차면 쓰기가 실패하거나 서버가 멈출 수 있어요.</p>`,
       c:S=>ctl(picks("하루에 늘어나는 양","gr",GROW.map(g=>g+"GB"),S.gr))+`<p>200 ÷ ${GROW[S.gr]} = <b>${FREE/GROW[S.gr]}일</b>. ${S.gr===2?"지금 원인을 찾고 공간을 늘려야 해요.":S.gr===1?"이번 주 안에 계획을 세워요.":"여유가 있어도 늘어나는 속도는 지켜봐요."}</p>`,
       r:`오래 안 받는 복제 슬롯 때문에 WAL이 쌓이기도 해요. 로그 파일을 손으로 지우면 안 돼요.`,
       scene:S=>{ const g=GROW[S.gr], k=part("bucket","bk",-60,0,{w:140,d:140,h:180,n:8,max:10}), c=part("clock","ck",190,0,{w:100,d:100,h:120,t:Math.min(.97,g/42),st:S.gr===2?"bad":"ok"}); return {B:[k,c],L:[under(k,"디스크"),above(c,`${FREE/g}일 남음`,{tone:S.gr===2?"bad":"sun"})]}; }}
    ]};
})();

const DRILL=(()=>{
  const CAUSE=["CPU 부족","잠금 대기","디스크 가득"], FIRST=["서버 키우기","막는 쪽 확인","DB 재시작"];
  const MAKE=2000, BACK=600000, FIX=[["그대로 둠",2200],["복제본의 보고서 멈춤",3000],["병렬 적용 늘림",5000]];
  const ORDER=["옛 주 막기","최신 복제본 고르기","새 주로 올리기","앱 연결 바꾸기","쓰기 확인"], SHOW=[3,1,4,0,2];
  const TIMES=["14:00","14:30","14:36","14:38","15:00"], MIN=[840,870,876,878,900], BAD=877;
  const APPS=[2,5,10,20], LIMIT=200, need=S=>APPS[S.ap]*20;
  const TARGET=[1,5,30], PLAN=[["매일 백업만",1440,180],["백업 + 로그 모으기",5,180],["대기 복제본 + 로그",1,3]];
  const TOOL=["읽기 복제본","파티션 떼기","연결 풀","시점 복구","펜싱"];
  const PAIR=[["지난달보다 오래된 기록을 빨리 치우고 싶어요",1],["잘못 지운 표를 어제 오후 상태로 살려야 해요",3],["앱 서버를 늘렸더니 접속이 거절돼요",2],["옛 주가 살아 있는지 확실하지 않아요",4],["조회가 많아 주가 바빠요",0]];
  const span=m=>m>=60?num1(m/60)+"시간":num1(m)+"분";
  const restore=(min)=>30+Math.round((min-120)/60*2); // 백업 200GB를 풀고, 그 뒤 로그를 재생해요
  return {id:"incident-drill",title:"장애 훈련",sub:"사고가 나기 전에 손에 익혀 둬요.",legend:EX,key:"장애 훈련 runbook RTO RPO 대응 순서 복구 연습",
    init:()=>({step:0,c:-1,a:-1,fix:0,done:0,msg:0,t:1,ap:3,bn:0,goal:1,pl2:0,q:0,ans:-1,ok:0}), enter:S=>{ S.c=S.a=S.ans=-1; S.done=S.msg=S.q=S.ok=0; },
    changed:(S,k)=>{ if(k==="pick"){ if(S.pick===S.done){ S.done++; S.msg=0; } else S.msg=1; } if(k==="ans"&&S.ans===PAIR[S.q][1]) S.ok|=1<<S.q; if(k==="q") S.ans=-1; },
    acts:{again:S=>{ S.done=0; S.msg=0; }},
    goals:[["느려졌을 때",0],["복제본 지연 대처",1],["전환 순서와 복구 시각",2],["연결이 가득 찼을 때",4],["목표와 도구 짝짓기",5]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["원인",S.c<0?"–":S.c===1?"맞아요":"다시",0],["첫 조치",S.a<0?"–":S.a===1?"맞아요":"다시",1]];
      if(s===1){ const a=FIX[S.fix][1]; return [["지금 지연",num(BACK/a)+"초",0],["따라잡기까지",span(BACK/(a-MAKE)/60),1]]; }
      if(s===2) return [["맞춘 순서",S.done+" / 5",1]];
      if(s===3) return [["되돌릴 시각",TIMES[S.t],0],["복구 시간","약 "+restore(MIN[S.t])+"분",1]];
      if(s===4) return [["필요한 연결",num(S.bn?40:need(S))+"개",1],["한도",LIMIT+"개",0]];
      if(s===5){ const p=PLAN[S.pl2]; return [["잃는 양","길면 "+span(p[1]),1],["복구","약 "+span(p[2]),1]]; }
      return [["맞힌 짝",seq(5,i=>S.ok>>i&1).filter(Boolean).length+" / 5",1]]; },
    steps:[
      {n:"느려졌다",k:"직접 해보기",h:"훈련 1: 갑자기 느려졌어요",
       b:`<p>답 시간이 20ms에서 <b>4초</b>로. CPU는 15%, 잠금 대기 80개, 디스크 여유는 충분해요.</p>`,
       c:S=>ctl(picks("원인 후보","c",CAUSE,S.c)+picks("먼저 할 일","a",FIRST,S.a))+`<p>${S.c<0?"지표를 다시 읽고 골라 보세요.":S.c!==1?"CPU도 디스크도 여유가 있어요. 다른 숫자를 봐요.":S.a<0?"맞아요. 그럼 무엇부터 할까요?":S.a===1?"<b>좋아요.</b> 맨 앞의 막는 쪽을 찾은 뒤 판단해요.":"원인을 확인하기 전이에요. 같은 일이 또 생길 수 있어요."}</p>`,
       r:`한 일과 시각을 바로 적어 두면 나중에 원인을 찾기 쉬워요.`,
       scene:S=>{ const v=[["답 시간","4초","bad"],["CPU","15%","ok"],["잠금 대기","80","bad"],["디스크","여유","ok"]], B=v.map((q,i)=>part("monitor","m"+i,i%2?110:-110,i<2?-100:100,{w:130,h:104,text:q[1],st:q[2]==="bad"?"bad":"ok"})); return {B,L:B.map((b,i)=>(i<2?above:under)(b,v[i][0],{tone:S.c===1&&i===2?"sun":"mute"}))}; }},
      {n:"뒤처진다",k:"직접 해보기",h:"훈련 2: 복제본이 뒤처져요",legend:SIM,
       b:`<p>쌓인 변경이 <b>60만 개</b>, 주는 초당 2,000개를 만들어요. 지연은 쌓인 양 ÷ 적용 속도예요.</p>`,
       c:S=>{ const a=FIX[S.fix][1]; return ctl(picks("대처","fix",["그대로","보고서 멈춤","병렬 적용"],S.fix))+`<p>적용 초당 ${num(a)}개. 지연은 ${num(BACK/a)}초이고, 다 따라잡으려면 60만 ÷ (${num(a)} − 2,000) = <b>${num(BACK/(a-MAKE))}초</b>예요.</p>`; },
       r:`따라잡는 동안 방금 쓴 것을 읽는 질문은 주로 보내요. 적용 속도 값은 예시예요.`,
       scene:S=>{ const a=FIX[S.fix][1], p=part("db","pri",-250,0,{text:"주",m:"acc"}), r=part("db","rep",250,0,{text:"복",st:S.fix<2?"busy":"ok"}), b=part("belt","bt",0,0,{w:270,d:60,h:30}), q=seq(S.fix===0?6:S.fix===1?4:2,i=>part("pack","q"+i,100-i*46,0,{z:30,m:"sun"})); return {B:[p,b,...q,r],L:[under(p,"초당 2,000개"),under(r,`초당 ${num(a)}개 적용`),{id:"t",x:0,y:0,z:80,dy:-40,text:"밀린 60만 개",tone:S.fix<2?"bad":"sun"}]}; }},
      {n:"주가 죽었다",k:"직접 해보기",h:"훈련 3: 순서를 맞춰요",
       b:`<p>주가 답이 없어요. 할 일을 <b>해야 하는 순서대로</b> 눌러 보세요.</p>`,
       c:S=>ctl((S.done<5?`<div class="lb">다음에 할 일</div><div class="picks">${SHOW.filter(i=>i>=S.done).map(i=>`<button type="button" data-set="pick" data-val="${i}" aria-pressed="false">${ORDER[i]}</button>`).join("")}</div>`:"")+act("again","처음부터",1))+`<p>${S.done===5?"<b>순서가 맞아요.</b> 마지막으로 남은 복제본도 새 주를 따르게 해요.":S.msg?["옛 주가 살아 있으면 주가 둘이 돼요.","어느 복제본이 앞선지 먼저 봐요.","고른 복제본을 올려야 해요.","앱이 아직 새 주를 몰라요."][S.done]:S.done?`좋아요. ${S.done}개 맞췄어요.`:"첫 번째는 무엇일까요?"}</p>`,
       r:`이 순서를 문서(런북)로 적고 연습해 둬요. 새벽에는 기억이 믿을 게 못 돼요.`,
       scene:S=>{ const B=ORDER.map((t,i)=>part("bar","s"+i,-240+i*120,0,{w:70,d:70,h:i<S.done?30+i*22:12,m:i<S.done?"acc":"steel"})); return {B,L:B.map((b,i)=>i<S.done?above(b,ORDER[i]):under(b,(i+1)+"번째")),V:[[0,0,190],[0,0,-40]]}; }},
      {n:"지웠다",k:"직접 해보기",h:"훈련 4: 복구 시각을 골라요",
       b:`<p>02:00에 전체 백업, 그 뒤 로그를 모았어요. <b>14:37</b>에 누가 주문을 지웠어요. 어디까지 되살릴까요?</p>`,
       c:S=>{ const m=MIN[S.t]; return ctl(picks("되돌릴 시각","t",TIMES,S.t))+`<p>${m>BAD?"지운 일까지 다시 재생돼서 <b>주문이 또 사라져요.</b>":m===876?"지우기 <b>직전</b>이에요. 가장 적게 잃어요.":`지운 주문은 살지만 ${TIMES[S.t]}~14:37의 정상 쓰기 ${BAD-m}분치가 빠져요.`}</p>`; },
       r:`원본은 두고 새 서버에 복구해 확인해요. 그 뒤의 주문은 원본에서 따로 옮겨요.`,
       scene:S=>{ const m=MIN[S.t], full=part("pack","full",-270,0,{w:80,d:70,h:60,m:"acc",text:"백업"}), B=[full], L=[under(full,"02:00")]; TIMES.forEach((t,i)=>{ const x=-150+i*95+(i>2?40:0), b=part("pack","lg"+i,x,0,{w:52,d:52,h:30,m:MIN[i]<=m?"sun":"off"}); B.push(b); if(i===S.t) L.push(above(b,`${t}까지`,{tone:"sun"})); }); const d=part("doc","boom",-150+2*95+67,0,{w:30,d:14,h:70,m:"bad"}); B.push(d); L.push(under(d,"14:37 삭제",{tone:"bad"})); return {B,L,V:[[0,0,130]]}; }},
      {n:"가득 찼다",k:"직접 해보기",h:"훈련 5: 연결이 가득 찼어요",legend:SIM,
       b:`<p>DB 한도는 <b>200개</b>, 앱 서버마다 풀이 <b>20개</b>예요.</p>`,
       c:S=>ctl(range("앱 서버","ap",S.ap,0,3,1,APPS[S.ap]+"대","2대","20대")+picks("중간 풀","bn",["없음","있음 (40개)"],S.bn))+`<p>${S.bn?"중간 도구가 앱의 연결을 받고, DB에는 <b>40개</b>만 열어요.":`${APPS[S.ap]} × 20 = <b>${need(S)}개</b>. ${need(S)>LIMIT?"한도를 넘어 새 연결이 거절돼요.":"한도 안이에요."}`}</p>`,
       r:`한도만 올리면 메모리를 더 써요. 안 돌려주는 연결이 없는지도 봐요.`,
       scene:S=>{ const n=APPS[S.ap], k=Math.min(n,5), over=!S.bn&&need(S)>LIMIT, a=seq(k,i=>part("server","ap"+i,-220,(i-(k-1)/2)*90,{w:56,d:48,h:56,n:2,m:"teal"})), d=part("db","db",200,0,{st:over?"bad":"ok",text:"DB"}), h=S.bn?part("hub","bn",30,0):null; return {B:[...a,...(h?[h]:[]),d],L:[{id:"al",x:-220,y:(k/2)*90+30,z:0,dy:20,text:`앱 서버 ${n}대`,tone:"mute"},above(d,over?"거절!":"여유",{tone:over?"bad":"ok"}),...(h?[above(h,"중간 풀",{tone:"sun"})]:[])],W:[...a.map(x=>({...link(x,h||d,{at:-90}),flow:go2(2,over?"bad":"sun",1)})),...(h?[{...link(h,d),flow:go2()}]:[])]}; }},
      {n:"목표 정하기",k:"직접 해보기",h:"얼마나 잃고 멈춰도 될까요?",
       b:`<p>잃어도 되는 양의 목표가 <b>RPO</b>, 다시 살아나기까지의 목표가 <b>RTO</b>예요. 둘 다 <b>5분 안</b>이 목표라고 해요.</p>`,
       c:S=>{ const p=PLAN[S.pl2], a=p[1]<=5, b=p[2]<=5; return ctl(picks("준비","pl2",PLAN.map(q=>q[0]),S.pl2))+`<p>RPO ${a?"<b>통과</b>":"실패"}, RTO ${b?"<b>통과</b>":"실패"}. ${["하루치를 잃을 수 있어요.","거의 안 잃지만 복원이 오래 걸려요.","둘 다 맞춰요. 지운 실수는 복제본도 따라 지워서 백업도 필요해요."][S.pl2]}</p>`; },
       r:`시간은 예시예요. 실제로 복구를 해 보고 잰 값을 써야 해요.`,
       scene:S=>{ const d=part("db","pri",-190,0,{text:"주",m:"acc"}), B=[d], L=[under(d,"운영 중")]; const b=part("safe","bk",60,-120,{icon:"save"}); B.push(b); L.push(above(b,"백업")); if(S.pl2>=1){ const g=part("belt","lg",60,30,{w:150,d:40,h:22}); B.push(g); L.push(under(g,"로그 모음")); } if(S.pl2===2){ const r=part("db","sb",260,60,{text:"대"}); B.push(r); L.push(under(r,"대기 복제본",{tone:"sun"})); } return {B,L,W:[{...link(d,b),flow:go2(3)}],V:[[300,80,100]]}; }},
      {n:"짝짓기",k:"직접 해보기",h:"마지막: 상황에 도구를 짝지어요",
       b:`<p>상황 5개에 알맞은 도구를 골라요.</p>`,
       c:S=>ctl(picks("상황","q",["1","2","3","4","5"].map((t,i)=>t+(S.ok>>i&1?" ✓":"")),S.q)+picks("도구","ans",TOOL,S.ans))+`<p>${PAIR[S.q][0]}. ${S.ans<0?"":S.ans===PAIR[S.q][1]?"<b>맞아요.</b>":"이 문제를 직접 풀지는 않아요."}</p>`,
       r:`증상을 정확히 말할 수 있으면 반은 푼 셈이에요.`,
       scene:S=>{ const at=[[-200,-90],[0,-90],[200,-90],[-100,110],[100,110]], mk=[["db",{text:"읽"}],["drawers",{w:90,d:56,h:90}],["hub",{w:90,d:80}],["clock",{}],["breaker",{}]], B=TOOL.map((t,i)=>part(mk[i][0],"tl"+i,at[i][0],at[i][1],{...mk[i][1]})); return {B,L:B.map((b,i)=>(i<3?above:under)(b,TOOL[i],{tone:S.ans===i?(i===PAIR[S.q][1]?"ok":"bad"):"mute"}))}; }}
    ]};
})();
