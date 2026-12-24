"use strict";
const [OFFSHOREWIND,WAVEFORCE,CAISSON,MOORING,SEAFINAL]=(()=>{
  const {navy,steel,white,sun,acc,card,teal,bad}=MAT;
  const many=(n,f)=>seq(n,f).join("");
  // 바다 단면과 수면 위 흰 물결
  SIZE.ship4Sea=[380,136,76];
  ART.ship4Sea=(w,d,h,o)=>{
    const crest=x=>h+o.amp*Math.sin(2*Math.PI*x/o.span);
    const edge=y=>seq(81,i=>[i*w/80,y,crest(i*w/80)]);
    return cube(0,0,0,w,d,8,card)+
      '<g opacity=".65">'+pg([...edge(0),...edge(d).reverse()],"#83dce6")+
      pg([...edge(d),[w,d,8],[0,d,8]],"#49aaca")+
      pg([[w,0,8],[w,0,crest(w)],[w,d,crest(w)],[w,d,8]],"#2983a9")+'</g>'+
      many(4,i=>line(edge(18+i*31).slice(i*13,i*13+26),"#e5ffff",2));
  };
  SIZE.ship4Wind=[136,96,288];
  ART.ship4Wind=(w,d,h,o)=>{
    const a=w/2,b=d/2,t=h-65,r=o.rad,base=o.base;
    let s="";
    if(base===0){
      s=cyl(a,b,0,r,100,steel);
      if(o.buried) s+=cyl(a,b,-o.buried,r,o.buried,navy)+
        line([[a+r+12,b,0],[a+r+12,b,-o.buried]],sun[1],4)+
        many(1+o.buried/10,j=>line([[a+r+9,b,-10*j],[a+r+15,b,-10*j]],sun[2],2));
    }
    if(base===1) for(const dy of [-21,21]){
      for(const k of [-1,1]){
        s+=line([[a+k*45,b+dy,0],[a+k*18,b+dy,100]],navy[1],8);
        for(let j=0;j<3;j++) s+=line([[a+k*(45-9*j),b+dy,33*j],[a-k*(36-9*j),b+dy,33*j+33]],steel[2],4);
      }
    }
    if(base===2) s+=cube(a-50,b-38,0,100,76,28,steel)+cyl(a,b,28,23,72,navy);
    if(base===3) s+=cyl(a,b,62,42,32,acc);
    s+=cyl(a,b,94,23,8,sun)+cyl(a,b,102,8,t-102,white)+
      cube(a-10,b-24,t-9,20,44,18,navy);
    return s+many(3,i=>{
      const u=i*Math.PI*2/3+o.angle;
      const point=(l,v)=>[a+l*Math.sin(u)+v*Math.cos(u),b+22,t+l*Math.cos(u)-v*Math.sin(u)];
      return pg([point(0,0),point(16,-6),point(64,0),point(19,4)],white[0])+line([point(56,0),point(63,0)],sun[1],4);
    })+cyl(a,b+22,t-6,7,12,sun);
  };
  SIZE.ship4Hull=[162,64,76];
  ART.ship4Hull=(w,d,h,o)=>{
    if(o.sub) return cyl(80,32,8,32,28,navy)+cube(17,14,10,128,36,27,navy)+
      cyl(18,32,10,18,27,navy)+cyl(145,32,10,18,27,navy)+cube(67,24,37,24,16,18,steel)+
      line([[80,32,55],[80,32,68],[90,32,68]],navy[2],4)+
      '<circle cx="'+P(117,51,23)[0]+'" cy="'+P(117,51,23)[1]+'" r="'+o.port+'" fill="#8ee6ff"/>';
    const deck=[[0,5,32],[130,5,32],[162,32,32],[130,59,32],[0,59,32]];
    return pg(deck,steel[0])+pg([deck[4],deck[3],[120,53,0],[10,53,0]],navy[1])+
      pg([deck[3],deck[2],[137,32,0],[120,53,0]],navy[2])+line([deck[4],deck[3],deck[2]],sun[1],4)+
      cube(12,13,32,38,38,24,white)+cube(8,10,56,46,44,10,teal)+
      line([[27,30,66],[27,30,78]],navy[1],3)+
      many(o.boxes||0,i=>cube(60+i%2*35,14,32+Math.floor(i/2)*19,33,36,18,[acc,sun,teal][i%3]));
  };
  const sea=(amp=3,span=100,h=76)=>part("ship4Sea","sea",0,0,{amp,span,h});
  const tower=(base=0,rad=13,h=288,angle=.3)=>part("ship4Wind","tower",25,0,{base,rad,h,angle});
  const boat=(opts={})=>part("ship4Hull","boat",76,0,{z:58,...opts});
  const arrow=(x,z,len,rev=false)=>({p:[[x,46,z],[x+(rev?-len:len),46,z]],tone:rev?"acc":"sun",over:1,arrow:1,flow:go2(1)});
  const scene=(B,label,W=[],extra=[])=>({B,L:[under(B[0],label),...extra],W});
  const f=(v,n=1)=>Number(v.toFixed(n));
  const slide=(k,label,a,b,step,u)=>S=>range(label,k,S[k],a,b,step,S[k]+u,a+u,b+u);
  const pick=(k,label,...opts)=>S=>picks(label,k,opts,S[k]);
  const step=(n,h,b,controls,answer,r)=>({n,h,k:"직접 해보기",b:"<p>"+b+"</p>",c:S=>ctl(controls.map(fn=>fn(S)).join(""))+"<p>"+answer(S)+"</p>",r});
  function lesson(id,title,sub,key,defaults,steps,draw){
    return {id,title,sub,key,legend:SIM,init:()=>({step:0,...defaults}),
      goals:[0,3,6].map(i=>[steps[i].h,i]),
      hud:S=>draw(S).stats,steps:steps.map(s=>({...s,scene:S=>draw(S).view}))};
  }
  const result=(view,k,v,l,u)=>({view,stats:[[k,v,0],[l,u,1]]});
  const bases=["모노파일","자켓","중력식"], choose=pick("base","기초",...bases);
  const wind=S=>.5*S.v**2, moment=S=>wind(S)*S.height;
  const speed=slide("v","풍속",5,25,5,"m/s"), waveLoad=S=>[0,600,-600][S.dir];
  const windLesson=lesson("offshore-wind","해상 풍력의 기초","바람이 탑 밑을 얼마나 세게 돌릴까요?","전도 모멘트 말뚝 자켓 모노파일 중력식",
    {v:10,height:100,dia:6,embed:30,base:0,site:0,dir:1},[
    step("바람의 힘","풍속을 두 배로 올려 봐요","우산이 바람에 밀리듯 날개도 밀려요. 날개가 받는 힘을 풍속의 제곱에 비례한다고 놓아요.",[speed],
      S=>"0.5 × "+S.v+"² = <b>"+wind(S)+" kN</b>이에요. 1 kN은 1,000 N이에요.","0.5는 공기 밀도와 날개 면적 등을 묶은 예시 계수예요. 날개 각도에 따라 달라져요."),
    step("지렛대","높은 곳을 밀면 왜 잘 넘어질까요?","vehicle 앱의 바람 속 높은 탑을 떠올려요. 바닥을 축으로 돌리는 <b>전도 모멘트</b>는 힘에 높이를 곱해요.",[slide("height","바닥부터 날개 중심까지",80,140,10,"m")],
      S=>wind(S)+" kN × "+S.height+" m = <b>"+moment(S)+" kN·m</b>예요.","힘의 방향과 직각으로 잰 거리를 써요. 여기서는 바람이 옆으로 불어요."),
    step("말뚝 굵기","흙을 미는 면을 넓혀요","자를 흙에 꽂고 옆으로 밀어 보세요. 말뚝도 흙이 옆에서 받쳐 줘요. 옆에서 본 묻힌 면적은 지름 × 깊이예요.",[slide("dia","지름",4,10,1,"m")],
      S=>S.dia+" × "+S.embed+" = <b>"+S.dia*S.embed+" m²</b>만큼 흙을 마주 봐요.","같은 지름이라도 강관 벽 두께에 따라 휘는 정도가 달라요."),
    step("묻는 깊이","흙이 받치는 위치를 찾아요","흙이 같은 세기로 고르게 민다고 가정해요. 이 힘을 한곳에 모으면 묻힌 구간의 한가운데에 걸려요.",[slide("embed","묻는 깊이",10,50,5,"m")],
      S=>"바닥 아래 <b>"+S.embed/2+" m</b>예요. 깊이 묻으면 받치는 면도 넓어져요.","흙의 힘은 깊이에 따라 크기와 방향이 바뀌어요. 그림은 땅속까지 잘라 본 모습이에요."),
    step("기초 맞히기","빗장처럼 엇갈린 다리를 찾아요","굵은 말뚝 하나가 <b>모노파일</b>, 여러 다리를 엮은 게 <b>자켓</b>, 무게로 버티는 게 <b>중력식</b>이에요.",[choose],
      S=>["말뚝이 하나예요. 여러 다리를 찾아보세요.","맞아요. 대각선 부재가 다리를 이어 줘요.","넓고 무거운 받침이에요. 엇갈린 다리를 찾아보세요."][S.base],"기초는 바람과 파도가 만든 힘을 해저 지반으로 넘겨요."),
    step("바다 고르기","현장에 맞는 기초를 골라요","이 공사는 얕은 곳에서는 말뚝을 쓸 수 없어요. 깊은 곳에서는 다리를 나눠 하중을 받쳐야 해요.",[pick("site","현장","15 m 단단한 바닥","45 m 여러 다리"),choose],
      S=>S.base===(S.site?1:2)?"조건에 맞아요. "+bases[S.base]+"을 검토해요.":S.site?"다리가 여러 개인 자켓을 찾아요.":"무게로 버티는 중력식을 찾아요.","수심만으로 정하지 않아요. 바닥 상태와 설치선의 작업 범위도 확인해요."),
    step("힘 합치기","파도도 같은 쪽으로 밀까요?","파도가 바닥 위 10 m에서 600 kN으로 밀어요. 바람과 같은 방향이면 모멘트를 더하고 반대면 빼요.",[pick("dir","파도","없음","같은 쪽","반대쪽"),speed],
      S=>"바람 "+moment(S)+"에 "+waveLoad(S)*10+"을 더하면 <b>"+(moment(S)+waveLoad(S)*10)+" kN·m</b>예요.","음수면 바람과 반대로 돌아요. 시간에 따라 두 힘의 크기와 방향이 달라져요.")
  ],S=>{
    const i=S.step, buried=i===2||i===3, base=i<4?0:S.base;
    const t=tower(base,2*S.dia,190+S.height,.1+S.v/35);
    const B=[sea(i===6&&S.dir?10:3,114,i===5&&!S.site?40:76),t],W=[];
    if(buried){
      t.buried=2*S.embed;
      W.push(arrow(-80,-S.embed,88));
    }
    if(i===1) W.push({p:[[112,0,0],[112,0,t.h-65],[25,0,t.h-65]],tone:"acc",over:1});
    if(i<2||i===6) W.push(arrow(-45-S.v*4,t.h-65,65+S.v*4));
    if(i===6&&S.dir) W.push(arrow(S.dir===1?-115:165,64,128,S.dir===2));
    const view=scene(B,buried?"묻힌 길이 "+S.embed+" m":bases[base],W);
    if(buried){ view.L[0].dy+=48; view.V=[[25,0,-115]]; }
    return result(view,
      buried?"지름":"바람 힘",buried?S.dia+" m":wind(S)+" kN",buried?"묻힌 면적":"전도 모멘트",buried?S.embed*S.dia+" m²":moment(S)+(i===6?10*waveLoad(S):0)+" kN·m");
  });

  const length=S=>1.56*S.period**2;
  const H=S=>S.step===5?2+2*S.double:S.step===6?[2,5,8][S.storm]:S.wave;
  const orbit=S=>H(S)/2*Math.exp(-2*Math.PI*S.depth/length(S));
  // 수면의 최대 물속도를 짧은 구간 전체에 적용
  const drag=S=>.5*1.025*S.diameter*S.segment*(Math.PI*H(S)/S.period)**2;
  const waveLesson=lesson("wave-force","파도가 미는 힘","물결이 지나갈 때 기둥에 걸리는 힘을 어림해요.","파장 파고 주기 항력 폭풍",
    {wave:2,period:8,depth:10,diameter:4,segment:2,double:0,storm:0},[
    step("마루와 골","파도 높이는 어디서 잴까요?","산의 봉우리와 골짜기처럼 물결에도 마루와 골이 있어요. 둘 사이의 높이 차가 <b>파고 H</b>예요.",[slide("wave","파고",1,6,1,"m")],
      S=>"잔잔한 수면에서 마루까지는 "+S.wave/2+" m예요. 골까지 같은 만큼 내려가요.","civil 앱에서 본 파도의 힘을 여기서는 가느다란 기둥에 맞춰 계산해요."),
    step("기다린 시간","다음 마루까지 초를 세요","한 자리에서 마루가 지나고 다음 마루가 올 때까지가 <b>주기 T</b>예요.",[slide("period","주기",6,12,1,"초")],
      S=>"1분에 평균 60 ÷ "+S.period+" ≈ <b>"+f(60/S.period)+"번</b> 마루가 와요.","바다에서는 여러 주기의 파도가 겹쳐요. 여기서는 일정한 물결만 따라가요."),
    step("마루 사이","긴 주기는 긴 파장을 만들어요","마루에서 다음 마루까지 거리가 <b>파장</b>이에요. 깊은 물에서는 주기(초)를 제곱하고 1.56을 곱하면 m로 나와요.",[slide("period","주기",6,12,1,"초")],
      S=>"1.56 × "+S.period+"² ≈ <b>"+f(length(S))+" m</b>예요.","수심이 파장의 절반보다 깊을 때 쓰는 근사식이에요. 얕은 곳에서는 바닥의 영향이 커져요."),
    step("물의 궤도","아래로 내려가면 덜 흔들려요","물결은 앞으로 가도 물 입자는 제자리 근처에서 원을 그려요. 노란 원의 반지름을 비교해요.",[slide("depth","수면 아래",0,40,5,"m")],
      S=>"수면에서 "+H(S)/2+" m였던 반지름이 여기서는 약 <b>"+f(orbit(S),2)+" m</b>예요.","깊은 물의 작은 파도 모형이에요. 파장 하나만큼 내려가면 반지름은 처음의 약 0.2%예요."),
    step("기둥의 폭","물이 밀고 가는 면을 재요","물이 기둥을 끌고 가려는 힘이 <b>항력</b>이에요. 같은 물속도에서는 지름과 구간 높이의 곱에 비례해요.",[slide("diameter","기둥 지름",1,6,1,"m"),slide("segment","계산할 높이",1,4,1,"m")],
      S=>"면적 "+S.diameter*S.segment+" m²에 약 <b>"+f(drag(S),2)+" kN</b>이 걸려요.","항력 계수를 1로 놓고 바닷물 밀도 1,025 kg/m³와 수면의 최대 물속도 πH/T를 썼어요."),
    step("두 배 실험","파고를 두 배로 바꿔 봐요","주기를 고정하면 물의 최대 속도는 파고에, 항력은 속도 제곱에 비례해요. 파란 막대는 파고 2 m, 노란 막대는 지금 항력이에요.",[pick("double","파고","2 m","4 m")],
      S=>"2 m일 때의 <b>"+(S.double?4:1)+"배</b>인 "+f(drag(S),2)+" kN이에요.","물이 빨라졌다 느려질 때 생기는 관성력도 있어요. 전체 힘이 꼭 네 배가 되지는 않아요."),
    step("폭풍 대비","힘이 30 kN을 넘는지 살펴요","예시 관측소에서 파고가 바뀌었어요. 파란 막대는 평소 항력, 노란 막대는 관측 파고의 항력이에요.",[pick("storm","관측 파고","평소 2 m","강풍 5 m","폭풍 8 m")],
      S=>f(drag(S),2)+" kN으로 한도"+(drag(S)>30?"를 넘어요. 측정 범위를 키워요.":" 안에 들어와요."),"큰 파도에 이 식을 쓰면 오차가 커져요. 부서지는 파도의 충격은 따로 살펴요.")
  ],S=>{
    const i=S.step,w=sea(3*H(S),length(S)),B=[w],W=[];
    if(i===5||i===6){
      const ref=drag({...S,step:4,wave:2});
      B.push(...chart([ref,drag(S)],{x:-106,y:-38,unit:120/Math.max(ref,drag(S)),tone:j=>j?"sun":"acc"}).map(b=>({...b,z:76})));
    }
    if(i<3){
      const l=length(S),a=-190+l/4,z=76+3*H(S);
      if(i===0) W.push({p:[[a,68,z],[a,68,76-3*H(S)],[a+l/2,68,76-3*H(S)]],tone:"sun",over:1});
      if(i===1) W.push({p:[[a,68,z],[a,68,z+55]],tone:"acc",over:1,flow:go2(S.period/4)});
      if(i===2) W.push({p:[[a,68,z],[a,68,z+25],[a+l,68,z+25],[a+l,68,z]],tone:"sun",over:1});
    }
    if(i===3) B.push({...WHEEL,id:"orbit",x:-orbit(S)*9,y:70,z:76-S.depth*1.5-orbit(S)*9,w:orbit(S)*18,d:3,h:orbit(S)*18,tone:"sun"});
    if(i>=4){
      B.push({...CYL,id:"post",x:48-S.diameter*5,y:-S.diameter*5,z:8,w:S.diameter*10,d:S.diameter*10,h:126,tone:"dark"},
        {...CYL,id:"band",x:46-S.diameter*5,y:-S.diameter*5,z:76-S.segment*10,w:S.diameter*10+4,d:S.diameter*10+4,h:S.segment*10,tone:"sun"});
      const len=42+Math.sqrt(drag(S))*13;
      W.push(arrow(40-len,74,len));
    }
    return result(scene(B,i===3?"궤도 반지름 "+f(orbit(S),2)+" m":i>=4?"노란 구간 "+S.segment+" m":"파고 "+H(S)+" m",W),
      "주기",S.period+"초",i<4?"파장":"최대 항력",i<4?f(length(S))+" m":f(drag(S),2)+" kN");
  });

  const weight=S=>800+10*S.fill, slideF=S=>S.mu*weight(S)/S.push;
  const tipF=S=>weight(S)*S.width/(2*S.push*S.arm);
  const width=slide("width","바닥 폭",4,12,1,"m"),fill=slide("fill","채운 질량",0,160,20," t");
  const verdict=v=>v>=1.5?"두 값이 목표에 닿아요.":"더 작은 값이 목표에 못 미쳐요.";
  const caissonLesson=lesson("breakwater-caisson","방파제가 안 밀리는 조건","상자가 밀릴 때와 기울 때를 나눠 살펴요.","케이슨 활동 전도 안전율 마찰력 경사식 직립식",
    {fill:40,width:6,mu:.5,push:600,arm:5,mode:0,slope:0},[
    step("속 채우기","빈 콘크리트 상자를 채워요","모래를 담은 상자는 밀기 어렵죠. 방파제의 큰 콘크리트 상자인 <b>케이슨</b>에 돌을 넣어 봐요.",[fill],
      S=>"빈 상자 800 kN + 돌 "+10*S.fill+" kN = <b>"+weight(S)+" kN</b>이에요.","1 t의 무게를 약 10 kN으로 잡았어요. 이 모형은 부력과 바닥을 들어 올리는 수압을 무시해요."),
    step("두 움직임","바닥 모서리를 눈여겨봐요","상자 밑면이 통째로 옮겨 가면 <b>활동</b>, 한쪽 모서리를 축으로 반대쪽이 들리면 <b>전도</b>예요.",[pick("mode","움직임 시범","제자리","미끄러짐","넘어짐")],
      S=>["파도가 왼쪽에서 밀어요.","양쪽 모서리가 함께 밀려요.","오른쪽 끝을 축으로 왼쪽이 들려요."][S.mode],"두 움직임이 함께 생길 수도 있어요. 그래서 각각 얼마나 버티는지 따져요."),
    step("바닥 마찰","옆으로 얼마나 버틸까요?","최대 마찰력은 마찰계수 × 바닥을 누르는 힘이에요. 여기서는 상자 무게가 그대로 바닥을 눌러요.",[slide("mu","마찰계수",.3,.8,.1,"")],
      S=>S.mu+" × "+weight(S)+" = <b>"+f(S.mu*weight(S))+" kN</b>까지 버텨요.","접촉하는 재료와 바닥 상태에 따라 마찰계수가 달라져요."),
    step("활동 안전율","미는 힘과 마찰력을 견줘요","최대 마찰력을 파도 힘으로 나눈 값이 <b>활동 안전율</b>이에요. 1이면 막 미끄러지기 직전이에요.",[slide("push","파도 힘",300,900,100," kN")],
      S=>f(S.mu*weight(S))+" ÷ "+S.push+" ≈ <b>"+f(slideF(S),2)+"</b>. "+(slideF(S)<1?"마찰이 모자라요.":"마찰로 버틸 수 있어요."),"실제 설계에서는 파도 힘과 바닥 상태가 예상과 달라질 여유를 둬요."),
    step("전도 안전율","오른쪽 끝을 축으로 돌려 봐요","버티는 모멘트는 무게 × 폭의 절반이에요. 이를 파도 힘 × 힘이 걸린 높이로 나누면 <b>전도 안전율</b>이에요.",[slide("arm","힘이 걸린 높이",2,8,1,"m")],
      S=>weight(S)*S.width/2+" ÷ "+S.push*S.arm+" ≈ <b>"+f(tipF(S),2)+"</b>. "+(tipF(S)<1?"넘기는 힘이 이겨요.":"무게가 맞서요."),"무게중심이 폭의 가운데에 있는 대칭 상자를 가정했어요. 두 모멘트의 단위는 kN·m예요."),
    step("보강하기","두 안전율을 1.5까지 높여요","이번 과제는 파도 힘 600 kN, 높이 5 m, 마찰계수 0.5로 고정해요. 무게와 폭 중 무엇이 양쪽에 도움이 될까요?",[fill,width],
      S=>verdict(Math.min(slideF(S),tipF(S)))+" 폭만 키우면 전도 안전율만 올라가요.","1.5는 연습 목표예요. 여기서는 폭을 늘릴 때 빈 상자 무게를 그대로 뒀어요."),
    step("벽과 비탈","파도를 어떻게 맞을까요?","civil 앱의 방파제와 항구에서 본 두 모양이에요. <b>직립식</b>은 벽을 세우고 <b>경사식</b>은 돌을 비스듬히 쌓아요.",[pick("slope","형식","직립식","경사식")],
      S=>S.slope?"넓은 비탈에서 파도가 깨지고 돌 틈에서 에너지를 잃어요.":"곧은 벽에 부딪힌 파도가 바다 쪽으로 많이 되돌아가요.","경사식은 덮개 돌이 파도에 빠지지 않는지도 확인해요.")
  ],S=>{
    const i=S.step,b=S.width*11,x=40-b/2,sloped=i===6&&S.slope;
    const B=[sea(8,125,64)],W=[arrow(x-32-S.push*.13,8+S.arm*12,32+S.push*.13)];
    if(sloped){
      for(let j=0;j<6;j++) for(let k=0;k<8-j;k++)
        B.push(part("bar","rock"+j+"_"+k,-83+j*18+36*k,0,{z:8+j*19,w:35,d:94,h:19,m:(k+j)%2?"steel":"navy"}));
    }else if(i===1&&S.mode===2){
      const a=x+b;
      B.push(prism("tilt",[[a,8],[a-b*.94,8+b*.34],[a-b*.94+41,121+b*.34],[a+41,121]],{y:-46,t:92,tone:"dark"}));
    }else{
      const cx=40+(i===1&&S.mode===1?52:0);
      const block=(id,X,Y,z,w,d,h,m)=>B.push(part("bar",id,cx+X,Y,{z,w,d,h,m}));
      block("slab",0,0,8,b,96,10,"navy");
      block("rear",0,-44,18,b,8,110,"steel");
      for(const j of [-1,1]) block("wall"+j,j*(b/2-4),0,18,8,80,110,"steel");
      if(S.fill) block("stone",0,0,18,b-16,80,S.fill*.65,"card");
      block("lip",0,44,18,b,8,20,"steel");
      if(i>=2&&i<=3) W.push(arrow(cx+b/2,16,S.mu*weight(S)/13,true));
      if(i===4||i===5) W.push({p:[[cx,47,155],[cx,47,24]],tone:"acc",over:1,arrow:1});
    }
    const view=scene(B,i===6?(sloped?"경사식":"직립식"):"바닥 폭 "+S.width+" m",W);
    return i===6?result(view,"형식",sloped?"경사식":"직립식","주된 작용",sloped?"파도 깨기":"반사"):
      i<3?result(view,"무게",weight(S)+" kN","최대 마찰",f(S.mu*weight(S))+" kN"):
      result(view,"활동 안전율",f(slideF(S),2),"전도 안전율",f(tipF(S),2));
  });
  caissonLesson.enter=S=>{if(S.step===5) Object.assign(S,{push:600,mu:.5,arm:5});};

  const ratio=slide("ratio","수심의 몇 배",2,7,1,"배");
  const pull=S=>S.breeze+S.swell;
  const berth=pick("gear","배와 부두 사이","줄만","방현재만","둘 다");
  const moorLesson=lesson("mooring","묶어 두기: 계류와 닻","줄을 얼마나 내리고 어디에 묶을까요?","닻줄 장력 계류 방현재 부유식 파단",
    {water:12,ratio:4,breeze:30,swell:20,hold:60,gear:0,limit:120},[
    step("닻줄 길이","수심을 줄자로 써요","연줄을 넉넉히 풀듯 닻줄도 물 깊이보다 길게 내려요. <b>계류</b>는 배나 구조물을 한곳에 묶어 두는 일이에요.",[slide("water","수심",8,20,2,"m"),ratio],
      S=>S.water+" m × "+S.ratio+" = <b>"+S.water*S.ratio+" m</b>를 내려요.","여기서는 줄을 수면에서 내려요. 배 위에서 내리면 줄이 나오는 곳의 높이와 조수 차도 살펴요."),
    step("닻줄 각도","닻을 옆으로 당겨 봐요","비탈이 완만할수록 줄이 닻을 위로 덜 들어요. 줄이 팽팽한 직선이면 수심을 줄 길이로 나눠 각도를 구해요.",[ratio],
      S=>"바닥과 이루는 각은 약 <b>"+f(Math.asin(1/S.ratio)*180/Math.PI)+"°</b>예요. 길수록 배가 움직일 자리도 더 필요해요.","무거운 사슬은 아래로 처져요. 닻 근처가 바닥에 누우면 수평에 가깝게 당겨요."),
    step("합쳐진 힘","배를 떠미는 힘을 더해요","바람과 파도가 배를 같은 방향으로 밀어요. 배가 가만히 있으려면 닻줄이 반대로 그만큼 당겨야 해요.",[slide("breeze","바람 힘",10,60,10," kN"),slide("swell","파도 힘",10,50,10," kN")],
      S=>S.breeze+" + "+S.swell+" = <b>"+pull(S)+" kN</b>의 수평 힘이에요.","방향이 다르면 각 방향의 힘을 나누어 더해요. 여기서는 물살은 빼고 봐요."),
    step("끌리는 닻","닻이 바닥을 놓칠까요?","닻이 바닥을 붙잡고 버틸 수 있는 수평 힘을 <b>파주력</b>이라고 해요. 배를 미는 힘과 견줘요.",[slide("hold","예시 파주력",20,120,10," kN")],
      S=>S.hold<pull(S)?"한도보다 "+(pull(S)-S.hold)+" kN 커서 닻이 끌려요.":"남은 여유는 "+(S.hold-pull(S))+" kN이에요.","같은 닻도 뻘과 모래에서 다르게 박혀요. 줄이 당기는 각도도 영향을 줘요."),
    step("부두 배치","줄과 쿠션은 일이 달라요","줄은 배가 멀어지면 당겨요. 고무 쿠션인 <b>방현재</b>는 배가 부두 쪽으로 붙을 때 충격을 줄여요.",[berth],
      S=>["부두와 부딪힐 때 쓸 쿠션도 놓아 보세요.","배가 멀어지지 않게 줄도 매 보세요.","줄은 말뚝에, 방현재는 배 옆에 놓았어요."][S.gear],"선수와 선미의 줄이 서로 다른 방향의 움직임을 잡아 줘요."),
    step("떠 있는 탑","양쪽 줄을 얼마나 준비할까요?","부유식 풍력은 떠 있는 받침에 탑을 세워요. 연습 모형은 양쪽에 같은 길이의 줄을 한 가닥씩 걸어요.",[ratio],
      S=>"한쪽 "+S.water*S.ratio+" m, 두 쪽 합쳐 <b>"+2*S.water*S.ratio+" m</b>예요.","줄의 무게와 늘어나는 정도에 따라 탑이 움직이는 범위가 달라져요."),
    step("줄의 한도","당기는 힘에 여유를 둬요","팽팽한 줄에 걸리는 힘인 <b>장력</b>은 수평 힘보다 커요. 연습에서는 끊어지는 힘의 절반까지만 써요.",[slide("limit","끊어지는 힘",60,260,20," kN")],
      S=>"장력 "+f(tension(S))+" kN은 연습 한도 "+S.limit/2+" kN"+(tension(S)>S.limit/2?"을 넘어요.":" 안에 있어요."),"장력은 수평 힘을 줄 각도의 코사인으로 나눴어요. 실제로는 마모와 갑자기 당기는 힘도 고려해요.")
  ],S=>{
    const i=S.step, dock=i===4,float=i===5,shift=i===3&&S.hold<pull(S)?30:0;
    const waterH=dock||float?76:40+S.water*3;
    const B=[sea(i===2?S.swell/6:3,105,waterH),float?tower(3):boat({z:waterH-18})],W=[];
    if(dock){
      B.push(part("bar","pier",54,-62,{w:244,d:38,h:90,m:"steel"}));
      for(const x of [18,136]){
        B.push({...CYL,id:"boll"+x,x:x-9,y:-68,z:90,w:18,d:18,h:20,tone:"dark"});
        if(S.gear!==0) B.push(part("bar","rub"+x,x,-36,{w:27,d:16,h:36,z:60,m:"navy"}));
        if(S.gear!==1) W.push({p:[[x,-60,103],[x,-16,90]],tone:"sun",over:1});
      }
    }else{
      for(const j of float?[-1,1]:[-1]){
        const x=(float?25:0)+j*(float?43+15*S.ratio:60+16*S.ratio)+shift;
        B.push(rod("hook"+j,[x-15,24],[x+15,9],{width:9,t:14,tone:"dark"}),rod("fluke"+j,[x-14,8],[x+15,24],{width:8,t:14,tone:"dark"}));
        W.push({p:[[x,6,15],[float?25+j*36:0,6,float?76:waterH+10]],over:1,tone:i===6&&tension(S)>S.limit/2?"bad":"solid"});
      }
      if(i===1) W.push({p:[[-60-16*S.ratio,6,15],[0,6,15],[0,6,waterH+10]],tone:"acc",over:1});
      if(i>=2&&!float) W.push(arrow(20,waterH+68,pull(S)*1.4));
    }
    const view=scene(B,dock?["계류줄","방현재","줄과 방현재"][S.gear]:float?"부유식 풍력":"수심 "+S.water+" m",W);
    if(dock) return result(view,"줄",S.gear===1?"없음":"2가닥","방현재",S.gear?"2개":"없음");
    if(i===6) return result(view,"장력",f(tension(S))+" kN","연습 한도",S.limit/2+" kN");
    if(i===2||i===3) return result(view,"수평 힘",pull(S)+" kN","파주력",S.hold+" kN");
    return result(view,"수심",S.water+" m",float?"두 줄":"닻줄",S.water*S.ratio*(float?2:1)+" m");
  });
  function tension(S){return pull(S)/Math.sqrt(1-1/S.ratio**2);}

  const gm=S=>6-(800*5+200*S.cargo)/1000;
  const fuel=S=>.02*S.knots**3*120/S.knots;
  const slip=S=>100*(1-S.actual/10);
  const windowForce=S=>10*S.dive*S.area;
  const review=["짐을 높이 올렸어요","항해 시간이 짧아져요","날개가 헛돌아요","창이 더 깊이 잠겨요","탑이 바람에 밀려요","벽 밑이 밀려요"];
  const terms=["GM","연료량","슬립","창에 걸린 힘","전도 모멘트","활동 안전율"];
  const finalLesson=lesson("sea-design","바다에서 설계 한 번 해 보기","배에서 방파제까지 다섯 가지 설계에 도전해요.","종합 설계 GM 연료 슬립 잠수 창 풍력",
    {cargo:9,knots:12,actual:7,dive:50,area:.2,base:0,caseNo:0,match:1},[
    step("짐 싣기","① GM을 0.5 m 이상으로 맞춰요","가방 속 무거운 책처럼 200 t 짐을 옮겨요. 빈 배는 800 t이고 무게중심 높이는 5 m예요. 실은 뒤 메타센터 높이는 6 m예요.",[slide("cargo","짐 중심 높이",3,11,1,"m")],
      S=>"전체 중심 "+f(6-gm(S))+" m, GM은 <b>"+f(gm(S))+" m</b>예요. "+(gm(S)>=.5?"목표를 채웠어요.":"짐을 더 내려요."),"각 질량에 높이를 곱해 더하고 총질량으로 나눠요. GM은 작게 기울 때의 지표예요."),
    step("항해 계획","② 연료를 아끼며 제때 도착해요","120해리를 12시간 안에 가야 해요. 예시 배의 시간당 연료량(L)은 0.02 × 속력(노트)³이에요. 가장 적게 쓸 속력을 찾아요.",[slide("knots","속력",6,16,1,"노트")],
      S=>f(120/S.knots)+"시간 동안 "+f(fuel(S))+" L를 써요. "+(S.knots<10?"도착이 늦어요.":S.knots===10?"시간을 지키는 최소 연료예요.":"조금 늦춰도 돼요."),"1노트는 한 시간에 1해리를 가는 속력이에요. 바람과 물살은 뺐어요."),
    step("추진 점검","③ 슬립 20%에 맞춰요","피치 2 m의 프로펠러가 초당 5바퀴 돌아요. 이론 속력은 10 m/s예요. 관측 기록에서 목표 슬립에 맞는 값을 찾아요.",[slide("actual","관측 속력",5,10,1,"m/s")],
      S=>"1 − "+S.actual+" ÷ 10 = <b>"+f(slip(S))+"%</b>예요. "+(S.actual===8?"맞는 기록이에요.":"실제로 1초에 8 m 가는 기록을 찾아요."),"배의 속력을 쓴 겉보기 슬립이에요. 프로펠러로 들어오는 물의 속력은 다를 수 있어요."),
    step("잠수 창","④ 창을 누르는 힘을 줄여요","안쪽은 대기압이에요. 깊이 1 m마다 안팎 압력 차가 약 10 kPa 커져요. 60 m에서 90 kN 이하인 창을 찾아요.",[slide("dive","깊이",20,100,10,"m"),slide("area","창 면적",.1,.4,.1," m²")],
      S=>10*S.dive+" kPa × "+S.area+" m² = "+f(windowForce(S))+" kN. "+(S.dive!==60?"60 m에 맞춰요.":windowForce(S)<=90?"목표를 채웠어요.":"창을 줄여요."),"창 전체에 중심 깊이의 압력을 적용했어요. 재료와 두께도 따로 검토해야 해요."),
    step("기초 선택","⑤ 바람을 견딜 기초를 골라요","100 m 높이에 150 kN이 걸려요. 이 현장에선 모노파일과 자켓이 각각 12,000과 18,000 kN·m까지 버텨요. 무거운 받침은 놓을 수 없어요.",[choose],
      S=>["15,000 kN·m에 3,000이 모자라요.","15,000 kN·m를 견디고 3,000이 남아요.","중력식은 바닥 조건에 안 맞아요."][S.base],"연습용 후보들의 값이에요. 같은 형식도 치수와 지반에 따라 한도가 달라요."),
    step("상황 읽기","어떤 문제가 생겼나요?","상황을 하나 고른 뒤 그림에서 무엇이 달라지는지 찾아요. 다음 단계에서 어떤 계산을 쓸지 고를 거예요.",[S=>range("상황 번호","caseNo",S.caseNo,0,5,1,S.caseNo+1,1,6)],
      S=>review[S.caseNo]+". "+["두 중심의 높이를 비교해요.","같은 거리를 갈 때 쓴 기름을 봐요.","이론 거리와 실제 거리를 견줘요.","안팎 압력 차를 봐요.","힘이 작용하는 높이를 봐요.","바닥 마찰을 확인해요."][S.caseNo],"같은 힘이라도 어디에 작용하는지에 따라 필요한 계산이 달라져요."),
    step("짝짓기","상황에 맞는 계산을 찾아요","상황 번호를 바꿔 가며 여섯 가지를 짝지어 봐요.",[S=>range("상황 번호","caseNo",S.caseNo,0,5,1,S.caseNo+1,1,6),pick("match","계산",...terms)],
      S=>review[S.caseNo]+". "+(S.caseNo===S.match?"맞아요! "+terms[S.match]+" 계산을 써요.":"앞 단계의 단서를 떠올려요."),"계산을 시작할 때 단위를 나란히 적어 보세요. 힘은 kN, 힘에 거리를 곱한 모멘트는 kN·m예요.")
  ],S=>{
    const i=S.step>=5?S.caseNo:S.step;
    const B=[sea(i===1?S.knots/2:4,115,i===3?155:76)],W=[];
    if(i===0) B.push(boat(),part("bar","cargo",98,0,{z:79+S.cargo*7,w:60,d:38,h:24,m:gm(S)>=.5?"teal":"bad"}));
    if(i===1||i===2){
      B.push(boat({boxes:3}));
      W.push(arrow(-8,74,i===1?S.knots*9:S.actual*15,true));
      if(i===2) for(let j=0;j<3;j++) B.push(rod("blade"+j,[-9,73],[-9+24*Math.cos(j*2.094),73+24*Math.sin(j*2.094)],{y:2,width:10,tone:"sun"}));
    }
    if(i===3) B.push(boat({sub:1,port:14*Math.sqrt(S.area),z:131-S.dive}));
    if(i===4){B.push(tower(S.base)); W.push(arrow(-135,223,150));}
    if(i===5){B.push(part("bar","wall",56,0,{w:90,d:100,h:124,m:"steel"})); W.push(arrow(-132,72,150));}
    if(i===0) W.push({p:[[98,0,90],[98,0,79+S.cargo*7]],tone:"acc",over:1});
    const view=scene(B,S.step>=5?review[i]:["만재 1,000 t","항로 120해리","피치 2 m","잠수 깊이 "+S.dive+" m",bases[S.base]][i],W);
    if(S.step>=5) return result(view,"상황",S.caseNo+1+" / 6","단계",S.step===5?"단서 찾기":"짝짓기");
    return result(view,...[["짐 높이",S.cargo+" m","GM",f(gm(S))+" m"],["시간",f(120/S.knots)+" h","연료",f(fuel(S))+" L"],["이론 속력","10 m/s","슬립",f(slip(S))+"%"],["압력 차",10*S.dive+" kPa","힘",f(windowForce(S))+" kN"],["기초",bases[S.base],"전도 모멘트",150*100+" kN·m"]][i]);
  });
  return [windLesson,waveLesson,caissonLesson,moorLesson,finalLesson];
})();
