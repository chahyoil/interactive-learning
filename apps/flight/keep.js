/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";
const rad=Math.PI/180, cos=Math.cos, sin=Math.sin;
const arrow=(a,b,tone="acc")=>({p:[a,b],tone,arrow:1,over:1});
const tag=(id,[x,y,z],text,dy=-36)=>({id,x,y,z,text,dy});
const disk=(id,x,y,z,r,h,tone)=>({id,...CYL,x:x-r,y:y-r,z,w:2*r,d:2*r,h,tone});
const blade=(id,x,y,z,r,rot,tone)=>prism(id,[[-1,-.04],[-.9,-.13],[-.35,-.14],[.35,-.07],[.92,-.11],[1,.04],[.9,.13],[.35,.14],[-.35,.07],[-.92,.11]].map(([a,b])=>[x+a*r,y+b*r]),{axis:"z",z,t:6,rot,tone});
const spinBtn=()=>playBtn("spin","돌려 보기",16);
const gap='<div style="height:8px"></div>';

const L1=(()=>{
  const init=()=>({step:0,d:40,t:9.8,phase:0});
  // 정지 비행 운동량 이론. 먼 후류 속도는 원판에서의 두 배.
  function flow(S){
    const area=Math.PI*(S.d/200)**2, v=Math.sqrt(S.t/(2*1.225*area));
    return {area,v,m:1.225*area*v,p:S.t*v};
  }
  function scene(S){
    const r=S.d*2.6, z=170, {v}=flow(S);
    const B=[disk("motor",0,0,z-55,26,42,"dark"),disk("shaft",0,0,z-13,9,13,""),
      blade("prop",0,0,z,r,S.phase,"acc"),disk("cap",0,0,z+6,13,10,"sun")];
    const W=[arrow([0,0,z+22],[0,0,z+22+10*S.t])];
    if(S.step>0&&S.step<3) W.push(arrow([0,0,109],[0,0,11],"bad"));
    for(const k of [-1,1]){
      const x=k*r*.55;
      W.push({...arrow([x,-x,z-18],[x,-x,z-18-v*12],"sun"),over:0});
    }
    if(S.step>=3) W.push({p:circleP(64).concat([[.5,0]]).map(([x,y])=>[2*x*r,2*y*r,z])});
    return {B,W,L:[tag("up",[0,0,z+22+10*S.t],"추력"),tag("down",[0,0,0],S.step>0&&S.step<3?"무게":"아래로 간 공기",34)],V:[[-160,160,0],[160,-160,0],[0,0,360]]};
  }
  const size=S=>ctl(range("지름","d",S.d,20,60,5,S.d+" cm","작게","크게")+spinBtn());
  return {id:"propeller",title:"프로펠러가 만드는 힘",sub:"1 kg을 공중에 가만히 띄우는 데 힘과 동력이 얼마나 들까요?",legend:"손실을 뺀 예시예요. 회전은 느리게 보여 줘요.",
    init,enter:S=>Object.assign(S,init(),{step:S.step}),acts:{spin:(S,dt)=>{S.phase+=dt*4*(40/S.d)**2*Math.sqrt(S.t/9.8);}},
    goals:[["공기와 프로펠러가 주고받는 힘",0],["제자리에 뜨는 조건",2],["지름과 필요한 동력",4]],
    hud:S=>{const f=flow(S);
      if(S.step<3) return [["추력",S.t.toFixed(1)+" N",1],["무게","9.8 N"],["위쪽 가속도",(S.t-9.8).toFixed(1)+" m/s²"]];
      return [["통과량",f.m.toFixed(2)+" kg/s"],["통과 속도",f.v.toFixed(2)+" m/s"],["동력",f.p.toFixed(1)+" W",1]];},
    steps:[
      {n:"공기",k:"관찰",h:"공기를 아래로 보내 봐요",b:"<p>비스듬한 날이 돌면서 공기를 아래로 밀어요. 공기도 날을 위로 밀어 줘요. 이때 생기는 위쪽 힘이 <b>추력</b>이에요.</p><p>노란 화살표는 공기의 움직임이에요.</p>",c:()=>ctl(spinBtn()),scene},
      {n:"무게",k:"원리",h:"가만히 떠 있어도 힘이 들어요",b:"<p>질량이 1 kg이면 지구가 아래로 약 9.8 N만큼 당겨요. N은 힘을 재는 단위인 뉴턴이에요.</p><p>가만히 떠 있으려면 위로 미는 힘도 <b>9.8 N</b>이어야 해요.</p>",scene},
      {n:"균형",k:"직접 해보기",h:"두 힘의 차이를 찾아봐요",b:"<p>멈춰 있던 기체의 추력을 바꿔 보세요. 추력에서 무게를 뺀 뒤 질량으로 나누면 위쪽 가속도가 돼요.</p>",
       c:S=>ctl(range("추력","t",S.t,5.8,13.8,.5,S.t.toFixed(1)+" N","약하게","세게"))+"<p>"+(S.t===9.8?"두 힘이 같아 그대로 떠 있어요.":S.t>9.8?"위로 움직이기 시작해요.":"아래로 움직이기 시작해요.")+"</p>",scene},
      {n:"운동량",k:"원리",h:"같은 힘을 두 가지로 만들어요",b:"<p>멈춰 있던 공기가 1초에 몇 kg씩 지나가는지에 멀리 아래서 얻은 속도를 곱하면 추력이 돼요.</p><p>운동량 이론에선 그 속도가 날이 그리는 원을 지날 때의 두 배예요.</p>",
       c:S=>{const f=flow(S);return "<p>"+f.m.toFixed(3)+" kg/s × "+(2*f.v).toFixed(2)+" m/s ≈ <b>9.8 N</b></p>";},scene},
      {n:"지름",legend:"공기 밀도 1.225 kg/m³인 이상적인 예시예요.",k:"직접 해보기",h:"지름을 두 배로 늘려 보세요",b:"<p>추력을 9.8 N으로 맞춰요. 지름이 두 배면 넓이는 네 배, 통과 속도는 절반이에요. 매초 두 배나 많은 공기를 밀어요.</p>",
       c:S=>size(S)+"<p>넓이 "+flow(S).area.toFixed(5)+" m²를 넣어 봐요.<br>통과 속도 = √(9.8 ÷ (2 × 1.225 × 넓이))</p>",scene},
      {n:"동력",k:"직접 해보기",h:"많은 공기를 살짝 밀어요",b:"<p>공기에 쓰는 동력은 <b>추력 × 통과 속도</b>예요. 닮은꼴 날이라면 큰 날을 더 천천히 돌려 같은 힘을 내고 동력도 아낄 수 있어요.</p>",
       c:S=>size(S)+"<p>9.8 × "+flow(S).v.toFixed(3)+" ≈ <b>"+flow(S).p.toFixed(1)+" W</b></p>",legend:"공기 밀도 1.225 kg/m³인 이상적인 예시예요.",scene}
    ]};
})();

