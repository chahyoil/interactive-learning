"use strict";

SIZE.telegraph2Cable=[220,112,112];
ART.telegraph2Cable=(w,d,h,o)=>{
  const ring=(x,r)=>seq(48,i=>[x,d/2+r*Math.cos(i*Math.PI/24),h/2+r*Math.sin(i*Math.PI/24)]);
  let svg="";
  for(let i=o.layers-1;i>=0;i--){
    const r=[16,33,51][i],end=w-i*54,m=[MAT.sun,MAT.teal,MAT.navy][i];
    const a=ring(0,r),b=ring(end,r);
    svg+=pg(a,m[1]);
    for(let j=0;j<48;j++){
      const k=(j+1)%48;
      if(a[j][1]-d/2+a[j][2]-h/2>0)
        svg+=pg([a[j],b[j],b[k],a[k]],a[j][2]>h*.77?m[0]:m[1],NOL);
    }
    svg+=pg(b,m[2]);
    if(i!==1) for(let j=0;j<48;j+=i?2:8){
      const pt=ring(end,i?42:9)[j];
      svg+=pg(ring(end,i?5:4).map(([x,y,z])=>[x,y+pt[1]-d/2,z+pt[2]-h/2]),m[0]);
    }
  }
  return svg;
};

SIZE.telegraph2Voice=[272,64,154];
ART.telegraph2Voice=(w,d,h,o)=>{
  const {amp:a,phase:t,mode}=o, shift=a*Math.sin(t);
  let s=cube(0,0,0,w,d,8,MAT.navy);
  if(mode==="coil"){
    s+=cube(26,22,22,220,20,18,MAT.steel)+cube(26,22,110,220,20,18,MAT.steel);
    [26,218].forEach((x,i)=>{
      s+=cube(x,22,40,28,20,70,MAT.steel);
      const count=i?o.turns:6;
      for(let j=0;j<count;j++) s+=cube(x-6,16,40+j*70/count,40,32,55/count,i?MAT.sun:MAT.acc);
    });
    return s;
  }
  for(let i=0;i<4&&a;i++){
    const x=12+16*i+shift*.25;
    s+=line(seq(13,j=>[x+a*Math.sin(j*Math.PI/12),32,46+j*6]),MAT.teal[2],3);
  }
  s+=cube(82,6,8,12,52,12,MAT.steel)+cube(82,6,138,12,52,12,MAT.steel);
  const plate=seq(25,j=>[88+shift*Math.sin(j*Math.PI/24),32,20+j*118/24]);
  s+=line(plate,MAT.navy[2],9)+line(plate,MAT.sun[0],4);
  if(mode==="carbon"){
    for(let i=0;i<6;i++)for(let j=0;j<5;j++)
      s+=disc(104+i*(23-o.press*1.5),32,39+j*19+(i%2)*5,7,MAT.navy[1]);
    return s+cube(230-o.press*7.5,12,24,12,40,110,MAT.steel);
  }
  if(mode==="ear"){
    s+=cube(119,18,65,128,28,26,MAT.steel);
    for(let i=0;i<9;i++) s+=cube(140+i*10,9,54,8,46,48,a?MAT.acc:MAT.off);
    return s;
  }
  s+=onF(110,18,158,124,32,MAT.white[0]);
  for(let j=0;j<5;j++) s+=line([[112,32,32+j*24],[266,32,32+j*24]],MAT.steel[1],1);
  return s+line(seq(81,j=>[114+j*1.86,32,80+a*3*Math.sin(t-(80-j)*Math.PI/20*(o.freq||1))]),MAT.acc[2],4);
};

SIZE.telegraph2Phone=[112,84,76];
ART.telegraph2Phone=(w,d,h,o)=>{
  let s=cube(0,0,0,w,d,22,mat(o));
  if(o.board){
    s+=cube(0,0,22,w,28,h-22,MAT.card);
    for(let i=0;i<5;i++)for(let j=0;j<o.rows;j++){
      const x=14+i*21,z=34+j*12;
      s+=onF(x-5,z-4,10,8,28,MAT.navy[2]);
      if(j===o.level-1&&i===2)s+=line([[x,28,z],[x,56,z],[18,64,24]],MAT.sun[1],6);
    }
    return s;
  }
  const m=o.st==="off"?MAT.off:MAT.navy;
  s+=cube(12,6,22,22,24,30,m)+cube(78,6,22,22,24,30,m);
  const lift=o.up?19:0;
  s+=line([[9,52,20],[-5,60,40],[14,20,62+lift]],m[2],4)
    +cube(9,8,54+lift,94,20,16,m);
  for(const x of [19,93])s+=cyl(x,18,44+lift,14,21,m);
  if(o.keys){
    for(let i=0;i<12;i++)s+=cube(36+i%3*15,33+Math.floor(i/3)*12,22,11,9,4,MAT.white);
  }else{
    s+=cyl(56,54,22,21,4,MAT.card);
    for(let i=1;i<=10;i++){
      const angle=(i+(o.spin||0))*Math.PI/5;
      s+=disc(56+16*Math.cos(angle),54+16*Math.sin(angle),27,3,i===o.digit?MAT.sun[1]:m[2]);
    }
  }
  return s;
};

