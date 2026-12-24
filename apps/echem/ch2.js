"use strict";

// 반쪽 전지와 유리 전극의 단면
SIZE.echem2Cup=[112,112,152];
ART.echem2Cup=(w,d,h,o)=>{
  const metal={Zn:MAT.steel,Cu:["#ffd5ae","#d57b47","#a34d2a"],Ag:MAT.white,H:MAT.navy};
  const liquid=o.kind==="Cu"?["#92ddff","#59b5ef","#2581bf"]:["#e1fbff","#abe3eb","#78baca"];
  let s=cyl(56,56,0,55,100,MAT.white)+cyl(56,56,5,51,72,liquid);
  if(o.kind==="pH"){
    s+=cyl(56,56,42,15,110,MAT.navy)+cyl(56,56,38,11,84,MAT.white)
      +cyl(56,56,40,7,70,MAT.teal)+disc(56,56,37,14,"#edfcff")+disc(56,56,37,10,"#82ded6");
  }else{
    const a=o.width||34;
    s+=cube(56-a/2,49,14,a,14,h-14,metal[o.kind]);
    s+=word(o.kind==="H"?"Pt":o.kind,"F",56,63,127,Math.min(17,a*.65),o.kind==="H"?"white":"#182842");
    if(o.kind==="H") for(let i=0;i<5;i++) s+=disc(32+i%2*9,62,60+i*10,4,"white");
  }
  s+='<g opacity=".38">'+cyl(56,56,4,53,72,liquid)+'</g>'+disc(56,56,100,55,"none");
  for(let i=0;i<(o.dots??6);i++) s+=disc(41+(i*17%51),83,23+(i*23%50),3.4,o.kind==="Cu"?"#124f99":"#217772",NOL);
  for(let i=0;i<5;i++) s+=line([[17,81,20+i*13],[17+(i%2?7:13),91,20+i*13]],"white",2);
  return s;
};
SIZE.echem2Meter=[144,52,108];
ART.echem2Meter=(w,d,h,o)=>{
  let s=cube(0,0,0,w,d,h,MAT.navy)+onF(9,35,w-18,62,d,"#dff9e6")
    +word(o.text,"F",72,d,74,Math.min(23,177/o.text.length),"#153648",1);
  for(let i=0;i<12;i++) s+=onF(17+i*9.4,44,6,10,d,i<Math.round(o.level*12)?"#17806a":"#abcabc");
  return s+cyl(22,26,h-3,8,7,o.reverse?MAT.bad:MAT.steel)+cyl(122,26,h-3,8,7,o.reverse?MAT.steel:MAT.bad)
    +ico("bolt","F",21,d,18,18,"#ffe488")+word(o.unit,"F",88,d,18,14);
};

SIZE.echem2Cell=[122,78,108];
ART.echem2Cell=(w,d,h,o)=>cube(0,0,0,w,d,85,MAT.teal)+cube(0,0,85,w,d,10,MAT.navy)
  +cyl(20,39,95,10,13,MAT.steel)+cyl(102,39,95,10,13,MAT.bad)
  +word("−","F",18,d,68,22)+word("+","F",104,d,68,22)
  +ico("bolt","F",61,d,62,25,"#ffdc80")+word(o.text,"F",61,d,29,20);