// 위에서 보면 +x가 기수, +y가 기체 오른쪽, 양의 rot이 시계 방향.
const L2=(()=>{
  const corners=[[1,-1],[1,1],[-1,1],[-1,-1]];
  const init=()=>({step:0,dir:0,angle:18,rate:0,time:0,ph:[0,0,0,0]});
  const reset=S=>Object.assign(S,init(),{step:S.step});
  const adjust=S=>Math.max(-.45,Math.min(.45,(9*S.angle+5*S.rate)/400));
  function motors(S){
    const sign=S.dir?-1:1;
    return corners.map(([x,y],i)=>{
      const cw=i%2?-1:1;
      const delta=[0,0,-x*sign*.36,-y*sign*.36,-cw*sign*.36,y*adjust(S)][S.step];
      return {x,y,cw,f:1+delta,speed:Math.sqrt(1+delta)};
    });
  }
  function spin(S,dt){
    if(S.step===5){
      if(S.time>=4) reset(S);
      // 각도는 오른쪽이 내려가면 양수. 양쪽 추력 차를 각가속도로 환산해 적분해요.
      for(let j=0;j<5;j++){
        S.rate-=400*adjust(S)*dt/5;
        S.angle+=S.rate*dt/5;
      }
      S.time+=dt;
    }
    motors(S).forEach(({cw,speed},i)=>S.ph[i]+=cw*speed*dt*5);
    if(S.step===5&&S.time>=4) return false;
  }
  function scene(S){
    const s=S.step, sign=S.dir?-1:1, pitch=s===2?sign*14*rad:0, roll=(s===3?sign*14:s===5?S.angle:0)*rad;
    // 기울 때 앞 모터의 추력 화살표가 몸체를 관통하지 않도록 시점을 돌려요.
    const view=s===2?30*rad:s===3||s===5?-33*rad:0;
    const turn=([x,y])=>[x*cos(view)-y*sin(view),x*sin(view)+y*cos(view)];
    const B=[disk("core",0,0,104,41,34,"dark"),prism("nose",[[18,-20],[65,0],[18,20]].map(turn),{axis:"z",z:138,t:7,tone:"sun"})],W=[];
    motors(S).forEach(({x,y,cw,f},i)=>{
      const [X,Y]=turn([x*106*cos(pitch),y*106*cos(roll)]),z=120-106*(x*sin(pitch)+y*sin(roll)),tone=s<2?(cw>0?"acc":"sun"):f>1.001?"acc":f<.999?"sun":"";
      W.push({p:[[0,0,121],[X,Y,z]],tone:"solid thick"});
      B.push(disk("hub"+i,X,Y,z-12,18,26,"dark"),blade("b"+i,X,Y,z+14,68,S.ph[i]+.25,tone),disk("c"+i,X,Y,z+20,9,6,""));
      if(s<2||s===4){
        const dir=s===1?-cw:cw;
        W.push({p:Array.from({length:29},(_,j)=>[X+78*cos(dir*j*.16),Y+78*sin(dir*j*.16),z+18]),tone:s===1?"solid":tone,arrow:1});
      }else {
        const [dx,dy]=turn([sin(pitch),sin(roll)]);
        W.push(arrow([X,Y,z+30],[X+90*f*dx,Y+90*f*dy,z+30+90*f*cos(pitch+roll)],tone||"acc"));
      }
    });
    if(s===4) W.push({p:Array.from({length:26},(_,j)=>{
      const a=135*rad+sign*(j-12.5)*.077;
      return [62*cos(a),62*sin(a),121];
    }),tone:"solid thick",arrow:1,over:1});
    return {B,W,V:[[-210,210,0],[210,-210,0],[-120,-120,320],[140,140,30]]};
  }
  const choose=(a,b)=>S=>ctl(picks("어느 쪽으로 갈까요?","dir",[a,b],S.dir)+gap+spinBtn());
  return {id:"quad",title:"네 날개로 균형 잡기",sub:"노란 삼각형이 기수예요. 회전은 위에서, 좌우는 기체 기준으로 봐요.",legend:"회전을 느리게 그린 예시예요. 추력은 회전수의 제곱에 비례해요.",
    init,enter:reset,acts:{spin,reset},goals:[["반대로 도는 두 쌍",1],["기울이기와 제자리 돌기",4],["수평으로 돌아오는 과정",5]],
    hud:S=>{const m=motors(S), speed=i=>Math.round(m[i].speed*100)+"%";
      if(S.step===5)return [["오른쪽 내림",(+S.angle.toFixed(1))+"°",1],["왼쪽",speed(0)],["오른쪽",speed(1)]];
      if(S.step<2)return [["시계 방향","앞왼쪽·뒤오른쪽"],["반시계 방향","앞오른쪽·뒤왼쪽"]];
      const names=[["앞","뒤"],["왼쪽","오른쪽"],["시계","반시계"]][S.step-2];
      return [[names[0]+" 회전수",speed(0),1],[names[1]+" 회전수",speed(S.step===2?2:1)],["총추력","100%"]];},
    steps:[
      {n:"두 쌍",k:"관찰",h:"대각선끼리 같은 쪽으로 돌아요",b:"<p>파란 날은 시계 방향, 노란 날은 반시계 방향으로 돌아요. 두 쌍은 날이 비스듬히 놓인 방향도 서로 반대예요. 그래서 모두 공기를 아래로 밀어요.</p>",c:()=>ctl(spinBtn()),scene},
      {n:"반작용",k:"원리",h:"몸체는 반대로 돌려고 해요",b:"<p>시계 방향으로 날을 돌리는 모터는 몸체를 반시계 방향으로 비틀어요. 검은 화살표가 몸체에 걸리는 회전 효과예요.</p><p>두 쌍이 똑같이 세게 비틀면 서로 상쇄돼요.</p>",scene},
      {n:"앞뒤",k:"직접 해보기",h:"뒤를 더 들면 앞으로 가요",b:"<p>뒤를 빨리, 앞을 느리게 돌리면 기수가 낮아져요. 추력도 앞으로 기울어요. 긴 화살표가 더 큰 힘이에요.</p>",legend:"회전을 느리게 그린 예시예요. 프로펠러는 수평으로 그렸지만 실제로는 기체와 함께 기울어요.",c:choose("앞","뒤"),scene},
      {n:"좌우",k:"직접 해보기",h:"낮아진 쪽으로 밀려요",b:"<p>오른쪽으로 가려면 왼쪽을 더 들어요. 기울면 위쪽 힘이 줄어드니 높이까지 지키려면 총추력도 키워야 해요.</p>",legend:"회전을 느리게 그린 예시예요. 프로펠러는 수평으로 그렸지만 실제로는 기체와 함께 기울어요.",c:choose("오른쪽","왼쪽"),scene},
      {n:"제자리",k:"직접 해보기",h:"빠른 쌍과 반대로 돌아요",b:"<p>오른쪽으로 돌려면 반시계 쌍을 빠르게, 시계 쌍을 느리게 해요. 앞뒤와 좌우의 추력은 균형을 이뤄요. 파란 쌍이 더 빨라요. 가운데 화살표는 몸체의 회전이에요.</p>",c:choose("오른쪽","왼쪽"),scene},
      {n:"수평",k:"직접 해보기",h:"수평에 닿기 전에 멈출 준비를 해요",b:"<p>오른쪽이 18° 내려갔어요. 낮은 쪽을 밀어 올리다가 수평에 가까워지면 반대쪽 힘을 키워 회전을 늦춰요. 양쪽 회전수를 지켜보세요.</p>",
       c:()=>ctl(playBtn("spin","바로잡기",16)+act("reset","다시 기울이기",1)),legend:"기울기와 회전 속도로 추력 차를 정한 예시예요. 실제로는 프로펠러도 함께 기울어요.",scene}
    ]};
})();

