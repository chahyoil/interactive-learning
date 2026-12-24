"use strict";
/* ═════════ 4장 은행과 믿음과 물가 ═════════ */
// 새 부품 세 개: 동전 더미, 지폐, 은행 건물
ART.coinage4Coin=(w,d,h,o)=>{ const m=mat(o,"sun"), n=Math.max(1,o.n||1), t=h/n, r=w/2-2, x=w/2, y=d/2; let s="";
  for(let i=0;i<n;i++) s+=cyl(x,y,i*t,r,Math.max(1.5,t-.8),m);
  s+=disc(x,y,h,r*.72,"rgba(255,255,255,.26)",NOL);
  if(o.hole) s+=onT(x-r*.17,y-r*.17,r*.34,r*.34,h,"#24304a");
  if(o.text) s+=word(o.text,"T",x,y,h,o.fs||15,"#23211d");
  return s; };
SIZE.coinage4Coin=[52,52,10];
ART.coinage4Note=(w,d,h,o)=>{ const m=mat(o,"green"); let s=cube(0,0,0,w,d,h,m)+onT(5,5,w-10,d-10,h,"rgba(255,255,255,.32)",NOL)+onT(w*.14,d*.22,w*.18,d*.56,h,"rgba(255,255,255,.28)",NOL);
  s+=disc(w*.72,d*.5,h,d*.22,"rgba(255,255,255,.3)",NOL);
  if(o.text) s+=word(o.text,"T",w*.5,d*.55,h,o.fs||15,"#23304a");
  return s; };
SIZE.coinage4Note=[96,58,6];
ART.coinage4Bank=(w,d,h,o)=>{ const m=mat(o,"white"), z=h*.66, off=o.st==="off"; let s=cube(0,0,0,w,d,z,m);
  s+=onF(w*.38,0,w*.24,z*.52,d,off?"#59616c":"#35445f",'class="k"');
  for(const x of [w*.09,w*.71]) s+=onF(x,z*.42,w*.2,z*.34,d,off?"#8c949f":"#7f91a8");
  s+=cube(w*.28,d,0,w*.44,9,6,MAT.steel);
  s+=cube(-4,-4,z,w+8,d+8,h*.07,MAT.steel);
  s+=pg([[-4,d+4,z+h*.07],[w+4,d+4,z+h*.07],[w/2,d+4,h]],"#e6ecf3");
  s+=word(o.text||"은행","F",w/2,d,z*.84,o.fs||15,"#35445f");
  if(off) s+=ico("lock","F",w/2,d,z*.26,z*.3,"#fff",2.4);
  return s; };
SIZE.coinage4Bank=[124,92,120];

const BANK=(()=>{
  const stack=(id,x,y,n,o={})=>part("coinage4Coin",id,x,y,{n:Math.max(1,n),h:Math.max(9,n*5+3),...o});
  const WHERE=[["집 서랍에 두기","도둑이 들거나 불이 나면 한꺼번에 잃어요. 돈도 가만히 잠자요."],["은행에 맡기기","튼튼한 금고에 두고, 맡은 만큼 적은 <b>보관증</b>을 받아요."]];
  const STAGE=["맡겨요","모여요","빌려줘요","갚아요"];
  const SAY=["마을 사람이 돈을 가져와 맡겨요. 은행은 얼마 맡았는지 장부에 적어요.","여러 사람이 맡긴 돈이 한곳에 모여요. 보통은 맡긴 돈의 일부만 찾아가요.","돈이 필요한 장사꾼에게 일부를 빌려줘요. 금고에는 나머지가 남아요.","장사꾼이 돈을 벌어 원금과 이자를 갚아요. 금고가 다시 두둑해져요."];
  const PLACE=[["환전상","다른 곳 돈을 바꿔 주고, 돈을 맡아 주기도 했어요. 유럽 환전상의 긴 의자 ‘방카’에서 ‘뱅크’라는 말이 나왔다고 해요."],["전당포","물건을 맡기고 돈을 빌려요. 갚으면 물건을 찾고, 못 갚으면 물건이 전당포 것이 돼요."],["두레·계","이웃이 일이나 돈을 모아 돌려가며 써요. 두레는 농사일을, 계는 곗돈을 모으는 모임이에요."]];
  const SPLIT=[1,2,5];
  const net=(m,t)=>(m>=t?100:0)-10*m;
  return {id:"bank",title:"은행의 시작",sub:"맡긴 돈이 이웃의 밑천이 돼요.",legend:EX,key:"은행 예금 대출 이자 환전상 전당포 두레 계 곗돈 장부",
    init:()=>({step:0,where:0,k:0,rate:10,yi:0,kind:0,turn:3,split:1,dep:100,vault:100,loan:0,err:0}),
    enter:S=>{ if(S.step===6){ S.dep=S.vault=100; S.loan=S.err=0; } },
    acts:{add:S=>{ S.dep+=20; S.vault+=20; }, lend:S=>{ if(S.vault>=30){ S.vault-=30; S.loan+=30; } }, back:S=>{ if(S.loan>=10){ S.loan-=10; S.vault+=10; } }, slip:S=>{ S.err=10; }, fix:S=>{ S.err=0; }, reset:S=>{ S.dep=S.vault=100; S.loan=S.err=0; }},
    goals:[["돈을 맡기는 까닭",0],["맡긴 돈이 일하는 순서",1],["이자 계산",2],["은행과 비슷했던 곳들",3],["곗돈 계산",4],["나눠서 빌려주기",5],["믿을 수 있는 장부",6]],
    hud:S=>{ const s=S.step, int=100*S.rate*(S.yi+1)/100;
      if(s===0) return [["돈 둔 곳",WHERE[S.where][0],0],["한꺼번에 잃을 걱정",S.where?"작아요":"커요",1]];
      if(s===1) return [["지금",STAGE[S.k],0],["순서",`${S.k+1} / 4`,1]];
      if(s===2) return [["이자",num(int)+"냥",1],["갚을 돈",num(100+int)+"냥",1]];
      if(s===3) return [["모임",PLACE[S.kind][0],0]];
      if(s===4) return [["받는 달",S.turn+"번째 달",0],["받은 뒤 갚을 돈",10*(10-S.turn)+"냥",1]];
      if(s===5){ const k=SPLIT[S.split]; return [["빌려준 사람",k+"명",0],["한 집이 잃는 돈",num1(10/k)+"냥",1]]; }
      return [["맡긴 돈",S.dep+"냥",0],["금고",S.vault+"냥",0],["장부 차이",S.err?S.err+"냥":"없어요",S.err?1:0]]; },
    steps:[
      {n:"맡기는 곳",k:"직접 해보기",h:"돈은 어디에 두면 안전할까요?",
       b:`<p>마을 사람이 모은 돈을 집 서랍에 두면 도둑과 불이 걱정이에요.</p><p>돈을 믿고 맡길 곳, 그게 <b>은행</b>의 시작이에요.</p>`,
       c:S=>ctl(picks("돈을 어디에 둘까요?","where",WHERE.map(w=>w[0]),S.where))+`<p>${WHERE[S.where][1]}</p>`,
       r:`은행은 맡아 주는 값을 받거나, 맡긴 돈으로 이익을 내서 살림을 꾸려요.`,
       scene:S=>{ const me=part("person","me",-260,0,{m:"acc"}), dest=S.where?part("coinage4Bank","dest",130,0):part("tower","dest",130,0,{w:70,d:64,h:70,m:"card"}), c=stack("c",-70,0,5);
         return {B:[me,c,dest],L:[under(me,"나"),under(dest,S.where?"은행":"우리 집"),above(dest,S.where?"튼튼한 금고":"도둑 걱정",{tone:S.where?"ok":"bad"})],W:[{...link(me,dest),flow:go2(1.8)}]}; }},
      {n:"빌려주기",k:"직접 해보기",h:"맡긴 돈은 금고에서 쉬지 않아요",
       b:`<p>은행은 맡은 돈을 가만히 두지 않고 일부를 빌려줘요. 네 걸음을 차례로 눌러 보세요.</p>`,
       c:S=>ctl(picks("순서","k",STAGE.map((t,i)=>`${i+1}. ${t}`),S.k))+`<p>${SAY[S.k]}</p>`,
       r:`그래서 은행에 돈이 모이면 가게를 열거나 배를 사려는 사람이 밑천을 구할 수 있어요.`,
       scene:S=>{ const k=S.k, a=part("person","a",-280,0,{m:"acc"}), bk=part("coinage4Bank","bk",-50,0), b=part("person","b",190,0,{m:"sun"}), B=[a,bk,b,stack("dep",k?-50:-170,k?125:0,k===2?3:k===3?7:6)];
         if(k>=2) B.push(k===2?stack("ln",110,0,3,{m:"green"}):part("pack","gd",270,0,{h:34,text:"장사",fs:13}));
         return {B,L:[under(a,"맡긴 사람"),above(bk,STAGE[k],{tone:"sun"}),under(b,"장사꾼")],W:[{...link(a,bk),flow:k===0?go2(1.4):null},{...link(bk,b,{back:k===3}),flow:k>=2?go2(1.5,k===3?"green":"sun"):null}]}; }},
      {n:"이자",k:"직접 해보기",h:"빌린 값, 이자를 계산해요",
       b:`<p>빌린 돈에 더해 갚는 돈이 <b>이자</b>예요. 100냥을 빌리고 기간과 이자율을 골라 보세요.</p>`,
       c:S=>{ const int=100*S.rate*(S.yi+1)/100; return ctl(range("1년 이자율","rate",S.rate,0,30,5,S.rate+"%","없음","30%")+GAP+picks("빌리는 기간","yi",["1년","2년","3년"],S.yi))+`<p>100냥 × ${S.rate}% × ${S.yi+1}년 = <b>${num(int)}냥</b>이에요. 갚을 돈은 모두 ${num(100+int)}냥이에요.</p>`; },
       r:`옛 이자는 곡식이나 베로 갚기도 했어요. 이자가 정해지는 원리는 money 앱에서 이어서 배워요.`,
       scene:S=>{ const int=100*S.rate*(S.yi+1)/100, B=chart([100,int,100+int],{x:-60,sp:130,w:70,d:70,unit:.9,id:"in",lag:50,tone:i=>["acc","sun","green"][i]}), bk=part("coinage4Bank","bk",-260,0,{w:100,d:76,h:100}); return {B:[bk,...B],L:[under(bk,"은행"),above(B[0],"원금 100냥"),under(B[1],`이자 ${num(int)}냥`,{tone:"sun"}),above(B[2],`갚을 돈 ${num(100+int)}냥`,{tone:"ok"})]}; }},
      {n:"옛 모습",k:"직접 해보기",h:"은행이 없던 때는 누가 했을까요?",
       b:`<p>은행이 생기기 전에도 돈을 맡기고 빌리는 곳이 있었어요. 하나씩 눌러 보세요.</p>`,
       c:S=>ctl(picks("누구일까요?","kind",PLACE.map(p=>p[0]),S.kind))+`<p>${PLACE[S.kind][1]}</p>`,
       r:`곳마다 규칙이 달랐고, 믿을 만한 사람이나 이웃이 이 일을 맡았어요.`,
       scene:S=>{ const k=S.kind, me=part("person","me",-250,0,{m:"acc"}); let B, W, L;
         if(k===2){ const cr=part("crowd","cr",60,0,{w:150,d:120,n:8}), st=stack("pot",-60,0,6); B=[st,cr]; W=[{...link(st,cr,{gap:6}),flow:go2(1.6)}]; L=[under(st,"모은 곗돈"),under(cr,"이웃 열 명 안팎")]; return {B:[...B],L,W}; }
         const pl=part("tower","pl",100,0,{w:78,d:70,h:96,m:k?"card":"white",icon:k?"lock":"loop"}), it=k?part("pack","it",-70,60,{h:30,text:"옷",fs:14}):stack("cn",-70,60,4);
         return {B:[me,it,pl],L:[under(me,"손님"),under(pl,PLACE[k][0]),above(it,k?"맡기는 물건":"바꿀 돈",{tone:"mute"})],W:[{...link(me,pl),flow:go2(1.8,k?"sun":"green")}]}; }},
      {n:"곗돈",k:"직접 해보기",h:"계는 돌아가며 100냥을 받아요",legend:"이자 없는 계 하나를 예로 든 계산이에요. 숫자는 예시예요.",
       b:`<p>이웃 열 명이 매달 10냥씩 내고, 그달의 한 사람이 100냥을 통째로 받아요. 내 차례를 골라 보세요.</p>`,
       c:S=>ctl(range("내가 받는 달","turn",S.turn,1,10,1,S.turn+"번째","첫 달","열 번째"))+`<p>받기 전까지 맡긴 돈은 <b>${10*(S.turn-1)}냥</b>, 받은 뒤 갚을 돈은 <b>${10*(10-S.turn)}냥</b>이에요. ${S.turn<4?"일찍 받으면 빌려 쓴 셈이에요.":S.turn>7?"늦게 받으면 오래 맡겨 둔 셈이에요.":"중간이면 맡기기와 빌리기가 반반이에요."}</p>`,
       r:`열 달이 지나면 모두 100냥을 내고 100냥을 받아서 이익도 손해도 없어요. 순서만 달라요.`,
       scene:S=>{ const v=seq(10,i=>net(i+1,S.turn)), B=chart(v.map(Math.abs),{sp:44,w:34,d:56,unit:1.2,id:"gy",lag:20,tone:i=>v[i]>0?"acc":v[i]<0?"sun":"green"}); return {B,L:[above(B[S.turn-1],"받는 달",{tone:"sun"}),{id:"hint",x:0,y:60,z:0,dy:50,text:"파랑은 빌려 쓴 돈, 노랑은 맡겨 둔 돈",tone:"mute"}]}; }},
      {n:"모아 빌리기",k:"직접 해보기",h:"나눠 빌려주면 손해도 나뉘어요",
       b:`<p>열 집이 10냥씩 모은 100냥을 이웃에게 빌려줘요. 그중 한 명이 못 갚는다면 누가 얼마나 잃을까요?</p>`,
       c:S=>{ const k=SPLIT[S.split]; return ctl(picks("빌려줄 사람 수","split",SPLIT.map(n=>n+"명"),S.split))+`<p>한 명에게 ${num1(100/k)}냥씩 빌려줘요. 한 명이 못 갚으면 모은 집이 <b>${num1(10/k)}냥</b>씩 잃어요. ${k===1?"전부 걸었다가 몽땅 잃을 수 있어요.":k===2?"절반만 잃어요.":"작은 손해로 끝나요."}</p>`; },
       r:`여러 사람에게 나눠 빌려주면 한 번의 실패가 덜 아파요. 은행이 하는 일의 바탕이에요.`,
       scene:S=>{ const k=SPLIT[S.split], cr=part("crowd","cr",-250,0,{w:150,d:120,n:10}), ps=seq(k,i=>part("person","bo"+i,40,(i-(k-1)/2)*90,{m:i===k-1?"bad":"acc"})), ls=ps.map((p,i)=>stack("lo"+i,150,p.y+p.d/2,10/k,{m:i===k-1?"bad":"sun"}));
         return {B:[cr,...ps,...ls],L:[under(cr,"열 집이 모은 100냥"),above(ps[k-1],"못 갚음",{tone:"bad"})],W:ps.map((p,i)=>({...link(cr,p,{at:-110}),flow:go2(1.8,i===k-1?"bad":"sun",1)}))}; }},
      {n:"믿을 장부",k:"직접 해보기",h:"장부 숫자가 맞아야 믿어요",
       b:`<p>장부는 맡긴 돈 = 금고 + 빌려준 돈이 맞아야 해요.</p>`,
       c:S=>ctl(act("add","맡기기 +20")+act("lend","빌리기 -30",1)+act("back","갚기 +10",1)+GAP+(S.err?act("fix","고치기"):act("slip","잘못 적기",1))+act("reset","처음부터",1))+`<p>${S.err?`장부가 ${S.err}냥 모자라요. <b>은행을 믿기 어려워요</b>.`:`${S.dep} = ${S.vault} + ${S.loan}. 장부가 맞아요.`}</p>`,
       r:`옛 상인도 장부로 믿음을 샀어요.`,
       scene:S=>{ const bk=part("coinage4Bank","bk",-40,0), v=stack("vt",-40,125,Math.max(1,Math.ceil(S.vault/10)),{st:S.vault?"ok":"off"}), lo=stack("ln",190,0,Math.max(1,Math.ceil(S.loan/10)),{m:"green"}), dp=stack("dp",-260,0,Math.max(1,Math.ceil(S.dep/10)),{m:"acc"});
         return {B:[dp,bk,v,...(S.loan?[lo]:[])],L:[under(dp,`맡긴 돈 ${S.dep}냥`),under(v,`금고 ${S.vault}냥`),...(S.loan?[above(lo,`빌려준 돈 ${S.loan}냥`,{tone:"sun"})]:[]),above(bk,S.err?"장부가 안 맞아요":"장부가 맞아요",{tone:S.err?"bad":"ok"})],W:[link(dp,bk),...(S.loan?[link(bk,lo)]:[])]}; }}
    ]};
})();

