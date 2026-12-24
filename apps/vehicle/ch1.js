"use strict";
SIZE.vehicle1Truck=[84,40,46];
ART.vehicle1Truck=(w,d,h,o)=>cube(0,2,9,84,36,8,MAT.navy)+cube(1,1,17,51,38,29,mat(o,"acc"))+
 cube(54,2,17,29,36,24,MAT.sun)+onF(62,28,19,10,38,MAT.navy[1])+onR(5,28,30,10,83,MAT.navy[0])+
 [15,67].map(x=>'<g transform="translate('+P(x,40,9).join(" ")+') skewY(30)"><circle r="9" fill="#24304a"/><circle r="4" fill="#dfe6ee"/></g>').join("");
SIZE.vehicle1Boat=[44,94,106];
ART.vehicle1Boat=(w,d,h)=>pg([[0,0,17],[w,0,17],[w,63,17],[22,d,17],[0,63,17]],MAT.white[0])+
 pg([[w,0,17],[w,63,17],[22,d,17],[22,85,0],[w,60,0],[w,0,0]],MAT.acc[2])+
 pg([[0,63,17],[22,d,17],[22,85,0],[0,60,0]],MAT.acc[1])+cube(9,8,17,26,25,15,MAT.navy)+
 line([[22,45,17],[22,45,h]],MAT.navy[2],3)+pg([[22,45,h],[22,45,h-13],[22,20,h-5]],MAT.sun[1]);

