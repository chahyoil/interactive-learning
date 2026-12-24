"use strict";

// 금화 더미와 방목지
SIZE.game3Coins=[64,64,60];
ART.game3Coins=(w,d,h,o)=>{
  const n=Math.max(1,Math.round(h/9)), m=mat(o,"sun");
  return seq(n,i=>cyl(w/2,d/2,i*h/n,w*.44,h/n,m)).join("")+
    disc(w/2,d/2,h,w*.33,m[1],NOL)+disc(w/2,d/2,h,w*.28,m[0],NOL)+
    line([[24,28,h],[32,24,h],[32,40,h]],m[2],3);
};
SIZE.game3Field=[248,168,40];
ART.game3Field=(w,d,h,o)=>{
  let s=cube(0,0,0,w,d,15,MAT.card);
  for(let j=0;j<4;j++)for(let i=0;i<6;i++){
    const x=i*40+5,y=j*40+5;
    if(j*6+i>=o.grass) continue;
    s+=cube(x,y,15,38,38,5,MAT.green);
    for(const [u,v] of [[10,11],[23,25]])s+=line([[x+u-5,y+v,27],[x+u,y+v,20],[x+u+3,y+v,31]],"#328053",2.6);
  }
  return s;
};
SIZE.game3Sheep=[84,56,70];
ART.game3Sheep=(w,d,h,o)=>{
  let s=disc(37,28,0,24,"rgba(30,40,60,.14)",NOL);
  for(const x of [15,48])for(const y of [12,37])s+=cube(x,y,0,8,8,24,MAT.navy);
  s+=cube(6,6,18,57,44,35,MAT.white);
  for(const x of [17,34,51])for(const y of [17,36])s+=cyl(x,y,51,11,7,MAT.white,NOL);
  return s+cube(59,13,26,6,30,27,mat(o))+cube(64,16,25,19,24,25,MAT.navy)+
    cube(61,13,49,19,30,7,MAT.white)+cube(63,40,39,8,10,7,MAT.steel)+
    onF(74,39,4,4,40,"white")+onR(21,39,4,4,83,"white");
};
{
// keep.js 안에 닫혀 있는 전략표와 계산, 판 그리기를 그대로 사용해요.
const COST=2, GAIN=5, pay=(me,you,c=COST,fine=0)=>(you?GAIN:0)-(me?c:fine), ACT=["모른 척","돕기"];

/* 전략: 상태마다 도울 확률(act)과, 상대가 한 일을 보고 옮겨 갈 다음 상태(next → [[상태,확률]]) */
const ST={
  늘돕기:{act:[1],next:()=>[[0,1]],rule:"무슨 일이 있어도 도와요.",tone:""},
  늘외면:{act:[0],next:()=>[[0,1]],rule:"한 번도 돕지 않아요.",tone:"dark"},
  되갚기:{act:[1,0],next:(s,o)=>[[o?0:1,1]],rule:"처음엔 돕고, 그다음부터는 상대가 방금 한 대로 똑같이 해요.",tone:"acc"},
  한번삐침:{act:[1,0],next:(s,o)=>[[s===1||!o?1:0,1]],rule:"돕다가 한 번이라도 외면당하면 다시는 돕지 않아요.",tone:"bad"},
  두번참기:{act:[1,1,0],next:(s,o)=>[[o?0:Math.min(2,s+1),1]],rule:"한 번은 봐줘요. 잇달아 두 번 외면당하면 그때 외면해요.",tone:"sun"}
}, NM=Object.keys(ST);
const generous=g=>({act:[1,0],next:(s,o)=>o?[[0,1]]:[[0,g],[1,1-g]]});
// 실수 확률 e일 때 n번 만난 점수의 기댓값(정확한 계산). 실수하면 하려던 것과 반대로 돼요.
function expect(A,B,n,e=0){
  let d=new Map([["0,0",1]]), sa=0, sb=0;
  for(let i=0;i<n;i++){ const nx=new Map(); for(const [k,p] of d){ const [x,y]=k.split(",").map(Number), pa=A.act[x]*(1-e)+(1-A.act[x])*e, pb=B.act[y]*(1-e)+(1-B.act[y])*e;
    for(const a of [0,1]) for(const b of [0,1]){ const q=p*(a?pa:1-pa)*(b?pb:1-pb); if(!q) continue; sa+=q*pay(a,b); sb+=q*pay(b,a); for(const [u,r] of A.next(x,b)) for(const [v,s] of B.next(y,a)) if(r*s) nx.set(u+","+v,(nx.get(u+","+v)||0)+q*r*s); } } d=nx; }
  return [sa,sb];
}
// 한 판을 그대로 따라가기. slip=[몇 번째, 누구]는 그때 실수한다는 뜻
function match(A,B,n,slip){ let x=0,y=0; return Array.from({length:n},(_,i)=>{ let a=A.act[x], b=B.act[y]; const ea=!!slip&&slip[0]===i&&slip[1]===0, eb=!!slip&&slip[0]===i&&slip[1]===1; if(ea) a=1-a; if(eb) b=1-b; x=A.next(x,b)[0][0]; y=B.next(y,a)[0][0]; return {a,b,ea,eb}; }); }
const sum=(t,k)=>t.reduce((s,r)=>s+(k?pay(r.b,r.a):pay(r.a,r.b)),0);
function board(t,n,names,{p=54}={}){
  const x0=-n*p/2+30, B=[], L=[{id:"na",x:x0-58,y:-52,z:0,dy:0,text:names[0],tone:"sun"},{id:"nb",x:x0-58,y:28,z:0,dy:0,text:names[1]}];
  for(let i=0;i<n;i++){ const r=t[i]; for(const [k,y] of [["a",-74],["b",6]]) B.push({id:k+i,x:x0+i*p,y,z:0,w:p-8,d:46,h:r?(r[k]?20:8):4,top:r?(r[k]?"○":"×"):"",ts:22,tone:r?(r["e"+k]?"bad":r[k]?"acc":"dark"):"ghost",delay:i*35}); B.push({id:"no"+i,x:x0+i*p,y:66,z:0,w:p-8,d:34,h:4,top:String(i+1),ts:17,delay:i*35}); }
  return {B,L};
}
const KEY="○ 높은 칸은 돕기, × 검은 칸은 모른 척이에요.";

const compare=(names,v,unit,k)=>{
  const B=chart(v,{sp:230,w:88,d:80,unit:k,tone:i=>i?"navy":"acc"});
  return {B,L:B.map((b,i)=>under(b,names[i]+" "+num1(v[i])+unit))};
};
const both=pay(1,1),take=pay(0,1),none=pay(0,0),cut=(take-both)/(take-none);
const future=S=>both/(1-S.chance/100);
more(KEEP["repeat"],{init:{backYears:1,chance:40},goals:[["끝에서 거슬러 보기",0],["협력의 문턱 찾기",1]],steps:[
  {n:"마지막 해",k:"직접 해보기",h:"끝나는 해를 둘 다 안다면",legend:"×는 외면, 빈칸은 아직 따져 보지 않은 해예요.",
   b:"<p>올해부터 딱 6년만 만나요. 둘 다 자기 총점만 따지고 서로 그걸 알아요. 마지막 해에는 상대가 뭘 하든 외면이 2점 더 좋아요.</p>",
   c:S=>ctl(range("거꾸로 따져 본 햇수","backYears",S.backYears,1,6,1,S.backYears+"년","마지막만","첫해까지"))+
     `<p>${S.backYears===6?"첫해까지 둘 다 외면해요. 함께 도왔다면 18점씩인데 둘 다 0점이에요.":`${7-S.backYears}년째부터 둘 다 외면해요. 그러면 바로 전 해에도 도와서 나중에 받을 보답이 없어요.`}</p>`,
   hud:S=>[["남은 빈칸",6-S.backYears+"년",1]],
   scene:S=>board(seq(6,i=>i<6-S.backYears?null:{a:0,b:0}),6,["나","이웃"],{p:72})},
  {n:"다시 볼 확률",k:"직접 해보기",h:"다시 볼 확률이 얼마나 클까요?",
   b:"<p>해마다 같은 확률로 다시 만나요. 한 번 외면하면 다음부터 둘 다 계속 외면해요. 지금 혼자 외면하면 총 5점, 계속 도우면 해마다 3점이에요.</p>",
   c:S=>ctl(range("다시 만날 확률","chance",S.chance,0,90,5,S.chance+"%","이번만","90%"))+
     `<p>도울 때 기대 총점은 3 ÷ (1 − ${S.chance/100}) = <b>${num1(future(S))}점</b>이에요. ${S.chance===100*cut?"두 선택이 같아요.":S.chance>100*cut?"계속 돕는 게 나아요.":"지금 외면이 나아요."}</p>`,
   r:"오늘 더 얻는 2점을 내일부터 놓칠 점수와 견줘요. 두 선택이 만나는 문턱은 (5 − 3) ÷ (5 − 0) = 0.4예요.",
   hud:S=>[["협력의 문턱",pct(cut),1],["기대 만남",num1(1/(1-S.chance/100))+"번",0]],
   scene:S=>compare(["계속 돕기","지금 외면"],[future(S),take],"점",6)}
]});

// 6×4 마을. 가장자리에서 반대편으로 이어져 네 이웃을 만나요.
const grid=memo((cluster,g)=>{
  let a=seq(24,i=>+(cluster?[7,8,13,14]:[0,3,12,15]).includes(i));
  const near=i=>[i%6===5?i-5:i+1,i%6?i-1:i+5,(i+6)%24,(i+18)%24];
  const types=[ST.늘외면,ST.되갚기], M=types.map(x=>types.map(y=>expect(x,y,4)[0]));
  for(let t=0;t<g;t++){
    const scores=a.map((x,i)=>near(i).reduce((v,j)=>v+M[x][a[j]],0));
    a=a.map((x,i)=>a[near(i).reduce((best,j)=>scores[j]>scores[best]?j:best,i)]);
  }
  return a;
});
const same=S=>S.trust/100+(1-S.trust/100)*4/24;
more(KEEP["evolve"],{init:{cluster:1,turns:0,trust:0},goals:[["이웃의 자리 바꾸기",0],["평판으로 짝 찾기",1]],steps:[
  {n:"옆집끼리",k:"직접 해보기",h:"네 이웃만 따라 하면요?",legend:"초록은 되갚기, 검정은 늘외면이에요. 맞은편 끝도 이웃이에요.",
   b:"<p>상하좌우 이웃과 네 번씩 만나요. 나와 이웃 중 총점이 가장 높은 사람을 따라 해요. 내 점수가 공동 1등이면 그대로예요.</p>",
   c:S=>ctl(picks("되갚기 네 명의 첫 자리","cluster",["흩어져","붙어서"],S.cluster)+GAP+range("세대","turns",S.turns,0,5,1,S.turns+"세대","처음","5세대"))+
     `<p>${S.cluster?"붙어 있으면 첫 세대부터 서로 돕고 점수를 쌓아요.":"흩어지면 첫 세대에 도와줄 이웃이 없어요."}</p>`,
   r:"생물이 환경에 따라 다른 수의 자손을 남기는 과정은 evo 앱에서 살펴봐요.",
   hud:S=>[["되갚기",grid(S.cluster,S.turns).filter(Boolean).length+"명",1],["마을","24명",0]],
   scene:S=>({B:grid(S.cluster,S.turns).map((v,i)=>({id:"h"+i,x:i%6*72-216,y:Math.floor(i/6)*72-144,z:0,w:52,d:52,h:v?52:24,...CYL,tone:v?"acc":"dark",grow:1}))})},
  {n:"소문 듣기",k:"직접 해보기",h:"처음 만나도 평판이 있어요",
   b:"<p>나는 되갚기예요. 맞는 소문을 들으면 같은 전략을 찾아가요. 못 들으면 처음 마을 비율대로 뽑아요. 그때 되갚기를 만날 확률은 4/24예요.</p>",
   c:S=>ctl(range("정확한 소문을 들을 확률","trust",S.trust,0,100,10,S.trust+"%","소문 없음","매번 들어요"))+
     `<p>같은 전략을 만날 확률은 ${S.trust}% + ${100-S.trust}% × 4/24로 <b>${num1(100*same(S))}%</b>예요.</p>`,
   r:"지난 행동을 전해 들은 평가를 평판이라고 해요. 소문이 틀리면 엉뚱한 사람을 피할 수도 있어요.",
   hud:S=>[["같은 전략",pct(same(S)),1]],
   scene:S=>{const me=part("person","me",-235,0,{h:85}), B=chart([same(S),1-same(S)],{x:-15,sp:200,unit:160,tone:i=>i?"steel":"acc"});
     return {B:[me,...B],L:[under(me,"나"),under(B[0],"되갚기"),under(B[1],"다른 전략")],W:same(S)>0?[link(me,B[0],{flow:go2()})]:[]}; }}
]});

// 처음 한쪽만 외면한 뒤, 서로 다른 행동이 연달아 나오는 길이
const trace=S=>{
  if(!S.fix)return match(ST.되갚기,ST.되갚기,8,[2,0]);
  const t=match(ST.되갚기,ST.되갚기,3,[2,0]);
  while(t.length<8){
    const {a,b}=t.at(-1), next=(x,y)=>pay(x,y)>=3?x:1-x;
    t.push(S.fix===2?{a:1,b:1}:{a:next(a,b),b:next(b,a)});
  }
  return t;
};
const length8=S=>{
  const e=S.err/100, stay=(1-e)**2+e**2;
  return seq(8,i=>stay**i).reduce((a,b)=>a+b,0);
};
more(KEEP["noise"],{init:{fix:0,err:10},goals:[["다툼을 끊는 방법",0]],steps:[
  {n:"다시 손잡기",k:"직접 해보기",h:"사과하면 몇 판을 아낄까요?",legend:KEY+" 빨강은 실수예요. 노란 막대는 별도 실험의 평균 길이예요.",
   b:"<p>셋째 판에 한 번 실수해요. ‘이기면 유지’는 3점 미만일 때만 행동을 바꿔요.</p>",
   c:S=>ctl(picks("실수 뒤의 선택","fix",["되갚기","이기면 유지","사과하기"],S.fix)+GAP+
     range("별도 실험 · 각자 실수할 확률","err",S.err,0,50,5,S.err+"%","0%","50%"))+
     `<p>${["계속 엇갈려요.","넷째 판엔 둘 다 외면하고 다섯째부터 도와요.","사과를 받아들여 넷째 판부터 서로 도와요."][S.fix]} 별도 실험에선 되갚기 둘이 8판 중 처음부터 평균 <b>${num1(length8(S))}판</b> 연속 엇갈려요.</p>`,
   r:"한쪽만 실수하면 엇갈림이 끝나요. 둘 다 외면할 수도 있어요.",
   hud:S=>[["한 번 실수한 둘의 합",sum(trace(S),0)+sum(trace(S),1)+"점",1],["별도 실험",num1(length8(S))+"판",0]],
   scene:S=>{const a=board(trace(S),8,["나","이웃"]);a.B.push(part("bar","duration",-180+length8(S)*26,160,{h:18,w:length8(S)*52,d:32,m:"sun"}));return a;}}
]});
}