const L3=(()=>{
  const init=()=>({step:0,dir:0,bank:30});
  function pose(S){
    const k=S.dir?-1:1;
    return [S.step>=4?S.bank:S.step===1?k*16:0,S.step===2?k*12:0,S.step===3?k*18:0];
  }
  function scene(S){
    const [r,p,yaw]=pose(S).map(v=>v*rad), s=S.step,k=S.dir?-1:1,B=[],W=[];
    // 선회할 때는 꼬리가 화면 아래로 오도록 뒤에서 봐요.
    const a=s>=4?-90*rad:yaw;
    function point(x,y,z=0){
      const u=y*cos(r)+z*sin(r),v=z*cos(r)-y*sin(r),f=x*cos(p)-v*sin(p);
      return [f*cos(a)-u*sin(a),f*sin(a)+u*cos(a),135+x*sin(p)+v*cos(p)];
    }
    // 각 판의 꼭짓점을 기체와 함께 회전하고 같은 투영을 유지하는 얇은 층에 그려요.
    function panel(id,points,layer,tone=""){
      const front=layer+240;
      const outline=points.map(q=>{const [x,y,z]=point(...q);return [x-y+front,z-y+front];});
      B.push(prism(id,outline,{y:front-3,t:3,tone}));
    }
    for(const j of [-1,1]){
      const l=j*12,def=s===1?j*k*17:0,tail=s===2?k*16:0;
      panel("wing"+j,[[63,j*6],[18,j*203],[-18,j*203],[-18,j*6]],l);
      panel("ail"+j,[[-18,j*96],[-18,j*199],[-44,j*199,def],[-44,j*96,def]],l+5,s===1?"sun":"acc");
      panel("tail"+j,[[-107,0],[-139,j*78],[-156,j*78],[-156,0]],l);
      panel("el"+j,[[-156,j*6],[-156,j*76],[-181,j*76,tail],[-181,j*6,tail]],l+5,s===2?"sun":"acc");
      if(s===1) W.push(arrow(point(0,j*165),point(0,j*165,-j*k*80),"sun"));
    }
    panel("body",[[-174,0,0],[-40,0,17],[75,0,18],[132,0,9],[158,0,-2],[132,0,-14],[20,0,-20]],0,"dark");
    panel("glass",[[34,0,17],[50,0,35],[83,0,33],[111,0,12]],5,"acc");
    panel("fin",[[-107,0,5],[-149,0,74],[-160,0,74],[-160,0,0]],6);
    const d=s===3?k*22:0;
    panel("rudder",[[-160,0,4],[-160,0,73],[-181,d,68],[-181,d,9]],11,s===3?"sun":"acc");
    if(s===0) W.push(arrow(point(-211,0),point(225,0),"solid"),arrow(point(0,-240),point(0,240),"sun"),arrow(point(0,0,-125),point(0,0,150)));
    if(s===2) W.push(arrow(point(-151,66),point(-151,66,-58*k),"sun"));
    if(s===3) W.push(arrow(point(-151,0,43),point(-151,-115*k,43),"sun"));
    if(s>=4){
      const o=point(0,0),up=[0,0,245],end=point(0,0,110/cos(r));
      W.push(arrow(o,up,r?"solid":"acc"));
      if(r) W.push(arrow(up,end,"sun"),arrow(o,end));
      W.push(arrow(o,[0,0,25],"bad"));
    }
    return {B,W,V:[[-210,0,245],[210,0,20]]};
  }
  const choose=(a,b)=>S=>ctl(picks("기수나 날개의 움직임","dir",[a,b],S.dir));
  const bank=S=>ctl(range("기울기","bank",S.bank,0,60,5,S.bank+"°","수평","60°"));
  return {id:"axes",title:"비행기를 조종하는 날개",sub:"조종석에서 앞을 보는 기준으로 날개와 꼬리를 움직여요.",legend:"움직임을 크게 그린 예시예요. 노란 조종면의 효과를 살펴보세요.",
    init,enter:S=>Object.assign(S,init(),{step:S.step}),acts:{},goals:[["세 축과 조종면",3],["선회에 필요한 힘",4],["수평 선회의 하중 배수",5]],
    hud:S=>S.step<4?["오른쪽 내림","기수 올림","기수 오른쪽"].map((t,i)=>[t,pose(S)[i]+"°",S.step===i+1]):
      [["기울기",S.bank+"°"],["양력 ÷ 무게",(1/cos(S.bank*rad)).toFixed(2)+"배",1],["옆 힘 ÷ 무게",Math.tan(S.bank*rad).toFixed(2)+"배"]],
    steps:[
      {n:"세 축",k:"개념",h:"몸체를 꿰뚫는 세 축이 있어요",b:"<p>기수와 꼬리를 잇는 축을 중심으로 날개가 기울어요. 두 날개를 잇는 축으로는 기수가 들리고 내려가요. 위아래 축으로는 기수가 좌우로 돌아요.</p>",legend:"검정은 앞뒤, 노랑은 좌우, 파랑은 위아래 축이에요.",scene},
      {n:"도움날개",k:"직접 해보기",h:"양쪽 날개 끝을 반대로 꺾어요",b:"<p>오른쪽 <b>도움날개</b>를 올리면 그쪽 양력이 줄어요. 왼쪽은 내려서 양력을 키워요. 그러면 오른쪽 날개가 내려가요. 이 회전이 롤이에요.</p>",c:choose("오른쪽 내리기","왼쪽 내리기"),scene},
      {n:"승강타",k:"직접 해보기",h:"꼬리가 내려가면 코가 들려요",b:"<p>수평 꼬리날개 뒤의 <b>승강타</b>를 올리면 꼬리에 아래쪽 힘이 더 생겨요. 시소처럼 기수는 올라가요. 이 회전이 피치예요.</p>",c:choose("기수 올리기","내리기"),scene},
      {n:"방향타",k:"직접 해보기",h:"꼬리와 코는 반대로 움직여요",b:"<p>세로 꼬리날개 뒤의 <b>방향타</b>를 오른쪽으로 꺾으면 꼬리가 왼쪽으로 밀려요. 기수는 오른쪽으로 돌아요. 이 회전이 요예요.</p>",c:choose("오른쪽","왼쪽"),scene},
      {n:"선회",k:"직접 해보기",h:"길을 휘게 하는 힘은 어디서 올까요?",b:"<p>기수만 돌리면 옆으로 미끄러지기 쉬워요. 날개를 기울이면 양력도 기울어져서 그 일부가 기체를 원 안쪽으로 당겨요. 여기서는 높이와 속력을 지키도록 양력도 함께 키웠어요.</p>",c:bank,legend:"파란 양력을 위쪽과 옆쪽으로 나눴어요. 빨강은 무게예요.",scene},
      {n:"하중",k:"직접 해보기",h:"60° 기울이면 두 배가 돼요",b:"<p>높이를 지키려면 양력 × cos(기울기)가 무게와 같아야 해요. 양력이 무게의 몇 배인지를 <b>하중 배수</b>라고 해요.</p>",
       c:S=>bank(S)+"<p>1 ÷ cos("+S.bank+"°) ≈ <b>"+(1/cos(S.bank*rad)).toFixed(2)+"배</b></p>",legend:"높이와 속력을 유지하며 미끄러짐 없이 도는 예시예요.",scene}
    ]};
})();

