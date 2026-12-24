/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";

const example="가상의 A와 B로 설명하기 위해 만든 예시예요.";
const num=v=>String(+v.toFixed(1)), share=x=>num(100*x)+"%";
const drum=(id,x,y,z,d,h,tone)=>({id,...CYL,x:x-d/2,y:y-d/2,z,w:d,d,h,tone});
const tag=(id,x,y,z,text,dy=0,tone="")=>({id,x,y,z,text,dy,tone});
const arrow=(p,tone="solid")=>({p,tone,arrow:1,over:1});
// 정면에서 읽는 눈금과 배관은 화면의 가로 위치와 높이로 맞춰요.
const front=(u,z)=>[u/(2*C),-u/(2*C),z];
const lessonStep=(n,h,b,scene,c)=>({n,k:c?"직접 해보기":"원리",h,b:"<p>"+b+"</p>",scene,c});

const L1=(()=>{
  const eq=x=>3*x/(1+2*x);
  // 포화 액체 공급, 구간별 일정 몰 유량. 공급 2, 위와 아래 제품 각각 1.
  function stairs(r){
    const join=(.5*r+.9)/(r+1), rows=[];
    let x=.1;
    do {
      const y=eq(x), next=y<join?((r+1)*y+.1)/(r+2):((r+1)*y-.9)/r;
      rows.push({x,y,next});
      x=next;
    } while(x<.9 && rows.length<12);
    return rows;
  }
  const visible=S=>S.step<2?[{x:S.x/100,y:eq(S.x/100)}]:S.step===2?[{x:.75,y:.9}]:stairs(S.r).slice(0,S.n);
  function scene(S){
    const rows=visible(S), B=[], W=[], L=[], pt=(u,v)=>[10+152*u,-10-152*u,264*v];
    const line=(pairs,tone)=>W.push({p:pairs.map(p=>pt(...p)),tone});
    line([[0,1],[0,0],[1,0]],"solid");
    line([[0,0],[1,1]],"mute");
    line(Array.from({length:51},(_,i)=>[i/50,eq(i/50)]),"acc thick");
    if(S.step>=2){
      line([[.1,.1],[.5,(.5*S.r+.9)/(S.r+1)],[.9,.9]],"solid");
      line([[.5,0],[.5,.75]],"mute");
    }
    const path=S.step===2?[[.9,.9]]:[[rows[0].x,S.step<2?0:.1]];
    rows.forEach(({x,y,next},i)=>{
      const z=32*i;
      B.push(drum("tray"+i,-106,106,z,100,7,"dark"),drum("liquid"+i,-106,106,z+7,88,25,"acc"));
      const level=z-8;
      W.push({p:[front(-217,level),front(-151,level)],tone:"solid thick",over:1},
        {p:[front(-217,level),front(-217+66*y,level)],tone:"sun thick",over:1});
      path.push([x,y]);
      if(i+1<rows.length) path.push([next,y]);
    });
    line(path,"sun thick");
    const {x,y}=rows.at(-1), [a,b,c]=pt(x,y);
    B.push(drum("dot",a,b,c-5,12,10,"sun"));
    L.push(tag("tower",-106,106,32*rows.length,S.step<2?"액체":rows.length+"단",-54),
      tag("x",100,-100,0,"액체 A",39),tag("y",10,-10,264,"증기 A",-36));
    if(S.step<2){
      for(let i=0;i<4;i++){
        const u=-214+i*20;
        W.push({p:[front(u,41),front(u+4,51),front(u-3,62),front(u,72)],tone:"mute"});
      }
      L[0].dy=93;
      L.push(tag("vapor",-106,106,101,"증기 "+share(y)));
    }else if(S.step===2){
      const f=S.r/(1+S.r);
      B.push(drum("return",-106,106,90,78,120*f,"acc"),drum("product",-106,106,90+120*f,78,120*(1-f),"sun"));
      B.push(drum("neck",-106,106,32,18,50,"dark"),drum("rim",-106,106,82,84,8,"dark"));
      W.push(arrow([front(-226,8),front(-258,8),front(-258,164),front(-224,164)],"sun"),
        arrow([front(-153,92),front(-116,92),front(-116,8),front(-139,8)],"acc"),
        arrow([front(-148,210-60*(1-f)),front(-75,210-60*(1-f))],"sun"));
      L[0].z=225; L[0].text="식힌 액체";
      L.push(tag("take",...front(-53,230),"제품 1",0,"sun"),tag("back",...front(-61,49),"회수 "+S.r));
    }
    if(S.step>=3) W.push(arrow([front(-229,6),front(-263,6),front(-263,32*rows.length+24)],"sun"));
    if(S.step===4){
      W.push(arrow([front(-45,115),front(-136,115)],"acc thick"));
      L.push(tag("feed",...front(-73,151),"원료 2"));
    }
    return {B,W,L,V:[[-106,106,320]]};
  }
  const ratio=S=>ctl(range("되돌림 비율 R","r",S.r,1,5,.5,S.r+"배","1배","5배"));
  return {id:"column",title:"끓는점으로 나누기",sub:"두 액체를 끓일 때 증기 속 A가 얼마나 늘어나는지 따라가요.",
    legend:example+" 노란 막대는 각 단의 증기 속 A 비율이에요.",
    init:()=>({step:0,x:50,r:2,n:1}),enter:S=>Object.assign(S,{x:50,r:2,n:S.step>=4?12:1}),
    goals:[["액체와 증기의 비율",1],["되돌림의 뜻",2],["한 단씩 계산하는 법",3],["단 수와 순환량의 관계",5]],
    acts:{up:S=>{S.n=S.n>=stairs(S.r).length?1:S.n+1;}},
    hud:S=>{const rows=visible(S),{x,y}=rows.at(-1);
      return [S.step<2?["상대 휘발도",3]:S.step===2?["되돌림 비율 R",S.r]:["단 수",rows.length],["액체 A",share(x)],["증기 A",share(y),1]];},
    steps:[
      lessonStep("끓이기","반반 섞어도 증기는 달라요","A와 B를 같은 분자 수만큼 섞었어요. A가 더 쉽게 증발해서, 이 혼합물이 끓기 시작할 때 처음 생기는 증기 네 몫 중 세 몫이 A예요.",scene),
      lessonStep("평형","곡선에서 증기를 읽어요","증기의 A 대 B 비가 액체의 3배라고 가정해요. 이 배수를 <b>상대 휘발도</b>라고 해요. 가로축에서 위로 올라가 곡선을 만나는 곳을 보세요.",scene,
        S=>ctl(range("액체 속 A","x",S.x,10,90,5,S.x+"%","B가 많아요","A가 많아요"))+
        `<p>증기 속 A는 3×${S.x} ÷ (3×${S.x} + ${100-S.x}) ≈ <b>${share(eq(S.x/100))}</b>예요.</p>`),
      lessonStep("되돌림","위에서 식힌 액체를 나눠요","탑 꼭대기에서 증기를 모두 식혀요. 제품 한 몫을 꺼낼 때 탑으로 돌려보내는 몫이 <b>되돌림 비율 R</b>이에요. 꺾인 직선은 단 사이의 흐름을 나타내요.",scene,
        S=>ratio(S)+`<p>위의 통에서 노란 한 몫을 꺼내고 나머지 ${S.r}몫을 내려보내요.</p>`),
      lessonStep("계단","바닥부터 한 단씩 올라가요","아래 A 10%, 위 90%가 목표예요. 곡선까지 세로로 가서 증기를 읽고, 직선까지 가로로 가서 다음 액체를 찾아요. 이게 <b>맥케이브–틸레 방식</b>이에요.",scene,
        S=>{const q=visible(S).at(-1),end=q.y>=.9;
          return ctl(act("up",end?"바닥부터 다시":"한 단 올라가기"))+`<p>${end?"90%를 넘었어요. 마지막 단은 온전한 한 단으로 세었어요.":"증기 "+share(q.y)+"에서 오른쪽으로 가면 다음 액체는 "+share(q.next)+"예요."}</p>`;}),
      lessonStep("원료","가운데서 직선이 꺾여요","끓기 시작한 액체 원료 두 몫을 넣어요. A가 절반이라 가로축 50%에서 직선이 꺾여요. 내려가는 액체가 위쪽 두 몫에서 아래쪽 네 몫으로 늘어요.",scene),
      lessonStep("비교","더 돌려보내면 몇 단일까요?","구간마다 흐르는 몰수가 일정하다고 봐요. 바닥에서 끓이는 곳도 한 단으로 세요. R을 키우면 단 수를 줄일 수 있지만 식힐 증기가 늘어요.",scene,
        S=>ratio(S)+`<p>제품 한 몫에 증기 <b>${S.r+1}몫</b>을 식혀요. 목표까지 <b>${visible(S).length}단</b>이 걸려요.</p>`)
    ]};
})();

