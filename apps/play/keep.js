/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";

const seq=(n,f=i=>i)=>Array.from({length:n},(_,i)=>f(i));
const tile=(id,x,y,w,d,top,tone="",ts=23)=>({id,x,y,z:0,w,d,h:7,top:String(top),tone:tone+" thin",ts});
const percent=p=>(100*p).toFixed(1)+"%";
const tryIt="직접 해보기";
const buttons=(key,names)=>'<div class="picks">'+names.map((t,i)=>'<button type="button" data-act="'+key+i+'">'+t+'</button>').join("")+'</div>';
const indexed=(key,n,fn)=>Object.fromEntries(seq(n,i=>[key+i,S=>fn(S,i)]));
const fresh=init=>S=>Object.assign(S,init(),{step:S.step});

/* 1. 두 눈을 따로 세고, 같은 합끼리 모아요. */
const L1=(()=>{
  const ways=seq(11,i=>6-Math.abs(i-5));
  const init=()=>({step:0,sum:7,a:3,b:4,n:0,count:ways.map(()=>0),people:23,cards:seq(8,i=>i+1),left:8});
  function roll(S,n){
    while(n--){
      S.a=1+Math.floor(Math.random()*6);
      S.b=1+Math.floor(Math.random()*6);
      S.count[S.a+S.b-2]++; S.n++;
    }
  }
  function shuffle(S){
    const i=--S.left,j=Math.floor(Math.random()*(i+1));
    [S.cards[i],S.cards[j]]=[S.cards[j],S.cards[i]];
    if(S.left===1) S.left=0;
  }
  function graph(S){
    const B=[], theory=S.step===1, counts=theory?ways:S.count;
    const unit=150/Math.max(6,...counts);
    counts.forEach((v,i)=>{
      const x=-247+i*45, selected=i===(theory?S.sum:S.a+S.b)-2;
      B.push(tile("sum"+i,x,60,39,48,i+2,selected&&(theory||S.n)?"sun":"",20));
      if(v) B.push({id:"bar"+i,x,y:4,z:0,w:36,d:39,h:v*unit,grow:1,tone:i===5?"sun thin":"acc thin"});
    });
    if(!theory) [S.a,S.b].forEach((v,i)=>{
      const x=-202+94*i,y=-202;
      B.push({id:"die"+i,x,y,z:0,w:72,d:72,h:72,tone:i?"sun":"acc"});
      const dots=[[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]][v];
      dots.forEach(j=>B.push({...CYL,id:"dot"+i+j,x:x+10+j%3*20,y:y+10+Math.floor(j/3)*20,z:72,w:12,d:12,h:2,tone:"dark thin"}));
    });
    return {B,V:[[-250,0,155],[250,110,0]]};
  }
  const birthday=n=>1-seq(n,i=>1-i/365).reduce((a,b)=>a*b,1);
  return {id:"chance",title:"카드와 주사위",sub:"한 번의 결과와 여러 번 모은 결과를 비교해 봐요.",legend:"두 주사위는 공정하고 서로 영향을 주지 않아요.",
    init,enter:fresh(init),changed:(S,k)=>S[k]=Math.round(S[k]),
    acts:{roll:S=>roll(S,1),many:S=>roll(S,1000),shuffle,reset:fresh(init)},
    goals:[["합이 7인 짝 세기",1],["큰 수의 법칙",2],["같은 생일이 있을 확률",3],["카드를 고르게 섞는 법",4]],
    hud:S=>{
      if(S.step===1) return [["합",S.sum],["눈의 짝",ways[S.sum-2]+" / 36",1]];
      if(S.step===3) return [["두 사람씩 짝지으면",S.people*(S.people-1)/2+"쌍"],["생일이 겹칠 확률",percent(birthday(S.people)),1]];
      if(S.step===4) return [["남은 카드",S.left+"장"],["자리 확정",8-S.left+"장",1]];
      return [["던진 횟수",S.n],["최근 합",S.n?S.a+" + "+S.b+" = "+(S.a+S.b):"–"],["합이 7",S.n?S.count[5]+"회":"–",1]];
    },
    steps:[
      {n:"던지기",k:tryIt,h:"어느 막대가 먼저 자랄까요?",
       b:"<p>두 눈을 더한 뒤 그 숫자 뒤에 한 칸을 쌓아요. 2와 7 중 어느 쪽이 더 자주 나올지 짐작해 보세요.</p>",
       c:S=>ctl(act("roll","한 번 던지기")+playBtn("roll","계속 던지기",460))+ "<p>가장 높은 막대가 여섯 칸을 넘으면 눈금을 줄여요.</p>",scene:graph},
      {n:"눈의 짝",k:tryIt,h:"7은 여섯 가지로 나와요",legend:"막대 높이는 그 합을 만드는 짝의 수예요.",
       b:"<p>첫 주사위가 1이고 둘째가 6인 짝과 그 반대는 달라요. 이렇게 세면 똑같이 가능한 짝이 <b>6 × 6 = 36개</b>예요.</p>",
       c:S=>ctl(range("만들 합","sum",S.sum,2,12,1,S.sum,2,12))+"<p>"+seq(6,i=>i+1).filter(a=>S.sum-a>=1&&S.sum-a<=6).map(a=>a+"+"+(S.sum-a)).join(", ")+"</p>",scene:graph},
      {n:"큰 수의 법칙",k:tryIt,h:"횟수 대신 비율을 봐요",
       b:"<p>같은 조건에서 독립적으로 많이 던질수록 7의 비율이 <b>6/36</b> 가까이에 있을 가능성이 커져요. 이게 큰 수의 법칙이에요.</p>",
       c:S=>ctl(act("many","1,000번 더 던지기")+act("roll","한 번 더",1))+"<p>실험 <b>"+(S.n?percent(S.count[5]/S.n):"–")+"</b> · 이론 16.7%<br>잠깐 더 멀어질 수도 있어요.</p>",scene:graph},
      {n:"생일",k:tryIt,h:"23명만 모여도 반을 넘어요",legend:"365일이 똑같이 가능하고 생일은 서로 독립이라고 봐요.",
       b:"<p>누구든 한 쌍만 생일이 같으면 돼요. 모두 다를 확률은 둘째부터 364/365, 363/365, …를 곱해요. 그 값을 1에서 빼요.</p>",
       c:S=>ctl(range("사람 수","people",S.people,2,50,1,S.people+"명","2명","50명")),
       scene:S=>{const p=birthday(S.people);return {B:[p,1-p].flatMap((q,i)=>[
         {...CYL,id:"prob"+i,x:i*170-145,y:-100,z:0,w:111,d:111,h:210*q,tone:i?"acc":"sun"},
         tile("key"+i,i*170-151,37,123,62,i?"모두 다름":"겹침",i?"acc":"sun",20)])};}},
      {n:"섞기",k:tryIt,h:"맨 끝부터 자리를 정해요",legend:"노란 카드는 자리가 정해졌어요.",
       b:"<p>남은 카드 중 한 장을 같은 확률로 뽑아 맨 끝과 바꿔요. 자기 자신도 뽑을 수 있어요. 마지막 한 장은 자리가 저절로 정해져요.</p>",
       c:S=>ctl(S.left?act("shuffle",S.left+"장 중 한 장 뽑기"):act("reset","다시 섞기"))+"<p>어떤 순서든 나올 확률은 같아요.<br>1/8 × 1/7 × … × 1/2 = 1/40,320</p>",
       scene:S=>({B:S.cards.map((v,i)=>tile("card"+v,-237+i*60,i<S.left?-86:20,52,77,v,i<S.left?"":"sun",28))})}
    ]};
})();

