/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";

const series=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const dot=(i,x,y,z=1,r=10,tone="acc")=>({id:"m"+i,x:x-r,y:y-r,z,w:2*r,d:2*r,h:7,...CYL,tone});
function tray(x,y,w,d){
  return [{id:"floor",x,y,z:-9,w,d,h:9},
    ...[0,1].flatMap(i=>[
      {id:"end"+i,x:x-6+i*(w+6),y,z:0,w:6,d,h:7,tone:"dark"},
      {id:"rail"+i,x:x-6,y:y-6+i*(d+6),z:0,w:w+12,d:6,h:7,tone:"dark"}])];
}
const runButton=()=>playBtn("run","움직이기",16);
const tryIt="직접 해보기";

/* 1. 속도는 300 K 기준으로 보관하고, 실제 이동과 에너지에 온도 배율을 적용해요. */
const L1=(()=>{
  const energy=p=>(p.u*p.u+p.v*p.v)/2;
  function reset(S){
    S.T=S.step===4?50:300;
    S.hits=S.pairs=0;
    S.ps=series(20,i=>{
      const a=i*2.4, v=8+(i*13)%31;
      return {x:-160+i%5*80,y:-170+Math.floor(i/5)*65,u:v*Math.cos(a),v:v*Math.sin(a)};
    });
    const f=Math.sqrt(6000/S.ps.reduce((s,p)=>s+energy(p),0));
    for(const p of S.ps){p.u*=f;p.v*=f;}
  }
  function walls(S,p){
    for(const [x,u,l,h] of [["x","u",-190,190],["y","v",-190,50]]){
      if(p[x]<l||p[x]>h){
        p[x]=Math.min(h,Math.max(l,p[x]));
        if((p[x]===l)===(p[u]<0)){p[u]*=-1;S.hits++;}
      }
    }
  }
  function run(S,dt){
    let left=dt*5*Math.sqrt(S.T/300);
    // 총에너지로 제한되는 최대 속력에서도 한 번에 반지름보다 훨씬 짧게 이동해요.
    while(left>0){
      const t=Math.min(left,.015); left-=t;
      for(const p of S.ps){p.x+=p.u*t;p.y+=p.v*t;walls(S,p);}
      for(let pass=0;pass<3;pass++) S.ps.forEach((a,i)=>{
        for(let j=0;j<i;j++){
          const b=S.ps[j],x=b.x-a.x,y=b.y-a.y,d=Math.hypot(x,y);
          if(d>=20||!d) continue;
          const nx=x/d,ny=y/d,g=(20-d)/2;
          a.x-=nx*g;a.y-=ny*g;b.x+=nx*g;b.y+=ny*g;
          // 같은 질량이면 두 중심을 잇는 방향의 속도 성분만 교환해요.
          const q=(a.u-b.u)*nx+(a.v-b.v)*ny;
          if(q>0){a.u-=q*nx;a.v-=q*ny;b.u+=q*nx;b.v+=q*ny;S.pairs++;}
          walls(S,a);walls(S,b);
        }
      });
    }
  }
  const E=(S,p)=>energy(p)*S.T/300;
  function bins(S){
    const n=[0,0,0,0];
    for(const p of S.ps)n[Math.min(3,Math.floor(Math.sqrt(2*E(S,p))/15))]++;
    return n;
  }
  function scene(S){
    const B=tray(-200,-200,400,260);
    S.ps.forEach((p,i)=>B.push(dot(i,p.x,p.y,1,10,i?"acc":"sun")));
    if(S.step>=3) bins(S).forEach((n,i)=>{
      const x=-190+i*100;
      if(n) B.push({id:"bin"+i,x,y:110,z:0,w:66,d:32,h:n*6,tone:i===3?"sun":"acc"});
      B.push({id:"key"+i,x,y:154,z:0,w:66,d:50,h:6,top:["0~","15~","30~","45~"][i],ts:17});
    });
    return {B,V:[[-210,-210,10],[210,65,0],...(S.step>=3?[[210,210,0],[-200,110,125]]:[])]};
  }
  const temp=S=>ctl(range("절대온도","T",S.T,0,900,10,S.T+" K","0 K","900 K")+runButton());
  return {id:"motion",title:"온도는 움직임이에요",sub:"노란 분자 하나와 상자 전체를 번갈아 살펴봐요.",
    legend:"같은 질량의 원판 20개로 만든 2차원 모형이에요. 에너지는 볼츠만 상수로 나눈 값이에요.",
    init:()=>({step:0}),enter:reset,acts:{run},
    goals:[["벽과 분자 사이의 충돌",0],["운동에너지 보존",1],["온도와 속력 분포",3],["절대 영도",4]],
    hud:S=>{
      const sum=S.ps.reduce((s,p)=>s+E(S,p),0);
      if(!S.step)return [["벽 충돌",S.hits+"번"],["분자끼리",S.pairs+"번",1]];
      if(S.step===1)return [["노란 분자",E(S,S.ps[0]).toFixed(1)],["전체 합",sum.toFixed(1),1]];
      return [["평균 에너지",(sum/20).toFixed(1)],["온도",S.T+" K",1],["섭씨",+(S.T-273.15).toFixed(2)+" °C"]];
    },
    steps:[
      {n:"충돌",k:"관찰",h:"노란 분자의 길을 따라가요",auto:["run",16],
       b:"<p>가만히 놓인 상자 안에서도 기체 분자는 쉴 새 없이 움직여요. 벽에 부딪히면 튕기고, 다른 분자와 부딪히면 속력이나 방향이 바뀌어요.</p>",c:()=>ctl(runButton()),scene},
      {n:"보존",k:tryIt,h:"한 알이 느려지면요?",
       b:"<p>운동에너지는 질량에 속력의 제곱을 곱한 값의 절반이에요. 노란 분자의 값이 바뀌어도 <b>전체 합</b>은 그대로예요. 이런 충돌을 탄성 충돌이라고 해요.</p>",c:()=>ctl(runButton()),scene},
      {n:"평균",k:tryIt,h:"온도는 한 알로 잴 수 없어요",
       b:"<p>이 기체의 절대온도는 분자들이 이리저리 움직이는 <b>평균 운동에너지</b>에 비례해요. 온도를 두 배로 올려 보세요.</p>",c:temp,scene},
      {n:"속력 분포",k:tryIt,h:"한 온도에도 속력은 제각각이에요",
       legend:"막대 아래는 구간의 시작 속력(모형 단위), 높이는 분자 수예요.",
       b:"<p>왼쪽부터 느린 순서예요. 재생하면 충돌로 속력이 바뀌어 막대 사이로 분자가 옮겨 가요.</p>",
       c:S=>temp(S)+"<p>구간별 개수　"+bins(S).join(" · ")+"</p>",scene},
      {n:"절대 영도",k:tryIt,h:"온도 눈금의 시작은 0 K예요",
       b:"<p>0 K는 −273.15 °C예요. 이 고전 모형에서는 열운동이 멎고 모두 첫 막대에 모여요. 실제 물질에는 양자 효과로 운동이 남을 수 있어요.</p>",c:temp,scene}
    ]};
})();

