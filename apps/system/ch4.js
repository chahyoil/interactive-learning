"use strict";
/* ═════════ 4장 데이터 나누기 ═════════ */
// 새 부품 둘: 원 위에 놓는 동그란 말(peg)과 물건이 보이는 장바구니(basket)
ART.peg=(w,d,h,o)=>{ const m=mat(o,"steel"); return cyl(w/2,d/2,0,w/2-1,h,m)+(o.text?word(o.text,"S",w/2,d/2,h,o.fs||w*.5,/^(sun|steel|white|card|off)$/.test(o.st==="off"?"off":o.m||"steel")?"#1c2940":"#fff"):""); };
SIZE.peg=[34,34,14];
ART.basket=(w,d,h,o)=>{ const it=o.items||[], n=Math.max(3,it.length), g=(w-16)/n, m=MAT.steel; let s=cube(0,0,0,w,d,6,m)+cube(0,0,6,w,5,h*.55,m)+cube(0,5,6,5,d-5,h*.55,m);
  it.forEach(([t,c],i)=>{ s+=cube(9+i*g,d*.24,6,g-5,d*.5,h*.72,MAT[c])+word(t,"T",9+i*g+(g-5)/2,d*.49,6+h*.72,Math.min(17,g*.42),c==="acc"||c==="violet"||c==="bad"?"#fff":"#23211d"); });
  s+=onR(5,6,d-5,h*.3,w,"rgba(183,195,209,.75)",'class="k"')+onF(0,6,w,h*.3,d,"rgba(223,230,238,.8)",'class="k"'); return s+line([[w*.5,0,h*.55+6],[w*.5,0,h*1.15],[w*.5,d,h*1.15],[w*.5,d,h*.36]],"#35445f",3.2); };
SIZE.basket=[150,80,56];

const REPLICA=(up0=>{
  // 윗면에 글자나 그림이 있는 원통은 이름표를 더 위로 올려요
  const above=(b,t,o={})=>up0(b,t,{dy:(b.art==="db"||b.art==="peg")&&(b.icon||b.text)?-(b.d*.354+14):-26,...o});
  const CAP=1000, MIX=[.1,.5], LAG=[120,300], CITY=[["서울",0],["런던",8860],["뉴욕",11050]], rtt=k=>k?2*k/200:2;
  const per=S=>{ const w=2000*MIX[S.mix]; return w+(2000-w)/(S.rep+1); };
  // 새로고침마다 읽는 곳: 안내원이 섞어 보내기 / 늘 같은 복사본 / 대표
  const NODE=["대표","복사본 ㄱ","복사본 ㄴ"], WAY=[k=>[0,2,1,2,1,0][k],()=>2,()=>0], isNew=(n,t)=>n===0||t>=LAG[n-1];
  // 1년 동안 짧은 멈칫(평균 2초) 300번, 진짜 고장 2번. 새 대표를 세우는 데 20초
  const WAIT=[1,3,5,10,30,60], year=memo(T=>{ const r=rng(21); let f=0; for(let i=0;i<300;i++) if(expo(r,2)>T) f++; return {f,down:2*(T+20)+f*20}; });
  const HOW=["나중 것만 남기기","둘 다 두고 묻기"], DELAY=150;
  const db=(id,x,y,o={})=>part("db",id,x,y,o);
  return {id:"replication",title:"복제",sub:"똑같은 데이터를 여러 곳에 두면 읽기가 빨라지고 고장에도 버텨요.",legend:EX,key:"replication 리더 팔로워 복제 지연 동기 비동기 장애 조치 failover 멀티 리더 리전",
    init:()=>({step:0,users:3,rep:1,mix:0,t:60,way:0,log:[],sync:0,down:0,w:1,gap:50,how:0,city:2,near:0}),
    enter:S=>{ S.down=0; S.log=[]; }, changed:(S,k)=>{ if(k==="way") S.log=[]; if(k==="sync") S.down=0; },
    acts:{look:S=>{ if(S.log.length>=6){ S.log=[]; return; } const k=S.log.length, n=WAY[S.way](k), t=(k+1)*80; S.log.push({n,t,ok:isNew(n,t)}); }, kill:S=>{ S.down=1; }, heal:S=>{ S.down=0; }},
    goals:[["한 대의 한계",0],["복사본으로 읽기 나누기",1],["늦는 복사본과 내가 쓴 글",3],["대표가 고장 났을 때",4],["대표나 지역이 여럿일 때",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["들어오는 요청",`초당 ${num(S.users*200)}개`,1],["한 대의 한계",`초당 ${num(CAP)}개`,0]]; if(s===1) return [["데이터베이스",S.rep+1+"대",0],["한 대가 하는 일",`초당 ${num(per(S))}개`,1]]; if(s===2) return [["바꾼 뒤 지난 시간",S.t+"ms",1]];
      if(s===3) return [["저장한 뒤",S.log.length*80+"ms",0],["옛 이름을 본 횟수",S.log.filter(l=>!l.ok).length+"번",1]]; if(s===4) return [["기다리는 방식",S.sync?"동기":"비동기",0],["사라진 기록",S.down?(S.sync?"없음":"1개"):"–",1]];
      if(s===5){ const y=year(WAIT[S.w]); return [["괜히 바꾼 횟수",y.f+"번",1],["1년에 멈춘 시간",y.down>=600?num(y.down/60)+"분":y.down+"초",1]]; } if(s===6) return [["옮겨 가는 시간",DELAY+"ms",0],["부딪힘",S.gap<DELAY?"있어요":"없어요",1]];
      const k=rtt(CITY[S.city][1]); return [["읽기",ms(S.near?2:k),1],["쓰기",ms(k),0]]; },
    steps:[
      {n:"한계",k:"직접 해보기",h:"한 대로는 언젠가 모자라요",
       b:`<p>서버는 똑같은 걸 여러 대 두면 되지만, 데이터는 <b>한 곳에 쌓여요.</b> 그래서 데이터베이스가 먼저 막히는 일이 많아요.</p>`,
       c:S=>ctl(range("동시에 쓰는 사람","users",S.users,1,10,1,S.users+"천 명","1천 명","1만 명"))+`<p>${S.users*200<=CAP?"아직은 한 대로 버텨요.":`초당 ${num(S.users*200-CAP)}개가 넘쳐요. 나눌 방법이 필요해요.`}</p><p>방법은 크게 둘이에요. <b>똑같이 복사</b>하거나, <b>조각으로 쪼개요.</b></p>`,
       scene:S=>{ const over=S.users*200>CAP, u=part("crowd","cr",-230,0,{w:190,d:150,n:S.users}), d=db("db0",90,0,{w:130,d:130,h:116,n:4,st:over?"bad":S.users>3?"busy":"ok"}); return {B:[u,d],L:[under(u,"한 사람이 1천 명"),above(d,over?"감당 못 해요":"괜찮아요",{tone:over?"bad":"ok"}),under(d,"데이터베이스")],W:[{...link(u,d),flow:go2(over?1:2,over?"bad":"sun",Math.min(5,1+Math.ceil(S.users/2)))}]}; }},
      {n:"읽기 나누기",k:"직접 해보기",h:"똑같은 복사본을 만들어요",
       b:`<p>쓰기는 <b>대표</b>가 받고, 바뀐 내용을 복사본에 전해요. 읽기는 모두가 나눠서 해요. 이게 <b>복제</b>예요. 요청은 초당 2,000개예요.</p>`,
       c:S=>ctl(range("복사본","rep",S.rep,0,4,1,S.rep+"대","없음","4대")+picks("요청 중 쓰기","mix",["10%","50%"],S.mix))+`<p>한 대에 초당 ${num(per(S))}개. ${per(S)>CAP?(S.mix?"쓰기는 모든 복사본이 <b>똑같이 다시 해야</b> 해서, 복사본을 늘려도 해결되지 않아요.":"아직 한계 1,000개를 넘어요."):"한계 1,000개 안쪽이라 괜찮아요."}</p>`,
       r:`많은 서비스는 쓰기보다 읽기가 훨씬 많아요. 그럴 때 복제가 잘 맞아요.`,
       scene:S=>{ const bad=per(S)>CAP, l=db("db0",-130,0,{w:104,d:104,h:100,st:bad?"bad":"ok",icon:"crown"}), v=seq(S.rep,i=>db("rp"+i,60+Math.floor(i/2)*160,(i%2?90:-90),{m:"teal",st:bad?"busy":"ok",delay:i*70})), a=part("server","app",-310,0,{m:"acc"}); return {B:[a,l,...v],W:[{...link(a,l),flow:go2(1.6)},...v.map((b,i)=>({...link(l,b,{at:-45}),flow:go2(i>1?3:2,"acc",1)}))],L:[under(a,"우리 서버"),above(l,`대표 · 초당 ${num(per(S))}개`,{tone:bad?"bad":"ok"}),...v.map((b,i)=>(i%2?under:above)(b,"복사본",{tone:"mute"}))],V:[[270,-130,0],[270,130,0]]}; }},
      {n:"늦는 복사본",k:"직접 해보기",h:"방금 바꿨는데 옛날 이름이 보여요",
       b:`<p>대표에서 이름을 ‘새봄’으로 바꿨어요. 복사본에는 <b>조금 늦게</b> 도착해요. 이 차이가 <b>복제 지연</b>이에요. 시간을 움직여 보세요.</p>`,
       c:S=>{ const ok=LAG.filter(v=>S.t>=v).length; return ctl(range("바꾼 뒤 지난 시간","t",S.t,0,400,20,S.t+"ms","방금","0.4초"))+`<p>${ok===2?"이제 어디서 읽어도 새 이름이에요. 결국에는 모두 같아져요.":ok?"복사본끼리도 답이 달라요. 어디서 읽느냐에 따라 이름이 바뀌어 보여요.":"지금 복사본에서 읽으면 <b>옛 이름</b>이 나와요. 고장이 아니라 아직 도착하지 않은 거예요."}</p>`; },
       r:`잠깐 다르다가 결국 같아지는 성질을 ‘최종 일관성’이라고 불러요.`,
       scene:S=>{ const l=db("db0",-220,0,{text:"새봄",fs:24,m:"sun",w:104,d:104,h:90}), v=LAG.map((lag,i)=>{ const ok=S.t>=lag; return db("rp"+i,170,i?130:-130,{text:ok?"새봄":"옛봄",fs:24,m:ok?"sun":"teal",w:104,d:104}); }), pk=LAG.map((lag,i)=>({f:S.t/lag,i})).filter(p=>p.f<1&&p.f>0).map(({f,i})=>part("mail","pk"+i,-150+f*250,(i?1:-1)*(f<.5?0:130),{z:4,m:"sun"}));
         return {B:[l,...v,...pk],W:v.map(b=>link(l,b,{at:-25})),L:[above(l,"대표"),...v.map((b,i)=>above(b,`${LAG[i]}ms 뒤 도착`,{tone:S.t>=LAG[i]?"ok":"mute"}))]}; }},
      {n:"내가 쓴 글",k:"직접 해보기",h:"내가 고친 건 나한테 바로 보여야 해요",
       b:`<p>이름을 저장하고 새로고침을 해요. 남이 잠깐 옛 이름을 보는 건 괜찮아도, <b>내가 못 보면</b> 저장이 안 된 줄 알아요.</p>`,
       c:S=>{ const g=S.log, flip=g.some((l,i)=>!l.ok&&g.slice(0,i).some(q=>q.ok)), last=g.at(-1); return ctl(picks("읽는 곳","way",["섞어서","늘 같은 복사본","고친 직후엔 대표"],S.way)+GAP+act("look",g.length>=6?"처음부터":"새로고침"))+`<p>${!last?"새로고침을 눌러 보세요. 한 번에 80ms씩 지나요.":flip&&!last.ok?"새 이름이 나왔다가 <b>옛 이름으로 되돌아갔어요!</b>":!last.ok?"분명히 저장했는데 <b>옛 이름</b>이 나와요.":S.way===2?"대표는 늘 최신이라 <b>바로 새 이름</b>이 보여요.":S.way===1?"늦었지만, 새 이름이 나온 뒤로는 되돌아가지 않아요.":"이번에는 새 이름이 나왔어요."}</p>`; },
       r:`방금 고친 사람만, 잠깐만 대표에서 읽게 해요. 모두가 대표로 몰리면 복사본을 둔 보람이 없어요.`,
       scene:S=>{ const last=S.log.at(-1), t=S.log.length*80, me=part("phone","me",-290,0,{w:60,h:108,text:!last?"저장!":last.ok?"새봄":"옛봄",st:last&&!last.ok?"bad":"ok"}), v=[0,1,2].map(i=>{ const ok=isNew(i,t); return db(i?"rp"+(i-1):"db0",-20,(i-1)*140,{m:ok?"sun":"teal",text:ok?"새봄":"옛봄",fs:21}); }), h=S.log.map((l,i)=>part("doc","h"+i,230,-160+i*62,{w:44,h:52,m:l.ok?"green":"bad"}));
         return {B:[me,...v,...h],W:v.map((b,i)=>({...link(me,b,{at:-150}),flow:last?.n===i?{...go2(1,last.ok?"green":"bad"),rev:1}:null})),L:[under(me,"나"),...v.map((b,i)=>above(b,NODE[i],{tone:last?.n===i?"sun":"mute"})),...(h.length?[above(h[0],"본 차례",{tone:"mute"})]:[])],V:[[250,-160,60],[250,170,0]]}; }},
      {n:"대표 고장",k:"직접 해보기",h:"복사본이 대표를 이어받아요",
       b:`<p>기록 5개를 썼어요. <b>비동기</b>는 복사본을 기다리지 않고 ‘됐어요’라고 답하고, <b>동기</b>는 복사본 하나가 받을 때까지 기다려요.</p>`,
       c:S=>ctl(picks("방식","sync",["비동기","동기"],S.sync)+GAP+(S.down?act("heal","처음으로"):act("kill","대표 고장 내기")))+`<p>${!S.down?"대표를 고장 내 보세요. 가장 앞선 복사본이 새 대표가 돼요.":S.sync?"새 대표가 5번까지 다 갖고 있어요. 대신 쓸 때마다 복사본을 기다리느라 느려요.":"빠르게 답했지만 <b>5번 기록이 사라졌어요.</b> 사용자에게는 이미 ‘저장됐어요’라고 말한 뒤예요."}</p>`,
       scene:S=>{ const len=[5,S.sync?5:4,3], B=[], L=[], nm=["대표","복사본","복사본"]; len.forEach((n,r)=>{ const y=-140+r*140, dead=S.down&&r===0, lead=S.down?r===1:r===0, b=db(r?"rp"+(r-1):"db0",-220,y,{st:dead?"bad":"ok",m:dead?"off":lead?"violet":"teal",icon:lead?"crown":undefined}); B.push(b); L.push(above(b,dead?"고장":lead&&S.down?"새 대표":nm[r],{tone:dead?"bad":lead?"":"mute"})); for(let i=0;i<n;i++) B.push(part("pack",`e${r}_${i}`,-110+i*66,y,{w:50,d:42,h:34,text:String(i+1),fs:20,m:dead?"off":i===4?"sun":"card",delay:i*40})); });
         if(S.down) L.push({id:"lo",x:-110+4*66,y:0,z:S.sync?34:0,dy:S.sync?-28:0,text:S.sync?"다 남았어요":"5번이 없어요",tone:S.sync?"ok":"bad"}); return {B,L,V:[[190,-140,0],[190,140,0]]}; }},
      {n:"언제 바꿀까",k:"직접 해보기",h:"조용하면 바로 고장일까요?",legend:SIM,
       b:`<p>대표가 답이 없어도 잠깐 바쁜 것일 수 있어요. 몇 초를 기다렸다가 새 대표를 세울까요? 바꾸는 동안 <b>20초</b>는 쓰기가 멈춰요.</p>`,
       c:S=>{ const T=WAIT[S.w], y=year(T); return ctl(range("기다리는 시간","w",S.w,0,5,1,T+"초","1초","60초"))+`<p>${S.w<3?`너무 급해요. 멀쩡한 대표를 <b>${y.f}번</b>이나 바꿨어요. 바꿀 때마다 20초씩 멈춰요.`:S.w===3?`괜히 바꾼 일이 ${y.f?`${y.f}번뿐이고`:"없고"}, 진짜 고장도 금방 알아채요. <b>이쯤이 알맞아요.</b>`:`괜히 바꾸는 일은 ${y.f?`${y.f}번뿐이에요`:"없어요"}. 대신 진짜 고장 때 ${T}초를 그냥 흘려보내요.`}</p>`; },
       r:`이렇게 넘겨주는 일을 페일오버라고 해요. 옛 대표가 깨어나 대표가 둘이 되지 않게, 옛 대표의 쓰기를 꼭 막아요.`,
       scene:S=>{ const T=WAIT[S.w], y=year(T), e=part("hub","watch",-270,0,{icon:"eye",m:"violet"}), l=db("db0",-90,0,{st:"busy",icon:"crown"}), c=part("clock","ck",-90,-150,{t:(S.w+1)/6.3,w:80,d:80,h:96}), a=part("bar","fal",95,0,{h:4+y.f*.9,m:"bad",grow:1}), b=part("bar","dn",245,0,{h:4+Math.sqrt(y.down)*2.6,m:"sun",grow:1}); return {B:[c,e,l,a,b],W:[{...link(e,l),flow:go2(2,"acc",1)}],L:[under(e,"지켜보는 서버"),under(l,"답이 늦는 대표"),under(a,`헛바꿈 ${y.f}번`,{tone:"bad"}),under(b,`멈춤 ${y.down>=600?num(y.down/60)+"분":y.down+"초"}`,{tone:"sun"})],V:[[110,0,180],[240,0,170]]}; }},
      {n:"대표 여럿",k:"직접 해보기",h:"두 곳에서 동시에 고치면요?",
       b:`<p>서울과 뉴욕에 대표를 하나씩 두면 둘 다 바로 쓸 수 있어요. 바뀐 내용은 150ms 뒤에 서로에게 닿아요. 새봄은 ‘3시’, 하늘은 ‘4시’로 고쳐요.</p>`,
       c:S=>ctl(range("하늘이 고친 때","gap",S.gap,0,400,50,S.gap?S.gap+"ms 뒤":"똑같이","똑같이","0.4초 뒤")+picks("부딪히면","how",HOW,S.how))+`<p>${S.gap>=DELAY?"하늘은 이미 ‘3시’를 보고 고쳤어요. 앞뒤가 분명해서 <b>부딪히지 않아요.</b>":S.how?"두 값을 다 남기고 어느 게 맞는지 물어요. 잃는 건 없지만 <b>사람이 할 일</b>이 생겨요.":S.gap?"서로를 모른 채 고쳤어요. ‘4시’만 남고 <b>새봄의 글은 조용히 사라져요.</b>":"시각까지 같아서 정해 둔 규칙으로 하나를 골라요. 다른 하나는 <b>조용히 사라져요.</b>"}</p>`,
       r:`꼭 필요하지 않으면 대표는 하나가 훨씬 편해요.`,
       scene:S=>{ const hit=S.gap<DELAY, a=part("laptop","la",-330,0,{text:"3시",fs:26,ui:"blank"}), b=db("db0",-130,0,{icon:"crown",m:hit?"sun":"violet"}), c=db("rp0",90,0,{icon:"crown",m:hit?"sun":"violet"}), d=part("laptop","lb",290,0,{text:"4시",fs:26,ui:"blank"}), t=hit&&S.how?"3시? 4시?":"4시";
         return {B:[a,b,c,d],W:[{...link(a,b),flow:go2(1.4)},{...link(b,c,{off:-14}),flow:go2(1.4,hit?"bad":"green",1)},{...link(b,c,{off:14,back:1}),flow:go2(1.4,hit?"bad":"green",1)},{...link(d,c),flow:go2(1.4)}],L:[under(a,"새봄"),above(b,t,{tone:hit?"bad":"ok"}),under(b,"서울 대표"),above(c,t,{tone:hit?"bad":"ok"}),under(c,"뉴욕 대표"),under(d,"하늘")]}; }},
      {n:"지역마다",k:"직접 해보기",h:"사람 가까이에 복사본을 둬요",legend:"직선거리와 빛의 속도로 어림한 값이에요.",
       b:`<p>대표가 서울에 있으면 멀리 사는 사람은 읽을 때마다 서울까지 다녀와야 해요. 나라마다 <b>읽는 복사본</b>을 두면 어떨까요?</p>`,
       c:S=>{ const k=rtt(CITY[S.city][1]); return ctl(picks("보는 사람","city",CITY.map(c=>c[0]),S.city)+GAP+picks("데이터","near",["서울에만","지역마다"],S.near))+`<p>${!S.city?"서울 사람은 어느 쪽이든 2ms예요. 대표가 바로 옆에 있어요.":S.near?`읽기는 2ms로 줄었어요. 하지만 쓰기는 여전히 대표까지 가서 <b>${ms(k)}</b>가 걸려요.`:`읽을 때도 쓸 때도 <b>${ms(k)}</b>씩 걸려요.`}</p>`; },
       r:`지역 하나가 통째로 멈춰도 다른 지역이 이어받을 수 있어요. 개인정보를 다른 나라에 둬도 되는지는 법도 살펴요.`,
       scene:S=>{ const on=S.near, s=db("db0",-210,0,{icon:"crown",w:104,d:104,h:96}), e=[-1,1].map((k,i)=>db("rp"+i,90,k*120,on?{m:"teal"}:{m:"off",st:"off"})), g=part("globe","gl",-110,-205,{w:80,d:80,h:104}), c=S.city, me=c?part("person","me",250,c===1?-120:120,{h:64,w:40,d:40,m:"sun"}):part("person","me",-210,150,{h:64,w:40,d:40,m:"sun"}), near=c?e[c-1]:s;
         const far={p:[[me.x+20,(c===1?-120:120)+(c===1?-28:28),2],[me.x+20,(c===1?-190:190),2],[-210,(c===1?-190:190),2],[-210,(c===1?-61:61),2]],tone:"road",flow:go2(3,"bad",3)};
         return {B:[g,s,...e,me],W:[...(on?e.map(b=>({...link(s,b,{at:-60}),flow:go2(3,"acc",1)})):[]),!c||on?{...link(me,near),flow:go2(1,"green")}:far],L:[above(s,"서울 대표"),...(e.map((b,i)=>above(b,CITY[i+1][0]+(on?" 복사본":" 비어 있음"),{tone:on?"ok":"mute"}))),{...under(me,CITY[c][0]+" 사람",{tone:"sun"})}],V:[[270,-190,0],[270,190,0]]}; }}
    ]};
})(above);

