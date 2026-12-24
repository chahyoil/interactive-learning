/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";
const demo="설명을 위해 단순하게 만든 예시예요.";
const rad=a=>a*Math.PI/180, round1=x=>Math.round(x*10)/10;
const box=(id,x,y,z,w,d,h,tone="",o={})=>({id,x,y,z,w,d,h,tone,...o});
const drum=(id,x,y,z,d,h,tone)=>box(id,x-d/2,y-d/2,z,d,d,h,tone,CYL);
const wheel=(id,x,y,z,d,tone,rot=0,teeth=0)=>box(id,x-d/2,y,z-d/2,d,18,d,tone,
  {...WHEEL,rot,...(teeth?{p:gearP(teeth,.2)}:{})});
const tag=(id,x,y,z,text,dy=-38)=>({id,x,y,z,text,dy});
const arrow=(p,tone="acc")=>({p,tone,arrow:1});
const slide=(S,key,label,min,max,step,u)=>range(label,key,S[key],min,max,step,S[key]+u,min+u,max+u);
const lessonState=defaults=>({init:()=>({step:0,...defaults}),enter:S=>Object.assign(S,defaults),acts:{}});
const page=(n,h,b,scene,c)=>({n,h,b:"<p>"+b+"</p>",scene,c,k:c?"직접 해보기":"원리"});

/* 1. 회전각과 전압을 같은 시계로 계산해요. */
const L1=(()=>{
  const voltage=(S,a)=>6*S.speed*Math.sin(rad(a));
  function generator(S){
    const a=rad(S.angle), B=[],W=[],V=[[-200,100,0],[-200,100,230],[0,-80,0],[0,-80,230]];
    // 자석 앞을 지나는 전선만 위에 그려요.
    for(let i=0;i<4;i++){
      const x=-122+i*20;
      W.push({p:[[x,58,24],[x,-58,24],[x,-58,196],[x,58,196]],tone:"sun"},
        {p:[[x,58,196],[x,58,24]],over:1,tone:"sun"});
    }
    for(const sign of [-1,1]){
      const x=-92+sign*32*Math.cos(a),z=110+sign*32*Math.sin(a);
      B.push(rod("pole"+sign,[x-32,z],[x+32,z],{width:32,y:-14,t:28,rot:a,tone:sign>0?"acc":"dark"}));
    }
    B.push(wheel("shaft",-92,15,110,15,"sun"));
    if(S.step){
      const cycles=S.step===2?S.speed:1;
      const point=t=>[36+t*.5,-64-t*.5,115+8*voltage(S,t*cycles)];
      W.push({p:[[36,-64,115],[216,-244,115]],tone:"mute"},
        {p:Array.from({length:73},(_,i)=>point(5*i)),tone:"acc"});
      const [x,y,z]=point(cycles?(S.angle+S.second*360)/cycles:0);
      B.push(drum("dot",x,y,z-8,16,16,"sun"));
      V.push([226,-254,220],[226,-254,10]);
    }
    return {B,W,V,L:[tag("coil",-92,0,230,"코일"),tag("magnet",-92,0,0,"자석",66),...(S.step?[tag("wave",126,-154,230,S.step===2?"1초":"한 바퀴")]:[])]};
  }
  function energy(S){
    const B=[box("base",-200,-40,0,400,80,16,"dark")];
    for(let i=0;i<S.hours;i++) B.push(box("hour"+i,-196+i*50,-35,16,44,70,S.kw*55,"sun",{grow:1}));
    return {B,V:[[200,-40,236]],L:[tag("time",0,40,0,"한 칸에 한 시간",50)]};
  }
  return {id:"induction",title:"전기를 만드는 원리",sub:"자석 한 바퀴를 따라 전압의 방향과 크기를 읽어요.",legend:demo,
    ...lessonState({angle:0,second:0,speed:1,kw:2,hours:3}),
    changed:(S,key)=>{if(key==="speed") S.second=S.angle=0;},
    acts:{spin:(S,dt)=>{
      const next=S.angle+360*S.speed*dt;
      if(next>=360) S.second=(S.second+1)%S.speed;
      S.angle=next%360;
    }},
    goals:[["코일에 전압이 생기는 조건",0],["회전과 사인파",2],["전력과 에너지의 단위",4]],
    hud:S=>S.step<3?[["회전",S.speed+"회/초"],["각도",Math.floor(S.angle)+"°"],["순간 전압",round1(voltage(S,S.angle))+" V",1]]:
      [["전력",S.kw+" kW"],["시간",S.hours+" h"],["에너지",S.kw*S.hours+" kWh",1]],
    steps:[
      page("코일","자석을 돌리면 왜 전기가 생길까요?","전선을 감은 고리를 <b>코일</b>이라고 해요. 안에서 자석이 돌면 고리를 통과하는 자기장의 양이 변해 전압이 생겨요. 회로를 닫으면 전류가 흘러요.",generator,
        ()=>ctl(playBtn("spin","자석 돌리기",16))),
      page("사인파","반 바퀴마다 방향이 바뀌어요","초당 한 바퀴 돌 때의 한순간을 골라 보세요. 전압은 <b>6 × sin(각도)</b>예요. 이렇게 오르내리는 곡선을 사인파라고 해요.",generator,
        S=>ctl(slide(S,"angle","회전각",0,360,15,"°"))+"<p>90°와 270°에서 전압의 부호를 비교해 보세요.</p>"),
      page("속도","두 배 빨리 돌리면 어때요?","같은 코일과 자석이에요. 두 배 빨리 돌리면 전압의 최댓값도 두 배가 되고, 1초에 파동도 두 번 반복돼요.",generator,
        S=>ctl(picks("초당 회전 수","speed",["정지","1회","2회"],S.speed)+playBtn("spin","회전 보기",16))+`<p>최대 전압은 <b>${6*S.speed} V</b>예요.</p>`),
      page("전력","지금 얼마나 빠르게 쓰나요?","전기 난로를 3시간 켜요. <b>전력</b>은 에너지를 쓰는 빠르기예요. 1킬로와트(kW)는 1초에 1,000줄(J)의 에너지를 쓴다는 뜻이에요.",energy,
        S=>ctl(slide(S,"kw","난로 전력",1,4,1," kW"))),
      page("에너지","한 시간씩 쌓아 봐요","같은 세기로 오래 켤수록 쓴 에너지가 늘어요. <b>전력 × 시간</b>으로 구한 양을 킬로와트시(kWh)로 나타내요.",energy,
        S=>ctl(slide(S,"hours","켜 둔 시간",1,8,1,"시간"))+`<p>2 kW × ${S.hours} h = <b>${2*S.hours} kWh</b></p>`)
    ]};
})();

