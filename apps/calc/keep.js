/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";

// 그래프는 화면에서 가로축이 수평이 되도록 투영 높이를 보정해요.
const fmt=(x,n=4)=>String(+x.toFixed(n));
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
// 그래프 조각과 점이 바닥에 비스듬한 그림자를 드리우지 않게 해요.
const pt=(x,z)=>[x,0,400+z+x/2];
const path=(p,tone="solid",over=0)=>({p,tone,over});
const label=(id,x,z,text,dy=0,tone="mute")=>({id,x,y:0,z:pt(x,z)[2],text,dy,tone});
function dot(id,[x,y,z],tone="sun",r=9){
  return {id,...WHEEL,x:x-r,y:y-4,z:z-r,w:2*r,d:4,h:2*r,tone};
}
function graph(f,a,b,u,v,low,high,axis="x",value="y",filled=false){
  const X=x=>(x-(a+b)/2)*u, point=(x,y)=>pt(X(x),v*y);
  const W=[path([point(a,0),point(b,0)],"solid"),path([point(0,low),point(0,high)],"solid")];
  for(let i=Math.ceil(a);i<=b;i++) W.push(path([pt(X(i),-5),pt(X(i),5)]));
  const tick=v<10?16:1;
  for(let j=Math.ceil(low/tick)*tick;j<=high;j+=tick) W.push(path([pt(X(0)-5,v*j),pt(X(0)+5,v*j)]));
  W.push(path(seq(101,i=>{const x=a+(b-a)*i/100;return point(x,f(x));}),"acc thick",filled?1:0));
  const L=[label("horizontal",X(b),0,axis,38),label("vertical",X(0),high*v,value,-36)];
  return {B:[],W,L,V:[point(a,low),point(b,high)],point};
}
function tangent(g,x,y,m,r){
  g.W.push(path([g.point(x-r,y-m*r),g.point(x+r,y+m*r)],"sun thick"));
  g.B.push(dot("cursor",g.point(x,y)));
  return g;
}
const example="설명을 위해 만든 예시예요.";
const sq=x=>x*x;
const L1=(()=>{
  const gaps=[1,.5,.1,.01,.001];
  const delta=h=>sq(2+h)-4;
  function road(S){
    const x=-196+24*sq(S.t);
    const B=[{id:"road",x:-248,y:-48,z:0,w:496,d:112,h:10,tone:"dark"},
      ...seq(17,i=>({id:"tick"+i,x:-198+24*i,y:38,z:10,w:4,d:i%4?10:22,h:2,tone:i%4?"thin":"sun"})),
      {id:"body",x:x-39,y:-29,z:25,w:78,d:43,h:21,tone:"acc"},
      prism("roof",[[x-28,46],[x-15,69],[x+9,69],[x+27,46]],{y:-26,t:36,tone:"sun"}),
      prism("rearGlass",[[x-22,49],[x-13,66],[x-5,66],[x-5,49]],{y:10,t:2,tone:"dark thin"}),
      prism("frontGlass",[[x-1,49],[x-1,66],[x+8,66],[x+21,49]],{y:10,t:2,tone:"dark thin"})];
    for(const i of [-1,1]){
      const cx=x+i*24;
      B.push({id:"wheel"+i,...WHEEL,x:cx-13,y:15,z:10,w:26,d:8,h:26,tone:"dark",rot:-24*sq(S.t)/13},
        {id:"hub"+i,...WHEEL,p:circleP(5),x:cx-7,y:24,z:16,w:14,d:3,h:14,tone:"sun",rot:-24*sq(S.t)/13});
    }
    return {B,L:[0,4,9,16].map(i=>({id:"m"+i,x:-196+24*i,y:64,z:0,dy:32,text:i+" m"})),V:[[-250,-48,100],[250,64,0]]};
  }
  function slope(S){
    const h=S.h,m=h?delta(h)/h:4;
    const g=graph(sq,0,3,140,31,0,10,"초","거리(m)");
    g.W.push([g.point(2,0),g.point(2,4),g.point(0,4)]);
    if(h) g.W.push(path([g.point(2,4),g.point(2+h,4),g.point(2+h,sq(2+h))],"bad"));
    if(h>.12) g.B.push(dot("end",g.point(2+h,sq(2+h)),"bad",6));
    return tangent(g,2,4,m,1);
  }
  return {id:"speed",title:"순간의 빠르기",sub:"앞으로만 가는 자동차의 속도계를 거리 기록으로 읽어 봐요.",legend:example,
    init:()=>({step:0,t:0,h:1}),enter:S=>{S.t=S.step===0?0:3;S.h=[1,1,1,.5,0][S.step];},
    acts:{drive:(S,dt)=>{if(S.t>=4) S.t=0; S.t=Math.min(4,S.t+dt);return S.t<4;}},
    goals:[["거리 기록 읽기",0],["평균 속도 계산하기",1],["극한으로 순간 속도 찾기",4]],
    hud:S=>S.step===0?[["시간",fmt(S.t,2)+"초"],["거리",fmt(sq(+fmt(S.t,2)),2)+" m",1]]:
      S.h?[["간격",S.h+"초"],["이동",fmt(delta(S.h),6)+" m"],["평균 속도",fmt(delta(S.h)/S.h)+" m/s",1]]:[["시각","2초"],["순간 속도","4 m/s",1]],
    steps:[
      {n:"거리",k:"직접 해보기",h:"같은 1초에 얼마나 갈까요?",
       b:"<p>출발한 지 t초 뒤에 간 거리가 <b>t²미터</b>예요. 1초에 1 m, 2초에 4 m, 3초에 9 m 지점을 지나가요.</p>",
       c:S=>ctl(range("시간","t",S.t,0,4,.01,fmt(S.t,2)+"초","출발","4초")+playBtn("drive","달리기",16)),scene:road},
      {n:"평균",k:"개념",h:"이동한 거리를 시간으로 나눠요",
       b:"<p>2초부터 3초까지 9 − 4 = 5 m를 갔어요. 1초 동안 한 방향으로 5 m를 갔으니 <b>평균 속도는 5 m/s</b>예요.</p><p>거리 그래프에서 두 시각의 점을 이은 노란 선의 기울기와 같아요.</p>",scene:slope},
      {n:"간격",k:"직접 해보기",h:"2초에 더 가까이 가 봐요",
       b:"<p>빨간 선의 가로 길이는 시간 간격, 세로 길이는 이동 거리예요. 끝 시각을 당겨 보세요.</p>",
       c:S=>ctl(range("시간 간격","h",S.h,.04,1,.01,S.h+"초","0.04초","1초"))+
        `<p>${fmt(sq(2+S.h))} − 4 = ${fmt(delta(S.h))} m<br>${fmt(delta(S.h))} ÷ ${S.h} = <b>${fmt(4+S.h)} m/s</b></p>`,scene:slope},
      {n:"계산표",k:"원리",h:"평균 속도가 어디로 갈까요?",
       b:"<p>2초부터 간격을 줄일수록 평균 속도가 <b>4 m/s</b>에 가까워져요.</p>",
       c:()=>table(["간격(초)","이동(m)","평균(m/s)"],gaps.map(h=>[h,fmt(delta(h),6),fmt(delta(h)/h)])),scene:slope},
      {n:"극한",k:"개념",h:"다가가는 값이 극한이에요",
       b:"<p>간격 h가 0이 아닐 때 평균 속도는 ((2+h)² − 4) ÷ h = <b>4+h</b>예요.</p><p>h가 양쪽에서 0에 다가갈 때 이 값의 극한은 4예요. 이게 바로 2초일 때의 <b>순간 속도</b>예요.</p>",scene:slope}
    ]};
})();

