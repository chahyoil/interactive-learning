"use strict";
/* ═════════ 2장 숫자로 보는 확산 ═════════ */
// 새 부품 1: 마을 격자. cells 글자 하나가 사람 한 명이에요. S 걸리기 쉬움 · I 걸림 · R 나음 · E 잠복 · V 접종
ART.epidemic2Grid=(w,d,h,o)=>{ const cs=[...(o.cells||"")], k=o.cols||10, r=Math.max(1,Math.ceil(cs.length/k)), C={S:"navy",I:"bad",R:"green",E:"sun",V:"violet"}, cw=w/k, ch=d/r;
  let s=cube(0,0,0,w,d,h,MAT.pad)+onT(5,5,w-10,d-10,h,"none",'class="dash"');
  cs.map((c,i)=>[(i%k+.5)*cw,(Math.floor(i/k)+.5)*ch,c]).filter(a=>C[a[2]]).sort((a,b)=>a[0]+a[1]-b[0]-b[1]).forEach(([x,y,c])=>{ s+=man(x,y,h,Math.min(cw,ch)*1.5,C[c]); });
  return s; };
SIZE.epidemic2Grid=[240,240,8];
// 새 부품 2: 병원체(가시 달린 공)
ART.epidemic2Germ=(w,d,h,o)=>{ const [a,b]=P(w/2,d/2,h*.5), r=h*.26, q=v=>v.toFixed(1); let s=disc(w/2,d/2,0,w*.28,"rgba(20,30,50,.18)",NOL);
  for(let i=0;i<12;i++){ const t=i*Math.PI/6, x=Math.cos(t), y=Math.sin(t); s+=`<path class="i" d="M${q(a+x*r)} ${q(b+y*r)}L${q(a+x*r*1.5)} ${q(b+y*r*1.5)}" style="fill:none;stroke:var(--bad-d);stroke-width:3.4"/><circle class="n" cx="${q(a+x*r*1.62)}" cy="${q(b+y*r*1.62)}" r="3.6" style="fill:var(--bad)"/>`; }
  return s+`<circle cx="${q(a)}" cy="${q(b)}" r="${q(r*1.08)}" style="fill:var(--bad)"/><circle class="n" cx="${q(a-r*.3)}" cy="${q(b-r*.3)}" r="${q(r*.32)}" style="fill:rgba(255,255,255,.4)"/>`; };
SIZE.epidemic2Germ=[60,60,64];

const R0=(()=>{
  const DIS=[["A병",1.5],["B병",3],["C병",6],["D병",12]], SIT=[["붐비는 장터",1.5],["평소 생활",1],["집에 머물기",.3]], BASE=3;
  const fmt=v=>String(Math.round(v*100)/100), cnt=v=>v<1?"1명 미만":num(v)+"명";
  const TRUE=1.8, TR=12, NS=[5,10,20,50,100,200,500];
  const est=memo(n=>seq(TR,t=>{ const r=rng(40+t); let s=0; for(let k=0;k<n;k++) s+=poisson(r,TRUE); return s/n; }));
  return {id:"r0",title:"한 사람이 몇 명에게",sub:"병이 퍼지는 속도는 ‘한 사람이 몇 명에게 옮기나’로 정해져요.",legend:EX,key:"재생산수 R0 기초 재생산수 감염 재생산수 전파 추정",
    init:()=>({step:0,rr:15,dz:1,sz:1,c:4,pp:5,dd:5,ni:0}),
    goals:[["R이 뜻하는 것",0],["처음 상태의 R0",1],["1보다 크고 작을 때",2],["병마다 달라요",3],["상황마다 달라요",4],["R = 만남 × 확률 × 기간",5],["값은 추정이에요",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["걸린 사람","1명",0],["새로 옮은 사람","3명",1]]; if(s===1) return [["걸리기 쉬운 사람","99명",0],["걸린 사람","1명",1]];
      if(s===2){ const R=S.rr/10; return [["R",R.toFixed(1),1],["6세대 뒤",cnt(5*R**6),1]]; }
      if(s===3) return [["R0",DIS[S.dz][1],1],["3세대 뒤",cnt(DIS[S.dz][1]**3),1]];
      if(s===4) return [["R",fmt(BASE*SIT[S.sz][1]),1],["평소의 만남",SIT[S.sz][1]+"배",0]];
      if(s===5) return [["R",fmt(S.c*S.pp*S.dd/100),1]];
      const e=est(NS[S.ni]); return [["처음 환자",NS[S.ni]+"명",0],["추정값 폭",(Math.min(...e)).toFixed(1)+" ~ "+(Math.max(...e)).toFixed(1),1]]; },
    steps:[
      {n:"R이란",k:"개념",h:"한 사람이 몇 명에게 옮길까요?",
       b:`<p>걸린 사람 한 명이 평균 몇 명에게 병을 옮기는지 나타낸 수가 <b>감염 재생산수</b>(R)예요. 세 명에게 옮기면 R은 3이에요.</p><p>‘평균’이라서 소수도 돼요. 1.5는 두 명이 세 명에게 옮긴다는 뜻이에요.</p>`,
       scene:()=>{ const a=part("person","sick",-210,0,{m:"bad",w:44,d:44,h:70}), g=part("epidemic2Germ","gm",-210,0,{z:76,w:40,d:40,h:46}), k=seq(3,i=>part("person","k"+i,70,(i-1)*110,{m:"navy",w:40,d:40,h:60,delay:i*60}));
         return {B:[a,g,...k],L:[above(g,"R = 3",{tone:"sun"}),under(a,"걸린 사람 1명"),under(k[2],"옮은 사람 3명")],W:k.map(x=>({...link(a,x,{at:-60}),arrow:1,flow:go2(1.4,"bad",1)})),V:[[-250,0,0],[120,0,0]]}; }},
      {n:"처음의 R0",k:"개념",h:"처음엔 모두 걸리기 쉬워요",
       b:`<p>병이 막 퍼지기 시작할 때는 마을 사람 모두가 걸리기 쉬워요. 이때의 값을 <b>기초 재생산수</b>(R0)라고 불러요.</p><p>시간이 지나 나은 사람이 늘면 R은 R0보다 작아져요.</p>`,
       r:`R0는 ‘처음 상태’의 값이에요. 대책이나 면역이 생기면 R이 달라지니 구분해서 말해요.`,
       scene:()=>{ const g=part("epidemic2Grid","town",0,0,{w:260,d:260,cells:"S".repeat(44)+"I"+"S".repeat(55),cols:10}); return {B:[g],L:[above(g,"바람 마을 100명 (예시)",{tone:"sun"}),under(g,"아직 나은 사람이 없어요")]}; }},
      {n:"늘고 줄고",k:"직접 해보기",h:"R이 1보다 크면 늘어요",
       b:`<p>처음 5명에서 시작해요. 한 세대가 지나면 새로 걸린 사람이 R배가 돼요. R을 움직여 6세대 뒤를 봐요.</p>`,
       c:S=>{ const R=S.rr/10, v=5*R**6; return ctl(range("재생산수 R","rr",S.rr,3,30,1,R.toFixed(1),"0.3","3.0"))+`<p>5 × ${R.toFixed(1)}<sup>6</sup> = <b>${cnt(v)}</b>. ${R>1?"세대마다 불어나요.":R===1?"늘지도 줄지도 않아요.":"세대마다 줄어서 결국 끊겨요."}</p>`; },
       r:`R이 정확히 1이면 한 사람이 한 사람에게만 옮겨서 환자 수가 그대로예요.`,
       scene:S=>{ const R=S.rr/10, v=seq(7,g=>5*R**g), B=chart(v,{sp:90,w:62,d:62,unit:190/Math.max(5,v[6]),id:"g",lag:30,tone:()=>R>1?"bad":R<1?"green":"sun"}); return {B,L:[above(B[0],"5명",{tone:"mute"}),above(B[6],cnt(v[6]),{tone:"sun"})],V:[[0,0,200]]}; }},
      {n:"병마다",k:"직접 해보기",h:"병마다 R0가 달라요",
       b:`<p>병마다 잘 옮는 정도가 달라서 R0도 달라요. 아래 네 병은 이해를 돕는 <b>예시</b>예요.</p>`,
       c:S=>{ const [nm,R]=DIS[S.dz]; return ctl(picks("병 고르기","dz",DIS.map(d=>`${d[0]} (R0 ${d[1]})`),S.dz))+`<p>${nm}에서 1명이 시작하면 3세대 뒤 새로 걸린 사람은 <b>${cnt(R**3)}</b>이에요. R0가 클수록 훨씬 빨리 퍼져요.</p>`; },
       r:`실제 병의 R0는 연구와 지역마다 다르게 추정해요. 여기 숫자는 설명용 예시일 뿐이에요.`,
       scene:S=>{ const B=chart(DIS.map(d=>d[1]),{sp:120,w:76,d:76,unit:14,id:"d",tone:i=>i===S.dz?"sun":"acc"}); return {B,L:B.map((b,i)=>above(b,`${DIS[i][0]} ${DIS[i][1]}`,{tone:i===S.dz?"sun":"mute"})),V:[[0,0,190]]}; }},
      {n:"상황마다",k:"직접 해보기",h:"같은 병도 상황이 바꿔요",
       b:`<p>B병(예시 R0 3)이 도는 마을이에요. 병은 그대로여도 사람들의 <b>만나는 횟수</b>가 달라지면 R도 달라져요.</p>`,
       c:S=>{ const [nm,m]=SIT[S.sz], R=BASE*m; return ctl(picks("마을의 모습","sz",SIT.map(s=>s[0]),S.sz))+`<p>${nm}: 만남이 평소의 ${m}배라서 R은 3 × ${m} = <b>${fmt(R)}</b>이에요. ${R>1?"1보다 커서 퍼져요.":"1보다 작아서 퍼지다 말아요."}</p>`; },
       scene:S=>{ const [nm,m]=SIT[S.sz], R=BASE*m, c=part("crowd","cr",-170,0,{w:170,d:140,h:46,n:[14,7,2][S.sz]}), one=part("bar","one",40,0,{w:60,d:60,h:34,m:"steel",grow:1}), b=part("bar","R",190,0,{w:60,d:60,h:Math.max(4,R*34),m:R>1?"bad":"green",grow:1});
         return {B:[c,one,b],L:[under(c,nm),above(one,"R = 1",{tone:"mute"}),above(b,"R = "+fmt(R),{tone:R>1?"bad":"ok"})],V:[[190,0,170]]}; }},
      {n:"R의 식",k:"직접 해보기",h:"R = 만남 × 확률 × 기간",
       b:`<p>R은 세 수를 곱해서 어림해요. 하루에 만나는 사람 수, 한 번 만날 때 옮길 확률, 옮길 수 있는 날 수예요.</p>`,
       c:S=>{ const R=S.c*S.pp*S.dd/100; return ctl(range("하루에 만나는 사람","c",S.c,1,10,1,S.c+"명","1명","10명")+range("한 번 만날 때 옮길 확률","pp",S.pp,1,20,1,S.pp+"%","1%","20%")+range("옮길 수 있는 기간","dd",S.dd,1,10,1,S.dd+"일","1일","10일"))+`<p>${S.c} × ${S.pp}% × ${S.dd}일 = <b>${fmt(R)}</b>. ${R>1?"1보다 커요.":R===1?"딱 1이에요.":"1보다 작아요."}</p>`; },
       scene:S=>{ const R=S.c*S.pp*S.dd/100, X=[-270,-90,90,270], v=[["만남",S.c*16,"acc",S.c+"명"],["확률",S.pp*8,"violet",S.pp+"%"],["기간",S.dd*16,"sun",S.dd+"일"],["R",Math.min(230,R*40),R>1?"bad":"green","R "+fmt(R)]],
         B=v.map((a,i)=>part("bar","f"+i,X[i],0,{w:80,d:70,h:Math.max(4,a[1]),m:a[2],grow:1})); return {B,L:B.map((b,i)=>above(b,v[i][3],{tone:i===3?(R>1?"bad":"ok"):"mute"})),V:[[0,0,240]]}; }},
      {n:"추정값",k:"직접 해보기",h:"R은 재서 얻는 값이 아니에요",legend:SIM,
       b:`<p>R은 눈금자로 재는 값이 아니라 자료로 <b>추정</b>해요. 이 모의실험의 진짜 값은 1.8이고, 처음 환자 수를 바꿔 12번씩 추정해 봤어요.</p>`,
       c:S=>{ const n=NS[S.ni], e=est(n); return ctl(range("처음 환자 수","ni",S.ni,0,6,1,n+"명","5명","500명"))+`<p>${n}명으로 추정하니 <b>${Math.min(...e).toFixed(1)} ~ ${Math.max(...e).toFixed(1)}</b>가 나왔어요. ${S.ni<3?"사람이 적으면 값이 많이 흔들려요.":"사람이 많을수록 진짜 값 가까이 모여요."}</p>`; },
       r:`환자를 다 찾지 못하는 일이 흔해서 실제 추정에는 더 큰 불확실성이 있어요.`,
       scene:S=>{ const e=est(NS[S.ni]), B=chart(e,{sp:48,w:34,d:50,unit:70,id:"e",min:2,tone:()=>"acc"}), ref=part("bar","ref",0,-50,{z:TRUE*70,w:600,d:10,h:2,m:"sun"}); return {B:[...B,ref],L:[{id:"tv",x:-300,y:-50,z:TRUE*70,dy:-20,text:"진짜 값 1.8",tone:"sun"}],V:[[0,0,230]]}; }}
    ]};
})();

