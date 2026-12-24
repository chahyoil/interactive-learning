/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";
const example="설명을 위해 만든 장면에서 계산한 값이에요.";
const rad=a=>a*Math.PI/180, fmt=x=>+x.toFixed(2);
const dot=(a,b)=>a.reduce((sum,v,i)=>sum+v*b[i],0);
const scale=(v,k)=>v.map(x=>x*k), add=(a,b)=>a.map((x,i)=>x+b[i]);
const unit=v=>scale(v,1/Math.hypot(...v));
const grid=(w,h,f)=>Array.from({length:w*h},(_,i)=>f(i%w,Math.floor(i/w),i));
const disc=(id,x,z,r,tone,y=0)=>({id,...WHEEL,x:x-r,y,z:z-r,w:2*r,d:5,h:2*r,tone});
const arrow=(a,b,tone="solid")=>({p:[a,b],tone,over:1,arrow:1});
const choose=(S,label,key,opts)=>ctl(picks(label,key,opts,S[key]));
const slide=(S,label,key,min,max,step=1,suffix="")=>ctl(range(label,key,S[key],min,max,step,fmt(S[key])+suffix,min+suffix,max+suffix));
const lessonStep=(n,h,b,scene,c)=>({n,h,b:"<p>"+b+"</p>",scene,c,k:c?"직접 해보기":"원리"});

// 단면에서는 등각 투영의 기울기를 상쇄해 각도와 길이 비를 보존해요.
const flat=(u,v,y=0)=>[u/C+y,y,v+u/(2*C)+y];
function shape(id,points,tone="",y=0){
  return prism(id,points.map(([u,v])=>{const [x,,z]=flat(u,v,y);return [x,z];}),{y:y-1,t:1,tone});
}
const spot=(id,u,v,r,tone,y=0)=>shape(id,circleP().map(([a,b])=>[u+2*r*a,v+2*r*b]),tone,y);
function eyeAt(u,v){
  const lid=grid(17,1,i=>[u+3*i-24,14*(1-((i-8)/8)**2)]);
  return [shape("eye",[...lid.map(([x,h])=>[x,v+h]),...lid.slice(1,-1).reverse().map(([x,h])=>[x,v-h])]),
    spot("iris",u,v,11,"dark",2),spot("glint",u-3,v+3,3,"thin",4)];
}
const tag=(id,u,v,text,dy=0)=>{const [x,y,z]=flat(u,v);return {id,x,y,z,text,dy};};

