"use strict";

SIZE.music1Speaker=[54,68,94];
ART.music1Speaker=(w,d,h,o)=>{
  const ring=(z,r,color)=>pg(seq(40,i=>[w,d/2+r*Math.cos(i*Math.PI/20),z+r*Math.sin(i*Math.PI/20)]),color);
  return cube(0,0,0,w,d,h,MAT.navy)+onF(6,7,w-12,h-14,d,MAT.steel[2])
    +ring(71,12,"#162238")+ring(71,7,"#eee")+ring(31,26,"#162238")
    +ring(31,21,MAT[o.m||"acc"][1])+ring(31,10,MAT.steel[0]);
};
SIZE.music1Van=[118,60,86];
ART.music1Van=(w,d,h)=>{
  const wheel=x=>[13,6].map(r=>pg(seq(32,i=>[x+r*Math.cos(i*Math.PI/16),d,14+r*Math.sin(i*Math.PI/16)]),r===13?"#263653":"#fff")).join("");
  return cube(0,0,14,76,d,62,MAT.white)+cube(76,0,14,42,d,43,MAT.white)
    +onF(80,35,33,18,d,"#36547a")+onR(4,35,52,18,w,"#36547a")
    +onF(0,26,w,6,d,"#e45147")+onF(24,46,26,8,d,"#e45147")+onF(33,37,8,26,d,"#e45147")
    +cube(55,10,76,14,40,10,MAT.bad)+wheel(21)+wheel(95);
};
SIZE.music1Wall=[24,160,136];
ART.music1Wall=(w,d,h,o)=>{
  let s=cube(0,0,0,w,d,h,mat(o,"steel"));
  for(let i=1;i<6;i++) s+=line([[0,d,h*i/6],[w,d,h*i/6],[w,0,h*i/6]],"#ffffff99",2);
  if(o.soft) for(let j=0;j<10;j++) s+=cube(w,j*d/10,3,6,d/14,h-6,MAT.teal);
  return s;
};

