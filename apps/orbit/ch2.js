"use strict";
// 궤도면을 위에서 보아 길이와 넓이의 비를 그대로 보존해요.
const [ORBVEL,ELLIPSE,EQUALAREA,KEPLER3,ORBNRG,ESCAPE]=(()=>{
  const tau=2*Math.PI, root=Math.sqrt, mu=398600, R=6371;
  const f=(v,n=2)=>Number(v.toFixed(n))+"", km=v=>num(v)+" km", speed=v=>f(v)+" km/s";
  const vc=r=>root(mu/r), period=r=>tau*r/vc(r), escV=(r,g=mu)=>root(2*g/r);
  const blue="#2867bc", gold="#e88a19", ink="#304664", gray="#91a6bc", green="#219680";
  const arc=(fn,end=tau,start=0,n=160)=>seq(n+1,i=>fn(start+(end-start)*i/n));
  const oval=(a,e,t)=>[a*Math.cos(t),-a*root(1-e*e)*Math.sin(t)];
  // M은 시간에 비례해요. E - e sin E = M을 이분법으로 풀어요.
  function anomaly(M,e){
    let lo=M-e,hi=M+e;
    for(let i=0;i<42;i++){
      const t=(lo+hi)/2;
      if(t-e*Math.sin(t)<M) lo=t; else hi=t;
    }
    return (lo+hi)/2;
  }
  SIZE.orbit2Sky=[350,350,4];
  ART.orbit2Sky=(w,d,h,o)=>{
    const xy=([x,y])=>[y+x/(2*C),y-x/(2*C),0];
    const dot=([x,y],r,c,edge="none")=>`<circle cx="${x}" cy="${y}" r="${r}" style="fill:${c};stroke:${edge};stroke-width:1.6"/>`;
    const stroke=(points,c,width,dash)=>line(points.map(xy),c,width,dash?'stroke-dasharray="6 6"':"");
    let s="";
    for(const [type,q,r,c] of o.layers){
      if(type==="line") s+=stroke(q,r,c,false);
      if(type==="dash") s+=stroke(q,r,c,true);
      if(type==="fill") s+=pg(q.map(xy),r,NOL);
      if(type==="ball"){
        const [x,y]=q;
        s+=`<g transform="translate(${x} ${y}) scale(${r/40})">`;
        if(c==="sun"){
          s+=dot([0,0],52,"#ffbd3b33")+dot([0,0],44,"#ffca48");
          s+=dot([0,0],40,"#ff9529")+dot([-4,-5],34,"#ffdb52")+dot([-13,-16],12,"#fff1a4");
        }else if(c==="earth"){
          s+=dot([0,0],40,"#87cee8")+dot([0,0],39,"#3986cc");
          s+='<path class="n" style="fill:#83d39d" d="M-36 -15Q-25 -37 -9 -35L-3 -24 -13 -16 -6 -9 -16 0 -25 -3ZM-17 2L-6 0 6 10 -10 32 -14 15ZM4 -26L21 -30 36 -14 26 -4 16 -8 21 4 10 23 4 7 -4 1 2 -10 10 -15Z"/>';
        }else s+=dot([0,0],40,c);
        s+='<path class="n" style="fill:#12234933" d="M-31 25Q30 44 32 -24A40 40 0 0 1 -31 25Z"/>'+dot([-16,-19],8,"#ffffff70")+"</g>";
      }
      if(type==="sat"){
        const [x,y]=xy(q);
        s+=cube(x-26,y-3,0,52,6,5,MAT.steel);
        for(const u of [-36,12]) for(let i=0;i<3;i++) s+=cube(x+u+i*8,y-10,4,8,20,3,MAT.navy);
        s+=cube(x-10,y-9,-4,20,18,19,MAT.white)+cyl(x,y,15,7,5,MAT.sun);
      }
    }
    return `<g transform="translate(0 ${(w+d)/4-h/2})">${s}</g>`;
  };
  const path=(q,c=blue,w=3,dash=false)=>[dash?"dash":"line",q,c,w], fill=(q,c)=>["fill",q,c], ball=(q,r,c)=>["ball",q,r,c];
  const O=[0,0], ring=(a,e=0,c=gray)=>path(arc(t=>oval(a,e,t)),c,2.4);
  const arrow=([x,y],dx,dy,c=gold)=>{
    const a=Math.atan2(dy,dx), tip=[x+dx,y+dy], wing=b=>[tip[0]-10*Math.cos(a+b),tip[1]-10*Math.sin(a+b)];
    return [path([[x,y],tip],c,4),fill([wing(.52),tip,wing(-.52)],c)];
  };
  function orbit(e,t,opt={}){
    const a=opt.a||150, F=[a*e,0], Q=oval(a,e,t), layers=[ring(a,e),...(opt.extra||[])];
    if(opt.string) layers.push(path([[-F[0],0],Q,F],gold),ball([-F[0],0],5,ink));
    else layers.push(path([F,Q],blue,2));
    if(opt.vector){
      const x=-Math.sin(t),y=-root(1-e*e)*Math.cos(t),k=opt.vector/Math.hypot(x,y);
      layers.push(...arrow(Q,x*k,y*k));
    }
    layers.push(ball(F,opt.string?5:Math.min(16,a*(1-e)*.39),opt.string?ink:opt.body||"sun"));
    layers.push(opt.sat?["sat",Q]:ball(Q,opt.size||9,opt.color||blue));
    return layers;
  }
  const slider=(S,k,label,l,h,step,out)=>range(label,k,S[k],l,h,step,out,l,h);
  const choose=(S,k,label,...opts)=>picks(label,k,opts,S[k]);
  const result=(layers,stats,control="",answer="")=>({layers,hud:stats.map(([k,v],i)=>[k,v,i]),html:(control?ctl(control):"")+(answer?"<p>"+answer+"</p>":"")});
  function lesson(id,title,sub,key,defaults,rows,acts={}){
    return {id,title,sub,key,legend:SIM+" 천체 값은 대략이에요.",init:()=>({step:0,part:0,...defaults}),acts,
      goals:rows.map(([n],i)=>[n,i]).filter((_,i)=>i%2===0),
      hud:S=>rows[S.step][3](S).hud,
      steps:rows.map(([n,h,b,run,r,read])=>({n,h,b:"<p>"+b+"</p>",k:read?"개념":"직접 해보기",r,
        c:S=>run(S).html,scene:S=>({B:[part("orbit2Sky","sky",0,0,{layers:run(S).layers})],L:[]})}))};
  }


  const launchR=mu/7.8**2;
  function shot(S,compare=false){
    const v=compare?[6,7.8,8.5][S.mode]:S.shot, k=(v/7.8)**2, radius=105*R/launchR;
    const end=k<1?Math.acos((k*launchR/R-1)/(k-1)):tau;
    const track=t=>{const r=105*k/(1+(k-1)*Math.cos(t)); return [r*Math.sin(t),-r*Math.cos(t)];};
    const progress=compare?1:S.progress, q=track(end*progress);
    const layers=[ball(O,radius,"earth"),fill([[-33,-94],[-14,-111],[0,-105],[12,-98]],"#637889"),path([[-24,-109],[-6,-109]],ink,8),ball([-18,-104],6,"#b68043"),
      path(arc(track,end),"#815729",2.5,true),path(arc(track,end*progress),gold,4),ball(q,6,ink)];
    return result(layers,[["옆 속력",speed(v)],["예상",k<1?"착지":k===1?"원 궤도":"타원 궤도"]],
      compare?choose(S,"mode","속력 (km/s)","6","7.8","8.5"):slider(S,"shot","옆으로 쏘는 속력",2,8.5,0.1,speed(v))+playBtn("fire","쏘기",16),
      k<1?"땅이 휘어지는 것보다 공이 더 빨리 내려와 땅에 닿아요.":k===1?"공이 떨어지는 만큼 땅도 휘어져요. 높이가 그대로예요.":"출발점보다 높이 올라갔다가 다시 돌아와요.");
  }
  const earthView=(r,t=.5,extra=[])=>{
    const a=108+48*Math.log(r/R)/Math.log(8);
    return [ball(O,a*R/r,"earth"),ring(a),...extra,path([O,oval(a,0,t)],ink,2,true),ball(O,4,ink),["sat",oval(a,0,t)]];
  };
  const alt=S=>slider(S,"alt","지표에서 높이 (km)",200,36000,200,km(S.alt));
  const stats=r=>[["원 궤도 속력",speed(vc(r))],["한 바퀴",num(period(r)/60)+"분"]];
  const velocity=lesson("orbit-speed","계속 떨어지는 것이 궤도예요","공이 땅을 계속 비껴가면 어떻게 될까요?","대포알 원 궤도 속도 주기 자유낙하",{shot:6.5,progress:0,mode:1,alt:400,high:0,mins:15,fall:0},[
    ["산 위 대포","대포알이 어디까지 갈까요?","돌팔매처럼 산꼭대기에서 공을 옆으로 던져요. 속력을 바꾸고 쏘면 점선을 따라가요. 7.8 km/s에도 맞춰 보세요.",S=>shot(S),"높이 약 181 km인 상상 속 산이에요. 공기와 산에 다시 부딪히는 일은 빼고, 경로만 따라가요."],
    ["휘어진 땅","떨어지면서 지구를 돌아요","지구는 둥글어서 앞으로 갈수록 땅이 아래로 휘어요. 아래로 떨어져도 땅을 계속 비껴가는 길이 <b>궤도</b>예요.",S=>shot(S,true)],
    ["중심 거리","높이에 지구 반지름을 더해요","운동을 다룬 motion 앱의 만유인력에서 거리는 두 물체의 중심 사이를 재요. 지구 반지름은 약 6,371 km예요.",S=>{
      const r=R+S.alt;
      return result(earthView(r),[["반지름 r",km(r)]],alt(S),`6,371 + ${num(S.alt)} = <b>${km(r)}</b>예요.`);
    }],
    ["원 궤도","원을 따라갈 속력을 구해요","중력이 원을 돌 때 필요한 가속도를 만들어요. GM/r² = v²/r에서 <b>v = √(GM/r)</b>를 얻어요.",S=>{
      const r=R+S.alt;
      return result(earthView(r,0,arrow([108+48*Math.log(r/R)/Math.log(8),0],0,-vc(r)*15)),stats(r),alt(S),`√(398600 ÷ ${r}) ≈ <b>${speed(vc(r))}</b>예요.`);
    },"G는 중력 상수, M은 지구 질량이에요. km와 초를 쓰면 둘의 곱은 약 398,600 km³/s²예요."],
    ["두 위성","높은 쪽이 더 천천히 가요","안쪽 원은 높이 400 km예요. 바깥 원을 더 키우면 중력이 약해져요. 같은 시간 동안 어느 쪽이 더 멀리 갈까요?",S=>{
      const r=R+400,b=r*[1.5,2,4][S.high],a=150*r/b;
      return result([ring(150),ring(a),ball(O,a*R/r,"earth"),...arrow([-a,0],0,95),...arrow([150,0],0,-95*vc(b)/vc(r)),ball([-a,0],7,blue),ball([150,0],8,green)],[["안쪽",speed(vc(r))],["바깥쪽",speed(vc(b))]],choose(S,"high","반지름 비","1.5배","2배","4배"),`바깥 위성의 속력은 안쪽의 ${f(vc(b)/vc(r))}배예요. 안쪽이 더 멀리 가요.`);
    }],
    ["한 바퀴","둘레를 속력으로 나눠요","한 바퀴 도는 시간을 <b>주기 T</b>라고 해요. 높이 400 km에서 시계를 돌려 출발점으로 돌아오는 때를 찾아요.",S=>{
      const r=R+400,t=tau*S.mins*60/period(r);
      return result(earthView(r,t,[path(arc(u=>oval(109,0,u),t),gold,5)]),stats(r),slider(S,"mins","지난 시간",0,100,1,S.mins+"분"),`T = 2πr ÷ v ≈ ${num(tau*r)} km ÷ ${speed(vc(r))}로 약 <b>${num(period(r)/60)}분</b> 걸려요.`);
    }],
    ["둥둥 뜨기","정거장 바닥도 함께 떨어져요","엘리베이터와 함께 떨어지면 발이 바닥을 누르지 않아요. 우주정거장과 사람도 나란히 <b>자유낙하</b>해요.",S=>{
      const y=S.fall*8-60;
      return result([fill([[-110,y-65],[110,y-65],[110,y+65],[-110,y+65]],"#d9e9f5"),path([[-110,y-65],[-110,y+65],[110,y+65],[110,y-65],[-110,y-65]],ink,6),ball([-25,y-25],19,"#ffffff"),ball([-22,y-25],14,ink),path([[-25,y],[-25,y+24]],blue,28),path([[-60,y-8],[-24,y],[10,y-15]],blue,10),path([[-25,y+24],[-45,y+42]],ink,10),path([[-25,y+24],[-6,y+42]],ink,10),ball([58,y],9,gold),...arrow([145,y],0,62),...arrow([58,y+12],0,44)],[["중력 가속도",f(mu*1000/(R+400)**2)+" m/s²"]],slider(S,"fall","짧은 낙하 구간",0,12,1,S.fall+"/12"),"공과 바닥 사이 간격을 보세요. 중력이 작용해도 안에서는 둥둥 떠 보여요.");
    }]
  ],{fire:S=>{S.progress=S.progress>=1?0:Math.min(1,S.progress+.016);return S.progress<1;}});
  velocity.changed=(S,k)=>{if(k==="shot") S.progress=0;};

  const eccentric=S=>slider(S,"ecc","중심에서 초점까지 (a의 %)",0,85,5,S.ecc+"%");
  const ends=(a,e)=>[["가까운 거리",f(a*(1-e))+" AU"],["먼 거리",f(a*(1+e))+" AU"]];
  const ellipse=lesson("ellipse-orbit","타원 궤도와 케플러 제1법칙","태양을 한쪽으로 옮겨 길을 그려요.","타원 초점 긴반지름 이심률 근일점 원",{ecc:50,angle:60,len:3,kind:0,side:0,circ:0},[
    ["두 초점","태양은 어디에 있을까요?","달걀처럼 길쭉한 길을 보세요. 행성은 <b>타원</b>을 돌고 태양은 두 <b>초점</b> 중 하나에 있어요. 케플러 제1법칙이에요.",S=>{
      const e=S.ecc/100;
      return result(orbit(e,2,{extra:[path([[-150,0],[150,0]],gray,1,true),ball([-150*e,0],5,ink)]}),[["초점 사이",f(2*e)+" a"]],eccentric(S),e?"노란 태양과 검은 초점이 멀어질수록 위아래 폭이 줄어요.":"두 초점이 가운데 겹쳐 원이 돼요.");
    }],
    ["끈과 못","팽팽한 끈으로 그려요","끈의 양 끝을 검은 못 둘에 묶어요. 연필로 끈을 팽팽하게 당긴 채 움직이면 두 못까지 거리의 합이 그대로예요.",S=>{
      const t=S.angle*tau/360,d=10*(1-.6*Math.cos(t));
      return result(orbit(.6,t,{string:true,a:190,extra:[path(arc(u=>oval(190,.6,u),t),blue,5)]}),[["끈 길이","20 cm"]],slider(S,"angle","연필로 그린 구간",0,360,5,f(S.angle/3.6,0)+"%"),`오른쪽 ${f(d)} cm + 왼쪽 ${f(20-d)} cm = <b>20 cm</b>예요.`);
    }],
    ["긴반지름","긴 지름을 반으로 나눠요","타원 한가운데에서 긴 쪽 끝까지가 <b>긴반지름 a</b>예요. 지구와 태양 사이의 대표 거리 약 1억 5천만 km를 1 AU로 써요.",S=>{
      const a=36*S.len;
      return result(orbit(.65,2,{a,extra:[path([[-a,0],O],gold,5),ball(O,4,ink)]}),[["긴 지름",2*S.len+" AU"]],slider(S,"len","긴반지름",2,5,1,S.len+" AU"),`주황 선은 ${2*S.len} ÷ 2 = ${S.len} AU예요.`);
    }],
    ["이심률","초점이 얼마나 치우쳤나요?","중심에서 초점까지 거리 c를 a로 나눈 값이 <b>이심률 e</b>예요. a를 4 AU로 두고 초점을 옮겨요.",S=>{
      const e=S.ecc/100;
      return result(orbit(e,2,{extra:[path([O,[150*e,0]],gold,6),ball(O,4,ink)]}),[["c",f(4*e)+" AU"],["e",f(e)]],eccentric(S),`e = ${f(4*e)} ÷ 4 = <b>${f(e)}</b>예요. 닫힌 타원에서는 1보다 작아요.`);
    }],
    ["지구와 혜성","어느 길이 더 길쭉할까요?","긴반지름을 그림에서 똑같이 맞췄어요. 지구와 핼리 혜성의 궤도 모양을 바꿔 보세요.",S=>{
      const e=S.kind ? .967 : .017;
      return result(orbit(e,Math.PI,{a:166,extra:[ring(166,S.kind ? .017 : .967,"#cbd8e3")]}),[["이심률",e]],choose(S,"kind","천체","지구","핼리 혜성"),S.kind?"혜성은 태양 가까이를 스치고 아주 멀리까지 가요.":"지구 궤도는 원과 구별하기 어려울 만큼 둥글어요.");
    }],
    ["두 끝 거리","한쪽은 빼고 한쪽은 더해요","태양에 가장 가까운 곳은 <b>근일점</b>, 가장 먼 곳은 <b>원일점</b>이에요. 중심에서 태양까지의 거리 ae만큼 차이가 나요.",S=>{
      const e=S.ecc/100;
      return result(orbit(e,S.side*Math.PI,{size:6}),ends(4,e),eccentric(S)+choose(S,"side","위치","근일점","원일점"),`a(1 ${S.side?"+":"−"} e) = 4 × ${f(1+(S.side?e:-e))} = ${ends(4,e)[S.side][1]}예요.`);
    }],
    ["동그란 타원","두 초점을 포개 보세요","끈 길이를 고정하고 두 못을 모아요. 두 끝에서 태양까지 거리가 같아지는 모양을 찾아보세요.",S=>{
      const e=[.8,.4,0][S.circ];
      return result(orbit(e,1,{extra:[ring(150,0,"#c2d0de"),ball([-150*e,0],5,ink)]}),ends(1,e),choose(S,"circ","이심률","0.8","0.4","0"),e?"아직 두 끝까지의 거리가 달라요.":"원은 e = 0인 타원이에요. 어느 방향이든 반지름이 같아요.");
    }]
  ]);

  // 근일점과 원일점을 중심으로 같은 시간 폭의 두 구간을 칠해요.
  function sectors(e,u,which=2){
    const a=175,F=[a*e,0],layers=[ring(a,e)];
    for(let i=0;i<2;i++){
      if(which!==2&&which!==i) continue;
      const m=i*Math.PI,lo=anomaly(m-Math.PI*u,e),hi=anomaly(m+Math.PI*u,e);
      const edge=arc(t=>oval(a,e,t),hi,lo,80),q=[F,...edge,F];
      layers.push(fill(q,i?"#ffde9d":"#89c7ef"),path(q,i?gold:blue,2),ball(edge.at(-1),6,i?gold:blue));
    }
    return [...layers,ball(F,12,"sun")];
  }
  const side=S=>choose(S,"point","행성 위치","근일점","원일점");
  const ratio=e=>(1+e)/(1-e);
  const area=lesson("equal-area","같은 시간에 쓸고 가는 넓이","태양에서 행성까지 선을 그어 색칠해요.","케플러 제2법칙 면적 속도 각운동량 핼리 혜성",{paint:5,zone:2,ecc:60,point:0,season:0,comet:1},[
    ["색칠하기","시곗바늘처럼 쓸어 봐요","태양과 행성을 잇는 선이 지나간 자리에 색을 칠해요. <b>케플러 제2법칙</b>에 따르면 같은 시간에 칠한 넓이는 같아요.",S=>
      result(sectors(.6,S.paint/100,S.zone),[["한 구간",S.paint+"%"],["넓이",f(Math.PI*4*.8*S.paint/100)+" AU²"]],slider(S,"paint","칠할 시간 (주기의 %)",1,25,1,S.paint+"%")+choose(S,"zone","칠할 곳","가까이","멀리","두 곳"),`긴반지름 2 AU인 이 타원에서 한 구간은 전체 넓이의 ${S.paint}%예요.`)],
    ["호의 길이","짧은 팔은 더 크게 돌아요","파란 쪽은 팔이 짧아서 넓이를 채우려면 더 많이 돌아야 해요. 같은 시간에 지나간 길을 비교해요.",S=>{
      const u=S.paint/100;
      const lengths=[0,Math.PI].map(m=>{
        const q=arc(t=>oval(2,.6,t),anomaly(m+Math.PI*u,.6),anomaly(m-Math.PI*u,.6));
        return q.slice(1).reduce((s,[x,y],i)=>s+Math.hypot(x-q[i][0],y-q[i][1]),0);
      });
      return result(sectors(.6,u),[["파란 길",f(lengths[0])+" AU"],["주황 길",f(lengths[1])+" AU"]],slider(S,"paint","같은 시간 (주기의 %)",1,25,1,S.paint+"%"),`가까운 구간의 평균 속력이 약 ${f(lengths[0]/lengths[1])}배예요.`);
    }],
    ["옆으로 가기","옆으로 가는 만큼 넓어져요","아주 짧은 동안 칠한 모양은 삼각형에 가까워요. 태양까지 거리 r이 밑변이고, 그 선에 수직으로 간 거리가 높이예요.",S=>
      result(sectors(.6,.02,S.point),[["밑변",S.point?"길어요":"짧아요"],["높이",S.point?"낮아요":"높아요"]],side(S),"밑변 × 높이 ÷ 2를 떠올려요. 태양 쪽으로만 움직이면 새로 칠하는 넓이는 0이에요.")],
    ["각운동량","태양은 옆으로 당기지 않아요","1장에서 배운 <b>각운동량</b>은 질량 × 거리 × 옆 속력이에요. 중력은 태양을 향하므로 태양을 기준으로 돌림힘이 0이에요.",S=>
      result(orbit(.6,S.point*Math.PI,{vector:S.point?25:100}),[["거리 비",S.point?4:1],["옆 속력 비",S.point?1:4]],side(S),"거리와 옆 속력의 곱이 그대로라서 같은 시간에 같은 넓이를 쓸어요.")],
    ["속력 비","두 끝의 속력을 맞춰 봐요","두 끝에서는 속도 방향이 태양까지의 선과 직각이에요. 그래서 <b>v₁r₁ = v₂r₂</b>에 속력 전체를 써요.",S=>{
      const e=S.ecc/100,k=ratio(e);
      return result(orbit(e,0,{vector:110,size:5,extra:[...arrow([-150,0],0,110/k),ball([-150,0],6,green)]}),ends(2,e),eccentric(S),`근일점 속력 ÷ 원일점 속력 = ${f(2*(1+e))} ÷ ${f(2*(1-e))} ≈ <b>${f(k)}배</b>예요.`);
    }],
    ["겨울의 지구","북반구 겨울엔 더 가까워요","지구는 1월 초에 근일점, 7월 초에 원일점을 지나요. 계절의 주된 원인은 지구 자전축의 기울기예요.",S=>{
      const r=1+(S.season ? .017 : -.017);
      return result(orbit(.017,S.season*Math.PI,{color:"earth",size:18}),[["태양까지",f(r,3)+" AU"],["속력",speed(29.78*root(2/r-1))]],choose(S,"season","북반구","1월 초","7월 초"),S.season?"북반구 여름에는 태양에서 조금 더 멀고 느려요.":"북반구 겨울에는 태양에 조금 더 가깝고 빨라요.");
    }],
    ["혜성의 시계","먼 곳에서 오래 머물러요","핼리 혜성의 한 바퀴를 약 76년으로 잡아요. 근일점을 떠난 뒤 몇 년 만에 타원의 가운데를 지날까요?",S=>{
      const t=anomaly(tau*S.comet/76,.967);
      return result(orbit(.967,t,{a:202,size:S.comet?8:3,extra:[path([[0,-80],[0,80]],gray,2,true),path(arc(x=>oval(202,.967,x),t),gold,4)]}),[["태양까지",f(17.8*(1-.967*Math.cos(t)))+" AU"]],slider(S,"comet","근일점 뒤",0,38,1,S.comet+"년"),`약 ${f(76*(Math.PI/2-.967)/tau,1)}년이면 점선에 닿아요. 먼 쪽에서는 긴 팔로 넓이를 쓸어 천천히 가요.`);
    }]
  ]);

  const worlds=["수성","금성","지구","화성","목성","토성"], axes=[.387,.723,1,1.524,5.2,9.54];
  const year=a=>a**1.5;
  function solar(a,time=1){
    const k=150/Math.max(a,1),b=k*a;
    return [ring(k),ring(b,0,blue),path(arc(t=>oval(b,0,t),tau*Math.min(1,time/year(a))),gold,4),ball(O,11,"sun"),ball(oval(k,0,time*tau),8,"earth"),ball(oval(b,0,tau*time/year(a)),7,green)];
  }
  const solarStats=a=>[["긴반지름",f(a,3)+" AU"],["주기",f(year(a),3)+"년"]];
  const third=lesson("kepler-third","케플러 제3법칙","궤도 크기만 알아도 한 해의 길이를 알 수 있어요.","주기 AU 긴반지름 행성 질량 정지궤도",{years:1,au:2,outer:0,inner:0,moon:0,hours:12,geo:0},[
    ["두 시계","같이 떠나도 한 해가 달라요","운동장 바깥 레인을 뛰면 길이 더 길죠. 먼 행성은 속력도 더 느려요. earth 앱의 태양계에서 지구와 목성을 골라 원으로 그려 봐요.",S=>
      result(solar(5.2,S.years),[["지구",S.years+"바퀴"],["목성",f(S.years/year(5.2))+"바퀴"]],slider(S,"years","지난 시간",1,12,1,S.years+"년"),"초록 목성이 한 번 도는 동안 지구는 거의 열두 번 돌아요.")],
    ["제곱과 세제곱","크기를 알면 주기가 나와요","같은 별을 도는 작은 천체는 T²이 a³에 비례해요. <b>케플러 제3법칙</b>이에요. 태양 둘레에서 AU와 년을 쓰면 T² ≈ a³이에요.",S=>
      result(solar(S.au),solarStats(S.au),slider(S,"au","긴반지름 (AU)",1,9,1,S.au+" AU"),`T = √(${S.au}³) = √${S.au**3} ≈ <b>${f(year(S.au))}년</b>이에요.`)],
    ["바깥 행성","화성에서 토성까지 가 봐요","화성에서 생일을 한 번 더 맞으려면 지구에서 몇 년을 기다려야 할까요? 주황 선은 지구 1년 동안 간 길이에요.",S=>{
      const a=axes[3+S.outer];
      return result(solar(a),solarStats(a),choose(S,"outer","행성",...worlds.slice(3)),`${worlds[S.outer+3]}의 1년은 지구 시간으로 √(${a}³) ≈ ${f(year(a))}년이에요.`);
    }],
    ["안쪽 행성","한 해가 몇 날일까요?","수성과 금성의 긴반지름은 1 AU보다 짧아요. 계산한 주기에 365.25를 곱해 날수로 바꿔요.",S=>{
      const a=axes[S.inner];
      return result(solar(a),solarStats(a),choose(S,"inner","행성",...worlds.slice(0,2)),`약 ${num(year(a)*365.25)}일마다 한 바퀴예요. 지구 1년에 약 ${f(1/year(a))}바퀴를 돌아요.`);
    }],
    ["행성 저울","위성으로 행성 질량을 재요","저울 대신 위성의 길과 시계를 써요. T² = 4π²a³/(GM)을 뒤집으면 <b>M = 4π²a³/(GT²)</b>이에요.",S=>{
      const [a,T,name]=S.moon?[421700,1.769,"목성"]:[384400,27.32,"지구"];
      const mass=tau**2*a**3/(6.6743e-20*(T*86400)**2);
      return result(orbit(0,1,{body:S.moon?"#c78b62":"earth",color:gray,a:S.moon?115:150}),[["a",km(a)],["T",T+"일"]],choose(S,"moon","위성","달","이오"),`${name} 질량은 약 <b>${f(mass/1e24)} × 10²⁴ kg</b>이에요.`);
    },"거리는 km, 시간은 초로 바꿔 G ≈ 6.6743 × 10⁻²⁰을 써요. 위성 질량을 무시해 달로 구한 값은 조금 커요."],
    ["시계 맞추기","원하는 주기로 높이를 구해요","지구 위성의 주기를 먼저 정해요. r³ = GM(T/2π)²에서 세제곱근을 구하고 지구 반지름을 빼요.",S=>{
      const r=Math.cbrt(mu*(S.hours*3600/tau)**2);
      return result(earthView(r),[["중심에서",km(r)],["지표에서",km(r-R)]],slider(S,"hours","주기",2,24,1,S.hours+"시간"),`${S.hours*3600}초마다 한 바퀴 돌려면 높이가 약 ${km(r-R)}여야 해요.`);
    }],
    ["정지궤도","한 도시 위에 머물러요","적도 위에서 지구 자전 방향으로 원을 돌아요. 별을 기준으로 지구가 한 번 도는 약 86,164초에 맞추면 <b>정지궤도</b>가 돼요.",S=>{
      const T=[43082,86164,172328][S.geo],r=Math.cbrt(mu*(T/tau)**2),t=tau*86164/T/2;
      return result([ring(145),ball(O,42,"earth"),path([O,[-145,0]],gold,3,true),ball([-42,0],6,gold),["sat",oval(145,0,t)]],[["높이",km(r-R)]],choose(S,"geo","위성 주기","자전의 절반","자전과 같게","자전의 두 배"),S.geo===1?"반 바퀴 뒤에도 주황 도시 위예요. 높이는 약 3만 6천 km예요.":"지구가 반 바퀴 돌자 위성이 도시 위에서 벗어났어요.");
    },"위치 비교를 위해 지구를 크게 그렸어요. 평균 반지름을 써서 적도 기준 높이와 몇 km 차이가 나요."]
  ]);

  const energyUnit=v=>f(v)+" MJ";
  const energyAngle=S=>S.travel*Math.PI/100;
  const energyR=t=>16000*(1-.5*Math.cos(t));
  const vis=r=>root(mu*(2/r-1/16000));
  function energyPlot(t,barsOn=false){
    const r=energyR(t), K=vis(r)**2/2,U=-mu/r;
    const layers=orbit(.5,t,{body:"earth",a:146,vector:vis(r)*10});
    if(barsOn){
      layers.push(path([[180,0],[269,0]],ink,2));
      [K,U,K+U].forEach((v,i)=>{
        const x=185+30*i;
        layers.push(fill([[x,0],[x+21,0],[x+21,-3*v],[x,-3*v]],[gold,blue,green][i]));
      });
    }
    return layers;
  }
  const travel=S=>slider(S,"travel","궤도 위 위치",0,100,1,S.travel===0?"가까운 끝":S.travel===100?"먼 끝":km(energyR(energyAngle(S))));
  function conic(k){
    // 근점이 같은 원뿔 곡선. 열린 궤도는 화면 안의 부분만 잘라 그려요.
    const e=[.5,1,1.6][k],end=k?Math.acos((66*(1+e)/235-1)/e):Math.PI;
    const q=arc(t=>{const r=66*(1+e)/(1+e*Math.cos(t));return [50+r*Math.cos(t),.66*r*Math.sin(t)];},end,-end);
    return [path(q,blue,3),ball([50,0],32,"earth"),...arrow([116,0],0,-60*root(1+e)),ball([116,0],8,gold)];
  }
  const energy=lesson("orbit-energy","궤도의 에너지와 속도","가까이 내려오며 얻은 속력은 어디서 왔을까요?","위치에너지 운동에너지 궤도 에너지 포물선 쌍곡선 공기 저항",{alt:1600,shape:1,travel:30,point:0,curve:0,decay:0},[
    ["우물 바닥","가까울수록 깊이 내려가요","우물 바닥에서 물을 끌어올리듯 지구에서 멀어지려면 에너지가 들어요. 무한히 먼 곳을 0으로 잡으면 <b>위치에너지</b>는 −GMm/r예요.",S=>{
      const r=R+S.alt;
      return result(earthView(r),[["중심 거리",km(r)],["위치에너지",energyUnit(-mu/r)]],alt(S),`1 kg 물체라면 −398600 ÷ ${r} ≈ ${energyUnit(-mu/r)}이에요. 멀어질수록 0에 가까워져요.`);
    },"이 레슨은 질량 1 kg으로 계산해요. 1 MJ은 100만 J이에요."],
    ["에너지 합","움직임에 든 몫을 더해요","<b>운동에너지</b> mv²/2와 위치에너지를 더해요. 오른쪽 막대는 왼쪽부터 운동, 위치, 합이에요. 아래로 뻗으면 음수예요.",S=>{
      const t=energyAngle(S),r=energyR(t);
      return result(energyPlot(t,true),[["운동",energyUnit(vis(r)**2/2)],["위치",energyUnit(-mu/r)]],travel(S),`두 값이 바뀌어도 초록 막대는 ${energyUnit(-mu/32000)}에 머물러요.`);
    }],
    ["같은 크기","모양이 달라도 합은 같아요","닫힌 궤도에서 <b>전체 에너지 E = −GMm/(2a)</b>예요. 긴반지름 a를 16,000 km로 맞춘 뒤 모양만 바꿔요.",S=>{
      const e=S.shape*.25;
      return result(orbit(e,0,{body:"earth",extra:[path([[-150,0],O],gold,4)]}),[["가까운 거리",km(16000*(1-e))],["전체",energyUnit(-mu/32000)]],choose(S,"shape","이심률","원 (0)","0.25","0.5"),"궤도의 양 끝은 그대로예요. 지구가 초점으로 옮겨도 전체 에너지는 같아요.");
    }],
    ["속도식","지금 거리를 식에 넣어요","에너지 합에서 속력만 남기면 <b>v² = GM(2/r − 1/a)</b>예요. r은 지금 거리, a는 긴반지름 16,000 km예요.",S=>{
      const t=energyAngle(S),r=energyR(t);
      return result(energyPlot(t),[["r",km(r)],["속력",speed(vis(r))]],travel(S),`괄호 안에 GM을 곱하면 v² ≈ ${f(vis(r)**2)} km²/s²예요. 제곱근을 구하면 ${speed(vis(r))}예요.`);
    }],
    ["두 끝 속력","가장 빠른 곳을 찾아요","지구에 가까워지면 위치에너지가 줄어요. 그만큼 운동에너지가 늘어나니 주황 화살표도 길어져요.",S=>{
      const r=energyR(S.point*Math.PI);
      return result(energyPlot(S.point*Math.PI),[["거리",km(r)],["속력",speed(vis(r))]],choose(S,"point","지구에서","가까운 끝","먼 끝"),`거리가 3배가 되면 두 끝의 속력 비는 반대예요. 가까운 끝에서 ${f(vis(8000)/vis(24000))}배 빠르게 가요.`);
    }],
    ["열린 길","합이 0이면 길이 열려요","지구만 당기고 충돌이 없다고 해요. 에너지가 음수면 닫힌 타원, 0이면 포물선, 양수면 쌍곡선이에요.",S=>{
      const e=[.5,1,1.6][S.curve],v=root(mu*(1+e)/8000);
      return result(conic(S.curve),[["출발 속력",speed(v)],["전체",energyUnit(mu*(e-1)/16000)]],choose(S,"curve","궤도","타원","포물선","쌍곡선"),["멀어져도 다시 돌아와요.","한없이 멀어지면서 속력이 0에 가까워져요.","아주 멀리 가도 속력이 남아요."][S.curve]);
    },"한눈에 보이도록 궤도면을 기울여 그렸어요. 출발 거리는 8,000 km예요."],
    ["희박한 공기","에너지를 잃어도 빨라져요?","낮은 위성은 희박한 공기에 부딪혀 에너지를 잃어요. 거의 원을 그리며 서서히 내려오면 더 낮은 원 궤도에서 속력이 커져요.",S=>{
      const r=R+[1200,700,300][S.decay];
      return result(earthView(r,S.decay*2,[ring(132,0,"#bac9dc")]),[["전체",energyUnit(-mu/(2*r))],["원 궤도 속력",speed(vc(r))]],choose(S,"decay","높이 변화","1,200 km","700 km","300 km"),"공기 저항은 순간순간 속력을 줄여요. 내려오며 잃은 위치에너지 일부가 운동에너지로 바뀌어요.");
    },"높이에 따른 원 궤도끼리 비교해요. 공기가 짙은 곳에 들어서면 저항이 커져 속력이 크게 줄어요."]
  ]);

  const bodies=[["달",1737,4903,gray],["화성",3390,42828,"#cf6345"],["지구",R,mu,"earth"],["목성",69911,126687000,"#cc915f"]];
  function escapeView(i,h=0,kind=1,gas=false){
    const [name,r,g,color]=bodies[i],v=escV(r+h,g),size=[45,57,74,101][i],x=-116;
    const q=[x+size+(130-size)*h/(r+h),0];
    const layers=[ball([x,0],size,color),path([[x,0],q],ink,2,true)];
    if(gas){
      for(let j=0;j<9;j++){
        const a=(j-4)*.27,dist=size+10+(j%4)*10,b=[x+dist*Math.cos(a),dist*Math.sin(a)];
        layers.push(...arrow(b,((j%2?24:75)+j)*Math.cos(a),((j%2?24:75)+j)*Math.sin(a),j%2?blue:gold),ball(b,j%2?7:4,j%2?blue:gold));
      }
    }else{
      layers.push(...arrow(q,kind===0?84:kind===1?154:220,0),ball(q,7,ink));
      if(!kind) layers.push(path([[q[0]+84,0],[q[0]+84,26]],gray),...arrow([q[0]+84,26],-84,0,blue));
    }
    return result(layers,[["천체",name],["탈출 속도",speed(v)]]);
  }
  const bodyPick=S=>choose(S,"body","천체",...bodies.map(b=>b[0]));
  const escape=lesson("escape-speed","탈출 속도","다시 돌아오지 않을 만큼 빠르게 던져 봐요.","탈출 속도 지구 달 화성 목성 대기 블랙홀 로켓",{throwV:1,alt:400,body:2,factor:0,gas:0,hole:0},[
    ["돌아올까","위로 던진 공이 안 돌아오려면","높이 던진 공도 보통은 돌아와요. 한 번 던져서 다시 떨어지지 않는 최소 속력을 <b>탈출 속도</b>라고 해요.",S=>{
      const v=[9,11.2,13][S.throwV],E=v*v/2-mu/R;
      return result(escapeView(2,0,S.throwV).layers,[["1 kg의 전체 에너지",energyUnit(E)]],choose(S,"throwV","지표에서 위로 (km/s)","9","11.2","13"),E<0?"전체 에너지가 음수라서 도로 떨어져요.":"전체 에너지가 0 이상이라 지구에서 계속 멀어져요.");
    },"지구의 자전과 공기 저항을 빼고 지구 중력만 생각해요. 화살표는 돌아오는지 보여 줘요."],
    ["경계 속력","에너지 합을 0으로 맞춰요","mv²/2 − GMm/r = 0에서 질량 m을 지우면 <b>v = √(2GM/r)</b>예요. 출발점이 높을수록 필요한 속력이 작아요.",S=>{
      const r=R+S.alt;
      return result(escapeView(2,S.alt).layers,[["중심 거리",km(r)],["탈출 속도",speed(escV(r))]],slider(S,"alt","높이 (km)",0,36000,200,km(S.alt)),`√(797200 ÷ ${r}) ≈ ${speed(escV(r))}예요. 높이를 0으로 내려 보세요.`);
    }],
    ["지구 표면","초속 11.2 km를 확인해요","지표에서 1 kg을 멀리 보내려면 운동에너지가 약 63 MJ 필요해요. 짐을 더 무겁게 하면 속력도 커질까요?",S=>{
      const m=[1,10,100][S.factor];
      return result([...escapeView(2).layers,ball([-42,0],7+5*S.factor,ink)],[["필요한 운동에너지",energyUnit(m*mu/R)]],choose(S,"factor","질량","1 kg","10 kg","100 kg"),`질량을 ${m}배로 하면 필요한 에너지도 ${m}배예요. 탈출 속도는 약 ${f(escV(R),1)} km/s로 같아요.`);
    }],
    ["천체 비교","어디서 떠나기 쉬울까요?","질량이 클수록 더 세게 잡아당기고, 반지름이 크면 중심에서 더 멀리 출발해요. 두 효과를 함께 비교해요.",S=>{
      const b=bodies[S.body],v=escapeView(S.body);
      return result(v.layers,v.hud,bodyPick(S),`반지름 약 ${km(b[1])}에서 출발하면 지구 표면 탈출 속도의 약 ${f(escV(b[1],b[2])/escV(R))}배예요.`);
    },"목성에는 뚜렷한 고체 표면이 없어 대기압이 약 1기압인 높이의 평균 반지름을 써요. 그림 크기는 비교용이에요."],
    ["원과 탈출","두 속력의 비를 구해요","같은 곳에서 원을 돌 때는 √(GM/r), 탈출할 때는 √(2GM/r)이 필요해요. 나눠 보면 천체마다 다를까요?",S=>{
      const [,r,g,c]=bodies[S.body],v=root(g/r);
      return result([ring(110),ball(O,95,c),...arrow([110,0],0,-90,blue),...arrow([-110,0],0,-90*root(2)),ball([110,0],7,blue),ball([-110,0],7,gold)],[["파랑 · 원",speed(v)],["주황 · 탈출",speed(escV(r,g))]],bodyPick(S),`표면 바로 위에서 탈출 속도는 원 궤도 속도의 √2 ≈ ${f(escV(r,g)/v)}배예요.`);
    },"공기나 지형에 부딪히지 않는다고 봐요."],
    ["새는 대기","가벼운 기체가 먼저 빠져요","같은 온도에서 가벼운 수소 분자는 무거운 질소 분자보다 평균적으로 빨라요. 대기 위쪽에서 충분히 빠른 분자는 빠져나갈 수 있어요.",S=>{
      const i=[0,1,2][S.gas],v=escapeView(i,0,1,true);
      return result(v.layers,v.hud,choose(S,"gas","같은 온도라면","달 크기와 질량","화성","지구"),["달처럼 탈출 속도가 작으면 기체를 오래 붙들기 어려워요.","화성은 지구보다 기체가 빠져나가기 쉬워요.","지구에서도 빠른 수소는 우주로 새어 나가요."][i]);
    },"주황은 수소, 파랑은 질소예요. 실제로는 대기 온도와 태양 활동 등도 중요해요."],
    ["빛의 경계","빛도 밖으로 나올 수 없어요","탈출 속도 식에 빛의 속력 c를 넣으면 r = 2GM/c²이 나와요. 회전하지 않고 전하가 없는 <b>블랙홀</b>의 사건의 지평선 반지름과 같아요.",S=>{
      const m=[1,3,10][S.hole],a=36+9*m;
      return result([ring(a+16,0,gold),ball(O,a,"#101929"),path([O,[a,0]],gold,3)],[["경계 반지름",f(2*1.327e11*m/299792**2)+" km"]],choose(S,"hole","태양 질량의 몇 배인가요?","1배","3배","10배"),"질량에 비례해 경계가 커져요. 검은 원 안에서는 빛도 밖으로 못 나와요.");
    },"뉴턴 식으로 크기를 짐작한 거예요. 빛이 못 나오는 까닭은 cosmos 앱에서 다루는 시공간의 휘어짐으로 설명해요."],
    ["로켓의 엔진","날아가면서 힘을 더해요","한 번 던진 공과 달리 로켓은 날아가는 동안에도 엔진이 에너지를 더해요. 지표에서 단번에 탈출 속도에 이를 필요가 없어요.",()=>result([ball([-130,0],83,"earth"),path([[-47,0],[180,0]],gray,2,true),fill([[63,-12],[0,0],[63,12]],gold),fill([[54,-22],[89,-13],[89,13],[54,22]],blue),fill([[64,-13],[128,-13],[157,0],[128,13],[64,13]],"#859db7"),ball([113,0],10,ink),...arrow([165,0],74,0)],[["추진 중","에너지 증가"]]),"엔진을 끈 뒤에는 그 위치의 탈출 속도와 비교해요. 대기 저항과 다른 천체의 영향은 뺀 설명이에요.",true]
  ]);
  return [velocity,ellipse,area,third,energy,escape];
})();

