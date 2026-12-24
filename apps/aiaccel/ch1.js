"use strict";

// 비트 스위치, 확대 눈금자, 행렬 타일
SIZE.aiaccel1Bits=[400,60,44];
ART.aiaccel1Bits=(w,d,h,o)=>{
  let s=cube(0,0,0,w,d,9,MAT.navy);
  const n=o.e+o.f+1,u=(w-12)/n;
  for(let i=0;i<n;i++){
    const x=6+i*u,b=o.bits?.[i],m=i===0?MAT.violet:i<=o.e?MAT.sun:MAT.acc;
    const top=b==="1"?h:h-10;
    s+=cube(x,5,9,u-2,d-10,top-9,m);
    if(b)s+=word(b,"T",x+u/2,d/2,top,24,"#172840");
  }
  return s;
};
SIZE.aiaccel1Scale=[360,60,28];
ART.aiaccel1Scale=(w,d,h,o)=>{
  let s=cube(0,0,0,w,d,10,MAT.steel)+onT(6,4,w-12,d-8,10,"#fffaf0");
  const at=t=>12+t*(w-24);
  for(let i=0;i<=o.count;i++){
    const x=at(i/o.count);
    s+=line([[x,d-6,11],[x,i%4?d*.66:d*.34,11]],"#344665",1.6);
  }
  if(o.mark!=null)s+=cyl(at(o.mark),15,11,7,14,MAT.sun);
  if(o.snap!=null)s+=cyl(at(o.snap),d-14,11,7,14,MAT.acc);
  return s;
};
SIZE.aiaccel1Tile=[146,146,14];
ART.aiaccel1Tile=(w,d,h,o)=>{
  let s=cube(0,0,0,w,d,6,MAT.navy);
  const u=(w-6)/o.cols,v=(d-6)/o.rows;
  for(let j=0;j<o.rows;j++)for(let i=0;i<o.cols;i++){
    const k=j*o.cols+i,lit=o.row===j||o.col===i||o.cell===k||k<o.fill;
    s+=cube(4+i*u,4+j*v,6,u-2,v-2,lit?8:4,lit?MAT[o.m||"sun"]:MAT.steel);
  }
  return s;
};

