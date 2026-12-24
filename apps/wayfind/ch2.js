"use strict";
const [WAYNATURE,STARPATH,SWELL,BIRDGUIDE,VIKING,DEADRECKON]=(()=>{
  const rad=Math.PI/180, sin=a=>Math.sin(rad*a), cos=a=>Math.cos(rad*a);
  const ink="#173554",gold="#ffbe42",red="#ce493b",blue="#126697",mint="#148474",white="#fff";
  const group=(x,y,s,k=1,a=0)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${s}</g>`;
  const oval=(x,y,r,t,c)=>`<ellipse class="n" cx="${x}" cy="${y}" rx="${r}" ry="${t}" style="fill:${c}"/>`;
  const path=(d,c=ink,w=3,f="none")=>`<path class="i" d="${d}" style="stroke:${c};stroke-width:${w};fill:${f};stroke-linejoin:round;stroke-linecap:round"/>`;
  const trace=(a,c,w)=>path("M"+a.map(q=>q.join(",")).join("L"),c,w);
  const label=(x,y,t,c=ink,size=17)=>group(x,y,word(String(t),"S",0,0,0,size,c));
  const arrow=(x,y,X,Y,c=red)=>trace([[x,y],[X,Y]],c,4)+group(X,Y,path("M-12 -6L0 0L-12 6Z",c,2,c),1,Math.atan2(Y-y,X-x)/rad);
  const sun=(x,y)=>oval(x,y,24,24,"#ffca5355")+oval(x,y,16,16,gold)+oval(x-3,y-4,9,9,"#ffe995");
  const star=(x,y,k=1)=>group(x,y,ico("star","S",0,0,0,27,"#fff2ac",1.6,gold),k);
  const bird=(x,y,k=1)=>group(x,y,path("M-24 -7Q-9 -11 0 3Q9 -12 24 -7Q8 -4 0 8Q-9 -3 -24 -7Z",ink,2,ink),k);
  const flock=(x,y)=>bird(x,y)+bird(x-42,y-18,.65)+bird(x+28,y-30,.55);
  const cloud=(x,y)=>group(x,y,path("M-42 8A15 15 0 0 1 -25 -15A23 23 0 0 1 17 -21A17 17 0 0 1 38 -7Q60 15 28 15H-28Z","#83a8be",2,white));
  const island=(x,y,k=1)=>group(x,y,oval(0,3,66,24,"#83d8ce")+oval(0,0,56,18,"#ffe1a0")+
    path("M-45 0L-19 -31L-8 -18L10 -52L46 1Q6 15 -45 0Z","#246c62",2,"#60b478")+
    path("M10 -52L46 1L20 6Z","#358267",1,"#358267")+oval(-23,0,11,6,"#399470"),k);
  function boat(x,y,k=1,type="canoe",angle=0){
    const freight=type==="cargo",long=type==="long",viking=long||freight;
    let s=oval(0,8,69,12,"#28668a44");
    const hull=path("M-69 -15Q-5 7 69 -15L48 9Q5 20 -48 9Z","#582f21",2.5,"#a45636")+path("M-58 -6Q0 12 58 -6","#ffc777",3);
    if(!viking) s+=group(0,-14,hull)+path("M-33 -16V1M30 -16V1",ink,5);
    s+=path("M0 0V-86","#663924",5)+path("M1 -86L27 -80L1 -74Z",red,1,red);
    if(viking){
      s+=path("M-40 -70H40Q30 -46 41 -22H-40Q-51 -46 -40 -70Z",ink,2,"#fff4d6");
      for(let j=-32;j<=28;j+=20)s+=path(`M${j} -68q-9 22 0 44`,red,10);
      if(freight)for(let j=-2;j<=2;j++)s+=group(j*18,-8,cube(-8,-8,0,16,16,14,MAT.card));
    }else s+=path("M-4 -78Q-45 -52 -49 -28L-4 -15Z",ink,2,"#fff4d6")+path("M5 -62L40 -17L5 -14Z",ink,2,gold);
    s+=group(0,0,hull,freight?1.1:1);
    if(long)for(let j=-3;j<=3;j++)s+=path(`M${j*14} 0l-14 23`,ink,3)+oval(j*14,1,5,5,j%2?gold:red);
    return group(x,y,s,k,angle);
  }
  // 화면 중심을 원점으로 둔 등각 수평판
  const bearing=(a,r=168)=>[r*sin(a),-r*.59*cos(a)];
  function dial(n,night=false){
    let s=cyl(0,0,-13,184,13,night?["#173554","#254b73","#102744"]:["#fff7dd","#d6a368","#9e663b"]);
    const c=night?"#c3e6ff":ink;
    for(let i=0;i<n;i++)s+=trace([bearing(i*360/n,180),bearing(i*360/n,i%(n/4)?166:152)],c,3);
    return s+["북","동","남","서"].map((v,i)=>label(...bearing(i*90,206),v,c)).join("");
  }
  SIZE.wayfind2Sky=[350,350,90];
  SIZE.wayfind2Sea=[390,390,80];
  ART.wayfind2Sky=(w,d,h,o)=>group(0,(w+d)/4,o.drawing);
  ART.wayfind2Sea=(w,d,h,o)=>{
    let s=cyl(0,0,-14,202,14,["#b9e8f5","#519fbd","#357794"]);
    for(let i=0;i<29;i++){
      const x=i*83%436-218,y=i*57%238-119;
      if((x/221)**2+(y/127)**2<1)s+=path(`M${x} ${y}q6 4 12 0t12 0`,white,2);
    }
    return group(0,(w+d)/4,s+o.drawing);
  };
  const sea=drawing=>({B:[part("wayfind2Sea","sea",0,0,{drawing})]});
  const sky=drawing=>({B:[part("wayfind2Sky","sky",0,0,{drawing})]});
  const choose=(S,key,title,...opts)=>picks(title,key,opts,S[key]);
  const slide=(S,key,title,min,max,unit,step=1,l=min+unit,r=max+unit)=>range(title,key,S[key],min,max,step,S[key]+unit,l,r);
  const view=(scene,name,value,explain="",controls="")=>({scene,hud:[[name,value,1]],html:controls?ctl(controls)+"<p>"+explain+"</p>":""});
  function lesson(id,title,sub,key,init,rows,acts={}){
    const steps=rows.map(([n,h,b,render,r,concept])=>({
      n,h,b:"<p>"+b+"</p>",r,k:concept?"개념":"직접 해보기",
      c:concept?undefined:S=>render(S).html,scene:S=>render(S).scene
    }));
    return {id,title,sub,key,legend:SIM,init:()=>({step:0,part:0,...init}),acts,enter:()=>{},
      goals:[0,2,4,6].map(i=>[steps[i].h,i]),hud:S=>rows[S.step][3](S).hud,steps};
  }
  const nature=lesson("nature-direction","자연에서 방향 읽기","오늘 뜬 해와 어제의 그림자를 견줘 봐요.","해 시계 그림자 이끼 산바람 해풍",{day:0,hour:9,mark:0,moss:0,wind:0,dark:0},[
    ["해 뜨는 곳","여름 해는 어디서 뜰까요?","해가 드나드는 문은 계절마다 옮겨 가요. 북위 37°에서 북쪽부터 시계 방향으로 잰 각을 <b>방위각</b>이라고 해요.",S=>{
      const a=Math.acos(sin(23.44*sin(S.day*360/365))/cos(37))/rad;
      return view(sky(dial(16)+arrow(0,0,...bearing(a),red)+arrow(0,0,...bearing(-a),blue)+sun(...bearing(a))+oval(...bearing(-a),12,12,blue)),
        "해 뜨는 각",num1(a)+"°",`노란 해는 ${Math.abs(a-90)<.01?"정동쪽":a<90?"동쪽보다 북쪽":"동쪽보다 남쪽"}에서 떠요. 파란 점은 지는 곳으로 ${num1(360-a)}°예요.`,slide(S,"day","춘분을 기준으로", -91,91,"일",1,"겨울","여름"));
    },"평평한 수평선에서 해의 중심을 봐요. 계절 변화는 사인 곡선으로 어림했고 공기가 빛을 휘게 하는 효과는 뺐어요."],
    ["시계 바늘","시침과 12시 사이를 나눠요","북반구 중위도에서 시침이 해 쪽을 향하게 시계를 놓아요. 시침과 12시 사이를 반으로 나눈 빨간 선이 대략 남쪽이에요.",S=>{
      const a=30*(S.hour-12);
      let s=cyl(0,0,-12,163,12,MAT.white);
      for(let j=1;j<=12;j++)s+=label(...bearing(j*30,141),j);
      return view(sky(s+arrow(0,0,...bearing(a,98),ink)+sun(...bearing(a,198))+arrow(0,0,...bearing(a/2,115))),"반으로 나눈 각",Math.abs(a/2)+"°","검은 시침은 한 시간에 30° 돌아요. 빨간 선은 그 절반인 15°씩 돌아요.",slide(S,"hour","해가 가장 높을 때를 12시로 잡아요",7,17,"시"));
    },"표준시와 해가 알려 주는 시각은 다를 수 있어요. 해의 방위각도 일정하게 변하지 않아 오차가 나요."],
    ["막대 그림자","길이가 같은 그림자를 찾아요","평지에 막대를 세우고 오전 그림자 끝을 표시해요. 그 길이로 원을 긋고 오후 그림자가 다시 원에 닿는 때를 찾아요.",S=>{
      const p=[[-120,45],[0,33],[120,45]][S.mark];
      return view(sky(dial(16)+path("M-142 0a142 84 0 1 0 284 0a142 84 0 1 0 -284 0",mint,2)+trace([[0,0],p],"#918d83",9)+oval(-120,45,6,6,red)+(S.mark===2?arrow(-120,45,120,45):"")+cyl(0,0,0,5,96,MAT.card)+sun(-p[0],-110)),"관찰",["오전","한낮","오후"][S.mark],["첫 점은 서쪽에 가까워요.","아직 원 안이에요. 더 기다려요.","첫 점에서 둘째 점으로 이으면 대략 동쪽이에요."][S.mark],choose(S,"mark","그림자 끝 보기","오전","한낮","오후"));
    },"하루 사이 해의 길이 거의 바뀌지 않는다고 본 그림이에요."],
    ["나무 이끼","이끼가 북쪽을 가리킬까요?","나무껍질의 초록 이끼는 물기를 잘 간직하는 자리에서 자라요. 옆 바위가 그늘을 드리우는 쪽을 바꿔 봐요.",S=>{
      const x=S.moss?64:-64;
      return view(sky(dial(8)+cyl(0,0,0,38,104,MAT.card)+oval(x*.54,-38,13,35,mint)+oval(x*1.65,-12,45,40,"#8599a6")+oval(0,-116,78,47,"#458f60")+oval(-36,-136,44,32,"#78bc70")),"그늘",S.moss?"동쪽":"서쪽","그늘이 바뀌면 이끼가 잘 자라는 쪽도 달라져요. 이끼만 보고 북쪽을 정하면 안 돼요.",choose(S,"moss","축축한 바위 자리","서쪽","동쪽"));
    }],
    ["바람의 길","낮과 밤에 바람이 바뀌어요","땅은 물보다 빨리 데워지고 식어요. 맑고 주변 바람이 약할 때 해안이나 산비탈 가까이에서 부는 바람을 살펴봐요.",S=>{
      const night=S.wind%2,m=S.wind>1;
      return view(sea((night?star(-135,-91):sun(-135,-91))+island(113,8,1.6)+(m?island(-96,49,.65):boat(-130,55,.5))+(night?arrow(75,m?-42:0,-75,0):arrow(-75,0,75,m?-42:0))),"가는 쪽",["육지","바다","산 위","골짜기"][S.wind],["낮에는 바다에서 땅으로 해풍이 불 수 있어요.","밤에는 식은 땅에서 바다로 육풍이 불 수 있어요.","낮에는 데워진 비탈을 따라 공기가 올라가요.","밤에는 식은 공기가 비탈을 타고 내려와요."][S.wind],choose(S,"wind","장소와 때","해안 낮","해안 밤","산 낮","산 밤"));
    }],
    ["흐린 밤","별이 가려지면 뭘 볼까요?","출발 전에 동쪽에 봉우리 두 개가 나란히 보였어요. 구름이 별을 가렸지만 산은 아직 보여요.",S=>view(sea(cloud(0,-93)+island(126,-13)+island(171,16,.73)+boat(-115,33,.78)+arrow(-60,18,S.dark?98:-140,S.dark?0:81)),"기준",S.dark?"두 봉우리":"순간 돌풍",S.dark?"같은 자리라면 아까 확인한 동쪽을 다시 찾을 수 있어요.":"갑자기 분 바람은 금세 돌아설 수 있어요.",choose(S,"dark","무엇을 따를까요?","돌풍","두 봉우리"))],
    ["멈출 때","단서가 어긋나면 멈춰요","나침반 바늘과 기억 속 길이 다르게 보여요. 안전한 자리에서 금속 물건을 멀리 두고 다시 재요. 지도와 주변 지형도 맞춰 봐요.",()=>view(sky(dial(32)+arrow(0,0,...bearing(15))+arrow(0,0,...bearing(77),blue)),"판단","다시 확인"),"별과 나침반의 기본 원리는 ancient에서 이어 봐요.",true]
  ]);

  // 적도에서 천구의 북극은 북쪽 지평선에 있어요.
  function heavens(slot,t){
    const a=slot*360/32;
    const pos=u=>[168*sin(a)*cos(u),-99.12*cos(a)-145*sin(a)*sin(u)];
    let s=dial(32,true);
    for(let j=0;j<23;j++)s+=oval(j*67%288-144,j*37%116-58,1.6,1.6,"#9ab6da");
    return s+trace(seq(61,i=>pos(i*3)),"#81cced",2)+trace([[0,0],pos(0)],gold,3)+trace([[0,0],pos(180)],"#88dfe7",3)+star(...pos(t),1.35);
  }
  const stars=lesson("star-path","폴리네시아의 별 길","카누에서 보이는 수평선을 기억해요.","폴리네시아 별 나침반 위도 카누 호쿨레아",{slot:6,phase:40,next:0,lat:12,song:0,voyage:0},[
    ["빈 바다","눈에 안 보이는 길을 이어요","운동장 끝의 골대처럼 먼 섬을 보며 갈 수 있다면 좋겠죠. 섬이 수평선 아래로 사라지면 하늘과 바다에서 방향을 찾게 돼요.",()=>view(sea(star(-137,-97)+star(-60,-122,.65)+island(165,-40,.43)+boat(-44,47,1.3)),"출발","카누"),"폴리네시아 항해자들은 별뿐 아니라 너울과 새의 움직임도 살폈어요.",true],
    ["별의 자리","수평선을 32칸으로 나눠요","적도에서 본 <b>별 나침반</b>이에요. 북쪽 0칸부터 동쪽으로 세요.",S=>{
      const a=S.slot*360/32;
      return view(sky(heavens(S.slot,S.phase)),"한 칸",360/32+"°",`이 별은 ${a}°에서 떠서 ${360-a}°에서 져요. ${S.phase===0?"막 떠올라요.":S.phase===180?"서쪽 하늘 끝에 닿았어요.":S.phase<90?"높아지고 있어요.":S.phase===90?"가장 높아요.":"낮아지고 있어요."}`,range("뜨는 자리","slot",S.slot,1,15,1,S.slot+"칸","북쪽 가까이","남쪽 가까이")+slide(S,"phase","별이 돈 각",0,180,"°",5,"뜰 때","질 때")+playBtn("night","밤 보내기",130));
    },"현대 하와이의 32칸 방식을 빌렸어요."],
    ["별 잇기","다음 길잡이 별을 골라요","서쪽 24칸을 향해 가요. 첫 별이 졌어요. 잠시 뒤 서쪽 수평선에 가까워질 별을 지는 자리로 골라 보세요.",S=>{
      const i=[5,8,11][S.next];
      return view(sky(heavens(i,159)+arrow(0,0,-168,0,red)),"차이",Math.abs(8-i)*11.25+"°",i===8?"목표와 지는 자리가 같아요. 다음 별도 같은 방향에서 져요.":"빨간 선이 목표예요. 이 별을 따라가면 "+(i<8?"북":"남")+"쪽으로 빗나가요.",choose(S,"next","다음 별이 지는 자리","27칸","24칸","21칸"));
    }],
    ["섬의 위도","머리 위로 오는 별을 기억해요","목표 섬은 북위 15°예요. 그곳에서 가장 높을 때 머리 바로 위에 오는 별을 다른 위도에서 보면 어떨까요?",S=>{
      const d=15-S.lat;
      return view(sky(disc(0,0,0,184,ink)+label(-160,0,'남',white)+label(160,0,'북',white)+trace([[0,0],[0,-159]],white,2)+trace([[0,0],[159*sin(d),-159*cos(d)]],gold,3)+star(159*sin(d),-159*cos(d))),"별 높이",90-Math.abs(d)+"°",d?"머리 위에서 "+Math.abs(d)+"° 벗어나요. 높이만 같아도 섬의 북쪽과 남쪽 두 곳이 가능해요.":"바로 머리 위예요. 섬과 같은 위도여도 동서 자리는 몰라요.",slide(S,"lat","내 자리 · 북위",0,30,"°"));
    },"그림은 옆에서 본 각도예요. 별 높이는 수평선에서 위로 재요."],
    ["기억의 노래","순서를 이야기로 묶어요","별 이름과 길을 노래나 이야기로 전하기도 해요. ‘별이 뜨고 너울을 건너 새를 본다’는 연습용 이야기를 한 장면씩 펼쳐요.",S=>view(sea(star(-150,-72)+boat(-115+110*S.song,55,.81)+(S.song?waves(0,5,0,.5):"")+(S.song===2?flock(140,-46):"")),"기억",["별","너울","새"][S.song],["첫 장면은 출발 방향이에요.","두 번째는 별이 가려졌을 때 쓸 단서예요.","마지막은 섬이 가까울 때 살필 단서예요."][S.song],choose(S,"song","장면","처음","가운데","끝")),"옛 노래를 그대로 옮긴 내용은 아니에요."],
    ["다시 항해","카누로 먼 섬에 닿았어요","1976년 카누 호쿨레아는 하와이에서 타히티까지 항해했어요. 미크로네시아의 항해자 마우 피아일루그가 길을 이끌었어요.",S=>view(sea(island(-142,-58,.6)+island(133,81,.67)+trace([[-142,-58],[133,81]],blue,3)+boat(-99+95*S.voyage,-25+47*S.voyage,.68)),"항해",["하와이","바다","타히티"][S.voyage],["두 선체를 나란히 이은 카누예요.","현대 항법 기기에 기대지 않고 길을 찾았어요.","전통 항해술을 다시 배우는 데 힘이 됐어요."][S.voyage],choose(S,"voyage","여정 따라가기","출발","중간","도착")),"장소의 배치와 항로는 간단히 그렸어요."],
    ["남은 질문","어디까지 알 수 있을까요?","옛 항해자들도 지금과 비슷한 순서로 별자리를 익혔을 거라는 설이 있어요. 섬마다 가르친 순서를 보여 주는 자료는 한정돼 있어요.",()=>view(sky(heavens(6,90)+boat(0,58,.8)),"옛 수업 순서","자료 부족"),"오늘의 재현 항해는 그 방법으로 갈 수 있음을 보여 줘요. 옛사람이 쓴 방법까지 하나로 정해 주지는 않아요.",true]
  ],{night:S=>{S.phase=S.phase>=180?0:Math.min(180,S.phase+5);return S.phase<180;}});

  // 마루를 진행 방향과 직각으로 놓고 수면을 비스듬히 내려다봐요.
  function waves(a,n,bend=0,k=1){
    let s="";
    for(let j=0;j<n;j++){
      const u=(j-(n-1)/2)*240/n;
      const points=seq(41,i=>{
        const v=(i-20)*7, f=u-(u>0?bend*(1-Math.abs(v)/140):0);
        return [k*(f*sin(a)+v*cos(a)),k*.57*(-f*cos(a)+v*sin(a))];
      });
      s+=trace(points,blue,5)+trace(points.map(([x,y])=>[x,y-4]),white,3);
    }
    return s;
  }
  const swell=lesson("swell","파도와 너울 읽기","긴 물결이 배를 어느 쪽으로 흔들까요?","너울 바람 파도 굴절 간섭",{kind:1,bend:1,dir:90,body:0,phase:60,near:0,storm:0},[
    ["파도 간격","잔물결과 긴 물결을 나눠요","빗살처럼 촘촘한 파도가 있는가 하면 멀찍이 줄을 맞춘 파도도 있어요. 바람이 만든 곳을 벗어나 전해지는 파도를 <b>너울</b>이라고 해요.",S=>view(sea(waves(90,S.kind?5:15)+boat(0,16,.72)),"물결 간격",S.kind?"넓어요":"좁아요",S.kind?"지금 바람이 약해도 먼바다에서 긴 파도가 와요.":"이곳에서 부는 바람이 짧은 파도를 만들고 있어요.",choose(S,"kind","어디서 왔나요?","바로 여기","먼바다")),"간격만으로 생긴 곳을 확정할 수는 없어요."],
    ["섬 둘레","얕은 곳에서 물결이 꺾여요","섬 가까이 바닥이 얕아지면 물결이 느려질 수 있어요. 먼저 얕은 곳에 닿은 부분이 뒤처지며 줄이 휘는 현상을 <b>굴절</b>이라고 해요.",S=>view(sea(waves(90,8,S.bend*30)+island(104,0,.74)+arrow(-157,100,-38,100)),"뒤처짐",["없음","작음","큼"][S.bend],S.bend?"왼쪽에서 오는 물결 가운데가 뒤처져요. 마루에 직각인 진행 방향도 바뀌어요.":"같은 깊이로 가정하면 섬에 닿기 전까지 줄이 곧아요.",choose(S,"bend","섬 앞 바닥","같은 깊이","조금 얕게","더 얕게")),"휘는 정도는 원리를 보여 주려고 과장했어요."],
    ["몸으로 읽기","어느 쪽이 먼저 들릴까요?","배 바닥에 누워 머리 방향을 정해요. 빨간 화살표는 너울이 가는 쪽이에요. 노란 점이 머리예요.",S=>{
      const a=S.dir,b=S.body?0:90,v=cos(a-b);
      return view(sea(waves(a,6)+arrow(...bearing(a+180,175),...bearing(a,176))+group(0,0,oval(0,0,79,26,"#935131")+oval(0,0,65,18,"#efc689")+path("M-43 0H23",ink,14)+oval(39,0,11,11,gold),1,b-90)),"발에서 머리 쪽 성분",Math.round(v*100)+"%",Math.abs(v)<.01?"옆에서 와요. 머리와 발이 거의 함께 들려요.":v>0?"발부터 들리고 머리 쪽으로 전해져요.":"머리부터 들리고 발 쪽으로 전해져요.",slide(S,"dir","북쪽부터 시계 방향",0,315,"°",45)+choose(S,"body","머리 두기","동쪽","북쪽"));
    },"몸을 따라가는 성분은 머리 쪽이면 양수, 발 쪽이면 음수예요."],
    ["겹친 파도","두 높이를 더해 봐요","두 물결이 한 점을 지날 때 잔잔한 수면보다 높은 곳은 더하고 낮은 곳은 빼요. 이렇게 겹치는 현상을 <b>간섭</b>이라고 해요.",S=>{
      const curve=(y,f,c)=>trace(seq(161,i=>[i*2.5-200,y-f(i*4.5)*22]),c,4);
      return view(sea(curve(-75,sin,blue)+curve(-12,a=>sin(a+S.phase),mint)+curve(65,a=>sin(a)+sin(a+S.phase),red)),"합친 진폭",num1(2*cos(S.phase/2)),S.phase===180?"마루와 골이 만나 빨간 선이 평평해져요.":"위 두 줄을 더한 결과가 빨간 선이에요. 각 물결의 진폭은 1이에요.",slide(S,"phase","두 물결의 어긋남",0,180,"°",15));
    },"같은 방향으로 가고 길이도 같은 작은 물결을 가정했어요."],
    ["돌아온 물결","바위에서 물결이 되돌아와요","벽에 부딪혀 돌아오는 메아리처럼 가파른 바위 해안은 물결 일부를 돌려보내요. 들어오는 줄과 되돌아오는 줄을 찾아봐요.",S=>view(sea(waves(90,5)+(S.near?island(150,5)+group(63,10,waves(245,5,0,.56))+arrow(93,65,-26,91):"")+arrow(-177,-73,-67,-73)),"방향",S.near?"두 갈래":"한 갈래",S.near?"서로 다른 줄이 겹쳐요. 근처에 물결을 돌려보낸 곳이 있을 수 있어요.":"지금은 한 방향에서 들어오는 줄만 보여요.",choose(S,"near","해안 조건","먼바다","바위 옆"))],
    ["머릿속 지도","섬 사이의 물결을 기억해요","폴리네시아 항해자 일부가 섬마다 달라지는 너울을 머릿속 지도처럼 묶어 기억했다는 설이 있어요.",()=>view(sea(waves(90,7,31)+island(-121,-45,.72)+island(125,53,.9)+boat(0,35,.65)),"기억할 것","섬과 물결"),"마셜 제도의 막대 지도는 미크로네시아의 사례예요. 다른 지역도 똑같이 썼다고 볼 수는 없어요.",true],
    ["바뀐 날씨","어제의 기준을 다시 살펴요","어제는 동쪽으로 가던 너울을 기준으로 삼았어요. 다른 폭풍에서 새 너울이 오면 기준을 그대로 써도 될까요?",S=>view(sea(waves(90,5)+(S.storm?waves(0,7)+cloud(83,-87):"")+boat(-52,63,.76)),"너울",S.storm?"두 방향":"한 방향",S.storm?"새 줄을 옛 줄로 착각하면 방향을 잘못 잡아요. 별 같은 다른 기준과 맞춰 봐요.":"어제와 같은 줄이 보이지만 방향을 다시 확인해요.",choose(S,"storm","바다 상태","어제와 비슷함","새 너울도 옴"))]
  ]);

  const birds=lesson("bird-guide","새와 구름이 알려 주는 땅","수평선 너머 섬의 흔적을 모아 봐요.","바다새 구름 산호초 수온 까마귀",{home:0,hours:4,heat:1,water:0,raven:0,birds:1,clouds:0,reef:0},[
    ["저녁의 새","둥지로 가는 길을 짚어요","학교가 끝나면 집으로 돌아가듯 번식기에 저녁마다 둥지로 돌아가는 새가 있어요. 이 무리는 해 질 무렵 오른쪽인 동쪽으로 날아요.",S=>view(sea(sun(-161,-74)+flock(56,-32)+arrow(-55,1,133,1)+boat(0,86,.6)+island(S.home?166:-166,58,.62)),"섬 예상",S.home?"동쪽":"서쪽",S.home?"새가 향하는 쪽과 맞아요. 그쪽에 둥지가 있을 수 있어요.":"새가 떠나온 쪽이에요. 먹이를 찾던 바다일 수 있어요.",choose(S,"home","어느 쪽에 섬을 놓을까요?","서쪽","동쪽")),"바다에서 밤을 보내는 종도 있어요. 먼저 새의 습성을 알아야 해요."],
    ["비행 거리","갔다 올 시간도 남겨요","예시로 시속 30km로 나는 새를 생각해요. 하루 비행 시간을 반씩 나눠 곧장 갔다 돌아오면 둥지에서 얼마나 멀어질까요?",S=>view(sea(island(-153,7,.8)+arrow(-111,-18,-111+36*S.hours,-18)+arrow(-111+36*S.hours,27,-111,27,blue)+bird(-111+36*S.hours,-43)),"편도",15*S.hours+"km",`하루에 30 × ${S.hours} = ${30*S.hours}km를 날아요. 절반인 ${15*S.hours}km가 편도 거리예요.`,slide(S,"hours","하루 비행 시간",1,8,"시간")),"속력은 예시 값이에요. 먹이를 찾아 빙빙 돌면 같은 시간에 덜 멀어져요."],
    ["섬 위 구름","같은 자리에 구름이 남아요","햇빛에 달궈진 섬 위에서 축축한 공기가 올라가요. 위에서 식으면 수증기가 작은 물방울로 바뀌어 구름이 생길 수 있어요.",S=>view(sea(island(58,60,1.3)+sun(-138,-72)+(S.heat?arrow(44,0,44,-63)+arrow(83,1,83,-63)+cloud(62,-94):"")),"상승 기류",S.heat?"강함":"약함",S.heat?"구름이 흘러가도 그 자리에서 새 구름이 자랄 수 있어요.":"공기가 덜 올라가면 섬이 있어도 구름이 안 생길 수 있어요.",choose(S,"heat","섬이 데워진 정도","약하게","강하게"))],
    ["바다 색깔","바닥과 물의 경계를 살펴요","얕은 모래밭이나 산호초 위에서는 바닥에서 빛이 돌아와 바다가 밝게 보일 수 있어요. 수온이 달라지는 경계도 살펴요.",S=>view(sea((S.water?oval(86,0,120,76,"#87c9db")+path("M41 -120Q-51 -60 10 0T1 120",blue,4)+label(-89,40,"찬물")+label(106,40,"따뜻한 물"):oval(86,0,130,78,"#67d8c4")+oval(86,0,85,46,"#b2efda")+island(110,-7,.6))+boat(-119,-6,.67)),"관찰",S.water?"수온 차":"물빛 차",S.water?"다른 해류가 만나는 먼바다에서도 수온이 달라져요.":"밝은 물빛은 얕은 곳의 단서예요. 물속 생물도 색을 바꿔요.",choose(S,"water","비교할 것","물빛","수온"))],
    ["옛이야기","날려 보낸 새가 돌아왔어요","아이슬란드로 향하던 플로키가 까마귀를 날려 보냈다는 이야기가 전해져요. 새가 돌아오는 경우와 계속 나는 경우를 견줘요.",S=>view(sea(boat(-115,35,1,"long")+bird(S.raven?147:-46,-55)+(S.raven?arrow(-61,-12,166,-12):path("M-65 -54C145 -120 145 66 -17 24",red,4)+arrow(-17,24,-60,12))),"까마귀",S.raven?"계속 날아요":"돌아와요",S.raven?"그쪽을 살필 이유는 생겨요. 땅에 닿았는지는 보이지 않아요.":"쉬려고 돌아올 수도 있어요. 근처에 땅이 없다고 단정할 수 없어요.",choose(S,"raven","새의 행동","배로 돌아옴","앞으로 날아감")),"전해 오는 이야기라서 실제 항해 절차를 확인한 기록과는 달라요."],
    ["단서 모으기","같은 쪽을 가리키나요?","동쪽에서 본 단서를 하나씩 켜 보세요. 서로 다른 까닭으로 생긴 단서가 한쪽에 모이면 그쪽을 더 살펴볼 만해요.",S=>{
      const n=S.birds+S.clouds+S.reef;
      return view(sea(boat(-129,33,.86)+(S.reef?oval(121,47,89,42,"#5ed8be"):"")+(S.clouds?cloud(125,-85):"")+(S.birds?flock(61,-5):"")),"모은 단서",n+"개",n>=2?"여러 단서가 동쪽에 모였어요. 같은 날씨의 영향인지도 따져 봐요.":n?"다른 단서도 찾아봐요.":"아직 판단할 근거가 없어요.",["birds","clouds","reef"].map((key,i)=>`<button type="button" class="btn pick${S[key]?"":" plain"}" data-set="${key}" data-val="${1-S[key]}" aria-pressed="${!!S[key]}">${["저녁 새","구름","밝은 물"][i]}</button>`).join(" "));
    },"단서 개수가 곧 확률은 아니에요. 얼마나 자주 맞는지 알려면 여러 번 관찰한 자료가 필요해요."],
    ["믿을 때","다음 날에도 같은지 살펴요","한 번 본 새 떼는 물고기를 따라갔을 수 있어요. 같은 자리에서 여러 저녁에 걸쳐 같은 종이 같은 쪽으로 돌아가는지 확인해요.",()=>view(sea(flock(-96,-15)+flock(96,-39)+arrow(-131,52,129,52)),"확인할 것","반복되는 행동"),"육지가 있을 법한 방향을 알아도 암초와 물 깊이까지 알 수는 없어요.",true]
  ]);

  const vikings=lesson("viking-nav","바이킹의 항해","북대서양에서 길을 짚은 흔적을 찾아요.","바이킹 긴 배 상선 태양석 편광 위도",{cargo:0,route:1,sign:0,turn:45,season:1,parallel:60,source:0},[
    ["배 고르기","노가 많을까요, 짐칸이 클까요?","달리기 선수처럼 길고 날씬한 배가 있는가 하면 배가 불룩한 짐배도 있어요. 바이킹 시대 배의 쓰임을 견줘 봐요.",S=>view(sea(boat(0,41,S.cargo?1.42:1.69,S.cargo?"cargo":"long")),"쓰임",S.cargo?"짐 나르기":"빠른 이동",S.cargo?"폭이 넓고 깊은 상선은 무거운 짐을 싣기 좋아요.":"길고 좁은 배 양옆에 여러 사람이 앉아 노를 저을 수 있어요.",choose(S,"cargo","배의 모양","긴 배","상선")),"범선이 바람을 쓰는 법과 경도를 재는 시계는 heritage에서 이어 봐요."],
    ["북대서양","섬을 거쳐 서쪽으로 가요","노르웨이에서 아이슬란드를 거쳐 그린란드로 가는 길을 펼쳐 봐요. 같은 위도를 이은 가로선과 섬의 위치를 견줘요.",S=>view(sea(trace([[-206,0],[206,0]],blue,3)+island(168,26,.62)+island(0,-37,.65)+island(-157,36,.86)+arrow(129,6,39,-26)+arrow(-41,-21,-99,12)+boat([144,0,-130][S.route],[69,14,86][S.route],.57,"cargo")),"위치",["노르웨이","아이슬란드","그린란드"][S.route],["오른쪽이 동쪽이에요. 서쪽으로 출발해요.","그림에서는 기준선보다 북쪽으로 올라왔어요.","이번 도착지는 기준선보다 남쪽이에요."][S.route],choose(S,"route","항로 따라가기","출발","중간 섬","도착")),"실제 항로는 바람과 얼음에 따라 달랐어요. 섬 사이 거리와 방향을 단순하게 그렸어요."],
    ["낮의 단서","해와 새는 다른 걸 알려 줘요","북대서양에서 해가 가장 높을 때는 남쪽에 보여요. 해안에 둥지를 튼 새는 땅이 어느 쪽인지 짐작하게 해 줘요.",S=>view(sea(boat(0,5,.87,"long")+(S.sign?flock(135,-32)+arrow(55,39,161,39):sun(0,106)+arrow(0,30,0,77))),"추리",S.sign?"땅의 방향":"남쪽",S.sign?"둥지로 향하는 새인지 살펴야 해요.":"그림 아래가 남쪽이니 오른쪽은 동쪽이에요.",choose(S,"sign","살펴볼 단서","한낮의 해","저녁의 새"))],
    ["태양석","빛을 거르는 판을 돌려요","빛이 특정 방향으로 치우쳐 흔들리는 걸 <b>편광</b>이라고 해요. 안개 낀 날 태양석으로 하늘빛의 편광을 살펴 해를 찾았다는 설이 있어요.",S=>{
      const f=cos(S.turn)**2;
      let s=cyl(0,0,-15,145,15,MAT.navy)+disc(0,0,1,127,"#102943")+oval(0,0,154,89,`rgba(255,225,124,${f})`);
      for(let i=-4;i<=4;i++){
        const point=t=>[i*25*cos(S.turn)+t*sin(S.turn),.58*(i*25*sin(S.turn)-t*cos(S.turn))],r=Math.sqrt(145**2-(i*25)**2);
        s+=trace([point(-r),point(r)],"#658597",3);
      }
      return view(sky(s+arrow(0,0,...bearing(S.turn,138),red)),"통과한 빛",Math.round(f*100)+"%",`빛과 판의 방향이 ${S.turn}° 벌어졌어요. ${S.turn===90?"서로 직각이라 빛이 막혀요.":"방향이 가까울수록 밝아요."}`,slide(S,"turn","판을 돌린 각",0,180,"°",5));
    },"바이킹의 태양석 사용은 확정되지 않았어요. 여기서는 한 방향으로 편광된 빛과 이상적인 편광판을 써요."],
    ["그림자판","막대 끝의 자취를 맞춰요","눈금이 있는 나무판에 막대를 세워 그림자 자취로 방향을 맞췄다는 설이 있어요. 같은 곳에서 계절만 바꿔 봐요.",S=>{
      const a=30+[-23.44,0,23.44][S.season],len=10*cos(a)/sin(a);
      return view(sky(dial(16)+trace([[-90,-23],[0,-10],[90,-23]],red,3)+trace([[0,0],[0,-len]],ink,8)+cyl(0,0,0,5,10,MAT.card)+sun(0,125)),"정오 그림자",num1(len)+"cm",S.season===1?"춘분 기준선의 가운데에 닿아요.":"해의 높이가 달라져 춘분 기준선과 어긋나요.",choose(S,"season","북위 60°의 한낮","동지","춘분","하지"));
    },"높이 10cm 막대의 정오 그림자 길이만 계산했어요. 빨간 곡선은 예시예요."],
    ["위도 따라","같은 경도 차도 거리가 달라요","지구를 귤로 보면 꼭지로 갈수록 가로로 두른 띠가 짧아져요. 같은 위도를 따라 서쪽으로 경도 10°만큼 가 봐요.",S=>{
      const k=cos(S.parallel);
      return view(sky(oval(0,0,151,151,"#77c7de")+oval(0,0,151,29,"#539abd")+oval(0,-145*sin(S.parallel),151*k,29*k,"#b0eed6")+arrow(140*k,-145*sin(S.parallel),-140*k,-145*sin(S.parallel))),"서쪽 거리",num(6371*10*rad*k)+"km","적도에서 약 1,112km인 거리에 위도의 코사인을 곱해요. 북쪽으로 갈수록 짧아져요.",slide(S,"parallel","북위",0,75,"°",5));
    },"지구 반지름을 6,371km로 둔 오늘날의 예시 계산이에요. 화살표는 서쪽 방향만 나타내요."],
    ["남은 흔적","발굴과 기록을 나눠 봐요","배의 나무 조각에 남은 노 구멍과 후대 이야기에 나오는 돌은 서로 다른 질문에 답해 줘요.",S=>{
      const a=part(S.source?"doc":"pack","find",-130,0,{w:97,d:62,h:95}),b=part("person","reader",116,0,{h:115});
      return view({B:[a,b],L:[under(a,S.source?"이야기 기록":"발굴품 상자"),above(b,"연구자")]},"근거",S.source?"글":"물건",S.source?"돌 이야기가 전해졌다는 근거예요. 배에서 어떻게 썼는지는 더 살펴야 해요.":"나무에 난 구멍을 재면 노의 배치를 복원하는 데 도움이 돼요.",choose(S,"source","어떤 자료일까요?","노 구멍","돌 이야기"));
    }]
  ]);

  // 한 칸은 1km예요. 동쪽으로 가는 동안 북쪽 해류를 따로 더해요.
  function drift(n,current,correct=false,fix=0){
    const start=[-161,53],plan=[start],actual=[start];
    for(let j=1;j<=n;j++){
      plan.push([start[0]+60*j,53]);
      actual.push([start[0]+60*j,53-10*j*current]);
    }
    const [x,y]=actual[n];
    let s=trace(plan,blue,5)+trace(actual,red,3);
    for(let j=0;j<=n;j++){
      s+=oval(...plan[j],6,6,blue)+oval(...actual[j],4,4,red);
    }
    if(current)s+=arrow(x,49,x,y,correct?mint:red);
    if(correct)s+=island(200,-12,.57)+island(25,-86,.59)+trace([[200,-12],[x,y],[25,-86]],mint,2);
    if(correct)s+=group(x,fix?y:53,path('M-13 0a13 13 0 1 0 26 0a13 13 0 1 0 -26 0',ink,4));
    return sea(s+boat(x,y,.55)+label(-94,85,"출발 → 동쪽")+label(70,87,correct?"검은 원은 기록 위치":n+"구간"));
  }
  const dead=lesson("dead-reckoning","속도×시간으로 위치 어림하기","출발점부터 지나온 길을 한 줄씩 더해요.","추측 항법 속력 시간 해류 오차 보폭",{speed:5,time:3,heading:0,length:4,seconds:8,current:2,count:3,fix:0,stride:70,stepsTaken:600},[
    ["첫 위치","속력에 시간을 곱해요","눈을 감고도 몇 걸음 갔는지 세면 출발점에서 얼마나 왔는지 짐작할 수 있어요. 배의 방향과 속력, 시간으로 자리를 짚는 방법이 <b>추측 항법</b>이에요.",S=>{
      const km=S.speed*S.time,x=-155+km*8;
      return view(sea(oval(-155,26,8,8,blue)+arrow(-155,26,x,26)+boat(x,19,.69)+label(0,81,"동쪽으로 "+km+"km")),"동쪽",km+"km",`시속 ${S.speed}km × ${S.time}시간 = ${km}km예요. 물이 흐르지 않고 속력이 일정하다고 봐요.`,slide(S,"speed","예시 속력",2,8,"km/h")+slide(S,"time","지난 시간",1,5,"시간"));
    }],
    ["구간 잇기","지난 끝점에서 다시 출발해요","동쪽으로 6km 간 뒤 방향을 바꿔요. 파란 선 끝에 두 번째 구간을 그어 봐요. 지나온 길과 출발점까지 곧은 거리는 다를 수 있어요.",S=>{
      const a=S.heading*90,dx=6+S.length*sin(a),dy=S.length*cos(a),x=-78+22*dx,y=-14*dy;
      return view(sea(trace([[-78,0],[x,y]],white,8)+arrow(-78,0,54,0,blue)+arrow(54,0,x,y)+boat(x,y,.47)),"직선거리",num1(Math.hypot(dx,dy))+"km",`두 구간을 더하면 ${6+S.length}km예요. 끝점은 출발점에서 동서로 ${Math.abs(Math.round(dx))}km, 남북으로 ${Math.abs(Math.round(dy))}km 떨어져요.`,choose(S,"heading","두 번째 방향","북","동","남","서")+slide(S,"length","두 번째 거리",1,6,"km"));
    }],
    ["통나무 재기","나뭇조각이 뒤로 가는 때를 재요","물에 띄운 나뭇조각이 뱃머리에서 배 뒤까지 지나가는 시간을 재요. 물과 함께 떠 있는 조각을 배가 앞질러 가는 거예요.",S=>view(sea(boat(0,0,1.48)+group(98-196*8/S.seconds,48,cube(-14,-5,0,28,10,9,MAT.card))+arrow(-99,76,99,76,blue)+label(0,101,"두 표지 사이 12m")),"물에 대한 속력",num1(12/S.seconds)+"m/s",`예시 거리 12m를 ${S.seconds}초로 나눠요. 그림은 8초 뒤 조각의 자리예요.`,slide(S,"seconds","뒤까지 걸린 시간",8,24,"초")),"배와 조각이 함께 해류에 밀리면 땅을 기준으로 한 속력은 이 값과 달라요."],
    ["옆으로 밀림","물도 함께 움직여요","배는 물을 가르며 동쪽으로 시속 6km로 가요. 파란 점은 예상 위치예요. 북쪽으로 흐르는 물이 배를 얼마나 밀까요?",S=>view(drift(1,S.current),"한 시간 오차",S.current+"km",S.current?`한 시간 뒤 동쪽 6km에 북쪽 ${S.current}km가 더해져요. 빨간 선이 실제로 간 길이에요.`:"물이 흐르지 않아 두 위치가 겹쳐요.",slide(S,"current","예시 해류 속력",0,3,"km/h"))],
    ["다섯 구간","같은 쪽 오차가 쌓여요","한 시간씩 동쪽으로 가요. 파란 예상 지점과 빨간 실제 위치를 견줘요.",S=>view(drift(S.count,S.current),"누적 오차",S.count*S.current+"km",`동쪽으로 ${6*S.count}km 갔어요. 북쪽 오차는 ${S.current} × ${S.count} = ${S.current*S.count}km예요.`,slide(S,"current","북쪽 해류",0,3,"km/h")+slide(S,"count","지난 구간",1,5,"구간")+playBtn("sail","다섯 구간",680)),"해류가 반대로 흐르면 오차가 줄기도 해요."],
    ["다시 잡기","두 섬으로 위치를 고쳐요","이번엔 북쪽으로 시속 2km인 해류 속에서 5시간을 갔어요. 지도에 있는 두 섬을 알아보고 각 섬에서 배 쪽으로 선을 그어요.",S=>view(drift(5,2,true,S.fix),"남은 오차",S.fix?"0km":"10km",S.fix?"두 선이 만나는 빨간 점으로 기록을 옮겼어요. 여기서 다음 구간을 시작해요.":"파란 끝점은 두 선이 만나는 곳보다 10km 남쪽이에요.",choose(S,"fix","다음 출발점","파란 끝점","두 선의 교점")),"방향을 정확히 재고 섬을 제대로 알아본 예예요. 실제 관측에도 오차가 있어요."],
    ["걸음으로","걸음 수로 걸은 길을 재요","이번에는 육지예요. 한 걸음에 나아간 평균 거리에 걸음 수를 곱해요. 곧은 길에서 한 걸음 길이를 바꿔 보세요.",S=>{
      const m=S.stride*S.stepsTaken/100,x=-193+m*.45;
      return view(sky(disc(0,0,0,190,"#d9edc9")+path("M-197 24H200","#d4b385",48)+seq(13,i=>oval(-188+i*31,20+i%2*10,8,4,"#805d40")).join("")+trace([[-193,51],[x,51]],mint,5)+group(x,24,man(0,0,0,79,"acc"))),"걸은 거리",m+"m",`${S.stride}cm × ${S.stepsTaken}걸음 ÷ 100 = ${m}m예요. 오르막에서 걸음이 짧아지면 평지 값은 거리를 크게 잡아요.`,slide(S,"stride","한 걸음",40,85,"cm",5)+slide(S,"stepsTaken","걸음 수",100,1000,"걸음",100));
    }]
  ],{sail:S=>{S.count=S.count===5?1:S.count+1;return S.count<5;}});
  return [nature,stars,swell,birds,vikings,dead];
})();