const L2=(()=>{
  function curve(S){
    const x=S.x,g=graph(sq,-2,2,108,42,-4,5);
    if(S.step>=2){
      g.W.push([g.point(x,sq(x)),g.point(x,2*x)],path([g.point(-2,-4),g.point(x,2*x)],"bad"));
      g.B.push(dot("slope",g.point(x,2*x),"bad",7));
    }
    return tangent(g,x,sq(x),2*x,.45);
  }
  function area(S){
    const d=80*S.h;
    return {B:[{id:"square",x:-120,y:-120,z:0,w:240,d:240,h:12,top:"3 × 3",tone:"acc"},
      {id:"strip1",x:120,y:-120,z:0,w:d,d:240,h:12,tone:"sun"},
      {id:"strip2",x:-120,y:120,z:0,w:240,d,h:12,tone:"sun"},
      {id:"corner",x:120,y:120,z:0,w:d,d,h:12,tone:"bad"}],V:[[200,200,0],[200,-120,0],[-120,200,0]]};
  }
  const slider=S=>range("점의 위치","x",S.x,-2,2,.01,fmt(S.x,2),"−2","2");
  return {id:"slope",title:"기울기가 알려 주는 것",sub:"한 점의 기울기를 읽고, 그 값을 모아 새 그래프를 그려요.",legend:"눈금 한 칸은 1이에요. 노란 선은 접선이에요.",
    init:()=>({step:0,x:1,h:1,n:0}),enter:S=>{S.x=[1,-1,-2,2][S.step]??1;S.h=S.step===4?1:.25;S.n=0;},
    acts:{trace:(S,dt)=>{if(S.x>=2) S.x=-2; S.x=Math.min(2,S.x+dt*.8);return S.x<2;}},
    goals:[["접선의 기울기 읽기",1],["도함수 그리기",2],["넓이로 미분 규칙 이해하기",5]],
    hud:S=>S.step<4?[["x",fmt(S.x,2)],["x²",fmt(sq(+fmt(S.x,2)),2)],["기울기",fmt(2*+fmt(S.x,2),2),1]]:
      S.step<6?[["늘어난 넓이",fmt(6*S.h+sq(S.h))],["넓이 변화 ÷ h",fmt(6+S.h),1]]:[["지수",S.n+2],["x = 2에서 기울기",(S.n+2)*2**(S.n+1),1]],
    steps:[
      {n:"접선",k:"개념",h:"한 점에서의 방향을 봐요",
       b:"<p>y = x² 위의 두 점을 가까이 가져가면 두 점을 잇는 선이 한 직선에 다가가요. 이 직선이 <b>접선</b>이에요.</p><p>x가 1일 때 접선은 오른쪽으로 1 갈 때 2만큼 올라가요.</p>",scene:curve},
      {n:"부호",k:"직접 해보기",h:"내려갈 때는 기울기가 음수예요",
       b:"<p>점을 왼쪽에서 오른쪽으로 옮겨 보세요. 접선이 수평이 되는 곳을 찾아봐요.</p>",
       c:S=>ctl(slider(S))+`<p>기울기가 ${S.x<0?"음수라 내려가요.":S.x>0?"양수라 올라가요.":"0이라 수평이에요."}</p>`,scene:curve},
      {n:"그리기",k:"직접 해보기",h:"기울기를 높이로 찍어 봐요",
       b:"<p>같은 x에서 접선의 기울기를 빨간 점의 높이로 써요. 점이 지나간 자리에 어떤 선이 남을까요?</p>",
       c:S=>ctl(slider(S)+playBtn("trace","그래프 그리기",16)),scene:curve},
      {n:"도함수",k:"원리",h:"기울기도 함수예요",
       b:"<p>x가 −1, 0, 1일 때 기울기는 −2, 0, 2예요. 빨간 직선은 <b>y = 2x</b>예요.</p><p>각 x에서 기울기를 구하는 일을 미분, 그렇게 얻은 함수를 <b>도함수</b>라고 해요.</p>",scene:curve},
      {n:"넓이",k:"원리",h:"정사각형을 조금 키워 봐요",legend:example,
       b:"<p>한 변이 3인 정사각형의 두 변을 따라 폭 h인 띠를 붙여요. 노란 띠 두 개의 넓이는 3h씩이에요.</p><p>빨간 모서리 h²까지 채우면 넓이가 <b>6h + h²</b>만큼 늘어요.</p>",scene:area},
      {n:"띠 줄이기",k:"직접 해보기",h:"얇아지는 모서리를 보세요",legend:example,
       b:"<p>늘어난 넓이를 h로 나누면 6+h예요. h가 0에 다가가면 6이 남아요. 한 변이 x라면 두 띠에서 <b>2x</b>가 남아요.</p>",
       c:S=>ctl(range("띠의 폭 h","h",S.h,.04,1,.01,S.h,"0.04","1")),scene:area},
      {n:"거듭제곱",k:"직접 해보기",h:"지수를 앞으로 꺼내요",legend:"왼쪽은 함수, 오른쪽은 도함수예요.",
       b:"<p>양의 정수 n에 대해 xⁿ을 미분하면 <b>n·xⁿ⁻¹</b>이에요. (x+h)ⁿ에서 xⁿ을 빼고 h로 나눠요. h가 0에 다가가면 h를 한 번씩 골랐던 n개 항만 남아요.</p>",
       c:S=>ctl(picks("지수 n","n",["2","3","4","5"],S.n)),
       scene:S=>{const B=row([["x²","x³","x⁴","x⁵"][S.n],{t:["2x","3x²","4x³","5x⁴"][S.n],tone:"sun"}],{gap:90,h:62});
         const n=S.n+2,v=n*2**(n-1);
         B.push(...bars(B[1],[v],{unit:2,tones:["acc"]}));
         return {B,W:[{from:"tok0",to:"tok1",tone:"acc",arrow:1,z:30}],L:[above(B[2],"기울기 "+v,{dy:-38})]};}}
    ]};
})();

