"use strict";

// 두 팔 사이에 급전점이 있는 안테나
SIZE.signal3Dipole=[100,60,160];
ART.signal3Dipole=(w,d,h,o)=>{
  const x=w/2,y=d/2,z=h/2,a=o.angle*Math.PI/180;
  let s=cube(x-22,y-18,0,44,36,9,MAT.navy)+cyl(x,y,9,3,z-9,MAT.steel);
  for(const sign of [-1,1]){
    const at=t=>[x,y+sign*t*Math.sin(a),z+sign*t*Math.cos(a)];
    s+=line([at(6),at(o.arm)],MAT.navy[2],11)+line([at(6),at(o.arm)],MAT[o.m][0],7);
  }
  return s+cube(x-7,y-7,z-7,14,14,14,MAT.sun);
};

// 포물선 단면과 초점
SIZE.signal3Dish=[300,90,220];
ART.signal3Dish=(w,d,h,o)=>{
  const y=d/2,at=t=>[245-t*t/200,y,115+t];
  let s=cube(190,10,0,90,70,10,MAT.navy)+cyl(238,y,10,7,105,MAT.steel);
  s+=line(seq(41,i=>at(i*5-100)),MAT.navy[1],14)+line(seq(41,i=>at(i*5-100)),MAT.steel[0],8);
  for(let t=-80;t<=80;t+=40)
    s+=line([[4,y,115+t],at(t),[195,y,115]],MAT.acc[1],3);
  return s+line([[233,y,55],[o.feed,y,115]],MAT.navy[2],4)+cube(o.feed-8,y-8,107,16,16,16,MAT.sun);
};

SIZE.signal3IQ=[340,340,12];
ART.signal3IQ=(w,d,h,o)=>{
  const at=([i,q])=>[w/2+i*w*.21,d/2-q*d*.21,h];
  let s=cube(0,0,0,w,d,h,MAT.white);
  for(const end of [[2,0],[0,2]]){
    s+=line([at(end.map(v=>-v)),at(end)],MAT.steel[2],2);
    s+=word(end[0]?"I":"Q","T",...at(end),18,MAT.navy[1]);
  }
  if(o.focus>=0) s+=line([at([0,0]),at(o.grid[o.focus])],MAT.sun[1],5);
  o.grid.forEach((v,i)=>s+=disc(...at(v),i===o.focus?10:5,i===o.focus?MAT.sun[1]:MAT.navy[1]));
  for(const {v,bad} of o.samples)
    if(v.every(k=>Math.abs(k)<2.3)) s+=disc(...at(v),3,MAT[bad?"bad":"acc"][1],'stroke="none"');
  return s;
};

