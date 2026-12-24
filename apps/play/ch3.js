"use strict";

// 숫자 패, 전등 스위치와 미로의 한 칸
SIZE.play3Key=[84,84,14];
ART.play3Key=(w,d,h,o)=>{
  const a=w/2,b=d/2,m=mat(o,"white"), ink="#20314b";
  let s=cube(0,0,0,w,d,h,m);
  if(o.lamp!=null){
    s+=cyl(a,b,h,a*.78,6,MAT.navy)+cyl(a,b,h+6,a*.66,6,o.lamp?MAT.sun:MAT.steel);
    s+=disc(a,b,h+12,a*.53,o.lamp?"#fff5ad":"#53637b",NOL);
    return s+word(o.text,"S",a,b,h+13,w*.23,o.lamp?ink:"#fff");
  }
  if(o.walls){
    const corners=[[0,0],[w,0],[w,d],[0,d]];
    corners.forEach(([x,y],i)=>{
      if(o.walls[i]) s+=cube(Math.min(x,w-5),Math.min(y,d-5),h,i%2?5:w,i%2?d:5,o.high?34:10,MAT.navy);
    });
    if(o.man) return s+cyl(a,b,h,a*.46,7,MAT.sun)+cyl(a,b,h+7,a*.29,17,MAT.sun);
  }
  return s+(o.text?word(o.text,"S",a,b,h+1,w*(o.walls ? .25 : .4),ink):"");
};
SIZE.play3Inlay=[320,320,12];
ART.play3Inlay=(w,d,h,o)=>cube(0,0,0,w,d,h,MAT.navy)+o.shapes.map(([color,points])=>
  pg(points.map(([u,v])=>[w*(.5+u),d*(.5+v),h+1]),MAT[color][0])).join("");

{
  const l=KEEP["cube"], turns=["R","U","R′","U′"], prefix=["RURU"];
  function model(S){
    const q=l.init(), seqs=[["R","RR","RRR","RRRR"],["RU","UR"],prefix];
    const path=seqs[S.step-5][S.choice||0];
    for(const t of path) l.acts["move"+"RU".indexOf(t)](q);
    for(const i of S.moves||[]) l.acts["move"+i](q);
    return q;
  }
  const spot=S=>model(S).cube[7].p.map((v,i)=>[["왼쪽","오른쪽"],["뒤","앞"],["아래","위"]][i][+(v>0)]).join(" · ");
  const scene=S=>{
    const q=model(S), g=l.steps[0].scene({...q,gap:S.step===7?0:22});
    for(const b of g.B){
      if(S.step!==7&&b.id==="piece7") b.tone="bad";
      if(S.step<7&&b.id.startsWith("sticker")&&b.h===4) b.hit=["word",(S.choice+1)%(S.step===5?4:2)];
    }
    return g;
  };
  const hud=S=>[["추적 조각",spot(S),1]];
  const state=S=>({...S,choice:S.word});
  const step=(n,h,b,opts,explain)=>({n,h,k:"직접 해보기",b:"<p>"+b+"</p>",
    c:S=>ctl(picks("돌리는 순서","word",opts,state(S).choice))+"<p>"+explain(state(S))+"</p>",
    hud:S=>hud(state(S)),scene:S=>scene(state(S))});
  const solved=q=>q.cube.every(c=>c.faces.every(f=>f.n[f.color%3]===(f.color<3?1:-1)));
  more(l,{goals:[["한 조각 따라가기",0],["섞은 기록으로 풀기",2]],
    acts:{...Object.fromEntries(turns.map((_,i)=>["undo"+i,S=>{S.moves=[...(S.moves||[]),i];}])),again:S=>{S.moves=0;}},
    steps:[
      step("자리 추적","빨간 조각을 따라가요","층을 벌려 놓았어요. 처음 오른쪽 앞 위에 있던 <b>꼭짓점 조각</b>의 몸통만 빨갛게 칠했어요. R을 한 번씩 늘려 보세요.",["R","R R","R R R","R 네 번"],S=>"지금은 "+spot(S)+"예요. 오른쪽 면 안에서 네 자리를 돌아요."),
      step("순서 바꾸기","두 면이 한 조각을 함께 써요","문 두 개가 한 경첩을 쓰는 것처럼 오른쪽 면과 윗면에 함께 걸친 조각이 있어요. 먼저 돌린 면이 다음에 움직일 네 조각을 바꿔요.",["R U","U R"],S=>"빨간 조각은 "+spot(S)+"에 있어요. 순서를 바꾸고 자리를 견줘 보세요."),
      {n:"기록 풀기",k:"직접 해보기",h:"마지막 수부터 거꾸로 풀어요",
       b:"<p>완성한 판을 <b>R U R U</b>로 섞었어요. 마지막 글자부터 읽으며 방향을 뒤집으세요. 두 번씩 짝지으면 기억하기 쉬워요.</p>",
       c:S=>ctl(turns.map((t,i)=>act("undo"+i,t)).join("")+act("again","다시",1))+"<p>"+(solved(model(state(S)))?"여덟 조각의 자리와 방향을 다 맞췄어요!":"내 기록 · "+((S.moves||[]).slice(-8).map(i=>turns[i]).join(" ")||"첫 수는 U′예요."))+"</p>",
       scene:S=>scene(state(S)),hud:S=>[["내 회전",(S.moves||[]).length],["완성",solved(model(state(S)))?"성공":"도전 중",1]]}
    ]});
}

