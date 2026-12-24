"use strict";
// 물길을 옆으로 잘라 바닥의 흙과 남은 물을 함께 보여 준다.
SIZE.megaworks4Water=[180,100,76];
ART.megaworks4Water=(w,d,h,o)=>{
  const a=w*(o.dam ? .77 : 1), bed=(h-10)*(o.silt||0), depth=(h-10-bed)*(o.level??.7), top=6+bed+depth;
  let s=cube(0,0,0,w,d,6,MAT.green)+cube(0,0,6,a,12,h-6,MAT.card);
  if(bed) s+=cube(0,12,6,a,d-12,bed,MAT.card);
  if(depth){
    s+=cube(0,12,6+bed,a,d-12,depth,["#a3e7f5","#52b9dc","#358bb9"]);
    for(let i=0;i<6;i++) s+=onT(a*(.08+.28*(i%3)),d*(.32+.4*Math.floor(i/3)),a*.15,2,top,"white");
  }
  if(o.dam){
    s+=cube(a,0,6,w-a,d,h-6,MAT.card)+onT(a+3,0,w-a-6,d,h,"#90bb63");
    for(let i=1;i<4;i++) s+=onR(0,h*i/4,d,2,w,"#aa7848");
    if(o.hole){
      const r=o.hole;
      s+=onR(d/2-r,20-r,2*r,2*r,w,"#402c21")+line([[w,d/2,20],[w+20,d/2,17],[w+34,d/2,1]],"#369cd9",r)+disc(w+35,d/2,1,r*1.4,"#67d5ed");
    }
  }
  if(o.bridge) s+=cube(w*.4,0,h,w*.2,d,8,MAT.steel)+cube(w*.4,0,h+8,4,d,8,MAT.navy);
  return s;
};
SIZE.megaworks4Wall=[174,55,96];
ART.megaworks4Wall=(w,d,h,o)=>{
  let s=cube(0,0,0,w,d,h-16,MAT.steel);
  for(let i=0;i<5;i++){
    s+=cube(i*w/5,0,h-16,w*.12,d,16,MAT.steel);
    s+=onF(0,i*16,w,2,d,"#758799");
    for(let j=0;j<4;j++) s+=onF((j+.3+.5*(i%2))*w/4,i*16,2,16,d,"#758799");
  }
  if(o.weed) for(let j=1;j<=4;j++) for(let k=-1;k<=1;k++) s+=line([[j*w/5-7,d*.7,h-16],[j*w/5-7+k*9,d*.7,h+6-6*Math.abs(k)]],"#408343",4);
  if(o.rain) s+=line([[w*.56,d,h-16],[w*.48,d,62],[w*.54,d,40],[w*.42,d,12]],"#2776ad",5);
  return s;
};
SIZE.megaworks4Site=[126,94,88];
ART.megaworks4Site=(w,d,h,o)=>{
  if(o.kind==="논"){
    let s=cube(0,0,0,w,d,9,MAT.card)+onT(4,4,w-8,d-8,9,o.dry?"#dfba76":"#85d5cb");
    for(let i=1;i<=6;i++) for(let j=1;j<=4;j++) for(let k of [-1,1])
      s+=line([[i*18,j*18,9],[i*18+k*5,j*18,o.dry?16:28]],o.dry?"#966937":"#378852",3);
    return s;
  }
  if(o.kind==="배"){
    let s=cube(0,0,0,w,d,7,MAT.teal)+cube(9,21,7,w-18,52,15,MAT.card);
    for(let i=0;i<3;i++) s+=cyl(32+i*30,48,22,11,21,MAT.sun);
    return s+cube(19,26,22,4,4,64,MAT.navy)+onF(23,50,42,33,28,"#fff6df",'class="k"');
  }
  let s=cube(0,0,0,w,d,10,MAT.steel)+cube(13,10,10,w-26,d-20,40,MAT.white);
  for(let i=0;i<4;i++) s+=onF(14+i*30,10,8,40,d-10,"#ab503d");
  return s+onF(49,10,28,32,d-10,"#63412e")+cube(2,0,50,w-4,d,8,MAT.navy)+
    pg([[2,d,58],[w-2,d,58],[w-16,d/2,h],[16,d/2,h]],"#4a6580")+
    pg([[w-2,d,58],[w-2,0,58],[w-16,d/2,h]],"#30455e")+
    (o.kind==="궁궐"?ico("crown","F",63,d-10,31,24,"#ffcf52"):"");
};

