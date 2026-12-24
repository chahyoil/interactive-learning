"use strict";
// 단면의 가운데를 광축에 맞춰요. silver로 거울과 렌즈를 구별해요.
SIZE.optics1Glass=[48,24,180];
ART.optics1Glass=(w,d,h,o)=>{
  const edge=(side,y)=>seq(41,i=>{
    const t=i/20-1, bow=t*t*o.curve;
    const dx=o.silver?bow+side*5:side*(o.curve>0?4+o.curve-bow:4-bow);
    return [w/2+dx,y,i*h/40];
  });
  const a=edge(-1,d), b=edge(1,d), c=edge(1,0);
  return pg([...c,...b.slice().reverse()],o.silver?"#445675":"#5fb6ca")+
    pg([...a,...b.slice().reverse()],o.silver?"#d8e6f5":"#a4e3f2",'opacity=".86"')+
    line(a,o.silver?"#fff":"#398dba",3)+line(b,"#385579",2);
};
SIZE.optics1Scope=[210,118,298];
ART.optics1Scope=(w,d,h,o)=>{
  const lift=o.lift, q=100;
  return cube(0,0,0,w,d,18,MAT.navy)+cube(158,25,18,29,56,218,MAT.steel)+
    cube(80,28,208,94,50,28,MAT.navy)+cyl(155,57,236,22,10,MAT.steel)+
    cyl(q,60,18,30,22,MAT.steel)+disc(q,60,41,22,"#ffde73")+
    cube(30,6,63+lift,150,106,11,MAT.navy)+cube(46,39,74+lift,100,42,4,MAT.white)+
    disc(q,60,79+lift,12,"#75c69a")+cyl(q,60,160,29,106,MAT.steel)+
    cyl(q,60,257,24,32,MAT.navy)+disc(q,60,290,18,"#81d7eb")+
    cyl(q,60,149,40,13,MAT.navy)+cyl(q,60,124-o.mag*8,15,25+o.mag*8,MAT.steel)+
    cyl(q,60,118-o.mag*8,15,7,[MAT.sun,MAT.acc,MAT.bad][o.mag]);
};