const SHARD=(()=>{
  const RANGE=id=>id<=4?0:id<=8?1:2, HASH=id=>hash("회원"+id)%3, f3=v=>Math.round(v*1000)/10+"%";
  // 주문 4,000개: 회원 400명, 지역은 한쪽에 몰려 있어요
  const ORD=(()=>{ const r=rng(17); const area=Array.from({length:400},()=>{ const u=r(); return u<.5?"서울":u<.72?"경기":u<.84?"부산":u<.92?"대구":"제주"; }); return Array.from({length:4000},(_,i)=>{ const u=Math.floor(r()*400); return {no:i,u,area:area[u]}; }); })();
  const BY=[["회원 번호",o=>"회원"+o.u],["지역",o=>o.area],["주문 번호",o=>"주문"+o.no]];
  const spread=memo(k=>{ const n=[0,0,0,0], per={}; ORD.forEach(o=>{ const s=hash(BY[k][1](o))%4; n[s]++; (per[o.u]??=new Set()).add(s); }); return {n,touch:mean(Object.values(per).map(s=>s.size))}; });
  const RPS=8000, CAP=3000, hot=S=>seq(4,i=>S.salt?RPS/4:RPS*((1-S.star/100)/4+(i===1?S.star/100:0)));
  const ASK=[1,5,20,100], BOX={1:[1,1],5:[1,5],20:[4,5],100:[10,10]}, slow=n=>1-Math.pow(.99,n);
  const MOVE=[["이사 전","읽기도 쓰기도 옛 칸에서 해요."],["양쪽에 쓰기","새로 쓰는 것은 <b>두 칸에 모두</b> 적어요. 그래야 옮기는 사이에 바뀐 것을 놓치지 않아요."],["옛것 옮기기","쌓여 있던 자료를 뒤에서 조금씩 옮겨요. 급하게 옮기면 옛 칸이 바빠져서 서비스가 느려져요."],["견줘 보기","같은 질문을 두 칸에 던져 답이 같은지 봐요. 답은 아직 옛 칸 것을 써요."],["읽기 바꾸기","읽는 사람을 1%, 10%, 100%로 천천히 새 칸에 보내요. 이상하면 <b>바로 되돌려요.</b>"],["정리","며칠 지켜본 뒤 옮긴 자료를 옛 칸에서 지워요. 이사가 끝났어요."]];
  // 조각 12개: 처음 3대에 4개씩. 서버 수가 바뀌면 넘치는 조각만 옮겨요
  const place=memo(n=>{ const at=seq(12,i=>i%3), goal=seq(n,i=>Math.floor(12/n)+(i<12%n?1:0)), cnt=seq(n,s=>at.filter(a=>a===s).length), out=[]; at.forEach((s,i)=>{ if(s>=n) out.push(i); }); for(let i=11;i>=0;i--){ const s=at[i]; if(s<n&&cnt[s]>goal[s]){ cnt[s]--; out.push(i); } } out.forEach(i=>{ const s=cnt.findIndex((c,j)=>c<goal[j]); at[i]=s; cnt[s]++; }); return {at,moved:out}; });
  const mod=memo(n=>{ let c=0; for(let i=0;i<10000;i++) if(hash("회원"+i)%3!==hash("회원"+i)%n) c++; return c/10000; });
  const WHY=[["찾는 데 오래 걸려요","색인","책 뒤의 찾아보기처럼 <b>색인</b>을 만들어요. 서버를 하나도 늘리지 않고 끝날 때가 많아요."],["같은 걸 자꾸 읽어요","캐시","자주 찾는 답을 <b>캐시</b>에 둬요. 데이터베이스까지 오는 질문이 크게 줄어요."],["읽는 사람이 많아요","복사본","<b>읽는 복사본</b>을 늘려요. 데이터를 쪼개지 않아도 읽기를 나눌 수 있어요."],["옛 기록이 쌓였어요","따로 보관","몇 년 지난 기록은 <b>싼 저장소</b>로 옮겨요. 자주 쓰는 데이터만 남으면 다시 가벼워져요."],["쓰기가 넘쳐요","샤딩","더 큰 서버로도 쓰기를 못 버티면 <b>이제 쪼갤 때</b>예요. 앞의 방법들로는 쓰기를 나누기 어려워요."]];
  const db=(id,x,y,o={})=>part("db",id,x,y,o);
  return {id:"sharding",title:"샤딩",sub:"데이터를 조각으로 나눠 여러 대에 담아요. 무엇으로 나누느냐가 중요해요.",legend:SIM,key:"sharding 샤드 키 파티션 핫스팟 리샤딩 꼬리 지연 fan-out",
    init:()=>({step:0,ids:12,how:0,key:0,star:30,salt:0,ask:20,mv:0,n:3,why:0}),
    enter:S=>{ S.ids=12; S.mv=0; },
    acts:{join:S=>{ S.ids=S.ids<30?S.ids+3:12; }, move:S=>{ S.mv=(S.mv+1)%6; }},
    goals:[["쪼개는 까닭과 샤드 키",0],["한 칸에 몰리는 일",2],["여러 칸에 물을 때의 손해",3],["멈추지 않고 칸 늘리기",4],["쪼개기 전에 해 볼 것",6]],
    hud:S=>{ const s=S.step; if(s===0){ const n=[0,0,0]; for(let i=1;i<=S.ids;i++) n[(S.how?HASH:RANGE)(i)]++; return [["회원",S.ids+"명",0],["가장 붐비는 칸",Math.max(...n)+"명",1]]; } if(s===1){ const p=spread(S.key); return [["가장 붐비는 칸",num(Math.max(...p.n))+"건",1],["한 회원의 주문이 담긴 칸",p.touch.toFixed(1)+"개",1]]; }
      if(s===2) return [["한 칸의 한계",`초당 ${num(CAP)}개`,0],["가장 바쁜 칸",`초당 ${num(Math.max(...hot(S)))}개`,1]]; if(s===3) return [["물어볼 칸",S.ask+"개",0],["느린 질문",f3(slow(S.ask)),1]]; if(s===4) return [["지금",MOVE[S.mv][0],1],["멈춘 시간","0초",0]];
      if(s===5) return [["서버",S.n+"대",0],["옮긴 조각",place(S.n).moved.length+" / 12개",1]]; return [["먼저 해 볼 것",WHY[S.why][1],1]]; },
    steps:[
      {n:"쪼개기",k:"직접 해보기",h:"데이터를 여러 칸에 나눠 담아요",
       b:`<p>쓰기까지 나누려면 데이터를 쪼개야 해요. 이게 <b>샤딩</b>이고, 칸 하나를 샤드라고 해요. 회원을 어느 칸에 넣을까요?</p>`,
       c:S=>ctl(picks("나누는 기준","how",["번호 순서대로","번호의 해시로"],S.how)+GAP+act("join",S.ids<30?"새 회원 3명 받기":"처음으로"))+`<p>${S.how?"숫자를 마구 흩뜨리는 <b>해시</b>로 나누면 여러 칸에 퍼져요. 대신 ‘1번부터 10번까지’를 찾을 때는 여러 칸을 열어야 해요.":"1~4번, 5~8번, 9번부터로 나눴어요. 새 회원은 <b>모두 마지막 칸</b>으로 몰려요."}</p>`,
       scene:S=>{ const f=S.how?HASH:RANGE, used=[0,0,0], B=[0,1,2].map(i=>db("sh"+i,-200+i*200,-130,{h:70})); for(let id=1;id<=S.ids;id++){ const a=f(id), j=used[a]++; B.push(part("peg","m"+id,-266+a*200+(j%4)*44,-42+Math.floor(j/4)*46,{w:39,d:39,h:10,text:String(id),fs:18,m:id>S.ids-3&&S.ids>12?"sun":"card"})); }
         return {B,L:[0,1,2].map(i=>above(B[i],`${i+1}번 칸 · ${used[i]}명`,{tone:used[i]>=Math.max(9,S.ids*.6)?"bad":"mute"})),V:[[200,150,0]]}; }},
      {n:"샤드 키",k:"직접 해보기",h:"무엇으로 나누느냐가 중요해요",
       b:`<p>주문 4,000건을 4칸에 나눠요. 나누는 기준이 <b>샤드 키</b>예요. 고르게 나뉘는지, 자주 하는 조회가 한 칸에서 끝나는지를 함께 봐요.</p>`,
       c:S=>ctl(picks("샤드 키","key",BY.map(b=>b[0]),S.key))+`<p>${["고르게 나뉘고, 한 회원의 주문은 <b>늘 한 칸</b>에 모여요. 이 서비스에는 가장 잘 맞아요.","지역은 다섯 곳뿐이라 <b>몇 칸에만 몰려요.</b> 텅 빈 칸도 있어요.","아주 고르지만, 한 회원의 주문이 흩어져요. 회원 번호만 알면 <b>네 칸을 모두</b> 열어 봐야 해요."][S.key]}</p>`,
       r:`샤드 키는 나중에 바꾸기 어려워요. 어떤 조회가 가장 잦은지부터 세어 보고 골라요.`,
       scene:S=>{ const p=spread(S.key), B=p.n.map((v,i)=>db("sh"+i,-225+i*150,0,{w:104,d:104,n:Math.max(1,Math.round(v/330)),h:v?14+v*.062:10,m:v?"violet":"off",st:v>1600?"bad":"ok"})); return {B,L:B.map((b,i)=>above(b,p.n[i]?num(p.n[i])+"건":"텅 빔",{tone:p.n[i]>1600?"bad":p.n[i]?"":"mute"})),V:[[0,0,170]]}; }},
      {n:"유명인",k:"직접 해보기",h:"한 사람에게 요청이 몰리면요?",legend:EX,
       b:`<p>회원 번호로 고르게 나눠도, <b>유명인 한 명</b>에게 요청이 쏠리면 그 사람이 사는 칸만 바빠요. 모두 합쳐 초당 8,000개가 와요.</p>`,
       c:S=>{ const m=Math.max(...hot(S)); return ctl(range("유명인에게 가는 요청","star",S.star,0,60,5,S.star+"%","없음","60%")+picks("담는 방법","salt",["한 칸에","네 칸에 나눠"],S.salt))+`<p>${S.salt?"유명인의 글만 번호 뒤에 1~4를 붙여 흩어 놓았어요. 네 칸이 고르지만, 읽을 때 <b>네 칸을 모두</b> 들러야 해요.":!S.star?"몰리는 사람이 없으면 네 칸이 똑같이 2,000개씩 받아요.":m>CAP?`2번 칸에 <b>초당 ${num(m)}개</b>가 몰려요. 칸을 더 늘려도 이 사람은 나뉘지 않아요.`:`2번 칸이 조금 바쁘지만 아직 한계 안이에요.`}</p>`; },
       r:`이렇게 한곳만 뜨거워지는 걸 핫스팟이라고 해요. 읽기가 몰릴 때는 캐시를 먼저 써요.`,
       scene:S=>{ const h=hot(S), st=part("phone","star",-320,0,{icon:"star",w:60,h:106,c:"var(--sun-d)"}), lb=part("hub","rt",-120,0), v=h.map((k,i)=>db("sh"+i,90+(i%2)*150,i<2?-95:95,{st:k>CAP?"bad":k>2500?"busy":"ok",m:"violet"})); return {B:[st,lb,...v],W:[{...link(st,lb),flow:S.star?go2(S.star>30?.9:1.6,"sun",S.star>30?4:2):null},...v.map((b,i)=>({...link(lb,b,{at:-25}),flow:go2(h[i]>CAP?.8:2.2,h[i]>CAP?"bad":"acc",h[i]>CAP?4:1)}))],L:[under(st,"유명인의 팬들"),under(lb,"나눠 주는 곳"),...v.map((b,i)=>(i<2?above:under)(b,`${i+1}번 ${num(h[i])}개`,{tone:h[i]>CAP?"bad":"mute"}))]}; }},
      {n:"느린 하나",k:"직접 해보기",h:"여러 칸에 물으면 느린 칸을 만나요",
       b:`<p>한 칸은 100번 중 1번만 1초로 느리고, 나머지는 10ms예요. 그런데 답을 모으려면 <b>모든 칸을 기다려야</b> 해요.</p>`,
       c:S=>ctl(pickN("한 번에 물어볼 칸","ask",ASK,S.ask,"칸"))+`<p>1 − 0.99<sup>${S.ask}</sup> = <b>${f3(slow(S.ask))}</b></p><p>${S.ask===1?"질문 100번 중 1번만 느려요. 한 칸에서 끝나는 조회가 좋은 까닭이에요.":S.ask===5?"다섯 칸만 물어도 느린 질문이 다섯 배쯤 돼요.":S.ask===20?"드물던 1%가 이제 다섯 번에 한 번꼴이에요.":"이제는 <b>절반 넘는</b> 질문이 1초씩 걸려요. 칸마다는 아주 가끔 느릴 뿐인데도요."}</p>`,
       r:`늦는 칸은 복사본에 한 번 더 묻거나, 모인 답만 먼저 보여 주기도 해요.`,
       scene:S=>{ const [r,c]=BOX[S.ask], d=part("drawers","dr",-190,0,{r,c,w:44+c*14,d:64,h:34+r*13,m:"card"}), k=Math.round(slow(S.ask)*100), g=seq(100,i=>part("peg","q"+i,20+(i%10)*27,-122+Math.floor(i/10)*27,{w:22,d:22,h:9,m:(i*37+11)%100<k?"bad":"green"})); return {B:[d,...g],L:[above(d,`${S.ask}칸에 묻기`),{id:"res",x:263,y:121,z:0,dy:44,text:`질문 100번 중 ${k}번이 느려요`,tone:"bad"}],W:[{...link(d,{x:5,y:-10,w:10,d:20}),flow:go2(1.4)}]}; }},
      {n:"옮기는 동안",k:"직접 해보기",h:"달리는 버스의 바퀴 갈기",legend:EX,
       b:`<p>칸이 꽉 차서 새 칸으로 나눠요. 서비스를 멈추고 500GB를 1초에 100MB씩 옮기면 <b>1시간 23분</b>이 걸려요. 멈추지 않는 순서가 있어요.</p>`,
       c:S=>ctl(act("move",S.mv===5?"처음으로":`다음: ${MOVE[S.mv+1][0]}`))+`<p>${MOVE[S.mv][1]}</p>`,
       scene:S=>{ const m=S.mv, a=part("server","app",-270,0,{m:"acc"}), o=db("sh0",60,-110,{w:112,d:112,h:m===5?56:112,n:m===5?2:4}), w=db("nw",60,110,{w:112,d:112,h:m<1?18:m<2?34:m===2?48:56,n:m<2?1:2,m:m<1?"off":"teal"}), rd=m>=4;
         return {B:[a,o,w],W:[{...link(a,o,{at:-130}),flow:go2(1.4,rd?"sun":"green",2)},{...link(a,w,{at:-130}),flow:m?go2(1.4,rd?"green":"sun",m===3?2:1):null},...(m===2?[{...link(o,w),flow:go2(1.6,"acc",3)}]:m===3?[{p:[[125,-110,2],[190,-110,2],[190,110,2],[125,110,2]],tone:"sun"}]:[])],L:[under(a,"우리 서버"),above(o,m===5?"옛 칸 · 절반 비움":"옛 칸 · 꽉 참",{tone:m===5?"ok":"bad"}),under(w,m<1?"새 칸 · 비어 있음":m<3?"새 칸 · 채우는 중":m===3?"새 칸 · 같은지 확인":"새 칸 · 읽는 중",{tone:m>3?"ok":"mute"}),...(m===3?[{id:"eq",x:190,y:0,z:2,dy:0,text:"답이 같나요?",tone:"sun"}]:[])],V:[[230,-110,0],[230,110,0]]}; }},
      {n:"조각을 많이",k:"직접 해보기",h:"처음부터 잘게 잘라 둬요",
       b:`<p>서버마다 큰 조각 하나를 맡기면 나중에 또 쪼개야 해요. 처음부터 <b>조각 12개</b>로 나눠 두면, 서버가 늘 때 조각만 몇 개 옮기면 돼요.</p>`,
       c:S=>{ const p=place(S.n); return ctl(range("서버","n",S.n,2,6,1,S.n+"대","2대","6대"))+`<p>${S.n===3?"세 대가 네 조각씩 맡았어요. 서버 수를 바꿔 보세요.":`노란 조각 <b>${p.moved.length}개</b>만 옮겼어요. 전체의 ${pct(p.moved.length/12)}예요. ${S.n===6?"서버를 두 배로 늘리니 절반이 옮겨 가는 게 당연해요.":`번호를 나눈 나머지로 정했다면 회원의 ${pct(mod(S.n))}가 이사해요.`}`}</p>`; },
       r:`레디스 클러스터는 조각을 16,384개로 정해 두고 서버끼리 나눠 맡아요.`,
       scene:S=>{ const p=place(S.n), sp=118, x=i=>(i-(S.n-1)/2)*sp, v=seq(S.n,i=>part("server","sv"+i,x(i),-110,{h:74,w:70,d:60,m:i>2?"teal":"acc"})), u=Array(S.n).fill(0), B=p.at.map((s,i)=>part("peg","pt"+i,x(s)-24+(u[s]%2)*48,-20+Math.floor(u[s]++/2)*48,{w:42,d:42,h:10,text:String(i+1),fs:19,m:p.moved.includes(i)?"sun":"card"})); return {B:[...v,...B],L:v.map((b,i)=>above(b,p.at.filter(a=>a===i).length+"조각",{tone:"mute"})),V:[[-300,0,0],[300,0,0]]}; }},
      {n:"쪼개기 전에",k:"직접 해보기",h:"샤딩은 마지막에 꺼내는 카드예요",legend:EX,
       b:`<p>쪼개면 칸을 넘나드는 조회와 거래가 어려워지고, 관리할 것도 늘어요. 그 전에 <b>무엇이 문제인지</b>부터 봐요.</p>`,
       c:S=>ctl(picks("무엇이 문제인가요?","why",WHY.map(w=>w[0]),S.why))+`<p>${WHY[S.why][2]}</p>`,
       scene:S=>{ const k=S.why, a=part("server","app",-270,0,{m:"acc"}), d=db("sh0",60,0,{w:112,d:112,h:100}), B=[a,d], W=[], L=[under(a,"우리 서버")];
         if(k===0){ const x=part("drawers","ix",-100,0,{w:110,h:110,open:6}); B.push(x); W.push({...link(a,x),flow:go2(1.4)},link(x,d)); L.push(above(x,"색인",{tone:"sun"}),under(d,"데이터베이스")); }
         if(k===1){ const x=part("chip","ca",-100,0); B.push(x); W.push({...link(a,x),flow:go2(1.1,"sun",3)},{...link(x,d),flow:go2(4,"sun",1)}); L.push(above(x,"캐시",{tone:"sun"}),under(d,"데이터베이스")); }
         if(k===2){ const v=[-1,1].map((s,i)=>db("rp"+i,60,s*150,{m:"teal"})); B.push(...v); W.push({...link(a,d),flow:go2(1.6)},...v.map(b=>({...link(a,b,{at:-120}),flow:go2(1.6,"green",2)}))); L.push(above(v[0],"읽는 복사본",{tone:"sun"}),under(v[1],"읽는 복사본",{tone:"sun"}),above(d,"대표")); }
         if(k===3){ const x=part("safe","old",250,0,{w:96,d:84,h:96,icon:"save"}); B.push(x); W.push({...link(a,d),flow:go2(1.6)},{...link(d,x),flow:go2(2.4,"acc",1)}); L.push(above(x,"옛 기록 보관",{tone:"sun"}),under(d,"요즘 기록만")); }
         if(k===4){ const v=[1,2,3].map(i=>db("sh"+i,60+(i%2)*150,i<2?-90:90)); B[1]=db("sh0",60,-90); B.push(...v); W.push(...[B[1],...v].map(b=>({...link(a,b,{at:-90}),flow:go2(1.8,"sun",1)}))); L.push(above(v[0],"샤드 넷",{tone:"sun"})); }
         return {B,W,L,V:[[280,0,0]]}; }}
    ]};
})();

