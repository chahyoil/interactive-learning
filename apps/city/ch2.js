"use strict";

// 원형 수조, 관의 절단면, 빗물을 받는 땅
ART.city2Pool=(w,d,h,o)=>{
  const x=w/2,y=d/2,r=Math.min(x,y)-2;
  let s=cyl(x,y,0,r,h-6,MAT.steel)+disc(x,y,h-6,r-5,mat(o,"acc")[1]);
  for(let i=0;i<(o.bits||0);i++){
    const a=i*2.4,l=(r-10)*Math.sqrt((i+1)/o.bits);
    s+=disc(x+l*Math.cos(a),y+l*Math.sin(a),h-5,3,o.air?"white":"#69452f");
  }
  if(o.grid) for(let i=-2;i<=2;i++) s+=cube(x+i*10-2,y-28,h-5,4,56,4,MAT.navy);
  else s+=cyl(x,y,h-6,6,5,MAT.white)+cube(4,y-2,h-1,w-8,4,3,MAT.navy);
  return s;
};
SIZE.city2Pool=[100,100,49];
ART.city2Pipe=(w,d,h,o)=>{
  const ring=(u,r,c)=>pg(seq(40,i=>[u,d/2+r*Math.cos(i*Math.PI/20),h/2+r*Math.sin(i*Math.PI/20)]),c);
  const r=Math.min(d,h)/2;
  let s=ring(0,r,MAT.steel[1]);
  for(let i=0;i<40;i++){
    const pt=(u,j)=>[u,d/2+r*Math.cos(j*Math.PI/20),h/2+r*Math.sin(j*Math.PI/20)];
    if(Math.cos((i+.5)*Math.PI/20)+Math.sin((i+.5)*Math.PI/20)>0)
      s+=pg([pt(0,i),pt(w,i),pt(w,i+1),pt(0,i+1)],MAT.steel[i<10?0:i<17?1:2],'stroke="none"');
  }
  s+=ring(w,r,MAT.navy[1])+ring(w,r*.81,mat(o,"acc")[0])+ring(w,r*.68,mat(o,"acc")[1]);
  if(o.valve) s+=cyl(w/2,d/2,h*.8,5,h*.36,MAT.navy)+cyl(w/2,d/2,h*1.16,18,5,o.st==="off"?MAT.bad:MAT.green);
  return s;
};
SIZE.city2Pipe=[108,48,48];
ART.city2Lot=(w,d,h,o)=>{
  let s=cube(0,0,0,w,d,h-6,MAT.card)+cube(0,0,h-6,w,d,6,mat(o,"green"));
  if(o.grate) for(let i=0;i<7;i++) s+=onT(w/2-33+i*10,d/2-22,6,44,h,"#192638");
  if(o.m==="green") for(const u of [24,w-25]) s+=cyl(u,25,h,4,23,MAT.card)+cyl(u,25,h+18,14,23,MAT.green);
  for(let i=0;i<(o.rain||0);i++){
    const u=8+(37*i)%(w-16),v=8+(23*i)%(d-16),z=h+10+(i*17)%66;
    s+=line([[u,v,z],[u,v,z+12]],"#418fe5",3);
  }
  return s;
};
SIZE.city2Lot=[135,104,32];

