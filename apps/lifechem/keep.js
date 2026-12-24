/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";

// 윗면에서 본 입자와 결합
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const disk=(id,x,y,z,d,h,tone="")=>({id,x:x-d/2,y:y-d/2,z,w:d,d,h,tone,...CYL});
const tag=(id,x,y,z,text,dy=-36)=>({id,x,y,z,text,dy});
const link=(from,to,tone="solid thick")=>({from,to,tone});
const example="입자 수와 배치는 설명을 위해 만든 예시예요.";
const fresh=values=>({init:()=>({step:0,...values}),enter:S=>Object.assign(S,values),acts:{}});
const slider=(S,key,label,max,unit="개",min=0,step=1)=>ctl(range(label,key,S[key],min,max,step,S[key]+unit,min+unit,max+unit));
const choose=(S,key,label,opts)=>ctl(picks(label,key,opts,S[key]));
const gram=n=>+n.toFixed(2)+" g";

// 1. 비누
const L1=(()=>{
  function soap(i,x,y,a,size=1){
    const u=Math.cos(a),v=Math.sin(a),point=(r,t)=>[x+size*(r*u-t*v),y+size*(r*v+t*u)];
    return [disk("head"+i,x,y,12,32*size,13,"acc"),
      prism("tail"+i,[point(17,-6),point(88,-6),point(88,6),point(17,6)],{axis:"z",z:12,t:8,tone:"sun thin"})];
  }
  function ring(n,lift=0){
    const B=[disk("oil",0,0,10,118,16,"dark")];
    for(let i=0;i<n;i++){
      const a=i*Math.PI/6;
      B.push(...soap(i,150*Math.cos(a),150*Math.sin(a),a+Math.PI));
    }
    B.forEach(b=>b.z+=lift);
    // 소매와 목둘레가 보이는 셔츠 위에서 기름때가 떨어져요.
    B.push(prism("cloth",[[-60,-202],[-44,-169],[0,-156],[44,-169],[60,-202],[155,-202],[244,-100],[186,-45],[150,-78],
      [150,206],[-150,206],[-150,-78],[-186,-45],[-244,-100],[-155,-202]],
      {axis:"z",z:-8,t:16}));
    if(lift) for(const side of [-1,1]){
      for(let i=0;i<3;i++) B.push(disk("water"+side+i,side*(160-i*32),-side*(90+i*32),100+i*48,19,11,"acc thin"));
    }
    return {B,V:[[-185,-185,160],[185,185,0]],W:lift?[-1,1].map(j=>({
      p:[[j*115-32,-j*115+32,60],[j*115+32,-j*115-32,60]],tone:"acc thick",arrow:1})):[]};
  }
  return {id:"soap",title:"비누가 때를 빼는 법",sub:"셔츠에 묻은 기름 한 방울을 비눗물이 어떻게 데려가는지 봐요.",legend:example,
    ...fresh({n:4,hard:2}),
    goals:[["비누의 머리와 꼬리",0],["물방울과 표면 장력",1],["미셀이 품은 기름",3],["센물과 비누 찌꺼기",4]],
    hud:S=>[[["둥근 머리","물 쪽"],["긴 꼬리","기름 쪽"]],[["물 표면","공기와의 경계"],["표면 장력","비누로 감소",1]],
      [["둘러싼 비누",S.n+"개",1],["빈자리",12-S.n+"곳"]],[["안쪽","기름때"],["바깥쪽","친수성 머리"]],
      [["찌꺼기에 묶임",2*S.hard+"개"],["남은 비누",8-2*S.hard+"개",1]]][S.step],
    steps:[
      {n:"두 얼굴",k:"개념",h:"비누 한 가닥의 양쪽 끝을 봐요",
       b:"<p>비누의 둥근 <b>머리</b>는 물과 잘 어울려요. 이런 성질을 친수성이라고 해요. 긴 노란 <b>꼬리</b>는 기름과 잘 어울려요.</p><p>물과 기름이 맞닿은 곳에서 어느 쪽을 향할지 짐작해 보세요.</p>",
       scene:()=>({B:soap(0,-110,0,0,3),L:[tag("h",-110,0,70,"머리"),tag("t",95,0,70,"꼬리")]})},
      {n:"표면 장력",k:"원리",h:"물방울은 왜 동그랄까요?",
       b:"<p>물 분자끼리 끌어당겨서 물 표면은 되도록 작아지려 해요. 이때 표면을 팽팽하게 당기는 힘을 길이로 나눈 값이 <b>표면 장력</b>이에요.</p><p>비누가 수면에 줄지어 서면 표면 장력이 낮아져 물이 천을 더 잘 적셔요.</p>",
       scene:()=>({B:[{id:"water",x:-205,y:-60,z:0,w:410,d:120,h:76,tone:"acc"},...many(6,i=>({id:"head"+i,x:i*64-175,y:-14,z:76,w:30,d:28,h:30,...WHEEL})),
         ...many(6,i=>rod("tail"+i,[i*64-160,108],[i*64-140,184],{y:-6,t:12,width:12,tone:"sun"}))],L:[tag("air",0,0,218,"공기"),tag("wet",0,66,0,"물",44)]})},
      {n:"미셀 만들기",k:"직접 해보기",h:"기름때를 둥글게 감싸 봐요",
       b:"<p>검은 기름때 둘레에 비누를 모아 보세요. 물을 피하는 꼬리가 안으로 향해요.</p>",
       c:S=>slider(S,"n","비누 수",12)+"<p>"+(S.n===12?"꼬리가 모인 안쪽에 기름을 품은 <b>미셀</b>이 됐어요.":"빈자리까지 채워 볼까요?")+"</p>",
       scene:S=>ring(S.n)},
      {n:"헹구기",k:"원리",h:"물에 둘러싸여 떠나요",
       b:"<p>미셀 겉에는 물과 친한 머리가 빼곡해요. 덕분에 기름이 물속에 흩어진 채로 머물 수 있어요.</p><p>셔츠를 헹구면 떨어져 나온 기름이 물을 따라 빠져나가요.</p>",
       scene:()=>ring(12,155)},
      {n:"센물",k:"직접 해보기",h:"같은 비누인데 거품이 적어요",
       b:"<p>칼슘이나 마그네슘 이온이 많은 물을 <b>센물</b>이라고 해요. 칼슘 이온 하나가 비누 이온 둘과 만나면 잘 안 녹는 찌꺼기가 생겨요.</p>",
       c:S=>slider(S,"hard","칼슘 이온",4)+"<p>거품을 만들 비누가 <b>"+(8-2*S.hard)+"개</b> 남아요.</p>",
       scene:S=>{const B=[];
         for(let i=0;i<4;i++){
           const x=i*112-168,bound=i<S.hard;
           if(bound) B.push(disk("ca"+i,x,0,12,38,20,"dark"));
           for(const j of [-1,1]) B.push(...soap(2*i+(j+1)/2,x,j*(bound?37:106),j*Math.PI/2,.85));
         }
         return {B,V:[[-200,-200,0],[200,200,0]]}; }}
    ]};
})();

