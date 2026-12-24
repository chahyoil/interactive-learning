"use strict";

const [HERTZSPARK,COHERER,TUNING,AMWAVE,RADIOSET]=(()=>{
  const tau=2*Math.PI, ink="#283953", gold="#ffba43", blue="#64dbff", copper="#cb6938";
  const arc=(x,y,z,r,a=0,b=tau)=>seq(49,i=>[x+r*Math.cos(a+(b-a)*i/48),y,z+r*Math.sin(a+(b-a)*i/48)]);
  SIZE.telegraph3Spark=[116,54,100];
  ART.telegraph3Spark=(w,d,h,o)=>{
    let s=cube(0,0,0,w,d,9,MAT.card);
    const y=d/2, fire=o.live?ico("bolt","S",58,y,70,26,gold,2,gold):"";
    if(o.kind==="loop") return s+cyl(58,y,9,5,16,MAT.navy)+line(arc(58,y,55,34,1.8,tau+1.34),copper,6)+(o.live?ico("bolt","S",58,y,89,14,gold,2,gold):"");
    for(const x of [16,100]) s+=cyl(x,y,9,9,8,MAT.navy)+cyl(x,y,17,4,o.kind==="tube"?23:53,MAT.steel);
    if(o.kind==="tube"){
      s+=cube(12,y-9,32,92,18,21,MAT.white)+onF(20,35,76,15,y+9,"#c1e3ef");
      for(let i=0;i<25;i++) s+=disc(23+i*2.9,y+9,o.live?42:37+(i*7)%12,1.8,o.live?copper:ink,NOL);
      return s+line([[58,y,76],[98,y,90]],ink,5)+cyl(58,y,65,9,17,MAT.navy);
    }
    for(const x of [16,100]){
      const end=x===16?44:72;
      s+=line([[x,y,70],[end,y,70]],ink,5)+cyl(end,y,64,7,12,MAT.sun);
    }
    return s+fire;
  };
  SIZE.telegraph3Set=[100,56,98];
  ART.telegraph3Set=(w,d,h,o)=>{
    const y=d/2, m=o.live?MAT.sun:MAT.steel;
    let s=cube(0,0,0,w,d,9,MAT.card);
    switch(o.kind){
      case "mast":
        s+=cyl(50,y,9,10,12,MAT.navy)+cyl(50,y,21,3,Math.max(2,h-26),MAT.steel)+disc(50,y,h,5,gold);
        if(o.ground) for(let i=0;i<3;i++) s+=line([[65+i*4,43,10],[93-i*4,43,10+i*3]],ink,2);
        return s;
      case "coil":
        for(let i=0;i<10;i++) s+=cyl(50,y,10+i*6,21,5,[gold,copper,"#914327"]);
        return s+line([[50,y,70],[84,y,70],[84,y,10]],ink,3);
      case "cap":
        for(let i=0;i<6;i++){
          s+=cube(12+i*12,10,10,3,34,42,MAT.steel);
          s+=cube(18+i*12,12,53-37*o.fill,3,30,40,MAT.acc);
        }
        return s+cyl(88,38,10,9,19,MAT.navy);
      case "rock":
        return s+cyl(38,y,10,19,10,MAT.sun)+pg([[20,y,21],[33,y,46],[51,y,39],[55,y,19]],ink)+pg([[33,y,46],[51,y,39],[42,y,22]],"#768baa")+cyl(82,y,9,5,63,MAT.steel)+line([[82,y,70],[51,y,64],[41,y,43]],copper,3);
      case "ear":
        return s+line(arc(50,y,47,37,-.45,Math.PI+.45),ink,7)+[14,86].map(x=>cube(x-9,14,19,18,30,28,MAT.navy)+onF(x-5,24,10,18,44,m[1])).join("");
      case "valve":
        return s+cyl(50,y,9,19,15,MAT.navy)+cyl(50,y,24,18,57,MAT.white)+line([[42,44,32],[50,44,66],[58,44,32]],o.live?copper:ink,4)+cyl(50,y,81,6,8,m);
      case "boat":
        return pg([[0,0,39],[100,0,39],[84,d,39],[10,d,39]],"#90b6cf")+pg([[10,d,39],[84,d,39],[71,d,9],[22,d,9]],ink)+pg([[84,d,39],[100,0,39],[90,6,9],[71,d,9]],"#45658a")+cube(20,10,39,51,31,20,MAT.white)+cyl(34,y,59,7,23,MAT.bad)+cyl(61,y,59,2,37,MAT.navy);
      default:
        s+=cube(0,0,9,w,d,73,MAT.card)+onF(7,21,53,49,d,ink);
        for(let i=0;i<7;i++) s+=onF(12+i*7,24,3,42,d,"#daa875");
        return s+onF(65,47,29,18,d,m[0])+onF(68+22*(o.dial??.5),48,2,16,d,ink)+line(arc(80,d,31,8),ink,6);
    }
  };
  // 등각 좌표의 두 축을 반대로 움직여 파형의 시간축을 수평으로 놓아요.
  SIZE.telegraph3Wave=[310,310,202];
  ART.telegraph3Wave=(w,d,h,o)=>{
    const point=(u,v)=>[u*w,(1-u)*d,h/2+v*34], path=(fn,c,width)=>line(seq(721,i=>point(i/720,fn(i/720))),c,width);
    let s=pg([point(0,-2.9),point(1,-2.9),point(1,2.9),point(0,2.9)],"#162b45");
    for(let i=1;i<12;i++) s+=line([point(i/12,-2.9),point(i/12,2.9)],"#304761",1);
    for(let i=-2;i<=2;i++) s+=line([point(0,i),point(1,i)],i?"#304761":"#869bb0",1);
    const t=u=>u+o.phase, env=u=>{
      if(o.samples===undefined) return 1+o.depth*Math.sin(tau*2*t(u));
      const vals="1"+o.samples, i=Math.floor(u*8), f=u*8-i;
      const a=Number(vals[i]??vals.at(-1)), b=Number(vals[i+1]??a);
      return 1+.8*(a+(b-a)*f-1);
    }, carrier=u=>Math.sin(tau*o.cycles*t(u));
    if(o.mode==="pulse") return s+path(u=>2*Math.exp(-4*u)*carrier(u),gold,3);
    if(o.mode==="key") return s+path(u=>u<.2||u>.4&&u<.95?carrier(u):0,blue,2);
    if(o.mode==="sum") return s+path(u=>carrier(u)+Math.sin(16*tau*t(u)),blue,2);
    if(o.mode==="out") return s+path(u=>Math.abs(env(u))-1,gold,4);
    s+=path(u=>env(u)*carrier(u),blue,2);
    if(o.mode==="edge") s+=path(env,gold,3)+path(u=>-env(u),gold,2);
    if(o.mode==="fold") s+=path(u=>Math.abs(env(u)),gold,4)+path(env,"#ff8578",1.6);
    return s;
  };

  const unit=(kind,label,opt={})=>({kind,label,...opt});
  const bench=(items,active=true,space=178)=>{
    const B=items.map(({kind,label,tag,...opt},i)=>{
      const x=(i-(items.length-1)/2)*space;
      if(SIZE[kind]) return part(kind,tag||kind,x,0,opt);
      return part(["spark","loop","tube"].includes(kind)?"telegraph3Spark":"telegraph3Set",tag||kind,x,0,{kind,...opt});
    });
    return {B,L:B.map((b,i)=>under(b,items[i].label)),W:B.slice(1).map((b,i)=>link(B[i],b,{flow:active?go2(1.4):null}))};
  };
  const mast=(label,h=135,extra={})=>unit("mast",label,{h,...extra}), radio=(label,live=true,dial=.5)=>unit("radio",label,{live,dial}),
    spark=live=>unit("spark",live?"불꽃":"전극",{live}), boat=label=>unit("boat",label);
  const scope=(S,label,mode="",cycles=3600/S.wave,depth=S.amp/100)=>{
    const b=part("telegraph3Wave","trace",0,0,{phase:S.phase,cycles,depth,mode});
    return {B:[b],L:[under(b,label,{dy:132})]};
  };
  const slider=(S,label,key,min,max,step,suffix)=>range(label,key,S[key],min,max,step,S[key]+suffix,min+suffix,max+suffix);
  const choice=(S,label,key,opts)=>picks(label,key,opts,S[key]);
  const answer=(control,msg)=>ctl(control)+"<p>"+msg+"</p>";
  const step=(n,h,b,scene,hud,c,r)=>({n,h,k:c?"직접 해보기":"개념",b:"<p>"+b+"</p>",scene,hud,c,r});
  const lesson=(id,title,sub,key,initial,steps,acts={},legend=SIM)=>({
    id,title,sub,key,legend,steps,acts:{...acts,run:(S,dt)=>{S.phase+=dt/24;}},
    init:()=>({step:0,part:0,phase:0,wave:300,amp:60,...initial}),enter:S=>{S.phase=0;},
    goals:steps.map((v,i)=>[v.h,i]),hud:S=>steps[S.step].hud(S)
  });
  const badge=(name,value)=>()=>[[name,value,1]], motion=playBtn.bind(null,"run","천천히 보기",16);
  const speed=300000, time=km=>num1(km/speed*1000)+" ms", freq=S=>num1(speed/S.wave)+" kHz";
  const hertz=lesson("hertz-spark","불꽃이 보낸 전파","전선이 끊긴 자리도 소식이 건널 수 있을까요?","맥스웰 헤르츠 전자기파 불꽃 파장 안테나",{fire:0,beats:10,km:600,count:2,route:0},[
    step("예측","빈 공간에도 물결이 생겨요","연못에 돌을 던지면 물결이 퍼져요. 맥스웰은 전기장과 자기장의 변화가 빈 공간을 지나가는 <b>전자기파</b>를 예측했어요. 전파도 그중 하나예요.",
      S=>scope(S,"전기장의 떨림","",4,0),badge("진공 속 속력","약 30만 km/s")),
    step("두 불꽃","떨어진 고리에 불꽃이 튈까요?","1880년대에 헤르츠는 금속 고리에 작은 틈을 냈어요. 멀찍이 놓인 송신기에서 불꽃을 일으켜 보세요.",
      S=>bench([spark(S.fire),unit("loop",S.fire?"작은 불꽃":"금속 고리",{live:S.fire})],S.fire,310),
      S=>[["고리의 틈",S.fire?"번쩍":"어두움",1]],
      S=>answer(choice(S,"송신기","fire",["쉬기","불꽃 튀기기"]),S.fire?"전파가 고리에 전압을 만들어 틈에 작은 불꽃이 튀어요.":"두 장치를 잇는 전선은 없어요.")),
    step("짧은 떨림","한 번 튀면 여러 번 떨려요","종을 한 번 치면 소리가 차츰 잦아들어요. 불꽃이 튀면 전하가 양쪽을 오가며 전류가 빠르게 떨다가 약해져요.",
      S=>scope(S,"왼쪽부터 흐른 시간","pulse",S.beats,0),badge("전류","점점 약해져요"),S=>answer(slider(S,"한 구간의 떨림 수","beats",4,16,1,"회"),"같은 시간에 "+S.beats+"번 떨려요. 오른쪽으로 갈수록 봉우리가 낮아요.")),
    step("도착 시간","전파가 가는 시간을 재요","진공에서 전파는 빛과 같은 속도로 가요. 거리에서 걸리는 시간을 구하려면 거리를 속력으로 나눠요.",
      S=>bench([mast("보내기"),unit("clock",time(S.km)),radio("받기")],true,145+S.km/30),
      S=>[["편도",time(S.km),1]],S=>answer(slider(S,"거리","km",300,3000,300," km"),num(S.km)+" km를 초속 30만 km로 나누면 "+time(S.km)+"예요. 1 ms는 1초의 천분의 일이에요.")),
    step("파장","봉우리 사이를 재요","한 봉우리에서 다음 봉우리까지가 <b>파장</b>이에요. 1초에 떨리는 횟수인 주파수는 속력을 파장으로 나눈 값이에요.",
      S=>{
        const v=scope(S,"가로 1,200 m","",1200/S.wave,0);
        const aerial=part("telegraph3Set","mast",-205,205,{kind:"mast",h:25+S.wave/4});
        v.B.push(aerial);v.L.push(under(aerial,S.wave/4+" m"));return v;
      },S=>[["주파수",freq(S),1]],
      S=>answer(slider(S,"파장","wave",150,600,50," m"),"땅 위에 세운 막대 안테나를 파장의 ¼로 잡으면 <b>"+S.wave/4+" m</b>예요."),
      "땅이 전기를 잘 통한다고 본 길이예요. 주변 물체와 안테나 모양에 따라 맞는 길이가 달라져요."),
    step("여러 방향","한 번 보내도 여럿이 받아요","등대 불빛을 여러 배가 볼 수 있듯 전파도 여러 방향으로 퍼져요. 수신기를 늘려 보세요.",
      S=>{const a=part("telegraph3Set","mast",-185,0,{kind:"mast",h:150}),B=seq(S.count,i=>part("telegraph3Set","rx"+i,155,(i-(S.count-1)/2)*170,{kind:"radio",live:1}));return {B:[a,...B],L:[under(a,"송신기"),...B.map((b,i)=>under(b,"수신 "+(i+1)))],W:B.map(b=>link(a,b,{flow:go2()}))};},
      S=>[["수신기",S.count+"대",1]],S=>answer(pickN("수신기 수","count",[1,2,3],S.count,"대"),"같은 소식을 "+S.count+"대가 받아요. 방향에 따라 세기는 달라질 수 있어요.")),
    step("왕복","답장을 기다려 볼까요?","먼 우주선과 교신할 때는 답이 돌아오는 길도 세야 해요. 달까지 거리를 약 38만 km로 잡아 봐요.",
      S=>{const v=bench([unit("globe","지구"),unit("clock","이동 시간"),mast("달 기지")]);if(S.route)v.W.push(...v.B.slice(1).map((b,i)=>link(b,v.B[i],{off:23,flow:go2(1.6,"acc")})));return v;},
      S=>[["걸린 시간",(380000*(1+S.route)/speed).toFixed(2)+"초",1]],S=>answer(choice(S,"가는 길","route",["편도","왕복"]),"처리 시간을 빼면 이동 거리는 "+38*(1+S.route)+"만 km예요."),"전파에 정보를 담는 법은 signal에서, 위성과 주고받는 길은 sat에서 이어 봐요.")
  ]);
  const tube=S=>unit("tube",S.latch?"전류가 흘러요":"높은 저항",{live:S.latch});
  const routes=["영불해협","대서양"];
  const marconi=lesson("coherer","마르코니의 무선 전신","작은 불꽃을 눈으로 지켜보지 않고 전파를 알아챌 수 있을까요?","코히러 쇳가루 마르코니 모스 무선 전신 타이태닉",{latch:0,reset:0,code:"",sea:0,earth:0,dir:0},[
    step("쇳가루 관","가루 사이로 길이 열려요","징검다리처럼 금속 가루가 이어지는 관을 <b>코히러</b>라고 해요. 전파가 오면 알갱이 사이의 전기 저항이 크게 줄어요.",
      S=>bench([mast("송신소"),tube(S),unit("breaker","수신 회로",{open:S.latch?0:1})],S.latch),
      S=>[["저항",S.latch?"낮음":"높음",1]],S=>answer(act("receive","전파 보내기")+act("tap","관 두드리기",1),S.latch?"전파가 지나가도 전지의 전류가 잘 흘러요. 톡 쳐 보세요.":"가루가 느슨해지면 다음 신호를 받을 수 있어요.")),
    step("다시 받기","왜 작은 망치를 달았을까요?","신호가 끝나도 관이 계속 전기를 통하면 다음 점을 구별하기 어려워요. 두 번 연달아 보낼 때를 비교해 봐요.",
      S=>bench([tube({latch:!S.reset}),unit("bar",S.reset?"첫 번째":"한 덩어리",{w:S.reset?32:100,h:28,m:"sun"}),...(S.reset?[unit("bar","두 번째",{w:32,h:28,m:"sun",tag:"dot2"})]:[])],false),
      S=>[["구별한 신호",S.reset?"2개":"1개",1]],S=>answer(choice(S,"점 사이에","reset",["그대로 두기","관 두드리기"]),S.reset?"전류가 중간에 줄어 두 점이 갈라져요.":"첫 점부터 전류가 계속 흘러요. 자동으로 관을 치는 장치가 필요했어요.")),
    step("부호 치기","불꽃을 끊어 A를 보내요","짧게 보낸 점 뒤에 길게 보낸 선이 오면 A예요. 키를 누른 동안 불꽃이 잇달아 튀어요. 여기서는 관을 자동으로 두드려요.",
      S=>{const v=bench([spark(!!S.code),unit("tube","자동 복귀")],!!S.code,300);let x=-S.code.length*31;for(const [i,c] of [...S.code].entries()){v.B.push(part("bar","mark"+i,x+i*62,133,{w:c==="·"?15:45,d:17,h:14,m:"sun"}));}return v;},
      S=>[["기록",S.code||"빈칸",1]],S=>answer('<div class="picks">'+act("dot","점 ·")+act("dash","선 ━")+act("clear","지우기",1)+'</div>',S.code==="·━"?"A가 도착했어요!":S.code.length>=2?"지우고 점, 선 순서로 보내 보세요.":"점은 한 칸, 선은 세 칸 동안 보내요.")),
    step("바다 건너","해협에서 대서양까지","마르코니는 1890년대에 무선 전신을 발전시켰어요. 두 해안 사이에 전선을 놓지 않고도 닿는 거리를 늘려 갔어요.",
      S=>bench([mast("영국"),...(S.sea?[unit("globe","대서양")]:[]),mast(S.sea?"뉴펀들랜드":"프랑스",135,{tag:"far"})],true,S.sea?217:260),
      S=>[["실험",routes[S.sea],1]],S=>answer(choice(S,"기록","sea",["1899년","1901년"]),S.sea?"영국에서 보낸 S(점 세 개)를 뉴펀들랜드에서 들었다고 발표했어요.":"영국과 프랑스 사이 영불해협을 건너 전신을 주고받았어요.")),
    step("땅 연결","높이 세우고 땅에 이어요","초기 무선국에서는 긴 도선을 높이 걸었어요. 한쪽을 땅에 잇는 <b>접지</b>는 안테나 전류가 돌아갈 길을 마련해 줬어요.",
      S=>bench([mast("안테나",S.earth?195:95,{ground:S.earth}),tube({latch:S.earth}),unit("pad",S.earth?"접지판":"끊긴 길",{w:90,d:70,m:S.earth?"green":"off"})],S.earth),
      S=>[["접지",S.earth?"연결":"분리",1]],S=>answer(choice(S,"이 무선국의 설치 상태","earth",["낮게 두기","높이고 접지"]),S.earth?"안테나와 땅 사이에 수신 회로를 이었어요.":"접지가 빠져 이 회로의 귀로가 불완전해요.")),
    step("배와 육지","움직이는 배도 답장을 보내요","배가 출항하면 항구까지 전선을 끌고 갈 수 없어요. 배와 해안국에 송신기와 수신기를 두면 번갈아 소식을 전할 수 있어요.",
      S=>{const items=[boat("여객선"),unit("mail",S.dir?"기상 정보":"도착 예정"),mast("해안국")];return bench(S.dir?items.reverse():items);},
      S=>[["보내는 곳",S.dir?"해안국":"여객선",1]],S=>answer(choice(S,"보낼 소식","dir",["도착 예정","기상 정보"]),S.dir?"해안국이 바다 날씨를 알려 줘요.":"항구가 배를 맞을 준비를 할 수 있어요.")),
    step("조난 전신","1912년의 무선 기록","타이태닉호는 빙산과 충돌한 뒤 무선으로 조난 신호와 위치를 보냈어요. 이를 받은 카르파티아호가 현장으로 가서 생존자들을 구조했어요.",
      ()=>bench([boat("타이태닉호"),unit("mail","조난 신호"),unit("boat","카르파티아호",{tag:"rescue"})],true,220),badge("북대서양","1912년"),null,"조난 신호를 보내도 상대가 듣고 있어야 해요. 사고 뒤 선박의 무선 당직을 강화하는 계기가 됐어요.")
  ],{receive:S=>{S.latch=1;},tap:S=>{S.latch=0;},dot:S=>{if(S.code.length<5)S.code+="·";},dash:S=>{if(S.code.length<5)S.code+="━";},clear:S=>{S.code="";}},EX);

  // L = 250 µH, C는 pF. 직렬 RLC에서 공진 때에 대한 전류의 비.
  const peak=cap=>1/(tau*Math.sqrt(250e-6*cap*1e-12))/1000;
  const stations=[800,1000,1200], names=["음악","뉴스","동화"];
  const gain=(f,f0)=>1/Math.hypot(1,18*(f/f0-f0/f));
  const coil=unit("coil","코일"), cap=S=>unit("cap",S.cap+" pF",{fill:S.cap/200});
  const channels=(f0,mixed=false)=>{
    const B=stations.map((f,i)=>part("bar","station"+i,(i-1)*172,0,{h:8+155*(mixed?1:gain(f,f0)),m:["teal","sun","violet"][i]}));
    return {B,L:B.flatMap((b,i)=>[under(b,names[i]),above(b,stations[i]+" kHz")]),V:[[0,0,180]]};
  };
  const dial=S=>slider(S,"축전기 용량","cap",60,200,1," pF"), peakHud=S=>[["공진 주파수",num(peak(S.cap))+" kHz",1]];
  const tuning=lesson("tuning","같은 소리끼리 만나요","여러 방송이 한 안테나에 닿아도 하나를 고를 수 있어요.","공진 코일 가변 축전기 주파수 채널",{mix:1,cap:130,station:0,fork:1,knob:920},[
    step("겹친 전파","두 방송이 함께 들어와요","두 사람이 동시에 말하면 듣기 어렵죠. 안테나에도 여러 방송의 전압이 더해져요. 한 곳을 꺼서 물결을 비교해 보세요.",
      S=>scope(S,S.mix?"두 파동의 합":"한 파동",S.mix?"sum":"",12,0),S=>[["송신기",S.mix?"2곳":"1곳",1]],
      S=>answer(choice(S,"송신기","mix",["한 곳","두 곳"]),S.mix?"봉우리가 만나면 높아지고 골과 만나면 낮아져요.":"봉우리 높이가 고르게 이어져요.")),
    step("고유한 박자","코일과 축전기가 주고받아요","그네마다 잘 흔들리는 박자가 있어요. 코일의 자기장과 축전기의 전기장 사이에서 에너지가 오가는 회로에도 그런 박자가 있어요.",
      S=>bench([coil,cap(S)],true,232),peakHud,S=>answer(dial(S),"용량을 늘리면 한 번 오가는 시간이 길어져 <b>공진 주파수</b>가 내려가요."),
      "코일은 250 µH로 두었어요. 공진 주파수는 두 부품 값의 곱에 제곱근을 씌우고 2π를 곱한 뒤 역수를 취해 구해요."),
    step("판 돌리기","뉴스에 맞춰 볼까요?","금속판이 겹치는 넓이를 바꾸는 <b>가변 축전기</b>예요. 용량을 바꿔 1,000 kHz에 가장 가까운 곳을 찾아보세요.",
      S=>bench([cap(S),coil,radio("뉴스",gain(1000,peak(S.cap))>.98,S.cap/200)]),peakHud,
      S=>answer(dial(S),Math.abs(peak(S.cap)-1000)<3?"맞았어요! 이 눈금에서는 101 pF가 가장 가까워요.":peak(S.cap)>1000?"판을 더 겹쳐 용량을 늘려 보세요.":"판을 덜 겹쳐 용량을 줄여 보세요.")),
    step("소리굽쇠","박자가 맞으면 크게 울려요","소리굽쇠 둘의 음높이가 같으면 하나만 쳐도 옆 것이 잘 울려요. 회로도 제 박자에 맞는 신호에 크게 반응해요. 이를 <b>공진</b>이라고 해요.",
      S=>channels(stations[S.fork]),S=>[["맞춘 곳",stations[S.fork]+" kHz",1]],S=>answer(choice(S,"회로의 박자","fork",names),"같은 세기로 들어와도 "+names[S.fork]+" 신호의 전류가 가장 커요. 다른 신호도 조금 남아요.")),
    step("주파수표","방송국마다 자리를 정해요","방송국끼리 주파수가 너무 가까우면 옆 방송이 섞여요. 예시 방송표에서 동화를 찾아보세요.",
      S=>bench([mast(names[S.station]),radio(stations[S.station]+" kHz",true,S.station/2)],true,260),S=>[["선택",names[S.station],1]],
      S=>answer(table(["방송",...names],[["주파수",...stations]])+choice(S,"주파수(kHz)","station",stations),S.station===2?"동화가 맞아요. 뉴스보다 200 kHz 높아요.":"지금은 "+names[S.station]+" 방송이에요.")),
    step("채널 찾기","다이얼을 천천히 돌려요","음악에서 동화까지 다이얼을 돌려 보세요. 막대 높이는 각 방송이 회로에 만드는 전류의 크기를 나타내요.",
      S=>channels(S.knob),S=>[["가장 큰 전류",pct(Math.max(...stations.map(f=>gain(f,S.knob)))),1]],
      S=>answer(slider(S,"다이얼","knob",750,1250,10," kHz"),stations.includes(S.knob)?names[stations.indexOf(S.knob)]+" 방송이 가장 크게 잡혀요.":"방송 주파수에서 벗어나 있어요. 봉우리를 찾아보세요.")),
    step("선택의 한계","같은 자리에 둘이 오면요?","주파수가 같은 두 방송이 들어오면 다이얼을 돌릴 때 둘이 함께 커지고 작아져요. 주파수만으로 둘을 가르기 어려워요.",
      ()=>{
        const v=bench([mast("방송 A"),radio("겹친 소리"),mast("방송 B",135,{tag:"other"})],false,210);
        v.W=[0,2].map(i=>link(v.B[i],v.B[1],{flow:go2()}));return v;
      },
      badge("두 방송","1,000 kHz"),null,"코일과 축전기를 넣어 실제 라디오 회로를 설계하는 법은 circuit에서 이어 봐요.")
  ]);
  tuning.steps[4].legend=EX;
  const amp=S=>slider(S,"소리 진폭","amp",0,100,10,"%"), amHud=S=>[["반송파",freq(S),0],["변조도",S.amp+"%",1]];
  const am=lesson("am-wave","목소리를 전파에 실어요","빠른 물결의 높이를 바꿔 느린 소리를 그려요.","진폭 변조 AM 반송파 검파 페센든 과변조",{points:"",detect:0,deep:120,voice:1},[
    step("켜고 끄기","점과 선 사이에 무엇이 없나요?","손전등을 깜빡이면 부호를 보낼 수 있어요. 불꽃 전신도 짧고 긴 신호를 보내지만 목소리처럼 매끄러운 변화를 따라가기 어려워요.",
      S=>scope(S,"점과 선을 단순화한 모습","key",24,0),badge("전신","점 · 선")),
    step("소리 싣기","빠른 물결의 높이를 바꿔요","소식을 나르는 빠른 파동이 <b>반송파</b>예요. 소리에 따라 높이인 진폭을 바꾸는 방법을 <b>진폭 변조(AM)</b>라고 해요.",
      S=>scope(S,"파란 선 · 변조한 전파","edge"),amHud,
      S=>answer(slider(S,"반송파 파장","wave",150,450,30," m")+amp(S)+motion(),"기본 높이가 1이면 최대 높이는 "+(1+S.amp/100).toFixed(1)+"이에요. 그림은 소리의 주기를 짧게 줄였어요.")),
    step("겉선 그리기","봉우리들을 선으로 이어요","소리가 오르내리는 순서를 직접 그려 보세요. 높이를 하나씩 찍으면 그 사이를 이어 반송파의 겉선을 만들어요.",
      S=>{const v=scope(S,"노란 선 · 내가 그린 높이","edge",24,0);v.B[0].samples=S.points;return v;},
      S=>[["찍은 점",S.points.length+" / 8",1]],
      S=>answer('<div class="picks">'+act("low","낮게")+act("mid","중간")+act("high","높게")+act("erase","지우기",1)+'</div>',S.points.length===8?"여덟 점을 이었어요. 지우고 다른 모양도 그려 보세요.":"기본 높이 1에서 시작해요. 높고 낮은 점을 번갈아 찍어 보세요.")),
    step("검파","겉선만 따라가면 소리가 돼요","수신기는 전류를 한쪽으로 흐르게 하고 빠른 떨림을 걸러요. 변조된 전파에서 소리 신호를 꺼내는 일을 <b>검파</b>라고 해요.",
      S=>scope(S,["받은 전파","봉우리를 이은 선","기준 높이를 뺀 소리"][S.detect],["","edge","out"][S.detect],24,.8),
      S=>[["단계",["수신","겉선","소리"][S.detect],1]],S=>answer(choice(S,"검파 순서","detect",["입력","겉선","출력"] ),["빠른 떨림 속에 소리가 숨어 있어요.","노란 위쪽 선이 천천히 오르내려요.","기준 높이 1을 빼니 중심선 양쪽으로 떨려요."][S.detect])),
    step("너무 크게","겉선이 접히는 곳을 찾아요","기본 진폭에 비해 높이를 얼마나 바꾸는지가 <b>변조도</b>예요. 100%를 넘기면 겉선을 읽는 검파기에서 소리가 찌그러져요.",
      S=>scope(S,"노랑 · 검파기가 읽는 높이","fold",24,S.deep/100),S=>[["최소 계수",(1-S.deep/100).toFixed(1),1]],
      S=>answer(slider(S,"변조도","deep",50,150,10,"%"),S.deep>100?"계수가 음수인 곳에서 빨간 선과 노란 선이 갈라져요.":S.deep===100?"가장 낮은 곳에서 진폭이 딱 0이 돼요.":"겉선이 접히지 않아 원래 모양을 따라가요.")),
    step("목소리 실험","불꽃 대신 이어지는 파동을 써요","페센든은 끊이지 않는 전파에 소리를 싣는 실험을 했어요. 목소리와 음악을 먼 곳까지 보내려는 시도였어요.",
      S=>bench([unit("person","말하는 사람"),mast("송신소"),radio(S.voice?"목소리":"부호",S.voice)],true,190),
      S=>[["방식",S.voice?"음성":"전신",1]],S=>answer(choice(S,"보내는 방식","voice",["전신","음성"]),S.voice?"마이크의 전기 신호로 전파의 진폭을 바꿔요.":"부호로 바꿔 짧고 길게 끊어 보내요."),
      "1906년 성탄 전야에 음악과 낭독을 방송했다는 회고가 있어요. 이를 최초의 방송으로 볼지는 의견이 갈려요."),
    step("같은 소리","방송 자리를 바꿔도 될까요?","같은 소리를 다른 반송파에 실어 보세요. 가로로 같은 시간 동안 파란 선이 떨리는 횟수와 노란 선의 굴곡을 비교해요.",
      S=>scope(S,"같은 시간에 소리는 두 주기","edge",3600/S.wave,.75),S=>[["반송파",freq(S),1]],
      S=>answer(slider(S,"파장","wave",150,450,30," m")+motion(),"파장은 "+S.wave+" m예요. 반송파가 달라져도 같은 겉선에서 같은 소리를 꺼내요."),"신호를 나누고 다시 꺼내는 원리는 signal에서 더 살펴봐요.")
  ],{low:S=>{if(S.points.length<8)S.points+="0";},mid:S=>{if(S.points.length<8)S.points+="1";},high:S=>{if(S.points.length<8)S.points+="2";},erase:S=>{S.points="";}});
  am.steps[1].auto=["run",16];
  am.steps[6].auto=["run",16];
  const chain=[mast("안테나"),coil,unit("rock","광석 검파기"),unit("ear","이어폰")];
  const voltage=S=>S.length/20, power=S=>voltage(S)**2;
  const crystal=lesson("crystal-radio","광석 라디오","전지 없이 이어폰에서 소리가 나는 까닭을 찾아요.","광석 라디오 검파기 이어폰 진공관 경성방송국",{built:1,air:1,length:10,boost:0,fans:3,program:0},[
    step("이어 만들기","전파가 지나는 길을 이어요","길을 따라 역을 지나듯 신호도 여러 부품을 거쳐요. 안테나 뒤에 부품을 하나씩 이어 보세요.",
      S=>bench(chain.slice(0,S.built),true,165),S=>[["이은 부품",S.built+" / 4",1]],
      S=>answer(act("build",S.built===4?"처음부터":chain[S.built].label+" 잇기"),["안테나가 전파를 받아요.","코일과 축전기로 방송을 골라요.","광석에 닿은 가는 철사가 전류를 한쪽으로 더 잘 흘려요.","이어폰이 소리 신호에 맞춰 공기를 떨게 해요."][S.built-1]),
      "신호가 지나는 순서만 그렸어요. 접지와 축전기 등 자세한 배선은 circuit에서 만나요."),
    step("전지 없이","이어폰을 움직이는 힘은요?","물레방아가 흐르는 물에서 힘을 얻듯 <b>광석 라디오</b>는 안테나가 받은 전파에서 에너지를 얻어요.",
      S=>bench([mast("송신소"),unit("rock","검파기"),unit("ear",S.air?"작은 소리":"조용함",{live:S.air})],S.air),
      S=>[["전지","없음",0],["방송",S.air?"켜짐":"꺼짐",1]],S=>answer(choice(S,"송신소","air",["끄기","켜기"]),S.air?"강한 방송을 받으면 민감한 이어폰에서 소리가 나요.":"다른 전파가 없다면 이어폰을 움직일 힘도 사라져요.")),
    step("선 길이","안테나를 길게 펴 봐요","파장보다 아주 짧은 안테나에서 받는 전압이 길이에 비례한다고 봐요. 이어폰의 저항이 같으면 전력은 전압의 제곱에 비례해요.",
      S=>bench([mast(S.length+" m",40+S.length*7),unit("ear","이어폰",{live:1}),unit("bar","전력",{h:5+150*power(S),m:"sun"})]),
      S=>[["전압",pct(voltage(S)),0],["전력",pct(power(S)),1]],
      S=>answer(slider(S,"안테나","length",2,20,2," m"),"20 m일 때의 "+pct(power(S))+"만큼 전력을 받아요. 전력이 작으면 소리도 대체로 작아요."),
      "파장 300 m에서 손실과 방향은 같다고 봤어요. 귀로 느끼는 크기는 전력과 같은 비율로 늘지 않아요."),
    step("진공관","작은 신호로 큰 전류를 다뤄요","수도꼭지를 조금 돌려 물줄기를 바꾸듯 <b>진공관</b>은 작은 신호로 전원에서 오는 전류를 조절해요. 이렇게 신호를 키우는 게 증폭이에요.",
      S=>bench([unit("rock","검파기"),unit("valve",S.boost?"전원 연결":"전원 꺼짐",{live:S.boost}),radio("스피커",S.boost)],S.boost),
      S=>[["증폭",S.boost?"작동":"멈춤",1]],S=>answer(choice(S,"진공관 전원","boost",["끄기","켜기"]),S.boost?"전원에서 힘을 얻어 스피커를 울려요.":"전원이 없으면 이 증폭기는 일하지 못해요.")),
    step("정기 방송","시간을 정해 방송을 시작해요","1920년 무렵 여러 곳에서 정해진 시간에 소식을 보내는 방송이 자리 잡기 시작했어요. 한 송신소에서 여러 집으로 같은 프로그램을 보냈어요.",
      S=>bench([unit("tower","방송국"),mast(S.program?"연주":"뉴스"),radio("가정")],true,210),S=>[["예시 편성",S.program?"저녁":"아침",1]],
      S=>answer(choice(S,"방송 시간","program",["아침","저녁"]),S.program?"주파수는 그대로인데 음악이 들려요.":"아침 소식을 같은 시간에 함께 들어요.")),
    step("경성방송국","1927년 경성에서 들린 방송","일제강점기인 1927년, 지금의 서울에 있던 <b>경성방송국</b>이 정규 방송을 시작했어요. 방송국을 구별하는 호출 부호는 JODK였어요.",
      ()=>bench([unit("tower","경성방송국"),mast("JODK"),radio("수신기"),unit("person","청취자")],true,166),badge("정규 방송","1927년")),
    step("함께 듣기","한 대 앞에 몇 명이 모일까요?","이어폰을 귀에 대던 때와 달리 스피커는 방 안에 소리를 퍼뜨려요. 방송 시간에 맞춰 가족과 이웃이 한곳에 모여 앉기도 했어요.",
      S=>bench([radio("라디오 한 대"),unit("crowd",S.fans+"명",{n:S.fans})],true,247),S=>[["라디오","1대",0],["듣는 사람",S.fans+"명",1]],
      S=>answer(slider(S,"모인 사람","fans",1,9,1,"명"),"듣는 사람이 "+S.fans+"명이어도 방송국은 같은 전파를 한 번 보내면 돼요."))
  ],{build:S=>{S.built=S.built%4+1;}});
  crystal.steps[4].legend=EX;
  return [hertz,marconi,tuning,am,crystal];
})();