const [PIPE_,RAIN,SEWER,TRASH]=(()=>{
  const slider=(S,k,t,a,b,j,u)=>range(t,k,S[k],a,b,j,S[k]+u,a+u,b+u);
  const choose=(S,k,t,opts)=>picks(t,k,opts,S[k]);
  const answer=(control,t)=>ctl(control)+"<p>"+t+"</p>";
  const step=(n,h,b,hud,scene,c,r)=>({n,h,b:"<p>"+b+"</p>",k:c?"직접 해보기":"개념",hud,scene,c,r});
  const lesson=(id,title,sub,key,init,goals,steps)=>({id,title,sub,key,legend:SIM,init:()=>({step:0,...init}),acts:{},enter:()=>{},goals,hud:S=>steps[S.step].hud(S),steps});
  const node=(art,id,label,opt={})=>({art,id,label,opt});
  const pool=(id,label,opt)=>node("city2Pool",id,label,opt);
  const pipe=(label,opt)=>node("city2Pipe","pipe",label,opt);
  const lot=(label,opt)=>node("city2Lot","lot",label,opt);
  const home=(label="집",opt)=>node("tower","home",label,{h:88,...opt});
  const gauge=(label,h,m="acc")=>node("bar","gauge",label,{h:Math.max(3,h),m:h?m:"off",grow:1});
  const wire=(a,b,n=2)=>link(a,b,{flow:go2(1.8,"sun",n),arrow:1});
  // 선을 끊을 곳은 흐름 수를 0으로 둬요.
  function path(nodes,flows=[],gap=214){
    const B=nodes.map(({art,id,opt},i)=>part(art,id,(i-(nodes.length-1)/2)*gap,0,opt));
    const L=B.map((b,i)=>i%2?above(b,nodes[i].label,{dy:-44}):under(b,nodes[i].label));
    const W=[];
    B.slice(1).forEach((b,i)=>{if(flows[i]!==0) W.push(wire(B[i],b,flows[i]));});
    return {B,L,W};
  }
  const order=["가라앉히기","거르기","소독"];
  const daily=S=>S.people*S.liters;
  more(KEEP["water"],{
    init:{done:0,wrong:false,people:3,liters:150,near:1},
    acts:{clean(S,t){if(t==="다시"){S.done=0;S.wrong=false;return;}
      if(S.done===3)return;
      S.wrong=t!==order[S.done];if(!S.wrong)S.done++;
    }},
    goals:[["정수 순서 맞추기",0],["하루 물 사용량 구하기",1],["동네 물길 따라가기",2]],
    steps:[
      step("정수 순서","흙탕물을 맑게 만들어 봐요","체에 큰 덩이가 가득 차면 작은 가루를 거르기 어렵죠. 흙을 뭉쳐 놓은 물을 어떻게 처리할지 차례로 눌러 보세요.",
        S=>[["마친 과정",S.done+" / 3",1]],
        S=>path(order.map((t,i)=>pool("clean"+i,S.done>i?t:(i+1)+"번째",{m:S.done>i?["sun","teal","acc"][i]:"off",bits:S.done>i?[6,0,0][i]:0,grid:i===1})),[S.done>=2?2:0,S.done>=3?2:0]),
        S=>answer(chips("다음 과정","clean",["소독","거르기","가라앉히기","다시"]),S.done===3?"흙을 가라앉히고 남은 알갱이를 거른 뒤 소독했어요.":(S.wrong?"다시 골라 보세요. ":"")+["무거운 덩이를 먼저 빼요.","작은 알갱이가 남았어요.","이제 미생물을 줄여요."][S.done])),
      {...step("하루 사용량","우리 집은 하루에 몇 L를 쓸까요?","씻고 빨래하고 요리할 때 쓴 물을 합쳐 봐요. 가족이 한 사람당 같은 양을 쓴다고 가정해요.",
        S=>[["가족",S.people+"명"],["하루",num(daily(S))+" L",1]],
        S=>path([node("crowd","family","가족",{n:S.people}),home(),pool("tank",daily(S)+" L",{h:24+daily(S)/9})]),
        S=>answer(slider(S,"people","가족 수",1,6,1,"명")+GAP+slider(S,"liters","한 사람의 하루",50,200,10," L"),S.people+" × "+S.liters+" = <b>"+num(daily(S))+" L</b>예요.")),legend:SIM},
      step("이어진 관","우리 집이 잠가도 물이 흘러요?","복도 끝 교실로 가는 친구는 우리 반 앞도 지나가요. 여러 집이 함께 쓰는 <b>본관</b>도 그래요. 우리 집 수도꼭지는 잠가 뒀어요.",
        S=>[["우리 집","잠김"],["본관",S.near?"흐름":"멈춤",1]],
        S=>{const a=path([pool("tank","배수지"),pipe("본관",{st:S.near?"ok":"off"}),home("이웃집",{st:S.near?"ok":"off"})],S.near?[]:[0,0]);
          const b=part("tower","mine",0,174,{h:65,st:"off"});a.B.push(b);a.L.push(under(b,"우리 집"));a.W.push(link(a.B[1],b));return a;},
        S=>answer(choose(S,"near","이웃집 수도꼭지",["잠그기","열기"]),S.near?"우리 집 갈래는 멈춰도 본관에는 이웃집으로 갈 물이 흘러요.":"두 집만 연결된 이 관에서는 물이 멈춰요."),
        "그물처럼 이어진 수도관에서는 다른 동네로도 물이 흘러요. 막다른 관에선 물이 오래 머물 수 있어요.")
    ]});

  const flow=d=>Math.PI*(d/200)**2*1000;
  const rate=d=>flow(d).toFixed(1)+" L/초";
  const pressure=S=>200-10*S.blocks;
  const hours=["새벽","아침","한낮","저녁"], demand=S=>[1,4,2,3][S.hour];
  const supply=S=>200-5*demand(S)**2;
  const valves=["둘 다 열기","가만 잠그기","나만 잠그기"];
  const pipes=lesson("pipe","수도관과 수압","물 한 줄기가 아파트 꼭대기까지 가는 길을 찾아요.","유량 지름 수압 펌프 누수 동결 밸브",
    {diam:10,blocks:3,pump:0,leak:2,deep:0,val:0,hour:1},
    [["지름으로 유량 구하기",0],["높은 층에 물 보내기",2],["새는 양 계산하기",3],["구역과 시간대 살피기",5]],[
    step("관 지름","지름이 두 배면 물도 두 배일까요?","빨대 속 물을 1초마다 1m씩 밀어 봐요. 이처럼 일정한 시간에 지나가는 물의 양을 <b>유량</b>이라고 해요. 관을 물로 꽉 채워 볼게요.",
      S=>[["지름",S.diam+" cm"],["유량",rate(S.diam),1]],
      S=>path([pipe(S.diam+" cm",{w:170,d:S.diam*5,h:S.diam*5}),pool("tank",rate(S.diam),{h:25+flow(S.diam)*4})],[Math.ceil(S.diam/4)],300),
      S=>answer(slider(S,"diam","안지름",5,20,5," cm"),"원의 넓이에 1m를 곱하면 1초에 <b>"+flow(S.diam).toFixed(1)+" L</b>예요. 지름이 두 배면 넓이는 네 배예요."),
      "여기선 물의 속도를 고정했어요. 실제로는 관 양끝의 압력 차와 길이에 따라 속도도 달라져요."),
    step("관 길이","멀리 보내면 수압이 줄어요","긴 미끄럼틀에서 옷이 바닥에 쓸리듯 물도 관 벽과 마찰을 겪어요. 같은 높이에서 같은 양을 보내며 100m마다 10kPa씩 줄어든다고 봐요.",
      S=>[["출발","200 kPa"],["도착",pressure(S)+" kPa",1]],
      S=>path([pool("tank","출발"),pipe(S.blocks*100+" m",{w:65+S.blocks*16}),gauge(pressure(S)+" kPa",pressure(S)*.7)]),
      S=>answer(slider(S,"blocks","100m 구간 수",1,9,1,"개"),"200 − "+S.blocks+" × 10 = "+pressure(S)+"kPa가 남아요."),"물이 멈춰 있으면 흐름 때문에 생기던 압력 손실도 사라져요."),
    step("높은 층","위층까지 밀어 올려요","계단을 오르듯 물도 올라가려면 에너지가 필요해요. 물을 25m 올리는 데 약 245kPa가 필요해요. <b>펌프</b>로 압력을 더해 보세요.",
      S=>[["입구","200 kPa"],["펌프",S.pump?"+100 kPa":"꺼짐",1]],
      S=>path([pool("tank","물탱크"),node("breaker","pump","펌프",{open:S.pump?0:1}),home("25 m",{h:190,st:S.pump?"ok":"off"})],[S.pump?2:0,S.pump?2:0]),
      S=>answer(choose(S,"pump","펌프",["끄기","켜기"]),S.pump?"300 − 245 = 55kPa의 여유가 있어요.":"200kPa로는 45kPa가 모자라요."),"관에서 잃는 압력과 수도꼭지에서 필요한 압력도 따로 생각해야 해요."),
    step("새는 물","한 방울씩 하루를 모으면요?","받침 접시에 물이 계속 고이면 눈에 잘 안 보이던 <b>누수</b>도 드러나요. 매분 같은 양이 샌다고 보고 하루치를 모아 봐요.",
      S=>[["하루 손실",num1(S.leak*1.44)+" L",1]],
      S=>path([pipe(S.leak?"새는 관":"누수 없음"),node("clock","day","24시간",{t:1}),pool("loss",num1(S.leak*1.44)+" L",{h:20+S.leak*6,m:S.leak?"acc":"off"})],S.leak?[]:[0,0]),
      S=>answer(slider(S,"leak","분당 새는 양",0,20,1," mL"),"하루는 1,440분이에요. "+S.leak+" × 1,440 = "+num(S.leak*1440)+"mL예요.")),
    step("겨울 땅","추위가 어디까지 닿을까요?","이불처럼 흙이 관을 감싸요. 겨울에 땅이 어는 깊이를 <b>동결 깊이</b>라고 해요. 파란 층은 언 땅이에요.",
      S=>[["관 위치",S.deep?"언 땅 아래":"언 땅 속",1]],
      S=>{const b=part("city2Pipe","pipe",0,92,{st:S.deep?"ok":"off",w:230});b.z=S.deep?14:112;
        return {B:[part("bar","soil",0,0,{w:260,d:130,h:88,m:"card"}),{...part("bar","ice",0,0,{w:260,d:130,h:90}),z:88},b],L:[under(b,S.deep?"깊은 관":"얕은 관")]};},
      S=>answer(choose(S,"deep","묻는 깊이",["얕게","깊게"]),S.deep?"언 층 아래에서는 물이 얼 위험이 줄어요.":"관 속 물이 얼어 팽창하면 관이 터질 수 있어요."),"지역의 기온과 흙의 상태에 따라 땅이 어는 깊이가 달라요."),
    step("구역 나누기","가 구역만 잠가 보세요","갈림길마다 문을 달듯 물길에는 <b>밸브</b>를 달아요. 가 구역의 관을 고치는 동안에도 나 구역에는 물이 필요해요.",
      S=>[["물 받는 구역",["가·나","나","가"][S.val],1]],
      S=>{const src=part("city2Pool","tank",-245,0),B=[src],L=[under(src,"배수지")],W=[];
        ["가","나"].forEach((t,i)=>{const y=i?125:-125,off=S.val===i+1,st=off?"off":"ok",a=part("city2Pipe","v"+i,0,y,{st,valve:1}),b=part("tower","h"+i,225,y,{st,h:84});
          B.push(a,b);L.push(above(a,off?"잠김":"열림",{dy:-52}),under(b,t+" 구역"));W.push(link(src,a,{at:-125,flow:off?null:go2()}),off?link(a,b):wire(a,b));});return {B,L,W};},
      S=>answer(choose(S,"val","밸브",valves),["두 구역에 물이 가요.","가 쪽만 멈췄어요. 나 쪽은 계속 흘러요.","고칠 쪽과 물을 받을 쪽이 바뀌었어요."][S.val])),
    step("붐비는 때","아침에 물줄기가 약해져요","한 출입구로 사람이 몰리듯 여러 집이 한꺼번에 물을 쓰면 본관을 지나는 물이 늘어요. 흐름이 빨라져 압력도 더 많이 잃어요.",
      S=>[["사용량",demand(S)+" L/초"],["도착",supply(S)+" kPa",1]],
      S=>path([node("clock","time",hours[S.hour],{t:[.25,.67,1,.58][S.hour]}),node("crowd","users","물 쓰는 사람",{n:demand(S)*3}),gauge(supply(S)+" kPa",supply(S)*.75)],[0,0]),
      S=>answer(choose(S,"hour","시간대",hours),"출발 수압 200kPa에서 "+(200-supply(S))+"kPa가 줄었어요. 새벽과 아침을 견줘 보세요."),
      "이 모형에서는 유량이 두 배가 되면 압력 손실이 네 배가 된다고 봤어요. 실제로는 펌프 조절도 영향을 줘요.")
  ]);
  // 100㎡에 내린 한 시간의 비. 1mm × 1㎡ = 1L
  const grounds=["풀밭","투수 포장","아스팔트"],soil=["green","steel","navy"];
  const runoff=S=>S.mm*[3,6,9][S.land]*10;
  const wet=S=>lot(grounds[S.land],{m:soil[S.land],rain:S.mm/2});
  const volume=n=>num(n)+" L";
  const cap=S=>Math.min(S.inlet*1000,Math.round(flow(S.drain)*3600));
  const excess=(S,c=3000)=>Math.max(0,runoff(S)-c);
  const storm=S=>slider(S,"mm","한 시간 동안 내린 비",10,100,10," mm");
  const terrain=S=>choose(S,"land","땅 종류",grounds);
  const flood=(S,c)=>[["유입",volume(runoff(S))],["용량",volume(c)],["넘침",volume(excess(S,c)),1]];
  const result=(S,c)=>excess(S,c)?"빠지지 못한 <b>"+volume(excess(S,c))+"</b>가 넘쳐요.":runoff(S)===c?"용량에 딱 맞아요.":"처리하고도 "+volume(c-runoff(S))+"만큼 여유가 있어요.";
  const rain=lesson("rain","비가 오면 도시는","빗방울이 땅에 닿은 뒤 어디로 가는지 살펴봐요.","빗물 유출 배수구 저류조 투수 포장 침수 대피",
    {mm:60,land:2,inlet:6,drain:4,store:0,escape:0},
    [["스며드는 물 계산하기",0],["배수구와 관 고르기",2],["넘치는 물 줄이기",4],["안전한 길 찾기",6]],[
    step("땅의 차이","같은 비에 물웅덩이가 달라요","스펀지처럼 물을 머금는 땅이 있어요. 100㎡에 비가 1mm 내리면 100L예요. 땅속으로 스며들고 남은 물이 표면을 따라 흘러요.",
      S=>[["내린 비",volume(S.mm*100)],["스며듦",volume(S.mm*100-runoff(S)),1]],
      S=>path([wet(S),pool("water",volume(runoff(S)),{h:24+runoff(S)/75})],[Math.ceil(runoff(S)/900)],290),
      S=>answer(terrain(S)+GAP+storm(S),"한 시간에 <b>"+volume(runoff(S))+"</b>가 흘러가요."),
      "풀밭은 70%, 물이 통하는 포장은 40%, 아스팔트 구역은 10%가 스며든다고 잡았어요. 젖은 땅은 덜 흡수해요."),
    step("모이는 길","지붕에서 골목을 지나가요","기울인 쟁반에서 물이 낮은 가장자리로 모이죠. 지붕에서 내려온 빗물도 길 가장자리의 홈을 따라 <b>빗물받이</b>로 들어가요.",
      ()=>[["흐르는 쪽","낮은 곳",1]],
      ()=>path([home("지붕"),lot("빗물받이",{grate:1,m:"steel",rain:24}),pipe("빗물관")])),
    step("입구와 관","한쪽만 넓히면 될까요?","깔때기는 입구가 넓어도 목이 좁으면 물이 밀려요. 빗물을 받도록 입구와 관을 골라 보세요. 관 속 물은 초당 1m로 흘러요.",
      S=>flood(S,cap(S)),
      S=>path([lot("입구",{grate:1,w:90+S.inlet*7,m:"steel"}),pipe(S.drain+" cm",{d:S.drain*10,h:S.drain*10}),gauge("넘침",excess(S,cap(S))/65,"bad")],[2,0]),
      S=>answer(pickN("입구 용량 · 시간당","inlet",[3,6,10],S.inlet,"천 L")+GAP+pickN("관 안지름","drain",[2,4,6],S.drain," cm"),"관은 한 시간에 "+volume(Math.round(flow(S.drain)*3600))+"까지 보내요. "+result(S,cap(S))),
      "입구와 관 중 적게 통과시키는 쪽이 전체 용량을 정해요. 앞에서 고른 비와 땅을 그대로 써요."),
    step("소나기","한 시간에 얼마나 넘칠까요?","욕조 마개를 빼도 물을 더 빨리 부으면 차올라요. 이 골목은 한 시간에 3,000L까지 빼내요. 물을 따로 모아 둘 공간은 없어요.",
      S=>flood(S,3000),
      S=>path([wet(S),pipe("3,000 L"),pool("water",excess(S)?"넘친 물":"넘침 없음",{m:excess(S)?"bad":"off",h:20+excess(S)/50})],[S.mm/10,0]),
      S=>answer(storm(S)+GAP+terrain(S),result(S,3000))),
    step("잠깐 저장","빗물을 나중에 보내요","빈 물통처럼 <b>저류조</b>는 빗물을 잠시 담아요. 투수 포장은 물을 땅속으로 보내요. 한 시간에 100mm가 내려요. 관은 3,000L를 빼내요.",
      S=>flood({...S,mm:100},3000+S.store),
      S=>{const hold=Math.min(S.store,excess({...S,mm:100}));
        return path([wet({...S,mm:100}),pool("store","저장 "+volume(hold),{m:hold?"teal":"off",h:25+hold/50}),gauge("넘침",excess({...S,mm:100},3000+S.store)/50,"bad")],[hold?2:0,0]);},
      S=>answer(terrain(S)+GAP+pickN("빈 저류조 크기","store",[0,3000,6000],S.store," L"),result({...S,mm:100},3000+S.store)),
      "위의 용량은 관과 빈 저류조를 합한 값이에요. 비가 그친 뒤 관에 여유가 생기면 저장한 물을 내보내요."),
    step("지하 공간","낮은 입구로 물이 몰려요","그릇 바닥처럼 낮은 지하 공간으로 물이 흘러들면 계단이 물길이 될 수 있어요. 물이 차면 문 양쪽의 압력 차 때문에 열기 어려워져요.",
      ()=>[["주의","낮은 입구",1]],
      ()=>{const a=part("city2Lot","lot",-145,0,{m:"navy",rain:30}),b=part("city2Pool","water",145,0,{});
        a.z=110;return {B:[a,b],L:[under(a,"도로"),under(b,"지하 입구")],W:[{p:[[-76,0,142],[0,0,142],[0,0,40],[90,0,40]],arrow:1,flow:go2()}]};}),
    step("홍수 알림","대피 안내가 왔어요","비가 세지고 하천 근처에 대피 안내가 왔어요. 마른 오르막길과 물이 고인 지하차도 중 어느 길로 갈까요?",
      S=>[["선택",S.escape?"높은 곳":"지하차도",1]],
      S=>path([node("person","me","나"),S.escape?home("높은 대피소",{m:"green",h:155}):lot("잠긴 길",{m:"acc",rain:40})],[0]),
      S=>answer(choose(S,"escape","대피 경로",["지하차도","마른 오르막"]),S.escape?"안내에 따라 침수되지 않은 길로 높은 곳에 대피해요.":"고인 물은 깊이와 흐름을 가늠하기 어려워요. 들어가지 마세요."))
  ]);

  const dirt=["큰 쓰레기","무거운 모래"], waste=["기름","물티슈"];
  const sewage=lesson("sewer","하수 처리장","쓴 물에서 무엇을 어떻게 빼낼까요?","하수관 침전 미생물 수질 합류식 분류식 재이용",
    {fall:1,debris:0,air:1,test:0,split:0,junk:0,reuse:0},
    [["경사로 하수 보내기",0],["고형물과 유기물 줄이기",1],["처리 결과 확인하기",3],["하수관 지키기",4],["처리수의 다음 행선지",6]],[
    step("내리막","펌프 없이도 흐를까요?","구슬이 경사로를 굴러가듯 하수도 높은 곳에서 낮은 곳으로 흘러요. 두 지점이 100m 떨어져 있어요. 출발 쪽 물 높이를 바꿔 보세요.",
      S=>[["높이 차",S.fall+" m"],["경사",S.fall+"%",1]],
      S=>{const a=part("tower","home",-165,0,{h:80}),b=part("city2Pool","plant",165,0,{m:"sun"});a.z=40+40*S.fall;
        return {B:[a,b],L:[under(a,"집"),under(b,"처리장")],W:[{p:[[-116,0,a.z],[110,0,40]],flow:S.fall?go2():null,arrow:S.fall?1:0,tone:"sun thick"}]};},
      S=>answer(slider(S,"fall","높이 차",0,3,1," m"),S.fall?"100m 가는 동안 "+S.fall+"m 낮아져요.":"물 높이가 같고 따로 밀지 않으면 흐르지 않아요."),
      "깊게 묻기 어려운 곳에서는 중간에 펌프로 하수를 끌어올리기도 해요."),
    step("걸러 내기","그물로 모래까지 잡힐까요?","국자로 큰 건더기를 건져도 작은 알갱이는 남아요. 처리장에서는 굵은 쇠막대 사이로 물을 보내고 그다음 물살을 늦춰요.",
      S=>[["붙잡는 곳",S.debris?"바닥":"거름망",1]],
      S=>path([pool("screen","거름망",{grid:1,bits:S.debris?0:12,m:"sun"}),pool("sand","침사지",{bits:S.debris?22:0,m:"card"})],[S.debris?3:0]),
      S=>answer(choose(S,"debris","따라갈 물질",dirt),S.debris?"틈을 빠져나온 모래는 물살이 느린 침사지에서 가라앉아요.":"큰 쓰레기는 틈보다 커서 거름망에 걸려요.")),
    step("미생물","물에 녹은 먹이가 있어요","설탕물은 체에 걸러도 달아요. 이렇게 녹아 있는 <b>유기물</b>을 먹이로 쓰는 미생물이 있어요. 여기서는 산소가 필요한 미생물을 키워요.",
      S=>[["공기 공급",S.air?"켜짐":"꺼짐",1]],
      S=>path([pool("sand","가라앉힌 뒤",{m:"card"}),pool("bio","미생물",{air:1,bits:S.air?24:0,m:"teal",h:82}),pool("settle","덩이 분리",{bits:9})]),
      S=>answer(choose(S,"air","공기 넣기",["끄기","켜기"]),S.air?"공기 방울에서 산소가 녹아들어 미생물이 먹이를 분해해요.":"산소가 부족해지면 이 미생물의 활동이 둔해져요."),
      "미생물이 모인 덩이를 다시 가라앉혀 물과 나눠요. 일부는 미생물을 키우는 곳으로 돌려보내요."),
    step("수질 검사","눈으로만 판단해도 될까요?","맑아 보이는 물에도 녹아 있는 오염 물질이 있어요. 물을 처리하기 전과 후에 같은 방법으로 비교해요.",
      S=>[["검사 시점",S.test?"처리 뒤":"처리 전",1]],
      S=>path([pool("sample","검사할 물",{m:S.test?"acc":"card"}),node("monitor","meter","검사 결과",{text:S.test?"낮아짐":"처리 전"})]),
      S=>answer(choose(S,"test","물 떠 보기",["처리 전","처리 뒤"]),S.test?"오염 물질이 줄면 깨끗해졌는지 재는 값이 낮아져요.":"처리 전의 값을 기록해 두고 처리 뒤와 견줘요."),
      "값이 낮아져도 방류 기준을 충족하는지는 따로 확인해요."),
    step("두 물길","빗물도 처리장으로 갈까요?","한 가방에 담는 <b>합류식</b>은 빗물과 생활하수를 한 관으로 보내요. <b>분류식</b>은 서로 다른 관에 담아요.",
      S=>[["관 방식",S.split?"분류식":"합류식",1]],
      S=>{const a=part("tower","home",-195,115,{h:80}),b=part("city2Lot","lot",-195,-115,{rain:30,m:"steel",grate:1}),c=part("city2Pool","plant",195,S.split?115:0,{m:"teal"}),d=part("city2Pipe","rain",195,-115);
        return {B:S.split?[a,b,c,d]:[a,b,c],L:[under(a,"생활하수"),above(b,"빗물",{dy:-94}),under(c,"처리장"),...(S.split?[above(d,"빗물관",{dy:-42})]:[])],W:[wire(a,c),wire(b,S.split?d:c)]};},
      S=>answer(choose(S,"split","관 잇기",["합류식","분류식"]),S.split?"빗물이 별도 관으로 빠져 처리장에 덜 몰려요.":"비가 오면 같은 관에 빗물까지 더해져요.")),
    step("막히는 관","변기와 싱크대에 버려도 될까요?","좁은 통로에 끈이 걸리면 뒤따르는 물건도 엉켜요. 물에 잘 풀리지 않거나 달라붙는 물질은 하수관을 막을 수 있어요.",
      S=>[["주의",waste[S.junk],1]],
      S=>path([S.junk?node("doc","wipe","물티슈"):pool("oil","식용유",{m:"sun"}),pipe("막힘 위험",{m:"bad"})],[0]),
      S=>answer(choose(S,"junk","버릴 물건",waste),S.junk?"물티슈는 잘 풀리지 않아 펌프에 감겨요. 변기에 넣지 말고 쓰레기로 배출해요.":"기름은 식으면서 관 벽에 붙을 수 있어요. 폐식용유는 따로 모아 지역 안내대로 버려요.")),
    step("다시 쓰기","처리한 물의 다음 행선지는요?","한 번 쓴 종이의 뒷면을 쓰듯 물도 용도에 맞춰 다시 쓸 수 있어요. 처리한 물을 보내기 전에 목적에 맞는 기준을 확인해요.",
      S=>[["목적",S.reuse?"재이용":"방류",1]],
      S=>path([pool("plant","처리장"),node("monitor","meter","기준 확인",{text:S.reuse?"청소용":"방류용"}),S.reuse?lot("도로 청소",{m:"steel"}):pool("river","하천",{h:15,w:128,d:128})]),
      S=>answer(choose(S,"reuse","보낼 곳",["하천","도로"]),S.reuse?"필요한 처리를 더 해 도로 청소에 써요. 마시는 물과는 관도 구분해요.":"방류 기준에 맞춘 물을 하천으로 보내요."))
  ]);
  const mass=S=>S.residents*S.grams/1000;
  const items=["마른 신문","깨끗한 철캔","기름 밴 휴지"],bins=["종이","캔","일반 쓰레기"];
  const stops=["차고","시장","학교","아파트"],routes=[[0,1,2,3,0],[0,2,1,3,0],[0,1,3,2,0]];
  const positions=[[-180,125],[-180,-125],[180,-125],[180,125]];
  // 직각으로 난 길에서 동서 3km, 남북 2km
  const legs=S=>routes[S.route].slice(1).map((j,i)=>{
    const a=positions[routes[S.route][i]],b=positions[j];
    return (a[0]===b[0]?0:3)+(a[1]===b[1]?0:2);
  });
  const trash=lesson("trash","쓰레기와 재활용","오늘 내놓은 한 봉지가 어디로 가는지 따라가요.","분리배출 재활용 매립 소각 퇴비 재사용 수거",
    {residents:500,grams:600,dirty:1,phase:0,burn:0,compost:0,item:0,bin:1,route:1},
    [["하루 쓰레기 무게 구하기",0],["새 자원이 되는 길",2],["남은 쓰레기 처리하기",3],["직접 분리하기",5],["수거 거리 줄이기",6]],[
    step("하루 무게","한 동네가 버리면 얼마나 될까요?","작은 장바구니도 여럿이 모이면 트럭 한 대 분량이 돼요. 한 사람이 하루에 내놓는 쓰레기 무게를 정하고 동네 전체 무게를 구해 봐요.",
      S=>[["주민",num(S.residents)+"명"],["하루",num(mass(S))+" kg",1]],
      S=>path([node("crowd","town","주민",{n:S.residents/50}),node("pack","bag",S.grams+" g",{w:65,d:55,h:S.grams/12}),gauge(num(mass(S))+" kg",mass(S)/6,"sun")]),
      S=>answer(slider(S,"residents","주민 수",100,1000,100,"명")+GAP+slider(S,"grams","한 사람의 하루",200,1000,100," g"),num(S.residents*S.grams)+"g을 1,000으로 나누면 <b>"+num(mass(S))+"kg</b>이에요.")),
    step("따로 모으기","같은 종이인데 왜 빼나요?","흰 셔츠에 기름 얼룩이 번지듯 음식물이 다른 종이에 묻을 수 있어요. 종이 상자의 상태를 바꿔 보세요.",
      S=>[["종이 수거함",S.dirty?"제외":"가능",1]],
      S=>path([node("pack","box",S.dirty?"기름 얼룩":"마른 상자",{w:98,d:80,h:72,m:S.dirty?"bad":"card"}),node("bucket","bin","종이",{n:S.dirty?0:4})],[S.dirty?0:2]),
      S=>answer(choose(S,"dirty","상자 상태",["깨끗해요","기름이 배었어요"]),S.dirty?"기름이 깊이 밴 부분은 떼어 내 일반 쓰레기로 버려요.":"테이프와 송장을 떼고 납작하게 접어 종이로 내놓아요.")),
    step("종이의 여행","헌 종이가 새 상자가 돼요","뭉친 실을 풀어 천을 짜듯 헌 종이를 물에 풀어 섬유를 얻어요. 이물질을 빼고 얇게 펴서 눌러 말리면 새 종이가 돼요.",
      S=>[["과정",["선별","풀기","성형"][S.phase],1]],
      S=>path([node("doc","paper","헌 종이",{h:70,w:62,m:S.phase?"off":"white"}),pool("pulp","섬유",{m:S.phase===1?"teal":"off",bits:S.phase===1?18:0}),node("pack","box","새 상자",{m:S.phase===2?"card":"off",w:88,d:74,h:75})],[S.phase===1?2:0,S.phase===2?2:0]),
      S=>answer(choose(S,"phase","과정 살펴보기",["고르기","풀기","만들기"]),["코팅지나 비닐이 섞여 있으면 골라내요.","물에 풀린 종이 섬유를 모아요.","새 종이를 골판지로 만들어 접었어요."][S.phase])),
    step("묻거나 태우기","남은 쓰레기도 자리가 필요해요","책장에 책을 쌓듯 <b>매립</b>은 땅에 쓰레기를 쌓고 덮어요. <b>소각</b>은 탈 수 있는 쓰레기를 시설에서 태워 부피를 줄여요.",
      S=>[["관리할 것",S.burn?"배기가스와 재":"스며 나온 물",1]],
      S=>path([node("pack","bag","남은 쓰레기",{m:"navy",w:78,h:60}),S.burn?home("소각장",{m:"steel"}):lot("매립지",{m:"card",h:76}),S.burn?node("bucket","ash","남은 재",{n:2}):pool("water","침출수",{m:"card"})]),
      S=>answer(choose(S,"burn","처리 방법",["매립","소각"]),S.burn?"배기가스를 정화하고 남은 재도 따로 처리해요.":"쓰레기 사이를 지나며 오염된 물을 모아 처리해요.")),
    step("퇴비 만들기","음식물에서 흙의 양분으로","낙엽이 썩어 흙에 섞이듯 음식물도 미생물이 분해해요. 퇴비 시설에서 이물질을 고르고 물기와 공기를 조절해요.",
      S=>[["과정",S.compost?"숙성 뒤":"선별",1]],
      S=>path([node("bucket","food","음식물",{n:S.compost?1:8}),node("pack","compost","퇴비",{m:S.compost?"card":"off",w:76,d:66,h:60}),lot("밭",{m:S.compost?"green":"card"})],[2,S.compost?2:0]),
      S=>answer(choose(S,"compost","시간",["처음","충분히 익힌 뒤"]),S.compost?"잘 익고 품질 기준에 맞는 퇴비를 밭에 써요.":"비닐은 분해를 방해해 먼저 빼요. 음식물을 그대로 밭에 붓지 않아요.")),
    step("직접 분리","쓰고 난 물건을 나눠 봐요","물려받은 가방처럼 다시 쓰면 버릴 물건이 줄어요. 더 쓰기 힘든 물건은 재질과 오염 상태를 보고 나눠요.",
      S=>[["판정",S.bin===S.item?"맞았어요":"다시 생각",1]],
      S=>path([S.item===1?node("bucket","can",items[1],{w:54,d:54,h:86}):node("doc","paper",items[S.item],{w:70,h:80,m:S.item?"card":"white"}),node("bucket","bin",bins[S.bin],{n:S.item===S.bin?5:0})],[S.item===S.bin?2:0]),
      S=>answer(choose(S,"item","물건",items)+GAP+choose(S,"bin","버릴 곳",bins),(S.item===S.bin?"맞아요! ":"다시 골라 보세요. ")+["신문은 마른 종이끼리 묶어요.","철캔은 금속으로 다시 녹일 수 있어요.","기름 묻은 휴지는 종이 원료로 쓰기 어려워요."][S.item])),
    step("수거 경로","차고로 돌아오는 길을 줄여요","네 모퉁이를 잇는 길은 가로 3km, 세로 2km예요. 수거차가 차고를 떠나 세 곳을 들르고 다시 차고로 와요. 방문 순서를 골라 보세요.",
      S=>[["전체 거리",legs(S).reduce((a,b)=>a+b)+" km",1]],
      S=>{const B=positions.map(([x,y],i)=>part("tower","stop"+i,x,y,{h:[62,75,92,130][i],m:i?"white":"navy"}));
        const route=routes[S.route],L=B.map((b,i)=>under(b,(i?route.indexOf(i)+". ":"")+stops[i]));
        const W=route.slice(1).map((j,i)=>link(B[route[i]],B[j],{arrow:1,flow:go2(),off:(i-1.5)*10}));
        return {B,L,W};},
      S=>answer(choose(S,"route","차고에서 출발",routes.map(r=>r.slice(1,4).map(i=>stops[i]).join(" → "))),legs(S).join(" + ")+" = "+legs(S).reduce((a,b)=>a+b)+"km예요. "+(S.route?"건너편으로 돌아가는 구간을 줄여 보세요.":"바깥을 한 바퀴 돌아 길을 되짚지 않아요.")),
      "실제 수거차는 골목 폭과 일방통행, 차에 실을 수 있는 무게도 따져요.")
  ]);
  return [pipes,rain,sewage,trash];
})();
