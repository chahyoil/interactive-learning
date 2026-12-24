"use strict";

const {RISKMX,REPAIR,SPARES,LIFETEST}=(()=>{
  const slide=(s,key,label,min,max,unit,inc=1)=>range(label,key,s[key],min,max,inc,s[key]+unit,min+unit,max+unit);
  const choose=(s,key,label,...opts)=>picks(label,key,opts,s[key]);
  const percent=v=>(100*v).toFixed(1)+"%";
  const step=(n,h,b,view,r)=>({
    n,h,k:"직접 해보기",b:"<p>"+b+"</p>",r,
    c:s=>{const {input,result}=view(s);return ctl(input)+"<p>"+result+"</p>";},
    hud:s=>view(s).hud,scene:s=>view(s).scene
  });
  const showResult=(input,result,scene,label,value)=>({input,result,scene,hud:[[label,String(value),1]]});
  const lesson=(id,title,sub,key,initial,steps)=>({
    id,title,sub,key,legend:EX+" "+SIM,real:"실제로는",
    init:()=>({step:0,...initial}),steps,goals:steps.map((v,i)=>[v.n,i]),
    hud:s=>steps[s.step].hud(s)
  });
  // 각 물체의 중심을 기준으로 간격을 두고, 이름표를 위아래로 나눠요.
  const display=(...items)=>{
    const B=items.map(([art,id,label,o],i)=>part(art,id,(i-(items.length-1)/2)*190,0,o));
    return {B,L:B.map((b,i)=>(i%2?under:above)(b,items[i][2]))};
  };
  const chip=(m="sun",label="부품")=>["chip","unit",label,{m,st:m==="bad"?"bad":"ok"}];
  const clock=(label,t)=>["clock","time",label,{t}];
  const screen=(label,text)=>["monitor","read",label,{text}];
  const bar=(id,label,h,m)=>["bar",id,label,{h:Math.max(2,h),m,grow:1}];
  const compare=(a,b,la,lb)=>{
    const scale=145/Math.max(a,b,1);
    return display(bar("left",la,a*scale,"acc"),bar("right",lb,b*scale,"sun"));
  };

  const band=v=>v>=12?"bad":v>=5?"sun":"green";
  const verdict=v=>v>=12?"먼저 줄여요":v>=5?"대책을 검토해요":"지켜봐요";
  const matrix=(p,d)=>{
    const B=[];
    for(let i=1;i<=5;i++)for(let j=1;j<=5;j++)
      B.push(part("bar","cell"+i+j,(i-3)*57,(3-j)*57,{w:53,d:53,h:i===p&&j===d?45:9,m:band(i*j)}));
    const marker=part("chip","unit",(p-3)*57,(3-d)*57,{w:48,d:48,h:18,z:45,m:"white",text:String(p*d),fs:15});
    return {B:[...B,marker],L:[{id:"prob",x:185,y:0,z:0,dy:32,text:"확률 5"},
      {id:"loss",x:0,y:-185,z:0,dy:-20,text:"피해 5"}]};
  };
  const riskControls=s=>slide(s,"chance","확률 등급",1,5,"")+slide(s,"damage","피해 등급",1,5,"");
  const RISKMX=lesson("riskmatrix","위험은 얼마나 클까","물이 새는 창고에서 무엇부터 옮길지 정해 봐요.","위험도 위험 표 확률 피해",
    {chance:2,damage:3,place:0,pair:0,action:0,first:1},[
    step("비 오는 날","같은 빗물도 피해가 달라요","우산이 젖을 때와 회로가 젖을 때를 떠올려 봐요. <b>위험</b>을 따질 땐 물이 샐 확률과 젖었을 때의 피해를 함께 봐요.",s=>{
      const v=s.place?5:1;
      return showResult(choose(s,"place","물이 떨어지는 곳","빈 상자","회로"),"한 해에 물이 샐 확률은 10%로 같아요. 피해는 "+v+"등급으로 잡았어요.",
        display(["bucket","water","빗물",{n:5}],s.place?chip("bad","젖은 회로"):["pack","box","빈 상자"]),"피해",v+"등급");
    }),
    step("위험 점수","두 등급을 곱해 봐요","확률과 피해를 각각 1부터 5까지 매겨요. 높을수록 자주 일어나거나 피해가 커요.",s=>{
      const v=s.chance*s.damage;
      return showResult(riskControls(s),`확률 ${s.chance} × 피해 ${s.damage} = <b>${v}점</b>이에요.`,
        display(bar("prob","확률",26*s.chance,"acc"),bar("loss","피해",26*s.damage,"sun"),screen("위험 점수",String(v))),"점수",v+"점");
    },"등급은 순서예요. 점수가 두 배라고 실제 손실도 두 배라는 뜻은 아니에요."),
    step("표에 놓기","12점이 되는 칸을 찾아요","<b>위험 표</b>에서 오른쪽 아래로 갈수록 확률이 높고 오른쪽 위로 갈수록 피해가 커요. 흰 칩을 움직여 봐요.",s=>{
      const v=s.chance*s.damage;
      return showResult(riskControls(s),v===12?"찾았어요! 두 등급을 서로 바꿔도 12점이에요.":`지금은 ${v}점이에요. 3과 4를 써 보세요.`,matrix(s.chance,s.damage),"위치",s.chance+" × "+s.damage);
    }),
    step("허용 기준","어디부터 조치할까요?","이 창고에서는 4점까지 초록, 5점부터 노랑, 12점부터 빨강이에요. 피해를 3으로 두고 경계를 찾아봐요.",s=>{
      const v=3*s.chance;
      return showResult(slide(s,"chance","확률 등급",1,5,""),`${v}점이에요. <b>${verdict(v)}.</b>`,matrix(s.chance,3),"판단",verdict(v));
    },"여기서 정한 경계는 예시예요. 사람이 다칠 수 있다면 점수만으로 허용을 정하지 않아요."),
    step("같은 점수","5점짜리 두 곳을 살펴봐요","상자가 자주 젖는 곳과 드물게 회로가 망가지는 곳이에요. 곱이 같으면 대책도 같을까요?",s=>{
      const p=s.pair?1:5,d=6-p;
      return showResult(choose(s,"pair","창고 안 두 곳","상자 선반","회로 선반"),s.pair?"한 번의 피해가 커요. 회로를 마른 곳으로 옮겨요.":"자주 젖어요. 물이 새는 틈을 찾아요.",matrix(p,d),"확률 × 피해",p+" × "+d);
    }),
    step("두 가지 길","새는 틈과 젖는 물건을 나눠 봐요","처음에는 확률 4, 피해 5예요. 틈을 메우면 확률이 2로, 방수함을 쓰면 피해가 2로 내려간다고 해요.",s=>{
      const p=s.action&1?2:4,d=s.action>=2?2:5;
      return showResult(choose(s,"action","대책","그대로","틈 메우기","방수함","둘 다"),`${p} × ${d} = ${p*d}점이에요. 처음보다 ${20-p*d}점 줄었어요.`,matrix(p,d),"남은 위험",p*d+"점");
    }),
    step("먼저 할 일","한 곳만 먼저 고른다면요?","같은 비용으로 한 곳의 위험을 없앨 수 있어요. 이번에는 점수가 가장 큰 곳부터 골라 봐요.",s=>{
      const scores=[4*3,2*5,3*2];
      return showResult(choose(s,"first","먼저 손볼 곳","천장","창틀","바닥"),s.first?"창틀은 10점, 바닥은 6점이에요. 천장과 비교해 봐요.":"맞아요. 천장이 4 × 3으로 가장 높아요.",
        display(...scores.map((v,i)=>bar("risk"+i,["천장","창틀","바닥"][i]+" "+v,v*11,i===s.first?"sun":"steel"))),"고른 곳",scores[s.first]+"점");
    })
  ]);

  more(KEEP["failure-rate"],{init:{hours:600,faults:3,run:60},goals:[["기록으로 구한 MTBF",0],["사용 시간 고르기",1]],steps:[
    step("운전 기록","멈춘 시간은 빼고 더해요","고쳐서 다시 쓰는 기계예요. 실제로 돌아간 시간을 더한 뒤 고장 횟수로 나누면 평균 고장 간격을 어림할 수 있어요.",s=>{
      const m=s.hours/s.faults;
      const B=seq(s.faults,i=>({id:"span"+i,x:(i-s.faults/2)*76,y:-30,z:0,w:66,d:60,h:12+145*m/1200,tone:"acc",grow:1}));
      return showResult(slide(s,"hours","총 운전 시간",300,1200,"시간",100)+slide(s,"faults","고장 횟수",1,6,"번"),
        `${s.hours} ÷ ${s.faults}로 MTBF는 ${num1(m)}시간이에요. 막대는 시간을 똑같이 나눈 모습이에요.`,{B,L:[above(B[0],"평균 "+num1(m)+"시간")]},"MTBF",num1(m)+"시간");
    }),
    step("사용 시간","열에 아홉은 끝까지 돌까요?","안정기처럼 고장률이 일정하다면 고장까지 걸리는 시간은 <b>지수 분포</b>를 따라요. 앞에서 구한 평균으로 생존 확률 90%를 넘겨 봐요.",s=>{
      const m=s.hours/s.faults,q=Math.exp(-s.run/m);
      const B=seq(12,i=>({id:"bt"+i,x:-216+i*36,y:-62,z:0,w:28,d:42,h:22+110*(Math.max(0,3-i)/3)**2+110*(Math.max(0,i-7)/4)**2,tone:i<3||i>7?"bad":"acc",grow:1}));
      const x=-90+140*s.run/150;
      const curve=B.map(b=>[b.x+14,-41,b.h+2]);
      const trace=curve.filter(([cx])=>cx<x+20);
      trace.push([x+20,-41,24]);
      B.push({id:"mot",...CYL,x,y:-60,z:24,w:40,d:40,h:26,tone:"sun"},{id:"gr",axis:"z",p:gearP(8,.18),rot:s.run/35,x:x+4,y:-56,z:50,w:32,d:32,h:10,tone:"dark"});
      const survival=(100*q).toFixed(2)+"%";
      return showResult(slide(s,"run","한 번에 쓸 시간",5,150,"시간",5),`평균 ${num1(m)}시간일 때 생존 확률은 ${survival}예요. ${q>.9?"목표를 넘었어요.":"시간을 줄여 봐요."}`,
        {B,W:[{p:curve,tone:"mute",over:1},{p:trace,tone:"sun thick",over:1}],L:[above(B.at(-1),"안정기 "+s.run+"시간")]},"생존",survival);
    },"욕조 곡선은 한 가지 예예요. 실제 기계가 어느 구간에 있는지는 고장 기록으로 살펴봐요.")
  ]});

  const machine=(st,label)=>["server","machine",label,{st}];
  const REPAIR=lesson("repair","고치는 시간까지","고장이 드문 기계와 금방 고치는 기계를 견줘 봐요.","가용도 MTTR 점검 예방 정비",
    {fix:5,up:100,interval:4,plan:0,mistake:2,loss:8,nines:1},[
    step("수리 시계","다시 켤 때까지 시간을 재요","경기 중 쉬는 시간처럼 기계도 멈춰 있는 시간이 있어요. 여기선 수리만 기다려요. 한 번 고치는 데 걸리는 평균을 <b>평균 수리 시간(MTTR)</b>이라 해요.",s=>
      showResult(slide(s,"fix","한 번 고치는 시간",1,20,"시간"),`같은 수리를 세 번 하면 총 ${3*s.fix}시간 멈춰요.`,
        display(machine("bad","고장"),clock(s.fix+"시간",s.fix/24),["server","restored","복구",{st:"ok"}]),"세 번 수리",3*s.fix+"시간")),

    step("가용도","필요할 때 쓸 수 있나요?","전체 시간 중 기계를 쓸 수 있는 몫이 <b>가용도</b>예요. 운전과 수리가 번갈아 이어진다고 해요.",s=>{
      const v=percent(s.up/(s.up+s.fix));
      return showResult(slide(s,"up","평균 운전",20,200,"시간",10)+slide(s,"fix","평균 수리",1,20,"시간"),
        `운전 ${s.up}시간을 전체 ${s.up+s.fix}시간으로 나누면 <b>${v}</b>예요.`,
        compare(s.up,s.fix,"운전 "+s.up,"수리 "+s.fix),"가용도",v);
    }),
    step("점검 간격","자주 살피면 얼마나 멈출까요?","24주 동안 정해진 간격마다 2시간씩 점검해요. 마지막 주에 예정된 점검도 세요.",s=>{
      const n=Math.floor(24/s.interval);
      const B=chart(seq(24,i=>(i+1)%s.interval?6:64),{sp:21,w:17,d:40,tone:i=>(i+1)%s.interval?"steel":"sun"});
      return showResult(slide(s,"interval","점검 간격",1,12,"주"),`노란 막대가 점검일이에요. ${n}번 × 2시간 = ${2*n}시간이에요.`,{B,L:[under(B[0],"1주"),under(B[23],"24주")]},"점검 정지",2*n+"시간");
    }),
    step("언제 고칠까","계획해서 멈추면 뭐가 달라질까요?","한 해에 점검 없이 쓰면 고장 3번, 미리 살피면 점검 6번에 고장 1번인 예예요. 점검은 2시간, 고장은 8시간 걸려요.",s=>{
      const n=s.plan?6:0,f=s.plan?1:3,total=2*n+8*f;
      return showResult(choose(s,"plan","정비 방식","고장 뒤 수리","미리 점검"),`점검 ${2*n}시간과 수리 ${8*f}시간을 합쳐 ${total}시간 멈춰요.`,
        display(["doc","sheet","점검 "+n+"번",{m:n?"sun":"off"}],machine("bad","고장 "+f+"번"),clock("정지 시간",total/30)),"한 해 정지",total+"시간");
    }),
    step("점검 실수","덮개를 닫기 전에 확인해요","점검 뒤 연결을 빠뜨릴 수도 있어요. 매번 따로 같은 확률로 실수할 때 여섯 번 중 한 번이라도 빠뜨릴 확률을 구해요.",s=>{
      const q=1-(1-s.mistake/100)**6;
      return showResult(slide(s,"mistake","한 번의 실수 확률",0,10,"%"),"100%에서 여섯 번 다 제대로 연결할 확률을 빼면 "+percent(q)+"예요.",
        display(chip("sun","연결부"),["monitor","read","누적 확률",{data:seq(7,i=>(1-(1-s.mistake/100)**i)*2),st:"busy"}]),"한 번 이상",percent(q));
    },"닫기 전에 연결 상태를 확인하고 다시 켠 뒤 작동을 살피는 절차를 넣을 수 있어요."),
    step("손익 비교","멈춘 시간에 값을 매겨요","고장 뒤 수리하면 24시간, 미리 점검하면 20시간 멈춰요. 미리 점검하는 쪽은 인건비가 20만 원 더 들어요.",s=>{
      const a=24*s.loss,b=20*s.loss+20;
      return showResult(slide(s,"loss","한 시간 손실",1,12,"만 원"),a===b?"두 비용이 같아요.":(a>b?"미리 점검하면 ":"고장 뒤 수리하면 ")+Math.abs(a-b)+"만 원 덜 들어요.",
        compare(a,b,"사후 "+a+"만","예방 "+b+"만"),"비용 차이",Math.abs(a-b)+"만 원");
    },"두 방법에서 똑같이 드는 비용은 뺐어요. 안전에 필요한 점검은 비용만으로 정하지 않아요."),
    step("한 해로 보면","99.9%도 멈출 때가 있어요","365일 내내 쓰는 기계예요. 한 해 8,760시간에 쓸 수 없는 비율을 곱해 봐요.",s=>{
      const rate=[99,99.9,99.99][s.nines],t=8760*(1-rate/100);
      return showResult(choose(s,"nines","가용도","99%","99.9%","99.99%"),`한 해에 약 ${Math.floor(t)}시간 ${Math.round(t%1*60)}분 멈춰요. 몇 번으로 나뉘는지는 알 수 없어요.`,
        display(machine("ok","운전"),clock("정지 시간",t/100),screen("가용도",rate+"%")),"정지",num1(t)+"시간");
    })
  ]);

  // 한 기간 동안 교체할 개수의 포아송 분포
  const mass=(mu,k)=>{
    let v=Math.exp(-mu);
    for(let i=1;i<=k;i++)v*=mu/i;
    return v;
  };
  const shortage=(mu,n)=>1-seq(n+1,i=>mass(mu,i)).reduce((a,b)=>a+b,0);
  const probability=v=>v<.0005?"0.1% 미만":percent(v);
  const storeRoom=(n,label)=>{
    const cabinet=part("drawers","cabinet",-150,0,{open:n?n-1:-1});
    const rack=part("pad","rack",100,0,{w:248,d:134});
    const B=[cabinet,rack,...seq(n,i=>part("pack","pack"+i,13+58*(i%4),i<4?-30:30,{z:10,m:"sun",text:String(i+1)}))];
    return {B,L:[above(cabinet,label),under(rack,"예비 "+n+"개")]};
  };
  const SPARES=lesson("spares","예비 부품 몇 개","다음 배송까지 쓸 부품을 창고에 채워 봐요.","포아송 재고 부족 창고",
    {days:20,count:2,stock:3,wait:10,local:1,pool:0,target:0},[
    step("평균 수요","다음 배송까지 몇 개가 필요할까요?","간식 통을 채우듯 고장 날 때마다 부품을 하나씩 꺼내요. 여러 기계를 합쳐 하루 평균 0.1개를 쓴다고 해요.",s=>{
      const v=s.days/10;
      return showResult(slide(s,"days","배송 간격",5,40,"일",5),`0.1 × ${s.days} = 평균 ${v}개예요. 실제로 꺼내는 수는 달라질 수 있어요.`,
        display(clock("배송 간격",s.days/45),["drawers","cabinet","창고",{open:0}],screen("평균 수요",String(v))),"평균",v+"개");
    }),
    step("몇 번 날까","평균 두 번이면 꼭 두 번일까요?","고장이 서로 독립이고 평균 발생률이 일정할 때 <b>포아송 분포</b>로 횟수별 확률을 구해요. 20일 평균은 2번이에요.",s=>{
      const B=chart(seq(9,i=>mass(2,i)),{unit:540,sp:53,w:42,tone:i=>i===s.count?"sun":"acc"});
      return showResult(slide(s,"count","고장 횟수",0,8,"번"),`왼쪽 0번부터 오른쪽 8번까지예요. 정확히 ${s.count}번일 확률은 ${probability(mass(2,s.count))}예요.`,
        {B,L:[above(B[s.count],s.count+"번")]},"정확히 "+s.count+"번",probability(mass(2,s.count)));
    }),
    step("모자랄 확률","마지막 하나를 써도 괜찮아요","20일 동안 새로 채우지 않아요. 필요한 수가 예비보다 많아야 모자라요.",s=>{
      const q=shortage(2,s.stock);
      return showResult(slide(s,"stock","예비 부품",0,8,"개"),`${s.stock}번까지의 확률을 더해 100%에서 빼요. ${s.stock+1}번부터 부족해요.`,
        storeRoom(s.stock,"평균 2개"),"부족 확률",probability(q));
    }),
    step("값과 시간","하나 더 둘 가치가 있을까요?","2개에서 3개로 늘리면 보관비가 3만 원 늘어요. 부족하면 한 번만 급히 받아요. 기다리는 동안 시간당 2만 원을 잃어요.",s=>{
      const v=mass(2,3)*2*s.wait;
      return showResult(slide(s,"wait","급한 배송 시간",1,20,"시간"),`딱 3개 필요할 때 기다림을 피해요. 평균 ${num1(v)}만 원을 아껴 보관비보다 ${v>3?"커요":"작아요"}.`,
        compare(3,v,"추가 보관비","줄어든 손실"),"평균 절약액",num1(v)+"만 원");
    }),
    step("창고 위치","같은 부품도 오는 시간이 달라요","교체 작업은 1시간이에요. 가까운 창고에 있으면 1시간, 먼 창고에 있으면 8시간 뒤에 도착해요.",s=>{
      const t=s.local?8:1;
      const a=part("drawers","cabinet",s.local?-240:-40,0,{open:0}),b=part("server","machine",180,0,{st:"bad"});
      return showResult(choose(s,"local","출발지","가까운 창고","먼 창고"),`배송 ${t}시간에 교체 1시간을 더해요.`,
        {B:[a,b],L:[above(a,"배송 "+t+"시간"),under(b,"고장")],W:[link(a,b,{flow:go2(t/3+1)})],V:[[-315,0,120],[230,0,0]]},"멈춘 시간",t+1+"시간");
    }),
    step("나눠 쓰기","남는 쪽에서 빌려 와요","두 작업장에 두 개씩 있어요. 가 작업장은 세 개, 나 작업장은 한 개가 필요해요. 같은 규격이라면 어떨까요?",s=>{
      const a=part("tower","siteA",-155,0,{st:s.pool?"ok":"off"}),b=part("tower","siteB",155,0);
      return showResult(choose(s,"pool","재고 사용","각자 쓰기","빌려주기"),s.pool?"나에서 가로 한 개를 보내면 둘 다 충분해요.":"가에는 한 개가 모자라고 나에는 한 개가 남아요.",
        {B:[a,b,part("pack","loan",s.pool?-55:55,0,{m:"sun"})],L:[above(a,"가 "+(2+s.pool)+"개"),under(b,"나 "+(2-s.pool)+"개")],W:s.pool?[link(b,a,{flow:go2()})]:[]},"부족",1-s.pool+"개");
    },"옮기는 시간과 비용도 따져요. 양쪽이 한꺼번에 많이 쓰면 나눠 쓰기도 어려워져요."),
    step("개수 정하기","목표를 지키는 최소 수를 찾아요","20일 평균 2개예요. 부족 확률을 5% 아래로 유지하면서 보관할 수를 최대한 줄여 보세요.",s=>{
      const n=s.target,q=shortage(2,n);
      return showResult(slide(s,"target","주문할 예비",0,8,"개"),q>=.05?"아직 5% 이상이에요. 더 채워 봐요.":shortage(2,n-1)<.05?"한 개 줄여도 목표를 지켜요.":"맞아요! 여기서 한 개 빼면 5%를 넘어요.",
        storeRoom(n,"목표 5% 미만"),"부족 확률",probability(q));
    })
  ]);

  const factor=s=>2**((s.temp-20)/10)*s.speed;
  const rig=(n,failed,caption)=>{
    const tray=part("pad","tray",65,0,{w:300,d:180});
    const meter=part("monitor","read",-220,0,{text:caption});
    const B=[tray,meter,...seq(n,i=>part("chip","sample"+i,-45+73*(i%4),i<4?-44:44,
      {w:62,d:62,h:23,z:10,m:i<failed?"bad":"green",st:i<failed?"bad":"ok",text:i<failed?"×":String(i+1),fs:18}))];
    return {B,L:[above(meter,"시험 기록"),under(tray,n+"개 시험")]};
  };
  const LIFETEST=lesson("lifetest","부품 시험하기","짧은 시험으로 긴 사용 시간을 어떻게 어림할까요?","가속 시험 가속 계수 관측 중단 표본",
    {fast:0,temp:30,speed:2,samples:4,duration:100,end:100,fail:2,size:0,stress:0},[
    step("시간 줄이기","빨리 감기처럼 시험해요","오래 쓰는 부품을 끝까지 기다리기 어려워요. 같은 고장이 더 빨리 나도록 조건을 바꾸는 게 <b>가속 시험</b>이에요.",s=>{
      const f=s.fast?4:1;
      return showResult(choose(s,"fast","시험 조건","평소대로","4배 가속"),`평소 400시간만큼 변하려면 이 모형에선 ${400/f}시간 걸려요.`,
        display(chip(s.fast?"sun":"green","시험 부품"),clock("걸린 시간",.8/f),screen("가속 배수",f+"×")),"필요 시간",400/f+"시간");
    },"반복해서 힘을 받을 때 생기는 피로와 파괴는 재료 앱에서 더 살펴봐요."),
    step("가속 계수","온도와 속도를 바꿔 봐요","이 예에선 20℃부터 10℃ 높일 때마다 변화가 두 배 빨라져요. 작동 속도의 배수도 곱한 값이 <b>가속 계수</b>예요.",s=>{
      const f=factor(s);
      return showResult(slide(s,"temp","온도",20,50,"℃",10)+slide(s,"speed","작동 속도",1,3,"배"),
        `온도 효과 ${f/s.speed}배 × 속도 ${s.speed}배예요. 시험 10시간은 평소 ${10*f}시간에 해당해요.`,
        display(bar("heat",s.temp+"℃",s.temp*2.6,"sun"),chip("acc",s.speed+"배속"),screen("가속 계수",f+"×")),"가속",f+"배");
    },"두 효과가 곱해진다는 가정도, 온도에 따른 배수도 실제 부품으로 확인해야 해요."),
    step("몇 개씩","시험 시간을 합쳐 봐요","같은 조건에서 여러 개를 동시에 돌려요. 중간에 멈춘 게 없다면 개수에 한 개당 시험 시간을 곱해요.",s=>{
      const t=s.samples*s.duration;
      return showResult(slide(s,"samples","부품 수",1,8,"개")+slide(s,"duration","한 개당",50,250,"시간",50),
        `합계는 ${num(t)}시간이지만 시계로는 ${s.duration}시간만 지나요.`,rig(s.samples,0,s.duration+" h"),"합계",num(t)+"시간");
    }),
    step("남은 부품","멀쩡한 부품도 기록해요","세 개 중 하나는 40시간에 고장 났어요. 나머지 둘은 시험이 끝날 때까지 작동해요. 고장 난 부품은 빼 두어요.",s=>{
      const t=40+2*s.end;
      return showResult(slide(s,"end","시험 종료",50,150,"시간",10),`40 + ${s.end} + ${s.end} = ${t}시간이에요. 두 개의 수명은 적어도 ${s.end}시간이에요.`,
        rig(3,1,s.end+" h"),"관찰 합계",t+"시간");
    }),
    step("결과 읽기","평소 조건으로 돌려 봐요","고장률이 일정하고 가속 계수가 4인 예예요. 시험 시간을 전부 더하니 600시간이에요. 고장 한 번당 몇 시간일까요?",s=>{
      const t=600/s.fail;
      return showResult(slide(s,"fail","고장 횟수",1,6,"번"),`시험 평균 ${t}시간에 4를 곱해 평소 평균을 <b>${num(t*4)}시간</b>으로 어림해요.`,
        compare(t,t*4,"시험 "+t,"평소 "+num(t*4)),"평소 평균",num(t*4)+"시간");
    }),
    step("적은 표본","하나도 안 망가졌다면요?","한 개가 시험 중 고장 날 확률이 10%라고 해 봐요. 서로 독립인 부품이 전부 멀쩡할 확률은 90%를 개수만큼 곱한 값이에요.",s=>{
      const n=[3,10,30][s.size],q=.9**n;
      return showResult(choose(s,"size","시험할 수","3개","10개","30개"),`고장이 하나도 안 보일 확률은 ${percent(q)}예요. 고장이 없었다고 고장률이 0인 건 아니에요.`,
        display(["monitor","read","전부 생존",{data:seq(n+1,i=>.9**i)}],bar("none",percent(q),160*q,"green")),"고장 0건",percent(q));
    }),
    step("놓친 조건","같은 곳이 망가졌나요?","현장에선 연결부가 헐거워졌어요. 시험실에서는 어떤 일이 생겼는지 보고 수명을 환산해도 될지 생각해 봐요.",s=>{
      const msg=["같은 곳이라도 원인이 같은지 확인한 뒤 배수를 정해요.","열로 녹은 고장은 달라요. 이 결과로 헐거워질 때를 알기 어려워요.","현장의 흔들림을 빠뜨렸어요. 진동을 받는 조건에서도 살펴봐요."];
      return showResult(choose(s,"stress","시험 결과","헐거워짐","녹아내림","진동 없이 통과"),msg[s.stress],
        display(["chip","field","현장",{m:"bad",text:"×"}],chip(["bad","sun","green"][s.stress],["헐거워짐","녹아내림","통과"][s.stress])),"확인할 것",["원인","온도","진동"][s.stress]);
    })
  ]);
  return {RISKMX,REPAIR,SPARES,LIFETEST};
})();