const [DECIBEL,DOPPLER,ECHO,ROOM,SPECTRUM]=(()=>{
  const sin=u=>Math.sin(2*Math.PI*u), speed=340;
  const slide=(S,key,label,a,b,inc,u)=>range(label,key,S[key],a,b,inc,S[key]+u,a+u,b+u);
  const choose=(S,key,label,...opts)=>picks(label,key,opts,S[key]);
  const listen=()=>GAP+act("hear","▶ 짧게 듣기");
  const panel=(controls,note)=>ctl(controls)+(note?"<p>"+note+"</p>":"");
  const step=(n,h,b,c,scene,hud,r,legend=SIM)=>({n,h,b:"<p>"+b+"</p>",k:c?"직접 해보기":"개념",c,scene,hud,r,legend});
  const lesson=(id,title,sub,key,state,steps,hear,goals)=>({
    id,title,sub,key,legend:SIM,init:()=>({step:0,...state}),enter:mute,
    acts:{hear},goals:goals.map(i=>[steps[i].h,i]),steps,hud:S=>steps[S.step].hud(S)
  });
  // 각 성분은 [Hz, 상대 진폭, 시작 초, 길이, 60dB 감쇠 여부]예요.
  let ctx,bus;
  function mute(){ if(bus){bus.disconnect(); bus=null;} }
  function sound(notes){
    mute();
    if(typeof AudioContext==="undefined") return;
    try{
      ctx??=new AudioContext();
      if(ctx.state==="suspended") ctx.resume().catch(()=>{});
      bus=ctx.createGain();
      bus.gain.value=.035/Math.max(1.9,notes.reduce((v,n)=>v+Math.abs(n[1]),0));
      bus.connect(ctx.destination);
      for(const [hz,amp,delay=0,len=.65,decay=false] of notes){
        const t=ctx.currentTime+delay,osc=ctx.createOscillator(),g=ctx.createGain();
        osc.frequency.value=hz;
        g.gain.setValueAtTime(0,t);
        g.gain.linearRampToValueAtTime(amp,t+.012);
        if(decay) g.gain.exponentialRampToValueAtTime(amp*.001,t+.012+len);
        else g.gain.linearRampToValueAtTime(0,t+len);
        osc.connect(g); g.connect(bus); osc.start(t); osc.stop(t+len+.025);
      }
    }catch{mute();}
  }
  const speaker=(x,y=0,id="speaker")=>part("music1Speaker",id,x,y);
  const person=(x,y=0)=>part("person","ear",x,y);
  const wall=(x,soft=false)=>part("music1Wall","wall",x,0,{soft,m:soft?"teal":"steel"});
  const wire=(p,tone="acc")=>({p,tone,over:1});
  const graph=(fn,z=85,amp=62,tone="acc")=>wire(seq(401,i=>[-220+i*1.1,-59,z+amp*fn(i/400)]),tone);
  const board=(fn,extra=[])=>({B:[{id:"pn",x:-230,y:-70,z:0,w:460,d:10,h:170}],
    W:[graph(()=>0,85,1,"mute"),...extra,graph(fn)],V:[[-230,30,0],[230,-70,180]]});
  const columns=(values,names,unit)=>{
    const B=chart(values,{sp:165,w:78,unit,tone:i=>["acc","sun","teal"][i]});
    return {B,L:B.map((b,i)=>i%2?under(b,names[i]):above(b,names[i])),V:[[0,0,200]]};
  };

  const phase=S=>1+S.shiftIndex/2;
  more(KEEP["wave"],{init:{shiftIndex:1},acts:{hear:S=>sound([[S.f,S.step===6?1:Math.abs(Math.cos(Math.PI*phase(S)))]])},
    goals:[["주기와 반사파",1]],steps:[
    step("한 번의 시간","봉우리 사이를 재 봐요","그네가 한 번 왕복하듯 떨림이 한 번 되풀이되는 시간을 <b>주기</b>라고 해요. 그림은 10ms 동안의 소리예요.",
      S=>panel(slide(S,"f","진동수",110,880,10,"Hz")+listen(),"1초는 1,000ms예요. 1,000 ÷ "+S.f+" ≈ <b>"+(1000/S.f).toFixed(2)+"ms</b>예요."),
      S=>{const f=S.f/100;return board(u=>sin(u*f),[wire([.25,1.25].map(v=>[-220+440*v/f,-59,158]),"sun")]);},
      S=>[["노란 선 한 주기",(1000/S.f).toFixed(2)+"ms",1]]),
    step("벽에서 온 소리","두 물결이 만나면 어떻게 될까요?","벽에 부딪혀 돌아오는 소리를 <b>반사파</b>라고 해요. 한 자리에서 원래 소리와 같은 폭의 반사파를 더해 봐요.",
      S=>panel(choose(S,"shiftIndex","돌아온 소리가 늦는 만큼","한 주기","한 주기 반","두 주기")+listen(),
      S.shiftIndex===1?"봉우리와 골이 만나 이 자리에서는 소리가 사라져요.":"봉우리가 겹쳐서 떨림의 폭이 두 배가 돼요."),
      S=>({B:[speaker(-274),wall(270)],W:[graph(u=>sin(3*u),165,26),graph(u=>sin(3*u-phase(S)),98,26,"sun"),
        graph(u=>(sin(3*u)+sin(3*u-phase(S))),0,28)],V:[[220,0,-60],[-220,0,200]]}),
      S=>[["아래쪽 합친 폭",S.shiftIndex===1?"0배":"2배",1]],"실제 벽에서는 소리가 일부만 돌아와요. 듣는 자리를 옮겨도 두 소리의 시간 차가 달라져요.")
  ]});

  const db=(()=>{
    const loss=d=>20*Math.log10(d), total=S=>10*Math.log10(10**6+10**(S.other/10));
    function field(d){
      const a=speaker(-220),b=person(-70+36*d);
      return {B:[a,b],L:[above(a,"스피커"),under(b,d+"m")],W:[wire(seq(241,i=>[-190+(90+36*d)*i/240,0,35+30*sin(i/240*(d+2))/(1+d*i/240)]))],V:[[240,0,90]]};
    }
    return lesson("decibel","소리의 크기","거리와 소리의 세기를 바꿔 데시벨 눈금을 읽어요.","음압 세기 데시벨 거리 소음",
      {amp:2,power:1,delta:10,dist:2,other:60,protect:0,daily:1},[
      step("크고 작게","같은 음도 더 크게 울려요","북을 살짝 칠 때와 세게 칠 때를 떠올려 봐요. 같은 높이의 소리라도 공기 압력이 크게 오르내릴수록 더 크게 들려요.",
        S=>panel(slide(S,"amp","압력이 흔들리는 폭",1,5,1,"칸")+listen(),"폭을 바꿔도 1초에 400번 떠는 건 같아요."),
        S=>board(u=>S.amp/5*sin(4*u)),S=>[["진동수","400Hz",0],["폭",S.amp+"칸",1]]),
      step("눈금 읽기","곱셈을 덧셈으로 바꿔요","소리의 <b>세기</b>는 1초에 일정한 넓이를 지나는 소리 에너지예요. <b>데시벨(dB)</b>로 재면 세기가 열 배가 될 때마다 10씩 올라요.",
        S=>panel(pickN("기준과 견준 세기","power",[1,10,100],S.power,"배"),"0dB는 기준과 같은 세기예요. 소리가 아예 없다는 뜻은 아니에요."),
        S=>columns([1,S.power],["기준",S.power+"배"],2),S=>[["기준과 차이",10*Math.log10(S.power)+"dB",1]]),
      step("몇 배일까","30dB 차이는 열 배를 세 번","계단 한 칸을 10dB로 잡아 봐요. 한 칸 올라갈 때마다 앞의 세기에 10을 곱해요.",
        S=>panel(slide(S,"delta","올라간 눈금",0,40,10,"dB"),"처음 세기 1"+ " × 10".repeat(S.delta/10)+" = <b>"+num(10**(S.delta/10))+"배</b>예요."),
        S=>({B:chart(seq(5,i=>i+1),{sp:94,w:78,unit:38,tone:i=>i===S.delta/10?"sun":"steel"})}),
        S=>[["올라간 칸",S.delta/10+"칸",0],["세기",num(10**(S.delta/10))+"배",1]],"세기가 열 배여도 사람이 느끼는 크기가 열 배라는 뜻은 아니에요."),
      step("멀어지면","거리 두 배에 약 6dB 줄어요","풍선이 커지듯 소리가 퍼지면 같은 에너지가 더 넓은 곳에 나뉘어요. 사방이 트인 곳에서 작은 스피커 한 대를 생각해 봐요.",
        S=>panel(slide(S,"dist","스피커까지",1,8,1,"m")+listen(),"1m에서 70dB라면 여기서는 약 <b>"+(70-loss(S.dist)).toFixed(1)+"dB</b>예요. 재생음은 작게 줄였어요."),
        S=>field(S.dist),S=>[["1m와 견준 세기","1/"+S.dist**2,1],["줄어든 값",loss(S.dist).toFixed(1)+"dB",0]]),
      step("둘을 합치면","두 대면 눈금도 두 배일까요?","서로 다른 소리를 내는 기계 두 대가 있어요. 떨림이 서로 맞물리지 않을 때는 세기를 먼저 더하고 dB로 바꿔요.",
        S=>panel(slide(S,"other","둘째 기계",40,80,5,"dB"),"60dB인 첫째 기계와 합치면 약 <b>"+total(S).toFixed(1)+"dB</b>예요."),
        S=>columns([60,S.other,total(S)],["첫째","둘째","합친 dB"],2),S=>[["합친 눈금",total(S).toFixed(1)+"dB",1]]),
      step("귀 지키기","큰 소리에서 한 걸음 물러나요","공연장 스피커 바로 앞에서 음악이 너무 크게 들려요. 소리의 크기와 듣는 시간을 함께 줄일 방법을 찾아봐요.",
        S=>panel(choose(S,"protect","어떻게 할까요?","그대로","뒤로 이동","밖에서 쉬기"),["큰 소리를 오래 들으면 귀에 부담이 돼요.","스피커에서 멀어지면 직접 오는 소리가 약해져요.","조용한 곳에서 쉬면 큰 소리를 듣는 시간이 줄어요."][S.protect]),
        S=>S.protect===2?{B:[person(0),part("clock","break",-180,0)]}:field(S.protect?6:1),
        S=>[["살펴볼 것",["소리 크기","거리","듣는 시간"][S.protect],1]],null,EX),
      step("생활 소리","일상 소리를 한눈에 견줘요","가까운 속삭임과 대화, 시끄러운 거리의 소리를 예로 들었어요. 표에서 기준으로 삼을 소리를 골라 봐요.",
        S=>panel(choose(S,"daily","기준","속삭임","대화","거리"),"")+table(["소리","예시","기준과 차이"],["속삭임","대화","거리"].map((t,i)=>[t,[30,60,80][i]+"dB",([30,60,80][i]-[30,60,80][S.daily])+"dB"])),
        S=>({B:chart([30,60,80],{unit:2.5,sp:135,tone:i=>i===S.daily?"sun":"acc"})}),
        S=>[["노란 막대",[30,60,80][S.daily]+"dB",1]],"같은 대화도 재는 거리와 주변 소음에 따라 값이 달라요.",EX)
    ],S=>sound([[400,S.step===0?S.amp/5:1/S.dist]]),[0,1,3,4,5]);
  })();

  const dop=(()=>{
    const hz=v=>600*speed/(speed-v);
    const read=v=>num(hz(v))+"Hz";
    const radial=S=>S.step===3?-30*S.pos/Math.hypot(S.pos,10):
      S.step===4?S.drive:S.step===2?S.rate:30*(1-2*S.dir);
    function road(S){
      const v=radial(S),x=S.step===3?S.pos*2:v>=0?-120:120;
      const van=part("music1Van","van",x,0),ear=person(S.step===3?0:v>=0?240:-240,S.step===3?100:0);
      const B=[part("pad","road",0,0,{w:580,d:104,h:6}),{...van,z:6},ear];
      const W=seq(5,i=>{
        const r=40+i*36,cx=x-r*(S.step===3?30:Math.abs(v))/speed;
        return wire(seq(81,j=>[cx+r*sin(j/80),r*sin(j/80+.25),8]),i%2?"sun":"acc");
      });
      return {B,W,L:[above(van,"600Hz"),under(ear,read(v))],V:[[-340,0,120],[340,0,0]]};
    }
    const hud=S=>[["사이렌","600Hz",0],["들리는 음",read(radial(S)),1]];
    const dir=S=>choose(S,"dir","도로 옆에서","다가올 때","멀어질 때");
    return lesson("doppler","다가오면 높아지는 소리","구급차가 지나갈 때 사이렌의 높이가 바뀌는 까닭을 찾아요.","도플러 효과 파면 초음파 적색편이",
      {dir:0,rate:20,pos:-40,drive:30,bat:5,star:0},[
      step("구급차","사이렌 한 음이 둘로 들려요","구급차가 같은 음을 내며 달려요. 다가오면 높고 멀어지면 낮게 들리는 현상이 <b>도플러 효과</b>예요.",
        S=>panel(dir(S)+listen(),"차는 초속 30m로 달려요. 길가에 서서 듣는 음을 비교해 봐요."),road,hud),
      step("물결 간격","앞은 촘촘하고 뒤는 넓어요","달리며 물방울을 떨어뜨린다고 생각해 봐요. 소리의 같은 봉우리를 이은 면을 <b>파면</b>이라고 해요. 먼저 나온 원일수록 중심이 뒤에 있어요.",
        S=>panel(dir(S),S.dir?"차 뒤에서는 봉우리가 뜸하게 도착해요.":"차 앞에서는 다음 봉우리가 더 빨리 도착해요."),road,
        S=>[["파면 간격",((speed-radial(S))/6).toFixed(1)+"cm",1]],"원을 크게 벌려 그렸어요. 차가 움직여도 공기 속 소리의 빠르기는 그대로예요."),
      step("속도와 높이","한 번 떨 동안 얼마나 좁혀질까요?","차가 곧장 다가와요. 15℃ 근처 공기에서 소리는 초속 약 340m로 가요. 차가 더 빨리 올수록 앞쪽 파면 간격이 좁아져요.",
        S=>panel(slide(S,"rate","다가오는 속도",0,60,5,"m/s")+listen(),"600 × 340 ÷ (340 − "+S.rate+") ≈ <b>"+read(S.rate)+"</b>예요."),road,hud),
      step("스치는 순간","옆을 지날 때 음이 꺾여요","차가 바로 옆에 있을 때는 잠깐 동안 나와의 거리가 거의 그대로예요. 그 뒤로는 거리가 늘어나요.",
        S=>panel(slide(S,"pos","소리를 낸 위치",-80,80,5,"m")+listen(),S.pos===0?"바로 옆에서 낸 소리는 원래 높이예요.":S.pos<0?"아직 거리가 줄고 있어요.":"이제 거리가 늘고 있어요."),road,hud,
        "도로에서 10m 떨어져 들어요. 차가 소리를 낸 순간의 방향으로 속도를 나눠 계산했어요."),
      step("직접 운전","같은 속도로 오고 가 보세요","움직이지 않는 사람이 차가 지나갈 길 위에서 듣는다고 가정해요. 마이너스는 멀어지는 쪽이에요.",
        S=>panel(slide(S,"drive","다가오는 속도",-70,70,5,"m/s")+listen(),"원래 음과 약 "+num(Math.abs(hz(S.drive)-600))+"Hz 차이가 나요."),road,hud),
      step("박쥐","돌아온 소리에 속도가 담겨요","가만히 있는 박쥐가 40,000Hz의 <b>초음파</b>를 쏴요. 다가오는 벌레가 받는 소리도, 반사해서 돌려보내는 소리도 높아져요.",
        S=>panel(slide(S,"bat","벌레가 오는 속도",0,10,1,"m/s"),"두 번의 변화를 합치면 40,000 × (340 + "+S.bat+") ÷ (340 − "+S.bat+")예요."),
        S=>board(u=>sin(10*u*(340+S.bat)/(340-S.bat))*.45-.5,[graph(u=>sin(10*u),120,27,"sun")]),
        S=>[["위 · 보낸 음","40,000Hz",0],["아래 · 돌아온 음",num(40000*(340+S.bat)/(340-S.bat))+"Hz",1]]),
      step("별빛","별빛에도 움직임이 보여요","빛도 물결처럼 퍼져요. 별빛에서 특정 색의 선을 찾아 실험실에서 본 선과 견주면 별이 다가오는지 멀어지는지 짐작할 수 있어요.",
        S=>panel(choose(S,"star","별의 움직임","접근","정지","후퇴"),["파장이 짧아져 파란 쪽으로 옮겨요.","움직임에 따른 변화가 없어요.","파장이 길어져 빨간 쪽으로 옮겨요."][S.star]),
        S=>({B:[0,1].flatMap(i=>seq(13,j=>part("bar","band"+i+"_"+j,(j-6)*34,i*145-72,{w:33,d:74,h:14,m:j===6+i*(S.star-1)*2?"navy":j<4?"acc":j<7?"green":j<10?"sun":"bad"})))}),
        S=>[["뒤","실험실",0],["앞",["청색편이","변화 없음","적색편이"][S.star],1]],"우주 공간을 건너오는 건 빛이에요. 빛에는 소리와 다른 계산식을 써요.",EX)
    ],S=>sound([[hz(radial(S)),1]]),[0,1,2,3,6]);
  })();

  const echo=(()=>{
    const distance=S=>[S.far,S.time*.17,S.peak,S.near,34,S.place?136:8,[34,85,170][S.task]][S.step];
    const delay=S=>distance(S)/170;
    const strength=S=>S.step===4?[.85,.4,.15][S.fabric]:.55;
    function path(S){
      const x=S.step===6?170:40+distance(S)*1.1;
      const a=part(S.step===6?"monitor":"person","caller",-205,0),b=wall(x,S.step===4&&S.fabric>0);
      const B=[a,b],L=[under(a,S.step===6?"거리계":"나"),above(b,S.step===6?"목표물":num1(distance(S))+"m")];
      const W=[link(a,b,{off:-15,flow:go2(.6+delay(S),"acc")}),link(a,b,{off:15,back:true,flow:go2(.6+delay(S),"sun",strength(S)>.5?3:1)})];
      if(S.step===2||S.step===5&&S.place){
        for(let i=0;i<3;i++) B.push(prism("rock"+i,[[x-36,0],[x+12,160+30*i],[x+80,0]],{y:-175+i*48,t:48,tone:i===1?"dark":"thin"}));
      }
      if(S.step===5&&!S.place) B.push(part("bar","roof",-80,0,{w:310,d:160,h:14,m:"steel",z:148}));
      return {B,L,W,V:[[290,0,160]]};
    }
    const hud=S=>[["왕복 거리",num1(2*distance(S))+"m",0],["걸린 시간",num(delay(S)*1000)+"ms",1]];
    const pulses=S=>board(u=>{
      const pulse=t=>t<0?0:Math.exp(-t*25)*sin(65*t);
      return pulse(u-.06)+strength(S)*pulse(u-.06-delay(S)*2);
    });
    return lesson("echo","메아리와 울림","짧은 소리를 보내고 돌아오는 시간을 재서 벽까지 거리를 알아내요.","반사 메아리 흡음 초음파 왕복",
      {far:85,time:400,peak:170,near:5,fabric:0,place:0,task:1,guess:50},[
      step("왕복 시간","소리도 공처럼 튕겨 돌아와요","벽으로 보낸 소리가 돌아와 다시 들리면 <b>메아리</b>예요. 소리는 벽까지 거리의 두 배를 달려요.",
        S=>panel(slide(S,"far","벽까지",17,170,17,"m")+listen(),2*S.far+"m ÷ 340m/s = "+delay(S).toFixed(2)+"초예요."),path,hud,"공기 온도가 15℃ 근처일 때 음속을 약 340m/s로 잡았어요."),
      step("거리 재기","시간을 알면 거리를 찾아요","초시계를 거꾸로 써 볼까요? 1,000ms가 1초예요. 초로 바꾼 시간에 음속을 곱하고 반으로 나눠요.",
        S=>panel(slide(S,"time","돌아오기까지",100,1000,100,"ms"),"340 × "+(S.time/1000).toFixed(1)+" ÷ 2 = <b>"+num(distance(S))+"m</b>예요."),path,hud),
      step("산 메아리","야호가 끝나기 전에 돌아올까요?","절벽을 향해 0.6초 동안 외쳐요. 끝소리가 멎은 뒤에 첫소리가 돌아오려면 절벽은 얼마나 멀어야 할까요?",
        S=>panel(slide(S,"peak","절벽까지",34,170,17,"m"),S.peak>102?"외침이 끝나고 "+(delay(S)-.6).toFixed(1)+"초 뒤에 돌아와요.":S.peak===102?"외침이 끝나는 순간 돌아와요.":"아직 외치는 동안 첫소리가 돌아와요."),path,hud),
      step("겹친 울림","가까운 벽에서는 두 소리가 섞여요","손뼉처럼 짧은 소리를 내 봐요. 돌아오는 소리가 바짝 붙으면 둘을 따로 듣기 어려워요.",
        S=>panel(slide(S,"near","벽까지",1,51,1,"m")+listen(),"처음 소리에서 약 "+num(delay(S)*1000)+"ms 뒤에 두 번째 물결이 시작해요."),pulses,hud,"따로 들리는 정도는 소리의 길이와 크기에도 달려 있어요."),
      step("벽 덮기","두꺼운 천이 울림을 줄여요","스펀지가 물을 머금듯 재료가 소리 에너지 일부를 받아들여요. 이걸 <b>흡음</b>이라고 해요.",
        S=>panel(choose(S,"fabric","벽 표면","돌","커튼","흡음재")+listen(),"벽까지 거리는 같아요. 뒤쪽 물결의 폭을 비교해 보세요."),pulses,
        S=>[["돌아온 폭",pct(strength(S)),1],["시간","200ms",0]],"재료와 소리 높이에 따라 달라지는 반사를 단순하게 그렸어요.",EX),
      step("터널과 계곡","가까운 벽과 먼 절벽을 견줘요","터널 안에서는 여러 면에서 반사된 소리가 잇따라 와요. 넓은 계곡에서는 맞은편 절벽의 대답을 기다려야 해요.",
        S=>panel(choose(S,"place","장소","터널","계곡")+listen(),"첫 반사가 "+num(delay(S)*1000)+"ms 뒤에 와요. "+(S.place?"한 번만 돌려보내요.":"같은 간격으로 네 번 돌려보내요.")),path,hud),
      step("거리 맞히기","거리계의 빈칸을 채워요","거리계는 짧은 소리를 쏘고 돌아올 때까지 기다려요. 왕복 시간을 보고 목표물까지 거리를 맞혀 보세요.",
        S=>panel(choose(S,"task","목표물","가","나","다")+GAP+slide(S,"guess","내 예상",0,180,1,"m"),
          S.guess===distance(S)?"맞았어요! 왕복 거리의 절반이에요.":S.guess<distance(S)?"더 멀리 있어요.":"더 가까이 있어요."),path,
        S=>[["왕복 시간",delay(S).toFixed(1)+"초",1],["음속","340m/s",0]],"주차 센서도 이런 원리로 가까운 장애물을 찾아요. 그림의 거리는 고정했어요.")
    ],S=>sound([[750,1,0,.06],...seq(S.step===5&&!S.place?4:1,i=>[750,strength(S)**(i+1),delay(S)*(i+1),.06])]),[0,1,3,4,6]);
  })();

  const room=(()=>{
    // 한 변 a인 방의 사빈식. 등가 흡음 면적은 여섯 면 넓이 × 평균 흡음률.
    const side=S=>S.step===1?S.side:4;
    const alpha=S=>S.step===2?[.04,.2][S.cloth]:.15;
    const rt=S=>.161*side(S)/(6*alpha(S));
    const result=S=>[["부피",side(S)**3+"m³",0],["잔향 시간",rt(S).toFixed(2)+"초",1]];
    function hall(S){
      const size=S.step===1?125+10*S.side:220;
      const soft=S.step===2&&S.cloth||S.step===4&&S.layer;
      const a=speaker(-size+50,20),b=person(S.step===4?285:size-60,70);
      const B=[part("pad","floor",0,0,{w:size*2,d:300,h:8}),{...a,z:8},{...b,z:8},
        part("bar","rear",0,-140,{w:size*2,d:14,h:size*.59,m:soft?"teal":"steel"}),
        part("music1Wall","side",-size,0,{d:280,h:size*.59,soft,m:"steel"})];
      const W=[],L=[under(b,S.step===4?"옆방":"듣는 곳")];
      const source=[-size+77,20,47],ear=[b.x+17,70,47];
      if(S.step===4){
        B.push(part("music1Wall","divider",165,0,{w:S.layer?16:55,d:280,soft:S.layer,m:"card"}));
        W.push(wire([source,[155,0,45],[-50,115,30]],S.layer?"mute":"sun"),wire([source,ear],S.layer?"acc":"mute"));
      }else if(S.step===3){
        for(let j=-1;j<=1;j++){
          const x=j*118;
          const target=S.scatter?j*150:0;
          const tilt=50*Math.tan((Math.atan2(x-source[0],185-source[2])-Math.atan2(target-x,167))/2);
          B.push(rod("panel"+j,[x-50,185-tilt],[x+50,185+tilt],{width:9,y:-40,t:80,tone:"sun"}));
          W.push(wire([source,[x,0,185],[target,108,18]],j?"acc":"sun"));
        }
      }else if(S.step===6){
        const mid=-S.offset;
        B[1]={...speaker(mid,-65),z:8};
        B.push({...speaker(mid,105,"right"),z:8});
        B[2]={...person(165,20),z:8}; L[0]=under(B[2],"가운데 자리");
        W.push(...[-65,105].map(y=>wire([[mid,y,44],[165,20,44]])));
      }else{
        const hit=S.step===0?S.hit:0;
        W.push(wire([source,ear]),wire([source,[hit,-132,62],ear],soft?"mute":"sun"));
        if(soft) for(let i=0;i<12;i++) B.push(part("bar","fold"+i,-190+i*34,-118,{w:20,d:14,h:120,m:"teal"}));
        if(S.step===5){
          const x=[-120,0,120][S.seat];
          B.push(part("bar","seat",x,-78,{w:104,d:64,h:42,m:"violet"}),part("bar","back",x,-110,{w:104,d:15,h:86,m:"violet"}));
          W.push(wire([[-180,116,54],[180,116,54]],"mute"),
            wire(seq(161,i=>[-180+i*2.25,116,54+42*Math.cos(Math.PI*i/160)]),"acc"),
            wire([[x,-78,50],[x,116,54-42*Math.sin(Math.PI*x/360)]],"sun"));
        }
      }
      return {B,W,L};
    }
    return lesson("room","방 안의 소리","방 안에서 소리가 지나가는 길과 사라질 때까지 걸리는 시간을 살펴봐요.","잔향 시간 사빈 흡음 방음 반사 스피커",
      {hit:0,side:5,cloth:0,scatter:1,layer:0,seat:1,offset:90},[
      step("두 갈래 길","벽을 거친 소리는 늦게 와요","당구공이 벽을 맞고 꺾이듯 소리도 벽에서 튕겨요. 곧장 오는 길과 벽을 거치는 길을 비교해 봐요.",
        S=>panel(slide(S,"hit","벽에서 튕기는 지점",-100,100,10,"cm"),"벽에 작은 반사판을 옮겨 놓았어요. 노란 길은 꺾이기 때문에 더 길어요."),hall,
        S=>[["파란 길","직접음",0],["노란 길","반사음",1]],null,EX),
      step("방의 크기","울림이 몇 초나 남을까요?","소리를 끈 뒤 60dB 줄어들 때까지가 <b>잔향 시간</b>이에요. 정육면체 방의 한 변을 늘려 보세요.",
        S=>panel(slide(S,"side","한 변",3,12,1,"m")+listen(),"0.161 × 부피 ÷ 흡음 면적이에요. 평균 15%씩 흡수해 흡음 면적은 "+num1(6*S.side**2*.15)+"m²예요."),hall,result,"소리가 고루 퍼진다고 보는 사빈 공식이에요. 짧은 음에 울림이 줄어드는 속도를 적용했어요."),
      step("욕실 노래","타일 벽에서 목소리가 길게 남아요","딱딱한 타일은 소리를 많이 돌려보내요. 앞 음이 다음 음에 살짝 겹쳐 노랫소리가 풍성하게 들릴 수 있어요.",
        S=>panel(choose(S,"cloth","같은 크기의 방","타일","천을 넓게 걸기")+listen(),"평균 흡음률을 "+pct(alpha(S))+"로 잡으면 울림이 약 "+rt(S).toFixed(2)+"초 남아요."),hall,result,"흡음률은 비교를 위해 고른 예시예요. 울림이 너무 길면 가사가 흐려져요."),
      step("공연장","뒷자리까지 소리를 보내요","손거울로 빛을 보내듯 천장과 벽의 반사판으로 소리를 보내요. 여러 곳으로 나눠 보내면 더 많은 자리에 닿아요.",
        S=>panel(choose(S,"scatter","반사판이 향하는 곳","한곳","여러 곳"),"반사판에서 바닥으로 내려가는 세 갈래 길의 끝을 보세요."),hall,
        S=>[["도착 지점",S.scatter?"세 곳":"한 곳",1]],"방향을 보여 주는 그림이에요. 실제 공연장은 좌석별로 소리가 도착하는 시간도 살펴요.",EX),
      step("옆방 소리","밖으로 새는 소리도 줄어들까요?","<b>방음</b>은 옆방으로 전해지는 소리를 줄이는 일이에요. 방 안에서 튕겨 나오는 소리를 줄이는 흡음과 구분해요.",
        S=>panel(choose(S,"layer","무엇을 바꿀까요?","두꺼운 벽","얇은 벽에 흡음재"),S.layer?"안쪽 울림을 줄여도 얇은 벽을 통해 소리가 샐 수 있어요.":"무겁고 틈 없는 벽은 소리가 건너가는 걸 줄여요."),hall,
        S=>[["주된 목적",S.layer?"흡음":"방음",1]],null,EX),
      step("소파 놓기","같은 방에도 조용한 자리가 있어요","서로 마주 오는 물결이 겹치면 한 음이 유난히 큰 곳과 약한 곳이 생겨요. 소파를 옮겨 앉을 곳을 골라 봐요.",
        S=>panel(choose(S,"seat","소파 위치","왼쪽","가운데","오른쪽"),S.seat===1?"곡선이 중심선을 지나요. 이 음의 떨림이 서로 지워지는 자리예요.":"곡선이 중심선에서 멀어요. 이 음이 강한 자리예요."),hall,
        S=>[["상대 음압",pct(Math.abs(Math.sin((S.seat-1)*Math.PI/3))),1]],"좌우로 한 음만 울리는 모형이에요. 음높이가 달라지면 약한 곳도 바뀌어요."),
      step("두 스피커","양쪽 소리가 함께 도착하게 해요","두 스피커에서 내 자리까지 거리를 같게 맞춰 보세요. 같은 순간에 낸 소리가 함께 도착해요.",
        S=>panel(slide(S,"offset","스피커 줄을 왼쪽으로",0,160,10,"cm"),"두 길은 각각 약 "+num(Math.hypot(165+S.offset,85))+"cm예요. 더 멀리 놓으면 함께 늦어져요."),hall,
        S=>[["직접음 도착",(Math.hypot(165+S.offset,85)/34).toFixed(1)+"ms",1]])
    ],S=>sound([[440,1,0,rt(S),true]]),[0,1,3,4,6]);
  })();

  const spectrum=(()=>{
    const random=rng(24),noise=seq(24,()=>.12+.62*random());
    function levels(S){
      switch(S.step){
        case 0:return [1,S.mix/10];
        case 1:return [1,2,3,4].map(i=>i===S.bin+1?1:0);
        case 2:return [[1,.18,.05,.02],[1,.65,.45,.3]][S.kind].map((v,i)=>i?v*S.bright/5:v);
        case 3:return [1,.5,.36,.25,.2].slice(0,S.count);
        case 4:return S.noise?noise:[1,...seq(23,()=>0)];
        case 5:return [1];
        default:return [[.2,.9,.4,.1],[.8,.3,.2,.1],[.1,.2,.35,.85]][S.sample];
      }
    }
    const freq=(S,i)=>S.step===5?[12,440,24000][S.band]:S.step===4?220+i*73:220*(i+1);
    function plot(S){
      const a=levels(S),n=a.length,sp=400/n;
      const B=a.map((v,i)=>part("bar","bar"+i,-200+sp*(i+.5),76,{w:Math.min(74,sp*.74),d:42,h:Math.max(2,v*92),m:v===0?"steel":i===argmax(a)?"sun":"acc"}));
      const norm=Math.max(1,a.reduce((t,v)=>t+v,0));
      const wave=u=>a.reduce((t,v,i)=>t+v*sin(freq(S,i)*u*.01),0)/norm;
      return {B:[{id:"pn",x:-230,y:-70,z:104,w:460,d:10,h:142},...B],
        W:[graph(wave,175,62)],L:n<=4?B.map((b,i)=>under(b,freq(S,i)+"Hz",{dy:64})):[],
        V:[[-230,110,0],[230,-70,250]]};
    }
    const hud=S=>[["가장 큰 성분",num(freq(S,argmax(levels(S))))+"Hz",1],["성분 수",levels(S).filter(Boolean).length+"개",0]];
    return lesson("spectrum","소리를 성분으로 나누기","한 줄의 파형을 주파수별 막대로 펼쳐 읽어요.","주파수 스펙트럼 음색 배음 잡음 가청 범위",
      {mix:5,bin:1,kind:0,bright:4,count:3,noise:1,band:1,sample:0},[
      step("합친 파형","두 물결이 한 줄이 돼요","두 색을 섞듯 220Hz에 440Hz를 섞어요. 같은 순간에 두 물결이 위아래로 움직인 값을 더하면 뒤쪽의 <b>파형</b>이 돼요.",
        S=>panel(slide(S,"mix","440Hz의 상대 크기",0,10,1,"칸")+listen(),"220Hz는 10칸으로 고정했어요. 뒤쪽은 0.01초 동안의 모양이에요."),plot,hud),
      step("막대 읽기","오른쪽일수록 높은 소리예요","소리에 어떤 진동수가 얼마나 들어 있는지 펼친 그림이 <b>스펙트럼</b>이에요. 여기서는 막대 높이가 떨림의 폭이에요.",
        S=>panel(choose(S,"bin","한 성분만 켜기","220","440","660","880")+listen(),"같은 시간에 "+((S.bin+1)*2.2).toFixed(1)+"번 떨어요. 꺼진 자리에는 받침만 남아요."),plot,hud),
      step("악기 섞기","같은 높이로 다른 빛깔을 만들어요","피리와 활로 켠 줄의 소리를 흉내 내 봐요. 기본음은 그대로 두고 위쪽 성분을 함께 키우거나 줄여 보세요.",
        S=>panel(choose(S,"kind","출발 소리","피리처럼","현악기처럼")+GAP+slide(S,"bright","높은 성분",0,5,1,"칸")+listen(),S.bright?"뒤의 굴곡과 앞의 막대를 함께 보세요.":"기본음 하나만 남았어요."),plot,hud,"악기마다 다른 성분 비율을 단순하게 정했어요.",EX),
      step("배음 찾기","기본음의 몇 배일까요?","기본음의 정수 배로 떠는 성분을 <b>배음</b>이라고 해요. 기본음을 첫째로 세고 높은 성분을 하나씩 더해 봐요.",
        S=>panel(slide(S,"count","몇 배까지",1,5,1,"배")+listen(),"맨 오른쪽은 220 × "+S.count+" = "+220*S.count+"Hz예요."),plot,hud),
      step("잡음","바람 소리는 왜 한 음으로 안 들릴까요?","바람이 스치는 소리에는 여러 높이가 넓게 섞여 있어요. 수많은 성분이 불규칙하게 섞인 <b>잡음</b>을 적은 수의 막대로 흉내 내요.",
        S=>panel(choose(S,"noise","비교하기","한 음","여러 성분")+listen(),S.noise?"24개 성분의 폭을 제각각 정했어요.":"한 막대만 남아 파형이 매끈해졌어요."),plot,hud,null,EX),
      step("듣는 범위","떨려도 들리지 않을 수 있어요","젊은 사람이 들을 수 있는 범위는 대략 20Hz에서 20,000Hz예요. 더 낮은 소리는 초저주파, 더 높은 소리는 초음파라고 해요.",
        S=>panel(choose(S,"band","진동수 고르기","12Hz","440Hz","24,000Hz"),["너무 느린 떨림이에요.","보통 들을 수 있는 높이예요.","너무 빠른 떨림이에요."][S.band]+" 그림으로만 비교해요."),
        S=>columns([1,1,1].map((v,i)=>i===S.band?150:18),["초저주파","가청음","초음파"],1),
        S=>[["고른 진동수",num(freq(S,0))+"Hz",1]],"사람마다 들을 수 있는 범위가 달라요. 특히 높은 쪽의 한계는 나이에 따라 달라져요."),
      step("분석 앱","녹음에서 가장 큰 성분을 찾아요","분석 앱은 녹음한 소리를 짧게 잘라 성분별 크기를 구해요. 세 녹음 예시에서 가장 높은 막대를 찾아보세요.",
        S=>panel(choose(S,"sample","녹음 예시","가","나","다")+listen(),"왼쪽에서 "+["첫","두","세","네"][argmax(levels(S))]+" 번째 막대가 가장 커요. 이 성분이 기본음과 같을 필요는 없어요."),plot,hud,
        "소리를 숫자로 바꾸는 과정은 신호 앱에서 배워요.",EX)
    ],S=>sound(levels(S).map((v,i)=>[freq(S,i),v])),[0,1,3,4,6]);
  })();
  return [db,dop,echo,room,spectrum];
})();
