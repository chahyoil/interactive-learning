"use strict";
const [TARGETS,AGON,ENZINH,AFFIN,SELECTIV]=(()=>{
  // 자물쇠 앞의 띠는 여러 자리 가운데 이 열쇠가 차지한 몫이에요.
  SIZE.drug2Lock=[144,74,246];
  ART.drug2Lock=(w,d,h,o)=>{
    const body=MAT[o.shell||"acc"], key=MAT[o.color||"sun"], lift=o.free?38:0;
    let s=cube(0,0,0,144,74,12,MAT.navy)+cube(6,4,12,132,66,86,body);
    const bow=seq(21,i=>[72-45*Math.cos(i*Math.PI/20),35,98+57*Math.sin(i*Math.PI/20)]);
    if(o.open) bow.splice(16);
    s+=line(bow,MAT.navy[2],17)+line(bow,MAT.steel[0],10);
    s+=ico(o.mark||"lock","F",72,70,65,48)+onF(16,22,112,11,70,MAT.navy[2]);
    if(o.share) s+=onF(16,22,112*o.share,11,70,key[0]);
    if(o.color){
      const a=72,b=63,t=102+lift;
      s+=disc(a,b,99,11,MAT.navy[2])+cube(a-6,b-6,t,12,12,65,key);
      for(const j of [8,27]) s+=cube(a+6,b-6,t+j,o.short?9:19,12,10,key);
      const ring=seq(33,i=>[a+26*Math.cos(i*Math.PI/16),b,t+85+26*Math.sin(i*Math.PI/16)]);
      s+=line(ring,MAT.navy[2],17)+line(ring,key[1],12);
    }
    return s;
  };
  SIZE.drug2Pocket=[144,90,172];
  ART.drug2Pocket=(w,d,h,o)=>{
    const m=o.block?MAT.off:MAT.teal;
    let s=cyl(72,45,0,48,16,MAT.navy)+cyl(72,45,16,45,45,m);
    for(const a of [33,111]) s+=cyl(a,45,55,24,49,m);
    s+=ico("gear","S",72,90,38,34);
    if(o.block) s+=cube(52,25,64,40,40,54,MAT.acc)+ico("x","F",72,65,91,32);
    if(o.feed) for(const a of [60,84]) s+=cyl(a,45,o.block?139:66,12,21,MAT.sun);
    if(o.split) for(const a of [26,118]) s+=cyl(a,45,137,12,21,MAT.green);
    if(o.rate!=null) s+=onF(22,1,100,10,90,MAT.navy[2])+
      (o.rate?onF(22,1,100*o.rate,10,90,MAT.acc[0]):"");
    return s;
  };
  SIZE.drug2Gate=[162,84,180];
  ART.drug2Gate=(w,d,h,o)=>{
    let s="";
    for(const a of [0,120]) s+=cube(a,0,71,42,84,32,MAT.steel);
    for(const a of [48,114]) s+=cyl(a,42,43,16,95,o.carry?MAT.violet:MAT.teal);
    if(o.carry||o.shut) s+=cube(62,24,o.shut?115:o.inward?110:61,38,36,14,o.shut?MAT.acc:MAT.violet);
    for(const t of o.carry?[o.inward?26:89]:o.shut?[155]:[14,62,110,158]) s+=cyl(81,42,t,10,14,MAT.sun);
    return s;
  };

  const lock=(name,color,share=1,extra={})=>["drug2Lock",name,{color,share:color?share:0,...extra}],
    pocket=(name,extra={})=>["drug2Pocket",name,extra],
    gate=(name,extra={})=>["drug2Gate",name,extra],
    bar=(name,value,m="sun")=>["bar",name,{m,h:Math.max(3,value*190),grow:1}],
    clock=name=>["clock",name,{}];
  function stage(...items){
    const counts={},L=[],V=[];
    const B=items.map(([art,label,opts],i)=>{
      const u=(i-(items.length-1)/2)*149;
      const id=art+(counts[art]=(counts[art]||0)+1);
      const b=part(art,id,u,-u,opts);
      L.push(under(b,label,{dy:88}));
      V.push([u,-u,260]);
      return b;
    });
    return {B,L,V};
  }
  const slide=(S,label,key,max=16,min=0)=>range(label,key,S[key],min,max,1,S[key],min+"",max+""),
    choose=(S,label,key,opts)=>picks(label,key,opts,S[key]),
    answer=(input,t)=>ctl(input)+"<p>"+t+"</p>",
    frac=(c,k=4)=>c/(c+k),
    hud=(k,v)=>[[k,v,1]],
    step=(n,h,b,scene,display,control,r)=>({n,h,b:"<p>"+b+"</p>",k:control?"직접 해보기":"개념",scene,hud:display,c:control,r}),
    lesson=(id,title,sub,key,defaults,goals,steps,legend=SIM)=>({
      id,title,sub,key,legend,init:()=>({step:0,...defaults}),enter:S=>Object.assign(S,defaults),
      acts:{},goals,steps,hud:S=>steps[S.step].hud(S)
    });
  const safe="약은 의사와 약사 말에 따라 써요.";
  more(KEEP["receptors"],{init:{relay:0,seats:4},goals:[["세포 안으로 신호 따라가기",0],["찬 자리 수 세기",1]],steps:[
    step("신호 전달","문밖에서 안쪽 등을 켜요","초인종을 누르는 손은 집 밖에 있어요. 여기서도 작용제가 세포 밖에서 수용체를 바꾸면 안쪽 단백질이 신호를 받아요.",
      S=>{
        const B=[{id:"socket1",x:-60,y:-18,z:70,w:120,d:36,h:34,tone:"dark"},
          ...[-60,30].map((x,i)=>({id:"arm1_"+(i?1:-1),x,y:-18,z:104,w:30,d:36,h:43,tone:"dark"})),
          {id:"key1",...WHEEL,x:-24,y:-14,z:S.relay?104:190,w:48,d:28,h:48,tone:"sun"},
          ...seq(3,i=>({id:"relay"+i,...CYL,x:i*95-22,y:-i*95-22,z:0,w:44,d:44,h:28,tone:S.relay===2?"sun":""}))];
        return {B,L:[above(B[3],"세포 밖"),under(B[6],"세포 안")],W:[{p:[[0,0,70],[0,0,20],[190,-190,20]],tone:S.relay===2?"sun":"mute"}]};
      },S=>hud("안쪽 등",S.relay===2?"켜짐":"꺼짐"),
      S=>answer(choose(S,"순서대로 눌러 보세요","relay",["접근","결합","전달"]),["열쇠가 홈 위에 있어요.","열쇠가 홈에 들어갔어요.","열쇠는 그대로 있고 신호만 이어져요."][S.relay])),
    step("자리 세기","같은 비율이면 개수도 같을까요?","농도 4에서 평균 절반이 찬다고 해요. 수용체 수를 바꿔서 노란 열쇠가 몇 개 필요한지 세어 보세요.",
      S=>{
        const B=[];
        for(let i=0;i<S.seats;i++){
          const u=(i%4-(Math.min(4,S.seats)-1)/2)*81,v=Math.floor(i/4)*94;
          B.push({id:"seat"+i,x:u+v-46,y:-u+v-17,z:0,w:92,d:34,h:32,tone:"dark"});
          if(i%2===0) B.push({id:"ball"+i,...WHEEL,x:u+v-23,y:-u+v-14,z:32,w:46,d:28,h:46,tone:"sun"});
        }
        return {B};
      },S=>hud("찬 자리",S.seats/2+"개"),
      S=>answer(pickN("전체 자리","seats",[2,4,8],S.seats,"개"),S.seats+" × ½ = <b>"+S.seats/2+"개</b>예요. 비율은 50%로 같아요."),safe)
  ]});

  const names=["수용체","효소","통로","운반체"], jobs=["신호를 받아요","재료를 바꿔요","길을 내줘요","짐을 옮겨요"];
  const target=i=>[lock(names[0],"sun",1,{open:true}),pocket(names[1],{split:true}),gate(names[2]),gate(names[3],{carry:true})][i];
  function messenger(S){
    const start=S.source?-110:-265, end=170, B=[],W=[];
    const receiver=part("drug2Lock","drug2Lock1",end,0,{color:S.source?"green":"sun",open:true,share:1});
    const sender={id:"source",...CYL,x:start-50,y:-50,z:0,w:100,d:100,h:75,tone:"dark"};
    B.push(sender,receiver);
    if(!S.source) for(const side of [-1,1]) B.push({id:"vessel"+side,x:start+50,y:side*35-5,z:0,w:end-start-122,d:10,h:24,tone:"acc"});
    W.push(link(sender,receiver,{z:45,flow:go2(S.source?1:2.6,"sun",S.source?1:4)}));
    return {B,W,L:[under(sender,S.source?"신경 끝":"호르몬 분비"),under(receiver,"신호 받기")]};
  }
  const targets=lesson("targets","약이 찾아가는 곳 네 가지","신호를 받을까요, 짐을 옮길까요?","표적 단백질 수용체 효소 통로 운반체 호르몬 신경 전달물질",
    {job:0,pass:0,guess:-1,source:0,boost:0,extra:0},[["네 가지 표적의 일",2],["그림으로 구별하기",4],["몸속 신호와 가상 약",6]],[
    step("신호 받기","초인종처럼 소식을 받아요","약이 붙어 일을 바꾸는 곳을 <b>표적</b>이라고 해요. 그중 수용체는 신호를 받아요. 가상 약 별이 붙자 안쪽 등이 켜졌어요.",
      ()=>stage(lock("수용체","sun",1,{open:true}),bar("신호 켜짐",1)),()=>hud("표적",names[0]),null,"cell 앱에서 본 단백질은 접힌 모양에 따라 서로 다른 일을 해요."),
    step("재료 바꾸기","가위처럼 한 덩이를 잘라요","<b>효소</b>는 물질이 바뀌는 반응을 빠르게 해요. 여기서는 붙어 있던 두 조각을 떼어 내요.",
      S=>stage(pocket(S.job?"두 조각":"한 덩이",{feed:!S.job,split:S.job})),S=>hud("효소",jobs[1]),
      S=>answer(choose(S,"반응을 살펴봐요","job",["전","후"]),S.job?"초록 조각이 따로 나와요. 효소는 다음 재료를 받아요.":"노란 재료가 효소의 홈에 들어가요.")),
    step("막 건너기","터널과 회전문은 달라요","열린 <b>통로</b>에는 길이 쭉 이어져요. <b>운반체</b>는 짐을 붙잡고 모양을 바꿔 반대편으로 내줘요.",
      S=>stage(gate("통로"),gate("운반체",{carry:true,inward:S.pass})),S=>hud("운반체",S.pass?"안쪽 열림":"바깥 열림"),
      S=>answer(choose(S,"보라색 운반체","pass",["받기","내주기"]),S.pass?"윗길을 닫고 아래로 짐을 놓아요.":"아랫길이 닫힌 채 위에서 짐을 받아요.")),
    step("한눈에","무슨 일을 하는지 물어봐요","신호, 반응, 길, 짐을 떠올려 보세요. 약이 붙기 전부터 하던 일이 표적을 구별하는 단서예요.",
      S=>stage(target(S.job)),S=>hud(names[S.job],jobs[S.job]),
      S=>answer(choose(S,"표적 찾기","job",names),names[S.job]+" · "+jobs[S.job]+".")),
    step("그림 퀴즈","노란 알갱이가 줄지어 지나가요","양쪽이 동시에 열려 있어요. 물질을 자르거나 한 번씩 붙잡지 않고 지나가게 하는 표적을 찾아보세요.",
      S=>stage(gate("수수께끼"),...(S.guess<0?[]:[target(S.guess)])),S=>hud("그림",S.guess<0?"골라 봐요":S.guess===2?"맞았어요":"다시 봐요"),
      S=>answer(choose(S,"어떤 표적일까요?","guess",names),S.guess<0?"선택하면 두 그림을 견줄 수 있어요.":S.guess===2?"맞아요. 열린 통로를 따라 여러 알갱이가 지나가요.":jobs[S.guess]+". 그림 속 길과 비교해 보세요.")),
    step("몸의 열쇠","몸도 스스로 열쇠를 만들어요","피를 따라 먼 곳에 소식을 보내는 <b>호르몬</b>도 있고, 신경 끝에서 가까운 세포로 건너가는 <b>신경 전달물질</b>도 있어요.",
      messenger,S=>hud("가는 길",S.source?"신경 끝에서":"피를 따라"),
      S=>answer(choose(S,"신호의 출발","source",["호르몬","신경 전달물질"]),"두 예에서 열쇠를 알아보는 건 각각에 맞는 수용체예요.")),
    step("돕거나 막기","같은 길도 흐름이 달라져요","가상 약 별은 통로가 열리도록 도와요. 가상 약 달은 입구를 막아요. 알갱이가 지나갈 수 있는지 보세요.",
      S=>stage(gate(S.boost?"입구 막힘":"길 열림",{shut:S.boost})),S=>hud("통과",S.boost?"막혀요":"가능해요"),
      S=>answer(choose(S,"가상 약","boost",["별","달"]),S.boost?"입구 위에 알갱이가 남아요.":"길이 이어져 아래로 내려가요.")),
    step("뜻밖의 곳","다른 자물쇠에도 맞는다면?","별이 원하는 수용체를 켰어요. 그런데 다른 통로에도 붙어 입구를 막는다면 어떤 변화가 더 생길까요?",
      S=>stage(lock("원한 신호","sun",1,{open:true}),gate(S.extra?"막힌 통로":"열린 통로",{shut:S.extra})),S=>hud("붙는 곳",S.extra?"두 종류":"한 종류"),
      S=>answer(choose(S,"별이 붙은 곳","extra",["수용체만","통로에도"]),S.extra?"신호는 켜졌지만 알갱이가 지나가지 못해요.":"통로의 흐름은 그대로예요."),safe)
  ],EX);

  // 같은 자리를 다투는 물질의 농도를 각각의 Kd로 나눈 뒤 빈자리 가중치 1을 더해요.
  function contest(S){
    const a=[S.on,0,4,4,S.on,4,4][S.step], b=[0,S.off,S.off,0,S.off,0,S.off][S.step];
    const e=S.step===3?.5:S.step===5?[0,.5,1][S.power]:1;
    const total=4+a+b;
    return {a:a/total,b:b/total,signal:a/total*e,e};
  }
  function duel(S){
    const {a,b,signal,e}=contest(S),items=[];
    if(S.step!==1) items.push(lock((S.step===6?"몸 ":e===.5?"부분 ":e?"켜기 ":"막기 ")+pct(a),a?(S.step===6?"green":e?"sun":"acc"):null,a,{open:!!signal,short:e===.5}));
    if([1,2,4,6].includes(S.step)) items.push(lock("막기 "+pct(b),b?"acc":null,b));
    items.push(bar("신호 "+pct(signal),signal));
    return stage(...items);
  }
  const signal=S=>hud("신호",pct(contest(S).signal)),
    compare=S=>S.on===S.off?"두 열쇠가 같은 몫을 차지해요.":S.on>S.off?"켜는 열쇠가 더 많이 붙어요.":"막는 열쇠가 더 많이 붙어요.";
  const agon=lesson("agonist","여는 열쇠와 막는 열쇠","붙은 자리와 켜진 신호를 따로 읽어 봐요.","작용제 길항제 부분 작용제 경쟁 신호",
    {on:8,off:4,power:1},[["켜기와 막기 비교",1],["부분 작용제의 세기",3],["두 열쇠의 경쟁",6]],[
    step("켜기","열쇠를 돌리면 불이 켜져요","노란 <b>작용제</b>가 붙은 자리마다 같은 크기의 신호를 보낸다고 해요. 앞면 띠는 찬 비율, 기둥은 전체 신호예요.",duel,signal,
      S=>answer(slide(S,"켜는 약 농도","on"),"찬 자리가 "+pct(contest(S).a)+"라서 신호도 "+pct(contest(S).signal)+"예요."),"앞 레슨의 제곱 모형과 달리 여기서는 자리마다 나온 신호를 그대로 더해요."),
    step("막기","열쇠가 꽂혀도 조용해요","파란 <b>길항제</b>는 자리를 차지한 채 신호를 켜지 않아요. 다른 열쇠가 없을 때 농도를 바꿔 보세요.",duel,signal,
      S=>answer(slide(S,"막는 약 농도","off"),"찬 자리는 "+pct(contest(S).b)+"예요. 켜는 열쇠가 없어 신호는 0%예요.")),
    step("한 자리","먼저 찬 곳에 또 붙을 수 없어요","같은 수용체 무리를 열쇠별로 나눠 그렸어요. 켜는 약 농도는 4예요. 막는 약이 늘면 노란 띠는 어떻게 될까요?",duel,signal,
      S=>answer(slide(S,"막는 약 농도","off"),"켜는 약이 차지한 몫은 4 ÷ (8 + "+S.off+") ≈ "+pct(contest(S).a)+"예요.")),
    step("반만 켜기","끝까지 돌지 않는 열쇠도 있어요","<b>부분 작용제</b>는 같은 수의 자리에 붙어도 신호가 약해요. 여기서는 한 자리에서 절반만 켜요.",duel,signal,null,"농도 4에서 절반이 차고 한 자리당 신호도 절반이라 전체 신호는 25%예요. 절반은 예시예요."),
    step("맞대결","두 농도를 직접 맞춰 봐요","두 가상 약의 붙는 힘은 같아요. 빈자리 몫까지 넣어 계산하므로 두 약의 비율을 더해도 100%보다 작아요.",duel,signal,
      S=>answer(slide(S,"켜는 약","on")+GAP+slide(S,"막는 약","off"),compare(S)+" 빈자리는 "+pct(4/(4+S.on+S.off))+"예요.")),
    step("세기 선택","절반을 채워 신호 25% 만들기","찬 자리는 50%로 고정했어요. 한 자리의 신호를 바꿔 전체 신호를 최대의 ¼로 맞춰 보세요.",duel,signal,
      S=>answer(choose(S,"한 자리의 신호","power",["꺼짐","절반","가득"]),"50% × "+pct(contest(S).e)+" = "+pct(contest(S).signal)+"예요. "+["너무 낮아요.","목표에 맞아요.","목표보다 높아요."][S.power])),
    step("몸과 경쟁","몸의 열쇠도 자리가 필요해요","초록색은 몸이 만든 신호 물질이에요. 농도는 4로 그대로 두고 같은 자리에 붙는 길항제만 바꿔 보세요.",duel,signal,
      S=>answer(slide(S,"길항제 농도","off"),S.off?"몸의 열쇠가 줄지 않아도 신호는 50%에서 "+pct(contest(S).signal)+"로 낮아져요.":"몸의 열쇠가 절반을 채워요."),safe)
  ]);

  const stopped=S=>!S.wash||S.kind===1, inhibition=S=>frac(S.inh);
  const inhibitor=lesson("inhibitor","효소의 일 막기","재료가 들어갈 홈을 가리면 어떻게 될까요?","효소 기질 저해제 가역 비가역 아스피린",
    {phase:0,ticks:2,block:0,kind:0,wash:0,inh:4,loss:0},[["반응 속도 견주기",1],["막힌 홈과 회복",3],["이득과 손실",6]],[
    step("효소의 홈","가위는 자르고 또 쓸 수 있어요","효소가 바꾸는 재료를 <b>기질</b>이라고 해요. 여기서는 재료 한 덩이를 두 조각으로 나눠요.",
      S=>stage(pocket(["재료 결합","조각 방출","다시 빈 홈"][S.phase],{feed:S.phase===0,split:S.phase===1})),S=>hud("나온 조각",S.phase?2:0),
      S=>answer(choose(S,"반응 순서","phase",["붙기","나뉘기","떠나기"]),["홈에 맞는 재료가 붙어요.","바뀐 물질이 홈에서 떨어져요.","빈 홈이 다음 재료를 받을 수 있어요."][S.phase])),
    step("속도 비교","같은 시간에 더 많이 바꿔요","재료가 넉넉할 때 한 박자에 저절로 1개, 효소가 있으면 4개가 바뀐다고 해요. 같은 시간 동안 세어 보세요.",
      S=>stage(bar("저절로 "+S.ticks+"개",S.ticks/20,"steel"),clock(S.ticks+"박자"),bar("효소 "+4*S.ticks+"개",S.ticks/5,"green")),S=>hud("속도 차이","4배"),
      S=>answer(slide(S,"지난 박자","ticks",5,1),"효소가 있는 쪽에서 "+3*S.ticks+"개 더 바뀌었어요."),"효소는 반응에 필요한 에너지 장벽을 낮춰요. 속도 차이는 반응마다 달라요."),
    step("홈 가리기","재료와 자리를 다퉈요","효소의 일을 늦추는 물질을 <b>저해제</b>라고 해요. 이 파란 조각은 재료가 들어갈 홈을 차지해요.",
      S=>stage(pocket(S.block?"재료 대기":"재료 결합",{feed:true,block:S.block})),S=>hud("홈",S.block?"저해제":"기질"),
      S=>answer(choose(S,"파란 조각","block",["빼기","끼우기"]),S.block?"재료가 홈 위에 남아요.":"재료가 들어가 반응할 수 있어요.")),
    step("회복","주변의 약을 씻어 내면요?","떨어질 수 있는 <b>가역</b> 저해와 이 효소를 계속 못 쓰게 하는 <b>비가역</b> 저해를 견줘요. 씻고 충분히 기다려 보세요.",
      S=>stage(pocket(stopped(S)?"막힌 홈":"다시 작동",{block:stopped(S),split:!stopped(S)}),clock(S.wash?"기다린 뒤":"씻기 전")),S=>hud("효소",stopped(S)?"멈춤":"회복"),
      S=>answer(choose(S,"저해 방식","kind",["가역","비가역"])+GAP+choose(S,"주변 약","wash",["그대로","씻기"]),!S.wash?"지금은 홈이 막혀 있어요.":S.kind?"이 효소는 계속 막혀요. 새 효소가 생기면 일이 다시 이어질 수 있어요.":"약이 떨어져 홈이 비었어요.")),
    step("막힌 비율","얼마나 많은 홈이 막힐까요?","재료 농도는 일정해요. 가상 저해제 농도 C에서 막힌 몫은 <b>C ÷ (C + 4)</b>예요. 나머지 효소만 일해요.",
      S=>stage(pocket("막힘 "+pct(inhibition(S)),{block:S.inh>0,feed:true,rate:inhibition(S)}),bar("남은 속도",1-inhibition(S),"green")),S=>[["막힘",pct(inhibition(S))],["속도",pct(1-inhibition(S)),1]],
      S=>answer(slide(S,"저해제 농도","inh"),"막힌 몫은 "+S.inh+" ÷ "+(S.inh+4)+" ≈ "+pct(inhibition(S))+"예요.")),
    step("열과 신호","열이 날 때도 효소가 일해요","몸이 체온을 높이는 과정에 신호 물질이 쓰여요. 아스피린은 그 물질을 만드는 데 관여하는 효소를 막아 열을 낮출 수 있어요.",
      ()=>stage(pocket("효소 저해",{block:true}),lock("열 신호 감소")),()=>hud("줄어드는 것","신호 물질"),null,"이 효소는 다른 일에도 관여해요. 앞의 농도 계산은 가상 약에만 해당해요."),
    step("두 가지 일","한 효소가 두 일을 돕는다면?","가상 효소가 불편한 신호도 만들고 보호 물질도 만든다고 해요. 두 생산량이 일하는 효소 수에 비례한다고 놓아요.",
      S=>stage(bar("불편한 신호",1-S.loss/10,"bad"),pocket("효소",{block:S.loss>0,feed:!S.loss,rate:S.loss/10}),bar("보호 물질",1-S.loss/10,"green")),S=>hud("각각 남은 몫",pct(1-S.loss/10)),
      S=>answer(slide(S,"10개 중 막힌 수","loss",10),S.loss?"불편한 신호가 줄면서 보호 물질도 "+S.loss*10+"% 줄어요.":"두 물질이 원래만큼 나와요."),safe)
  ]);

  const bound=(label,c,k,color="sun",extra={})=>lock(label+" "+pct(frac(c,k)),c?color:null,frac(c,k),extra);
  function curve(S){
    const pt=c=>[c*17-136,136-c*17,210*frac(c)];
    const [x,y,z]=pt(S.conc);
    return {B:[{id:"point",...CYL,x:x-8,y:y-8,z:z-6,w:16,d:16,h:12,tone:"sun"}],
      W:[{p:[[-136,136,210],[-136,136,0],[136,-136,0]],tone:"solid"},
        {p:[[-136,136,105],[136,-136,105]],tone:"mute"},
        {p:seq(81,i=>pt(i/5)),tone:"acc"},{p:[[x,y,0],[x,y,z]],tone:"sun"}],
      L:[{id:"half",x:-165,y:165,z:105,dy:0,text:"50%"},{id:"top",x:-136,y:136,z:210,dy:-25,text:"찬 비율"},
        ...[0,4,8,12,16].map(c=>({id:"tick"+c,x:c*17-136,y:136-c*17,z:0,dy:30,text:c===16?"농도 16":String(c)}))]};
  }
  const ks=[2,8],stay=S=>Math.exp(-S.time/[2,6][S.slow]);
  const affinity=lesson("affinity","얼마나 세게 붙을까","가상 약으로 반이 차는 농도를 찾아봐요.","친화도 Kd 해리 상수 점유율 결합 시간",
    {moment:0,conc:4,strong:1,time:3,slow:0},[["절반이 차는 농도 찾기",1],["곡선 읽기",3],["두 가상 약 비교",6]],[
    step("붙고 떼기","붙박이처럼 보여도 바뀌어요","한 자리를 오래 지켜봐요. 열쇠가 떨어진 뒤 다른 열쇠가 들어올 수 있어요. 여러 자리의 평균은 그대로일 수도 있어요.",
      S=>stage(lock(S.moment===1?"빈자리":"결합",S.moment===2?"green":"sun",S.moment===1?0:1,{free:S.moment===1})),S=>hud("자리",S.moment===1?"비었어요":"찼어요"),
      S=>answer(choose(S,"순간을 골라요","moment",["처음","잠시 뒤","다음"]),["노란 열쇠가 붙었어요.","노란 열쇠가 떨어졌어요.","이번에는 초록 열쇠가 붙었어요."][S.moment])),
    step("절반 찾기","몇 칸에서 절반이 찰까요?","같은 자리들이 독립적으로 붙고 떨어져 균형을 이룰 때 절반을 채우는 자유 약물 농도를 <b>Kd</b>라고 해요.",
      S=>stage(bound("찬 자리",S.conc,4),bar("목표 50%",.5,"steel")),S=>hud("찬 비율",pct(frac(S.conc))),
      S=>answer(slide(S,"떠다니는 약 농도","conc"),S.conc===4?"딱 절반이에요. 이 약의 Kd는 4예요.":S.conc<4?"절반에 못 미쳐요. 농도를 높여 보세요.":"절반을 넘었어요. 농도를 낮춰 보세요.")),
    step("비율 계산","빈자리까지 넣어 나눠요","농도 C를 C와 Kd의 합으로 나눠요. Kd가 4인 약에서 농도를 두 배로 바꾸면 찬 비율도 두 배가 될까요?",
      S=>stage(bar("찬 자리",frac(S.conc)),bar("빈자리",1-frac(S.conc),"steel")),S=>hud("찬 비율",pct(frac(S.conc))),
      S=>answer(slide(S,"농도 C","conc"),S.conc+" ÷ ("+S.conc+" + 4) ≈ <b>"+pct(frac(S.conc))+"</b>예요. 분모도 함께 커져요.")),
    step("곡선 읽기","오른쪽으로 갈수록 완만해요","가로는 농도, 세로는 찬 비율이에요. 농도를 0에서 4로, 12에서 16으로 옮겨 보세요. 남은 자리가 적으면 덜 늘어요.",curve,S=>hud("찬 비율",pct(frac(S.conc))),
      S=>answer(slide(S,"농도","conc"),"처음 네 칸은 50%포인트, 마지막 네 칸은 5%포인트 늘어요.")),
    step("붙는 힘","더 낮은 농도로 반을 채워요","얼마나 잘 붙는지를 <b>친화도</b>라고 해요. 같은 표적에서 Kd가 작을수록 친화도가 커요. 농도 4에서 더 잘 붙는 약을 찾아요.",
      S=>stage(bound(S.strong?"나":"가",4,ks[S.strong]),bar("절반",.5,"steel")),S=>hud("Kd",ks[S.strong]),
      S=>answer(choose(S,"가상 약","strong",["가 · Kd 2","나 · Kd 8"]),S.strong?"나는 절반도 못 채워요. 가와 견줘 보세요.":"맞아요. 가는 더 낮은 농도에서 절반을 채워요.")),
    step("머문 시간","한 번 붙으면 얼마나 갈까요?","처음에는 자리가 꽉 찼어요. 떨어진 약이 다시 붙지 않을 때 남은 몫을 봐요. 평균 머무는 시간은 2박자 또는 6박자예요.",
      S=>stage(clock(S.time+"박자"),lock("처음부터 남음","sun",stay(S))),S=>hud("남은 몫",pct(stay(S))),
      S=>answer(choose(S,"평균 시간","slow",["2박자","6박자"])+GAP+slide(S,"지난 박자","time",8),"남은 몫은 "+pct(stay(S))+"예요. Kd에는 붙는 속도도 관여해요."),"붙어 있는 동안 매 순간 떨어질 가능성이 일정하다고 봤어요."),
    step("두 약 비교","찬 비율의 차이도 바뀌어요","따로 담은 두 그릇에 가와 나를 같은 농도로 넣어요. Kd가 2와 8이라서 가의 친화도가 4배예요. 찬 비율도 4배일까요?",
      S=>stage(bound("가",S.conc,2),bound("나",S.conc,8,"green")),S=>hud("친화도 비","4배"),
      S=>answer(slide(S,"같은 농도","conc",16,1),"가의 찬 비율은 나의 "+num1(frac(S.conc,2)/frac(S.conc,8))+"배예요. 농도가 높아지면 둘 다 가득 차는 쪽으로 가요."),safe)
  ]);

  const options=[[2,4],[2,20],[2,2]],ratio=k=>k[1]/k[0];
  const pair=(c,[a,b],short=false)=>stage(bound("A",c,a,"sun",{short}),bound("B",c,b,"sun",{shell:"violet",short}));
  const selectivity=lesson("selectivity","비슷한 자물쇠를 구별하기","한 열쇠가 두 곳에 얼마나 잘 맞는지 견줘요.","선택성 친화도 부작용 표적 수용체",
    {conc:4,other:0,which:0,shape:0,site:0},[["원하지 않은 작용",2],["선택성 계산",3],["표적과 장소 구별",6]],[
    step("닮은 홈","옆집 자물쇠도 닮았어요","서로 다른 조직에 모양이 비슷한 수용체 A와 B가 있어요. 한쪽에 더 잘 붙는 성질을 <b>선택성</b>이라고 해요.",
      ()=>stage(lock("조직 1 · A"),lock("조직 2 · B",null,0,{shell:"violet"})),()=>hud("목표","A")),
    step("두 곳 결합","A가 더 잘 맞아도 B에 붙어요","가상 약의 Kd는 A에서 2, B에서 20이에요. 두 곳의 자유 약물 농도가 같을 때 앞면의 찬 비율을 견줘 보세요.",
      S=>pair(S.conc,options[1]),S=>hud("B 결합",pct(frac(S.conc,20))),
      S=>answer(slide(S,"공통 농도","conc",40),S.conc?"A가 더 많이 차요. 농도가 높아지면 B의 빈자리도 줄어요.":"두 곳 다 비어 있어요.")),
    step("다른 작용","원하지 않은 신호도 켜져요","A를 켜는 게 목표예요. B에도 붙어 다른 신호까지 켠다면 뜻밖의 불편이 생길 수 있어요. 이런 원치 않는 작용이 <b>부작용</b>이에요.",
      S=>stage(lock("A 켜짐","sun",1,{open:true}),lock(S.other?"B 켜짐":"B 꺼짐",S.other?"sun":null,1,{shell:"violet",open:S.other})),S=>hud("신호 종류",S.other?2:1),
      S=>answer(choose(S,"켜는 곳","other",["A만","A와 B"]),S.other?"B의 신호까지 더해졌어요.":"목표로 한 신호만 켜졌어요.")),
    step("구별 정도","두 Kd를 어떤 순서로 나눌까요?","A를 얼마나 더 좋아하는지 보려면 <b>B의 Kd ÷ A의 Kd</b>를 구해요. 1이면 두 곳에 똑같이 잘 붙어요.",
      S=>pair(4,options[S.which]),S=>hud("A 선택성",ratio(options[S.which])+"배"),
      S=>answer(choose(S,"A의 Kd는 2예요","which",["B는 4","B는 20","B는 2"]),options[S.which][1]+" ÷ 2 = "+ratio(options[S.which])+"배예요. 그림은 농도 4에서 찬 비율이에요.")),
    step("열쇠 이빨","끝을 조금 바꿔 봐요","가상 열쇠의 이빨을 줄였더니 A의 Kd는 2로 그대로인데 B의 Kd는 4에서 20으로 커졌어요.",
      S=>pair(4,options[S.shape],S.shape),S=>hud("A 선택성",ratio(options[S.shape])+"배"),
      S=>answer(choose(S,"이빨 모양","shape",["처음","짧게"]),S.shape?"B에 덜 맞아서 A를 더 잘 구별해요.":"처음에는 B도 절반이나 차요."),"실제 분자의 모양을 바꾸면 두 곳의 친화도가 함께 달라질 수도 있어요."),
    step("후보 찾기","A를 가장 잘 구별하는 후보는?","세 후보의 A 쪽 Kd는 2로 같아요. B 쪽 Kd만 달라요. 농도 4에서 B를 가장 적게 채우는 가상 약을 골라요.",
      S=>pair(4,options[S.which]),S=>hud("B 결합",pct(frac(4,options[S.which][1]))),
      S=>answer(choose(S,"후보와 B의 Kd","which",["가 · 4","나 · 20","다 · 2"]),S.which===1?"맞아요. 나는 B에 가장 약하게 붙어요.":"B 쪽 Kd가 더 큰 후보를 찾아보세요.")),
    step("같은 표적","주소가 달라도 같은 자물쇠예요","A가 두 조직에 함께 있다면 어떨까요? A와 B를 잘 구별하는 열쇠라도 같은 A가 어느 조직에 있는지는 가리지 못해요.",
      S=>stage(bound("조직 1 · A",4,2),bound("조직 2 · A",S.site?4:0,2)),S=>hud("약이 닿은 곳",S.site?"두 곳":"한 곳"),
      S=>answer(choose(S,"농도 4가 된 곳","site",["조직 1","두 조직"]),S.site?"같은 조건이라 두 곳 모두 약 67%가 차요.":"두 번째 조직에는 약이 닿지 않아 비어 있어요."),safe)
  ]);
  return [targets,agon,inhibitor,affinity,selectivity];
})();