/* 2. 답을 몰라도 자리를 좁힐 수 있어요. */
const L2=(()=>{
  const init=()=>({step:0,num:47,deck:seq(21,i=>i+1),round:0,pos:19,bit:0,total:0});
  const tens=S=>Math.floor(S.num/10), ones=S=>S.num%10;
  function deal(S,k){
    const piles=seq(3,j=>S.deck.filter((_,i)=>i%3===j));
    S.deck=[piles[(k+1)%3],piles[k],piles[(k+2)%3]].flat();
    S.round++;
  }
  const nextPos=p=>8+Math.floor((p-1)/3);
  function path(S){
    const a=[S.pos];
    while(a.length<4) a.push(nextPos(a.at(-1)));
    return a;
  }
  const weights=[1,2,4,8,16];
  function answer(S,yes){
    if(yes) S.total+=weights[S.bit];
    S.bit++;
  }
  const digits=S=>ctl(range("두 자리 수","num",S.num,10,99,1,S.num,10,99));
  const sums=S=>({B:weights.map((v,i)=>tile("bit"+i,i*88-214,S.total&v?20:-88,74,84,v,S.total&v?"sun":"",31))});
  return {id:"magic",title:"마술의 수학",sub:"숫자를 숨겨도 남는 단서로 마술을 해 봐요.",legend:"노란색으로 계산에 남는 수를 표시했어요.",
    init,enter:fresh(init),changed:(S,k)=>S[k]=Math.round(S[k]),
    acts:{...indexed("pile",3,deal),yes:S=>answer(S,true),no:S=>answer(S,false),reset:fresh(init)},
    goals:[["9의 배수가 남는 이유",1],["세 번 만에 카드 찾기",2],["카드가 가운데로 모이는 원리",3],["이진수로 숫자 맞히기",5]],
    hud:S=>S.step<2?[["처음 수",S.num],["자릿수 합",tens(S)+ones(S)],["차이",9*tens(S),1]]:
      S.step===2?[["모은 횟수",S.round+" / 3"],["찾은 카드",S.round===3?S.deck[10]+"번":"?",1]]:
      S.step===3?[["처음 위치",S.pos],["세 번 뒤",path(S)[3]+"번째",1]]:
      S.step===5?[["십진수",S.total],["이진수",S.total.toString(2).padStart(5,"0"),1]]:[["카드",Math.min(5,S.bit+1)+" / 5"],[S.bit===5?"생각한 수":"지금까지 합",S.total,1]],
    steps:[
      {n:"예언",k:tryIt,h:"답은 9의 배수예요",
       b:"<p>두 자리 수에서 십의 자리 숫자와 일의 자리 숫자를 둘 다 빼 보세요. 어떤 수를 골라도 9로 나누어떨어져요.</p>",
       c:S=>digits(S)+"<p>"+S.num+" − "+tens(S)+" − "+ones(S)+" = <b>"+9*tens(S)+"</b></p>",
       scene:S=>({B:seq(9,i=>tile("nine"+i,-126+i%3*86,-126+Math.floor(i/3)*86,76,76,9*(i+1),tens(S)===i+1?"sun":"",30))})},
      {n:"아홉씩",k:tryIt,h:"열 개에서 하나씩 빼요",legend:"한 줄에 열 개 중 노란 돌 아홉 개가 남아요.",
       b:"<p>일의 자리만큼 빼면 열 개짜리 줄만 남아요. 십의 자리 숫자는 줄 수니까 각 줄에서 하나씩 더 빼면 돼요.</p>",
       c:S=>digits(S)+"<p>9개씩 "+tens(S)+"줄이라서 <b>"+9*tens(S)+"개</b>예요.</p>",
       scene:S=>({B:seq(10*tens(S),i=>({...CYL,id:"bead"+i,x:i%10*38-186+(i%10===9?31:0),y:Math.floor(i/10)*38-19*tens(S),z:0,w:29,d:29,h:11,tone:i%10===9?"ghost":"sun thin"}))})},
      {n:"21장",k:tryIt,h:"한 장을 마음속에 골라요",legend:"같은 글자에서 왼쪽 아래로 이어지는 일곱 장이 한 줄이에요.",
       b:"<p>번호는 비밀이에요. 카드가 섞여도 같은 번호를 찾아 <b>어느 줄인지</b> 세 번 알려 주세요.</p>",
       c:S=>S.round===3?"<p>고른 카드는 <b>"+S.deck[10]+"번</b>이에요. 모은 더미에서 열한 번째예요.</p>"+ctl(act("reset","다시 해 보기")):ctl(buttons("pile",["A줄","B줄","C줄"])),
       scene:S=>{
         const B=S.deck.map((v,i)=>tile("card"+v,i%3*112-100,Math.floor(i/3)*60-180,88,50,v,S.round===3&&i===10?"sun":"",27));
         if(S.round<3) B.push(...seq(3,i=>tile("head"+i,i*112-100,-243,88,45,"ABC"[i],"acc")));
         return {B};
       }},
      {n:"비밀",k:tryIt,h:"어디서 출발해도 11번째예요",legend:"위에서부터 처음, 한 번, 두 번, 세 번 뒤의 위치예요.",
       b:"<p>세 줄에 번갈아 나눠 주고, 각 줄의 순서를 지켜 고른 줄을 가운데 넣어요. 앞에 일곱 장이 생겨요. 처음 1~3번째는 모두 8번째로 가요.</p>",
       c:S=>ctl(range("처음 위치","pos",S.pos,1,21,1,S.pos,1,21))+"<p>"+path(S).join(" → ")+"</p>",
       scene:S=>({B:path(S).flatMap((p,j)=>seq(21,i=>{
         const chosen=p===i+1;
         return tile("place"+j+"_"+i,i*23-252+(i>=p?26:0),j*84-146,
           chosen?43:17,53,chosen?p:"",chosen?"sun":"",23);
       }))})},
      {n:"숫자 카드",k:tryIt,h:"1부터 31까지 하나를 떠올려요",legend:"한 판이 카드 한 장이에요. 가장 작은 수가 카드의 값이에요.",
       b:"<p>생각한 수가 보일 때만 ‘있어요’를 눌러요. 카드 다섯 장을 보면 그 수를 맞힐 수 있어요.</p>",
       c:S=>ctl(S.bit<5?act("yes","있어요")+act("no","없어요",1):act("reset","다시 하기"))+(S.bit===5?"<p>"+(S.total?"생각한 수는 <b>"+S.total+"</b>예요.":"모두 없으면 1~31 중에는 답이 없어요.")+"</p>":""),
       scene:S=>S.bit===5?sums(S):({B:seq(31,i=>i+1).filter(v=>v&weights[S.bit]).map((v,i)=>tile("num"+v,i%4*84-162,Math.floor(i/4)*84-162,74,74,v,i?"":"sun",29))})},
      {n:"이진수",k:tryIt,h:"‘있어요’의 값만 더해요",legend:"노란 카드에 적힌 값만 더해요.",
       b:"<p>1, 2, 4, 8, 16을 한 번씩 쓰거나 빼면 0부터 31까지 한 가지 방법으로 만들 수 있어요. 쓴 자리에 1, 뺀 자리에 0을 적으면 <b>이진수</b>예요.</p>",
       c:S=>ctl(range("생각한 수","total",S.total,0,31,1,S.total,0,31))+"<p>"+(weights.filter(v=>S.total&v).join(" + ")||"0")+" = "+S.total+"<br>16부터 거꾸로 읽으면 <b>"+S.total.toString(2).padStart(5,"0")+"</b>예요.</p>",scene:sums}
    ]};
})();