const PUBGOODS=(()=>{
  const won=x=>num(x)+"원",share=(total,n=4)=>total*1.6/n;
  const coins=(id,x,value,m="sun")=>value?part("game3Coins",id,x,0,{m,h:Math.max(6,value/120),grow:1}):part("pad",id,x,0,{w:70,d:70,h:5});
  const stacks=(values,names)=>{const B=values.map((v,i)=>coins("cash"+i,(i-(values.length-1)/2)*182,v,["sun","acc","violet"][i]));
    return {B,L:B.map((b,i)=>under(b,names[i]+" "+won(values[i])))};};
  const result=S=>share(30000+S.mine);
  // 한 판마다 한 사람이 행동을 바꾸는 예
  const series=S=>seq(S.round,i=>i<4?4-i:Math.min(4,1+(S.rule?i-3:0)));
  const net=S=>10000+share(30000)-S.fine;
  const balance=S=>share(30000)-S.cost*S.count;
  const per=S=>share(10000,S.members);
  const steps=[
    {n:"네 지갑",k:"직접 해보기",h:"함께 쓰는 가로등을 달아요",
     b:"<p>골목 가로등은 돈을 안 낸 집도 밝게 비춰요. 이렇게 함께 누리는 <b>공공재</b>의 가치를 돈으로 나눠 볼게요.</p><p>넷이 1만 원씩 들고 왔어요. 모인 돈을 1.6배로 키워 넷이 똑같이 나눠요.</p>",
     c:S=>ctl(range("1만 원씩 낸 사람","paid",S.paid,0,4,1,S.paid+"명","아무도","네 명"))+
       `<p>${won(10000*S.paid)} × 1.6 ÷ 4 = 한 명에 <b>${won(share(10000*S.paid))}</b>씩 돌아와요.</p>`,
     hud:S=>[["모인 돈",won(S.paid*10000),0],["키운 돈",won(S.paid*16000),1]],
     scene:S=>{const box=part("safe","fund",0,0,{m:S.paid?"acc":"off"}),p=seq(4,i=>part("person","p"+i,[-185,0,0,185][i],[0,-170,170,0][i],{m:i<S.paid?"sun":"off",h:80}));
       return {B:[box,...p],L:[above(box,"기금")],W:p.slice(0,S.paid).map(b=>link(b,box,{flow:go2()}))};}},
    {n:"내 지갑",k:"직접 해보기",h:"나만 덜 내면 누가 더 가질까요?",
     b:"<p>다른 셋은 1만 원씩 내요. 내 지갑에는 안 낸 돈과 기금에서 받은 몫이 함께 남아요. 돈을 안 내고 혜택을 누리는 걸 <b>무임승차</b>라고 해요.</p>",
     c:S=>ctl(range("내가 내는 돈","mine",S.mine,0,10000,1000,won(S.mine),"0원","1만 원"))+
       `<p>${S.mine===10000?"네 지갑에 똑같이 1만 6천 원씩 남아요.":`안 낸 돈이 남아서 이웃보다 ${won(10000-S.mine)} 더 가져요.`} 내가 1천 원 덜 내면 각자 받을 몫은 400원 줄어요.</p>`,
     hud:S=>[["네 지갑의 합",won(10000-S.mine+4*result(S)),1]],
     scene:S=>stacks([10000-S.mine+result(S),result(S)],["나","이웃 한 명"])},
    {n:"다음 판",legend:"한 판에 한 명씩 행동을 바꾸는 예시 모형이에요.",k:"직접 해보기",h:"옆 사람이 안 내는 걸 봤어요",
     b:"<p>첫판엔 넷 다 내요. 그 뒤 세 판은 한 명씩 빠져요. 다섯째 판부터는 벌이 있으면 한 명씩 돌아오고 없으면 그대로라고 해 봐요.</p>",
     c:S=>ctl(picks("다섯째 판부터","rule",["벌 없음","벌 있음"],S.rule)+GAP+range("몇 판까지 볼까요?","round",S.round,1,7,1,S.round+"판","첫판","일곱째"))+
       `<p>이번 판에는 ${series(S).at(-1)}명이 1만 원씩 내요. 막대 하나가 한 판이에요.</p>`,
     r:"실험에서는 판이 거듭되면 기여가 줄다가 벌을 줄 수 있으면 다시 오르기도 해요. 그림은 그 흐름을 보여 주는 예예요.",
     hud:S=>[["이번 기금",won(series(S).at(-1)*10000),1]],
     scene:S=>{const B=chart(series(S),{x:-240,sp:80,w:58,unit:42,tone:i=>i>=4&&S.rule?"sun":"acc"});
       return {B,L:B.map((b,i)=>under(b,i+1+"판")),V:[[240,0,170]]};}},
    {n:"벌의 크기",k:"직접 해보기",h:"안 내서 번 돈보다 벌이 크면",
     b:"<p>셋이 내고 한 명이 빠졌어요. 안 낸 사람은 2만 2천 원을 챙겨요. 이 사람도 냈다면 1만 6천 원을 받았겠죠. 벌금은 기금에 넣지 않아요.</p>",
     c:S=>ctl(pickN("안 낸 사람의 벌금","fine",[0,3000,6000,9000],S.fine,"원"))+
       `<p>안 내고 벌금을 내면 ${won(net(S))}이 남아요. ${S.fine===6000?"냈을 때와 같아요.":S.fine>6000?"처음부터 내는 게 이득이에요.":"그래도 안 내는 게 이득이에요."}</p>`,
     hud:S=>[["안 내서 번 돈",won(net(S)-16000),1]],
     scene:S=>stacks([net(S),16000,S.fine],["안 내면","내면","벌금"])},
    {n:"벌주는 비용",k:"직접 해보기",h:"누가 시간을 내서 신고할까요?",
     b:"<p>셋이 내고 한 명이 빠져 1만 2천 원씩 받았어요. 내가 신고를 한 번 할 때마다 내 돈이 들고, 안 낸 사람은 3천 원씩 잃어요.</p>",
     c:S=>ctl(pickN("신고 횟수","count",[0,1,2,3],S.count,"번")+GAP+pickN("한 번에 드는 돈","cost",[500,1000,2000],S.cost,"원"))+
       `<p>내가 쓴 돈은 ${won(S.count*S.cost)}이에요. 다른 두 사람은 신고를 맡기고 1만 2천 원을 그대로 가져요.</p>`,
     hud:S=>[["내 잔액",won(balance(S)),1],["총 벌금",won(3000*S.count),0]],
     scene:S=>{const p=part("person","p0",-235,0,{m:"acc",h:88}),a=coins("cash0",0,balance(S)),b=coins("cash1",235,22000-3000*S.count,"violet");
       return {B:[p,a,b],L:[under(p,"신고 "+S.count+"번"),under(a,"나 "+won(balance(S))),under(b,"안 낸 쪽 "+won(22000-3000*S.count))]};}},
    {n:"큰 모임",k:"직접 해보기",h:"내가 낸 돈을 몇 명이 나눌까요?",
     b:"<p>이번엔 모임 크기만 바꿔요. 내가 보탠 1만 원에서 생기는 1만 6천 원을 나까지 똑같이 나눠요.</p>",
     c:S=>ctl(pickN("모임 크기","members",[4,8,16,32],S.members,"명"))+
       `<p>1만 6천 원 ÷ ${S.members}명 = <b>${won(per(S))}</b>이에요. 내게 돌아오는 비율은 ${per(S)/10000}예요.</p>`,
     r:"다 같이 1만 원씩 내면 사람 수만큼 기금도 커져요. 그때는 몇 명이든 한 사람당 1만 6천 원이에요.",
     hud:S=>[["내 돈 중 돌아오는 몫",pct(per(S)/10000),1]],
     scene:S=>{const a=coins("cash0",-245,10000),b=part("crowd","people",0,0,{n:S.members,w:205,d:150}),c=coins("cash1",245,per(S));
       return {B:[a,b,c],L:[under(a,"내가 낸 돈"),under(b,S.members+"명"),under(c,won(per(S)))],W:[link(a,b,{flow:go2()}),link(b,c,{flow:go2()})]};}},
    {n:"이름 공개",k:"직접 해보기",h:"총액만 볼 때와 이름도 볼 때",
     b:"<p>네 사람이 낸 돈은 그대로 두고 장부만 바꿔 보세요. 각자 1만 원을 내거나 한 푼도 안 냈어요. 누가 빠졌는지 알 수 있나요?</p>",
     c:S=>ctl(picks("장부에 적을 내용","open",["총액만","이름과 금액"],S.open))+
       `<p>${S.open?"다온이 안 냈다는 걸 알 수 있어요. 사정이 있었는지는 장부에 안 나와요.":"한 명이 안 냈다는 건 알아도 누군지는 몰라요."} 받는 몫은 똑같아요.</p>`,
     r:"이름을 알면 다음에 누구와 함께할지 정할 때 참고할 수 있어요. 공개하기 전에 어디까지 보여 줄지 합의해요.",
     hud:()=>[["모인 돈","30,000원",0],["한 명의 몫",won(share(30000)),1]],
     scene:S=>{const B=seq(4,i=>part("person","p"+i,i*155-232,0,{h:90,m:!S.open?"steel":i===2?"off":"sun"}));
       return {B,L:B.map((b,i)=>under(b,S.open?["가람 1만","나리 1만","다온 0원","라온 1만"][i]:"익명"))};}}
  ];
  return {id:"public-goods",title:"함께 내는 기금",sub:"함께 낸 돈이 불어나도 혼자 빠지고 싶은 이유를 찾아요.",legend:SIM,key:"공공재 무임승차 기여 벌금",
    init:()=>({step:0,paid:4,mine:0,round:7,rule:0,fine:3000,count:1,cost:1000,members:4,open:0}),
    goals:[["기금 나누기",0],["무임승차의 이득",1],["벌의 효과와 비용",3],["모임 크기와 공개",5]],
    hud:S=>steps[S.step].hud(S),steps};
})();


