"use strict";

const [METALCOND,GAPCOLOR,INTRINSIC,HOLE,DOPING,HALLFX]=(()=>{
  const blue="#1767c4", red="#c74430", ink="#253958";
  function ball(x,y,z,r,c,t){
    const [a,b]=P(x,y,z);
    return `<circle cx="${a}" cy="${b}" r="${r}" style="fill:${c};stroke:${ink};stroke-width:1.5"/><circle class="n" cx="${a-r*.36}" cy="${b-r*.48}" r="${r*.2}" style="fill:white;opacity:.55"/>`+word(t,"S",x,y,z,r*1.35);
  }
  SIZE.solid2Band=[360,56,212];
  ART.solid2Band=(w,d,h,o)=>{
    let s="";
    for(let j=0;j<2;j++){
      const z=j*(h-50);
      s+=cube(0,0,z,w,d,50,j?MAT.teal:MAT.navy);
      for(let i=0;i<8;i++){
        const x=w*(i+.5)/8;
        s+=onF(x-17,z+7,34,36,d,"#eaf3fb");
        if(i<(j?o.high:o.low)) s+=ball(x,d,z+25,13,blue,"−");
        else if(!j&&o.pair) s+=ball(x,d,z+25,13,red,"+");
      }
    }
    s+=line([[12,d,54],[12,d,h-54]],ink,2)+word(o.note,"F",w/2,d,h/2,21,ink);
    if(o.level!=null) s+=line([[0,d,h/2+o.level],[w,d,h/2+o.level]],red,4);
    return s;
  };
  SIZE.solid2Plate=[390,180,62];
  ART.solid2Plate=(w,d,h,o)=>{
    const z=o.field?26:h-36;
    let s=cube(0,0,0,w,d,z,MAT.steel);
    for(let j=0;j<3;j++){
      const y=30+j*60;
      s+=line([[12,y,z],[w-12,y,z]],"#788fac",2);
      for(let i=0;i<7;i++){
        const x=30+i*55, dop=o.atom&&i===3&&j===1;
        if(!j)s+=line([[x,y,z],[x,d-30,z]],"#788fac",2);
        const shift=(o.shake||0)*Math.sin(7*i+4*j+(o.tick||0));
        if(o.hole!=null&&j===1){
          const empty=i===o.hole;
          s+=ball(x,y,z+15,16,empty?red:blue,empty?"+":"−");
        }else s+=ball(x+shift,y-shift,z+14,dop?21:14,dop?"#8051ab":"#536783",dop?o.atom:o.metal?"+":"Si");
      }
    }
    if(o.extra)s+=ball(195,90,z+53,15,o.extra===1?blue:red,o.extra===1?"−":"+");
    if(o.path){
      const path=o.path.map(([x,y])=>[x,y,z+27]);
      if(path.length>1)s+=line(path,blue,4);
      s+=ball(...path.at(-1),14,blue,"−");
    }
    if(o.edge) for(let i=0;i<6;i++)s+=ball(40+62*i,o.edge>0?d-6:6,z+12,12,o.pos?red:blue,o.pos?"+":"−");
    if(o.field) for(const x of [85,195,305]){
      const a=o.field>0?z+38:h,b=o.field>0?h:z+38;
      s+=line([[x,90,a],[x,90,b]],"#7538ba",4)+line([[x-9,90,b-15*o.field],[x,90,b],[x+9,90,b-15*o.field]],"#7538ba",4);
    }
    return s;
  };
  SIZE.solid2Light=[420,160,188];
  ART.solid2Light=(w,d,h,o)=>{
    const c=o.color, m=[MAT.teal,MAT.white,MAT.navy,["#ffca92","#c57443","#94451c"]][o.kind];
    let s=cube(0,42,36,90,76,72,MAT.navy)+cube(74,47,41,24,66,62,MAT.steel)+onR(55,49,50,46,98,c);
    s+=line([[98,80,72],[240,80,72]],c,7);
    s+=`<g opacity="${o.kind<2?.58:1}">`+cube(235,5,0,26,150,174,m)+"</g>";
    if(o.pass)s+=line([[240,80,72],[420,80,72]],c,7);
    if(o.kind===3)s+=line([[235,80,72],[115,80,180]],c,7);
    return s;
  };
  const one=(b,label)=>({B:[b],L:[under(b,label)]});
  const band=(note,low=8,high=0,h=212,level)=>one(part("solid2Band","bands",0,0,{note,low,high,h,level,pair:high&&low<8}),"아래 띠와 위 띠");
  const plate=(opts,label)=>one(part("solid2Plate","crystal",0,0,opts),label);
  function bars2(names,values,unit="",scale=x=>x){
    const v=values.map(scale), B=chart(v,{sp:212,w:100,d:88,unit:165/Math.max(1e-12,...v),tone:i=>i?"sun":"acc"});
    return {B,L:B.flatMap((b,i)=>[under(b,names[i]),above(b,fmt(values[i])+unit)])};
  }
  const fmt=x=>x!==0&&(x<.001||x>=1e6)?sci(x):String(+x.toPrecision(3)), sup=x=>String(x).split("").map(i=>"⁰¹²³⁴⁵⁶⁷⁸⁹"[i]||"⁻").join("");
  const sci=x=>{const [a,b]=x.toExponential(2).split("e");return (+a===1?"":+a+"×")+"10"+sup(+b);};
  const pick=(S,k,t,a)=>picks(t,k,a,S[k]);
  const slide=(S,k,t,a,b,u="",step=1,out=S[k]+u)=>range(t,k,S[k],a,b,step,out,a+u,b+u);
  const result=(control,msg)=>ctl(control)+"<p>"+msg+"</p>";
  function step(n,h,b,c,scene,hud,r){
    return {n,h,b:"<p>"+b+"</p>",k:c?"직접 해보기":"개념",c,scene,hud,r};
  }
  function lesson(id,title,sub,key,state,steps,acts={}){
    return {id,title,sub,key,legend:SIM,init:()=>({step:0,...state}),acts,steps,
      goals:[0,3,6].map(i=>[steps[i].h,i]),hud:S=>[ [...steps[S.step].hud(S),1] ]};
  }

  const rho=[.0168,.0282,.49], metals=["구리","알루미늄","콘스탄탄"];
  const resistance=(i,l,a)=>rho[i]*l/a;
  function wire(i,l,a){
    const size=24*Math.sqrt(a), b=part("bar","wire",0,0,{w:120+24*l,h:size,d:size,m:["card","steel","navy"][i]});
    const ends=[-1,1].map((v,j)=>part("bar","end"+j,v*(b.w/2+12),0,{w:24,h:size+10,d:size+10,m:"sun"}));
    return {B:[b,...ends],L:[under(b,metals[i]+" · "+l+" m · "+a+" mm²")]};
  }
  const path=S=>{const rand=rng(81),p=[[10,60]];let hits=0;
    for(let i=1;i<=S.tick;i++){if(rand()<.55)hits++;p.push([10+36*i,hits%2?120:60]);}
    return {p,hits};};
  const hot=S=>1+.0039*(S.temp-20);
  const metal=lesson("metal-cond","금속은 왜 전기가 잘 통할까","빈자리부터 전선 굵기까지 따라가요.","저항률 산란 구리 합금",
    {fill:4,tick:0,temp:20,len:5,metal:0,alloy:0,area:2},[
    step("띠 채우기","옆자리로 옮길 수 있을까요?","빈 의자가 있는 줄에서는 자리를 바꾸기 쉬워요. 금속에서는 <b>전도대</b>가 일부만 차서 작은 전기장에도 전자들이 흐를 수 있어요.",
      S=>result(slide(S,"fill","위 띠의 전자",0,8,"개"),S.fill===8?"위 띠도 꽉 차서 이 띠 안에 빈자리가 없어요.":S.fill?"전자와 빈자리가 함께 있어요. 도체의 모습이에요.":"아래 띠만 찼어요. 다음 띠까지의 간격도 살펴봐야 해요."),
      S=>band("에너지 ↑",8,S.fill),S=>["위 띠",S.fill+" / 8"],"위 띠를 반만 채운 금속을 예로 들었어요. 두 띠가 겹치는 금속도 있어요."),
    step("부딪히기","전자의 길이 왜 꺾일까요?","구슬이 핀에 맞듯 자유 전자는 흔들리는 이온 때문에 방향이 바뀌어요. 이렇게 흩어지는 일을 <b>산란</b>이라고 해요.",
      S=>result(act("move",S.tick===10?"처음으로":"한 칸 가기"),`열 칸 중 ${S.tick}칸을 갔어요. 무작위로 방향을 바꾼 횟수는 ${path(S).hits}번이에요.`),
      S=>plate({metal:true,path:path(S).p,tick:S.tick,shake:5},"파란 선 · 전자의 길"),S=>["산란",path(S).hits+"번"],"한 칸마다 약 55% 확률로 경로를 바꾼 놀이예요. 실제 충돌 확률은 아니에요."),
    step("데우기","뜨거운 구리선은 더 막혀요","온도를 높이면 이온이 더 크게 흔들려요. 전자가 더 자주 흩어져 <b>저항</b>이 커져요.",
      S=>result(slide(S,"temp","구리선 온도",20,100," °C",5),`20 °C 때의 약 <b>${hot(S).toFixed(2)}배</b>예요. 1 °C마다 처음 저항의 약 0.39%씩 더했어요.`),
      S=>plate({metal:true,shake:S.temp/7,tick:S.temp,path:seq(10,i=>[20+i*38,90+Math.sin(i*2)*S.temp*.5])},"이온의 흔들림을 키워 그렸어요"),S=>["저항",hot(S).toFixed(2)+"배"]),
    step("길이","긴 전선은 얼마나 더 막힐까요?","재료가 흐름을 막는 정도를 <b>저항률 ρ</b>라고 해요. 저항 R은 저항률에 길이 L을 곱하고 단면적 A로 나눠요.",
      S=>result(slide(S,"len","구리선 길이",1,10," m"),`R = ρL/A = 0.0168 × ${S.len} ÷ 1 = <b>${fmt(resistance(0,S.len,1))} Ω</b>이에요.`),
      S=>wire(0,S.len,1),S=>["단면적","1 mm²"],"20 °C 부근의 어림값이에요. 길이는 m, 넓이는 mm², 저항률은 Ω·mm²/m로 써요."),
    step("재료","길이와 굵기가 같다면요?","같은 크기의 전선을 골라 재료만 바꿔 보세요. 저항률이 작을수록 전류가 흐르기 쉬워요.",
      S=>result(pick(S,"metal","10 m, 1 mm²",metals.slice(0,2)),`저항률은 ${rho[S.metal]} Ω·mm²/m예요. 알루미늄선의 저항이 구리선의 약 ${fmt(rho[1]/rho[0])}배예요.`),
      S=>wire(S.metal,10,1),S=>["저항",fmt(10*rho[S.metal])+" Ω"]),
    step("섞기","다른 원자가 끼어들면요?","구리에 니켈을 섞은 <b>합금</b>인 콘스탄탄은 원자 배열이 고르지 않아 전자가 더 많이 흩어져요.",
      S=>result(pick(S,"alloy","같은 크기의 선",["순구리","콘스탄탄"]),`순구리 저항의 약 ${fmt(rho[2*S.alloy]/rho[0])}배예요. 합금은 섞는 비율에 따라 값이 달라요.`),
      S=>plate({metal:true,atom:S.alloy?"Ni":"",path:[[10,60],[195,70],[370,S.alloy?145:80]]},S.alloy?"니켈이 섞인 자리":"순구리"),S=>["저항률",rho[S.alloy*2]+" Ω·mm²/m"]),
    step("굵기","지름을 두 배로 키우면요?","그림은 굵기만 비교해요. 길이 10 m인 원형 구리선으로 계산해요. 지름이 두 배면 전자가 지나갈 단면적은 네 배가 돼요.",
      S=>result(slide(S,"area","단면적",1,6," mm²",.5),`0.168 ÷ ${S.area} ≈ <b>${fmt(.168/S.area)} Ω</b>이에요. 굵은 선일수록 같은 전류에서 열이 덜 나요.`),
      S=>wire(0,10,S.area),S=>["지름",fmt(2*Math.sqrt(S.area/Math.PI))+" mm"])
  ],{move:S=>{S.tick=(S.tick+1)%11;}});
  const colors=["빨강","초록","파랑","보라"], waves=[680,530,460,400];
  const lightColor=l=>l>700?"#82465f":l>=620?"#e53935":l>=580?"#ec9219":l>=560?"#c3ad08":l>=495?"#219958":l>=450?"#2474da":"#863fbd";
  const colorName=l=>l>=620?"빨강":l>=580?"주황":l>=560?"노랑":l>=495?"초록":l>=450?"파랑":"보라";
  const energy=l=>1240/l, edge=g=>Math.round(1240/g);
  const light=(l,kind,pass)=>one(part("solid2Light","beam",0,0,{color:lightColor(l),kind,pass}),kind===3?"반사":pass?"통과":"흡수 가능");
  const materials=["유리","다이아몬드","규소","구리"], gaps=[1.12,5.5];
  const type=S=>S.count<8?"도체":S.wide?"부도체":"반도체";
  const gap=lesson("gap-color","띠틈이 크면 투명해요","빛 한 알이 넘을 수 있는 높이를 찾아요.","파장 흡수 반사 적외선 투명 띠틈",
    {threshold:22,wave:550,color:0,kind:0,ray:900,surface:0,sample:0,answer:3,count:8,wide:0},[
    step("빛 한 알","짧은 파장에 힘이 실려요","문턱을 넘으려면 힘이 필요해요. 전자가 두 띠 사이의 <b>띠틈 E<sub>g</sub></b>을 넘으려면 빛 한 알이 충분한 에너지를 줘야 해요.",
      S=>result(slide(S,"wave","빛의 파장",400,700," nm",10),`빛의 에너지 E ≈ 1240 ÷ ${S.wave} = <b>${energy(S.wave).toFixed(2)} eV</b>예요. eV는 작은 에너지를 세는 단위예요.`),
      S=>band(energy(S.wave).toFixed(2)+" eV",8,0,140+Math.round(energy(S.wave)*37)),S=>["빛 한 알",energy(S.wave).toFixed(2)+" eV"],"그림은 빛의 에너지와 띠틈이 딱 맞는 경우예요."),
    step("색 고르기","눈에 보이는 빛을 줄 세워요","보이는 빛을 대략 1.8~3.1 eV로 잡아 봐요. 빨강에서 보라로 갈수록 파장이 짧아져요.",
      S=>result(pick(S,"color","색",colors)+range("가상 재료의 띠틈","threshold",S.threshold,18,31,1,S.threshold/10+" eV","1.8 eV","3.1 eV"),`${colors[S.color]} 빛의 예로 ${waves[S.color]} nm를 골랐어요. 한 알에 약 ${energy(waves[S.color]).toFixed(2)} eV예요.`),
      S=>light(waves[S.color],0,energy(waves[S.color])<S.threshold/10),S=>["흡수 경계",edge(S.threshold/10)+" nm · "+colorName(edge(S.threshold/10))],"1240을 띠틈으로 나누면 흡수 경계의 파장이 나와요. 이보다 짧은 파장의 빛은 흡수될 수 있어요."),
    step("흡수 경계","다이아몬드 너머가 보이는 까닭","띠틈으로 흡수가 시작될 파장을 짐작해요. 맑은 다이아몬드는 자외선까지 가야 하고 규소는 적외선부터 흡수할 수 있어요.",
      S=>result(pick(S,"kind","재료",["규소","다이아몬드"]),`1240 ÷ ${gaps[S.kind]} ≈ <b>${edge(gaps[S.kind])} nm</b>예요. ${S.kind?"보이는 빛은 문턱을 못 넘어요.":"보이는 빛은 문턱을 넘어요."}`),
      S=>band(gaps[S.kind]+" eV",8,0,S.kind?290:160),S=>["경계",edge(gaps[S.kind])+" nm"]),
    step("빛 쏘기","규소를 통과할 빛을 찾아요","빛 한 알의 에너지가 띠틈보다 작으면 그 빛으로 아래 띠의 전자를 위 띠로 올리기 어려워요.",
      S=>result(slide(S,"ray","파장",400,1600," nm",50),`${energy(S.ray).toFixed(2)} eV라서 ${energy(S.ray)>=1.12?"규소가 흡수할 수 있어요.":"1.12 eV에 못 미쳐 통과해요."} 적외선은 자주색 선으로 표시해요.`),
      S=>light(S.ray,2,energy(S.ray)<1.12),S=>["빛",S.ray>700?"적외선":"가시광선"],"반사와 다른 흡수는 뺐어요. 실제 규소에서는 격자의 떨림도 흡수에 관여해요."),
    step("반짝임","구리에서 빛이 되돌아와요","금속의 자유 전자가 빛의 전기장에 맞춰 흔들려요. 이 전자들이 다시 내보내는 빛이 겹쳐 강한 <b>반사</b>가 생겨요.",
      S=>result(pick(S,"surface","표면",["맑은 유리","매끈한 구리"]),S.surface?"구리는 파란빛을 더 많이 흡수해서 흰빛 아래서 붉게 보여요.":"유리는 보이는 빛을 대부분 통과시켜요."),
      S=>light(650,S.surface?3:0,!S.surface),S=>["주된 길",S.surface?"반사":"통과"]),
    step("겉모습","흰빛 아래 모습을 맞혀요","맑은 유리와 순수한 다이아몬드, 두꺼운 규소와 구리를 비교해요. 재료를 고르고 겉모습을 짝지어 보세요.",
      S=>result(pick(S,"sample","재료",materials)+pick(S,"answer","겉모습",["투명","짙은 회색","붉은 금속빛"]),S.answer===3?"어떤 빛이 돌아올까요?":S.answer===Math.max(0,S.sample-1)?"맞아요. 흡수와 반사가 겉모습을 정해요.":"다시 골라 보세요. 빛이 뒤까지 가나요?"),
      S=>light(620,S.sample,S.sample<2),S=>["시료",materials[S.sample]]),
    step("분류","빈자리와 띠틈을 함께 봐요","낮은 온도에서 띠가 일부만 차면 도체예요. 꽉 차면 다음 띠까지의 간격을 보고 상온에서 전자가 뛰기 쉬운지 따져요.",
      S=>result(slide(S,"count","아래 띠",1,8,"개")+pick(S,"wide","띠틈",["1.12 eV","5.5 eV"]),`이 모형은 <b>${type(S)}</b>예요. ${S.count<8?"같은 띠에 빈자리가 있어요.":S.wide?"열로 넘기 어려워요.":"열로 넘는 전자가 조금 있어요."}`),
      S=>band(gaps[S.wide]+" eV",S.count,0,S.wide?280:165),S=>["분류",type(S)],"3 eV 안팎은 반도체와 부도체를 나눠 보는 어림선이에요. 더 넓은 띠틈의 반도체도 있어요.")
  ]);

  const k=8.617e-5, factor=(t,g=1.12)=>Math.exp(-g/(2*k*t));
  const ni=t=>1e10*(t/300)**1.5*factor(t)/factor(300);
  const heat=(t,g=1.12)=>{const n=Math.min(7,Math.max(0,Math.round(2+Math.log10(factor(t,g)/factor(300,g)))));
    return band(t+" K",8-n,n,g===1.12?220:176);};
  const therm=(S,key="temp")=>slide(S,key,"절대 온도",250,400," K",5);
  const intrinsic=lesson("intrinsic","순수 반도체와 온도","온도계 눈금이 조금만 올라가도 전자가 늘어요.","진성 반도체 전도도 지수 저마늄",
    {ge:0,temp:300,volume:1,measure:0,warm:350},[
    step("두 문턱","어느 쪽이 뛰어넘기 쉬울까요?","낮은 담이 넘기 쉽듯 띠틈이 작으면 전자가 열을 받아 뛰기 쉬워요. 불순물이 거의 없는 <b>순수 반도체</b>를 살펴봐요.",
      S=>result(pick(S,"ge","상온 재료",["규소","저마늄"]),`띠틈은 약 ${S.ge?.67:1.12} eV예요. 저마늄 쪽이 약 ${(1.12-.67).toFixed(2)} eV 더 낮아요.`),
      S=>band(S.ge?"0.67 eV":"1.12 eV",8,0,S.ge?176:220),S=>["상온","300 K"]),
    step("열 받기","열이 전자를 위로 올려요","규소의 아래 띠인 <b>가전자대</b>에서 전자가 열을 얻어 전도대로 올라가요. 그 자리에는 빈칸이 생겨요.",
      S=>result(therm(S),`약 ${Math.round(S.temp-273.15)} °C예요. 위 띠의 전자가 늘면 아래 띠의 빈칸도 같은 수만큼 늘어요.`),
      S=>heat(S.temp),S=>["전도 전자",sci(ni(S.temp))+" /cm³"],"점은 변화 폭을 줄여 그린 표시예요. 점이 안 보일 때도 전자가 조금 있어요."),
    step("지수의 힘","온도가 분모에 들어가요","순수 반도체의 전자 농도에는 <b>지수 인자</b> exp(−E<sub>g</sub> ÷ 2kT)가 들어가요. T가 오르면 지수가 0에 가까워져요.",
      S=>result(therm(S),`exp(${(-1.12/(2*k*S.temp)).toFixed(2)}) ≈ ${sci(factor(S.temp))}예요. 300 K 때의 ${fmt(factor(S.temp)/factor(300))}배예요.`),
      S=>bars2(["300 K",S.temp+" K"],[1,factor(S.temp)/factor(300)],"배"),S=>["규소 띠틈","1.12 eV"],"k는 약 0.00008617 eV/K예요. 이 인자는 전자 하나가 뛰는 확률 자체와는 달라요."),
    step("전자 세기","작은 조각 속에 몇 개일까요?","300 K의 순수 규소 1 cm³에 전도 전자가 약 100억 개 있어요. 온도를 바꿔 조각 전체의 수를 구해요.",
      S=>result(therm(S)+pickN("부피","volume",[1,2,5],S.volume," cm³"),`1 cm³당 ${sci(ni(S.temp))}개에 부피를 곱하면 약 ${sci(ni(S.temp)*S.volume)}개예요.`),
      S=>bars2(["1 cm³","조각 전체"],[ni(S.temp),ni(S.temp)*S.volume]),S=>["전자 수",sci(ni(S.temp)*S.volume)+"개"],"300 K 값을 기준으로 지수 인자와 T의 1.5제곱을 반영했어요. 띠틈은 고정했고 자료마다 값이 달라요."),
    step("드문 전자","원자 몇 개에 하나일까요?","규소 1 cm³에는 원자가 약 5×10²²개 있어요. 원자 수를 전도 전자 수로 나눠 드문 정도를 살펴봐요.",
      S=>result(therm(S),`원자 약 <b>${sci(5e22/ni(S.temp))}개</b>에 전도 전자 한 개꼴이에요.`),
      S=>heat(S.temp),S=>["원자당 전자",sci(ni(S.temp)/5e22)+"개"]),
    step("전도도","데우면 어느 쪽이 잘 통할까요?","전기가 잘 통하는 정도가 <b>전도도</b>예요. 구리는 산란이 늘고 순수 규소는 전자 수가 빠르게 늘어요.",
      S=>result(slide(S,"warm","온도",300,360," K",5),`300 K에 비해 구리 전도도는 약 ${fmt(1/(1+.0039*(S.warm-300)))}배, 규소는 약 ${fmt(ni(S.warm)/1e10)}배예요.`),
      S=>bars2(["구리","순수 규소"],[1/(1+.0039*(S.warm-300)),ni(S.warm)/1e10],"배",Math.sqrt),S=>["기준","각각 300 K"],"규소의 이동도는 고정했어요. 작은 쪽도 보이도록 막대 높이는 배수의 제곱근으로 그렸어요."),
    step("열과 누설","저마늄은 왜 열에 민감할까요?","물을 막는 둑이 낮으면 물이 잘 넘쳐요. 저마늄은 띠틈이 작아서 같은 온도에서 열로 생긴 전하가 많아 전류가 새기 쉬워요.",
      S=>result(therm(S),`저마늄의 지수 인자는 규소의 약 ${sci(factor(S.temp,.67)/factor(S.temp))}배예요. 실제 농도 비는 다른 재료 성질에도 달려요.`),
      S=>bars2(["규소","저마늄"],[factor(S.temp),factor(S.temp,.67)],"",v=>v**.18),S=>["비교","지수 인자"],"차이가 커서 막대의 높이 차이를 줄였어요. 열에 녹는 온도를 비교한 것은 아니에요.")
  ]);
  const mu=[1350,480], carriers=["전자","양공"];
  const flow=(dir,y,z,tone,dur)=>({p:[[-165*dir,y,z],[165*dir,y,z]],tone,over:1,arrow:1,flow:go2(dur,tone,3)});
  function drift(dir,mode=2,e=5){
    const a=plate({},dir>0?"전기장 ↘":"전기장 ↖");
    a.W=[];
    if(mode!==1)a.W.push(flow(-dir,-45,62,"acc",10/e));
    if(mode!==0)a.W.push(flow(dir,45,62,"sun",10/e*mu[0]/mu[1]));
    return a;
  }
  const hole=lesson("hole","전자와 양공","빈자리를 따라가며 전류의 방향을 찾아요.","재결합 이동도 전기장 속도",
    {jump:0,seat:0,pairs:1,dir:0,who:0,field:5,time:1,mode:2},[
    step("빈자리","전자 하나를 위로 옮겨요","만원 버스에서 한 사람이 내리면 빈자리가 남아요. 가전자대에서 전자가 빠져나간 자리를 <b>양공</b>이라고 해요.",
      S=>result(pick(S,"jump","전자 하나",["아래에 두기","위로 올리기"]),S.jump?"파란 전자가 올라가고 아래에 빨간 양공이 남았어요.":"아래 띠가 꽉 차 있어요. 전자를 올려 보세요."),
      S=>band("규소",8-S.jump,S.jump),S=>["양공",S.jump+"개"]),
    step("자리 옮기기","빈자리가 전자와 엇갈려요","이웃 전자가 빈칸을 메우면 그 전자가 있던 자리가 비어요. 양공은 마치 <b>양전하</b>처럼 움직여요.",
      S=>result(slide(S,"seat","빈칸을 메운 횟수",0,6,"번"),`왼쪽 위부터 ${S.seat+1}번째가 비었어요. 횟수를 늘리면 전자는 ↖, 빈칸은 ↘로 가요.`),
      S=>plate({hole:S.seat},"빨간 +가 양공이에요"),S=>["빈자리",S.seat+1+"번째"]),
    step("쌍 만들기","만날 때는 둘이 함께 사라져요","전도 전자가 양공을 메우면 자유롭게 움직이던 둘이 한 쌍씩 사라져요. 이 일을 <b>재결합</b>이라고 해요.",
      S=>result(act("make","한 쌍 만들기")+act("join","한 쌍 합치기",true),S.pairs===0?"합칠 쌍이 없어요.":S.pairs===6?"그림에 여섯 쌍까지 담았어요.":`전도 전자와 양공이 각각 ${S.pairs}개예요.`),
      S=>band("전자와 양공",8-S.pairs,S.pairs),S=>["남은 쌍",S.pairs+"쌍"],"재결합할 때 에너지가 나와요. 규소에서는 주로 격자의 떨림으로 전해져요."),
    step("방향","전기장을 뒤집어 보세요","양공은 전기장 방향으로, 음전하인 전자는 그 반대로 조금씩 쏠려요. 파란 길은 전자, 노란 길은 양공이에요.",
      S=>result(pick(S,"dir","전기장",["오른쪽 아래 ↘","왼쪽 위 ↖"]),S.dir?"전자 ↘, 양공 ↖로 가요.":"전자 ↖, 양공 ↘로 가요."),
      S=>drift(S.dir?-1:1),S=>["양공 방향",S.dir?"↖":"↘"]),
    step("속도","전기장을 세게 걸면요?","전기장 E에 얼마나 잘 움직이는지를 <b>이동도 μ</b>라고 해요. 약한 전기장에서 평균적으로 쏠리는 속력은 μE예요.",
      S=>result(pick(S,"who","상온 규소",carriers)+slide(S,"field","전기장",1,10," V/cm"),`${mu[S.who]} × ${S.field} = ${num(mu[S.who]*S.field)} cm/s예요.`),
      S=>drift(1,S.who,S.field),S=>["이동도",mu[S.who]+" cm²/(V·s)"],"가볍게 도핑한 규소의 어림값이에요. 재료와 온도에 따라 달라요."),
    step("거리","같은 시간 동안 누가 더 갈까요?","전기장이 1 V/cm일 때 평균 이동 거리를 구해요. 속력에 시간을 곱해요. 1 μs는 백만분의 1초예요.",
      S=>result(slide(S,"time","시간",1,8," μs"),`전자는 ${fmt(13.5*S.time)} μm, 양공은 ${fmt(4.8*S.time)} μm 가요. 규소에서는 전자가 약 ${fmt(mu[0]/mu[1])}배 빨라요.`),
      S=>bars2(carriers,mu.map(v=>v*S.time/100)," μm"),S=>["전기장","1 V/cm"]),
    step("전류","반대로 가는데 왜 더할까요?","음전하가 왼쪽 위로 가면 전류는 오른쪽 아래로 흘러요. 양공이 만드는 전류도 오른쪽 아래라서 두 몫이 더해져요.",
      S=>result(pick(S,"mode","전류에 넣을 몫",["전자만","양공만","둘 다"]),`두 농도가 같을 때 전체 전류의 약 ${Math.round((S.mode===2?1:mu[S.mode]/(mu[0]+mu[1]))*100)}%예요. 그림은 입자가 가는 길이에요.`),
      S=>drift(1,S.mode),S=>["전류 방향","↘"])
  ],{make:S=>{S.pairs=Math.min(6,S.pairs+1);},join:S=>{S.pairs=Math.max(0,S.pairs-1);}});

  const types=["순수","n형","p형"], atoms=["Si","P","B"], charge=1.602e-19;
  // 완전 이온화, 열평형에서 다수 운반자와 소수 운반자의 농도
  const major=d=>d/2+Math.hypot(d/2,1e10), minor=d=>1e20/major(d);
  const density=S=>10**S.power, sigma=d=>charge*(major(d)*mu[0]+minor(d)*mu[1]);
  const dose=S=>range("1 cm³당 인 원자 수","power",S.power,12,16,1,sci(density(S))+"개","10¹²","10¹⁶");
  const swap=(i)=>plate({atom:atoms[i],extra:i},["규소 원자","인 · 전자 하나 제공","붕소 · 빈자리 하나"][i]);
  const doping=lesson("doping","불순물을 넣어 조절해요","원자 몇 개를 바꿔 전류의 주인공을 정해요.","도핑 인 붕소 페르미 준위 질량 작용 법칙 중성",
    {ph:0,bor:0,power:16,kind:0,ions:3,accept:0},[
    step("인 넣기","손이 하나 남는 원자를 넣어요","네 손으로 이웃을 잡는 규소 자리에 바깥 전자가 다섯인 인을 넣어요. 이렇게 다른 원자를 조금 섞는 일을 <b>도핑</b>이라고 해요.",
      S=>result(pick(S,"ph","가운데 원자",["규소 Si","인 P"]),S.ph?"남은 전자 하나가 쉽게 풀려나요. 전자가 더 많은 n형이에요.":"전자 네 개가 이웃과 결합해요."),
      S=>swap(S.ph),S=>["규소",types[S.ph]]),
    step("붕소 넣기","손이 하나 모자라면요?","붕소의 바깥 전자는 세 개예요. 모자란 전자를 이웃 결합에서 받아 오면 그쪽에 양공이 남아요.",
      S=>result(pick(S,"bor","가운데 원자",["규소 Si","붕소 B"]),S.bor?"양공이 더 많은 <b>p형</b>이에요. 붕소는 음이온으로 남아요.":"순수 규소에서는 전도 전자와 양공 수가 같아요."),
      S=>swap(2*S.bor),S=>["규소",types[2*S.bor]]),
    step("농도","조금 섞어도 큰 차이가 나요","300 K 규소에서 인이 전자를 하나씩 내놓는다고 봐요. 순수할 때의 전도 전자 농도는 약 10¹⁰ /cm³예요.",
      S=>result(dose(S),`전도 전자는 약 ${sci(major(density(S)))} /cm³예요. 순수할 때의 약 <b>${num(major(density(S))/1e10)}배</b>예요.`),
      S=>bars2(["순수","인 도핑"],[1e10,major(density(S))],"",Math.log10),S=>["전자 농도",sci(major(density(S)))+" /cm³"],"막대 높이는 10의 지수예요. 농도 눈금을 한 칸 올릴 때마다 인이 열 배가 돼요."),
    step("두 수의 곱","전자가 늘면 양공은 줄어요","온도가 같고 열평형이면 전자 농도 n과 양공 농도 p의 곱이 일정해요. 이걸 <b>질량 작용 법칙</b>이라고 해요.",
      S=>result(dose(S),`p = 10²⁰ ÷ ${sci(major(density(S)))} ≈ ${sci(minor(density(S)))} /cm³예요. 두 막대는 10의 지수예요.`),
      S=>bars2(["전자 n","양공 p"],[major(density(S)),minor(density(S))],"",Math.log10),S=>["np","10²⁰ /cm⁶"],"300 K 규소에서 순수할 때의 농도를 제곱했어요. 빛을 비춰 쌍을 계속 만들면 달라질 수 있어요."),
    step("전도도","전류를 나를 일꾼이 늘어요","전하량에 농도와 이동도를 곱하면 전도도가 돼요. 전자와 양공의 몫을 더해서 구해요.",
      S=>result(dose(S),`순수한 규소의 약 ${sci(sigma(density(S))/sigma(0))}배예요. S/cm는 전도도 단위예요.`),
      S=>bars2(["순수","n형"],[sigma(0),sigma(density(S))],"",v=>v**.25),S=>["전도도",fmt(sigma(density(S)))+" S/cm"],"이동도를 고정한 어림값이에요. 실제로는 도핑이 많아지면 산란도 늘어요. 막대는 두 번 제곱근을 취했어요."),
    step("기준선","띠 사이의 빨간 선을 보세요","전자가 어느 에너지까지 자리를 채우는지 알려 주는 기준이 <b>페르미 준위</b>예요. 도핑에 따라 기준이 달라져요.",
      S=>result(pick(S,"kind","규소",types),["순수하면 띠틈 가운데 가까이 있어요.","전자가 많아 전도대 쪽으로 올라가요.","양공이 많아 가전자대 쪽으로 내려가요."][S.kind]),
      S=>band("",8,0,244,[0,52,-52][S.kind]),S=>["기준선",["가운데 부근","위쪽","아래쪽"][S.kind]],"띠의 점은 기본 채움만 그렸어요. 드문 전도 전자와 양공은 생략했어요."),
    step("전하 합계","도핑해도 전체는 중성이에요","인에서 전자가 떠나면 양이온이 남아요. 붕소가 전자를 받으면 음이온이 남아요. 움직이는 전하와 고정된 전하를 더해요.",
      S=>{const q=S.ions*(S.accept?-1:1);return result(pick(S,"accept","불순물",["인","붕소"])+slide(S,"ions","이온 수",1,8,"개"),`이온 ${q}e와 ${S.accept?"양공":"전자"} ${-q}e를 더하면 ${q-q}이에요. e는 전하량의 기본 단위예요.`);},
      S=>bars2([S.accept?"음이온":"양이온",S.accept?"양공":"전자"],[S.ions,S.ions],"개"),S=>["전체 전하","0"])
  ]);
  // I는 mA, B는 T, d는 mm, 농도는 /cm³, 결과는 mV
  const hallV=(i,b,d,n)=>i*b*1e3/(charge*n*1e6*d);
  const voltage=S=>hallV(S.current,S.mag/10,S.thick/10,1e16);
  function hallPlate(b,pos=false,h=62,label){
    const a=plate({field:Math.sign(b),edge:-Math.sign(b),pos,h:b?h+45*Math.abs(b)+36:h},label||(!b?"자기장 꺼짐":b>0?"자기장 ↑":"자기장 ↓"));
    // 전류 +x, 자기장 +z이면 두 종류 모두 −y 쪽으로 쏠려요.
    a.W=[flow(1,80,60,"sun",1.8)];
    return a;
  }
  const inverse=S=>hallV(10,.5,.5,1)/S.mv;
  const hall=lesson("hall","홀 효과로 알아내기","판의 옆면에서 전하의 종류와 수를 읽어요.","홀 전압 자기장 센서 나침반 로런츠 힘",
    {on:0,reverse:0,current:10,mag:5,thick:5,sign:0,guess:2,mv:2,near:20,axis:0},[
    step("자기장","흐르는 전류 옆에 전압이 생겨요","바람에 자전거가 옆으로 밀리듯 자기장이 움직이는 전하를 옆으로 밀어요. 두 옆면 사이에 전압이 생기는 일이 <b>홀 효과</b>예요.",
      S=>result(pick(S,"on","n형 판의 자기장",["끄기","켜기"]),S.on?"전자가 한쪽에 쌓여요. 보라색 화살표가 자기장이에요.":"노란 전류는 흐르지만 양옆에 전압 차가 없어요."),
      S=>hallPlate(S.on),S=>["홀 전압",S.on?"생겨요":"0 V"]),
    step("옆으로","자기장을 거꾸로 걸면요?","전하가 받는 힘은 이동 방향과 자기장에 모두 수직이에요. em 앱에서 만나는 <b>로런츠 힘</b>이에요.",
      S=>result(pick(S,"reverse","자기장 방향",["위로 ↑","아래로 ↓"]),`전류는 ↘로 고정했어요. 전자가 ${S.reverse?"왼쪽 아래 ↙":"오른쪽 위 ↗"} 가장자리에 모여요.`),
      S=>hallPlate(S.reverse?-1:1),S=>["전자 쏠림",S.reverse?"↙":"↗"],"쌓인 전하가 만드는 전기력이 자기력을 상쇄하면 옆으로 더 쌓이지 않아요."),
    step("전압 크기","전류가 두 배면 전압도 두 배예요","홀 전압의 크기는 IB/(ned)예요. 전류 I와 자기장 B를 곱하고 농도 n, 기본 전하량 e, 두께 d로 나눠요.",
      S=>result(slide(S,"current","전류",1,20," mA")+range("자기장","mag",S.mag,0,10,1,S.mag/10+" T","0 T","1 T"),`두께 0.5 mm, 농도 10¹⁶ /cm³에서 약 ${voltage(S).toFixed(3)} mV예요.`),
      S=>hallPlate(S.mag/10,false,62,S.current+" mA"),S=>["전압 크기",voltage(S).toFixed(3)+" mV"],"한 종류의 전하가 주로 전류를 나른다고 봐요. 계산할 때 m와 A 단위로 바꿔요."),
    step("부호 읽기","어느 전하가 주로 흐를까요?","전류 ↘, 자기장 ↑에서 ↗ 쪽 전위에서 ↙ 쪽 전위를 빼요. 이때 전자가 모이면 음수, 양공이 모이면 양수예요.",
      S=>result(pick(S,"sign","측정값",["−6 mV","+6 mV"])+pick(S,"guess","판의 종류",["n형","p형"]),S.guess===2?"부호를 보고 골라 보세요.":S.guess===S.sign?"맞아요. 주로 흐르는 전하의 부호와 같아요.":"다시 골라 보세요. 전자는 음전하예요."),
      S=>hallPlate(1,!!S.sign),S=>["측정값",S.sign?"+6 mV":"−6 mV"],"측정선을 서로 바꾸면 부호도 바뀌어요. 먼저 방향을 정해야 해요."),
    step("농도 역산","옆 전압으로 수를 거꾸로 구해요","전류 10 mA, 자기장 0.5 T, 두께 0.5 mm로 고정해요. 농도는 IB를 ed와 홀 전압의 크기로 나눈 값이에요.",
      S=>result(slide(S,"mv","전압 크기",1,10," mV"),`농도는 약 ${sci(inverse(S))} /cm³예요. 같은 전류에서 전압이 클수록 농도는 낮아요.`),
      S=>bars2(["1 mV",S.mv+" mV"],[hallV(10,.5,.5,1),inverse(S)]),S=>["농도",sci(inverse(S))+" /cm³"]),
    step("센서","자석이 다가온 걸 알아내요","홀 센서는 전류를 일정하게 두고 전압으로 자기장을 읽어요. 문에 단 자석이 가까워지면 센서가 문이 닫힌 걸 알아낼 수 있어요.",
      S=>result(slide(S,"near","판에 수직인 자기장",0,50," mT",5),`전류 10 mA에서 약 ${hallV(10,S.near/1000,.5,1e16).toFixed(3)} mV예요. 자기장이 강할수록 신호가 커져요.`),
      S=>hallPlate(S.near/50,false,62,S.near+" mT"),S=>["센서 신호",hallV(10,S.near/1000,.5,1e16).toFixed(3)+" mV"]),
    step("나침반","여러 방향으로 자기장을 읽어요","휴대폰 나침반은 여러 축의 자기장 성분으로 방향을 찾아요. 홀 소자를 쓰는 방식에서는 판에 수직인 성분을 읽어요.",
      S=>result(pick(S,"axis","판과 자기장",["수직","평행","반대 수직"]),["신호가 크게 나와요.","수직 성분이 없어 신호가 0이에요.","신호의 부호가 바뀌어요."][S.axis]),
      S=>{const a=hallPlate(1-S.axis,false,62,"판에 수직인 성분");a.B.push(part("phone","phone",-290,0,{icon:"globe"}));return a;},
      S=>["수직 성분",["양수","0","음수"][S.axis]],"circuit 앱에서는 다이오드와 센서를 회로에 연결하는 법을 배워요.")
  ]);
  return [metal,gap,intrinsic,hole,doping,hall];
})();
