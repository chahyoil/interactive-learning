"use strict";

// 앞면에 타원과 테두리를 겹쳐 장비의 구멍과 단면을 그려요.
const [MRISEQ,DOPPLERUS,ENDOSCOPE,COMPARE_]=(()=>{
  const oval=(x,y,z,a,b,c)=>pg(seq(48,i=>[x+a*Math.cos(i*Math.PI/24),y,z+b*Math.sin(i*Math.PI/24)]),c,NOL);
  SIZE.medical2Scan=[150,110,160];
  ART.medical2Scan=(w,d,h,o)=>{
    const c=w/2, f=d*.68;
    if(o.kind===0) return cube(0,0,0,w,d,10,MAT.steel)+cube(10,8,10,17,18,h-10,MAT.navy)+cube(10,8,h-18,c,34,18,MAT.white)+cube(c-16,18,h-40,44,40,32,MAT.teal)+pg([[c,40,h-40],[c-40,72,11],[c+40,72,11]],"rgba(250,186,42,.36)",NOL)+cube(25,28,10,100,65,6,MAT.navy);
    if(o.kind===3){
      const a=(o.deg??60)*Math.PI/180, dx=Math.cos(a), dz=Math.sin(a);
      const beam=t=>[c+24-t*dx,d,28+t*dz], [X,,Z]=beam(67);
      let s=cube(0,0,0,w,d,46,MAT.card)+onF(0,15,w,26,d,"#983a58");
      for(let i=0;i<6;i++) s+=oval(13+24*i,d,28,8,5,"#ed8990");
      s+=line([beam(67),beam(0)],"#ffe383",4);
      return s+line([beam(102),[6,d,142],[48,d,150]],"#384560",5)+line([beam(67),beam(102)],"#45526b",24)+line([beam(67),beam(102)],"#dbe7f2",17)+oval(X,d,Z,10,9,"#39bab1");
    }
    let s=cube(0,0,0,w,f,h,MAT.white)+cube(0,0,0,w,f,12,MAT.steel);
    for(const [r,col] of [[68,o.kind===1?"#6599aa":"#5169bf"],[58,"#bdccde"],[47,"#192944"]]) s+=oval(c,f,84,r,r,col);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4+(o.turn||0);
      s+=oval(c+63*Math.cos(a),f,84+63*Math.sin(a),4,4,i%2?"#fff":"#ffd15b");
    }
    if(o.field){
      const [u,v]=P(c,f,84);
      s+='<g transform="translate('+u+' '+v+')"><g>'+
        (calm.matches?'':'<animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="'+3/o.field+'s" repeatCount="indefinite"/>')+
        '<path d="M0 23V-23M-7 -14L0 -23L7 -14" style="stroke:#ffe388;fill:none;stroke-width:5;stroke-linecap:round"/></g></g>';
    }
    return s+cube(c-18,f,0,36,d-f,46,MAT.steel)+cube(c-36,f,46,72,d-f,9,MAT.white)+cube(c-30,f,55,60,d-f,6,MAT.teal);
  };
  SIZE.medical2View=[172,54,155];
  ART.medical2View=(w,d,h,o)=>{
    let s=ART.monitor(w,d,h,{}),Y=d*.55;
    const spot=(x,z,a,b,col)=>oval(w*x,Y,h*z,w*a,h*b,col);
    if(o.flowColor){
      const vessel=seq(21,i=>[w*(.1+.04*i),Y,h*(.59+.08*Math.sin(i*Math.PI/10))]);
      return s+line(vessel,"#9caab8",30)+line(vessel,o.flowColor==="빨강"?"#ef4444":"#3282ff",20);
    }
    if(o.gut){
      for(let i=0;i<6;i++) s+=spot(.5+i*.014,.59,.35-i*.05,.33-i*.049,["#a84253","#ffb194","#dc796c","#f6a68c","#bd5c58","#5d2539"][i]);
      return s+spot(.34,.69,.052,.039,"#fff4da")+spot(.39,.73,.018,.017,"white");
    }
    const gray=v=>"rgb("+Array(3).fill(Math.round(24+225*v)).join(",")+")";
    for(let i=0;i<=(o.blur||0);i++){
      const x=.5+(i-(o.blur||0)/2)*.045;
      s+='<g opacity="'+(i?.35:1)+'">'+spot(x,.59,.32,.32,gray(o.fat))+spot(x,.59,.26,.26,"#697381")+spot(x-.08,.59,.055,.13,gray(o.water))+spot(x+.08,.59,.055,.13,gray(o.water))+"</g>";
    }
    return s;
  };
  SIZE.medical2Scope=[300,80,185];
  ART.medical2Scope=(w,d,h,o)=>{
    const tip=95+o.bend*48, path=seq(41,i=>[44+i*5,45,95-42*Math.sin(i*Math.PI/40)+(tip-95)*(i/40)**3]);
    let s=line(path,"#23304b",35)+line(path,"#526680",28);
    for(let j=-1;j<=1;j++) s+=line(path.map(([x,y,z])=>[x,y,z+j*6]),o.light?"#ffe579":"#96a6bb",3);
    s+=cube(10,20,52,46,44,106,MAT.navy)+cube(16,22,147,34,40,18,MAT.teal)+oval(33,64,116,16,16,"#cfdeec")+oval(33,64,116,9,9,"#566683");
    for(const [r,col] of [[37,"#263650"],[32,"#c6d6e4"]]) s+=oval(245,55,tip,r,r,col);
    s+=oval(236,55,tip+7,14,14,"#162138")+oval(233,55,tip+10,6,6,"#70bcec")+oval(258,55,tip-10,9,9,"#182743");
    for(const j of [-1,1]) s+=oval(245+j*15,55,tip+j*19,6,6,o.light?"#fff7ae":"#75839a");
    if(o.tool) s+=line([[258,55,tip-10],[281,75,tip-25]],"#718298",9)+line([[295,78,tip-21],[281,75,tip-25],[290,78,tip-38]],"#becad8",5);
    return s;
  };
  const scan=(kind,x=-130,extra={})=>part("medical2Scan","scan"+kind,x,0,{kind,...extra});
  const pair=(a,b,left,right,flow)=>({B:[a,b],L:[under(a,left),above(b,right)],W:flow?[link(a,b,{flow,z:38})]:[]});
  const choice=(S,label,key,names,notes)=>ctl(picks(label,key,names,S[key]))+"<p>"+notes[S[key]]+"</p>";
  const step=(n,h,b,c,r,scene,hud)=>({n,h,b:"<p>"+b+"</p>",c,r,scene,hud,k:c?"직접 해보기":"개념"});
  const lesson=(id,title,sub,key,state,steps,goals,legend=EX,acts={})=>({
    id,title,sub,key,legend,real:"실제로는",init:()=>({step:0,...state}),enter:()=>{},acts,steps,goals,hud:S=>steps[S.step].hud(S)
  });

  more(KEEP.mri,{init:{field:1.5},goals:[["공명에 맞는 전파 고르기",0]],steps:[
    step("전파 맞추기","같은 전파를 다시 써도 될까요?","라디오의 주파수를 맞추듯 수소에 맞는 전파를 골라요. 전파를 63.87 MHz로 고정하고 자석을 바꿔 보세요.",
      S=>ctl(pickN("자석 세기","field",[1,1.5,3],S.field," T"))+"<p>42.58 × "+S.field+" = <b>"+(42.58*S.field).toFixed(2)+" MHz</b>. "+(S.field===1.5?"주파수가 맞아 신호가 커져요.":"전파가 공명 주파수보다 "+(S.field<1.5?"높아요.":"낮아요."))+"</p>",
      "자기장 세기의 단위는 테슬라(T)예요. 화살표는 수소 자석이 도는 빠르기를 크게 늦춰 보여 줘요.",
      S=>pair(scan(2,-140,{field:S.field}),part("monitor","rf",140,0,{data:seq(65,i=>.5+(S.field===1.5?.43:.02)*Math.sin(i*.6)*Math.exp(-i/50))}),S.field+" T","수신 신호",go2(2,"sun",S.field===1.5?5:1)),
      S=>[["공명",(42.58*S.field).toFixed(2)+" MHz",1]])
  ]});
  const depth=t=>1540*t/20000;
  more(KEEP.ultrasound,{init:{echoTime:80},goals:[["두 경계 사이 거리 재기",0]],steps:[
    step("두 메아리","두 벽 사이는 얼마나 멀까요?","복도에서 앞문과 뒷문이 따로 울려요. 첫 메아리는 40 μs에 왔어요. 두 번째가 온 시간을 바꿔 보세요.",
      S=>ctl(range("두 번째 시간","echoTime",S.echoTime,50,140,10,S.echoTime+" μs","50","140"))+"<p>시간 차는 "+(S.echoTime-40)+" μs예요. 1540 m/s에 이 차이를 초로 바꿔 곱하고 2로 나누면 <b>"+depth(S.echoTime-40).toFixed(2)+" cm</b>예요.</p>",
      "1 μs는 백만 분의 1초예요. 같은 길을 따라 두 경계까지 소리 속도가 일정하다고 봤어요.",
      S=>{const B=[0,40,S.echoTime].map((t,i)=>({id:"wall"+i,x:-260+t*3.6,y:-42,z:0,w:i?8:38,d:84,h:i?104:68,tone:["dark","acc","sun"][i]}));
        return {B,L:[under(B[0],"탐촉자"),above(B[1],"앞벽"),under(B[2],"뒷벽")],W:[{p:[[-222,0,32],[B[2].x,0,32],[-222,0,45]],flow:go2(2),over:1}],V:[[260,0,100]]};},
      S=>[["앞벽","3.08 cm",0],["뒷벽",depth(S.echoTime).toFixed(2)+" cm",1]])
  ]});

  // 단순 스핀 에코 모형. 두 조직의 수소 밀도는 같다고 봐요.
  const signal=(tr,te,t1,t2)=>(1-Math.exp(-tr/t1))*Math.exp(-te/t2);
  const view=(tr,te,blur=0)=>part("medical2View","slice",137,0,{fat:signal(tr,te,260,80),water:signal(tr,te,2500,500),blur});
  const timing=[[500,12],[3500,120]], count=S=>S.lines*2;
  const clockPart=(t,x=125)=>part("clock","timer",x,0,{t,h:120});
  const M=lesson("mriseq","밝고 어두운 그림","같은 단면에서 물과 지방의 밝기를 바꿔 봐요.","MRI T1 T2 반복 시간 소음 금속",
    {tr:500,mode:0,lines:64,motion:0,rhythm:0,metal:0},[
    step("두 시계","회복과 사라짐을 따로 재요","모래시계 두 개를 함께 뒤집어 봐요. 수소가 자석 방향으로 다시 서는 빠르기는 <b>T1</b>, 옆으로 돌던 박자가 흩어지는 빠르기는 <b>T2</b>로 나타내요.",null,
      "T1이 짧으면 빨리 회복해요. T2가 길면 옆 방향 신호가 오래 남아요. 두 시계는 서로 다른 변화를 뜻해요.",
      ()=>pair(clockPart(.73,-120),part("clock","fade",120,0,{t:.24,h:120}),"T1 회복","T2 감소"),()=>[["비교","두 시간",1]]),
    step("다시 쏠 때","얼마나 기다렸다 다시 쏠까요?","전파를 쏘고 다음 전파까지 기다리는 간격을 <b>반복 시간</b>이라고 해요. 지방과 물이 얼마나 회복하는지 살펴봐요.",
      S=>ctl(range("반복 시간","tr",S.tr,100,4000,100,S.tr+" ms","짧게","길게"))+"<p>지방은 "+pct(1-Math.exp(-S.tr/260))+", 물은 "+pct(1-Math.exp(-S.tr/2500))+" 회복했어요. 바깥 띠가 지방, 가운데 두 곳이 물이에요.</p>",
      "메아리를 읽는 시간은 12 ms로 뒀어요. 밝기에는 회복한 양과 읽을 때까지 남은 신호가 함께 영향을 줘요.",
      S=>pair(clockPart(S.tr/4100,-135),view(S.tr,12),"반복 간격","같은 단면",go2(S.tr/1200+.6)),S=>[["반복",S.tr+" ms",1]]),
    step("밝기 바꾸기","같은 물이 하얗게 보일까요?","사진의 노출을 바꾸듯 전파를 반복하는 간격과 메아리를 읽는 때를 바꿔요. 어느 쪽에서 가운데 물이 밝을까요?",
      S=>choice(S,"강조할 차이","mode",["T1","T2"],["빨리 다시 쏘고 일찍 읽어요. 바깥 지방이 더 밝아요.","충분히 기다려 다시 쏘고 늦게 읽어요. 물이 더 밝아요."]),
      "두 조직의 수소 양이 같은 모형이에요. 실제 영상의 밝기는 촬영 방식에 따라 달라져요.",
      S=>pair(scan(2),view(...timing[S.mode]),"같은 자리",S.mode?"T2 강조":"T1 강조",go2()),S=>[["반복",timing[S.mode][0]+" ms",0],["읽기",timing[S.mode][1]+" ms",1]]),
    step("한 줄씩","한 장인데 왜 오래 걸릴까요?","베를 짜듯 한 번에 자료 한 줄씩 모은다고 해 봐요. 한 줄에 2초가 걸리면 몇 초가 필요할까요?",
      S=>ctl(pickN("자료 줄 수","lines",[32,64,128],S.lines,"줄"))+"<p>"+S.lines+" × 2초 = <b>"+count(S)+"초</b>예요. 줄을 두 배로 늘리면 시간도 두 배예요.</p>",
      "자료 한 줄이 사진 한 줄과 바로 맞아떨어지지는 않아요. 여러 줄을 한꺼번에 읽는 방식도 있어요.",
      S=>pair(scan(2),clockPart(count(S)/260),"자료 수집","걸린 시간",go2(2,"sun",S.lines/16)),S=>[["시간",count(S)+"초",1]]),
    step("움직임","도중에 자리가 달라지면요?","사진 여러 장이 어긋나 겹치면 가장자리가 번져요. 자료를 모으는 동안 몸이 움직인 모습을 흉내 내 봐요.",
      S=>choice(S,"움직임","motion",["가만히","조금","크게"],["두 물주머니의 테두리가 뚜렷해요.","경계 옆에 옅은 자국이 생겨요.","여러 겹으로 번져 경계가 흐려져요."]),
      "실제 영상에는 반복되는 잔상이 생길 수도 있어요. 검사 중 불편하면 의료진에게 알려요.",
      S=>pair(scan(2),view(3500,120,S.motion*2),"자료 수집","겹친 모습"),S=>[["움직임",["없음","작음","큼"][S.motion],1]]),
    step("두드리는 소리","왜 쿵쿵 소리가 날까요?","스피커가 떨리듯 강한 자석 속에서 <b>기울기 코일</b>에 흐르는 전류가 바뀌면 코일이 힘을 받아 떨려요.",
      S=>choice(S,"전류 변화","rhythm",["뜸하게","자주"],["떨림 사이의 간격이 길어요.","같은 시간에 떨림이 더 자주 생겨요."]),
      "소리 크기는 촬영 방식마다 달라요. 의료진이 제공하는 귀마개나 귀덮개를 안내에 따라 착용해요.",
      S=>pair(scan(2,-130,{turn:S.rhythm*.4}),part("monitor","sound",120,0,{data:seq(91,i=>.5+.42*Math.sin(i*2)*Math.exp(-(i%(S.rhythm?15:45))/5))}),"코일","떨림",go2(S.rhythm?.7:2)),S=>[["발생 원인","코일 진동",1]]),
    step("들어가기 전","금속은 먼저 확인해요","촬영 소리가 멈춰도 강한 자기장이 남아 있을 수 있어요. <b>안전 확인 전에는 금속 물건을 검사실에 가져가면 안 돼요.</b>",
      S=>choice(S,"확인할 것","metal",["철 가위","몸속 기기","금속 조각"],["가위가 날아갈 수 있어요. 검사실 밖에 둬요.","기기 종류와 모델을 미리 알려요. 의료진이 사용 조건을 확인해요.","예전에 눈에 쇳가루가 튄 일도 들어가기 전에 알려요."]),
      "끌리는 힘 외에 열이나 기기 오작동도 문제예요. 스스로 안전하다고 판단하지 않아요.",
      S=>pair(part(S.metal===0?"safe":S.metal===1?"chip":"person","check"+S.metal,-140,0,{m:"bad"}),scan(2,130),["밖에 보관","기기 확인","이력 확인"][S.metal],"MRI 검사실"),()=>[["입실 전","의료진 확인",1]])
  ],[["두 시간 구별하기",0],["밝기 조절하기",2],["시간과 움직임",4],["소음과 금속 주의",6]],SIM);

  const shift=(v,a=0)=>Math.round(2*2e6*v*Math.cos(a*Math.PI/180)/1540);
  const hz=f=>(f>0?"+":"")+f+" Hz";
  const waves=(v,a=0,col,beat=false)=>{
    const f=shift(v,a), probe=scan(3,-135,{deg:a}), screen=part("monitor","wave",130,0,{
      w:176,h:142,st:f<0?"busy":"ok",data:seq(121,i=>.5+.42*Math.sin(i*f/18000)*(beat?.55+.45*Math.cos(i*.13):1))});
    const out=pair(probe,col?part("medical2View","map",130,0,{flowColor:col}):screen,"탐촉자",col||hz(f),go2(1.4));
    if(v) out.W.push({p:[[-196,56,28],[-74,56,28]],over:1,flow:{...go2(1/Math.abs(v),"sun",3),rev:v>0}});
    return out;
  };
  let audio;
  const listen=S=>{
    try{
      audio??=new AudioContext();
      audio.resume().catch(()=>{S.error=1;});
      const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime;
      osc.frequency.value=shift(S.speed);
      gain.gain.setValueAtTime(0,t);
      gain.gain.linearRampToValueAtTime(.045,t+.04);
      gain.gain.linearRampToValueAtTime(0,t+.75);
      osc.connect(gain).connect(audio.destination);
      osc.start(t);osc.stop(t+.76);
    }catch{S.error=1;}
  };
  const D=lesson("dopplerus","흐름과 움직임 보기","피가 움직이면 메아리의 높이도 달라져요.","도플러 주파수 혈류 각도 초음파",
    {dir:0,delta:1000,side:0,angle:30,organ:0,span:1,speed:.3},[
    step("다가오는 소리","기차가 지나갈 때처럼 들어 봐요","다가오던 기차가 지나가면 경적이 낮아져요. 움직이는 피에서 돌아온 소리와 보낸 소리의 주파수 차이를 <b>도플러 이동</b>이라고 해요.",
      S=>choice(S,"탐촉자에서 본 움직임","dir",["다가옴","멈춤","멀어짐"],["메아리가 높아져 차이가 양수예요.","높이가 같아 차이가 없어요.","메아리가 낮아져 차이가 음수예요."]),
      "오른쪽은 차이에 해당하는 파동이에요. 신호에서 주파수를 가려내는 방법은 신호 처리 앱(signal)에서 만나요.",
      S=>waves((1-S.dir)*.5),S=>[["이동",hz(shift((1-S.dir)*.5)),1]]),
    step("속도 찾기","높이 차이로 속도를 거꾸로 구해요","피가 정면으로 다가와요. 보낸 주파수가 200만 Hz라면 속도는 <b>주파수 차 × 1540 ÷ 400만</b>이에요.",
      S=>ctl(range("주파수 차","delta",S.delta,200,2000,200,S.delta+" Hz","200","2000"))+"<p>"+S.delta+" × 1540 ÷ 400만 = <b>"+(S.delta*1540/4e6).toFixed(3)+" m/s</b>예요.</p>",
      "소리 속도를 1540 m/s로 봐요. 피가 소리를 받을 때와 돌려보낼 때 두 번 바뀌어서 분모에 2를 곱했어요.",
      S=>waves(S.delta*1540/4e6),S=>[["속도",(S.delta*1540/4e6).toFixed(3)+" m/s",1]]),
    step("색 지도","빨강이면 동맥일까요?","지도에 범례가 있듯 초음파 화면에도 <b>색 기준표</b>가 있어요. 여기서는 탐촉자 쪽을 빨강, 반대쪽을 파랑으로 정했어요.",
      S=>choice(S,"피의 방향","side",["다가옴","멀어짐"],["같은 혈관이라도 다가오는 쪽은 빨강이에요.","흐름을 뒤집으니 파랑이에요."]),
      "표시 색을 반대로 정할 수도 있어요. 색만 보고 동맥과 정맥을 나눌 수 없어요.",
      S=>waves(S.side?-.5:.5,0,S.side?"파랑":"빨강"),S=>[["방향",S.side?"멀어짐":"다가옴",1]]),
    step("비스듬히","옆으로 지나가도 보일까요?","빛을 비스듬히 비추면 그림자 길이가 달라져요. 도플러는 피의 속도 중 <b>소리 길과 나란한 몫</b>만 읽어요.",
      S=>ctl(range("소리 길과 혈관 사이","angle",S.angle,0,90,5,S.angle+"°","나란히","직각"))+"<p>0.6 m/s로 흘러도 나란한 몫은 "+(.6*Math.cos(S.angle*Math.PI/180)).toFixed(2)+" m/s예요. "+(S.angle===90?"직각이라 변화가 없어요.":"각도가 커질수록 작아져요.")+"</p>",
      "주파수 차는 보낸 주파수의 두 배에 나란한 속도를 곱하고 소리 속도로 나눈 값에 가까워요.",
      S=>waves(.6,S.angle),S=>[["피 속도","0.6 m/s",0],["이동",hz(shift(.6,S.angle)),1]]),
    step("박자 따라","어느 길의 흐름을 볼까요?","물길마다 물살이 달라요. 의료진은 초음파 영상에서 관심 있는 자리를 찾고 그곳을 지나는 피의 흐름을 살펴요.",
      S=>choice(S,"살펴볼 자리","organ",["태아의 탯줄","심장 판막"],["태아와 태반을 잇는 혈관에서 박자마다 바뀌는 흐름을 봐요.","판막이 열리고 닫힐 때 피가 어느 쪽으로 흐르는지 봐요."]),
      "파형은 박자에 따른 변화를 보여 주는 예예요. 실제 검사 결과는 의료진이 다른 정보와 함께 해석해요.",
      S=>waves(S.organ?-.7:.45,30,null,true),S=>[["관찰",S.organ?"판막":"탯줄",1]]),
    step("세기와 시간","얼마나 오래 보낼까요?","손전등을 오래 켜면 보낸 빛의 양이 늘어요. 초음파도 같은 평균 세기로 같은 곳을 오래 비추면 전달하는 에너지가 늘어요.",
      S=>choice(S,"같은 세기로 보내는 시간","span",["한 번의 길이","두 배","세 배"],["기준이 되는 양이에요.","전달하는 양도 두 배예요.","전달하는 양도 세 배예요."]),
      "의료진은 필요한 정보를 얻을 수 있는 범위에서 세기와 시간을 줄여요. 특히 태아 검사에서는 꼭 필요할 때만 도플러를 써요.",
      S=>pair(scan(3),clockPart((S.span+1)/3),"같은 세기","시간 "+(S.span+1)+"배",go2(2)),S=>[["상대 에너지",(S.span+1)+"배",1]]),
    step("소리 듣기","귀로 듣는 건 주파수 차예요","초음파 자체는 귀에 들리지 않아요. 두 주파수의 차이를 들리는 소리로 바꿀 수 있어요. 소리를 작게 하고 눌러 보세요.",
      S=>ctl(pickN("다가오는 속도","speed",[.1,.3,.5],S.speed," m/s")+act("listen","짧게 듣기"))+"<p>"+(S.error?"소리를 재생할 수 없어 파형으로 비교해요.":"정면에서 "+shift(S.speed)+" Hz로 들려요. 빠를수록 높은 소리예요.")+"</p>",
      "여기서는 한 가지 속도만 소리로 만들었어요. 실제 혈관에서는 여러 속도가 섞여 바람 소리처럼 들리기도 해요.",
      S=>waves(S.speed),S=>[["소리",shift(S.speed)+" Hz",1]])
  ],[["방향과 속도 읽기",1],["색과 각도 구별하기",3],["필요한 만큼만 쓰기",5],["차이를 소리로 듣기",6]],SIM,{listen});

  const scope=(bend=0,light=1,tool=0,x=-100)=>part("medical2Scope","tube",x,0,{bend,light,tool});
  const camera=(tube,label,zoom=0)=>pair(tube,part("medical2View","inside",200,0,{gut:true,w:154+zoom*60,h:140+zoom*48}),label,"카메라 영상",go2());
  const E=lesson("endoscope","빛과 유리 실로 안 보기","가는 관을 따라 빛과 영상이 오가는 길을 찾아봐요.","내시경 광섬유 카메라 소독",
    {lamp:1,end:0,bend:1,tool:0,stage:0,zoom:0,site:0},[
    step("유리 실","굽은 길로 빛을 보내요","손전등 빛을 가느다란 유리 실에 넣어 봐요. 빛이 안쪽 경계에서 거듭 반사되며 나아가요. 이런 실을 <b>광섬유</b>라고 해요.",
      S=>choice(S,"빛을 보내는 장치","lamp",["끄기","켜기"],["끝의 조명 창이 어두워졌어요.","여러 가닥에 나눠 보낸 빛이 끝에서 나와요."]),
      "그림은 관의 겉을 열어 빛이 가는 길을 보여 줘요. 끝에 작은 발광 소자를 단 내시경도 있어요.",
      S=>pair(part("hub","source",-240,0,{st:S.lamp?"ok":"off"}),scope(0,S.lamp,0,75),"광원","광섬유 다발",S.lamp?go2():null),S=>[["조명",S.lamp?"켜짐":"꺼짐",1]]),
    step("끝의 눈","빛이 돌아오면 누가 받을까요?","관 끝에는 작은 손전등과 눈이 나란히 있어요. 조명이 벽을 비추면 <b>렌즈</b>가 반사된 빛을 모아 영상 센서에 보내요.",
      S=>choice(S,"따라갈 길","end",["조명","영상"],["노란 두 창에서 벽으로 빛이 나가요.","검은 렌즈 뒤 센서가 빛을 전기 신호로 바꿔 화면에 보내요."]),
      "전자 내시경의 예예요. 가는 유리 실을 순서대로 묶어 영상 자체를 전달하는 방식도 있어요.",
      S=>S.end?camera(scope(),"끝의 센서"):pair(scope(),part("pad","wall",200,0,{w:100,d:92,h:40,m:"card"}),"조명 창","안쪽 벽",go2()),S=>[["경로",S.end?"센서 → 화면":"조명 → 벽",1]]),
    step("굽는 끝","모퉁이 너머를 봐요","고개를 돌리면 보이는 곳이 바뀌죠. 부드러운 관 끝에 짧은 마디가 이어져 있어 <b>시선</b>을 바꿀 수 있어요.",
      S=>choice(S,"끝이 보는 쪽","bend",["아래","가운데","위"],["아래쪽 벽을 향해요.","가운데 길을 바라봐요.","위쪽 주름을 향해요."]),
      "휘어지는 부분 안에는 렌즈와 연결된 선, 빛이 가는 길, 도구가 지나는 길이 함께 들어 있어요.",
      S=>{const a=scope(S.bend-1,1,0,0);return {B:[a],L:[above(a,"휘어지는 끝"),under(a,"손잡이와 관")]};},S=>[["방향",["아래","가운데","위"][S.bend],1]]),
    step("작은 통로","렌즈 옆 구멍은 어디로 통할까요?","터널 옆에 좁은 길이 하나 더 있어요. <b>작업 통로</b>를 지나온 가는 도구를 카메라로 볼 수 있어요.",
      S=>choice(S,"관 끝 확대도","tool",["빈 통로","집게가 나온 모습"],["오른쪽 작은 구멍이 통로의 출구예요.","집게와 렌즈가 다른 자리에 있어 둘을 함께 쓸 수 있어요."]),
      "의료진은 필요할 때 조직 일부를 채취해 더 자세한 검사를 맡겨요.",
      S=>{const a=scope(0,1,S.tool,0);return {B:[a],L:[under(a,S.tool?"집게와 렌즈":"작업 통로")]};},S=>[["도구",S.tool?"집게":"없음",1]]),
    step("다시 쓰기","겉이 깨끗하면 충분할까요?","빨대 속처럼 좁은 통로에도 이물질이 남아요. 다시 쓰는 위내시경은 겉과 안을 세척하고 <b>고수준 소독</b>을 거쳐요.",
      S=>choice(S,"관리 기록 보기","stage",["세척","소독","건조·보관"],["이물질이 남으면 소독을 방해해요.","눈에 보이지 않는 미생물을 줄여요.","안쪽에 습기가 남지 않게 관리해요."]),
      "훈련받은 담당자가 기기별 지침을 따르고 처리 기록을 남겨요. 일회용 도구는 다시 쓰지 않아요.",
      S=>pair(scope(0,0),part(["bucket","doc","drawers"][S.stage],"care"+S.stage,185,0,{m:"teal"}),"재사용 관",["세척","소독 기록","보관"][S.stage]),S=>[["확인","관리 기록",1]]),
    step("작은 화면","반짝이는 점은 왜 하얄까요?","물에 젖은 벽에서 조명이 거울처럼 반사되면 하얗게 빛나요. 화면을 키워 밝은 점과 어두운 안쪽 길을 구별해요.",
      S=>choice(S,"화면 크기","zoom",["기본","크게"],["왼쪽 위에 작은 흰 점이 있어요.","점도 주름도 함께 커져요. 실제 벽이 커진 건 아니에요."]),
      "렌즈와 벽 사이 거리도 화면 속 크기에 영향을 줘요. 한 장만으로 실제 크기를 알기 어려워요.",
      S=>camera(scope(),"렌즈",S.zoom),S=>[["표시",S.zoom?"확대":"기본",1]]),
    step("보는 자리","어느 안쪽 벽을 볼까요?","복도를 따라 걸으며 벽지를 살펴보듯 내시경은 몸 안의 빈 길을 따라 <b>표면</b>을 가까이서 봐요.",
      S=>choice(S,"검사 이름","site",["위내시경","대장내시경","기관지내시경"],["식도와 위, 십이지장 안쪽을 봐요.","큰창자 안쪽을 따라 살펴봐요.","공기가 드나드는 기관과 기관지 안을 봐요."]),
      "장소에 따라 관의 길이와 굵기가 달라요. 벽 너머 깊은 곳은 다른 영상 검사가 필요할 수 있어요.",
      S=>pair(scope([0,-1,1][S.site]),part("person","patient",185,0,{h:125}),"내시경",["위","큰창자","기관지"][S.site]),S=>[["대상",S.site===2?"기도":"소화관",1]])
  ],[["빛과 영상의 길",1],["관 끝의 구조",3],["재사용 관리",4],["화면과 관찰 부위",6]],"관의 속과 끝을 펼쳐 보인 모형이에요.");

  const names=["X선","CT","MRI","초음파"], picture=["그림자","단면","조직 차이","움직임"];
  const machines=(i,j)=>pair(scan(i),scan(j,140),names[i],names[j]);
  const Cmp=lesson("compare","어떤 기계가 맞을까","같은 몸도 무엇을 알고 싶은지에 따라 다르게 봐요.","비교 X선 CT MRI 초음파 시간 비용",
    {machine:0,cost:0,urgent:0,risk:0,together:0,review:0},[
    step("네 가지 눈","무엇으로 무엇을 볼까요?","같은 풍경도 지도와 사진이 다르게 보여 줘요. 네 기계가 쓰는 것과 잘 보여 주는 것을 짝지어 봐요.",
      null,"CT도 X선을 써요. 여러 방향의 그림자를 모아 겹친 구조를 단면으로 나눠 보여 줘요.",
      ()=>{const B=names.map((_,i)=>scan(i,(i-1.5)*185));return {B,L:B.map((a,i)=>(i%2?under:above)(a,names[i]))};},()=>[["비교","네 기계",1]]),
    step("얻고 잃기","어떤 점이 아쉬울까요?","한눈에 넓게 보거나 한곳을 자세히 보거나, 기계마다 잘하는 일이 달라요. 장점과 한계를 한 쌍으로 기억해요.",
      S=>choice(S,"기계","machine",names,["한 장을 빠르게 찍지만 앞뒤가 겹쳐요.","단면으로 나눠 보지만 보통 X선 사진 한 장보다 방사선량이 많아요.","부드러운 조직 차이를 잘 보지만 오래 움직이지 않아야 할 수 있어요.","움직임을 바로 보지만 뼈나 공기 뒤는 보기 어려워요."]),
      "같은 기계로도 촬영 범위와 방식에 따라 보이는 정보가 달라요.",
      S=>pair(scan(S.machine),part("monitor","output",140,0,{text:picture[S.machine]}),names[S.machine],"강점",go2()),S=>[["선택",names[S.machine],1]]),
    step("시간과 비용","촬영이 끝나면 바로 끝일까요?","영화 한 장면에도 준비와 편집이 필요해요. 검사도 준비, 촬영, 판독에 시간과 비용이 들어요.",
      S=>choice(S,"비교할 점","cost",["촬영 시간","검사 비용"],["보통 X선 사진 한 장은 금방 찍어요. MRI는 여러 방식으로 반복해서 찍기도 해요.","MRI는 장비 유지와 긴 촬영 때문에 일반 X선 사진보다 비용이 큰 경우가 많아요."]),
      "실제 대기 시간과 본인 부담액은 기관과 검사 범위, 보험 적용에 따라 달라요.",
      S=>pair(scan(2),S.cost?part("doc","bill",140,0,{h:90,w:70}):clockPart(.75),"MRI",S.cost?"검사 비용":"촬영 시간"),S=>[["비교",S.cost?"비용":"시간",1]]),
    step("급할 때","기계를 옮길까요, 빨리 찍을까요?","응급실에서는 결과를 얻기까지 걸리는 시간이 중요해요. 이동이 걸림돌일 때와 넓게 봐야 할 때를 나눠 봐요.",
      S=>choice(S,"필요한 정보","urgent",["침상 옆 움직임","넓은 범위의 단면"],["이동식 초음파로 침상 옆에서 바로 움직임을 볼 수 있어요.","CT는 여러 단면을 짧은 시간에 모을 수 있어요."]),
      "검사실까지 이동할 수 있는지, 무엇을 먼저 확인해야 하는지는 현장 의료진이 판단해요.",
      S=>pair(part("person","patient",-140,0,{h:120}),scan(S.urgent?1:3,140),"응급실",S.urgent?"CT":"이동식 초음파"),S=>[["관건",S.urgent?"촬영 속도":"이동 거리",1]]),
    step("몸에 미치는 힘","무엇을 조심할까요?","검사마다 몸에 닿는 에너지의 종류가 달라요. <b>전리 방사선</b>은 원자에서 전자를 떼어 낼 수 있어요.",
      S=>choice(S,"기계","risk",names,["X선은 전리 방사선이에요. 필요한 범위만 찍어요.","여러 방향에서 X선을 써요. 목적에 맞게 양을 조절해요.","전리 방사선은 쓰지 않아요. 금속과 몸속 기기를 미리 알려요.","전리 방사선은 쓰지 않아요. 소리의 세기와 시간을 관리해요."]),
      "검사를 받기 전 궁금한 점이나 임신 가능성 등은 의료진과 상의해요.",
      S=>pair(scan(S.risk),part("doc","check",145,0,{h:92,w:78}),names[S.risk],["촬영 범위","X선량","금속 확인","세기와 시간"][S.risk]),S=>[["전리 방사선",S.risk<2?"사용":"미사용",1]]),
    step("함께 보기","두 그림을 왜 함께 볼까요?","건물의 겉사진과 층별 도면처럼 서로 다른 그림이 빈 곳을 채워 줘요. 두 번째 그림이 더해 주는 단서를 찾아봐요.",
      S=>choice(S,"그림 한 쌍","together",["X선과 CT","MRI와 초음파"],["한 장에서 겹쳐 보인 구조를 CT 단면으로 나눠 볼 수 있어요.","MRI로 조직의 차이를 보고 초음파로 움직이는 모습을 이어 볼 수 있어요."]),
      "앞선 검사로 답을 얻었다면 추가 검사가 필요하지 않을 수도 있어요.",
      S=>machines(S.together*2,S.together*2+1),S=>[["추가 정보",S.together?"움직임":"앞뒤 위치",1]]),
    step("단서 맞히기","단서로 기계를 찾아봐요","나는 전리 방사선을 쓰지 않아요. 소리가 돌아오는 시간을 재고, 달라진 높이로 흐름도 살펴요. 나는 누구일까요?",
      S=>choice(S,"기계 고르기","review",names,["X선은 몸을 지나온 방사선의 양을 읽어요. 메아리를 찾아봐요.","CT도 X선을 써요. 소리를 쓰는 기계를 찾아봐요.","MRI는 자석과 전파로 수소의 반응을 읽어요. 소리의 반사를 떠올려 봐요.","맞아요! 메아리 시간은 깊이, 주파수 차는 흐름의 단서예요."]),
      "이 앱은 기계의 원리를 배우는 곳이에요. 몸에 이상이 있으면 의사와 상의하세요.",
      S=>pair(scan(S.review),part("monitor","answer",140,0,{text:["X선","X선","전파","소리"][S.review]}),names[S.review],"사용하는 것"),S=>[["단서","메아리",1]])
  ],[["네 원리 비교",0],["시간과 비용",2],["안전 확인",4],["단서로 찾기",6]],"검사 선택은 의료진과 상의해요.");
  Cmp.steps[0].b+=table(["기계","쓰는 것","보는 예"],names.map((n,i)=>[n,["X선","여러 각도 X선","자석과 전파","소리"][i],picture[i]]));
  return [M,D,E,Cmp];
})();
