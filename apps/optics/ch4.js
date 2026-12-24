"use strict";

// 유리 실의 옆면을 잘라 빛이 튕기는 지점을 보여 줘요.
SIZE.optics4Fiber=[360,46,90];
ART.optics4Fiber=(w,d,h,{angle=80,outer=1.44,multi=false,power=1})=>{
  const mid=h/2, rise=Math.tan((90-angle)*Math.PI/180);
  let s=cube(0,0,0,w,d,h,MAT.steel)+onF(0,10,w,h-20,d,"#163655")
    +onR(0,10,d,h-20,w,"#256a91");
  const path=[[0,d,mid]];
  let x=0,z=mid,sign=1;
  while(x<w){
    const dx=Math.min(w-x,(sign>0?h-10-z:z-10)/rise);
    x+=dx; z+=sign*dx*rise;
    path.push([x,d,z]);
    if(x>=w-1e-6) break;
    const sin=1.46*Math.sin(angle*Math.PI/180)/outer;
    if(sin<1){
      const run=10*sin/Math.sqrt(1-sin*sin);
      path.push([x+run,d,h]);
      s+=line([[x+run,d,h],[x+run+22,d,h+10]],"#ffcc45",3);
      break;
    }
    z=sign>0?h-10:10; sign*=-1;
  }
  s+=line(path,"#ffcc45",2+4*power);
  if(multi) s+=line([[0,d,mid],[w,d,mid]],"#79f0ef",3);
  return s;
};

// 가대 위의 망원경과 별을 보는 창
SIZE.optics4Scope=[240,90,195];
ART.optics4Scope=(w,d,h,{mirror=false,diam=80})=>{
  const y=d/2,r=diam/2;
  const ring=(x,a,c)=>pg(seq(48,i=>[x,y+a*Math.cos(i*Math.PI/24),145+a*Math.sin(i*Math.PI/24)]),c);
  let s=cyl(120,y,0,44,7,MAT.steel)+cyl(120,y,7,10,110,MAT.navy)+cyl(120,y,90,21,18,MAT.teal);
  for(const [a,b,t,m] of [[0,38,14,"navy"],[38,64,21,"steel"],[64,213,r,"white"],[97,110,r+2,"navy"],[169,182,r+2,"navy"],[213,232,r+3,mirror?"violet":"teal"]]){
    s+=ring(a,t,MAT[m][0]);
    for(let i=0;i<24;i++){
      const pt=(x,j)=>[x,y+t*Math.cos((j-6)*Math.PI/24),145+t*Math.sin((j-6)*Math.PI/24)];
      s+=pg([pt(a,i),pt(b,i),pt(b,i+1),pt(a,i+1)],MAT[m][i<8?2:i<16?1:0],NOL);
    }
    s+=ring(b,t,MAT[m][2]);
  }
  return s+ring(232,r-3,"#142c49")+ring(233,r-8,mirror?"#8798bd":"#4098b3")
    +ring(234,mirror?r*.36:r*.16,mirror?"#24304a":"#98e9fe");
};

// 눈 단면에서 망막과 빛이 만나는 자리를 비교해요.
SIZE.optics4Eye=[300,48,180];
ART.optics4Eye=(w,d,h,{focus=270,lens=0,second})=>{
  const oval=(x,a,b,c)=>pg(seq(60,i=>[x+a*Math.cos(i*Math.PI/30),d,90+b*Math.sin(i*Math.PI/30)]),c);
  let s=oval(180,100,88,"#d0dbe9")+oval(180,90,80,"#f9fcff")
    +oval(102,15,52,"#78cdd7")+line(seq(17,i=>[180+90*Math.cos((i-8)/14),d,90+80*Math.sin((i-8)/14)]),"#db6055",5);
  if(lens>0) s+=oval(38,13,65,"#a6dafa");
  if(lens<0) s+=pg([1,-1].flatMap(k=>seq(21,i=>[38+k*(5+0.12*(i-10)**2),d,90+k*(i-10)*6])),"#a6dafa");
  for(const f of [focus,second].filter(Boolean)) for(const k of [-1,1]){
    const a=34-lens*9;
    s+=line([[0,d,90+k*34],[38,d,90+k*34],[102,d,90+k*a],[Math.max(270,f),d,90+k*a*(1-(Math.max(270,f)-102)/(f-102))]],f===focus?"#ed9900":"#8462c1",3);
  }
  return s+oval(focus,5,5,"#ffb31f");
};