const L4=(()=>{
  const init=()=>({step:0,v:30,a:8,weight:3600,stage:0});
  function state(S){
    const s=S.step,w=S.weight,vs=Math.sqrt(w/9);
    const v=s===4?vs:s===5?[20,20,30][S.stage]:S.v;
    const need=w/(6*v*v);
    const a=s===1?10*need:s===4?15:s===5?[21,7,10*need][S.stage]:S.a;
    const cl=a<=15?a*.1:1.5-.08*(a-15);
    return {a,v,cl,lift:6*v*v*cl,vs};
  }
  function scene(S){
    const {a,v,lift}=state(S), q=a*rad,stall=a>15;
    // 단면을 옆에서 봐요. 화면에서 수평인 공기 흐름을 기준으로 각도를 재요.
    const side=(x,h)=>[x/C,0,220+x/(2*C)+h];
    const at=(x,h)=>side(x*cos(q)-h*sin(q),x*sin(q)+h*cos(q));
    const upper=[[140,0],[137,7],[126,14],[105,20],[75,24],[35,25],[-20,21],[-85,12],[-150,0]];
    const shape=upper.concat([[-60,-8],[45,-14],[103,-13],[126,-9],[137,-5]]);
    const B=[prism("foil",shape.map(([x,h])=>{const [u,,z]=at(x,h);return [u,z];}),{y:-24,t:24,tone:stall?"bad":"acc"})];
    const W=[{p:[side(-187,0),side(200,0)],over:1},
      {p:[at(-150,0),at(140,0)],tone:"solid",over:1},
      arrow(side(-245,0),side(-245,-S.weight/46),"bad")];
    if(lift>0) W.push(arrow(side(-245,0),side(-245,lift/46)));
    for(const gap of [10,34]){
      const start=140*sin(q)+gap;
      const path=[side(220,start),side(170,start)];
      for(const [x,h] of upper){
        if(stall&&x<75) break;
        path.push(at(x,h+gap));
      }
      if(stall){
        for(let d=5;d<=235;d+=5) path.push(at(75-d,24+gap+d*.42+Math.min(10,d*.2)*sin(d/13)));
      }else path.push(at(-200,gap-7));
      W.push({p:path,tone:stall?"bad":"sun",arrow:1});
    }
    W.push(arrow(side(205,-108),side(205-9*v,-108),"solid"));
    return {B,W,L:[tag("state",side(0,155),stall?"흐름 분리":a>=14.999?"한계 받음각":"붙어 흐름")],V:[side(0,185),side(0,-130)]};
  }
  const angle=S=>ctl(range("받음각","a",S.a,0,23,1,S.a+"°","0°","23°"));
  return {id:"stall",title:"너무 느리면 떨어지는 이유",sub:"왼쪽의 파란 양력과 빨간 무게를 비교해 보세요. 아래 검은 화살표는 공기 흐름이에요.",legend:"예시 날개 10 m², 공기 밀도 1.2 kg/m³예요. 흐름은 단순화했어요.",
    init,enter:S=>Object.assign(S,init(),{step:S.step,a:[8,8,10,17,15,21][S.step]}),acts:{},
    goals:[["속도와 받음각의 관계",1],["실속이 시작되는 각도",3],["실속 속도와 회복 원리",5]],
    hud:S=>{const f=state(S);return [["받음각",f.a.toFixed(1)+"°"],[S.step===4?"실속 속도":"공기 속 속도",f.v.toFixed(1)+" m/s",1],["양력",Math.round(f.lift)+" N"]];},
    steps:[
      {n:"양력 식",k:"개념",h:"속도가 절반이면 양력은 얼마일까요?",b:"<p><b>양력 = 공기 밀도 × 속도² × 날개 넓이 × 양력 계수 ÷ 2</b></p><p>양력 계수는 날개 모양과 각도에 따라 달라지는 수예요. 나머지가 같을 때 속도가 절반이면 양력은 ¼로 줄어요.</p>",scene},
      {n:"감속",k:"직접 해보기",h:"느려질수록 앞전을 들어요",b:"<p>날개 앞뒤를 이은 선과 공기 흐름 방향 사이의 각이 <b>받음각</b>이에요. 무게 3,600 N을 받치려면 느려질수록 이 각을 키워야 해요.</p>",
       c:S=>ctl(range("속도","v",S.v,20,40,1,S.v+" m/s","느리게","빠르게"))+"<p>필요한 계수는 3,600 ÷ (6 × "+S.v+"²) ≈ "+state(S).cl.toFixed(2)+"예요.</p>",scene},
      {n:"한계",k:"직접 해보기",h:"양력이 가장 큰 각도를 찾아요",b:"<p>속도를 30 m/s로 고정했어요. 이 날개는 15°까지 받음각을 1°씩 올릴 때마다 양력 계수가 0.1씩 커져요. 더 올리면 어떻게 될까요?</p>",
       c:S=>angle(S)+"<p>양력 계수는 <b>"+state(S).cl.toFixed(2)+"</b>예요.</p>",scene},
      {n:"실속",k:"직접 해보기",h:"한계를 넘으면 흐름이 떨어져요",b:"<p>한계 받음각을 넘으면 윗면에서 공기 흐름이 크게 떨어져 나가 양력이 줄어요. 이게 <b>실속</b>이에요. 빠르게 날아도 각이 너무 크면 생겨요.</p>",c:angle,legend:"15°는 이 예시의 한계예요. 날개마다 달라요.",scene},
      {n:"실속 속도",k:"직접 해보기",h:"더 무거우면 얼마나 빨라야 할까요?",b:"<p>곧게 수평으로 날 때 최대 계수 1.5로 무게를 겨우 받치는 속도를 구해요. 양력 식을 뒤집으면 실속 속도는 <b>√(무게 ÷ 9)</b>예요.</p>",
       c:S=>ctl(range("무게","weight",S.weight,1800,5400,100,S.weight+" N","가볍게","무겁게"))+"<p>9 = 1.2 × 10 × 1.5 ÷ 2</p>",scene},
      {n:"회복",k:"직접 해보기",h:"먼저 받음각을 줄여요",b:"<p>실속 때 더 들면 흐름이 더 떨어져요. 먼저 받음각을 낮춰 흐름을 되찾고 속도가 회복되면 다시 수평에 필요한 양력을 만들어요.</p>",
       c:S=>ctl(picks("변화를 비교해 보세요","stage",["실속","각 줄이기","속도 회복"],S.stage)),legend:"회복 원리를 보여 주는 세 순간이에요. 높이가 줄 수 있어요.",scene}
    ]};
})();

