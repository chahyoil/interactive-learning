"use strict";
const [DEEPCNN,DETECT,SEQ,SPEECH,VIT]=(()=>{
  const gold="#ffcb39", red="#ed4754", ink="#183451", mint="#12a682";
  // 여덟 칸 사진 속 집. 지붕 양 끝 두 칸은 하늘이에요.
  const house=(i,j)=>i>=2&&i<6&&j>=2&&j<6&&(j>2||i===3||i===4);
  const rgb=(i,j)=>house(i,j)?j<4?[235,64,45]:i===4?[101,65,48]:[255,212,121]:j>=6?[56,171,94]:[119,195,245];
  SIZE.dl3Photo=[264,264,12];
  ART.dl3Photo=(w,d,h,o)=>{
    const pad=o.border||0,n=o.cols||8+2*pad, u=w/n,v=d/n;
    let s=cube(0,0,0,w,d,h,MAT.navy);
    for(let b=0;b<n;b++)for(let a=0;a<n;a++){
      const i=o.cols?Math.floor((a+.5)*8/n):a-pad,j=o.cols?Math.floor((b+.5)*8/n):b-pad;
      const outside=i<0||i>=8||j<0||j>=8;
      let c=o.crop?rgb(o.crop[0]+a,o.crop[1]+b):rgb(i,j);
      if(o.channel)c=c.map((k,t)=>t===o.channel-1?k:0);
      let fill=outside?"#43536d":'rgb('+c.join(',')+')';
      if(o.mask)fill=house(i,j)?gold:o.mask===2?(j>=6?mint:"#688bc6"):"#364964";
      if(o.heat){
        const dist=Math.hypot(i-3.5,j-(o.heat===1?2.5:6.5));
        fill=dist<1?"#ff352d":dist<2?"#ff9938":dist<3?"#ffdf80":"#4767a2";
      }
      s+=onT(a*u+.6,b*v+.6,u-1.2,v-1.2,h,fill);
    }
    for(const [a,b,k,color,filter] of o.frames||[]){
      const x=a*u,y=b*v,X=x+k*u,Y=y+k*v;
      if(filter)s+=onT(x,y,k*u,k*v,h,"rgba(255,211,50,.38)");
      const path=[[x,y,h],[X,y,h],[X,Y,h],[x,Y,h],[x,y,h]];
      s+=line(path,ink,7)+line(path,color,4);
    }
    return s;
  };
  const photo=(o={},cx=0,size=264)=>part("dl3Photo","photo",cx,0,{w:size,d:size,...o});
  const single=(b,t)=>({B:[b],L:[under(b,t)]});
  const view=(o,t)=>single(photo(o),t);
  const flow=(B,names)=>({B,L:B.map((b,i)=>under(b,names[i])),W:B.slice(1).map((b,i)=>link(B[i],b,{flow:go2()}))});
  const chip=(x,text,m="sun",id="chip")=>part("chip",id,x,0,{text,m});
  const monitor=(x,text)=>part("monitor","screen",x,0,{text});
  const plot=(values,unit,hot=-1)=>({B:chart(values,{unit,sp:Math.min(74,480/values.length),tone:i=>i===hot?"sun":"acc"}),L:[]});
  const slide=(S,key,label,min,max,unit="",step=1)=>range(label,key,S[key],min,max,step,S[key]+unit,min+unit,max+unit);
  const choose=(S,key,label,opts)=>picks(label,key,opts,S[key]);
  const info=(a,b)=>[[a,String(b),1]];
  // 각 단계에서 풀이와 그림이 같은 계산을 써요.
  function step(n,h,b,r,read,legend=SIM){
    return {n,h,k:"직접 해보기",b:"<p>"+b+"</p>",r,legend,
      c:S=>{const [controls,msg]=read(S);return ctl(controls)+"<p>"+msg+"</p>";},
      hud:S=>read(S)[2],scene:S=>read(S)[3]()};
  }
  function lesson(id,title,sub,key,defaults,steps){
    return {id,title,sub,key,legend:SIM,init:()=>({step:0,...defaults}),acts:{},enter:()=>{},
      goals:[0,2,4,6].map(i=>[steps[i].h,i]),hud:S=>steps[S.step].hud(S),steps};
  }

  const cnn=KEEP["cnn"], tap=Object.getOwnPropertyDescriptor(cnn.init(),"tap");
  more(cnn,{init:{channel:0,stride:1,border:0,scanAt:0},goals:[["색과 보폭 바꾸기",0]],steps:[
    step("색과 보폭","색을 나누고 칸을 건너뛰어요",
      "색 한 겹은 <b>채널</b>, 한 번에 옮기는 칸 수는 <b>보폭</b>이에요. ‘채움’은 네 변에 0을 한 줄씩 둘러요.",
      "",
      S=>{
        const p=S.border,t=S.stride,d=8+2*p,n=Math.floor((d-3)/t)+1,q=Math.round(S.scanAt*(n*n-1)/100);
        return [choose(S,"channel","색",["합치기","빨강","초록","파랑"])+
          picks("보폭 · 테두리","setting",["1 없음","2 없음","1 채움","2 채움"],2*p+t-1)+
          range("필터 위치","scanAt",S.scanAt,0,100,1,(q+1)+" / "+n*n,"처음","끝"),
          "한 변에서 필터가 들어갈 자리는 ("+d+" − 3) ÷ "+t+"의 몫에 1을 더한 <b>"+n+"곳</b>이에요.",
          info("결과",n+" × "+n),()=>view({channel:S.channel,border:p,frames:[[q%n*t,Math.floor(q/n)*t,3,gold,true]]},"사진 8 × 8 · 필터 3 × 3")];
      })
  ]});
  // more의 펼침 복사로 사라지는 기존 그림판의 쓰기 속성을 되살려요.
  const extended=cnn.init;
  cnn.init=()=>Object.defineProperties(extended(),{tap,setting:{set(v){this.stride=1+v%2;this.border=Math.floor(v/2);}}});

  const history=["LeNet-5","AlexNet","VGG-16","ResNet-50"],years=[1998,2012,2014,2015],depths=[7,8,16,50];
  const deep=lesson("deep-cnn","더 깊은 눈","작은 필터를 쌓으면 집 한 채가 어떻게 보일까요?","CNN 파라미터 수용 영역 잔차 열지도 ResNet",
    {filters:4,layers:2,skip:1,era:1,heat:0,out:8,scale:0},[
    step("필터 묶음","돋보기마다 숫자가 몇 개일까요?",
      "색 세 겹에 3×3 도장을 찍어요. 필터 하나에 가중치 27개와 치우침 하나가 있어요. 이렇게 배우는 숫자를 <b>파라미터</b>라고 해요.",
      "사진 위 어디서나 같은 도장을 써요. 사진이 커져도 이 층의 파라미터 수는 그대로예요.",
      S=>{const n=S.filters,total=(3*3*3+1)*n;
        return [slide(S,"filters","필터",1,12,"장"),"(3×3×3 + 1) × "+n+" = <b>"+total+"개</b>예요.",info("배울 숫자",total+"개"),
          ()=>({B:[photo({},-160,174),...seq(n,i=>part("bar","layer"+i,110,0,{w:120,d:120,h:9,z:i*13,m:i%2?"teal":"sun"}))],L:[]})];}),
    step("보는 범위","한 점이 어디까지 볼까요?",
      "창문 너머로 이웃 창문까지 봐요. 마지막 한 점에 영향을 줄 수 있는 원본의 범위를 <b>수용 영역</b>이라고 해요.",
      "보폭 1인 3×3 필터를 쌓고 가운데 점을 봤어요. 보폭이 커지면 범위도 더 빨리 자라요.",
      S=>{const n=1+2*S.layers;return [slide(S,"layers","겹친 층",1,5,"층"),"층마다 양쪽으로 한 칸씩 늘어요. 한 변은 1 + 2 × "+S.layers+" = "+n+"칸이에요.",info("볼 수 있는 칸",n*n),
        ()=>view({cols:11,frames:[[(11-n)/2,(11-n)/2,n,gold],[5,5,1,"#fff"]]},"흰 칸에서 본 범위")];}),
    step("지름길","처음 값을 한 번 더 더해요",
      "원고를 새로 쓰는 대신 고칠 만큼만 적어요. 이 차이가 <b>잔차</b>예요. 지름길로 온 원래 값에 고친 양을 더해 보세요.",
      "ResNet은 이런 길을 통해 뒤에서 오는 기울기도 앞층까지 전하기 쉬워져요.",
      S=>{const v=2+6*S.skip;return [choose(S,"skip","지름길",["닫기","열기"]),S.skip?"처음 값 6 + 고친 양 2 = 8이에요.":"고친 양 2만 나와요.",info("출력",v),
        ()=>{const g=flow([chip(-210,"6","acc","in"),chip(0,"+2"),chip(210,String(v),"green","out")],["처음","고친 양","결과"]);
          if(S.skip)g.W.push({p:[[-210,-50,5],[-210,-130,5],[210,-130,5],[210,-50,5]],flow:go2(),tone:"acc"});return g;}];}),
    step("사진 대회","사진을 보는 눈이 깊어졌어요",
      "사진 대회에서 주목받은 그물들을 앞선 손글씨 그물과 견줘 봐요. 막대는 왼쪽부터 발표 순서예요.",
      "LeNet-5는 입력을 뺀 일곱 층이에요. 나머지는 보통 가중치를 배우는 층을 세요. 깊이만으로 성능을 매길 수는 없어요.",
      S=>[choose(S,"era","구조",history),["손글씨 숫자를 읽었어요.","2012년 사진 대회에서 큰 차이로 우승했어요.","작은 3×3 필터를 거듭 쌓았어요.","지름길로 깊은 그물을 훈련했어요."][S.era],
        [["발표",years[S.era]+"년",0],["층 수",depths[S.era]+"층",1]],()=>plot(depths,4,S.era)],"논문에 소개된 구조의 층 수예요."),
    step("판단 단서","집을 봤을까요, 풀을 봤을까요?",
      "손전등을 비추듯 집 점수와 관련이 큰 곳을 뜨거운 색으로 표시한 그림이 <b>열지도</b>예요.",
      "색만 보고 이유를 단정하기는 어려워요. 배경을 바꿔도 집을 알아보는지 시험해 봐요.",
      S=>[choose(S,"heat","사진 위에 표시",["원본","그물 가","그물 나"]),["빨간 지붕과 초록 풀의 자리를 기억해요.","지붕 쪽이 빨개요. 집 모양이 단서일 수 있어요.","풀밭이 빨개요. 배경에 기대는지 살펴봐요."][S.heat],info("보기",["원본","가","나"][S.heat]),()=>view({heat:S.heat},S.heat?"빨강은 큰 관련":"집과 풀밭")],EX),
    step("가벼운 눈","훑기와 섞기를 나눠요",
      "색마다 3×3 필터 하나로 먼저 훑어요. 다음엔 한 자리의 세 값을 1×1 필터로 섞어요. 한꺼번에 할 때와 가중치 수를 견줘 봐요.",
      "치우침은 뺐어요. 숫자가 줄지만 두 방식이 표현할 수 있는 무늬까지 같지는 않아요.",
      S=>{const n=S.out,a=9*3*n,b=9*3+3*n;return [slide(S,"out","출력 채널",2,16,"개"),"한꺼번에 쓰면 27 × "+n+" = "+a+"개, 나누면 27 + 3 × "+n+" = "+b+"개예요.",info("줄인 가중치",a-b+"개"),
        ()=>{const B=[a,b].map((v,i)=>part("bar","cost"+i,i?100:-100,0,{h:v/2,m:i?"green":"sun"}));return {B,L:B.map((b,i)=>under(b,i?"나눠서":"한꺼번에"))};}];}),
    step("함께 키우기","한 곳만 키우면 될까요?",
      "층 수는 깊이, 층마다 쓰는 채널 수는 너비예요. 사진 한 변까지 키우면 중간에 보관할 숫자가 얼마나 늘까요?",
      "여기서는 층마다 같은 크기의 지도를 저장해요. 기기에서 쓸 수 있는 메모리와 시간도 함께 살펴요.",
      S=>{const n=S.scale+1;return [choose(S,"scale","세 길이를 함께",["기본","두 배","세 배"]),n*2+"층 × "+n*4+"채널 × "+8*n+" × "+8*n+"칸이에요.",info("저장할 숫자",num(512*n**4)),()=>flow([photo({cols:8*n},-140,70*n),part("server","memory",130,0,{h:65*n,n:2*n})],["사진","중간 결과"])];})
  ]);
  const target=[2,2,4,gold],box=(a,b)=>[a,b,4,red];
  const overlap=(a,b)=>{const shared=(4-Math.abs(a-2))*(4-Math.abs(b-2));return [shared,32-shared,shared/(32-shared)];};
  const detect=lesson("detect","어디에 무엇이 있나","사진 한 장에서 이름과 자리, 모양을 찾아봐요.","물체 탐지 상자 IoU 분할",
    {task:0,col:0,lineNo:1,shift:1,remove:0,cell:0,mask:0,place:0},[
    step("세 가지 답","이름만 알면 충분할까요?",
      "사진첩에 ‘집’이라고 쓰면 <b>분류</b>, 집마다 네모를 치면 <b>탐지</b>, 집인 점만 칠하면 <b>분할</b>이에요.",
      "사진을 정리할 때와 배경을 오려 낼 때 필요한 답이 달라요.",
      S=>{const i=S.task,t=["분류","탐지","분할"][i];return [choose(S,"task","할 일",["이름","자리","윤곽"]),["사진 전체에 이름 하나를 붙여요.","네모 안에 하늘도 조금 들어가요.","지붕 옆 하늘은 빼고 칠해요."][i],info("방법",t),()=>view({frames:i===1?[target]:[],mask:i===2?1:0},t+" · 집")];},EX),
    step("좌표 맞추기","빨간 상자에 집을 담아 봐요",
      "바둑판처럼 가로와 세로로 자리를 적어요. 사진의 맨 위 꼭짓점이 (0, 0)이에요. 한 변이 네 칸인 상자의 시작점을 옮겨 보세요.",
      "시작점에 너비와 높이를 더하면 반대편 꼭짓점이 나와요.",
      S=>{const a=S.col,b=S.lineNo;return [slide(S,"col","가로 ↘",0,4)+slide(S,"lineNo","세로 ↙",0,4),a===2&&b===2?"집이 꼭 맞게 들어왔어요.":"가로와 세로를 각각 두 칸씩 가 보세요.",info("반대편","("+ (a+4)+", "+(b+4)+")"),()=>view({frames:[box(a,b)]},"시작 ("+a+", "+b+")")];}),
    step("겹친 넓이","두 상자가 얼마나 겹칠까요?",
      "투명한 종이 두 장을 겹쳐요. 겹친 넓이를 두 장이 덮은 전체 넓이로 나눈 값이 <b>IoU</b>예요.",
      "각 넓이를 더하면 겹친 곳이 두 번 들어가요. 그래서 한 번 빼요.",
      S=>{const [a,b,v]=overlap(S.shift,2);return [slide(S,"shift","빨간 상자의 가로 시작",0,4), "전체는 16 + 16 − "+a+" = "+b+"칸이에요. "+a+" ÷ "+b+" ≈ "+v.toFixed(2)+"예요.",info("IoU",pct(v)),()=>view({frames:[target,box(S.shift,2)]},v===1?"두 테두리가 일치해요":"노랑 정답 · 빨강 예상")];}),
    step("중복 지우기","집 한 채에 상자가 두 개예요",
      "같은 집에 90점과 70점 상자가 생겼어요. 높은 점수부터 남기고 같은 종류끼리 IoU가 0.5를 넘으면 낮은 쪽을 지워 봐요.",
      "실제로 집 두 채가 바짝 붙어 있으면 다른 집까지 지울 수 있어요.",
      S=>[choose(S,"remove","겹친 후보",["둘 다 보기","중복 지우기"]),"IoU가 "+overlap(3,2)[2]+"라서 "+(S.remove?"90점만 남겼어요.":"70점이 지울 대상이에요."),info("상자",2-S.remove+"개"),()=>view({frames:S.remove?[target]:[target,box(3,2)]},S.remove?"노랑 90점":"노랑 90점 · 빨강 70점")],EX),
    step("칸별로 묻기","어느 칸이 집을 맡을까요?",
      "구역을 나눠 보물찾기를 해요. 여기서는 집 상자의 중심을 담은 구역이 집을 맡아요. 경계에 걸리면 번호가 큰 쪽으로 보내요.",
      "한 구역에서 찾기 시작해도 예상 상자는 그 구역 밖까지 뻗을 수 있어요.",
      S=>{const i=S.cell;return [slide(S,"cell","구역 번호",0,3),i===3?"중심 (4, 4)를 맡았어요.":"중심은 가로와 세로가 4부터 시작하는 3번에 있어요.",info("담당",i===3?"집":"없음"),()=>view({frames:seq(4,j=>[j%2*4,Math.floor(j/2)*4,4,j===i?gold:"#fff",j===i]).sort((a,b)=>Number(a[4])-Number(b[4]))},"노란 구역 "+i)];}),
    step("점마다 이름","집 밖의 점도 이름이 있어요",
      "색칠 공부처럼 한 점씩 이름을 정해요. 지붕과 벽을 같은 집으로 묶고, 남은 곳은 하늘과 풀로 나눠 봐요.",
      "같은 이름의 두 집이 붙어 있으면 색만으로는 몇 채인지 구별하기 어려워요.",
      S=>{const count=seq(64,i=>house(i%8,Math.floor(i/8))).filter(Boolean).length;return [choose(S,"mask","색칠하기",["원본","집만","세 종류"]),"집 상자 16칸에서 하늘 두 칸을 뺀 "+count+"칸이 집이에요.",info("집의 비율",pct(count/64)),()=>view({mask:S.mask},["원본","노랑은 집","하늘 · 집 · 풀"][S.mask])];}),
    step("사람의 확인","상자가 빠진 곳도 살펴요",
      "사진에 체크 표시가 없어도 놓친 것이 있을 수 있어요. 길과 병원에서 누가 결과를 다시 볼까요?",
      "사람은 표시가 붙은 곳과 빠진 곳을 함께 살피고 다른 정보도 확인해요.",
      S=>[choose(S,"place","상황",["도로","병원"]),S.place?"의사가 표시와 원본 영상을 함께 확인해요.":"운전자가 화면 밖 도로 상황까지 직접 확인해요.",info("확인할 사람",S.place?"의사":"운전자"),()=>flow([part("monitor","screen",-110,0,{icon:S.place?"heart":"search"}),part("person","review",110,0,{h:100,m:"green"})],["도움 표시",S.place?"의사":"운전자"])],EX)
  ]);

  const sequence=lesson("sequence","순서가 있는 자료","한 줄짜리 메모로 어제와 오늘을 이어요.","순환 신경망 RNN 숨은 상태 LSTM 기억 주의",
    {input:4,turn:2,time:3,gate:1,pred:22,focus:1,length:6},[
    step("메모 갱신","어제의 메모에 오늘을 보태요",
      "날마다 수첩 한 줄을 고쳐 써요. 앞 내용을 담아 다음으로 넘기는 값이 <b>숨은 상태</b>예요. 여기서는 지난 값의 절반을 남겨요.",
      "실제 순환 신경망은 여러 숫자를 들고 다니며 어떻게 섞을지도 배워요.",
      S=>{const h=8*.5+S.input;return [slide(S,"input","오늘 입력",0,10),"8 × 0.5 + "+S.input+" = "+h+"예요.",info("새 상태",h),()=>flow([chip(-190,"8","acc","prev"),chip(0,"+"+S.input),monitor(190,String(h))],["지난 값","절반에 더하기","새 메모"])];}),
    step("같은 규칙","수첩은 바뀌어도 펜은 같아요",
      "2, 4, 1, 3을 차례로 읽어요. 처음 메모는 0이에요. 매번 지난 메모에 <b>같은 가중치</b> 0.5를 곱해요.",
      "입력이 길어져도 걸음마다 가중치를 새로 준비할 필요가 없어요.",
      S=>{const x=[2,4,1,3],a=[0];for(const v of x)a.push(a.at(-1)*.5+v);
        const i=S.turn;return [slide(S,"turn","읽은 수",1,4,"개"),a[i-1]+" × 0.5 + "+x[i-1]+" = "+a[i]+"예요.",info("메모",a[i]),()=>flow(x.map((v,j)=>chip(j*145-218,j<i?String(a[j+1]):"? ",j<i?"green":"steel","mem"+j)),x.map(v=>"입력 "+v))];}),
    step("흐린 기억","처음 값이 얼마나 남을까요?",
      "잉크를 매번 반씩 희석해요. 처음 값 1을 넣고 그 뒤에는 0만 넣으면 오래된 기억이 어떻게 될까요?",
      "긴 문장의 첫 단서가 끝까지 닿기 어려운 까닭을 단순하게 보인 예예요.",
      S=>[slide(S,"time","지난 걸음",0,8),"절반을 "+S.time+"번 곱하면 처음의 1/"+2**S.time+"이 남아요.",info("남은 몫",pct(.5**S.time)),()=>plot(seq(9,i=>.5**i),200,S.time)]),
    step("기억의 문","남길 몫을 직접 정해요",
      "수문처럼 기억의 흐름을 조절해요. <b>LSTM</b>의 망각 문은 지난 기억을 얼마나 남길지 정해요. 새로 쓸 양은 2로 둬요.",
      "실제로는 입력과 지난 상태를 보고 문이 얼마나 열릴지 계산해요. 새로 쓰고 꺼내 읽는 문도 있어요.",
      S=>{const g=S.gate/2,v=8*g+2;return [choose(S,"gate","지난 기억을 통과시키기",["닫기","절반","열기"]),"8 × "+g+" + 2 = "+v+"예요.",info("새 기억",v),()=>flow([chip(-180,"8","acc","prev"),chip(0,pct(g),g?"green":"off"),chip(180,String(v),"sun","next")],["기억","문","2를 더한 뒤"])];}),
    step("내일 기온","오르던 기온이 계속 오를까요?",
      "사흘 기온이 18도, 20도, 22도였어요. 내일을 짐작해 보고 가려 둔 관측값 21도와 비교해 보세요.",
      "어제와 같다고 보는 방법도 좋은 비교 기준이에요. 여러 날에 걸쳐 오차를 견줘야 해요.",
      S=>[slide(S,"pred","내일 예상",17,26,"도"),"예상과 관측값의 거리는 |"+S.pred+" − 21|도예요.",info("차이",Math.abs(S.pred-21)+"도"),()=>{const g=plot([18,20,22,S.pred,21],7,3);g.L=[under(g.B[3],"예상"),above(g.B[4],"관측")];return g;}],EX),
    step("멀리 보기","멀리 있는 말도 바로 봐요",
      "‘고양이가 마당에서 잔다’에서 마지막 말과 이어 볼 말을 골라요. 한 줄 메모를 거치지 않고 앞말을 바로 찾아볼 수 있어요.",
      "여러 말에 얼마나 집중할지 정하는 주의(attention)는 llm 앱에서 더 알아봐요.",
      S=>[choose(S,"focus","‘잔다’와 이을 말",["고양이가","마당에서"]),S.focus?"어디서 자는지 알려 줘요.":"누가 자는지 알려 줘요.",info("단서",S.focus?"장소":"주인공"),()=>{
        const B=row(["고양이가","마당에서","잔다"].map((t,i)=>({t,tone:i===S.focus?"sun":i===2?"acc":""})),{gap:42});
        const center=i=>B[i].x+B[i].w/2,a=center(S.focus),b=center(2);
        return {B,L:[],W:[{p:[[a,-27,4],[a,-120,4],[b,-120,4],[b,-27,4]],tone:"acc",flow:go2()}]};
      }],EX),
    step("기다린 걸음","앞 계산이 끝나야 출발해요",
      "릴레이처럼 메모를 받아야 다음 계산이 시작돼요. 한 걸음에 2초 걸리는 모형에서 기다리는 시간을 세어 봐요.",
      "여러 문장을 나란히 읽을 수 있어도 한 문장 안에서 바로 앞 상태가 필요한 계산은 순서대로 해요.",
      S=>[slide(S,"length","입력 길이",1,12,"칸"),S.length+"걸음 × 2초 = "+2*S.length+"초예요.",info("차례로 계산",S.length+"회"),()=>({B:seq(S.length,i=>part("clock","wait"+i,(i-(S.length-1)/2)*48,0,{w:40,d:40,h:44,t:(i+1)/S.length})),L:[]})])
  ]);
  SIZE.dl3Sound=[320,24,166];
  ART.dl3Sound=(w,d,h,o)=>{
    const rand=rng(37),u=(w-16)/32,v=(h-16)/12;
    let s=cube(0,0,0,w,d,h,MAT.navy);
    for(let i=0;i<32;i++)for(let j=0;j<12;j++){
      const center=(i<16?2:6)+(o.pitch||0),delta=Math.abs(j-center);
      const power=(i===15||i===16?0:Math.exp(-delta*delta/2)*(.8+.2*Math.sin(i)))+(o.noise||0)*rand();
      s+=onF(8+i*u,8+j*v,u-.6,v-.6,d,["#142846","#234779","#247e9f","#3ccbb8","#ffe173","#ff9048"][Math.min(5,Math.floor(power*6))]);
    }
    if(o.start!==undefined){
      const a=8+u*o.start,b=a+u*o.span;
      s+=line([[a,d,7],[a,d,h-7],[b,d,h-7],[b,d,7],[a,d,7]],"#fff",3);
    }
    return s;
  };
  const sound=(o={},cx=0,w=320,id="sound")=>part("dl3Sound",id,cx,0,{w,...o});
  const speech=lesson("speech","소리 알아듣기","목소리를 색 띠로 펼쳐 보고 글과 이어 봐요.","음성 인식 소리 그림 스펙트로그램 잡음 음성 합성",
    {cursor:5,hop:10,syll:0,pitch:2,noise:2,decode:0,tempo:1},[
    step("소리 그림","어느 때 높은 소리가 날까요?",
      "악보처럼 오른쪽으로 시간이 흘러요. 위쪽은 높은 소리, 밝은 색은 강한 소리예요. 이 그림을 <b>스펙트로그램</b>이라고 해요.",
      "소리를 숫자로 바꾸는 법은 signal 앱에서 더 알아봐요.",
      S=>{const i=S.cursor,t=i<15?"낮은 띠":i<17?"쉼":"높은 띠";return [slide(S,"cursor","읽을 칸",0,31),"흰 테두리 안은 "+(t==="쉼"?"잠깐 조용해요.":t+"가 밝아요."),info("지금",t),()=>single(sound({start:i,span:1}),"시간 →")];},EX),
    step("조각 자르기","겹쳐 자르면 몇 조각일까요?",
      "320밀리초짜리 녹음 위에 길이 40밀리초인 창을 올려요. 끝이 삐져나오는 조각은 빼고 세어 봐요.",
      "첫 조각은 이동하기 전부터 있어요. 끝부분을 0으로 채우는 방식은 조각 수가 달라요.",
      S=>{const n=1+Math.floor((320-40)/S.hop);return [slide(S,"hop","옮길 간격",10,40,"밀리초",10),"280 ÷ "+S.hop+"에서 소수점을 버리고 첫 조각을 더하면 "+n+"개예요.",info("조각",n+"개"),()=>single(sound({start:(n-1)*S.hop/10,span:4}),"마지막 조각")];}),
    step("조각의 답","한 글자를 여러 번 들을 수 있어요",
      "‘나비’를 길게 말했어요. 모형이 앞뒤 맥락도 보고 각 구간에 글자나 빈 표시를 붙여요.",
      "짧은 구간 하나에는 글자 하나의 소리가 온전히 들어 있지 않을 수 있어요.",
      S=>{const i=S.syll,t=["나","나","빈칸","비","비"][i],edges=[0,7,15,17,24,32];return [slide(S,"syll","구간",0,4),"이 구간의 예상은 ‘"+t+"’예요. 옆 구간도 확인해 봐요.",info("예상",t),()=>flow([sound({start:edges[i],span:edges[i+1]-edges[i]},-110,230),monitor(155,t)],["고른 구간","예상"])];},EX),
    step("다른 목소리","같은 말을 높여서 해 봐요",
      "같은 가락을 높은 음으로 불러도 순서는 같아요. 두 번째 목소리의 띠를 위로 옮겨 보세요.",
      "실제 목소리는 높이뿐 아니라 말하는 빠르기와 울림도 달라요. 다양한 사람의 목소리로 연습해요.",
      S=>[slide(S,"pitch","높이 차이",0,3,"칸"),"두 그림에서 쉬는 자리와 낮은 띠 다음에 높은 띠가 오는 순서는 같아요.",info("높이 차이",S.pitch+"칸"),()=>{const B=[sound({},-155,230,"base"),sound({pitch:S.pitch},155,230)];return {B,L:[under(B[0],"기준"),under(B[1],"바꾼 소리")]};}],EX),
    step("잡음 섞기","주변 소리가 띠를 가려요",
      "깨끗한 그림에 모래알처럼 작은 색점을 섞어요. 쉬는 부분과 말소리를 가려낼 수 있나요?",
      "실제 녹음은 여러 소리가 섞인 뒤 그림으로 바꿔요. 여기선 그림의 밝기에 잡음을 더했어요.",
      S=>[slide(S,"noise","잡음 세기",0,10),S.noise?"쉬는 자리에도 색점이 보여요. 세기를 낮춰 비교해 봐요.":"가운데가 어둡게 비어 있어요.",info("더할 밝기 상한",S.noise/10),()=>single(sound({noise:S.noise/10,start:15,span:2}),"흰 틀은 쉬는 자리")]),
    step("이어 적기","되풀이와 빈칸을 정리해요",
      "‘나나’를 말했는데 ‘나’가 네 번 찍혔어요. 먼저 <b>붙어 있는 같은 글자</b>를 합치고 나서 빈 표시를 빼요.",
      "CTC라는 방법에서 가장 높은 점수의 글자를 차례로 골랐을 때 이렇게 읽을 수 있어요.",
      S=>{const raw=["나","나","·","나","나"],merged=raw.filter((t,i)=>t!==raw[i-1]),a=[raw,merged,merged.filter(t=>t!=="·")][S.decode];
        return [choose(S,"decode","읽는 순서",["처음","반복 합치기","빈 표시 빼기"]),"가운데 점이 두 ‘나’를 나눠 줘요. 점부터 빼면 한 글자로 합쳐져요.",info("현재",a.join("")),()=>({B:row(a.map(t=>({t,tone:t==="·"?"":"acc"}))),L:[]})];},EX),
    step("글에서 말로","글을 소리로 읽어 줘요",
      "거꾸로 글에서 출발하는 <b>음성 합성</b>도 있어요. ‘나비’를 읽을 때 길이와 높낮이를 정하고 소리 그림에서 파형을 만들어요.",
      "화면은 길이 변화만 보여 줘요. 소리 그림을 거치지 않고 바로 파형을 만드는 방식도 있어요.",
      S=>[choose(S,"tempo","읽는 빠르기",["천천히","보통","빠르게"]),"같은 글도 빨리 읽을수록 시간축이 짧아져요.",info("글","나비"),()=>flow([monitor(-190,"나비"),sound({},100,310-S.tempo*72)],["글","소리 그림"])],EX)
  ]);

  const words=["집","풀","하늘"],vectors=[[3,1,0],[0,3,1],[1,0,3]],spots=[[3,3],[4,6],[0,0]];
  const scores=i=>vectors[i].map(v=>2*v);
  const patch=(i)=>[...spots[i],2,gold];
  const vit=lesson("vit","사진을 조각 글처럼","사진을 자르고 줄을 세워 낱말과 짝지어요.","ViT 패치 위치 정보 CNN 사진 검색",
    {size:0,index:5,position:0,data:2,method:0,region:0,query:1},[
    step("조각 수","사진을 바둑판처럼 잘라요",
      "책의 낱말처럼 사진도 작은 단위로 읽어요. <b>비전 트랜스포머(ViT)</b>는 네모 조각을 숫자 묶음으로 바꿔요.",
      "가로세로 224칸인 사진을 겹치지 않게 잘랐어요. 그림의 한 칸이 조각 하나예요.",
      S=>{const k=[16,32,56][S.size],n=224/k;return [choose(S,"size","조각 한 변",["16칸","32칸","56칸"]),"224 ÷ "+k+" = "+n+"이니 "+n+" × "+n+" = <b>"+n*n+"조각</b>이에요.",info("사진 조각",n*n+"개"),()=>view({cols:n},n+"줄 × "+n+"조각")];}),
    step("줄 세우기","어느 조각이 몇 번째일까요?",
      "네 줄로 자른 사진을 책처럼 읽어 봐요. 첫 줄을 다 읽으면 다음 줄의 처음으로 가요. 번호는 1부터 세요.",
      "각 조각 안의 색과 무늬를 숫자 묶음 하나에 담아 차례로 넣어요.",
      S=>{const i=S.index-1,a=i%4,b=Math.floor(i/4);return [slide(S,"index","읽을 순서",1,16,"번"),b+"줄을 지나 "+(a+1)+"번째 칸이에요. "+b+" × 4 + "+(a+1)+" = "+(i+1)+"이에요.",info("줄",b+1),
        ()=>({B:[photo({cols:4,frames:[[a,b,1,gold]]},-170,170),...seq(16,j=>part("bar","token"+j,-45+j*23,0,{w:20,d:44,h:i===j?55:15,m:i===j?"sun":j%8<4?"teal":"steel"}))],L:[]})];}),
    step("주소 붙이기","같은 하늘도 자리가 달라요",
      "퍼즐 뒷면에 주소를 써 봐요. 색이 같은 조각에도 <b>위치 정보</b>를 더하면 어느 쪽 하늘인지 구별할 수 있어요.",
      "실제로는 줄과 칸을 그대로 쓰는 대신 자리마다 배운 숫자 묶음을 더하기도 해요.",
      S=>[choose(S,"position","주소",["떼기","붙이기"]),S.position?"색은 같아도 첫째 칸과 넷째 칸을 구별해요.":"색만 보면 어느 조각이 먼저인지 알기 어려워요.",info("구별",S.position?"가능":"어려움"),()=>{const B=[photo({cols:4,frames:[[0,0,1,gold],[3,0,1,gold]]},-165,200),chip(40,S.position?"1,1":"?","acc","left"),chip(195,S.position?"1,4":"?","acc","right")];return {B,L:[under(B[1],"하늘"),under(B[2],"하늘")]};}],EX),
    step("자료와 곡선","사진을 더 주면 어떻게 될까요?",
      "ViT는 가까운 조각이 잘 이어진다는 규칙도 예를 보며 익혀야 해요. 가로는 자료량, 세로는 시험 점수인 예시 곡선을 읽어 봐요.",
      "미리 배운 그물을 쓰거나 사진을 다양하게 바꾸면 적은 자료로도 잘 배울 수 있어요.",
      S=>{const a=[38,55,68,76,80,82],i=S.data;return [slide(S,"data","자료 묶음",1,5,"개"),"한 묶음을 더 줄 때 점수가 "+a[i-1]+"점에서 "+a[i]+"점으로 올라요.",info("오른 점수",a[i]-a[i-1]+"점"),()=>single(part("monitor","screen",0,0,{w:300,h:200,data:a.slice(0,i+1).map(v=>v/100)}),"자료량 → "+(i+1)+"묶음까지")];},EX),
    step("두 가지 눈","먼 곳은 언제 이어질까요?",
      "CNN은 작은 창을 옮기며 이웃을 살펴요. 기본 ViT는 첫 층부터 먼 조각끼리 정보를 주고받을 수 있어요.",
      "가까운 무늬를 찾는 방식과 멀리 떨어진 부분을 잇는 방식은 한 그물 안에서도 함께 쓸 수 있어요.",
      S=>[choose(S,"method","첫 층 비교",["3×3 CNN","기본 ViT"]),S.method?"집 조각에서 먼 하늘까지 바로 볼 수 있어요.":"가운데 점을 둘러싼 아홉 칸만 봐요.",info("살필 수 있는 칸",S.method?64:9),()=>view({frames:[S.method?[0,0,8,gold]:[2,2,3,gold],[3,3,1,"#fff"]]},"흰 칸과 연결된 범위")]),
    step("사진과 낱말","어떤 글이 사진과 잘 맞을까요?",
      "사진 일부를 세 숫자로 나타내요. 낱말은 집 (2,0,0), 풀 (0,2,0), 하늘 (0,0,2)예요. 같은 자리끼리 곱해 더하면 <b>짝 점수</b>가 돼요.",
      "실제로는 사진과 설명을 쌍으로 보여 주며 어울리는 쌍의 점수가 높아지도록 배워요.",
      S=>{const i=S.region,a=scores(i);return [choose(S,"region","고른 부분",words), "사진 ("+vectors[i].join(",")+")의 각 값에 2를 곱해요."+table(words,[a]),info("가장 높은 짝",words[argmax(a)]),()=>flow([photo({frames:[patch(i)]},-130,190),monitor(135,words[argmax(a)])],["사진 일부","첫 후보"])];}),
    step("글로 찾기","낱말을 고정하고 사진을 바꿔요",
      "이번엔 검색창에 낱말 하나를 넣어요. 같은 낱말과 사진 후보 셋의 점수를 구해 가장 큰 후보를 찾아요.",
      "점수가 높아도 원하는 장면과 다를 수 있어요. 후보 사진을 직접 확인해요.",
      S=>{const a=seq(3,i=>scores(i)[S.query]),best=argmax(a);
        return [choose(S,"query","찾을 낱말",words),"노란 테두리가 첫 결과예요. ‘"+words[S.query]+"’와 가장 잘 맞는 부분은 "+words[best]+" 후보예요.",info("최고점",Math.max(...a)),()=>{
          const B=seq(3,i=>part("dl3Photo","crop"+i,(i-1)*200,0,{w:144,d:144,cols:2,crop:spots[i],frames:[[0,0,2,i===best?gold:"#fff"]]}));
          return {B,L:B.map((b,i)=>under(b,words[i]+" "+a[i]+"점"))};
        }];})
  ]);
  return [deep,detect,sequence,speech,vit];
})();
