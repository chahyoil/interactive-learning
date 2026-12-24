"use strict";

// 화면 좌표는 왼쪽 위가 (0,0). 그림판 위에서만 등각 좌표로 바꿔요.
const [CAMERA,CLIP,RASTER,ALIAS]=(()=>{
  const ink="#243652", blue="#2883c9", gold="#ffb940", red="#e45c50", mint="#279e91", pale="#e1edf7";
  const rect=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]];
  const edge=([a,b],[c,d],[u,v])=>(c-a)*(v-b)-(d-b)*(u-a);
  const tests=(t,q)=>t.map((v,i)=>edge(v,t[(i+1)%3],q));
  const round=v=>+v.toFixed(2), pair=q=>"("+q.map(round).join(", ")+")";
  const slider=(S,k,label,a,b,step=1,u="")=>range(label,k,S[k],a,b,step,S[k]+u,a+u,b+u);
  const choice=(S,k,label,...opts)=>picks(label,k,opts,S[k]);
  const panel=(controls,msg)=>ctl(controls)+"<p>"+msg+"</p>";
  const step=(n,h,b,c,r)=>({n,h,b:"<p>"+b+"</p>",k:c?"직접 해보기":"개념",c,r});
  function lesson(id,title,sub,key,init,steps,draw,acts={}){
    steps.forEach(s=>s.scene=S=>draw(S).scene);
    return {id,title,sub,key,legend:SIM,init:()=>({step:0,...init}),enter:S=>Object.assign(S,init),acts,
      goals:[0,2,4,6].map(i=>[steps[i].h,i]),hud:S=>draw(S).hud,steps};
  }

  SIZE.gfx2Grid=[320,320,14];
  ART.gfx2Grid=(w,d,h,{cols,rows,marks})=>{
    const X=w/cols,Y=d/rows, pos=([u,v])=>[u*X,v*Y,h+.4];
    let svg=cube(0,0,0,w,d,h,["#f9fcff","#aec2d9","#839ab7"]);
    for(let i=1;i<cols;i++) svg+=line([[i,0],[i,rows]].map(pos),"#bdcfe1",1);
    for(let j=1;j<rows;j++) svg+=line([[0,j],[cols,j]].map(pos),"#bdcfe1",1);
    for(const [kind,q,color,size] of marks){
      if(kind==="fill") svg+=pg(q.map(pos),color,NOL);
      if(kind==="line") svg+=line(q.map(pos),color,size);
      if(kind==="dot") svg+=disc(...pos(q),size,color);
    }
    return svg;
  };
  function board(cols=8,rows=8,unit=40){
    const marks=[];
    const path=(q,color=ink,size=2.5)=>marks.push(["line",q,color,size]);
    const fill=(q,color)=>marks.push(["fill",q,color]);
    const outline=(q,color,size)=>path([...q,q[0]],color,size);
    const dot=(q,color=gold,size=6)=>marks.push(["dot",q,color,size]);
    const cell=(i,j,color)=>fill(rect(i+.04,j+.04,i+.96,j+.96),color);
    const box=(id,a,b)=>part("gfx2Grid",id,a,b,{w:cols*unit,d:rows*unit,cols,rows,marks});
    return {path,fill,outline,dot,cell,box};
  }
  function showBoard(g,label,hud,extra,caption){
    const main=g.box("screen",extra?-85:0,extra?85:0), B=[main],L=[under(main,label)];
    if(extra){
      const side=extra.box("detail",160,-160);
      B.push(side); L.push(under(side,caption));
    }
    return {scene:{B,L},hud};
  }

  // 기존 화면은 중심에서 양쪽으로 4칸씩 뻗어요.
  const projected=S=>[[-2,1],[2,1],[0,-2]].map(q=>q.map(v=>4+4*v/S.dist));
  const address=S=>[4+S.offset,4.5].map(Math.floor);
  function projection(S){
    const g=board(),single=S.step===6,t=projected(S);
    g.path([[0,4],[8,4]],blue); g.path([[4,0],[4,8]],blue);
    if(single){
      g.cell(...address(S),gold);
      g.path([[4,4],[4+S.offset,4],[4+S.offset,4.5]]);
      g.dot([4+S.offset,4.5],red);
    }else{
      g.fill(t,"#2883c943"); g.outline(t);
      t.forEach((q,i)=>g.dot(q,[mint,gold,red][i],8));
    }
    return showBoard(g,single?"왼쪽 위부터 0번":"초록 · 노랑 · 빨강",[]).scene;
  }
  more(KEEP["projection"],{init:{offset:1.5,dist:4},goals:[["화면 칸 번호 찾기",0],["세 점을 이어 그리기",1]],steps:[
    {...step("칸 번호","왼쪽 위부터 세어 봐요","바둑판에서 자리를 찾듯 가로와 세로 번호를 붙여요. 중심에서 잰 값에 4를 더한 뒤 소수 부분을 버려요. 아래쪽이 세로의 양수예요.",
      S=>panel(slider(S,"offset","중심에서 가로로",-3.5,3.5,.5),
        "가로 4 + ("+S.offset+") = "+(4+S.offset)+", 세로 4 + 0.5 = 4.5예요. 칸 번호는 <b>"+pair(address(S))+"</b>예요."),
      "가로 값이 딱 정수라면 그 선의 오른쪽 칸에 넣어요. 8에 닿으면 화면을 벗어나요."),
      legend:SIM,scene:projection,hud:S=>[["화면","8 × 8"],["가로, 세로",pair(address(S)),1]]},
    {...step("세 점 옮기기","세 점을 나눈 뒤 이어요","초록 (−2, 1), 노랑 (2, 1), 빨강 (0, −2)을 옮겨요. 두 좌표에 각각 4를 곱하고 깊이로 나눈 뒤 4를 더해요.",
      S=>panel(slider(S,"dist","세 점의 깊이",2,8),"노란 점의 가로는 4 + 8 ÷ "+S.dist+" ≈ <b>"+round(projected(S)[1][0])+"</b>예요.<br>"+projected(S).map(pair).join(" → ")),
      "점마다 깊이가 다르면 각자 자기 깊이로 나눠요. 칸을 고르기 전까지는 소수 부분도 남겨 둬요."),
      legend:SIM,scene:projection,hud:S=>[["배율",4],["화면 속 폭",num1(16/S.dist)+"칸",1]]}
  ]});

  // 오른쪽은 위에서 본 배치도, 왼쪽은 카메라로 본 화면이에요.
  function camera(S){
    const s=S.step, wide=s===3?S.wide:0, cols=8+4*wide;
    const angle=S.turn*Math.PI/180,c=Math.cos(angle),a=Math.sin(angle);
    const f=4/Math.tan(S.angle*Math.PI/360), flat=s===5&&S.flat;
    const g=board(cols,8,wide?26:36), map=board(10,10,15);
    function project([u,v,z]){
      const dx=u-S.eye,dz=z-S.walk,k=f/(flat?5:dx*a+dz*c);
      return [cols/2+(dx*c-dz*a)*k,4+v*k];
    }
    const near=rect(-2.7,-1.1,-.5,1.1).map(q=>project([...q,4]));
    const far=rect(-2.7,-1.1,-.5,1.1).map(q=>project([...q,6.2]));
    const tri=[[.5,1.4,7],[3.3,1.4,7],[1.9,-1.4,7]].map(project);
    const [front,back]=[[1,8],[6.5,8],[1,6.5]][S.bounds];
    const boxOn=front<=6.2&&back>=4,triOn=front<=7&&back>=7;
    if(boxOn){
      g.outline(far,blue);
      near.forEach((q,i)=>g.path([q,far[i]],blue));
      g.fill(near,"#73b9ebcc"); g.outline(near,ink);
    }
    if(triOn){g.fill(tri,gold); g.outline(tri);}
    g.path([[cols/2-.2,4],[cols/2+.2,4]]); g.path([[cols/2,3.8],[cols/2,4.2]]);
    const eye=[5+S.eye,9-S.walk], point=(x,z)=>[eye[0]+x*c+z*a,eye[1]+x*a-z*c];
    const span=z=>(flat?5:z)*cols/(2*f);
    const ends=z=>[-1,1].map(i=>point(i*span(z),z));
    // 위에서 본 그림의 좌우 끝에서 시야를 잘라 내요.
    const cone=crop(crop([...ends(front),...ends(back).reverse()],10)
      .map(([x,y])=>[10-x,y]),10).map(([x,y])=>[10-x,y]);
    map.fill(cone,"#cce5fb"); map.outline(cone,blue,1.5);
    map.fill(rect(2.3,2.8,4.5,5),blue); map.path([[5.5,2],[8.3,2]],gold,6);
    map.path([eye,point(0,3)],ink); map.dot(eye,ink,6);
    if(s===4) for(const z of [front,back]) map.path([[0,9-z],[10,9-z]],red,3);
    return showBoard(g,cols+" × 8 화면",[["눈의 가로",S.eye],["배율",round(f),1],["보이는 물체",+boxOn+(+triOn)]],map,"위에서 본 자리");
  }
  const move=S=>slider(S,"eye","카메라 가로",-.75,.75,.25);
  const cam=lesson("camera","카메라 놓기","같은 두 물체를 다른 자리에서 찍어 봐요.","역변환 시야각 화면 비율 평행 투영",
    {eye:0,walk:0,turn:0,angle:90,wide:0,bounds:0,flat:0},[
    step("바라보기","눈은 그대로 두고 고개를 돌려요","사진을 찍듯 <b>카메라</b>의 자리와 방향을 정해요. 오른쪽 판의 검은 점은 눈이고 검은 선은 보는 방향이에요.",
      S=>panel(slider(S,"turn","오른쪽으로 돌린 각",-8,8,2,"°"),S.turn?"고개를 "+(S.turn>0?"오른쪽":"왼쪽")+"으로 돌리니 물체는 반대쪽으로 밀려 보여요.":"두 물체 사이를 보고 있어요.")),
    step("눈의 자리","눈의 위치를 빼면 돼요","내가 오른쪽으로 한 걸음 가면 풍경은 왼쪽으로 한 걸음 옮겨 보여요. 카메라의 움직임을 거꾸로 적용하는 <b>역변환</b>이에요.",
      S=>panel(move(S),"눈에서 본 상자 중심의 가로는 −1.6 − ("+S.eye+") = <b>"+round(-1.6-S.eye)+"</b>예요.")),
    step("확대","좁게 담으면 크게 보여요","창문 너머로 위아래 어디까지 담을지 정해요. 여기서는 세로 <b>시야각</b>을 바꿔요.",
      S=>panel(slider(S,"angle","세로 시야각",70,110,5,"°"),"화면 높이의 절반을 써요. 배율은 4 ÷ tan("+S.angle/2+"°) ≈ "+round(4/Math.tan(S.angle*Math.PI/360))+"예요."),
      "optics 앱에서 본 렌즈의 시야처럼 각이 넓을수록 더 넓은 풍경이 들어와요."),
    step("가로세로","옆으로 더 담아 봐요","세로 시야각은 그대로 두고 양옆에 칸을 붙여요. 가로 길이를 세로 길이로 나눈 값이 <b>화면 비율</b>이에요.",
      S=>panel(choice(S,"wide","화면 모양","정사각형","가로로 긴 화면"),(8+4*S.wide)+" ÷ 8 = "+(1+.5*S.wide)+"예요. 상자 앞면의 폭은 2.2칸 그대로예요.")),
    step("앞뒤 경계","두 빨간 선 사이만 담아요","가까운 면보다 앞이거나 먼 면보다 뒤면 빼요. 상자는 깊이 4부터 6.2까지, 삼각형은 7에 있어요.",
      S=>panel(choice(S,"bounds","가까운 면부터 먼 면까지","1 ~ 8","6.5 ~ 8","1 ~ 6.5"),["둘 다 보여요.","상자가 너무 가까워서 삼각형만 남아요.","삼각형이 너무 멀어서 상자만 남아요."][S.bounds])),
    step("평행 투영","깊이로 나누지 않으면요?","설계도처럼 깊이가 달라도 같은 길이를 같은 크기로 그리는 방법이 <b>평행 투영</b>이에요.",
      S=>panel(choice(S,"flat","그리는 방법","원근","평행"),S.flat?"앞뒤 면의 폭이 각각 1.76칸이라 겹쳐요.":"앞면은 2.2칸, 뒷면은 약 1.42칸이에요.")),
    step("직접 촬영","옆으로 걷고 앞으로 다가가요","상자와 삼각형 사이로 걸어가 보세요. 가까운 물체와 먼 물체 중 어느 쪽이 더 빨리 움직여 보일까요?",
      S=>panel(move(S)+slider(S,"walk","앞으로 간 거리",0,.5,.1),"옆으로 1만큼 움직이면 상자 앞면은 약 "+round(4/(4-S.walk))+"칸, 삼각형은 약 "+round(4/(7-S.walk))+"칸 움직여 보여요."))
  ],camera);

  // 바깥 여백 두 칸을 두고 가운데 8×8만 남겨요.
  const cutLine=S=>u=>2+(S.end-2)*(u+2)/12;
  function crop(t,limit=8){
    const out=[];
    t.forEach((q,i)=>{
      const v=t[(i+1)%t.length];
      if(q[0]<=limit) out.push(q);
      if((q[0]-limit)*(v[0]-limit)<0)
        out.push([limit,q[1]+(v[1]-q[1])*(limit-q[0])/(v[0]-q[0])]);
    });
    return out;
  }
  const triangle=S=>[[2,1],[S.tip,4],[2,7]];
  const kept=S=>S.pos+1>=0&&S.pos-1<=8;
  function clipping(S){
    const g=board(12,12,28), shift=q=>q.map(([u,v])=>[u+2,v+2]);
    const frame=rect(2,2,10,10),s=S.step;
    let label="안쪽 8 × 8",hud=[["가로","0 ~ 8"],["세로","0 ~ 8"]];
    g.fill(frame,"#9ad6ec40");g.outline(frame,blue,4);
    if(!s){
      const rear=rect(4,4,8,8);
      g.outline(rear,mint,4); rear.forEach((q,i)=>g.path([q,frame[i]]));
      label="초록은 가까운 면";
    }else if(s===1){
      const ok=S.u>=0&&S.u<=8;
      g.dot([S.u+2,5],ok?mint:red,10);hud=[["점",pair([S.u,3])],["판정",ok?"안":"밖",1]];
    }else if(s===2){
      const y=cutLine(S),q=shift([[0,y(0)],[8,y(8)]]);
      g.path(shift([[-2,2],[10,S.end]]),red,4);g.path(q,mint,6);
      q.forEach(v=>g.dot(v));hud=[["시작",pair([0,y(0)])],["끝",pair([8,y(8)]),1]];
    }else if(s===3){
      const t=triangle(S),poly=shift(crop(t));
      g.outline(shift(t),red);g.fill(poly,"#62c8ac90");g.outline(poly,mint,4);
      poly.forEach(q=>g.dot(q));hud=[["남은 꼭짓점",poly.length+"개",1]];
    }else if(s===4){
      const q=shift(rect(S.pos-1,2,S.pos+1,6));
      g.outline(q,kept(S)?mint:red,3);
      for(let j=0;j<4;j++)g.outline(shift([[S.pos-1,2+j],[S.pos,3+j],[S.pos+1,2+j]]),ink);
      hud=[["묶음",kept(S)?"더 살펴봐요":"건너뛰어요",1]];
    }else if(s===5){
      const point=[6+S.zed,4], hit=[8,6-4/S.zed];
      g.path([[0,6],[12,6]]);g.path([[8,2],[8,10]],blue,5);
      g.path([point,[6,6],hit],red);g.dot([6,6],ink,9);g.dot(point,mint,8);g.dot(hit);
      label="검정은 눈 · 노랑은 나눈 자리";hud=[["깊이",S.zed],["처리",S.zed<0?"제외":"투영",1]];
    }else{
      seq(10,i=>{
        const x=i<S.skip?(i%2?11:1):3+i%5*1.5,y=2+Math.floor(i/2)*2;
        g.dot([x,y],i<S.skip?red:mint,9);
      });
      hud=[["남은 삼각형",(10-S.skip)*12+"개",1]];label="점 하나가 상자 한 개";
    }
    return showBoard(g,label,hud);
  }
  const clip=lesson("clip","화면 밖은 자르기","걸친 부분을 남기고 멀리 벗어난 묶음은 건너뛰어요.","클리핑 교점 시야 상자",
    {u:9,end:8,tip:9,pos:9.5,zed:-2,skip:4},[
    step("시야 상자","창틀에 깊이도 있어요","창밖을 볼 때처럼 양옆과 위아래가 잘려요. 앞뒤 경계까지 더한 여섯 면이 <b>시야 영역</b>을 만들어요. 원근을 주면 먼 쪽이 넓어요.",null,
      "경계에 걸친 도형에서 보이는 부분만 남기는 일을 클리핑이라고 해요."),
    step("점 하나","경계와 나란히 비교해요","이제 파란 테두리를 정면 화면으로 생각해요. 깊이는 맞고 세로는 3이에요. 가로가 0 이상 8 이하인지 살펴보세요.",
      S=>panel(slider(S,"u","가로 위치",-2,10),S.u<0?"왼쪽으로 나갔어요.":S.u>8?"오른쪽으로 나갔어요.":"경계를 포함해 안에 들어요."),
      "도형의 끝은 8에 닿아도 돼요. 그 안을 채우는 칸의 번호는 0부터 7까지예요."),
    step("선 자르기","양 끝이 밖이어도 남아요","가로 −2에서 10까지 선을 그어요. 왼쪽 경계는 전체 길이의 2/12, 오른쪽 경계는 10/12 지점이에요.",
      S=>panel(slider(S,"end","끝점의 세로",2,8),"왼쪽 세로는 2 + "+(S.end-2)+" × 2/12 ≈ "+round(cutLine(S)(0))+"예요. 오른쪽은 약 "+round(cutLine(S)(8))+"예요.")),
    step("걸친 삼각형","잘린 자리에 점이 생겨요","가위로 오른쪽 끝을 잘라 보세요. 변이 테두리와 만나는 <b>교점</b>을 이어 새 변을 만들어요.",
      S=>panel(slider(S,"tip","뾰족한 끝의 가로",6,10),S.tip>8?"교점 둘을 더하고 밖의 점을 빼면 사각형이에요. 대각선으로 나누면 삼각형 둘이에요.":"세 점이 남아 삼각형 그대로예요.")),
    step("묶음 검사","포장 상자부터 살펴봐요","복잡한 물체를 작은 사각형으로 감싸요. 사각형이 한쪽 경계 밖에 통째로 나갔다면 속을 볼 필요가 없어요.",
      S=>panel(slider(S,"pos","묶음의 중심",5,10,.5),"왼쪽 끝은 "+(S.pos-1)+"예요. "+(kept(S)?"8 이하라서 안의 도형도 살펴봐요.":"8보다 커서 묶음째 건너뛰어요."))),
    step("눈 뒤의 점","나누기 전에 깊이를 봐요","옆에서 봤어요. 눈은 오른쪽을 봐요. 높이 2인 초록 점이 눈 뒤에 있으면 나눗셈 결과가 아래로 뒤집혀요.",
      S=>panel(pickN("점의 깊이","zed",[-4,-2,3,4],S.zed,""),"화면 높이는 2 × 2 ÷ ("+S.zed+") ≈ "+round(4/S.zed)+"예요. "+(S.zed<0?"이 노란 점은 그리면 안 돼요.":"눈앞이라 위에 찍혀요.")),
      "깊이 0으로는 나눌 수 없어요. 눈을 걸치는 도형은 가까운 면에서 먼저 잘라요."),
    step("아낀 일","몇 번을 건너뛰었나요?","상자 10개에 삼각형이 12개씩 있어요. 빨간 점으로 표시한 상자는 통째로 화면 밖이에요.",
      S=>panel(slider(S,"skip","밖에 있는 상자",0,10),"삼각형 검사 "+S.skip+" × 12 = <b>"+S.skip*12+"번</b>을 덜 해요. 묶음 검사 10번은 따로 들어요."),
      "검사 횟수로 비교했어요. 묶음과 삼각형을 검사하는 데 걸리는 시간은 다를 수 있어요.")
  ],clipping);

  const tri=S=>[[1,1],[S.step===2?S.width+1:7,1],[1,7]];
  const sample=S=>[S.column+.5,S.row+.5];
  const values=S=>tests(tri(S),sample(S));
  const inside=v=>v.every(e=>e>=0);
  const weights=q=>tests([[1,1],[7,1],[1,7]],q).map((_,i,a)=>a[(i+1)%3]/36);
  const colors=[[236,88,76],[41,174,119],[49,114,231]];
  const mixed=q=>"rgb("+seq(3,i=>Math.round(weights(q).reduce((v,k,j)=>v+k*colors[j][i],0))).join(",")+")";
  function raster(S){
    const g=board(),s=S.step,t=tri(S),q=sample(S);
    let count=0,extra,caption;
    for(let i=0;i<8;i++) for(let j=0;j<8;j++){
      const v=[i+.5,j+.5],e=tests(t,v),yes=inside(e);
      if(yes) count++;
      if(s===0){
        if(e[1]>=0)g.cell(i,j,pale);
      }else if(s===2){
        if(i>=1&&i<=S.width&&j>=1&&j<=6) g.cell(i,j,yes?blue:pale);
      }else if(s===5){
        if(i>=1&&i<=6&&j>=1&&j<=6)g.cell(i,j,e[1]===0?[gold,blue,mint][S.owner]:yes?blue:mint);
      }else if(s===6){
        if(S.paint.includes(i+8*j))g.cell(i,j,yes?blue:red);
      }else if(yes)g.cell(i,j,s===3?mixed(v):s===1?pale:blue);
      if(s===4||s===6)g.dot(v,ink,2);
    }
    if(s===0)g.path(t.slice(1),ink,4);
    else g.outline(t);
    if(s===2)g.outline(rect(1,1,S.width+1,7),gold,4);
    if(s===5)g.outline([[7,1],[7,7],[1,7]]);
    t.forEach((v,i)=>g.dot(v,s===3?"rgb("+colors[i]+")":ink,6));
    if([0,1,3,4,6].includes(s)){
      g.outline(rect(S.column,S.row,S.column+1,S.row+1),gold,4);
      g.dot(q,gold,5);
    }
    if(s===1) t.forEach(v=>g.path([q,v],mint,2));
    if(s===3){
      extra=board(1,1,130); extra.cell(0,0,mixed(q)); caption="섞은 색";
    }
    const hud=s===6?[["칠한 칸",S.paint.length],["목표",seq(8,i=>inside(values({...S,column:i}))).filter(Boolean).length+"칸",1]]:
      s===5?[["경계에 놓인 중심","6개"]]:s===2?[["검사",6*S.width+"칸"],["안쪽",count+"칸",1]]:
      [["중심",pair(q)],["판정",s===0?(values(S)[1]>=0?"0 이상":"음수"):inside(values(S))?"안":"밖",1]];
    return showBoard(g,["빗변 한쪽","세 변과 중심","노란 범위만 검사","세 꼭짓점의 색","작은 점은 칸 중심","노랑은 빈칸","파랑은 정답 · 빨강은 밖"][s],hud,extra,caption);
  }
  const col=S=>slider(S,"column","가로 칸 번호",0,7);
  const index=S=>S.column+8*S.row;
  const rasterLesson=lesson("raster","삼각형을 칸으로 칠하기","세 변이 알려 주는 부호로 칠할 칸을 찾아요.","래스터화 외적 무게 중심 공유 모서리",
    {column:3,row:3,width:4,owner:0,paint:[]},[
    step("변 한 개","빗변의 어느 쪽일까요?","울타리를 따라 걸으며 한쪽만 골라요. (7, 1)에서 (1, 7)로 가는 변과 중심까지의 화살표로 <b>외적</b> 값을 구해요.",
      S=>panel(col(S),"−6 × 2.5 − 6 × ("+(S.column-6.5)+") = <b>"+values(S)[1]+"</b>예요. 0이면 변 위예요."),
      "첫 화살표의 가로 × 둘째의 세로에서 첫 세로 × 둘째 가로를 빼요."),
    step("세 번 검사","세 변을 같은 방향으로 돌아요","(1, 1) → (7, 1) → (1, 7) → 처음 순서로 돌아요. 이 순서에서는 세 값이 0 이상이면 경계를 포함해 안쪽이에요.",
      S=>panel(col(S),"윗변, 빗변, 왼쪽 변 순으로 <b>"+values(S).join(", ")+"</b>예요. "+(inside(values(S))?"칠해요.":"음수가 있어 건너뛰어요.")),
      "앞 레슨과 점을 도는 순서가 반대라서 부호도 반대예요."),
    step("훑을 범위","꼭 맞는 네모를 씌워요","세 점의 가로와 세로에서 가장 작은 값과 큰 값을 구해요. 그 사이에 중심이 들어오는 칸만 살피면 돼요.",
      S=>panel(slider(S,"width","윗변 길이",2,6),"64칸 중 "+S.width+" × 6 = "+S.width*6+"칸만 검사해요. 연한 칸은 검사했지만 밖이에요.")),
    step("색의 무게","꼭짓점마다 색을 놓아요","물감을 섞듯 세 색을 섞어요. 각 꼭짓점의 맞은편 변에서 구한 값을 전체 삼각형의 넓이 두 배인 36으로 나누면 그 색의 <b>무게</b>예요.",
      S=>panel(slider(S,"column","가로 칸 번호",1,4),"빨강, 초록, 파랑 순으로 "+weights(sample(S)).map(v=>Math.round(v*36)+"/36").join(" + ")+" = 1이에요.")),
    step("중심 규칙","살짝 걸치면 칠할까요?","칸 번호에 0.5를 더하면 한가운데예요. 한 점만 검사할 때는 도형이 모서리에 닿더라도 중심이 밖이면 비워요.",
      S=>panel(col(S),"중심 "+pair(sample(S))+"에서 빗변 값은 "+values(S)[1]+"예요. "+(inside(values(S))?"경계까지 포함해 칠해요.":"비워 둬요."))),
    step("이웃한 면","경계의 주인을 정해요","천 조각 두 장을 맞댔어요. 대각선 위의 중심을 양쪽 다 빼면 틈이 나고 양쪽 다 넣으면 두 번 칠해요.",
      S=>panel(choice(S,"owner","경계를 맡을 쪽","둘 다 제외","파랑","초록"),S.owner?"한쪽만 맡아서 36칸을 한 번씩 칠해요.":"노란 여섯 칸이 비었어요."),
      "예를 들어 위쪽 변과 왼쪽 변만 포함하도록 일관되게 정하면 이웃한 두 면이 경계를 나눠 맡아요."),
    step("직접 칠하기","한 줄을 완성해 보세요","세로 3번 줄에서 중심이 안에 있는 칸만 칠해 보세요. 빗변 위도 넣어요. 다시 누르면 지워져요.",
      S=>{
        const target=seq(8,i=>i).filter(i=>inside(values({...S,column:i})));
        const done=target.length===S.paint.length&&target.every(i=>S.paint.includes(i+24));
        return panel(col(S)+act("toggle",S.paint.includes(index(S))?"지우기":"칠하기"),
          done?"완성했어요! 네 칸이 이어져요.":"세 값은 "+values(S).join(", ")+"예요. 음수가 있는지 살펴보세요.");
      })
  ],raster,{toggle:S=>{const i=index(S); S.paint=S.paint.includes(i)?S.paint.filter(v=>v!==i):[...S.paint,i];}});

  // 빗변 아래쪽의 표본을 세어 흰 바탕과 파란 면을 섞어요.
  const level=S=>S.step===0?1:S.step===2?4:S.step===6?(S.many?4:1):S.samples;
  const border=(S,u)=>2.25+u/2+S.delta+(S.step===3 ? .25 : S.step===6 ? .5 : 0);
  function taps(S,i,j){
    const n=level(S);
    return seq(n*n,k=>{
      const u=(k%n+.5)/n,v=S.step===3&&S.layout? .5:(Math.floor(k/n)+.5)/n;
      const x=S.step===3&&S.layout?(k+.5)/4:u;
      return {q:[x,v],hit:j+v>=border(S,i+x)};
    });
  }
  const ratio=(S,i=3,j=4)=>mean(taps(S,i,j).map(t=>+t.hit));
  const shade=v=>"rgb("+[37,121,203].map(c=>Math.round(255+(c-255)*v)).join(",")+")";
  function aliasDraw(S){
    const g=board(8,8,36),s=S.step,n=level(S),blur=s===5&&S.blur;
    let side;
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      const v=blur?mean(seq(9,k=>ratio({...S,samples:1},i+k%3-1,j+Math.floor(k/3)-1))):ratio(S,i,j);
      g.cell(i,j,shade(v));
      if(s===4) taps(S,i,j).forEach(t=>g.dot([i+t.q[0],j+t.q[1]],ink,1.4));
    }
    if(s!==5)g.path([[0,border(S,0)],[8,border(S,8)]],red,2);
    if([1,2,3,6].includes(s)){
      g.outline(rect(3,4,4,5),gold,4);
      side=board(1,1,140);side.cell(0,0,shade(ratio(S)));
      const a=border(S,3)-4,b=a+.5;
      const lo=Math.max(0,-2*a),hi=Math.min(1,2*(1-a));
      if(lo<hi)side.path([[lo,Math.max(0,a)],[hi,Math.min(1,b)]],red,3);
      taps(S,3,4).forEach(t=>side.dot(t.q,t.hit?gold:ink,6));
    }
    return showBoard(g,s===5?(blur?"이웃과 평균":"한 칸 안에서 평균"):"8 × 8 화면",
      blur?[["평균 범위","3 × 3"]]:[["한 칸",n*n+"점"],["전체 검사",64*n*n+"번",1]],side,"노란 칸 확대");
  }
  const tally=S=>{
    const a=taps(S,3,4),k=a.filter(t=>t.hit).length;
    return "확대 칸에서 노란 점은 "+k+"개예요. 파란색 몫은 <b>"+k+" ÷ "+a.length+" = "+100*k/a.length+"%</b>예요.";
  };
  const density=S=>slider(S,"samples","한 줄의 점 수",1,4);
  const shift=S=>slider(S,"delta","선의 세로 이동",-.5,.5,.125);
  const alias=lesson("alias","계단을 부드럽게","한 칸 안에 여러 점을 찍어 가장자리 색을 정해요.","계단 현상 안티앨리어싱 샘플 덮인 비율",
    {samples:2,delta:0,layout:0,blur:0,many:0},[
    step("계단 현상","곧은 선이 꺾여 보여요","모눈종이에 파란색을 한 칸씩 채워요. 빨간 선 아래에 중심이 들면 칸 전체가 파래져요. 경계가 층층이 꺾이는 <b>계단 현상</b>이 보여요.",null,
      "조금만 덮인 칸과 거의 다 덮인 칸을 두 가지 색만으로 구별하기는 어려워요."),
    step("여러 점","한 칸 안을 더 살펴봐요","시식하듯 몇 군데를 골라 확인해요. 이렇게 고른 점을 <b>샘플</b>이라고 해요. 선 위도 파란 쪽에 넣어요.",
      S=>panel(density(S),"가로와 세로에 "+S.samples+"개씩 찍어 한 칸에 "+S.samples**2+"개예요. 확대 그림에서 노란 점은 안쪽이에요.")),
    step("덮인 비율","파랑을 얼마나 섞을까요?","점 16개 중 안에 든 몫으로 칸이 덮인 비율을 어림해요. 나머지는 바탕의 흰색을 섞어요.",
      S=>panel(shift(S),tally(S))),
    step("찍는 자리","네 점을 다르게 놓아 봐요","같은 수라도 한 줄에 몰아 놓으면 위아래 차이를 놓칠 수 있어요. 두 배치에서 노란 점을 세어 보세요.",
      S=>panel(choice(S,"layout","네 점의 자리","두 줄","한 줄"),tally(S))),
    step("검사 횟수","더 찍으면 일이 얼마나 늘까요?","64칸을 같은 방식으로 검사해요. 한 줄의 점 수를 두 배로 늘리면 세로도 두 배가 돼요.",
      S=>panel(density(S),"64 × "+S.samples+" × "+S.samples+" = <b>"+64*S.samples**2+"번</b>이에요. 중심만 볼 때의 "+S.samples**2+"배예요.")),
    step("흐리기","이웃 색을 섞어도 될까요?","한 칸 안의 네 점을 살피거나, 중심만 찍은 뒤 주변 아홉 칸의 색을 평균 내요. 경계 띠의 폭을 비교해 보세요.",
      S=>panel(choice(S,"blur","부드럽게 하는 방법","여러 점","흐리기"),S.blur?"선에서 떨어진 칸까지 이웃 색이 번질 수 있어요.":"한 칸 안에 두 색이 함께 찍힐 때만 중간색이 나와요.")),
    step("반짝임","조금씩 움직여 보세요","얇은 선이나 경계가 움직이면 점이 갑자기 안팎을 오가며 반짝여 보여요. 점 수를 바꿔 같은 길을 다시 움직여 보세요.",
      S=>panel(choice(S,"many","한 칸의 점","1개","16개")+shift(S),tally(S)))
  ],aliasDraw);
  return [cam,clip,rasterLesson,alias];
})();

