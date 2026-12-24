"use strict";

// 얕은 뽑기 상자. 색이 한쪽에 몰리지 않게 자리를 섞어 둔다.
SIZE.infocode1Tray=[224,144,52];
ART.infocode1Tray=(w,d,h,o)=>{
  let s=cube(0,0,0,w,d,9,MAT.card)+cube(0,0,9,w,7,29,MAT.card)+cube(0,7,9,7,d-7,29,MAT.card);
  const cols=o.total===16?4:Math.ceil(o.total/2), rows=Math.ceil(o.total/cols);
  const dx=(w-16)/cols,dy=(d-16)/rows,r=Math.min(dx,dy)*.45;
  const dots=seq(o.total,i=>[i%cols,Math.floor(i/cols),(i*5+1)%o.total<o.gold]);
  for(const [i,j,g] of dots.sort(([a,b],[c,e])=>a*dx+b*dy-c*dx-e*dy)){
    const x=8+(i+.5)*dx,y=8+(j+.5)*dy,[u,v]=P(x,y,10+r),m=g?["#bd720e","#ffbf36","#fff1ab"]:["#2556ac","#5795ef","#d4efff"];
    const dot=(a,b,k,color,cls="")=>`<circle cx="${u+a*r}" cy="${v+b*r}" r="${k*r}" style="fill:${color}" class="${cls}"/>`;
    s+=disc(x,y,10,r*.94,"#ac865a",NOL)+dot(0,0,1,m[0])+dot(-.07,-.12,.84,m[1],"n")+dot(-.32,-.45,.24,m[2],"n");
  }
  return s+cube(0,d-7,9,w,7,13,MAT.card)+cube(w-7,7,9,7,d-14,13,MAT.card)+onF(w*.38,5,w*.24,9,d,"#765335");
};