const [FLOATFMT,LOWPREC,TENSORCORE,MIXEDPREC,QUANTINT]=(()=>{
  const select=(S,key,label,opts)=>picks(label,key,opts,S[key]);
  const slide=(S,key,label,a,b,unit="",step=1)=>range(label,key,S[key],a,b,step,S[key]+unit,a+unit,b+unit);
  const showNum=x=>!Number.isFinite(x)?"넘침":x===0?"0":Math.abs(x)<.0001||Math.abs(x)>=1e7?x.toExponential(3):String(+x.toPrecision(10));
  const err=(a,b)=>showNum(Math.abs(a-b));
  // 가장 가까운 수로 반올림해요. 딱 중간이면 끝 비트가 0인 쪽을 골라요.
  const even=x=>x%1===.5?2*Math.round(x/2):Math.round(x);
  const maxVal=(e,f)=>(2-2**-f)*2**(2**(e-1)-1);
  function fp(x,e,f){
    if(!x)return 0;
    const u=2**(Math.max(2-2**(e-1),Math.floor(Math.log2(Math.abs(x))))-f);
    const v=even(Math.abs(x)/u)*u;
    return Math.sign(x)*(v>maxVal(e,f)?Infinity:v);
  }
  const half=x=>fp(x,5,10),bf=x=>fp(x,8,7);
  const formats=["FP32","FP16","BF16"],fields=[[8,23],[5,10],[8,7]];
  const bits=(e,f,str)=>part("aiaccel1Bits","bits",0,0,{e,f,bits:str,w:str?388:460});
  const scale=(id,cy,count,mark,snap,w=360)=>part("aiaccel1Scale",id,0,cy,{count,mark,snap,w});
  const tile=(id,cx,rows,cols,opt={})=>part("aiaccel1Tile",id,cx,0,{rows,cols,...opt});
  const view=(B,labels,W=[])=>({B,L:B.flatMap((b,i)=>labels[i]?[i%2?under(b,labels[i]):above(b,labels[i],{dy:-Math.min(b.w,b.d)/2-30})]:[]),W});
  function path(names,active=1,types=["drawers","chip","db"]){
    const B=names.map((t,i)=>part(types[i],"route"+i,(i-(names.length-1)/2)*212,0,{m:i===active?"sun":"acc",st:i===active?"busy":"ok"}));
    return view(B,names,B.slice(1).map((b,i)=>link(B[i],b,{flow:go2(1.6)})));
  }
  function compare(names,values,focus=0){
    const peak=Math.max(...values.map(Math.abs),1e-20);
    const B=chart(values.map(x=>Math.abs(x)/peak),{sp:160,w:78,d:68,unit:155,min:3,tone:i=>!values[i]?"steel":i===focus?"sun":"acc"});
    return {B,L:B.map((b,i)=>under(b,names[i])),V:[[-160,0,180],[160,0,0]]};
  }
  function lesson(id,title,sub,key,init,items,legend=SIM){
    const steps=items.map(([n,h,b,run,r])=>({
      n,h,k:"직접 해보기",b:"<p>"+b+"</p>",r,
      c:S=>{const [controls,result]=run(S);return ctl(controls)+"<p>"+result+"</p>";},
      scene:S=>run(S)[3]
    }));
    return {id,title,sub,key,legend,init:()=>({step:0,...init}),enter:()=>{},acts:{},
      goals:steps.map((s,i)=>[s.n,i]),steps,
      hud:S=>items[S.step][3](S)[2].map(([k,v],i)=>[k,String(v),i])};
  }

  const float=lesson("float-formats","부동소수 형식 비교","한정된 칸을 크기와 정밀도에 나눠 줘요.","부호 지수 가수 FP32 FP16 BF16 오차",
    {code:28,fmt:1,e:4,f:4,sample:0,test:0,count:8},[
    ["비트 채우기","스위치 여덟 개로 수를 만들어요","전등처럼 껐다 켜는 한 칸이 <b>비트</b>예요. 왼쪽부터 부호 1칸, 지수 3칸, 가수의 소수 부분 4칸이에요. 눌러서 −1.5를 만들어 보세요.",S=>{
      const str=S.code.toString(2).padStart(8,"0"),e=S.code>>4&7,f=S.code&15,sign=S.code>=128?-1:1;
      const v=sign*((e?1:0)+f/16)*2**(Math.max(1,e)-3);
      const buttons=[...str].map((b,i)=>`<button type="button" aria-label="${i+1}번째 비트 ${b}" data-set="bitMask" data-val="${128>>i}" aria-pressed="${b==="1"}" style="min-width:0;flex:1;padding:6px 2px">${b}</button>`).join("");
      return ['<div class="picks">'+buttons+'</div>',e===7?"지수 111은 특수 값에 남겨 뒀어요. 목표 지수는 011이에요.":`${sign<0?"−":"+"}(${e?1:0} + ${f}/16) × 2<sup>${Math.max(1,e)-3}</sup> = <b>${v}</b>. ${v===-1.5?"맞았어요!":"목표 비트는 1 011 1000이에요."}`,[["부호",str[0]],["지수",str.slice(1,4)],["가수 부분",str.slice(4)]],view([bits(3,4,str)],["부호 · 지수 · 가수 부분"])];
    },"연습용 형식이에요. 지수 000에서는 앞의 1을 빼고 지수 001과 같은 배율을 써요."],
    ["형식 비교","같은 16비트도 다르게 나눠요","소수점 위치를 옮겨 크기를 맞추는 방식이 <b>부동소수점</b>이에요. 노란 지수는 배율을, 파란 가수 부분은 그 안의 위치를 정해요.",S=>{
      const [e,f]=fields[S.fmt];
      return [select(S,"fmt","저장 형식",formats),`부호 1 + 지수 ${e} + 가수 부분 ${f} = <b>${1+e+f}비트</b>예요.`,[["지수",e],["가수 부분",f]],view([bits(e,f)],[formats[S.fmt]])];
    },"보통 크기의 수는 맨 앞의 1을 생략해요. FP16은 10칸을 저장해도 유효한 자릿수는 이진수로 11자리예요."],
    ...["지수 늘리기","가수 늘리기"].map((n,i)=>[n,i?"1과 2 사이를 더 잘게 나눠요":"여덟 칸으로 어디까지 갈까요?",i?"이번엔 가수 부분을 늘려 보세요. 아래 자는 1부터 2까지예요. 한 비트를 보탤 때마다 눈금 사이가 반으로 줄어요.":"부호를 빼고 8칸을 나눠 써요. 위 자는 나타낼 수 있는 가장 큰 수가 클수록 길어져요. 아래 자는 1부터 2까지 확대했어요.",S=>{
      const e=i?8-S.f:S.e,f=8-e,N=2**f,M=maxVal(e,f);
      return [slide(S,i?"f":"e",i?"가수 부분":"지수",2,6,"비트"),`지수 ${e}칸, 가수 부분 ${f}칸이에요. 1 다음 수는 <b>${1+1/N}</b>예요.`,[["최댓값",showNum(M)],["간격","1/"+N]],view([scale("reach",-88,2**e-2,null,null,120+Math.log2(M)*10),scale("zoom",88,N)],["최댓값 "+showNum(M),"1부터 2까지"])];
    },"위 자의 길이는 최댓값의 로그에 맞췄어요. 아래 자와 달리 위 눈금 하나는 지수 한 단계예요."]),
    ["저장 오차","똑같은 수도 다르게 남아요","원래 수와 저장값 사이의 거리가 <b>절대 오차</b>예요.",S=>{
      const x=[.1,1.003,1.5][S.sample],v=fields.map(a=>fp(x,...a));
      return [select(S,"sample","원래 수",["0.1","1.003","1.5"])+table(["형식","저장값","절대 오차"],v.map((y,i)=>[formats[i],showNum(y),err(x,y)])),"두 수의 차이가 작을수록 막대가 낮아요.",[["입력",x]],compare(formats,v.map(y=>x-y),2)];
    },"회색은 오차가 0일 때만 써요. 긴 소수는 반올림해 표시해요."],
    ["범위 판정","너무 크거나 작으면 어떻게 될까요?","FP16에 넣을 수를 골라 보세요. 너무 크면 무한대로 넘어가고, 0에 아주 가까우면 반올림해서 0이 돼요.",S=>{
      const x=[65504,70000,1e-8][S.test],v=half(x);
      return [select(S,"test","입력",["65,504","70,000","0.00000001"]),`FP16 결과는 <b>${showNum(v)}</b>예요. BF16에는 ${showNum(bf(x))}로 남아요.`,[["FP16",showNum(v)]],path([showNum(x),"FP16",showNum(v)],S.test?2:1)];
    },"FP16의 가장 작은 양수는 약 5.96×10⁻⁸이에요. 여기서는 아주 작은 수도 지원한다고 봐요."],
    ["저장 공간","비트 여덟 개가 한 바이트예요","숫자를 빈틈없이 붙여 담아요. 형식마다 비트 수를 8로 나누고 숫자 개수를 곱해 보세요.",S=>{
      const v=fields.map(([e,f])=>(1+e+f)/8*S.count);
      return [slide(S,"count","숫자",1,64,"개"),`FP32는 4 × ${S.count} = ${v[0]}바이트예요. FP16과 BF16은 각각 2 × ${S.count} = ${v[1]}바이트예요.`,[["절약",v[0]-v[1]+"B"]],compare(formats.map((t,i)=>t+" "+v[i]+"B"),v)];
    }]
  ]);

  float.changed=(S,key)=>{
    if(key==="bitMask")S.code^=S.bitMask;
    if(key==="e")S.f=8-S.e;
    if(key==="f")S.e=8-S.f;
  };

  const small=["FP32","FP16","FP8","INT8"],width=[4,2,1,1];
  const low=lesson("low-precision","더 작은 숫자 FP8과 INT8","같은 한 바이트에 어떤 수를 담을까요?","FP8 INT8 E4M3 E5M2 파라미터",
    {kind:1,speed:1,shape:0,base:1,billion:7,value:1,task:0},[
    ["반으로 접기","같은 서랍에 몇 개가 들어갈까요?","여행 가방에 얇은 옷을 더 많이 넣듯이, 숫자 하나를 작게 쓰면 같은 공간에 더 많이 담아요. 32바이트를 채워 보세요.",S=>{
      const b=width[S.kind],n=32/b;
      return [select(S,"kind","숫자 형식",small),`32 ÷ ${b} = <b>${n}개</b>가 들어가요.`,[["숫자 하나",8*b+"비트"]],view([part("drawers","case",0,0,{r:4,c:n/4,w:220,h:150,open:n-1})],[n+"칸"])];
    }],
    ["읽는 시간","읽을 양이 줄면 시간도 줄어요","숫자 10억 개를 한 번 읽어요. 초당 읽는 양인 <b>대역폭</b>이 같다면 바이트가 반일 때 읽는 시간도 반이에요.",S=>{
      const speed=[100,200,400][S.speed],t=width.map(b=>1000*b/speed);
      return [select(S,"speed","대역폭",["100 GB/s","200 GB/s","400 GB/s"]),`FP16은 2GB ÷ ${speed}GB/s = ${t[1]}ms예요. FP8은 ${t[2]}ms예요.`,[["FP32",t[0]+"ms"],["FP8",t[2]+"ms"]],compare(t.slice(0,3).map(v=>v+"ms"),t.slice(0,3),2)];
    },"예시 대역폭을 계속 낸다고 봤어요. 계산이나 변환에 걸리는 시간은 뺐어요."],
    ["FP8 두 모양","한 칸을 어디에 줄까요?","<b>FP8</b>은 부호까지 여덟 칸이에요. E는 지수, M은 가수의 소수 부분이에요. 1 근처의 간격과 가장 큰 수를 살펴보세요.",S=>{
      const e=4+S.shape,f=7-e,M=S.shape?maxVal(5,2):448;
      return [select(S,"shape","FP8 형식",["E4M3","E5M2"]),`1 다음은 ${1+2**-f}예요. 가장 큰 수는 ${num(M)}예요.`,[["지수",e],["가수 부분",f]],view([bits(e,f)],["1 + "+e+" + "+f])];
    },"여기서는 지수의 마지막 조합도 일부 숫자에 쓰는 E4M3과 무한대를 따로 두는 E5M2를 써요."],
    ["정수 눈금","큰 수 옆에서도 한 칸은 1이에요","부호 있는 정수 <b>INT8</b>은 −128부터 127까지 담아요. 위는 E4M3, 아래는 INT8이에요. 같은 길이의 구간을 옮겨 보세요.",S=>{
      const a=[1,8,32][S.base],u=a/8;
      return [select(S,"base","시작점",["1","8","32"]),`${a} 다음 눈금은 FP8에서 ${a+u}, INT8에서 ${a+1}이에요.`,[["FP8 간격",u],["INT8 간격",1]],view([scale("zoom",-88,8),scale("ints",88,a)],["FP8 · "+a+" ~ "+2*a,"INT8 · "+a+" ~ "+2*a])];
    }],
    ["모델 크기","숫자 개수에 바이트를 곱해요","모델이 배운 숫자를 <b>파라미터</b>라고 해요. 10억 바이트를 1GB로 놓고 가중치만 담을 공간을 구해 보세요.",S=>{
      const v=width.map(b=>b*S.billion);
      return [slide(S,"billion","파라미터",1,20,"0억 개"),`FP32는 ${v[0]}GB, FP16은 ${v[1]}GB예요. 8비트는 ${S.billion}0억 × 1바이트로 ${v[2]}GB예요.`,[["8비트",v[2]+"GB"]],compare(["FP32","FP16","8비트"].map((t,i)=>t+" "+v[i]+"GB"),v.slice(0,3))];
    },"llm 앱의 ‘작게 만들기’에서 줄인 가중치가 GPU 메모리에 얼마나 들어갈지 이렇게 계산해요."],
    ["잃은 자리","1 근처에서 사라지는 차이를 봐요","1과 2 사이에 수를 놓아요. 노란 핀은 입력이고 파란 핀은 저장값이에요. 어느 형식에서 두 핀이 더 가까울까요?",S=>{
      const x=1+S.value/100,a=fp(x,4,3),b=fp(x,5,2);
      return [slide(S,"value","1에 더할 백분의 일의 개수",0,100),`${x.toFixed(2)}를 E4M3에 담으면 ${a}, E5M2에 담으면 ${b}예요.`,[["E4M3 오차",err(x,a)],["E5M2 오차",err(x,b)]],view([scale("zoom",-88,8,x-1,a-1),scale("coarse",88,4,x-1,b-1)],["E4M3","E5M2"])];
    }],
    ["형식 고르기","꼭 남길 수부터 확인해요","스케일을 곱하지 않고 원래 값을 그대로 담아 봐요. 셋 중 어떤 형식에서 오차가 없을까요?",S=>{
      const x=[1.125,1024,127][S.task],ok=[x<=448&&fp(x,4,3)===x,fp(x,5,2)===x,Number.isInteger(x)&&x<=127],names=["E4M3","E5M2","INT8"];
      return [select(S,"task","남길 수",["1.125","1,024","127"]),`<b>${names[ok.indexOf(true)]}</b>에 정확히 들어가요. 범위 안에 있어도 눈금 사이면 달라져요.`,[["입력",x]],view(names.map((t,i)=>part("chip","choice"+i,180*(i-1),0,{text:t,fs:16,st:ok[i]?"ok":"off"})),names)];
    }]
  ]);

  const tensor=lesson("tensor-core","텐서 코어: 작은 행렬을 한 번에","한 칸에서 시작해 칩 전체의 연산 수를 세요.","타일 행렬 곱셈 누산 클럭 FLOPS SM",
    {mode:1,cell:5,size:2,k:16,pass:1,side:33,cores:256,clock:2,ops:128},[
    ["한 칸과 타일","도장 하나로 여러 칸을 찍어요","숫자를 줄과 칸에 맞춰 놓은 표가 <b>행렬</b>이에요. 곱셈 하나와 작은 행렬 묶음인 <b>타일</b> 전체를 비교해 보세요.",S=>{
      const n=S.mode?16:1;
      return [select(S,"mode","일의 단위",["곱셈 하나","텐서 코어"]),`곱셈 ${n}개를 표시했어요. 여기선 각 칸에 곱 하나만 넣었어요.`,[["강조한 칸",n]],view([part("chip","tc",-140,0,{text:S.mode?"TC":"×"}),tile("out",130,4,4,{fill:n})],["계산 장치","곱 "+n+"개"])];
    },"gpu 앱에서 본 SM 안에 텐서 코어가 있을 수 있어요. 실제로 한 명령을 처리하는 방식은 칩마다 달라요."],
    ["줄과 칸","가로줄과 세로줄을 짝지어요","결과 한 칸을 골라 보세요. 왼쪽 표의 가로줄과 가운데 표의 세로줄에서 같은 순서의 수끼리 곱해 더해요.",S=>{
      const r=S.cell>>2,c=S.cell%4;
      return [slide(S,"cell","결과 칸 번호",0,15),`${r+1}행과 ${c+1}열에서 네 쌍을 곱하면 오른쪽 한 칸을 채울 수 있어요.`,[["곱셈","4번"]],view([tile("A",-212,4,4,{row:r}),tile("B",0,4,4,{col:c}),tile("out",212,4,4,{cell:S.cell,m:"acc"})],["A · "+(r+1)+"행","B · "+(c+1)+"열","결과"])];
    }],
    ["곱셈 세기","결과 칸 수에 줄 길이를 곱해요","결과가 한 변 N인 정사각형이고 짝지을 줄 길이가 K라면 곱셈은 <b>N × N × K</b>번이에요.",S=>{
      const n=[4,8,16][S.size],v=n*n*S.k;
      return [select(S,"size","결과 한 변",["4","8","16"])+GAP+slide(S,"k","줄 길이 K",4,16,"",4),`${n} × ${n} × ${S.k} = <b>${num(v)}번</b> 곱해요.`,[["결과",n*n+"칸"],["곱셈",num(v)]],view([tile("A",-212,n,S.k,{row:0}),tile("B",0,S.k,n,{col:0}),tile("out",212,n,n,{fill:n*n,m:"acc"})],[n+"×"+S.k,S.k+"×"+n,n+"×"+n])];
    }],
    ["더하기 세기","기존 합에 곱을 더해요","곱을 구할 때마다 기존 값 C에 더하는 일을 <b>곱셈 누산</b>이라고 해요. 한 쌍을 연산 두 번으로 세요.",S=>{
      const n=[4,8,16][S.size],v=n*n*S.k;
      return [slide(S,"k","한 칸에 더할 곱",4,16,"개",4),`${n*n}칸에서 곱셈 ${num(v)}번과 덧셈 ${num(v)}번을 해요. 합쳐서 ${num(2*v)}번이에요.`,[["연산",num(2*v)]],path([num(v)+"번 곱하기","C에 더하기",num(2*v)+"회"],1,["chip","chip","db"])];
    },"기존 값 없이 곱 K개만 합치면 덧셈은 K−1번이면 돼요. 여기선 C에 더하는 방식으로 세요."],
    ["합 따라가기","작은 곱도 큰 합에 남겨요","FP16으로 읽은 0.5와 0.5를 곱해 1024에 거듭 더해요. 매번 합을 FP16 또는 FP32에 담아 보세요.",S=>{
      let a=1024,b=a;
      for(let i=0;i<S.pass;i++){a=half(a+.25);b=Math.fround(b+.25);}
      return [slide(S,"pass","더한 횟수",1,8,"번"),`FP16 합은 ${a}에 머물러요. FP32 합은 1024 + 0.25 × ${S.pass} = ${b}예요.`,[["남은 증가량",b-1024]],view([scale("sum",0,8,S.pass/8,0)],["1024 ~ 1026 · 노랑 FP32 / 파랑 FP16"])];
    }],
    ["끝 타일","모자란 칸도 타일로 올려 세요","출력 표를 16×16으로 잘라요. 끝에 한 칸만 남아도 타일 하나를 온전히 계산한다고 봐요. 노란 부분이 쓸 칸이에요.",S=>{
      const t=Math.ceil(S.side/16),n=t*16,a=S.side**2,u=100*a/n**2;
      return [slide(S,"side","출력 한 변",16,64,"칸"),`한 변은 ${n}칸으로 올려요. 타일은 ${t}×${t}개, 빈칸은 ${num(n*n-a)}개예요.`,[["채운 비율",num1(u)+"%"]],{B:[tile("out",0,t,t,{w:228,d:228}),part("bar","used",(S.side/n-1)*114,(S.side/n-1)*114,{w:228*S.side/n,d:228*S.side/n,h:4,z:15,m:"sun"})]}];
    },"타일 배수에 맞으면 끝에 빈칸이 없어요. 실제 커널은 가장자리만 따로 계산하기도 해요."],
    ["최대 속도","모든 코어가 쉬지 않고 일한다면?","초당 1조 번 계산하면 <b>1 TFLOPS</b>예요.",S=>{
      const op=S.ops,v=S.cores*S.clock*op/1000;
      const row=html=>`<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:4px;margin-top:6px">${html}</div>`;
      const controls=slide(S,"cores","텐서 코어",64,512,"개",64)
        +row(pickN("클럭 (GHz)","clock",[1,2,3],S.clock,""))
        +row(pickN("코어당 한 박자","ops",[64,128,256],op,"회"));
      return [controls,`${S.cores} × ${S.clock} × ${op} ÷ 1000 = <b>${v} TFLOPS</b>`,[["이론 최대",v+" TFLOPS"]],path([S.cores+"개",S.clock+" GHz",op+"회"],1,["chip","clock","chip"])];
    },"가상 칩의 최댓값이에요. 데이터를 기다리면 더 느려져요."]
  ],EX);

  const mixed=lesson("mixed-precision","섞어서 쓰는 정밀도","작은 변화를 놓치지 않으면서 저장 공간을 아껴요.","마스터 가중치 기울기 손실 스케일링 누산 옵티마이저",
    {stage:0,updates:4,exp:8,power:8,reps:100,trial:0,params:7,grad:0},[
    ["두 벌 쓰기","원본을 두고 사본으로 일해요","공책 원본은 보관하고 복사본에 문제를 풀듯, <b>혼합 정밀도</b>는 계산용과 보관용 숫자의 자릿수를 달리해요.",S=>{
      const names=["FP32 원본","FP16 계산","FP32 갱신"];
      return [select(S,"stage","과정 따라가기",names),["가중치 원본 1.0001을 FP32로 간직해요. 이걸 마스터 가중치라고 해요.","계산할 땐 FP16 사본을 써요. 1.0001은 1로 반올림돼요.","원본에서 0.0001을 빼면 약 1이에요. 다음 계산용 사본을 다시 만들어요."][S.stage],[["현재",names[S.stage]]],path(names,S.stage,["safe","chip","db"])];
    }],
    ["작은 수정","가중치를 조금씩 고쳐 봐요","1에 0.0001씩 더해요. 원본까지 FP16에 둔 경우와 FP32에 남긴 경우를 비교해 보세요. 막대는 늘어난 양이에요.",S=>{
      let a=1,b=1;
      for(let i=0;i<S.updates;i++){a=half(a+.0001);b=Math.fround(b+.0001);}
      return [slide(S,"updates","수정 횟수",1,20,"번"),`FP16 원본은 ${a}이에요. FP32 원본은 약 ${b.toFixed(4)}이고 계산용 사본은 ${half(b)}이에요.`,[["수정",S.updates+"번"]],compare(["FP16","FP32","사본"],[a-1,b-1,half(b)-1],1)];
    }],
    ["사라진 기울기","0에 가까운 신호를 찾아요","가중치를 어느 쪽으로 얼마나 바꿀지 알려 주는 수가 <b>기울기</b>예요. 10으로 나누는 횟수를 늘려 1을 점점 작게 만들어요.",S=>{
      const x=10**-S.exp,y=half(x);
      return [slide(S,"exp","10으로 나누는 횟수",5,10,"번"),`10<sup>−${S.exp}</sup>을 FP16에 담으면 ${showNum(y)}이에요. ${y?"아직 신호가 남아요.":"이 값으로는 수정할 방향을 잃어요."}`,[["판정",y?"남음":"사라짐"]],path([showNum(x),"FP16",showNum(y)],y?1:2)];
    }],
    ["키웠다 복원","0이 되기 전에 먼저 키워요","틀린 정도인 손실을 키워서 기울기도 같은 배수로 키워요. 이 <b>손실 스케일링</b> 뒤에는 FP32에서 배수를 다시 나눠요.",S=>{
      const k=2**S.power,x=10**-S.exp,y=half(x*k),v=Math.fround(y/k);
      return [slide(S,"power","2의 지수",0,16),`${showNum(x)} × ${num(k)}를 FP16에 담으면 ${showNum(y)}예요. 나눠서 복원하면 ${showNum(v)}예요.`,[["배수",num(k)],["오차",err(v,x)]],path(["× "+num(k),"FP16","÷ "+num(k)])];
    },"이미 0이 된 값을 키워도 살아나지 않아요. 너무 키우면 큰 기울기가 넘칠 수 있어 배수를 조절해요."],
    ["합의 오차","같은 수를 여러 번 더해요","0.1을 FP16에 담은 뒤 같은 값을 반복해 더해요. 매번 합을 저장할 때 생긴 차이가 얼마나 쌓이는지 살펴보세요.",S=>{
      let a=0,b=0;
      const x=half(.1),goal=x*S.reps;
      for(let i=0;i<S.reps;i++){a=half(a+x);b=Math.fround(b+x);}
      return [slide(S,"reps","덧셈",10,1000,"번",10),`저장한 수의 정확한 합은 ${showNum(goal)}예요. FP16 합은 ${showNum(a)}, FP32 합은 ${showNum(b)}예요.`,[["FP16 오차",err(a,goal)],["FP32 오차",err(b,goal)]],compare(["FP16 오차","FP32 오차"],[a-goal,b-goal])];
    }],
    ["안정성 판정","BF16이 편한 경우를 찾아요","지수가 8비트인 BF16은 FP16보다 넓은 범위를 다뤄요. 대신 1 근처의 간격은 더 넓어요. 세 입력을 번갈아 시험해 보세요.",S=>{
      const x=[1e-9,1e5,1.001][S.trial],a=half(x),b=bf(x);
      return [select(S,"trial","입력",["10⁻⁹","10만","1.001"]),S.trial===2?"FP16이 1과의 차이를 더 잘 남겨요.":"BF16은 배수를 조절하지 않아도 이 값을 0이나 무한대로 보내지 않아요.",[["FP16",showNum(a)],["BF16",showNum(b)]],view([bits(...fields[S.trial===2?1:2])],[S.trial===2?"FP16 · 가수 부분 10칸":"BF16 · 지수 8칸"])];
    }],
    ["학습 공간","원본과 기울기까지 합쳐요","가중치 사본 2B와 원본 4B를 둬요. 가중치를 고치는 <b>옵티마이저</b>가 FP32 기록 두 개를 더 쓴다고 봐요.",S=>{
      const g=2+2*S.grad,total=6+g+8;
      return [slide(S,"params","파라미터",1,12,"0억 개")+select(S,"grad","기울기",["FP16","FP32"]),`하나에 6 + ${g} + 8 = ${total}B예요. 합계는 <b>${S.params*total}GB</b>예요.`,[["파라미터당",total+"B"]],compare(["가중치","기울기","기록"].map((t,i)=>t+" "+[6,g,8][i]*S.params+"GB"),[6,g,8],1)];
    },"중간 계산값과 임시 공간은 뺐어요. 실제로 원본을 따로 두는지와 기록 개수는 학습 방법에 따라 달라요."]
  ]);

  // 부호가 대칭인 정수 범위에 맞춰요.
  function quant(x,M,N=127){
    const u=M/N,q=Math.sign(x)*Math.min(N,Math.round(Math.abs(x)/u));
    return {u,q,v:q*u};
  }
  const quantLesson=lesson("quantization","양자화로 줄이기","눈금을 나누고 반올림한 뒤 원래 값과 견줘요.","양자화 INT8 스케일 이상값 채널 블록 가중치 활성화",
    {limit:3,maximum:4,input:37,cap:4,outlier:32,group:0,scope:0,source:0},[
    ["정수 칸 만들기","자에 몇 칸을 새길까요?","자를 대고 가장 가까운 눈금 번호만 적듯이, 실수를 몇 가지 값으로 바꾸는 일을 <b>양자화</b>라고 해요. −1부터 1까지 나눠 봐요.",S=>{
      const n=S.limit,{q,v}=quant(.37,1,n);
      return [slide(S,"limit","0 오른쪽 구간",1,8,"개"),`0까지 눈금은 ${2*n+1}개예요. 노란 핀 0.37을 정수 ${q}로 적으면 파란 핀 ${showNum(v)}로 돌아와요.`,[["저장 정수",q]],view([scale("q",0,2*n,.685,(v+1)/2)],["−1        0        1"])];
    }],
    ["간격 계산","가장 큰 크기를 127로 나눠요","INT8에서 −127부터 127까지 대칭으로 써요. 절댓값 중 최댓값을 127로 나누면 눈금 한 칸의 크기인 <b>스케일</b>이 나와요.",S=>{
      const M=S.maximum,u=M/127;
      return [slide(S,"maximum","절댓값 최댓값",1,16),`${M} ÷ 127 ≈ ${u.toFixed(5)}예요. 정수 127에 이 간격을 곱하면 다시 ${M}이 돼요.`,[["스케일",showNum(u)]],view([scale("q",0,10,null,null,150+M*18)],["0부터 10칸 · "+showNum(10*u)])];
    },"여기서는 −128을 비워 둬요. 전부 0인 묶음은 나누지 않고 0으로 저장할 수 있어요."],
    ["반올림 오차","나누고 반올림한 뒤 곱해요","간격을 0.1로 정했어요. 입력을 간격으로 나눈 뒤 가까운 정수로 반올림해요. 딱 중간이면 0에서 먼 쪽으로 가요.",S=>{
      const x=S.input/100,q=Math.sign(x)*Math.round(Math.abs(S.input)/10),v=q/10;
      return [slide(S,"input","입력의 100배",-100,100),`${x} ÷ 0.1을 반올림하면 ${q}예요. ${q} × 0.1 = ${v}, 오차는 ${Math.abs(S.input-10*q)/100}예요.`,[["정수",q],["복원값",v]],view([scale("q",0,20,(x+1)/2,(v+1)/2)],["노랑 입력 · 파랑 복원값"])];
    }],
    ["범위 자르기","끝 눈금을 넘으면 멈춰요","입력 6을 정수로 바꿔요. 범위를 좁히면 눈금은 촘촘해져도 끝을 넘은 수는 끝값으로 잘려요.",S=>{
      const {q,v}=quant(6,S.cap);
      return [slide(S,"cap","양수 끝값",1,10),`정수 ${q}에서 ${showNum(v)}로 복원해요. ${S.cap<6?"범위를 벗어나 잘렸어요.":"범위 안이라 반올림 오차만 생길 수 있어요."}`,[["오차",err(6,v)]],compare(["입력","끝값","복원값"],[6,S.cap,v],2)];
    }],
    ["튀는 값","큰 수 하나가 간격을 벌려요","작은 수 0.2 옆에 유난히 큰 <b>이상값</b> 하나를 넣어요. 두 수가 한 자를 쓸 때 0.2가 언제 0이 되는지 찾아보세요.",S=>{
      const {u,q,v}=quant(.2,S.outlier);
      return [slide(S,"outlier","가장 큰 값",1,127),`간격은 약 ${u.toFixed(4)}예요. 0.2는 정수 ${q}가 되고 ${showNum(v)}로 돌아와요.`,[["정수",q],["오차",err(.2,v)]],view([scale("q",0,Math.ceil(1/u),.2/(Math.ceil(1/u)*u),q/Math.ceil(1/u))],["0 근처 확대"])];
    }],
    ["따로 나누기","묶음마다 다른 자를 써요","두 줄에 [0.2, 0.5, 2, 4]와 [1, 2, 3, 100]을 놓아요. 전체, 출력 한 줄인 <b>채널</b>, 두 칸짜리 블록으로 나눠 0.2를 비교해요.",S=>{
      const n=[8,4,2][S.group],M=[100,4,.5][S.group],{v}=quant(.2,M);
      return [select(S,"group","같은 자를 쓸 단위",["전체","채널","블록"]),`노란 묶음의 최댓값은 ${M}이에요. 0.2를 복원하면 ${showNum(v)}예요.`,[["스케일 수",8/n],["오차",err(.2,v)]],view([tile("group",0,2,4,{fill:n,w:280,d:140})],["첫 묶음 "+n+"칸"])];
    },"잘게 나누면 다른 묶음의 큰 값에 덜 흔들려요. 대신 묶음마다 간격을 저장하고 읽어야 해요."],
    ["대상 구분","계산 도중 생기는 수도 줄일까요?","배워 둔 수는 <b>가중치</b>, 입력에 따라 층에서 나오는 값은 <b>활성화</b>예요. 두 방식에서 어떤 값이 정수인지 골라 확인해요.",S=>{
      const int=!S.source||S.scope;
      return [select(S,"scope","양자화 대상",["가중치만","활성화도"])+GAP+select(S,"source","살펴볼 값",["배운 수","층의 출력"]),`이 방식에서 ${S.source?"활성화":"가중치"}는 <b>${int?"INT8":"FP16"}</b>으로 담아요.`,[["선택",int?"8비트":"16비트"]],path(["가중치 INT8","층 계산",S.scope?"출력 INT8":"출력 FP16"],S.source?2:0)];
    },"활성화는 입력마다 범위가 달라질 수 있어요. 대표 입력으로 간격을 정하거나 실행 중에 구하기도 해요."]
  ]);
  return [float,low,tensor,mixed,quantLesson];
})();
