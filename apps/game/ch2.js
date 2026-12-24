"use strict";

SIZE.game2Gold=[52,52,38];
ART.game2Gold=(w,d,h,o)=>{
  const m=mat(o,"sun"), n=o.n??3;
  return cyl(26,26,0,25,5,MAT.navy)+
    seq(n,i=>cyl(26,26,5+i*6,19,6,m)).join("")+
    ico(n?"star":"x","T",26,26,5+n*6,21,n?m[2]:"#fff");
};
SIZE.game2Shop=[84,68,84];
ART.game2Shop=(w,d,h,o)=>{
  const m=mat(o);
  return cube(0,0,0,84,56,70,MAT.card)+cube(0,0,70,84,56,9,m)+
    onF(8,0,20,43,56,MAT.navy[1])+onF(33,10,44,32,56,"#fff5dd")+
    [44,55,66].map(x=>cyl(x,58,15,5,11,MAT.card)).join("")+
    seq(7,i=>cube(12*i,44,49,12,24,11,i%2?MAT.white:m)).join("")+
    ico("heart","R",84,28,37,26);
};
SIZE.game2Cake=[102,102,62];
ART.game2Cake=(w,d,h,o)=>{
  const r=43*Math.sqrt(Math.max(0,o.share??1));
  return cyl(51,51,0,51,6,MAT.steel)+(r>1?cyl(51,51,6,r,15,MAT.card)+
    cyl(51,51,21,r,7,MAT.white)+cyl(51,51,28,r,13,MAT.card)+
    cyl(51,51,41,r,8,mat(o))+(r>4?cyl(51,51,49,Math.min(7,r/2),4,MAT.bad):""):"");
};