const [SURPRISE,BITS_,ENTROPY,TWENTYQ,REDUND,LIMIT]=(()=>{
  const info=p=>-Math.log2(p), sum=a=>a.reduce((s,x)=>s+x,0),
    H=a=>sum(a.map(p=>p?p*info(p):0)), binary=p=>H([p,1-p]),
    fmt=x=>String(+x.toFixed(Number.isInteger(x*32)?5:3)), bits=x=>fmt(x)+"비트",
    freq=t=>[...new Set(t)].map(c=>[...t].filter(x=>x===c).length/t.length);
  const pick=(S,k,label,opts)=>picks(label,k,opts,S[k]);
  const slide=(S,k,label,a,b,out)=>range(label,k,S[k],a,b,1,out,String(a),String(b));
  const view=(scene,label,value,control,answer)=>({scene,hud:[[label,value,1]],html:control?ctl(control)+`<p>${answer}</p>`:""});
  function lesson(id,title,sub,key,defaults,defs,acts={}){
    const steps=defs.map(([n,h,b,render,r,concept])=>({
      n,h,b:"<p>"+b+"</p>",r,k:concept?"개념":"직접 해보기",
      scene:S=>render(S).scene,c:concept?undefined:S=>render(S).html
    }));
    return {id,title,sub,key,legend:SIM,init:()=>({step:0,...defaults}),acts,
      goals:[0,2,4,6].map(i=>[steps[i].h,i]),steps,hud:S=>defs[S.step][3](S).hud};
  }
  const screen=(text,cx,cy=0,id="screen")=>part("monitor",id,cx,cy,{text,w:Math.max(156,text.length*25+32),h:130,fs:24});
  function pair(a,b,la,lb){
    return {B:[a,b],L:[under(a,la),above(b,lb,{dy:-50})],W:[link(a,b,{flow:go2()})]};
  }
  const display=(a,b,la,lb)=>pair(screen(a,-165),screen(b,165,0,"out"),la,lb);
  function tray(gold,total,value,name="놀라움",scale=58){
    const a=part("infocode1Tray","box",-140,30,{gold,total,d:total===16?208:144}),
      b=part("bar","meter",145,-45,{h:Math.max(2,value*scale),m:"sun",grow:1});
    return {B:[a,...(value?[b]:[part("pad","zero",145,-45,{w:70,d:60,h:2})])],
      L:[under(a,`노랑 ${gold}/${total}`),above(b,bits(value),{dy:-48}),under(b,name)],V:[[145,-45,scale*(scale>100?1:4)]]};
  }
  function compare(names,values,unit="비트",scale=55,focus=0,colors){
    const B=values.map((v,i)=>part("bar","g"+i,(i-(values.length-1)/2)*170,0,{m:colors?.[i]??(i===focus?"sun":"acc"),w:colors&&i===focus?100:70,h:Math.max(2,v*scale),grow:1}));
    return {B,L:B.map((b,i)=>(i%2?under:above)(b,names[i]+" "+fmt(values[i])+unit,i%2?{}:{dy:-48}))};
  }
  function strip(t,caption,mark=i=>t[i]==="1"){
    const B=row([...t].map((c,i)=>({t:c,tone:mark(i)?"sun":"",w:48})),{gap:8});
    return {B,L:[{id:"cap",x:0,y:0,z:46,dy:-50,text:caption}]};
  }
  const surprise=lesson("surprise","놀라움이 정보예요","뜻밖의 소식은 얼마나 많은 걸 알려 줄까요?","확률 자기정보량 로그 독립",{count:3,guess:-1,den:1,side:0,toss:2,item:0},[
    ["아침 뉴스","어느 소식에 눈이 번쩍 뜨일까요?","‘해가 떴어요’와 ‘오늘 여기서 일식이 보여요’를 들어 보세요. 미리 알기 어려웠던 소식일수록 듣고 나서 새로 아는 게 많아요. 이 차이를 <b>정보량</b>으로 재요.",
      ()=>view({B:[screen("해가 떴어요",-150),screen("일식이에요",150,0,"out")]},"더 뜻밖인 소식","일식"),"일식을 달력에서 미리 봤다면 덜 놀라겠죠? 소식을 듣기 전에 아는 것도 중요해요.",true],
    ["공 뽑기","노란 공을 줄여 보세요","눈을 감고 공 하나를 뽑아요. 어느 공이나 뽑힐 기회는 같아요. 노란 공이 나왔다는 소식의 <b>놀라움</b>을 막대로 그렸어요.",
      S=>view(tray(S.count,8,info(S.count/8)),"노란 공 확률",S.count+"/8",slide(S,"count","노란 공 수",1,8,S.count+"개"),S.count===8?"노란 공만 있어서 뽑기 전부터 답을 알아요.":"노란 공이 적을수록 같은 소식에도 막대가 높아져요.")],
    ["내 예상","어떤 색을 뽑으면 가장 놀랄까요?","공 8개에 노랑 4개, 파랑 3개, 초록 1개가 있어요. 가장 뜻밖인 색을 골라 보세요.",
      S=>{const names=["노랑","파랑","초록"],n=[4,3,1];
        return view(compare(names,n,"개",42,S.guess,["sun","acc","green"]),"전체","8개",pick(S,"guess","내가 고른 색",names),S.guess<0?"막대는 색마다 든 공의 수예요.":(S.guess===2?"맞아요! ":"더 드문 색이 있어요. ")+`고른 색은 8개 중 ${n[S.guess]}개예요.`);}],
    ["숫자로","확률이 반이 되면 1비트씩 늘어요","1에서 몇 번 반으로 나누면 확률 p가 될까요? 이 횟수가 <b>−log₂ p</b>예요. 단위는 비트예요.",
      S=>{const d=2**(S.den+1),v=info(1/d);return view(tray(8/d,8,v),"놀라움",bits(v),pick(S,"den","노란 공 확률",["1/2","1/4","1/8"]),`−log₂(1/${d}) = ${v}. 반으로 ${v}번 나눴어요.`);}],
    ["동전","앞면도 뒷면도 1비트예요","공평한 동전을 던졌어요. 어느 쪽이 나와도 확률은 반이에요. 결과를 한 자리로 적어 볼까요?",
      S=>view(pair(part("chip","coin",-145,0,{text:S.side?"뒤":"앞",m:"sun"}),screen(String(S.side),145),"동전","기록"),"정보량",bits(info(.5)),pick(S,"side","나온 면",["앞면","뒷면"]),`${S.side?"뒷면은 1로":"앞면은 0으로"} 적어요. 어느 쪽이 나와도 한 번의 선택이 끝나요.`)],
    ["따로따로","확률은 곱하고 놀라움은 더해요","동전을 다시 던질 때 앞선 결과가 다음 확률에 영향을 주지 않아요. 이를 <b>독립</b>이라고 해요. 줄곧 앞면이 나올 확률을 구해 봐요.",
      S=>{const n=S.toss;return view(strip("앞".repeat(n),"한 번에 1비트",()=>true),"정보량",bits(info(.5**n)),slide(S,"toss","던지는 횟수",2,6,n+"번"),`1/2을 ${n}번 곱한 확률은 1/${2**n}. 놀라움은 1비트씩 더해 ${n}비트예요.`);}],
    ["주사위와 카드","비트가 소수로도 나와요","공평한 주사위에서 6이 나오거나, 잘 섞은 카드 52장에서 하트 에이스를 뽑았어요. 미리 정한 하나가 나올 확률을 비교해요.",
      S=>{const d=[6,52][S.item];return view(compare(["주사위","카드"],[6,52].map(n=>info(1/n)),"비트",35,S.item),"확률","1/"+d,pick(S,"item","한 가지 결과",["눈 6","하트 A"]),`−log₂(1/${d})는 약 ${bits(info(1/d))}예요. 한 번 적을 때 쓸 자리 수와는 달라요.`);}]
  ]);

  const bitLesson=lesson("bits-info","비트로 세기","스위치 몇 개로 이름표를 만들 수 있을까요?","이진수 고정 길이 바이트",{on:1,n:3,ans:-1,palette:0,letter:1,size:5,bytes:2},[
    ["스위치","두 답에 한 자리면 돼요","전등 스위치처럼 꺼짐과 켜짐 중 하나를 골라요. 예와 아니오를 담을 수 있는 한 자리가 <b>비트</b>예요.",
      S=>view(pair(part("chip","switch",-135,0,{st:S.on?"ok":"off",icon:"bolt"}),screen(String(S.on),135),S.on?"켜짐":"꺼짐","기록"),"자리 수","1비트",pick(S,"on","불이 켜졌나요?",["아니오","예"]),`${S.on?"예는 1":"아니오는 0"}로 약속했어요. 두 답이 반반이면 정보량도 1비트예요.`)],
    ["두 배씩","한 칸 늘리면 몇 가지일까요?","기존 줄마다 끝에 0을 붙이거나 1을 붙여요. 한 칸마다 두 배가 되니 n칸이면 <b>2ⁿ가지</b>예요.",
      S=>view(strip("1".repeat(S.n),"마지막 번호"),"가짓수",2**S.n+"가지",slide(S,"n","비트 수",1,8,S.n+"칸"),`2의 ${S.n}제곱은 ${2**S.n}예요. 0부터 ${2**S.n-1}까지 번호를 붙여요.`)],
    ["자리 맞히기","사물함 10개에 번호를 붙여요","번호 길이를 같게 맞춰요. 겹치지 않게 붙일 수 있는 가장 짧은 길이를 찾아보세요.",
      S=>view(compare(["사물함","번호"],[10,S.ans<0?0:2**(S.ans+3)],"개",6,1),"필요한 번호","10개",pick(S,"ans","몇 비트일까요?",["3비트","4비트","5비트"]),S.ans<0?"길이를 고르면 쓸 수 있는 번호가 나타나요.":`${2**(S.ans+3)}가지예요. ${["두 개가 모자라요.","맞아요! 한 칸 적으면 부족해요.","더 짧게도 돼요."][S.ans]}`)],
    ["글자와 색","대문자 26개는 5비트에 들어가요","영어 대문자나 물감 색에 번호를 붙여요. 가짓수를 처음으로 다 담는 칸 수를 찾아봐요.",
      S=>{const n=[26,8,17,256][S.palette],k=Math.ceil(Math.log2(n));return view(display(n+"가지",k+"비트","구별할 수","최소 길이"),"번호 공간",2**k+"개",pick(S,"palette","번호 붙이기",["대문자","8색","17색","256색"]),`${k-1}비트로는 ${2**(k-1)}가지뿐이에요. ${k}비트면 ${2**k}가지라 충분해요.`);}],
    ["같은 길이","앞에 붙은 0도 한 자리예요","A부터 Z까지 0부터 차례로 붙여요. 글자마다 똑같이 다섯 자리로 쓰는 약속을 <b>고정 길이 부호</b>라고 해요.",
      S=>{const n=[0,1,12,25][S.letter],t=n.toString(2).padStart(5,"0");return view(strip(t,String.fromCharCode(65+n)+" · "+n),"부호",t,pick(S,"letter","대문자",["A","B","M","Z"]),"앞을 0으로 채우면 이어 쓴 줄도 다섯 칸씩 끊어 읽을 수 있어요.");}],
    ["빈 번호","남는 번호도 세어 봐요","세 자리 번호는 여덟 개까지 만들 수 있어요. 색 수가 줄면 어떤 번호가 남을까요?",
      S=>view(strip("●".repeat(S.size)+"○".repeat(8-S.size),"채운 번호와 빈 번호",i=>i<S.size),"빈 번호",8-S.size+"개",slide(S,"size","색 수",5,8,S.size+"색"),`8 − ${S.size} = ${8-S.size}. ${S.size===8?"빈 번호가 없어요.":"빈 번호가 있어도 두 자리로 줄이면 네 색밖에 못 담아요."}`)],
    ["여덟 칸씩","8비트를 한 바이트로 묶어요","달걀을 한 판씩 세듯 비트도 묶어서 세요. <b>1바이트(B)</b>는 8비트예요.",
      S=>view({B:seq(S.bytes,i=>part("chip","byte"+i,(i-(S.bytes-1)/2)*130,0,{text:"8",m:i%2?"teal":"sun"}))},"전체",bits(S.bytes*8),slide(S,"bytes","바이트 수",1,5,S.bytes+" B"),`8 × ${S.bytes} = ${S.bytes*8}. 칩 하나가 여덟 칸을 나타내요.`),"소리를 숫자로 바꾸고 주파수로 나누는 과정은 signal 앱에서 만나요."]
  ]);
  const words=["바나나","가나다라","가가가가","ABRACADABRA"];
  const entropy=lesson("entropy","평균 놀라움(엔트로피)","뽑기 전에 한 번의 가치를 재 봐요.","엔트로피 평균 확률 분포 빈도",{mix:3,half:0,rare:1,word:0,bias:2,model:1},[
    ["평균 내기","자주 나오는 만큼 더해요","노랑 2개와 파랑 6개를 하나씩 꺼내 처음의 확률로 점수를 매겨요. 노랑은 2비트, 파랑은 약 0.415비트예요. 여덟 점수의 평균이 <b>엔트로피</b>예요.",
      ()=>view(tray(2,8,binary(.25),"평균",180),"한 번에 약",bits(binary(.25))),"색마다 확률과 놀라움을 곱한 뒤 더해요. 같은 색의 점수를 한꺼번에 더하는 셈이에요.",true],
    ["두 몫","평균을 직접 계산해 봐요","확률 p에 놀라움 −log₂ p를 곱해요. 색마다 나온 몫을 더하면 <b>H = −Σ p log₂ p</b>예요. Σ는 더하라는 뜻이에요.",
      S=>{const p=S.mix/8,q=1-p;return view(tray(S.mix,8,binary(p),"평균",180),"엔트로피",bits(binary(p)),slide(S,"mix","노란 공",1,7,S.mix+"/8"),`노랑 몫 ${fmt(p*info(p))}, 파랑 몫 ${fmt(q*info(q))}예요. 반올림 전 값을 더하면 약 ${bits(binary(p))}예요.`);}],
    ["반반","두 색일 때 꼭대기를 찾아요","노랑과 파랑을 바꿔도 평균은 같을까요? 어느 쪽을 골라도 맞힐 가능성이 반인 곳을 찾아보세요.",
      S=>{const n=[2,4,6][S.half];return view(compare(["2개","4개","6개"],[.25,.5,.75].map(binary),"비트",175,S.half),"선택한 평균",bits(binary(n/8)),pick(S,"half","8개 중 노랑",["2개","4개","6개"]),n===4?"반반일 때 두 색의 엔트로피가 가장 커요.":"2개와 6개는 두 색의 역할만 바뀌어요.");}],
    ["한쪽으로","드문 색은 놀라워도 평균은 작아요","파란 공을 하나씩 노란 공으로 바꿔 보세요. 아주 드문 결과는 평균에 얼마나 영향을 줄까요?",
      S=>view(tray(16-S.rare,16,binary(S.rare/16),"평균",180),"평균",bits(binary(S.rare/16)),slide(S,"rare","파란 공 수",0,4,S.rare+"개"),S.rare?`파랑이 나오면 약 ${bits(info(S.rare/16))}지만 그럴 기회는 ${S.rare}/16뿐이에요.`:"노랑만 나와요. 확률 0인 파랑은 합에서 빼고 평균은 0이에요.")],
    ["낱말 속에서","글자를 공처럼 뽑아 봐요","낱말에서 한 자리를 같은 확률로 뽑아요. 각 글자가 나온 횟수인 <b>빈도</b>를 전체 길이로 나누면 그 글자의 확률이에요.",
      S=>{const t=words[S.word],a=freq(t);return view(strip(t,"첫 글자와 같은 자리",i=>t[i]===t[0]),"글자당 평균",bits(H(a)),pick(S,"word","낱말",words),[...new Set(t)].map((c,i)=>c+" "+Math.round(a[i]*t.length)+"번").join(", ")+`. 평균은 약 ${bits(H(a))}예요.`);}],
    ["가짜 동전","앞면만 잘 나오는 동전이라면요?","동전의 앞면 확률을 바꿔 보세요. 매번 더 잘 나오는 면을 말하면 얼마나 자주 맞힐까요?",
      S=>{const p=[.5,.75,.875,1][S.bias];return view(display((100*p)+"%",bits(binary(p)),"앞면 확률","평균 정보량"),"앞면만 찍으면",100*p+"%",pick(S,"bias","앞면 확률",["1/2","3/4","7/8","1"]),p===1?"앞면이 확실해 던져도 새 정보가 없어요.":"예측이 잘 맞을수록 결과를 듣고 새로 알게 되는 양이 작아요.");}],
    ["질문의 한계","평균 몇 번은 물어야 할까요?","두 색 중 무엇인지 꼭 맞혀야 해요. 예·아니오로 물을 때 <b>평균 질문 수의 하한</b>은 엔트로피예요. 하한은 그보다 작아질 수 없다는 뜻이에요.",
      S=>{const p=S.model ? .875:.5;return view(compare(["H","질문"],[binary(p),1],"",165,S.model),"한 번 뽑으면","질문 1번",pick(S,"model","노랑 확률",["1/2","7/8"]),S.model?"평균 정보량은 약 0.544비트지만 한 공의 색을 알아내려면 한 번은 물어야 해요.":"반반이면 1비트예요. 한 번 물으면 바로 한계에 닿아요.");}]
  ]);

  // 가, 나, 다, 라의 확률은 각각 4/8, 2/8, 1/8, 1/8.
  const codes=[["0","10","110","111"],["00","01","10","11"],["111","110","10","0"]];
  const avg=(code,weights=[4,2,1,1])=>sum(code.map((t,i)=>t.length*weights[i]))/sum(weights);
  const letters=["가","나","다","라"];
  function tree(i){
    const B=[],W=[],path=codes[0][i];
    for(let j=0;j<3;j++){
      const a=part("chip","q"+j,-240+j*180,-j*65+45,{w:76,d:76,text:letters[j]+"?",m:path.length>j?"sun":"steel"});
      const b=screen(letters[j]+" "+codes[0][j],a.x+38,a.y+38+155,"leaf"+j);
      Object.assign(b,{w:108,x:a.x+38-54,h:84,fs:18});
      if(j) W.push(link(B[B.length-2],a,{flow:path.startsWith("1".repeat(j))?go2():null}));
      B.push(a,b);W.push(link(a,b,{flow:i===j?go2():null}));
    }
    const end=part("chip","last",300,-85,{text:"라 111",fs:16,m:i===3?"sun":"steel"});
    W.push(link(B[4],end,{flow:i===3?go2():null}));
    return {B:[...B,end],W};
  }
  const middle=S=>Math.floor((S.lo+S.hi)/2);
  const twenty=lesson("twenty-q","스무고개로 이해하기","질문을 잘 고르면 답이 빨리 보여요.","이진 탐색 평균 질문 수 결정 나무",{lo:1,hi:32,turn:0,cut:4,first:0,order:1,leaf:2,power:20,code:1},[
    ["반 가르기","어디서 나눠야 유리할까요?","같은 확률로 뽑은 번호 1~8을 찾아요. ‘몇 번 이하인가요?’라고 물을 때 어느 답이 와도 적게 남기고 싶어요.",
      S=>view(compare(["예","아니오"],[S.cut,8-S.cut],"개",26),"많이 남아도",Math.max(S.cut,8-S.cut)+"개",slide(S,"cut","몇 번 이하인가요?",1,7,S.cut+"번"),S.cut===4?"어느 쪽도 네 개예요. 한 번에 절반을 지웠어요.":"큰 쪽이 네 개를 넘어요. 경계를 가운데로 옮겨 보세요.")],
    ["마음속 번호","1부터 32 중 하나를 생각해요","번호를 마음속에 정하고 질문에 답하세요. 남은 후보는 노란 칩이에요.",
      S=>{const n=S.hi-S.lo+1,B=seq(32,i=>part("chip","num"+i,(i%8-3.5)*76,(Math.floor(i/8)-1.5)*82,{w:68,d:68,h:21,text:String(i+1),fs:23,m:i+1>=S.lo&&i+1<=S.hi?"sun":"steel"}));
        return view({B},"남은 후보",n+"개",(n>1?`<div class="lb">${middle(S)} 이하인가요?</div>`+act("yes","예")+act("no","아니오",1):"")+act("restart","다시",1),n===1?`${S.turn}번 만에 찾았어요. 떠올린 번호는 <b>${S.lo}번</b>이죠?`:`${S.turn}번 물었어요. 지금은 ${S.lo}번부터 ${S.hi}번까지 남았어요.`);}],
    ["확률로 반","개수가 달라도 반반이 돼요","공 8개에 가 4개, 나 2개, 다와 라가 하나씩 적혀 있어요. 첫 질문의 두 답이 반반이 되게 해 보세요.",
      S=>{const n=[6,4,1][S.first];return view(tray(n,8,binary(n/8),"첫 답",180),"예일 확률",n+"/8",pick(S,"first","노랑은 ‘예’인 공",["가 또는 나?","가?","라?"]),n===4?"가 하나가 나머지 세 글자만큼 자주 나와요.":"글자 종류보다 공이 몇 개인지 세어 보세요.");}],
    ["평균 횟수","자주 나오는 답을 먼저 찾아요","가, 나, 다, 라가 4, 2, 1, 1번씩 나와요. 하나씩 물을 땐 셋이 아니면 마지막 답은 저절로 알아요.",
      S=>{const c=codes[S.order],v=avg(c);return view(compare(letters,c.map(t=>t.length),"번",60),"평균",v+"번",pick(S,"order","질문 순서",["가→나→다","둘씩 나누기","라→다→나"]),`가, 나, 다, 라 순으로 ${c.map(t=>t.length).join(", ")}번씩 물어요. 공 8개에 걸쳐 총 ${v*8}번이라 평균 ${v}번이에요.`);}],
    ["질문 나무","답을 따라 길이 갈라져요","‘가인가요?’부터 시작해요. 예(0)면 아래 화면에서 멈춰요. 아니오(1)면 옆 칩으로 가서 나, 다 순으로 물어요. 이런 갈림길이 <b>질문 나무</b>예요.",
      S=>view(tree(S.leaf),"질문 수",codes[0][S.leaf].length+"번",pick(S,"leaf","찾을 글자",letters),codes[0][S.leaf].split("").map(c=>c==="0"?"예":"아니오").join(" → ")+`. 이제 ${letters[S.leaf]} 하나만 남아요.`)],
    ["스무 번","스무 번으로 백만 개를 가려요","질문을 하나 더 할 때마다 답의 길이 두 갈래로 갈라져요. 매번 반으로 나눌 수 있다면 몇 개까지 구별할까요?",
      S=>view(display(S.power+"번",num(2**S.power),"질문 수","최대 후보 수"),"최대",num(2**S.power)+"개",slide(S,"power","질문 수",1,20,S.power+"번"),`2를 ${S.power}번 곱하면 ${num(2**S.power)}이에요. ${S.power===20?"백만 개를 넘었어요!":"한 번 더 물으면 두 배예요."}`)],
    ["길을 적기","질문에 답한 순서가 부호예요","가부터 하나씩 묻던 나무로 돌아가요. 예는 0, 아니오는 1로 적어 보세요. 답을 다시 따라가면 같은 글자를 찾아요.",
      S=>view(strip(codes[0][S.code],letters[S.code]+"까지 가는 길"),"부호",codes[0][S.code],pick(S,"code","글자",letters),`${codes[0][S.code].length}번 답해서 ${bits(codes[0][S.code].length)}를 써요. 평균 질문 수가 곧 평균 부호 길이예요.`)]
  ],{yes:S=>{if(S.lo<S.hi){S.hi=middle(S);S.turn++;}},no:S=>{if(S.lo<S.hi){S.lo=middle(S)+1;S.turn++;}},restart:S=>Object.assign(S,{lo:1,hi:32,turn:0})});
  function period(t){
    for(let k=1;k<=t.length;k++)if(t.length%k===0&&t.slice(0,k).repeat(t.length/k)===t)return k;
  }
  const samples=["가가가가가가가가","가나가나가나가나","가나다라가나다라","가나나가나가가나"];
  function noise(seed){const rand=rng(seed);return seq(8,()=>rand()<.5?"0":"1").join("");}
  const redund=lesson("redundancy","군더더기 찾기","다음 글자를 미리 알면 무엇을 아낄까요?","중복성 규칙 반복 문맥 예측 오류",{syll:0,next:-1,rep:1,seed:1,line:0,flip:1,extra:0},[
    ["글자의 빈도","자주 보이는 글자를 찾아요","말버릇처럼 글에도 자주 나오는 글자가 있어요. ‘바나나 하나’에서 빈칸을 빼고 한 자리를 뽑아요. 어떤 글자를 찍는 게 좋을까요?",
      S=>{const a=["바","나","하"],t="바나나하나",v=a.map(c=>t.split(c).length-1);return view(compare(a,v,"번",60,S.syll),"맞힐 확률",v[S.syll]+"/5",pick(S,"syll","내 예상",a),"이 짧은 글에서는 ‘나’가 다섯 자리 중 세 자리를 차지해요.");}],
    ["다음 글자","앞을 보고 빈칸을 맞혀요","과일 가게 간판에 ‘바나□’라고 적혀 있어요. 앞 두 글자를 단서로 마지막을 골라 보세요.",
      S=>{const c=["무","나","비"][S.next];return view(strip("바나"+(c||"□"),"과일 이름",i=>i===2),"단서","바나",pick(S,"next","마지막 글자",["무","나","비"]),!c?"혼자서는 막막한 빈칸도 앞말을 보면 짐작할 수 있어요.":c==="나"?"맞아요. 앞뒤 말이 주는 단서를 문맥이라고 해요.":"‘바나"+c+"’ 말고 노란 과일을 떠올려 보세요.");}],
    ["되풀이","어디까지 알면 줄이 보일까요?","같은 토막을 이어서 여덟 글자를 만들어요. 규칙 덕분에 생략할 수 있는 부분을 <b>군더더기</b>라고 해요.",
      S=>{const t=samples[S.rep],k=period(t);return view(strip(t,"첫 토막",i=>i<k),"반복",8/k+"번",pick(S,"rep","되풀이할 토막",["가","가나","가나다라"]),`‘${t.slice(0,k)}’만 알고 길이가 8인 걸 알면 뒤의 ${8-k}글자를 채울 수 있어요.`);}],
    ["잡음","우연히 같은 수가 이어져요","공평한 동전을 매번 따로 던져 여덟 칸을 채워요. 앞에 1이 줄지어도 다음 칸은 어떨까요?",
      S=>view(strip(noise(S.seed),"매번 새로 던진 결과"),"다음도 1일 확률","1/2",act("again","여덟 번 다시 던지기"),"한 줄에 우연히 규칙이 보여도 다음 결과는 반반이에요. 이런 줄은 원래대로 되돌리면서 평균 길이를 줄일 수 없어요.")],
    ["두 줄 비교","글자 수와 빈도가 같아도 달라요","가와 나가 네 번씩 나오는 두 줄이에요. 첫 토막을 그대로 반복해 줄 전체를 만들 때 토막 길이를 비교해요.",
      S=>{const t=samples[S.line?3:1],k=period(t);return view(strip(t,"가장 짧은 토막",i=>i<k),"토막 길이",k+"글자",pick(S,"line","여덟 글자",["가나가나가나가나","가나나가나가가나"]),`한 자리의 엔트로피는 ${bits(H(freq(t)))}예요. ${k===8?"이 줄은 통째로 써야 해요.":"이 줄은 두 글자만 네 번 되풀이해요."}`);}],
    ["여분의 힌트","같은 말을 세 번 보내 볼까요?","1을 세 번 적어 보내기로 했어요. 도중에 몇 칸이 뒤집혀도 더 많은 쪽을 고르면 원래 값을 찾을까요?",
      S=>view(strip("0".repeat(S.flip)+"1".repeat(3-S.flip),"받은 세 칸"),"많은 쪽",S.flip<2?"1":"0",slide(S,"flip","뒤집힌 칸",0,3,S.flip+"칸"),S.flip<2?"1이 더 많아 원래 값과 같아요.":"0이 더 많아서 틀린 값을 고르게 돼요.")],
    ["남길까 뺄까","보관과 전송은 목표가 달라요","네 자리 기록을 작은 공간에 보관하거나, 칸이 뒤집힐 수 있는 길로 보내요. 목적에 따라 여분을 얼마나 남길까요?",
      S=>view(display("1010",S.extra?"3벌":"1벌","원본","기록"),"쓴 길이",bits(S.extra?12:4),pick(S,"extra","목적",["공간 아끼기","오류에 대비"]),S.extra?"각 자리를 세 번씩 써요. 한 묶음에 한 칸씩 틀려도 고칠 수 있어요.":"한 벌만 써요. 한 칸이 뒤집혀도 이 기록만으로는 알아채기 어려워요."),"압축으로 예측 가능한 부분을 덜어 낸 뒤, 오류를 고칠 여분을 붙이기도 해요. 3장에서 살펴봐요."]
  ],{again:S=>{const old=noise(S.seed);do{S.seed++;}while(noise(S.seed)===old);}});

  const bound=H([.5,.25,.125,.125]),pairCode=["0","10","110","111"];
  function block(p){return avg(pairCode,[p*p,p*(1-p),(1-p)*p,(1-p)**2])/2;}
  const limit=lesson("limit","줄일 수 있는 끝","원래대로 복원하려면 얼마나 남겨야 할까요?","섀넌 하한 평균 부호 길이 무손실 압축",{choice:1,rate:0,group:1,fair:2,pass:0},[
    ["바닥선","평균 길이에는 바닥이 있어요","가, 나, 다, 라를 1/2, 1/4, 1/8, 1/8 확률로 매번 따로 뽑아요. 이어 써도 원래대로 읽히는 <b>무손실 부호</b>의 글자당 평균 길이는 엔트로피 이상이에요.",
      ()=>view(compare(["한계","두 칸씩"],[bound,2],"비트",85),"한계",bits(bound)),"어떤 글자 하나는 아주 짧아도 돼요. 길이를 따질 때는 긴 글자까지 확률에 맞춰 평균을 내요.",true],
    ["후보 비교","어느 표로 쓰면 짧을까요?","가, 나, 다, 라 순서로 부호를 적었어요. 확률은 4/8, 2/8, 1/8, 1/8이에요. 길이와 확률을 곱해 더해요.",
      S=>{const c=codes[S.choice],v=avg(c);return view(compare(["한계","평균"],[bound,v],"비트",86,1),"평균 길이",bits(v),pick(S,"choice","부호표",["0, 10, 110, 111","00, 01, 10, 11"]),`길이는 ${c.map(t=>t.length).join(", ")}칸이에요. 합계 ${8*v}칸을 8로 나누면 ${bits(v)}예요.`);}],
    ["남는 틈","한 칸보다 적게 쓸 수 있을까요?","두 글자 가와 나를 매번 따로 뽑아요. 한 글자씩 0과 1로 쓰면 아무리 가가 흔해도 한 칸을 써야 해요.",
      S=>{const p=[.5,.75,.875][S.rate];return view(compare(["한계","한 글자씩"],[binary(p),1],"비트",170,1),"차이",bits(1-binary(p)),pick(S,"rate","가의 확률",["1/2","3/4","7/8"]),p===.5?"반반이면 이미 한계에 닿아요.":"한계와 틈이 있어요. 여러 글자를 한꺼번에 쓰면 이 틈을 줄일 수 있어요.");}],
    ["둘씩 묶기","두 글자에 한 번호를 줘요","가의 확률이 3/4이면 가가, 가나, 나가, 나나의 확률은 9, 3, 3, 1을 16으로 나눈 값이에요. 순서대로 0, 10, 110, 111을 붙여 봐요.",
      S=>{const v=block(.75);return view(compare(["한계","한 자","두 자"],[binary(.75),1,v],"비트",170,S.group+1),"글자당",bits(S.group?v:1),pick(S,"group","묶음 크기",["한 글자","두 글자"]),S.group?`두 글자에 평균 ${bits(v*2)}예요. 2로 나누면 한 글자에 ${bits(v)}예요.`:"가와 나에 0과 1을 붙이면 글자당 1비트예요.");}],
    ["빈틈없는 줄","어떤 줄도 짧게 만들 수 있을까요?","각 비트는 앞자리와 상관없이 0과 1이 반반이에요. 같은 길이의 원본을 전부 더 짧은 줄에 하나씩 배정할 수 있는지 세어 보세요.",
      S=>{const n=S.fair;return view(compare(["원본","짧은 줄"],[2**n,2**n-1],"개",180/2**n),"모자란 자리","1개",slide(S,"fair","원본 길이",2,6,bits(n)),`빈 줄까지 세어도 더 짧은 줄은 ${2**n-1}개예요. 원본 ${2**n}개를 담으면 둘 이상이 겹쳐요.`);},"이 경우 엔트로피가 비트당 1비트라서 복원 가능한 부호로 평균도 줄일 수 없어요."],
    ["한 번 더","같은 규칙을 또 쓰면 어떨까요?","줄을 반으로 나눠 양쪽이 같으면 표시 1 뒤에 앞 절반만 써요. 다르거나 길이가 홀수면 표시 0 뒤에 원본을 그대로 써요.",
      S=>{const lines=["10101010"];for(let i=0;i<2;i++){const t=lines[i],k=t.length/2;lines.push(t.slice(0,k)===t.slice(k)?"1"+t.slice(k):"0"+t);}
        const t=lines[S.pass];return view(strip(t,S.pass?"맨 앞은 표시":"원본",i=>S.pass&&i===0),"전체 길이",bits(t.length),pick(S,"pass","압축 횟수",["원본","한 번","두 번"]),["앞뒤가 같아서 뒷부분을 생략할 수 있어요.","표시 1과 앞 절반을 남겼어요. 다섯 칸은 똑같이 둘로 나뉘지 않아요.","표시 0까지 붙어 한 칸 늘었어요. 이미 잘 압축한 자료는 다시 줄일 틈이 적어요."][S.pass]);}],
    ["섀넌","정보에도 자가 생겼어요","1948년 클로드 섀넌은 소식의 뜻을 몰라도 확률로 정보량을 잴 수 있음을 보였어요. <b>정보 이론</b> 덕분에 압축 결과를 한계와 견줄 수 있어요.",
      ()=>view(pair(part("doc","paper",-130,0,{w:94,h:124}),screen("H",135),"1948년 논문","엔트로피"),"정보량의 단위","비트"),"독립인 글자를 같은 확률 분포에서 뽑는다면, 길게 묶고 알맞은 부호를 골라 글자당 평균을 엔트로피에 원하는 만큼 가깝게 만들 수 있어요.",true]
  ]);
  return [surprise,bitLesson,entropy,twenty,redund,limit];
})();
