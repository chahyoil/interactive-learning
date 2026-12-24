/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const disc=(id,x,y,z,w,h,tone)=>({id,x:x-w/2,y:y-w/2,z,w,d:w,h,tone,...CYL});
const slide=(S,key,label,a,b,unit="",step=1)=>range(label,key,S[key],a,b,step,S[key]+unit,a+unit,b+unit);
const choose=(S,key,label,opts)=>picks(label,key,opts,S[key]);
const example="설명을 위해 단순하게 만든 예시예요.";

// 같은 높이에서 나란히 비교할 수 있도록 대각선에 놓아요.
function columns(names,values,max){
  const B=values.map((v,i)=>{
    const x=(i-(values.length-1)/2)*110;
    return disc("col"+i,x,-x,0,80,Math.max(1,185*v/max),["acc","sun","dark"][i]);
  });
  return {B,L:B.map((b,i)=>above(b,names[i],{dy:-48})),V:[[0,0,245],[0,0,-50]]};
}

const L1=(()=>{
  const init=()=>({step:0,after:0,a:0,b:0,c:0,d:0,h:4,o:3,m:2});
  const formulas=S=>S.step===2?["CH₄","O₂","CO₂","H₂O"]:["H₂","O₂","H₂O"];
  const atoms={"H₂":"HH","O₂":"OO","H₂O":"HHO","CH₄":"CHHHH","CO₂":"COO"};
  function count(S){
    const sides=["",""];
    formulas(S).forEach((f,i)=>sides[+(i>=2)]+=atoms[f].repeat(S["abcd"[i]]+1));
    return [...new Set(sides.join(""))].map(e=>[e,...sides.map(s=>s.split(e).length-1)]);
  }
  function equation(S){
    const f=formulas(S), term=i=>(S["abcd"[i]]?S["abcd"[i]]+1:"")+f[i];
    return term(0)+" + "+term(1)+" → "+term(2)+(f.length===4?" + "+term(3):"");
  }
  function balance(S){
    const B=[],L=[],pairs=count(S);
    pairs.forEach(([e,l,r],i)=>{
      const x=(i-(pairs.length-1)/2)*112;
      [l,r].forEach((n,j)=>{
        const u=x+(j?21:-21);
        for(let k=0;k<n;k++) B.push(disc(e+j+"_"+k,u,-u,k*16,46,16,j?"sun":"acc"));
      });
      L.push({id:e,x,y:-x,z:0,dy:53,text:e+"  "+l+" : "+r,tone:l===r?"":"sun"});
    });
    return {B,L,V:[[0,0,218]]};
  }
  const controls=S=>ctl(formulas(S).map((f,i)=>'<div style="display:flex;align-items:center;justify-content:space-between;margin:5px 0">'+choose(S,"abcd"[i],(i<2?"왼쪽 ":"오른쪽 ")+f,["1","2","3"])+'</div>').join(""))+
    "<p>"+(count(S).every(([,a,b])=>a===b)?"모든 원자 수가 맞아요!":"노란 이름표의 두 수를 맞춰 보세요.")+"</p>";
  const water=S=>Math.min(S.h,2*S.o);
  return {id:"balance",title:"반응식 맞추기",sub:"원자를 하나씩 세어 물이 얼마나 생길지 알아봐요.",legend:"초록은 왼쪽, 노랑은 오른쪽의 원자 수예요.",
    init,enter:S=>Object.assign(S,init(),{step:S.step}),acts:{},
    goals:[["원자가 짝을 바꾸는 과정",0],["반응식의 계수",1],["먼저 떨어지는 재료",3],["주고받는 열",4]],
    hud:S=>S.step===0?[["분자",S.after?"2H₂O":"2H₂ + O₂",1],["총 원자","6개"]]:
      S.step<3?[["반응식",equation(S),1]]:
      S.step===3?[["생긴 물",water(S)+" mol",1],["남은 H₂",S.h-water(S)],["남은 O₂",S.o-water(S)/2]]:
      [["물",S.m+" mol"],["반응열 ΔH","−"+(285.8*S.m).toFixed(1)+" kJ",1]],
    steps:[
      {n:"짝 바꾸기",k:"직접 해보기",h:"사라진 원자가 있을까요?",legend:"작은 원판은 수소, 큰 원판은 산소예요.",
       b:"<p>수소 분자 둘과 산소 분자 하나가 물 분자 둘로 바뀌어요. 짝이 달라져도 <b>수소 원자 넷과 산소 원자 둘</b>은 그대로예요.</p>",
       c:S=>ctl(choose(S,"after","원자를 따라가 보세요",["반응 전","반응 후"])),
       scene:S=>{ const B=[],W=[];
         for(const i of [-1,1]){
           const x=111*i;
           const p=S.after?[[x,-x],[x-109,-x+14],[x+14,-x-109]]:
             [[36*i,-36*i],[x-22,-x+22],[x+22,-x-22]];
           p.forEach(([a,b],j)=>B.push({...disc("atom"+i+j,a,b,0,j?44:70,28,j?"sun":"acc"),top:j?"H":"O"}));
           for(const j of S.after?[1,2]:[2]) W.push({p:[p[S.after?0:1],p[j]].map(q=>[...q,14]),tone:"solid thick"});
         }
         if(!S.after) W.push({p:[[-36,36,14],[36,-36,14]],tone:"solid thick"});
         return {B,W}; }},
      {n:"물",k:"직접 해보기",h:"분자 앞의 수를 맞춰요",
       b:"<p>앞의 수를 <b>계수</b>라고 해요. 2H₂O에는 H가 넷, O가 둘이에요. 작은 숫자는 그대로 두세요.</p>",c:controls,scene:balance},
      {n:"메테인",k:"직접 해보기",h:"탄소까지 세어 봐요",
       b:"<p>메테인(CH₄)이 완전히 탈 때예요. 수소 넷에 맞춰 물부터 늘려 보세요.</p>",c:controls,scene:balance},
      {n:"한계 반응물",k:"직접 해보기",h:"어느 쪽이 먼저 떨어질까요?",legend:"기둥은 반응 뒤의 양이에요. 단위는 모두 mol이에요.",
       b:"<p>mol은 입자를 세는 큰 묶음이에요. H₂ 두 묶음에 O₂ 한 묶음이 필요해요. 먼저 다 쓰여 물의 양을 정하는 재료가 <b>한계 반응물</b>이에요.</p>",
       c:S=>ctl(slide(S,"h","수소",2,10," mol")+slide(S,"o","산소",1,5," mol"))+
         "<p>"+(S.h===2*S.o?"둘 다 꼭 맞게 다 써요.":(S.h<2*S.o?"수소":"산소")+"가 먼저 떨어져요.")+"</p>",
       scene:S=>columns(["남은 H₂","남은 O₂","생긴 물"],[S.h-water(S),S.o-water(S)/2,water(S)],10)},
      {n:"반응열",k:"직접 해보기",h:"물이 생기면 열이 나요",legend:"25 °C 표준 상태의 기체 수소와 산소, 액체 물 기준이에요.",
       b:"<p>일정한 압력에서 반응하며 주고받는 열을 살펴봐요. 물 1 mol이 생길 때 주변으로 약 285.8 kJ이 나가요. 그래서 <b>반응열의 부호는 음수</b>예요.</p>",
       c:S=>ctl(slide(S,"m","생기는 물",1,5," mol")),
       scene:S=>{const b=columns(["반응 전","반응 후","나간 열"],[5,5-S.m,S.m],5);return {...b,A:[{from:"col0",to:"col2",w:S.m/10}]};},
       r:"그림은 에너지 차이를 보려고 기준 높이를 임의로 잡았어요."}
    ]};
})();

