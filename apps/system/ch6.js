"use strict";
/* ═════════ 6장 버티기 ═════════ */
const SPARE=(()=>{
  const AV=[99,99.5,99.9,99.95,99.99,99.999], f1=v=>String(Math.round(v*10)/10), span=m=>m>=1440?f1(m/1440)+"일":m>=60?f1(m/60)+"시간":m>=1?Math.round(m)+"분":m*60>=1?Math.round(m*60)+"초":"1초 미만", down=p=>(1-p)*365*24*60;
  // 99.9%처럼 9가 이어지는 값을 필요한 자리까지만
  const nines=p=>{ const u=(1-p)*100; return Number((p*100).toFixed(Math.min(8,Math.max(1,1+Math.ceil(-Math.log10(u)-1e-9)))))+"%"; };
  const CHAIN=[["hub","안내원",{w:84,d:78}],["server","웹 서버",{h:84,m:"acc"}],["chip","캐시",{w:80,d:80}],["db","자료",{w:80,d:80}],["safe","결제",{}],["phone","알림",{icon:"bell"}]];
  const both=S=>(S.com?.999:1)*(1-Math.pow(.01,S.n));
  const KIND=[["꺼 둔 것",1800,"켜고, 자료를 옮겨 담고, 준비까지 해야 해요.","돈은 가장 적게 들어요."],["조금 켜 둔 것",180,"작게 켜 두고 자료는 받아 놨어요. 크기를 키운 뒤 맡겨요.","돈과 시간의 가운데예요."],["함께 켜 둔 것",10,"똑같이 켜 두고 자료도 바로바로 받아요.","곧장 이어받지만 돈이 거의 두 배예요."]];
  const WAIT=["30분","3분","10초"];
  // 1년에 200번, 평균 5초씩 잠깐 끊길 때 헛갈아타는 횟수
  const blips=memo((gap,n)=>{ const r=rng(21); let c=0; for(let i=0;i<200;i++){ const d=expo(r,5), ph=r()*gap; if(d>ph&&Math.floor((d-ph)/gap)+1>=n) c++; } return c; }), MOVE=15;
  const SAVE=[["복사본이 있고, 하루 한 번 따로 떼어 둔 백업도 있어요. 아직은 아무 일도 없어요.","–"],["복제만 있다면: 복사본이 바로 이어받아요. <b>거의 잃지 않아요.</b>","거의 전부"],["백업만 있다면: 새 디스크에 옮겨 담아요. 오래 걸리고 <b>오늘 쓴 것은 없어요.</b>","어젯밤까지"],["복제만 있다면: 지우라는 명령도 그대로 따라 해요. <b>복사본에서도 사라져요.</b>","없음"],["백업만 있다면: 어젯밤 백업에서 되살려요. 오늘 쓴 것은 없지만 <b>대부분 건져요.</b>","어젯밤까지"]];
  const save=S=>SAVE[S.ev?1+(S.ev-1)*2+S.have:0];
  const IV=[24,6,1], SZ=[200,2000], lost=S=>{ const t=S.t+.5; return t-Math.floor(t/IV[S.iv])*IV[S.iv]; }, back=S=>SZ[S.size]*1000/100/3600, hr=h=>h>=1?f1(h)+"시간":Math.round(h*60)+"분";
  const KM=[0,30,325], PLACE=["한 건물","두 건물","두 도시"], BAD=["서버 고장","정전","도시 재난"], alive=S=>S.bad<=S.place, sync=S=>KM[S.place]?f1(2*KM[S.place]/200)+"ms":"거의 0";
  return {id:"spare",title:"여분 두기",sub:"고장은 언젠가 나요. 하나가 멈춰도 이어 가게 미리 준비해요.",legend:SIM,key:"가용성 availability 이중화 failover 대기 서버 백업 복제 RPO RTO 가용 영역 리전",
    init:()=>({step:0,av:2,n:3,cut:0,com:0,kind:0,down:0,gap:10,k:3,ev:0,have:0,iv:0,t:13,size:1,place:0,bad:0}),
    enter:S=>{ S.down=S.cut=0; if(S.step===2) S.n=2; if(S.step===1) S.n=4; },
    acts:{kill:S=>{ S.down=S.down?0:1; }},
    goals:[["99.9%가 뜻하는 시간",0],["이으면 약해지고 나란히 두면 세지는 까닭",2],["대기 서버로 갈아타기",4],["복제와 백업의 차이",5],["얼마나 잃고 얼마나 빨리 살릴까",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["멀쩡한 시간",AV[S.av]+"%",0],["1년에 멈추는 시간",span(down(AV[S.av]/100)),1]]; if(s===1){ const p=Math.pow(.999,S.n); return [["전체가 멀쩡할 확률",S.cut?"0%":nines(p),1],["1년에 멈추는 시간",S.cut?"지금 멈춤":span(down(p)),1]]; } if(s===2) return [["하나라도 멀쩡할 확률",nines(both(S)),1],["1년에 멈추는 시간",span(down(both(S))),1]];
      if(s===3) return [["이어받는 데",WAIT[S.kind],1]]; if(s===4) return [["길면 멈추는 시간",S.gap*S.k+MOVE+"초",1],["1년에 헛갈아탐",blips(S.gap,S.k)+"번",blips(S.gap,S.k)?1:0]]; if(s===5) return [["되찾은 자료",save(S)[1],1]]; if(s===6) return [["잃은 자료",hr(lost(S))+"치",1],["되살리는 시간",hr(back(S)),1]]; return [["서비스",alive(S)?"이어져요":"멈췄어요",1],["저장할 때 더 기다림",sync(S),0]]; },
    steps:[
      {n:"99.9%",k:"직접 해보기",h:"99.9%는 얼마나 튼튼할까요?",
       b:`<p>1년 가운데 멀쩡히 답한 시간의 비율을 <b>가용성</b>이라고 해요. 시계 한 바퀴가 하루예요.</p>`,
       c:S=>{ const p=AV[S.av]; return ctl(range("멀쩡한 시간","av",S.av,0,5,1,p+"%","99%","99.999%"))+`<p>1년(8,760시간)의 ${Number((100-p).toFixed(3))}%면 <b>${span(down(p/100))}</b>이에요. ${S.av<2?"99점이면 훌륭해 보여도, 며칠이나 문을 닫는 셈이에요.":S.av<4?"한 달로 나누면 "+span(down(p/100)/12)+"쯤이에요.":"사람이 알아채고 고치기에는 너무 짧아요. 기계가 저절로 갈아타야 해요."}</p>`; },
       r:`9가 몇 개인지 세어 ‘스리 나인(99.9%)’처럼 불러요. 9를 하나 늘릴 때마다 드는 노력과 돈이 크게 늘어요.`,
       scene:S=>{ const d=down(AV[S.av]/100)/1440, n=Math.ceil(d), s=part("server","srv",-250,0,{m:"acc",h:120}), v=seq(n,i=>part("clock","ck"+i,-60+i*108,0,{w:92,d:92,h:112,t:Math.min(1,d-i),st:"bad",delay:i*70})); return {B:[s,...v],L:[under(s,"서비스"),{id:"t",x:-60+(n-1)*54,y:0,z:112,dy:-30,text:`1년에 ${span(d*1440)} 멈춤`,tone:"bad"}],V:[[270,0,0],[270,0,120]]}; }},
      {n:"줄줄이",k:"직접 해보기",h:"길게 이을수록 약해져요",
       b:`<p>답 하나를 만들려면 여러 부품이 <b>모두</b> 일해야 해요. 하나하나는 99.9% 멀쩡해요.</p>`,
       c:S=>{ const p=Math.pow(.999,S.n); return ctl(range("거쳐 가는 부품","n",S.n,1,6,1,S.n+"개","1개","6개")+picks("고장","cut",["모두 멀쩡","하나 고장"],S.cut))+`<p>${S.cut?(S.n>1?"하나만 멈춰도 답이 끝까지 못 가요. <b>전체가 멈춘 셈</b>이에요.":"하나뿐인 부품이 멈춰서 전체가 멈췄어요."):S.n===1?"하나뿐이면 99.9% 그대로예요. 부품을 늘려 보세요.":`99.9%를 ${S.n}번 곱하면 <b>${nines(p)}</b>. 멈추는 시간이 ${S.n}배 가까이 늘었어요.`}</p>`; },
       r:`이렇게 잇는 것을 직렬이라고 해요. 없어도 되는 부품은 답하는 길에서 빼 두는 게 좋아요.`,
       scene:S=>{ const at=Math.floor((S.n-1)/2), B=CHAIN.slice(0,S.n).map(([a,t,o],i)=>part(a,"c"+i,(i-(S.n-1)/2)*130,0,{...o,...(S.cut&&i===at?{m:"off",st:"off"}:{}),delay:i*50})); return {B,L:B.map((b,i)=>S.cut&&i===at?above(b,"멈춤",{tone:"bad"}):(i%2?above:under)(b,CHAIN[i][1],{tone:"mute"})),W:B.slice(1).map((b,i)=>S.cut&&i>=at-1&&i<=at?{...link(B[i],b),tone:"cut"}:{...link(B[i],b),flow:S.cut&&i>at?null:go2(1.2,"sun",1)}),V:[[-330,0,0],[330,0,0]]}; }},
      {n:"나란히",k:"직접 해보기",h:"나란히 두면 세져요",
       b:`<p>한 대가 99%만 멀쩡해도, 여럿 중 <b>하나만</b> 살아 있으면 돼요. 이렇게 나란히 두는 걸 <b>이중화</b>라고 해요.</p>`,
       c:S=>ctl(range("나란히 둔 서버","n",S.n,1,4,1,S.n+"대","1대","4대")+picks("전원","com",["따로따로","하나를 함께"],S.com))+`<p>${S.com?(S.n===1?"서버가 한 대라 전원까지 이어진 만큼 더 약해졌어요.":"전원이 99.9%라서, 서버를 아무리 늘려도 <b>99.9%를 넘지 못해요.</b>"):S.n===1?"한 대뿐이면 99% 그대로예요.":`모두 한꺼번에 멈출 확률은 1%를 ${S.n}번 곱한 값이에요.`}</p>`,
       r:`따로 고장 난다고 보고 계산했어요. 함께 쓰는 전원, 네트워크, 똑같은 프로그램 오류가 있으면 한꺼번에 멈춰요.`,
       scene:S=>{ const lb=part("hub","c0",-230,0,{w:90,d:84}), B=seq(S.n,i=>part("server","n"+i,10,(i-(S.n-1)/2)*112,{h:70,m:"acc",delay:i*60})), pw=part("safe","pw",250,0,{icon:"bolt",m:"sun"}); return {B:[lb,...B,...(S.com?[pw]:[])],L:[under(lb,"안내원 (늘 멀쩡하다고 봐요)"),{id:"tt",x:10,y:-(S.n-1)*56,z:70,dy:-30,text:nines(both(S)),tone:"ok"},...(S.com?[under(pw,"함께 쓰는 전원",{tone:"bad"})]:[])],W:[...B.map(b=>({...link(lb,b,{at:-110}),flow:go2(1.4,"sun",1)})),...(S.com?B.map(b=>({...link(pw,b,{at:130}),tone:"sun"})):[])],V:[[10,-200,0],[10,200,0],[280,0,0]]}; }},
      {n:"대기 서버",k:"직접 해보기",h:"벤치에 앉은 후보 선수",legend:EX,
       b:`<p>자료를 가진 서버는 함부로 여러 대가 쓰지 못해요. 그래서 주전 하나와 <b>대기 서버</b>를 둬요. 얼마나 준비시켜 둘까요?</p>`,
       c:S=>ctl(picks("대기 서버","kind",KIND.map(k=>k[0]),S.kind)+GAP+act("kill",S.down?"주전 되살리기":"주전 끄기"))+`<p>${S.down?KIND[S.kind][2]:"주전을 꺼서 얼마나 걸리는지 보세요."} ${KIND[S.kind][3]}</p>`,
       r:`차례로 콜드, 웜, 핫 스탠바이라고 해요. 실제 시간은 자료 크기와 준비에 따라 많이 달라요.`,
       scene:S=>{ const lb=part("hub","c0",-270,0,{w:90,d:84}), a=part("server","main",0,-100,{m:"acc",h:110,st:S.down?"bad":"ok"}), on=S.kind||S.down, b=part("server","wait",0,100,{m:"sun",st:on?"ok":"off",h:S.kind===1&&!S.down?62:110,n:S.kind===1&&!S.down?2:5}), t=KIND[S.kind][1]/1800, k=part("clock","ck",220,100,{t:S.down?t:0}); return {B:[lb,a,b,k],L:[under(lb,"안내원"),above(a,S.down?"멈춤":"주전",{tone:S.down?"bad":"mute"}),above(b,S.down?"이어받음":KIND[S.kind][0],{tone:S.down?"ok":"mute"}),above(k,S.down?WAIT[S.kind]+" 뒤":"한 바퀴 30분",{tone:S.down?"sun":"mute"})],W:[{...link(lb,a,{at:-150}),tone:S.down?"cut":"road",flow:S.down?null:go2(1.4)},{...link(lb,b,{at:-150}),flow:S.down?go2(1.4):null},...(S.kind&&!S.down?[{...link(a,b),flow:go2(1.4,"green",1)}]:[])]}; }},
      {n:"갈아타기",k:"직접 해보기",h:"성급해도, 느긋해도 탈이에요",
       b:`<p>안부를 물어 연속으로 답이 없으면 대기 서버로 갈아타요. 이걸 <b>페일오버</b>라고 해요. 맡기고 길을 돌리는 데는 15초예요.</p>`,
       c:S=>{ const c=blips(S.gap,S.k); return ctl(range("안부 묻는 간격","gap",S.gap,1,30,1,S.gap+"초","1초","30초")+pickN("몇 번 답이 없으면?","k",[1,2,3],S.k,"번"))+`<p>${c>20?`잠깐 끊긴 것도 고장으로 봐서 1년에 <b>${c}번</b>이나 헛갈아타요.`:S.gap*S.k>45?"헛갈아탈 일은 거의 없지만, 진짜 고장을 <b>너무 늦게</b> 알아채요.":c?`가끔 헛갈아타지만 고장은 ${S.gap*S.k}초 안에 알아채요.`:`${S.gap*S.k}초 안에 알아채고, 헛갈아타지도 않았어요.`}</p>`; },
       legend:"1년에 200번, 평균 5초씩 잠깐 끊긴다고 보고 돌려 본 값이에요.",
       scene:S=>{ const K=2.9, d=S.gap*S.k, x0=-235, a=part("server","main",-300,0,{st:"bad",m:"acc",h:96}), w1=Math.max(6,d*K), w2=MOVE*K, b1=part("bar","det",x0+w1/2,0,{w:w1,d:64,h:30,m:"bad"}), b2=part("bar","mov",x0+w1+4+w2/2,0,{w:w2,d:64,h:30,m:"sun"}), b=part("server","wait",x0+w1+w2+90,0,{m:"sun",h:96}); return {B:[a,b1,b2,b],L:[under(a,"멈춤",{tone:"bad"}),{id:"d",x:x0+w1/2-8,y:8,z:30,dy:-42,text:`알아채기 ${d}초`,tone:"bad"},{id:"m",x:x0+w1+w2/2,y:32,z:0,dy:38,text:"맡기기 15초",tone:"sun"},above(b,"이어받음",{tone:"ok"})],V:[[250,0,0],[250,0,96]]}; }},
      {n:"복제와 백업",k:"직접 해보기",h:"복사본이 있는데 왜 또 백업을?",legend:EX,
       b:`<p><b>복제</b>는 바뀔 때마다 그대로 따라 적는 것, <b>백업</b>은 가끔 통째로 떼어 따로 두는 것이에요.</p>`,
       c:S=>ctl(picks("무슨 일이 생겼나요?","ev",["평소","디스크 고장","실수로 지움"],S.ev)+picks("가진 것","have",["복제","백업"],S.have))+`<p>${save(S)[0]}</p>`,
       r:`그래서 둘 다 둬요. 백업은 실제로 되살려 보는 연습을 해야 믿을 수 있어요.`,
       scene:S=>{ const m=part("db","main",-190,0,S.ev===1?{st:"bad",m:"off"}:S.ev===2?{m:"off",text:"빔",fs:24}:{}), rep=part("db","rep",90,-105,S.ev===2&&S.have===0?{m:"off",text:"빔",fs:24}:{m:S.have&&S.ev?"off":"acc"}), bk=part("safe","bk",90,105,{icon:"save",m:!S.have&&S.ev?"off":"sun",w:84,d:70,h:80}), use=S.ev&&!(S.ev===2&&!S.have); return {B:[m,rep,bk],L:[under(m,S.ev===1?"고장":S.ev===2?"지워짐":"원래 자료",{tone:S.ev?"bad":"mute"}),above(rep,S.ev&&S.have?"없다고 봐요":S.ev===2?"같이 지워짐":S.ev?"이어받음":"복제: 바로 따라 적기",{tone:S.ev&&!S.have?(S.ev===2?"bad":"ok"):"mute"}),above(bk,S.ev&&!S.have?"없다고 봐요":S.ev?"여기서 되살려요":"백업: 하루 한 번",{tone:S.ev&&S.have?"ok":"mute"})],W:[{...link(m,rep,{at:-60}),flow:S.ev===2&&!S.have?go2(1.2,"bad"):!S.ev?go2(1.2,"acc"):null},{...link(m,bk,{at:-60,back:use&&S.have}),flow:S.ev&&S.have?go2(1.4,"green"):!S.ev?go2(4,"sun",1):null}]}; }},
      {n:"두 가지 약속",k:"직접 해보기",h:"얼마나 잃고, 얼마나 빨리 살릴까",
       b:`<p>잃어도 되는 시간의 한도가 <b>RPO</b>, 되살릴 때까지의 한도가 <b>RTO</b>예요. 벨트는 하루예요.</p>`,
       c:S=>ctl(picks("백업 간격","iv",IV.map(v=>v+"시간"),S.iv)+range("사고가 난 때","t",S.t,1,18,1,S.t+"시 30분","1시","18시")+picks("자료 크기","size",["200GB","2TB"],S.size))+`<p>${hr(lost(S))}치를 잃었어요. 운이 나쁘면 ${IV[S.iv]}시간치까지 잃어요. 1초에 100MB씩 옮겨 담아 <b>${hr(back(S))}</b> 뒤에 열어요.</p>`,
       scene:S=>{ const X=h=>-300+h*25, t=S.t+.5, l=lost(S), bw=back(S)*25, B=[part("belt","day",0,-20,{w:600,d:66,h:30}),...seq(Math.floor(t/IV[S.iv])+1,i=>part("doc","b"+i,X(i*IV[S.iv]),-20,{z:30,w:16,d:20,h:34,m:i*IV[S.iv]===t-l?"green":"white"})),part("bar","lost",X(t-l/2)+5,-20,{z:30,w:Math.max(5,l*25-10),d:40,h:8,m:"bad"}),part("bar","boom",X(t),-20,{z:30,w:7,d:8,h:58,m:"navy"}),part("bar","rec",X(t)+bw/2,70,{w:Math.max(6,bw),d:44,h:26,m:"sun"})]; return {B,L:[{id:"bt",x:X(t)+45,y:-65,z:88,dy:-20,text:`사고 ${S.t}:30`,tone:"bad"},{id:"lt",x:X(t-l)-45,y:25,z:64,dy:-34,text:"마지막 백업",tone:"ok"},{id:"rt",x:X(t)+bw/2,y:92,z:0,dy:34,text:`되살리기 ${hr(back(S))}`,tone:"sun"}],V:[[-300,0,0],[310,0,0],[0,0,130],[310,90,0]]}; }},
      {n:"멀리 나누기",k:"직접 해보기",h:"한 바구니에 담지 않아요",
       b:`<p>복사본 둘을 어디에 둘까요? 멀수록 큰 재난도 견디지만, 저장할 때마다 <b>먼 길</b>을 다녀와야 해요.</p>`,
       c:S=>ctl(picks("두는 곳","place",PLACE,S.place)+picks("무슨 일이?","bad",BAD,S.bad))+`<p>${alive(S)?"남은 복사본이 <b>이어 가요.</b>":"둘이 한꺼번에 멈췄어요. <b>더 멀리</b> 나눠야 해요."} ${["오가는 시간은 거의 없어요.","30km면 0.3ms라 늘 맞춰 둘 만해요.","서울과 부산이면 적어도 3.3ms. 그래서 조금 늦게 맞추기도 해요."][S.place]}</p>`,
       r:`가까운 건물 묶음은 가용 영역, 먼 도시는 리전이라고 불러요.`,legend:"거리로만 계산한 가장 짧은 시간이에요. 실제로는 더 걸려요.",
       scene:S=>{ const p=S.place, xs=p===0?[-20,-20]:p===1?[-115,115]:[-220,220], off=[S.bad===1||S.bad===2,S.bad===2&&p<2||S.bad===1&&p===0], pads=(p?[0,1]:[0]).map(i=>part("pad","pd"+i,xs[i],0,{w:p?170:330,d:190,m:off[i]?"off":undefined})), tw=(p?[0,1]:[0]).map(i=>part("tower","tw"+i,xs[i]+(p?0:-90),p?-40:0,{z:10,w:78,d:70,h:120,st:off[i]?"off":"ok",m:off[i]?"off":"white"})), sv=[0,1].map(i=>part("server","s"+i,p?xs[i]:30+i*100,p?52:0,{z:10,w:62,d:54,h:62,n:3,m:"acc",st:off[i]?"off":S.bad===0&&i===0?"bad":"ok"})); return {B:[...pads,...tw,...sv],L:[...pads.map((b,i)=>under(b,p===0?"건물 하나":p===1?["1번 건물","2번 건물"][i]:["서울","부산"][i],{tone:off[i]?"bad":"mute"})),...sv.map((b,i)=>above(b,b.st==="ok"?"살아 있음":"멈춤",{tone:b.st==="ok"?"ok":"bad"}))],W:p?[{...link(pads[0],pads[1]),flow:off[0]?null:go2(p===1?.6:2,"green",1)}]:[]}; }}
    ]};
})();