const [GAMETREE,PIRATE,THREAT,ULTIMATUM,BARGAIN]=(()=>{
  const neg=v=>v<0?"−"+(-v):String(v);
  const choose=(S,label,key,...opts)=>picks(label,key,opts,S[key]);
  const slide=(S,label,key,min,max,step,unit)=>range(label,key,S[key],min,max,step,S[key]+unit,min+unit,max+unit);
  const stage=(n,h,b,scene,controls,answer,r,legend)=>({
    n,h,k:controls?"직접 해보기":"개념",b:"<p>"+b+"</p>",scene,r,legend,
    c:controls?S=>ctl(controls(S))+"<p>"+answer(S)+"</p>":undefined
  });
  function lesson(id,title,sub,key,legend,initial,steps,read,acts={}){
    return {id,title,sub,key,legend,init:()=>({step:0,part:0,...initial}),
      enter:S=>{S.turn=0;},acts,steps,goals:steps.map((s,i)=>[s.n,i]),
      hud:S=>[[steps[S.step].n,read(S),1]]};
  }
  // 화면에서 같은 깊이의 갈림길을 한 열로 맞춰요.
  const pos=(u,v)=>[v+u/(2*C),v-u/(2*C)];
  const mid=t=>[t.x+t.w/2,t.y+t.d/2,8];
  function drawing(){
    const B=[],L=[],W=[];
    function add(id,u,v,label,art="person",m="acc",opts={}){
      const {labelPos,labelTone,...rest}=opts;
      const b=part(art,id,...pos(u,v),{m,...rest});
      B.push(b);
      if(label){
        const lt=labelTone||(m==="off"?"mute":m==="sun"?"sun":m==="bad"?"bad":"ok");
        L.push(labelPos==="above"?above(b,label,{tone:lt}):under(b,label,{tone:lt}));
      }
      return b;
    }
    function branch(a,b,lit=false,reverse=false,wt=null){
      const tone=wt||(lit?"sun":"mute");
      W.push({p:[mid(a),mid(b)],tone,flow:lit?{...go2(1.3,tone==="bad"?"bad":"sun",2),rev:reverse}:null});
    }
    function dot(a,b){
      W.push({p:[mid(a),mid(b)],tone:""});
    }
    return {B,L,W,add,branch,dot};
  }
  function rowScene(items,focus=-1,reverse=false){
    const d=drawing(), gap=Math.min(208,600/(items.length-1||1));
    let prev;
    items.forEach(([label,art,m,opts],i)=>{
      const b=d.add("item"+i,(i-(items.length-1)/2)*gap,(i-(items.length-1)/2)*42,label,art,m,opts);
      if(prev)d.branch(prev,b,focus===i,reverse);
      prev=b;
    });
    return d;
  }
  const gold=(label,n,m="sun",extra={})=>[label,"game2Gold",m,{n,h:5+n*6,...extra}];
  const next=S=>{S.turn=(S.turn+1)%4;};
  const solve=["끝부터 풀기","다음 가지","첫 선택 풀기","다시 풀기"];

  /* ───── 1. 가지로 그려요 (GAMETREE) ───── */
  const scores=[[3,4],[0,1],[1,2],[4,3]];
  const pair=i=>scores[i].join(" · ");
  function tree(t,dotted=false,hi=[]){
    const d=drawing(),root=d.add("me",-244,0,"나"),nodes=[];
    for(let j=0;j<2;j++){
      const gone=t===3&&!j;
      if(gone)continue;
      const b=d.add("you"+j,-44,j?114:-114,["산 → 친구","강 → 친구"][j],"person","violet");
      nodes.push(b);
      const topLit=(t===3&&j===1)||hi.some(h=>Math.floor(h/2)===j);
      d.branch(root,b,topLit,t===3);
      for(let k=0;k<2;k++){
        const i=j*2+k, done=t>j;
        if(done&&j!==k)continue;
        const lit=done||hi.includes(i);
        const leaf=d.add("end"+i,214,(i-1.5)*114,["산 ","강 "][k]+pair(i),"pack",lit?"sun":"steel");
        d.branch(b,leaf,lit,done);
      }
    }
    if(dotted&&nodes.length===2)d.dot(nodes[0],nodes[1]);
    d.V=[[...pos(-244,0),60],...[-171,171].map(v=>[...pos(214,v),45])];
    return d;
  }
  const treeLesson=lesson("game-tree","가지로 그려요","두 갈래 길에서 친구가 어디로 갈지 먼저 생각해 봐요.","게임 나무 정보 집합 역진 귀납 틱택토 전략",EX,
    {way:0,hidden:1,depth:4,rule:0,plan:1},[
    stage("갈림길","산으로 갈까요, 강으로 갈까요?","소풍길에서 내가 먼저 고르면 친구가 보고 골라요. 이렇게 차례와 선택을 가지로 그린 게 <b>게임 나무</b>예요. 끝 숫자는 나, 친구 순서예요.",
      S=>tree(0,false,[S.way*2]),S=>choose(S,"내 선택","way","산","강"),S=>"친구가 산을 고른 길에 불을 켰어요. 내 점수는 "+scores[S.way*2][0]+"점이에요."),
    stage("안 보일 때","두 갈림길을 점선으로 묶어요","서로 쪽지에 써서 동시에 내면 친구는 내가 고른 길을 몰라요. 친구가 구별할 수 없는 두 자리를 묶은 걸 <b>정보 집합</b>이라고 해요.",
      S=>tree(0,Boolean(S.hidden)),S=>choose(S,"친구가 고르는 때","hidden","내 답을 보고","동시에"),S=>S.hidden?"점선으로 묶인 두 자리에서 친구는 같은 답을 써야 해요.":"내 답을 보고 친구가 자리마다 다른 길을 고를 수 있어요."),
    stage("거꾸로","친구의 답부터 남겨 봐요","다시 내 선택을 보여 줘요. 끝에서부터 자기 점수가 더 큰 길만 남기는 방법을 <b>역진 귀납</b>이라고 해요. 친구는 뒤 숫자를 봐요.",
      S=>tree(S.turn),S=>act("next",solve[S.turn]),S=>["내가 산을 골랐다고 해 봐요. 친구는 4점과 1점 중 어느 쪽을 고를까요?","친구는 산에서 4점을 받아요. 1점 가지는 지우고 이제 강 쪽을 풀어요.","강 쪽에선 3점이 2점보다 커요. 2점 가지를 지우고 앞 숫자를 봐요.","나는 산의 3점보다 강의 4점이 좋아요. 둘 다 강에 가요."][S.turn]),
    stage("끝의 개수","차례가 늘면 길은 몇 개일까요?","매번 두 갈래로 나뉘고 중간에 끝나지 않는다고 해 봐요. 한 차례를 더 둘 때마다 끝이 두 배로 늘어요.",
      S=>{const v=seq(S.depth,i=>2**(i+1)),B=chart(v,{sp:62,unit:180/v.at(-1)});return {B,L:[under(B[0],"1차례"),above(B.at(-1),num(v.at(-1))+"개",{tone:"sun"})]};},
      S=>slide(S,"차례 수","depth",2,10,1,"번"),S=>"2를 "+S.depth+"번 곱하면 끝이 <b>"+num(2**S.depth)+"개</b>예요. 막대는 첫 차례부터 차례별 끝의 수예요.",null,SIM),
    stage("선착순","먼저 고르는 게 좋을까요?","두 사람이 빨강과 파랑 중 하나씩 골라요. 뒤 사람은 앞의 색을 봐요. 색을 먼저 차지하는 놀이와 상대 색을 맞히는 놀이를 견줘요.",
      S=>rowScene([["먼저 · 빨강","person","bad"],[S.rule?"나중 · 빨강":"나중 · 파랑","person",S.rule?"bad":"acc"],gold(S.rule?"뒤가 승리":"앞이 승리",4)],2),
      S=>choose(S,"이기는 규칙","rule","빨강 선점","뒤가 색 맞히기"),S=>S.rule?"뒤 사람은 본 대로 따라 하면 이겨요.":"앞 사람이 빨강을 차지하면 뒤 사람은 파랑만 남아요."),
    stage("틱택토","이길 길을 서로 막으면요?","가로, 세로, 대각선으로 셋을 잇는 틱택토도 가지로 풀 수 있어요. 빈 판에서 둘 다 가장 잘 두면 <b>무승부</b>예요.",
      ()=>({B:seq(9,i=>({id:"sq"+i,x:(i%3-1.5)*93,y:(Math.floor(i/3)-1.5)*93,z:0,w:88,d:88,h:19,top:"○×○○×××○○"[i],tone:"○×○○×××○○"[i]==="○"?"acc":"sun"})),L:[{id:"ttt",x:0,y:175,z:0,dy:22,text:"서로 막으면 무승부",tone:"mute"}]}),
      null,null,"왼쪽은 비긴 판 한 예예요. 이 한 판만으로 결론을 낼 수는 없어요. 다른 길에서도 상대가 이기는 수를 막을 수 있는지 따져야 해요."),
    stage("표로 옮기기","안 간 길의 답도 적어요","친구가 내 선택을 보고 움직여요. 산일 때와 강일 때의 답을 미리 한 쌍으로 적은 게 친구의 <b>전략</b>이에요. 하나를 골라 표를 채워요.",
      S=>tree(0,false,[S.plan>>1,2+S.plan%2]),S=>choose(S,"산일 때 · 강일 때","plan","산·산","산·강","강·산","강·강"),
      S=>table(["내 선택","나 · 친구"],[["산",pair(S.plan>>1)],["강",pair(2+S.plan%2)]])+"그림에서 불이 켜진 두 끝이 이 전략의 결과예요.")
  ],S=>["나 → 친구",S.hidden?"동시에":"차례대로",S.turn+" / 3",num(2**S.depth)+"개",S.rule?"뒤가 유리":"앞이 유리","무승부","전략 4개"][S.step],{next});

  /* ───── 2. 해적 다섯의 금화 100닢 (PIRATE) ───── */
  // 한 명 적을 때의 몫에 한 닢을 더한 값이 각 표의 가격이에요.
  function split(n){
    if(n===1)return [100];
    const cost=split(n-1).map((v,i)=>({v:v+1,i:i+1})).sort((a,b)=>a.v-b.v);
    const out=Array(n).fill(0);
    out[0]=100;
    for(const {v,i} of cost.slice(0,Math.ceil(n/2)-1)){out[0]-=v;out[i]=v;}
    return out;
  }
  const names=["가","나","다","라","마"];
  function vote(S){
    const n=[5,2,3,4,5,5,4][S.step], base=[0,...split(n-1)];
    let a=split(n);
    if(S.step===0)a=Array(5).fill(20);
    if(S.step===1)a=[100-S.gift,S.gift];
    if(S.step===2)a=[[99,1,0],[99,0,1]][S.three];
    if(S.step===3)a=[[99,1,0,0],[99,0,1,0],[99,0,0,1]][S.four];
    if(S.step===4)a=[100-seq(4,i=>(S.mask>>i)&1).reduce((x,y)=>x+y,0),...seq(4,i=>(S.mask>>i)&1)];
    if(S.step===5){a[2]=S.coin;a[0]=99-S.coin;}
    const yes=a.map((v,i)=>v>base[i]), count=yes.filter(Boolean).length;
    const need=S.step===6&&S.strict?3:Math.ceil(n/2);
    return {a,yes,count,need,pass:count>=need};
  }
  function crew(S){
    const {a,yes,pass,need}=vote(S), d=drawing(), n=a.length;
    a.forEach((v,i)=>{
      const u=(i-(n-1)/2)*(n===2?220:142), m=yes[i]?(i===0?"sun":"acc"):"off", id=names[5-n+i];
      const b=d.add(id,u,-64,id+" "+(yes[i]?"찬성":"반대"),"person",m,{h:68});
      if(S.step===5&&i===2)d.L.push(above(b,"표 값 확인",{tone:"sun"}));
      if(S.step===6&&i===0)d.L.push(above(b,need+"표 필요 · "+(pass?"통과":"부결"),{tone:pass?"ok":"bad"}));
      const stack=Math.ceil(Math.sqrt(v));
      const c=d.add("g"+id,u,112,v+"닢","game2Gold",v?"sun":"off",{n:stack,h:5+6*stack});
      if(yes[i])d.branch(c,b,true);
    });
    return d;
  }
  const tally=S=>{const v=vote(S);return "찬성 "+v.count+"표 · "+(v.pass?"통과":"부결");};
  const pirate=lesson("pirates","해적 다섯의 금화 100닢","다음에 받을 몫을 알면 누구의 표를 얻을 수 있을까요?","해적 투표 과반 동점 역진 귀납",SIM,
    {gift:5,three:0,four:2,mask:0,coin:1,strict:0},[
    stage("나눔 규칙","금화 100닢을 나눠요","가부터 마까지 나이 많은 순으로 제안해요. 제안자도 투표하고 <b>절반 이상</b> 찬성하면 동점도 통과해요. 부결되면 제안자는 나눔에서 빠져요.",crew,null,null,
      "각자 자기 금화를 최대한 늘려요. 다음 안과 같은 몫이면 반대해요. 그림은 20닢씩 나눈 예예요. 한 명만 남으면 혼자 다 가져요."),
    stage("둘만 남으면","라의 한 표로 될까요?","라와 마만 남았어요. 라가 빠지면 마는 혼자 100닢을 받아요. 라가 자기 표만으로 통과하려면 마에게 얼마를 줘야 할까요?",crew,
      S=>slide(S,"마의 몫","gift",0,99,1,"닢"),S=>"한 표가 절반이에요. 라는 "+(100-S.gift)+"닢을 가져가요. 마에게 0닢을 줘도 통과해요."),
    stage("셋의 투표","한 닢이 반가운 사람은요?","다가 빠지면 라는 100닢, 마는 0닢이에요. 다는 자기 표 말고 한 표가 더 필요해요. 한 닢을 건네 보세요.",crew,
      S=>choose(S,"한 닢을 줄 사람","three","라","마"),S=>S.three?"마는 0닢보다 1닢이 좋아요. 다·라·마 순으로 "+vote(S).a.join("·")+"닢이에요.":"라는 기다리면 100닢이라 반대해요. 마도 0닢으로 같아서 반대해요."),
    stage("넷의 투표","이번에는 누가 빈손일까요?","나부터 넷이면 두 표로 충분해요. 나가 빠진 뒤 다·라·마의 몫은 "+split(3).join("·")+"닢이에요. 한 닢으로 한 표를 더 얻어 봐요.",crew,
      S=>choose(S,"한 닢을 줄 사람","four","다","라","마"),S=>["다는 다음에 99닢을 받아요. 한 닢으론 부족해요.","라는 다음에 빈손이에요. "+split(4).join("·")+"닢으로 통과해요.","마는 다음에도 한 닢을 받아요. 같으면 반대해요."][S.four]),
    stage("다섯의 제안","가의 몫을 최대한 남겨요","가가 빠지면 나·다·라·마는 "+split(4).join("·")+"닢을 받아요. 이름을 눌러 한 닢씩 주거나 거둬 보세요. 자기 표까지 세 표가 필요해요.",crew,
      S=>`<div class="lb">한 닢씩 줄 해적 고르기</div><div class="picks">${names.slice(1).map((x,i)=>{const on=Boolean(S.mask&(1<<i));return `<button type="button" data-act="give${i}" aria-pressed="${on}">${x} ${on?1:0}닢</button>`;}).join("")}</div>`,
      S=>!vote(S).pass?"아직 표가 모자라요. 다음에 0닢을 받을 둘을 찾아요.":S.mask===10?"통과예요! "+vote(S).a.join("·")+"닢으로 가가 가장 많이 남겨요.":"통과했어요. 반대한 사람에게 준 금화를 거둬 보세요."),
    stage("한 표의 값","한 닢과 두 닢은 어떻게 다를까요?","마에게 한 닢을 주고 다의 몫만 바꿔 봐요. 다가 찬성할 가장 작은 몫은 다음에 받을 금화보다 딱 한 닢 많아요.",crew,
      S=>slide(S,"다의 몫","coin",0,3,1,"닢"),S=>!S.coin?"다는 기다려도 0닢이라 같아서 반대해요. 2표뿐이라 부결돼요.":S.coin===1?"딱 1닢으로 다의 찬성을 얻어 3표로 통과해요. 가는 98닢을 남겨요.":"다는 여전히 한 표예요. "+(S.coin-1)+"닢을 더 줘도 가의 몫만 "+(99-S.coin)+"닢으로 줄어요."),
    stage("동점의 힘","동점이면 부결해 볼까요?","넷이서 나의 제안 99·0·1·0을 다시 투표해요. 이번 투표만 통과 규칙을 바꿔요. 부결 뒤 셋의 규칙은 그대로예요.",crew,
      S=>choose(S,"통과 조건","strict","절반 이상","절반 초과"),S=>S.strict?"세 표가 필요해요. 마에게 2닢을 더 주면 97·0·1·2로 통과해요.":"나와 라의 두 표로 통과해요.")
  ],S=>tally(S)+" / "+vote(S).need+"표 필요",Object.fromEntries(seq(4,i=>["give"+i,S=>{S.mask^=1<<i;}])));

  /* ───── 3. 믿을 수 있는 말 (THREAT) ───── */
  // 빵집의 점수는 새 가게, 원래 가게 순서예요.
  function bakery(S){
    const d=drawing(), st=S.step, t=st===1?S.turn:0;
    const locked=st===3&&S.lock, cut=locked||(st===2&&S.cost>3);
    const keepVal=st===2?4-S.cost:4;
    const a=d.add("new",-234,0,"새 빵집","game2Shop","teal");
    const showOld=true;
    const oldM=st===0&&S.draw?"off":"violet";
    const b=d.add("old",0,-82,"입점 · 기존","game2Shop",oldM);
    const enterLit=(st===0&&!S.draw)||(st===1&&t>=2)||(st===2&&!cut)||(st===3&&!locked);
    d.branch(a,b,enterLit,st>=1);
    if(st===2&&S.cost>0)d.L.push(above(b,"위약금 "+S.cost+"점",{tone:"bad"}));
    if(st===3&&locked)d.L.push(above(b,"자동 할인 고정",{tone:"bad"}));
    if(st!==1||t===0){
      const saleLit=cut||(st===0&&!S.draw);
      const saleM=cut?"bad":st===0&&!S.draw?"sun":st===1?"steel":"off";
      const sale=d.add("sale",235,-150,"할인 −2 · 1","pack",saleM);
      d.branch(b,sale,saleLit,st>=1,cut?"bad":null);
    }
    if(!locked){
      const keepLit=(st===0&&!S.draw)||(st===1&&t>=1)||(st===2&&!cut)||(st===3&&!locked);
      const keepM=keepLit?"sun":cut?"off":"steel";
      const keep=d.add("keep",235,10,"유지 3 · "+neg(keepVal),"pack",keepM);
      d.branch(b,keep,keepLit,st>=1);
    }
    if(st!==1||t<3){
      const outLit=(st===0&&S.draw)||cut;
      const outM=outLit?"sun":st>=2?"off":"steel";
      const out=d.add("out",0,126,"포기 0 · 6","pack",outM);
      d.branch(a,out,outLit,st>=1);
    }
    d.V=[[...pos(-234,0),92],[...pos(235,-150),45],[...pos(235,10),45],[...pos(0,140),45]];
    return d;
  }
  const pot=i=>[4+2*i,1+2*i];
  function cent(S){
    const d=drawing(), limit=S.step===4?3-S.turn:S.wait, rev=S.step===4;
    let last;
    for(let i=0;i<=limit;i++){
      const u=(i-1.5)*172, b=d.add("player"+i,u,-65,i%2?"민":"솔","person",i%2?"violet":"acc");
      if(last)d.branch(last,b,S.step===5,false);
      const [x,y]=pot(i);
      const c=d.add("pot"+i,u,113,(i%2?[y,x]:[x,y]).join(" · "),"game2Gold",i===limit?"sun":"steel",{n:x,h:5+x*6});
      d.branch(b,c,i===limit,rev);
      last=b;
    }
    d.V=[[...pos(-258,-65),75],[...pos(258,113),75]];
    return d;
  }
  function repScene(S){
    const d=drawing(), tot=1+S.rep, win=tot>4;
    const s=d.add("shop",-240,-30,"오늘 1점","game2Shop","violet");
    const m=d.add("mail",-55,-30,"소문 +"+S.rep+"점","mail","sun");
    const g=d.add("sum",120,-30,"할인 합 "+tot+"점","game2Gold",win?"sun":"steel",{n:tot,h:5+tot*6});
    const k=d.add("ref",260,85,"유지 4점","game2Gold",win?"off":"acc",{n:4,h:29});
    d.branch(s,m,true,false);
    d.branch(m,g,true,false);
    d.V=[[...pos(-240,-30),90],[...pos(260,85),55]];
    return d;
  }
  const threat=lesson("credible-threat","믿을 수 있는 말","옆집이 문을 열면 빵값을 내리겠다는 말을 믿어도 될까요?","빈말 위협 약속 지네 게임 평판",EX,
    {draw:0,cost:2,lock:1,wait:2,rep:2},[
    stage("골목 빵집","새 빵집의 길을 그려요","새 빵집이 들어오면 기존 가게는 값을 내리겠대요. 들어올 때와 포기할 때의 가지를 살펴봐요. 점수는 새 가게, 기존 가게 순서예요.",bakery,
      S=>choose(S,"새 가게의 선택","draw","입점","포기"),S=>S.draw?"새 가게는 0점이고 기존 가게는 6점이에요.":"기존 가게가 할인하면 새 가게는 −2점, 유지하면 3점이에요."),
    stage("빈말 찾기","막상 입점하면 값을 내릴까요?","기존 가게는 혼자 남으면 6점이라 입점을 막고 싶어요. 그래도 입점한 뒤에 할인이 이득인지부터 따져야 해요.",bakery,
      S=>act("next",["할인 확인","유지와 비교","입점 판단","다시 풀기"][S.turn]),S=>["뒤 숫자가 기존 가게 점수예요. 입점한 뒤의 두 갈래부터 봐요.","할인하면 1점, 유지하면 4점이에요. 할인 가지를 지워요.","이제 새 가게는 입점 3점과 포기 0점을 견줘요.","포기 가지를 지워요. 입점하고 값을 유지하니 할인 협박은 빈말이에요."][S.turn]),
    stage("약속의 값","할인을 취소하면 돈이 들어요","기존 가게가 할인 광고를 미리 계약해요. 약속을 깨면 위약금만큼 유지 점수 4점에서 빠져요. 동점이면 유지해요.",bakery,
      S=>slide(S,"위약금","cost",0,6,1,"점"),S=>"유지하면 "+neg(4-S.cost)+"점이에요. "+(S.cost>3?"할인 1점이 더 커서 새 가게는 포기해요.":"할인할 이유가 없어 새 가게가 들어와요."),"이미 쓴 돈은 어느 길이나 같아요. 약속을 깰 때만 드는 비용이 선택을 바꿔요."),
    stage("길 막기","쿠폰을 거둘 수 없다면요?","새 빵집이 열리면 자동으로 할인이 시작되는 쿠폰을 뿌려요. 나중에 다른 길을 고르지 못하게 하는 걸 <b>사전 약속</b>이라고 해요.",bakery,
      S=>choose(S,"쿠폰 취소","lock","무료로 가능","불가능"),S=>S.lock?"값을 유지할 길이 사라져요. 새 가게는 −2점보다 0점을 택해요.":"취소하고 4점을 받을 수 있어요. 새 가게는 입점해요."),
    stage("지네 게임","한 번 더 넘기면 커져요","솔과 민이 번갈아 멈추거나 넘겨요. 넷째는 꼭 멈춰요. 다리처럼 뻗은 가지 때문에 <b>지네 게임</b>이라 불러요. 숫자는 솔, 민 순서예요.",cent,
      S=>act("next",["셋째 판단","둘째 판단","첫째 판단","다시 풀기"][S.turn]),S=>["마지막에 민이 멈추면 솔은 7점이에요.","솔은 7점보다 지금 8점이 좋아요. 넷째 가지를 지워요.","민도 다음의 5점보다 지금 6점이 좋아요. 셋째 가지를 지워요.","솔은 3점보다 4점이 좋아 첫판에 멈춰요."][S.turn]),
    stage("더 넘기면","둘이 좀 더 기다려 봐요","실험에서는 첫판에 멈추지 않고 더 넘기는 사람도 있어요. 둘이 몇 번 넘길지 정하고 받는 점수를 더해 봐요.",cent,
      S=>slide(S,"넘긴 횟수","wait",0,3,1,"번"),S=>"둘의 합은 "+(5+4*S.wait)+"점이에요. 한 번 넘길 때마다 합은 4점씩 커져요.","상대도 한 번 더 넘겨 줄 거라고 기대하면 바로 멈출 때보다 내 점수가 커질 수 있어요."),
    stage("평판","다음 골목에도 소문이 나요","빵값을 내리면 오늘은 4점 대신 1점을 받아요. 다른 골목에서도 약속을 믿어 주면 얻는 내일의 이득을 더해 봐요.",repScene,
      S=>slide(S,"평판으로 얻는 점수","rep",0,6,1,"점"),S=>"할인 쪽 합은 "+(1+S.rep)+"점이에요. 유지 4점보다 "+(S.rep>3?"커져요. 내일의 이득이 오늘의 말을 믿게 해요.":S.rep===3?"크지는 않아요. 두 선택이 같아요.":"작아요. 오늘 손해를 메우지 못해요."))
  ],S=>["새 가게 먼저",S.turn+" / 3",S.cost>3?"포기":"입점",S.lock?"포기":"입점",(4-S.turn)+"갈림길",(5+4*S.wait)+"점",(1+S.rep)+"점"][S.step],{next});

  /* ───── 4. 한 번 제안하고 끝 (ULTIMATUM) ───── */
  const UNITS=[1,5,10], won=k=>num(k*100)+"원";
  function deal(S){
    const k=[50,UNITS[S.unit],S.offer,10,S.small,S.give,S.group?40:20][S.step];
    const min=[0,UNITS[S.unit],30,0,S.fair?50:0,30,0][S.step];
    const ok=(S.step===5&&S.free)||k>=min;
    return {k,min,ok,a:ok?100-k:0,b:ok?k:0};
  }
  function offerScene(S){
    const {k,ok}=deal(S), d=drawing(), forced=S.step===5&&S.free;
    const a=d.add("a",-235,0,"제안자"), b=d.add("b",-34,0,won(k)+" 제안",forced?"mail":"person","violet");
    d.branch(a,b,true);
    const c=d.add("yes",210,-92,won(100-k)+" · "+won(k),"game2Gold",ok?"sun":"off");
    d.branch(b,c,ok);
    if(!forced)d.branch(b,d.add("no",210,100,"0원 · 0원","game2Gold",ok?"off":"bad",{n:0}),!ok,false,ok?null:"bad");
    d.V=[[...pos(-235,0),65],[...pos(210,-92),55],[...pos(210,100),55]];
    return d;
  }
  const ultimatum=lesson("ultimatum","한 번 제안하고 끝","거절하면 둘 다 빈손인데 작은 몫도 받을까요?","최후통첩 게임 독재자 게임 공정함",EX,
    {offer:20,small:20,fair:1,free:0,give:10,group:0,unit:0},[
    stage("한 번뿐","만 원이 든 봉투가 있어요","내가 만 원을 나눌 방법을 한 번만 제안해요. 상대가 받으면 그대로 나누고 거절하면 둘 다 0원이에요. 이게 <b>최후통첩 게임</b>이에요.",offerScene,null,null,"끝의 금액은 나, 상대 순서예요. 위는 반반 나누자는 제안을 받은 경우, 아래는 거절한 경우예요."),
    stage("최소 제안","돈만 생각하면 얼마를 줄까요?","둘 다 자기 돈만 따지고 상대는 0원이면 거절해요. 줄 수 있는 가장 작은 양수를 주면 상대는 거절할 때보다 이득이에요.",
      S=>{const u=UNITS[S.unit];return rowScene([gold("나 "+won(100-u),10-Math.floor(u/5)),["건네기","mail","teal"],gold("상대 "+won(u),Math.min(10,u))],2);},
      S=>choose(S,"나누는 단위","unit","100원","500원","1,000원"),S=>{const u=UNITS[S.unit];return "최소 제안은 "+won(u)+"이에요. 나는 "+won(100-u)+"을 남겨요.";},null,SIM),
    stage("내 제안","상대의 기준을 찾아봐요","지어낸 상대 수아는 마음속에 정한 금액 이상만 받아요. 100원씩 바꿔서 통과하는 가장 작은 제안을 찾아봐요.",offerScene,
      S=>range("수아에게 줄 금액","offer",S.offer,0,100,1,won(S.offer),"0원","10,000원"),S=>!deal(S).ok?"거절했어요. 둘 다 0원이에요.":S.offer===30?"딱 맞아요. 수아는 3,000원부터 받아요.":"받았어요. 조금 덜 줘도 받을까요?"),
    stage("실험에서는","작은 몫을 거절하기도 해요","실험에서는 <b>적은 제안이 자주 거절돼요.</b> 예를 들어 천 원을 거절하면 내 돈과 상대 돈이 어떻게 바뀌는지 살펴봐요.",
      ()=>rowScene([gold("받기 9천 · 1천",8),["거절","person","violet"],gold("둘 다 0원",0,"off")],2),null,null,"천 원은 계산을 위한 예예요. 앞에서 만난 수아의 기준도 실제 실험에서 얻은 숫자가 아니에요."),
    stage("거절의 이유","불공평한 기분도 점수에 넣어요","받는 쪽이 되어 봐요. 반반보다 부족한 만큼 마음이 상한다고 해요. 100원당 1점으로 돈에서 그만큼 빼고 0점 이상이면 받아요.",
      S=>{const p=S.small-(S.fair?50-S.small:0);return rowScene([gold("돈 "+S.small+"점",5),["속상함 "+(S.fair?50-S.small:0)+"점","person","violet"],[neg(p)+"점 · "+(p>=0?"받기":"거절"),"pack",p>=0?"sun":"bad"]],2);},
      S=>choose(S,"받을 돈 2,000원","fair","돈만 보기","기분도 넣기"),S=>S.fair?"20 − 30 = −10점이에요. 거절하면 0점이라 더 나아요.":"받으면 20점이라 거절할 때보다 좋아요."),
    stage("거절권","상대가 거절할 수 없다면요?","상대가 얼마든 그대로 받아야 하는 규칙을 <b>독재자 게임</b>이라고 해요. 3,000원부터 받던 수아에게 1,000원을 제안해요.",offerScene,
      S=>choose(S,"상대의 권리","free","거절 가능","거절 불가"),S=>S.free?"제안대로 내가 9,000원, 수아가 1,000원을 가져요.":"수아가 거절해서 둘 다 0원이에요."),
    stage("모임의 기준","어느 쪽이 공평해 보이나요?","실험에서 사회마다 평균 제안이 달라요. 두 가상 모임이 같은 돈을 나눌 때 어떤 기준을 쓰는지 견줘 봐요.",
      S=>rowScene([gold("나 "+won(100-deal(S).k),10-deal(S).k/10),gold("상대 "+won(deal(S).k),deal(S).k/10,"teal")]),
      S=>choose(S,"가상 모임의 기준","group","일한 시간 4 대 1","기여도 3 대 2"),S=>"상대 몫은 "+won(deal(S).k)+"이에요. 이 비율은 설명을 위해 정했어요.")
  ],S=>S.step===1?won(UNITS[S.unit]):S.step===4?(S.fair?"거절":"받기"):S.step===3?"받기와 거절":won(deal(S).a)+" · "+won(deal(S).b));

  /* ───── 5. 번갈아 흥정하기 (BARGAIN) ───── */
  const percent=x=>num1(100*x)+"%";
  const cake=(label,share,m="sun")=>[label,"game2Cake",m,{share}];
  function finite(n){
    let x=1;
    for(let i=1;i<n;i++)x=1-.8*x;
    return x;
  }
  const first=(a,b)=>(1-b)/(1-a*b);
  const patience=S=>first(S.mine/100,.8);
  const equal=S=>1/(1+S.rate/100);
  const outside=S=>Math.max(S.exit/100,.2);
  function lastScene(S){
    const d=drawing(), limit=S.turn?3-S.turn:2;
    let prev;
    for(let i=0;i<=limit;i++){
      const u=(i-1)*210, active=S.turn>0&&i===limit;
      const b=d.add("who"+i,u,-74,["오늘 · 나","내일 · 친구","모레 · 나"][i],"person",i===1?"violet":"acc");
      if(prev)d.branch(prev,b,active,true);
      const sh=active?finite(3-i):1;
      const c=d.add("cake"+i,u,117,active?"제안자 "+percent(sh):"받기","game2Cake",active?"sun":"off",{share:sh});
      d.branch(b,c,active,true);
      prev=b;
    }
    d.V=[[...pos(-210,-74),70],[...pos(210,117),70]];
    return d;
  }
  function infScene(S){
    const d=drawing(), x=equal(S);
    const a=d.add("me",-225,-70,"나 · 먼저","person","acc",{labelPos:"above"});
    const clk=d.add("clk",0,-70,"δ = "+(S.rate/100).toFixed(2),"clock","navy",{t:S.rate/100,labelPos:"above",labelTone:"sun"});
    const b=d.add("you",225,-70,"친구 · 다음","person","violet",{labelPos:"above"});
    const c1=d.add("c1",-225,105,"먼저 "+percent(x),"game2Cake","sun",{share:x});
    const c2=d.add("c2",225,105,"다음 "+percent(1-x),"game2Cake","teal",{share:1-x});
    d.branch(a,clk,true,false);
    d.branch(clk,b,true,false);
    d.branch(a,c1,true,false);
    d.branch(b,c2,false);
    return d;
  }
  function patScene(S){
    const d=drawing(), x=patience(S);
    const k1=d.add("k1",-175,-80,"내 δ "+(S.mine/100).toFixed(2),"clock","navy",{t:S.mine/100,labelPos:"above",labelTone:S.mine>80?"sun":"mute"});
    const k2=d.add("k2",175,-80,"친구 δ 0.80","clock","navy",{t:.8,labelPos:"above",labelTone:"mute"});
    const c1=d.add("c1",-175,95,"나 "+percent(x),"game2Cake","sun",{share:x});
    const c2=d.add("c2",175,95,"친구 "+percent(1-x),"game2Cake","teal",{share:1-x});
    d.branch(k1,c1,S.mine>=80,false);
    d.branch(k2,c2,S.mine<80,false);
    return d;
  }
  function exitScene(S){
    const d=drawing(), x=outside(S), ext=S.exit>20;
    const f=d.add("fr",-235,0,"친구 제안","person","violet");
    const me=d.add("me",-35,0,"나","person","acc");
    const stay=d.add("stay",215,-98,"남아서 "+percent(x),"game2Cake","sun",{share:x});
    const out=d.add("out",215,105,"다른 곳 "+S.exit+"%","game2Shop",ext?"sun":"off");
    d.branch(f,me,true,false);
    d.branch(me,stay,true,false);
    d.branch(me,out,ext,false);
    d.V=[[...pos(-235,0),65],[...pos(215,-98),65],[...pos(215,105),90]];
    return d;
  }
  function deadScene(S){
    const v=seq(7,i=>finite(i+1));
    const B=chart(v,{sp:78,w:48,d:58,unit:185,id:"dl",tone:i=>i===S.left-1?"sun":i%2?"violet":"acc"});
    return {B,L:[under(B[0],"1번"),under(B[6],"7번"),above(B[S.left-1],S.left+"번 · "+percent(v[S.left-1]),{tone:"sun"})],V:[[0,0,210]]};
  }
  const bargain=lesson("bargaining","번갈아 흥정하기","오늘 한 조각과 내일 한 조각의 값이 다르면 누가 더 가져갈까요?","할인율 할인인자 흥정 마감 제안 루빈스타인",SIM,
    {days:2,rate:80,mine:80,exit:30,left:3,close:90},[
    stage("줄어드는 값","내일의 케이크는 덜 반가워요","오늘 거절하면 내일은 상대가 제안해요. 하루 뒤 케이크 가치를 오늘의 80%로 치면, 이 비율이 <b>할인인자 δ</b>예요.",
      S=>rowScene([cake("오늘 100%",1),[S.days+"일 뒤","clock","navy",{t:S.days/6}],cake(percent(.8**S.days),.8**S.days,"teal")],2),
      S=>slide(S,"기다린 날","days",1,6,1,"일"),S=>"하루마다 0.8을 곱해요. 오늘 기준으로 "+percent(.8**S.days)+"만큼 남아요.","그림에서 케이크 넓이는 느끼는 가치예요. 실제 크기는 그대로예요."),
    stage("마지막부터","모레 끝난다면 오늘 얼마일까요?","나와 친구가 번갈아 제안해요. 둘 다 δ는 0.8이고 같은 가치면 받아요. 모레 거절하면 둘 다 빈손이에요.",lastScene,
      S=>act("next",["모레 풀기","내일 풀기","오늘 풀기","다시 풀기"][S.turn]),S=>["마지막엔 친구가 0을 받아도 거절할 때와 같아요.","모레 나는 전부 가져요. 내일의 나에게는 80% 가치예요.","모레를 지워요. 내일 친구는 내게 80%를 주고 20%를 남겨요.","내일을 지워요. 오늘 친구에게 16%만 주면 돼요. 내 몫은 84%예요."][S.turn]),
    stage("끝이 없다면","첫 제안자는 얼마나 남길까요?","마감이 없고 둘의 δ가 같아요. 제안자가 x를 남기면 상대는 내일 x를 받아요. 오늘 δ × x를 주면 받아요.",infScene,
      S=>slide(S,"하루 뒤 가치","rate",10,95,5,"%"),S=>"x + δ × x = 1이라 내 몫은 <b>1/(1+δ)</b>예요. δ가 "+(S.rate/100)+"이면 "+percent(equal(S))+"예요.","몫을 잘게 나눌 수 있고, 내일과 가치가 같으면 오늘 받는 조건이에요."),
    stage("참을성","내가 더 잘 기다린다면요?","친구의 δ는 0.8로 두고 내 δ만 바꿔요. 기다릴 만할수록 내일 제안에서도 유리해 더 요구할 수 있어요.",patScene,
      S=>slide(S,"내 하루 뒤 가치","mine",20,95,5,"%"),S=>"내가 먼저 제안하면 "+percent(patience(S))+"를 남겨요. "+(S.mine>80?"친구보다 기다리는 부담이 작아요.":S.mine===80?"둘의 참을성이 같아요.":"친구보다 기다리는 부담이 커요."),
      "내 몫 x는 (1 − 친구 δ) ÷ (1 − 내 δ × 친구 δ)예요. 기다리기 쉬울수록 커져요."),
    stage("다른 선택","떠나서 얻을 몫이 있다면요?","오늘 친구가 내게 제안해요. 거절하면 바로 다른 곳에서 받거나 내일 마지막 제안자로 전부 가져요. 내 δ는 0.2예요.",exitScene,
      S=>slide(S,"다른 곳에서 지금","exit",0,90,5,"%"),S=>S.exit>20?"다른 곳의 "+S.exit+"%가 내일 몫(20%)보다 커요. "+percent(outside(S))+"를 받아야 남아요.":S.exit===20?"다른 곳과 내일 몫이 둘 다 20%로 같아요. 20%를 받아야 남아요.":"다른 곳("+S.exit+"%)보다 내일 몫(20%)이 커요. 떠날 곳이 있어도 20% 그대로예요."),
    stage("마감 효과","마지막 제안자는 누구일까요?","다시 둘 다 δ가 0.8이고 오늘은 내가 제안해요. 마지막에 거절하면 둘 다 0이에요. 남은 횟수를 바꿔 봐요.",deadScene,
      S=>slide(S,"오늘 포함 남은 제안","left",1,7,1,"번"),S=>"마지막 제안자는 "+(S.left%2?"나예요.":"친구예요.")+" 오늘 내 몫은 "+percent(finite(S.left))+"예요.","마지막에 전부를 갖는 쪽이 유리해요. 마감이 가까울수록 마지막 차례가 누구인지가 중요해요."),
    stage("반반 근처","기다리는 비용이 작아지면요?","마감 없이 같은 δ로 돌아가요. 둘 다 기다리기 쉬우면 상대도 내일 거의 같은 가치를 누려요.",
      S=>{const x=1/(1+S.close/100);return rowScene([cake("먼저 "+percent(x),x),["δ "+(S.close/100).toFixed(2),"clock","navy",{t:S.close/100}],cake("다음 "+percent(1-x),1-x,"teal")],-1);},
      S=>slide(S,"둘의 하루 뒤 가치","close",80,99,1,"%"),S=>"먼저 부르는 몫은 "+percent(1/(1+S.close/100))+"예요. δ가 1에 가까울수록 반반에 다가가요.","반반은 둘 다 떠올리기 쉬운 기준이라 참을성을 모를 때도 자주 나와요.")
  ],S=>[percent(.8**S.days),S.turn+" / 3",percent(equal(S)),percent(patience(S)),percent(outside(S)),percent(finite(S.left)),percent(1/(1+S.close/100))][S.step],{next});

  return [treeLesson,pirate,threat,ultimatum,bargain];
})();