const RESERVE=(()=>{
  const stack=(id,x,y,n,o={})=>part("coinage4Coin",id,x,y,{n:Math.max(1,n),h:Math.max(9,n*5+3),...o});
  const D=1000, RATIOS=[50,20,10,2], GREED=[["조심스러운 은행",30],["보통 은행",10],["욕심쟁이 은행",2]];
  const chain=(r,n)=>seq(n,i=>D*Math.pow(1-r/100,i));
  const sum=a=>a.reduce((x,y)=>x+y,0);
  return {id:"reserve",title:"지급 준비",sub:"맡긴 돈을 전부 금고에 두지는 않아요.",legend:EX,key:"지급 준비 지급 준비율 예금 금고 대출 한꺼번에 규칙",
    init:()=>({step:0,w:8,r:10,q:2,big:10,n:0,got:[],rule:0,gr:2}),
    enter:S=>{ if(S.step===5){ S.n=0; S.got=[]; } },
    acts:{come:S=>{ if(S.n>=10) return; const ok=10-S.got.filter(Boolean).length*10>=10; S.got.push(ok?1:0); S.n++; }, again:S=>{ S.n=0; S.got=[]; }},
    goals:[["모두 한꺼번에 찾지 않아요",0],["금고에 남기는 비율",1],["빌려줄 수 있는 돈",2],["비율을 낮출 때 생기는 일",3],["한꺼번에 찾으러 오면",4],["10분의 1만 남긴 예시",5],["나라가 정한 규칙",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["찾아간 돈",num(S.w*10)+"냥",0],["금고에 남은 돈",num(D-S.w*10)+"냥",1]];
      if(s===1) return [["금고",num(D*S.r/100)+"냥",0],["빌려줄 돈",num(D*(100-S.r)/100)+"냥",1]];
      if(s===2) return [["여섯 번 돈 뒤 예금",num(sum(chain(S.r,6)))+"냥",1],["끝까지 가면",num(D*100/S.r)+"냥",1]];
      if(s===3){ const r=RATIOS[S.q]; return [["빌려줄 돈",num(D*(100-r)/100)+"냥",0],["바로 줄 수 있는 사람",r+"명",1]]; }
      if(s===4) return [["찾으러 온 사람",S.big+"명",0],["못 받는 사람",Math.max(0,S.big-10)+"명",S.big>10?1:0]];
      if(s===5) return [["찾아온 사람",S.n+" / 10명",0],["못 받은 사람",S.got.filter(g=>!g).length+"명",S.got.includes(0)?1:0]];
      const e=S.rule?Math.max(GREED[S.gr][1],10):GREED[S.gr][1]; return [["금고 비율",e+"%",0],["한꺼번에 받아 줄 수 있는 사람",e+"명",1]]; },
    steps:[
      {n:"다 안 찾아요",k:"직접 해보기",h:"맡긴 돈을 모두 찾는 날은 드물어요",
       b:`<p>백 명이 10냥씩 맡겨 1,000냥이 모였어요. 오늘은 몇 명이 찾으러 올까요? 슬라이더로 정해 보세요.</p>`,
       c:S=>ctl(range("오늘 찾으러 온 사람","w",S.w,0,100,1,S.w+"명","0명","100명"))+`<p>${S.w}명이 찾아가면 <b>${num(S.w*10)}냥</b>이 나가요. 금고에는 ${num(D-S.w*10)}냥이 남아요. ${S.w<=15?"이 정도는 보통 때 흔한 일이에요(예시).":"이렇게 많이 오는 날은 아주 드물어요."}</p>`,
       r:`평소에는 맡긴 사람 대부분이 돈을 그대로 두고 가끔 조금씩만 찾아요. 은행은 이 점을 믿어요.`,
       scene:S=>{ const cr=part("crowd","cr",-250,0,{w:150,d:120,n:12}), a=Math.ceil(S.w*10/50), b=Math.ceil((D-S.w*10)/50), B=[cr]; const L=[under(cr,"맡긴 백 명")];
         if(a>0){ const t=stack("out",70,-95,a,{m:"acc"}); B.push(t); L.push(under(t,`찾아간 ${num(S.w*10)}냥`)); }
         if(b>0){ const t=stack("in",70,95,b); B.push(t); L.push(under(t,`남은 ${num(D-S.w*10)}냥`)); }
         return {B,L,W:[...(a>0?[{...link(cr,B.find(x=>x.id==="out")),flow:go2(1.6,"acc",2)}]:[])]}; }},
      {n:"금고 비율",k:"직접 해보기",h:"금고에 얼마를 남길까요?",
       b:`<p>맡은 돈 중 금고에 두는 몫을 <b>지급 준비 비율</b>이라고 해요. 나머지는 빌려줄 수 있어요.</p>`,
       c:S=>ctl(range("금고에 둘 비율","r",S.r,0,100,5,S.r+"%","0%","100%"))+`<p>1,000냥 가운데 금고에 <b>${num(D*S.r/100)}냥</b>, 빌려줄 수 있는 돈 <b>${num(D*(100-S.r)/100)}냥</b>이에요. ${S.r>=90?"거의 다 금고에 두면 안전하지만 빌려줄 돈이 없어요.":S.r<=10?"빌려줄 돈은 많지만 금고가 얇아요.":"안전과 빌려주기 사이에서 고르는 일이에요."}</p>`,
       r:`비율이 높으면 안전하고 낮으면 빌려줄 돈이 늘어요. 얼마가 알맞은지는 시대와 나라마다 달라요.`,
       scene:S=>{ const bk=part("coinage4Bank","bk",-240,0), v=Math.round(D*S.r/100), l=D-v, B=[bk], L=[above(bk,"은행",{tone:"mute"})], W=[];
         if(v>0){ const a=stack("vt",0,-95,Math.ceil(v/50),{st:"ok"}); B.push(a); L.push(under(a,`금고 ${num(v)}냥`)); W.push({...link(bk,a),flow:go2(1.8,"sun",1)}); }
         if(l>0){ const c=stack("ln",0,95,Math.ceil(l/50),{m:"green"}), p=part("person","bo",200,95,{m:"sun"}); B.push(c,p); L.push(under(c,`빌려줄 돈 ${num(l)}냥`),under(p,"빌리는 사람")); W.push({...link(bk,c),flow:go2(1.8,"green",1)},link(c,p)); }
         return {B,L,W}; }},
      {n:"이어지는 돈",k:"직접 해보기",h:"빌려준 돈이 다시 맡겨져요",legend:SIM,
       b:`<p>빌린 사람이 그 돈을 쓰면, 받은 사람이 다시 은행에 맡겨요. 그러면 은행은 또 일부를 빌려줘요.</p>`,
       c:S=>{ const a=chain(S.r,6), lim=D*100/S.r; return ctl(range("금고에 둘 비율","r",S.r,5,50,5,S.r+"%","5%","50%"))+`<p>첫 1,000냥이 여섯 번 돌면 장부 위 예금은 <b>${num(sum(a))}냥</b>이에요. 끝없이 돌면 최대 ${num(lim)}냥, 처음의 ${num1(lim/D)}배예요.</p>`; },
       r:`이론상의 최대 값이에요. 돈을 집에 두는 사람과 못 갚는 사람이 있어서 실제로는 이보다 적어요.`,
       scene:S=>{ const a=chain(S.r,6), B=chart(a,{sp:78,w:58,d:70,unit:.17,id:"ch",lag:40,tone:i=>i?"green":"acc"}); return {B,L:[above(B[0],"처음 맡긴 돈"),above(B[1],`${num(a[1])}냥`,{tone:"mute"}),above(B[5],`${num(a[5])}냥`,{tone:"mute"})]}; }},
      {n:"비율 낮추면",k:"직접 해보기",h:"빌려줄 돈은 늘고 금고는 얇아져요",
       b:`<p>금고 비율을 낮추면 빌려줄 돈이 늘어요. 대신 한꺼번에 찾아도 줄 수 있는 사람이 줄어요.</p>`,
       c:S=>{ const r=RATIOS[S.q]; return ctl(picks("금고 비율","q",RATIOS.map(v=>v+"%"),S.q))+`<p>빌려줄 돈은 <b>${num(D*(100-r)/100)}냥</b>이고, 백 명 중 <b>${r}명</b>이 한꺼번에 찾아도 줄 수 있어요.</p>`; },
       r:`비율을 낮추면 이익이 늘 수 있어요. 하지만 믿음이 흔들리는 날에 더 위험해요.`,
       scene:S=>{ const r=RATIOS[S.q], B=chart([D*(100-r)/100,D*r/100],{x:-40,sp:170,w:80,d:80,unit:.17,id:"cp",lag:60,tone:i=>i?"sun":"green"}), bk=part("coinage4Bank","bk",-250,0,{w:100,d:76,h:100}); return {B:[bk,...B],L:[under(bk,"은행"),above(B[0],`빌려줄 ${num(D*(100-r)/100)}냥`),above(B[1],`금고 ${num(D*r/100)}냥`,{tone:"sun"})]}; }},
      {n:"한꺼번에",k:"직접 해보기",h:"모두 몰려오면 어떻게 될까요?",
       b:`<p>금고 비율은 10%예요. 백 명 중 한꺼번에 찾으러 오는 사람이 늘어날 때 어떻게 되는지 보세요.</p>`,
       c:S=>ctl(range("한꺼번에 온 사람","big",S.big,0,100,1,S.big+"명","0명","100명"))+`<p>${S.big<=10?`금고의 100냥으로 모두 받아 가요. 다행이에요.`:`열 명까지만 받아요. <b>${S.big-10}명</b>은 돈을 못 받고 돌아가요.`}</p>`,
       r:`이런 일이 정말 생기면 은행 문 앞에 긴 줄이 서요. 다음 레슨에서 자세히 볼게요.`,
       scene:S=>{ const cr=part("crowd","cr",-250,0,{w:150,d:120,n:Math.max(1,Math.min(24,Math.round(S.big/4)))}), bk=part("coinage4Bank","bk",-30,0,{st:S.big>10?"bad":"ok"}), ok=Math.min(S.big,10), no=Math.max(0,S.big-10), B=[cr,bk], L=[under(cr,`찾으러 온 ${S.big}명`),above(bk,S.big>10?"돈이 모자라요":"모두 받아요",{tone:S.big>10?"bad":"ok"})];
         if(ok>0){ const t=stack("pd",200,-95,ok,{m:"green"}); B.push(t); L.push(under(t,`받은 ${ok*10}냥`)); }
         if(no>0){ const t=stack("np",200,95,Math.ceil(no/2),{m:"bad"}); B.push(t); L.push(under(t,`못 준 ${no*10}냥`,{tone:"bad"})); }
         return {B,L,W:[{...link(cr,bk),flow:go2(1.6,S.big>10?"bad":"sun",2)}]}; }},
      {n:"10분의 1",k:"직접 해보기",h:"열 명 중 한 명만 받을 수 있어요",
       b:`<p>열 명이 10냥씩 100냥을 맡겼고, 금고에는 10분의 1인 10냥만 있어요. 한 명씩 찾으러 와요.</p>`,
       c:S=>ctl(act("come",S.n>=10?"모두 왔어요":"다음 사람이 찾으러 와요")+act("again","처음부터",1))+`<p>${!S.n?"금고에 10냥이 있어요. 첫 손님을 불러 보세요.":S.n===1?"첫 손님은 10냥을 받았어요. 금고가 비었어요.":`${S.n}번째 손님도 맡긴 돈을 못 받았어요. 빌려준 90냥이 아직 안 돌아왔기 때문이에요.`}</p>`,
       r:`보통은 열 명이 한꺼번에 오지 않아요. 그래서 이 방식이 오래 쓰였지만, 한꺼번에 오면 버틸 수 없어요.`,
       scene:S=>{ const empty=S.got.includes(1), ps=seq(10,i=>part("person","pp"+i,-270+i*60,-120,{m:i>=S.n?"acc":S.got[i]?"green":"bad"})), bk=part("coinage4Bank","bk",-190,70,{w:100,d:76,h:100}), vt=stack("vt",-30,70,1,{st:empty?"off":"ok"}), ln=stack("ln",140,70,9,{m:"green"});
         return {B:[...ps,bk,vt,ln],L:[above(ps[0],"맡긴 열 명"),above(bk,"은행",{tone:"mute"}),under(vt,empty?"금고가 비었어요":"금고 10냥",{tone:empty?"bad":"sun"}),under(ln,"빌려준 90냥")],W:[{...link(bk,vt),flow:empty?null:go2(1.6,"sun",1)},link(vt,ln)]}; }},
      {n:"나라의 규칙",k:"직접 해보기",h:"왜 최소한을 정해 둘까요?",
       b:`<p>욕심 많은 은행이 금고를 거의 비워 두면 모두가 위험해져요. 그래서 나라가 <b>최소 비율</b>을 정하기도 해요.</p>`,
       c:S=>{ const g=GREED[S.gr][1], e=S.rule?Math.max(g,10):g; return ctl(picks("은행의 성격","gr",GREED.map(x=>x[0]),S.gr)+GAP+picks("나라의 규칙","rule",["규칙 없음","최소 10%"],S.rule))+`<p>금고 비율은 <b>${e}%</b>예요. ${S.rule&&g<10?"규칙이 욕심을 막아서 최소 10%는 남겨요.":e<=2?"백 명 중 두 명만 한꺼번에 와도 모자라요.":"한꺼번에 찾아오는 사람이 늘어도 어느 정도 버텨요."}</p>`; },
       r:`비율은 나라와 시대마다 달라요. 어떤 곳은 따로 정하지 않고 다른 방법으로 은행을 살펴요.`,
       scene:S=>{ const g=GREED[S.gr][1], e=S.rule?Math.max(g,10):g, dc=part("doc","dc",-260,0,{m:S.rule?"sun":"off"}), bk=part("coinage4Bank","bk",-40,0,{st:e<=2?"bad":"ok"}), vt=stack("vt",190,0,Math.max(1,Math.round(e/5)),{st:e<=2?"bad":"ok"});
         return {B:[dc,bk,vt],L:[under(dc,S.rule?"최소 10% 규칙":"규칙 없음",{tone:S.rule?"sun":"mute"}),above(bk,GREED[S.gr][0],{tone:"mute"}),under(vt,`금고 ${e}%`,{tone:e<=2?"bad":"ok"})],W:[{...link(bk,vt),flow:go2(1.8,"sun",1)}]}; }}
    ]};
})();