const L2=(()=>{
  const names=["한 통","교반 탱크","관"], conversions=t=>[1-Math.exp(-t),t/(1+t),1-Math.exp(-t)];
  function balance(S){
    const f=100/(1-S.recycle/200), b=f/2;
    return {f,b,back:f-100,left:100-b};
  }
  function scene(S){
    const loop=S.step>=4, B=[],L=[],W=[], m=balance(S);
    const pos=i=>[(i-1)*130,(1-i)*104];
    function vessel(i,h,part,name){
      const [x,y]=pos(i),d=94;
      B.push(drum("base"+i,x,y,0,104,10,"dark"));
      if(part>0) B.push(drum("b"+i,x,y,10,d,h*part,"sun"));
      if(part<1) B.push(drum("a"+i,x,y,10+h*part,d,h*(1-part),"acc"));
      if(i===1) {
        B.push(drum("shaft",x,y,h+10,10,34,"dark"),
          {...drum("mixer",x,y,h+44,68,9,"sun"),p:gearP(8),rot:S.t});
      }
      L.push(tag("name"+i,x,y,loop?300:255,name,-10));
    }
    if(loop){
      vessel(0,100,0,"새 A 100"); vessel(1,m.f,.5,"통 "+num(m.f)); vessel(2,100,m.b/100,"B "+num(m.b));
      if(m.back>0){
        W.push(arrow([front(105,50),front(105,-65),front(0,-65),front(0,-22)],"acc thick"));
        L.push(tag("loop",65,-52,-65,"회수 "+num(m.back),36));
      }
    }else{
      const values=conversions(S.t);
      vessel(0,150,values[0],names[0]+" "+share(values[0]));
      if(S.step>=1) vessel(1,150,values[1],"교반 "+share(values[1]));
      if(S.step>=2){
        const [x,y]=pos(2);
        for(let i=0;i<8;i++){
          const f=1-Math.exp(-S.t*(i+1)/8);
          B.push(drum("ring"+i,x,y,i*24,60,24,"acc"));
          if(f>0) W.push({p:[front(181,i*24-6),front(181+44*f,i*24-6)],tone:"sun thick",over:1});
        }
        L.push(tag("name2",x,y,255,"관 "+share(values[2]),-10));
        B.push(drum("lower",x,y,-25,26,25,"dark"),drum("upper",x,y,192,26,25,"dark"));
        W.push(arrow([front(259,-20),front(259,195)],"solid"));
      }
    }
    if(loop){
      W.push(arrow([front(-146,50),front(-59,50)],"acc"),arrow([front(59,50),front(146,50)],"sun"));
    }else if(S.step>=1){
      W.push(arrow([front(-103,179),front(-103,125),front(-59,125)],"acc"),
        arrow([front(59,45),front(107,45),front(107,-13)],"sun"));
    }
    return {B,L,W};
  }
  const time=S=>ctl(range("반응 시간 눈금","t",S.t,0,4,.25,S.t,"시작","오래"));
  const recycle=S=>ctl(range("남은 A 중 회수율","recycle",S.recycle,0,100,5,S.recycle+"%","그대로 내보내요","전부 돌려요"));
  return {id:"reactors",title:"반응을 계속 돌리기",sub:"A 하나가 B 하나로 바뀌는 반응을 세 가지 장치에서 비교해요.",
    legend:example+" 노란 부분은 B의 몫이에요. 층은 비율을 나타내요.",
    init:()=>({step:0,t:1,recycle:0}),enter:S=>Object.assign(S,{t:1,recycle:S.step===5?75:50}),
    goals:[["전환율 계산",0],["섞임과 머무는 시간",2],["재순환과 물질 수지",5]],
    acts:{},hud:S=>{
      if(S.step<4) return conversions(S.t).slice(0,Math.min(3,S.step+1)).map((x,i)=>[names[i],share(x),i===S.step]);
      const m=balance(S); return [["한 번","50%"],["전체",num(m.b)+"%",1],["남아 나간 A",num(m.left)]];},
    steps:[
      lessonStep("한 통","처음 넣은 A가 얼마나 바뀔까요?","한꺼번에 넣고 기다려요. 남은 A에 비례해 반응하면 한 눈금마다 A가 약 37%씩 남아요. 처음 A 중 B로 바뀐 비율이 <b>전환율</b>이에요.",scene,
        S=>time(S)+`<p>처음 100 중 A가 ${num(100*Math.exp(-S.t))} 남아 전환율은 <b>${share(conversions(S.t)[0])}</b>예요.</p>`),
      lessonStep("교반 탱크","들어오자마자 나갈 수도 있어요","교반 탱크는 계속 넣고 빼면서 골고루 섞어요. 출구와 통 안의 농도가 같아요. 흐름이 일정해지면 평균 한 눈금 머물 때 들어온 A의 절반만 바뀌어요.",scene),
      lessonStep("관","관에서는 앞뒤가 섞이지 않아요","아래로 들어온 A가 위로 갈수록 줄어요. 모두 같은 시간 동안 관을 지나면 한 통에 그만큼 가둬 둔 때와 전환율이 같아요.",scene,
        S=>time(S)+`<p>관의 중간까지 <b>${share(conversions(S.t/2)[2])}</b>, 끝까지 <b>${share(conversions(S.t)[2])}</b>가 바뀌어요.</p>`),
      lessonStep("비교","평균 시간이 같아도 달라요","반응 속도 상수를 시간에 곱한 값을 t라고 해요. 부피가 변하지 않을 때 한 통과 관은 1 − e<sup>−t</sup>, 교반 탱크는 t ÷ (1 + t)로 전환율을 구해요.",scene,
        S=>time(S)+`<p>교반 탱크는 ${S.t} ÷ ${1+S.t} ≈ <b>${share(conversions(S.t)[1])}</b>예요.</p>`),
      lessonStep("회수","남은 A에 기회를 더 줘요","B를 모두 분리하고 남은 A 일부를 돌려요. 통 크기를 조절해 한 번에 절반씩 바꿔요. 흐름이 일정해지면 새 A와 회수한 A가 함께 통에 들어가요.",scene,
        S=>recycle(S)+`<p>통에 들어가는 양은 100 + ${num(balance(S).back)} = <b>${num(balance(S).f)}</b>예요.</p>`),
      lessonStep("수지","공장 밖으로 나간 양을 더해요","들어오고 나간 양, 반응으로 바뀐 양, 안에 쌓인 양을 맞춰 보는 게 <b>물질 수지</b>예요. A 하나가 B 하나로 바뀌고 안에 쌓이지 않으면, 새 A 100은 밖으로 나간 A와 B의 합과 같아요.",scene,
        S=>recycle(S)+`<p>A ${num(balance(S).left)} + B ${num(balance(S).b)} = <b>100</b>이에요. 내부에서 돈 A는 또 더하지 않아요.</p>`)
    ]};
})();

