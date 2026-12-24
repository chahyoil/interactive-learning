"use strict";

// 단면의 가로 폭은 겹을 구별하기 위한 그림 폭이에요. 높이는 온도에 비례해요.
SIZE.archenv2Wall=[310,88,200];
ART.archenv2Wall=(w,d,h,o)=>{
  const {layers,temps,film,wet}=o, ink="#243451";
  let s="",x=0,points=[[0,d,26+temps[0]*5]];
  const total=layers.reduce((a,l)=>a+l[1],0);
  layers.forEach(([m,width],i)=>{
    const b=w*width/total;
    s+=cube(x,0,0,b,d,h,MAT[m]);
    if(m==="sun") for(let j=0;j<7;j++) s+=line(seq(9,k=>[x+b*(k%2?.8:.2),d,8+j*26+k*2]),"#b47a26",1.5);
    if(m==="steel") for(let j=0;j<16;j++) s+=disc(x+b*(.14+j*7%13/18),d,10+(j*53)%174,2,"#8396a9",NOL);
    x+=b;
    points.push([x,d,26+temps[i+1]*5]);
  });
  if(film!=null) s+=onF(points[film][0]-3,0,6,h,d,"#008681");
  for(let j=0;j<4;j++) s+=line([[0,d,26+50*j],[w,d,26+50*j]],"#ffffff",1.3,'stroke-dasharray="5 5"');
  s+=line(points,"white",8)+line(points,ink,4); if(o.local!=null){ const a=points[3][0],b=26+5*o.local; s+=line([[a-25,d,b],[a+25,d,b]],"#007abb",5); }
  points.forEach(([a,b,c],i)=>{
    s+=disc(a,b,c,5,i===wet?"#009eed":ink,NOL);
    if(i===wet) s+=word("●","F",a,b,c+19,22,"#007abb");
  });
  return s;
};

SIZE.archenv2Face=[228,72,164];
ART.archenv2Face=(w,d,h,o)=>{
  const {spot,wrap,scan,room,wet}=o;
  let s=cube(0,0,0,w,d,h,MAT[scan?"sun":"white"]);
  const cold=scan?(wrap?"#f5b962":"#3975b7"):"#899bb0";
  for(let j=1;j<6;j++) s+=line([[0,d,j*h/6],[w,d,j*h/6]],"#ffffff",1);
  s+=onF(0,0,w*.14,h,d,cold)+onF(0,22,w,18,d,cold);
  if(!scan) s+=cube(0,d,20,w,48,19,MAT.steel);
  s+=onF(w*.4,55,w*.46,84,d,"#425572");
  for(let j=0;j<2;j++) s+=onF(w*(.42+.22*j),60,w*.2,74,d,scan?"#70a5c3":"#a5dfe9");
  if(wrap) s+=onR(0,0,d,h,w,"#55b5a7")+onF(0,0,w*.14,h,d,"#55b5a7")+onF(0,24,w,13,d,"#55b5a7");
  const a=w*[.27,.07,.68,.64][spot],c=[102,91,31,95][spot],front=spot===2&&!scan?d+48:d;
  if(room) s+=word(room,"F",w*.5,d,14,15,"#243451");
  s+=line([[a-14,front,c],[a+14,front,c]],"#b53733",4)+line([[a,front,c-14],[a,front,c+14]],"#b53733",4);
  if(wet) for(let j=0;j<6;j++) s+=disc(a-16+j*6,d,c-19-j%2*8,3,"#007ca8",NOL);
  return s;
};

SIZE.archenv2Glass=[165,94,174];
ART.archenv2Glass=(w,d,h,o)=>{
  const frame=MAT[o.frame||"navy"];
  let s="";
  for(let i=0;i<o.count;i++){
    const b=i*(d-10)/Math.max(1,o.count-1);
    s+=cube(0,b,0,w,10,h,frame);
    s+=onF(10,10,w-20,h-20,b+10,o.gas?"#70c8be":"#91c8e6",'class="n" opacity=".92"');
    s+=line([[23,b+10,96],[62,b+10,146]],"#fff",5)+line([[38,b+10,95],[56,b+10,118]],"#fff",2);
    if(o.coat&&i===o.count-1) s+=onF(10,10,6,h-20,b+10,"#ffdb55");
    if(o.reading!=null) s+=word(o.reading+"℃","F",w/2,b+10,126,22,"#204563"); if(o.wet) for(let j=0;j<12;j++) s+=disc(25+j*31%114,b+10,24+j*13%70,4,"#007cb5",NOL);
  }
  return s;
};