const RUN=(()=>{
  const stack=(id,x,y,n,o={})=>part("coinage4Coin",id,x,y,{n:Math.max(1,n),h:Math.max(9,n*5+3),...o});
  const D=1000;
  // 백 명이 맡겼고, 처음 걱정한 k명이 찾아가요. 이웃이 찾아간 비율이 높을수록 더 많은 사람이 따라가요(모형). p%는 보호 약속을 믿어서 달려가지 않아요.
  const casc=memo((k,p)=>{ const s=1-p/100, a=[k*s/100]; let f=a[0]; for(let t=0;t<8;t++){ f=Math.min(1,(k*s+Math.floor(f*62.5*s))/100); a.push(f); } return a; });
  const KQ=[3,6,12], RQ=[5,10,30], RR=[5,10,20,30];
  const SRC=[["옆집에서 들은 말","믿기 어려워요","누가 처음 말했는지 몰라요. 소문은 퍼질수록 커져요.","bad"],["은행이 공개한 장부","믿을 만해요","금고와 빌려준 돈이 숫자로 적혀 있어요. 직접 확인할 수 있어요.","ok"],["“지금 당장 찾아야 해요!” 하는 글","의심해요","급하게 부추기는 글은 근거를 먼저 따져 봐요.","bad"]];
  const fin=(k,p=0)=>casc(k,p).at(-1);
  return {id:"bankrun",title:"예금 인출 사태",sub:"소문 하나가 은행 문 앞에 줄을 세워요.",legend:SIM,key:"예금 인출 사태 뱅크런 소문 줄 서기 휴업 예금 보호 믿음",
    init:()=>({step:0,k:6,kq:1,t:4,rq:1,k3:6,close:0,p:0,src:1,k7:1,r7:1}),
    enter:S=>{ if(S.step===6) S.t=0; },
    changed:(S,k)=>{ if(k==="k7"||k==="r7") S.t=0; },
    acts:{day:S=>{ S.t=Math.min(8,S.t+1); if(S.t>=8) return false; }, again:S=>{ S.t=0; }},
    goals:[["소문이 퍼지는 모습",0],["줄이 길어지는 속도",1],["찾는 돈과 금고 비교",2],["문 닫기와 휴업",3],["보호 제도",4],["소문을 확인하는 법",5],["믿음이 은행을 지키는 까닭",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["처음 걱정한 사람",S.k+"명",0],["결국 찾아간 사람",num(fin(S.k)*100)+"명",1]];
      if(s===1){ const f=casc(KQ[S.kq],0)[S.t]; return [["줄 선 사람",num(f*100)+"명",1],["걸린 돈",num(f*D)+"냥",0]]; }
      if(s===2){ const f=fin(S.k3), v=D*RR[S.rq]/100; return [["금고",num(v)+"냥",0],["찾으려는 돈",num(f*D)+"냥",1],["결과",f*D<=v?"버텨요":"모자라요",1]]; }
      if(s===3) return S.close?[["오늘 받은 사람","0명",0],["기다리는 사람","14명",1]]:[["받은 사람","10명",0],["빈손으로 간 사람","4명",1]];
      if(s===4){ const f=fin(8,S.p); return [["보호를 믿는 사람",S.p+"%",0],["결국 찾아간 사람",num(f*100)+"명",1]]; }
      if(s===5) return [["믿을 정도",SRC[S.src][1],1]];
      const f=casc(KQ[S.k7],0)[S.t], v=D*RQ[S.r7]/100; return [["날짜",S.t+" / 8",0],["금고",num(Math.max(0,v-f*D))+"냥",1],["줄 선 사람",num(f*100)+"명",0]]; },
    steps:[
      {n:"소문",k:"직접 해보기",h:"한 사람의 걱정이 번져요",
       b:`<p>마을에 백 명이 돈을 맡겼어요. 처음 몇 명이 “은행이 위험하대” 하고 달려가면 이웃이 따라가요. 이게 <b>예금 인출 사태</b>예요.</p>`,
       c:S=>{ const a=casc(S.k,0), f=a.at(-1); return ctl(range("처음 걱정한 사람","k",S.k,0,30,1,S.k+"명","0명","30명"))+`<p>${!S.k?"아무도 걱정하지 않으면 조용해요.":`${S.k}명으로 시작해 여덟 번 퍼지면 결국 <b>${num(f*100)}명</b>이 찾아가요. 막대가 빨개지면 금고 10%를 넘은 거예요.`}</p>`; },
       r:`이 값은 단순한 모형이에요. 실제로는 이웃이 얼마나 따라가는지가 사람과 때마다 달라요.`,
       scene:S=>{ const a=casc(S.k,0), B=chart(a,{x:-130,sp:44,w:34,d:56,unit:170,id:"rn",lag:20,tone:i=>a[i]>.1?"bad":"acc"}), bk=part("coinage4Bank","bk",-300,0,{w:100,d:76,h:100}); return {B:[bk,...B],L:[under(bk,"은행"),above(B[8],`${num(a[8]*100)}명`,{tone:a[8]>.1?"bad":""}),above(B[0],`처음 ${S.k}명`,{tone:"mute"})]}; }},
      {n:"줄이 늘어요",k:"직접 해보기",h:"소문 뒤로 줄이 길어져요",
       b:`<p>처음 걱정한 사람 수를 고르고, 소문이 퍼진 횟수를 움직여 보세요. 은행 앞에 줄 선 사람이 늘어요.</p>`,
       c:S=>{ const f=casc(KQ[S.kq],0)[S.t]; return ctl(picks("처음 걱정한 사람","kq",KQ.map(v=>v+"명"),S.kq)+GAP+range("소문이 퍼진 횟수","t",S.t,0,8,1,S.t+"번","처음","여덟 번"))+`<p>줄 선 사람은 <b>${num(f*100)}명</b>, 찾으려는 돈은 ${num(f*D)}냥이에요. ${f>.1?"금고 10%를 넘었어요.":"아직 금고로 버틸 수 있어요."}</p>`; },
       r:`퍼지는 속도는 처음 사람 수에 따라 크게 달라져요. 너무 늦게 알아채면 줄은 이미 길어요.`,
       scene:S=>{ const f=casc(KQ[S.kq],0)[S.t], n=Math.round(f*100), cr=part("crowd","cr",-170,0,{w:210,d:150,n:Math.max(1,Math.min(30,n))}), bk=part("coinage4Bank","bk",110,0); return {B:[cr,bk],L:[under(cr,`줄 선 ${n}명`,{tone:f>.1?"bad":"mute"}),above(bk,"문 앞",{tone:"mute"})],W:[{...link(cr,bk),flow:n?go2(1.8,f>.1?"bad":"sun",Math.min(4,1+Math.floor(n/10))):null}]}; }},
      {n:"금고와 비교",k:"직접 해보기",h:"찾는 돈이 금고보다 많으면요?",
       b:`<p>1,000냥이 맡겨졌어요. 금고 비율과 처음 걱정한 사람 수를 정하고, 찾으려는 돈과 비교해 보세요.</p>`,
       c:S=>{ const f=fin(S.k3), v=D*RR[S.rq]/100, w=f*D; return ctl(picks("금고 비율","rq",RR.map(v=>v+"%"),S.rq)+GAP+range("처음 걱정한 사람","k3",S.k3,0,30,1,S.k3+"명","0명","30명"))+`<p>금고 ${num(v)}냥, 찾으려는 돈 ${num(w)}냥이에요. ${w<=v?"금고가 버텨요.":`<b>${num(w-v)}냥</b>이 모자라요.`}</p>`; },
       r:`금고를 늘리면 버티는 문턱이 올라가요. 하지만 믿음이 한꺼번에 무너지면 어떤 금고도 모자랄 수 있어요.`,
       scene:S=>{ const f=fin(S.k3), v=D*RR[S.rq]/100, w=f*D, B=chart([v,w],{x:-60,sp:190,w:90,d:90,unit:.17,id:"vs",lag:60,tone:i=>i?(w>v?"bad":"acc"):"sun"}), bk=part("coinage4Bank","bk",-260,0,{w:100,d:76,h:100}); return {B:[bk,...B],L:[under(bk,"은행"),above(B[0],`금고 ${num(v)}냥`,{tone:"sun"}),above(B[1],`찾는 돈 ${num(w)}냥`,{tone:w>v?"bad":""})]}; }},
      {n:"문 닫기",k:"직접 해보기",h:"은행이 잠깐 문을 닫으면요?",
       b:`<p>금고에는 100냥뿐인데 열네 명이 10냥씩 찾으러 왔어요. 문을 열어 둘 때와 닫을 때를 견줘 보세요.</p>`,
       c:S=>ctl(picks("은행의 선택","close",["문 열고 버티기","하루 문 닫기"],S.close))+`<p>${S.close?"문을 닫고 장부와 빌려준 돈을 살펴요. 오늘은 모두가 같은 처지예요. 대신 돈을 쓰려던 사람이 불편해요.":"먼저 온 열 명만 돈을 받고 <b>뒤의 네 명은 빈손</b>이에요. 줄을 선 순서가 운이 돼요."}</p>`,
       r:`문을 닫는 일을 휴업이라고 해요. 나라가 돈을 지원하거나 은행을 정리하는 시간을 벌어 줘요.`,
       scene:S=>{ const bk=part("coinage4Bank","bk",110,0,{st:S.close?"off":"ok"}), cr=part("crowd","cr",-190,0,{w:210,d:140,n:14}), B=[cr,bk], L=[under(cr,"열네 명"),above(bk,S.close?"쉬는 중":"문 열림",{tone:S.close?"mute":"ok"})];
         if(!S.close){ const t=stack("pd",110,125,10,{m:"green"}); B.push(t); L.push(under(t,"받은 100냥")); }
         return {B,L,W:[{...link(cr,bk),tone:S.close?"cut":"road",flow:S.close?null:go2(1.6,"sun",2)}]}; }},
      {n:"보호 제도",k:"직접 해보기",h:"돌려준다는 약속이 줄을 줄여요",
       b:`<p>나라나 모임이 “일정 금액까지는 대신 돌려줄게요” 하고 약속하면 사람들이 덜 서둘러요. 믿는 사람이 얼마나 되면 줄을 막을까요?</p>`,
       c:S=>{ const f=fin(8,S.p); return ctl(range("약속을 믿는 사람","p",S.p,0,100,10,S.p+"%","없음","모두"))+`<p>처음 8명이 걱정할 때 결국 <b>${num(f*100)}명</b>이 찾아가요. ${f>.1?"금고 10%를 넘어요.":"금고 10% 안이라 은행이 버텨요."}</p>`; },
       r:`보호하는 범위와 금액은 나라마다 달라요. 약속이 믿어져야 효과가 있어요.`,
       scene:S=>{ const a=casc(8,S.p), B=chart(a,{x:-100,sp:44,w:34,d:56,unit:170,id:"pr",lag:20,tone:i=>a[i]>.1?"bad":"green"}), sf=part("safe","sf",-300,0,{icon:"shield",m:S.p>=50?"green":"steel"}); return {B:[sf,...B],L:[under(sf,`믿는 사람 ${S.p}%`,{tone:S.p>=50?"ok":"mute"}),above(B[8],`${num(a[8]*100)}명`,{tone:a[8]>.1?"bad":"ok"})]}; }},
      {n:"소문 확인",k:"직접 해보기",h:"소문은 사실부터 확인해요",
       b:`<p>“은행이 위험하대요” 하는 말을 들었어요. 어디에서 들었는지에 따라 믿을 정도가 달라져요.</p>`,
       c:S=>ctl(picks("어디서 들었나요?","src",SRC.map(x=>x[0]),S.src))+`<p><b>${SRC[S.src][1]}.</b> ${SRC[S.src][2]}</p>`,
       r:`확인하는 법: 누가 말했는지, 숫자가 있는지, 서둘러 달라고 하는지를 봐요. 확인 전에는 줄을 서지 않아도 돼요.`,
       scene:S=>{ const o=[part("person","sr",-190,0,{m:"sun"}),part("doc","sr",-190,0,{w:70,d:24,h:84}),part("mail","sr",-190,0,{w:80,d:36,h:50,m:"bad"})][S.src], bk=part("coinage4Bank","bk",100,0), tn=SRC[S.src][3]; return {B:[o,bk],L:[under(o,SRC[S.src][0],{tone:tn==="ok"?"ok":"bad"}),above(bk,"은행",{tone:"mute"})],W:[{...link(o,bk),tone:tn==="ok"?"road":"cut",flow:tn==="ok"?go2(1.8,"green",1):null}]}; }},
      {n:"하루씩",k:"직접 해보기",h:"믿음이 은행을 지켜요",
       b:`<p>걱정한 사람 수와 금고 비율을 고르고 하루씩 지켜봐요.</p>`,
       c:S=>{ const f=casc(KQ[S.k7],0)[S.t], v=D*RQ[S.r7]/100, left=Math.max(0,v-f*D), end=casc(KQ[S.k7],0)[8]*D<=v; return ctl(picks("처음 걱정한 사람","k7",KQ.map(x=>x+"명"),S.k7)+GAP+picks("금고 비율","r7",RQ.map(x=>x+"%"),S.r7)+GAP+playBtn("day","하루씩 보기",800)+act("again","처음부터",1))+`<p>${S.t<8?`${S.t}번째 날, 금고 ${num(left)}냥이에요.`:end?"은행이 버텼어요.":"금고가 비어 문을 닫았어요."}</p>`; },
       r:`금고와 믿음, 둘 다 은행을 지켜요.`,
       scene:S=>{ const a=casc(KQ[S.k7],0), f=a[S.t], v=D*RQ[S.r7]/100, left=Math.max(0,v-f*D), end=a[8]*D<=v, n=Math.round(f*100), broke=left<=0&&f*D>v, cr=part("crowd","cr",-230,0,{w:190,d:130,n:Math.max(1,Math.min(30,n))}), bk=part("coinage4Bank","bk",20,0,{st:broke?"off":"ok"}), vt=stack("vt",230,0,Math.max(1,Math.ceil(left/50)),{st:left?"ok":"off"});
         return {B:[cr,bk,vt],L:[under(cr,`줄 선 ${n}명`,{tone:f>.1?"bad":"mute"}),above(bk,broke?"문을 닫았어요":S.t===8&&end?"버텼어요":"영업 중",{tone:broke?"bad":S.t===8&&end?"ok":"mute"}),under(vt,`금고 ${num(left)}냥`)],W:[{...link(cr,bk),flow:n?go2(1.8,f>.1?"bad":"sun",2):null},link(bk,vt)]}; }}
    ]};
})();