const LIMIT=(()=>{
  const CAP=10, SVC=100, PAT=3000, MAX=10, LIM=100, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  // 60초 동안 초당 15개가 오는데 10개만 처리할 수 있을 때
  const flood=memo(limit=>{ const r=rng(3); let t=0, free=0, good=0, late=0, no=0, worst=0; const q=[];
    while((t+=expo(r,1000/15))<60000){ while(q.length&&q[0]<=t) q.shift(); if(q.length>=limit){ no++; continue; } const st=Math.max(t,free), w=st-t; free=st+SVC; q.push(st); worst=Math.max(worst,w); w+SVC<=PAT?good++:late++; }
    return {good,late,no,worst}; });
  const spend=(S,k)=>{ const ok=Math.min(k,S.tok); S.tok-=ok; S.ok+=ok; S.no+=k-ok; S.last=[ok,k-ok]; };
  // 0.5초 칸 12개. 한꺼번에 n개가 왔을 때 서버로 나가는 모양 (초당 4개, 통 크기 10)
  const shape=(n,leak)=>{ let q=Math.min(n,MAX); return seq(12,i=>{ if(i<1) return 0; const k=leak?Math.min(q,2):q; q-=k; return k; }); };
  const crowded=S=>S.b2-S.a<60?200:100, est=S=>S.prev*(1-S.t/60)+30;
  const COME=[[80,80,80],[200,20,20]], HOW=["각자 100","각자 33","함께 세기"], pass=S=>{ const a=COME[S.lean]; return S.how===2?a.map(v=>v*LIM/240):a.map(v=>Math.min(v,S.how?33:LIM)); }, total=S=>Math.round(pass(S).reduce((a,b)=>a+b));
  const WHO=[
    ["학교",[0,"밖에서는 200명이 <b>주소 하나</b>로 보여요. 몇 명만 바빠도 나머지가 함께 막혀요."],[1,"사람마다 통을 따로 주니 서로 방해하지 않아요."]],
    ["계정 여러 개",[1,"계정이 몇 개든 <b>같은 곳</b>에서 오니 한 통으로 세요. 주소까지 바꾸면 못 막아요."],[0,"새 계정을 만들 때마다 <b>새 통</b>을 받아 가요. 제한이 있으나 마나예요."]],
    ["비번 찍기",[1,"로그인하기 전에도 주소는 알 수 있어요. 한곳에서 계속 찍어 보는 걸 막아요."],[0,"아직 로그인 전이라 <b>누구인지 몰라요.</b> 셀 이름표가 없어요."]]];
  const OPEN=30, REPLY=[["말없이 끊기",()=>seq(30,i=>i+1)],["429만 보내기",()=>[1,3,7,15,31]],["언제 올지도 알려 주기",()=>[30]]], tries=S=>REPLY[S.rep][1](), waste=S=>tries(S).filter(t=>t<OPEN).length;
  return {id:"ratelimit",title:"요청 조절하기",sub:"다 받으려다 모두 느려지느니, 받을 수 있는 만큼만 받아요.",legend:SIM,key:"rate limit 토큰 버킷 리키 버킷 고정 창 슬라이딩 윈도 429 Retry-After 부하 차단",
    init:()=>({step:0,lim:300,tok:MAX,ok:0,no:0,last:null,n:20,leak:0,a:55,b2:65,prev:80,t:15,how:0,lean:0,who:0,by:0,rep:0}),
    enter:S=>{ S.tok=MAX; S.ok=S.no=0; S.last=null; },
    acts:{one:S=>spend(S,1), five:S=>spend(S,5), wait:S=>{ S.last=null; S.tok=Math.min(MAX,S.tok+1); if(S.tok>=MAX) return false; }},
    goals:[["바로 거절하는 게 나은 까닭",0],["토큰 통이 도는 법",1],["새는 통과의 차이",2],["창의 경계에서 새는 구멍",4],["여러 서버가 함께 세기",5],["친절하게 거절하기",7]],
    hud:S=>{ const s=S.step; if(s===0){ const f=flood(S.lim); return [["제때 받은 답",f.good+"개",1],["가장 긴 대기",ms(f.worst),1]]; } if(s===1) return [["남은 토큰",S.tok+"개",1],["통과",S.ok+"개",0],["거절",S.no+"개",0]]; if(s===2) return [["통과",Math.min(S.n,MAX)+"개",0],["서버가 0.5초에 받은 최대",Math.max(...shape(S.n,S.leak))+"개",1]];
      if(s===3) return [["정한 약속","1분에 100개",0],["가장 붐빈 60초",crowded(S)+"개",1]]; if(s===4) return [["지난 60초 어림",Math.round(est(S))+"개",1],["더 받을 수 있는 수",Math.max(0,Math.floor(LIM-est(S)+1e-9))+"개",0]]; if(s===5) return [["온 요청","240개",0],["통과",total(S)+"개",1],["정한 약속",LIM+"개",0]]; if(s===6) return [["이 기준은",WHO[S.who][S.by+1][0]?"잘 맞아요":"안 맞아요",1]]; return [["헛걸음",waste(S)+"번",1],["통과한 때",tries(S).at(-1)+"초 뒤",0]]; },
    steps:[
      {n:"바로 거절",k:"직접 해보기",h:"때로는 바로 거절하는 게 나아요",
       b:`<p>초당 10개만 되는 서버에 60초 동안 초당 15개가 와요. 사람들은 <b>3초</b> 넘게 답이 없으면 떠나요. 줄을 몇 개까지 받을까요?</p>`,
       c:S=>{ const f=flood(S.lim); return ctl(range("줄 길이 제한","lim",S.lim,5,300,5,S.lim+"개","짧게","길게"))+`<p>${f.late>f.good?"열심히 답했는데 <b>절반 넘게 이미 떠난 뒤</b>예요. 서버가 헛일을 하고 있어요.":f.late?"긴 줄 때문에 늦은 답이 생겼어요. 제한을 더 줄여 보세요.":"넘치는 요청은 바로 거절하고, 받은 요청은 <b>모두 제때</b> 답했어요."}</p>`; },
       r:`넘치는 짐을 일부러 내려놓는 이런 방법을 부하 차단(load shedding)이라고 해요.`,
       scene:S=>{ const f=flood(S.lim), B=[["good","제때 답함",f.good,"green"],["late","늦게 답함",f.late,"bad"],["no","바로 거절",f.no,"off"]].map(([id,t,v,m],i)=>({...part("bar",id,20+i*140,0,{w:92,d:86,h:6+v*.28,m,grow:1}),t,v})), s=part("server","srv",-230,0,{m:"acc",st:f.late>f.good?"bad":f.late?"busy":"ok"}); return {B:[s,...B.map(({t,v,...b})=>b)],L:[under(s,"초당 10개 처리"),...B.flatMap(b=>[above(b,`${b.v}개`,{tone:b.m==="bad"&&b.v?"bad":b.m==="green"?"ok":"mute"}),under(b,b.t)])],V:[[20,0,180],[345,0,0]]}; }},
      {n:"토큰 통",k:"직접 해보기",h:"동전이 있어야 들어가요",
       b:`<p>놀이기구처럼 동전을 내야 들어가요. 통에는 <b>1초에 2개</b>씩 동전이 차고, 10개가 넘으면 넘쳐요. 이게 <b>토큰 통</b>이에요.</p>`,
       c:S=>ctl(act("one","1개 보내기")+act("five","한꺼번에 5개",1)+playBtn("wait","시간 보내기",500,1))+`<p>${S.last?(S.last[1]?`동전이 모자라 <b>${S.last[1]}개</b>를 돌려보냈어요.${S.last[0]?` ${S.last[0]}개는 들어갔어요.`:" 조금 기다렸다 다시 와야 해요."}`:"동전을 내고 바로 들어갔어요."):S.tok===MAX?"통이 가득해요. 한꺼번에 몰아 보내 보세요.":"동전이 천천히 차고 있어요."}</p>`,
       scene:S=>{ const u=part("crowd","user",-290,0,{w:130,d:110,n:6}), k=part("bucket","bk",-60,0,{n:S.tok,max:MAX,w:104,d:104,h:130}), s=part("server","srv",210,0,{m:"acc"}), l=S.last||[0,0], P1=seq(Math.min(5,l[0]),i=>part("pack","y"+i,60+(i%3)*38,-20+Math.floor(i/3)*40,{w:28,d:26,h:20,m:"green"})), N=seq(Math.min(5,l[1]),i=>part("pack","x"+i,-120+(i%3)*38,120+Math.floor(i/3)*38,{w:28,d:26,h:20,m:"bad"})); return {B:[u,k,s,...P1,...N],L:[under(u,"사용자"),above(k,`동전 ${S.tok}개`,{tone:S.tok?"sun":"bad"}),above(s,"서버",{tone:"mute"}),...(l[1]?[{id:"rj",x:-82,y:150,z:0,dy:44,text:`돌려보냄 ${l[1]}개`,tone:"bad"}]:[])],W:[link(u,k),{...link(k,s),flow:l[0]?go2(1.2):null}],V:[[-82,200,0]]}; }},
      {n:"새는 통",k:"직접 해보기",h:"몰려온 요청을 고르게 흘려요",
       b:`<p><b>새는 통</b>은 요청을 담아 두고 일정하게 흘려보내요. 둘 다 통 크기 10, 초당 4개예요. 뒷줄이 온 요청, 앞줄이 서버로 간 요청이에요.</p>`,
       c:S=>ctl(range("한꺼번에 온 요청","n",S.n,2,30,1,S.n+"개","2개","30개")+picks("방식","leak",["토큰 통","새는 통"],S.leak))+`<p>${S.n>MAX?`둘 다 ${S.n-MAX}개를 거절해요. `:""}${S.leak?"서버는 0.5초에 2개씩만 받아 <b>편안해요.</b> 대신 뒤에 온 요청은 기다려요.":`모아 둔 동전으로 <b>${Math.min(S.n,MAX)}개가 한꺼번에</b> 들어가요. 빠르지만 서버가 잠깐 바빠요.`}</p>`,
       r:`가끔 몰아 쓰는 사람에게는 토큰 통이, 뒤쪽이 약할 때는 새는 통이 어울려요.`,
       scene:S=>{ const o={sp:48,w:36,d:44}, A=chart(seq(12,i=>i===1?S.n:0),{...o,unit:5,id:"in",y:-75,min:3,tone:i=>i===1?"sun":"off"}), v=shape(S.n,S.leak), O=chart(v,{...o,unit:5,id:"out",y:65,min:3,tone:i=>v[i]?"acc":"off"}); return {B:[...A,...O],L:[above(A[1],`온 요청 ${S.n}개`,{tone:"sun"}),{id:"ol",x:O[1].x+18,y:87,z:0,dy:34,text:S.leak?"0.5초에 2개씩":`한꺼번에 ${Math.min(S.n,MAX)}개`,tone:""},{id:"tl",x:290,y:87,z:0,dy:34,text:"6초",tone:"mute"}],V:[[-216,-75,155]]}; }},
      {n:"고정 창",k:"직접 해보기",h:"경계에 몰리면 두 배가 새요",
       b:`<p>가장 쉬운 방법은 <b>1분마다 0부터</b> 세는 거예요. 1분에 100개까지 받아요. 100개씩 두 번 몰아서 보내 보세요.</p>`,
       c:S=>ctl(range("첫 번째 몰림","a",S.a,0,59,1,`0분 ${S.a}초`,"0분 0초","0분 59초")+range("두 번째 몰림","b2",S.b2,60,119,1,`1분 ${S.b2-60}초`,"1분 0초","1분 59초"))+`<p>${crowded(S)===200?`둘 다 규칙을 지켰는데 <b>${S.b2-S.a}초</b> 사이에 200개가 통과했어요. 약속의 두 배예요.`:"60초 넘게 떨어져서 괜찮아요. 두 몰림을 경계 가까이 옮겨 보세요."}</p>`,
       scene:S=>{ const X=t=>-300+t*5, p1=part("pad","w1",-150,0,{w:294,d:130}), p2=part("pad","w2",150,0,{w:294,d:130}), a=part("bar","r1",X(S.a),-26,{z:10,w:14,d:44,h:100,m:"sun"}), b=part("bar","r2",X(S.b2),26,{z:10,w:14,d:44,h:100,m:"acc"}), bad=crowded(S)===200, g=part("bar","win",X(S.a)+150,100,{w:300,d:22,h:6,m:bad?"bad":"green"}), k=S.b2-S.a<30?48:0; return {B:[p1,p2,a,b,g],L:[{...above(a,"100개",{tone:"sun"}),x:X(S.a)-k,y:-26+k},{...above(b,"100개"),x:X(S.b2)+k,y:26-k},{id:"g",x:X(S.a)+150,y:112,z:0,dy:28,text:`이 60초에 ${crowded(S)}개`,tone:bad?"bad":"ok"},{id:"w1l",x:-300,y:65,z:0,dy:26,text:"0분",tone:"mute"},{id:"w2l",x:285,y:-65,z:10,dy:-24,text:"1분",tone:"mute"}],V:[[-300,100,0],[300,130,0],[0,0,170]]}; }},
      {n:"미끄러지는 창",k:"직접 해보기",h:"지난 60초를 어림해서 세요",
       b:`<p>창을 시간 따라 <b>미끄러뜨려요.</b> 앞 창에서 겹친 만큼만, 지금 창의 30개에 보태요.</p>`,
       c:S=>ctl(range("앞 1분에 온 요청","prev",S.prev,0,100,5,S.prev+"개","0개","100개")+range("새 1분이 시작된 뒤","t",S.t,5,55,5,S.t+"초","5초","55초"))+`<p>${S.prev} × ${Math.round((1-S.t/60)*100)}% + 30 = <b>약 ${Math.round(est(S))}개</b>. ${est(S)>=LIM?"100개를 채워서 더 받지 않아요.":`아직 ${Math.floor(LIM-est(S)+1e-9)}개 더 받을 수 있어요.`}</p>`,
       r:`온 시각을 다 적으면 정확하지만 메모리가 많이 들어요. 이 방법은 숫자 둘이면 돼요.`,
       scene:S=>{ const X=t=>-300+t*5, over=est(S)>=LIM, p1=part("pad","w1",-150,0,{w:294,d:130}), p2=part("pad","w2",150,0,{w:294,d:130}), x0=X(S.t), g=part("bar","win",x0+150,100,{w:300,d:22,h:6,m:over?"bad":"green"}), wv=300-S.t*5, cut=part("bar","ov",-wv/2,0,{z:10,w:wv-8,d:112,h:3,m:"sun"}), a=part("bar","r1",-150,0,{z:13,w:60,d:52,h:Math.max(2,S.prev),m:"steel"}), b=part("bar","r2",X(60+S.t/2),0,{z:10,w:Math.max(20,S.t*2.4),d:52,h:30,m:"acc"}); return {B:[p1,p2,cut,a,b,g],L:[above(a,`앞 창 ${S.prev}개`,{tone:"sun"}),above(b,"지금 창 30개"),{id:"g",x:x0+150,y:112,z:0,dy:28,text:`지난 60초: 약 ${Math.round(est(S))}개`,tone:over?"bad":"ok"},{id:"cv",x:-300,y:65,z:0,dy:26,text:`${Math.round((1-S.t/60)*100)}% 겹침`,tone:"mute"}],V:[[-300,100,0],[300,130,0],[0,0,140]]}; }},
      {n:"함께 세기",k:"직접 해보기",h:"서버가 셋이면 누가 셀까요?",
       b:`<p>1분에 <b>100개</b>까지로 정했는데, 요청 240개가 서버 셋으로 흩어져 들어와요.</p>`,
       c:S=>ctl(picks("세는 방법","how",HOW,S.how)+picks("요청이 가는 모습","lean",["골고루","한쪽에 몰림"],S.lean))+`<p>${S.how===2?"같은 장부로 세니 <b>딱 100개</b>예요. 대신 요청마다 장부에 다녀와야 해요.":S.how?(S.lean?`한 서버만 붐벼서 <b>${total(S)}개</b>만 받았어요. 약속보다 야박해요.`:"거의 맞아요. 하지만 한쪽으로 몰리면 달라져요."):`서로의 개수를 몰라서 <b>${total(S)}개</b>나 통과했어요.`}</p>`,
       r:`읽고 쓰는 사이에 남이 끼면 잘못 세요. 레디스 INCR처럼 한 번에 더해요.`,
       scene:S=>{ const u=part("person","me",-310,0,{w:46,d:46,h:70}), h=part("hub","hb",-170,0,{w:84,d:78,h:30}), v=[0,1,2].map(i=>part("server","s"+i,40,(i-1)*140,{h:78,m:"acc"})), r=part("chip","store",250,0,{icon:"hash"}), p=pass(S); return {B:[u,h,...v,...(S.how===2?[r]:[])],L:[under(u,"한 사람"),...v.map((b,i)=>above(b,`${Math.round(p[i])} / ${COME[S.lean][i]}개 통과`,{tone:["bad","mute","ok"][S.how]})),...(S.how===2?[under(r,"함께 쓰는 장부",{tone:"sun"})]:[])],W:[link(u,h),...v.map((b,i)=>({...link(h,b,{at:-90}),flow:go2(S.lean&&i?3.6:1.2,"sun",S.lean&&i?1:2)})),...(S.how===2?v.map(b=>({...link(b,r,{at:150}),flow:go2(1.2,"acc",1)})):[])],V:[[290,0,0]]}; }},
      {n:"누구 기준",k:"직접 해보기",h:"무엇을 보고 한 사람이라 할까요?",
       b:`<p>통을 나눠 주려면 <b>누구인지</b> 정해야 해요. 주소로 셀까요, 계정으로 셀까요?</p>`,
       c:S=>ctl(picks("누가 왔나요?","who",WHO.map(w=>w[0]),S.who)+picks("세는 기준","by",["인터넷 주소","계정"],S.by))+`<p>${WHO[S.who][S.by+1][1]}</p>`,
       r:`그래서 여러 기준을 겹쳐 써요. 로그인 창은 노리는 계정 이름으로도 세요.`,
       scene:S=>{ const w=S.who, by=S.by, ok=WHO[w][by+1][0], src=w===0?part("crowd","src",-260,0,{w:150,d:130,n:9}):w===1?part("person","src",-260,0,{w:56,d:56,h:84,m:"bad"}):part("laptop","src",-260,0,{ui:"lock"}), n=by&&w<2?3:1, none=by&&w===2, B=seq(n,i=>part("bucket","t"+i,0,(i-(n-1)/2)*130,{w:76,d:76,h:90,max:6,n:none?0:w===0?(by?[5,4,6][i]:0):w===1?(by?5:0):0,delay:i*60})), s=part("server","srv",240,0,{m:"acc",icon:none?"x":w===2?"lock":0,st:w===1&&by?"busy":"ok"}); return {B:[src,...B,s],L:[under(src,["학생 200명","한 사람","비밀번호를 찍는 사람"][w],{tone:w?"bad":"mute"}),above(B[0],none?"이름표가 없어요":by?"계정마다 통 하나":"주소마다 통 하나",{tone:"sun"}),above(s,ok?(w?"막았어요":"모두 들어가요"):w===0?"억울하게 막힘":"막지 못해요",{tone:ok?"ok":"bad"})],W:[...B.map(b=>({...link(src,b,{at:-110}),flow:go2(1.4)})),...B.map(b=>({...link(b,s,{at:120}),tone:none||ok===(w>0?0:1)?"road":"cut",flow:none||ok===(w>0?0:1)?go2(1.4,w?"bad":"green",1):null}))],V:[[0,-180,0],[0,190,0]]}; }},
      {n:"거절 인사",k:"직접 해보기",h:"거절에도 예의가 있어요",
       b:`<p>제한이 30초 뒤에 풀려요. 거절할 때 무엇을 알려 주느냐에 따라 앱의 행동이 달라져요. 벨트 위 상자가 다시 온 때예요.</p>`,
       c:S=>ctl(picks("어떻게 거절할까요?","rep",REPLY.map(r=>r[0]),S.rep))+`<p>${["까닭을 모르는 앱이 1초마다 다시 두드린다고 해 봐요. 헛걸음이 <b>29번</b>이에요.","<b>429</b>는 ‘요청이 너무 많아요’라는 뜻이에요. 앱이 간격을 두 배씩 벌려 헛걸음이 4번으로 줄었어요.","<b>Retry-After: 30</b>을 붙이면 30초 뒤에 오라는 뜻이에요. 앱이 기다렸다가 한 번에 통과했어요."][S.rep]}</p>`,
       r:`한 사람이 많이 보냈으면 429, 서버 전체가 벅차면 503을 써요. 둘 다 Retry-After를 붙일 수 있어요.`,
       scene:S=>{ const X=t=>-265+t*17, b=part("belt","tm",10,40,{w:580,d:60}), p=part("phone","ph",-200,-110,{icon:S.rep?"clock":"loop",w:54,h:100}), s=part("server","srv",150,-110,{m:"acc",icon:"shield",h:96}), T=tries(S), B=T.map((t,i)=>part("pack","q"+i,X(t),40,{z:34,w:13,d:30,h:24,m:t>=OPEN?"green":"bad",delay:i*20})); return {B:[b,p,s,...B],L:[under(p,"앱"),above(p,["“왜 안 되지?”","“간격을 벌리자”","“30초 뒤에 가자”"][S.rep],{tone:S.rep?"ok":"bad"}),above(s,["(말없음)","429","429 · 30초 뒤에"][S.rep],{tone:S.rep===2?"ok":S.rep?"sun":"mute"}),{id:"z",x:X(0),y:70,z:0,dy:30,text:"0초",tone:"mute"},{id:"o",x:X(30),y:70,z:0,dy:30,text:"30초",tone:"ok"}],W:[{...link(p,s,{back:1}),arrow:1}]}; }}
    ]};
})();

