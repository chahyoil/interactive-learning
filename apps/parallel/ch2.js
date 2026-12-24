"use strict";

// 레지스터와 캐시 줄의 칸. 회색은 쓰지 않는 자리예요.
ART.parallel2Strip=(w,d,h,o)=>{
  let s=cube(0,0,0,w,d,9,MAT.navy);
  const dx=(w-10)/o.cells.length;
  o.cells.forEach(([t,m],i)=>{
    const left=5+i*dx, tall=m==="steel"?5:h-9;
    s+=cube(left,5,9,dx-3,d-10,tall,MAT[m]);
    if(t!=="") s+=word(String(t),"T",left+(dx-3)/2,d/2,9+tall,Math.min(26,dx/(String(t).length*.72+0.4)),"#172338");
    s+=onF(left+2,2,dx-7,4,d,MAT[m][1]);
  });
  return s;
};
SIZE.parallel2Strip=[350,74,30];

const [SIMDBASE,SIMDLOOP,MEMBAND,CACHELINE,COHERE,FALSESHARE]=(()=>{
  const slide=(s,label,key,min,max,step=1,u="개")=>range(label,key,s[key],min,max,step,s[key]+u,min+u,max+u);
  const choose=(s,label,key,...opts)=>picks(label,key,opts,s[key]);
  const numbers=(s,label,key,opts,u)=>pickN(label,key,opts,s[key],u);
  const strip=(id,x,y,cells,w=350)=>part("parallel2Strip",id,x,y,{cells,w});
  const chip=(id,x,y,text,m="sun")=>part("chip",id,x,y,{text,m,fs:22});
  const slots=(n,k,f=i=>i+1)=>seq(n,i=>i<k?[f(i),"acc"]:["","steel"]);
  const wire=(a,b,n=1)=>link(a,b,n?{flow:go2(1.5,"sun",n)}:{});
  const lane=(cells,label,op,reverse=false)=>{
    const a=strip("reg",reverse?85:-85,0,cells), b=chip("cpu",reverse?-220:220,0,op);
    return {B:[a,b],L:[under(a,label),above(b,op,{dy:-62})],W:[reverse?wire(b,a):wire(a,b)]};
  };
  const pair=(a,b,la,lb)=>{const top=strip("src",0,-95,a),bot=strip("reg",0,95,b);
    return {B:[top,bot],L:[above(top,la,{dy:-120}),under(bot,lb)],W:[wire(top,bot,2)]};};
  const compare=(a,b,la,lb,unit,cap=Math.max(a,b,1))=>{
    const B=[a,b].map((v,i)=>part("bar","bar"+i,i?120:-120,0,{w:100,d:80,h:4+160*v/cap,m:i?"sun":"acc",grow:1}));
    return {B,L:[under(B[0],la),under(B[1],lb),...B.map((v,i)=>above(v,num1(i?b:a)+unit,{dy:-58}))],V:[[120,0,185],[-120,0,185]]};
  };
  // 조작과 풀이, 그림, 계기판이 같은 계산을 써요.
  const view=(controls,answer,scene,...stats)=>({html:ctl(controls)+"<p>"+answer+"</p>",scene,hud:stats.map(([k,v],i)=>[k,String(v),i])});
  const step=(n,h,b,show,r)=>({n,h,k:"직접 해보기",b:"<p>"+b+"</p>",c:s=>show(s).html,scene:s=>show(s).scene,hud:s=>show(s).hud,r});
  const lesson=(id,title,sub,key,defaults,steps,acts={})=>({id,title,sub,key,legend:SIM,init:()=>({step:0,...defaults}),acts,
    goals:steps.map(({n},i)=>[n,i]),steps,hud:s=>steps[s.step].hud(s)});
  const base=lesson("simd-basics","SIMD: 한 명령으로 여러 개","한꺼번에 더할 수 있는 값은 몇 개일까요?","레지스터 벡터 너비 마스크 나머지",{fill:2,width:128,sizeIndex:2,count:13,tail:10,mode:0,wait:4},[
    step("칸 채우기","도장 하나로 네 칸을 찍어요","여러 숫자에 똑같이 1을 더해 볼까요? 명령 하나로 여러 값을 나란히 계산하는 방식을 <b>SIMD</b>라고 해요.",s=>
      view(slide(s,"채울 칸","fill",1,4),"입력은 1부터 차례로 넣어요. 한 번에 <b>"+seq(s.fill,i=>i+2).join(", ")+"</b>이 나와요.",
        pair(slots(4,s.fill),slots(4,s.fill,i=>i+2),"입력","각 칸에 +1"),["활성 칸",s.fill+" / 4"],["덧셈 명령","1번"])),
    step("그릇 너비","넓은 그릇에 몇 개가 들까요?","코어 안에서 값을 잠깐 담는 자리가 <b>레지스터</b>예요. 값 하나가 32비트라면 너비를 32로 나눠 보세요.",s=>{
      const n=s.width/32;
      return view(numbers(s,"레지스터 너비","width",[64,128,256],"비트"),s.width+" ÷ 32 = <b>"+n+"칸</b>이에요.",lane(slots(n,n),s.width+"비트","32"),["한 명령",n+"개"]);}),
    step("값 크기","같은 너비를 잘게 나눠요","128비트에 작은 정수를 담아 봐요. 값 하나의 비트 수를 절반으로 줄이면 칸은 몇 배가 될까요?",s=>{
      const bits=8*2**s.sizeIndex,n=128/bits;
      return view(range("정수 하나","sizeIndex",s.sizeIndex,0,3,1,bits+"비트","8비트","64비트"),"128 ÷ "+bits+" = <b>"+n+"개</b>를 담아요.",lane(slots(n,n),n+"칸",bits+"b",true),["칸 수",n]);},"값이 들어갈 범위와 필요한 연산을 먼저 확인해요. 작은 칸에서는 큰 수를 더하다가 범위를 넘을 수 있어요."),
    step("묶음 세기","네 개씩 더하면 몇 번일까요?","배열의 각 값에 1을 더해요. 마지막 묶음이 덜 차도 명령 한 번을 써요. 막대 하나가 한 묶음이에요.",s=>{
      const n=Math.ceil(s.count/4),B=chart(seq(n,i=>Math.min(4,s.count-i*4)),{unit:34,sp:56,tone:i=>i===n-1?"sun":"acc"});
      return view(slide(s,"값 수","count",1,32),s.count+" ÷ 4를 올림하면 <b>"+n+"번</b>이에요.",{B,L:[above(B[n-1],"끝 묶음 "+((s.count-1)%4+1)+"개",{dy:-48})]},["명령",n+"번"],["빈 칸",4*n-s.count+"개"]);}),
    step("마지막 칸","남는 자리는 꺼 둬요","네 칸 중 실제 값이 있는 곳만 켜는 표시가 <b>마스크</b>예요. 배열 끝을 넘어선 값은 읽지도 쓰지도 않게 해요.",s=>{
      const k=(s.tail-1)%4+1;
      return view(slide(s,"배열 길이","tail",9,16),"끝 묶음에서 "+k+"칸을 켜고 <b>"+(4-k)+"칸</b>을 꺼요.",lane(slots(4,k,i=>s.tail-k+i+1),"끝 묶음","+1"),["사용 비율",pct(k/4)]);},"꺼진 칸을 읽지 않는 명령을 쓴 예예요. 그런 명령이 없으면 남은 값은 하나씩 처리할 수 있어요."),
    step("다른 마무리","남은 세 개를 따로 더할까요?","값 11개 중 8개는 네 칸씩 두 번에 끝내요. 나머지 세 개를 처리할 때 필요한 덧셈 명령을 비교해요.",s=>{
      const n=s.mode?3:1;
      return view(choose(s,"끝 처리","mode","마스크","하나씩"),"앞의 2번에 "+n+"번을 더해 총 <b>"+(2+n)+"번</b>이에요.",compare(2,n,"앞 8개","뒤 3개","번",3),["덧셈",2+n+"번"]);},"마스크를 준비하는 명령과 자료를 읽는 시간은 뺐어요."),
    step("실제 속도","네 칸이면 네 배 빠를까요?","값 16개를 하나씩 더하면 16박자, 네 개씩 더하면 4박자예요. 두 방식에 같은 준비 시간을 붙여 보세요.",s=>{
      const a=16+s.wait,b=4+s.wait;
      return view(slide(s,"준비 시간","wait",0,16,1,"박자"),a+" ÷ "+b+" = <b>"+num1(a/b)+"배</b>예요. 준비 시간은 줄지 않아요.",compare(a,b,"하나씩","네 개씩","박자",32),["속도 향상",num1(a/b)+"배"]);},"두 명령이 각각 한 박자 걸린다고 본 예예요. 실제 시간은 명령 종류와 메모리 속도에 따라 달라요.")
  ]);

  const loop=lesson("vectorize","반복문이 벡터가 되려면","어떤 반복을 한 묶음으로 바꿀 수 있을까요?","자동 벡터화 의존성 조건문 마스크 AoS SoA 정렬 간격",{wide:1,dep:0,cut:4,layout:0,start:0,stride:2,prep:3},[
    step("반복 묶기","같은 작업을 한 줄로 묶어요","쿠키 여덟 개에 설탕을 뿌리듯 각 값에 2를 곱해요. compiler 앱에서 본 컴파일러가 이런 반복을 묶는 일을 <b>자동 벡터화</b>라고 해요.",s=>{
      const n=s.wide?4:1;
      return view(choose(s,"한 번에","wide","한 개","네 개"),"8개를 "+n+"개씩 곱하면 <b>"+8/n+"번</b>이에요.",pair(slots(n,n),slots(n,n,i=>2*i+2),"첫 입력","두 배"),["곱셈 명령",8/n+"번"]);}),
    step("앞값 확인","옆 칸의 답을 기다리나요?","각 칸이 원래 입력만 읽으면 나란히 시작할 수 있어요. 방금 바꾼 앞 칸이 필요하면 <b>반복 간 의존성</b>이 있어요.",s=>
      view(choose(s,"왼쪽부터 새 값을 넣어요","dep","자기 값 + 2","앞의 새 값 × 2"),s.dep?"첫 칸 앞에 1을 둬요. 앞의 답이 필요해 그대로는 묶기 어려워요.":"다른 칸을 기다리지 않아 네 칸을 묶을 수 있어요.",pair(slots(4,4),slots(4,4,i=>s.dep?2**(i+1):i+3),"원래 값","새 값"),["바로 묶기",s.dep?"어려워요":"가능해요"])),
    step("조건 표시","기준보다 큰 칸만 켜요","조건문이 있어도 칸마다 참이면 1, 거짓이면 0을 적을 수 있어요. 이 마스크로 바꿀 칸을 골라요.",s=>{
      const v=[2,7,4,6],mask=v.map(x=>+(x>s.cut));
      return view(slide(s,"이 수보다 크면 켜기","cut",1,7,1,""),"마스크는 <b>"+mask.join(" ")+"</b>이에요. 같은 수는 꺼요.",pair(slots(4,4,i=>v[i]),mask.map(x=>[x,x?"sun":"steel"]),"비교할 값","마스크"),["켠 칸",mask.filter(Boolean).length+"개"]);}),
    step("배열 모양","가로 위치만 모아 읽어요","점 네 개의 가로 X와 세로 Y를 저장해요. 점마다 묶는 <b>구조체 배열</b>과 좌표별로 모으는 <b>배열 구조체</b>를 견줘요.",s=>
      view(choose(s,"저장 순서","layout","XY씩","X끼리"),s.layout?"X 네 개가 이어져 한 덩어리로 읽기 쉬워요.":"X 사이에 Y가 끼어 있어 골라내야 해요.",pair(seq(8,i=>(s.layout?i<4:i%2===0)?["X","sun"]:["Y","steel"]),slots(4,4,()=>"X"),"저장 순서","필요한 값"),["X 간격",s.layout?"1칸":"2칸"])),
    step("시작 위치","한 번에 읽을 때 경계를 넘나요?","16바이트 구역마다 선을 그어요. 4바이트 값 네 개를 구역 첫 주소에 맞춰 읽으면 <b>정렬</b>된 읽기예요.",s=>{
      const n=Math.ceil((s.start+16)/16);
      return view(slide(s,"첫 주소","start",0,16,4,"바이트"),s.start+"~"+(s.start+15)+"바이트가 "+n+"개 구역에 걸쳐요.",pair(...[0,16].map(j=>seq(4,i=>[j+4*i,j+4*i>=s.start&&j+4*i<s.start+16?"sun":"steel"])),"첫 구역","다음 구역"),["구역",n+"개"]);},"16바이트 경계를 넘는다고 꼭 느려지지는 않아요. 명령이 요구하는 정렬과 캐시 줄 경계도 살펴요."),
    step("건너뛰기","네 값을 얼마나 멀리서 읽나요?","첫 칸부터 일정한 간격으로 네 값을 골라요. 처음과 끝 사이에는 간격이 세 번 들어가요.",s=>{
      const n=3*s.stride+1;
      return view(slide(s,"간격","stride",1,4,1,"칸"),"처음부터 끝까지 "+n+"칸 중 <b>4칸</b>만 써요.",lane(seq(n,i=>i%s.stride?["","steel"]:[i,"sun"]),"칸 번호","×2"),["범위",4*n+"바이트"]);},"한 칸은 4바이트예요. 흩어진 값을 모으는 명령의 비용은 기계마다 달라요."),
    step("시간 비교","묶는 준비 시간도 더해요","반복 16번을 네 칸씩 묶어요. 하나씩 해도 한 번에 한 박자, 묶어도 한 박자라면 준비에 몇 박자까지 쓸 수 있을까요?",s=>{
      const t=4+s.prep;
      return view(slide(s,"묶는 준비","prep",0,16,1,"박자"),"4 + "+s.prep+" = "+t+"박자예요. "+(t<16?"묶는 쪽이 빨라요.":t===16?"두 시간이 같아요.":"하나씩 하는 쪽이 빨라요."),compare(16,t,"하나씩","묶어서","박자",20),["속도 향상",num1(16/t)+"배"]);})
  ]);
  const traffic=(n,t)=>{
    const ram=part("drawers","ram",-195,0,{open:1}),cpu=chip("cpu",195,0,"CPU");
    return {B:[ram,cpu],L:[under(ram,t),above(cpu,"계산",{dy:-60})],W:[wire(ram,cpu,n)]};
  };
  const limit=(a,b)=>a===b?"같아요":a>b?"계산":"메모리";
  const jobs=[["사진 복사",2,10],["색 보정",8,8],["빛 반사 계산",16,4]];
  const mem=lesson("memory-bound","계산이 빨라도 메모리가 느려요","숫자를 가져오는 시간과 계산 시간을 견줘요.","대역폭 병목 바이트 재사용 연산 강도",{size:4,rate:4,calc:6,factor:2,reuse:0,repeat:4,job:0,guess:1},[
    step("재료 무게","덧셈 한 번에 얼마를 읽나요?","요리 한 접시에 재료 두 가지가 필요하듯 덧셈에는 값 두 개가 필요해요. 결과를 쓰는 양은 빼고 입력만 세어 봐요.",s=>
      view(numbers(s,"값 하나","size",[2,4,8],"바이트"),"한 번에 2 × "+s.size+" = "+2*s.size+"바이트예요. 백만 번이면 <b>"+2*s.size+"MB</b>를 읽어요.",traffic(s.size,2*s.size+"바이트"),["덧셈당 입력",2*s.size+"B"]),"두 배열을 처음부터 한 번씩 읽어요. 여기서는 100만 바이트를 1MB로 세요."),
    step("길의 넓이","자료가 지나갈 시간을 구해요","1초에 옮길 수 있는 자료의 양을 <b>대역폭</b>이라고 해요. 24GB를 끊김 없이 옮길 때 걸리는 시간을 구해요.",s=>{
      const t=24/s.rate;
      return view(numbers(s,"초당 전송량","rate",[2,4,8,12],"GB"),"24GB ÷ "+s.rate+"GB/s = <b>"+t+"초</b>예요.",traffic(s.rate/2,"24GB"),["옮기는 시간",t+"초"]);},"작은 요청을 시작하고 첫 값이 오기까지 기다리는 시간은 따로 넣지 않았어요."),
    step("느린 쪽","두 일이 겹치면 누가 늦을까요?","계산과 자료 옮기기를 함께 시작해요. 두 일이 완전히 겹칠 수 있다면 더 오래 걸리는 쪽이 전체 시간을 정해요. 이곳이 <b>병목</b>이에요.",s=>
      view(slide(s,"계산 시간","calc",2,16,1,"초"),"전송은 8초예요. "+(s.calc===8?"둘이 함께 끝나요.":limit(s.calc,8)+" 쪽이 "+Math.abs(8-s.calc)+"초 더 걸려요."),compare(s.calc,8,"계산","전송","초",16),["전체",Math.max(s.calc,8)+"초"],["한계",limit(s.calc,8)])),
    step("벡터의 한계","계산만 줄이면 어디서 멈출까요?","원래 계산은 16초, 전송은 8초예요. 두 일이 겹칠 때 SIMD로 계산만 빠르게 해 보세요.",s=>{
      const c=16/s.factor,t=Math.max(c,8);
      return view(numbers(s,"계산 속도","factor",[1,2,4,8],"배"),"계산은 "+c+"초지만 전체는 "+t+"초예요. 전송 때문에 전체 속도는 최대 2배예요.",compare(c,8,"계산","전송","초",16),["전체 속도",16/t+"배"]);}),
    step("다시 쓰기","한 번 가져와 두 번 써요","8MB짜리 사진에서 밝기와 색을 따로 조사해요. 두 번 훑을 때 사진이 캐시에 남지 않는다면 한 번에 둘 다 조사해 볼까요?",s=>{
      const n=s.reuse?1:2;
      return view(choose(s,"사진 읽기","reuse","따로 훑기","한 번에"),"8MB × "+n+"번 = <b>"+8*n+"MB</b>예요. 조사할 항목은 그대로예요.",traffic(n,8*n+"MB"),["절약",16-8*n+"MB"]);}),
    step("한 값의 몫","읽은 값으로 몇 번 계산하나요?","4바이트를 읽고 그 값으로 여러 번 계산해요. 읽은 바이트당 계산 횟수를 여기서는 <b>연산 강도</b>로 볼게요.",s=>
      view(numbers(s,"한 값으로 계산","repeat",[1,2,4,8],"번"),s.repeat+" ÷ 4 = "+s.repeat/4+"번이에요. 값 하나를 오래 쓸수록 같은 양을 읽고 더 많이 계산해요.",lane(slots(s.repeat,s.repeat),"계산 "+s.repeat+"번","4B",true),["바이트당",s.repeat/4+"번"]),"실제 자료 이동량을 셀 때는 결과 쓰기도 포함할 수 있어요."),
    step("세 작업","먼저 줄일 시간을 찾아요","두 일이 완전히 겹치는 예예요. 그림의 계산과 전송 시간을 보고 어느 쪽이 전체 시간을 정하는지 골라요.",s=>{
      const [,a,b]=jobs[s.job],answer=limit(a,b);
      return view(choose(s,"작업","job",...jobs.map(j=>j[0]))+GAP+choose(s,"한계","guess","계산","메모리","같아요"),(["계산","메모리","같아요"][s.guess]===answer?"맞아요. ":"다시 견줘 봐요. ")+"계산 "+a+"초, 전송 "+b+"초예요.",compare(a,b,"계산","전송","초",16),["전체",Math.max(a,b)+"초"]);})
  ]);

  // 빈 캐시에서 시작해 가장 오래 쓰지 않은 줄부터 내보내요.
  const trace=(addresses,capacity)=>{
    const cache=[];
    return addresses.map(addr=>{
      const key=Math.floor(addr/64),pos=cache.indexOf(key);
      if(pos>=0) cache.splice(pos,1);
      cache.push(key);
      if(cache.length>capacity) cache.shift();
      return pos>=0;
    });
  };
  const history=hits=>{
    const count=hits.filter(Boolean).length;
    return [{B:chart(hits.map(v=>v?1:3),{sp:Math.min(48,580/hits.length),w:Math.min(38,480/hits.length),d:48,unit:35,tone:i=>hits[i]?"acc":"sun"}),L:[{id:"legend",x:0,y:0,z:245,dy:0,text:"높은 막대는 실패"}]},["적중",count+"번"],["실패",hits.length-count+"번"]];
  };
  const cache=lesson("cache-line","캐시 줄과 지역성","한 번 가져온 이웃 값을 다시 써 봐요.","공간 지역성 시간 지역성 적중률 작업 집합 행 열",{pos:2,skip:1,order:0,rate:90,work:3,again:1,block:1},[
    step("한 줄 보기","한 칸을 골라도 한 줄이 와요","책 한 권을 꺼낼 때 옆 책도 따라오는 셈이에요. 메모리에서 캐시로 가져오는 묶음을 <b>캐시 줄</b>이라고 해요. 여기선 64바이트예요.",s=>
      view(slide(s,"고른 칸 번호","pos",0,7,1,"번"),"8바이트씩 여덟 칸이에요. 고른 값은 줄 안의 "+8*s.pos+"~"+(8*s.pos+7)+"번 바이트에 있어요.",lane(seq(8,i=>[i,i===s.pos?"sun":"acc"]),"64바이트","CPU"),["요청","8바이트"],["첫 전송","64바이트"]),"캐시 줄 크기는 기계마다 달라요. 여기서는 첫 값이 줄의 시작에 맞춰져 있어요."),
    step("옆 칸 읽기","가까운 값을 읽으면 왜 유리할까요?","빈 캐시에서 8바이트 값 8개를 차례로 골라요. 필요한 줄이 있으면 <b>적중</b>, 없으면 <b>실패</b>예요.",s=>{
      const h=trace(seq(8,i=>8*i*s.skip),1);
      return view(numbers(s,"읽는 간격","skip",[1,2,4,8],"칸"),"서로 다른 줄을 "+h.filter(v=>!v).length+"개 읽어요. 이웃 칸을 함께 쓰는 성질이 <b>공간 지역성</b>이에요.",...history(h));}),
    step("행과 열","표를 어느 방향으로 훑을까요?","4행 8열 표를 행 순서로 저장했어요. 한 행이 한 줄이고 빈 캐시에는 두 줄만 들어가요. 32칸을 한 번씩 읽어 봐요.",s=>{
      const h=trace(seq(32,i=>s.order?(i%4)*64+Math.floor(i/4)*8:i*8),2);
      return view(choose(s,"먼저 훑을 방향","order","가로로 한 행씩","세로로 한 열씩"),s.order?"네 줄을 돌고 오면 앞서 읽은 줄이 밀려나요.":"행마다 첫 칸만 실패하고 나머지 일곱 칸은 맞아요.",...history(h));},"자리가 차면 가장 오래 쓰지 않은 줄을 내보내는 모형이에요."),
    step("평균 시간","가끔 긴 기다림을 더해요","적중하면 1박자, 실패하면 처음 확인하는 시간까지 합쳐 21박자예요. 100번 읽는 데 걸린 시간을 100으로 나눠요.",s=>{
      const a=s.rate,b=(100-a)*21;
      return view(slide(s,"적중률","rate",0,100,5,"%"),"("+a+" × 1 + "+(100-a)+" × 21) ÷ 100 = <b>"+num1((a+b)/100)+"박자</b>예요.",compare(a,b,"적중 합계","실패 합계","박자"),["한 번 평균",num1((a+b)/100)+"박자"]);}),
    step("작업 집합","다시 올 때까지 남아 있을까요?","계속 돌며 쓰는 자료를 <b>작업 집합</b>이라고 해요. 네 줄짜리 빈 캐시에서 각 줄의 첫 값만 두 바퀴 읽어요.",s=>{
      const h=trace(seq(2*s.work,i=>i%s.work*64),4);
      return view(slide(s,"한 바퀴 크기","work",1,8,1,"줄"),s.work<=4?"다 들어가서 두 번째 바퀴는 전부 적중해요.":"가장 오래 쓰지 않은 줄이 다음 차례 전에 밀려나요.",...history(h));}),
    step("다시 찾기","같은 줄을 빨리 다시 읽어요","방금 본 자료를 곧 다시 쓰는 성질이 <b>시간 지역성</b>이에요. 두 줄짜리 빈 캐시에서 A를 읽고 다른 줄을 거쳐 A로 돌아와요.",s=>{
      const h=trace([0,...seq(s.again,i=>64*(i+1)),0],2);
      return view(slide(s,"사이에 읽을 다른 줄","again",0,4,1,"줄"),h.at(-1)?"A가 남아서 마지막 읽기는 적중해요.":"A가 밀려나서 다시 가져와요.",...history(h));},"os 앱에서 본 메모리 계층에서 캐시는 코어 가까이에 자주 쓸 값을 두는 곳이에요."),
    step("조각 내기","작은 덩어리부터 끝내요","여덟 줄을 두 번씩 읽어요. 빈 캐시에 네 줄만 들어갈 때 한 덩어리를 두 번 읽고 다음으로 넘어가 보세요.",s=>{
      const a=[];
      for(let i=0;i<8;i+=s.block) for(let j=0;j<2;j++) for(let k=0;k<s.block;k++) a.push(64*(i+k));
      const h=trace(a,4);
      return view(numbers(s,"덩어리 크기","block",[1,2,4,8],"줄"),"실패할 때마다 64바이트를 가져와요. 총 <b>"+64*h.filter(v=>!v).length+"바이트</b>예요.",...history(h));})
  ]);
  const twins=(states,value,direction=0,withRam=false)=>{
    const B=[],L=[],W=[];
    const copies=states.map((state,i)=>{
      const cx=i?155:-155, name=i?"B":"A";
      const cpu=chip("cpu"+i,cx,-85,name),copy=part("chip","copy"+i,cx,65,{text:state,st:state==="I"?"off":"ok",m:state==="M"?"sun":state==="S"?"acc":"white",fs:32});
      B.push(cpu,copy);
      L.push(above(cpu,"코어 "+name,{dy:-60}),under(copy,state==="I"?"I · 무효":state+" · 값 "+value));
      W.push(link(cpu,copy));
      return copy;
    });
    if(withRam){
      const ram=part("drawers","ram",0,-190,{h:80});
      B.push(ram);
      W.push(...copies.map((c,i)=>link(ram,c,{turn:"y",flow:states[i]==="I"?null:go2()})));
    }else if(direction) W.push(wire(copies[direction>0?0:1],copies[direction>0?1:0],2));
    return {B,L,W};
  };
  const reset=s=>{s.states=["I","I"];s.value=0;s.msg="아직 두 캐시에 줄이 없어요.";s.dir=0;};
  const access=(s,i,write)=>{
    const j=1-i,other=s.states[j]!=="I",miss=s.states[i]==="I";
    s.dir=miss&&other?(i?-1:1):0;
    if(write){
      s.states[i]="M";s.states[j]="I";s.value++;
      s.msg=other?"상대 줄을 무효로 만들고 값을 올렸어요.":"혼자 줄을 쥐고 값을 올렸어요.";
    }else if(miss){
      if(other) s.states=["S","S"];
      else s.states[i]="E";
      s.msg=other?"최신 값을 두 코어가 함께 읽어요.":"처음 읽은 쪽만 깨끗한 복사본을 가져요.";
    }else s.msg="자기 캐시에서 바로 읽었어요.";
  };
  const command=(s,writing)=>{
    const column=name=>"<div>"+act("read"+name,name+" 읽기")+act("write"+name,name+" 쓰기")+"</div>";
    const buttons=writing
      ? '<div style="display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-bottom:9px">'+column("A")+column("B")+"</div>"
      : act("readA","A 읽기")+act("readB","B 읽기");
    return buttons+act("clear","초기화",1);
  };
  const coh=lesson("cache-coherence","코어마다 캐시가 있으면","같은 줄을 복사한 뒤 한쪽이 값을 바꾸면 어떻게 될까요?","캐시 일관성 MESI 공유 무효화 소유권",{both:0,edit:0,n:5,kind:1,cost:12,states:["I","I"],value:0,dir:0,msg:"두 줄이 비어 있어요."},[
    step("복사본","같은 쪽지를 두 책상에 놓아요","코어마다 가까운 캐시가 있어요. A가 값 7을 읽었어요. B도 같은 주소를 읽으면 어디에 복사본이 생길까요?",s=>
      view(choose(s,"읽은 코어","both","A만","A와 B"),s.both?"두 캐시에 값 7이 있어요. S는 함께 읽는 상태예요.":"A에만 복사본이 있어요. I는 쓸 수 없는 자리예요.",twins(s.both?["S","S"]:["E","I"],7,0,true),["복사본",1+s.both+"개"])),
    step("낡은 값","한쪽만 고치면 답이 갈려요","두 코어가 7을 복사했어요. 복사본을 맞추는 장치가 없다고 가정하고 A의 값을 바꿔 보세요.",s=>{
      const a=chip("cpu0",-140,0,String(7+s.edit)),b=chip("cpu1",140,0,"7",s.edit?"bad":"sun");
      return view(choose(s,"A의 동작","edit","읽기","1 더하기"),s.edit?"B는 아직 7을 봐요. 같은 주소의 값이 어긋났어요.":"아직 두 값이 같아요.",{B:[a,b],L:[under(a,"A의 값"),under(b,"B의 값")]},["A",7+s.edit],["B",7]);},"같은 주소에 대한 쓰기 순서를 코어들이 일관되게 보도록 하는 규칙이 캐시 일관성이에요."),
    step("읽기 상태","첫 읽기와 다음 읽기가 달라요","네 상태를 쓰는 <b>MESI</b> 모형이에요. I는 무효, E는 혼자 가진 깨끗한 줄, S는 함께 읽을 수 있는 줄이에요. A와 B로 읽어 보세요.",s=>
      view(command(s,false),s.msg,twins(s.states,s.value,s.dir),["A",s.states[0]],["B",s.states[1]])),
    step("쓰기 권한","쓰려면 다른 복사본을 꺼요","쓰면 값이 1 늘고 고친 줄을 혼자 가져요(<b>M</b>). A로 쓰고 B로 읽은 뒤 B로 써 보세요.",s=>
      view(command(s,true),s.msg,twins(s.states,s.value,s.dir),["최신 값",s.value],["A / B",s.states.join(" / ")]),"이 모형에서 상대가 M인 줄을 읽으면 메모리도 갱신되고 두 줄 모두 S가 돼요."),
    step("번갈아 쓰기","쓸 차례가 바뀔 때 줄이 옮겨요","A부터 한 번씩 번갈아 써요. 첫 쓰기는 빈 곳에서 시작해요. 그 뒤부터 쓰는 코어가 달라질 때마다 줄을 넘겨요.",s=>
      view(slide(s,"쓰기 횟수","n",1,12,1,"번"),"첫 쓰기를 빼면 <b>"+(s.n-1)+"번</b> 넘겨요. 그림은 마지막 동작이에요.",twins(s.n%2?["M","I"]:["I","M"],s.n,s.n===1?0:s.n%2?-1:1),["이동",s.n-1+"번"])),
    step("읽기와 쓰기","복사해 둔 뒤에 차이가 나요","처음에 둘 다 S이고 값은 0이에요. A부터 번갈아 여덟 번 접근할 때 줄의 쓰기 권한이 상대 코어로 넘어가는 횟수를 세요.",s=>
      view(choose(s,"접근 방식","kind","읽기만","쓰기만"),s.kind?"첫 쓰기로 B의 줄을 끈 뒤 일곱 번 넘겨요.":"각자 가진 줄을 읽어서 다시 받을 필요가 없어요.",twins(s.kind?["I","M"]:["S","S"],s.kind?8:0,s.kind),["권한 이동",s.kind?7:0])),
    step("통신 비용","건네는 시간이 쌓여요","A부터 아홉 번 번갈아 쓰면 여덟 번 넘겨요. 한 번 넘기는 시간을 바꿔서 통신에만 드는 시간을 구해요.",s=>
      view(slide(s,"편도 시간","cost",4,40,4,"ns"),"8 × "+s.cost+" = <b>"+8*s.cost+"ns</b>예요. 1ns는 10억분의 1초예요.",compare(s.cost,s.cost*8,"한 번","여덟 번","ns",320),["통신",8*s.cost+"ns"]),"통신이 겹치지 않는 예예요. 실제 비용은 코어 사이의 거리와 연결 방식에 따라 달라요.")
  ],{readA:s=>access(s,0,false),readB:s=>access(s,1,false),writeA:s=>access(s,0,true),writeB:s=>access(s,1,true),clear:reset});
  coh.enter=reset;
  const positions=(gap,offset=0)=>{
    const rows=[0,1].map(j=>strip("line"+j,0,j?88:-88,seq(8,i=>{
      const addr=j*64+i*8;
      return addr===offset?["A","acc"]:addr===offset+gap?["B","sun"]:["","steel"];
    }),394));
    return {B:rows,L:[above(rows[0],"0~63바이트",{dy:-138}),under(rows[1],"64~127바이트")]};
  };
  // A가 처음 소유하고 B, A 순서로 한 쌍씩 써요.
  const bounce=(gap,rounds,cost,offset=0)=>{
    const owners=new Map([[Math.floor(offset/64),"A"]]);
    let moves=0;
    for(let i=0;i<rounds;i++) for(const who of ["B","A"]){
      const key=Math.floor((offset+(who==="B"?gap:0))/64);
      if(owners.has(key)&&owners.get(key)!==who) moves++;
      owners.set(key,who);
    }
    return {moves,trips:moves/2,time:2*rounds+moves/2*cost};
  };
  const shuttle=(moving,n)=>{
    const a=chip("cpu0",-205,0,"A","acc"),b=chip("cpu1",205,0,"B");
    if(!moving) return {B:[a,b,strip("line0",-205,140,slots(4,1,()=>"A"),152),strip("line1",205,140,slots(4,1,()=>"B"),152)],L:[above(a,"A 전용",{dy:-62}),above(b,"B 전용",{dy:-62})]};
    const lineAB=strip("line0",0,130,[["A","acc"],["B","sun"],["","steel"],["","steel"]],200);
    return {B:[a,b,lineAB],L:[under(lineAB,"같은 줄")],W:[link(a,b,{off:-16,flow:go2(1.8,"acc",n)}),link(b,a,{off:16,flow:go2(1.8,"sun",n)})]};
  };
  const share=lesson("false-sharing","거짓 공유","각자 다른 숫자를 올리는데 왜 서로 기다릴까요?","캐시 줄 패딩 카운터 간격 코어별 합계",{gap:8,rounds:3,cost:12,off:0,index:1,review:0},[
    step("변수 놓기","다른 칸도 한 줄에 살아요","같은 종이에 각자 점수를 써요. 변수는 달라도 한 캐시 줄을 함께 고쳐서 생기는 간섭이 <b>거짓 공유</b>예요. A와 B는 각각 8바이트예요.",s=>
      view(slide(s,"B의 시작 주소","gap",8,120,8,"바이트"),"A는 0에서 시작해요. "+(s.gap<64?"두 값이 한 줄에 있어요.":"B가 다음 줄에 있어요."),positions(s.gap),["사용한 줄",s.gap<64?1:2]),"여기서 캐시 줄은 64바이트예요. 크기는 기계마다 달라요."),
    step("줄 왕복","B가 쓰고 A가 다시 써요","이번에는 A와 B를 8바이트 간격으로 붙여요. 처음에 A 코어가 줄을 쥐고 있어요. B로 갔다 A로 돌아오면 한 왕복이에요.",s=>{
      const v=bounce(8,s.rounds,12);
      return view(slide(s,"B와 A가 한 번씩 쓰는 쌍","rounds",1,8,1,"쌍"),"서로의 숫자를 건드리지 않아도 줄은 <b>"+v.moves+"번</b> 이동해요.",shuttle(true,s.rounds),["쓰기",s.rounds*2+"번"],["왕복",v.trips+"번"]);}),
    step("간격 실험","어디까지 띄우면 왕복이 멎나요?","A는 0에 두고 B를 옮겨요. 남겨 둔 빈자리가 <b>패딩</b>이에요. B와 A가 번갈아 네 쌍을 써요. 쓰기당 1박자, 왕복당 12박자예요.",s=>{
      const v=bounce(s.gap,4,12);
      return view(slide(s,"시작 주소 사이 간격","gap",8,120,8,"바이트"),"빈자리는 "+(s.gap-8)+"바이트예요. 8 + "+v.trips+" × 12 = <b>"+v.time+"박자</b>예요.",positions(s.gap),["왕복",v.trips+"번"],["전체",v.time+"박자"]);},"처음 줄을 채우는 비용은 뺐어요. 줄을 나누고도 더 띄우면 이 예에서는 공간만 더 써요."),
    step("시간 차이","왕복 때문에 얼마나 늦어질까요?","쓰기 여덟 번에 8박자가 들어요. 8바이트 간격과 64바이트 간격에서 왕복에 든 시간을 더해 봐요.",s=>{
      const a=bounce(8,4,s.cost),b=bounce(64,4,s.cost);
      return view(slide(s,"한 왕복","cost",2,24,2,"박자"),"4왕복 × "+s.cost+"박자만큼 차이가 나요. 줄을 나누면 <b>"+num1(a.time/b.time)+"배</b> 빨라져요.",compare(a.time,b.time,"같은 줄","다른 줄","박자",104),["차이",a.time-b.time+"박자"]);},"두 코어가 정확히 번갈아 쓰는 모형이에요. 한쪽이 연달아 쓰면 이동이 줄 수 있어요."),
    step("경계 찾기","가까워도 줄이 다를 수 있어요","간격은 8바이트로 고정해요. 이번에는 두 변수를 같이 옮겨요. 첫 줄 끝에 A를 놓아 보세요.",s=>{
      const v=bounce(8,4,12,s.off);
      return view(slide(s,"A의 시작 주소","off",0,56,8,"바이트"),"B는 "+(s.off+8)+"에서 시작해요. "+(v.trips?"아직 첫 줄에 있어요.":"바로 옆이지만 다음 줄이에요."),positions(8,s.off),["왕복",v.trips+"번"]);}),
    step("합계 배열","코어별 점수판의 함정을 찾아요","줄 시작에 맞춘 8바이트 합계 배열이에요. A는 0번 칸을 자주 고쳐요. B가 쓸 칸 중 줄이 다른 가장 가까운 곳을 찾아요.",s=>
      view(slide(s,"B의 칸 번호","index",1,15,1,"번"),s.index<8?"아직 같은 줄이라 자주 넘길 수 있어요.":s.index===8?"찾았어요. 8 × 8 = 64바이트예요.":"줄은 다르지만 8번 칸도 충분해요.",positions(s.index*8),["주소 차이",8*s.index+"B"]),"각 코어가 자기 합계를 따로 계산하고 끝에 한 번씩만 배열에 쓰는 방법도 있어요."),
    step("2장 정리","모을 때와 띄울 때를 가려요","한 코어가 함께 읽는 값과 두 코어가 각자 자주 쓰는 값은 놓는 방법이 달라요. 상황을 바꿔 보세요.",s=>{
      const scenes=[()=>lane(slots(4,4),"이웃한 값","×2"),()=>traffic(2,"입력 재사용"),()=>shuttle(false)];
      return view(choose(s,"상황","review","같은 계산","전송이 느림","거짓 공유"),["나란히 계산할 값을 모아 SIMD 칸을 채워요.","계산만 줄여도 전송은 남아요. 가져온 값을 다시 써요.","각자 자주 쓰는 값을 다른 캐시 줄에 놓아 왕복을 줄여요."][s.review],scenes[s.review](),["살필 곳",["벡터 칸","전송량","줄 경계"][s.review]]);})
  ]);
  return [base,loop,mem,cache,coh,share];
})();
