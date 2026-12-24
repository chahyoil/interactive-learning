"use strict";

// 앞은 길게 자른 면, 오른쪽은 가로로 자른 면이에요.
SIZE.civil3Beam=[360,112,130];
ART.civil3Beam=(w,d,h,o)=>{
  const blue="#17518b", red="#bd4029", gold="#ffbe44", mid=w/2;
  let s=cube(0,0,0,w,d,h,MAT.steel);
  const stroke=(a,c,t)=>{s+=line(a.map(([x,z])=>[x,d,z]),c,t)};
  const arrow=(a,b,z,c)=>{
    const u=9*Math.sign(b-a);
    stroke([[a,z],[b,z]],c,4);
    stroke([[b-u,z+6],[b,z],[b-u,z-6]],c,4);
  };
  for(let i=0;i<34;i++) s+=onF(8+(i*73)%(w-18),6+(i*29)%(h-12),5,3,d,"#9aaabd");
  if(o.band) s+=onF(0,o.high?h*.64:0,w,h*.36,d,"#ffd4b9");
  const z=o.level??30, r=o.rad||8;
  if(o.n){
    const a=o.short?mid-32:o.lap?mid+48:w-18;
    if(o.duct) stroke([[12,z],[w-12,z]],o.sealed?"#449e8c":"#566378",26);
    const bar=(x,end,v)=>{
      stroke([[x,v],[end,v]],blue,2*r);
      stroke([[x,v+3],[end,v+3]],"#70b9e8",2);
      for(let i=x+6;i<end-4;i+=14) stroke([[i-3,v-r+2],[i+3,v+r-2]],"#10355c",2);
    };
    bar(14,a,z);
    if(o.lap) bar(mid-48,w-16,z+20);
    if(o.hook) stroke([[a,z],[a+5,z+8],[a+5,z+53]],blue,14);
    if(o.anchor) for(const x of [0,w-12]) s+=onF(x,z-24,12,48,d,"#18324d");
    if(o.snap) s+=onF(mid-10,z-10,20,20,d,"#ff9773");
    for(let i=0;i<o.n&&!o.short;i++){
      const y=d/2+(i-(o.n-1)/2)*(o.tight?2*r:d/(o.n+1));
      s+=pg(seq(24,j=>[w,y+r*Math.cos(j*Math.PI/12),(o.lap?z+20:z)+r*Math.sin(j*Math.PI/12)]),blue);
    }
    if(o.measure) s+=line([[w,d/2,0],[w,d/2,z-r]],gold,5);
  }
  if(o.crack) stroke([[mid,0],[mid+6,20],[mid-4,37],[mid+3,57]],red,4);
  if(o.band) for(const k of [-1,1]){
    arrow(mid+k*12,mid+k*w*.43,o.high?h-14:13,red);
    arrow(mid+k*w*.42,mid+k*12,o.high?13:h-14,blue);
  }
  if(o.force) for(const k of [-1,1]){
    const a=mid+k*14,b=mid+k*(20+o.force);
    arrow(o.pull?a:b,o.pull?b:a,h*.58,o.pull?red:blue);
  }
  return s;
};

SIZE.civil3Batch=[120,120,100];
ART.civil3Batch=(w,d,h,o)=>{
  const x=w/2,y=d/2,R=w*.44;
  if(o.cone){
    const r=R*.5, edge=(a,z)=>[x+a/Math.SQRT2,y-a/Math.SQRT2,z];
    const rim=seq(25,i=>{
      const a=Math.PI*(.75-i/24);
      return [x+R*Math.cos(a),y+R*Math.sin(a),0];
    });
    let s=pg([...rim,edge(r,h),edge(-r,h)],o.mold?"#496381":"#adbaca")+
      disc(x,y,h,r,o.mold?"#253856":"#dae1e7");
    if(!o.mold){
      s+=line([edge(R+15,0),edge(R+15,180),edge(0,180)],"#92521b",3);
      for(let z=0;z<181;z+=12) s+=line([edge(R+15,z),edge(R+21,z)],"#92521b",2);
      s+=line([edge(0,h),edge(0,180)],"#bb3923",4);
    }
    return s;
  }
  let s=cyl(x,y,0,R,h,MAT[o.m]);
  const rand=rng(134);
  if(o.kind===1) return s+disc(x,y,h,R*.66,"none",'class="i" stroke="white"');
  for(let i=0;i<90;i++){
    const a=rand()*6.28,t=Math.sqrt(rand())*R*.78;
    const big=o.kind===3||o.kind===4&&i<18;
    s+=disc(x+t*Math.cos(a),y+t*Math.sin(a),h,big?R*.17:R*.042,
      big?["#53677e","#8497a9","#a8b9cc"][i%3]:o.kind?"#ae7538":"#8997a5",NOL);
  }
  return s;
};

