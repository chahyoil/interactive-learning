"use strict";
const [WING,DRAG,TURN,GLIDE]=(()=>{
  const rad=Math.PI/180, f=x=>x.toFixed(1), N=x=>num(x)+" N", speed=x=>x+" m/s";
  const slide=(S,key,name,min,max,unit,inc=1)=>range(name,key,S[key],min,max,inc,S[key]+unit,min+unit,max+unit);
  const pick=(S,name,opts)=>picks(name,"choice",opts,S.choice);
  const explain=(controls,t)=>ctl(controls)+"<p>"+t+"</p>";
  function lesson(id,title,sub,key,defaults,goals,scene,hud,rows){
    const init=()=>({step:0,choice:0,...defaults});
    return {id,title,sub,key,legend:SIM,init,enter:S=>Object.assign(S,init(),{step:S.step}),acts:{},goals,hud,
      steps:rows.map(([n,h,b,c,r,legend])=>({n,h,b:"<p>"+b+"</p>",k:c?"직접 해보기":"개념",c,r,legend:legend||SIM,scene}))};
  }

  // KEEP의 옆면 투영과 맞춰 화면 좌표에서 높이가 위로 늘어나게 해요.
  function flight3View(){
    const B=[],W=[],L=[],pt=(u,v)=>[u/C,0,220+u/(2*C)+v];
    const path=(points,tone="solid",arrow=0)=>W.push({p:points.map(a=>pt(...a)),tone,arrow,over:1});
    const vec=(x,y,dx,dy,tone="acc")=>{if(Math.hypot(dx,dy)>1)path([[x,y],[x+dx,y+dy]],tone,1);};
    function panel(id,points,tone="acc",depth=8){
      B.push(prism(id,points.map(a=>{const [x,,z]=pt(...a);return [x,z];}),{y:-depth,t:depth,tone}));
    }
    function label(x,y,text,dy=-30){
      const [u,v,z]=pt(x,y);
      L.push({id:"tag"+L.length,x:u,y:v,z,text,dy});
    }
    return {B,W,L,V:[pt(-270,-145),pt(270,175)],panel,path,vec,label};
  }
  function flight3Foil(g,angle=0,len=280,thick=.14,cx=0,cy=0){
    const a=angle*rad;
    const at=(u,h)=>[cx+len*(u*Math.cos(a)-h*Math.sin(a)),cy+len*(u*Math.sin(a)+h*Math.cos(a))];
    const top=[[.5,0],[.49,.18],[.45,.4],[.35,.56],[.2,.65],[.05,.62],[-.2,.4],[-.5,0]];
    const shape=top.concat([[-.2,-.18],[.15,-.35],[.35,-.31],[.46,-.2],[.49,-.1]]);
    g.panel("foil",shape.map(([x,y])=>at(x,y*thick)));
    g.path([at(-.5,0),at(.5,0)]);
    return at;
  }
  const cl=a=>a<=15?a/10:1.5-.08*(a-15);
  function liftGraph(g,a,v){
    const at=t=>[-224+18*t,-105+96*cl(t)];
    g.path([[-224,65],[-224,-105],[220,-105]]);
    g.path([at(0),at(15),at(23)],"acc");
    g.path([at(15),[46,-105]],"mute");
    const [x,y]=at(a);
    g.panel("dot",[[x-7,y],[x,y+7],[x+7,y],[x,y-7]],"sun",2);
    g.label(x,y+12,a+"° · "+N(6*v*v*cl(a)));
    g.label(46,-105,"15° 한계",30);
    
    return g;
  }
  const lift=S=>.6*S.v*S.v*S.area*cl(S.a);
  const WING=lesson("wing","양력이 생기는 법","날개를 옆에서 보고 공기가 미는 힘을 계산해요.","양력 계수 단면 시위 받음각",
    {a:8,v:30,area:10,chord:1},[["단면과 흐름",1],["양력 계산",4],["날개 치수",6]],
    S=>{
      const g=flight3View(),s=S.step;
      if(s===2)return liftGraph(g,S.a,30);
      const len=s===6?200*S.chord:s===4?180+S.area*8:290;
      const t=s===5?[.08,.14,.22][S.choice]:.14;
      const at=flight3Foil(g,s===3||s===4?S.a:0,len,t);
      if(!s){g.label(145,0,"앞전");g.label(-145,0,"뒷전",38);}
      if(s===1){
        g.path([[220,45],[147,45],[100,65],[40,72],[-80,56],[-215,15]],"sun",1);
        g.path([[220,-40],[110,-48],[25,-51],[-120,-43],[-215,-32]],"solid",1);
        g.vec(0,0,0,150);g.label(10,150,"양력");
        g.label(0,-60,"아랫면",35);
      }
      if(s===3||s===4){
        g.vec(-195,-55,0,lift(S)/65);
        g.vec(190,-110,-8*S.v,0,"solid");
        g.label(0,90,N(lift(S)));
      }
      if(s===5){
        g.path([at(.2,-.34*t),at(.2,.65*t)],"sun",1);
        g.label(58,48,"두께 약 "+Math.round(t*100)+"%");
      }
      if(s===6){g.vec(-len/2,-65,len,0,"sun");g.label(0,-65,"시위 "+S.chord+" m",35);}
      return g;
    },
    S=>S.step<2?[["보는 방향","옆면"]]:S.step===5?[["시위 대비 두께",[8,14,22][S.choice]+"%",1]]:S.step===6?[["좌우 길이","10 m"],["면적",10*S.chord+" m²",1]]:
      [["받음각",S.a+"°"],["양력 계수",cl(S.a).toFixed(2)],["양력",N(lift(S)),1]],
    [
      ["단면","날개를 빵처럼 썰어 봐요","옆에서 자른 모양을 <b>날개 단면</b>이라고 해요. 바람을 먼저 만나는 앞전은 둥글고, 흐름이 떠나는 뒷전은 얇아요. 검은 선은 두 끝을 이어요."],
      ["공기 흐름","윗면을 지나는 공기가 빨라져요","양력이 생기는 이 예에서 윗면의 빠른 흐름 쪽은 압력이 낮아요. 아래에서 더 세게 밀어 올려요. 흐름에 수직인 힘이 <b>양력</b>이에요.",null,"앞에서 갈라진 공기가 뒷전에서 동시에 만날 필요는 없어요. 노란 선은 윗면 흐름이에요."],
      ["각도와 힘","노란 점을 꼭대기로 옮겨요","바람과 앞뒤 기준선이 이루는 <b>받음각</b>을 바꿔요. 가로축은 각도, 세로축은 양력이에요. 속도는 30 m/s예요.",
        S=>explain(slide(S,"a","받음각",0,23,"°"),S.a>15?"이 모형은 15°를 지나면 양력이 줄어요.":"15°까지 1°마다 양력이 540 N씩 늘어요."),"계산을 쉽게 하려고 0°에서 양력이 0인 날개로 두고 두 직선으로 이었어요."],
      ["양력 식","공기가 미는 힘을 구해요","<b>양력 = ½ × 밀도 × 속도² × 면적 × 양력 계수</b>예요. 밀도는 1.2 kg/m³, 면적은 10 m²예요. 계수는 모양과 각도에 따라 달라져요.",
        S=>explain(slide(S,"a","받음각",0,15,"°"),"½ × 1.2 × 30² × 10 × "+cl(S.a).toFixed(1)+" = <b>"+N(lift(S))+"</b>")],
      ["속도와 넓이","두 배로 바꿔 비교해요","받음각은 8°로 고정해요. 검은 화살표는 공기 속도, 파란 화살표는 양력이에요. 한 번에 하나씩 바꿔 보세요.",
        S=>explain(pickN("속도","v",[20,30,40],S.v," m/s")+GAP+pickN("면적","area",[5,10,15],S.area," m²"),"20 m/s, 5 m²일 때의 <b>"+f(lift(S)/960)+"배</b>예요.")],
      ["두께","날개 속에 무엇을 넣을까요?","앞뒤 길이인 <b>시위</b>에 견줘 가장 두꺼운 곳을 재요. 두꺼우면 날개를 받치는 뼈대를 더 높게 넣을 수 있어요.",
        S=>explain(pick(S,"시위가 1 m라면",["얇게","중간","두껍게"]),"가장 두꺼운 곳이 약 "+[8,14,22][S.choice]+" cm예요."),"두께만으로 양력의 크기를 정할 수는 없어요. 휘어진 정도와 받음각도 중요해요."],
      ["앞뒤 길이","직사각형 날개를 펼쳐 봐요","왼쪽 끝에서 오른쪽 끝까지 10 m예요. 시위가 어디서나 같다면 좌우 길이에 시위를 곱해 위에서 본 면적을 구해요.",
        S=>explain(slide(S,"chord","시위",.5,2," m",.1),"10 × "+S.chord+" = <b>"+num1(10*S.chord)+" m²</b>예요.")]
    ]);
  // 3,600 N을 받치는 모형. 30 m/s에서 두 항력이 각각 180 N이에요.
  const drag=v=>.2*v*v+162000/(v*v), ratio=v=>3600/drag(v);
  const DRAG=lesson("drag","공기가 붙잡는 힘","날개가 받는 두 가지 저항을 더해 봐요.","마찰 항력 유도 항력 양항비 윙렛",
    {v:30},[["두 가지 저항",1],["효율 좋은 속도",4],["저항 줄이기",6]],
    S=>{
      const g=flight3View(),s=S.step,v=S.v;
      if(s===4){
        const at=u=>[-210+(u-20)*14,-105+(ratio(u)-6)*55];
        g.path([[-210,140],[-210,-105],[225,-105]]);
        g.path(seq(31,i=>at(i+20)),"acc");
        const [x,y]=at(v);g.vec(x,-105,0,y+105,"sun");g.label(x,y,f(ratio(v))+" 대 1");g.label(x,-105,speed(v),30);
      }else if(s===5){
        g.panel("tip",[[-200,0],[145,0],[165,S.choice?85:0],[147,S.choice?93:14],[-200,25]]);
        g.path(seq(65,i=>{const r=(S.choice?28:65)*(1-i/85);return [181+r*Math.cos(i*.25),r*Math.sin(i*.25)-23];}),"sun",1);
        g.label(90,105,S.choice?"윙렛":"평평한 끝");
      }else{
        flight3Foil(g,s===1?6000/v**2:4,240);
        if(!s){
          g.vec(80,45,-160,0,"sun");g.vec(80,-35,-160,0,"sun");
          g.vec(225,10,-85,0,"bad");g.label(0,50,"표면 마찰");
        }else if(s===6){
          if(!S.choice){
            g.panel("strut",[[-8,0],[6,0],[6,-75],[-8,-75]],"");
            g.panel("gear",seq(24,i=>[25*Math.cos(i*Math.PI/12),-82+25*Math.sin(i*Math.PI/12)]),"dark");
          }
          g.vec(-35,-70,S.choice?-60:-160,0,"bad");g.label(0,55,S.choice?"수납":"바퀴 노출");
        }else{
          g.vec(0,0,0,135);g.label(0,135,"양력");
          if(s===2){g.vec(0,-45,-drag(v)/3,0,"bad");g.label(-70,-45,"항력",32);}
          else{
            g.vec(140,-55,-.2*v*v*.72,0,"bad");
            if(s===1)g.vec(140,-105,-162000/v**2*.72,0,"sun");
            g.label(155,-55,speed(v),32);
          }
        }
      }
      return g;
    },S=>[0,5,6].includes(S.step)?[["비교",["표면과 모양",,,,,"날개 끝","바퀴"][S.step]]]:
      S.step===3?[["속도",speed(S.v)],["기본 항력",N(.2*S.v**2),1]]:[["양력","3,600 N"],["항력",N(drag(S.v))],["양항비",f(ratio(S.v)),1]],
    [
      ["마찰과 모양","물속에서 손을 펴면 밀려요","공기도 앞으로 가는 비행기를 뒤로 밀어요. 이 힘이 <b>항력</b>이에요. 표면을 스치는 마찰과 앞뒤 압력 차이로 생기는 저항을 여기서는 기본 항력으로 묶어요."],
      ["양력의 대가","느릴 때 커지는 저항도 있어요","날개가 공기를 아래로 보내면 공기가 날개를 미는 힘도 조금 뒤로 기울어요. 이때 생기는 <b>유도 항력</b>은 같은 무게를 받치며 느리게 날수록 커져요.",
        S=>explain(slide(S,"v","속도",20,40," m/s"),"노란 유도 항력은 "+N(162000/S.v**2)+", 빨간 기본 항력은 "+N(.2*S.v**2)+"이에요."),"수평 비행 예시예요. 속도를 m/s로 넣어 기본 항력은 0.2 × 속도², 유도 항력은 162,000 ÷ 속도²로 잡았어요."],
      ["양항비","같은 양력을 얼마나 쉽게 낼까요?","양력을 항력으로 나눈 <b>양항비</b>가 크면 같은 무게를 받칠 때 저항이 작아요. 두 힘의 화살표는 각각 보기 좋게 키웠어요.",
        S=>explain(pickN("속도","v",[20,30,40],S.v," m/s"),"3,600 ÷ "+num(drag(S.v))+" ≈ <b>"+f(ratio(S.v))+"</b>예요.")],
      ["속도의 제곱","빠르면 공기가 더 세게 붙잡아요","모양과 기본 항력 계수를 그대로 두고 빨간 화살표만 봐요. 20 m/s에서 40 m/s로 올리면 얼마나 늘까요?",
        S=>explain(slide(S,"v","속도",20,40," m/s"),"기본 항력은 0.2 × "+S.v+"² = "+num1(.2*S.v**2)+" N이에요. 두 배로 달리면 네 배예요.")],
      ["최적 속도","양항비의 꼭대기를 찾아요","가로로 갈수록 빠르고 위로 갈수록 양항비가 커요. 두 항력을 더한 값이 가장 작을 때를 찾아보세요.",
        S=>explain(slide(S,"v","속도",20,50," m/s"),S.v===30?"찾았어요! 두 저항이 180 N씩이라 합이 가장 작아요.":S.v<30?"유도 항력이 더 커요. 조금 빨리 가 보세요.":"기본 항력이 더 커요. 조금 천천히 가 보세요.")],
      ["끝 소용돌이","날개 끝을 위로 접는 까닭","압력이 높은 아랫면에서 윗면으로 공기가 돌아 올라가며 뒤에 소용돌이를 남겨요. 끝에 세운 작은 날개를 <b>윙렛</b>이라고 해요.",
        S=>explain(pick(S,"뒤에서 본 날개",["평평한 끝","윙렛 달기"]),S.choice?"이 예에서는 공기가 돌아가는 길이 바뀌어 유도 항력이 줄어요.":"노란 선을 따라 소용돌이를 살펴보세요."),"윙렛도 무게와 표면 마찰을 늘려요. 날개와 비행 조건에 맞게 설계해요.",EX],
      ["바퀴 수납","튀어나온 바퀴를 숨겨요","바퀴와 지지대 뒤에서는 흐름이 쉽게 떨어져요. 빠르게 나는 비행기 중에는 이륙한 뒤 바퀴를 몸체나 날개 안으로 접어 넣는 기종이 있어요.",
        S=>explain(pick(S,"바퀴 위치",["밖으로","안으로"]),S.choice?"바퀴가 가려져 기본 항력이 줄어요.":"바퀴가 바람을 받아 저항이 커져요."),"수납 장치도 무거워요. 느린 경비행기는 바퀴를 고정하기도 해요.",EX]
    ]);

  const axes=KEEP["axes"],stall=KEEP["stall"];
  const surfaces=["도움날개","승강타","방향타"],motions=["오른쪽 날개 내림","기수 올림","기수 오른쪽"];
  const pose=i=>axes.steps[i+1].scene({step:i+1,dir:0});
  more(axes,{init:{surface:0,air:20},goals:[["조종면과 속도",1]],steps:[
    {n:"짝 맞추기",k:"직접 해보기",h:"기수를 들려면 어디를 움직일까요?",
     b:"<p>조종간을 당겼을 때 움직일 <b>조종면</b>을 골라 보세요. 노란 부분이 움직이고 그 힘으로 기체가 돌아요. 도움날개는 에일러론이라고도 해요.</p>",
     c:S=>explain(picks("움직일 곳","surface",surfaces,S.surface),["날개가 기울었어요. 수평 꼬리날개를 찾아보세요.","맞아요. 꼬리를 아래로 밀면 코가 올라가요.","기수가 옆으로 돌았어요. 위아래로 움직이는 면을 찾아보세요."][S.surface]),
     hud:S=>[["조종면",surfaces[S.surface]],["결과",motions[S.surface],1]],scene:S=>pose(S.surface)},
    {n:"속도와 힘",k:"직접 해보기",h:"같은 각도라도 힘이 달라요",legend:SIM,
     b:"<p>그네를 세게 밀면 더 크게 흔들리죠. 승강타를 똑같이 올려도 공기가 빠르게 지나면 꼬리를 미는 힘이 더 커져요.</p>",
     c:S=>explain(slide(S,"air","꼬리를 지나는 속도",20,40," m/s"),"힘은 20 m/s일 때의 "+((S.air/20)**2).toFixed(2)+"배예요."),
     r:"공기 밀도와 조종면에 걸리는 힘의 계수가 같다고 보고 속도의 제곱만 비교했어요.",
     hud:S=>[["속도",speed(S.air)],["힘의 비",((S.air/20)**2).toFixed(2)+"배",1]],
     scene:S=>{const g=pose(1),w=g.W[0];w.p[1][2]=w.p[0][2]-40*(S.air/20)**2;return g;}}
  ]});
  more(stall,{init:{cargo:0,approach:26},goals:[["짐과 이착륙 여유",1]],steps:[
    {n:"짐 싣기",k:"직접 해보기",h:"짐을 더하면 한계도 바뀔까요?",legend:SIM,
     b:"<p>빈 기체의 무게는 3,600 N이에요. 짐을 더해도 날개가 버티는 한계 각도는 그대로예요. 대신 그 각도에서 더 빠르게 날아야 해요.</p>",
     c:S=>explain(slide(S,"cargo","짐 무게",0,1800," N",100),"실속 속도는 √("+num(3600+S.cargo)+" ÷ 9) ≈ "+f(Math.sqrt((3600+S.cargo)/9))+" m/s예요."),
     hud:S=>[["총무게",N(3600+S.cargo)],["한계 각도","15°"],["속도 증가",f(Math.sqrt((3600+S.cargo)/9)-20)+" m/s",1]],
     scene:S=>stall.steps[4].scene({step:4,weight:3600+S.cargo})},
    {n:"이착륙",k:"직접 해보기",h:"한계까지 얼마나 남았나요?",legend:SIM,
     b:"<p>이착륙 때는 땅이 가까워 실속에서 회복할 높이가 부족해요. 무게 3,600 N인 모형이 수평으로 날 때 실속 속도 20 m/s와의 차이를 재 봐요.</p>",
     c:S=>explain(slide(S,"approach","공기 속 속도",20,30," m/s"),S.approach===20?"한계에 닿았어요. 더 느려지면 무게를 다 받치지 못해요.":"속도가 "+(S.approach-20)+" m/s 줄면 한계에 닿아요."),
     r:"실제 이륙과 착륙에 쓰는 속도는 기종, 무게, 날개 설정에 따라 달라요. 해당 기체의 비행 교범을 따라요.",
     hud:S=>[["필요 받음각",f(6000/S.approach**2)+"°"],["속도 여유",speed(S.approach-20),1]],
     scene:S=>stall.steps[1].scene({step:1,weight:3600,v:S.approach})}
  ]});
  const bank=S=>slide(S,"tilt","기울기",0,60,"°",5);
  function turnState(S){
    const a=S.tilt*rad,level=S.step!==0&&(S.step!==5||S.choice);
    const n=level?1/Math.cos(a):1;
    return {a,n,up:3600*n*Math.cos(a),inside:3600*n*Math.sin(a),vs:20*Math.sqrt(n),
      radius:S.v**2/(9.8*Math.tan(a))};
  }
  const TURN=lesson("turn","기울여 돌기","같은 높이에서 원을 그릴 때 속도와 기울기를 바꿔요.","선회 하중 배수 반지름 구심력",
    {tilt:30,v:35,mass:50},[["힘 나누기",1],["실속 여유",3],["회전 반지름",4],["몸이 받는 힘",6]],
    S=>{
      const g=flight3View(),{a,n,up,inside,radius,vs}=turnState(S);
      if(S.step===4){
        const r=radius*.40;
        g.path(seq(65,i=>[r*Math.cos(i*Math.PI/32),r*Math.sin(i*Math.PI/32)]),"acc",1);
        g.vec(0,0,r,0,"sun");g.vec(r,0,0,2*S.v,"solid");
        g.panel("plane",[[r,25],[r+6,4],[r+37,-6],[r+36,-12],[r+4,-6],[r,-24],[r-4,-6],[r-36,-12],[r-37,-6],[r-6,4]]);
        g.label(0,r+5,"반지름 "+num(radius)+" m");
        return g;
      }
      const cy=-38, rot=([x,y])=>[x*Math.cos(a)+y*Math.sin(a),cy+y*Math.cos(a)-x*Math.sin(a)];
      g.panel("wings",[[-149,4],[-14,9],[14,9],[149,4],[146,-3],[0,-8],[-146,-3]].map(rot),"",5);
      g.panel("tail",[[-5,0],[-3,55],[3,55],[5,0]].map(rot),"sun");
      g.panel("body",seq(24,i=>rot([19*Math.cos(i*Math.PI/12),21*Math.sin(i*Math.PI/12)])),"dark");
      const h=up/40,w=inside/40;
      g.vec(0,cy,0,-90,"bad");
      if(w>1){g.vec(0,cy,0,h,"solid");g.vec(0,cy+h,w,0,"sun");}
      g.vec(0,cy,w,h);
      if(S.step===3){
        g.path([[-230,-120],[-230,125]]);
        g.vec(-230,-120,0,(vs-15)*12,"bad");g.vec(-230,-120+(vs-15)*12,0,(30-vs)*12,"sun");
        g.label(-200,130,"30 m/s");
      }else g.label(w,cy+h+12,S.step===6?"좌석 "+N(S.mass*9.8*n):"양력 "+N(3600*n));
      return g;
    },
    S=>{const t=turnState(S);
      if(S.step===4)return [["기울기","30°"],["반지름",num(t.radius)+" m",1]];
      if(S.step===3)return [["실속 속도",speed(f(t.vs))],["여유",speed(f(30-t.vs)),1]];
      if(S.step===6)return [["질량",S.mass+" kg"],["좌석이 미는 힘",N(S.mass*9.8*t.n),1]];
      return [["위쪽",N(t.up)],["안쪽",N(t.inside)],["하중",t.n.toFixed(2)+" g",1]];},
    [
      ["기울인 힘","우산을 기울이듯 날개를 기울여요","무게와 같은 3,600 N의 파란 양력을 기울여요. 검은 화살표는 위쪽 힘, 노란 화살표는 원 안쪽 힘이에요. 빨간 무게는 그대로 아래를 향해요.",
        S=>explain(bank(S),S.tilt?"위쪽 힘은 "+N(turnState(S).up)+"으로 무게보다 "+N(3600-turnState(S).up)+"만큼 모자라요.":"날개가 수평이라 양력 전체가 무게를 받쳐요.")],
      ["안쪽 힘","속력은 그대로인데 길이 휘어요","줄에 매단 공을 돌릴 때처럼 원의 중심으로 당기는 <b>구심력</b>이 필요해요. 이번에는 위쪽 힘을 무게에 맞춰요.",
        S=>explain(bank(S),"안쪽 힘은 3,600 × tan("+S.tilt+"°) ≈ "+N(turnState(S).inside)+"이에요."),"옆으로 미끄러지지 않고 높이와 속력을 유지해요. tan은 옆 힘을 위쪽 힘으로 나눈 값이에요."],
      ["하중 배수","날개가 얼마나 더 받칠까요?","수평 직선 비행의 하중을 1 g로 놓아요. 높이를 지키며 돌면 기울어진 양력 중 위쪽만 무게를 받치므로 더 큰 양력이 필요해요.",
        S=>explain(bank(S),"1 ÷ cos("+S.tilt+"°) ≈ "+turnState(S).n.toFixed(2)+"배라서 "+N(turnState(S).n*3600)+"이 필요해요.")],
      ["남은 속도","돌 때는 실속 한계가 올라가요","속도 30 m/s로 높이를 지켜요. 직선 비행의 실속 속도 20 m/s에 하중 배수의 제곱근을 곱해요. 왼쪽 노란 길이가 남은 여유예요.",
        S=>explain(bank(S),"20 × √"+turnState(S).n.toFixed(2)+" ≈ "+speed(f(turnState(S).vs))+"에서 한계에 닿아요.")],
      ["원의 크기","빠를수록 넓게 돌아요","위에서 내려다봐요. 30°로 기울이면 안쪽 가속도는 9.8 × tan(30°)예요. 속도의 제곱을 이 값으로 나누면 <b>선회 반지름</b>이 나와요.",
        S=>explain(slide(S,"v","속도",25,40," m/s"),S.v+"² ÷ 5.66 ≈ "+num(turnState(S).radius)+" m예요. 검은 화살표는 진행 방향이에요.")],
      ["높이 변화","그대로 기울이면 내려가기 시작해요","30°로 기울인 순간을 비교해요. 원래 양력만 내면 무게를 다 받치지 못해 아래로 가속해요.",
        S=>explain(pick(S,"양력 조절",["그대로","높이 유지"]),S.choice?"위쪽 힘과 무게가 같아졌어요.":"아래로 "+N(3600-turnState(S).up)+"만큼 힘이 남아요."),"양력을 키우면 유도 항력도 커져요. 같은 속력을 지키려면 추진력도 더 필요해요."],
      ["좌석의 힘","몸이 무거워진 것 같아요","수평 선회 중에는 좌석이 몸을 위와 안쪽으로 밀어요. 질량 50 kg인 사람이 좌석에서 받는 힘을 계산해요.",
        S=>explain(bank(S),"평소 490 N의 "+turnState(S).n.toFixed(2)+"배예요. 몸의 질량은 그대로예요."),"좌석이 몸을 받치는 방향이 양력 방향과 같다고 본 예예요."]
    ]);

  function glideState(S){
    const s=S.step,v=S.v,k=s===4?[5,25][S.choice]:s===6?S.k:ratio(v);
    const horizontal=v*k/Math.hypot(k,1),sink=horizontal/k-S.rise;
    const ground=horizontal+S.wind;
    return {k,sink,ground,dist:ground*S.height/sink,angle:Math.atan(1/k)/rad};
  }
  const GLIDE=lesson("glide","엔진 없이 날기","높이를 써서 앞으로 가는 거리를 어림해요.","활공 거리 양항비 상승 기류 접근 각도",
    {height:300,v:30,wind:0,rise:0,k:10},[["높이와 거리",0],["바람과 상승 기류",3],["착륙 지점 판단",6]],
    S=>{
      const g=flight3View(),t=glideState(S),s=S.step;
      const x=-190,y=-95+S.height*.4,end=x+410*t.dist/([5000,3000,4200,9300,7500,4000,4500][s]);
      g.path([[-255,-95],[255,-95]]);
      g.path([[x,y],[x,-95],[end,-95]],"mute");
      g.vec(x,y,end-x,-95-y);
      flight3Foil(g,6000/S.v**2-t.angle,98,.16,x,y);
      g.label(x,y+23,S.height+" m");
      g.label(end,-95,num(t.dist)+" m",32);
      if(s===2){g.vec(45,102,12*S.wind,0,"sun");g.label(45,102,S.wind<0?"맞바람":S.wind?"뒷바람":"무풍");}
      if(s===3)for(let i=0;i<4;i++)g.vec(-120+i*75,-88,0,55*S.rise,"sun");
      if(s===5){
        const d=x+410*[2200,3500][S.choice]/4000;
        g.panel("land",[[d-23,-95],[d+23,-95],[d+23,-107],[d-23,-107]],"sun");
        g.label(d,25,"후보지");
      }
      return g;
    },
    S=>{const t=glideState(S);return S.step===4?[["예시 양항비",t.k],["거리",num(t.dist)+" m",1]]:S.step===6?[["양항비",f(t.k)],["접근 각도",f(t.angle)+"°",1]]:
      [["양항비",f(t.k)],["하강 속도",speed(f(t.sink))],["지상 거리",num(t.dist)+" m",1]];},
    [
      ["높이와 거리","미끄럼틀처럼 내려오며 나아가요","엔진 힘 없이 일정한 속도로 내려가는 <b>활공</b>을 해요. 바람이 없으면 높이 1 m를 잃을 때 양항비만큼 앞으로 가요.",
        S=>explain(slide(S,"height","땅 위 높이",100,500," m",50),S.height+" × 10 = "+num(glideState(S).dist)+" m예요."),"그림은 높이를 강조했어요. 무게 대부분을 양력이 받친다고 보고 앞의 항력 모형을 써요."],
      ["활공 속도","빨리 가면 더 멀리 갈까요?","같은 높이 300 m에서 출발해요. 느릴 때는 유도 항력, 빠를 때는 기본 항력이 커져요. 가장 멀리 가는 속도를 찾아보세요.",
        S=>explain(slide(S,"v","공기 속 속도",22,45," m/s"),S.v===30?"양항비가 10으로 가장 커서 3 km를 가요.":"30 m/s일 때보다 "+num(3000-glideState(S).dist)+" m 짧아요.")],
      ["바람 방향","공기와 함께 길도 움직여요","공기 속 속도는 30 m/s예요. 맞바람은 땅에서 본 속도를 낮추고 뒷바람은 높여요. 같은 높이를 내려오는 시간은 같아요.",
        S=>explain(slide(S,"wind","수평 바람",-10,10," m/s"),(S.wind<0?"맞바람":S.wind?"뒷바람":"바람이 없는 상태")+"에서 지상 속도는 "+speed(f(glideState(S).ground))+"예요.")],
      ["오르는 공기","내려가는 속도를 줄여요","햇볕에 데워진 땅 위로 공기가 올라가기도 해요. 이 <b>상승 기류</b>만큼 땅 기준 하강 속도가 줄어요.",
        S=>explain(slide(S,"rise","공기가 오르는 속도",0,2," m/s",.5),"300 m를 내려오는 데 약 "+num(300/glideState(S).sink)+"초가 걸려요."),"길 전체에서 일정하게 공기가 올라온다고 봤어요. 실제 상승 기류는 위치와 시간에 따라 달라요."],
      ["두 날개","종이비행기와 글라이더를 견줘요","긴 날개로 유도 항력을 줄이고 표면을 매끈하게 다듬은 글라이더는 높이를 조금 잃고도 멀리 갈 수 있어요.",
        S=>explain(pick(S,"예시 양항비",["종이비행기 5","글라이더 25"]),"높이 300 m에 "+glideState(S).k+"를 곱하면 "+num(glideState(S).dist)+" m예요."),"거리 비율만 비교하는 가상 실험이에요. 실제 기체의 성능이나 비행 속도를 뜻하지 않아요.",EX],
      ["엔진 정지","활공 거리 안에 들어올까요?","모의 비행에서 엔진이 멈췄어요. 먼저 기체를 안정시키고 교범에 맞는 활공 속도를 지켜요. 바람이 없을 때 두 후보지를 비교해요.",
        S=>explain(pick(S,"착륙 후보지",["2,200 m","3,500 m"]),S.choice?"계산 거리보다 500 m 멀어요.":"직선으로는 800 m 남아요. 장애물과 선회할 여유도 살펴야 해요."),"계산 거리만으로 착륙을 보장할 수 없어요. 실제 비상 상황에서는 기종별 비상 절차와 훈련을 따라요."],
      ["접근 각도","같은 높이에서 더 가파르게","수평선과 내려오는 길 사이의 <b>접근 각도</b>를 구해요. 바람이 없을 때 높이를 수평 거리로 나누면 그 각도의 탄젠트가 돼요.",
        S=>explain(slide(S,"k","양항비",5,15,""),"300 ÷ "+num(glideState(S).dist)+" = 1 ÷ "+S.k+"이므로 약 "+f(glideState(S).angle)+"°예요."),"서로 다른 양항비를 가정한 그림이에요. 양항비가 작을수록 같은 높이를 더 짧은 거리에서 내려와요."]
    ]);
  return [WING,DRAG,TURN,GLIDE];
})();
