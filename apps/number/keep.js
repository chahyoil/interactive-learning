/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";

const sampleNote="설명을 위해 만든 예시예요.";
const slide=(S,name,key,min,max)=>range(name,key,S[key],min,max,1,S[key],min,max);
const disk=(id,x,y,r,h,tone,top="",z=0)=>({
  ...CYL,id,x:x-r,y:y-r,z,w:r*2,d:r*2,h,tone,top:String(top),ts:24
});
// 같은 높이로 보이도록 대각선 위에 놓아요.
function counters(values,focus=-1,prefix="coin"){
  const gap=Math.min(112,410/values.length), r=gap*.45;
  return {B:values.map((v,i)=>{
    const x=(i-(values.length-1)/2)*gap;
    return disk(prefix+i,x,-x,r,focus===i?48:22,focus===i?"sun":"acc",v);
  })};
}
function powerMod(a,e,m){
  let v=1;
  while(e>0){
    if(e%2) v=v*a%m;
    e=Math.floor(e/2);
    a=a*a%m;
  }
  return v;
}

const L1=(()=>{
  const primes=[2,3,5,7,11,13];
  function factors(n){
    const a=[];
    for(let i=2;i*i<=n;i++) while(n%i===0){ a.push(i); n/=i; }
    if(n>1) a.push(n);
    return a;
  }
  const left=S=>Array.from({length:30},(_,i)=>i+1).filter(n=>n>1&&!primes.slice(0,S.round).some(p=>n>p&&n%p===0));
  function sieve(S){
    const keep=left(S);
    return {B:Array.from({length:30},(_,i)=>{
      const n=i+1, on=keep.includes(n);
      return {id:"n"+n,x:i%6*66-194,y:Math.floor(i/6)*66-160,z:0,w:58,d:58,h:on?14:3,
        top:on?String(n):"",ts:23,tone:!on?"ghost thin":S.round===3?"acc":n===primes[S.round]?"sun":""};
    })};
  }
  const list=S=>primes.slice(0,S.count);
  const extra=S=>list(S).reduce((a,b)=>a*b,1)+1;
  function proof(S){
    const sc=counters(list(S),-1,"prime");
    const n=extra(S), result=disk("one",-155,-155,72,30,"sun",n);
    sc.B.push(result);
    sc.L=[above(result,S.step===5?factors(n).join(" × "):"소수의 곱 + 1",{dy:-84})];
    return sc;
  }
  return {id:"prime",title:"소수 찾기",sub:"배수를 지워 소수를 모으고, 목록 밖의 소수를 찾아봐요.",legend:sampleNote,
    init:()=>({step:0,round:0,num:24,count:3}),
    enter:S=>{ S.round=S.step>=2?3:0; S.num=24; S.count=S.step===5?6:3; },
    acts:{erase:S=>{ S.round=(S.round+1)%4; }},
    goals:[["체로 소수 찾기",2],["소인수분해",3],["소수가 끝없는 이유",5]],
    hud:S=>S.step<3?[["남은 수",left(S).length+"개",1],["거른 배수",primes.slice(0,S.round).join(" · ")||"없음"]]:
      S.step===3?[["원래 수",S.num],["소인수의 곱",factors(S.num).join(" × "),1]]:
      [["곱에 1 더하기",extra(S),1],["새 소인수",factors(extra(S))[0]]],
    steps:[
      {n:"소수",k:"개념",h:"1은 왜 빠졌을까요?",
       b:"<p>자연수 중에서 약수가 딱 두 개인 수를 <b>소수</b>라고 해요. 2는 1과 2로만 나누어떨어져요. 1은 약수가 하나라서 먼저 비워 뒀어요.</p>",scene:sieve},
      {n:"배수 지우기",k:"직접 해보기",h:"노란 수만 남기고 걸러요",
       b:"<p>2는 남기고 4, 6, 8처럼 더 큰 배수를 지워요. 다음 소수로 반복하는 방법이 <b>에라토스테네스의 체</b>예요.</p>",
       c:S=>ctl(act("erase",S.round===3?"처음부터 다시":primes[S.round]+"의 더 큰 배수 지우기"))+
         "<p>"+(S.round===3?"남은 10개가 모두 소수예요.":"이번에 지울 수: "+left(S).filter(n=>n>primes[S.round]&&n%primes[S.round]===0).join(", "))+"</p>",scene:sieve},
      {n:"멈출 때",k:"원리",h:"5의 배수까지만 지워도 돼요",
       b:"<p>30 이하의 수를 1보다 큰 두 수의 곱으로 썼다고 해 봐요. 둘 다 6 이상이면 곱이 36 이상이 돼요.</p><p>그러니 작은 쪽에 2, 3, 5 중 적어도 하나가 약수로 들어 있어요.</p>",scene:sieve},
      {n:"소인수",k:"직접 해보기",h:"곱을 소수까지 쪼개요",
       b:"<p>수를 나누어떨어지게 하는 소수를 <b>소인수</b>라고 해요. 몫이 1이 될 때까지 소수로 나누면 소인수분해가 돼요.</p>",
       c:S=>{ let n=S.num; return ctl(slide(S,"나눌 수","num",2,30))+"<p>"+factors(n).map(p=>n+" ÷ "+p+" = "+(n/=p)).join("<br>")+"</p>"; },
       scene:S=>{
         const parts=factors(S.num), sc=counters(parts);
         sc.L=[{id:"product",x:0,y:0,z:22,dy:-84,text:parts.length===1?"소수 "+S.num:S.num+" = "+parts.join(" × ")}];
         return sc;
       }},
      {n:"하나 더",k:"직접 해보기",h:"모두 곱하고 1을 더해요",
       b:"<p>아래 소수를 모두 곱한 뒤 1을 더한 게 위의 수예요. 아래 어느 소수로 나눠도 <b>1이 남아요.</b></p>",
       c:S=>ctl(slide(S,"목록 길이","count",2,6))+"<p>"+list(S).join("×")+" + 1 = "+extra(S)+"<br>소인수분해 결과: "+factors(extra(S)).join(" × ")+"</p>",scene:proof},
      {n:"끝없는 목록",k:"원리",h:"목록 밖에 소수가 또 있어요",
       b:"<p>30031은 59×509예요. 새 수 자체가 소수일 필요는 없어요.</p><p>소수를 아무리 많이 적어도 곱에 1을 더한 수의 소인수는 모두 목록 밖에 있어요. 그래서 소수는 끝이 없어요.</p>",scene:proof}
    ]};
})();