// 2. 물 100 g당 용해도 근삿값, 0~80 °C, 20 °C 간격
const L2=(()=>{
  const data=[[13.3,31.6,63.9,110,169],[35.7,36,36.6,37.3,38.4]],names=["질산칼륨","소금"];
  const amount=S=>data[S.kind][S.temp/20]*S.water/100;
  const start=S=>data[S.kind][4]*S.water/100;
  const gas=S=>12-S.temp/10;
  function bath(mode){
    const B=[{id:"bath",x:-195,y:-155,z:-18,w:390,d:310,h:16}];
    for(let i=0;i<24;i++){
      const x=i%6*62-155,y=Math.floor(i/6)*74-111,solute=mode===0?i<6:i%4===1;
      const ion=solute&&mode===2;
      B.push({...disk("p"+i,x,y,0,ion?52:solute?46:28,14,solute?(ion&&i<12?"dark":"sun"):"acc"),top:ion?(i<12?"+":"−"):"",ts:26});
    }
    return {B};
  }
  // x와 y를 반대로 움직여 가로축을 수평으로 맞춰요.
  function graph(S){
    const pos=(i,g)=>[(i-2)*110,(2-i)*110,g*1.65],W=[],B=[];
    for(const g of [0,50,100,150]) W.push({p:[pos(0,g),pos(4,g)],tone:g?"mute":"solid"});
    W.push({p:[pos(0,0),pos(0,180)],tone:"solid"},{p:[pos(S.temp/20,0),pos(S.temp/20,180)]});
    data.forEach((a,j)=>{
      W.push({p:a.map((g,i)=>pos(i,g)),tone:(j?"acc":"sun")+" thick"});
      const [x,y,z]=pos(S.temp/20,a[S.temp/20]);
      B.push(disk("marker"+j,x,y,z-3,18,6,j?"acc":"sun thin"));
    });
    return {B,W,L:[tag("low",-220,220,0,"0°C",40),tag("high",220,-220,0,"80°C",40),tag("axis",-220,220,300,"g / 물 100 g")]};
  }
  const note="용해도는 반올림한 근삿값이에요.";
  return {id:"solution",title:"녹는 것과 안 녹는 것",sub:"물속에 흩어진 입자를 따라가며 온도가 바꾸는 양을 계산해요.",legend:example,
    ...fresh({temp:20,kind:0,water:100}),
    goals:[["극성과 용해",0],["분자와 이온의 차이",2],["용해도 곡선과 결정",5],["탄산과 온도",6]],
    hud:S=>S.step<3?[["물에 넣은 것",["기름","설탕","소금"][S.step]],["입자 상태",["층 분리","분자","이온"][S.step],1]]:
      S.step===3?names.map((t,i)=>[t,gram(data[i][S.temp/20]),1]):S.step===6?[["녹은 기체",gas(S)+"개",1],["물 밖",12-gas(S)+"개"]]:
      S.step===4?[["물",S.water+" g"],["최대",gram(amount(S)),1]]:[["녹아 남음",gram(amount(S))],["결정",gram(start(S)-amount(S)),1]],
    steps:[
      {n:"극성",k:"개념",h:"비슷한 것끼리 잘 녹아요",
       b:"<p>물 분자는 전하가 한쪽으로 치우쳐 있어요. 이런 성질을 <b>극성</b>이라고 해요.</p><p>극성이 작은 기름은 물과 잘 섞이지 않아요. 노란 기름 입자가 따로 모여 층을 이루죠.</p>",scene:()=>bath(0)},
      {n:"설탕",k:"원리",h:"설탕은 분자째 흩어져요",
       b:"<p>설탕 분자에는 물과 잘 끌어당기는 부분이 여럿 있어요. 물 분자가 그곳에 달라붙어 설탕 분자를 하나씩 떼어 내요.</p><p>노란 점 하나는 여전히 <b>설탕 한 분자</b>예요.</p>",scene:()=>bath(1)},
      {n:"소금",k:"원리",h:"소금은 두 종류의 이온이 돼요",
       b:"<p>소금 결정에는 전하를 띤 입자인 <b>이온</b>이 줄지어 있어요. 물이 나트륨 이온(+)과 염화 이온(−)을 각각 둘러싸며 떼어 내요.</p><p>물 분자의 음전하 쪽은 +를, 양전하 쪽은 −를 향해요.</p>",scene:()=>bath(2)},
      {n:"곡선 읽기",k:"직접 해보기",h:"온도를 올리면 얼마나 녹을까요?",legend:note,
       b:"<p>물 100 g에 최대로 녹는 양을 <b>용해도</b>로 나타냈어요. 노란 질산칼륨 곡선과 거의 수평인 소금 곡선을 따라가 보세요.</p>",
       c:S=>slider(S,"temp","물 온도",80,"°C",0,20),scene:graph},
      {n:"물의 양",k:"직접 해보기",h:"물의 양을 두 배로 늘리면요?",legend:note,
       b:"<p>20°C에서 물 100 g에 질산칼륨이 31.6 g까지 녹아요. 물 50 g 한 칸에는 그 절반이 녹아요.</p>",
       c:S=>slider(S,"water","물",250," g",50,50)+"<p>31.6 × "+S.water+" ÷ 100 = <b>"+gram(amount(S))+"</b></p>",
       scene:S=>({B:many(S.water/50,i=>({...disk("cup"+i,i*61-122,122-i*61,0,72,90,"acc"),face:"50 g",fs:18})),V:[[-225,0,100],[225,0,0]]})},
      {n:"결정",k:"직접 해보기",h:"식히면 몇 g이 다시 나올까요?",legend:"물이 줄거나 결정에 섞이지 않고, 충분히 기다렸다고 봐요.",
       b:"<p>물 100 g에 80°C에서 끝까지 녹였어요. 아래층은 녹아 있는 양, 노란 층은 결정의 양이에요.</p>",
       c:S=>choose(S,"kind","물질",names)+slider(S,"temp","식힌 뒤",80,"°C",0,20)+"<p>"+start(S)+" − "+amount(S).toFixed(1)+" = <b>"+gram(start(S)-amount(S))+"</b></p>",
       scene:S=>{const h=amount(S)*1.6,d=(start(S)-amount(S))*1.6;
         return {B:[disk("cup0",0,0,0,175,h,"acc"),...(d?[disk("crystals",0,0,h,175,d,"sun")]:[])],V:[[0,0,310]]}; }},
      {n:"탄산",k:"직접 해보기",h:"탄산은 차가울수록 잘 녹아요",legend:"기체 수는 경향을 보여 주는 예시예요.",
       b:"<p>이산화 탄소의 압력이 같다면 차가운 음료에 기체가 더 많이 녹아요. 뚜껑을 열면 압력도 낮아져 기포가 올라와요.</p>",
       c:S=>slider(S,"temp","음료 온도",40,"°C",0,10),
       scene:S=>{
         const B=[disk("bottom",0,0,0,224,10),disk("drink",0,0,10,220,196,"ghost"),
           disk("rim",0,0,206,224,5,"ghost")];
         for(let i=0;i<12;i++){
           const inside=i<gas(S),x=(i%4-1.5)*34;
           B.push(disk("gas"+i,x,-x,inside?40+Math.floor(i/4)*46:289+12*(i%2),25,15,inside?"acc":"sun"));
         }
         const W=[{p:circleP().map(([x,y])=>[220*x,220*y,172]),tone:"acc"}];
         return {B,W,V:[[0,0,330]],L:[tag("soda",0,0,0,"탄산음료",114)]}; }}
    ]};
})();