const GOLDSTD=(()=>{
  const stack=(id,x,y,n,o={})=>part("coinage4Coin",id,x,y,{n:Math.max(1,n),h:Math.max(9,n*5+3),...o});
  const G1=.5, BUY=80, GOLDS=[600,800,1000];
  const ERA=[["1914년","전쟁이 나자 여러 나라가 금으로 바꿔 주기를 잠시 멈췄어요. 전쟁 돈을 마련하려면 지폐를 더 찍어야 했기 때문이에요."],["1930년대","경제가 크게 나빠지자 금이 빠져나갔어요. 여러 나라가 금본위를 떠났어요."],["1971년","미국이 다른 나라 정부에 금으로 바꿔 주던 약속을 멈췄어요. 이후 나라 돈은 금에 직접 묶이지 않게 됐어요."]];
  const WHY=[["금으로 바꿔 줘요","옛 금본위의 힘이에요. 지폐를 가져오면 금으로 바꿔 준다는 약속이 값을 받쳤어요."],["세금을 이 돈으로 받아요","오늘의 힘이에요. 나라가 세금을 이 돈으로 받으니 사람들이 이 돈을 구해요."],["모두가 받아 줘요","오늘의 힘이에요. 가게와 사람이 서로 받아 주겠다는 믿음이 돈을 돈으로 만들어요."]];
  const rice=p=>2*p/100;
  return {id:"goldstd",title:"금본위와 바꿔 주는 약속",sub:"지폐는 종이지만, 금으로 바꿔 준다는 약속이 값을 받쳤어요.",legend:EX,key:"금본위 태환 금 보유량 지폐 바꿔 주는 약속 금값",
    init:()=>({step:0,n:8,g:1000,sold:80,gi:1,notes:1200,era:0,why:1,price:100}),
    goals:[["지폐와 금의 약속",0],["금이 정하는 한도",1],["나라끼리 금으로 계산",2],["금과 지폐 맞추기",3],["약속을 거둔 나라들",4],["오늘 돈의 힘",5],["금값이 변하면",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["지폐",S.n+"장",0],["바꿔 받을 금",num1(S.n*G1)+"g",1]];
      if(s===1) return [["가진 금",num(S.g)+"g",0],["찍을 수 있는 지폐",num(S.g/G1)+"장",1]];
      if(s===2){ const d=S.sold-BUY; return [["A나라 금",num(1000+d)+"g",1],["B나라 금",num(1000-d)+"g",1]]; }
      if(s===3){ const need=S.notes*G1, g=GOLDS[S.gi]; return [["가진 금",g+"g",0],["약속한 금",num(need)+"g",1],["차이",need===g?"딱 맞아요":need<g?`${num(g-need)}g 남아요`:`${num(need-g)}g 모자라요`,need>g?1:0]]; }
      if(s===4) return [["때",ERA[S.era][0],0],["금으로 바꿔 주기",S.era===0?"잠시 멈춤":"멈춤",1]];
      if(s===5) return [["돈을 받쳐 주는 것",WHY[S.why][0],1]];
      return [["금의 값",S.price+"%",0],["지폐 한 장으로",num1(rice(S.price))+"되",1]]; },
    steps:[
      {n:"바꿔 줘요",k:"직접 해보기",h:"지폐 한 장은 금 몇 g일까요?",
       b:`<p>금본위 나라의 은행은 “지폐를 가져오면 정해진 만큼 금으로 바꿔 줄게요” 하고 약속했어요. 이 약속이 지폐의 값을 받쳤어요.</p>`,
       c:S=>ctl(range("가진 지폐","n",S.n,1,20,1,S.n+"장","1장","20장"))+`<p>예시로 지폐 한 장은 금 0.5g이에요. ${S.n}장이면 <b>${num1(S.n*G1)}g</b>으로 바꿀 수 있어요.</p>`,
       r:`나라마다 지폐와 금의 비율이 달랐고, 그 비율이 나라 돈의 값이 됐어요. 위 비율은 예시예요.`,
       scene:S=>{ const nt=part("coinage4Note","nt",-190,0,{h:6+S.n*3,text:"지폐"}), gd=stack("gd",150,0,Math.max(1,Math.ceil(S.n*G1)),{m:"sun"}), bk=part("coinage4Bank","bk",-20,0,{w:100,d:76,h:100}); return {B:[nt,bk,gd],L:[under(nt,`지폐 ${S.n}장`),above(bk,"바꿔 줘요",{tone:"sun"}),under(gd,`금 ${num1(S.n*G1)}g`)],W:[link(nt,bk),{...link(bk,gd),flow:go2(1.6,"sun",2)}]}; }},
      {n:"금이 한도",k:"직접 해보기",h:"금이 모자라면 못 찍어요",
       b:`<p>바꿔 줄 금보다 지폐를 많이 찍으면 약속을 못 지켜요. 그래서 금의 양이 지폐의 <b>한도</b>가 돼요.</p>`,
       c:S=>ctl(range("나라가 가진 금","g",S.g,200,2000,100,num(S.g)+"g","200g","2,000g"))+`<p>금 ${num(S.g)}g이면 지폐는 최대 <b>${num(S.g/G1)}장</b>까지만 찍을 수 있어요.</p>`,
       r:`실제 나라 중에는 금의 일부만 쌓아 두고 지폐를 찍은 곳도 있었어요. 여기서는 모두 바꿔 줄 수 있는 경우를 봤어요.`,
       scene:S=>{ const gd=stack("gd",-190,0,Math.ceil(S.g/100),{m:"sun"}), nt=part("coinage4Note","nt",120,0,{h:8+S.g/2000*150,text:"한도"}); return {B:[gd,nt],L:[under(gd,`금 ${num(S.g)}g`),above(nt,`지폐 ${num(S.g/G1)}장까지`,{tone:"sun"})],W:[{...link(gd,nt),flow:go2(1.8,"sun",2)}]}; }},
      {n:"나라끼리",k:"직접 해보기",h:"모자란 값은 금으로 보내요",
       b:`<p>A나라가 B나라에서 80g어치 물건을 샀어요. B나라에 파는 물건값에 따라 금이 오가요.</p>`,
       c:S=>{ const d=S.sold-BUY; return ctl(range("A나라가 판 물건값","sold",S.sold,0,160,10,S.sold+"g","0g","160g"))+`<p>판 값 ${S.sold}g, 산 값 ${BUY}g이에요. ${d>0?`A나라가 <b>${d}g</b>을 더 받아요.`:d<0?`A나라가 <b>${-d}g</b>을 금으로 내줘요.`:"서로 같아서 금은 움직이지 않아요."}</p>`; },
       r:`금이 계속 빠져나가는 나라는 지폐 한도가 줄어서 돈을 거둬들이거나 물건 사기를 줄여야 했어요.`,
       scene:S=>{ const d=S.sold-BUY, a=part("tower","a",-210,0,{w:78,d:70,h:90,m:"white"}), b=part("tower","b",210,0,{w:78,d:70,h:90,m:"sun"}), ga=stack("ga",-210,125,Math.max(1,Math.round((1000+d)/100))), gb=stack("gb",210,125,Math.max(1,Math.round((1000-d)/100)));
         return {B:[a,b,ga,gb],L:[above(a,"A나라",{tone:"mute"}),above(b,"B나라",{tone:"mute"}),under(ga,`금 ${num(1000+d)}g`),under(gb,`금 ${num(1000-d)}g`)],W:[{...link(a,b,{off:-30}),flow:go2(1.8,"acc",1)},{...link(b,a,{off:30}),flow:go2(1.8,"mute",1)},...(d?[{p:d>0?[[170,125,2],[-170,125,2]]:[[-170,125,2],[170,125,2]],tone:"sun",arrow:1,flow:go2(1.4,"sun",2)}]:[])]}; }},
      {n:"맞추기",k:"직접 해보기",h:"금과 지폐를 딱 맞춰 봐요",
       b:`<p>가진 금을 고르고, 지폐를 몇 장 찍으면 약속과 금이 딱 맞는지 움직여 보세요.</p>`,
       c:S=>{ const need=S.notes*G1, g=GOLDS[S.gi]; return ctl(picks("가진 금","gi",GOLDS.map(v=>v+"g"),S.gi)+GAP+range("찍은 지폐","notes",S.notes,0,4000,100,num(S.notes)+"장","0장","4,000장"))+`<p>약속한 금 ${num(need)}g, 가진 금 ${g}g이에요. ${need===g?"<b>딱 맞아요.</b>":need<g?`금이 ${num(g-need)}g 남아요.`:`<b>${num(need-g)}g이 모자라요.</b> 모두 바꾸러 오면 약속을 못 지켜요.`}</p>`; },
       r:`옛 은행도 이 숫자를 맞추려고 애썼어요. 금이 모자라 보이면 사람들이 먼저 바꾸러 달려갔어요.`,
       scene:S=>{ const need=S.notes*G1, g=GOLDS[S.gi], B=chart([g,need],{x:-80,sp:190,w:90,d:90,unit:.2,id:"gm",lag:60,tone:i=>i?(need>g?"bad":need===g?"green":"acc"):"sun"}), nt=part("coinage4Note","nt",-290,0,{h:8,text:"약속"}); return {B:[nt,...B],L:[above(B[0],`가진 금 ${g}g`,{tone:"sun"}),under(B[1],`약속 ${num(need)}g`,{tone:need>g?"bad":"ok"})]}; }},
      {n:"거둔 약속",k:"직접 해보기",h:"금으로 바꿔 주던 약속이 사라졌어요",
       b:`<p>20세기에 여러 나라가 금으로 바꿔 주는 약속을 멈추거나 거뒀어요. 때를 골라 보세요.</p>`,
       c:S=>ctl(picks("언제일까요?","era",ERA.map(e=>e[0]),S.era))+`<p>${ERA[S.era][1]}</p>`,
       r:`나라마다 약속을 거둔 때와 방식이 달랐어요. 여기서는 널리 알려진 큰 흐름만 적었어요.`,
       scene:S=>{ const nt=part("coinage4Note","nt",-250,0,{h:8,text:"지폐"}), br=part("breaker","br",-30,0,{open:S.era===0?2:1}), gd=stack("gd",190,0,S.era===0?4:S.era===1?3:2,{m:"sun",st:S.era===2?"off":"ok"}); return {B:[nt,br,gd],L:[under(nt,"지폐"),above(br,S.era===0?"잠시 멈춤":"약속을 거둠",{tone:S.era===0?"sun":"bad"}),under(gd,"금")],W:[link(nt,br),{...link(br,gd),tone:"cut"}]}; }},
      {n:"오늘의 돈",k:"직접 해보기",h:"오늘의 돈은 무엇이 받쳐 줄까요?",
       b:`<p>오늘의 돈은 금 약속이 아니라, 나라가 법으로 정한 돈이고 세금을 낼 수 있고 모두가 받아 줘서 값을 가져요.</p>`,
       c:S=>ctl(picks("무엇이 돈을 받칠까요?","why",WHY.map(w=>w[0]),S.why))+`<p>${WHY[S.why][1]}</p>`,
       r:`돈의 값이 어디서 오는지는 여러 설명이 있어요. 오늘의 금융은 money 앱, 암호화 이야기는 net 앱에서 이어요.`,
       scene:S=>{ const nt=part("coinage4Note","nt",-250,0,{h:8,text:"돈"}), it=[stack("w0",170,-130,4,{m:"sun"}),part("doc","w1",170,0,{w:44,d:18,h:56}),part("crowd","w2",170,130,{w:110,d:90,n:5})];
         return {B:[nt,...it],L:[under(nt,"돈"),above(it[0],"금 약속",{tone:S.why===0?"sun":"mute"}),above(it[1],"세금",{tone:S.why===1?"sun":"mute"}),under(it[2],"서로 받아 줘요",{tone:S.why===2?"sun":"mute"})],W:[{...link(nt,it[S.why],{at:-100}),flow:go2(1.6,"sun",2)}]}; }},
      {n:"금값 변화",k:"직접 해보기",h:"금의 값이 오르내리면요?",
       b:`<p>금본위에서는 지폐가 금에 묶여 있어요. 그래서 금의 값이 바뀌면 지폐 한 장으로 살 수 있는 물건도 바뀌어요.</p>`,
       c:S=>ctl(range("물건에 견준 금의 값","price",S.price,50,200,10,S.price+"%","낮음","높음"))+`<p>금값이 100%일 때 지폐 한 장은 쌀 2되예요(예시). 지금은 <b>${num1(rice(S.price))}되</b>예요. ${S.price>100?"금이 귀해져서 물건 값이 내려가요.":S.price<100?"금이 흔해져서 물건 값이 올라가요.":"그대로예요."}</p>`,
       r:`금을 많이 캐거나 모자라는 일이 물가에 영향을 줬어요. 금본위도 물가를 늘 똑같이 지키지는 못했어요.`,
       scene:S=>{ const nt=part("coinage4Note","nt",-230,0,{h:8,text:"1장"}), gd=stack("gd",-30,0,2,{m:"sun"}), ri=part("pack","ri",190,0,{w:60,d:50,h:Math.max(10,rice(S.price)*28),text:"쌀",fs:15}); return {B:[nt,gd,ri],L:[under(nt,"지폐 한 장"),under(gd,"금 0.5g"),above(ri,`쌀 ${num1(rice(S.price))}되`,{tone:"sun"})],W:[link(nt,gd),{...link(gd,ri),flow:go2(1.8,"sun",2)}]}; }}
    ]};
})();