const [LIGHTRAY,MIRROR_,THINLENS,MAGNIFY]=(()=>{
  const rad=Math.PI/180, deg=a=>(a/rad).toFixed(1)+"°", fmt=v=>+v.toFixed(2);
  const ray=(p,tone="sun",arrow=1)=>({p:p.map(([x,z])=>[x,0,z]),tone,arrow,over:1});
  const guide=(...p)=>ray(p,"",0), axis=()=>guide([-260,0],[260,0]);
  const glass=(curve=14,silver=false,x=0,id=silver?"mirror":"lens",h=180)=>
    ({...part("optics1Glass",id,x,-12,{curve,silver,h}),z:-h/2});
  const dot=(id,x,z,r=7,tone="sun")=>({id,x:x-r,y:-5,z:z-r,w:r*2,d:5,h:r*2,...WHEEL,tone});
  const arrow=(id,x,h,tone="dark")=>{
    const w=Math.min(11,Math.abs(h)*.24);
    return prism(id,[[-.32,0],[.32,0],[.32,.65],[1,.65],[0,1],[-1,.65],[-.32,.65]].map(([u,v])=>[x+u*w,v*h]),{y:-8,t:8,tone});
  };
  const panel=(id,x,h,tone="dark")=>({id,x:x-4,y:-38,z:-h,w:8,d:76,h:2*h,tone});
  const slider=(S,label,key,min,max,step,unit=" cm")=>range(label,key,S[key],min,max,step,S[key]+unit,min+unit,max+unit);
  const pick=(S,label,key,opts)=>picks(label,key,opts,S[key]);
  const step=(n,h,b,scene,hud,control,r)=>({n,h,b:"<p>"+b+"</p>",scene,hud,r,legend:SIM,k:control?"직접 해보기":"개념",
    c:control?S=>{const [ui,msg]=control(S);return ctl(ui)+"<p>"+msg+"</p>";}:undefined});
  const lesson=(id,title,sub,key,state,steps)=>({id,title,sub,key,legend:SIM,steps,init:()=>({step:0,...state}),acts:{},
    enter:S=>{Object.assign(S,state);if(id==="magnify"&&S.step===6) S.lift=8;},goals:steps.flatMap((s,i)=>i%2?[]:[[s.n,i]]),hud:S=>steps[S.step].hud(S)});
  const media=["공기","물","유리"], indices=[1,1.33,1.5];
  const speed=i=>300000/indices[i];
  function pin(S){
    const x=-6*S.obj,y=6*S.wall,h=-48*S.wall/S.obj;
    return {B:[arrow("object",x,48),panel("top",0,54),panel("bottom",0,54),panel("screen",y+5,110,"ghost"),arrow("copy",y,h,"sun")].map(b=>
      b.id==="top"?{...b,z:3}:b.id==="bottom"?{...b,z:-111}:b),
      W:[ray([[x,48],[0,0],[y,h]]),ray([[x,0],[y,0]],"acc")],V:[[-240,0,90],[240,0,-110]]};
  }
  function reflect(S){
    const pt=(a,sign)=>[sign*180*Math.sin(a*rad),180*Math.cos(a*rad)];
    return {B:[{id:"base",x:-224,y:-35,z:-12,w:448,d:70,h:12,tone:"dark"},dot("goal",...pt(40,1),12,"acc")],
      W:[guide([0,0],[0,205]),ray([pt(S.inc,-1),[0,0],pt(S.inc,1)])]};
  }
  const light=lesson("lightray","빛은 곧게 가요","작은 구멍 하나로 그림을 벽에 옮겨 봐요.","광선 직진 그림자 바늘구멍 반사각 매질 회절",
    {fan:1,block:20,obj:30,wall:20,med:1,inc:25,lit:1,gap:0},[
    step("빛의 길","빛의 길에 선을 그어요","지도에 길을 긋듯 빛이 가는 방향을 선으로 그려요. 이 선이 <b>광선</b>이에요. 성질이 고른 공기에서는 곧게 가요.",
      S=>({B:[dot("lamp",-215,0,18),panel("screen",210,130,"ghost")],W:seq(1+2*S.fan,i=>ray([[-215,0],[210,55*(i-S.fan)]]))}),
      S=>[["그린 광선",1+2*S.fan+"줄"]],S=>[pick(S,"표시할 선","fan",["한 줄","세 줄","다섯 줄"]),"한 점에서 여러 방향으로 나가는 빛 중 일부만 그렸어요."]),
    step("그림자","불빛 가까이 손을 대면 커져요","작은 전등에서 벽까지 60 cm예요. 가운데 판이 빛을 막으면 벽에 <b>그림자</b>가 생겨요. 판의 높이는 8 cm예요.",
      S=>{const x=7*S.block-210,h=28*60/S.block;return {B:[dot("lamp",-210,0,12),panel("stop",x,28),panel("screen",210,124,"ghost"),panel("shadow",204,h)],
        W:[1,-1].map(i=>ray([[-210,0],[210,i*h]]))};},
      S=>[["그림자 높이",num1(480/S.block)+" cm",1]],S=>[slider(S,"전등에서 판까지","block",15,45,5),"그림자 높이는 8 × 60 ÷ "+S.block+" ≈ "+fmt(480/S.block)+" cm예요."]),
    step("바늘구멍","빛이 구멍에서 엇갈려요","상자 앞에 <b>바늘구멍</b>을 내요. 화살촉에서 내려온 빛은 구멍을 지나 아래쪽에 닿아요. 뒤쪽 종이에 거꾸로 맺힌 그림을 상이라고 해요.",
      pin,()=>[["상 방향","거꾸로"]]),
    step("크기 비","종이를 뒤로 밀어 보세요","구멍 양쪽에 모양이 같은 삼각형이 생겨요. <b>상 높이 ÷ 물체 높이</b>는 구멍에서 잰 종이 거리 ÷ 물체 거리와 같아요.",
      pin,S=>[["상 높이",num1(8*S.wall/S.obj)+" cm",1]],S=>[slider(S,"물체 거리","obj",20,40,5)+slider(S,"종이 거리","wall",10,40,5),
        "높이 8 cm인 화살표가 "+S.wall+" ÷ "+S.obj+" ≈ "+fmt(S.wall/S.obj)+"배로 찍혀요."]),
    step("빛의 속도","같은 시간에 어디까지 갈까요?","빛이 지나는 물질을 <b>매질</b>이라고 해요. 진공에서 빛은 1초에 약 30만 km를 가요. 물과 유리 속에서는 더 느려요.",
      S=>{const x=-220+440/indices[S.med];return {B:[{id:"tank",x:-220,y:-42,z:-40,w:440,d:42,h:80,tone:["ghost","acc","dark"][S.med]},dot("tip",x,0,10)],W:[ray([[-220,0],[x,0]])]};},
      S=>[["초속",num(speed(S.med))+" km"]],S=>[pick(S,"매질","med",media),"100만 분의 1초에 약 "+num(speed(S.med)/1000)+" m를 가요. 굴절률을 "+indices[S.med]+"로 잡았어요."]),
    step("각 맞추기","반사광을 파란 표적에 맞혀요","거울에 수직인 점선이 <b>법선</b>이에요. 법선에서 잰 입사각과 반사각은 같아요. 표적은 법선 오른쪽 40°에 있어요.",
      reflect,S=>[["반사각",S.inc+"°",1]],S=>[slider(S,"입사각","inc",0,75,1,"°"),S.inc===40?"명중했어요!":"표적과 "+Math.abs(S.inc-40)+"° 차이예요."]),
    step("보이는 까닭","책은 스스로 빛나지 않아요","종이의 울퉁불퉁한 표면은 빛을 여러 쪽으로 돌려보내요. 이걸 <b>난반사</b>라고 해요. 그 빛이 눈에 들어오면 책이 보여요.",
      S=>({B:[dot("lamp",-195,110,20,S.lit?"sun":"dark"),part("doc","book",0,0,{w:75,d:45,h:60}),part("person","reader",205,0,{h:130})],
        W:S.lit?[ray([[-195,110],[0,60],[205,106]]),ray([[0,60],[55,180]]),ray([[0,60],[-50,166]])]:[]}),
      S=>[["전등",S.lit?"켜짐":"꺼짐"]],S=>[pick(S,"다른 빛이 없는 방","lit",["끄기","켜기"]),S.lit?"종이에서 돌아온 빛이 닿아요.":"빛이 없어 책이 보이지 않아요."],"눈이 빛을 받아들이는 과정은 brain 앱에서 이어 봐요."),
    step("직진의 한계","아주 좁은 틈에서는 퍼져요","빛은 물결처럼 퍼지기도 해요. 틈이 빛의 파장에 가까울 만큼 좁아지면 가장자리 너머까지 퍼지는 <b>회절</b>이 두드러져요.",
      S=>{const g=S.gap?4:35;return {B:[1,-1].map(i=>({...panel("gate"+i,0,45),z:i>0?g:-90-g})),W:[ray([[-185,0],[0,0]]),...seq(5,i=>ray([[0,0],[185,(i-2)*(S.gap?58:12)]]))]};},
      ()=>[["그림","퍼짐의 예"]],S=>[pick(S,"틈 너비","gap",["넓게","아주 좁게"]),S.gap?"직선만으로는 퍼짐을 설명하기 어려워요.":"빛이 주로 앞쪽으로 나아가요."])
  ]);
  // b는 빛이 나아가는 쪽이 양수예요. 거울은 반사 뒤 진행 방향을 뒤집어요.
  const image=(a,f)=>a*f/(a-f);
  function trace(a,f,mirror=false,height=40){
    const b=image(a,f),m=-b/a,dir=mirror?-1:1,k=240/Math.max(a,Math.abs(b),Math.abs(f),36);
    const x=-a*k,y=dir*b*k,h=height*m,t=dir*(b>0?b*k:112);
    const lens=glass((mirror?-1:1)*Math.sign(f)*Math.min(18,270/Math.abs(f)),mirror);
    const B=[lens,arrow("object",x,height),arrow("copy",y,h,b>0?"sun":"ghost"),dot("focus",dir*f*k,0,6,"bad")];
    const W=[axis()];
    for(const z of [height,0]){
      const end=z+(h-z)*t/y;
      W.push(ray([[x,height],[0,z],[t,end]],z?"sun":"acc"));
      if(b<0) W.push(guide([0,z],[y,h]));
    }
    return {B,W,V:[[-250,0,110],[250,0,-115]]};
  }
  function parallel(f,mirror=false,reverse=false){
    const x=(mirror?-1:1)*f*5, W=[axis()];
    for(const z of [-55,0,55]){
      const path=[[-225,z],[0,z],f>0?[x,0]:[-x,2*z]];
      W.push(ray(reverse?path.reverse():path));
      if(f<0) W.push(guide([0,z],[x,0]));
    }
    return {B:[glass((mirror?-1:1)*280/f,mirror),dot("focus",x,0,9,"bad")],W};
  }
  function flat(S){
    const x=5*S.dist;
    return {B:[glass(0,true),arrow("object",-x,62),arrow("copy",x,62,"ghost")],
      W:[axis(),...[-1,1].flatMap(i=>[ray([[-x,62],[0,62+i*25],[-x,62+i*50]]),guide([0,62+i*25],[x,62])])]};
  }
  const mirror=lesson("mirror","거울이 만드는 상","거울 뒤 친구는 얼마나 멀리 있을까요?","평면 거울 좌우 오목 거울 볼록 거울 백미러 초점",
    {side:0,dist:32,focal:20,dist2:50,use:0,car:0},[
    step("평면 거울","거울 뒤에도 같은 거리가 있어요","접은 종이에 찍힌 잉크처럼 물체와 상은 거울 면을 사이에 두고 대칭이에요. 반사광을 뒤로 늘인 점선이 만나는 곳에 <b>허상</b>이 보여요.",
      flat,S=>[["거울 뒤",S.dist+" cm"]],S=>[slider(S,"거울 앞 물체","dist",20,48,2),"물체와 상 사이는 "+2*S.dist+" cm예요."]),
    step("좌우 찾기","정말 오른쪽이 왼쪽이 될까요?","거울 앞에서 오른손을 들면 상의 손도 내 오른쪽에 있어요. 거울이 뒤집는 건 거울에 수직인 <b>앞뒤 방향</b>이에요.",
      S=>{const y=S.side?65:-65;return {B:[{id:"plane",x:-4,y:-110,z:0,w:8,d:220,h:160,tone:"ghost"},
        ...[-1,1].flatMap(i=>[part("person","friend"+i,160*i,0,{h:120}),{...dot("ball"+i,160*i,112,15),y}])],
        W:[{p:[[-160,y,112],[160,y,112]],over:1}]};},
      ()=>[["바뀌는 방향","앞뒤"]],S=>[pick(S,"거울을 바라보고 공 들기","side",["왼손","오른손"]),"공 두 개를 잇는 점선이 거울에 수직이에요."]),
    step("오목 거울","숟가락 안쪽처럼 빛을 모아요","가운데가 들어간 <b>오목 거울</b>은 축과 나란히 온 빛을 거울 앞에 모아요. 모이는 빨간 점이 초점이에요.",
      S=>parallel(S.focal,true),S=>[["초점","거울 앞 "+S.focal+" cm"]],S=>[slider(S,"초점 거리","focal",16,36,2),"거울이 완만할수록 초점이 멀어져요."]),
    step("볼록 거울","숟가락 바깥쪽은 빛을 흩어요","가운데가 튀어나온 <b>볼록 거울</b>에서 평행한 빛은 반사된 뒤 벌어져요. 점선을 따라가면 거울 뒤 한 점에서 나온 듯해요.",
      S=>parallel(-S.focal,true),S=>[["초점","거울 뒤 "+S.focal+" cm"]],S=>[slider(S,"거울에서 초점까지","focal",16,36,2),"뒤쪽 초점에는 반사광이 실제로 모이지 않아요."]),
    step("상 찾기","거울 앞에 상을 맺어 봐요","오목 거울의 초점 거리는 20 cm예요. 물체가 초점 밖에 있으면 반사광이 실제로 만나 <b>실상</b>을 만들어요. 물체를 40 cm에 놓아 보세요.",
      S=>trace(S.dist2,20,true),S=>[["상 거리",num1(image(S.dist2,20))+" cm"]],S=>[slider(S,"물체 거리","dist2",30,80,5),
        "상 거리는 20 × "+S.dist2+" ÷ "+(S.dist2-20)+" ≈ "+fmt(image(S.dist2,20))+" cm예요."],"축 가까이에서 조금 기울어진 광선에 쓰는 식이에요. 그림은 높이를 키웠어요."),
    step("빛의 왕복","빛의 길을 거꾸로 따라가요","반사 망원경의 오목 거울은 먼 별빛을 모아요. 손전등은 그 길을 거꾸로 써요. 초점에 작은 전구를 놓으면 빛이 나란히 나가요.",
      S=>parallel(24,true,S.use),S=>[["빛의 출발",S.use?"초점":"먼 별"]],S=>[pick(S,"쓰임","use",["망원경","손전등"]),S.use?"화살표가 거울에서 바깥으로 향해요.":"빨간 점에 화살표가 모여요."]),
    step("백미러","작게 비치면 더 멀리 보일까요?","같은 크기의 거울이라도 볼록 거울은 더 넓은 범위를 비춰요. 대신 뒤차의 상이 작아져 실제보다 멀다고 느끼기 쉬워요.",
      S=>S.car?trace(40,-20,true):flat({dist:40}),S=>[["상 크기",S.car?"약 "+fmt(-image(40,-20)/40)+"배":"1배"]],S=>[pick(S,"뒤차를 화살표로 표시해요","car",["평면","볼록"]),S.car?"바른 방향의 작은 허상이 생겨요.":"차와 같은 크기의 허상이 생겨요."]),
    step("곡면의 효과","더 휜 거울로 바꿔 봐요","차 옆 거울은 표면을 볼록하게 만들기도 해요. 물체를 60 cm 앞에 두고 거울을 바꾸면 상의 크기가 얼마나 줄까요?",
      S=>trace(60,-S.focal,true),S=>[["상 크기",fmt(S.focal/(60+S.focal))+"배"]],S=>[slider(S,"거울 뒤 초점까지","focal",16,36,2),
        "상은 거울 뒤 약 "+fmt(-image(60,-S.focal))+" cm에 보여요. 더 휠수록 상이 작아져요."])
  ]);

  const thin=lesson("thinlens","렌즈 공식","광선 두 줄로 상이 생길 자리를 찾아요.","볼록 렌즈 오목 렌즈 초점 거리 배율 실상 허상",
    {kind:0,focal:20,obj:60,near:0,pair:0},[
    step("렌즈 모양","가운데 두께를 비교해요","물방울처럼 가운데가 두꺼운 <b>볼록 렌즈</b>는 평행한 빛을 모아요. 가운데가 얇은 오목 렌즈는 빛을 퍼뜨려요. 공기 속 유리 렌즈로 볼게요.",
      S=>parallel(S.kind?-24:24),S=>[["평행광",S.kind?"퍼져요":"모여요"]],S=>[pick(S,"렌즈","kind",["볼록","오목"]),S.kind?"점선을 뒤로 늘여 초점을 찾아요.":"빛이 모이는 곳을 찾아요."]),
    step("초점 거리","렌즈 중심부터 빨간 점까지 재요","축에 나란한 빛이 모이는 점까지 거리가 <b>초점 거리 f</b>예요. 같은 유리라면 더 볼록하게 만들수록 빛을 세게 꺾어요.",
      S=>parallel(S.focal),S=>[["f",S.focal+" cm"]],S=>[slider(S,"초점 거리","focal",16,36,2),"렌즈를 지나는 빛이 "+S.focal+" cm 뒤에서 만나요."]),
    step("렌즈 공식","세 거리 중 둘을 알면 돼요","렌즈에서 물체까지 a, 상까지 b라고 해요. 얇은 렌즈에서는 <b>1/f = 1/a + 1/b</b>예요. a를 60 cm로 고정하고 f를 바꿔 보세요.",
      S=>trace(60,S.focal),S=>[["b",num1(image(60,S.focal))+" cm",1]],S=>[slider(S,"초점 거리 f","focal",15,40,5),
        "b = "+S.focal+" × 60 ÷ "+(60-S.focal)+" ≈ "+fmt(image(60,S.focal))+" cm예요."],"렌즈 두께를 무시하고 축 가까운 광선으로 계산해요. 긴 쪽이 화면에 맞게 축척을 바꿔요."),
    step("물체 옮기기","초점에 다가가면 상은 멀어져요","f가 20 cm인 렌즈예요. 노란 광선은 초점을 지나고 파란 광선은 중심을 그대로 지나가요. 두 선의 교차점을 따라가 보세요.",
      S=>trace(S.obj,20),S=>[["상 거리",num1(image(S.obj,20))+" cm"]],S=>[slider(S,"물체 거리 a","obj",30,90,5),
        "b = 20 × "+S.obj+" ÷ "+(S.obj-20)+" ≈ "+fmt(image(S.obj,20))+" cm예요."]),
    step("실상과 허상","종이에 받을 수 있을까요?","초점 밖에서는 빛이 만나 종이에 맺히는 <b>실상</b>이 생겨요. 안에서는 빛을 뒤로 늘인 점선만 만나 <b>허상</b>이 보여요.",
      S=>trace(S.near?12:40,20),S=>[["b",image(S.near?12:40,20)+" cm"]],S=>[pick(S,"초점 거리 20 cm","near",["밖 40 cm","안 12 cm"]),S.near?"b가 음수예요. 물체 쪽에 똑바로 서 보여요.":"b가 양수예요. 반대쪽에 거꾸로 맺혀요."]),
    step("크기 재기","상 높이도 거리로 구해요","실상의 높이를 물체 높이로 나눈 값이 <b>배율의 크기</b>예요. 중심을 지나는 광선 양쪽의 삼각형을 보면 b ÷ a와 같아요.",
      S=>trace(S.obj,20),S=>[["배율 크기",fmt(20/(S.obj-20))+"배"]],S=>[slider(S,"물체 거리 a","obj",30,80,5),
        "f가 20 cm일 때 높이 4 cm인 물체는 약 "+fmt(80/(S.obj-20))+" cm로 거꾸로 맺혀요."]),
    step("두 장 겹치기","빛을 꺾는 힘을 더해요","얇은 렌즈를 붙이면 초점 거리의 역수를 더해요. 오목 렌즈는 f가 음수예요. 볼록 렌즈 한 장에 다른 렌즈를 붙여 봐요.",
      S=>{const sc=parallel(S.pair?40:40/3);sc.B[0]=glass(13,false,-9);sc.B.push(glass(S.pair?-8:8,false,9,"second"));return sc;},
      S=>[["합친 f",num1(S.pair?40:40/3)+" cm"]],S=>[pick(S,"f = 20 cm에 붙일 렌즈","pair",["+40 cm","−40 cm"]),
        S.pair?"1/20 − 1/40 = 1/40이에요. 덜 꺾여요.":"1/20 + 1/40 = 3/40이에요. 더 꺾여요."])
  ]);
  // 평행한 두 경계에서 스넬의 법칙을 두 번 써요.
  const bend=(a,n)=>Math.asin(Math.sin(a*rad)/n);
  function slab(S){
    const a=S.inc*rad,b=bend(S.inc,indices[S.mat]),x=100*Math.tan(b);
    return {B:[{id:"glass",x:-210,y:-25,z:-100,w:420,d:25,h:100,tone:S.mat?"acc":"ghost"}],
      W:[guide([0,120],[0,-120]),guide([x,25],[x,-200]),ray([[-95*Math.tan(a),95],[0,0],[x,-100],[x+95*Math.tan(a),-195]])]};
  }
  const limit=S=>Math.asin(indices[S.out]/1.5);
  function escape(S){
    const a=S.inside*rad, s=1.5*Math.sin(a)/indices[S.out];
    return {B:[{id:"glass",x:-220,y:-20,z:-175,w:440,d:20,h:175,tone:"acc"}],
      W:[guide([0,-185],[0,185]),ray([[-160*Math.sin(a),-160*Math.cos(a)],[0,0],
        s>1?[160*Math.sin(a),-160*Math.cos(a)]:[170*s,170*Math.sqrt(1-s*s)]],s>1?"bad":"sun")]};
  }
  more(KEEP["refraction"],{init:{mat:2,inc:40,out:0,inside:50},goals:[["굴절률 표 읽기",0],["평행한 유리판",1],["임계각 비교",2]],steps:[
    step("굴절률 표","빛이 가장 느린 곳을 찾아요","같은 시간에 진공에서 100만큼 갈 때 각 매질에서 간 거리를 비교해요.</p>"+table(["매질","공기","물","유리"],[["굴절률","1.00","1.33","1.50"]])+"<p>표는 굴절률의 예예요.",
      S=>{const B=indices.map((n,i)=>part("bar","speed"+i,150*(i-1),0,{h:180/n,m:i===S.mat?"sun":"steel"}));return {B,L:B.map((b,i)=>under(b,media[i]))};},
      S=>[["간 거리",num1(100/indices[S.mat])]],S=>[pick(S,"강조할 막대","mat",media),"100 ÷ "+indices[S.mat]+" ≈ "+fmt(100/indices[S.mat])+"이에요."]),
    step("평행한 판","두 번 꺾이면 방향이 돌아와요","공기 사이에 굴절률 1.5인 유리판을 놓아요. 두 면이 나란하면 나올 때 처음과 같은 각도로 나와요. 옆으로 밀린 거리를 살펴보세요.",
      S=>slab({...S,mat:2}),S=>[["판 안",deg(bend(S.inc,1.5))],["나올 때",S.inc+"°"]],
      S=>[slider(S,"입사각","inc",0,55,1,"°"),"두께 10 mm인 판에서 원래 길과의 수직 거리는 약 "+fmt(10*Math.sin(S.inc*rad-bend(S.inc,1.5))/Math.cos(bend(S.inc,1.5)))+" mm예요."]),
    step("바깥 바꾸기","유리 밖을 물로 채우면요?","유리 밖의 굴절률이 커지면 전반사가 더 어려워져요. <b>sin(임계각) = 바깥 굴절률 ÷ 1.5</b>예요. 50°에서 바깥을 바꿔 보세요.",
      escape,S=>[["임계각",deg(limit(S))],["결과",S.inside*rad>limit(S)?"전반사":"굴절"]],
      S=>[pick(S,"유리 밖","out",["공기","물"])+slider(S,"유리 안 입사각","inside",30,75,1,"°"),S.inside*rad>limit(S)?"임계각을 넘어 유리 안으로 돌아와요.":"바깥으로 나가는 빛이 있어요."])
  ]});

  // 지름 0.03 mm를 허용한 얇은 렌즈의 앞뒤 경계
  const depth=S=>{const t=.03*S.N*(1000*S.target-50)/2500;return [S.target/(1+t),S.target/(1-t)];};
  const blur=(u,v,N)=>50000/N*Math.abs(1-image(v*1000,50)/image(u*1000,50));
  function sensor(S){
    const focus=image(S.target*1000,50), best=image(S.subject*1000,50);
    const x=155+40*(focus-51),y=155+40*(best-51),h=190/S.N;
    return {B:[glass(),panel("sensor",x,76),dot("point",y,0,6,"bad")],
      W:[axis(),...[-1,1].map(i=>ray([[-210,i*h*1.3],[0,i*h],[x,i*h*(1-x/y)]],"sun",0))]};
  }
  more(KEEP["focus"],{init:{target:2,compare:2},goals:[["초점 맞추기",0],["심도 계산하기",1],["거리별 번짐",2]],steps:[
    step("초점 맞추기","센서를 빨간 점에 맞춰요","3 m 앞 인형에서 나온 빛이 빨간 점에 모여요. 초점 설정을 바꿔 센서가 그 점을 지나게 해 보세요. 그림은 위치 차이를 키웠어요.",
      S=>sensor({...S,subject:3}),S=>[["렌즈에서 센서까지",fmt(image(S.target*1000,50))+" mm"]],
      S=>[slider(S,"초점을 맞출 거리","target",1.5,5,.1," m"),S.target===3?"점과 센서가 만났어요!":"센서를 렌즈에서 "+fmt(image(3000,50))+" mm 떨어진 곳에 놓아 보세요."]),
    step("심도 구하기","선명한 구간의 양 끝을 재요","초점 거리 50 mm, 초점 설정 2 m예요. 번짐이 30 μm 이하인 구간을 색칠했어요. 앞뒤로 같은 거리만큼 선명할까요?",
      S=>{const [a,b]=depth({...S,target:2}),x=v=>135*(v-2);
        return {B:[part("pad","zone",(x(a)+x(b))/2,0,{w:x(b)-x(a),d:84,m:"green"}),...[a,2,b].map((v,i)=>({...arrow("mark"+i,x(v),i===1?95:52,i===1?"sun":"dark"),z:10}))],W:[guide([-150,0],[280,0])],V:[[-160,0,115],[280,0,0]]};},
      S=>{const [a,b]=depth({...S,target:2});return [["가까운 끝",fmt(a)+" m"],["먼 끝",fmt(b)+" m"]];},
      S=>{const [a,b]=depth({...S,target:2});return [slider(S,"조리개 f값","N",4,16,1,""),"2 m에서 앞쪽 약 "+fmt(2-a)+" m, 뒤쪽 약 "+fmt(b-2)+" m까지예요."];}),
    step("거리별 번짐","두 인형을 함께 찍어 봐요","2 m와 3 m 앞에 인형이 있어요. f/4에서 초점을 어디에 맞추면 두 점의 번짐이 같아질까요? 막대가 낮을수록 또렷해요.",
      S=>{const B=[2,3].map((u,i)=>part("bar","blur"+i,i?100:-100,0,{h:3+blur(u,S.compare,4)*1.6,m:i?"acc":"sun"}));return {B,L:B.map((b,i)=>under(b,i+2+" m"))};},
      S=>[2,3].map(u=>[u+" m",num1(blur(u,S.compare,4))+" μm"]),
      S=>[slider(S,"초점 설정","compare",2,3,.1," m"),S.compare===2.4?"두 점의 번짐이 같고 둘 다 30 μm보다 커요.":"가운데 거리인 2.5 m보다 조금 앞에서 같아져요."])
  ]});

  const objective=[4,10,40],ocular=[5,10,15],total=S=>objective[S.mag]*ocular[S.eye];
  const scope=S=>{const b=part("optics1Scope","scope",0,0,{lift:S.lift,mag:S.mag});return {B:[b],L:[above(b,"접안렌즈"),under(b,"표본 받침대")]};};
  const field=S=>{
    const B=[{...part("pad","slide",0,0,{w:390,d:190,h:9,m:"steel"})}];
    for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){
      const x=i*70,y=j*52;
      B.push({...part("pad","cell"+i+","+j,x,y,{w:66,d:48,h:5,m:i===S.pos-1&&j===0?"sun":"green"}),z:10},
        {...dot("nucleus"+i+","+j,x,20,8,"dark"),y:y-4});
    }
    return {B};
  };
  const magnify=lesson("magnify","돋보기와 현미경","작은 글씨부터 얇은 표본까지 크게 봐요.","돋보기 각배율 현미경 대물렌즈 접안렌즈 해상도 슬라이드",
    {near:25,focal:5,mag:0,eye:1,lift:0,pos:1,sep:1,safe:0},[
    step("가까이 보기","가까이 들면 더 커 보여요","창문 가까이 가면 창이 시야를 더 많이 차지하듯 같은 글자도 가까울수록 크게 보여요. 글자 양 끝에서 오는 빛 사이의 각을 <b>시각</b>이라고 해요.",
      S=>({B:[arrow("letter",150-S.near*10,40),dot("view",150,0,9,"acc")],W:[0,40].map(z=>ray([[150-S.near*10,z],[150,0]]))}),
      S=>[["시각",deg(Math.atan(4/S.near))]],S=>[slider(S,"높이 4 cm인 글자까지","near",15,40,5),"가까이 가져갈수록 두 선 사이가 벌어져요."]),
    step("돋보기","초점 거리가 짧으면 더 커요","돋보기는 볼록 렌즈예요. 작은 글자를 초점에 놓고 편하게 볼 때, 맨눈으로 25 cm에서 볼 때와 비교한 <b>각배율</b>은 약 25 ÷ f예요.",
      S=>{const x=-18*S.focal;return {B:[glass(20-S.focal),arrow("letter",x,24)],W:[axis(),...[0,24].map(z=>ray([[x,24],[0,z],[180,z+180*24/x]]))]};},
      S=>[["각배율",fmt(25/S.focal)+"배"]],S=>[slider(S,"초점 거리 f","focal",3,12,1),"25 ÷ "+S.focal+" ≈ "+fmt(25/S.focal)+"배예요. 글자를 초점 안으로 옮기면 곧게 선 허상이 보여요."]),
    step("렌즈 두 개","표본 쪽에서 먼저 키워요","현미경에서 표본 가까운 <b>대물렌즈</b>가 커다란 실상을 만들어요. 위쪽 <b>접안렌즈</b>는 돋보기처럼 그 상을 더 크게 보여 줘요.",
      scope,()=>[["빛의 길","아래에서 위로"]]),
    step("총 배율","두 배율을 곱해요","대물렌즈가 4배로 키운 상을 접안렌즈로 10배 크게 보면 40배예요. 표본 쪽 렌즈를 먼저 골라 보세요.",
      scope,S=>[["총 배율",total(S)+"배"]],S=>[pick(S,"대물렌즈","mag",objective.map(n=>n+"배"))+GAP+pick(S,"접안렌즈","eye",ocular.map(n=>n+"배")),
        objective[S.mag]+" × "+ocular[S.eye]+" = "+total(S)+"배예요."]),
    step("해상도","크게 봐도 한 점일 수 있어요","가까운 두 점을 따로 볼 수 있는 능력이 <b>해상도</b>예요. 번져서 붙은 무늬를 그대로 키우면 새로운 세부 모습은 생기지 않아요.",
      S=>{const r=[26,52,78][S.eye],x=r*(S.sep?1.5:.45);return {B:[-1,1].map(i=>dot("spot"+i,i*x,0,r,"acc"))};},
      S=>[["접안렌즈",ocular[S.eye]+"배"]],S=>[pick(S,"점 사이","sep",["좁게","넓게"])+GAP+pick(S,"접안렌즈","eye",["5배","10배","15배"]),S.sep?"두 무늬가 떨어져 있어요.":"접안렌즈를 바꿔도 무늬가 겹쳐요."],"원은 퍼진 빛을 단순하게 그린 거예요. 실제 구별 한계는 빛의 파장과 대물렌즈가 빛을 받는 각도 등에 따라 달라요."),
    step("슬라이드","찾고 싶은 칸을 가운데로 옮겨요","얇은 표본을 받치는 유리판이 <b>슬라이드</b>예요. 낮은 배율로 넓게 살펴보고 노란 칸을 시야 한가운데에 놓은 뒤 배율을 올려요.",
      field,S=>[["표본 위치",["왼쪽","가운데","오른쪽"][S.pos]]],S=>[pick(S,"시야 속 노란 칸","pos",["왼쪽","가운데","오른쪽"]),S.pos===1?"이제 시야가 좁아져도 찾기 쉬워요.":"가장자리에 두면 배율을 올릴 때 놓치기 쉬워요."]),
    step("초점 조절","렌즈와 유리판이 닿지 않게 해요","낮은 배율에서 옆으로 틈을 확인한 뒤 접안렌즈를 보며 받침대를 천천히 내려요. 이 모형에서는 눈금 0에서 무늬가 또렷해요.",
      scope,S=>[["눈금",S.lift]],S=>[slider(S,"받침대 높이","lift",-12,12,1,""),S.lift===0?"초점이 맞았어요.":"눈금 "+Math.abs(S.lift)+"칸만큼 "+(S.lift>0?"내려":"올려")+" 보세요."]),
    step("안전한 관찰","돋보기로 태양을 보지 않아요","돋보기는 빛을 좁은 곳에 모아요. 강한 빛이 눈을 다치게 할 수 있어요. 돋보기나 현미경으로 태양이나 레이저 빛을 직접 보지 마세요.",
      ()=>parallel(25),()=>[["관찰 대상","실내의 인쇄물"]],null,"방 안에서 은은한 조명으로 종이를 비추고 글자를 관찰해요.")
  ]);
  return [light,mirror,thin,magnify];
})();