/* 2. 단면적이 일정한 피스톤 */
const L2=(()=>{
  const pressure=S=>S.n*8.314*S.T/S.V;
  function scene(S){
    const w=S.V*8,x=w-210,B=tray(-210,-110,w,220);
    // 오른쪽 벽을 피스톤으로 바꿔요.
    B.splice(3,1,{id:"piston",x,y:-110,z:0,w:16,d:220,h:18,tone:"sun"});
    B.push(
      {id:"shaft",x:x+16,y:-12,z:2,w:234-x,d:24,h:14,tone:"dark"},
      {id:"grip",x:250,y:-52,z:0,w:14,d:104,h:18,tone:"dark"});
    const v=Math.sqrt(S.T/300), bounce=a=>1-Math.abs(a%2-1);
    for(let i=0;i<12*S.n;i++){
      const count=12*S.n, lane=i*5%count;
      const u=bounce((i%3+.5)/3+S.time*v*(1+Math.floor(i/3)%5*.12)*120/(w-18));
      B.push(dot(i,-201+u*(w-18),-108+(lane+.5)*216/count,1,4.4,i?"acc":"sun"));
    }
    const len=34+pressure(S)*.16;
    return {B,W:[-76,76].map(y=>({p:[[x+19,y,9],[x+19+len,y,9]],tone:"acc thick",arrow:1,over:1})),V:[[-225,-125,45],[300,125,0],[300,-125,0]]};
  }
  const calc=S=>`<p>P ≈ <b>${pressure(S).toFixed(2)} kPa</b></p>`;
  const volume=S=>range("부피 V","V",S.V,10,50,.5,S.V+" L","10 L","50 L");
  const heat=S=>range("절대온도 T","T",S.T,200,600,10,S.T+" K","200 K","600 K");
  const amount=S=>picks("기체의 양 n (mol)","nPick",["0.5","1","1.5","2"],S.nPick);
  return {id:"pressure",title:"기체가 미는 힘",sub:"움직이는 벽인 피스톤으로 기체가 차지하는 공간을 바꿔요.",
    legend:"점은 분자 무리를 나타내요. 움직임은 예시이고 화살표는 압력이 클수록 길어져요.",
    init:()=>({step:0}),enter:S=>Object.assign(S,{n:1,nPick:1,T:300,V:25,time:0}),
    changed:(S,k)=>{if(k==="nPick")S.n=(S.nPick+1)/2;},acts:{run:(S,t)=>{S.time+=t;}},
    goals:[["충돌이 만드는 압력",0],["이상 기체 법칙",1],["부피와 온도 효과",3],["분자 수와 압력",4]],
    hud:S=>[["압력",pressure(S).toFixed(2)+" kPa",1],["부피",S.V+" L"],["온도",S.T+" K"]],
    steps:[
      {n:"밀기",k:"관찰",h:"벽을 미는 건 작은 충돌들이에요",auto:["run",16],
       b:"<p>분자가 튕길 때마다 벽을 살짝 밀어요. 수많은 충돌이 만드는 평균 힘을 벽의 넓이로 나눈 값이 <b>압력</b>이에요.</p>",c:()=>ctl(runButton()),scene},
      {n:"기체 법칙",k:"원리",h:"네 가지 양을 한 식으로 묶어요",
       b:"<p>이상 기체는 <b>PV = nRT</b>를 따라요. 압력 P를 구하려면 양 n과 기체 상수 R, 절대온도 T를 곱하고 부피 V로 나눠요.</p><p>mol, K, L로 넣고 R을 8.314로 쓰면 압력은 kPa로 나와요.</p>",c:S=>`<p>1 × 8.314 × 300 ÷ 25<br>≈ ${pressure(S).toFixed(2)} kPa</p>`,scene},
      {n:"부피",k:tryIt,h:"피스톤을 안으로 밀어 봐요",
       b:"<p>온도를 유지하며 부피를 절반으로 줄이면 분자가 벽을 더 자주 때려요. 압력은 몇 배가 될까요?</p>",c:S=>ctl(volume(S)+runButton())+calc(S),scene},
      {n:"온도",k:tryIt,h:"더 자주, 더 세게 부딪혀요",
       b:"<p>벽을 고정하고 기체를 데워요. 300 K에서 600 K로 올리면 충돌이 잦아지고 한 번에 미는 효과도 커져요.</p>",c:S=>ctl(heat(S)+runButton())+calc(S),scene},
      {n:"분자 수",k:tryIt,h:"분자를 두 배로 넣어 봐요",
       b:"<p>1 mol은 분자 약 6.02 × 10²³개예요. 같은 온도와 부피라면 분자 수가 두 배일 때 압력도 두 배예요.</p>",c:S=>ctl(amount(S))+calc(S),scene},
      {n:"맞추기",k:tryIt,h:"처음 압력으로 돌려 봐요",
       b:"<p>분자를 두 배로 넣고 부피를 바꿔 약 100 kPa에 맞춰 보세요.</p>",c:S=>ctl(amount(S)+volume(S)+heat(S)),scene}
    ]};
})();
/* 3. 가로축은 넣은 열, 세로축은 온도. x와 y를 반대로 움직여 등온선을 수평으로 그려요. */
const L3=(()=>{
  const names=["얼음","물","수증기"];
  const T=q=>Math.min(100,Math.max(0,(q-334)/4.18));
  const state=q=>q===0?names[0]:q<334?"녹는 중":q<=752?names[1]:q<3008?"끓는 중":names[2];
  function scene(S){
    const graph=S.step>0, B=[],W=[],q=S.q;
    const point=(v,t)=>{const a=125*(2*v/3008-1);return [a-70,-a-70,t*1.35+60];};
    if(graph){
      W.push({p:[point(0,115),point(0,0),point(3008,0)],tone:"solid"},
        {p:[0,334,752,3008].map(v=>point(v,T(v))),tone:"acc thick"});
      const [x,y,z]=point(q,T(q));
      B.push(dot("heat",x,y,z-4,10,"sun"));
      if(S.step===5) W.push({p:[point(0,S.boil),point(3008,S.boil)],tone:"sun thick"});
    }
    // 화면 가로와 세로를 따로 잡아, 끓는 동안 수증기가 물 위로 퍼지게 해요.
    for(let i=0;i<18;i++){
      const col=i%6-2.5,row=Math.floor(i/6);
      const gas=i<Math.round((q-752)*18/2256),ice=i>=Math.round(q*18/334);
      const u=gas?col*46+10*Math.sin(i*4):ice?col*24:col*23+2*Math.cos(i*5);
      const v=gas?(S.step===4?78:0)+(row-1)*55+14*Math.cos(i*3):
        (graph?78:0)+(row-1)*35+(ice?0:4*Math.sin(i*4));
      B.push(dot(i,v+u,v-u,0,11,gas?"sun":ice?"":"acc"));
    }
    if(S.step===4){
      let a=-125;
      [334,418,2256].forEach((v,i)=>{
        const b=a+100*S.mass*v/3008;
        B.push(prism("heat"+i,[[a-28,-a-28],[b-28,-b-28],[b-16,-b-16],[a-16,-a-16]],
          {axis:"z",z:12,t:7,tone:["dark","acc","sun"][i]}));
        a=b;
      });
    }
    const L=graph?[0,100].map(t=>({id:"tick"+t,x:-250,y:110,z:t*1.35+60,dy:0,text:t+" °C"})):[];
    return {B,W,L,V:[[-130,130,0],[130,-130,0],...(graph?[[155,155,0],point(0,125),point(3008,125)]:[[-80,-80,0],[80,80,0]])]};
  }
  const slide=(S,l,h)=>ctl(range("넣은 열","q",S.q,l,h,1,S.q+" kJ",l+" kJ",h+" kJ"));
  const mountain=S=>{S.boil=Math.round(1/(1/373.15-Math.log(S.P/101.3)*8.314/40650)-273.15);S.q=334+4.18*S.boil;};
  return {id:"phase",title:"얼고 끓는 순간",sub:"0 °C 얼음 1 kg에 열을 넣어 수증기까지 따라가요.",
    legend:"1기압의 근삿값이에요. 가로는 넣은 열, 세로는 온도예요. 분자 배치는 모식도예요.",
    init:()=>({step:0}),enter:S=>{S.phase=0;S.q=[0,167,543,1880,3008,0][S.step];S.mass=1;S.P=70;if(S.step===5)mountain(S);},
    changed:(S,k)=>{if(k==="phase")S.q=[0,543,3008][S.phase];if(k==="P")mountain(S);},
    acts:{},goals:[["세 상태의 분자 배치",0],["온도가 멈추는 두 구간",3],["숨은열과 질량",4],["기압과 끓는점",5]],
    hud:S=>S.step===5?[["외부 압력",S.P+" kPa"],["끓는점","약 "+S.boil+" °C",1]]:
      S.step===4?[["융해열",334*S.mass+" kJ"],["기화열",2256*S.mass+" kJ"],["전체 열",3008*S.mass+" kJ",1]]:
      [["상태",state(S.q)],["온도",+T(S.q).toFixed(1)+" °C",1],["넣은 열",S.q+" kJ"]],
    steps:[
      {n:"배치",k:tryIt,h:"모습이 달라도 같은 물 분자예요",legend:"분자 사이의 거리와 배열을 단순하게 그렸어요.",
       b:"<p>얼음 속 분자는 정해진 자리에서 흔들려요. 물에서는 이웃을 바꾸며 움직이고, 수증기에서는 멀리 떨어져 날아다녀요.</p>",
       c:S=>ctl(picks("상태","phase",names,S.phase)),scene},
      {n:"녹기",k:tryIt,h:"열을 넣는데도 0 °C예요",
       b:"<p>얼음의 규칙적인 구조를 푸는 데 열이 쓰여요. 온도를 올리지 않고 상태를 바꾸는 열을 <b>숨은열</b>이라고 해요.</p>",
       c:S=>slide(S,0,334)+`<p>1 kg을 녹이는 융해열은 334 kJ예요. 지금은 ${(100*S.q/334).toFixed(1)}% 녹았어요.</p>`,scene},
      {n:"데우기",k:tryIt,h:"다 녹으면 온도가 올라요",
       b:"<p>물의 비열은 약 4.18 kJ/(kg·K)예요. 물 1 kg의 온도를 1도 올리는 데 4.18 kJ이 필요해요.</p>",
       c:S=>slide(S,334,752)+`<p>온도 상승은 (${S.q} − 334) ÷ 4.18 ≈ <b>${T(S.q).toFixed(1)} K</b>예요.</p>`,scene},
      {n:"끓기",k:tryIt,h:"두 번째 평지는 훨씬 길어요",
       b:"<p>100 °C가 되면 분자들이 서로 끌어당기는 힘을 이겨 내며 멀어져요. 물 1 kg을 모두 수증기로 바꾸는 기화열은 약 2,256 kJ이에요.</p>",
       c:S=>slide(S,752,3008)+`<p>수증기로 바뀐 양은 약 ${Math.round((S.q-752)/2256*100)}%예요.</p>`,scene},
      {n:"열의 합",k:tryIt,h:"얼음의 양을 바꿔 계산해요",
       b:"<p>1 kg당 녹이는 데 334, 데우는 데 418, 끓이는 데 2,256 kJ이 들어요. 양을 늘리면 세 구간에 필요한 열도 늘어요.</p>",
       legend:"곡선은 1 kg 기준이에요. 아래 띠는 왼쪽부터 녹이고 데우고 끓이는 데 든 열이에요.",
       c:S=>ctl(range("질량","mass",S.mass,.5,2.5,.5,S.mass+" kg","0.5 kg","2.5 kg"))+`<p>${S.mass} × (334 + 418 + 2,256)<br>= <b>${S.mass*S.q} kJ</b>이에요.</p>`,scene},
      {n:"산 위",k:tryIt,h:"산에서는 더 일찍 끓어요",
       b:"<p>수증기가 바깥 압력을 견딜 만큼 밀어야 물속에서 기포가 자라요. 산 위에서는 기압이 낮아 더 낮은 온도에서도 기포가 자라요.</p>",
       legend:"1기압 곡선 위에 끓는점을 표시했어요. 기화열을 일정하게 둔 근삿값이에요.",
       c:S=>ctl(range("바깥 기압","P",S.P,50,101.3,.1,S.P.toFixed(1)+" kPa","높은 산","해수면")),scene}
    ]};
})();