/* 2. 물, 공기, 빛 */
const L2=(()=>{
  const water=S=>9.81*S.height*S.flow*.8;
  const wind=S=>.5*1.2*100*.4*S.v**3/1000;
  const light=S=>Math.cos(rad(S.tilt));
  function source(S){
    const B=[],W=[],L=[],V=[[-210,60,270],[210,-100,0]];
    let level;
    if(S.step<2){
      const h=S.height*4;
      const width=8*S.flow;
      B.push(box("dam",-210,-54,0,110,108,h,"dark"),box("lake",-210,-54,h,110,108,12,""),
        box("fall",-100,-width/2,6,18,width,h+6,""),
        box("river",-100,-34,0,180,68,6,""),
        wheel("runner",-39,-9,49,86,"sun",S.rot,10),wheel("axle",-39,9,49,19,"dark"),
        box("support",-47,-26,6,16,17,43,"dark"));
      for(const y of [-60,54]) B.push(box("bank"+y,-210,y,0,110,6,h+18,"dark"));
      for(const y of [-38,34]) B.push(box("edge"+y,-100,y,0,180,4,10,"dark"));
      for(const y of [-24,0,24]) W.push({p:[[-202,y,h+13],[-180,y,h+13],[-174,y+6,h+13],[-152,y+6,h+13]],tone:"mute",over:1});
      W.push(arrow([[-81,0,h+10],[-81,0,36]],"acc"),arrow([[8,0,7],[64,0,7]],"solid"));
      L.push(tag("lakeName",-155,0,h+32,"저수지"),tag("runnerName",-39,0,0,"수차",55));
      level=water(S)/water({height:60,flow:5});
    }else if(S.step<4){
      B.push(drum("mast",-80,-25,0,24,146,"dark"),wheel("hub",-80,16,146,30,"sun"));
      for(let i=0;i<3;i++){
        const a=S.rot+i*Math.PI*2/3,x=-80+60*Math.cos(a),z=146+60*Math.sin(a);
        B.push(prism("blade"+i,[[x-48,z-11],[x+48,z+3],[x+48,z+11],[x-48,z+9]],{y:0,t:14,rot:a,tone:"acc"}));
      }
      for(let i=0;i<3;i++) W.push({...arrow([[-170+i*45,62+9*S.v,146],[-170+i*45,62,146]],"solid"),over:1});
      level=wind(S)/wind({v:12});
    }else{
      const a=-rad(S.tilt);
      B.push(drum("foot",-80,68,0,54,9,"dark"),drum("post",-80,68,9,14,91,""),wheel("pivot",-80,52,100,24,"sun"));
      for(let i=-2;i<=2;i++){
        const x=-80+34*i*Math.cos(a),z=100+34*i*Math.sin(a);
        B.push(rod("cell"+i,[x-16,z],[x+16,z],{width:8,t:104,y:-52,rot:a,tone:"dark"}));
        for(const y of [-26,0,26]){
          const edge=u=>[x+u*Math.cos(a)-4*Math.sin(a),y,z+u*Math.sin(a)+4*Math.cos(a)];
          W.push({p:[edge(-15),edge(15)],tone:"mute",over:1});
        }
        W.push(arrow([[-80+i*34,0,274],[-80+i*34,0,202]],"sun"));
      }
      level=light(S);
    }
    B.push(drum("socket",130,-90,0,70,14,"dark"));
    if(level>1e-8) B.push(drum("power",130,-90,14,60,level*200,"acc"));
    L.push(tag("meter",130,-90,234,"출력"));
    return {B,W,L,V};
  }
  return {id:"nature",title:"물과 바람과 햇빛",sub:"물의 높이, 바람의 빠르기, 빛을 받는 각도를 바꿔 봐요.",legend:"장치마다 출력 눈금이 다른 예시예요. 회전은 느리게 보여 줘요.",
    ...lessonState({height:40,flow:2,v:6,tilt:30,rot:0,choice:0}),
    changed:(S,key)=>{if(key==="choice") S.v=S.choice?12:6;},
    acts:{turn:(S,dt)=>{S.rot+=dt*(S.step<2?S.flow:S.v/4);}},
    goals:[["낙차와 유량",1],["풍속이 두 배일 때",2],["햇빛을 정면으로 받는 면적",4]],
    hud:S=>S.step<2?[["낙차",S.height+" m"],["초당 물",S.flow+" m³"],["수력",round1(water(S))+" kW",1]]:
      S.step<4?[["풍속",S.v+" m/s"],["풍력",wind(S).toFixed(2)+" kW",1]]:[["빛을 받는 비율",round1(100*light(S))+"%"],["태양광",round1(400*light(S))+" W",1]],
    steps:[
      page("물 높이","더 높은 곳에서 물을 내려요","물의 높이 차를 <b>낙차</b>라고 해요. 같은 양의 물도 두 배 높이에서 떨어지면 물레방아처럼 생긴 수차에 줄 수 있는 에너지가 두 배예요.",source,
        S=>ctl(slide(S,"height","낙차",20,60,5," m")+playBtn("turn","수차 돌리기",16))),
      page("물의 양","1초에 물이 얼마나 지나갈까요?","초당 흐르는 물의 부피가 <b>유량</b>이에요. 물의 에너지 중 80%를 전기로 바꾼다고 해 봐요.",source,
        S=>ctl(slide(S,"flow","초당 물의 양",1,5,1," m³"))+`<p>9.81 × 40 × ${S.flow} × 0.8 ≈ <b>${round1(water(S))} kW</b></p><p>댐은 물을 모아 출력을 조절할 수 있지만 강의 생태계를 바꿔요.</p>`),
      page("풍속","바람이 두 배면 출력은 여덟 배","바람이 두 배 빨라지면 같은 시간에 두 배 많은 공기가 지나가요. 공기 한 덩이의 운동 에너지도 네 배라서 <b>2 × 4 = 8배</b>예요.",source,
        S=>ctl(slide(S,"v","풍속",4,12,1," m/s")+playBtn("turn","날개 돌리기",16))+`<p>이 구간에선 0.024 × ${S.v}³ ≈ ${wind(S).toFixed(2)} kW예요.</p>`),
      page("풍력의 조건","센 바람에도 한계가 있어요","날개가 훑는 면적은 100 m², 공기 1 m³의 질량은 1.2 kg, 전기로 바꾸는 비율은 40%로 잡았어요. 연료는 들지 않지만 바람에 따라 출력이 달라져요.",source,
        S=>ctl(picks("바람 바꾸기","choice",["약하게","강하게"],S.choice))+"<p>실제 장치는 최대 출력을 제한하고, 너무 강한 바람에는 멈춰요.</p>"),
      page("태양광","빛을 정면으로 받아 봐요","태양전지는 빛을 바로 전기로 바꿔요. 위에서 오는 직사광선만 보면, 수평에서 기울인 각도의 <b>코사인</b>만큼 빛을 받아요.",source,
        S=>ctl(slide(S,"tilt","판의 기울기",0,90,5,"°"))+`<p>400 × cos(${S.tilt}°) ≈ ${round1(400*light(S))} W</p><p>지붕에도 달 수 있지만 밤에는 햇빛이 없어요.</p>`)
    ]};
})();