const EXPO_=(()=>{
  const RS=[1.5,2,3], TG=[3,5,7];
  // 세대마다 5일. k세대까지 두 배로 늘다가, 대책 뒤에는 세대마다 0.7배
  const tot=memo(k=>{ let c=1,s=1; for(let g=1;g<40;g++){ c*=g<=k?2:.7; s+=c; } return s; });
  const gens=k=>{ let c=1; return seq(16,g=>{ if(g) c*=g<=k?2:.7; return c; }); };
  return {id:"exponential",title:"두 배가 되는 시간",sub:"처음엔 느려 보이다가 어느새 확 커지는 성장의 모습이에요.",legend:EX,key:"지수 증가 두 배 시간 로그 눈금 세대 기하급수",
    init:()=>({step:0,g:0,r2:1,g2:5,tg:1,r3:1,td:5,lg:0,tz:0,st:4,gl:8}), enter:S=>{ S.g=0; },
    acts:{gen:S=>{ S.g=Math.min(4,S.g+1); }, rst:S=>{ S.g=0; }},
    goals:[["세대로 그리기",0],["지수 증가 계산",1],["두 배가 되는 시간",2],["처음엔 천천히",3],["로그 눈금",4],["늦으면 따라잡기 어려워요",5],["성장의 한계",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["세대",S.g+"번째",0],["새로 걸린 사람",2**S.g+"명",1],["지금까지",(2**(S.g+1)-1)+"명",1]];
      if(s===1){ const R=RS[S.r2]; return [["R",R,0],["새로 걸린 사람",num(R**S.g2)+"명",1]]; }
      if(s===2){ const R=RS[S.r3], k=Math.log(2)/Math.log(R); return [["두 배 시간",(k*TG[S.tg]).toFixed(1)+"일",1],["세대 간격",TG[S.tg]+"일",0]]; }
      if(s===3) return [["60일째 하루",big(2**(60/S.td))+"명",1],["두 배 시간",S.td+"일",0]];
      if(s===4) return [["눈금",S.lg?"로그":"보통",1],["두 배 시간",[3,6][S.tz]+"일",0]];
      if(s===5) return [["대책 시작",S.st*5+"일째",0],["모두 합쳐",big(tot(S.st))+"명",1]];
      return [["세대",S.gl,0],["필요한 사람",num(2**S.gl)+"명",1],["마을","1,000명",0]]; },
    steps:[
      {n:"세대 그리기",k:"직접 해보기",h:"한 명이 둘에게, 그 둘이 넷에게",
       b:`<p>R이 2라서 걸린 사람은 모두 두 명에게 옮겨요. 세대 단추를 눌러 사슬이 어떻게 퍼지는지 그려 봐요.</p>`,
       c:S=>ctl(act("gen","다음 세대")+act("rst","처음부터",1))+`<p>${S.g===0?"처음 걸린 한 명이에요.":`${S.g}번째 세대에서 새로 걸린 사람은 <b>${2**S.g}명</b>이고, 지금까지 모두 ${2**(S.g+1)-1}명이에요.`}${S.g===4?" 더 가면 그림에 다 담기지 않아요.":""}</p>`,
       r:`한 세대는 ‘걸린 사람이 다음 사람에게 옮기기까지’ 걸리는 시간이에요. 병마다 며칠로 달라요.`,
       scene:S=>{ const g=S.g, B=[], W=[], L=[], bx={}, sp=k=>Math.min(62,360/2**k);
         for(let k=0;k<=g;k++){ for(let i=0;i<2**k;i++){ const x=-260+k*130, y=(i-(2**k-1)/2)*sp(k), b=part("person",`p${k}_${i}`,x,y,{m:k===g?"bad":"green",w:18,d:18,h:34,delay:i*15}); bx[k+","+i]=b; B.push(b); if(k) W.push({...link(bx[(k-1)+","+(i>>1)],b,{at:x-65}),flow:k===g?go2(1.2,"bad",1):null}); }
           L.push({id:"c"+k,x:-260+k*130,y:-(2**k-1)*sp(k)/2-36,z:0,dy:0,text:`${2**k}명`,tone:k===g?"sun":"mute"}); }
         return {B,L,W,V:[[-260,0,0],[260,0,0],[0,-210,0],[0,210,0]]}; }},
      {n:"곱하기",k:"직접 해보기",h:"처음 사람 수 × R의 세대 수 제곱",
       b:`<p>R이 2이면 세대마다 두 배예요. 이걸 식으로 쓰면 처음 사람 수 × R<sup>세대 수</sup>이에요. 처음 1명에서 시작해요.</p>`,
       c:S=>{ const R=RS[S.r2], g=S.g2; return ctl(picks("재생산수 R","r2",RS.map(r=>"R = "+r),S.r2)+range("세대 수","g2",g,0,10,1,g+"세대","0","10"))+`<p>1 × ${R}<sup>${g}</sup> = <b>${num(R**g)}명</b>이에요. 한 세대가 늘 때마다 R배씩 곱해져요.</p>`; },
       scene:S=>{ const R=RS[S.r2], g=S.g2, B=chart(seq(11,i=>i<=g?R**i:0),{sp:46,w:34,d:50,unit:190/R**10,id:"x",min:2,lag:15,tone:i=>i===g?"sun":"acc"}); return {B,L:[above(B[g],num(R**g)+"명",{tone:"sun"})],V:[[0,0,200]]}; }},
      {n:"두 배 시간",k:"직접 해보기",h:"몇 일마다 두 배가 될까요?",
       b:`<p>R을 몇 번 곱하면 2가 될까요? 그 횟수에 세대 간격(날수)을 곱하면 <b>두 배가 되는 시간</b>이에요.</p>`,
       c:S=>{ const R=RS[S.r3], Tg=TG[S.tg], k=Math.log(2)/Math.log(R); return ctl(picks("재생산수 R","r3",RS.map(r=>"R = "+r),S.r3)+picks("세대 간격","tg",TG.map(t=>t+"일"),S.tg))+`<p>R<sup>${k.toFixed(2)}</sup> = 2이니 ${k.toFixed(2)} × ${Tg}일 = <b>${(k*Tg).toFixed(1)}일</b>마다 두 배예요.</p>`; },
       r:`곱하는 횟수는 로그로 구해요(ln2 ÷ lnR). 계산기에 있는 ln 단추로 해 볼 수 있어요.`,
       scene:S=>{ const R=RS[S.r3], Tg=TG[S.tg], td=Math.log(2)/Math.log(R)*Tg, ck=part("clock","ck",-250,0,{w:90,d:90,h:104,t:Math.min(1,td/14)}), a=part("person","a",-50,0,{m:"bad",w:40,d:40,h:60}), b=seq(2,i=>part("person","b"+i,130,(i?1:-1)*70,{m:"bad",w:40,d:40,h:60}));
         return {B:[ck,a,...b],L:[under(ck,`${td.toFixed(1)}일`,{tone:"sun"}),under(a,"환자 1명"),under(b[1],"환자 2명")],W:b.map(x=>({...link(a,x,{at:40}),flow:go2(1.4,"bad",1)})),V:[[-250,0,0],[160,0,0]]}; }},
      {n:"처음엔 천천히",k:"직접 해보기",h:"끝으로 갈수록 확 커져요",legend:"하루 새 환자가 첫날 1명에서 시작한다고 보고 공식으로 계산했어요.",
       b:`<p>두 배 시간을 정하면 60일 동안 하루 새 환자 수가 어떻게 변하는지 볼 수 있어요. 5일마다 막대를 하나씩 그렸어요.</p>`,
       c:S=>ctl(range("두 배가 되는 시간","td",S.td,3,10,1,S.td+"일","3일","10일"))+`<p>30일째 하루 ${big(2**(30/S.td))}명, 60일째 ${big(2**(60/S.td))}명이에요. 마지막 10일에 전체의 약 <b>${Math.round(100*(1-2**(-10/S.td)))}%</b>가 생겨요.</p>`,
       r:`그래서 처음 몇 주는 별일 아닌 것처럼 보여요. 눈에 띌 때는 이미 늦은 경우가 많아요.`,
       scene:S=>{ const v=seq(13,i=>2**(5*i/S.td)), B=chart(v,{sp:44,w:32,d:50,unit:190/v[12],id:"t",min:2,lag:20,tone:i=>i>=10?"bad":"acc"}); return {B,L:[above(B[6],"30일째",{tone:"mute"}),above(B[12],"60일째",{tone:"bad"})],V:[[0,0,200]]}; }},
      {n:"로그 눈금",k:"직접 해보기",h:"눈금을 바꾸면 직선이 돼요",legend:"두 병을 같은 눈금에 그렸어요. 하루 새 환자는 첫날 1명에서 시작해요.",
       b:`<p>한 칸이 같은 양이 아니라 <b>같은 배수</b>인 눈금이 로그 눈금이에요. 두 배씩 늘면 칸도 한 칸씩 올라가요.</p>`,
       c:S=>{ const T=[3,6][S.tz]; return ctl(picks("눈금","lg",["보통 눈금","로그 눈금"],S.lg)+picks("병","tz",["빠른 병 (3일마다 두 배)","느린 병 (6일마다 두 배)"],S.tz))+`<p>${S.lg?`로그 눈금에서는 일정한 비율로 느는 병이 <b>직선</b>이에요. 기울기가 가팔수록 두 배 시간이 짧아요.`:`보통 눈금에서는 ${T===3?"처음에 거의 0처럼 보이다가 끝에서 솟아요.":"느린 병은 같은 60일 동안 거의 보이지 않아요."}`}</p>`; },
       scene:S=>{ const T=[3,6][S.tz], mx=2**20, v=seq(13,i=>2**(5*i/T)), B=chart(v.map(x=>S.lg?Math.log2(x)/20*190:x/mx*190),{sp:44,w:32,d:50,id:"l",min:2,lag:15,tone:()=>S.lg?"violet":"acc"}); return {B,L:[above(B[12],S.lg?"같은 비율로 늘면 같은 높이씩":`60일째 하루 ${big(v[12])}명`,{tone:"sun"})],V:[[0,0,200]]}; }},
      {n:"늦으면",k:"직접 해보기",h:"대책이 늦을수록 훨씬 많아져요",legend:"세대마다 5일, 대책 뒤에는 R이 0.7이라고 보고 계산했어요.",
       b:`<p>5일마다 두 배로 늘던 병에 대책이 생기면 R이 0.7로 내려가요. 대책을 언제 시작하느냐에 따라 모두 몇 명이 걸릴까요?</p>`,
       c:S=>{ const k=S.st, T=tot(k); return ctl(range("대책을 시작하는 날","st",S.st,0,8,1,S.st*5+"일째","처음부터","40일째"))+`<p>${S.st*5}일째에 시작하면 모두 약 <b>${big(T)}명</b>이 걸려요. 5일만 늦춰도 <b>${(tot(k+1)/T).toFixed(1)}배</b>가 돼요.</p>`; },
       r:`대책이 효과를 내려면 시간이 걸려서, 시작이 늦으면 이미 퍼진 사람들 몫까지 더해져요.`,
       scene:S=>{ const v=gens(S.st), B=chart(v,{sp:36,w:26,d:50,unit:190/256,id:"w",min:2,lag:10,tone:i=>i<S.st?"acc":i===S.st?"bad":"sun"}); return {B,L:[above(B[S.st],"대책 시작",{tone:"bad"})],V:[[0,0,200]]}; }},
      {n:"한계",k:"직접 해보기",h:"계속 두 배가 될 수는 없어요",
       b:`<p>마을 사람은 1,000명뿐이에요. 두 배씩 계속 늘면 어느 세대에서 마을 사람 수를 넘을까요? 세대 수를 늘려 봐요.</p>`,
       c:S=>ctl(range("세대 수","gl",S.gl,0,14,1,S.gl+"세대","0","14"))+`<p>2<sup>${S.gl}</sup> = ${num(2**S.gl)}명. ${2**S.gl>1000?"마을 사람 수보다 많아서 있을 수 없는 숫자예요.":"아직은 마을 안이에요."}</p>`,
       r:`사람이 줄어든 만큼 걸리기 쉬운 사람이 줄어서 실제 곡선은 꺾여요. 다음 레슨의 SIR 모형이 이걸 다뤄요.`,
       scene:S=>{ const B=chart(seq(15,i=>i<=S.gl?2**i:0),{sp:38,w:28,d:50,unit:.15,id:"c",min:2,lag:10,tone:i=>2**i>1000?"bad":"acc"}).map(b=>({...b,h:Math.min(b.h,230)})), pop=part("bar","pop",0,-50,{z:150,w:600,d:10,h:2,m:"steel"}); return {B:[...B,pop],L:[{id:"pp",x:-300,y:-50,z:150,dy:-20,text:"마을 1,000명",tone:"mute"}],V:[[0,0,240]]}; }}
    ]};
})();