const HASHING=(()=>{
  const KEYS=["김밥","라면","우동","떡볶이","튀김","만두","순대","어묵","냉면","쫄면","국수","비빔밥"], K6=["우동","튀김","쫄면","냉면","비빔밥","국수"], K4=["우동","비빔밥","튀김","냉면"], BIG=Array.from({length:10000},(_,i)=>"메뉴"+i);
  const WORD=["김밥","김밤","라면","라멘"], bin8=memo(()=>{ const n=Array(8).fill(0); BIG.forEach(k=>n[hash(k)%8]++); return n; });
  const moved=memo(n=>BIG.filter(k=>hash(k)%3!==hash(k)%n).length/BIG.length);
  // 원 위의 자리: 0~1
  const spot=memo(s=>hash("원8899"+s)/4294967296), ringOf=(sv,v)=>sv.flatMap(s=>Array.from({length:v},(_,i)=>[spot(v===1?s:s+"번"+i),s])).sort((a,b)=>a[0]-b[0]);
  const at=(ring,p)=>{ let a=0, b=ring.length; while(a<b){ const m=a+b>>1; ring[m][0]<p?a=m+1:b=m; } return a%ring.length; }, owner=(ring,p)=>ring[at(ring,p)][1];
  const SETS=[["A","B","C"],["A","B","C","D"],["A","C"]], TONE={A:"acc",B:"sun",C:"green",D:"violet",E:"teal"}, R0=ringOf(SETS[0],1), ALL=["A","B","C","D","E"];
  const shift=memo(k=>{ const r=ringOf(SETS[k],1); return BIG.filter(x=>owner(r,spot(x))!==owner(R0,spot(x))).length/BIG.length; });
  const count=(sv,v)=>{ const r=ringOf(sv,v), n=Object.fromEntries(sv.map(s=>[s,0])); BIG.forEach(k=>n[owner(r,spot(k))]++); return n; };
  const VN=[1,5,20,100], share=memo(v=>Object.values(count(["A","B","C","D"],v)));
  const loss=memo(v=>{ const a=count(ALL,v), b=count(ALL.filter(s=>s!=="B"),v); return ALL.map(s=>({s,a:a[s],b:b[s]||0})); });
  const next=(p,n)=>{ const r=ringOf(ALL,1), i=at(r,p), out=[]; for(let j=0;out.length<n;j++){ const s=r[(i+j)%r.length][1]; if(!out.includes(s)) out.push(s); } return out; };
  const score=(k,s)=>hash(k+" 서버"+s)%1000, four=["A","B","C","D"], win=(k,sv)=>sv.reduce((a,b)=>score(k,b)>score(k,a)?b:a), rdv=memo(()=>BIG.filter(k=>win(k,four)==="B").length/BIG.length);
  const xy=(p,r)=>[Math.cos(p*2*Math.PI)*r,Math.sin(p*2*Math.PI)*r], ringW=r=>({p:Array.from({length:61},(_,i)=>[...xy(i/60,r),1]),tone:"road"});
  const arc=(p,q,r,o={})=>{ const d=(q-p+1)%1, n=Math.max(2,Math.ceil(d*60)); return {p:Array.from({length:n+1},(_,i)=>[...xy(p+d*i/n,r),2]),tone:"sun",arrow:1,...o}; };
  const sv=(s,o={})=>{ const [x,y]=xy(spot(s),236); return part("server","sv"+s,x,y,{w:60,d:52,h:46,n:2,m:TONE[s],...o}); }, peg=(k,o={})=>{ const [x,y]=xy(spot(k),128); return part("peg","k"+k,x,y,{w:30,d:30,...o}); };
  const outer=(s,t,o={})=>{ const [x,y]=xy(spot(s),236); return {id:"nm"+s,x,y,...(s==="C"?{z:0,dy:48}:{z:46,dy:s==="A"?-36:-22}),text:t,tone:"mute",...o}; };
  const eun=w=>w+((w.charCodeAt(w.length-1)-0xAC00)%28?"은":"는");
  return {id:"hashing",title:"일관된 해싱",sub:"서버가 늘거나 줄어도 데이터가 조금만 이사하게 자리를 정해요.",legend:SIM,key:"consistent hashing 해시 링 가상 노드 vnode rendezvous 나머지",
    init:()=>({step:0,w:0,n:3,k:0,set:0,v:0,lv:0,out:0,rk:0,cp:2,dn:0,pk:0,gone:0}),
    goals:[["이름을 숫자로 바꾸는 해시",0],["나머지로 나눌 때의 함정",1],["원 위에 놓는 일관된 해싱",3],["가상 노드로 고르게",5],["복사본 자리 정하기",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["이름",WORD[S.w],0],["해시",num(hash(WORD[S.w])),1]]; if(s===1) return [["서버",S.n+"대",0],["3대일 때와 달라진 메뉴",S.n===3?"없음":pct(moved(S.n)),1]]; if(s===2) return [["메뉴",K6[S.k],0],["맡은 서버",owner(R0,spot(K6[S.k])),1]];
      if(s===3) return [["서버",SETS[S.set].length+"대",0],["처음 3대와 달라진 메뉴",S.set?pct(shift(S.set)):"없음",1]]; if(s===4){ const n=share(VN[S.v]); return [["가장 많이 맡은 서버",num(Math.max(...n))+"개",1],["가장 적게 맡은 서버",num(Math.min(...n))+"개",1]]; }
      if(s===5){ const l=loss(S.lv?100:1); return [["서버",S.out?"4대":"5대",0],["가장 바쁜 서버",num(Math.max(...l.map(x=>S.out?x.b:x.a)))+"개",1]]; } if(s===6) return [["복사본",S.cp+"벌",0],["담는 서버",next(spot(K4[S.rk]),S.cp).join(", "),1]];
      const k=K4[S.pk], sv=S.gone?four.filter(x=>x!==win(k,four)):four; return [["메뉴",k,0],["맡은 서버",win(k,sv),1]]; },
    steps:[
      {n:"해시",k:"직접 해보기",h:"이름을 숫자로 바꿔요",
       b:`<p>메뉴를 여러 서버에 나눠 담으려면 어디에 둘지 정하는 규칙이 필요해요. 글자를 섞어 숫자로 바꾸는 계산이 <b>해시</b>예요.</p>`,
       c:S=>ctl(picks("이름","w",WORD,S.w))+`<p>${WORD[S.w]} → <b>${num(hash(WORD[S.w]))}</b></p><p>한 글자만 달라도 숫자가 전혀 달라요. 메뉴 10,000개를 8칸에 나눠 보면 칸마다 <b>${num(Math.min(...bin8()))}~${num(Math.max(...bin8()))}개</b>로 고르게 차요.</p>`,
       r:`같은 이름은 언제 계산해도 같은 숫자예요. 그래서 어디에 뒀는지 따로 적어 두지 않아도 돼요.`,
       scene:S=>{ const h=hash(WORD[S.w])%8, w=part("pack","wd",-300,-120,{w:80,d:46,h:50,text:WORD[S.w],fs:22,m:"sun"}), m=part("hub","hs",-110,-120,{icon:"hash",m:"violet"}), B=chart(bin8(),{sp:72,w:52,y:70,unit:.06,id:"b",tone:i=>i===h?"sun":"acc"}); return {B:[w,m,...B],L:[above(w,"이름",{tone:"mute"}),above(m,"해시",{dy:-64}),{id:"bn",x:B[h].x+26,y:70,z:B[h].h,dy:-22,text:`${h+1}번 칸`,tone:"sun"}],W:[{...link(w,m),flow:go2(1.2)},{...link(m,B[h],{turn:"x"}),flow:go2(1.4)}]}; }},
      {n:"나머지 함정",k:"직접 해보기",h:"서버를 늘리면 다 뒤섞여요",
       b:`<p>가장 쉬운 규칙은 해시를 서버 수로 나눈 <b>나머지</b>로 정하는 거예요. 서버를 한 대 늘려 보세요.</p>`,
       c:S=>ctl(pickN("캐시 서버 수","n",[3,4,5],S.n,"대"))+`<p>김밥: ${num(hash("김밥"))} ÷ ${S.n} → 나머지 <b>${hash("김밥")%S.n}</b></p><p>${S.n===3?"메뉴마다 갈 서버가 정해졌어요.":`노란 메뉴는 3대일 때와 자리가 달라졌어요. 메뉴 10,000개로 세면 <b>${pct(moved(S.n))}</b>가 이사해요.`}</p>`,
       r:`캐시라면 갑자기 텅 빈 것과 비슷해요. 못 찾은 질문이 한꺼번에 창고로 달려가요.`,
       scene:S=>{ const x=i=>(i-(S.n-1)/2)*138, v=seq(S.n,i=>part("server","cs"+i,x(i),-130,{h:72,m:"acc"})), u=Array(S.n).fill(0), B=KEYS.map(k=>{ const a=hash(k)%S.n, j=u[a]++; return part("peg","k"+k,x(a)-31+(j%2)*62,-34+Math.floor(j/2)*62,{w:57,d:57,h:10,text:k,fs:k.length>2?16:20,m:S.n!==3&&hash(k)%3!==a?"sun":"card"}); }); return {B:[...v,...B],L:v.map((b,i)=>above(b,`서버 ${i}`,{tone:"mute"})),V:[[-270,0,0],[270,0,0]]}; }},
      {n:"원 위에 놓기",k:"직접 해보기",h:"시계 방향으로 처음 만나는 서버",
       b:`<p>이번에는 서버 이름도 해시로 바꿔서 메뉴와 함께 <b>둥근 원 위의 자리</b>에 놓아요. 메뉴는 시계 방향으로 돌다가 처음 만나는 서버가 맡아요.</p>`,
       c:S=>ctl(picks("메뉴를 골라 보세요","k",K6,S.k))+`<p>${K6[S.k]}의 자리에서 시계 방향으로 돌면 <b>서버 ${owner(R0,spot(K6[S.k]))}</b>를 가장 먼저 만나요.</p>`,
       r:`원의 끝까지 가면 처음으로 이어져요. 그래서 어디에 놓이든 맡아 줄 서버가 있어요.`,
       scene:S=>{ const k=K6[S.k], p=spot(k), o=owner(R0,p); return {B:[...SETS[0].map(s=>sv(s,{m:s===o?TONE[s]:"navy"})),...K6.map((q,i)=>peg(q,{m:q===k?TONE[o]:"steel",h:q===k?26:14,hit:["k",i]}))],W:[ringW(165),arc(p,spot(o),165)],L:[...SETS[0].map(s=>outer(s,"서버 "+s,{tone:s===o?"sun":"mute"})),{...above(peg(k,{h:26}),k,{tone:"sun"}),id:"pick"}]}; }},
      {n:"늘리고 빼기",k:"직접 해보기",h:"원으로 바꾸면 조금만 움직여요",
       b:`<p>서버를 더하거나 빼 보세요. 동그란 말은 메뉴이고, 색은 맡은 서버예요. 이 방법이 <b>일관된 해싱</b>이에요.</p>`,
       c:S=>ctl(picks("서버를 바꿔 보세요","set",["A, B, C","A, B, C, D","A, C"],S.set))+`<p>${S.set===0?"메뉴 12개를 세 서버가 나눠 맡았어요.":S.set===1?`처음 셋에 D를 더했어요. D 바로 앞에 있던 메뉴만 D로 옮겨요. 메뉴 10,000개 중 <b>${pct(shift(1))}</b>예요.`:`처음 셋에서 B를 뺐어요. B가 맡던 메뉴만 다음 서버로 넘어가요. 옮긴 건 <b>${pct(shift(2))}</b>예요.`}</p>`,
       r:`분산 데이터베이스 카산드라도 이런 원(토큰 링)을 써요.`,
       scene:S=>{ const R=ringOf(SETS[S.set],1); return {B:[...SETS[S.set].map(s=>sv(s)),...KEYS.map(k=>{ const o=owner(R,spot(k)); return peg(k,{m:TONE[o],h:S.set&&o!==owner(R0,spot(k))?36:12}); })],W:[ringW(165)],L:[...SETS[S.set].map(s=>outer(s,"서버 "+s,{tone:s==="D"?"sun":"mute"})),...(S.set?[{id:"mv",x:0,y:0,z:0,dy:0,text:"높은 말이 옮긴 메뉴",tone:"mute"}]:[])]}; }},
      {n:"가상 노드",k:"직접 해보기",h:"서버마다 자리를 여러 개 줘요",
       b:`<p>자리를 하나씩만 주면 운에 따라 한 서버가 너무 많이 맡아요. 그래서 한 서버를 원 위 <b>여러 곳</b>에 놓아요. 이 자리가 <b>가상 노드</b>예요.</p>`,
       c:S=>{ const n=share(VN[S.v]); return ctl(picks("서버 하나의 자리 수","v",VN.map(v=>v+"개"),S.v))+`<p>메뉴 10,000개를 나눴어요. 가장 바쁜 서버가 가장 한가한 서버의 <b>${(Math.max(...n)/Math.min(...n)).toFixed(1)}배</b>를 맡아요.</p>`; },
       r:`성능이 두 배인 서버에는 자리도 두 배로 줄 수 있어요. 그러면 일도 두 배쯤 맡아요.`,
       scene:S=>{ const n=share(VN[S.v]), B=four.map((s,i)=>part("server","sv"+s,-262+i*175,0,{w:92,d:78,h:24+n[i]*.026,m:TONE[s],grow:1})); return {B,L:B.map((b,i)=>above(b,`${four[i]} · ${num(n[i])}개`,{tone:n[i]===Math.max(...n)&&S.v<2?"bad":""})),V:[[0,0,190]]}; }},
      {n:"빠질 때",k:"직접 해보기",h:"남은 일을 누가 떠안을까요?",
       b:`<p>서버 B가 갑자기 멈췄어요. B가 맡던 메뉴는 원에서 다음 서버가 이어받아요. <b>노란 부분</b>이 새로 떠안은 일이에요.</p>`,
       c:S=>{ const l=loss(S.lv?100:1), up=l.filter(x=>x.s!=="B").map(x=>x.b-x.a); return ctl(picks("서버 하나의 자리 수","lv",["1개","100개"],S.lv)+GAP+picks("서버 B","out",["멀쩡함","멈춤"],S.out))+`<p>${!S.out?"B를 멈춰 보세요.":S.lv?`B의 일이 네 서버에 <b>나눠졌어요.</b> 가장 많이 받은 서버도 ${num(Math.max(...up))}개만 늘었어요.`:`<b>한 서버가 ${num(Math.max(...up))}개를 혼자</b> 떠안았어요. 버티지 못하면 이 서버도 멈추고, 그 다음 서버로 번져요.`}</p>`; },
       scene:S=>{ const l=loss(S.lv?100:1), B=[], L=[]; l.forEach((x,i)=>{ const X=-260+i*130, off=S.out&&x.s==="B", h=8+x.a*.028; const b=part("bar","ld"+x.s,X,0,{w:84,d:74,h:off?8:h,m:off?"off":"acc",grow:1}); B.push(b); let top=b; if(S.out&&!off&&x.b>x.a){ top=part("bar","ex"+x.s,X,0,{w:84,d:74,z:h,h:Math.max(3,(x.b-x.a)*.028),m:"sun",grow:1}); B.push(top); } L.push(above(top,off?"B 멈춤":`${x.s} ${num(S.out?x.b:x.a)}`,{tone:off?"mute":S.out&&x.b-x.a>1000?"bad":""})); }); return {B,L,V:[[0,0,190]]}; }},
      {n:"복사본 자리",k:"직접 해보기",h:"복사본도 원이 정해 줘요",
       b:`<p>한 서버에만 두면 그 서버가 멈출 때 못 읽어요. 시계 방향으로 만나는 <b>서로 다른 서버</b>에 똑같이 담아요.</p>`,
       c:S=>{ const o=next(spot(K4[S.rk]),S.cp); return ctl(picks("메뉴","rk",K4,S.rk)+pickN("복사본","cp",[1,2,3],S.cp,"벌")+picks("첫 서버","dn",["멀쩡함","멈춤"],S.dn))+`<p>${S.dn?(S.cp===1?`${o[0]}가 멈추니 <b>읽을 곳이 없어요.</b>`:`${o[0]}가 멈춰도 다음 서버 <b>${o[1]}</b>에서 읽어요.`):`${eun(K4[S.rk])} ${o.join(", ")}에 담겨요.`}</p>`; },
       r:`같은 전원이나 같은 건물을 쓰는 서버는 건너뛰고 골라요.`,
       scene:S=>{ const k=K4[S.rk], p=spot(k), o=next(p,S.cp); return {B:[...ALL.map(s=>{ const i=o.indexOf(s); return sv(s,{m:i<0?"navy":"sun",st:S.dn&&i===0?"off":"ok"}); }),peg(k,{m:"sun",w:38,d:38})],W:[ringW(165),arc(p,spot(o.at(-1)),165)],L:[...ALL.map(s=>{ const i=o.indexOf(s); return outer(s,i<0?s:S.dn&&i===0?`${s} 멈춤`:`${s} · ${i+1}벌째`,{tone:i<0?"mute":S.dn&&i===0?"bad":S.dn&&i===1?"ok":"sun"}); }),{...above(peg(k),k),id:"pick"}]}; }},
      {n:"점수 매기기",k:"직접 해보기",h:"원 없이도 할 수 있어요",
       b:`<p>메뉴와 서버 이름을 <b>함께</b> 해시해서 서버마다 점수를 내요. 가장 높은 서버가 맡아요. 이 방법은 <b>랑데부 해싱</b>이에요.</p>`,
       c:S=>{ const k=K4[S.pk], w=win(k,four), rest=four.filter(s=>s!==w); return ctl(picks("메뉴","pk",K4,S.pk)+GAP+picks("1등 서버","gone",["있음","빠짐"],S.gone))+`<p>${S.gone?`${w}가 빠지면 2등이던 <b>${win(k,rest)}</b>가 맡아요. 남은 서버의 점수는 그대로라, ${w}가 맡지 않던 메뉴는 움직이지 않아요.`:`${w}의 점수가 가장 높아요. 2등, 3등은 복사본을 둘 곳으로 쓰면 돼요.`}</p>`; },
       r:`서버마다 점수를 내야 해서, 서버가 아주 많으면 원 쪽이 빨라요.`,
       scene:S=>{ const k=K4[S.pk], w=win(k,four), top=S.gone?win(k,four.filter(s=>s!==w)):w, m=part("pack","wd",-330,0,{w:80,d:46,h:50,text:k,fs:k.length>2?18:22,m:"sun"}), B=four.map((s,i)=>{ const off=S.gone&&s===w; return part("bar","sc"+s,-170+i*135,0,{w:84,d:74,h:off?6:8+score(k,s)*.17,m:off?"off":s===top?"sun":"acc",grow:1}); }); return {B:[m,...B],L:[above(m,"메뉴",{tone:"mute"}),...B.map((b,i)=>above(b,S.gone&&four[i]===w?`${four[i]} 빠짐`:`${four[i]} ${score(k,four[i])}점`,{tone:four[i]===top?"sun":"mute"}))],V:[[0,0,190]]}; }}
    ]};
})();