/* 3. 증기 회로와 열수지 */
function steam(S,nuclear=false){
  const B=[drum("boiler",-158,0,nuclear?0:12,94,nuclear?146:134,"acc"),drum("lid",-158,0,146,104,12,"dark")],
    L=[tag("heat",-158,0,170,nuclear?"증기 발생기":"보일러")],W=[];
  if(!nuclear){
    B.push(drum("rim",-158,0,0,102,12,"dark"),
      box("firebox",-191,47,12,66,6,54,"dark"),
      prism("fire",[[-181,21],[-181,44],[-172,36],[-163,61],[-149,37],[-140,49],[-135,21]],{y:53,t:3,tone:"sun"}),
      drum("vent",-158,0,158,22,22,"dark"));
    for(let i=0;i<3;i++) B.push({...wheel("bubble"+i,-172+14*i,47,86+17*i,10+i*2,""),d:3});
    if(!S.step){
      for(const dx of [-18,0,18]) W.push({p:Array.from({length:20},(_,i)=>[-158+dx*(.4+i/30)+5*Math.sin(i*.45),0,180+i*3]),tone:"solid"});
      L[0]=tag("heat",-158,0,246,"보일러");
    }else L[0].z=192;
  }
  if(nuclear||S.step>=1){
    // 발전기와 터빈의 중심을 같은 y축 위에 놓아요.
    B.push(box("stand",-45,-214,0,90,70,46,"",{face:"발전기",fs:17}),
      box("gen",-50,-217,46,100,76,90,"dark"),
      drum("cap",0,-179,136,45,12,"sun"),
      {...wheel("shaft",0,-141,94,16,"sun"),d:131},
      wheel("turbine",0,-10,94,50,"sun",S.rot),wheel("axle",0,8,94,26,"dark"),
      box("bearing",-12,-40,9,24,22,77,"dark"),box("foot",-33,-52,0,66,46,9,"dark"));
    for(let i=0;i<10;i++){
      const a=S.rot+i*Math.PI/5,x=39*Math.cos(a),z=94+39*Math.sin(a);
      B.push(prism("vane"+i,[[x-14,z-8],[x+14,z-4],[x+14,z+8],[x-14,z+1]],{y:-9,t:15,rot:a,tone:"sun"}));
    }
    L.push(tag("turb",0,0,174,"터빈"));
    W.push(arrow([[-112,0,122],[-52,0,122]]));
  }
  if(nuclear||S.step>=2){
    B.push(box("cold",-46,126,0,110,74,55,"",{face:"응축기"}));
    for(let i=0;i<4;i++) B.push(box("fin"+i,-37+25*i,130,55,16,66,12,"acc"));
    B.push(drum("pump",-158,161,0,42,40,"dark"),drum("motor",-158,161,40,28,15,"sun"));
    W.push(arrow([[0,18,59],[0,80,59],[0,122,40]],"solid"),
      arrow([[-48,161,25],[-134,161,25]],"solid"),arrow([[-158,140,25],[-158,52,25]],"solid"));
  }
  if(nuclear){
    B.push(drum("core",-270,74,0,84,116,"sun"),drum("head",-270,74,116,90,12,"dark"));
    L.push(tag("reactor",-270,74,150,"원자로"));
    W.push(arrow([[-270,32,90],[-270,0,90],[-210,0,90]]),
      arrow([[-190,34,40],[-190,74,40],[-224,74,40]],"solid"));
  }
  return {B,L,W};
}
const L3=(()=>{
  const limit=S=>100*(1-S.cold/S.hot);
  const work=S=>S.step===3?limit(S):40+60*S.reuse/100;
  function budget(S){
    const values=[100,work(S),100-work(S)], names=["받은 열",S.step===3?"최대 일":"전기","남은 열"];
    const B=values.map((v,i)=>drum("part"+i,(i-1)*165,0,0,86,2*v,["sun","acc","dark"][i]));
    if(S.step===4 && S.reuse){
      B[1].h=80;
      B.push(drum("extra",0,0,80,86,2*(work(S)-40),"sun"));
    }
    return {B,L:names.map((t,i)=>tag("share"+i,(i-1)*165,0,values[i]*2+24,t))};
  }
  return {id:"steam",title:"불로 물 끓이기",sub:"물은 한 바퀴 돌아오지만 열은 어디로 갈까요?",legend:demo,
    ...lessonState({rot:0,hot:600,cold:300,reuse:25}),
    acts:{turn:(S,dt)=>{S.rot+=1.6*dt;}},
    goals:[["증기로 발전기 돌리기",1],["물을 되돌리는 장치",2],["열효율의 한계",3],["배기가스의 열 쓰기",4]],
    hud:S=>S.step===1?[["축 회전",round1(S.rot/(2*Math.PI))+"바퀴",1]]:S.step<3?[["물의 모습",["물 → 증기","팽창하는 증기","증기 → 물"][S.step]],["에너지",["열","회전 → 전기","열 방출"][S.step]]]:
      [["받은 열","100 J"],[S.step===3?"카르노 한계":"발전 효율",round1(work(S))+"%",1],["남은 열",round1(100-work(S))+" J"]],
    steps:[
      page("보일러","불로 물을 끓여요","보일러에서 연료를 태워 물에 열을 줘요. 압력이 높은 뜨거운 수증기가 생겨요. 연료를 저장해 두고 필요할 때 쓸 수 있지만 화석 연료를 태우면 이산화탄소가 나와요.",S=>steam(S)),
      page("터빈","증기가 날개를 밀어요","증기가 팽창하면서 날개가 달린 바퀴인 <b>터빈</b>을 돌려요. 축으로 연결된 발전기도 함께 돌아요. 앞에서 본 자석을 돌릴 힘이 여기서 와요.",S=>steam(S),
        ()=>ctl(playBtn("turn","터빈 돌리기",16))),
      page("식히기","증기를 다시 물로 바꿔요","터빈을 나온 증기는 <b>응축기</b>에서 열을 내주고 물이 돼요. 펌프로 물의 압력을 높여 보일러로 돌려보내요. 물은 돌아오지만 내보낸 열은 돌아오지 않아요.",S=>steam(S)),
      page("열효율","받은 열을 다 쓸 수 있을까요?","열을 일로 바꾸는 비율의 상한이 <b>카르노 효율</b>이에요. 온도는 켈빈(K)으로 재요.",budget,
        S=>ctl(slide(S,"hot","뜨거운 쪽",500,900,25," K")+slide(S,"cold","찬 쪽",280,360,5," K"))+`<p>1 − ${S.cold} ÷ ${S.hot} ≈ <b>${round1(limit(S))}%</b><br>실제 효율은 이보다 낮아요.</p>`),
      page("복합 발전","배기가스로 한 번 더 끓여요","가스 터빈으로 열 100 J 중 40 J를 전기로 바꿨어요. 남은 60 J로 증기를 만들어 터빈을 또 돌리는 게 <b>복합 발전</b>이에요.",budget,
        S=>ctl(slide(S,"reuse","남은 열의 전환율",0,40,5,"%"))+`<p>전기 40 + ${round1(.6*S.reuse)} = <b>${work(S)} J</b>예요. 연료를 더 알뜰하게 쓰지만 설비가 복잡해져요.</p>`)
    ]};
})();