const SIRMODEL=(()=>{
  const N=1000, B=.3, D=10, I0=10, rd=Math.round;
  const run=memo(days=>{ let s=N-I0,i=I0,r=0; const o=[{s,i,r,ni:0,nr:0}]; for(let t=0;t<days;t++){ const ni=B*s*i/N, nr=i/D; s-=ni; i+=ni-nr; r+=nr; o.push({s,i,r,ni,nr}); } return o; });
  const cells=(s,i)=>{ let b=rd(i/10); if(i>=1&&b<1) b=1; const a=Math.min(rd(s/10),100-b); return "S".repeat(a)+"I".repeat(b)+"R".repeat(100-a-b); };
  const NM={S:"S 걸리기 쉬운",E:"E 잠복",I:"I 걸린",R:"R 나은",V:"V 맞은"};
  const u8=(()=>{ const r=rng(7); return seq(64,()=>r()); })(), mix=seq(64,i=>u8[i]<.19?"I":"S").join(""), clump=seq(64,i=>(i%8<4&&i<24)?"I":"S").join("");
  const AS=[
    ["고르게 섞여요","모형은 마을 사람이 누구와도 같은 확률로 만난다고 봐요.","실제로는 가족, 학교, 직장 안에서 주로 만나서 병이 한곳에 뭉쳐요.",mix,clump],
    ["나으면 안 걸려요","모형은 R칸 사람이 다시는 걸리지 않는다고 봐요.","실제로는 면역이 시간이 지나며 약해지거나 병이 바뀌어 다시 걸리기도 해요.","R".repeat(24)+"S".repeat(40),"R".repeat(12)+"S".repeat(52)],
    ["걸리면 바로 옮겨요","모형은 걸린 사람이 곧바로 옮길 수 있다고 봐요.","실제로는 걸리고도 한동안 옮기지 못하는 기간이 있는 병이 많아요.","I".repeat(12)+"S".repeat(52),"I".repeat(6)+"E".repeat(8)+"S".repeat(50)],
    ["사람은 비슷해요","모형은 모든 사람이 똑같이 걸리고 똑같이 옮긴다고 봐요.","실제로는 나이, 건강, 생활에 따라 걸리기 쉬운 정도가 달라요.",mix,seq(64,i=>u8[i]<.19?"I":u8[i]>.8?"V":"S").join("")]];
  const VAR=[
    ["S → I → R","가장 단순한 세 칸이에요. 이 레슨에서 쓰는 모형이에요.",[["S",-220,0],["I",0,0],["R",220,0]],[[0,1],[1,2]]],
    ["S → E → I → R","걸리고도 아직 못 옮기는 칸(E)을 더했어요. 퍼지기 시작하는 때가 늦어져요.",[["S",-300,0],["E",-100,0],["I",100,0],["R",300,0]],[[0,1],[1,2],[2,3]]],
    ["S → I → R → S","면역이 사라지면 R에서 S로 돌아와요. 유행이 되풀이될 수도 있어요.",[["S",-220,0],["I",0,0],["R",220,0]],[[0,1],[1,2]],1],
    ["백신 칸 더하기","맞은 사람은 S에서 V칸으로 가요. 접종이 많을수록 S에서 I로 가는 길이 줄어요.",[["S",-250,0],["V",0,-130],["I",0,130],["R",250,130]],[[0,1],[0,2],[2,3]]]];
  return {id:"sir",title:"세 칸으로 나눠 보기",sub:"마을 사람을 걸리기 쉬운 사람, 걸린 사람, 나은 사람으로 나눠 세요.",legend:SIM,key:"SIR 모형 감염 회복 칸 모형 가정 한계 SEIR",
    init:()=>({step:0,sd:19,id:1,rd:0,last:"",ci:5,day:0,d5:20,as:0,vr:0}), enter:S=>{ S.sd=19; S.id=1; S.rd=0; S.last=""; S.day=0; },
    acts:{inf:S=>{ if(S.sd>0){ S.sd--; S.id++; S.last="inf"; } }, rec:S=>{ if(S.id>0){ S.id--; S.rd++; S.last="rec"; } }, reset2:S=>{ S.sd=19; S.id=1; S.rd=0; S.last=""; },
      day:S=>{ S.day=Math.min(100,S.day+1); }, run:S=>{ S.day++; if(S.day>=100) return false; }, again:S=>{ S.day=0; }},
    goals:[["세 칸의 이름",0],["칸 사이의 화살표",1],["하루에 옮겨 가는 수",2],["하루씩 따라 하기",3],["사람 수는 그대로",4],["모형의 가정",5],["칸을 늘리기",6]],
    hud:S=>{ const s=S.step; if(s===0) return [["마을","1,000명",0]];
      if(s===1) return [["S",S.sd*50+"명",0],["I",S.id*50+"명",1],["R",S.rd*50+"명",0]];
      if(s===2) return [["S",N-S.ci*100+"명",0],["I",S.ci*100+"명",0],["하루에 새로",(B*(N-S.ci*100)*S.ci*100/N).toFixed(1)+"명",1]];
      if(s===3){ const a=run(100)[S.day]; return [["날짜",S.day+"일",0],["I",rd(a.i)+"명",1],["R",rd(a.r)+"명",0]]; }
      if(s===4){ const a=run(100)[S.d5]; return [["날짜",S.d5+"일",0],["S + I + R","1,000명",1]]; }
      if(s===5) return [["가정",AS[S.as][0],1]]; return [["모형",VAR[S.vr][0],1]]; },
    steps:[
      {n:"세 칸",k:"개념",h:"사람을 세 칸으로 나눠요",legend:EX,
       b:`<p>바람 마을(지어낸 마을) 1,000명을 세 칸으로 나눠요. <b>S</b>는 걸리기 쉬운 사람, <b>I</b>는 걸려서 옮길 수 있는 사람, <b>R</b>은 나아서 다시 안 걸리는 사람이에요.</p>`,
       r:`앞 레슨의 재생산수 R과 글자만 같아요. 여기서 R은 ‘나은 사람’ 칸이에요.`,
       scene:()=>{ const g=[["S",-230,"S".repeat(9)],["I",0,"I".repeat(9)],["R",230,"R".repeat(9)]].map(([k,x,c])=>part("epidemic2Grid","g"+k,x,0,{w:130,d:130,cells:c,cols:3})); return {B:g,L:g.map((b,i)=>under(b,["S 걸리기 쉬운 사람","I 걸린 사람","R 나은 사람"][i],{tone:["mute","bad","ok"][i]})),W:[{...link(g[0],g[1]),arrow:1},{...link(g[1],g[2]),arrow:1}]}; }},
      {n:"화살표",k:"직접 해보기",h:"칸 사이를 사람이 옮겨 가요",legend:"점 하나는 50명이에요.",
       b:`<p>사람은 두 방향으로만 옮겨 가요. 걸리면 S에서 I로, 나으면 I에서 R로요. 단추를 눌러 점을 옮겨 봐요.</p>`,
       c:S=>ctl(act("inf","S → I 감염")+act("rec","I → R 회복",1)+act("reset2","처음으로",1))+`<p>${S.sd*50} + ${S.id*50} + ${S.rd*50} = <b>1,000명</b>. ${S.last?"한 칸에서 줄어든 만큼 다른 칸이 늘었어요.":"감염과 회복을 눌러 보세요."}</p>`,
       scene:S=>{ const cs=[["S",-230,S.sd],["I",0,S.id],["R",230,S.rd]], g=cs.map(([k,x,n])=>part("epidemic2Grid","g"+k,x,0,{w:130,d:130,cells:k.repeat(n),cols:5})); return {B:g,L:g.map((b,i)=>under(b,`${"SIR"[i]} ${cs[i][2]*50}명`,{tone:["mute","bad","ok"][i]})),W:[{...link(g[0],g[1]),arrow:1,flow:S.last==="inf"?go2(1.2,"bad",3):null},{...link(g[1],g[2]),arrow:1,flow:S.last==="rec"?go2(1.2,"green",3):null}]}; }},
      {n:"하루 수",k:"직접 해보기",h:"S와 I가 만나야 옮아요",legend:"나은 사람이 아직 없다고 보고 계산했어요.",
       b:`<p>하루에 새로 걸리는 사람은 <b>0.3 × S × I ÷ 1,000</b>이에요. 걸리기 쉬운 사람과 걸린 사람이 둘 다 있어야 만남이 생겨요.</p>`,
       c:S=>{ const I=S.ci*100, Sx=N-I, n=B*Sx*I/N; return ctl(range("걸린 사람 I","ci",S.ci,1,9,1,I+"명","100명","900명"))+`<p>0.3 × ${num(Sx)} × ${num(I)} ÷ 1,000 = <b>${n.toFixed(1)}명</b>. ${S.ci===5?"S와 I가 비슷할 때 가장 많아요.":S.ci<5?"걸린 사람이 적어서 만날 기회가 적어요.":"걸리기 쉬운 사람이 적어서 옮길 곳이 줄어요."}</p>`; },
       scene:S=>{ const v=seq(9,j=>B*(N-(j+1)*100)*(j+1)*100/N), b=chart(v,{sp:62,w:44,d:56,unit:2.4,id:"h",tone:j=>j+1===S.ci?"sun":"acc"}); return {B:b,L:[above(b[S.ci-1],`하루 ${v[S.ci-1].toFixed(0)}명`,{tone:"sun"}),under(b[0],"I 100명"),under(b[8],"I 900명")],V:[[0,0,200]]}; }},
      {n:"하루씩",k:"직접 해보기",h:"하루씩 직접 계산해 봐요",
       b:`<p>처음 환자 10명으로 시작해요. 하루에 새로 걸리는 사람은 <b>0.3 × S × I ÷ 1,000</b>명, 나는 사람은 <b>I ÷ 10</b>명이에요.</p>`,
       c:S=>{ const a=run(100)[S.day], s=rd(a.s), i=rd(a.i), r=N-s-i; return ctl(act("day","하루 보내기")+playBtn("run","계속 보내기",150)+act("again","처음부터",1))+`<p>${S.day}일째. S ${num(s)} + I ${num(i)} + R ${num(r)} = 1,000명이에요. ${S.day?`새 환자 ${rd(a.ni)}명, 나은 사람 ${rd(a.nr)}명이에요.`:"하루 보내기를 눌러 보세요."}</p>`; },
       r:`I ÷ 10은 평균 10일 앓고 낫는다는 뜻이에요.`,
       scene:S=>{ const a=run(100)[S.day], g=part("epidemic2Grid","gd",-110,0,{w:210,d:210,cells:cells(a.s,a.i),cols:10}), bs=[["S",a.s,"navy",-100],["I",a.i,"bad",0],["R",a.r,"green",100]].map(([k,v,m,y])=>part("bar","b"+k,150,y,{w:60,d:60,h:Math.max(2,v*.18),m,grow:1})); return {B:[g,...bs],L:[under(g,"점 1개 = 10명"),...bs.map((b,i)=>above(b,`${"SIR"[i]} ${num([a.s,a.i,a.r][i])}명`,{tone:["mute","bad","ok"][i]}))],V:[[150,0,200]]}; }},
      {n:"합 확인",k:"직접 해보기",h:"합은 언제나 1,000명이에요",
       b:`<p>날짜를 옮겨 보세요. 칸마다 사람 수는 달라지지만, 모형 안에서 세 칸을 합하면 항상 같아요.</p>`,
       c:S=>{ const a=run(100)[S.d5], s=rd(a.s), i=rd(a.i), r=N-s-i; return ctl(range("날짜","d5",S.d5,0,100,1,S.d5+"일째","0일","100일"))+`<p>${num(s)} + ${num(i)} + ${num(r)} = <b>1,000명</b>이에요. 사람이 칸을 옮겼을 뿐 사라지거나 생기지 않아요.</p>`; },
       r:`실제 마을은 태어나고 이사 가요. 몇 달 안의 짧은 유행에서는 이 변화를 무시해도 되는 경우가 많아요.`,
       scene:S=>{ const a=run(100)[S.d5], v=[a.s,a.i,a.r,N], B=v.map((q,i)=>part("bar","s"+i,-135+i*90,135-i*90,{w:70,d:70,h:Math.max(4,q*.18),m:["navy","bad","green","steel"][i],grow:1,delay:i*25})); return {B,L:B.map((b,i)=>above(b,`${["S","I","R","합"][i]} ${num(i<3?[rd(a.s),rd(a.i),N-rd(a.s)-rd(a.i)][i]:N)}명`,{tone:i===3?"sun":"mute"})),V:[[0,0,200]]}; }},
      {n:"가정",k:"직접 해보기",h:"모형이 가정한 것들",legend:EX,
       b:`<p>모형은 단순해서 쓸모 있지만, 실제와 다른 점도 있어요. 가정을 하나씩 골라 모형과 실제를 견줘 봐요.</p>`,
       c:S=>{ const a=AS[S.as]; return ctl(picks("가정","as",AS.map(x=>x[0]),S.as))+`<p>${a[1]}</p><p>${a[2]}</p>`; },
       scene:S=>{ const a=AS[S.as], L=part("epidemic2Grid","ml",-150,0,{w:200,d:200,cells:a[3],cols:8}), R=part("epidemic2Grid","mr",150,0,{w:200,d:200,cells:a[4],cols:8}); return {B:[L,R],L:[under(L,"모형 속 마을",{tone:"sun"}),under(R,"실제 모습",{tone:"sun"})]}; }},
      {n:"칸 늘리기",k:"직접 해보기",h:"필요하면 칸을 더해요",legend:EX,
       b:`<p>한계는 칸을 더해서 줄여 가요. 모형을 고르면 칸과 화살표가 어떻게 바뀌는지 봐요.</p>`,
       c:S=>ctl(picks("모형","vr",VAR.map(v=>v[0]),S.vr))+`<p>${VAR[S.vr][1]}</p>`,
       r:`칸이 많을수록 현실에 가까워지지만, 정해야 할 숫자도 늘어서 추정이 어려워져요.`,
       scene:S=>{ const v=VAR[S.vr], B=v[2].map(([k,x,y])=>part("epidemic2Grid","v"+k,x,y,{w:100,d:100,cells:k.repeat(4),cols:2})), W=v[3].map(([a,b])=>({...link(B[a],B[b]),arrow:1,flow:go2(1.6,"bad",1)}));
         if(v[4]) W.push({p:[[220,75,2],[220,140,2],[-220,140,2],[-220,75,2]],arrow:1,tone:"road",flow:go2(2.4,"sun",2)}); return {B,L:B.map((b,i)=>under(b,NM[v[2][i][0]],{tone:"mute"})),W,V:[[0,140,0]]}; }}
    ]};
})();

