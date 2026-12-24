"use strict";

const [COIN,COUNTING,EXPECT,MONTY,LOTTO]=(()=>{
  // 같은 높이에 나란히 놓을 때는 두 바닥 축을 반대로 움직여요.
  const at=(art,id,u,v,o)=>part(art,id,u+v,v-u,o);
  SIZE.play1Coin=[90,90,14];
  ART.play1Coin=(w,d,h,o)=>{
    const r=w/2,m=mat(o,"sun");
    return cyl(r,r,0,r,h,m)+disc(r,r,h,r*.82,m[1])+disc(r,r,h,r*.73,m[0],NOL)
      +word(o.text,"T",r,r,h,w*.44,"#182942");
  };
  SIZE.play1Die=[74,74,74];
  ART.play1Die=(w,d,h,o)=>{
    const dots=[[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
    const pip=i=>w*(.22+.28*i);
    return cube(0,0,0,w,d,h,mat(o,"white"))+
      dots[o.n].map(j=>disc(pip(j%3),pip(Math.floor(j/3)),h,w*.083,"#203350",NOL)).join("")+
      word(o.n,"F",w/2,d,h/2,w*.49,"#172849");
  };
  SIZE.play1Door=[100,26,148];
  ART.play1Door=(w,d,h,o)=>cube(0,0,0,w,d,h,o.m==="sun"?MAT.sun:MAT.navy)
    +onF(6,0,w-12,h-7,d,o.open?"#172439":mat(o,"acc")[1])
    +(o.open?ico(o.win?"star":"x","F",w/2,d,h*.53,w*.59,o.win?"#ffc556":"#acbfd4",2,o.win?"#ffc556":"none"):
      onF(14,12,w-28,h-32,d,"none",'class="k"')+word(o.text,"F",w/2,d,h*.62,w*.35)+cube(w*.74,d,h*.36,9,8,9,MAT.sun));
  const prob=(a,b)=>{
    if(!b) return "아직 기록이 없어요";
    const p=100*a/b,t=+p.toFixed(p>0&&p<.01?8:2);
    return num(a)+"/"+num(b)+" ("+(p===t?"":"약 ")+t.toLocaleString("ko-KR",{maximumFractionDigits:8})+"%)";
  };
  const choose=(n,k)=>{
    let v=1;
    for(let i=1;i<=k;i++) v=v*(n-i+1)/i;
    return v;
  };
  const stepOf=(n,h,b,c,scene,r)=>({n,h,b:"<p>"+b+"</p>",k:c?"직접 해보기":"개념",c,scene,r,legend:SIM});
  const explain=(controls,t)=>ctl(controls)+"<p>"+t+"</p>";
  const slider=(label,key,v,min,max)=>range(label,key,v,min,max,1,v,min,max);
  const token=(id,u,v,text,m="sun",w=60,hit)=>at("play1Coin",id,u,v,{w,d:w,h:Math.ceil(w*.16),text:String(text),m,hit});
  const strip=(a,v,id="t",space=44)=>a.map((x,i)=>token(id+i,(i-(a.length-1)/2)*space,v,x,i%2?"teal":"sun",space));
  function plot(values,names,B=[],v=94,sp=86,focus=0){
    const L=[],max=Math.max(1,...values);
    values.forEach((a,i)=>{
      const bar=at("bar","freq"+i,(i-(values.length-1)/2)*sp,v,{w:sp*.57,d:sp*.48,h:3+125*a/max,m:i===focus?"sun":"acc",grow:1});
      B.push(bar);
      if(names) L.push(under(bar,String(names[i])));
    });
    return {B,L,V:[[v,v,145]]};
  }
  const lesson=(id,title,sub,key,init,acts,changed,hud,steps)=>({
    id,title,sub,key,legend:SIM,init:()=>({step:0,...init()}),enter:S=>Object.assign(S,init()),acts,changed,hud,steps,
    goals:[0,2,4,6].map(i=>[steps[i].h,i])
  });

  // 기존 다섯 단계 뒤에 세 눈의 합과 두 번의 사건을 붙여요.
  {
    const l=KEEP["chance"],old=l.changed;
    const ways=Array(16).fill(0);
    for(let a=1;a<=6;a++) for(let b=1;b<=6;b++) for(let c=1;c<=6;c++) ways[a+b+c-3]++;
    function roll(S,n){
      const r=rng(753+S.n);
      while(n--){
        S.faces=seq(S.step===5?3:2,()=>1+Math.floor(r()*6));
        const i=S.step===5?S.faces.reduce((a,b)=>a+b)-3:+(S.step===6?S.faces.every(x=>x===6):S.faces.includes(6));
        S.count[i]=(S.count[i]||0)+1;
        S.n++;
      }
    }
    l.changed=(S,k)=>k==="throwDice"?roll(S,1):old(S,k);
    const dice=S=>seq(S.step===5?3:2,i=>at("play1Die","dice"+i,(i-(S.step===5?1:.5))*74,-119,
      {n:S.n?S.faces[i]:i+2,m:i===1?"sun":"white",hit:["throwDice",1]}));
    const buttons=act("once","한 번 굴리기")+act("hundred","100번 더",1);
    const pair=(both)=>({
      ...stepOf(both?"두 번 모두":"하나라도",both?"두 번 다 6이 나오려면?":"한 번이라도 6이 나오려면?",
        both?"두 번의 결과를 주사위 두 개로 봐요. 서로 영향을 주지 않으니 <b>두 확률을 곱해요</b>. 1/6 × 1/6 = "+prob(1,36)+"예요.":
        "두 번 다 6이 아닌 짝은 5 × 5 = 25개예요. 전체에서 이 <b>반대 경우</b>를 빼면 두 번 다 6인 짝도 한 번만 세요.",
        S=>explain(buttons,(both?"성공은 (6, 6) 한 쌍이에요.":"1 − 25/36 = "+prob(11,36)+"예요.")+" 실험은 "+prob(S.count[1],S.n)+(S.n?"예요.":".")),
        S=>plot(S.count.slice(0,2),["실패","성공"],dice(S),106,105,1)),
      hud:S=>[["실험",num(S.n)+"회"],["성공",S.count[1]+"회",1]]
    });
    more(l,{init:{target:10},acts:{once:S=>roll(S,1),hundred:S=>roll(S,100)},goals:[["세 눈의 합과 두 번의 확률",0]],steps:[
      {...stepOf("세 눈의 합","가장 잘 나오는 합은 둘이에요",
        "공정한 주사위 셋을 따로 굴리면 216가지예요. 합은 3부터 18까지예요. 주사위를 누르면 합을 쌓아요. 노란 막대가 찾을 합이에요.",
        S=>explain(slider("찾을 합","target",S.target,3,18)+act("hundred","100번 굴리기"),
          "이론 "+prob(ways[S.target-3],216)+"<br>실험 "+prob(S.count[S.target-3]||0,S.n)),
        S=>{
          const g=plot(seq(16,i=>S.count[i]||0),null,dice(S),103,25,S.target-3);
          g.L=[under(g.B[S.target],"합 "+S.target,{dy:39})];
          return g;
        },"합이 10인 경우와 11인 경우가 각각 27가지로 가장 많아요."),
        hud:S=>[["굴린 횟수",S.n],["마지막 합",S.n?S.faces.reduce((a,b)=>a+b):"–",1]]},
      pair(true),pair(false)
    ]});
  }

  const coin=(()=>{
    const init=()=>({n:0,front:0,history:[],length:5,guess:-1,line:-1});
    function toss(S,n){
      const r=rng(101+S.n);
      while(n--){
        const f=r()<.5;
        S.n++; S.front+=+f;
        S.history.push(f?"앞":"뒤");
        if(S.history.length>60) S.history.shift();
      }
    }
    const sample=(n,seed)=>{
      const r=rng(seed);
      return seq(n,()=>r()<.5?"앞":"뒤");
    };
    const run=a=>Math.max(0,...(a.join("").match(/앞+|뒤+/g)||[]).map(x=>x.length));
    const line=sample(12,43),fake=Array.from("앞뒤앞앞뒤앞뒤뒤앞뒤앞뒤");
    const ribbon=(a,v,id="r",hit)=>a.map((x,i)=>token(id+i,(i-(a.length-1)/2)*34,v,x,x==="앞"?"sun":"teal",38,hit));
    const face=S=>token("flip",0,-118,S.history.at(-1)||"앞",S.history.at(-1)==="뒤"?"teal":"sun",114,["flip",1]);
    const graph=S=>plot([S.front,S.n-S.front],["앞 "+num(S.front),"뒤 "+num(S.n-S.front)],[face(S)],112,119);
    const one=act("toss","동전 던지기");
    return lesson("coin","동전 던지기의 착각","동전은 방금 나온 면을 기억할까요?","독립 연속 도박사의 착각 큰 수의 법칙",init,
      {toss:S=>toss(S,1),batch:S=>toss(S,500),sheet:S=>toss(S,60)},(S,k)=>{if(k==="flip") toss(S,1);},
      S=>S.step===3?[["앞면 연속",S.length+"회",1]]:S.step===5?[["선택",["윗줄","아랫줄"][S.line]||"–"]]:
        [["던진 횟수",num(S.n)],["최근 60회 안에서 최장",run(S.history)+"회",1]],[
      stepOf("다섯 번 뒤","앞앞앞앞앞, 다음은요?","동전에 수첩이 있다면 그동안 나온 면을 적어 두겠죠. 공정한 동전을 똑같이 던질 때 다음 면을 짐작해 보세요.",
        S=>explain(picks("다음에 더 잘 나올 면","guess",["앞","뒤","같아요"],S.guess),S.guess<0?"다섯 번의 기록은 이미 정해져 있어요.":(S.guess===2?"맞아요. ":"다시 생각해 봐요. ")+"각각 "+prob(1,2)+"예요."),
        S=>({B:[...ribbon(Array(5).fill("앞"),-65),token("guess",0,78,["앞","뒤","="][S.guess]||"?","white",96)]})),
      stepOf("한 번씩","지난번과 따로 봐요","앞선 결과가 다음 확률을 바꾸지 않으면 두 결과는 <b>독립</b>이에요. 그림의 동전을 눌러 보세요.",
        S=>explain(one,"앞면 비율 · "+prob(S.front,S.n)+"<br>다음 앞면 확률은 1/2 (50%)예요."),graph),
      stepOf("비율","횟수 차이와 비율은 달라요","많이 던지면 앞면 비율이 1/2 (50%) 근처에 있기 쉬워요. 앞뒤 횟수 차이도 줄어들까요?",
        S=>explain(act("batch","500번 더 던지기"),"앞면 "+prob(S.front,S.n)+"<br>횟수 차이는 "+num(Math.abs(2*S.front-S.n))+"회예요."),
        S=>{const g=graph(S);g.B[0]=token("flip",0,-147,S.history.at(-1)||"앞",S.history.at(-1)==="뒤"?"teal":"sun",86,["flip",1]);g.B.push(...ribbon(S.history.slice(-10),-42));return g;},"횟수 차이가 커져도 전체에서 차지하는 몫은 작아질 수 있어요."),
      stepOf("연속 길이","출발점을 먼저 정해요","지금부터 앞면만 나올 확률은 한 번 늘릴 때마다 반으로 줄어요. 긴 기록 중 어디서든 찾는 것과 달라요.",
        S=>explain(slider("연속 횟수","length",S.length,1,10),"앞면만 이어질 확률은 "+prob(1,2**S.length)+"예요."),
        S=>plot(seq(S.length,i=>2**-i),null,ribbon(Array(S.length).fill("앞"),-112),100,42,S.length-1)),
      stepOf("착각","밀린 뒷면이 있을까요?","앞면이 몰렸으니 뒷면이 나와 균형을 맞출 차례라고 믿는 게 <b>도박사의 착각</b>이에요.",
        S=>explain(one,"새 기록은 "+(S.n?S.history.slice(-8).join("")+"예요":"아직 없어요")+". 다음 뒷면은 1/2 (50%)예요."),
        S=>({B:[face(S),...ribbon(S.history.slice(-8),55)]})),
      stepOf("진짜 찾기","어느 줄을 동전으로 만들었을까요?","한 줄은 모의 동전을 던지고, 한 줄은 사람이 적었어요. 노랑은 앞면, 초록은 뒷면이에요.",
        S=>explain(picks("모의실험 기록","line",["윗줄","아랫줄"],S.line),S.line<0?"그림의 줄을 직접 눌러도 돼요.":(S.line===0?"맞아요. ":"이번엔 윗줄이에요. ")+"무늬만으로 확실히 가릴 수는 없어요."),
        S=>({B:[line,fake].flatMap((a,i)=>ribbon(a,i*122-61,"row"+i+"_",["line",i]).map(b=>({...b,z:S.line===i?22:0})))})),
      stepOf("줄무늬","우연도 무늬를 만들어요","한 줄에 10번씩 왼쪽부터 읽어요. 같은 색이 붙은 곳을 찾고 새 기록과 비교해 보세요.",
        S=>explain(act("sheet","60번 새로 던지기"),"한 면이 가장 길게 이어진 횟수는 "+run(S.history)+"회예요."),
        S=>({B:seq(6,i=>ribbon(S.history.slice(i*10,i*10+10),i*52-130,"r"+i+"_")).flat().concat(S.n?[]:ribbon(Array(10).fill("?"),0,"blank"))}))
    ]);
  })();
  const counting=(()=>{
    const init=()=>({tops:2,n:3,digits:3,group:5,branch:0,level:4});
    const people=(n,k)=>({B:seq(n,i=>at("person","kid"+i,(i%5-2)*52,Math.floor(i/5)*66-145,{m:i<k?"sun":"acc"}))});
    const pair=S=>slider("후보 수","n",S.n,3,7);
    const pairs=(S,order)=>{
      const B=[];
      for(let i=0;i<S.n;i++) for(let j=0;j<S.n;j++) if(order?i!==j:i<j)
        B.push(token("pair"+i+j,(j-(S.n-1)/2)*52,(i-(S.n-1)/2)*53,"ABCDEFG"[i]+"ABCDEFG"[j],i<j?"sun":"teal",52));
      return {B};
    };
    const counts=S=>[S.tops*3,S.n*(S.n-1),choose(S.n,2),10**S.digits,choose(S.group,3),6,choose(S.level,2)][S.step];
    return lesson("counting","경우의 수 세기","서로 바꿔도 같은 짝인지 먼저 살펴봐요.","곱셈 순열 조합 파스칼 삼각형 비밀번호",init,{},null,
      S=>[[S.step===6?"두 명 뽑기":"경우의 수",num(counts(S))+"가지",1]],[
      stepOf("옷 고르기","윗옷마다 바지가 세 벌이에요","옷장을 열어 보세요. 윗옷 한 벌에 바지 세 벌을 번갈아 입어요. 윗옷을 늘리면 세트는 몇 가지일까요?",
        S=>explain(slider("윗옷 수","tops",S.tops,1,4),"각 줄에 세 가지씩 있어요. "+S.tops+" × 3 = "+counts(S)+"가지예요."),
        S=>({B:seq(S.tops,i=>seq(3,j=>{
          const u=(j-1)*91,v=(i-(S.tops-1)/2)*92;
          return [at("person","look"+i+j,u,v,{m:["sun","acc","green","violet"][i],h:75,w:52,d:52}),at("bar","pantsBase"+i+j,u,v,{m:["navy","steel","card"][j],w:44,d:42,h:8,z:-8})];
        })).flat(2),L:seq(3,j=>({id:"pants"+j,x:(j-1)*91+193,y:193-(j-1)*91,z:0,dy:0,text:"바지 "+(j+1)}))})),
      stepOf("순열","대표와 부대표를 정해요","AB는 A가 대표이고 B가 부대표예요. BA와 달라요. 이렇게 순서가 있는 뽑기를 <b>순열</b>이라고 해요.",
        S=>explain(pair(S),"대표를 뽑으면 한 명이 빠져요. "+S.n+" × "+(S.n-1)+" = "+counts(S)+"가지예요."),S=>pairs(S,true)),
      stepOf("조합","둘이 한 팀이면 어때요?","이번에는 AB와 BA가 같은 팀이에요. 순서를 빼고 고르는 방법을 <b>조합</b>이라고 해요.",
        S=>explain(pair(S),"두 번씩 센 짝을 한 번씩 남겨요. "+S.n+" × "+(S.n-1)+" ÷ 2 = "+counts(S)+"가지예요."),S=>pairs(S,false)),
      stepOf("번호 자물쇠","같은 숫자를 다시 써도 돼요","자물쇠 바퀴마다 0부터 9까지 있어요. 비밀번호 첫 칸도 0이 될 수 있어요.",
        S=>explain(slider("자릿수","digits",S.digits,2,8),(S.digits<=3?Array(S.digits).fill(10).join(" × ")+" = ":"총 ")+num(counts(S))+"가지예요. 한 칸 늘면 열 배예요."),
        S=>({B:[at("safe","lock",0,-70,{w:125,d:96,h:119,m:"acc"}),...strip(Array(S.digits).fill("?"),100)]})),
      stepOf("반 친구","세 명을 뽑아 한 팀을 꾸려요","세 명이 서는 순서는 3 × 2 × 1 = 6가지예요. 역할이 같으면 이 여섯 줄을 한 팀으로 세요.",
        S=>explain(slider("학급 인원","group",S.group,3,30),(S.group===5?"5 × 4 × 3 ÷ 6 = ":"가능한 팀은 ")+num(counts(S))+"가지예요. 노랑은 한 예예요."),S=>people(S.group,3)),
      stepOf("나무 그림","갈래 끝을 하나씩 세요","음료 두 종류에 컵 크기는 세 가지예요. 나뭇가지처럼 선택을 펼치고 음료를 눌러 길을 따라가요.",
        S=>explain(picks("음료","branch",["물","주스"],S.branch),"선택한 쪽에 세 갈래, 다른 쪽에도 세 갈래예요. 끝은 여섯 곳이에요."),
        S=>{
          const root=at("person","root",0,-170,{}),B=[root],W=[];
          for(let i=0;i<2;i++){
            const m=i===S.branch?"sun":"steel",u=i?110:-110;
            const a=token("drink"+i,u,-42,i?"주스":"물",m,74,["branch",i]);
            B.push(a);W.push({from:root.id,to:a.id});
            for(let j=0;j<3;j++){
              const b=token("cup"+i+j,u+57*(j-1),123,"소중대"[j],m,54);
              B.push(b);W.push({from:a.id,to:b.id,tone:i===S.branch?"sun":"mute"});
            }
          }
          return {B,W};
        }),
      stepOf("삼각형","위의 두 수를 더해요","<b>파스칼 삼각형</b>은 맨 위를 0줄로 세요. 각 줄에서 왼쪽부터 0명, 1명, 2명을 뽑는 방법의 수예요.",
        S=>explain(slider("살펴볼 줄","level",S.level,2,6),"마지막 친구를 넣거나 빼요. "+choose(S.level-1,1)+" + "+choose(S.level-1,2)+" = "+counts(S)+"가지예요."),
        S=>({B:seq(S.level+1,i=>seq(i+1,j=>token("pas"+i+j,(j-i/2)*55,(i-S.level/2)*57,choose(i,j),i===S.level&&j===2?"sun":i===S.level-1&&[1,2].includes(j)?"teal":"white",54))).flat()}))
    ]);
  })();

  const expect=(()=>{
    const init=()=>({win:6,fee:2,prize:10,mode:0,n:0,total:0,freq:Array(6).fill(0),last:1});
    function roll(S,n){
      const r=rng(771+S.n);
      while(n--){
        const j=Math.floor(r()*6);
        S.freq[j]++;S.last=j+1;S.total+=S.last;S.n++;
      }
    }
    const graph=S=>plot(S.freq,seq(6,i=>i+1),[at("play1Die","die",0,-115,{n:S.last,hit:["roll",1]})],102,64,S.last-1);
    const average=S=>S.n?num1(S.total/S.n)+"점":"–";
    const die=act("single","한 번 굴리기");
    return lesson("expect","평균으로 얻는 값","한 판의 점수와 여러 판의 평균을 구별해요.","기댓값 평균 공정한 가격 경품",init,
      {single:S=>roll(S,1),many:S=>roll(S,500)},(S,k)=>{if(k==="roll") roll(S,1);},
      S=>[1,5,6].includes(S.step)?[["굴린 횟수",num(S.n)],["실험 평균",average(S),1]]:
        [["받는 점수의 기댓값",num1([S.win/2,0,2,S.prize/10,3][S.step])+"점",1]],[
      stepOf("반씩 나누기","점수를 고루 나눠 봐요","앞면이면 점수를 받고 뒷면이면 0점이에요. 각 점수에 나올 확률을 곱해 더한 값이 <b>기댓값</b>이에요.",
        S=>explain(slider("앞면 점수","win",S.win,1,10),"두 면이 각각 1/2 (50%)예요. "+S.win+" × 1/2 + 0 × 1/2 = "+S.win/2+"점이에요."),
        S=>plot([S.win,0,S.win/2],["앞","뒤","평균"],[token("heads",-90,-118,"앞"),token("tails",0,-118,"뒤","teal")],100,90,2)),
      stepOf("주사위","3.5라는 눈이 없는데요?","공정한 주사위의 각 눈은 "+prob(1,6)+"로 나와요. 여섯 눈을 더해 6으로 나누면 21 ÷ 6 = 3.5점이에요.",
        S=>explain(die,"막대는 눈별 횟수예요. "+(S.n?"방금 "+S.last+"점이 나왔어요.":"주사위를 눌러 보세요.")),graph),
      stepOf("참가 점수","몇 점을 내야 공평할까요?","여섯 눈 중 6이 나오면 12점, 나머지는 0점이에요. 받는 기댓값은 12 × 1/6 = 2점이에요.",
        S=>explain(slider("참가할 때 내는 점수","fee",S.fee,0,5),"평균으로 남는 값은 "+(2-S.fee)+"점이에요. "+(S.fee===2?"양쪽이 공평해요.":"2점을 내면 이 값이 0이에요.")),
        S=>plot([2,S.fee],["평균 보상","참가 점수"],[token("award",0,-99,12)],95,118)),
      stepOf("경품","큰 글씨 옆의 확률도 봐요","상점 뽑기 통에 같은 크기의 공이 열 개 있어요. 하나에만 경품 점수가 적혀 있고 나머지는 0점이에요.",
        S=>explain(slider("경품 점수","prize",S.prize,1,50),"경품 확률은 1/10 (10%)예요. 한 번의 기댓값은 "+S.prize/10+"점이에요."),
        S=>({B:seq(10,i=>token("ball"+i,(i%5-2)*67,Math.floor(i/5)*96-48,i?0:S.prize,i?"white":"sun",72))})),
      stepOf("같은 평균","평균만 보면 놓치는 게 있어요","매번 3점인 놀이와 0점 또는 6점을 반반씩 받는 놀이를 비교해 보세요. 막대는 가능한 두 상황의 점수예요.",
        S=>explain(picks("규칙","mode",["매번 3점","동전으로 결정"],S.mode),"기댓값은 둘 다 3점이에요. "+(S.mode?"한 판에 3점을 받을 수는 없어요.":"점수가 달라지지 않아요.")),
        S=>plot(S.mode?[0,6]:[3,3],["앞","뒤"],[token("rule",0,-97,S.mode?"?":3)],112,105)),
      stepOf("반복","평균이 어디로 갈까요?","주사위 눈만큼 점수를 받아요. 많이 굴릴수록 실험 평균이 3.5점 근처에 있을 가능성이 커져요.",
        S=>explain(act("many","500번 더 굴리기"),S.n?num(S.total)+"점 ÷ "+num(S.n)+"회 = "+average(S)+"이에요.":"여섯 막대의 높이도 비교해 보세요."),graph),
      stepOf("단 한 판","4점이 필요하다면요?","마지막 한 판에서 4점 이상이어야 통과해요. 평균 3.5점만 보고 통과 여부를 알 수 있을까요?",
        S=>explain(die,(S.n?S.last+"점으로 "+(S.last>=4?"통과했어요. ":"멈췄어요. "):"")+"4, 5, 6이면 통과해요. 확률은 3/6 (50%)예요."),
        S=>plot([S.freq.slice(0,3).reduce((a,b)=>a+b),S.freq.slice(3).reduce((a,b)=>a+b)],["멈춤","통과"],graph(S).B.slice(0,1),105,109,1))
    ]);
  })();
  const monty=(()=>{
    const init=()=>({first:-1,open:-1,star:-1,end:-1,n:0,stay:0,where:0,size:3,knows:0,info:0,rule:0});
    function start(S,i){
      const r=rng(829+S.n);
      S.first=i; S.star=Math.floor(3*r()); S.end=-1;
      const empty=[0,1,2].filter(j=>j!==i&&j!==S.star);
      S.open=empty[Math.floor(r()*empty.length)];
    }
    const other=S=>3-S.first-S.open;
    function finish(S,i){
      S.end=i;S.n++;S.stay+=+(S.first===S.star);
    }
    function click(S,i){
      if(S.first<0||S.end>=0) start(S,i);
      else if(i!==S.open) finish(S,i);
    }
    const doors=(first,open,star,active=false,v=0)=>seq(3,i=>at("play1Door","door"+i,(i-1)*94,v,
      {text:i+1,open:open===i||star>=0,win:i===star,m:i===first?"sun":"acc",hit:active?["door",i]:undefined}));
    const live=S=>doors(S.first,S.open,S.end>=0?S.star:-1,true,S.step===1?-79:20);
    const controls=S=>{
      const deciding=S.first>=0&&S.end<0;
      const buttons=[0,1,2].map(i=>{
        const opened=deciding&&i===S.open;
        const label=!deciding?"":opened?" · 빈 문":i===S.first?" · 유지":" · 바꾸기";
        return `<button type="button" data-set="door" data-val="${i}" aria-pressed="${deciding&&i===S.first}"${opened?" disabled":""}>${i+1}번${label}</button>`;
      });
      return `<div class="lb">${deciding?"마지막으로 고를 문":"처음 고를 문"}</div><div class="picks">${buttons.join("")}</div>`;
    };
    const result=S=>S.first<0?"그림에서 문 하나를 눌러 보세요.":S.end<0?(S.open+1)+"번은 비었어요. 노란 문을 지킬까요?":
      (S.end===S.star?"별을 찾았어요! ":"빈 문이에요. ")+"별은 "+(S.star+1)+"번에 있어요.";
    return lesson("monty","문 세 개 문제","빈 문을 누가 어떻게 열었는지 살펴봐요.","몬티 홀 조건부 확률 진행자 바꾸기",init,
      {hundred:S=>{
        const i=Math.max(0,S.first);
        for(let j=0;j<100;j++){start(S,i);finish(S,other(S));}
      }},(S,k)=>{if(k==="door") click(S,S.door);},
      S=>S.step<2?[["마친 판",S.n],["처음 선택",S.first<0?"–":(S.first+1)+"번",1]]:
        [["문 개수",S.step===3?S.size:3],["별",1,1]],[
      stepOf("문 고르기","별 하나가 숨어 있어요","숨바꼭질처럼 별이 문 하나에 숨어요. 세 자리의 확률은 같아요. 위치를 아는 진행자는 내가 고르지 않은 빈 문 하나를 꼭 열어요.",
        S=>explain(controls(S),result(S)),S=>({B:live(S)}),"열 수 있는 문이 둘이면 반반으로 고르고, 매번 바꿀 기회를 줘요."),
      stepOf("100판","같은 판을 두 방법으로 세요","처음 고른 문과 남은 다른 문 중 한 곳에 별이 있어요. 각 방법으로 별을 찾은 횟수를 쌓아요.",
        S=>explain(controls(S)+act("hundred","100판 더 비교하기"),S.n?"유지 "+prob(S.stay,S.n)+"<br>변경 "+prob(S.n-S.stay,S.n):result(S)),
        S=>plot([S.stay,S.n-S.stay],["유지 "+S.stay,"변경 "+(S.n-S.stay)],live(S),157,120,1)),
      stepOf("세 경우","처음에 틀려야 바꿔서 이겨요","1번을 골랐다고 해요. 별 위치를 바꿔 보세요. 처음부터 맞는 한 경우에만 유지가 이겨요.",
        S=>explain(picks("별 위치","where",["1번","2번","3번"],S.where),(S.where?"바꾸면 이겨요. ":"유지하면 이겨요. ")+"바꾸기 성공 확률은 "+prob(2,3)+"예요."),
        S=>{const B=doors(0,-1,S.where);return {B,L:B.map((b,i)=>under(b,i===0?"내 문":i===S.where?"별":"빈 문"))};}),
      stepOf("문 100개","빈 문을 잔뜩 열면요?","진행자가 내 문과 다른 문 하나만 남겨요. 처음에 틀렸다면 다른 쪽에 별이 남아요.",
        S=>explain(pickN("문 개수","size",[3,10,100],S.size,"개"),"유지 "+prob(1,S.size)+"<br>바꾸기 "+prob(S.size-1,S.size)),
        S=>plot([1,S.size-1],["내 문","나머지 묶음"],[at("play1Door","door0",-60,-95,{text:1,m:"sun"}),at("play1Door","rest",60,-95,{text:"?"})],138,119)),
      stepOf("진행자","모르고 열면 별도 보여요","1번을 골랐고 별은 2번에 있어요. 위치를 모르는 진행자가 2번과 3번 중 아무거나 열면 어떻게 될까요?",
        S=>explain(picks("진행자가 위치를","knows",["알아요","몰라요"],S.knows),S.knows?"2번을 열어 별이 드러날 확률은 1/2 (50%)예요.":"3번만 열어요. 별이 드러날 확률은 0/1 (0%)예요."),
        S=>({B:doors(0,S.knows?1:2,-1).map((b,i)=>({...b,win:i===1}))})),
      stepOf("조건","3번이 열린 판만 모아요","1번을 골랐어요. 위치를 아는 진행자가 3번을 열 확률은 별이 1번이면 반, 2번이면 전부, 3번이면 0이에요.",
        S=>explain(picks("별 위치별 경우의 수","info",["전체","3번을 연 판"],S.info),S.info?"남은 세 칸 중 두 칸이 2번이에요. 조건부 확률은 "+prob(2,3)+"예요.":"별 위치마다 두 칸씩 배정해요. 각각 "+prob(1,3)+"예요."),
        S=>plot(S.info?[1,2,0]:[2,2,2],["별 1번","별 2번","별 3번"],[],70,92,1)),
      stepOf("다른 규칙","우연히 빈 문을 열었다면?","내가 1번을 고른 뒤 친구가 나머지 중 하나를 무작위로 열었어요. 빈 문이 나온 판만 남겨 봐요.",
        S=>explain(picks("누가 열었나요?","rule",["모르는 친구","아는 진행자"],S.rule),S.rule?"빈 문을 골라 열어요. 바꾸면 "+prob(2,3)+"로 이겨요.":"여섯 경우 중 별이 보인 둘을 빼요. 유지와 변경이 각각 2/4 (50%)예요."),
        S=>plot(S.rule?[2,4]:[2,2],["유지 성공","변경 성공"],[at("person","host",0,-100,{h:86,m:S.rule?"acc":"green"})],110,115,1))
    ]);
  })();

  const lotto=(()=>{
    const total=choose(45,6),init=()=>({pool:6,times:1,kind:0,rank:6,scale:10,n:0,freq:Array(7).fill(0),last:[]});
    const group=S=>S.kind?[3,11,17,24,32,45]:[1,2,3,4,5,6];
    const target=()=>seq(6,i=>i+1);
    const ways=k=>choose(6,k)*choose(39,6-k);
    function draw(S,n){
      const r=rng(443+S.n),fixed=target(S);
      while(n--){
        const pool=seq(45,i=>i+1);
        S.last=seq(6,()=>pool.splice(Math.floor(r()*pool.length),1)[0]);
        S.freq[S.last.filter(i=>fixed.includes(i)).length]++;S.n++;
      }
    }
    const chance=prob(1,total);
    return lesson("lotto","복권은 왜 어려울까","숫자 여섯 개가 다 맞기 얼마나 어려운지 알아봐요.","복권 조합 당첨 확률 기댓값",init,
      {once:S=>draw(S,1),many:S=>draw(S,1000)},(S,k)=>{if(k==="number") draw(S,1);},
      S=>S.step===6?[["실험",num(S.n)+"회"],["여섯 개 일치",num(S.freq[6])+"회",1]]:
        [["가능한 묶음",num(S.step===0?choose(S.pool,3):total),1]],[
      stepOf("작은 추첨","순서를 바꿔도 한 묶음이에요","작은 통부터 볼까요? 서로 다른 번호 세 개를 꺼내요. 같은 셋을 나열하는 순서가 여섯 가지라서 6으로 나눠요.",
        S=>explain(slider("통 속 번호 수","pool",S.pool,3,9),S.pool+" × "+(S.pool-1)+" × "+(S.pool-2)+" ÷ 6 = "+choose(S.pool,3)+"가지예요."),
        S=>({B:[...strip(seq(S.pool,i=>i+1),-72),...strip([1,2,3],79,"out",65)]})),
      stepOf("여섯 번호","45개에서 여섯 개라면?","번호를 중복 없이 뽑고 각 묶음이 똑같이 가능하다고 해요. 정해 둔 한 묶음이 맞을 확률은 <b>"+chance+"</b>예요.",
        null,()=>({B:seq(45,i=>token("all"+i,(i%9-4)*45,(Math.floor(i/9)-2)*57,i+1,i<6?"sun":"white",49))})),
      stepOf("평균 몫","큰 상도 확률을 곱해 봐요","가상 놀이에서 여섯 개가 맞으면 100만 점, 아니면 0점이에요. 한 판에 1점을 쓴다면 평균으로 얼마나 남을까요?",
        S=>explain(pickN("계산할 판 수","times",[1,10,100],S.times,"판"),"평균 보상은 약 "+(1e6*S.times/total).toFixed(3)+"점이에요. 평균 손실은 약 "+(S.times*(1-1e6/total)).toFixed(3)+"점이에요."),
        S=>plot([S.times,1e6*S.times/total],["쓴 점수","평균 보상"],strip([S.times],-102,"cost",82),110,118)),
      stepOf("연속 번호","한 줄로 이어져도 같아요","1부터 6까지는 이상해 보이죠. 흩어진 번호도 딱 한 묶음을 미리 정하면 같은 확률이에요.",
        S=>explain(picks("정해 둔 한 묶음","kind",["연속","흩어짐"],S.kind),"어느 쪽도 "+chance+"예요."),S=>({B:strip(group(S),0,"set",68)}),
        "연속된 여섯 수 전체를 한데 모으면 1부터 시작하는 묶음부터 40부터 시작하는 묶음까지 40가지예요."),
      stepOf("상금 구조","일치 개수로 등수를 나눠요","가상 추첨은 6개, 5개, 4개가 맞을 때 큰 상부터 차례로 줘요. 맞는 번호와 빗나간 번호를 따로 골라 세요.",
        S=>explain(pickN("정확히 일치한 수","rank",[4,5,6],S.rank,"개"),"가능한 묶음은 "+num(ways(S.rank))+"개예요. 확률은 "+prob(ways(S.rank),total)+"예요."),
        S=>({B:seq(6,i=>token("match"+i,(i-2.5)*68,65,i<S.rank?"✓":"×",i<S.rank?"sun":"steel",69)).concat(at("pack","gift",0,-88,{m:"violet",w:S.rank*16,d:76,h:S.rank*13}))})),
      stepOf("작은 확률","백만 번이면 꼭 맞을까요?","독립된 추첨을 거듭해도 한 번도 안 맞을 수 있어요. 여섯 개가 다 맞는 횟수의 기댓값을 구해 봐요.",
        S=>explain(pickN("가상의 추첨 횟수","scale",[1,10,100],S.scale,"만 번"),"평균 "+(10000*S.scale/total).toFixed(4)+"회예요. 한 번을 보장하는 횟수가 아니에요."),
        S=>plot([10000*S.scale/total,1],["평균 횟수","한 번"],[],75,120,0)),
      stepOf("무료 실험","번호를 눌러 추첨해 봐요","위쪽 번호 중 하나를 누르면 여섯 개를 새로 뽑아요. 1~6과 몇 개가 같은지 왼쪽 0개부터 오른쪽 6개까지 쌓아요.",
        S=>explain(act("once","한 번 추첨")+act("many","1,000번 더",1),S.n?"최근 번호 · "+S.last.join(", ")+"<br>여섯 개 일치 비율 · "+prob(S.freq[6],S.n):"점수나 돈을 쓰지 않는 실험이에요."),
        S=>plot(S.freq,seq(7,i=>i+"개"),target(S).map((x,i)=>token("num"+i,(i-2.5)*63,-117,x,S.last.includes(x)?"sun":"white",68,["number",x])),108,59,6))
    ]);
  })();
  return [coin,counting,expect,monty,lotto];
})();