// 정사각형 종이에서 잘라 낸 네 모서리와 접어 올릴 네 날개
const L3=(()=>{
  const side=x=>12-2*x, volume=x=>x*sq(side(x)), rate=x=>side(x)*(12-6*x);
  function box(S){
    const a=14*side(S.x),h=28*S.x,B=[{id:"base",x:-a,y:-a,z:0,w:2*a,d:2*a,h:4,tone:"acc"}];
    for(const i of [-1,1]){
      const edge=i<0?-a-h:a,fold=i<0?-a-3:a;
      const p=S.step?fold:edge,t=S.step?3:h,H=S.step?h+4:4;
      B.push({id:"end"+i,x:p,y:-a,z:0,w:t,d:2*a,h:H,tone:"sun"},
        {id:"wall"+i,x:-a,y:p,z:0,w:2*a,d:t,h:H,tone:"sun"});
      if(!S.step) for(const j of [-1,1]) B.push({id:"cut"+i+j,x:edge+i*12,y:(j<0?-a-h:a)+j*12,z:0,w:h,d:h,h:4,tone:"bad"});
    }
    return {B,V:[[-180,-180,0],[180,180,0],[-180,180,0],[180,-180,0]]};
  }
  function peak(S){
    const g=graph(volume,0,6,72,2,0,144,"자른 길이","부피");
    g.L.push(label("maxVolume",-270,256,"128"),label("bestCut",-72,0,"2 cm",38));
    g.W.push([g.point(S.x,0),g.point(S.x,volume(S.x))]);
    return tangent(g,S.x,volume(S.x),rate(S.x),.38);
  }
  const cut=S=>ctl(range("자른 길이 x","x",S.x,.5,5.5,.1,S.x+" cm","0.5","5.5"));
  const reset=S=>{S.x=2;S.moves=0;};
  return {id:"best",title:"가장 좋은 지점 찾기",sub:"종이 한 장으로 가장 많이 담을 수 있는 상자를 만들어요.",legend:"종이 두께를 무시한 예시예요. 길이는 cm예요.",
    init:()=>({step:0,x:1,moves:0}),enter:S=>{reset(S);S.x=[1,1,3,2,0,2][S.step];},
    acts:{down:S=>{S.x-=.25*2*S.x;S.moves++;},reset},
    goals:[["부피 계산하기",1],["최대가 되는 길이 찾기",3],["기울기 0의 의미",4],["경사 하강 해 보기",5]],
    hud:S=>S.step<4?[["밑변",fmt(side(S.x))+" cm"],["높이",S.x+" cm"],["부피",fmt(volume(S.x))+" cm³",1]]:
      [["x",fmt(S.x,6)],["함숫값",fmt(S.step===4?S.x**3:sq(S.x),6)],["기울기",fmt(S.step===4?3*sq(S.x):2*S.x,6),1]],
    steps:[
      {n:"자르기",k:"직접 해보기",h:"네 귀퉁이를 똑같이 잘라요",
       b:"<p>한 변이 12 cm인 종이에서 한 변이 x인 정사각형 네 개를 잘라요. 양쪽에서 x씩 줄어 밑변은 <b>12 − 2x</b>가 돼요.</p>",c:cut,scene:box},
      {n:"접기",k:"직접 해보기",h:"높이면 더 많이 담길까요?",
       b:"<p>노란 날개를 접으면 높이가 x가 돼요. 높이를 키울수록 바닥은 작아져요.</p>",
       c:S=>cut(S)+`<p>밑넓이 × 높이<br>${fmt(side(S.x))}² × ${S.x} = <b>${fmt(volume(S.x))} cm³</b></p>`,scene:box},
      {n:"비교",k:"원리",h:"부피가 다시 줄어들어요",
       b:"<p>부피 V = x(12 − 2x)²을 계산해 봐요. 2 cm에서 3 cm로 늘리니 오히려 20 cm³가 줄어요.</p>",
       c:()=>table(["자른 길이","밑넓이","부피"],[1,2,3,4].map(x=>[x,sq(side(x)),volume(x)])),scene:peak},
      {n:"최대",k:"직접 해보기",h:"기울기가 양수에서 음수로",
       b:"<p>부피를 미분하면 (12 − 2x)(12 − 6x)예요. 0과 6 사이에서 2를 지나면 기울기가 양수에서 음수로 바뀌어요.</p><p>그래서 <b>2 cm에서 최대 128 cm³</b>예요.</p>",
       c:S=>cut(S)+`<p>지금 기울기는 <b>${fmt(rate(S.x))}</b>예요.</p>`,scene:peak},
      {n:"반례",k:"직접 해보기",h:"평평하면 가장 높거나 낮을까요?",legend:"y = x³의 접선을 따라가요.",
       b:"<p>x³의 기울기는 3x²이에요. 0에서 잠시 수평이지만 왼쪽과 오른쪽에서 모두 올라가요. <b>최대도 최소도 아니에요.</b></p>",
       c:S=>ctl(range("x","x",S.x,-1.5,1.5,.1,S.x,"−1.5","1.5")),
       scene:S=>tangent(graph(x=>x**3,-2,2,100,26,-8,8),S.x,S.x**3,3*sq(S.x),.4)},
      {n:"경사 하강",k:"직접 해보기",h:"기울기와 반대로 한 걸음씩",legend:"y = x²에서 가장 낮은 곳을 찾아요.",
       b:"<p>x²의 기울기 2x에 0.25를 곱해 x에서 빼요. 이렇게 낮은 쪽으로 조금씩 가는 방법이 <b>경사 하강</b>이에요.</p>",
       c:S=>ctl((S.moves<8?act("down","한 걸음"):"")+act("reset","처음으로",1))+
         `<p>${S.moves}걸음째예요. ${S.moves<8?"다음 x는 "+fmt(S.x,8)+" − 0.25 × "+fmt(2*S.x,8)+" = <b>"+fmt(S.x/2,8)+"</b>예요.":"바닥인 0에 가까워졌어요."}</p>`,
       scene:S=>{const g=graph(sq,-2.5,2.5,84,44,0,7);
         for(let i=0;i<S.moves;i++){const x=2/2**i;g.W.push(path([g.point(x,sq(x)),g.point(x/2,sq(x/2))],"bad"));}
         return tangent(g,S.x,sq(S.x),2*S.x,.45);}}
    ]};
})();

