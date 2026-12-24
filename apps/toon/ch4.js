"use strict";
const [PERSIST,KEYFR,TIMING,RIG3D,COMPOSE,PIPELINE]=(()=>{
  const ink="#183453",blue="#306acb",gold="#ffba49",mint="#48bbaa",paper="#fffdf6";
  const oval=(x,y,r,c,s=r,stroke=ink)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${s}" style="fill:${c};stroke:${stroke};stroke-width:2"/>`;
  const box=(x,y,w,h,c,r=4)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" style="fill:${c};stroke:none"/>`;
  const path=(d,c=ink,w=3,f="none")=>`<path d="${d}" style="fill:${f};stroke:${c};stroke-width:${w};stroke-linecap:round;stroke-linejoin:round"/>`;
  const label=(x,y,t,c=ink)=>`<text x="${x}" y="${y}" style="font: bold 15px sans-serif;text-anchor:middle;fill:${c};stroke:none">${t}</text>`;
  const list=(n,f)=>seq(n,f).join("");
  const ball=(x,y,r=15,c=gold,k=1)=>`<g transform="translate(${x} ${y}) scale(${1/Math.sqrt(k)} ${k})">`+oval(0,0,r,c)+path(`M${-r*.58} -2 Q${-r*.45} ${-r*.6} 0 ${-r*.65}`,"white",r*.22)+"</g>";
  // 400 × 240 그림판을 입체 받침 위에 세워요.
  SIZE.toon4Desk=[420,78,284];
  ART.toon4Desk=(w,d,h,o)=>{
    const [x,y]=P(w/2,d/2,h-8);
    return cube(112,4,0,196,70,10,MAT.navy)+cube(174,18,10,72,38,52,MAT.acc)+
      `<g transform="translate(${x-200} ${y-20}) skewY(6)">`+
      box(-10,-10,424,264,ink,14)+box(-10,-10,420,260,"#34527c",14)+box(0,0,400,240,paper,7)+o.frame+"</g>";
  };
  const desk=(frame,caption)=>{
    const b=part("toon4Desk","desk",0,0,{frame});
    return {B:[b],L:[under(b,caption,{dy:43})],V:[[-150,138,330],[150,-138,0]]};
  };
  const strip=(n,i,y=204)=>list(n,j=>box(20+j*360/n,y,360/n-2,16,i===j?gold:"#c2d6ed",2));
  const arc=t=>4*t*(1-t);
  const slide=(S,k,l,a,b,u="",d=1)=>range(l,k,S[k],a,b,d,S[k]+u,a+u,b+u);
  const pick=(S,k,l,...v)=>picks(l,k,v,S[k]);
  const play=()=>playBtn("run","움직여 보기",16);
  const step=(n,h,b,controls,answer,r)=>({n,h,k:controls?"직접 해보기":"개념",b:"<p>"+b+"</p>",r,
    c:S=>(controls?ctl(controls(S)):"")+"<p>"+answer(S)+"</p>"});
  function lesson(id,title,sub,key,defaults,steps,view,acts={}){
    steps.forEach((v,i)=>v.scene=S=>view(S,i).scene);
    return {id,title,sub,key,legend:SIM,steps,init:()=>({step:0,part:0,time:0,...defaults}),
      goals:steps.map((v,i)=>[v.h,i]),enter:S=>{S.time=0;},
      acts:{run:(S,dt)=>{S.time+=dt;},...acts},hud:S=>[view(S,S.step).hud]};
  }
  const showFrame=(frame,title,name,value)=>({scene:desk(frame,title),hud:[name,value,1]});
  const rate=S=>[12,24,30][S.rate];
  const persist=lesson("persist","눈의 착각","별이가 수첩 귀퉁이에 공을 그렸어요.","잔상 프레임 fps 재생 속도",{page:0,rate:1,slow:4,secs:5,hold:1,clip:0},[
    step("잔상","한 공이 움직여 보여요","불빛이 사라져도 눈앞에 잠깐 흔적이 남는 걸 <b>잔상</b>이라고 해요. 공 그림을 잇달아 보면 어떤가요?",play,
      ()=>"옅은 점은 공이 거치는 자리예요. 눈과 뇌가 다른 자리의 공을 같은 공의 움직임으로 해석해요.","움직임을 느끼는 데는 그림 사이의 거리와 시간도 중요해요. 잔상만으로 다 설명할 수는 없어요."),
    step("책장 넘기기","한 장씩 넘겨 보세요","열두 쪽에 공을 조금씩 옮겨 그렸어요. 영상에서 한 칸에 해당하는 그림을 <b>프레임</b>이라고 해요.",
      ()=>act("nextPage","한 장 넘기기")+playBtn("flip","연달아 넘기기",16),
      S=>`지금은 ${Math.floor(S.page)+1}쪽이에요. 끝까지 넘기면 첫 쪽부터 다시 봐요.`,"종이 모서리를 맞추고 바닥선을 같은 자리에 그려야 공만 움직여 보여요."),
    step("초당 장수","1초를 몇 칸으로 나눌까요","필름의 구멍처럼 시간에도 눈금을 매겨요. 1초에 보여 주는 프레임 수를 <b>fps</b>로 적어요.",
      S=>pick(S,"rate","초당 프레임","12","24","30")+play(),
      S=>`1초에 ${rate(S)}칸이라 한 칸은 1,000 ÷ ${rate(S)}, ${num1(1000/rate(S))}밀리초예요.`,"같은 1초 동안 같은 거리를 갈 때 칸을 늘리면 한 번에 이동하는 거리가 줄어요."),
    step("끊김","공 사이가 얼마나 멀까요","공이 1초에 240칸을 가요. 같은 시간에 새 그림을 적게 보여 주면 한 번에 훌쩍 건너뛰어요.",
      S=>slide(S,"slow","초당 새 그림",2,12,"장")+play(),
      S=>`한 번에 240 ÷ ${S.slow} = ${num1(240/S.slow)}칸씩 가요.`,"작은 움직임은 드문 그림으로도 읽히지만 빠른 움직임은 중간 자리를 놓치기 쉬워요."),
    step("영상 길이","짧은 영상 한 편을 세요","1초짜리 필름을 여러 줄 이어 붙여요. 한 줄마다 24칸씩 있어요.",
      S=>slide(S,"secs","영상 길이",1,10,"초"),S=>`24 × ${S.secs} = <b>${24*S.secs}프레임</b>이에요.`,"거꾸로 전체 프레임 수를 fps로 나누면 영상 길이가 초로 나와요."),
    step("두 칸씩","그림 한 장을 두 번 써요","초당 24칸은 그대로예요. 한 그림이 차지하는 칸 수를 바꿔 보세요.",
      S=>pick(S,"hold","그림 하나에","한 칸","두 칸")+play(),
      S=>`1초에 필요한 새 그림은 24 ÷ ${1+S.hold} = ${24/(1+S.hold)}장이에요.`,"빠른 부분만 한 칸씩 그리고 나머지는 두 칸씩 보여 주기도 해요."),
    step("편집으로","같은 그림을 다르게 읽어요","그림 60장을 영상 편집 앱으로 가져갈 때 초당 몇 장으로 읽을지 정해요.",
      S=>pick(S,"clip","초당 장수","12장","30장"),
      S=>`60장을 한 번씩 보이면 ${S.clip?2:5}초예요. 초당 장수가 많을수록 빨리 끝나요.`,"그림 파일 이름에 001, 002처럼 자릿수를 맞춰 번호를 붙이면 순서를 확인하기 쉬워요.")
  ],(S,i)=>{
    const n=[8,12,rate(S),S.slow,24,24/(1+S.hold),S.clip?30:12][i],j=i===1?Math.floor(S.page):Math.floor(S.time*n)%n,t=j/n;
    if(i===4||i===6){
      const rows=i===4?S.secs:60/n;
      return showFrame(list(rows,k=>strip(n,-1,16+k*21)), "한 줄이 1초예요","영상",rows+"초 · "+rows*n+"칸");
    }
    const book=i===1;
    let f=book?list(5,k=>box(23-k*3,30-k*4,356,187,k%2?"#9bb7d6":"#e2eefb"))+list(8,k=>box(5,22+22*k,24,6,ink)):"";
    const pos=v=>[64+240*v,159-(i===3?0:98*arc(v))];
    f+=path("M42 176H362",ink,2)+list(n,k=>oval(...pos(k/n),4,"#a5bfde",4,"none"))+ball(...pos(t));
    if(book){
      const a=S.page%1;
      f+=label(337,42,(j+1)+" / 12")+path(`M367 197H${367-a*88}L367 ${197-a*130}Z`,blue,1,"white");
    }else f+=strip(n,j);
    return showFrame(f,book?"별이의 수첩":i===5?"아래 한 칸은 새 그림 한 장이에요":"점은 공의 중심이에요",book?"펼친 쪽":"새 그림",book?(j+1)+"쪽":n+"장/초");
  },{nextPage:S=>{S.page=(Math.floor(S.page)+1)%12;},flip:(S,dt)=>{S.page=(S.page+dt*6)%12;}});
  const count=S=>(S.keys-1)*S.gap;
  const keyframe=lesson("keyframe","원화와 사이 그림","공이 땅에 닿는 순간부터 골라 봐요.","키프레임 원화 사이 그림 호 걷기",{gap:2,keys:4,curve:1,foot:0,fill:1},[
    step("원화","꼭 필요한 순간을 골라요","사진 세 장으로 한 번의 튀기를 설명해 봐요. 바닥, 꼭대기, 다시 바닥처럼 중요한 자세를 그린 그림이 <b>원화</b>예요.",null,()=>"가운데 그림을 가리면 얼마나 높이 뛰었는지 알기 어려워요."),
    step("빈자리","원화 사이에 끼워 넣어요","두 장면을 잇는 <b>사이 그림</b>을 넣어 봐요. 파란 공은 원화에 없는 자리를 지나가요.",S=>pick(S,"fill","구간마다","비우기","한 장","두 장"),S=>`올라갈 때와 내려올 때를 합쳐 ${2*S.fill}장을 더 그려요.`),
    step("세기","꼭대기는 한 번만 세요","올라갈 때와 내려올 때 각각 양 끝을 포함해 네 장을 놓아요. 두 묶음의 꼭대기는 같은 그림이에요.",null,()=>"4 + 4 − 1 = 7장이에요. 이 중 세 장은 원화, 네 장은 사이 그림이에요."),
    step("촘촘하게","같은 1초를 채워 봐요","원화 세 장을 두고 두 구간에 똑같이 사이 그림을 넣어요. 재생할 때 노란 테두리를 따라가 보세요.",S=>slide(S,"gap","구간마다",0,5,"장")+play(),S=>`1초에 ${3+S.gap*2}장을 차례로 보여 줘요. 그림이 늘면 자리 사이가 좁아져요.`),
    step("움직일 길","점들을 둥글게 이어요","꼭대기에서 뾰족하게 꺾이는 길과 둥근 <b>호</b>를 비교해요.",S=>pick(S,"curve","공이 가는 길","직선 두 개","둥근 호")+play(),S=>S.curve?"꼭대기에 가까워질수록 높이가 조금씩 바뀌어요.":"꼭대기에서 오르던 방향이 갑자기 꺾여요."),
    step("걸음 반복","다리를 바꿔 한 걸음 더","도장 두 개를 번갈아 찍듯 걸어요. 한 걸음은 걷기 한 주기의 절반이에요.",S=>pick(S,"foot","먼저 내밀 발","파란 발","주황 발")+play(),()=>"반 주기 뒤에는 앞뒤 발이 바뀌고 한 주기 뒤에는 처음 자세로 돌아와요.","반복의 마지막에 첫 그림까지 넣으면 경계에서 한 박자 멈출 수 있어요."),
    step("그릴 장수","구간부터 세어 봐요","빨랫줄에 핀을 꽂으면 핀 사이 틈은 핀보다 하나 적어요. 한 줄로 잇는 원화도 같아요.",S=>slide(S,"keys","원화",2,6,"장")+slide(S,"gap","틈마다",0,5,"장"),S=>`사이 그림은 ${S.keys-1} × ${S.gap} = ${count(S)}장, 원화까지 <b>${S.keys+count(S)}장</b>이에요.`)
  ],(S,i)=>{
    if(i===5){
      let a=Math.cos(S.time*Math.PI*2/1.6)*(S.foot?-1:1),x=62*a,y=100+6*Math.abs(a);
      return showFrame(path("M50 201H350")+list(2,k=>{
        let dx=k?-x:x,lift=(1-a*a)*((Math.sin(S.time*Math.PI*2/1.6)>0)===(k===S.foot)?24:0);
        return path(`M200 ${y+26}l${dx/2+lift} 32L${200+dx} ${192-lift}h14`,k?gold:blue,13)+path(`M200 ${y-28}l${-dx*.7} 44`,ink,10);
      })+path(`M200 ${y-32}v57`,mint,26)+oval(200,y-54,20,gold)+oval(210,y-56,3,ink),"발을 번갈아 내밀어요","한 주기","두 걸음");
    }
    const gap=[0,S.fill,2,S.gap,3,0,S.gap][i],keys=i===6?S.keys:3,n=(keys-1)*(gap+1)+1;
    const pos=t=>[32+t*336,180-127*(i===4&&!S.curve?1-Math.abs(2*t-1):arc(t))];
    let f=i===6?"":path("M"+seq(41,k=>pos(k/40).join(" ")).join("L"),"#94b1cc",2);
    f+=list(n,k=>{
      const main=k%(gap+1)===0,[x,y]=i===6?[32+k%8*48,38+Math.floor(k/8)*54]:pos(k/(n-1));
      return (i===3&&k===Math.floor(S.time*n)%n?oval(x,y,21,"none",21,"#f29222"):"")+ball(x,y,main?15:9,main?gold:blue);
    });
    if(i===4)f+=ball(...pos(S.time/2%1));
    return showFrame(f,"주황은 원화 · 파랑은 사이 그림","전체",n+"장");
  });
  const duration=S=>S.frames/24;
  const timing=lesson("timing","타이밍과 늘이고 줄이기","공 하나에 무게와 마음을 담아요.","속도 곡선 예비 동작 부피 멈춤",{ease:1,heavy:0,scale:70,prep:1,tail:1,wait:6,frames:24},[
    step("속도 곡선","출발과 도착을 부드럽게","자전거 페달을 밟고 브레이크를 잡듯 속도를 바꿔요. <b>속도 곡선</b>은 오른쪽으로 갈수록 나중이고 높을수록 빨라요.",S=>pick(S,"ease","같은 거리","일정하게","천천히 시작과 끝")+play(),S=>S.ease?"가운데에서 가장 빨라요. 점이 낮아지면 공도 느려져요.":"선 높이가 같아서 같은 시간에 같은 거리만큼 가요."),
    step("무게","힘을 주는 시간을 바꿔요","같은 높이로 짐을 들어요. 힘을 모으고 들어 올리는 시간을 길게 잡아 무게를 표현해요.",S=>pick(S,"heavy","들어 올릴 짐","빈 상자","책 든 상자")+play(),S=>`준비부터 들어 올릴 때까지 ${S.heavy?2:0.8}초로 연출했어요.`,"힘을 들이는 동작을 과장한 예예요. 떨어지는 물체의 무게로 낙하 시간을 정한 건 아니에요."),
    step("눌린 공","납작해지면 옆으로 넓혀요","찰흙 공을 누르면 옆으로 퍼져요. 앞뒤와 좌우를 같은 비율로 바꿔 타원체의 <b>부피</b>를 지켜요.",S=>slide(S,"scale","높이",50,160,"%",10),S=>`폭과 깊이는 각각 ${num1(100/Math.sqrt(S.scale/100))}%예요. 세 비율을 곱하면 1이에요.`),
    step("준비","뛰기 전에 몸을 낮춰요","용수철처럼 몸을 먼저 웅크려요. 다음 움직임을 귀띔하는 걸 <b>예비 동작</b>이라고 해요.",S=>pick(S,"prep","뛰기 직전","그대로","웅크리기")+play(),S=>S.prep?"공이 눌린 뒤에 튀어 올라요.":"공이 예고 없이 떠올라요."),
    step("뒤따르기","꼬리는 한 박자 늦어요","달리다 멈추면 목도리 끝이 뒤늦게 와요. 공에 달린 끈 끝에도 시간 차를 줘요.",S=>pick(S,"tail","끈 끝","같이 출발","늦게 출발")+play(),S=>S.tail?"공이 멈춘 뒤에도 끈은 잠시 움직여요.":"공과 끈 끝이 나란히 멈춰요."),
    step("멈춤","꼭대기에서 숨을 고르세요","놀란 순간을 사진처럼 잡아 두면 다음 동작을 기다리게 돼요. 초당 24칸으로 세요.",S=>slide(S,"wait","더 멈출 시간",0,24,"칸",3)+play(),S=>`올라갔다 내려오는 1초에 ${S.wait/24}초를 더해요.`),
    step("빠르기","같은 길에 시간을 배분해요","움직임에 몇 칸을 줄지 정하는 게 <b>타이밍</b>이에요. 초당 24칸으로 공을 3m 굴려요.",S=>slide(S,"frames","이동 시간",12,72,"칸",6)+play(),S=>`${duration(S)}초가 걸려요. 평균 속력은 초당 ${num1(3/duration(S))}m예요.`)
  ],(S,i)=>{
    const len=[2,S.heavy?2:.8,1,1.5,1.5,1+S.wait/24,duration(S)][i],t=S.time%(len+.45),u=Math.min(1,t/len),smooth=v=>v*v*(3-2*v);
    let f=path("M26 199H374",ink,3),x=54+292*u,y=175,k=1;
    if(!i){
      const v=a=>132-(S.ease?300*a*(1-a):50);
      f+=path("M40 30V132H360","#9bb2ce")+path("M"+seq(41,j=>[40+j*8,v(j/40)].join(" ")).join("L"),blue,4)+oval(40+u*320,v(u),7,gold);
      x=54+292*(S.ease?smooth(u):u);
    }
    if(i===1){
      const lift=191-118*smooth(Math.max(0,(u-.3)/.7));
      f+=box(151,lift-59,98,59,blue)+box(192,lift-59,16,59,gold)+path(`M126 ${lift-17}v22h148v-22`,ink,8)+label(200,lift-16,S.heavy?"책":"빈 통","white");
    }else if(i===2){
      k=S.scale/100;f+=oval(200,139,60,"none",60,"#afc6e1")+ball(200,199-60*k,60,gold,k);
    }else{
      if(i===3){x=200;k=S.prep&&u<.3?1-.45*Math.sin(Math.PI*u/.3):1;y=199-24*k-130*arc(Math.max(0,(u-.3)/.7));}
      if(i===4){const move=a=>smooth(Math.min(1,Math.max(0,a)));x=65+270*move(t);f+=path(`M${x} 175L${40+270*move(t-S.tail*.35)} 86`,mint,9);}
      if(i===5){x=200;y=175-130*arc(Math.min(1,t<.5?t:Math.max(.5,t-S.wait/24)));}
      f+=ball(x,y,24,gold,k);
    }
    return showFrame(f,["위는 속도 · 아래는 위치","받침을 들어요","원래 모양과 비교해요","바닥에 닿은 곳을 보세요","초록 끈 끝을 보세요","꼭대기에서 기다려요","왼쪽 끝에서 오른쪽 끝까지"][i],i===2?"부피":"동작",i===2?"100%":len+"초");
  });
  const face=(x,y,m,c=gold)=>`<g transform="translate(${x} ${y})">`+
    path("M-30 -10L-29 -39L-7 -24H7L29 -39L30 -10",ink,3,c)+oval(0,0,34,c,28)+
    [-13,13].map(a=>oval(a,-5,3,ink,m===2?7:4)).join("")+
    [path("M-9 9Q0 21 9 9"),path("M-9 15Q0 3 9 15"),oval(0,12,6,ink,8),path("M-8 11H8")][m]+"</g>";
  const render=S=>24*S.shot*S.cost;
  const rig=lesson("rig","리깅과 3D","구름 고양이 인형에 움직일 손잡이를 달아요.","리깅 관절 스키닝 보간 렌더",{bone:1,angle:60,skin:1,mood:0,autoArm:1,cost:15,shot:5,turn:0},[
    step("뼈대","인형 안에 막대를 넣어요","종이 인형의 팔을 핀으로 이어 볼까요? 입체 인형 안에 뼈와 조절 장치를 넣는 일을 <b>리깅</b>이라고 해요.",S=>pick(S,"bone","팔에 표시하기","겉모습","뼈대"),S=>S.bone?"파란 선은 뼈, 노란 점은 어깨와 팔꿈치, 손목이에요.":"겉모습만 보면 팔이 어디서 접힐지 알기 어려워요."),
    step("관절","팔꿈치를 축으로 돌려요","시곗바늘이 중심에 붙어 돌듯 손목이 팔꿈치 둘레를 돌아요. 팔을 쭉 편 상태가 0도예요.",S=>slide(S,"angle","굽힌 각도",0,130,"°",5),S=>`${S.angle}도 굽혔어요. 팔꿈치에서 손목까지 길이는 그대로예요.`),
    step("겉살","뼈에 겉살을 붙여요","옷소매처럼 겉살이 뼈를 따라가게 연결하는 걸 <b>스키닝</b>이라고 해요.",S=>pick(S,"skin","겉살","고정","뼈 따라가기")+slide(S,"angle","굽힌 각도",0,130,"°",5),S=>S.skin?"손목까지 소매가 따라가요.":S.angle===0?"팔을 굽혀 차이를 확인해요.":"뼈만 움직여서 소매와 따로 놀 수 있어요.","팔꿈치 근처는 두 뼈의 영향을 나누어 받아야 접힌 모양이 자연스러워요."),
    step("표정","얼굴에도 손잡이를 달아요","가면을 갈아 끼우듯 눈과 입 모양을 한꺼번에 바꿔요.",S=>pick(S,"mood","기분","기쁨","걱정","놀람"),S=>["입꼬리가 올라갔어요.","입꼬리가 처졌어요.","눈이 커지고 입이 벌어졌어요."][S.mood]),
    step("사이 잇기","직접 고른 각도와 견줘요","양 끝 각도 사이를 계산으로 채우는 걸 <b>보간</b>이라고 해요. 손으로 고른 다섯 자세와 비교해요.",S=>pick(S,"autoArm","팔 올리기","직접 그린 자세","고르게 계산")+play(),S=>S.autoArm?"시간에 비례해 각도가 늘어요.":"처음엔 조금씩, 나중엔 크게 각도를 바꿨어요."),
    step("렌더 시간","완성 그림을 뽑아 봐요","입체 장면을 한 장의 그림으로 계산하는 게 <b>렌더링</b>이에요. 한 대로 초당 24칸짜리 영상을 만들어요.",S=>slide(S,"cost","한 장에",5,60,"초",5)+slide(S,"shot","영상 길이",1,20,"초"),S=>`${24*S.shot}장 × ${S.cost}초 = ${num(render(S))}초, 쉬지 않고 ${render(S)/60}분이에요.`,"장마다 걸리는 시간은 달라요. 복잡한 장면도 몇 장 시험해서 평균을 잡아요."),
    step("입체 확인","옆에서도 자세를 확인해요","앞에서 반듯해 보여도 팔이 몸을 뚫을 수 있어요. 블록 인형의 팔을 앞으로 빼며 간격을 확인해요.",S=>pick(S,"turn","팔의 위치","몸 안쪽","몸 앞쪽"),S=>S.turn?"팔과 몸 사이가 벌어졌어요.":"파란 팔이 몸통과 겹쳐 있어요.","입체 모양을 만들고 빛을 비추는 방법은 3D 그래픽(gfx) 앱에서 이어 배워요.")
  ],(S,i)=>{
    if(i===5){
      const a=part("monitor","machine",-130,0,{w:174,d:74,h:150}),b=part("doc","image",145,0,{w:84,d:22,h:102});
      return {scene:{B:[a,b],L:[under(a,S.cost+"초씩"),under(b,24*S.shot+"장")],W:[link(a,b,{flow:go2()})]},hud:["예상",render(S)/60+"분",1]};
    }
    if(i===6){
      const b=part("bar","body",0,0,{w:100,d:80,h:128,m:"sun"});
      return {scene:{B:[b,{...part("bar","head",0,0,{w:78,d:74,h:74,m:"sun"}),z:130},{...part("bar","arm",55,S.turn?100:18,{w:172,d:32,h:32,m:"acc"}),z:82}],L:[under(b,S.turn?"앞으로":"겹침",{dy:120})]},hud:["팔",S.turn?"분리":"겹침",1]};
    }
    if(i===3)return showFrame('<g transform="translate(200 123) scale(2.6)">'+face(0,0,S.mood)+"</g>","구름 고양이","표정",["기쁨","걱정","놀람"][S.mood]);
    const t=Math.min(1,S.time%1.6),a=i===0?32:i===5?(S.autoArm?110*t:[0,6,20,65,110][Math.floor(4*t)]):S.angle;
    const wrist=v=>[222+94*Math.cos(v*Math.PI/180),154-94*Math.sin(v*Math.PI/180)];
    const arm=v=>"M128 154H222L"+wrist(v).join(" ");
    let f=box(70,116,72,109,mint,26)+face(104,87,0)+path(arm(i===2&&!S.skin?0:a),ink,42)+path(arm(i===2&&!S.skin?0:a),"#a7e5db",37)+oval(...wrist(i===2&&!S.skin?0:a),20,gold);
    if(i!==0||S.bone)f+=path(arm(a),blue,8)+oval(128,154,8,gold)+oval(222,154,10,gold)+oval(...wrist(a),8,gold);
    return showFrame(f,"어깨에서 팔꿈치를 거쳐 손목까지","굽힌 각도",Math.round(a)+"°");
  });
  const compose=lesson("compose","촬영과 합성","구름 고양이의 인사를 영상으로 묶어요.","레이어 촬영 합성 입 모양 효과음 출력",{layer:0,front:1,pan:0,zoom:100,light:0,cue:500,music:1,fx:1,exportRate:1},[
    step("그림 층","투명 종이에 나눠 그려요","무대 뒤의 풍경, 배우, 앞의 풀을 따로 그려요. 따로 고칠 수 있는 그림 한 층이 <b>레이어</b>예요.",S=>pick(S,"layer","한 층만 보기","배경","고양이","풀"),S=>["하늘과 언덕은 그대로 두고 쓸 수 있어요.","고양이 둘레의 바둑판은 투명한 자리예요.","풀 사이로 뒤쪽 그림이 보일 수 있어요."][S.layer]),
    step("겹치기","풀 뒤에 숨겨 볼까요","여러 층을 겹쳐 한 화면으로 만드는 걸 <b>합성</b>이라고 해요. 배경 위의 두 층을 바꿔 보세요.",S=>pick(S,"front","맨 앞에 놓을 층","고양이","풀"),S=>S.front?"풀이 고양이 몸을 살짝 가려요.":"고양이가 풀을 가리고 앞으로 나왔어요."),
    step("밀고 확대","화면 안으로 다가가요","창문 너머 풍경처럼 그림을 옆으로 밀거나 키워 카메라가 움직이는 느낌을 내요.",S=>slide(S,"pan","그림 밀기",-60,60,"칸",10)+slide(S,"zoom","확대",100,140,"%",10),S=>`그림을 ${S.zoom}% 크기로 보여 줘요. 가장자리에 빈 곳이 생기는지 살펴보세요.`),
    step("빛과 색","같은 저녁빛으로 물들여요","주황빛 노을에 고양이만 한낮 색이면 따로 붙인 듯해요. 해 둘레에는 빛이 번지는 느낌도 더해요.",S=>pick(S,"light","노을","배경만","색 맞추고 빛 번짐"),S=>S.light?"고양이와 풀에도 따뜻한 빛이 들어요.":"고양이는 푸른빛을 띠고 해의 테두리는 또렷해요."),
    step("입 맞추기","‘야’ 소리에 입을 열어요","초당 24칸에서 대사가 시작하는 자리를 찾아요. 맨 처음 칸을 0번으로 세요.",S=>slide(S,"cue","소리가 날 때",0,875,"밀리초",125)+play(),S=>`24 × ${S.cue/1000} = <b>${24*S.cue/1000}번</b> 칸에서 입을 열어요.`),
    step("소리 층","사뿐, 발소리를 놓아요","악보처럼 시간에 맞춰 소리를 놓는 연습이에요. 아래 두 줄에 효과음과 음악이 들어갈 자리를 표시해요.",S=>pick(S,"fx","발소리","빼기","넣기")+pick(S,"music","배경 음악","빼기","넣기"),S=>`${S.fx?"짧은 두 소리를 발이 닿을 때 놓아요.":"발소리를 뺐어요."} ${S.music?"음악은 길게 깔아요.":"음악 없이 두어요."}`,"소리의 높낮이와 리듬은 소리(music) 앱에서 이어 배워요."),
    step("내보내기","완성 파일을 다시 틀어요","4초 동안의 그림과 소리를 영상 파일로 묶어요. 원래 작업 파일은 층을 살려 따로 보관해요.",S=>pick(S,"exportRate","출력 설정","12 fps","24 fps","30 fps"),S=>`4초에 ${4*[12,24,30][S.exportRate]}칸이에요. 앞뒤가 잘리지 않았는지, 소리가 맞는지 확인해요.`)
  ],(S,i)=>{
    const j=Math.floor(S.time*24)%24,cue=S.cue*24/1000,warm=i===3&&S.light;
    const bg=box(-100,-60,600,320,i===3?"#f3a681":"#b7e5ff")+(warm?list(5,k=>oval(300,64,60-k*7,"#ffe57129",60-k*7,"none")):"")+oval(300,64,25,"#fff1a3",25,"none")+path("M-100 166 Q100 14 234 150Q340 77 500 134V300H-100Z","none",0,"#75b4b5");
    const cat=box(162,119,76,95,warm?"#e77847":blue,28)+face(200,100,i===4?(j>=cue&&j<cue+3?2:3):0,i===3&&!warm?"#c1e3fb":gold);
    const grass=list(13,k=>oval(30*k+20,214,35,warm?"#95773f":"#348b77",48+k%3*12));
    let f=!i?[bg,cat,grass][S.layer]:bg+(i===1&&!S.front?grass+cat:cat+grass);
    if(!i&&S.layer)f=list(240,k=>box(k%20*20,Math.floor(k/20)*20,20,20,(k+Math.floor(k/20))%2?"#d6e0ed":"#eef4fa",0))+f;
    if(i===2)f=`<g transform="translate(${200+S.pan} 120) scale(${S.zoom/100}) translate(-200 -120)">${f}</g>`;
    f='<svg width="400" height="240" overflow="hidden">'+f+"</svg>";
    if(i===4)f+=box(0,186,400,54,ink)+strip(24,j)+box(20+15*cue,190,13,9,mint);
    if(i===5)f+=box(0,170,400,70,ink)+label(55,195,"발소리","white")+label(55,224,"음악","white")+(S.fx?box(123,182,18,15,gold)+box(266,182,18,15,gold):"")+(S.music?box(100,211,280,15,mint):"");
    const fps=[12,24,30][S.exportRate];
    if(i===6)f+=box(0,189,400,51,ink)+strip(fps,-1);
    return showFrame(f,["층 하나만 보기","가려지는 곳을 보세요","밀기와 확대","해 질 무렵","초록은 소리 시작 · 노랑은 현재 칸","소리 배치도","아래는 첫 1초예요"][i],["한 층","맨 앞","크기","노을","현재","소리 층","출력"][i],[["배경","고양이","풀"][S.layer],S.front?"풀":"고양이",S.zoom+"%",warm?"전체":"배경",j+"번",S.fx+S.music+"개",fps+" fps"][i]);
  });
  const jobs=["기획","콘티","작화","채색","촬영","소리"];
  function plan(S){
    const draw=Math.ceil(S.cuts/(S.team+1))*S.hours;
    const times=[2,S.cuts,draw,S.cuts*2,S.cuts,2];
    const base=times.reduce((a,b)=>a+b,0),extra=S.redo*(S.hours+2+1),total=base+extra;
    return {times,base,extra,total,days:Math.ceil(total/S.day),peak:jobs.filter((_,k)=>times[k]===Math.max(...times)).join("·")};
  }
  const pipeline=lesson("pipeline","제작 일정과 분업","작은 상영회까지 며칠이 필요할까요?","기획 콘티 작화 채색 촬영 소리 분업 마감 수정",{job:2,cuts:6,hours:3,team:0,redo:1,day:4,limit:12,name:"구름 고양이의 첫인사"},[
    step("작업 순서","다음 사람에게 뭘 줄까요","릴레이처럼 앞에서 만든 걸 다음에 건네요. 여기서는 여섯 단계를 차례로 끝내요.",S=>picks("단계","job",jobs,S.job),S=>["기획에서 한 줄 이야기와 분량을 정해요.","콘티에서 컷과 시간을 정해요.","작화에서 움직일 그림을 그려요.","채색에서 색 표를 보고 칠해요.","촬영에서 그림을 겹쳐 영상으로 만들어요.","소리를 맞추고 완성본을 확인해요."][S.job],"막대 높이는 예상 시간이에요. 실제로는 목소리를 먼저 녹음하기도 해요."),
    step("시간 어림","컷 수를 시간으로 바꿔요","기획과 소리는 각각 2시간, 콘티와 촬영은 컷당 1시간, 채색은 2시간으로 잡아요. 작화 시간은 직접 정해요.",S=>slide(S,"cuts","분량",2,12,"컷")+slide(S,"hours","한 컷 작화",1,6,"시간"),S=>`혼자 수정 없이 하면 4 + ${S.cuts} × ${4+S.hours} = ${4+S.cuts*(4+S.hours)}시간이에요.`),
    step("분업","작화만 나눠 맡겨요","똑같이 오래 걸리는 컷을 한 사람씩 돌아가며 맡아요. 마지막 사람이 끝나야 함께 채색으로 넘어가요.",S=>pick(S,"team","작화 인원","나","나와 한 명","나와 두 명"),S=>`한 사람당 최대 ${Math.ceil(S.cuts/(S.team+1))}컷이에요. 작화는 ${plan(S).times[2]}시간, 수정 전까지 총 ${plan(S).base}시간이에요.`,"그림 기준을 맞추고 파일을 주고받는 시간은 따로 잡아야 해요."),
    step("막힌 곳","가장 긴 일을 찾아요","가장 높은 막대부터 살펴보세요. 작화를 나누면 다른 일이 더 길어질 수도 있어요.",S=>pick(S,"team","작화 인원","1명","2명","3명"),S=>`가장 오래 걸리는 일은 <b>${plan(S).peak}</b>, ${Math.max(...plan(S).times)}시간이에요.`),
    step("수정","다시 칠할 시간도 넣어요","촬영 뒤 한 사람이 컷을 고쳐요. 작화부터 채색과 촬영까지 다시 해요.",S=>slide(S,"redo","고칠 컷",0,S.cuts,"컷"),S=>`한 컷에 ${S.hours+3}시간씩 ${plan(S).extra}시간이 더 들어요. 총 ${plan(S).total}시간이에요.`,"콘티에서 방향을 확인하면 완성한 컷을 다시 그리는 일을 줄일 수 있어요."),
    step("마감","하루 목표로 쪼개요","하루에 쓸 시간을 정해요. 남은 일이 한 시간뿐이어도 하루를 더 잡아요.",S=>slide(S,"day","하루에",2,8,"시간")+slide(S,"limit","마감까지",3,30,"일"),S=>`${plan(S).total}시간을 나눠 ${plan(S).days}일이 필요해요. ${slack(S)}`,"매일 작업하는 일정이에요. 쉬는 날과 확인받는 날은 달력에 따로 표시해요."),
    step("내 계획표","작품 이름을 붙여요","앞에서 정한 조건으로 계획표를 써 봐요. 컷 수를 줄이면 수정할 컷 수도 그 안으로 줄여요.",S=>editor("작품 이름","name",S.name,1)+slide(S,"cuts","분량",2,12,"컷"),S=>`<b>${esc(S.name.slice(0,26))}</b> · 작화 ${S.team+1}명 · 수정 ${S.redo}컷<br>하루 ${S.day}시간씩 ${plan(S).days}일, 마감 ${S.limit}일. ${slack(S)}`)
  ],(S,i)=>{
    const q=plan(i<2?{...S,team:0}:S),v=i>=4?[...q.times,q.extra]:q.times;
    const B=chart(v,{sp:90,w:54,d:46,unit:156/Math.max(...v),tone:k=>(i===0?k===S.job:i===3?v[k]===Math.max(...v):k===(i>=4?6:2))?"sun":"acc"});
    const L=B.map((b,k)=>(k%2?above:under)(b,(jobs[k]||"수정")+" "+v[k]+"h"));
    // 소리 막대가 낮아져도 촬영 이름표와 세로 간격을 확보해요.
    if(i===1||i===4||i===6)L[4].dy+=28;
    if(i>=5)L.push({id:"due",x:124,y:-160,z:185,dy:-20,text:q.days+"일 / 마감 "+S.limit+"일",tone:q.days>S.limit?"bad":"ok"});
    return {scene:{B,L},hud:i===0?["순서",S.job+1+"번째",1]:["총 시간",(i<4?q.base:q.total)+"시간",1]};
  });
  function slack(S){const d=S.limit-plan(S).days;return d===0?"마감에 딱 맞아요.":Math.abs(d)+(d>0?"일 남아요.":"일 부족해요.");}
  pipeline.changed=S=>{S.redo=Math.min(S.redo,S.cuts);};
  return [persist,keyframe,timing,rig,compose,pipeline];
})();