const L2=(()=>{
  const init=()=>({step:0,t:0,E:35,T:298,cat:0,n:0,density:1});
  const rate=S=>Math.exp(50000/8.314*(1/298-1/S.T));
  const barrier=S=>S.cat?30:50;
  function hill(S){
    const peak=80+barrier(S)*3, B=[],W=[];
    const point=(x,z)=>[x,-x,z];
    const path=[point(-150,80),point(-95,80),point(0,peak),point(95,20),point(150,20)];
    W.push({p:path,tone:"solid thick"},{p:[point(-150,80),point(0,80),point(0,peak)],arrow:1});
    const u=Math.min(1,S.E/barrier(S)),x=-95*(1-u);
    B.push(disc("energy",x,-x,80+u*(peak-80),29,18,"sun"));
    if(S.step===2) B.push(disc("speed",198,-198,0,45,rate(S)*14,"acc"));
    return {B,W,V:[point(0,290),point(0,-10)],L:[...(S.step===2?[above(B[1],"k "+rate(S).toFixed(2)+"배",{dy:-42})]:[]),{id:"peak",x:0,y:0,z:peak,dy:-56,text:barrier(S)+" kJ/mol"}]};
  }
  const N=S=>S.n+1;
  const field=S=>({
    B:seq(4*(1+S.density),i=>{
      const row=Math.floor(i/4),col=(i%4+row+1)%5;
      return disc("a"+i,(col-2)*66,(row-1.5)*66,0,32,16,"acc");
    }).concat(seq(4,i=>disc("b"+i,(i-2)*66,(i-1.5)*66,0,26,16,"sun"))),
    W:[[[-165,-132],[165,-132],[165,132],[-165,132],[-165,-132]]]
  });
  return {id:"speed",title:"빨라지는 반응",sub:"한 번의 충돌에서 시작해 반응 속도를 바꿔 봐요.",legend:example,
    init,enter:S=>Object.assign(S,init(),{step:S.step,E:S.step===3?40:35}),
    acts:{run:(S,dt)=>{S.t=(S.t+dt/3)%1;}},
    goals:[["충돌과 활성화 에너지",0],["온도에 따른 속도 변화",2],["촉매가 하는 일",3],["농도와 표면적",4]],
    hud:S=>[
      [["중심 거리",Math.round(80+240*Math.abs(Math.cos(Math.PI*S.t)))+" 칸",1]],
      [["충돌 에너지",S.E+" kJ/mol"],["장벽",S.E>=50?"통과 가능":"부족",1]],
      [["절대 온도",S.T+" K"],["속도 상수 비",rate(S).toFixed(2)+"배",1]],
      [["활성화 에너지",barrier(S)+" kJ/mol",1],["평형량","같음"]],
      [["A 입자",4*(S.density+1)],["가능한 A·B 쌍",16*(S.density+1),1]],
      [["조각",N(S)**3+"개"],["겉넓이",6*N(S)+" cm²",1]]
    ][S.step],
    steps:[
      {n:"충돌",k:"직접 해보기",h:"부딪쳐도 튕겨 나와요",
       b:"<p>두 입자가 만나야 서로 결합할 수 있어요. 하지만 방향이 맞지 않거나 에너지가 모자라면 그림처럼 다시 멀어져요.</p>",
       c:S=>ctl(playBtn("run","충돌 보기",16)),
       scene:S=>{
         const gap=40+120*Math.abs(Math.cos(Math.PI*S.t));
         const B=[-1,1].map(i=>({...disc("pair"+i,i*gap,0,0,80,38,i<0?"acc":"sun"),rot:i*S.t*Math.PI*2}));
         const W=[-1,1].map(i=>{
           const dir=S.t<.5?-i:i;
           return {p:[-28,28].map(d=>[i*gap+dir*d,0,102]),tone:"solid",arrow:1};
         });
         return {B,W,V:[[-200,-40,120],[200,40,0]]};
       }},
      {n:"문턱",k:"직접 해보기",h:"넘어야 할 언덕이 있어요",
       b:"<p>세로 높이가 에너지예요. 출발점에서 꼭대기까지 필요한 에너지를 <b>활성화 에너지</b>라고 해요. 노란 입자를 꼭대기까지 올려 보세요.</p>",
       c:S=>ctl(slide(S,"E","충돌 에너지",10,50," kJ/mol")),scene:hill},
      {n:"온도",k:"직접 해보기",h:"10 K 올리면 얼마나 빨라질까요?",
       b:"<p>뜨거워지면 문턱을 넘는 입자가 늘어요. 초록 기둥은 반응 속도를 정하는 수 <b>k</b>가 298 K 때의 몇 배인지 보여 줘요.</p>",
       c:S=>ctl(slide(S,"T","절대 온도",288,338," K"))+"<p>아레니우스 식 k = A exp(−Eₐ/RT)에 Eₐ = 50,000 J/mol, R = 8.314를 넣어요. 앞의 A는 같아서 비를 구할 때 지워져요.</p>",scene:hill},
      {n:"촉매",k:"직접 해보기",h:"낮은 길로 더 빨리 가요",
       b:"<p><b>촉매</b>는 활성화 에너지가 낮은 길을 열어요. 40 kJ/mol로도 넘을 수 있나요?</p><p>양쪽 반응을 모두 빠르게 해요. 출발점과 끝점의 에너지, 평형에서 얻는 양은 그대로예요.</p>",
       c:S=>ctl(choose(S,"cat","반응 경로",["촉매 없이","촉매 넣기"])),scene:hill},
      {n:"농도",k:"직접 해보기",h:"만날 짝이 늘어나요",
       b:"<p>같은 부피 안에 입자가 많으면 <b>농도</b>가 높아요. 노란 B 넷은 그대로 두고 초록 A만 늘려 보세요. A가 두 배면 가능한 짝도 두 배예요.</p>",
       c:S=>ctl(choose(S,"density","A의 농도",["1배","2배","3배","4배"])),scene:field},
      {n:"표면적",k:"직접 해보기",h:"쪼개면 안쪽이 드러나요",
       b:"<p>한 변이 1 cm인 고체를 잘라 떼어 놓아요. 부피는 그대로지만 새로 생긴 면에도 입자가 부딪칠 수 있어 표면 반응이 빨라질 수 있어요.</p>",
       c:S=>ctl(choose(S,"n","한 변을 몇 등분할까요?",["1","2","3","4"]))+"<p>조각마다 한 면의 넓이는 1/"+N(S)**2+" cm²예요. 여섯 면과 조각 수를 곱해요.</p>",
       scene:S=>{const n=N(S),w=152/n,d=w+26,a=-(d*n-26)/2;
         return {B:seq(n**3,i=>({id:"cube"+i,x:a+i%n*d,y:a+Math.floor(i/n)%n*d,z:Math.floor(i/n/n)*d,w,d:w,h:w,tone:"acc"}))};}}
    ]};
})();

