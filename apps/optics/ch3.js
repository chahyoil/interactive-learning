"use strict";

// 확대경으로 본 화소와 사진. 첫 줄이 사진의 위쪽이에요.
SIZE.optics3Panel=[174,18,134];
ART.optics3Panel=(w,d,h,o)=>{
  const {rows,gutter=0}=o, dy=(h-24)/rows.length;
  let s=cube(0,0,0,w,d,h,o.paper?MAT.white:MAT.navy)
    +onF(7,13,w-14,h-20,d,"#121926");
  rows.forEach((row,j)=>{
    const dx=(w-18)/row.length;
    row.forEach((color,i)=>{
      const gap=gutter?Math.min(gutter,dx*.24,dy*.24):-.18;
      s+=onF(9+i*dx,h-9-(j+1)*dy,dx-gap,dy-gap,d,color);
    });
  });
  if(!o.paper) s+=onF(w*.44,5,w*.12,3,d,"#81e1cd");
  return s;
};
SIZE.optics3Lamp=[86,86,108];
ART.optics3Lamp=(w,d,h,o)=>{
  const r=w*.45, a=w/2, b=d/2, m=[o.light,o.light,o.light];
  let s=cyl(a,b,0,r,9,MAT.navy)+cyl(a,b,9,r*.48,h*.37,MAT.steel);
  for(let i=0;i<3;i++) s+=cyl(a,b,13+i*8,r*.52,4,MAT.navy);
  return s+cyl(a,b,h*.39,r,h*.61,m)+disc(a,b,h,r*.73,o.light,NOL)
    +disc(a-r*.27,b,h,r*.22,"rgba(255,255,255,.54)",NOL);
};