/* 1. 세로 벡터 (x,y,z,1)에 행렬을 차례로 곱해요. */
const L1=(()=>{
  const points=[[-2,0,1,1],[2,0,1,1],[0,0,-1,1]];
  function transform(S,v){
    const k=S.size, a=rad(S.angle), c=Math.cos(a), s=Math.sin(a);
    const T=[[1,0,0,S.dx],[0,1,0,0],[0,0,1,0],[0,0,0,1]];
    const R=[[c,0,-s,0],[0,1,0,0],[s,0,c,0],[0,0,0,1]];
    const K=[[k,0,0,0],[0,k,0,0],[0,0,k,0],[0,0,0,1]];
    return (S.order?[T,K,R]:[K,R,T]).reduce((p,M)=>M.map(row=>dot(row,p)),v);
  }
  function scene(S){
    const t=points.map(v=>transform(S,v)), k=48*S.size;
    const [x,,z]=transform(S,[0,0,0,1]), B=[];
    if(S.step) B.push(prism("sail",points.map(([u,,v])=>[48*x+u*k,180+48*z+v*k]),
      {y:-10,t:10,rot:rad(S.angle),tone:"acc"}));
    t.forEach(([u,,v],i)=>B.push({...disc("pin"+i,u*48,180+48*v,10,i===1?"sun":"dark"),d:1}));
    const W=[arrow([-225,0,180],[225,0,180],"mute"),arrow([0,0,0],[0,0,360],"mute")];
    W.forEach(w=>w.over=0);
    if(!S.step){
      W.push({p:[[0,0,180],[96,0,180],[96,0,228]],tone:"sun"});
      return {B,W,L:[{id:"x",x:252,y:0,z:180,dy:16,text:"x"},{id:"z",x:0,y:0,z:360,dy:-30,text:"z"}]};
    }
    return {B,W,V:[[-230,0,0],[230,0,360],[0,0,-40],[0,0,400]]};
  }
  return {id:"vertices",title:"점으로 만든 물체",sub:"노란 꼭짓점 하나를 따라가며 물체의 좌표가 바뀌는 법을 봐요.",legend:example,
    init:()=>({step:0}),enter:S=>Object.assign(S,{dx:S.step===5?1:0,size:S.step===5?1.5:1,angle:S.step===5?90:0,order:0}),
    acts:{quarter:S=>{S.angle=(S.angle+90)%360;return false;},spin:(S,dt)=>{S.angle=(S.angle+dt*60)%360;}},
    goals:[["세 점으로 면 만들기",1],["행렬로 위치와 방향 바꾸기",3],["변환 순서 비교하기",5]],
    hud:S=>[["노란 점 (x, y, z)","("+transform(S,points[1]).slice(0,3).map(fmt).join(", ")+")",1],["윗변 길이",fmt(4*S.size)]],
    steps:[
      lessonStep("꼭짓점","점 하나에 숫자가 셋이에요","두 화살표가 만나는 곳이 원점이에요. 노란 점은 가로 x로 2, 깊이 y로 0, 높이 z로 1만큼 갔어요. 이렇게 면의 모서리들이 만날 점을 <b>꼭짓점</b>이라고 해요.",scene),
      lessonStep("삼각형","세 점을 이어 면을 만들어요","한 직선 위에 있지 않은 세 점을 이으면 평평한 삼각형 하나가 생겨요. 이런 삼각형을 모으면 굽은 물체도 잘게 나누어 나타낼 수 있어요.",scene),
      lessonStep("이동","모든 점에 같은 수를 더해요","숫자를 줄과 칸에 놓은 표가 <b>행렬</b>이에요. 이동까지 곱셈으로 하려고 좌표 끝에 1을 붙여요.",scene,
        S=>slide(S,"가로 이동","dx",-2,2)+`<p>첫 줄 [1, 0, 0, ${S.dx}]과 [2, 0, 1, 1]을 같은 칸끼리 곱해 더해요. 새 x는 2 + (${S.dx}) = <b>${2+S.dx}</b>예요.</p>`),
      lessonStep("회전","원점을 중심으로 돌아요","깊이는 그대로 두고 가로와 높이를 섞어요. 90°에서는 (x, z)가 (−z, x)로 바뀌어요.",scene,
        S=>ctl(playBtn("spin","돌리기",16)+playBtn("quarter","90° 더",16,1))+`<p>${fmt(S.angle)}° 회전 행렬의 두 줄이에요. 행렬 숫자만 반올림해서 보여 줘요.<br>[${fmt(Math.cos(rad(S.angle)))}, ${fmt(-Math.sin(rad(S.angle)))}] × (2, 1) → x<br>[${fmt(Math.sin(rad(S.angle)))}, ${fmt(Math.cos(rad(S.angle)))}] × (2, 1) → z</p>`),
      lessonStep("크기","원점에서 두 배 멀어지면요?","행렬에서 x, y, z를 각각 곱하는 대각선 세 칸에 같은 수를 넣어요. 2배로 키우면 변은 두 배, 넓이는 네 배가 돼요.",scene,
        S=>slide(S,"배율","size",.5,2,.25,"배")+`<p>넓이 = 4 × ${S.size}² = <b>${S.size**2*4}</b></p>`),
      lessonStep("순서","먼저 옮기면 어디로 갈까요?","1.5배로 키우고 90° 돌려요. 가로로 1 옮기는 일을 먼저 하면 그 이동량까지 커지고 돌아가요.",scene,
        S=>choose(S,"이동할 때","order",["맨 나중","맨 처음"])+`<p>원점에 있던 점은 ${S.order?"위로 1.5":"가로로 1"}만큼 옮겨졌어요.</p>`)
    ]};
})();

