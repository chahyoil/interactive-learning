"use strict";
const [FOURBAR,GRASHOF,SLIDERPOS,QUICKRET,CAMPROF,CAMMOTION]=(()=>{
  // 핀의 각을 그대로 읽을 수 있도록 조립대의 운동면을 정면에서 봐요.
  SIZE.mechanism1Bench=[370,370,10];
  ART.mechanism1Bench=(w,d,h,o)=>`<g transform="translate(${P(w/2,d/2,h/2).join(" ")})">${o.drawing}</g>`;
  const D=Math.PI/180, cos=t=>Math.cos(t*D),sin=t=>Math.sin(t*D),
    acos=v=>Math.acos(Math.max(-1,Math.min(1,v)))/D,
    f=v=>Math.round(v*10)/10, mm=v=>f(v)+" mm", deg=v=>f(v)+"°",
    ink="#24304a",gold="#ffbd45",blue="#54b9dc",mint="#64c6a1",red="#ef725d",gray="#b7c3d1";
  const group=(x,y,s,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`,
    path=(a,c,w=2,dash="")=>`<polyline points="${pts(a)}" style="fill:none;stroke:${c};stroke-width:${w};stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:${dash||"none"}"/>`,
    dot=([x,y],r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" style="fill:${c}"/>`,
    box=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${c}" stroke="${ink}" stroke-width="2"/>`,
    label=(x,y,t,c="var(--ink)",size=18)=>`<text x="${x}" y="${y}" style="fill:${c};font-size:${size}px">${t}</text>`,
    pin=q=>dot(q,10,"#edf2fa")+dot(q,4,ink),
    bar=(a,b,c,w=21)=>path([a,b],ink,w+4)+path([a,b],c,w)+path([a,b],"#ffffff55",w*.28),
    polar=([x,y],r,t)=>[x+r*cos(t),y-r*sin(t)],
    arc=(q,r,t=360,start=0)=>seq(91,i=>polar(q,r,start+t*i/90)),
    guide=(q,r)=>path(arc(q,r),"var(--ink3)",2,"5 6"),
    base=([x,y])=>group(x,y+17,cube(-22,-12,0,44,24,10,MAT.navy)+cyl(0,0,10,13,9,MAT.steel)),
    key=items=>items.map(([c,t],i)=>{const x=(i-(items.length-1)/2)*145;return dot([x-51,153],7,c)+label(x+12,153,t)}).join("");
  // 손잡이를 잡은 동안만 포인터를 추적하고 엔진의 각도 입력으로 보내요.
  document.addEventListener("pointerdown",e=>{
    const handle=e.target.closest?.("[data-m1]"),input=document.querySelector("#r_angle");
    if(!handle||!input)return;
    e.preventDefault();
    const inv=handle.getScreenCTM().inverse();
    const move=ev=>{
      if(ev.pointerId!==e.pointerId||!input.isConnected)return;
      const q=new DOMPoint(ev.clientX,ev.clientY).matrixTransform(inv);
      const angle=(Math.atan2(-q.y,q.x)/D+360)%360;
      input.value=Math.round(+input.max===180&&angle>270?0:angle);
      input.dispatchEvent(new Event("input",{bubbles:true}));
    };
    const end=ev=>{if(ev.pointerId===e.pointerId){
      window.removeEventListener("pointermove",move);
      window.removeEventListener("pointerup",end);
      window.removeEventListener("pointercancel",end);
    }};
    window.addEventListener("pointermove",move);
    window.addEventListener("pointerup",end);
    window.addEventListener("pointercancel",end);
  });
  const grip=(q,b)=>group(...q,`<g data-m1="1" style="cursor:grab;touch-action:none">${path([[0,0],[b[0]-q[0],b[1]-q[1]]],"transparent",36)}</g>`);
  const slider=(s,k,name,min,max,unit=" mm",step=1)=>range(name,k,s[k],min,max,step,s[k]+unit,min+unit,max+unit),
    turn=s=>slider(s,"angle","회전각",0,360,"°"),
    choose=(s,name,opts,k="pick")=>picks(name,k,opts,s[k]),
    answer=(control,t)=>ctl(control)+(t.startsWith("<table")?t:"<p>"+t+"</p>"),
    step=(n,h,b,c,r)=>({n,h,b:"<p>"+b+"</p>",k:c?"직접 해보기":"개념",c,r});
  function lesson(id,title,sub,keywords,defaults,model,steps,acts={}){
    const reset=s=>Object.assign(s,{angle:55,pick:0},defaults(s.step));
    return {id,title,sub,key:keywords,legend:SIM,init:()=>reset({step:0}),enter:reset,acts,
      goals:[0,2,4,6].map(i=>[steps[i].h,i]),hud:s=>model(s).hud,
      steps:steps.map(a=>({...a,scene:s=>({B:[{...part("mechanism1Bench","bench",0,0,{drawing:model(s).svg}),z:55}]})}))};
  }
  // 두 원이 만나는 점 중 기준선 위쪽 가지를 따라가요.
  function four(a,b,c,d,t){
    const u=a*cos(t),v=a*sin(t),l=Math.hypot(d-u,v);
    const phi=Math.atan2(v,u-d)/D-acos((l*l+c*c-b*b)/(2*l*c));
    return {u,v,l,out:(phi+360)%360};
  }
  const names=["크랭크","커플러","로커","고정 마디"],colors=[gold,blue,mint,gray];
  function assembly(a,b,c,d,t,focus=-1,drag=false,trace=false){
    const m=four(a,b,c,d,t),k=3.8,A=[-d*k/2,44],B=polar(A,a*k,t),E=[-A[0],44],F=polar(E,c*k,m.out);
    const q=[A,B,F,E],paint=i=>focus<0||focus===i?colors[i]:"#d5deea";
    let svg=guide(A,a*k)+base(A)+base(E);
    if(trace)svg+=path(seq(181,i=>polar(E,c*k,four(a,b,c,d,i*2).out)),mint,5);
    for(const i of [3,2,0,1])svg+=bar(q[i],q[(i+1)%4],paint(i));
    svg+=q.map(pin).join("")+(drag?grip(A,B):"");
    return {svg, ...m};
  }
  const linkModel=s=>assembly(20,s.b,40,60,s.angle,s.step===1?s.pick:s.step===4?[2,0,1][s.pick]:-1,[2,5].includes(s.step),s.step===5);
  const output=(t,b=50)=>four(20,b,40,60,t).out;
  const fourBar=lesson("four-bar","네 마디 링크","빙글도는 손잡이로 와이퍼를 흔들어요.","크랭크 커플러 로커 자유도",
    i=>({b:50,angle:i===3?0:55,seen:0,n:3,j:3}),s=>{
      const m=linkModel(s);
      return {svg:m.svg+(s.step===3?label(0,-151,`기록한 각도 · ${[0,90,180,270].filter((_,i)=>s.seen&(1<<i)).map(deg).join("  ")||"없음"}`):"")+key(names.map((n,i)=>[colors[i],n])),
        hud:s.step===6?[["마디",s.n],["핀",s.j],["계산값",3*(s.n-1)-2*s.j,1]]:[["입력",deg(s.angle)],["로커 각도",deg(m.out),1]]};
    },[
    step("네 마디","핀 네 개로 고리를 만들어요","팔꿈치처럼 핀에서 꺾이는 막대를 <b>링크</b>라고 해요. 막대 셋과 두 축을 붙잡는 받침 하나를 이으면 네 마디가 돼요.",null,"회색 받침은 움직이지 않아도 두 축 사이 거리를 정하는 한 마디예요. 길이는 핀 중심끼리 재요."),
    step("이름 찾기","가운데서 힘을 잇는 마디는요?","양쪽 끝이 다 움직이는 마디를 찾아보세요. 고른 마디에만 색이 남아요.",s=>answer(choose(s,"마디 이름",names),["크랭크는 왼쪽 축을 돌아요.","맞아요. 커플러가 두 움직이는 핀을 이어요.","로커는 오른쪽 축을 중심으로 흔들려요.","고정 마디는 양쪽 끝이 고정돼요."][s.pick])),
    step("손으로 돌리기","한 바퀴 돌리면 어디로 갈까요?","노란 <b>크랭크</b>를 끌어 보세요. 파란 커플러가 밀고 당기면 초록 로커가 방향을 바꿔요.",s=>answer(turn(s),`오른쪽 수평선부터 반시계로 재면 로커는 <b>${deg(output(s.angle))}</b>예요.`),"크랭크가 360°를 돌아도 로커는 한 바퀴를 돌지 않아요. 두 끝에서 돌아서요."),
    step("각도 표","네 곳에서 출력을 기록해요","입력 각도를 고른 뒤 기록을 눌러요. 입력을 같은 만큼 바꿔도 출력의 변화는 같을까요?",s=>answer(pickN("입력","angle",[0,90,180,270],s.angle,"°")+act("save","기록"),table(["입력","0°","90°","180°","270°"],[["출력",...seq(4,i=>s.seen&(1<<i)?deg(output(i*90)):"·")]])),null),
    step("와이퍼","유리 위를 쓸 마디를 골라요","모터는 계속 한쪽으로 돌아요. 고정된 축에서 좌우로 흔들릴 와이퍼 팔은 어느 마디에 붙일까요?",s=>answer(choose(s,"와이퍼 팔",["로커","크랭크","커플러"]),["로커에 붙이면 부채꼴로 쓸어요.","크랭크에 붙이면 한 바퀴 돌아요.","커플러의 양 끝은 자리를 옮겨요."][s.pick]),"가구 문에 쓰는 네 마디 경첩은 커플러에 문을 달아 옆으로 비켜나며 열리게 해요."),
    step("길이 바꾸기","흔들리는 범위를 바꿔 봐요","초록 선은 한 바퀴 동안 로커 끝이 지난 길이에요. 커플러만 늘려 보고 같은 입력에서 각도를 견줘요.",s=>answer(slider(s,"b","커플러",41,59)+turn(s),`50 mm일 때 ${deg(output(s.angle))}, 지금은 ${deg(output(s.angle,s.b))}예요.`)),
    step("자유도","몇 곳을 움직이면 될까요?","따로 정할 수 있는 움직임의 수를 <b>자유도</b>라고 해요. 받침까지 마디 n개와 회전 핀 j개를 세어 넣어요.",s=>answer(pickN("마디 n","n",[3,4,5],s.n,"")+pickN("핀 j","j",[3,4,5],s.j,""),`3×(${s.n}−1)−2×${s.j} = ${3*(s.n-1)-2*s.j}. ${s.n===4&&s.j===4?"맞아요. 한 각도로 움직여요.":"네 막대와 네 모서리를 다시 세어 봐요."}`),"평면에서 한 마디는 두 방향 이동과 회전을 해요. 고정 마디를 빼고 독립인 핀 하나마다 두 움직임을 빼요.")
    ],{save:s=>{s.seen|=1<<(s.angle/90)}});

  const sums=s=>{
    const [a,b,c,d]=[s.a,s.b,s.c,s.d].sort((x,y)=>x-y);
    return [a+d,b+c];
  };
  const verdict=s=>{const [l,r]=sums(s);return l<r?"한 바퀴 가능":l===r?"일직선 경계":"한 바퀴 불가"};
  const types=["크랭크와 로커","이중 크랭크","이중 로커"];
  const limit=s=>acos((s.a**2+s.d**2-(s.b+s.c)**2)/(2*s.a*s.d));
  const grashof=lesson("grashof","한 바퀴 도는 조건","막대 네 개를 재면 회전을 예측할 수 있어요.","그라쇼프 고정 이중 크랭크 데드센터",
    i=>({a:20,b:i===6?35:50,c:40,d:60,angle:90}),s=>{
      const i=s.step,[l,r]=sums(s),fix=i===4?s.pick:0;
      const lengths=[[s.a,s.b,s.c,s.d],[50,40,60,20],[60,20,50,40]][fix];
      const t=i===6?Math.min(s.angle,limit(s)):i===5?limit(s):i===4?[60,90,50][fix]:90;
      const m=assembly(...lengths,t,i===0?[0,3,1][s.pick]:-1,i===6);
      return {svg:m.svg+(i===4?key([[gray,"고정 "+lengths[3]+" mm"]]):key(lengths.map((v,j)=>[colors[j],mm(v)]))),
        hud:i===4?[["고정",mm(lengths[3])],["종류",types[fix],1]]:i===6?[["실제 각도",deg(t)],["핀 사이",mm(m.l),1]]:[["짧은 것 + 긴 것",l],["나머지",r],["판정",verdict(s),1]]};
    },[
    step("줄 세우기","가장 짧고 긴 막대를 찾아요","네 변으로 울타리를 둘러요. 가장 짧은 변과 가장 긴 변을 골라 더하면 얼마일까요?",s=>answer(choose(s,"색으로 찾기",["노랑","회색","파랑"]),["노랑 20 mm가 가장 짧아요.","회색 60 mm가 가장 길어요.","파랑 50 mm는 가운데 길이예요."][s.pick])),
    step("두 합 비교","두 합으로 회전을 가려요","<b>그라쇼프 조건</b>은 최단 + 최장 ≤ 나머지 둘의 합이에요. 여기서는 20 + 60 &lt; 40 + 50이라 이웃한 두 마디 사이에 한 바퀴 회전이 가능해요.",null,"같으면 네 마디가 일직선이 되는 자리가 있어요. 그곳에서 어느 쪽으로 접힐지 안내가 필요할 수 있어요."),
    step("첫 두 길이","입력과 연결 막대를 바꿔요","초록 40 mm와 받침 60 mm를 두고 두 길이를 바꿔요. 노랑이 가장 짧고 받침과 이웃해요.",s=>answer(slider(s,"a","노랑",15,30)+slider(s,"b","파랑",40,55),`두 합은 ${s.a+60} mm와 ${40+s.b} mm예요. <b>${verdict(s)}</b>`)),
    step("네 길이","네 길이를 한 번에 정해요","단위는 mm예요. 노랑이 이 받침에서 돌 수 있는 조합을 찾아요.",s=>answer(["a","b","c","d"].map((k,j)=>`<label style="display:grid;grid-template-columns:44px 32px 1fr;align-items:center">${["노랑","파랑","초록","회색"][j]} <output>${s[k]}</output><input type="range" data-key="${k}" min="${[15,40,35,55][j]}" max="${[30,55,45,65][j]}" value="${s[k]}"></label>`).join(""),`${sums(s).join(" 과 ")}을 비교하면 <b>${verdict(s)}</b>예요.`)),
    step("받침 바꾸기","짧은 마디를 어디에 둘까요?","길이는 그대로 두고 바닥에 붙일 마디를 바꿔요. 회색 받침 양쪽 막대가 어떻게 움직일까요?",s=>answer(choose(s,"고정할 길이",["60 mm","20 mm","40 mm"]),["최단 마디 옆을 고정하면 짧은 쪽만 돌아요.","최단 마디를 고정하면 양쪽 다 돌아요.","최단 마디 건너편을 고정하면 양쪽 다 흔들려요."][s.pick]),"고정 마디를 바꾸면 같은 길이 조합으로도 다른 운동을 얻어요. 그림에서 색은 새로 맡은 자리를 나타내요."),
    step("경계 찾기","몇 mm부터 막힐까요?","노랑이 왼쪽을 향하려면 파랑과 초록이 합쳐 80 mm까지 닿아야 해요. 파랑을 줄여 보세요.",s=>answer(slider(s,"b","파랑",33,48),`두 막대의 합은 ${mm(s.b+40)}예요. ${s.b<40?"180° 전에 막혀요.":s.b===40?"딱 펴지는 경계예요.":"180°를 지나갈 수 있어요."}`)),
    step("막다른 자리","두 막대가 펴질 때를 찾아요","파랑 35 mm와 초록 40 mm가 나란히 펴지면 더 멀리 못 가요. 노랑을 180°까지 밀어 봐요.",s=>answer(slider(s,"angle","요청 각도",0,180,"°"),s.angle>=limit(s)?`<b>${deg(limit(s))}</b>에서 막혀요. 방향을 돌려야 해요.`:"두 막대 사이가 아직 꺾여 있어요."),"이런 막다른 자리를 데드센터라고 해요. 여기서는 두 막대가 일직선이라 초록 축을 돌릴 힘의 팔 길이가 0이 돼요.")
    ]);

  // 가로축은 회전각, 세로축은 물리량이에요.
  function plot(fn,t,max,title,end=360,signed=false,second=null,until=end){
    const X=u=>66+218*u/end,Y=v=>signed?12-82*v/max:94-164*v/max;
    const curve=(g,last)=>seq(121,i=>[X(last*i/120),Y(g(last*i/120))]);
    return box(10,-133,300,273,"#f7fbff")+label(160,-106,title,ink)+
      [0,.5,1].map(k=>path([[X(end*k),-70],[X(end*k),94]],"#d4deeb")+label(X(end*k),116,deg(end*k),ink,15)).join("")+
      path([[66,-70],[66,94],[284,94]],ink)+path([[66,Y(0)],[284,Y(0)]],gray)+
      label(38,Y(0),"0",ink,15)+label(38,-70,Math.round(max),ink,14)+
      (second?path(curve(second,end),gray,3,"5 5"):"")+path(curve(fn,until),"#087c88",4)+
      path([[X(t),94],[X(t),Y(fn(t))]],red,2,"4 4")+dot([X(t),Y(fn(t))],6,gold);
  }
  function piston(s){
    const r=s.r,l=s.step===4?r*s.ratio:s.len;
    const span=t=>Math.sqrt(l*l-(r*sin(t))**2),pos=t=>r*cos(t)+span(t);
    const speed=t=>-2*Math.PI*r*sin(t)*(1+r*cos(t)/span(t));
    return {l,pos,span,speed};
  }
  const sliderPos=lesson("slider-pos","슬라이더 크랭크 위치 계산","손잡이의 원운동을 왕복 거리로 바꿔요.","피스톤 연결봉 행정 속도 펌프 프레스",
    i=>({r:20,len:60,ratio:3,angle:i===3?0:60}),s=>{
      const {l,pos,speed}=piston(s),t=s.angle,x=pos(t),i=s.step,k=232/(l+2*s.r);
      const A=[-284+s.r*k,5],B=polar(A,s.r*k,t),E=[A[0]+x*k,5];
      const svg=guide(A,s.r*k)+base(A)+[-29,29].map(y=>bar([-190,y],[-28,y],gray,8)).join("")+
        box(E[0]-21,-19,42,48,i===6?[blue,gold,mint][s.pick]:gray)+bar(A,B,gold,15)+bar(B,E,blue,13)+[A,B,E].map(pin).join("")+
        (i===2?path([B,[B[0],5],E],red,3,"4 5"):"")+
        ([1,2,4,5].includes(i)?grip(A,B):"")+label(-160,-109,`r = ${s.r} · l = ${l} mm`)+label(-160,116,i===6?["펌프","프레스","엔진"][s.pick]:`위치 ${mm(x)}`)+
        (i===5?plot(speed,t,10*s.r,"속도 · mm/s",360,true):plot(pos,t,l+s.r,"위치 · mm",360,false,i===4?u=>l+s.r*cos(u):null));
      return {svg,hud:[["회전각",deg(t)],i===5?["속도",f(speed(t))+" mm/s",1]:["위치",mm(x),1]]};
    },[
    step("반지름","손잡이가 그리는 원을 키워요","자전거 페달처럼 축에서 떨어진 핀이 원을 그려요. 축에서 핀까지가 <b>크랭크 반지름</b> r이에요.",s=>answer(slider(s,"r","반지름 r",10,30),`핀은 지름 ${mm(2*s.r)}인 원을 돌아요. 오른쪽 피스톤은 레일을 따라가요.`),"machine 앱에서 본 엔진의 네 박자 중 피스톤이 오가는 한 번의 왕복을 옆으로 눕혀 봐요."),
    step("연결봉","비스듬한 막대를 눕혀 봐요","파란 <b>연결봉</b>의 길이 l을 늘려요. 막대가 기울면 가로로 뻗은 길이는 원래 길이보다 짧아요.",s=>answer(slider(s,"len","연결봉 l",40,100)+turn(s),`가로로 뻗은 길이는 ${mm(piston(s).span(s.angle))}예요.`)),
    step("위치 계산","가로 길이 두 개를 더해요","축을 0으로 잡아요. 핀의 가로 위치는 r cosθ, 높이는 r sinθ예요. 직각삼각형에서 봉의 가로 길이를 구해요.",s=>answer(turn(s),`x = r cosθ + √(l² − r² sin²θ)<br>≈ ${f(s.r*cos(s.angle))} + ${f(piston(s).span(s.angle))} ≈ <b>${mm(piston(s).pos(s.angle))}</b>`),"레일 중심선이 크랭크 축을 지나고 피스톤은 핀 오른쪽에 있어요. 90°부터 270° 사이에는 핀의 가로 위치가 음수예요."),
    step("이동 폭","양 끝 위치를 빼 봐요","0°에서는 막대가 이어지고 180°에서는 포개져요. 피스톤이 한쪽 끝에서 다른 끝까지 가는 거리를 <b>행정</b>이라고 해요.",s=>answer(slider(s,"r","반지름",10,30)+pickN("끝 위치","angle",[0,180],s.angle,"°"),`${60+s.r} − ${60-s.r} = ${mm(2*s.r)}예요. 봉 길이가 빠지고 2r만 남아요.`)),
    step("길이 비","점선에 가까워질까요?","점선은 연결봉이 기울지 않는다고 본 코사인 곡선이에요. 사인 곡선을 옆으로 옮긴 모양이죠.",s=>answer(slider(s,"ratio","l ÷ r",2,8,"배")+turn(s),`90°에서 점선과의 차이는 ${mm(piston(s).l-piston(s).pos(90))}예요. 봉이 길수록 차이가 줄어요.`)),
    step("속도 읽기","그래프가 0을 지날 때를 찾아요","1초에 한 바퀴씩 돌려요. 위치가 바뀌는 빠르기에 방향을 붙인 게 <b>속도</b>예요. 가운데 선 위는 오른쪽, 아래는 왼쪽이에요.",s=>answer(turn(s),`지금은 ${s.angle%180===0?"끝에서 잠깐 멈춰요.":(s.angle<180?"왼쪽":"오른쪽")+"으로 초당 "+mm(Math.abs(piston(s).speed(s.angle)))+"씩 움직여요."}`)),
    step("쓰임 찾기","물을 밀어낼 장치를 골라요","같은 왕복 운동도 피스톤 앞에 무엇을 두느냐에 따라 하는 일이 달라져요.",s=>answer(choose(s,"물과 한쪽으로만 열리는 밸브가 있어요",["펌프","프레스","엔진"]),["맞아요. 피스톤이 물을 빨아들였다가 밀어내요.","프레스는 틀 사이에 재료를 넣고 눌러요.","엔진에서는 기체가 피스톤을 밀어 축을 돌려요."][s.pick]))
    ]);
  const quick=lesson("quick-return","빠른 귀환과 평행 링크","돌아오는 시간과 움직이는 방향을 따로 정해요.","셰이퍼 평행사변형 팬터그래프 직선 링크",
    i=>({cut:220,angle:i===4?65:80,scale:2}),s=>{
      const i=s.step,t=s.angle,c=s.cut,A=[-170,30],B=polar(A,108,t);
      if(i<3){
        const u=t<=c?t/c:(360-t)/(360-c),x=40+218*(1-cos(180*u))/2;
        return {svg:path(arc(A,108,c),blue,18)+path(arc(A,108,360-c,c),gold,18)+bar(A,B,ink,8)+pin(A)+pin(B)+
          box(20,55,265,40,gray)+bar([20,-43],[280,-43],gray,12)+box(x-20,-61,40,50,t<c?blue:gold)+bar([x,-14],[x,45],ink,11)+
          label(150,118,t<c?"절삭 →":"← 귀환")+key([[blue,"절삭 "+c+"°"],[gold,"귀환 "+(360-c)+"°"]]),
          hud:[["절삭",f(c/60)+"초"],["귀환",f((360-c)/60)+"초"],["시간 비",f(c/(360-c))+"배",1]]};
      }
      if(i===4){
        // 고정점 O, 따라가는 점 T, 연필 끝 E가 한 직선 위에 놓여요.
        const k=s.scale,O=[-222,78],a=polar(O,190/k,15),b=polar(a,113,t),T=polar(a,113/k,t),
          E=polar(b,190*(1-1/k),15),e=polar(a,190*(1-1/k),15);
        return {svg:path([O,E],gray,2,"5 5")+path(arc(a,113/k,95,40),blue,4)+path(arc(e,113,95,40),gold,4)+
          bar(O,e,gray)+bar(a,b,blue)+bar(b,E,mint)+bar(e,E,gold)+[O,a,b,e].map(pin).join("")+dot(T,9,blue)+dot(E,9,gold)+key([[blue,"따라갈 점"],[gold,"연필 끝"]]),
          hud:[["원본 10 mm",mm(10*k),1]]};
      }
      if(i===5){
        // 스콧 러셀 기구. 가운데 핀이 원을 돌고 양 끝은 수직선과 수평선에 있어요.
        const O=[-110,105],M=polar(O,116,t),R=[O[0]+232*cos(t),105],U=[O[0],105-232*sin(t)];
        return {svg:path([[-110,-135],O],mint,5)+bar(O,[145,105],gray,10)+box(R[0]-21,88,42,34,blue)+bar(R,U,gold)+bar(O,M,blue)+[O,M,R,U].map(pin).join(""),hud:[["끝의 가로 이동","0 mm",1]]};
      }
      const O=[-110,77],R=[80,77],U=polar(O,158,t),V=polar(R,158,t);
      return {svg:base(O)+base(R)+bar(O,R,gray)+bar(O,U,blue)+bar(R,V,blue)+bar(U,V,mint,28)+[O,R,U,V].map(pin).join("")+(i===6&&s.pick?path(seq(23,j=>[O[0]+(U[0]-O[0])*j/22+(j%2?17:-17),O[1]+(U[1]-O[1])*j/22]),gold,4):"")+key([[blue,"같은 길이"],[mint,"윗변"]]),hud:[["옆 막대",deg(t)],["윗변 기울기","0°",1]]};
    },[
    step("빈손 귀환","깎을 때만 시간을 더 써요","대패로 나무를 밀고 빈손으로 돌아오는 모습을 떠올려요. <b>셰이퍼</b>는 공구를 왕복시켜 재료를 깎아요.",null,"축이 일정하게 돌 때 한 바퀴를 큰 각과 작은 각으로 나눠요. 그림은 실제 연결부를 생략하고 시간과 진행 방향을 보여 줘요."),
    step("각도 배분","한 바퀴를 둘로 나눠요","파랑은 깎는 동안, 노랑은 돌아오는 동안 축이 돈 각도예요. 파란 구간을 늘려 보세요.",s=>answer(slider(s,"cut","절삭 각도",180,270,"°"),`귀환 각도는 360° − ${s.cut}° = ${360-s.cut}°예요. ${s.cut===180?"두 시간이 같아요.":"돌아올 때 시간이 덜 걸려요."}`)),
    step("시간 비","같은 길을 얼마나 빨리 올까요?","한 바퀴에 6초라서 1초에 60°씩 돌아요. 절삭 시간을 귀환 시간으로 나눠 봐요.",s=>answer(slider(s,"cut","절삭 각도",180,270,"°")+turn(s),`귀환 평균 속력은 절삭 때의 ${s.cut} ÷ ${360-s.cut} ≈ <b>${f(s.cut/(360-s.cut))}배</b>예요.`)),
    step("평행 유지","받침 위의 선반을 옮겨요","마주 보는 두 변의 길이가 같은 <b>평행사변형 링크</b>예요. 옆 막대를 기울여도 윗변은 받침과 나란해요.",s=>answer(slider(s,"angle","옆 막대",30,150,"°"),`윗변은 받침보다 ${mm(158*sin(s.angle))} 높아요. 옆 막대는 158 mm로 잡았어요.`)),
    step("확대하기","연필 끝이 더 멀리 가요","그림을 확대해 베끼는 <b>팬터그래프</b>예요. 고정점에서 연필까지 거리를 파란 점까지 거리의 몇 배로 할까요?",s=>answer(pickN("배율","scale",[2,3,4],s.scale,"배")+slider(s,"angle","팔 각도",40,135,"°"),`파란 점이 10 mm 움직이면 연필은 ${mm(s.scale*10)} 움직여요.`)),
    step("직선 만들기","원의 움직임에서 직선을 꺼내요","긴 막대의 한쪽 끝은 레일을 따라가요. 가운데 핀에 긴 막대 절반 길이의 팔을 달면 다른 끝은 세로선을 따라가요.",s=>answer(slider(s,"angle","짧은 팔",20,80,"°"),"가운데 핀에서 양 끝과 고정축까지 거리가 같아서 두 끝과 고정축이 직각삼각형을 이뤄요.")),
    step("쓰임 짝짓기","창짝을 평행하게 내밀려면요?","접이식 의자는 접히는 힘을 도와야 하고, 창짝은 방향을 유지하며 밖으로 나가야 해요.",s=>answer(choose(s,"창짝에 쓸 장치",["평행 링크","용수철만"]),s.pick?"용수철은 의자를 접는 힘을 보태지만 방향을 정하지 못해요.":"맞아요. 그림처럼 양쪽 팔이 함께 기울면 창짝이 나란히 움직여요."))
    ]);

  const curves=["직선","사인","삼차"];
  function camData(s){
    const {rise:r,lift:h,base:b,wait:w,mode:m,rpm}=s;
    const shape=u=>[u,(1-cos(180*u))/2,u*u*(3-2*u)][m];
    const slope=u=>[1,Math.PI*sin(180*u)/2,6*u*(1-u)][m];
    const height=t=>h*(t<r?shape(t/r):t<r+w?1:t<r+w+90?(1+cos(2*(t-r-w)))/2:0);
    const time=r/(6*rpm),acc=t=>h/time**2*[0,Math.PI**2*cos(180*t/r)/2,6-12*t/r][m];
    const pressure=u=>Math.atan(h*slope(u)/(r*D*(b+h*shape(u))))/D;
    return {height,time,acc,pressure,peak:Math.max(...seq(201,i=>pressure(i/200)))};
  }
  function camModel(s,motion){
    const {rise:r,lift:h,base:b,angle:t,wait:w}=s,i=s.step;
    const {height,acc,pressure,peak}=camData(s),v=height(t),k=106/(motion&&i>=5?65:Math.max(42,b+h));
    const O=[-153,48],edge=u=>polar(O,k*(b+height(u)),90+t-u),tip=edge(t);
    const contour=pts(seq(361,edge));
    let body=[-9,0].map(dx=>`<polygon transform="translate(${dx} ${-dx*.6})" points="${contour}" style="fill:${dx?ink:blue}"/>`).join("")+
      guide(O,k*b)+bar(O,polar(O,b*k*.76,90+t),ink,6)+pin(O)+
      bar([-153,-145],tip,gold,12)+box(-181,-125,56,32,gray)+box(-162,-128,18,38,gold)+dot(tip,5,red);
    if(!motion&&i===6&&s.pick===2){
      body=group(-155,70,cyl(0,0,0,76,146,MAT.steel)+cyl(0,0,146,19,23,MAT.navy))+
        path(seq(91,j=>[-155+93*cos(180-2*j),70+54*sin(180-2*j)-38-3*height((t+2*j+270)%360)]),ink,10)+
        bar([-155,-133],[-155,86-3*v],gold,12)+pin([-155,86-3*v]);
    }
    let graph=plot(height,t,h,"높이 · "+mm(v),360,false,null,!motion&&i===5?t:360);
    if(motion&&i<=4){
      
      graph=group(31,-91,graph,.66)+
        group(31,89,plot(acc,t,Math.max(1,Math.abs(acc(0))),s.mode?"가속도 · mm/s²":"가속도 · 양 끝은 충격",r,true),.66);
      if(!s.mode)graph+=path([[75,97],[75,49]],red,4)+path([[218,97],[218,145]],red,4);
    }
    if(motion&&i>=5){
      const a=pressure(t/r);
      body+=path([tip,polar(tip,86,90)],ink,2,"4 4")+path([tip,polar(tip,86,90+a)],red,4)+path(arc(tip,42,a,90),red,3);
      graph+=label(151,-157,"빨간 선 · 힘의 방향");
    }
    return {svg:body+graph,hud:[["캠 각도",deg(t)],["높이",mm(v),1],motion?(i>=5?["최대 압력각",deg(peak),1]:["오름 시간",camData(s).time.toFixed(3)+"초"]):["구간",t<r?"오름":t<r+w?"쉼":t<r+w+90?"내림":"바닥"]]};
  }
  const params={angle:60,base:25,lift:15,rise:120,wait:60,mode:1,rpm:60};
  const camProfile=lesson("cam-profile","캠은 무엇을 그려 낼까","가장자리의 모양을 높이로 읽어요.","기초원 리프트 종동절 판 캠 원통 캠",
    i=>({...params,angle:i===5?0:60}),s=>camModel(s,false),[
    step("튀어나온 바퀴","바퀴가 막대를 밀어 올려요","machine 앱의 막대와 캠에서 본 울퉁불퉁한 바퀴를 돌려 봐요. <b>캠</b>에 닿아 위아래로 따라가는 막대가 <b>종동절</b>이에요.",s=>answer(turn(s),"검은 눈금이 캠과 함께 돌아요. 빨간 접점이 올라가면 오른쪽 점도 올라가요."),"뾰족한 끝이 중심선 위에서 캠에 계속 닿는 모형이에요. 실제로는 용수철로 눌러 접촉을 유지하기도 해요."),
    step("기초원","가장 작은 반지름을 찾아요","중심에서 가장 가까운 가장자리에 맞춘 점선 원을 <b>기초원</b>이라고 해요. 여기서부터 높이를 재요.",s=>answer(slider(s,"base","기초원 반지름",15,30),`지금 중심에서 접점까지는 ${s.base} + ${f(camData(s).height(s.angle))} = ${mm(s.base+camData(s).height(s.angle))}예요.`)),
    step("리프트","가장 높이 올라간 거리는요?","가장 큰 반지름에서 기초원 반지름을 뺀 값이 <b>리프트</b>예요. 막대가 들어 올려지는 최대 거리예요.",s=>answer(slider(s,"lift","리프트",5,20)+turn(s),`${25+s.lift} − 25 = ${mm(s.lift)}예요. 120°에서 꼭대기에 닿아요.`)),
    step("멈추는 구간","꼭대기에 얼마나 머물까요?","120° 동안 오르고 90° 동안 내려와요. 나머지 150°를 꼭대기와 바닥에 나눠 주세요.",s=>answer(slider(s,"wait","꼭대기에서 쉼",0,150,"°")+turn(s),`${120+s.wait}°부터 내려와요. 바닥에서는 ${150-s.wait}° 동안 쉬어요.`)),
    step("오름 각도","같은 높이까지 천천히 올라요","막대가 바닥에서 꼭대기까지 갈 동안 캠이 돈 각도가 <b>오름 각도</b>예요. 그래프의 오르막을 늘려 봐요.",s=>answer(slider(s,"rise","오름 각도",60,200,"°"),`한 바퀴에 1초라면 ${s.rise} ÷ 360 ≈ ${(s.rise/360).toFixed(2)}초 동안 올라요.`)),
    step("그래프 그리기","접점이 지나간 높이를 이어요","0°에서 시작해 오른쪽으로 끌어 보세요. 캠의 반지름이 변하지 않는 구간은 수평선이 돼요.",s=>answer(turn(s),`${deg(s.angle)}까지 그렸어요. 끝점은 기초원보다 ${mm(camData(s).height(s.angle))} 높아요.`)),
    step("모양 고르기","가장자리를 탈까요, 홈을 탈까요?","<b>평면 캠</b>은 한 평면에서 운동을 주고받아요. 납작한 판의 둘레를 쓰는 판 캠이 대표예요.",s=>answer(choose(s,"어디를 따라갈까요?",["평면 캠","판 캠","원통 캠"])+turn(s),["왼쪽은 평면 캠의 한 예예요.","판의 튀어나온 둘레가 막대를 밀어요.","원통 옆면에 낸 홈을 따라 핀이 오르내려요."][s.pick]),"같은 높이 그래프를 판 둘레의 반지름으로도, 원통 옆면의 홈 높이로도 나타낼 수 있어요.")
    ]);
  const riseControl=s=>slider(s,"angle","오름 구간",0,s.rise,"°");
  const peakAcc=s=>Math.round(Math.abs(camData(s).acc(0)));
  const camMotion=lesson("cam-motion","부드럽게 올리는 캠 곡선","충격을 줄이고 옆으로 미는 힘을 살펴봐요.","가속도 사인 삼차 압력각 기초원",
    i=>({...params,mode:i<2?0:1,angle:i===0?0:45,rise:i>=5?90:120,base:i>=5?15:25}),s=>camModel(s,true),[
    step("직선 오름","출발하자마자 제속도를 내요","멈춘 버스가 갑자기 출발하듯 <b>직선 오름</b>은 시작 순간부터 같은 속도로 올라가요. 끝에서는 갑자기 멈춰요.",s=>answer(riseControl(s),`오르는 동안 속력은 초당 ${mm(s.lift/camData(s).time)}예요. 빨간 표시가 속도가 뛰는 양 끝이에요.`),"아래 그래프는 속도가 변하는 빠르기인 가속도예요. 양 끝의 순간 충격은 유한한 높이의 값으로 그릴 수 없어 표시만 했어요."),
    step("속도 바꾸기","양 끝에서 속도를 0으로 맞춰요","높이 선의 기울기가 속도를 알려 줘요. 사인 곡선의 일부를 쓰면 양 끝이 수평으로 누워요.",s=>answer(choose(s,"오름 방식",curves.slice(0,2),"mode")+riseControl(s),s.mode?"처음에는 속도가 늘고 중간부터 줄어요.":"오르는 도중에는 속도가 일정해서 가속도가 0이에요.")),
    step("세 곡선","중간에서 가속도를 읽어요","오름을 얼마나 마쳤는지 0부터 1까지 u로 써요. <b>삼차 곡선</b>은 높이 비율을 3u² − 2u³으로 정해요.",s=>answer(choose(s,"곡선",curves,"mode")+riseControl(s),!s.mode&&s.angle%120===0?"직선 끝의 순간 가속도는 정할 수 없어요.":`오름 쪽에서 본 가속도는 ${f(camData(s).acc(s.angle))} mm/s²예요.`),"사인 방식은 (1 − cos(180° × u)) ÷ 2를 써요. 사인과 삼차도 쉼 구간과 만날 때 가속도는 갑자기 바뀌어요."),
    step("오름 늘리기","시간을 두 배로 늘리면요?","같은 사인 곡선과 높이에서 최대 가속도 크기는 오름 시간의 제곱에 반비례해요. 60°와 120°를 견줘요.",s=>answer(slider(s,"rise","오름 각도",60,180,"°"),`최대 크기는 15 × π² ÷ (2 × 시간²) ≈ <b>${peakAcc(s)} mm/s²</b>예요.`)),
    step("회전 속도","두 배 빨리 돌려 봐요","1분에 도는 횟수를 <b>rpm</b>으로 써요. 같은 각도를 두 배 빨리 지나가면 시간은 절반, 가속도 크기는 네 배예요.",s=>answer(slider(s,"rpm","회전 속도",30,180," rpm",10),`60 rpm에서 약 ${peakAcc(params)}, 지금은 약 ${peakAcc(s)} mm/s²예요.`)),
    step("압력각","옆으로 얼마나 밀까요?","접점에서 미는 방향과 막대가 움직이는 방향 사이가 <b>압력각</b>이에요. 오름 중 가장 큰 값이 30° 이하면 통과로 정해 봐요.",s=>answer(slider(s,"rise","오름 각도",50,150,"°"),`오름을 200등분해 보면 약 ${deg(camData(s).peak)}로 ${camData(s).peak<=30?"통과해요.":"기준을 넘어요."}`),"30°는 예시예요. 각이 크면 옆으로 누르는 힘이 커져 안내대에 끼기 쉬워요. 허용값은 구조와 마찰에 따라 달라요."),
    step("기초원 키우기","같은 높이를 더 넓게 나눠요","기초원을 키우면 같은 회전각에 더 긴 둘레가 지나가요. 경사가 완만해져 압력각이 줄어요.",s=>answer(slider(s,"base","기초원 반지름",10,50)+riseControl(s),`현재 ${deg(camData(s).pressure(s.angle/s.rise))}, 오름 최대는 약 ${deg(camData(s).peak)}예요. ${camData(s).peak<=30?"30° 이내예요.":"반지름을 더 키워 보세요."}`),"뾰족한 끝이 중심선을 따라 움직이는 조건이에요. 기초원을 키울 때는 캠이 들어갈 공간도 살펴요.")
    ]);
  return [fourBar,grashof,sliderPos,quick,camProfile,camMotion];
})();