const RETRY=(()=>{
  const norm=r=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r()), show2=p=>p>=.99995?"99.99% 넘음":Number((p*100).toFixed(p>.99?2:1))+"%";
  // 응답 시간 20,000개: 95%는 120ms 안팎, 5%는 느린 길
  const took=memo(()=>{ const r=rng(4); return seq(20000,()=>r()<.95?120*Math.exp(.35*norm(r)):450*Math.exp(.45*norm(r))); }), late=memo(t=>took().filter(v=>v>t).length/20000), WORK=100, held=t=>t/10;
  const WHOM=["앱","웹","주문","재고"], hits=S=>Math.pow(S.tr,S.lay);
  // 1,000명이 한꺼번에 실패했고, 서버는 0.5초에 50개까지 받을 때
  const storm=memo(way=>{ const r=rng(8), bins=[]; let c=seq(1000,()=>[0,0]), all=0, end=0;
    for(let b=0;b<2000&&c.length;b++){ const now=c.filter(x=>Math.floor(x[0]*2+1e-9)===b), rest=c.filter(x=>Math.floor(x[0]*2+1e-9)>b); for(let i=now.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [now[i],now[j]]=[now[j],now[i]]; }
      bins[b]=now.length; all+=now.length; if(now.length) end=b/2; now.slice(50).forEach(x=>{ const k=Math.min(16,2**x[1]); x[0]=way===0?x[0]+1:way===1?x[0]+k:b/2+.5+r()*k; x[1]++; rest.push(x); }); c=rest; }
    return {bins:seq(32,i=>bins[i]||0),all,end}; });
  const WAY=["1초마다","두 배씩 벌리기","벌리고 흩뜨리기"], sec=v=>v>=60?`${Math.floor(v/60)}분 ${Math.round(v%60)}초`:Math.round(v)+"초";
  const extra=S=>{ const f=S.f10/10; return S.cap?Math.min(10,100*(f+f*f)):100*(f+f*f); };
  const paid=S=>S.what?(S.key?1:S.sent):0, left=S=>50000-10000*paid(S);
  const FALL=[["추천","star","인기 상품","모두에게 같은 <b>인기 상품</b>을 보여 줘요. 미리 만들어 둔 목록이라 추천 서버가 없어도 돼요."],["후기","chat","잠시 뒤에","‘후기는 잠시 뒤에 보여 드릴게요’ 한 줄이면 돼요. <b>물건은 살 수 있어요.</b>"],["결제","safe","담아 두기","돈은 대신할 답이 없어요. 성공한 척하지 말고 <b>장바구니에 담아 두고</b> 알려 줘요."]];
  return {id:"retry",title:"시간 제한과 재시도",sub:"언제까지 기다리고, 몇 번이나 다시 해 볼까요?",legend:SIM,key:"timeout retry 지수 백오프 지터 멱등 멱등키 서킷 브레이커 circuit breaker 재시도 예산 폴백",
    init:()=>({step:0,t:500,f:20,tr:3,lay:3,way:0,f10:5,cap:0,what:1,key:0,sent:1,br:0,fail:0,wait:0,down:1,real:0,fast:0,msg:0,bad:0,how:0}),
    enter:S=>{ S.sent=1; Object.assign(S,{br:0,fail:0,wait:0,down:1,real:0,fast:0,msg:0}); if(S.step===1||S.step===2) S.tr=3; },
    changed:(S,k)=>{ if(k==="what"||k==="key") S.sent=1; if(k==="down") S.msg=S.down?5:6; },
    acts:{resend:S=>{ S.sent=S.sent>=4?1:S.sent+1; },
      call:S=>{ if(S.br===1){ S.fast++; S.msg=1; return; } S.real++; if(!S.down){ S.msg=S.br===2?4:2; S.br=0; S.fail=0; return; } S.fail++; if(S.br===2||S.fail>=3){ S.br=1; S.wait=10; S.msg=7; } else S.msg=3; },
      pass:S=>{ if(S.br!==1){ S.msg=8; return; } S.wait=Math.max(0,S.wait-5); if(!S.wait){ S.br=2; S.msg=9; } else S.msg=10; }},
    goals:[["시간 제한을 정하는 법",0],["다시 하면 성공할 확률",1],["겹친 재시도가 불어나는 까닭",2],["벌리고 흩뜨리기",3],["다시 하면 안 되는 일",5],["차단기와 덜 보여 주기",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["억울하게 끊긴 요청",pct(late(S.t)),1],["상대가 멈추면 붙잡히는 일꾼",Math.min(WORK,held(S.t))+" / 100명",1]]; if(s===1){ const f=S.f/100; return [["끝내 성공",show2(1-f**S.tr),1],["평균 보낸 횟수",((1-f**S.tr)/(1-f)).toFixed(2)+"번",0]]; } if(s===2) return [["사람이 누른 횟수","1번",0],["창고가 받는 요청",num(hits(S))+"번",1]];
      if(s===3){ const o=storm(S.way); return [["모두 보낸 요청",num(o.all)+"번",1],["모두 성공하기까지",sec(o.end),1]]; } if(s===4) return [["원래 요청","초당 100개",0],["서버가 받는 요청","초당 "+num(100+extra(S))+"개",1]]; if(s===5) return [["보낸 횟수",S.sent+"번",0],["내 통장",num(left(S))+"원",1]]; if(s===6) return [["차단기",["닫힘","열림","살짝 열림"][S.br],1],["결제 서버로 간 요청",S.real+"번",0],["바로 거절",S.fast+"번",0]]; return [["볼 수 있는 칸",S.how?"3칸 + 대신할 것":"없음",1]]; },
    steps:[
      {n:"시간 제한",k:"직접 해보기",h:"언제까지 기다릴까요?",
       b:`<p>답이 영영 안 올 수도 있어요. 그래서 기다릴 시간을 정해요. 이걸 <b>타임아웃</b>이라고 해요. 막대는 요청 20,000개의 응답 시간이에요.</p>`,
       c:S=>{ const p=late(S.t); return ctl(range("시간 제한","t",S.t,100,1500,100,ms(S.t),"0.1초","1.5초"))+`<p>${p>.02?`너무 짧아요. 기다리면 왔을 답 <b>${pct(p)}</b>를 끊어요.`:held(S.t)>=WORK?"너무 길어요. 상대가 멈추면 <b>일꾼 100명이 모두</b> 기다리느라 다른 일도 못 해요.":`대부분 답을 받고, 상대가 멈춰도 일꾼 ${WORK-held(S.t)}명이 남아요.`}</p>`; },
       r:`평소 p99(여기서는 ${ms(pick99(took()))})보다 조금 위에서 시작해 맞춰 가요. 요청은 초당 100개로 계산했어요.`,legend:"실제로 계산한 값이에요. 작은 막대가 보이도록 높이는 눌러 그렸어요.",
       scene:S=>{ const n=Array(16).fill(0); took().forEach(v=>n[Math.min(15,Math.floor(v/100))]++); const v=n.map(k=>Math.sqrt(k)), k=S.t/100, B=chart(v,{sp:37,w:30,d:62,unit:1.45,id:"h",tone:i=>i>=k?"bad":"acc"}), x=B[k].x-3.5; return {B,L:[{id:"cut",x,y:-31,z:0,dy:-190,text:`${ms(S.t)}에서 끊기`,tone:"sun"},{id:"z",x:B[0].x+15,y:31,z:0,dy:34,text:"0초",tone:"mute"},{id:"e",x:B[15].x+15,y:31,z:0,dy:34,text:"1.5초 넘게",tone:"mute"}],W:[{p:[[x,-31,0],[x,-31,176]],tone:"sun"}],V:[[-300,0,180],[300,0,0]]}; }},
      {n:"다시 해 보기",k:"직접 해보기",h:"한 번 더 하면 대개 돼요",
       b:`<p>잠깐 삐끗한 실패라면 <b>다시 하면</b> 돼요. 이걸 <b>재시도</b>라고 해요. 막대는 그때까지 성공할 확률이에요.</p>`,
       c:S=>{ const f=S.f/100; return ctl(range("한 번 할 때 실패할 확률","f",S.f,5,50,5,S.f+"%","5%","50%")+pickN("많으면 몇 번까지 할까요?","tr",[1,2,3,4,5],S.tr,"번"))+`<p>${S.tr===1?`한 번만 하면 ${100-S.f}%예요.`:`모두 실패할 확률은 ${S.f}%를 ${S.tr}번 곱한 값. 그래서 <b>${show2(1-f**S.tr)}</b> 성공해요.`}</p>`; },
       r:`실패가 서로 상관없이 일어날 때의 계산이에요. 상대가 아예 멈췄다면 백 번 해도 소용없어요.`,
       scene:S=>{ const f=S.f/100, p=part("phone","ph",-300,0,{icon:"loop"}), B=seq(5,i=>part("bar","tr"+i,-160+i*105,0,{w:74,d:74,h:i<S.tr?8+(1-f**(i+1))*150:5,m:i<S.tr?(i===S.tr-1?"green":"acc"):"off",grow:1,delay:i*70})); return {B:[p,...B],L:[under(p,"앱"),...B.map((b,i)=>i<S.tr?above(b,show2(1-f**(i+1)),{tone:i===S.tr-1?"ok":""}):null).filter(Boolean),...B.map((b,i)=>under(b,`${i+1}번째`))],V:[[260,0,158],[-160,0,158]]}; }},
      {n:"층마다 세 번",k:"직접 해보기",h:"저마다 다시 하면 불어나요",
       b:`<p>맨 끝 창고가 느려져 답을 못 해요. 거쳐 가는 층이 <b>저마다</b> 다시 시도하면 창고에는 몇 번이나 갈까요?</p>`,
       c:S=>ctl(range("거쳐 가는 층","lay",S.lay,1,4,1,S.lay+"층","1층","4층")+pickN("층마다 몇 번씩","tr",[1,2,3,4],S.tr,"번"))+`<p>${S.tr===1?"다시 하지 않으면 한 번뿐이에요.":S.lay===1?`한 층에서만 다시 하니 ${S.tr}번에서 멈춰요.`:`${Array(S.lay).fill(S.tr).join(" × ")} = <b>${num(hits(S))}번</b>. 아픈 창고를 더 때리는 셈이에요.`}</p>`,
       r:`그래서 한 층에서만 다시 하고, 나머지 층은 실패를 그대로 위에 알려요.`,
       scene:S=>{ const n=S.lay+1, sp=145, x=i=>(i-(n-1)/2)*sp, a=seq(S.lay,i=>part(i?"server":"phone","l"+i,x(i),0,i?{h:86,m:"acc",delay:i*50}:{icon:"loop"})), k=hits(S), d=part("db","db",x(n-1),0,{st:k>9?"bad":k>1?"busy":"ok"}), all=[...a,d]; return {B:all,L:[...a.map((b,i)=>under(b,i?WHOM[i]+" 서버":WHOM[i])),under(d,"창고"),...all.slice(1).map((b,i)=>above(b,`${num(S.tr**(i+1))}번`,{tone:S.tr**(i+1)>9?"bad":"sun"}))],W:all.slice(1).map((b,i)=>({...link(all[i],b),flow:go2(1.5,S.tr**(i+1)>9?"bad":"sun",Math.min(6,S.tr**(i+1)))})),V:[[-330,0,0],[330,0,0]]}; }},
      {n:"벌리고 흩뜨리기",k:"직접 해보기",h:"모두 같은 때 다시 오면 안 돼요",
       b:`<p>1,000명이 한꺼번에 실패했어요. 서버는 0.5초에 50개까지 받아요. 막대는 <b>0.5초마다 온 요청</b>, 빨간 막대는 한도를 넘은 때예요.</p>`,
       c:S=>ctl(picks("언제 다시 할까요?","way",WAY,S.way))+`<p>${["1초마다 파도가 몰려와 대부분 또 실패해요. 요청을 <b>열 배</b> 넘게 보냈어요.","간격만 벌리면 여전히 <b>같은 때</b> 몰려와요. 파도 사이에 서버가 놀아 4분이나 걸려요.","파도가 부서졌어요. 1초마다 할 때와 비슷하게 끝나는데 요청은 <b>절반도 안 돼요.</b>"][S.way]}</p>`,
       r:`두 배씩 벌리는 것을 지수 백오프, 흩뜨리는 것을 지터라고 해요. 간격은 16초까지만 늘렸어요.`,
       scene:S=>{ const o=storm(S.way), B=chart(o.bins,{sp:19,w:15,d:54,unit:.17,min:2,lag:8,id:"st",tone:i=>o.bins[i]>50?"bad":o.bins[i]?"green":"off"}), x0=B[0].x-6, x1=B[31].x+21; return {B,L:[above(B[0],"1,000명",{tone:"bad"}),{id:"z",x:x0+14,y:27,z:0,dy:34,text:"0초",tone:"mute"},{id:"e",x:x1-14,y:27,z:0,dy:34,text:"16초",tone:"mute"}],V:[[x1,0,60]]}; }},
      {n:"재시도 용돈",k:"직접 해보기",h:"다시 하기에도 한도를 둬요",
       b:`<p>서버가 힘들어서 실패하는데 저마다 두 번 더 하면 더 힘들어져요. 그래서 재시도를 <b>전체의 10%</b>까지만 허락해요.</p>`,
       c:S=>ctl(range("실패하는 비율","f10",S.f10,0,10,1,S.f10*10+"%","멀쩡","모두 실패")+picks("재시도","cap",["한도 없음","10%까지만"],S.cap))+`<p>${!S.f10?"멀쩡할 때는 재시도가 없어요.":100+extra(S)>150?`원래의 <b>${((100+extra(S))/100).toFixed(1)}배</b>가 몰려 서버가 버틸 수 있는 150개를 넘겼어요.`:S.cap?"아무리 많이 실패해도 원래의 <b>1.1배</b>를 넘지 않아요.":"아직은 버텨요. 실패가 더 늘면 어떻게 될까요?"}</p>`,
       r:`이 한도를 재시도 예산(retry budget)이라고 불러요.`,
       scene:S=>{ const e=extra(S), over=100+e>150, u=part("crowd","user",-270,0,{w:130,d:110,n:6}), a=part("bar","org",0,0,{w:90,d:84,h:66,m:"acc"}), b=part("bar","ext",0,0,{z:66,w:90,d:84,h:Math.max(1,e*.66),m:"bad"}), s=part("server","srv",240,0,{m:"acc",st:over?"bad":100+e>120?"busy":"ok"}), k=99, q=[[-55,50],[55,50],[55,-50]].map(([x,y])=>[x,y,k]); return {B:[u,a,b,s],L:[under(u,"원래 초당 100개"),{id:"rt",x:0,y:0,z:66+e*.66,dy:-28,text:e?`재시도 ${num(e)}개`:"재시도 없음",tone:e?"bad":"mute"},above(s,over?"못 버텨요":"버텨요",{tone:over?"bad":"ok"}),{id:"lm",x:92,y:-87,z:k,dy:0,text:"한도 150",tone:"sun"}],W:[link(u,a),{...link(a,s),flow:go2(1.4,over?"bad":"sun",over?5:2)},{p:q,tone:"sun",over:1}],V:[[0,0,215]]}; }},
      {n:"두 번 결제",k:"직접 해보기",h:"답이 없다고 안 된 게 아니에요",legend:EX,
       b:`<p>10,000원을 냈는데 답이 없어요. 사실 <b>일은 끝났고 답만 사라졌어요.</b></p>`,
       c:S=>ctl(picks("무슨 일?","what",["잔액 보기","결제하기"],S.what)+picks("번호표","key",["없음","있음"],S.key)+GAP+act("resend",S.sent>=4?"처음부터":"또 보내기"))+`<p>${!S.what?"보기만 하는 일은 몇 번을 해도 결과가 같아요.":S.key?(S.sent>1?"같은 번호표라서 “<b>이미 했어요</b>” 하고 처음 결과를 돌려줘요.":"번호표를 붙여 보냈어요. 또 보내도 괜찮을까요?"):S.sent>1?`<b>${S.sent}번이나</b> 돈이 빠졌어요!`:"벌써 한 번 빠졌는데 앱은 몰라요."}</p>`,
       r:`몇 번을 해도 같은 성질을 멱등성, 이 번호표를 멱등키라고 해요.`,
       scene:S=>{ const p=part("phone","ph",-280,0,{text:"답이?",fs:14}), m=part("mail","ml",-140,0,{m:S.key?"green":"sun",w:56,d:24,h:38}), s=part("server","srv",20,0,{m:"acc"}), D=seq(paid(S),i=>part("doc","rc"+i,170+i*52,0,{w:40,d:20,h:56,m:i?"bad":"white"})); return {B:[p,m,s,...D],L:[above(p,"내 앱",{tone:"mute"}),above(m,S.key?"번호표 7F3A":S.what?"10,000원 결제":"잔액 보기",{tone:S.key?"ok":"sun"}),under(s,"은행 서버"),...(D.length?[{id:"rl",x:170+(D.length-1)*26,y:0,z:56,dy:-32,text:`결제 ${D.length}번`,tone:D.length>1?"bad":"ok"}]:[])],W:[link(p,m),{...link(m,s),flow:go2(1.3,"sun",Math.min(4,S.sent))}],V:[[345,0,0]]}; }},
      {n:"차단기",k:"직접 해보기",h:"자꾸 실패하면 잠깐 끊어요",
       b:`<p>집의 차단기처럼, <b>세 번 잇달아</b> 실패하면 열려서 요청을 바로 거절해요. 10초 뒤 하나만 보내 떠봐요.</p>`,
       c:S=>ctl(picks("결제 서버","down",["멀쩡","고장"],S.down)+GAP+act("call","결제 요청")+act("pass","5초 보내기",1))+`<p>${["요청을 보내 보세요.","차단기가 <b>바로 거절</b>했어요. 기다리지 않으니 우리 일꾼이 붙잡히지 않아요.","성공했어요. 전기가 잘 흘러요.",`${S.fail}번 잇달아 실패했어요. 시간 제한까지 기다렸어요.`,"떠보기가 성공! 다시 <b>닫혔어요.</b>","결제 서버가 고장 났어요.","결제 서버를 고쳤어요. 차단기는 아직 몰라요.","<b>차단기가 열렸어요!</b> 10초 동안 보내지 않아요.","열려 있지 않으니 기다려도 그대로예요.","<b>살짝 열림.</b> 하나만 보내서 떠볼 차례예요.",`아직 ${S.wait}초 더 쉬어요.`][S.msg]}</p>`,
       scene:S=>{ const a=part("server","srv",-250,0,{m:"acc"}), k=part("breaker","br",-10,0,{w:92,d:52,h:124,open:S.br}), b=part("server","pay",230,0,{m:"violet",st:S.down?"bad":"ok"}); return {B:[a,k,b],L:[under(a,"주문 서버"),above(k,["닫힘: 통과","열림: 거절","살짝 열림"][S.br],{tone:["ok","bad","sun"][S.br]}),above(b,S.down?"고장":"멀쩡",{tone:S.down?"bad":"ok"}),under(b,"결제 서버")],W:[{...link(a,k),flow:go2(1.4,"sun",S.br===2?1:2)},S.br===1?{...link(k,b),tone:"cut"}:{...link(k,b),flow:go2(1.4,S.down?"bad":"green",S.br===2?1:2)}]}; }},
      {n:"덜 보여 주기",k:"직접 해보기",h:"다 못 하면 되는 만큼만",legend:EX,
       b:`<p>한 부분이 멈췄다고 화면 전체가 오류일 필요는 없어요. 빼거나 대신할 것을 보여 줘요. 이걸 <b>폴백</b>이라고 해요.</p>`,
       c:S=>ctl(picks("멈춘 곳","bad",FALL.map(f=>f[0]),S.bad)+picks("화면은 어떻게?","how",["전체 오류","그 칸만 대신"],S.how))+`<p>${S.how?FALL[S.bad][3]:`${FALL[S.bad][0]} 하나 때문에 <b>멀쩡한 세 칸까지</b> 못 보게 됐어요.`}</p>`,
       r:`무엇이 꼭 필요하고 무엇이 없어도 되는지, 고장 나기 전에 정해 둬요.`,
       scene:S=>{ const off=!S.how, pad=part("pad","scr",0,0,{w:430,d:290,h:10,m:off?"off":undefined}), at=[[-105,-62],[105,-62],[-105,78],[105,78]], ds=(i,o,sub)=>({z:10,...(off?{m:"off",st:"off"}:i===S.bad+1?{m:"sun",...sub}:o)}), a=part("monitor","g0",...at[0],{icon:"photo",w:112,h:92,...ds(0,{})}), b=part("chip","g1",...at[1],{icon:"star",w:86,d:86,...ds(1,{m:"acc"},{icon:"heart"})}), c=part("hub","g2",...at[2],{icon:"chat",...ds(2,{m:"violet"},{icon:"clock"})}), d=part("safe","g3",...at[3],{icon:"lock",...ds(3,{m:"green"},{icon:"save"})}), all=[a,b,c,d]; return {B:[pad,...all],L:all.map((x,i)=>above(x,i===0?"상품 소개":i===S.bad+1?(S.how?FALL[i-1][2]:"멈춤"):FALL[i-1][0],{tone:off?(i===S.bad+1?"bad":"mute"):i===S.bad+1?"sun":"ok"}))}; }}
    ]};
})();