const L3=(()=>{
  // 양쪽 열용량 유량을 각각 1로 정규화. u는 뜨거운 쪽 입구부터 잰 거리 비율.
  function temp(S,u){
    const q=S.n/(1+S.n), d=50*Math.exp(-2*S.n*u);
    return S.rev?[100*(1-q*u),100*q*(1-u)]:[50+d,50-d];
  }
  function scene(S){
    const B=[],W=[],L=[], point=(u,z)=>[216*u-108,108-216*u,z];
    for(let j=0;j<2;j++){
      const tone=j?"acc":"sun", reverse=j&&S.rev;
      const channel=(id,len,d,z,h,tone)=>prism(id,[[-len-d,len-d],[len-d,-len-d],[len+d,-len+d],[-len+d,len+d]],{axis:"z",z,t:h,tone});
      B.push(channel("tube"+j,108,10,j?0:55,45,tone));
      if(!j) B.push(channel("wall",111,12,45,10,"dark"));
      const mid=j?16:84;
      W.push(arrow([point(reverse?.97:.03,mid),point(reverse?.03:.97,mid)],"solid thick"));
      const profile=Array.from({length:61},(_,i)=>point(i/60,145+1.55*temp(S,i/60)[j]));
      W.push({p:profile,tone:tone+" thick"});
      const [a,b,h]=point(S.at/100,145+1.55*temp(S,S.at/100)[j]);
      B.push(drum("read"+j,a,b,h-4,10,8,tone));
      for(let end=0;end<=1;end++){
        const [x,y]=point(end?1.22:-.22,mid);
        L.push(tag("end"+j+end,x,y,mid,(end===Number(reverse)?"입구 ":"출구 ")+num(temp(S,end)[j]),0,j?"":"sun"));
      }
    }
    W.push({p:[point(S.at/100,96),point(S.at/100,318)],tone:"mute"});
    if(S.n>0) for(let i=1;i<12;i+=2) W.push(arrow([point(i/12,70),point(i/12,30)],"sun"));
    return {B,L,W};
  }
  const flow=S=>ctl(picks("B가 들어오는 쪽","rev",["왼쪽","오른쪽"],S.rev));
  const area=S=>ctl(range("열이 통하는 면적 눈금","n",S.n,0,4,.25,S.n,"없음","넓게"));
  const gain=S=>temp(S,S.rev?0:1)[1];
  return {id:"heat",title:"열을 돌려쓰기",sub:"뜨거운 A가 식으면서 찬 B에 건네는 열을 계산해요.",
    legend:"가상 온도 눈금으로 만든 예시예요. 노랑은 A, 위의 두 선은 온도예요.",
    init:()=>({step:0,n:1,rev:0,at:50}),enter:S=>Object.assign(S,{n:1,rev:+(S.step>=2),at:50}),
    goals:[["두 흐름의 열 수지",0],["위치에 따른 온도 차",2],["회수한 열의 쓰임",4]],
    acts:{},hud:S=>{const [a,b]=temp(S,S.at/100);return [["지점 A",num(a)],["지점 B",num(b)],["온도 차",num(a-b),1]];},
    steps:[
      lessonStep("벽","서로 섞이지 않고 열만 건너요","열교환기 안에서 A와 B는 얇은 벽을 사이에 두고 흘러요. 두 흐름이 한 눈금 변할 때 주고받는 열이 같고 밖으로 새는 열은 없다고 해요.",scene),
      lessonStep("나란히","입구에서 온도가 빨리 변해요","왼쪽에서 함께 출발해요. 처음에는 온도 차가 100이라 열이 빠르게 건너요. 오른쪽으로 갈수록 두 온도가 가까워져요.",scene,
        S=>ctl(range("왼쪽부터 거리","at",S.at,0,100,5,S.at+"%","입구","출구"))+`<p>여기까지 A가 잃은 열과 B가 얻은 열은 각각 <b>${num(temp(S,S.at/100)[1])}</b>이에요.</p>`),
      lessonStep("마주 보기","B만 반대쪽에서 넣어 봐요","오른쪽에서 온 B는 왼쪽으로 갈수록 더 뜨거운 A를 만나요. 이 예에서는 마주 흐르면 어느 위치에서나 두 온도의 차가 같아요.",scene,
        S=>flow(S)+`<p>B 출구는 <b>${num(gain(S))}</b>예요. B의 화살표 끝을 찾아보세요.</p>`),
      lessonStep("면적","벽을 더 넓히면 어떻게 될까요?","마주 흐를 때 면적 눈금을 N이라 하면 옮긴 열은 100 × N ÷ (1 + N)이에요. 벽의 재질과 흐르는 양은 그대로예요.",scene,
        S=>area(S)+`<p>100 × ${S.n} ÷ ${1+S.n} ≈ <b>${num(gain(S))}</b>만큼 옮겨요.</p>`),
      lessonStep("열 회수","다음 공정에서 쓸 열을 아껴요","B를 0에서 100까지 데우려면 열이 100 필요해요. 버리던 A의 열로 먼저 데우면 부족한 만큼만 더 채우면 돼요.",scene,
        S=>area(S)+`<p>되찾은 열 ${num(gain(S))}에 <b>${num(100-gain(S))}</b>만 더하면 돼요.</p>`)
    ]};
})();