// 3. 고분자
const L3=(()=>{
  const shapes=["엉킴","가지","그물"],codes=["1 PET","2 HDPE","5 PP"];
  function strands(mode,shift=0){
    const B=[],W=[];
    for(let j=0;j<2;j++){
      for(let i=0;i<9;i++){
        const x=(i-4)*45+(j?shift:-shift),id="s"+j+i;
        const y=(j?1:-1)*(mode===0?84*Math.cos(i*Math.PI/4):84);
        if(mode===0){
          // 두 교차점 사이에 구슬을 두어 서로 가리지 않아요.
          const t=(i-4)*32,bend=(j?1:-1)*66*Math.cos((i+.5)*Math.PI/4);
          B.push(disk(id,t+bend,-t+bend,42+(j?1:-1)*12*Math.sin((i+.5)*Math.PI/4),26,12,j?"acc":"sun"));
        }else B.push(disk(id,x,y,8,29,14,j?"acc":"sun"));
        if(i) W.push(link("s"+j+(i-1),id));
        if(mode===1&&i%3===1){
          B.push(disk("b"+id,x,j?29:-29,8,25,14,j?"acc":"sun"));
          W.push(link(id,"b"+id));
        }
        if(mode===2&&!j&&i%3===1) W.push(link(id,"s1"+i,"bad thick"));
      }
    }
    return {B,W};
  }
  const span=S=>+(160*(1+S.pull/100)).toFixed(1);
  function elastic(S){
    // 8개 구간의 길이는 각각 60으로 고정해요.
    const dx=span(S)/8,dy=Math.sqrt(60**2-dx**2);
    return {B:many(9,i=>disk("s0"+i,(i-4)*dx,(i%2-.5)*dy,12,26,14,i%8?"sun":"dark")),
      W:many(8,i=>link("s0"+i,"s0"+(i+1))),V:[[-245,0,55],[245,0,0]]};
  }
  return {id:"polymer",title:"플라스틱의 긴 사슬",sub:"작은 분자에서 출발해 비닐과 고무의 성질을 살펴봐요.",legend:example,
    ...fresh({count:5,shape:0,pull:40,heat:0,code:0}),
    goals:[["반복 단위와 분자량",1],["사슬 모양과 탄성",3],["열에 따른 변화",4],["재질 표시 읽기",5]],
    hud:S=>[[["작은 분자","에틸렌"],["반복 단위","C₂H₄"]],[["반복 횟수",S.count*1000+"회"],["분자량","약 "+(S.count*28000).toLocaleString("ko-KR"),1]],
      [["사슬 모양",shapes[S.shape]],["사슬 간 결합",S.shape===2?"3곳":"0곳",1]],[["구간 길이 합","480"],["양 끝 거리",span(S),1]],
      [["사슬 사이",S.heat?"그물 결합":"이동 가능"],["가열",S.heat?"형태 유지":"부드러워짐"]],[["재질 코드",codes[S.code]],["제품 예",["음료병","세제통","병뚜껑"][S.code],1]]][S.step],
    steps:[
      {n:"작은 분자",k:"개념",h:"작은 분자를 줄줄이 이어요",
       b:"<p>에틸렌 한 분자에는 탄소 두 개와 수소 네 개가 있어요. 탄소 사이의 이중 결합이 단일 결합으로 바뀌면서 옆 분자와 이어져요.</p><p>이렇게 생긴 긴 사슬이 <b>폴리에틸렌</b>이에요.</p>",
       scene:()=>({B:many(4,i=>({...disk("s0"+i,i*85-127.5,127.5-i*85,0,86,48,"sun"),face:"C₂H₄",fs:20})),W:many(3,i=>({...link("s0"+i,"s0"+(i+1)),z:24}))})},
      {n:"분자량",k:"직접 해보기",h:"한 가닥에 몇 개나 들어갈까요?",legend:"양 끝은 빼고 반복 단위의 분자량을 28로 봐요.",
       b:"<p>실제 사슬은 수천 개 이상 이어지기도 해요. 노란 구슬 하나에 반복 단위 1,000개를 담았어요.</p>",
       c:S=>slider(S,"count","구슬",17,"개",1)+"<p>(12 × 2 + 1 × 4) × "+S.count*1000+"<br>= <b>"+S.count*28000+"</b></p>",
       scene:S=>({B:many(S.count,i=>disk("s0"+i,i%6*70-175,Math.floor(i/6)*92-92,10,44,19,"sun")).map((b,i)=>i>=6&&i<12?{...b,x:-b.x-b.w}:b),
         W:many(S.count-1,i=>link("s0"+i,"s0"+(i+1))),V:[[-205,-120,0],[205,120,0]]})},
      {n:"사슬 모양",k:"직접 해보기",h:"가지와 그물은 어떻게 다를까요?",
       b:"<p>두 사슬이 만나는 곳을 보세요. 엉킨 곳과 화학 결합으로 이어진 곳은 달라요.</p>",
       c:S=>choose(S,"shape","사슬 모양",shapes)+"<p>"+["긴 실처럼 얽혀 있어 서로 빠져나가기 어려워요.","곁가지가 있으면 사슬이 나란히 촘촘하게 쌓이기 어려워요.","빨간 다리가 사슬끼리 묶어 둬서 따로 미끄러지기 어려워요."][S.shape]+"</p>",
       scene:S=>strands(S.shape)},
      {n:"고무",k:"직접 해보기",h:"고무줄 속에서 펴지는 건 뭘까요?",legend:"거리는 임의의 단위로 잰 사슬 모형이에요.",
       b:"<p>고무를 당기면 꼬불꼬불한 사슬이 펴져요. 놓으면 가능한 모양이 더 많은 구불구불한 상태로 돌아가려 해요. 사슬 사이의 드문 연결이 원래 모양을 지켜 줘요.</p>",
       c:S=>slider(S,"pull","늘어난 비율",200,"%",0,5)+"<p>검은 양 끝 사이의 거리를 보세요.</p>",scene:elastic},
      {n:"열",k:"원리",h:"다시 데워 모양을 바꿀 수 있을까요?",
       b:"<p><b>열가소성</b> 플라스틱은 가열하면 사슬이 서로 미끄러져 새 모양을 만들 수 있어요.</p><p><b>열경화성</b> 수지는 한번 굳으면 촘촘한 그물이 남아요. 더 뜨거워지면 녹아 흐르기 전에 분해돼요.</p>",
       c:S=>choose(S,"heat","가열한 뒤",["열가소성","열경화성"]),scene:S=>strands(S.heat?2:3,S.heat?0:56)},
      {n:"재질 표시",k:"생활 속",h:"삼각형 안 숫자를 읽어 봐요",
       b:"<p>플라스틱에 새긴 숫자와 글자는 재질을 알려 줘요. 몸통과 뚜껑의 표시가 다를 수 있어요. 실제 분리배출 방법은 지역 안내를 확인해요.</p>",
       c:S=>choose(S,"code","재질 표시",codes),
       scene:S=>{const h=[180,140,40][S.code],d=[135,172,165][S.code];
         const B=[disk("body",0,0,0,d,h,"acc")];
         if(S.code<2) B.push(disk("shoulder",0,0,h,d*.76,20,"acc"),disk("neck",0,0,h+20,52,34),
           {...disk("lid",0,0,h+54,66,30,"sun"),p:gearP(18,.04)});
         else Object.assign(B[0],{p:gearP(24,.05),tone:"sun"});
         const z=S.code<2? h/2-8 : h+10;
         const p=(u,v)=>S.code<2?[d*.354+u,d*.354-u,z+v]:[u-v,-u-v,z];
         const W=[{p:[p(0,42),p(-31,-26),p(31,-26),p(0,42)],tone:"solid",over:1}];
         const digits=[[[0,11],[0,-12]],[[-6,10],[6,10],[6,1],[-6,-2],[-6,-12],[6,-12]],
           [[6,10],[-6,10],[-6,0],[6,0],[6,-12],[-6,-12]]];
         W.push({p:digits[S.code].map(([u,v])=>p(u,v)),tone:"solid",over:1});
         return {B,W,L:[tag("code",0,0,h+(S.code<2?120:86),codes[S.code])]}; }}
    ]};
})();

