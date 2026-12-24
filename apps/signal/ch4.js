"use strict";

const [BER,CRC,MULTIACC,RADAR]=(()=>{
  // 한 단계의 조작, 숫자판, 장면이 같은 계산 결과를 써요.
  const slide=(key,label,min,max,unit="",step=1)=>S=>range(label,key,S[key],min,max,step,S[key]+unit,min+unit,max+unit);
  const choose=(key,label,...opts)=>S=>picks(label,key,opts,S[key]);
  function step(n,h,b,control,compute,r){
    return {n,h,k:"직접 해보기",b:"<p>"+b+"</p>",legend:SIM,r,
      c:S=>ctl(control(S))+"<p>"+compute(S)[0]+"</p>",
      hud:S=>compute(S)[1].map(([k,v],i)=>[k,String(v),+!i]),scene:S=>compute(S)[2]};
  }
  function lesson(id,title,sub,key,initial,steps){
    return {id,title,sub,key,legend:SIM,init:()=>({step:0,...initial}),steps,
      goals:[0,1,3,5,6].map(i=>[steps[i].h,i]),hud:S=>steps[S.step].hud(S)};
  }
  function compare(items){
    const B=items.map(([t,v,m],i)=>part("bar","col"+i,(i-(items.length-1)/2)*190,0,{h:Math.max(4,160*v),m,grow:1}));
    return {B,L:B.flatMap((b,i)=>[under(b,items[i][0]),above(b,items[i][3])]),V:[[0,0,190]]};
  }
  const bits=(s,mark=()=>"",y=-24,id="bit")=>row([...s].map((t,i)=>({t,w:46,tone:mark(i)})),{id,y,gap:7,d:42});
  const binary=(x,n)=>x.toString(2).padStart(n,"0");

  // 잡음은 -N부터 N까지 고르게 분포해요. 두 신호는 -A와 +A예요.
  const risk=(a,n)=>n>a?(n-a)/(2*n):0;
  const percent=p=>+(100*p).toFixed(2)+"%";
  const noise=slide("noise","잡음 폭 (±)",0,10);
  function samples(a,n,t,count,seed){
    const random=rng(seed), sent=seq(count,i=>+(i%3!==0)), values=sent.map(v=>(2*v-1)*a+n*(2*random()-1));
    const got=values.map(v=>+(v>=t)), wrong=got.map((v,i)=>v!==sent[i]), errors=wrong.filter(Boolean).length;
    const B=values.map((v,i)=>part("bar","sample"+i,(i-(count-1)/2)*48,0,{w:32,d:34,h:100+6*v,m:wrong[i]?"bad":got[i]?"acc":"steel"}));
    const z=100+6*t, edge=count*24;
    return {errors,got,sent,values,scene:{B,L:[above(B[0],"문턱 "+t,{z:205}),under(B.at(-1),"오류 "+errors+"개")],
      W:[{p:[[-edge,19,z],[edge,19,z]],tone:"sun thick",over:1}],V:[[edge,0,210],[-edge,0,0]]}};
  }
  const ber=lesson("ber","잡음 속에서 비트 맞히기","흔들리는 높이를 보고 0과 1을 골라요.","비트 오류율 BER 문턱 잡음 판정",
    {noise:6,cut:0,amp:3,rate:1,levels:1,trial:0},[
    step("흔들림","같은 신호도 높이가 달라져요","저울 바늘이 떨리듯 <b>잡음</b>이 신호를 흔들어요. 0은 −3, 1은 +3으로 보내요. 노란 선보다 낮으면 0으로 읽어요.",noise,S=>{
      const a=samples(3,S.noise,0,6,21);
      return [`첫 신호는 −3에서 <b>${a.values[0].toFixed(2)}</b>로 바뀌어 ${a.got[0]}으로 읽혀요. 빨간 막대는 틀린 자리예요.`,[["보낸 값",a.sent.join("")],["읽은 값",a.got.join("")]],a.scene];
    },"막대의 꼭대기가 받은 값이에요. 여기서는 잡음 범위 안의 값이 고르게 나온다고 봐요."),
    step("문턱","어디서 0과 1을 가를까요?","선을 올리면 1로 읽기가 더 어려워져요. 이 경계를 <b>문턱값</b>이라고 해요. 같은 여덟 신호로 시험해 봐요.",slide("cut","문턱",-6,6),S=>{
      const a=samples(3,2,S.cut,8,7);
      return [`문턱 이상이면 1이에요. ${a.errors?"문턱을 0 쪽으로 옮겨 보세요.":"여덟 자리 다 맞았어요."}`,[["보낸 값",a.sent.join("")],["읽은 값",a.got.join("")]],a.scene];
    },"두 값이 똑같이 자주 오고 잡음이 양쪽으로 고르게 퍼지면 가운데가 좋은 기준이에요."),
    step("틀릴 확률","문턱을 넘는 몫을 구해요","+3을 보냈는데 잡음이 −3보다 작으면 틀려요. 잡음이 고르게 퍼지므로 <b>위험한 구간의 길이</b>를 전체 길이로 나눠요.",noise,S=>{
      const n=S.noise,p=risk(3,n),d=Math.max(0,n-3);
      return [n?`위험한 길이 ${d} ÷ 전체 ${2*n} = 약 <b>${percent(p)}</b>예요. −3을 보내도 확률은 같아요.`:"잡음이 없어 두 값이 섞이지 않아요.",[["오류 확률",percent(p)]],compare([["전체",n/10,"steel",String(2*n)],["위험",d/20,"bad",String(d)]])];
    },"여기서는 문턱을 0에 둬요. 실제 잡음은 작은 흔들림이 큰 흔들림보다 더 잦을 때가 많아요."),
    step("신호 크기","신호를 키우면 여유가 생겨요","잡음은 ±6 그대로예요. 두 신호를 문턱에서 똑같이 멀리 밀어 보세요.",slide("amp","신호 크기",1,8),S=>{
      const a=samples(S.amp,6,0,10,19);
      return [`±${S.amp}로 보내면 틀릴 확률은 약 <b>${percent(risk(S.amp,6))}</b>예요. 열 번의 결과와 견줘 보세요.`,[["오류",a.errors+" / 10"]],a.scene];
    },"신호를 키우려면 전력이 더 들어요. 배터리로 움직이는 기기는 이 비용도 따져요."),
    step("백만 번","작은 확률도 쌓이면 커져요","전체 비트 중 틀린 비율이 <b>비트 오류율(BER)</b>이에요. 백만 비트를 여러 번 보낼 때 평균 몇 개나 틀릴까요?",choose("rate","비트마다 틀릴 확률","0.1%","0.01%","0.001%"),S=>{
      const p=10**(-3-S.rate),e=1e6*p;
      return [`100만 × ${p.toFixed(3+S.rate)} = <b>${num(e)}개</b>예요. 한 번 보낼 때마다 개수는 달라져요.`,[["평균 오류",num(e)+"개"]],compare([10,100,1000].map(x=>[num(x*1000)+"비트",x*p,"bad",num1(x*1000*p)+"개"]))];
    },"측정할 때는 아는 비트열을 보내고 받은 값과 하나씩 맞춰 봐요. 짧은 시험으로 드문 오류를 보기 어려워요."),
    step("점 간격","가까운 점으로 잘못 읽어요","−7부터 +7까지 점을 고르게 놓고 가장 가까운 점을 골라요. 잡음 ±2일 때 양 끝 점은 한쪽으로만 잘못 넘어가요.",choose("levels","점 개수","2개","4개","8개"),S=>{
      const k=2**(S.levels+1),gap=14/(k-1),p=2*(k-1)/k*risk(gap/2,2);
      const B=seq(k,i=>part("pack","dot"+i,-245+i*gap*35,0,{m:i%2?"acc":"sun"}));
      return [`간격은 ${num1(gap)}예요. 점 하나에 ${Math.log2(k)}비트를 싣고, 점을 잘못 고를 확률은 약 ${percent(p)}예요.`,[["점 오류",percent(p)]],{B,L:[under(B[0],"−7"),above(B.at(-1),"+7")]}];
    },"점이 똑같이 자주 온다고 봤어요. 점 하나를 잘못 읽을 때 몇 비트가 바뀌는지는 점에 붙인 번호에 달려요."),
    step("직접 시험","예상과 실제를 견줘 봐요","±3을 보내고 문턱은 0에 둬요. 잡음을 올리며 빨간 막대를 세어 보세요. 다른 잡음으로도 시험해 보세요.",S=>noise(S)+choose("trial","잡음 표본","가","나","다")(S),S=>{
      const a=samples(3,S.noise,0,12,100+S.trial);
      return [`12개 중 ${a.errors}개가 틀려 이번 오류율은 <b>${percent(a.errors/12)}</b>예요.`,[["예상",percent(risk(3,S.noise))],["이번",percent(a.errors/12)]],a.scene];
    },"같은 표본을 고르면 흔들리는 방향은 그대로 두고 크기만 바꿔 볼 수 있어요.")
  ]);

  more(KEEP["code"],{init:{blocks:3},goals:[["검사 비트의 몫",0]],steps:[
    step("여분의 값","자료가 길면 얼마나 더 보낼까요?","편지마다 봉투가 필요하듯 해밍 부호는 자료 4비트마다 검사 3비트를 써요. 세 번씩 보낼 때와 <b>여분</b>을 견줘요.",slide("blocks","자료 묶음",1,10,"개"),S=>{
      const k=S.blocks;
      return [`자료 ${4*k}비트에 해밍은 ${3*k}비트, 반복은 ${8*k}비트를 더 써요. 해밍으로 <b>${5*k}비트</b>를 아껴요.`,[["해밍",7*k+"비트"],["반복",12*k+"비트"]],compare([["자료",4*k/120,"steel",4*k+"비트"],["해밍",7*k/120,"acc",7*k+"비트"],["세 번씩",k/10,"sun",12*k+"비트"]])];
    },"해밍은 일곱 자리 중 한 곳을 고쳐요. 세 번씩 보내면 각 세 자리 안에서 하나씩 틀려도 고쳐요.")
  ]});

  // 왼쪽부터 1011을 맞춰 빼요. 올림과 빌림이 없는 XOR이에요.
  function divide(x,count=4){
    for(let i=3;i>=4-count;i--) if(x&(8<<i)) x^=11<<i;
    return x;
  }
  const rem=x=>binary(divide(x),3);
  const data=slide("data","자료 값",0,15);
  const frame=S=>(S.data<<3)|divide(S.data<<3);
  function checkScene(x,mask=0){
    const b=bits(binary(x,7),i=>mask&(64>>i)?"bad":i>=4?"sun":"acc",-100);
    const chip=part("chip","check",40,105,{m:divide(x)?"bad":"green"});
    return {B:[...b,chip],L:[above(b[1],"자료"),under(b[5],"검사"),under(chip,"나머지 "+rem(x))],W:[link(b[4],chip,{turn:"y",flow:go2()})]};
  }
  function check(S,mask){
    const x=frame(S)^mask;
    return [divide(x)?"나머지가 0이 아니에요. 받은 묶음에 오류가 있어요.":mask?"빨간 자리가 바뀌었는데도 검사를 통과했어요.":"보낸 값 그대로라 나머지가 000이에요.",[["보낸 값",binary(frame(S),7)],["나머지",rem(x)]],checkScene(x,mask)];
  }
  const crc=lesson("crc","깨졌는지 확인하기","비트 순서까지 살피는 짧은 꼬리표를 붙여요.","CRC 순환 중복 검사 나머지 XOR 이더넷 ZIP",
    {swap:1,data:13,stage:2,flip:1,burst:2,use:0,mask:2},[
    step("합계의 빈틈","자리를 바꿔도 합은 같아요","출석 인원만 세면 누가 자리를 바꿨는지 모르죠. 비트도 1의 개수만 세면 놓치는 변화가 있어요.",choose("swap","받은 값","1001","0101","1101"),S=>{
      const s=["1001","0101","1101"][S.swap],sum=[...s].filter(v=>v==="1").length;
      const a=bits("1001",()=> "steel",-115,"before"),b=bits(s,i=>s[i]!=="1001"[i]?"bad":"acc",65);
      return [[ "그대로 왔어요. 양쪽 모두 1이 두 개예요.","앞 두 자리가 바뀌었는데 합은 여전히 2예요.","한 자리가 바뀌어 합이 3으로 늘었어요."][S.swap],[["원래 합",2],["받은 합",sum]],{B:[...a,...b],L:[above(a[1],"보낸 값"),under(b[2],"받은 값")]}];
    },"바이트를 더하는 검사에서도 더하는 순서만 바꾸면 합이 같아요."),
    step("꼬리표","빈 세 자리에 나머지를 써요","<b>CRC</b>는 약속한 방식으로 나눈 나머지를 붙여요. 여기선 자료 뒤에 000을 붙이고 1011로 나눠요.",data,S=>{
      const x=S.data<<3;
      return [`${binary(x,7)}의 나머지는 <b>${rem(x)}</b>이에요. 노란 세 자리에 넣으면 다시 나눌 때 딱 나누어져요.`,[["자료",binary(S.data,4)],["보낼 값",binary(frame(S),7)]],checkScene(frame(S))];
    },"나누는 수의 맨 앞 1을 빼면 세 자리가 남아요. 그래서 나머지 자리도 세 개예요."),
    step("한 칸씩","같으면 0, 다르면 1이에요","왼쪽부터 네 자리를 차례로 봐요. 1이면 그 자리에 1011을 맞춰 <b>배타적 논리합(XOR)</b>으로 빼고, 0이면 건너뛰어요.",slide("stage","처리한 자리",0,4,"개"),S=>{
      const k=S.stage,x=S.data<<3,v=divide(x,k),prev=divide(x,Math.max(0,k-1));
      const b=bits(binary(v,7),i=>i<k?"steel":i>=4?"sun":"acc",50);
      const a=bits(binary(prev,7),i=>k&&i>=k-1&&i<k+3?"sun":"",-125,"prev");
      return [!k?"자료 뒤에 000을 붙였어요. 한 칸씩 밀어 보세요.":(v===prev?"첫 숫자가 0이라 그대로 내려요.":`${binary(prev,7).slice(k-1,k+3)}과 1011을 맞춰 빼면 ${binary(v,7).slice(k-1,k+3)}이에요.`)+(k===4?" 끝 세 자리가 나머지예요.":""),[["처리 전",binary(prev,7)],["처리 후",binary(v,7)]],{B:[...a,...b],L:[above(a[2],"이번 계산 전"),under(b[3],k===4?"나머지 "+rem(x):"계산 후")]}];
    },"보통 뺄셈과 달리 옆자리에서 빌려 오지 않아요. 0에서 1을 빼도 1이에요."),
    step("한 자리","검사 비트가 바뀌어도 들켜요","받은 일곱 자리를 통째로 1011로 나눠요. 왼쪽부터 한 자리씩 뒤집고 나머지를 살펴보세요.",slide("flip","뒤집을 자리 (0은 그대로)",0,7),S=>check(S,S.flip?128>>S.flip:0),"이 방식은 한 비트 오류를 빠짐없이 찾아요. 검사에 쓰인 세 자리도 검사 대상이에요."),
    step("몰린 오류","연달아 틀리면 어떨까요?","첫 오류부터 끝 오류까지를 한 덩어리로 봐요. 이 CRC는 <b>길이 3 이하</b>인 한 덩어리 오류를 다 찾아요.",choose("burst","앞에서 뒤집을 자리","1번","1·2번","1·3번","1·2·3번"),S=>check(S,[64,96,80,112][S.burst]),"1번과 3번만 틀려도 사이의 2번을 포함해 길이가 3이에요. 오류 개수와 길이를 구별해요."),
    step("쓰이는 곳","선에서도 파일에서도 검사해요","<b>이더넷</b>은 전송한 묶음을, <b>ZIP</b>은 압축을 푼 파일 내용을 검사할 때 CRC를 써요.",choose("use","검사할 곳","이더넷","ZIP"),S=>{
      const a=part(S.use?"doc":"hub","source",-180,0),b=part("chip","check",0,0),c=part(S.use?"drawers":"laptop","dest",190,0);
      return [S.use?"압축을 푼 뒤 계산한 값과 저장한 값을 맞춰 봐요.":"받는 장치가 묶음 끝에 붙은 검사값을 확인해요.",[["검사 길이",32+"비트"],["바이트",32/8+"개"]],{B:[a,b,c],L:[under(a,S.use?"푼 파일":"받은 묶음"),above(b,"CRC-32"),under(c,S.use?"보관함":"컴퓨터")],W:[link(a,b,{flow:go2()}),link(b,c,{flow:go2()})]}];
    },"둘 다 32비트 검사를 써요. 앞에서 다룬 세 자리 예보다 긴 오류도 많이 잡아내요."),
    step("놓친 오류","나머지가 0이어도 달라요","1로 표시한 자리만 뒤집어 봐요. 바뀐 모양 자체가 1011로 딱 나누어지면 나머지에 흔적이 남지 않아요.",choose("mask","뒤집을 모양","0000000","0001001","0001011"),S=>check(S,[0,9,11][S.mask]),"CRC는 우연한 오류를 찾는 도구예요. 보낸 사람이 누구인지 확인해 주지는 않아요.")
  ]);

  more(KEEP["cell"],{init:{moveGroup:2},goals:[["붐비는 칸의 부담 나누기",0]],steps:[
    step("경계의 사람","옆 칸에 빈자리가 있다면?","두 칸이 각각 초당 60메가비트를 나눠 써요. 왼쪽 10명 중 두 기지국에 다 닿는 4명을 옆 칸으로 옮겨 보세요.",slide("moveGroup","옆 칸으로",0,4,"명"),S=>{
      const n=[10-S.moveGroup,2+S.moveGroup],v=n.map(k=>num1(60/k)+"Mbps");
      const B=n.flatMap((k,i)=>{const x=i?145:-145;return [part("tower","mast"+i,x,-75,{m:k>6?"sun":"acc"}),part("crowd","users"+i,x,85,{n:k})]});
      return [`한 사람 몫은 왼쪽 ${v[0]}, 오른쪽 ${v[1]}예요. ${n[0]===6?"양쪽이 같아졌어요.":"더 붐비는 쪽이 느려요."}`,[["왼쪽",n[0]+"명"],["오른쪽",n[1]+"명"]],{B,L:B.map((b,i)=>i%2?under(b,n[i>>1]+"명"):above(b,v[i>>1]))}];
    },"두 칸에서 신호가 충분히 좋고 똑같이 나눠 쓴다고 봤어요. 실제로는 옮길 때 드는 시간도 살펴요.")
  ]});

  const colors=["acc","sun","violet","green"];
  function grid(rows,label){
    const B=[],L=[];
    rows.forEach((r,j)=>r.forEach((v,i)=>{
      const b=part("pack","slot"+j+"_"+i,68*(i-(r.length-1)/2),76*(j-(rows.length-1)/2),{m:colors[v]||"steel",w:60,d:66,h:32});
      B.push(b);
    }));
    L.push(above(B[rows[0].length-1],label),under(B[(rows.length-1)*rows[0].length],"파랑은 내 몫"));
    return {B,L};
  }
  const multi=lesson("multiacc","여럿이 나눠 쓰기","같은 기지국에서 내 신호만 골라내는 법을 배워요.","다중 접속 FDMA TDMA CDMA 확산 OFDMA 배정",
    {band:1,turn:0,pattern:0,sign:1,who:0,load:1,people:4,policy:1},[
    step("주파수","같은 시간에 다른 띠를 써요","수영장에서 줄로 물길을 가르듯 주파수 폭을 나눠요. <b>주파수 분할</b>에서는 내 띠만 골라 들을 수 있어요.",choose("band","내 주파수 띠","낮은 쪽","가운데","높은 쪽"),S=>{
      const j=S.band;
      return [`전체 12MHz를 셋으로 나눴어요. 맨 아래부터 ${4*j}~${4*j+4}MHz 구간이 내 몫이에요.`,[["내 폭",12/3+"MHz"]],grid(seq(3,i=>Array(5).fill((i-j+3)%3)),"세 띠로 나누기")];
    },"그림 한 줄이 한 띠예요. 실제로는 옆 띠와 섞이지 않도록 사이를 조금 비워 두기도 해요."),
    step("시간","폭 전체를 돌아가며 써요","한 마이크를 차례로 넘기듯 <b>시간 분할</b>은 각자 정한 시간에만 보내요. 한 칸이 2밀리초예요.",choose("turn","내 차례","첫째","둘째","셋째"),S=>{
      const j=S.turn;
      return [`처음 ${2*j}ms 뒤에 보내고 이후 ${3*2}ms마다 차례가 와요. 세 번의 차례를 찾아보세요.`,[["내 시간","2 / 6ms"]],grid([seq(9,i=>(i+3-j)%3)],"시간 순서")];
    },"시계가 서로 어긋나면 옆 사람 차례를 침범할 수 있어요. 기지국이 시간을 맞춰 줘요."),
    step("코드","엇갈리는 박자를 골라요","같은 시간과 띠에서도 서로 다른 박자표인 <b>코드</b>로 구별할 수 있어요. 내 코드는 + + − −예요.",choose("pattern","상대 코드","+ − + −","+ + − −","− − + +"),S=>{
      const v=[[1,-1,-1,1],[1,1,1,1],[-1,-1,-1,-1]][S.pattern],sum=v.reduce((a,b)=>a+b,0);
      return [`같으면 +1, 다르면 −1로 더하면 <b>${sum}</b>이에요. ${sum?"내 신호에 상대 값이 남아요.":"상대 값이 지워져요."}`,[["곱의 합",sum]],{B:bits(v.map(x=>x>0?"+":"−").join(""),i=>v[i]>0?"acc":"sun"),L:[]}];
    },"곱해서 더한 값이 0인 두 코드를 직교한다고 해요. 여기서는 박자가 정확히 맞아요."),
    step("확산","둘이 섞여도 하나를 꺼내요","한 값을 네 박자로 펼치는 걸 <b>확산</b>이라 해요. 가는 + + − −, 나는 + − + −를 써요. 가의 값은 +1이에요.",S=>choose("sign","나의 값","−1","+1")(S)+choose("who","꺼낼 사람","가","나")(S),S=>{
      const c=[[1,1,-1,-1],[1,-1,1,-1]],mix=c[0].map((x,i)=>x+(2*S.sign-1)*c[1][i]),v=mix.map((x,i)=>x*c[S.who][i]),sum=v.reduce((a,b)=>a+b,0);
      const a=row(mix.map(String),{id:"mix",y:-110}),b=row(v.map(t=>({t:String(t),tone:"acc"})),{y:65});
      return [`섞인 줄에 고른 코드를 곱해 더하면 ${sum}이에요. 네 박자로 나누면 <b>${sum/4}</b>이 남아요.`,[["꺼낸 값",sum/4]],{B:[...a,...b],L:[above(a[1],"섞인 줄"),under(b[2],"곱한 줄")]}];
    },"실제 전파는 여러 길로 들어와 박자가 어긋나기도 해요. 그때는 다른 신호가 조금 남을 수 있어요."),
    step("두 가지 축","바쁠 때만 칸을 더 받아요","시간 여섯 칸과 주파수 세 띠를 겹치면 작은 칸 18개가 생겨요. <b>시간과 주파수</b>를 함께 나눠요.",slide("load","내가 받을 칸",1,12,"개"),S=>{
      const n=S.load;
      return [`내가 ${n}칸을 쓰면 다른 사람에게 <b>${18-n}칸</b>이 남아요.`,[["내 몫",percent(n/18)]],grid(seq(3,j=>seq(6,i=>(i*3+j)*5%18<n?0:1+(i+j)%2)),"6회 × 3띠")];
    },"휴대폰 통신에서는 짧은 시간마다 어떤 주파수를 누가 쓸지 다시 정할 수 있어요."),
    step("한 사람 몫","함께 쓰면 얼마나 느려질까요?","매초 120메가비트를 보낼 수 있어요. 같은 양을 계속 내려받는 사람들이 속도를 똑같이 나눈다고 해 봐요.",slide("people","사람 수",1,12,"명"),S=>{
      const n=S.people,a=part("tower","tower",-170,0),b=part("crowd","group",130,0,{n,w:185,d:140});
      return [`120 ÷ ${n} = <b>${num1(120/n)}Mbps</b>예요. 120메가비트 파일 하나에 ${n}초가 걸려요.`,[["한 사람",num1(120/n)+"Mbps"]],{B:[a,b],L:[above(a,"120Mbps"),under(b,n+"명")],W:[link(a,b,{flow:go2(1.5,"sun",n)})]}];
    },"같은 시간이라도 신호가 약한 사람은 보낼 수 있는 양이 적을 수 있어요."),
    step("순서 정하기","빈 차례를 누구에게 줄까요?","기지국이 차례를 배정하는 일을 <b>스케줄링</b>이라 해요. 파랑은 6칸, 노랑은 2칸이 필요한데 차례는 8번이에요.",choose("policy","배정 규칙","번갈아 고정","빈 차례 넘기기"),S=>{
      const v=[0,1,0,1,0,S.policy?0:-1,0,S.policy?0:-1],used=v.filter(x=>x>=0).length;
      return [S.policy?"노랑이 끝낸 뒤 파랑이 남은 차례까지 받아 일을 마쳤어요.":"회색 두 칸이 비었는데 파랑은 두 칸을 더 기다려요.",[["쓴 차례",used+" / 8"]],grid([v],"배정 순서")];
    },"기지국은 기다린 시간, 급한 정도, 지금 신호로 보낼 수 있는 양도 고려해요.")
  ]);

  // 도로 위 자동차의 앞유리와 옆 창, 바퀴, 전조등
  SIZE.signal4Car=[126,66,63];
  ART.signal4Car=(w,d,h,o)=>{
    const m=mat(o,"acc");
    let s=cube(0,0,12,w,d,23,m)+cube(w*.22,4,35,w*.57,d-8,23,m);
    for(const f of [.25,.51]) s+=onF(w*f,38,w*.22,16,d-4,"#263e58");
    s+=pg([[w*.79,8,38],[w*.79,d-8,38],[w*.79,d-8,54],[w*.79,8,54]],"#314763");
    for(const x of [w*.19,w*.82]){
      const [a,b]=P(x,d,13);
      s+=`<g transform="translate(${a} ${b}) matrix(.866 .5 0 1 0 0)"><circle r="13" fill="#213145"/><circle r="6" fill="#c0cede"/></g>`;
    }
    return s+onF(1,22,9,8,d,"#ffdc76");
  };
  function road(dist,text,mode=2,m="acc",t=0){
    const a=part("tower","rad",-240,0,{h:100}),b=part("signal4Car","car",dist,0,{m});
    const B=[a,b],L=[above(a,"레이더"),under(b,text)],W=[];
    if(mode!==1) W.push(link(a,b,{off:-23,z:25,flow:go2(1.3,"sun")}));
    if(mode!==0) W.push(link(a,b,{off:23,z:25,back:1,flow:go2(1.3,"acc")}));
    if(t){const c=part("clock","timer",-60,-160,{t});B.push(c);L.push(above(c,"왕복 시간"))}
    return {B,L,W,V:[[320,0,0],[-300,0,125]]};
  }
  const radar=lesson("radar","되돌아온 전파로 재기","메아리가 돌아오는 시간과 달라진 주파수를 읽어요.","레이더 왕복 시간 거리 속도 도플러 파장",
    {phase:0,delay:6,path:1,speed:10,wave:5,side:1,later:80},[
    step("전파 메아리","보낸 순간부터 시간을 재요","산에서 외친 소리가 돌아오듯 전파도 물체에 부딪혀 일부가 돌아와요. <b>레이더</b>는 이 메아리를 받아요.",choose("phase","전파가 지난 길","갈 때","올 때","왕복"),S=>{
      const d=S.phase===2?300:150;
      return [`차가 150m 앞에 있어요. 고른 길은 ${d}m라서 약 ${d/300}마이크로초가 걸려요.`,[["지난 길",d+"m"]],road(190,"150m 앞",S.phase)];
    },"1마이크로초(μs)는 백만 분의 1초예요. 공기 중 전파는 그동안 약 300m를 가요."),
    step("왕복 시간","거리로 바꿀 때는 반으로 나눠요","초시계에 찍힌 시간에는 오는 길도 들어 있어요. <b>거리 = 전파 속도 × 왕복 시간 ÷ 2</b>예요.",slide("delay","왕복 시간",1,10,"칸"),S=>{
      const t=S.delay/10,d=150*t;
      return [`한 칸은 0.1μs예요. 300 × ${t} ÷ 2 = 약 <b>${d}m</b>예요.`,[["시간",t+"μs"],["거리",d+"m"]],road(-40+S.delay*29,d+"m",2,"acc",t)];
    },"보내고 받는 곳이 같고 전파가 곧장 갔다 온다고 봤어요."),
    step("늦은 메아리","돌아온 길이 길면 멀게 보여요","같은 차에서 온 전파도 벽을 거치면 늦게 도착해요. 실제 거리는 90m예요. 왕복 경로에 길이를 더해 보세요.",choose("path","더 간 길","0m","30m","60m"),S=>{
      const d=180+30*S.path;
      return [`총 ${d}m를 가서 약 ${d/300}μs가 걸려요. 곧장 왔다고 보면 ${d/2-90}m만큼 더 멀게 보여요.`,[["읽은 거리",d/2+"m"]],compare([["실제",.75,"steel","90m"],["읽은 거리",d/240,"sun",d/2+"m"]])];
    },"여러 길로 온 메아리 때문에 같은 물체가 다른 거리에도 있는 것처럼 보일 수 있어요."),
    step("도플러","다가오면 주파수가 높아져요","다가오는 구급차 소리가 높아지듯 반사파의 주파수도 달라져요. 이걸 <b>도플러 효과</b>라고 해요. 접근은 양수로 적어요.",slide("speed","접근 속도",-30,30,"m/s",5),S=>{
      const f=2*S.speed/.01;
      return [`파장 1cm일 때 주파수가 ${f?num(Math.abs(f))+"Hz "+(f>0?"높아져요.":"낮아져요."):"그대로예요."}`,[["주파수 변화",num(f)+"Hz"]],road(140-S.speed*3,f>0?"다가와요":f<0?"멀어져요":"거리 유지",2,f<0?"sun":"green")];
    },"차가 1m 다가오면 왕복 길이는 2m 줄어요. 그래서 주파수 변화는 접근 속도의 두 배를 파장으로 나눈 값에 가까워요."),
    step("속도 읽기","파장을 알아야 속도가 나와요","주파수가 2,000Hz 높아졌어요. <b>접근 속도 = 주파수 변화 × 파장 ÷ 2</b>로 거꾸로 계산해요.",slide("wave","파장",4,20,"mm"),S=>{
      const v=2000*S.wave/1000/2;
      return [`파장을 미터로 바꾸면 2,000 × ${S.wave/1000} ÷ 2 = <b>${v}m/s</b>예요.`,[["접근 속도",num1(v*3.6)+"km/h"]],road(230-v*7,v+"m/s",1,"green")];
    },"초속에 3.6을 곱하면 시속이 돼요. 파장이 짧으면 같은 속도에서 주파수가 더 많이 바뀌어요."),
    step("옆으로 가면","거리가 줄어드는 만큼만 보여요","차의 속력은 초속 20m예요. 도플러로 읽는 건 레이더와 차 사이의 <b>거리가 줄어드는 속도</b>예요.",choose("side","이 순간의 움직임","곧장 접근","접근 성분 절반","옆으로 통과"),S=>{
      const v=20*(1-S.side/2);
      return [`접근 속도는 ${v}m/s예요. ${v?"파장 1cm라면 "+num(2*v/.01)+"Hz 높아져요.":"이 순간은 주파수가 그대로예요."}`,[["속력","20m/s"],["접근",v+"m/s"]],compare([["차의 속력",1,"steel","20m/s"],["접근",v/20,"acc",v+"m/s"]])];
    },"기상 레이더도 빗방울이 다가오거나 멀어지는 속도를 읽어요. 바람 전체를 알려면 다른 정보가 더 필요해요."),
    step("두 번 재기","거리 기록으로도 속도를 구해요","자동차 레이더가 앞차까지 거리를 두 번 쟀어요. 처음 거리는 100m예요. <b>줄어든 거리 ÷ 지난 시간</b>으로 평균 접근 속도를 구해요.",slide("later","2초 뒤 거리",60,140,"m",5),S=>{
      const v=(100-S.later)/2;
      return [`(100 − ${S.later}) ÷ 2 = ${v}m/s예요. ${v>0?"간격이 줄었어요.":v<0?"간격이 늘었어요.":"두 번 잰 거리가 같아요."}`,[["평균 접근",v+"m/s"]],compare([["처음",100/140,"steel","100m"],["2초 뒤",S.later/140,"acc",S.later+"m"]])];
    },"내 차도 움직일 수 있어요. 두 차 사이의 거리 변화만으로 앞차의 도로 위 속력을 바로 알 수는 없어요.")
  ]);
  return [ber,crc,multi,radar];
})();