const [STDPOT,CELLEMF,SALTBRIDGE,NERNST,GIBBSE,PHELEC]=(()=>{
  const sym=["Zn","Cu","Ag","H"], ion=["Zn²⁺","Cu²⁺","Ag⁺","H⁺"], E=[-.76,.34,.80,0];
  const f=(v,n=2)=>v.toFixed(n), signed=v=>(v>0?"+":"")+f(v), volts=v=>signed(v)+" V";
  const answer=t=>"<p>"+t+"</p>", choose=(S,k,label,opts)=>picks(label,k,opts,S[k]);
  const slide=(S,k,label,a,b,out)=>range(label,k,S[k],a,b,1,out,String(a),String(b));
  const step=(n,h,b,scene,hud,c,r)=>({n,h,b:answer(b),scene,hud,c,r,k:c?"직접 해보기":"개념"});
  function lesson(id,title,sub,key,defaults,steps,acts={}){
    return {id,title,sub,key,legend:SIM,init:()=>({step:0,part:0,...defaults}),acts,
      enter:S=>Object.assign(S,defaults),goals:[0,2,4,6].map(i=>[steps[i].h,i]),steps,hud:S=>steps[S.step].hud(S)};
  }
  const cup=(id,x,y,i,o={})=>part("echem2Cup",id,x,y,{kind:sym[i],...o});
  const meter=(x,y,text,unit,level)=>part("echem2Meter","meter",x,y,{text,unit,level});
  function pair(a,b,left,right,text,level,opts={}){
    const gap=opts.gap||165, A=cup("left",-gap,65,a,opts.left), B=cup("right",gap,-65,b,opts.right);
    const M=meter(-90,-178,text,opts.unit||"V",level);
    M.reverse=opts.reverse;
    const W=[{p:[[-gap,65,152],[-gap,65,193],[-140,-178,112]],tone:"solid"},
      {p:[[gap,-65,152],[gap,-65,193],[-40,-178,112]],tone:"solid"}];
    return {B:[A,B,M],L:[under(A,left),under(B,right)],W};
  }
  function lineup(order,active,labels,extra={}){
    const B=order.map((i,j)=>cup("metal"+i,(j-1)*163,(1-j)*58,i,{width:i===active?48:28,...extra}));
    return {B,L:B.map((b,j)=>(j===1?above:under)(b,labels[j],{tone:order[j]===active?"sun":"mute"}))};
  }
  const metals=sym.slice(0,3), ions=ion.slice(0,3), values=metals.map((t,i)=>t+" "+signed(E[i]));
  const rank=[[0,1,2],[2,1,0],[1,2,0]];
  const half=(i,k=1,rev=false)=>{
    const n=k*(i===2?1:2), a=(k===1?"":k)+ion[i]+" + "+(n===1?"":n)+"e⁻", b=(k===1?"":k)+sym[i];
    return rev?b+" → "+a:a+" → "+b;
  };
  const std=lesson("standard-potential","표준 전위표 읽기","수소를 기준으로 전자를 받는 힘을 비교해요.","표준 환원 전위 수소 전극 산화제",{i:0,order:0,rev:0,k:1},[
    step("기준점","수소를 0 V로 정해요","높이를 잴 때 바다 표면을 기준으로 삼듯이 전극에도 기준이 필요해요. <b>표준 수소 전극</b>과 짝지어 전위차를 재요.",
      ()=>pair(3,1,"수소 0 V","구리 +0.34 V","+0.34",.65),()=>[["기준","0 V",0],["온도","25 °C",1]],null,"백금 표면에서 수소 기체와 수소 이온이 전자를 주고받아요. 이 장의 전위는 25 °C에서 보통 쓰는 값이에요."),
    step("줄 세우기","받기 쉬운 쪽부터 놓아요","<b>표준 환원 전위</b>가 클수록 이온이 전자를 받기 쉬워요. 표의 위쪽에 올 이온부터 차례로 골라 보세요.",
      S=>lineup(rank[S.order],rank[S.order][0],rank[S.order].map(i=>values[i])),S=>[["첫 이온",ion[rank[S.order][0]],1]],
      S=>ctl(choose(S,"order","큰 값부터",rank.map(a=>a.map(i=>ion[i]).join(" › "))))+answer(S.order===1?"맞아요. +0.80 > +0.34 > −0.76 순이에요.":"첫 자리에 가장 큰 +0.80 V가 오게 해 보세요.")),
    step("표 읽기","반쪽 반응을 찾아요","전자 e⁻가 화살표 왼쪽에 있는 줄을 읽어요. 이온을 골라 수소보다 전위가 높은지 살펴보세요.",
      S=>pair(3,S.i,"표준 수소",ion[S.i]+" / "+sym[S.i],signed(E[S.i]),Math.abs(E[S.i])),
      S=>[["환원 전위",volts(E[S.i]),1]],
      S=>ctl(choose(S,"i","이온",ions))+table(["환원 반응","V"],[2,1,0].map(i=>[half(i),signed(E[i])]))+answer(ion[S.i]+"의 값은 0 V보다 "+(S.i?"높아요.":"낮아요."))),
    step("식 뒤집기","반응을 뒤집으면 부호도 바뀌어요","아연 이온이 전자를 받는 식을 거꾸로 읽으면 아연이 전자를 내줘요. 이때는 <b>산화 전위</b>를 써요.",
      S=>pair(3,0,"수소",S.rev?"아연 산화":"아연 환원",signed(S.rev?.76:-.76),.76,{unit:"반응 전위 V",reverse:S.rev}),
      S=>[[S.rev?"산화":"환원",volts(S.rev?.76:-.76),1]],
      S=>ctl(choose(S,"rev","식의 방향",["환원","산화"]))+answer(half(0,1,S.rev)+"<br>전위는 "+volts(S.rev?.76:-.76)+"예요.")),
    step("계수","은을 두 배 얻으면 어떨까요","높이가 같은 계단을 두 사람이 올라가도 계단 높이는 같아요. 전위도 전하 한 단위당 에너지라서 반응량에 따라 커지지 않아요.",
      S=>lineup([0,2,1],2,["아연",S.k+"Ag","구리"],{dots:S.k*3}),S=>[["전자",S.k+"개",0],["전위",volts(E[2]),1]],
      S=>ctl(pickN("식에 곱할 수","k",[1,2,3],S.k,"배"))+answer(half(2,S.k)+"<br>계수와 관계없이 +0.80 V예요.")),
    step("산화제","상대의 전자를 누가 뺏을까요","자신은 전자를 받고 상대를 산화시키는 물질을 <b>산화제</b>라고 해요. 표준 상태에서 가장 센 산화제를 찾아보세요.",
      S=>lineup([2,1,0],S.i,[2,1,0].map(i=>ion[i]+" "+signed(E[i]))),S=>[["선택",ion[S.i],1]],
      S=>ctl(choose(S,"i","산화제 후보",ions))+answer(S.i===2?"맞아요. 은 이온의 환원 전위가 가장 커요.":volts(E[S.i])+"보다 더 큰 값을 찾아보세요.")),
    step("금속 고르기","전자를 내주는 힘도 읽어요","이번엔 표에서 화살표 오른쪽을 봐요. 세 금속 중 표준 상태에서 전자를 가장 잘 내주는 <b>환원제</b>를 골라 보세요.",
      S=>lineup([0,1,2],S.i,metals.map((t,i)=>t+" "+signed(-E[i]))),S=>[["산화 전위",volts(-E[S.i]),1]],
      S=>ctl(choose(S,"i","금속",metals))+answer(half(S.i,1,true)+"<br>"+(S.i?"산화 전위가 더 큰 금속이 있어요.":"아연의 산화 전위가 +0.76 V로 가장 커요.")))
  ]);

  const diff=(a,b)=>E[b]-E[a], equation=(a,b)=>signed(E[b])+" − ("+signed(E[a])+") = <b>"+volts(diff(a,b))+"</b>";
  const cell=(a,b)=>pair(a,b,sym[a]+" "+signed(E[a]),sym[b]+" "+signed(E[b]),signed(diff(a,b)),Math.abs(diff(a,b))/1.56,{gap:145+15*b});
  const combos=[[0,1],[1,2],[0,2]], names=combos.map(([a,b])=>sym[a]+"·"+sym[b]);
  const emf=lesson("cell-voltage","전지 전압 구하기","두 전극의 전위 차이로 전압을 구해요.","기전력 표준 전압 다니엘 전지 양극",{i:0,a:0,b:1,rev:0,k:1},[
    step("두 눈금","두 높이의 차를 구해요","두 층 사이의 높이처럼 <b>표준 전지 전압 E°</b>도 두 값의 차예요. 25 °C에서 보통 쓰는 환원 전위로 오른쪽에서 왼쪽 값을 빼요.",
      S=>cell(S.i,2),S=>[["전압",volts(diff(S.i,2)),1]],
      S=>ctl(choose(S,"i","왼쪽 산화 전극",values.slice(0,2)))+answer("오른쪽 은이 환원돼요.<br>"+equation(S.i,2))),
    step("극 찾기","어느 쪽이 +극일까요","전지가 저절로 방전할 때 환원 전위가 큰 쪽이 +극이에요. 전자는 도선을 따라 −극에서 +극으로 가요.",
      S=>cell(...combos[S.i]),S=>[["+극",sym[combos[S.i][1]],1]],
      S=>ctl(choose(S,"i","전극 짝",names)+choose(S,"rev","+극 예상",["왼쪽","오른쪽"]))+answer((S.rev?"맞아요. ":"두 값을 다시 비교해요. ")+ion[combos[S.i][1]]+"이 전자를 받아요.")),
    step("전극 선택","표에서 두 전극을 골라요","두 줄에 같은 환원 전위표를 펼쳤어요. 왼쪽이 산화하고 오른쪽이 환원한다고 두고 계산해 보세요.",
      S=>cell(S.a,S.b),S=>[["오른쪽 − 왼쪽",volts(diff(S.a,S.b)),1]],
      S=>ctl(choose(S,"a","왼쪽 (V)",values)+GAP+choose(S,"b","오른쪽 (V)",values))+answer(equation(S.a,S.b)+(S.a===S.b?"<br>같은 전극에 조건도 같아서 차가 없어요.":""))),
    step("반응 방향","부호로 방향을 알아내요","표준 상태에서 E°가 양수면 적어 둔 방향으로 반응이 저절로 진행될 수 있어요. 음수라면 반대 방향이에요.",
      S=>cell(S.rev,1-S.rev),S=>[["E°",volts(diff(S.rev,1-S.rev)),1]],
      S=>ctl(choose(S,"rev","산화시킬 금속",["Zn","Cu"]))+answer(equation(S.rev,1-S.rev)+"<br>"+(S.rev?"거꾸로 아연이 산화하는 쪽이 유리해요.":"적어 둔 방향이 유리해요.")),"전압의 부호만으로 반응 속도까지 알 수는 없어요."),
    step("최댓값","가장 멀리 떨어진 짝을 찾아요","세 짝을 바꿔 가며 전압을 비교해요. 표에서 맨 위와 맨 아래를 고르면 얼마나 차이가 날까요?",
      S=>cell(...combos[S.i]),S=>[["전압",volts(diff(...combos[S.i])),1]],
      S=>ctl(choose(S,"i","전극 짝",names))+answer(equation(...combos[S.i])+"<br>"+(S.i===2?"세 짝 중 가장 커요.":"한쪽을 바꾸면 더 커져요."))),
    step("다니엘 전지","음수를 빼면 더해져요","아연과 구리를 쓰는 <b>다니엘 전지</b>예요. 아연의 환원 전위 −0.76 V를 뺄 때 괄호를 풀어 보세요.",
      ()=>cell(0,1),()=>[["산화","Zn",0],["환원","Cu²⁺",1]],
      S=>ctl(choose(S,"rev","괄호를 풀면",["0.34 − 0.76","0.34 + 0.76"]))+answer((S.rev?"맞아요. ":"빼기 기호가 두 번 나와요. ")+equation(0,1))),
    step("직렬 연결","같은 방향으로 이으면 더해져요","한 전지의 +극을 다음 전지의 −극에 잇는 <b>직렬 연결</b>이에요. 전류가 거의 흐르지 않을 때의 전압을 더해 봐요.",
      S=>{
        const pos=i=>(i-(S.k-1)/2)*192;
        const B=seq(S.k,i=>part("echem2Cell","unit"+i,pos(i),0,{text:"1.10 V"}));
        const W=seq(S.k-1,i=>({p:[[pos(i)+41,0,108],[pos(i)+41,0,142],[pos(i+1)-41,0,142],[pos(i+1)-41,0,108]],tone:"solid thick"}));
        return {B,L:B.map((b,i)=>under(b,(i+1)+"번 전지")),W};
      },
      S=>[["전체 전압",f(1.1*S.k)+" V",1]],S=>ctl(pickN("전지 수","k",[1,2,3],S.k,"개"))+answer("1.10 × "+S.k+" = "+f(1.1*S.k)+" V예요."),"ev 앱에서는 전기차 배터리 안에서 여러 전지를 어떻게 잇는지 살펴봐요.")
  ]);

  function bridge(S){
    const t=S.t/10, open=S.step===3&&S.open||S.step===2&&S.t>0;
    const g=S.step===4?210:170;
    const A=cup("left",-g,55,0,{width:46-24*t,dots:3+S.t}), B=cup("right",g,-55,1,{width:22+24*t,dots:13-S.t});
    const wire=[[-g,55,152],[-g,55,218],[g,-55,218],[g,-55,152]];
    const W=[{p:wire,tone:"solid thick",flow:open||S.step===1&&S.path?null:go2(2)}];
    if(!open){
      const path=[[-g+30,55,77],[-g+30,55,120],[g-30,-55,120],[g-30,-55,77]];
      W.push({p:path,tone:"solid thick",over:1});
      if(S.step!==1||S.path){
        for(const dir of [-1,1]) W.push({p:[[0,0,120],[dir*(g-30),-dir*55,120],[dir*(g-30),-dir*55,77]],over:1,tone:dir<0?"acc":"sun",flow:go2(1.8,dir<0?"acc":"sun")});
      }
    }
    const labels=[["아연이 녹아요","구리가 붙어요"],S.path?["음이온 도착","양이온 도착"]:["전자 출발","전자 도착"],open?["양전하 축적","음전하 축적"]:["아연","구리"],open?["전류 멈춤","전류 멈춤"]:["산화","환원"],["Zn | Zn²⁺","Cu²⁺ | Cu"],["−"+f(65.38*t)+" g","+"+f(63.55*t)+" g"],["Zn²⁺ 증가","Cu²⁺ 감소"]][S.step];
    return {B:[A,B],W,L:[under(A,labels[0]),under(B,labels[1]),{id:"wire",x:0,y:0,z:218,dy:-28,text:open?"흐름 멈춤":"전자 →"},{id:"tube",x:0,y:0,z:120,dy:29,text:open?"끊어진 길":S.step===4?"||":"염다리"}]};
  }
  const time=S=>range("반응한 아연","t",S.t,0,10,1,f(S.t/10,1)+" mol","0 mol","1 mol");
  const salt=lesson("galvanic-cell","전지 속 들여다보기","전자가 가는 길과 이온이 가는 길을 나눠 봐요.","염다리 다니엘 전지 질량 전지 기호",{t:0,path:0,open:0},[
    step("두 막대","한쪽은 얇아지고 한쪽은 두꺼워져요","한 창고에서 짐을 빼고 다른 창고에 짐을 쌓듯 두 막대의 양이 달라져요. 아연은 이온이 되고 구리 이온은 금속이 돼요.",
      bridge,S=>[["반응한 아연",f(S.t/10,1)+" mol",1]],S=>ctl(playBtn("run","방전 보기",550)+act("reset","처음으로",1))+answer("Zn → Zn²⁺ + 2e⁻<br>Cu²⁺ + 2e⁻ → Cu"),"두께 변화와 점 개수는 반응의 방향을 보여 주려고 과장했어요."),
    step("두 길","전자는 어느 길로 갈까요","위쪽 도선과 아래쪽 <b>염다리</b>를 따라가 보세요. 염다리는 이온이 오갈 수 있도록 두 용액을 잇는 통로예요.",
      bridge,S=>[["따라갈 길",S.path?"용액":"도선",1]],S=>ctl(choose(S,"path","움직이는 입자",["전자","이온"]))+answer(S.path?"염다리에서 음이온은 아연 쪽으로, 양이온은 구리 쪽으로 가요.":"아연이 내놓은 전자를 구리 쪽에서 받아요.")),
    step("전하 쌓임","염다리를 빼면 왜 멈출까요","아연 쪽엔 양이온이 생기고 구리 쪽에선 양이온이 사라져요. 이온이 건너가지 못하면 작은 전하 차이도 전자 흐름을 막아요.",
      bridge,S=>[["전류",S.t?"멈춤":"흐름",1]],S=>ctl(act("remove","염다리 빼고 잠시 뒤")+act("reset","되돌리기",1))+answer(S.t?"아연 쪽엔 양전하, 구리 쪽엔 음전하가 남아 전류가 멎었어요.":"이온이 이동해서 전하의 균형을 맞춰요.")),
    step("다시 연결","도선을 둔 채 통로를 바꿔요","도선만 이어 두면 전류가 계속 흐를까요? 반응할 물질이 충분할 때 염다리를 뺐다가 다시 꽂아 보세요.",
      bridge,S=>[["이온 통로",S.open?"끊김":"연결",1]],S=>ctl(choose(S,"open","염다리",["꽂기","빼기"]))+answer(S.open?"잠시 뒤 전류가 멎어요. 전압이 0이 됐다는 뜻은 아니에요.":"두 길이 이어져 전류가 흐를 수 있어요.")),
    step("전지 기호","경계마다 선을 그어요","<b>전지 기호</b>는 왼쪽에 산화 쪽을 적어요. 금속과 용액 사이는 한 줄, 두 용액을 잇는 염다리는 두 줄이에요.",
      bridge,S=>[["가운데",S.path?"||":"|",1]],S=>ctl(choose(S,"path","Zn | Zn²⁺  ?  Cu²⁺ | Cu",["한 줄","두 줄"]))+answer(S.path?"맞아요. Zn | Zn²⁺ || Cu²⁺ | Cu예요.":"가운데는 염다리라서 선이 하나 더 필요해요.")),
    step("질량 변화","같은 몰 수에도 무게가 달라요","아연 1 mol이 녹을 때 구리 1 mol이 붙어요. 몰당 질량은 각각 약 65.38 g과 63.55 g이에요.",
      bridge,S=>[["구리 증가",f(6.355*S.t)+" g",1]],S=>ctl(time(S))+answer("아연은 "+f(S.t/10,1)+" × 65.38 = "+f(6.538*S.t)+" g 줄고 구리는 "+f(6.355*S.t)+" g 늘어요.")),
    step("용액 변화","막대에서 빠진 원자를 찾아요","두 용액이 각각 2 L이고 처음에 금속 이온이 각각 2 mol이었어요. 아연이 녹을수록 두 용액의 농도는 어떻게 달라질까요?",
      bridge,S=>[["Zn²⁺",f(1+S.t/20)+" M",0],["Cu²⁺",f(1-S.t/20)+" M",1]],S=>ctl(time(S))+answer("부피가 그대로라면 두 농도는 "+f(S.t/10,1)+" ÷ 2 = "+f(S.t/20)+" M씩 반대로 변해요."))
  ],{run:S=>{S.t=S.t%10+1;return S.t<10},reset:S=>S.t=0,remove:S=>S.t=1});

  const slope=.0592, standard=diff(0,1), logK=2*standard/slope;
  const concentration=k=>Number((10**k).toPrecision(4));
  function state(S){
    let a=concentration(S.zn), b=concentration(S.cu);
    if(S.step===4){a=.1+.09*S.t;b=1-.09*S.t}
    const q=a/b, log=S.step===5?S.t*logK/10:Math.log10(q);
    return {a,b,q,log,v:standard-slope*log/2};
  }
  function bath(S){
    const {a,b,v}=state(S);
    if(S.step===5)return pair(0,1,"Zn²⁺ 증가","Cu²⁺ 감소",f(v,4),v/standard,{gap:200,left:{dots:2+S.t},right:{dots:12-S.t}});
    return pair(0,1,"Zn²⁺ "+Number(a.toFixed(4))+" M","Cu²⁺ "+Number(b.toFixed(4))+" M",f(v,4),(v-.97)/.26,
      {gap:155+S.step*6,left:{dots:Math.max(1,12+Math.round(3*Math.log10(a)))},right:{dots:Math.max(1,12+Math.round(3*Math.log10(b)))}});
  }
  const voltage=S=>[["전압",f(state(S).v,4)+" V",1]];
  const molar=(S,k,title)=>range(title,k,S[k],-4,0,1,concentration(S[k])+" M","0.0001 M","1 M");
  const nernst=lesson("nernst","농도가 바뀌면 전압도 바뀌어요","25 °C에서 아연과 구리 이온의 비를 바꿔 봐요.","네른스트 식 반응 지수 평형 로그",{zn:0,cu:0,t:0},[
    step("출발점","두 용액을 1 M로 맞춰요","출발선을 맞추듯 두 이온의 농도를 1 M로 맞춰요. 이 모형에서 다니엘 전지의 전압은 25 °C의 보통 표준값인 1.10 V예요.",
      bath,voltage,null,"1 M는 용액 1 L에 1 mol이 있다는 뜻이에요. 정확한 식의 활동도는 여기서 농도를 1 M로 나눈 값으로 어림해요."),
    step("농도 비","생긴 쪽을 위에 놓아요","Zn + Cu²⁺ → Zn²⁺ + Cu에서 <b>반응 지수 Q</b>는 [Zn²⁺] ÷ [Cu²⁺]예요. 순수한 고체는 식에서 빼요.",
      bath,S=>[["Q",num(state(S).q),1]],S=>ctl(molar(S,"cu","구리 이온"))+answer("Q = 1 ÷ "+concentration(S.cu)+" = "+num(state(S).q)+"예요.")),
    step("로그","열 배마다 한 칸씩 세요","<b>네른스트 식</b>은 E = E° − (0.0592/n) × log Q예요. 25 °C에서 전자 수 n은 이 반응에서 2예요. log는 10을 밑으로 써요.",
      bath,S=>[["log Q",String(-S.cu),0],...voltage(S)],S=>ctl(molar(S,"cu","구리 이온"))+answer("Q가 "+num(state(S).q)+"이면 log Q는 "+(-S.cu)+"예요.<br>1.10 − 0.0296 × "+(-S.cu)+" = "+f(state(S).v,4)+" V예요.")),
    step("전압 조절","표준값보다 높여 보세요","두 농도를 따로 움직여요. 분자인 아연 이온을 줄일 때와 분모인 구리 이온을 줄일 때 전압이 어떻게 달라지나요?",
      bath,voltage,S=>ctl(molar(S,"zn","아연 이온")+molar(S,"cu","구리 이온"))+answer("Q = "+Number(state(S).q.toPrecision(4))+", E = "+f(state(S).v,4)+" V예요. "+(S.zn===S.cu?"두 농도가 같아요.":S.zn<S.cu?"표준값보다 높아요.":"표준값보다 낮아요."))),
    step("방전","반응이 갈수록 전압이 줄어요","부피가 같은 두 방에서 아연 이온은 늘고 구리 이온은 줄어요. 한 번에 0.09 M씩 바꾸며 전압을 따라가요.",
      bath,voltage,S=>ctl(playBtn("run","반응 진행",650)+act("reset","처음으로",1))+answer("Q = "+f(state(S).q)+"예요. Q가 커질수록 빼는 값도 커져요.")),
    step("평형 찾기","전압이 0인 지점을 찾아요","아주 큰 Q까지 식으로 살펴봐요. 반응이 양쪽으로 똑같이 진행되는 <b>평형</b>에서는 전압이 0이고 Q는 평형상수 K와 같아요.",
      bath,voltage,S=>ctl(range("log Q","t",S.t,0,10,1,f(state(S).log,3),"0","약 37.16"))+answer(S.t===10?"1.10 V를 다 뺐어요. 이때 Q = K예요.":"아직 "+f(state(S).v,3)+" V가 남아요. 오른쪽으로 더 가 보세요."),"react 앱에서 본 동적 평형처럼 두 방향의 반응 속도가 같아져요."),
    step("거꾸로 풀기","전압에서 농도를 추리해요","아연 이온이 1 M일 때 전압이 1.0408 V였어요. 표준값과의 차이를 0.0296 V로 나누면 log Q를 구할 수 있어요.",
      bath,voltage,S=>ctl(molar(S,"cu","구리 이온 예상"))+answer("0.0592 ÷ 0.0296 = 2라서 Q = 100이에요. "+(S.cu===-2?"맞아요. 1 ÷ 100 = 0.01 M예요.":"전압계가 1.0408 V를 가리키게 해 보세요.")))
  ],{run:S=>{S.t=S.t%10+1;return S.t<10},reset:S=>S.t=0});

  const F=96485, work=(n,v)=>n*F*v/1000;
  function gauge(labels,amounts,levels){
    const B=levels.map((v,i)=>part("bar","col"+i,(i-1)*155,(1-i)*50,{w:78,d:75,h:10+165*v,m:["teal","sun","acc"][i],grow:1}));
    return {B,L:B.flatMap((b,i)=>[under(b,labels[i]),above(b,amounts[i])]),V:[[0,0,190]]};
  }
  const energy=(n,v)=>gauge(["전자 수","전압","최대 일"],[n+" mol",f(v)+" V",f(work(n,v),1)+" kJ"],[n/4,v/2,work(n,v)/772]);
  const klog=i=>2*diff(...combos[i])/slope;
  const sci=x=>f(10**(x-Math.floor(x)),2)+" × 10<sup>"+Math.floor(x)+"</sup>";
  const gibbs=lesson("emf-gibbs","전압과 반응이 일어나는 힘","전하와 전압을 곱해 에너지를 구해요.","깁스 자유 에너지 패러데이 상수 ΔG 평형상수 전기 일",{n:2,v:11,i:0,rev:0,mol:5},[
    step("전하량","전자 한 묶음의 전하를 세요","한 상자에 든 물건 수를 알면 전체 수를 구할 수 있어요. 전자 1 mol의 전하 크기인 <b>패러데이 상수 F</b>는 약 96,485 C/mol이에요.",
      S=>gauge(["전자","1 mol당","전하량"],[S.n+" mol","96,485 C",num(S.n*F)+" C"],[S.n/4,.25,S.n/4]),S=>[["전하량",num(S.n*F)+" C",1]],
      S=>ctl(pickN("전자","n",[1,2,3,4],S.n," mol"))+answer(S.n+" × 96,485 = "+num(S.n*F)+" C예요. C는 전하량의 단위인 쿨롬이에요.")),
    step("부호","에너지를 내놓으면 음수예요","일정한 온도와 압력에서 <b>깁스 자유 에너지 변화</b>는 ΔG = −nFE예요. 반응식 한 번에 전자 2개가 오가는 다니엘 전지를 볼게요.",
      S=>cell(S.rev,1-S.rev),S=>[["ΔG°",f(-work(2,diff(S.rev,1-S.rev)),1)+" kJ/mol",1]],
      S=>ctl(choose(S,"rev","표준 상태",["방전 방향","역방향"]))+answer("−2 × 96,485 × ("+signed(diff(S.rev,1-S.rev))+") J/mol이에요. "+(S.rev?"ΔG°가 양수라 에너지가 필요해요.":"ΔG°가 음수라 저절로 갈 수 있어요."))),
    step("전압과 일","같은 전하로 얼마나 일할까요","1 V는 전하 1 C당 1 J이에요. 전자 2 mol이 이동할 때 전압을 바꿔 보세요. 막대마다 눈금 단위가 달라요.",
      S=>energy(2,S.v/10),S=>[["최대 일",f(work(2,S.v/10),1)+" kJ",1]],
      S=>ctl(range("일정한 전압","v",S.v,0,20,1,f(S.v/10,1)+" V","0 V","2 V"))+answer("192,970 C × "+f(S.v/10,1)+" V = "+num(2*F*S.v/10)+" J이에요. 1,000으로 나누면 kJ이 돼요.")),
    step("전자 수","식의 크기를 바꿔 봐요","다니엘 전지의 식을 두 배 쓰면 전자 수도 두 배가 돼요. 같은 조건에서 식에 적힌 양만큼 반응할 때 내놓는 에너지를 비교해요.",
      S=>energy(S.n,1.1),S=>[["ΔG°",f(-work(S.n,1.1),1)+" kJ/mol",1]],
      S=>ctl(pickN("전자 수 n","n",[2,4],S.n,"개"))+answer("전압은 1.10 V 그대로예요. 식을 "+S.n/2+"배 쓰면 ΔG°도 "+S.n/2+"배예요.")),
    step("평형상수","전압 0에서 식을 풀어요","평형에서는 E = 0, Q = K예요. 네른스트 식에서 항을 옮기면 25 °C에서 <b>log K = nE° ÷ 0.0592</b>가 돼요.",
      S=>cell(...combos[S.i]),S=>[["log K",f(klog(S.i)),1]],
      S=>ctl(choose(S,"i","전자 2개로 맞춘 짝",names))+answer("2 × "+f(diff(...combos[S.i]))+" ÷ 0.0592 ≈ "+f(klog(S.i))+"예요."),"은 이온은 하나마다 전자를 하나 받아요. 아연이나 구리 원자 하나와 짝지을 때 은 이온이 둘 필요해요."),
    step("크기 읽기","로그에서 K로 돌아가요","log K가 3이면 K는 10³, 즉 1,000이에요. 막대는 log K를 보여 줘요. 전극을 바꿔 어느 쪽이 생성물에 더 유리한지 비교해요.",
      S=>{const scene=gauge(names,names.map((_,i)=>f(klog(i),1)),names.map((_,i)=>klog(i)/55));scene.B.forEach((b,i)=>b.m=i===S.i?"sun":"steel");return scene},
      S=>[["log K",f(klog(S.i)),1]],S=>ctl(choose(S,"i","표준 전압으로 계산",names))+answer("K ≈ "+sci(klog(S.i))+"이에요. "+(S.i===2?"세 반응 중 K가 가장 커요.":"K가 1보다 훨씬 커서 생성물 쪽이 유리해요.")),"반올림한 표준 전압을 쓰면 K의 앞자리도 바뀔 수 있어요. 몇 자리 수인지에 주목해요."),
    step("최대 일","반응량만큼 일을 계산해요","전압을 1.10 V로 유지한다고 해요. 아연 1 mol마다 전자 2 mol이 움직여요. 얻을 수 있는 최대 전기 일은 −ΔG예요.",
      S=>energy(S.mol/5,1.1),S=>[["최대 일",f(work(S.mol/5,1.1),1)+" kJ",1]],
      S=>ctl(range("아연","mol",S.mol,1,10,1,f(S.mol/10,1)+" mol","0.1 mol","1 mol"))+answer(f(S.mol/5,1)+" × 96,485 × 1.10 ÷ 1,000 ≈ "+f(work(S.mol/5,1.1),1)+" kJ이에요."),"아주 천천히 가역적으로 반응할 때의 한계예요. 전류가 흐르면 내부 저항 등으로 얻는 일이 줄어요.")
  ]);

  const concV=S=>slope*(S.b-S.a)/2;
  const twin=S=>pair(1,1,concentration(S.a)+" M",concentration(S.b)+" M",f(concV(S),4),Math.abs(concV(S))/.1184,
    {left:{dots:13+3*S.a},right:{dots:13+3*S.b}});
  // 예시 센서의 pH 7 영점은 +12 mV, 기울기는 pH당 −57 mV
  const raw=p=>12-57*(p-7), read=(v,mode)=>7-(v-(mode?12:0))/(mode===2?57:59.2);
  const probe=(p,value,unit="mV")=>{
    const A=cup("left",-120,40,1,{kind:"pH",dots:15-p}), M=meter(120,-50,value,unit,p/14);
    return {B:[A,M],L:[under(A,"유리막"),above(M,"pH 미터")],W:[{p:[[-120,40,152],[-120,40,195],[70,-50,195],[70,-50,111]],tone:"solid"}]};
  };
  const ph=lesson("ph-electrode","농도 전지와 pH 전극","농도 차이가 만드는 작은 전압을 읽어요.","농도 전지 수소 이온 유리막 pH 미터 보정",{a:-2,b:0,ph:6,mode:0,noise:0},[
    step("같은 구리","두 방의 진하기만 달라요","물 높이가 다른 두 수조처럼 농도가 다른 두 용액도 차이가 있어요. 양쪽에 똑같은 구리 전극을 놓은 <b>농도 전지</b>예요.",
      twin,S=>[["오른쪽 − 왼쪽",f(concV(S),4)+" V",1]],S=>ctl(molar(S,"a","왼쪽 Cu²⁺")+molar(S,"b","오른쪽 Cu²⁺"))+answer(S.a===S.b?"농도도 같아서 전압이 0이에요.":(S.a>S.b?"왼쪽":"오른쪽")+"이 더 진해서 그쪽에서 구리 이온이 전자를 받아요.")),
    step("차이 계산","표준 전위끼리 지워져요","두 표준 전위가 같아요. 25 °C에서 오른쪽 전위에서 왼쪽을 빼면 0.0296 × log(오른쪽 농도 ÷ 왼쪽 농도) V예요.",
      twin,S=>[["전압",f(concV(S),4)+" V",1]],S=>ctl(molar(S,"a","왼쪽 Cu²⁺ · 오른쪽 1 M"))+answer("농도비가 "+num(10**(-S.a))+"배예요. 0.0296 × "+(-S.a)+" = "+f(concV(S),4)+" V예요.")),
    step("수소 이온","pH 한 칸은 열 배예요","묽은 용액에서 수소 이온 농도가 10배가 되면 pH가 1 낮아져요. 이상적인 전극의 전압 차이는 25 °C에서 한 칸에 약 59.2 mV예요.",
      S=>probe(S.ph,f((7-S.ph)*59.2,1)),S=>[["pH 7과 차이",f((7-S.ph)*.0592,4)+" V",1]],
      S=>ctl(slide(S,"ph","시료 pH",4,10,S.ph))+answer("pH 7에 비해 수소 이온 농도가 "+Number((10**(7-S.ph)).toPrecision(3))+"배예요. 전압은 (7 − "+S.ph+") × 59.2 mV예요.")),
    step("유리막","둥근 끝이 차이를 감지해요","<b>유리 전극</b> 끝에는 얇은 유리막이 있어요. 안쪽 용액은 일정해요. 바깥 시료의 수소 이온에 따라 막 양쪽의 전위차가 달라져요.",
      ()=>probe(6,"6.00","pH"),()=>[["안쪽","일정",0],["바깥","시료",1]],null,"미터는 유리 전극과 기준 전극 사이의 전압을 재요. 두 전극을 한 몸에 넣기도 해요."),
    step("영점","pH 7에서 어긋남을 찾아요","자 눈금의 시작점을 맞추듯 pH를 아는 <b>표준 용액</b>으로 보정해요. 예시 센서는 pH 7에서 12 mV를 보여요.",
      S=>probe(7,f(read(raw(7),S.mode)),"pH"),S=>[["표시",f(read(raw(7),S.mode)),1]],
      S=>ctl(choose(S,"mode","pH 7 용액",["보정 전","12 mV 빼기"]))+answer(S.mode?"이제 7.00이에요. 다른 pH에서도 맞는지 살펴봐요.":"0 mV를 기준으로 읽어서 7보다 낮게 나와요.")),
    step("두 점 보정","눈금 간격도 맞춰요","예시 센서가 pH 4에서 183 mV, pH 7에서 12 mV를 보여요. 두 점 사이의 한 칸은 (183 − 12) ÷ 3 = 57 mV예요.",
      S=>probe(4,f(read(raw(4),S.mode)),"pH"),S=>[["표시",f(read(raw(4),S.mode)),1]],
      S=>ctl(choose(S,"mode","pH 4 용액",["보정 전","영점만","두 점"]))+answer(S.mode===2?"7 − (183 − 12) ÷ 57 = 4.00이에요.":"한 칸을 59.2 mV로 보니 4.00과 차이가 나요.")),
    step("읽기 오차","전압이 흔들리면 얼마나 달라질까요","두 점 보정을 마친 미터로 pH 6인 용액을 읽어요. 원래 전압 69 mV에 작은 오차를 더해 보세요.",
      S=>probe(6,f(read(69+S.noise,2)),"pH"),S=>[["표시",f(read(69+S.noise,2)),1]],
      S=>ctl(slide(S,"noise","전압 오차",-6,6,S.noise+" mV"))+answer("표시값은 7 − ("+(69+S.noise)+" − 12) ÷ 57이에요. pH 오차는 "+signed(-S.noise/57)+"예요."),"analysis 앱에서는 측정값의 오차를 어떻게 읽을지 더 살펴봐요.")
  ]);
  ph.steps.slice(4).forEach(s=>s.legend=EX);
  return [std,emf,salt,nernst,gibbs,ph];
})();
