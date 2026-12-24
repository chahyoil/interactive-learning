"use strict";

ART.stats2Coin=(w,d,h,o)=>{
  const r=w/2-1, m=mat(o), n=Math.max(1,Math.round(h/9));
  return seq(n,i=>cyl(w/2,d/2,h*i/n,r,h/n,m)).join("")+
    disc(w/2,d/2,h,r*.78,m[1],NOL)+
    ico(o.icon||"star","T",w/2,d/2,h,w*.57,"#fff");
};
SIZE.stats2Coin=[48,48,9];

// 눈금 하나가 한 단위인 곡선판. 같은 넓이가 같은 확률을 나타내요.
ART.stats2Curve=(w,d,h,o)=>{
  const X=t=>w*(t+8)/16, Y=d/2, Z=t=>35+(h-40)/o.scale*Math.exp(-.5*((t-o.center)/o.scale)**2);
  const points=seq(321,i=>i/20-8);
  const fill=(a,b,c)=>pg([[X(a),Y,35],...points.filter(t=>t>=a&&t<=b).map(t=>[X(t),Y,Z(t)]),[X(b),Y,35]],c,NOL);
  return cube(0,0,0,w,d,35,MAT.navy)+fill(-8,8,MAT.acc[0])+fill(o.lo,o.hi,MAT.sun[1])+
    line(points.map(t=>[X(t),Y,Z(t)]),MAT.acc[2],3)+
    seq(15,i=>word(i-7,"F",X(i-7),d,17,15)).join("")+
    line([[X(o.mark),Y,35],[X(o.mark),Y,Z(o.mark)+13]],MAT.bad[2],4);
};
SIZE.stats2Curve=[560,34,270];