const IDS=(()=>{
  const BLK=[1,10,100,1000], bday=n=>{ let p=1; for(let i=0;i<n;i++) p*=(365-i)/365; return 1-p; }, same=(e,bits)=>-Math.expm1(-Math.pow(10,e)*(Math.pow(10,e)-1)/2/Math.pow(2,bits));
  const BITS=[32,64,122], how=e=>["1천","1만","10만","100만","1천만","1억","10억","100억","1천억","1조","10조","100조","1천조","1경","10경","100경"][e-3]+" 개", odds=p=>p>=.01?pct(p):p>1e-12?`${big(1/p)}분의 1`:"1조분의 1 미만";
  const years=b=>Math.pow(2,b)/1000/86400/365.25, seqB=S=>63-S.tb-S.mb;
  // 색인: 장마다 100칸, 2,000개를 넣어요. 메모리에는 5장만 올려 둘 수 있어요. 꽉 차면 반으로 나누되, 맨 끝이면 새 장을 열어요
  const tree=memo(kind=>{ const r=rng(33), pages=[{id:0,k:[]}], mem=[0]; let id=1, read=0; const keep=i=>{ const a=mem.indexOf(i); if(a>=0) mem.splice(a,1); mem.unshift(i); if(mem.length>5) mem.pop(); return a>=0; };
    for(let i=0;i<2000;i++){ const v=kind?r():i; let a=pages.length-1; while(a>0&&pages[a].k[0]>v) a--; let p=pages[a]; if(!keep(p.id)) read++;
      if(p.k.length>=100){ if(a===pages.length-1&&v>p.k.at(-1)){ p={id:id++,k:[]}; pages.push(p); keep(p.id); } else { const q={id:id++,k:p.k.splice(50)}; pages.splice(a+1,0,q); keep(q.id); if(v>=q.k[0]) p=q; } }
      const j=p.k.findIndex(x=>x>v); p.k.splice(j<0?p.k.length:j,0,v); }
    return {fill:pages.map(p=>p.k.length),read}; });
  const LEAK=[["1씩 늘린 번호","어제 1204번, 오늘 1639번이면 <b>하루 주문이 435건</b>이라는 게 다 보여요. 1640번을 넣어 남의 주문을 엿보려는 사람도 생겨요."],["시각이 든 번호","개수는 짐작하기 어렵지만, <b>언제 만들었는지</b>는 읽을 수 있어요. 가입한 때가 비밀이면 곤란해요."],["무작위 번호","주문 수도 만든 때도 알 수 없어요. 안에서는 순서 번호를 쓰고 <b>밖에는 이걸</b> 보여 주기도 해요."]];
  const fresh=S=>{ S.t=500; S.last=-1; S.sq=0; S.made=[]; S.lag=0; S.back=0; };
  return {id:"ids",title:"겹치지 않는 번호",sub:"서버가 여럿이어도 주문마다 단 하나뿐인 번호를 붙이는 방법이에요.",legend:SIM,key:"unique id auto increment UUID 스노플레이크 snowflake 생일 문제 ULID",
    init:()=>{ const S={step:0,way:0,k:0,sz:2,off:0,ppl:23,bits:0,e:5,tb:41,mb:10,cw:0,idx:1,see:0}; fresh(S); return S; },
    enter:S=>{ S.k=S.step?0:2; fresh(S); if(S.step===5){ S.made=[{id:"500-0"},{id:"501-0"}]; S.last=501; S.t=502; } }, changed:(S,k)=>{ if(k==="way") S.k=0; if(k==="cw") fresh(S); },
    acts:{order:S=>{ S.k=S.k>=10?0:S.k+1; }, rewind:S=>{ S.t-=3; S.back++; },
      make:S=>{ if(S.made.length>=10) return fresh(S); let t=S.t; if(t<S.last){ if(S.cw===1){ S.lag+=S.last+1-t; t=S.last+1; S.t=t; } if(S.cw===2) t=S.last; } S.sq=t===S.last?S.sq+1:0; const id=t+"-"+S.sq; S.made.push({id,dup:S.made.some(m=>m.id===id)}); S.last=t; S.t++; }},
    goals:[["하나씩 세기의 한계",0],["무작위 번호가 겹칠 확률",3],["시각과 기계로 만드는 번호",4],["순서 있는 번호가 좋은 까닭",6],["번호로 새는 정보",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["받은 주문",S.k+"건",0],["겹친 번호",S.way===1?Math.floor(S.k/2)+"개":"0개",1]]; if(s===1) return [["본부에 다녀온 횟수",num(10000/BLK[S.sz])+"번",1],["버려지는 번호",S.off?`많으면 ${num(BLK[S.sz])}개`:"0개",0]]; if(s===2) return [["사람",S.ppl+"명",0],["생일이 겹칠 확률",pct(bday(S.ppl)),1]]; if(s===3) return [["만든 번호",how(S.e),0],["겹칠 확률",odds(same(S.e,BITS[S.bits])),1]];
      if(s===4) return [["쓸 수 있는 기간",Math.round(years(S.tb))+"년",0],["기계",num(2**S.mb)+"대",0],["1ms에",num(2**seqB(S))+"개",1]]; if(s===5) return [["지금 시계",S.t+"ms",0],["겹친 번호",S.made.filter(m=>m.dup).length+"개",1],["기다린 시간",S.lag+"ms",0]];
      if(s===6){ const t=tree(S.idx); return [["색인 종이",t.fill.length+"장",0],["디스크에서 읽기",num(t.read)+"번",1]]; } return [["밖에서 알 수 있는 것",["주문 수","만든 때","거의 없음"][S.see],1]]; },
    steps:[
      {n:"하나씩 세기",k:"직접 해보기",h:"은행 번호표처럼 1씩 늘려요",legend:EX,
       b:`<p>주문마다 번호가 하나씩 필요해요. 한 대일 때는 1, 2, 3처럼 세면 돼요. 가게 서버가 <b>두 대</b>가 되면 어떻게 될까요?</p>`,
       c:S=>ctl(picks("세는 방법","way",["한곳에서","따로따로","홀수와 짝수로"],S.way)+GAP+act("order",S.k>=10?"처음부터":"주문 받기"))+`<p>${["겹치지 않아요. 하지만 주문마다 번호표 기계에 다녀오고, <b>기계가 멈추면 주문도 멈춰요.</b>",S.k<2?"두 서버가 저마다 1부터 세요. 주문을 더 받아 보세요.":"두 서버가 저마다 1부터 세서 <b>번호가 겹쳤어요!</b>","A는 1, 3, 5, B는 2, 4, 6. 겹치지 않아요. 대신 서버를 세 대로 늘리면 규칙을 다시 짜야 해요."][S.way]}</p>`,
       r:`데이터베이스가 저절로 붙여 주는 번호가 이 방식이에요. 한 대로 충분하면 가장 간단해요.`,
       scene:S=>{ const v=[-1,1].map((s,i)=>part("server","ap"+i,-170,s*95,{m:"acc",h:84})), m=part("hub","ctr",-390,0,{icon:"hash",m:"sun"}), B=[...v], W=[]; if(!S.way){ B.push(m); W.push(...v.map((b,i)=>({...link(m,b),flow:S.k&&(S.k-1)%2===i?go2(1):null}))); } for(let i=0;i<S.k;i++){ const a=i%2, j=Math.floor(i/2), no=S.way===1?j+1:i+1; B.push(part("pack","o"+i,-72+j*66,a?95:-95,{w:52,d:44,h:38,text:String(no),fs:22,m:S.way===1&&(a||i+1<S.k)?"bad":i===S.k-1?"sun":"card"})); }
         return {B,W,L:[...v.map((b,i)=>(i?under:above)(b,"가게 "+"AB"[i],{tone:"mute"})),...(S.way?[]:[above(m,"번호표 기계",{dy:-64})])],V:[[220,-95,0],[220,95,0]]}; }},
      {n:"뭉치로 받기",k:"직접 해보기",h:"번호를 묶음으로 미리 받아요",legend:EX,
       b:`<p>번호표를 한 장씩이 아니라 <b>묶음으로</b> 받아 두면 어떨까요? A는 1~100번, B는 101~200번처럼요. 주문 10,000건을 처리해요.</p>`,
       c:S=>{ const z=BLK[S.sz]; return ctl(range("한 번에 받는 번호","sz",S.sz,0,3,1,num(z)+"개","1개","1,000개")+picks("가게 B","off",["멀쩡함","갑자기 꺼짐"],S.off))+`<p>본부에 <b>${num(10000/z)}번</b> 다녀와요. ${S.off?(S.sz?`B가 받아 둔 번호는 버려져요. 번호가 <b>듬성듬성 비지만</b> 겹치지는 않아요.`:"한 장씩 받으니 버려지는 번호도 많아야 하나예요."):S.sz?"그사이 본부가 잠깐 멈춰도 남은 번호로 버텨요.":"주문마다 다녀오니 본부가 바빠요."}</p>`; },
       r:`번호가 비어도 괜찮은 곳에 써요. 빈 번호 없이 이어져야 하는 일에는 맞지 않아요.`,
       scene:S=>{ const m=part("hub","ctr",-270,0,{icon:"hash",m:"sun"}), v=[-1,1].map((s,i)=>part("server","ap"+i,-40,s*110,{m:"acc",st:i&&S.off?"off":"ok",h:84})), c=[-1,1].map((s,i)=>part("bucket","bk"+i,130,s*110,{n:i&&S.off?0:[1,3,6,10][S.sz],max:10})); return {B:[m,...v,...c],W:[...v.map((b,i)=>({...link(m,b,{at:-150}),flow:i&&S.off?null:go2([1,2.2,4,7][S.sz],"sun",S.sz>1?1:3-S.sz)})),...v.map((b,i)=>link(b,c[i]))],L:[under(m,"번호 본부"),above(v[0],"가게 A",{tone:"mute"}),under(v[1],S.off?"가게 B 꺼짐":"가게 B",{tone:S.off?"bad":"mute"}),above(c[0],`번호 ${num(BLK[S.sz])}개`,{tone:"sun"}),under(c[1],S.off?"남은 번호는 버려요":`번호 ${num(BLK[S.sz])}개`,{tone:S.off?"bad":"mute"})]}; }},
      {n:"생일 문제",k:"직접 해보기",h:"생각보다 훨씬 빨리 겹쳐요",
       b:`<p>아무 번호나 뽑으면 본부에 묻지 않아도 돼요. 그런데 겹치지 않을까요? 먼저 <b>생일</b>로 감을 잡아 봐요. 날짜는 365개예요.</p>`,
       c:S=>ctl(range("모인 사람","ppl",S.ppl,2,70,1,S.ppl+"명","2명","70명"))+`<p>생일이 같은 두 사람이 있을 확률은 <b>${pct(bday(S.ppl))}</b>예요. ${S.ppl<23?"아직은 없을 가능성이 더 커요.":S.ppl===23?"겨우 23명인데 벌써 절반을 넘었어요!":`${S.ppl}명이면 두 명씩 짝지을 방법이 ${num(S.ppl*(S.ppl-1)/2)}가지나 돼요.`}</p>`,
       r:`사람이 두 배가 되면 짝은 네 배쯤 늘어요. 그래서 겹칠 확률이 빠르게 커져요.`,
       scene:S=>{ const p=bday(S.ppl), c=part("crowd","ppl",-120,0,{w:270,d:210,n:S.ppl,h:44}), t=part("pad","pt",190,0,{w:100,d:90,h:3}), b=part("bar","pr",190,0,{z:3,h:4+p*170,m:p>=.5?"bad":"sun",grow:1}); return {B:[c,t,b],L:[under(c,`${S.ppl}명`),above(b,pct(p),{tone:p>=.5?"bad":"sun"}),under(t,"겹칠 확률")],V:[[190,0,190]]}; }},
      {n:"무작위 번호",k:"직접 해보기",h:"아주 큰 수에서 뽑으면 안심이에요",
       b:`<p>번호의 범위를 넓히면 겹칠 확률이 뚝 떨어져요. 막대는 번호를 1천 개부터 100경 개까지 만들 때의 <b>겹칠 확률</b>이에요.</p>`,
       c:S=>{ const p=same(S.e,BITS[S.bits]); return ctl(picks("번호 길이","bits",BITS.map(b=>b+"비트"),S.bits)+range("만든 번호","e",S.e,3,18,1,how(S.e),"1천 개","100경 개"))+`<p>${p>.5?"겹칠 가능성이 더 커요. 이 길이로는 <b>모자라요.</b>":p>.01?"절반은 안 되지만 안심하기에는 일러요.":p>1e-6?"낮아 보여도, 번호를 더 만들면 금방 커져요.":"이 정도면 겹칠 걱정을 거의 하지 않아도 돼요."}</p>`; },
       r:`무작위로 만드는 UUID(버전 4)는 128비트 중 122비트가 무작위예요. 서버끼리 묻지 않고 바로 만들 수 있어요.`,
       scene:S=>{ const v=seq(16,i=>same(i+3,BITS[S.bits])), B=chart(v,{sp:37,w:29,d:62,unit:160,id:"rd",lag:15,tone:i=>i===S.e-3?"sun":v[i]>.5?"bad":"acc"}); return {B,L:[above(B[S.e-3],`${how(S.e)} · ${odds(v[S.e-3])}`,{tone:"sun"})],V:[[0,0,180]]}; }},
      {n:"비트 나누기",k:"직접 해보기",h:"시각 + 기계 + 순번을 이어 붙여요",legend:"비트 수로 바로 계산한 값이에요.",
       b:`<p>숫자 63칸을 셋으로 나눠요. 앞에는 <b>시각</b>(ms), 가운데는 <b>기계 번호</b>, 끝에는 같은 1ms 안에서 세는 <b>순번</b>이에요.</p>`,
       c:S=>ctl(range("시각","tb",S.tb,38,44,1,S.tb+"비트","38","44")+range("기계 번호","mb",S.mb,4,14,1,S.mb+"비트","4","14"))+`<p>${years(S.tb)<30?`${Math.round(years(S.tb))}년 뒤면 시각 칸이 바닥나요.`:`${Math.round(years(S.tb))}년 동안 쓸 수 있어요.`} ${seqB(S)<9?`순번이 ${seqB(S)}비트뿐이라 <b>몰릴 때 모자랄 수</b> 있어요.`:`순번 ${seqB(S)}비트면 1ms에 ${num(2**seqB(S))}개까지 만들어요.`}</p>`,
       r:`트위터가 공개한 스노플레이크는 41, 10, 12비트로 나눴어요.`,
       scene:S=>{ const u=9.2, w=[S.tb,S.mb,seqB(S)], m=["acc","sun","violet"], nm=["시각","기계","순번"]; let x=-63*u/2; const B=w.map((k,i)=>{ const b=part("bar",["bt","bm","bq"][i],x+k*u/2,0,{w:k*u-3,d:80,h:46,m:m[i]}); x+=k*u; return b; }), mid=b=>b.x+b.w/2, c=part("clock","ck",mid(B[0]),-130,{t:.35}), s=part("server","ap0",mid(B[1]),-130,{h:70,w:60,d:52,m:"sun"}); return {B:[c,s,...B],W:[link(c,B[0]),link(s,B[1])],L:B.map((b,i)=>({id:"bl"+i,x:mid(b),...(i===1?{y:-130,z:70,dy:-26}:{y:40,z:0,dy:32}),text:`${nm[i]} ${w[i]}비트`,tone:i===1?"sun":"mute"})),V:[[-290,0,0],[290,0,0]]}; }},
      {n:"시계 되감기",k:"직접 해보기",h:"시계가 뒤로 가면 겹칠 수 있어요",
       b:`<p>번호는 ‘시각-순번’이에요. 그런데 시계를 맞추다 보면 <b>몇 ms 뒤로</b> 갈 때가 있어요. 번호를 몇 개 만들고 시계를 되돌려 보세요.</p>`,
       c:S=>{ const d=S.made.some(m=>m.dup); return ctl(picks("되감기면","cw",["그냥 쓰기","기다리기","순번 늘리기"],S.cw)+GAP+act("make",S.made.length>=10?"처음부터":"번호 만들기")+act("rewind","시계 3ms 되감기",1))+`<p>${d?"이미 준 번호를 <b>또 줬어요!</b> 시각과 순번이 모두 같아졌어요.":!S.back?"아직 시계가 앞으로만 갔어요.":S.cw===1?"시계가 마지막 시각을 지날 때까지 멈춰 기다려요. 겹치지 않아요.":S.cw===2?"마지막 시각을 그대로 쓰고 순번만 늘려요. 멈추지 않아도 돼요.":"되감은 뒤에 번호를 더 만들어 보세요."}</p>`; },
       r:`트위터의 스노플레이크는 시계가 뒤로 간 동안 번호 만들기를 거절했어요.`,
       scene:S=>{ const c=part("clock","ck",-270,-40,{t:(S.t%60)/60||.01,w:96,d:96,h:116,st:S.t<S.last?"bad":"ok"}), s=part("server","ap0",-90,-40,{m:"acc"}), B=S.made.map((m,i)=>part("pack","mk"+i,20+(i%5)*76,(i<5?-40:50),{w:66,d:42,h:36,text:m.id,fs:15,m:m.dup?"bad":i===S.made.length-1?"sun":"card"})); return {B:[c,s,...B],W:[link(c,s)],L:[above(c,S.t+"ms",{tone:S.t<S.last?"bad":""}),above(s,"번호 만드는 서버")],V:[[360,-40,0],[350,70,0]]}; }},
      {n:"색인과 순서",k:"직접 해보기",h:"차례대로 오면 끝에만 붙이면 돼요",
       b:`<p>번호로 빨리 찾으려고 <b>색인</b>을 정렬해 둬요. 한 장에 100개씩, 번호 2,000개를 넣어 봤어요. 막대는 한 장이 찬 정도예요.</p>`,
       c:S=>{ const a=tree(0), b=tree(1); return ctl(picks("번호","idx",["순서 있는 번호","무작위 번호"],S.idx))+`<p>${S.idx?`여기저기 끼워 넣느라 종이가 자꾸 반으로 나뉘어 <b>${b.fill.length}장</b>이 됐어요. 메모리에 없는 종이를 ${num(b.read)}번이나 디스크에서 가져왔어요.`:`늘 마지막 장에만 적어서 <b>${a.fill.length}장</b>이 꽉 찼어요. 쓰던 종이가 메모리에 있어 디스크를 읽을 일이 없어요.`}</p>`; },
       r:`그래서 UUID 버전 7은 앞쪽에 시각을 넣어요. 단, 번호 범위로 샤딩하면 새 번호가 한 칸에 몰려요.`,
       scene:S=>{ const f=tree(S.idx).fill, sp=560/Math.max(20,f.length), B=chart(f,{sp,w:sp-4,d:66,unit:1.3,id:"pg",lag:12,tone:i=>f[i]>95?"acc":"sun"}); return {B,L:[{id:"av",x:0,y:0,z:130,dy:-34,text:`평균 ${Math.round(mean(f))}% 찼어요`,tone:S.idx?"bad":"ok"}],V:[[-290,0,130],[290,0,130]]}; }},
      {n:"새는 정보",k:"직접 해보기",h:"번호만 봐도 알 수 있는 것",legend:EX,
       b:`<p>주소창에 <b>/orders/1639</b>처럼 번호가 그대로 보일 때가 많아요. 경쟁 가게가 이 번호를 유심히 보고 있다면요?</p>`,
       c:S=>ctl(picks("밖에 보이는 번호","see",LEAK.map(l=>l[0]),S.see))+`<p>${LEAK[S.see][1]}</p>`,
       r:`번호를 어렵게 만드는 것만으로는 부족해요. 주문을 보여 주기 전에 본인이 맞는지 꼭 확인해요.`,
       scene:S=>{ const p=part("monitor","mo",-220,0,{w:190,h:130,d:66,text:["/orders/1639","/o/72043918","/o/f3a9-c21e"][S.see],fs:21}), e=part("person","spy",-10,0,{h:84,w:50,d:50,m:"violet"}), k=S.see, x=k===0?chart([310,362,291,435],{x:120,sp:50,w:38,d:50,unit:.22,id:"gs",tone:i=>i===3?"bad":"sun"}):k===1?[part("clock","ck",190,0,{t:.4,w:90,d:90,h:108})]:[part("safe","sf",190,0,{w:90,d:80,h:90})];
         return {B:[p,e,...x],W:[{...link(p,e),flow:go2(1.8,k===2?"green":"bad",1)}],L:[above(p,"주소창",{tone:"mute"}),under(e,"구경꾼"),above(x.at(-1),["하루 435건!","오늘 낮에 만들었네","모르겠어요"][k],{tone:["bad","sun","ok"][k]})],V:[[290,0,0]]}; }}
    ]};
})();