const L4=(()=>{
  const counts=[2,4,8,16,32,64];
  function pieces(n,kind){
    const d=3/n;
    return seq(n,i=>{
      const x=d*i,y=x+d,l=sq(x),r=sq(y);
      const a=kind===1?r:l,b=kind===0?l:r;
      return {x,y,a,b,area:d*(a+b)/2};
    });
  }
  const sum=(n,k)=>pieces(n,k).reduce((s,p)=>s+p.area,0);
  function picture(S){
    const n=counts[S.i],g=graph(sq,0,3,146,32,0,10,"x = 3","x²",true);
    // 각 조각의 앞면을 곡선과 같은 좌표계로 맞춰요.
    const front=(x,y)=>{const [u,,z]=g.point(x,y);return [u,z];};
    pieces(n,S.kind).forEach(({x,y,a,b},i)=>{
      if(a+b===0) return;
      const p=[front(x,0),front(y,0),front(y,b)];
      if(a) p.push(front(x,a));
      g.B.push(prism("slice"+i,p,{y:-5,t:5,tone:(i%2?"sun":"")+" thin"}));
    });
    return g;
  }
  const more=S=>ctl(range("칸 수","i",S.i,0,5,1,counts[S.i]+"칸","2칸","64칸"));
  return {id:"area",title:"쌓아서 넓이 구하기",sub:"0부터 3까지 곡선 y = x² 아래의 넓이를 재요.",legend:"가로와 세로의 눈금은 각각 1씩이에요. 합은 소수 넷째 자리까지 표시해요.",
    init:()=>({step:0,i:0,kind:1}),enter:S=>{S.i=[0,1,2,1,3,5][S.step];S.kind=S.step<3?1:2;},
    changed:(S,k)=>{if(k==="i") S.i=Math.round(S.i);},acts:{},
    goals:[["직사각형 넓이 더하기",0],["칸 수와 오차의 관계",2],["사다리꼴과 비교하기",4],["정적분의 뜻",5]],
    hud:S=>{const n=counts[S.i],s=sum(n,S.kind);return [["칸 수",n],["한 칸 폭",fmt(3/n,6)],["넓이 합",fmt(s),1]];},
    steps:[
      {n:"두 칸",k:"개념",h:"오른쪽 끝에 높이를 맞춰요",
       b:"<p>폭이 1.5인 두 칸으로 나눠요. 오른쪽 끝 높이는 1.5²과 3²이에요.</p><p>두 직사각형의 넓이 합은 1.5 × (2.25 + 9) = <b>16.875</b>예요. 곡선 위로 튀어나온 부분도 셌어요.</p>",scene:picture},
      {n:"양 끝",k:"직접 해보기",h:"왼쪽 끝을 쓰면 어떨까요?",
       b:"<p>곡선이 계속 올라가요. 왼쪽 높이를 쓰면 모자라고, 오른쪽 높이를 쓰면 넘쳐요.</p>",
       c:S=>ctl(picks("높이를 잴 곳","kind",["왼쪽","오른쪽"],S.kind))+`<p>${S.kind?"네 칸 모두 곡선 위로 나와요.":"첫 칸의 높이는 0이라 비어 보여요."}</p>`,scene:picture},
      {n:"잘게 나누기",k:"직접 해보기",h:"빈틈과 튀어나온 부분을 줄여요",
       b:"<p>칸을 두 배씩 늘려 보세요. 실제 넓이를 사이에 둔 두 합이 가까워져요.</p>",
       c:S=>more(S)+table(["왼쪽 합","오른쪽 합"],[[0,1].map(k=>fmt(sum(counts[S.i],k)))]),scene:picture},
      {n:"사다리꼴",k:"원리",h:"두 끝을 곧게 이어요",
       b:"<p>양 끝 높이의 평균에 폭을 곱하면 사다리꼴 넓이가 돼요. 첫 칸은 왼쪽 높이가 0인 삼각형이에요.</p><p>네 칸의 합은 왼쪽 합과 오른쪽 합의 평균인 <b>9.28125</b>예요.</p>",scene:picture},
      {n:"오차",k:"직접 해보기",h:"어느 쪽이 9에 가까울까요?",
       b:"<p>정확한 넓이는 9예요. 이 곡선에서는 같은 칸 수로도 사다리꼴의 오차가 더 작아요.</p>",
       c:S=>more(S)+ctl(picks("그리는 방법","kind",["왼쪽","오른쪽","사다리꼴"],S.kind))+
         `<p>9와의 차이는 약 <b>${fmt(Math.abs(sum(counts[S.i],S.kind)-9))}</b>예요.</p>`,scene:picture},
      {n:"정적분",k:"원리",h:"더한 값이 다가가는 넓이",
       b:"<p>칸의 폭을 0에 가깝게 줄이면 세 방법 모두 9에 다가가요. 이 넓이를 <b>0부터 3까지 x²의 정적분</b>이라고 해요.</p><p>x³/3을 미분하면 x²이에요. 다음 레슨에서 왜 3³/3 − 0³/3으로 넓이를 구할 수 있는지 봐요.</p>",
       c:()=>table(["칸","오른쪽","사다리꼴"],[4,16,64].map(n=>[n,fmt(sum(n,1)),fmt(sum(n,2))])),scene:picture}
    ]};
})();

