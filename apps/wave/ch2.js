"use strict";
const [RESCURVE,RESSTRUCT,WAVEPARAM,STRINGV,REFLECT]=(()=>{
  const tau=2*Math.PI, fmt=v=>String(+v.toFixed(2)), blue="var(--acc)", gold="#e88b19", ink="#35445f";
  const bead=(a,c,r=6)=>{
    const [u,v]=P(...a);
    return '<circle cx="'+u+'" cy="'+v+'" r="'+r+'" style="fill:'+c+'"/><circle class="n" cx="'+(u-r*.3)+'" cy="'+(v-r*.35)+'" r="'+r*.27+'" style="fill:white"/>';
  };
  // 정적인 힘으로 1 mm 늘어나는 용수철의 정상 상태 진폭
  const amp=(f,d,f0=10)=>1/Math.hypot(1-(f/f0)**2,2*d*f/f0);
  SIZE.wave2Plot=[420,42,222];
  ART.wave2Plot=(w,d,h,o)=>{
    const pt=(f,a)=>[10+20*f,24,14+16*a], dot=f=>pt(f,amp(f,o.loss));
    let s=cube(0,0,0,w,d,10,MAT.navy)+cube(5,12,10,w-10,8,h-10,MAT.white);
    for(let j=0;j<=12;j+=3) s+=line([pt(0,j),pt(20,j)],"#b9c8da",1)+(j?word(String(j),"F",21,26,10+j*16,14,ink):"");
    for(let i=0;i<=20;i+=5) s+=line([pt(i,0),pt(i,12)],"#b9c8da",1)+word(i+"","F",10+20*i,26,25,14,ink);
    if(o.full) s+=line(seq(201,i=>dot(i/10)),blue,4);
    if(o.width) s+=line([pt(10-o.width/2,1/(2*o.loss*Math.SQRT2)),pt(10+o.width/2,1/(2*o.loss*Math.SQRT2))],gold,6);
    for(const f of o.marks) s+=bead(dot(f),ink,5);
    return s+line([pt(o.freq,0),dot(o.freq)],gold,3)+bead(dot(o.freq),gold,8);
  };
  SIZE.wave2Bridge=[420,80,166];
  ART.wave2Bridge=(w,d,h,o)=>{
    let s="";
    for(const i of [16,w-36]) s+=cube(i,6,0,20,d-12,72,MAT.steel);
    const lift=i=>o.rise*Math.sin(Math.PI*i/20);
    for(let i=0;i<20;i++) s+=cube(i*21,0,72+lift(i),21,d,10,MAT.navy);
    for(const j of [5,d-5]){
      for(let i=0;i<=20;i+=2) s+=line([[21*i,j,82+lift(i)],[21*i,j,108+lift(i)]],ink,3);
      s+=line(seq(21,i=>[21*i,j,108+lift(i)]),blue,4);
    }
    return s+seq(4,i=>man(84+i*84,40,82+lift(4+i*4),48,i%2?"sun":"acc")).join("");
  };
  SIZE.wave2String=[520,50,204];
  ART.wave2String=(w,d,h,o)=>{
    const at=(u,v=0)=>[10+500*u,25,102+v], pts=o.samples.map((v,i)=>at(i/160,o.along?0:v));
    let s=cube(0,0,0,w,d,8,MAT.steel);
    for(let i=0;i<=20;i++) s+=line([[10+i*25,26,9],[10+i*25,i%5?36:48,9]],ink,2);
    s+=line([at(0),at(1)],"#8498ae",2,'stroke-dasharray="6 6"');
    if(o.end==="fixed"||o.end==="free"){
      s+=cyl(510,25,8,6,192,MAT.navy)+cyl(510,25,pts[160][2]-6,12,12,o.end==="free"?MAT.sun:MAT.bad);
    }else if(o.end==="sink") for(let i=0;i<5;i++) s+=cube(465+i*10,12,44,9,26,116,MAT.teal);
    if(o.join){
      s+=line(pts.slice(80),"#8e72c9",o.size*5)+line(pts.slice(0,81),blue,5)+bead(pts[80],gold);
    }else s+=line(pts,blue,o.size||5);
    if(o.balls) for(let i=0;i<=160;i+=5) s+=bead(o.along?at(i/160+o.samples[i]/590):pts[i],i===80?gold:ink,i===80?9:5);
    if(o.mark) s+=line(o.mark.map(a=>at(...a)),gold,4)+o.mark.map(a=>bead(at(...a),gold)).join("");
    return s;
  };
  const slider=(S,label,key,min,max,inc,unit)=>range(label,key,S[key],min,max,inc,S[key]+unit,min+unit,max+unit);
  const explain=(control,t)=>ctl(control)+"<p>"+t+"</p>";
  const tick=["run",16], play=()=>playBtn("run","움직이기",16);
  const step=(n,h,b,c,r,scene,hud,auto)=>({n,h,b:"<p>"+b+"</p>",k:c?"직접 해보기":"개념",c,r,scene,hud,auto});
  const lesson=(id,title,sub,key,initial,steps,acts={},enter=()=>{})=>({
    id,title,sub,key,legend:SIM,init:()=>({step:0,part:0,time:0,...initial}),steps,
    goals:steps.map((a,i)=>[a.n,i]),hud:S=>steps[S.step].hud(S),
    enter:S=>{S.time=0;enter(S);},acts:{run:(S,dt)=>{S.time+=dt;},...acts}
  });
  const pair=(k,v,l,u)=>[[k,v,0],[l,u,1]];
  const rope=(fn,left,right,opts={})=>({
    B:[part("wave2String","string",0,0,{samples:seq(161,i=>fn(i/160)),...opts})],
    L:[{id:"left",x:-204,y:0,z:204,dy:-18,text:left},{id:"right",x:204,y:0,z:0,dy:38,text:right}]
  });
  const barsView=(names,values,selected,scale=1)=>{
    const B=chart(values,{sp:155,w:66,d:64,unit:scale,tone:i=>i===selected?"sun":"acc"});
    return {B,L:B.map((b,i)=>under(b,names[i]))};
  };
  const loss=S=>S.d/100, peak=S=>10*Math.sqrt(1-2*loss(S)**2);
  const plot=S=>{
    const a=part("wave2Plot","plot",0,0,{freq:S.f,loss:loss(S),marks:S.step?[]:S.marks,full:S.step>0,width:S.step===3?20*loss(S):0});
    return {B:[a],L:[above(a,"진폭 (mm)",{dy:-45}),under(a,"구동 진동수 (Hz)")]};
  };
  const reading=S=>pair("구동",fmt(S.f)+" Hz","진폭",fmt(amp(S.f,loss(S)))+" mm");
  const drive=S=>slider(S,"밀어 주는 진동수","f",1,20,.5," Hz");
  const damping=S=>slider(S,"감쇠비","d",4,20,1,"%");
  const curve=lesson("res-curve","공명 곡선","어느 박자에서 가장 크게 흔들릴까요?","진폭 감쇠비 Q 공명 라디오",{f:6,d:8,marks:[],use:0,answer:-1},[
    step("점 찍기","박자마다 높이를 기록해요","그네를 미는 박자를 바꾸듯 같은 세기의 힘으로 용수철을 흔들어요. 흔들림이 일정해진 뒤의 <b>진폭</b>을 찍어 보세요.",
      S=>explain(drive(S)+act("stamp","점 찍기")+act("clear","지우기",1),"서로 다른 박자 <b>"+S.marks.length+"개</b>를 기록했어요. 10 Hz 양쪽도 찍어 보세요."),
      "주황 점은 지금 값이에요. 검은 점은 기록한 값이에요. 모형의 고유 진동수는 10 Hz예요.",plot,reading),
    step("봉우리","점들을 이으면 산이 보여요","고유 진동수 근처에서 진폭이 커지는 현상이 <b>공명</b>이에요. 곡선에서 가장 높은 곳을 찾아보세요.",
      S=>explain(drive(S),"정상은 약 "+fmt(peak(S))+" Hz예요. "+(Math.abs(S.f-peak(S))<.3?"정상 가까이 왔어요.":S.f<peak(S)?"박자를 높여 보세요.":"박자를 낮춰 보세요.")),
      "속도에 비례하는 마찰이 있으면 변위의 봉우리가 고유 진동수보다 조금 왼쪽에 생겨요.",plot,reading),
    step("감쇠","마찰이 산 모양을 바꿔요","한 번 흔들릴 때 잃는 에너지가 많으면 진폭이 잘 자라지 않아요. <b>감쇠비</b>를 바꿔 산의 높이와 너비를 견줘 보세요.",
      S=>explain(damping(S),"최대 진폭은 약 "+fmt(amp(peak(S),loss(S)))+" mm예요. 감쇠가 커질수록 봉우리가 낮고 넓어져요."),
      "같은 물체에 같은 크기의 힘을 가하고 마찰만 바꾼 실험이에요.",plot,reading),
    step("날카로움","높이와 폭으로 Q를 읽어요","감쇠가 약할 때 꼭대기 높이의 약 71%에서 폭을 재요. <b>Q</b>는 고유 진동수를 이 폭으로 나눈 값에 가까워요.",
      S=>explain(slider(S,"감쇠비","d",4,10,1,"%"),"주황 선의 폭은 약 "+fmt(S.d/5)+" Hz예요. 10 ÷ "+fmt(S.d/5)+" ≈ <b>"+fmt(50/S.d)+"</b>예요."),
      "이 모형에서 Q는 1 ÷ (2 × 감쇠비)예요. 가만히 밀 때 1 mm 늘어나므로 봉우리 높이도 약 Q mm예요.",plot,S=>pair("최대 진폭",fmt(amp(peak(S),loss(S)))+" mm","Q",fmt(50/S.d))),
    step("방송 선택","가까운 방송을 가려내요","라디오의 LC 회로는 코일과 축전기로 특정 진동수에 맞춰요. 목표 방송을 가운데에 놓고 <b>주파수 선택</b>을 해 봐요.",
      S=>explain(picks("회로의 응답","band",["좁게","넓게"],S.band),"옆 방송의 상대 응답은 약 "+num(100*amp(12,S.band ? .2:.04)/amp(10,S.band ? .2:.04))+"%예요."),
      "같은 세기의 세 신호를 용수철 모형으로 견줬어요. em 앱에서 회로의 공명을 이어 봐요.",
      S=>barsView(["낮은 쪽","목표 방송","높은 쪽"],[8,10,12].map(f=>160*amp(f,S.band ? .2:.04)/amp(10,S.band ? .2:.04)),1),S=>[["응답 폭",S.band?"넓음":"좁음",1]]),
    step("소리통","몸통도 잘 울리는 음이 있어요","기타 줄이 판을 흔들면 판과 통 속 공기가 함께 울려요. <b>소리통</b>의 공명 근처에서 어떤 음이 더 두드러질까요?",
      S=>explain(picks("모형에 넣을 음","note",["낮게","가운데","높게"],S.note),"가운데 음에 맞춘 모형에서 지금 진폭은 정적으로 밀 때의 약 "+fmt(amp([6,10,14][S.note],.08))+"배예요."),
      "실제 악기 몸통에는 봉우리가 여러 개예요. music 앱에서 음색과 연결해 봐요.",
      S=>barsView(["낮은 음","가운데 음","높은 음"],[6,10,14].map(f=>amp(f,.08)),S.note,25),S=>[["선택한 음",["낮음","가운데","높음"][S.note],1]]),
    step("쓰임새","공명을 살릴까요, 줄일까요?","원하는 방송을 골라낼 때와 다리의 흔들림을 줄일 때는 목표가 달라요. 각각 어떤 응답이 좋을지 골라 보세요.",
      S=>explain(picks("쓰임","use",["방송 선택","다리 진동 억제"],S.use)+picks("봉우리","answer",["뾰족하게","낮게"],S.answer),S.answer<0?"봉우리 모양을 골라 보세요.":(S.use===S.answer?"맞아요. ":"다시 생각해 봐요. ")+(S.use?"다리는 큰 진폭을 피하고 싶어요.":"방송은 옆 신호를 줄이고 싶어요.")),
      "다리에서는 고유 진동수를 바꾸거나 흔들림의 에너지를 빼앗는 방법을 써요.",S=>plot({...S,d:S.answer<0?8:S.answer?20:4}),S=>[["목표",S.use?"진폭 줄이기":"신호 고르기",1]])
  ],{stamp:S=>{if(!S.marks.includes(S.f)) S.marks=[...S.marks,S.f];},clear:S=>{S.marks=[];}},
  S=>{S.d=8;S.band=0;S.note=1;if(S.step>=2) S.f=10;});

  const period=S=>S.floors/10, height=S=>slider(S,"층수 (한 층 3 m)","floors",5,30,5,"층");
  const towers=S=>{
    const h=S.floors*7,a=part("tower","house",-115,0,{h,m:"acc"}),b=part("clock","dial",130,0,{t:period(S)/4,h:110});
    return {B:[a,b],L:[under(a,S.floors*3+" m"),above(b,fmt(period(S))+"초")],V:[[-115,0,225]]};
  };
  const pace=S=>amp(S.rate,.075,2), sources=["걸음","바람","지진"];
  const structure=lesson("res-structure","건물과 다리의 흔들림","높이와 걸음 박자를 바꿔 봐요.","고유 주기 바람 면진 질량 감쇠기 지진",{floors:10,rate:1.6,src:0,device:0,guess:-1},[
    step("건물 높이","건물도 큰 용수철 같아요","옆으로 살짝 휘었다 돌아오는 건물이 한 번 왕복하는 시간이 <b>고유 주기</b>예요. 비슷한 구조라면 높을수록 대체로 길어요.",
      S=>explain(height(S),"높이 "+S.floors*3+" m에서 "+S.floors+"층 × 0.1초 = <b>"+fmt(period(S))+"초</b>로 어림해요."),
      "층당 0.1초는 예시예요. 실제 주기는 재료와 뼈대, 무게가 어디에 실리는지에 따라 달라져요.",towers,S=>pair("높이",S.floors*3+" m","고유 주기",fmt(period(S))+"초")),
    step("미는 힘","어떤 박자가 섞여 있을까요?","외부에서 가하는 힘의 박자를 <b>진동수</b>별로 나눠 봐요. 막대는 느린 박자부터 빠른 박자까지 힘의 상대 크기를 나타내요.",
      S=>explain(picks("힘의 원인","src",sources,S.src),["일정하게 걸으면 발을 디디는 박자가 두드러져요.","바람의 세기는 여러 시간 간격으로 바뀔 수 있어요.","땅의 흔들림에는 여러 진동수가 함께 들어 있어요."][S.src]),
      "막대는 가능한 분포를 그린 예시예요. 같은 원인이라도 장소와 시간에 따라 달라져요.",
      S=>barsView(["느림","중간","빠름"],[[15,155,20],[145,70,25],[100,130,95]][S.src],S.src===1?0:1),S=>[["힘의 원인",sources[S.src],1]]),
    step("걸음 박자","발을 맞춰 다리를 건너요","여럿이 발을 맞추면 미는 힘이 한꺼번에 더해져요. 고유 진동수가 2 Hz인 모형 다리의 가운데를 살펴보세요.",
      S=>explain(slider(S,"초당 걸음","rate",1,3,.1,"회")+play(),"같은 힘으로 가만히 눌렀을 때의 약 "+fmt(pace(S))+"배만큼 흔들려요."),
      "그림은 움직임을 크게 늘려 천천히 보여 줘요. 실제로는 사람마다 박자와 발을 딛는 위치가 달라요.",
      S=>{const b=part("wave2Bridge","deck",0,0,{rise:5*pace(S)*Math.cos(tau*S.time*S.rate/4)});return {B:[b],L:[under(b,"다리 가운데")]};},S=>pair("걸음",S.rate+" Hz","진폭 비",fmt(pace(S))+"배"),tick),
    step("바람","움직임이 바람의 힘을 바꿔요","바람에 다리가 비틀리면 공기가 흐르는 길도 바뀌어요. 바뀐 힘이 다시 움직임을 키우는 걸 <b>자려 진동</b>이라고 해요.",
      null,"일정한 바람에서도 생길 수 있어요. 바깥에서 정해진 박자로 밀어 주는 단순 공명과 구별해요.",
      ()=>{const a=part("wave2Bridge","deck",75,0,{rise:14});return {B:[a],L:[above(a,"흐름과 움직임")],W:seq(3,i=>({p:[[-260,-120+i*54,118],[-144,-120+i*54,118],[-70,-120+i*54,154]],arrow:1,tone:"acc"}))};},()=>[["힘을 바꾸는 것","다리의 움직임",1]]),
    step("흔들림 줄이기","옥상과 바닥에 장치를 달아요","<b>질량 감쇠기</b>는 무거운 추가 움직이며 진동을 줄여요. <b>면진</b>은 땅의 흔들림이 건물에 덜 전해지게 해요.",
      S=>explain(picks("장치","device",["질량 감쇠기","면진 받침"],S.device),S.device?"받침이 옆으로 움직일 여유를 두고 건물의 주기를 늘려요.":"추의 박자를 건물에 맞추고 마찰 등으로 에너지를 빼요."),
      "두 방법은 작용하는 위치와 원리가 달라요. 건물 특성과 예상하는 흔들림을 함께 살펴요.",
      S=>{const a=part("tower","house",0,0,{h:158}),b=part("bar","mass",0,0,{w:54,d:48,h:36,m:"sun"});a.z=S.device?28:0;b.z=174;
        return {B:[a,...(S.device?[-30,30].map((i,j)=>({id:"base"+j,x:i-12,y:-24,z:0,w:24,d:48,h:28,...CYL,tone:"sun"})):[b])],L:[S.device?under(a,"면진 받침",{dy:98}):above(b,"움직이는 추")]};},S=>[["장치 위치",S.device?"바닥":"옥상",1]]),
    step("주기 맞추기","땅과 박자가 같은 건물은요?","땅이 주로 1 Hz로 흔들린다고 해 봐요. 주기는 1 ÷ 1 = 1초예요. 모형 건물의 주기와 같은지 판단해 보세요.",
      S=>explain(height(S)+picks("주기 비교","guess",["같아요","달라요"],S.guess),S.guess<0?"건물의 주기를 먼저 읽어 보세요.":(S.guess===Number(S.floors!==10)?"맞아요. ":"다시 봐요. ")+"건물은 "+fmt(period(S))+"초마다 한 번 흔들려요."),
      "주기가 가까우면 흔들림이 커질 수 있어요. 주기 하나로 피해 정도를 판단할 수는 없어요.",towers,S=>pair("땅","1초","건물",fmt(period(S))+"초")),
    step("설계 비교","같은 높이에서 뼈대를 바꾸면","높이가 같아도 더 단단한 뼈대는 더 빨리 돌아와요. 무게가 같을 때 주기는 <b>강성</b>의 제곱근에 반비례해요.",
      S=>explain(pickN("뼈대의 강성","stiff",[1,2,4],S.stiff,"배"),"기준 주기가 2초라면 2 ÷ √"+S.stiff+" ≈ "+fmt(2/Math.sqrt(S.stiff))+"초예요."),
      "civil과 build 앱에서 다리와 건물의 뼈대가 힘을 나누는 방법도 살펴보세요.",
      S=>barsView(["기준 주기","바꾼 주기"],[2,2/Math.sqrt(S.stiff)],1,80),S=>[["주기",fmt(2/Math.sqrt(S.stiff))+"초",1]])
  ],{},S=>{S.stiff=1;S.guess=-1;});
  structure.steps[1].legend=EX;

  const sinus=(S,n=2,a=42)=>u=>a*Math.cos(tau*(n*u-S.time*.4));
  const describe=["진폭","파장","진동수","주기"], media=["물결","소리","P파","빛"], speeds=[2,343,6000,300000000];
  const params=S=>{
    const v=S.solve?S.vel:S.f*S.len;
    const f=S.solve===1?v/S.len:S.f, len=S.solve===2?v/f:S.len;
    return {v,f,len};
  };
  const inputs=[
    ["f","len"],["vel","len"],["vel","f"]
  ];
  const quantities={f:["진동수",2,5,1," Hz"],vel:["속도",10,20,5," m/s"],len:["파장",2,6,1," m"]};
  const calculator=S=>{
    const {v,f,len}=params(S);
    const mode=picks("구할 값","solve",["속도","진동수","파장"],S.solve);
    const controls=inputs[S.solve].map((key,i)=>{
      const [label,min,max,inc,unit]=quantities[key];
      return range(label,"given"+i,(S[key]-min)/inc,0,(max-min)/inc,1,S[key]+unit,min+unit,max+unit);
    }).join("");
    return explain(mode+controls,["v = "+f+" × "+len+" = "+v+" m/s","f = "+v+" ÷ "+len+" ≈ "+fmt(f)+" Hz","λ = "+v+" ÷ "+f+" ≈ "+fmt(len)+" m"][S.solve]);
  };
  const wave=lesson("wave-params","파동을 말하는 숫자들","구슬 하나와 물결 전체를 따로 봐요.","진폭 파장 진동수 주기 가로파 세로파",{kind:0,solve:0,vel:10,f:2,len:3,mode:0,medium:1,choice:-1,cycles:2},[
    step("전달","모양은 가고 구슬은 남아요","관중석 파도타기처럼 이웃이 차례로 흔들려요. 이렇게 흔들림이 퍼지는 현상이 <b>파동</b>이에요. 주황 구슬을 따라가 보세요.",
      ()=>explain(play(),"마루는 오른쪽으로 가도 주황 구슬은 같은 자리에서 위아래로 움직여요."),
      "이 줄에서는 구슬이 멀리 가지 않아도 파동을 따라 에너지가 전달돼요.",S=>rope(sinus(S),"출발","진행 방향 ↘",{balls:true}),()=>[["구슬","위아래",1]],tick),
    step("네 가지 양","길이와 시간을 구분해요","가운데에서 마루까지 높이가 <b>진폭</b>, 이웃한 마루 사이가 <b>파장</b>이에요. 한 점의 흔들림은 시간으로도 나타내요.",
      S=>explain(picks("표시할 양","kind",describe,S.kind),["기준선에서 한쪽 끝까지만 재요.","마루에서 다음 마루까지 한 무늬예요.","1초 동안 두 번 왕복하면 2 Hz예요.","한 번 왕복하는 데 1 ÷ 2 = 0.5초 걸려요."][S.kind]),
      "길이는 한순간을 찍은 사진에서, 시간은 한 지점의 움직임을 기록한 영상에서 읽을 수 있어요.",
      S=>S.kind<2?rope(sinus(S),describe[S.kind],S.kind?"한 무늬":"한쪽 높이",{mark:S.kind?[[0,42],[.5,42]]:[[.5,0],[.5,42]]}):barsView(S.kind===2?["첫 왕복","둘째 왕복"]:["한 번 왕복"],S.kind===2?[100,100]:[100],0),
      S=>pair("표시",describe[S.kind],"측정",["높이","간격","2 Hz","0.5초"][S.kind])),
    step("파동 속도","한 주기에 한 파장만큼 가요","<b>파동 속도</b> v는 진동수 f와 파장 λ를 곱한 값이에요.",
      calculator,"줄을 더 팽팽하게 당기면 파동이 더 빨리 가요.",
      S=>{const {len}=params(S);return rope(sinus(S,12/len),"전체 12 m","파장 "+fmt(len)+" m",{mark:[[0,42],[len/12,42]]});},
      S=>pair("주기",fmt(1/params(S).f)+"초","속도",params(S).v+" m/s")),
    step("구슬 흔들기","첫 구슬에서 옆으로 번져요","맨 왼쪽 구슬을 움직여 보세요. 조금 떨어진 구슬은 첫 구슬보다 늦게 같은 동작을 시작해요.",
      ()=>explain(playBtn("run","흔들기",16)+act("reset","처음으로",1),"가운데 주황 구슬까지 가는 데 화면에서 2초가 걸려요."),
      "줄이 더 길게 이어진다고 보고 오른쪽에서 돌아오는 흔들림은 생략했어요.",
      S=>rope(u=>42*Math.sin(tau*.6*Math.max(0,S.time-u*4)),"손잡이","구슬 줄",{balls:true}),S=>[["도달",S.time>=2?"가운데 통과":"가운데 전",1]]),
    step("두 방향","진행 방향과 나란한가요?","진행 방향에 수직으로 흔들리면 <b>가로파</b>, 나란히 흔들리면 <b>세로파</b>예요. 구슬 사이 간격을 눈여겨보세요.",
      S=>explain(picks("구슬 움직임","mode",["위아래","앞뒤"],S.mode)+play(),S.mode?"세로파예요. 구슬이 모였다 벌어지는 무늬가 가요.":"가로파예요. 마루와 골이 번갈아 가요."),
      "공기 중 소리는 공기가 압축됐다 풀리며 나아가는 세로파예요.",
      S=>rope(sinus(S,2,S.mode?25:42),"진행 ↘",S.mode?"세로파":"가로파",{balls:true,along:!!S.mode}),()=>[["진행","오른쪽 아래",1]],tick),
    step("속도 비교","열 배마다 같은 높이를 더해요","빛과 물결을 한눈에 보려고 <b>로그 눈금</b>을 써요. 1 m/s에서 시작해서 속도가 열 배가 될 때마다 같은 높이만큼 올라가요.",
      S=>explain(picks("파동","medium",media,S.medium),["잔잔한 수면의 물결 예시예요.","실온의 공기에서 잰 어림값이에요.","암석을 지나는 지진파의 예시예요.","진공에서 빛이 가는 속도의 어림값이에요."][S.medium]),
      "물결은 수심과 파장에 따라, 지진파는 지나는 물질에 따라 속도가 달라져요.",
      S=>barsView(media,speeds.map(Math.log10),S.medium,27),S=>pair("파동",media[S.medium],"속도",num(speeds[S.medium])+" m/s")),
    step("파장 읽기","양끝의 마루도 셀까요?","12 m 구간 양끝에 마루가 있어요. 마루 개수 대신 마루 <b>사이의 간격 수</b>를 세어 파장을 골라 보세요.",
      S=>explain(pickN("무늬 수","cycles",[2,3,4],S.cycles,"개")+pickN("파장","choice",[3,4,6],S.choice," m"),S.choice<0?"전체 길이를 간격 수로 나눠요.":(S.choice*S.cycles===12?"맞아요. ":"다시 세어 봐요. ")+"12 ÷ "+S.cycles+" = "+12/S.cycles+" m예요."),
      "골에서 이웃한 골까지 재도 같은 파장이 나와요.",S=>rope(sinus(S,S.cycles),"0 m","12 m",{mark:seq(S.cycles+1,i=>[i/S.cycles,42])}),S=>[["마루",S.cycles+1+"개",1]])
  ],{reset:S=>{S.time=0;}});
  wave.changed=(S,key)=>{
    if(key!=="given0"&&key!=="given1") return;
    const field=inputs[S.solve][key==="given0"?0:1];
    const [,min,,inc]=quantities[field];
    S[field]=min+inc*S[key];
  };
  wave.steps[5].legend=EX;

  // 오른쪽 줄의 선밀도는 왼쪽의 ratio²배. 같은 장력에서 이동 시간은 ratio배.
  const bump=q=>Math.abs(q)<.09?42*(1+Math.cos(Math.PI*q/.09))/2:0;
  const junction=S=>{
    const k=S.ratio,t=S.time/3,r=(1-k)/(1+k);
    return rope(u=>u<=.5?bump(u-t)+r*bump(1-u-t):(1+r)*bump(.5+k*(u-.5)-t),
      "들어오는 줄","선밀도 "+fmt(k*k)+"배",{join:true,size:k});
  };
  const cycle=(S,dt)=>{S.time=(S.time+dt)% 6.6;};
  const tension=S=>slider(S,"장력","force",10,90,10," N"),density=S=>slider(S,"선밀도","mu",5,40,5," g/m");
  const speed=S=>Math.sqrt(S.force*1000/S.mu);
  const velocity=S=>pair("선밀도",S.mu+" g/m","속도",fmt(speed(S))+" m/s");
  const track=S=>rope(u=>bump(u-S.progress*speed(S)/200),"출발","전체 200 m",{size:Math.sqrt(S.mu)*1.6});
  const ratio=S=>slider(S,"같은 재료의 지름 비","ratio",.5,3,.5,"배");
  const string=lesson("string-speed","줄 위의 파동 속도","줄을 당기는 힘과 무게를 바꿔 봐요.","장력 선밀도 펄스 파장 기타",{force:40,mu:10,progress:1,f:5,ratio:2},[
    step("당기는 힘","팽팽하게 당기면 빨라져요","빨랫줄을 한 번 튕겼다고 해 봐요. 줄을 당기는 힘인 <b>장력</b>이 클수록 이웃한 부분을 더 힘차게 끌어당겨요.",
      S=>explain(tension(S),"1초 뒤 펄스의 중심은 출발점에서 약 "+fmt(speed(S))+" m 떨어져요."),
      "가운데가 볼록한 한 덩어리의 흔들림을 펄스라고 해요. 줄을 팽팽하게 펴고 작게 흔드는 모형이에요.",track,velocity),
    step("줄의 무게","1 m를 잘라 무게를 견줘요","단위 길이당 질량을 <b>선밀도</b> μ라고 해요. 같은 재료로 꽉 찬 줄이라면 굵을수록 1 m가 무거워져요.",
      S=>explain(density(S),"장력 "+S.force+" N에서 1초 동안 약 "+fmt(speed(S))+" m 가요. 무거울수록 움직임을 바꾸기 어려워요."),
      "겉보기 굵기가 같아도 속이 비어 있거나 다른 재료를 감으면 선밀도가 달라져요.",track,velocity),
    step("제곱근","장력을 네 배로 키워 보세요","줄 위의 속도는 <b>v = √(T/μ)</b>예요. 장력 T는 N, 선밀도는 g/m를 1,000으로 나눠 kg/m로 넣어요.",
      S=>explain(tension(S)+density(S),"√("+S.force+" ÷ "+S.mu/1000+") ≈ <b>"+fmt(speed(S))+" m/s</b>예요."),
      "장력만 네 배면 속도는 두 배예요. 선밀도만 네 배면 속도는 절반이 돼요.",track,velocity),
    step("보내기","펄스가 표지를 지나는 때를 봐요","200 m 줄의 왼쪽에서 펄스를 보내세요. 가운데 주황 표지는 위아래로만 움직여요. 화면에서는 모형 시간의 절반 속도로 재생해요.",
      S=>explain(playBtn("send","보내기",16)+act("again","출발점",1),"100 m 표지까지 모형 시간으로 약 "+fmt(100/speed(S))+"초 걸려요."),
      "펄스 중심이 오른쪽 끝에 닿으면 멈춰요. 출발점으로 돌려 다시 보낼 수 있어요.",
      S=>rope(u=>bump(u-S.progress*speed(S)/200),"출발","200 m",{balls:true}),S=>pair("시간",fmt(S.progress)+"초","거리",fmt(S.progress*speed(S))+" m")),
    step("박자 바꾸기","빠르게 흔들면 촘촘해져요","장력과 선밀도를 그대로 두면 속도는 같아요. <b>파장</b> λ = v ÷ f라서 같은 거리에 더 많은 무늬가 들어가요.",
      S=>explain(slider(S,"진동수","f",2,8,1," Hz"),fmt(speed(S))+" ÷ "+S.f+" ≈ "+fmt(speed(S)/S.f)+" m예요."),
      "그림은 이 줄에서 파동이 1초 동안 이동하는 길이만큼 보여 줘요.",S=>rope(sinus(S,S.f,30),"1초 거리",fmt(speed(S))+" m"),velocity),
    step("기타 줄","굵은 줄에서 낮은 음이 나요","같은 길이와 장력이라면 파동이 느릴수록 한 번 왕복하는 시간이 길어져요. 그만큼 <b>기본음</b>도 낮아져요.",
      S=>explain(pickN("길이 0.5 m인 줄의 선밀도","mu",[5,10,20],S.mu," g/m"),"왕복 거리가 1 m라서 기본 진동수는 약 "+fmt(speed(S))+" Hz예요."),
      "music 앱의 기타처럼 줄에 금속을 감아 선밀도를 높일 수 있어요.",
      S=>barsView(["5 g/m","10 g/m","20 g/m"],[5,10,20].map(mu=>speed({...S,mu})),[5,10,20].indexOf(S.mu),1.4),velocity),
    step("이은 줄","경계를 넘으면 속도가 바뀌어요","당기는 힘은 같아도 이은 줄의 굵기가 다르면 속도가 달라져요. 굵은 쪽에서는 펄스의 폭도 좁아져요.",
      S=>explain(ratio(S)+play(),"뒤쪽 속도는 "+fmt(speed(S))+" ÷ "+S.ratio+" ≈ "+fmt(speed(S)/S.ratio)+" m/s예요."),
      "지름을 두 배로 하면 단면적과 선밀도는 네 배가 돼요. 그림은 경계에 도달하는 시간을 같게 맞췄어요.",junction,S=>pair("앞",fmt(speed(S))+" m/s","뒤",fmt(speed(S)/S.ratio)+" m/s"),tick)
  ],{run:cycle,again:S=>{S.progress=0;},send:(S,dt)=>{if(S.progress>=200/speed(S)) S.progress=0;S.progress=Math.min(200/speed(S),S.progress+dt/2);return S.progress<200/speed(S);}},
  S=>{S.progress=S.step===3?0:1;if(S.step===5) S.mu=10;if(S.step===6) S.time=.9;});

  const ends=["고정단","자유단","흡수단"],modes=["fixed","free","sink"];
  const bounce=S=>{
    const t=S.time/3,sign=[-1,1,0][S.end];
    return rope(u=>bump(u-t)+sign*bump(2-u-t),"출발",ends[S.end],{end:modes[S.end]});
  };
  const status=S=>pair("끝 조건",ends[S.end],"반사",["뒤집힘","그대로","없음"][S.end]);
  const echo=S=>343*S.delay/2000;
  const wall=S=>{
    const a=part("person","caller",-210,0,{h:88}),b=part("tower","wall",-40+S.delay*.28,0,{w:48,d:112,h:150});
    return {B:[a,b],L:[under(a,"소리 낸 곳"),above(b,"벽")],W:[link(a,b,{off:-14,flow:go2(1+S.delay/500)}),link(a,b,{off:14,back:true,flow:go2(1+S.delay/500,"acc")})]};
  };
  const reflectPower=S=>{const k=[1,2,3600][S.material];return ((k-1)/(k+1))**2;};
  const reflect=lesson("reflect-wave","반사와 끝 조건","돌아오는 펄스의 모양을 예측해 봐요.","반사 고정단 자유단 투과 흡수 메아리",{end:0,ratio:2,delay:400,material:2},[
    step("고정된 끝","묶인 끝에서 골로 돌아와요","벽에 묶은 줄처럼 움직일 수 없는 끝이 <b>고정단</b>이에요. 올라온 펄스가 돌아갈 때 어느 쪽으로 휘는지 보세요.",
      ()=>explain(play(),"끝에서 올라오는 높이와 내려가는 깊이가 같아 더하면 0이에요."),
      "닿는 순간에 멈춰 보세요. 줄이 잠깐 곧아 보여도 줄의 움직임에 에너지가 남아 있어요.",bounce,status,tick),
    step("자유로운 끝","고리가 위아래로 미끄러져요","가벼운 고리가 마찰 없이 막대를 따라 움직이면 <b>자유단</b>이 돼요. 끝 조건을 바꾸며 돌아오는 펄스를 견줘 보세요.",
      S=>explain(picks("오른쪽 끝","end",ends.slice(0,2),S.end)+play(),S.end?"마루가 마루로 돌아와요. 끝에서는 높이가 순간적으로 두 배가 돼요.":"마루가 골로 돌아와요. 끝은 제자리에 있어요."),
      "이상적인 자유단에서는 끝을 옆으로 당기는 힘이 없어서 줄 끝의 기울기가 0이에요.",bounce,status,tick),
    step("일부 통과","경계에서 두 갈래로 나뉘어요","두 줄을 이으면 일부는 돌아오고 일부는 다음 줄로 넘어가요. 넘어가는 현상을 <b>투과</b>라고 해요.",
      S=>explain(ratio(S)+play(),S.ratio===1?"두 줄이 같아 반사가 없어요.":(S.ratio>1?"굵은 쪽으로 가면 뒤집혀":"가는 쪽으로 가면 그대로")+" 돌아와요. 돌아온 높이는 원래의 약 "+num(100*Math.abs(1-S.ratio)/(1+S.ratio))+"%예요."),
      "같은 재료에 장력도 같다고 봐요. 진폭의 비와 에너지의 비는 달라요.",junction,S=>pair("반사 진폭 비",fmt(Math.abs(1-S.ratio)/(1+S.ratio)),"투과 진폭 비",fmt(2/(1+S.ratio))),tick),
    step("메아리","소리도 벽에서 되돌아와요","산에서 외친 소리가 잠시 뒤 다시 들리는 <b>메아리</b>도 반사예요. 벽에 갔다 오는 길을 따라가 보세요.",
      null,"반사음이 너무 빨리 돌아오면 처음 소리와 겹쳐 하나처럼 들릴 수 있어요.",wall,()=>[["소리의 길","왕복",1]]),
    step("거리 재기","왕복 시간을 반으로 나눠요","소리를 낸 곳에서 반사음을 받았어요. <b>거리</b>는 소리 속도에 왕복 시간을 곱한 값의 절반이에요.",
      S=>explain(slider(S,"왕복 시간","delay",100,1000,100," ms"),"343 × "+S.delay/1000+" ÷ 2 = <b>"+fmt(echo(S))+" m</b>예요."),
      "실온 공기에서 소리 속도를 약 343 m/s로 두고 벽에 수직으로 오가는 길을 계산했어요.",wall,S=>pair("편도 시간",S.delay/2+" ms","거리",fmt(echo(S))+" m")),
    step("물과 공기","물속 소리는 수면에서 어떻게 될까요?","소리 압력과 입자 속도의 비를 <b>음향 임피던스</b>라고 해요. 두 물질의 이 값이 크게 다르면 소리 에너지가 많이 반사돼요.",
      S=>explain(picks("경계 양쪽의 값","material",["같음","두 배 차이","물과 공기"],S.material),"소리 에너지의 약 "+fmt(100*reflectPower(S))+"%가 돌아와요."),
      "수면에 수직으로 오는 소리예요. 물과 공기의 임피던스 비를 약 3,600 대 1로 잡았어요.",
      S=>barsView(["반사","투과"],[reflectPower(S),1-reflectPower(S)],0,175),S=>pair("반사",fmt(100*reflectPower(S))+"%","투과",fmt(100*(1-reflectPower(S)))+"%")),
    step("흡수하는 끝","돌아오는 펄스를 없애려면","줄 끝에서 에너지를 받아 열로 바꾸는 <b>흡수</b> 장치를 달아 봐요. 반사가 없는 이상적인 끝과 묶인 끝을 비교해 보세요.",
      S=>explain(picks("끝 조건","end",ends,S.end)+play(),S.end===1?"마루로 돌아와요.":S.end?"들어간 펄스가 돌아오지 않아요.":"벽에 묶여 골로 돌아와요."),
      "소리를 시험하는 무향실은 벽에 쐐기 모양 흡음재를 붙여 반사음을 줄여요.",bounce,status,tick)
  ],{run:cycle},S=>{S.end=S.step===1?1:S.step===6?2:0;S.time=S.step===2?.75:1.2;});
  return [curve,structure,wave,string,reflect];
})();