/* 2. 폭 8인 화면을 같은 크기로 놓고 표본 수만 바꿔요. */
const L2=(()=>{
  const focal=S=>4/Math.tan(rad(S.fov/2));
  const project=S=>[[-2,1],[2,1],[0,-2]].map(p=>scale(p,focal(S)/S.depth));
  function raster(S){
    const t=project(S), n=[4,8,16][S.res], d=8/n;
    const cells=grid(n,n,(i,j)=>{
      const x=(i+.5)*d-4,y=(j+.5)*d-4;
      const edges=t.map(([u,v],k)=>{
        const [a,b]=t[(k+1)%3];
        return (a-u)*(y-v)-(b-v)*(x-u);
      });
      return {x,y,edges,inTri:edges.every(e=>e<=1e-9)};
    });
    return {t,n,d,cells};
  }
  function scene(S){
    if(!S.step){
      const eye=flat(-150,120), hit=flat(-20,250), vertex=flat(110,380);
      return {B:[...eyeAt(-150,120),shape("plane",[[-23,60],[-17,60],[-17,320],[-23,320]],"acc"),
        spot("pin",-20,250,9,"sun",3),spot("vertex",110,380,9,"dark",3)],
        W:[{p:[eye,vertex],tone:"sun"},{p:[eye,flat(110,120),vertex]},{p:[flat(-20,120),hit]}],
        L:[tag("near",-20,120,"깊이 1",34),tag("far",110,120,"깊이 2",34),
          tag("screen",-20,320,"화면",-32),tag("obj",110,380,"꼭짓점",-36)]};
    }
    const {t,n,d,cells}=raster(S), B=[], W=[], p=t.map(([x,y])=>[45*x,45*y,9]);
    if(S.step<3){
      B.push({id:"screen",x:-180,y:-180,z:0,w:360,d:360,h:6},
        prism("tri",t.map(v=>scale(v,45)),{axis:"z",z:6,t:4,tone:"acc"}));
      B.push({...CYL,id:"pin",x:p[1][0]-8,y:p[1][1]-8,z:10,w:16,d:16,h:5,tone:"sun"});
      const [x,y]=p[1];
      W.push(arrow([0,0,10],[x,0,10]),{p:[[x,0,10],[x,y,10]],over:1});
    }else{
      cells.forEach(({x,y,inTri},i)=>{
        const focus=S.step===3&&i===S.col+32;
        B.push({id:"cell"+n+"_"+i,x:45*(x-d/2)+1,y:45*(y-d/2)+1,z:0,w:d*45-2,d:d*45-2,h:7,
          tone:(focus?"sun":inTri&&S.step>=4?"acc":"")+" thin"});
        if(S.step===3) B.push({id:"dot"+i,...CYL,x:x*45-4,y:y*45-4,z:7,w:8,d:8,h:2,tone:focus?"bad":"dark thin"});
      });
      if(S.step<5) W.push({p:[...p,p[0]],tone:"solid",over:1});
    }
    return {B,W};
  }
  return {id:"projection",title:"화면에 옮겨 그리기",sub:"비스듬히 놓인 화면에 삼각형을 비추고 칸마다 색을 정해요.",legend:example,
    init:()=>({step:0}),enter:S=>Object.assign(S,{depth:S.step===0?2:S.step===2?4:3,fov:90,res:1,col:4}),
    changed:(S,key)=>{if(key==="col") S.col=Math.round(S.col);},acts:{},
    goals:[["깊이로 나누는 이유",1],["시야각과 크기",2],["래스터화와 계단 현상",5]],
    hud:S=>{
      const {n,cells}=raster(S);
      if(!S.step) return [["꼭짓점 가로",2],["노란 점 가로",2/S.depth,1]];
      if(S.step===3) return [["노란 칸 중심",cells[S.col+32].inTri?"안쪽":"바깥",1],["가로 위치",S.col-3.5]];
      return S.step<3?[["화면 배율 f",fmt(focal(S))],["노란 점 가로",fmt(2*focal(S)/S.depth),1]]:
        [["화면",n+" × "+n],["칠한 칸",cells.filter(c=>c.inTri).length+"개",1]];
    },
    steps:[
      lessonStep("투영","입체의 점을 화면에 찍어요","위에서 내려다본 모습이에요. 눈과 꼭짓점을 이은 선이 화면을 지나는 노란 점을 찾아요. 이게 <b>원근 투영</b>이에요. 깊이 2에서 가로로 2만큼 떨어진 점은 깊이 1의 화면에서 1만큼 떨어져요.",scene),
      lessonStep("나누기","깊이가 두 배면 폭은 절반이에요","화면 중심에서 잰 가로 위치는 <b>f × 가로 ÷ 깊이</b>예요. 세로도 똑같이 나눠요. 여기서는 화면 배율 f가 4예요.",scene,
        S=>slide(S,"깊이","depth",2,10)+`<p>노란 점은 4 × 2 ÷ ${S.depth} ≈ <b>${fmt(8/S.depth)}</b></p>`),
      lessonStep("시야각","더 넓게 보면 작게 담겨요","화면 양끝을 보는 각이 <b>시야각</b>이에요. 깊이는 4로 고정했어요. 같은 화면에 넓은 범위를 담으려면 배율을 낮춰야 해요.",scene,
        S=>slide(S,"가로 시야각","fov",60,120,5,"°")+`<p>화면 폭의 절반이 4라서<br>f = 4 ÷ tan(${S.fov/2}°) ≈ ${fmt(focal(S))}</p>`),
      lessonStep("칸 중심","세 변의 어느 쪽에 있을까요?","각 변을 따라 걸을 때 점이 어느 쪽에 있는지 부호로 봐요. 여기선 세 값이 모두 0 이하이면 안에 든 걸로 쳐요.",scene,
        S=>slide(S,"한 줄에서 고른 칸","col",0,7)+`<p>세 변의 판정값<br><b>${raster(S).cells[S.col+32].edges.map(fmt).join("　")}</b></p>`),
      lessonStep("래스터화","안에 든 칸만 칠해요","삼각형이 덮는 화면 칸을 찾는 일을 <b>래스터화</b>라고 해요. 여기서는 칸의 중심이 안에 있으면 칸 전체를 칠해요. 삼각형 윤곽과 색이 어긋난 곳을 찾아보세요.",scene,
        S=>slide(S,"깊이","depth",2,6)),
      lessonStep("계단","빗변에 계단이 생겼어요","윤곽선을 걷어 냈어요. 칸을 통째로 칠하니 빗변이 계단처럼 보여요. 한 변을 두 배로 잘게 나누면 확인할 칸은 네 배가 돼요.",scene,
        S=>choose(S,"한 줄의 칸 수","res",["4","8","16"]))
    ]};
})();