const L2=(()=>{
  function clockFace(S){
    const angle=t=>t*Math.PI/6-3*Math.PI/4;
    const B=[disk("dial",0,0,205,14,""),disk("pin",0,0,18,20,"dark","",14)];
    for(let i=0;i<12;i++){
      const t=angle(i);
      B.push(disk("hour"+i,158*Math.cos(t),158*Math.sin(t),33,9,i===S.hour%12?"sun":"",i,14));
    }
    B.push({id:"hand",axis:"z",x:-116,y:-8,z:34,w:232,d:16,h:6,tone:"acc",
      rot:angle(S.hour+S.fraction),p:[[0,-.5],[.5,0],[0,.5]]});
    return {B,V:[[-205,-205,0],[205,205,0]]};
  }
  const powers=[1,2,4,8,16];
  const used=S=>powers.filter(p=>S.exp&p);
  function squares(S){
    const sc=counters(powers.map(p=>powerMod(3,p,7)));
    sc.B.forEach((b,i)=>{
      const selected=S.step===2||used(S).includes(powers[i]);
      b.tone=selected?"sun":"";
      if(!selected) b.h=6;
    });
    sc.L=sc.B.map((b,i)=>above(b,"3^"+powers[i],{dy:-62}));
    return sc;
  }
  function lengths(S){
    const {a,b}=S, B=[];
    for(let i=0;i<a;i++) B.push({id:"unit"+i,x:-216+9*i,y:-62,z:0,w:8,d:48,h:16,
      tone:i>=a-a%b?"sun":Math.floor(i/b)%2?"":"acc"});
    B.push({id:"measure",x:-216,y:46,z:0,w:b*9,d:48,h:16,tone:"dark"});
    return {B,V:[[216,0,0]]};
  }
  const reset=S=>Object.assign(S,{hour:15,fraction:0,exp:13,a:48,b:18});
  const div=S=>S.a+" = "+S.b+" × "+Math.floor(S.a/S.b)+" + "+S.a%S.b;
  return {id:"mod",title:"시계처럼 도는 나머지",sub:"한 바퀴를 덜어 내는 계산으로 큰 곱도 짧게 다뤄요.",legend:sampleNote,
    init:()=>reset({step:0}),enter:reset,
    changed:(S,k)=>{ if(k==="hour"){ stop(); S.fraction=0; } },
    acts:{
      spin:(S,dt)=>{
        if(S.hour===36) S.hour=0;
        S.fraction+=dt*3;
        if(S.fraction>=1){ S.hour++; S.fraction--; }
        if(S.hour===36){ S.fraction=0; return false; }
      },
      divide:S=>{ if(S.a%S.b) [S.a,S.b]=[S.b,S.a%S.b]; else reset(S); }
    },
    goals:[["나머지로 시각 읽기",1],["거듭제곱을 빠르게 계산하기",3],["최대공약수 구하기",5]],
    hud:S=>S.step<2?[["바퀴",Math.floor(S.hour/12)],["나머지",S.hour%12,1]]:
      S.step<4?[["거듭제곱","3^"+S.exp],["7로 나눈 나머지",powerMod(3,S.exp,7),1]]:
      [["긴 막대",S.a],["짧은 막대",S.b],["나머지",S.a%S.b,1]],
    steps:[
      {n:"한 바퀴",k:"개념",h:"15칸을 가면 3에 닿아요",
       b:"<p>12 대신 0을 쓴 시계예요. 0에서 15칸을 가면 한 바퀴를 돌고 3칸이 남아요. 15를 12로 나눈 <b>나머지</b>가 3이에요.</p>",scene:clockFace},
      {n:"돌리기",k:"직접 해보기",h:"12칸 차이면 다시 만나요",
       b:"<p>3칸, 15칸, 27칸을 비교해 보세요. 12의 배수만큼 움직이면 같은 자리에 돌아와요.</p>",
       c:S=>ctl(slide(S,"0에서 간 칸","hour",0,36)+playBtn("spin","바늘 돌리기",16))+"<p>"+S.hour+" = 12 × "+Math.floor(S.hour/12)+" + "+S.hour%12+"</p>",scene:clockFace},
      {n:"제곱",k:"원리",h:"제곱할 때마다 작게 줄여요",
       b:"<p>3^13은 3을 13번 곱한 수예요. 곱할 때 7의 배수 부분은 곱한 뒤에도 7의 배수라서 미리 빼도 돼요.</p><p>3²은 9라서 2가 남아요. 그 2를 제곱하면 3⁴의 나머지 4가 나와요.</p>",scene:squares},
      {n:"골라 곱하기",k:"직접 해보기",h:"지수를 2의 거듭제곱으로 나눠요",
       b:"<p>위에 붙은 수를 지수라고 해요. 지수의 합이 맞도록 골라서 노란 나머지끼리 곱해요.</p>",
       c:S=>ctl(slide(S,"지수","exp",1,29))+"<p>"+S.exp+" = "+used(S).join(" + ")+"<br>선택한 값의 곱은 "+used(S).map(p=>powerMod(3,p,7)).join(" × ")+"<br>7로 나눈 나머지: <b>"+powerMod(3,S.exp,7)+"</b></p>",scene:squares},
      {n:"막대",k:"개념",h:"두 길이를 함께 재는 눈금",
       b:"<p>48과 18을 모두 나누어떨어지게 하는 가장 큰 수가 <b>최대공약수</b>예요. 48에서 18을 두 번 빼면 노란 12가 남아요.</p><p>48과 18을 재는 눈금은 12도 재고, 18과 12를 재는 눈금은 48도 재요.</p>",scene:lengths},
      {n:"호제법",k:"직접 해보기",h:"짧은 막대와 나머지를 재요",
       b:"<p>두 수를 짧은 길이와 나머지로 바꿔도 최대공약수는 같아요. 이렇게 반복하는 게 <b>유클리드 호제법</b>이에요.</p>",
       c:S=>ctl(act("divide",S.a%S.b?"나머지로 바꾸기":"다시 재기"))+"<p>"+div(S)+(S.a%S.b?"":"<br>딱 맞아요. 최대공약수는 "+S.b+"이에요.")+"</p>",scene:lengths}
    ]};
})();

