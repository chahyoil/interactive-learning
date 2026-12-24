"use strict";

const [PROPPITCH, PROPTHRUST, CAVIT, RUDDER, SUBPRESS, SUBBALLAST]=(()=>{
  const many=(n,f)=>seq(n,f).join(""), blue="#319bcc", ink="#203855", gold="#ffb833";
  const dot=(a,b,r,c)=>`<circle cx="${a}" cy="${b}" r="${r}" style="fill:${c}"/>`;
  SIZE.ship3Rotor=[100,180,180];
  ART.ship3Rotor=(w,d,h,o)=>{
    const [a,b]=P(w*.7,d/2,h/2), r=d/2;
    const wheel=rev=>`<g transform="translate(${a-(rev?54:0)} ${b-(rev?31:0)}) matrix(.866 -.5 0 1 0 0) scale(${r/100})">
      ${o.ring?'<circle r="99" style="fill:none;stroke:#52677f;stroke-width:12"/>':""}
      <g>${calm.matches?"":`<animateTransform attributeName="transform" type="rotate" from="0" to="${rev?-360:360}" dur="${6/o.rate}s" repeatCount="indefinite"/>`}
      ${many(o.count,i=>`<g transform="rotate(${360*i/o.count}) scale(${o.width} 1)">
      <path d="M-9 0 Q-44 -64 -14 -85 C15 -105 46 -69 31 -43 Q9 -22 9 0Z" style="fill:${rev?"#86ccd4":gold}"/>
      <path class="n" d="M0 -6 Q-15 -51 12 -85 Q45 -65 29 -44Z" style="fill:#fff;opacity:.48"/>
      ${many(o.pits||0,j=>dot(6+j%3*6,-48-j*4,2,ink))}</g>`)}</g>
      ${dot(0,0,19,ink)+dot(0,0,11,"#dfedf5")}</g>`;
    return line([[0,d/2,h/2],[w*.7,d/2,h/2]],ink,20)+(o.twin?wheel(true):"")+wheel(false)+
      many(o.foam||0,i=>dot(a+r*.54+i*6,b-r*.7+Math.sin(i*4)*14,3+i%5,"#d7f6ff"));
  };

  SIZE.ship3Boat=[160,64,66];
  ART.ship3Boat=(w,d,h,o)=>{
    const project=([u,v,t])=>[w/2+u*Math.cos(o.dir)-v*Math.sin(o.dir),d/2+v*Math.cos(o.dir)+u*Math.sin(o.dir),t];
    const face=(arr,c)=>pg(arr.map(project),c);
    const rim=[[-80,0],[-48,-29],[68,-29],[68,29],[-48,29]];
    const layer=(arr,z)=>arr.map(q=>[...q,z]);
    const end=[68+42*Math.cos(o.helm),42*Math.sin(o.helm)];
    const cabin=[[-26,-17],[22,-17],[22,17],[-26,17]];
    return face([[68,0,2],[...end,2],[...end,26],[68,0,26]],gold)+
      many(5,i=>{const j=(i+1)%5;return face([...layer([rim[i],rim[j]],26),...layer([rim[j],rim[i]],5)],i%2?ink:"#456387")})+
      face(layer(rim,26),"#a8dcdf")+many(4,i=>{
        const edge=[cabin[i],cabin[(i+1)%4]];
        const band=(z,t,c)=>face([...layer(edge,z),...layer(edge,t).reverse()],c);
        return band(26,53,"#ebf3fa")+band(38,48,ink);
      })+face(layer(cabin,53),gold)+cyl(w/2,d/2,53,7,13,MAT.navy);
  };

  SIZE.ship3Sub=[300,88,134];
  ART.ship3Sub=(w,d,h,o)=>{
    const [a,b]=P(w/2,d/2,51);
    const tank=(u,f)=>`<rect x="${u}" y="-22" width="72" height="44" rx="6" style="fill:#ecfbff"/>
      <rect class="n" x="${u+2}" y="${20-40*f}" width="68" height="${40*f}" style="fill:${blue}"/>`;
    return `<g transform="translate(${a} ${b}) rotate(${19+o.tilt})">
      <path d="M-44 -31L-31 -68H10L21 -30Z" style="fill:${ink}"/>
      <path d="M-18 -67V-82H-32" style="fill:none;stroke:${ink};stroke-width:8"/>
      <path d="M85 0L133 -41V41Z" style="fill:${ink}"/>
      <ellipse cx="147" cy="0" rx="7" ry="26" style="fill:${gold}"/>
      <path d="M-90 -46 H25 Q83 -43 142 0 Q83 43 25 46 H-90 A46 46 0 0 1 -90 -46Z" style="fill:${gold}"/>
      <path class="n" d="M-132 19 Q-103 33 101 20 Q58 49 -90 45 Q-120 45 -132 19" style="fill:#d97722"/>
      <path class="n" d="M-95 -33 H38" style="stroke:white;stroke-width:6;opacity:.7"/>
      ${o.fill==null?many(3,i=>dot(-86+i*52,0,i?15:o.port+5,ink)+dot(-86+i*52,0,i?10:o.port,"#a7ecff")):tank(-100,o.fill)+tank(-16,o.aft)}
      </g>`;
  };

  const slide=(s,k,t,l,h,u,j=1)=>range(t,k,s[k],l,h,j,s[k]+u,l+u,h+u);
  const choose=(s,k,t,...a)=>picks(t,k,a,s[k]);
  const arrow=(p,tone="acc",dur)=>({p,tone,arrow:1,flow:dur?go2(dur,tone):null});
  const fixed=v=>Number(v.toFixed(2)).toLocaleString("ko-KR");
  // 한 단계의 수치와 그림을 같은 계산에서 꺼내요.
  function lesson(id,title,sub,key,defaults,rows,acts={}){
    const steps=rows.map(([n,h,b,r,run])=>({
      n,h,b:"<p>"+b+"</p>",r,k:"직접 해보기",
      c:s=>{const [,ui,note]=run(s);return ctl(ui)+"<p>"+note+"</p>"},
      scene:s=>run(s)[3]
    }));
    return {id,title,sub,key,legend:SIM+" 예시 값은 배마다 달라요.",init:()=>({step:0,...defaults}),
      enter:s=>Object.assign(s,defaults),acts,steps,goals:[0,2,4,6].map(i=>[steps[i].n,i]),
      hud:s=>rows[s.step][4](s)[0].map(([t,v],i)=>[t,v,i])};
  }
  function rotor(label,rate=3,jet=1,opt={}){
    const d=opt.d||180, cx=opt.twin?-34:-88;
    const wheel=part("ship3Rotor","wheel",cx,0,{rate,width:1,count:4,h:d,...opt});
    const end=100+jet*90;
    return {B:[wheel],L:[above(wheel,label,{dy:-50}),{id:"out",x:end,y:0,z:d/2,dy:65,text:opt.out||"물의 흐름"}],
      W:seq(3,i=>arrow([[cx+42,(i-1)*38,d/2],[end,(i-1)*38,d/2]],"acc",2/jet)),
      V:[[-240,0,210],[300,0,0]]};
  }
  function compareBars(a,b,unit,scale){
    const bars=[a,b].map((v,i)=>part("bar","metric"+i,90+140*i,0,{w:65,d:70,h:v*scale,m:i?"sun":"acc",grow:1}));
    const wheel=part("ship3Rotor","wheel",-160,0,{rate:3,count:4,width:1});
    return {B:[wheel,...bars],L:[above(bars[0],a+unit),under(bars[1],b+unit)],
      W:[{...link(wheel,bars[0],{z:25}),flow:go2()}],V:[[230,0,210]]};
  }
  const pitch=lesson("propeller-pitch","프로펠러 피치와 슬립","한 바퀴 돌면 얼마나 갈까요?","나사 회전수 지름 날개",
    {pitch:2,rate:3,speed:5,count:4,size:2,kind:0},[
    ["나사 한 바퀴","나사처럼 앞으로 파고들어요","나무에 나사를 한 바퀴 돌려 넣어 보세요. 프로펠러도 미끄러지지 않는다면 한 바퀴에 <b>피치</b>만큼 나아가요.","그림은 회전을 느리게 보여 줘요. 날개가 기울어진 정도로 피치를 바꿀 수 있어요.",s=>[
      [["한 바퀴",s.pitch+" m"]],slide(s,"pitch","피치",1,4," m"),"세 바퀴를 돌면 이론상 "+3*s.pitch+" m를 가요.",rotor("피치 "+s.pitch+" m",2,s.pitch/2,{width:1.3-.15*s.pitch})]],
    ["초당 거리","회전수를 곱해 봐요","자전거 바퀴가 빨리 돌수록 같은 시간에 더 멀리 가죠. 피치 2 m에 1초 동안 도는 횟수를 곱해요.","분당 회전수로 적힌 값은 60으로 나눠야 초당 회전수가 돼요.",s=>[
      [["이론 속도",2*s.rate+" m/s"]],slide(s,"rate","초당 회전수",1,6,"회"),`2 × ${s.rate} = <b>${2*s.rate} m/s</b>예요. 분당 ${60*s.rate}회 돌아요.`,rotor("초당 "+s.rate+"회",s.rate,s.rate/3)]],
    ["미끄러짐","물은 나무처럼 단단하지 않아요","이론 속도는 초당 6 m인데 물이 뒤로 밀려요. 이론 속도에서 모자란 몫을 <b>슬립</b>이라고 해요.","여기서는 물살이 없는 곳에서 잰 배 속도로 겉보기 슬립을 구해요.",s=>{
      const loss=pct(1-s.speed/6);return [[["슬립",loss]],slide(s,"speed","실제 속도",3,6," m/s"),`1 − ${s.speed} ÷ 6 ≈ <b>${loss}</b>예요. 왼쪽 막대는 이론 거리예요. 10초 뒤에는 ${60-10*s.speed} m 차이가 나요.`,compareBars(60,10*s.speed," m",3)]}],
    ["힘과 속도","같은 일로 멀리 밀려면","같은 힘으로 페달을 밟을 때 높은 기어는 멀리 가지만 오르막에서 힘들어요. 한 바퀴에 하는 일을 12 kJ로 고정해요.","손실 없는 나사 모형이에요. 실제 추력은 물의 흐름과 엔진이 낼 수 있는 힘에도 달렸어요.",s=>[
      [["미는 힘",12/s.pitch+" kN"]],slide(s,"pitch","피치",1,4," m"),`일을 거리로 나누면 12 ÷ ${s.pitch} = ${12/s.pitch} kN이에요.`,rotor("한 바퀴 12 kJ",3,2/s.pitch,{width:1.3-.15*s.pitch,out:12/s.pitch+" kN"})]],
    ["날개 수","한 번에 몇 장이 나눠 맡을까요?","여럿이 짐을 나르듯 날개가 힘을 나눠 내요. 총 24 kN을 똑같이 나눠 보세요.","날개를 늘리면 한 장의 부담은 줄지만 물과 맞닿는 넓이가 커져 마찰이 늘 수 있어요.",s=>[
      [["한 장당",24/s.count+" kN"]],pickN("날개 수","count",[3,4,6],s.count,"장"),`24 ÷ ${s.count} = ${24/s.count} kN이에요.`,rotor(s.count+"장",3,1,{count:s.count,width:4/s.count})]],
    ["지름","날개가 훑는 원을 넓혀요","컴퍼스를 벌리듯 날개 끝을 멀리 뻗어 보세요. 한 바퀴 돌 때 훑는 원의 넓이는 반지름의 제곱에 비례해요.","지름을 키우려면 배 밑바닥과 날개 끝 사이에 물이 지날 틈도 남겨야 해요.",s=>[
      [["원 넓이",fixed(Math.PI*s.size**2/4)+" m²"]],slide(s,"size","지름",1,3," m"),`반지름은 ${s.size/2} m예요. 지름이 두 배면 넓이는 네 배예요.`,rotor("지름 "+s.size+" m",2,1,{d:80*s.size})]],
    ["배에 맞추기","끌 힘과 빠르기 중 골라요","두 배가 초당 3회 돌아요. 작은 피치는 힘을 내기 쉽고 큰 피치는 한 번에 멀리 가기 좋아요.","배에 맞는 피치를 고를 때는 짐을 실어도 엔진이 목표 회전수에 닿는지 시험해요.",s=>{
      const p=s.kind?3:1;return [[["이론 속도",3*p+" m/s"]],choose(s,"kind","어떤 배인가요?","예인선","쾌속선"),s.kind?"빠르게 달리도록 피치 3 m를 골랐어요.":"무거운 배를 끌도록 피치 1 m를 골랐어요.",rotor("피치 "+p+" m",3,p/2,{count:s.kind?3:5,width:s.kind?1.2:.8})]}]
  ]);
  const thrust=lesson("propeller-thrust","추력과 효율","같은 힘을 더 적은 동력으로 낼 수 있을까요?","운동량 반류 덕트 이중 반전",
    {mass:4,dv:2,size:2,rate:3,wake:1,big:0,kind:0},[
    ["반대 방향","물을 뒤로 보내면 배가 나아가요","노로 물을 뒤로 밀면 물이 노를 앞으로 밀어요. 프로펠러가 이렇게 받는 힘이 <b>추력</b>이에요.","질량에 속도를 곱한 값을 운동량이라고 해요. 1초 동안 물의 운동량이 얼마나 바뀌는지 봐요.",s=>{
      const g=rotor("배가 받는 힘",s.mass,1,{out:"물"});g.W.push(arrow([[-120,0,90],[-160-s.mass*22,0,90]],"sun"));
      return [[["추력",s.mass*2+" kN"]],slide(s,"mass","1초에 미는 물",1,6," t"),`물의 속도를 초당 2 m씩 더해 내보내면 ${s.mass} × 2 = ${2*s.mass} kN이에요.`,g]}],
    ["속도 차이","들어올 때와 나갈 때를 빼요","배에서 보면 초당 4 m로 물이 들어와요. 매초 4,000 kg을 밀 때 추력은 이 질량에 속도 차이를 곱해 구해요.","물 1 kg의 속도를 1초에 1 m/s만큼 바꾸는 힘이 1 N이에요. 1,000 N은 1 kN이에요.",s=>[
      [["추력",4*s.dv+" kN"]],slide(s,"dv","더해 준 속도",1,5," m/s"),`4,000 × ${s.dv} = ${num(4000*s.dv)} N이에요.`,rotor("입구 4 m/s",s.dv,1+s.dv/5,{out:"출구 "+(4+s.dv)+" m/s"})]],
    ["물줄기 손실","뒤에 남긴 물살도 에너지를 써요","배가 4 m/s로 갈 때 추력에 배 속도를 곱하면 쓸모 있는 동력이 돼요. 물살에 남은 동력은 잃어요.","물의 회전과 마찰은 뺐어요. 이때 효율은 배 속도를 배 속도와 추가 속도 절반의 합으로 나눈 값이에요.",s=>[
      [["이상 효율",pct(8/(8+s.dv))]],slide(s,"dv","더해 준 속도",1,6," m/s"),`초당 4 t을 밀면 왼쪽은 배에 쓴 동력 ${16*s.dv} kW예요. 오른쪽은 물살에 ${2*s.dv**2} kW가 남아요.`,compareBars(16*s.dv,2*s.dv**2," kW",2)]],
    ["크고 느리게","넓게 훑고 천천히 돌려요","같은 추력을 내도록 피치를 조절해요. 지름이 클수록 많은 물을 조금씩 밀 수 있어요.","예시로 추가 속도를 지름의 제곱에 반비례하게 뒀어요. 날개 끝이 너무 빠르면 거품이 생기기 쉬워요.",s=>[
      [["끝 속도",fixed(Math.PI*s.size*s.rate)+" m/s"],["이상 효율",pct(8/(8+8/s.size**2))]],
      slide(s,"size","지름",1,3," m")+slide(s,"rate","초당 회전수",1,5,"회"),"배 속도는 4 m/s예요. 끝 속도는 원둘레에 회전수를 곱해요.",rotor("지름 "+s.size+" m",s.rate,.65+1/s.size,{d:76*s.size})]],
    ["뒤따르는 물","배를 따라오는 물이 있어요","달리는 배가 주변 물을 끌고 가요. 이 물살을 <b>반류</b>라고 해요. 배에서 보면 그만큼 물이 느리게 들어와요.","선체 가까이와 멀리에서 물이 들어오는 속도가 달라 날개가 받는 힘도 위치에 따라 달라져요.",s=>{
      const g=rotor("배 6 m/s",3,1,{out:"유입 "+(6-s.wake)+" m/s"});g.W.push(arrow([[-290,0,90],[-142,0,90]],"sun",8/(6-s.wake)));
      return [[["유입 속도",6-s.wake+" m/s"]],slide(s,"wake","따라오는 물",0,3," m/s"),`6 − ${s.wake} = ${6-s.wake} m/s로 날개에 닿아요.`,g]}],
    ["같은 동력","같은 60 kW로 얼마나 밀까요?","배 속도는 4 m/s예요. 작은 날개는 물에 4 m/s를 더하고 큰 날개는 2 m/s만 더한다고 해요.","추력에 입구와 출구의 평균 속도를 곱하면 이 모형에서 물에 준 동력이 돼요.",s=>{
      const v=s.big?5:6;return [[["추력",60/v+" kN"],["이상 효율",pct(4/v)]],choose(s,"big","프로펠러","작고 빠르게","크고 느리게"),`평균 유속이 ${v} m/s라서 추력은 60 ÷ ${v} = ${60/v} kN이에요.`,rotor("60 kW",s.big?2:5,v/4,{d:s.big?224:120})]}],
    ["두 가지 모양","물살을 다듬는 방법을 골라요","물살이 빙빙 돌면 앞으로 미는 데 쓸 에너지가 새요. 날개를 하나 더 달거나 둘레에 고리를 두르기도 해요.","두 축은 장치가 복잡해지고 고리는 빨리 달릴 때 저항을 늘릴 수 있어요.",s=>[
      [["회전축",s.kind?"1개":"2개"]],choose(s,"kind","구조","이중 반전","덕트"),s.kind?"덕트는 물길을 모아 낮은 속도에서 큰 힘을 내도록 도와요.":"뒤 날개가 반대로 돌며 앞 날개가 남긴 회전 에너지를 일부 되찾아요.",rotor(s.kind?"고리":"반대 회전",2,1,{ring:s.kind,twin:!s.kind})]]
  ]);

  // 날개 끝의 압력 하락을 동압의 일부로 근사해요.
  const cav=lesson("cavitation","프로펠러 뒤 거품","차가운 물에서도 거품이 생길까요?","증기압 캐비테이션 소음 침식",
    {depth:2,rate:5,area:1,phase:0,cycles:3},[
    ["끓는 경계","불 없이도 물이 끓을 수 있어요","산에서 물이 더 낮은 온도에 끓듯 압력이 낮으면 찬물도 수증기로 변해요. 물속 압력에는 공기가 누르는 몫도 있어요.","약 20°C인 물의 증기압은 약 2.3 kPa예요. 압력이 이 값까지 내려가면 수증기 거품이 생길 수 있어요.",s=>{
      const p=101+10*s.depth;return [[["주변 압력",p+" kPa"]],slide(s,"depth","날개 깊이",0,10," m"),`101 + 10 × ${s.depth} = ${p} kPa예요. 증기압까지 ${fixed(p-2.3)} kPa 더 낮아져야 해요.`,rotor(p+" kPa",1,1,{d:150+s.depth*6})]}],
    ["끝 속도","바깥쪽이 더 빨리 지나가요","회전목마 바깥 자리가 더 멀리 돌죠. 지름 2 m인 날개 끝도 한 바퀴에 약 6.28 m를 가요.","날개 한쪽에서 물이 빨라지며 압력이 떨어져요. 이 모형은 압력 하락을 끝 속도의 제곱에 비례하게 잡아요.",s=>[
      [["끝 속도",fixed(2*Math.PI*s.rate)+" m/s"]],slide(s,"rate","초당 회전수",1,6,"회"),`끝에서 축까지 절반인 곳은 ${fixed(Math.PI*s.rate)} m/s예요.`,rotor("지름 2 m",s.rate,s.rate/3)]],
    ...[
      ["거품 시작","압력이 경계에 닿는 순간을 찾아요","날개 근처 압력이 증기압까지 내려가 수증기 거품이 생기는 현상을 <b>캐비테이션</b>이라고 해요.","예시로 압력 하락을 끝 속도(m/s)의 제곱 × 0.125 kPa로 잡고 거품이 생기면 증기압에서 멈춰요.","rate"],
      ["잠긴 깊이","조금 더 깊이 담가 봐요","수면 가까이에서는 위에서 누르는 물이 적어요. 초당 5회로 고정하고 거품이 사라지는 깊이를 찾아보세요.","깊이는 날개에서 살펴보는 지점부터 수면까지의 거리예요. 파도로 수면이 움직여도 압력이 바뀌어요.","depth"],
      ["넓은 날개","같은 힘을 넓게 나눠요","좁은 끈보다 넓은 가방끈이 어깨를 덜 누르죠. 같은 추력을 넓은 날개로 나누면 국소적인 압력 차를 줄일 수 있어요.","여기서는 날개 면적을 두 배로 하면 압력 하락이 절반이 된다고 가정해요. 실제 값은 날개 모양에 따라 달라요.","area"]
    ].map(([n,h,b,r,k])=>[n,h,b,r,s=>{
      const p=101+10*s.depth, drop=.125*(2*Math.PI*s.rate)**2/s.area, low=Math.max(2.3,p-drop), risk=low<=2.3;
      return [[["주변",p+" kPa"],["날개 근처",fixed(low)+" kPa"]],
        k==="rate"?slide(s,k,"초당 회전수",2,6,"회"):k==="depth"?slide(s,k,"깊이",1,9," m"):slide(s,k,"날개 면적",1,2,"배",.25),
        `거품이 없다고 보면 ${fixed(drop)} kPa 내려가요. ${risk?"증기압에 닿아 거품이 생겨요.":"증기압보다 높아요."}`,rotor(risk?"거품 발생":"거품 없음",s.rate,s.rate/4,{foam:risk?14:0,width:s.area*.75})]}]),
    ["거품 붕괴","작은 거품이 표면을 패이게 해요","거품이 압력이 높은 곳으로 옮겨 가면 빠르게 찌그러져요. 날개 바로 옆에서 무너지면 작은 충격이 표면에 닿아요.","이 충격이 반복되면 금속에도 작은 구멍이 생겨요. 이런 손상을 침식이라고 해요.",s=>[
      [["거품",["생김","작아짐","사라짐"][s.phase]]],choose(s,"phase","거품을 따라가요","낮은 압력","압력 회복","반복 뒤"),["날개 옆에서 수증기가 생겨요.","물이 밀려들며 거품이 작아져요.","검은 점은 충격이 남긴 자국이에요."][s.phase],rotor("날개 확대",1,1,{d:230,foam:[14,4,0][s.phase],pits:s.phase===2?6:0})]],
    ["물속 소리","딱딱거리는 소리를 줄여요","빗방울이 지붕을 때리듯 거품이 무너질 때 소리가 나요. 잠수함도 물속 소음을 줄이려고 거품을 줄여요.","회전을 낮추면 필요한 추력이 부족할 수 있어요. 소리와 추력을 함께 재며 날개를 골라요.",s=>{
      const p=Math.max(2.3,121-.125*(2*Math.PI*s.cycles)**2);
      return [[["날개 근처",fixed(p)+" kPa"]],slide(s,"cycles","깊이 2 m에서 초당 회전수",3,6,"회"),p===2.3?"거품이 무너지는 소리가 날 수 있어요.":"이 모형에서는 거품 소음이 생기지 않아요.",rotor(p===2.3?"거품 소음 주의":"증기압 위",s.cycles,s.cycles/4,{foam:p===2.3?16:0})]}]
  ]);
  const rad=a=>a*Math.PI/180;
  function turn(angle,length=260,label="",factor=1){
    const curve=Math.tan(rad(angle))*factor/100;
    const at=t=>curve?[145-Math.sin(t*curve)/curve,-60+(1-Math.cos(t*curve))/curve,0]:[145-t,-60,0];
    const [u,v]=at(length),dir=-length*curve;
    const boat=part("ship3Boat","boat",u,v,{dir,helm:rad(angle)});
    const tail=(a,b)=>[u+a*Math.cos(dir)-b*Math.sin(dir),v+a*Math.sin(dir)+b*Math.cos(dir),12];
    const wake=label==="정지 지점"?[]:[arrow([tail(69,0),tail(120,50*Math.tan(rad(angle))),tail(170,100*Math.tan(rad(angle)))],"sun",factor?1/factor:undefined)];
    return {B:[boat],L:[above(boat,label,{dy:-55})],W:[{p:seq(31,i=>at(length*i/30)),tone:"acc"},
      ...wake],
      V:[[-280,-130,70],[300,160,0]]};
  }
  const rudder=lesson("rudder","키와 방향 바꾸기","배는 왜 한참 지나서야 돌까요?","선회 반지름 관성 타력 정지 거리",
    {angle:20,speed:6,area:2,time:4,jet:0,side:1},[
    ["물길 꺾기","뒤를 밀어 앞을 돌려요","긴 연필 뒤를 옆으로 밀면 앞이 반대로 돌아요. 배 뒤에 달린 판인 <b>키</b>도 물길을 꺾어 배 뒤를 옆으로 밀어요.","뱃머리를 보고 서서 왼쪽이 좌현, 오른쪽이 우현이에요. 노란 물살과 배가 지나온 선을 견줘 보세요.",s=>{
      const t=["좌현","직진","우현"][s.side];return [[["진행 방향",t]],choose(s,"side","앞으로 갈 때","왼쪽","가운데","오른쪽"),s.side===1?"물이 곧게 빠져나가요.":"물이 "+t+" 쪽으로 나가면 배 뒤는 반대쪽으로 밀려요.",turn((1-s.side)*25,210,t)]}],
    ["도는 반경","얼마나 좁게 돌 수 있을까요?","원을 그리며 돌 때 중심까지 거리가 <b>선회 반지름</b>이에요. 같은 거리를 갈 때 키를 더 꺾으면 더 많이 돌아요.","예시로 반지름을 100 m ÷ tan(키 각도)로 잡아요. tan은 각도에 따라 커지는 기울기예요.",s=>{
      const r=100/Math.tan(rad(s.angle));return [[["반지름",num(r)+" m"]],slide(s,"angle","키 각도",5,35,"°",5),`지름은 약 ${num(2*r)} m예요. 폭 400 m 안에 ${2*r<=400?"원이 들어가요.":"원이 안 들어가요."}`,turn(s.angle,260,s.angle+"°")]}],
    ["물의 속도","키를 지나는 물이 빨라지면","손바닥을 물속에서 빠르게 저을수록 힘이 많이 들어요. 같은 각도에서 키를 옆으로 미는 힘은 유속의 제곱에 비례한다고 봐요.","여기서는 옆으로 미는 힘(kN)을 0.25 × 키 넓이(m²) × 유속(m/s)의 제곱으로 잡아요.",s=>[
      [["옆으로 미는 힘",.5*s.speed**2+" kN"]],slide(s,"speed","유속",2,8," m/s"),"키 넓이는 2 m²예요. 유속이 두 배면 힘은 네 배예요.",turn(20,30*s.speed,"5초 동안",s.speed/6)]],
    ["키 넓이","판을 넓히면 더 잘 돌아요","같은 물살에서 넓은 판이 물을 더 많이 받아요. 유속을 6 m/s로 두고 키 넓이만 바꿔 보세요.","그림에서는 옆으로 미는 힘이 두 배면 같은 거리에서 도는 각도도 두 배라고 봐요.",s=>[
      [["옆으로 미는 힘",9*s.area+" kN"]],slide(s,"area","키 넓이",1,4," m²"),`0.25 × ${s.area} × 6² = ${9*s.area} kN이에요.`,turn(20,230,s.area+" m²",s.area/2)]],
    ["늦은 반응","키를 돌려도 곧장 돌지 않아요","달리던 수레처럼 배도 가던 대로 가려는 <b>관성</b>이 있어요. 키를 꺾은 뒤 도는 속도가 차츰 커져요.","처음 8초 동안 도는 속도가 초당 0°에서 4°까지 일정하게 늘어난다고 잡았어요.",s=>[
      [["돈 각도",s.time**2/4+"°"]],slide(s,"time","지난 시간",0,8,"초"),`지금은 1초에 ${s.time/2}°씩 돌아요. 평균은 그 절반이에요.`,turn(20,32*s.time,"지난 시간 "+s.time+"초",s.time*rad(1)*100/(128*Math.tan(rad(20))))]],
    ["뒤 물살","느릴 때도 키에 물을 보내요","배가 천천히 가도 프로펠러 바로 뒤에는 빠른 물살이 생겨요. 그 자리에 키가 있으면 방향을 바꾸기 쉬워져요.","물살을 키에 직접 보내는 배를 가정했어요. 프로펠러와 키의 위치에 따라 효과가 달라져요.",s=>{
      const v=s.jet?4:2;return [[["옆으로 미는 힘",v*v/2+" kN"]],choose(s,"jet","프로펠러 물살","없음","있음"),`키에 닿는 속도가 ${v} m/s라서 물살이 없을 때의 ${v*v/4}배 힘이 나요.`,turn(20,230,v+" m/s",v*v/8)]}],
    ["멈출 거리","속도를 두 배로 높이면","빙판에서 미끄러지듯 배도 멈출 때까지 나아가요. 매초 속도가 0.2 m/s씩 줄면 평균 속도는 처음의 절반이에요.","실제 감속은 엔진과 물의 저항에 따라 달라져요. 여기서는 감속을 시작한 순간부터 재요.",s=>[
      [["멈출 거리",2.5*s.speed**2+" m"]],slide(s,"speed","처음 속도",2,10," m/s"),`평균 ${s.speed/2} m/s로 ${5*s.speed}초를 가요. 속도가 두 배면 거리는 네 배예요.`,turn(0,3*s.speed**2,"정지 지점")]]
  ]);

  const sea=(depth,label,opt={})=>{
    const level=300-depth*1.3;
    const sub=part("ship3Sub","sub",0,0,{tilt:0,port:11,...opt});
    sub.z=level;
    const W=seq(3,i=>({p:seq(33,j=>[-220+j*13,100-j*6,480+i*10+4*Math.sin(j*1.6)]),tone:"acc"}));
    if(opt.fill==null){
      const gap=30+depth*.38;
      for(const sign of [-1,1]) W.push(arrow([[sign*(164+gap),0,level+50],[sign*158,0,level+50]],"acc"));
    }else if(opt.lift) W.push(arrow([[175,0,level+50],[175,0,level+50+opt.lift]],"sun"));
    return {B:[sub],W,L:[under(sub,label,{dy:104}),{id:"top",x:0,y:0,z:505,dy:-22,text:"수면"}],
      V:[[-260,0,500],[260,0,0]]};
  };
  const pressure=d=>1025*9.81*d/1000;
  const press=lesson("sub-pressure","깊이와 수압","바닷속 창 하나를 얼마나 세게 누를까요?","대기압 압력 차 단면 시험 깊이",
    {depth:50,area:4,shape:0,test:150,water:1},[
    ["물 아래로","10 m마다 얼마나 늘까요?","수영장에서 잠수하면 귀가 먹먹해지죠. 위에 쌓인 물이 누르는 <b>수압</b>이 커져서 그래요. 잠수함을 내려 보세요.","1기압은 약 101.3 kPa예요. 수면에서도 공기가 약 1기압으로 눌러요.",s=>{
      const p=pressure(s.depth)/101.3;return [[["바깥 압력",fixed(1+p)+"기압"]],slide(s,"depth","깊이",0,200," m",10),`물 때문에 약 ${fixed(p)}기압 더 눌려요. 10 m마다 약 1기압씩 늘어요.`,sea(s.depth,s.depth+" m")]}],
    ["압력 더하기","물기둥 무게에 공기 몫을 더해요","바깥 압력은 대기압 + 밀도 × 중력 가속도 × 깊이예요. 중력 가속도는 9.81 m/s²로 놓아요.","밀도는 물 1 m³의 질량이에요. 계산한 Pa를 1,000으로 나누면 kPa가 돼요.",s=>{
      const p=pressure(s.depth);return [[["바깥 압력",fixed(101.3+p)+" kPa"]],slide(s,"depth","바닷물 깊이",0,100," m",10),`1,025 × 9.81 × ${s.depth} ÷ 1,000 ≈ ${fixed(p)} kPa에 공기 몫 101.3 kPa를 더해요.`,sea(s.depth,num(p+101.3)+" kPa")]}],
    ["안과 밖","안에서도 공기가 밀어내요","창을 양쪽에서 밀면 두 힘의 차이가 남아요. 안쪽을 1기압으로 유지하면 깊이 50 m에서 물이 누르는 몫만 남아요.","민물은 1 m³에 1,000 kg, 바닷물은 1,025 kg으로 계산해요.",s=>{
      const p=(1000+25*s.water)*9.81*.05;return [[["압력 차",fixed(p)+" kPa"]],choose(s,"water","같은 깊이","민물","바닷물"),`밖의 ${fixed(p+101.3)} kPa에서 안의 101.3 kPa를 빼요.`,sea(50,fixed(p)+" kPa")]}],
    ["창 넓이","큰 창에는 더 큰 힘이 걸려요","손가락 대신 손바닥 전체로 누르듯 같은 압력도 넓은 곳에 걸리면 힘이 커져요. 창에 걸리는 힘은 압력 차 × 넓이예요.","창 중심 깊이는 50 m예요. 넓이 100 cm²는 0.01 m²예요.",s=>{
      const f=pressure(50)*s.area/100;return [[["창에 걸린 힘",fixed(f)+" kN"]],range("창 넓이","area",s.area,1,9,1,s.area*100+" cm²","100 cm²","900 cm²"),`약 503 kPa에 ${s.area/100} m²를 곱해 약 ${fixed(f)} kN이에요.`,sea(50,s.area*100+" cm²",{port:6*Math.sqrt(s.area)})]}],
    ["두 배 깊이","깊이를 두 배로 바꿔 봐요","넓이 1 m²인 평평한 벽을 살펴봐요. 실내 압력이 수면 대기압과 같다면 물 때문에 받는 힘은 깊이에 비례해요.","바깥 압력 자체에는 대기압이 들어 있어서 깊이를 두 배로 해도 정확히 두 배가 되지는 않아요.",s=>[
      [["벽에 걸린 힘",num(pressure(s.depth))+" kN"]],pickN("깊이","depth",[25,50,100,200],s.depth," m"),`25 m에서 받는 힘의 ${s.depth/25}배예요.`,sea(s.depth,s.depth+" m")]],
    ["단면 비교","둥근 껍질은 힘을 나눠 받아요","달걀 껍데기처럼 둥근 벽은 누르는 힘을 둘레로 나눠 받아요. 평평한 벽은 가운데가 안쪽으로 휘기 쉬워요.","같은 재료와 두께를 가정했어요. 실제로는 둥근 벽도 찌그러지지 않도록 안쪽에 뼈대를 대요.",s=>{
      const a=s.shape?[[-90,-90],[90,-90],[90,90],[-90,90]]:circleP().map(([u,v])=>[180*u,180*v]);
      return [[["단면",s.shape?"네모":"원"]],choose(s,"shape","잘라 본 모양","둥근 벽","평평한 벽"),s.shape?"평평한 부분을 받칠 뼈대가 중요해요.":"둘레를 따라 고르게 압축돼요.",{B:[prism("wall",a,{t:45,tone:"acc"}),prism("inside",a.map(([u,v])=>[u*.83,v*.83]),{y:45,t:1,tone:"dark"})],W:seq(4,i=>{const f=r=>[r*Math.cos(i*Math.PI/2),24,r*Math.sin(i*Math.PI/2)];return arrow([f(170),f(96)],"sun")})}]}],
    ["시험 여유","평소보다 더 큰 압력에서 시험해요","평소 100 m까지 내려가는 가상 탐사정을 생각해요. 시험 깊이와 평소 깊이에서 받는 압력 차를 견줘 봐요.","시험 깊이가 곧 견딜 수 있는 한계는 아니에요. 실제 운항 기준은 설계와 검사로 정해요.",s=>[
      [["추가 시험 압력",num(pressure(s.test-100))+" kPa"]],slide(s,"test","시험 깊이",100,200," m",10),`시험 때 안팎 압력 차는 평소 최대치의 ${s.test/100}배예요.`,sea(s.test,"시험 "+s.test+" m")]]
  ]);
  const balance=(mass,volume,rho,front,back=front)=>{
    const diff=volume*rho/1000-mass;
    const state=front!==back?(front>back?"앞이 내려가요":"뒤가 내려가요"):Math.abs(diff)<1e-7?"균형":diff>0?"떠올라요":"가라앉아요";
    return sea(100-Math.sign(Math.round(diff*1000))*45,state,{fill:front,aft:back,tilt:(back-front)*27,lift:Math.sign(Math.round(diff*1000))*95});
  };
  const ballast=lesson("sub-ballast","잠수함의 가라앉고 떠오르기","물속에서 가만히 머무르려면 물을 얼마나 담을까요?","중성 부력 트림 염분 압축",
    {volumeInTank:8,rho:1025,vol:100,salt:1,warm:0,stage:0,bow:7,deep:100},[
    ["물 싣기","빈 병에 물을 담으면 무거워져요","vehicle 앱의 ‘배와 잠수함’에서 본 부력을 이번에는 탱크 물의 양으로 맞춰 봐요. 빈 탱크를 단 잠수함은 90 t이에요.","완전히 잠긴 부피는 100 m³예요. 물이 든 탱크까지 한 덩어리로 보고 바닷물 1 m³를 1.025 t으로 잡아요.",s=>{
      const m=90+1.025*s.volumeInTank;return [[["총질량",fixed(m)+" t"]],slide(s,"volumeInTank","탱크에 넣은 바닷물",0,20," m³",2),`물 ${fixed(m-90)} t이 더해져요. 밀어낸 바닷물은 102.5 t이에요.`,balance(m,100,1025,s.volumeInTank/20)]}],
    ["균형 찾기","잠긴 채로 멈춰 보세요","시소가 수평을 이루듯 무게와 부력이 같아지면 <b>중성 부력</b>이에요. 이번에는 민물에서 탱크를 조절해요.","움직이지 않던 잠수함을 가정해요. 이미 내려가는 중이라면 부력이 무게와 같아져도 바로 멈추지는 않아요.",s=>[
      [["총질량",90+s.volumeInTank+" t"]],slide(s,"volumeInTank","탱크 속 민물",0,20," m³"),s.volumeInTank===10?"밀어낸 물과 같은 100 t이에요. 균형을 찾았어요.":`균형을 맞추려면 ${Math.abs(s.volumeInTank-10)} m³를 더 ${s.volumeInTank<10?"담아요.":"빼요."}`,balance(90+s.volumeInTank,100,1000,s.volumeInTank/20)]],
    ["필요한 양","밀도와 부피로 거꾸로 구해요","밀어낸 물의 질량에서 빈 배 90 t을 빼면 필요한 물의 질량이에요. 다시 밀도로 나누면 물의 부피가 돼요.","탱크에도 바깥과 같은 물을 넣어요. 그림은 계산한 만큼 채운 모습이에요.",s=>{
      const m=s.rho*s.vol/1000, v=(m-90)*1000/s.rho;return [[["필요한 물",fixed(v)+" m³"]],slide(s,"rho","물 밀도",1000,1030," kg/m³",5)+slide(s,"vol","잠긴 부피",95,105," m³"),`밀어낸 물 ${fixed(m)} t에서 90 t을 빼면 약 ${fixed(m-90)} t이 필요해요.`,balance(m,s.vol,s.rho,v/20)]}],
    ["물 바꾸기","짠물과 따뜻한 물을 견줘요","소금이 녹으면 같은 부피의 물이 무거워져요. 보통 바닷물은 따뜻해지면 팽창해 밀도가 낮아져요.","설명용 밀도예요. 탱크를 닫고 총질량 102.5 t, 부피 100 m³를 유지해요.",s=>{
      const rho=1015+s.salt*10-s.warm*3;return [[["밀도",rho+" kg/m³"]],choose(s,"salt","소금기","적게","많이")+choose(s,"warm","수온","10°C","25°C"),`밀어낸 물은 ${rho/10} t이에요. 소금기가 많고 차가울수록 부력이 커져요.`,balance(102.5,100,rho,.61)]}],
    ["공기로 밀기","탱크에서 물을 빼 보세요","뒤집은 컵에 공기를 넣으면 물이 밀려 나와요. 물이 나갈 길을 열고 압축 공기를 넣어 민물 6 t을 내보내세요.","공기 질량은 무시했어요. 실제 장치는 물이 드나드는 구멍과 공기를 조절하는 밸브의 구조가 달라요.",s=>{
      const v=s.stage===2?8:14;return [[["탱크 속 물",v+" t"],["물길",s.stage===1||s.stage===2?"열림":"닫힘"]],act("open","물길 열기")+act("air","공기 넣기")+act("reset","처음으로",1),["지금은 물길이 닫혀 있어요.","물길이 열렸어요. 공기로 물을 밀어 보세요.","총질량이 104 t에서 98 t으로 줄어 떠올라요.","물길이 막혀 물이 못 나가요. 먼저 물길을 열어요."][s.stage],balance(90+v,100,1000,v/20)]}],
    ["앞뒤 균형","물을 옮겨 코를 들어요","시소 양쪽처럼 앞뒤 탱크가 중심에서 같은 거리에 있어요. 앞뒤 기울기인 <b>트림</b>을 물을 옮겨 맞춰 보세요.","양쪽 탱크를 합해 민물 10 t이에요. 다른 짐은 가운데에 있고 그림은 기울기를 과장했어요.",s=>[
      [["뒤 탱크",10-s.bow+" t"]],slide(s,"bow","앞 탱크",0,10," t"),s.bow===5?"앞뒤가 5 t씩이라 수평이에요.":`${s.bow>5?"앞":"뒤"}이 무거워요. 반대쪽으로 ${Math.abs(s.bow-5)} t을 옮겨 보세요.`,balance(100,100,1000,s.bow/10,1-s.bow/10)]],
    ["눌린 부피","깊어지면 부피도 달라져요","스펀지를 누르듯 압력이 선체를 조금 줄일 수 있어요. 물의 밀도가 같으면 밀어내는 부피가 줄어 부력도 작아져요.","100 m마다 0.1 m³씩 줄어드는 가상 선체예요. 실제로는 물의 밀도도 깊이에 따라 달라져요.",s=>{
      const v=100-s.deep/1000;return [[["잠긴 부피",v+" m³"]],slide(s,"deep","깊이",0,200," m",20),`민물에서 처음 균형을 맞췄다면 물 ${s.deep} kg을 빼야 같은 균형이 돼요.`,sea(s.deep,s.deep+" m",{fill:.5,aft:.5,lift:s.deep? -s.deep/2:0})]}]
  ],{open:s=>{if(s.stage!==2)s.stage=1},air:s=>{if(s.stage!==2)s.stage=s.stage===1?2:3},reset:s=>{s.stage=0}});
  return [pitch,thrust,cav,rudder,press,ballast];
})();