SIZE.civil3Cover=[310,110,160];
ART.civil3Cover=(w,d,h,o)=>{
  const z=h-o.depth, mid=w/2, rust="#b84922";
  let s=cube(0,0,0,w,d,h,MAT.steel);
  const path=(a,c,t)=>{s+=line(a.map(([x,v])=>[x,d,v]),c,t)};
  if(o.wet) s+=onF(0,h-o.wet,w,o.wet,d,"rgba(29,136,211,.43)");
  if(o.coat) s+=onT(0,0,w,d,h,"#2a9683");
  if(o.salt) for(let i=0;i<18;i++) s+=disc(18+i*16,15+i*33%80,h,5,"white");
  if(o.open) s+=onF(mid-66,z-20,132,h-z+20,d,"#58677b");
  if(o.patch) s+=onF(mid-66,z-20,132,h-z+20,d,"#c1e3d8");
  path([[14,z],[w-14,z]],"#243b59",20);
  for(let x=20;x<w-15;x+=15) path([[x-4,z-7],[x+4,z+7]],"#7898b9",3);
  if(o.rust) path([[mid-52,z],[mid+52,z]],rust,20+o.rust*5);
  if(o.split) path([[mid,h],[mid-9,h-12],[mid+4,h-21],[mid,z+8]],o.blue?"#0071bb":"#482e2c",5);
  if(o.loose) path([[48,z+17],[94,z+24],[mid,z+19],[w-66,z+27],[w-38,h]],"#633c30",5);
  if(o.tap) s+=line([[mid,d/2,h+36],[mid+88,d/2,h+108]],"#b87936",12)+cube(mid-17,d/2-15,h+5,34,30,52,MAT.navy);
  return s;
};