const [FIBER,TELESCOPE,GLASSES,LIDAR_]=(()=>{
  const item=(art,id,x,o={})=>part(art,id,x,0,o);
  const screen=(text,x=215)=>item("monitor","view",x,{text});
  const chip=(icon,x=-215,m="sun")=>item("chip","source",x,{icon,m});
  function display(B,names,W=[]){
    return {B,L:names.map((t,i)=>(i%2?under:above)(B[i],t,i%2?{}:{dy:-30-B[i].w*.21})),W};
  }
  const chain=(B,names)=>display(B,names,B.slice(1).map((b,i)=>link(B[i],b,{flow:go2()})));
  const result=(note,label,value,scene)=>({note,hud:[[label,String(value),1]],scene});
  function step(n,h,b,r,label,options,draw,legend=EX){
    const slider=typeof options[0]==="number";
    const control=(v,key)=>slider?range(label,key,v,options[0],options[1],options[2],v+options[3],options[0]+options[3],options[1]+options[3]):picks(label,key,options,v);
    const read=S=>draw(S.choice);
    return {n,h,k:"직접 해보기",b:"<p>"+b+"</p>",r,legend,
      c:S=>ctl(control(S.choice,S.controlKey||"choice"))+"<p>"+read(S).note+"</p>",
      hud:S=>read(S).hud,scene:S=>read(S).scene,initial:slider?options[0]:0};
  }
  function lesson(id,title,sub,key,steps){
    return {id,title,sub,key,legend:SIM,init:()=>({step:0,choice:steps[0].initial}),
      enter:S=>{S.choice=steps[S.step].initial;},acts:{},
      goals:steps.flatMap((s,i)=>i%2?[]:[[s.n,i]]),hud:S=>steps[S.step].hud(S),steps};
  }
  const wave=(length,shift=0)=>seq(101,i=>.5+.38*Math.sin(i*2*Math.PI/length+shift));
  // 기존 레슨의 enter가 매번 초기화하는 n을 선택 번호로 써요.
  const extra=[
    step("파장과 색","마루 사이를 재 볼까요?","물결처럼 빛에도 마루가 있어요. 이웃한 마루 사이 거리를 <b>파장</b>이라고 해요. 같은 폭에 마루가 몇 개 들어갈까요?","nm는 10억 분의 1 m예요. 화면의 선은 빛의 진동을 펼쳐 그린 거예요.","공기 중 파장",["450 nm","530 nm","650 nm"],i=>{
      const v=[450,530,650][i],color=["파랑","초록","빨강"][i];
      return result("눈에 보이는 색은 "+color+" 계열이에요. 파장이 길수록 마루 사이가 벌어져요.","색",color,
        display([chip("bolt",-140,["acc","green","bad"][i]),item("monitor","wave",90,{w:230,data:wave(v/20)})],[color,"같은 거리"]));
    }),
    step("간섭성","두 물결의 박자가 맞을까요?","같은 빛을 둘로 나눠 다시 겹쳐요. 마루 사이의 어긋남이 일정하게 유지되는 성질을 <b>간섭성</b>이라고 해요.","레이저는 간섭성이 좋아요. 두 길의 길이 차를 조금 바꾸면 밝고 어두운 무늬가 움직여요.","같은 세기의 두 파동",["마루끼리","마루와 골"],i=>
      result(i?"두 진동이 이 자리에서 서로 지워져요.":"마루가 포개져 진동 폭이 두 배가 돼요.","겹친 자리",i?"어두움":"밝음",
        chain([wave(32),wave(32,i*Math.PI),wave(32).map(v=>i?.5:v)].map((data,j)=>item("monitor","wave"+j,(j-1)*195,{data:j<2?data.map(v=>.5+(v-.5)/2):data})),["첫째","둘째","합친 진동"]))),
    step("등급 표시","사용 전에 표시부터 읽어요","레이저 빛은 눈을 다치게 할 수 있어요. 밝기만으로 위험을 가늠하기 어려워요. 기기에 적힌 <b>안전 등급</b>을 살펴봐요.","바코드는 반사량을 읽고 절단기는 열을 내요. 쓰임이 같아도 덮개와 출력에 따라 등급이 달라져요.","제품 표시",["1등급","2등급","표시 없음"],i=>
      result(["정상 사용 조건에서 안전해요. 덮개를 열지 않아요.","보이는 빛이에요. 짧은 우발 노출과 달리 빔을 계속 보면 위험해요.","사용을 멈추고 관리 담당자에게 확인해요."][i],"먼저",["덮개 확인","직시 금지","사용 중지"][i],
        display([chip("shield",-120,i?"bad":"green"),screen(["Class 1","Class 2","?"][i],115)],["눈 보호","제품 표시"])))
  ];
  more(KEEP["laser"],{goals:[["파장과 간섭성",0],["안전 등급",2]],steps:extra.map(t=>{
    const adapt=f=>S=>f({choice:S.n,controlKey:"n"});
    return {...t,c:adapt(t.c),hud:adapt(t.hud),scene:adapt(t.scene)};
  })});


  const fiber=(o={},x=0)=>item("optics4Fiber","fiber",x,o);
  const limit=n=>Math.asin(n/1.46)*180/Math.PI;
  const fiberLesson=lesson("fiber","유리 실로 빛 보내기","가는 실 안에서 빛은 어떻게 길을 찾을까요?","전반사 코어 클래딩 한계각 손실 모드 내시경",[
    step("빛 가두기","벽을 스치면 안으로 튕겨요","당구공이 가장자리에서 튕기듯 빛도 경계에서 돌아와요. 굴절률이 큰 쪽에서 작은 쪽으로 갈 때 조건이 맞으면 <b>전반사</b>가 일어나요.","각도는 경계에 수직인 선에서 재요. 그림은 옆면을 잘라 펼친 모습이에요.","경계에 닿는 각",["60°","80°"],i=>
      result(i?"밖으로 나가는 광선 없이 안쪽으로 돌아와요.":"일부가 밖으로 나가요. 그림에는 빠져나간 빛만 그렸어요.","경계",i?"전반사":"일부 통과",display([fiber({angle:i?80:60})],["유리 실"]))),
    step("두 겹의 실","가운데와 겉을 다르게 만들어요","연필심처럼 가운데를 지나는 부분은 <b>코어</b>, 둘레는 <b>클래딩</b>이에요. 코어 굴절률을 1.46으로 두고 겉을 바꿔 봐요.","클래딩 바깥에는 긁힘과 습기를 막는 보호막도 있어요.","클래딩 굴절률",["1.44","1.46"],i=>
      result(i?"굴절률이 같아서 빛이 곧장 경계를 넘어요.":"겉의 굴절률이 더 작아 80°로 닿는 빛을 가둬요.","코어",1.46,display([fiber({outer:i?1.46:1.44}),screen(i?"1.46":"1.44",290)],["코어와 클래딩","겉의 굴절률"]))),
    step("한계각","몇 도부터 빛이 갇힐까요?","굴절한 빛이 경계를 따라가는 각이 <b>한계각</b>이에요. 그 각의 사인값은 겉 굴절률을 속 굴절률로 나눈 값이에요.","속이 1.46, 겉이 1.44인 예예요. 한계각보다 큰 각으로 닿아야 전반사해요.","입사각",[70,85,1,"°"],a=>{
      const t=limit(1.44);
      return result("1.44 ÷ 1.46에 해당하는 각은 약 "+t.toFixed(1)+"°예요. 지금은 "+(a>t?"전반사해요.":"일부가 빠져나가요."),"한계각",t.toFixed(1)+"°",display([fiber({angle:a})],[a+"° 입사"]));
    },SIM),
    step("거리와 손실","같은 거리마다 같은 비율로 줄어요","가는 길에 일부가 흡수되거나 흩어져요. 빛의 세기가 줄어든 정도를 <b>데시벨(dB)</b>로 나타내면 구간별 손실을 더할 수 있어요.","1 km마다 0.2 dB씩 줄어드는 예예요. 실제 손실은 파장과 연결 부위에 따라서도 달라져요.","길이",[5,100,5," km"],km=>{
      const loss=km*.2,p=10**(-loss/10);
      return result(km+" × 0.2 = "+loss+" dB만큼 줄어요. 남은 비율은 10의 −"+(loss/10).toFixed(1)+"제곱이에요.","남은 빛",(100*p).toFixed(1)+"%",display([fiber({power:p},-65),item("bar","power",210,{h:p*180+2,m:"sun"})],[km+" km","도착한 빛"]));
    },SIM),
    step("빛의 길","함께 떠나도 따로 도착해요","복도에서 곧장 걷는 길과 지그재그 길은 길이가 달라요. 광섬유에서 빛이 나아가는 파동의 모양을 <b>모드</b>라고 해요.","그림은 모드를 길로 빗댔어요. 한 모드에서도 파장에 따라 도착 시간이 달라질 수 있어요.","모드",["하나","여럿"],i=>
      result(i?"여러 모드의 도착 시간이 달라지면 짧은 신호가 퍼져요.":"모드 사이의 시간 차가 없어요.","도착 신호",i?"넓게":"좁게",display([fiber({multi:!!i,angle:74},-85),item("monitor","view",205,{data:i?[0,.3,.7,.8,.6,.3,0]:[0,0,0,1,0,0,0]})],["빛의 길","시간 순서"]))),
    step("신호 싣기","빛을 켰다 끄며 약속해요","손전등으로 암호를 보내듯 일정한 시간마다 빛을 켜면 1, 끄면 0으로 읽기로 해요. <b>수신기</b>는 빛을 전기 신호로 바꿔요.","신호를 만드는 법은 signal 앱에서, 여러 기기를 잇는 법은 net 앱에서 더 살펴봐요.","보낼 숫자",["101","011","110"],i=>{
      const bits=["101","011","110"][i];
      return result("왼쪽부터 "+bits.split("").map(v=>v==="1"?"켜기":"끄기").join(", ")+" 순서예요.","받은 값",bits,chain([item("monitor","pulse",-210,{data:[...bits].flatMap(v=>[+v,+v])}),fiber({w:170}),screen(bits)],["보내기","광섬유","읽기"]));
    }),
    step("내시경","실 한 올에 점 하나를 맡겨요","모자이크처럼 작은 점을 모아 그림을 만들어요. 일부 <b>내시경</b>은 광섬유 다발로 안쪽 모습을 전해요.","끝에 작은 카메라를 넣어 전기 신호로 영상을 보내는 내시경도 있어요.","다발 양끝의 배열",["같게","뒤섞기"],i=>
      result(i?"점의 자리가 바뀌어 모양이 흐트러져요.":"양끝에서 이웃 관계가 같아야 모양을 그대로 옮겨요.","영상",i?"뒤섞임":"유지",display([...seq(3,j=>({...fiber({w:230,d:23,h:42,angle:84},-60),id:"strand"+j,z:45*(2-j)})),item("monitor","view",195,i?{data:[0,1,.1,.7,0,.6]}:{icon:"star"})],["광섬유 다발"])))
  ]);

  const scope=(o={},x=-90)=>item("optics4Scope","scope",x,o);
  const sky=(blur=0,size=1,x=165)=>{
    const b=item("monitor","sky",x,{w:170,h:148});
    const dots=seq(1+blur*4,i=>({...WHEEL,id:"star"+i,x:x-5*size+Math.cos(i*4)*i*1.6,y:5,z:86-5*size+Math.sin(i*4)*i*1.6,w:10*size,d:2,h:10*size,tone:"sun thin"}));
    return [b,...dots];
  };
  const telescopeLesson=lesson("telescope","멀리 보기","빛을 모으는 입구와 눈에 대는 렌즈를 바꿔 봐요.","망원경 굴절 반사 배율 구경 대기 별 노출 우주 태양",[
    step("렌즈와 거울","별빛을 한데 모으는 두 방법","빗물을 받는 깔때기처럼 망원경은 멀리서 온 빛을 모아요. <b>굴절식</b>은 앞 렌즈로, <b>반사식</b>은 안쪽 오목 거울로 모아요.","그림의 반사식은 작은 거울로 빛을 다시 뒤쪽으로 보내는 형태예요.","망원경",["굴절식","반사식"],i=>
      result(i?"입구 가운데에 작은 거울이 보여요.":"입구를 덮은 볼록렌즈에서 빛이 꺾여요.","빛 모으기",i?"반사":"굴절",display([scope({mirror:!!i},0)],[i?"거울식":"렌즈식"]))),
    step("배율","눈에 대는 렌즈를 바꿔 봐요","앞의 대물렌즈가 만든 상을 뒤의 <b>접안렌즈</b>로 확대해요. 보이는 각도의 배율은 앞 초점 거리를 뒤 초점 거리로 나눈 값이에요.","앞은 600 mm로 고정했어요. 둥근 천체가 차지하는 지름을 비교해 보세요.","접안렌즈 초점 거리",[10,30,5," mm"],f=>
      result("600 ÷ "+f+" = "+600/f+"배예요. 뒤 초점 거리가 짧을수록 크게 보여요.","배율",600/f+"배",display([scope(),...sky(0,60/f)],["600 mm","보이는 크기"])),SIM),
    step("입구 지름","지름이 두 배면 빛은 네 배예요","망원경 입구의 지름을 <b>구경</b>이라고 해요. 같은 시간에 받는 별빛의 양은 입구 넓이에 따라 달라져요.","공기 흔들림과 렌즈 결함이 작다면 구경이 클수록 가까이 붙은 두 별도 잘 가려내요.","구경",[50,100,10," mm"],d=>{
      const a=(d/50)**2;
      return result("50 mm와 비교하면 ("+d+" ÷ 50)² = "+(+a.toFixed(2))+"배예요.","모은 빛",+a.toFixed(2)+"배",display([scope({diam:d}),item("bar","light",160,{h:40*a,m:"sun"})],[d+" mm","빛의 양"]));
    },SIM),
    step("공기 흔들림","별 하나가 번져 보여요","뜨거운 길 위 아지랑이처럼 <b>대기</b> 속 공기가 움직이면 별빛이 꺾이는 방향도 조금씩 바뀌어요.","짧게 찍은 사진에서 선명한 순간을 골라 겹치기도 해요.","공기 흔들림",["약함","강함"],i=>
      result(i?"한 별의 위치가 자꾸 바뀌어 사진에 넓게 퍼져요.":"빛이 좁은 곳에 모여요.","별상",i?"퍼짐":"또렷함",display([scope(),...sky(i*3)],["지상","별의 자취"]))),
    step("별 사진","오래 열면 별이 선을 그려요","지구가 돌면서 별이 움직이는 것처럼 보여요. 고정한 카메라로 <b>장시간 노출</b>을 하면 그 길이 사진에 남아요.","별을 따라 카메라를 돌리는 장치를 쓰면 오래 찍어도 별이 점에 가깝게 나와요.","노출 시간",[1,10,1," 분"],t=>
      result("1분에 비해 빛을 "+t+"배 받아요. 별이 움직인 거리도 그만큼 늘어요.","노출",t+"분",display([item("clock","time",-155),...sky(0,1,65).slice(0,1),...seq(t*3,j=>({...WHEEL,id:"track"+j,x:10+j*3,y:5,z:85+18*Math.sin(j/20),w:5,h:5,d:2,tone:"sun thin"}))],["고정 촬영","별의 자취"]))),
    step("우주에서","공기 밖에 망원경을 두면요?","창문 너머로 보던 풍경을 밖에서 보는 셈이에요. <b>우주 망원경</b>은 지구 대기에 잘 막히는 빛도 볼 수 있어요.","우주에서 어떤 빛으로 무엇을 관측하는지는 cosmos 앱에서 이어 봐요.","관측 위치",["지상","우주"],i=>
      result(i?"대기 흔들림은 피하지만 고장 나면 고치기 어려워요.":"기기를 손보기 쉽지만 구름이 별빛을 가릴 수 있어요.","대기 통과",i?"없음":"있음",display([item("globe","earth",-170),{...scope({},90),z:i?135:0}],["지구",i?"우주":"지상"]))),
    step("태양 주의","태양은 직접 보지 않아요","돋보기처럼 망원경도 햇빛을 모아요. <b>강한 햇빛은 눈을 다치게 해요.</b> 맨눈이나 망원경으로 태양을 직접 보지 않아요.","선글라스를 써도 위험해요. 망원경을 태양 쪽으로 향하지 않아요.","태양을 보고 싶다면",["공개 사진","선글라스"],i=>
      result(i?"위험해요. 선글라스는 모인 햇빛을 충분히 막지 못해요.":"천문대가 공개한 사진으로 흑점을 찾아봐요.","선택",i?"위험":"안전",display([chip("shield",-130,i?"bad":"green"),item("monitor","view",115,{icon:i?"x":"photo",c:i?LED.bad:LED.ok})],["눈 보호",i?"직시 금지":"사진 관찰"])))
  ]);

  const eye=(focus,lens=0,second,x=0)=>item("optics4Eye","eye",x,{focus,lens,second,w:335});
  const glassesLesson=lesson("glasses","안경과 눈","안경렌즈가 빛이 모이는 자리를 어떻게 바꿀까요?","근시 원시 난시 노안 디옵터 콘택트렌즈",[
    step("초점 위치","눈 안의 스크린에 맞춰요","영화관 스크린처럼 눈 뒤쪽 <b>망막</b>에 상이 맺혀야 또렷해요. 눈의 초점 조절을 풀고 먼 곳을 본다고 해요.","빨간 선이 망막이에요. 뒤쪽 초점은 빛이 계속 나아간다고 보고 그린 자리예요.","눈의 상태",["근시","정상","원시"],i=>{
      const pos=["망막 앞","망막 위","망막 뒤"][i];
      return result(["근시는 빛이 너무 일찍 모여요.","먼 곳이 또렷하게 보여요.","원시는 망막까지 와도 아직 덜 모여요."][i],"초점",pos,display([eye(215+55*i)],[pos]));
    }),
    step("도수 계산","초점 거리를 뒤집어 읽어요","빛을 모으거나 퍼뜨리는 힘을 <b>디옵터(D)</b>로 나타내요. 1을 m로 쓴 초점 거리로 나눠요. 오목렌즈는 음수, 볼록렌즈는 양수예요.","예시 렌즈의 도수예요. 그림은 근시와 원시에 각각 맞는 렌즈를 댄 모습이에요.","초점 거리",["−0.5 m","−0.25 m","+0.5 m","+1 m"],i=>{
      const f=[-.5,-.25,.5,1][i],v=(f>0?"+":"")+1/f+" D";
      return result("1 ÷ ("+f+") = "+v+"예요. "+(f<0?"빛을 퍼뜨려요.":"빛을 모아요."),"도수",v,display([eye(270,Math.sign(f),undefined,-75),screen(v,215)],[f<0?"오목렌즈":"볼록렌즈","도수"]));
    },SIM),
    step("난시","방향마다 다르게 모여요","공과 달리 럭비공은 방향마다 휜 정도가 달라요. 눈도 이렇게 방향에 따라 빛을 모으는 힘이 다르면 <b>난시</b>가 생겨요.","서로 다른 두 방향의 빛을 한 그림에 겹쳤어요. 난시용 렌즈는 방향과 도수를 함께 맞춰요.","방향별 보정",["전","후"],i=>
      result(i?"두 방향의 초점이 망막에 맞아요.":"노란빛과 보랏빛 선이 서로 다른 자리에서 만나요.","초점 위치",i?"일치":"다름",display([eye(i?270:225,0,i?undefined:306)],["두 방향의 초점"]))),
    step("노안","가까운 글씨가 흐려져요","카메라 초점을 바꾸듯 눈도 가까운 곳을 볼 때 빛을 더 모아요. 나이가 들며 이 조절 능력이 줄어드는 현상이 <b>노안</b>이에요.","근시인 사람에게도 노안이 올 수 있어요. 원시와 노안은 원인이 달라요.","가까운 글씨 보기",["조절 부족","읽기용 볼록렌즈"],i=>
      result(i?"렌즈가 빛을 미리 모아 눈이 할 일을 덜어 줘요.":"초점이 망막 뒤로 밀려 글자 가장자리가 퍼져요.","초점",i?"망막 위":"망막 뒤",display([item("doc","book",-235),eye(i?270:315,i,undefined,60)],["글씨","가까이 보기"]))),
    step("교정 방법","빛이 꺾이는 곳이 달라요","창문에 붙이는 필름처럼 <b>콘택트렌즈</b>는 눈 표면에 얹어요. 각막의 모양을 바꾸는 시력 교정 수술도 있어요.","콘택트렌즈 착용과 수술은 안과에서 눈 상태를 검사한 뒤 전문의와 상의해요.","방법",["콘택트렌즈","각막 수술"],i=>
      result(i?"각막 자체의 굽은 정도를 바꿔요.":"각막 앞에 얇은 렌즈를 덧대요.","바뀌는 곳",i?"각막":"각막 앞",display([chip(i?"eye":"search",-140),item("monitor","view",100,{icon:"eye",c:i?LED.busy:"#78cdd7"})],["안과 검사",i?"각막 모양":"렌즈 맞춤"]))),
    step("안경 고르기","근시의 초점을 뒤로 옮겨요","먼 곳을 볼 때 초점이 망막 앞에 있어요. 안경테에 어떤 렌즈를 끼우면 빛이 조금 늦게 모일까요?","그림은 렌즈 종류를 고르는 연습이에요. 실제 안경은 양쪽 눈을 각각 검사해 맞춰요.","안경렌즈",["없음","오목","볼록"],i=>
      result(["아직 초점이 앞에 있어요.","맞아요. 빛이 조금 퍼져 들어와 망막에서 만나요.","더 일찍 모여서 망막에서 멀어졌어요."][i],"초점",i===1?"망막 위":"망막 앞",display([eye([220,270,190][i],[0,-1,1][i])],["근시 교정"]))),
    step("눈과 카메라","상이 맺히는 곳을 찾아요","카메라의 <b>센서</b>처럼 망막은 빛을 받아 신호로 바꿔요. 가까운 물체에 초점을 맞추는 방법은 조금 달라요.","눈이 받은 신호로 사물을 알아보는 과정은 brain 앱에서 살펴봐요.","초점 맞추기",["눈","카메라"],i=>
      result(i?"많은 카메라가 렌즈 일부를 앞뒤로 움직여요.":"눈은 수정체의 두께를 바꿔요.","빛 받는 곳",i?"센서":"망막",i?chain([chip("search",-120),item("chip","sensor",110,{m:"teal",icon:"photo"})],["렌즈","센서"]):display([eye(270)],["수정체와 망막"])))
  ]);

  function echo(x,weak=false){
    const a=chip("bolt",-225),b=item("tower","wall",x);
    return display([a,b],["라이다","물체"],[link(a,b,{off:-20,flow:go2(1,"sun",1)}),link(a,b,{off:20,back:true,flow:go2(1,"acc",1),tone:weak?"mute":"acc"})]);
  }
  function cloud(n){
    const B=[chip("search",-180)];
    for(let j=0;j<n;j++) for(let k=0;k<n;k++){
      const u=j/(n-1),v=k/(n-1);
      B.push({...CYL,id:"dot"+j+"_"+k,x:80+35*Math.sin(u*Math.PI),y:180*u-90,z:150*v,w:8,d:8,h:7,tone:"acc thin"});
    }
    return display(B,["여러 방향으로 측정"]);
  }
  const lidarLesson=lesson("lidar","빛으로 거리 재기","되돌아온 빛으로 주변의 모양을 그려요.","라이다 왕복 시간 점 구름 자동차 안개 거리 센서",[
    step("왕복 시간","빛의 메아리를 기다려요","산에서 메아리가 돌아오듯 빛도 물체에 맞고 돌아와요. <b>라이다</b>는 이 시간을 재서 거리를 알아낼 수 있어요.","1 ns는 10억 분의 1초예요. 공기 중 빛의 속도를 1 ns에 약 0.3 m로 잡았어요.","왕복 시간",[20,200,10," ns"],t=>
      result("갔다 온 길은 약 "+num1(t*.3)+" m예요. 반으로 나누면 물체까지 약 "+num1(t*.15)+" m예요.","편도 거리",num1(t*.15)+" m",{...echo(-30+t*1.5),V:[[300,0,140]]}),SIM),
    step("점 구름","점이 모여 곡면이 보여요","연필로 점을 찍듯 방향과 거리를 한 쌍씩 기록해요. 공간에 찍힌 점의 모음을 <b>점 구름</b>이라고 해요.","같은 면을 더 촘촘히 훑으면 작은 굴곡을 찾기 쉬워져요. 처리할 점도 늘어요.","가로와 세로 측정 수",[3,12,1,"개"],n=>
      result(n+"줄에 "+n+"개씩 찍어 "+n*n+"개의 위치를 얻었어요.","측정점",n*n+"개",cloud(n)),SIM),
    step("차와 폰","거리로 무엇을 알아낼까요?","줄자 없이도 주변 물체의 위치를 알 수 있어요. 자동차와 일부 휴대폰은 이렇게 얻은 <b>깊이 정보</b>를 써요.","기기에 따라 빛을 보내는 방식과 잴 수 있는 거리 범위가 달라요.","쓰는 곳",["자동차","휴대폰"],i=>
      result(i?"방의 바닥까지 거리를 재서 가상 가구를 올려놓아요.":"앞 물체까지 거리가 어떻게 바뀌는지 살펴요.","대상",i?"방 바닥":"앞 물체",i?chain([item("phone","phone",-125,{list:3}),item("pad","floor",100)],["휴대폰","바닥"]):echo(190))),
    step("출력과 눈","눈에 안 보여도 빛이 나와요","일부 라이다는 눈에 보이지 않는 <b>적외선</b>을 써요. 빛의 세기와 비추는 시간에 따라 눈에 해로울 수 있어요.","출력을 임의로 높이거나 보호 덮개를 열지 않아요. 작동 중인 창을 들여다보지 않아요.","센서 상태",["정상","덮개 파손"],i=>
      result(i?"사용을 멈추고 점검을 맡겨요.":"안전 등급과 설명서에 적힌 조건을 지켜요.","대응",i?"사용 중지":"설명서 확인",display([chip("shield",-110,i?"bad":"green"),item("monitor","view",105,{icon:i?"x":"check",c:i?LED.bad:LED.ok})],["안전 등급","덮개"]))),
    step("비와 안개","물방울에서도 빛이 돌아와요","안개 속 가로등이 뿌옇게 보이는 건 빛이 여러 방향으로 흩어져서예요. 이 <b>산란</b>은 거리 측정도 방해해요.","비가 올 때도 빗방울이 빛을 흩뜨려요. 돌아온 빛이 약하면 물체를 놓칠 수 있어요.","날씨",["맑음","안개"],i=>{
      const scene=echo(210,!!i);
      if(i) scene.B.push(...seq(26,j=>({...CYL,id:"mist"+j,x:-115+j*9,y:35*Math.sin(j*7),z:45+42*Math.cos(j*3),w:13,d:13,h:7,tone:"thin"})));
      return result(i?"가까운 물방울에서 먼저 돌아온 빛을 물체로 잘못 읽을 수 있어요.":"물체에서 돌아온 빛을 구별하기 쉬워요.","방해",i?"많음":"적음",scene);
    }),
    step("사진과 거리","같은 장면에 다른 정보가 있어요","사진은 표면의 색과 무늬를 담아요. 라이다의 <b>거리 지도</b>는 어느 부분이 더 가까운지 알려 줘요.","사진과 거리 지도를 같은 위치에 맞춰 겹치면 물체의 생김새와 위치를 함께 알 수 있어요.","기록 방식",["컬러 사진","거리 측정"],i=>
      result(i?"점의 위치만으로는 표면의 색을 알기 어려워요.":"사진 한 장만으로 실제 거리를 바로 읽기는 어려워요.","주요 정보",i?"거리":"색과 무늬",i?cloud(7):display([item("monitor","view",0,{icon:"photo",w:210,h:170})],["컬러 사진"]))),
    step("센서 고르기","표지판까지 몇 m일까요?","로봇이 표지판 앞에 멈춰야 해요. 글자도 읽고 표지판까지 거리도 직접 재려면 어떤 장비를 달까요?","빛이 잘 돌아오지 않는 표면도 있어요. 여러 센서의 측정값이 맞는지 확인해요.","로봇의 장비",["카메라","라이다","둘 다"],i=>
      result(["글자는 읽지만 거리 측정이 빠졌어요.","거리는 재지만 인쇄된 글자를 읽을 사진이 필요해요.","사진에서 글자를 읽고 빛의 왕복 시간으로 거리를 재요."][i],"해결한 일",[1,1,2][i]+"개",chain([chip(i===0?"photo":i===1?"search":"link",-155),screen(["정지","3 m","정지 3 m"][i],105)],["센서","확인한 정보"])))
  ]);
  return [fiberLesson,telescopeLesson,glassesLesson,lidarLesson];
})();