const L4=(()=>{
  const clamp=(x,max)=>Math.max(0,Math.min(max,x));
  const reset=S=>Object.assign(S,{history:[30],elapsed:0,trip:false,spill:0});
  function rates(S){
    const h=S.history.at(-1), seen=S.history[Math.max(0,S.history.length-1-S.lag)];
    const requested=S.step>=4?0:S.step<2?S.valve:clamp(6+S.gain*(seen-50),16);
    const input=S.trip?0:6;
    return {h,seen,out:Math.min(requested,h+input),input};
  }
  function tick(S){
    if(S.history.length>=25) return false;
    const {h,out,input}=rates(S), next=h+input-out;
    S.spill+=Math.max(0,next-100);
    S.history.push(clamp(next,100));
    if(S.step===5 && S.protect && next>=85) S.trip=true;
    return S.history.length<25;
  }
  function scene(S){
    const {h,out}=rates(S), B=[drum("foot",-110,110,0,134,12,"dark"),
      ...(h>0?[drum("fill",-110,110,12,112,2*h,S.step>=4&&h>=70?"bad":"acc")]:[]),
      drum("cap",-110,110,215,132,9,"dark"),
      rod("feed",[-210,250],[-110,250],{y:102,t:16,tone:S.trip?"bad":"acc"}),
      drum("neck",-110,110,224,16,18,"dark"),
      rod("exit",[-54,20],[79,20],{y:102,t:16,tone:"dark"}),
      drum("valve",18,110,28,32,16,"dark"),
      drum("stem",18,110,44,10,30,"dark"),
      {...drum("wheel",18,110,74,64,9,"sun"),p:gearP(10,.08),rot:out*.15},
      rod("handle",[-9,110],[45,110],{axis:"z",z:83,t:5,width:7,rot:out*.15,tone:"dark"})];
    const p=(i,v)=>[i*6,-i*6,12+2*v],W=[];
    for(const x of [-170,-50]) B.push(drum("post"+x,x,110,12,6,203,"thin"));
    W.push({p:[p(0,100),p(0,0),p(24,0)],tone:"solid"},{p:[p(0,50),p(24,50)],tone:""});
    S.history.forEach((v,i)=>{
      const [x,y,z]=p(i,v);
      B.push(drum("sample"+i,x,y,z-3,7,6,S.step>=4&&v>=70?"bad":"acc"));
    });
    if(S.history.length>1) W.push({p:S.history.map((v,i)=>p(i,v)),tone:"acc thick"});
    if(S.step>=4) W.push({p:[p(0,70),p(24,70)],tone:"bad"});
    if(S.step===5&&S.protect) B.push(drum("stop",-175,110,258,30,20,S.trip?"bad":"sun"));
    const L=[tag("in",-155,110,280,S.trip?"차단":"유입 6",-35),
      tag("out",18,110,0,"배출 "+num(out),57,"sun"),
      tag("plot",72,-72,212,S.spill?"넘침 "+num(S.spill):S.trip?"유입 차단":S.step>=4&&h>=70?"높이 경보":"높이 기록",-38)];
    return {B,L,W,V:[[-210,110,320],[145,-145,0]]};
  }
  const run=S=>ctl((S.history.length<25?playBtn("run","재생",16)+act("once","+1",1):"")+act("restart","처음",1));
  const status=S=>{const {h,input,out}=rates(S);return `<p>다음 높이는 ${num(h)} + ${input} − ${num(out)} ≈ <b>${num(clamp(h+input-out,100))}</b>예요.</p>`;};
  return {id:"control",title:"흐름을 맞추는 밸브",sub:"탱크 높이 50을 목표로 들어오고 나가는 양을 맞춰요.",
    legend:"설명을 위해 만든 가상 눈금이에요. 오른쪽 점은 시간별 높이, 점선은 목표예요.",
    init:()=>reset({step:0,valve:4,gain:.5,lag:0,protect:1}),
    enter:S=>{reset(S); Object.assign(S,{valve:4,gain:.5,lag:S.step===3?3:0,protect:1});},
    changed:(S,key)=>{if(key!=="valve") reset(S);},
    acts:{once:tick,restart:reset,run:(S,dt)=>{
      S.elapsed+=dt;
      if(S.elapsed>=.35){S.elapsed-=.35;return tick(S);}
      return S.history.length<25;
    }},
    goals:[["높이가 변하는 이유",0],["되먹임과 지연",3],["경보와 독립 차단",5]],
    hud:S=>{const {h,seen,out}=rates(S);return [["시간",S.history.length-1],["높이",num(h),1],S.step===3?["측정값",num(seen)]:["배출",num(out)]];},
    steps:[
      lessonStep("쌓임","들어온 양에서 나간 양을 빼요","폭이 일정한 탱크예요. 한 칸마다 6이 들어오고 4가 나가면 높이는 2씩 올라요. 30에서 출발해 몇 칸 뒤에 50이 될까요?",scene,S=>run(S)+status(S)),
      lessonStep("손으로","목표에 닿으면 밸브를 맞춰요","배출을 줄이면 빨리 차요. 높이 50에 닿으면 들어오는 만큼 내보내세요. 비면 있는 만큼만 나가요.",scene,
        S=>ctl(range("배출 밸브","valve",S.valve,0,12,1,S.valve,"닫기","열기"))+run(S)),
      lessonStep("되먹임","높이를 보고 다시 조절해요","높이를 재서 밸브에 반영하는 게 <b>되먹임</b>이에요. 50보다 높으면 더 열고 낮으면 덜 열어요. 배출은 0에서 16 사이예요.",scene,
        S=>run(S)+`<p>배출은 6에 높이 차의 절반을 더한 뒤 범위 안으로 맞춘 <b>${num(rates(S).out)}</b>이에요.</p>`),
      lessonStep("지연","옛날 높이를 보면 흔들려요","측정값이 늦게 오면 이미 목표를 넘고도 계속 채울 수 있어요. 지연을 바꾸고 재생해 목표 높이 주변에서 얼마나 크게 흔들리는지 보세요.",scene,
        S=>ctl(picks("측정 지연 (칸)","lag",["0","1","2","3"],S.lag))+run(S)),
      lessonStep("경보","밸브가 닫힌 채 멈췄어요","배출이 끊겼어요. 높이 70부터 경보가 울려도 유입은 계속돼요. 탱크 한도 100을 넘은 양은 따로 세어요.",scene,S=>run(S)),
      lessonStep("보호","다른 장치가 유입을 막아요","평소 제어가 실패하면 경보로 알려요. 별도 센서가 85 이상을 감지하면 유입을 차단해요. 그래도 넘칠 때를 대비해 받이도 둬요.",scene,
        S=>ctl(picks("독립 차단 장치","protect",["없음","있음"],S.protect))+run(S))
    ]};
})();

startApp("chemplant",[L1,L2,L3,L4]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