const ORDER=(up0=>{
  // 윗면에 글자나 그림이 있는 원통은 이름표를 더 위로 올려요
  const above=(b,t,o={})=>up0(b,t,{dy:(b.art==="db"||b.art==="peg")&&(b.icon||b.text)?-(b.d*.354+14):-26,...o});
  const REAL=120, ERR=[1,10,100,1000], EVERY=[100,1000,10000];
  // 앞뒤로 두 번 쓴 짝 10,000개. 서버 시계는 ±오차 안에서 제멋대로 어긋나 있어요. 나중 쓰기가 진 비율
  const lost=memo((e,g)=>{ const r=rng(41); let c=0; for(let i=0;i<10000;i++){ const gap=expo(r,EVERY[g]), a=(r()*2-1)*ERR[e], b=(r()*2-1)*ERR[e]; if(a>gap+b) c++; } return c/10000; });
  const small=p=>p===0?"0%":p<.0995?(p*100).toFixed(p<.001?2:1)+"%":pct(p);
  // 서버 셋에서 일어난 사건 여덟 개(일어난 차례대로). 나→라, 마→사는 편지를 주고받은 사이
  const EV=[["가",0,-225],["다",1,-165],["나",0,-95],["바",2,-25],["라",1,40],["마",1,125],["아",0,185],["사",2,235]].map(([n,l,x])=>({n,l,x})), MSG={라:"나",사:"마"}, id=n=>EV.findIndex(e=>e.n===n);
  { const L=[0,0,0], V=[[0,0,0],[0,0,0],[0,0,0]]; for(const e of EV){ const f=MSG[e.n]&&EV[id(MSG[e.n])]; if(f){ e.from=f.t; L[e.l]=Math.max(L[e.l],f.t); V[e.l]=V[e.l].map((v,i)=>Math.max(v,f.v[i])); } e.was=L[e.l]; V[e.l][e.l]++; e.t=++L[e.l]; e.v=[...V[e.l]]; } }
  const le=(a,b)=>a.v.every((v,i)=>v<=b.v[i]), rel=(a,b)=>le(a,b)?1:le(b,a)?-1:0;
  const way=(a,b)=>{ if(a===b) return [a]; for(const p of [EV[id(MSG[b.n])],EV.filter(e=>e.l===b.l&&EV.indexOf(e)<EV.indexOf(b)).at(-1)]) if(p){ const w=way(a,p); if(w) return [...w,b]; } return null; };
  const ASK3=[["가","사"],["다","나"],["나","라"],["아","마"]], ASK5=[["바","나"],["다","라"],["아","마"],["가","사"]], LANE=["가게","창고","배달"];
  const board=(look,L=[],hot=[])=>{ const pg_=EV.map((e,i)=>part("peg","ev"+i,e.x,(e.l-1)*130,{w:42,d:42,h:14,fs:20,...look(e,i)})), v=LANE.map((_,l)=>part("server","ln"+l,-335,(l-1)*130,{w:60,d:52,h:64,m:"acc"})), on=(a,b)=>hot.some((h,i)=>h.n===a&&hot[i+1]?.n===b);
    return {B:[...v,...pg_],W:[...[0,1,2].map(l=>({p:[[-296,(l-1)*130,1],[275,(l-1)*130,1]],tone:"mute"})),...Object.entries(MSG).map(([b,a])=>({...link(pg_[id(a)],pg_[id(b)],{gap:4}),tone:on(a,b)?"sun":"road",arrow:1})),...hot.slice(1).map((h,i)=>hot[i].l===h.l?{...link(pg_[id(hot[i].n)],pg_[id(h.n)],{gap:3}),tone:"sun",arrow:1}:null).filter(Boolean)],L:[...v.map((b,l)=>above(b,LANE[l],{tone:"mute"})),...L]}; };
  const tip=(e,text,o={})=>({id:"t"+e.n,x:e.x,y:(e.l-1)*130,z:14,dy:-32,text,...o});
  const THING={우유:"white",빵:"card",계란:"sun"}, HOW=[["나중 것만",["계란"],"나중에 고친 노트북 것만 남아서 휴대폰에서 담은 <b>빵이 사라졌어요.</b>"],["모두 모으기",["우유","빵","계란"],"빵은 지켰지만, 분명히 뺀 <b>우유가 되살아났어요.</b>"],["뺀 표시까지",["빵","계란"],"‘우유를 뺐음’이라는 <b>표시</b>를 남겨 두고 함께 합쳤어요. 빵도 지키고 우유도 돌아오지 않아요."]];
  const FIT=[["단체 채팅방","한 서버가 차례 매기기","방 하나의 메시지는 <b>한 서버를 지나며</b> 1, 2, 3 번호를 받아요. 방마다 다른 서버가 맡으면 몰리지 않아요."],["좋아요 수","합칠 수 있는 수","순서가 달라도 결과가 같아요. 서버마다 따로 세고 <b>나중에 더하면</b> 돼요."],["함께 쓰는 문서","동시에 고친 것 합치기","동시에 고친 걸 알아채서 <b>둘 다 살려 합쳐야</b> 해요. 늦은 쪽만 남기면 남의 글이 사라져요."],["통장 잔액","한 대표가 차례대로","시계로 이기고 지는 규칙은 위험해요. <b>한 대표가 차례대로</b> 처리해요."],["프로필 사진","마지막 쓰기","혼자 가끔 바꾸는 값이에요. <b>마지막 쓰기가 이기는</b> 간단한 규칙이면 충분할 때가 많아요."]];
  const clear=S=>{ S.a=[0,0]; S.b=[0,0]; S.na=S.nb=S.T=0; S.syn=0; };
  return {id:"order",title:"시계와 순서",sub:"서버마다 시계가 달라요. 무엇이 먼저인지 시계 없이 알아내는 방법이에요.",legend:SIM,key:"logical clock 램포트 벡터 시계 LWW 마지막 쓰기 CRDT NTP 인과관계 happens-before",
    init:()=>{ const S={step:0,slow:200,err:2,ev:1,q3:0,i:0,q5:0,how:0,cnt:0,fit:0}; clear(S); return S; }, enter:S=>{ S.i=0; clear(S); },
    acts:{next:S=>{ S.i=(S.i+1)%9; }, la:S=>{ S.a[0]++; S.na++; S.T++; S.syn=0; }, lb:S=>{ S.b[1]++; S.nb++; S.T++; S.syn=0; }, join:S=>{ S.a=S.a.map((v,i)=>Math.max(v,S.b[i])); S.b=[...S.a]; S.na=S.nb=Math.max(S.na,S.nb); S.syn=1; }},
    goals:[["서버 시계가 다를 때 생기는 일",0],["마지막 쓰기 규칙의 함정",1],["램포트 시계",3],["벡터 시계로 동시를 알아채기",4],["부딪힌 것 합치기",5]],
    hud:S=>{ const s=S.step; if(s===0) return [["진짜 간격",REAL+"ms",0],["적힌 시각의 간격",REAL-S.slow+"ms",1]]; if(s===1) return [["시계 오차","±"+(ERR[S.err]>999?"1초":ERR[S.err]+"ms"),0],["사라진 새 값",small(lost(S.err,S.ev)),1]]; if(s===2){ const [a,b]=ASK3[S.q3].map(n=>EV[id(n)]), r=rel(a,b); return [["둘의 사이",r===1?`‘${a.n}’가 먼저`:r?`‘${b.n}’가 먼저`:"알 수 없음",1]]; }
      if(s===3) return [["본 사건",S.i+" / 8개",0],["방금 번호",S.i?EV[S.i-1].t:"–",1]]; if(s===4){ const [a,b]=ASK5[S.q5].map(n=>EV[id(n)]); return [["램포트 번호",`${a.t}, ${b.t}`,0],["둘의 사이",rel(a,b)===1?"앞뒤가 있음":"동시",1]]; } if(s===5) return [["합친 장바구니",HOW[S.how][1].length+"개",1]];
      if(s===6) return [["진짜 좋아요",S.T+"개",0],["A가 아는 수",(S.cnt?S.a[0]+S.a[1]:S.na)+"개",1],["B가 아는 수",(S.cnt?S.b[0]+S.b[1]:S.nb)+"개",1]]; return [["어울리는 방법",FIT[S.fit][1],1]]; },
    steps:[
      {n:"다른 시계",k:"직접 해보기",h:"답이 질문보다 먼저 온 채팅",legend:EX,
       b:`<p>새봄이 물은 지 120ms 뒤에 하늘이 답했어요. 두 메시지는 <b>서로 다른 서버</b>에 저장되면서 그 서버의 시계로 시각이 적혀요.</p>`,
       c:S=>ctl(range("하늘 쪽 시계가 느린 정도","slow",S.slow,0,300,20,S.slow+"ms","딱 맞음","0.3초"))+`<p>${S.slow>REAL?`답에 적힌 시각이 질문보다 ${S.slow-REAL}ms <b>이르게</b> 적혔어요. 시각대로 늘어놓으니 답이 먼저 보여요.`:S.slow===REAL?"두 시각이 똑같아졌어요. 어느 쪽이 먼저인지 알 수 없어요.":"아직은 차례가 맞아요. 시계를 더 늦춰 보세요."}</p>`,
       r:`서버는 인터넷으로 시계를 자주 맞추지만(NTP), 몇 ms에서 수십 ms쯤 어긋나는 일은 흔해요.`,
       scene:S=>{ const tq=100, ta=100+REAL-S.slow, flip=ta<tq, a=part("server","sa",-260,-100,{m:"acc"}), b=part("server","sb",-260,100,{m:"violet"}), ca=part("clock","ka",-110,-100,{t:.3,w:76,d:76,h:92}), cb=part("clock","kb",-110,100,{t:Math.max(.02,.3-S.slow/1500),w:76,d:76,h:92,st:S.slow>REAL?"bad":"ok"}), pd=part("pad","scr",170,0,{w:260,d:110,h:8}), q=part("mail","mq",flip?230:110,0,{z:8,w:76,h:50,m:"acc"}), r=part("mail","ma",flip?110:230,0,{z:8,w:76,h:50,m:"violet"});
         return {B:[a,b,ca,cb,pd,q,r],W:[link(a,ca),link(b,cb)],L:[above(a,"새봄 쪽",{tone:"mute"}),under(b,"하늘 쪽",{tone:"mute"}),above(q,"몇 시?"),above(r,"3시!",{tone:flip?"bad":"ok"}),under(pd,"시각대로 늘어놓은 화면")]}; }},
      {n:"마지막 쓰기",k:"직접 해보기",h:"늦게 쓴 값이 지는 규칙?",
       b:`<p>부딪히면 <b>적힌 시각이 늦은 쪽</b>을 남기는 규칙이 LWW예요. 시계가 틀리면 진짜 새 값이 져요. 10,000번 해 봤어요.</p>`,
       c:S=>ctl(range("서버 시계의 오차","err",S.err,0,3,1,"±"+(ERR[S.err]>999?"1초":ERR[S.err]+"ms"),"1ms","1초")+picks("두 번 고치는 사이 (평균)","ev",["0.1초","1초","10초"],S.ev))+`<p>새 값이 진 비율은 <b>${small(lost(S.err,S.ev))}</b>예요. ${lost(S.err,S.ev)>.1?"열 번에 한 번보다 자주 사라져요. 오류도 뜨지 않아요.":lost(S.err,S.ev)>.005?"가끔이라 더 찾기 어려운 문제예요.":"거의 문제가 없어요. 천천히 바뀌는 값에는 쓸 만해요."}</p>`,
       r:`카산드라가 이 규칙을 기본으로 써요. 그래서 시계 맞추기가 중요해요.`,
       scene:S=>{ const p=lost(S.err,S.ev), k=Math.round(p*50), B=seq(50,i=>part("doc","dc"+i,-215+(i%10)*46,-120+Math.floor(i/10)*62,{w:32,d:16,h:42,m:(i*17+5)%50<k?"bad":"green"})); return {B,L:[{id:"res",x:199,y:128,z:0,dy:40,text:`새 값 50개 중 ${k}개가 사라져요`,tone:k?"bad":"ok"}],V:[[-250,0,0],[250,0,0]]}; }},
      {n:"앞과 뒤",k:"직접 해보기",h:"시계 없이도 아는 것이 있어요",
       b:`<p>같은 서버에서는 앞에 일어난 게 먼저예요. 편지는 <b>보낸 게 받은 것보다 먼저</b>예요. 화살표를 따라 이어지면 앞뒤를 알 수 있어요.</p>`,
       c:S=>{ const [a,b]=ASK3[S.q3].map(n=>EV[id(n)]), w=way(a,b); return ctl(picks("무엇이 먼저일까요?","q3",ASK3.map(q=>q.join("와 ")),S.q3))+`<p>${w?`${w.map(e=>e.n).join(" → ")}로 이어져요. <b>‘${a.n}’가 먼저</b>예요.`:`둘을 잇는 화살표가 없어요. 서로를 몰랐으니 <b>동시에 일어났다</b>고 해요.`}</p>`; },
       r:`여기서 동시란 같은 순간이라는 뜻이 아니라, 서로 영향을 줄 수 없었다는 뜻이에요.`,
       scene:S=>{ const q=ASK3[S.q3], w=way(...q.map(n=>EV[id(n)]))||[]; return board(e=>({text:e.n,m:w.includes(e)?"sun":q.includes(e.n)?"violet":"steel"}),[],w); }},
      {n:"램포트 시계",k:"직접 해보기",h:"시각 대신 번호를 세어요",
       b:`<p>서버마다 번호를 들고, 일이 생길 때마다 1을 더해요. 편지에는 번호를 적어 보내고, 받은 쪽은 <b>더 큰 번호에 맞춘 뒤</b> 1을 더해요.</p>`,
       c:S=>{ const e=EV[S.i-1]; return ctl(act("next",S.i===8?"처음부터":"다음 사건 보기"))+`<p>${!e?"사건이 일어난 차례대로 하나씩 볼게요.":e.from?`${LANE[e.l]}에 편지가 왔어요. 내 번호 ${e.was===e.from&&e.l===1?1:EV.filter(x=>x.l===e.l&&EV.indexOf(x)<EV.indexOf(e)).at(-1).t}, 편지 번호 ${e.from}. 큰 쪽에 1을 더해 <b>${e.t}</b>예요.`:`${LANE[e.l]}에서 일이 생겼어요. ${e.was} + 1 = <b>${e.t}</b>`}</p>`; },
       r:`이렇게 하면 화살표로 이어진 일은 뒤로 갈수록 번호가 꼭 커져요. 1978년에 레슬리 램포트가 발표했어요.`,
       scene:S=>board((e,i)=>i<S.i?{text:String(e.t),m:i===S.i-1?"sun":"acc"}:{m:"steel",h:8},S.i?[tip(EV[S.i-1],EV[S.i-1].from?"편지 받음":"일이 생김",{tone:"sun"})]:[])},
      {n:"벡터 시계",k:"직접 해보기",h:"동시에 일어난 일을 알아채요",
       b:`<p>램포트 번호가 작아도 먼저라는 뜻은 아니에요. 그래서 <b>세 서버의 번호를 모두</b> 들고 다녀요. [가게, 창고, 배달] 순서예요.</p>`,
       c:S=>{ const [a,b]=ASK5[S.q5].map(n=>EV[id(n)]), r=rel(a,b), f=e=>`[${e.v.join(", ")}]`; return ctl(picks("견줄 둘","q5",ASK5.map(q=>q.join("와 ")),S.q5))+`<p>${a.n} ${f(a)} · ${b.n} ${f(b)}</p><p>${r===1?`‘${a.n}’의 세 숫자가 모두 ‘${b.n}’보다 작거나 같아요. <b>‘${a.n}’가 먼저</b>예요.`:`한 칸은 ‘${a.n}’가, 다른 칸은 ‘${b.n}’가 커요. <b>동시에 일어난 일</b>이에요.`}${r===1?"":` 램포트 번호 ${a.t}, ${b.t}만 봐서는 알 수 없어요.`}</p>`; },
       r:`동시에 일어난 걸 알아채야 둘 다 남겨 두고 합칠 수 있어요. 서버가 많으면 숫자 목록이 길어져요.`,
       scene:S=>{ const q=ASK5[S.q5].map(n=>EV[id(n)]), w=way(...q)||[]; return board(e=>({text:e.n,m:w.includes(e)?"sun":q.includes(e)?"violet":"steel"}),q.map(e=>tip(e,`[${e.v.join(", ")}]`,{tone:w.length?"sun":""})),w); }},
      {n:"장바구니",k:"직접 해보기",h:"두 곳에서 따로 고쳤어요",legend:EX,
       b:`<p>우유가 든 장바구니예요. 인터넷이 끊긴 사이 휴대폰에서는 <b>빵을 담고</b>, 조금 뒤 노트북에서는 <b>우유를 빼고 계란을</b> 담았어요. 어떻게 합칠까요?</p>`,
       c:S=>ctl(picks("합치는 방법","how",HOW.map(h=>h[0]),S.how))+`<p>${HOW[S.how][2]}</p>`,
       r:`아마존이 2007년에 낸 다이나모 논문에도 뺀 물건이 되살아날 수 있다는 이야기가 나와요.`,
       scene:S=>{ const bk=(id_,x,y,a,o={})=>part("basket",id_,x,y,{items:a.map(t=>[t,THING[t]]),...o}), ph=part("phone","ph",-330,-100,{icon:"heart",h:92}), lp=part("laptop","lp",-340,110,{w:96,d:72,h:74}), a=bk("b1",-160,-100,["우유","빵"]), b=bk("b2",-160,110,["계란"]), c=bk("b3",160,0,HOW[S.how][1],{w:180,d:96,h:64}); return {B:[ph,lp,a,b,c],W:[link(ph,a),link(lp,b),{...link(a,c,{at:-10}),flow:go2(1.6)},{...link(b,c,{at:-10}),flow:go2(1.6,"acc")}],L:[under(ph,"휴대폰"),under(lp,"노트북"),above(a,"+ 빵",{dy:-66}),under(b,"− 우유, + 계란",{tone:""}),above(c,"합친 장바구니",{tone:S.how===2?"ok":"bad",dy:-78})]}; }},
      {n:"합치는 수",k:"직접 해보기",h:"좋아요를 두 서버에서 세요",
       b:`<p>두 서버가 끊긴 채로 좋아요를 받아요. <b>합치기 쉬운 모양</b>은 어느 쪽일까요?</p>`,
       c:S=>{ const v=S.cnt?S.a[0]+S.a[1]:S.na; return ctl(picks("적는 모양","cnt",["수 하나만","서버마다 따로"],S.cnt)+GAP+act("la","A에서 좋아요")+act("lb","B에서 좋아요",1)+act("join","둘을 합치기",1))+`<p>${!S.T?"A와 B에서 몇 번씩 누른 다음 합쳐 보세요.":!S.syn?"아직 서로의 소식을 몰라요. 합쳐 보세요.":v===S.T?(S.cnt?`서버마다 센 수를 더해 <b>${v}개</b>, 딱 맞아요.`:"이번에는 맞았어요. A와 B에서 모두 누르고 합쳐 보세요."):`큰 수를 골랐더니 <b>${S.T-v}개가 사라졌어요.</b>`}</p>`; },
       r:`여러 번 합쳐도 답이 같은 이런 모양을 CRDT라고 해요.`,
       scene:S=>{ const rowOf=(k,y)=>{ const s=part("server","s"+k,-230,y,{m:"acc"}), v=k?S.b:S.a, one=k?S.nb:S.na; return [s,...(S.cnt?v.map((n,i)=>part("pack",`c${k}${i}`,-90+i*90,y,{w:74,d:52,h:48,text:"AB"[i]+" "+n,fs:20,m:i?"violet":"acc"})):[part("pack",`c${k}0`,-90,y,{w:74,d:52,h:48,text:String(one),fs:24,m:"card"})])]; }, A=rowOf(0,-90), B=rowOf(1,90), h=part("phone","ph",190,0,{icon:"heart",c:"var(--bad)",w:62,h:110}); return {B:[...A,...B,h],W:[{...link(A[0],B[0]),tone:S.syn?"road":"cut",flow:S.syn?go2(1.4,"green"):null}],L:[above(A[0],"서버 A",{tone:"mute"}),under(B[0],"서버 B",{tone:"mute"}),...[A,B].map((r,k)=>{ const v=S.cnt?(k?S.b:S.a).reduce((x,y)=>x+y):k?S.nb:S.na, m=r.at(-1); return above(m,`${v}개로 알아요`,{id:"kn"+k,tone:v===S.T?"ok":"bad"}); }),above(h,`진짜 ${S.T}개`,{tone:"sun"})],V:[[60,-90,0],[60,90,0]]}; }},
      {n:"골라 쓰기",k:"직접 해보기",h:"데이터마다 어울리는 방법이 달라요",legend:EX,
       b:`<p>순서를 엄격히 지키면 느려지고, 느슨하면 합치는 규칙이 필요해요.</p>`,
       c:S=>ctl(picks("무엇을 다루나요?","fit",FIT.map(f=>f[0]),S.fit))+`<p><b>${FIT[S.fit][1]}</b></p><p>${FIT[S.fit][2]}</p>`,
       r:`구글 스패너는 GPS와 원자시계로 오차를 아주 작게 줄이고, 남은 오차만큼 기다렸다가 확정해요.`,
       scene:S=>{ const k=S.fit, th=[part("phone","th",-290,0,{icon:"chat",w:60,h:106}),part("phone","th",-290,0,{icon:"heart",c:"var(--bad)",w:60,h:106}),part("monitor","th",-290,0,{icon:"doc"}),part("safe","th",-290,0,{w:84,h:84,d:72}),part("monitor","th",-290,0,{icon:"photo"})][k]; let B=[], W=[], L=[above(th,FIT[k][0],{tone:"sun"})];
         if(k===0){ const s=part("server","s0",-80,0,{m:"acc",icon:"hash"}); B=[s,...seq(4,i=>part("mail","m"+i,60+i*66,0,{w:48,h:36,m:i===3?"sun":"white"}))]; W=[{...link(th,s),flow:go2(1.2)}]; L.push(under(s,"이 방을 맡은 서버"),...[0,1,2,3].map(i=>({id:"n"+i,x:60+i*66,y:0,z:36,dy:-22,text:String(i+1),tone:"mute"}))); }
         if(k===1){ const v=[-1,1].map((d,i)=>part("server","s"+i,-80,d*100,{m:"acc"})), c=part("bucket","bk",150,0,{n:8}); B=[...v,c]; W=[...v.map(b=>({...link(th,b,{at:-190}),flow:go2(1.2)})),...v.map(b=>({...link(b,c,{at:40}),flow:go2(1.8,"green",1)}))]; L.push(above(c,"더하면 끝",{tone:"ok"})); }
         if(k===2){ const v=[-1,1].map((d,i)=>part("laptop","l"+i,-60,d*105)), c=part("doc","dcx",160,0,{w:80,d:30,h:104}); B=[...v,c]; W=v.map(b=>({...link(b,c,{at:70}),flow:go2(1.6)})); L.push(above(c,"둘 다 살려요",{tone:"ok"})); }
         if(k===3){ const s=part("db","s0",60,0,{w:110,d:110,h:104,icon:"crown"}); B=[s,...seq(3,i=>part("pack","q"+i,-170+i*62,0,{text:String(i+1),fs:18,w:44,d:42,h:34}))]; L.push(above(s,"대표 하나",{tone:"ok"})); W=[{...link(th,s),arrow:1}]; }
         if(k===4){ const s=part("db","s0",60,0,{w:104,d:104,icon:"photo"}); B=[part("doc","o1",-150,-70,{m:"off"}),part("doc","o2",-90,0,{m:"sun",h:56,w:44}),s]; W=[link(th,s)]; L.push(above(s,"나중 것이 남아요",{tone:"ok"})); }
         return {B:[th,...B],W,L,V:[[240,0,0]]}; }}
    ]};
})(above);