const [MIX,REBAR,PRESTR,CORRODE]=(()=>{
  const warning=" 실제 설계에는 쓸 수 없어요.";
  const strength=(ratio,day)=>30*2**((50-ratio)/20)*day*35/(28*(day+7));
  const mp=v=>v.toFixed(1)+" MPa";
  const pin=(id,x,y,z,text,dy=-32)=>({id,x,y,z,text,dy});
  const arrow=(p,tone="bad")=>({p,tone,over:1,arrow:1});
  const slider=(min,max,step,unit,val)=>({min,max,step,unit,val});
  // 단계마다 조작값을 따로 기억해요.
  function step(n,h,b,label,options,explain,draw,r,legend=EX){
    const key="v"+n.replaceAll(" ",""), list=Array.isArray(options);
    const get=S=>S[key]??(list?0:options.val);
    const out=v=>list?options[v]:v+options.unit;
    return {n,h,k:"직접 해보기",b:"<p>"+b+"</p>",r,legend:legend+warning,
      c:S=>{
        const v=get(S),{min,max,step}=options;
        return ctl(list?picks(label,key,options,v):range(label,key,v,min,max,step,out(v),out(min),out(max)))+"<p>"+explain(v)+"</p>";
      },
      hud:S=>[[label,out(get(S)),1]],scene:S=>draw(get(S))};
  }
  function lesson(id,title,sub,key,steps){
    return {id,title,sub,key,legend:EX+warning,init:()=>({step:0}),acts:{},goals:steps.map((s,i)=>[s.h,i]),
      hud:S=>steps[S.step].hud(S),steps};
  }
  function compare(vals,names,colors=["acc","sun"]){
    const B=vals.map((h,i)=>part("bar","g"+i,(i-(vals.length-1)/2)*175,0,{h:Math.max(3,h),m:colors[i%colors.length],grow:1}));
    return {B,L:B.map((b,i)=>under(b,names[i])),V:[[0,0,230]]};
  }
  more(KEEP["concrete"],{goals:[["수화열과 온도 차",0],["습기를 지키는 양생",1],["두 강도 곡선 비교",2]],steps:[
    step("수화열","두꺼운 곳은 열이 갇혀요","손난로처럼 시멘트도 물과 반응하면서 열을 내요. 이 열을 <b>수화열</b>이라고 해요.","같은 배합",["얇은 판","두꺼운 벽"],
      v=>v?"가운데서 표면까지 멀어 열이 천천히 빠져요.":"속에서 생긴 열이 가까운 표면으로 빠져요.",
      v=>{const h=v?185:56;return {B:[{id:"mass",x:-150,y:-55,z:0,w:300,d:110,h},
        {id:"heat",x:-104,y:55,z:h*.2,w:208,d:2,h:h*.6,tone:v?"bad":"sun"}],
        W:[-90,0,90].map(x=>arrow([[x,0,h+5],[x,0,h+(v?38:98)]],"acc")),L:[pin("top",0,0,h+105,"열이 나가요")]};},
      "겉이 먼저 식어 줄어들면 아직 뜨거운 속이 겉을 붙잡아요. 이때 겉에 금이 갈 수 있어요."),
    step("습기 지키기","같은 물로 시작해도 달라요","구운 빵을 싸 두면 덜 마르죠. 굳는 동안 습기와 온도를 돌보는 일을 <b>양생</b>이라고 해요.","바람 부는 날",["그대로 두기","젖은 천 덮기"],
      v=>v?"천을 계속 촉촉하게 두면 겉에서도 수화가 이어져요.":"겉부터 물을 잃어 수화가 느려지고 줄어들 수 있어요.",
      v=>({B:[{id:"mass",x:-160,y:-80,z:0,w:320,d:160,h:66},...(v?[{id:"cloth",x:-166,y:-86,z:66,w:332,d:172,h:9,tone:"acc"}]:[])],
        W:seq(v?1:5,i=>arrow([[v?0:i*60-120,0,80],[v?20:i*60-80,0,v?110:180]],"acc")),L:[pin("top",0,0,190,v?"증발이 줄어요":"물이 날아가요")]}),
      "처음 섞은 물의 비율을 그대로 두고 표면이 마르지 않게 관리해요."),
    step("곡선 비교","같은 날의 강도를 견줘요","물 비율 50%와 60%를 같은 조건에서 굳혀 봐요. 두 곡선 위의 점을 같은 날에 맞춰 보세요.","지난 날",slider(1,28,1,"일",7),
      v=>"50%는 <b>"+mp(strength(50,v))+"</b>, 60%는 "+mp(strength(60,v))+"예요.",
      v=>{const pt=(t,z)=>[(t-14)*8,(14-t)*8,z],B=[],W=[arrow([pt(0,0),pt(31,0)],"solid"),arrow([pt(0,0),pt(0,220)],"solid")];
        [50,60].forEach((q,i)=>{const tone=i?"sun":"acc",point=t=>pt(t,6*strength(q,t)),[x,y,z]=point(v);
          W.push({p:seq(57,j=>point(j/2)),tone:tone+" thick"});B.push({id:"dot"+i,x:x-6,y:y-6,z:z-6,w:12,d:12,h:12,tone,...WHEEL});});
        return {B,W,L:[pin("a",145,-145,180,"50%",0),pin("b",145,-145,127,"60%",0),pin("d",...pt(v,0),v+"일",32)]};},
      "앞에서 쓴 강도 식으로 계산했어요. 재료나 온도가 달라지면 곡선도 달라져요.",SIM)
  ]});

  const materials=["시멘트","물","모래","자갈"],kg=[360,180,720,1080];
  function batch(i,x,h,w=88){
    return part("civil3Batch","mix"+i,x,0,{w,d:w,h,kind:i,m:["steel","acc","card","navy","card"][i]});
  }
  function weights(v){
    const B=kg.map((k,i)=>batch(i,(i-1.5)*155,12+k*v/25));
    return {B,L:B.map((b,i)=>under(b,materials[i]+" "+num(kg[i]*v)+" kg")),V:[[200,0,220]]};
  }
  const mix=lesson("mix","섞는 비율 정하기","한 번에 부을 양을 정하고 재료를 달아 봐요.","배합 골재 슬럼프 물 시멘트 강도",[
    step("네 재료","풀과 알갱이가 만나요","풀로 작은 돌을 붙인다고 생각해 봐요. 콘크리트에서 모래와 자갈처럼 뼈대를 이루는 알갱이를 <b>골재</b>라고 해요.","재료 고르기",materials,
      i=>["물과 반응해 알갱이를 붙이는 풀을 만들어요.","시멘트가 반응하는 데 필요하고 반죽을 부드럽게 해요.","작은 알갱이가 자갈 사이를 채워요.","큰 알갱이가 뼈대를 이루며 많은 부피를 차지해요."][i],
      i=>{const B=materials.map((_,j)=>batch(j,(j-1.5)*150,i===j?130:48));return {B,L:B.map((b,j)=>under(b,materials[j],{tone:i===j?"sun":"mute"}))};}),
    step("배합표","한 칸에 몇 kg일까요?","가로·세로·높이가 1 m인 틀을 채우는 <b>배합표</b>예요. 숫자는 각 재료의 무게예요.</p>"+table(materials,[kg.map(k=>k+" kg")])+"<p>시멘트 무게를 1로 놓아 봐요.","비교할 재료",materials,
      i=>kg[i]+" ÷ 360 = <b>"+kg[i]/360+"배</b>예요.",
      i=>compare(kg.map(k=>k/6),materials,kg.map((_,j)=>j===i?"sun":"steel"))),
    step("한 번 분량","부피만큼 곱해요","같은 배합으로 여러 틀을 채워요. 1 m³당 재료 무게에 만들 부피를 곱하면 돼요.","만들 부피",slider(.5,4,.5," m³",2),
      v=>"물은 180 × "+v+" = <b>"+180*v+" kg</b>, 네 재료를 합하면 "+num(2340*v)+" kg이에요.",weights,
      "모래 표면에 물이 묻어 오면 그 양만큼 따로 붓는 물을 줄여요.",SIM),
    step("물 더하기","잘 흐르면 더 튼튼할까요?","시멘트 360 kg에 물 180 kg으로 시작해요. 물을 더 부으면 붓기는 쉽지만 굳은 뒤 빈틈이 늘 수 있어요.","추가하는 물",slider(0,90,18," kg",36),
      v=>"물 비율은 "+(180+v)+" ÷ 360 = "+(50+v/3.6)+"%예요. 28일 강도는 <b>"+mp(strength(50+v/3.6,28))+"</b>예요.",
      v=>compare([180,strength(50+v/3.6,28)*6],["처음 30 MPa","추가 후 "+mp(strength(50+v/3.6,28))]),
      "같은 다짐과 양생을 가정했어요. 물을 늘리지 않고 흐르기 쉽게 하는 약품도 있어요.",SIM),
    step("슬럼프","틀을 빼면 얼마나 낮아질까요?","모래성을 만들 듯 틀에 반죽을 채우고 틀을 위로 빼요. 처음 높이에서 내려앉은 만큼이 <b>슬럼프</b>예요.","남은 높이",slider(140,280,20," mm",220),
      v=>"300 − "+v+" = <b>"+(300-v)+" mm</b>예요. 많이 내려앉을수록 대체로 부드러워요.",
      v=>{const w=144+(300-v)*.45,B=[part("civil3Batch","cone",-145,0,{cone:1,mold:1,h:180,w:144,d:144}),part("civil3Batch","test",145,0,{cone:1,h:v*.6,w,d:w})];
        return {B,L:[under(B[0],"틀 300 mm"),under(B[1],"반죽 "+v+" mm")],V:[[250,0,190]]};},
      "반죽이 한쪽으로 무너지면 높이만 읽어 비교하기 어려워요. 이 시험만으로 강도도 알 수 없어요.",SIM),
    step("알갱이","자갈 틈을 무엇으로 채울까요?","구슬만 담은 병에는 틈이 많아요. 골재의 크기가 어떻게 섞여 있는지를 <b>입도</b>라고 해요.","윗면 확대",["자갈만","모래도 함께"],
      v=>v?"작은 모래가 큰 돌 틈으로 들어가요. 남은 틈은 시멘트 풀이 채워요.":"큰 돌끼리 맞닿아도 깊은 틈이 남아요.",
      v=>{const b=batch(3+v,0,65,238);return {B:[b],L:[under(b,v?"두 크기":"한 크기")]};},
      "모래가 너무 많으면 풀로 감싸야 할 알갱이의 겉넓이도 커져요."),
    step("목표 강도","필요한 강도부터 정해요","바닥을 고르는 받침층과 큰 힘을 받는 기둥에 서로 다른 목표를 줬어요. 시험 배합의 28일 강도는 30 MPa예요.","쓸 곳",["받침층","기둥"],
      v=>v?"목표 40 MPa에 10 MPa 모자라요. 배합을 바꿔 다시 시험해요.":"목표 20 MPa를 10 MPa 넘어요. 다른 조건도 확인해요.",
      v=>compare([v?200:100,150],["목표 "+(v?40:20)+" MPa","시험 30 MPa"]),
      "여기 목표는 연습용이에요. 실제로는 물이 스며드는 정도와 강도 시험값의 들쭉날쭉한 정도도 살펴요.")
  ]);

  function beam(o,top,bottom,load=0,support=0){
    const b=part("civil3Beam","beam",0,0,o),B=[b],W=[];
    if(support===1) for(const k of [-1,1]) B.push({...part("bar","foot"+k,k*(b.w/2-24),0,{w:42,d:b.d,h:50,m:"navy"}),z:-50});
    if(support===2) B.push({...part("bar","wall",b.x-20,0,{w:38,d:b.d+32,h:b.h+85,m:"navy"}),z:-45});
    const x=support===2?b.w/2-24:0;
    if(load) W.push(arrow([[x,0,b.h+load],[x,0,b.h+4]]));
    return {B,W,L:[pin("top",0,0,b.h+load+45,top),pin("low",0,0,-(b.w+b.d)/4-25,bottom,28)],V:[[x,0,b.h+load]]};
  }
  const area=n=>n*Math.PI*8**2;
  const rebar=lesson("rebar","철근을 넣는 까닭","보를 잘라 보고 당기는 힘을 맡을 철근을 놓아요.","압축 인장 단면적 피복 이음 정착",[
    step("두 힘","밀 때와 당길 때가 달라요","분필을 양쪽에서 누르거나 잡아당긴다고 상상해 봐요. 누르는 힘을 <b>압축력</b>, 당기는 힘을 <b>인장력</b>이라고 해요.","힘의 방향",["누르기","당기기"],
      v=>v?"서로 멀어지는 방향이에요. 콘크리트는 당길 때 비교적 쉽게 갈라져요.":"가운데로 모이는 방향이에요. 콘크리트는 누르는 힘에 강해요.",
      v=>beam({w:250,pull:v,force:82,crack:v},v?"인장":"압축",v?"금이 벌어져요":"서로 밀어요")),
    step("휘는 방향","받침이 바뀌면 어디가 늘까요?","자를 책상 끝에 눌러 고정하고 튀어나온 끝을 내리면 위가 늘어나요. 가로로 걸친 부재인 <b>보</b>의 주황 띠를 보세요.","받치는 방법",["양 끝 받침","왼쪽 고정"],
      v=>v?"자유로운 끝을 누르면 벽 가까이에서 위쪽이 당겨져요.":"가운데를 누르면 보 한가운데에서 아래쪽이 당겨져요.",
      v=>beam({band:1,high:v},v?"위쪽 당김":"위쪽 눌림",v?"아래쪽 눌림":"아래쪽 당김",80,v+1)),
    step("철근 놓기","당기는 띠에 철근을 놓아요","양 끝을 받친 보의 가운데를 눌러요. 파란 선은 길게 본 철근이고 오른쪽 점은 잘린 철근의 끝이에요.","철근 높이",["위","가운데","아래"],
      v=>["위는 눌려요. 아래에 금이 벌어지는 걸 잡기 어려워요.","가운데 높이는 길이 변화가 작아요. 더 내려 보세요.","아래가 늘어날 때 철근도 함께 늘며 당김을 맡아요."][v],
      v=>beam({band:1,n:3,level:100-v*34},"가운데 하중","주황 띠가 늘어나요",80,1)),
    step("단면적","철근 수를 늘려 봐요","지름 16 mm인 철근 한 가닥의 <b>단면적</b>은 π × 8² mm²예요. 1 mm²마다 100 N씩 당긴다고 해 봐요.","가닥 수",slider(1,5,1,"개",3),
      v=>"전체 넓이는 약 "+num(area(v))+" mm²예요. 힘은 약 <b>"+(area(v)/10).toFixed(1)+" kN</b>이에요.",
      v=>beam({w:125,d:226,h:165,n:v,level:42,rad:12},"지름 16 mm","합계 "+num(area(v))+" mm²"),
      "1 kN은 1,000 N이에요. 이 값은 주어진 조건에서 철근이 받는 힘이에요.",SIM),
    step("덮는 두께","철근 겉까지 재요","콘크리트 표면에서 가장 가까운 철근 겉까지의 거리를 <b>피복 두께</b>라고 해요. 노란 선의 길이를 바꿔 보세요.","밑면 피복",slider(10,60,5," mm",30),
      v=>"반지름이 10 mm라면 밑면에서 철근 중심까지는 "+(v+10)+" mm예요.",
      v=>beam({w:150,d:174,h:165,n:3,rad:10,level:v+10,measure:1},"밑면에서 재기","피복 "+v+" mm"),
      "환경과 철근 종류에 따라 필요한 두께가 달라요. 간격재로 철근을 받쳐 두면 부을 때 위치를 지킬 수 있어요.",SIM),
    step("힘 이어 주기","철근 끝이 빠지지 않게 해요","줄다리기 줄을 길게 쥐듯 철근도 콘크리트가 붙잡을 길이가 필요해요. 힘이 전해지게 끝을 잡는 일을 <b>정착</b>이라고 해요.","끝 모양",["짧게 끊기","겹쳐 잇기","갈고리"],
      v=>["묻힌 길이가 짧으면 힘을 충분히 전하기 전에 미끄러질 수 있어요.","두 철근 사이의 콘크리트를 거쳐 힘이 옮겨 가요.","끝을 구부리면 안쪽 콘크리트에 걸려 빠짐을 막는 데 도움이 돼요."][v],
      v=>beam({n:1,short:v===0,lap:v===1,hook:v===2,level:38},"길게 자른 면",["짧은 끝","두 줄이 겹친 곳","굽힌 끝"][v])),
    step("간격 점검","자갈이 지나갈 길이 있나요?","같은 수의 철근을 한곳에 몰거나 고르게 벌려 보세요. 오른쪽 단면에서 철근 사이를 살펴봐요.","배치",["한곳에 몰기","고르게 놓기"],
      v=>v?"틈이 생겼어요. 자갈 크기와 다짐 도구가 들어갈 자리도 확인해요.":"철근이 붙어 있어 그 사이로 반죽이 지나가기 어려워요.",
      v=>beam({w:115,d:230,h:156,n:5,tight:!v,rad:12},"단면에서 본 다섯 가닥",v?"틈이 있어요":"가운데에 몰렸어요"))
  ]);

  const cable={n:1,level:36,rad:6,anchor:1};
  const stress=t=>t>0?"당김 "+num1(t)+" MPa":t<0?"눌림 "+num1(-t)+" MPa":"눌림과 당김이 상쇄돼요";
  function prestressed(t,load,w=360){
    return beam({...cable,w,pull:t>0,force:Math.min(125,Math.abs(t)*21)},load?"가운데 하중":"미리 누르기",stress(t),load,1);
  }
  const pre=lesson("prestress","미리 당겨 두기","늘인 강철 줄이 오므라들려는 힘으로 보를 눌러 봐요.","프리스트레스 강선 긴장 정착 하중",[
    step("먼저 누르기","책 여러 권을 한꺼번에 들어요","나란히 세운 책을 양쪽에서 꽉 누르면 책 사이가 잘 벌어지지 않아요. 보에도 미리 눌림을 주는 <b>프리스트레스</b>를 쓸 수 있어요.","밑면에 줄 눌림",["없음","4 MPa"],
      v=>v?"밑면을 당기기 시작해도 먼저 눌림이 줄어요.":"미리 누르지 않으면 휠 때 밑면에 곧바로 당김이 생겨요.",
      v=>v?prestressed(-4,0):beam({},"하중을 싣기 전","밑면 눌림 없음",0,1)),
    step("줄 고정","줄은 원래 길이로 돌아가려 해요","굳은 보 속의 통로로 강철 줄인 <b>강선</b>을 넣어요. 한쪽을 잡고 반대쪽에서 당긴 뒤 고정해 봐요.","작업 순서",["줄 넣기","당기기","고정 후 놓기"],
      v=>["아직 줄을 늘리지 않았어요.","당기는 장치가 줄을 늘려요. 장치가 보 끝을 밀어요.","양 끝의 고정 장치가 줄의 힘을 보에 계속 전해요."][v],
      v=>{const a=beam({...cable,duct:1,anchor:v===2,force:v===2?90:0},"강선과 통로",["통로 속 강선","장치로 당겨요","양 끝을 고정했어요"][v]);
        if(v===1) a.W.push(arrow([[180,56,36],[278,56,36]]));return a;}),
    step("하중 싣기","밑면에 남은 힘을 읽어요","밑면을 4 MPa만큼 미리 눌렀어요. 위에 짐을 실어 휨으로 생기는 밑면 당김을 늘려 봐요.","휨에 따른 당김",slider(0,9,1," MPa",3),
      v=>(v===4?"눌림과 당김이 상쇄돼요.":stress(v-4)+"가 남아요.")+" "+(v>4?"당김이 남아도 바로 금이 간다고 단정할 수 없어요.":"아직 당김이 남지 않아요."),
      v=>prestressed(v-4,v*13),"금이 가기 전의 단순 계산이에요. 줄의 힘은 시간이 지나면서 줄어들 수 있어요.",SIM),
    step("받침 사이","같은 짐도 멀리 걸치면 달라요","같은 단면의 보 한가운데에 같은 짐을 올려요. 보 무게를 빼면 휨으로 생기는 밑면 당김은 받침 사이 거리에 비례해요.","받침 거리",slider(4,12,2," m",8),
      v=>"4 m에서 2 MPa라면 "+v+" m에서는 "+v/2+" MPa예요. 미리 4 MPa 누른 뒤에는 "+stress(v/2-4)+".",
      v=>prestressed(v/2-4,78,48+v*36),
      "미리 누르면 밑면에 당김이 생기기까지 더 길게 걸칠 수 있어요. 처짐과 보 무게도 따져야 해요.",SIM),
    step("당길 때","붓기 전일까요, 굳은 뒤일까요?","강선을 당기는 시점에 따라 보에 힘을 전달하는 길도 달라져요.","당기는 시점",["붓기 전","굳은 뒤"],
      v=>v?"통로 속 줄을 당겨 끝에 고정해요. 이 방법을 <b>포스트텐션</b>이라고 해요.":"받침대에 줄을 당겨 두고 부어요. 충분히 굳은 뒤 풀면 줄과 콘크리트가 붙은 면으로 힘이 전해져요.",
      v=>beam({...cable,anchor:v,duct:v},v?"끝에서 전달":"붙은 면에서 전달",v?"고정 장치":"콘크리트와 맞닿은 줄"),
      "먼저 당기는 방식을 프리텐션이라고 해요. 같은 모양을 여러 개 만드는 공장에서 쓰기 좋아요."),
    step("줄 보호","가는 줄 한 곳에 녹이 슬면요?","팽팽한 줄이 녹슬어 가늘어지면 같은 힘을 더 작은 넓이로 받아요. 통로를 채워 보호하는 방식을 살펴봐요.","통로 상태",["빈 곳에 물 유입","빈틈없이 채움"],
      v=>v?"시멘트 풀로 채우고 끝을 막아 물과 염분이 닿기 어렵게 해요.":"주황색 자리가 약해지면 줄이 끊어질 위험이 커져요.",
      v=>beam({...cable,duct:1,sealed:v,snap:!v},"강선 보호",v?"채운 통로":"손상 위험"),
      "줄 주변에 빈 곳이 남지 않았는지, 끝 덮개가 손상되지 않았는지 점검해요."),
    step("쓰이는 곳","가운데 받침을 줄이고 싶어요","다리 아래에는 배가 지날 길이, 넓은 방에는 기둥 없이 쓸 자리가 필요해요.","구조물",["다리","바닥판"],
      v=>v?"넓은 판에 여러 줄을 나눠 넣어 기둥 사이를 건너요.":"긴 보를 교각 위에 걸쳐 물길을 비워 둬요.",
      v=>{const a=beam({...cable,w:420,h:v?64:110,d:v?230:92,n:v?5:1},v?"넓은 바닥판":"다리의 보",v?"기둥 사이":"교각 사이",0,1);
        if(!v)a.B.push({...part("bar","river",0,0,{m:"teal",w:315,d:190,h:10}),z:-60});return a;})
  ]);

  // 특정 농도에 이른 깊이를 시간의 제곱근으로 어림해요.
  const depth=(t,k=5)=>k*Math.sqrt(t);
  function cover(o,text){
    const b=part("civil3Cover","skin",0,0,{depth:90,...o});
    return {B:[b],L:[pin("face",0,0,o.tap?310:208,text),under(b,"철근이 든 단면")],V:[[0,0,o.tap?300:190]]};
  }
  const corrosion=lesson("corrode","쇠가 녹슬면","물과 소금기가 철근까지 가는 길을 따라가요.","부식 염화물 피복 들뜸 보수 수명",[
    step("물길","가는 금도 물길이 돼요","비옷 솔기가 벌어지면 그 틈으로 물이 새죠. 콘크리트에 깊은 <b>균열</b>이 생겨도 물이 들어가기 쉬워요.","비 맞은 표면",["금이 없어요","깊은 금이 있어요"],
      v=>v?"파란 길을 따라 물이 철근 가까이까지 들어갈 수 있어요.":"눈에 보이는 금이 없어도 작은 틈을 따라 물이 천천히 스며들어요.",
      v=>cover({wet:16,split:v,blue:1},v?"금으로 스며들어요":"표면이 젖었어요"),
      "콘크리트 속은 보통 강한 알칼리성을 띠어 철근에 얇은 보호막이 생겨요. 물이 닿자마자 녹스는 건 아니에요."),
    step("부푸는 녹","속에서 바깥으로 밀어요","보호막이 깨진 곳에 물과 산소가 공급되면 녹이 생길 수 있어요. 녹은 원래 쇠보다 큰 자리를 차지해요.","녹이 번진 정도",["처음","부풀기","겉이 들뜨기"],
      v=>["녹이 생기기 전에는 녹이 미는 힘도 없어요.","붉은 녹이 둘레의 콘크리트를 밀어요.","철근을 따라 금이 길어지고 겉이 떨어질 수 있어요."][v],
      v=>cover({rust:v,split:v===2,loose:v===2},["깨끗한 철근","안쪽에서 밀어요","갈라진 피복"][v])),
    step("침투 깊이","소금기는 얼마나 들어갔을까요?","금이 없는 면에서 소금기 농도가 정한 값에 이른 깊이를 <b>5 × √지난 해 수</b> mm로 어림해요. 파란 띠가 그 깊이예요.","지난 시간",slider(0,64,1,"년",16),
      v=>"5 × √"+v+" = <b>"+num1(depth(v))+" mm</b>예요. "+(v<36?"피복 30 mm보다 얕아요.":"철근 겉까지 닿았거나 지났어요."),
      v=>cover({wet:depth(v)*3,depth:100},"피복 30 mm"),
      "시간이 네 배가 되면 깊이는 두 배가 돼요. 숫자 5는 연습용이고 녹의 두께를 뜻하지 않아요.",SIM),
    step("바닷가","소금기가 보호막을 깨뜨려요","바닷물의 소금에 든 <b>염화물</b>이 철근 주변에 충분히 쌓이면 보호막이 부분적으로 깨질 수 있어요.","노출 환경",["빗물","바닷물 튀는 곳"],
      v=>v?"물이 마른 뒤 소금기가 남아요. 젖고 마르기를 반복하면 쌓일 수 있어요.":"소금기가 적은 빗물만 닿으면 바닷물이 튀는 곳보다 염화물 공급이 적어요.",
      v=>cover({wet:24,salt:v},v?"남은 소금 알갱이":"빗물에 젖은 면"),
      "바다에서 멀어도 겨울에 눈을 녹이려고 뿌린 염화물이 물에 녹아 들어갈 수 있어요."),
    step("막는 방법","길을 늘리거나 입구를 막아요","비가 들이치는 벽에서 철근까지 가는 길을 바꿔 봐요.","보호 방법",["기본","피복 늘리기","표면 코팅"],
      v=>["물이 겉의 작은 틈으로 들어가요.","철근까지 지나야 할 콘크리트가 두꺼워져요.","표면에 막을 만들어 물이 들어오는 양을 줄여요."][v],
      v=>cover({depth:v===1?125:70,coat:v===2,wet:v===2?5:28},["기본 피복","더 깊은 철근","초록색 보호막"][v]),
      "두꺼워도 큰 금이 있으면 효과가 작아져요. 코팅이 벗겨진 곳도 살펴야 해요."),
    step("소리 점검","속이 뜨면 소리가 달라져요","빈 통과 찬 통의 소리가 다르듯 점검자가 표면을 가볍게 두드리면 들뜬 곳을 찾는 단서가 생겨요.","두드린 곳",["잘 붙은 곳","들뜬 곳"],
      v=>v?"텅 빈 듯 둔한 소리가 날 수 있어요. 주변과 다른 곳을 표시해요.":"비교적 맑고 단단한 소리가 날 수 있어요. 주변과 비교할 기준이에요.",
      v=>cover({tap:1,loose:v,rust:v},v?"텅텅":"톡톡"),
      "소리만으로 녹의 양은 알 수 없어요. 전문가가 떨어질 위험이 있는 곳의 접근을 막고 추가 조사해요."),
    step("고치는 순서","겉을 덮기 전에 속을 살펴요","물이 들어온 원인과 손상 범위를 조사한 뒤, 전문가가 손상된 부분을 고치는 예예요.","보수 단계",["걷어 내기","철근 처리","다시 채우기"],
      v=>["약해진 콘크리트를 걷어 내고 철근 뒤쪽까지 살펴요.","녹을 없애고 남은 철근의 굵기를 재요. 필요하면 보강해요.","보수재를 빈틈없이 채워 양생하고 물이 다시 들어오는지 점검해요."][v],
      v=>cover({open:v<2,rust:v===0?2:0,patch:v===2},["손상부 노출","철근 확인","보수재로 복원"][v])),
    step("예측의 한계","언제 다시 조사할까요?","피복 30 mm까지 소금기가 오는 때를 거꾸로 구해요. 깊이 식의 숫자를 바꾸면 예상 시점이 얼마나 달라질까요?","식의 숫자",["3","5","6"],
      v=>"깊이 30 mm에 이르는 때는 (30 ÷ "+[3,5,6][v]+")² = <b>"+(30/[3,5,6][v])**2+"년</b>이에요.",
      v=>{const t=(30/[3,5,6][v])**2;return compare([72,t*2],["기준 36년","예상 "+t+"년"]);},
      "이때가 구조물의 수명이 끝나는 날은 아니에요. 실제 농도와 균열을 다시 재서 예상과 점검 계획을 고쳐요.",SIM)
  ]);
  return [mix,rebar,pre,corrosion];
})();
