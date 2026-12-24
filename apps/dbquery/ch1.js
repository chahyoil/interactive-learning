"use strict";
const [PIPELINE,STATS_,SELEST,COSTMODEL,SCANS,IDXONLY]=(()=>{
  // 각 단계의 계산 결과를 설명과 그림, 계기판에서 함께 써요.
  const step=(n,h,b,run,r,legend=SIM)=>({
    n,h,k:"직접 해보기",b:"<p>"+b+"</p>",r,legend,
    c:S=>{const [control,note]=run(S); return ctl(control)+"<p>"+note+"</p>";},
    scene:S=>run(S)[2],hud:S=>run(S)[3]
  });
  const lesson=(id,title,sub,key,initial,steps,acts={})=>({
    id,title,sub,key,legend:SIM,init:()=>({step:0,...initial}),acts,
    goals:steps.map((s,i)=>[s.h,i]),steps,hud:S=>steps[S.step].hud(S)
  });
  const choose=(S,k,label,...opts)=>picks(label,k,opts,S[k]);
  const slide=(S,k,label,min,max,by,unit)=>range(label,k,S[k],min,max,by,num(S[k])+unit,num(min)+unit,num(max)+unit);
  const hud=(a,b,c,d)=>[[a,b,0],[c,d,1]];
  const rows=n=>num(n)+"줄", percent=n=>Number(n.toFixed(4))+"%";
  // 같은 물건은 장면을 옮겨도 같은 이름을 유지해요.
  const db=(label,o)=>["db","orders",label,o], screen=t=>["monitor","out","결과",{text:t,fs:16}];
  const doc=(id,label,m="white")=>["doc",id,label,{m,w:68,h:84}];
  const index=(label,o)=>["drawers","idx",label,o];
  function path(...nodes){
    const B=nodes.map(([art,id,,o],i)=>part(art,id,(i-(nodes.length-1)/2)*210,0,o));
    return {B,L:B.map((b,i)=>(i%2?above:under)(b,nodes[i][2])),
      W:B.slice(1).map((b,i)=>link(B[i],b,{flow:go2()}))};
  }
  function graph(names,values,marked,unit="",id="col",scale=Math.max(1,...values)){
    const B=chart(values,{id,sp:175,w:88,d:74,unit:190/scale,tone:i=>marked===i?"sun":"acc"});
    return {B,L:B.flatMap((b,i)=>[under(b,names[i]),above(b,num1(values[i])+unit,{tone:i===marked?"sun":"mute"})]),
      V:[[B[0].x,0,200]]};
  }
  const bins=[10,40,30,20], labels=["0~9","10~19","20~29","30~39"];
  const sum=(a,n)=>a.slice(0,n).reduce((x,y)=>x+y,0);
  const words=["SELECT 금액","FROM 주문","WHERE 수량 ≥ 2"], counts=[1,3,2,1,4];
  const pipeline=lesson("query-pipeline","문장이 실행되기까지","주문에서 수량이 2개 이상인 줄의 금액을 찾아요.","파서 재작성 뷰 플래너 실행기 EXPLAIN",
    {piece:0,view:0,paths:2,plan:0,pos:0,ex:0,engine:0},[
    step("조각 나누기","문장의 가지를 펼쳐 봐요","문장을 나무처럼 그려 봐요. <b>파서</b>는 문법을 살펴 구조를 만들어요. SELECT 금액 FROM 주문 WHERE 수량 &gt;= 2에서 각 부분을 짚어 보세요.",S=>{
      const i=S.piece, root=part("chip","parse",-190,0);
      const leaves=words.map((t,j)=>part("doc","leaf"+j,100,165-j*165,{w:60,h:76,m:i===j?"sun":"white"}));
      return [choose(S,"piece","어느 가지일까요?","금액","주문","수량 ≥ 2"),["보여 줄 열은 금액이에요.","읽을 표는 주문이에요.","수량이 1인 줄은 빠져요."][i],
        {B:[root,...leaves],L:[under(root,"파서"),...leaves.map((b,j)=>above(b,words[j],{tone:i===j?"sun":"mute"}))],
          W:leaves.map((b,j)=>link(root,b,{flow:i===j?go2():null}))},hud("문장","SELECT","역할",["출력","출처","조건"][i])];
    },null,EX),
    step("다시 쓰기","뷰 속에 숨은 표를 찾아요","저장한 질문에 이름을 붙인 <b>뷰</b>가 있어요. ‘묶음’은 주문에서 수량이 1+1 이상인 줄을 보여 줘요. 같은 뜻으로 다시 써 봐요.",S=>{
      const v=S.view, t=["묶음","수량 ≥ 1+1","수량 ≥ 2"][v];
      return [choose(S,"view","표현","뷰","뷰 풀기","계산까지"),["묶음에서 금액을 꺼내요.","원래 표와 조건이 드러났어요.","줄마다 더할 필요가 없어요."][v],
        path(doc("sql",v?"주문":"묶음"),doc("filter",t,"sun"),screen("금액")),hud("출처",v?"주문":"뷰","표현",t)];
    },"뷰를 푸는 재작성과 상수 계산은 서로 다른 단계에서 할 수도 있어요.",EX),
    step("후보 세기","읽는 길마다 두 갈래가 있어요","길을 고르는 <b>플래너</b>가 있어요. 이번에는 금액순으로도 정렬해요. 읽는 방법마다 정렬 방법 두 가지를 쓸 수 있다고 해 봐요.",S=>{
      const n=S.paths;
      return [pickN("읽는 방법","paths",[1,2,3],n,"가지"),n+" × 2 = <b>"+n*2+"가지</b>예요. 후보가 많아지면 견줄 일도 늘어요.",
        graph(seq(n,i=>"경로 "+(i+1)),seq(n,()=>2),n-1,"가지","route"),hud("읽기",n+"가지","전체",n*2+"가지")];
    }),
    step("길 고르기","같은 답을 더 싸게 구해요","정렬 없이 금액만 구해요. 표를 훑으면 예시 비용 80점, 색인을 따라가면 25점이에요. <b>실행 계획</b>으로 어느 쪽을 고를까요?",S=>{
      const i=S.plan;
      return [choose(S,"plan","읽는 길","표 훑기","색인 따라가기"),i?"55점을 아껴요. 결과로 남는 줄은 같아요.":"색인을 타는 후보보다 55점 높아요.",
        path(...(i?[index("색인")]:[]),db("주문"),screen("금액")),hud("내 선택",[80,25][i]+"점","최저","25점")];
    },"보통 예상 비용을 견줘요. 계산법은 버전마다 달라요.",EX),
    step("한 줄씩","다음 줄도 통과할까요?","<b>실행기</b>로 다섯 줄을 훑어 봐요. 수량은 차례로 1, 3, 2, 1, 4예요. 2 이상이면 금액을 내보내요.",S=>{
      const n=S.pos, v=counts[n-1], pass=counts.slice(0,n).filter(x=>x>=2).length;
      const B=counts.map((x,i)=>part("pack","item"+i,(i-2)*100,0,{text:String(x),w:72,h:52,m:i>=n?"card":x>=2?"sun":"off"}));
      return [act("walk",n===5?"처음으로":"한 줄 읽기"),n?"수량 "+v+(v>=2?"개라서 통과해요.":"개라서 건너뛰어요."):"상자 앞 숫자가 수량이에요.",
        {B,L:n?[above(B[n-1],n+"번째")]:[]},hud("확인",rows(n),"통과",rows(pass))];
    }),
    step("계획 보기","실행 전에 길을 엿봐요","sql 앱에서 읽어 본 <b>EXPLAIN</b>을 문장 앞에 붙여 봐요. 보통 SELECT를 직접 실행하지 않고 예상 계획을 보여 줘요.",S=>{
      const e=S.ex;
      return [choose(S,"ex","보고 싶은 것","SELECT","EXPLAIN SELECT"),e?"예상은 2줄이에요. 앞에서 센 3줄과 다르죠?":"금액 세 개를 돌려줘요.",
        e?path(doc("sql","SQL"),["chip","planner","플래너"],screen("예상 2줄")):path(db("주문"),screen("금액 3개")),hud("출력",e?"계획":"결과",e?"예상":"실제",rows(e?2:3))];
    },null,EX),
    step("두 제품","같은 길을 달리 적어요","PostgreSQL과 MySQL은 둘 다 계획을 보여 주지만, 보통 표 전체를 읽는 길을 적는 말이 달라요.",S=>{
      const t=S.engine?"ALL":"Seq Scan";
      return [choose(S,"engine","제품","PostgreSQL","MySQL"),S.engine?"표 형식의 type 칸에서 ALL을 찾아요.":"Seq Scan 옆에서 표 이름을 찾아요.",
        path(doc("sql","EXPLAIN"),["monitor","out","전체 훑기",{text:t}]),hud("대상","주문","표시",t)];
    },"출력 형식과 버전마다 달라요.",EX)
  ],{walk:S=>{S.pos=(S.pos+1)%6;}});

  const stats=lesson("table-stats","통계: 표를 요약한 숫자","가상의 주문표를 몇 가지 숫자로 줄여 봐요.","행 페이지 고유값 최빈값 히스토그램 표본 ANALYZE",
    {size:10000,col:0,status:0,bin:1,sample:100,added:3000,fresh:0,product:0},[
    step("표 크기","한 쪽에 몇 줄씩 담을까요?","책의 쪽수처럼 표 크기를 짐작하게 해 주는 숫자가 <b>통계</b>예요. dbengine 앱에서 본 페이지에 주문이 10줄씩 꽉 찬다고 해요.",S=>{
      const n=S.size/10;
      return [slide(S,"size","주문",1000,20000,1000,"줄"),rows(S.size)+" ÷ 10 = <b>"+num(n)+"페이지</b>예요.",
        path(db("주문",{h:50+n/16}),doc("stats",num(n)+"쪽","sun")),hud("행 수",rows(S.size),"페이지",num(n))];
    }),
    step("서로 다른 값","같은 값은 한 번만 세요","주문 1만 줄에 적힌 값을 중복 없이 세면 <b>고유값 수</b>가 돼요. 한 사람이 여러 번 주문하면 고객 수는 주문 수보다 작아요.",S=>{
      const n=[10000,500,4][S.col];
      return [choose(S,"col","어느 열을 셀까요?","주문 번호","고객","상태"),"한 값에 평균 "+rows(10000/n)+"이 모여요.",
        path(db("1만 줄"),index(num(n)+"종류",{c:2+S.col,r:5-S.col,open:S.col})),hud("고유값",num(n),"평균",rows(10000/n))];
    }),
    step("잦은 값","평균보다 자주 만나는 값","네 상태가 똑같이 많다면 각각 25%예요. <b>자주 나오는 값 목록</b>에 비율도 적어 두면 쏠림이 보여요.",S=>{
      const names=["완료","배송","대기","취소"], v=[60,20,15,5], p=v[S.status];
      return [choose(S,"status","상태",...names),"1만 줄 중 "+p+"%라서 평균보다 "+rows(Math.abs(p-25)*100)+(p>25?" 많아요.":" 적어요."),
        graph(names,v,S.status,"%","freq"),hud("비율",p+"%","주문",rows(p*100))];
    }),
    step("막대 읽기","금액대를 한 칸씩 읽어요","주문 100줄을 만 원 단위로 버림해 묶었어요. 구간마다 몇 줄인지 그린 그림을 <b>히스토그램</b>이라고 해요.",S=>{
      const i=S.bin;
      return [choose(S,"bin","금액대(만 원)",...labels),labels[i]+"만 원 칸에는 "+rows(bins[i])+"이 있어요. 칸 안의 정확한 금액은 몰라요.",
        graph(labels,bins,i,"줄","hist"),hud("합계","100줄","선택한 칸",rows(bins[i]))];
    },"여기서는 칸 너비가 같아요. 줄 수가 비슷하도록 경계를 잡는 제품도 있어요."),
    step("표본 뽑기","일부만 보면 얼마나 다를까요?","완료가 60%인 표에서 한 줄씩 뽑고 다시 넣어요. 이렇게 뽑은 <b>표본</b>으로 전체 비율을 어림해 봐요.",S=>{
      const r=rng(41), n=seq(S.sample,()=>r()<.6).filter(Boolean).length, p=n*100/S.sample;
      return [pickN("뽑는 횟수","sample",[10,100,1000],S.sample,"번"),n+"번 완료가 나왔어요. 전체와 "+num1(Math.abs(p-60))+"%p 차이예요.",
        graph(["전체","표본"],[60,p],1,"%","sample",100),hud("전체","60%","표본",percent(p))];
    }),
    step("낡은 통계","취소 주문만 더 들어왔어요","1만 줄 중 취소는 500줄이었어요. 통계를 그대로 두고 취소 기록을 더해 보세요. 지금 줄 수에 옛 비율 5%를 곱하면 어떨까요?",S=>{
      const a=S.added, old=(10000+a)*.05;
      return [slide(S,"added","추가 기록",0,10000,500,"줄"),"실제 취소는 "+rows(500+a)+"이에요. 예상과 "+rows(500+a-old)+" 차이가 나요.",
        graph(["옛 비율로 예상","실제"],[old,500+a],1,"줄","cancel"),hud("예상",rows(old),"실제",rows(500+a))];
    }),
    step("새로 재기","지금 표를 다시 조사해요","주문 2만 줄 중 취소가 10,500줄이에요. <b>ANALYZE</b>로 통계를 새로 모아 봐요. 여기서는 정확히 센다고 해요.",S=>{
      const p=S.fresh?52.5:5;
      return [choose(S,"product","제품","PostgreSQL","MySQL")+GAP+act("refresh",S.fresh?"옛 통계로":"ANALYZE "+(S.product?"TABLE ":"")+"orders"),
        S.fresh?"취소 비율을 다시 재니 실제와 맞아요.":"옛 비율이라 1,000줄로 예상해요.",
        path(db(S.product?"MySQL":"PostgreSQL"),doc("stats",S.fresh?"새 통계":"옛 통계",S.fresh?"sun":"off"),screen(p+"%")),hud("취소",p+"%","예상",rows(p*200))];
    },"보통 자동 갱신도 해요. 시점과 조사 방식은 설정과 버전마다 달라요.")
  ],{refresh:S=>{S.fresh=1-S.fresh;}});

  const sel=lesson("selectivity","몇 줄이 나올지 어림하기","조건을 통과할 비율을 찾고 줄 수로 바꿔요.","선택도 범위 AND 독립 상관관계 예상 행 수",
    {hit:25,distinct:100,limitIndex:1,half:5,area:20,overlap:50,total:10000,answer:-1},[
    step("거름망","얼마나 통과하나요?","체에 남은 콩을 세듯 조건에 맞는 줄을 세요. 전체에서 이 줄들이 차지하는 비율이 <b>선택도</b>예요.",S=>{
      const n=S.hit;
      return [slide(S,"hit","통과한 줄",0,200,5,"줄"),n+" ÷ 200 = <b>"+percent(n/2)+"</b>예요. 나머지 "+rows(200-n)+"은 빠져요.",
        graph(["통과","탈락"],[n,200-n],0,"줄","sieve",200),hud("전체","200줄","선택도",percent(n/2))];
    }),
    step("같은 값","고객 한 명의 주문은 몇 줄일까요?","고객 번호가 빈 줄은 없고 주문 1만 줄이 고객마다 고르게 나뉘어요. 한 명을 찾을 때 선택도는 <b>1 ÷ 고유값 수</b>예요.",S=>{
      const d=S.distinct;
      return [pickN("고객 수","distinct",[10,100,500,1000],d,"명"),"1 ÷ "+num(d)+" = "+percent(100/d)+"예요. 1만 줄에 이 비율을 곱해요.",
        path(index(num(d)+"명",{open:d%7}),doc("customer","한 명"),screen(rows(10000/d))),hud("선택도",percent(100/d),"예상",rows(10000/d))];
    },"특정 고객에게 주문이 몰리면 그 고객의 빈도를 먼저 살펴요."),
    step("범위 더하기","경계 왼쪽 막대를 더해요","앞에서 본 100줄의 금액 분포예요. 금액이 기준보다 작은 주문을 찾아요. 기준과 같은 금액은 빼요.",S=>{
      const k=S.limitIndex+1,n=sum(bins,k),g=graph(labels,bins,-1,"줄","hist");
      g.B.forEach((b,i)=>b.m=i<k?"sun":"off");
      return [choose(S,"limitIndex","이 금액 미만","10만","20만","30만","40만"),bins.slice(0,k).join(" + ")+" = "+rows(n)+"이에요. 전체가 100줄이라 "+n+"%예요.",
        g,hud("기준",k*10+"만 원","통과",rows(n))];
    }),
    step("칸 나누기","경계가 막대 안에 걸려요","10만 원 미만은 10줄이에요. 10만 원부터 20만 원 직전까지 40줄이 고르게 퍼졌다고 보고 일부만 더해요.",S=>{
      const k=S.half,n=40*k/10;
      return [slide(S,"half","10만 원에서 더 갈 폭",0,10,1,"만 원"),"10 + 40 × "+k+"/10 = "+rows(10+n)+"이에요.",
        graph(["첫 칸","둘째 칸 안쪽","둘째 칸 나머지"],[10,n,40-n],1,"줄","partial",40),hud("미만",10+k+"만 원","선택도",10+n+"%")];
    }),
    step("두 조건","한 번 거른 뒤 또 걸러요","배송 중인 주문이 20%예요. 지역과 배송 상태가 서로 영향을 주지 않는 <b>독립</b> 관계라고 보면 AND 조건은 두 비율을 곱해요.",S=>{
      const p=S.area;
      return [slide(S,"area","서울 주문",10,100,10,"%"),"서울 "+rows(p*100)+" 중 20%를 남겨요. "+p+"% × 20% = "+p/5+"%예요.",
        path(db("1만 줄"),doc("area","서울 "+p+"%"),screen(rows(p*20))),hud("선택도",p/5+"%","예상",rows(p*20))];
    }),
    step("얽힌 열","서울에서만 배송이 밀렸다면?","1만 줄 중 서울은 2천 줄, 전체 배송 중 비율은 20%예요. 서울 안에서 배송 중인 비율을 바꿔 독립 가정을 시험해 봐요.",S=>{
      const n=S.overlap*20;
      return [slide(S,"overlap","서울 안의 배송 중 비율",0,100,10,"%"),n===400?"전체와 같은 비율이라 예상이 맞아요.":"독립으로 보면 400줄이에요. 실제보다 "+rows(Math.abs(n-400))+(n>400?" 적게":" 많게")+" 잡았어요.",
        graph(["독립 가정","실제"],[400,n],1,"줄","corr",2000),hud("예상","400줄","실제",rows(n))];
    }),
    step("직접 계산","비율을 줄 수로 바꿔 봐요","금액 20만 원 미만이 50%, 취소가 5%예요. 두 조건이 독립일 때 둘 다 맞는 줄 수를 골라 보세요.",S=>{
      const n=S.total/40;
      return [pickN("전체","total",[10000,20000],S.total,"줄")+GAP+choose(S,"answer","예상",rows(n*2),rows(n),rows(n*22)),
        S.answer<0?"전체 줄 수에 두 비율을 차례로 곱해요.":(S.answer===1?"맞아요. ":"다시 봐요. ")+num(S.total)+" × 0.5 × 0.05 = "+rows(n)+"이에요.",
        path(db(rows(S.total),{h:S.total/125}),doc("area","두 조건"),screen(S.answer<0?"?":rows([2,1,22][S.answer]*n))),hud("전체",rows(S.total),"조건","AND")];
    })
  ]);

  // 가상의 1만 줄, 1천 페이지. 0~2천 줄에서 두 줄씩 같은 페이지에 있어요.
  const methods=["순차","인덱스","비트맵"];
  const costs=(n,random=4)=>[1000+10000*.01,10+n*random+n*.1,100+Math.ceil(n/2)*2+n*.1].map(x=>+x.toFixed(2));
  const best=v=>v.indexOf(Math.min(...v));
  const comparison=(n,control,note,mark,random=4)=>{
    const v=costs(n,random), low=Math.min(...v);
    const winners=methods.filter((m,i)=>v[i]===low).join("·");
    const g=graph(methods,v,mark??best(v),"점","cost");
    if(mark==null) v.forEach((cost,i)=>{
      if(cost===low){g.B[i].m="sun"; g.L[2*i+1].tone="sun";}
    });
    return [control,note(v,winners),g,hud("맞는 줄",rows(n),"최저 비용",num1(low)+"점")];
  };
  const vote=(S,n,key)=>comparison(n,choose(S,key,"내 선택",...methods),(v,w)=>S[key]<0?"막대 위 예시 점수가 가장 작은 길을 찾아요.":
    (v[S[key]]===Math.min(...v)?"맞아요. ":"다시 골라 봐요. ")+w+" 경로가 가장 싸요.",S[key]);
  const example="이 장의 비용은 예시 점수예요. 보통 장치와 설정에 따라 달라지고 버전마다 계산법도 달라요.";
  const cost=lesson("cost-model","비용은 어떻게 셀까","읽는 일과 줄을 다루는 일에 예시 점수를 매겨요.","순차 무작위 페이지 비용 CPU SSD 플래너",
    {pages:20,cpu:1,found:100,pairs:50,weight:4,mult:1,vote:-1},[
    step("읽기 단가","옆 쪽과 먼 쪽을 견줘요","책을 앞에서부터 읽는 것처럼 이어 읽는 <b>순차 읽기</b>는 보통 싸요. 여기선 한 쪽에 1점, 여기저기 뛰는 <b>무작위 읽기</b>는 4점으로 쳐요.",S=>{
      const p=S.pages;
      return [slide(S,"pages","읽을 페이지",5,100,5,"쪽"),p+"쪽이면 "+p+" × 4 = "+p*4+"점으로, 이어 읽을 때보다 "+p*3+"점 더 들어요.",
        graph(["순차","무작위"],[p,p*4],1,"점","io",400),hud("순차",p+"점","무작위",p*4+"점")];
    },example),
    step("줄 처리","쪽을 읽고 조건도 검사해요","가상 주문 1만 줄이 1천 쪽에 있어요. 전부 훑으면 읽기 1천 점에 <b>줄 처리 비용</b>도 더해요. 100줄당 예시 점수를 바꿔 봐요.",S=>{
      const c=S.cpu*100;
      return [pickN("100줄당 처리","cpu",[1,2,5,10],S.cpu,"점"),"100줄 묶음이 100개예요. 1,000 + "+num(c)+" = "+num(1000+c)+"점이에요.",
        graph(["읽기","처리","합계"],[1000,c,1000+c],2,"점","work"),hud("처리",num(c)+"점","순차 합계",num(1000+c)+"점")];
    }),
    step("점프 비용","한 줄 찾을 때마다 뛰어요","같은 표의 인덱스를 따라가요. 예시로 시작 10점에 맞는 줄마다 표를 찾아가는 4점과 인덱스 확인 등 0.1점을 더해요.",S=>{
      const n=S.found,v=costs(n)[1];
      return [slide(S,"found","맞는 줄",10,500,10,"줄"),"10 + "+n+" × 4.1 = "+num1(v)+"점이에요. 같은 쪽도 다시 읽는 셈이에요.",
        path(index("시작 10점",{open:n/10%16}),db(n+"번 점프"),screen(num1(v)+"점")),hud("무작위",num(n*4)+"점","인덱스",num1(v)+"점")];
    }),
    step("묶어 읽기","한 쪽에 두 줄씩 모아요","비트맵은 위치를 모으는 데 예시로 100점이 들어요. 맞는 두 줄마다 한 쪽을 2점에 읽고 줄마다 0.1점을 더해요.",S=>{
      const n=2*S.pairs;
      return [slide(S,"pairs","맞는 줄이 있는 쪽",5,500,5,"쪽"),"100 + "+S.pairs+" × 2 + "+num(n)+" × 0.1 = "+num1(costs(n)[2])+"점이에요.",
        graph(["준비","쪽 읽기","줄 처리"],[100,n,n*.1],1,"점","bitmap"),hud("맞는 줄",rows(n),"비트맵",num1(costs(n)[2])+"점")];
    }),
    step("저장 장치","뛰어 읽기가 싸지면요?","100줄을 찾아요. 순차는 1,100점으로 두고 인덱스의 점프 단가만 내려 보세요. SSD에서는 보통 기계식 디스크보다 점프 부담이 작아요.",S=>
      comparison(100,slide(S,"weight","점프 한 번",1,5,1,"점"),(v,w)=>"인덱스는 20 + 100 × "+S.weight+" = "+v[1]+"점이에요. 최저는 "+w+"예요.",1,S.weight),example),
    step("점수 단위","두 배면 시간도 두 배일까요?","비용은 후보끼리 견주는 <b>상대 점수</b>예요. 100줄을 찾을 때 세 길의 예시 점수에 같은 수를 곱해 보세요.",S=>{
      const v=costs(100).map(x=>x*S.mult);
      return [pickN("점수 배율","mult",[1,2,5],S.mult,"배"),"비트맵이 그대로 가장 싸요. "+num(v[2])+"점만 보고 몇 초 걸릴지는 몰라요.",
        graph(methods,v,2,"점","cost",5500),hud("단위","점","최저",num(v[2])+"점")];
    }),
    step("최저 고르기","플래너가 되어 골라 봐요","1만 줄 중 20줄이 맞아요. 예시 점수는 순차 1,100점, 인덱스 10 + 4.1 × 줄 수, 비트맵 100 + 1.1 × 줄 수예요.",S=>vote(S,20,"vote"),"결과를 끝까지 읽는다고 봐요. 일부만 받으면 첫 줄을 빨리 내는 길이 유리할 수도 있어요.")
  ]);
  // 작은 페이지 모형. 인덱스 순서에서 중복을 없애고 페이지 번호로 정렬해요.
  const jumps=[6,2,6,4], ordered=[...new Set(jumps)].sort((a,b)=>a-b);
  function walkPages(S,k,list,label){
    const n=S[k],seen=list.slice(0,n),last=seen[n-1];
    const B=seq(6,i=>part("pack","pg"+i,(i-2.5)*88,0,{text:String(i+1),w:68,d:78,h:40,m:i+1===last?"sun":seen.includes(i+1)?"acc":"off"}));
    const L=n?[under(B[last-1],"지금 "+last+"쪽")]:[under(B[0],"첫 쪽")],W=[];
    if(list===jumps){
      const idx=part("drawers","idx",-160,-180,{c:4,r:1,h:54,open:n-1});
      B.push(idx); L.push(above(idx,"색인 순서"));
      if(n) W.push(link(idx,B[last-1],{turn:"x",flow:go2()}));
    }else if(list===ordered){
      // 페이지별 표시를 실제 페이지와 나란히 놓아요.
      for(let i=0;i<6;i++){
        const hit=list.includes(i+1);
        const flag=part("pack","bit"+i,(i-2.5)*88,-140,{text:hit?"1":"0",m:hit?"sun":"off"});
        B.push(flag);
        if(hit) W.push(link(flag,B[i],{flow:last===i+1?go2():null}));
      }
      L.push(above(B[6],"방문 표시"));
    }
    return [slide(S,k,label,0,list.length,1,"번"),n?"읽은 순서는 "+seen.join(" → ")+"예요.":"오른쪽으로 밀어 첫 페이지를 읽어요.",
      {B,L,W},hud("방문",n+"번","서로 다른 쪽",new Set(seen).size+"쪽")];
  }
  const scans=lesson("scan-methods","표를 읽는 방법들","페이지를 따라 걷고 가장 싼 길이 바뀌는 지점을 찾아요.","순차 스캔 인덱스 스캔 비트맵 스캔 PostgreSQL 교차점",
    {seqRead:2,jump:3,sorted:1,small:10,bound:26,large:1200,rate:900},[
    step("순차 스캔","앞쪽부터 끝까지 훑어요","책을 통째로 훑듯 <b>순차 스캔</b>은 표를 쭉 읽어요. 여섯 쪽 중 2, 4, 6쪽에만 답이 있어도 전부 찾으려면 끝까지 가요.",S=>walkPages(S,"seqRead",[1,2,3,4,5,6],"이어 읽기")),
    step("인덱스","색인이 가리키는 쪽으로 뛰어요","<b>인덱스 스캔</b>은 색인에서 위치를 얻고 표로 가요. 맞는 네 줄의 위치가 색인 순으로 6, 2, 6, 4쪽이에요. 다시 가는 쪽을 찾아요.",S=>walkPages(S,"jump",jumps,"위치 따라가기"),"이미 메모리에 있는 쪽은 디스크에서 다시 가져올 필요가 없어요."),
    step("비트맵","표시부터 하고 번호순으로 가요","PostgreSQL의 <b>비트맵 스캔</b>은 위치를 먼저 모아요. 6쪽에 두 줄이 있어도 그 쪽을 한 번 열어 함께 살펴요.",S=>walkPages(S,"sorted",ordered,"표시한 쪽 읽기"),"보통 페이지 순서로 찾아가요. 색인에 있던 값 순서는 보장되지 않아요."),
    step("적은 줄","몇 줄만 찾을 때 유리한 길","다시 주문 1만 줄, 1천 쪽이에요. 예시로 순차는 1,100점, 인덱스는 10점부터, 비트맵은 100점부터 시작해요.",S=>
      comparison(S.small,slide(S,"small","맞는 줄",2,60,2,"줄"),(v,w)=>"줄마다 각각 4.1점과 1.1점을 더해요. "+(v[1]===v[2]?"두 길이 같아요.":"지금은 "+w+" 쪽이 싸요.")),example),
    step("첫 교차점","준비 비용 차이를 메워 봐요","인덱스가 처음엔 90점 싸지만 줄마다 3점 더 들어요. 두 비용이 만나는 <b>교차점</b>을 찾아보세요.",S=>{
      const n=S.bound,a=costs(n).slice(1),diff=90-3*n;
      return [slide(S,"bound","맞는 줄",10,50,2,"줄"),"90 − 3 × "+n+" = "+diff+"점이에요. "+(diff===0?"두 길이 같아요!":diff>0?"줄 수를 늘려 봐요.":"줄 수를 줄여 봐요."),
        graph(methods.slice(1),a,diff===0?-1:best(a),"점","pair",220),hud("선택도",percent(n/100),"차이",Math.abs(diff)+"점")];
    }),
    step("많은 줄","표를 다 읽어도 이득일까요?","비트맵도 읽을 쪽이 늘수록 비싸져요. 두 줄씩 한 쪽에 있고, 예시 비용은 100 + 1.1 × 줄 수예요. 순차 1,100점과 견줘요.",S=>
      comparison(S.large,slide(S,"large","맞는 줄",200,2000,100,"줄"),(v,w)=>"비트맵은 "+num(v[2])+"점이에요. "+w+" 스캔이 가장 싸요.")),
    step("몇 %부터","순차가 처음 이기는 비율은요?","예시 표에서 1,100 &lt; 100 + 1.1 × 줄 수를 풀면 909.09…줄을 넘어야 해요. 두 줄씩 늘려 처음 순차가 이기는 곳을 찾아요.",S=>{
      const n=S.rate,v=costs(n);
      return [range("선택도","rate",n,880,940,2,percent(n/100),"8.8%","9.4%"),n===910?"맞아요! 910 ÷ 10,000 = 9.1%예요.":n<910?"아직 비트맵이 싸요. 조금 더 올려요.":"순차가 싸요. 처음 이기는 곳까지 내려 봐요.",
        graph(["순차","비트맵"],[1100,v[2]],n>=910?0:1,"점","cross"),hud("예상",rows(n),"점수 차이",num1(Math.abs(1100-v[2])))];
    },"9.1%는 이 예시에서만 나와요. 줄이 흩어진 정도와 메모리, 제품 버전에 따라 달라요.")
  ]);

  const lookup=(covered,text)=>path(index("보조 인덱스",{open:covered?1:6}),...(covered?[]:[db("원본 확인")]),screen(text));
  const only=lesson("index-only","인덱스만 읽고 끝내기","필요한 열과 줄을 볼 수 있는지 확인해요.","인덱스 온리 스캔 가시성 VACUUM InnoDB 기본 키",
    {field:0,filter:0,visible:8,inn:0,pages:40,width:8,scenario:0,pick:-1},[
    step("열 찾기","목차에서 답을 찾을 수 있나요?","책의 목차에 제목과 쪽수가 있으면 본문을 안 펴도 돼요. 고객과 금액을 담은 인덱스에서 고객별 주문을 찾아요. 필요한 열이 다 있는지 보세요.",S=>{
      const ok=S.field!==2,t=["금액","고객·금액","주소"][S.field];
      return [choose(S,"field","가져올 열","금액","고객과 금액","주소"),ok?"열은 충분해요. 이제 이 줄을 볼 수 있는지 확인해요.":"주소가 빠져서 원본이 필요해요.",
        lookup(ok,t),hud("요청",t,"빠진 열",ok?"없음":"주소")];
    },null,EX),
    step("조건 확인","화면에 안 보이는 열도 필요해요","금액만 출력해도 WHERE에 쓰는 열을 검사해야 해요. 고객과 금액만 담은 인덱스로 어떤 조건을 확인할 수 있을까요?",S=>{
      const ok=!S.filter;
      return [choose(S,"filter","조건","고객 = 7","상태 = 취소"),ok?"고객과 금액이 둘 다 있어요.":"취소인지 보려면 상태를 읽어야 해요.",
        lookup(ok,"금액"),hud("조건 열",ok?"고객":"상태","열 충족",ok?"예":"아니요")];
    },null,EX),
    step("볼 수 있는 줄","표를 다시 확인하는 까닭","PostgreSQL의 <b>인덱스 온리 스캔</b>도 가시성 지도를 봐요. 한 쪽의 줄을 다 볼 수 있다는 표시가 없으면 표에서 확인해요.",S=>{
      const n=S.visible;
      return [slide(S,"visible","대상 10쪽 중 표시된 쪽",0,10,1,"쪽"),"표에서 확인할 곳은 10 − "+n+" = "+(10-n)+"쪽이에요.",
        graph(["표시 있음","표 확인"],[n,10-n],0,"쪽","visible",10),hud("대상","10쪽","표 확인",10-n+"쪽")];
    },"VACUUM은 조건이 맞는 페이지에 이 표시를 해 줄 수 있어요."),
    step("기본 키","따로 넣지 않은 번호가 있어요","MySQL InnoDB에서 주문 번호는 <b>기본 키</b>예요. 고객으로 만든 보조 인덱스에도 기본 키가 들어가요. 고객으로 찾고 한 열을 꺼내 봐요.",S=>{
      const ok=S.inn===0;
      return [choose(S,"inn","가져올 열","주문 번호","금액"),ok?"번호를 따로 추가하지 않아도 열이 갖춰져요.":"금액은 기본 키로 원본을 찾아가야 해요.",
        lookup(ok,ok?"주문 번호":"금액"),hud("기본 키","주문 번호","열 충족",ok?"예":"아니요")];
    },"기본 키도 공간을 차지해요. 줄의 최신 상태를 확인하러 원본을 볼 때도 있어요.",EX),
    step("읽기 절약","표를 건너뛰면 몇 쪽이 줄까요?","인덱스 12쪽은 어느 쪽이든 읽어요. 필요한 열과 가시성 표시가 갖춰져서 표를 전혀 안 읽는 경우와 비교해 봐요.",S=>{
      const n=S.pages;
      return [slide(S,"pages","원래 더 읽던 표",0,120,10,"쪽"),"12 + "+n+" = "+(12+n)+"쪽에서 12쪽으로 바뀌어요.",
        graph(["표까지","인덱스만"],[12+n,12],1,"쪽","reads",132),hud("줄인 쪽",n+"쪽","절약률",percent(100*n/(12+n)))];
    }),
    step("공간 계산","한 줄의 차이가 쌓여요","인덱스 항목 1만 개가 각각 24바이트예요. 표를 덜 보려고 열을 더하면 저장할 양이 얼마나 늘까요?",S=>{
      const n=S.width*10000;
      return [pickN("항목마다 추가","width",[0,8,16,32],S.width,"바이트"),"1만 × "+S.width+"바이트만큼 늘어 총 "+bytes(240000+n)+"예요.",
        graph(["처음","추가 후"],[240,240+n/1000],1,"KB","space",560),hud("늘어난 양",bytes(n),"전체",bytes(240000+n))];
    },"열 데이터만 더한 예시예요. 빈 공간과 관리 정보에 따라 실제 크기는 달라요."),
    step("1장 정리","예상 줄 수로 길을 골라요","주소가 인덱스에 없어 표를 봐야 해요. 1만 줄에 선택도를 곱하고 앞에서 쓴 세 가지 예시 비용을 견줘 보세요.",S=>{
      const n=[10,500,1500][S.scenario];
      const result=vote(S,n,"pick");
      result[0]=choose(S,"scenario","선택도","0.1%","5%","15%")+GAP+result[0];
      result[1]="예상은 "+rows(n)+"이에요. "+result[1];
      return result;
    },example)
  ]);
  return [pipeline,stats,sel,cost,scans,only];
})();