const COMMONS=(()=>{
  const next=(grass,n,growth)=>grass<=n?0:Math.min(24,grass-n+growth);
  const history=S=>{
    const a=[20];
    for(let i=0;i<S.days;i++)a.push(next(a.at(-1),4+4*S.extra,4));
    return a;
  };
  const field=n=>part("game3Field","pasture",0,0,{grass:n});
  const sheep=(i,x,y,m="sun")=>part("game3Sheep","sheep"+i,x,y,{m});
  const farm=(grass,n)=>{
    const a=field(grass), flock=seq(n,i=>sheep(i,i%4*118-177,i<4?-160:160,i<4?"acc":"sun"));
    return {B:[a,...flock],V:[[-220,-180,70],[220,180,0]]};
  };
  const split=S=>[S.quota,4-S.quota], used=S=>Math.min(3,S.quota)+Math.min(2,4-S.quota);
  const steps=[
    {n:"한 마리 더",k:"직접 해보기",h:"양은 내 것, 풀밭은 함께 써요",
     b:"<p>네 집이 쓰는 풀밭에 내가 양을 더 데려가요. 한 마리마다 나는 3점을 얻고, 풀이 줄어 네 집이 각각 1점씩 잃는다고 해 봐요.</p>",
     c:S=>ctl(range("내가 더 풀어놓은 양","add",S.add,0,4,1,S.add+"마리","그대로","네 마리"))+
       `<p>내 변화는 ${S.add*3} − ${S.add} = <b>${2*S.add}점</b>, 네 집을 합치면 ${S.add*3} − ${4*S.add} = <b>${-S.add}점</b>이에요.</p>`,
     r:"함께 쓰지만 내가 쓴 만큼 남이 쓸 몫이 줄어드는 자원을 공유 자원이라고 해요. 가로등과 달리 양이 먹은 풀은 다른 양이 못 먹어요.",
     hud:S=>[["내 변화",2*S.add+"점",1],["이웃 세 집 합",-3*S.add+"점",0]],
     scene:S=>farm(24-S.add,4+S.add)},
    {n:"빈 풀밭",k:"직접 해보기",h:"네 집이 한 마리씩 더 데려오면",
     b:"<p>풀 20칸으로 시작해요. 양은 하루에 한 칸씩 먹어요. 풀이 남으면 밤에 네 칸이 자라지만 바닥나면 다시 자라지 않아요.</p>",
     c:S=>ctl(picks("네 집이 데려오는 양","extra",["한 집에 한 마리","한 집에 두 마리"],S.extra)+GAP+
       range("지난 날","days",S.days,0,6,1,S.days+"일","시작","6일 뒤"))+
       `<p>${!S.extra?"먹은 만큼 자라서 20칸을 지켜요.":history(S).at(-1)?"하루에 네 칸씩 줄어요. 마지막 풀까지 먹으면 밤에도 자라지 않아요.":"나흘째에 남은 여덟 칸을 다 먹었어요. 그 뒤로는 먹일 풀이 없어요."}</p>`,
     hud:S=>[["남은 풀",history(S).at(-1)+"칸",1],["양",4+4*S.extra+"마리",0]],
     scene:S=>{const a=field(history(S).at(-1));a.x-=155;
       const B=chart(history(S),{x:60,sp:42,w:32,d:45,unit:7,tone:i=>history(S)[i]?"green":"card"});
       return {B:[a,...B],L:[under(a,"남은 풀"),under(B.at(-1),S.days+"일 뒤")],V:[[320,0,150]]};}},
    {n:"자라는 속도",k:"직접 해보기",h:"오늘만큼 남기려면 몇 마리일까요?",
     b:"<p>아침에 풀이 16칸 있어요. 비가 적게 오면 밤에 자라는 양도 줄어요. 내일 아침에도 적어도 16칸을 남겨 보세요. 풀밭은 최대 24칸이에요.</p>",
     c:S=>ctl(pickN("밤에 자라는 풀","growth",[2,4,6],S.growth,"칸")+GAP+
       range("양의 수","flock",S.flock,0,8,1,S.flock+"마리","없음","여덟 마리"))+
       `<p>16 − ${S.flock} + ${S.growth} = <b>${next(16,S.flock,S.growth)}칸</b>이에요. ${S.flock>S.growth?"양을 줄여야 해요.":S.flock===S.growth?"딱 먹은 만큼 자랐어요.":"오늘 아침보다 풀이 늘어요."}</p>`,
     hud:S=>[["하루 한도",S.growth+"마리",1]],
     scene:S=>farm(next(16,S.flock,S.growth),S.flock)},
    {n:"몫 나누기",k:"직접 해보기",h:"네 자리로 두 무리를 먹여요",
     b:"<p>하루 네 마리까지만 들여보내요. 윗마을은 세 마리, 아랫마을은 두 마리를 키워요. 한 번 정하면 그날은 바꿀 수 없어요.</p>",
     c:S=>ctl(range("윗마을에 줄 자리","quota",S.quota,0,4,1,S.quota+"자리","0","4"))+
       `<p>아랫마을 몫은 ${4-S.quota}자리예요. ${used(S)===4?"네 자리를 다 써요. 쉬는 양 한 마리를 내일 먼저 들여보내면 어떨까요?":`${4-used(S)}자리가 비어요. 다른 마을에 빈자리를 줘 보세요.`}</p>`,
     hud:S=>[["먹는 양",used(S)+"마리",1],["쉬는 양",5-used(S)+"마리",0]],
     scene:S=>{const B=split(S).map((n,i)=>part("pad","lot"+i,i?170:-170,0,{w:245,d:130,h:14,m:i?"teal":"green"}));
       return {L:B.map((b,i)=>under(b,["윗마을 ","아랫마을 "][i]+split(S)[i]+"자리")),B:[...B,...seq(5,i=>{
         const j=+(i>=3),k=i-j*3, ok=k<split(S)[j];
         return {...sheep(i,j?120+k*100:-260+k*90,ok?0:160,ok?"sun":"off"),z:ok?14:0};})]};}},
    {n:"마을 회의",k:"개념",h:"풀밭을 쓰는 사람이 정해요",
     b:"<p>마을 회의에서 “비가 뜸하면 두 마리만 들이자”는 의견이 나왔어요. 자주 풀밭을 보러 가는 사람은 어디부터 풀이 마르는지 알거든요.</p><p>규칙을 함께 만들면 누가 풀을 살피고 언제 몫을 다시 정할지도 의논할 수 있어요.</p>",
     r:"2009년 노벨 경제학상 수상자 엘리너 오스트롬은 공동체가 스스로 규칙을 만들어 자원을 지킨 사례를 연구했어요.",
     hud:()=>[["규칙을 정하는 사람","마을 주민",1]],
     scene:()=>{const a=field(10),b=part("crowd","meeting",245,0,{n:8});a.x-=110;
       return {B:[a,b],L:[under(a,"마른 풀밭"),above(b,"마을 회의",{dy:-60})]};}},
    {n:"지켜보기",k:"직접 해보기",h:"처음 어겼을 때도 큰 벌을 줄까요?",
     b:"<p>당번이 입구에서 양을 세요. 약속보다 한 마리 더 데려오면 돌려보내고, 처음엔 알림만 줘요. 다시 어길 때마다 다음 차례의 두 자리에서 하나씩 빼요.</p>",
     c:S=>ctl(pickN("같은 집이 어긴 횟수","breach",[1,2,3],S.breach,"번"))+
       `<p>${["처음이라 약속을 알려 줘요.","한 자리를 줄여요.","다음 한 차례는 쉬어요."][S.breach-1]} 그다음 차례에는 다시 두 자리예요.</p>`,
     r:"횟수를 잘못 세었다면 당사자가 기록을 확인하고 고칠 기회도 필요해요.",
     hud:S=>[["다음 차례",3-S.breach+"자리",1]],
     scene:S=>{const p=part("person","watch",-220,0,{h:95}),a=field(16);a.x+=110;
       return {B:[a,p,...seq(2,i=>({...sheep(i,60+i*100,0,i<3-S.breach?"sun":"off"),z:24}))],L:[under(p,"당번"),under(a,"노란 목띠만 입장")]};}},
    {n:"바다와 공기",k:"직접 해보기",h:"눈에 안 보이는 몫도 있어요",
     b:"<p>바다에서는 물고기를 꺼내고 공기에는 오염 물질을 내보내요. 함께 정할 한도는 무엇일까요?</p>",
     c:S=>ctl(picks("함께 지킬 곳","place",["바다","공기"],S.place))+
       `<p>${S.place?"여러 곳에서 내보낸 오염 물질이 쌓여요. 지역 전체가 내보낼 양부터 정하고 나눠요.":"여러 배가 같은 물고기 떼를 잡아요. 다시 늘어날 수 있는 만큼만 잡도록 전체 어획량을 정해요."}</p>`,
     r:"물고기가 얼마나 늘지, 오염 물질이 얼마나 남을지 정확히 알기는 어려워요. 상태를 계속 살피며 한도를 고쳐요.",
     hud:S=>[["함께 정할 한도",S.place?"배출량":"어획량",1]],
     scene:S=>{const earth=part("globe","world",0,0),ends=[-220,220].map((x,i)=>part(S.place?"tower":"bucket","edge"+i,x,0,{m:S.place?"steel":"teal",n:5}));
       return {B:[earth,...ends],L:[under(earth,S.place?"공기":"바다")],W:ends.map(b=>link(earth,b,{back:!!S.place,flow:go2(2,S.place?"bad":"sun")}))};}}
  ];
  return {id:"commons",title:"같이 쓰는 풀밭",sub:"오늘 양을 먹이고 내일 먹을 풀도 남겨 보세요.",legend:SIM,key:"공유 자원 공유지의 비극 오스트롬",
    init:()=>({step:0,add:1,extra:1,days:2,growth:4,flock:5,quota:1,breach:1,place:0}),
    goals:[["한 집과 마을의 손익",0],["풀밭이 버티는 한도",2],["자리 나누기",3],["함께 정한 규칙",4],["다른 자원에 적용하기",6]],
    hud:S=>steps[S.step].hud(S),steps};
})();