// 4. 불꽃
const L4=(()=>{
  const metals=["나트륨","구리","스트론튬"],colors=["노랑","청록","빨강"],tones=["sun sodium","acc copper","bad strontium"];
  const swatch=i=>'<span style="display:inline-block;width:1em;height:1em;border:1px solid currentColor;border-radius:50%;background:'+["#ffcf19","#09c7b4","#ec3846"][i]+'"></span> '+colors[i];
  function candle(on,detail=false,tone="sun"){
    const B=[disk("wax",0,0,0,126,112),disk("wick",0,0,112,10,32,"dark")];
    if(on){
      B.push(prism("fire",[[-4,146],[-34,158],[-46,192],[-30,232],[4,310],[17,257],[43,208],[40,170],[20,150]],{y:-9,t:18,tone}));
      if(detail){
        B.push(prism("core",[[-22,151],[0,207],[22,151]],{y:11,t:5,tone:"dark"}));
        for(let i=0;i<6;i++) B.push({id:"soot"+i,x:[-32,20,-17,8,-6,0][i],y:18,z:[187,194,211,220,235,254][i],w:7,d:3,h:7,...WHEEL,tone:"dark thin"});
      }
    }
    return {B,V:[[0,0,330],[0,0,0]]};
  }
  const need=["연료","산소","열"];
  return {id:"flame",title:"불꽃과 색",sub:"촛불의 노란빛과 금속이 내는 빛은 어디서 오는 걸까요?",legend:"불꽃의 모양과 색은 단순화했어요.",
    ...fresh({missing:0,level:2,metal:0,stop:0}),
    goals:[["연소에 필요한 세 조건",0],["촛불과 그을음",1],["전자 에너지와 빛",3],["소화기의 원리",4]],
    hud:S=>[[["갖춘 조건",S.missing? "2 / 3":"3 / 3",1],["촛불",S.missing?"꺼짐":"켜짐"]],
      [["타는 물질","왁스 증기"],["노란빛","뜨거운 그을음"]],[["내려온 칸",S.level],["빛 에너지",S.level*2+" 단위",1]],
      [["금속",metals[S.metal]],["불꽃색",colors[S.metal],1]],[["소화 작용",["냉각","산소 농도 낮춤","연쇄 반응 억제"][S.stop]]]][S.step],
    steps:[
      {n:"세 조건",k:"직접 해보기",h:"하나만 빠져도 꺼질까요?",
       b:"<p>촛불이 계속 타려면 탈 물질인 <b>연료</b>, 공기 중 <b>산소</b>, 충분한 <b>열</b>이 필요해요. 그림에서 한 가지씩 빼 보세요.</p>",
       c:S=>choose(S,"missing","뺄 조건",["없음",...need]),
       scene:S=>{const a=candle(!S.missing);
         a.B.push(...need.map((top,i)=>({id:"need"+i,x:i*126-174,y:114,z:0,w:96,d:68,h:10,top,tone:i+1===S.missing?"ghost":"acc",hit:["missing",i+1]})));
         return a; }},
      {n:"촛불",k:"원리",h:"노란 부분에 검은 알갱이가 있어요",
       b:"<p>녹은 왁스가 심지를 타고 올라가 기체가 돼요. 어두운 안쪽은 산소가 적어 왁스 증기가 덜 타요.</p><p>그 둘레에 생긴 작은 탄소 알갱이인 <b>그을음</b>이 뜨거워져 노랗게 빛나요. 바깥쪽에선 산소를 만나 더 타요.</p>",
       scene:()=>candle(true,true)},
      {n:"전자의 계단",k:"직접 해보기",h:"전자가 내려오며 빛을 내요",legend:"계단 간격과 에너지는 설명용 예시예요.",
       b:"<p>원자 속 전자는 정해진 에너지 값만 가질 수 있어요. 열을 받아 높은 계단에 올랐다가 내려오며 <b>차이만큼</b> 빛으로 내보낼 수 있어요.</p>",
       c:S=>slider(S,"level","출발 계단",5,"칸",1)+"<p>"+S.level+" × 2 = "+S.level*2+" 단위예요.</p>",
       scene:S=>{const B=many(6,i=>({id:"level"+i,x:148-i*72,y:0,z:0,w:68,d:65,h:16+i*70,tone:i===S.level?"sun":i?"":"acc"}));
         B.push(disk("electron",182-S.level*72,32,16+S.level*70,36,22,"dark"));
         return {B,W:[{p:[[182-S.level*72,32,56+S.level*70],[182,32,56+S.level*70],[182,32,22]],tone:"sun",arrow:1,over:1}]}; }},
      {n:"불꽃색",k:"생활 속",h:"금속마다 빛깔이 달라요",
       b:"<p>원자나 분자마다 에너지 계단 간격이 달라서 강하게 내는 빛의 색도 달라요. 나트륨의 노란빛은 주로 원자가 내요. 스트론튬의 붉은빛에는 불꽃에서 생긴 분자도 크게 한몫해요. 구리 화합물은 종류에 따라 색이 달라질 수 있어요.</p>",
       c:S=>`<style>
         .box.sodium{--sun:#ffcf19;--sun-d:#e69a07}
         .box.copper{--acc:#09c7b4;--acc-d:#078779}
         .box.strontium{--bad:#ec3846;--bad-d:#b62230}
       </style>`+choose(S,"metal","금속 성분",metals)+"<p>대표 불꽃색은 "+swatch(S.metal)+"이에요.</p>",
       legend:"정확한 색 구분은 옆의 색 견본을 보세요.",
       scene:S=>{const a=candle(true,false,tones[S.metal]);a.B.splice(0,2,disk("base",0,0,0,158,28,"dark"),disk("tube",0,0,28,48,116));
         a.L=[tag("color",0,0,324,colors[S.metal])];return a; }},
      {n:"소화기",k:"원리",h:"불이 이어지는 조건을 끊어요",
       b:"<p>소화기에 든 물질에 따라 불을 끄는 원리가 달라요.</p>",
       c:S=>choose(S,"stop","소화 약제",["물","이산화 탄소","분말"])+"<p>"+["물이 열을 흡수해서 타는 물질의 온도를 낮춰요. 기름이나 전기 불에는 물을 뿌리면 위험해요.","불꽃 주변의 공기를 밀어내 산소 농도를 낮춰요.","분말이 불꽃 속에서 연소 반응이 꼬리를 물고 이어지는 걸 방해해요."][S.stop]+"</p>",
       scene:S=>{const a=candle(false);
         a.B.push(disk("tank",-195,0,9,90,137,"bad"),disk("valve",-195,0,146,30,31,"dark"),
           rod("hose",[-195,184],[-105,210],{y:-9,t:18,width:16,tone:"dark"}),
           rod("grip",[-195,186],[-250,205],{y:-7,t:14,width:10,tone:"dark"}),
           prism("nozzle",[[-107,218],[-74,220],[-74,191],[-107,202]],{y:-11,t:22,tone:"dark"}),
           disk("band",-195,0,0,96,9,"dark"),
           ...many(5,i=>disk("agent"+i,-60+i*15,0,201-3*i*i,10,8,["acc","","sun"][S.stop])));
         return a; }}
    ]};
})();

