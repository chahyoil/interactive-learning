"use strict";

SIZE.ev4Car=[184,86,82];
ART.ev4Car=(w,d,h,o)=>{
  const m=mat(o,"acc"), glass="#24304a";
  let s=cube(0,0,16,w,d,31,m)
    +pg([[20,0,47],[46,0,80],[111,0,80],[148,0,47],[148,d,47],[20,d,47]],m[2])
    +onT(46,0,65,d,80,m[0],"")
    +pg([[111,0,80],[148,0,47],[148,d,47],[111,d,80]],"#547291")
    +pg([[20,d,47],[46,d,80],[111,d,80],[148,d,47]],m[1])
    +pg([[31,d,51],[49,d,75],[73,d,75],[73,d,51]],glass)
    +pg([[79,d,51],[79,d,75],[109,d,75],[135,d,51]],glass)
    +onR(6,31,74,9,w,"#ffe8a1")+onF(0,31,10,11,d,o.brake?"#ff5032":"#8c3044");
  for(const x of [36,148]){
    const [a,b]=P(x,d,19);
    s+='<g transform="matrix('+C+' .5 0 1 '+a+' '+b+')"><circle r="19" fill="#24304a"/><circle r="12" fill="#ccd8e5"/><circle r="5" fill="#526886"/></g>';
  }
  if(o.road){
    const grade=o.grade/100;
    const lane=cube(-28,-12,-8,240,110,8,MAT.steel)
      +[0,1,2,3].map(i=>onT(-22+i*60,89,34,5,0,"#fff")).join("");
    // 등각 투영 뒤 화면의 가로 좌표를 따라 차와 노면을 함께 기울여요.
    s='<g transform="matrix(1 '+(-grade/C)+' 0 1 0 0)">'+lane+s+'</g>';
    if(o.road===2){
      for(const z of [55,74,93]){
        const end=158+o.velocity*.53;
        s+=line([[end,6,z],[152,6,z],[161,6,z+6]],"#498ec7",3)
          +line([[152,6,z],[161,6,z-6]],"#498ec7",3);
      }
    }
    if(o.road===4&&o.push){
      const end=100+48*o.push;
      s+=line([[60,35,112],[end,35,112],[end-12,35,121]],"#38986c",5)
        +line([[end,35,112],[end-12,35,103]],"#38986c",5);
    }
  }
  return s;
};
SIZE.ev4Cell=[108,66,72];
ART.ev4Cell=(w,d,h,o)=>cube(0,0,0,w,d,60,MAT.navy)+cube(0,0,60,w,d,5,MAT.steel)
  +cube(10,24,65,16,16,7,MAT.bad)+cube(82,24,65,16,16,7,MAT.navy)
  +ico("bolt","T",54,33,65,32,"#35445f")+onF(9,13,90,34,d,"#172639")
  +onF(12,16,84*o.fill,28,d,o.cold?"#91d3ff":"#65db98");
SIZE.ev4Disc=[116,38,116];
ART.ev4Disc=(w,d,h,o)=>{
  const [a,b]=P(58,24,58);
  let s='<g transform="matrix('+C+' .5 0 1 '+a+' '+b+')"><circle cx="-8" r="54" fill="#35445f"/><circle r="54" fill="#b7c3d1"/><circle r="39" fill="#dfe6ee"/><circle r="21" fill="#5b6c8a"/>';
  for(let i=0;i<12;i++) s+='<circle transform="rotate('+i*30+')" cy="-46" r="3" fill="#35445f"/>';
  return s+'</g>'+cube(85,4,32,28,34,52,o.brake?MAT.bad:MAT.off);
};