const L3=(()=>{
  const init=()=>({step:0,pool:Array(60).fill(0),forward:0,back:0,t:0,k:1,add:0,P:1,temp:1});
  const sum=S=>S.pool.reduce((a,b)=>a+b,0);
  const K=S=>[.5,2,4][S.k];
  function particles(S){
    return {B:S.pool.map((v,i)=>disc("m"+i,(i%10-4.5)*35,(Math.floor(i/10)-2.5)*35,0,25,v?17:9,v?"sun":"acc")),
      V:[[-180,-110,18],[180,110,0]]};
  }
  const equilibrium=S=>columns(["A","B"],[60/(1+K(S)),60*K(S)/(1+K(S))],60);
  // N₂ + 3H₂ ⇌ 2NH₃. 처음 1,3,0 mol에서 진행량 x를 찾아요.
  function ammonia(S){
    const p=[1,2,4][S.P],k=[4,1,.25][S.temp];
    let lo=0,hi=1;
    for(let i=0;i<50;i++){
      const x=(lo+hi)/2;
      const q=(2*x*(4-2*x))**2/(27*(1-x)**4*p*p);
      if(q<k) lo=x; else hi=x;
    }
    return [1-lo,3*(1-lo),2*lo];
  }
  const factory=S=>columns(["N₂","H₂","NH₃"],ammonia(S),3);
  const play=S=>ctl(playBtn("swap","시간 보내기",450)+act("once","한 번",1));
  function swap(S){
    S.forward=S.back=0;
    S.pool=S.pool.map(v=>{
      if(Math.random()>=(v ? .1 : .2)) return v;
      if(v) S.back++; else S.forward++;
      return 1-v;
    });
    S.t++;
  }
  return {id:"equilibrium",title:"오고 가는 평형",sub:"입자 하나하나는 바뀌는데 전체 비율이 유지되는 까닭을 찾아요.",legend:"초록 A와 노랑 B가 무작위로 바뀌는 모형이에요.",
    init,enter:S=>{Object.assign(S,init(),{step:S.step});if(S.step===1) S.pool.fill(1,20);},
    acts:{swap,once:swap},
    goals:[["입자별 무작위 반응",0],["두 방향의 속도",1],["평형 상수",2],["평형을 옮기는 조건",3]],
    hud:S=>S.step<2?[["A / B",(60-sum(S))+" / "+sum(S),1],["A → B",S.forward],["B → A",S.back]]:
      S.step===2?[["K",K(S),1],["A",60/(1+K(S))],["B",60*K(S)/(1+K(S))]]:
      S.step===3?[["처음 B",40],["새 평형 B",40+2*S.add,1]]:
      [["평형 N₂",ammonia(S)[0].toFixed(2)],["평형 NH₃",ammonia(S)[2].toFixed(2)+" mol",1]],
    steps:[
      {n:"양방향",k:"직접 해보기",h:"A에서 B로, 또 거꾸로",
       b:"<p><b>A ⇌ B</b>에서 화살표 둘은 양쪽으로 반응한다는 뜻이에요. 한 번에 A는 20%, B는 10% 확률로 바뀌어요. 처음엔 모두 A예요.</p>",
       c:S=>play(S)+"<p>"+S.t+"번 지났어요. 노란 입자가 40개 근처에서 오르내리는지 보세요.</p>",scene:particles},
      {n:"동적 평형",k:"직접 해보기",h:"멈추지 않아도 균형이 맞아요",
       b:"<p>A 20개, B 40개에서 시작해요. 한 번에 평균 20 × 0.2 = 4개가 가고 40 × 0.1 = 4개가 돌아와요.</p><p>두 방향의 <b>평균 속도</b>가 같아진 상태가 동적 평형이에요.</p>",
       c:S=>play(S)+"<p>이번에는 "+S.forward+"개가 가고 "+S.back+"개가 돌아왔어요. 한 번씩 보면 다를 수 있어요.</p>",scene:particles},
      {n:"평형 상수",k:"직접 해보기",h:"같은 수여야 할까요?",legend:example,
       b:"<p>대괄호는 농도를 뜻해요. A ⇌ B의 <b>평형 상수 K</b>는 평형에서 [B]/[A]예요. 앞의 모형은 K가 2라서 B가 A의 두 배예요.</p>",
       c:S=>ctl(choose(S,"k","K가 다른 반응을 골라요",["0.5","2","4"])),scene:equilibrium},
      {n:"농도",k:"직접 해보기",h:"A를 더 넣으면 어떻게 될까요?",legend:"같은 부피에서 새 평형의 평균 개수를 구한 예시예요.",
       b:"<p>평형을 흔들면 그 변화를 줄이는 쪽으로 반응해요. <b>르샤틀리에 원리</b>예요. A를 더 넣으면 일부가 B로 바뀌어 농도비가 다시 2가 돼요.</p>",
       c:S=>ctl(choose(S,"add","A를 더 넣어요",["0개","3개","6개","9개"]))+"<p>A "+(20+3*S.add)+"개 중 "+(2*S.add)+"개만큼이 B로 바뀐 셈이에요.</p>",
       scene:S=>columns(["A","B"],[20+S.add,40+2*S.add],60)},
      {n:"압력",k:"직접 해보기",h:"기체 네 몫이 두 몫으로",legend:"이상 기체 모형이에요. 평형 상수는 예시 값이에요.",
       b:"<p><b>N₂ + 3H₂ ⇌ 2NH₃</b></p><p>질소와 수소로 암모니아를 만들어요. 온도를 유지하며 부피를 줄이면 압력이 올라가요. 기체 분자 수가 줄어드는 오른쪽이 유리해져요.</p>",
       c:S=>ctl(choose(S,"P","평형 압력",["1 bar","2 bar","4 bar"]))+"<p>처음에 질소 1 mol, 수소 3 mol을 넣었어요.</p>",scene:factory},
      {n:"온도",k:"직접 해보기",h:"열을 내는 쪽은 추울 때 유리해요",legend:"압력은 2 bar로 같고 온도별 평형 상수는 예시예요.",
       b:"<p>암모니아가 생길 때 열이 나요. 온도를 올리면 열을 흡수하는 역반응 쪽으로 평형이 옮겨 가요. 이번에는 K 자체가 바뀌어요.</p>",
       c:S=>ctl(choose(S,"temp","온도",["낮게","중간","높게"]))+"<p>낮은 온도에서는 반응이 느려요. 공장에서는 생산 속도까지 고려해 온도를 정하고 촉매도 써요.</p>",scene:factory}
    ]};
})();