const L3=(()=>{
  const reset=S=>Object.assign(S,{a:6,b:15,swap:false,progress:0});
  function exchange({a,b}){
    const A=powerMod(5,a,23), B=powerMod(5,b,23);
    return {A,B,x:powerMod(B,a,23),y:powerMod(A,b,23)};
  }
  function paint(S){
    const {A,B,x,y}=exchange(S), s=S.step, swap=s>2||S.swap;
    const sc={B:[],L:[]};
    for(let i=0;i<2;i++){
      const source=swap?1-i:i, value=s===0?5:s>=3?(i?y:x):source?B:A;
      const h=44+value*3, u=i?108:-108;
      // 서로 반대쪽 반원을 돌아 두 통이 가운데에서 겹치지 않아요.
      const angle=S.progress*Math.PI, side=u*Math.cos(angle), depth=u*Math.sin(angle)*1.25;
      const cx=side+depth, cy=-side+depth;
      const pot=disk("pot"+source,cx,cy,68,h,"");
      sc.B.push(pot,disk("rim"+source,cx,cy,73,9,"dark","",h),
        disk("ink"+source,cx,cy,63,6,s===0?"sun":s>=3?"acc":source?"acc":"bad",s?value:"노랑",h+9));
      const name=(i?"나래":"다온")+(s===0?"":s>=3?"의 결과":swap?(i?"가 받은 값":"이 받은 값"):"의 값");
      sc.L.push(above(pot,name,{id:"person"+i,dy:-110,...(s===2?{x:u,y:-u,z:190}:{})}));
    }
    if(s===2) sc.V=[[210,210,0],[-210,-210,120]];
    if(s===2&&!S.progress) sc.W=[-1,1].map(dir=>({
      p:[[-dir*52,dir*52,76+dir*18],[dir*52,-dir*52,76+dir*18]],tone:"solid thick",arrow:1
    }));
    return sc;
  }
  const config=S=>ctl(slide(S,"다온의 비밀 a","a",2,10));
  const result=S=>{ const v=exchange(S); return "<p>다온은 "+v.B+"^"+S.a+" → <b>"+v.x+"</b><br>나래는 "+v.A+"^"+S.b+" → <b>"+v.y+"</b></p>"; };
  return {id:"dh",title:"둘이서 비밀 만들기",sub:"디피-헬먼 키 교환으로 같은 수를 따로 계산해요.",legend:"작은 수로 만든 예시예요. 화살표 뒤는 23으로 나눈 나머지예요.",
    init:()=>reset({step:0}),enter:reset,acts:{swap:(S,dt)=>{
      S.progress+=dt/1.1;
      if(S.progress>=1){ S.progress=0; S.swap=!S.swap; return false; }
    }},
    goals:[["물감 섞기와 키 교환",0],["공개할 값 계산하기",1],["공유값이 같은 이유",4]],
    hud:S=>{ const v=exchange(S); return S.step===0?[["공통 물감","노랑"],["공개한 수","5와 23"]]:
      S.swap?[["다온이 받은 값",v.B,1],["나래가 받은 값",v.A,1]]:
      S.step<3?[["다온이 보낼 값",v.A,1],["나래가 보낼 값",v.B,1]]:[["다온의 결과",v.x,1],["나래의 결과",v.y,1]]; },
    steps:[
      {n:"공통 물감",k:"비유",h:"둘 다 노랑으로 시작해요",
       b:"<p>다온과 나래가 노란 물감을 한 통씩 받아요. 각자 자기만 아는 색을 섞고, 섞인 물감만 바꿔 가질 거예요.</p><p>디피-헬먼에서는 노랑 대신 시작할 수 5와 나눌 수 23을 함께 정해요.</p>",scene:paint},
      {n:"섞기",k:"직접 해보기",h:"비밀로 정한 만큼 곱해요",
       b:"<p>각자 비밀로 정한 수만큼 5를 곱해요. 23으로 나눈 나머지만 상대에게 보여 줘요.</p>",
       c:S=>config(S)+"<p>다온은 5^"+S.a+" → "+exchange(S).A+"<br>나래는 5^15 → "+exchange(S).B+"</p>",scene:paint},
      {n:"교환",k:"직접 해보기",h:"섞은 물감만 주고받아요",
       b:"<p>이번에는 비밀 수를 6과 15로 정했어요. 두 통을 바꿔 보세요. 비밀 수는 각자 가지고 있어요.</p>",
       c:S=>ctl(playBtn("swap",S.swap?"돌려놓기":"두 통 바꾸기",16))+"<p>다온의 통 → "+(S.swap?exchange(S).B:exchange(S).A)+"<br>나래의 통 → "+(S.swap?exchange(S).A:exchange(S).B)+"</p>",scene:paint},
      {n:"다시 섞기",k:"원리",h:"받은 통에 내 색을 더해요",
       b:"<p>두 통에는 이제 노랑과 두 사람의 색이 모두 들어 있어요. 수로는 <b>받은 값</b>을 내 비밀 수만큼 곱하고 다시 나머지를 구해요.</p>",c:result,scene:paint},
      {n:"같은 결과",k:"직접 해보기",h:"곱하는 순서만 달라요",
       b:"<p>둘 다 결국 5를 a×15번 곱해요. 15×a도 같으니 결과가 일치해요. 다온의 수를 바꿔 확인해 보세요.</p>",
       c:S=>config(S)+result(S),scene:paint}
    ]};
})();

