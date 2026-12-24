"use strict";

const [DOTP, PROJECT, COMBO, SPAN_] = (()=>{
  const O=[0,0], X=[1,0], Y=[0,1], A=[3,4];
  const add=(a,b)=>a.map((v,i)=>v+b[i]), mul=(k,a)=>a.map(v=>k*v);
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1], norm=a=>Math.hypot(...a);
  const rad=t=>t*Math.PI/180, polar=(t,r=1)=>[r*Math.cos(rad(t)),r*Math.sin(rad(t))];
  const f=v=>String(Math.round(v*100)/100).replace("-","−"), pair=a=>"("+a.map(f).join(", ")+")";
  const factor=v=>v<0?"("+f(v)+")":f(v);
  const blue="#1766cf", gold="#e38b0b", ink="#253956", pink="#cb416b", green="#008b78";
  // 바닥의 두 축을 화면 오른쪽 아래와 오른쪽 위로 보내요.
  SIZE.linalg1Grid=[400,400,10];
  ART.linalg1Grid=(w,d,h,{data:g})=>{
    const {bounds:[l,r,b,t],flat}=g, scale=390/Math.max(r-l,t-b);
    const point=([i,j,k=0])=>{
      const u=(i-(l+r)/2)*scale,v=(j-(b+t)/2)*scale;
      return flat?[w/2+u/(2*C)-v,d/2-u/(2*C)-v,k*scale+6]:[w/2+u,d/2-v,k*scale+6];
    };
    const path=(a,c,s,dash=false)=>line(a.map(point),c,s,dash?'stroke-dasharray="6 6"':"");
    const face=(a,c)=>pg(a.map(point),c);
    const mark=(a,c,size)=>{const [x,y]=P(...point(a));return `<circle cx="${x}" cy="${y}" r="${size}" fill="${c}" stroke="white" stroke-width="2"/>`;};
    let svg=face([[l,b],[r,b],[r,t],[l,t]],"#edf4fe");
    for(let i=l;i<=r;i++)svg+=path([[i,b],[i,t]],i?"#ccdbee":"#899fbf",i?1.4:2.6);
    for(let i=b;i<=t;i++)svg+=path([[l,i],[r,i]],i?"#ccdbee":"#899fbf",i?1.4:2.6);
    for(const [a,c] of g.areas||[])svg+=face(a,c);
    for(const [a,c=ink,s=2,dash=true] of g.lines||[])svg+=path(a,c,s,dash);
    for(const [a,b,c,size=8] of g.arrows){
      const [x,y]=P(...point(a)),[u,v]=P(...point(b)),L=Math.hypot(u-x,v-y);
      if(L<1)continue;
      const e=Math.min(2.25*size,L*.55),q=Math.min(size*1.2,L*.4);
      svg+=`<g transform="translate(${x} ${y}) rotate(${Math.atan2(v-y,u-x)*180/Math.PI})"><path d="M0 0 H${L-e+1}" stroke="${c}" stroke-width="${Math.min(size,L*.38)}"/><path d="M${L} 0 l${-e} ${q} v${-2*q} Z" fill="${c}"/></g>`;
    }
    svg+=mark(O,ink,5);
    for(const [a,c=green,s=8] of g.dots||[])svg+=mark(a,c,s);
    if(!g.lights){
      for(const [a,label] of [[[r,0],"x"],[[0,t],"y"]]){
        const [x,y]=P(...point(a));
        svg+=`<text x="${x+15}" y="${y+5}" text-anchor="middle" font-size="18" font-weight="700" fill="#536886">${label}</text>`;
      }
    }
    return svg;
  };
  const vec=(v,c=blue,s=8)=>[O,v,c,s], grid=(arrows,extra={})=>({bounds:[-5,5,-5,5],arrows,...extra});
  const slide=(S,key,label,min,max,unit="",step=1)=>range(label,key,S[key],min,max,step,f(S[key])+unit,f(min)+unit,f(max)+unit);
  const pick=(S,key,label,opts)=>picks(label,key,opts,S[key]);
  const result=(controls,text,data,...hud)=>({controls,text,data,hud});
  function step(n,h,b,r,run){
    return {n,h,k:"직접 해보기",b:"<p>"+b+"</p>",r,legend:SIM,
      c:S=>{const a=run(S);return ctl(a.controls)+"<p>"+a.text+"</p>";},
      hud:S=>run(S).hud,
      scene:S=>({B:[part("linalg1Grid","floor",0,0,{data:run(S).data})],W:[],L:[]})};
  }
  function lesson(id,title,sub,key,init,steps){
    return {id,title,sub,key,legend:SIM,init:()=>({step:0,...init}),enter:S=>Object.assign(S,init),acts:{},
      steps,goals:[0,2,4,6].map(i=>[steps[i].h,i]),hud:S=>steps[S.step].hud(S)};
  }

  more(KEEP["vector"],{init:{dest:0,wind:3},goals:[["두 점 사이의 방향",0],["바람과 배의 속도",1]],steps:[
    step("빼기","두 점 사이를 한 번에 가요","지도에서 출발점 (1, 1)을 도착점에서 빼 보세요. 파란 길을 길이로 나누면 방향만 알려 주는 길이 1의 <b>단위 벡터</b>가 돼요.",
      "단위 벡터의 첫 숫자가 방향 각도의 코사인이에요. 위쪽으로 갈 때는 계산기의 cos⁻¹로 각도를 구해요.",S=>{
        const a=[1,1],b=[[4,5],[5,4],[-2,5]][S.dest],v=add(b,mul(-1,a)),u=mul(1/norm(v),v);
        return result(pick(S,"dest","도착점",["(4, 5)","(5, 4)","(−2, 5)"]),
          `${pair(b)} − (1, 1) = ${pair(v)}예요. 길이가 5라서 노란 한 걸음은 <b>${pair(u)}</b>예요.`,
          grid([vec(a,ink,4),vec(b,ink,4),[a,b,blue,12],[a,add(a,u),gold,7]],{flat:true,bounds:[-3,6,-1,6]}),
          ["이동",pair(v)],["길이",f(norm(v))],["방향 각도",f(Math.atan2(v[1],v[0])*180/Math.PI)+"°",1]);
      }),
    step("배와 바람","뱃머리와 가는 쪽이 달라요","배는 북쪽으로 초속 4 m로 가요. 동쪽을 x, 북쪽을 y로 잡고 바람에 밀리는 속도까지 더하면 땅에서 본 배의 속도가 돼요.",
      "바람의 빠르기와 배가 밀리는 빠르기는 달라요. 여기서는 밀리는 속도를 직접 정해요.",S=>{
        const v=[S.wind,4],angle=Math.atan2(Math.abs(S.wind),4)*180/Math.PI;
        return result(slide(S,"wind","동쪽으로 밀리는 속도",-3,3," m/s"),
          `(0, 4) + ${pair([S.wind,0])} = ${pair(v)}예요. ${S.wind?`북쪽에서 ${S.wind>0?"동":"서"}쪽으로 ${f(angle)}° 기울어요.`:"정북으로 가요."}`,
          grid([vec(v,ink,13),vec([0,4]),[[0,4],v,gold]],{flat:true,bounds:[-4,4,-1,5],lines:[[[[S.wind,0],v]]]}),
          ["실제 속도",pair(v)],["빠르기",f(norm(v))+" m/s",1]);
      })
  ]});

  const controls=S=>slide(S,"angle","사이 각",0,180,"°",5)+slide(S,"lengthB","노란 화살표 길이",1,5);
  function shadow(t,r,a=3){
    const v=polar(t,r),p=[v[0],0],d=a*v[0];
    const lines=[[[v,p],green,3]];
    if(Math.abs(v[1])>.35)lines.push([[add(p,[.3,0]),add(p,[.3,.3]),add(p,[0,.3])],green,2,false]);
    if(t)lines.push([seq(31,i=>polar(t*i/30,.72)),pink,3,false]);
    return result(controls({angle:t,lengthB:r}),`내적은 ${a} × ${r} × cos ${t}°로 <b>${f(d)}</b>예요. ${t===90?"그림자가 점이 돼요.":t>90?"그림자는 파란 화살표와 반대쪽이에요.":"그림자는 파란 화살표와 같은 쪽이에요."}`,
      grid([vec([a,0],blue,17),vec(p,green,10),vec(v,gold,6)],{lines,dots:[[p,green,5]],bounds:[-5,5,-2,6]}),
      ["내적",f(d),1],["그림자 길이",f(Math.abs(p[0])),1]);
  }
  const formula=(a,b)=>`${f(a[0])}×${factor(b[0])} + ${f(a[1])}×${factor(b[1])} = <b>${f(dot(a,b))}</b>`;
  const dp=lesson("dotp","얼마나 같은 쪽일까","두 화살표가 한쪽을 향하는 정도를 숫자로 재요.","내적 직각 코사인 유사도 일",
    {dir:0,bx:2,by:1,angle:60,lengthB:4,trial:0,force:1},[
    step("세 방향","함께 밀면 힘이 보태질까요?","수레를 파란 쪽으로 옮겨요. 노란 힘이 이동을 돕는지 방해하는지 <b>내적</b>의 부호로 읽어 봐요.",
      "옆으로만 미는 힘은 수레가 앞으로 간 거리에 대해 한 일이 0이에요.",S=>{
        const t=90*S.dir,a=shadow(t,4);
        return {...a,controls:pick(S,"dir","미는 방향",["같은 쪽","직각","반대쪽"]),text:["3 × 4 = 12예요. 가는 쪽으로 밀어요.","앞으로 미는 몫이 없어 0이에요.","3 × (−4) = −12예요. 움직임을 방해해요."][S.dir]};
      }),
    step("칸끼리 곱","가로끼리, 세로끼리 곱해요","파랑은 (3, 4)예요. 노랑의 두 숫자를 바꾸며 가로끼리 곱한 값과 세로끼리 곱한 값을 더해 보세요.",
      "한쪽에서 얻은 만큼 다른 쪽에서 잃으면 합이 0이 돼요.",S=>{
        const v=[S.bx,S.by];
        return result(slide(S,"bx","노랑의 x",-4,4)+slide(S,"by","노랑의 y",-4,4),formula(A,v)+(norm(v)?"":"<br>길이 0인 벡터는 방향이 없어요."),
          grid([vec(A,blue,12),vec(v,gold)],{lines:[[[O,[3,0],A],blue],[[O,[0,S.by],v],gold]]}),
          ["노랑",pair(v)],["내적",f(dot(A,v)),1]);
      }),
    step("각도와 길이","벌릴수록 내적이 줄어요","파랑의 길이는 3이에요. 노랑의 길이를 고정하고 0°에서 180°까지 돌려 보세요. 초록 그림자가 어느 쪽으로 갈까요?",
      "cos는 코사인이에요. 노란 길이에 코사인을 곱하면 방향을 부호로 표시한 그림자 값이 나와요.",S=>shadow(S.angle,S.lengthB)),
    step("두 계산법","길이와 각도로도 구해요","파랑 (3, 0)과 길이 5인 노랑을 견줘요. 두 길이에 사이 각의 <b>코사인</b>을 곱해도 내적이 나와요.",
      "가로축 위의 파랑과 내적을 구할 때는 노랑의 세로 성분이 사라져요.",S=>{
        const v=[[3,4],[0,5],[-3,4]][S.dir],a=shadow(Math.atan2(v[1],v[0])*180/Math.PI,5);
        return {...a,controls:pick(S,"dir","노랑",["(3, 4)","(0, 5)","(−3, 4)"]),text:formula([3,0],v)+`<br>코사인은 ${v[0]}/5예요. 3 × 5 × (${v[0]}/5) = ${3*v[0]}예요.`};
      }),
    step("직각 찾기","곱한 두 값이 상쇄되게 해요","파랑 (3, 4)과 직각인 노랑을 골라 보세요. 두 화살표의 길이가 0이 아니면 내적 0이 직각의 표시예요.",
      "두 숫자의 자리를 바꾸고 한쪽 부호만 뒤집으면 직각인 방향을 만들 수 있어요.",S=>{
        const v=[[4,3],[-4,3],[-3,-4]][S.trial],d=dot(A,v);
        return result(pick(S,"trial","노랑",["(4, 3)","(−4, 3)","(−3, −4)"]),formula(A,v)+(d?"<br>두 곱이 서로 지워지지 않아요.":"<br>−12와 12가 지워져 직각이에요."),
          grid([vec(A),vec(v,gold)],{lines:d?[]:[[[mul(.09,A),mul(.09,add(A,v)),mul(.09,v)],pink,3,false]]}),["내적",f(d)],["직각",d?"아니요":"맞아요",1]);
      }),
    step("닮은 눈금","길이를 지우면 방향만 남아요","내적을 두 길이의 곱으로 나눈 <b>코사인 유사도</b>예요. 같은 방향은 1, 반대 방향은 −1이에요.",
      "각도를 그대로 두고 길이만 바꿔 보세요. 점선은 길이를 1로 맞춘 끝점이 다니는 길이에요.",S=>{
        const c=Math.cos(rad(S.angle)),d=3*S.lengthB*c;
        return result(controls(S),`내적 ÷ ${3*S.lengthB}의 값은 <b>${f(c)}</b>예요.`,
          grid([vec([3,0],blue,13),vec(polar(S.angle,S.lengthB),gold,7)],{lines:[[seq(61,i=>polar(6*i))]],dots:[[polar(S.angle),pink]]}),
          ["내적",f(d)],["유사도",f(c),1]);
      }),
    step("언덕 오르기","끌어당긴 힘이 한 일을 재요","파랑은 언덕을 따라 이동한 5 m, 노랑은 일정한 힘 10 N이에요. 두 눈금은 달라요. 힘과 이동의 내적을 <b>일</b>이라고 해요.",
      "일의 단위는 줄(J)이에요. 수레가 올라가는 동안 아래로 잡아당기는 힘은 음의 일을 해요.",S=>{
        const t=45*S.force,d=50*Math.cos(rad(t));
        return result(pick(S,"force","이동과 힘 사이의 각",["0°","45°","90°","135°"]),`10 × 5 × cos ${t}°로 약 ${f(d)} J예요. ${t===90?"이 힘은 이동에 직각이에요.":t>90?"움직임을 방해해요.":"오르는 데 힘을 보태요."}`,
          grid([vec([4,3],blue,14),vec(polar(Math.atan2(3,4)*180/Math.PI+t,5),gold)],{flat:true,areas:[[[O,[4,0],[4,3]],"#c5dfed"]]}),["이동","5 m"],["한 일",f(d)+" J",1]);
      })
  ]);

  const foot=(a,v)=>mul(dot(a,v)/dot(a,a),a);
  function drop(a,v,rest=false){
    const p=foot(a,v),u=mul(1/norm(a),a),q=add(v,mul(-1,p));
    const lines=[[[mul(-5,u),mul(5,u)],ink,2,false],[[p,v],pink,3]];
    if(norm(q)>.5){
      const i=mul(-.38,u),j=mul(.38/norm(q),q);
      lines.push([[add(p,i),add(add(p,i),j),add(p,j)],ink,2,false]);
    }
    const arrows=[vec(a,blue,16),vec(p,green,10),vec(v,gold,7)];
    if(rest)arrows.push([p,v,pink,7]);
    return grid(arrows,{lines,dots:[[p,green,6]]});
  }
  const proj=lesson("project","그림자로 떨어뜨리기","직선 위에 그림자를 만들고 가장 짧은 길을 찾아요.","투영 정사영 그림자 수선 빗면 거리",
    {height:4,dir:0,angle:60,lengthB:5,slope:1,spot:1,tri:0},[
    step("햇빛 아래","빛을 곧게 내려 봐요","햇빛이 바닥에 수직으로 내리쬐어요. 막대 끝에서 바닥까지 곧게 내리면 초록 <b>그림자</b>의 끝을 찾아요.",
      "실제 햇빛은 비스듬히 들기도 해요. 여기서는 직각으로 내린 그림자만 살펴봐요.",S=>{
        const v=[3,S.height];
        return result(slide(S,"height","막대 끝의 높이",1,5),`막대 길이는 ${f(norm(v))}예요. 높이만 바꿔도 그림자 끝은 (3, 0)에 머물러요.`,
          grid([vec(v,gold),vec([3,0],green)],{flat:true,bounds:[-1,6,-1,6],lines:seq(3,i=>[[[i+1,5],[i+1,0]],i===2?ink:gold,2])}),
          ["높이",S.height],["그림자 길이",3,1]);
      }),
    step("줄 돌리기","기준선을 돌려 봐요","노랑 (3, 4)의 끝에서 파란 줄에 직각으로 내려요. 이렇게 한 방향에 남긴 화살표를 <b>정사영</b>이라고 해요.",
      "기준선이 기울어져도 그 선과 직각으로 만나게 내려야 해요.",S=>{
        const a=[[4,0],[3,3],[0,4]][S.dir],p=foot(a,A);
        return result(pick(S,"dir","기준선",["가로","대각선","세로"]),`초록 끝점은 <b>${pair(p)}</b>예요. 점선은 기준선에 직각이에요.`,drop(a,A),["끝점",pair(p)],["그림자 길이",f(norm(p)),1]);
      }),
    step("길이 계산","내적에서 그림자 길이를 꺼내요","내적을 파란 길이 3으로 나누면 방향까지 담은 값이 나와요. 부호를 떼면 그림자의 길이예요.",
      "파란 화살표를 길게 늘려도 같은 줄에 내린 그림자 길이는 그대로예요.",S=>{
        const a=shadow(S.angle,S.lengthB),v=polar(S.angle,S.lengthB)[0];
        return {...a,text:`내적 ÷ 3은 ${f(v)}예요. 그림자 길이는 <b>${f(Math.abs(v))}</b>예요.`};
      }),
    step("남는 부분","그림자를 빼면 무엇이 남을까요?","노랑에서 초록 그림자를 빼면 분홍 화살표가 남아요. 기준 방향과 내적을 구해 직각인지 확인해요.",
      "같은 방향의 몫을 한 번 빼고 나면 그 방향으로 더 가져갈 몫이 없어요.",S=>{
        const a=[[1,0],[1,1],[0,1]][S.dir],p=foot(a,A),q=add(A,mul(-1,p));
        return result(pick(S,"dir","기준 방향",["(1, 0)","(1, 1)","(0, 1)"]),`(3, 4) − ${pair(p)} = ${pair(q)}<br>기준과의 내적은 ${formula(a,q)}이에요.`,drop(a,A,true),["그림자",pair(p)],["남은 부분",pair(q),1]);
      }),
    step("빗면과 힘","비탈을 따라 당기는 몫은 얼마일까요?","무게가 10 N인 상자를 비탈에 놓아요. 아래로 당기는 중력을 비탈을 따르는 몫과 비탈을 누르는 몫으로 나눠요.",
      "마찰이 없다면 비탈을 따라 당기는 몫 때문에 상자가 미끄러져요.",S=>{
        const t=[0,30,45,60][S.slope],a=polar(t,4),v=[0,-4],p=foot(a,v);
        const g=drop(a,v,true);g.flat=true;g.areas=[[[mul(-1,a),a,[a[0],-a[1]]],"#c9dce8"]];
        return result(pick(S,"slope","비탈 각도",["0°","30°","45°","60°"]),`초록은 10 × sin ${t}°로 ${f(10*Math.sin(rad(t)))} N이에요. 분홍은 10 × cos ${t}°예요.`,g,
          ["비탈을 따라",f(10*Math.sin(rad(t)))+" N",1],["누르는 힘",f(10*Math.cos(rad(t)))+" N"]);
      }),
    step("가까운 점","길까지 가장 짧게 걸어요","집 (3, 4)에서 가로로 뻗은 길까지 걸어요. 길 위에서 도착점을 옮겨 가장 가까운 곳을 찾아보세요.",
      "직각으로 내린 곳에서 옆으로 더 가면 직각삼각형의 빗변을 걷게 돼요.",S=>{
        const v=[S.spot,0],d=Math.hypot(3-S.spot,4),g=drop(X,A);
        g.arrows.push([A,v,pink,6]);g.dots.push([v,pink,6]);
        return result(slide(S,"spot","도착점의 x",-2,5),`거리² = ${Math.abs(3-S.spot)}² + 4² = ${(3-S.spot)**2+16}이에요. ${S.spot===3?"최단 거리예요!":"초록 점으로 다가가 보세요."}`,g,
          ["도착점",pair(v)],["거리",f(d),1]);
      }),
    step("길이 검산","두 조각의 제곱을 더해요","초록과 분홍이 직각이라 피타고라스 정리를 쓸 수 있어요. 두 길이를 제곱해 더하면 노란 길이의 제곱이에요.",
      "두 길이를 바로 더하면 꺾인 길을 걸은 거리예요. 곧장 가는 거리와 견줘 보세요.",S=>{
        const v=[A,[4,3],[2,2]][S.tri], [x,y]=v;
        return result(pick(S,"tri","노랑",["(3, 4)","(4, 3)","(2, 2)"]),`${x}² + ${y}² = ${dot(v,v)}예요. 곧장 가면 √${dot(v,v)}만큼 가요.`,drop([5,0],v,true),
          ["꺾인 길",x+y],["곧장",f(norm(v)),1]);
      })
  ]);

  const mix=(a,b,m,n)=>add(mul(m,a),mul(n,b));
  function route(a,b,m,n,goal){
    const p=mul(m,a),q=mix(a,b,m,n);
    const ticks=(from,v,k)=>seq(Math.max(0,Math.abs(k)-1),i=>[add(from,mul(Math.sign(k)*(i+1),v)),ink,4]);
    return grid([vec(q,ink,14),vec(p,blue),[p,q,gold]],{
      areas:[[[O,p,q,mul(n,b)],"#d7e9fb"]],lines:[[[O,mul(n,b),q],gold,2]],
      dots:[...ticks(O,a,m),...ticks(p,b,n),...(goal?[[goal,pink,10]]:[]),[q,ink,5]]});
  }
  const weights=(S,min=-2,max=2)=>slide(S,"m","파랑 배수",min,max)+slide(S,"n","노랑 배수",min,max);
  const combo=lesson("combo","화살표 섞어 만들기","두 화살표에 숫자를 곱하고 이어 붙여 원하는 점으로 가요.","선형결합 계수 좌표 기저 빛",
    {m:1,n:1,light:0,kind:0,shift:0,baseIndex:0},[
    step("두 손잡이","두 방향을 얼마씩 섞을까요?","두 손잡이로 파랑 (2, 0)과 노랑 (0, 1)을 늘리거나 뒤집어요. 수를 곱한 뒤 더한 결과를 <b>선형결합</b>이라고 해요.",
      "배수가 0이면 그 방향은 쉬어요. 음수면 반대로 가요.",S=>{
        const v=mix([2,0],Y,S.m,S.n);
        return result(weights(S),`${f(S.m)} × (2, 0) + ${f(S.n)} × (0, 1) = <b>${pair(v)}</b>`,route([2,0],Y,S.m,S.n),["도착점",pair(v),1]);
      }),
    step("목표 맞추기","분홍 점 (4, 2)에 도전해요","이번엔 파랑 (1, 0)과 노랑 (1, 1)이에요. 세로로 가는 건 노랑뿐이에요. 노랑부터 맞춰 보세요.",
      "한 방향만 영향을 주는 숫자를 먼저 맞추면 남은 계산이 쉬워져요.",S=>{
        const a=[1,1],v=mix(X,a,S.m,S.n);
        return result(weights(S,0,2),`가로는 ${S.m} + ${S.n}, 세로는 ${S.n}예요. ${S.n!==2?"세로를 2로 맞춰요.":S.m===2?"두 번씩 가면 딱 맞아요!":"파랑을 더 늘려요."}`,route(X,a,S.m,S.n,[4,2]),["목표","(4, 2)"],["현재",pair(v),1]);
      }),
    step("빛 섞기","세 빛도 숫자로 섞어요","화면에서는 빨강, 초록, 파랑 빛의 세기를 따로 정해요. 불을 켜면 1, 끄면 0으로 써 봐요.",
      "여기서는 각 빛을 켜거나 끄기만 해요. 실제 화면은 그 사이 밝기도 쓸 수 있어요.",S=>{
        const v=[[1,1,0],[0,1,1],[1,0,1],[1,1,1]][S.light],color="rgb("+v.map(i=>255*i).join(",")+")";
        const g=grid([],{lights:true,flat:true,bounds:[-4,4,-3,3],dots:[[[0,-1],ink,56],[[0,-1],color,52]]});
        v.forEach((on,i)=>{const a=[(i-1)*3,2],c=on?["#f33","#00ab58","#164aff"][i]:"#aab6cc";g.dots.push([a,c,20]);if(on)g.arrows.push([a,[0,-1],c,12]);});
        return result(pick(S,"light","켜는 빛",["빨강+초록","초록+파랑","빨강+파랑","셋 다"]),`빨강, 초록, 파랑 순서로 ${pair(v)}이에요.`,g,["빛의 조합",pair(v)],["결과",["노랑","청록","자홍","흰색"][S.light],1]);
      }),
    step("다른 방법","같은 점에 다르게 갈 수 있을까요?","파랑 (1, 0)과 노랑 (1, 1)로 (3, 2)를 만들어요. 가로 합을 3으로 고정한 채 노랑 몫을 바꿔요.",
      "서로 평행하지 않은 두 방향이면 같은 도착점에 필요한 두 배수는 한 쌍뿐이에요.",S=>{
        const n=S.n,m=3-n;
        return result(slide(S,"n","노랑 배수",0,3),`파랑 ${m}배와 노랑 ${n}배면 (3, ${n})예요. ${n===2?"목표에 닿았어요.":"세로가 달라요."}`,route(X,[1,1],m,n,[3,2]),["파랑",m],["노랑",n],["세로",n,1]);
      }),
    step("나란한 길","방향이 같으면 서로 대신해요","파랑 (1, 0)과 노랑 (2, 0)은 같은 쪽이에요. 노랑 한 번을 파랑 두 번으로 바꿔도 도착점이 같아요.",
      "두 길이 나란하면 두 배수를 마음껏 바꿔도 선 밖으로 나갈 수 없어요.",S=>{
        const n=S.shift,m=4-2*n;
        return result(slide(S,"shift","노랑 배수",0,2),`${m} × 1 + ${n} × 2 = 4예요. 세로는 그대로 0이에요.`,route(X,[2,0],m,n,[4,0]),["파랑",m],["노랑",n],["도착점","(4, 0)",1]);
      }),
    step("좌표 읽기","배수 두 개가 주소가 돼요","파랑 (1, 0)을 먼저, 노랑 (0, 1)을 다음에 써요. 이 순서대로 적은 배수 한 쌍이 점의 <b>좌표</b>예요.",
      "처음 정한 순서를 지켜야 같은 주소를 보고 같은 점을 찾을 수 있어요.",S=>{
        const [m,n]=[[3,2],[2,3],[-2,3]][S.kind];
        return result(pick(S,"kind","주소",["(3, 2)","(2, 3)","(−2, 3)"]),`가로로 ${f(m)}칸, 세로로 ${n}칸 가요. ${m<0?"가로의 음수는 거꾸로 가라는 뜻이에요.":"순서를 바꾼 주소와 견줘 보세요."}`,route(X,Y,m,n),["좌표",pair([m,n]),1]);
      }),
    step("기준 바꾸기","같은 점도 주소가 달라져요","평면의 각 점을 한 가지 배수 쌍으로 나타내는 두 기준 벡터를 <b>기저</b>라고 해요. 점 (4, 2)는 그대로 두고 기준을 바꿔요.",
      "지도에서 한 칸이 나타내는 거리나 방향을 바꾸면 같은 장소를 적는 숫자도 달라져요.",S=>{
        const [a,b,m,n]=[[X,Y,4,2],[[2,0],Y,2,2],[X,[1,1],2,2]][S.baseIndex];
        return result(pick(S,"baseIndex","기준",["기본","가로 두 칸","노랑 대각선"]),`${m} × ${pair(a)} + ${n} × ${pair(b)} = (4, 2)예요.`,route(a,b,m,n,[4,2]),["새 기준의 좌표",pair([m,n]),1]);
      })
  ]);

  function space(d,m=2,n=2,z=2){
    const g=grid([],{bounds:[-4,4,-4,4],dots:[],lines:[],areas:[]});
    if(d>=2)g.areas.push([[[-4,-4],[4,-4],[4,4],[-4,4]],"rgba(40,150,193,.12)"]);
    if(d===3){
      const top=[m,n,z];
      g.lines.push([[[m,n],top,[0,0,z]],pink,2],[[[0,0,z],[m,0,z],top],pink]);
      g.arrows.push(vec([0,0,z],pink));
      g.dots.push([top,pink]);
    }
    if(d>=1){
      g.lines.push([[[-4,0],[4,0]],blue,3,false]);
      g.arrows.push(vec([m,0],blue));
    }
    if(d>=2)g.arrows.push([[m,0],[m,n],gold]);
    g.dots.push([[m,d>=2?n:0],green]);
    return g;
  }
  const span=lesson("span","닿을 수 있는 곳","화살표를 자유롭게 섞으면 선, 면, 공간 중 어디까지 갈까요?","생성공간 일차독립 종속 기저 차원",
    {m:2,n:1,z:2,along:1,remove:0,count:1,dim:1},[
    step("한 줄","레일 위를 앞뒤로 달려요","파랑 (1, 0)에 아무 실수나 곱해요. 이렇게 만들 수 있는 점 전체를 벡터가 만드는 <b>생성공간</b>이라고 해요.",
      "슬라이더는 반 칸씩 움직이지만 실제로는 그 사이와 화면 밖까지 이어지는 직선이에요.",S=>
        result(slide(S,"m","파랑 배수",-4,4,"",.5),`도착점은 ${pair([S.m,0])}예요. 세로 위치는 바뀌지 않아요.`,space(1,S.m),["닿는 곳","직선"],["가로",f(S.m),1])),
    step("두 방향","레일에서 벗어나 봐요","파랑 (1, 0)에 노랑 (0, 1)을 보태요. 두 배수를 따로 정하면 가로와 세로를 마음대로 고를 수 있어요.",
      "두 배수에 어떤 실수든 쓸 수 있으면 격자 사이까지 평면 전체를 채워요.",S=>
        result(weights(S,-3,3),`파랑으로 가로를 정한 뒤 노랑으로 세로를 정해요. 도착점은 ${pair([S.m,S.n])}예요.`,space(2,S.m,S.n),["닿는 곳","평면"],["도착점",pair([S.m,S.n]),1])),
    step("겹치는 길","두 개여도 한 줄에 머물러요","노랑을 (−1, 0)으로 바꿨어요. 두 화살표가 반대로 향하니 파랑 배수에서 노랑 배수를 빼면 돼요.",
      "방향을 뒤집거나 늘리는 일만으로는 새로운 길을 열 수 없어요.",S=>{
        const g=space(1,S.m-S.n);
        g.arrows=[vec([S.m,0],blue,15),[[S.m,0],[S.m-S.n,0],gold,7]];
        return result(weights(S),`가로는 ${f(S.m)} − ${factor(S.n)} = ${f(S.m-S.n)}예요. 세로는 여전히 0이에요.`,g,["도착점",pair([S.m-S.n,0]),1],["닿는 곳","직선"]);
      }),
    step("세 번째 길","바닥 위로 올라갈 수 있나요?","가로와 세로로는 바닥을 다 다녀요. 분홍 화살표가 바닥에 누울 때와 위로 설 때를 견줘 보세요.",
      "위로 선 화살표에 음수를 곱하면 바닥 아래로도 갈 수 있어요.",S=>{
        const g=space(S.along?3:2,2,2,S.z);
        if(!S.along)g.arrows.push(vec([S.z,S.z],pink));
        return result(pick(S,"along","분홍 방향",["바닥 대각선","수직 위"])+slide(S,"z","분홍 배수",1,3),
          S.along?`초록 점에서 높이 ${S.z}까지 올라가요. 높이를 따로 고를 수 있어요.`:`분홍은 파랑과 노랑을 ${S.z}칸씩 가면 만들 수 있어요.`,g,["분홍 끝의 높이",S.along?S.z:0],["닿는 곳",S.along?"공간":"평면",1]);
      }),
    step("하나 빼기","어느 길을 빼도 될까요?","파랑은 가로, 노랑은 세로로 두 칸씩 가요. 초록은 둘의 합이고 분홍은 위로 솟아요. 무엇을 빼도 공간 전체에 닿을까요?",
      "남은 벡터로 만들 수 있는 벡터를 빼도 닿을 수 있는 곳은 같아요.",S=>{
        const g=grid([vec([2,0],blue),vec([0,2],gold),vec([0,0,2],pink),vec([2,2],green)].filter((_,i)=>i!==S.remove+2),{bounds:[-3,3,-3,3]});
        return result(pick(S,"remove","뺄 화살표",["분홍","초록"]),S.remove?"초록은 파랑과 노랑의 합이에요. 빼도 공간 전체에 닿아요.":"높이를 만들 길이 사라졌어요. 초록을 대신 빼 보세요.",g,["남은 수",3],["닿는 곳",S.remove?"공간":"평면",1]);
      }),
    step("최소 개수","꼭 필요한 방향만 남겨요","직선, 평면, 공간을 채우려면 기준 화살표가 최소 몇 개일까요? 앞에서 만든 길 밖으로 나가는 화살표만 세어 보세요.",
      "그렇게 고른 기준은 어느 하나도 나머지로 만들 수 없어요. 이 성질을 일차독립이라고 해요.",S=>{
        const d=S.count+1,g=space(d);
        g.arrows=[vec([3,0]),vec([0,3],gold),vec([0,0,3],pink)].slice(0,d);g.dots=[];g.lines=[];
        return result(pick(S,"count","채울 곳",["직선","평면","공간"]),["앞뒤를 한 방향으로 다녀요.","나란하지 않은 두 방향이 필요해요.","평면 밖으로 나가는 세 번째 방향이 필요해요."][d-1],g,["최소",d+"개",1]);
      }),
    step("차원","서로 따로 정할 숫자를 세요","기저를 이루는 벡터의 개수를 <b>차원</b>이라고 해요. 원점만 있는 경우부터 방 안을 날아다니는 경우까지 견줘요.",
      "화살표가 많아도 한 줄에 누워 있고 길이가 있는 게 하나라도 있으면 1차원이에요.",S=>{
        const d=S.dim;
        return result(pick(S,"dim","움직일 곳",["원점","선","면","공간"]),["원점에만 머물러요. 정할 숫자가 없어요.","선 위의 위치 하나를 정해요.","가로와 세로를 따로 정해요.","가로, 세로, 높이를 따로 정해요."][d],space(d,d?2:0,1,3),["필요한 숫자",d+"개"],["차원",d+"차원",1]);
      })
  ]);
  return [dp,proj,combo,span];
})();
