"use strict";

SIZE.calc3Ladder=[240,90,240];
ART.calc3Ladder=(w,d,h,o)=>{
  const a=44*o.run,b=44*Math.sqrt(25-o.run**2);
  let s=cube(0,0,0,w,d,5,MAT.white)+cube(0,0,5,8,d,h-5,MAT.white);
  const at=(t,j)=>[9+a*t,j,6+b*(1-t)];
  for(let i=1;i<9;i++) s+=line([at(i/9,16),at(i/9,74)],MAT.navy[1],6);
  for(const j of [16,74]){
    s+=line([at(0,j),at(1,j)],MAT.navy[2],12)+line([at(0,j),at(1,j)],MAT.sun[1],8);
    s+=cube(a+1,j-7,5,16,14,9,MAT.navy);
  }
  return s+line([[9,d,6+b],[9,d,6],[9+a,d,6]],MAT.acc[1],3);
};
SIZE.calc3Balloon=[160,160,245];
ART.calc3Balloon=(w,d,h)=>{
  const r=w/2,[u,v]=P(r,r,h-r);
  return line([[r,r,0],[r+10,r,26],[r-8,r,50],[r,r,h-w]])+
    `<g transform="translate(${u} ${v})"><path d="M0 ${r-4}l-8 16h16Z" fill="#cb4260"/>
    <circle r="${r}" style="fill:#ce4361"/><circle class="n" cx="${-r*.08}" cy="${-r*.08}" r="${r*.88}" style="fill:#fa7382"/>
    <ellipse class="n" cx="${-r*.4}" cy="${-r*.5}" rx="${r*.21}" ry="${r*.11}" style="fill:white" transform="rotate(-20)"/>
    <path d="M0 0H${r}" style="stroke:white;stroke-width:3"/></g>`;
};
SIZE.calc3Cone=[220,220,240];
ART.calc3Cone=(w,d,h,o)=>{
  const a=w/2,b=d/2,t=h*o.level/12;
  const shell=(z,c)=>pg([[a,b,0],[a-z/4,b+z/4,z],[a+z/4,b-z/4,z]],c);
  let s=shell(h,"#e0edf8")+shell(t,MAT.acc[1])+disc(a,b,t,t/2,MAT.acc[0]);
  for(let i=1;i<=6;i++) s+=line([[a+i*10,b-i*10,i*40],[a+i*10-9,b-i*10+9,i*40]],MAT.navy[2],2);
  return s+disc(a,b,h,h/2,"none")+line([[a,b,0],[a,b,t],[a+t/4,b-t/4,t]],MAT.sun[1],3);
};