const L4=(()=>{
  const init=()=>({step:0,p:4,weak:0,v:0,dose:0,item:0});
  const ph=h=>-Math.log10(h);
  const samples=["레몬즙","커피","우유","순수한 물","비눗물"];
  const acid=S=>S.weak?(Math.sqrt(1.8e-5**2+4*1.8e-5*.01)-1.8e-5)/2:.01;
  // [H+] − Kw/[H+] = 과량 산 농도. 염기 쪽은 상쇄 오차를 피해 풀어요.
  function titrate(v){
    const c=.1*(25-v)/(25+v),d=Math.hypot(c,2e-7);
    return ph(c>=0?(d+c)/2:2e-14/(d-c));
  }
  const buffer=S=>4.76+Math.log10((10-S.dose)/(10+S.dose));
  const plain=S=>S.dose?ph(S.dose*.001):7;
  const value=S=>[ph(10**(-S.p)),ph(acid(S)),titrate(S.v),titrate(S.v),buffer(S),[2,5,6.6,7,10][S.item]][S.step];
  function scale(S){
    const v=value(S),B=seq(15,i=>{
      const x=20*(i-7);
      return disc("ph"+i,x,-x,0,26,12,i<7?"sun":i>7?"acc":"dark");
    });
    const x=20*(v-7),b=disc("pin",x,-x,12,23,90,"dark");
    const ticks=[0,7,14].map(i=>({id:"tick"+i,x:20*(i-7),y:20*(7-i),z:0,dy:43,text:["0 산성","7 중성","14 염기성"][i/7]}));
    return {B:[...B,b],L:[above(b,"pH "+v.toFixed(2),{dy:-38}),...ticks]};
  }
  function curveScene(S){
    const point=v=>[6*(v-25),-6*(v-25),18*titrate(v)];
    const [x,y,z]=point(S.v);
    const vs=[...seq(101,i=>i/2),...seq(21,i=>(2490+i)/100),...[-1,1].flatMap(sign=>seq(6,i=>25+sign*10**(-i-1)))].sort((a,b)=>a-b);
    return {B:[disc("pin",x,y,z-9,22,18,"sun")],
      W:[{p:[[-150,150,252],[-150,150,0],[150,-150,0]],tone:"solid"},
        [[-150,150,126],[150,-150,126]],[[0,0,0],[0,0,252]],
        {p:vs.map(point),tone:"acc thick"}],
      L:[0,25,50].map(v=>({id:"v"+v,x:6*(v-25),y:-6*(v-25),z:0,dy:35,text:v+" mL"})).concat([7,14].map(p=>({id:"ph"+p,x:-191,y:191,z:p*18,dy:0,text:"pH "+p})))};
  }
  const titration="가로는 넣은 염기 양, 세로는 pH 0~14예요. 가로 점선은 pH 7이에요.";
  return {id:"acid",title:"산과 염기",sub:"수소 이온 농도에서 시작해 중화 곡선을 따라가요.",legend:"25 °C 묽은 용액으로 단순화했어요. 노랑은 산성, 초록은 염기성이에요.",
    init,enter:S=>Object.assign(S,init(),{step:S.step,v:S.step===3?25:0}),acts:{},
    goals:[["pH 한 칸의 크기",0],["산의 세기",1],["중화점 근처의 변화",2],["완충 용액",4],["생활 속 pH",5]],
    hud:S=>S.step===4?[["물 pH",plain(S).toFixed(2)],["완충액 pH",buffer(S).toFixed(2),1]]:
      [["[H⁺] (mol/L)",(10**(-value(S))).toExponential(2)],["pH",value(S).toFixed(2),1]],
    steps:[
      {n:"열 배",k:"직접 해보기",h:"pH 한 칸은 열 배예요",
       b:"<p>물속 수소 이온의 농도를 [H⁺]로 써요. <b>pH = −log₁₀[H⁺]</b>예요. 농도가 10배가 되면 pH는 1 작아져요.</p>",
       c:S=>ctl(range("수소 이온 농도","p",S.p,2,12,1,"10⁻"+String(S.p).split("").map(d=>"⁰¹²³⁴⁵⁶⁷⁸⁹"[d]).join("")+" mol/L","진하게","묽게"))+"<p>1.00e-4처럼 쓴 수는 1.00 × 10⁻⁴이에요. pH 4에서 3으로 옮겨 보세요.</p>",scene:scale},
      {n:"산의 세기",k:"직접 해보기",h:"농도가 같아도 pH가 달라요",legend:"아세트산의 산 해리 상수는 약 1.8 × 10⁻⁵로 잡았어요.",
       b:"<p>산이 물에서 H⁺를 내놓으며 이온으로 갈라지는 걸 <b>해리</b>라고 해요. 강산은 거의 전부, 약산은 일부만 해리돼요.</p>",
       c:S=>ctl(choose(S,"weak","둘 다 0.01 mol/L예요",["강산","약산 · 아세트산"]))+"<p>해리된 비율은 약 "+(acid(S)*10000).toFixed(1)+"%예요.</p>",
       scene:S=>columns(["해리","미해리"],[acid(S),.01-acid(S)],.01)},
      {n:"적정",k:"직접 해보기",h:"조금씩 넣으며 pH를 재요",legend:titration,
       b:"<p>강산 25 mL에 농도를 아는 강염기를 조금씩 넣어요. 딱 맞게 반응할 때까지 넣은 양으로 상대의 농도를 알아내는 걸 <b>적정</b>이라고 해요. H⁺와 OH⁻는 하나씩 만나 물이 돼요.</p>",
       c:S=>ctl(slide(S,"v","강염기",0,50," mL",.5))+"<p>두 용액의 H⁺와 OH⁻ 농도는 섞기 전에 각각 0.1 mol/L예요.</p>",scene:curveScene},
      {n:"중화점",k:"직접 해보기",h:"한 방울 차이가 커요",legend:titration,
       b:"<p>25 mL에서 산과 염기의 양이 딱 맞아요. 이때는 물 자체에서 생기는 이온까지 세면 25 °C에서 pH가 7이에요.</p>",
       c:S=>ctl(slide(S,"v","중화점 근처",24.9,25.1," mL",.01))+"<p>"+(S.v===25?"중화점이에요.":S.v<25?"산이 조금 남았어요.":"염기가 조금 남았어요.")+"</p>",scene:curveScene},
      {n:"완충",k:"직접 해보기",h:"산을 넣어도 덜 변해요",legend:"각각 1 L에 넣어요. 부피 변화는 무시한 근삿값이에요.",
       b:"<p><b>완충 용액</b>에는 약산과 그 짝인 염기가 함께 있어요. 염기가 들어온 H⁺를 받아 주니 pH가 조금만 내려가요.</p>",
       c:S=>ctl(slide(S,"dose","더한 강산",0,4," mmol"))+"<p>처음에 아세트산과 그 짝이 각각 10 mmol씩 있어요. 1 mmol은 0.001 mol이에요.</p>",
       scene:S=>columns(["물","완충액"],[plain(S),buffer(S)],7)},
      {n:"생활 속",k:"직접 해보기",h:"우유는 어느 쪽일까요?",legend:"대략적인 pH예요. 제품과 온도에 따라 달라져요.",
       b:"<p>25 °C에서 pH 7은 중성, 그보다 작으면 산성, 크면 염기성이에요.</p>",
       c:S=>ctl(choose(S,"item","생활 속 물질",samples))+"<p><b>염소계 표백제와 산성 세제를 섞지 마세요.</b></p>",scene:scale}
    ]};
})();