const SIRSIM=(()=>{
  const N=1000, LIM=150, U=.36, rd=Math.round;
  const run=memo((b,D,i0,f=100,st=0,lf=999,days=160)=>{ let s=N-i0,i=i0,r=0; const o=[{s,i,r}]; for(let t=0;t<days;t++){ const k=t>=st&&t<lf?f/100:1, ni=b/100*k*s*i/N, nr=i/D; s-=ni; i+=ni-nr; r+=nr; o.push({s,i,r}); } const a=o.map(x=>x.i), peak=Math.max(...a), pd=a.indexOf(peak); return {o,a,peak,pd,fin:N-o.at(-1).s,s:o.at(-1).s}; });
  const base=()=>run(30,10,5), SC=[25,35,50], HF=[[100,"그대로"],[50,"절반"],[25,"4분의 1"]], I0S=[1,5,20,100];
  const curve=(a,o={})=>chart(seq(40,k=>2*k<=(o.day??999)?a[2*k]:0),{y:o.y||0,sp:15,w:11,d:34,unit:U,id:o.id||"c",min:1,lag:6,tone:o.tone});
  const R0v=b=>fmtR(b/10);
  const fmtR=v=>String(Math.round(v*10)/10);
  const k2=pd=>Math.min(39,Math.round(pd/2));
  return {id:"sirsim",title:"퍼지고 줄어드는 모의실험",sub:"날마다 세 칸을 계산해서, 병이 퍼지고 줄어드는 곡선을 그려요.",legend:SIM,key:"SIR 모의실험 곡선 정점 전파율 회복 기간 납작하게 병상",
    init:()=>({step:0,day:0,bi:30,dd:10,sc:1,b5:20,hf:1,cu:0,i8:1}), enter:S=>{ S.day=0; },
    acts:{run:S=>{ if(S.day>=80) return false; S.day++; if(S.day>=80) return false; }, again:S=>{ S.day=0; }},
    goals:[["날마다 계산한 곡선",0],["전파율이 바꾸는 모양",1],["회복 기간이 바꾸는 모양",2],["정점의 시기와 높이",3],["끝난 뒤 남는 사람",4],["전파율을 반으로",5],["한도 아래로 낮추기",6],["시작 인원의 영향",7]],
    hud:S=>{ const s=S.step; if(s===0) return [["날짜",S.day+"일",0],["아픈 사람",num(base().a[S.day])+"명",1]];
      if(s===1){ const a=run(S.bi,10,5); return [["R0",R0v(S.bi),1],["정점",num(a.peak)+"명",1]]; }
      if(s===2){ const a=run(20,S.dd,5); return [["R0",fmtR(.2*S.dd),1],["정점",num(a.peak)+"명",1]]; }
      if(s===3){ const a=run(SC[S.sc],10,5); return [["정점 날",a.pd+"일째",1],["정점 높이",num(a.peak)+"명",1]]; }
      if(s===4){ const a=run(S.b5,10,5,100,0,999,300); return [["R0",R0v(S.b5),0],["안 걸린 사람",num(a.s)+"명",1]]; }
      if(s===5){ const a=run(40*HF[S.hf][0]/100,10,5,100,0,999,300); return [["정점",num(a.peak)+"명",1],["끝까지 걸린 사람",num(a.fin)+"명",1]]; }
      if(s===6){ const a=run(Math.round(40*(100-S.cu)/100),10,5), n=a.a.filter(x=>x>LIM).length; return [["정점",num(a.peak)+"명",1],["한도 넘은 날",n+"일",n?1:0]]; }
      const a=run(30,10,I0S[S.i8]); return [["처음 환자",I0S[S.i8]+"명",0],["정점 날",a.pd+"일째",1]]; },
    steps:[
      {n:"곡선 그리기",k:"직접 해보기",h:"날마다 계산해 곡선을 그려요",auto:["run",110],
       b:`<p>바람 마을 1,000명 중 5명이 처음 걸렸어요. 날마다 새 감염과 회복을 계산해서 아픈 사람 수를 2일마다 막대로 쌓아 가요.</p>`,
       c:S=>{ const a=base(), d=S.day; return ctl(playBtn("run","다시 재생",110)+act("again","처음부터",1))+`<p>${d}일째, 아픈 사람은 <b>${num(a.a[d])}명</b>이에요. ${!d?"재생을 눌러 보세요.":d<a.pd?"아직 늘고 있어요.":d<=a.pd+1?"가장 많은 때가 지나는 중이에요.":"이제 줄고 있어요."}</p>`; },
       scene:S=>{ const a=base(), B=curve(a.a,{day:S.day,tone:i=>2*i===S.day?"sun":"acc"}); return {B,L:[above(B[Math.min(39,Math.floor(S.day/2))],"오늘",{tone:"sun"})],V:[[0,0,200]]}; }},
      {n:"전파율",k:"직접 해보기",h:"전파율이 곡선을 바꿔요",
       b:`<p><b>전파율</b>은 걸린 사람 한 명이 걸리기 쉬운 사람에게 하루에 옮기는 정도예요. 회복은 10일로 두고 R0 = 전파율 × 10으로 어림해요.</p>`,
       c:S=>{ const a=run(S.bi,10,5), R=S.bi/10; return ctl(range("전파율(하루)","bi",S.bi,10,60,2,(S.bi/100).toFixed(2),"0.10","0.60"))+`<p>R0 = ${(S.bi/100).toFixed(2)} × 10 = <b>${fmtR(R)}</b>. ${R<=1?"1 이하라서 거의 퍼지지 못하고 줄기만 해요.":`정점은 ${a.pd}일째 아픈 사람 <b>${num(a.peak)}명</b>이에요.`}</p>`; },
       scene:S=>{ const a=run(S.bi,10,5), B=curve(a.a,{tone:i=>i===k2(a.pd)?"sun":"acc"}); return {B,L:[above(B[k2(a.pd)],`${a.pd}일째 ${num(a.peak)}명`,{tone:"sun"})],V:[[0,0,200]]}; }},
      {n:"회복 기간",k:"직접 해보기",h:"오래 앓을수록 더 퍼져요",
       b:`<p>이번에는 전파율을 0.20으로 두고 <b>회복 기간</b>을 바꿔요. 오래 앓으면 그만큼 오래 옮길 수 있어요.</p>`,
       c:S=>{ const a=run(20,S.dd,5), R=.2*S.dd; return ctl(range("회복 기간","dd",S.dd,3,15,1,S.dd+"일","3일","15일"))+`<p>R0 = 0.20 × ${S.dd} = <b>${fmtR(R)}</b>. ${R<=1?"R0가 1 이하라서 퍼지지 못해요.":`정점은 ${a.pd}일째 ${num(a.peak)}명이에요.`}</p>`; },
       r:`빨리 낫게 하거나, 아픈 사람이 일찍 격리해 ‘옮길 수 있는 기간’을 줄여도 같은 효과가 나요.`,
       scene:S=>{ const a=run(20,S.dd,5), B=curve(a.a,{tone:i=>i===k2(a.pd)?"sun":"violet"}); return {B,L:[above(B[k2(a.pd)],`${a.pd}일째 ${num(a.peak)}명`,{tone:"sun"})],V:[[0,0,200]]}; }},
      {n:"정점",k:"직접 해보기",h:"정점은 언제, 얼마나 높을까요?",
       b:`<p>가장 많은 사람이 동시에 아픈 때가 <b>정점</b>이에요. 전파율 세 가지를 견줘서 정점이 언제 오고 얼마나 높은지 봐요.</p>`,
       c:S=>{ const a=run(SC[S.sc],10,5); return ctl(picks("전파율","sc",SC.map(b=>(b/100).toFixed(2)),S.sc))+`<p>R0 ${fmtR(SC[S.sc]/10)}: 정점은 <b>${a.pd}일째</b>, 그때 아픈 사람은 <b>${num(a.peak)}명</b>이에요. R0가 클수록 정점이 빨리, 높게 와요.</p>`; },
       scene:S=>{ const a=run(SC[S.sc],10,5), k=k2(a.pd), B=curve(a.a,{tone:i=>i<k?"acc":i===k?"sun":"steel"}); return {B,L:[above(B[k],`정점 ${a.pd}일째`,{tone:"sun"})],V:[[0,0,200]]}; }},
      {n:"남는 사람",k:"직접 해보기",h:"끝나도 안 걸린 사람이 남아요",legend:"점 하나는 10명이에요. 300일까지 계산했어요.",
       b:`<p>병이 끝날 때까지 모두가 걸릴까요? R0를 바꿔 끝난 뒤 한 번도 안 걸린 사람이 얼마나 남는지 봐요.</p>`,
       c:S=>{ const a=run(S.b5,10,5,100,0,999,300), R=S.b5/10; return ctl(range("R0 (회복 10일)","b5",S.b5,10,60,2,fmtR(R),"1.0","6.0"))+`<p>끝났을 때 <b>${num(a.s)}명</b>은 한 번도 안 걸렸어요. ${R<=1?"거의 퍼지지 않았어요.":"걸릴 사람이 줄어서 병이 저절로 멈추기 때문이에요."}</p>`; },
       scene:S=>{ const a=run(S.b5,10,5,100,0,999,300), sc=rd(a.s/10), g=part("epidemic2Grid","gf",-100,0,{w:230,d:230,cells:"S".repeat(sc)+"R".repeat(100-sc),cols:10}), b1=part("bar","bs",150,-60,{w:60,d:60,h:Math.max(2,a.s*.18),m:"navy",grow:1}), b2=part("bar","br",150,60,{w:60,d:60,h:Math.max(2,(N-a.s)*.18),m:"green",grow:1});
         return {B:[g,b1,b2],L:[under(g,"파랑은 안 걸린 사람",{dy:175}),above(b1,`안 걸림 ${num(a.s)}명`,{tone:"mute"}),above(b2,`걸렸다 나음 ${num(N-a.s)}명`,{tone:"ok"})],V:[[150,0,200]]}; }},
      {n:"반으로",k:"직접 해보기",h:"전파율을 반으로 줄이면?",
       b:`<p>원래 전파율은 0.40이에요(R0 4). 위 줄은 원래, 아래 줄은 전파율을 줄인 곡선이에요. 같은 눈금으로 견줘 봐요.</p>`,
       c:S=>{ const a=run(40,10,5,100,0,999,300), b=run(40*HF[S.hf][0]/100,10,5,100,0,999,300); return ctl(picks("전파율을","hf",HF.map(h=>h[1]),S.hf))+`<p>정점 ${num(a.peak)}명 → <b>${num(b.peak)}명</b>, 정점 날 ${a.pd}일 → ${b.pd}일, 끝까지 걸린 사람 ${num(a.fin)}명 → ${num(b.fin)}명이에요.</p>`; },
       r:`전파율을 반으로 줄이면 정점은 크게 낮아지고 늦어져요. 그 시간에 병원이 준비할 수 있어요.`,
       scene:S=>{ const a=run(40,10,5), b=run(40*HF[S.hf][0]/100,10,5), A=curve(a.a,{y:-90,id:"a",tone:()=>"steel"}), C=curve(b.a,{y:90,id:"b",tone:i=>i===k2(b.pd)?"sun":"acc"}); return {B:[...A,...C],L:[above(A[0],`원래 정점 ${num(a.peak)}명`,{tone:"mute",dy:-40}),above(C[0],`정점 ${num(b.peak)}명`,{tone:"sun",dy:-40})],V:[[0,0,200]]}; }},
      {n:"납작하게",k:"직접 해보기",h:"병원 한도 아래로 낮춰요",
       b:`<p>아픈 사람의 10%가 병원에 가고 병상이 15개라면, 한꺼번에 아픈 사람은 <b>150명</b> 아래여야 해요. 전파율을 얼마나 낮춰야 할까요?</p>`,
       c:S=>{ const a=run(Math.round(40*(100-S.cu)/100),10,5,100,0,999,300), n=a.a.filter(x=>x>LIM).length; return ctl(range("전파율을 줄이는 정도","cu",S.cu,0,70,5,S.cu+"%","0%","70%"))+`<p>정점 ${num(a.peak)}명. ${a.peak>LIM?`한도를 넘는 날이 <b>${n}일</b>이에요.`:"<b>한도 안에 들어와요.</b>"} 대신 끝까지 걸린 사람은 ${num(a.fin)}명이에요.</p>`; },
       r:`곡선을 납작하게 만들면 더 오래 이어지지만, 한꺼번에 몰리지 않아 병원이 버틸 수 있어요.`,
       scene:S=>{ const a=run(Math.round(40*(100-S.cu)/100),10,5), B=curve(a.a,{tone:i=>a.a[2*i]>LIM?"bad":"acc"}), lm=part("bar","lim",0,-55,{z:LIM*U,w:600,d:10,h:2,m:"bad"}); return {B:[...B,lm],L:[{id:"lm",x:-300,y:-55,z:LIM*U,dy:-20,text:"병원 한도 150명",tone:"bad"}],V:[[0,0,200]]}; }},
      {n:"처음 인원",k:"직접 해보기",h:"처음 몇 명이 시작했느냐에 따라",
       b:`<p>전파율 0.30, 회복 10일(R0 3)로 두고 처음 걸린 사람 수만 바꿔요. 정점이 오는 때와 높이는 어떻게 달라질까요?</p>`,
       c:S=>{ const a=run(30,10,I0S[S.i8]); return ctl(picks("처음 환자","i8",I0S.map(n=>n+"명"),S.i8))+`<p>정점은 <b>${a.pd}일째</b>, 높이는 ${num(a.peak)}명이에요. 시작이 클수록 정점이 일찍 오고, 높이는 크게 달라지지 않아요.</p>`; },
       r:`처음에 몇 명이었는지는 알기 어려워요. 곡선이 늦게 보인다고 병이 약하다고 단정할 수 없어요.`,
       scene:S=>{ const a=run(30,10,I0S[S.i8]), B=curve(a.a,{tone:i=>i===k2(a.pd)?"sun":"acc"}); return {B,L:[above(B[k2(a.pd)],`${a.pd}일째 ${num(a.peak)}명`,{tone:"sun"})],V:[[0,0,200]]}; }}
    ]};
})();