const L5=(()=>{
  const route=[[-18,10],[-18,-10],[18,-10],[18,10]];
  const init=()=>({step:0,wind:4,fix:1,path:0,x:-18,y:10,next:1,t:0});
  const points=S=>S.step===3||S.step===4?[[-18,-8],[18,-8]]:S.step===5&&!S.path?[route[0],route[3]]:route;
  function reset(S){
    const [x,y]=points(S)[0];
    Object.assign(S,{x,y,next:1,t:0});
  }
  function velocity(S){
    const pts=points(S),[x,y]=pts[Math.min(S.next,pts.length-1)],dx=x-S.x,dy=y-S.y;
    const wind=S.step===3||S.step===4?S.wind:0;
    const heading=wind&&S.fix?-Math.asin(wind/10):0;
    const a=S.step===3||S.step===4?heading:S.next===pts.length?Math.PI/2:Math.atan2(dy,dx);
    return {a,vx:10*cos(a),vy:10*sin(a)+wind,left:Math.hypot(dx,dy)};
  }
  function fly(S,dt){
    const pts=points(S);
    if(S.next===pts.length) reset(S);
    const {vx,vy,left}=velocity(S),straight=S.step===4;
    const remaining=straight?(18-S.x)/vx:left/10;
    const h=Math.min(remaining,dt);
    S.x+=vx*h; S.y+=vy*h; S.t+=h;
    if(remaining<=dt){
      if(!straight) [S.x,S.y]=pts[S.next];
      S.next++;
      if(S.next===pts.length) return false;
    }
  }
  function scene(S){
    const pts=points(S),s=S.step,wind=s===3||s===4,scale=s<2?2.4:1;
    const a=s<2?0:velocity(S).a,x=s<2?0:S.x*10,y=s<2?0:S.y*10,z=s<2?80:52;
    function point(u,v){return [x+scale*(u*cos(a)-v*sin(a)),y+scale*(u*sin(a)+v*cos(a))];}
    const plate=(id,outline,h,t,tone)=>prism(id,outline.map(q=>point(...q)),{axis:"z",z:z+h*scale,t:t*scale,tone});
    const B=[plate("craft",[[12,0],[-4,42],[-13,42],[-7,0],[-13,-42],[-4,-42]],0,3,"acc"),
      plate("stabilizer",[[-23,0],[-31,17],[-36,17],[-34,0],[-36,-17],[-31,-17]],0,3,"acc"),
      plate("hull",[[40,0],[34,5],[21,7],[-12,6],[-36,2],[-36,-2],[-12,-6],[21,-7],[34,-5]],3,6,""),
      plate("windshield",[[31,0],[24,5],[16,5],[16,-5],[24,-5]],9,2,"dark"),
      disk("sensor",x,y,z+9*scale,5*scale,5*scale,"sun")],W=[],L=[];
    if(s===0){
      for(const j of [-1,1]){
        const u=j*145;
        B.push(disk("sat"+j,u,-60,235,18,27,"dark"));
        for(const i of [-1,1]) B.push({id:"cell"+j+i,x:u+i*51-31,y:-78,z:244,w:62,d:36,h:5,tone:"acc"});
        W.push([[u,-60,235],[0,0,z+14*scale]]);
      }
      L.push(tag("gps",[0,0,0],"위치",42));
    }else if(s===1){
      for(const [u,v,h] of [[155,0,0],[0,155,0],[0,0,165]]) W.push({...arrow([-u,-v,z-h*.45],[u,v,z+h],h?"sun":"solid"),over:0});
      L.push(tag("imu",[0,0,245],"회전·가속도"));
    }else{
      const path=pts.map(([u,v])=>[u*10,v*10,3]);
      W.push({p:path,tone:s===5?(S.path?"acc":"bad"):""});
      path.forEach(([u,v],i)=>B.push(disk("way"+i,u,v,0,14,7,i===S.next?"sun":i<S.next?"acc":"")));
      if(s===2||s===4){
        const trace=path.slice(0,S.next);
        if(S.next<pts.length||s===4) {
          if(s===4) trace.length=1;
          trace.push([x,y,3]);
        }
        W.push({p:trace,tone:"acc thick"});
        W.push({p:[[x,y,z],[x,y,7]]});
      }
      if(s===3){
        const o=[-120,90,50],b=[o[0]+26*cos(a)*10,90-26*S.wind,50],end=[b[0],90,50];
        W.push(arrow(o,b),arrow(b,end,"sun"),arrow(o,end,"solid"));
      }
      if(s===5){
        B.push(disk("zone",0,100,0,85,12,"bad"));
        L.push(tag("zoneName",[0,100,10],"비행 금지",82));
      }
    }
    return {B,W,L,V:s>=2?[[-235,225,0],[235,-225,0],[-230,-150,95],[230,220,0]]:[]};
  }
  const run=()=>gap+playBtn("fly","비행",16)+act("reset","출발점",1);
  return {id:"navigation",title:"스스로 나는 비행기",sub:"센서로 위치를 찾고 바람이 불어도 정한 길을 따라가 봐요.",legend:"속력 10 m/s로 방향을 즉시 바꾸는 가상 비행이에요.",
    init,enter:S=>{Object.assign(S,init(),{step:S.step,fix:S.step===4?0:1});reset(S);},changed:reset,acts:{fly,reset},
    goals:[["위치와 자세를 재는 센서",1],["경유점을 잇는 비행",2],["옆바람 보정",4],["비행 전 구역 확인",5]],
    hud:S=>{
      const {a,left}=velocity(S);
      if(S.step<2)return S.step?[["자이로","회전 속도"],["가속도계","힘에 따른 가속도"]]:[["위성 신호","위치·시각"],["기압계","높이 변화"]];
      if(S.step===5){
        const pts=points(S),length=pts.slice(1).reduce((sum,[x,y],i)=>sum+Math.hypot(x-pts[i][0],y-pts[i][1]),0);
        return [["경로 길이",length+" m"],["금지 구역",S.path?"우회":"통과",1]];
      }
      if(S.step===3||S.step===4)return [["바람 쪽 각도",Math.abs(a/rad).toFixed(1)+"°",1],["전진",(10*cos(a)).toFixed(1)+" m/s"],["옆 밀림",Math.abs(S.y+8).toFixed(1)+" m"]];
      return [["다음 점",S.next===4?"도착":S.next+"번",1],["남은 거리",left.toFixed(1)+" m"],["시간",S.t.toFixed(1)+"초"]];},
    steps:[
      {n:"위치",k:"개념",h:"지금 어디를 날고 있을까요?",b:"<p>GPS 수신기는 여러 위성의 신호가 오는 데 걸린 시간으로 거리를 짐작해 위치를 찾아요. 기압계로는 공기 압력이 바뀌는 걸 보고 높이 변화를 알아내요.</p>",legend:"위성 신호 중 두 줄만 그렸어요.",scene},
      {n:"자세",k:"원리",h:"같은 자리에서도 기울 수 있어요",b:"<p>자이로는 세 축으로 얼마나 빨리 도는지 재요. 가속도계는 가만히 있을 때 중력 방향을 찾는 데 도움이 돼요. 두 값을 합쳐 기울기를 추정해요.</p>",legend:"노란 점은 기체 안의 센서예요.",scene},
      {n:"경유점",k:"직접 해보기",h:"노란 점까지 얼마나 남았나요?",b:"<p>현재 위치에서 다음 점까지 방향과 거리를 다시 구해요. 그쪽으로 매초 10 m씩 나아가고 점에 닿으면 목표를 바꿔요. 파란 선이 지나온 길이에요.</p>",c:()=>ctl(run()),scene},
      {n:"옆바람",k:"직접 해보기",h:"바람이 불어오는 쪽을 향해요",b:"<p>파란 비행 속도에 노란 바람을 더하면 검은 지상 속도가 돼요. 옆으로 미는 속도를 지우려면 <b>sin(보정각) = 옆바람 ÷ 10</b>이 되게 해요.</p>",
       c:S=>ctl(range("옆바람","wind",S.wind,1,6,.5,S.wind+" m/s","약하게","세게")),legend:"일정한 옆바람을 가정한 속도 삼각형이에요.",scene},
      {n:"보정",k:"직접 해보기",h:"같은 길을 두 번 날아 봐요",b:"<p>옆바람이 매초 4 m씩 밀어요. 목표까지 36 m를 전진하는 동안 옆으로 얼마나 밀릴까요? 보정을 켜고 다시 출발해 보세요.</p>",
       c:S=>ctl(picks("바람 보정","fix",["끄기","켜기"],S.fix)+run()),scene},
      {n:"비행 전",k:"직접 해보기",h:"짧은 길이 금지 구역을 지나요?",b:"<p>빨간 구역에는 들어갈 수 없어요. 돌아가는 길을 찾아보세요.</p><p>비행 전에는 공식 지도와 공지에서 금지·제한 구역과 고도, 승인 조건을 확인해요. 사람과 거리를 두고 기체가 보이는 곳에서 날려요.</p>",
       c:S=>ctl(picks("비행 계획","path",["직선","우회"],S.path)),legend:"연습용 가상 지도예요. 실제 비행에는 쓸 수 없어요.",scene}
    ]};
})();

startApp("flight",[L1,L2,L3,L4,L5]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
