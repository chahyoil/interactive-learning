"use strict";

const [DIAG, POWERM, MARKOV, RANKING, SYMM]=(()=>{
  const O=[0,0], E=[1,1], F=[1,-1], A=[[2,1],[1,2]];
  const scale=(v,k)=>v.map(x=>x*k), add=(v,w)=>v.map((x,i)=>x+w[i]);
  const dot=(v,w)=>v.reduce((s,x,i)=>s+x*w[i],0), mul=(M,v)=>M.map(row=>dot(row,v));
  const fmt=x=>String(+x.toFixed(4)).replace("-","−"), pair=v=>"("+v.map(fmt).join(", ")+")";
  const unit=t=>[Math.cos(t*Math.PI/180),Math.sin(t*Math.PI/180)];
  const norm=v=>scale(v,1/(Math.hypot(...v)||1));
  const repeat=(M,v,n)=>{for(let i=0;i<n;i++) v=mul(M,v); return v;};
  const slide=(label,v,min,max,step=1,suffix="")=>range(label,"val",v,min,max,step,v+suffix,min+suffix,max+suffix);
  const choose=(label,v,...names)=>picks(label,"val",names,v);
  const view=(controls,answer,hud,scene)=>({html:ctl(controls)+"<p>"+answer+"</p>",hud,scene});
  function stage(n,h,b,start,draw,r,key="val"){
    const render=S=>draw(S[key]);
    return {n,h,b:"<p>"+b+"</p>",k:"직접 해보기",start,r,legend:SIM,
      c:S=>render(S).html,hud:S=>render(S).hud,scene:S=>render(S).scene};
  }
  function lesson(id,title,sub,key,steps){
    return {id,title,sub,key,legend:SIM,steps,acts:{},goals:steps.map((s,i)=>[s.h,i]),
      init:()=>({step:0,val:steps[0].start}),enter:S=>{S.val=steps[S.step].start;},
      hud:S=>steps[S.step].hud(S)};
  }

  // 역투영으로 화면에서 길이와 각도가 보존되는 격자를 그려요.
  function plot(arrows,paths=[],dots=[],extent=4,verticalAxis=0){
    const u=208/extent, at=([a,b])=>[(a/(2*C)-b)*u,(-a/(2*C)-b)*u,0];
    const W=[], B=[];
    for(let i=-4;i<=4;i++){
      const q=i*extent/4;
      const col=i?q:verticalAxis;
      for(const p of [[[-extent,q],[extent,q]],[[col,-extent],[col,extent]]])
        W.push({p:p.map(at),tone:i?"mute":"solid",arrow:!i});
    }
    paths.forEach(([points,tone="mute"])=>W.push({p:points.map(at),tone}));
    const shape=(id,points,tone,z)=>prism(id,points.map(v=>at(v).slice(0,2).map(x=>x+z)),{axis:"z",z,t:4,tone});
    const disk=(id,v,tone,z,r)=>shape(id,circleP(16).map(q=>add(v,scale(q,2*r/u))),tone+" thin",z);
    arrows.forEach(([v,tone="acc",a=O],i)=>{
      const d=add(v,scale(a,-1)), l=Math.hypot(...d), [x,y]=norm(d), z=5+i*7;
      if(l*u<4){B.push(disk("v"+i,v,tone,z,8));return;}
      const k=l-Math.min(.55*l,22/u), w=(i?4:6)/u;
      B.push(shape("v"+i,[[0,-w],[k,-w],[k,-2.5*w],[l,0],[k,2.5*w],[k,w],[0,w]]
        .map(([s,t])=>add(a,[x*s-y*t,y*s+x*t])),tone,z));
    });
    dots.forEach(([v,t="dark"],i)=>B.push(disk("dot"+i,v,t,2,5)));
    return {B,W,L:[],V:[[-extent,extent],[extent,-extent]].map(at)};
  }
  const ring=f=>seq(65,i=>f(unit(i*360/64)));
  const axis=v=>[scale(v,-3.6),scale(v,3.6)];
  const basis=[[axis(E),"acc"],[axis(F),"sun"]];
  function barsScene(names,values,top,labels=values.map(fmt),extra=[]){
    const sp=names.length===2?230:165;
    const B=values.map((v,i)=>part("bar","col"+i,(i-(values.length-1)/2)*sp,0,
      {h:Math.max(3,v/top*190),m:i===argmax(values)?"acc":"sun",grow:1}));
    return {B:[...B,...extra],L:B.flatMap((b,i)=>[under(b,names[i]),above(b,labels[i])]),V:[[0,0,205]]};
  }

  const sign=stage("음수와 0","같은 줄에서 뒤집히거나 사라져요",
    "가로만 λ배 하고 세로는 그대로 둬요. 노란 (2, 0)이 어디로 가는지 살펴보세요.",-1,k=>{
      const v=[2*k,0];
      return view(range("고윳값","signed",k,-2,2,1,fmt(k),"−2","2"), "도착점은 "+pair(v)+"이에요. "+(k<0?"반대쪽을 봐요.":k?"같은 쪽을 봐요.":"원점에 겹쳐 방향이 사라져요."),
        [["고윳값",fmt(k)],["길이",2*Math.abs(k),1]],plot([[v],[[2,0],"sun"]],[[ring(([x,y])=>[k*x,y]),"acc"]],[],4.5));
    },"고유벡터 자체는 길이가 0보다 커야 해요. 곱한 결과는 영벡터여도 돼요.","signed");
  const spin=stage("평면 회전","바닥에서만 돌리면 어떨까요?",
    "기둥을 빼고 평면에서 노란 화살표를 돌려요. 다른 화살표도 같은 각도만큼 돌아요.",1,i=>{
      const t=i*90,v=scale(unit(t),3);
      return view(picks("회전","flatTurn",["0°","90°","180°","270°"],i),i%2?"어느 화살표도 제 줄에 남지 않아요. 실수 고유벡터가 없어요.":"어느 방향이든 같은 줄에 남아요.",
        [["회전",t+"°"],["실수 고윳값",i%2?"없음":i?"−1":"1",1]],
        plot([[v],[[3,0],"sun"]],[[seq(37,j=>scale(unit(t*j/36),2.6)),"acc"]]));
    },undefined,"flatTurn");
  more(KEEP["eigen"],{init:{signed:-1,flatTurn:1},goals:[[sign.h,0],[spin.h,1]],steps:[sign,spin]});

  const split=([x,y])=>[(x+y)/2,(x-y)/2], join=([a,b])=>[a+b,a-b];
  const stretch=([a,b])=>[3*a,b];
  const pieces=([a,b])=>plot([[join([a,b]),"dark"],[scale(E,a),"acc"],[join([a,b]),"sun",scale(E,a)]],basis);
  const diag=lesson("diag","축을 바꿔 쉽게 보기","기울어진 두 자로 재면 복잡한 곱셈이 짧아져요.","고유벡터 대각화 기저 좌표",[
    stage("새 눈금","비스듬한 자 두 개로 재요","앞에서 본 행렬 A의 두 줄을 [2, 1], [1, 2]로 써요. 보라 u=(1, 1), 노랑 v=(1, −1)을 새 눈금으로 잡아요.",1,a=>
      view(slide("u의 개수",a,-2,2),"u를 "+a+"개 놓고 v를 하나 더하면 "+pair(join([a,1]))+"에 닿아요.",[["새 좌표",pair([a,1]),1]],pieces([a,1]))),
    stage("대각선","각자 자기 몫만 늘려요","Au=3u, Av=v예요. 새 눈금으로 쓰면 두 줄이 [3, 0], [0, 1]이에요. 대각선 밖이 0인 <b>대각 행렬</b> D예요.",0,i=>{
      const v=i?F:E;
      return view(choose("입력",i,"u","v"),"A를 곱한 결과는 "+pair(mul(A,v))+"예요. 다른 눈금은 섞이지 않아요.",[["배율",i?1:3,1]],plot([[mul(A,v)],[v,"sun"]],basis));
    }),
    stage("곱셈","같은 자리끼리 곱해요","새 좌표 (1, 2)에 D를 거듭 곱해요. 첫 수는 3배씩, 둘째 수는 1배씩 바뀌어요.",2,n=>{
      const v=repeat([[3,0],[0,1]],[1,2],n);
      return view(slide("곱한 횟수",n,0,4),"D를 "+n+"번 곱한 대각선은 ("+v[0]+", 1)이에요.",[["새 좌표",pair(v),1]],barsScene(["u 개수","v 개수"],v,Math.max(9,...v)));
    }),
    stage("갈아타기","합과 차를 반으로 나눠요","(x, y)=au+bv이면 x=a+b, y=a−b예요. 두 식을 더하면 2a, 빼면 2b가 남아요.",2,x=>{
      const v=split([x,1]);
      return view(slide("x 값",x,-3,3), "a=("+x+"+1)/2="+fmt(v[0])+", b=("+x+"−1)/2="+fmt(v[1])+"예요.",[["원래",pair([x,1])],["새 좌표",pair(v),1]],pieces(v));
    }),
    stage("복원","한 열씩 되찾아요","u와 v를 열로 세운 P는 새 좌표를 원래대로 바꿔요. <b>A=PDP⁻¹</b>을 오른쪽부터 따라가요.",0,i=>{
      const v=i?[0,1]:[1,0], a=split(v), b=stretch(a);
      return view(choose("입력",i,"(1, 0)","(0, 1)"),pair(v)+" → "+pair(a)+" → "+pair(b)+" → "+pair(join(b))+". 이게 A의 "+(i+1)+"번째 열이에요.",[["복원한 열",pair(join(b)),1]],pieces(b));
    }),
    stage("밀기","눈금이 한 줄뿐이면 막혀요","이번에는 (x, y)를 (x+y, y)로 밀어요. y가 0이 아니면 높이는 같은데 옆으로 밀려 같은 줄을 벗어나요.",2,y=>
      view(slide("높이",y,-2,2),y?"노란 원래 화살표와 보라 결과가 벌어져요.":"가로줄만 남아요. 이 줄에서는 두 축을 못 골라요.",[["도착",pair([1+y,y]),1]],plot([[[1+y,y]],[[1,y],"sun"]],[[[[0,0],[2,0],[3,1],[1,1],[0,0]],"acc"]]))),
    stage("검산","두 길의 끝이 같은가요?","다시 A로 돌아와요. 바로 곱한 점과 눈금을 바꿔 늘린 뒤 되돌린 점을 비교해요.",0,i=>{
      const v=[[2,0],[0,2],[1,-1]][i], a=mul(A,v), b=join(stretch(split(v)));
      return view(choose("시작",i,"(2, 0)","(0, 2)","(1, −1)"),"새 좌표 "+pair(split(v))+"에서 첫 수만 3배로 바꿨어요. 두 끝이 겹쳐요.",[["직접",pair(a)],["눈금 변경",pair(b),1]],plot([[a],[b,"sun"]],basis,[[v]],4.5));
    })
  ]);
  const fib=[[1,1],[1,0]];
  const growth=(k,n)=>seq(n+1,i=>k**i);
  const power=lesson("powerm","여러 번 곱하면","같은 도장을 거듭 찍듯 행렬을 반복해서 곱해요.","거듭제곱 피보나치 수렴 발산 안정",[
    stage("한 번 더","방금 얻은 답이 다음 입력이에요","가로는 2배, 세로는 그대로 두는 행렬 M이에요. (1, 2)에 두 번 곱하면 M²(1, 2)라고 써요.",1,n=>{
      const v=repeat([[2,0],[0,1]],[1,2],n);
      return view(slide("횟수",n,0,3),"가로는 2를 "+n+"번 곱한 "+v[0]+"이에요. 점은 지금까지 거친 자리예요.",[["도착",pair(v),1]],plot([[v]],[],growth(2,n).map(x=>[[x,2],"sun"]),9));
    }),
    stage("쏠림","길이를 맞추면 방향이 보여요","여러 점에 M을 곱하고 원점에서 거리를 다시 3으로 맞춰요. 처음에 가로 성분이 양수인 점만 골랐어요.",1,n=>{
      const pts=seq(9,i=>scale(norm([2**n,i-4]),3));
      return view(slide("횟수",n,0,7),"위쪽 끝의 기울기는 4÷2ⁿ이에요. 반복할수록 점들이 오른쪽에 모여요.",[["최대 기울기",fmt(4/2**n),1]],plot([[pts[8]]],[[ring(v=>scale(v,3))]],pts.map(p=>[p,"sun"])));
    }),
    stage("크기 경쟁","부호보다 크기가 중요해요","가로 배율을 −2로 바꿔요. 세로는 1배예요. 가로 성분이 있으면 부호가 번갈아 바뀌며 크기가 커져요.",3,n=>{
      const v=[(-2)**n,1];
      return view(slide("횟수",n,0,6),"시작은 (1, 1)이에요. 보라 화살표는 길이를 3으로 맞췄어요.",[["실제 좌표",pair(v),1]],plot([[scale(norm(v),3)]],[],seq(n,i=>[scale(norm([(-2)**i,1]),3),"sun"])));
    },"처음부터 (0, 1)이면 가로가 계속 0이에요. 더 큰 배율이 있어도 그쪽으로 쏠리지 않아요."),
    stage("피보나치","앞의 두 수를 더해요","계단을 한 칸이나 두 칸씩 올라요. 마지막 걸음을 빼 보면 앞 두 층의 방법 수를 더하게 돼요. 이게 <b>피보나치 수열</b>이에요.",4,n=>{
      const [a,b]=repeat(fib,[1,0],n);
      return view(slide("계단 수",n,1,10),"(1, 0)에서 출발해요. 두 줄이 [1, 1], [1, 0]인 행렬은 ("+a+", "+b+")를 ("+(a+b)+", "+a+")로 바꿔요.",[["이번",a+"가지"],["다음",a+b+"가지",1]],barsScene(["이전","이번","다음"],[b,a,a+b],a+b));
    }),
    stage("천 번 뒤","제곱해서 두 배씩 건너뛰어요","M²을 제곱하면 M⁴이 돼요. 이렇게 만든 묶음 중 필요한 것만 곱해요. 가로 배율은 0.999로 바꿨어요.",2,i=>{
      const n=[10,100,1000][i],chunks=[],values=[];
      let a=.999,x=1;
      for(let k=1;k<=n;k*=2,a*=a) if(n&k){chunks.push(k); x*=a;values.push(x);}
      return view(choose("횟수",i,"10","100","1000"),n+"="+chunks.join("+")+"이에요. (1, 1)의 가로에 묶음별 배율을 곱해요.",[["가로",fmt(x),1],["세로",1]],plot([[[x,1]]],[],[1,...values].map(q=>[[q,1],"sun"]),1.5));
    }),
    stage("극한","줄어들까요, 커질까요?","가로는 횟수, 높이는 1에서 시작한 값이에요. 한 값으로 다가가면 <b>수렴</b>, 그렇지 않으면 <b>발산</b>이라고 해요.",0,i=>{
      const k=[.5,-1,1.5][i],v=growth(k,8);
      return view(choose("배율",i,"0.5","−1","1.5"),["0으로 다가가요.","1과 −1을 오가서 발산해요.","끝없이 커져서 발산해요."][i],[["8번 뒤",fmt(v[8]),1]],trace(v));
    }),
    stage("안정성","작은 오차를 따라가요","가로는 횟수, 높이는 오차예요. 원점에서 옆으로 0.01만큼 빗나간 점은 오래 지나도 가까이 있을까요?",1,i=>{
      const k=[.8,1,1.2][i],v=scale(growth(k,30),.01);
      return view(choose("가로 배율",i,"0.8","1","1.2"),["오차가 사라져 가요.","오차가 더 커지지 않고 남아요.","작은 차이가 계속 커져 불안정해요."][i],[["30번 뒤 오차",fmt(v[30]),1]],trace(v));
    })
  ]);
  function trace(values){
    const max=Math.max(...values.map(Math.abs));
    const pts=values.map((x,i)=>[7*i/(values.length-1)-3.5,3*x/max]);
    const scene=plot([],[[pts,"acc"]],pts.map(v=>[v,"sun"]),4,-3.5);
    scene.L=[0,values.length-1].map(i=>{
      const [a,b]=pts[i];
      return {id:"trace"+i,x:a*26/C-b*52,y:-a*26/C-b*52,z:0,dy:b<0?30:-30,text:fmt(values[i])};
    });
    return scene;
  }

  const percent=x=>fmt(+(100*x).toFixed(2))+"%";
  const weather=[[.8,.3],[.2,.7]], days=["맑음","비"];
  const rain=(n,p=1)=>repeat(weather,[1-p,p],n)[1];
  const weatherTable=i=>table(["내일 ＼ 오늘",...days],weather.map((row,j)=>[days[j],...row.map((p,k)=>k===i?"<b>"+percent(p)+"</b>":percent(p))]));
  const weatherBars=p=>barsScene(days,[1-p,p],1,[percent(1-p),percent(p)]);
  const markov=lesson("markov","갈아타는 비율","오늘의 날씨에 따라 내일의 확률이 달라져요.","마르코프 전이 행렬 정상 분포 확률",[
    stage("내일","오늘 열을 따라 내려가요","예시로 만든 날씨 표예요. 오늘 날씨만 보고 내일 확률을 정하는 <b>마르코프 모형</b>이에요.",1,i=>
      view(choose("오늘",i,...days)+weatherTable(i),"굵은 열에서 아래 칸이 내일 비가 올 확률이에요.",[["내일 비",percent(rain(1,i)),1]],weatherBars(rain(1,i)))),
    stage("합 점검","빠지거나 겹치는 몫이 있나요?","내일은 맑거나 비가 와요. 오늘이 비라면 내일 맑을 확률은 30%예요. 비가 올 몫을 맞춰 보세요.",60,k=>
      view(slide("비 → 비",k,50,90,10,"%"),"30% + "+k+"% = "+(30+k)+"%. "+(k===70?"한 열이 완성됐어요.":k<70?"몫이 모자라요.":"몫이 넘쳐요."),[["목표", "100%"],["열의 합",30+k+"%",1]],barsScene(["맑음","비","합"],[30,k,30+k],120,[30,k,30+k].map(x=>x+"%")))),
    stage("며칠 뒤","두 길로 온 비를 더해요","오늘은 비예요. 하루마다 맑은 몫의 20%와 비 오는 몫의 70%가 다음 날 비로 모여요.",2,n=>{
      const p=rain(n-1),q=rain(n);
      return view(slide("지난 날",n,1,6),fmt(1-p)+" × 0.2 + "+fmt(p)+" × 0.7 = "+fmt(q),[["비",percent(q),1]],barsScene(["맑음에서","비에서","비 합계"],[(1-p)*.2,p*.7,q],1,[(1-p)*.2,p*.7,q].map(percent)));
    }),
    stage("오래 뒤","하루 차이가 작아져요","비로 시작해서 날짜를 늘려요. 왼쪽부터 하루씩 세고 높이로 비 올 확률을 표시했어요.",4,n=>{
      const v=seq(n+1,i=>rain(i));
      return view(slide("지난 날",n,1,20),"비 올 확률은 0.2+0.5×전날 비 올 확률이에요. 40%와의 차이가 하루마다 반으로 줄어요.",[["비",percent(rain(n)),1]],trace(v));
    }),
    stage("고윳값 1","곱해도 그대로인 비율을 찾아요","맑음과 비의 비율을 화살표로 봐요. 전이 행렬을 곱해도 그대로면 <b>고윳값 1</b>인 고유벡터예요.",30,k=>{
      const p=k/100,q=rain(1,p);
      return view(slide("오늘 비",k,0,100,10,"%"),k===40?"(0.6, 0.4)가 그대로예요. 이 비율을 정상 분포라고 해요.":"노란 오늘과 보라 내일이 겹치도록 맞춰요.",[["내일 비",percent(q),1]],plot([[[1-q,q]],[[1-p,p],"sun"]],[[[[0,1],[1,0]],"solid"]],[],1.2));
    }),
    stage("두 마을","양쪽에서 이사를 와요","마을 두 곳에 합쳐서 1,000명이 살아요. 해마다 가에서 20%, 나에서 30%가 상대 마을로 옮긴다고 해요.",700,k=>{
      const a=mul(weather,[k,1000-k]).map(Math.round);
      return view(slide("올해 가 마을",k,0,1000,100,"명"),"가에서 "+k*.2+"명 나가고 나에서 "+(1000-k)*.3+"명 들어와요.",[["내년 가",a[0]+"명",1],["내년 나",a[1]+"명"]],barsScene(["가 마을","나 마을"],a,1000,a.map(x=>x+"명"),[part("crowd","people",-260,0,{n:6})]));
    }),
    stage("출발 비교","반대쪽에서 시작해도 만나요","첫날에 한쪽은 맑음, 다른 쪽은 비로 시작해요. 같은 표를 곱해서 비 올 확률을 비교해요.",3,n=>{
      const v=[rain(n,0),rain(n)];
      return view(slide("지난 날",n,0,14),"두 값의 차이는 처음의 (1/2)ⁿ이에요. 양쪽 다 40%로 다가가요.",[["차이",percent(v[1]-v[0]),1]],barsScene(["맑음 출발","비 출발"],v,1,v.map(percent)));
    },"두 곳이 매번 서로 자리를 바꾸기만 하면 출발에 따라 계속 엇갈려요. 전이표에 따라 결과가 달라져요.")
  ]);
  const pages=["A","B","C","D"], links=[[1,2],[2],[3],[0]];
  const transition=(graph,jump=0)=>pages.map((_,i)=>graph.map(out=>
    out.length?jump/4+(out.includes(i)?(1-jump)/out.length:0):.25));
  const scores=(n,g=links,jump=0)=>repeat(transition(g,jump),[1,0,0,0],n);
  const columns=v=>barsScene(pages,v,1,v.map(percent));
  function network(g,active){
    const B=[[-145,-115],[145,-115],[145,115],[-145,115]].map(([x,y],i)=>
      part("monitor","page"+i,x,y,{text:pages[i],w:90,d:48,h:78,fs:28}));
    const W=g.flatMap((out,i)=>out.map(j=>{
      const a=B[i],b=B[j],style={arrow:1,tone:i===active?"acc":"solid",flow:i===active?go2(1.4):undefined};
      if(a.x===b.x||a.y===b.y)return link(a,b,style);
      const pt=t=>[a.x+45+(b.x-a.x)*t,a.y+24+(b.y-a.y)*t,3];
      return {...style,p:[pt(.21),pt(.79)]};
    }));
    return {B,W,L:[above(B[active],"출발 "+pages[active])]};
  }
  function walk(n){
    const rand=rng(31),counts=[0,0,0,0]; let i=0;
    for(let k=0;k<n;k++){
      const out=links[i]; i=out[Math.floor(rand()*out.length)];counts[i]++;
    }
    return scale(counts,1/n);
  }
  const ranking=lesson("ranking","링크로 순위 매기기","네 페이지 사이를 오가며 자주 들르는 곳을 찾아요.","링크 순위 랜덤 워크 정상 분포 페이지랭크",[
    stage("링크 지도","다음에 갈 수 있는 곳은?","작은 웹을 길 지도로 봐요. A에서 B나 C로, B에서 C로, C에서 D로, D에서 A로 가요.",0,i=>
      view(choose("출발",i,...pages),"보라 길을 따라 "+links[i].map(j=>pages[j]).join(" 또는 ")+"로 가요.",[["나가는 링크",links[i].length+"개",1]],network(links,i))),
    stage("확률표","한 표를 링크 수로 나눠요","출발 페이지마다 1을 나눠 줘요. 목적지 순서가 A, B, C, D인 전이표의 한 열을 만들어 봐요.",0,i=>{
      const v=transition(links).map(row=>row[i]);
      return view(choose("만들 열",i,...pages),"링크 하나에 1÷"+links[i].length+"이에요. 이 열은 "+pair(v)+"예요.",[["열의 합",dot(v,[1,1,1,1]),1]],columns(v));
    }),
    stage("산책","직접 걸어 본 횟수를 세요","A에서 출발해 매번 링크 하나를 무작위로 골라요. 도착할 때마다 기록한 방문 비율이에요.",1,i=>{
      const n=[10,100,1000,10000][i], v=walk(n);
      return view(choose("걸음 수",i,"10","100","천","만"),"A에서 바로 C로 가면 B를 건너뛰어요. B와 C의 방문 횟수를 비교해요.",[["B 방문",Math.round(n*v[1])+"회",1]],columns(v));
    },"같은 난수 순서를 써서 짧은 산책을 그대로 이어 가요. 한 번의 산책에서 얻은 비율은 이론값과 다를 수 있어요."),
    stage("점수 전달","방문 확률을 한꺼번에 옮겨요","처음에 A만 1점이에요. 각 페이지가 자기 점수를 링크에 똑같이 나눠 보내요. 받는 쪽은 더해요.",2,n=>{
      const v=scores(n),w=scores(n-1);
      return view(slide("횟수",n,1,12),"C가 받은 점수는 A의 절반과 B 전부예요. "+percent(w[0]/2)+" + "+percent(w[1])+" ≈ "+percent(v[2]),[["C 점수",percent(v[2]),1]],columns(v));
    }),
    stage("막힌 길","길이 끊기거나 빙빙 돌면?","A에서 시작해요. D에서 막히면 네 곳에 똑같이 나눠요. 네 곳이 한 줄로 돌 때는 점수가 한 곳씩 옮겨 가요.",0,i=>{
      const g=[[1],[2],[3],i?[0]:[]], v=scores(4,g);
      return view(choose("D에서",i,"링크 없음","A로 순환"),i?"4번 뒤 A로 돌아와요. 이대로는 한 비율에 멈추지 않아요.":"4번 뒤 네 곳이 각각 25%예요.",[["4번 뒤 A",percent(v[0]),1]],network(g,3));
    }),
    stage("고정 점수","가끔 아무 페이지로나 가요","원래 지도에서 80%는 링크를 따라가고 20%는 네 곳 중 하나를 고르게 뽑아요. 각 곳에 최소 5%가 가요.",6,n=>{
      const v=scores(n,links,.2),w=scores(n+1,links,.2);
      return view(slide("횟수",n,0,40),"다음 점수와 가장 큰 차이가 "+percent(Math.max(...v.map((x,i)=>Math.abs(x-w[i]))))+"예요.",[["C 점수",percent(v[2]),1]],columns(v));
    },"어디서든 네 곳으로 갈 기회가 있어요. 이 표에서 점수가 다가가는 비율도 고윳값 1인 고유벡터예요."),
    stage("순위 짜기","링크 하나로 순위를 바꿔요","B의 링크를 바꿔요. 20%는 자유롭게 이동하는 규칙으로 100번 계산한 뒤 가장 높은 곳을 찾아요.",1,i=>{
      const g=[links[0],[[0,2,3][i]],[3],[0]],v=scores(100,g,.2);
      const order=pages.map((_,j)=>j).sort((a,b)=>v[b]-v[a]);
      return view(choose("B의 목적지",i,"A","C","D"),"높은 순서로 "+order.map((j,k)=>(k?(percent(v[j])===percent(v[order[k-1]])?" = ":" › "):"")+pages[j]).join("")+"예요. 들어오는 링크의 출발점이 몇 점인지도 중요해요.",[["1위",pages[order[0]],1]],columns(v));
    })
  ]);

  const rotated=(t,v)=>{const [c,s]=unit(t);return [c*v[0]-s*v[1],s*v[0]+c*v[1]];};
  const ellipse=t=>ring(v=>rotated(t,stretch(v)));
  const symmetric=lesson("symm","대칭이면 깔끔해요","거울처럼 마주 보는 수에서 직각인 두 방향을 찾아요.","대칭 행렬 직교 타원 고유벡터 주축",[
    stage("거울 점검","대각선을 접는 선으로 봐요","행과 열을 맞바꿔도 같은 행렬을 <b>대칭 행렬</b>이라고 해요. 두 줄 [2, 1], [b, 2]에서 마주 보는 수를 맞춰요.",0,b=>
      view(slide("왼쪽 아래 b",b,-1,2),b===1?"두 수가 1로 같아요. 앞에서 본 A예요.":"오른쪽 위 1과 왼쪽 아래가 달라요.",[["대칭",b===1?"맞아요":"아직이에요",1]],plot([[[2,b]],[[1,2],"sun"]],[[ring(v=>mul([[2,1],[b,2]],v)),"acc"]]))),
    stage("두 방향","두 고유벡터가 직각이에요","두 줄이 [2, b], [b, 2]인 행렬로 (1, 1)과 (1, −1)을 바꿔요. 서로 다른 고윳값에 딸린 방향을 비교해요.",1,i=>{
      const b=[-1,1][i],u=scale(E,2+b),v=scale(F,2-b);
      return view(choose("양쪽 b",i,"−1","1"),"내적은 "+u[0]+"×"+v[0]+" − "+u[1]+"×"+Math.abs(v[1])+" = "+dot(u,v)+"이에요.",[["배율",pair([2+b,2-b])],["각도","90°",1]],plot([[u],[v,"sun"]],basis));
    },"실수 대칭 행렬은 고윳값이 같아도 직각인 축을 고를 수 있어요. 그때는 같은 고윳값의 두 방향이 꼭 직각일 필요는 없어요."),
    stage("원과 타원","원의 테두리에 구슬을 꿰어요","길이가 1인 화살표 끝을 이으면 원이에요. 45° 쪽으로만 늘려서 구슬이 그리는 <b>타원</b>을 봐요.",2,k=>{
      const f=v=>{const [a,b]=rotated(-45,v);return rotated(45,[k*a,b]);};
      return view(slide("배율",k,1,3),"짧은 쪽 반지름은 1이에요. "+(k===1?"두 반지름이 같아 원이에요.":"긴 쪽 반지름은 "+k+"예요."),[["반지름",pair([k,1]),1]],plot([],[[ring(f),"acc"]],seq(24,i=>[f(unit(15*i)),i%6?"dark":"sun"])));
    }),
    stage("최장 길이","어느 방향이 가장 늘까요?","다시 A를 써요. 노란 단위 화살표를 돌려서 보라 결과의 길이가 최대인 곳을 찾아요.",15,t=>{
      const v=unit(t),w=mul(A,v);
      return view(slide("입력 각도",t,0,180,5,"°"),"길이는 두 좌표의 제곱을 더한 뒤 제곱근을 구해요. "+(t===45?"최대인 3이에요!":"45°와 비교해요."),[["도착",pair(w)],["길이",fmt(Math.hypot(...w)),1]],plot([[w],[v,"sun"]],[[ellipse(45),"acc"]]));
    }),
    stage("독립 조절","한 축씩 따로 조절해요","직각인 두 축에 나눠 놓으면 한쪽을 줄여도 다른 쪽 그림자는 그대로예요. (3, 1)에서 노란 몫을 줄여 봐요.",50,k=>{
      const v=join([2,k/100]);
      return view(slide("노란 몫",k,0,100,25,"%"),"보라 (2, 2)에 남은 노란 몫을 더하면 "+pair(v)+"이에요.",[["원래 점과 거리",fmt(Math.SQRT2*(1-k/100)),1]],pieces([2,k/100]));
    }),
    stage("세 동작","돌리고 늘리고 다시 돌려요","A의 3배 방향을 가로에 맞추려고 −45° 돌려요. 가로만 3배로 늘리고 다시 45° 돌려요.",1,i=>{
      const f=v=>{const q=rotated(-45,v);return [v,q,stretch(q),rotated(45,stretch(q))][i];};
      return view(choose("과정",i,"처음","−45°","가로 3배","+45°"),"입력 (1, 0)에 A를 바로 곱하면 (2, 1)이에요. 마지막 자리와 비교해요.",[["현재",pair(f([1,0])),1]],plot([[f([1,0])]],[[ring(f),"acc"]],seq(12,j=>[f(unit(j*30)),"sun"])));
    },"실수 대칭 행렬은 직각인 축에서 배율만 적용할 수 있어요. 배율이 음수이면 그 축을 따라 방향도 뒤집어요."),
    stage("점 구름","긴 축으로 점들을 읽어요","타원 안에 예시 점을 찍었어요. 한 줄만 남긴다면 어느 방향에서 점들의 차이가 잘 보일까요?",0,t=>{
      const pts=seq(20,i=>rotated(45,[2.6*Math.cos(i*Math.PI/10),.55*Math.sin(i*Math.PI/5)]));
      const u=unit(t),shadows=pts.map(v=>dot(v,u));
      return view(slide("자 방향",t,0,180,5,"°"),"노란 그림자가 퍼진 폭을 비교해요. 다음 장에서는 데이터로 이런 축을 찾아요.",[["폭",fmt(Math.max(...shadows)-Math.min(...shadows)),1]],plot([],[[axis(u),"acc"],...pts.map((v,i)=>[[v,scale(u,shadows[i])],"mute"])],[...pts.map(v=>[v]),...shadows.map(a=>[scale(u,a),"sun"])]));
    })
  ]);
  return [diag,power,markov,ranking,symmetric];
})();