const L4=(()=>{
  const p=61,q=53,n=p*q,phi=(p-1)*(q-1), exps=[7,17,23];
  const reset=S=>Object.assign(S,{m:65,choice:1,open:S.step===4});
  function keys(S){
    const e=exps[S.choice];
    let d=1;
    while((d*e)%phi!==1) d++;
    const cipher=powerMod(S.m,e,n);
    return {e,d,cipher,plain:powerMod(cipher,d,n)};
  }
  function pair(S){
    const {e,d}=keys(S), first=S.step===0;
    const sc=counters(first?[p,q]:[e,d],1,"key");
    sc.L=sc.B.map((b,i)=>above(b,first?["소수 p","소수 q"][i]:["공개 지수","비밀 지수"][i],{dy:-70}));
    return sc;
  }
  function lock(S){
    const {cipher,plain}=keys(S), open=S.open;
    const B=[{id:"case",x:-103,y:-48,z:0,w:206,d:96,h:113,face:String(open?plain:cipher),fs:42,tone:open?"sun":"acc"}];
    const lift=open?46:0;
    B.push(rod("left",[-62,113+lift],[-62,182+lift],{y:-15,t:30,width:26,tone:"dark"}),
      rod("right",[62,113],[62,182+lift],{y:-15,t:30,width:26,tone:"dark"}));
    const arc=[];
    for(const r of [75,49]) for(let i=0;i<=20;i++){
      const t=Math.PI*(r===75?i:20-i)/20;
      arc.push([r*Math.cos(t),182+lift+r*Math.sin(t)]);
    }
    B.push(prism("bow",arc,{y:-15,t:30,tone:"dark"}));
    return {B,L:[{id:"state",x:0,y:0,z:257+lift,dy:-46,text:S.step===4?"작은 수의 한계":open?"푼 수":"잠근 수"}]};
  }
  const message=S=>ctl(slide(S,"보낼 수","m",61,81));
  return {id:"rsa",title:"공개하는 열쇠",sub:"RSA에서 잠그는 열쇠와 푸는 열쇠가 어떻게 짝이 되는지 봐요.",legend:"원리만 보여 주는 작은 RSA 예시예요. 실제 보안에 쓰면 안 돼요.",
    init:()=>reset({step:0}),enter:reset,acts:{unlock:S=>{ S.open=!S.open; }},
    goals:[["두 소수로 열쇠 만들기",1],["공개키로 잠그기",2],["개인키로 풀기",3],["작은 수의 한계",4]],
    hud:S=>{ const k=keys(S); return S.step===0?[["두 소수의 곱",n,1],["열쇠 계산용 수",phi]]:
      S.step===1?[["공개키","("+n+", "+k.e+")"],["개인키","("+n+", "+k.d+")",1]]:
      [["보낸 수",S.m],["잠근 수",k.cipher,1],["푼 수",S.open?k.plain:"–",S.open]]; },
    steps:[
      {n:"두 소수",k:"개념",h:"먼저 두 소수를 곱해요",
       b:"<p>61×53 = <b>3233</b>이에요. 잠그고 풀 때 모두 이 수로 나눈 나머지를 써요.</p><p>열쇠 한 쌍을 만들 때는 두 소수에서 각각 1을 빼고 곱한 60×52 = 3120도 필요해요.</p>",scene:pair},
      {n:"열쇠 만들기",k:"직접 해보기",h:"곱해서 1이 남는 짝을 찾아요",
       b:"<p>3120과 최대공약수가 1인 지수 e를 골라요. e와 곱해 3120으로 나누면 1이 남는 수 d는 비밀로 둬요.</p>",
       c:S=>{ const {e,d}=keys(S); return ctl(picks("공개 지수 e","choice",exps,S.choice))+"<p>"+e+" × "+d+" = 3120 × "+Math.floor(e*d/phi)+" + 1</p>"; },scene:pair},
      {n:"잠그기",k:"직접 해보기",h:"공개키로 숫자를 잠가요",
       b:"<p>이제 e는 17로 정해요. 누구나 보낼 수를 17번 곱하고 3233으로 나눈 나머지를 보낼 수 있어요.</p>",
       c:S=>message(S)+"<p>"+S.m+"^17을 3233으로 나눈 나머지: <b>"+keys(S).cipher+"</b></p>",scene:lock},
      {n:"풀기",k:"직접 해보기",h:"비밀 지수로 되돌려요",
       b:"<p>65를 잠근 수를 받았어요. 짝을 이룬 비밀 지수 2753으로 거듭제곱하고 3233으로 나눠 보세요.</p>",
       c:S=>ctl(act("unlock",S.open?"다시 잠그기":"개인키로 풀기"))+"<p>"+keys(S).cipher+"^2753을 나눈 나머지 → "+(S.open?keys(S).plain:"?")+"</p>",scene:lock},
      {n:"작은 수",k:"원리",h:"작은 수로는 비밀을 못 지켜요",
       b:"<p>3233처럼 작은 수는 금방 소인수분해돼서 비밀 열쇠도 쉽게 드러나요.</p><p>RSA는 잘 고른 큰 두 소수의 곱을 소인수분해하기 어렵다는 점에 기대요. 실제로는 검증된 암호 도구를 써요.</p>",scene:lock}
    ]};
})();