const [BRIDGEX,MOVEBR,CRANE,TOWER]=(()=>{
 const rad=a=>a*Math.PI/180, sin=a=>Math.sin(rad(a)), cos=a=>Math.cos(rad(a));
 const box=(id,x,z,w,h,tone="",d=60,y=0)=>({id,x:x-w/2,y:y-d/2,z,w,h,d,tone}),
 beam=(id,a,b,width=12,tone="acc",t=14,y=0)=>rod(id,a,b,{width,tone,t,y:y-t/2}),
 wire=(a,b,tone="acc",arrow=0)=>({p:[a,b],tone,over:1,arrow}),
 label=(id,x,z,text,y=0,dy=-25)=>({id,x,y,z,text,dy}),
 scene=(B,L=[],W=[],V=[])=>({B,L,W,V}),
 hud=(a,b,c,d)=>[[a,b,1],...(c?[[c,d,0]]:[])],
 slide=(S,key,title,min,max,unit,step=1)=>range(title,key,S[key],min,max,step,S[key]+unit,min+unit,max+unit),
 choose=(S,key,title,...opts)=>picks(title,key,opts,S[key]),
 play=()=>playBtn("wave","흔들림 보기",16,true),
 step=(n,h,b,control,answer,r,read,draw,legend=SIM)=>({n,h,k:"직접 해보기",b:"<p>"+b+"</p>",c:S=>ctl(control(S))+"<p>"+answer(S)+"</p>",r,hud:read,scene:draw,legend}),
 lesson=(id,title,sub,key,defaults,steps)=>({id,title,sub,key,legend:SIM,real:"실제로는",steps,
 init:()=>({step:0,time:0,...defaults}),enter:S=>{S.time=0},acts:{wave:(S,dt)=>{S.time+=dt}},
 goals:steps.map(({n},i)=>[n,i]).filter((_,i)=>i%2===0),hud:S=>steps[S.step].hud(S)});
 const piers=(x=200,z=80)=>[-1,1].map(i=>box("pier"+i,i*x,0,32,z,"dark",86)),
 road=(w=440,z=80)=>box("deck",0,z,w,16,"acc",80),
 water=()=>box("sea",0,-8,490,8,"",225);
 const names=["이순신대교","아카시 해협대교","차나칼레 1915 대교"], span=S=>[1545,1991,2023][S.site];
 more(KEEP["bridge"],{init:{site:0,density:10,angle:45},goals:[["다리 자체 무게와 줄의 당김",0]],steps:[
 step("긴 다리 견주기","빈 다리도 무거워요","빈 가방에도 무게가 있죠. 두 탑 사이 판의 <b>자기 무게</b>를 어림해 봐요. 한국, 일본, 튀르키예의 현수교를 골라 보세요.",
 S=>choose(S,"site","두 탑 사이 거리",...names)+pickN("판 1m의 무게","density",[5,10,15],S.density,"톤"),
 S=>num(span(S))+"m × "+S.density+"톤/m = "+num(span(S)*S.density)+"톤이에요. 같은 판이라면 길수록 무거워요.",
 "탑 사이 거리는 실제 값이고 판은 두께가 고른 모형이에요. 줄과 탑의 무게는 뺐어요.",
 S=>hud("판 무게",num(span(S)*S.density)+"톤","탑 사이",num(span(S))+"m"),
 S=>{const x=span(S)/10,B=[...piers(x,210),road(2*x+60)],W=[];
 B[2].h=S.density+6;
 for(const y of [-34,34]){
 const curve=seq(17,i=>[(i-8)*x/8,y,125+85*((i-8)/8)**2]);
 W.push({p:curve,tone:"solid",over:1},...curve.slice(1,-1).map(a=>wire(a,[a[0],y,86+S.density])));
 }
 return scene(B,[label("name",0,215,names[S.site])],W,[[-230,0,225],[230,0,0]])}),
 step("사장교","줄을 세우면 당김이 줄어요","장바구니 손잡이를 양옆으로 벌리면 손이 더 힘들어요. <b>사장교</b>는 탑에서 판까지 곧은 줄을 뻗어요.",
 S=>slide(S,"angle","판과 줄 사이",20,65,"°",5),
 S=>"한 줄이 위로 10톤 무게를 받치려면 줄을 따라 "+num1(10/sin(S.angle))+"톤 무게만큼 당겨야 해요.",
 "비스듬한 줄은 판을 옆으로도 당겨요. 탑 양쪽에 줄을 걸면 서로 반대쪽으로 당겨 탑의 부담을 덜어요.",
 S=>hud("한 줄의 당김",num1(10/sin(S.angle))+"톤힘","위로","10톤힘"),
 S=>{const h=96+115*Math.tan(rad(S.angle));return scene([box("mast",0,0,24,h,"dark"),road(360)],
 [label("a",0,h,"사장교")],[-1,1].flatMap(i=>[.5,.75,1].map(f=>wire([115*i*f,30,96],[0,30,96+(h-96)*f],f===1?"bad":"acc",+(f===1)))),[[0,0,360]])})
 ]});
 const delta=S=>.012*S.length*S.heat, amplitude=S=>18/(1+((S.pace-120)/12)**2);
 const bridge=lesson("bridge-load","다리를 흔드는 것들","움직이는 차와 바람, 물살의 흔적을 찾아요.","받침 열팽창 공진 세굴 센서 타코마",
 {pos:8,length:100,heat:30,joint:0,twist:8,pace:100,flow:1,sample:0,judge:0},[
 step("움직이는 차","가까운 쪽이 더 많이 받아요","둘이 긴 벤치를 들고 있어요. 한쪽 끝에 사람이 앉으면 누가 더 힘들까요? 20m 다리에서 10톤 차만 따져 봐요.",
 S=>slide(S,"pos","왼쪽에서 잰 거리",0,20,"m"),
 S=>"오른쪽 몫은 10 × "+S.pos+" ÷ 20 = "+S.pos/2+"톤이에요. 나머지 "+(10-S.pos/2)+"톤은 왼쪽 몫이에요.",
 "왼쪽을 축으로 보면 차 무게에 거리를 곱한 값과 오른쪽 받침 힘에 다리 길이를 곱한 값이 같아요. 천천히 갈 때의 계산이에요.",
 S=>hud("왼쪽",10-S.pos/2+"톤힘","오른쪽",S.pos/2+"톤힘"),
 S=>scene([...piers(),road(),part("vehicle1Truck","truck",20*S.pos-200,0,{z:96})],
 [-1,1].map(i=>label("p"+i,i*200,0,i<0?"왼쪽":"오른쪽",44,32)),
 [20-S.pos,S.pos].flatMap((v,i)=>v?[wire([400*i-200,48,80-v*4],[400*i-200,48,80],"bad",1)]:[]))),
 step("늘고 줄기","강철도 더우면 길어져요","자를 햇볕에 두면 눈금 사이도 조금 벌어져요. 강철 1m는 1℃ 오르면 약 <b>0.012mm</b> 늘어요.",
 S=>slide(S,"length","강철 길이",50,200,"m",50)+slide(S,"heat","온도 변화",-30,40,"℃",5),
 S=>S.length+" × ("+S.heat+") × 0.012 = "+(+delta(S).toFixed(2))+"mm예요. 음수면 줄어들어요.",
 "판의 왼쪽을 고정했어요. 빨간 선은 처음 끝자리예요. 길이 변화는 크게 그렸어요.",
 S=>hud("길이 변화",+delta(S).toFixed(2)+"mm"),
 S=>{let w=200+S.length;return scene([box("deck",-200+w/2+delta(S)/4,60,w+delta(S)/2,24,"acc"),box("seat",w-200,0,110,60,"dark"),box("start",-200,0,35,60,"dark")],[],[wire([w-200,32,50],[w-200,32,125],"bad")])}),
 step("이음매","틈과 고무가 움직임을 받아요","책 두 권 사이에 틈이 있으면 한 권을 밀 수 있죠. <b>이음매</b>는 판 끝이 움직일 자리를 남겨요.",
 S=>slide(S,"joint","판이 밀려온 거리",0,30,"mm",5),S=>"40mm 틈이 "+(40-S.joint)+"mm 남아요. 고무 받침 윗면도 판을 따라 움직여요.",
 "고무 사이에 강판을 겹쳐 넣으면 무게를 받치면서 옆으로 조금씩 변형될 수 있어요.",
 S=>hud("남은 틈",40-S.joint+"mm"),
 S=>scene([box("pier",0,0,220,60,"dark",110),box("deck",-130+S.joint,96,220,24,"acc",96),box("next",130,96,220,24,"",96),
 ...seq(6,i=>box("rub"+i,-70+S.joint*i/5,60+6*i,68,6,i%2?"dark":"sun",80)),box("pad",70,60,68,36,"dark",80)],
 [label("gap",S.joint/2,125,"이음매"),label("rub",-70,0,"고무 받침",75,25)])),
 step("비틀림","바람과 판이 서로 영향을 줘요","수건을 비틀듯 다리 양쪽 가장자리가 반대로 오르내려요. 판이 기울면 바람이 판을 미는 방향도 바뀌어요.",
 S=>slide(S,"twist","비틀림 폭",0,18,"°",2)+play(),S=>S.twist?"노란 가장자리를 따라가 보세요. 가운데에서 비틀림 폭이 가장 커요.":"판이 수평이에요. 폭을 키우고 재생해 보세요.",
 "1940년 미국 타코마 내로스 다리는 바람이 비틀림을 키워 무너졌어요. 이후 다리 모형에 바람을 불어 안정성을 더 꼼꼼히 살폈어요.",
 S=>hud("최대 기울기",S.twist+"°"),
 S=>{const angle=i=>rad(S.twist)*Math.sin(i*Math.PI/20)*Math.cos(S.time*4);
 return scene([...piers(),...seq(21,i=>({...box("slice"+i,(i-10)*20,80,20,12,"acc",110),axis:"x",p:[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]],rot:angle(i)}))],[],
 [{p:seq(21,i=>[(i-10)*20,55*Math.cos(angle(i)),86+55*Math.sin(angle(i))]),tone:"sun",over:1}])},EX),
 step("발맞추기","박자가 맞으면 더 크게 흔들려요","그네를 알맞은 순간마다 밀듯, 발을 구르는 박자가 다리의 고유한 박자와 맞으면 흔들림이 커져요. <b>공진</b>이에요.",
 S=>slide(S,"pace","1분 동안 걸음 수",60,180,"걸음",5)+play(),S=>"초당 "+(S.pace/60).toFixed(2)+"걸음이에요. "+(S.pace===120?"다리의 초당 두 번과 딱 맞아요.":"초당 두 번에 가까워질수록 출렁임이 커져요."),
 "박자에 따른 차이를 보여 주는 예시예요. 실제 흔들림은 사람 수와 진동이 얼마나 빨리 잦아드는지에 따라서도 달라져요.",
 S=>hud("다리 박자","초당 2번"),S=>{let dz=i=>amplitude(S)*Math.cos(S.time*S.pace*Math.PI/30)*Math.sin(i*Math.PI/16);
 return scene([...piers(),...seq(16,i=>beam("seg"+i,[25*i-200,87+dz(i)],[25*i-175,87+dz(i+1)],14,"acc",80)),...[-1,0,1].map(i=>part("person","walker"+i,50*i,0,{z:94+dz(8+i*2)}))])},EX),
 step("파이는 바닥","물살이 기둥 밑을 파요","빨대로 모래에 바람을 불면 움푹 파이죠. 기둥을 돌아가는 물이 흙을 쓸어 가는 일을 <b>세굴</b>이라고 해요.",
 S=>choose(S,"flow","강바닥 단면","처음","흙이 쓸려 간 뒤","더 깊이 파인 뒤"),S=>["기초가 흙에 묻혀 있어요.","기초 윗부분이 드러나요.","기초 옆을 받치던 흙이 더 줄었어요."][S.flow],
 "큰물이 지나간 뒤에는 물 위에서 멀쩡해 보여도 물속 바닥 높이를 다시 재요. 돌을 깔아 흙을 보호하기도 해요.",
 S=>hud("확인할 곳","기초 주변"),S=>scene([box("foot",0,-65,95,72,"dark",80),box("pier",0,7,50,115,"acc"),road(320,122),
 ...seq(11,i=>box("bed"+i,36*(i-5),-85,36,112-Math.max(0,4-Math.abs(5-i))*10*S.flow,"sun",45,64))],[],[-1,1].map(i=>wire([i*60,-95,70],[i*60,110,70],"acc",1))),EX),
 step("센서 판정","평소와 얼마나 다른가요","체온계처럼 다리에도 움직임을 재는 <b>센서</b>가 있어요. 연습용 다리는 처짐이 8mm 이상이면 다시 살펴요.",
 S=>choose(S,"sample","처짐 기록","4mm","8mm","12mm")+choose(S,"judge","내 판정","고르기","계속 관찰","추가 점검"),
 S=>!S.judge?"경계값인 8mm도 포함해 보세요.":(S.judge===(S.sample?2:1)?"맞아요. ":"다시 봐요. ")+(S.sample?"8mm 이상이라 추가 점검해요.":"8mm보다 작아 계속 관찰해요."),
 "센서 값만으로 원인을 알 수 없어요. 온도와 지나간 차의 무게, 센서 상태를 함께 확인해요.",
 S=>hud("측정값",4*(S.sample+1)+"mm","판정",["선택 전","계속 관찰","추가 점검"][S.judge]),S=>scene([...piers(),road(),part("chip","sensor",0,0,{z:96,m:"sun"}),part("monitor","screen",220,-130,{data:[.2,.3,.24,.35,(S.sample+1)/3],st:S.judge?(S.judge===(S.sample?2:1)?"ok":"bad"):"busy",text:4*(S.sample+1)+"mm"})],[],[wire([0,0,120],[160,-130,70],"acc",1)]),EX)
 ]);
 const boat=(h=115,y=126,x=0)=>part("vehicle1Boat","ship",x,y,{h}),
 lift=(z,h=115,y=126)=>scene([water(),...piers(180,80),road(360,z),boat(h,y),
 ...[-1,1].flatMap(i=>[box("tower"+i,198*i,80,24,154,"dark",90),box("cap"+i,187*i,234,48,9,"sun",90)])],
 [],[-1,1].map(i=>wire([i*170,25,234],[i*170,25,z+16],"solid"))),
 open=(a,m=10)=>{const pt=u=>[-100+u*cos(a),90+u*sin(a)], [x,z]=pt(-50);
 return scene([water(),...piers(100,82),beam("leaf",pt(-60),pt(200),16,"acc",74),
 box("tail",x,z-6-m,36,2*m+12,"sun",80),{...box("pivot",-100,78,24,24,"dark",88),...WHEEL},
 box("bank",166,82,132,16,"",74),boat(122,130)], [label("weight",x,z+15,"평형추")],[],[[-180,0,110],[0,0,310]])};
 const wait=S=>S.minute-3, delay=(S,i)=>4+i<S.minute?0:Math.max(0,S.minute+4-(4+i)),
 cars=S=>seq(4,i=>delay(S,i)).reduce((a,b)=>a+b,0);
 const moving=lesson("movable-bridge","열리는 다리","도로와 뱃길이 한 자리를 나눠 써요.","도개교 승개교 선개교 평형추 영도대교",
 {mast:10,mass:8,rise:5,turn:45,minute:3,lock:0,yeong:35},[
 step("돛대 높이","다리 밑에 얼마나 남을까요","문을 지날 때 머리 위를 보듯 배는 수면에서 다리 밑까지의 <b>통과 높이</b>를 살펴요. 여기서는 물 위로 8m예요.",
 S=>slide(S,"mast","수면에서 돛대 끝까지",4,14,"m"),S=>S.mast<8?"위로 "+(8-S.mast)+"m 남아요.":S.mast===8?"끝이 닿아요. 여유가 없어요.":"돛대가 "+(S.mast-8)+"m 더 높아요.",
 "밀물로 수면이 높아지면 공간이 줄어요. 배가 물결에 들리는 만큼도 여유를 둬요.",S=>hud("높이 차",8-S.mast+"m"),S=>lift(80,S.mast*10)),
 step("시소와 추","짧은 쪽에는 무거운 추를 달아요","시소처럼 판을 돌려 여는 <b>도개교</b>예요. 판 3톤의 중심은 축에서 8m, 평형추 중심은 반대쪽 2m에 있어요.",
 S=>slide(S,"mass","평형추",6,18,"톤"),S=>"판은 3 × 8 = 24, 추는 "+S.mass+" × 2 = "+S.mass*2+"예요. "+(S.mass===12?"서로 균형을 이뤄요.":S.mass>12?"추가 내려가 판이 들려요.":"판이 닫히는 쪽으로 돌아요."),
 "무게에 축까지의 수평 거리를 곱한 값을 모멘트라고 해요. 추로 균형을 맞추면 모터의 부담이 줄어요.",
 S=>hud("닫힌 판","24톤힘·m","추",S.mass*2+"톤힘·m"),S=>open(Math.max(0,S.mass-12)*9,S.mass)),
 step("통째로 들기","판을 수평으로 올려요","쟁반을 두 손으로 들듯 <b>승개교</b>는 양쪽 탑에서 판을 함께 올려요. 돛대 끝은 수면에서 15m예요.",
 S=>slide(S,"rise","올린 높이",0,13,"m"),S=>"다리 밑까지 "+(8+S.rise)+"m예요. "+(S.rise>7?"돛대보다 높아요.":"아직 위로 여유가 없어요."),
 "한쪽만 앞서면 판이 기울어 끼일 수 있어요. 양끝 높이를 재면서 속도를 맞춰요.",
 S=>hud("돛대 위 여유",S.rise-7+"m"),S=>lift(80+10*S.rise,150)),
 step("옆으로 돌기","가운데 기둥을 축으로 돌아요","회전문처럼 수평으로 도는 <b>선개교</b>예요. 판을 돌려 배가 지나갈 길과 나란히 놓아 보세요.",
 S=>slide(S,"turn","돌린 각도",0,90,"°",5),S=>S.turn===90?"양쪽에 물길이 열렸어요.":"판 끝이 원을 그려요. 그 안은 비워 둬야 해요.",
 "위로 높이 들 필요가 없지만 가운데 기둥이 물길 일부를 차지해요.",
 S=>hud("회전",S.turn+"°"),S=>scene([water(),{...box("base",0,0,76,80,"dark",76),...CYL},
 {...road(320),axis:"z",p:[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]],rot:rad(S.turn)},boat(110,150,115)],[],
 [wire([115,95,5],[115,-120,5],"sun",1)]),EX),
 step("여는 시각","누가 얼마나 기다릴까요","배는 3분째에 오고 차 네 대는 4분째부터 매분 한 대씩 와요. 다리는 4분간 열려요. 노란 막대는 차별 대기 시간이에요.",
 S=>slide(S,"minute","열기 시작",3,8,"분"),S=>"배는 "+wait(S)+"분 기다려요. 차마다 도착부터 다시 닫힐 때까지 더하면 총 "+cars(S)+"분이에요.",
 "열기 전에 건넌 차와 닫힌 뒤 온 차는 기다리지 않는 모형이에요. 실제로는 앞차가 출발할 때까지도 기다려요.",
 S=>hud("배 대기",wait(S)+"분","차 대기 합",cars(S)+"분"),
 S=>scene([water(),...piers(200,160),road(440,160),boat(125,0),...seq(4,i=>part("vehicle1Truck","car"+i,-200+95*i,110,{z:5,st:4+i<S.minute?"off":"ok"})),
 ...seq(4,i=>delay(S,i)?[box("wait"+i,-200+i*95,52,50,18*delay(S,i),"sun",25,110)]:[]).flat()],[label("sum",0,195,"왼쪽부터 4·5·6·7분 도착")])),
 step("잠금과 신호","판이 내려와도 잠깐 기다려요","문을 닫고 빗장을 걸듯 판을 제자리에 고정해요. <b>잠금장치</b>와 도로 신호가 어떻게 이어지는지 보세요.",
 S=>choose(S,"lock","닫는 순서","열림","내림","잠금 확인"),S=>["차를 멈추고 배가 지나가요.","판이 내려왔어도 빨간불이에요.","잠금과 통행로를 확인한 뒤 초록불을 켜요."][S.lock],
 "열 때는 먼저 도로 신호로 차를 세워요. 차단기를 내리고 판 위가 비었는지 확인한 뒤 잠금을 풀어요.",
 S=>hud("도로 신호",S.lock===2?"통행":"정지"),S=>scene([...piers(200,S.lock?80:165),road(400,S.lock?80:165),box("bolt",S.lock===2?185:222,84,55,8,"sun",16,46),
 box("post",-200,70,8,70,"dark",8,52),part("bar","lamp",-200,52,{z:140,w:26,h:30,d:24,m:S.lock===2?"green":"bad"})],[label("pin",200,50,"잠금 핀",55,30)]),EX),
 step("영도대교","부산에서는 길 한쪽이 일어서요","부산 영도와 육지를 잇는 영도대교는 1934년에 문을 열었어요. 큰 배를 위해 다리 한 구간만 들어 올렸어요.",
 S=>slide(S,"yeong","모형을 기울이기",0,70,"°",5),S=>S.yeong?"축 옆의 짧은 쪽은 내려가고 긴 쪽은 올라가요.":"판이 내려와 길이 이어졌어요.",
 "차가 늘면서 한동안 들어 올리지 않았어요. 다리를 다시 지어 2013년에 판을 들어 올리는 모습을 다시 볼 수 있게 됐어요.",
 S=>hud("방식","한쪽 도개교"),S=>open(S.yeong),EX)
 ]);
 // 축을 중심으로 팔과 추를 함께 돌려요. 받침 실험은 오른쪽 발을 기준으로 계산해요.
 const rig=({reach=8,back=4,tilt=0,foot=3,rope=6,swing=0,height=200,wind=0,signal=-1}={})=>{
 const pt=u=>[u*cos(tilt),height-u*sin(tilt)], [x,z]=pt(20*reach),[a,b]=pt(-20*back),
 X=x+rope*14*sin(swing),Z=z-rope*14*cos(swing),B=[box("base",0,6,40*foot,14,"dark",64),
 ...[-1,1].map(i=>box("leg"+i,20*i*foot,0,28,9,"sun",86)),
 ...[-1,1].map(i=>beam("pole"+i,[i*16,20],[i*16,height],9,"sun",32)),
 ...seq(6,i=>beam("brace"+i,[(-1)**i*16,20+i*(height-20)/6],[-16*(-1)**i,20+(i+1)*(height-20)/6],5,"dark")),
 beam("arm",pt(-135),pt(212),17,"sun",34),beam("spire",pt(0),[0,height+54],12,"dark"),
 box("cab",38,height-44,36,32,"acc",40),box("counter",a,b-42,48,34,"dark",48),
 box("hook",x,z-10,16,20,"dark",39),part("pack","load",X,0,{z:Z-30,m:"acc"})],
 W=[wire([x,0,z-8],[X,0,Z],"solid"),...[-130,200].map(u=>{const [r,s]=pt(u);return wire([0,0,height+54],[r,0,s],"solid")})];
 if(wind)for(let i=0;i<3;i++)W.push(wire([-210,0,90+i*30],[-210+wind*54,0,90+i*30],"bad",1));
 if(signal>=0){
   B.push(part("person","guide",-145,60,{m:"sun"}));
   if(signal===2)B.push(part("pack","obstacle",-110,90,{w:88,d:52,h:90}));
   else B.push(beam("hand",[-145,34],[-175,34+22*signal],7,"acc",8,60));
 }
 return scene(B,signal>=0?[label("person",-145,0,"신호수",60,56)]:[],W,[[-175,0,270],[250,0,0]]);
 };
 const period=S=>2*Math.PI*Math.sqrt(S.rope/9.81);
 const crane=lesson("crane","넘어지지 않는 크레인","팔 끝의 짐과 뒤쪽 추를 맞춰 봐요.","모멘트 무게추 받침 주기 신호수 타워크레인",
 {reach:8,back:3,foot:2,rope:6,wind:0,climb:0,signal:0},[
 step("팔 길이","멀리 들수록 더 힘들어요","가방을 팔 뻗어 들면 더 힘들죠. 무게에 축부터 짐까지의 수평 거리를 곱한 값이 <b>모멘트</b>예요. 모형의 한도는 24톤힘·m예요.",
 S=>slide(S,"reach","축부터 3톤 짐까지",3,10,"m"),S=>"3 × "+S.reach+" = "+3*S.reach+"톤힘·m예요. "+(S.reach>8?"한도를 넘어 팔이 기운 모습이에요.":"한도를 거리로 나누면 최대 무게가 나와요."),
 "기울기는 차이를 크게 보여 줘요. 실제로는 팔 자체 무게와 각도까지 반영한 장비별 표를 따라요.",
 S=>hud("모형의 최대 무게",num1(24/S.reach)+"톤","짐",3*S.reach+"톤힘·m"),S=>rig({reach:S.reach,tilt:Math.max(0,S.reach-8)*5})),
 step("뒤쪽 추","무거운 추는 가까이 놓아도 돼요","시소 한쪽에 3톤 짐이 8m 떨어져 있어요. 반대쪽의 6톤 <b>무게추</b>를 옮겨 팔을 수평으로 맞춰 보세요.",
 S=>slide(S,"back","축에서 추까지",2,6,"m"),S=>"6 × "+S.back+" = "+6*S.back+"톤힘·m예요. "+(S.back===4?"짐 쪽 24와 같아요.":S.back<4?"짐 쪽이 내려가요.":"추 쪽이 내려가요."),
 "팔 무게를 뺀 모형이에요. 지레와 도르래로 힘을 바꾸는 원리는 machine 앱에서 더 살펴봐요.",
 S=>hud("추 쪽",6*S.back+"톤힘·m","짐 쪽","24톤힘·m"),S=>rig({back:S.back,tilt:(4-S.back)*5})),
 step("넘어지는 선","받침을 넓혀 보세요","의자가 기울면 한쪽 발만 닿죠. 오른쪽 발을 축으로 봐요. 추를 뺀 모형에서 가운데 몸체는 9톤, 오른쪽 8m에 짐은 3톤이에요.",
 S=>slide(S,"foot","중심에서 발까지",1,5,"m"),S=>"몸체는 9 × "+S.foot+", 짐은 3 × "+(8-S.foot)+"이에요. "+(S.foot===2?"두 값이 같아 넘어지기 직전이에요.":S.foot>2?"몸체가 버티는 쪽이 커요.":"짐 쪽으로 넘어가려 해요."),
 "받침을 펼쳐도 땅이 꺼지면 기울 수 있어요. 받침 아래 지반과 하중을 분산할 판도 확인해요.",
 S=>hud("버팀",9*S.foot+"톤힘·m","넘김",3*(8-S.foot)+"톤힘·m"),
 S=>{let g=rig({foot:S.foot});g.B=g.B.filter(b=>b.id!=="counter");g.W.push(wire([20*S.foot,-80,1],[20*S.foot,90,1],"bad"));return g}),
 step("흔들리는 짐","긴 줄은 천천히 돌아와요","추시계처럼 매달린 짐도 오가요. 한쪽 끝에서 출발해 반대쪽을 거쳐 돌아오는 시간이 <b>주기</b>예요.",
 S=>slide(S,"rope","줄 길이",2,10,"m")+play(),S=>"한 번 왕복하는 데 약 "+period(S).toFixed(2)+"초 걸려요. 줄을 네 배로 늘리면 시간은 두 배가 돼요.",
 "살짝 흔들릴 때 주기는 2π × √(줄 길이 ÷ 중력 가속도)예요. 중력 가속도는 초마다 초속 9.81m씩으로 잡았어요.",
 S=>hud("왕복",period(S).toFixed(2)+"초"),S=>rig({rope:S.rope,swing:10*Math.cos(2*Math.PI*S.time/period(S))})),
 step("바람과 중지","바람은 짐을 옆으로 밀어요","우산을 펼치면 바람에 끌려가죠. 넓은 판을 든 크레인도 마찬가지예요. 작업을 멈추는 데는 정해진 기준이 있어요.",
 S=>choose(S,"wind","바람 상태","잔잔함","옆바람","중지 기준 도달"),S=>["줄이 아래로 늘어져요.","짐이 옆으로 밀려 자리를 맞추기 어려워져요.","작업을 멈추고 현장의 안전 절차를 따라요."][S.wind],
 "땅과 높은 곳의 바람이 다를 수 있어요. 높은 곳에 풍속계를 달아 갑자기 세지는 바람도 살펴요.",
 S=>hud("작업",S.wind===2?"중지":"바람 확인"),S=>rig({wind:S.wind,swing:12*S.wind}),EX),
 step("키 높이기","몸통 사이에 한 칸을 끼워요","블록을 쌓듯 <b>타워크레인</b>도 키를 높여요. 위쪽을 틀로 감싸고 기름의 압력으로 밀어 올려 빈칸을 만들어요.",
 S=>choose(S,"climb","몸통 늘리기","틀 고정","밀어 올리기","새 칸 연결"),S=>["팔 아래에 틀을 고정해요.","틀이 위를 받치는 동안 새 칸이 들어갈 자리가 생겨요.","새 칸을 위아래에 연결해 하중을 넘겨요."][S.climb],
 "스스로 올라가는 방식을 클라이밍이라고 해요. 건물에 연결해 옆으로 흔들리지 않게 잡아 주기도 해요.",
 S=>hud("늘어난 몸통",S.climb===2?"한 칸":"연결 전"),S=>{let g=rig({height:S.climb?250:200});g.B.push(...[-1,1].map(i=>box("frame"+i,i*29,144,9,S.climb?98:50,"acc",54)),box("unit",S.climb===2?0:-95,S.climb?192:0,39,48,"sun",38));if(S.climb===1){g.B=g.B.filter(b=>b.id!=="brace5");for(const b of g.B)if(b.id.startsWith("pole"))b.h=172;}return g},EX),
 step("손짓 약속","신호가 분명해야 움직여요","운전석에서 짐이 가려질 때 <b>신호수</b>가 눈이 되어 줘요. 서로 약속한 신호가 잘 보이는지 바꿔 보세요.",
 S=>choose(S,"signal","받은 신호","정지","올리기 확인","잘 안 보임"),S=>["정지 신호에 맞춰 멈춰요.","주변이 비고 신호가 확실한 장면이에요. 짐을 올려요.","짐을 멈추고 신호를 다시 확인해요."][S.signal],
 "그림은 상황을 나타내요. 실제 손짓은 현장에서 교육받은 신호 체계를 따르고 무전기도 함께 써요.",
 S=>hud("동작",S.signal===1?"올리기":"멈춤"),S=>rig({signal:S.signal,rope:S.signal===1?4:9}),EX)
 ]);
 const towerView=({base=80,drift=0,push=0,solid=false,guy=0,bob=false,cut=0,bolt=0}={})=>{
 const B=[box("floor",0,0,base*2+42,12,"dark",120)],W=[],L=[];
 const pt=(i,k)=>[drift*(i/6)**2+k*(base+(28-base)*i/6),12+i*48];
 for(let i=0;i<6;i++){
 for(const k of [-1,1])B.push(beam("rail"+k+"_"+i,pt(i,k),pt(i+1,k),9,"acc",36));
 B.push(beam("bar"+i,pt(i,-1),pt(i,1),7,"dark",36));
 if(solid)B.push(beam("wall"+i,pt(i,0),pt(i+1,0),2*(base+(28-base)*(i+.5)/6),"",40));
 else if(!bob||i<4)B.push(beam("cross"+i,pt(i,(-1)**i),pt(i+1,-((-1)**i)),6,"sun",12));
 }
 B.push(box("cap",drift,300,74,10,"dark",56));
 if(push)for(let i=0;i<3;i++)W.push(wire([-90-push,0,216+i*40],[-90,0,216+i*40],"acc",1));
 if(guy)for(const k of [-1,1]){
 const x=k*245/Math.tan(rad(guy));B.push(box("anchor"+k,x,0,35,12,"dark",42));W.push(wire([0,18,257],[x,18,12],"bad",1))}
 if(bob){const x=-drift*.45;B.push({...box("mass",x,221,40,42,"sun",40),...CYL});
 for(const k of [-1,1])W.push(wire([drift+k*22,0,300],[x,0,253],"solid"))}
 if(cut>=0&&solid&&base===60){
 const c=cut,x=175;B.push(prism("plan",[[-65+c,-65],[65-c,-65],[65,-65+c],[65,65-c],[65-c,65],[-65+c,65],[-65,65-c],[-65,-65+c]].map(([a,b])=>[a+x,b]),{axis:"z",z:106,t:18,tone:"sun"}));
 L.push(label("planLabel",x,172,"위에서 본 단면"));
 for(const k of [-1,1])W.push({p:[[45,k*45,128],[110,k*(67-c/3),128],[230,k*74,128],[290,k*(50+c),128]],tone:"acc",over:1,arrow:1});
 }
 if(bolt){B.push(box("tip",0,310,6,55,"sun",6),box("earth",90,-50,8,62,"sun",8));
 W.push({p:[[-92,0,408],[-35,0,385],[-56,0,378],[0,0,365]],tone:"bad",over:1},
 {p:[[0,0,365],[0,0,310],[34,21,300],[base,21,12],[90,0,12],[90,0,-50]],tone:"sun",over:1,flow:go2(1)})}
 return scene(B,L,W,[[-135,0,324],[140,0,0]]);
 };
 const force=S=>.5*1.2*S.speed**2*100/1000;
 const tower=lesson("tower","바람 속 높은 탑","바람을 덜 받고 흔들림을 줄이는 방법을 찾아요.","풍압 모멘트 뼈대 당김줄 타이베이 101 피뢰침",
 {width:8,speed:10,frame:0,guy:60,damp:0,corner:0,bolt:0},[
 step("넓은 밑동","발을 벌리면 더 잘 버텨요","두 발을 벌리고 서 보세요. 탑도 바닥 끝을 축으로 돌아가려 해요. 높이 30m에서 2톤힘으로 밀고 탑 무게는 15톤이에요.",
 S=>slide(S,"width","밑동 전체 폭",4,14,"m",2),S=>"바람은 2 × 30 = 60, 탑은 15 × "+S.width/2+" = "+7.5*S.width+"예요. "+(S.width===8?"막 넘어가려는 경계예요.":S.width>8?"무게가 버텨 줘요.":"바람 쪽 모멘트가 더 커요."),
 "중심이 가운데 있는 탑을 땅에 고정하지 않고 세운 모형이에요. 실제 탑은 땅속 기초도 함께 버텨요.",
 S=>hud("버팀",7.5*S.width+"톤힘·m","바람","60톤힘·m"),S=>towerView({base:S.width*7,drift:Math.max(0,8-S.width)*12,push:85})),
 step("바람의 힘","빠르기가 두 배면 힘은 네 배예요","손바닥에 닿는 공기가 빨라지면 더 자주, 더 세게 부딪혀요. 같은 모양이라면 힘은 바람 빠르기의 <b>제곱</b>에 비례해요.",
 S=>slide(S,"speed","바람 빠르기",0,30,"m/s",5)+play(),S=>"초속 10m일 때의 "+(S.speed/10)**2+"배예요. 1kN은 1,000뉴턴으로 힘의 단위예요.",
 "공기 밀도 1.2kg/㎥, 면적 100㎡, 모양에 따른 계수 1로 잡았어요. 밀도 × 빠르기의 제곱 × 면적을 2로 나눠요.",
 S=>hud("미는 힘",num1(force(S))+"kN"),S=>towerView({drift:force(S)*(.6+.4*Math.cos(3*S.time)),push:S.speed*5})),
 step("빈 뼈대","바람이 빠져나갈 길을 내요","부채에 구멍을 내면 바람이 새죠. 같은 윤곽 안에서 막힌 면적을 줄여 봐요. 여기서는 면적에 비례해 힘이 줄어요.",
 S=>choose(S,"frame","탑 모양","통짜","뼈대"),S=>S.frame?"막힌 면적을 30%로 잡으면 10kN 중 3kN만 받아요.":"면이 다 막혀 있어 10kN을 받아요.",
 "뼈대의 대각선 막대는 탑이 옆으로 찌그러지는 걸 막아요. 실제 힘은 뒤쪽 막대에 부딪히는 바람까지 따져요.",
 S=>hud("미는 힘",10*(S.frame ? 0.3 : 1)+"kN"),S=>towerView({solid:!S.frame,drift:S.frame?9:30,push:90}),EX),
 step("당김줄","줄을 멀리 매면 옆으로 잘 당겨요","텐트 줄처럼 탑도 <b>당김줄</b>로 붙잡아요. 한 줄이 옆으로 5kN을 당기려면 줄 전체에 얼마의 힘이 필요할까요?",
 S=>slide(S,"guy","땅과 줄 사이",45,80,"°",5),S=>"줄 한 가닥의 당김은 "+num1(5/cos(S.guy))+"kN이에요. 줄이 가팔라질수록 옆으로 당기는 몫이 작아져요.",
 "줄을 멀리 매려면 넓은 땅이 필요해요. 줄이 위로 뽑아 올리려는 힘도 견디도록 땅속에 단단히 고정해요.",
 S=>hud("줄의 당김",num1(5/cos(S.guy))+"kN"),S=>towerView({guy:S.guy})),
 step("꼭대기의 추","추의 움직임으로 흔들림을 줄여요","물컵을 들고 걸을 때 물이 뒤늦게 따라오죠. 탑 위에 매단 <b>진동 제어용 추</b>도 탑과 다르게 움직여요.",
 S=>choose(S,"damp","흔들림 비교","추 없이","추 달기")+play(),S=>S.damp?"추와 탑 사이의 움직임을 이용해 진동 에너지를 줄여요.":"탑 끝이 오가는 폭을 보고 추를 달아 보세요.",
 "타이베이 101에는 큰 쇠공이 매달려 있어요. 추의 박자를 건물에 맞추고 움직임을 늦추는 장치로 에너지를 열로 바꿔요.",
 S=>hud("추",S.damp?"연결":"없음"),S=>towerView({bob:S.damp,drift:(S.damp?18:45)*Math.cos(3*S.time),push:76}),EX),
 step("모서리","모서리를 깎으면 흐름이 바뀌어요","개울에 선 돌 뒤처럼 탑 뒤에도 소용돌이가 생겨요. 양쪽에서 번갈아 떨어져 나가면 탑을 좌우로 흔들어요.",
 S=>choose(S,"corner","단면 고르기","네모","모서리 깎기"),S=>S.corner?"바람이 떨어져 나가는 자리가 바뀌어 규칙적인 흔들림을 줄일 수 있어요.":"모서리에서 바람이 갈라져요. 노란 단면을 보세요.",
 "효과는 바람 방향에 따라 달라져요. 작은 건물 모형에 여러 방향으로 바람을 불어 알맞은 모양을 찾아요.",
 S=>hud("단면",S.corner?"팔각형":"사각형"),S=>towerView({base:60,solid:true,cut:S.corner*25}),EX),
 step("번개 길","번개 전류가 땅으로 갈 길을 내요","빗물을 홈통으로 보내듯 번개 전류도 통할 길을 만들어요. 꼭대기 <b>피뢰침</b>에서 땅속까지 이어 보세요.",
 S=>choose(S,"bolt","보호 장치","탑만 보기","전류 경로 보기"),S=>S.bolt?"막대에서 굵은 도선을 거쳐 땅속 전극으로 전류가 퍼져요.":"탑을 보호할 막대와 도선을 표시해 보세요.",
 "피뢰침은 낙뢰가 일어났을 때 피해를 줄여요. 땅이 흔들리는 지진에 건물이 어떻게 버티는지는 build 앱에서 살펴봐요.",
 S=>hud("경로",S.bolt?"막대 → 도선 → 땅":"숨김"),S=>towerView({bolt:S.bolt}),EX)
 ]);
 return [bridge,moving,crane,tower];
})();