const [RATES,NEWTON,APPROX,TAYLOR]=(()=>{
  const f=(x,n=4)=>String(+x.toFixed(n)), err=x=>x!==0&&Math.abs(x)<.00001?Math.abs(x).toExponential(2):f(Math.abs(x),6);
  const slider=(S,k,name,a,b,d=1,u="")=>range(name,k,S[k],a,b,d,S[k]+u,a+u,b+u);
  const choose=(S,k,name,opts)=>picks(name,k,opts,S[k]);
  const stats=(a,b,c,d)=>[[a,b,0],[c,d,1]];
  // 조작과 그림이 같은 계산을 쓰도록 한 단계의 결과를 묶어요.
  function step(n,h,b,view,r){
    return {n,h,k:"직접 해보기",legend:SIM,b:"<p>"+b+"</p>",r,
      c:S=>{const [ui,msg]=view(S);return ctl(ui)+(msg.startsWith("<table")?msg.replace("</table>","</table><p>"):"<p>"+msg)+"</p>";},
      hud:S=>view(S)[2],scene:S=>view(S)[3]};
  }
  function lesson(id,title,sub,key,state,goals,steps,acts={}){
    return {id,title,sub,key,legend:SIM,init:()=>({step:0,...state}),enter:()=>{},acts,goals,steps,hud:S=>steps[S.step].hud(S)};
  }
  // 등각 투영의 세로 이동을 상쇄해 수평인 수직 좌표평면을 만들어요.
  function plot(fn,a,b,lo,hi,x,model){
    const point=(t,v)=>{
      const u=500*((t-a)/(b-a)-.5);
      return [u,0,320+u/2+265*(v-lo)/(hi-lo)];
    };
    const W=[],B=[],L=[],V=[point(a,lo),point(b,hi)];
    const stroke=(p,tone)=>W.push({p,tone});
    const dot=(id,t,v,tone="sun")=>{
      const [x,y,z]=point(t,v);
      B.push({id,...WHEEL,x:x-8,y:-4,z:z-8,w:16,d:4,h:16,tone});
    };
    const curve=(g,tone)=>stroke(seq(121,i=>{const t=a+(b-a)*i/120;return point(t,g(t));}),tone);
    const base=Math.max(lo,Math.min(hi,0));
    stroke([point(a,base),point(b,base)],"solid");
    if(a<=0&&b>=0) stroke([point(0,lo),point(0,hi)],"solid");
    for(let i=0;i<=10;i++){
      const t=a+(b-a)*i/10;
      stroke([point(t,base),point(t,base+(hi-lo)*.018)],"solid");
    }
    curve(fn,"acc thick");
    if(model) curve(model,"sun thick");
    stroke([point(x,base),point(x,fn(x))],"mute");
    dot("cursor",x,fn(x));
    if(model){
      stroke([point(x,fn(x)),point(x,model(x))],"bad thick");
      dot("estimate",x,model(x),"dark");
    }
    for(const [id,t] of [["left",a],["right",b]]){
      const [x,y,z]=point(t,lo);
      L.push({id,x,y,z,dy:30,text:"x = "+f(t)});
    }
    return {B,W,L,V,point,stroke,dot};
  }
  const vol=x=>x*(12-2*x)**2,rate=x=>(12-2*x)*(12-6*x);
  more(KEEP["best"],{init:{shape:0,answer:-1,limit:1},goals:[["봉우리와 골짜기 구별하기",0],["끝점까지 비교하기",1]],steps:[
    step("봉우리와 골","가운데가 높을까요, 낮을까요?","동네 뒷산처럼 주변보다 높은 곳은 <b>극대</b>, 골짜기처럼 낮은 곳은 <b>극소</b>예요. 기울기 표로 x = 0을 살펴봐요.",S=>{
      const m=S.shape?1:-1;
      return [choose(S,"shape","곡선",["−x²","x²"])+choose(S,"answer","가운데 점",["극대","극소"]),
        table(["x","−1","0","1"],[["기울기",-2*m,0,2*m]])+
        (S.answer<0?"왼쪽부터 부호를 읽어 보세요.":(S.answer===S.shape?"맞아요. ":"다시 봐요. ")+(m>0?"내려가다 올라가니 극소예요.":"올라가다 내려가니 극대예요.")),
        stats("기울기",0,"두 번 미분",2*m),plot(x=>m*x*x,-2,2,-4,4,0)];
    },"기울기가 0일 때 두 번 미분한 값이 양수면 극소, 음수면 극대예요."),
    step("양 끝 확인","자르는 길이에 제한이 있다면","12 cm 정사각형 종이를 다시 접어요. 1 cm부터 정한 길이까지만 자를 수 있어요. 두 <b>끝점</b>과 구간 안의 봉우리를 비교해요.",S=>{
      const u=[1.5,2.5,4][S.limit],xs=u<2?[1,u]:[1,2,u],x=Math.min(2,u);
      return [choose(S,"limit","자를 수 있는 최대 길이",["1.5 cm","2.5 cm","4 cm"]),
        table(["길이",...xs],[[ "부피",...xs.map(vol)],["기울기",...xs.map(rate)]])+
        (u<2?"계속 커져서 오른쪽 끝이 최대예요.":"2 cm에서 가장 많이 담아요."),
        stats("자른 길이",x+" cm","최대 부피",vol(x)+" cm³"),plot(vol,1,u,0,140,x)];
    })
  ]});

  const pi=Math.PI, height=x=>Math.sqrt(25-x*x);
  function object(b,text,extra=[]){
    return {B:[b,...extra],L:[under(b,text)],V:[[-155,0,280],[155,0,0],[0,0,330]]};
  }
  const ladder=(x,v=0)=>{
    const sc=object(part("calc3Ladder","ladder",0,0,{run:x}),"벽에서 "+x+" m");
    if(v) sc.W=[
      {p:[[-111+44*x,52,8],[-111+44*x+45*v,52,8]],tone:"sun thick",arrow:1,over:1},
      {p:[[-111,52,6+44*height(x)],[-111,52,6+44*height(x)-40*v*x/height(x)]],tone:"acc thick",arrow:1,over:1}
    ];
    return sc;
  };
  const balloon=(r,label)=>object(part("calc3Balloon","ball",0,0,{w:30*r,d:30*r,h:80+30*r}),label||"반지름 "+r+" cm");
  const cone=(level,pump=false,width=6)=>object(part("calc3Cone","cup",0,0,{level}),"물 높이 "+level+" cm",
    pump?[part("bar","stream",0,0,{w:width,d:width,h:310-level*20,z:level*20,m:"acc"})]:[]);
  const rates=lesson("rates","함께 변하는 양들","한쪽의 속도로 다른 쪽의 속도를 알아내요.","연관 변화율 사다리 풍선 원뿔 단위",
    {run:3,radius:3,level:6,order:-1,unit:-1,speed:1},
    [["길이와 속도 잇기",0],["물 높이 계산하기",2],["단위 확인하기",5],["필요한 물의 양 찾기",6]],[
    step("사다리","아래를 밀면 위가 내려와요","5 m 사다리의 밑을 벽에서 초당 1 m씩 멀리 밀어요. 거리 x와 높이 y가 한 끈에 묶인 듯 변해요. 이런 속도를 <b>연관 변화율</b>로 살펴봐요.",S=>{
      const x=S.run,y=height(x);
      return [slider(S,"run","벽과 거리",1,4.5,.5," m"),"x² + y² = 25를 시간으로 미분하면 2x × 1 + 2y × y′ = 0이에요. 높이 변화율은 −x/y ≈ <b>"+f(-x/y,3)+" m/s</b>예요.",stats("높이",f(y,2)+" m","하강 속력",f(x/y,3)+" m/s"),ladder(x)];
    }),
    step("풍선","같은 양을 불어 넣어도 달라요","공처럼 둥근 풍선에 초당 100 cm³씩 넣어요. 부피 4πr³/3을 시간으로 미분하면 4πr² × r′이에요.",S=>{
      const r=S.radius,A=4*pi*r*r;
      return [slider(S,"radius","반지름",1,6,.5," cm"),"반지름은 초당 약 <b>"+f(100/A)+" cm</b> 늘어요. 같은 양이 더 넓은 겉면에 퍼질수록 더디게 늘어요.",stats("겉넓이",f(A,1)+" cm²","반지름 속도",f(100/A)+" cm/s"),balloon(r)];
    }),
    step("원뿔 컵","위로 갈수록 물이 천천히 차요","꼭짓점이 아래인 컵에 초당 30 cm³씩 부어요. 물 높이 h의 절반이 수면 반지름이라 부피는 πh³/12예요.",S=>{
      const h=S.level,A=pi*h*h/4;
      return [slider(S,"level","물 높이",2,11,1," cm"),"30 = (πh²/4) × h′이에요. 30을 수면 넓이로 나누면 초당 약 <b>"+f(30/A,3)+" cm</b> 올라요.",stats("수면",f(A,2)+" cm²","상승 속력",f(30/A,3)+" cm/s"),cone(h,true)];
    }),
    step("풀이 순서","순간의 값은 언제 넣을까요?","그림에 h와 반지름을 표시했어요. 물 높이가 6 cm인 순간의 속도를 구하는 순서를 골라요.",S=>[
      choose(S,"order","그림 다음에는",["식 → 대입 → 미분","식 → 미분 → 대입","대입 → 식 → 미분"]),
      S.order<0?"그림에서 함께 변하는 두 길이를 먼저 찾아보세요.":S.order===1?"맞아요. V = πh³/12를 미분한 뒤 h = 6을 넣으면 30 = 9πh′이에요.":"높이를 처음부터 6으로 고정하면 높이가 변한다는 정보가 사라져요.",
      stats("높이","6 cm","반지름","3 cm"),cone(6,S.order===1)]),
    step("속력의 비","위쪽이 더 빠른 때를 찾아요","사다리 밑을 미는 속력을 바꿔도 같은 자세라면 위와 아래의 속력 비는 x/y예요. 두 속력을 비교해 보세요.",S=>{
      const x=S.run,k=x/height(x);
      return [slider(S,"run","벽과 거리",1,4.5,.5," m")+choose(S,"speed","아래 속력",["0.5 m/s","1 m/s","2 m/s"]),
        "위쪽이 아래쪽의 약 "+f(k,2)+"배예요. "+(k>1?"거리보다 높이가 작아서 위가 더 빨라요.":"높이가 더 커서 위가 더 느려요."),
        stats("위쪽",f(k*2**(S.speed-1),3)+" m/s","속력 비",f(k,3)),ladder(x,2**(S.speed-1))];
    }),
    step("단위 점검","나누고 나면 무엇이 남나요?","풍선에 들어가는 부피의 변화율을 겉넓이로 나눠요. 단위도 숫자처럼 나눠서 반지름 속도가 맞는지 확인해요.",S=>[
      choose(S,"unit","(cm³/s) ÷ cm²",["cm²/s","cm/s","cm³/s"]),
      (S.unit===1?"맞아요. ":S.unit<0?"":"다시 골라 봐요. ")+"cm 세 개 중 두 개가 지워져 cm/s가 남아요.",
      stats("공기","100 cm³/s","겉넓이",f(4*pi*S.radius**2,2)+" cm²"),balloon(S.radius,["넓이의 변화율","반지름의 변화율","부피의 변화율"][S.unit])]),
    step("거꾸로","수면을 일정하게 올리려면","원뿔 컵에 물을 부어요. 이번에는 물 높이를 초당 1 cm씩 올리고 싶어요. 수도꼭지를 얼마나 열어야 할까요?",S=>{
      const h=S.level,q=pi*h*h/4;
      return [slider(S,"level","물 높이",2,11,1," cm"),"수면 넓이에 상승 속력을 곱해요. 지금은 초당 약 <b>"+f(q,2)+" cm³</b>가 필요해요.",stats("높이 변화","1 cm/s","필요한 물",f(q,2)+" cm³/s"),cone(h,true,h*1.4)];
    },"높이가 두 배가 되면 수면 넓이가 네 배라 물도 초당 네 배씩 넣어야 해요.")
  ]);
  const root=(a,n,start=2)=>{
    let x=start;
    for(let i=0;i<n;i++) x=(x+a/x)/2;
    return x;
  };
  function hop(a,x,tangent=true){
    const g=plot(t=>t*t-a,0,Math.max(2.2,x+.2,Math.sqrt(a)*1.15),-a,Math.max(2,x*x-a),x);
    if(tangent){
      const u=root(a,1,x);
      g.stroke([g.point(x,x*x-a),g.point(u,0)],"sun thick");
      g.dot("next",u,0,"acc");
    }
    return g;
  }
  const newton=lesson("newton","근사로 답 찾기","접선을 타고 식의 값이 0이 되는 곳을 찾아요.","뉴턴법 방정식 제곱근 오차 접선",
    {guess:1.5,count:0,reps:2,target:0,start:0,flat:0,digits:1},
    [["접선 따라가기",1],["제곱근 구하기",3],["실패하는 출발점 찾기",4],["멈출 조건 정하기",6]],[
    step("답의 위치","넓이가 2인 정사각형의 한 변","자로 재듯 한 변 x를 조금씩 늘려 봐요. x² = 2의 양수인 답은 파란 곡선 f(x) = x² − 2가 가로축을 지나는 곳이에요.",S=>{
      const x=S.guess,y=x*x-2;
      return [slider(S,"guess","한 변",1,2,.01),"넓이가 2보다 "+f(Math.abs(y))+"만큼 "+(y>0?"커요. 더 짧게 해 봐요.":"작아요. 더 길게 해 봐요."),stats("넓이",f(x*x),"f(x)",f(y)),hop(2,x,false)];
    }),
    step("접선 타기","직선을 따라 가로축까지","지금 점에서 그은 노란 접선이 가로축을 만나는 곳을 다음 x로 써요. 이렇게 반복하는 <b>뉴턴법</b>의 한 걸음은 x − f(x)/f′(x)예요.",S=>{
      const n=S.count,x=root(2,n),u=root(2,n+1);
      return [(n<4?act("advance","한 걸음"):"")+act("restart","처음으로",1),
        n<4?"기울기는 2x예요. 다음 x는 "+f(x,7)+" − ("+f(x*x-2,7)+")/"+f(2*x,7)+" ≈ <b>"+f(u,8)+"</b>예요.":"네 걸음 만에 √2와의 차이가 0.00000001보다 작아졌어요.",
        stats("걸음",n,"현재 x",f(x,8)),hop(2,x)];
    }),
    step("맞는 자리","몇 자리까지 같을까요?","2에서 출발해 √2를 찾아요. 소수점 아래 숫자를 왼쪽부터 여덟 자리까지 반올림 없이 비교해요.",S=>{
      const x=root(2,S.reps),str=v=>String(Math.floor(v*1e8)).slice(1);
      let d=0;
      while(d<8&&str(x)[d]===str(Math.SQRT2)[d]) d++;
      const B=seq(8,i=>part("bar","digit"+i,(i-3.5)*58,0,{w:46,d:45,h:i<d?105:14,m:i<d?"acc":"steel"}));
      return [slider(S,"reps","걸음 수",0,4),table(["현재 값","√2"],[[Math.floor(x)+"."+str(x),"1."+str(Math.SQRT2)]])+"앞에서부터 "+d+"자리가 같아요.",stats("걸음",S.reps,"일치",d+"자리"),{B,L:[under(B[0],"첫째 자리"),above(B[7],"여덟째 자리")],V:[[200,0,130]]}];
    }),
    step("제곱근","두 수의 평균으로 줄여 가요","x² − A의 기울기는 2x예요. 뉴턴법 식을 정리하면 x와 A/x의 평균이 나와요. 2에서 시작해 네 번 계산해 봐요.",S=>{
      const a=[3,7,10][S.target],x=root(a,4);
      return [choose(S,"target","A",["3","7","10"]), "첫걸음은 (2 + "+a+"/2)/2 = "+root(a,1)+"예요. 네 번 뒤 제곱하면 약 "+f(x*x,8)+"이에요.",stats("√"+a+" 어림",f(x,8),"제곱한 뒤 차이",err(x*x-a)),hop(a,x)];
    }),
    step("맴돌기","두 점을 오갈 수도 있어요","이번 식은 f(x) = x³ − 2x + 2예요. 기울기 3x² − 2를 써서 출발점마다 네 걸음을 따라가요.",S=>{
      const x=[0,1,-2][S.start],fn=t=>t**3-2*t+2,g=plot(fn,-2.2,1.3,-4.5,3.5,x),xs=[x];
      for(let i=0;i<4;i++){
        const t=xs[i],u=t-fn(t)/(3*t*t-2);
        g.stroke([g.point(t,fn(t)),g.point(u,0),g.point(u,fn(u))],"sun thick");
        xs.push(u);
      }
      return [choose(S,"start","출발점",["0","1","−2"]),xs.map(v=>f(v,4)).join(" → ")+"<br>"+(x<0?"왼쪽 교점에 가까워져요.":"0과 1을 오가요. 출발점을 바꿔 봐요."),stats("출발",x,"네 걸음 뒤",f(xs[4],6)),g];
    }),
    step("평평한 곳","기울기가 작으면 멀리 튀어요","다시 x² − 2예요. 접선이 수평에 가까울수록 가로축까지 멀리 가야 해요. 0에서 출발하면 어떻게 될까요?",S=>{
      const x=[.5,.1,0][S.flat],u=x?root(2,1,x):null;
      const g=plot(t=>t*t-2,0,2,-2.5,2,x);
      g.stroke([g.point(0,-2-x*x),g.point(u||2,u?0:-2)],"sun thick");
      if(u)g.dot("next",u,0);
      return [choose(S,"flat","출발점",["0.5","0.1","0"]),x?"기울기 "+2*x+"로 나누니 다음 x가 "+f(u)+"까지 가요.":"0으로 나눌 수 없어요. 수평인 접선도 가로축을 만나지 않아요.",stats("기울기",2*x,"다음 x",u??"없음"),g];
    }),
    step("멈출 때","원하는 정확도에서 멈춰요","계산기처럼 반복 횟수를 정해 봐요. √2를 찾을 때 제곱한 값과 2의 차이가 기준보다 작아지면 멈춰요.",S=>{
      const tol=[.1,.001,.000001][S.digits];
      let n=0;
      while(Math.abs(root(2,n)**2-2)>=tol)n++;
      const x=root(2,n);
      return [choose(S,"digits","차이 기준",["0.1","0.001","0.000001"]),"2부터 "+n+"번 계산했어요. |x² − 2| ≈ "+err(x*x-2)+"이므로 멈춰요.",stats("걸음",n,"어림값",f(x,8)),hop(2,x,false)];
    },"반복이 끝나지 않을 때를 대비해 횟수에도 한도를 둘 수 있어요. 식의 값과 답의 오차는 서로 달라요.")
  ],{advance:S=>{S.count=Math.min(4,S.count+1);},restart:S=>{S.count=0;}});

  const square=x=>x*x,linear=x=>4*x-4;
  function tile(a,d){
    const w=24*a,t=24*d;
    const B=[{id:"tile",x:-w/2,y:-w/2,z:0,w,d:w,h:12,tone:"acc"}];
    if(t>0) B.push({id:"stripA",x:w/2,y:-w/2,z:0,w:t,d:w,h:12,tone:"sun"},
      {id:"stripB",x:-w/2,y:w/2,z:0,w,d:t,h:12,tone:"sun"},
      {id:"corner",x:w/2,y:w/2,z:0,w:t,d:t,h:12,tone:"bad"});
    return {B,L:[under(B[0],"처음 한 변 "+a+" cm",{dy:w/2+t+28})],V:[[-150,150,0],[150,-150,0]]};
  }
  const approx=lesson("approx","작게 보면 직선","접선으로 가까운 값을 어림하고 차이도 재 봐요.","일차 근사 선형 근사 미분 측정 오차 사인",
    {zoom:0,delta:.2,gap:.5,rad:.3,inc:.5,side:0,distance:1},
    [["확대해서 보기",0],["일차 근사 계산하기",1],["사인 어림하기",3],["측정 오차 살피기",5]],[
    step("확대경","굽은 길도 가까이서 보면","커다란 원의 테두리도 돋보기로 보면 곧아 보여요. 파란 y = x²과 x = 2에서 그은 노란 접선을 같은 비율로 확대해 봐요.",S=>{
      const k=[1,2,5,10,50][S.zoom],d=1/k;
      return [choose(S,"zoom","확대 배율",["1배","2배","5배","10배","50배"]),"오른쪽 끝에서 두 높이의 차이는 "+f(d*d)+"예요. 가까이 볼수록 틈이 좁아져요.",stats("확대",k+"배","중심","(2, 4)"),plot(square,2-d,2+d,4-5*d,4+5*d,2+d,linear)];
    }),
    step("접선의 식","알던 값에 변화량을 더해요","출발점 a에서 조금 움직인 거리 Δx에 기울기를 곱해요. <b>일차 근사</b>는 f(a) + f′(a) × Δx예요. x²에서 a = 2로 잡아요.",S=>{
      const d=S.delta,x=2+d;
      return [slider(S,"delta","Δx",-.5,.5,.05),"기울기가 4라서 "+f(x)+"² ≈ 4 + 4 × ("+d+") = <b>"+f(linear(x))+"</b>예요.",stats("접선",f(linear(x)),"실제",f(x*x)),plot(square,1.4,2.6,1,7,x,linear)];
    }),
    step("빠진 조각","작은 정사각형이 남아요","한 변 2 cm인 타일을 가로세로 Δx씩 늘려요. 노란 띠 둘만 더하면 빨간 모서리만큼 작게 어림해요.",S=>{
      const d=S.gap;
      return [slider(S,"gap","Δx",.1,1,.1," cm"),"(2 + Δx)² = 4 + 4Δx + Δx²이에요. 빠진 넓이는 "+d+"² = <b>"+f(d*d)+" cm²</b>예요.",stats("어림 넓이",f(4+4*d)+" cm²","실제 넓이",f((2+d)**2)+" cm²"),tile(2,d)];
    },"늘린 길이를 절반으로 줄이면 넓이의 오차는 4분의 1로 줄어요."),
    step("작은 각","사인을 각도 값으로 어림해요","라디안으로 잰 x가 0에 가까우면 sin x ≈ x예요. 0에서 사인 값은 0이고 기울기는 1이라 노란 접선은 y = x예요.",S=>{
      const x=S.rad;
      return [slider(S,"rad","각도",0,1.5,.05," rad"),"sin("+x+") ≈ "+f(Math.sin(x),6)+"이에요. x로 대신하면 차이는 약 "+err(x-Math.sin(x))+"예요.",stats("직선",x,"사인",f(Math.sin(x),5)),plot(Math.sin,-1.5,1.5,-1.5,1.5,x,t=>t)];
    }),
    step("작은 변화","넓이는 얼마나 늘어날까요?","한 변이 5 cm인 정사각형을 키워요. 기울기와 작은 길이 변화 dx를 곱한 <b>미분</b> df로 넓이의 변화를 어림해요.",S=>{
      const d=S.inc;
      return [slider(S,"inc","dx",.1,1,.1," cm"),"df = 2 × 5 × "+d+" = "+f(10*d)+" cm²예요. 모서리까지 합치면 "+f(10*d+d*d)+" cm² 늘어요.",stats("변화 어림",f(10*d)+" cm²","빠진 넓이",f(d*d)+" cm²"),tile(5,d)];
    }),
    step("자의 눈금","같은 눈금 차이도 커져요","정사각형 한 변을 잴 때 0.1 cm까지 차이가 날 수 있어요. 넓이에 미치는 영향을 기울기 2x로 어림해요.",S=>{
      const a=[2,5,10][S.side];
      return [choose(S,"side","잰 길이",["2 cm","5 cm","10 cm"]),"넓이 오차는 대략 ±"+f(.2*a)+" cm²예요. 실제 한 변이 0.1 cm 더 길면 넓이는 "+f(.2*a+.01)+" cm² 더 커요.",stats("길이 오차","±0.1 cm","넓이 어림 오차","±"+f(.2*a)+" cm²"),tile(a,.1)];
    }),
    step("어림의 한계","멀리 가도 믿을 수 있을까요?","√x를 4에서 어림해요. 기울기가 1/4이라 노란 접선은 2 + (x − 4)/4예요. 차이 0.1까지 허용한다면 어디서 쓸 수 있을까요?",S=>{
      const x=[4.4,6,9,16][S.distance],g=t=>1+t/4,e=g(x)-Math.sqrt(x);
      return [choose(S,"distance","x",["4.4","6","9","16"]),"차이는 약 "+err(e)+"예요. "+(e<=.1?"허용 범위 안이에요.":"너무 커요. 더 가까운 곳에 접선을 그어야 해요."),stats("접선",f(g(x)),"제곱근",f(Math.sqrt(x))),plot(Math.sqrt,0,16,0,5,x,g)];
    })
  ]);
  const fact=n=>n<2?1:n*fact(n-1);
  const poly=(x,n)=>seq(n+1,i=>x**i/fact(i)).reduce((a,b)=>a+b,0);
  const sine=(x,n)=>seq(n,i=>(-1)**i*x**(2*i+1)/fact(2*i+1)).reduce((a,b)=>a+b,0);
  const expPlot=(n,x)=>plot(Math.exp,-1.5,1.5,-.6,4.6,x,t=>poly(t,n));
  const compare=(v,u)=>stats("다항식",f(u,6),"차이",err(v-u));
  const taylor=lesson("taylor","다항식으로 흉내 내기","닮은 곡선을 한 항씩 만들어 봐요.","테일러 다항식 지수함수 사인 팩토리얼 오차",
    {degree:0,terms:0,power:3,wave:1,fac:1,far:1,split:0},
    [["휘어짐 맞추기",0],["항을 더해 e 구하기",2],["사인과 비교하기",3],["팩토리얼 이해하기",4],["계산 범위 줄이기",6]],[
    step("곡선 흉내","휘어지는 정도도 맞춰 봐요","구부러진 철사를 따라 노란 선을 휘어 봐요. 파란 eˣ은 0에서 값도 기울기도 1이에요. 두 번 미분한 값까지 맞추면 더 닮아요.",S=>{
      const n=S.degree+1;
      return [choose(S,"degree","노란 선",["1 + x","1 + x + x²/2"]),n===1?"직선은 두 번 미분하면 0이에요.":"x²/2를 더하니 두 번 미분한 값도 1이에요.",compare(Math.E,poly(1,n)),expPlot(n,1)];
    }),
    step("한 항씩","같은 점에서 더 많이 맞춰요","한 점에서 함수의 값과 여러 번 미분한 값을 맞춘 식을 <b>테일러 다항식</b>이라고 해요. eˣ을 0에서 맞춰 가며 x = 1.5에서 비교해요.",S=>{
      const n=S.terms;
      return [(n<5?act("add","한 항 더하기"):"")+act("clearTerms","처음으로",1),
        ["1","x","x²/2","x³/6","x⁴/24","x⁵/120"].slice(0,n+1).join(" + ")+"<br>1.5를 넣으면 약 "+f(poly(1.5,n),6)+"이에요.",compare(Math.exp(1.5),poly(1.5,n)),expPlot(n,1.5)];
    }),
    step("e 계산","1을 넣어 e를 어림해요","eˣ에 x = 1을 넣어요. 1 + 1 + 1/2 + 1/6 + …처럼 앞 항을 차례로 1, 2, 3, …으로 나눠 더해요.",S=>{
      const n=S.power,v=poly(1,n);
      const B=chart(seq(9,i=>poly(1,i)),{unit:80,tone:i=>i===n?"sun":i<n?"acc":"steel"});
      return [slider(S,"power","최고 차수",1,8),"마지막에 더한 수는 1/"+fact(n)+"이에요. 누적 합 "+f(v,7)+"을 e ≈ "+f(Math.E,7)+"과 비교해요.",compare(Math.E,v),{B,L:[above(B[n],n+"차까지"),under(B[0],"상수항")]}];
    }),
    step("사인 흉내","이번엔 빼고 더하기를 반복해요","사인을 0에서 짝수 번 미분한 값은 0이에요. 홀수 차수만 남고 부호가 번갈아 바뀌어요. 2 라디안에서 비교해요.",S=>{
      const n=S.wave+1,v=sine(2,n);
      return [choose(S,"wave","항 개수",["1개","2개","3개","4개"]),["x"," − x³/6"," + x⁵/120"," − x⁷/5040"].slice(0,n).join("")+"<br>2를 넣으면 약 "+f(v,6)+"이에요. sin 2는 약 "+f(Math.sin(2),6)+"예요.",compare(Math.sin(2),v),plot(Math.sin,-2.3,2.3,-2.3,2.3,2,t=>sine(t,n))];
    }),
    step("팩토리얼","분모에 큰 수가 붙는 까닭","xⁿ을 n번 미분하면 n부터 1까지 곱한 수가 남아요. 이 수를 <b>팩토리얼</b>이라 하고 n!로 써요.",S=>{
      const n=S.fac+2,k=fact(n);
      const B=chart(seq(n+1,i=>fact(n)/fact(n-i)),{unit:190/k,sp:68,tone:i=>i===n?"sun":"acc"});
      return [choose(S,"fac","n",["2","3","4","5"]),seq(n,i=>n-i).join(" × ")+" = "+k+"예요. xⁿ을 미리 "+k+"로 나누면 n번 미분한 값이 1이 돼요.",stats("미분 횟수",n,"n!",k),{B,L:[under(B[0],"처음 계수 1"),above(B[n],"마지막 "+k)]}];
    }),
    step("닮은 범위","중심에서 멀어지면 어떨까요?","사인을 x − x³/6 + x⁵/120으로 어림해요. 0 근처에서 맞춘 식을 멀리까지 쓰면서 두 점의 높이 차이를 재 보세요.",S=>{
      const x=S.far,v=sine(x,3);
      return [slider(S,"far","중심에서 거리",0,4,.25," rad"),"sin x ≈ "+f(Math.sin(x),5)+"예요. "+(Math.abs(v-Math.sin(x))>.01?"차이가 0.01을 넘었어요.":"차이가 0.01 이내예요."),compare(Math.sin(x),v),plot(Math.sin,0,4,-1,2, x,t=>sine(t,3))];
    }),
    step("계산기","작은 수로 나눠서 계산해요","계산기에서 쓸 수 있는 방법을 시험해요. e²을 구할 때 2를 m으로 나누고, e의 2/m승을 4차식으로 어림한 뒤 m제곱해요.",S=>{
      const m=[1,2,4,8][S.split],u=poly(2/m,4),v=u**m;
      return [choose(S,"split","m",["1","2","4","8"]),"4차식에 "+2/m+"을 넣으면 약 "+f(u,6)+"이에요. 이 값을 "+m+"제곱해 e² ≈ "+f(Math.exp(2),6)+"과 비교해요.",compare(Math.exp(2),v),plot(Math.exp,0,2,0,8,2,t=>poly(t/m,4)**m)];
    },"같은 차수라도 작은 수를 넣으면 여기서는 더 잘 맞아요. 실제 계산 방법은 기기에 따라 달라요.")
  ],{add:S=>{S.terms=Math.min(5,S.terms+1);},clearTerms:S=>{S.terms=0;}});
  return [rates,newton,approx,taylor];
})();