const [RVALUE,THERMBRIDGE,DEWPOINT,WALLMOIST,HEATBUDGET,GLAZEPICK]=(()=>{
  const f=(v,n=1)=>Number(v.toFixed(n)), temp=v=>f(v)+"℃", sum=a=>a.reduce((x,y)=>x+y,0);
  const choose=(label,opts,start=0)=>[start,(k,v)=>picks(label,k,opts,v)];
  const slide=(label,min,max,step,start,unit)=>[start,(k,v)=>range(label,k,v,min,max,step,v+unit,min+unit,max+unit)];
  // 각 단계의 조작값은 앞뒤로 이동해도 따로 남겨요.
  function lesson(id,title,sub,key,rows){
    const initial={step:0}, steps=rows.map(([n,h,b,input,run,r],i)=>{
      const k="v"+i;
      initial[k]=input?.[0]??0;
      const result=S=>run(S[k]);
      return {n,h,b:"<p>"+b+"</p>",k:input?"직접 해보기":"개념",r,
        c:S=>(input?ctl(input[1](k,S[k])):"")+"<p>"+result(S)[0]+"</p>",
        scene:S=>result(S)[1],metrics:S=>result(S)[2]};
    });
    return {id,title,sub,key,init:()=>({...initial}),legend:SIM+" 열전도율과 U값은 예시예요.",
      goals:[0,2,4,6].map(i=>[steps[i].h,i]),steps,hud:S=>steps[S.step].metrics(S)};
  }
  function showPart(b,label,extra,bar=0){
    const B=[b],L=[under(b,label)];
    if(extra){
      const a=part("bar","measure",235,-20,{h:Math.max(4,bar),w:54,d:54,m:"sun",grow:1});
      B.push(a); L.push(above(a,extra));
    }
    return {B,L};
  }
  function graph(vals,i,label,unit=1){
    const B=chart(vals,{sp:Math.min(94,500/vals.length),w:Math.min(66,380/vals.length),unit,tone:j=>j===i?"sun":"teal"});
    return {B,L:[above(B[i],label)],V:[[-240,0,200],[240,0,0]]};
  }
  const face=(spot,label,opts={},extra,height)=>showPart(part("archenv2Face","face",extra?-60:0,0,{spot,...opts}),label,extra,height);
  const pane=(count,label,opts={},extra,height)=>showPart(part("archenv2Glass","glass",extra?-60:0,0,{count,d:10+42*(count-1),...opts}),label,extra,height);
  function wall(layers,out=0,inside=20,opts={}){
    const R=sum(layers.map(l=>l[2])),temps=[inside];
    for(const l of layers) temps.push(temps.at(-1)-(inside-out)*l[2]/R);
    const b=part("archenv2Wall","section",0,0,{layers,temps,...opts});
    return {R,U:1/R,temps,view:{B:[b],L:[above(b,"실내 "+temp(inside),{x:-155,dy:-45}),under(b,"바깥 "+temp(out),{x:155,dy:65})]}};
  }
  const slab=["steel",95,.1],board=["white",42,.05],foam=mm=>["sun",40+mm*.55,mm/40];
  const stack=mm=>wall([board,slab,foam(mm)]), thick=slide("단열재 두께",20,160,20,60,"mm");
  const rHud=a=>[["총 R",f(a.R,3),0],["예시 U",f(a.U,3),1]];
  const R=lesson("wall-r-value","벽 한 겹씩 더하기","겹마다 열을 막는 힘을 더해요.","열저항 열전도율 열관류율 단열재",[
    ["한 겹","어느 겹이 열을 잘 막을까요?","이불처럼 열이 빠져나가기 어렵게 하는 정도를 <b>열저항 R</b>로 나타내요. 두께(m)를 열전도율로 나눠요.",choose("같은 40mm",["콘크리트","단열재"]),i=>{
      const k=[1.6,.04][i],a=wall([[i?"sun":"steel",100,.04/k]]);
      return [`예시 열전도율이 ${k}W/(m·K)라서 R은 0.04 ÷ ${k} = <b>${f(a.R,3)}m²·K/W</b>예요.`,a.view,rHud(a)];
    },"hvac 앱 ‘열을 막는 재료’에서 본 재료를 써요. 이 레슨은 양쪽 표면 온도를 정하고 공기와 표면 사이 저항은 빼요."],
    ["겹 쌓기","한 겹씩 붙여 온도선을 봐요","왼쪽부터 마감판, 콘크리트, 단열재예요. 검은 선은 온도예요. 각 경계에서 맨 아래 점선이 0℃예요. 점선 한 칸은 10℃예요.",choose("벽 단면",["마감판","+ 콘크리트","+ 단열재"],1),i=>{
      const a=wall([board,slab,foam(80)].slice(0,i+1));
      return [`R을 더하면 ${[.05,.1,2].slice(0,i+1).join(" + ")} = <b>${f(a.R,2)}</b>예요. 겹마다 R에 비례해 온도가 내려가요.`,a.view,rHud(a)];
    },"그림은 얇은 겹도 잘 보이게 폭을 조절했어요. 열이 한 방향으로 일정하게 흐를 때의 계산이에요."],
    ["뒤집기","R에서 U값을 구해요","<b>열관류율 U</b>는 온도 차가 1℃일 때 1m²를 지나는 열의 세기예요. R의 합으로 1을 나눠요.",thick,v=>{
      const a=stack(v);return [`1 ÷ ${f(a.R,2)} ≈ <b>${f(a.U,3)}W/(m²·K)</b>예요. U가 작을수록 열이 덜 새요.`,a.view,rHud(a)];
    },"앞으로 나오는 건물과 창의 예시 U값에는 양쪽 표면 저항도 들어 있어요."],
    ["벽 넓이","벽 전체로 몇 W가 샐까요?","단열재 80mm, 양쪽 온도 차 20℃로 두고 <b>U × 넓이 × 온도 차</b>를 계산해요.",slide("벽 넓이",5,40,5,15,"m²"),v=>{
      const q=stack(80).U*v*20;return [`약 0.465 × ${v} × 20 ≈ <b>${num(q)}W</b>예요. 넓이가 두 배면 열손실도 두 배예요.`,face(0,v+"m²",{w:150+v*3},num(q)+"W",q/2),[["열손실",num(q)+"W",1]]];
    }],
    ["추운 날","바깥이 식으면 어떻게 될까요?","이번에는 벽 10m²와 단열재 80mm를 그대로 둬요. 바깥 표면이 따뜻해질 때 온도선을 살펴보세요.",slide("바깥 표면",0,20,2,6,"℃"),v=>{
      const a=wall([board,slab,foam(80)],v),q=a.U*10*(20-v);return [`온도 차가 ${20-v}℃라서 ${q?num(q)+"W가 밖으로 나가요.":"열이 어느 쪽으로도 흐르지 않아요."}`,a.view,[["열손실",num(q)+"W",1]]];
    }],
    ["두 배","두께가 두 배면 손실은 절반일까요?","마감판과 콘크리트의 R 합은 0.15예요. 단열재만 두 배로 늘리면 전체 R은 두 배에 조금 못 미쳐요.",thick,v=>{
      const a=[v,v*2].map(t=>stack(t).U*200),p=f(a[1]/a[0]*100);
      return [`${v}mm에서 ${2*v}mm로 늘리면 ${f(a[0])}W에서 ${f(a[1])}W로 줄어요. 처음의 <b>${p}%</b>가 남아요.`,graph(a,1,2*v+"mm",.7),[["왼쪽",v+"mm",0],["남은 비율",p+"%",1]]];
    }],
    ["한 장 더","같은 두께를 더해도 효과가 달라요","왼쪽부터 20mm씩 늘린 벽의 열손실이에요. 벽 10m²에 온도 차는 20℃예요. 옆 막대와 높이 차를 보세요.",thick,v=>{
      const a=seq(9,i=>stack(20+i*20).U*200),i=v/20-1;
      return [`${v}mm에서 20mm 더 붙이면 <b>${f(a[i]-a[i+1])}W</b> 줄어요. 이미 두꺼운 벽일수록 줄어드는 양이 작아요.`,graph(a,i,v+"mm",.65),[["지금",f(a[i])+"W",1],["한 장 더",f(a[i+1])+"W",0]]];
    }]
  ]);

  const sites=["일반 벽","모서리","발코니","창"],loc=choose("십자 표시 위치",sites.slice(0,3),1);
  const surface=(u,out=-10,t=20)=>t-.13*u*(t-out);
  const bridge=(i,wrap=false,scan=false)=>{
    const u=(wrap?[.25,.45,.6]:[.3,1.6,2.5])[i],t=surface(u);
    return [face(i,sites[i],{wrap,scan},temp(t),8*t),[["예시 U",u,0],["안쪽 표면",temp(t),1]]];
  };
  const B=lesson("thermal-bridge","열이 새는 길목: 열교","단열이 끊긴 자리를 찾아 열손실을 따져요.","열교 모서리 발코니 외단열 열화상",[
    ["길목 찾기","단열재를 가로지르는 곳을 찾아요","두꺼운 외투의 열린 지퍼처럼 열이 쉽게 빠지는 길을 <b>열교</b>라고 해요. 발코니 바닥과 벽이 만나는 곳을 찾아보세요.",loc,i=>[
      ["평평한 벽이에요. 여기서는 단열재가 이어져요.","벽이 꺾이는 자리예요. 앞으로 튀어나온 바닥을 찾아보세요.","찾았어요! 콘크리트 바닥판이 실내에서 밖까지 이어져요."][i],...bridge(i)]],
    ["두 곳 비교","모서리에도 열교가 생겨요","겨울에는 바깥으로 열을 내보내는 면이 넓은 바깥 모서리가 안쪽에서 차가워질 수 있어요.",choose("구조",["모서리","발코니"]),i=>[
      i?"<b>슬래브</b>는 넓은 바닥판이에요. 이 집은 판이 단열재를 뚫고 나가요.":"두 벽이 만나는 곳은 여러 방향으로 열이 빠져요. 단열재가 이어져도 생길 수 있어요.",...bridge(i+1)]],
    ["추가 손실","긴 이음매를 따라 열이 새요","이음매 1m마다 온도 차 1℃당 0.5W가 더 샌다고 해요. 이 값을 <b>선형 열관류율</b>이라고 해요.",slide("이음매 길이",1,10,1,4,"m"),v=>{
      const q=15*v;return [`온도 차가 30℃면 0.5 × ${v} × 30 = <b>${q}W</b>가 더 새요.`,face(2,v+"m",{w:150+12*v},q+"W",q),[["추가 손실",q+"W",1]]];
    }],
    ["합산하기","벽 계산에서 얼마나 빠졌을까요?","벽 20m²의 예시 U는 0.3이에요. 온도 차 30℃에서 평평한 벽만 계산한 값에 길이 6m의 열교를 더해 봐요.",choose("계산 범위",["벽만","열교 포함"]),i=>{
      const base=.3*20*30,q=base+i*.5*6*30;
      return [`${base}W에 ${q-base}W를 더해 <b>${q}W</b>예요. ${i?"벽만 셌을 때보다 50% 많아요.":"아직 이음매 손실이 빠져 있어요."}`,graph([base,q],1,q+"W",.7),[["벽만",base+"W",0],["선택한 합",q+"W",1]]];
    }],
    ["감싸기","바깥에서 단열을 이어요","벽 밖에 단열재를 두르는 <b>외단열</b>을 써 봐요. 여기서는 발코니 접합부에도 열을 막는 부재를 넣어요.",choose("접합부",["그대로","함께 보강"]),i=>{
      const psi=i?.12:.5,q=psi*6*30;
      return [`예시 선형 열관류율은 ${psi}W/(m·K)예요. 6m에서 추가 손실은 <b>${f(q)}W</b>예요.`,face(2,i?"보강한 자리":"끊긴 자리",{wrap:i},f(q)+"W",q*2),[["추가 손실",f(q)+"W",1]]];
    },"발코니가 그대로 관통하면 벽만 감싸도 열교가 남아요."],
    ["열화상","실내에서 푸른 띠를 찾아요","<b>열화상</b>은 표면 온도를 색으로 보여 줘요. 이 그림은 따뜻한 곳이 노란색이고 찬 곳은 푸른색이에요.",loc,i=>[
      i?"푸른 띠를 따라가면 열이 잘 빠지는 자리가 보여요.":"노란 벽은 푸른 모서리보다 따뜻해요.",...bridge(i,false,true)],"온도 차를 강조한 예시 그림이에요. 햇빛과 표면 재질도 촬영 결과에 영향을 줘요."],
    ["찬 표면","어디가 먼저 젖을까요?","실내 20℃, 바깥 영하 10℃예요. 안쪽 표면이 12℃ 아래로 식으면 물이 맺히는 방이라고 해요.",loc,i=>{
      const t=surface([.3,1.6,2.5][i]);return [`${sites[i]} 표면은 ${temp(t)}예요. ${t<12?"12℃보다 낮아 물이 맺힐 수 있어요.":"아직 12℃보다 높아요."} 이 경계는 습도에 따라 달라져요.`,...bridge(i,false,true)];
    },"각 위치의 열 흐름을 예시 U값 하나로 바꿔 계산했어요. 실제 모서리는 여러 방향의 열 흐름을 함께 풀어요."]
  ]);

  // 물 위의 포화 수증기압 근사식과 그 역함수
  const sat=t=>610.94*Math.exp(17.625*t/(243.04+t));
  const inverse=p=>{const g=Math.log(p/610.94);return 243.04*g/(17.625-g);};
  const dew=(rh,t=20)=>inverse(sat(t)*rh/100);
  const humidity=slide("실내 상대습도",30,85,5,60,"%");
  function check(t,rh,spot=3){
    const dp=f(dew(rh)),wet=f(t)<=dp;
    return [`표면 ${temp(t)}, 이슬점 ${temp(dp)}예요. <b>${wet?"물이 맺힐 수 있어요.":"표면이 이슬점보다 따뜻해요."}</b>`,
      spot===3?pane(2,wet?"결로 위험":"마른 유리",{wet,reading:t},temp(dp),dp*10):face(spot,sites[spot],{wet},temp(t),t*9),
      [["표면",temp(t),0],["이슬점",temp(dp),1]]];
  }
  const D=lesson("dew-point","이슬점과 결로","창에 물방울이 생길 온도를 찾아요.","이슬점 상대습도 포화 수증기압 표면 결로",[
    ["가득 찬 공기","공기가 식으면 몇 g까지 버틸까요?","작아지는 컵처럼 공기가 식으면 수증기로 남을 수 있는 양이 줄어요. 한계에 이른 상태를 <b>포화</b>라고 해요.",slide("공기 온도",0,30,5,20,"℃"),v=>{
      const a=seq(7,i=>sat(i*5)/(461.5*(273.15+i*5))*1000);
      return [`${v}℃에서 공기 1m³에 수증기가 약 <b>${f(a[v/5])}g</b> 있으면 포화예요.`,graph(a,v/5,temp(v),6),[["포화 수증기량",f(a[v/5])+"g/m³",1]]];
    },"hvac 앱 ‘공기 속 물’에서 본 상대습도는 지금 수증기압을 그 온도의 포화 수증기압으로 나눈 비율이에요."],
    ["표 읽기","습도 60%의 이슬점을 찾아요","수증기압을 유지하며 식힐 때 포화에 이르는 온도가 <b>이슬점</b>이에요. 실내 20℃에서 가운데 칸을 읽어 보세요.",null,()=>{
      const a=[40,60,80].map(v=>dew(v));
      return [table(["습도","40%","60%","80%"],[["이슬점",...a.map(temp)]])+"60%라면 약 "+temp(a[1])+"예요.",graph(a,1,temp(a[1]),11),[["습도","60%",0],["이슬점",temp(a[1]),1]]];
    }],
    ["물방울","찬 유리에 물이 맺힐까요?","방은 20℃, 습도는 60%예요. 유리 옆 공기가 이슬점까지 식으면 수증기가 물로 바뀌는 <b>결로</b>가 시작될 수 있어요.",slide("유리 표면",4,19,1,10,"℃"),v=>check(v,60)],
    ["표면 계산","방보다 유리가 얼마나 찰까요?","실내 20℃, 실외 영하 10℃예요. 안쪽 표면 온도는 <b>실내 온도 − U × 온도 차 × 안쪽 표면 저항</b>이에요.",choose("예시 U",["1.2","2.0","3.0"]),i=>{
      const u=[1.2,2,3][i],t=surface(u);return [`20 − ${u} × 30 × 0.13 = <b>${temp(t)}</b>예요.`,pane(3-i,"안쪽 유리",{},temp(t),t*10),[["표면 저항","0.13m²·K/W",0],["표면",temp(t),1]]];
    },"표면 저항은 공기 흐름에 따라 달라져요. 이 장에서는 0.13을 예시로 써요."],
    ["겨울 비교","같은 방에서도 자리가 중요해요","20℃, 습도 60%인 방이에요. 밖은 영하 10℃예요. 벽, 단열이 약한 모서리, 창의 예시 U를 각각 0.3, 2.2, 3으로 놓아요.",choose("확인할 곳",["벽","모서리","창"]),i=>check(surface([.3,2.2,3][i]),60,[0,1,3][i])],
    ["습도 조절","유리를 그대로 두고 말려 봐요","실내 20℃, 유리 11℃예요. 습도를 내리면 이슬점도 따라 내려가요. 물방울이 사라지는 습도를 찾아보세요.",humidity,v=>check(11,v),"겨울에는 수증기가 적은 바깥 공기로 환기하거나 빨래를 말릴 때 제습기를 쓸 수 있어요."],
    ["한계 찾기","어디까지 습도를 올려도 될까요?","실내 20℃에서 표면이 버티는 습도는 <b>표면의 포화 수증기압 ÷ 실내의 포화 수증기압 × 100</b>으로 구해요.",slide("벽 표면",7,18,1,14,"℃"),v=>{
      const limit=100*sat(v)/sat(20);return [`약 <b>${f(limit)}%</b>에서 포화예요. 실제로는 더 찬 구석을 생각해 여유를 둬요.`,face(1,temp(v),{},f(limit)+"%",limit*2),[["결로 경계",f(limit)+"%",1]]];
    }]
  ]);

  // 겨울 내단열 벽. 공기층 환산 두께 비율로 수증기압을 나눠요.
  function section(mm=80,rh=60,film=0,summer=false){
    const inside=summer?24:20,out=summer?32:0;
    const layers=[["white",30,.13],board,foam(mm),slab,["white",30,.04]];
    const a=wall(layers,out,inside,{film:[null,2,4][film]});
    const pi=sat(inside)*rh/100,po=sat(out)*(summer?.8:.7);
    const left=.1+mm/80+(film===1?50:0),right=10+(film===2?50:0);
    const local=inverse(pi+(po-pi)*left/(left+right)),t=a.temps[3],wet=t<=local;
    a.view.B[0].local=local; if(wet) a.view.B[0].wet=3;
    return {...a,t,local,wet,hud:[["경계 온도",temp(t),0],["그곳 이슬점",temp(local),1]]};
  }
  function vapor(a,back=false){
    a.view.W=[{p:[[-190,58,220],[190,58,220]],over:1,arrow:1,flow:go2(2,"acc",Math.max(2,Math.round(sat(a.local)/300))),tone:"acc"}];
    if(back) a.view.W[0].p.reverse();
    return a.view;
  }
  const risk=a=>`경계는 ${temp(a.t)}, 그곳 이슬점은 ${temp(a.local)}예요. <b>${a.wet?"속결로 위험이 있어요.":"이 경계는 포화에 이르지 않아요."}</b>`;
  const M=lesson("wall-vapor","벽 속에서 맺히는 물","보이지 않는 겹 사이도 점검해요.","수증기압 속결로 방습층 내단열 곰팡이",[
    ["이동 방향","수증기도 벽을 지나가요","냄새가 퍼지듯 수증기도 재료의 작은 틈을 지나가요. <b>수증기압</b>이 높은 쪽에서 낮은 쪽으로 퍼져요.",humidity,v=>{
      const a=section(80,v);return [`실내 20℃에서 ${num(sat(20)*v/100)}Pa, 바깥 0℃·70%에서 ${num(sat(0)*.7)}Pa예요. 수증기는 밖으로 가요.`,vapor(a),[["압력 차",num(sat(20)*v/100-sat(0)*.7)+"Pa",1]]];
    },"방 안쪽에서 마감판, 단열재, 콘크리트 순이에요. 양끝 흰 띠는 공기와 표면 사이의 열저항을 나타내요."],
    ["온도 그리기","R이 큰 겹에서 많이 식어요","실내 20℃, 밖은 0℃예요. 각 겹에서는 <b>20 × 그 겹 R ÷ 전체 R</b>만큼 내려가요. 노란 단열재 양끝의 검은 온도선을 읽어 봐요.",thick,v=>{
      const a=section(v);return [`단열재 안쪽 ${temp(a.temps[2])}에서 바깥쪽 ${temp(a.t)}까지 ${f(20*v/40/a.R)}℃ 내려가요.`,a.view,rHud(a)];
    }],
    ["경계 고르기","어느 경계가 가장 차가울까요?","80mm 단열재를 넣었어요. 실내부터 지나온 R을 더해 <b>20 − 20 × 누적 R ÷ 전체 R</b>을 구해요.",choose("실내에서 바깥으로",["마감판 앞","단열재 앞","콘크리트 앞"],2),i=>{
      const a=section(),t=a.temps[i+1],r=[.13,.18,2.18][i];
      a.view.B[0].film=i+1;
      return [`초록 선까지 R은 ${r}예요. 20 − 20 × ${r} ÷ ${f(a.R,2)} ≈ <b>${temp(t)}</b>예요.`,a.view,[["누적 R",r,0],["온도",temp(t),1]]];
    }],
    ["속결로","벽 속에도 이슬점이 있어요","단열재와 콘크리트 사이의 수증기압으로 구한 이슬점이 파란 가로선이에요. 그보다 차면 <b>속결로</b>가 생길 수 있어요.",slide("실내 습도",20,75,5,50,"%"),v=>{
      const a=section(80,v);return [risk(a),a.view,a.hud];
    },"수증기압 차를 겹마다 수증기를 막는 정도에 비례해 나눠요. 마감판, 단열재, 콘크리트의 비는 예시로 0.1 대 1 대 10이에요."],
    ["방습층","어느 쪽에 막을 놓을까요?","겨울 실내 습도는 60%예요. 수증기를 막는 <b>방습층</b>을 옮겨 보세요. 초록 선에서 수증기압이 크게 떨어져요.",choose("막의 위치",["없음","단열재 안쪽","콘크리트 밖"]),v=>{
      const a=section(80,60,v);return [risk(a),a.view,a.hud];
    },"막의 수증기 저항은 앞의 비로 50이에요. 이 겨울 벽에서는 따뜻한 쪽에 둬야 찬 경계까지 오는 수증기가 줄어요."],
    ["가구 뒤","벽이 젖기 전에도 살펴봐요","공기가 잘 돌지 않는 옷장 뒤 벽이 15℃예요. 실내 20℃에서 환기가 부족해 습도가 오르면 벽 옆 습도는 더 높아져요.",humidity,v=>{
      const rh=Math.min(100,v*sat(20)/sat(15));
      return [`벽 옆 습도는 약 ${f(rh)}%예요. ${rh>=100?"물까지 맺힐 수 있어요.":rh>=80?"오래 이어지면 곰팡이가 자라기 쉬워요.":"예시 주의선 80% 아래예요."}`,face(1,"옷장 뒤",{wet:rh>=100},f(rh)+"%",rh*2),[["벽 옆 습도",f(rh)+"%",1]]];
    },"80%는 살펴보기 위한 예시예요. 재료와 온도, 습한 시간이 중요해요. 가구를 띄우고 습기를 빼 주세요."],
    ["여름 냉방","여름에는 방향이 바뀔 수 있어요","밖은 32℃·80%, 냉방한 방은 24℃·50%예요. 이때는 밖의 수증기압이 높아서 수증기가 안으로 퍼져요.",null,()=>{
      const a=section(80,50,0,true);return ["겨울에 정한 막 때문에 여름에 습기가 갇히지 않는지, 양쪽으로 마를 길이 있는지도 살펴요.",vapor(a,true),[["바깥",num(sat(32)*.8)+"Pa",0],["실내",num(sat(24)*.5)+"Pa",1]]];
    },"이 계산은 한 시점의 위험을 가려내는 방법이에요. 비, 틈새 바람, 재료가 물을 저장하고 말리는 과정은 뺐어요."]
  ]);

  const names=["벽","지붕","바닥","창"],u=[.3,.2,.4,2],area=[80,50,50,15];
  const losses=u.map((v,i)=>v*area[i]),H=sum(losses);
  const annual=(h,days=2500)=>h*days*24/1000;
  const climate=slide("난방도일",1000,4000,250,2500,"℃·일");
  const energyHud=(h,d)=>[["합계",f(h)+"W/K",0],["한 해",num(annual(h,d))+"kWh",1]];
  const Ht=lesson("heat-budget","한 해 난방 얼마나 들까","벽부터 창까지 더해 한 해의 열손실을 구해요.","난방도일 열손실 난방비 단열 보강",[
    ["부위별 계산","열이 빠지는 구멍을 하나씩 세요","저금통의 구멍처럼 열이 새는 곳마다 크기가 달라요. <b>U × 넓이</b>는 안팎이 1℃ 차이 날 때 새는 열이에요.",choose("부위",names),i=>[
      `${names[i]}의 예시 U는 ${u[i]}, 넓이는 ${area[i]}m²예요. 곱하면 <b>${losses[i]}W/K</b>예요.`,graph(losses,i,names[i],6),[["선택한 부위",losses[i]+"W/K",1]]],"그림은 왼쪽부터 벽, 지붕, 바닥, 창이에요. 바닥 밑도 바깥 공기와 닿는 집이에요."],
    ["더하기","열손실을 한데 모아요","벽부터 창까지 한 곳씩 계산에 넣어 보세요. 이 합을 집의 <b>열손실계수</b>로 써요.",choose("여기까지 더해요",["벽","+ 지붕","+ 바닥","+ 창"],3),i=>{
      const a=losses.slice(0,i+1),h=sum(a);return [`${a.join(" + ")} = <b>${h}W/K</b>예요. 20℃ 차이라면 ${num(h*20)}W가 새요.`,graph(a,i,names[i],6),[["합계",h+"W/K",1]]];
    }],
    ["추위 더하기","추운 날을 숫자로 모아요","<b>난방도일</b>은 하루 평균 기온이 기준보다 낮은 만큼만 더한 값이에요. 사흘 평균 기온이 차례로 2℃, 10℃, 19℃예요.",slide("기준 온도",15,21,1,18,"℃"),v=>{
      const a=[2,10,19].map(t=>Math.max(0,v-t));return [`${a.join(" + ")} = <b>${sum(a)}℃·일</b>이에요. 기준보다 따뜻한 날은 0으로 세요.`,graph(a,0,"첫날 "+a[0],10),[["사흘 합",sum(a)+"℃·일",1]]];
    },"기준 온도와 도일은 예시예요. 나라와 기준마다 달라요."],
    ["한 해","하루를 24시간으로 바꿔요","네 곳의 합은 84W/K예요. 한 해 열손실은 <b>합계 × 난방도일 × 24 ÷ 1,000</b>이에요. Wh를 kWh로 바꾸려고 천으로 나눠요.",climate,d=>[
      `84 × ${num(d)} × 24 ÷ 1,000 = <b>${num(annual(H,d))}kWh</b>예요.`,face(0,"한 해",{},num(annual(H,d))+"kWh",d/20),energyHud(H,d)],"이만큼 난방으로 채운다고 봐요. 환기와 열교, 햇빛과 사람에게서 얻는 열은 뺐어요."],
    ["창 교체","창만 바꾸면 얼마나 아낄까요?","난방도일 2,500℃·일인 집에서 15m² 창을 바꿔요. 예전 창의 U는 2예요.",choose("새 창의 예시 U",["2.0","1.4","0.9"],1),i=>{
      const h=H-(2-[2,1.4,.9][i])*15;return [`한 해 ${num(annual(H))}kWh에서 ${num(annual(h))}kWh로, 차이는 <b>${num(annual(H-h))}kWh</b>예요.`,pane(i+1,"창 15m²",{},f(h)+"W/K",h*2),energyHud(h)];
    }],
    ["우선순위","한 곳만 고친다면 어디일까요?","처음 집에서 한 곳의 U를 절반으로 낮춰요. 비용이 같다면 어디를 골라야 가장 많이 아낄까요?",choose("보강할 곳",names),i=>{
      const a=losses.map(v=>annual(v/2));return [`${names[i]}에서 한 해 ${num(a[i])}kWh를 아껴요. ${i===3?"가장 큰 절감량이에요.":"더 높은 막대도 찾아보세요."}`,graph(a,i,names[i],.22),[["절감량",num(a[i])+"kWh",1]]];
    },"실제 공사에서는 각 부위를 고치는 비용과 얼마나 오래 쓸 수 있는지도 비교해요."],
    ["난방비","절약한 열을 돈으로 바꿔요","창의 U를 2에서 1로 낮추면 한 해 900kWh를 아껴요. 필요한 열 1kWh를 공급받는 값으로 계산해요.",slide("예시 단가",50,250,10,120,"원"),v=>{
      const saved=annual(15)*v;return [`900 × ${v} = <b>${num(saved)}원</b>을 아껴요. 기본요금은 같다고 봤어요.`,graph([annual(H)*v,annual(H-15)*v],1,"교체 뒤",.00016),[["기존",num(annual(H)*v)+"원",0],["절약",num(saved)+"원",1]]];
    },"기기가 사용하는 전기나 연료로 계산할 때는 난방 효율을 반영해요."]
  ]);

  const types=["단창","복층","삼중창"],gu=[5.8,2.8,1.8];
  function glass(i,u,opts={}){
    const q=u*4*20;
    return [pane(i+1,types[i],opts,num(q)+"W",q*.42),[["예시 U",f(u,2),0],["열손실",num(q)+"W",1]]];
  }
  const G=lesson("glazing","창유리 고르기","빛을 들이면서 열손실을 줄여 봐요.","단창 복층 삼중창 로이 코팅 창틀 가시광선 투과율 SHGC",[
    ["유리 장수","한 장과 세 장을 견줘요","겹옷 사이처럼 유리 사이에도 공기를 가둬요. 여기서는 유리 한 장을 단창으로 불러요. 유리 4m²에 온도 차는 20℃예요.",choose("유리 구성",types,1),i=>[
      table(["예시",...types],[["유리 U",...gu]])+`${gu[i]} × 4 × 20 = <b>${num(gu[i]*80)}W</b>예요.`,...glass(i,gu[i])],"hvac 앱 ‘창문이 가장 약해요’에서 본 창을 이번에는 유리와 틀로 나눠 봐요."],
    ["사이 채우기","유리 사이에 무엇을 넣을까요?","밀봉한 복층유리 사이의 기체는 열이 건너가는 걸 늦춰요. 공기보다 열을 덜 전하는 <b>아르곤</b>을 넣기도 해요.",choose("같은 간격",["공기","아르곤"]),i=>{
      const u=i?2.6:2.8;return [`이 예에서 공기를 아르곤으로 바꾸면 ${num((2.8-2.6)*80)}W 덜 새요. 지금은 ${num(u*80)}W예요.`,...glass(1,u,{gas:i})];
    },"간격을 너무 넓히면 기체가 안에서 돌면서 열을 나를 수 있어요."],
    ["얇은 막","열이 빛처럼 건너가는 길도 막아요","따뜻한 면은 눈에 안 보이는 적외선을 내보내요. <b>로이 코팅</b>은 긴 파장의 적외선을 잘 반사해 두 유리 사이의 열 교환을 줄여요.",choose("아르곤 복층유리",["코팅 끄기","코팅 켜기"]),i=>{
      const u=i?1.2:2.6;return [`${i?"노란 선이 코팅이에요.":"코팅이 없어요."} 열손실은 ${num(u*80)}W예요.`,...glass(1,u,{gas:1,coat:i})];
    }],
    ["창틀","가장자리를 계산에 넣어요","창 4m² 중 유리는 3m², 틀은 1m²예요. 유리 U는 1.2예요. 각각 U에 넓이를 곱해 더한 뒤 전체 넓이로 나눠요.",choose("창틀",["일반 금속","단열 금속","수지"]),i=>{
      const frame=[5,2.4,1.6][i],u=(1.2*3+frame)/4;
      return [`(1.2 × 3 + ${frame} × 1) ÷ 4 = <b>${f(u,2)}</b>예요. 틀이 바뀌면 창 전체 U도 달라져요.`,...glass(1,u,{frame:["steel","teal","white"][i],coat:1})];
    },"유리 끝을 잡아 주는 간격재에서 생기는 추가 열손실은 뺐어요."],
    ["빛 통과","같은 U에도 밝기가 달라요","눈에 보이는 빛이 통과하는 비율을 <b>가시광선 투과율</b>이라고 해요. U가 1.4인 창에 빛 1,000lm이 닿아요.",slide("투과율",30,80,5,65,"%"),v=>[
      `들어오는 빛은 1,000 × ${v}% = <b>${10*v}lm</b>이에요. U만으로는 밝기를 알 수 없어요.`,pane(2,"로이 복층",{coat:1},10*v+"lm",v*2.5),[["예시 U",1.4,0],["통과한 빛",10*v+"lm",1]]]],
    ["햇빛의 열","밝기와 햇빛의 열을 따로 봐요","두 창은 빛을 65% 통과시켜요. 햇빛으로 얻는 열의 비율인 <b>SHGC</b>는 달라요. 창에 햇빛 800W가 닿아요.",choose("예시 SHGC",["0.55","0.30"]),i=>{
      const q=Math.round(800*(i?.3:.55));return [`햇빛으로 들어오는 열은 ${q}W예요. 빛을 비슷하게 들이면서 햇빛의 열은 다르게 받을 수 있어요.`,graph([440,240],i,q+"W",.42),[["투과율","65%",0],["얻는 열",q+"W",1]]];
    }],
    ["방향 맞춤","방의 목표에 맞춰 창을 골라요","A는 U 0.9, SHGC 0.55예요. B는 U 1.3, SHGC 0.30이에요. 북쪽은 겨울 열손실을, 서쪽은 여름 오후 햇빛의 열을 줄여 보세요.",choose("방향과 창",["북 A","북 B","서 A","서 B"]),v=>{
      const west=v>=2,b=v%2,q=west?Math.round(800*(b?.3:.55)):80*(b?1.3:.9);
      return [`${west?"햇빛 800W 중 얻는 열":"4m², 20℃ 차이에서 새는 열"}은 ${q}W예요. ${west===!!b?"두 창 중 목표에 더 잘 맞아요.":"다른 창과 비교해 보세요."}`,pane(b?2:3,(west?"서향 ":"북향 ")+(b?"B":"A"),{coat:1,gas:b},q+"W",q*.42),[[west?"햇빛으로 얻는 열":"열손실",q+"W",1]]];
    },"방향만으로 답이 정해지지는 않아요. 주변 그늘, 차양, 겨울에 필요한 햇빛도 함께 따져요."]
  ]);
  return [R,B,D,M,Ht,G];
})();