const QUORUM=(up0=>{
  // 윗면에 글자나 그림이 있는 원통은 이름표를 더 위로 올려요
  const above=(b,t,o={})=>up0(b,t,{dy:(b.art==="db"||b.art==="peg")&&(b.icon||b.text)?-(b.d*.354+14):-26,...o});
  const SITE=["서울","부산"], COMBO=[[3,1],[2,2],[1,3]], C3=[1,3,3,1], avail=k=>C3.reduce((a,c,i)=>a+(i>=k?c*Math.pow(.99,i)*Math.pow(.01,3-i):0),0), av=k=>{ const v=avail(k)*100; return (v>99.999?"99.9999":v.toFixed(2))+"%"; };
  // 복사본 셋에 한꺼번에 묻고 k번째 답까지 기다려요. 답은 5ms + 들쭉날쭉(평균 5ms), 100번에 1번은 100ms 더 늦어요
  const delay=memo(k=>{ const r=rng(52), out=[]; for(let i=0;i<20000;i++){ const v=[0,1,2].map(()=>5+expo(r,5)+(r()<.01?100:0)).sort((a,b)=>a-b); out.push(v[k-1]); } return {avg:mean(out),p99:pick99(out)}; });
  const PAIR=[[0,2],[0,1],[1,2]];
  const SERV=[["좌석 예약",["‘잠시 뒤에 다시’가 나아요. 한 자리를 둘에게 팔면 훨씬 곤란해져요.",1],["같은 자리를 두 사람이 받을 수 있어요. 한 명에게는 사과하고 환불해야 해요.",0]],["장바구니",["담기 단추가 눌리지 않으면 손님이 떠나요. 멈출 만한 일이 아니에요.",0],["일단 담고 나중에 합쳐요. 틀려도 결제하기 전에 고칠 수 있어요.",1]],["좋아요 수",["숫자 하나 때문에 화면이 멈춰요. 아까워요.",0],["몇 개쯤 틀려도 괜찮아요. 다시 이어지면 저절로 맞춰져요.",1]],["계좌 이체",["돈이 두 번 나가는 것보다 잠깐 못 보내는 게 나아요.",1],["잔액보다 많이 나갈 수 있어요. 꼭 필요하면 아주 적은 금액만 허락해요.",0]]];
  const shop=S=>{ S.st=[1,1]; S.sold=[0,0]; S.heal=0; S.msg=""; };
  const buy=i=>S=>{ if(!S.heal&&!S.ap&&i===1) S.msg="no"; else if(S.st[i]>0){ S.st[i]--; S.sold[i]++; if(S.heal) S.st=[S.st[i],S.st[i]]; S.msg="ok"; } else S.msg="out"; S.who=i; };
  const zone=(id,y,m,o={})=>({s:part("server","z"+id,-90,y,{m:"acc",...o.s}),d:part("db","d"+id,60,y,{text:m,fs:o.fs||22,...o.d}),p:part("phone","p"+id,-280,y,{w:62,h:108,...o.p})});
  const two=(a,b,cut,L)=>{ const v=[a,b]; return {B:v.flatMap(z=>[z.p,z.s,z.d]),W:[...v.flatMap(z=>[{...link(z.p,z.s),flow:go2(1.6)},link(z.s,z.d)]),{...link(a.d,b.d),tone:cut?"cut":"road",flow:cut?null:go2(1.4,"green")}],L:[above(a.p,"서울 손님",{tone:"mute"}),under(b.p,"부산 손님",{tone:"mute"}),...(cut?[{id:"cut",x:60,y:0,z:0,dy:0,text:"끊김",tone:"bad"}]:[]),...L]}; };
  return {id:"quorum",title:"끊겼을 때 고르기",sub:"서버 사이가 끊긴 동안에는 멈출지, 틀릴 수도 있는 답을 줄지 골라야 해요.",legend:EX,key:"CAP 정리 PACELC 정족수 quorum 일관성 가용성 read repair",
    init:()=>{ const S={step:0,cut:0,ap:0,who:0,nn:3,w:2,r:2,v:[3,3,2],pr:-1,fix:-1,turn:0,cb:1,dn:0,wait:2,sv:0,ch:0}; shop(S); return S; },
    enter:S=>{ shop(S); S.cut=0; S.v=[3,3,2]; S.pr=S.fix=-1; S.turn=0; },
    changed:(S,k)=>{ if(k==="ap") shop(S); if(k==="nn"){ S.w=Math.min(S.w,S.nn); S.r=Math.min(S.r,S.nn); } },
    acts:{cutting:S=>{ S.cut=S.cut?0:1; }, seoul:buy(0), busan:buy(1), heal:S=>{ if(S.heal) return shop(S); S.heal=1; const left=Math.max(0,1-S.sold[0]-S.sold[1]); S.st=[left,left]; S.msg=""; },
      read:S=>{ const p=PAIR[S.turn++%3], hi=Math.max(...p.map(i=>S.v[i])); S.fix=p.find(i=>S.v[i]<hi)??-1; for(const i of p) S.v[i]=hi; S.pr=S.turn-1; }, write:S=>{ const hi=Math.max(...S.v)+1, skip=S.v[2]<hi-1?2:hi%3; S.v=S.v.map((v,i)=>i===skip?v:hi); S.pr=S.fix=-1; }},
    goals:[["끊긴 동안의 선택",0],["재고 하나로 겪어 보기",1],["CAP을 바르게 알기",2],["겹치게 쓰고 읽기",3],["평소에도 있는 맞바꿈",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["진짜 가격","6,000원",0],["부산에서 보이는 답",!S.cut?"6,000원":S.ap?"5,000원":"잠시 뒤에",1]]; if(s===1){ const n=S.sold[0]+S.sold[1]; return [["진짜 재고","1개",0],["팔린 수",n+"개",1]]; } if(s===2) return [["끊긴 동안","둘 중 하나",1]];
      if(s===3) return [["쓰기 + 읽기",S.w+S.r+"곳",1],["모두",S.nn+"곳",0]]; if(s===4) return [["가장 새 값","v"+Math.max(...S.v),0],["뒤처진 곳",S.v.filter(v=>v<Math.max(...S.v)).length+"곳",1]]; if(s===5){ const [w,r]=COMBO[S.cb], up=3-S.dn; return [["쓰기",up>=w?"돼요":"안 돼요",1],["읽기",up>=r?"돼요":"안 돼요",1]]; }
      if(s===6){ const d=delay(S.wait); return [["평균",ms(d.avg),0],["느린 1%",ms(d.p99),1]]; } return [["어울리나요?",SERV[S.sv][S.ch+1][1]?"좋아요":"곤란해요",1]]; },
    steps:[
      {n:"끊긴 순간",k:"직접 해보기",h:"멈출까요, 옛 답이라도 줄까요?",
       b:`<p>서울에서 가격을 5,000원에서 6,000원으로 고쳤어요. 이어져 있으면 부산도 바로 알아요. 고치기 직전에 둘 사이가 <b>끊겼다면</b> 어떨까요?</p>`,
       c:S=>ctl(act("cutting",S.cut?"다시 잇기":"둘 사이 끊기")+GAP+picks("부산은 어떻게 할까요?","ap",["거절하기","아는 대로 답하기"],S.ap))+`<p>${!S.cut?"이어져 있을 때는 고를 필요가 없어요. 둘 다 6,000원이에요.":S.ap?"부산 손님은 답을 받았지만 <b>옛 가격</b>이에요. 멈추지 않는 대신 틀릴 수 있어요.":"부산 손님은 <b>‘잠시 뒤에 다시’</b>를 봐요. 틀리지 않는 대신 일을 못 해요."}</p>`,
       r:`부산은 서울이 고장 난 건지 선만 끊긴 건지도 알 수 없어요.`,
       scene:S=>{ const c=S.cut, no=c&&!S.ap, a=zone("a",-105,"6,000",{fs:19,p:{text:"6,000",fs:18}}), b=zone("b",105,c?"5,000":"6,000",{fs:19,s:{st:no?"busy":"ok"},d:{m:c?"teal":"violet"},p:no?{icon:"clock",c:"var(--sun-d)"}:{text:c?"5,000":"6,000",fs:18,st:c?"bad":"ok"}}); return two(a,b,c,[above(a.d,"서울",{tone:"mute"}),under(b.d,"부산",{tone:"mute"})]); }},
      {n:"재고 하나",k:"직접 해보기",h:"마지막 한 개를 팔아 봐요",
       b:`<p>재고가 <b>딱 하나</b> 남았는데 둘 사이가 끊겼어요. 끊긴 동안에는 대표가 있는 서울 쪽만 확실한 재고를 알아요. 양쪽에서 사 보세요.</p>`,
       c:S=>{ const n=S.sold[0]+S.sold[1]; return ctl(picks("끊긴 동안 부산은","ap",["팔지 않기","그냥 팔기"],S.ap)+GAP+act("seoul","서울에서 사기")+act("busan","부산에서 사기",1)+act("heal",S.heal?"처음부터":"다시 잇기",1))+`<p>${S.msg==="no"&&!S.heal?"부산 손님은 못 샀어요. 재고는 틀리지 않았어요.":n>1?(S.heal?"한 개를 둘에게 팔았어요. <b>한 명에게 사과하고 환불</b>해야 해요.":"둘 다 샀어요! 재고는 하나인데요. 이제 다시 이어 보세요."):S.msg==="out"?"남은 게 없어요.":n?(S.heal?"한 개를 한 명에게만 팔았어요.":"한 개 팔렸어요. 반대쪽에서도 사 보세요."):"아직 아무도 사지 않았어요."}</p>`; },
       scene:S=>{ const z=(i,y)=>{ const no=S.who===i&&S.msg&&S.msg!=="ok"; return zone("ab"[i],y,S.st[i]+"개",{d:{m:S.st[i]?"violet":"off"},s:{st:i&&!S.heal&&!S.ap?"busy":"ok"},p:{icon:S.sold[i]?"check":no?"x":"heart",c:S.sold[i]?"#3b8152":no?"var(--bad)":"var(--acc)"}}); }, a=z(0,-105), b=z(1,105), n=S.sold[0]+S.sold[1], P=[part("pack","it",215,0,{w:54,d:48,h:40,m:n>1?"bad":n?"off":"sun"})], o=two(a,b,!S.heal,[above(a.d,`서울 재고 ${S.st[0]}`),under(b.d,`부산 재고 ${S.st[1]}`),under(P[0],n>1?"하나를 두 번 팔았어요":n?"팔렸어요":"진짜는 하나",{tone:n>1?"bad":"sun"})]); return {...o,B:[...o.B,...P]}; }},
      {n:"CAP 바로 알기",k:"개념",h:"‘셋 중 둘’보다 정확하게",
       b:`<table class="calc"><tr><td><b>일관성</b></td><td>어디서 읽어도 가장 새 값</td></tr><tr><td><b>가용성</b></td><td>살아 있는 서버라면 모두 답함</td></tr><tr><td><b>끊김</b></td><td>고르는 게 아니라 당하는 일</td></tr></table><p>그래서 정확한 뜻은 이거예요. <b>끊긴 동안에는</b> 일관성과 가용성을 둘 다 지킬 수 없어요. 이어져 있을 때는 둘 다 가질 수 있어요.</p>`,
       r:`서비스 전체가 아니라 기능마다 다르게 골라도 돼요. 검색은 답하고, 결제는 멈추는 식이에요.`,
       scene:()=>{ const a=part("db","da",-190,0,{w:110,d:110,h:100}), b=part("db","db",190,0,{w:110,d:110,h:100,m:"teal"}), c=part("breaker","br",0,0,{open:1,w:80,d:46,h:104}), x=part("safe","cs",-30,-170,{icon:"check",w:78,d:68,h:76}), y=part("safe","av",-30,170,{icon:"bolt",w:78,d:68,h:76}); return {B:[a,b,c,x,y],W:[{...link(a,c),tone:"cut"},{...link(c,b),tone:"cut"}],L:[above(a,"서버 하나"),under(b,"다른 서버"),above(c,"끊긴 동안 하나만!",{tone:"bad"}),above(x,"일관성 · 틀리지 않기",{tone:"ok"}),under(y,"가용성 · 멈추지 않기",{tone:"sun"})]}; }},
      {n:"겹치게",k:"직접 해보기",h:"쓴 곳과 읽는 곳을 겹치게 해요",legend:"가장 운이 나쁘게 골랐을 때의 겹침이에요.",
       b:`<p>복사본 N곳 중 <b>W곳</b>에 쓰고, 읽을 때 <b>R곳</b>에 물어요. 두 무리가 겹치면 새 값을 만나요.</p>`,
       c:S=>{ const k=S.w+S.r-S.nn; return ctl(pickN("복사본 N","nn",[3,5],S.nn,"곳")+range("쓰는 곳 W","w",S.w,1,S.nn,1,S.w+"곳","1곳",S.nn+"곳")+range("읽는 곳 R","r",S.r,1,S.nn,1,S.r+"곳","1곳",S.nn+"곳"))+`<p>${S.w} + ${S.r} ${k>0?"&gt;":k?"&lt;":"="} ${S.nn}. ${k>0?`적어도 <b>${k}곳은 겹쳐서</b> 새 값을 만나요.`:"안 겹치면 <b>옛 값만</b> 볼 수도 있어요."}</p>`; },
       r:`두 사람이 동시에 쓰거나 쓰다가 실패하면, 겹쳐도 헷갈릴 수 있어요.`,
       scene:S=>{ const n=S.nn, sp=n===3?170:128, B=seq(n,i=>{ const w=i<S.w, r=i>=n-S.r; return part("db","n"+i,(i-(n-1)/2)*sp,0,{m:w&&r?"sun":w?"violet":r?"green":"off",icon:w&&r?"star":undefined}); }), x=i=>(i-(n-1)/2)*sp, wp=part("pad","wp",(x(0)+x(S.w-1))/2,-110,{w:(S.w-1)*sp+80,d:34,h:14,m:"violet"}), rp=part("pad","rp",(x(n-S.r)+x(n-1))/2,110,{w:(S.r-1)*sp+80,d:34,h:14,m:"green"}); return {B:[wp,...B,rp],W:[...seq(S.w,i=>({p:[[x(i),-88,2],[x(i),-52,2]],tone:"road",arrow:1})),...seq(S.r,i=>({p:[[x(n-1-i),52,2],[x(n-1-i),88,2]],tone:"road",arrow:1}))],L:[{...above(wp,`쓴 곳 ${S.w}`,{dy:-24}),x:wp.x+wp.w-10},{...under(rp,`읽는 곳 ${S.r}`,{tone:"ok"}),dy:46},...(S.w+S.r>n?[above(B[n-S.r],"겹침!",{tone:"sun"})]:[])],V:[[-290,0,0],[290,0,0]]}; }},
      {n:"읽으며 고치기",k:"직접 해보기",h:"읽다가 옛 값을 보면 고쳐 줘요",
       b:`<p>세 곳 중 두 곳에만 쓰니 한 곳은 늘 뒤처질 수 있어요. 읽을 때 두 곳에 물어서 <b>옛 값을 가진 곳을 발견하면</b> 새 값을 알려 줘요.</p>`,
       c:S=>ctl(act("read","두 곳에서 읽기")+act("write","두 곳에 새 값 쓰기",1))+`<p>${S.pr<0?`${"ABC"[S.v.indexOf(Math.min(...S.v))]}가 뒤처져 있어요. 읽어 보세요.`:S.fix>=0?`${"ABC"[S.fix]}가 옛 값을 갖고 있었어요. <b>읽는 김에 고쳤어요.</b>`:Math.min(...S.v)<Math.max(...S.v)?"이번에 물은 두 곳은 값이 같았어요. 뒤처진 곳은 아직 못 찾았어요.":"두 곳의 값이 같아요. 고칠 게 없어요."}</p>`,
       r:`아무도 읽지 않는 데이터는 이렇게 고쳐지지 않아요. 그래서 복사본끼리 가끔 견주는 일도 따로 해요.`,
       scene:S=>{ const hi=Math.max(...S.v), p=S.pr<0?[]:PAIR[S.pr%3], a=part("server","app",-240,0,{m:"acc"}), v=S.v.map((k,i)=>part("db","n"+i,90,(i-1)*145,{text:"v"+k,fs:22,m:i===S.fix?"sun":k<hi?"off":"violet"})); return {B:[a,...v],W:v.map((b,i)=>({...link(a,b,{at:-60}),flow:p.includes(i)?{...go2(1.3,i===S.fix?"sun":"green"),rev:i===S.fix?0:1}:null})),L:[under(a,"읽는 서버"),...v.map((b,i)=>above(b,`${"ABC"[i]} ${i===S.fix?"고침!":S.v[i]<hi?"뒤처짐":p.includes(i)?"읽음":""}`.trim(),{tone:i===S.fix?"sun":S.v[i]<hi?"bad":p.includes(i)?"ok":"mute"}))]}; }},
      {n:"고장 버티기",k:"직접 해보기",h:"몇 곳이 멈춰도 괜찮을까요?",legend:"서로 따로 고장 난다고 보고 계산했어요.",
       b:`<p>복사본 세 곳이에요. 쓰기에 모두 필요하면 하나만 멈춰도 못 써요. <b>덜 기다리는 쪽이 고장에는 강해요.</b></p>`,
       c:S=>{ const [w,r]=COMBO[S.cb], up=3-S.dn; return ctl(picks("쓰기 W, 읽기 R","cb",COMBO.map(c=>`W${c[0]} R${c[1]}`),S.cb)+range("멈춘 곳","dn",S.dn,0,3,1,S.dn+"곳","0곳","3곳"))+`<p>${up>=w&&up>=r?"쓰기도 읽기도 돼요.":up<w&&up<r?"쓰기도 읽기도 안 돼요.":up<w?"읽기는 되지만 <b>쓰기가 막혔어요.</b>":"쓰기는 되지만 <b>읽기가 막혔어요.</b>"} 한 곳이 99% 멀쩡하면 쓰기는 ${av(w)}, 읽기는 ${av(r)}의 시간 동안 돼요.</p>`; },
       r:`세 조합 모두 W+R이 3보다 커요. 2와 2로 나누면 쓰기와 읽기 모두 한 곳의 고장을 버텨요.`,
       scene:S=>{ const [w,r]=COMBO[S.cb], up=3-S.dn, v=seq(3,i=>part("db","n"+i,60,(i-1)*145,{st:i>=up?"off":"ok",m:i>=up?"off":"violet"})), k=[[w,"쓰기"],[r,"읽기"]].map(([q,t],i)=>part("breaker","bk"+i,-220,(i?80:-80),{open:up>=q?0:1,w:80,d:46,h:100})); return {B:[...k,...v],W:k.flatMap((b,i)=>v.map((d,j)=>({...link(b,d,{at:-90+i*30}),flow:up>=(i?r:w)&&j<up?go2(2,i?"green":"sun",1):null}))),L:[above(k[0],`쓰기 ${up>=w?"돼요":"막힘"}`,{tone:up>=w?"ok":"bad"}),under(k[1],`읽기 ${up>=r?"돼요":"막힘"}`,{tone:up>=r?"ok":"bad"}),...v.map((b,i)=>above(b,i>=up?"멈춤":"멀쩡",{tone:i>=up?"bad":"mute"}))]}; }},
      {n:"평소의 맞바꿈",k:"직접 해보기",h:"끊기지 않아도 고를 것이 있어요",legend:SIM,
       b:`<p>평소에는 <b>빠르기와 새 값</b>을 맞바꿔요. 세 곳에 한꺼번에 묻고 몇 곳의 답을 기다릴까요? 가끔 한 곳이 100ms 늦어요. 파란 막대는 평균이에요.</p>`,
       c:S=>{ const d=delay(S.wait); return ctl(pickN("기다릴 답","wait",[1,2,3],S.wait,"곳"))+`<p>${S.wait===1?`가장 빠른 답만 들어서 평균 ${ms(d.avg)}예요. 대신 <b>옛 값</b>일 수 있어요.`:S.wait===2?`평균 ${ms(d.avg)}. 가장 느린 한 곳은 기다리지 않으니 느린 1%도 <b>${ms(d.p99)}</b>예요.`:`모두 기다리면 느린 1%가 <b>${ms(d.p99)}</b>로 뛰어요. 가장 느린 곳에 늘 발목을 잡혀요.`}</p>`; },
       r:`끊기면(P) A와 C, 아니면(E) 지연(L)과 C를 고른다고 해서 PACELC라고 불러요.`,
       scene:S=>{ const B=[], L=[]; [1,2,3].forEach((k,i)=>{ const d=delay(k), x=-200+i*200, a=part("bar","av"+k,x-34,0,{w:56,d:66,h:4+d.avg*1.5,m:"acc",grow:1}), b=part("bar","pp"+k,x+34,0,{w:56,d:66,h:4+d.p99*1.5,m:k===S.wait?"sun":"steel",grow:1}); B.push(a,b); L.push(above(b,(k===S.wait?"느린 1% ":"")+ms(d.p99),{tone:k===S.wait?"sun":"mute"}),{id:"w"+k,x,y:33,z:0,dy:44,text:`${k}곳 기다림`,tone:k===S.wait?"":"mute"}); }); return {B,L,V:[[0,0,190]]}; }},
      {n:"서비스별로",k:"직접 해보기",h:"무엇을 잃는 게 더 나쁜가요?",
       b:`<p><b>멈출 때의 손해</b>와 <b>틀릴 때의 손해</b>를 견줘 봐요. 정답은 기능마다 달라요.</p>`,
       c:S=>ctl(picks("기능","sv",SERV.map(s=>s[0]),S.sv)+GAP+picks("끊긴 동안","ch",["멈추기","답하기"],S.ch))+`<p>${SERV[S.sv][S.ch+1][0]}</p>`,
       r:`현금 인출기가 은행과 끊기면 적은 금액만 내주는 식으로, 둘을 섞어 쓰기도 해요.`,
       scene:S=>{ const ok=SERV[S.sv][S.ch+1][1], it=[part("doc","it",-210,0,{w:84,d:30,h:100,m:"sun"}),part("basket","it",-210,0,{w:170,d:90,h:62,items:[["빵","card"],["우유","white"],["계란","sun"]]}),part("phone","it",-210,0,{icon:"heart",c:"var(--bad)",w:66,h:116}),part("safe","it",-210,0,{w:94,d:80,h:92})][S.sv], b=part("breaker","br",0,0,{open:S.ch?0:1,w:84,d:48,h:110}), f=part("person","me",190,0,{h:84,w:50,d:50,m:ok?"green":"bad"}); return {B:[it,b,f],W:[link(it,b),{...link(b,f),tone:S.ch?"road":"cut",flow:S.ch?go2(1.6,ok?"green":"bad"):null}],L:[above(it,SERV[S.sv][0],{tone:"sun",dy:-34}),above(b,S.ch?"답하기":"멈추기"),above(f,ok?"이게 나아요":"곤란해요",{tone:ok?"ok":"bad"})]}; }}
    ]};
})(above);

