"use strict";

SIZE.play4Card=[82,116,9];
ART.play4Card=(w,d,h,o)=>{
  const ink="#24304a", m=mat(o,"white");
  return cube(0,0,0,w,d,h,MAT.white)+onT(4,4,w-8,d-8,h,m[0])+
    line([[9,9,h],[w-9,9,h],[w-9,d-9,h],[9,d-9,h],[9,9,h]],m[2],2)+
    word(o.mark,"T",w/2,d/2,h,o.mark.length>2?18:25,ink)+
    [17,d-17].map(v=>word("◆","T",v===17?17:w-17,v,h,11,m[2])).join("");
};
SIZE.play4Pawn=[40,40,54];
ART.play4Pawn=(w,d,h,o)=>{
  const m=mat(o,"acc"), r=w/2;
  return cyl(r,r,0,r,8,m)+cyl(r,r,8,r*.74,6,m)+cyl(r,r,14,r*.47,15,m)+
    cyl(r,r,29,r*.72,5,m)+cyl(r,r,34,r*.63,15,m)+cyl(r,r,49,r*.46,5,m);
};

const [NIM,BOARDWALK,BALANCE,HIDDEN,DESIGN]=(()=>{
  const step=(n,h,b,c,scene,hud,r)=>({n,h,k:"직접 해보기",b:"<p>"+b+"</p>",c,scene,hud,r,legend:SIM});
  const lesson=(id,title,sub,key,init,acts,steps,changed,enter)=>({
    id,title,sub,key,legend:SIM,init:()=>({step:0,...init()}),acts,steps,changed,enter,
    goals:[0,2,4,6].map(i=>[steps[i].h,i]),hud:S=>steps[S.step].hud(S)
  });
  const panel=(buttons,note)=>ctl(buttons)+"<p>"+note+"</p>";
  const select=(S,k,t,a)=>picks(t,k,a,S[k]);
  const slider=(S,k,t,a,b)=>range(t,k,S[k],a,b,1,S[k],a,b);
  const ratio=(a,b)=>a+"/"+b+" ("+num1(100*a/b)+"%)";
  const tile=(id,x,y,t,tone="",w=74)=>({id,x:x-w/2,y:y-w/2,z:0,w,d:w,h:10,top:String(t),tone,ts:22});
  // 말이 올라가는 판은 칸 이름을 앞면에 표시해요.
  const laneTile=(id,x,y,t,tone,w)=>({...tile(id,x,y,"",tone,w),h:36,face:String(t),fs:22});
  const cards=(names,colors,heights)=>({
    B:names.map((mark,i)=>part("play4Card","card"+i,(i-(names.length-1)/2)*130,0,{mark,m:colors[i],h:heights?.[i]||9}))
  });
  const barsAt=(names,values,unit,colors=[])=>{
    const B=chart(values,{sp:134,w:86,d:84,unit,tone:i=>colors[i]||"acc"});
    return {B,L:B.map((b,i)=>under(b,names[i]))};
  };
  const groups=[0,1,0,1,2,1,0,1,0];
  const tree=S=>{
    const B=[tile("root",-180,0,3,"sun")],W=[];
    for(let i=0;i<2;i++) if(S.branches&(1<<i)){
      const a=tile("branch"+i,0,(i-.5)*220,2-i,"acc");
      B.push(a); W.push(link(B[0],a,{arrow:1}));
      for(let j=0;j<2-i;j++){
        const b=tile("leaf"+i+j,200,i?110:-165+j*110,1-i-j);
        B.push(b); W.push(link(a,b,{arrow:1}));
      }
    }
    return {B,W,V:[[-220,0,0],[240,-190,0],[240,160,0]]};
  };
  const right=S=>seq(7,i=>S.marks[i]=== (i%3?"승":"패")).filter(Boolean).length;
  more(KEEP.strategy,{
    init:{branches:0,marks:"",square:0},
    acts:{one:S=>S.branches|=1,two:S=>S.branches|=2,clearTree:S=>S.branches=0,
      win:S=>{if(S.marks.length<7) S.marks+="승";},lose:S=>{if(S.marks.length<7) S.marks+="패";},undo:S=>S.marks=S.marks.slice(0,-1)},
    goals:[["게임 나무와 선공",1],["대칭으로 줄이기",2]],steps:[
      step("게임 나무","내 수에 상대가 어떻게 답할까요","갈림길마다 표지판을 놓듯 남은 돌 수를 적어요. 3개에서 한 번에 1~2개씩 가져가는 <b>게임 나무</b>를 그려 봐요.",
        S=>panel(act("one","1개 빼기")+act("two","2개 빼기")+act("clearTree","지우기",1),
          S.branches===3?"어느 쪽이든 상대가 남은 돌을 다 가져갈 수 있어요.":"파란 칸에서 상대가 갈 수 있는 곳까지 그려요."),tree,
        S=>[["그린 첫 수",(S.branches&1)+(S.branches>>1)+" / 2",1]],"같은 자리도 오는 길이 다르면 나무에 여러 번 나타나요."),
      step("승패 표시","먼저 두면 이길까요","마지막 돌을 잡으면 이겨요. 0개부터 차례로, 1~2개를 가져갈 사람이 최선의 상대를 이길 수 있으면 승을 눌러요.",
        S=>panel((S.marks.length<7?act("win","승")+act("lose","패"):"")+act("undo","한 칸 취소",1),
          S.marks.length>right(S)?"빨간 칸을 고쳐 봐요. 상대에게 패를 넘길 수 있으면 승이에요.":right(S)===7?"0, 3, 6개는 먼저 두면 져요. 그 사이에서는 선공이 유리해요.":"0개면 둘 수 없어 져요. 앞의 두 칸 중 패가 있는지 봐요."),
        S=>({B:seq(7,i=>({...tile("pos"+i,84*(i-3),0,i,S.marks[i]?S.marks[i]===(i%3?"승":"패")?"acc":"bad":i===S.marks.length?"sun":""),h:44,face:S.marks[i]||"?"}))}),
        S=>[["맞힌 자리",right(S)+" / 7",1],["남은 돌",Math.min(6,S.marks.length)+"개"]]),
      step("대칭","첫 수 아홉 개를 줄여요","빈 틱택토 판을 돌리거나 뒤집어 겹치는 첫 수는 가치가 같아요. 칸을 눌러 같은 무리를 찾아봐요.",
        S=>panel(select(S,"square","대표 칸",seq(9,i=>i+1)),
          "모서리 네 곳, 변 가운데 네 곳, 중앙 한 곳이라 세 자리만 따져도 돼요."),
        S=>({B:groups.map((g,i)=>({...tile("sq"+i,(i%3-1)*98,(Math.floor(i/3)-1)*98,i===S.square?"X":i+1,i===S.square?"sun":g===groups[S.square]?"acc":"",90),hit:["square",i]}))}),
        S=>[["같은 무리",groups.filter(g=>g===groups[S.square]).length+"칸",1]],"이미 말이 있으면 그 배치까지 겹쳐야 같은 자리로 봐요.")
    ]
  });

  const nim=(()=>{
    const xor=a=>a.reduce((v,n)=>v^n,0);
    const bits=n=>n.toString(2).padStart(3,"0");
    const heaps=S=>[S.a,S.b,S.c];
    const stacks=(a,chosen=-1)=>{
      const B=[],L=[];
      a.forEach((n,i)=>{
        const x=(i-(a.length-1)/2)*174;
        const base=part("pad","base"+i,x,0,{w:118,d:118});
        B.push(base); L.push(under(base,(a.length>1?"ABC"[i]+" · ":"")+n+"개"));
        for(let j=0;j<n;j++) B.push({...CYL,id:"rock"+i+"_"+j,x:x-38,y:-38,z:10+j*20,w:76,d:76,h:18,tone:i===chosen?"sun":"acc"});
      });
      return {B,L,V:[[0,0,190]]};
    };
    const reset=S=>{S.piles=S.step===0?[7]:[2,3,4];S.heap=0;S.msg="내 차례예요.";S.done=false;};
    function take(S,v){
      if(S.done)return;
      const a=S.piles.slice(), i=S.heap;
      if(+v>a[i])return;
      a[i]-=+v;
      if(!a.some(Boolean)){S.msg="내가 마지막 돌을 잡았어요!";S.done=true;}
      else{
        const x=xor(a), j=a.length===1?0:x?a.findIndex(n=>(n^x)<n):a.findIndex(Boolean);
        const count=a.length===1?a[0]%4||1:x?a[j]-(a[j]^x):1;
        a[j]-=count; S.done=!a.some(Boolean);
        S.msg="컴퓨터가 "+(a.length>1?"ABC"[j]+"에서 ":"")+count+"개를 가져갔어요."+(S.done?" 컴퓨터 승리!":"");
        S.heap=Math.max(0,a.findIndex(Boolean));
      }
      S.piles=a;
    }
    const play=S=>panel((S.done?"":(S.step?select(S,"heap","더미",["A","B","C"]):"")+chips("가져갈 개수","take",seq(Math.min(S.step?7:3,S.piles[S.heap]),i=>i+1)))+act("reset","새 판",1),S.msg);
    const game=S=>stacks(S.piles,S.heap), status=S=>[["남은 돌",S.piles.reduce((a,b)=>a+b)+"개"],["진행",S.done?"끝":"내 차례",1]];
    const pileCtl=S=>["a","b","c"].map((k,i)=>pickN("ABC"[i],k,[1,2,3,4,5],S[k],"")).join("");
    return lesson("nim","돌 가져가기 게임","돌을 묶고 이진수로 바꿔 컴퓨터에 도전해요.","님 님합 XOR 나머지",
      ()=>({a:2,b:3,c:4,n:7,k:3,mask:0,piles:[7],heap:0,msg:"내 차례예요."}),{take,reset,
        bit:S=>S.mask^=4,mid:S=>S.mask^=2,last:S=>S.mask^=1},[
      step("한 더미","마지막 돌을 잡아 봐요","사탕을 나눠 먹듯 번갈아 1~3개씩 가져가요. 마지막 하나까지 가져가는 쪽이 이겨요. 내가 고르면 컴퓨터도 바로 가져가요.",play,game,status),
      step("나머지","한 번에 몇 개까지 가져갈까요","한도가 2개라면 둘이 합쳐 3개씩 가져갈 수 있어요. 한도보다 하나 큰 수로 나눈 <b>나머지</b>를 찾아봐요.",
        S=>panel(slider(S,"n","돌",1,9)+pickN("한도","k",[2,3,4],S.k,"개"),S.n%(S.k+1)?"먼저 "+S.n%(S.k+1)+"개를 빼고 둘이 합쳐 "+(S.k+1)+"개씩 맞춰요.":"상대가 잘 받으면 먼저 두는 쪽이 져요."),
        S=>({B:seq(S.n,i=>({...CYL,...tile("r"+i,(i%(S.k+1)-S.k/2)*86,Math.floor(i/(S.k+1))*90-80,i+1,i>=S.n-S.n%(S.k+1)?"sun":"acc"),h:22}))}),
        S=>[["나눗셈",S.n+" ÷ "+(S.k+1)],["나머지",S.n%(S.k+1),1]]),
      step("세 더미","한 더미에서만 꺼내요","이번엔 한 더미를 골라 하나부터 전부까지 가져가요. 세 더미의 크기를 바꿔 보세요. 합이 같아도 승패가 달라져요.",
        S=>panel(pileCtl(S),"1·2·3과 1·1·4를 견줘 봐요. 둘 다 여섯 개예요."),S=>stacks(heaps(S)),
        S=>[["합",S.a+S.b+S.c],["최선의 선공",xor(heaps(S))?"승":"패",1]]),
      step("짝홀 더하기","세 줄을 세로로 읽어요","이진수의 각 열에서 1이 홀수 개면 1, 짝수 개면 0을 써요. 이 계산을 <b>XOR</b>라고 해요. 아래 단추로 답을 뒤집어 봐요.",
        S=>panel(["bit","mid","last"].map((k,i)=>act(k,[4,2,1][i]+"의 자리 "+bits(S.mask)[i])).join(""),S.mask===xor(heaps(S))?"맞아요! 결과가 000이면 먼저 두는 쪽이 불리해요.":"같은 열의 1을 두 개씩 지워 보세요."),
        S=>({B:[...heaps(S),S.mask].flatMap((n,j)=>[...bits(n)].map((t,i)=>tile("bit"+j+i,(i-1)*90,(j-1.5)*90,t,j===3?"sun":+t?"acc":"")))}),
        S=>[["위 세 줄",heaps(S).map(bits).join(" · ")],["내 답",bits(S.mask),1]]),
      step("끝 돌 피하기","마지막을 잡으면 져요","한 더미에서 1~3개씩 가져가요. 이번엔 상대에게 딱 한 개를 남기고 싶어요. 거기서 넷씩 거슬러 올라가 봐요.",
        S=>panel(slider(S,"n","시작할 돌",1,9),S.n%4===1?"1, 5, 9개는 먼저 두면 불리해요.":"먼저 "+(S.n-1)%4+"개를 빼면 상대에게 4의 배수보다 한 개 많은 수가 남아요."),
        S=>stacks([S.n],0),S=>[["먼저 두면",S.n%4===1?"패":"승",1]]),
      step("컴퓨터 대결","세 더미의 XOR을 0으로","마지막 돌을 가져가면 이겨요. C를 1개로 줄이면 010, 011, 001이 돼요. 상대가 균형을 깨면 다시 000으로 맞춰 보세요.",play,game,
        S=>[...status(S),["현재 XOR",bits(xor(S.piles)),1]],"XOR이 0일 때 한 더미만 바꾸면 적어도 한 자리가 달라져요. 0이 아니면 가장 높은 1을 가진 더미 중 하나를 줄여 0을 만들 수 있어요."),
      step("계단 경주","돌 대신 남은 칸을 세요","한 번에 1~3칸 올라 꼭대기에 먼저 닿으면 이겨요. 남은 계단 수가 줄어드는 걸 돌 가져가기처럼 생각해 봐요.",
        S=>panel(slider(S,"n","남은 칸",1,9),S.n%4?"먼저 "+S.n%4+"칸 오르고 남은 칸을 넷씩 줄여요.":"상대의 실수가 있어야 이길 수 있어요."),
        S=>({B:seq(S.n,i=>({...tile("stair"+i,(i-S.n/2)*65,0,i+1,i===S.n-1?"sun":"acc",62),h:20*(i+1)}))}),
        S=>[["목표까지",S.n+"칸"],["첫 수로 이길 길",S.n%4?"있어요":"없어요",1]])
    ],null,reset);
  })();

  const walk=(()=>{
    // 두 번 던진 순서쌍을 그대로 세요.
    const dest=(n,jump)=>jump&&n===7?10:n;
    const outcomes=(turn,jump)=>seq(turn===1?6:36,i=>dest(i%6+1+(turn===1?0:1+Math.floor(i/6)),jump));
    const dist=a=>seq(13,k=>a.filter(v=>v===k).length);
    const counts=S=>S.step===5?S.freq:dist(outcomes(S.step===1?1:2,S.step>=4&&S.jump));
    const track=S=>{
      const v=counts(S), peak=Math.max(1,...v), spot=S.step===0?S.roll:S.target;
      const B=[];
      for(let i=0;i<=12;i++){
        const x=(i%7-3)*(S.step>=4?104:88)-(S.step===1&&i===0?36:0);
        const y=(i<7?-1:1)*(S.step>=4?120:76);
        const tone=spot===i?"sun":v[i]===peak?"acc":"";
        if(!S.step){
          const cell=laneTile("walk"+i,x,y,i||"출발",tone,80);
          B.push(cell);
          if(i===spot)B.push(part("play4Pawn","pawn",x,y,{z:cell.h}));
        }else{
          B.push({...tile("walk"+i,x,y,i||"출발",tone,80),h:10+110*v[i]/peak,face:v[i]?String(v[i]):"",fs:17,hit:["target",i]});
        }
      }
      return {B};
    };
    const info=S=>{
      const v=counts(S),n=v.reduce((a,b)=>a+b);
      return [["고른 칸",S.target+"번"],["도착",n?ratio(v[S.target],n):"시작 전",1]];
    };
    const choose=S=>slider(S,"target","도착 칸",0,12);
    const warp=S=>select(S,"jump","두 번 이동한 뒤",["그대로","7 → 10"]);
    const ways=S=>outcomes(2,S.step>=4&&S.jump).flatMap((n,i)=>n===S.target?[1+Math.floor(i/6)+"+"+(i%6+1)]:[]);
    const reset=S=>{S.freq=seq(13,()=>0);S.total=0;};
    return lesson("boardwalk","말판 위의 확률","두 번 던져 자주 닿는 칸을 찾아요.","주사위 합 이동 모의실험",
      ()=>({roll:0,turn:0,target:5,jump:0,total:0,freq:seq(13,()=>0)}),{
        roll:S=>S.roll=1+Math.floor(6*rng(++S.turn)()),reset,
        test:S=>{
          const r=rng(81+S.total);
          for(let i=0;i<2000;i++)S.freq[dest(2+Math.floor(6*r())+Math.floor(6*r()),S.jump)]++;
          S.total+=2000;
        }
      },[
      step("첫걸음","눈만큼 말을 옮겨요","징검다리를 건너듯 출발 칸에서 눈만큼 가요. 던질 때마다 출발점으로 돌아가 공정한 주사위를 다시 굴려요.",
        S=>panel(act("roll","한 번 던지기"),S.roll?"이번에는 "+S.roll+"칸 갔어요.":"출발은 0번이에요."),track,S=>[["던진 횟수",S.turn],["위치",S.roll+"번",1]]),
      step("한 번이면","한 칸에 닿을 확률을 구해요","칸을 눌러 보세요. 기둥 높이는 그 칸으로 가는 눈의 개수예요. 똑같이 가능한 눈 여섯 개 중 몇 개일까요?",
        S=>panel(choose(S),counts(S)[S.target]?"딱 한 가지 눈으로 갈 수 있어요.":"한 번에 갈 수 있는 곳은 1~6번이에요."),track,info),
      step("높은 기둥","두 번 가면 가운데가 높아요","두 번 연달아 던져 멈춘 칸을 세요. 두 눈을 더한 값마다 몇 가지 길이 있는지 기둥으로 봐요.",
        S=>panel(choose(S),"7은 여섯 길로 가요. 2와 12는 각각 한 길뿐이에요."),track,info),
      step("순서쌍","첫눈과 다음 눈을 짝지어요","첫눈과 다음 눈을 구별하면 6 × 6가지예요. 합이 같은 짝을 모아 봐요. 7번부터는 앞줄로 이어져요.",
        S=>panel(choose(S),ways(S).join(", ")||"두 번 던져서는 갈 수 없어요."),track,info),
      step("지름길","7번 손님을 10번으로 보내요","두 번 던지고 나서 7번에 멈추면 10번으로 건너뛰는 규칙을 켜 봐요. 확률도 함께 옮겨 가요.",
        S=>panel(warp(S),"10번에 닿는 길은 "+counts(S)[10]+"개예요. 7번에는 "+counts(S)[7]+"개가 남아요."),track,info),
      step("모의실험","실제로 자주 가는지 세요","매 판 0번에서 두 번 던져요. 2천 판씩 쌓고 칸을 눌러 관찰한 비율과 계산한 확률을 견줘 봐요.",
        S=>panel(warp(S)+act("test","2천 판 더")+act("reset","비우기",1),"계산한 확률은 "+ratio(dist(outcomes(2,S.jump))[S.target],36)+"예요."),track,
        S=>[["판 수",num(S.total)],...info(S)],"많이 던져도 횟수의 비율이 계산한 값과 꼭 같지는 않아요."),
      step("인기 경로","표지판을 어디에 둘까요","마지막에 가장 많이 모일 칸을 찍어 봐요. 그곳에 닿는 길 중 첫눈이 다른 길도 찾아봐요.",
        S=>panel(warp(S),(argmax(counts(S))===S.target?"맞아요! ":"파란 기둥을 찾아요. ")+(ways(S).join(", ")||"여기로 오는 길은 없어요.")),track,info,
        "도착 칸의 인기가 달라도 특정한 눈 한 쌍이 나올 확률은 각각 1/36이에요.")
    ],(S,k)=>{if(k==="jump")reset(S);},S=>{S.target=[0,5,7,6,10,10,4][S.step];if(S.step===4)S.jump=1;});
  })();

  const balance=(()=>{
    const hands=["가위","바위","보","별","달"];
    const wins=(i,j,n)=>(i-j+n)%n>0&&(i-j+n)%n<=n/2;
    const score=S=>[S.power,1,1];
    const payoff=S=>score(S).map((v,i)=>v-score(S)[(i+1)%3]);
    const choices=S=>select(S,"hand","내 손",hands.slice(0,3));
    const strength=S=>pickN("가위로 이길 때","power",[1,2,3],S.power,"점");
    const graph=S=>barsAt(hands.slice(0,3),score(S),45,["sun","acc","acc"]);
    const net=S=>[["세 번의 순점수",payoff(S).join(" / "),1]];
    const rate=S=>S.luck*.005+(1-S.luck/100)*.75;
    const correct=S=>seq(5,i=>S.line[i]===(i===0?"무":wins(0,i,5)?"승":"패")).filter(Boolean).length;
    const rateTable=S=>table(["내 손","승","무","패","승률"],hands.slice(0,3).map((t,i)=>{
      const a=S.stats[i],n=a.reduce((x,y)=>x+y);
      return [t,...a,n?pct(a[0]/n):"·"];
    }));
    return lesson("balance","공정한 게임 설계","점수와 승률을 나란히 놓고 규칙을 고쳐요.","가위바위보 균형 승률 운 실력",
      ()=>({hand:0,power:3,line:"",round:0,stats:seq(3,()=>[0,0,0]),bonus:1,luck:40}),{
        mark:(S,t)=>{if(S.line.length<5) S.line+=t;},undo:S=>S.line=S.line.slice(0,-1),
        match:S=>{
          const r=rng(++S.round);
          for(let i=0;i<100;i++){
            const j=Math.floor(r()*3);
            S.stats[S.hand][j===S.hand?1:wins(S.hand,j,3)?0:2]++;
          }
        }
      },[
      step("물고 물리기","어느 손에도 천적이 있어요","꼬리잡기처럼 가위는 보를, 보는 바위를, 바위는 가위를 이겨요. 내 손을 바꿔 이기는 상대와 지는 상대를 찾아요.",
        S=>panel(choices(S),"노랑은 내 손, 파랑은 내가 이길 손, 빨강은 나를 이길 손이에요."),
        S=>cards(hands.slice(0,3),seq(3,i=>i===S.hand?"sun":wins(S.hand,i,3)?"acc":"bad")),
        S=>[["상대가 고르게 내면","승·무·패 각 1/3",1]]),
      step("점수 차이","가위로 이기면 더 받는다면","지면 상대가 딴 만큼 잃고 비기면 0점이에요. 상대가 세 손을 한 번씩 낼 때 내 손을 고정해 봐요.",
        S=>ctl(strength(S))+table(["내 손","얻음","잃음","합"],hands.slice(0,3).map((t,i)=>[t,score(S)[i],score(S)[(i+1)%3],payoff(S)[i]])),graph,net),
      step("다섯 손","가위의 승패 표를 채워요","가위, 바위, 보, 별, 달을 고리로 이어요. 각 손은 바로 앞의 두 손을 이겨요. 가위로 상대할 때 첫 카드부터 승패를 적어 봐요.",
        S=>panel(chips("내 결과","mark",["승","무","패"])+act("undo","뒤로",1),S.line.split("").join(" · ")+(correct(S)===5?" 완성! 두 번 이기고 두 번 져요.":" 빨간 답은 다시 살펴봐요.")),
        S=>cards(hands,seq(5,i=>i===S.line.length?"sun":!S.line[i]?"white":S.line[i]===(i===0?"무":wins(0,i,5)?"승":"패")?"acc":"bad")),
        S=>[["맞힌 칸",correct(S)+" / 5",1]]),
      step("승률 표","세 손을 따로 시험해요","컴퓨터는 매번 세 손 중 하나를 고르게 뽑아요. 내 손을 바꿔 가며 표를 채워요. 비긴 판도 전체 판 수에 넣어요.",
        S=>ctl(choices(S)+act("match","100판 더"))+rateTable(S),
        S=>barsAt(hands.slice(0,3),S.stats.map(a=>a[0]/(a.reduce((x,y)=>x+y)||1)),350),
        S=>[["내 손",hands[S.hand]],["관찰한 승률",S.stats[S.hand].reduce((a,b)=>a+b)?pct(S.stats[S.hand][0]/S.stats[S.hand].reduce((a,b)=>a+b)):"아직 없어요",1]]),
      step("연승 보너스","첫 승이 다음 판을 바꿔요","비기지 않는 동전 경주예요. 직전 승자에게 다음 판을 그냥 이길 기회를 줘요. 나머지 때는 공정한 동전으로 정해요.",
        S=>panel(pickN("그냥 이길 확률","bonus",[0,1,2],S.bonus,"/2"),"다음 승률은 보너스 확률에 나머지 확률의 절반을 더해요."),
        S=>barsAt(["직전 승자","직전 패자"],[2+S.bonus,2-S.bonus],42,["sun","acc"]),
        S=>[["직전 승자가 또 이길 확률",ratio(2+S.bonus,4),1]]),
      step("운과 실력","동전으로 정할 판을 늘려요","실력으로 겨루면 숙련자가 네 판 중 세 판꼴로 이긴다고 가정해요. 일부는 공정한 동전으로 승부를 내요.",
        S=>panel(range("동전으로 정할 비율","luck",S.luck,0,100,10,S.luck+"%",0,100),"두 방식의 승률에 각 방식이 뽑힐 비율을 곱해 더해요."),
        S=>barsAt(["숙련자","초보자"],[rate(S),1-rate(S)],200),
        S=>[["숙련자 승률",num1(100*rate(S))+"%",1]]),
      step("규칙 수리","승률과 점수를 함께 맞춰요","다시 세 손으로 돌아와요. 바위와 보는 이기면 1점씩 받아요. 상대가 고르게 낼 때 어느 손도 평균적으로 손해 보지 않게 고쳐요.",
        S=>panel(strength(S),S.power===1?"세 손의 순점수가 다 0이에요.":"보로 지면 잃는 점수가 너무 커요."),graph,net,
        "상대가 한 손만 자주 낸다면 그 손을 이기는 쪽이 유리해요. 어떤 상대와 비교했는지도 적어 둬요.")
    ]);
  })();

  const hidden=(()=>{
    const left=S=>[4-S.red,4-S.blue], total=S=>8-S.red-S.blue;
    const deck=S=>({B:seq(8,i=>part("play4Card","card"+i,(i%4-1.5)*130,i<4?-84:84,{
      mark:i%4<left(S)[+(i>=4)]?i<4?"해":"달":"×",m:i%4>=left(S)[+(i>=4)]?"off":i<4?"sun":"acc"
    }))});
    const seen=S=>pickN("나온 해","red",[0,1,2,3,4],S.red,"장")+pickN("나온 달","blue",[0,1,2,3],S.blue,"장");
    const odds=S=>[["남은 카드",total(S)+"장"],["다음 해",ratio(left(S)[0],total(S)),1]];
    const guess=S=>select(S,"guess","내 예상",["해","달"]);
    const hint=S=>left(S)[0]===left(S)[1]?"두 쪽이 같아요.":left(S)[0]>left(S)[1]?"해가 더 많아요.":"달이 더 많아요.";
    const adjust=S=>S.clue? [1,3]:[4,3];
    const dice=S=>seq(6,i=>i+1).filter(v=>S.clue===0|| (S.clue===1?v%2===0:v>3));
    return lesson("hidden","숨은 정보와 짐작","본 카드를 빼고 다음 한 장을 짐작해요.","조건부 확률 허세 갱신",
      ()=>({red:1,blue:0,guess:0,clue:0,reveal:-1,trial:0,bluff:1}),{
        flip:S=>{S.reveal=+(rng(++S.trial)()>=left(S)[0]/total(S));}
      },[
      step("남은 패","나온 카드를 지워 봐요","출석부에서 온 친구를 지우듯 해와 달 네 장씩에서 본 카드를 지워요. 잘 섞고 뽑은 카드는 다시 넣지 않아요.",
        S=>panel(seen(S),hint(S)),deck,S=>[["남은 해",4-S.red],["남은 달",4-S.blue]]),
      step("다시 계산","분모도 같이 줄어요","안 본 카드 한 장을 무작위로 뽑아요. 남은 해의 수를 남은 전체 카드 수로 나누면 돼요.",
        S=>panel(seen(S),"달이 나올 확률은 "+ratio(4-S.blue,total(S))+"예요."),
        S=>barsAt(["해","달"],left(S),44,["sun","acc"]),odds),
      step("상대 패","뒷면 한 장을 맞혀 봐요","이미 본 카드를 빼고 남은 것 중 하나를 상대가 받아요. 해인지 달인지 고른 뒤 열어 봐요. 다시 뽑을 때는 같은 구성으로 시작해요.",
        S=>panel(guess(S)+act("flip","뽑아 보기"),S.reveal<0?hint(S):S.guess===S.reveal?"맞혔어요!":"다른 카드였어요."),
        S=>cards(["내 예상",["해","달"][S.guess],S.reveal<0?"?":["해","달"][S.reveal]],["white",S.guess?"acc":"sun",S.reveal<0?"steel":S.reveal?"acc":"sun"]),odds),
      step("새 단서","더 보고 나면 고를 패가 바뀌어요","해 넷과 달 셋 중 한 장이 상대 패예요. 남은 여섯 장 중 무작위로 세 장을 열었더니 해만 나왔다면 어떨까요?",
        S=>panel(select(S,"clue","단서",["보기 전","해 셋 확인"])+guess(S),adjust(S)[S.guess]>adjust(S)[1-S.guess]?"가능성이 큰 쪽을 골랐어요.":"다른 쪽이 더 많이 남았어요."),
        S=>barsAt(["해","달"],adjust(S),44,["sun","acc"]),S=>[["예상 적중",ratio(adjust(S)[S.guess],S.clue?4:7),1]]),
      step("허세","말도 단서가 될까요","해 넷과 달 넷이에요. 상대는 해면 꼭 ‘해’라고 말해요. 달일 때도 가끔 ‘해’라고 하는 <b>허세</b>를 부려요.",
        S=>panel(pickN("달 네 장 중 허세","bluff",[0,1,2,3,4],S.bluff,"장"),"‘해’라는 말만 모으면 진짜 해 네 장과 허세 "+S.bluff+"장이에요."),
        S=>barsAt(["진짜 해","허세"],[4,S.bluff],42,["sun","acc"]),S=>[["‘해’라고 할 때 진짜일 확률",ratio(4,4+S.bluff),1]],"허세를 섞으면 상대가 말만 듣고 패를 알아내기 어려워져요. 서로의 선택을 읽는 방법은 game 앱에서 더 살펴봐요."),
      step("빗나간 예상","드문 쪽이 나와도 다시 세요","해 셋과 달 하나가 남았어요. 해라고 짐작한 뒤 실제로 본 카드를 빼 보세요. 다음 장을 고를 근거가 바뀌어요.",
        S=>panel(select(S,"clue","실제로 본 카드",["해","달"]),S.clue?"예상은 틀렸지만 이제 해만 남아요.":"해 둘과 달 하나가 남아요."),
        S=>cards(seq(3,i=>i===2&&!S.clue?"달":"해"),["sun","sun",S.clue?"sun":"acc"]),S=>[["다음 해",ratio(2+S.clue,3),1]]),
      step("가린 주사위","한 번 던진 눈을 좁혀요","공정한 주사위를 한 번 던져 가렸어요. 친구가 사실대로 알려 준 단서에 맞는 눈만 남겨요. 6일 확률은 얼마일까요?",
        S=>panel(select(S,"clue","들은 말",["아직 없음","짝수야","3보다 커"]),"노란 6도 남은 눈 중 하나예요. 다시 던지지는 않아요."),
        S=>({B:seq(6,i=>tile("die"+i,(i-2.5)*92,0,i+1,i===5?"sun":dice(S).includes(i+1)?"acc":"ghost"))}),
        S=>[["가능한 눈",dice(S).join(", ")],["6일 확률",ratio(1,dice(S).length),1]])
    ],(S,k)=>{if(k==="guess")S.reveal=-1;},S=>{S.clue=0;S.reveal=-1;});
  })();

  const design=(()=>{
    // 한 라운드에 두 사람 모두 이동해요. 동시에 도착하면 무승부예요.
    const move=(r,pace)=>1+Math.floor(r()*pace);
    const length=(goal,pace)=>{
      const e=[0];
      for(let i=1;i<=goal;i++)e.push(1+mean(seq(pace,j=>e[Math.max(0,i-j-1)])));
      return e[goal];
    };
    const test=(S,n)=>{
      const r=rng(312+S.games);
      for(let i=0;i<n;i++){
        let a=0,b=0;
        while(a<S.goal&&b<S.goal){a+=move(r,S.speed);b+=move(r,S.bot);}
        if(a>=S.goal){if(b>=S.goal) S.draws++;else S.wins++;}
      }
      S.games+=n;
    };
    const fresh=S=>Object.assign(S,{me:0,cpu:0,round:0});
    const clear=S=>{fresh(S);S.games=S.wins=S.draws=0;};
    const end=S=>Math.max(S.me,S.cpu)>=S.goal;
    const state=S=>!end(S)?"진행 중":Math.min(S.me,S.cpu)>=S.goal?"무승부":S.me>S.cpu?"내 승리":"상대 승리";
    const board=S=>({B:[S.me,S.cpu].flatMap((pos,j)=>{
      const y=j?74:-74;
      const lane=seq(S.goal+1,i=>laneTile("lane"+j+"_"+i,(i-S.goal/2)*66,y,i,i===S.goal?"sun":i<pos?"acc":"",62));
      return [...lane,part("play4Pawn","man"+j,(pos-S.goal/2)*66,y,{z:lane[pos].h,m:j?"sun":"acc"})];
    })});
    const goal=S=>pickN("결승선","goal",[4,6,8,10],S.goal,"칸");
    const speed=S=>pickN("내 최대 이동","speed",[1,2,3,4],S.speed,"칸");
    const bot=S=>pickN("상대 최대 이동","bot",[1,2,3,4],S.bot,"칸");
    const race=S=>[["라운드",S.round],["파랑 · 노랑",S.me+" · "+S.cpu],["결과",state(S),1]];
    const stats=S=>[["승 · 무 · 패",[S.wins,S.draws,S.games-S.draws-S.wins].join(" · ")],["내 승률",S.games?pct(S.wins/S.games):"실험 전",1]];
    const plot=S=>barsAt(["승","무","패"],[S.wins,S.draws,S.games-S.wins-S.draws],165/(S.games||1),["acc","steel","sun"]);
    const buttons=S=>(end(S)?"":act("go","한 라운드"))+act("again","새 판",1);
    return lesson("design","나만의 게임 만들기","두 줄 경주를 만들고 시험한 뒤 한 판 겨뤄요.","목표 플레이테스트 규칙 수정",
      ()=>({goal:6,speed:3,bot:3,me:0,cpu:0,round:0,games:0,wins:0,draws:0,seed:42}),{
        again:fresh,run:S=>test(S,1000),go:S=>{
          if(end(S))return;
          const r=rng(++S.seed);
          S.me=Math.min(S.goal,S.me+move(r,S.speed));S.cpu=Math.min(S.goal,S.cpu+move(r,S.bot));S.round++;
        }
      },[
      step("목표 정하기","두 줄 달리기를 만들어요","운동회처럼 결승선을 정해요. 두 말은 매 라운드에 1부터 각자 정한 최댓값까지 같은 확률로 움직여요. 먼저 닿거나 넘으면 이겨요.",
        S=>panel(goal(S),"파랑이 나예요. 같은 라운드에 도착하면 비겨요."),board,S=>[["목표",S.goal+"칸",1]]),
      step("걸리는 시간","혼자 달리면 얼마나 걸릴까요","남은 거리마다 한 번 움직인 뒤 걸릴 평균을 구하고 이번 한 번을 더해요. 결승선을 넘는 경우도 도착으로 쳐요.",
        S=>panel(goal(S)+speed(S),"기둥은 출발부터 각 칸까지 혼자 걸리는 평균 라운드 수예요."),
        S=>({B:chart(seq(S.goal,i=>length(i+1,S.speed)),{sp:60,w:48,unit:22})}),
        S=>[["혼자 완주",num1(length(S.goal,S.speed))+"라운드",1]],"둘이 겨루면 한 명만 도착해도 끝나서 두 사람 중 빠른 쪽의 기록이 한 판의 길이가 돼요."),
      step("천 판 시험","승패를 따로 기록해요","각자 독립해서 움직여요. 내 규칙은 앞에서 정한 대로 두고 상대의 속도를 바꿔 천 판씩 돌려 봐요.",
        S=>panel(bot(S)+act("run","천 판 더"),"내 최대 이동은 "+S.speed+"칸이에요. 규칙을 바꾸면 기록을 비워요."),plot,stats),
      step("난이도","쉽고 어려운 상대를 만들어요","내 최대 이동은 그대로예요. 상대가 한 칸씩 갈 때와 최대 네 칸씩 갈 때를 견줘요. 고르면 바로 천 판을 시험해요.",
        S=>panel(bot(S),"나는 최대 "+S.speed+"칸 가요. "+(S.speed===S.bot?"조건이 같아도 비긴 판이 있으면 승률이 절반보다 낮을 수 있어요.":S.speed>S.bot?"내가 더 멀리 갈 기회가 있어요.":"상대가 더 멀리 갈 기회가 있어요.")),plot,stats),
      step("친구와 시험","둘이서 한 판을 따라가요","친구는 노랑, 나는 파랑이에요. 한 명씩 번갈아 단추를 눌러 두 말을 함께 보내요. 어느 순간에 규칙이 헷갈리는지 물어봐요.",
        S=>panel(buttons(S),"결승선은 "+S.goal+"칸, 최대 이동은 파랑 "+S.speed+"칸, 노랑 "+S.bot+"칸이에요."),board,race),
      step("한 가지 수정","결승선만 옮겨 봐요","두 말의 속도는 그대로 두고 결승선마다 천 판을 시험해요. 비기는 판이 많다면 거리를 바꾼 뒤 다시 비교해요.",
        S=>panel(goal(S),"이번 무승부 비율은 "+ratio(S.draws,S.games)+"예요."),plot,stats,
        "한 번에 한 규칙만 바꾸면 차이가 어디서 생겼는지 찾기 쉬워요. 우연히 생기는 차이도 있어요."),
      step("완성한 경주","내 규칙으로 컴퓨터와 겨뤄요","파랑과 컴퓨터의 노랑이 함께 출발해요. 규칙을 바꾸면 처음부터 다시 달려요.",
        S=>ctl(goal(S)+speed(S)+bot(S)+buttons(S)),board,race)
    ],S=>{clear(S);if([3,5].includes(S.step))test(S,1000);},S=>{clear(S);if([3,5].includes(S.step))test(S,1000);});
  })();
  return [nim,walk,balance,hidden,design];
})();
