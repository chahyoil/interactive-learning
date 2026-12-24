"use strict";

ART.flight1Battery=(w,d,h,o)=>{
  const fill=o.level;
  return cube(0,0,0,w,d,h-9,MAT.navy)
    +cube(12,10,h-9,16,16,9,MAT.bad)+cube(w-28,10,h-9,16,16,9,MAT.steel)
    +onF(8,10,w-16,h-28,d,"#18223b")
    +onF(11,13,(w-22)*fill,h-34,d,fill<.2?LED.bad:LED.ok)
    +word(o.text,"T",w/2,d*.7,h-9,16,"#fff");
};
SIZE.flight1Battery=[138,76,68];

const [PROPS,BATTERY_,PAYLOAD,AIRDEN]=(()=>{
  const f=v=>v.toFixed(1), N=v=>f(v)+" N", min=v=>f(v)+"분";
  const arrow=(a,b,tone="acc")=>({p:[a,b],tone,arrow:1,over:1});
  const tag=(text,z,dy=-30)=>({id:"force",x:0,y:0,z,text,dy});
  const box=(id,x,y,z,w,d,h,tone)=>({id,x:x-w/2,y:y-d/2,z,w,d,h,tone});
  const hub=(id,x,y,z,r,h,tone)=>({...box(id,x,y,z,2*r,2*r,h,tone),...CYL});
  const spin=()=>playBtn("turn","천천히 돌리기",16);
  const slider=(s,key,label,lo,hi,inc,u)=>range(label,key,s[key],lo,hi,inc,s[key]+u,lo+u,hi+u);
  const choice=(s,label,list)=>picks(label,"opt",list,s.opt);
  const answer=(control,t)=>ctl(control)+"<p>"+t+"</p>";
  const step=(n,h,b,c,r)=>({n,h,b:"<p>"+b+"</p>",k:"직접 해보기",c,r});
  function lesson(id,title,sub,key,goals,defaults,steps,model,draw){
    const init=()=>({step:0,opt:0,phase:0,...defaults});
    return {id,title,sub,key,goals,legend:SIM+" 기체 조건은 설명용이에요.",init,
      enter:s=>Object.assign(s,init(),{step:s.step}),
      acts:{turn:(s,dt)=>{s.phase+=dt*model(s).rpm/2400;}},
      hud:s=>model(s).hud,steps:steps.map(a=>({...a,scene:s=>draw(s,model(s))}))};
  }

  // 날마다 축에서 잰 거리를 회전시켜 홀수 개 날도 같은 축에 매달아요.
  function rotor(id,x,y,z,r,angle,count=2,thick=5){
    const B=[hub(id+"motor",x,y,z-34,Math.min(22,r*.27),28,"dark"),
      hub(id+"axle",x,y,z-6,7,6,"sun")];
    for(let i=0;i<count;i++){
      const a=angle+i*2*Math.PI/count, c=Math.cos(a)*r, t=Math.sin(a)*r;
      const outline=[[0,-.05],[.4,-.16],[.88,-.13],[1,-.02],[.93,.09],[.46,.12],[0,.05]];
      B.push(prism(id+"blade"+i,outline.map(([u,v])=>[x+c*u-t*v,y+t*u+c*v]),{axis:"z",z,t:thick,tone:"acc"}));
    }
    B.push(hub(id+"cap",x,y,z+thick,Math.min(13,r*.22),7,"sun"));
    return B;
  }
  function bench(s,d,t,label,count=2,thick=5){
    const r=d*2.6, top=156+t*8;
    const B=rotor("main",0,0,130,r,s.phase,count,thick);
    const W=[arrow([0,0,156],[0,0,top]),{p:circleP(64).concat([[.5,0]]).map(([x,y])=>[2*r*x,2*r*y,130])}];
    for(const k of [-1,1]){
      const x=k*r*.55;
      W.push(arrow([x,-x,106],[x,-x,106-70*Math.sqrt(t/9.8)*40/d],"sun"));
    }
    return {B,W,L:[tag("추력 "+N(t),top),{...tag(label,0,40),id:"base"}],V:[[-150,150,0],[150,-150,0],[0,0,340]]};
  }
  const ideal=d=>9.8*Math.sqrt(9.8/(2*1.225*Math.PI*(d/200)**2));
  const rev=s=>9.8*(s.rpm/3000)**2;
  more(KEEP["propeller"],{init:{rpm:3000},acts:{turn:(s,dt)=>{s.phase+=dt*s.rpm/2400;}},
    goals:[["같은 힘으로 동력 아끼기",0],["회전수로 추력 맞추기",1]],steps:[
      {...step("절약","20 cm 날과 견줘 봐요","같은 1 kg을 띄워요. 지름별로 필요한 동력을 비교해 보세요. 노란 화살표가 짧을수록 공기가 천천히 지나가요.",
        s=>answer(slider(s,"d","지름",20,60,5," cm"),"20 cm일 때보다 "+f(ideal(20)-ideal(s.d))+" W를 아껴요."),
        "공기 밀도는 1.225 kg/m³로 잡았어요. 모터 손실과 날이 받는 저항은 뺐어요."),
        hud:s=>[["20 cm",f(ideal(20))+" W"],["선택한 날",f(ideal(s.d))+" W",1]],
        scene:s=>bench(s,s.d,9.8,"지름 "+s.d+" cm")},
      {...step("회전수","1 kg을 띄울 속도를 찾아요","40 cm 날을 1분에 몇 바퀴 돌릴까요? 이 모형은 분당 3천 바퀴에서 9.8 N을 내요. 회전수의 비를 두 번 곱해 힘을 구해요.",
        s=>answer(slider(s,"rpm","분당 회전수",1500,4500,250,"회")+spin(),
          s.rpm===3000?"무게와 딱 맞아요.":s.rpm<3000?"무게를 이기지 못해요.":"멈춰 있던 기체가 올라가기 시작해요.")),
        hud:s=>[["추력",N(rev(s)),1],["무게","9.8 N"]],scene:s=>bench(s,40,rev(s),"분당 "+s.rpm+"회")}
    ]});

  function prop(s){
    const i=s.step, d=i===5?[30,40,50][s.opt]:i===6?[40,50,40][s.opt]:s.d;
    const count=i===0?2+s.opt:2, rpm=i===3?3000*(40/d)**2:s.rpm;
    const factor=i===1?[1,1.15,1.25][s.opt]:1;
    const t=9.8*(rpm/3000)**2*(d/40)**4*(count/2)**.6*factor;
    const speed=Math.PI*d/100*rpm/60;
    return {d,count,rpm,t,speed,hud:[["분당 회전",num(rpm)+"회"],["추력",N(t),1],["끝 속도",f(speed)+" m/s"]]};
  }
  const rpmCtl=s=>slider(s,"rpm","분당 회전수",1500,4500,250,"회");
  const props=lesson("props","프로펠러 고르기","어떤 날을 얼마나 빨리 돌리면 될까요?","날 수 지름 피치 회전수 소음",
    [["날 수와 피치",0],["회전수와 추력",2],["끝 속도와 소리",4],["기체에 맞는 짝",5]],
    {rpm:3000,d:40},[
      step("날 수","한 바퀴에 몇 번 밀까요?","노를 여러 개 달면 물을 자주 젓듯이, <b>날 수</b>를 늘리면 같은 시간에 공기를 더 자주 밀어요. 날 길이는 축에서 끝까지 20 cm예요.",
        s=>answer(choice(s,"날 수",["2장","3장","4장"])+spin(),"한 바퀴에 날이 한 지점을 "+prop(s).count+"번 지나가요."),
        "날이 많으면 앞 날이 흔든 공기를 뒤 날이 만나요. 여기선 날 수를 두 배로 하면 힘이 약 1.52배가 된다고 가정해요."),
      step("피치","나사처럼 한 바퀴 돌아요","나사가 한 바퀴에 나아가는 거리처럼 날이 미끄러지지 않고 한 바퀴에 갈 거리를 <b>피치</b>라고 해요. 날을 더 세우면 피치가 커져요.",
        s=>answer(choice(s,"날 기울기",["완만","중간","가파름"]),"같은 회전수에서 힘이 처음의 "+[100,115,125][s.opt]+"%라고 가정했어요."),
        "공기는 나사산처럼 단단하지 않아요. 날을 너무 세우면 흐름이 떨어져 힘이 잘 늘지 않아요."),
      step("제곱","회전수를 두 배로 바꿔요","같은 날과 같은 공기에서 제자리 추력은 <b>회전수의 제곱</b>에 비례한다고 봐요. 분당 1,500회와 3,000회를 견줘 보세요.",
        s=>answer(rpmCtl(s)+spin(),"1,500회일 때의 "+num1((s.rpm/1500)**2)+"배 힘을 내요.")),
      step("긴 날","큰 날은 천천히 돌아도 돼요","닮은 날은 같은 회전수에서 지름의 비를 네 번 곱한 만큼 힘이 달라져요. 이번엔 힘을 9.8 N에 맞춰 회전수를 바꿔요.",
        s=>answer(slider(s,"d","지름",30,60,5," cm")+spin(),"40 cm 기준 회전수의 "+num(100*prop(s).rpm/3000)+"%로 돌아요.")),
      step("끝 속도","날 끝이 그리는 길을 재요","한 바퀴에 날 끝은 원 둘레만큼 가요. <b>끝 속도</b>가 빨라지면 공기가 더 거세게 흔들려 소리가 커지기 쉬워요.",
        s=>answer(rpmCtl(s),"둘레 약 1.26 m에 초당 "+num1(s.rpm/60)+"바퀴를 곱해요.")),
      step("짝 찾기","몸체에 맞는 날을 골라요","분당 3천 회에서 9.8 N 이상이 필요해요. 이 모형의 장착 한도는 지름 42 cm예요. 두 조건을 함께 맞춰 보세요.",
        s=>answer(choice(s,"지름",["30 cm","40 cm","50 cm"]),["힘이 모자라요.","힘과 장착 조건이 다 맞아요.","힘은 충분해도 날이 너무 길어요."][s.opt])),
      step("엇갈린 짝","길이가 맞아도 살펴봐요","기체 설명서에 지름 40 cm, 시계 방향용이라고 쓰여 있어요. 표시가 다른 날을 달면 어떤 문제가 생길까요?",
        s=>answer(choice(s,"지름과 방향",["40 반시계","50 시계","40 시계"]),["회전 방향이 달라요. 달지 않아요.","날 끝이 주변에 닿을 수 있어요.","두 표시가 맞아요. 손상도 살펴요."][s.opt]),
        "전원을 끄고 제조사가 지정한 부품인지 확인해요. 그림은 날 자체를 알맞은 방향으로 돌린 성능이에요.")
    ],prop,(s,a)=>{
      const g=bench(s,a.d,a.t,s.step===6?["40 cm 반시계","50 cm 시계","40 cm 시계"][s.opt]:a.d+" cm · "+a.count+"장",a.count);
      if(s.step===1){
        g.B.push(rod("section",[-155,90],[-87,96+24*s.opt],{y:114,t:12,width:10,tone:"sun"}));
        g.L.push({id:"cut",x:-121,y:120,z:90,dy:44,text:"옆에서 본 날"});
      }
      if(s.step===4){
        const len=a.speed*1.3;
        g.W.push(arrow([104,0,140],[104,len,140],"acc"));
      }
      if(s.step>=5) g.B.push(hub("fit",0,0,0,109,6,a.d>42?"bad":"ghost"));
      return g;
    });

  // 같은 원판 넓이에서 이상 동력은 질량의 1.5제곱에 비례해요.
  const watts=kg=>120*kg**1.5;
  function craft(t,label,r=46){
    const B=[box("body",0,0,94,104,76,32,"dark"),box("shell",0,0,126,94,66,12,"acc"),
      hub("nose",38,0,138,9,6,"sun")];
    for(const j of [-1,1]){
      B.push(box("arm"+j,0,j*28,103,210,14,14,"dark"));
      for(const k of [-1,1]){
        const id="wing"+j+"_"+k;
        B.push(box(id+"strut",k*98,j*55,103,14,68,14,"dark"),...rotor(id,k*98,j*82,137,r,j*k*.48));
      }
    }
    const top=165+t*9;
    return {B,L:[tag(label,top)],W:[arrow([0,0,165],[0,0,top])],V:[[0,0,365],[-170,170,0],[170,-170,0]]};
  }
  function clockAt(g,m){
    const c=part("clock","time",205,-105,{h:108,t:m/60});
    g.B.push(c); g.L.push(under(c,min(m)));
  }
  function battery(s){
    const i=s.step, volts=i===0?[10,12,15][s.opt]:12;
    const ah=i===5?[3,4,5][s.opt]:s.ah, wh=volts*ah;
    const kg=i===5?[.9,1,1.3][s.opt]:s.kg;
    const power=i===3?s.power:i===6?[120,150,180][s.opt]:watts(kg);
    const reserve=i<4?0:s.reserve, minutes=60*wh*(1-reserve/100)/power;
    return {wh,ah,volts,kg,power,reserve,minutes,hud:[["에너지",wh+" Wh"],["소비 전력",num(power)+" W"],[i===7?"쓸 수 있는 시간":i<4?"다 쓸 때까지":"예상 시간",min(minutes),1]]};
  }
  const time=lesson("flighttime","얼마나 날 수 있을까","배터리 표시를 비행 시간으로 바꿔 봐요.","배터리 전압 용량 전력 에너지 귀환 시간",
    [["전압과 용량",0],["뜨는 데 드는 전력",2],["시간과 남길 몫",3],["무게와 바람",5],["돌아올 여유",7]],
    {ah:4,kg:1,power:120,reserve:25,out:7},[
      step("전압","배터리 속 에너지를 읽어요","물탱크의 물처럼 배터리에도 쓸 수 있는 양이 있어요. <b>에너지</b>는 전압(V)에 용량(Ah)을 곱해 와트시(Wh)로 나타내요.",
        s=>answer(choice(s,"표시 전압",["10 V","12 V","15 V"]),battery(s).volts+" V × 4 Ah = "+battery(s).wh+" Wh예요."),
        "서로 다른 배터리의 표시를 읽는 예예요. 실제 기체에는 지정된 배터리를 써요."),
      step("용량","작은 단위를 바꿔 읽어요","배터리에 적힌 1,000 mAh는 1 Ah예요. 전압이 12 V로 같다면 용량이 두 배일 때 에너지도 두 배예요.",
        s=>answer(range("표시 용량","ah",s.ah,2,6,1,num(s.ah*1000)+" mAh","2,000","6,000"),"12 V × "+s.ah+" Ah = "+battery(s).wh+" Wh예요.")),
      step("뜨는 전력","제자리에서도 전기를 써요","날이 공기를 계속 밀어요. 모터 손실까지 합쳐 배터리에서 매초 꺼내 쓰는 에너지를 <b>소비 전력</b>이라고 해요.",
        s=>answer(slider(s,"kg","전체 질량",.8,1.6,.1," kg"),N(9.8*s.kg)+"을 내는 데 약 "+num(watts(s.kg))+" W를 써요."),
        "1 kg에 120 W인 예시예요. 같은 날에서 질량이 두 배면 전력이 약 2.83배 든다고 봐요."),
      step("시간","몇 분이면 다 쓸까요?","48 Wh를 일정한 전력으로 나눠요. 답은 시간이니 60을 곱해 분으로 바꿔요. 끝까지 쓴다고 가정한 계산이에요.",
        s=>answer(slider(s,"power","소비 전력",80,240,20," W"),"48 ÷ "+s.power+" × 60 = "+min(battery(s).minutes)+"이에요.")),
      step("남길 몫","착륙할 전기를 남겨요","잔량이 적으면 힘을 낼 때 전압이 뚝 떨어질 수 있어요. 착륙과 뜻밖의 상황에 쓸 몫을 먼저 빼요.",
        s=>answer(slider(s,"reserve","남길 비율",10,40,5,"%"),"48 Wh 중 "+f(48*s.reserve/100)+" Wh를 남겨요."),
        "비율은 연습용이에요. 제조사의 잔량 경고와 착륙 지침을 따라요."),
      step("무게","큰 배터리로 더 오래 날까요?","12 V 배터리 세 개를 하나씩 비교해요. 용량이 크면 에너지도 늘지만 무거운 기체를 띄우는 전력도 커져요.",
        s=>answer(choice(s,"용량",["3 Ah","4 Ah","5 Ah"]),"기체까지 "+f(battery(s).kg)+" kg이에요. 25%를 남기면 "+min(battery(s).minutes)+" 쓸 수 있어요.")),
      step("맞바람","제자리를 지키려면요?","바람에 밀리지 않으려면 옆으로도 힘을 내야 해요. 바람에 맞서느라 전력을 더 쓰는 경우를 비교해요.",
        s=>answer(choice(s,"바람",["잔잔함","약한 바람","강한 바람"]),"예시 전력 "+battery(s).power+" W로 버티면 잔잔할 때보다 "+min(18-battery(s).minutes)+" 짧아요.")),
      step("귀환","지금 돌아오면 넉넉할까요?","25%를 빼면 18분을 쓸 수 있어요. 맞바람 탓에 오는 길은 간 시간의 1.5배가 걸려요. 전력은 120 W로 잡아요.",
        s=>{const left=18-s.out*2.5;return answer(slider(s,"out","가는 시간",3,10,1,"분"),"왕복 "+min(s.out*2.5)+". "+(left>0?min(left)+" 여유가 있어요.":min(-left)+" 모자라니 거리를 줄여요."));})
    ],battery,(s,a)=>{
      const i=s.step,g=i===2||i===5||i===6?craft(9.8*a.kg,"위로 "+N(9.8*a.kg)):{B:[],L:[],W:[]};
      const cell=part("flight1Battery","cell",g.B.length?-196:-100,g.B.length?105:30,
        {w:90+12*a.ah,level:i===7?Math.max(0,1-s.out*2.5/24):1-a.reserve/100,text:a.wh+" Wh"});
      g.B.push(cell);g.L.push(under(cell,i===7?"왕복 뒤":a.volts+" V · "+a.ah+" Ah"));
      if(i===6&&s.opt) for(let j=0;j<3;j++)g.W.push(arrow([-200,-40,80+j*30],[-200+60*s.opt,-40,80+j*30],"sun"));
      if(i===7){
        clockAt(g,s.out*2.5);
        g.L[g.L.length-1].text="왕복 "+min(s.out*2.5);
        if(s.out*2.5>24)g.L[0].text="왕복 불가";
      }
      else if(i>=3) clockAt(g,a.minutes);
      else if(i<2){
        const b=part("bar","energy",104,-30,{m:"sun",h:a.wh*2.6,grow:1});
        g.B.push(b);g.L.push(above(b,a.wh+" Wh"));
      }
      return g;
    });

  function loadModel(s){
    const i=s.step, grams=i===2||i===3?400:s.grams, kg=1+grams/1000;
    const need=kg*9.8, pos=i===2?(s.opt-1)*10:i===3?s.pos:0;
    const shift=pos*grams/(kg*1000), minutes=36*60/watts(kg);
    return {kg,grams,need,pos,shift,minutes,hud:[["총질량",kg.toFixed(2)+" kg"],["필요 추력",N(need),1],
      i===4?["예상 시간",min(minutes)]:i===2||i===3?["중심 이동",f(Math.abs(shift))+" cm"]:["짐",grams+" g"]]};
  }
  const cargo=s=>slider(s,"grams","짐",0,800,50," g");
  const payload=lesson("payload","짐을 실으면","짐의 무게와 위치를 함께 골라 봐요.","하중 무게 중심 최대 이륙 무게 고정",
    [["필요한 추력",0],["짐을 놓을 자리",2],["시간과 이륙 한도",4],["고정 확인",6]],{grams:300,pos:8},[
      step("짐 무게","짐까지 함께 들어요","가방을 메고 계단을 오르듯 드론도 짐까지 들어야 해요. 배터리를 넣은 1 kg 기체에 짐을 얹고 <b>필요 추력</b>을 구해요.",
        s=>answer(cargo(s),loadModel(s).kg.toFixed(2)+" kg × 9.8 ≈ "+N(loadModel(s).need)+"이에요.")),
      step("힘의 여유","뜨기만 하면 충분할까요?","위로 속도를 내거나 내려오다 멈추려면 무게보다 큰 힘이 필요해요. 최대 추력 15 N에서 필요한 힘을 빼 보세요.",
        s=>{const v=15-loadModel(s).need;return answer(cargo(s),v>0?N(v)+"만큼 더 낼 수 있어요.":N(-v)+" 모자라 떠 있을 수 없어요.");}),
      step("무게 중심","시소처럼 한쪽이 내려가요","기체와 짐을 한 점에 받쳐 균형을 잡을 수 있는 자리가 <b>무게 중심</b>이에요. 400 g 짐을 옮기면 빨간 표시도 따라가요.",
        s=>answer(choice(s,"짐 자리",["왼쪽","가운데","오른쪽"]),s.opt===1?"양쪽이 같은 힘을 나눠 내요.":"짐 쪽이 더 큰 힘을 내야 수평을 지켜요.")),
      step("자리 맞추기","중심을 원래 자리로 돌려요","기체 중심에서 짐까지의 거리에 짐이 전체에서 차지하는 비율을 곱하면 중심이 옮겨 간 거리가 나와요.",
        s=>answer(range("짐 위치","pos",s.pos,-10,10,1,s.pos+" cm","왼쪽","오른쪽"),s.pos?Math.abs(s.pos)+" × 0.4 ÷ 1.4 ≈ "+f(Math.abs(loadModel(s).shift))+" cm 어긋나요.":"가운데에 맞았어요.")),
      step("비행 시간","같은 배터리로 견줘요","쓸 수 있는 에너지는 36 Wh예요. 빈 기체는 120 W를 써서 18분 떠요. 짐을 더하면 얼마나 줄까요?",
        s=>answer(cargo(s),"약 "+num(watts(loadModel(s).kg))+" W를 써서 시간이 "+min(18-loadModel(s).minutes)+" 줄어요.")),
      step("이륙 한도","짐만 재면 빠지는 게 있어요","<b>최대 이륙 무게</b>에는 배터리와 고정 장치도 들어가요. 이 예에선 장치까지 1 kg이고 전체 한도는 1.5 kg이에요.",
        s=>answer(cargo(s),s.grams>500?(s.grams-500)+" g 초과예요. 짐을 덜어요.":"한도까지 "+(500-s.grams)+" g 남아요. 추력 여유도 확인해요.")),
      step("짐 고정","흔들리지 않게 잡아 줘요","전원을 끄고 지정된 자리에 짐을 고정해요. 짐이 움직이면 중심도 바뀌어요. 끈이 날이나 센서를 가리지 않는지 살펴요.",
        s=>answer(choice(s,"고정 상태",["헐거움","단단함"]),s.opt?"짐이 밀리지 않아요. 주변과 비행 규칙도 확인해요.":"짐이 옆으로 밀렸어요. 뜨기 전에 다시 고정해요."))
    ],loadModel,(s,a)=>{
      const g=craft(a.need,"필요 "+N(a.need)),i=s.step;
      const dx=i===6&&!s.opt?38:a.pos*5,h=25+a.grams*.05;
      if(a.grams){
        const b=part("pack","load",dx,-dx,{w:70,d:58,h,m:(i===5&&a.kg>1.5)||(i===6&&!s.opt)?"bad":"card",text:a.grams+" g"});
        b.z=94-h;g.B.push(b);
        if(i===6&&s.opt)for(const k of [-1,1])g.B.push(box("strap"+k,k*24,0,b.z-2,7,62,h+2,"dark"));
      }
      if(i===2||i===3){
        const x=a.shift*5;
        g.W.push({p:[[-80,80,10],[80,-80,10]]},arrow([x,-x,80],[x,-x,10],"bad"));
        g.L.push({...tag("중심 이동 "+f(Math.abs(a.shift))+" cm",0,36),id:"center"});
      }
      if(i===1){
        g.W.push(arrow([118,-118,165],[118,-118,300],"sun"));
        g.L.push({id:"limit",x:118,y:-118,z:300,dy:-30,text:"최대 15 N"});
      }
      if(i===4)clockAt(g,a.minutes);
      if(i===5)g.B.push(part("pad","scale",0,0,{text:"1.5 kg",h:22,m:a.kg>1.5?"bad":"white"}));
      return g;
    });

  function air(s){
    const i=s.step, alt=i===4||i===5?2500:s.alt;
    // 등온 대기 근사. 습도 실험은 30도에서 수증기 분압을 반영해요.
    const temp=i===2?30:s.temp, humid=i===2?s.opt*50:0;
    const rho=1.2*Math.exp(-alt/8400)*293.15/(273.15+temp)*(1-.378*4.24/101.3*humid/100);
    const d=i===5?s.d:40, t=12*rho/1.2*(d/40)**4;
    return {rho,t,d,alt,hud:[["해발",num(alt)+" m"],["밀도",rho.toFixed(3)+" kg/m³"],["추력",N(t),1]]};
  }
  const elevation=s=>slider(s,"alt","이륙장 해발 고도",0,4000,250," m");
  const margin=s=>{const diff=air(s).t-9.8;return diff>=0?"무게보다 "+Math.abs(diff).toFixed(2)+" N 커요.":Math.abs(diff).toFixed(2)+" N 모자라요.";};
  const density=lesson("airden","높은 곳, 더운 날","산 위에서 같은 날을 같은 속도로 돌리면 어떨까요?","공기 밀도 해발 고도 기온 습도 추력",
    [["높이와 공기 밀도",0],["기온과 습도",1],["산 위의 추력",3],["현장 점검",6]],
    {alt:0,temp:20,d:40},[
      step("공기 밀도","같은 부피에 얼마나 들까요?","같은 상자에 구슬을 듬성듬성 넣으면 가벼워져요. 공기 1 m³의 질량을 <b>공기 밀도</b>라고 해요. 높은 곳은 기압이 낮아 공기가 덜 들어 있어요.",
        s=>answer(elevation(s),"바닷가 밀도 1.2 kg/m³의 약 "+num(air(s).rho/1.2*100)+"%예요."),
        "기온은 20도로 고정하고 높이가 8,400 m 늘 때마다 밀도가 약 37%로 줄어드는 모형을 써요."),
      step("기온","더워지면 공기가 퍼져요","같은 기압에서 데운 공기는 부풀어요. 날이 같은 부피를 쓸고 지나가도 밀어내는 공기의 질량이 작아져요.",
        s=>answer(slider(s,"temp","기온",0,40,5," °C"),"20도 기준 추력 12 N에 293.15 ÷ "+(273.15+s.temp).toFixed(2)+"를 곱해요."),
        "온도 비를 구할 때는 섭씨에 273.15를 더한 절대 온도를 써요."),
      step("습기","습하면 더 무거울까요?","같은 기압과 기온에서 수증기가 마른 공기 일부를 대신해요. 물 분자는 공기 분자 평균보다 가벼워 밀도가 조금 낮아져요.",
        s=>answer(choice(s,"30도에서 상대 습도",["0%","50%","100%"]),"건조할 때보다 밀도가 약 "+f(100*.378*4.24/101.3*s.opt/2)+"% 낮아요."),
        "물방울이 섞인 안개는 빼고 수증기만 비교했어요."),
      step("산 위","1 kg을 띄울 수 있을까요?","해발 0 m에서 12 N을 내는 속도로 고정해요. 추력은 공기 밀도에 비례해요. 이륙장을 높여 9.8 N보다 작아지는 곳을 찾아요.",
        s=>answer(elevation(s),margin(s)),"해발 고도는 바다를 기준으로 잰 땅의 높이예요. 드론을 지면에서 그만큼 올리는 실험이 아니에요."),
      step("부족 신호","힘을 다 써도 가라앉아요","해발 2,500 m예요. 앞에서 쓴 회전수가 이 기체의 한계라면 높이를 지키지 못해요. 어떤 신호부터 살필까요?",
        s=>answer(choice(s,"관찰한 모습",["최대 출력에 하강","화면이 어두움"]),s.opt?"화면 밝기만으로는 추력을 알 수 없어요.":"힘이 부족한 신호예요. 무리해서 계속 날리지 않아요.")),
      step("날 길이","지름으로 얼마나 보충될까요?","해발 2,500 m에서 닮은 날을 같은 속도로 돌려요. 지름이 커지면 더 넓은 곳을 훑고 날 끝도 빨라져요.",
        s=>answer(slider(s,"d","지름",38,44,1," cm"),margin(s)),
        "모터가 회전수를 유지한다고 본 계산이에요. 실제로는 부하가 커져요. 지정된 규격을 지켜요."),
      step("현장 순서","이륙 전에 어디부터 볼까요?","먼저 비행이 허용된 곳인지 확인해요. 날씨와 이륙장 높이를 기체 한도와 견주고, 짐과 배터리까지 확인해요.",
        s=>answer(choice(s,"점검 차례",["장소","날씨","기체"]),["비행 규칙과 주변 사람을 확인해요.","고도와 기온, 바람이 한도를 넘으면 미뤄요.","짐 고정과 잔량을 확인해요. 이상이 있으면 뜨지 않아요."][s.opt]))
    ],air,(s,a)=>{
      const i=s.step,g=craft(a.t,"추력 "+N(a.t),a.d*1.15);
      if(i<3){
        const count=Math.round(48*a.rho/1.2);
        for(let k=0;k<count;k++){
          const j=k*23%53;
          g.B.push(hub("dot"+k,-225+j%6*16,115+Math.floor(j/18)*18,35+Math.floor(j/6)%3*32,5,8,i===1&&s.temp>20?"sun":i===2&&k<s.opt?"acc":""));
        }
        g.L.push({id:"sample",x:-180,y:135,z:0,dy:35,text:"같은 부피"});
      }else if(i===6){
        const parts=[part("pad","site",-180,110),part("tower","weather",195,-115),part("flight1Battery","cell",0,0,{level:1,text:"48 Wh"})];
        const b=parts[s.opt];g.B.push(b);g.L.push(under(b,["이륙장","기상 관측","배터리"][s.opt]));
      }else{
        g.W.push(arrow([0,0,92],[0,0,3],"bad"));
        g.L.push({...tag("무게 9.8 N",0,36),id:"weight"});
        if(i===3)g.B.push(part("bar","alt",190,-108,{h:6+a.alt/20,m:"teal"}));
        if(i===4&&s.opt===0)g.W.push(arrow([120,-120,160],[120,-120,30],"bad"));
      }
      return g;
    });
  return [props,time,payload,density];
})();
