"use strict";

const [GAUGE,TRACKB,THERMAL,ADHES]=(()=>{
  // 레일 머리의 안쪽 면을 기준으로 간격을 잡아요.
  SIZE.rail1Rail=[400,24,28];
  ART.rail1Rail=(w,d,h,o)=>{
    const m=mat(o,"steel");
    return cube(0,0,0,w,d,h*.18,m)+cube(0,d*.38,h*.18,w,d*.24,h*.54,m)
      +cube(0,d*.2,h*.72,w,d*.6,h*.28,m)+onT(0,d*.32,w,d*.12,h,"#fff");
  };
  SIZE.rail1Bed=[400,256,40];
  ART.rail1Bed=(w,d,h,o)=>{
    const rand=rng(21);
    let s=cube(0,0,0,w,d,h,MAT.steel);
    for(let i=0;i<210;i++){
      const a=8+rand()*(w-16), b=8+rand()*(d-16);
      s+=pg([[a-7,b,h],[a-2,b-6,h],[a+7,b-2,h],[a+4,b+5,h]],MAT.steel[i%3],NOL);
    }
    for(let i=0;i<110;i++) s+=onF(rand()*(w-10),rand()*(h-5),9,4,d,MAT.steel[i%3]);
    return s;
  };
  const bar=(id,x,y,z,w,d,h,m)=>({...part("bar",id,x,y,{w,d,h,m}),z});
  const rail=(id,x,y,z,w,m="steel")=>({...part("rail1Rail",id,x,y,{w,m}),z});
  const pair=(gap=144,x=0,w=400,z=12,id="r",m)=>[-1,1].map((v,i)=>rail(id+i,x,v*(gap/2+7.2),z,w,m));
  const ties=(d=236,z=0,m="card")=>seq(7,i=>bar("tie"+i,(i-3)*56,0,z,26,d,12,m));
  function wheel(id,x,y,z,r,rot=0){
    return [1,.66,.23].map((f,i)=>({...WHEEL,id:id+i,x:x-r*f,y:y-10+[0,20,24][i],z:z+r-r*f,
      w:2*r*f,d:i?4:20,h:2*r*f,tone:["dark","sun thin","acc thin"][i]}))
      .concat(rod(id+"pin",[x,z+r],[x+r*.58*Math.sin(rot),z+r+r*.58*Math.cos(rot)],{y:y+18,t:2,width:5,tone:"dark thin"}));
  }
  const axle=(gap,x,z=40)=>[...wheel("far",x,-gap/2-7.2,z,42),bar("shaft",x,0,z+35,14,gap,14,"navy"),...wheel("near",x,gap/2+7.2,z,42)];
  const arrow=(p,tone="acc")=>({p,tone,arrow:1,over:1});
  const choose=(S,key,label,opts)=>picks(label,key,opts,S[key]);
  const slide=(S,key,label,min,max,step,u)=>range(label,key,S[key],min,max,step,S[key]+u,min+u,max+u);
  const step=(n,h,b,controls,result,r,scene,hud)=>({
    n,h,k:controls?"직접 해보기":"개념",b:"<p>"+b+"</p>",r,scene,hud,
    ...(controls?{c:S=>ctl(controls(S))+"<p>"+result(S)+"</p>"}:{})
  });
  const lesson=(id,title,sub,key,init,steps,legend=SIM,acts={})=>({
    id,title,sub,key,legend,acts,init:()=>({step:0,...init}),steps,
    goals:[0,2,4,6].map(i=>[steps[i].h,i]),hud:S=>steps[S.step].hud(S)
  });
  const N=f=>num(f)+" N";
  const drag=t=>t*9800*.0015;
  function wagon(t,x,id){
    return [bar(id+"base",x,0,49,160,78,10,"acc"),
      ...[-54,54].flatMap((a,i)=>wheel(id+"wh"+i,x+a,26,17,16)),
      ...(t>10?[bar(id+"box",x,0,59,144,70,2*(t-10),"sun")]:[])];
  }
  const lineUp=()=>[...seq(12,i=>bar("freightTie"+i,-220+40*i,0,0,16,96,7,"steel")),
    ...[-27,27].map((y,i)=>bar("freightRail"+i,0,y,7,480,10,10,"navy"))];
  const total=S=>20+S.trips*10;
  more(KEEP["rolling"],{init:{cargo:10,trips:1},goals:[["짐을 나눠 실을 때",1]],steps:[
    step("짐 싣기","짐만 두 배로 늘려 봐요","빈 화차는 10톤이에요. 짐을 10톤에서 20톤으로 늘리면 평지에서 이겨 낼 힘도 두 배가 될까요?",
      S=>slide(S,"cargo","짐의 질량",0,30,5," t"),
      S=>"화차까지 "+(10+S.cargo)+"톤이라 <b>"+N(drag(10+S.cargo))+"</b>이 필요해요. 빈 화차도 147 N이 들어요.",
      "노란 부분은 짐의 양을 나타내요. 화살표는 일정한 속도로 당기는 힘이에요.",
      S=>({B:[...lineUp(),...wagon(S.cargo+10,-80,"a")],W:[arrow([[0,0,54],[drag(S.cargo+10)/3,0,54]])]}),
      S=>[["총질량",S.cargo+10+" t"],["구름 저항",N(drag(S.cargo+10)),1]]),
    step("나눠 싣기","20톤을 몇 번에 옮길까요?","빈 화차 한 대로 같은 길을 가요. 두 번 나눠 가면 한 번에 필요한 힘은 작아져요. 가는 길에 한 일도 줄까요?",
      S=>pickN("운반 횟수","trips",[1,2],S.trips,"번"),
      S=>"한 번에 "+N(drag(total(S)/S.trips))+"으로 1 km씩 당겨요. 합치면 <b>"+num(drag(total(S)))+" kJ</b>이에요.",
      "힘에 거리를 곱하면 한 일이 돼요. 돌아오는 길은 빼도 두 번 가면 빈 화차를 한 번 더 끌어요.",
      S=>({B:[...lineUp(),...seq(S.trips,i=>wagon(total(S)/S.trips,(i*2+1-S.trips)*104,"trip"+i)).flat()],
        L:[under({id:"runs",x:-240,y:-48,w:480,d:96,z:0},"한 번 갈 때마다 화차 한 대씩")]}),
      S=>[["한 번에 싣는 짐",20/S.trips+" t"],["한 일",num(drag(total(S)))+" kJ",1]])
  ]});

  const widths=[1067,1435,1676], mm=i=>widths[i]+" mm", gap=i=>widths[i]/10;
  const widthPick=S=>choose(S,"size","궤간",widths.map((_,i)=>mm(i)));
  const gaugeView=(i,j=i,x=-90)=>({
    B:[...ties(),...pair(gap(i)),...axle(gap(j),x)],
    W:[arrow([[118,-gap(i)/2,40],[118,gap(i)/2,40]],"sun")],
    V:[[-200,-125,150],[200,125,0]]
  });
  const routes=["일본 재래선 예","한국 고속선","인도 광궤선"];
  const gauge=lesson("gauge","선로의 폭","바퀴 한 쌍이 지나갈 두 줄의 간격을 맞춰요.","궤간 협궤 광궤 표준궤 환승 가변 궤간",
    {size:1,next:0,phase:0,route:0},[
    step("재는 곳","두 줄 사이 어디를 잴까요?","사다리 양쪽 기둥 사이에 자를 대듯 레일 두 줄의 안쪽 면 사이를 재요. 이 거리를 <b>궤간</b>이라고 해요. 노란 화살표의 양 끝을 보세요.",
      null,null,"레일 머리는 모서리가 둥글어서 꼭대기에서 조금 내려온 정해진 높이에서 재요.",
      ()=>gaugeView(1),()=>[["재는 곳","안쪽과 안쪽",1]]),
    step("표준 찾기","1 m 43 cm 5 mm를 찾아요","여러 나라에서 공통으로 쓰는 <b>표준궤</b>는 1435 mm예요. 1 m는 1000 mm, 1 cm는 10 mm예요.",
      widthPick,S=>mm(S.size)+"는 "+(S.size===1?"표준궤와 딱 맞아요.":"표준보다 "+Math.abs(widths[S.size]-1435)+" mm "+(S.size?"넓어요.":"좁아요.")),
      "표준궤라는 이름은 비교할 기준을 뜻해요. 한 나라 안에서도 여러 궤간을 쓸 수 있어요.",
      S=>gaugeView(S.size,S.size,-145),S=>[["선택한 폭",mm(S.size),1]]),
    step("폭 비교","기준보다 좁을까요, 넓을까요?","표준보다 좁으면 <b>협궤</b>, 넓으면 <b>광궤</b>예요. 뒤쪽 표준궤와 앞쪽 선로의 레일 간격을 견줘 보세요.",
      widthPick,S=>["협궤예요. 두 레일이 더 가까워요.","둘 다 표준궤예요.","광궤예요. 레일 사이가 더 벌어져요."][S.size],
      "협궤와 광궤는 각각 여러 폭을 묶어 부르는 이름이에요.",
      S=>({B:[1,S.size].flatMap((v,i)=>pair(gap(v),0,320,0,"set"+i,i?"acc":"steel").map(b=>({...b,y:b.y+(i?118:-118)})))}),
      S=>[["뒤",mm(1)],["앞",mm(S.size),1]]),
    step("갈아타기","다음 선로로 이어질까요?","표준궤 열차가 경계역에 왔어요. 바퀴 간격이 고정돼 있을 때 다음 구간의 폭을 골라 보세요.",
      S=>choose(S,"next","다음 구간",widths.map((_,i)=>mm(i))),
      S=>S.next===1?"폭이 같아 바퀴가 그대로 이어져요.":"레일 끝이 어긋나요. 이 역에서 다음 폭에 맞는 열차로 갈아타요.",
      "화물은 다른 열차로 옮겨 싣거나 바퀴가 달린 받침인 대차를 통째로 바꾸기도 해요.",
      S=>({B:[...ties(),...pair(gap(1),-101,198),...pair(gap(S.next),101,198,12,"dest",S.next===1?"acc":"bad"),...axle(gap(1),S.next===1?80:-90)]}),
      S=>[["출발",mm(1)],["도착",mm(S.next),1]]),
    step("폭 바꾸기","바퀴를 옆으로 옮겨요","<b>가변 궤간 장치</b>는 차체를 따로 받친 뒤 바퀴의 잠금을 풀어요. 안내 레일을 따라 바퀴가 옆으로 움직여요.",
      S=>choose(S,"phase","통과 순서",["잠금 풀기","벌리기","다시 잠그기"]),
      S=>["좁은 쪽 간격에서 시작해요.","양쪽 바퀴가 각각 184 mm씩 밖으로 움직여요.","표준궤 간격에서 잠금이 걸렸는지 확인해요."][S.phase],
      "이 장치를 쓰려면 열차에도 바퀴가 축을 따라 움직이고 다시 고정되는 구조가 필요해요.",
      S=>({B:[...pair(gap(+!!S.phase)),...axle(gap(+!!S.phase),0,40),...[-1,1].map((v,i)=>bar("lock"+i,0,v*(gap(+!!S.phase)/2-15),66,26,10,32,S.phase===2?"green":"sun"))]}),
      S=>[["바퀴에 맞는 폭",mm(+!!S.phase),1],["잠금",S.phase===2?"고정":"풀림"]]),
    step("안정과 속도","발을 벌리면 왜 든든할까요?","키가 같은 두 차가 옆에서 같은 힘을 받아요. 바퀴가 넓게 벌어질수록 차가 기울 때 무게가 차를 바로 세우는 효과가 커져요.",
      widthPick,S=>"가운데에서 한쪽 레일까지 거리는 약 "+num(widths[S.size]/2)+" mm예요. 폭만으로 최고 속도를 정할 수는 없어요.",
      "빨리 달리려면 굽은 길의 모양과 선로의 고른 정도, 차체가 흔들리는 정도도 함께 살펴요.",
      S=>({B:[...ties(),...pair(gap(S.size)),...axle(gap(S.size),0),bar("body",0,0,124,116,216,80,"acc")],W:[arrow([[0,-165,180],[0,-40,180]],"sun")]}),
      S=>[["받치는 폭",mm(S.size),1]]),
    step("노선 짝짓기","노선에 맞는 폭을 찾아요","일본의 많은 재래선은 1067 mm, 한국 고속선은 1435 mm, 인도 광궤선은 1676 mm예요. 노선과 선로를 짝지어 보세요.",
      S=>choose(S,"route","노선",routes)+widthPick(S),
      S=>S.route===S.size?"맞아요! 바퀴 아래에 두 레일이 나란히 놓여요.":(S.route>S.size?"더 넓은":"더 좁은")+" 선로를 골라 보세요.",
      "일본에서도 신칸센은 표준궤를 써요. 나라 이름보다 실제로 달릴 노선을 확인해야 해요.",
      S=>gaugeView(S.size,S.route,0),S=>[["선로",mm(S.size)],["짝",S.route===S.size?"맞아요":"다시 골라요",1]])
  ],"노란 화살표는 궤간이에요. 바퀴 모양은 단순하게 그렸어요.");
  const layers=["자갈","침목","레일"];
  function bed(n=3,spread=0,slab=false,pad=false){
    const B=[bar("soil",0,0,0,420,274,16,"card")];
    if(n>0) B.push(slab?bar("slab",0,0,16,400,256,40,"steel"):{...part("rail1Bed","rocks",0,0),z:16});
    if(n>1) B.push(...ties(226,56+spread,slab?"navy":"card").map(b=>({...b,d:slab?194:b.d,y:slab?-97:b.y})));
    if(pad) for(let i=-3;i<=3;i++) for(const j of [-1,1]) B.push(bar("pad"+i+"/"+j,i*56,j*79,68,28,36,8,"teal"));
    if(n>2) B.push(...pair(144,0,400,68+2*spread+(pad?8:0)));
    return B;
  }
  const areas=[.1,.5,2], faces=["레일 밑","침목 밑","자갈 밑"];
  const trackbed=lesson("trackbed","선로 깔기","바퀴가 누르는 힘을 땅까지 따라가요.","도상 자갈 침목 하중 배수 콘크리트 용접 패드",
    {apart:1,layer:1,slab:0,drain:0,joint:0,built:0,msg:"",pad:0},[
    step("세 겹","레일 아래에 무엇이 있나요?","책을 받치는 책꽂이처럼 가로로 놓인 <b>침목</b>이 레일 두 줄을 붙들어요. 그 아래에는 각진 자갈을 깔아 침목이 밀리지 않게 해요.",
      S=>choose(S,"apart","단면",["쌓기","떼어 보기"]),
      S=>S.apart?"위에서부터 레일, 침목, 자갈 순서예요.":"침목을 따라 두 레일의 힘이 아래로 전해져요.",
      "침목은 나무로도 만들고 콘크리트로도 만들어요. 자갈처럼 침목을 받치는 층을 도상이라고 해요.",
      S=>({B:bed(3,S.apart*66)}),S=>[["단면",S.apart?"분리":"조립",1]]),
    step("힘 퍼지기","좁은 곳일수록 세게 눌려요","눈 위에서 넓은 판을 신으면 덜 빠져요. 선로도 아래로 갈수록 힘을 넓게 나눠 받아요. 같은 50 kN을 받는 면을 골라 보세요.",
      S=>choose(S,"layer","힘이 퍼진 자리",faces),
      S=>"평균 압력은 50 kN ÷ "+areas[S.layer]+" m² = <b>"+50/areas[S.layer]+" kPa</b>예요.",
      "노란 면은 힘을 받는 넓이의 예예요. 실제로는 침목 여러 개에 힘이 고르지 않게 나뉘어요.",
      S=>{const a=Math.sqrt(areas[S.layer]),z=[68,56,16][S.layer];return {B:[...bed(2-S.layer),bar("area",0,0,z,240*a,150*a,4,"sun")],
        W:[-1,1].map(v=>arrow([[0,0,170],[v*96*a,0,z+5]]))};},
      S=>[["넓이",areas[S.layer]+" m²"],["평균 압력",50/areas[S.layer]+" kPa",1]]),
    step("받침 비교","자갈 없이도 깔 수 있어요","자갈을 다지는 대신 단단한 콘크리트판에 레일 받침을 고정하는 방식도 있어요. 바닥을 바꿔 보세요.",
      S=>choose(S,"slab","받침",["자갈","콘크리트판"]),
      S=>S.slab?"판이 자리를 잘 지켜요. 대신 땅이 내려앉으면 높이를 다시 맞추기 어려워요.":"자갈을 침목 아래로 밀어 넣어 높이를 맞출 수 있어요.",
      "터널에는 자갈을 다시 다질 일이 적은 콘크리트 선로를 쓰기도 해요.",
      S=>({B:bed(3,0,!!S.slab)}),S=>[["바닥",S.slab?"콘크리트":"자갈",1]]),
    step("물 빠짐","비가 온 뒤 물은 어디로 갈까요?","체에 담은 돌처럼 자갈 사이로 물이 빠져요. 밑으로 내려온 물이 옆 도랑까지 갈 길도 있어야 해요.",
      S=>choose(S,"drain","물길",["막힘","열림"]),
      S=>S.drain?"물이 옆으로 빠져나가요.":"물이 고여 아래 흙이 물러지면 침목이 가라앉을 수 있어요.",
      "자갈 틈이 고운 흙으로 차면 물이 잘 빠지지 않아요. 도랑과 자갈층을 함께 살펴요.",
      S=>({B:[...bed(),bar("water",0,150,0,390,32,S.drain?5:42,"teal")],
        W:[-112,0,112].map(x=>arrow([[x+24,96,142],[x+24,96,46],[x+24,S.drain?191:142,S.drain?2:44]]))}),
      S=>[["배수",S.drain?"흘러가요":"고여요",1]]),
    step("이음매","덜컹 소리를 줄여요","보도블록 틈을 지나는 작은 바퀴처럼 열차 바퀴도 레일 끝에서 충격을 받아요. 레일 끝을 녹여 붙이는 <b>용접</b>을 해 볼까요?",
      S=>choose(S,"joint","레일 끝",["틈 남기기","용접하기"]),
      S=>S.joint?"붙인 자리를 매끈하게 갈아 바퀴가 부드럽게 지나가요.":"틈을 지날 때 레일 끝이 반복해서 충격을 받아요.",
      "길게 이은 레일은 온도가 바뀌면 안에서 큰 힘을 받아요. 다음 레슨에서 그 힘을 살펴봐요.",
      S=>({B:[...bed(2),...pair(144,-104,192,68),...pair(144,104,192,68,"right"),...(S.joint?pair(144,0,16,68,"join","acc"):[]),...wheel("drive",-54,79,96,50)]}),
      S=>[["이음매",S.joint?"용접":"틈",1]]),
    step("직접 조립","땅 위에 차례로 놓아 봐요","흙 바닥은 이미 고르게 다졌어요. 아래부터 한 층씩 골라 자갈 선로를 완성하세요.",
      S=>layers.map((v,i)=>act("put"+i,v,i<S.built)).join("")+act("clearBed","처음부터",1),
      S=>S.built===3?"완성했어요! 이제 두 레일 사이의 폭과 높이를 확인해요.":S.msg||"맨 아래에서 물이 빠지게 하는 층을 찾아보세요.",
      "현장에서는 침목과 레일을 미리 조립해 함께 놓기도 해요. 여기서는 받치는 순서대로 쌓아요.",
      S=>({B:bed(S.built),V:[[0,0,140]]}),S=>[["쌓은 층",S.built+" / 3",1]]),
    step("충격 줄이기","레일 밑에 얇은 쿠션을 대요","운동화 밑창처럼 살짝 눌리는 <b>레일 패드</b>를 침목과 레일 사이에 끼워 보세요.",
      S=>choose(S,"pad","레일 아래",["직접 닿기","패드 넣기"]),
      S=>S.pad?"청록색 패드가 눌리며 침목에 전해지는 순간 충격을 줄여요.":"단단한 두 면이 맞닿아 충격이 곧바로 전해져요.",
      "패드가 너무 무르면 레일이 크게 움직여요. 열차 무게와 선로에 맞는 단단함을 골라요.",
      S=>({B:[...bed(3,0,false,S.pad),...wheel("drive",0,79,96+8*S.pad,50)]}),
      S=>[["패드",S.pad?"있음":"없음",1]])
  ],EX+" 압력은 예시 면적으로 계산했어요.",{
    ...Object.fromEntries(layers.map((v,i)=>["put"+i,S=>{
      if(i===S.built){S.built++;S.msg=S.built===1?"자갈 위에 두 레일을 붙들 가로 받침을 놓아요.":"이제 바퀴가 구를 길을 놓아요.";}
      else S.msg=i<S.built?"이미 놓은 층이에요.":"아래에서 받쳐 줄 "+layers[S.built]+"부터 놓아요.";
    }])),clearBed:S=>{S.built=0;S.msg="";}
  });

  // 길이는 m, 자유롭게 늘어나는 양은 mm
  const delta=(len,temp)=>len*temp*1.2e-5*1000;
  const fmt=v=>Number(v.toFixed(2))+" mm";
  const free=(len,temp)=>{
    const base=len*3.6, ext=delta(len,temp)*1.6;
    return {B:[rail("ref",-200+base/2,-64,0,base),rail("hot",-200+(base+ext)/2,64,0,base+ext,temp<0?"teal":"sun")],
      W:[{p:[[-200+base,-90,30],[-200+base,100,30]],tone:"mute",over:1}],V:[[-205,90,0],[260,-90,36]]};
  };
  const temps=[12,30,50,25], times=["아침","오전","한낮","저녁"];
  const thermal=lesson("thermal","여름에 늘어나는 레일","레일 길이와 온도 차로 끝이 움직일 거리를 구해요.","열팽창 장대 레일 용접 압축 좌굴 인장 온도",
    {diff:30,len:50,space:8,fix:1,weak:0,time:2,winter:0},[
    step("온도 차","따뜻해지면 얼마나 늘까요?","자로 잰 눈금 사이가 조금씩 벌어지듯 강철도 더워지면 길어져요. 이 <b>열팽창</b>의 크기는 길이 × 온도 차 × 계수로 어림해요.",
      S=>slide(S,"diff","레일 온도 변화",-20,50,5,"°C"),
      S=>"25 m × ("+S.diff+") × 0.000012를 mm로 바꾸면 <b>"+fmt(delta(25,S.diff))+"</b>예요. 음수면 줄어든 거예요.",
      "강철의 계수는 약 1.2 × 10⁻⁵/°C로 잡아요. 한쪽 끝은 고정하고 다른 끝은 자유롭게 뒀어요.",
      S=>free(25,S.diff),S=>[["처음 길이","25 m"],["길이 변화",fmt(delta(25,S.diff)),1]]),
    step("길이 바꾸기","긴 레일 끝이 더 멀리 가요","온도가 똑같이 30°C 올랐어요. 길이 1 m마다 약 0.36 mm씩 늘어나요. 레일 길이를 두 배로 바꿔 보세요.",
      S=>slide(S,"len","처음 길이",10,100,5," m"),
      S=>S.len+" × 0.36 mm = <b>"+fmt(delta(S.len,30))+"</b>예요. 길이가 두 배면 늘어나는 양도 두 배예요.",
      "뒤쪽은 처음 길이예요. 앞쪽 레일의 끝이 기준선을 얼마나 지나가는지 보세요.",
      S=>free(S.len,30),S=>[["온도 차","+30°C"],["늘어남",fmt(delta(S.len,30)),1]]),
    step("틈 계산","틈이 다 닫히면 어떻게 될까요?","25 m 레일이 30°C 더워져 오른쪽으로 9 mm 늘어나려 해요. 뒤는 처음, 앞은 더워진 뒤예요. 맞은편 끝은 고정했어요.",
      S=>slide(S,"space","처음 틈",2,18,1," mm"),
      S=>S.space<9?"틈이 다 닫혀 나머지 "+(9-S.space)+" mm만큼은 늘어날 수 없어요.":S.space===9?"양 끝이 딱 맞닿아요.":"틈이 "+(S.space-9)+" mm 남아요.",
      "틈이 너무 크면 바퀴가 지날 때 충격이 커져요. 실제 이음매에서는 양쪽 레일 끝이 함께 움직일 수 있어요.",
      S=>{const g=Math.max(0,S.space-9)*7;return {B:[rail("hot",-110-g/2,0,0,220-g,S.space<9?"bad":"sun"),rail("end",110,0,0,220),rail("before",-110-S.space*3.5,-90,0,220-S.space*7),rail("fixed",110,-90,0,220)]};},
      S=>[["남은 틈",fmt(Math.max(0,S.space-9)),1]]),
    step("붙든 레일","용접한 레일은 어떻게 버틸까요?","긴 레일의 가운데는 침목과 고정 장치가 붙들어요. 온도가 올라도 길이가 거의 그대로면 레일 안에 누르는 힘인 <b>압축력</b>이 생겨요.",
      S=>choose(S,"fix","더워진 레일",["끝을 자유롭게","단단히 고정"]),
      S=>S.fix?"양쪽에서 밀어 길이 변화를 막아요. 안에서 받는 힘은 커져요.":"끝이 움직여 길이가 늘어요. 막는 힘은 없어요.",
      "용접은 레일을 길게 잇는 일이에요. 레일이 움직이지 않게 하려면 고정 장치와 튼튼한 바닥도 필요해요.",
      S=>({B:[...ties(100),rail("hot",0,0,12,S.fix?380:440,"sun"),...(S.fix?seq(7,i=>bar("clip"+i,(i-3)*56,16,12,18,16,12,"navy")):[])],
        W:S.fix?[-1,1].map(v=>arrow([[v*245,0,44],[v*130,0,44]],"bad")):[]}),
      S=>[["압축력",S.fix?"커져요":"없어요",1]]),
    step("옆으로 휨","옆에서 받치는 힘도 필요해요","양 끝을 누른 긴 자처럼 레일도 옆으로 휠 수 있어요. 더운 날 압축력이 큰 상태에서 침목을 잡는 자갈이 헐거워지면 어떨까요?",
      S=>choose(S,"weak","옆 받침",["튼튼함","약해짐"]),
      S=>S.weak?"작은 어긋남이 커져 선로가 옆으로 휘는 <b>좌굴</b>이 생길 수 있어요.":"자갈이 침목의 옆 움직임을 막아 선로 모양을 지켜요.",
      "온도만으로 휘는 시점을 알 수 없어요. 처음부터 얼마나 곧았는지와 자갈 상태도 중요해요.",
      S=>{const off=x=>S.weak*64*Math.cos(x*Math.PI/400)**2;
        return {B:[...ties(176).map(b=>({...b,y:b.y+off(b.x+13)})),...[-50,50].map((y,i)=>prism("bend"+i,
          [...seq(41,j=>[j*10-200,y+off(j*10-200)-6]),...seq(41,j=>[200-j*10,y+off(200-j*10)+6])],{axis:"z",z:12,t:16,tone:S.weak?"bad":"dark"}))]};},
      S=>[["옆 받침",S.weak?"약함":"튼튼함",1]]),
    step("온도 기록","기온 대신 레일 온도를 읽어요","햇빛을 받는 레일은 공기보다 뜨거울 수 있어요. 아침부터 저녁까지 레일에서 직접 잰 예시 기록을 읽어 보세요.",
      S=>choose(S,"time","기록 시각",times),
      S=>"아침과 온도 차는 "+(temps[S.time]-temps[0])+"°C예요. 자유로운 25 m 레일이라면 길이 차가 "+fmt(delta(25,temps[S.time]-temps[0]))+"예요.",
      "기록에는 잰 시각과 위치도 남겨요. 그늘진 구간과 햇볕이 드는 구간은 같은 시각에도 온도가 다를 수 있어요.",
      S=>{
        const B=chart(temps,{sp:108,w:72,unit:4,tone:i=>i===S.time?"sun":"steel"});
        return {B,L:B.map((b,i)=>(i%2?under:above)(b,times[i]+" "+temps[i]+"°C",{id:"temp"+i,dy:i%2?60:-42}))};
      },
      S=>[["레일 온도",temps[S.time]+"°C",1]]),
    step("계절 점검","겨울엔 힘의 방향이 바뀌어요","길이를 붙든 레일이 기준 온도보다 차가워지면 줄어들려 해요. 이때 양쪽에서 잡아당기는 힘인 <b>인장력</b>이 생겨요.",
      S=>choose(S,"winter","계절",["더운 여름","추운 겨울"]),
      S=>S.winter?"잡아당기는 힘이 커져요. 금이 간 곳이나 용접부가 벌어지지 않았는지 살펴요.":"누르는 힘이 커져요. 선로가 옆으로 밀리거나 자갈이 부족한 곳을 살펴요.",
      "기준은 레일 안에 온도 때문에 생긴 힘이 없는 때의 레일 온도예요.",
      S=>({B:[...ties(100),rail("hot",0,0,12,400,S.winter?"teal":"sun")],
        W:[-1,1].map(v=>arrow([[v*(S.winter?50:184),0,55],[v*(S.winter?184:50),0,55]],"bad"))}),
      S=>[["레일 안의 힘",S.winter?"인장력":"압축력",1]])
  ],SIM+" 온도 기록은 예시이고 길이 변화와 휨은 키워 그렸어요.");
  const weather=["마름","비","젖은 낙엽","서리"], mu=[.20,.08,.04,.06];
  const limit=c=>Math.round(49000*c);
  const surface=S=>choose(S,"weather","레일 표면",weather);
  function drive(c,request=0,kind=0,sand=false,spin=0){
    const bad=request>limit(c),x=-92+spin*3;
    const B=[rail("running",0,0,0,440),...wheel("drive",x,0,28,76,spin*.25),
      bar("grip", -190+limit(c)/55,116,0,2*limit(c)/55,24,18,"sun")];
    if(request) B.push(bar("ask",-190+request/55,162,0,2*request/55,24,18,bad?"bad":"acc"));
    if(kind) for(let i=0;i<16;i++) B.push(bar("film"+i,6+i*13,0,28,10,12,3,["steel","teal","green","white"][kind]));
    if(sand) for(let i=0;i<12;i++) B.push(bar("grain"+i,x+7+i*5,i%3*4-4,31,4,4,4,"sun"));
    return {B,V:[[230,162,0],[-190,0,205]]};
  }
  const need=S=>Math.round(294+196000*S.grade/100);
  const adhesion=lesson("adhesion","미끄러운 날","레일을 밀어도 열차가 나아가지 못하는 까닭을 찾아요.","점착 마찰 계수 헛돌기 모래 구동축",
    {zoom:0,load:5,weather:1,sand:0,rim:25,ask:5600,grade:2},[
    step("닿는 자리","커다란 바퀴가 한 점에 서요?","도장을 누르면 자국이 남듯 바퀴와 레일도 살짝 눌려 작은 타원 모양으로 닿아요. 이 작은 면을 통해 열차를 끄는 힘이 전해져요.",
      S=>choose(S,"zoom","시점",["옆에서","닿은 자리 확대"]),
      S=>S.zoom?"위에서 본 노란 타원이 닿은 자리예요. 레일 윗면 전체보다 훨씬 작아요.":"바퀴가 구르면 닿는 자리도 레일을 따라 옮겨 가요.",
      "닿는 면의 넓이는 바퀴가 누르는 힘과 두 표면의 굽은 모양에 따라 달라져요.",
      S=>S.zoom?{B:[part("rail1Rail","close",0,0,{w:348,d:200,h:68}),{...CYL,id:"patch",x:-48,y:-29,z:68,w:96,d:58,h:3,tone:"sun"}]}:
        {B:[rail("running",0,0,0,400),...wheel("drive",0,0,28,104),bar("spot",0,13,28,24,6,4,"sun")]},
      S=>[["보기",S.zoom?"접촉면":"바퀴",1]]),
    step("버티는 힘","어느 바퀴에 무게가 실릴까요?","바퀴가 헛돌지 않고 힘을 전하는 성질을 <b>점착</b>이라고 해요. 끄는 힘의 한계는 마찰 계수 × 구동 바퀴가 누르는 힘으로 어림해요.",
      S=>slide(S,"load","구동축에 실린 질량",2,6,1," t"),
      S=>"마른 레일에서 0.20 × "+N(9800*S.load)+" = <b>"+N(1960*S.load)+"</b>이에요.",
      "모터가 돌리지 않는 바퀴에 실린 무게는 이 계산에서 빼요. 구름 저항을 구할 때는 열차 전체 무게를 썼어요.",
      S=>({B:[rail("running",0,0,0,420),...wheel("drive",-70,0,28,64),bar("load",-70,0,156,122,72,14*S.load,"card")],
        W:[arrow([[-70,38,92],[-70+46*S.load,38,92]],"sun")]}),
      S=>[["마찰 계수","0.20"],["한계",N(1960*S.load),1]]),
    step("날씨 실험","같은 힘으로 출발해 봐요","구동축에 5톤이 실려 있어요. 모터에 6000 N을 내도록 시켜요. 노란 한계 막대보다 앞쪽 요청 막대가 길어지는 경우를 찾아보세요.",
      surface,S=>"계수 "+mu[S.weather].toFixed(2)+" × 49,000 N = "+N(limit(mu[S.weather]))+"이라 "+(S.weather?"헛돌 수 있어요.":"여유가 있어요."),
      "바퀴에 눌려 얇은 막이 된 낙엽도 미끄러워요. 비와 서리의 영향은 표면 상태에 따라 달라져요.",
      S=>drive(mu[S.weather],6000,S.weather),S=>[["한계",N(limit(mu[S.weather])),1],["요청","6,000 N"]]),
    step("모래 뿌리기","젖은 레일 위에 모래를 놓아요","빙판에 모래를 뿌리듯 구동 바퀴 바로 앞에 마른 모래를 조금 뿌려요. 알갱이가 두 표면 사이에서 힘을 전하는 데 도움을 줘요.",
      S=>choose(S,"sand","비 오는 날",["모래 없이","모래 뿌리기"]),
      S=>S.sand?"계수가 0.14까지 회복됐다면 한계는 6860 N이에요. 6000 N을 전할 수 있어요.":"계수 0.08이면 한계가 3920 N이라 6000 N을 다 전하기 어려워요.",
      "모래의 효과는 레일 상태와 뿌리는 양에 따라 달라요. 여기서는 효과가 난 한 가지 예를 봐요.",
      S=>drive(S.sand?.14:.08,6000,1,S.sand),S=>[["한계",N(limit(S.sand?.14:.08)),1],["요청","6,000 N"]]),
    step("헛돌기 찾기","바퀴와 차체의 속도를 견줘요","자전거 속도계처럼 바퀴가 도는 수에 둘레를 곱하면 바퀴 가장자리의 속력을 구할 수 있어요. 차체는 시속 20 km로 가요.",
      S=>slide(S,"rim","바퀴 둘레 속력",20,40,5," km/h"),
      S=>S.rim===20?"두 값이 같아요. 구른 만큼 나아가요.":"바퀴 쪽이 시속 "+(S.rim-20)+" km 빨라요. 헛돌면 모터 힘을 줄여요.",
      "센서로 여러 축의 회전 속도와 속도가 갑자기 변하는지도 살펴요. 그림은 같은 시간 뒤의 바퀴 표시예요.",
      S=>({B:[rail("running",0,0,0,420),...wheel("drive",0,0,28,80,S.rim*.11)],
        W:[arrow([[-140,80,55],[-140+S.rim*7,80,55]],"sun"),arrow([[-140,130,55],[0,130,55]])]}),
      S=>[["노랑 · 바퀴",S.rim+" km/h",1],["차체","20 km/h"]]),
    step("출발 조절","처음부터 세게 밀어도 될까요?","젖은 레일에서 20톤 열차를 출발시켜요. 구동축은 5톤이에요. 한계를 넘지 않으면서 평지 구름 저항 294 N을 이겨 보세요.",
      S=>slide(S,"ask","요청한 힘",0,7000,140," N"),
      S=>S.ask>3920?"한계를 넘었어요. 힘을 낮춰 보세요.":S.ask<=294?"구름 저항도 이기기 어려워요.":"저항을 빼면 앞으로 가속할 힘이 "+N(S.ask-294)+" 남아요.",
      "움직이기 시작할 때 따로 드는 힘은 빼고 계산했어요. 한계에 딱 맞추면 레일 상태가 달라질 때 여유가 없어요.",
      S=>drive(.08,S.ask,1),S=>[["한계","3,920 N"],["요청",N(S.ask),1]]),
    step("오르막 한계","비 오는 언덕을 오를 수 있나요?","같은 20톤 열차가 천천히 올라가요. 구름 저항에 중력이 뒤로 당기는 힘을 더해 노란 한계 막대와 비교하세요.",
      S=>slide(S,"grade","오르막",0,4,.25,"%"),
      S=>"294 + "+num(need(S)-294)+" = "+N(need(S))+". "+(need(S)>3920?"끌 수 있는 힘이 "+N(need(S)-3920)+" 모자라요.":"한계까지 "+N(3920-need(S))+" 남아요."),
      "구동축에 실린 무게가 그대로라고 봤어요. 같은 언덕에서도 레일이 마르면 전할 수 있는 힘이 커져요.",
      S=>drive(.08,need(S),1),S=>[["젖은 레일","3,920 N"],["필요한 힘",N(need(S)),1]])
  ],EX+" 두 막대 중 노란색은 힘의 한계예요.");
  return [gauge,trackbed,thermal,adhesion];
})();