const L5=(()=>{
  // 바코드 연습용 열두 자리와 룬 연습용 네 자리
  const ean=[0,0,0,0,0,0,2,4,6,8,1,3], short=[3,6,2,9];
  const sum=a=>a.reduce((x,y)=>x+y,0);
  function check(S){
    const luhn=S.step>=3, src=luhn?short:ean;
    const weight=i=>luhn?((src.length-i)%2?2:1):(i%2?3:1);
    const term=(d,i)=>{
      const v=d*weight(i);
      return luhn&&v>9?v-9:v;
    };
    const base=sum(src.map(term)), digit=(10-base%10)%10;
    const digits=[...src,digit], bad=S.step===2||S.step===5;
    if(bad) digits[S.pos]=(digits[S.pos]+1)%10;
    const terms=digits.map(term), total=sum(terms);
    return {digits,terms,base,digit,total,bad,weight};
  }
  function board(S){
    const {digits,terms,bad,weight}=check(S), B=[], long=digits.length===13;
    const cols=long?7:5, pitch=long?68:90, first=S.step===0||S.step===3;
    digits.forEach((d,i)=>{
      const last=i===digits.length-1, x=(i%cols-cols/2)*pitch+4, y=long?Math.floor(i/cols)*154-138:-54;
      const tone=bad&&i===S.pos?"bad":last?"sun":weight(i)>1?"acc":"";
      B.push({id:"digit"+i,x,y,z:0,w:pitch-8,d:72,h:46,top:last&&first?"?":String(d),ts:26,
        face:last?"검사":first?"×"+weight(i):String(terms[i]),fs:last?18:22,tone,
        hit:bad?["pos",i]:null});
    });
    return {B};
  }
  const reset=S=>{ S.pos=S.step===2?7:short.length; };
  function error(S){
    const {digits,total}=check(S);
    return ctl(range("바꿀 칸","pos",S.pos,0,digits.length-1,1,(S.pos+1)+"번째","첫 칸","검사 칸"))+
      "<p>바꾼 숫자 "+(digits[S.pos]+9)%10+" → "+digits[S.pos]+"<br>합이 "+total+"이므로 <b>오류</b>예요.</p>";
  }
  const sumLine=S=>{
    const {terms,digit,base,total}=check(S);
    return "<p>"+terms.slice(0,-1).join(" + ")+" = "+base+"<br>"+base+" + <b>"+digit+"</b> = "+total+"</p>";
  };
  return {id:"checksum",title:"틀린 숫자 찾아내기",sub:"마지막 한 자리를 붙여 잘못 입력한 숫자를 알아봐요.",legend:"설명용 예시예요. 윗면은 숫자, 앞면은 곱할 수나 계산 결과예요.",
    init:()=>({step:0,pos:1}),enter:reset,acts:{},
    goals:[["EAN-13 검사 숫자 계산",1],["룬 방식으로 두 배 하기",3],["한 자리 오류 검출",5]],
    hud:S=>{ const v=check(S); return S.step===0||S.step===3?[["앞자리 합산",v.base],["검사 숫자","?"]]:
      [["전체 합",v.total],["10으로 나눈 나머지",v.total%10,1],["판정",v.total%10?"오류":"통과"]]; },
    steps:[
      {n:"바코드",k:"개념",h:"마지막 칸을 비워 뒀어요",
       b:"<p>바코드 EAN-13의 앞 12자리에 왼쪽부터 1과 3을 번갈아 곱해요. 첫 줄을 다 읽고 다음 줄로 이어 가세요.</p><p>합을 10의 배수로 만드는 마지막 한 자리가 <b>검사 숫자</b>예요.</p>",scene:board},
      {n:"합 맞추기",k:"원리",h:"10의 배수까지 얼마나 남았죠?",
       b:"<p>앞면에 곱한 값을 적었어요. 모두 더한 뒤 다음 10의 배수까지 모자란 만큼 채워요. 이미 10의 배수면 0을 붙여요.</p>",c:sumLine,scene:board},
      {n:"오타",k:"직접 해보기",h:"한 칸만 바꿔 보세요",
       b:"<p>고른 한 칸만 원래 숫자보다 1 커져요. 9는 0이 돼요. 다른 칸을 고르면 앞의 칸은 원래대로 돌아와요. 나머지가 0이 아니면 입력이 틀린 거예요.</p>",c:error,scene:board},
      {n:"룬 방식",k:"개념",h:"이번엔 오른쪽부터 세요",
       b:"<p>카드 번호에 쓰이는 <b>룬 방식</b>을 짧은 연습용 숫자로 해 봐요. 검사 칸 바로 왼쪽부터 한 칸씩 건너뛰며 두 배로 만들어요.</p><p>두 자리 결과는 각 자리를 더해요. 9×2는 18이니 1+8로 9예요.</p>",scene:board},
      {n:"검사 숫자",k:"원리",h:"12는 1과 2를 더해 3이에요",
       b:"<p>6도 두 배로 만들면 12라서 3으로 바꿔요. 나머지 칸은 앞면을 따라 더해 보세요. 이번에도 합의 끝자리를 0으로 맞춰요.</p>",c:sumLine,scene:board},
      {n:"오류 검출",k:"직접 해보기",h:"검사 숫자가 틀려도 걸려요",
       b:"<p>한 자리 오류는 모두 알아내요. 빨간 칸은 우리가 바꾼 곳이에요. 검사 결과만으로는 어느 칸이 틀렸는지 알 수 없어요.</p>",c:error,scene:board}
    ]};
})();

startApp("number",[L1,L2,L3,L4,L5]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
