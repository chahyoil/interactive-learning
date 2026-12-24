"use strict";

const [ITERATE,MANDEL,JULIA,NEWTONFRAC,FRACDIM]=(()=>{
  // 정면에서 읽는 복소평면과 입체 받침대
  SIZE.complex4Plot=[104,104,341];
  ART.complex4Plot=(w,d,h,o)=>cube(2,2,0,100,100,12,MAT.steel)+cube(33,33,12,38,38,54,MAT.navy)+
    `<g transform="translate(0 -154)">
      <rect x="-231" y="-177" width="466" height="370" rx="19" fill="#425675" stroke="#132842" stroke-width="3"/>
      <rect x="-235" y="-183" width="464" height="368" rx="18" fill="#12243e"/>
      <rect x="-220" y="-165" width="440" height="330" fill="#edf7fc"/>
      <svg x="-220" y="-165" width="440" height="330" viewBox="-220 -165 440 330">${o.renderPlot()}</svg>
      <circle cx="204" cy="175" r="4" fill="#56e3c2"/>
    </g>`;
  const ink="#182d4a", gold="#ffbd45", blue="#2462b6", colors=["#2c71c6","#099786","#dd6249"];
  const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${ink}" stroke-width="2"/>`;
  const path=(s,c=blue,w=3,f="none")=>`<path d="${s}" stroke="${c}" stroke-width="${w}" fill="${f}" stroke-linejoin="round"/>`;
  const label=(x,y,t)=>`<text x="${x}" y="${y}" text-anchor="middle" style="font:bold 17px sans-serif;fill:${ink}">${t}</text>`;
  // 매 프레임 긴 SVG 문자열 대신 그림 번호만 비교해요.
  let revision=0;
  const plot=(s,t)=>{
    const b=part("complex4Plot","screen",0,0,{revision:++revision,renderPlot:()=>s});
    return {B:[b],L:[under(b,t,{dy:84})],V:[[-140,140,0],[140,-140,0]]};
  };
  const fmt=x=>String(+x.toFixed(4)).replace("-","−");
  const str=([x,y])=>!+y.toFixed(4)?fmt(x):fmt(x)+(y<0?" − ":" + ")+fmt(Math.abs(y))+"i";
  const mag=z=>Math.hypot(...z), zero=[0,0];
  function orbit(z,[a,b],limit){
    const list=[z];
    for(let j=0;j<limit&&mag(z)<=2;j++){
      const [x,y]=z;
      list.push(z=[x*x-y*y+a,2*x*y+b]);
    }
    return list;
  }
  const roots=[[1,0],[-.5,Math.sqrt(3)/2],[-.5,-Math.sqrt(3)/2]];
  const names=["파랑","청록","주황"];
  function newton(x,y,limit=40){
    const list=[[x,y]];
    while(true){
      const root=roots.findIndex(([a,b])=>(x-a)**2+(y-b)**2<1e-8);
      if(root>=0||list.length===limit+1||(!x&&!y))return {root,list};
      const q=(x*x+y*y)**2;
      [x,y]=[(2*x+(x*x-y*y)/q)/3,(2*y-2*x*y/q)/3];
      list.push([x,y]);
    }
  }
  function plane(list,caption,r=1,targets=[]){
    const u=145/Math.max(1.25,r,...list.map(mag)), xy=([x,y])=>[x*u,-y*u];
    let s=path("M-213 0H213M0 -158V158","#96abc2",2)+label(193,-10,"실수")+label(27,-140,"허수");
    if(r)s+=`<circle r="${u*r}" fill="none" stroke="#51a59f" stroke-width="2" stroke-dasharray="6 4"/>`;
    targets.forEach((z,i)=>s+=dot(...xy(z),11,colors[i]));
    s+=path("M"+list.map(xy).join(" L"),blue);
    list.forEach((z,i)=>s+=dot(...xy(z),i===list.length-1?8:5,i===list.length-1?gold:"#fff"));
    return plot(s,caption);
  }
  // 같은 색이 이어지는 가로 구간을 한 묶음으로 그려요.
  const bands=["#daf1fc","#a7ddea","#6ac8d2","#329cb6","#26689e","#554e9d","#e78257","#ffd272"];
  const raster=memo((kind,a,b,cx,cy,zoom,limit,mode)=>{
    const lines={}, u=72*zoom;
    for(let j=-165;j<165;j++){
      let start=-220,last="";
      for(let i=-220;i<=220;i++){
        let fill="";
        if(i<220){
          const re=cx+(i+.5)/u, im=cy-(j+.5)/u;
          if(kind==="N"){
            const {list,root}=newton(re,im,limit);
            fill=root<0?ink:colors[root]+(mode?["ff","dc","b8","94","70"][Math.min(4,Math.floor(list.length/4))]:"");
          }else{
            let x=kind==="M"?0:re,y=kind==="M"?0:im,n=0;
            const A=kind==="M"?re:a,B=kind==="M"?im:b;
            while(x*x+y*y<=4&&n<limit){
              const t=x*x-y*y+A;
              y=2*x*y+B;x=t;n++;
            }
            fill=x*x+y*y<=4?ink:mode?bands[n%8]:bands[0];
          }
        }
        if(fill!==last){
          if(last)lines[last]=(lines[last]||"")+`M${start} ${j}h${i-start}v1H${start}Z`;
          start=i;last=fill;
        }
      }
    }
    return Object.entries(lines).map(([c,s])=>`<path fill="${c}" shape-rendering="crispEdges" d="${s}"/>`).join("");
  });
  function map(kind,caption,{c=zero,center=[kind==="M"?-.6:0,0],zoom=1,limit=kind==="N"?32:80,mode=1,marks=[]}={}){
    let s=raster(kind,...c,...center,zoom,limit,mode);
    marks.forEach(([x,y],i)=>s+=dot((x-center[0])*72*zoom,(center[1]-y)*72*zoom,7,i?"white":gold));
    return plot(s,caption);
  }
  const choose=(t,a,v=0)=>({v,ui:i=>picks(t,"v",a,i)});
  const slide=(t,min,max,v=min,out=String)=>({v,ui:i=>range(t,"v",i,min,max,1,out(i),out(min),out(max))});
  const count=(n)=>({v:0,max:n,ui:i=>act("advance",i===n?"처음부터":"한 걸음 더")});
  function step(n,h,b,control,run,r){
    let last,key;
    const get=S=>{const value=S.v+3*(S.answer||0);if(!last||key!==value)last=run(key=value);return last;};
    return {n,h,b:"<p>"+b+"</p>",k:"직접 해보기",control,r,
      c:S=>ctl(control.ui(S.v,S.answer))+"<p>"+get(S)[0]+"</p>",scene:S=>get(S)[1],hud:S=>get(S)[2]};
  }
  function lesson(id,title,sub,key,steps){
    const init=()=>({step:0,part:0,v:steps[0].control.v});
    return {id,title,sub,key,legend:SIM,init,steps,enter:S=>{S.v=steps[S.step].control.v;S.answer=0;},
      acts:{advance:S=>{S.v=(S.v+1)%(steps[S.step].control.max+1);}},
      goals:[0,2,4,6].map(i=>[steps[i].h,i]),hud:S=>steps[S.step].hud(S)};
  }
  const hud=(k,v,t,w)=>[[k,v,0],[t,w,1]];
  function trace(list,text,r=1){
    const z=list.at(-1);
    return [text,plane(list,"노란 점  "+str(z),r),hud("반복",list.length-1+"번","현재 크기",fmt(mag(z)))];
  }
  const it=lesson("iterate-map","복소수를 반복해서 제곱하기","계산한 답을 다시 넣으면 점이 어디로 갈까요?","궤도 반복 탈출 단위원",[
    step("다시 넣기","답을 다음 칸에 넣어요","계산기에 방금 나온 답을 다시 넣듯 <b>z² + c</b>를 반복해요. z = 0, c = 1로 시작해요.",count(3),i=>{
      const l=orbit(zero,[1,0],i);
      return trace(l,i?str(l[i-1])+"² + 1 = "+str(l[i])+"이에요.":"0을 제곱하고 1을 더해 보세요.",2);
    }),
    step("허수 제곱","i를 넣어 제곱해요","이번엔 c = 0이에요. i² = −1을 써서 다음 점을 먼저 짐작해 봐요.",count(3),i=>trace(orbit([0,1],zero,i),["첫 점은 i예요.","i² = −1이에요.","(−1)² = 1이에요.","1² = 1이라 이제 멈춰 있어요."][i])),
    step("안과 밖","크기가 줄까요, 커질까요?","c = 0이면 크기도 제곱돼요. 점선 원의 반지름은 1이에요.",choose("시작점",["0.5","1.1"]),i=>trace(orbit([i?1.1:.5,0],zero,3),i?"1보다 커서 끝없이 커져요.":"1보다 작아서 0에 가까워져요.")),
    step("경계 찾기","원 위에 남을 점을 골라요","c = 0일 때 크기가 1이면 각도가 두 배가 돼도 원 위에 남아요.",choose("시작점",["0.8i","i","1.2i"]),i=>trace(orbit([0,.8+i*.2],zero,2),["안으로 들어가요.","맞아요. i → −1 → 1도 크기는 1이에요.","원 밖으로 멀어져요."][i])),
    step("발자국","지나온 점을 이어요","발자국처럼 이어진 점을 <b>궤도</b>라고 해요. 0부터 제곱할 때마다 i를 더해요.",count(5),i=>{
      const l=orbit(zero,[0,1],i);return trace(l,l.map(str).join(" → ")+(i>=4?"로 두 점을 오가요.":" 순서예요."),2);
    }),
    step("c 바꾸기","같은 출발점에서 갈라져요","0부터 네 번까지 계산해요. 여기처럼 |c| ≤ 2이면 크기가 2를 넘는 순간 <b>탈출</b>이 확실해요.",slide("더할 c",-4,4,-2,n=>fmt(n/4)),i=>{
      const l=orbit(zero,[i/4,0],4);return trace(l,mag(l.at(-1))>2?"2를 넘어서 계산을 멈췄어요.":"네 번 안에는 탈출하지 않았어요.",2);
    },"크기가 r이면 다음 크기는 적어도 r² − 2예요. r > 2이면 이 값은 r보다 커요."),
    step("탈출 시각","처음 2를 넘는 때를 세요","c = 0.5예요. 0에서 한 번씩 나아가며 점선 원을 벗어나는 순간을 찾아요.",count(5),i=>trace(orbit(zero,[.5,0],i),i===5?"다섯 번째에 탈출했어요.":"아직 원 안이에요. 한 번 더 계산해요.",2))
  ]);

  const cs=[zero,[-1,0],[1,0]], choices=["0","−1","1"];
  const zoomer=slide("확대",0,7,0,i=>2**i+"배");
  const md=lesson("mandelbrot","만델브로 집합","0에서 출발해 더할 수 c를 지도에 표시해요.","만델브로 탈출 하트 원판",[
    step("후보 고르기","주소 하나에 궤도 하나예요","지도에 찍을 주소가 c예요. 0에서 출발해 끝없이 멀어지지 않는 c가 <b>만델브로 집합</b>에 들어가요.",choose("c",choices),i=>{
      const l=orbit(zero,cs[i],4);return trace(l,l.map(str).join(" → ")+(i===2?"로 탈출해요.":"처럼 되풀이돼요."),2);
    }),
    step("직접 판정","크기 2도 탈출일까요?","c = −2를 대입하면 0 → −2 → 2 → 2예요. 다음에도 2² − 2 = 2예요.",choose("집합에 들어갈까요?",["밖이에요","안이에요"]),i=>[i?"맞아요. 2에 머물러요.":"2를 넘지 않고 그대로예요.",map("M","노란 점  c = −2",{marks:[[-2,0]]}),hud("최대 크기",2,"반복되는 값",2)]),
    step("지도 칠하기","점마다 같은 검사를 해요","각 점을 c로 삼아요. 정한 횟수 안에 탈출하지 않은 점을 남색으로 칠해요.",slide("검사 횟수",1,16,3),i=>["검사를 늘리면 늦게 탈출하는 점도 밝아져요.",map("M","남색은 남은 후보",{limit:i,mode:0}),hud("시작점","0","한도",i+"번")]),
    step("물결무늬","탈출한 차례로 색을 정해요","비슷한 시각에 빠져나간 점들이 띠를 만들어요. 색을 켜고 바깥부터 따라가요.",choose("바깥 색",["한 가지","여덟 가지"]),i=>[i?"8번마다 같은 색이 돌아와요.":"탈출한 점은 연한 하늘색이에요.",map("M","80번까지 검사",{mode:i}),hud("색 주기",i?8:1,"시작점",0)]),
    step("작은 하트","왼쪽 더듬이를 확대해요","돋보기를 c = −1.75에 댔어요. 큰 몸통과 닮은 작은 모양을 찾아봐요.",zoomer,i=>["가로로 보이는 범위가 처음의 1/"+2**i+"이에요.",map("M","중심 −1.75",{center:[-1.75,0],zoom:2**i,limit:160}),hud("배율",2**i+"배","한도","160번")]),
    step("늦은 탈출","남색 점을 더 오래 살펴요","하트 오른쪽 끝은 0.25예요. 바로 옆 노란 점 0.26을 더 오래 계산해 봐요.",slide("한도",5,60,15),i=>{
      const l=orbit(zero,[.26,0],i),out=mag(l.at(-1))>2;
      return [out?(l.length-1)+"번 만에 탈출했어요.":"아직 결론을 내릴 수 없어요.",map("M","노란 점 0.26",{center:[.26,0],zoom:12,limit:i,marks:[[.26,0]]}),hud("한도",i,"탈출",out?"확인":"미확인")];
    }),
    step("하트와 원","두 덩이의 중심을 짚어요","큰 하트 안에선 한 점에 가까워지고 왼쪽 원판 안에선 두 점을 번갈아 찾아가요.",choose("표시할 c",["0","−1","−0.75"]),i=>{
      const x=[0,-1,-.75][i];return [["0은 하트 안에서 그대로예요.","반지름 0.25인 원판 중심이에요.","두 모양이 만나는 곳이에요."][i],map("M","실수축 위의 점",{mode:0,marks:[[x,0]],zoom:1.65}),hud("c",fmt(x),"첫 값",fmt(x))];
    })
  ]);
  const jc=[zero,[-1,0],[.5,0]], fixed=[-.8,.156];
  const jl=lesson("julia","줄리아 집합: c를 고정하고 시작점을 바꿔요","같은 규칙으로 출발점들의 운명을 비교해요.","줄리아 연결 대칭 회전",[
    step("자리 바꾸기","지도에 찍는 점이 달라져요","만델브로 지도에서는 c를 바꿨어요. 이번엔 c를 고정해요. 탈출하지 않는 시작점들이 채운 땅의 경계가 <b>줄리아 집합</b>이에요.",choose("c = −1에서 출발",["0","1","2"]),i=>trace(orbit([i,0],jc[1],4),i===2?"2² − 1 = 3으로 탈출해요.":"0과 −1을 오가게 돼요.",2)),
    step("첫 테두리","c가 0이면 원이 보여요","남색은 80번까지 남은 출발점이에요. c = 0일 때 실제 경계는 반지름 1인 원이에요.",choose("출발점",["0.5","1","1.5"]),i=>[["원 안에서 0으로 가요.","원 위의 1에 머물러요.","밖으로 멀어져요."][i],map("J","c = 0",{zoom:1.6,marks:[[(i+1)/2,0]],mode:0}),hud("시작 크기",(i+1)/2,"제곱",((i+1)/2)**2)]),
    step("모양 바꾸기","원을 양옆으로 늘려 봐요","더하는 실수 c를 왼쪽으로 옮겨요. 둥글던 가장자리에 어떤 굴곡이 생기나요?",slide("c",-12,0,-6,i=>fmt(i/10)),i=>[i?"왼쪽과 오른쪽이 거울처럼 마주 봐요.":"다시 원이 됐어요.",map("J","실수 c",{c:[i/10,0],zoom:1.35}),hud("c",fmt(i/10),"한도",80)]),
    step("연결 확인","0의 궤도가 실마리예요","z² + c에서 c가 만델브로 집합에 속하면 줄리아 집합이 한 덩어리로 이어져요. 밖이면 흩어져요.",choose("c",["0","−1","0.5"],1),i=>[["0에 머물러서 이어져요.","0과 −1을 오가서 이어져요.","0이 다섯 번 만에 탈출해 흩어져요."][i],map("J","시작점 지도",{c:jc[i],mode:0,zoom:1.35}),hud("c",jc[i][0],"연결",i===2?"흩어짐":"이어짐")]),
    step("반 바퀴","반대쪽 두 점을 비교해요","z와 −z는 제곱하면 같아요. c에 허수 부분이 있어도 두 점의 다음 위치가 같을까요?",choose("0.5와 −0.5의 다음 값",["달라요","같아요"]),i=>[(i?"맞아요. ":"두 제곱은 0.25예요. ")+"그래서 원점 둘레로 180° 돌려도 겹쳐요.",map("J","두 점은 서로 반대편",{c:fixed,marks:[[i?-.5:.5,0],[i?.5:-.5,0]]}),hud("회전","180°","다음 값",str([-.55,.156]))]),
    step("가지 확대","가는 가지를 따라가요","c = −0.8 + 0.156i로 고정해요. 원점 근처의 색 띠를 확대해 작은 굽이를 찾아요.",zoomer,i=>["확대할 때마다 새 출발점으로 180번까지 계산해요.",map("J","원점 부근",{c:fixed,zoom:2**i,limit:180}),hud("배율",2**i+"배","중심",0)]),
    step("그림 짝","흩어진 섬을 찾아요","세 지도 중 원도 아니고 한 덩어리로 이어지지도 않는 그림을 고르세요.",choose("c",["0","−1","0.5"]),i=>[["원의 둘레가 이어져요.","두 큰 잎 사이도 이어져요.","맞아요. 만델브로 집합 밖의 c예요."][i],map("J","남색 후보와 바깥 띠",{c:jc[i],zoom:1.4}),hud("c",jc[i][0],"0의 탈출",i===2?"5번":"없음")])
  ]);
  const starts=[[1.1,0],[0,1],[0,-1]], near=[.01,.01];
  const nt=lesson("newton-fractal","뉴턴 방법의 프랙탈","세 갈래로 나뉘는 시작점 지도를 그려요.","뉴턴 근 영역 근사 세제곱근",[
    step("한 걸음","근을 향해 답을 고쳐요","표적을 향해 조준을 고치듯 <b>뉴턴 방법</b>은 어림값을 고쳐요. z³ = 1에는 (2z + 1/z²) ÷ 3을 써요.",count(5),i=>{
      const l=newton(2,0,i).list,z=l.at(-1);
      return [i?"새 값은 약 "+str(z)+"이에요.":"2를 넣으면 (4 + 0.25) ÷ 3이에요.",plane(l,"노란 점은 현재 값",1,roots),hud("걸음",i,"세제곱",fmt(z[0]**3))];
    },"calc 앱의 접선 근사를 복소수에 썼어요. z = 0이면 0으로 나누게 돼서 멈춰요."),
    step("세 표적","세제곱하면 어디로 갈까요?","1장에서 본 1의 세제곱근은 원 위에 120°씩 떨어져 있어요. 각도를 세 배 해 봐요.",choose("근의 각도",["0°","120°","240°"]),i=>[i*120+"° × 3 = "+i*360+"°라서 1을 가리켜요.",plane([zero,roots[i]],names[i]+" 근",1,roots),hud("근",str(roots[i]),"세제곱","1")]),
    step("도착점","다른 곳에서 출발해요","세 근 중 하나와 거리가 0.0001보다 작아지면 도착으로 세요. 시작점을 바꿔 봐요.",choose("시작점",["1.1","i","−i"]),i=>{
      const {root,list}=newton(...starts[i]);return ["약 "+str(list.at(-1))+"에 도착해요.",plane(list,"마지막 위치는 노란 점",1,roots),hud("근",names[root],"걸음",list.length-1)];
    }),
    step("영역 칠하기","도착한 근의 색을 입혀요","파랑은 1, 청록은 위쪽 근, 주황은 아래쪽 근으로 가요. 32번 안에 못 찾으면 남색이에요.",choose("근 표시",names),i=>["노란 점이 "+names[i]+" 영역의 목적지예요.",map("N","세 근의 영역",{mode:0,marks:[roots[i]]}),hud("근",str(roots[i]),"각도",i*120+"°")]),
    step("세 갈래","원점 가까이를 확대해요","세 색이 만나는 곳에 더 작은 갈래가 숨어 있어요. 확대할 때마다 새 점을 계산해요.",zoomer,i=>["원점 자체에서는 다음 값을 구할 수 없어요.",map("N","원점 부근",{zoom:2**i,mode:0}),hud("배율",2**i+"배","한도",32)]),
    step("걸음 비교","어느 쪽이 더 오래 걸릴까요?","같은 거리 기준으로 세어 봐요. 색이 옅을수록 더 많은 걸음이 든 구간이에요.",choose("시작점",["1.1","0.01 + 0.01i"]),i=>{
      const z=i?near:starts[0],a=newton(...z);return ["첫걸음 뒤 크기는 약 "+fmt(mag(a.list[1]))+"예요.",map("N","노란 점에서 출발",{marks:[z]}),hud("도착",names[a.root],"걸음",a.list.length-1)];
    }),
    step("한도 바꾸기","늦게 도착하는 점을 찾아요","0.01 + 0.01i에서 시작해요. 한도를 늘리면 노란 점의 목적지를 언제 알 수 있을까요?",slide("최대 걸음",4,32,12),i=>{
      const a=newton(...near,i);return [a.root<0?"아직 근에 충분히 가깝지 않아요.":"주황 근까지 "+(a.list.length-1)+"걸음이에요.",map("N","남색은 미판정",{limit:i,marks:[near],mode:0}),hud("한도",i,"판정",names[a.root]||"보류")];
    })
  ]);

  const tri=[[0,-152],[76*Math.sqrt(3),76],[-76*Math.sqrt(3),76]];
  function koch(a,b,n){
    if(!n)return [a];
    const [x,y]=a,u=(b[0]-x)/3,v=(b[1]-y)/3;
    const q=[x+u,y+v],r=[x+2*u,y+2*v],t=[x+1.5*u+.5*Math.sqrt(3)*v,y+1.5*v-.5*Math.sqrt(3)*u];
    return [a,q,t,r].flatMap((p,i)=>koch(p,[q,t,r,b][i],n-1));
  }
  const snow=n=>plot(path("M"+tri.flatMap((a,i)=>koch(a,tri[(i+1)%3],n)).join("L")+"Z",blue,n>3?1:2,"#bce6f4"),"코흐 눈송이 "+n+"단계");
  function sieve(a,b,c,n){
    if(!n)return "M"+[a,b,c].join("L")+"Z";
    const mid=(p,q)=>p.map((v,i)=>(v+q[i])/2);
    return [[a,b,c],[b,c,a],[c,a,b]].map(([p,q,r])=>sieve(p,mid(p,q),mid(p,r),n-1)).join("");
  }
  const area=i=>plot(path(sieve([0,-148],[171,148],[-171,148],i),"none",0,"#138379"),"시에르핀스키 삼각형");
  const topics=["90° 회전","파형 분해","탈출 지도"], tools4=["i 곱하기","푸리에 계수","만델브로"];
  const fd=lesson("fractal-dim","프랙탈의 크기와 차원","작은 조각이 늘어날 때 길이와 넓이를 재요.","코흐 눈송이 시에르핀스키 차원 자기 유사",[
    step("한 변 바꾸기","가운데에 산을 세워요","종이를 접듯 선을 세 등분해요. 가운데 한 조각을 정삼각형의 다른 두 변으로 바꿔요.",count(2),i=>{
      const a=[-192,56],b=[192,56];return ["한 조각 길이는 처음의 1/"+3**i+"이에요.",plot(path("M"+[...koch(a,b,i),b].join("L"),blue,4),"한 변의 변화"),hud("단계",i,"조각",4**i+"개")];
    }),
    step("눈송이","세 변에도 산을 세워요","세 변에 같은 규칙을 거듭 쓰면 <b>코흐 눈송이</b>가 돼요. 새로 생긴 작은 변도 다시 바꿔요.",count(4),i=>["처음 세 변이 각각 "+4**i+"조각이 됐어요.",snow(i),hud("단계",i,"전체 조각",3*4**i)]),
    step("둘레 계산","개수와 길이를 곱해요","처음 한 변이 9 cm예요. 조각 수는 4배, 조각 길이는 ⅓배라서 둘레는 4/3배가 돼요.",choose("단계",["0","1","2"]),i=>{
      const n=3*4**i,l=9/3**i;return [n+" × "+l+" = "+n*l+" cm예요.",snow(i),hud("조각",n+"개","한 조각",l+" cm")];
    }),
    step("긴 테두리","둘레에 끝이 있을까요?","시작 둘레 27 cm에 4/3을 계속 곱해요. 눈송이가 좁은 틀 안에 있어도 둘레는 한없이 커져요.",slide("단계",0,6,3),i=>["27 × (4/3)"+["⁰","¹","²","³","⁴","⁵","⁶"][i]+" ≈ "+fmt(27*(4/3)**i)+" cm예요.",snow(i),hud("조각",num(3*4**i),"둘레(cm)",fmt(27*(4/3)**i))]),
    step("차원 재기","세 배 확대하면 몇 조각일까요?","닮은 조각이 N개면 3의 몇 제곱이 N인지 찾아요. 이 지수가 <b>자기 유사 차원</b>이에요.",choose("모양",["직선","코흐 곡선","정사각형"],1),i=>{
      const n=[3,4,9][i],d=fmt(Math.log(n)/Math.log(3));
      const drawing=i===2?seq(9,j=>`<rect x="${j%3*88-130}" y="${Math.floor(j/3)*88-130}" width="84" height="84" fill="${j%2?blue:"#51afa6"}"/>`).join(""):[[-180,52],...(i?[[-60,52],[0,-52],[60,52]]:[[-60,52],[60,52]]),[180,52]].map((a,j,l)=>j?path("M"+l[j-1]+"L"+a,j%2?blue:"#51afa6",8):"").join("");
      return ["log "+n+" ÷ log 3 ≈ "+d+"이에요.",plot(drawing,"첫 분할"),hud("닮은 조각",n,"차원",d)];
    },"코흐 곡선은 이 규칙을 끝없이 반복한 모양이에요. 유한 단계의 꺾은선 자체는 차원이 1이에요."),
    step("빈 삼각형","가운데를 비우면 얼마나 남죠?","같은 크기 네 조각 중 가운데를 빼요. 남은 세 곳에서 되풀이하면 <b>시에르핀스키 삼각형</b>이 돼요.",slide("단계",0,6,2),i=>["남은 넓이는 처음의 "+3**i+"/"+4**i+"이에요. 단계마다 ¾을 곱해요.",area(i),hud("삼각형",3**i+"개","남은 넓이",fmt(100*.75**i)+"%")]),
    step("도구 고르기","어떤 계산을 꺼낼까요?","복소수 하나로 점을 돌리고, 파를 나누고, 그림도 만들었어요. 상황에 맞는 도구를 짝지어요.",{v:0,ui:(v,a)=>picks("할 일","v",topics,v)+GAP+picks("도구","answer",tools4,a)},v=>{
      const j=v%3,k=Math.floor(v/3);
      return [k===j?["맞아요. 1 × i = i예요.","맞아요. 성분마다 얼마나 섞였는지 구해요.","맞아요. 0에서 시작해 c를 바꿔요."][j]:"다시 골라 봐요. "+["곱할 수의 각도를 봐요.","진동수마다 크기를 재요.","0에서 출발하는 지도를 떠올려요."][j],
        [plane([roots[0],[0,1]],"1에서 i로"),plot(path("M"+seq(401,x=>[x-200,-90*Math.sin(x*Math.PI/100)-30*Math.sin(x*Math.PI*3/100)]).join("L")),"두 사인 파의 합"),map("M","c의 지도")][k],hud("할 일",topics[j],"선택",tools4[k])];
    })
  ]);
  return [it,md,jl,nt,fd];
})();