const L5=(()=>{
  const init=()=>({step:0,move:0,protect:0,n:2});
  const zn=-.76,cu=.34;
  function cell(S){
    const moved=S.step===0?S.move:1,B=[],L=[];
    for(const i of [-1,1]){
      const x=i*105,y=-x;
      B.push(disc("cup"+i,x,y,0,148,92,""),
        disc("liquid"+i,x,y,92,134,3,"acc"),
        {id:"plate"+i,x:x-35,y:y-14,z:95,w:70,d:28,h:98,face:i<0?"Zn":"Cu",tone:i<0?"dark":"sun"});
      L.push({id:"label"+i,x,y,z:260,dy:-50,text:S.step===0?(i<0?"산화":"환원"):(i<0?"−0.76 V":"+0.34 V")});
    }
    for(let i=0;i<2;i++){
      const x=(moved?69:-69)+i*20-10;
      B.push(disc("electron"+i,x,-x,253,21,14,"dark"));
    }
    const W=[{p:[[-105,105,193],[-105,105,260],[105,-105,260],[105,-105,193]],tone:"solid"},
      {p:[[-18,18,260],[18,-18,260]],tone:"solid",arrow:1},
      {p:[[-68,68,95],[-68,68,138],[-61,61,150],[61,-61,150],[68,-68,138],[68,-68,95]],tone:"solid thick",over:1}];
    return {B,L,W};
  }
  function rust(S){
    const B=[{id:"fe",x:-172,y:-60,z:0,w:344,d:120,h:58,face:"철",tone:"dark"}];
    if(S.protect) B.push({id:"zn",x:-172,y:-60,z:58,w:100,d:120,h:42,face:"아연"});
    for(let i=0;i<10;i++){
      const x=S.protect?-150+i%2*49:-143+i%5*67+9*Math.sin(i*3.8),y=S.protect?Math.floor(i/2)*22-44:Math.floor(i/5)*50-25+11*Math.cos(i*4);
      B.push(disc("spot"+i,x,y,S.protect?100:58,18+i%3*2,2+i%3,S.protect?"sun":"bad"));
      B.at(-1).p=gearP(5+i%3,.14);
      B.at(-1).rot=i*1.7;
    }
    return {B};
  }
  function bath(S){
    const gas=S.step===3,W=[],L=[];
    const B=[{id:"bath",x:-218,y:-82,z:0,w:436,d:164,h:48,face:gas?"물과 전해질":"구리 이온이 든 용액",tone:"acc"}];
    for(const i of [-1,1]){
      B.push({id:"rim"+i,x:-218,y:i<0?-82:74,z:48,w:436,d:8,h:10,tone:"thin"},
        {id:"end"+i,x:i<0?-226:218,y:-90,z:0,w:8,d:180,h:58,tone:"thin"});
      const x=i*130,h=gas?60:122;
      const b={id:"plate"+i,x:x-44,y:-20,z:48,w:88,d:40,h,face:gas?(i<0?"−":"+"):"",tone:i<0?"dark":"sun"};
      B.push(b);
      if(gas){
        const n=S.n*(i<0?2:1);
        // 기체는 거꾸로 세운 눈금관 위쪽부터 1 mL씩 모여요.
        B.push(disc("gas"+i,x,0,276-16*n,54,16*n,i<0?"acc":"sun"));
        const pt=(u,z)=>[x+u,-u,z];
        W.push({p:[pt(-23,99),pt(-23,276),pt(-17,289),pt(0,295),pt(17,289),pt(23,276),pt(23,99)],tone:"solid"});
        for(let j=1;j<=10;j++) W.push({p:[pt(23,276-16*j),pt(j%5?18:14,276-16*j)],tone:"solid",over:1});
        L.push(above(b,(i<0?"수소 ":"산소 ")+n+" mL",{z:295,dy:-34}));
      }else{
        L.push(above(b,i<0?"− 물체":"+ 구리판",{dy:-52}));
        for(let j=0;j<(i<0?S.n:4-S.n);j++) B.push({id:"coat"+(i<0?j:3-j),x:x-44,y:20+6*j,z:48,w:88,d:6,h,face:j===S.n-1&&i<0?"Cu":"",tone:"sun thin"});
      }
    }
    return {B,L,W,V:[[-130,0,gas?330:230],[130,0,230]]};
  }
  return {id:"redox",title:"전자를 주고받는 반응",sub:"아연이 내놓은 전자를 따라 전지와 금속 표면을 살펴봐요.",legend:"위쪽은 전자가 지나는 도선, 아래쪽은 이온이 오가는 소금 다리예요.",
    init,enter:S=>Object.assign(S,init(),{step:S.step,n:S.step===4?0:2}),acts:{},
    goals:[["산화와 환원의 짝",0],["표준 전압 계산",1],["철을 지키는 금속",2],["전기 분해와 도금",3]],
    hud:S=>[
      [["이동한 전자",2*S.move+"개",1],["구리 원자 생성",S.move+"개"]],
      [["표준 전압",(cu-zn).toFixed(2)+" V",1]],
      [["먼저 산화",S.protect?"아연":"철",1]],
      [["수소",2*S.n+" mL",1],["산소",S.n+" mL"]],
      [["받은 전자",2*S.n+" mol"],["붙은 구리",(63.55*S.n).toFixed(2)+" g",1]]
    ][S.step],
    steps:[
      {n:"전자 이동",k:"직접 해보기",h:"잃으면 산화, 얻으면 환원",
       b:"<p>아연 원자가 전자 두 개를 잃고 아연 이온이 돼요. 이게 <b>산화</b>예요. 구리 이온이 그 전자를 받아 구리 원자가 되는 게 <b>환원</b>이에요.</p>",
       c:S=>ctl(choose(S,"move","검은 점 두 개를 따라가요",["이동 전","이동 후"]))+"<p>Zn → Zn²⁺ + 2e⁻<br>Cu²⁺ + 2e⁻ → Cu</p>",scene:cell},
      {n:"전압",k:"원리",h:"두 전극의 전위 차를 구해요",
       b:"<p>전자를 받으려는 경향을 전압으로 나타낸 값이 환원 전위예요. 25 °C 표준 상태에서 구리는 약 +0.34 V, 아연은 약 −0.76 V예요.</p><p>구리 쪽에서 아연 쪽을 빼면<br><b>0.34 − (−0.76) = 1.10 V</b>예요.</p>",scene:cell},
      {n:"녹",k:"직접 해보기",h:"아연이 철 대신 산화돼요",legend:"색이 있는 점은 부식이 일어난 자리를 나타낸 모형이에요.",
       b:"<p>물과 산소가 있는 곳에서 철이 산화되면 녹이 생겨요. 같은 소금물 속에서 철에 아연을 연결하면 아연이 먼저 전자를 내줘요.</p>",
       c:S=>ctl(choose(S,"protect","철을 보호해 보세요",["철만","아연 연결"]))+"<p>이렇게 먼저 부식되는 <b>희생 금속</b>은 다 닳기 전에 바꿔 줘야 해요.</p>",scene:rust},
      {n:"전기 분해",k:"직접 해보기",h:"기체 부피가 두 배 차이 나요",legend:"온도와 압력이 같고 기체 손실이 없다고 본 예시예요.",
       b:"<p>전기 에너지로 물을 분해해요.<br><b>2H₂O → 2H₂ + O₂</b></p><p>음극에서는 환원으로 수소가, 양극에서는 산화로 산소가 나와요. 부피비도 2 대 1이에요.</p>",
       c:S=>ctl(slide(S,"n","산소 부피",1,5," mL")),scene:bath},
      {n:"도금",k:"직접 해보기",h:"전자 두 개마다 구리 하나",
       legend:"전류가 모두 구리 도금에 쓰인다고 봐요. 두께는 과장했어요.",
       b:"<p>물체 표면에 얇은 금속 막을 입히는 게 <b>도금</b>이에요. 음극에서 Cu²⁺가 전자 둘을 받아 구리로 붙고, 양극 구리판에서는 구리가 이온으로 녹아 나와요.</p>",
       c:S=>ctl(slide(S,"n","붙일 구리",0,4," mol"))+"<p>구리 1 mol의 질량은 약 63.55 g이에요.</p>",scene:bath}
    ]};
})();

startApp("react",[L1,L2,L3,L4,L5]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