/* 4. 한 세대의 평균 분열 수를 다음 세대로 넘겨요. */
const L4=(()=>{
  const factor=S=>1.2-.008*S.depth;
  const count=(S,i)=>10*factor(S)**i;
  function split(S){
    const B=[],W=[],many=S.step===1;
    // 각 세대를 화면의 같은 높이에 맞추고 갈라지는 경로 위에 중성자를 놓아요.
    const at=(u,z)=>[u/2,-u/2,z];
    const particle=(id,u,z,d,tone)=>{
      const [x,y]=at(u,z);
      B.push({...wheel(id,x,y-3,z,d,tone),d:6});
    };
    const first=many?-185:-24;
    particle("incoming",first-106,120,16,"dark");
    W.push(arrow([at(first-94,120),at(first-24,120)],"solid"));
    const rows=[[120],[40,200],[4,80,160,236]];
    rows.slice(0,many?3:1).forEach((row,i)=>row.forEach((v,j)=>{
      const u=first+i*190,id=i+"_"+j;
      particle("a"+id,u-5,v+15,27,"acc");
      particle("b"+id,u+5,v-15,24,"sun");
      for(const sign of [-1,1]){
        const next=many&&i<2, end=next?rows[i+1][2*j+(sign+1)/2]:v+sign*22;
        const mid=next?(v+end)/2:end, x=u+(next?95:80);
        particle("n"+id+sign,x,mid,13,"dark");
        W.push(arrow([at(u+22,v),at(x-13,mid)],"solid"));
        if(next) W.push(arrow([at(x+12,mid),at(u+168,end)],"solid"));
      }
    }));
    return {B,W,L:[tag("hit",...at(first,170),"핵분열"),tag("out",...at(many?285:56,many?280:120),"중성자",many?-38:78)]};
  }
  function chain(S){
    const B=[box("core",-218,-40,0,104,80,116,"sun"),box("rail",-218,40,0,104,22,16,"dark")];
    for(let i=0;i<3;i++){
      const x=-190+24*i;
      // 단면 앞에서 제어봉이 내려가는 깊이를 보여 줘요.
      B.push(drum("control"+i,x,51,116-S.depth,14,116,"dark"));
    }
    B.push(box("grip",-206,41,232-S.depth,80,20,10,"dark"));
    for(let i=0;i<=S.gen;i++) B.push(drum("generation"+i,-54+48*i,0,0,36,8*count(S,i),i===S.gen?"acc":""));
    return {B,V:[[186,0,220]],L:[tag("rod",-166,51,257-S.depth,"제어봉"),tag("last",186,0,244,"세대별 분열")]};
  }
  function layers(S){
    const waste=S.step===6,B=[drum("fuel",-170,0,0,42,100,"sun")];
    const names=waste?["쓴 연료","냉각 수조","저장 용기"]:["연료봉","강철 용기","격납 건물"];
    if(waste){
      B.push(box("pool",-60,-54,0,120,108,10,"dark"),box("water",-52,-46,10,104,92,60,""),
        drum("cask",186,0,0,92,12,"dark"),drum("body",186,0,20,92,76,"dark"),drum("neck",186,0,104,92,18,"dark"),drum("seal",186,0,122,100,15,"sun"));
      for(const y of [-54,46]) B.push(box("wall"+y,-60,y,10,120,8,68,"dark"));
      for(const x of [-60,52]) B.push(box("side"+x,x,-46,10,8,92,68,"dark"));
      for(let i=-1;i<=1;i++) B.push(drum("bundle"+i,i*28,0,70,16,8,"sun"));
      for(const z of [12,96]) B.push(drum("band"+z,186,0,z,98,8,""));
    }else{
      B.push(drum("vessel",0,0,0,74,124,"dark"),drum("seal",0,0,124,86,14,"sun"),drum("building",170,0,0,132,150,""),
        drum("roof",170,0,150,112,18,""),drum("dome",170,0,168,82,12,""));
    }
    const heights=waste?[115,103,154]:[130,164,196];
    return {B,L:names.map((t,i)=>tag("layer"+i,waste&&i===2?186:170*(i-1),0,heights[i],t))};
  }
  return {id:"atom",title:"원자를 쪼개는 열",sub:"핵분열에서 나온 열이 전기가 되는 길을 따라가요.",legend:"세대별 평균을 보여 주는 가상 모형이에요. 실제 원자로 수치와 달라요.",
    init:()=>({step:0,depth:25,gen:4,rot:0}), acts:{},
    enter:S=>Object.assign(S,{depth:S.step===3?50:25,gen:S.step===3?1:4}),
    goals:[["중성자와 연쇄 반응",1],["제어봉의 역할",2],["증기로 만드는 전기",4],["안전장치와 폐기물",6]],
    hud:S=>S.step<2?[["분열 수",S.step?"1 → 2 → 4":"1회"],["나오는 것","열과 중성자"]]:
      S.step<4?[["세대",S.gen],["다음 세대 배율",factor(S).toFixed(2)],["평균 분열 수",count(S,S.gen).toFixed(2),1]]:
      [["살펴볼 것",["열의 이동","방사성 물질 차단","사용후핵연료"][S.step-4]]],
    steps:[
      page("핵분열","작은 입자가 핵을 쪼개요","전하가 없는 입자인 <b>중성자</b>를 우라늄 핵이 흡수하면 둘로 갈라질 수 있어요. 이때 나온 조각들이 주변과 부딪히며 열을 내고, 중성자도 몇 개 나와요.",split),
      page("연쇄 반응","다음 핵으로 이어져요","새 중성자가 또 다른 핵을 쪼개는 일을 <b>연쇄 반응</b>이라고 해요. 그림에선 매번 두 개씩 다음 분열을 일으켜요. 실제로는 다른 물질에 흡수되거나 빠져나가기도 해요.",split),
      page("제어봉","중성자를 흡수하면 어때요?","제어봉을 깊이 넣을수록 다음 분열을 일으킬 중성자가 줄어요. 처음 10회에서 시작한 막대가 네 세대 뒤에 어떻게 달라질까요?",chain,
        S=>ctl(slide(S,"depth","제어봉 깊이",0,100,5,"%"))+`<p>한 세대마다 ${factor(S).toFixed(2)}배가 돼요. 평균이라 소수도 나와요.</p>`),
      page("세대","작은 차이가 쌓여요","이번에는 제어봉 깊이를 50%로 고정해요. 매번 앞 세대의 평균 분열 수에 0.8을 곱해요.",chain,
        S=>ctl(slide(S,"gen","지난 세대",0,5,1,"세대"))+`<p>10 × 0.8<sup>${S.gen}</sup> ≈ <b>${count(S,S.gen).toFixed(2)}회</b></p>`),
      page("열의 길","여기서도 증기가 터빈을 돌려요","원자로에서 데운 물이 증기 발생기에서 다른 물을 끓여요. 그 뒤엔 앞서 본 터빈과 발전기, 응축기를 거쳐요. 발전 중 연료를 태우지 않아 이산화탄소 배출이 적어요.",S=>steam(S,true)),
      page("안전장치","여러 겹으로 가두고 식혀요","연료봉을 싼 금속관, 두꺼운 강철 용기, 격납 건물이 방사성 물질을 가둬요. 분열을 멈춘 뒤에도 열이 나서 비상 냉각 장치와 예비 전원을 마련해요.",layers),
      page("폐기물","다 쓴 연료에도 열이 남아요","사용후핵연료는 수조에서 열을 식히고 방사선을 막아요. 충분히 식으면 두꺼운 저장 용기로 옮길 수 있어요. 방사능이 오래 남는 폐기물은 장기간 격리하고 관리해야 해요.",layers)
    ]};
})();

