"use strict";

const [WINDMILL,ARCHSCRW,HANOK,ONDOL,ICEHOUSE]=(()=>{
  const rad=Math.PI/180, sin=a=>Math.sin(a*rad), cos=a=>Math.cos(a*rad);
  const repeat=(n,f)=>seq(n,f).join("");
  // 단면에 그린 길을 따라 물방울, 연기, 빛을 움직여요.
  function trail(points,color,time=3,count=4,size=4){
    const path="M"+points.map(q=>P(...q).join(",")).join(" L");
    return line(points,color,2,'opacity=".62"')+repeat(count,i=>
      `<circle class="n" r="${size}" style="fill:${color}"><animateMotion path="${path}" dur="${time}s" begin="-${time*i/count}s" repeatCount="indefinite"/></circle>`);
  }
  const blue="#218fc6", gold="#f69b18", brown="#86532f", smoke="#70809b", red="#ea5630";
  const {card,steel,navy,white,teal,sun,green}=MAT;
  SIZE.ancient2Mill=[270,150,270];
  ART.ancient2Mill=(w,d,h,{speed,pitch,cloth,yaw,modern,tail})=>{
    let g=cyl(135,63,0,66,12,steel)+cyl(135,63,12,modern?11:46,142,modern?white:card);
    if(!modern) g+=onF(121,14,28,49,110,brown)+onF(125,90,20,24,110,navy[1])+cyl(135,63,151,51,14,navy);
    const u=cos(yaw),v=sin(yaw), cx=135-67*v,cy=63+67*u;
    g+=line([[cx,cy,161],[135+56*v,63-56*u,161]],brown,10);
    if(tail) g+=pg([[135+34*v,63-34*u,161],[135+72*v,63-72*u,192],[135+72*v,63-72*u,143]],red);
    const [a,b]=P(cx,cy,161), span=34*cos(pitch), depth=34*sin(pitch);
    // 축에 수직인 회전면에 돛살과 천을 함께 올려요.
    g+=`<g transform="matrix(${C*(u-v)} ${(u+v)/2} 0 1 ${a} ${b})"><g>`;
    if(speed) g+=`<animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="${6/speed}s" repeatCount="indefinite"/>`;
    g+=repeat(modern?3:4,i=>`<g transform="rotate(${i*(modern?120:90)+22})">`+
      (modern?'<path d="M-6 0 Q-18 -39 3 -111 L8 -106 L6 0Z" style="fill:white"/>':
       `<path d="M-3 0V-106H3V0Z" style="fill:${brown}"/><path d="M3 -103h${span}v${75*cloth}h-${span}Z" style="fill:#ffe2a2"/><path d="M${3+span} -103l${depth*.38} 6v${75*cloth}l-${depth*.38} -6Z" style="fill:#c78039"/>`+
       repeat(6,j=>`<path d="M0 ${-103+j*14}h${span+4}" style="stroke:${brown};stroke-width:2"/>`))+"</g>");
    return g+'<circle r="11" style="fill:#ed7643"/></g></g>';
  };

  SIZE.ancient2Screw=[370,100,310];
  ART.ancient2Screw=(w,d,h,{angle,turn,reverse,fill,fish,rpm,manual})=>{
    const dx=300*cos(angle),dz=300*sin(angle), pt=(t,r=0,y=50)=>[34+t*dx-r*sin(angle),y,39+t*dz+r*cos(angle)];
    let g=cube(0,5,0,90,90,24,teal)+cube(34+dx,10,0,65,80,dz+8,steel)+onT(34+dx,12,61,76,dz+9,blue);
    g+=line([pt(0,-30),pt(1,-30)],navy[1],9)+line([pt(0),pt(1)],brown,10);
    const coil=phase=>seq(161,i=>{const a=i*9-phase;return pt(i/160,28*cos(a),50+28*sin(a));});
    const frames=manual?"":repeat(17,i=>(i?";":"")+pts(coil((reverse?-1:1)*i*22.5).map(q=>P(...q))));
    for(const [ink,width] of [[navy[2],8],[card[0],5]]){
      const wire=line(coil(turn),ink,width);
      g+=manual?wire:wire.replace("/>",`><animate attributeName="points" values="${frames}" dur="${60/rpm}s" repeatCount="indefinite"/></polyline>`);
    }
    for(let i=0;i<4;i++){
      const t=(i+((turn/360+.5)%1))/4;
      if(fill&&manual) g+=disc(...pt(t,-19,69),5+fill*9,blue);
    }
    const path=[pt(0,-16,76),pt(1,-16,76)];
    if(reverse)path.reverse();
    
    if(fill&&!manual)g+=trail(path,blue,240/rpm,4,5+fill*5);
    if(!fill)g+=trail([pt(.37,-18,70),pt(0,-18,70)],blue);
    if(fish)g+=pg([pt(.6,5,85),pt(.48,16,85),pt(.48,-6,85)],gold)+disc(...pt(.6,5,85),10,gold)+disc(...pt(.62,7,85),2,navy[2]);
    return g+line([pt(1),pt(1,39),pt(1,39,85)],brown,6);
  };

  // 같은 크기의 절개도 안에 지붕, 방바닥, 얼음 창고를 그려요.
  SIZE.ancient2Section=[420,128,246];
  ART.ancient2Section=(w,d,h,o)=>{
    if(o.kind==="ice")return vault(o);
    if(o.kind==="heat")return hearth(o);
    const {reach,alt,light,wind,paper,tiles,lift}=o, edge=135-reach;
    let g=cube(95,0,0,305,124,14,steel)+cube(135,0,14,230,10,136,card);
    for(let i=0;i<5;i++){
      g+=cube(136+54*i,10,14,12,10,136,[card[0],brown,card[2]]);
      if(i<4)g+=onF(148+54*i,36,42,89,21,paper?white[0]:card[1])+repeat(3,j=>line([[148+54*i,22,52+j*27],[190+54*i,22,52+j*27]],brown,1));
    }
    g+=cube(135,12,14,220,108,6,card);
    if(light){
      const shade=Math.min(120,reach*Math.tan(alt*rad));
      g+=onR(12,20,107,120-shade,135,"#ffe994")+onR(12,140-shade,107,shade,135,smoke);
      const start=[edge-70*cos(alt),119,140+70*sin(alt)];
      g+=disc(...start,14,gold)+trail([start,[edge,119,140],[Math.min(135,edge+120/Math.tan(alt*rad)),119,140-shade]],gold,2);
    }
    if(wind!==undefined){
      if(!wind)g+=cube(343,10,20,10,110,118,card);
      g+=repeat(3,i=>trail([[56,100,46+i*27],[196,100,46+i*27],wind?[402,100,46+i*27]:[330,100,46+i*27]],blue,wind?2:5));
    }
    for(let i=0;i<10;i++){
      const y=i*13, rise=j=>lift*((j-5)/5)**2;
      const beam=j=>[[edge,j*13,140+rise(j)],[181,j*13,157],[254,j*13,210],[328,j*13,157],[404,j*13,140+rise(j)]];
      const a=beam(i),b=beam(i+1);
      for(let j=0;j<4;j++)g+=pg([a[j],a[j+1],b[j+1],b[j]],i%2?navy[0]:navy[1]);
      g+=line(a,navy[2],tiles);
    }
    return g+line([[254,0,215],[254,130,215]],navy[2],9);
  };

  function hearth({fire,lanes,mass,drop,draft,modern,remaining}){
    let g=cube(6,0,0,401,120,12,steel)+cube(95,0,12,264,10,60,navy);
    if(!modern){
      g+=cube(8,6,12,82,98,66,card)+onF(20,16,57,47,105,navy[2])+cyl(49,55,78,32,29,navy)+cyl(49,55,107,36,5,steel)+cyl(49,55,112,7,8,navy);
      g+=cube(362,12,12,38,60,draft?188:116,steel)+cube(358,8,draft?200:128,46,68,10,navy);
      if(fire)g+=repeat(3,i=>pg([[22+i*16,107,17],[36+i*16,107,46+fire*6],[42+i*16,107,17]],i===1?gold:red));
    }
    const top=62+mass;
    for(let i=0;i<6;i++){
      const x=93+44*i;
      g+=cube(x,0,62,43,118,mass,steel)+onF(x,62,43,mass,119,`rgba(235,76,24,${remaining*(1-i*drop/6)})`);
      if(remaining)g+=trail([[x+21,72,top],[x+21,72,top+remaining*51]],gold,2,2,3);
    }
    if(modern)return g+trail([[95,116,52],[349,116,52],[349,116,24],[95,116,24]],red,4,8);
    g+=cube(320,10,12,34,103,7,navy);
    if(fire){
      for(let i=0;i<lanes;i++)g+=trail([[74,107,35],[113,112,24+i*12],[332,112,24+i*12],[382,76,46]],i?gold:red,3,6);
      if(lanes)g+=trail([[382,76,46],[382,76,draft?223:151],[408,76,draft?244:172]],smoke,draft?2:4,6,6);
    }
    return g;
  }

  function vault({earth,vent,wrap,drain,amount,river}){
    if(river)return cube(0,0,0,410,126,15,teal)+repeat(amount,i=>cube(12+i%6*65,6+Math.floor(i/6)*59,16,57,52,23,white));
    let g=cube(38,0,0,342,112,18,steel);
    const arc=i=>[210-171*cos(i*15),52+131*sin(i*15)];
    for(let i=0;i<12;i++){
      if(i===6&&vent)continue;
      const [x,z]=arc(i),[X,Z]=arc(i+1);
      g+=pg([[x,0,z],[X,0,Z],[X,112,Z],[x,112,z]],earth?green[1]:steel[0])+line([[x,112,z],[X,112,Z]],navy[0],12);
    }
    if(earth)g+=cube(0,0,0,47,116,72,green)+cube(373,0,0,44,116,72,green);
    if(wrap)g+=cube(74,22,21,252,72,84,card);
    g+=repeat(amount,i=>cube(82+i%6*41,63,22+Math.floor(i/6)*37,38,40,35,["#edffff","#99dbf5","#68b5d5"]));
    if(wrap)g+=repeat(17,i=>line([[76+i*15,105,96],[89+i*15,105,107]],wrap===1?gold:brown,4));
    if(vent)g+=trail([[10,117,47],[124,117,46],[191,117,62]],blue,3,4)+trail([[157,117,120],[231,90,147],[231,90,235]],red,3,6);
    else g+=cube(202,25,185,55,75,9,steel);
    if(drain)g+=line([[58,117,22],[366,117,9],[418,117,3]],navy[1],8)+(amount?trail([[58,117,22],[366,117,9],[418,117,3]],blue):"");
    else g+=onT(92,105,235,20,20,blue);
    return g;
  }

  const choice=(S,key,label,opts)=>picks(label,key,opts,S[key]);
  const slider=(S,key,label,min,max,step,unit)=>range(label,key,S[key],min,max,step,S[key]+unit,min+unit,max+unit);
  function lesson(id,title,sub,key,defaults,scene,rows,acts={}){
    const steps=rows.map(([n,h,b,control,result,r,label])=>({
      n,h,k:"직접 해보기",b:"<p>"+b+"</p>",r,
      c:S=>ctl(control(S))+"<p>"+result(S)+"</p>",scene:S=>scene(S,label(S))
    }));
    return {id,title,sub,key,legend:SIM,real:"실제로는",init:()=>({step:0,...defaults}),acts,
      enter:S=>{Object.assign(S,defaults); if(id==="hanok-eaves"&&S.step===2)S.season=2; if(id==="ondol"&&S.step===1)S.lanes=0; if(id==="windmill"&&S.step===4){S.sail=0;S.wind=10;} },steps,goals:steps.map(({n},i)=>[n,i]),
      hud:S=>[[steps[S.step].n,rows[S.step][6](S),1]]};
  }
  const single=(art,opts,label)=>{const a=part(art,"main",0,0,opts);return {B:[a],L:[under(a,label)]};};
  const watts=S=>9.8*S.head*S.gate*.7, flour=S=>watts(S)*S.hours/50;
  function mill(S){
    const z=72+S.head*28, B=[
      {id:"grd",x:-263,y:-52,z:0,w:494,d:104,h:10,tone:"thin"},
      {id:"dam",x:-210,y:-44,z:10,w:42,d:88,h:z-10,tone:"dark"},
      {id:"chute",x:-259,y:-27,z,w:186,d:54,h:10,tone:"acc"},
      {id:"fall",x:-87,y:-18,z:10,w:8+S.gate/6,d:36,h:z,tone:"acc thin"},
      {id:"wheel",x:-67,y:-18,z:10,w:134,d:36,h:134,p:gearP(14),axis:"y",rot:S.ang,tone:"sun"},
      {id:"hub",x:-15,y:18,z:62,w:30,d:12,h:30,...WHEEL,tone:"dark"}];
    if(S.step===7)B.push({id:"shaft",x:40,y:-6,z:65,w:134,d:12,h:12,tone:"dark"},
      ...seq(2,i=>({id:"stone"+i,x:130,y:-46,z:12+i*29,w:92,d:92,h:28,...CYL,rot:i?-S.ang:0,tone:i?"sun":""})),
      {id:"grain",x:162,y:-12,z:68,w:24,d:24,h:6+S.hours*3,...CYL,tone:"acc"});
    return {B,L:[above(B[2],"보와 수로"),under(B[4],num(watts(S))+" W"),...(S.step===7?[above(B[7],"맷돌")]:[])],
      W:[{p:[[-252,20,z+14],[-72,20,z+14],[-72,20,20]],over:1,flow:go2(2,"acc",S.gate/25)}]};
  }
  more(KEEP["watermill"],{init:{head:3,gate:100,hours:6},goals:[["보와 수로",0],["맷돌로 빻는 양",1]],steps:[
    {n:"물길 만들기",k:"직접 해보기",h:"물길을 옆으로 내면 높이가 생겨요",legend:SIM,
     b:"<p>낮은 둑인 <b>보</b>로 물을 모아요. 물을 수로로 멀리 이끌면 낮아진 강바닥과 높이 차가 생겨요.</p>",
     c:S=>ctl(slider(S,"head","낙차",2,4,1," m")+pickN("초당 흐르는 물","gate",[25,50,75,100],S.gate," L")+playBtn("spin","돌리기",16))+`<p>물레가 70%를 쓰면 9.8 × ${S.head} × ${S.gate} × 0.7로 약 <b>${num(watts(S))} W</b>예요.</p>`,
     r:"수로에도 약간의 내리막이 필요해요. 물길에서 잃는 힘은 뺐어요.",scene:mill,hud:S=>[["물레 출력",num(watts(S))+" W",1]]},
    {n:"맷돌 돌리기",k:"직접 해보기",h:"하루에 곡식을 얼마나 빻을까요?",legend:SIM,
     b:"<p>물레 축에 톱니를 달아 맷돌 윗돌을 돌려요. 곡식 1 kg을 빻는 데 축에서 <b>50 Wh</b>를 쓴다고 해 봐요.</p>",
     c:S=>ctl(slider(S,"hours","하루 가동 시간",1,12,1,"시간")+playBtn("spin","물레 돌리기",16))+`<p>${num(watts(S))} W 정도로 ${S.hours}시간 돌린 에너지를 50으로 나누면 하루 <b>${num1(flour(S))} kg</b>이에요.</p>`,
     r:"앞 단계에서 정한 물길을 써요. 곡식의 종류와 가루의 고운 정도에 따라 필요한 에너지가 달라요.",scene:mill,hud:S=>[["하루 빻는 양",num1(flour(S))+" kg",1]]}
  ]});

  const power=S=>.5*1.2*10*S.wind**3, pump=S=>S.minutes*60*2;
  const windmill=lesson("windmill","풍차","바람이 돛을 밀면 낮은 땅의 물이 둑 너머로 올라가요.","풍속 돛천 꼬리 날개 배수 발전",
    {pitch:30,wind:4,tail:1,sail:2,brake:0,minutes:10,load:0},(S,label)=>{
      const i=S.step, yaw=i===2&&!S.tail?-55:0,cloth=(S.sail+1)/3;
      const a=part("ancient2Mill","mill",i>=5?-85:0,0,{pitch:S.pitch,cloth,yaw,modern:i===6,tail:i===2&&S.tail,
        speed:S.brake?0:sin(2*S.pitch)*S.wind/4*cloth*cos(yaw)});
      const B=[a],L=[under(a,label)],W=seq(3,j=>({p:[[a.x+82,193,99+j*40],[a.x+82,85,99+j*40]],flow:go2(5/S.wind,"acc"),arrow:1,over:1}));
      if(i===5){
        B.push(part("pad","pool",129,0,{w:114,h:60-S.minutes*2,m:"teal"}),part("bar","bank",222,0,{h:84,m:"card"}));
        W.push({p:[[130,0,60-S.minutes*2],[220,0,105],[302,0,20]],over:1,flow:go2(2,"acc",5)});
      }
      if(i===6){
        const b=part(S.load?"monitor":"hub","gen",180,0,{st:"ok",m:"sun"});B.push(b);L.push(above(b,S.load?"전기를 쓰는 곳":"발전기"));W.push(link(a,b,{flow:go2()}));
      }
      return {B,L,W};
    },[
    ["날개 각도","바람을 비껴 받으면 돌아요","바람개비처럼 날개를 살짝 비틀어요. 바람이 옆으로 꺾이면 반대로 날개를 돌리는 힘이 생겨요.",
     S=>slider(S,"pitch","날개를 비튼 각도",0,75,15,"°"),S=>S.pitch?"기울면서 옆으로 미는 힘도, 바람을 받는 넓이도 달라져요.":"정면으로만 밀려서 이 모형은 돌지 않아요.",
     "그림은 두 효과를 단순하게 곱했어요. 실제로 잘 도는 각도는 날개 모양과 돌고 있는 빠르기에 따라 달라요.",S=>S.pitch+"°"],
    ["바람의 세기","풍속을 두 배로 올려 보세요","바람이 빨라지면 지나가는 공기도 많아져요. 공기 1 kg의 운동 에너지는 빠르기의 제곱만큼 커져요.",
     S=>slider(S,"wind","풍속",2,10,1," m/s"),S=>`<b>0.5 × 1.2 × 10 × ${S.wind}³ = ${num(power(S))} W</b>예요. 풍속이 두 배면 바람의 출력은 여덟 배예요.`,
     "공기 1 m³가 1.2 kg이고 날개가 훑는 넓이가 10 m²일 때예요. 이 중 일부만 축을 돌려요.",S=>num(power(S))+" W"],
    ["꼬리 날개","바람이 바뀌면 머리도 돌려요","풍향계 꼬리가 바람에 밀리듯, 축 뒤의 <b>꼬리 날개</b>가 밀려 풍차 머리를 돌려요.",
     S=>choice(S,"tail","바람이 바뀐 뒤",["머리 고정","꼬리로 맞추기"]),S=>S.tail?"꼬리가 바람이 가는 쪽으로 밀려 날개가 바람을 마주 봐요.":"비스듬히 받아서 축 방향으로 부는 바람이 약해요.",
     "큰 풍차 중에는 사람이 긴 막대를 밀어 지붕을 돌리는 것도 있어요.",S=>S.tail?"정면":"비스듬히"],
    ["돛천 넓이","돛을 얼마나 펼까요?","뼈대에 천을 매면 바람을 더 넓게 받아요. 같은 바람에서 <b>돛천</b>을 한 폭씩 펴 보세요.",
     S=>choice(S,"sail","펼친 몫",["⅓","⅔","전부"]),S=>`세 폭 중 ${S.sail+1}폭을 폈어요. 넓게 펼수록 이 모형에서 더 빨리 돌아요.`,
     "천을 접어도 날개 끝이 그리는 원의 크기는 같아요. 바람을 받는 천의 넓이가 달라져요.",S=>(S.sail+1)+"폭"],
    ["센 바람","돌던 날개를 어떻게 세울까요?","돌풍에 날개가 너무 빨라지면 축과 톱니에 무리가 가요. 돛을 줄인 뒤 축에 <b>제동 장치</b>를 걸어 봐요.",
     S=>choice(S,"brake","축의 띠",["풀기","조이기"]),S=>S.brake?"띠와 바퀴 사이의 마찰로 회전이 멎었어요.":"띠가 떨어져 있어 축이 자유롭게 돌아요.",
     "마찰로 운동 에너지가 열로 바뀌어요. 그림에서는 멎기까지 걸리는 시간을 생략했어요.",S=>S.brake?"정지":"회전"],
    ["둑 너머로","낮은 땅에서 물을 퍼내요","둑 안의 물이 바깥보다 낮으면 저절로 빠지지 않아요. 풍차로 물을 초당 <b>2 L</b>씩 들어 올려 봐요.",
     S=>slider(S,"minutes","펌프를 돌린 시간",1,25,1,"분"),S=>`2 × 60 × ${S.minutes}로 <b>${num(pump(S))} L</b>를 퍼냈어요.`,
     "네덜란드에서는 여러 풍차가 물을 계단처럼 차례로 높여 보내기도 했어요.",S=>num(pump(S))+" L"],
    ["전기로","돌아가는 축을 어디에 이을까요?","맷돌 대신 <b>발전기</b>를 물리면 회전 에너지의 일부가 전기 에너지로 바뀌어요.",
     S=>choice(S,"load","살펴볼 곳",["축 끝","전선 끝"]),S=>S.load?"전선을 따라 전기 에너지가 기기에 전달돼요.":"날개와 이어진 축이 발전기 안의 회전자를 돌려요.",
     "오늘날 풍력 발전기가 전기를 만드는 과정은 전력 앱(power)에서 더 알아봐요.",S=>S.load?"전기 사용":"발전"]
  ]);

  const capacity=S=>[2,1.5,.75,0][S.slope],angle=S=>[15,30,45,65][S.slope];
  const screw=lesson("archimedes-screw","물을 감아올리는 나선","비스듬한 관을 돌려 낮은 물을 높은 밭까지 보내요.","두레박 지렛대 아르키메데스 나선 양수",
    {arm:2,turn:0,slope:1,rpm:8,fish:0,reverse:0},(S,label)=>{
      if(!S.step){
        const B=[rod("beam",[-180,154],[S.arm*60,154],{t:14,tone:"sun"}),prism("stand",[[-42,0],[0,154],[42,0]],{tone:"dark"}),
          part("bucket","pail",-180,0,{m:"teal"}),part("bar","weight",S.arm*60,0,{m:"steel",h:96/S.arm})];
        return {B,L:[under(B[2],"물통 8 kg"),under(B[3],"추 "+label)],W:[-180,S.arm*60].map(x=>({p:[[x,0,154],[x,0,30]],tone:"solid"}))};
      }
      return single("ancient2Screw",{angle:angle(S),turn:S.turn,manual:S.step===1,rpm:S.rpm,reverse:S.reverse,fill:capacity(S)/2,fish:S.fish},label);
    },[
    ["두레박","긴 막대 끝에 추를 달아요","시소처럼 양쪽의 <b>무게 × 받침점까지 거리</b>가 같으면 균형이 맞아요. 물통 쪽은 8 kg에 3 m예요.",
     S=>pickN("추 쪽 거리","arm",[1,2,3,4],S.arm," m"),S=>`막대 무게를 빼면 8 × 3 ÷ ${S.arm}로 <b>${24/S.arm} kg</b>의 추가 필요해요.`,
     "물을 비우면 통이 가벼워져요. 다시 물을 뜰 때는 추에 맞서 통을 내려야 해요.",S=>24/S.arm+" kg"],
    ["관 감기","물이 갇힌 골을 따라가요","막대에 관을 용수철처럼 감고 아래 끝을 물에 담가요. <b>나선</b>을 돌리면 물이 고인 낮은 곳이 위로 옮겨 가요.",
     S=>act("turn","¼바퀴 돌리기")+act("reset","처음으로",1),S=>`${S.turn/360}바퀴 돌렸어요. 한 바퀴마다 물주머니가 한 칸 전진해요.`,
     "한 칸은 관을 한 번 감을 때 축을 따라 나아간 거리예요. 관 자체는 위로 밀리지 않아요.",S=>S.turn/360+"바퀴"],
    ["기울기","높이와 양을 함께 견줘요","길이 3 m짜리 나선을 세워 보세요. 끝은 높아지지만 골에 담기는 물은 줄어들 수 있어요.",
     S=>choice(S,"slope","바닥과 이루는 각",["15°","30°","45°"]),S=>`끝은 약 ${(3*sin(angle(S))).toFixed(2)} m 높아져요. 열 바퀴에 <b>${capacity(S)*10} L</b>를 옮겨요.`,
     "각도별 한 바퀴 물의 양은 2, 1.5, 0.75 L로 가정했어요. 실제 값은 관의 굵기와 감은 간격에 달려요.",S=>capacity(S)+" L/바퀴"],
    ["한 바퀴","1분에 몇 통이 찰까요?","출구까지 물이 찬 뒤 한 바퀴마다 <b>1.5 L</b>씩 나와요. 손잡이를 돌리는 빠르기를 바꿔 보세요.",
     S=>slider(S,"rpm","분당 회전 수",2,20,2,"회"),S=>`1.5 × ${S.rpm}로 1분에 ${1.5*S.rpm} L예요. 3 L 통을 <b>${S.rpm/2}개</b> 채워요.`,
     "너무 빨리 돌리면 입구에서 물이 충분히 들어올 시간이 짧아져요.",S=>1.5*S.rpm+" L/분"],
    ["쏟아진 물","골이 사라지면 어떻게 될까요?","나선을 너무 세우면 다음 턱이 물을 붙잡지 못해요. 물길이 아래로 이어지는지 봐요.",
     S=>choice(S,"slope","같은 관 세우기",["15°","30°","45°","65°"]),S=>capacity(S)?"골이 남아 물을 위로 옮길 수 있어요.":"이 모형에선 물이 아래로 도로 흘러요.",
     "물이 쏟아지기 시작하는 각도는 나선마다 달라요. 여기서는 65°에서 물을 못 담는다고 했어요.",S=>capacity(S)?"물 고임":"흘러내림"],
    ["넓은 물길","관 대신 넓은 홈을 써요","기둥 둘레에 나선 날을 붙이고 밑에 홈통을 대도 돼요. 날 사이가 넓어 물과 다른 것도 함께 지나가요.",
     S=>choice(S,"fish","쓰이는 곳",["하수 처리장","물고기 길"]),S=>S.fish?"물고기가 물과 함께 턱을 넘도록 천천히 돌리는 장치도 있어요.":"찌꺼기가 섞인 물을 처리 시설 입구로 올려요.",
     "물고기가 다치지 않게 하려면 날 끝의 틈과 회전 속도를 물고기 크기에 맞춰야 해요.",S=>S.fish?"물고기 이동":"하수 이동"],
    ["거꾸로","이번에는 물이 축을 돌려요","높은 곳에서 물을 부으면 무게로 날을 밀어요. 손잡이에 힘을 주던 때와 에너지가 가는 쪽이 달라요.",
     S=>choice(S,"reverse","힘을 주는 쪽",["손잡이","높은 물"]),S=>S.reverse?"물이 내려가며 축을 돌려요. 발전기를 이을 수 있어요.":"축을 돌려 물의 위치 에너지를 높여요.",
     "물이 떨어지는 높이가 작아도 흐르는 양이 충분하면 이런 방식으로 전기를 얻을 수 있어요.",S=>S.reverse?"물 → 축":"축 → 물"]
  ],{turn:S=>S.turn+=90,reset:S=>S.turn=0});

  const alt=S=>90-Math.abs(37.5-[23.44,0,-23.44][S.season]),shadow=S=>Math.min(2,S.eave*Math.tan(alt(S)*rad));
  const season=S=>choice(S,"season","절기",["하지","춘분","동지"]);
  const hanok=lesson("hanok-eaves","한옥 처마와 햇빛","여름에는 그늘을 만들고 겨울에는 볕을 들여요.","남향 태양 고도 대청 처마 창호지 기와",
    {season:0,eave:.8,north:0,open:0,paper:1,area:40,lift:1},(S,label)=>
      single("ancient2Section",{kind:"roof",reach:S.eave*60,alt:alt(S),light:S.step<3&&!S.north,wind:S.step===3?S.open:undefined,
        paper:S.paper,tiles:S.area/12,lift:S.step<3?0:S.lift*19},label),[
    ["한낮의 해","같은 집인데 해 높이가 달라요","우산 위에서 비가 올 때와 옆에서 들이칠 때를 떠올려요. 해가 지평선과 이루는 각을 <b>태양 고도</b>라고 해요.",
     season,S=>`서울 위도 37.5°에서 남중 고도는 90° − |37.5° − (${[23.44,0,-23.44][S.season]}°)|로 약 <b>${Math.round(alt(S))}°</b>예요.`,
     "괄호 속 값은 해가 지구 적도 위에서 북쪽으로 얼마나 치우쳐 보이는지 나타내요. 남쪽은 음수예요.",S=>Math.round(alt(S))+"°"],
    ["처마 길이","벽에 그늘을 얼마나 드리울까요?","벽 위로 튀어나온 지붕이 <b>처마</b>예요. 남향 벽 2 m 중 위에서부터 그늘진 길이를 재요.",
     S=>season(S)+slider(S,"eave","처마 길이",0,1.6,.1," m"),S=>`길이에 해 높이의 탄젠트를 곱해요. 벽의 <b>${shadow(S).toFixed(2)} m</b>가 그늘이에요.`,
     "평평한 처마 끝이 벽 꼭대기와 같은 높이에 있고 해가 벽 정면에 오는 때로 계산했어요.",S=>pct(shadow(S)/2)+" 그늘"],
    ["집의 방향","겨울 한낮에 볕이 드는 쪽은?","서울에서 해가 가장 높이 뜰 때는 남쪽에 있어요. 동지에 큰 창을 어느 쪽으로 낼까요?",
     S=>choice(S,"north","창이 보는 쪽",["남쪽","북쪽"]),S=>S.north?"해가 집 뒤에 있어 창에 직사광선이 오지 않아요.":"낮은 해가 처마 밑으로 비쳐요.",
     "산이나 이웃집에 가린 곳이라면 남향이어도 볕이 드는 시간이 짧아질 수 있어요.",S=>S.north?"북향":"남향"],
    ["대청 열기","바람이 나갈 곳을 열어요","방 사이 넓은 마루인 <b>대청</b>에 바람이 불어요. 앞쪽은 열어 두고 뒷문을 움직여요.",
     S=>choice(S,"open","뒷문",["닫기","열기"]),S=>S.open?"바람받이와 반대쪽의 압력 차로 공기가 통과해요.":"출구가 막혀 맞바람이 통하기 어려워요.",
     "바람이 피부에 닿으면 땀이 더 잘 마르면서 몸에서 열을 가져가요.",S=>S.open?"맞통풍":"출구 막힘"],
    ["벽과 창","닫힌 틈으로 빛이 들어와요","두꺼운 흙벽은 낮에 열을 머금었다가 천천히 내놔요. 얇은 <b>창호지</b>는 햇빛 일부를 흩어 보내요.",
     S=>choice(S,"paper","살펴볼 재료",["흙벽","창호지"]),S=>S.paper?"종이 섬유에서 빛이 여러 방향으로 퍼져요.":"흙은 빛을 가려요. 벽 안쪽까지 온도가 바뀌는 데도 시간이 걸려요.",
     "창은 빛을 들이지만 얇은 종이 한 겹으로는 겨울철 열 손실을 막기 어려워요.",S=>S.paper?"빛 퍼짐":"빛 차단"],
    ["기와 무게","굽은 지붕을 누가 받칠까요?","휘어진 지붕 위에 기와를 겹쳐 얹어요. 지붕 1 m²마다 기와 15장, 한 장 3 kg으로 잡아요.",
     S=>slider(S,"area","지붕을 따라 잰 넓이",20,60,5," m²"),S=>`${S.area} × 15 × 3으로 <b>${num(S.area*45)} kg</b>이에요. 서까래에서 보와 기둥으로 무게가 전해져요.`,
     "기와의 종류와 겹친 폭에 따라 장수가 달라져요. 흙과 나무 무게는 뺐어요.",S=>num(S.area*45)+" kg"],
    ["들린 귀","모서리에 서서 올려다봐요","지붕 귀퉁이는 벽에서 대각선으로 더 멀리 뻗어요. 끝을 들어 올려 처마 선이 어떻게 이어지는지 보세요.",
     S=>choice(S,"lift","처마 양 끝",["나란히","들어 올리기"]),S=>S.lift?"귀가 위로 들리면서 가운데가 부드럽게 처진 곡선이 보여요.":"귀와 가운데 높이가 같아 가장자리가 곧게 보여요.",
     "귀를 들어 올리는 정도는 집의 크기와 지붕 모양에 따라 달라요.",S=>S.lift?"곡선":"직선"]
  ]);

  const heat=S=>S.kg*.8*20, left=S=>Math.max(0,heat(S)-S.hour*720);
  const ondol=lesson("ondol","온돌","아궁이에서 나온 열이 구들장에 머무는 길을 따라가요.","고래 구들장 아랫목 굴뚝 개자리 비열",
    {fire:1,lanes:3,kg:450,gap:10,draft:1,hour:3,modern:0},(S,label)=>
      single("ancient2Section",{kind:"heat",fire:S.step===5?0:S.fire,lanes:S.lanes,mass:S.kg/20,drop:S.gap/20,
        draft:S.draft,modern:S.modern,remaining:S.step===5?left(S)/heat(S):S.fire/2},label),[
    ["솥과 방","한 불로 두 곳을 데워요","뜨거운 냄비가 받침까지 데우듯 <b>아궁이</b> 불은 솥을 달구고 뜨거운 기체는 방 밑으로 흘러요.",
     S=>choice(S,"fire","아궁이",["식은 상태","작은 불","큰 불"]),S=>S.fire?"솥을 지난 뜨거운 기체가 바닥 돌에도 열을 건네요.":"불을 때기 전이라 새로 들어오는 열이 없어요.",
     "부엌 바닥이 방보다 낮으면 솥 밑에서 방바닥 아래로 길을 내기 좋아요.",S=>["식은 솥","솥과 구들","더 센 불"][S.fire]],
    ["고래 그리기","연기가 지날 길을 그려요","방바닥 밑에 돌을 줄지어 쌓고 그 사이에 길을 내요. 이 길을 <b>고래</b>라고 해요.",
     S=>act("add","한 줄 긋기")+act("clear","지우기",1),S=>S.lanes?`굴뚝까지 ${S.lanes}줄이 이어졌어요. ${S.lanes===3?"세 길에 열이 퍼져요.":"다른 줄에도 길을 내 보세요."}`:"길이 끊겼어요. 아궁이에서 굴뚝까지 이어 보세요.",
     "나란한 길을 펼쳐 그렸어요. 길의 폭과 길이가 다르면 연기가 한쪽으로 몰리기도 해요.",S=>S.lanes+"줄"],
    ["돌이 품은 열","돌을 두껍게 깔아 봐요","고래를 덮은 돌이 <b>구들장</b>이에요. 돌 1 kg을 1℃ 데우는 데 0.8 kJ이 든다고 해 봐요.",
     S=>slider(S,"kg","돌의 질량",150,750,50," kg"),S=>`20℃ 올리려면 ${S.kg} × 0.8 × 20으로 <b>${num(heat(S))} kJ</b>이 필요해요.`,
     "1 kg을 1℃ 높이는 데 드는 열을 비열이라고 해요. 돌의 종류마다 달라요.",S=>num(heat(S))+" kJ"],
    ["아랫목","어느 쪽에 이불을 펼까요?","아궁이에 가까운 <b>아랫목</b>을 먼저 데워요. 기체가 열을 내주며 멀어져 윗목은 덜 뜨거울 수 있어요.",
     S=>slider(S,"gap","두 곳의 온도 차",0,15,1,"℃"),S=>`아랫목이 40℃면 윗목은 40 − ${S.gap} = <b>${40-S.gap}℃</b>예요.`,
     "아랫목에 두꺼운 돌을 놓으면 돌을 데우는 데 열이 많이 들어 표면이 덜 빨리 뜨거워져요.",S=>"윗목 "+(40-S.gap)+"℃"],
    ["굴뚝 밑","연기가 위로 오르는 까닭은?","굴뚝 앞의 움푹한 <b>개자리</b>에는 재가 가라앉기도 해요. 연기를 끌어가는 힘은 굴뚝 안팎의 공기 무게 차에서 생겨요.",
     S=>choice(S,"draft","온도 차가 같을 때",["낮은 굴뚝","높은 굴뚝"]),S=>S.draft?"뜨겁고 가벼운 기체 기둥이 길어져 압력 차가 커져요.":"기체 기둥이 짧아 압력 차가 작아요.",
     "실제 흐름은 고래가 막힌 정도와 바깥바람에도 영향을 받아요.",S=>S.draft?"큰 압력 차":"작은 압력 차"],
    ["불이 꺼진 뒤","언제까지 온기가 남을까요?","돌 450 kg이 20℃ 오르며 품은 열을 시간당 720 kJ씩 내놓는다고 해 봐요.",
     S=>slider(S,"hour","불을 끈 뒤",0,12,1,"시간"),S=>`${num(heat(S))} ÷ 720 = ${heat(S)/720}시간이면 처음 온도로 돌아와요. 남은 열은 <b>${num(left(S))} kJ</b>이에요.`,
     "실제로는 방 안팎의 온도 차가 작아지면 열이 빠져나가는 속도도 느려져요.",S=>num(left(S))+" kJ"],
    ["오늘의 바닥","바닥 밑을 지나는 것이 달라요","넓은 바닥에서 몸으로 열을 전하는 생각은 이어졌어요. 바닥을 데우는 길을 바꿔 봐요.",
     S=>choice(S,"modern","바닥 밑",["고래","온수관"]),S=>S.modern?"따뜻한 물이 관을 돌고 식은 물은 다시 데우러 가요.":"불에서 나온 기체가 고래를 지나 굴뚝으로 나가요.",
     "오늘날 온수로 바닥을 데우는 원리는 냉난방 앱(hvac)에서 더 살펴봐요.",S=>S.modern?"물 순환":"연기 배출"]
  ],{add:S=>S.lanes=Math.min(3,S.lanes+1),clear:S=>S.lanes=0});

  const melt=joules=>joules/334/1000, leak=S=>[3340,1670,1336][S.wrap];
  const ice=lesson("seokbinggo","석빙고","겨울 강에서 뜬 얼음이 한여름까지 남는 비결을 찾아요.","경주 석빙고 단열 왕겨 배수 녹임열",
    {blocks:8,earth:1,vent:1,wrap:0,drain:1,kj:668,days:30},(S,label)=>{
      const i=S.step;
      return single("ancient2Section",{kind:"ice",river:i===0,earth:S.earth,vent:i===2&&S.vent,wrap:S.wrap,drain:S.drain,
        amount:i===0?S.blocks:i===2?0:i===3?12-Math.round(melt(leak(S)*1000)):i===5?12-S.kj/334:i===6?12-S.days/10:12},label);
    },[
    ["겨울 강","강물을 겨울에 저장해요","냉장고가 없던 시절, 겨울 강에서 얼음을 떠서 돌로 만든 창고인 <b>석빙고</b>에 옮겼어요.",
     S=>slider(S,"blocks","한 덩이 20 kg",1,12,1,"개"),S=>`20 × ${S.blocks}로 <b>${20*S.blocks} kg</b>을 옮겼어요. 작게 자르면 나르기 쉽지만 공기에 닿는 면이 늘어요.`,
     "경주 석빙고에는 돌로 쌓은 방과 그 위를 덮은 흙이 지금도 남아 있어요.",S=>20*S.blocks+" kg"],
    ["땅속의 방","흙이 한낮의 더위를 늦춰요","이불을 덮듯 돌방 위에 흙을 덮고 방의 일부를 땅에 묻어요. 바깥 온도가 변해도 안쪽은 천천히 변해요.",
     S=>choice(S,"earth","돌방 둘레",["돌만","흙으로 덮기"]),S=>S.earth?"햇볕은 흙에 먼저 닿아요. 열이 안까지 가는 데 시간이 걸려요.":"드러난 돌이 햇볕을 바로 받아요.",
     "깊은 땅은 낮과 밤의 온도 차가 작아요. 그래도 땅에서 얼음 쪽으로 열이 들어올 수 있어요.",S=>S.earth?"흙 덮개":"드러난 돌"],
    ["지붕 구멍","언제 더운 공기를 뺄까요?","얼음을 들이기 전 추운 날, 방 안이 바깥보다 따뜻해요. 아래 문을 열고 지붕 <b>환기구</b>도 열어 보세요.",
     S=>choice(S,"vent","환기구",["닫기","열기"]),S=>S.vent?"따뜻한 공기가 위로 나가고 아래로 찬 공기가 들어와요.":"위로 빠지는 길이 막혀 있어요.",
     "바깥이 더운 때는 공기를 바꾸면 오히려 열이 들어올 수 있어요.",S=>S.vent?"위로 배출":"닫힘"],
    ["얼음 감싸기","볏짚 사이에 무엇이 들었나요?","볏짚이나 벼 껍질인 <b>왕겨</b> 틈에는 공기가 갇혀요. 공기가 잘 움직이지 않으면 열도 더디게 건너요.",
     S=>choice(S,"wrap","덮개",["없음","볏짚","왕겨"]),S=>`하루에 ${num(leak(S))} kJ이 들어오면 0℃ 얼음이 <b>${num(melt(leak(S)*1000))} kg</b> 녹아요.`,
     "덮개마다 들어오는 열은 비교용 가정이에요. 두께와 젖은 정도에 따라 결과가 바뀌어요.",S=>num(melt(leak(S)*1000))+" kg/일"],
    ["바닥 물길","녹은 물은 어디로 갈까요?","돌방 바닥을 한쪽으로 낮추고 <b>배수로</b>를 내요. 물이 고이면 밑에 깐 짚까지 젖어요.",
     S=>choice(S,"drain","물길 끝",["막기","트기"]),S=>S.drain?"낮은 쪽으로 물이 빠져요.":"물이 고여 짚 사이의 공기를 밀어내요.",
     "물은 가만히 있는 공기보다 열을 잘 전해요. 젖은 짚은 열을 막는 힘이 줄어요.",S=>S.drain?"배수":"고인 물"],
    ["녹임열","온도가 같은데도 열이 들어요","0℃ 얼음 1 g을 0℃ 물로 바꾸는 데 약 <b>334 J</b>이 필요해요. 이 열을 녹임열이라고 해요.",
     S=>slider(S,"kj","얼음에 들어온 열",334,3340,334," kJ"),S=>`${num(S.kj*1000)} J ÷ 334로 <b>${num(melt(S.kj*1000)*1000)} g</b>이 녹아요.`,
     "얼음과 물이 함께 있을 때 들어온 열이 녹이는 데만 쓰인다고 봤어요. 1 kJ은 1,000 J이에요.",S=>num(melt(S.kj*1000))+" kg"],
    ["여름 나눔","녹을 몫을 빼고 나눠요","얼음 1,200 kg에서 매일 10 kg씩 녹는다고 해요. 남은 얼음을 열 곳에 똑같이 나눠 볼까요?",
     S=>slider(S,"days","보관 기간",10,120,10,"일"),S=>`남은 ${num(1200-10*S.days)} kg을 10으로 나눠 한 곳에 <b>${120-S.days} kg</b>씩 줄 수 있어요.`,
     "창고 문을 여는 횟수와 운반 중 녹는 양도 따져야 해요. 여기서는 창고 안에서 녹은 양만 뺐어요.",S=>(120-S.days)+" kg씩"]
  ]);
  return [windmill,screw,hanok,ondol,ice];
})();