const INFLATE=(()=>{
  const stack=(id,x,y,n,o={})=>part("coinage4Coin",id,x,y,{n:Math.max(1,n),h:Math.max(9,n*5+3),...o});
  const CASE=[["로마 은화","은의 양을 조금씩 줄여 같은 은으로 동전을 더 많이 만들었어요. 동전 한 닢이 가진 값은 점차 떨어졌어요."],["조선 당백전","동전에 정한 값(액면)이 실제 구리 값보다 훨씬 컸어요. 값이 맞지 않아 물가가 올랐다고 전해져요."],["독일 1923년","돈을 마구 찍어 돈이 넘쳤어요. 가게 값표를 하루에도 몇 번씩 고쳤다고 해요."]];
  const WAGE=[["안 올라요",0],["절반만 올라요",.5],["같이 올라요",1]];
  const bread=m=>100*Math.pow(4,m), lg=v=>Math.log10(v);
  const years=r=>Math.log(2)/Math.log(1+r/100);
  const real=(r,wi)=>100*Math.pow((1+WAGE[wi][1]*r/100)/(1+r/100),3);
  return {id:"inflate",title:"물가가 오른 옛 사례",sub:"돈이 넘치거나 값이 거짓이면 물건 값이 올라요.",legend:EX,key:"물가 인플레이션 당백전 로마 은화 독일 1923 구매력 월급 물가 지수",
    init:()=>({step:0,m:200,sv:5,eq:5,mo:6,r:10,wi:0,cs:0,rt:5}),
    goals:[["돈이 늘면 값이 올라요",0],["로마 은화 이야기",1],["당백전의 액면과 실제",2],["독일 1923년 빵 값",3],["월급의 구매력",4],["세 사례 견주기",5],["물가 지수 읽기",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["마을의 돈",num(S.m)+"냥",0],["물건 한 개 값",num1(S.m/100)+"냥",1]];
      if(s===1) return [["은 함량",S.sv*10+"%",0],["같은 물건 값",num1(10/S.sv)+"닢",1]];
      if(s===2) return [["정한 값",100+"닢",0],["실제 값어치",S.eq+"닢",1],["차이",100-S.eq+"닢",1]];
      if(s===3) return [["달",S.mo+1+"월",0],["빵 한 덩이(예시)",big(bread(S.mo))+"마르크",1]];
      if(s===4) return [["물가 오름",S.r+"%",0],["3년 뒤 살 수 있는 양",num(real(S.r,S.wi))+"%",1]];
      if(s===5) return [["사례",CASE[S.cs][0],0]];
      return [["해마다",S.rt+"%",0],["값이 두 배가 되기까지",num1(years(S.rt))+"년",1]]; },
    steps:[
      {n:"돈이 늘면",k:"직접 해보기",h:"물건은 그대로, 돈만 늘어요",legend:SIM,
       b:`<p>마을에 물건이 100개 있어요. 물건은 그대로인데 마을의 돈이 늘면 한 개의 값은 어떻게 될까요?</p>`,
       c:S=>ctl(range("마을의 돈","m",S.m,100,500,50,num(S.m)+"냥","100냥","500냥"))+`<p>${num(S.m)}냥 ÷ 물건 100개 = 한 개에 평균 <b>${num1(S.m/100)}냥</b>이에요. ${S.m>200?"돈이 늘면 값이 올라요.":S.m<200?"돈이 줄면 값이 내려가요.":"돈이 2배가 되면 값도 2배예요."}</p>`,
       r:`아주 단순한 모형이에요. 실제 물가는 사람들이 돈을 얼마나 빨리 쓰는지와 물건이 얼마나 나는지에도 달려 있어요.`,
       scene:S=>{ const st=stack("mn",-210,0,Math.round(S.m/50),{m:"sun"}), gs=seq(4,i=>part("pack","g"+i,60+(i%2)*80,-40+Math.floor(i/2)*80,{h:34})); return {B:[st,...gs],L:[under(st,`돈 ${num(S.m)}냥`),above(gs[0],"물건 100개",{tone:"mute"}),under(gs[3],`한 개에 ${num1(S.m/100)}냥`,{tone:"sun"})],W:[{...link(st,gs[0],{at:-100}),flow:go2(1.8,"sun",2)}]}; }},
      {n:"로마 은화",k:"직접 해보기",h:"은을 줄이면 값은 어떻게 될까요?",
       b:`<p>로마의 은화는 시간이 지나며 은 함량이 점차 줄었어요. 은이 줄수록 같은 물건에 필요한 동전은 어떻게 될까요?</p>`,
       c:S=>ctl(range("은 함량","sv",S.sv,1,10,1,S.sv*10+"%","10%","100%"))+`<p>예시로 은 100%일 때 은화 1닢이 빵 한 개 값이에요. 은이 ${S.sv*10}%면 같은 빵에 <b>${num1(10/S.sv)}닢</b>이 필요해요.</p>`,
       r:`사람들은 동전의 은 무게를 따졌어요. 그래서 은이 줄면 같은 물건에 동전이 더 필요해졌어요. 숫자는 예시예요.`,
       scene:S=>{ const cn=stack("cn",-230,0,1,{m:S.sv>=7?"steel":S.sv>=4?"card":"bad",hole:0,text:S.sv*10+"%"}), B=chart([1,10/S.sv],{x:-20,sp:150,w:80,d:80,unit:12,id:"rm",lag:60,tone:i=>i?"bad":"acc"}); return {B:[cn,...B],L:[under(cn,"은화 한 닢"),above(B[0],"은 100%일 때 1닢"),above(B[1],`${num1(10/S.sv)}닢`,{tone:S.sv<10?"bad":"ok"})]}; }},
      {n:"당백전",k:"직접 해보기",h:"정한 값과 실제 값은 달라요",
       b:`<p>1866년 조선은 경복궁을 다시 짓는 돈이 필요해 당백전을 찍었어요. 한 닢을 상평통보 100닢으로 쳤어요.</p>`,
       c:S=>ctl(range("실제 구리 값어치","eq",S.eq,5,100,5,S.eq+"닢","5닢","100닢"))+`<p>나라가 정한 값 100닢, 구리로 따진 값 ${S.eq}닢이에요. 차이 <b>${100-S.eq}닢</b>만큼 사람들은 받기 싫어해요.</p>`,
       r:`실제 구리 무게와 비율은 여기서 예시로만 썼어요. 당백전은 오래 못 쓰고 멈췄고 물가가 올랐다고 전해져요.`,
       scene:S=>{ const cn=part("coinage4Coin","cn",-250,0,{n:1,h:12,m:"card",hole:1,w:80,d:80}), B=chart([100,S.eq],{x:-40,sp:160,w:80,d:80,unit:1.4,id:"db",lag:60,tone:i=>i?"sun":"bad"}); return {B:[cn,...B],L:[under(cn,"당백전"),above(B[0],"정한 값 100닢",{tone:"bad"}),above(B[1],`실제 ${S.eq}닢`,{tone:"sun"})]}; }},
      {n:"독일 1923",k:"직접 해보기",h:"빵 한 덩이 값이 달마다 뛰었어요",legend:"1923년 독일 물가 폭등은 널리 알려졌지만, 빵 값은 예시예요.",
       b:`<p>1923년 독일에서는 돈을 마구 찍어 물가가 하늘로 치솟았어요. 달을 옮기며 빵 값을 따라가 보세요.</p>`,
       c:S=>ctl(range("달","mo",S.mo,0,11,1,S.mo+1+"월","1월","12월"))+`<p>빵 한 덩이가 <b>${big(bread(S.mo))}마르크</b>예요(예시). 한 달에 4배씩 오른다고 쳤어요. 막대는 10배마다 한 칸 올라가요.</p>`,
       r:`이때는 월급을 받으면 값이 오르기 전에 바로 써야 했다고 해요. 숫자는 이야기를 돕는 예시예요.`,
       scene:S=>{ const v=seq(12,i=>(lg(bread(i))-1.5)*22), B=chart(v,{sp:36,w:28,d:50,unit:1,id:"br",lag:15,tone:i=>i===S.mo?"sun":i<S.mo?"acc":"card"}); return {B,L:[above(B[S.mo],`${big(bread(S.mo))}마르크`,{tone:"sun"}),{id:"ax",x:0,y:50,z:0,dy:46,text:"1월에서 12월까지",tone:"mute"}]}; }},
      {n:"월급 구매력",k:"직접 해보기",h:"월급은 그대로인데 값이 오르면",legend:SIM,
       b:`<p>월급은 100냥이에요. 물가와 월급이 오르는 정도로 3년 뒤를 봐요.</p>`,
       c:S=>{ const v=real(S.r,S.wi); return ctl(range("해마다 물가 오름","r",S.r,0,50,5,S.r+"%","0%","50%")+GAP+picks("월급","wi",WAGE.map(w=>w[0]),S.wi))+`<p>3년 뒤 살 수 있는 양은 처음의 <b>${num(v)}%</b>예요. ${v>=99?"월급이 따라 올라 괜찮아요.":v<50?"반도 못 사요.":"살 양이 줄었어요."}</p>`; },
       r:`살 수 있는 양을 구매력이라고 해요.`,
       scene:S=>{ const v=real(S.r,S.wi), B=chart([100,v],{x:-50,sp:150,w:80,d:80,unit:1.5,id:"wg",lag:60,tone:i=>i?(v>=99?"green":"bad"):"acc"}), p=part("person","me",-260,0,{m:"sun"}); return {B:[p,...B],L:[under(p,"월급 100냥"),above(B[0],"처음 100%"),above(B[1],`3년 뒤 ${num(v)}%`,{tone:v>=99?"ok":"bad"})]}; }},
      {n:"세 사례",k:"직접 해보기",h:"무엇이 값을 흔들었을까요?",
       b:`<p>세 이야기는 모두 돈의 값이 흔들린 일이에요. 하나씩 눌러 원인을 견줘 보세요.</p>`,
       c:S=>ctl(picks("사례","cs",CASE.map(c=>c[0]),S.cs))+`<p>${CASE[S.cs][1]}</p>`,
       r:`공통점은 사람들이 돈의 값을 믿지 못하게 됐다는 점이에요. 그래서 같은 물건에 더 많은 돈을 불렀어요.`,
       scene:S=>{ const it=S.cs===0?part("coinage4Coin","it",-60,0,{n:1,h:12,m:"card",w:80,d:80,text:"은 줄임"}):S.cs===1?part("coinage4Coin","it",-60,0,{n:1,h:12,m:"card",hole:1,w:80,d:80,text:"100"}):part("coinage4Note","it",-60,0,{h:40,w:130,d:76,text:"쌓인 돈",fs:18}), gd=part("pack","gd",190,0,{h:34,text:"물건",fs:14}); return {B:[it,gd],L:[under(it,CASE[S.cs][0]),under(gd,"값이 올라요",{tone:"bad"})],W:[{...link(it,gd),flow:go2(1.8,"bad",2)}]}; }},
      {n:"물가 지수",k:"직접 해보기",h:"해마다 오르면 몇 년에 두 배일까요?",legend:SIM,
       b:`<p>물가를 숫자 하나로 나타낸 것이 <b>물가 지수</b>예요. 처음을 100으로 두고 해마다 오르는 비율을 골라 보세요.</p>`,
       c:S=>ctl(range("해마다 오르는 비율","rt",S.rt,1,20,1,S.rt+"%","1%","20%"))+`<p>해마다 ${S.rt}%씩 오르면 값이 두 배가 되는 데 <b>${num1(years(S.rt))}년</b>이 걸려요. 25년 뒤 지수는 ${big(100*Math.pow(1+S.rt/100,25))}이에요.</p>`,
       r:`오늘도 물가는 지수로 재요. 오늘의 물가와 이자는 money 앱에서 이어서 배워요.`,
       scene:S=>{ const v=seq(6,i=>100*Math.pow(1+S.rt/100,i*5)), mx=Math.max(...v), B=chart(v,{sp:70,w:50,d:60,unit:170/mx,id:"ix",lag:40,tone:i=>v[i]>=200?"bad":"acc"}); return {B,L:[above(B[0],"처음 100",{tone:"mute"}),above(B[5],`25년 뒤 ${big(v[5])}`,{tone:"bad"})]}; }}
    ]};
})();