const RAFT=(up0=>{
  // 윗면에 글자나 그림이 있는 원통은 이름표를 더 위로 올려요
  const above=(b,t,o={})=>up0(b,t,{dy:(b.art==="db"||b.art==="peg")&&(b.icon||b.text)?-(b.d*.354+14):-26,...o});
  // Raft 규칙을 실제로 돌려요
  const raft=(seed=1)=>({r:rng(seed),cut:false,x:0,ev:null,sure:[],nodes:[0,1,2,3,4].map(i=>({i,up:true,st:"f",term:0,vote:null,log:[],commit:0,timer:3+i*2}))});
  const raftStep=R=>{
    const N=R.nodes, side=n=>R.cut?(n.i<2?0:1):0, reach=(a,b)=>a.up&&b.up&&side(a)===side(b), fresh=n=>{ n.timer=4+Math.floor(R.r()*6); }, down=(n,t)=>{ if(t>n.term){ n.term=t; n.vote=null; } n.st="f"; };
    R.ev=[];
    for(const l of N.filter(n=>n.up&&n.st==="l").sort((a,b)=>b.term-a.term)){
      if(l.st!=="l") continue; let have=N.map(()=>0); have[l.i]=l.log.length; const to=[];
      for(const f of N) if(f!==l&&reach(l,f)){ if(f.term>l.term){ down(l,f.term); fresh(l); break; } down(f,l.term); fresh(f); to.push(f.i);
        let k=0; while(k<f.log.length&&k<l.log.length&&f.log[k].t===l.log[k].t) k++; if(k<l.log.length) f.log=[...l.log]; have[f.i]=l.log.length; f.commit=Math.max(f.commit,Math.min(l.commit,f.log.length)); }
      if(l.st!=="l") continue; R.ev.push({k:"beat",from:l.i,to});
      for(let n=l.log.length;n>l.commit;n--) if(l.log[n-1].t===l.term&&have.filter(h=>h>=n).length>N.length/2){ l.commit=n; break; }
      if(l.commit>R.sure.length) R.sure=l.log.slice(0,l.commit); // 한 번 확정된 기록은 대표가 바뀌어도 그대로
    }
    for(const c of N) if(c.up&&c.st!=="l"&&--c.timer<=0){
      c.term++; c.st="c"; c.vote=c.i; fresh(c); let got=1; const to=[], last=n=>[n.log.at(-1)?.t||0,n.log.length];
      for(const v of N) if(v!==c&&reach(c,v)){ to.push(v.i); if(v.term>c.term){ down(c,v.term); break; } if(v.term<c.term) down(v,c.term); const [a,b]=last(c), [x,y]=last(v); if((v.vote===null||v.vote===c.i)&&(a>x||a===x&&b>=y)){ v.vote=c.i; fresh(v); got++; } }
      if(c.st==="c"){ R.ev.push({k:"vote",from:c.i,to,got}); if(got>N.length/2) c.st="l"; }
    }
  };
  const ID="ABCDE", chief=R=>R.nodes.filter(n=>n.up&&n.st==="l").sort((a,b)=>b.term-a.term)[0];
  const ready=seed=>{ const R=raft(seed); for(let i=0;i<60&&!chief(R);i++) raftStep(R); raftStep(R); return R; };
  const write=R=>{ for(const l of R.nodes.filter(n=>n.up&&n.st==="l")) l.log.push({t:l.term,v:++R.x}); };
  // 한 서버(W)가 꺼진 사이 기록 셋이 확정되고, 대표가 쓰러진 순간 W가 깨어나요
  const lagging=()=>{ const R=ready(2), l=chief(R), w=R.nodes.filter(n=>n!==l).at(-1); w.up=false; for(let i=0;i<3;i++) write(R); raftStep(R); raftStep(R); l.up=false; w.up=true; w.st="f"; w.timer=1; R.nodes.filter(n=>n!==w&&n!==l).forEach((n,i)=>n.timer=4+i*2); R.ev=[]; R.weak=w.i; return R; };
  const node=(n,x,y,o={})=>part("server","n"+n.i,x,y,{w:74,d:64,h:80,st:!n.up?"off":"ok",m:n.st==="l"?"acc":n.st==="c"?"sun":"navy",icon:n.up&&n.st==="l"?"crown":undefined,...o});
  const ring=R=>{ const L=[], W=[], B=R.nodes.map(n=>{ const a=n.i/5*2*Math.PI-Math.PI*.75, b=node(n,Math.cos(a)*190,Math.sin(a)*190); L.push(above(b,`${ID[n.i]} ${!n.up?"멈춤":n.st==="l"?`대표 · ${n.term}번째 임기`:n.st==="c"?"후보":`${n.timer}박자 뒤`}`,{tone:!n.up?"bad":n.st==="l"?"ok":n.st==="c"?"sun":"mute"})); return b; });
    for(const e of R.ev||[]) for(const t of e.to) W.push({from:"n"+e.from,to:"n"+t,tone:e.k==="vote"?"sun":"acc",arrow:1}); return {B,L,W}; };
  const rows=(R,wide)=>{ const B=[], W=[], L=[], mx=Math.max(...R.nodes.map(n=>n.log.length)), off=Math.max(0,mx-6);
    R.nodes.forEach(n=>{ const y=-190+n.i*95+(R.cut&&n.i>1?60:0), v=R.ev?.find(e=>e.k==="vote"&&e.from===n.i); B.push(node(n,-215,y,{w:66,d:56,h:52,icon:undefined})); L.push({id:"nm"+n.i,x:-300,y,z:20,dy:0,text:`${ID[n.i]}${!n.up?" 멈춤":n.st==="l"?" 대표":n.st==="c"?` 후보${v?` ${v.got}표`:""}`:""}`,tone:!n.up?"bad":n.st==="l"?"ok":n.st==="c"?"sun":"mute"}); n.log.slice(off).forEach((e,i)=>B.push(part("pack",`e${n.i}_${off+i}`,-125+i*66,y,{w:54,d:42,h:32,text:"x="+e.v,fs:16,m:!n.up?"off":R.sure[off+i]===e?"acc":"sun"}))); });
    if(R.cut){ W.push({p:[[-330,-17,2],[300,-17,2]],tone:"cut"}); L.push({id:"cut",x:300,y:-17,z:0,dy:0,text:"끊긴 네트워크",tone:"bad"}); } if(off) L.push({id:"off",x:0,y:R.cut?320:255,z:0,dy:0,text:`앞의 ${off}개는 접어 뒀어요`,tone:"mute"}); return {B,L,W,V:[[260,-190,0],[260,wide?250:190,0]]}; };
  const leadTxt=R=>{ const l=chief(R); return l?`${ID[l.i]} (${l.term}번째 임기)`:"없음"; };
  const CFG=["할인 끔","할인 켬","점검 중"], KEEP=[["설정 값","작고, 가끔 바뀌고, 틀리면 곤란해요. <b>합의 저장소에 딱 맞아요.</b> 바꾸면 지켜보던 서버들이 바로 알아채요."],["지금 대표의 주소","데이터베이스의 대표가 누구인지 적어 두면, 서버마다 <b>다른 대표를 믿는 일</b>을 막을 수 있어요."],["사용자 사진 1억 장","안 맞아요. 쓸 때마다 과반수에 똑같이 적어야 해서 <b>크고 잦은 데이터는 감당하지 못해요.</b>"]];
  const LOCK=[["잠금 잡기 (A)","두 일꾼이 같은 파일을 고치려고 해요. 한 번에 하나만 해야 해요."],["A가 멈칫","A가 잠금을 잡았어요. <b>10초 기한</b>과 번호표 33번을 받았어요."],["잠금 잡기 (B)","A가 갑자기 멈췄어요. 기한이 지나 잠금이 저절로 풀렸어요. 기한이 없었다면 영원히 잠겨 있었을 거예요."],["A가 깨어남","B가 34번을 받고 파일을 고쳤어요."],["처음부터","A는 아직 자기 차례인 줄 알고 33번을 내밀어요. 저장소는 이미 34번을 봤으니 <b>거절해요.</b>"]];
  return {id:"raft",title:"여러 서버가 합의하는 법",sub:"서버가 쓰러지고 연결이 끊겨도 같은 기록을 지키는 Raft 규칙이에요.",legend:"Raft의 규칙을 간단히 줄여 실제로 돌린 모습이에요.",key:"raft consensus 합의 과반수 리더 선출 etcd 주키퍼 분산 잠금 펜싱 토큰",
    init:()=>({step:0,n:5,R:raft(),keep:0,cfg:0,lk:0}), enter:S=>{ S.R=S.step<2?raft():S.step===4?lagging():ready(S.step===5?1:2); S.lk=S.cfg=0; if(S.step===3||S.step===5){ for(let i=0;i<3;i++) write(S.R); raftStep(S.R); raftStep(S.R); } },
    acts:{tick:S=>raftStep(S.R), toggle:(S,t)=>{ const n=S.R.nodes[ID.indexOf(t)]; n.up=!n.up; if(n.up){ n.st="f"; n.commit=0; n.timer=8; } S.R.ev=[]; }, write:S=>write(S.R), cut:S=>{ S.R.cut=!S.R.cut; S.R.ev=[]; }, set:S=>{ S.cfg=(S.cfg+1)%3; }, lock:S=>{ S.lk=(S.lk+1)%5; }},
    goals:[["과반수가 필요한 이유",0],["대표를 뽑고 다시 뽑기",2],["기록이 확정되는 순간",3],["끊겨도, 모자라도 안전한 이유",5],["합의가 쓰이는 곳",6]],
    hud:S=>{ const s=S.step, R=S.R; if(s===0) return [["과반수",Math.floor(S.n/2)+1+"대",1],["멈춰도 되는 서버",Math.floor((S.n-1)/2)+"대",1]]; if(s===6) return [["적힌 설정",S.keep?"–":CFG[S.cfg],1]]; if(s===7) return [["잠금을 가진 일꾼",["없음","A","없음","B","B"][S.lk],1],["마지막 번호",["–","33","33","34","34"][S.lk],0]]; const up=R.nodes.filter(n=>n.up).length; if(s<3) return [["대표",leadTxt(R),1],["켜진 서버",up+"대",0]]; return [["대표",leadTxt(R),1],["확정된 기록",R.sure.length+"개",1]]; },
    steps:[
      {n:"과반수",k:"직접 해보기",h:"절반보다 많이 모이면 결정해요",
       b:`<p>서버마다 답이 다르면 누구 말이 맞을까요? <b>과반수가 같은 답</b>이면 그걸로 정해요. 과반수 두 무리는 반드시 겹쳐서, 서로 다른 결정이 동시에 날 수 없어요.</p>`,
       c:S=>ctl(range("서버 수","n",S.n,1,7,1,S.n+"대","1대","7대"))+`<p>${S.n}대 중 ${Math.floor(S.n/2)+1}대가 필요해요. ${S.n<3?"한 대만 멈춰도 결정할 수 없어요.":`그래서 <b>${Math.floor((S.n-1)/2)}대</b>까지 멈춰도 괜찮아요.`}${S.n%2===0&&S.n>2?` 버틸 수 있는 수는 ${S.n-1}대일 때와 같아요.`:""}</p>`,
       r:`그래서 이런 서버는 보통 3대나 5대처럼 홀수로 둬요.`,
       scene:S=>{ const q=Math.floor(S.n/2)+1, B=seq(S.n,i=>part("server","n"+i,(i-(S.n-1)/2)*100,0,{w:70,d:62,h:92,m:i<q?"acc":"navy",icon:i<q?"check":undefined,delay:i*50})), p=part("pad","qp",((q-1)/2-(S.n-1)/2)*100,0,{z:-8,w:q*100-8,d:110,h:7}); return {B:[p,...B],L:[{id:"q",x:p.x+p.w/2,y:55,z:0,dy:40,text:`과반수 ${q}대`,tone:"sun"}],V:[[-300,0,0],[300,0,0]]}; }},
      {n:"대표 뽑기",k:"직접 해보기",h:"먼저 손든 서버가 표를 모아요",
       b:`<p>서버마다 기다리는 시간이 달라요. 시간이 다 되도록 대표 소식이 없으면 <b>후보</b>로 나서요. 과반수의 표를 받으면 대표예요.</p>`,
       c:S=>{ const l=chief(S.R); return ctl(act("tick","한 박자 보내기")+playBtn("tick","이어서 보기",700,1))+`<p>${l?`<b>${ID[l.i]}</b>가 대표예요. 대표가 박자마다 안부를 보내서, 다른 서버의 기다리는 시간이 다시 채워져요.`:"숫자가 줄어드는 걸 보세요. 가장 먼저 0이 되는 서버가 나서요."}</p>`; },
       r:`한 임기에 한 서버는 한 표만 줘요. 그래서 한 임기에 대표가 둘일 수 없어요. 기다리는 시간은 무작위로 정해요.`,
       scene:S=>ring(S.R)},
      {n:"대표 고장",k:"직접 해보기",h:"대표가 멈추면 다시 뽑아요",
       b:`<p>대표를 꺼 보세요. 안부가 끊기면 남은 서버가 <b>새 임기</b>를 열고 다시 투표해요.</p>`,
       c:S=>{ const up=S.R.nodes.filter(n=>n.up).length, l=chief(S.R); return ctl(chips("눌러서 끄고 켜기","toggle",[...ID])+GAP+playBtn("tick","시간 흘려보내기",600))+`<p>${up<3?`켜진 서버가 ${up}대뿐이라 과반수를 못 채워요. <b>대표를 새로 뽑을 수 없어요.</b>`:l?`지금 대표는 ${ID[l.i]}예요. 세 대를 끄면 어떻게 될까요?`:"대표가 없어요. 시간을 흘려보내면 새 대표가 뽑혀요."}</p>`; },
       scene:S=>ring(S.R)},
      {n:"기록 복제",k:"직접 해보기",h:"과반수가 적어야 확정돼요",
       b:`<p>쓰기는 대표가 받아 다른 서버에 전해요. 이번 임기에 받은 기록을 <b>과반수가 적으면 확정</b>(파란색)돼요. 그 앞의 기록도 함께 확정돼요.</p>`,
       c:S=>{ const l=chief(S.R), p=l?Math.max(0,l.log.length-S.R.sure.length):0; return ctl(act("write","새 값 쓰기")+act("tick","한 박자 보내기",1)+GAP+chips("서버 끄고 켜기","toggle",[...ID]))+`<p>${!l?"대표가 없어서 쓸 수 없어요. 박자를 더 보내 보세요.":p?(l.log.at(-1).t<l.term?"앞 대표가 남긴 기록이라 아직 확정하지 않아요. <b>새 값을 하나 쓰면</b> 함께 확정돼요.":`아직 확정 안 된 기록이 ${p}개예요. 박자를 보내 보세요.`):"모두 확정됐어요. 한 대를 끄고 쓴 다음 다시 켜면, 밀린 기록을 따라잡아요."}</p>`; },
       scene:S=>rows(S.R)},
      {n:"모자란 서버",k:"직접 해보기",h:"기록이 모자라면 대표가 못 돼요",
       b:`<p>한 서버가 꺼져 있는 동안 기록 셋이 확정됐어요. 그런데 대표가 쓰러지고, <b>텅 빈 그 서버</b>가 가장 먼저 손을 들려고 해요. 대표가 되면 기록이 사라질 텐데요!</p>`,
       c:S=>{ const R=S.R, w=ID[R.weak], l=chief(R), v=R.ev?.find(e=>e.k==="vote"&&e.from===R.weak); return ctl(act("tick","한 박자 보내기"))+`<p>${l?`기록을 다 가진 <b>${ID[l.i]}</b>가 대표가 됐어요. ${R.nodes[R.weak].log.length?`${w}도 빠진 기록을 받아 채웠어요.`:`이제 ${w}에게 빠진 기록을 보내 줘요.`}`:v?`${w}는 자기 표 <b>하나뿐</b>이에요. 다른 서버들이 “내 기록이 더 새로워요” 하고 거절했어요.`:R.ev?.length?"투표를 다시 하고 있어요. 박자를 더 보내 보세요.":R.nodes[R.weak].term>1?"아직 대표가 없어요. 박자를 더 보내 보세요.":`${w}의 차례가 가장 먼저 와요. 박자를 보내 보세요.`}</p>`; },
       r:`확정된 기록은 과반수가 갖고 있어요. 이기려면 과반수의 표가 필요하니, 그 기록을 가진 서버를 꼭 거쳐야 해요.`,
       scene:S=>rows(S.R)},
      {n:"끊긴 네트워크",k:"직접 해보기",h:"둘로 갈라져도 하나만 진짜예요",
       b:`<p>A·B와 C·D·E 사이를 끊고 시간을 흘려 보세요. 많은 쪽은 새 대표를 뽑고, <b>적은 쪽의 쓰기는 확정되지 않아요.</b></p>`,
       c:S=>{ const R=S.R, ls=R.nodes.filter(n=>n.st==="l").length, most=R.nodes.some(n=>n.i>1&&n.st==="l"); return ctl(act("cut",R.cut?"다시 잇기":"네트워크 끊기")+playBtn("tick","시간 흘려보내기",600,1)+act("write",ls>1?"양쪽에 쓰기":"새 값 쓰기",1))+`<p>${R.cut?(ls>1?"대표가 둘로 보이지만 과반수 쪽만 확정해요. 이제 다시 이어 보세요.":most?"많은 쪽에 대표가 있어서 일을 계속해요. 적은 쪽은 과반수를 못 모아 새 대표를 뽑지 못해요.":"시간을 흘려 많은 쪽이 새 대표를 뽑게 하세요."):ls?"끊은 동안 새 대표가 뽑혔다면, 다시 이었을 때 옛 대표는 물러나요. 확정 안 된 옛 기록은 새 대표의 기록과 부딪치면 바뀌어요.":"대표가 없어요. 시간을 흘려보내세요."}</p>`; },
       scene:S=>rows(S.R,1)},
      {n:"설정 저장소",k:"직접 해보기",h:"작고 중요한 것을 맡겨요",legend:EX,
       b:`<p>합의하는 서버 몇 대를 묶어 <b>모두가 믿는 작은 저장소</b>로 써요. 쿠버네티스가 설정을 저장하는 <b>etcd</b>도 Raft를 써요.</p>`,
       c:S=>ctl(picks("무엇을 넣을까요?","keep",KEEP.map(k=>k[0]),S.keep)+(S.keep?"":GAP+act("set",`‘${CFG[(S.cfg+1)%3]}’으로 바꾸기`)))+`<p>${KEEP[S.keep][1]}</p>`,
       r:`주키퍼도 비슷한 일을 해요. Raft 대신 ZAB이라는 규칙으로 합의해요.`,
       scene:S=>{ const k=S.keep, v=[0,1,2].map(i=>part("server","n"+i,-170,(i-1)*92,{w:66,d:56,h:62,m:i?"navy":"acc",st:k===2?"bad":"ok",icon:i?undefined:"crown"})), pd=part("pad","cp",-170,0,{w:120,d:290,h:8,z:-9}), a=k===2?seq(9,i=>part("pack","ph"+i,60+(i%3)*62,-62+Math.floor(i/3)*62,{w:48,d:48,h:40,m:"violet"})):[-1,0,1].map((s,i)=>part("server","ap"+i,140,s*130,{h:76,m:"teal"})), W=k===2?[{p:[[14,0,2],[-104,0,2]],tone:"cut"}]:a.map(b=>({p:link(pd,b,{at:20}).p,tone:"road",flow:go2(1.8,"green",1)})); return {B:[pd,...v,...a],W,L:[{id:"st",x:-170,y:-92,z:62,dy:-28,text:k===2?"감당 못 해요":k?"대표 = 10.0.0.7":CFG[S.cfg],tone:k===2?"bad":"sun"},{id:"cl",x:-170,y:145,z:0,dy:44,text:"합의하는 세 대",tone:"mute"},...(k===2?[above(a[0],"사진 1억 장",{tone:"mute"})]:a.map((b,i)=>above(b,k?"10.0.0.7로 쓸게요":CFG[S.cfg],{tone:"ok"})))]}; }},
      {n:"잠금",k:"직접 해보기",h:"한 번에 한 명만 고치게 해요",legend:EX,
       b:`<p>합의 저장소에 ‘지금은 A 차례’라고 적으면 <b>잠금</b>이 돼요. 그런데 잠금을 쥔 채로 멈춰 버리면 어떻게 될까요?</p>`,
       c:S=>ctl(act("lock",LOCK[S.lk][0]))+`<p>${LOCK[S.lk][1]}</p>`,
       r:`이 번호를 펜싱 토큰이라고 해요. 기한만 믿으면 늦게 깨어난 A가 B의 일을 덮어써요.`,
       scene:S=>{ const k=S.lk, a=part("server","wa",-210,-110,{m:"acc",st:k===2||k===3?"off":"ok"}), b=part("server","wb",-210,110,{m:"violet"}), s=part("safe","lk",0,0,{icon:k===0||k===2?"key":"lock",m:k===1?"acc":k>2?"violet":"steel",w:92,d:78,h:92}), d=part("db","fl",210,0,{icon:"doc",m:k>2?"sun":"violet"}), t=[];
         const W=[{...link(a,s),flow:k===1?go2(1.2):null},{...link(b,s),flow:k===3?go2(1.2):null}], up=k===4, bw=k===3;
         if(up) W.push({p:[[-162,-110,2],[210,-110,2],[210,-57,2]],tone:"cut",flow:go2(2.4,"bad",2)}); if(bw) W.push({p:[[-162,110,2],[210,110,2],[210,57,2]],tone:"road",flow:go2(2.4,"green",2)});
         return {B:[a,b,s,d],W,L:[above(a,["일꾼 A","A · 33번","A 멈춤","A 멈춤","A · 33번"][k],{tone:k===2||k===3?"bad":k===1||k===4?"sun":"mute"}),under(b,k>2?"B · 34번":"일꾼 B",{tone:k>2?"ok":"mute"}),above(s,["비어 있음","A가 잠금","기한 끝","B가 잠금","B가 잠금"][k]),under(d,"고칠 파일"),above(d,["","","","34번까지 봄","33번은 거절!"][k]||"아직 그대로",{tone:k===4?"bad":k===3?"ok":"mute"})]}; }}
    ]};
})(above);