const OBSERVE=(()=>{
  const norm=r=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r()), DEP=20;
  // 하루 동안의 세 지표. 20시에 새 버전을 올렸어요
  const DAY=(()=>{ const r=rng(12), w=()=>.95+.1*r(); return seq(24,h=>[(60+260*Math.exp(-((h-20)**2)/7)+110*Math.exp(-((h-12.5)**2)/6))*w(),(h>=DEP?2.4:.1)*w(),(h>=DEP?910:120)*w()]); })();
  const MET=[["요청 수",340],["오류 비율",3],["응답 시간",1000]], val=(k,h)=>k===1?DAY[h][1].toFixed(1)+"%":k?Math.round(DAY[h][2])+"ms":`초당 ${num(DAY[h][0])}개`;
  // 1분 동안 남은 기록 400줄
  const LOG=(()=>{ const r=rng(77), id=()=>Math.floor(r()*4096).toString(16).padStart(3,"0"), W=["첫 화면","상품 보기","검색","장바구니"], a=seq(395,i=>({s:Math.floor(i*60/395),id:id(),t:W[Math.floor(r()*4)]+" 완료 "+Math.round(80+r()*90)+"ms",c:"out"})); [9,23,31,44,52].forEach((s,i)=>a.push({s,id:i===2?"a17":id(),t:"결제 실패: 재고 답 없음",c:"err"})); [["결제 요청 받음",27],["재고 서버에 물음",27],["3,000ms 동안 답 없음",30]].forEach(([t,s])=>a.push({s,id:"a17",t,c:"out"})); return a.sort((x,y)=>x.s-y.s); })();
  const FIL=[["모두",()=>true],["오류만",l=>l.c==="err"],["번호 a17",l=>l.id==="a17"]], rows=S=>LOG.filter(FIL[S.fil][1]);
  const PATH=[["앱","결제 단추를 눌렀어요. 이때 요청에 번호 <b>a17</b>을 붙여요."],["웹 서버","12ms 만에 넘겼어요. 번호도 <b>함께</b> 넘겨요."],["주문 서버","8ms 만에 재고를 물으러 갔어요."],["재고 서버","여기서 <b>3,000ms</b>! 범인을 찾았어요."]];
  // 시작, 걸린 시간. 재고와 추천은 함께 시작해요
  const span=S=>{ const h=i=>S.fix===i?.5:1, a=40*h(1), b=620*h(3), c=180*h(2), d=140*h(4), m=a+Math.max(b,c); return [["로그인",0,a],["추천",a,c],["재고",a,b],["결제",m,d]]; }, whole=S=>{ const x=span(S)[3]; return x[1]+x[2]; };
  const mixT=memo(sl=>{ const r=rng(6), n=20000, k=Math.round(n*sl/100); return seq(n,i=>{ const v=100*Math.exp(.35*norm(r)); return i<k?3000:v; }); });
  // 30일 동안 1분마다 잰 오류 비율. 진짜 사고 8번
  const MONTH=(()=>{ const r=rng(31), n=43200, e=seq(n,()=>.8*Math.exp(.5*norm(r))+(r()<.003?1+r()*6:0)), inc=[]; for(let i=0;i<8;i++){ const a=Math.floor((i+.2+r()*.6)*n/8), b=a+8+Math.floor(r()*30), m=1.5*Math.exp(r()*2); inc.push([a,b]); for(let t=a;t<b;t++) e[t]+=m*(.7+.6*r()); } return {e,inc}; })();
  const alarm=memo((th,k)=>{ let run=0, seg=false, no=0; const hit=new Set(); MONTH.e.forEach((v,t)=>{ if(v>=th) run++; else { run=0; seg=false; } if(run>=k&&!seg){ seg=true; const i=MONTH.inc.findIndex(([a,b])=>t>=a&&t<=b); i<0?no++:hit.add(i); } }); return {no,hit:hit.size}; });
  const GOAL=[99,99.9,99.99], ERR=[.01,.02,.05,.1,.2,.5,1], bud=S=>Number((100-GOAL[S.goal]).toFixed(2)), last=S=>30*bud(S)/ERR[S.err], left=S=>Math.max(0,1-ERR[S.err]/bud(S));
  const CASE=[["손님이 몰림",["bad","bad","ok","bad"],["느려짐","평소의 3배","그대로","95%"],"요청량과 붐빔이 함께 올랐어요. <b>서버를 늘리고</b>, 넘치는 건 거절해요."],["배포 직후",["ok","ok","bad","ok"],["그대로","그대로","12%","그대로"],"요청량은 같은데 오류만 뛰었어요. 까닭을 찾기 전에 <b>옛 버전으로 되돌려요.</b>"],["요청이 뚝",["ok","bad","ok","ok"],["그대로","거의 0","그대로","3%"],"오류가 없어도 사고예요. 손님이 <b>문 앞까지 못 온 것</b>이니 주소와 네트워크를 봐요."],["연결이 바닥남",["bad","ok","busy","bad"],["10배 느림","그대로","조금 늘어남","100%"],"손님은 그대로인데 한 곳이 꽉 찼어요. <b>무엇이 붙잡고 있는지</b> 추적으로 찾아요."]], SIG=["응답 시간","요청량","오류","붐빔"], ICONS=["clock","globe","x","gear"];
  const wave=(k,st)=>seq(14,i=>{ const b=.28+.05*Math.sin(i*1.7+k); return i<9?b:st==="ok"?b:st==="down"?.04:Math.min(.95,b+(st==="busy"?.16:.13)*(i-8)); });
  return {id:"observe",title:"들여다보기",sub:"안이 보이지 않으면 고칠 수도 없어요. 단서 세 가지로 범인을 찾아요.",legend:EX,key:"관측 가능성 observability 지표 메트릭 로그 트레이스 추적 p99 SLO SLI 오류 예산 알림 골든 시그널",
    init:()=>({step:0,view:2,h:21,fil:0,at:0,fix:0,sl:2,th:2,dur:1,goal:1,err:2,cs:0}), enter:S=>{ S.at=0; },
    acts:{go:S=>{ S.at=(S.at+1)%4; }},
    goals:[["숫자로 언제인지 알기",0],["기록으로 무슨 일인지 알기",1],["발자취로 어디인지 알기",3],["평균이 숨기는 것",4],["알맞은 알림 문턱",5],["목표와 여유분",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["시각",S.h+"시",0],[MET[S.view][0],val(S.view,S.h),1]]; if(s===1) return [["1분 동안 쌓인 기록",LOG.length+"줄",0],["골라낸 줄",rows(S).length+"줄",1]]; if(s===2) return [["지금 있는 곳",PATH[S.at][0],0],["걸린 시간",ms([0,12,20,3020][S.at]),1]]; if(s===3) return [["전체",ms(whole(S)),1],["줄어든 시간",ms(800-whole(S)),0]];
      if(s===4){ const a=mixT(S.sl); return [["평균",ms(mean(a)),0],["p99",ms(pick99(a)),1]]; } if(s===5){ const a=alarm(S.th,S.dur); return [["한 달 헛알림",num(a.no)+"번",1],["알아챈 사고",a.hit+" / 8번",1]]; } if(s===6) return [["한 달에 틀려도 되는 요청",num(1e6*bud(S)/100)+"개",0],["여유분이 바닥나는 날",last(S)>30?"없음":last(S)<1?"하루 안에":Math.round(last(S))+"일 뒤",1]]; return [["이상한 신호",CASE[S.cs][1].filter(x=>x!=="ok").length+" / 4개",1]]; },
    steps:[
      {n:"숫자",k:"직접 해보기",h:"계기판에서 먼저 티가 나요",
       b:`<p>자동차 계기판처럼, 몇 초마다 재어 적는 숫자가 <b>지표</b>(메트릭)예요. 화면은 최근 12시간이에요. 저녁 8시에 무슨 일이 있었어요.</p>`,
       c:S=>ctl(picks("무엇을 볼까요?","view",MET.map(m=>m[0]),S.view)+range("시각","h",S.h,12,23,1,S.h+"시","12시","23시"))+`<p>${S.h<DEP?`${S.h}시까지는 별일 없어요. 시각을 더 뒤로 옮겨 보세요.`:S.view===0?"저녁이라 많지만 어제도 이만큼 왔어요. 요청 수만 봐서는 몰라요.":`20시부터 껑충 뛰었어요. <b>언제, 얼마나</b>는 알겠는데 까닭은 아직 몰라요.`}</p>`,
       r:`숫자는 작아서 오래 모아 두기 좋아요. 대신 요청 하나하나의 사연은 담지 못해요.`,
       scene:S=>{ const B=MET.map((m,k)=>part("monitor","mo"+k,-215+k*215,0,{w:k===S.view?186:140,d:64,h:k===S.view?150:112,data:seq(12,i=>DAY[S.h-11+i][k]/m[1]),st:k&&S.h>=DEP?"bad":"ok",hit:["view",k]})); return {B,L:B.map((b,k)=>above(b,`${MET[k][0]} ${val(k,S.h)}`,{tone:k&&S.h>=DEP?"bad":k===S.view?"ok":"mute"})),V:[[-300,0,150],[300,0,0]]}; }},
      {n:"기록",k:"직접 해보기",h:"한 줄 한 줄 적어 둔 일기",
       b:`<p>서버가 무슨 일을 했는지 적은 줄이 <b>로그</b>예요. 다 읽을 수는 없으니 골라내요.</p>`,
       c:S=>`<div class="term"><div class="log">${rows(S).slice(S.fil?0:180,S.fil?4:184).map(l=>`<div class="${l.c}">20:01:${String(l.s).padStart(2,"0")} ${l.id} ${l.t}</div>`).join("")}</div></div>`+ctl(picks("골라내기","fil",FIL.map(f=>f[0]),S.fil))+`<p>${["400줄 넘게 쏟아져서 무엇이 중요한지 안 보여요.",`오류 ${rows(S).length}줄. 모두 <b>재고</b> 이야기예요.`,"요청 하나의 사연이 차례대로 보여요. <b>재고 서버</b>가 답이 없었네요."][S.fil]}</p>`,
       scene:S=>{ const d=part("drawers","dr",-130,0,{w:180,d:80,h:150,r:4,c:4,open:[-1,6,9][S.fil]}), n=[8,5,4][S.fil], B=seq(n,i=>part("doc","lg"+i,70+(i%4)*66,-50+Math.floor(i/4)*110,{w:46,d:20,h:58,m:S.fil===0?(i===5?"bad":"white"):S.fil===1?"bad":i===3?"bad":"sun",delay:i*40})); return {B:[d,...B],L:[above(d,`기록 ${LOG.length}줄`,{tone:"mute"}),{id:"n",x:168,y:-50,z:58,dy:-34,text:S.fil?`골라낸 ${rows(S).length}줄`:"뒤죽박죽",tone:S.fil?"sun":"mute"}],V:[[300,80,0]]}; }},
      {n:"발자취",k:"직접 해보기",h:"번호표를 달고 따라가요",
       b:`<p>요청 하나가 여러 서버를 거쳐요. 같은 <b>번호</b>를 넘겨주며 시간을 적으면 길 전체가 이어져요. 이게 <b>추적</b>(트레이스)이에요.</p>`,
       c:S=>ctl(act("go",S.at===3?"처음부터":"따라가기"))+`<p>${PATH[S.at][1]}</p>`,
       r:`요청이 많으면 모두 남기지 않고 일부만 골라 남겨요. 느리거나 실패한 것은 되도록 남겨 둬요.`,
       scene:S=>{ const X=i=>-285+i*190, v=PATH.map((p,i)=>part(i?"server":"phone","p"+i,X(i),0,i?{h:96,m:"acc",st:i===3&&S.at===3?"bad":"ok"}:{icon:"play"})), t=part("doc","tag",X(S.at),108,{w:40,d:20,h:52,m:"sun"}); return {B:[...v,t],L:[...v.map((b,i)=>above(b,i&&i<=S.at?`${["","웹","주문","재고"][i]} ${["","12ms","8ms","3,000ms"][i]}`:PATH[i][0],{tone:i>S.at?"mute":i===3?"bad":i?"ok":""})),under(t,"번호 a17",{tone:"sun"})],W:v.slice(1).map((b,i)=>({...link(v[i],b),tone:i<S.at?"sun":"road",flow:i+1===S.at?go2(1.2):null}))}; }},
      {n:"폭포 그림",k:"직접 해보기",h:"어디를 고쳐야 빨라질까요?",
       b:`<p>발자취를 시간대로 펼치면 <b>폭포</b> 같아요. 재고와 추천은 함께 시작해요. 하나를 골라 두 배 빠르게 해 보세요.</p>`,
       c:S=>ctl(picks("두 배 빠르게","fix",["그대로","로그인","추천","재고","결제"],S.fix))+`<p>${["전체 800ms예요. 어디를 고치면 가장 많이 줄까요?","겨우 20ms 줄었어요. 원래 짧은 일이었어요.","추천은 빨라졌는데 전체는 <b>그대로</b>예요. 어차피 재고를 기다려야 하니까요.","<b>310ms</b>나 줄었어요. 가장 긴 막대를 고친 덕분이에요.","70ms 줄었어요. 나쁘지 않지만 재고만큼은 아니에요."][S.fix]}</p>`,
       r:`전체 시간을 정하는 이 길을 임계 경로라고 해요. 재기 전에 짐작으로 고치면 헛수고하기 쉬워요.`,
       scene:S=>{ const k=.62, x0=-235, sp=span(S), B=sp.map(([t,a,v],i)=>part("bar","sp"+i,x0+(a+v/2)*k,-110+i*72,{w:Math.max(8,v*k),d:44,h:26,m:S.fix===i+1?"green":i===2?"bad":i===1?"steel":"acc"})), f=part("bar","fl",x0+400*k,175,{w:800*k,d:12,h:3,m:"off"}), n=part("bar","fn",x0+whole(S)*k/2,175,{z:3,w:whole(S)*k,d:12,h:5,m:"sun"}); return {B:[...B,f,n],L:[...B.map((b,i)=>({id:"sl"+i,x:b.x+b.w,y:b.y+22,z:13,dy:0,text:`${sp[i][0]} ${ms(sp[i][2])}`,tone:S.fix===i+1?"ok":"mute"})).map(l=>{ const w=(textW(l.text,15,700)/2+20)*.6; return {...l,x:l.x+w,y:l.y-w}; }),{id:"wh",x:x0+whole(S)*k/2,y:181,z:0,dy:34,text:`전체 ${ms(whole(S))}`,tone:"sun"}],V:[[x0+800*k,175,0]]}; }},
      {n:"평균의 함정",k:"직접 해보기",h:"평균은 멀쩡한데 누군가는 울어요",legend:SIM,
       b:`<p>대부분 100ms쯤인데 몇 명만 <b>3초</b>씩 기다려요. 느린 사람의 비율을 바꿔 보세요.</p>`,
       c:S=>{ const a=mixT(S.sl); return ctl(range("3초씩 기다리는 사람","sl",S.sl,0,5,.5,S.sl+"%","0%","5%"))+`<p>${!S.sl?"모두 편안해요. 이때 값을 기억해 두세요.":S.sl<1?"100명 중 1명도 안 되면 p99에도 안 보여요. 더 끝쪽인 <b>p99.9</b>를 봐야 해요.":`평균은 ${ms(mean(a))}라 괜찮아 보여요. 하지만 100명을 줄 세워 끝에서 보는 <b>p99</b>는 3초예요.`}</p>`; },
       r:`화면 하나가 요청 100개를 부르면, 1% 느린 일을 한 번이라도 만날 확률이 63%예요.`,
       scene:S=>{ const a=mixT(S.sl), v=[pickP(a,.5),mean(a),pick99(a)], B=chart(v,{x:-10,sp:135,w:88,d:84,unit:.055,min:4,id:"mv",tone:i=>v[i]>1000?"bad":i===1?"sun":"acc"}), p=part("person","me",-210,0,{w:60,d:60,h:92,m:S.sl?"bad":"green"}); return {B:[p,...B],L:[under(p,S.sl?`100명 중 ${S.sl}명`:"모두 편안",{tone:S.sl?"bad":"ok"}),...B.map((b,i)=>above(b,`${["가운데","평균","p99"][i]} ${ms(v[i])}`,{tone:v[i]>1000?"bad":i===1?"sun":"mute"}))],V:[[260,0,172],[300,0,0]]}; }},
      {n:"알림 문턱",k:"직접 해보기",h:"양치기 소년이 되지 않게",legend:"모형으로 돌려 본 값이에요. 보라색은 사고가 아닌데 문턱을 넘은 1분이에요.",
       b:`<p>오류 비율이 문턱을 넘으면 담당자를 깨워요. 30일을 돌려 봤고, 그 안에 진짜 사고가 <b>8번</b> 있어요. 그림은 그중 40분이에요.</p>`,
       c:S=>{ const a=alarm(S.th,S.dur); return ctl(range("알림 문턱","th",S.th,1,10,1,S.th+"%","낮게","높게")+pickN("얼마나 이어지면?","dur",[1,3,5],S.dur,"분"))+`<p>${a.no>30?`헛알림이 <b>${num(a.no)}번</b>. 이러면 진짜 알림도 안 믿게 돼요.`:a.hit<7?`조용하지만 사고를 <b>${8-a.hit}번</b> 놓쳤어요.`:a.no?`거의 다 잡았고 헛알림은 ${a.no}번이에요.`:`헛알림 없이 <b>${a.hit}번</b>을 알아챘어요. 알맞은 문턱이에요.`}</p>`; },
       scene:S=>{ const from=MONTH.inc[2][0]-18, v=MONTH.e.slice(from,from+40), [a,b]=MONTH.inc[2], U=16, B=chart(v,{sp:15,w:11,d:48,unit:U,lag:6,min:2,id:"al",tone:i=>i+from>=a&&i+from<b?(v[i]>=S.th?"bad":"sun"):v[i]>=S.th?"violet":"steel"}), x0=B[0].x-10, x1=B[39].x+21, bell=part("phone","bell",-250,130,{icon:"bell",c:"var(--bad)",w:50,h:88}); return {B:[...B,bell],L:[{id:"th",x:x1,y:24,z:S.th*U,dy:-18,text:`문턱 ${S.th}%`,tone:"sun"},{id:"in",x:B[23].x,y:24,z:0,dy:36,text:"진짜 사고",tone:"bad"},{id:"bl",x:-250,y:130,z:88,dy:-24,text:`헛알림 ${num(alarm(S.th,S.dur).no)}번`,tone:alarm(S.th,S.dur).no>30?"bad":"mute"}],W:[{p:[[x0,24,S.th*U],[x1,24,S.th*U]],tone:"sun",over:1}],V:[[x1,0,165]]}; }},
      {n:"목표와 여유분",k:"직접 해보기",h:"틀려도 되는 만큼을 정해요",legend:"한 달에 요청 100만 개가 고르게 온다고 보고 계산했어요.",
       b:`<p>“99.9%는 제대로 답하자”처럼 정한 목표가 <b>SLO</b>예요. 남은 0.1%는 써도 되는 여유분, <b>오류 예산</b>이에요.</p>`,
       c:S=>ctl(picks("목표","goal",GOAL.map(v=>v+"%"),S.goal)+range("지금 실패하는 비율","err",S.err,0,6,1,ERR[S.err]+"%","0.01%","1%"))+`<p>${last(S)>30?`이대로면 한 달 뒤에도 ${Math.round(left(S)*100)}% 남아요. <b>새 기능을 과감히</b> 올려도 돼요.`:last(S)===30?"한 달이면 딱 다 써요. 아슬아슬해요.":`<b>${last(S)<1?"하루도 안 돼":Math.round(last(S))+"일 만에"}</b> 다 써요. 새 기능을 멈추고 튼튼하게 고칠 때예요.`}</p>`,
       r:`100%를 목표로 하면 아무것도 바꿀 수 없어요. 여유분은 빠르기와 튼튼함 사이의 약속이에요.`,
       scene:S=>{ const l=left(S), k=part("bucket","bg",-60,0,{w:116,d:116,h:150,max:20,n:Math.round(l*20)}), g=part("pack","new",190,0,{w:80,d:72,h:60,m:l>0?"green":"off",text:l>0?"출발":"멈춤",fs:20}), m=part("monitor","mo",-280,0,{data:seq(12,i=>.2+S.err*.1+.05*Math.sin(i*2)),st:l>0?"ok":"bad"}); return {B:[m,k,g],L:[above(m,`실패 ${ERR[S.err]}%`,{tone:l>0?"mute":"bad"}),above(k,`한 달 뒤 여유분 ${Math.round(l*100)}%`,{tone:l>0?"sun":"bad"}),above(g,"새 기능",{tone:"mute"})],W:[{...link(m,k),flow:go2(4-S.err*.5,"bad",1+Math.floor(S.err/2))},{...link(k,g),tone:l>0?"road":"cut",flow:l>0?go2(2,"green",1):null}]}; }},
      {n:"무엇부터",k:"직접 해보기",h:"네 가지 신호부터 봐요",
       b:`<p>볼 숫자가 수백 개라면 <b>응답 시간, 요청량, 오류, 붐빔</b>부터 봐요. 넷의 모양을 보면 어디로 갈지 보여요.</p>`,
       c:S=>ctl(picks("오늘의 사건","cs",CASE.map(c=>c[0]),S.cs))+`<p>${CASE[S.cs][3]}</p>`,
       r:`구글의 운영 책에서 ‘네 가지 황금 신호’로 소개해 널리 쓰여요. 붐빔은 CPU, 메모리, 연결이 얼마나 찼는지예요.`,
       scene:S=>{ const [,st,tx]=CASE[S.cs], B=SIG.map((t,i)=>part("monitor","mo"+i,(i%2?1:-1)*120,(i<2?-1:1)*85,{w:150,d:60,h:112,st:st[i],data:wave(i,S.cs===2&&i===1?"down":st[i])})); return {B,L:B.map((b,i)=>above(b,`${SIG[i]}: ${tx[i]}`,{tone:st[i]==="ok"?"mute":st[i]==="busy"?"sun":"bad"}))}; }}
    ]};
})();