/* 3. 조각의 중심과 스티커의 법선을 똑같이 회전해요. */
const L3=(()=>{
  const axes=[[1,0,0],[0,1,0],[0,0,1],[-1,0,0],[0,-1,0],[0,0,-1]];
  const solved=()=>seq(8,i=>({id:i,p:[1,2,4].map(m=>i&m?1:-1),
    faces:[1,2,4].map((m,j)=>{const color=i&m?j:j+3;return {color,n:axes[color]};})}));
  const init=()=>({step:0,cube:solved(),gap:0,moves:0,word:0,count:0});
  const same=(a,b)=>a.every((v,i)=>v===b[i]);
  function turn(cube,key){
    // 화면에서 +y는 왼쪽 아래를 향하므로 윗면의 시계 방향은 +x → +y예요.
    const axis=key.toUpperCase()==="R"?0:2, sign=key===key.toUpperCase()?-1:1;
    function rotate([x,y,z]){return axis===0?[x,sign*z,-sign*y]:[sign*y,-sign*x,z];}
    for(const c of cube) if(c.p[axis]===1){
      c.p=rotate(c.p);
      for(const f of c.faces) f.n=rotate(f.n);
    }
  }
  function changed(cube){
    return cube.filter(c=>c.faces.some(f=>!same(f.n,axes[f.color]))).length;
  }
  const words=["R","RU","RUru"];
  function run(S,word){
    for(const key of word) turn(S.cube,key);
    S.moves+=word.length;
  }
  function repeat(S){
    if(S.count&&!changed(S.cube)) reset(S);
    run(S,words[S.word]); S.count++;
    return changed(S.cube)!==0;
  }
  function drawCube(S){
    const B=[], d=55+S.gap;
    for(const c of S.cube){
      // 시선 방향에 놓인 두 조각이 겹치지 않도록 두 층을 좌우로 펼쳐요.
      const offset=c.p[2]*S.gap*1.9;
      const x=c.p[0]*d-50+offset, y=c.p[1]*d-50-offset, z=c.p[2]*d-50+S.gap;
      B.push({id:"piece"+c.id,x,y,z:z+110,w:100,d:100,h:100,tone:"dark thin"});
      for(const {color,n} of c.faces){
        const a=n.indexOf(1);
        if(a<0) continue;
        const id="sticker"+c.id+"_"+color;
        const base=[x+6,y+6,z+116],size=[88,88,88];
        base[a]+=94; size[a]=4;
        const sticker=(id,[x,y,z],[w,d,h],tone)=>({id,x,y,z,w,d,h,tone:tone+" thin"});
        B.push(sticker(id,base,size,["acc","","sun","bad","dark",""][color]));
        if(S.step===2&&c.id===7&&a===2) Object.assign(B.at(-1),{top:"고정",ts:26});
        if(color===5){
          const center=base.map((v,i)=>v+(i===a?4:24));
          B.push(sticker(id+"mark",center,size.map((v,i)=>i===a?3:40),"acc"));
        }
      }
    }
    return {B,V:[[-110,-110,220],[110,110,0]]};
  }
  const reset=S=>Object.assign(S,{moves:0,count:0,cube:solved()});
  const names=["R","U","R′","U′"];
  const nextKey=S=>S.moves%4;
  const cycle=S=>ctl(act("repeat","한 묶음 실행")+playBtn("repeat","돌아올 때까지",850,1));
  return {id:"cube",title:"루빅스 큐브",sub:"2×2 큐브를 돌리며 여덟 조각이 어디로 가는지 봐요.",legend:"무늬가 있는 면까지 여섯 색을 구분해요. 보이는 세 면을 그렸어요.",
    init,enter:S=>{fresh(init)(S);if(S.step===4) S.word=2;},
    changed:(S,k)=>{if(k==="word") reset(S);},
    acts:{...indexed("move",4,(S,i)=>run(S,"RUru"[i])),reset,repeat,part:S=>run(S,"RUru"[nextKey(S)])},
    goals:[["꼭짓점 조각과 스티커",0],["회전과 역회전",1],["서로 다른 상태 수",2],["주기와 교환자",4]],
    hud:S=>S.step===0?[["꼭짓점","8개"],["스티커","24장"],["틈",10+2*S.gap,1]]:
      S.step===2?[["자리 배치","5,040"],["방향","729"],["전체","3,674,160",1]]:
      [[S.step===3?"묶음":"회전",S.step===3?S.count:S.moves],["달라진 조각",changed(S.cube)+"개",1]],
    steps:[
      {n:"조각",k:tryIt,h:"한 조각에 색이 셋이에요",
       b:"<p>틈을 벌려 보세요. 2×2에는 꼭짓점 조각만 여덟 개 있어요. 3×3에는 색이 둘인 모서리 조각과 한 색인 면 중앙 조각도 있어요.</p>",
       c:S=>ctl(range("조각 사이","gap",S.gap,0,56,1,10+2*S.gap,"붙이기","벌리기")),scene:drawCube},
      {n:"돌리기",k:tryIt,h:"옆면의 색도 따라가요",
       b:"<p>오른쪽 면은 R, 윗면은 U예요. 그 면을 정면에서 볼 때 시계 방향으로 90° 돌려요. <b>′</b>가 붙으면 반대로 돌려요.</p>",
       c:S=>ctl(buttons("move",names)+'<div style="height:8px"></div>'+act("reset","처음으로",1))+"<p>R 다음에 R′를 눌러 보세요. 네 조각이 제자리로 돌아와요.</p>",scene:drawCube},
      {n:"경우의 수",k:"원리",h:"한 귀퉁이를 고정해 세요",
       b:"<p>통째로 돌린 건 같게 봐요. 한 조각을 고정하면 나머지 일곱 자리의 배치는 7×6×…×1가지예요.</p><p>여섯 조각의 방향은 각각 세 가지예요. 꼬인 양의 합이 3의 배수여야 해서 마지막 방향은 정해져요.</p>",
       scene:S=>drawCube({...S,gap:56})},
      {n:"주기",k:tryIt,h:"몇 번 만에 처음으로 돌아올까요?",
       b:"<p>같은 묶음을 반복해 처음 상태로 돌아오는 최소 횟수가 <b>주기</b>예요. R 한 번과 R 다음 U를 비교해 보세요.</p>",
       c:S=>ctl(picks("한 묶음","word",["R","R U"],S.word))+cycle(S)+(S.count&&!changed(S.cube)?"<p>처음으로 돌아왔어요. 주기는 "+S.count+"회예요.</p>":""),scene:drawCube},
      {n:"교환자",k:tryIt,h:"반대로 돌렸는데 왜 달라질까요?",
       b:"<p>R U R′ U′처럼 두 동작 뒤에 같은 순서로 역동작을 붙인 걸 <b>교환자</b>라고 해요. 완전히 되돌리려면 U′가 먼저 와야 해요.</p>",
       c:S=>ctl(act("part","다음 회전 · "+names[nextKey(S)])+act("reset","처음으로",1))+"<p>"+(nextKey(S)?names.slice(0,nextKey(S)).join(" ")+"까지 돌렸어요.":"네 번씩 끊어서 달라진 조각 수를 보세요.")+"</p>",scene:drawCube}
    ]};
})();

