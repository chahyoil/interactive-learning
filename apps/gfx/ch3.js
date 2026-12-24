"use strict";

const {CULL,TEXTURE,MIPMAP,BLEND,ZFIGHT}=(()=>{
  const ink="#263756", plum="#7956cf", gold="#ffbd43", mint="#53c6bd", snow="#f2f6ff";
  const grid=(n,f)=>seq(n*n,i=>f(i%n,Math.floor(i/n)));
  const mix=(a,b,t)=>a.map((v,i)=>v*t+b[i]*(1-t));
  const rgb=a=>"rgb("+a.map(Math.round).join(",")+")";
  const gray=v=>rgb([v,v,v]);
  const fmt=v=>+v.toFixed(3);

  // 판 위의 칸과 상자 옆면의 무늬를 같은 순서로 읽어요.
  SIZE.gfx3Tile=[150,150,12];
  ART.gfx3Tile=(w,d,h,o)=>{
    const n=Math.sqrt(o.cells.length), u=(w-8)/n,v=(d-8)/n;
    let s=cube(0,0,0,w,d,h,MAT.navy);
    o.cells.forEach((color,i)=>{
      const x=4+i%n*u,y=4+Math.floor(i/n)*v;
      s+=onT(x,y,u-0.6,v-0.6,h,color);
      if(o.wrap){
        const z=4+(n-1-Math.floor(i/n))*(h-8)/n;
        s+=onF(x,z,u-.6,(h-8)/n-.6,d,color)+onR(y,z,v-.6,(h-8)/n-.6,w,color);
      }
    });
    if(o.tri)s+=line([[4,4,h],[w-4,4,h],[4,d-4,h],[4,4,h]],ink,4);
    if(o.mark){
      const [x,y]=o.mark.map((k,i)=>4+k*((i?d:w)-8));
      s+=disc(x,y,h,11,"white")+disc(x,y,h,6,"#ed4054",NOL);
    }
    return s;
  };
  SIZE.gfx3Face=[270,60,260];
  ART.gfx3Face=(w,d,h,o)=>{
    const a=o.deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
    const pt=(x,y)=>[w/2+x/C,d/2,h/2-y+x/(2*C)];
    const edge=(x,y)=>pt(x*c+y*s,x*s-y*c);
    let out=pg([edge(-93,0),edge(93,0),edge(93,-13),edge(-93,-13)],MAT.steel[1])
      +line([edge(-93,0),edge(93,0)],plum,6)+ico("eye","S",...pt(0,-110),36,ink);
    if(o.arrows)out+=line([pt(0,0),pt(0,-87)],gold,5)+line([edge(0,0),edge(0,75)],plum,4)
      +pg([edge(-9,68),edge(9,68),edge(0,86)],plum,NOL);
    return out;
  };
  SIZE.gfx3Box=[220,220,140];
  ART.gfx3Box=(w,d,h,o)=>{
    const a=o.deg*Math.PI/180, c=Math.cos(a),s=Math.sin(a);
    const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>[w/2+72*(c*x-s*y),d/2+72*(s*x+c*y)]);
    let out="";
    corners.forEach((p,i)=>{
      const q=corners[(i+1)%4];
      if(q[1]-p[1]>q[0]-p[0]+1e-6){
        const t=[[...p,0],[...q,0],[...q,h],[...p,h]];
        out+=pg(t,o.hole&&i===2?snow:[mint,gold,plum,"#ee7463"][i])+line([t[0],t[2]],ink,1.5);
        if(o.hole&&i===2)out+=pg(t.slice(0,3),ink);
      }
    });
    return out+pg(corners.map(p=>[...p,h]),"#b9e8ed")+line([0,2].map(i=>[...corners[i],h]),ink);
  };

  const tile=(cells,opts={})=>["gfx3Tile",{cells,...opts}];
  const solid=color=>tile([color],{w:104,d:104,h:24});
  function display(...items){
    const gap=items.length===3?190:280;
    const B=items.map(([[art,o],label,id],i)=>{
      const x=(i-(items.length-1)/2)*gap;
      return part(art,id||"view"+i,x,-x*.32,o);
    });
    return {B,L:B.map((b,i)=>under(b,items[i][1]))};
  }
  const slide=(label,min,max,step=1,unit="")=>v=>range(label,"val",v,min,max,step,v+unit,min+unit,max+unit);
  const choose=(label,...labels)=>v=>picks(label,"val",labels,v);
  // 같은 계산 결과를 그림과 풀이, 상태 표시에서 함께 써요.
  function step(n,h,b,start,control,compute,r){
    const read=S=>compute(S.val);
    return {n,h,b:"<p>"+b+"</p>",k:control?"직접 해보기":"개념",start,r,
      c:control?S=>ctl(control(S.val))+"<p>"+read(S)[1]+"</p>":undefined,
      scene:S=>read(S)[0],hud:S=>[read(S)[2]]};
  }
  function lesson(id,title,sub,key,steps){
    return {id,title,sub,key,legend:SIM,steps,init:()=>({step:0,val:steps[0].start}),
      enter:S=>{S.val=steps[S.step].start;},acts:{},hud:S=>steps[S.step].hud(S),
      goals:[0,3,6].map(i=>[steps[i].h,i])};
  }

  {
    const depths=S=>grid(5,(x,y)=>{
      const z=Math.min(y>=1&&y<=3?2+x:Infinity,x>=1&&x<=3?S.depth:Infinity);
      return Math.min(z,S.clearAt);
    });
    more(KEEP["depth"],{init:{clearAt:9},goals:[["깊이 판 비우기",0],["깊이 지도 읽기",1]],steps:[
      {n:"처음 값",h:"새 그림을 그리기 전에 비워요",k:"직접 해보기",legend:SIM,
       b:"<p>기록을 깨야 이름을 올리는 경기 같아요. 처음 값보다 작은 깊이만 남겨요. 두 판을 다시 그리기 전에 빈칸의 값을 골라 보세요.</p>",
       c:S=>ctl(pickN("처음 값","clearAt",[0,4,9],S.clearAt,""))+"<p>"+(S.clearAt===0?"양수인 깊이는 하나도 통과하지 못해요.":S.clearAt===4?"깊이 4부터는 처음 값을 이기지 못해요.":"가장 먼 6도 통과할 수 있어요.")+"</p>",
       hud:S=>[["칠한 칸",depths(S).filter(z=>z<S.clearAt).length,1]],
       scene:S=>({B:depths(S).map((z,i)=>({id:"buf"+i,x:i%5*68-166,y:Math.floor(i/5)*68-166,z:0,w:60,d:60,h:9,top:String(z),tone:z===S.clearAt?"":i>=5&&i<20&&z===2+i%5?"acc":"sun"}))})},
      {n:"깊이 지도",h:"가까운 칸을 밝게 칠해요",k:"직접 해보기",legend:SIM,
       b:"<p>깊이 판의 숫자를 밝기로 바꾸면 <b>깊이 지도</b>가 돼요. 처음 값은 다시 9로 놓고, 세로로 놓인 노란 판만 움직여 봐요.</p>",
       c:S=>ctl(range("노란 판 깊이","depth",S.depth,2,6,1,S.depth,"가까이","멀리"))+`<p>가운데는 4와 ${S.depth} 중 작은 쪽인 <b>${Math.min(4,S.depth)}</b>예요. 빈칸은 검게 남아요.</p>`,
       hud:S=>[["가운데 깊이",Math.min(4,S.depth),1]],
       scene:S=>display([tile(depths({...S,clearAt:9}).map(z=>gray((9-z)*35)),{w:280,d:280}),"흰 쪽이 가까워요"])}
    ]});
  }
  const face=(deg,arrows=true)=>["gfx3Face",{deg,arrows}];
  const box=(deg,hole=false)=>["gfx3Box",{deg,hole}];
  const CULL=lesson("cull","등 돌린 면 건너뛰기","상자를 돌리며 그릴 면만 골라 봐요.","뒷면 제거 컬링 법선 내적",[
    step("앞과 뒤","엽서도 앞뒤가 달라요","엽서를 옆에서 봐요. 보라색 잉크가 묻은 쪽이 앞이에요. 눈에서 뒷면만 보일 때 그 면을 빼는 걸 <b>뒷면 제거</b>라고 해요.",0,choose("엽서","그대로","뒤집기"),v=>
      [display([face(v*180,false),v?"등진 면":"눈을 보는 면"]),v?"잉크가 눈에서 먼 쪽으로 갔어요.":"눈과 잉크 사이에 종이가 없어요.",["눈에 보이는 쪽",v?"뒤":"앞",1]]),
    step("법선","면에 핀을 꽂아 봐요","보라색 화살표를 면의 앞쪽에 수직으로 세워요. 이 방향을 <b>법선</b>이라고 해요. 노란 선은 면에서 눈을 향해요.",45,slide("기울기",0,180,15,"°"),v=>
      [display([face(v),"보라 핀과 노란 선"]),v===90?"핀과 노란 선이 직각이에요. 면은 선처럼 보여요.":v<90?"핀 끝이 눈 쪽으로 나와 있어요.":"핀 끝이 눈 반대쪽을 향해요.",["사이 각",v+"°",1]]),
    step("부호","두 방향을 곱해 판정해요","두 방향의 길이를 1로 맞춰요. 눈 방향은 (0, 1)이에요. 같은 자리끼리 곱해 더한 <b>내적</b>은 법선의 두 번째 값과 같아요.",120,slide("사이 각",0,180,15,"°"),v=>{
      const a=v*Math.PI/180,t=fmt(Math.cos(a)),name=t>0?"앞면":t<0?"뒷면":"옆선";
      return [display([face(v),name]),`${fmt(Math.sin(a))} × 0 + (${t}) × 1 ≈ <b>${t}</b>. ${t>0?"그려요.":"건너뛰어요."}`,["판정",name,1]];
    }),
    step("돌려 보기","상자에서 몇 면이 남을까요?","비스듬히 위에서 내려다봐요. 윗면은 보이고 바닥은 숨어요. 옆면이 선으로만 보일 때는 그 면도 빼요.",0,slide("상자 돌리기",0,180,15,"°"),v=>{
      const n=v%90===45?2:3;
      return [display([box(v),"남은 삼각형 "+2*n+"개"]),`윗면과 옆면 ${n-1}개를 그려요. 여섯 면 중 <b>${6-n}개</b>를 건너뛰어요.`,["그릴 면",n,1]];
    }),
    step("열린 물체","종이 한 장도 빼도 될까요?","틈 없는 불투명한 상자를 밖에서 보면 앞면이 뒷면을 가려요. 종이 한 장은 뒤에서도 보여야 할 수 있어요.",0,choose("뒷면을 볼 때","한쪽만 그리기","양쪽 그리기"),v=>
      [display([face(180,false),"옆에서 본 종이"],[solid(v?mint:snow),v?"종이 뒷면":"빈 배경"]),v?"뒷면도 칠해서 종이가 보여요.":"뒷면을 빼니 종이가 사라져요.",["그린 면",v,1]]),
    step("일의 양","삼각형을 얼마나 덜 칠할까요?","같은 각도로 놓인 상자마다 여섯 면 중 세 면이 보여요. 한 면은 삼각형 두 개예요. 칸을 찾아 칠할 삼각형만 세어 봐요.",20,slide("상자 수",10,100,10,"개"),v=>
      [display([["bar",{h:v*2,m:"navy"}],"거르기 전"],[["bar",{h:v,m:"teal"}],"거른 뒤"]),`${12*v}개에서 ${6*v}개로 절반이 돼요.`,["건너뜀",6*v+"개",1]],"점의 위치를 옮기는 일도 있어요. 그림 한 장의 시간이 절반이 된다는 뜻은 아니에요."),
    step("틈 찾기","한 조각만 뒤집혔다면요?","이웃한 삼각형 중 하나만 꼭짓점을 거꾸로 이으면 앞뒤가 뒤집혀요. 뒷면을 뺄 때 구멍처럼 보이는지 살펴봐요.",0,choose("문제 조각","거꾸로","순서 맞추기"),v=>
      [display([box(0,!v),v?"이어진 면":"빠진 조각"]),v?"두 조각이 같은 쪽을 향해요.":"점 두 개의 순서를 바꿔 보세요.",["보이는 삼각형",5+v,1]])
  ]);
  const pattern=grid(4,(x,y)=>[plum,mint,gold,ink][(x+y*3)%4]);
  const cloth=opts=>tile(pattern,opts);
  const TEXTURE=lesson("texture","무늬 입히기","그림에서 읽은 색을 상자에 옮겨 봐요.","텍스처 UV 보간 반복 법선 지도",[
    step("포장지","그림 한 장으로 상자를 싸요","포장지처럼 물체에 붙이는 그림을 <b>텍스처</b>라고 해요. 같은 그림을 상자의 여러 면에 붙여도 상자 모양은 그대로예요.",0,null,()=>
      [display([cloth(),"원본"],[cloth({wrap:true,h:140}),"무늬를 입힌 상자"]),"",["원본","4 × 4",1]]),
    step("주소","무늬에도 주소가 있어요","판의 가장 위 꼭짓점에서 오른쪽 아래로 U, 왼쪽 아래로 V가 늘어요. 두 값을 0부터 1까지 쓴 주소가 <b>UV</b>예요.",6,slide("칸 번호",0,15),v=>{
      const u=(v%4+.5)/4,t=(Math.floor(v/4)+.5)/4;
      return [display([cloth({mark:[u,t]}),"칸 중심"],[solid(pattern[v]),"읽은 색"]),`맨 위에서 오른쪽 아래로 네 칸씩 세면 이 칸의 중심은 <b>(${u}, ${t})</b>예요.`,["번호",v,1]];
    }),
    step("삼각형","세 주소를 섞어 안쪽을 찾아요","꼭짓점 주소가 (0,0), (1,0), (0,1)이에요. 셋째 점의 몫을 25%로 고정하고 첫째 점의 몫을 둘째 점에 넘겨 보세요.",30,slide("둘째 점의 몫",0,75,5,"%"),v=>
      [display([cloth({tri:true,mark:[v/100,.25],w:245,d:245}),"삼각형 속 주소"]),`세 몫은 ${75-v}%, ${v}%, 25%예요. U는 ${v/100}, V는 0.25예요.`,["합계","100%",1]],"세 점의 깊이가 같다고 봤어요. 깊이가 다르면 원근에 맞춰 몫도 고쳐요."),
    step("이웃 넷","칸 사이의 밝기는 얼마일까요?","밝기가 0, 100, 80, 200인 네 칸이에요. 점은 왼쪽에서 오른쪽으로 ¼, 위에서 아래로 ¼만큼 칸 중심 사이를 갔어요.",0,choose("읽는 법","가장 가까운 칸","네 칸 섞기"),v=>{
      const a=[0,100,80,200],b=v?(9*a[0]+3*a[1]+3*a[2]+a[3])/16:a[0];
      return [display([tile(a.map(gray),{mark:[.375,.375]}),"네 칸"],[solid(gray(b)),"읽은 밝기"]),v?"(0×9 + 100×3 + 80×3 + 200) ÷ 16 = "+b:"점에서 가장 가까운 검은 칸의 값은 0이에요.",["밝기",b,1]];
    }),
    step("반복","긴 바닥에 어떻게 붙일까요?","가로가 두 배인 바닥이에요. U가 1을 넘을 때 정수 부분을 빼면 처음부터 다시 읽어요.",0,choose("가로 주소","0부터 1","0부터 2"),v=>
      [display([tile(grid(8,(x,y)=>pattern[Math.floor(y/2)*4+(v?x%4:Math.floor(x/2))]),{w:300,d:150}),"긴 바닥"]),v?"같은 무늬가 두 번 나와요.":"한 장이 두 배로 늘어났어요.",["반복",v+1+"번",1]]),
    step("이음선","잘린 줄을 이어 봐요","벽지 두 장을 나란히 붙였어요. 경계 양쪽의 V가 다르면 같은 높이에서 다른 줄을 읽어 <b>이음선</b>이 보여요.",1,choose("오른쪽 줄","나란히","한 칸 밀기"),v=>
      [display([tile(grid(8,(x,y)=>[gold,plum,mint,ink][(y+(x>=4?v:0))%4]),{w:260,d:200}),"가운데가 경계예요"]),v?"오른쪽에서 한 줄 아래 색을 읽어요.":"양쪽의 줄무늬가 이어져요.",["줄 차이",v,1]]),
    step("요철","평평한 판에 골이 보여요","<b>법선 지도</b>에는 색 대신 면이 향한 방향을 기록해요. 줄마다 빛을 받는 각도를 바꿔서 홈이 파인 것처럼 보여요.",30,slide("번갈아 기울이기",0,45,5,"°"),v=>{
      const a=[45-v,45+v].map(t=>Math.round(240*Math.cos(t*Math.PI/180)));
      return [display([tile(grid(8,x=>gray(a[x%2])),{w:225,d:190}),"두께는 그대로"]),`빛과 이루는 각이 ${45-v}°와 ${45+v}°라 밝기는 각각 ${a.join(", ")}예요.`,["밝기 차이",a[0]-a[1],1]];
    })
  ]);

  // 8×8 원본을 2×2씩 묶어 한 칸까지 줄여요.
  const levels=[grid(8,(x,y)=>((x+y)%2?160:0)+((x<4)===(y<4)?80:0))];
  for(let n=4;n>=1;n/=2){
    const src=levels.at(-1);
    levels.push(grid(n,(x,y)=>{
      const i=y*4*n+x*2;
      return mean([src[i],src[i+1],src[i+2*n],src[i+2*n+1]]);
    }));
  }
  const mip=(i,w=150)=>tile(levels[i].map(gray),{w,d:w});
  const MIPMAP=lesson("mipmap","멀리 있는 무늬","멀어지는 바닥에서 반짝임을 줄여 봐요.","밉맵 축소 필터링 비등방성",[
    step("반짝임","가는 줄이 왜 번쩍일까요?","촘촘한 체를 듬성듬성 들여다본다고 생각해 봐요. 가로세로 두 칸마다 한 번만 읽으면 눈이 살짝 움직여도 고른 색이 바뀌어요.",0,choose("읽을 위치","짝수 열","홀수 열"),v=>
      [display([mip(0),"원본"],[tile(grid(4,(x,y)=>gray(levels[0][16*y+2*x+v]))),"한 칸씩 추출"]),v?"밝은 칸만 골랐어요.":"어두운 칸만 골랐어요.",["열 간격","2칸",1]]),
    step("작은 사본","네 칸의 평균을 한 칸에 담아요","가로와 세로를 절반씩 줄인 그림을 미리 만들어요. 원본부터 한 칸짜리까지 모은 묶음을 <b>밉맵</b>이라고 해요.",1,slide("줄인 횟수",1,3),v=>{
      const n=8>>v;
      return [display([mip(v-1,180),"줄이기 전"],[mip(v,90),"줄인 뒤"]),`${2*n} × ${2*n}에서 ${n} × ${n}으로 줄어 칸 수는 ¼이 돼요.`,["남은 칸",n*n,1]];
    }),
    step("단계 선택","화면 한 칸이 얼마나 덮나요?","정면을 보는 판이 멀어져요. 화면 한 칸에 원본 두 칸 너비가 들어오면 한 번 줄인 그림이 딱 맞아요.",1,choose("처음 거리의","1배","2배","4배","8배"),v=>
      [display([mip(0),"원본"],[mip(v,160-32*v),v+"단계"]),`한 칸이 원본 ${2**v} × ${2**v}칸을 덮어요. 한 변이 ${8>>v}칸인 그림을 골라요.`,["단계",v,1]]),
    step("사이 섞기","단계가 바뀔 때도 부드럽게","한 그림에서 다음 그림으로 갑자기 바꾸면 경계가 보여요. 같은 주소에서 읽은 두 밝기를 섞어 봐요.",50,slide("3단계의 몫",0,100,10,"%"),v=>{
      const a=levels[2][0],b=levels[3][0],t=v/100,k=a*(1-t)+b*t;
      return [display([mip(2,110),"2단계"],[mip(3,90),"3단계"],[solid(gray(k)),"첫 칸"]),`${a} × ${100-v}% + ${b} × ${v}% = ${fmt(k)}`,["밝기",fmt(k),1]];
    }),
    step("기운 바닥","한쪽으로만 길게 덮여요","바닥을 비스듬히 보면 화면 한 칸에 긴 띠가 들어와요. 긴 쪽을 따라 여러 곳을 읽으면 폭이 좁은 쪽의 무늬도 살릴 수 있어요.",4,slide("띠의 길이",1,8),v=>
      [display([tile(grid(8,(x,y)=>y===3&&x<v?gold:gray(levels[0][8*y+x])),{w:230,d:180}),"노란 띠를 읽어요"]),`${v} × 1칸만 필요해요. ${v} × ${v}칸을 읽으면 ${v*v-v}칸이 더 섞여요.`,["필요한 칸",v,1]]),
    step("저장 공간","작은 그림이 얼마나 더 필요할까요?","한 칸을 저장하는 크기는 같아요. 원본의 ¼, 그다음은 ¹⁄₁₆처럼 더하면 큰 정사각형 그림에서는 약 ⅓이 더 필요해요.",3,slide("추가할 단계 수",1,3),v=>{
      const n=levels.slice(1,v+1).reduce((s,a)=>s+a.length,0);
      return [display(...seq(v,i=>[mip(i+1,144/2**i),levels[i+1].length+"칸"])),`원본 64칸에 ${n}칸을 더해요. 약 ${Math.round(n/64*100)}% 늘어요.`,["전체",64+n+"칸",1]];
    }),
    step("선명함","어느 쪽이 알맞을까요?","화면에 4 × 4칸으로 보일 바닥이에요. 원본에서 건너뛰며 읽거나 너무 작은 그림을 늘리면 어떤 차이가 날까요?",1,choose("쓸 그림","원본","1단계","3단계"),v=>
      [display([mip([0,1,3][v]),"선택한 그림"],[tile(grid(4,(x,y)=>gray([levels[0][16*y+2*x],levels[1][4*y+x],levels[3][0]][v]))),"화면"]),["밝은 칸을 놓쳐 어두워졌어요.","잔무늬는 평균을 내고 큰 무늬는 살렸어요.","한 가지 밝기만 남아 큰 무늬도 사라졌어요."][v],["화면","4 × 4",1]])
  ]);
  const red=[240,60,40], blue=[40,100,240], back=[20,20,20];
  const swatch=(a,name,id)=>[solid(rgb(a)),name,id];
  const layers=(a,b,t=.5)=>mix(b,mix(a,back,.5),t);
  function stack(a,b,t=.5){
    const color=layers(a,b,t);
    return [display(swatch(mix(a,back,.5),"첫 장","first"),swatch(b,"다음 유리","glass"),swatch(color,"겹친 색","out")),
      "최종 색의 빨강·초록·파랑 값은 <b>"+color.map(fmt).join(", ")+"</b>예요.",["빨강 값",fmt(color[0]),1]];
  }
  const BLEND=lesson("blend","투명한 것 겹치기","색유리 뒤의 빛이 얼마나 남는지 계산해요.","투명도 알파 블렌딩 합성 정렬",[
    step("섞는 식","색유리를 한 장 대 봐요","색유리를 겹칠 때 앞 색의 몫을 <b>알파</b>라고 해요. 알파가 1이면 뒤가 안 보여요. 색마다 앞 × 알파 + 뒤 × (1 − 알파)를 계산해요.",50,slide("앞 색의 몫",0,100,10,"%"),v=>{
      const t=v/100,a=mix(red,blue,t);
      return [display(swatch(blue,"뒤"),swatch(red,"앞"),swatch(a,"합성","out")),`빨강 값은 240 × ${t} + 40 × ${fmt(1-t)} = <b>${fmt(a[0])}</b>예요.`,["알파",t,1]];
    }),
    step("두 장","첫 결과가 다음 배경이 돼요","어두운 바탕에 빨간 유리를 50%로 칠했어요. 그 위에 파란 유리를 더해요. 앞 유리가 짙어질수록 첫 결과의 몫은 줄어요.",50,slide("파랑의 몫",0,100,10,"%"),v=>stack(red,blue,v/100)),
    step("순서","같은 두 장을 바꿔 봐요","두 장 모두 알파가 ½이에요. 첫 유리의 색은 다시 절반으로 줄어 ¼만 남아요. 마지막 색은 ½이 남아요.",0,choose("그리는 순서","빨강 먼저","파랑 먼저"),v=>v?stack(blue,red):stack(red,blue)),
    step("줄 세우기","먼 유리부터 놓아 보세요","빨강은 깊이 6, 파랑은 2예요. 작은 값이 가까워요. 어느 쪽을 나중에 그려야 가까운 색이 절반 남을까요?",0,choose("먼저 그릴 깊이","2","6"),v=>{
      const a=v?stack(red,blue):stack(blue,red);
      a[1]=v?"먼 빨강 위에 가까운 파랑이 절반 남았어요.":"먼 빨강이 앞을 덮었어요. 6부터 그려 보세요.";
      return a;
    },"두 유리가 서로 가로지르면 어느 쪽이 앞인지 칸마다 달라져요. 이때는 물체 순서만으로 풀기 어려워요."),
    step("깊이 기록","유리 뒤가 사라졌어요","가까운 파랑부터 그려 깊이 2를 적으면 뒤의 빨강은 깊이 검사에서 떨어져요. 기록을 끄고 차이를 찾아보세요.",0,choose("유리 깊이 쓰기","켜기","끄기"),v=>
      [display(swatch(mix(blue,back,.5),"파랑부터"),swatch(v?layers(blue,red):mix(blue,back,.5),"검사 뒤","out")),v?"빨강도 통과했지만 순서는 아직 거꾸로예요.":"6은 2보다 커서 빨강을 건너뛰어요.",["통과한 유리",1+v+"장",1]]),
    step("작업 순서","벽을 먼저 칠해요","불투명한 벽의 깊이를 먼저 써요. 유리는 깊이 검사만 하면서 먼 것부터 섞어요. 벽보다 먼 유리는 빼야 해요.",1,choose("벽 깊이","1","4","8"),v=>{
      const wall=[180,180,180],z=[1,4,8][v],a=z>6?mix(red,wall,.5):wall;
      return [display(swatch(wall,"벽"),swatch(a,"빨강 검사"),swatch(z>2?mix(blue,a,.5):a,"파랑 검사","out")),["벽이 두 장을 가려요.","깊이 2인 파랑만 보여요.","빨강 위에 파랑까지 겹쳐요."][v],["벽 앞 유리",v+"장",1]];
    }),
    step("연기","얇은 연기가 모이면 짙어져요","연기나 물방울 그림은 가장자리에서 알파를 낮추면 경계가 부드러워요. 가운데에서 한 겹마다 배경의 80%가 남게 해 봐요.",3,slide("연기",1,10,1,"겹"),v=>{
      const cells=grid(9,(x,y)=>rgb(mix([240,240,240],blue,1-(1-.2*Math.max(0,1-Math.hypot(x-4,y-4)/4))**v)));
      return [display([tile(cells,{w:225,d:225}),"연기 가운데를 보세요"]),`0.8을 ${v}번 곱하면 가운데에 배경이 약 ${Math.round(100*.8**v)}% 남아요.`,["가운데 알파",fmt(1-.8**v),1]];
    })
  ]);

  // 원근 깊이 D=f/(f-n)·(1-n/z). 같은 깊이 간격을 거리로 환산한 국소 근삿값.
  const spacing=(near,far,z)=>z*z*(1/near-1/far)/10000;
  const precision=(near,far,z)=>{
    const gap=spacing(near,far,z);
    return [display([["bar",{m:"teal",h:25}],"기준 0.01"],[["bar",{m:"sun",h:Math.max(3,gap*2500)}],"거리 눈금"]),
      `거리 ${z}에서 한 눈금은 약 <b>${gap.toFixed(5)}</b>예요.`,["가까운 면",near,1]];
  };
  const clash=(delta,view)=>grid(6,(x,y)=>{
    const err=((x*3+y*5+view)%7-3)*.002;
    return Math.round((4-delta+err)*100)<400?gold:plum;
  });
  const ZFIGHT=lesson("zfight","깊이가 헷갈릴 때","눈금 사이에 놓인 두 면을 구별해 봐요.","깊이 정밀도 Z 파이팅 역방향 깊이",[
    step("눈금","자에 없는 숫자는 반올림해요","눈금이 굵은 자로 종이 두 장의 두께를 재기 어렵죠. 깊이도 저장할 값의 수가 정해져 있어요. 0부터 1까지 같은 간격으로 나눠 봐요.",0,choose("나눈 수","10","100","1000"),v=>{
      const n=10**(v+1),a=[.431,.434].map(z=>Math.round(z*n)/n);
      return [display(...a.map((z,i)=>[["bar",{m:i?"sun":"violet",h:30+(z-.4)*3200}],String(z)])),`한 눈금은 ${1/n}이에요. 0.431과 0.434가 ${a[0]===a[1]?"같은 값이 돼요.":"서로 다른 값으로 남아요."}`,["눈금 간격",1/n,1]];
    },"작은 차이를 보려고 막대는 0.4 근처부터 그렸어요."),
    step("표시 범위","먼 경계를 옮겨 봐요","가까운 경계는 1이에요. 원근을 적용한 깊이를 만 칸으로 나눠요. 먼 경계를 당기면 같은 거리에서 눈금이 조금 더 촘촘해져요.",1,choose("먼 경계","20","50","100"),v=>precision(1,[20,50,100][v],10),"거리 한 눈금은 거리² × (1/가까운 경계 − 1/먼 경계) ÷ 10000으로 어림했어요."),
    step("거리 차이","멀어질수록 눈금이 벌어져요","경계를 1과 100에 둬요. 원근 깊이는 거리의 역수에 따라 변해요. 멀리 가면 같은 거리 차이도 더 작은 깊이 차이로 바뀌어요.",10,slide("물체 거리",5,25,5),v=>precision(1,100,v),"이 모형에서는 거리가 두 배가 되면 그 근처의 거리 눈금은 약 네 배가 돼요."),
    step("깜박임","포개진 판을 떼어 보세요","깊이 4인 보라 판 앞에 노란 판을 놓아요. 소수 둘째 자리까지 저장하고 노랑에 ±0.006 안의 오차를 줘요. 이런 다툼을 <b>지 파이팅</b>이라고 해요.",4,v=>range("두 판 간격","val",v,0,15,1,v/1000,"0","0.015"),v=>{
      const a=clash(v/1000,0),b=clash(v/1000,2),n=a.filter((k,i)=>k!==b[i]).length;
      return [display([tile(a),"첫 시점"],[tile(b),"옮긴 시점"]),`간격 ${v/1000}에서 색이 바뀐 곳은 ${n}칸이에요. 동점이면 먼저 그린 보라가 남아요.`,["바뀐 칸",n,1]];
    }),
    step("대처","바닥 표시를 또렷하게 해요","같은 자리에 겹친 복사본은 지워요. 꼭 필요한 바닥 표시는 조금 띄우거나 깊이를 비교할 때만 앞쪽으로 당길 수 있어요.",0,choose("표시 처리","포개기","깊이 당기기","한 무늬로 합치기"),v=>{
      const cells=clash(v ? .02 : 0,0).map((k,i)=>[2,3].includes(i%6)?k:plum);
      return [display([tile(cells,{w:220,d:220}),"바닥의 노란 선"]),["선이 군데군데 끊겨요.","비교할 깊이를 0.02 줄였어요.","바닥에 선을 그려 한 면만 써요."][v],["면 수",v===2?1:2,1]];
    },"너무 많이 당기면 다른 물체 앞에 표시가 튀어나올 수 있어요."),
    step("가까운 경계","눈앞까지 담으면 무엇을 잃나요?","먼 경계는 100에 두고 가까운 경계를 눈 쪽으로 당겨요. 눈 근처에 눈금이 몰리면 거리 5에 있는 두 면을 구별하기 어려워져요.",1,choose("가까운 경계","0.05","0.5","1"),v=>precision([.05,.5,1][v],100,5)),
    step("거꾸로","먼 곳을 0에 맞춰 봐요","<b>부동소수점</b>은 0 근처에서 눈금이 더 촘촘해요. 먼 곳에 작은 값을 주면 원근 때문에 벌어진 눈금을 보완할 수 있어요.",0,choose("깊이 방향","보통","뒤집기"),v=>
      [display(...[1,10,100].map((z,i)=>{
        const t=(1-1/z)/.99,k=v?1-t:t;
        return [["bar",{m:["teal","violet","sun"][i],h:5+k*145}],"거리 "+z+" · "+fmt(k)];
      })),v?"0으로 비우고 더 큰 값이 가까워요.":"1로 비우고 더 작은 값이 가까워요.",["먼 경계 값",1-v,1]],"앞에서 쓴 균일한 만 칸 모형은 방향만 바꿔도 정밀도가 좋아지지 않아요.")
  ]);
  return {CULL,TEXTURE,MIPMAP,BLEND,ZFIGHT};
})();