// 5. 표면과 빛
const L5=(()=>{
  const channels=["빨강","초록","파랑"],ink=["#e94242","#32b45d","#377fea"];
  const result=["청록","자홍","노랑"],mix=["#00ffff","#ff00ff","#ffff00"];
  const sample=(hex,name)=>'<b style="border-bottom:6px solid '+hex+'">'+name+'</b>';
  const base=()=>({id:"board",x:-207,y:-62,z:0,w:414,d:124,h:24,tone:"dark"});
  function coating(n,top=false){
    const B=[base(),...many(n,i=>({id:"glue"+i,x:i*50-198,y:-55,z:24,w:46,d:110,h:12,tone:"sun thin"}))];
    if(top) B.push({...base(),id:"lid",z:36,tone:"ghost"});
    return {B,V:[[-210,0,100],[210,0,0]]};
  }
  function dry(mode,n){
    const a=coating(8);
    for(let i=0;i<9;i++){
      const x=i*44-176;
      a.B.push(disk("resin"+i,x,0,36,23,14,"acc"));
      if(!mode&&i<8) a.B.push(disk("v"+i,x,0,i<n?124+25*(i%3):55,18,12,i<n?"ghost":""));
      if(mode&&i<n) a.B.push(rod("bond"+i,[x+12,43],[x+32,43],{width:6,y:-3,t:6,tone:"dark thin"}));
    }
    a.V.push([-205,0,190]);return a;
  }
  function foot(tape){
    const B=[base(),{id:"strip",x:-190,y:-40,z:145,w:380,d:80,h:18,tone:"acc"}];
    for(let i=0;i<6;i++){
      const x=i*62-155;
      if(tape) B.push({id:"pad"+i,x:x-31,y:-30,z:24,w:62,d:60,h:121,tone:"sun thin"});
      else {
        B.push(rod("hair"+i,[x-12,145],[x,72],{width:12,y:-6,t:12,tone:"acc"}));
        for(const j of [-1,1]) B.push(rod("tip"+i+j,[x,72],[x+17*j,32],{width:7,y:-5,t:10,tone:"sun thin"}),
          disk("pad"+i+j,x+17*j,0,24,24,8,"sun thin"));
      }
    }
    return {B};
  }
  return {id:"surface",title:"붙이고 칠하기",sub:"테이프가 닿는 자리부터 페인트에서 돌아오는 빛까지 살펴봐요.",legend:"표면을 크게 확대한 모형이에요.",
    ...fresh({area:4,mode:0,n:4,tape:0,absorb:2}),
    goals:[["접촉 면적과 굳기",0],["수분과 순간접착제",1],["페인트가 마르는 두 방식",2],["붙는 발과 반사되는 빛",4]],
    hud:S=>[[["한 칸","2 cm²"],["닿은 넓이",2*S.area+" cm²",1]],[["시작","표면의 수분"],["결과","긴 사슬"]],
      [[S.mode?"이어진 곳":"날아간 입자",S.n+"개",1],[S.mode?"남은 연결":"남은 입자",8-S.n+"개"]],
      [["붙는 곳",S.tape?"접착층":"털 끝"],["접촉 방식",S.tape?"눌러 밀착":"여러 갈래"]],
      [["흡수",channels[S.absorb]],["보이는 색",result[S.absorb],1]]][S.step],
    steps:[
      {n:"접촉",k:"직접 해보기",h:"풀을 얇게 펴 바르는 이유예요",legend:"한 칸을 2 cm²로 잡은 예시예요.",
       b:"<p>액체 풀이 작은 틈까지 퍼지면 표면과 가까이 닿는 곳이 많아져요. 그 자리에서 풀이 굳으면 두 판을 잡아 줘요.</p>",
       c:S=>slider(S,"area","풀이 닿은 칸",8,"칸",0)+"<p>2 × "+S.area+" = <b>"+2*S.area+" cm²</b>예요.</p>",
       scene:S=>coating(S.area,true)},
      {n:"순간접착제",k:"원리",h:"눈에 안 보이는 물기가 시작해요",
       b:"<p>공기 중 수분이 물체 표면에 얇게 묻어 있어요. 이 물기가 순간접착제의 작은 분자들이 이어지는 반응을 시작해요.</p><p>긴 사슬이 빠르게 만들어지면서 접착층이 굳어요.</p>",
       scene:()=>{const a=dry(1,8);a.B.push(disk("water",-175,32,36,22,13),disk("water2",-146,32,36,14,10));
         a.L=[tag("water",-175,32,104,"물기"),tag("chain",115,0,86,"긴 사슬")];return a; }},
      {n:"페인트",k:"직접 해보기",h:"마른 자리엔 무엇이 남을까요?",legend:"입자와 연결 수는 설명용 예시예요.",
       b:"<p>증발하면 물이나 용제가 날아가고, 반응하면 수지 분자끼리 이어져요. 두 과정이 함께 일어나기도 해요.</p>",
       c:S=>choose(S,"mode","마르는 방식",["증발","화학 반응"])+slider(S,"n",S.mode?"만든 연결":"날아간 입자",8),
       scene:S=>dry(S.mode,S.n)},
      {n:"테이프와 발",k:"생활 속",h:"게코는 풀 없이도 붙어요",
       b:"<p>테이프와 게코도마뱀 발은 모두 표면에 아주 가까이 닿는 넓이를 늘려요.</p>",
       c:S=>choose(S,"tape","확대해서 볼 곳",["게코 발","테이프"])+"<p>"+(S.tape?"누르면 말랑한 접착층이 굴곡을 따라 퍼져요. 누를 때마다 새로 굳을 필요가 없어요.":"잘게 갈라진 털 끝이 벽에 바짝 닿아요. 분자 사이의 약한 끌림이 수없이 모여 몸을 지탱해요.")+"</p>",
       scene:S=>foot(S.tape)},
      {n:"색소",k:"직접 해보기",h:"어떤 빛이 눈에 돌아올까요?",legend:"흰빛을 세 가지 빛으로 나눈 예시예요.",
       b:"<p>페인트 속 색소는 일부 빛을 흡수해요. 나머지 빛이 흩어져 눈에 들어오면 그 색이 보여요.</p>",
       c:S=>`<style>${ink.map((color,i)=>".wire.channel"+i+"{stroke:"+color+"}").join("")}</style>`+ctl(picks("흡수할 빛","absorb",channels.map((t,i)=>sample(ink[i],t)),S.absorb))+"<p>"+channels.filter((_,i)=>i!==S.absorb).join(" + ")+" → "+sample(mix[S.absorb],result[S.absorb])+"</p>",
       scene:S=>{const B=[{...base(),w:210,x:-105,y:-100,d:200}],W=[];
         for(let i=0;i<3;i++){
           const y=(i-1)*64,x=-y/2,tone="solid thick channel"+i;
           B.push(disk("grain"+i,x,y,24,46,12,i===S.absorb?"dark":"sun"));
           W.push({p:[[x-22,y+22,246],[x,y,40]],tone,over:1,arrow:1});
           if(i!==S.absorb) W.push({p:[[x+6,y,42],[x+24,y-22,246]],tone,over:1,arrow:1});
         }
         return {B,W,L:[tag("in",-78,78,260,"들어온 빛"),tag("out",78,-78,260,"반사된 빛")]}; }}
    ]};
})();

startApp("lifechem",[L1,L2,L3,L4,L5]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