/* 3. 법선 방향과 화면 칸별 깊이 검사 */
const L3=(()=>{
  const normal=S=>[Math.sin(rad(S.angle)),Math.cos(rad(S.angle))];
  const facing=S=>dot(normal(S),[0,1]);
  function profile(S){
    const [s,c]=normal(S), keep=facing(S)>1e-9;
    const local=(u,v)=>[u*c+v*s,240-u*s+v*c];
    const B=[...eyeAt(0,430),shape("edge",[local(-130,0),local(130,0),local(130,-12),local(-130,-12)],keep?"acc":"ghost")];
    const W=[arrow(flat(0,240),flat(0,405),"sun"),arrow(flat(0,240),flat(...local(0,115)),"acc")];
    if(S.angle===0) W[0].p[0]=flat(0,115+240);
    if(S.angle%90) W.push({p:[local(17,0),local(17,17),local(0,17)].map(p=>flat(...p)),tone:"solid",over:1});
    return {B,W,V:[flat(-155,90),flat(155,460)]};
  }
  function buffer(S){
    return grid(5,5,(x,y,i)=>{
      const A={z:2+x,tone:"acc"}, B={z:S.depth,tone:"sun"};
      const layers=S.step===5?[{...A,z:4},{...B,z:Math.round((400+S.error)/10)/10}]:
        [y>=1&&y<=3?A:null,S.step>2&&x>=1&&x<=3?B:null].filter(Boolean);
      if(S.reverse) layers.reverse();
      const best=layers.reduce((old,v)=>v.z<old.z?v:old,{z:Infinity,tone:""});
      return {id:"buf"+i,x:x*68-166,y:y*68-166,z:0,w:60,d:60,h:9,top:best.tone?String(best.z):"·",tone:best.tone};
    });
  }
  const scene=S=>({B:buffer(S)});
  return {id:"depth",title:"가려진 면 지우기",sub:"면 전체를 먼저 거르고 겹친 부분은 한 칸씩 비교해요.",legend:"작은 깊이 값이 눈에 가까운 예시예요.",
    init:()=>({step:0}),enter:S=>Object.assign(S,{angle:60,depth:3,reverse:0,error:0,errorIndex:1}),changed:S=>{S.error=(S.errorIndex-1)*6;},acts:{},
    goals:[["내적으로 앞뒤 가리기",1],["깊이 버퍼 갱신하기",3],["같은 깊이의 문제",5]],
    hud:S=>{
      if(S.step<2) return [["내적",fmt(facing(S)),1],["면",facing(S)>1e-9?"앞면":facing(S)<-1e-9?"뒷면":"옆선"]];
      const b=buffer(S);
      return [["가운데 깊이",b[12].top,1],["보라",b.filter(v=>v.tone==="acc").length+"칸"],["노랑",b.filter(v=>v.tone==="sun").length+"칸"]];
    },
    steps:[
      lessonStep("법선","면이 보는 쪽을 표시해요","옆에서 본 면에 수직으로 세운 보라 화살표가 <b>법선</b>이에요. 노란 화살표는 눈 쪽이에요. 같은 성분끼리 곱해 더한 값이 내적이에요. 두 화살표의 길이를 1로 맞추면 내적은 사이 각도의 코사인값이 돼요.",profile),
      lessonStep("뒷면","눈을 등진 면은 건너뛰어요","닫힌 물체를 밖에서 봐요. 내적이 음수면 뒷면이에요. 내적이 0이면 옆선만 보여요. 두 경우 모두 그리기에서 빼고 여기서는 점선으로 표시해요.",profile,
        S=>slide(S,"두 방향 사이 각","angle",0,180,15,"°")+`<p>${fmt(normal(S)[0])} × 0 + (${fmt(normal(S)[1])}) × 1<br>≈ <b>${fmt(facing(S))}</b></p>`),
      lessonStep("저장","칸마다 깊이를 적어 둬요","기울어진 보라 판을 그렸어요. 2에서 6까지 갈수록 눈에서 멀어져요. 이렇게 칸마다 가장 가까운 깊이를 기억하는 표가 <b>깊이 버퍼</b>예요. 빈칸은 무한대로 시작해요.",scene),
      lessonStep("비교","더 가까울 때만 덮어써요","노란 판을 가로질러 놓았어요. 새 깊이가 작으면 색과 숫자를 함께 바꿔요. 같으면 먼저 칠한 색을 남겨요.",scene,
        S=>slide(S,"노란 판 깊이","depth",2,6)+`<p>가운데는 ${S.depth} ${S.depth<4?"&lt;":S.depth===4?"=":"&gt;"} 4라서 <b>${S.depth<4?"노랑":"보라"}</b>예요.</p>`),
      lessonStep("순서","먼저 그린 판을 바꿔 보세요","두 판의 깊이가 모두 3인 칸을 찾아보세요. 순서를 바꾸면 그 칸만 색이 바뀌어요.",scene,
        S=>choose(S,"먼저 그릴 판","reverse",["보라","노랑"])),
      lessonStep("깜박임","같은 자리에 두 면이 있다면요?","두 판을 포개고 깊이를 소수 첫째 자리까지 저장해요. 시점이 바뀌며 계산 오차로 앞뒤 판정이 오가면 색이 깜박여요. 동점만으로는 깜박이지 않아요.",scene,
        S=>choose(S,"노랑의 오차","errorIndex",["−0.06","0","+0.06"])+`<p>노랑 ${fmt(4+S.error/100)} → ${Math.round((400+S.error)/10)/10} · 보라 4</p>`)
    ]};
})();