const [ANTENNA,PROPAG,QAM,CAPACITY,OFDM]=(()=>{
  const slide=(S,label,key,min,max,out,step=1)=>range(label,key,S[key],min,max,step,out,String(min),String(max));
  const choose=(S,label,key,opts)=>picks(label,key,opts,S[key]);
  const step=(n,h,b,controls,answer,scene,label,value,r)=>({
    n,h,b:"<p>"+b+"</p>",k:"직접 해보기",legend:SIM,r,scene,
    c:S=>ctl(controls(S))+"<p>"+answer(S)+"</p>",
    hud:S=>[[label,String(value(S)),1]]
  });
  const lesson=(id,title,sub,key,state,goals,steps)=>({
    id,title,sub,key,legend:SIM,init:()=>({step:0,...state}),goals,
    hud:S=>steps[S.step].hud(S),steps
  });
  const bar=(id,x,h,m="acc",w=66)=>part("bar",id,x,0,{w,h:Math.max(2,h),m,grow:1});
  const phone=(x,list=3)=>part("phone","rx",x,0,{list,w:65,h:120});
  const tower=x=>part("tower","tx",x,0);
  const path=(p,tone="acc")=>({p,tone,flow:go2(2,"sun"),over:1});
  const graph=curves=>({
    B:[{id:"bd",x:-230,y:-10,z:0,w:460,d:10,h:220}],
    W:curves.map(([f,tone])=>({tone,over:1,p:seq(641,i=>[-218+436*i/640,1,110+f(i/640)])})),L:[]
  });
  const tau=2*Math.PI, sin=Math.sin, cos=Math.cos;
  const stations=["음악","뉴스","동화"];
  more(KEEP["radio"],{init:{mode:0,channel:1},goals:[["소리를 꺼내고 채널 고르기",1]],steps:[
    step("소리 꺼내기","전파에서 소리를 되찾아요",
      "포장을 풀듯 전파에서 원래 신호를 꺼내는 일을 <b>복조</b>라고 해요. 파란 전파에서 노란 소리를 어떻게 찾을까요?",
      S=>choose(S,"받은 전파","mode",["AM","FM"]),
      S=>S.mode?"파란 물결이 촘촘할수록 노란 선이 높아요. 순간 주파수에서 기준값을 빼요.":"파란 물결의 위쪽 테두리에서 일정한 높이를 빼면 노란 선 모양이 남아요.",
      S=>{const msg=u=>sin(tau*2*u);
        return graph([[u=>-35+(S.mode?52*sin(tau*24*u-4*cos(tau*2*u)):(38+23*msg(u))*sin(tau*24*u)),"acc"],[u=>72+23*msg(u),"sun"]]);},
      "읽을 것",S=>S.mode?"떨리는 빠르기":"테두리 높이"),
    step("채널 선택","듣고 싶은 방송만 골라요",
      "방송마다 주파수 띠를 따로 쓰면 같은 시간에도 다른 소리를 보낼 수 있어요. 각 방송의 자리를 <b>채널</b>이라고 해요.",
      S=>choose(S,"방송 고르기","channel",stations),
      S=>"낮은 주파수부터 "+(S.channel+1)+"번째 띠를 통과시켜 "+stations[S.channel]+" 방송을 꺼내요.",
      S=>{const B=stations.map((_,i)=>bar("ch"+i,i*160-160,i===S.channel?126:58,i===S.channel?"sun":"steel",94));
        return {B,L:B.map((b,i)=>under(b,stations[i]))};},"고른 방송",S=>stations[S.channel])
  ]});

  // more가 초기 상태를 펼쳐 복사할 때 사라지는 tap 설정자의 동작을 이어 준다.
  KEEP["radio"].changed=(S,key)=>{
    if(key==="tap" && S.tap>=0){
      S.bits=S.bits.map((v,i)=>i===S.tap?1-v:v);
      S.tap=-1;
    }
  };

  const freq=[.8,2.4,3.5,5], wave=S=>30/freq[S.band], cm=v=>+v.toFixed(2)+"cm";
  const band=S=>choose(S,"주파수","band",freq.map(v=>v+"GHz"));
  const dip=(id,x,arm=65,angle=0,m="acc")=>part("signal3Dipole",id,x,0,{arm,angle,m,h:Math.max(160,2*arm+24),d:angle?150:60});
  const pair=(a,b,t,u,W=[])=>({B:[a,b],L:[under(a,t),above(b,u)],W});
  const aligned=S=>Math.round(100*cos(S.tilt*Math.PI/180)**2)+"%";
  const antenna=lesson("antenna","안테나는 왜 그런 길이일까","파도 한 칸을 자로 재고 안테나 길이와 견줘 봐요.","파장 반파장 공진 방향 접시 편파",
    {band:1,len:2,dir:0,pos:1,tilt:45},[["파장에서 길이 찾기",0],["공진과 방향 살피기",2],["전파 모으기",4],["편파 맞추기",6]],[
    step("파장","마루에서 다음 마루까지",
      "바다의 파도처럼 전파에도 마루가 있어요. 마루 사이 거리인 <b>파장</b>은 전파 속도를 주파수로 나눈 값이에요.",
      band,S=>"공기에서 초속 약 3억 m예요. 30 ÷ "+freq[S.band]+" ≈ <b>"+cm(wave(S))+"</b>예요.",
      S=>{const g=graph([[u=>65*cos(tau*(u*50-4)/wave(S)),"acc"]]);
        g.W.push({p:[-183,-183+436*wave(S)/50].flatMap((x,i)=>[[x,1,i?195:181],[x,1,i?181:195]]),tone:"sun",over:1});return g;},
      "파장",S=>cm(wave(S)),"그림의 가로 길이는 50cm예요. 노란 선이 한 파장이에요."),
    step("두 팔","두 팔을 합쳐 반 파장이에요",
      "가운데에 선을 잇고 양쪽으로 금속 막대를 뻗어요. <b>반파장 다이폴</b>은 한쪽 팔이 약 ¼파장이에요.",
      band,S=>"한 팔은 "+cm(wave(S)/4)+", 두 팔을 합치면 약 <b>"+cm(wave(S)/2)+"</b>예요.",
      S=>{const a=dip("a",0,wave(S)*3);return {B:[a],L:[under(a,cm(wave(S)/2))],V:[[0,0,255]]};},
      "한 팔",S=>cm(wave(S)/4)),
    step("공진","잘 맞는 길이를 찾아요",
      "그네를 박자에 맞춰 밀면 잘 흔들리죠. 안테나도 길이에 맞는 주파수에서 전류가 잘 흔들려요. 이를 <b>공진</b>이라 해요.",
      S=>range("두 팔의 길이 합","len",S.len,1,5,1,cm(S.len*3.125),"짧게","길게"),
      S=>S.len===2?"2.4GHz의 반 파장인 6.25cm에 맞았어요.":"2.4GHz의 반 파장과 약 "+cm(Math.abs(2-S.len)*3.125)+" 차이예요.",
      S=>pair(dip("a",-120,S.len*21),dip("ref",120,42,0,"green"),"내 안테나","반 파장"),
      "기준",()=>"6.25cm","여기서는 첫 공진을 반 파장으로 봐요. 실제 길이는 막대 굵기와 주변 물체에 따라 달라져요."),
    step("방향","막대 끝과 옆은 달라요",
      "세워 둔 다이폴은 도넛처럼 옆으로 전파를 잘 보내요. 방향에 따라 세기가 달라지는 성질을 <b>지향성</b>이라고 해요.",
      S=>choose(S,"같은 거리에서 받는 곳","dir",["옆","비스듬히","꼭대기"]),
      S=>["옆에서 가장 세게 받아요.","옆보다 약하지만 축 위보다는 세요.","이상적인 다이폴의 축 위에서는 신호가 사라져요."][S.dir],
      S=>{const t=S.dir*Math.PI/4,x=210*cos(t),z=80+210*sin(t),a=dip("a",0),b={...phone(x,4-2*S.dir),z:z-60};
        return pair(a,b,"다이폴","수신기",[{p:[[0,0,80],[x,0,z]],tone:"mute"}]);},
      "받는 세기",S=>["최대","중간","0"][S.dir]),
    step("접시","평행한 전파가 한곳에 모여요",
      "오목한 접시에 정면으로 온 전파가 반사돼 한 점에 모여요. 그 <b>초점</b>에 노란 수신부를 놓아 보세요.",
      S=>choose(S,"수신부 자리","pos",["접시에서 멀리","초점","접시 가까이"]),
      S=>S.pos===1?"반사된 길들이 만나는 곳에 놓였어요.":"수신부가 길들이 만나는 곳에서 벗어났어요.",
      S=>({B:[part("signal3Dish","dish",0,0,{feed:155+40*S.pos})],L:[]}),
      "초점과",S=>S.pos===1?"일치":"어긋남"),
    step("휴대폰 속","짧은 테두리도 안테나가 돼요",
      "긴 줄을 접어 넣듯 휴대폰 안에서는 금속 길을 구부리거나 테두리 일부를 안테나로 써요.",
      band,S=>"곧은 ¼파장 막대라면 약 "+cm(wave(S)/4)+"예요. 주파수가 높을수록 짧아져요.",
      S=>{const a=phone(-140),b=bar("rod",120,wave(S)*5,"sun",12);b.d=12;b.y=-6;
        return pair(a,b,"휴대폰","¼파장",[{p:[[-167,12,38],[-167,12,110],[-128,12,110]],tone:"sun",over:1}]);},
      "비교용 막대",S=>cm(wave(S)/4),"실제 길이는 기판 재료와 모양에도 달려요. 한 기기에 여러 대역용 안테나가 들어가기도 해요."),
    step("편파","떨리는 방향을 맞춰요",
      "줄을 위아래로 흔들듯 전기장이 한 방향으로 떨리는 전파를 <b>선편파</b>라고 해요. 받는 막대를 기울여 보세요.",
      S=>slide(S,"두 막대 사이 각","tilt",0,90,S.tilt+"°",15),
      S=>"반사가 없다면 나란할 때의 약 "+aligned(S)+"를 받아요. 각도의 코사인을 제곱한 비율이에요.",
      S=>pair(dip("a",-150),dip("b",150,65,S.tilt,"green"),"보내기","받기"),
      "받는 전력",aligned)
  ]);

  const db=v=>10*Math.log10(v), dec=v=>+v.toFixed(2), loss=S=>dec(db(1/S.dist**2))+"dB";
  const routes=(obstacles,W,list=3)=>({B:[tower(-235),...obstacles,phone(235,list)],L:[],W});
  const direct=[[-235,0,115],[235,0,75]];
  const wall=()=>part("bar","wall",0,0,{w:25,d:130,h:135,m:"card"});
  const bend=S=>routes([wall()],[path([direct[0],[0,70,100],direct[1]],S.band<2?"acc":"mute")],4-S.band);
  const phase=S=>Math.round(100*(2+2*cos(S.phase*Math.PI/180)))+"%";
  const prop=lesson("propagation","전파가 가는 길","거리와 장애물이 바꾸는 수신 전력을 살펴봐요.","거리 제곱 데시벨 회절 반사 다중 경로 중계",
    {dist:2,ratio:2,weather:0,band:0,phase:90,relay:1},[["거리와 전력 계산하기",0],["장애물과 파장 비교하기",2],["두 길의 신호 더하기",5],["지평선 건너기",6]],[
    step("거리 제곱","두 배 멀면 넓이는 네 배예요",
      "풍선을 불면 표면의 점들이 벌어지죠. 전파도 퍼지면서 같은 넓이에 들어오는 전력이 <b>거리의 제곱</b>에 반비례해요.",
      S=>slide(S,"기준 거리의 몇 배","dist",1,10,S.dist+"배"),
      S=>"탁 트인 곳에서 같은 안테나로 받으면 1 ÷ "+S.dist+"² = <b>"+dec(100/S.dist**2)+"%</b>예요.",
      S=>{const a=tower(-240),b=phone(-95+S.dist*33,Math.ceil(4/S.dist));
        return {...pair(a,b,"송신탑","수신기",[link(a,b,{z:76,flow:go2()})]),V:[[270,0,0]]};},
      "전력 변화",loss),
    step("데시벨","큰 비율을 짧게 적어요",
      "전력의 비를 눈금으로 바꾼 값이 <b>데시벨(dB)</b>이에요. 전력이 10배가 될 때마다 10dB씩 더해요.",
      S=>choose(S,"기준과 견준 전력","ratio",["1/100","1/10","1배","2배","10배"]),
      S=>"10 × log₁₀("+[.01,.1,1,2,10][S.ratio]+") ≈ "+dec(db([.01,.1,1,2,10][S.ratio]))+"dB예요. 0dB는 같은 전력이에요.",
      S=>pair(bar("ref",-110,20,"steel"),bar("power",110,20*[.01,.1,1,2,10][S.ratio]),"기준","비교 전력"),
      "차이",S=>dec(db([.01,.1,1,2,10][S.ratio]))+"dB"),
    step("벽과 비","지나는 길도 중요해요",
      "벽에서는 전파 일부가 튕기거나 흡수돼요. 빗방울도 전파를 흩뜨리고 흡수해요.",
      S=>choose(S,"가는 길","weather",["빈 공간","벽","비"]),
      S=>["거리 때문에 퍼지는 효과만 있어요.","재료와 두께에 따라 벽 너머로 넘어가는 양이 달라요.","일반 와이파이 대역의 짧은 거리에서는 비의 영향이 대체로 작아요."][S.weather],
      S=>routes(S.weather===1?[wall()]:[],[path(direct),...(S.weather===2?seq(15,i=>({p:[[i*20-145,0,140+i%3*30],[i*20-155,0,115+i%3*30]],tone:"solid"})):[])],S.weather===1?1:3),
      "경로",S=>["트인 길","실내 벽","빗속"][S.weather], "막대 개수는 차이를 설명하는 예예요. 비의 영향은 높은 주파수에서 커질 수 있어요."),
    step("모서리","긴 파장은 더 잘 돌아가요",
      "문밖 소리가 모퉁이를 돌아 들리듯 전파도 가장자리에서 그늘로 퍼져요. 이 현상을 <b>회절</b>이라고 해요.",
      band,S=>"파장은 약 "+cm(wave(S))+"예요. 같은 벽이라면 파장이 길수록 뒤편까지 더 잘 퍼지는 편이에요.",bend,
      "파장",S=>cm(wave(S))),
    step("직진","장애물을 파장으로 재 봐요",
      "같은 기둥도 짧은 파장으로 재면 훨씬 커요. 물체가 파장보다 아주 크면 전파의 길을 직선으로 그려 보기 좋아요.",
      band,S=>"폭 60cm는 파장의 "+dec(60/wave(S))+"배예요. 이 수가 클수록 기둥 뒤에 그림자가 뚜렷해져요.",
      S=>routes([{id:"post",x:-30,y:-30,z:0,w:60,d:60,h:165,...CYL,tone:"dark"}],
        [path([direct[0],[-30,0,95]]),...seq(Math.round(60/wave(S)),i=>({p:[[-210+i*18,-40,90],[-210+i*18,40,90]],tone:"mute"}))],4-S.band),
      "기둥 폭",S=>dec(60/wave(S))+"파장"),
    step("두 갈래","늦게 온 파도와 만나요",
      "곧장 온 전파와 벽에서 반사된 전파가 만나요. 이런 <b>다중 경로</b>에서 두 물결의 마루가 맞으면 커지고 반대면 작아져요.",
      S=>slide(S,"같은 크기인 두 파의 위상 차","phase",0,180,S.phase+"°",30),
      S=>"한 길만 있을 때와 비교한 전력은 "+phase(S)+"예요. 물결을 더한 뒤 크기를 제곱해요.",
      S=>routes([part("bar","back",0,-150,{w:150,d:14,h:140,m:"steel"})],[path(direct),path([direct[0],[0,-140,110],direct[1]],"sun")],Math.round(parseFloat(phase(S))/100)),
      "합친 전력",phase),
    step("지평선","중간에서 받아 다시 보내요",
      "둥근 지구 너머로 배가 사라지듯 멀리 있는 두 안테나 사이를 땅이 가려요. 높은 곳에 <b>중계기</b>를 놓아 보세요.",
      S=>choose(S,"연결 방식","relay",["직접","중계"]),
      S=>S.relay?"양쪽이 보이는 높은 곳에서 받아 다시 보내면 두 구간이 이어져요.":"곧은 길이 땅에 막혀요. 안테나를 높이면 보이는 범위가 넓어져요.",
      S=>routes([part("globe","earth",0,0,{w:205,d:205,h:210}),...(S.relay?[part("tower","mid",0,0,{z:210})]:[])],
        S.relay?[path([direct[0],[0,0,320],direct[1]])]:[{p:direct,tone:"mute"}],S.relay?3:0),
      "중계기",S=>S.relay?"1대":"없음","지구의 굽은 정도를 크게 그렸어요. 위성도 높은 곳에서 신호를 이어 줄 수 있어요.")
  ]);
  // 정사각형 QAM의 평균 전력을 1로 맞춘 뒤 각 축에서 가장 가까운 칸으로 판정
  const points=S=>4**S.level,bits=S=>Math.log2(points(S)),bitText=S=>bits(S)+"비트";
  const constellation=memo((level,noise)=>{
    const n=2**level,unit=Math.sqrt(3/(2*(n*n-1))),axis=i=>(2*i+1-n)*unit;
    const grid=seq(n*n,i=>[axis(i%n),axis(Math.floor(i/n))]),rnd=rng(305);
    const samples=seq(400,()=>{
      const a=grid[Math.floor(rnd()*grid.length)],r=noise/100*Math.sqrt(-2*Math.log(1-rnd())),t=tau*rnd();
      const v=[a[0]+r*cos(t),a[1]+r*sin(t)];
      const nearest=x=>axis(Math.min(n-1,Math.max(0,Math.round((x/unit+n-1)/2))));
      return {v,bad:v.some((x,j)=>nearest(x)!==a[j])};
    });
    return {grid,samples,errors:samples.filter(t=>t.bad).length};
  });
  const level=S=>range("점 수","level",S.level,1,4,1,points(S)+"개","4개","256개");
  const noise=S=>slide(S,"축마다 잡음 크기 (%)","noise",0,40,S.noise+"%",2);
  const iq=(S,focus=-1,nz=0,extra=[])=>{
    const {grid,samples}=constellation(S.level,nz);
    return {B:[part("signal3IQ","iq",0,0,{grid,focus,samples:nz?samples.slice(0,140):[]}),...extra],L:[]};
  };
  const errs=S=>constellation(S.level,S.noise).errors;
  const test=S=>"400번 중 <b>"+errs(S)+"번</b> 다른 점으로 읽었어요.";
  const qam=lesson("qam","한 번에 비트 여러 개","두 물결을 섞어 점 하나에 여러 비트를 실어요.","QAM 위상 진폭 별자리 심벌 변조",
    {level:2,corner:0,index:5,noise:12,speed:2,env:0},[["두 축으로 점 찍기",0],["점 수로 비트 세기",2],["잡음 속에서 고르기",4],["통신 환경에 맞추기",6]],[
    step("두 물결","두 손잡이로 점을 옮겨요",
      "지도에 가로와 세로로 자리를 찍듯, ¼주기 어긋난 두 물결 I와 Q에 곱할 값을 정해요. 둘을 더하는 방식이 <b>QAM</b>이에요.",
      S=>choose(S,"I와 Q의 부호","corner",["− −","+ −","− +","+ +"]),
      S=>"노란 선의 길이는 진폭, 방향은 위상을 나타내요. 지금은 길이가 같고 방향만 달라요.",
      S=>iq({level:1},S.corner),"선택한 점",S=>S.corner.toString(2).padStart(2,"0")),
    step("별자리","점마다 주소를 붙여요",
      "밤하늘 별처럼 가능한 자리를 늘어놓은 <b>별자리 그림</b>이에요. 중심에서 멀수록 큰 진폭이 필요해요.",
      S=>slide(S,"점 번호","index",0,15,S.index),
      S=>"가로 "+(S.index%4+1)+"번째, 세로 "+(Math.floor(S.index/4)+1)+"번째예요. 번호를 네 자리 이진수로 적어 봐요.",
      S=>iq({level:2},S.index),"예시 주소",S=>S.index.toString(2).padStart(4,"0")),
    step("점과 비트","네 자리 중 하나면 2비트예요",
      "00, 01, 10, 11을 서로 다른 점에 붙이면 한 번에 2비트를 보내요. 한 번 고른 점을 <b>심벌</b>이라고 해요.",
      level,S=>"2를 "+bits(S)+"번 곱하면 "+points(S)+"예요. 그래서 log₂("+points(S)+") = "+bitText(S)+"예요.",
      S=>iq(S,-1,0,[part("chip","encoder",-250,0)]),"심벌당",bitText),
    step("초당 비트","점 하나의 몫을 곱해요",
      "점 하나에 실은 비트 수에 초당 점을 보내는 횟수를 곱해요. 오류를 고칠 몫은 잠깐 빼고 셀게요.",
      S=>level(S)+slide(S,"초당 심벌 (만 개)","speed",1,5,S.speed+"만"),
      S=>bitText(S)+" × "+S.speed+"만 번 = 초당 "+bits(S)*S.speed+"만 비트예요.",
      S=>({B:chart(seq(S.speed,()=>bits(S)),{sp:85,w:65,unit:22}),L:[],V:[[-210,0,180],[210,0,0]]}),
      "초당 비트",S=>bits(S)*S.speed+"만","막대 하나가 심벌 1만 개예요. 높이는 심벌당 비트 수예요."),
    step("흔들린 점","가장 가까운 점을 골라요",
      "잡음이 끼면 받은 점이 흔들려요. 평균 전력을 같게 두고 점 수를 늘리면 이웃 점까지 거리가 짧아져요.",
      S=>level(S)+noise(S),test,S=>iq(S,-1,S.noise),"틀린 횟수",errs,
      "잡음은 축별 표준편차를 신호의 실효값과 비교했어요. 첫 140개 중 판 안에 든 점을 그려요. 빨강은 오답이에요."),
    step("점 고르기","열 번 이하로 틀려 보세요",
      "같은 잡음에서 신호가 강해지면 상대적인 흔들림이 줄어요. 400번 중 10번 이하로 틀리는 가장 많은 점 수를 찾아보세요.",
      S=>choose(S,"신호","env",["약함","중간","강함"])+level(S),
      S=>{const n=[27,12,3][S.env],e=constellation(S.level,n).errors;
        return e+"번 틀렸어요. "+(e>10?"점을 줄여 보세요.":S.level===4||constellation(S.level+1,n).errors>10?"목표에 맞았어요!":"점을 더 늘릴 수 있어요.");},
      S=>iq(S,-1,[27,12,3][S.env],[phone(265,S.env+1)]),"심벌당",bitText,"10번은 이 실험의 목표예요. 실제 기기가 쓰는 기준은 달라요."),
    step("이동 중","통신 상태가 바뀌면 바꿔요",
      "와이파이와 휴대폰은 수신 상태에 맞춰 점 수와 오류를 고칠 여분을 조절해요. 이를 <b>적응 변조와 부호화</b>라고 해요.",
      S=>choose(S,"수신 상태 예","env",["약함","중간","강함"]),
      S=>"여기서는 "+[4,16,64][S.env]+"개로 골랐어요. 한 번에 "+(2+2*S.env)+"비트를 실어요.",
      S=>iq({level:S.env+1},-1,[27,12,3][S.env],[tower(-270),phone(270,S.env+1)]),
      "예시 점 수",S=>4**(S.env+1))
  ]);

  const limit=(width,ratio)=>width*Math.log2(1+ratio), speed=v=>dec(v)+"Mbps";
  const bw=S=>slide(S,"대역폭 (MHz)","width",5,40,S.width+"MHz",5);
  const snr=S=>slide(S,"신호 대 잡음비 (dB)","sn",0,30,S.sn+"dB",3);
  const ratio=S=>10**(S.sn/10), cap=S=>limit(S.width,ratio(S));
  const capacity=lesson("capacity","아무리 빨라도 한계가 있어요","폭과 전력을 바꿔 믿고 보낼 수 있는 속도를 계산해요.","대역폭 SNR 샤논 섀넌 용량 부호",
    {width:20,sn:10,power:10,change:0,medium:0,rate:50},[["폭과 전력비 읽기",0],["샤논 한계 계산하기",2],["폭과 전력 비교하기",3],["목표 속도 맞추기",6]],[
    step("띠의 폭","주파수 눈금 두 개를 빼요",
      "도로 폭을 재듯 쓰는 주파수의 위끝에서 아래끝을 빼요. 이 차이가 <b>대역폭</b>이에요.",
      bw,S=>(2400+S.width)+" − 2400 = "+S.width+"MHz예요. 띠 전체를 옮겨도 폭은 같아요.",
      S=>{const a=part("pad","ruler",0,0,{w:420,d:90}),b={...bar("band",-200+5*S.width,35,"acc",10*S.width),z:10};
        return {B:[a,b],L:[above(b,S.width+"MHz"),under(a,"전체 40MHz")]};},
      "아래끝",()=>"2400MHz","계산을 위한 주파수 눈금이에요. 실제 채널 배치와는 차이가 있어요."),
    step("전력의 비","잡음보다 몇 배나 셀까요",
      "시끄러운 곳에서는 목소리가 커야 잘 들려요. 신호 전력을 잡음 전력으로 나눈 값이 <b>신호 대 잡음비(SNR)</b>예요.",
      S=>slide(S,"신호 전력 (상대값)","power",1,20,S.power),
      S=>S.power+" ÷ 2 = "+S.power/2+"배예요. 데시벨로는 "+dec(db(S.power/2))+"dB예요.",
      S=>pair(bar("sig",-115,S.power*10),bar("noise",115,20,"sun"),"신호","잡음 2"),
      "전력비",S=>S.power/2+"배"),
    step("샤논 한계","폭에 한 헤르츠의 몫을 곱해요",
      "고르게 퍼진 가우스 잡음 속에서 오류를 한없이 줄이며 보낼 수 있는 속도의 경계가 <b>샤논 한계</b>예요.",
      snr,S=>"20MHz × log₂(1 + "+dec(ratio(S))+") ≈ <b>"+speed(limit(20,ratio(S)))+"</b>예요.",
      S=>({B:chart(seq(11,i=>limit(20,10**(.3*i))),{tone:i=>i*3<=S.sn?"acc":"steel",unit:1}),L:[]}),
      "전력비",S=>dec(ratio(S))+"배","왼쪽부터 0, 3, …, 30dB예요. 파란 막대는 고른 값 이하예요. Mbps는 초당 백만 비트예요."),
    step("두 배 실험","폭과 전력 중 무엇을 늘릴까요",
      "기준은 10MHz에 전력비 10배예요. 폭을 넓힐 때는 전력비를 유지하고, 신호를 키울 때는 잡음을 그대로 둬요.",
      S=>choose(S,"바꾸기","change",["폭 두 배","신호 전력 두 배"]),
      S=>speed(limit(10,10))+"에서 "+speed(S.change?limit(10,20):limit(20,10))+"로 올라요. 전력비는 로그 안에 들어가요.",
      S=>pair(bar("base",-130,3*limit(10,10),"steel"),bar("new",130,3*(S.change?limit(10,20):limit(20,10))),"기준","바꾼 뒤"),
      "한계 비율",S=>dec(S.change?limit(10,20)/limit(10,10):2)+"배","폭을 넓히면 잡음도 늘 수 있어요. 전력비를 유지하려면 신호 전력도 더 필요할 수 있어요."),
    step("선과 공기","같은 공식으로 견줘요",
      "케이블은 선을 따라 신호가 가고 전파는 공간에 퍼져요. 어느 쪽이든 폭과 전력비가 같다면 이 모형의 한계는 같아요.",
      S=>choose(S,"같은 20MHz와 10dB","medium",["케이블","전파"]),
      S=>S.medium?"움직이면 반사 경로가 달라져 전력비가 바뀌기 쉬워요.":"선에서도 길이와 재료에 따라 신호가 약해져요.",
      S=>{const a=S.medium?tower(-195):part("hub","hub",-195,0),b=part("laptop","pc",195,0);
        return pair(a,b,S.medium?"기지국":"유선 장치","노트북",[link(a,b,{z:S.medium?62:4,flow:go2()})]);},
      "같은 한계",()=>speed(limit(20,10))),
    step("여분 비트","틀린 곳을 찾을 단서도 보내요",
      "낱말 맞히기의 힌트처럼 <b>오류 정정 부호</b>는 원래 자료에 단서를 붙여요. 보낸 비트 중 자료의 몫을 부호율이라고 해요.",
      S=>slide(S,"자료의 몫 (%)","rate",25,100,S.rate+"%",25),
      S=>"보낸 12비트 중 자료 "+12*S.rate/100+"비트, 여분 "+(12-12*S.rate/100)+"비트예요.",
      S=>({B:seq(12,i=>part("pack","p"+i,(i%6-2.5)*60,Math.floor(i/6)*80,{m:i<12*S.rate/100?"acc":"sun"})),L:[]}),
      "자료",S=>S.rate+"%","파랑은 자료, 노랑은 여분이에요. 잘 설계한 긴 부호로 한계에 가까워질 수 있어요."),
    step("목표 속도","100Mbps를 넘겨 보세요",
      "폭과 전력비를 함께 조절해 한계를 계산해요. 식 안에 넣을 전력비는 dB를 10으로 나눈 뒤 10의 지수로 써서 구해요.",
      S=>bw(S)+snr(S),S=>S.width+" × log₂(1 + "+dec(ratio(S))+") ≈ "+speed(cap(S))+"예요. "+(cap(S)>100?"목표보다 높아요.":"폭이나 전력비를 더 높여 보세요."),
      S=>pair(bar("target",-130,65,"sun"),bar("result",130,.65*cap(S),"acc",S.width*3),"목표","계산한 한계"),
      "속도 한계",S=>speed(cap(S)),"막대 높이를 비교하세요. 실제 자료 속도는 제어 정보와 처리 시간 때문에 더 낮을 수 있어요.")
  ]);

  const lines=S=>2**S.count, count=S=>range("줄 수","count",S.count,0,4,1,lines(S)+"줄","1줄","16줄");
  const trains=(n,echo=false)=>{
    const B=[],w=360/n;
    for(let j=0;j<(echo?2:1);j++)for(let i=0;i<n;i++)
      B.push(part("pack","t"+j+"_"+i,-180+w*(i+.5)+j*45,j*85,{w:w-3,d:52,h:40,m:j?"steel":i%2?"teal":"acc"}));
    return {B,L:[]};
  };
  const lanes=(n,f)=>({B:chart(seq(n,f),{sp:Math.min(110,440/n),w:Math.min(80,370/n),unit:24,tone:i=>f(i)?"acc":"bad"}),L:[]});
  const rate=S=>4*lines(S)/(8+S.guard);
  const guard=S=>slide(S,"보호 간격 (μs)","guard",0,4,S.guard+"μs");
  const ofdm=lesson("ofdm","여러 줄로 나눠 보내기","메아리가 남는 길에서 여러 주파수로 함께 보내 봐요.","OFDM 직교 부반송파 보호 간격 와이파이 4G 5G",
    {count:2,period:8,dead:1,guard:2,system:0,load:1},[["메아리와 심벌 길이",0],["직교 간격 찾기",2],["보호 시간 정하기",4],["줄마다 비트 나누기",7]],[
    step("늦은 복사본","앞 글자가 다음 칸에 걸쳐요",
      "도장을 찍고 조금 옆에 또 찍으면 글자가 겹쳐요. 반사파도 늦게 와서 다음 심벌에 섞여요. 위상이 반대면 일부가 지워져요.",
      count,S=>"8μs에 "+lines(S)+"개를 보내면 한 칸은 "+8/lines(S)+"μs예요. 1μs 늦은 회색 줄이 "+lines(S)/8+"칸 밀려요.",
      S=>trains(lines(S),true),"한 칸",S=>8/lines(S)+"μs","μs는 백만분의 1초예요. 그림의 가로 방향은 시간이에요."),
    step("여러 줄","같은 양을 천천히 나눠요",
      "여러 계산대에 줄을 서듯 자료를 나눠 여러 주파수에 동시에 실어요. 작은 줄 하나를 <b>부반송파</b>라고 해요.",
      count,S=>"1μs마다 한 개씩 보내던 자료를 "+lines(S)+"줄로 나누면 각 줄은 "+lines(S)+"μs마다 한 개씩 보내면 돼요.",
      S=>{const n=lines(S);return {B:seq(16,i=>part("pack","t0_"+i,((i%n)+.5-n/2)*280/n,(Math.floor(i/n)+.5-8/n)*19*n,{w:260/n,d:17*n,h:24,m:i%2?"acc":"teal"})),L:[]};},
      "한 줄의 한 칸",S=>lines(S)+"μs","한 줄에 놓인 꾸러미를 따라가 보세요. 줄이 늘면 각 칸에서 메아리가 차지하는 몫이 줄어요."),
    step("직교 간격","한 바퀴 차이로 갈라 읽어요",
      "읽는 시간 동안 이웃 파동이 딱 한 번 더 돌게 해요. 두 파를 곱해 평균을 내면 0이 되는 <b>직교</b>를 이용한 방식이 OFDM이에요.",
      S=>slide(S,"읽는 시간 (μs)","period",4,16,S.period+"μs",4),
      S=>"간격은 1 ÷ 읽는 시간이에요. 1000 ÷ "+S.period+" ≈ "+dec(1000/S.period)+"kHz예요.",
      S=>graph([[u=>45+36*sin(tau*S.period/2*u),"acc"],[u=>-45+36*sin(tau*(S.period/2+1)*u),"sun"]]),
      "떨림 횟수",S=>S.period/2+"회와 "+(S.period/2+1)+"회","주파수와 시계를 잘 맞춰야 해요. 그림의 가로 길이가 읽는 시간이에요."),
    step("약한 줄","다른 줄의 단서로 되찾아요",
      "반사파 때문에 특정 줄만 약해질 수 있어요. 세 줄의 비트와 그 합의 홀짝을 한 줄에 더 보내 봐요.",
      S=>choose(S,"읽지 못한 자료 줄","dead",["첫째","둘째","셋째"]),
      S=>["? + 0 + 1","1 + ? + 1","1 + 0 + ?"][S.dead]+"이 짝수여야 해요. 빈칸은 "+[1,0,1][S.dead]+"이에요.",
      S=>({B:row(["1","0","1","짝수"].map((t,i)=>({t:i===S.dead?"?":t,tone:i===S.dead?"bad":i===3?"sun":"acc"})),{gap:35}),L:[]}),
      "되찾은 값",S=>[1,0,1][S.dead],"여기서는 사라진 자리를 알아요. OFDM에 오류 정정 부호를 함께 써야 이런 복구가 가능해요."),
    step("보호 간격","끝부분을 복사해 앞에 붙여요",
      "심벌의 꼬리를 복사해 앞에 붙인 <b>보호 간격</b>은 읽을 때 건너뛰어요. 늦은 파가 2μs까지 온다고 해 봐요.",
      guard,S=>"읽는 8μs에 "+S.guard+"μs를 붙여요. "+(S.guard>=2?"앞 심벌이 읽는 구간에 들어오지 않아요.":"앞 심벌이 "+(2-S.guard)+"μs만큼 침범해요."),
      S=>{const sc=trains(4);if(S.guard)sc.B.push(bar("prefix",-180-S.guard*22.5,40,"sun",45*S.guard));return sc;},
      "읽는 몫",S=>dec(800/(8+S.guard))+"%","노란 부분이 보호 시간이에요. 길수록 더 늦은 반사파까지 견디지만 자료를 보낼 시간은 줄어요."),
    step("줄과 속도","한 묶음의 비트를 시간으로 나눠요",
      "각 줄에 4비트씩 동시에 실어요. 읽는 시간을 8μs로 유지하며 줄을 늘리려면 주파수 폭도 더 필요해요.",
      S=>count(S)+guard(S),S=>lines(S)+"줄 × 4비트 ÷ "+(8+S.guard)+"μs ≈ "+speed(rate(S))+"예요.",
      S=>lanes(lines(S),()=>4),"계산 속도",S=>speed(rate(S)),"모든 줄을 자료에 쓰고 오류가 없다고 본 값이에요."),
    step("어디서 쓸까","여러 기기가 줄을 나눠요",
      "와이파이와 4G·5G의 기지국 송신에 OFDM이 쓰여요. 여러 줄을 묶어 여러 기기에 나눠 줄 수도 있어요.",
      S=>choose(S,"보내는 곳","system",["와이파이","4G","5G"]),
      S=>["와이파이 6에서는 여러 기기에 주파수 조각을 나눠 줄 수 있어요.","4G 기지국은 주파수와 시간에 따라 자리를 나눠 줘요.","5G에서는 용도에 맞춰 줄 사이 간격도 다르게 정할 수 있어요."][S.system],
      S=>{const a=S.system?part("tower","tx",-200,0,{h:S.system===1?135:165}):part("hub","ap",-200,0),b=phone(180),c=part("laptop","pc",150,-165);
        return {B:[a,b,c],L:[under(a,S.system?S.system+3+"G":"공유기")],W:[link(a,b,{flow:go2()}),link(a,c,{flow:go2(2,"acc")})]};},
      "받는 기기",()=>"2대"),
    step("줄별 점 수","좋은 줄에 더 많이 실어요",
      "줄마다 상태가 다르면 점 수를 따로 고르는 방법도 있어요. 양쪽 두 줄은 4개씩, 가운데 두 줄은 직접 골라 보세요.",
      S=>choose(S,"가운데 줄의 점 수","load",["4개","16개","64개"]),
      S=>"2 + "+(2+2*S.load)+" + "+(2+2*S.load)+" + 2 = 한 묶음에 "+(8+4*S.load)+"비트예요.",
      S=>lanes(4,i=>i===0||i===3?2:2+2*S.load),"한 묶음",S=>8+4*S.load+"비트","높이가 비트 수예요. 실제 규격에서는 여러 줄을 묶어 같은 점 수를 쓰기도 해요.")
  ]);
  return [antenna,prop,qam,capacity,ofdm];
})();