const PRICEHIST=(()=>{
  const stack=(id,x,y,n,o={})=>part("coinage4Coin",id,x,y,{n:Math.max(1,n),h:Math.max(9,n*5+3),...o});
  const RICE=20, ITEMS=[["달걀",2,"개"],["짚신",10,"켤레"],["숯",5,"자루"],["기름",40,"병"]];
  const price=y=>Math.round(RICE*Math.pow(100/y,1.5));
  const SEA=[["풍년",150],["평년",100],["흉년",50]], CASH=[60,120,240];
  const YARD=[["쌀 한 되","농사짓는 나라에서는 쌀이 누구나 아는 잣대였어요. “쌀 두 되짜리 일”처럼 값을 말했어요."],["베 한 필","옷감(베)은 오랫동안 돈처럼 쓰였어요. 조선 초기에는 쌀과 베가 돈 노릇을 했어요."],["은 한 냥","큰 거래에서는 은을 무게로 달아 값을 말했어요."],["엽전 한 닢","17세기부터 상평통보가 널리 쓰이면서 값을 닢으로 말하는 일이 늘었어요."]];
  const PM=(()=>{ const r=rng(7); return seq(12,m=>Math.round(20+9*Math.cos((m-3)/12*2*Math.PI)+(r()-.5)*4)); })();
  const PATH=["물물교환","조개·쇠붙이","동전","종이돈·어음","은행·금본위","물가와 믿음"];
  const nextOpts=n=>{ const c=[n,(n+2)%6,(n+4)%6]; return c.map((_,i)=>c[(i+n)%3]); };
  const SC=[["흉년이 들어 쌀값이 올랐어요.",0],["값 낮은 동전이 늘어 물건 값이 올랐어요.",1],["은행 소문에 사람들이 달려갔어요.",2]];
  const AN=[["물건 부족","물건이 줄면 살 수 있는 양이 줄어요."],["돈값 하락","돈값이 떨어지면 더 많은 돈을 불러요."],["믿음 흔들림","믿음이 흔들리면 한꺼번에 찾으러 가요."]];
  return {id:"pricehist",title:"쌀값으로 보는 옛 물가",sub:"쌀 한 되가 무엇과 바뀌었는지 보면 살림이 보여요.",legend:EX,key:"쌀값 물가 흉년 풍년 장부 잣대 구매력 믿음의 길",
    init:()=>({step:0,it:0,y:100,sea:1,cash:1,yd:0,mo:8,ord:1,pk:-1,wrong:0,sc:0,an:-1}),
    enter:S=>{ if(S.step===5){ S.ord=1; S.pk=-1; S.wrong=0; } if(S.step===6) S.an=-1; },
    changed:(S,k)=>{ if(k==="pk"){ if(nextOpts(S.ord)[S.pk]===S.ord){ S.ord++; S.pk=-1; S.wrong=0; } else S.wrong=1; } if(k==="sc") S.an=-1; },
    acts:{again:S=>{ S.ord=1; S.pk=-1; S.wrong=0; }},
    goals:[["쌀 한 되로 살 수 있는 것",0],["흉년과 풍년의 값 변화",1],["같은 돈으로 살 수 있는 양",2],["시대마다 다른 잣대",3],["물가를 적은 장부",4],["돈이 믿음으로 이어진 길",5],["직접 고르기",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const [n,p,u]=ITEMS[S.it]; return [["쌀 한 되",RICE+"닢",0],[n+" 한 "+u,p+"닢",0],["살 수 있는 양",num1(RICE/p)+u,1]]; }
      if(s===1) return [["수확",S.y+"%",0],["쌀 한 되 값",price(S.y)+"닢",1]];
      if(s===2){ const p=SEA[S.sea][1], pr=price(p); return [["그때 쌀값",pr+"닢",0],["살 수 있는 쌀",num1(CASH[S.cash]/pr)+"되",1]]; }
      if(s===3) return [["잣대",YARD[S.yd][0],1]];
      if(s===4){ const a=PM.slice(0,S.mo); return [["달 수",S.mo+"달",0],["가장 비쌌던 값",Math.max(...a)+"닢",1],["평균",num1(mean(a))+"닢",0]]; }
      if(s===5) return [["이어 놓은 걸음",S.ord+" / 6",1]];
      return [["고른 상황",S.sc+1+"번",0],["답",S.an<0?"–":S.an===SC[S.sc][1]?"맞아요":"다시",S.an===SC[S.sc][1]?1:0]]; },
    steps:[
      {n:"쌀 한 되",k:"직접 해보기",h:"쌀 한 되면 무엇을 살까요?",
       b:`<p>옛날에는 쌀이 값을 재는 잣대였어요. 쌀 한 되가 엽전 20닢이라고 하고(예시), 무엇을 살 수 있는지 보세요.</p>`,
       c:S=>{ const [n,p,u]=ITEMS[S.it]; return ctl(picks("무엇과 바꿀까요?","it",ITEMS.map(x=>x[0]),S.it))+`<p>${n} 한 ${u}은 ${p}닢이에요. 쌀 한 되(${RICE}닢)로 <b>${num1(RICE/p)}${u}</b>를 살 수 있어요.</p>`; },
       r:`값은 때와 곳마다 달랐어요. 여기 숫자는 값을 견주는 연습을 위한 예시예요.`,
       scene:S=>{ const [n,p,u]=ITEMS[S.it], q=RICE/p, c=Math.max(1,Math.ceil(q)), rc=part("pack","rc",-250,0,{w:60,d:50,h:46,text:"쌀",fs:15,m:"card"}), gs=seq(c,i=>part("pack","gd"+i,20+(i%5)*70,(Math.floor(i/5)-.5)*80+(c<=5?40:0),{w:42,d:38,h:i===c-1&&q<c?Math.max(10,(q-(c-1))*30):30,m:"sun"}));
         return {B:[rc,...gs],L:[under(rc,`쌀 한 되 ${RICE}닢`),above(gs[0],`${n} ${num1(q)}${u}`,{tone:"sun"})],W:[{...link(rc,gs[0],{at:-110}),flow:go2(1.8,"sun",2)}]}; }},
      {n:"흉년 풍년",k:"직접 해보기",h:"농사가 달라지면 값도 달라져요",
       b:`<p>쌀이 많이 나면 값이 내리고 적게 나면 값이 올라요. 수확량을 움직여 한 되 값을 보세요.</p>`,
       c:S=>ctl(range("그해 수확량","y",S.y,50,150,10,S.y+"%","흉년","풍년"))+`<p>평년의 ${S.y}%를 거두면 쌀 한 되가 <b>${price(S.y)}닢</b>이에요. ${S.y<80?"모자라서 값이 크게 올라요.":S.y>120?"넉넉해서 값이 내려요.":"평년과 비슷해요."}</p>`,
       r:`값이 오르내리는 정도는 흉년의 크기, 쌀을 쌓아 둔 양, 나라의 대책에 따라 달랐어요. 위 식은 단순한 예시예요.`,
       scene:S=>{ const n=Math.round(S.y/10), sk=seq(n,i=>part("pack","sk"+i,-290+(i%5)*70,-60+Math.floor(i/5)*70,{w:42,d:38,h:30,m:"card"})), bar=part("bar","pr",190,0,{w:80,d:70,h:Math.max(6,price(S.y)*2.5),m:price(S.y)>30?"bad":"acc",grow:1}); return {B:[...sk,bar],L:[above(sk[0],`수확 ${S.y}%`,{tone:"mute"}),above(bar,`한 되 ${price(S.y)}닢`,{tone:price(S.y)>30?"bad":"ok"})],V:[[190,0,160]]}; }},
      {n:"살 수 있는 양",k:"직접 해보기",h:"같은 돈, 다른 때, 얼마나 달라질까요?",legend:SIM,
       b:`<p>풍년 11닢, 평년 20닢, 흉년 57닢이라고 해요(예시). 같은 돈으로 때마다 쌀을 얼마나 살 수 있을까요?</p>`,
       c:S=>{ const pr=price(SEA[S.sea][1]); return ctl(picks("그때는","sea",SEA.map(x=>x[0]),S.sea)+GAP+picks("가진 돈","cash",CASH.map(v=>v+"닢"),S.cash))+`<p>${CASH[S.cash]}닢 ÷ ${pr}닢 = <b>${num1(CASH[S.cash]/pr)}되</b>예요. 흉년에는 풍년의 ${num(price(150)/price(50)*100)}%밖에 못 사요.</p>`; },
       r:`돈의 숫자가 같아도 살 수 있는 양은 달라요. 이것이 구매력이에요.`,
       scene:S=>{ const q=SEA.map(x=>CASH[S.cash]/price(x[1])), mx=Math.max(...q), B=chart(q,{x:-150,sp:150,w:80,d:80,unit:170/mx,id:"qs",lag:60,tone:i=>i===S.sea?"sun":"acc"}); return {B,L:B.map((b,i)=>above(b,`${SEA[i][0]} ${num1(q[i])}되`,{tone:i===S.sea?"sun":"mute"}))}; }},
      {n:"잣대",k:"직접 해보기",h:"시대마다 값을 말하는 잣대가 달랐어요",
       b:`<p>쌀 한 되만 값의 잣대는 아니었어요. 시대와 거래에 따라 다른 것으로 값을 말했어요.</p>`,
       c:S=>ctl(picks("무엇으로 말했을까요?","yd",YARD.map(y=>y[0]),S.yd))+`<p>${YARD[S.yd][1]}</p>`,
       r:`한 나라 안에서도 여러 잣대가 함께 쓰였어요. 작은 값은 쌀이나 엽전으로, 큰 값은 은으로 말하는 식이었어요.`,
       scene:S=>{ const it=[part("pack","yd",-150,0,{w:60,d:50,h:46,text:"쌀",fs:15,m:"card"}),part("pack","yd",-150,0,{w:70,d:40,h:22,text:"베",fs:15,m:"violet"}),stack("yd",-150,0,4,{m:"steel"}),stack("yd",-150,0,5,{m:"card",hole:1})][S.yd], gd=part("pack","gd",150,0,{w:50,d:44,h:34,text:"물건",fs:14}); return {B:[it,gd],L:[under(it,YARD[S.yd][0]),under(gd,"값을 말해요",{tone:"mute"})],W:[{...link(it,gd),flow:go2(1.8,"sun",2)}]}; }},
      {n:"장부",k:"직접 해보기",h:"값을 적어 둔 기록을 읽어요",legend:"장부 숫자는 예시예요.",
       b:`<p>관청과 가게는 장부에 쌀값을 달마다 적어 두었어요. 몇 달치를 읽는지 정해서 값의 흐름을 보세요.</p>`,
       c:S=>{ const a=PM.slice(0,S.mo), mx=Math.max(...a), mn=Math.min(...a); return ctl(range("읽을 달 수","mo",S.mo,3,12,1,S.mo+"달","3달","12달"))+`<p>${S.mo}달 동안 가장 비쌌던 값은 <b>${mx}닢</b>(${a.indexOf(mx)+1}월), 가장 쌌던 값은 ${mn}닢(${a.indexOf(mn)+1}월), 평균은 ${num1(mean(a))}닢이에요.</p>`; },
       r:`봄에는 지난 곡식이 떨어지고 새 곡식이 나오기 전이라 값이 오르는 일이 많았어요. 기록이 있어야 이런 흐름을 알 수 있어요.`,
       scene:S=>{ const B=chart(PM,{sp:36,w:28,d:50,unit:4,id:"pm",lag:15,tone:i=>i>=S.mo?"card":PM[i]===Math.max(...PM.slice(0,S.mo))?"bad":"acc"}), mx=Math.max(...PM.slice(0,S.mo)); return {B,L:[above(B[PM.slice(0,S.mo).indexOf(mx)],`${mx}닢`,{tone:"bad"}),{id:"lg",x:0,y:50,z:0,dy:46,text:`${S.mo}달 읽었어요`,tone:"mute"}]}; }},
      {n:"믿음의 길",k:"직접 해보기",h:"돈이 이어 온 길을 순서대로 놓아요",
       b:`<p>물건끼리 바꾸던 때에서 오늘까지, 돈은 믿음을 얻는 쪽으로 이어졌어요. 다음에 올 걸음을 골라 이어 보세요.</p>`,
       c:S=>{ const done=S.ord>=6, o=nextOpts(S.ord); return ctl(done?act("again","처음부터 다시"):picks("다음에 올 것은?","pk",o.map(i=>PATH[i]),S.pk))+`<p>${done?"모두 이었어요. 물건 → 쇠붙이 → 동전 → 종이돈 → 은행 → 물가의 믿음으로 이어졌어요.":S.wrong?"그 다음 걸음은 아니에요. 앞 장에서 배운 순서를 떠올려 봐요.":`${S.ord}번째까지 놓았어요. 바로 다음에 생긴 것을 골라요.`}</p>`; },
       r:`돈이 바뀐 이유는 늘 같았어요. 더 가볍고, 더 믿을 수 있고, 더 편한 것을 찾아서예요.`,
       scene:S=>{ const mk=[(o)=>part("pack","st0",0,0,{w:56,d:48,h:40,text:"쌀",fs:14,m:"card",...o}),(o)=>stack("st1",0,0,3,{m:"steel",...o}),(o)=>stack("st2",0,0,2,{m:"sun",hole:1,...o}),(o)=>part("coinage4Note","st3",0,0,{h:8,...o}),(o)=>part("coinage4Bank","st4",0,0,{w:90,d:70,h:90,...o}),(o)=>part("clock","st5",0,0,{t:.7,...o})];
         const B=mk.map((f,i)=>{ const p=f(i<S.ord?{}:{st:"off",m:"off"}); return {...p,x:-300+i*120-p.w/2,y:-p.d/2}; }); return {B,L:B.map((b,i)=>(i%2?under:above)(b,i<S.ord?PATH[i]:"?",{tone:i<S.ord?"sun":"mute"})),W:seq(5,i=>({p:[[-300+i*120+34,0,2],[-300+(i+1)*120-34,0,2]],tone:i+1<S.ord?"road":"cut",arrow:i+1<S.ord}))}; }},
      {n:"맞혀 봐요",k:"직접 해보기",h:"값이 흔들린 까닭을 골라요",
       b:`<p>상황을 고르고 까닭을 맞혀 보세요.</p>`,
       c:S=>{ const ok=S.an===SC[S.sc][1]; return ctl(picks("상황","sc",SC.map((_,i)=>`${i+1}번`),S.sc)+picks("까닭은?","an",AN.map(a=>a[0]),S.an))+`<p><b>${SC[S.sc][0]}</b></p><p>${S.an<0?"까닭을 골라 보세요.":ok?`맞아요. ${AN[S.an][1]}`:"다시 생각해 봐요."}</p>`; },
       r:`물가는 물건의 양과 돈에 대한 믿음에 따라 움직여요.`,
       scene:S=>{ const ok=S.an===SC[S.sc][1], l=[part("pack","qs",-190,0,{w:60,d:50,h:20,text:"쌀",fs:15,m:"card"}),stack("qs",-190,0,6,{m:"card",hole:1}),part("coinage4Bank","qs",-190,0,{w:100,d:76,h:100,st:S.an>=0&&!ok?"off":"ok"})][S.sc], rs=part("pack","rs",150,0,{w:50,d:44,h:34,text:S.an<0?"?":ok?"맞아요":"다시",fs:14,m:S.an<0?"card":ok?"green":"bad"}); return {B:[l,rs],L:[under(l,["흉년","낮은 값의 동전","소문"][S.sc]),above(rs,S.an<0?"고르기":ok?"맞아요":"다시",{tone:S.an<0?"mute":ok?"ok":"bad"})],W:[link(l,rs)]}; }}
    ]};
})();