/* 4. 같은 표면에서 빛의 방향, 시선, 가림, 무늬를 따로 살펴봐요. */
const reflect=(d,n)=>add(d,scale(n,-2*dot(d,n)));
const L4=(()=>{
  const dir=a=>[Math.sin(rad(a)),Math.cos(rad(a))];
  const diffuse=S=>S.light===90?0:Math.max(0,dot(dir(-S.light),[0,1]));
  const bounce=S=>reflect(scale(dir(-S.light),-1),[0,1]);
  const shine=S=>Math.max(0,dot(bounce(S),dir(S.view)))**20;
  function lightScene(S){
    const pos=(d,r)=>flat(r*d[0],200+r*d[1]), light=dir(-S.light);
    const u=205*light[0], v=200+205*light[1];
    const B=[shape("plate",[[-150,200],[150,200],[150,150],[-150,150]],"dark"),
      spot("lamp",u,v,17,"sun"),
      ...grid(10,1,i=>{
        const x=-138+i*28;
        return shape("level"+i,[[x,163],[x+24,163],[x+24,187],[x,187]],i<Math.round(10*diffuse(S))?"sun":"",3);
      })];
    const start=flat(0,200), tip=pos([0,1],125);
    const W=[arrow(start,tip),arrow(S.light===0?tip:start,pos(light,165),"sun")];
    for(const [a,b] of circleP(8)) W.push({p:[48,64].map(r=>flat(u+r*a,v+r*b)),tone:"sun"});
    if(S.step===2){
      const view=dir(S.view);
      B.push(...eyeAt(220*view[0],200+220*view[1]));
      const r=3+12*shine(S);
      B.push(shape("shine",[[0,200+r],[r,200],[0,200-r],[-r,200]],"sun",5));
      W.push({p:[start,pos(view,195)],over:1},arrow(start,pos(bounce(S),155),"acc"));
    }
    return {B,W,V:[flat(-250,100),flat(250,470)]};
  }
  // 평행한 빛을 따라 위에서 본 깊이를 한 칸씩 기록해요.
  function surface(S){
    const texture=S.step===5, B=[], W=[];
    grid(8,8,(i,j,k)=>{
      const u=(i+.5)/8,v=(j+.5)/8;
      const blocked=i>=S.left&&i<S.left+2&&j>=2&&j<5;
      const depth=blocked?3:5, shade=5>depth;
      const check=(Math.floor(u*S.repeat*2)+Math.floor(v*S.repeat*2))%2;
      B.push({id:"tile"+k,x:i*48-190,y:j*48-190,z:0,w:44,d:44,h:7,
        top:S.step===3?String(depth):"",ts:18,tone:S.step===3?(blocked?"acc":""):shade?"dark":texture&&check?"acc":"sun"});
    });
    if(S.step>=4){
      const x=S.left*48-192;
      B.push({id:"shade",x,y:-96,z:150,w:96,d:144,h:8,tone:"acc"});
      for(const a of [x,x+96]) for(const b of [-96,48]){
        // 뒤쪽 모서리에서 내려오는 점선은 판 아래로 드러난 부분만 그려요.
        W.push({p:[[a,b,a===x&&b===-96?54:150],[a,b,7]],over:1});
      }
      if(!texture) W.push({p:[[-44,-44],[-4,-44],[-4,-4],[-44,-4],[-44,-44]].map(([a,b])=>[a,b,8]),tone:"bad",over:1});
    }
    return {B,W};
  }
  return {id:"lighting",title:"빛과 그림자",sub:"한 점에 닿는 빛의 양을 구하고 바닥에 무늬를 입혀요.",legend:"예시 장면이에요. 노란 눈금 한 칸은 밝기 약 10%예요.",
    init:()=>({step:0}),enter:S=>Object.assign(S,{light:S.step===2?45:60,view:20,left:2,repeat:1,pattern:0}),changed:S=>{S.repeat=2**S.pattern;},acts:{},
    goals:[["램버트 밝기 구하기",1],["반짝이는 방향 찾기",2],["그림자 지도 읽기",4],["좌표로 무늬 고르기",5]],
    hud:S=>S.step<3?[["램버트 밝기",pct(diffuse(S)),1],S.step===2?["반짝임",pct(shine(S)),1]:["빛과 법선",S.light+"°"]]:
      S.step===5?[["가로 무늬",S.repeat+"회"],["한 색의 폭",4/S.repeat+"칸",1]]:
      [["바닥 깊이",5],["4행 4열",S.left<=3&&S.left+2>3?"3 · 가림":"5 · 닿음",1]],
    steps:[
      lessonStep("입사각","면을 비스듬히 비추면요?","바닥에서 곧게 솟은 화살표가 법선이에요. 노란 화살표는 광원을 가리켜요. 빛이 비스듬히 오면 같은 양의 빛이 더 넓게 퍼져서 한 점이 받는 몫은 줄어요.",lightScene),
      lessonStep("램버트","두 방향의 내적이 밝기예요","빛을 고르게 흩뜨리는 면을 생각해요. 길이 1인 법선과 광원 방향의 내적을 구하고 음수는 0으로 잘라요. 이게 <b>램버트</b> 방식이에요.",lightScene,
        S=>slide(S,"법선과 이룬 각","light",0,90,5,"°")+`<p>밝기 = cos(${S.light}°) ≈ <b>${fmt(diffuse(S))}</b></p>`),
      lessonStep("반짝임","눈을 옮기면 반짝여요","보라 화살표는 거울처럼 튕긴 방향이에요. 점선으로 이은 눈이 그쪽에 가까울수록 반짝임이 커져요. 여기선 두 방향의 내적을 20제곱해요.",lightScene,
        S=>slide(S,"눈의 각도","view",5,85,5,"°")+`<p>cos(${Math.abs(45-S.view)}°)²⁰ ≈ <b>${fmt(shine(S))}</b></p>`),
      {...lessonStep("그림자 지도","빛이 먼저 만난 깊이를 적어요","이번에는 빛이 바로 위에서 내려와요. 빛 쪽에서 보이는 가장 가까운 깊이를 적은 표가 <b>그림자 지도</b>예요. 3은 가림판, 5는 바닥이에요.",surface),legend:example},
      {...lessonStep("가림판","바닥까지 빛이 닿을까요?","바닥 깊이 5보다 지도 값이 작으면 가림판이 먼저 빛을 받았어요. 그 아래를 어둡게 칠해요. 4행 4열의 판정을 살펴보세요.",surface,
        S=>slide(S,"가림판 이동","left",0,6,1,"칸")),legend:"빨간 테두리가 4행 4열이에요. 점선은 그림자의 범위예요."},
      {...lessonStep("텍스처","바닥에 바둑판을 입혀요","표면에 붙일 무늬를 <b>텍스처</b>라고 해요. 가로와 세로 위치를 각각 0부터 1까지의 수로 바꿔 무늬에서 읽을 자리를 찾아요.",surface,
        S=>choose(S,"무늬 반복","pattern",["1번","2번","4번"])),legend:"두 색이 한 묶음이에요. 그림자 안은 한 색으로 단순화했어요."}
    ]};
})();