const [COLORSEE,WHITEBAL,RAWPROC,HDRMAP]=(()=>{
  const byte=v=>Math.max(0,Math.min(255,Math.round(v)));
  const rgb=a=>"rgb("+a.map(byte).join(",")+")", gray=v=>rgb([v,v,v]);
  const solid=c=>[[c]], grid=(w,h,f)=>seq(h,j=>seq(w,i=>f(i,j)));
  const panel=(id,x,rows,w=174,h=134,gutter=0,paper=false)=>
    part("optics3Panel",id,x,0,{rows,w,h,gutter,paper});
  const lamp=(id,x,c)=>part("optics3Lamp",id,x,0,{light:c});
  const pair=(a,b,left,right,flow=true)=>({B:[a,b],L:[under(a,left),above(b,right,{dy:-b.w/4-20})],
    W:flow?[link(a,b,{flow:go2()})]:[]});
  const compare=(a,b,left,right,gap=0)=>pair(panel("in",-144,a,200,154,gap),panel("out",144,b,200,154,gap),left,right);
  const pick=(S,k,t,a)=>picks(t,k,a,S[k]);
  const slide=(S,k,t,min,max,step,u="",l=min,r=max)=>range(t,k,S[k],min,max,step,S[k]+u,l,r);
  const step=(n,h,b,controls,explain,hud,scene,r,legend=SIM)=>({
    n,h,k:controls?"직접 해보기":"개념",b:"<p>"+b+"</p>",r,legend,scene,
    c:controls?S=>ctl(controls(S))+"<p>"+explain(S)+"</p>":undefined,
    hud:S=>hud(S).map(([t,v],i)=>[t,v,i===0?1:0])
  });
  const lesson=(id,title,sub,key,defaults,steps,goals)=>({
    id,title,sub,key,legend:SIM,init:()=>({step:0,...defaults}),acts:{},
    goals,hud:S=>steps[S.step].hud(S),steps
  });

  // 빛과 색
  const waves=[450,530,580,650], names=["파랑","초록","노랑","빨강"];
  const colors=["#305aff","#25ce54","#ffdc00","#fa2820"];
  const mix=S=>[S.red,S.green,S.blue], read=a=>a.map(byte).join(" · ");
  const lamps=a=>{
    const lights=a.map((v,i)=>part("optics3Lamp","bulb"+i,-205,(1-i)*124,
      {light:rgb(a.map((_,j)=>i===j?v:0))}));
    const b=panel("out",138,solid(rgb(a)),190,166);
    return {B:[...lights,b],L:[under(b,"합친 빛")],W:lights.map((l,i)=>link(l,b,{at:-66,off:(1-i)*5,flow:a[i]?go2():null}))};
  };
  const hue=S=>"hsl("+S.hue+","+S.sat+"%,"+S.level+"%)";
  const wheel=["빨강","노랑","초록","청록","파랑","자홍"];
  const target=["#00ffff","#ff00ff","#ffff00"], want=["청록","자홍","노랑"];
  const chosen=S=>[S.rr,S.gg,S.bb].map(v=>255*v);
  const match=S=>chosen(S).every((v,i)=>v===(i===S.goal?0:255));
  // 같은 RGB를 sRGB 또는 선형 sRGB로 읽고, 두 결과를 sRGB 화면에 표시해요.
  const sample=[180,80,40];
  const displayColor=S=>S.space?sample.map(v=>byte(255*(1.055*(v/255)**(1/2.4)-.055))):sample;
  const color=lesson("colorsee","색은 무엇일까","빛을 섞어서 원하는 색을 만들어 봐요.","파장 RGB 감산 혼합 채도 색상 색 공간",
    {wave:1,red:255,green:0,blue:255,paint:0,hue:0,sat:90,level:50,space:0,goal:0,rr:1,gg:1,bb:0},[
    step("파장","물결 사이가 달라져요","잔물결의 마루에서 다음 마루까지가 <b>파장</b>이에요. 한 파장의 빛을 볼 때 파장에 따라 느끼는 색이 달라져요.",
      S=>pick(S,"wave","빛의 파장",waves.map(v=>v+" nm")),
      S=>"약 "+waves[S.wave]+" nm의 빛은 "+names[S.wave]+" 계열로 보여요. 1 nm는 10억 분의 1 m예요.",
      S=>[["보이는 색",names[S.wave]]],S=>{
        const a=lamp("light",-240,colors[S.wave]), b=panel("out",220,solid(colors[S.wave]),110,112);
        return {B:[a,b],L:[under(a,"한 가지 파장"),under(b,names[S.wave])],
          W:[{p:seq(161,i=>[-192+i*2.2,0,60+36*Math.sin(i*2.2*2*Math.PI/(waves[S.wave]/6))]),tone:"acc",over:1}]};
      },"화면 색은 실제 빛에 가까운 예시예요. 여러 파장이 섞여도 같은 색으로 보일 수 있어요.",EX),
    step("빛 섞기","세 조명을 따로 켜 봐요","무대에 비춘 빛은 겹친 만큼 더해져요. 빨강·초록·파랑의 세기를 차례로 적은 값이 <b>RGB</b>예요.",
      S=>["red","green","blue"].map((k,i)=>slide(S,k,["빨강","초록","파랑"][i],0,255,5,"","","")).join(""),
      S=>new Set(mix(S)).size===1?(S.red===0?"다 끄면 검정이에요.":S.red===255?"세 빛이 최대로 겹쳐 흰색이에요.":"세 값이 같아서 잿빛이에요."):"세 값 중 하나만 바꿔서 합친 색을 살펴보세요.",
      S=>[["RGB",read(mix(S))]],S=>lamps(mix(S))),
    step("물감과 빛","겹칠 때 무엇이 남을까요?","물감은 빛의 일부를 흡수해요. 투명한 청록 물감은 빨강을, 노랑 물감은 파랑을 잘 흡수한다고 해 봐요.",
      S=>pick(S,"paint","청록과 노랑을 겹치기",["조명","투명 물감"]),
      S=>S.paint?"흰 종이에서 두 물감을 거쳐 돌아오는 빛은 주로 초록이에요.":"청록빛과 노란빛에 초록이 함께 들어 있어요. 더하면 초록이 강한 연두빛이 돼요.",
      S=>[["방법",S.paint?"빛 흡수":"빛 더하기"]],S=>compare([["cyan","yellow"]],solid(S.paint?"#00ab00":rgb([128,255,128])),S.paint?"물감 두 겹":"조명 두 개","겹친 곳"),
      "빛의 세기는 반씩 더한 예시예요. 실제 물감은 재료에 따라 흡수하는 빛이 달라요.",EX),
    step("세 가지 축","같은 빨강도 달라 보여요","색의 종류가 <b>색상</b>, 선명한 정도가 <b>채도</b>예요. 여기서는 밝기를 낮추면 검정, 높이면 흰색에 가까워져요.",
      S=>slide(S,"hue","색상",0,300,60,"°","","")+slide(S,"sat","채도",0,100,10,"%","","")+slide(S,"level","밝기",0,100,5,"%","",""),
      S=>!S.level||S.level===100?"밝기가 끝에 닿으면 색상이 드러나지 않아요.":!S.sat?"채도가 0이면 색상을 돌려도 회색이에요.":"왼쪽은 같은 색상의 채도 100%, 밝기 50%예요.",
      S=>[["색상 설정",wheel[S.hue/60]]],S=>compare(solid("hsl("+S.hue+",100%,50%)"),solid(hue(S)),"기준색","조절한 색")),
    step("색 공간","숫자를 읽는 약속이 있어요","지도에 축척이 있듯 RGB에도 숫자를 실제 색으로 바꾸는 약속이 있어요. 이 약속을 담은 것이 <b>색 공간</b>이에요.",
      S=>pick(S,"space","180 · 80 · 40을 읽는 기준",["sRGB","선형 sRGB"]),
      S=>S.space?"숫자를 빛의 양에 비례한다고 보고 읽으니 더 밝게 보여요.":"양쪽 모두 사진에 흔히 쓰는 sRGB로 읽었어요. 두 색이 같아요.",
      S=>[["화면용 RGB",read(displayColor(S))]],S=>compare(solid(rgb(sample)),solid(rgb(displayColor(S))),"sRGB 기준","읽은 색"),
      "사진에 색 공간 정보를 붙여 두면 다른 기기에서도 숫자가 어떤 색을 뜻하는지 알 수 있어요."),
    step("눈과 화면","노랑을 만드는 두 가지 길","노란빛 하나와 빨강·초록을 섞은 빛은 파장 구성이 달라도 비슷한 노랑으로 보일 수 있어요. 눈의 세 가지 원뿔세포 이야기는 brain 앱에서 이어요.",
      null,null,()=>[["느끼는 색","노랑 계열"]],()=>compare(solid("#ffdf00"),[["red","lime"],["red","lime"]],"노란빛","화면 확대"),"화면의 작은 칸은 멀리서 보면 서로 구별하기 어려워져요.",EX),
    step("색 맞히기","견본과 같은 빛을 켜세요","견본에는 세 빛 중 두 가지만 들어 있어요. 뺄 빛을 찾아보세요.",
      S=>pick(S,"goal","견본",want)+GAP+'<div class="lb">켜 놓을 빛</div><div class="picks">'+["rr","gg","bb"].map((k,i)=>'<button type="button" data-set="'+k+'" data-val="'+(1-S[k])+'" aria-pressed="'+!!S[k]+'">'+["빨강","초록","파랑"][i]+"</button>").join("")+"</div>",
      S=>match(S)?"맞았어요! "+want[S.goal]+"에 필요한 두 빛이 켜졌어요.":"켜진 빛을 한 번 더 누르면 꺼져요.",
      S=>[["내 RGB",read(chosen(S))]],S=>compare(solid(target[S.goal]),solid(rgb(chosen(S))),"견본","내 색"))
  ],[["파장과 보이는 색",0],["빛과 물감 비교",2],["색의 세 가지 축",3],["견본 맞히기",6]]);

  // 기존 화면 레슨에 이어서
  const pixels=S=>[[255,0,0],[255,255,0],[255,255,255],[0,0,0]][S.pixel];
  const light=S=>(S.input/100)**[1,2.2][S.gamma];
  const preview=v=>gray(255*v**(1/2.2));
  more(KEEP["display"],{init:{pixel:1,input:50,gamma:1},goals:[["부화소와 감마",0]],steps:[
    step("부화소","한 칸을 더 확대해 봐요","줄무늬 화면의 화소 하나를 쪼개면 작은 빨강·초록·파랑 칸이 나와요. 이 작은 칸을 <b>부화소</b>라고 해요.",
      S=>pick(S,"pixel","가운데 화소",["빨강","노랑","흰색","검정"]),
      S=>"가운데 화소에서 켜진 부화소는 "+pixels(S).filter(Boolean).length+"개예요. 주변 화소는 그대로예요.",
      S=>[["가운데 RGB",read(pixels(S))]],S=>{
        const val=(i,j)=>i===1&&j===1?pixels(S):[70,110,165];
        return compare(grid(9,3,(i,j)=>rgb(val(Math.floor(i/3),j).map((v,k)=>k===i%3?v:0))),
          grid(3,3,(i,j)=>rgb(val(i,j))),"부화소 확대","화소 9개",2);
      },"화면 종류에 따라 작은 칸의 모양과 배열은 달라요."),
    step("감마","입력 절반이 빛 절반일까요?","화면 입력과 빛의 양을 잇는 곡선을 살펴봐요. 여기서는 입력 비율을 <b>감마</b> 값만큼 거듭제곱해요.",
      S=>slide(S,"input","입력",0,100,5,"%")+pick(S,"gamma","감마",["1","2.2"]),
      S=>"최대 빛의 "+(light(S)*100).toFixed(1)+"%가 나와요. "+(!S.input||S.input===100?"양 끝에서는 두 곡선이 만나요.":S.gamma?"중간 입력에서 빛이 더 적게 나와요.":"입력과 빛의 비율이 같아요."),
      S=>[["빛의 양",(100*light(S)).toFixed(1)+"%"]],S=>pair(part("monitor","curve",-152,0,{w:184,h:152,data:seq(21,i=>(i/20)**[1,2.2][S.gamma])}),
        panel("out",132,[[preview(S.input/100),preview(light(S))]],200,150),"입력과 빛","직선 / 선택값"),
      "그림은 감마 2.2 화면을 가정한 미리 보기예요. 실제 화면은 어두운 부분에서 다른 곡선을 쓰기도 해요.")
  ]});

  // 흰 종이의 선형 RGB를 기준으로 삼은 예시
  const cast=k=>[160+(5000-k)/50,160,160-(5000-k)/50];
  const correct=(a,k)=>a.map((v,i)=>v*160/cast(k)[i]);
  const paper=(id,x,a)=>panel(id,x,solid(rgb(a)),160,142,0,true);
  const whitePair=(k,f)=>pair(paper("orig",-138,cast(k)),paper("fixed",138,correct(cast(k),f)),"찍힌 종이","보정한 종이");
  const temp=S=>slide(S,"kelvin","조명",3000,7000,100," K","전구빛","푸른빛");
  const source=S=>[3000,5500][S.source];
  const neutral=S=>correct(cast(3000),S.balance);
  const auto=S=>S.subject?[200,160,120]:[160,160,160];
  const gains=S=>[200*S.mul/100,160,120*S.boost/100];
  const white=lesson("whitebal","흰색을 흰색으로","조명에 물든 흰 종이를 기준으로 사진의 색을 맞춰요.","색 온도 켈빈 화이트 밸런스 회색 카드",
    {kelvin:4000,source:0,balance:5000,side:0,subject:1,mood:1,mul:100,boost:100},[
    step("색 온도","빛에도 온도 눈금이 있어요","쇠를 달구면 붉게 빛나다가 더 뜨거워지면 흰빛에 가까워져요. 빛의 색을 이런 눈금에 견준 값이 <b>색 온도</b>예요.",
      temp,S=>"단위는 켈빈(K)이에요. 이 모형에서는 "+(S.kelvin===5000?"5000 K가 기준 흰빛이에요.":S.kelvin<5000?"낮은 쪽에 붉은 기가 돌아요.":"높은 쪽에 푸른 기가 돌아요."),
      S=>[["조명",S.kelvin+" K"]],S=>pair(lamp("bulb",-154,rgb(cast(S.kelvin).map(v=>v*1.25))),paper("orig",106,cast(S.kelvin)),"조명","흰 종이"),
      "조명에 적힌 K는 전구 표면을 만졌을 때의 온도를 뜻하지 않아요.",EX),
    step("두 조명","같은 종이를 옮겨 봐요","카메라 설정을 고정한 채 전구 아래와 햇빛 아래에서 찍어요. 흰 종이에 닿는 빛부터 달라요.",
      S=>pick(S,"source","촬영 장소",["전구 아래","한낮 야외"]),
      S=>"빨강과 파랑의 차이는 "+Math.abs(cast(source(S))[0]-cast(source(S))[2])+"예요. 초록은 160으로 고정했어요.",
      S=>[["예시",source(S)+" K"],["RGB",read(cast(source(S)))]],
      S=>pair(paper("orig",-146,cast(source(S))),part("monitor","values",130,0,{w:196,h:150,data:cast(source(S)).map(v=>v/255)}),"흰 종이","빨강 · 초록 · 파랑"),
      "햇빛은 때와 날씨에 따라 달라요. 이 레슨의 RGB는 차이를 키워 그린 예시예요.",EX),
    step("흰 종이","세 숫자를 같게 맞춰요","전구 아래에서 찍은 종이에 붉은 기가 돌아요. 흰 물체가 한쪽 색으로 치우치지 않게 하는 일을 <b>화이트 밸런스</b>라고 해요.",
      S=>slide(S,"balance","카메라 설정",2500,6500,100," K","차갑게","따뜻하게"),
      S=>S.balance===3000?"세 값이 160으로 같아졌어요. 밝기는 회색이어도 색이 치우치지 않아요.":S.balance>3000?"빨강이 더 커요. 설정을 낮춰 보세요.":"파랑이 더 커요. 설정을 높여 보세요.",
      S=>[["보정 뒤 RGB",read(neutral(S))]],S=>whitePair(3000,S.balance),
      "흰 부분이 너무 밝게 찍혀 값이 한계에 닿았다면 같은 빛 아래의 무채색 카드를 써 보세요."),
    step("섞인 조명","한 장에 두 빛이 들어와요","창가에는 햇빛이, 책상에는 전구빛이 닿아요. 두 곳에 놓은 흰 종이에 같은 보정을 해 볼까요?",
      S=>pick(S,"side","기준으로 삼을 곳",["책상","창가"]),
      S=>S.side?"창가를 맞추니 책상에 주황빛이 남아요.":"책상을 맞추니 창가가 푸르게 보여요.",
      S=>[["보정 기준",S.side?"5500 K":"3000 K"]],S=>pair(...[3000,5500].map((k,i)=>paper("zone"+i,i?130:-130,correct(cast(k),S.side?5500:3000))),"책상","창가",false),
      "조명 하나를 끄거나 사진에서 두 곳을 따로 골라 색을 맞출 수 있어요."),
    step("자동 맞춤","붉은 벽을 흰 벽으로 착각해요","사진의 평균색을 회색으로 만드는 간단한 <b>자동 맞춤</b>을 써 봐요. 조명은 흰빛이에요.",
      S=>pick(S,"subject","화면을 채운 물체",["회색 벽","붉은 벽"]),
      S=>S.subject?"벽 자체의 색까지 지웠어요. 같은 곳의 회색 카드를 기준으로 삼아 보세요.":"회색 벽은 원래 세 값이 같아 보정해도 그대로예요.",
      S=>[["평균 RGB",read(auto(S))]],S=>compare(solid(rgb(auto(S))),solid(rgb(auto(S).map(v=>v*(160/v)))),"원래 벽","자동 맞춤"),
      "실제 카메라는 얼굴이나 장면의 종류도 단서로 쓸 수 있어요.",EX),
    step("분위기","노을빛을 얼마나 남길까요?","노을 아래 흰 돛을 찍었어요. 색을 정확히 맞추면 그때 느꼈던 따뜻함이 줄어들 수도 있어요.",
      S=>pick(S,"mood","노을빛",["지우기","절반 남기기","그대로"]),
      S=>["돛에서 붉은 기가 빠졌어요.","돛에 살짝 따뜻한 빛이 남아요.","촬영할 때의 붉은 기를 살렸어요."][S.mood],
      S=>[["남긴 비율",S.mood*50+"%"]],S=>{
        const sail=t=>grid(16,10,(i,j)=>{const v=j>=8?65:j===7&&i>3&&i<13?34:j>0&&j<7&&i>=8-j&&i<=8?200:128;
          return rgb([v*(1+.25*t),v,v*(1-.25*t)]);});
        return compare(sail(1),sail(S.mood/2),"찍은 사진","내 선택");
      }),
    step("색 곱하기","각 색에 다른 수를 곱해요","종이가 200 · 160 · 120으로 찍혔어요. 초록은 그대로 두고 빨강과 파랑을 각각 160에 가깝게 바꿔 보세요.",
      S=>slide(S,"mul","빨강 배율",60,120,1,"%")+slide(S,"boost","파랑 배율",80,160,1,"%"),
      S=>gains(S).every(v=>byte(v)===160)?"맞았어요! 반올림한 세 값이 같아요.":"목표값을 찍힌 값으로 나눠요. 빨강은 160 ÷ 200 = 0.8배예요.",
      S=>[["결과 RGB",read(gains(S))]],S=>pair(paper("orig",-150,cast(3000)),paper("fixed",150,gains(S)),"보정 전","곱한 뒤"),
      "여기서는 빛의 양에 비례하는 값에 곱해요. 화면에 보일 색으로 바꾸기 전의 계산이에요.")
  ],[["켈빈 눈금 읽기",0],["종이로 색 맞추기",2],["자동 보정의 한계",4],["색마다 배율 정하기",6]]);

  // 센서의 작은 격자와 사진 처리
  const sensor=S=>grid(8,6,(i,j)=>{
    const channel=(i%2)+(j%2), v=(i<4?[.86,.5,.23]:[.23,.64,.89])[channel];
    return Math.round((2**S.bits-1)*v*(1-j*.075));
  });
  const mosaic=S=>sensor(S).map((row,j)=>row.map((v,i)=>
    rgb(seq(3,k=>k===i%2+j%2?v*255/(2**S.bits-1):0))));
  const fill=S=>grid(4,3,(i,j)=>{
    const a=sensor(S), x=2*i,y=2*j;
    return rgb([a[y][x],mean([a[y+1][x],a[y][x+1]]),a[y+1][x+1]].map(v=>255*v/(2**S.bits-1)));
  });
  const power=S=>[1.6,1,.55][S.curve];
  const mapLight=(v,S)=>byte(255*(v/255)**power(S));
  const rand=rng(73);
  const raw=grid(18,12,(i,j)=>{
    const sky=j<Math.min(8,3+Math.abs(i-5),4+Math.abs(i-14));
    const v=(i-13)**2+(j-2)**2<=2?222:sky?151:j>=9?94+(j%2)*19:i<6?42:70;
    return byte(v+55*(rand()-.5));
  });
  const blur=(a,i,j)=>mean([a[j][i],a[j][Math.max(i-1,0)],a[j][Math.min(i+1,a[0].length-1)],
    a[Math.max(j-1,0)][i],a[Math.min(j+1,a.length-1)][i]]);
  const filter=(a,k)=>a.map((row,j)=>row.map((v,i)=>byte(v+k*(v-blur(a,i,j)))));
  const image=a=>a.map(row=>row.map(gray));
  const processed=S=>filter(filter(raw,-S.smooth/100).map(row=>row.map(v=>mapLight(v,S))),S.sharp/100);
  const ratio=S=>[1,4,12][S.comp], size=S=>36000000/ratio(S);
  const curvePick=S=>pick(S,"curve","중간 밝기",["어둡게","그대로","밝게"]);
  const smoothSlide=S=>slide(S,"smooth","잡음 줄이기",0,100,10,"%","그대로","평균으로");
  const sharpSlide=S=>slide(S,"sharp","윤곽 강조",0,200,20,"%","그대로","강하게");
  const rawLesson=lesson("rawproc","센서 숫자가 사진 되기","빛을 센 숫자에서 저장할 사진까지 한 단계씩 바꿔 봐요.","RAW 색 보간 밝기 곡선 선명도 잡음 압축 JPEG",
    {bits:12,filled:0,curve:2,sharp:100,smooth:60,comp:1},[
    step("원본 숫자","빛을 담은 칸마다 눈금이 있어요","눈금이 촘촘한 자처럼 <b>RAW</b> 원본에는 빛의 양을 잘게 나눈 숫자가 담겨요. 여기서는 한 칸마다 한 색을 재요.",
      S=>pickN("한 칸의 기록","bits",[8,10,12],S.bits,"비트"),
      S=>"0부터 "+num(2**S.bits-1)+"까지 "+num(2**S.bits)+"가지예요. 같은 빛도 눈금에 따라 기록하는 숫자가 달라져요.",
      S=>[["왼쪽 위 빨강",num(sensor(S)[0][0])]],S=>pair(part("chip","sensor",-166,0,{w:118,d:118,h:36,m:"steel"}),panel("in",112,mosaic(S),228,176,3),"센서","측정값 확대"),
      "비트 수가 늘어도 센서에 빛이 더 들어오지는 않아요."),
    step("색 채우기","네 칸으로 한 색을 만들어요","네 칸을 한 묶음으로 읽어 봐요. 빨강과 파랑은 하나씩 쓰고 초록 두 값은 평균을 내요.",
      S=>pick(S,"filled","오른쪽 사진",["측정한 칸","네 칸씩 묶기"]),
      S=>S.filled?"48칸이 12개의 색 점으로 바뀌었어요. 색을 얻는 대신 작은 무늬를 잃었어요.":"왼쪽 위 두 줄에서 빨강 하나와 파랑 하나를 찾아보세요.",
      S=>[["오른쪽 격자",S.filled?"4 × 3":"8 × 6"]],S=>compare(mosaic(S),S.filled?fill(S):mosaic(S),"원본","결과",2),
      "보통은 주변 칸을 함께 보고 각 자리에서 빠진 색을 추정해요. 이 과정을 색 보간이라고 해요."),
    step("밝기 곡선","가운데 밝기만 움직여 봐요","어두운 산과 밝은 하늘이 있어요. <b>밝기 곡선</b>으로 검정과 흰색 양 끝은 두고 그 사이 값을 바꿔요.",
      curvePick,S=>"입력 128이 "+mapLight(128,S)+"로 바뀌어요. 그래프는 오른쪽일수록 입력이 크고 위로 갈수록 결과가 밝아요.",
      S=>[["중간값",mapLight(128,S)]],S=>pair(part("monitor","curve",-165,0,{w:166,h:142,data:seq(21,i=>(i/20)**power(S))}),
        panel("out",125,image(raw.map(row=>row.map(v=>mapLight(v,S)))),244,174),"밝기 곡선","산과 호수")),
    step("선명하게","경계의 차이를 키워요","밝은 쪽을 더 밝게, 어두운 쪽을 더 어둡게 만들면 윤곽이 또렷해져요. 주변 평균과의 차이를 원래 값에 더해요.",
      sharpSlide,S=>"하늘의 한 점이 "+raw[1][4]+"에서 "+filter(raw,S.sharp/100)[1][4]+"로 바뀌어요. 점무늬도 살펴보세요.",
      S=>[["강조",S.sharp+"%"]],S=>compare(image(raw),image(filter(raw,S.sharp/100)),"원본","윤곽 강조"),
      "초점이 빗나가 사라진 무늬까지 되살리는 방법은 아니에요."),
    step("잡음 줄이기","이웃한 점을 섞어 봐요","하늘에 모래알처럼 흩어진 <b>잡음</b>이 보여요. 자기 자신과 상하좌우의 평균을 원래 값과 섞어요.",
      smoothSlide,S=>"평균을 "+S.smooth+"% 섞었어요. 하늘의 얼룩과 호수의 가는 줄을 함께 비교해 보세요.",
      S=>[["평균 섞기",S.smooth+"%"]],S=>compare(image(raw.map(row=>row.slice(5,15))),image(filter(raw,-S.smooth/100).map(row=>row.slice(5,15))),"부분 확대","평균 섞기",1),
      "너무 많이 섞으면 작은 무늬까지 흐려져요. 신호에서 잡음을 거르는 원리는 signal 앱에서 이어요."),
    step("압축","저장할 공간을 계산해요","가로 4,000칸, 세로 3,000칸에 RGB를 한 칸당 3바이트로 담아요. <b>압축</b> 전에는 3,600만 바이트예요.",
      S=>pick(S,"comp","원래 용량의",["그대로","¼","1/12"]),
      S=>"36 MB ÷ "+ratio(S)+" = "+bytes(size(S))+"예요. 같은 사진 100장이면 "+bytes(size(S)*100)+"가 필요해요.",
      S=>[["한 장",bytes(size(S))]],S=>pair(part("bar","before",-130,0,{h:180,m:"steel"}),part("bar","after",130,0,{h:180/ratio(S),m:"acc",grow:1}),"36 MB",bytes(size(S))),
      "사진 정보는 뺀 계산이에요. JPEG처럼 일부 정보를 버리는 압축은 장면과 품질에 따라 용량이 달라져요."),
    step("현상 비교","내가 고른 설정을 함께 써요","잡음을 줄이고 밝기를 바꾼 뒤 윤곽을 살려요. 하늘은 매끈하고 산등성이는 또렷하게 만들어 보세요.",
      S=>curvePick(S)+smoothSlide(S)+sharpSlide(S),
      S=>S.sharp>S.smooth?"윤곽을 키우면서 남은 잡음도 커질 수 있어요.":"호수의 줄무늬가 흐려지면 평균을 덜 섞어 보세요.",
      S=>[["하늘 한 점",raw[1][4]+" → "+processed(S)[1][4]]],S=>compare(image(raw),image(processed(S)),"처리 전","처리 후"))
  ],[["빛을 숫자로 기록하기",0],["색과 밝기 복원",1],["윤곽과 잡음 비교",3],["저장 용량 계산",5],["내 설정으로 현상",6]]);

  // 창문 너머의 산, 창틀, 실내의 화분. 값은 가장 어두운 잎을 기준으로 한 빛의 양이에요.
  const windowScene=stops=>grid(18,12,(i,j)=>{
    if(i>6&&i<17&&j>0&&j<9){
      if(i===11||j===4) return 8;
      const peak=Math.min(8,5+Math.abs(i-9),3+Math.abs(i-14));
      return 2**(stops-(j>=peak?3:i>=14&&j===2?0:1));
    }
    if(j>=9&&i>=2&&i<=5) return j===9?4:2;
    if(i===4&&j>3&&j<9||j===5&&i===3||j===7&&i===5) return 1;
    if(j===4&&i===2||j===6&&i===6||j===3&&i===4) return 3;
    return j>=10?6:16;
  });
  const shot=(div,stops=12)=>windowScene(stops).map(row=>row.map(v=>gray(v<div?0:255*Math.sqrt(v/div/64))));
  const toneMap=(v,strength)=>255*((1-strength)*v/4096+strength*Math.log2(v)/12);
  const mapped=(strength=1)=>windowScene(12).map(row=>row.map(v=>gray(toneMap(v,strength))));
  const levels=["긴 노출","중간 노출","짧은 노출"], divs=[1,8,64];
  const selected=S=>[S.long,S.mid,S.short];
  const valid=(v,S)=>divs.some((d,i)=>selected(S)[i]&&v>=d&&v<=64*d);
  const retained=S=>seq(13,i=>2**i).filter(v=>valid(v,S)).length;
  const merged=S=>windowScene(12).map(row=>row.map(v=>valid(v,S)?gray(toneMap(v,1)):"#e66055"));
  const stack=S=>seq(3,i=>panel("shot"+i,(i-1)*205,shot(divs[i]),158,122));
  const edge=S=>[55,55,55,55-15*S.halo,190+15*S.halo,190,190,190];
  const hdr=lesson("hdr","어둠과 밝음을 함께","창밖의 산과 실내 화분을 한 사진에 담아 봐요.","HDR 다이내믹 레인지 노출 합성 톤 매핑 잔상",
    {stops:10,exposure:1,screen:6,press:65,halo:1,move:0,long:1,mid:0,short:0},[
    step("밝기 범위","두 배씩 몇 계단일까요?","밝기가 두 배가 될 때마다 한 계단씩 올라가요. 가장 어두운 잎부터 밝은 하늘까지의 차이를 <b>스톱</b>으로 세어 봐요.",
      S=>slide(S,"stops","장면의 차이",4,12,1,"스톱","흐린 날","눈부신 날"),
      S=>"잎의 밝기가 1이면 가장 밝은 곳은 2의 "+S.stops+"제곱인 "+num(2**S.stops)+"이에요. "+(S.stops>6?"64를 넘는 곳은 하얗게 잘려요.":"1에서 64 사이에 들어와요."),
      S=>[["밝기 비",num(2**S.stops)+"배"]],S=>pair(panel("in",-155,shot(1,S.stops),220,158),part("monitor","steps",150,0,{w:168,h:135,data:seq(13,i=>Math.min(i,S.stops)/12)}),"한 장의 한계","스톱 눈금"),
      "이 카메라는 1부터 64까지 구별한다고 정했어요. 실제 한계는 센서와 잡음에 따라 달라요."),
    step("노출 바꾸기","살리고 싶은 곳을 골라요","이번 장면은 12스톱 차이예요. 밝기를 다르게 찍어 쓸 만한 부분을 모으면 넓은 범위의 빛을 담는 <b>HDR</b> 사진을 만들 수 있어요.",
      S=>pick(S,"exposure","한 장 고르기",levels),
      S=>["어두운 화분이 보이지만 창밖은 하얗게 날아가요.","벽과 창틀을 볼 수 있지만 잎과 하늘은 범위를 벗어나요.","산과 하늘은 보이지만 실내가 검게 묻혀요."][S.exposure],
      S=>[["기록 범위",divs[S.exposure]+" ~ "+num(64*divs[S.exposure])]],S=>{
        const B=stack(S); return {B,L:B.map((b,i)=>i===S.exposure?above(b,levels[i],{dy:-62,tone:"sun"}):under(b,levels[i]))};
      }),
    step("화면 한계","기록한 빛을 다 보여 줄까요?","합친 사진에 1부터 4,096까지 남았어요. 가장 어두운 값을 고정하고 화면이 낼 수 있는 최대 밝기만 바꿔 봐요.",
      S=>slide(S,"screen","화면 범위",5,12,1,"스톱","좁게","넓게"),
      S=>S.screen===12?"이제 사진 범위가 들어와요.":"위쪽 "+(12-S.screen)+"스톱을 그대로 보내면 서로 다른 밝기가 같은 흰색으로 보여요.",
      S=>[["화면 최대",num(2**S.screen)]],S=>compare([seq(13,i=>gray(i*255/12))],[seq(13,i=>gray(Math.min(i,S.screen)*255/S.screen))],"기록한 눈금","화면 눈금",1),
      "한 줄에 1스톱씩 칸을 그렸어요. 화면의 실제 밝기 대신 서로 구별되는 눈금을 비교해요."),
    step("눌러 담기","밝은 쪽의 간격을 좁혀요","큰 수가 차지하는 자리를 줄여 어두운 곳에도 눈금을 나눠 줘요. 이런 밝기 변환을 <b>톤 매핑</b>이라고 해요.",
      S=>slide(S,"press","눌러 담기",0,100,5,"%","그대로","스톱마다 고르게"),
      S=>"밝기 16인 벽이 화면 값 "+byte(toneMap(16,S.press/100))+"이 돼요. 100%에서는 두 배가 될 때마다 같은 폭으로 올라가요.",
      S=>[["화면 눈금","0 ~ 255"]],S=>compare(mapped(0),mapped(S.press/100),"비율 그대로","눌러 담기")),
    step("빛 테두리","창틀에 흰 띠가 생겼어요","창틀 근처만 따로 밝기 차이를 키우면 원래 없던 테두리가 생겨요. 밝은 하늘과 어두운 창틀의 경계를 확대했어요.",
      S=>slide(S,"halo","경계 강조",0,3,1,"단계","끄기","강하게"),
      S=>S.halo?"하늘 가장자리가 "+15*S.halo+"만큼 더 밝아져요. 흰 띠가 거슬리면 강조를 줄여요.":"경계 양쪽의 띠가 사라졌어요.",
      S=>[["경계 차이",edge(S)[4]-edge(S)[3]]],S=>pair(panel("edge",-144,[edge(S).map(gray)],200,150),part("monitor","curve",135,0,{w:180,h:140,data:edge(S).map(v=>v/255)}),"창틀 / 하늘","자리별 밝기")),
    step("폰 카메라","움직인 물체는 어디에 둘까요?","폰은 연달아 찍은 사진의 배경을 맞춘 뒤 합치기도 해요. 두 사진 사이에 창밖의 공이 움직였어요.",
      S=>pick(S,"move","공이 있는 곳",["두 장 평균","한 장만 쓰기"]),
      S=>S.move?"첫 장의 공 하나만 남아요. 이 부분은 다른 장의 정보를 덜 쓰게 돼요.":"서로 다른 자리의 공이 반씩 비쳐 잔상이 생겨요.",
      S=>[["보이는 공",S.move?"1개":"2개"]],S=>{
        const a=grid(14,8,(i,j)=>j>5?"#507854":(i-3)**2+(j-3)**2<=2||( !S.move&&(i-10)**2+(j-3)**2<=2)?S.move?"#ff5420":"#cf997d":"#9ededa");
        return pair(part("phone","phone",-175,0,{w:76,h:144,icon:"clock"}),panel("out",91,a,264,166),"연속 촬영","합친 사진");
      },"카메라마다 달라요. 비슷한 노출로 여러 장을 찍고 잡음을 줄이는 방법도 있어요.",EX),
    step("직접 합치기","잎과 하늘을 함께 살려요","빨간 곳은 고른 사진에서 쓸 값이 없는 곳이에요. 1부터 4,096까지 두 배씩 커지는 눈금 13개를 덮어 보세요.",
      S=>'<div class="lb">합칠 사진을 켜거나 꺼요</div><div class="picks">'+["long","mid","short"].map((k,i)=>'<button type="button" data-set="'+k+'" data-val="'+(1-S[k])+'" aria-pressed="'+!!S[k]+'">'+levels[i]+'</button>').join("")+'</div>',
      S=>retained(S)===13?"성공이에요! 긴 노출의 위쪽 끝과 짧은 노출의 아래쪽 끝이 64에서 만나요.":!S.long?"잎의 밝기 1을 담을 사진을 추가해요.":"가장 밝은 4,096을 담을 사진이 필요해요.",
      S=>[["담은 눈금",retained(S)+" / 13"]],S=>{
        const B=chart(seq(13,i=>valid(2**i,S)?65:12),{x:-270,sp:18,w:14,d:35,tone:i=>valid(2**i,S)?"acc":"bad"});
        const b=panel("out",164,merged(S),232,172);
        return {B:[...B,b],L:[under(B[6],"밝기 눈금"),above(b,"합친 사진",{dy:-80})]};
      },"여기서는 경계값도 쓸 수 있다고 봐요. 실제 촬영에서는 노출 범위를 넉넉히 겹치기도 해요.")
  ],[["스톱으로 범위 재기",0],["여러 노출 비교",1],["화면에 눌러 담기",3],["잔상 살펴보기",5],["사진 직접 합치기",6]]);
  return [color,white,rawLesson,hdr];
})();
