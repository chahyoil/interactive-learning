"use strict";
SIZE.toon2Page=[12,12,12];
ART.toon2Page=(w,d,h,o)=>`<g transform="translate(-300 -154)" style="stroke-linejoin:round;stroke-linecap:round">${o.page}</g>`;

const [CONTI,PANEL,EYEFLOW,BALLOON,CAMANGLE,BG_]=(()=>{
  const ink="#223450",blue="#2563cb",red="#d43c46",gold="#ffca53",white="#fff",sky="#dff4ff";
  const many=(n,f)=>seq(n,f).join("");
  const style=(f,c,t)=>`style="fill:${f};stroke:${c};stroke-width:${t}"`;
  const box=(x,y,w,h,f,c=ink,t=3,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${style(f,c,t)}/>`;
  const dot=(x,y,r,f,c=ink,t=2,b=r)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${b}" ${style(f,c,t)}/>`;
  const path=(d,f="none",c=ink,t=3)=>`<path d="${d}" ${style(f,c,t)}/>`;
  const txt=(x,y,s,k=20,c=ink)=>`<text x="${x}" y="${y}" style="font-size:${k}px;fill:${c};stroke:none;text-anchor:middle;dominant-baseline:central;font-weight:800">${s}</text>`;
  const group=(x,y,k,s)=>`<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
  const arrow=(x,y,a,b,c=blue)=>`<g transform="translate(${x} ${y}) rotate(${Math.atan2(b-y,a-x)*180/Math.PI})">${path("M0 0H"+Math.hypot(a-x,b-y),"none",white,8)+group(Math.hypot(a-x,b-y),0,1,path("M-14 -8L0 0 -14 8Z",c,c))+path("M0 0H"+(Math.hypot(a-x,b-y)-9),"none",c,4)}</g>`;
  const star=(x,y,k=1,f=gold)=>group(x,y,k,path("M0 -23L7 -7 24 -5 11 7 15 23 0 15 -15 23 -11 7 -24 -5 -7 -7Z",f));
  function hero(x,y,k,cat=false,dir=1,tilt=0){
    const coat=cat?"#90ded4":"#ff866b";
    return group(x,y,k,`<g transform="scale(${dir} 1)">`+
      dot(0,67,42,"#aac3d2","none",0,7)+
      path("M-14 42L-22 62H-9L0 48 12 62H24L14 40",ink)+
      path("M-17 13Q-39 23 -35 35Q-31 40 -21 32L-24 47Q0 54 25 46L21 28Q36 24 38 10Q31 4 17 15Z",coat)+
      (cat?path("M18 42Q56 54 49 28Q44 18 40 32Q38 41 24 32",coat):star(0,35,.39))+
      (cat?path("M-32 -12L-30 -43 -12 -30Q0 -34 13 -30L32 -43 33 -12Q49 22 0 23Q-45 22 -32 -12Z",white):
      path("M-35 11Q-49 -38 -6 -39Q38 -44 36 14Z",ink)+dot(2,-3,32,"#ffe2c3",ink,2,27)+path("M-31 -6Q-35 -38 3 -34Q31 -33 35 -13L10 -23Q1 -9 -31 -6Z",ink)+star(-25,-23,.5))+
      dot(-9,tilt,3,ink)+dot(19,tilt,3,ink)+dot(-21,7,5,"#ffab97","none",0,3)+path("M1 7Q6 13 11 7")+
      (cat?path("M-24 2L-43 -2M-24 8L-42 12M28 3L44 -1M28 9L44 13"):"")+"</g>");
  }
  const skyLine=(w,h)=>box(0,0,w,h,sky,"none")+dot(w*.81,h*.23,Math.min(w,h)*.13,"#fff0bd","none")+
    many(9,i=>{const a=h*(.21+.08*(i*5%4));return box(i*w/9,h-a,w/9+1,a,i%2?"#aad2df":"#bedfe8","none")+box(i*w/9+5,h-a+5,w/20,4,white,"none")})+box(0,h*.87,w,h*.13,"#7dc5bd","none");
  const bubble=(x,y,s,to,ty,bad=false,r=47)=>path(`M${x-14} ${y+12}L${to} ${ty} ${x+14} ${y+12}`,white,bad?red:ink)+dot(x,y,r,white,bad?red:ink,3,24)+txt(x,y,s);
  // 칸은 안쪽 좌표로 그리고 마지막에 테두리를 씌워요.
  const frame=(x,y,w,h,s)=>`<svg x="${x}" y="${y}" width="${w}" height="${h}" overflow="hidden">${s+box(1.5,1.5,w-3,h-3,"none")}</svg>`;
  const mini=(w,h,i,stick=false,focus=false)=>skyLine(w,h)+
    (stick?group(w*.36,h*.5,h/140,dot(0,-17,18,white)+path(`M0 1V28L-20 46M0 28L18 46M-22 20L0 9 26 ${i?-14:23}`,"none",ink,5)):
    hero(w*.34,h*.52,Math.min(h/126,w/160),i%3===2,1,i%2?-3:0))+
    (i%3===1?hero(w*.77,h*.57,Math.min(h/165,w/220),true,-1):star(w*.74,h*.36,Math.min(w,h)/115,focus?red:gold));
  function grid(n,g=14,ratio=.5,mode=""){
    const cols=n<4?n:Math.ceil(n/2),rows=n<4?1:2,H=(280-g*(rows-1))/rows;
    let s="",prev;
    for(let i=0;i<n;i++){
      const j=Math.floor(i/cols),m=Math.min(cols,n-j*cols),a=i%cols,b=mode==="reverse"?m-1-a:a;
      const W=(560-g*(m-1))/m,w=m===2?2*W*(b?1-ratio:ratio):W;
      const x=20+(m===2&&b?2*W*ratio+g:b*(W+g)),y=20+j*(H+g);
      const idx=mode==="swap"?[1,0,2][i]:i;
      s+=frame(x,y,w,H,mini(w,H,idx,mode==="stick",false));
      if(mode==="notes") s+=box(x+6,y+7,w-12,32,white,ink,2,6)+txt(x+w/2,y+23,["별을 봐요","친구를 만나요","고양이가 봐요"][i],17);
      if(mode==="flow"||mode==="reverse"||mode==="clash"){
        const X=x+24,Y=y+23;
        if(prev){
          const [u,v]=prev,sign=Math.sign(X-u);
          s+=Y===v?arrow(u+sign*20,v,X-sign*22,Y):arrow(u,v+21,X,Y-21);
        }
        s+=dot(X,Y,16,blue,white)+txt(X,Y,i+1,18,white);
        prev=[X,Y];
      }
    }
    return s;
  }
  function split(n,low){
    const w=(560-(n-1)*12)/n;
    return many(n,i=>{
      const x=20+i*(w+12),bad=low&&i===0;
      return frame(x,20,w,280,mini(w,280,i)+bubble(Math.max(40,w*.36),bad?142:39,i?"앗!":"별!",w*.34,115,bad,36))+
        (i?arrow(x-33,272,x+21,272):"");
    });
  }
  function lesson(id,title,sub,key,rows){
    const steps=rows.map(([n,h,b,label,opt,answer,paint,r],i)=>{
      const slider=typeof opt[0]==="number",field="v"+i;
      const read=S=>S[field]??(slider?opt[2]:0);
      const out=v=>slider?v+opt[3]:opt[v];
      const check=id==="panel"&&i>=5;
      return {n,h,k:"직접 해보기",b:"<p>"+b+"</p>",r,
        legend:check||id==="conti"&&i===4||id==="balloon"&&i===3?SIM:EX,
        c:S=>{
          const v=read(S);
          return ctl((slider?range(label,field,v,opt[0],opt[1],1,out(v),out(opt[0]),out(opt[1])):picks(label,field,opt,v))+
            (check?picks("첫 말풍선","low",["위쪽","얼굴 앞"],S.low):""))+"<p>"+answer(v,S)+"</p>";
        },
        hud:S=>[[label,out(read(S)),0],...(check?[["읽기 어림",read(S)*2+"초",1],["말풍선",S.low?"얼굴 가림":"통과",1]]:[])],
        scene:S=>{
          const page=box(5,7,596,314,"#abb8cf",ink,2,10)+box(1,1,596,314,"#fffdf6",ink,3,10)+paint(read(S),S);
          return {B:[part("toon2Page","page",0,0,{page})],V:[[-174,174,168],[174,-174,-168]]};
        }};
    });
    return {id,title,sub,key,legend:EX,init:()=>({step:0,part:0,low:0}),goals:[0,3,6].map(i=>[rows[i][1],i]),hud:S=>steps[S.step].hud(S),steps};
  }
  const conti=lesson("conti","콘티 그리기","별이가 별을 찾는 순간을 종이에 옮겨요.","콘티 섬네일 막대 인물 컷 수",[
    ["그림 지도","먼저 이야기 길을 그려요","여행 전에 지도를 펼치듯, 만화를 그리기 전에 <b>콘티</b>로 그림과 대사의 자리를 잡아요. 별이를 만난 고양이는 뭘 봤을까요?","보여 줄 범위",["첫 컷","끝까지"],v=>v?"마지막에 고양이도 별을 봐요.":"별이만 보여서 고양이의 반응은 아직 몰라요.",v=>grid(v?3:1)],
    ["작게 보기","손바닥에 한 쪽을 담아요","우표처럼 작게 그린 밑그림을 <b>섬네일</b>이라고 해요. 크기를 줄여도 인물과 별이 구별되는지 살펴보세요.","원고 크기",[30,100,60,"%"],v=>v<50?"표정보다 칸의 덩어리가 먼저 보여요.":"별이의 눈과 손까지 살펴볼 수 있어요.",v=>group(300-3*v,160-1.6*v,v/100,grid(4))],
    ["막대 인물","손이 가는 쪽을 남겨요","뼈대만 있는 인형처럼 머리는 동그라미로, 팔다리는 선으로 그려요. 손을 내렸다가 들어 올리는 동작을 찾아보세요.","그리는 법",["막대","옷까지"],v=>v?"옷의 별무늬까지 그리려면 손이 더 가요.":"두 번째 칸에서 팔이 올라가요. 선 몇 개만 바꾸면 돼요.",v=>grid(2,14,.5,v?"":"stick")],
    ["한 쪽의 일","한 장소에서 한 가지를 보여 줘요","사진첩 한 쪽에 소풍 사진을 모으듯, 이번 쪽은 한 <b>장면</b>에 집중해요. 다음 쪽에서 주인공을 바꿔 보세요.","펼친 쪽",["별이의 발견","고양이의 발견"],v=>v?"고양이가 별을 보는 순간을 크게 잡았어요.":"별을 먼저 발견한 건 별이예요.",v=>frame(20,20,560,280,mini(560,280,2*v)),"한 장면이 여러 쪽에 걸쳐도 돼요. 여기서는 쪽마다 중심 사건을 하나씩 정하는 연습이에요."],
    ["컷 수","필요한 칸을 미리 세요","그림 한 칸을 <b>컷</b>이라고 해요. 세 쪽에 같은 수만큼 넣는다면 밑그림이 몇 장 필요할까요? 그림은 한 쪽 분량이에요.","한 쪽",[2,6,4,"컷"],v=>v+"컷 × 3쪽으로 밑그림은 <b>"+v*3+"장</b>이에요.",v=>grid(v)],
    ["순서 고치기","연필일 때 자리를 바꿔요","메모지를 옮기듯 앞의 두 컷을 바꿔 보세요. 별을 먼저 보여 줄지, 두 친구를 먼저 소개할지 정해요.","첫 컷",["별과 별이","두 친구"],v=>v?"둘이 만난 뒤 무엇을 봤는지 드러나요.":"별이 왜 중요한지 궁금해질 수 있어요.",v=>grid(3,14,.5,v?"swap":"")],
    ["건네기","처음 보는 사람에게 읽혀요","길 안내판처럼 각 컷에 짧은 행동 메모를 달아요. 함께 그릴 친구가 누가 무엇을 보는지 알아볼 수 있을까요?","행동 메모",["빼기","달기"],v=>v?"마지막 컷에서 누가 보는지 글로도 알 수 있어요.":"그림만 보고 친구에게 순서를 말해 달라고 해요.",v=>grid(3,14,.5,v?"notes":"")]
  ]);
  const panel=lesson("panel","컷 나누기","같은 종이에서 빠른 순간과 긴 쉼을 만들어요.","칸 선 여백 컷 크기 읽기 시간",[
    ["칸 선","그림 사이에 숨 쉴 곳을 둬요","창틀이 풍경을 나누듯 <b>칸 선</b>이 컷의 경계를 정해요. 칸 선 사이에 남는 빈 곳이 여백이에요.","칸 사이",[0,32,12,"칸눈"],v=>v?"흰 틈이 생겨 옆 그림과 구별돼요.":"두 테두리가 붙어 굵은 선처럼 보여요.",v=>grid(4,v),"칸눈은 이 그림에서만 쓰는 길이 단위예요."],
    ["큰 컷","중요한 순간에 넓은 칸을 줘요","무대 가운데에 자리를 내주듯 강조할 순간에 종이를 더 써 보세요. 두 칸의 높이는 그대로예요.","왼쪽 폭",[25,75,60,"%"],v=>"틈을 뺀 폭에서 오른쪽 몫은 "+(100-v)+"%예요. "+(v===50?"두 폭이 같아요.":v>50?"별이의 발견이 커져요.":"만나는 장면이 커져요."),v=>grid(2,14,v/100)],
    ["컷 모양","짧은 박자로 잘라 봐요","북을 잘게 두드리듯 좁은 칸을 이어 보세요. 별을 발견하는 한순간과 연달아 이어지는 반응을 비교해요.","박자",["한 번 크게","세 번 잘게"],v=>v?"세로로 긴 칸에서 다음 칸으로 빨리 눈을 옮겨 보세요.":"가로로 긴 칸에 주변 풍경까지 들어와요.",v=>grid(v?3:1),"좁은 칸에도 글이 많으면 오래 머물 수 있어요."],
    ["틈과 시간","보이지 않는 시간을 상상해요","쉼표를 찍듯 두 그림 사이를 띄워요. 별이가 별을 본 뒤 고양이가 올 때까지 얼마나 기다렸을까요?","빈틈",["좁게","넓게"],v=>v?"넓은 틈에 기다리는 시간을 떠올려 보세요.":"두 일이 바로 이어지는 느낌을 줄 수 있어요.",v=>grid(2,v?112:8),"여백의 폭을 초로 바꾸는 정해진 공식은 없어요."],
    ["선 넘기","별이 칸 밖으로 튀어나와요","액자 밖으로 공이 날아오듯 물체 일부를 칸 선 위에 그려요. 옆 칸의 중요한 그림은 남겨 두세요.","별 위치",["칸 안","경계 위"],v=>v?"별 끝이 틈을 건너 옆 칸에 닿아요.":"테두리가 끊기지 않아요.",v=>grid(2,32)+star(v?286:230,166,2)],
    ["쪽 나누기","칸을 늘리고 자리를 점검해요","한 줄 폭을 560칸눈으로 잡고 틈마다 12칸눈을 빼요. 화살표를 따라가며 첫 말풍선이 얼굴을 가리는지도 살펴보세요.","한 쪽",[2,5,3,"컷"],(v,S)=>"한 컷 폭은 "+num1((560-12*(v-1))/v)+"칸눈이에요. "+(S.low?"풍선을 올려 눈을 보여 주세요.":"첫 얼굴이 보여요."),(v,S)=>split(v,S.low)],
    ["읽는 시간","한 쪽에 몇 초를 쓸까요?","초시계로 재기 전에 어림해요. 그림을 보는 데 1초, 짧은 말 하나에 1초로 잡고 컷마다 한마디씩 넣었어요.","한 쪽",[2,5,4,"컷"],v=>"그림 "+v+"초와 말 "+v+"초를 더하면 <b>"+2*v+"초</b>예요.",(v,S)=>split(v,S.low),"연습용 가정이에요. 실제로는 친구가 한 쪽을 읽는 시간을 재고 어림값과 견줘 보세요."]
  ]);
  const eye=lesson("eyeflow","눈이 가는 길","독자가 다음 칸을 찾도록 길을 내요.","시선 방향 전환 쪽 넘김",[
    ["가로 방향","첫 칸을 어느 쪽에 둘까요?","길에 화살표를 그리듯 <b>시선</b>이 갈 순서를 표시했어요. 첫 줄을 다 읽고 다음 줄의 시작으로 가요.","출발",["왼쪽","오른쪽"],v=>v?"오른쪽 위에서 왼쪽으로 읽고 오른쪽 아래로 가요.":"왼쪽 위에서 오른쪽으로 읽고 왼쪽 아래로 가요.",v=>grid(4,16,.5,v?"reverse":"flow")],
    ["세로 방향","한 줄로 내려가요","계단을 내려가듯 한 칸씩 아래로 읽어요. 옆으로 갈 필요가 없도록 한 줄에 한 컷만 둬요.","세로 칸",[2,4,3,"컷"],v=>"맨 아래가 "+v+"번째 컷이에요.",v=>many(v,i=>frame(20,20+i*288/v,560,288/v-8,mini(560,288/v-8,i))+(i?arrow(85,i*288/v-8,85,i*288/v+30):""))],
    ["눈길 끌기","다른 색 하나를 심어요","같은 옷 사이에서 빨간 모자가 눈에 띄듯 주변과 색 차이가 큰 곳으로 눈이 갈 수 있어요.","빨간 별",["왼쪽","가운데","오른쪽"],v=>["첫","두 번째","마지막"][v]+" 칸에 단서를 뒀어요. 처음 눈이 간 곳과 같나요?",v=>many(3,i=>frame(20+i*190,20,180,280,skyLine(180,280)+hero(90,171,1.3)+star(90,65,1.6,i===v?red:gold)))],
    ["시선과 선","눈동자가 가리키는 곳을 봐요","손가락으로 가리키듯 얼굴 방향과 선이 눈길을 이끌어요. 별이가 쳐다보는 쪽 끝을 따라가세요.","보는 쪽",["별","고양이"],v=>v?"오른쪽 친구와 눈이 마주쳐요.":"왼쪽의 별이 다음 단서예요.",v=>frame(20,20,560,280,skyLine(560,280)+star(75,115,2)+hero(280,115,2,false,v?1:-1)+hero(472,115,1.6,true,-1)+arrow(v?357:203,115,v?406:132,115))],
    ["장면 연결","같은 자리에 단서를 남겨요","이어달리기에서 바통을 넘기듯, 시간이 달라져도 같은 물체로 두 컷을 이을 수 있어요.","밤의 별",["자리 유지","자리 이동"],v=>v?"별을 다시 찾으려면 눈을 위로 옮겨야 해요.":"별의 높이가 같아서 옆으로 따라가기 쉬워요.",v=>many(2,i=>frame(20+288*i,20,272,280,box(0,0,272,280,i?ink:sky)+star(136,i&&v?50:150,2)+txt(136,244,i?"밤":"낮",20,i?white:ink)))],
    ["길 고치기","서로 꼬인 길을 펴요","왼쪽부터 한 줄씩 읽는 만화예요. 번호가 가리키는 사건 순서를 따라간 뒤 둘째와 셋째 칸을 바꿔 보세요.","사건 배치",["대각선","줄 맞추기"],v=>v?"윗줄을 마친 뒤 아래로 한 번 내려가요.":"아래로 갔다가 위로 돌아와야 해요.",v=>{
      const order=v?[0,1,2,3]:[0,3,1,2],pt=i=>[60+288*(i%2),52+148*Math.floor(i/2)];
      return many(4,i=>{const [x,y]=pt(order[i]);return frame(x-40,y-32,272,132,mini(272,132,i))})+
        many(3,i=>{
          const [x,y]=pt(order[i]),[u,w]=pt(order[i+1]),f=22/Math.hypot(u-x,w-y);
          return arrow(x+(u-x)*f,y+(w-y)*f,u+(x-u)*f,w+(y-w)*f,v?blue:red);
        })+many(4,i=>dot(...pt(order[i]),18,ink)+txt(...pt(order[i]),i+1,20,white));
    }],
    ["쪽 넘김","답을 한 쪽 뒤에 숨겨요","선물 상자를 열기 직전에 멈추듯 마지막 컷에 궁금증을 남겨요. 별이가 부른 친구는 누구일까요?","원고",["넘기기 전","다음 쪽"],v=>v?"구름 고양이가 대답하면서 궁금증이 풀려요.":"화면 밖 상대를 상상할 틈이 있어요.",v=>frame(20,20,560,280,skyLine(560,280)+hero(v?380:165,135,2,!!v,v?-1:1)+bubble(275,55,v?"나야!":"누구야?",v?343:210,120,false,65))]
  ]);
  const duo=(s,flip=0)=>frame(20,20,560,280,skyLine(560,280)+hero(135,157,1.65,!!flip)+hero(425,157,1.65,!flip,-1)+s);
  const phrase="구름다리건너서만나자";
  const balloon=lesson("balloon","말풍선 자리","대사가 누구 목소리인지 그림으로 알려 줘요.","말풍선 꼬리 줄 수 번역 생각풍선",[
    ["말의 주인","꼬리 끝을 따라가요","길 안내 화살표처럼 <b>말풍선</b> 꼬리가 말하는 사람을 가리켜요. 별이의 말을 얼굴 가까이 옮겨 보세요.","풍선 위치",["친구 쪽","별이 쪽"],v=>v?"꼬리가 짧아도 별이의 말인 줄 알겠어요.":"긴 꼬리가 화면 가운데를 가로질러요.",v=>duo(bubble(v?142:418,47,"가자!",156,124))],
    ["대화 순서","묻는 말부터 읽히게 해요","계단의 첫 단처럼 첫마디를 먼저 보이는 자리에 둬요. 위에서 아래로 읽는 대화예요.","위쪽 말",["대답","질문"],v=>v?"질문 다음에 대답이 이어져요.":"‘응!’이 먼저 보여서 무슨 말에 답했는지 헷갈려요.",v=>duo(bubble(204,v?35:91,"갈래?",161,132)+bubble(354,v?91:35,"응!",400,132))],
    ["목소리","테두리에 목소리를 실어요","잔잔한 물결과 뾰족한 파도처럼 같은 말도 <b>말풍선 모양</b>에 따라 다르게 들려요.","외침",["차분하게","다급하게"],v=>v?"뾰족한 끝이 큰 소리를 떠올리게 해요.":"둥근 선은 일상적인 대화에 잘 어울려요.",v=>duo(v?path("M170 122L192 72 162 65 190 48 171 17 219 25 247 6 263 26 313 15 304 42 331 66 289 71 280 97 249 77 217 94 214 72Z",white)+txt(248,52,"잠깐!",26):bubble(247,51,"잠깐!",170,122,false,70))],
    ["줄 계산","글자를 키우면 몇 줄일까요?","공책 한 줄에 들어갈 글자를 세듯 안쪽 폭 180을 글자 한 칸의 폭으로 나눠요. 한글 열 자를 같은 폭으로 놓아요.","글자 폭",[18,36,24,"점"],v=>{
      const n=Math.floor(180/v);return "한 줄에 "+n+"자씩 넣으면 마지막 줄까지 <b>"+Math.ceil(phrase.length/n)+"줄</b>이에요.";
    },v=>{
      const n=Math.floor(180/v),m=Math.ceil(phrase.length/n);
      return duo(path("M210 83L175 143 252 90",white)+box(188,13,216,m*(v+5)+24,white,ink,3,20)+many(m,i=>txt(296,26+(i+.5)*(v+5),phrase.slice(n*i,n*(i+1)),v)));
    },"실제 글꼴과 띄어쓰기에 따라 줄이 바뀌어요. 여기서는 칸 수만 계산해요."],
    ["표정 지키기","눈과 입을 비워 둬요","무대 앞의 큰 팻말처럼 말풍선이 표정을 숨길 수도 있어요. 별이의 두 눈이 보이게 옮겨 보세요.","높이",["눈앞","머리 위"],v=>v?"두 눈과 입이 보여요.":"말은 읽혀도 표정을 놓쳐요.",v=>duo(bubble(135,v?41:157,"정말?",176,133,!v,72))],
    ["속말과 소리","속마음과 발소리를 구별해요","혼자 떠올린 말에는 작은 방울을 이어 <b>생각풍선</b>을 만들어요. 발소리는 발 옆에 바로 적어 보세요.","들리는 것",["속마음","발소리"],v=>v?"발 가까운 글자가 소리의 출처를 알려 줘요.":"작은 방울을 따라가면 생각하는 별이가 보여요.",v=>duo(v?txt(238,246,"타닥",33,red):dot(226,40,81,white,ink,3,30)+txt(226,40,"갈까?")+dot(186,81,9,white)+dot(174,99,5,white))],
    ["번역 여유","길어진 말도 담아 봐요","여행 가방에 빈자리를 남기듯 번역할 때를 생각해 풍선 주위를 비워요. 여기선 긴 한국어로 대신해요.","말 길이",["짧게","길게","풍선 확장"],v=>["짧은 말은 안에 들어가요.","양끝 글자가 선 밖으로 나가요.","풍선을 옆으로 늘려 원래 글자 크기를 지켰어요."][v],v=>duo(bubble(254,47,v?"구름다리에서 만나!":"만나!",163,126,v===1,v===2?128:53))]
  ]);
  function shot(k,level=0,cat=false){
    const y=135-level*49;
    return frame(20,20,560,280,box(0,0,560,280,sky)+
      path(`M0 ${y}H560V280H0Z`,"#9ad8c9","none")+
      many(7,i=>path(`M280 ${y}L${i*150-170} 280`,"none","#71b4b4",2))+
      dot(280,Math.min(270,120+65*k),46*k,"#589ba7","none",0,10)+
      group(280,120+level*24,1,`<g transform="scale(1 ${1-Math.abs(level)*.13})">${hero(0,0,k,cat,cat?-1:1,level*6)}</g>`)+
      (level===1?dot(280,144-25*k,k*19,cat?white:ink,"none",0,k*6):""));
  }
  const cam=lesson("camangle","카메라 앵글","같은 두 친구를 다른 자리에서 바라봐요.","거리 시점 축 어안 망원 대화 앵글",[
    ["거리","화면에 얼마큼 담을까요?","창문에 가까이 다가가듯 인물을 크게 담아 봐요. 멀리서 본 모습과 얼굴이 꽉 찬 <b>클로즈업</b>을 견줘요.","거리",["멀리","중간","가까이"],v=>["주변과 발끝이 함께 보여요.","손짓과 표정을 같이 읽어요.","눈과 입의 작은 변화에 집중해요."][v],v=>shot([.88,1.95,4][v])],
    ["위와 아래","보는 높이를 옮겨요","계단 위에서 내려다보는 <b>하이 앵글</b>과 아래에서 올려다보는 <b>로 앵글</b>을 비교해요.","카메라",["위","아래"],v=>v?"머리 뒤로 하늘이 더 보여요.":"발밑의 바닥이 넓게 보여요.",v=>shot(1.85,1-v*2)],
    ["눈높이","고양이와 눈을 맞춰요","작은 친구 앞에 쪼그려 앉듯 눈높이를 맞춰요. 같은 표정인데도 거리감이 달라지는지 느껴 보세요.","내 자리",["서서","눈 맞춰"],v=>v?"정면에서 말을 듣는 느낌을 줄 수 있어요.":"위에서 보면 친구가 작고 약해 보일 수도 있어요.",v=>shot(1.7,1-v,true)],
    ["대화의 축","두 친구 사이에 선을 그어요","운동장 중앙선처럼 두 친구를 잇는 가상의 선이 <b>축</b>이에요. 왼쪽 지도에서 두 번째 카메라를 옮겨 오른쪽 결과를 보세요.","첫 촬영과",["반대편","같은 편"],v=>v?"처음처럼 별이가 화면 왼쪽에 남아요.":"선을 건너면 별이가 오른쪽으로 바뀌어요.",v=>{
      const camera=(x,y,n)=>box(x-23,y-15,46,30,ink,ink,2,5)+dot(x,y,11,white)+txt(x,y,n,16);
      return path("M25 156H266","none",red,4)+hero(72,139,.86)+hero(220,139,.86,true,-1)+camera(77,260,1)+camera(205,v?260:55,2)+
        arrow(205,v?239:76,161,v?185:129)+frame(281,20,300,280,skyLine(300,280)+hero(75,135,1.32,!v)+hero(225,135,1.32,!!v,-1)+txt(150,34,"두 번째 화면"));
    }],
    ["렌즈 느낌","배경 선과 크기를 살펴요","거울 놀이처럼 가장자리가 휘는 <b>어안</b> 느낌과, 멀리 물러나 망원으로 당겨 본 느낌을 그림으로 흉내 내요.","느낌",["어안","망원"],v=>v?"먼 고양이도 상대적으로 크게 담았어요.":"바깥 기둥이 활처럼 휘어 보여요.",v=>frame(20,20,560,280,skyLine(560,280)+many(6,i=>path(`M${52+i*91} 0q${v?0:(i-2.5)*30} 140 0 280`,"none","#7b9bb6",7))+hero(402,129,v?1.54:.6,true,-1)+hero(178,134,2)),"렌즈가 빛을 모으는 원리는 카메라와 렌즈(optics) 앱에서 살펴봐요."],
    ["대화 촬영","말과 반응을 번갈아 담아요","탁구공이 오가듯 말하는 쪽과 듣는 쪽을 번갈아 보여 줘요. 두 얼굴이 서로를 향하는지 확인해요.","주인공",["말하는 별이","듣는 친구"],v=>v?"왼쪽을 보는 고양이의 반응이 중심이에요.":"별이가 화면 밖 오른쪽을 향해 말해요.",v=>frame(20,20,560,280,skyLine(560,280)+hero(v?340:220,132,2.6,!!v,v?-1:1)+dot(v?0:560,260,120,ink))],
    ["다시 찍기","별이의 등장을 다시 그려요","연극의 같은 대사를 다르게 읽듯 같은 순간을 바꿔 그려요. 별이가 씩씩하게 등장하는 장면에는 어느 쪽을 쓰고 싶나요?","구도",["위에서 멀리","아래서 가까이"],v=>v?"화면을 크게 채워 힘을 줄 수 있어요.":"넓은 바닥에 혼자 선 모습이 보여요.",v=>shot(v?2.4:1,v?-1:1)]
  ]);
  function street(y,x=280,detail=2,night=false,show=false,drag=false){
    let s=box(0,0,560,280,night?"#334366":sky)+dot(457,44,24,night?white:gold,"none")+
      box(0,y,560,280-y,night?"#53628a":"#a3d6bc","none")+
      path(`M${x} ${y}L514 280H46Z`,"#ffebcc","none");
    for(const edge of [0,560]){
      const X=t=>x+(edge-x)*t;
      if(detail) for(const t of [.16,.31,.57,1]){
        const l=t*.6,a=X(l),b=X(t),top=y-160*t,base=y+(280-y)*.79*t;
        s+=path(`M${a} ${y-160*l}L${b} ${top}V${base}L${a} ${y+(280-y)*.79*l}Z`,night?"#50618a":edge?"#f6b499":"#9ac0e5",ink,2);
        if(detail===2) for(const k of [.68,.84]){
          const A=X(t*k),B=X(t*(k+.1));
          s+=path(`M${A} ${y-93*t*k}L${B} ${y-93*t*(k+.1)}V${y-24*t*(k+.1)}L${A} ${y-24*t*k}Z`,night?gold:white,ink,1.5);
        }
      }
    }
    if(show) s+=path(`M46 280L${x} ${y} 514 280M0 0L${x} ${y} 560 0`,"none",blue,2)+
      `<g ${drag?`data-toon-horizon="${drag}" style="cursor:${drag==="horizontal"?"ew":"ns"}-resize;touch-action:none;pointer-events:all"`:""}>`+
      path(`M0 ${y}H560`,"none",red,3)+dot(x,y,10,white,red,4)+box(0,y-14,560,28,"transparent","none")+"</g>";
    return s;
  }
  // 그림에서 끌 때도 오른쪽 입력과 같은 경로로 갱신해요.
  document.addEventListener("pointerdown",e=>{
    const lineGroup=e.target.closest?.("[data-toon-horizon]");
    if(!lineGroup||e.button!==0)return;
    const horizontal=lineGroup.dataset.toonHorizon==="horizontal";
    const input=document.querySelector(horizontal?"#r_v1":"#r_v0");
    if(!input)return;
    const inv=lineGroup.getScreenCTM().inverse(),pid=e.pointerId;
    e.stopPropagation();
    const move=ev=>{
      if(pid!==ev.pointerId||!input.isConnected)return;
      input.value=Math.round(new DOMPoint(ev.clientX,ev.clientY).matrixTransform(inv)[horizontal?"x":"y"]);
      input.dispatchEvent(new Event("input",{bubbles:true}));
    };
    const end=ev=>{
      if(pid!==ev.pointerId)return;
      document.removeEventListener("pointermove",move);
      document.removeEventListener("pointerup",end);
      document.removeEventListener("pointercancel",end);
    };
    document.addEventListener("pointermove",move);
    document.addEventListener("pointerup",end);
    document.addEventListener("pointercancel",end);
  },true);
  function corner(x,detail){
    const y=133;
    let s=box(0,0,560,280,sky)+box(0,y,560,147,"#a4d5bb","none");
    for(const edge of [18,542]){
      const X=t=>x+(edge-x)*t,Y=(a,t)=>a+(y-a)*t;
      const face=(t,u,a,b,f)=>path(`M${X(t)} ${Y(a,t)}L${X(u)} ${Y(a,u)}V${Y(b,u)}L${X(t)} ${Y(b,t)}Z`,f);
      s+=path(`M${x} 22L${edge} ${y} ${x} 260`,"none",blue,2)+face(0,.61,22,260,edge===18?"#ffda98":"#eba482");
      if(detail)s+=face(.08,.24,65,127,white)+face(.3,.47,65,127,white)+face(.12,.32,157,260,ink);
      s+=dot(edge,y,8,red);
    }
    return s;
  }
  const full=s=>frame(20,20,560,280,s);
  const bg=lesson("background","배경과 원근","골목길 끝에서 만나는 선을 찾아요.","눈높이선 소실점 한 점 두 점 원근 배경 저작권",[
    ["눈높이선","빨간 선을 위아래로 끌어요","눈앞에 긴 실을 수평으로 팽팽하게 당긴다고 상상해요. 그 높이가 그림의 <b>눈높이선</b>이에요. 그림에서 빨간 선을 끌어 보세요.","위에서 거리",[65,215,138,"칸눈"],v=>"선 아래에 길이 "+(280-v)+"칸눈만큼 보여요. 선을 올리면 더 넓어져요.",v=>full(street(v,280,2,false,true,true)),"칸눈은 그림 속 길이를 세는 연습용 단위예요."],
    ["한 점 원근","길을 한 점으로 이끌어요","곧은 길 양쪽이 멀리서 만나는 듯한 자리가 <b>소실점</b>이에요. 빨간 선의 동그라미를 좌우로 끌어 길 끝을 옮겨 보세요.","왼쪽에서 거리",[130,430,280,"칸눈"],v=>"길 끝이 화면 "+(v===280?"가운데":v<280?"왼쪽":"오른쪽")+"에 있어요. 빨간 선 위에 남아 있어요.",v=>full(street(134,v,2,false,true,"horizontal"))],
    ["두 점 원근","모퉁이에서 양쪽 벽을 봐요","책을 세워 펼친 것처럼 건물의 두 벽이 보여요. <b>두 점 원근</b>에서는 벽마다 가로 모서리가 향하는 점이 달라요.","앞 모서리",[180,380,280,"칸눈"],v=>v===280?"두 벽의 폭이 같아요.":"화면에서 "+(v<280?"오른쪽":"왼쪽")+" 벽이 넓어졌어요.",v=>full(corner(v,false))],
    ["건물 상자","상자에 문과 창을 달아요","선물 상자를 세우듯 큰 덩어리부터 잡아요. 각 벽에 창을 붙일 때 위아래 선도 그 벽의 소실점으로 향하게 해요.","건물",["큰 상자","창과 문"],v=>v?"멀어지는 쪽의 창 높이가 줄었어요.":"앞 모서리와 두 벽의 기울기부터 확인해요.",v=>full(corner(248,v))],
    ["배경의 양","어디인지 알려 줄 만큼 그려요","무대에 소품을 하나씩 올리듯 골목에 건물과 창을 더해요. 별이의 표정을 볼 때도 창문까지 필요할까요?","자세한 정도",["길만","건물","창까지"],v=>["인물과 길에 눈이 가요.","건물 사이 골목임을 알 수 있어요.","첫 장면에서 장소를 소개하기 좋아요."][v],v=>full(street(128,280,v)+hero(242,171,1.5))],
    ["사진 참고","내가 찍은 골목을 관찰해요","스케치북 옆에 사진을 놓듯, 직접 찍었다고 가정한 골목 그림에서 길의 방향을 찾아요. 다른 사람의 사진은 사용 조건부터 살펴요.","참고 방법",["풍경 관찰","선 찾기"],v=>v?"길 양쪽을 따라가면 같은 높이에서 만나요.":"먼저 건물과 길의 큰 모양을 봐요.",v=>full(street(114,342,2,false,v)+box(12,12,94,32,white,ink,2,6)+txt(59,28,"예시 그림",16)),"남의 사진을 그대로 옮겨 쓸 때는 허락이나 이용 조건을 확인하고 필요한 출처를 남겨요."],
    ["다시 쓰기","같은 골목에 밤이 와요","무대 장치를 두고 조명만 바꾸듯 골목의 선을 다시 써요. 같은 자리에서 바라볼 때 건물과 길의 위치는 그대로예요.","시간",["낮","밤"],v=>v?"창에 불을 켜고 하늘을 어둡게 했어요.":"밝은 하늘과 벽의 색을 기억해 두세요.",v=>full(street(126,224,2,v)+hero(326,188,1.12,true,-1))]
  ]);
  return [conti,panel,eye,balloon,cam,bg];
})();