const [JEDEOK,CHEONGGYE,MAINTAIN,WHYBUILD,LEGACY]=(()=>{
  const tile=(type,label,opt={},id=type)=>({type,label,opt,id});
  const water=(label,opt={})=>tile("megaworks4Water",label,opt),
    dam=(label,opt={})=>water(label,{dam:true,...opt}),
    wall=(label,opt={})=>tile("megaworks4Wall",label,opt),
    site=(kind,label=kind,opt={})=>tile("megaworks4Site",label,{kind,...opt},kind),
    folk=(label,n=6)=>tile("crowd",label,{n,w:118,d:92}),
    note=label=>tile("doc",label,{w:72,h:86}),
    time=label=>tile("clock",label),
    bar=(label,h,m="acc")=>tile("bar",label,{h:Math.max(3,h),m,grow:1},m),
    cash=label=>tile("pack",label,{text:"돈",w:74,d:60,h:52,m:"sun"});
  function view(items,flow=false){
    const B=items.map(({type,opt,id},i)=>{
      const u=i-(items.length-1)/2;
      return part(type,id,u*(items.length===2?252:197),-u*46,opt);
    });
    return {B,L:B.map((b,i)=>i%2?under(b,items[i].label):above(b,items[i].label,{dy:-(b.w+b.d)/4-19})),
      W:flow?B.slice(1).map((b,i)=>link(B[i],b,{flow:go2(1.7),gap:3})):[]};
  }
  const choose=(S,key,label,list)=>picks(label,key,list,S[key]),
    slide=(S,key,label,min,max,step,unit)=>range(label,key,S[key],min,max,step,S[key]+unit,min+unit,max+unit);
  function step(n,h,b,render,r){
    const run=S=>render(S);
    const model=["일손 세기","물과 넓이","높아진 바닥","일손 나누기","품삯 장부","다시 찰 때","새는 둑","쌓이는 흙","고칠까 지을까","해마다 드는 돈","빗나간 셈","오늘의 셈"].includes(n);
    const legend=n==="영조의 준천"?"1760년은 준천을 한 해예요. 구간 크기와 흙의 양은 계산 예시예요.":model?EX+" "+SIM:n==="어제와 오늘"?EX:undefined;
    return {n,h,legend,b:"<p>"+b+"</p>",k:render.length?"직접 해보기":"개념",r,
      c:render.length?S=>{const [,controls,msg]=run(S);return ctl(controls)+"<p>"+msg+"</p>";}:undefined,
      scene:S=>run(S)[0],hud:S=>{const [scene,,,stat]=run(S);return stat?[stat]:[["살펴볼 곳",scene.L[0].text,0]];}};
  }
  const lesson=(id,title,sub,key,initial,steps,acts={})=>({id,title,sub,key,legend:"그림은 실제 크기와 비율을 단순화했어요.",
    init:()=>({step:0,...initial}),acts,steps,hud:S=>steps[S.step].hud(S),
    goals:steps.map((t,i)=>[t.h,i]).filter((_,i)=>i%2===0||i===steps.length-1)});
  const volume=S=>80*50*S.deep;
  const jedeok=lesson("jedeok","조선의 제언","가뭄에 나눠 쓸 물을 누가 지켰을까요?","제언사 저수지 관개 둑 논",{gate:0,job:0,deep:2,role:0,use:0},[
    step("골짜기 그릇","골짜기 입구에 턱을 만들어요","그릇 가장자리처럼 물을 붙잡는 턱이 있어요. 조선에서는 물을 가두는 둑이나 그 저수지를 <b>제언</b>이라 불렀어요.",
      ()=>[view([dam("제언",{w:255,d:150,h:110}),site("논","아래쪽 논")])]),
    step("비와 가뭄","비가 그친 뒤 물을 꺼내요","비가 올 때 모은 물을 마른 날에 논으로 보내요. 물을 내보내면 저수지와 논이 어떻게 달라질까요?",
      S=>[view([dam("저수지",{level:S.gate ? .3 : .94}),site("논",S.gate?"물 댄 논":"마른 논",{dry:!S.gate})],S.gate),choose(S,"gate","물꼬",["닫기","열기"]),S.gate?"논에 물이 차고 남은 물은 줄어요.":"물을 가둬 두면 나중에 쓸 수 있어요."]),
    step("일손 세기","닷새 안에 끝내려면 몇 명일까요?","한 사람이 하루에 흙 2m³를 옮긴다고 해요. 새 둑과 무너진 한쪽을 고칠 때의 일감을 견줘 봐요.",
      S=>{const v=S.job?60:240,n=v/(5*2);return [view([folk(n+"명",n/2),dam("흙 "+v+"m³",{h:S.job?56:95})],true),choose(S,"job","할 일",["새로 쌓기","일부 고치기"]),v+" ÷ (2 × 5) = <b>"+n+"명</b>이 필요해요.",["필요한 일손",n+"명",1]];},"일손 그림 한 명은 두 명을 뜻해요. 흙을 다지고 나르는 거리에 따라 일의 빠르기가 달라져요."),
    step("물과 넓이","한 번에 논을 얼마나 적실까요?","가로 80m, 세로 50m인 저수지예요. 평균 깊이를 곱하면 물을 담는 양인 <b>용량</b>이 나와요.",
      S=>[view([dam("평균 "+S.deep+"m",{level:S.deep/4,h:114}),site("논",num(volume(S)/.1)+"m²")],true),slide(S,"deep","평균 깊이",1,4,1,"m"),"80 × 50 × "+S.deep+" = "+num(volume(S))+"m³예요. 10cm씩 대면 "+num(volume(S)/.1)+"m²를 덮어요.",["용량",num(volume(S))+"m³",1]],"물이 새거나 증발하지 않고 논바닥이 평평하다고 본 한 번의 물대기예요."),
    step("누가 맡나","물꼬에서 관청까지 따라가요","조선에는 제언을 맡은 관청인 <b>제언사</b>가 있었어요. 마을에서 살피는 일과 관청에서 챙기는 일을 나눠 봐요.",
      S=>[view([S.role?site("관청","제언사"):folk("마을 사람들"),S.role?note("제언 기록"):dam("물꼬")]),choose(S,"role","어디서 볼까요?",["마을","관청"]),S.role?"여러 고을의 제언이 잘 관리되는지 살펴요.":"물이 새는지 살피고 물 쓸 차례를 의논해요."]),
    step("사라진 못","못을 논으로 바꾸면 누가 좋을까요?","물을 빼고 둑을 헐어 못 바닥을 자기 논으로 쓰는 일도 있었어요. 같은 땅을 두 자리에서 바라봐요.",
      S=>[view([site("논","새로 생긴 논"),S.use?{...site("논","아랫마을",{dry:true}),id:"lower"}:tile("person","새 논 주인",{h:78})]),choose(S,"use","누구의 눈으로 볼까요?",["새 논 주인","아랫마을"]),S.use?"가뭄에 함께 쓸 물이 줄어 수확이 걱정돼요.":"농사지을 땅이 늘어 곡식을 더 거둘 수 있어요."],"이미 흙이 쌓여 못의 구실을 잃었는지도 살펴야 당시의 다툼을 이해할 수 있어요."),
    step("오늘의 둑","같은 수위라도 남겨 둘 몫이 달라요","가뭄에 대비하려면 물이 많아야 해요. 큰비를 받아 내려면 빈자리도 필요해요. 두 일을 함께 맡은 저수지의 고민이에요.",
      ()=>[view([dam("저장한 물",{level:.52,h:124,w:230}),bar("빈자리",60,"steel")])],"오늘날 저수지의 물높이를 조절하는 방법은 civil에서 이어 봐요.")
  ]);
  const earth=S=>100*8*S.cm/100;
  const cheong=lesson("cheonggye","청계천 준천","개천에서 걷어 낸 흙은 어디로 갔을까요?","영조 한양 준천 준설 석축",{mud:20,cm:30,work:0,wage:5,place:0,fix:0,rate:5},[
    step("도성 한복판","골목의 빗물이 한곳에 모여요","지붕의 홈통처럼 한양의 빗물을 받아 흘려보내는 개천이 있었어요. 오늘날의 <b>청계천</b>이에요.",
      ()=>[view([site("집","한양 골목"),water("도성 안 개천",{bridge:true}),folk("물가의 이웃")])]),
    step("높아진 바닥","같은 비에도 물이 넘칠까요?","물이 느려지면 모래와 흙이 가라앉아요. 깊이 100cm인 개천에 물이 70cm 높이만큼 들어온다고 해 봐요.",
      S=>{const t=S.mud,left=100-t;return [view([water("흙 "+t+"cm",{silt:t/100,level:Math.min(1,70/left),w:244,h:123}),bar("들어온 물",84,left<70?"bad":"teal")]),slide(S,"mud","쌓인 흙",0,60,10,"cm"),left<70?"남은 깊이보다 "+(70-left)+"cm만큼 물이 더 들어와 넘쳐요.":"물 위로 "+(left-70)+"cm가 남아요.",["남은 깊이",left+"cm",1]];},"흘러나가는 물을 빼고 짧은 순간에 들어온 물만 따진 모형이에요."),
    step("영조의 준천","1760년에 바닥을 파냈어요","영조 때인 1760년, 한양에서 대대적으로 개천을 팠어요. 이를 <b>준천</b>이라 해요. 예시 구간의 길이는 100m, 폭은 8m예요.",
      S=>[view([water("파낸 자리",{silt:(60-S.cm)/100,level:.38}),bar(num(earth(S))+"m³",S.cm*2,"card")]),slide(S,"cm","걷어 낸 두께",10,60,10,"cm"),"길이 × 폭 × 두께로 계산해요. 100 × 8 × "+S.cm/100+" = <b>"+num(earth(S))+"m³</b>예요.",["파낸 흙",num(earth(S))+"m³",1]]),
    step("일손 나누기","파는 사람과 나르는 사람이 만나요","많은 일꾼이 모여 흙을 파고 밖으로 날랐어요. 하루에 30m³를 파는데 나르는 양이 달라지면 어떻게 될까요?",
      S=>{const moved=[15,30][S.work];return [view([folk("파기"),bar("남은 흙",4+(30-moved)*6,"card"),tile("crowd","나르기",{n:3+3*S.work,w:104,d:78},"move")]),choose(S,"work","하루 운반량",["15m³","30m³"]),S.work?"파낸 흙을 그날 다 옮겨요.":"하루에 15m³씩 작업장에 남아요.",["하루에 남는 흙",30-moved+"m³",1]];}),
    step("품삯 장부","일한 날을 장부에 적어요","준천 때 일한 대가로 <b>품삯</b>을 받은 일꾼이 있었다는 기록이 있어요. 예시 장부에서 12명이 일한 날을 바꿔 봐요.",
      S=>[view([cash("하루 한 몫씩"),folk("12명",12),note(12*S.wage+"몫")]),slide(S,"wage","일한 날",1,10,1,"일"),"12명 × "+S.wage+"일로 하루치 품삯 "+12*S.wage+"몫이 필요해요."],"사람 수와 일수는 계산 예시예요. 일한 방식이나 대우가 누구에게나 같았다고 보기는 어려워요."),
    step("흙의 행방","파낸 흙도 자리를 차지해요","바닥의 흙을 걷어 내는 일을 <b>준설</b>이라고도 해요. 흙을 쌓을 자리를 골라 보세요.",
      S=>[view([water("개천",{silt:S.place?0:.36}),bar(S.place?"먼 빈터":"물가",74,"card")],true),choose(S,"place","흙을 둘 곳",["물가에 느슨하게","먼 빈터에"]),S.place?"나르는 수고가 커져요. 빈터의 주인과도 의논해야 해요.":"옮기기는 쉬워도 비가 오면 개천으로 다시 쓸려갈 수 있어요."]),
    step("돌과 다리","물가와 건널목을 따로 살펴요","물가에 돌을 쌓은 벽을 <b>석축</b>이라 해요. 물이 흙을 깎아 가면 벽과 다리 밑이 약해질 수 있어요.",
      S=>[view([water("물길",{bridge:!!S.fix}),S.fix?folk("다리 점검",3):wall("석축 보수",{h:80})]),choose(S,"fix","점검할 곳",["석축","다리"]),S.fix?"다리를 받치는 기둥 아래가 파였는지 봐요.":"돌이 빠진 틈으로 뒤쪽 흙이 흘러나오는지 봐요."]),
    step("다시 찰 때","다음 준설은 몇 해 뒤일까요?","흙이 30cm 이상 쌓인 첫해 말에 다시 파기로 해요. 해마다 같은 두께가 쌓이면 언제 일손을 불러야 할까요?",
      S=>{const yr=Math.ceil(30/S.rate);return [view([time(yr+"년 뒤"),water(yr*S.rate+"cm",{silt:yr*S.rate/60,h:106})]),slide(S,"rate","한 해에 쌓이는 두께",3,12,1,"cm"),"30 ÷ "+S.rate+"를 올림해요. "+yr+"년 뒤에는 "+yr*S.rate+"cm가 쌓여요.",["다음 준설",yr+"년 뒤",1]];},"오늘날 청계천 복원은 덮여 있던 물길을 다시 드러낸 사업이에요.")
  ]);

  const leak=S=>{
    let hole=1,loss=0;
    for(let day=1;day<=S.days;day++){
      if(S.patch&&day>=3) hole=0;
      loss+=hole*2;
      if(hole) hole++;
    }
    return {hole,loss};
  };
  const maintain=lesson("maintain","유지 보수가 끊기면","작은 틈을 그대로 두면 어떤 값이 붙을까요?","누수 퇴적 준설 유지 보수 누적 비용",{days:4,patch:0,annual:20,years:4,rain:0,repair:3,cut:0,span:10,check:0},[
    step("새는 둑","작은 구멍으로 흙도 빠져나가요","옷의 올이 풀리듯 새는 물이 흙을 끌고 가면 틈이 커질 수 있어요. 틈이 하루에 한 칸씩 커지고 한 칸당 하루 2m³가 새는 모형이에요.",
      S=>{const {hole,loss}=leak(S);return [view([dam(hole?"틈 "+hole+"칸":"막은 둑",{w:218,h:110,level:1-loss/150,hole:hole*1.45}),bar("샌 물",loss*1.5,"teal")]),slide(S,"days","지난 날",1,8,1,"일")+choose(S,"patch","보수 계획",["그대로 두기","3일째 아침에 막기"]),"처음 150m³ 중 "+(150-loss)+"m³가 남아요. "+(!hole?"막은 뒤에는 더 새지 않아요.":"다음 날까지 두면 "+hole*2+"m³가 더 새요."),["누적 누수",loss+"m³",1]];}),
    step("쌓이는 흙","들어온 흙에서 나간 흙을 빼요","상류에서 온 흙 가운데 해마다 10m³가 하류로 빠져나가요. 나머지가 바닥에 쌓이는 일을 <b>퇴적</b>이라 해요.",
      S=>{const v=S.annual-10,sum=v*S.years;return [view([water("퇴적 "+sum+"m³",{silt:sum/350,w:218,h:130}),time(S.years+"년")]),slide(S,"annual","해마다 들어온 흙",10,40,5,"m³")+pickN("지난 기간","years",[1,4,7,10],S.years,"년"),"해마다 "+S.annual+" − 10 = "+v+"m³씩 쌓여요. "+S.years+"년이면 "+sum+"m³예요.",["한 해 퇴적량",v+"m³",1]];}),
    step("성벽의 풀","풀 아래 돌 틈을 들여다봐요","성벽 위에 풀이 자랐어요. 뿌리가 돌 틈을 벌리면 그 사이로 빗물이 스며들 수 있어요.",
      S=>[view([wall("성벽",{weed:S.rain>0,rain:S.rain===2,w:230}),S.rain===2?water("흘러든 물",{w:110,h:46}):note("점검 기록")]),choose(S,"rain","시간이 흘러요",["처음","풀이 자람","비가 옴"]),["돌 사이가 벌어진 곳을 기록해 둬요.","뿌리가 틈을 넓히는지 살펴요.","스며든 물이 속흙을 씻어 낼 수 있어요."][S.rain]]),
    step("고칠까 지을까","같은 기간의 두 견적을 봐요","벽 한 구간을 고칠 때마다 15냥, 다시 쌓으면 90냥인 예예요. 같은 기간에 새 벽은 고칠 일이 없다고 해요.",
      S=>[view([bar("보수 "+15*S.repair+"냥",15*S.repair),bar("새 벽 90냥",90,"sun")]),slide(S,"repair","고치는 횟수",1,9,1,"번"),"15 × "+S.repair+" = "+15*S.repair+"냥이에요. "+(S.repair===6?"두 견적이 같아요.":S.repair<6?"고치는 쪽이 싸요.":"새로 쌓는 쪽이 싸요.")],"무너질 위험과 공사 때문에 벽을 쓰지 못하는 기간도 비교해야 해요."),
    step("줄어든 예산","어느 일을 먼저 미룰까요?","살림이 줄어 한 가지 일을 미뤄야 해요. 둑에서는 물이 새고, 성문은 색만 바랬어요.",
      S=>[view([dam(S.cut?"누수 방치":"보수 완료",{hole:S.cut?9:0}),site("관청",S.cut?"칠한 문":"바랜 문")]),choose(S,"cut","미룰 일",["성문 칠하기","둑의 틈 막기"]),S.cut?"물은 계속 새요. 나중에 고칠 자리가 커질 수 있어요.":"겉모습은 아쉬워도 아래 마을의 침수 위험을 먼저 줄여요."],"어느 지출부터 줄였는지는 당시 사정과 기록을 살펴야 해요."),
    step("해마다 드는 돈","작은 지출도 여러 해 더해 봐요","수로를 내는 데 100냥, 해마다 돌보는 데 6냥이 들어요. 5년마다 큰 수리에 20냥을 더 써요.",
      S=>{const n=Math.floor(S.span/5),cost=6*S.span+n*20;return [view([bar("처음 100냥",100,"sun"),bar("보수 "+cost+"냥",cost)]),slide(S,"span","사용 기간",1,20,1,"년"),"6 × "+S.span+" + 20 × "+n+" = "+cost+"냥이 보수비예요. 처음 낸 돈까지 "+(100+cost)+"냥이에요.",["누적 보수비",cost+"냥",1]];},"돈의 가치가 해마다 같다고 본 계산이에요. 쓰는 기간이 길면 보수비가 건설비를 넘기도 해요."),
    step("어제와 오늘","지난번 기록과 나란히 봐요","오래된 시설의 상태를 살피고 고치는 일을 <b>유지 보수</b>라 해요. 지난달 2mm였던 틈을 다시 쟀어요.",
      S=>[view([note("지난달 2mm"),bar("이번 달 "+(2+3*S.check)+"mm",40+60*S.check,S.check?"bad":"teal")]),choose(S,"check","이번 달 측정값",["2mm","5mm"]),S.check?"3mm 더 벌어졌어요. 변화의 원인을 조사할 단서예요.":"같은 폭이에요. 이 한 곳의 값으로 시설 전체를 판단할 수는 없어요."],"오늘날 낡은 시설을 점검하는 방법은 civil에서 더 살펴봐요.")
  ]);
  const reasons=["방어","곡물 운송","물 다스리기","권위 자랑"];
  const examples=[wall("변방 성벽"),site("배","조운 뱃길"),dam("저수지"),site("궁궐","왕의 정전")];
  const order=[2,0,3,1],clues=["적의 진입을 늦춰요.","세곡을 수도로 보내요.","가뭄에 논을 적셔요.","왕의 위엄을 보여 줘요."];
  const actions={clear:S=>{S.doneCount=0;S.retry=0;}};
  reasons.forEach((_,i)=>actions["put"+i]=S=>{
    if(S.doneCount===4)return;
    S.retry=+(order[S.doneCount]!==i);
    if(!S.retry)S.doneCount++;
  });
  function sortWorks(S){
    const n=S.doneCount,current=order[n],filled=i=>order.indexOf(i)<n;
    const B=examples.map(({type,opt,id},i)=>{
      const col=i%2,row=Math.floor(i/2),cx=(col-.5)*202+(row-.5)*142,cy=-(col-.5)*202+(row-.5)*142;
      return filled(i)?part(type,id,cx,cy,opt):part("pad","slot"+i,cx,cy,{w:130,d:86,h:9});
    });
    const grid=table(reasons,[examples.map((e,i)=>filled(i)?e.label:"·")]);
    const buttons=n===4?act("clear","다시 분류하기"):'<div class="picks">'+reasons.map((t,i)=>act("put"+i,t,true)).join("")+"</div>";
    return [{B,L:B.map((b,i)=>i<2?above(b,reasons[i],{dy:-70}):under(b,reasons[i]))},grid+GAP+buttons,n===4?"네 칸을 채웠어요. 각 공사의 대표 쓰임을 모았어요.":(S.retry?"다시 골라 봐요. ":"")+"<b>"+examples[current].label+"</b> · "+clues[current],["채운 칸",n+" / 4",1]];
  }
  const why=lesson("why-build","왜 했을까: 네 가지 까닭","같은 물길을 두고도 답이 달라질까요?","방어 곡물 운송 물 다스리기 권위 비용",{reason:0,doneCount:0,retry:0,dual:0,side:0,trips:6,eye:0,source:0},[
    step("네 갈래","공사 이름 뒤에 목적표를 붙여요","서랍에 이름표를 붙이듯 공사를 까닭에 따라 나눠 봐요. 나라의 힘과 위엄을 드러내는 일을 <b>권위</b>를 보인다고 해요.",
      S=>[view([examples[S.reason],note(reasons[S.reason])]),choose(S,"reason","공사를 시작한 까닭",reasons),clues[S.reason]]),
    step("표 채우기","단서를 읽고 알맞은 칸에 넣어요","아래 사례의 주된 목적을 골라요. 맞으면 표에 공사 이름이 들어가고 다음 사례가 나와요.",sortWorks),
    step("겹친 목적","곡식 배가 성으로 간다면요?","변방 성에 곡식을 대려고 운하를 팠다고 해요. 무엇을 옮기는지, 어디에 쓰는지 따로 물어봐요.",
      S=>[view([site("배","곡식 배"),S.dual?wall("변방 성"):tile("pack","실은 곡식",{text:"곡식",w:90,h:52})],S.dual),choose(S,"dual","눈여겨볼 곳",["배 안","도착지"]),S.dual?"병사에게 식량을 대니 방어도 목적이에요.":"곡식을 실어 나르니 곡물 운송에 들어가요."]),
    step("각자의 몫","누가 시간을 벌고 누가 내줄까요?","운하가 열리면 뱃길이 짧아져요. 물길을 파려고 이웃 고을에서 사람을 불러왔다고 해 봐요.",
      S=>[view([folk(S.side?"농가의 일손":"뱃사람",S.side?8:3),S.side?site("논","비운 논",{dry:true}):site("배","짧아진 뱃길")]),choose(S,"side","누구의 하루일까요?",["뱃사람","불려 온 농민"]),S.side?"공사장에서 일한 날만큼 자기 논을 돌볼 시간이 줄어요.":"같은 곡식을 더 빨리 나르면 다른 짐도 실을 틈이 생겨요."]),
    step("빗나간 셈","배가 예상보다 적게 다닌다면요?","한 해 열 번 다닐 줄 알고 물길을 냈어요. 한 번에 운반비 5냥을 아끼고 매년 물길을 돌보는 데 40냥을 써요.",
      S=>{const saved=S.trips*5;return [view([bar("절약 "+saved+"냥",saved*3),bar("보수 40냥",120,"sun")]),slide(S,"trips","실제 운항",2,10,1,"번"),"5 × "+S.trips+" − 40 = "+(saved-40)+"냥이에요. "+(saved<40?"절약한 돈으로 보수비를 못 내요.":saved===40?"보수비와 딱 맞아요.":"보수비를 내고도 남아요."),["한 해 차액",(saved-40)+"냥",1]];},"처음 물길을 낸 비용은 아직 빼지 않았어요."),
    step("왕의 눈높이","큰 궁궐을 보는 두 시선이 있어요","큰 의식이 열리는 궁궐은 손님에게 나라의 힘을 보여 주는 무대였어요. 그 무대를 만드는 데는 목재와 일손이 들었어요.",
      S=>[view([site("궁궐"),S.eye?folk("일꾼들"):tile("person","다른 나라 사절",{m:"violet",h:70})]),choose(S,"eye","바라보는 자리",["사절","일꾼"]),S.eye?"오래 집을 비운 사람에게는 웅장함보다 생계가 급할 수 있어요.":"큰 의식을 보고 많은 사람을 모을 수 있는 나라라고 느낄 수 있어요."]),
    step("근거 모으기","기록 한 장으로 어디까지 알까요?","왕이 남긴 글에 공사를 시작한 뜻이 적혀 있어요. 그 뜻이 이루어졌는지 알려면 어떤 기록을 더 살펴야 할까요?",
      S=>[view([note("왕의 글"),S.source?folk("마을 사람들"):site("배","배의 운항")]),choose(S,"source","더 읽을 기록",["운항 장부","마을의 호소문"]),S.source?"사람들이 겪은 부담이 보여요. 다른 고을의 사정도 견줘 봐요.":"실어 나른 양을 확인할 수 있어요. 일꾼의 생활은 따로 알아봐야 해요."])
  ],actions);
  const legacy=lesson("mega-legacy","남은 것과 이어진 것","옛 공사를 오늘 다시 결정한다면요?","도강언 대운하 장성 문화유산 비용 효과",{now:0,alt:0,year:8,keep:0,route:0,pay:0,ask:0},[
    step("오늘의 쓰임","옛 시설은 지금 무슨 일을 할까요?","물려받은 집처럼 옛 공사도 손보며 쓰거나 쓰임을 바꿔요. 앞에서 만난 세 곳의 오늘 모습을 비교해요.",
      S=>[view([[water("도강언"),site("배","대운하"),wall("장성")][S.now],[site("논","농지"),tile("pack","화물",{w:86,h:60}),folk("방문객")][S.now]],S.now!==2),choose(S,"now","찾아갈 곳",["도강언","대운하","장성"]),["도강언은 오늘도 물을 나눠 농지에 보내요.","대운하의 일부 구간은 지금도 화물을 나르는 길이에요.","장성의 일부는 사람들이 찾아가 역사를 배우는 문화유산이에요."][S.now]]),
    step("없었다면","운하를 빼고 다음 길을 찾아요","운하가 없었다면 곡식은 어떻게 갔을까요? 실제로 일어나지 않은 일을 가정해 결과를 견주는 <b>생각 실험</b>이에요.",
      S=>[view([tile("pack","곡식",{text:"곡식",w:80,h:48}),S.alt?site("배","돌아가는 강길"):folk("육로 짐꾼"),site("창고","도착지")],true),choose(S,"alt","대신 갈 길",["육로","기존 강길"]),S.alt?"한꺼번에 많이 실어도 멀리 돌아갈 수 있어요.":"바로 갈 수 있어도 큰 짐을 나눠 들 사람이 더 필요할 수 있어요."]),
    step("오늘의 셈","공사 전후의 피해를 견줘요","둑을 쌓으면 해마다 홍수 피해가 평균 12점 줄어든다고 해요. 건설비 80점과 한 해 보수비 2점을 같은 기준으로 따져 봐요.",
      S=>[view([bar("효과 "+12*S.year+"점",12*S.year,"teal"),bar("비용 "+(80+2*S.year)+"점",80+2*S.year,"card")]),slide(S,"year","비교 기간",1,15,1,"년"),"12 × "+S.year+" − (80 + 2 × "+S.year+") = "+(10*S.year-80)+"점이에요. 물에 잠긴 옛 마을의 기억은 셈에 없어요.",["효과와 비용 차이",(10*S.year-80)+"점",1]],"해마다 효과가 같다고 본 예시예요. 실제로는 큰비가 드문 해와 잦은 해가 있어요."),
    step("오래 쓰는 법","다음 세대에 무엇을 넘겨줄까요?","물길은 남았는데 담당자가 바뀌었어요. 다음 사람이 막힌 구간을 빨리 찾으려면 무엇이 도움이 될까요?",
      S=>[view([water("수로",{silt:S.keep ? .1 : .58}),S.keep?note("준설 일지"):site("관청","준공식 장소")]),choose(S,"keep","넘겨줄 자료",["준공식 순서","구간별 준설 일지"]),S.keep?"흙이 자주 쌓인 곳부터 살필 수 있어요. 기록과 일손이 함께 이어져야 해요.":"처음 연 날은 알아도 어느 곳을 자주 팠는지는 알기 어려워요."],"오늘날 큰 공사의 물길과 구조물은 civil과 build에서 이어 봐요."),
    step("길과 소식","길 위로 물건과 소식이 함께 가요","물길이 막혔다는 소식을 이웃 고을에 보내야 해요. 길을 짧게 내는 일과 소식을 빨리 넘기는 일은 어떻게 다를까요?",
      S=>[view([site("관청","출발"),S.route?tile("mail","전할 소식",{w:70,h:46}):tile("person","길잡이",{h:72}),folk("이웃 고을")],true),choose(S,"route","따라갈 단서",["길의 모양","전달 순서"]),S.route?"소식을 중간에서 누가 넘겨받는지는 courier에서 살펴봐요.":"산을 넘거나 돌아가는 길의 선택은 wayfind에서 이어 봐요."]),
    step("세금과 시간","한 집이 낸 몫을 두 줄로 적어요","한 집에서 공사비를 내고 공사장에도 나갔다고 해요. 돈만 적으면 어떤 대가가 빠질까요?",
      S=>[view([site("집","한 가구"),S.pay?time("내어 준 날"):cash("낸 세금"),dam("공동의 둑")],true),choose(S,"pay","장부에 적을 항목",["돈","시간"]),S.pay?"집을 비워 미뤄 둔 일까지 떠올려 봐요.":"세금 액수는 알 수 있지만 집을 비운 날은 드러나지 않아요."],"나라가 세금을 걷고 일꾼을 모은 방법은 statecraft에서 이어 봐요."),
    step("남은 질문","다시 짓자는 제안에 무엇을 물을까요?","옛 둑을 높이자는 회의에 왔어요. 논에 보낼 물은 늘지만 위쪽 마을 일부가 잠겨요. 첫 질문을 골라 보세요.",
      S=>[view([dam("높아질 둑",{h:112}),[site("논","아랫논"),folk("떠날 이웃"),note("보수 계획")][S.ask]]),choose(S,"ask","먼저 물을 것",["얻는 것","잃는 것","돌볼 사람"]),["가뭄에도 물을 받을 논이 얼마나 늘까요?","이사할 사람은 어디서 다시 살 수 있을까요?","다음 세대가 쓸 보수비와 일손은 누가 마련할까요?"][S.ask]+" 다른 두 질문에도 답한 뒤 결정해 봐요."])
  ]);
  return [jedeok,cheong,maintain,why,legacy];
})();
