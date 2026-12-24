"use strict";

const [FMEA,FTA,ETA,CCF]=(()=>{
  const percent=p=>Number((100*p).toFixed(5))+"%";
  const choose=(S,k,t,a)=>picks(t,k,a,S[k]);
  const slide=(S,k,t,max=100,min=0,inc=5,unit="%")=>range(t,k,S[k],min,max,inc,S[k]+unit,min+unit,max+unit);
  const explain=(control,text)=>ctl(control)+"<p>"+text+"</p>";
  const step=(n,h,b,c,r,scene,hud)=>({n,h,b:"<p>"+b+"</p>",k:c?"직접 해보기":"개념",c,r,scene,hud});
  const lesson=(id,title,sub,key,init,steps)=>({
    id,title,sub,key,legend:SIM,real:"실제로는",init:()=>({step:0,...init}),enter:()=>{},acts:{},
    goals:steps.map((s,i)=>[s.n,i]),steps,hud:S=>steps[S.step].hud(S)
  });

  // 나무는 같은 깊이의 가지가 화면에서 나란히 보이도록 놓아요.
  function picture(){
    const B=[],L=[],W=[];
    function put(art,id,u,v,label,o={},top=false){
      const a=part(art,id,u+v,v-u,o);
      B.push(a);
      if(label) L.push((top?above:under)(a,label,{tone:o.st==="bad"||o.m==="bad"?"bad":""}));
      return a;
    }
    function edge(a,b,on=false,bad=false){
      W.push({from:a.id,to:b.id,tone:bad?"bad":on?"acc":"solid",arrow:1,...(on?{flow:go2(1.8,bad?"bad":"sun",1)}:{})});
    }
    return {B,L,W,put,edge};
  }
  function columns(names,values,limit,fmt=String,colors=[]){
    const g=picture();
    values.forEach((v,i)=>{
      const a=g.put("bar","bar"+i,(i-(values.length-1)/2)*115,0,names[i],
        {h:4+175*v/limit,grow:1,m:colors[i]||"acc"});
      g.L.push(above(a,fmt(v)));
    });
    g.V=[[0,0,220]];
    return g;
  }
  const standby=S=>.9+.1*S.sw/100*.9;
  more(KEEP["redundancy"],{init:{mode:0,sw:80},goals:[["대기 부품의 차례",0],["전환 성공률 계산",1]],steps:[
    step("대기 부품","주전이 멈추면 교대해요","교체 선수가 벤치에서 기다리듯 <b>대기 부품</b>은 평소에 쉬어요. 주 장치가 멈추면 전환기가 예비 장치에 일을 넘겨요.",
      S=>explain(choose(S,"mode","주 장치와 전환기",["정상","교대 성공","교대 실패"]),
        ["주 장치만 일해요. 예비 장치는 꺼져 있어요.","고장을 알아채고 예비 장치를 켰어요.","예비 장치가 멀쩡해도 일을 넘기지 못했어요."][S.mode]),
      "꺼진 채 기다리는 동안에도 고장이 생길 수 있어요. 시험할 때는 실제로 일을 넘겨 봐요.",
      S=>{
        const g=picture(),a=g.put("server","main",-120,-45,"주 장치",{st:S.mode?"bad":"ok"}),
          b=g.put("server","spare",120,-45,"예비",{st:S.mode===1?"ok":"off"}),
          c=g.put("hub","switch",0,108,"전환기",{st:S.mode===2?"bad":"ok",m:S.mode===2?"bad":"sun"});
        g.edge(a,c,!S.mode); g.edge(b,c,S.mode===1); return g;
      },S=>[["일하는 장치",["주 장치","예비","없음"][S.mode],1]]),
    step("전환 성공률","교대에도 성공해야 해요","한 번의 작업에서 주 장치가 끝낼 확률은 90%예요. 나머지 10%에서 교대하면 예비가 일을 마칠 확률도 90%로 봐요.",
      S=>explain(slide(S,"sw","교대 성공률"),"90% + 10% × "+S.sw+"% × 90% = <b>"+percent(standby(S))+"</b>예요."),
      "교대에 걸리는 시간을 허용한 계산이에요. 잠깐의 중단도 실패라면 교대가 늦은 경우를 빼야 해요.",
      S=>columns(["주 장치만","대기 포함","독립 병렬"],[.9,standby(S),1-.1**2],1,percent,["steel","sun","acc"]),
      S=>[["예비가 살린 몫",percent(standby(S)-.9),0],["전체 신뢰도",percent(standby(S)),1]])
  ]});

  // 무인 대출기의 고장 기록
  const modes=["읽지 못함","두 번 읽음","저장 실패"];
  const impacts=["대출 중단","중복 요청","기록 누락"];
  const score=S=>S.sev*S.freq*S.hide;
  const record=S=>{
    const g=picture(),fail=S.fault===2;
    const a=g.put("chip","reader",-130,-58,"책 판독기",{m:fail?"acc":"bad"}),
      b=g.put("server","save",0,0,"기록 서버",{st:fail?"bad":S.fault?"busy":"off"}),
      c=g.put("doc","record",130,58,impacts[S.fault],{w:58,h:76,m:"sun"});
    g.edge(a,b,!!S.fault);g.edge(b,c,false,true);return g;
  };
  const rank=S=>columns(["기록 누락","화면 꺼짐"],[score(S),36],Math.max(50,score(S)),String,["bad","sun"]);
  const points=S=>[["기록 누락",score(S)+"점",1],["화면 꺼짐","36점",0]];
  const fmea=lesson("fmea","무엇이 고장 날 수 있나","도서관 대출기의 고장 기록을 한 줄씩 채워요.","고장 형태 영향 분석 FMEA RPN 심각도 발생도 검출도",
    {fault:0,effect:0,sev:5,freq:2,hide:4,first:0,test:0,pair:0},[
    step("고장 방식","어느 부품이 어떻게 틀릴까요","건강 수첩처럼 부품마다 이상과 그 영향을 적는 방법이 <b>고장 형태와 영향 분석(FMEA)</b>이에요. 책을 빌리는 기계를 살펴봐요.",
      S=>explain(choose(S,"fault","고장 방식",modes),["판독기가 책 번호를 못 읽어요.","판독기가 한 권을 두 번 읽어요.","번호는 읽었는데 서버가 저장하지 못해요."][S.fault]),
      "같은 부품도 여러 방식으로 고장 나요. 한 줄에 한 가지씩 적으면 빠진 경우를 찾기 쉬워요.",record,
      S=>[["부품",S.fault===2?"서버":"판독기",0],["고장",modes[S.fault],1]]),
    step("영향 적기","책을 들고 간 뒤에는요","서버가 저장에 실패했는데 화면에는 대출 완료라고 떴어요. <b>영향</b> 칸에는 이용자나 도서관에 생긴 일을 적어요.",
      S=>explain(choose(S,"effect","영향 칸에 적을 내용",["저장 실패","대출 기록이 빠짐","디스크 결함"]),
        ["이건 부품이 어떻게 고장 났는지를 말해요.","맞아요. 장부에는 책이 아직 있다고 나와요.","가능한 원인이에요. 실제 원인은 더 조사해야 해요."][S.effect]),
      "부품에서 바로 생긴 일과 이용자가 겪은 일을 따로 적어 두면 고칠 위치가 보여요.",
      S=>{const g=record({fault:2});g.put("person","user",130,-100,S.effect===1?"책을 빌림":"이용자",{h:78,m:S.effect===1?"acc":"steel"});return g;},
      S=>[["고른 칸",["고장 방식","영향","원인 후보"][S.effect],1]]),
    step("세 점수","얼마나 찾기 어려울까요","기록 누락에 1~5점을 줘요. 피해가 클수록 <b>심각도</b>, 잦을수록 <b>발생도</b>, 미리 찾기 어려울수록 <b>발견 난도</b>가 커요.",
      S=>explain('<div style="display:grid;grid-template-columns:auto 1fr;align-items:center;gap:4px">'+
        ["sev","freq","hide"].map((k,i)=>pickN(["심각도","발생도","발견 난도"][i],k,[1,2,3,4,5],S[k],"")).join("")+"</div>",
        S.hide===1?"확인할 때 쉽게 찾아내는 경우예요.":"발견 난도 "+S.hide+"점이에요. 저장 뒤 대조하면 낮출 수 있어요."),
      "점수 기준은 팀에서 먼저 정해요. 여기서는 연습용으로 다섯 칸을 써요.",
      S=>columns(["피해","발생 빈도","찾기 어려움"],[S.sev,S.freq,S.hide],5,String,["bad","sun","acc"]),
      S=>[["세 점수",[S.sev,S.freq,S.hide].join(" × "),1]]),
    step("위험 순위","세 점수를 곱해 줄을 세워요","세 점수의 곱이 <b>위험 우선순위 수(RPN)</b>예요. 화면 꺼짐은 3 × 4 × 3점이에요. 기록 누락의 발생도를 바꿔 봐요.",
      S=>explain(pickN("발생도","freq",[1,2,3,4,5],S.freq,"점"),[S.sev,S.freq,S.hide].join(" × ")+" = "+score(S)+"점이에요. "+(score(S)===36?"두 값이 같아요.":score(S)>36?"기록 누락이 더 높아요.":"화면 꺼짐이 더 높아요.")),
      "점수는 검토 순서를 잡는 도구예요. 두 배라고 손해도 두 배라는 뜻은 아니에요.",rank,points),
    step("먼저 고치기","점수 뒤에 숨은 피해를 봐요","이번에는 기록 누락이 5 × 1 × 2점이에요. 도서관은 심각도 5점을 먼저 검토하기로 했어요.",
      S=>explain(choose(S,"first","먼저 검토할 항목",["화면 꺼짐","기록 누락"]),S.first?"맞아요. 드물어도 심각도가 5점이에요.":"36점으로 곱은 크지만 심각도는 3점이에요."),
      "심각한 영향을 따로 살피는 기준을 정하면 곱이 작은 항목도 놓치지 않아요.",
      S=>columns(["기록 누락","화면 꺼짐"],[5,3],5,String,S.first?["bad","steel"]:["steel","sun"]),
      S=>[["선택한 심각도",S.first?"5점":"3점",1]]),
    step("다시 기록","고친 뒤 시험 결과를 남겨요","담당자가 저장된 번호를 다시 읽어 보는 기능을 넣었어요. 시험에서 누락을 잘 찾으면 발견 난도를 4점에서 1점으로 바꿔요.",
      S=>explain(choose(S,"test","대조 시험",["아직 안 함","확인 완료"]),table(["기록","심각","발생","난도","곱"],[["처음",5,2,4,40],["현재",5,2,S.test?1:4,10*(S.test?1:4)]])),
      "조치 내용과 담당자, 확인 날짜도 남겨요. 발견이 쉬워져도 저장 실패 자체가 줄었다고 볼 수는 없어요.",
      S=>columns(["처음","현재"],[40,S.test?10:40],40),S=>[["시험",S.test?"완료":"대기",1]]),
    step("표의 한계","두 고장이 만나면요","판독기가 두 번 읽어도 서버가 중복을 걸러 줘요. 서버의 중복 검사까지 꺼지면 어떻게 될까요?",
      S=>explain(choose(S,"pair","두 번 읽을 때 중복 검사",["켜짐","꺼짐"]),S.pair?"두 요청이 그대로 남아요. 두 고장의 조합을 따로 적어요.":"서버가 두 번째 요청을 걸러요."),
      "한 줄씩 따로 보면 조합을 놓치기 쉬워요. 다음에는 결과에서 거꾸로 가지를 그려 봐요.",
      S=>{const g=picture(),a=g.put("chip","reader",-115,0,"두 번 읽음",{m:"bad"}),b=g.put("server","save",0,0,"중복 검사",{st:S.pair?"off":"ok"});g.edge(a,b,true);
        for(let i=0;i<=S.pair;i++)g.edge(b,g.put("doc","d"+i,118,132*i-66,"요청 "+(i+1)),true);return g;},
      S=>[["남은 요청",S.pair+1+"건",1]])
  ]);

  // 대출 서버 두 대와 공용 전원
  const gates=["AND","OR"];
  const combine=(a,b,gate)=>gate===0?a*b:a+b-a*b;
  const outage=(a,b,c)=>combine(a*b,c,1);
  function tree(S){
    const g=picture(),i=S.step,build=i===6,full=i>=3,
      lower=build?S.lower:i===1||i===2?S.gate:0,upper=build?S.upper:1,
      a=i===3?S.cut!==2:i===4?false:true,b=i===3?S.cut!==1:i===1?!!S.both:i===4?false:true,
      power=i===4?!!S.power:false,live=lower===0?a&&b:lower===1?a||b:false,
      down=full?(upper===1?power||live:upper===0&&power&&live):live;
    const probability=i===2||i===5;
    const root=g.put("laptop","out",0,full?-185:-110,i===0?"대출 불가":build&&(upper<0||lower<0)?"미완성":i===2?percent(combine(S.pa/100,.2,lower)):i===5?percent(outage(S.est/100,.2,.05)):down?"대출 불가":"대출 가능",{st:down&&!probability?"bad":"ok"},true);
    if(!i){
      const x=g.put("server","a",-100,75,"서버 정지",{st:"bad"}),y=g.put("breaker","power",100,75,"정전",{open:1});
      g.edge(x,root);g.edge(y,root);return g;
    }
    const gate=(id,u,v,k)=>g.put("hub",id,u,v,k<0?"빈 문":gates[k],{m:k<0?"steel":k?"sun":"acc",w:76,d:60});
    const mid=gate("lower",full?-75:0,full?65:15,lower);
    if(full){
      const top=gate("upper",0,-60,upper),c=g.put("breaker","power",100,80,i===5?"정전 5%":"공용 전원",{open:+power});
      g.edge(mid,top,live&&!probability,live&&!probability);g.edge(c,top,power,power);g.edge(top,root,down&&!probability,down&&!probability);
    }else g.edge(mid,root,live&&!probability,live&&!probability);
    const v=full?205:158;
    const x=g.put("server","a",full?-145:-105,v,i===2?"A "+S.pa+"%":i===5?"A "+S.est+"%":"서버 A",{st:a&&!probability?"bad":"ok",h:72}),
      y=g.put("server","b",full?0:105,v,i===2||i===5?"B 20%":"서버 B",{st:b&&!probability?"bad":"ok",h:72});
    g.edge(x,mid,a&&!probability,a&&!probability);g.edge(y,mid,b&&!probability,b&&!probability);return g;
  }
  // 끌기와 키보드 선택이 같은 data-set 경로로 문을 채워요.
  function assembly(S){
    const names=["빈칸","AND","OR"];
    const sources=gates.map((t,i)=>'<button type="button" draggable="true" style="cursor:grab" data-set="tool" data-val="'+i+'" aria-pressed="'+(S.tool===i)+'" ondragstart="event.dataTransfer.setData(&quot;text/plain&quot;,&quot;gate'+i+'&quot;)">'+t+'</button>').join("");
    const slots=["upper","lower"].map((k,i)=>`<button type="button" style="border:2px dashed currentColor" data-run="${k}" ondragover="event.preventDefault()" ondrop="event.preventDefault();const t=event.dataTransfer.getData('text/plain');if(/^gate[01]$/.test(t)){this.dataset.text=t.slice(-1);this.click()}">${i?"아래":"위"} · ${names[S[k]+1]}</button>`).join("");
    return explain('<div class="picks">'+sources+'</div>'+GAP+'<div class="picks">'+slots+'</div>',
      S.lower<0||S.upper<0?"문을 빈칸으로 끌거나 문을 고른 뒤 칸을 눌러요.":S.lower!==0?"서버 한 대만 멈춰도 대출이 끊길까요?":S.upper!==1?"정전 하나만으로도 멈춰야 해요.":"완성했어요! 정전 또는 두 서버의 동시 고장이에요.");
  }
  const fta=lesson("fta","고장 나무","대출이 끊긴 까닭을 위에서 아래로 찾아요.","FTA 결함수 AND OR 최소 컷셋 단일 고장점",
    {gate:0,both:0,pa:10,cut:0,power:1,est:10,tool:0,upper:-1,lower:-1},[
    step("맨 위 사건","어떤 일을 막고 싶나요","뿌리를 찾아 내려가듯 결과에서 원인으로 거슬러 가는 그림이 <b>고장 나무(FTA)</b>예요. 맨 위에 ‘요청할 때 대출 불가’를 놓아요.",
      null,"여기서는 단말기가 멀쩡하다고 봐요. 서버 쪽 문제와 정전을 따로 살펴볼 거예요.",tree,()=>[["범위","대출 요청 한 번",1]]),
    step("논리 문","둘 다일까요, 하나라도일까요","아래 원인을 잇는 규칙이 <b>논리 문</b>이에요. 그리고(AND)는 둘 다, 또는(OR)는 하나 이상이면 위 사건이 일어나요.",
      S=>explain(choose(S,"gate","문을 바꿔 그려요",gates)+choose(S,"both","멈춘 서버",["A만","A와 B"]),S.gate||S.both?"조건을 채워 대출이 끊겨요.":"B가 살아 있어 AND 조건을 채우지 않아요."),
      "서버 한 대만 살아도 충분한 구조라면 고장 두 개를 AND로 이어요.",tree,S=>[["문",gates[S.gate],1]]),
    step("확률 올리기","겹치는 부분은 한 번만 세요","두 서버가 독립으로 고장 난다고 봐요. AND는 두 확률을 곱해요. OR는 더한 뒤 둘 다 고장 날 확률을 한 번 빼요.",
      S=>explain(choose(S,"gate","계산할 문",gates)+slide(S,"pa","A 고장 확률"),(S.gate?S.pa+"% + 20% − ":"")+percent(S.pa/100*.2)+(S.gate?" = "+percent(combine(S.pa/100,.2,1)):"가 두 고장이 겹칠 확률이에요.")),
      "같은 원인이 두 갈래에 걸쳐 있으면 독립으로 곱하기 전에 그 원인을 따로 꺼내요.",tree,
      S=>[["위 사건 확률",percent(combine(S.pa/100,.2,S.gate)),1]]),
    step("최소 묶음","원인 하나를 빼 보세요","이제 두 서버 중 하나만 살아도 돼요. 공용 전원이 켜져 있을 때 대출을 끊는 가장 작은 원인 묶음인 <b>최소 컷셋</b>을 찾아요.",
      S=>explain(choose(S,"cut","남겨 둔 고장",["A와 B","A만","B만"]),S.cut?"한 대가 남아 대출할 수 있어요.":"둘 다 멈췄어요. 어느 하나를 빼도 대출이 가능해져요."),
      "최소라는 말은 그 묶음에서 더 뺄 수 없다는 뜻이에요. 다른 묶음보다 개수가 많아도 돼요.",tree,
      S=>[["대출",S.cut?"가능":"불가",1]]),
    step("한 곳의 고장","전원 하나가 길을 막아요","서버 두 대는 멀쩡해요. 두 대가 같은 전원을 쓰면 정전 하나가 <b>단일 고장점</b>을 드러내요.",
      S=>explain(choose(S,"power","공용 전원",["켜짐","정전"]),S.power?"위쪽 OR 문에 정전만 들어와도 대출이 끊겨요.":"전원이 들어오고 서버도 둘 다 일해요."),
      "목록에 서버만 두 줄 적으면 함께 쓰는 전원이 잘 안 보여요. 배선도와 대조해 봐요.",tree,S=>[["정전만으로 중단","가능",1]]),
    step("어림값","숫자를 바꿔도 남는 가지","A와 B 자체 고장, 정전은 서로 독립이라고 봐요. B는 20%, 정전은 5%예요. A의 추정값을 바꿔 봐요.",
      S=>explain(slide(S,"est","A 고장 확률",50),"두 서버 고장은 "+percent(S.est/100*.2)+"예요. 정전을 합치면 <b>"+percent(outage(S.est/100,.2,.05))+"</b>예요."),
      "A가 고장 날 확률을 0으로 잡아도 정전 가지가 남아요. 수치가 불확실해도 이 약점은 보여요.",tree,
      S=>[["대출 불가",percent(outage(S.est/100,.2,.05)),1]]),
    step("나무 조립","두 문을 제자리에 놓아요","아래 문은 서버 A와 B의 고장을 묶어요. 위 문은 그 결과와 정전을 묶어요. 서버 한 대로도 충분하지만 정전이면 두 대 다 못 써요.",
      assembly,"완성한 뒤에는 정전만 생긴 경우와 A만 멈춘 경우를 각각 따라가 보세요.",tree,
      S=>[["채운 문",Number(S.lower>=0)+Number(S.upper>=0)+" / 2",1]])
  ]);

  for(const slot of ["upper","lower"]){
    fta.acts[slot]=(S,value)=>{ S[slot]=value===undefined?S.tool:Number(value); };
  }

  // 대출 중단 뒤 로컬 기록, 종이 대장 순으로 시도해요.
  const paths=(a,b)=>[a,(1-a)*b,(1-a)*(1-b)];
  const start=outage(.1,.2,.05);
  const results=["기기 기록","종이 대장","대출 포기"];
  const shares=S=>paths(S.local/100,S.paper/100);
  const plans=[[.8,.5],[.9,.5],[.8,.8]];
  function branches(S){
    const i=S.step,g=picture(),v=i===6?paths(...plans[S.plan]):shares(S);
    const root=g.put("server","out",-166,-30,"서버 중단",{st:"bad",h:82},true);
    if(!i){
      g.edge(g.put("person","guest",-40,70,"대출 요청",{h:85}),root,true);
      g.edge(root,g.put("laptop","local",104,0,"대체 기록"),false);return g;
    }
    const manual=g.put("person","staff",0,55,"직원",{h:72,m:"sun"});
    const first=g.put("laptop","local",0,-130,i===1?"기기 성공":percent(v[0]),{},true);
    g.edge(root,first,i===1?!S.route:v[0]>0);
    g.edge(root,manual,i===1?!!S.route:v[0]<1,true);
    if(i===1)return g;
    const second=g.put("doc","paper",155,-68,"종이 "+percent(v[1]),{h:60,w:48},true);
    const last=g.put("person","guest",155,130,"포기 "+percent(v[2]),{m:"bad",h:72});
    g.edge(manual,second,v[1]>0);g.edge(manual,last,v[2]>0,true);return g;
  }
  const eta=lesson("eta","일이 번지는 갈래","서버가 멈춘 뒤에도 책을 빌릴 길을 찾아요.","ETA 사건 나무 조건부 확률",
    {route:0,local:80,paper:50,extra:0,plan:0},[
    step("시작 사건","여기서부터 앞으로 읽어요","갈림길 지도처럼 한 사건 뒤의 일을 펼친 그림이 <b>사건 나무(ETA)</b>예요. 대출 서버를 못 쓰게 된 순간부터 출발해요.",
      null,"앞에서 대출 불가라고 부른 건 서버를 통한 대출이에요. 이제 단말기에 따로 기록하는 방법도 살펴봐요.",branches,()=>[["시작","서버 이용 불가",1]]),
    step("첫 갈림길","기기에 따로 남길 수 있나요","서버가 응답하지 않으면 단말기에 기록을 남겨요. 한 번의 시도는 성공과 실패 중 한쪽으로 가요.",
      S=>explain(choose(S,"route","기기 기록",["성공","실패"]),S.route?"실패한 경우만 직원에게 가요.":"기기에 남겼으니 종이 대장은 쓰지 않아요."),
      "성공의 기준도 정해요. 여기서는 책 번호와 대출자 번호가 둘 다 남아야 성공이에요.",branches,
      S=>[["다음",S.route?"직원에게 요청":"대출 완료",1]]),
    step("길 따라 곱하기","남은 경우에서 다시 갈라져요","서버 중단 중 기기 기록이 실패한 경우에만 종이를 써요. 그중 종이 기록이 될 확률을 <b>조건부 확률</b>이라고 해요.",
      S=>explain(slide(S,"local","기기 성공")+slide(S,"paper","기기 실패 뒤 종이 성공"),"종이로 끝날 몫은 "+(100-S.local)+"% × "+S.paper+"% = <b>"+percent(shares(S)[1])+"</b>예요."),
      "앞 단계가 실패한 경우에 맞춰 다음 확률을 잡으면 두 장치가 독립이라고 가정할 필요가 없어요.",branches,
      S=>[["종이 대출",percent(shares(S)[1]),1]]),
    step("끝점 표","세 길을 더해 확인해요","서버가 멈춘 요청을 세 갈래로 나눠요. 한 요청은 한 곳에서만 끝나니 끝점의 몫을 더하면 100%예요.",
      S=>explain(slide(S,"local","기기 성공"),table(results,[shares(S).map(percent)])),
      "기기와 종이로 빌린 몫을 더하면 대출을 이어 간 비율이에요. 같은 건을 두 번 세지 않아요.",
      S=>columns(results,shares(S),1,percent,["acc","sun","bad"]),S=>[["합계",percent(shares(S).reduce((a,b)=>a+b)),1]]),
    step("나무 잇기","전체 요청에서 보면 얼마일까요","고장 나무에서 A 10%, B 20%, 정전 5%를 넣으면 서버 중단은 "+percent(start)+"예요. 이 값을 시작 확률로 써요.",
      S=>explain(slide(S,"paper","기기 실패 뒤 종이 성공"),"기기 성공 "+S.local+"%일 때 전체 중 포기는 "+percent(start)+" × "+percent(shares(S)[2])+" = <b>"+percent(start*shares(S)[2])+"</b>예요."),
      "두 나무에서 요청 한 번의 뜻과 중단 조건을 같게 맞춰야 해요.",
      S=>columns(["서버 중단","기기도 실패","결국 포기"],[start,start*(1-S.local/100),start*shares(S)[2]],start,percent,["steel","sun","bad"]),
      S=>[["전체 중 포기",percent(start*shares(S)[2]),1]]),
    step("한 길 더","포기 직전에 한 번 더 도와요","기기 성공 80%, 종이 성공 50%로 돌아가요. 두 방법이 다 안 된 사람에게 임시 대출증을 줘요. 그중 몇 명이 대출을 마칠지 바꿔 봐요.",
      S=>explain(slide(S,"extra","임시증 성공"),"서버 중단 중 포기가 "+percent(shares(S)[2])+"에서 "+percent(shares(S)[2]*(1-S.extra/100))+"로 바뀌어요."),
      "임시증이 같은 서버를 꼭 써야 한다면 중단 중에는 효과가 없어요. 보안 수업에서 다루는 본인 확인도 지켜야 해요.",
      S=>columns(["추가 전 포기","임시증 성공","남은 포기"],[1,S.extra/100,1-S.extra/100].map(x=>x*shares(S)[2]),Math.max(.01,shares(S)[2]),percent,["steel","acc","bad"]),
      S=>[["추가로 성공",percent(shares(S)[2]*S.extra/100),1]]),
    step("개선안 고르기","어느 길을 넓힐까요","기기 성공 80%, 기기 실패 뒤 종이 성공 50%에서 시작해요. 같은 비용으로 한쪽만 바꿔 포기를 줄여요.",
      S=>explain(choose(S,"plan","개선안",["그대로","기기 90%","종이 80%"]),["포기하는 몫이 10%예요.","10% 중 절반인 5%가 포기해요.","20% 중 20%인 4%가 포기해요. 세 안 중 가장 적어요."][S.plan]),
      "성공률이 얼마나 오르는지와 그 길까지 몇 명이 오는지를 함께 봐요.",branches,
      S=>[["중단 중 포기",percent(paths(...plans[S.plan])[2]),1]])
  ]);

  eta.enter=S=>{
    if(S.step===5){ S.local=80; S.paper=50; }
  };

  // 기존 레슨의 베타 근사 모형과 같은 방식으로 비교해요.
  const beta=S=>S.shared/20;
  const fail=b=>1-(1-.1*b)*(1-(.1*(1-b))**2);
  const common=S=>{
    const i=S.step,g=picture(),split=[S.feed,0,S.version,S.day,S.type,S.room][i];
    const source=["breaker","doc","chip","clock","doc","tower"][i];
    const labels=[["한 전원","별도 전원"],[],["같은 코드","다른 코드"],["동시 정비","다음 날"],["숫자로 읽기","글자로 읽기"],["한 방","다른 방"]][i];
    const x=g.put(source,"cause",split?-108:0,-110,labels[0],{open:1,m:"bad",t:.25},true);
    const y=split?g.put(source,"other",108,-110,labels[1],{open:0,m:"acc",t:.75},true):x;
    const a=g.put("server","a",-108,102,"A 정지",{st:i===3?"off":"bad"}),
      b=g.put("server","b",108,102,split?"B 가동":"B 정지",{st:split?"ok":i===3?"off":"bad"});
    g.edge(x,a,true,true);g.edge(y,b,true,!split);return g;
  };
  const count=k=>S=>[["가동 중",S[k]+" / 2대",1]];
  const ccf=lesson("ccf","함께 무너지는 이유","두 대에 함께 영향을 주는 원인을 찾아요.","공통 원인 고장 CCF 베타 비율 다양성 분리",
    {feed:0,shared:10,version:0,day:0,type:0,room:0},[
    step("같은 뿌리","한 번에 두 대가 꺼져요","한 멀티탭에 꽂은 두 전등처럼 서버도 한 가지 일 때문에 함께 멈출 수 있어요. 이를 <b>공통 원인 고장(CCF)</b>이라고 해요.",
      S=>explain(choose(S,"feed","첫 전원이 끊길 때",["전원 공유","전원 분리"]),S.feed?"두 번째 전원이 살아 B가 일해요.":"두 서버가 함께 꺼져요."),
      "같은 시각에 멈춘 기록은 단서예요. 정말 같은 원인인지는 전원 기록 등을 맞춰 봐야 해요.",common,count("feed")),
    step("베타 비율","한 대의 고장 중 몇 건일까요","A의 고장 20건 중 B도 같은 원인으로 멈춘 건을 세요. 이 몫으로 <b>베타(β)</b>를 어림해요.",
      S=>explain(slide(S,"shared","공통 원인으로 확인",20,0,1,"건"),S.shared+" ÷ 20 = <b>"+percent(beta(S))+"</b>예요. 나머지는 "+(20-S.shared)+"건이에요."),
      "연습용 기록이에요. 두 대의 기록을 섞어 한 사건을 중복해서 세지 않도록 기준을 정해요.",
      S=>columns(["공통 원인","그 밖의 원인"],[S.shared,20-S.shared],20,String,["bad","acc"]),S=>[["베타",percent(beta(S)),1]]),
    step("같은 코드","똑같이 틀릴 수도 있어요","같은 칩에 같은 프로그램을 복사했어요. 긴 책 번호에서 멈추는 오류가 있으면 같은 입력이 두 대를 멈춰요.",
      S=>explain(choose(S,"version","B에 넣을 프로그램",["같은 복사본","오류를 고친 판"]),S.version?"B는 긴 번호를 읽어요. 이 오류에 한해 함께 멈추지 않아요.":"기계가 둘이어도 같은 오류를 만나요."),
      "같은 부품의 설계 결함도 비슷해요. 어떤 조건에서 문제가 드러나는지 기록해요.",common,count("version")),
    step("정비 날짜","점검 시간이 겹치나요","점검을 받는 동안에는 서버를 꺼야 해요. A는 오늘 낮에 점검하고 내일은 다시 쓸 수 있어요.",
      S=>explain(choose(S,"day","B 점검 시작",["오늘 같은 시각","내일"]),S.day?"오늘은 B가 맡아요. 내일은 A가 돌아왔는지 먼저 봐요.":"오늘 두 대가 한꺼번에 쉬어요."),
      "계획한 정지는 고장 통계와 구분해요. 같은 정비 절차의 실수가 두 대에 반복될 가능성도 살펴요.",common,count("day")),
    step("다르게 만들기","다른 풀이로 같은 답을 구해요","A는 책 번호를 숫자로 바꾸다 앞의 0을 잃어요. B는 글자 그대로 읽게 해 봐요. 서로 다른 방식을 쓰는 걸 <b>다양성</b>이라고 해요.",
      S=>explain(choose(S,"type","‘007’을 읽는 B",["숫자로 변환","글자로 유지"]),S.type?"B는 007을 지켜요. A의 결과와 다르니 확인할 수 있어요.":"둘 다 7로 읽어 비교해도 오류가 안 보여요."),
      "두 구현이 잘못된 요구 사항을 공유하면 똑같이 틀릴 수 있어요. 결과가 다를 때의 처리도 정해요.",
      S=>{const g=common(S);g.L.slice(-2).forEach((l,j)=>l.text=j?(S.type?"B · 007":"B · 7"):"A · 7");return g;},
      S=>[["비교",S.type?"불일치":"같은 오답",1]]),
    step("공간 분리","누수가 어디까지 닿을까요","첫 방 천장에서 물이 새 그 방의 서버를 껐어요. 물이 다른 방으로 넘어가지 않는다면 B를 어디에 둘까요?",
      S=>explain(choose(S,"room","B의 자리",["첫 방","다른 방"]),S.room?"물이 닿지 않는 방에서 B가 일을 이어요.":"두 대가 같은 누수 범위에 들어가요."),
      "방을 나눠도 전선이 같은 통로를 지나면 한 곳의 손상에 같이 끊길 수 있어요.",common,count("room")),
    step("병렬의 한계","두 대로 줄인 몫이 얼마일까요","한 대의 고장 확률 10%를 공통 몫 c와 개별 몫 d로 나눠 어림해요. 공통 고장이 없을 때만 두 개별 고장이 겹칠 몫을 더해요.",
      S=>{const b=beta(S);return explain(slide(S,"shared","20건 중 공통 원인",20,0,1,"건"),
        "c는 "+percent(.1*b)+", d는 "+percent(.1*(1-b))+"예요. c + (1 − c) × d² = <b>"+percent(fail(b))+"</b>예요.");},
      "개별 고장끼리는 독립으로 놓은 간단한 근사예요. 베타가 100%면 병렬로 얻는 이득이 사라져요.",
      S=>columns(["한 대","독립 두 대","현재 두 대"],[.1,fail(0),fail(beta(S))],.1,percent,["steel","acc","bad"]),
      S=>[["베타",percent(beta(S)),0],["한 대 대비 감소",Number(((.1-fail(beta(S)))*100).toFixed(5))+"%p",1]])
  ]);
  return [fmea,fta,eta,ccf];
})();