/* 5. 눈이 원점, 앞으로 가는 축이 세 번째 좌표예요. */
const L5=(()=>{
  function trace(d,center){
    // |td − C|² = 4 → at² − 2bt + c = 0
    const a=dot(d,d), b=dot(d,center), c=dot(center,center)-4, delta=b*b-a*c;
    if(delta<0) return {delta};
    const near=(b-Math.sqrt(delta))/a, far=(b+Math.sqrt(delta))/a;
    const t=near>0?near:far;
    if(t<=0) return {delta};
    const p=scale(d,t), n=unit(add(p,scale(center,-1)));
    return {delta,near,far,p,n,r:reflect(unit(d),n)};
  }
  const ray=S=>trace([0,S.slope,1],[0,0,5]);
  function section(S){
    const q=ray(S), B=[...eyeAt(-190,260),spot("ball",60,260,100,"acc")];
    const at=t=>flat(-190+50*t,260+50*t*S.slope);
    const W=[arrow(at(.5),at(q.p?q.near-(S.step ? .18 : 0):7),"sun")];
    if(!S.step){
      B.push(shape("pixel",[[-119,249],[-101,249],[-101,271],[-119,271]],"ghost"));
    }
    if(S.step&&q.p){
      W.push({p:[at(q.near+.18),at(q.far-.18)],over:1});
      for(const key of ["near","far"]){
        B.push(spot(key,-190+50*q[key],260+50*q[key]*S.slope,9,key==="near"?"sun":"dark",4));
      }
    }
    const L=[tag("section",60,160,"공의 단면",38)];
    if(!S.step) L.push(tag("sample",-110,260,"화면 한 칸",-45));
    if(S.step===1) L.push(tag("in",-87,260,"깊이 3",-74),tag("out",207,260,"깊이 7",-74));
    return {B,W,V:[flat(-220,110),flat(195,480)],L};
  }
  const direction=(i,j)=>[(i-7.5)/10,(5.5-j)/10,1];
  // 공의 겉보기 윤곽에 내접하는 팔각형을 삼각형 여덟 개로 나눠요.
  const ring=circleP(8).map(v=>scale(v,4/Math.sqrt(21)));
  const cross=([x,y],[u,v])=>x*v-y*u;
  function scan(S){
    const center=[S.offset,0,5];
    return grid(16,12,(i,j,k)=>{
      if(j>=S.rows) return "ghost";
      const d=direction(i,j);
      if(S.step===6&&S.method){
        const inside=ring.some((a,m)=>{
          const b=ring[(m+1)%8];
          return cross(a,d)>=0&&cross(d,b)>=0&&cross(add(b,scale(a,-1)),add(d,scale(a,-1)))>=0;
        });
        return inside?"acc":"";
      }
      const {p,n,r}=trace(d,center);
      if(!p) return "";
      if(S.step===5&&S.mirror){
        // 반사된 광선이 아래 바닥(y = −2.5)을 만나는지 검사해요.
        if(r[1]>=0) return "acc";
        const floor=add(p,scale(r,(-2.5-p[1])/r[1]));
        return (Math.floor(floor[0])+Math.floor(floor[2]))%2?"sun":"dark";
      }
      if(S.step===4){
        const light=dot(n,unit([-1,1,-1]));
        return light>.8?"sun":light>.25?"acc":"dark";
      }
      return "acc";
    });
  }
  function picture(S){
    const colors=scan(S);
    // 등각 투영의 가로 기울기를 상쇄해 완성된 그림은 정면에서 봐요.
    return {B:grid(16,12,(i,j,k)=>{
      const x=(27*i-215)/C, z=180+27*(11-j), w=25/C;
      return prism("pixel"+k,[[x,z],[x+w,z],[x+w,z+25],[x,z+25]].map(([u,v])=>[u,v+u/2]),
        {t:2,tone:colors[k]+" thin"});
    })};
  }
  return {id:"rays",title:"빛을 따라가는 그림",sub:"화면 한 칸에서 출발한 질문을 192칸짜리 그림으로 키워요.",legend:"반지름 2인 공을 눈앞 깊이 5에 놓은 예시예요.",
    init:()=>({step:0}),enter:S=>Object.assign(S,{slope:0,offset:0,rows:S.step===3?6:12,mirror:0,method:0}),acts:{},
    goals:[["광선과 공의 교점 구하기",2],["한 칸씩 그림 완성하기",3],["반사 방향으로 다시 찾기",5],["래스터화와 비교하기",6]],
    hud:S=>{
      if(S.step<3){
        const q=ray(S);
        return [["판별값",fmt(q.delta)],["첫 점 (높이, 깊이)",q.p?"("+q.p.slice(1).map(fmt).join(", ")+")":"빗나감",1]];
      }
      const colors=scan(S);
      return [[S.step===6&&S.method?"삼각형":"광선",S.step===6&&S.method?"8개":16*S.rows+"개"],
        ["물체",colors.filter(t=>t&&t!=="ghost").length+"칸",1],...(S.step===5?[["바닥 반사",colors.filter(t=>t==="dark"||t==="sun").length+"칸"]]:[])];
    },
    steps:[
      lessonStep("광선","눈에서 한 줄을 그어요","화면 한 칸의 중심을 지나 앞으로 뻗는 선을 <b>광선</b>이라고 해요. 그 선이 처음 만난 물체로 칸의 색을 정해요. 우선 공을 옆에서 잘라 볼게요.",section),
      lessonStep("두 점","공에 들어갈 때와 나올 때","정면으로 깊이 t만큼 가요. 공 중심에서 거리가 2인 곳을 찾으면 (t − 5)² = 4예요. 답은 3과 7이에요. 불투명한 공이라 먼저 만나는 <b>3</b>만 보여요.",section),
      lessonStep("빗나감","기울이면 어디에 맞을까요?","기울기 s일 때 높이는 st예요. (st)² + (t − 5)² = 4를 풀어요. 제곱근 안의 판별값이 음수면 빗나가요.",section,
        S=>slide(S,"기울기 s","slope",0,.6,.05)+`<p>D = 25 − 21(1 + s²) ≈ ${fmt(ray(S).delta)}<br>${ray(S).p?"t = (5 − √D) ÷ (1 + s²) ≈ "+fmt(ray(S).near):"공 대신 배경이 보여요."}</p>`),
      lessonStep("한 줄씩","칸마다 광선을 하나씩 보내요","가로 16칸, 세로 12칸이에요. 각 칸의 중심으로 광선을 쏴서 공에 맞으면 보라색으로 칠해요. 점선은 아직 검사하지 않은 칸이에요.",picture,
        S=>slide(S,"그린 줄","rows",0,12)),
      lessonStep("입체감","맞은 점에서 법선을 구해요","공 중심에서 맞은 점을 향하면 그곳의 법선이에요. 이 방향과 빛의 방향으로 구한 밝기를 세 단계로 칠해요.",picture,
        S=>slide(S,"공의 가로 위치","offset",-1,1,.25)),
      lessonStep("거울","맞은 자리에서 한 번 더 쏴요","법선 방향으로 들어온 성분만 뒤집으면 반사 방향이 돼요. 그쪽으로 더 가서 바닥에 닿으면 바둑판 색을, 아니면 보라색 하늘을 가져와요.",picture,
        S=>choose(S,"공 표면","mirror",["단색","거울"])),
      lessonStep("비교","출발점이 달라요","<b>광선 추적</b>은 칸에서 출발해 공을 찾아요. <b>래스터화</b>는 삼각형에서 출발해 덮인 칸을 찾아요. 여기선 공의 둥근 윤곽을 삼각형 여덟 개로 근사했어요.",picture,
        S=>choose(S,"그리는 방법","method",["광선 추적","래스터화"]))
    ]};
})();

startApp("gfx",[L1,L2,L3,L4,L5]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