const [SLIDE,LIGHTSOUT,SYMMETRY,TILING_,MAZE_]=(()=>{
  const sum=a=>a.reduce((x,y)=>x+y,0), reset=act("reset","다시",1);
  function lesson(id,title,sub,key,start,change,acts,hud,scene,rows){
    const enter=S=>Object.assign(S,start(S.step));
    return {id,title,sub,key,legend:SIM,init:()=>({step:0,...start(0)}),enter,changed:change,acts:{reset:enter,...acts},hud,
      goals:rows.map(([n],i)=>[n,i]),
      steps:rows.map(([n,h,b,control,answer,r])=>({n,h,k:"직접 해보기",b:"<p>"+b+"</p>",r,scene,
        c:S=>ctl(control(S))+"<p>"+(typeof answer==="function"?answer(S):answer)+"</p>"}))};
  }
  const choose=(label,opts)=>S=>picks(label,"mode",opts,S.mode);
  const slider=(label,max,lo,hi)=>S=>range(label,"mode",S.mode,0,max,1,S.mode,lo,hi);
  const key=(id,x,y,size,o)=>part("play3Key",id,x,y,{w:size,d:size,...o});
  const grid=(i,n)=>[i%n,Math.floor(i/n)];
  function neighbors(i,n){
    const [x,y]=grid(i,n);
    return [y?i-n:-1,x<n-1?i+1:-1,y<n-1?i+n:-1,x?i-1:-1];
  }

  const slide=(()=>{
    const goal="123456780", boards=["123406758","123456078","312456780","123456870","413205786","123746058","123405786"];
    const swap=(a,i,j)=>{const b=[...a]; [b[i],b[j]]=[b[j],b[i]]; return b.join("");};
    const near=a=>neighbors(a.indexOf("0"),3).filter(i=>i>=0);
    const inv=a=>sum([...a].map((t,i)=>[...a.slice(i+1)].filter(v=>v!=="0"&&v<t).length));
    //  목표에서 가까운 판부터 한 겹씩 저장해 다음 수를 찾아요.
    const dist=new Map([[goal,0]]), queue=[goal];
    let head=0;
    function depth(a){
      if(inv(a)%2) return -1;
      while(!dist.has(a)&&head<queue.length){
        const b=queue[head++], d=dist.get(b)+1;
        for(const j of near(b)){
          const c=swap(b,b.indexOf("0"),j);
          if(!dist.has(c)){dist.set(c,d); queue.push(c);}
        }
      }
      return dist.get(a);
    }
    function move(S,i){
      if(!near(S.a).includes(i)){S.note="빈칸에 변이 닿은 패를 골라요.";return;}
      S.a=swap(S.a,i,S.a.indexOf("0")); S.moves++; S.note="";
    }
    const hint=S=>{
      const d=depth(S.a);
      if(d>0) move(S,near(S.a).find(i=>depth(swap(S.a,i,S.a.indexOf("0")))===d-1));
    };
    const start=i=>({a:boards[i],moves:0,note:"",mode:0});
    const change=(S,k)=>{
      if(k==="tap") move(S,S.tap);
      if(k==="mode") Object.assign(S,{a:[boards[S.step],goal,"213456780"][S.mode],moves:0,note:""});
    };
    const scene=S=>({B:[part("pad","tray",0,0,{w:326,d:326,h:10,m:"navy"}),...[...S.a].map((v,i)=>{
      const [x,y]=grid(i,3), movable=near(S.a).includes(i);
      return key("num"+v,(x-1)*102,(y-1)*102,96,{z:10,h:v==="0"?3:17,text:v==="0"?"":v,m:v==="0"?"navy":
        S.step===2&&[...S.a.slice(i+1)].some(t=>t!=="0"&&t<v)?"bad":
        S.step>=4&&v===goal[i]?"green":movable?"sun":"white",hit:["tap",i]});
    })]});
    const status=S=>S.note||(S.a===goal?"맞췄어요! 빈칸까지 제자리예요.":"뒤바뀐 쌍이 "+inv(S.a)+"개라서 "+(inv(S.a)%2?"목표에 닿지 못해요.":"풀 수 있어요."));
    const help=()=>act("hint","한 수 도움")+reset;
    return lesson("slide","밀어서 맞추는 퍼즐","빈칸 하나로 여덟 패의 자리를 바꿔요.","8퍼즐 역전 짝홀 너비 우선 탐색",start,change,{hint},
      S=>[["민 횟수",S.moves],[S.step<5?"뒤바뀐 쌍":"남은 최소",S.step<5?inv(S.a):depth(S.a),1]],scene,[
      ["빈칸","노란 패를 빈자리로 밀어요","책꽂이에 빈자리가 하나 있어요. <b>8퍼즐</b>도 빈칸 바로 옆의 패만 밀 수 있어요. 위쪽 꼭짓점부터 오른쪽 아래로 한 줄씩 1부터 8까지 놓아요.",()=>reset,S=>S.note||"노란 패를 눌러 보세요. 패가 떠난 칸이 새 빈칸이에요."],
      ["섞는 법","어떻게 섞었을까요?","완성한 판에서 8과 7을 차례로 밀었어요. 이렇게 만든 판은 거꾸로 밀면 풀려요. 패 두 개를 빼서 바꿔 끼우면 어떨까요?",choose("출발",["밀어 섞기","완성","1·2 교환"]),status],
      ["뒤바뀐 쌍","작은 수가 뒤에 있나요?","빈칸을 빼고 줄을 이어 읽어요. 빨간 패마다 뒤에 있는 더 작은 수를 세어 더해요. 처음엔 3 뒤의 1과 2가 한 쌍씩 만들어요.",()=>reset,S=>"읽는 순서는 "+S.a.replace("0","").split("").join(" ")+"예요. 뒤바뀐 쌍은 "+inv(S.a)+"개예요."],
      ["홀수의 벽","7과 8만 바꿔 놓았어요","가로로 밀면 수의 순서가 그대로예요. 세로로 밀면 다른 두 수를 건너뛰어 뒤바뀐 쌍이 2개 늘거나 줄거나 그대로예요.",()=>reset,status,"가로가 세 칸이면 홀수에서 짝수로 못 넘어가요. 완성한 판은 0쌍이에요."],
      ["직접 맞추기","초록 패를 여덟 개 만들어요","제자리인 패는 초록색이에요. 초록 패도 빈칸 옆이면 밀 수 있어요. 먼저 1을 맨 위로 보내 보세요.",help,status],
      ["가장 적게","한 수를 아껴 보세요","한 번 밀 때마다 목표까지 <b>최소 이동 횟수</b>가 어떻게 달라지는지 보세요. 한 수 도움은 남은 거리를 하나 줄여요.",help,S=>S.a===goal?"도착했어요!":"지금까지와 남은 최소를 더하면 "+(S.moves+depth(S.a))+"수예요. 처음엔 "+depth(boards[5])+"수면 돼요."],
      ["컴퓨터의 눈","물결처럼 한 겹씩 찾아요","목표에서 한 수로 갈 판부터 두 수, 세 수 순으로 펴요. 본 판은 건너뛰어요. 이 <b>너비 우선 탐색</b>으로 처음 만난 거리가 최단 거리예요.",help,S=>"지금 판은 목표에서 "+depth(S.a)+"수 거리예요. 한 수 도움으로 물결을 거슬러 가요."]
    ]);
  })();

  const lights=(()=>{
    const size=S=>S.step<3?3:5;
    const bits=(a,n)=>seq(n,i=>i).filter(i=>a>>i&1);
    const mask=(i,n)=>(7<<i>>1)&((1<<n)-1);
    const result=(a,p,n)=>bits(p,n).reduce((v,i)=>v^mask(i,n),a);
    const solve=S=>{
      const n=size(S);
      return seq(1<<n,i=>i).filter(p=>!result(S.a,p,n)).sort((p,q)=>bits(p,n).length-bits(q,n).length)[0];
    };
    const start=i=>({a:[0,5,4,27,14,31,1][i],history:i===2?[0,1]:[],mode:0});
    function press(S,i){
      S.a^=mask(i,size(S)); S.history.push(i);
    }
    const change=(S,k)=>{
      if(k==="tap") press(S,S.tap);
      else if(k==="mode"){
        Object.assign(S,start(0),{mode:S.mode});
        (S.mode?[1,0]:[0,1]).forEach(i=>press(S,i));
      }
    };
    const scene=S=>{
      const n=size(S), last=S.history.at(-1);
      return {B:[part("pad","rail",0,0,{w:n*98+16,d:120,h:10}),
        ...seq(n,i=>key("lamp"+i,(i-(n-1)/2)*98,0,90,{lamp:S.a>>i&1,z:10,text:i+1,m:last===i?"teal":"white",hit:["tap",i]}))]};
    };
    const report=S=>!S.a?"다 껐어요!":solve(S)==null?"어떤 조합으로도 다 끌 수 없어요.":"최소 "+bits(solve(S),size(S)).length+"번 더 누르면 돼요.";
    const history=S=>"누른 순서 · "+(S.history.slice(-8).map(i=>i+1).join(" → ")||"아직 없어요.");
    return lesson("lightsout","불 끄기 퍼즐","이웃까지 바뀌는 전등을 한 줄씩 꺼요.","스위치 반전 홀짝 조합",start,change,
      {hint:S=>{const p=solve(S);if(p) press(S,bits(p,size(S))[0]);}},
      S=>[["켜진 불",bits(S.a,size(S)).length+"개",1],["누른 횟수",S.history.length]],scene,[
      ["이웃 스위치","한 번에 몇 개가 바뀔까요?","옆 친구까지 함께 일어나는 놀이예요. 번호를 누르면 그 칸과 바로 옆 칸의 불이 꺼지거나 켜져요. 이런 바뀜을 <b>반전</b>이라고 해요.",()=>reset,S=>S.history.length?"방금 "+bits(mask(S.history.at(-1),3),3).length+"칸이 바뀌었어요.":"가운데와 끝을 번갈아 눌러 보세요."],
      ["두 번 누르기","같은 단추를 또 눌러요","켜고 끄면 처음과 같아요. 영향을 받는 이웃도 두 번 바뀌어요. 양 끝만 켜진 판에서 2번을 두 번 눌러 보세요.",()=>reset,S=>history(S)+(S.a===5?" 처음과 같아요.":" 처음과 달라요.")],
      ["순서 바꾸기","두 단추가 함께 건드린 칸은?","1번과 2번을 한 번씩 눌러요. 순서를 바꿔도 각 불이 바뀌는 횟수는 같아요. 두 단추가 함께 건드리는 불을 찾아보세요.",choose("처음부터 누르기",["1 → 2","2 → 1"]),S=>history(S)+" 두 단추만 한 번씩 누르면 3번만 켜져요."],
      ["다섯 칸","가운데를 건드리지 않고 꺼요","양 끝에 두 개씩 불이 켜져 있어요. 끝을 누르면 딱 두 칸만 바뀌죠. 두 번 안에 불을 다 꺼 보세요.",()=>reset,report],
      ["누를 자리","켜진 수와 누를 수가 달라요","같은 단추를 두 번 누른 건 지워도 돼요. 다섯 단추를 각각 누르거나 건너뛰는 <b>32가지</b>를 계산해 가장 짧은 답을 찾아요.",()=>act("hint","한 번 따라 하기")+reset,S=>S.a?"누를 번호 · "+bits(solve(S),5).map(i=>i+1).join(", "):report(S)],
      ["전부 켜기","왼쪽부터 불을 정리해요","1번 단추를 건너뛰고 시작해요. 왼쪽 불이 켜져 있으면 바로 오른쪽 단추를 눌러요. 이미 지나온 칸은 다시 건드리지 마세요.",()=>act("hint","한 수 도움")+reset,report],
      ["못 끄는 판","홀수로 남는 불이 있어요","1, 2, 4, 5번만 살펴봐요. 어디를 눌러도 이 네 칸 중 두 칸이 바뀌어요. 여기서 켜진 불의 수가 홀수라면 0이 될 수 있을까요?",()=>reset,S=>"네 칸 중 "+bits(S.a&27,5).length+"개가 켜졌어요. "+report(S)]
    ]);
  })();

  const symmetry=(()=>{
    const corners=[[0,0],[1,0],[1,1],[0,1]];
    const order=m=>seq(4,i=>((m<4?i:-i)+m)%4);
    const start=i=>({mode:0,seen:[0],marks:i===5?1:0});
    function change(S,k){
      if(k==="tap"){
        if(S.step===5){S.marks^=1<<S.tap;return;}
        const count=[2,4,8,3,3,0,3][S.step];
        S.mode=(S.mode+1)%count;
      }
      if(!S.seen.includes(S.mode)) S.seen.push(S.mode);
    }
    const patterns=()=>{
      const groups=new Set();
      for(let p=0;p<16;p++) groups.add(Math.min(...seq(4,m=>sum(order(m).map((v,i)=>((p>>i)&1)<<v)))));
      return groups.size;
    };
    const scene=S=>{
      const t=S.step,m=S.mode;
      if(t===4){
        const shapes=[], n=[3,6,12][m];
        for(let i=0;i<n;i++){
          const a=i*2*Math.PI/n;
          const rotate=([x,y])=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
          shapes.push(["teal",[[0,0],[.28,-.06],[.47,0],[.28,.06]].map(rotate)],
            ["sun",[[.17,0],[.27,-.03],[.37,0],[.27,.03]].map(rotate)]);
        }
        return {B:[part("play3Inlay","snow",0,0,{shapes,hit:["tap",0]})]};
      }
      if(t===3) return {B:seq(16,i=>{
        const [x,y]=grid(i,4), j=[x,x+y,Math.min(x,3-x)+Math.min(y,3-y)][m];
        return key("repeat"+i,(x-1.5)*76,(y-1.5)*76,72,{m:j%2?"violet":"sun",hit:["tap",i]});
      })};
      const move=t===0?m*5:t<=2?m:0;
      return {B:corners.map((_,i)=>{
        const [x,y]=corners[order(move)[i]];
        const color=t===1?i%2:t===5?S.marks>>i&1:t===6?+(i<m):i;
        return key("corner"+i,(x-.5)*146,(y-.5)*146,140,{m:["teal","sun","violet","white"][color],
          text:t===0||t===2?i+1:"",hit:["tap",i]});
      })};
    };
    return lesson("symmetry","대칭과 돌려 보기","모양을 포개며 같은 무늬를 찾아요.","반사 회전 대칭축 만화경",start,change,{},
      S=>[["지금",["거울","회전","찾은 대칭","무늬","눈송이","노란 칸","노란 칸"][S.step]],
        ["결과",[S.mode?"반사":"원본",S.mode*90+"°",S.seen.length+" / 8",S.mode+1,[3,6,12][S.mode]+"갈래",sum(seq(4,i=>S.marks>>i&1)),S.mode][S.step],1]],scene,[
      ["거울","종이를 접어 포개 보세요","접은 선을 사이에 두고 같은 거리에 있는 두 자리를 맞바꾸면 <b>거울 대칭</b>이에요. 1번과 2번 사이, 4번과 3번 사이를 잇는 선으로 접어요.",choose("모양",["원본","거울 속"]),"1과 2가 바뀔 때 4와 3도 자리를 바꿔요."],
      ["반 바퀴","같은 색끼리 포개지나요?","바람개비처럼 중심을 잡고 돌려요. 한 바퀴를 채우기 전에 원래 무늬와 겹치면 <b>회전 대칭</b>이 있어요.",choose("돌린 각도",["0°","90°","180°","270°"]),S=>S.mode%2?"두 색의 자리가 바뀌었어요.":"처음과 같은 색 배치예요."],
      ["여덟 가지","정사각형의 자리를 바꿔요","종이의 네 귀에 번호를 써요. 1이 갈 곳은 네 군데, 그 옆에 2를 놓을 방향은 둘이에요. 판을 눌러 여덟 배치를 찾아보세요.",choose("회전과 뒤집기",["0°","90°","180°","270°","반사 1","반사 2","반사 3","반사 4"]),S=>"지금 위 꼭짓점부터 시계 방향으로 "+order(S.mode).map((_,i)=>order(S.mode).indexOf(i)+1).join(", ")+"예요."],
      ["무늬 반복","옆줄을 어떻게 채울까요?","벽지를 붙이듯 같은 줄을 밀어 붙이거나 색을 바꿔 보세요. 가운데 선을 따라 접었을 때 포개지는 무늬도 만들 수 있어요.",choose("만드는 법",["같은 줄","색 교대","양쪽 접기"]),"마지막 무늬는 가로와 세로 어느 쪽으로 접어도 색이 맞아요."],
      ["눈송이","한 갈래를 빙 둘러 찍어요","만화경은 거울에 비친 조각을 되풀이해 보여 줘요. 여기선 양쪽이 같은 잎을 돌려 찍어요. 눈송이처럼 여섯 갈래로 만들어 보세요.",choose("갈래",["셋","여섯","열둘"]),S=>"한 바퀴를 나누면 잎 사이가 "+360/[3,6,12][S.mode]+"°예요."],
      ["같은 것 묶기","두 색으로 몇 무늬가 나올까요?","네 칸을 눌러 칠해요. 각 칸에 두 색을 써서 16가지예요. 돌려서 같은 걸 묶으면 노랑 두 칸일 때만 이웃과 대각선으로 갈려요.",()=>reset,()=>"노랑이 0, 1, 2, 3, 4칸일 때 각각 1, 1, 2, 1, 1가지라서 총 "+patterns()+"가지예요."],
      ["대칭 깨기","표시 하나가 방향을 알려 줘요","민무늬 판에 노란 표시를 붙여요. 표시가 하나면 돌린 걸 알아볼 수 있어요. 뒤집은 것도 다 알아볼 수 있을까요?",choose("칠한 칸",["없음","한 귀","이웃 두 귀"]),S=>["여덟 배치가 다 같아 보여요.","노란 귀를 지나는 대각선으로 접으면 겹쳐요.","두 노란 귀의 한가운데를 지나는 대칭축이 남아요."][S.mode]]
    ]);
  })();

  const tiling=(()=>{
    const pi=Math.PI, angle=n=>180-360/n;
    const poly=(n,r,x=0,y=0,a=0)=>seq(n,i=>[x+r*Math.cos(a+2*pi*i/n),y+r*Math.sin(a+2*pi*i/n)]);
    const fan=(list,r)=>{let a=0; return list.map((n,i)=>{
      const radius=r/(2*Math.sin(pi/n));
      const center=a+angle(n)*pi/360;
      const points=poly(n,radius,radius*Math.cos(center),radius*Math.sin(center),center+pi);
      a+=angle(n)*pi/180;
      return [["teal","sun","violet"][i%3],points];
    });};
    // 펜로즈 무늬의 두 삼각형을 황금비로 나눠요.
    function star(level){
      const ring=poly(10,.46), div=(a,b)=>a.map((x,i)=>x+(b[i]-x)*2/(1+Math.sqrt(5)));
      let triangles=ring.map((v,i)=>[0,[0,0],...(i%2?[v,ring[(i+1)%10]]:[ring[(i+1)%10],v])]);
      for(let j=0;j<level;j++) triangles=triangles.flatMap(([kind,a,b,c])=>{
        if(!kind){const p=div(a,b);return [[0,c,p,b],[1,p,c,a]];}
        const q=div(b,a),r=div(b,c);
        return [[1,r,c,a],[1,q,r,b],[0,r,q,a]];
      });
      return triangles.map(([k,...points])=>[k?"teal":"sun",points]);
    }
    const start=i=>({mode:[0,1,0,2,0,1,1][i],paint:[]});
    function change(S,k){
      if(k!=="tap") return;
      if(S.step===6) S.paint[S.tap]=S.mode;
      else S.mode=(S.mode+1)%[3,4,2,3,3,4][S.step];
    }
    const list=S=>{
      const m=S.mode;
      switch(S.step){
        case 0:return [[3,3,3,3,3,3],[4,4,4,4],[6,6,6]][m];
        case 1:return Array(m+1).fill(4);
        case 2:return Array(m+2).fill(5);
        case 4:return [[3,6],[3,6,3],[3,6,3,6]][m];
        default:return [];
      }
    };
    const perimeter=n=>2*Math.sqrt(n*Math.tan(pi/n));
    const total=S=>sum(list(S).map(angle));
    function scene(S){
      const m=S.mode;
      if(S.step===6) return {B:seq(16,i=>{
        const [x,y]=grid(i,4), c=S.paint[i]??0;
        const pts=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]];
        const half=k=>[0,1,2].map(j=>pts[(c+k+j)%4]);
        return part("play3Inlay","mosaic"+i,(x-1.5)*80,(y-1.5)*80,{w:80,d:80,hit:["tap",i],
          shapes:[["teal",half(2)],["sun",half(0)]]});
      })};
      let shapes;
      if(S.step===5) shapes=star(m);
      else if(S.step===3){
        const n=[3,4,6][m], r=Math.sqrt(.16/(n*Math.sin(2*pi/n)));
        shapes=[["sun",poly(n,r)]];
      }else shapes=fan(list(S),S.step===2?.25:.22);
      return {B:[part("play3Inlay","floor",0,0,{shapes,hit:["tap",0]})]};
    }
    const angles=S=>list(S).map(angle).join(" + ")+" = "+total(S)+"°예요. ";
    const regular=choose("타일",["정삼각형","정사각형","정육각형"]);
    return lesson("tiling","타일 깔기","빈틈없이 모이는 조각으로 바닥을 꾸며요.","내각 벌집 펜로즈 황금비",start,change,{},
      S=>S.step===6?[["칠한 칸",S.paint.filter(v=>v!=null).length+" / 16",1]]:
        S.step===5?[["삼각형",star(S.mode).length+"개",1]]:
        S.step===3?[["넓이",1],["둘레","약 "+perimeter([3,4,6][S.mode]).toFixed(2),1]]:
        [["모인 각",total(S)+"°",1],["빈틈",360-total(S)+"°"]],scene,[
      ["빈틈없이","한 점을 빙 둘러 채워요","피자 조각을 모으듯 한 점에 같은 타일의 귀를 모아요. 틈도 겹침도 없이 바닥을 덮는 걸 <b>타일링</b>이라고 해요. 판을 눌러 모양을 바꿔 보세요.",regular,angles],
      ["한 바퀴","모인 각을 더해요","정사각형의 한 귀는 직각이에요. 타일 안쪽의 각인 <b>내각</b>을 하나씩 더해서 한 바퀴가 될 때를 찾아보세요.",choose("장수",["1장","2장","3장","4장"]),angles],
      ["오각형 틈","한 장 더 들어갈까요?","정오각형은 한 귀가 108°예요. 세 장을 모은 뒤 남는 틈에 같은 귀가 들어갈지 따져 보세요.",choose("정오각형",["2장","3장"]),S=>angles(S)+(S.mode?"36°만 남아 한 장 더 놓으면 겹쳐요.":"한 장은 더 들어가요."),"정오각형에 대한 이야기예요. 각이 제각각인 오각형 중에는 바닥을 덮는 것도 있어요."],
      ["벌집 벽","넓이가 같으면 벽 길이는?","방 하나의 넓이를 1로 맞췄어요. 세 모양의 둘레를 견줘 보세요. 벽을 이웃과 나눠 쓰는 벌집 안쪽에서는 짧은 둘레가 밀랍을 아껴 줘요.",regular,"이 세 모양 중에서는 정육각형의 둘레가 가장 짧아요."],
      ["두 모양","변 길이가 같은 두 타일을 써요","정삼각형과 정육각형을 번갈아 놓아요. 한 점에 모이는 각뿐 아니라 맞닿는 변의 길이도 맞춰야 해요.",choose("한 점에 모으기",["두 장","세 장","네 장"]),angles],
      ["펜로즈","작게 나누면 큰 별이 보여요","도장 하나를 옆으로 밀어 찍듯 반복하지 않아도 바닥을 덮을 수 있어요. <b>펜로즈 타일링</b>을 만드는 두 삼각형을 정해진 비율로 나눠 보세요.",slider("나눈 횟수",3,"큰 조각","작은 조각"),"작은 모양은 다시 나타나요. 끝없이 이은 전체 무늬는 어느 방향으로 밀어도 처음과 딱 겹치지 않아요."],
      ["내 무늬","대각선을 골라 무늬를 만들어요","정사각형을 두 삼각형으로 잘랐어요. 방향을 고른 뒤 바꿀 칸을 누르세요. 이웃한 네 칸의 노란 귀를 가운데 모아 보세요.",S=>choose("노란 직각 위치",["오른쪽","아래","왼쪽","위"])(S)+reset,"각 칸을 두 조각이 꽉 채워서 어느 방향을 골라도 틈이 없어요."]
    ]);
  })();

  const maze=(()=>{
    // 한 번도 가 보지 않은 이웃으로만 길을 내고 막히면 되짚어요.
    function carve(n,seed){
      const random=rng(seed), seen=new Set([0]), stack=[0], edges=[];
      while(stack.length){
        const v=stack.at(-1), options=neighbors(v,n).filter(u=>u>=0&&!seen.has(u));
        if(!options.length){stack.pop();continue;}
        const u=options[Math.floor(random()*options.length)];
        seen.add(u);stack.push(u);edges.push([v,u]);
      }
      return edges;
    }
    const trees=seq(3,i=>carve(5,11+i));
    function graph(S){
      const high=S.step===6,n=high?3:5, end=high?17:24;
      let edges=trees[S.step===2?S.mode:0];
      if(high) edges=[...carve(3,6),...carve(3,7).map(pair=>pair.map(i=>i+9)),[4,13]];
      if(S.step===3) edges=edges.slice(0,S.mode);
      const adj=seq(end+1,()=>[]);
      function connect(a,b){adj[a].push(b);adj[b].push(a);}
      edges.forEach(e=>connect(...e));
      if(S.step===5) for(const i of [1,7,11,18]) if(!adj[i].includes(i+5)) connect(i,i+5);
      return {n,end,adj,high};
    }
    function path(S){
      const {adj,end}=graph(S), paths=[[S.pos]], seen=new Set([S.pos]);
      for(const route of paths){
        const v=route.at(-1);
        if(v===end) return route;
        for(const u of adj[v]) if(!seen.has(u)){seen.add(u);paths.push([...route,u]);}
      }
      return [];
    }
    function start(i){return {mode:i===3?8:0,pos:0,heading:1,marks:[],closed:[],walk:[0],note:""};}
    function move(S,u){
      const {n,adj,end}=graph(S);
      if(S.pos===end){S.note="도착했어요. 다시 시작해 보세요.";return;}
      if(!adj[S.pos].includes(u)||S.closed.includes(u)){
        S.note="벽이 없는 옆 칸으로 가세요.";return;
      }
      const dir=neighbors(S.pos,n).indexOf(u);
      if(dir>=0) S.heading=dir;
      S.walk.push(u);S.pos=u;S.note="";
    }
    function change(S,k){
      if(k==="mode"){Object.assign(S,start(S.step),{mode:S.mode});return;}
      if(k!=="tap") return;
      if(S.step===1&&S.tap===S.pos) mark(S);
      else if(S.step===4) fill(S,S.tap);
      else if(S.step!==3) move(S,S.tap);
    }
    function mark(S){
      S.marks=S.marks.includes(S.pos)?S.marks.filter(v=>v!==S.pos):[...S.marks,S.pos];
      S.note="";
    }
    function right(S){
      const ns=neighbors(S.pos,5), {adj}=graph(S);
      move(S,[1,0,3,2].map(d=>ns[(S.heading+d)%4]).find(u=>adj[S.pos].includes(u)));
    }
    function leaves(S){
      const {adj,end}=graph(S);
      return adj.map((a,i)=>i&&i!==end&&!S.closed.includes(i)&&a.filter(u=>!S.closed.includes(u)).length===1?i:-1).filter(i=>i>=0);
    }
    function fill(S,i){
      if(leaves(S).includes(i)){S.closed.push(i);S.note="";}
      else S.note="출발과 끝을 빼고 열린 길이 하나인 칸을 골라요.";
    }
    function scene(S){
      const {n,adj,high,end}=graph(S), span=high?74:68;
      const route=S.step===5&&S.mode?path(S):[];
      const B=adj.map((a,i)=>{
        const [x,y]=grid(high?i%9:i,n), floor=high&&i>=9?1:0;
        const walls=neighbors(high?i%9:i,n).map(u=>u<0||!a.includes(u+9*floor));
        const stair=high&&i%9===4;
        return key("room"+i,(x-(n-1)/2)*span+(high?floor*245-122:0),(y-(n-1)/2)*span+(high?112-floor*224:0),span,{
          z:floor*64,h:7,walls,man:i===S.pos,high:high&&S.mode===0,
          m:S.closed.includes(i)?"navy":i===end?"green":S.marks.includes(i)?"violet":stair?"sun":
            route.includes(i)?"teal":S.walk.includes(i)?"card":S.step===2&&a.length>=3?"violet":"white",
          text:i===end?"끝":stair?floor?"↓":"↑":i===0?"출":S.marks.includes(i)?"●":"",
          hit:["tap",i]});
      });
      return {B};
    }
    const status=S=>S.note||(S.pos===graph(S).end?"도착했어요! "+(S.walk.length-1)+"걸음 걸었어요.":"지금 갈 수 있는 길은 "+graph(S).adj[S.pos].length+"개예요.");
    return lesson("maze","미로 빠져나오기","노란 말을 움직여 초록 출구까지 가요.","오른손 법칙 막다른 길 최단 경로 격자",start,change,
      {right,mark,fill:S=>{if(leaves(S).length)fill(S,leaves(S)[0]);},next:S=>move(S,path(S)[1]),stairs:S=>{
        if(S.pos%9===4) move(S,S.pos===4?13:4); else S.note="노란 계단 칸으로 먼저 가세요.";
      }},
      S=>{
        const {adj}=graph(S);
        if(S.step===3) return [["낸 길",S.mode],["이어진 칸",S.mode+1,1]];
        if(S.step===4) return [["막은 칸",S.closed.length],["막다른 곳",leaves(S).length,1]];
        if(S.step===2) return [["남은 거리",path(S).length-1],["갈림길",adj.filter(a=>a.length>=3).length,1]];
        return [["걸음",S.walk.length-1],S.step===1?["표시",S.marks.length,1]:S.step===6?["층",S.pos>=9?2:1,1]:["남은 거리",path(S).length-1,1]];
      },scene,[
      ["벽 따라가기","오른손을 벽에 대고 가요","기차가 레일을 따라가듯 벽을 따라가요. 처음엔 화면 오른쪽 아래를 봐요. 오른쪽, 앞, 왼쪽, 뒤 순으로 열린 첫 길을 골라요.",()=>act("right","오른손 한 걸음")+reset,status,"이 미로에는 고리가 없어요. 따로 떨어진 벽이 있는 미로에서는 그 벽만 빙빙 돌 수도 있어요."],
      ["갈림길 표시","다시 온 곳을 알아봐요","벽이 없는 옆 칸을 누르면 말이 가요. 길이 셋 이상인 <b>갈림길</b>에서 말을 눌러 보라색 표시를 남겨요. 한 번 더 누르면 지워요.",()=>act("mark","표시 전환")+reset,status],
      ["길이 재기","갈림길이 많으면 멀까요?","보라색은 길이 셋 이상 이어진 칸이에요. 출발부터 끝까지 한 칸을 한 걸음으로 세요. 세 판의 거리와 갈림길 수를 견줘요.",choose("미로",["가","나","다"]),S=>"처음 거리는 "+(path({...S,pos:0}).length-1)+"걸음이에요. "+status(S)],
      ["미로 만들기","새 칸으로만 벽을 열어요","처음엔 칸마다 벽을 둘러요. 가 보지 않은 이웃 하나로 길을 내요. 막히면 왔던 길을 되짚어 새 이웃을 찾아요.",slider("허문 벽",24,"한 칸","전체"),"새 길 하나에 한 칸씩 늘어서 24개를 열면 25칸이 고리 없이 이어져요."],
      ["막다른 길","필요 없는 길을 메워요","막다른 칸을 누르면 짙은 색으로 메워져요. 그 옆이 새로 막다른 곳이 될 수도 있어요. 출발과 끝은 남겨 두세요.",()=>act("fill","한 칸 메우기")+reset,S=>leaves(S).length?S.note||"나갈 길이 하나뿐이면 들어간 길로 돌아와야 해요.":"두 곳을 잇는 길만 남았어요."],
      ["지름길","갈 수 있는 칸을 한 겹씩 봐요","벽을 더 열어 돌아가는 길도 만들었어요. 출발점에서 가까운 순서로 칸을 찾고, 끝에 처음 닿은 길을 청록색으로 살펴보세요.",S=>choose("최단 경로",["숨기기","보기"])(S)+act("next","한 걸음")+reset,status],
      ["숨은 벽","두 층을 오가요","왼쪽은 1층, 오른쪽은 2층이에요. <b>입체 격자</b>에서는 위아래도 이웃이지만 노란 계단에서만 층을 바꿔요. 벽을 낮춰 길을 찾아보세요.",S=>choose("벽",["높게","낮게"])(S)+act("stairs","층 이동")+reset,status]
    ]);
  })();
  return [slide,lights,symmetry,tiling,maze];
})();