/* 5. 한 칸은 한 시간이에요. 충전할 때 손실을 한 번 반영해요. */
const L5=(()=>{
  const demand=[44,42,40,40,42,46,54,64,72,76,74,72,70,72,76,78,80,84,92,96,88,74,60,50];
  const solar=[0,0,0,0,0,0,2,8,16,26,34,40,44,40,34,26,16,8,2,0,0,0,0,0];
  const base=40;
  function day(S){
    let stored=0;
    return demand.map((need,h)=>{
      const sun=solar[h],fixed=base+sun;
      const manual=S.step===2||(S.step===5&&h===19);
      const gas=S.step===1?0:manual?S.gas:Math.min(36,Math.max(0,need-fixed));
      const spare=fixed+gas-need,cap=S.step===4?S.capacity:0;
      const charge=Math.min(Math.max(0,spare),20,(cap-stored)/.9);
      const discharge=Math.min(Math.max(0,-spare),20,stored);
      stored+=charge*.9-discharge;
      return {need,sun,gas,charge,discharge,stored,supply:fixed+gas-charge+discharge,gap:spare-charge+discharge};
    });
  }
  const sum=(d,fn)=>round1(d.reduce((a,v)=>a+fn(v),0));
  const diff=g=>Math.abs(g)<.001?"균형":round1(Math.abs(g))+" MW "+(g>0?"남음":"부족");
  function chart(S){
    const data=day(S),B=[],W=[],L=[],V=[[-174,174,230],[174,-174,0]];
    const pt=(i,v)=>[14*i-161,161-14*i,2*v];
    data.forEach((v,i)=>{
      let z=0;
      const [x,y]=pt(i,0);
      const parts=S.step? [base,v.sun-v.charge,v.gas,v.discharge]:[v.need];
      parts.forEach((height,j)=>{
        if(height>0) B.push(box("h"+i+"_"+j,x-6,y-6,z,12,12,2*height,
          (S.step?["dark","sun","acc",""][j]:i===S.hour?"sun":"")+" thin",{hit:S.step===5?null:["hour",i]}));
        z+=2*height;
      });
      if(i===S.hour){
        B.push(drum("pin",x,y,z+8,17,12,"sun"));
        L.push(tag("hour",x,y,254,i+"시"));
      }
    });
    W.push({p:data.map((v,i)=>pt(i,v.need)),tone:"solid",over:1});
    if(S.step===5){
      const g=data[19].gap;
      L.push(tag("frequency",-44,44,-65,"주파수",0));
      W.push({p:[[25,-25,-65],[76,-76,-65]],tone:"mute"});
      if(g) W.push(arrow([[50,-50,-65],[50,-50,-65+Math.sign(g)*36]]));
      else W.push({p:[[35,-35,-65],[65,-65,-65]],tone:"acc"});
    }
    return {B,L,W,V};
  }
  const hour=S=>slide(S,"hour","시각",0,23,1,"시");
  const sources=v=>`<p>원전 40 + 태양광 ${v.sun} + 가스 ${v.gas} = <b>${40+v.sun+v.gas} MW</b></p>`;
  const balance=S=>ctl(hour(S)+slide(S,"gas","가스 발전",0,60,1," MW"))+sources(day(S)[S.hour]);
  return {id:"grid",title:"하루의 전기 맞추기",sub:"작은 도시의 24시간을 한 시간씩 나눠 공급을 맞춰 봐요.",legend:"가상 도시예요. 선은 수요, 막대는 공급이에요. 송전 손실은 뺐어요.",
    init:()=>({step:0,hour:19,gas:30,capacity:30}),acts:{},
    changed:(S,key)=>{ if(key==="hour") S.hour=Math.round(S.hour); },
    enter:S=>Object.assign(S,{hour:[19,12,19,19,18,19][S.step],gas:30,capacity:30}),
    goals:[["시간에 따라 달라지는 수요",0],["여러 발전소의 출력 합계",2],["저장량과 손실",4],["주파수와 전력 균형",5]],
    hud:S=>{
      const d=day(S),v=d[S.hour];
      if(!S.step) return [["시각",S.hour+"시"],["수요",v.need+" MW",1],["하루 사용량",sum(d,x=>x.need)+" MWh"]];
      return [["수요",v.need+" MW"],["공급",round1(v.supply)+" MW"],[S.step===5?"주파수 변화":"차이",S.step===5?(v.gap>0?"상승":v.gap<0?"하락":"균형"):diff(v.gap),1]];
    },
    steps:[
      {...page("수요","어느 시간에 가장 많이 쓸까요?","막대 하나는 한 시간의 평균 전력이에요. 1메가와트(MW)는 1,000 kW예요. 막대마다 1시간을 곱해 더하면 하루 사용량이 돼요.",chart,
        S=>ctl(hour(S))+"<p>이 도시에서는 저녁 7시에 수요가 가장 커요.</p>"),legend:"가상 도시의 수요예요. 왼쪽부터 0시에서 23시까지예요."},
      page("두 발전소","한낮과 저녁을 비교해요","짙은 막대는 일정하게 운전하는 원전, 노란 막대는 태양광이에요. 선보다 높으면 전기가 남아요. 12시에서 19시로 옮겨 보세요.",chart,
        S=>ctl(hour(S))+sources(day(S)[S.hour])),
      page("맞춰 보기","가스 발전을 얼마나 더할까요?","붉은 막대가 가스 발전이에요. 19시 수요에서 원전과 태양광 출력을 뺀 만큼 맞춰 보세요.",chart,balance),
      page("하루 계획","시간마다 출력을 조절해요","가스 발전은 출력을 조절할 수 있지만 연료비와 배출이 따라요. 최대 36 MW까지 부족한 만큼만 채워요.",chart,
        S=>{const d=day(S);return ctl(hour(S))+sources(d[S.hour])+`<p>하루 동안 ${sum(d,v=>Math.max(0,v.gap))} MWh가 남고 다른 시간에 ${sum(d,v=>Math.max(0,-v.gap))} MWh가 모자라요.</p>`;}),
      {...page("저장","낮의 전기를 저녁으로 옮겨요","남는 전기의 90%를 저장해요. 충전과 방전은 최대 20 MW예요.",chart,
        S=>{const d=day(S),v=d[S.hour];return ctl(slide(S,"capacity","저장 용량",0,80,5," MWh")+hour(S))+`<p>잔량 ${round1(v.stored)} MWh · ${v.charge?"충전":"방전"} ${round1(v.charge+v.discharge)} MW<br>하루 부족량 <b>${sum(d,x=>Math.max(0,-x.gap))} MWh</b></p>`;}),legend:"예시예요. 빈 배터리로 시작해요. 밝은 윗칸은 방전 전력이에요."},
      page("주파수","전력이 모자라면 느려져요","교류가 1초에 반복되는 횟수가 <b>주파수</b>예요. 공급이 모자라면 발전기 회전이 느려져 주파수가 내려가고, 남으면 올라가요.",chart,
        S=>ctl(slide(S,"gas","19시 가스 발전",0,60,1," MW"))+`<p>${diff(day(S)[19].gap)} · ${S.gas===56?"지금은 균형이에요.":"56 MW로 맞춰 보세요."}</p><p>여기선 저장 없이 변화 방향만 봐요. 실제로는 순간마다 균형을 조절해요.</p>`)
    ]};
})();

startApp("power",[L1,L2,L3,L4,L5]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