const [ROADLOAD,BRAKEBLEND,WINTER,COSTCARBON]=(()=>{
  const slider=(s,key,label,min,max,step,u)=>range(label,key,s[key],min,max,step,s[key]+u,min+u,max+u);
  const choose=(s,key,label,...opts)=>picks(label,key,opts,s[key]);
  const step=(n,h,b,control,calc,r)=>({
    n,k:"직접 해보기",h,b:"<p>"+b+"</p>",r,legend:SIM,
    c:s=>ctl(control(s))+"<p>"+calc(s).note+"</p>",
    hud:s=>calc(s).hud,scene:s=>calc(s).scene
  });
  function lesson(id,title,sub,key,defaults,steps){
    return {id,title,sub,key,legend:SIM,init:()=>({step:0,...defaults}),enter:()=>{},acts:{},
      goals:steps.map(({h},i)=>[h,i]),steps,hud:s=>steps[s.step].hud(s)};
  }
  // 한 물체 옆에 같은 눈금의 막대를 세워 양을 견줘요.
  function plot(kind,label,rows,max,opts={}){
    const start=-rows.length*82, obj=part(kind,kind,start,0,opts);
    const B=[obj],L=[under(obj,label)],V=[[start+220,0,190]];
    rows.forEach(([name,v,unit,m="acc"],i)=>{
      const x=start+220+i*170;
      const bar=part("bar","col"+i,x,0,{m:v?m:"off",h:Math.max(3,175*v/max),grow:1,delay:i*45});
      B.push(bar); L.push(above(bar,num1(v)+unit),under(bar,name));
    });
    return {B,L,V};
  }
  function route(items,flows){
    const B=items.map(([kind,,o],i)=>part(kind,kind,(i-(items.length-1)/2)*222,0,o));
    return {B,L:B.map((b,i)=>(i%2?above:under)(b,items[i][1])),
      W:B.slice(1).map((b,i)=>link(B[i],b,{flow:flows[i]?go2(flows[i],"sun"):null}))};
  }
  const result=(note,scene,...hud)=>({note,scene,hud});
  const weight=1800*9.81;
  function forces(v,g=0,a=0,rr=.01){
    const angle=Math.atan(g/100),speed=v/3.6;
    const f=[weight*rr*Math.cos(angle),.39*speed**2,weight*Math.sin(angle),1800*a];
    const sum=f.reduce((x,y)=>x+y,0);
    return {f,sum,power:sum*speed/1000};
  }
  const speed=s=>slider(s,"speed","속도",20,120,10," km/h");
  const hill=s=>slider(s,"slope","경사",0,8,1,"%");
  const accel=s=>slider(s,"acc","1초마다 늘어나는 속도",0,2,.25," m/s");
  const names=["구름","공기","언덕","가속"];
  function load(v,g,a,rr,j,note){
    const {f,sum,power}=forces(v,g,a,rr);
    const rows=f.map((x,i)=>[names[i],x," N",["teal","acc","sun","violet"][i]]).filter((_,i)=>j<0||i===j);
    const car={road:j<0?5:j+1,grade:g,velocity:v,push:a};
    return result(note(f,sum,power),plot("ev4Car",v+" km/h",rows,j<0?3600:[270,450,1450,3600][j],car),
      [j<0?"필요한 힘":names[j]+" 몫",num(j<0?sum:f[j])+" N",1],[j<0?"바퀴 출력":"이 힘에 쓴 출력",num1((j<0?sum:f[j])*v/3600)+" kW"]);
  }
  const road=lesson("roadload","달릴 때 드는 힘","한 대의 승용차가 이겨 내야 할 힘을 더해 봐요.","구름 저항 공기 경사 가속 출력",
    {rr:1,speed:60,slope:3,acc:.5,fast:0,city:0},[
    step("타이어","평지에서도 힘이 필요해요","푹신한 매트 위에서 수레를 밀면 힘이 들어요. 타이어도 눌렸다 펴지며 열이 나요. 이때 굴러가는 걸 방해하는 힘이 <b>구름 저항</b>이에요.",
      s=>slider(s,"rr","무게에 대한 저항의 비율",.5,1.5,.1,"%"),
      s=>load(60,0,0,s.rr/100,0,f=>"차의 무게 17,658 N × "+s.rr+"% ≈ <b>"+num(f[0])+" N</b>이에요."),
      "질량 1,800 kg에 중력 가속도 9.81 m/s²를 곱했어요. 여기서는 구름 저항만 봐요."),
    step("공기","속도를 두 배로 올려 보세요","손바닥으로 물을 빨리 밀수록 힘이 들죠. 바람이 없을 때 <b>공기 저항</b>은 차의 속도를 두 번 곱한 값에 비례해요.",
      speed,s=>load(s.speed,0,0,.01,1,f=>"0.39 × ("+s.speed+" ÷ 3.6)² ≈ <b>"+num(f[1])+" N</b>이에요."),
      "공기 밀도 1.2 kg/m³와 공기 저항 계수에 앞면 넓이를 곱한 값 0.65 m²를 곱하고 반으로 나눴어요."),
    step("오르막","언덕이 차를 뒤로 당겨요","수평으로 100 m 갈 때 높아지는 미터 수가 경사율의 숫자예요. 완만한 길에서는 무게에 <b>경사율</b>을 곱하면 필요한 힘과 비슷해요.",
      hill,s=>load(60,s.slope,0,.01,2,f=>"어림값은 "+num(weight*s.slope/100)+" N, 길의 각도로 계산하면 약 "+num(f[2])+" N이에요.")),
    step("가속","속도를 높일 힘을 구해요","같은 카트라도 가득 채우면 출발하기 어렵죠. 속도를 높이는 데 더 드는 힘은 질량 × <b>가속도</b>예요.",
      accel,s=>load(60,0,s.acc,.01,3,f=>"1,800 × "+s.acc+" = <b>"+num(f[3])+" N</b>이에요. 속도를 유지하면 이 몫은 0이에요.")),
    step("힘 더하기","네 힘을 더해 출력을 구해요","시속 72 km는 초속 20 m예요. 네 힘의 합에 초속을 곱하면 그 순간 바퀴에 필요한 <b>출력</b>이 와트로 나와요.",
      s=>hill(s)+accel(s),s=>load(72,s.slope,s.acc,.01,-1,(f,sum,p)=>num(sum)+" N × 20 m/s = <b>"+num1(p)+" kW</b>예요."),
      "이제 구름 저항 비율은 1%로 고정해요. 모터와 기어에서 잃는 에너지는 따로 들어요."),
    step("고속 비교","80과 120은 얼마나 다를까요","평지에서 속도를 유지해요. 속도가 1.5배면 공기 저항은 2.25배예요. 1초에 가는 거리도 늘어 출력 차이는 더 커져요.",
      s=>choose(s,"fast","속도","80 km/h","120 km/h"),s=>{
        const v=s.fast?120:80,t=forces(v);
        return result("구름과 공기를 합친 출력은 시속 80 km일 때의 <b>"+(t.power/forces(80).power).toFixed(2)+"배</b>예요.",
          plot("ev4Car",v+" km/h",[["구름",t.f[0]," N"],["공기",t.f[1]," N","sun"]],450),["출력",num1(t.power)+" kW",1]);
      }),
    step("두 길","도심에선 출발을 되풀이해요","평지에서 신호를 지나며 속도를 높이는 순간과 고속도로에서 속도를 유지하는 순간을 견줘요. 어떤 힘이 가장 클까요?",
      s=>choose(s,"city","달리는 순간","도심 가속","고속도로"),s=>load(s.city?110:30,0,s.city?0:1,.01,-1,
        ()=>s.city?"시속 110 km를 유지해요. 공기 저항이 가장 커요.":"시속 30 km에서 초마다 1 m/s씩 빨라져요. 가속에만 1,800 N이 들어요."),
      "순간 출력만으로 여행 전체의 소비량을 알 수는 없어요. 가속한 시간과 멈추며 거둔 양도 봐야 해요.")
  ]);

  more(KEEP["regen"],{init:{seconds:5,stops:8},goals:[["회생 전력 구하기",0],["여러 번 멈춘 효과",1]],steps:[
    step("회생 전력","같은 양도 빨리 받으면 달라요","72 km/h에서 멈추며 56 Wh를 저장해요. 물 한 컵을 붓는 시간에 따라 물줄기가 달라지듯, 저장하는 시간이 짧으면 평균 전력이 커져요.",
      s=>slider(s,"seconds","멈추는 시간",3,12,1,"초"),s=>{
        const p=56*3.6/s.seconds;
        return result("56 Wh ÷ ("+s.seconds+" ÷ 3,600)시간 = "+num1(p)+" kW예요.",
          route([["clock",s.seconds+"초",{t:s.seconds/12}],["ev4Car","감속",{brake:true}],["ev4Cell","56 Wh",{fill:.56}]],[0,s.seconds/5]),
          ["평균 저장 전력",num1(p)+" kW",1]);
      },"모터와 배터리가 이 전력을 감당할 수 있다고 봤어요. 실제 전력은 멈추는 동안 달라져요."),
    step("여러 번","신호마다 얼마나 모일까요","매번 같은 속도에서 멈춰요. 한 번에 100 Wh 중 56 Wh가 돌아온다면 여러 번 멈춘 뒤에는 얼마나 돌아올까요?",
      s=>slider(s,"stops","멈춘 횟수",1,20,1,"번"),s=>result("다시 같은 속도를 내려면 매번 적어도 100 Wh가 필요해요. 한 번에 44 Wh 이상을 잃어요.",
        plot("ev4Cell","회수한 양",[["저장",56*s.stops," Wh","green"],["열",44*s.stops," Wh","bad"]],1120,{fill:s.stops/20}),
        ["누적 저장",num(56*s.stops)+" Wh",1]))
  ]});

  function brake(want,cap,note,limit=5000){
    const total=Math.min(want,limit),motor=Math.min(total,cap),pad=total-motor;
    const scene=plot(pad?"ev4Disc":"ev4Car",pad?"패드 작동":"패드 대기",[["회생",motor," N","green"],["마찰",pad," N","bad"]],3000,{brake:!!pad});
    return result(note,scene,["제동력",num(total)+" N",1],["부족한 힘",num(want-total)+" N"]);
  }
  const blend=lesson("brakeblend","회생과 마찰 브레이크 섞기","같은 페달을 밟아도 두 장치의 몫은 달라져요.","회생 제동 마찰 원페달 접지력 패드",
    {pedal:0,soft:1000,hard:3500,lift:1,ice:0,full:0,count:5},[
    step("한 페달","하나를 밟아 둘을 움직여요","둘이 줄을 함께 잡아당기듯 모터와 브레이크가 힘을 합쳐요. 차가 페달 신호를 보고 두 장치에 <b>제동력</b>을 나눠 줘요.",
      s=>choose(s,"pedal","페달","살짝","깊게"),s=>brake(s.pedal?4000:1500,2000,s.pedal?"모터와 패드가 2,000 N씩 맡아요.":"모터가 1,500 N을 맡아요."),
      "이 차는 회생으로 최대 2,000 N을 먼저 내요. 두 힘을 나누는 방식은 차마다 달라요."),
    step("살짝 밟기","모터만으로 충분할까요","바퀴가 모터를 돌리면 모터는 바퀴의 회전을 방해해요. 배터리가 전기를 잘 받고 속도가 충분할 때를 살펴봐요.",
      s=>slider(s,"soft","원하는 힘",250,2000,250," N"),s=>brake(s.soft,2000,"회생 한도까지 "+num(2000-s.soft)+" N의 여유가 있어요. 패드는 쉬어요.")),
    step("세게 밟기","모자란 힘은 패드가 맡아요","집게가 접시를 잡듯 <b>패드</b>가 바퀴와 함께 도는 디스크를 눌러요. 그때 생기는 마찰이 회전을 늦춰요.",
      s=>slider(s,"hard","원하는 힘",2000,5000,250," N"),s=>brake(s.hard,2000,"마찰 몫은 "+num(s.hard)+" − 2,000 = <b>"+num(s.hard-2000)+" N</b>이에요.")),
    step("원페달","가속 페달에서 발을 떼면","자전거 페달을 멈춰도 한동안 굴러가죠. <b>원페달 운전</b>에서는 가속 페달을 놓을 때 회생을 강하게 걸어 속도를 더 빨리 줄여요.",
      s=>choose(s,"lift","발을 뗄 때 회생","약하게","강하게"),s=>brake(s.lift?1800:450,2000,"다른 저항을 빼면 1초에 속도가 "+(s.lift?1:.25)+" m/s씩 줄어요."),
      "차종과 설정에 따라 완전히 멈추지 않을 수 있고, 회생이 제한되면 감속 느낌도 달라져요."),
    step("미끄러운 길","타이어가 버틸 힘도 한계예요","양말을 신고 매끈한 바닥에서 뛰면 멈추기 어렵죠. 타이어와 길이 버티는 <b>접지력</b>은 두 브레이크를 합쳐도 넘을 수 없어요.",
      s=>choose(s,"ice","3,000 N을 원해요","마른 길","빙판"),s=>brake(3000,s.ice?400:2000,s.ice?"회생을 줄이고 마찰을 더해도 이 길에서는 1,200 N까지만 전달돼요.":"이 길에서는 두 힘을 합쳐 원하는 만큼 줄여요.",s.ice?1200:5000),
      "빙판의 한도와 회생 비율은 예시예요. 실제 차는 바퀴의 미끄러짐을 감지해 힘을 조절해요."),
    step("가득 찬 팩","전기를 받을 곳이 없다면","같은 길에서 2,000 N을 요청해요. 배터리가 받아들일 수 있는 전력이 줄면 모터가 맡을 수 있는 힘도 줄어요.",
      s=>choose(s,"full","배터리","여유","차가움","가득 참"),s=>brake(2000,[2000,600,0][s.full],["회생만으로 충분해요.","회생이 600 N으로 줄어 패드가 1,400 N을 맡아요.","회생을 막은 상태라 패드가 전부 맡아요."][s.full])),
    step("패드 수명","패드가 덜 닳는 까닭은요","지우개를 적게 문지르면 오래 쓰죠. 한 번 멈출 때 100 Wh 중 모터가 80 Wh를 맡으면 패드와 디스크에서 나는 열이 줄어요.",
      s=>slider(s,"count","멈춘 횟수",1,15,1,"번"),s=>result("마찰열이 "+80*s.count+" Wh 줄어요. 줄어든 양 중 일부만 전기로 저장돼요.",
        plot("ev4Disc","마찰열 비교",[["마찰만",100*s.count," Wh","bad"],["회생 병행",20*s.count," Wh","sun"]],1500,{brake:true}),["마찰열 감소","80%",1]),
      "열이 80% 줄었다고 패드 수명이 다섯 배가 되는 건 아니에요. 재료나 온도도 영향을 줘요.")
  ]);

  more(KEEP["range"],{init:{watts:18,dist:200,startPct:80},goals:[["시간으로 거리 구하기",0],["도착 잔량 구하기",1]],steps:[
    step("달리는 시간","전력으로도 거리를 구해요","수도꼭지에서 매시간 같은 양의 물이 나와요. 배터리도 평균 <b>소비 전력</b>을 알면 60 kWh로 몇 시간 갈지 구할 수 있어요.",
      s=>slider(s,"watts","평균 소비 전력",12,30,2," kW"),s=>result("60 ÷ "+s.watts+" = "+num1(60/s.watts)+"시간이에요. 여기에 평균 시속 90 km를 곱해요.",
        plot("clock","달리는 시간",[["주행거리",5400/s.watts," km"]],450,{t:12/s.watts}),["예상 거리",num(5400/s.watts)+" km",1])),
    step("도착 잔량","목적지까지 갈 수 있을까요","60 kWh 팩에서 출발할 때 남은 양을 정해요. 1 km에 180 Wh씩 쓴다면 필요한 양은 거리 × 0.18 kWh예요.",
      s=>slider(s,"startPct","출발 잔량",20,100,5,"%")+slider(s,"dist","목적지까지",50,350,10," km"),s=>{
        const have=.6*s.startPct,need=.18*s.dist,left=have-need;
        return result(left<0?"도착하려면 적어도 "+num1(-left)+" kWh를 더 충전해야 해요.":"도착하면 "+num1(left)+" kWh, 팩의 "+num1(left/.6)+"%가 남아요.",
          plot("ev4Cell","출발 잔량",[["출발",have," kWh","green"],["필요",need," kWh",left<0?"bad":"sun"]],63,{fill:s.startPct/100}),
          [left<0?"부족":"도착 잔량",num1(Math.abs(left))+" kWh",1]);
      },"예상 소비량은 길과 날씨에 따라 달라져요. 실제 계획에는 여유를 둬요.")
  ]});

  const heater=s=>slider(s,"heat","난방 전력",0,6,.5," kW");
  const winter=lesson("winter","겨울에는 덜 가요","추운 날 달리는 데 쓰는 전기와 난방에 쓰는 전기를 나눠 봐요.","저온 이온 공기 밀도 난방 히터 열펌프 예열",
    {cold:1,temp:-10,heat:3,minutes:30,pump:1,plug:0,usable:54,habit:0},[
    step("찬 배터리","추우면 이온이 느려져요","찬 꿀은 천천히 흐르죠. 차가운 전지 안에서도 <b>리튬 이온</b>이 움직이기 어려워져요. 같은 전류를 꺼낼 때 전압이 더 떨어질 수 있어요.",
      s=>choose(s,"cold","팩 온도","따뜻함","차가움"),s=>result(s.cold?"전압이 사용 한도에 일찍 닿으면 60 kWh 중 54 kWh만 쓸 수도 있어요.":"이 예에선 따뜻할 때 60 kWh를 쓸 수 있어요.",
        route([["ev4Cell","배터리",{cold:s.cold,fill:s.cold?.9:1}],["ev4Car","주행"]],[s.cold?2.5:1]),
        ["사용 가능",s.cold?"54 kWh":"60 kWh",1]),"온도가 오르면 다시 쓸 수 있는 양도 있어요. 예시의 10% 차이는 영구적인 용량 감소와 달라요."),
    step("찬 공기","같은 부피에 공기가 더 많아요","같은 기압이면 찬 공기 쪽이 더 빽빽해요. 부피 1 m³에 든 공기의 질량인 <b>밀도</b>가 커질수록 공기 저항도 커져요.",
      s=>slider(s,"temp","바깥 기온",-20,20,5," °C"),s=>{
        const rho=101325/(287.05*(273.15+s.temp)),f=rho*.325*(100/3.6)**2;
        return result("공기 밀도는 약 "+rho.toFixed(3)+" kg/m³예요. 시속 100 km에서 저항은 약 "+num(f)+" N이에요.",
          plot("ev4Car","100 km/h",[["20 °C",101325/(287.05*293.15)*.325*(100/3.6)**2," N"],["선택한 날",f," N","teal"]],370),
          ["공기 저항",num(f)+" N",1]);
      },"건조한 공기로 보고 기압 101,325 Pa을 287.05와 절대온도(섭씨 + 273.15)의 곱으로 나눴어요."),
    step("히터","멈춰 있어도 전기를 써요","전기난로처럼 차 안을 데우는 <b>히터</b>는 정차 중에도 전기를 쓸 수 있어요. 전력에 켜 둔 시간을 곱해 보세요.",
      s=>heater(s)+slider(s,"minutes","켜 둔 시간",10,90,10,"분"),s=>{
        const e=s.heat*s.minutes/60;
        return result(s.heat+" kW × ("+s.minutes+" ÷ 60)시간 = "+num1(e)+" kWh예요.",
          plot("clock",s.minutes+"분",[["난방",e," kWh","sun"]],9,{t:s.minutes/90}),["사용량",num1(e)+" kWh",1]);
      }),
    step("열펌프","바깥의 열을 옮겨 와요","냉장고가 안의 열을 밖으로 보내듯 <b>열펌프</b>는 차 밖의 열을 안으로 옮겨요. 실내에 열 3 kWh를 보내 봐요.",
      s=>choose(s,"pump","난방 방식","전기 저항","열펌프"),s=>result(s.pump?"전기 1.5 kWh로 밖에서 열 1.5 kWh를 더 가져와요.":"전기 3 kWh를 열로 바꿔요.",
        plot("ev4Car","실내 열 3 kWh",[["전기",s.pump?1.5:3," kWh"],["외부 열",s.pump?1.5:0," kWh","sun"]],3),["필요 전기",s.pump?"1.5 kWh":"3 kWh",1]),
      "열펌프가 쓴 전기의 두 배만큼 열을 보낸다고 봤어요. 바깥이 아주 추우면 이 비율이 낮아질 수 있어요."),
    step("출발 준비","충전 중에 미리 데워요","출발 전에 실내를 데우는 <b>예열</b>에 2 kWh가 들어요. 충전기에서 이만큼 공급할 수 있으면 주행에 쓸 전기가 남아요.",
      s=>choose(s,"plug","예열에 쓸 전기","배터리에서","충전기에서"),s=>result(s.plug?"팩에 60 kWh가 남아요. 충전기에서 받은 전기에도 요금이 붙어요.":"팩에서 2 kWh를 꺼내 58 kWh로 출발해요.",
        route([[s.plug?"tower":"ev4Cell",s.plug?"외부 전원":"배터리",{fill:58/60,icon:"bolt"}],["ev4Car","예열 2 kWh"]],[1.4]),["출발",s.plug?"60 kWh":"58 kWh",1])),
    step("겨울 거리","난방까지 더해 거리를 구해요","시속 60 km로 달려요. 주행에만 1 km당 180 Wh를 써요. 난방 전력을 시속으로 나누면 1 km당 난방에 쓴 양이 나와요.",
      s=>slider(s,"usable","쓸 수 있는 양",45,60,1," kWh")+heater(s),s=>{
        const wh=180+s.heat*1000/60,km=s.usable*1000/wh;
        return result("1 km에 "+num1(wh)+" Wh를 써서 약 "+num(km)+" km를 가요.",
          plot("ev4Cell",s.usable+" kWh",[["난방 끔",s.usable/.18," km"],["선택 조건",km," km","sun"]],340,{fill:s.usable/60,cold:1}),["예상 거리",num(km)+" km",1]);
      }),
    step("짧은 외출","식은 실내를 몇 번 데울까요","같은 거리를 가도 긴 간격을 두고 차를 여러 번 쓰면 그때마다 실내가 식어요. 볼일을 모아서 보면 어떤 차이가 날까요?",
      s=>choose(s,"habit","외출 방식","세 번 따로","한 번에"),s=>result("처음 데울 때마다 0.8 kWh라면 "+(s.habit?"한 번에 0.8 kWh":"세 번에 2.4 kWh")+"를 써요.",
        plot("tower","집",[["처음 데우기",s.habit?.8:2.4," kWh","sun"]],2.4),["예열 횟수",s.habit?"1회":"3회",1]),
      "주행 중 온도를 유지하는 전기는 뺐어요. 실내가 얼마나 식는지는 주차 시간과 바깥 기온에 따라 달라요.")
  ]);

  const grid=s=>slider(s,"grid","발전 배출량",0,1000,50," g/kWh");
  const build=s=>slider(s,"extra","전기차를 만들 때 더 나온 양",1,6,1," t");
  const cost=lesson("costcarbon","한 달 쓰면 얼마, 얼마나 남길까","한 달 교통비와 두 차의 탄소 배출량을 가상 조건으로 비교해요.","전비 요금 휘발유 충전 손실 탄소 배출 재활용",
    {use:18,km:1000,price:250,efficiency:90,grid:400,extra:3,reuse:0},[
    step("1 km 몫","100 km에 쓴 전기를 나눠요","과자 한 봉지의 값을 개수로 나누면 한 개 값이 나오죠. 차가 1 km에 쓰는 전기도 같은 방법으로 구해요.",
      s=>slider(s,"use","100 km에 쓴 전기",12,26,1," kWh"),s=>result(s.use+" kWh ÷ 100 = "+s.use*10+" Wh예요. 1 kWh로 가는 거리인 <b>전비</b>는 "+num1(100/s.use)+" km/kWh예요.",
        plot("ev4Car","1 km",[["사용량",s.use*10," Wh"]],260),["전비",num1(100/s.use)+" km/kWh",1])),
    step("한 달 요금","같은 거리를 달리면 얼마일까요","전기차는 1 km에 0.18 kWh를 써요. 휘발유차는 1 L로 15 km를 가고 1 L에 1,800원이에요. 가상 요금을 바꿔 보세요.",
      s=>slider(s,"km","월 주행거리",300,2000,100," km")+slider(s,"price","1 kWh 요금",100,800,50,"원"),s=>{
        const e=.18*s.price*s.km,g=120*s.km;
        return result("충전 손실을 빼면 "+(e<g?"전기차":"휘발유차")+"가 한 달에 "+num(Math.abs(g-e))+"원 덜 들어요.",
          plot("ev4Car","월 "+num(s.km)+" km",[["전기",e,"원"],["휘발유",g,"원","sun"]],300000),["전기료",num(e)+"원",1]);
      }),
    step("충전 손실","계량기는 더 많이 돌아가요","양동이로 물을 옮기다 흘리듯 충전할 때도 열로 빠지는 몫이 있어요. 팩에 넣을 양을 <b>충전 효율</b>로 나눠요.",
      s=>slider(s,"efficiency","충전 효율",75,100,5,"%"),s=>{
        const need=.18*s.km,buy=need*100/s.efficiency;
        return result("월 "+num(s.km)+" km에 "+num1(buy)+" kWh를 사요. 1 kWh에 "+s.price+"원이면 "+num(buy*s.price)+"원이에요.",
          plot("ev4Cell","월 충전량",[["저장",need," kWh","green"],["손실",buy-need," kWh","bad"]],360,{fill:s.efficiency/100}),["월 전기료",num(buy*s.price)+"원",1]);
      }),
    step("발전과 탄소","어떤 전기로 채웠나요","이제 충전 효율은 90%예요. 1 km에 사는 전기 0.2 kWh에 발전할 때 나온 <b>이산화탄소</b>를 곱해요. 휘발유차 배기는 160 g/km로 가정해요.",
      grid,s=>result("1 km에 0.2 × "+s.grid+" = "+s.grid*.2+" g이에요. "+(s.grid===800?"두 값이 같아요.":s.grid<800?"발전 쪽이 적어요.":"발전 쪽이 많아요."),
        plot("globe","1 km 배출량",[["발전",s.grid*.2," g","teal"],["배기",160," g","sun"]],200),["발전",s.grid*.2+" g/km",1]),
      "전기망 앱에서 다루는 발전원 구성에 따라 값이 달라져요. 특정 나라의 수치가 아니며 연료 채굴과 운송은 뺐어요."),
    step("차 만들기","출발선이 다를 수 있어요","광석을 캐고 금속을 가공할 때도 탄소가 나와요. 휘발유차를 만들 때 6 t이 나오고 배터리가 든 전기차는 그보다 더 나온다고 가정해요.",
      build,s=>result("전기차는 "+(6+s.extra)+" t에서 시작해요. 1 t은 100만 g이에요.",
        plot("tower","가상 공장",[["전기차",6+s.extra," t"],["휘발유차",6," t","sun"]],12),["제조 차이",s.extra+" t",1]),
      "배터리 크기, 재료와 공장에서 쓰는 전기에 따라 제조 배출량은 달라져요."),
    step("같아지는 때","몇 km에서 따라잡을까요","제조 때 더 나온 양을 1 km마다 줄이는 양으로 나눠요. 앞의 가상 조건에서 제조와 운행을 합쳐 두 차가 같아지는 거리를 구해요.",
      s=>build(s)+grid(s),s=>{
        const gap=160-.2*s.grid,km=gap>0?s.extra*1e6/gap:0;
        return result(gap>0?"1 km마다 "+gap+" g씩 줄여 약 "+num(km)+" km에서 같아져요.":gap===0?"운행 배출량이 같아 제조 차이가 남아요.":"운행할수록 차이가 더 벌어져요.",
          plot("globe","10만 km 합계",[["전기차",6+s.extra+s.grid*.02," t"],["휘발유차",22," t","sun"]],32),["같아지는 거리",km?num(km)+" km":"없어요",1]);
      }),
    step("다시 쓰기","배터리가 차에서 내려온 뒤","낡은 책을 물려주거나 종이로 되살리듯, 팩을 다른 용도로 쓰는 <b>재사용</b>과 재료를 뽑아 쓰는 <b>재활용</b>이 있어요.",
      s=>choose(s,"reuse","전문 업체의 검사 결과","저장용으로 적합","재료 회수로 결정"),s=>result(s.reuse?"전문 시설에서 금속 등을 골라내 새 제품의 재료로 써요.":"건물에서 전기를 모아 두는 장치로 한 번 더 쓸 수 있어요.",
        route([["ev4Car","사용한 차"],["ev4Cell","검사",{fill:.65}],s.reuse?["pack","회수한 재료",{w:80,d:62,h:52,m:"steel"}]:["tower","건물용 저장 장치"]],[1.5,2]),["다음 쓰임",s.reuse?"재활용":"재사용",1]),
      "회수와 가공에도 에너지가 들어요. 앞의 비교에는 이 과정의 배출량과 새 재료를 아낀 효과를 넣지 않았어요.")
  ]);
  return [road,blend,winter,cost];
})();
