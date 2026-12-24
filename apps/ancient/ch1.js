"use strict";

const [ARCHDOME,AQUEDUCT,GEOJUNG]=(()=>{
  const {sin,cos,PI}=Math;
  // 같은 돌 고리를 받침틀과 수도교에 함께 써요.
  SIZE.ancient1Arch=[320,70,200];
  ART.ancient1Arch=(w,d,h,{count=11,frame=false,deck=false})=>{
    const R=w/2,r=.72*R,H=h-R;
    let s=cube(0,0,0,R-r,d,H,MAT.steel)+cube(R+r,0,0,R-r,d,H,MAT.steel);
    const pt=(a,b,y)=>[R+b*cos(a),y,H+b*sin(a)];
    if(frame){
      for(const x of [-.5,0,.5]) s+=cube(R+x*r-5,d/2,0,10,10,H+r*Math.sqrt(1-x*x),MAT.card);
      s+=line(seq(33,i=>pt(i*PI/32,r-4,d/2)),MAT.card[2],9);
    }
    for(let i=0;i<count;i++){
      const j=i%2?(i-1)/2:10-i/2,a=j*PI/11,b=(j+1)*PI/11;
      const m=i===10?MAT.sun:i%4<2?MAT.white:MAT.steel;
      const face=(u,v)=>pg([[u,0],[v,0],[v,d],[u,d]].map(([pair,y])=>pt(...pair,y)),m[0]);
      s+=face([a,R],[b,R])+face([a,r],[a,R])+face([b,r],[b,R]);
      s+=pg([pt(a,r,d),pt(a,R,d),pt(b,R,d),pt(b,r,d)],m[1]);
    }
    if(deck){
      s+=pg([[0,d,h],[w,d,h],...seq(23,i=>pt(i*PI/22,R,d))],MAT.card[1]);
      s+=cube(0,0,h-4,w,d,5,MAT.card);
    }
    return s;
  };
  SIZE.ancient1Dome=[300,300,165];
  ART.ancient1Dome=(w,d,h,{turn=180,hole=0,light=0,pins=-1})=>{
    const R=w/2,base=h-R;
    let s=cyl(R,R,0,R,base,MAT.steel),tiles=[];
    const point=(a,b,r=R)=>[R+r*cos(a)*cos(b),R+r*sin(a)*cos(b),base+r*sin(b)];
    const end=Math.acos(hole/43);
    for(let j=0;j<8;j++) for(let i=0;i<turn/15;i++) for(const side of [0,PI]){
      const a=i*PI/12+side,b=a+PI/12,u=end*j/8,v=end*(j+1)/8;
      const m=pins>=0?MAT.steel:j>=8-light?MAT.white:MAT.card;
      const f=[point(a,u),point(b,u),point(b,v),point(a,v)];
      let t=pg([f[0],f[3],point(a,v,R-10),point(a,u,R-10)],m[2])
        +pg([f[1],f[2],point(b,v,R-10),point(b,u,R-10)],m[2])
        +pg([f[2],f[3],point(a,v,R-10),point(b,v,R-10)],m[2])
        +pg(f,m[j>=5?0:(i%3===0?2:1)]);
      if(j===3&&i%3===1&&pins>0) t+=line([point(a,u,R-24),point(a,u,R+24)],MAT.sun[2],12);
      tiles.push([f[0].reduce((x,y)=>x+y),t]);
    }
    return s+tiles.sort((a,b)=>a[0]-b[0]).map(t=>t[1]).join("");
  };
  SIZE.ancient1Lift=[350,90,315];
  ART.ancient1Lift=(w,d,h,{strands:n,rise=0,arm=42,spin=0})=>{
    let s="";
    for(const x of [24,260]) s+=cube(x-14,0,0,28,d,12,MAT.navy)+cube(x-9,32,12,18,20,275,MAT.card);
    s+=cube(5,26,285,278,32,26,MAT.card);
    const wheel=(x,z,r,a)=>{
      const rim=k=>seq(33,i=>[x+k*cos(i*PI/16),63,z+k*sin(i*PI/16)]);
      s+=pg(rim(r),MAT.navy[1])+pg(rim(r*.76),MAT.card[0]);
      for(let i=0;i<4;i++) s+=line([[x,64,z],[x+r*.7*cos(a+i*PI/2),64,z+r*.7*sin(a+i*PI/2)]],MAT.card[2],3);
      s+=pg(rim(4),MAT.sun[1]);
    };
    const low=74+rise,top=255,r=20,start=140-20*n;
    const rope=(x,z,X,Z)=>{s+=line([[x,63,z],[X,63,Z]],MAT.navy[2],3)};
    s+=cube(85,14,low-70,110,54,40,MAT.steel);
    if(n===1){
      rope(140,low-30,140,top);
      wheel(160,top,r,spin);
    }else{
      s+=cube(start,51,low-30,n*40,22,10,MAT.card);
      for(let i=0;i<n;i++){
        const x=start+i*40;
        rope(x,low,x,i===0?285:top);
        if(i%2===0) rope(x+20,low-20,x+20,low);
        else rope(x+20,top, x+20,285);
        wheel(x+20,i%2?top:low,r,spin*(i%2?1:-1));
      }
    }
    const last=n===1?180:start+n*40;
    rope(last,top,302,98);
    s+=cube(288,12,0,36,42,80,MAT.card);
    wheel(306,78,20,spin);
    for(let i=0;i<Math.floor(spin/(2*PI));i++) s+=line([[290,64,70+i*4],[322,64,70+i*4]],MAT.sun[1],2);
    const X=306+arm*cos(spin),Z=78+arm*sin(spin);
    s+=line([[306,66,78],[X,66,Z]],MAT.navy[1],7)+line([[X,66,Z],[X,89,Z]],MAT.sun[2],9);
    return s;
  };

  const square=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]];
  const box=(id,x,y,z,w,d,h,tone="",shape={})=>({id,x,y,z,w,d,h,tone,...("rot" in shape?{p:square,axis:"z"}:{}),...shape});
  const slide=(S,key,label,min,max,unit,step=1)=>range(label,key,S[key],min,max,step,S[key]+unit,min+unit,max+unit);
  const step=(n,h,b,control,answer,r,scene,label,value)=>({
    n,h,b:"<p>"+b+"</p>",k:control?"직접 해보기":"개념",legend:SIM,r,scene,
    c:control?S=>ctl(control(S))+"<p>"+answer(S)+"</p>":undefined,
    hud:S=>[[label,value(S),1]]
  });
  const lesson=(id,title,sub,key,init,steps)=>({
    id,title,sub,key,legend:SIM,init:()=>({step:0,...init}),acts:{},enter:()=>{},
    goals:steps.map((s,i)=>[s.h,i]),hud:S=>steps[S.step].hud(S),steps
  });
  const single=(b,text)=>({B:[b],L:[under(b,text)]});
  const days=S=>Math.ceil(600/(S.teams*3));
  more(KEEP["pyramid"],{init:{length:2,bearing:8,teams:5},goals:[["돌 한 덩이의 무게",0],["방향과 공사 기간",1]],steps:[
    step("돌 캐기","홈을 따라 바위를 갈라요","초콜릿의 금처럼 바위에도 끌로 홈을 내요. 홈에 <b>쐐기</b>를 박으면 양옆으로 미는 힘이 생겨요.",
      S=>slide(S,"length","잘라 낼 길이",1,4," m"),
      S=>`폭 1 m, 높이 0.5 m면 부피는 ${S.length/2} m³예요. 밀도 2,500 kg/m³를 곱하면 <b>${num(1250*S.length)} kg</b>이에요.`,
      "돌의 종류에 따라 밀도와 캐는 방법이 달라요. 앞에서 쓴 지레와 도르래의 원리는 machine에서 더 살펴봐요.",
      S=>{const x=-160+70*S.length,B=[box("cut",-160,-50,0,x+160,100,50,"sun"),box("rock",x+5,-50,0,180-x,100,50)];
        for(let i=0;i<4;i++) B.push(prism("wedge"+i,[[x,33],[x-8,80],[x+12,80]],{y:i*24-42,t:12,tone:"dark"}));
        B.push(rod("chisel",[x,52],[x+32,132],{y:38,t:9,width:9,tone:"acc"}));
        return {B,L:[under(B[0],"떼어 낼 돌"),above(B.at(-1),"끌")]};},"무게",S=>num1(12.25*S.length)+" kN"),
    step("터와 일정","별을 보고 첫 줄을 놓아요","별의 움직임으로 알아낸 북쪽을 노란 선으로 그렸어요. 밑면의 한 변을 이 선에 맞추면 옆 변은 동서로 놓여요.",
      S=>slide(S,"bearing","별로 찾은 북쪽과 벌어진 각",-15,15,"°")+slide(S,"teams","일꾼 수 · 한 조 10명 (예시 값)",1,10,"조"),
      S=>`${S.bearing?"각을 0°로 맞춰 봐요.":"네 변이 동서남북에 맞아요."} ${10*S.teams}명이 한 조당 하루 3개씩 600개를 놓으면 <b>${days(S)}일</b> 걸려요.`,
      "인원과 날짜는 예시 값이에요. 피라미드의 방향을 정확히 맞춘 방법은 아직 의견이 나뉘어요.",
      S=>{const a=S.bearing*PI/180,B=[box("base",-100,-100,0,200,200,14,"",{rot:a})];
        for(let i=0;i<S.teams;i++) B.push(part("person","team"+i,-158+i*33,155));
        return {B,W:[{p:[[0,105,16],[0,-180,16]],tone:"sun thick",over:1,arrow:1},{p:[[0,0,17],[170*sin(a),-170*cos(a),17]],tone:"acc",over:1}],L:[{id:"north",x:0,y:-180,z:16,dy:-25,text:"★ 북쪽"},under(B[1],"한 사람 그림이 한 조")]};},
      "예시 기간",S=>days(S)+"일")
  ]});
  const stores=S=>Math.min(Math.floor(3000/(100-S.well)),Math.floor(S.food/20));
  more(KEEP["castle"],{init:{thick:2,well:50,food:800},goals:[["두께와 돌의 양",0],["물과 식량 계산",1]],steps:[
    step("벽의 두께","두께를 두 배로 늘리면요?","책을 두 줄로 꽂듯 돌을 뒤에도 한 줄 놓아 봐요. 길이 10 m, 높이 4 m인 벽을 빈틈없이 채워요.",
      S=>slide(S,"thick","벽 두께",1,4," m"),
      S=>`부피는 10 × 4 × ${S.thick} = ${40*S.thick} m³예요. 1 m³에 2.5톤이면 돌이 <b>${100*S.thick}톤</b> 필요해요.`,
      "벽 안에 흙이나 잔돌을 채우기도 했어요. 같은 두께라도 속을 어떻게 채웠는지에 따라 무게가 달라요.",
      S=>({B:seq(20*S.thick,i=>box("wall"+i,(i%5)*64-160,Math.floor(i/20)*32-60,Math.floor(i%20/5)*32,63,31,31,i>=20?"acc":"")),V:[[160,68,128]]}),
      "벽 무게",S=>num(980*S.thick)+" kN"),
    step("우물과 곳간","어느 쪽이 먼저 떨어질까요?","여행 가방에 물과 밥을 따로 챙기듯 두 가지를 세어 봐요. 물 3,000 L를 모아 뒀고 하루에 물 100 L와 곡식 20 kg을 써요.",
      S=>slide(S,"well","우물에서 하루에 얻는 물",0,80," L",10)+slide(S,"food","곳간의 곡식",200,1600," kg",100),
      S=>`물은 ${Math.floor(3000/(100-S.well))}일, 곡식은 ${S.food/20}일분이에요. 둘 다 있는 날은 <b>${stores(S)}일</b>이에요.`,
      "하루에 쓰는 양과 우물에서 나는 양이 일정한 예시예요. 가뭄에는 우물도 마를 수 있어요.",
      S=>{const b=box("well",-180,-50,0,100,100,70,"",CYL);
        return {B:[b,box("water",-169,-39,70,78,78,2,"acc",CYL),...seq(S.well/10,i=>box("pail"+i,-60+i%4*26,60+Math.floor(i/4)*26,0,22,22,24,"acc",CYL)),...seq(S.food/100,i=>box("sack"+i,70+i%3*38,-45,Math.floor(i/3)*24,37,74,23,"sun"))],L:[under(b,"우물"),{id:"grain",x:120,y:0,z:150,dy:-18,text:"곡식"}]};},
      "버티는 기간",S=>stores(S)+"일")
  ]});
  const arch=o=>part("ancient1Arch","arch",0,0,o);
  const dome=o=>part("ancient1Dome","dome",0,0,o);
  const roof=S=>1000*(2.2-0.1*S.light);
  const A=lesson("arch-dome","아치와 둥근 지붕","돌 사이에 빈 문을 내고 둥근 지붕까지 올려 봐요.","홍예 쐐기돌 현수선 판테온 석굴암",
    {stones:6,lock:0,sag:100,turn:90,light:3,hole:9,pins:1},[
    step("받침틀","빈 문 위에 돌을 놓아요","두 손을 마주 기대듯 양쪽에서 돌을 쌓아 둥근 <b>아치</b>를 만들어요. 가운데가 비어 있을 때는 나무틀이 돌을 받쳐요.",
      S=>slide(S,"stones","양쪽에서 번갈아 놓은 돌",0,10,"개"),
      S=>S.stones===10?"가운데 한 자리만 남았어요. 아직 틀을 빼면 안 돼요.":`양쪽에 놓을 돌이 ${10-S.stones}개 남았어요. 넓은 쪽이 바깥을 향해요.`,
      "돌은 눌리는 힘에 잘 견뎌요. 다리의 아치가 짐을 어떻게 받치는지는 vehicle에서 이어서 봐요.",
      S=>single(arch({count:S.stones,frame:true}),"나무 받침틀"),"놓은 돌",S=>S.stones+"개"),
    step("쐐기돌","마지막 돌이 틈을 막아요","문틈에 끼운 고임목처럼 꼭대기의 <b>쐐기돌</b>이 양옆 돌에 꼭 맞아요. 아래로 누르는 힘이 돌을 따라 양쪽으로 퍼져요.",
      S=>picks("마지막 작업","lock",["한 칸 남기기","돌 끼우기","틀 빼기"],S.lock),
      S=>["돌들이 아직 틀에 기대 있어요.","노란 돌을 끼워 양쪽이 이어졌어요.","두 발이 밖으로 밀리지 않으면 틀 없이도 서요."][S.lock],
      "아치 끝에는 옆으로 미는 힘도 걸려요. 두꺼운 벽이나 이웃한 아치가 이 힘을 받아 줘요.",
      S=>single(arch({count:S.lock?11:10,frame:S.lock<2}),["빈자리","맨 위 쐐기돌","양쪽 받침"][S.lock]),"받침틀",S=>S.lock===2?"제거":"설치"),
    step("매단 사슬","늘어진 줄을 뒤집어 봐요","목걸이를 두 손으로 들면 줄이 당겨지며 휘어요. 고른 사슬이 만드는 이 곡선을 <b>현수선</b>이라고 해요.",
      S=>slide(S,"sag","사슬의 처짐",30,150," cm",10),
      S=>"노란 사슬을 위아래로 뒤집은 게 파란 곡선이에요. 더 늘어뜨릴수록 뒤집은 아치도 높아져요.",
      "사슬처럼 길이마다 무게가 고른 아치라면 이 모양을 따라 누르는 힘이 흘러요. 위에 짐을 더 얹으면 알맞은 모양도 달라져요.",
      S=>{let lo=20,hi=1000;
        for(let i=0;i<40;i++){const a=(lo+hi)/2;if(a*(Math.cosh(150/a)-1)>S.sag) lo=a;else hi=a}
        const B=[-155,145].map((x,i)=>box("post"+i,x,-8,0,10,16,180,"dark"));
        for(let i=0;i<=40;i++){const x=i*7.5-150,v=S.sag-lo*(Math.cosh(x/lo)-1);
          for(const dir of [-1,1]) B.push(box("chain"+dir+"_"+i,x-5,-5,165+dir*v,10,10,10,dir<0?"sun":"acc",WHEEL))}
        return {B,V:[[0,0,335]],L:[{id:"chain",x:0,y:0,z:165-S.sag,dy:28,text:"매단 사슬"}]};},"처짐",S=>S.sag+" cm"),
    step("반 바퀴","아치를 돌려 방을 덮어요","우산살이 꼭대기에서 만나는 모습을 떠올려 봐요. 반원 아치를 가운데 세로축 둘레로 돌리면 둥근 지붕인 <b>돔</b>이 돼요.",
      S=>slide(S,"turn","아치를 돌린 각",15,180,"°",15),
      S=>S.turn===180?"양쪽이 각각 반 바퀴를 돌아 지붕이 닫혔어요.":`양쪽이 함께 움직여 지붕의 약 ${num(S.turn/180*100)}%를 덮었어요.`,
      "실제 돔은 옆으로 이웃한 돌끼리도 힘을 주고받아요. 아래쪽이 벌어지지 않도록 튼튼하게 잡아 줘야 해요.",
      S=>single(dome({turn:S.turn}),"돌려서 덮은 부분"),"남은 각",S=>180-S.turn+"°"),
    step("가벼운 돌","위쪽 무게를 덜어 봐요","배낭 맨 위에 가벼운 짐을 얹듯 판테온 돔 위쪽에는 가벼운 돌을 섞었어요. 지붕 일부를 부피가 같은 여덟 몫으로 나눠 계산해요.",
      S=>slide(S,"light","가벼운 재료로 바꾼 몫",0,8,"몫"),
      S=>`한 몫 125 m³에 1 m³당 2.2톤 또는 1.4톤을 써요. 합계는 <b>${num(roof(S))}톤</b>, 줄어든 양은 ${num(2200-roof(S))}톤이에요.`,
      "판테온의 돔 지름은 약 43 m예요. 그림의 띠는 몫을 표시해요. 부피와 밀도는 계산용 예시라 실제 지붕 무게와 달라요.",
      S=>single(dome({light:S.light,hole:9}),"흰색은 가벼운 재료"),"모형 질량",S=>num(roof(S))+"톤"),
    step("둥근 창","꼭대기를 열면 빛이 들어요","천장에 난 둥근 눈 같아요. 판테온 꼭대기의 열린 창을 <b>오쿨루스</b>라고 해요. 창 지름을 두 배로 키우면 넓이는 어떻게 될까요?",
      S=>slide(S,"hole","둥근 창 지름",0,15," m"),
      S=>S.hole?`반지름 ${S.hole/2} m를 두 번 곱하고 원주율을 곱하면 약 <b>${num(PI*S.hole**2/4)} m²</b>예요.`:"창을 막아 이곳으로는 햇빛이 못 들어와요.",
      "판테온의 둥근 창은 지름이 약 9 m예요. 해가 움직이면 안쪽 벽과 바닥을 비추는 둥근 빛도 움직여요.",
      S=>single(dome({hole:S.hole,light:3}),S.hole?"꼭대기의 창":"닫힌 지붕"),"창 넓이",S=>num1(PI*S.hole**2/4)+" m²"),
    step("석굴암","돌못이 돌 사이를 잡아 줘요","퍼즐 조각처럼 돌을 맞춰 만든 석굴암 천장에는 길쭉한 <b>돌못</b>이 있어요. 돌 사이에 끼운 부분과 바깥으로 뻗은 부분을 찾아봐요.",
      S=>picks("돔 일부를 열어 보기","pins",["천장 돌만","돌못 표시"],S.pins),
      S=>S.pins?"노란 돌못이 천장 돌 사이에서 바깥쪽으로 뻗어 있어요.":"돌못을 숨기면 여러 단으로 쌓은 돌이 보여요.",
      "돌못은 천장 돌을 잡아 주는 역할을 한 것으로 봐요. 위치와 개수는 이해하기 쉽게 줄여 그렸어요.",
      S=>single(dome({turn:135,pins:S.pins}),"석굴암 천장 모형"),"돌못 표시",S=>S.pins?"켜짐":"꺼짐")
  ]);

  const path=(p,run=true)=>({p,tone:"acc thick",over:1,...(run?{arrow:1,flow:go2(2,"sun",4)}:{})});
  const channel=(drop)=>{
    const a=[-190,85],b=[190,85-drop];
    return {B:[rod("bed",a,b,{width:18,y:-30,t:60}),...[-190,170].map((x,i)=>box("pier"+i,x,-26,0,20,52,80-i*drop,"dark"))],
      W:[path([[-190,0,96],[190,0,96-drop]],drop>0)],V:[[190,0,0],[-190,0,150]]};
  };
  const tank=(id,x,y,h)=>[box(id,x-45,y-45,0,90,90,h,"",CYL),box(id+"fill",x-39,y-39,h,78,78,2,"acc",CYL)];
  const Q=lesson("aqueduct","로마의 물길","먼 샘에서 도시까지 물이 끊기지 않게 길을 이어요.","수도교 수로 경사 터널 역사이펀 수압 유량",
    {end:1,drop:3,layers:2,tunnel:1,depth:25,share:6,rate:15},[
    step("높낮이","물이 도시까지 갈까요?","미끄럼틀처럼 뚜껑이 열린 물길도 내리막이 필요해요. 왼쪽 샘에서 출발한 물이 중력만으로 오른쪽까지 가게 해 봐요.",
      S=>picks("도시 쪽 바닥","end",["더 높게","수평으로","더 낮게"],S.end),
      S=>["물이 낮은 샘 쪽에 고여요.","수면까지 수평이면 흐르게 할 높이 차가 없어요.","샘에서 도시로 물이 흘러요."][S.end],
      "여기서는 양 끝의 물 깊이가 같다고 봐요. 로마 사람들은 높은 곳의 샘을 찾아 도시까지 길을 냈어요.",
      S=>channel((S.end-1)*48),"도시 방향",S=>["오르막","수평","내리막"][S.end]),
    step("작은 기울기","1 km마다 얼마나 낮출까요?","긴 판자 한 끝에 얇은 책을 끼우듯 물길도 조금만 기울여 봐요. <b>기울기</b>는 높이 차를 수평 거리로 나눈 값이에요.",
      S=>slide(S,"drop","수평 거리 5 km의 높이 차",1,10," m"),
      S=>`${S.drop} ÷ 5,000 × 100 = <b>${(S.drop/50).toFixed(2)}%</b>예요. 1 km마다 ${S.drop*20} cm 낮아져요.`,
      "그림은 기울기를 키워 그렸어요. 너무 가파르면 물살에 바닥이 깎이고 너무 느리면 흙이 쌓일 수 있어요.",
      S=>channel(7*S.drop),"1 km당",S=>S.drop*20+" cm"),
    step("골짜기","아치를 층층이 쌓아요","징검다리 위에 길을 놓듯 아치를 이어 <b>수도교</b>를 세워요. 골짜기로 내려가지 않고 물길 높이를 지킬 수 있어요.",
      S=>slide(S,"layers","아치 층수",1,3,"층"),
      S=>S.layers===3?"양쪽 물길이 이어졌어요. 맨 위 수로로 물이 흘러요.":`아직 ${3-S.layers}층 더 쌓아야 건너편에 닿아요.`,
      "프랑스에 남아 있는 로마 시대의 가르 수도교도 아치를 세 층으로 쌓았어요. 층마다 아치 크기가 달라요.",
      S=>({B:[box("left",-270,-40,0,60,80,270),box("right",210,-40,0,60,80,270),...seq(S.layers*3,i=>({...part("ancient1Arch","span"+i,(i%3-1)*140,0,{w:140,d:54,h:90,deck:true}),z:90*Math.floor(i/3)}))],W:S.layers===3?[path([[-260,0,277],[260,0,272]])]:[]}),"아치",S=>3*S.layers+"개"),
    step("산을 뚫는 굴","돌아갈까요, 뚫을까요?","종이를 접어 두 점을 가깝게 하듯 산을 가로지르면 길이 짧아져요. 1 km마다 1 m씩 낮아지는 두 길을 견줘요.",
      S=>picks("산을 지나는 길","tunnel",["둘레 8 km","굴 5 km"],S.tunnel),
      S=>`높이가 ${S.tunnel?5:8} m 낮아져요. ${S.tunnel?"굴을 파면 3 m만큼 높이를 아껴요.":"둘레길은 굴을 팔 일이 줄어요."}`,
      "굴을 양쪽에서 파면 가운데서 만나도록 방향과 높이를 재야 해요. 그림에서 산속 물길은 비쳐 보이게 그렸어요.",
      S=>({B:[prism("hill",[[-165,0],[-65,175],[8,143],[58,185],[165,0]],{y:-85,t:170,tone:"thin"})],W:[path(S.tunnel?[[-210,0,40],[210,0,30]]:[[-210,0,40],[-160,140,36],[160,140,28],[210,0,24]])]}),"길이",S=>S.tunnel?"5 km":"8 km"),
    step("내려갔다 위로","골짜기 바닥의 관은 버틸까요?","U자 빨대처럼 물로 찬 관에서는 물이 다시 올라갈 수 있어요. 입구 수면보다 낮은 출구로 흘러요. 흐름을 멈추고 바닥의 <b>수압</b>을 재 봐요.",
      S=>slide(S,"depth","입구 수면에서 잰 깊이",5,50," m",5),
      S=>`물 1 m마다 약 9.8 kPa씩 늘어요. 대기압을 빼면 9.8 × ${S.depth} = <b>${num(9.8*S.depth)} kPa</b>예요.`,
      "물이 흐를 때는 관 벽과의 마찰로 힘을 잃어요. 출구가 입구보다 충분히 낮아야 원하는 양을 보낼 수 있어요.",
      S=>{const z=4*S.depth,a=[[-200,z],[-80,0],[80,0],[200,z-16]];
        return {B:seq(3,i=>rod("pipe"+i,a[i],a[i+1],{width:22,y:-13,t:26,tone:"dark"})),W:[path(a.map(([x,h])=>[x,14,h]),false)],V:[[-200,0,210]],L:[{id:"bottom",x:0,y:0,z:0,dy:34,text:"관 바닥"}]};},"수압",S=>num(9.8*S.depth)+" kPa"),
    step("물 나누기","한쪽을 늘리면 어디서 줄까요?","주전자 하나로 두 잔을 채워요. 물탱크에 초마다 10 L가 들어오고 남김없이 두 곳으로 나가요.",
      S=>slide(S,"share","분수로 보내는 양",0,10," L/초"),
      S=>`분수로 ${S.share} L, 목욕탕으로 ${10-S.share} L가 매초 흘러요. 합은 <b>10 L</b>예요.`,
      "실제 관에서는 굵기와 높이 차에 따라 흐르는 양이 달라요. 여기서는 각 출구에서 양을 맞출 수 있다고 봐요.",
      S=>{const B=tank("source",-180,0,115),L=[above(B[0],"물탱크")],W=[];
        [S.share,10-S.share].forEach((v,i)=>{const y=i?135:-135,t=tank("basin"+i,130,y,32);
          B.push(...t);L.push(under(t[0],(i?"목욕탕 ":"분수 ")+v+" L/초"));
          if(v) W.push({...path([[-134,0,88],[0,y,55],[90,y,35]]),flow:go2(2,"sun",v)});else B.pop()});
        return {B,L,W};},"목욕탕",S=>10-S.share+" L/초"),
    step("하루 물의 양","초마다 한 양동이씩 모이면요?","수도꼭지 아래 통을 두고 시간을 재 봐요. 일정한 시간에 지나간 물의 양으로 <b>유량</b>을 알아내요.",
      S=>slide(S,"rate","1초 동안 받은 물",5,40," L",5),
      S=>`하루는 86,400초예요. ${S.rate} × 86,400 = ${num(S.rate*86400)} L, 곧 <b>${num(S.rate*86.4)} m³</b>예요.`,
      "밤낮으로 같은 양이 흐르고 새는 물이 없다고 계산했어요. 실제로는 계절에 따라 샘에서 나오는 양도 달라져요.",
      S=>{const a=tank("second",-145,0,S.rate),b=tank("day",100,0,S.rate*5);return {B:[...a,...b],L:[under(a[0],"1초"),above(b[0],"하루 · 축소")],V:[[100,0,215]]};},"하루",S=>num(S.rate*86.4)+" m³")
  ]);
  const lift=(n,rise=0,arm=42,spin=0)=>single(part("ancient1Lift","lift",0,0,{strands:n,rise,arm,spin}),"돌을 받치는 줄 "+n+"가닥");
  const force=S=>4900/(2*S.pairs);
  const G=lesson("geojunggi","거중기와 수원 화성","그림에 남은 기계로 돌을 들어 성을 쌓아 봐요.","정약용 정조 거중기 도르래 유형거 화성성역의궤",
    {kind:1,pairs:2,wind:2,arm:40,load:3,page:0,brick:2},[
    step("정약용의 그림","돌을 들어 올릴 궁리를 해요","우물에서 두레박을 끌어올리듯 줄을 감아 큰 돌을 들어요. 정약용이 설계한 <b>거중기</b>에는 위아래 도르래와 줄을 감는 물레가 있어요.",
      null,null,"정조 때인 1794~1796년에 수원 화성을 쌓았어요. 그림은 줄이 움직이는 원리를 보이려고 한쪽 물레만 그린 모형이에요.",
      ()=>lift(4,45),"화성 축성",()=>"1794~1796년"),
    step("두 도르래","돌과 함께 움직이는 바퀴는요?","커튼 줄처럼 높은 곳에 매단 <b>고정 도르래</b>는 힘의 방향을 바꿔요. 짐에 단 <b>움직 도르래</b>는 짐과 함께 올라가요.",
      S=>picks("줄을 거는 방법","kind",["고정만","움직 도르래 추가"],S.kind),
      S=>S.kind?"아래 바퀴 양옆의 두 줄이 돌을 나눠 들어요.":"돌을 받치는 줄은 한 가닥이에요. 위 바퀴를 지나 아래로 당겨요.",
      "줄을 따라가며 아래쪽 바퀴를 떠받치는 가닥만 세어 봐요. 물레로 이어지는 끝은 따로 세지 않아요.",
      S=>lift(1+S.kind,30),"받치는 줄",S=>1+S.kind+"가닥"),
    step("힘 나누기","바퀴를 한 쌍 더 달면요?","가방을 여러 손으로 나눠 들듯 줄마다 같은 힘이 걸려요. 질량 500 kg인 돌의 무게는 500 × 9.8 = 4,900 N이에요.",
      S=>slide(S,"pairs","위아래 바퀴 쌍",1,3,"쌍"),
      S=>`4,900 ÷ ${2*S.pairs} = <b>${num1(force(S))} N</b>으로 당겨요. 돌을 1 m 올리려면 줄을 ${2*S.pairs} m 당겨야 해요.`,
      "바퀴와 줄의 무게, 마찰을 뺀 값이에요. 실제로는 바퀴가 많아지면 마찰로 잃는 힘도 커질 수 있어요.",
      S=>lift(2*S.pairs,32),"줄을 당기는 힘",S=>num1(force(S))+" N"),
    step("물레 감기","손잡이를 길게 해 봐요","문손잡이가 경첩에서 멀수록 밀기 쉽죠? 반지름 10 cm인 축에 줄을 감아요. 네 가닥이 돌을 받쳐 줄에 걸린 힘은 1,225 N이에요.",
      S=>slide(S,"arm","손잡이 반지름",20,60," cm",10)+slide(S,"wind","감은 바퀴 수",0,5,"바퀴",0.5),
      S=>`손의 힘은 1,225 × 10 ÷ ${S.arm} = <b>${num1(12250/S.arm)} N</b>이에요. 돌은 ${num1(20*PI*S.wind/4)} cm 올라가요.`,
      "한 바퀴에 축 둘레만큼 감겨요. 줄 두께와 마찰은 빼고 손잡이를 직각으로 민다고 봐요.",
      S=>lift(4,20*PI*S.wind/4,S.arm,2*PI*S.wind),"감은 줄",S=>num1(20*PI*S.wind)+" cm"),
    step("유형거","돌은 수레로 날라요","장바구니에 바퀴를 달면 끌기 쉽죠. 화성을 쌓을 때는 <b>유형거</b>라는 수레로 무거운 재료를 날랐어요.",
      S=>slide(S,"load","한 번에 싣는 돌 (예시 값)",1,6,"개"),
      S=>`돌 20개를 옮기려면 <b>${Math.ceil(20/S.load)}번</b> 가야 해요. 마지막에는 ${20%S.load||S.load}개를 실어요.`,
      "실제 수레에 실을 수 있는 양은 길 상태와 돌 크기에 달려요. 많이 실으면 바퀴와 축에 걸리는 힘도 커져요.",
      S=>({B:[box("cart",-130,-55,77,200,110,14,"sun"),...[-52,42].map((y,i)=>box("shaft"+i,60,y,74,155,10,11,"dark")),...[-72,55].flatMap((y,i)=>[box("wheel"+i,-85,y,0,100,16,100,"dark",WHEEL),box("hub"+i,-48,y+14,37,26,7,26,"sun",WHEEL)]),...seq(S.load,i=>box("cargo"+i,-126+64*(i%3),-47,91+Math.floor(i/3)*35,62,94,34))]}),"운반",S=>Math.ceil(20/S.load)+"번"),
    step("공사 기록","그림과 글을 함께 남겼어요","조립 설명서와 가계부를 한데 묶었다고 생각해 봐요. <b>화성성역의궤</b>에는 건물과 기계 그림, 재료와 비용 기록이 남아 있어요.",
      S=>picks("살펴볼 기록","page",["기계 그림","재료 목록"],S.page),
      S=>S.page?"어떤 재료가 얼마나 들었는지 찾을 때는 목록이 편해요.":"바퀴와 줄이 어디에 달렸는지 찾을 때는 그림이 편해요.",
      "화성을 수리하고 복원할 때도 이 기록이 도움이 됐어요. 왼쪽은 기록의 종류를 보여 주는 모형이에요.",
      S=>{const b=box("book",-210,-60,0,160,130,22,"sun");
        return {B:[b,...seq(7,i=>box("ink"+i,-182+i*17,-45,22,4,75+i%3*10,2,"dark")), ...seq(5,i=>box("thread"+i,-207,-52+i*24,22,16,5,3,"acc")),
          ...(S.page?seq(9,i=>box("supply"+i,40+i%3*52,-27,Math.floor(i/3)*31,50,54,30)): [part("ancient1Lift","lift",145,0,{strands:4})])],L:[under(b,"화성성역의궤")]};},"기록",S=>S.page?"재료":"기계"),
    step("돌과 벽돌","작은 벽돌로 곡선을 따라가요","블록 크기를 바꿔 가며 벽을 쌓아요. 화성에서는 큰 돌로 성벽을 쌓고 둥근 부분 등에 작은 <b>벽돌</b>도 썼어요.",
      S=>slide(S,"brick","위에서부터 벽돌로 바꿀 단",0,4,"단"),
      S=>`한 단에 돌 5개 대신 벽돌 15개를 놓아요. 돌 ${5*(4-S.brick)}개와 벽돌 ${15*S.brick}개가 들어요.`,
      "벽돌은 비슷한 크기로 구워 낼 수 있어요. 화성의 공심돈처럼 둥글게 쌓은 건물에서도 벽돌을 볼 수 있어요.",
      S=>({B:seq(4,j=>{const small=j>=4-S.brick,n=small?15:5;
        return seq(n,i=>{const a=((i+.5)/n-.5)*1.5,w=330/n;
          return box("course"+j+"_"+i,220*sin(a)-w/2,220*cos(a)-210,j*32,w-3,38,31,small?"sun":"",{rot:-a})})}).flat()}),"벽돌",S=>15*S.brick+"개")
  ]);
  return [A,Q,G];
})();