const L5=(()=>{
  const water=t=>2*t+sq(t),flow=t=>2+2*t;
  function distance(S){
    const t=S.t;
    if(S.step===2) return tangent(graph(sq,0,4,104,18,0,18,"시간(초)","거리(m)"),t,sq(t),2*t,.42);
    const g=graph(x=>2*x,0,4,104,36,0,9,"시간(초)","속도(m/s)",true);
    const n=S.step?1:4;
    for(let i=0;i<n;i++){
      const a=i*t/n,b=(i+1)*t/n;
      const p=[[a,0],[b,0],[b,2*b]];
      if(a) p.push([a,2*a]);
      g.B.push(prism("part"+i,p.map(([x,y])=>{const [u,,z]=g.point(x,y);return [u,z];}),{y:-6,t:6,tone:i%2?"":"sun"}));
    }
    g.B.push(dot("cursor",g.point(t,2*t)));
    return g;
  }
  function tank(S){
    const a=S.step===4?2:S.step===5?1:0,b=S.step===4?a+S.h:S.t;
    const z=t=>10+10*water(t);
    const B=[{id:"foot",...CYL,x:-111,y:-111,z:0,w:222,d:222,h:10,tone:"dark"},
      {id:"water",...CYL,x:-100,y:-100,z:10,w:200,d:200,h:z(a||b)-10,tone:"acc"},
      {id:"inlet",...CYL,x:-204,y:-20,z:0,w:40,d:40,h:310,tone:"dark"},
      {id:"joint",...CYL,x:-210,y:-26,z:310,w:52,d:52,h:10,tone:"sun"},
      prism("arm",[[-204,320],[-204,340],[-198,354],[-184,360],[0,360],[14,354],[20,340],[20,320]],{y:-20,t:40,tone:"dark"}),
      {id:"pipe",...CYL,x:-25,y:-25,z:306,w:50,d:50,h:14,tone:"dark"},
      {id:"tap",...CYL,x:-34,y:-34,z:290,w:68,d:68,h:16,tone:"sun"}];
    if(a) B.push({id:"extra",...CYL,x:-100,y:-100,z:z(a),w:200,d:200,h:z(b)-z(a),tone:"sun"});
    const r=flow(b)*1.7;
    B.push({id:"stream",...CYL,x:-r,y:-r,z:z(b),w:2*r,d:2*r,h:290-z(b),tone:"acc thin"});
    const W=[path([...circleP(64),[.5,0]].map(([x,y])=>[210*x,210*y,270]),"solid")];
    for(const i of [-1,1]) W.push(path([[74*i,-74*i,10],[74*i,-74*i,270]]));
    return {B,W,V:[[0,0,370],[110,110,0]],L:[{id:"amount",x:220,y:0,z:z(b)+110,dy:0,text:fmt(water(b))+" L",tone:"sun"}]};
  }
  const time=(S,min=1)=>ctl(range("시각 t","t",S.t,min,4,.1,S.t+"초",min+"초","4초"));
  return {id:"pair",title:"미분과 적분은 짝이에요",sub:"지금 얼마나 빠른지와 지금까지 얼마나 쌓였는지를 연결해요.",legend:example,
    init:()=>({step:0,t:4,h:1}),enter:S=>{S.t=[4,3,3,2,2,3][S.step];S.h=1;},acts:{},
    goals:[["속도를 쌓아 거리 구하기",1],["거리에서 속도 되찾기",2],["물의 양과 유입 속도 연결하기",4],["미적분학의 기본 정리",5]],
    hud:S=>{const t=S.step===4?2+S.h:S.t;
      if(S.step<3) return [["시간",t+"초"],["속도",fmt(2*t)+" m/s",S.step===2],["거리",fmt(sq(t))+" m",S.step!==2]];
      if(S.step===4) return [["추가된 물",fmt(water(t)-water(2))+" L"],["평균 유입",fmt((water(t)-water(2))/S.h)+" L/s",1]];
      return [["시각",t+"초"],["유입 속도",fmt(flow(t))+" L/s"],["물의 양",fmt(water(t))+" L",1]];},
    steps:[
      {n:"1초씩",k:"개념",h:"속도 그래프 아래에 거리가 있어요",
       b:"<p>첫 레슨의 자동차는 t초에 속도가 2t m/s예요. 매초 일정한 비율로 빨라지니 양 끝 속도의 평균에 1초를 곱해요.</p><p>네 조각의 넓이를 더하면 1 + 3 + 5 + 7 = <b>16 m</b>예요.</p>",scene:distance},
      {n:"적분",k:"직접 해보기",h:"삼각형이 자라면 거리도 늘어요",
       b:"<p>속도를 0초부터 t초까지 적분해요. 밑변이 t, 높이가 2t인 삼각형의 넓이가 곧 이동 거리예요.</p>",
       c:S=>time(S)+`<p>${S.t} × ${fmt(2*S.t)} ÷ 2 = <b>${fmt(sq(S.t))} m</b></p>`,scene:distance},
      {n:"미분",k:"직접 해보기",h:"이번에는 거리에서 출발해요",
       b:"<p>방금 구한 거리 t²을 미분하면 <b>2t</b>예요. 거리 그래프에서 노란 접선의 기울기를 읽으면 원래 속도가 나와요.</p>",
       c:S=>time(S)+`<p>2 × ${S.t} = <b>${fmt(2*S.t)} m/s</b></p>`,scene:distance},
      {n:"물탱크",k:"직접 해보기",h:"매초 더 세게 물을 틀어요",
       b:"<p>처음엔 빈 탱크에 t초일 때 초당 2+2t L씩 물이 들어와요. 새는 물은 없어요. 시간을 늘리면 물줄기가 굵어지고 수면이 올라가요.</p>",
       c:S=>time(S)+`<p>물의 양 A(t) = 2t + t²<br>= ${fmt(2*S.t)} + ${fmt(sq(S.t))} = <b>${fmt(water(S.t))} L</b></p>`,scene:tank},
      {n:"변화율",k:"직접 해보기",h:"새로 들어온 물만 재 봐요",
       b:"<p>2초 뒤부터 h초 동안 들어온 노란 부분은 6h+h² L예요. h로 나누면 평균 유입 속도는 6+h예요.</p>",
       c:S=>ctl(range("간격 h","h",S.h,.04,1,.01,S.h+"초","0.04초","1초"))+
         "<p>간격을 줄이면 2초의 유입 속도인 <b>6 L/s</b>에 다가가요.</p>",scene:tank},
      {n:"기본 정리",k:"직접 해보기",h:"두 시각의 양을 빼면 돼요",
       b:"<p>연속인 속도를 적분해 쌓은 양을 미분하면 원래 속도가 나와요. 거꾸로 속도의 정적분은 <b>끝의 양 − 처음의 양</b>이에요. 미적분학의 기본 정리예요.</p>",
       c:S=>time(S,2)+`<p>1초부터 ${S.t}초까지 들어온 물<br>양의 차이 = ${fmt(water(S.t))} − 3 = <b>${fmt(water(S.t)-3)} L</b><br>평균 속도 × 시간 = ${fmt((flow(1)+flow(S.t))/2)} × ${fmt(S.t-1)} = <b>${fmt((flow(1)+flow(S.t))*(S.t-1)/2)} L</b></p>`,scene:tank}
    ]};
})();

startApp("calc",[L1,L2,L3,L4,L5]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