const HERD=(()=>{
  const RZ=[2,3,5,12], th=r=>1-1/r, p0=v=>Math.round(v*100)+"%";
  const rank=(()=>{ const r=rng(11), u=seq(100,()=>r()), o=seq(100,i=>i).sort((a,b)=>u[a]-u[b]), k=Array(100); o.forEach((c,i)=>k[c]=i); return k; })();
  const scat=(k,a,b)=>seq(100,i=>rank[i]<k?a:b).join("");
  const sprinkle=(c,n)=>{ let m=0; return [...c].map(x=>x==="S"&&m<n?(m++,"I"):x).join(""); };
  const rand=memo(sd=>{ const r=rng(sd*77+5); return seq(100,()=>r()); });
  const spread=memo((sd,im)=>{ const u=rand(sd), imm=u.map((v,i)=>i!==55&&v<im/100), seen=Array(100).fill(0), q=[55]; seen[55]=1;
    while(q.length){ const c=q.pop(), x=c%10, y=Math.floor(c/10); for(let dx=-1;dx<=1;dx++) for(let dy=-1;dy<=1;dy++){ const nx=x+dx, ny=y+dy; if(nx<0||ny<0||nx>9||ny>9) continue; const n=ny*10+nx; if(!seen[n]&&!imm[n]){ seen[n]=1; q.push(n); } } }
    return {cells:seq(100,i=>imm[i]?"R":seen[i]?"I":"S").join(""),nI:seen.reduce((a,b)=>a+b),nR:imm.filter(Boolean).length}; });
  const N=1000, EF=.95, VIL=[["바람 마을",96],["냇가 마을",84],["산골 마을",62],["장터 마을",91]], R5=[2,5,12], R4=[3,5,12], P6=[0,40,67,80];
  const wave=memo(p=>{ let r=N*p/100, i=10, s=N-r-i; const s0=s, a=[i]; for(let t=0;t<160;t++){ const ni=.3*s*i/N, nr=i/10; s-=ni; i+=ni-nr; r+=nr; a.push(i); } return {a,tot:10+s0-s,s0}; });
  const MY=[["문턱을 넘으면 병이 없어질까요?","아니요. 문턱은 ‘퍼지는 속도가 멈추는 선’이에요.","이미 걸린 사람과 드문 새 환자는 한동안 남을 수 있어요.",sprinkle(scat(67,"R","S"),5),sprinkle(scat(67,"R","S"),1),"문턱 직후","시간이 지나면"],
    ["맞을 수 없는 사람은요?","아기나 면역이 약한 사람은 맞기 어려워요.","둘레 사람이 많이 맞아야 이들이 보호돼요.",scat(92,"V","S"),sprinkle(scat(50,"V","S"),6),"접종률이 높은 마을","접종률이 낮은 마을"],
    ["평균만 높으면 될까요?","아니요. 접종률이 낮은 한 곳에서 시작해 퍼질 수 있어요.","평균보다 가장 낮은 곳을 살펴봐요.",seq(100,i=>i%10>=7&&i>=70?(i===85?"I":"S"):"V").join(""),seq(100,i=>i%10>=6&&i>=60?"I":"V").join(""),"평균은 높은 마을","낮은 한 곳에서 퍼져요"],
    ["문턱은 늘 똑같을까요?","아니요. 병, 시기, 장소, 생활에 따라 R0가 달라요.","그래서 문턱도 달라져요.",scat(67,"V","S"),scat(80,"V","S"),"R0 3인 곳은 67%","R0 5인 곳은 80%"]];
  return {id:"herd",title:"많은 사람이 막으면",sub:"면역이 있는 사람이 많으면 아직 약한 사람도 함께 보호돼요.",legend:EX,key:"집단 면역 문턱 백신 접종률 효과 R0 1-1/R0 오해",
    init:()=>({step:0,im:30,sd:1,rz:1,z3:1,r4:0,ef:90,r5:1,p6:2,my:0}),
    acts:{again:S=>{ S.sd++; }},
    goals:[["둘러싸서 보호하기",0],["문턱 계산",1],["병과 백신의 비용",2],["백신 효과를 고려해요",3],["마을마다 다른 접종률",4],["문턱을 넘어도 끝은 아니에요",5],["한계와 오해",6]],
    hud:S=>{ const s=S.step; if(s===0){ const a=spread(S.sd,S.im); return [["면역",S.im+"%",0],["걸린 사람",a.nI+"명",1]]; }
      if(s===1) return [["R0",RZ[S.rz],0],["문턱",p0(th(RZ[S.rz])),1]];
      if(s===2) return [["R0",RZ[S.z3],0],["필요한 면역",num(th(RZ[S.z3])*1000)+"명",1]];
      if(s===3){ const t=th(R4[S.r4]); return [["문턱",p0(t),0],["필요 접종률",p0(t/(S.ef/100)),1]]; }
      if(s===4){ const need=th(R5[S.r5])/EF; return [["필요 접종률",p0(need),1],["평균 접종률",p0(VIL.reduce((a,v)=>a+v[1],0)/400),0]]; }
      if(s===5){ const w=wave(P6[S.p6]); return [["시작 면역",P6[S.p6]+"%",0],["걸린 사람 합계",num(w.tot)+"명",1]]; }
      return [["질문",S.my+1+" / 4",1]]; },
    steps:[
      {n:"둘러싸기",k:"직접 해보기",h:"면역이 많으면 둘레가 막혀요",legend:"이웃 여덟 칸하고만 만나는 단순한 격자 모형이에요. 면역은 무작위로 뿌렸어요.",
       b:`<p>가운데 한 명이 처음 걸렸어요. 초록은 면역이 있는 사람, 파랑은 걸리기 쉬운 사람이에요. 면역이 많으면 병은 어디까지 퍼질까요?</p>`,
       c:S=>{ const a=spread(S.sd,S.im), nS=100-a.nI-a.nR; return ctl(range("면역이 있는 사람","im",S.im,0,90,10,S.im+"%","0%","90%")+act("again","다시 뿌리기",1))+`<p>한 명에서 시작해 <b>${a.nI}명</b>이 걸렸어요. ${nS?`면역이 없어도 둘러싸여서 안 걸린 사람이 ${nS}명 있어요.`:"걸리기 쉬운 사람이 모두 걸렸어요."}</p>`; },
       r:`면역이 많은 사람 덕분에 면역 없는 사람도 걸리지 않는 것이 집단 면역이에요.`,
       scene:S=>{ const a=spread(S.sd,S.im), g=part("epidemic2Grid","gh",-80,0,{w:260,d:260,cells:a.cells,cols:10}), b=part("bar","bi",210,0,{w:60,d:60,h:Math.max(2,a.nI*1.8),m:"bad",grow:1}); return {B:[g,b],L:[under(g,"초록 면역 · 빨강 걸림"),above(b,`걸린 ${a.nI}명`,{tone:"bad"})],V:[[210,0,190]]}; }},
      {n:"문턱 계산",k:"직접 해보기",h:"문턱 = 1 − 1/R0",
       b:`<p>면역이 몇 %를 넘으면 병이 퍼지지 못할까요? 그 선이 <b>집단 면역 문턱</b>이고 <b>1 − 1/R0</b>로 계산해요. R0 값은 모두 예시예요.</p>`,
       c:S=>{ const R=RZ[S.rz], t=th(R); return ctl(picks("R0 (예시)","rz",RZ.map(r=>String(r)),S.rz))+`<p>1 − 1/${R} = <b>${p0(t)}</b>이에요. 100명 중 ${Math.round(t*100)}명이 면역이면 병이 늘지 못해요.</p>`; },
       r:`R0가 클수록 문턱이 100%에 가까워져요. 면역이 있으면 새로 걸릴 사람이 줄어서 R0 × (1 − 면역 비율)이 1보다 작아져요.`,
       scene:S=>{ const t=th(RZ[S.rz]), g=part("epidemic2Grid","gt",-120,0,{w:210,d:210,cells:scat(Math.round(t*100),"R","S"),cols:10}), b=chart(RZ.map(th),{x:80,sp:62,w:44,d:56,unit:190,id:"t",tone:i=>i===S.rz?"sun":"acc"}); return {B:[g,...b],L:[under(g,"초록이 면역이에요"),above(b[S.rz],p0(t),{tone:"sun"}),...b.map((x,i)=>under(x,String(RZ[i]),{tone:"mute"}))],V:[[0,0,200]]}; }},
      {n:"병과 백신",k:"직접 해보기",h:"문턱까지 가는 두 길",
       b:`<p>마을 1,000명이 문턱까지 면역을 얻는 길은 둘이에요. 병에 걸렸다 나아서 얻거나, 백신으로 얻어요.</p>`,
       c:S=>{ const R=RZ[S.z3], n=th(R)*1000; return ctl(picks("R0 (예시)","z3",RZ.map(r=>String(r)),S.z3))+`<p>문턱까지 약 <b>${num(n)}명</b>이 면역이어야 해요. 병으로 얻으려면 그만큼이 앓아야 하고, 백신은 앓지 않고 가요.</p>`; },
       r:`퍼지는 동안 사람들이 문턱을 넘어서까지 걸리는 일이 많아서, 실제로 앓는 사람은 더 늘어요.`,
       scene:S=>{ const k=Math.round(th(RZ[S.z3])*100), a=part("epidemic2Grid","ga",-150,0,{w:200,d:200,cells:scat(k,"I","S"),cols:10}), b=part("epidemic2Grid","gb",150,0,{w:200,d:200,cells:scat(k,"V","S"),cols:10}); return {B:[a,b],L:[under(a,"병에 걸려서 얻기",{tone:"bad"}),under(b,"백신으로 얻기",{tone:"sun"})]}; }},
      {n:"백신 효과",k:"직접 해보기",h:"효과가 100%가 아니면?",
       b:`<p>백신이 모든 사람을 막지는 않아요. 효과가 낮으면 더 많이 맞아야 해요. <b>필요 접종률 = 문턱 ÷ 효과</b>예요.</p>`,
       c:S=>{ const R=R4[S.r4], t=th(R), need=t/(S.ef/100); return ctl(picks("R0 (예시)","r4",R4.map(r=>String(r)),S.r4)+range("백신 효과","ef",S.ef,50,100,5,S.ef+"%","50%","100%"))+`<p>${p0(t)} ÷ ${S.ef}% = <b>${p0(need)}</b>. ${need>1?"100%를 넘어서 접종만으로는 부족해요.":"효과가 낮을수록 더 많이 맞아야 해요."}</p>`; },
       scene:S=>{ const t=th(R4[S.r4]), need=t/(S.ef/100), g=part("epidemic2Grid","gv",-140,0,{w:200,d:200,cells:scat(Math.min(100,Math.round(need*100)),"V","S"),cols:10}), b=chart([t,need],{x:90,sp:80,w:56,d:56,unit:100,id:"v",tone:i=>i?(need>1?"bad":"violet"):"steel"}), full=part("bar","full",130,-55,{z:100,w:200,d:10,h:2,m:"steel"}); return {B:[g,...b,full],L:[under(g,"보라가 접종한 사람"),under(b[0],"문턱",{tone:"mute"}),above(b[1],p0(need),{tone:need>1?"bad":"sun"}),{id:"fl",x:265,y:-55,z:100,dy:-34,text:"100%",tone:"mute"}],V:[[0,0,220]]}; }},
      {n:"마을마다",k:"직접 해보기",h:"마을마다 접종률이 달라요",legend:"마을과 접종률은 지어낸 예시예요. 백신 효과는 95%로 두었어요.",
       b:`<p>평균이 높아도 접종률이 낮은 마을은 불씨가 될 수 있어요. 병을 고르면 필요한 접종률 기준이 달라져요.</p>`,
       c:S=>{ const R=R5[S.r5], need=th(R)/EF, low=VIL.filter(v=>v[1]/100<need).length; return ctl(picks("R0 (예시)","r5",R5.map(r=>String(r)),S.r5))+`<p>필요한 접종률은 약 <b>${p0(need)}</b>이에요. 평균은 ${p0(VIL.reduce((a,v)=>a+v[1],0)/400)}지만 ${low?`기준에 못 미친 마을이 <b>${low}곳</b>이에요.`:"네 마을 모두 기준을 넘었어요."}</p>`; },
       scene:S=>{ const need=th(R5[S.r5])/EF, B=VIL.map(([n,c],i)=>part("epidemic2Grid","v"+i,-270+i*180,0,{w:110,d:110,cells:seq(25,j=>(j*7)%25<Math.round(c/4)?"V":"S").join(""),cols:5}));
         return {B,L:[...B.map((b,i)=>under(b,`${VIL[i][0]} ${VIL[i][1]}%`,{tone:"mute"})),...B.map((b,i)=>above(b,VIL[i][1]/100>=need?"충분해요":"모자라요",{tone:VIL[i][1]/100>=need?"ok":"bad"}))]}; }},
      {n:"넘어도",k:"직접 해보기",h:"문턱을 넘는다고 끝은 아니에요",legend:SIM,
       b:`<p>R0 3인 병(문턱 67%)에 이미 10명이 아파요. 시작할 때 면역이 있는 사람 비율에 따라 이번 유행에서 모두 몇 명이 걸릴까요?</p>`,
       c:S=>{ const p=P6[S.p6], w=wave(p), R=3*w.s0/N; return ctl(picks("시작할 때 면역","p6",P6.map(p=>p+"%"),S.p6))+`<p>모두 <b>${num(w.tot)}명</b>이 걸려요. ${p===0?`문턱 67%를 한참 넘어 ${Math.round(w.tot/10)}%가 걸리고 나서야 멈춰요.`:R>1?"아직 문턱 아래라 유행이 커져요.":"문턱 위라 처음부터 줄지만, 이미 아픈 사람 때문에 조금 더 걸려요."}</p>`; },
       r:`퍼지는 동안 계속 옮겨서, 문턱에서 딱 멈추지 않고 넘어가요. 그래서 미리 맞아 두는 게 중요해요.`,
       scene:S=>{ const w=wave(P6[S.p6]), B=chart(seq(40,k=>w.a[4*k]),{sp:15,w:11,d:34,unit:.55,id:"w",min:1,lag:6,tone:i=>i===Math.round(w.a.indexOf(Math.max(...w.a))/4)?"sun":"acc"}); return {B,L:[{id:"nn",x:0,y:60,z:0,dy:30,text:"160일 동안 아픈 사람 (4일마다)",tone:"mute"}],V:[[0,0,200]]}; }},
      {n:"한계와 오해",k:"직접 해보기",h:"집단 면역을 둘러싼 오해",legend:EX,
       b:`<p>집단 면역은 쉽게 오해돼요. 질문을 하나씩 골라 답과 그림을 봐요.</p>`,
       c:S=>{ const m=MY[S.my]; return ctl(picks("질문","my",["문턱 뒤","못 맞는 사람","평균","늘 같을까"],S.my))+`<p><b>${m[0]}</b> ${m[1]}</p><p>${m[2]}</p>`; },
       scene:S=>{ const m=MY[S.my], a=part("epidemic2Grid","ma",-150,0,{w:200,d:200,cells:m[3],cols:10}), b=part("epidemic2Grid","mb",150,0,{w:200,d:200,cells:m[4],cols:10}); return {B:[a,b],L:[under(a,m[5],{tone:"sun"}),under(b,m[6],{tone:"sun"})]}; }}
    ]};
})();