/* 4. 비트 하나가 입자 하나의 왼쪽 여부예요. */
const L4=(()=>{
  const pop=m=>{let k=0;while(m){k+=m&1;m>>=1;}return k;};
  const counts=series(13,n=>{
    const a=Array(n+1).fill(0);
    for(let m=0;m<2**n;m++)a[pop(m)]++;
    return a;
  });
  const sample=S=>{S.mask=Math.floor(Math.random()*2**S.N);S.k=pop(S.mask);S.trials++;if(S.k===S.N)S.back++;};
  function scene(S){
    const B=tray(-190,-165,380,174),W=[],slots=[0,0],a=counts[S.N];
    if(S.step===0&&!S.trials)B.push({id:"gate",x:-4,y:-165,z:0,w:8,d:174,h:16,tone:"dark"});
    else W.push({p:[[0,-165,2],[0,9,2]],over:1});
    for(let i=0;i<S.N;i++){
      const side=(S.mask>>i)&1?0:1,j=slots[side]++;
      const m=dot(i,-156+side*190+j%4*40,-132+Math.floor(j/4)*49,1,14,i%2?"sun":"acc");
      if(S.step===1){m.top=String(i+1);m.ts=15;}
      B.push(m);
    }
    if(S.step){
      const w=400/a.length;
      a.forEach((v,i)=>B.push({id:"count"+i,x:-200+i*w,y:118,z:0,w:w-5,d:35,h:Math.max(1,v*110/Math.max(...a)),tone:i===S.k?"sun":"acc"}));
    }
    return {B,W,V:[[-205,-180,60],[205,160,0]]};
  }
  const size=S=>range("입자 수 N","N",S.N,4,12,1,S.N+"개","4개","12개");
  const choose=S=>range("왼쪽 수 k","k",S.k,0,S.N,1,S.k+"개","0개",S.N+"개");
  const ways=S=>counts[S.N][S.k];
  function align(S){S.mask=2**S.k-1;S.back=S.trials=0;}
  return {id:"entropy",title:"되돌아가지 않는 이유",sub:"똑같은 두 칸에 번호가 다른 입자를 나눠 담아요.",
    legend:"막대는 왼쪽 0개부터 N개까지의 가짓수예요. 두 칸의 확률은 각각 ½로 놓았어요. 아주 적은 막대는 보이게 조금 높여 그렸어요.",
    init:()=>({step:0}),enter:S=>{S.N=[8,4,8,8,12][S.step];S.k=S.step?S.N/2:S.N;align(S);},
    changed:(S,k)=>{if(k==="N")S.k=Math.floor(S.N/2);align(S);},
    acts:{sample,batch:S=>{for(let i=0;i<1000;i++)sample(S);},next:S=>{do{S.mask=(S.mask+1)%2**S.N;}while(pop(S.mask)!==S.k);}},
    goals:[["칸막이를 열면 생기는 일",0],["나누는 방법 세기",2],["엔트로피",3],["되돌아올 확률",4]],
    hud:S=>S.step===0?[["왼쪽",S.k+"개"],["오른쪽",S.N-S.k+"개",1]]:
      S.step===4?[["모두 왼쪽","1 / "+2**S.N],["시행",S.trials+"번"],["돌아옴",S.back+"번",1]]:
      [["왼쪽",S.k+"개"],["가짓수",ways(S)+" / "+2**S.N,1],S.step===3?["ln Ω",Math.log(ways(S)).toFixed(2)]:["확률",+(100*ways(S)/2**S.N).toFixed(2)+"%"]],
    steps:[
      {n:"칸막이",k:tryIt,h:"한쪽에만 있던 입자가 퍼져요",legend:"열고 충분히 지난 뒤의 모습을 매번 새로 뽑아요. 색은 입자를 구별하는 표시예요.",
       b:"<p>칸막이를 열면 입자는 양쪽을 자유롭게 오가요. 한쪽으로 몰린 모습과 양쪽에 나뉜 모습 중 어느 쪽이 더 자주 나올까요?</p>",
       c:S=>ctl(act("sample",S.trials?"다시 뽑기":"칸막이 열기")),scene},
      {n:"네 입자",k:tryIt,h:"같은 두 개라도 짝이 달라요",
       b:"<p>입자마다 왼쪽과 오른쪽 두 선택이 있어요. 네 입자면 모두 2 × 2 × 2 × 2 = 16가지예요. 그중 왼쪽에 둘을 보낼 짝을 세어 봐요.</p>",
       c:S=>ctl(act("next","다음 짝 보기"))+`<p>왼쪽 입자 번호는 <b>${[1,2,3,4].filter(i=>S.mask>>(i-1)&1).join(", ")}</b>예요. 여섯 번 누르면 처음 짝으로 돌아와요.</p>`,scene},
      {n:"가짓수",k:tryIt,h:"가운데 막대가 높은 이유예요",
       b:"<p>N개 중 왼쪽에 갈 k개를 고르는 방법을 <b>조합</b>이라고 해요. 모든 배치를 하나씩 세어 막대로 쌓았어요.</p>",
       c:S=>ctl(size(S)+choose(S))+`<p>${S.N}개 중 ${S.k}개를 고르면 ${ways(S)}가지예요.</p>`,scene},
      {n:"엔트로피",k:tryIt,h:"한 모습에 몇 가지가 숨어 있을까요?",
       b:"<p>왼쪽과 오른쪽 수를 정했을 때 그렇게 나뉘는 가짓수를 Ω라고 해요. 이 모형의 <b>엔트로피</b>는 Ω의 자연로그에 볼츠만 상수를 곱한 값이에요. 가짓수가 많을수록 커져요.</p>",
       c:S=>ctl(choose(S))+`<p>ln ${ways(S)} ≈ ${Math.log(ways(S)).toFixed(2)}예요.</p>`,scene},
      {n:"되돌리기",k:tryIt,h:"다시 한쪽에 모일 수도 있어요",
       b:"<p>모두 왼쪽인 배치는 딱 하나예요. 입자가 하나 늘 때마다 그 확률은 절반이 돼요. 독립적으로 천 번씩 뽑아 보세요.</p>",
       c:S=>ctl(size(S)+act("batch","1,000번 뽑기"))+`<p>천 번에 평균 ${(1000/2**S.N).toFixed(2)}번꼴이에요.</p>`,scene}
    ]};
})();
/* 5. 크랭크와 연결봉의 길이로 피스톤 위치를 정해요. */
const L5=(()=>{
  const eff=S=>1-S.cold/S.hot;
  const work=S=>S.Q*eff(S);
  const fmt=x=>+x.toFixed(1);
  function scene(S){
    const a=S.angle,x=-95+47*Math.cos(a),z=316+47*Math.sin(a);
    const pivot=z-Math.sqrt(145**2-(x+95)**2),h=pivot-10;
    const B=[
      {id:"base",x:-185,y:-76,z:0,w:180,d:118,h:22,tone:"dark"},
      {id:"stand",x:-110,y:-74,z:22,w:30,d:20,h:306},
      {id:"axle",...WHEEL,x:-105,y:-54,z:306,w:20,d:14,h:20,tone:"dark"},
      ...[0,1].map(i=>({id:"wall"+i,x:-185+168*i,y:-48,z:22,w:12,d:i?38:90,h:220})),
      {id:"piston",x:-173,y:-48,z:h-15,w:156,d:90,h:15,tone:"sun"},
      {id:"wheel",...WHEEL,x:-166,y:-40,z:245,w:142,d:25,h:142,rot:a,tone:"dark"},
      rod("crank",[-95,316],[x,z],{width:20,y:-15,t:14,tone:"acc"}),
      {id:"pin",...WHEEL,x:x-9,y:-1,z:z-9,w:18,d:25,h:18,tone:"sun"},
      rod("link",[x,z],[-95,pivot],{width:13,y:24,t:10}),
      {id:"cap",...WHEEL,x:x-10,y:34,z:z-10,w:20,d:5,h:20,tone:"sun"},
      {id:"mount",x:-106,y:14,z:h,w:22,d:10,h:15,tone:"acc"},
      {id:"joint",...WHEEL,x:-105,y:34,z:h,w:20,d:6,h:20,tone:"dark"}
    ];
    for(let i=0;i<12;i++){
      const r=i%4,c=Math.floor(i/4);
      B.push({id:"m"+i,...WHEEL,x:-162+r*36+7*Math.cos(i+a*7),y:10,z:23+(h-52)*(c+.5+.18*Math.sin(i*4+a*8))/3,w:13,d:8,h:13,tone:i?"acc":"sun"});
    }
    if(S.step>=2){
      const H=S.Q*.21,J=work(S)*.21;
      B.push({id:"in",x:68,y:-110,z:0,w:60,d:56,h:H,tone:"sun"},
        {id:"out",x:173,y:-110,z:0,w:60,d:56,h:H-J,tone:"dark"});
      if(J>0)B.push({id:"work",x:173,y:-110,z:H-J,w:60,d:56,h:J,tone:"acc"});
    }
    return {B,V:[[-190,-55,400],[0,60,0],[240,-115,270]]};
  }
  const temps=S=>range("고온부","hot",S.hot,400,800,10,S.hot+" K","400 K","800 K")+range("저온부","cold",S.cold,200,400,10,S.cold+" K","200 K","400 K");
  const animate=()=>ctl(playBtn("run","바퀴 돌리기",16));
  return {id:"engine",title:"열로 일하는 기계",sub:"기체가 피스톤을 밀어 바퀴를 돌릴 때 열은 어디로 갈까요?",
    legend:"분자 운동과 기계는 원리를 보여 주는 예시예요. 노랑은 받은 열, 붉은색은 일, 어두운색은 내보낸 열이에요.",
    init:()=>({step:0}),enter:S=>Object.assign(S,{angle:S.step===1?Math.PI/2:-Math.PI/2,hot:600,cold:300,Q:1000}),
    acts:{run:(S,t)=>{S.angle+=t*1.5;}},
    goals:[["기체가 하는 일",0],["한 바퀴의 에너지 수지",2],["카르노 효율",3],["효율의 한계",4]],
    hud:S=>S.step<2?[["피스톤",Math.cos(S.angle+1e-9)>0?"올라가는 쪽":"내려가는 쪽"],["한 바퀴",Math.floor((S.angle+(S.step===1?-1:1)*Math.PI/2)/(2*Math.PI))+"회"]]:
      [["최대 효율",fmt(eff(S)*100)+"%",1],["최대 일",fmt(work(S))+" J"],["남는 열",fmt(S.Q-work(S))+" J"]],
    steps:[
      {n:"팽창",k:"관찰",h:"분자가 움직이는 벽을 밀어요",auto:["run",16],
       legend:"분자와 피스톤의 움직임을 단순하게 그린 열기관이에요.",
       b:"<p>열을 받은 기체가 팽창하면서 피스톤을 밀어 올려요. 물체를 밀어 힘의 방향으로 움직이면 <b>일</b>을 했다고 해요. 연결봉을 따라 바퀴도 돌아요.</p>",c:animate,scene},
      {n:"압축",k:"원리",h:"돌아오는 길에는 힘이 덜 들어요",
       legend:"분자와 피스톤의 움직임을 단순하게 그린 열기관이에요.",
       b:"<p>기체를 차가운 곳에 대고 열을 내보내며 눌러요. 같은 부피라면 차가울수록 압력이 낮아서 뜨거울 때보다 약하게 밀어도 돼요.</p><p>팽창할 때 얻은 일에서 압축에 쓴 일을 빼면 한 바퀴에 얻는 일이 남아요.</p>",c:animate,scene},
      {n:"열의 행방",k:tryIt,h:"받은 열을 두 몫으로 나눠요",
       b:"<p>기체가 처음 상태로 돌아오면 <b>받은 열 = 한 일 + 내보낸 열</b>이에요. 600 K와 300 K 사이에서 가장 효율적인 기관을 살펴봐요.</p>",
       c:S=>ctl(range("한 바퀴에 받은 열","Q",S.Q,400,1200,20,S.Q+" J","400 J","1,200 J"))+`<p>${S.Q} J = ${work(S)} J + ${S.Q-work(S)} J</p>`,scene},
      {n:"효율",k:tryIt,h:"두 온도가 정하는 한계예요",
       b:"<p>받은 열 중 일이 된 비율이 효율이에요. 최대치인 <b>카르노 효율</b>은 절대온도(K)로 구해요.</p>",
       c:S=>ctl(temps(S))+`<p>1 − ${S.cold} ÷ ${S.hot} ≈ <b>${fmt(eff(S)*100)}%</b></p>`,scene},
      {n:"한계",k:tryIt,h:"왜 전부 일로 바꿀 수 없을까요?",
       b:"<p>고온부가 열을 잃으면 엔트로피가 줄어요. 전체 엔트로피가 줄지 않으려면 저온부가 열을 받아야 해요. 저온부가 0 K보다 높으면 이 몫은 꼭 남아요.</p>",
       c:S=>ctl(range("저온부 (고온부 600 K)","cold",S.cold,60,540,10,S.cold+" K","60 K","540 K"))+`<p>최소한 1,000 × ${S.cold} ÷ 600 ≈ <b>${fmt(S.Q-work(S))} J</b>을 내보내야 해요.</p>`,scene}
    ]};
})();

startApp("thermo",[L1,L2,L3,L4,L5]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