const [PROBA,COND,BAYES,BINOM,NORMAL_,CLT]=(()=>{
  const dec=v=>+v.toFixed(2), percent=v=>dec(100*v)+"%";
  const slide=(S,label,key,min,max,unit="",step=1)=>range(label,key,S[key],min,max,step,S[key]+unit,min+unit,max+unit);
  const choose=(S,label,key,opts)=>picks(label,key,opts,S[key]);
  const result=(control,answer,scene,...hud)=>({html:ctl(control)+"<p>"+answer+"</p>",scene,hud:hud.map((a,i)=>[...a,i===hud.length-1?1:0])});
  // 같은 계산에서 조작 풀이와 그림, 숫자판을 함께 만들어요.
  function lesson(id,title,sub,key,legend,initial,acts,rows){
    const steps=rows.map(([n,h,b,view,r])=>({n,h,k:"직접 해보기",b:"<p>"+b+"</p>",r,
      c:S=>view(S).html,scene:S=>view(S).scene}));
    return {id,title,sub,key,legend,init:()=>({step:0,...initial}),acts,
      goals:[0,2,4,6].map(i=>[rows[i][1],i]),hud:S=>rows[S.step][3](S).hud,steps};
  }
  const coin=(i,x,y,on,o={})=>part("stats2Coin","coin"+i,x,y,{m:on?"sun":"acc",icon:on?"star":"heart",...o});
  function pair(a,b,names,art="bar"){
    const B=[a,b].map((v,i)=>part(art,"pair"+i,i?125:-125,0,{w:84,d:84,icon:i?"heart":"star",h:Math.max(2,205*v/Math.max(a,b,1e-9)),m:i?"acc":"sun",grow:1}));
    return {B,L:[above(B[0],names[0]),under(B[1],names[1])]};
  }
  const ratio=(a,b)=>a+" ÷ "+b+" ≈ <b>"+percent(a/b)+"</b>";
  const toss=memo((n,seed)=>{const r=rng(seed);return seq(n,()=>+(r()<.5));});
  function combos(test){
    const B=[];
    for(let i=0;i<4;i++){
      const x=(i-1.5)*148;
      B.push(part("pad","tray"+i,x,0,{w:116,d:170,h:8}));
      for(let j=0;j<2;j++) B.push({...coin(i*2+j,x,j?37:-37,!(i&(2>>j)),{w:60,d:60}),z:8});
      if(test(i)) B.push({...part("bar","edge"+i,x,75,{w:110,d:10,h:7,m:"sun"}),z:8});
    }
    return {B};
  }
  const proba=lesson("proba","일어날 가능성","어떤 결과를 한 가지로 셀까요?","확률 여사건 큰 수의 법칙 합집합",SIM,
    {heads:1,gold:3,count:10,seed:11,total:100,tries:2,join:0,streak:4},
    {more:S=>{S.count=Math.min(500,S.count+10);return S.count<500;},again:S=>{S.seed++;S.count=10;}},[
    ["경우 세기","두 번 던지면 몇 가지일까요?","사진 두 장을 차례로 놓듯 동전 두 번의 결과를 놓았어요. 안쪽이 첫 번째예요. 별은 앞면, 하트는 뒷면이에요.",S=>{
      const test=i=>2-(i>>1)-(i%2)===S.heads;
      return result(pickN("앞면 횟수","heads",[0,1,2],S.heads,"번"),"노란 띠가 붙은 쟁반을 세어 봐요. 앞뒤와 뒤앞은 순서가 달라요.",combos(test),["전체","4가지"],["고른 경우",[1,2,1][S.heads]+"가지"]);
    }],
    ["확률 계산","여덟 개 중 별을 뽑아요","어느 동전이나 뽑힐 기회가 같아요. 이때 <b>확률</b>은 원하는 경우의 수를 전체 경우의 수로 나눈 값이에요.",S=>
      result(slide(S,"별 동전","gold",0,8,"개"),"별을 뽑을 확률은 "+S.gold+" ÷ 8 = <b>"+percent(S.gold/8)+"</b>예요.",
        {B:seq(8,i=>coin(i,(i%4-1.5)*100,i<4?-55:55,i<S.gold,{w:75,d:75}))},["별",S.gold+"개"],["전체","8개"])],
    ["던져 보기","앞면 비율을 쌓아 봐요","앞뒤가 반반인 동전을 서로 영향 없이 던져요. 컴퓨터로 이런 일을 흉내 내는 게 <b>모의실험</b>이에요.",S=>{
      const a=toss(S.count,S.seed).reduce((u,v)=>u+v,0),b=S.count-a;
      return result((S.count<500?playBtn("more","10번씩 던지기",420):"500번을 마쳤어요.")+act("again","새로 10번",1),
        "앞면이 나온 비율은 "+ratio(a,S.count)+"예요.",pair(a,b,["앞 "+a,"뒤 "+b],"stats2Coin"),["던진 수",S.count],["앞면",percent(a/S.count)]);
    }],
    ["큰 수의 법칙","반반에 얼마나 가까울까요?","같은 조건에서 독립적으로 많이 던질수록 앞면 비율이 확률에 가까워지는 경향을 <b>큰 수의 법칙</b>이라고 해요.",S=>{
      const v=seq(9,i=>mean(toss(S.total,41+i)));
      return result(pickN("한 줄마다 던지는 수","total",[10,100,1000,10000],S.total,"번"),"아홉 줄의 앞면 비율을 비교해요. 노란 선은 50%예요.",
        {B:chart(v,{unit:240,sp:60}),W:[{p:[[-270,30,120],[270,30,120]],tone:"sun thick",over:1}]},["최소",percent(Math.min(...v))],["최대",percent(Math.max(...v))]);
    },"한 번 더 던질 때마다 차이가 줄어든다는 뜻은 아니에요."],
    ["반대 사건","한 번이라도 앞면이 나올까요?","반대로 생각해 봐요. 앞면이 한 번도 안 나오는 일이 <b>여사건</b>이에요. 매번 뒷면일 확률은 ½씩 곱해요.",S=>{
      const q=.5**S.tries;
      return result(slide(S,"독립적으로 던지기","tries",1,6,"번"),"1 − (½)ⁿ = 1 − 1/"+2**S.tries+" ≈ <b>"+percent(1-q)+"</b>예요. n은 던진 수예요.",pair(1-q,q,["앞면 있음","전부 뒤"]),["전부 뒤",percent(q)],["앞면 있음",percent(1-q)]);
    }],
    ["그리고·또는","겹친 쟁반은 한 번만 세요","동전을 독립적으로 두 번 던져요. 첫째가 앞일 때와 둘째가 앞일 때에 함께 들어가는 쟁반은 앞앞 하나예요.",S=>
      result(choose(S,"두 조건을 잇는 말","join",["그리고","또는"]),S.join?"둘 중 하나라도 맞으면 돼요. ½ + ½ − ¼ = ¾이에요.":"둘 다 맞아야 해요. ½ × ½ = ¼이에요.",combos(i=>S.join?i!==3:i===0),["노란 띠",S.join?"3개":"1개"],["확률",S.join?"75%":"25%"])],
    ["연속 기록","이제 뒷면이 나올 차례일까요?","앞면이 줄줄이 나왔어요. 앞뒤가 반반이고 던질 때마다 독립이라면 다음 동전은 지난 기록을 기억하지 못해요.",S=>
      result(slide(S,"지금까지 연속 앞면","streak",2,8,"번"),"처음부터 이 기록이 나올 확률은 1/"+2**S.streak+"이에요. 다음 뒷면은 여전히 ½이에요.",
        {B:seq(S.streak,i=>coin(i,(i-S.streak/2)*67,0,true)).concat(part("bucket","next",S.streak*34+45,0))},["다음 뒷면","50%"]) ,"카드·주사위·마술의 확률은 play 앱에서 이어 봐요."]
  ]);

  // 20명 중 열 명이 안경을 쓰고, 여덟 명이 합창단이에요.
  function students(base,hit,k=6,split=false){
    const B=[];
    for(let i=0;i<20;i++){
      const glasses=i<10, sing=glasses?i<k:i<18-k;
      const inGroup=base(glasses,sing);
      B.push(part("person","kid"+i,(i%5-2)*75+(split?(glasses?-90:90):0),
        (Math.floor(i/5)-1.5)*74,{m:!inGroup?"off":hit(glasses,sing)?"sun":"acc",h:inGroup?74:48}));
    }
    return {B};
  }
  const both=(g,s)=>g&&s, all=()=>true, glasses=g=>g, choir=(g,s)=>s;
  const cond=lesson("cond","알고 나면 달라져요","스무 명 중 누구를 남겨야 할까요?","조건부 확률 독립 복원 추출",EX,
    {group:0,rowPick:0,reverse:0,k:4,replace:1,column:0,guess:0},{},[
    ["범위 좁히기","조건에 맞는 친구만 남겨요","사진을 오리듯 한 반에서 조건에 맞는 친구만 골라요. 회색은 빼고, 남은 친구 중 합창단은 노란색이에요.",S=>{
      const a=[8,6,2][S.group],b=S.group?10:20;
      return result(choose(S,"남길 친구","group",["전체","안경 씀","안경 안 씀"]),"남은 "+b+"명 중 합창단은 "+a+"명이에요.",students([all,glasses,g=>!g][S.group],choir),["기준",b+"명"],["합창단",a+"명"]);
    }],
    ["새 분모","안경을 썼다면 합창단일까요?","어떤 사실을 알 때 다시 구한 확률이 <b>조건부 확률</b>이에요. 그 조건에 맞는 사람 수가 새 분모예요.",S=>{
      const a=S.rowPick?2:6;
      return result(choose(S,"알고 있는 사실","rowPick",["안경 씀","안경 안 씀"]),ratio(a,10)+"예요. 전체 20명으로 나누지 않아요.",pair(a,10-a,["합창단 "+a,"그 밖 "+(10-a)]),["조건에 맞는 수",10],["확률",percent(a/10)]);
    }],
    ["방향 바꾸기","같은 여섯 명을 다르게 나눠요","안경을 쓴 친구 10명과 합창단 8명이 있어요. 두 무리에 다 들어가는 친구는 6명이에요.",S=>{
      const b=S.reverse?8:10;
      return result(choose(S,"어느 쪽에서 출발할까요?","reverse",["안경 → 합창","합창 → 안경"]),ratio(6,b)+"예요. 방향을 바꾸면 분모도 바뀌어요.",students(S.reverse?choir:glasses,both,6,true),["겹침","6명"],["확률",percent(6/b)]);
    }],
    ["독립 판단","안경이 단서가 될까요?","안경을 썼다는 조건을 붙여도 합창단일 확률이 같다면 두 사건은 <b>독립</b>이에요. 합창단 8명의 구성을 바꿔요.",S=>
      result(slide(S,"합창단 중 안경 쓴 수","k",0,8,"명"),"전체는 8/20, 안경을 쓴 쪽은 "+S.k+"/10이에요. "+(S.k===4?"같아서 독립이에요.":"달라서 독립이 아니에요."),students(glasses,choir,S.k),["전체","40%"],["안경 씀",percent(S.k/10)])],
    ["두 번 뽑기","뽑은 이름표를 다시 넣을까요?","20명 중 합창단은 8명이에요. 이름표를 섞어 한 장씩 두 번 뽑아요. 두 번 다 합창단일 확률을 구해요.",S=>{
      const a=7+S.replace,b=19+S.replace;
      return result(choose(S,"첫 장 처리","replace",["빼 둬요","다시 넣어요"]),"처음 확률에 첫 장이 합창단일 때의 다음 확률을 곱해요. 8/20 × "+a+"/"+b+" ≈ "+percent(.4*a/b)+"예요.",pair(.4,a/b,["첫째 40%","둘째 "+percent(a/b)]),["두 번 다",percent(.4*a/b)]);
    }],
    ["표 읽기","한 열만 더해 답을 찾아요","합창단인지 알 때 안경을 썼을 확률을 구해요. 고른 열을 아래로 더해 보세요.",S=>{
      const a=S.column?4:6,b=S.column?12:8;
      return result(table(["안경","합창단","그 밖"],[["씀",6,4],["안 씀",2,8]])+choose(S,"남길 열","column",["합창단","그 밖"]),ratio(a,b)+"예요.",students((g,s)=>S.column?!s:s,glasses),["열 합계",b],["안경 씀",a]);
    }],
    ["거꾸로 읽기","공연 명단에서 한 명을 뽑아요","합창단 명단에서 무작위로 한 명을 뽑았어요. 안경을 썼을 확률을 구할 때 무엇으로 나눌까요?",S=>
      result(choose(S,"겹친 6명을 나눌 수","guess",["20명","10명","8명"]),["6/20은 두 조건이 함께 맞을 확률이에요.","6/10은 안경을 쓴 친구 중 합창단 비율이에요.","맞아요. 명단 8명 중 6명이라 75%예요."][S.guess],students([all,glasses,choir][S.guess],both),["고른 식","6 / "+[20,10,8][S.guess]])]
  ]);

  // 가상의 검사에서 양성인 두 무리를 분리해요.
  function evidence(a,b,mail=false){
    const scene=pair(a,b,[mail?"스팸 "+a:"병 있음 "+a,mail?"일반 "+b:"병 없음 "+b]);
    scene.B.push(part(mail?"mail":"doc","report",-285,15,{w:90,d:32,h:78,m:"white"}));
    return scene;
  }
  const baseRate=S=>{return [9*S.rate,100-S.rate];};
  const bayes=lesson("bayes","새 증거로 믿음 고치기","양성이라는 단서 하나로 무엇을 알 수 있을까요?","베이즈 정리 사전 확률 사후 확률 양성 스팸",EX,
    {positive:1,which:0,rate:1,rounds:1,intuition:0,filter:0,practice:0},{},[
    ["천 명의 표","양성 쪽에 누가 섞였을까요?","체로 거르듯 검사 결과로 나눠요. 가짜 병 ‘별무늬증’과 지어낸 1,000명의 기록이에요.",S=>{
      const a=S.positive?9:1,b=S.positive?99:891;
      return result(table(["별무늬증","양성","음성"],[["있음",9,1],["없음",99,891]])+choose(S,"결과","positive",["음성","양성"]),"선택한 "+(a+b)+"명 중 병이 있는 사람은 "+a+"명이에요.",evidence(a,b),["선택",a+b+"명"],["병 있음",percent(a/(a+b))]);
    }],
    ["정확도","열에 아홉을 맞히면 될까요?","별무늬증이 있는 10명 중 9명, 없는 990명 중 891명을 맞혔어요. 양성 108명만 따로 볼까요?",S=>
      result(choose(S,"구할 값","which",["전체 정확도","양성 중 병 있음"]),S.which?ratio(9,108)+"예요. 양성 중 99명은 병이 없어요.":ratio(900,1000)+"예요. 맞힌 두 무리를 합쳤어요.",S.which?evidence(9,99):pair(900,100,["맞힘 900","틀림 100"]),["비율",S.which?percent(9/108):"90%"])],
    ["처음 비율","검사 전 비율을 바꿔 봐요","처음 가능성을 <b>사전 확률</b>이라고 해요. 병이 있으면 90%, 없으면 10%가 양성이 되는 모형이에요.",S=>{
      const [a,b]=baseRate(S);
      return result(slide(S,"천 명 중 별무늬증 비율","rate",1,50,"%"),"양성 중 병이 있을 확률은 "+ratio(a,a+b)+"예요.",evidence(a,b),["양성",a+b+"명"],["병 있음",a+"명"]);
    }],
    ["증거 더하기","양성이 이어지면 다시 고쳐요","별무늬증은 처음 1%예요. 병의 유무가 각각 주어지면 검사들은 서로 독립이에요. 양성 확률은 각각 90%, 10%예요.",S=>{
      const a=9**S.rounds;
      return result(pickN("연속 양성","rounds",[0,1,2,3],S.rounds,"회"),"양성마다 병이 있는 쪽의 상대 무게가 9배가 돼요. "+ratio(a,a+99)+"예요.",pair(a,99,["있음 "+a,"없음 99"]),["무게 비",a+" : 99"],["갱신 후",percent(a/(a+99))]);
    },"새 단서로 확률을 고치는 이 계산이 베이즈 정리예요. 같은 결과지를 두 번 읽어도 증거는 하나예요."],
    ["직감 점검","잘못 잡힌 사람이 더 많을까요?","천 명 중 10명이 별무늬증이고 그중 9명이 양성이에요. 병이 없는 사람 중 양성이 되는 비율을 낮춰 보세요.",S=>{
      const b=[99,10,3][S.intuition];
      return result(choose(S,"병이 없는 990명 중 양성","intuition",["99명","10명","3명"]),b>9?"병이 없는 쪽이 더 많아요. 출발한 무리가 훨씬 커요.":"이제 병이 있는 9명이 양성의 과반이에요.",evidence(9,b),["양성 중 병 있음",percent(9/(9+b))]);
    }],
    ["스팸 거르기","‘당첨’이 들어간 편지를 골라요","스팸 100통과 일반 편지 900통이 있어요. 같은 낱말이라도 두 무리에서 얼마나 자주 보이는지 따져요.",S=>{
      const [a,b]=S.filter?[20,180]:[60,15];
      return result(choose(S,"찾을 말","filter",["당첨","오늘"]),"이 말이 든 편지 중 스팸은 "+ratio(a,a+b)+"예요. "+(S.filter?"처음과 같아요.":"처음 10%보다 높아요."),evidence(a,b,true),["찾은 편지",a+b+"통"]);
    }],
    ["나눠 풀기","달빛점증 양성만 모아 봐요","가짜 병 ‘달빛점증’이 있는 50명 중 40명, 없는 950명 중 19명이 양성이에요. 양성 중 병이 있을 확률은요?",S=>
      result(choose(S,"40명을 무엇으로 나눌까요?","practice",["50명","59명","천 명"]),["병이 있는 쪽에서 양성을 찾았어요. 조건을 바꿔 봐요.","맞아요. 양성은 40 + 19명이라 약 "+percent(40/59)+"예요.","전체에서 병도 있고 양성인 비율을 구했어요."][S.practice],pair(40,[10,19,960][S.practice],["병 있고 양성","나머지"]),["선택한 분모",[50,59,1000][S.practice]])]
  ]);

  const ways=(n,k)=>{let v=1;for(let i=1;i<=k;i++) v=v*(n-i+1)/i;return Math.round(v);};
  const bin=(n,k,p)=>ways(n,k)*p**k*(1-p)**(n-k);
  function distribution(v,hot,label,unit=210/Math.max(1e-10,...v)){
    const sp=Math.min(90,550/v.length),B=chart(v,{sp,w:sp*.81,d:42,min:.3,unit,tone:i=>i===hot?"sun":"acc",lag:10});
    return {B,L:label?[under(B[hot],label)]:[]};
  }
  const stacks=memo(n=>{
    const r=rng(172),a=Array(11).fill(0);
    for(let j=0;j<n;j++){let k=0;for(let i=0;i<10;i++) if(r()<.5) k++;a[k]++;}
    return a;
  });
  const binom=lesson("binom","성공과 실패 세기","열 번 던진 기록을 어디에 쌓을까요?","이항분포 조합 기대값 표준편차",SIM,
    {p:50,hits:5,exact:3,runs:20,n:10,defect:2,rare:10},
    {stack:S=>{S.runs=Math.min(1000,S.runs+20);return S.runs<1000;},clear:S=>{S.runs=20;}},[
    ["한 번의 성공","별이 나오면 성공으로 쳐요","동전에 별 스티커를 붙였다고 해요. 관심 있는 결과를 성공이라 부르고, 그 <b>성공 확률</b>을 p라고 써요.",S=>
      result(slide(S,"별이 나올 확률","p",10,90,"%",10),"실패 확률은 1 − p예요. 두 확률을 더하면 1이에요.",pair(S.p,100-S.p,["별","하트"],"stats2Coin"),["성공",S.p+"%"],["실패",100-S.p+"%"])],
    ["열 번 중","앞면 횟수에 따라 칸을 나눠요","앞뒤가 반반인 동전을 독립적으로 열 번 던져요. 같은 확률로 독립 시행을 정해진 횟수만큼 할 때 성공 수는 <b>이항분포</b>를 따라요.",S=>{
      const v=seq(11,i=>bin(10,i,.5));
      return result(slide(S,"앞면 횟수","hits",0,10,"번"),"왼쪽부터 0번에서 10번까지예요. 노란 막대는 정확히 "+S.hits+"번 나올 확률이에요.",distribution(v,S.hits,S.hits+"번"),["확률",percent(v[S.hits])]);
    }],
    ["자리 고르기","어떤 자리에 앞면이 올까요?","열 자리에서 앞면 자리를 고르는 방법의 수가 <b>조합</b>이에요. 앞뒤가 반반이면 특정 순서 하나의 확률은 (½)¹⁰이에요.",S=>{
      const k=S.exact,a=ways(10,k);
      return result(slide(S,"앞면 자리 수","exact",0,10,"개"),"그림은 한 가지 순서예요. 가능한 "+a+"가지를 합치면 "+ratio(a,1024)+"예요.",{B:seq(10,i=>coin(i,(i%5-2)*96,i<5?-57:57,i<k,{w:68,d:68}))},["조합",a+"가지"],["전체","1,024가지"]);
    },"두 자리를 고를 땐 10 × 9를 2로 나눠요. 같은 두 자리를 고르는 순서가 두 가지라서 그래요."],
    ["동전 더미","가운데가 왜 높아질까요?","공정한 동전을 독립적으로 열 번 던져 앞면 수에 따라 동전을 쌓아요. 앞면 5번은 252가지, 10번은 한 가지예요. 높이는 묶음 수예요.",S=>{
      const v=stacks(S.runs);
      const B=v.map((a,i)=>a?coin(i,(i-5)*38,(5-i)*38,i===5,{w:42,d:42,h:Math.max(2,a*.86),grow:1}):part("pad","empty"+i,(i-5)*38,(5-i)*38,{w:42,d:42,h:2}));
      return result((S.runs<1000?playBtn("stack","20묶음씩 쌓기",280):"천 묶음 완성")+act("clear","처음부터",1),"5번 칸의 비율은 "+ratio(v[5],S.runs)+"예요. 계산값은 약 "+percent(bin(10,5,.5))+"예요.",{B,L:[under(B[5],"앞면 5번")],V:[[0,0,235]]},["묶음",S.runs],["5번 칸",v[5]]);
    }],
    ["중심과 폭","평균은 어디에 놓일까요?","n번 중 성공 수의 평균인 <b>기대값</b>은 n×p예요. 표준편차는 √(n×p×(1−p))예요. 여기서는 p가 ½이에요.",S=>{
      const n=S.n;
      return result(pickN("던진 수","n",[4,10,20,30],n,"번"),"평균은 "+n+" × ½ = "+n/2+"번, 표준편차는 √"+n/4+" ≈ "+dec(Math.sqrt(n/4))+"번이에요.",distribution(seq(n+1,i=>bin(n,i,.5)),n/2,"평균 "+n/2),["평균",n/2],["표준편차",dec(Math.sqrt(n/4))]);
    }],
    ["품질 검사","한 상자에 불량이 있을까요?","제품 20개의 불량 여부가 서로 독립이고 불량률이 같다고 해요. 불량을 ‘성공’으로 세면 0개일 때부터 풀 수 있어요.",S=>{
      const q=(1-S.defect/100)**20;
      return result(slide(S,"만든 불량률","defect",1,10,"%"),"한 개 이상일 확률은 1 − "+dec(1-S.defect/100)+"²⁰ ≈ "+percent(1-q)+"예요.",pair(1-q,q,["불량 있음","불량 없음"]),["평균 불량 수",S.defect/5+"개"]);
    }],
    ["긴 꼬리","성공이 드물면 어디로 쏠릴까요?","열 번의 독립 시행에서 성공 확률을 낮춰요. 왼쪽은 0번, 오른쪽은 10번이에요. 낮은 막대가 길게 이어진 쪽이 꼬리예요.",S=>{
      const v=seq(11,i=>bin(10,i,S.rare/100)),i=argmax(v);
      return result(slide(S,"한 번의 성공 확률","rare",5,50,"%",5),S.rare===50?"5번을 중심으로 양쪽이 대칭이에요.":"성공 수가 적은 쪽에 몰리고 오른쪽으로 꼬리가 뻗어요.",distribution(v,i,"봉우리 "+i+"번"),["성공 0번",percent(v[0])]);
    }]
  ]);

  // 표준정규밀도를 양쪽으로 적분해 구간 넓이를 구해요.
  const area=memo(z=>mean(seq(1000,i=>Math.exp(-.5*((i+.5)*z/1000)**2)))*2*z/Math.sqrt(2*Math.PI));
  const curve=(center,scale,lo,hi,mark=center)=>({B:[part("stats2Curve","curve",0,0,{center,scale,lo,hi,mark})]});
  const normal=lesson("normal","종 모양 곡선","가운데에서 얼마나 멀리 떨어졌나요?","정규분포 표준편차 z 점수 이상값",SIM,
    {band:1,center:0,scale:1,width:2,value:2,example:0,shape:0,limit:2},{},[
    ["곡선 넓이","종 아래에 얼마나 들어갈까요?","동전 더미의 윤곽을 매끈하게 이은 듯한 <b>정규분포</b>예요. 곡선 아래 전체 넓이는 1이고 노란 넓이가 구간의 확률이에요.",S=>{
      const x=S.band;
      return result(slide(S,"같은 폭의 구간 시작","band",0,3),"평균 0, 표준편차 1일 때 "+x+"부터 "+(x+1)+"까지의 넓이예요. 가운데에 가까울수록 커요.",curve(0,1,x,x+1),["구간 확률",percent((area(x+1)-area(x))/2)]);
    }],
    ["중심과 폭","종을 옮기고 넓혀 봐요","빨간 선은 평균이에요. 표준편차가 커지면 같은 넓이가 더 넓게 퍼져 봉우리가 낮아져요.",S=>
      result(slide(S,"평균","center",-2,2)+slide(S,"표준편차","scale",1,2,"",.5),"노란 구간은 평균에서 양쪽으로 표준편차 하나만큼이에요.",curve(S.center,S.scale,S.center-S.scale,S.center+S.scale),["평균",S.center],["표준편차",S.scale])],
    ["세 구간","한 칸, 두 칸, 세 칸을 재요","평균에서 표준편차만큼을 한 칸으로 세요. 정규분포에서는 양쪽으로 1, 2, 3칸 안에 약 68%, 95%, 99.7%가 들어요.",S=>
      result(pickN("양쪽으로","width",[1,2,3],S.width,"칸"),"곡선 아래를 가늘게 잘라 더하면 안쪽은 약 "+percent(area(S.width))+", 바깥은 약 "+percent(1-area(S.width))+"예요.",curve(0,1,-S.width,S.width),["안쪽",percent(area(S.width))])],
    ["위치 찾기","빨간 선은 몇 칸 떨어졌나요?","평균 1, 표준편차 2인 곡선이에요. 값에서 평균을 빼고 표준편차로 나눈 <b>z값</b>으로 위치를 읽어요.",S=>
      result(slide(S,"관찰한 값","value",-5,7),"z = ("+S.value+" − 1) ÷ 2 = "+(S.value-1)/2+"예요. 노란 부분은 평균에서 한 칸 안쪽이에요.",curve(1,2,-1,3,S.value),["z값",(S.value-1)/2])],
    ["눈금 바꾸기","키와 길이 오차를 견줘요","만든 두 자료가 정규분포를 따른다고 해요. 그림의 눈금은 평균에서 떨어진 칸 수예요.",S=>{
      const [m,d,v,u]=S.example?[0,2,-4,"mm"]:[160,5,165,"cm"],z=(v-m)/d;
      return result(choose(S,"예시","example",["키","측정 오차"]),"평균 "+m+u+", 표준편차 "+d+u+"예요. "+v+u+"는 평균보다 "+Math.abs(z)+"칸 "+(z<0?"아래":"위")+"예요.",curve(0,1,Math.min(0,z),Math.max(0,z),z),["z값",z]);
    }],
    ["다른 모양","가운데가 오히려 낮다면요?","만든 자료의 막대 높이는 각 구간의 개수예요. 좌우가 비슷하다는 이유만으로 정규분포를 쓰면 곤란해요.",S=>{
      const v=S.shape?[1,4,9,6,2,1,2,6,9,4,1]:[16,10,7,5,4,3,2,2,1,1,1];
      return result(choose(S,"자료","shape",["대기 시간","두 반의 점수"]),S.shape?"봉우리가 둘이에요. 두 반을 나눠 살펴봐요.":"짧게 기다린 사람이 많고 오른쪽 꼬리가 길어요.",distribution(v,-1),["봉우리",S.shape?"2개":"1개"]);
    }],
    ["드문 값","어디부터 다시 살펴볼까요?","정규분포에서 평균과 멀리 떨어진 값을 표시해요. 기준을 멀리 잡으면 확인할 값이 줄어요.",S=>
      result(pickN("평균에서 양쪽으로","limit",[1,2,3],S.limit,"칸"),"노란 구간 밖은 만 개 중 평균 약 "+num(10000*(1-area(S.limit)))+"개예요.",curve(0,1,-S.limit,S.limit),["바깥",percent(1-area(S.limit))]),"드문 값도 실제 관찰일 수 있어요. 지우기 전에 단위와 입력 기록을 살펴봐요."]
  ]);

  // 평균과 표준편차가 각각 4분인 지수분포에서 독립적으로 뽑아요.
  const samples=memo((size,reps)=>{
    const r=rng(537),v=seq(reps,()=>mean(seq(size,()=>expo(r,4))));
    const bins=Array(25).fill(0);
    v.forEach(t=>bins[Math.min(24,Math.round(2*t))]++);
    return {avg:mean(v),bins};
  });
  const sampleScene=a=>distribution(a.bins,8,"4분 부근");
  const clt=lesson("clt","평균은 점점 모여요","기다린 시간과 그 평균은 모양이 어떻게 다를까요?","중심극한정리 표본평균 표준오차 독립",SIM,
    {reps:50,size:4,tail:1,numDraw:16,seed:32,poll:100,copy:0},
    {draw:S=>{S.seed++;}},[
    ["평균의 평균","네 명씩 뽑아 평균을 모아요","작은 그릇에 네 명씩 담듯 대기 시간을 따로 뽑아 평균을 내요. 전체 평균은 4분이에요. 막대는 각 구간에 든 묶음 수예요.",S=>{
      const a=samples(4,S.reps);
      return result(pickN("묶음 수","reps",[10,50,500,2000],S.reps,"개"),"표본평균을 더해 묶음 수로 나누면 약 "+dec(a.avg)+"분이에요. 노란 칸은 전체 평균 근처예요.",sampleScene(a),["한 묶음","4명"],["평균의 평균",dec(a.avg)+"분"]);
    }],
    ["폭 줄이기","묶음에 더 많이 담아 봐요","전체 표준편차도 4분이에요. 매번 독립적으로 뽑아요. 묶음 수는 2,000개로 두고 한 묶음의 사람 수만 바꿔요.",S=>
      result(pickN("한 묶음","size",[1,4,16,64],S.size,"명"),"평균의 표준편차는 4 ÷ √"+S.size+" = "+4/Math.sqrt(S.size)+"분이에요. 네 배 뽑으면 폭이 반으로 줄어요.",sampleScene(samples(S.size,2000)),["표준편차",4/Math.sqrt(S.size)+"분"])],
    ["긴 꼬리","기다린 시간은 한쪽으로 길어요","짧게 기다린 사람이 많아도 묶음이 커지면 평균의 분포는 종 모양에 가까워져요. <b>중심극한정리</b>가 설명하는 모습이에요.",S=>
      result(pickN("평균 낼 사람 수","tail",[1,5,25,100],S.tail,"명"),S.tail===1?"한 명씩 보면 오른쪽으로 꼬리가 길어요.":"평균 4분 양쪽으로 막대가 어떻게 놓이는지 보세요.",sampleScene(samples(S.tail,5000)),["묶음","5,000개"]),"반 분 간격으로 가장 가까운 눈금에 담았어요. 12분 이상은 끝 칸에 모았어요."],
    ["표준오차","평균의 흔들림을 계산해요","표본평균의 표준편차를 <b>표준오차</b>라고 해요. 같은 분포에서 독립적으로 n개를 뽑으면 전체 표준편차를 √n으로 나눠요.",S=>{
      const e=4/Math.sqrt(S.numDraw);
      return result(slide(S,"사람 수 n","numDraw",1,64,"명"),"4 ÷ √"+S.numDraw+" ≈ "+dec(e)+"분이에요. 개인의 대기 시간이 덜 흩어지는 건 아니에요.",pair(4,e,["개인 4분","평균 "+dec(e)+"분"]),["표준오차",dec(e)+"분"]);
    }],
    ["직접 뽑기","이번 다섯 명은 어땠나요?","다섯 명의 대기 시간을 분 단위로 반올림해요. 노란 막대 하나가 이번 묶음의 평균이에요.",S=>{
      const r=rng(S.seed),v=seq(5,()=>Math.round(expo(r,4))),a=mean(v);
      return result(act("draw","다섯 명 다시 뽑기"),"("+v.join(" + ")+") ÷ 5 = "+dec(a)+"분이에요. 다시 뽑으면 평균도 달라질 수 있어요.",distribution([...v,a],5,"평균 "+dec(a)),["이번 평균",dec(a)+"분"]);
    }],
    ["여론조사","찬성 비율도 평균일까요?","찬성은 1, 반대는 0을 줘요. 그 평균이 찬성 비율이에요. 찬반이 반반인 가상 마을에서 독립적으로 물어요.",S=>{
      const e=50/Math.sqrt(S.poll);
      return result(pickN("한 조사에서","poll",[100,400,1600],S.poll,"명"),"0과 1의 표준편차는 0.5예요. 비율의 표준오차는 50 ÷ √"+S.poll+" = "+e+"%p예요.",pair(5,e,["100명 기준","선택한 조사"]),["표준오차",e+"%p"]);
    }],
    ["조건 확인","한 답을 열여섯 번 복사하면요?","같은 분포에서 독립적으로 뽑고 분산이 유한할 때 배운 정리를 쓸 수 있어요. 하나의 기록을 복사하면 어떨까요?",S=>{
      const B=seq(16,i=>part("pack","sheet"+i,(i%4-1.5)*104,(Math.floor(i/4)-1.5)*78,{w:74,d:52,h:48,text:String(S.copy?1:i+1),m:S.copy?"sun":"acc"}));
      return result(choose(S,"대기 시간 기록 번호","copy",["따로 16개","한 개 복사"]),S.copy?"평균은 첫 기록 그대로예요. 표준오차도 4분이에요.":"서로 독립인 16개라 표준오차는 4 ÷ √16 = 1분이에요.",{B},["독립인 기록",S.copy?1:16],["표준오차",S.copy?"4분":"1분"]);
    },"원래 꼬리가 길면 종 모양에 가까워지기까지 더 큰 표본이 필요할 수 있어요."]
  ]);
  return [proba,cond,bayes,binom,normal,clt];
})();