const CHAOS=(()=>{
  // 함께 쓰는 것을 두고 다투면 어느 순간부터 처리량이 도로 줄어요 (보편 확장 법칙)
  const thr=n=>10*n/(1+.03*(n-1)+.0008*n*(n-1)), NS=seq(12,i=>(i+1)*5), PEAK=NS.reduce((a,b)=>thr(b)>thr(a)?b:a);
  // 초당 100개에서 400개로. 30초마다 보고 서버를 늘리는데, 켜지는 데 2분
  const ramp=memo(R=>{ let n=2, wait=[], bad=0; const out=[]; for(let i=0;i<32;i++){ const t=i/2, L=100+300*Math.max(0,Math.min(1,R?(t-3)/R:t>=3?1:0)); wait=wait.map(x=>x-.5); while(wait.length&&wait[0]<=0){ wait.shift(); n++; } const w=Math.ceil(L/60); if(w>n+wait.length) wait.push(...Array(w-n-wait.length).fill(2)); bad+=Math.max(0,L-n*100)*30; out.push({L,cap:n*100}); } return {bad,out}; });
  const after=S=>S.cut?S.u*S.n/(S.n-1):S.u, safe=n=>Math.floor((n-1)/n*100);
  const HURT=[["멀쩡","1명"],["멈춤","0명"],["열 배 느림","10명"]], HOLD=[1,0,10];
  const CAPS=[90,95,105,120,150], ALL=[0,1,2,3,4], fresh=S=>{ S.up=[...ALL]; S.fell=0; }, per=S=>S.up.length?S.load/S.up.length:0, serve=S=>S.up.reduce((a,i)=>a+Math.min(per(S),CAPS[i]),0), weak=S=>S.shed?[]:S.up.filter(i=>CAPS[i]<per(S)-1e-9);
  const WORK=30, pays=S=>S.wall?Math.min(10,S.sec*10):Math.min(WORK,S.sec*10), choke=S=>!S.wall&&S.sec*10+8>WORK;
  const MIN=[15,1], hurt=S=>10000*S.r/100*MIN[S.stop];
  const WHYS=[["결제가 20분 멈췄어요",""],["설정 숫자에 0이 하나 빠졌어요","설정을 저장할 때 범위 검사하기"],["틀린 값이 모든 서버에 한꺼번에 퍼졌어요","한 대부터 천천히 퍼뜨리기"],["되돌리는 방법을 찾느라 15분이 갔어요","되돌리기 단추 만들고 연습하기"]];
  return {id:"chaos",title:"일부러 고장 내기",sub:"진짜 사고가 나기 전에, 준비된 자리에서 먼저 넘어져 봐요.",legend:SIM,key:"부하 테스트 스파이크 카오스 엔지니어링 연쇄 장애 cascading 벌크헤드 bulkhead 포스트모템 회고",
    init:()=>({step:0,i:3,ru:0,n:4,u:70,cut:0,slow:2,load:400,shed:0,up:[...ALL],fell:0,sec:3,wall:0,r:50,stop:0,blame:0,w:0}),
    enter:S=>{ fresh(S); S.cut=0; S.w=0; }, changed:(S,k)=>{ if(k==="load"||k==="shed") fresh(S); if(k==="blame") S.w=0; },
    acts:{fall:S=>{ if(!S.fell){ S.up=S.up.slice(1); S.fell=1; if(!weak(S).length) return false; return; } const w=weak(S); if(!w.length) return false; S.up=S.up.filter(i=>!w.includes(i)); S.fell+=w.length; if(!S.up.length||!weak(S).length) return false; }, again:fresh, chop:S=>{ S.cut=S.cut?0:1; }, why:S=>{ S.w=(S.w+1)%(S.blame?WHYS.length:2); }},
    goals:[["미리 부하를 걸어 보기",0],["한 대가 꺼져도 되는 여유",2],["느려짐이 더 까다로운 까닭",3],["번지는 고장과 칸막이",5],["작게 시작하고 멈출 준비",6],["탓하지 않고 배우기",7]],
    hud:S=>{ const s=S.step, n=NS[S.i]; if(s===0) return [["처리량",`초당 ${num(thr(n))}개`,1],["응답 시간",ms(n/thr(n)*1000),1]]; if(s===1) return [["손님이 느는 시간",S.ru?S.ru+"분":"한순간",0],["못 받은 요청",num(ramp(S.ru).bad)+"개",1]]; if(s===2) return [["켜진 서버",S.n-S.cut+"대",0],["한 대가 바쁜 정도",pct(after(S)/100),1]]; if(s===3) return [["C를 기다리는 일꾼",HURT[S.slow][1],1],["안부 확인",["통과","실패"][S.slow===1?1:0],0]];
      if(s===4) return [["남은 서버",S.up.length+" / 5대",1],["답을 받는 요청",`${num(serve(S))} / ${S.load}개`,1]]; if(s===5) return [["결제에 붙잡힌 일꾼",num(pays(S))+" / 30명",1],["검색과 주문",choke(S)?"같이 밀림":"멀쩡해요",1]]; if(s===6) return [["실험 범위",S.r+"%",0],["불편을 겪은 사람",num(hurt(S))+"명",1]]; return [["찾아낸 고칠 거리",S.blame?S.w+"가지":"0가지",1]]; },
    steps:[
      {n:"부하 걸기",k:"직접 해보기",h:"손님 흉내를 내서 몰아 봐요",legend:"함께 쓰는 것을 두고 다투는 정도를 정해 공식으로 계산했어요.",
       b:`<p>가짜 손님을 조금씩 늘리며 재 보는 걸 <b>부하 테스트</b>라고 해요. 막대는 처리량이에요. 어디서 꺾이는지 찾아보세요.</p>`,
       c:S=>{ const n=NS[S.i]; return ctl(range("한꺼번에 쓰는 사람","i",S.i,0,11,1,n+"명","5명","60명"))+`<p>${n<PEAK-15?"사람이 늘면 처리량도 함께 늘어요. 아직 여유가 있어요.":n<PEAK?"늘어나는 폭이 확 줄었어요. 응답만 느려지고 있어요.":n===PEAK?`여기가 <b>꺾이는 점</b>이에요. ${PEAK}명 근처가 이 서비스의 한계예요.`:"사람을 늘렸는데 처리량은 <b>오히려 줄어요.</b> 서로 기다리느라 바빠요."}</p>`; },
       r:`한계의 끝까지 쓰지 않고, 꺾이는 점보다 넉넉히 아래에서 써요.`,
       scene:S=>{ const u=part("crowd","user",-345,0,{w:110,d:100,n:Math.min(12,Math.round(NS[S.i]/5))}), B=chart(NS.map(thr),{x:-185,sp:44,w:35,d:62,unit:1.4,id:"th",tone:i=>i===S.i?"sun":NS[i]>PEAK?"bad":"acc"}); return {B:[u,...B],L:[under(u,`${NS[S.i]}명`),above(B[S.i],`초당 ${num(thr(NS[S.i]))}개`,{tone:"sun"})],V:[[-215,0,185],[291,0,185]]}; }},
      {n:"서서히, 갑자기",k:"직접 해보기",h:"늘어나는 빠르기도 중요해요",
       b:`<p>손님이 초당 100명에서 400명으로 늘어요. 서버는 저절로 늘지만 켜지는 데 <b>2분</b> 걸려요. 노란 줄이 버틸 수 있는 양이에요.</p>`,
       c:S=>{ const b=ramp(S.ru).bad; return ctl(range("몇 분에 걸쳐 늘까요?","ru",S.ru,0,10,1,S.ru?S.ru+"분":"한순간","갑자기","서서히"))+`<p>${b>15000?`서버가 켜지기 전에 몰려서 <b>${num(b)}개</b>를 놓쳤어요. 미리 켜 두는 수밖에 없어요.`:b?`조금 늦었어요. 아직 ${num(b)}개를 놓쳐요.`:"늘어나는 속도를 따라잡았어요. 같은 손님 수인데 <b>하나도 안 놓쳤어요.</b>"}</p>`; },
       r:`오래 걸어 두는 시험도 해요. 메모리가 조금씩 새는 문제는 몇 시간이 지나야 드러나요.`,
       scene:S=>{ const o=ramp(S.ru).out, U=.22, B=chart(o.map(x=>x.L),{sp:19,w:15,d:54,unit:U,lag:8,id:"ld",tone:i=>o[i].L>o[i].cap?"bad":"acc"}), p=[]; o.forEach((x,i)=>{ const y=27, z=Math.min(x.cap,700)*U; p.push([B[i].x-2,y,z],[B[i].x+17,y,z]); }); return {B,L:[{id:"cp",x:B[31].x+8,y:27,z:o[31].cap*U,dy:-24,text:"버틸 수 있는 양",tone:"sun"},{id:"z",x:B[0].x+8,y:27,z:0,dy:34,text:"0분",tone:"mute"},{id:"e",x:B[31].x,y:27,z:0,dy:34,text:"16분",tone:"mute"}],W:[{p,tone:"sun",over:1}],V:[[300,27,160],[0,0,170]]}; }},
      {n:"한 대 꺼 보기",k:"직접 해보기",h:"정말 한 대쯤 없어도 될까요?",
       b:`<p>“한 대가 꺼져도 괜찮을 거야.” 이런 <b>예상</b>을 먼저 적고, 진짜로 꺼 봐요. 이걸 <b>카오스 엔지니어링</b>이라고 해요.</p>`,
       c:S=>{ const a=after(S); return ctl(range("서버 수","n",S.n,2,6,1,S.n+"대","2대","6대")+range("평소 바쁜 정도","u",S.u,40,95,5,S.u+"%","한가","빠듯")+GAP+act("chop",S.cut?"다시 켜기":"한 대 끄기"))+`<p>${S.cut?(a>100?`남은 서버에 <b>${Math.round(a)}%</b>가 몰려요. 예상이 틀렸어요!`:a>85?`${Math.round(a)}%까지 바빠졌어요. 버티긴 하지만 줄이 길어져요.`:`${Math.round(a)}%라 거뜬해요. 예상이 맞았어요.`):`한 대가 꺼져도 되려면 평소 <b>${safe(S.n)}%</b>를 넘기면 안 돼요.`}</p>`; },
       scene:S=>{ const a=after(S), c=Math.ceil(S.n/2), hot=a>100?"bad":a>85?"busy":"ok", B=seq(S.n,i=>part("server","sv"+i,(i%c-(c-1)/2)*165,(Math.floor(i/c)-.5)*165,{h:92,m:"acc",n:5,load:S.cut&&i===0?0:Math.min(1,a/100),st:S.cut&&i===0?"off":hot,hit:i===0?["cut",S.cut?0:1]:undefined})); return {B,L:B.map((b,i)=>above(b,S.cut&&i===0?"끔":Math.round(a)+"%",{tone:S.cut&&i===0?"mute":hot==="bad"?"bad":hot==="busy"?"sun":"ok"})),V:[[-200,-110,0],[200,110,0],[-165,-82,100]]}; }},
      {n:"느려짐",k:"직접 해보기",h:"멈춘 것보다 느린 게 더 무서워요",
       b:`<p>요청이 초당 30개씩 와서 셋이 나눠요. 한 개에 100ms예요. 서버 C만 바꿔 보며 <b>기다리는 일꾼</b>을 세어 보세요.</p>`,
       c:S=>ctl(picks("서버 C","slow",HURT.map(h=>h[0]),S.slow))+`<p>${["셋 다 일꾼 한 명씩이면 넉넉해요.","대답이 없으니 안내원이 바로 빼요. A와 B가 나눠 맡아 <b>금방 괜찮아져요.</b>","“괜찮아요” 하고 대답은 해서 <b>빠지지 않아요.</b> 셋 중 하나는 계속 느리고, 일꾼 10명이 묶여요."][S.slow]}</p>`,
       r:`그래서 안부만 묻지 말고 걸린 시간도 봐요. 시간 제한과 차단기도 여기서 힘을 써요.`,
       scene:S=>{ const h=part("hub","hb",-250,0), v=[0,1,2].map(i=>part("server","s"+i,-20,(i-1)*150,{h:88,m:"acc",st:i<2?"ok":["ok","off","busy"][S.slow]})), W=[], n=i=>i===2?HOLD[S.slow]:S.slow===1?2:1; v.forEach((b,i)=>seq(n(i),k=>W.push(part("person",`w${i}_${k}`,80+(k%5)*48,b.y+b.d/2-(n(i)>5?24:0)+Math.floor(k/5)*48,{m:i===2&&S.slow===2?"bad":"green",w:32,d:32,h:50,delay:k*30})))); return {B:[h,...v,...W],L:[above(h,"안내원"),...v.map((b,i)=>above(b,i<2?["A","B"][i]:["C","C 멈춤, 빠짐","C 1초씩 걸림"][S.slow],{tone:i<2||!S.slow?"mute":"bad"})),...(S.slow===2?[{id:"wl",x:176,y:174,z:0,dy:40,text:"붙잡힌 일꾼 10명",tone:"bad"}]:[])],W:v.map((b,i)=>i===2&&S.slow===1?{...link(h,b,{at:-130}),tone:"cut"}:{...link(h,b,{at:-130}),flow:go2(1.4,"sun",1)}),V:[[290,0,0],[290,190,0]]}; }},
      {n:"도미노",k:"직접 해보기",h:"하나가 쓰러지면 옆이 무거워져요",
       b:`<p>서버마다 버티는 힘이 조금씩 달라요. 쓰러진 서버의 몫은 남은 서버가 나눠 져요. 이렇게 번지는 걸 <b>연쇄 장애</b>라고 해요.</p>`,
       c:S=>ctl(range("모두의 짐","load",S.load,250,440,10,`초당 ${S.load}개`,"가볍게","무겁게")+picks("넘치는 짐은","shed",["억지로 받기","거절하기"],S.shed)+GAP+playBtn("fall","가장 약한 서버 끄기",900)+act("again","다시 세우기",1))+`<p>${!S.fell?`한 대에 ${num(per(S))}개씩이에요. 약한 것 하나를 꺼 보세요.`:!S.up.length?"차례로 <b>모두 쓰러졌어요.</b>":weak(S).length?"남은 서버가 버거워해요…":S.shed?(serve(S)<S.load-.5?`${num(S.load-serve(S))}개만 거절하고 <b>네 대가 살았어요.</b>`:"거절할 것도 없이 넷이 버텨요."):"남은 넷이 나눠 져도 버텨요."}</p>`,
       scene:S=>{ const B=ALL.map(i=>{ const up=S.up.includes(i), p=per(S); return part("server","dm"+i,-280+i*140,0,{w:66,d:60,h:CAPS[i]*1.05,n:Math.round(CAPS[i]/20),m:"acc",load:Math.min(1,p/CAPS[i]),st:!up?"off":p>CAPS[i]&&!S.shed?"bad":p>CAPS[i]*.9?"busy":"ok"}); }); return {B,L:[...B.map((b,i)=>S.up.includes(i)?above(b,`${num(S.shed?Math.min(per(S),CAPS[i]):per(S))} / ${CAPS[i]}`,{tone:per(S)>CAPS[i]&&!S.shed?"bad":"mute"}):above(b,"쓰러짐",{tone:"bad"}))],V:[[0,-60,170],[-330,60,0],[330,0,0]]}; }},
      {n:"칸막이",k:"직접 해보기",h:"배에는 물막이 칸이 있어요",
       b:`<p>일꾼 30명이 검색, 주문, 결제를 해요. 결제 회사가 느려지면 모두 결제만 기다려요. 배처럼 <b>칸막이</b>(벌크헤드)를 쳐 볼까요?</p>`,
       c:S=>ctl(range("결제 한 번에 걸리는 시간","sec",S.sec,.5,5,.5,S.sec+"초","0.5초","5초")+picks("일꾼","wall",["함께 써요","10명씩 나눠요"],S.wall))+`<p>초당 10건 × ${S.sec}초 = ${num(S.sec*10)}명이 필요해요. ${S.wall?(S.sec>1?"결제 칸 10명만 붙잡히고 <b>검색과 주문은 멀쩡</b>해요.":"결제 칸 안에서 해결돼요."):choke(S)?"일꾼이 모자라 <b>검색과 주문까지</b> 밀려요.":"아직 다른 일을 할 일꾼이 남아요."}</p>`,
       scene:S=>{ const n=Math.round(pays(S)), pads=S.wall?[-1,0,1].map(k=>part("pad","pd"+k,k*205,0,{w:170,d:210,h:8})):[part("pad","pd0",0,0,{w:560,d:210,h:8})], B=seq(30,i=>{ const k=Math.floor(i/10), j=i%10, x=S.wall?(k-1)*205-54+(j%4)*36:-225+(i%10)*50, y=S.wall?-56+Math.floor(j/4)*56:-56+k*56, busy=S.wall?k===2&&j<n:i<n, free=S.wall?(k===0?j<5:k===1?j<3:0):i<n+8; return part("person","w"+i,x,y,{z:8,w:32,d:32,h:48,m:busy?"bad":free?(S.wall?["acc","sun"][k]:i-n<5?"acc":"sun"):"steel"}); }); return {B:[...pads,...B],L:S.wall?[under(pads[0],"검색"),under(pads[1],"주문"),under(pads[2],"결제",{tone:n>=10?"bad":"mute"})]:[under(pads[0],`결제에 붙잡힘 ${n}명`,{tone:choke(S)?"bad":"mute"})]}; }},
      {n:"작게 시작",k:"직접 해보기",h:"멈춤 단추를 쥐고 조금만",
       b:`<p>예상이 틀려서 실험에 든 사람이 모두 오류를 봤어요. 1분에 10,000명이 와요. <b>피해</b>를 줄여 보세요.</p>`,
       c:S=>ctl(range("실험하는 손님","r",S.r,2,50,2,S.r+"%","2%","50%")+picks("멈추는 방법","stop",["사람이 (15분)","저절로 (1분)"],S.stop))+`<p>${num(S.r*100)}명 × ${MIN[S.stop]}분 = <b>${num(hurt(S))}명</b>. ${hurt(S)<=1000?"이 정도에서 시작해 괜찮으면 조금씩 넓혀요.":S.stop?"빨리 멈췄지만 처음부터 넓었어요.":"뒤늦게 멈춰 피해가 커졌어요."}</p>`,
       r:`담당자가 모두 자리에 있는 낮에, 미리 알리고 해요.`,
       scene:S=>{ const k=Math.round(S.r/2), pad=part("pad","pl",-75,0,{w:470,d:230,h:8}), B=seq(50,i=>part("person","p"+i,-273+Math.floor(i/5)*44,-84+(i%5)*42,{z:8,w:30,d:30,h:44,m:i<k?"bad":"steel"})), b=part("breaker","br",290,0,{w:80,d:46,h:108,open:S.stop?2:0}); return {B:[pad,...B,b],L:[under(pad,`한 명이 2%: ${k}명이 실험 안`,{tone:"mute"}),above(b,S.stop?"저절로 멈춤":"사람이 멈춤",{tone:S.stop?"ok":"bad"})]}; }},
      {n:"사고 뒤에",k:"직접 해보기",h:"누구 탓이 아니라 왜를 물어요",legend:EX,
       b:`<p>사고가 끝나면 모여서 적어요. 사람을 탓하면 다들 숨기게 돼요. <b>탓하지 않는 회고</b>는 구멍 난 곳을 찾아요.</p>`,
       c:S=>ctl(picks("묻는 방법","blame",["누가 그랬어?","왜 그럴 수 있었지?"],S.blame)+GAP+act("why",S.w===(S.blame?WHYS.length-1:1)?"처음부터":"물어보기"))+`<p>${!S.w?"결제가 20분 멈췄어요. 물어보세요.":S.blame?`“${WHYS[S.w][0]}”<br>고칠 것: <b>${WHYS[S.w][1]}</b>`:"“담당자가 숫자를 잘못 썼어요. 조심할게요.”<br>고친 것이 없어서 <b>다음 사람도 같은 실수</b>를 해요."}</p>`,
       r:`이런 글을 포스트모템이라고 해요. 언제 무엇을 했는지, 잘된 점과 다음에 할 일까지 적어 함께 읽어요.`,
       scene:S=>{ const n=S.w+1, X=i=>-240+i*160, D=seq(S.blame?4:2,i=>part("doc","wy"+i,X(i),-30,{w:74,d:26,h:92,m:i>=n?"off":i?(S.blame?"sun":"bad"):"white",delay:i*40})), T=S.blame?seq(S.w,i=>part("safe","fx"+i,X(i+1),110,{icon:["shield","split","loop"][i],m:"green",w:62,d:52,h:58})):S.w?[part("person","man",X(1)+140,-30,{w:54,d:54,h:84,m:"bad"})]:[]; return {B:[...D,...T],L:[...D.map((b,i)=>i>=n?above(b,"왜?",{tone:"mute"}):above(b,i?(S.blame?["","숫자 실수","한꺼번에 퍼짐","늦은 되돌리기"][i]:"담당자 실수"):"결제 멈춤",{tone:i?(S.blame?"sun":"bad"):"mute"})),...T.map((b,i)=>S.blame?under(b,["범위 검사","천천히 퍼뜨리기","되돌리기 단추"][i],{tone:"ok"}):under(b,"“제 잘못이에요…”",{tone:"bad"}))],W:[...D.slice(1).map((b,i)=>({...link(D[i],b),arrow:1,tone:i+1<n?"road":"mute"})),...(S.blame?T.map((b,i)=>({...link(D[i+1],b),flow:go2(1.6,"green",1)})):[])],V:[[290,0,0],[290,110,0],[-280,0,92]]}; }}
    ]};
})();