const RT=(()=>{
  const N=1000, U=.36, fmt=v=>String(Math.round(v*100)/100);
  const run=memo((b,D,i0,f=100,st=0,lf=999,days=160)=>{ let s=N-i0,i=i0,r=0; const o=[{s,i,r}]; for(let t=0;t<days;t++){ const k=t>=st&&t<lf?f/100:1, ni=b/100*k*s*i/N, nr=i/D; s-=ni; i+=ni-nr; r+=nr; o.push({s,i,r}); } const a=o.map(x=>x.i), peak=Math.max(...a); return {o,a,peak,pd:a.indexOf(peak),fin:N-o.at(-1).s}; });
  const rt=t=>3*run(30,10,5).o[t].s/N;
  const rank=(()=>{ const r=rng(21), u=seq(100,()=>r()), o=seq(100,i=>i).sort((a,b)=>u[a]-u[b]), k=Array(100); o.forEach((c,i)=>k[c]=i); return k; })();
  const MS=[["손 씻기",.9,1],["마스크",.7,1],["환기",.75,1],["모임 줄이기",.6,3],["학교 쉬기",.65,4]], R4=3.5;
  const ev=m=>{ let R=R4, c=0; MS.forEach((x,i)=>{ if(m>>i&1){ R*=x[1]; c+=x[2]; } }); return {R,c}; };
  const BEST=(()=>{ let b=null; for(let m=0;m<32;m++){ const e=ev(m); if(e.R<1&&(!b||e.c<b.c)) b={c:e.c,m}; } return b; })();
  const ST=[10,20,30,40], LV=[["대책 없음",100],["약하게",60],["중간",40],["강하게",20]], LF=[["풀지 않음",999],["40일째 풀기",40],["60일째 풀기",60],["90일째 풀기",90]];
  const curve=(a,o={})=>chart(seq(40,k=>a[(o.every||2)*k]),{y:o.y||0,sp:15,w:11,d:34,unit:U,id:o.id||"c",min:1,lag:6,tone:o.tone});
  return {id:"rt",title:"대책이 숫자를 바꾸는 법",sub:"R은 가만히 있지 않아요. 면역과 대책이 R을 바꾸고, 곡선도 바꿔요.",legend:SIM,key:"실효 재생산수 Rt 거리 두기 마스크 환기 대책 시기 두 번째 물결",
    init:()=>({step:0,dy:10,r2:1,im:0,dist:0,mask:0,vent:0,m:0,s5:1,l6:1,l7:1}), enter:S=>{ S.m=0; },
    acts:Object.fromEntries(MS.map((_,i)=>["t"+i,S=>{ S.m^=1<<i; }])),
    goals:[["시간에 따라 변하는 R",0],["면역이 R을 줄여요",1],["대책이 R을 만들어요",2],["R을 1 아래로",3],["일찍 vs 늦게",4],["대책을 풀 때",5],["부담과 효과",6]],
    hud:S=>{ const s=S.step; if(s===0){ const a=run(30,10,5).o[S.dy]; return [["R",rt(S.dy).toFixed(2),1],["아픈 사람",num(a.i)+"명",0]]; }
      if(s===1){ const R=[2,3,5][S.r2]; return [["R0",R,0],["R",fmt(R*(1-S.im/100)),1]]; }
      if(s===2){ const R=8*(1-S.dist/100)*.075*(1-S.mask/100)*(1-S.vent/100)*5; return [["R",fmt(R),1]]; }
      if(s===3){ const e=ev(S.m); return [["R",fmt(e.R),1],["부담",e.c+"점",0]]; }
      if(s===4){ const a=run(30,10,5,30,ST[S.s5]); return [["대책 시작",ST[S.s5]+"일째",0],["모두 걸린",num(a.fin)+"명",1]]; }
      if(s===5){ const a=run(30,10,5,30,15,LF[S.l6][1]); return [["대책 푸는 날",LF[S.l6][1]>900?"없음":LF[S.l6][1]+"일째",0],["최고 아픈 수",num(a.peak)+"명",1]]; }
      const a=run(30,10,5,LV[S.l7][1],10); return [["걸린 사람",num(a.fin)+"명",1],["부담",(100-LV[S.l7][1])*150/100+"점",0]]; },
    steps:[
      {n:"변하는 R",k:"직접 해보기",h:"R은 날마다 달라져요",
       b:`<p>유행이 시작되면 나은 사람이 늘어서 걸리기 쉬운 사람이 줄어요. 그러면 R도 줄어요. 이렇게 시간에 따라 변하는 값을 <b>실효 재생산수</b>(Rt)라고 해요.</p>`,
       c:S=>{ const a=run(30,10,5).o[S.dy], R=rt(S.dy); return ctl(range("날짜","dy",S.dy,0,78,2,S.dy+"일째","0일","78일"))+`<p>R = 3 × ${Math.round(100*a.s/N)}% = <b>${R.toFixed(2)}</b>. ${R>1?"1보다 커서 아픈 사람이 늘어요.":"1보다 작아서 아픈 사람이 줄어요."}</p>`; },
       r:`R이 1 아래로 내려온 날이 아픈 사람이 가장 많은 날이에요. 그다음부터 줄어요.`,
       scene:S=>{ const B=chart(seq(40,k=>rt(2*k)),{sp:15,w:11,d:34,unit:60,id:"r",min:1,lag:6,tone:k=>k===S.dy/2?"sun":rt(2*k)>1?"bad":"green"}), one=part("bar","one",0,-55,{z:60,w:600,d:10,h:2,m:"steel"}); return {B:[...B,one],L:[{id:"o",x:-300,y:-55,z:60,dy:-20,text:"R = 1",tone:"mute"},above(B[S.dy/2],"R "+rt(S.dy).toFixed(1),{tone:"sun"})],V:[[0,0,200]]}; }},
      {n:"면역이 늘면",k:"직접 해보기",h:"나은 사람이 늘수록 R이 줄어요",legend:EX,
       b:`<p>이미 나아서 면역이 생긴 사람에게 병이 가면 막다른 길이에요. 그래서 <b>R = R0 × 걸리기 쉬운 사람의 비율</b>이에요.</p>`,
       c:S=>{ const R0=[2,3,5][S.r2], R=R0*(1-S.im/100); return ctl(picks("R0 (예시)","r2",["2","3","5"],S.r2)+range("이미 나은 사람","im",S.im,0,90,10,S.im+"%","0%","90%"))+`<p>${R0} × ${100-S.im}% = <b>${fmt(R)}</b>. ${R<1?"1보다 작아져서 유행이 스스로 꺾여요.":"아직 1보다 커요."}</p>`; },
       scene:S=>{ const R0=[2,3,5][S.r2], R=R0*(1-S.im/100), g=part("epidemic2Grid","gi",-130,0,{w:210,d:210,cells:seq(100,i=>rank[i]<S.im?"R":"S").join(""),cols:10}), b=part("bar","R",130,0,{w:60,d:60,h:Math.max(4,R*34),m:R<1?"green":"bad",grow:1}), one=part("bar","one",130,-55,{z:34,w:100,d:10,h:2,m:"steel"}); return {B:[g,b,one],L:[under(g,"초록이 나은 사람"),above(b,"R "+fmt(R),{tone:R<1?"ok":"bad"}),{id:"o",x:215,y:-55,z:34,dy:-20,text:"R = 1",tone:"mute"}],V:[[130,0,190]]}; }},
      {n:"세 슬라이더",k:"직접 해보기",h:"대책이 만남과 확률을 줄여요",legend:"하루 8명 × 7.5% × 5일 = 3이 처음이에요. 효과 크기는 예시예요.",
       b:`<p>거리 두기는 <b>만나는 수</b>를, 마스크와 환기는 <b>한 번에 옮길 확률</b>을 줄여요. 세 가지로 R을 만들어 봐요.</p>`,
       c:S=>{ const c=8*(1-S.dist/100), p=7.5*(1-S.mask/100)*(1-S.vent/100), R=c*p*5/100; return ctl(range("거리 두기","dist",S.dist,0,80,10,S.dist+"%","0%","80%")+range("마스크","mask",S.mask,0,60,10,S.mask+"%","0%","60%")+range("환기","vent",S.vent,0,50,10,S.vent+"%","0%","50%"))+`<p>${fmt(c)}명 × ${fmt(p)}% × 5일 = <b>${fmt(R)}</b>. ${R<1?"1보다 작아요!":"아직 1보다 커요."}</p>`; },
       scene:S=>{ const c=8*(1-S.dist/100), p=7.5*(1-S.mask/100)*(1-S.vent/100), R=c*p*5/100, v=[["만남",c*14,"acc",fmt(c)+"명"],["확률",p*10,"violet",fmt(p)+"%"],["기간",70,"sun","5일"],["R",Math.min(230,R*40),R<1?"green":"bad","R "+fmt(R)]], B=v.map((a,i)=>part("bar","f"+i,-270+i*180,0,{w:80,d:70,h:Math.max(4,a[1]),m:a[2],grow:1})); return {B,L:B.map((b,i)=>above(b,v[i][3],{tone:i===3?(R<1?"ok":"bad"):"mute"})),V:[[0,0,240]]}; }},
      {n:"1 아래로",k:"직접 해보기",h:"가장 가볍게 R을 1 아래로",legend:"부담은 돈, 시간, 불편을 합친 예시 점수예요.",
       b:`<p>R이 3.5인 마을이에요. 대책은 R을 줄이지만 <b>부담</b>이 따라요. 켜고 꺼서 R을 1 아래로 내려 봐요.</p>`,
       c:S=>{ const e=ev(S.m); return ctl(MS.map((x,i)=>act("t"+i,`${S.m>>i&1?"✓ ":""}${x[0]} ${x[2]}점`,S.m>>i&1?0:1)).join(""))+`<p>R ${fmt(e.R)}, 부담 ${e.c}점. ${e.R<1?(e.c===BEST.c?"가장 가벼운 조합이에요!":`최소는 ${BEST.c}점이에요.`):"아직 1보다 커요."}</p>`; },
       scene:S=>{ const e=ev(S.m), r=part("bar","R",-120,0,{w:80,d:70,h:Math.max(4,e.R*50),m:e.R<1?"green":"bad",grow:1}), b=part("bar","B",120,0,{w:80,d:70,h:Math.max(4,e.c*12),m:"sun",grow:1}), one=part("bar","one",-120,-60,{z:50,w:130,d:10,h:2,m:"steel"}); return {B:[r,b,one],L:[above(r,"R "+fmt(e.R),{tone:e.R<1?"ok":"bad"}),above(b,`부담 ${e.c}점`,{tone:"sun"}),{id:"o",x:-120,y:-60,z:50,dy:-20,text:"R = 1",tone:"mute"}],V:[[0,0,200]]}; }},
      {n:"일찍과 늦게",k:"직접 해보기",h:"대책은 언제 시작할까요?",legend:"대책을 시작하면 전파율이 30%로 줄어든다고 보고 계산했어요(R 3 → 0.9).",
       b:`<p>위 줄은 대책이 없을 때, 아래 줄은 대책을 시작했을 때의 곡선이에요. 시작하는 날에 따라 얼마나 달라질까요?</p>`,
       c:S=>{ const st=ST[S.s5], a=run(30,10,5,30,st), z=run(30,10,5); return ctl(picks("대책을 시작하는 날","s5",ST.map(d=>d+"일째"),S.s5))+`<p>정점 ${num(a.peak)}명, 모두 <b>${num(a.fin)}명</b>이 걸려요. 대책이 없으면 ${num(z.fin)}명이에요. ${a.peak>=z.peak-1?"정점이 이미 지나서 정점 높이는 그대로예요.":""}</p>`; },
       scene:S=>{ const st=ST[S.s5], a=run(30,10,5,30,st), z=run(30,10,5), A=curve(z.a,{y:-90,id:"a",tone:()=>"steel"}), C=curve(a.a,{y:90,id:"b",tone:k=>2*k>=st?"sun":"acc"}); return {B:[...A,...C],L:[above(A[0],`대책 없음 정점 ${num(z.peak)}명`,{tone:"mute",dy:-40}),above(C[0],`정점 ${num(a.peak)}명`,{tone:"sun",dy:-40})],V:[[0,0,200]]}; }},
      {n:"풀 때",k:"직접 해보기",h:"대책을 풀면 어떻게 될까요?",legend:"15일째부터 전파율이 30%로 줄고, 푸는 날 원래대로 돌아간다고 보고 계산했어요.",
       b:`<p>대책으로 아픈 사람이 적을 때는 걸리기 쉬운 사람이 아직 많이 남아 있어요. 이때 대책을 풀면 R은 어떻게 될까요?</p>`,
       c:S=>{ const [nm,L]=LF[S.l6], a=run(30,10,5,30,15,L), at=L<900?3*a.o[L].s/N:0, p2=L<900?Math.max(...a.a.slice(L)):0; return ctl(picks("대책","l6",LF.map(l=>l[0]),S.l6))+`<p>${L>900?"풀지 않으면 아픈 사람은 낮게 유지돼요. 대신 대책을 오래 이어 가야 해요.":`${L}일째에 풀면 걸리기 쉬운 사람이 ${Math.round(100*a.o[L].s/N)}%라 R이 <b>${fmt(at)}</b>로 뛰고, 두 번째 물결이 와서 최고 ${num(p2)}명이 돼요.`}</p>`; },
       r:`대책을 푸는 것이 나쁜 게 아니라, 풀 때의 면역 수준을 보고 천천히 푸는 이유예요.`,
       scene:S=>{ const L=LF[S.l6][1], a=run(30,10,5,30,15,L), B=curve(a.a,{every:4,tone:k=>4*k<15?"acc":4*k<L?"green":"bad"}); return {B,L:[{id:"nn",x:0,y:60,z:0,dy:30,text:"160일 (4일마다) · 초록은 대책 중, 빨강은 푼 뒤",tone:"mute"}],V:[[0,0,200]]}; }},
      {n:"부담과 효과",k:"직접 해보기",h:"어디까지 강하게 할까요?",legend:"10일째부터 160일 동안 유지한다고 보고 계산했어요. 부담은 ‘줄인 정도 × 날수’로 쳤어요(예시).",
       b:`<p>대책이 강할수록 걸리는 사람은 줄지만 부담은 커져요. 세기를 바꿔 두 숫자를 나란히 봐요.</p>`,
       c:S=>{ const [nm,f]=LV[S.l7], a=run(30,10,5,f,10), bd=(100-f)*150/100; return ctl(picks("대책의 세기","l7",LV.map(l=>l[0]),S.l7))+`<p>${nm}: 걸리는 사람 <b>${num(a.fin)}명</b>, 부담 ${bd}점이에요. 어디서 멈출지는 숫자만으로 정할 수 없어요.</p>`; },
       r:`위험한 정도, 병원 형편, 사람들의 생활과 가치를 함께 보고 정해요. 정답은 마을마다 달라요.`,
       scene:S=>{ const rs=LV.map(l=>run(30,10,5,l[1],10)), B=[]; LV.forEach((l,j)=>{ const on=j===S.l7, x=-270+j*180; B.push(part("bar","s"+j,x-45,0,{w:60,d:60,h:Math.max(3,rs[j].fin*.17),m:on?"bad":"steel",grow:1}),part("bar","d"+j,x+45,0,{w:60,d:60,h:Math.max(3,(100-l[1])*1.5*1.3),m:on?"sun":"off",grow:1})); });
         return {B,L:[{id:"sel",x:-270+S.l7*180,y:0,z:Math.max(B[S.l7*2].h,B[S.l7*2+1].h),dy:-26,text:`${num(rs[S.l7].fin)}명 · ${(100-LV[S.l7][1])*150/100}점`,tone:"sun"},...LV.map((l,j)=>({id:"nm"+j,x:-270+j*180,y:60,z:0,dy:30,text:l[0],tone:j===S.l7?"sun":"mute"}))],V:[[0,0,220]]}; }}
    ]};
})();