/* 4. 같은 판에서 최선의 응수와 무작위 응수를 비교해요. */
const L4=(()=>{
  const lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  const empty=".........", puzzle="XO..X.O..";
  const free=b=>seq(9).filter(i=>b[i]===".");
  const place=(b,i,t)=>b.slice(0,i)+t+b.slice(i+1);
  const other=t=>t==="X"?"O":"X";
  function result(b){
    for(const [i,j,k] of lines) if(b[i]!=="."&&b[i]===b[j]&&b[j]===b[k]) return b[i];
    return b.includes(".")?"":"무승부";
  }
  // 현재 차례 기준. 한 수 뒤에는 상대의 점수에 부호를 바꿔요.
  const scores=new Map();
  function solve(b,t){
    if(scores.has(b)) return scores.get(b);
    const end=result(b);
    const v=end?(end==="무승부"?0:-1):Math.max(...free(b).map(i=>-solve(place(b,i,t),other(t))));
    scores.set(b,v); return v;
  }
  solve(empty,"X");
  const value=(b,i,t)=>-scores.get(place(b,i,t));
  const label=v=>["패","무","승"][v+1];
  function best(b,t){
    const options=free(b);
    return options[argmax(options.map(i=>value(b,i,t)))];
  }
  const init=()=>({step:0,board:empty,choice:8,pick:4,stones:11,remain:11,took:0,n:0,wins:seq(9,()=>0)});
  function grid(b,hint=-1,showScores=false,playable=false,stats=null){
    const B=seq(9,i=>{
      const open=b[i]===".";
      const text=open?(stats&&stats.n?percent(stats.wins[i]/stats.n):showScores?(i+1)+" "+label(value(b,i,"X")):i+1):b[i];
      const block=tile("cell"+i,i%3*112-163,Math.floor(i/3)*112-163,102,102,text,
        i===hint?"sun":open?"":b[i]==="X"?"acc":"dark",open?(stats&&stats.n?23:31):48);
      if(playable&&open&&!result(b)) block.hit=["board",place(b,i,"X")];
      return block;
    });
    return {B};
  }
  function reply(S){
    if(!result(S.board)) S.board=place(S.board,best(S.board,"O"),"O");
  }
  const turnX=b=>free(b).length%2===1;
  const status=b=>result(b)?result(b)==="무승부"?"무승부":result(b)+" 승리":turnX(b)?"내 차례":"컴퓨터";
  const options=free(puzzle);
  function sample(S){
    for(const i of options) for(let j=0;j<100;j++){
      let b=place(puzzle,i,"X"),t="O";
      while(!result(b)){
        const a=free(b);
        b=place(b,a[Math.floor(Math.random()*a.length)],t); t=other(t);
      }
      if(result(b)==="X") S.wins[i]++;
    }
    S.n+=100;
  }
  const recommend=S=>options[argmax(options.map(i=>S.wins[i]))];
  function stones(S){
    const n=S.step===2?S.stones:S.remain;
    return {B:seq(n,i=>({...CYL,id:"stone"+i,x:i%4*86-162,y:Math.floor(i/4)*86-162,z:0,w:68,d:68,h:22,
      tone:i>=n-n%4?"sun":"acc",top:String(i+1),ts:24}))};
  }
  function take(S,i){
    S.remain-=i+1;
    S.took=S.remain?S.remain%4||1:0;
    S.remain-=S.took;
  }
  return {id:"strategy",title:"보드게임 전략",sub:"상대의 다음 수까지 생각하며 이기는 자리를 찾아봐요.",legend:"X가 먼저 둬요. 가로, 세로, 대각선으로 셋을 이으면 이겨요.",
    init,enter:fresh(init),changed:(S,k)=>{if(k==="pick") S.choice=options[S.pick]; if(k==="stones") S.stones=Math.round(S.stones);},
    acts:{reply,reset:fresh(init),...indexed("take",3,take),sample},
    goals:[["미니맥스로 상대의 최선 읽기",0],["컴퓨터와 틱택토 두기",1],["돌을 몇 개 남길지 찾기",3],["몬테카를로로 승률 추정하기",4]],
    hud:S=>{
      if(S.step===0) return [["내 수",S.choice+1+"번"],["최선끼리 두면",label(value(puzzle,S.choice,"X")),1]];
      if(S.step===1) return [["둔 수",9-free(S.board).length],["진행",status(S.board),1]];
      if(S.step===2) return [["돌",S.stones+"개"],["먼저 두면",S.stones%4?"승":"패",1]];
      if(S.step===3) return [["남은 돌",S.remain+"개"],["진행",S.remain?"내 차례":S.took?"컴퓨터 승":"내 승리",1]];
      return [["칸마다",S.n+"판"],["추천",S.n?recommend(S)+1+"번":"–",1]];
    },
    steps:[
      {n:"미니맥스",k:tryIt,h:"상대도 가장 좋은 수를 둬요",legend:"빈칸의 승·무·패는 그곳에 X를 둔 뒤의 결과예요.",
       b:"<p>셋을 먼저 이으면 이겨요. 끝까지 읽고 내 차례엔 내게 가장 좋은 결과를, 상대 차례엔 가장 나쁜 결과를 골라요. 이게 <b>미니맥스</b>예요.</p>",
       c:S=>ctl(picks("첫 칸부터 한 줄씩 1~9번이에요","pick",options.map(i=>i+1),options.indexOf(S.choice)))+"<p>"+(result(place(puzzle,S.choice,"X"))?"바로 대각선이 완성돼요.":"O의 최선 중 하나는 "+(best(place(puzzle,S.choice,"X"),"O")+1)+"번이에요.")+"</p>",
       scene:S=>grid(puzzle,S.choice,true)},
      {n:"대국",k:tryIt,h:"빈칸을 눌러 X를 놓아요",
       b:"<p>내가 한 수 두면 컴퓨터가 미니맥스로 O의 자리를 골라요. 둘 다 최선으로 두면 비겨요.</p>",
       c:S=>ctl(!result(S.board)&&!turnX(S.board)?act("reply","컴퓨터 응수 보기"):act("reset","새 판",1)),
       scene:S=>grid(S.board,-1,false,turnX(S.board))},
      {n:"돌 묶기",k:tryIt,h:"네 개씩 묶으면 길이 보여요",legend:"한 줄은 네 개예요. 노란 돌은 묶고 남은 돌이에요.",
       b:"<p>번갈아 1~3개씩 가져가고 마지막 돌을 가져가면 이겨요. 넷을 남기면 상대가 몇 개를 가져가든 나머지를 내가 가져갈 수 있어요.</p>",
       c:S=>ctl(range("시작할 돌","stones",S.stones,1,16,1,S.stones+"개",1,16))+"<p>"+(S.stones%4?"먼저 "+S.stones%4+"개를 가져가세요.":"상대가 최선으로 두면 져요.")+"</p>",scene:stones},
      {n:"돌 대결",k:tryIt,h:"상대와 합쳐 넷을 가져가요",legend:"내가 고르면 컴퓨터도 바로 가져가요.",
       b:"<p>11개에서 시작해요. 먼저 8개를 남기고, 그다음에는 상대가 하나를 가져가면 셋, 둘이면 둘을 가져가 보세요.</p>",
       c:S=>ctl(S.remain?buttons("take",["1개","2개","3개"].slice(0,S.remain)):act("reset","다시 두기"))+(S.took?"<p>컴퓨터가 "+S.took+"개를 가져갔어요.</p>":""),
       scene:S=>S.remain?stones(S):({B:row([{t:S.took?"컴퓨터 승리":"내 승리",tone:"sun"}])})},
      {n:"몬테카를로",k:tryIt,h:"무작위로 끝까지 둬 봐요",legend:"빈칸에 X를 먼저 뒀을 때의 승률이에요. 무승부는 승수에서 빼요.",
       b:"<p>각 빈칸에 X를 둔 뒤 양쪽이 무작위로 두면 얼마나 이길까요? 여러 판의 결과로 어림하는 방법을 <b>몬테카를로</b>라고 해요.</p>",
       c:S=>ctl(act("sample","칸마다 100판 더 두기"))+"<p>최선으로 막는 상대에게도 같은 승률이 나오리라는 보장은 없어요.</p>",
       scene:S=>grid(puzzle,S.n?recommend(S):-1,false,false,S)}
    ]};
})();

startApp("play",[L1,L2,L3,L4]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