const [SEACABLE,PHONEDIAPH,CARBONMIC,OPERATOR,AUTOSWITCH,SWITCHROOM]=(()=>{
  const item=(art,label,opt={})=>[art,label,opt];
  const tel=(label,opt={})=>item("telegraph2Phone",label,opt);
  const rack=(label,level=1,rows=6)=>tel(label,{board:true,h:32+12*rows,level,rows});
  const voice=(label,amp,phase=1,mode="",extra={})=>item("telegraph2Voice",label,{amp,phase,mode,...extra});
  function chain(items,live=true,gap=215){
    const B=items.map(([art,label,opt],i)=>part(art,opt.uid||art+i,(i-(items.length-1)/2)*gap,0,opt));
    return {B,L:B.map((b,i)=>(i%2?above:under)(b,items[i][1])),
      W:B.slice(1).map((b,i)=>link(B[i],b,{flow:live?go2():null,tone:live?"road":"mute"}))};
  }
  const graph=(a,b,la,lb)=>{
    const scale=170/Math.max(1,a,b),B=chart([a,b],{sp:186,w:84,d:82,unit:scale,tone:i=>i?"sun":"acc"});
    return {B,L:[under(B[0],la),under(B[1],lb),above(B[0],String(a)),above(B[1],String(b))]};
  };
  const choose=(label,...opts)=>v=>picks(label,"v",opts,v);
  const slide=(label,min,max,unit="",step=1)=>v=>range(label,"v",v,min,max,step,num(v)+unit,min+unit,max+unit);
  const step=(n,h,b,start,control,answer,scene,hud,r)=>({
    n,h,b:"<p>"+b+"</p>",start,k:control?"직접 해보기":"개념",r,
    c:control?S=>ctl(control(S.v,S))+"<p>"+answer(S.v,S)+"</p>":undefined,
    scene:S=>scene(S.v,S),stats:S=>hud?hud(S.v,S):[[n,h,0]]
  });
  function lesson(id,title,sub,key,legend,steps){
    const reset=S=>Object.assign(S,{v:steps[S.step].start,t:1,count:0});
    return {id,title,sub,key,legend,steps,init:()=>reset({step:0,part:0}),enter:reset,
      goals:[0,2,4,6].map(i=>[steps[i].h,i]),hud:S=>steps[S.step].stats(S),
      acts:{again:S=>{S.count=0},talk:S=>{S.t+=.45},tick:S=>{S.count=(S.count+1)%6},dial:S=>{if(S.count===S.v)S.count=0;if(++S.count>=S.v){S.count=S.v;return false}}},
      changed:(S,k)=>{if(k==="v")S.count=0}};
  }
  const station=name=>item("tower",name);
  const sea=(depth,live=true)=>{
    const a=part("tower","west",-221,0),b=part("tower","east",221,0);
    return {B:[a,b],L:[under(a,"북아메리카"),above(b,"유럽")],
      W:[{p:[[-175,0,0],[175,0,0]],tone:"mute"},
        {p:[[-175,0,0],[-100,0,-depth],[100,0,-depth],[175,0,0]],tone:live?"acc":"bad",flow:live?go2(3):null}],V:[[0,0,-210]]};
  };
  const cable=lesson("sea-cable","바다 밑 전신 케이블","배보다 먼저 소식을 보낼 수 있을까요?","대서양 해저 구타페르카 지연",EX,[
    step("두 대륙","바다 밑에 길을 내요","편지를 실은 배가 대서양 한가운데 있어요. 소식만 먼저 도착할 수 있을까요? 두 대륙의 전신국을 잇는 <b>해저 케이블</b>이 그 꿈을 이뤘어요.",0,null,null,()=>sea(120),()=>[["건너는 바다","대서양",0]]),
    step("세 겹","구리선에 옷을 입혀요","바닷물에도 전류가 통해요. 나무에서 얻은 <b>구타페르카</b>로 구리를 감싸고 그 위에 철선을 둘렀어요.",0,choose("단면 쌓기","구리","덮개 추가","철선 추가"),
      v=>["노란 구리가 신호를 나르는 길이에요.","청록색 덮개가 물로 전류가 새는 걸 막아요.","바깥 철선이 당기는 힘을 견뎌요."][v],
      v=>chain([item("telegraph2Cable",["구리 심","구타페르카","철선 갑옷"][v],{layers:v+1})]),v=>[["겹 수",v+1+"겹",1]],"단면은 역할별로 묶어 그렸어요. 실제로는 섬유를 감기도 했어요."),
    step("바다 깊이","배에서 선을 풀어 내려요","바닥이 깊어지면 배와 바닥 사이에 매달린 선도 길어져요. 배의 속도에 맞춰 선을 얼마나 풀지 조절해야 했어요.",2,slide("가운데 수심",1,5,"km"),
      v=>"수면 아래 "+v+"km까지 내려가요. 경사를 따라갈 여유도 필요해요.",v=>sea(v*40),v=>[["수심",v+"km",0]],"깊이 차이가 보이도록 세로를 늘렸어요."),
    step("첫 연결","1858년의 신호가 멎어요","1858년 대서양을 가로질러 축하 전보가 오갔어요. 하지만 몇 주 만에 선이 제구실을 못 하게 됐어요.",1,choose("때","개통 직후","몇 주 뒤"),
      v=>v?"덮개가 손상되면 구리가 이어져 있어도 신호가 새요.":"바다 건너 전신국까지 신호가 닿아요.",v=>sea(120,!v),v=>[["1858년",v?"통신 중단":"통신 성공",1]]),
    step("다시 도전","큰 배에 긴 선을 실어요","1866년에는 거대한 증기선 <b>그레이트 이스턴호</b>가 케이블을 싣고 아일랜드에서 뉴펀들랜드까지 갔어요. 이번에는 통신이 오래 이어졌어요.",0,null,null,
      ()=>chain([station("아일랜드"),item("telegraph2Cable","새 케이블",{layers:3}),station("뉴펀들랜드")],true,255),()=>[["장기 운용","1866년",1]]),
    step("신호 지연","긴 선에서 점이 번져요","긴 선은 전하를 잠시 모았다 풀어요. 신호 끝이 길게 늘어져 다음 점과 섞이기 쉬워요. 여기서는 1km마다 2ms씩 늦어진다고 정해 봐요.",2000,slide("선 길이",500,5000,"km",500),
      v=>num(v)+" × 2ms = <b>"+ms(v*2)+"</b>예요. 점 사이도 넉넉히 띄워야 해요.",v=>{const s=sea(100);s.W[1].flow=go2(v/500, "sun",1);return s},v=>[["예시 지연",ms(v*2),1]],"길이만 곱한 연습값이에요. 실제 신호의 번짐은 선의 재료와 굵기에도 달려요."),
    step("소식의 속도","몇 주와 몇 분을 견줘요","배가 도착해야 알 수 있던 곡물값을 전보로 먼저 물어볼 수 있게 됐어요. 편지 2주와 짧은 전보 5분을 견줘 보세요.",0,choose("보내는 방법","배편","전보"),
      v=>v?"5분이면 가격을 읽어요. 답장도 그날 보낼 수 있겠죠?":"14일 × 24시간 × 60분은 "+num(14*24*60)+"분이에요.",
      v=>chain([item(v?"tower":"mail",v?"전신국":"편지"),item("clock",v?"5분":"2주",{t:v?5/60:1})],true,260),v=>[["걸린 시간",num(v?5:14*24*60)+"분",1]])
  ]);
  const talk=(v)=>slide("목소리 세기",0,5,"칸")(v)+playBtn("talk","아 하고 말하기",95);
  const sound=(v,S)=>chain([voice("진동판과 전류",3*v,S.t)]);
  const current=(v,S)=>5+.8*v*Math.sin(S.t);
  const ear=(on,t=1)=>voice("수화기",on?12:0,t,"ear");
  const phone=lesson("phone-diaphragm","진동판과 전류","목소리의 오르내림을 선에 담아요.","소리 진동판 벨 그레이 수화기 파동",EX,[
    step("공기","입 앞의 공기가 흔들려요","북을 치면 북 가죽이 앞뒤로 움직이죠. 목에서 성대가 떨릴 때도 공기가 밀렸다가 풀려요. 이 변화가 귀까지 퍼지는 게 <b>소리</b>예요.",0,null,null,
      ()=>chain([item("person","말하는 사람"),ear(true)],true,270),()=>[["떨리는 것","공기",0]]),
    step("얇은 판","목소리로 판을 흔들어요","북 가죽처럼 얇은 <b>진동판</b>을 입 앞에 놓아요. 재생하고 세기를 바꿔 보세요. 청록색 선은 공기의 밀림을 나타내요.",3,talk,
      v=>v?"목소리를 키우면 노란 판이 더 크게 휘어요.":"조용해지니 판이 가운데에 멈춰요.",sound,v=>[["세기",v+"칸",1]],"말소리를 느린 떨림으로 대신했어요. 마이크를 쓰지 않아요."),
    step("전류 곡선","판의 움직임을 선으로 읽어요","<b>송화기</b>는 판의 떨림을 전류 변화로 바꿔요. 그래프 오른쪽 끝이 지금이에요. 가운데 눈금을 5mA로 잡았어요.",4,talk,
      v=>"전류가 "+num1(5-.8*v)+"~"+num1(5+.8*v)+"mA 범위에 있어요. "+(v?"곡선의 높이 차가 소리의 세기를 담아요.":"변화가 없어 곧은 선이에요."),sound,(v,S)=>[["지금 전류",current(v,S).toFixed(1)+"mA",1]]),
    step("듣는 쪽","자석이 판을 당겨요","<b>수화기</b> 안의 코일에 흐르는 전류가 변하면 자석이 판을 당기는 힘도 변해요. 판이 다시 공기를 밀어서 소리가 나요.",3,talk,
      v=>v?"코일 옆 판이 떨리며 귀 쪽으로 소리를 내요.":"당기는 힘이 일정하면 판도 떨리지 않아요.",
      (v,S)=>chain([voice("귀 쪽 진동판",3*v,S.t,"ear")]),v=>[["전류 변화",v?"있음":"없음",0]]),
    step("1876년","목소리를 전한 특허가 나와요","1876년 미국에서 알렉산더 그레이엄 벨이 전화 특허를 받았어요. 엘리샤 그레이도 비슷한 생각을 냈고, 누가 앞섰는지를 두고 논쟁이 있었어요.",0,null,null,
      ()=>chain([item("doc","벨의 특허"),item("person","그레이")],false),()=>[["미국 특허","1876년",0]]),
    step("실 전화","종이컵 바닥도 판이에요","종이컵 두 개의 바닥을 실로 이어요. 한쪽 컵에 대고 말하면 바닥의 떨림이 실을 따라 다른 컵으로 건너가요.",0,choose("실을 걸어 봐요","느슨하게","팽팽하게"),
      v=>v?"실이 당겨져서 반대편 바닥도 잘 떨려요.":"실이 늘어져서 떨림이 잘 전해지지 않아요.",
      v=>{const s=chain([item("bucket","말하는 컵"),item("bucket","듣는 컵")],false,300);s.W=[{p:[[-105,0,10],[0,0,v?10:-90],[105,0,10]],tone:"solid"}];return s},v=>[["전달",v?"잘 돼요":"약해요",1]]),
    step("소리 높이","같은 시간에 몇 번 떨까요?","한 번 오갔다가 돌아오면 한 주기예요. 같은 시간에 더 많이 떨리면 높은 소리로 들려요.",0,choose("높이","낮은음","높은음"),
      v=>"같은 폭에 물결이 "+(v?4:2)+"번 들어가요. 떨림의 크기는 같아요.",
      v=>chain([voice("같은 시간 동안",12,0,"pitch",{freq:v+1})]),v=>[["주기 수",v?4:2,1]],"소리의 높이와 파동은 music에서 더 살펴봐요.")
  ]);
  const resistance=v=>300-40*v;
  const mic=v=>voice("탄소 알갱이",0,0,"carbon",{press:v});
  const coil=n=>voice("입력과 출력 코일",0,0,"coil",{turns:n});
  const carbon=lesson("carbon-mic","탄소 가루 송화기","작은 떨림으로 전지의 힘을 조절해요.","탄소 저항 에디슨 블레이크 유도 코일 변압",SIM,[
    step("작은 소리","멀리 가면 속삭임 같아요","멀리서 들려오는 속삭임처럼 전화 소리도 희미해질 수 있어요. 수화기까지 도착한 전류의 변화가 작으면 판이 조금만 떨려요.",0,choose("도착한 전류의 변화","작게","크게"),
      v=>v?"자석의 힘이 크게 달라져 판이 많이 움직여요.":"판이 공기를 조금 밀어 소리가 작아요.",v=>chain([voice("판의 움직임",v?15:3,1,"ear")]),v=>[["떨림",v?"큼":"작음",1]]),
    step("탄소 가루","눌러서 전류를 바꿔요","손을 꽉 잡듯 탄소 알갱이를 누르면 서로 더 잘 닿아요. 전류를 방해하는 <b>저항</b>이 줄어요. 예시 전압은 3V예요.",2,slide("누르는 힘",0,5,"칸"),
      v=>"3V ÷ "+resistance(v)+"Ω = <b>"+num1(3000/resistance(v))+"mA</b>예요. 말을 하면 판이 가루를 눌렀다 놓아요.",v=>chain([mic(v)]),v=>[["예시 저항",resistance(v)+"Ω",0],["전류",num1(3000/resistance(v))+"mA",1]],"힘 한 칸마다 저항이 40Ω씩 줄어든다고 놓은 모형이에요."),
    step("접촉점","탄소를 어디에 댈까요?","에디슨은 탄소를 눌러 전류를 조절하는 송화기를 개발했어요. 블레이크의 송화기에는 백금과 탄소가 맞닿는 곳이 있었어요.",0,null,null,
      ()=>chain([item("person","에디슨"),item("person","블레이크")],false,195),()=>[["공통점","접촉 저항",0]],"초기 송화기마다 탄소의 모양과 접촉 방식이 달랐어요."),
    step("감은 수","두 코일로 전압을 바꿔요","한 코일의 전류가 변하면 옆 코일에 전압이 생겨요. 손실이 없는 <b>변압기</b>에서 입력은 6번 감고 신호 전압을 2V로 해요.",12,slide("출력 코일",3,18,"번",3),
      v=>v+" ÷ 6 = "+v/6+"배예요. 출력은 2V × "+v/6+" = <b>"+v/3+"V</b>예요.",v=>chain([coil(v)]),v=>[["전압 비",v/6+"배",1]],"일정한 직류만 흘리면 옆 코일에 전압이 계속 생기지는 않아요."),
    step("먼 길","전화선에 맞춰 보내요","저항이 큰 긴 선에 신호를 보내려면 송화기와 선 사이에 코일을 넣어 전압을 맞춰요. 선 입구와 끝의 신호를 견줘 봐요.",0,choose("전압 비","1배","2배","3배"),
      v=>"도착 전압이 절반이라면 "+(v+1)*2+"V를 보내 "+(v+1)+"V가 남아요.",v=>graph(2*(v+1),v+1,"입구 V","끝 V"),v=>[["도착",(v+1)+"V",1]],"같은 비율로 약해지는 예예요. 전압을 높여도 변압기가 에너지를 만들어 내지는 않아요."),
    step("오랜 쓰임","말이 전지의 힘을 조절해요","수도꼭지를 조금 돌려 물줄기를 바꾸듯, 작은 떨림으로 전지에서 오는 전류를 바꿔요. 구조도 단순해서 탄소 송화기는 백 년 넘게 쓰였어요.",1,choose("전지 연결","빼기","넣기"),
      v=>v?"탄소의 저항이 바뀌면 전류도 달라져요.":"가루를 눌러도 전류를 흘릴 전지가 없어요.",v=>chain([item("breaker","전원",{open:v?0:1,st:v?"ok":"off"}),mic(3)],!!v,290),v=>[["전지",v?"연결":"분리",1]]),
    step("조립","수화기의 빈자리를 채워요","선 끝에 코일을 잇고 그 앞에 철판을 놓아요. 전류가 바뀔 때 귀 앞 공기를 흔드는 부품은 무엇일까요?",0,choose("조립 순서","선만","코일 잇기","판 붙이기"),
      v=>["선을 감아 자석을 만들어 보세요.","자기장은 변하지만 공기를 밀 판이 없어요.","판이 떨려 소리가 나요."][v],
      v=>chain(v===0?[item("breaker","선 끝")]:v===1?[coil(6)]:[ear(true)]),v=>[["조립",v+"/2",1]])
  ]);
  const pairs=n=>n*(n-1)/2;
  function network(n,central){
    const B=seq(n,i=>{
      const t=i*2*Math.PI/n+0.3;
      return part("telegraph2Phone","home"+i,255*Math.cos(t),215*Math.sin(t),{m:i?"navy":"acc"});
    }),W=[];
    const wire=(a,b)=>W.push({p:[a,b].map(q=>[q.x+q.w/2,q.y+q.d/2,4]),tone:"solid"});
    if(central){
      const hub=part("telegraph2Phone","board",0,0,{board:true,rows:5,h:100});
      B.forEach(a=>wire(a,hub));B.push(hub);
    }else B.forEach((a,i)=>B.slice(i+1).forEach(b=>wire(a,b)));
    return {B,W,L:[]};
  }
  const operator=lesson("operator","전화 교환원","한 집에 선 하나만 들어가도 될까요?","전화 교환대 교환원 직통 번호 대한제국",SIM,[
    step("두 집","옆집과 줄 하나를 나눠요","두 컵을 실 하나로 잇듯 두 집 사이에 전화 회선을 하나 놓아 봐요. <b>회선</b>은 통화에 쓰는 길을 세는 단위예요.",0,choose("두 집 사이","떼기","연결"),
      v=>v?"한 회선으로 두 사람이 말을 주고받아요.":"두 집을 잇는 길이 아직 없어요.",v=>{const s=chain([tel("우리 집",{up:v}),tel("옆집",{up:v})],!!v,300);if(!v)s.W=[];return s},v=>[["회선",v+"개",1]]),
    step("직통선","집마다 서로 이으면 몇 개죠?","집마다 자기 집을 빼고 나머지 집까지 선을 이어요. 양 끝 집에서 같은 선을 두 번 세니까 합계를 2로 나눠요.",6,slide("전화기",2,10,"대"),
      v=>v+" × "+(v-1)+" ÷ 2 = <b>"+pairs(v)+"개</b>예요.",v=>network(v,false),v=>[["직통선",pairs(v)+"개",1]]),
    step("교환대","빵집에 전화를 걸어 봐요","집마다 한 줄씩 가운데 <b>교환대</b>까지 이어요. 교환원이 우리 집 선의 플러그를 어느 구멍에 꽂아야 할까요?",0,choose("플러그","빼기","1번 약국","2번 빵집"),
      v=>["빵집 번호를 찾아보세요.","약국에 닿았어요. 플러그를 옮겨 볼까요?","빵집과 이어졌어요. 빵을 예약할 수 있겠네요."][v],
      v=>{const s=chain([tel("우리 집",{up:1}),rack("교환대",v),tel(v===1?"약국":"빵집",{st:v?"ok":"off",up:!!v})]);if(!v)s.W.pop();return s},v=>[["꽂은 곳",v?v+"번":"없음",1]]),
    step("교환원","받고 잇고 다시 빼요","교환원은 표시등을 보고 누가 불렀는지 알아냈어요. 상대에게 벨을 울려 주고 통화가 끝나면 다른 사람이 쓰도록 선을 뺐어요.",0,choose("순서","요청","통화","종료"),
      v=>["어디로 걸지 물어봐요.","두 사람을 잇고 통화에서 빠져요.","플러그를 빼면 자리가 비어요."][v],
      v=>chain([item("person","교환원"),rack("교환대",v===1?4:0),tel("상대",{up:v===1,st:v===1?"busy":"off"})],v===1),v=>[["상태",["접수","연결","빈자리"][v],1]]),
    step("선 절약","가운데로 모으면 얼마나 줄죠?","교환대 안의 짧은 연결선은 빼고 바깥 회선만 세어 봐요. 전화기가 늘 때 어느 쪽이 더 빨리 늘까요?",10,slide("전화기",3,30,"대"),
      v=>"직통 "+pairs(v)+"개에서 교환대 방식 "+v+"개로 바꾸면 "+(pairs(v)-v)+"개를 아껴요.",v=>graph(pairs(v),v,"직통","교환대"),v=>[["절약",pairs(v)-v+"개",1]]),
    step("전화번호","동명이인을 어떻게 찾죠?","같은 이름의 가게가 여럿이면 이름만 듣고 잇기 어려워요. 교환국마다 선에 <b>전화번호</b>를 붙이면 같은 번호도 지역으로 구별해요.",0,choose("같은 3번","강가 마을","산골 마을"),
      v=>v?"산골 교환대의 3번은 여관이에요.":"강가 교환대의 3번은 나루터예요.",v=>chain([rack(v?"산골":"강가",3),tel(v?"여관":"나루터",{m:v?"sun":"acc"})]),v=>[["지역 안 번호","3번",0]],"마을과 번호는 예로 지었어요."),
    step("한국 전화","궁궐 밖으로 전화가 퍼져요","한국에서는 1896년 무렵 궁궐과 관청을 잇는 전화가 쓰였어요. 1902년에는 한성과 인천 사이에 일반인이 이용할 수 있는 전화가 열렸어요.",0,null,null,
      ()=>chain([station("한성"),rack("교환대"),station("인천")]),()=>[["일반 이용","1902년",0]])
  ]);
  const dial=(v,S)=>pickN("돌릴 숫자","v",[1,3,5,8,10],v,"").replace(">10</button>",">0</button>")+playBtn("dial","돌리기",360)+act("again","처음",true);
  const auto=lesson("auto-switch","자동 교환기","번호를 돌리면 기계가 길을 찾아요.","스트로저 다이얼 펄스 자동 교환기 번호",SIM,[
    step("자동 연결","사람 대신 기계가 꽂아요","비밀 이야기를 할 때 중간에서 누군가 들을까 걱정되겠죠? 스트로저는 1891년 사람이 선을 꽂지 않아도 되는 <b>자동 교환기</b> 특허를 받았어요.",0,null,null,
      ()=>chain([tel("거는 쪽"),rack("자동 교환기",2),tel("받는 쪽")]),()=>[["특허","1891년",0]]),
    step("다이얼","돌아올 때 딸깍을 세요","손가락으로 번호판을 돌렸다 놓으면 돌아오면서 전류를 짧게 끊어요. 이 신호 하나를 <b>펄스</b>라고 해요.",3,dial,
      (v,S)=>S.count===v?"선택한 숫자만큼 끊겼어요. 옛 다이얼의 0은 열 번이에요.":"목표 "+v+"번 중 "+S.count+"번 끊겼어요.",
      (v,S)=>chain([tel("숫자 "+v%10,{digit:v,spin:S.count-v}),rack(S.count+"번",S.count,8)],S.count>0,260),(v,S)=>[["딸깍",S.count+"번",1]]),
    step("한 칸씩","5층 단자까지 올라가요","계단을 오르듯 펄스 하나마다 스위치의 금속 팔이 한 칸 올라가요. 5번 선에 닿도록 직접 눌러 보세요.",0,()=>act("tick","한 칸 올리기")+act("again","내리기",true),
      (v,S)=>S.count===5?"5번에 닿았어요. 한 번 더 누르면 처음으로 돌아가요.":(5-S.count)+"번 더 누르면 돼요.",
      (v,S)=>chain([rack(S.count+"층",S.count,5),tel("5번",{up:S.count===5,st:S.count===5?"ok":"off"})],S.count===5,255),(v,S)=>[["현재 위치",S.count+"층",1]],"실제 장치에는 위로 올라간 뒤 옆으로 돌아 단자를 고르는 방식도 있었어요."),
    step("자릿수","한 자리 더 붙이면 몇 배죠?","각 자리에 0부터 9까지 넣어요. 맨 앞의 0도 허용하고 따로 빼 둔 번호가 없다고 해요.",2,slide("번호 길이",1,6,"자리"),
      v=>Array(v).fill("10").join(" × ")+" = "+num(10**v)+"개예요.",v=>chain([rack("자리당 10가지",v),tel("9".repeat(v))]),v=>[["번호",num(10**v)+"개",1]]),
    step("누름 단추","딸깍 대신 두 음을 써요","번호판을 돌리고 기다리는 대신 단추를 눌러요. <b>톤 방식</b>은 가로줄과 세로줄에서 음을 하나씩 골라 함께 보내요.",0,choose("같은 숫자 8","다이얼","톤 단추"),
      v=>v?"셋째 줄과 둘째 칸의 두 음으로 8을 알아봐요.":"전류가 여덟 번 끊길 때까지 기다려요.",v=>chain([tel("8번",{keys:v,digit:8}),rack(v?"두 음":"8펄스",v?3:8,8)]),v=>[["방식",v?"두 음":"펄스",1]]),
    step("번호 설계","마을별로 앞자리를 떼어 둬요","세 자리 번호 중 앞부분을 마을 표시로 정해요. 한 마을에 70집이 살면 뒤에 몇 자리를 남겨야 할까요?",2,slide("마을 표시",1,2,"자리"),
      v=>"집 번호가 "+10**(3-v)+"개라서 "+(v===1?"70집에 하나씩 줄 수 있어요.":"60집은 번호를 못 받아요."),v=>graph(70,10**(3-v),"집 수","한 마을 번호"),v=>[["마을 수",10**v+"곳",1]]),
    step("인터넷 전화","번호 뒤에 주소를 찾아요","전화번호는 상대를 고르는 이름표예요. 인터넷 전화에서는 상대가 접속한 곳을 찾아 목소리를 작은 데이터 묶음으로 나눠 보내요.",0,null,null,
      ()=>chain([tel("목소리"),item("pack","데이터"),item("laptop","상대")]),()=>[["보내는 단위","데이터 묶음",0]],"인터넷에서 묶음이 길을 찾는 과정은 net에서 만나요.")
  ]);
  const bank=(n,busy)=>{
    const B=seq(n,i=>part("telegraph2Phone","relay"+i,(i%4-1.5)*142,Math.floor(i/4)*150-75,
      {board:true,rows:7,h:122,level:i<busy?1+i%7:0,st:i<busy?"busy":"off"}));
    return {B,L:[],W:[]};
  };
  const room=lesson("switch-room","전화국 안","통화가 몰리면 어디서 막힐까요?","릴레이 동시 통화 중계선 통화 중 주파수 분할",SIM,[
    step("기계실","딸깍 소리로 방이 가득해요","문지기가 문을 열고 닫듯 전기로 움직이는 스위치인 <b>릴레이</b>가 선을 잇고 떼요. 전화국에는 이런 장치를 단 틀이 줄지어 섰어요.",0,null,null,
      ()=>bank(8,5),()=>[["하는 일","길 바꾸기",0]]),
    step("한 줄","한 통화에는 두 사람이 필요해요","전화국 사이의 길을 <b>중계선</b>이라고 해요. 여기서는 한 회선에 두 사람이 한 통화만 한다고 놓아요. 빈자리 없이 채워 보세요.",3,slide("중계 회선",1,8,"개"),
      v=>v+"통 × 2명 = <b>"+2*v+"명</b>이 동시에 이야기해요.",v=>bank(v,v),v=>[["동시 통화",v+"통",1],["사람",2*v+"명",0]]),
    step("붐비는 때","한꺼번에 전화를 걸면요?","두 마을을 잇는 회선은 6개예요. 서로 다른 집끼리 동시에 전화를 걸면 빈 회선까지만 이어져요.",8,slide("통화 요청",0,12,"통"),
      v=>"연결 "+Math.min(v,6)+"통, 실패 "+Math.max(0,v-6)+"통이에요. "+(v>6?"자리가 나면 다시 걸어요.":"빈 회선은 "+(6-v)+"개예요."),v=>graph(Math.min(v,6),Math.max(0,v-6),"연결","막힘"),v=>[["사용 중",Math.min(6,v)+"/6",1],["막힘",Math.max(0,v-6)+"통",0]]),
    step("벨과 신호음","두 쪽에서 다른 소리가 나요","전화국은 받는 집의 벨을 울리는 전류를 보내요. 거는 사람에게는 연결을 시도하고 있다는 <b>연결음</b>을 들려줘요.",0,choose("받는 집","벨 울림","통화 중","받음"),
      v=>["거는 쪽의 연결음은 상대 집 벨을 직접 듣는 소리가 아니에요.","상대가 이미 통화 중이면 짧게 반복되는 음을 들을 수 있어요.","상대가 받으면 연결음이 멎고 말소리가 건너가요."][v],
      v=>chain([tel(["연결음","통화 중 음","말소리"][v],{up:1}),rack("전화국",v+1),tel(["벨","사용 중","응답"][v],{up:v>0,m:v===1?"bad":"acc"})],v!==1),v=>[["상대",["호출 중","통화 중","응답"][v],1]]),
    step("여러 층","가까운 통화는 가까이서 끝내요","골목길이 큰길로 모이듯 동네 교환국 위에 여러 동네를 잇는 교환국을 둬요. 먼 곳으로 가는 통화만 큰길을 써요.",0,choose("목적지","같은 동네","다른 동네"),
      v=>v?"두 동네가 상위 교환국을 거쳐요.":"동네 안에서 이어져 먼 길이 비어 있어요.",v=>chain(v?[rack("우리 동네"),rack("상위 교환국",3),rack("옆 동네")]:[tel("우리 집"),rack("동네 교환국"),tel("옆집")]),v=>[["거친 교환국",v?3:1,1]]),
    step("한 선에 여럿","음역을 갈라 말을 실어요","합창에서 높은 소리와 낮은 소리가 함께 들리죠. 통화마다 서로 다른 <b>주파수 대역</b>으로 옮겨 한 선에 실을 수도 있어요.",2,slide("나눈 대역",1,4,"개"),
      v=>"대역마다 한 통화씩 넣으면 한 선에 "+v+"통이 함께 가요.",v=>{
        const s=chain([rack("합치기",v),rack("나누기",v)],false,394);
        s.W=seq(v,i=>link(...s.B,{off:(i-(v-1)/2)*17,flow:go2(1+i*.4,i%2?"sun":"acc")}));return s;
      },v=>[["동시 통화",v+"통",1]],"나란한 줄은 한 선 속의 대역이에요. 받는 쪽에서 대역별로 골라 원래 목소리로 되돌려요."),
    step("길과 신호","통화가 끝나면 길을 돌려줘요","통화하는 동안 한 쌍이 길을 맡아 쓰는 방식을 <b>회선 교환</b>이라고 해요. 말없이 듣고 있는 동안에도 길은 그대로예요.",0,choose("한 회선의 상태","말하기","잠깐 침묵","끊기"),
      v=>v===2?"다른 사람이 이 길을 쓸 수 있어요.":"아직 이 길로 새 통화를 받을 수 없어요.",v=>chain([tel("우리 집",{up:v!==2}),rack(v===2?"빈 회선":"사용 중",v===2?0:2),tel("상대",{up:v!==2})],v===0),v=>[["빈 회선",v===2?"1개":"0개",1]],"신호를 나누는 원리는 signal에서, 인터넷에서 길을 함께 쓰는 법은 net에서 살펴봐요.")
  ]);
  return [cable,phone,carbon,operator,auto,room];
})();
